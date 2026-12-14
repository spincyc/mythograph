// High-performance Canvas2D cartographic & journey renderer (60fps pan/zoom/scrub, <150MB RAM).
// Shares exact geometry (Cartography.prepareWorld), label layout (AtlasLabels.layout),
// and route bundling/normal-offset geometry (Journeys.compute) with the SVG print exporter.
const AtlasCanvas = ((map, labelsMod, trips, skyMod) => {
  const { world, random, panelCells } = map;
  let cachedGrainCanvas = null;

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

  // Pre-baked 2× HiDPI (2800×1920) paper texture + vignette cache (bounded to 2 entries).
  const TEX_SCALE = 2;
  const textureCanvasCache = new Map();
  function getTextureCanvas(fadeColor, grainAlpha, fadeAlpha) {
    const key = `${fadeColor}|${grainAlpha}|${fadeAlpha}`;
    let cv = textureCanvasCache.get(key);
    if (cv) return cv;
    if (textureCanvasCache.size >= 2) {
      const oldest = textureCanvasCache.keys().next().value;
      const oldCv = textureCanvasCache.get(oldest);
      if (oldCv) {
        oldCv.width = 0;
        oldCv.height = 0;
      }
      textureCanvasCache.delete(oldest);
    }
    cv = document.createElement("canvas");
    cv.width = 1400 * TEX_SCALE;
    cv.height = 960 * TEX_SCALE;
    const tctx = cv.getContext("2d");
    tctx.scale(TEX_SCALE, TEX_SCALE);
    const pat = tctx.createPattern(getGrainCanvas(), "repeat");
    if (pat) {
      if (typeof DOMMatrix !== "undefined") pat.setTransform(new DOMMatrix().scale(0.5, 0.5));
      tctx.fillStyle = pat;
      tctx.globalAlpha = grainAlpha;
      tctx.fillRect(0, 0, 1400, 960);
    }
    const fg = tctx.createRadialGradient(700, 480, 480, 700, 480, 860);
    fg.addColorStop(0, "rgba(0,0,0,0)");
    fg.addColorStop(1, fadeColor);
    tctx.globalAlpha = fadeAlpha;
    tctx.fillStyle = fg;
    tctx.fillRect(0, 0, 1400, 960);
    textureCanvasCache.set(key, cv);
    return cv;
  }

  function blitTextureLayer(ctx, view, fadeColor, grainAlpha, fadeAlpha, pxPerWorld = 2) {
    const x0 = Math.max(0, Math.floor(view[0]));
    const y0 = Math.max(0, Math.floor(view[1]));
    const x1 = Math.min(1400, Math.ceil(view[2]));
    const y1 = Math.min(960, Math.ceil(view[3]));
    if (x1 <= x0 || y1 <= y0) return;
    ctx.save();
    if (pxPerWorld > 2.8) {
      // Deep-zoom / 5K vector-sharp path: crisp seamless grain + true vector radial vignette (zero bitmap upscaling!).
      const pat = ctx.createPattern(getGrainCanvas(), "repeat");
      if (pat) {
        if (typeof DOMMatrix !== "undefined") pat.setTransform(new DOMMatrix().scale(0.5, 0.5));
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
    } else {
      const tex = getTextureCanvas(fadeColor, grainAlpha, fadeAlpha);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(
        tex,
        x0 * TEX_SCALE,
        y0 * TEX_SCALE,
        (x1 - x0) * TEX_SCALE,
        (y1 - y0) * TEX_SCALE,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
      );
    }
    ctx.restore();
  }

  // Douglas-Peucker closed-polygon simplifier for wide coastal bathymetry bands.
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

  // Lazy pre-compiled Path2D cache attached to prepared geom (browser-only; atlas/render/*.js stays 100% Node/SVG-pure).
  function ensureCanvasPaths(geom, chart) {
    if (typeof Path2D === "undefined") return null;
    if (geom._p2d && geom._p2d._chart === chart) return geom._p2d;
    const p2d = { _chart: chart };
    const addPoly = (p, pts, closed = true) => {
      if (!pts.length) return;
      p.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
      if (closed) p.closePath();
    };
    const addSmooth = (p, pts, closed = true) => {
      const n = pts.length;
      if (n < 3) return addPoly(p, pts, closed);
      if (closed) {
        p.moveTo((pts[n - 1][0] + pts[0][0]) * 0.5, (pts[n - 1][1] + pts[0][1]) * 0.5);
        for (let i = 0; i < n; i++) {
          const a = pts[i], b = pts[(i + 1) % n];
          p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5);
        }
        p.closePath();
        return;
      }
      p.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5);
      }
      p.lineTo(pts[n - 1][0], pts[n - 1][1]);
    };
    const addCubics = (p, cubics, closed = false) => {
      if (!cubics.length) return;
      p.moveTo(cubics[0][0][0], cubics[0][0][1]);
      for (let i = 0; i < cubics.length; i++) {
        const [, c1, c2, pt] = cubics[i];
        p.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], pt[0], pt[1]);
      }
      if (closed) p.closePath();
    };
    const addRegion = (p, polys) => {
      for (let i = 0; i < polys.length; i++) {
        if (geom.survey) addPoly(p, polys[i], true);
        else addSmooth(p, polys[i], true);
      }
    };

    if (chart === "land") {
      if (geom.hasCoast && geom.coastPolys?.length) {
        const cp = new Path2D();
        addRegion(cp, geom.coastPolys);
        p2d.coastP2D = cp;
        let totalVerts = 0;
        for (let i = 0; i < geom.coastPolys.length; i++) totalVerts += geom.coastPolys[i].length;
        if (!geom.survey && totalVerts > 800) {
          const op = new Path2D();
          for (let i = 0; i < geom.coastPolys.length; i++) addSmooth(op, simplifyClosedPoly(geom.coastPolys[i], 2.5), true);
          p2d.coastOuterP2D = op;
        } else {
          p2d.coastOuterP2D = cp;
        }
      }
      if (geom.lakePolys?.length) {
        const lp = new Path2D();
        addRegion(lp, geom.lakePolys);
        p2d.lakeP2D = lp;
      }
      if (geom.forestPolys?.length) {
        const fp = new Path2D();
        addRegion(fp, geom.forestPolys);
        p2d.forestP2D = fp;
      }
      if (geom.desertPolys?.length) {
        const dp = new Path2D();
        addRegion(dp, geom.desertPolys);
        p2d.desertP2D = dp;
      }
      if (geom.marshPolys?.length) {
        const mp = new Path2D();
        addRegion(mp, geom.marshPolys);
        p2d.marshP2D = mp;
      }
      if (geom.riverGeoms?.length) {
        p2d.riverTierP2D = [null, null, null];
        for (let tier = 0; tier < 3; tier++) {
          let any = false;
          const rp = new Path2D();
          for (const r of geom.riverGeoms) {
            const pts = r.tiers[tier];
            if (pts && pts.length >= 2) {
              addSmooth(rp, pts, false);
              any = true;
            }
          }
          if (any) p2d.riverTierP2D[tier] = rp;
        }
      }
      if (geom.boundaryCurves?.length) {
        const bp = new Path2D();
        for (const b of geom.boundaryCurves) addCubics(bp, b.cubics, b.closed);
        p2d.boundaryP2D = bp;
      }
      if (geom.blockGeoms?.length) {
        p2d.blockP2D = geom.blockGeoms.map((b) => {
          const p = new Path2D();
          addPoly(p, b.points, true);
          return p;
        });
      }
      if (geom.roadGeoms?.length) {
        p2d.roadP2D = geom.roadGeoms.map((r) => {
          const p = new Path2D();
          if (r.straight) addPoly(p, r.points, false);
          else addCubics(p, r.cubics, false);
          return p;
        });
      }
    } else if (chart === "elevation") {
      if (geom.structures?.length) {
        p2d.structP2D = geom.structures.map((s) => {
          const p = new Path2D();
          addPoly(p, s.points, true);
          return p;
        });
      }
      if (geom.lineGeoms?.length) {
        p2d.lineP2D = geom.lineGeoms.map((l) => {
          if (l.kind === "shaft") return null;
          const p = new Path2D();
          addPoly(p, l.points, false);
          return p;
        });
      }
    } else if (chart === "stars") {
      if (geom.armSplines?.length) {
        p2d.armP2D = geom.armSplines.map((arm) => {
          const p = new Path2D();
          addCubics(p, arm.cubics, false);
          return p;
        });
      }
      if (geom.laneGeoms?.length) {
        p2d.laneP2D = geom.laneGeoms.map((lane) => {
          const p = new Path2D();
          addCubics(p, lane.cubics, false);
          return p;
        });
      }
    }
    geom._p2d = p2d;
    return p2d;
  }

  // Style-keyed HiDPI supersampled offscreen sprite atlases (4×–6×) for razor-sharp peaks, trees & hills at 4K/5K!
  const glyphSpriteCache = new WeakMap();
  function getGlyphSprites(c, oversample = 4) {
    let byScale = glyphSpriteCache.get(c);
    if (!byScale) {
      byScale = Object.create(null);
      glyphSpriteCache.set(c, byScale);
    }
    if (byScale[oversample]) return byScale[oversample];
    const peaks = new Array(8);
    for (let k = 0; k < 8; k++) {
      const cv = document.createElement("canvas");
      cv.width = 56 * oversample;
      cv.height = 32 * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawPeak(sctx, c, 28, 28, 1, k);
      peaks[k] = cv;
    }
    const trees = new Array(8);
    for (let k = 0; k < 8; k++) {
      const cv = document.createElement("canvas");
      cv.width = 24 * oversample;
      cv.height = 24 * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawTree(sctx, c, 12, 19, 1, k);
      trees[k] = cv;
    }
    const hills = new Array(4);
    for (let k = 0; k < 4; k++) {
      const cv = document.createElement("canvas");
      cv.width = 48 * oversample;
      cv.height = 20 * oversample;
      const sctx = cv.getContext("2d");
      sctx.scale(oversample, oversample);
      drawHill(sctx, c, 24, 16, 1, k);
      hills[k] = cv;
    }
    const atlas = { peaks, trees, hills, oversample };
    byScale[oversample] = atlas;
    return atlas;
  }

  function drawHill(ctx, c, x, y, s, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const fill = c.ink ? "#ffffff" : c.landCenter || c.peak;
    const shade = c.ink ? "#e8e8e8" : c.shadow;
    ctx.beginPath();
    if (k === 1) {
      ctx.moveTo(-20, 1);
      ctx.quadraticCurveTo(-13, -6, -6, -7);
      ctx.quadraticCurveTo(0, -6, 4, -9);
      ctx.quadraticCurveTo(12, -7, 19, 1);
    } else if (k === 2) {
      ctx.moveTo(-16, 1);
      ctx.quadraticCurveTo(-8, -9, 2, -6);
      ctx.quadraticCurveTo(10, -5, 16, 1);
    } else if (k === 3) {
      ctx.moveTo(-22, 1);
      ctx.quadraticCurveTo(-14, -5, -7, -8);
      ctx.quadraticCurveTo(0, -9, 7, -6);
      ctx.quadraticCurveTo(14, -4, 21, 1);
    } else {
      ctx.moveTo(-17, 1);
      ctx.quadraticCurveTo(-9, -7, 0, -8);
      ctx.quadraticCurveTo(9, -7, 17, 1);
    }
    ctx.fillStyle = fill;
    ctx.globalAlpha = c.ink ? 0.92 : 0.88;
    ctx.fill();
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.58;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(k === 1 ? 4 : 0, k === 1 ? -9 : -7.5);
    ctx.quadraticCurveTo(10, -6, k === 1 ? 19 : 17, 1);
    ctx.lineTo(4, 0);
    ctx.quadraticCurveTo(5, -4, k === 1 ? 4 : 0, k === 1 ? -9 : -7.5);
    ctx.closePath();
    ctx.fillStyle = shade;
    ctx.globalAlpha = c.ink ? 0.65 : 0.42;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(3, -6);
    ctx.quadraticCurveTo(6, -3, 8, 0);
    ctx.moveTo(7, -5);
    ctx.quadraticCurveTo(10, -2, 13, 0);
    ctx.moveTo(11, -3);
    ctx.quadraticCurveTo(14, -1, 16, 0);
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.36;
    ctx.globalAlpha = c.ink ? 0.68 : 0.56;
    ctx.stroke();
    ctx.restore();
  }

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

  // Vector Canvas2D drawing routines matching atlas/render/symbols.js cleanly.
  function drawPeak(ctx, c, x, y, s, k) {
    const snow = c.snow || "#faf2dd";
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const flank = k >= 6;
    const h = flank ? -11 - (k - 6) : -18 - (k % 4) * 1.4;
    const top = ((k % 3) - 1) * 1.5;

    // Peak silhouette fill
    ctx.beginPath();
    if (flank) {
      ctx.moveTo(-19, 1);
      ctx.quadraticCurveTo(-10, h * 0.75, top, h);
      ctx.quadraticCurveTo(9, h * 0.8, 19, 1);
    } else if (k === 1) {
      ctx.moveTo(-22, 1);
      ctx.lineTo(-15, -5);
      ctx.lineTo(-8, -16);
      ctx.lineTo(-3, -11);
      ctx.lineTo(2, h);
      ctx.lineTo(9, -12);
      ctx.lineTo(17, -3);
      ctx.lineTo(23, 1);
    } else {
      ctx.moveTo(-21, 1);
      ctx.lineTo(-14, -4);
      ctx.lineTo(-9, -11);
      ctx.lineTo(top, h);
      ctx.lineTo(6, -14);
      ctx.lineTo(12, -8);
      ctx.lineTo(18, -2);
      ctx.lineTo(23, 1);
    }
    ctx.fillStyle = c.peak;
    ctx.fill();
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.78;
    ctx.stroke();

    // Shaded eastern slope
    ctx.beginPath();
    ctx.moveTo(top, h);
    ctx.lineTo(flank ? 11 : 8, flank ? -5 : -12);
    ctx.lineTo(flank ? 19 : 23, 1);
    ctx.lineTo(2, 0);
    ctx.lineTo(top + 1.5, h * 0.45);
    ctx.closePath();
    ctx.fillStyle = c.shadow;
    ctx.fill();

    // Ridge spine & hatch marks
    ctx.beginPath();
    ctx.moveTo(top, h);
    ctx.lineTo(top + 1.5, h * 0.55);
    ctx.lineTo(top - 0.5, h * 0.25);
    ctx.lineTo(1, 0);
    if (!flank) {
      ctx.moveTo(top + 2, h * 0.72);
      ctx.lineTo(top + 7, h * 0.42);
      ctx.moveTo(top + 2, h * 0.5);
      ctx.lineTo(top + 10, h * 0.14);
      ctx.moveTo(top + 3, h * 0.28);
      ctx.lineTo(top + 9, 0);
    }
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.46;
    ctx.stroke();

    // Subtle alpine snowcap on central peaks
    if (!flank) {
      ctx.beginPath();
      ctx.moveTo(top, h + 0.8);
      ctx.lineTo(top + 4.2, h + 5.2);
      ctx.lineTo(top + 1.5, h + 6.4);
      ctx.lineTo(top - 0.5, h + 5.0);
      ctx.lineTo(top - 3.6, h + 6.2);
      ctx.closePath();
      ctx.fillStyle = snow;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTree(ctx, c, x, y, s, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.strokeStyle = c.bark;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, 1);
    ctx.lineTo(0, -3);
    ctx.moveTo(-2, 1);
    ctx.lineTo(2, 1);
    ctx.stroke();

    const pine = k % 3 !== 2;
    ctx.fillStyle = c.foliage[k % c.foliage.length];
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    if (pine) {
      const h = -13 - (k % 3) * 1.4;
      ctx.moveTo(0, h);
      ctx.lineTo(-2.5, h * 0.6);
      ctx.lineTo(-1.3, h * 0.6);
      ctx.lineTo(-4.2, -4.5);
      ctx.lineTo(-2.1, -4.5);
      ctx.lineTo(-5, -1);
      ctx.quadraticCurveTo(0, 1, 5, -1);
      ctx.lineTo(2.1, -4.5);
      ctx.lineTo(4.2, -4.5);
      ctx.lineTo(1.3, h * 0.6);
      ctx.lineTo(2.5, h * 0.6);
      ctx.closePath();
    } else {
      ctx.moveTo(-3.5, -1);
      ctx.quadraticCurveTo(-7.2, -2.4, -5.1, -6.5);
      ctx.quadraticCurveTo(-5.8, -10.2, -2.4, -10.8);
      ctx.quadraticCurveTo(0, -14, 3.2, -11.6);
      ctx.quadraticCurveTo(6.8, -10.4, 5.4, -7);
      ctx.quadraticCurveTo(7.8, -3.8, 4.6, -2.2);
      ctx.quadraticCurveTo(2.8, 0.8, -3.5, -1);
      ctx.closePath();
    }
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawKeep(ctx, c, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.85;
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.lineTo(-4, -9);
    ctx.lineTo(0, -13);
    ctx.lineTo(4, -9);
    ctx.lineTo(4, 1);
    ctx.closePath();
    ctx.rect(-7, -6, 14, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(-3, -10);
    ctx.lineTo(0, -15);
    ctx.lineTo(3, -10);
    ctx.closePath();
    ctx.rect(-8, -8, 4, 9);
    ctx.rect(4, -8, 4, 9);
    ctx.moveTo(-9, -8);
    ctx.lineTo(-6, -12);
    ctx.lineTo(-3, -8);
    ctx.closePath();
    ctx.moveTo(3, -8);
    ctx.lineTo(6, -12);
    ctx.lineTo(9, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawShip(ctx, c, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 1;
    // Masts & yards
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.lineTo(0, 2);
    ctx.moveTo(-24, -52);
    ctx.lineTo(-24, 2);
    ctx.moveTo(22, -52);
    ctx.lineTo(22, 2);
    ctx.moveTo(-22, -58);
    ctx.lineTo(22, -58);
    ctx.moveTo(-36, -43);
    ctx.lineTo(-11, -43);
    ctx.stroke();

    // Sails
    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.moveTo(-18, -58);
    ctx.quadraticCurveTo(5, -54, 20, -58);
    ctx.quadraticCurveTo(30, -36, 18, -18);
    ctx.quadraticCurveTo(2, -12, -20, -18);
    ctx.quadraticCurveTo(-9, -37, -18, -58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-34, -42);
    ctx.quadraticCurveTo(-20, -40, -12, -43);
    ctx.quadraticCurveTo(-6, -29, -13, -19);
    ctx.quadraticCurveTo(-24, -16, -35, -20);
    ctx.quadraticCurveTo(-27, -30, -34, -42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hull
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.moveTo(-46, -11);
    ctx.quadraticCurveTo(-40, -22, -30, -18);
    ctx.quadraticCurveTo(-10, -12, 18, -14);
    ctx.quadraticCurveTo(34, -16, 48, -24);
    ctx.quadraticCurveTo(46, -11, 35, 2);
    ctx.lineTo(28, 8);
    ctx.lineTo(-30, 8);
    ctx.quadraticCurveTo(-42, 4, -46, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pennant
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(12, -74, 22, -67);
    ctx.lineTo(14, -64);
    ctx.lineTo(0, -63);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wake ripples
    ctx.beginPath();
    ctx.moveTo(-54, 12);
    for (let i = 0; i < 8; i++) ctx.quadraticCurveTo(-47 + i * 14, 8.5, -40 + i * 14, 12);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  function drawCompass(ctx, c, [cx, cy]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `700 16px ${c.font.face}`;
    if (c.modern) {
      ctx.fillStyle = c.pen;
      ctx.beginPath();
      ctx.moveTo(-9, 28);
      ctx.lineTo(0, -26);
      ctx.lineTo(9, 28);
      ctx.lineTo(0, 21);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(0, 19);
      ctx.lineTo(7, 26);
      ctx.closePath();
      ctx.fill();
      ctx.font = `700 12.5px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3;
      ctx.strokeText("N", 0, -31);
      ctx.fillStyle = c.pen;
      ctx.fillText("N", 0, -31);
      ctx.restore();
      return;
    }

    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = c.paper;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 64; i++) {
      const ang = (i * Math.PI * 2) / 64;
      const r0 = i % 4 ? 40 : 42;
      ctx.lineWidth = i % 4 ? 0.5 : 1.1;
      ctx.beginPath();
      ctx.moveTo(Math.sin(ang) * r0, -Math.cos(ang) * r0);
      ctx.lineTo(Math.sin(ang) * 35, -Math.cos(ang) * 35);
      ctx.stroke();
    }

    for (let i = 0; i < 16; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 8);
      const n = i % 4 === 0 ? 58 : i % 2 === 0 ? 40 : 25;
      const a = i % 2 === 0 ? 6.5 : 2.8;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(0, -n);
      ctx.lineTo(a, -8.5);
      ctx.lineTo(0, 0);
      ctx.lineTo(-a, -8.5);
      ctx.closePath();
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -n);
      ctx.lineTo(a, -8.5);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = i % 4 === 0 ? c.pen : c.trim;
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = c.paper;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineJoin = "round";
    for (const [ch, tx, ty, sz] of [
      ["N", 0, -63, 17],
      ["S", 0, 74, 15],
      ["W", -70, 5, 15],
      ["E", 70, 5, 15],
    ]) {
      ctx.font = `700 ${sz}px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3;
      ctx.strokeText(ch, tx, ty);
      ctx.fillStyle = c.pen;
      ctx.fillText(ch, tx, ty);
    }
    ctx.restore();
  }

  function drawCartouche(ctx, c, data) {
    const xy = data.geography.cartouche;
    if (!c.layers.cartouche || !xy) return;
    const name = data.name.replace(/^The /, "");
    const titleSize = Math.min(c.modern ? 31 : 45, Math.round((c.modern ? 470 : 660) / Math.max(6, name.length)));
    const boxW = Math.min(340, Math.max(264, name.length * titleSize * 0.62 + 54));
    const halfW = boxW / 2;

    ctx.save();
    ctx.translate(xy[0], xy[1]);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";

    const hasThe = data.name.startsWith("The ");
    const topY = hasThe ? -44 : -26;
    const boxH = hasThe ? 174 : 156;
    if (c.modern) {
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.76;
      ctx.beginPath();
      ctx.roundRect(-halfW, topY, boxW, boxH, 3);
      ctx.fill();
      ctx.strokeStyle = c.trim;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 0.75;
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.86;
      ctx.beginPath();
      ctx.roundRect(-halfW, topY, boxW, boxH, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = c.trim;
      ctx.globalAlpha = 0.75;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.roundRect(-halfW + 4, topY + 4, boxW - 8, boxH - 8, 2.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const haloText = (str, tx, ty, font, color) => {
      ctx.font = font;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.88;
      ctx.strokeText(str, tx, ty);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.fillText(str, tx, ty);
    };

    if (data.name.startsWith("The ")) {
      haloText("T H E", 0, -21, `700 12.5px ${c.font.face}`, c.trim);
    }
    haloText(c.modern ? name.toUpperCase() : name, 0, 21, `700 ${titleSize}px ${c.font.face}`, c.pen);

    // Divider rule
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-118, 43);
    ctx.lineTo(-14, 43);
    ctx.lineTo(0, 37.5);
    ctx.lineTo(14, 43);
    ctx.lineTo(118, 43);
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(0, 43, 2.8, 0, Math.PI * 2);
    ctx.fill();

    haloText(data.title.toUpperCase(), 0, 72, `700 11.2px ${c.font.face}`, c.pen);
    if (data.author) haloText(data.author, 0, 93, `italic 600 15px ${c.font.face}`, c.pen);

    if (data.geography.scale) {
      const w = data.geography.scale.width || 110;
      const half = w / 2, q = w / 4;
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 0.7;
      ctx.fillRect(-half, 108, w, 4.5);
      ctx.strokeRect(-half, 108, w, 4.5);
      ctx.fillStyle = c.pen;
      ctx.fillRect(-half, 108, q, 4.5);
      ctx.fillRect(0, 108, q, 4.5);
      ctx.font = `700 9.2px ${c.font.face}`;
      ctx.fillStyle = c.trim;
      ctx.fillText(data.geography.scale.label, 0, 123);
    } else {
      const note = data.geography.allEstimated ? "SCHEMATIC · APPROXIMATE POSITIONS" : "ILLUSTRATIVE CARTOGRAPHY";
      ctx.font = `700 8.8px ${c.font.face}`;
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.82;
      ctx.fillText(note, 0, 118);
    }
    ctx.restore();
  }

  function drawNeatline(ctx, c) {
    if (!c.layers.frame) return;
    ctx.save();
    // Outer margin mask
    ctx.fillStyle = c.paper;
    ctx.fillRect(0, 0, 1400, 7);
    ctx.fillRect(0, 953, 1400, 7);
    ctx.fillRect(0, 0, 7, 960);
    ctx.fillRect(1393, 0, 7, 960);

    // Engraved degree ticks
    ctx.fillStyle = c.pen;
    ctx.globalAlpha = c.modern ? 0.28 : 0.22;
    for (let x = 14; x < 1386; x += 68) {
      const w = Math.min(34, 1386 - x);
      ctx.fillRect(x, 7.5, w, 4);
      ctx.fillRect(x, 948.5, w, 4);
    }
    for (let y = 14; y < 946; y += 64) {
      const h = Math.min(32, 946 - y);
      ctx.fillRect(7.5, y, 4, h);
      ctx.fillRect(1388.5, y, 4, h);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.pen;
    ctx.lineWidth = c.modern ? 1.35 : 2;
    ctx.strokeRect(7, 7, 1386, 946);
    ctx.lineWidth = c.modern ? 0.65 : 0.85;
    ctx.strokeRect(12, 12, 1376, 936);

    if (c.modern) {
      ctx.restore();
      return;
    }
    // Corner filigree
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(i % 2 ? 1388 : 12, i < 2 ? 12 : 948);
      ctx.scale(i % 2 ? -1 : 1, i < 2 ? 1 : -1);
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.quadraticCurveTo(0, 19, 23, 23);
      ctx.quadraticCurveTo(19, 0, 44, 0);
      ctx.moveTo(0, 22);
      ctx.lineTo(22, 0);
      ctx.moveTo(0, 11);
      ctx.lineTo(11, 0);
      ctx.stroke();
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.moveTo(5, 5);
      ctx.lineTo(15, 10);
      ctx.lineTo(10, 15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = c.pen;
      ctx.beginPath();
      ctx.arc(22, 22, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSkyBase(ctx, c, data, geom, view, opts = {}) {
    const [cx, cy] = data.geography.core;
    const { cloud, dark, dust, layers, sky } = c;
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const strokeScale = 1 / Math.pow(zoomRatio, 0.54);
    const starScale = Math.max(0.45, Math.pow(zoomRatio, -0.42));
    const disp = opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = disp ? disp.ornaments !== false && !opts.skipOrnaments : !opts.skipOrnaments;
    const p2d = ensureCanvasPaths(geom, "stars");

    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1180);
    bg.addColorStop(0, dark ? "#102338" : "#f4f9f9");
    bg.addColorStop(0.55, sky);
    bg.addColorStop(1, dark ? "#040b14" : "#d8e6e8");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1400, 960);

    const hasOrbits = !!(geom.orbits && geom.orbits.length);
    const hasStarBody = !!(geom.bodies && geom.bodies.some((b) => b.kind === "star"));

    if (layers.grid && (showNetworks || showBoundaries)) {
      ctx.save();
      if (showNetworks) {
        ctx.strokeStyle = dust;
        ctx.lineWidth = (hasOrbits ? 0.45 : 0.5) * strokeScale;
        ctx.globalAlpha = hasOrbits ? (dark ? 0.16 : 0.2) : dark ? 0.22 : 0.26;
        if (!hasOrbits) {
          ctx.setLineDash([2 * strokeScale, 5 * strokeScale]);
          for (let i = 1; i <= 14; i++) {
            ctx.beginPath();
            ctx.arc(cx, cy, 70 * i, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * 1850, cy + Math.sin(a) * 1850);
        }
        ctx.stroke();
      }

      if (hasOrbits) {
        for (const o of geom.orbits) {
          if (o.kind === "zone" ? !showBoundaries : !showNetworks) continue;
          if (zoomRatio < (o.minZoom ?? 1) && (o.minZoom ?? 1) > 1.6) continue;
          const [ox, oy] = o.center;
          ctx.save();
          ctx.translate(ox, oy);
          if (o.angle) ctx.rotate((o.angle * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, o.rx, o.ry, 0, 0, Math.PI * 2);
          if (o.kind === "zone") {
            ctx.strokeStyle = c.trim;
            ctx.lineWidth = 1.05 * strokeScale;
            ctx.setLineDash([7 * strokeScale, 5 * strokeScale]);
            ctx.globalAlpha = dark ? 0.48 : 0.52;
          } else if (o.kind === "moon") {
            ctx.strokeStyle = dust;
            ctx.lineWidth = 0.65 * strokeScale;
            ctx.setLineDash([2.5 * strokeScale, 2.5 * strokeScale]);
            ctx.globalAlpha = dark ? 0.36 : 0.4;
          } else {
            ctx.strokeStyle = dust;
            ctx.lineWidth = 0.85 * strokeScale;
            ctx.setLineDash([]);
            ctx.globalAlpha = dark ? 0.36 : 0.42;
          }
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    }

    const drawDots = (pts, color, r, alpha) => {
      const rr = r * starScale;
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const x = pts[i][0], y = pts[i][1];
        if (!inView(x, y, 4, view)) continue;
        ctx.moveTo(x + rr, y);
        ctx.arc(x, y, rr, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    if (layers.scatter && showTerrain) {
      ctx.save();
      drawDots(geom.scatter[0], dust, 0.42, dark ? 0.34 : 0.24);
      drawDots(geom.scatter[1], dust, 0.7, dark ? 0.56 : 0.38);
      drawDots(geom.scatter[2], dark ? "#fff1d0" : dust, 1.05, dark ? 0.78 : 0.5);
      ctx.restore();
    }

    if (geom.belts && geom.belts.length && showTerrain) {
      ctx.save();
      if (layers.clouds) {
        for (const b of geom.belts) {
          const [bx, by] = b.center || data.geography.core;
          const mid = (b.inner + b.outer) * 0.5;
          ctx.save();
          ctx.translate(bx, by);
          if (b.angle) ctx.rotate((b.angle * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, mid, mid * (b.aspect ?? 1), 0, 0, Math.PI * 2);
          ctx.strokeStyle = c.ink ? dust : cloud;
          ctx.lineWidth = b.outer - b.inner;
          ctx.globalAlpha = c.ink ? 0.05 : dark ? 0.065 : 0.09;
          ctx.stroke();
          ctx.restore();
        }
      }
      if (layers.scatter && geom.beltDots) {
        if (geom.beltDots[0]?.length) drawDots(geom.beltDots[0], dust, 0.5, c.ink ? 0.42 : dark ? 0.52 : 0.45);
        if (geom.beltDots[1]?.length) drawDots(geom.beltDots[1], c.ink ? c.pen : c.trim, 0.85, c.ink ? 0.55 : dark ? 0.68 : 0.52);
      }
      ctx.restore();
    }

    if (layers.clouds && showTerrain) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let ai = 0; ai < geom.armSplines.length; ai++) {
        const arm = geom.armSplines[ai];
        const ap = p2d?.armP2D?.[ai];
        for (const [w, col, op] of [
          [96, cloud, dark ? 0.055 : 0.085],
          [48, cloud, dark ? 0.08 : 0.11],
          [18, dark ? "#9fd8de" : cloud, dark ? 0.07 : 0.09],
        ]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = w;
          ctx.globalAlpha = op;
          if (ap) ctx.stroke(ap);
          else {
            ctx.beginPath();
            traceCubics(ctx, arm.cubics);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }

    if (layers.arms && showTerrain) {
      ctx.save();
      drawDots(geom.armStars[0], dust, 0.46, c.ink ? 0.28 : dark ? 0.48 : 0.36);
      drawDots(geom.armStars[1], dark ? "#e8f2ff" : dust, 0.72, c.ink ? 0.38 : dark ? 0.68 : 0.45);
      drawDots(geom.armStars[2], c.ink ? dust : c.core, 0.85, c.ink ? 0.32 : dark ? 0.72 : 0.5);
      drawDots(geom.armStars[3], dark ? "#99d6ff" : c.water, 1.1, c.ink ? 0.42 : dark ? 0.78 : 0.48);
      ctx.restore();
    }

    if (layers.core && !hasStarBody && showTerrain) {
      ctx.save();
      const g1 = ctx.createRadialGradient(cx, cy, 0, cx, cy, 185);
      g1.addColorStop(0, c.core);
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = dark ? 0.48 : 0.38;
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(cx, cy, 185, 0, Math.PI * 2);
      ctx.fill();

      drawDots(geom.coreStars, c.ink ? dust : c.core, 0.65, dark ? 0.62 : 0.45);

      const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, 52);
      g2.addColorStop(0, dark ? "#fff7df" : "#fff9e8");
      g2.addColorStop(0.4, c.core);
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.globalAlpha = dark ? 0.9 : 0.8;
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.65;
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.65;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = dark ? "#fff9eb" : c.pen;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5 * Math.max(0.55, starScale), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (geom.bodies && geom.bodies.length) {
      const ink = !!c.ink;
      for (const b of geom.bodies) {
        const [bx, by] = b.at;
        const r = b.r;
        if (!inView(bx, by, r * 3.5, view)) continue;
        const fill = ink ? "#ffffff" : b.tint || (b.kind === "star" ? c.core : b.kind === "ice" ? c.water : b.kind === "gas" ? c.trim : dust);
        const rim = ink ? c.pen : dark ? "#f6e8c8" : c.pen;
        ctx.save();
        if (b.kind === "star") {
          if (!ink) {
            ctx.fillStyle = fill;
            ctx.globalAlpha = dark ? 0.16 : 0.22;
            ctx.beginPath();
            ctx.arc(bx, by, r * 2.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = dark ? 0.34 : 0.38;
            ctx.beginPath();
            ctx.arc(bx, by, r * 1.65, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = c.pen;
            ctx.globalAlpha = 0.75;
            for (let i = 0; i < 16; i++) {
              const a = (i * Math.PI) / 8;
              ctx.lineWidth = (i % 2 ? 0.6 : 1.0) * strokeScale;
              ctx.beginPath();
              ctx.moveTo(bx + Math.cos(a) * r * 1.25, by + Math.sin(a) * r * 1.25);
              ctx.lineTo(bx + Math.cos(a) * r * (i % 2 ? 1.8 : 2.2), by + Math.sin(a) * r * (i % 2 ? 1.8 : 2.2));
              ctx.stroke();
            }
          }
          ctx.globalAlpha = 1;
          ctx.fillStyle = ink ? "#ffffff" : fill;
          ctx.strokeStyle = rim;
          ctx.lineWidth = (ink ? 1.4 : 0.9) * strokeScale;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (!ink) {
            ctx.fillStyle = "#fff9e6";
            ctx.globalAlpha = 0.68;
            ctx.beginPath();
            ctx.arc(bx - r * 0.22, by - r * 0.22, r * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          continue;
        }
        const ring = b.rings || (b.kind === "ringed" ? { rx: r * 2.15, ry: r * 0.62, angle: -18 } : null);
        const drawRingHalf = (front) => {
          if (!ring) return;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(((ring.angle || 0) * Math.PI) / 180);
          ctx.beginPath();
          ctx.ellipse(0, 0, ring.rx, ring.ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
          ctx.strokeStyle = ink ? c.pen : dark ? "#ecd59a" : c.trim;
          ctx.lineWidth = Math.max(1.8, r * 0.22) * strokeScale;
          ctx.globalAlpha = ink ? 0.72 : 0.65;
          ctx.stroke();
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = Math.max(0.6, r * 0.06) * strokeScale;
          ctx.globalAlpha = ink ? 0.85 : 0.45;
          ctx.stroke();
          ctx.restore();
        };
        drawRingHalf(false);
        ctx.fillStyle = fill;
        ctx.strokeStyle = rim;
        ctx.lineWidth = (r >= 10 ? 1.1 : 0.8) * strokeScale;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(0.5, r - 0.5), 0, Math.PI * 2);
        ctx.clip();
        if (b.kind === "gas" || b.kind === "ringed") {
          ctx.strokeStyle = ink ? c.pen : c.paper;
          ctx.lineWidth = Math.max(0.7, r * 0.09) * strokeScale;
          ctx.globalAlpha = ink ? 0.42 : 0.26;
          for (const f of [-0.42, 0.05, 0.45]) {
            const dy = r * f;
            ctx.beginPath();
            ctx.moveTo(bx - r, by + dy);
            ctx.quadraticCurveTo(bx, by + dy + r * 0.12, bx + r, by + dy);
            ctx.stroke();
          }
        }
        // Crescent terminator shading
        ctx.fillStyle = ink ? "#d0d0d0" : "#050d16";
        ctx.globalAlpha = ink ? 0.72 : dark ? 0.36 : 0.22;
        ctx.beginPath();
        ctx.arc(bx + r * 0.36, by + r * 0.36, r * 0.96, 0, Math.PI * 2);
        ctx.fill();
        if (!ink) {
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = dark ? 0.22 : 0.3;
          ctx.beginPath();
          ctx.arc(bx - r * 0.28, by - r * 0.28, r * 0.28, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        drawRingHalf(true);
        ctx.restore();
      }
    }

    // Progressive galactic hyperlanes & frontier corridors revealed on zoom
    if (showNetworks && geom.laneGeoms?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let li = 0; li < geom.laneGeoms.length; li++) {
        const lane = geom.laneGeoms[li];
        const minZ = lane.minZoom ?? 1.45;
        if (zoomRatio < minZ && lane.kind !== "hyperlane") continue;
        const fade = lane.kind === "hyperlane" && zoomRatio < minZ ? 0.24 : Math.min(0.85, 0.28 + (zoomRatio - minZ) * 0.65);
        const isMain = lane.kind === "hyperlane";
        ctx.strokeStyle = isMain ? c.trim : c.water;
        ctx.lineWidth = (isMain ? 1.25 : 0.85) * strokeScale;
        ctx.setLineDash(isMain ? [7 * strokeScale, 4 * strokeScale] : [3 * strokeScale, 4.2 * strokeScale]);
        ctx.globalAlpha = fade * (dark ? 0.78 : 0.62);
        const lp = p2d?.laneP2D?.[li];
        if (lp) ctx.stroke(lp);
        else {
          ctx.beginPath();
          traceCubics(ctx, lane.cubics, false);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.frame && showOrnaments) {
      ctx.save();
      ctx.strokeStyle = c.pen;
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(8, 8, 1384, 944);
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 0.55;
      ctx.strokeRect(13, 13, 1374, 934);
      ctx.restore();

      if (data.name) {
        const m =
          skyMod && typeof skyMod.plaqueMetrics === "function"
            ? skyMod.plaqueMetrics(data)
            : {
                w: 238,
                h: 62,
                cx: 119,
                ruleInset: 24,
                titleText: data.name.toUpperCase(),
                subText: (data.title || "").toUpperCase() + (data.author ? " · " + data.author : ""),
                titleSize: 14.5,
                titleTrack: 2.2,
                subSize: 9.2,
                subTrack: 1.2,
              };
        ctx.save();
        ctx.translate(26, 24);
        const hasLS = "letterSpacing" in ctx;
        ctx.font = `700 ${m.titleSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.titleTrack + "px";
        const measuredTitle = ctx.measureText(m.titleText).width;
        ctx.font = `700 ${m.subSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.subTrack + "px";
        const measuredSub = m.subText ? ctx.measureText(m.subText).width : 0;
        // Guarantee generous balanced padding even if fallback fonts measure slightly wider than Cartographer.
        const plaqueW = Math.min(760, Math.max(m.w, Math.ceil((Math.max(measuredTitle, measuredSub) + 38) / 2) * 2));
        const plaqueCx = plaqueW / 2;
        const ruleInset = m.ruleInset;

        ctx.fillStyle = c.paper;
        ctx.globalAlpha = dark ? 0.84 : 0.9;
        ctx.beginPath();
        ctx.roundRect(0, 0, plaqueW, m.h, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.85;
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.fillStyle = c.pen;
        ctx.font = `700 ${m.titleSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.titleTrack + "px";
        ctx.fillText(m.titleText, plaqueCx, 25);
        ctx.strokeStyle = c.trim;
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(ruleInset, 34);
        ctx.lineTo(plaqueW - ruleInset, 34);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.font = `700 ${m.subSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = m.subTrack + "px";
        ctx.fillText(m.subText, plaqueCx, 49);
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.restore();
      }
    }
  }

  function drawLandBase(ctx, c, data, geom, view, reliefImg, opts = {}) {
    const { layers, weights } = c;
    const geo = data.geography;
    const disp = opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = disp ? disp.ornaments !== false && !opts.skipOrnaments : !opts.skipOrnaments;
    const p2d = ensureCanvasPaths(geom, "land");
    // Scale-adaptive cartographic precision:
    // As zoomRatio rises, mountain/tree glyphs stay near crisp constant screen proportion
    // while LOD 1/2 sub-peaks, spurs, understory trees, roads & finer stroke weights emerge!
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const pxPerWorld = opts.pxPerWorld || 2;
    const glyphScale = 1 / Math.pow(zoomRatio, 0.65);
    const strokeScale = 1 / Math.pow(zoomRatio, 0.56);
    const maxLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const lod1Alpha = Math.min(1, Math.max(0, (zoomRatio - 1.42) / 0.45));
    const lod2Alpha = Math.min(1, Math.max(0, (zoomRatio - 2.95) / 0.5));
    const needSpriteScale = pxPerWorld * glyphScale * 1.4;
    const spriteOversample = needSpriteScale > 3.5 ? 6 : 4;
    const useSprites = zoomRatio < 3.0 && needSpriteScale <= 5.8;

    // 1. Ocean
    const traceRegion = (polys) => {
      ctx.beginPath();
      for (let i = 0; i < polys.length; i++) {
        if (geom.survey) tracePoly(ctx, polys[i], true);
        else traceSmoothPoly(ctx, polys[i], true);
      }
    };
    if (geom.hasCoast) {
      const og = ctx.createRadialGradient(1400 * 0.47, 960 * 0.45, 0, 1400 * 0.47, 960 * 0.45, 1400 * 0.76);
      og.addColorStop(0, c.oceanCenter);
      og.addColorStop(1, c.oceanEdge);
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, 1400, 960);

      if (c.modern && layers.frame && showOrnaments) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.45 * strokeScale;
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        for (let gx = 140; gx < 1400; gx += 140) {
          ctx.moveTo(gx, 12);
          ctx.lineTo(gx, 948);
        }
        for (let gy = 120; gy < 960; gy += 120) {
          ctx.moveTo(12, gy);
          ctx.lineTo(1388, gy);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (layers.rays && geo.compass && showTerrain) {
        const [rx, ry] = geo.compass;
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.55 * strokeScale;
        ctx.globalAlpha = c.ink ? 0.1 : 0.22;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + Math.cos(a) * 1700, ry + Math.sin(a) * 1700);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (layers.waves && showTerrain && geom.waves.length) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = (c.ink ? 0.46 : 0.56) * strokeScale;
        ctx.globalAlpha = c.ink ? 0.32 : 0.45;
        ctx.beginPath();
        for (let i = 0; i < geom.waves.length; i++) {
          const [wx, wy, rawWs] = geom.waves[i];
          const ws = rawWs * glyphScale;
          if (!inView(wx, wy, 14 * glyphScale, view)) continue;
          const h = 2.6 * ws;
          ctx.moveTo(wx - 9 * ws, wy);
          ctx.quadraticCurveTo(wx - 6 * ws, wy - h, wx - 3 * ws, wy);
          ctx.quadraticCurveTo(wx, wy + h, wx + 3 * ws, wy);
          ctx.quadraticCurveTo(wx + 6 * ws, wy - h, wx + 9 * ws, wy);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Bathymetry & shore contours
      ctx.save();
      ctx.lineJoin = "round";
      if (!p2d?.coastP2D) traceRegion(geom.coastPolys);
      if (layers.shore && !c.ink && showTerrain) {
        const shoreScale = Math.max(0.45, Math.pow(zoomRatio, -0.35));
        const shorePath = p2d?.coastOuterP2D;
        if (c.modern) {
          for (const [w, col, op, isobath] of [
            [56, "#88bfd5", 0.38, true],
            [38, "#9ecfe1", 0.45, false],
            [24, "#b6dfed", 0.54, true],
            [13, "#cfeef6", 0.64, false],
            [6.0, "#e5f6fb", 0.76, false],
          ]) {
            if (isobath) {
              ctx.strokeStyle = c.water;
              ctx.lineWidth = (w + 1.2) * shoreScale;
              ctx.globalAlpha = 0.12;
              if (shorePath) ctx.stroke(shorePath);
              else ctx.stroke();
            }
            ctx.strokeStyle = col;
            ctx.lineWidth = w * shoreScale;
            ctx.globalAlpha = op;
            if (shorePath) ctx.stroke(shorePath);
            else ctx.stroke();
          }
        } else {
          for (const [w, op] of [
            [42, 0.08],
            [28, 0.12],
            [16, 0.16],
            [6, 0.22],
          ]) {
            ctx.strokeStyle = c.shore;
            ctx.lineWidth = w * shoreScale;
            ctx.globalAlpha = op;
            if (shorePath) ctx.stroke(shorePath);
            else ctx.stroke();
          }
        }
      }
      if (layers.contours && showTerrain) {
        const cScale = Math.max(0.42, strokeScale);
        const cp = p2d?.coastP2D;
        if (c.ink) {
          for (const [w, op, gap] of [
            [27, 0.16, 1.2],
            [19.5, 0.22, 1.2],
            [13.2, 0.29, 1.25],
            [8.0, 0.38, 1.2],
            [4.2, 0.48, 1.1],
            [1.8, 0.6, 0.95],
          ]) {
            ctx.strokeStyle = c.water;
            ctx.lineWidth = w * cScale;
            ctx.globalAlpha = op;
            if (cp) ctx.stroke(cp);
            else ctx.stroke();
            ctx.strokeStyle = c.foam;
            ctx.lineWidth = Math.max(0.4, (w - gap) * cScale);
            ctx.globalAlpha = 1;
            if (cp) ctx.stroke(cp);
            else ctx.stroke();
          }
        } else {
          for (const w of [20, 12, 5.5]) {
            ctx.strokeStyle = c.water;
            ctx.lineWidth = w * cScale;
            ctx.globalAlpha = 0.17;
            if (cp) ctx.stroke(cp);
            else ctx.stroke();
            ctx.strokeStyle = c.foam;
            ctx.lineWidth = Math.max(0.4, (w - 1.4) * cScale);
            ctx.globalAlpha = 0.42;
            if (cp) ctx.stroke(cp);
            else ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Maritime sea lanes across open ocean
      if (showNetworks && geom.roadGeoms?.length) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.78 * strokeScale;
        ctx.setLineDash([1.8 * strokeScale, 4.4 * strokeScale]);
        ctx.globalAlpha = c.ink ? 0.46 : 0.38;
        for (let ri = 0; ri < geom.roadGeoms.length; ri++) {
          const r = geom.roadGeoms[ri];
          if (r.kind !== "sealane") continue;
          const rp = p2d?.roadP2D?.[ri];
          if (rp) ctx.stroke(rp);
          else {
            ctx.beginPath();
            traceCubics(ctx, r.cubics, false);
            ctx.stroke();
          }
        }
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 3. Mainland clipped to coastline
    ctx.save();
    if (geom.hasCoast) {
      if (p2d?.coastP2D) ctx.clip(p2d.coastP2D);
      else {
        traceRegion(geom.coastPolys);
        ctx.clip();
      }
    }
    if (c.usesRelief && reliefImg && showTerrain) {
      const prevSmooth = ctx.imageSmoothingEnabled;
      const prevQual = ctx.imageSmoothingQuality;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(reliefImg, 0, 0, 1400, 960);
      ctx.imageSmoothingEnabled = prevSmooth;
      ctx.imageSmoothingQuality = prevQual;
    } else if (c.base === "tint" || (c.usesRelief && !showTerrain)) {
      const lg = ctx.createRadialGradient(700, 480, 0, 700, 480, 750);
      lg.addColorStop(0, c.landCenter || c.paper);
      lg.addColorStop(0.78, c.landMiddle || c.paper);
      lg.addColorStop(1, c.landEdge || c.paper);
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, 1400, 960);
    } else {
      ctx.fillStyle = c.paper;
      ctx.fillRect(0, 0, 1400, 960);
    }

    if (layers.wash && geom.hasCoast && showTerrain) {
      ctx.strokeStyle = c.wash;
      ctx.lineWidth = 13 * Math.max(0.45, strokeScale);
      ctx.globalAlpha = 0.2;
      if (p2d?.coastOuterP2D) ctx.stroke(p2d.coastOuterP2D);
      else {
        traceRegion(geom.coastPolys);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (c.ink && geom.hasCoast && showTerrain) {
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 3.2 * strokeScale;
      ctx.globalAlpha = 0.08;
      if (p2d?.coastP2D) ctx.stroke(p2d.coastP2D);
      else {
        traceRegion(geom.coastPolys);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (geom.blockGeoms?.length && showTerrain) {
      // Gently fade urban block hatching as zoom climbs so fine-grained street grids shine cleanly.
      const blockHatchAlpha = zoomRatio > 2.2 ? Math.max(0.32, 1 - (zoomRatio - 2.2) * 0.18) : 1;
      for (let bi = 0; bi < geom.blockGeoms.length; bi++) {
        const b = geom.blockGeoms[bi];
        if (b.minZoom > 1.5 && zoomRatio < b.minZoom) continue;
        const box = b.box;
        if (box[2] < view[0] - 10 || box[0] > view[2] + 10 || box[3] < view[1] - 10 || box[1] > view[3] + 10) continue;
        const bp = p2d?.blockP2D?.[bi];
        ctx.fillStyle =
          b.kind === "civic"
            ? c.ink
              ? "#d4d4d4"
              : c.shadow || c.trim
            : b.kind === "cemetery"
              ? c.ink
                ? "#efefef"
                : c.forest
              : c.ink
                ? "#f3f3f3"
                : c.wash || c.landEdge;
        const baseOp = b.kind === "civic" ? (c.ink ? 0.9 : 0.44) : b.kind === "cemetery" ? 0.22 : c.ink ? 0.85 : 0.22;
        ctx.globalAlpha = b.kind === "district" ? baseOp * Math.max(0.55, blockHatchAlpha) : baseOp;
        if (bp) {
          ctx.fill(bp);
        } else {
          ctx.beginPath();
          tracePoly(ctx, b.points, true);
          ctx.fill();
        }
        if (b.hatch && b.hatch !== "none" && opts.showHatch !== false) {
          const pat = getHatchPattern(ctx, c, b.hatch, true, pxPerWorld);
          if (pat) {
            ctx.fillStyle = pat;
            ctx.globalAlpha = blockHatchAlpha;
            if (bp) ctx.fill(bp);
            else ctx.fill();
          }
        }
        ctx.strokeStyle = b.kind === "civic" ? c.pen : c.trim;
        ctx.lineWidth = (b.kind === "civic" ? 0.7 : 0.42) * strokeScale;
        ctx.globalAlpha = b.kind === "civic" ? 0.72 : 0.30 * blockHatchAlpha;
        if (bp) ctx.stroke(bp);
        else ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (layers.grass && showTerrain && geom.grass.length) {
      ctx.save();
      ctx.strokeStyle = c.green;
      ctx.lineWidth = 0.55 * strokeScale;
      ctx.globalAlpha = 0.46;
      ctx.beginPath();
      for (let i = 0; i < geom.grass.length; i++) {
        const [gx, gy, rawGs] = geom.grass[i];
        const gs = rawGs * glyphScale;
        if (!inView(gx, gy, 8 * glyphScale, view)) continue;
        ctx.moveTo(gx - 3 * gs, gy);
        ctx.lineTo(gx - 4.8 * gs, gy - 3.2 * gs);
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx - 0.8 * gs, gy - 5 * gs);
        ctx.moveTo(gx + 2 * gs, gy);
        ctx.lineTo(gx + 3.2 * gs, gy - 3.2 * gs);
        ctx.moveTo(gx - 5.5 * gs, gy + gs);
        ctx.lineTo(gx + 5.5 * gs, gy + gs);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Biomes (deserts & marshes)
    if (showTerrain && geom.desertPolys?.length) {
      ctx.save();
      const dp = p2d?.desertP2D;
      if (!c.ink && !c.modern) {
        if (!dp) traceRegion(geom.desertPolys);
        ctx.fillStyle = "#dfb87a";
        ctx.globalAlpha = 0.24;
        if (dp) ctx.fill(dp);
        else ctx.fill();
        ctx.strokeStyle = "#dfb87a";
        ctx.lineWidth = 10 * strokeScale;
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.12;
        if (dp) ctx.stroke(dp);
        else ctx.stroke();
      }
      if (geom.dunes?.length) {
        ctx.strokeStyle = c.ink ? c.pen : c.trim;
        ctx.lineWidth = (c.ink ? 0.5 : 0.55) * strokeScale;
        ctx.lineCap = "round";
        ctx.globalAlpha = c.modern ? 0.22 : c.ink ? 0.46 : 0.38;
        ctx.beginPath();
        for (let i = 0; i < geom.dunes.length; i++) {
          const [dx, dy, rawS] = geom.dunes[i];
          const s = rawS * glyphScale;
          if (!inView(dx, dy, 14 * glyphScale, view)) continue;
          ctx.moveTo(dx - 8 * s, dy);
          ctx.quadraticCurveTo(dx - 2 * s, dy - 3.6 * s, dx + 3 * s, dy - 1.2 * s);
          ctx.quadraticCurveTo(dx + 7 * s, dy + 0.6 * s, dx + 9 * s, dy + 0.2 * s);
          ctx.moveTo(dx + 1 * s, dy - 1.8 * s);
          ctx.lineTo(dx + 4.2 * s, dy + 0.4 * s);
        }
        ctx.stroke();
      }
      if (geom.sandDots?.length) {
        ctx.fillStyle = c.ink ? c.pen : c.trim;
        ctx.globalAlpha = c.modern ? 0.18 : c.ink ? 0.34 : 0.28;
        const r = 0.52 * strokeScale;
        ctx.beginPath();
        for (let i = 0; i < geom.sandDots.length; i++) {
          const [sx, sy] = geom.sandDots[i];
          if (!inView(sx, sy, 4, view)) continue;
          ctx.moveTo(sx + r, sy);
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.restore();
    }

    if (showTerrain && geom.marshPolys?.length) {
      ctx.save();
      const mp = p2d?.marshP2D;
      if (!c.ink && !c.modern) {
        if (!mp) traceRegion(geom.marshPolys);
        ctx.fillStyle = c.forest;
        ctx.globalAlpha = 0.2;
        if (mp) ctx.fill(mp);
        else ctx.fill();
        ctx.strokeStyle = c.forest;
        ctx.lineWidth = 8 * strokeScale;
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.1;
        if (mp) ctx.stroke(mp);
        else ctx.stroke();
      }
      if (geom.reeds?.length) {
        ctx.strokeStyle = c.ink ? c.pen : c.water;
        ctx.lineWidth = (c.ink ? 0.46 : 0.52) * strokeScale;
        ctx.lineCap = "round";
        ctx.globalAlpha = c.modern ? 0.24 : c.ink ? 0.48 : 0.42;
        ctx.beginPath();
        for (let i = 0; i < geom.reeds.length; i++) {
          const [mx, my, rawS] = geom.reeds[i];
          const s = rawS * glyphScale;
          if (!inView(mx, my, 12 * glyphScale, view)) continue;
          ctx.moveTo(mx - 7 * s, my);
          ctx.lineTo(mx + 7 * s, my);
          ctx.moveTo(mx - 4.5 * s, my + 2.2 * s);
          ctx.lineTo(mx + 5 * s, my + 2.2 * s);
          ctx.moveTo(mx - 2 * s, my);
          ctx.lineTo(mx - 2.8 * s, my - 3.2 * s);
          ctx.moveTo(mx, my);
          ctx.lineTo(mx, my - 4.2 * s);
          ctx.moveTo(mx + 2 * s, my);
          ctx.lineTo(mx + 2.9 * s, my - 3.0 * s);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    if (geom.forestPolys.length && (layers.forest || (c.ink && !geom.survey && showTerrain))) {
      ctx.save();
      const fp = p2d?.forestP2D;
      if (!fp) traceRegion(geom.forestPolys);
      if (layers.forest) {
        if (geom.survey) {
          ctx.fillStyle = c.ink ? "#eaeaea" : c.forest;
          ctx.globalAlpha = c.ink ? 0.72 : 0.38;
          if (fp) ctx.fill(fp);
          else ctx.fill();
          ctx.strokeStyle = c.ink ? c.pen : c.green;
          ctx.lineWidth = 0.7 * strokeScale;
          ctx.globalAlpha = 0.65;
          if (fp) ctx.stroke(fp);
          else ctx.stroke();
        } else if (c.modern) {
          ctx.fillStyle = c.forest;
          ctx.globalAlpha = 0.14;
          if (fp) ctx.fill(fp);
          else ctx.fill();
          ctx.strokeStyle = c.forest;
          ctx.lineJoin = "round";
          ctx.lineWidth = 6.5 * strokeScale;
          ctx.globalAlpha = 0.07;
          if (fp) ctx.stroke(fp);
          else ctx.stroke();
          ctx.lineWidth = 14 * strokeScale;
          ctx.globalAlpha = 0.035;
          if (fp) ctx.stroke(fp);
          else ctx.stroke();
        } else {
          ctx.fillStyle = c.forest;
          ctx.globalAlpha = 0.36;
          if (fp) ctx.fill(fp);
          else ctx.fill();
          ctx.strokeStyle = c.forest;
          ctx.lineWidth = 5.5 * strokeScale;
          ctx.lineJoin = "round";
          ctx.globalAlpha = 0.16;
          if (fp) ctx.stroke(fp);
          else ctx.stroke();
        }
      } else if (c.ink && !geom.survey) {
        const pat = getHatchPattern(ctx, c, "inkForest", false, pxPerWorld);
        if (pat) {
          ctx.fillStyle = pat;
          ctx.globalAlpha = 1;
          if (fp) ctx.fill(fp);
          else ctx.fill();
        }
      }
      ctx.restore();
    }

    // Physical z-order: roads -> rivers -> lakes -> trees -> peaks!
    // Rivers BEFORE lakes (zero white halos across lakes), AND lakes BEFORE trees/peaks (zero Tarbesh lake-on-mountain clipping!).
    if (showNetworks && geom.roadGeoms?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let ri = 0; ri < geom.roadGeoms.length; ri++) {
        const r = geom.roadGeoms[ri];
        if (r.kind === "sealane") continue;
        const minZ = r.minZoom ?? 1.8;
        const alwaysShown = r.kind === "highway" || r.kind === "avenue" || r.kind === "rail" || r.kind === "canal" || r.kind === "wall";
        if (zoomRatio < minZ && !alwaysShown) continue;
        const alpha =
          alwaysShown && zoomRatio < minZ
            ? r.kind === "highway"
              ? 0.42
              : 0.85
            : Math.min(0.92, 0.38 + (zoomRatio - minZ) * 0.55);

        const rp = p2d?.roadP2D?.[ri];
        const strokeRoad = () => {
          if (rp) ctx.stroke(rp);
          else ctx.stroke();
        };
        if (!rp) {
          ctx.beginPath();
          if (r.straight) tracePoly(ctx, r.points, false);
          else traceCubics(ctx, r.cubics, false);
        }

        if (r.kind === "canal") {
          ctx.setLineDash([]);
          ctx.strokeStyle = c.water;
          ctx.lineWidth = 2.6 * strokeScale;
          ctx.globalAlpha = 0.88;
          strokeRoad();
          ctx.strokeStyle = c.ink ? "#ffffff" : c.sea;
          ctx.lineWidth = 1.25 * strokeScale;
          ctx.globalAlpha = 1;
          strokeRoad();
        } else if (r.kind === "avenue" || r.kind === "street" || r.kind === "lane") {
          const outerW = (r.kind === "avenue" ? 2.15 : r.kind === "street" ? 1.25 : 0.78) * strokeScale;
          ctx.setLineDash([]);
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = outerW;
          ctx.globalAlpha = alpha * (r.kind === "avenue" ? (c.ink ? 0.75 : 0.56) : r.kind === "street" ? 0.46 : 0.40);
          strokeRoad();
          if (r.kind !== "lane" || zoomRatio >= 4.0) {
            ctx.strokeStyle = c.ink ? "#ffffff" : c.paper;
            ctx.lineWidth = outerW * (r.kind === "lane" ? 0.46 : 0.54);
            ctx.globalAlpha = r.kind === "lane" ? alpha * 0.82 : alpha;
            strokeRoad();
          }
        } else if (r.kind === "rail") {
          ctx.setLineDash([]);
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = 1.05 * strokeScale;
          ctx.globalAlpha = 0.84;
          strokeRoad();
          ctx.lineWidth = 2.8 * strokeScale;
          ctx.setLineDash([1.0 * strokeScale, 4.2 * strokeScale]);
          ctx.globalAlpha = 0.62;
          strokeRoad();
          ctx.setLineDash([]);
        } else if (r.kind === "wall") {
          ctx.setLineDash([]);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 3.6 * strokeScale;
          ctx.globalAlpha = 0.65;
          strokeRoad();
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = 1.65 * strokeScale;
          ctx.globalAlpha = 0.9;
          strokeRoad();
          ctx.lineWidth = 4.2 * strokeScale;
          ctx.setLineDash([1.5 * strokeScale, 4.8 * strokeScale]);
          ctx.globalAlpha = 0.78;
          strokeRoad();
          ctx.setLineDash([]);
        } else if (r.kind === "tram") {
          ctx.strokeStyle = c.ink ? c.pen : c.water;
          ctx.lineWidth = 0.82 * strokeScale;
          ctx.setLineDash([3.2 * strokeScale, 2.5 * strokeScale]);
          ctx.globalAlpha = alpha * 0.75;
          strokeRoad();
          ctx.setLineDash([]);
        } else {
          const isHighway = r.kind === "highway";
          const rw = (isHighway ? 1.35 : r.kind === "track" ? 0.8 : 1.02) * strokeScale;
          ctx.setLineDash([]);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = rw + 1.3 * strokeScale;
          ctx.globalAlpha = alpha * 0.58;
          strokeRoad();
          ctx.strokeStyle = c.ink ? c.pen : isHighway ? c.trim : c.bark || c.trim;
          ctx.lineWidth = rw;
          ctx.setLineDash(
            isHighway
              ? [6.5 * strokeScale, 2.8 * strokeScale]
              : r.kind === "track"
                ? [1.8 * strokeScale, 3.0 * strokeScale]
                : [4.2 * strokeScale, 3.0 * strokeScale],
          );
          ctx.globalAlpha = alpha;
          strokeRoad();
          ctx.setLineDash([]);
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Rivers BEFORE lakes (smooth C1 curves)
    if (layers.rivers && geom.riverGeoms.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const rw = weights.river * strokeScale;
      const widths = [rw * 0.62, rw * 1.0, rw * 1.54];
      const haloOp = c.modern ? 0.2 : c.ink ? 0.76 : 0.58;
      for (let tier = 0; tier < 3; tier++) {
        const rp = p2d?.riverTierP2D?.[tier];
        if (!rp) {
          ctx.beginPath();
          let any = false;
          for (const r of geom.riverGeoms) {
            const pts = r.tiers[tier];
            if (pts && pts.length >= 2) {
              traceSmoothPoly(ctx, pts, false);
              any = true;
            }
          }
          if (!any) continue;
        }
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = widths[tier] + (c.modern ? 1.0 : 1.4) * strokeScale;
        ctx.globalAlpha = haloOp;
        if (rp) ctx.stroke(rp);
        else ctx.stroke();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = widths[tier];
        ctx.globalAlpha = 1;
        if (rp) ctx.stroke(rp);
        else ctx.stroke();
      }
      ctx.restore();
    }

    if (layers.lakes && geom.lakePolys.length) {
      ctx.save();
      ctx.lineJoin = "round";
      const lp = p2d?.lakeP2D;
      if (!lp) traceRegion(geom.lakePolys);
      if (c.ink) {
        ctx.fillStyle = c.paper;
        if (lp) ctx.fill(lp);
        else ctx.fill();
        const wPat = getHatchPattern(ctx, c, "inkWater", false, pxPerWorld);
        if (wPat) {
          ctx.fillStyle = wPat;
          if (lp) ctx.fill(lp);
          else ctx.fill();
        }
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 3.2 * strokeScale;
        ctx.globalAlpha = 0.16;
        if (lp) ctx.stroke(lp);
        else ctx.stroke();
        ctx.lineWidth = 1.05 * strokeScale;
        ctx.globalAlpha = 1;
        if (lp) ctx.stroke(lp);
        else ctx.stroke();
      } else {
        ctx.fillStyle = c.sea;
        if (lp) ctx.fill(lp);
        else ctx.fill();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.95 * strokeScale;
        if (lp) ctx.stroke(lp);
        else ctx.stroke();
        ctx.strokeStyle = c.shore;
        ctx.lineWidth = (c.modern ? 2.6 : 3.2) * strokeScale;
        ctx.globalAlpha = c.modern ? 0.36 : 0.28;
        if (lp) ctx.stroke(lp);
        else ctx.stroke();
      }
      ctx.restore();
    }

    // Scale-adaptive multi-LOD hills, trees & mountains (4×–6× HiDPI sprites at overview/mid zoom, vector at deep zoom!)
    const sprites =
      useSprites && showTerrain && ((layers.trees && geom.trees.length) || (layers.peaks && (geom.peaks.length || geom.hills?.length)))
        ? getGlyphSprites(c, spriteOversample)
        : null;
    if (layers.peaks && showTerrain && geom.hills?.length) {
      const pad = 26 * glyphScale;
      ctx.save();
      if (sprites) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
      }
      let curAlpha = 1;
      for (let i = 0; i < geom.hills.length; i++) {
        const [hx, hy, hs, hk, hlod] = geom.hills[i];
        const lod = hlod || 0;
        if (lod > maxLod) continue;
        if (!inView(hx, hy, pad, view)) continue;
        const a = lod === 1 && lod1Alpha < 0.99 ? lod1Alpha : 1;
        if (a !== curAlpha) {
          ctx.globalAlpha = a;
          curAlpha = a;
        }
        const s = hs * glyphScale;
        if (sprites) ctx.drawImage(sprites.hills[hk & 3], hx - 24 * s, hy - 16 * s, 48 * s, 20 * s);
        else drawHill(ctx, c, hx, hy, s, hk);
      }
      ctx.restore();
    }
    if (layers.trees && showTerrain && geom.trees.length) {
      const pad = 18 * glyphScale;
      ctx.save();
      if (sprites) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
      }
      let curAlpha = 1;
      for (let i = 0; i < geom.trees.length; i++) {
        const [tx, ty, ts, tk, tlod] = geom.trees[i];
        const lod = tlod || 0;
        if (lod > maxLod) continue;
        if (!inView(tx, ty, pad, view)) continue;
        const a = lod === 1 && lod1Alpha < 0.99 ? lod1Alpha : 1;
        if (a !== curAlpha) {
          ctx.globalAlpha = a;
          curAlpha = a;
        }
        const s = ts * glyphScale;
        if (sprites) {
          ctx.drawImage(sprites.trees[tk & 7], tx - 12 * s, ty - 19 * s, 24 * s, 24 * s);
        } else {
          drawTree(ctx, c, tx, ty, s, tk);
        }
      }
      ctx.restore();
    }

    // Scale-adaptive multi-LOD mountains (4×–6× HiDPI sprites give crisp 4K/5K relief + 7.6× speedup on Malazan!)
    if (layers.peaks && showTerrain && geom.peaks.length) {
      const pad = 28 * glyphScale;
      ctx.save();
      if (sprites) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
      }
      let curAlpha = 1;
      for (let i = 0; i < geom.peaks.length; i++) {
        const [px, py, ps, pk, plod] = geom.peaks[i];
        const lod = plod || 0;
        if (lod > maxLod) continue;
        if (!inView(px, py, pad, view)) continue;
        const a = lod === 0 ? 1 : lod === 1 ? lod1Alpha : lod2Alpha;
        if (a <= 0.02) continue;
        const effA = a < 0.99 ? a : 1;
        if (effA !== curAlpha) {
          ctx.globalAlpha = effA;
          curAlpha = effA;
        }
        const s = ps * glyphScale;
        if (sprites) {
          ctx.drawImage(sprites.peaks[pk & 7], px - 28 * s, py - 28 * s, 56 * s, 32 * s);
        } else {
          drawPeak(ctx, c, px, py, s, pk);
        }
      }
      ctx.restore();
    }
    ctx.restore(); // end clipLand

    // 4. Smooth curved Catmull-Rom boundaries, coast ink, paper grain, ships, panel dividers, ornaments
    if (layers.boundaries && showBoundaries && geom.boundaryCurves?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const bp = p2d?.boundaryP2D;
      const strokeB = () => {
        if (bp) ctx.stroke(bp);
        else {
          ctx.beginPath();
          for (const b of geom.boundaryCurves) traceCubics(ctx, b.cubics, b.closed);
          ctx.stroke();
        }
      };
      if (!c.ink) {
        ctx.setLineDash([]);
        ctx.strokeStyle = c.boundary;
        ctx.lineWidth = (weights.boundary + 3.2) * strokeScale;
        ctx.globalAlpha = 0.11;
        strokeB();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = (weights.boundary + 1.5) * strokeScale;
      ctx.globalAlpha = c.modern ? 0.36 : 0.52;
      strokeB();
      ctx.strokeStyle = c.boundary;
      ctx.lineWidth = weights.boundary * strokeScale;
      ctx.setLineDash([7 * strokeScale, 3 * strokeScale, 1.4 * strokeScale, 3 * strokeScale]);
      ctx.globalAlpha = 1;
      strokeB();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.coast && geom.hasCoast) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = weights.coast * strokeScale;
      if (p2d?.coastP2D) ctx.stroke(p2d.coastP2D);
      else {
        traceRegion(geom.coastPolys);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (layers.texture && showTerrain) {
      blitTextureLayer(ctx, view, c.fade || "#6a4726", 0.78, 0.24, pxPerWorld);
    }

    if (layers.ships && showTerrain && showOrnaments) {
      for (const s of geo.ships || []) drawShip(ctx, c, s[0], s[1], s[2] ?? 1);
    }

    if (geo.panels) {
      const inset = layers.frame && showOrnaments ? 12 : 0;
      ctx.save();
      ctx.beginPath();
      for (const px of geo.panels.x || []) {
        ctx.moveTo(px, inset);
        ctx.lineTo(px, 960 - inset);
      }
      for (const py of geo.panels.y || []) {
        ctx.moveTo(inset, py);
        ctx.lineTo(1400 - inset, py);
      }
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    if (showOrnaments) {
      if (layers.compass && geo.compass) drawCompass(ctx, c, geo.compass);
      drawCartouche(ctx, c, data);
      drawNeatline(ctx, c);
    }
  }

  function drawAirship(ctx, c, x, y, s = 1) {
    const hullFill = c.dark ? c.cutaway : c.ink ? "#ffffff" : c.paper;
    const trimFill = c.dark ? c.accent : c.ink ? "#222222" : c.trim;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = c.pen;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Tail fins
    ctx.fillStyle = trimFill;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-24, -3);
    ctx.lineTo(-34, -11);
    ctx.lineTo(-29, -1);
    ctx.closePath();
    ctx.moveTo(-24, 3);
    ctx.lineTo(-34, 10);
    ctx.lineTo(-29, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dirigible envelope
    ctx.fillStyle = hullFill;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.bezierCurveTo(-26, -11, -8, -14, 14, -11);
    ctx.bezierCurveTo(25, -9, 32, -4, 33, 0);
    ctx.bezierCurveTo(32, 4, 25, 9, 14, 11);
    ctx.bezierCurveTo(-8, 14, -26, 11, -28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Ribs
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(-25, -3);
    ctx.quadraticCurveTo(2, -8, 29, -2);
    ctx.moveTo(-25, 3);
    ctx.quadraticCurveTo(2, 8, 29, 2);
    ctx.moveTo(-10, -11.5);
    ctx.lineTo(-10, 11.5);
    ctx.moveTo(4, -12);
    ctx.lineTo(4, 12);
    ctx.moveTo(17, -9.5);
    ctx.lineTo(17, 9.5);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Cables & gondola
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-10, 11);
    ctx.lineTo(-7, 19);
    ctx.moveTo(4, 12);
    ctx.lineTo(4, 19);
    ctx.moveTo(15, 10);
    ctx.lineTo(11, 19);
    ctx.stroke();
    ctx.fillStyle = trimFill;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(-11, 19);
    ctx.lineTo(14, 19);
    ctx.lineTo(11, 24);
    ctx.lineTo(-8, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-33, 0);
    ctx.lineTo(-42, -2.5);
    ctx.lineTo(-39, 0);
    ctx.lineTo(-42, 2.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCloudBank(ctx, c, x, y, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(-46, 6);
    ctx.bezierCurveTo(-50, -2, -40, -10, -29, -8);
    ctx.bezierCurveTo(-24, -20, -8, -24, 4, -16);
    ctx.bezierCurveTo(12, -24, 30, -20, 34, -8);
    ctx.bezierCurveTo(45, -9, 52, -1, 48, 6);
    ctx.closePath();
    ctx.fillStyle = c.cloud;
    ctx.globalAlpha = c.dark ? 0.14 : c.ink ? 1 : 0.78;
    ctx.fill();
    ctx.strokeStyle = c.dark ? c.cloud : c.pen;
    ctx.lineWidth = 0.9;
    ctx.globalAlpha = c.dark ? 0.38 : c.ink ? 0.55 : 0.34;
    ctx.stroke();
    ctx.lineWidth = 0.55;
    ctx.globalAlpha *= 0.75;
    ctx.beginPath();
    ctx.moveTo(-38, 9);
    ctx.lineTo(38, 9);
    ctx.moveTo(-26, 12.5);
    ctx.lineTo(28, 12.5);
    ctx.moveTo(-14, 16);
    ctx.lineTo(16, 16);
    ctx.stroke();
    ctx.restore();
  }

  const hatchPatternCache = new Map();
  function getHatchPattern(ctx, c, hatch, isBlock = false, pxPerWorld = 2) {
    if (!hatch || hatch === "none") return null;
    const stroke =
      hatch === "wave" || hatch === "ripples" || hatch === "inkWater"
        ? c.water || (c.dark ? c.grid : c.pen)
        : isBlock || hatch === "inkForest"
          ? c.pen
          : c.dark
            ? c.grid
            : c.pen;
    const op =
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
                  : 0.30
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
                        : 0.10;
    const patScale = pxPerWorld > 4.2 ? 8 : 4; // Adaptive 4×–8× HiDPI pattern tiles for razor-sharp hatching at 4K/5K & deep zoom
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
    const key = `${hatch}|${isBlock ? 1 : 0}|${stroke}|${op}|${patScale}`;
    let tile = hatchPatternCache.get(key);
    if (!tile) {
      if (hatchPatternCache.size >= 64) {
        const oldest = hatchPatternCache.keys().next().value;
        hatchPatternCache.delete(oldest);
      }
      tile = document.createElement("canvas");
      tile.width = Math.max(1, Math.round(dims[0] * patScale));
      tile.height = Math.max(1, Math.round(dims[1] * patScale));
      const tctx = tile.getContext("2d");
      tctx.scale(tile.width / dims[0], tile.height / dims[1]);
      tctx.strokeStyle = stroke;
      tctx.fillStyle = stroke;
      tctx.globalAlpha = op;
      tctx.lineWidth = hatch === "wave" ? 0.55 : hatch === "ripples" ? 0.5 : hatch === "inkWater" ? 0.44 : hatch === "cross" ? 0.42 : 0.45;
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
        tctx.moveTo(0, dims[1]);
        tctx.lineTo(dims[0], 0);
        tctx.moveTo(-dims[0], dims[1]);
        tctx.lineTo(dims[0], -dims[1]);
        tctx.moveTo(0, dims[1] * 2);
        tctx.lineTo(dims[0] * 2, 0);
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
      hatchPatternCache.set(key, tile);
    }
    const pat = ctx.createPattern(tile, "repeat");
    if (pat && typeof DOMMatrix !== "undefined") {
      pat.setTransform(new DOMMatrix().scale(dims[0] / tile.width, dims[1] / tile.height));
    }
    return pat;
  }

  function drawElevationBase(ctx, c, data, geom, view, opts = {}) {
    const { layers } = c;
    const geo = data.geography;
    const hz = geom.horizon ?? 860;
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const pxPerWorld = opts.pxPerWorld || 2;
    const strokeScale = 1 / Math.pow(zoomRatio, 0.56);
    const disp = opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = disp ? disp.ornaments !== false && !opts.skipOrnaments : !opts.skipOrnaments;
    const p2d = ensureCanvasPaths(geom, "elevation");

    // 1. Sky & Ground
    if (layers.sky) {
      const sg = ctx.createLinearGradient(0, 0, 0, hz);
      sg.addColorStop(0, c.skyTop);
      sg.addColorStop(1, c.skyBottom);
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 1400, hz);
      const gg = ctx.createLinearGradient(0, hz, 0, 960);
      gg.addColorStop(0, c.ground);
      gg.addColorStop(1, c.stoneShade);
      ctx.fillStyle = gg;
      ctx.fillRect(0, hz, 1400, 960 - hz);
    } else {
      ctx.fillStyle = c.paper;
      ctx.fillRect(0, 0, 1400, 960);
    }

    const groundBandH = Math.min(26, Math.max(0, 960 - hz));
    if (groundBandH > 2) {
      if (showTerrain) {
        ctx.save();
        const pat = getHatchPattern(ctx, c, "diagonal", false, pxPerWorld);
        if (pat) {
          ctx.fillStyle = pat;
          ctx.globalAlpha = c.ink ? 0.75 : 0.6;
          ctx.fillRect(0, hz, 1400, groundBandH);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.6 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(0, hz);
      ctx.lineTo(1400, hz);
      ctx.stroke();
      ctx.lineWidth = 0.6 * strokeScale;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, hz + 3.2);
      ctx.lineTo(1400, hz + 3.2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Architectural drafting grid
    if (layers.grid && showNetworks && opts.showGrid !== false) {
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.4 * strokeScale;
      ctx.globalAlpha = c.dark ? 0.12 : c.ink ? 0.10 : 0.08;
      ctx.beginPath();
      for (let gx = 40; gx < 1400; gx += 40) {
        if (gx % 160 !== 0) {
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, 960);
        }
      }
      for (let gy = 40; gy < 960; gy += 40) {
        if (gy % 160 !== 0) {
          ctx.moveTo(0, gy);
          ctx.lineTo(1400, gy);
        }
      }
      ctx.stroke();
      ctx.lineWidth = 0.65 * strokeScale;
      ctx.globalAlpha = c.dark ? 0.22 : c.ink ? 0.17 : 0.14;
      ctx.beginPath();
      for (let gx = 160; gx < 1400; gx += 160) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 960);
      }
      for (let gy = 160; gy < 960; gy += 160) {
        ctx.moveTo(0, gy);
        ctx.lineTo(1400, gy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Horizontal strata / Ringdom bands
    if (layers.strata && showBoundaries && geom.strata.length) {
      ctx.save();
      geom.strata.forEach((s, idx) => {
        const sx = s.left ?? 14;
        const ex = s.right ?? 1386;
        const tint = s.tint || (s.kind === "cloud" ? c.cloud : s.kind === "ground" || s.kind === "subterranean" ? c.ground : idx % 2 ? c.stone : c.skyBottom);
        ctx.fillStyle = tint;
        ctx.globalAlpha = s.kind === "cloud" ? (c.dark ? 0.08 : 0.22) : s.kind === "tier" ? (c.dark ? 0.09 : 0.12) : 0.1;
        ctx.fillRect(sx, s.top, ex - sx, s.bottom - s.top);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.65 * strokeScale;
        ctx.setLineDash([4 * strokeScale, 4 * strokeScale]);
        ctx.globalAlpha = c.dark ? 0.42 : 0.38;
        ctx.beginPath();
        ctx.moveTo(sx, s.top);
        ctx.lineTo(ex, s.top);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 4. Clouds (background)
    if (layers.clouds && showTerrain && geom.clouds.length) {
      for (const cl of geom.clouds) {
        if (cl[3]) continue;
        const [cx, cy, sc] = cl;
        if (!inView(cx, cy, 65 * (sc ?? 1), view)) continue;
        drawCloudBank(ctx, c, cx, cy, sc ?? 1);
      }
    }

    // 5. Crisp architectural structures + zero-clip Path2D & GPU CanvasPattern hatching
    if (layers.structures && geom.structures.length) {
      ctx.save();
      ctx.lineJoin = "miter";
      const ripplePat = showTerrain ? getHatchPattern(ctx, c, "ripples", false, pxPerWorld) : null;
      for (let si = 0; si < geom.structures.length; si++) {
        const s = geom.structures[si];
        const b = s.box;
        if (b[2] < view[0] - 10 || b[0] > view[2] + 10 || b[3] < view[1] - 10 || b[1] > view[3] + 10) continue;
        const useTint = s.tint && !c.ink && !c.dark;
        let fill = useTint ? s.tint : c.stone, stroke = c.pen, width = 0.98, fillOp = 1, doubleEdge = false, ripples = false;
        if (s.kind === "foundation") {
          fill = useTint ? s.tint : c.stoneShade;
          width = 1.1;
        } else if (s.kind === "cutaway") {
          fill = useTint ? s.tint : c.cutaway;
          width = 1.28;
          doubleEdge = true;
        } else if (s.kind === "interior") {
          fill = useTint ? s.tint : c.interior;
          width = 0.65;
          fillOp = 0.96;
        } else if (s.kind === "water") {
          fill = useTint ? s.tint : c.ink ? "#ececec" : c.sea;
          stroke = c.water;
          width = 0.85;
          fillOp = c.dark ? 0.65 : 0.84;
          ripples = true;
        } else if (s.kind === "glass") {
          fill = useTint ? s.tint : c.ink ? "#f8f8f8" : c.dark ? "#2b6d96" : "#d6ebed";
          stroke = c.dark ? c.water : c.pen;
          width = 0.8;
          fillOp = c.dark ? 0.42 : 0.68;
        } else if (s.kind === "metal") {
          fill = useTint ? s.tint : c.ink ? "#d8d8d8" : c.dark ? "#204c73" : c.stoneShade;
          stroke = c.dark ? c.accent : c.pen;
          width = 1.0;
          fillOp = 0.94;
        } else if (s.kind === "roof") {
          fill = useTint ? s.tint : c.ink ? "#d4d4d4" : c.dark ? "#163b5e" : c.trim;
          width = 0.95;
          fillOp = c.dark ? 0.94 : 0.86;
        } else if (s.kind === "scaffold") {
          fill = null;
          stroke = c.dark ? c.accent : c.pen;
          width = 0.78;
        }
        const sp = p2d?.structP2D?.[si];
        if (!sp) {
          ctx.beginPath();
          tracePoly(ctx, s.points, true);
        }
        if (fill) {
          ctx.fillStyle = fill;
          ctx.globalAlpha = fillOp;
          if (sp) ctx.fill(sp);
          else ctx.fill();
        }
        if (layers.hatch && showTerrain && opts.showHatch !== false && s.hatch && s.hatch !== "none") {
          const pat = getHatchPattern(ctx, c, s.hatch, false, pxPerWorld);
          if (pat) {
            ctx.fillStyle = pat;
            ctx.globalAlpha = 1;
            if (sp) ctx.fill(sp);
            else ctx.fill();
          }
        }
        if (ripples && ripplePat) {
          ctx.fillStyle = ripplePat;
          ctx.globalAlpha = 1;
          if (sp) ctx.fill(sp);
          else ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width * strokeScale;
        if (sp) ctx.stroke(sp);
        else ctx.stroke();
        if (doubleEdge) {
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 0.6 * strokeScale;
          ctx.setLineDash([6 * strokeScale, 3 * strokeScale]);
          ctx.globalAlpha = 0.48;
          if (sp) ctx.stroke(sp);
          else ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }

    // 5.5. Interior / foreground clouds (drawn in front of recessed architectural vaults)
    if (layers.clouds && showTerrain && geom.clouds.length) {
      for (const cl of geom.clouds) {
        if (!cl[3]) continue;
        const [cx, cy, sc] = cl;
        if (!inView(cx, cy, 65 * (sc ?? 1), view)) continue;
        drawCloudBank(ctx, c, cx, cy, sc ?? 1);
      }
    }

    // 6. Architectural linework (progressive minZoom reveal!)
    if (layers.lines && showNetworks && geom.lineGeoms.length) {
      ctx.save();
      for (let li = 0; li < geom.lineGeoms.length; li++) {
        const l = geom.lineGeoms[li];
        if (l.minZoom > 1.35 && zoomRatio < l.minZoom) continue;
        const w = (l.weight ?? (l.kind === "deck" ? 2.2 : l.kind === "wall" ? 1.5 : l.kind === "canal" ? 2.0 : 1.05)) * strokeScale;
        const alpha = l.minZoom > 1.35 ? Math.min(1, 0.3 + (zoomRatio - l.minZoom) * 0.65) : 1;
        const lp = p2d?.lineP2D?.[li];
        const strokeLine = () => {
          if (lp) ctx.stroke(lp);
          else ctx.stroke();
        };
        ctx.save();
        ctx.globalAlpha = alpha;
        if (l.kind === "deck") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.stoneShade;
          ctx.lineWidth = w + 2.4 * strokeScale;
          strokeLine();
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w * 0.72;
          strokeLine();
        } else if (l.kind === "shaft") {
          const half = 2.1 * strokeScale;
          ctx.strokeStyle = c.dark ? c.accent : c.pen;
          for (let i = 1; i < l.points.length; i++) {
            const a = l.points[i - 1], b = l.points[i];
            const dx = b[0] - a[0], dy = b[1] - a[1];
            const len = Math.hypot(dx, dy);
            if (len < 1) continue;
            const nx = (-dy / len) * half, ny = (dx / len) * half;
            ctx.lineWidth = w * 0.72;
            ctx.globalAlpha = alpha * 0.82;
            ctx.beginPath();
            ctx.moveTo(a[0] + nx, a[1] + ny);
            ctx.lineTo(b[0] + nx, b[1] + ny);
            ctx.moveTo(a[0] - nx, a[1] - ny);
            ctx.lineTo(b[0] - nx, b[1] - ny);
            ctx.stroke();
            const steps = Math.floor(len / 8);
            ctx.lineWidth = w * 0.52;
            ctx.globalAlpha = alpha * 0.62;
            ctx.beginPath();
            for (let k = 1; k < steps; k++) {
              const t = k / steps;
              const rx = a[0] + dx * t, ry = a[1] + dy * t;
              ctx.moveTo(rx - nx, ry - ny);
              ctx.lineTo(rx + nx, ry + ny);
            }
            ctx.stroke();
          }
        } else if (l.kind === "cable") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.dark ? c.accent : c.trim;
          ctx.lineWidth = w * 0.8;
          ctx.setLineDash([3 * strokeScale, 2.5 * strokeScale]);
          ctx.globalAlpha = alpha * 0.78;
          strokeLine();
          ctx.setLineDash([]);
        } else if (l.kind === "canal") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.lineCap = "round";
          ctx.strokeStyle = c.water;
          ctx.lineWidth = w + 1.4 * strokeScale;
          ctx.globalAlpha = alpha * 0.35;
          strokeLine();
          ctx.lineWidth = w;
          ctx.globalAlpha = alpha;
          strokeLine();
        } else if (l.kind === "rail") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w * 0.85;
          ctx.globalAlpha = alpha * 0.8;
          strokeLine();
          ctx.lineWidth = w * 2.2;
          ctx.setLineDash([1.2 * strokeScale, 4.5 * strokeScale]);
          ctx.globalAlpha = alpha * 0.55;
          strokeLine();
          ctx.setLineDash([]);
        } else if (l.kind === "guide") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = w * 0.7;
          ctx.setLineDash([5 * strokeScale, 4 * strokeScale]);
          ctx.globalAlpha = alpha * 0.52;
          strokeLine();
          ctx.setLineDash([]);
        } else {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w;
          strokeLine();
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // 7. Engraved airships / vessels
    if (layers.vessels && showTerrain && showOrnaments && geom.vessels.length) {
      for (const v of geom.vessels) drawAirship(ctx, c, v[0], v[1], v[2] ?? 1);
    }

    // 8. Vertical elevation axis
    if (layers.axis && showOrnaments && geom.axis) {
      const { x: ax, top, bottom, label, ticks } = geom.axis;
      const barW = 5.5;
      ctx.save();
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 0.85;
      ctx.fillRect(ax - barW / 2, top, barW, bottom - top);
      ctx.strokeRect(ax - barW / 2, top, barW, bottom - top);
      ctx.fillStyle = c.pen;
      ctx.globalAlpha = 0.78;
      for (let ty = top, idx = 0; ty < bottom; ty += 24, idx++) {
        if (idx % 2 === 0) ctx.fillRect(ax - barW / 2, ty, barW, Math.min(24, bottom - ty));
      }
      ctx.globalAlpha = 1;
      const rightSide = ax < 700;
      const dir = rightSide ? 1 : -1;
      ctx.textAlign = rightSide ? "left" : "right";
      ctx.textBaseline = "alphabetic";
      ctx.font = `700 9.2px ${c.font.face}`;
      for (const t of ticks || []) {
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(ax - barW * 0.9, t.y);
        ctx.lineTo(ax + dir * 13, t.y);
        ctx.stroke();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = c.ink ? 0.96 : 0.82;
        ctx.strokeText(t.label, ax + dir * 17, t.y + 3.4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(t.label, ax + dir * 17, t.y + 3.4);
      }
      if (label) {
        ctx.textAlign = "center";
        ctx.font = `700 9.5px ${c.font.face}`;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.8;
        ctx.strokeText(label.toUpperCase(), ax, top - 10);
        ctx.fillStyle = c.trim;
        ctx.fillText(label.toUpperCase(), ax, top - 10);
      }
      ctx.restore();
    }

    // 9. Paper grain texture (Folio)
    if (layers.texture && showTerrain) {
      blitTextureLayer(ctx, view, c.fade || "#6b4a29", 0.68, 0.22, pxPerWorld);
    }

    if (geo.panels) {
      const inset = layers.frame && showOrnaments ? 12 : 0;
      ctx.save();
      ctx.beginPath();
      for (const px of geo.panels.x || []) {
        ctx.moveTo(px, inset);
        ctx.lineTo(px, 960 - inset);
      }
      for (const py of geo.panels.y || []) {
        ctx.moveTo(inset, py);
        ctx.lineTo(1400 - inset, py);
      }
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // 10. Architectural title block & drafting frame (full plate only)
    if (showOrnaments) {
      if (layers.cartouche && geo.cartouche) {
        const [cx, cy] = geo.cartouche;
        const name = data.name.replace(/^The /, "");
        const hasThe = data.name.startsWith("The ");
        const titleSize = Math.min(28, Math.round(288 / Math.max(8, name.length)));
        const boxW = Math.min(316, Math.max(244, Math.ceil(name.length * (titleSize * 0.72 + 1.8) + 40)));
        const halfW = boxW / 2;
        const scaleNote = geo.scale
          ? geo.scale.label
          : geo.allEstimated
            ? "ARCHITECTURAL SCHEMATIC · APPROXIMATE ELEVATION"
            : "ARCHITECTURAL CROSS-SECTION";
        ctx.save();
        ctx.translate(cx, cy);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = c.dark ? 0.88 : 0.92;
        ctx.beginPath();
        ctx.roundRect(-halfW, -38, boxW, 132, 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        ctx.strokeStyle = c.trim;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 0.65;
        ctx.strokeRect(-halfW + 4, -34, boxW - 8, 124);
        ctx.globalAlpha = 1;
        if (hasThe) {
          ctx.fillStyle = c.trim;
          ctx.font = `700 10.5px ${c.font.face}`;
          ctx.fillText("T H E", 0, -18);
        }
        ctx.fillStyle = c.pen;
        ctx.font = `700 ${titleSize}px ${c.font.face}`;
        ctx.fillText(name.toUpperCase(), 0, 12);
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-halfW + 22, 24);
        ctx.lineTo(halfW - 22, 24);
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.arc(0, 24, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.pen;
        ctx.font = `700 10.2px ${c.font.face}`;
        ctx.fillText((data.title || "").toUpperCase(), 0, 44);
        if (data.author) {
          ctx.font = `italic 600 13.5px ${c.font.face}`;
          ctx.fillText(data.author, 0, 62);
        }
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.86;
        ctx.font = `700 7.9px ${c.font.face}`;
        ctx.fillText(scaleNote, 0, 81);
        ctx.restore();
      }
      if (layers.frame) {
        ctx.save();
        ctx.fillStyle = c.paper;
        ctx.fillRect(0, 0, 1400, 7);
        ctx.fillRect(0, 953, 1400, 7);
        ctx.fillRect(0, 0, 7, 960);
        ctx.fillRect(1393, 0, 7, 960);
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 1.9;
        ctx.strokeRect(7, 7, 1386, 946);
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = 0.75;
        ctx.strokeRect(13, 13, 1374, 934);
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        for (let tx = 80; tx < 1360; tx += 80) {
          ctx.moveTo(tx, 7);
          ctx.lineTo(tx, 13);
          ctx.moveTo(tx, 947);
          ctx.lineTo(tx, 953);
        }
        for (let ty = 80; ty < 920; ty += 80) {
          ctx.moveTo(7, ty);
          ctx.lineTo(13, ty);
          ctx.moveTo(1387, ty);
          ctx.lineTo(1393, ty);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) {
          const kx = i % 2 ? 1387 : 13, ky = i < 2 ? 13 : 947;
          const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(kx, ky + sy * 18);
          ctx.lineTo(kx, ky);
          ctx.lineTo(kx + sx * 18, ky);
          ctx.stroke();
          ctx.fillStyle = c.trim;
          ctx.beginPath();
          ctx.arc(kx + sx * 8, ky + sy * 8, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  function renderBasePlate(canvas, data, styleId, reliefImg, opts = {}) {
    const c = data.styles[styleId];
    const chart = c.elevation ? "elevation" : c.star ? "stars" : data.geography?.chart || "land";
    const geom = map.prepareWorld(data, chart);
    const w = opts.width || 2800;
    const h = opts.height || 1920;
    const box = opts.box || world;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const sx = w / box[2], sy = h / box[3];
    ctx.scale(sx, sy);
    ctx.translate(-box[0], -box[1]);
    const view = [box[0], box[1], box[0] + box[2], box[1] + box[3]];
    const drawOpts = opts.pxPerWorld ? opts : { ...opts, pxPerWorld: Math.max(sx, sy) };
    if (chart === "stars") drawSkyBase(ctx, c, data, geom, view, drawOpts);
    else if (chart === "elevation") drawElevationBase(ctx, c, data, geom, view, drawOpts);
    else drawLandBase(ctx, c, data, geom, view, reliefImg, drawOpts);
    ctx.restore();
  }

  function drawDetailIcon(ctx, c, kind, isHover) {
    const col = isHover ? c.trim : c.pen;
    if (c.star) {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = isHover ? c.pen : c.trim;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -3.2);
      ctx.lineTo(3.2, 0);
      ctx.lineTo(0, 3.2);
      ctx.lineTo(-3.2, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (kind === "fort") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.0;
      ctx.fillRect(-2.7, -2.7, 5.4, 5.4);
      ctx.strokeRect(-2.7, -2.7, 5.4, 5.4);
      ctx.fillStyle = c.trim;
      ctx.beginPath();
      ctx.arc(0, 0, 1.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "ruin") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.95;
      ctx.setLineDash([1.6, 1.2]);
      ctx.beginPath();
      ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === "port") {
      ctx.fillStyle = c.water;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 0, 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "bridge" || kind === "pass") {
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3.1, -1.7);
      ctx.lineTo(3.1, 1.7);
      ctx.moveTo(-3.1, 1.7);
      ctx.lineTo(3.1, -1.7);
      ctx.stroke();
      ctx.strokeStyle = kind === "pass" ? c.trim : col;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (kind === "landmark") {
      ctx.fillStyle = c.trim;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(0, -3.1);
      ctx.lineTo(2.7, 0);
      ctx.lineTo(0, 3.1);
      ctx.lineTo(-2.7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (kind === "estimate") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([1.5, 1.1]);
      ctx.beginPath();
      ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (kind === "town") {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, 2.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 1.25, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = col;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawSettlementMarker(ctx, c, fort, isHover, isSurvey, kind = "") {
    if (c.star) {
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = isHover ? c.trim : c.pen;
      ctx.lineWidth = fort ? 1.05 : 0.8;
      ctx.beginPath();
      ctx.arc(0, 0, fort ? 6.2 : 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fort || isHover ? c.trim : c.pen;
      ctx.beginPath();
      ctx.arc(0, 0, fort ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    if (c.elevation) {
      if (fort) {
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.moveTo(0, -8.2);
        ctx.lineTo(8.2, 0);
        ctx.lineTo(0, 8.2);
        ctx.lineTo(-8.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(0, -6.6);
        ctx.lineTo(6.6, 0);
        ctx.lineTo(0, 6.6);
        ctx.lineTo(-6.6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, 5.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isHover ? c.trim : c.pen;
        ctx.beginPath();
        ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    const sc = isHover ? 1.12 : 1;
    if (!c.modern && !isSurvey) {
      if (kind === "capital") {
        ctx.save();
        ctx.scale(0.92 * sc, 0.92 * sc);
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-10, 1);
        ctx.lineTo(-10, -6);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-6, -11);
        ctx.lineTo(0, -17);
        ctx.lineTo(6, -11);
        ctx.lineTo(6, -6);
        ctx.lineTo(10, -6);
        ctx.lineTo(10, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.moveTo(-4, -11);
        ctx.lineTo(0, -18);
        ctx.lineTo(4, -11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(0, -21);
        ctx.lineTo(4, -19.5);
        ctx.lineTo(0, -18);
        ctx.stroke();
        ctx.restore();
        return;
      }
      if (kind === "city") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 5.4 : 4.4) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 3.4 : 2.7) * sc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.arc(0, 0, 1.5 * sc, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (kind === "port") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 5.2 : 4.2) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -2.8 * sc);
        ctx.lineTo(0, 2.6 * sc);
        ctx.moveTo(-2.1 * sc, -1.1 * sc);
        ctx.lineTo(2.1 * sc, -1.1 * sc);
        ctx.moveTo(-2.7 * sc, 1.1 * sc);
        ctx.quadraticCurveTo(0, 3.6 * sc, 2.7 * sc, 1.1 * sc);
        ctx.lineWidth = 0.85;
        ctx.stroke();
        return;
      }
      if (kind === "ruin") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-5 * sc, 1);
        ctx.lineTo(5 * sc, 1);
        ctx.moveTo(-3.6 * sc, 1);
        ctx.lineTo(-3.6 * sc, -6.5 * sc);
        ctx.lineTo(-1.6 * sc, -5.2 * sc);
        ctx.lineTo(-1.6 * sc, 1);
        ctx.moveTo(1.2 * sc, 1);
        ctx.lineTo(1.2 * sc, -8.2 * sc);
        ctx.lineTo(3.4 * sc, -6.6 * sc);
        ctx.lineTo(3.4 * sc, 1);
        ctx.fill();
        ctx.stroke();
        return;
      }
      if (kind === "temple") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-5 * sc, 1);
        ctx.lineTo(5 * sc, 1);
        ctx.lineTo(5 * sc, -3 * sc);
        ctx.quadraticCurveTo(5 * sc, -8 * sc, 0, -10 * sc);
        ctx.quadraticCurveTo(-5 * sc, -8 * sc, -5 * sc, -3 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = c.trim;
        ctx.beginPath();
        ctx.moveTo(0, -10 * sc);
        ctx.lineTo(0, -14 * sc);
        ctx.moveTo(-2 * sc, -12 * sc);
        ctx.lineTo(2 * sc, -12 * sc);
        ctx.stroke();
        return;
      }
      if (kind === "camp") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(-6.2 * sc, 1);
        ctx.lineTo(0, -9.2 * sc);
        ctx.lineTo(6.2 * sc, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.moveTo(0, -9.2 * sc);
        ctx.lineTo(2.1 * sc, 1);
        ctx.lineTo(-2.1 * sc, 1);
        ctx.closePath();
        ctx.fill();
        return;
      }
      if (kind === "battlefield") {
        ctx.strokeStyle = c.pen;
        ctx.lineCap = "round";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(-4.8 * sc, -4.8 * sc);
        ctx.lineTo(4.8 * sc, 4.8 * sc);
        ctx.moveTo(4.8 * sc, -4.8 * sc);
        ctx.lineTo(-4.8 * sc, 4.8 * sc);
        ctx.stroke();
        return;
      }
      if (kind === "pass") {
        ctx.strokeStyle = c.pen;
        ctx.lineCap = "round";
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-4.4 * sc, -3.8 * sc);
        ctx.quadraticCurveTo(-1.1 * sc, 0, -4.4 * sc, 3.8 * sc);
        ctx.moveTo(4.4 * sc, -3.8 * sc);
        ctx.quadraticCurveTo(1.1 * sc, 0, 4.4 * sc, 3.8 * sc);
        ctx.stroke();
        return;
      }
      if (fort || kind === "fortress") {
        drawKeep(ctx, c, 0, 0, isHover ? 1.04 : 0.88);
        return;
      }
    }
    if (c.modern && !isSurvey) {
      if (kind === "capital") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.arc(0, 0, 6.2 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.arc(0, 0, 3.6 * sc, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = isHover ? c.trim : c.pen;
        ctx.beginPath();
        ctx.arc(0, 0, 1.85 * sc, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (kind === "fortress") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, -6 * sc);
        ctx.lineTo(6 * sc, 0);
        ctx.lineTo(0, 6 * sc);
        ctx.lineTo(-6 * sc, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isHover ? c.trim : c.pen;
        ctx.beginPath();
        ctx.arc(0, 0, 1.8 * sc, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (kind === "port") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 5.2 : 3.8) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = c.water;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 2.1 : 1.5) * sc, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (kind === "ruin") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 1.1;
        ctx.setLineDash([2.4, 1.6]);
        ctx.fillRect(-4 * sc, -4 * sc, 8 * sc, 8 * sc);
        ctx.strokeRect(-4 * sc, -4 * sc, 8 * sc, 8 * sc);
        ctx.setLineDash([]);
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.arc(0, 0, 1.2 * sc, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      if (kind === "battlefield") {
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.84;
        ctx.beginPath();
        ctx.arc(0, 0, 5.2 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.35;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-4 * sc, -4 * sc);
        ctx.lineTo(4 * sc, 4 * sc);
        ctx.moveTo(4 * sc, -4 * sc);
        ctx.lineTo(-4 * sc, 4 * sc);
        ctx.stroke();
        return;
      }
      if (kind === "pass") {
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.arc(0, 0, 5 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-4.2 * sc, -3.6 * sc);
        ctx.quadraticCurveTo(-1 * sc, 0, -4.2 * sc, 3.6 * sc);
        ctx.moveTo(4.2 * sc, -3.6 * sc);
        ctx.quadraticCurveTo(1 * sc, 0, 4.2 * sc, 3.6 * sc);
        ctx.stroke();
        return;
      }
      if (kind === "camp") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.2;
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(0, -5.2 * sc);
        ctx.lineTo(5.2 * sc, 3.6 * sc);
        ctx.lineTo(-5.2 * sc, 3.6 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        return;
      }
      if (kind === "temple") {
        ctx.fillStyle = c.paper;
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(0, 0, (fort ? 5.2 : 4.0) * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = isHover ? c.trim : c.pen;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(0, -2.6 * sc);
        ctx.lineTo(0, 2.6 * sc);
        ctx.moveTo(-2.6 * sc, 0);
        ctx.lineTo(2.6 * sc, 0);
        ctx.stroke();
        return;
      }
    }
    ctx.fillStyle = isHover ? c.trim : c.pen;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, fort ? 5.2 : 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (fort) {
      ctx.fillStyle = c.paper;
      ctx.beginPath();
      ctx.arc(0, 0, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLabelsLayer(ctx, c, labelLayout, view, scale, hoveredSettlement, hoveredDetail, isSurvey = false) {
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    const hasLetterSpacing = "letterSpacing" in ctx;
    let lastFont = "";
    const setFont = (f) => {
      if (f !== lastFont) {
        ctx.font = f;
        lastFont = f;
      }
    };

    // Road & hyperlane inline italic labels (revealed progressively on zoom)
    if (labelLayout.roads?.length) {
      ctx.textAlign = "center";
      if (hasLetterSpacing) ctx.letterSpacing = "0.5px";
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.8;
      for (const r of labelLayout.roads) {
        if (!inView(r.x, r.y, 80 * scale, view)) continue;
        ctx.save();
        ctx.translate(r.x, r.y);
        if (r.angle) ctx.rotate((r.angle * Math.PI) / 180);
        ctx.scale(scale, scale);
        setFont(`italic ${c.font.weight} ${r.fontSize}px ${c.font.face}`);
        ctx.globalAlpha = r.alpha * (c.ink ? 0.96 : 0.82);
        ctx.strokeText(r.name, 0, -2.6);
        ctx.fillStyle = r.isLane ? c.trim : c.ink ? c.pen : c.bark || c.trim;
        ctx.globalAlpha = r.alpha;
        ctx.fillText(r.name, 0, -2.6);
        ctx.restore();
      }
    }

    for (const t of labelLayout.titles) {
      if (t.aabb[2] < view[0] - 40 || t.aabb[0] > view[2] + 40 || t.aabb[3] < view[1] - 40 || t.aabb[1] > view[3] + 40)
        continue;
      const { st } = t;
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.angle) ctx.rotate((t.angle * Math.PI) / 180);
      setFont(`${st.isItalic ? "italic " : ""}${c.font.weight} ${st.fontSize}px ${c.font.face}`);
      ctx.textAlign = "center";
      if (hasLetterSpacing) ctx.letterSpacing = st.tracking + "px";
      ctx.strokeStyle = st.haloColor;
      ctx.lineWidth = st.haloWidth;
      ctx.globalAlpha = st.haloOpacity;
      ctx.strokeText(t.display, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = st.fill;
      ctx.fillText(t.display, 0, 0);
      ctx.restore();
    }

    if (hasLetterSpacing) ctx.letterSpacing = "0px";

    // Progressive zoom-revealed local towns, villages, forts, ruins, ports, passes & deep-zoom estimates
    for (const d of labelLayout.details || []) {
      if (!inView(d.x, d.y, 90 * scale, view)) continue;
      const isHover = hoveredDetail === d.name;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(scale, scale);
      ctx.globalAlpha = isHover ? 1 : d.alpha;

      if (c.layers.markers) drawDetailIcon(ctx, c, d.kind, isHover);

      if (d.label) {
        setFont(`${d.label.italic ? "italic " : ""}${c.font.weight} ${d.label.fontSize}px ${c.font.face}`);
        ctx.textAlign = d.label.anchor === "end" ? "right" : d.label.anchor === "start" ? "left" : "center";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.7;
        ctx.globalAlpha = (isHover ? 1 : d.alpha) * (c.ink ? 0.98 : 0.84);
        ctx.strokeText(d.name, d.label.ox, d.label.oy);
        ctx.globalAlpha = isHover ? 1 : d.alpha;
        ctx.fillStyle = isHover ? c.trim : d.kind === "ruin" || d.kind === "pass" ? c.trim : c.pen;
        ctx.fillText(d.name, d.label.ox, d.label.oy);
      }
      ctx.restore();
    }

    const haloLW = c.elevation ? 4.8 : c.ink ? 3.8 : 3.1;
    const haloOp = c.elevation ? (c.dark ? 0.94 : 0.96) : c.ink ? 0.98 : 0.86;
    for (const s of labelLayout.settlements) {
      if (!inView(s.x, s.y, 120 * scale, view)) continue;
      const isHover = hoveredSettlement === s.name;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(scale, scale);

      if (c.layers.markers) drawSettlementMarker(ctx, c, s.fort, isHover, isSurvey, s.kind);

      if (s.label) {
        setFont(`${c.font.weight} ${s.label.fontSize}px ${c.font.face}`);
        ctx.textAlign = s.label.anchor === "end" ? "right" : s.label.anchor === "start" ? "left" : "center";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = haloLW;
        ctx.globalAlpha = haloOp;
        ctx.strokeText(s.name, s.label.ox, s.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = isHover ? c.trim : c.pen;
        ctx.fillText(s.name, s.label.ox, s.label.oy);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function drawJourneysLayer(ctx, c, journeyLayout, unit, opts = {}) {
    if (!journeyLayout) return;
    const haloColor = c.dark ? c.paper : "#ffffff";
    const showChevrons = opts.showChevrons !== false;
    const showBadges = opts.showBadges !== false;
    const showPresenceRings = opts.showPresenceRings !== false;
    const hoveredRoute = opts.hoveredRoute ?? -1;
    const hoveredStop = opts.hoveredStop || null;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // 0. Soft dashed area-presence rings for landmarks contained inside enclosing regions/forests
    if (showPresenceRings) {
      for (const pr of journeyLayout.presenceRings || []) {
        const dimmed = hoveredRoute >= 0 && pr.routeIdx !== hoveredRoute;
        const alpha = dimmed ? 0.22 : 1;
        const activeRing = pr.chosen || hoveredStop === pr.child || hoveredStop === pr.area;
        ctx.save();
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.fillStyle = pr.stroke;
        ctx.globalAlpha = (activeRing ? 0.16 : 0.08) * alpha;
        ctx.fill();
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = 3.2 * unit;
        ctx.globalAlpha = 0.72 * alpha;
        ctx.stroke();
        ctx.setLineDash([3.8 * unit, 2.8 * unit]);
        ctx.strokeStyle = pr.stroke;
        ctx.lineWidth = (activeRing ? 2.1 : 1.45) * unit;
        ctx.globalAlpha = (activeRing ? 0.96 : 0.8) * alpha;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 1. Route curves & directional chevrons
    for (const leg of journeyLayout.legs) {
      const dimmed = hoveredRoute >= 0 && leg.routeIdx !== hoveredRoute;
      const alpha = dimmed ? 0.22 : 1;
      const haloW = leg.width + (leg.isTrunk ? 3.2 : 2.2) * unit;

      ctx.save();
      ctx.beginPath();
      tracePoly(ctx, leg.pts, false);
      ctx.setLineDash([]);
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = haloW;
      ctx.globalAlpha = (c.dark ? 0.82 : 0.9) * alpha;
      ctx.stroke();

      if (leg.dash) ctx.setLineDash(leg.dash);
      ctx.strokeStyle = leg.stroke;
      ctx.lineWidth = leg.width * (hoveredRoute === leg.routeIdx ? 1.18 : 1);
      ctx.globalAlpha = alpha;
      ctx.stroke();
      ctx.setLineDash([]);

      if (showChevrons && leg.chevrons.length) {
        ctx.beginPath();
        for (const ch of leg.chevrons) {
          ctx.moveTo(ch.leftWing[0], ch.leftWing[1]);
          ctx.lineTo(ch.tip[0], ch.tip[1]);
          ctx.lineTo(ch.rightWing[0], ch.rightWing[1]);
        }
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = leg.width + 1.8 * unit;
        ctx.globalAlpha = 0.88 * alpha;
        ctx.stroke();
        ctx.strokeStyle = leg.stroke;
        ctx.lineWidth = Math.max(1.3 * unit, leg.width * 0.72);
        ctx.globalAlpha = alpha;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Leaders, origin/destination stop pins & conflict-free badges
    const textDark = c.dark ? "#091725" : "#ffffff";
    const strokeEdge = c.dark ? "#eef4fa" : "#18201e";

    for (const b of journeyLayout.badges) {
      const isHover = hoveredStop === b.name;
      const lx = b.anchorX ?? b.x, ly = b.anchorY ?? b.y;
      if (showBadges) {
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(b.u, b.v);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 2.8;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
        ctx.strokeStyle = isHover ? "#d49022" : strokeEdge;
        ctx.lineWidth = unit * 1.15;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Pin at exact stop coordinate (skip duplicate solid pin for ring-anchored area badges)
      if (!b.isRingAnchored) {
        if (b.isOrigin && !b.isDest) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = haloColor;
          ctx.fill();
          ctx.strokeStyle = b.routeColors[0];
          ctx.lineWidth = 1.6 * unit;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[0];
          ctx.fill();
        } else if (b.isDest) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 4.8, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[0];
          ctx.fill();
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = 1.6 * unit;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 1.7, 0, Math.PI * 2);
          ctx.fillStyle = haloColor;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = b.approx ? haloColor : b.fill;
          ctx.fill();
          ctx.strokeStyle = b.approx ? b.fill : haloColor;
          ctx.lineWidth = 1.35 * unit;
          ctx.stroke();
        }
      }

      if ((b.chosen || isHover) && !b.isRingAnchored) {
        const ringColor = isHover ? "#e09c2b" : c.dark ? "#ffffff" : b.activeColor;
        ctx.beginPath();
        ctx.arc(b.x, b.y, unit * 10.5, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 3.6;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = unit * 2.0;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }

      if (!showBadges) continue;

      const bgFill = b.approx ? haloColor : b.fill;
      const borderColor = isHover ? "#e09c2b" : b.approx ? b.fill : c.dark ? "#eef4fa" : b.fill;
      const txtFill = b.approx ? (c.dark ? "#f6e8c8" : b.fill) : c.dark && b.chosen ? "#091725" : textDark;
      const fontSize = (b.label.length > 2 ? 7.6 : b.label.length === 2 ? 8.6 : 10.6) * unit;

      // Halo + capsule
      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        ctx.roundRect(b.u - b.halfW - 1.5 * unit, b.v - b.halfH - 1.5 * unit, b.pillWidth + 3 * unit, b.r * 2 + 3 * unit, b.halfH + 1.5 * unit);
      } else {
        ctx.arc(b.u, b.v, b.r + 1.5 * unit, 0, Math.PI * 2);
      }
      ctx.fillStyle = haloColor;
      ctx.fill();

      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        ctx.roundRect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, b.halfH);
      } else {
        ctx.arc(b.u, b.v, b.r, 0, Math.PI * 2);
      }
      ctx.fillStyle = bgFill;
      ctx.fill();
      if (b.approx) ctx.setLineDash([2.8 * unit, 1.8 * unit]);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = (isHover ? 2.2 : 1.6) * unit;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = `700 ${fontSize}px system-ui, -apple-system, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      ctx.fillStyle = txtFill;
      ctx.fillText(b.label, b.u, b.v + 0.4 * unit);

      if (b.routeColors.length > 1) {
        const pipR = 2.1 * unit;
        const pipStep = 5.2 * unit;
        const startX = b.u - ((b.routeColors.length - 1) * pipStep) / 2;
        const pipY = b.v + b.halfH + 2.5 * unit;
        for (let k = 0; k < b.routeColors.length; k++) {
          ctx.beginPath();
          ctx.arc(startX + k * pipStep, pipY, pipR, 0, Math.PI * 2);
          ctx.fillStyle = b.routeColors[k];
          ctx.fill();
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = 0.8 * unit;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function renderThumbnail(canvas, data, styleId, reliefImg, w, h, cropBox) {
    renderBasePlate(canvas, data, styleId, reliefImg, {
      width: w,
      height: h,
      box: cropBox || data.preview || world,
      skipOrnaments: true,
    });
    const c = data.styles[styleId];
    const box = cropBox || data.preview || world;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(w / box[2], h / box[3]);
    ctx.translate(-box[0], -box[1]);
    const scale = Math.min(1, 0.85 * (box[2] / 720));
    const survey = !!data.geography?.survey;
    const laid = labelsMod.layout(c, data.places, box, Math.max(0.45, Math.min(0.95, scale)), { survey });
    drawLabelsLayer(ctx, c, laid, [box[0], box[1], box[0] + box[2], box[1] + box[3]], Math.max(0.45, Math.min(0.95, scale)), null, null, survey);
    ctx.restore();
  }

  // Ultra-fast (<0.3ms) decoupled hover-only canvas renderer (zero overlayCanvas redraws on mousemove!).
  function renderHoverLayer(canvas, c, hit, hoveredRouteIdx, journeyLayout, tx, opts = {}) {
    const ctx = canvas.getContext("2d");
    const dprX = tx.dprX || tx.dpr || 1;
    const dprY = tx.dprY || tx.dpr || 1;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!hit && !(hoveredRouteIdx >= 0 && journeyLayout)) {
      ctx.restore();
      return;
    }
    ctx.setTransform(dprX, 0, 0, dprY, 0, 0);
    ctx.translate(tx.x, tx.y);
    ctx.scale(tx.scale, tx.scale);
    ctx.beginPath();
    ctx.rect(0, 0, world[2], world[3]);
    ctx.clip();

    const haloColor = c.dark ? c.paper : "#ffffff";
    const unit = opts.unit || 1;
    const labelScale = opts.labelScale || 1;
    const isSurvey = !!opts.isSurvey;
    const showBadges = opts.showBadges !== false;

    if (hoveredRouteIdx >= 0 && journeyLayout) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const leg of journeyLayout.legs) {
        if (leg.routeIdx !== hoveredRouteIdx) continue;
        ctx.beginPath();
        tracePoly(ctx, leg.pts, false);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = leg.width + 4.4 * unit;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        if (leg.dash) ctx.setLineDash(leg.dash);
        ctx.strokeStyle = leg.stroke;
        ctx.lineWidth = leg.width * 1.32;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    if (hit?.kind === "stop") {
      const b = hit.badge;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      if (!b.isRingAnchored) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, unit * 11, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 4.0;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        ctx.strokeStyle = "#e09c2b";
        ctx.lineWidth = unit * 2.2;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      if (showBadges) {
        ctx.beginPath();
        if (b.pillWidth > b.r * 2.05) {
          ctx.roundRect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, b.halfH);
        } else {
          ctx.arc(b.u, b.v, b.r, 0, Math.PI * 2);
        }
        ctx.strokeStyle = "#e09c2b";
        ctx.lineWidth = 2.4 * unit;
        ctx.stroke();
      }
    } else if (hit?.kind === "leg") {
      const leg = hit.leg;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      tracePoly(ctx, leg.pts, false);
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = leg.width + 4.2 * unit;
      ctx.globalAlpha = 0.86;
      ctx.stroke();
      if (leg.dash) ctx.setLineDash(leg.dash);
      ctx.strokeStyle = leg.stroke;
      ctx.lineWidth = leg.width * 1.28;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (hit?.kind === "settlement") {
      const s = hit.settlement;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(labelScale, labelScale);
      if (c.layers.markers) drawSettlementMarker(ctx, c, s.fort, true, isSurvey, s.kind);
      if (s.label) {
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.font = `${c.font.weight} ${s.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = s.label.anchor === "end" ? "right" : s.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = c.elevation ? 4.8 : 3.0;
        ctx.globalAlpha = 0.96;
        ctx.strokeText(s.name, s.label.ox, s.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(s.name, s.label.ox, s.label.oy);
      }
      ctx.restore();
    } else if (hit?.kind === "detail") {
      const d = hit.detail;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(labelScale, labelScale);
      if (c.layers.markers) drawDetailIcon(ctx, c, d.kind, true);
      if (d.label) {
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.font = `${d.label.italic ? "italic " : ""}${c.font.weight} ${d.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = d.label.anchor === "end" ? "right" : d.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.7;
        ctx.globalAlpha = 0.96;
        ctx.strokeText(d.name, d.label.ox, d.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(d.name, d.label.ox, d.label.oy);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function hitTest(wx, wy, scale, labelLayout, journeyLayout, opts = true) {
    const showRoutes = typeof opts === "object" && opts ? opts.routes !== false : true;
    const showBadges = typeof opts === "object" && opts ? opts.badges !== false : opts !== false;
    const showSettlements = typeof opts === "object" && opts ? opts.settlements !== false : true;
    const showDetails = typeof opts === "object" && opts ? opts.zoomLandmarks !== false : true;
    // 1. Badges & stop pins
    if (journeyLayout && showRoutes) {
      const pinTol = Math.max(8 / scale, 6);
      for (let i = journeyLayout.badges.length - 1; i >= 0; i--) {
        const b = journeyLayout.badges[i];
        if (
          showBadges &&
          wx >= b.u - b.halfW - 3 / scale &&
          wx <= b.u + b.halfW + 3 / scale &&
          wy >= b.v - b.halfH - 3 / scale &&
          wy <= b.v + b.halfH + 3 / scale
        ) {
          return { kind: "stop", badge: b };
        }
        if (Math.hypot(wx - b.x, wy - b.y) <= pinTol) {
          return { kind: "stop", badge: b };
        }
      }
      // 2. Route legs
      const legTolSq = Math.max(8 / scale, 4.5) ** 2;
      for (let i = journeyLayout.legs.length - 1; i >= 0; i--) {
        const leg = journeyLayout.legs[i];
        const pts = leg.pts;
        for (let j = 1; j < pts.length; j++) {
          const [d2] = map.distToSegSq(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]);
          if (d2 <= legTolSq) return { kind: "leg", leg };
        }
      }
    }
    // 3. Settlements & zoom-revealed detail landmarks
    if (labelLayout) {
      if (showSettlements) {
        const sTol = Math.max(10 / scale, 6);
        for (const s of labelLayout.settlements) {
          if (Math.hypot(wx - s.x, wy - s.y) <= sTol) return { kind: "settlement", settlement: s };
          if (s.label) {
            const lb = s.label.lb;
            if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "settlement", settlement: s };
          }
        }
      }
      if (showDetails) {
        const dTol = Math.max(8 / scale, 4.5);
        for (const d of labelLayout.details || []) {
          if (Math.hypot(wx - d.x, wy - d.y) <= dTol) return { kind: "detail", detail: d };
          if (d.label) {
            const lb = d.label.lb;
            if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "detail", detail: d };
          }
        }
      }
    }
    return null;
  }

  return {
    renderBasePlate,
    drawLabelsLayer,
    drawJourneysLayer,
    renderHoverLayer,
    renderThumbnail,
    hitTest,
    getGrainCanvas,
  };
})(
  typeof module !== "undefined" ? require("./cartography") : Cartography,
  typeof module !== "undefined" ? require("./render/labels") : AtlasLabels,
  typeof module !== "undefined" ? require("./journeys") : Journeys,
  typeof module !== "undefined" ? require("./render/sky") : AtlasSky,
);
if (typeof module !== "undefined") module.exports = AtlasCanvas;
