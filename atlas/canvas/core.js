// High-performance Canvas2D cartographic & journey renderer (60fps pan/zoom/scrub, low VRAM).
// Shares exact geometry (Cartography.prepareWorld), label layout (AtlasLabels.layout),
// declarative symbols/ornaments/objects, and route geometry (Journeys.compute) with SVG export.
// Module 1/9: core grain, Path2D builders, hatch pattern cache, command executor & VRAM lifecycle.
var _AtlasCanvasInternals = (() => {
  const map =
    typeof Cartography !== "undefined"
      ? Cartography
      : typeof module !== "undefined"
        ? require("../cartography")
        : null;
  const baseMod =
    typeof AtlasBase !== "undefined"
      ? AtlasBase
      : typeof module !== "undefined"
        ? require("../render/base")
        : map;
  const labelsMod =
    typeof AtlasLabels !== "undefined"
      ? AtlasLabels
      : typeof module !== "undefined"
        ? require("../render/labels")
        : null;
  const trips =
    typeof Journeys !== "undefined"
      ? Journeys
      : typeof module !== "undefined"
        ? require("../journeys")
        : null;
  const skyMod =
    typeof AtlasSky !== "undefined"
      ? AtlasSky
      : typeof module !== "undefined"
        ? require("../render/sky")
        : null;
  const symbolsMod =
    typeof AtlasSymbols !== "undefined"
      ? AtlasSymbols
      : typeof module !== "undefined"
        ? require("../render/symbols")
        : null;
  const ornamentMod =
    typeof AtlasOrnament !== "undefined"
      ? AtlasOrnament
      : typeof module !== "undefined"
        ? require("../render/ornament")
        : null;
  const elevationMod =
    typeof AtlasElevation !== "undefined"
      ? AtlasElevation
      : typeof module !== "undefined"
        ? require("../render/elevation")
        : null;
  const elevObjsMod =
    typeof AtlasElevationObjects !== "undefined"
      ? AtlasElevationObjects
      : typeof module !== "undefined"
        ? require("../render/elevation-objects")
        : null;
  const genealogyMod =
    typeof AtlasGenealogy !== "undefined"
      ? AtlasGenealogy
      : typeof module !== "undefined"
        ? require("../render/genealogy")
        : null;
  const timelineMod =
    typeof AtlasTimeline !== "undefined"
      ? AtlasTimeline
      : typeof module !== "undefined"
        ? require("../render/timeline")
        : null;
  const sceneMod =
    typeof AtlasScene !== "undefined"
      ? AtlasScene
      : typeof module !== "undefined"
        ? require("../render/diagram-00-scene").AtlasScene
        : null;
  const diagramMod =
    typeof AtlasDiagram !== "undefined"
      ? AtlasDiagram
      : typeof module !== "undefined"
        ? require("../render/diagram")
        : null;

  const { world, random, panelCells } = map;
  const polyBox = baseMod?.polyBox || map.polyBox;
  const distToSegSqVal =
    baseMod?.distToSegSqVal ||
    map.distToSegSqVal ||
    ((px, py, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay;
      const lenSq = dx * dx + dy * dy;
      let t = lenSq > 1e-9 ? ((px - ax) * dx + (py - ay) * dy) / lenSq : 0;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const ex = px - (ax + t * dx), ey = py - (ay + t * dy);
      return ex * ex + ey * ey;
    });

  // Shared cache epoch incremented by clearCaches() to invalidate WeakMap per-ctx pattern caches in O(1).
  let cacheEpoch = 0;
  const clearCallbacks = [];
  function onClearCaches(fn) {
    if (typeof fn === "function") clearCallbacks.push(fn);
  }

  // Register geometry eviction hook with Cartography so evicted worlds release Path2D references promptly.
  if (map && typeof map.setGeomEvictHook === "function") {
    map.setGeomEvictHook((geom) => {
      if (geom) geom._p2d = null;
      if (geom?.scene) geom.scene._p2d = null;
    });
  }

  // ── Procedural 512×512 seamless parchment fiber grain (HiDPI) & cached 256×256 SVG data URL ──
  let cachedGrainCanvas = null;
  let cachedGrainDataURL = "";
  const grainPatternByCtx = new WeakMap();

  function getGrainCanvas() {
    if (cachedGrainCanvas) return cachedGrainCanvas;
    const size = 512; // 2× linear / 4× pixel density over 256×256 world units for crisp 4K/5K parchment fibers
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(size, size);
    const d = img.data;
    const rand = random(3425);
    const octave = (nx, ny = nx) => {
      const f = new Float32Array(nx * ny);
      for (let i = 0; i < f.length; i++) f[i] = rand() - 0.5;
      return (x, y) => {
        const fx = (x * nx) / size, fy = (y * ny) / size;
        const a = fx | 0, b = fy | 0;
        const u = fx - a, v = fy - b;
        const su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
        const a1 = (a + 1) % nx, b1 = (b + 1) % ny;
        return (
          (1 - sv) * ((1 - su) * f[a + nx * b] + su * f[a1 + nx * b]) +
          sv * ((1 - su) * f[a + nx * b1] + su * f[a1 + nx * b1])
        );
      };
    };
    const l1 = octave(5), l2 = octave(16), l3 = octave(48, 36), l4 = octave(96, 128);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n = l1(x, y) + l2(x, y) * 0.72 + l3(x, y) * 0.45 + l4(x, y) * 0.28 + (rand() - 0.5) * 0.35;
        const idx = (y * size + x) * 4;
        const v = n > 0 ? 255 : 42;
        d[idx] = d[idx + 1] = d[idx + 2] = v;
        d[idx + 3] = Math.min(255, Math.round(Math.abs(n) * 24));
      }
    }
    ctx.putImageData(img, 0, 0);
    cachedGrainCanvas = cv;
    return cv;
  }

  function getGrainDataURL() {
    if (cachedGrainDataURL) return cachedGrainDataURL;
    if (typeof document === "undefined") return "";
    const grain = getGrainCanvas();
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    try {
      const ctx = cv.getContext("2d");
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(grain, 0, 0, 256, 256);
      }
      if (typeof cv.toDataURL === "function") {
        cachedGrainDataURL = cv.toDataURL("image/png") || "";
      }
    } finally {
      cv.width = 0;
      cv.height = 0;
    }
    return cachedGrainDataURL;
  }

  function getGrainPattern(ctx) {
    let entry = grainPatternByCtx.get(ctx);
    if (entry && entry.epoch === cacheEpoch) return entry.pat;
    const pat = ctx.createPattern(getGrainCanvas(), "repeat");
    if (pat && typeof DOMMatrix !== "undefined") {
      pat.setTransform(new DOMMatrix().scale(0.5, 0.5));
    }
    grainPatternByCtx.set(ctx, { epoch: cacheEpoch, pat });
    return pat;
  }

  // Zero-VRAM procedural paper grain + true vector radial vignette (eliminates 41 MiB baked textureCanvasCache!).
  function blitTextureLayer(ctx, view, fadeColor, grainAlpha, fadeAlpha) {
    const x0 = Math.max(0, Math.floor(view[0]));
    const y0 = Math.max(0, Math.floor(view[1]));
    const x1 = Math.min(1400, Math.ceil(view[2]));
    const y1 = Math.min(960, Math.ceil(view[3]));
    if (x1 <= x0 || y1 <= y0) return;
    ctx.save();
    const pat = getGrainPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.globalAlpha = grainAlpha;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    const fg = ctx.createRadialGradient(700, 480, 480, 700, 480, 860);
    fg.addColorStop(0, "rgba(0,0,0,0)");
    fg.addColorStop(1, fadeColor);
    ctx.globalAlpha = fadeAlpha;
    ctx.fillStyle = fg;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.restore();
  }

  // A wash as the printed plate lays it: an oval that fits the sheet, where the older
  // sheets of the reader have a circle. cx, cy and r are parts of the sheet's sides.
  function blitPlateWash(ctx, cx, cy, r, stops) {
    ctx.save();
    ctx.scale(world[2], world[3]);
    const oval = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    for (const [at, color] of stops) oval.addColorStop(at, color);
    ctx.fillStyle = oval;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
  }

  // The same grain and vignette as the printed plate: an oval that fits the sheet, clear
  // as far as `from` and `fadeAlpha` strong at its rim. Standard 3 sheets use it, so that
  // the page in the reader is as light as the page that was judged.
  function blitPlateTexture(ctx, view, fadeColor, grainAlpha, from, fadeAlpha) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(view[0], view[1], view[2] - view[0], view[3] - view[1]);
    ctx.clip();
    ctx.globalAlpha = grainAlpha;
    const pat = getGrainPattern(ctx);
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, world[2], world[3]);
    }
    ctx.translate(world[2] / 2, world[3] / 2);
    ctx.scale(world[2] / 2, world[3] / 2);
    const oval = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    const n = parseInt(fadeColor.slice(1), 16);
    oval.addColorStop(from, `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},0)`);
    oval.addColorStop(1, fadeColor);
    ctx.globalAlpha = fadeAlpha;
    ctx.fillStyle = oval;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // ── Bounded Path2D string cache & unified AtlasSymbols command executor ──
  const PATH2D_CACHE_MAX = 4096;
  const path2DCache = new Map();

  function getPath2D(d) {
    if (!d || typeof Path2D === "undefined") return null;
    let p2 = path2DCache.get(d);
    if (!p2) {
      if (path2DCache.size >= PATH2D_CACHE_MAX) path2DCache.clear();
      p2 = new Path2D(d);
      path2DCache.set(d, p2);
    }
    return p2;
  }

  function execCommands(ctx, cmds, strokeScale = 1) {
    if (!cmds || !cmds.length) return;
    ctx.save();
    const baseAlpha = ctx.globalAlpha;
    const scaleStroke = strokeScale !== 1;
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      const hasFill = !!(cmd.fill && cmd.fill !== "none");
      const hasStroke = !!(cmd.stroke && cmd.stroke !== "none");
      if (!hasFill && !hasStroke) continue;
      const op = cmd.opacity ?? cmd.op ?? 1;
      const fillOp = cmd.fillOpacity ?? cmd.fillOp ?? 1;
      const strokeOp = cmd.strokeOpacity ?? 1;

      if (cmd.type === "path") {
        const p2 = getPath2D(cmd.d);
        if (!p2) continue;
        if (hasFill) {
          ctx.fillStyle = cmd.fill;
          ctx.globalAlpha = baseAlpha * op * fillOp;
          ctx.fill(p2);
        }
        if (hasStroke) {
          ctx.strokeStyle = cmd.stroke;
          ctx.lineWidth = (cmd.width ?? 1) * strokeScale;
          ctx.globalAlpha = baseAlpha * op * strokeOp;
          ctx.lineCap = cmd.cap || "butt";
          ctx.lineJoin = cmd.join || "miter";
          if (cmd.dash && cmd.dash.length) {
            ctx.setLineDash(scaleStroke ? cmd.dash.map((v) => v * strokeScale) : cmd.dash);
          } else {
            ctx.setLineDash([]);
          }
          ctx.stroke(p2);
        }
      } else {
        ctx.beginPath();
        if (cmd.type === "circle") {
          ctx.arc(cmd.cx, cmd.cy, cmd.r, 0, Math.PI * 2);
        } else if (cmd.type === "rect") {
          if (cmd.rx && typeof ctx.roundRect === "function") {
            ctx.roundRect(cmd.x, cmd.y, cmd.w, cmd.h, cmd.rx);
          } else {
            ctx.rect(cmd.x, cmd.y, cmd.w, cmd.h);
          }
        } else if (cmd.type === "line") {
          ctx.moveTo(cmd.x1, cmd.y1);
          ctx.lineTo(cmd.x2, cmd.y2);
        } else if (cmd.type === "ellipse") {
          ctx.ellipse(cmd.cx, cmd.cy, cmd.rx, cmd.ry, 0, 0, Math.PI * 2);
        } else if (cmd.type === "poly" && cmd.pts && cmd.pts.length) {
          ctx.moveTo(cmd.pts[0][0], cmd.pts[0][1]);
          for (let j = 1; j < cmd.pts.length; j++) ctx.lineTo(cmd.pts[j][0], cmd.pts[j][1]);
          if (cmd.closed !== false) ctx.closePath();
        } else {
          continue;
        }
        if (hasFill) {
          ctx.fillStyle = cmd.fill;
          ctx.globalAlpha = baseAlpha * op * fillOp;
          ctx.fill();
        }
        if (hasStroke) {
          ctx.strokeStyle = cmd.stroke;
          ctx.lineWidth = (cmd.width ?? 1) * strokeScale;
          ctx.globalAlpha = baseAlpha * op * strokeOp;
          ctx.lineCap = cmd.cap || "butt";
          ctx.lineJoin = cmd.join || "miter";
          if (cmd.dash && cmd.dash.length) {
            ctx.setLineDash(scaleStroke ? cmd.dash.map((v) => v * strokeScale) : cmd.dash);
          } else {
            ctx.setLineDash([]);
          }
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ── Geometry tracing & viewport-culling helpers ──
  function tracePoly(ctx, pts, closed = true) {
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
  }

  function traceSmoothPoly(ctx, pts, closed = true) {
    const n = pts.length;
    if (n < 3) return tracePoly(ctx, pts, closed);
    if (closed) {
      const m0x = (pts[n - 1][0] + pts[0][0]) * 0.5;
      const m0y = (pts[n - 1][1] + pts[0][1]) * 0.5;
      ctx.moveTo(m0x, m0y);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
      }
      ctx.closePath();
      return;
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
    }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }

  function tracePolys(ctx, polys, closed = true) {
    ctx.beginPath();
    for (let i = 0; i < polys.length; i++) traceSmoothPoly(ctx, polys[i], closed);
  }

  function traceCubics(ctx, cubics, closed = false) {
    if (!cubics.length) return;
    ctx.moveTo(cubics[0][0][0], cubics[0][0][1]);
    for (let i = 0; i < cubics.length; i++) {
      const [, c1, c2, p2] = cubics[i];
      ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }

  function inView(x, y, pad, view) {
    return x >= view[0] - pad && x <= view[2] + pad && y >= view[1] - pad && y <= view[3] + pad;
  }

  function boxIntersectsView(box, view, pad = 0) {
    return box[2] >= view[0] - pad && box[0] <= view[2] + pad && box[3] >= view[1] - pad && box[1] <= view[3] + pad;
  }

  // Douglas-Peucker closed-polygon simplifier for wide outer coastal bathymetry (> 13u).
  function simplifyClosedPoly(pts, tol) {
    const n = pts.length;
    if (n <= 18) return pts;
    const tol2 = tol * tol;
    const keep = new Uint8Array(n);
    keep[0] = 1;
    keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length) {
      const [a, b] = stack.pop();
      let maxD2 = 0, idx = -1;
      const ax = pts[a][0], ay = pts[a][1], bx = pts[b][0], by = pts[b][1];
      const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
      for (let i = a + 1; i < b; i++) {
        const px = pts[i][0], py = pts[i][1];
        let t = len2 > 1e-6 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
        if (t < 0) t = 0;
        else if (t > 1) t = 1;
        const ex = px - (ax + t * dx), ey = py - (ay + t * dy);
        const d2 = ex * ex + ey * ey;
        if (d2 > maxD2) {
          maxD2 = d2;
          idx = i;
        }
      }
      if (maxD2 > tol2 && idx > a) {
        keep[idx] = 1;
        if (idx - a > 1) stack.push([a, idx]);
        if (b - idx > 1) stack.push([idx, b]);
      }
    }
    const out = [];
    for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
    return out.length >= 4 ? out : pts;
  }

  // ── Per-polygon + compound Path2D cache attached lazily to geom._p2d ──
  const EMPTY_PATH = Object.freeze({ _empty: true });

  function buildPolyItems(polys, boxes, survey) {
    const items = new Array(polys.length);
    for (let i = 0; i < polys.length; i++) {
      const pts = polys[i];
      const p = new Path2D();
      if (survey) tracePoly(p, pts, true);
      else traceSmoothPoly(p, pts, true);
      items[i] = { p2d: p, box: boxes?.[i] || polyBox(pts) };
    }
    return items;
  }

  // Return compound Path2D for full view, or viewport-culled union/single Path2D at deep zoom.
  // Returns EMPTY_PATH sentinel when zero polygons intersect the padded viewport.
  function selectVisiblePath(items, fullP2D, view, pad, useCulling) {
    if (!fullP2D) return null;
    if (!useCulling || !items || !items.length) return fullP2D;
    let first = null;
    let visCount = 0;
    let visList = null;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!boxIntersectsView(it.box, view, pad)) continue;
      visCount++;
      if (visCount === 1) {
        first = it.p2d;
      } else if (visCount === 2) {
        visList = [first, it.p2d];
      } else {
        visList.push(it.p2d);
      }
    }
    if (visCount === 0) return EMPTY_PATH;
    if (visCount === 1) return first;
    if (visCount === items.length) return fullP2D;
    if (typeof Path2D !== "undefined" && typeof Path2D.prototype.addPath === "function") {
      const u = new Path2D();
      for (let i = 0; i < visList.length; i++) u.addPath(visList[i]);
      return u;
    }
    return fullP2D;
  }

  function ensurePath2DCache(geom, chart) {
    if (typeof Path2D === "undefined") return null;
    if (geom._p2d && geom._p2d._chart === chart) return geom._p2d;
    const p2d = { _chart: chart };
    const addRegion = (p, polys) => {
      for (let i = 0; i < polys.length; i++) {
        if (geom.survey) tracePoly(p, polys[i], true);
        else traceSmoothPoly(p, polys[i], true);
      }
    };

    if (chart === "land") {
      if (geom.hasCoast && geom.coastPolys?.length) {
        const cp = new Path2D();
        addRegion(cp, geom.coastPolys);
        p2d.coastP2D = cp;
        p2d.coastItems = buildPolyItems(geom.coastPolys, geom.coastBoxes, geom.survey);
        let totalVerts = 0;
        for (let i = 0; i < geom.coastPolys.length; i++) totalVerts += geom.coastPolys[i].length;
        if (!geom.survey && totalVerts > 800) {
          const op = new Path2D();
          const outerItems = new Array(geom.coastPolys.length);
          for (let i = 0; i < geom.coastPolys.length; i++) {
            const simp = simplifyClosedPoly(geom.coastPolys[i], 2.5);
            traceSmoothPoly(op, simp, true);
            const sp = new Path2D();
            traceSmoothPoly(sp, simp, true);
            outerItems[i] = { p2d: sp, box: p2d.coastItems[i].box };
          }
          p2d.coastOuterP2D = op;
          p2d.coastOuterItems = outerItems;
        } else {
          p2d.coastOuterP2D = cp;
          p2d.coastOuterItems = p2d.coastItems;
        }
      }
      if (geom.lakePolys?.length) {
        const lp = new Path2D();
        addRegion(lp, geom.lakePolys);
        p2d.lakeP2D = lp;
        p2d.lakeItems = buildPolyItems(geom.lakePolys, geom.lakeBoxes, geom.survey);
      }
      if (geom.forestPolys?.length) {
        const fp = new Path2D();
        addRegion(fp, geom.forestPolys);
        p2d.forestP2D = fp;
        p2d.forestItems = buildPolyItems(geom.forestPolys, geom.forestBoxes, geom.survey);
      }
      if (geom.desertPolys?.length) {
        const dp = new Path2D();
        addRegion(dp, geom.desertPolys);
        p2d.desertP2D = dp;
        p2d.desertItems = buildPolyItems(geom.desertPolys, geom.desertBoxes, geom.survey);
      }
      if (geom.marshPolys?.length) {
        const mp = new Path2D();
        addRegion(mp, geom.marshPolys);
        p2d.marshP2D = mp;
        p2d.marshItems = buildPolyItems(geom.marshPolys, geom.marshBoxes, geom.survey);
      }
      if (geom.riverGeoms?.length) {
        p2d.riverTierP2D = [null, null, null];
        for (let tier = 0; tier < 3; tier++) {
          let any = false;
          const rp = new Path2D();
          for (const r of geom.riverGeoms) {
            const pts = r.tiers[tier];
            if (pts && pts.length >= 2) {
              traceSmoothPoly(rp, pts, false);
              any = true;
            }
          }
          if (any) p2d.riverTierP2D[tier] = rp;
        }
      }
      if (geom.boundaryCurves?.length) {
        const bp = new Path2D();
        for (const b of geom.boundaryCurves) traceCubics(bp, b.cubics, b.closed);
        p2d.boundaryP2D = bp;
      }
      if (geom.blockGeoms?.length) {
        p2d.blockP2D = geom.blockGeoms.map((b) => {
          const p = new Path2D();
          tracePoly(p, b.points, true);
          return p;
        });
      }
      if (geom.roadGeoms?.length) {
        p2d.roadP2D = geom.roadGeoms.map((r) => {
          const p = new Path2D();
          if (r.straight) tracePoly(p, r.points, false);
          else traceCubics(p, r.cubics, false);
          return p;
        });
        p2d.roadBoxes = geom.roadGeoms.map((r) => polyBox(r.points));
      }
    } else if (chart === "elevation") {
      if (geom.structures?.length) {
        p2d.structP2D = geom.structures.map((s) => {
          const p = new Path2D();
          tracePoly(p, s.points, true);
          return p;
        });
      }
      if (geom.lineGeoms?.length) {
        p2d.lineP2D = geom.lineGeoms.map((l) => {
          if (l.kind === "shaft") return null;
          const p = new Path2D();
          tracePoly(p, l.points, false);
          return p;
        });
      }
    } else if (chart === "stars") {
      if (geom.armSplines?.length) {
        p2d.armP2D = geom.armSplines.map((arm) => {
          const p = new Path2D();
          traceCubics(p, arm.cubics, false);
          return p;
        });
      }
      if (geom.laneGeoms?.length) {
        p2d.laneP2D = geom.laneGeoms.map((lane) => {
          const p = new Path2D();
          traceCubics(p, lane.cubics, false);
          return p;
        });
      }
    }
    geom._p2d = p2d;
    return p2d;
  }

  // ── Cached adaptive HiDPI hatch tiles + per-(ctx, key) CanvasPattern + DOMMatrix cache ──
  const HATCH_TILE_MAX = 64;
  const hatchTileCache = new Map();
  const hatchPatternByCtx = new WeakMap();

  function fallbackHatchSpec(c, hatch, isBlock) {
    if (!hatch || hatch === "none") return null;
    const stroke =
      hatch === "wave" || hatch === "ripples" || hatch === "inkWater"
        ? c.water || (c.dark ? c.grid : c.pen)
        : isBlock || hatch === "inkForest"
          ? c.pen
          : c.dark
            ? c.grid
            : c.pen;
    const opacity =
      hatch === "inkWater"
        ? 0.25
        : hatch === "inkForest"
          ? 0.14
          : hatch === "ripples"
            ? 0.34
            : hatch === "wave"
              ? c.dark
                ? 0.34
                : c.ink
                  ? 0.28
                  : 0.3
              : isBlock
                ? c.ink
                  ? 0.14
                  : 0.085
                : hatch === "cross"
                  ? c.dark
                    ? 0.14
                    : c.ink
                      ? 0.12
                      : 0.085
                  : hatch === "brick"
                    ? c.dark
                      ? 0.17
                      : c.ink
                        ? 0.15
                        : 0.11
                    : c.dark
                      ? 0.16
                      : c.ink
                        ? 0.14
                        : 0.1;
    const dims =
      hatch === "inkWater"
        ? [14, 3.6]
        : hatch === "inkForest"
          ? [10, 9]
          : hatch === "ripples"
            ? [24, 5]
            : hatch === "horizontal"
              ? isBlock
                ? [9, 7]
                : [10, 8]
              : hatch === "diagonal"
                ? isBlock
                  ? [13, 13]
                  : [15, 15]
                : hatch === "cross"
                  ? isBlock
                    ? [10, 10]
                    : [12, 12]
                  : hatch === "brick"
                    ? [16, 9]
                    : [18, 8];
    const lineWidth =
      hatch === "wave"
        ? 0.55
        : hatch === "ripples"
          ? 0.5
          : hatch === "diagonal"
            ? 0.48
            : hatch === "inkWater"
              ? 0.44
              : hatch === "cross"
                ? 0.42
                : 0.45;
    return { hatch, isBlock, dims, stroke, opacity, lineWidth };
  }

  // Accepts both (ctx, c, hatch, pxPerWorld, isBlock) and legacy (ctx, c, hatch, isBlock, pxPerWorld).
  function getHatchPattern(ctx, c, hatch, arg4 = 2, arg5 = false) {
    if (!hatch || hatch === "none") return null;
    let pxPerWorld = 2;
    let isBlock = false;
    if (typeof arg4 === "boolean") {
      isBlock = arg4;
      pxPerWorld = typeof arg5 === "number" ? arg5 : 2;
    } else {
      pxPerWorld = typeof arg4 === "number" ? arg4 : 2;
      isBlock = Boolean(arg5);
    }
    const spec =
      elevationMod && typeof elevationMod.hatchSpec === "function"
        ? elevationMod.hatchSpec(c, hatch, isBlock)
        : fallbackHatchSpec(c, hatch, isBlock);
    if (!spec) return null;
    const { dims, stroke, opacity, lineWidth } = spec;
    const patScale = pxPerWorld > 4.2 ? 8 : 4;
    const key = `${hatch}|${isBlock ? 1 : 0}|${stroke}|${opacity}|${patScale}`;

    let ctxEntry = hatchPatternByCtx.get(ctx);
    if (!ctxEntry || ctxEntry.epoch !== cacheEpoch) {
      ctxEntry = { epoch: cacheEpoch, map: new Map() };
      hatchPatternByCtx.set(ctx, ctxEntry);
    }
    const cachedPat = ctxEntry.map.get(key);
    if (cachedPat) return cachedPat;

    let tileEntry = hatchTileCache.get(key);
    if (!tileEntry) {
      if (hatchTileCache.size >= HATCH_TILE_MAX) {
        const oldestKey = hatchTileCache.keys().next().value;
        const oldest = hatchTileCache.get(oldestKey);
        hatchTileCache.delete(oldestKey);
        if (oldest && oldest.tile) {
          oldest.tile.width = 0;
          oldest.tile.height = 0;
        }
        cacheEpoch++;
        ctxEntry = { epoch: cacheEpoch, map: new Map() };
        hatchPatternByCtx.set(ctx, ctxEntry);
      }
      const tile = document.createElement("canvas");
      tile.width = Math.max(1, Math.round(dims[0] * patScale));
      tile.height = Math.max(1, Math.round(dims[1] * patScale));
      const tctx = tile.getContext("2d");
      tctx.scale(tile.width / dims[0], tile.height / dims[1]);
      tctx.strokeStyle = stroke;
      tctx.fillStyle = stroke;
      tctx.globalAlpha = opacity;
      tctx.lineWidth = lineWidth;
      tctx.beginPath();
      if (hatch === "inkWater") {
        tctx.moveTo(0, dims[1] / 2);
        tctx.lineTo(dims[0], dims[1] / 2);
        tctx.stroke();
      } else if (hatch === "inkForest") {
        tctx.arc(2, 2.2, 0.42, 0, Math.PI * 2);
        tctx.moveTo(7.42, 6.6);
        tctx.arc(7, 6.6, 0.42, 0, Math.PI * 2);
        tctx.fill();
      } else if (hatch === "ripples") {
        tctx.moveTo(2, 2.5);
        tctx.lineTo(22, 2.5);
        tctx.stroke();
      } else if (hatch === "horizontal") {
        tctx.moveTo(0, dims[1] / 2);
        tctx.lineTo(dims[0], dims[1] / 2);
        tctx.stroke();
      } else if (hatch === "diagonal") {
        // +45deg top-left -> bottom-right (\) matching SVG patternTransform="rotate(45)"
        tctx.moveTo(-dims[0], -dims[1]);
        tctx.lineTo(dims[0] * 2, dims[1] * 2);
        tctx.moveTo(0, -dims[1]);
        tctx.lineTo(dims[0] * 2, dims[1]);
        tctx.moveTo(-dims[0], 0);
        tctx.lineTo(dims[0], dims[1] * 2);
        tctx.stroke();
      } else if (hatch === "cross") {
        tctx.moveTo(0, 0);
        tctx.lineTo(dims[0], dims[1]);
        tctx.moveTo(dims[0], 0);
        tctx.lineTo(0, dims[1]);
        tctx.stroke();
      } else if (hatch === "brick") {
        tctx.moveTo(0, 4.5);
        tctx.lineTo(16, 4.5);
        tctx.moveTo(0, 9);
        tctx.lineTo(16, 9);
        tctx.moveTo(8, 0);
        tctx.lineTo(8, 4.5);
        tctx.moveTo(0, 4.5);
        tctx.lineTo(0, 9);
        tctx.moveTo(16, 4.5);
        tctx.lineTo(16, 9);
        tctx.stroke();
      } else if (hatch === "wave") {
        tctx.moveTo(0, 4);
        tctx.quadraticCurveTo(4.5, 1.5, 9, 4);
        tctx.quadraticCurveTo(13.5, 6.5, 18, 4);
        tctx.stroke();
      }
      tileEntry = { tile, dims };
      hatchTileCache.set(key, tileEntry);
    }

    const pat = ctx.createPattern(tileEntry.tile, "repeat");
    if (pat && typeof DOMMatrix !== "undefined") {
      pat.setTransform(new DOMMatrix().scale(tileEntry.dims[0] / tileEntry.tile.width, tileEntry.dims[1] / tileEntry.tile.height));
    }
    if (pat) ctxEntry.map.set(key, pat);
    return pat;
  }

  // Zero and release all offscreen tile, sprite, grain, and Path2D caches (e.g. when returning to library).
  function clearCaches() {
    cacheEpoch++;
    for (const entry of hatchTileCache.values()) {
      if (entry && entry.tile) {
        entry.tile.width = 0;
        entry.tile.height = 0;
      }
    }
    hatchTileCache.clear();
    path2DCache.clear();
    if (cachedGrainCanvas) {
      cachedGrainCanvas.width = 0;
      cachedGrainCanvas.height = 0;
      cachedGrainCanvas = null;
    }
    for (let i = 0; i < clearCallbacks.length; i++) {
      try {
        clearCallbacks[i]();
      } catch {}
    }
  }

  const AC = {
    // Dependencies
    map,
    baseMod,
    labelsMod,
    trips,
    skyMod,
    symbolsMod,
    ornamentMod,
    elevationMod,
    elevObjsMod,
    genealogyMod,
    timelineMod,
    sceneMod,
    diagramMod,
    world,
    random,
    panelCells,
    polyBox,
    distToSegSqVal,
    // Core utilities
    EMPTY_PATH,
    getGrainCanvas,
    getGrainDataURL,
    blitTextureLayer,
    blitPlateTexture,
    blitPlateWash,
    getPath2D,
    execCommands,
    tracePoly,
    traceSmoothPoly,
    tracePolys,
    traceCubics,
    inView,
    boxIntersectsView,
    simplifyClosedPoly,
    ensurePath2DCache,
    selectVisiblePath,
    getHatchPattern,
    clearCaches,
    onClearCaches,
    // Populated by hit.js
    finalize() {
      return {
        renderBasePlate: AC.renderBasePlate,
        renderThumbnail: AC.renderThumbnail,
        drawLabelsLayer: AC.drawLabelsLayer,
        drawJourneysLayer: AC.drawJourneysLayer,
        drawChosenLayer: AC.drawChosenLayer,
        renderHoverLayer: AC.renderHoverLayer,
        drawHoverLayer: AC.drawHoverLayer,
        hitTest: AC.hitTest,
        getGrainCanvas,
        getGrainDataURL,
        clearCaches,
        exportTiledPNG: AC.exportTiledPNG,
      };
    },
  };

  return AC;
})();
