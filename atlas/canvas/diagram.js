// Canvas2D executor for Mythograph v3 Diagram plates (100% vector parity with AtlasScene SVG).
((AC) => {
  const { diagramMod, sceneMod, world, blitTextureLayer, getPath2D, onClearCaches } = AC;

  const patCacheByCtx = new WeakMap();
  let patEpoch = 0;
  if (onClearCaches) onClearCaches(() => { patEpoch++; });

  function getDiagPattern(ctx, p) {
    let bucket = patCacheByCtx.get(ctx);
    if (!bucket || bucket.epoch !== patEpoch) {
      bucket = { epoch: patEpoch, map: new Map() };
      patCacheByCtx.set(ctx, bucket);
    }
    const sp = Math.max(3, p.spacing || 8);
    const key = `${p.kind || "hatch"}|${sp}|${p.angle ?? 45}|${p.color || ""}|${p.op ?? 0.25}|${p.width ?? 0.8}|${p.r ?? 0.9}`;
    let hit = bucket.map.get(key);
    if (hit) return hit;

    const scale = 4;
    const tile = document.createElement("canvas");
    tile.width = Math.max(4, Math.round(sp * scale));
    tile.height = Math.max(4, Math.round(sp * scale));
    const tctx = tile.getContext("2d");
    tctx.scale(tile.width / sp, tile.height / sp);
    tctx.strokeStyle = p.color || "#261b11";
    tctx.fillStyle = p.color || "#261b11";
    tctx.globalAlpha = p.op ?? 0.25;
    tctx.lineWidth = p.width ?? 0.8;

    if (p.kind === "dots") {
      tctx.beginPath();
      tctx.arc(sp * 0.5, sp * 0.5, p.r ?? 0.9, 0, Math.PI * 2);
      tctx.fill();
    } else if (p.kind === "cross") {
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(sp, sp);
      tctx.moveTo(sp, 0);
      tctx.lineTo(0, sp);
      tctx.stroke();
    } else {
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(0, sp);
      tctx.moveTo(sp, 0);
      tctx.lineTo(sp, sp);
      tctx.stroke();
    }

    const pat = ctx.createPattern(tile, "repeat");
    if (pat && typeof DOMMatrix !== "undefined") {
      let m = new DOMMatrix().scale(sp / tile.width, sp / tile.height);
      if (p.kind !== "dots" && p.kind !== "cross" && (p.angle ?? 45)) {
        m = new DOMMatrix().rotate(p.angle ?? 45).multiply(m);
      }
      pat.setTransform(m);
    }
    if (pat) bucket.map.set(key, pat);
    return pat;
  }

  function hexToRgba(hex, alpha) {
    if (alpha === undefined || alpha >= 0.999) return hex;
    const rgb = sceneMod?.parseHex ? sceneMod.parseHex(hex) : null;
    if (!rgb) return hex;
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0, Math.min(1, alpha))})`;
  }

  function buildPaintMap(ctx, scene) {
    const paints = new Map();
    for (const g of scene.defs.grads) {
      const grad =
        g.kind === "radial"
          ? ctx.createRadialGradient(g.fx ?? g.cx, g.fy ?? g.cy, 0, g.cx, g.cy, Math.max(1, g.r))
          : ctx.createLinearGradient(g.x1, g.y1, g.x2, g.y2);
      for (const s of g.stops || []) {
        grad.addColorStop(Math.max(0, Math.min(1, s.off ?? 0)), hexToRgba(s.color, s.op));
      }
      paints.set(`url(#${g.id})`, grad);
    }
    for (const p of scene.defs.patterns) {
      const pat = getDiagPattern(ctx, p);
      if (pat) paints.set(`url(#${p.id})`, pat);
    }
    return paints;
  }

  function resolvePaint(val, paints) {
    if (!val || val === "none") return null;
    if (typeof val === "string" && val.startsWith("url(")) {
      return paints.get(val) || null;
    }
    return val;
  }

  function applyRotate(ctx, rot, fx, fy) {
    if (!rot) return;
    if (typeof rot === "number") {
      ctx.translate(fx, fy);
      ctx.rotate((rot * Math.PI) / 180);
      ctx.translate(-fx, -fy);
    } else if (typeof rot === "object" && Number.isFinite(rot.deg)) {
      const cx = rot.cx ?? fx;
      const cy = rot.cy ?? fy;
      ctx.translate(cx, cy);
      ctx.rotate((rot.deg * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }
  }

  function drawDiagramBase(ctx, c, data, geom, view, opts = {}) {
    if (!diagramMod) return;
    const disp = opts.displayOpts || opts.display || null;
    const scene = diagramMod.buildScene(c, data.geography, geom, data, opts);
    drawScene(ctx, c, scene, disp);
    if (c.layers?.texture && !c.ink && !c.dark && (!disp || disp.terrain !== false)) {
      blitTextureLayer(ctx, view || [0, 0, world[2], world[3]], c.fade || "#6a4726", 0.30, 0.08);
    }
  }

  function drawScene(ctx, c, scene, disp) {
    const paints = buildPaintMap(ctx, scene);
    const layerVis = sceneMod?.layerVisible || (() => true);
    const hasRoundRect = typeof ctx.roundRect === "function";
    const hasLS = "letterSpacing" in ctx;
    const fontFace = c.font?.face || "Cartographer, Georgia, serif";

    let clipDepth = 0;
    const cmds = scene.cmds;
    for (let i = 0; i < cmds.length; i++) {
      const cmd = cmds[i];
      if (cmd.op === "clipPush") {
        ctx.save();
        clipDepth++;
        const sp = cmd.spec;
        if (sp.kind === "path") {
          const p2 = getPath2D(sp.d);
          if (p2) ctx.clip(p2);
        } else {
          ctx.beginPath();
          if (sp.kind === "circle") {
            ctx.arc(sp.cx, sp.cy, sp.r, 0, Math.PI * 2);
          } else if (sp.rx && hasRoundRect) {
            ctx.roundRect(sp.x, sp.y, sp.w, sp.h, sp.rx);
          } else {
            ctx.rect(sp.x, sp.y, sp.w, sp.h);
          }
          ctx.clip();
        }
        continue;
      }
      if (cmd.op === "place") {
        ctx.save();
        clipDepth++;
        ctx.translate(cmd.x, cmd.y);
        ctx.scale(cmd.sx, cmd.sy);
        continue;
      }
      if (cmd.op === "clipPop") {
        if (clipDepth > 0) {
          ctx.restore();
          clipDepth--;
        }
        continue;
      }
      if (!layerVis(cmd.layer, disp, c)) continue;

      if (cmd.op === "hillshade") {
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(cmd.image, 0, 0, scene.W, scene.H);
        ctx.restore();
        continue;
      }
      const baseOp = cmd.opacity !== undefined ? cmd.opacity : 1;
      if (cmd.op === "text") {
        ctx.save();
        if (cmd.rotate) applyRotate(ctx, cmd.rotate, cmd.x, cmd.y);
        ctx.font = `${cmd.italic ? "italic " : ""}${cmd.weight || 700} ${cmd.size}px ${fontFace}`;
        ctx.textAlign = cmd.anchor === "start" ? "left" : cmd.anchor === "end" ? "right" : "center";
        ctx.textBaseline = cmd.baseline === "middle" ? "middle" : cmd.baseline === "hanging" ? "top" : "alphabetic";
        if (hasLS) ctx.letterSpacing = cmd.ls ? `${cmd.ls}px` : "0px";
        ctx.globalAlpha = baseOp;
        if (cmd.halo) {
          ctx.lineJoin = "round";
          ctx.strokeStyle = cmd.halo;
          ctx.lineWidth = cmd.haloW ?? 3;
          ctx.strokeText(cmd.text, cmd.x, cmd.y);
        }
        ctx.fillStyle = cmd.fill;
        ctx.fillText(cmd.text, cmd.x, cmd.y);
        ctx.restore();
        continue;
      }

      const fillPaint = resolvePaint(cmd.fill, paints);
      const strokePaint = resolvePaint(cmd.stroke, paints);
      if (!fillPaint && !strokePaint) continue;

      ctx.save();
      if (cmd.op === "rect" && cmd.rotate) applyRotate(ctx, cmd.rotate, cmd.x + cmd.w * 0.5, cmd.y + cmd.h * 0.5);
      else if (cmd.op === "ellipse" && cmd.rotate) applyRotate(ctx, cmd.rotate, cmd.cx, cmd.cy);

      let p2 = null;
      if (cmd.op === "path") {
        p2 = getPath2D(cmd.d);
        if (!p2) {
          ctx.restore();
          continue;
        }
      } else {
        ctx.beginPath();
        if (cmd.op === "rect") {
          if (cmd.rx && hasRoundRect) ctx.roundRect(cmd.x, cmd.y, cmd.w, cmd.h, cmd.rx);
          else ctx.rect(cmd.x, cmd.y, cmd.w, cmd.h);
        } else if (cmd.op === "circle") {
          ctx.arc(cmd.cx, cmd.cy, cmd.r, 0, Math.PI * 2);
        } else if (cmd.op === "ellipse") {
          ctx.ellipse(cmd.cx, cmd.cy, cmd.rx, cmd.ry, 0, 0, Math.PI * 2);
        } else if (cmd.op === "line") {
          ctx.moveTo(cmd.x1, cmd.y1);
          ctx.lineTo(cmd.x2, cmd.y2);
        } else if (cmd.op === "poly" && cmd.pts?.length) {
          ctx.moveTo(cmd.pts[0][0], cmd.pts[0][1]);
          for (let j = 1; j < cmd.pts.length; j++) ctx.lineTo(cmd.pts[j][0], cmd.pts[j][1]);
          if (cmd.closed !== false) ctx.closePath();
        }
      }

      if (fillPaint) {
        ctx.fillStyle = fillPaint;
        ctx.globalAlpha = baseOp * (cmd.fillOp ?? 1);
        if (p2) {
          if (cmd.fillRule === "evenodd") ctx.fill(p2, "evenodd");
          else ctx.fill(p2);
        } else {
          if (cmd.fillRule === "evenodd") ctx.fill("evenodd");
          else ctx.fill();
        }
      }
      if (strokePaint) {
        ctx.strokeStyle = strokePaint;
        ctx.lineWidth = cmd.sw ?? cmd.width ?? 1;
        ctx.globalAlpha = baseOp * (cmd.strokeOp ?? 1);
        ctx.lineCap = cmd.cap || "butt";
        ctx.lineJoin = cmd.join || "miter";
        ctx.setLineDash(cmd.dash && cmd.dash.length ? cmd.dash : []);
        if (p2) ctx.stroke(p2);
        else ctx.stroke();
      }
      ctx.restore();
    }
    while (clipDepth > 0) {
      ctx.restore();
      clipDepth--;
    }
  }

  function drawDiagramHover(ctx, c, hit, unit = 1) {
    const it = hit?.item;
    if (!it) return;
    const halo = c.dark ? c.paper : "#ffffff";
    const accent = c.ink ? c.pen : it.color || c.highlight || c.trim || "#e4bf74";
    const hasRoundRect = typeof ctx.roundRect === "function";

    ctx.save();
    ctx.beginPath();
    if (it.shape === "circle") {
      ctx.arc(it.cx, it.cy, it.r + 2.2 * unit, 0, Math.PI * 2);
    } else if (it.shape === "line") {
      it.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    } else {
      const pad = 2.0 * unit;
      if (it.rx && hasRoundRect) {
        ctx.roundRect(it.x - pad, it.y - pad, it.w + pad * 2, it.h + pad * 2, (it.rx || 4) + pad * 0.5);
      } else {
        ctx.rect(it.x - pad, it.y - pad, it.w + pad * 2, it.h + pad * 2);
      }
    }
    ctx.strokeStyle = halo;
    ctx.lineWidth = 4.2 * unit;
    ctx.globalAlpha = 0.84;
    ctx.stroke();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.2 * unit;
    ctx.globalAlpha = 0.98;
    ctx.stroke();
    ctx.restore();
  }

  function clamp01(v) {
    return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
  }

  function formatDialMinutes(mins) {
    const m = Math.round(Number(mins) || 0);
    const h24 = ((Math.floor(m / 60) % 24) + 24) % 24;
    const mm = ((m % 60) + 60) % 60;
    const suf = h24 >= 12 ? "PM" : "AM";
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(mm).padStart(2, "0")} ${suf}`;
  }

  function drawOverlayChip(ctx, x, y, text, c, col, unit, anchor = "center") {
    const s = String(text || "").trim();
    if (!s || !Number.isFinite(x) || !Number.isFinite(y)) return;
    const fontFace = c?.font?.face || "Cartographer, Georgia, serif";
    const sz = Math.max(8, 9.6 * Math.min(1.25, Math.max(0.85, unit)));
    const panel = c?.panel || (c?.dark ? "#14202c" : c?.ink ? "#ffffff" : "#fbf6ea");
    const pen = c?.pen || (c?.dark ? "#f0e7d5" : "#261b11");
    ctx.save();
    ctx.font = `700 ${sz}px ${fontFace}`;
    const tw = typeof ctx.measureText === "function" ? ctx.measureText(s).width : s.length * sz * 0.52;
    const padX = 8;
    const w = Math.max(46, Math.min(240, tw + padX * 2 + 4));
    const h = sz + 8;
    const W = world?.[2] || 1400;
    const H = world?.[3] || 960;
    let bx = anchor === "left" ? x : anchor === "right" ? x - w : x - w * 0.5;
    let by = y - h * 0.5;
    bx = Math.max(24, Math.min(W - 24 - w, bx));
    by = Math.max(22, Math.min(H - 22 - h, by));

    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(bx, by, w, h, 3);
    else ctx.rect(bx, by, w, h);
    ctx.fillStyle = panel;
    ctx.globalAlpha = 0.95;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1 * Math.min(1.3, unit);
    ctx.globalAlpha = 0.98;
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.fillRect(bx, by, 3, h);

    ctx.fillStyle = pen;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(s, bx + padX + 2, by + h * 0.5 + 0.5);
    ctx.restore();
  }

  // 60fps Tier-2 live playhead / dial hand / crosshairs / column highlight rendered on hoverCanvas
  function drawDiagramDynamicOverlay(ctx, c, geom, scene, playhead, unit = 1) {
    if (!ctx || playhead === undefined || playhead === null) return;
    const ph = typeof playhead === "number" ? { norm: clamp01(playhead) } : playhead;
    if (typeof ph !== "object") return;

    const meta = scene?.meta || geom?.meta || geom?.sceneMeta || null;
    const g = meta?.geometry || geom?.dialMeta || null;
    if (!g || typeof g !== "object") return;

    const arch = g.archetype || geom?.archetype || "";
    const T = sceneMod?.theme
      ? sceneMod.theme(c || {})
      : {
          pen: c?.pen || "#261b11",
          paper: c?.paper || "#f6efe0",
          panel: c?.panel || "#fbf6ea",
          highlight: c?.highlight || "#c68924",
          accent: c?.accent || "#9c2f24",
          dark: !!c?.dark,
          ink: !!c?.ink,
        };
    const col = T.ink ? T.pen : T.highlight || T.accent || "#c68924";
    const halo = T.dark ? T.paper : "#ffffff";
    const u = Math.max(0.5, Number.isFinite(unit) ? unit : 1);

    ctx.save();
    try {
      if (arch === "mandala") {
        const cx = Number(g.cx);
        const cy = Number(g.cy);
        const rIn = Number.isFinite(g.rCore) ? g.rCore : Number(g.coreRadius) || 34;
        const rOut = Number.isFinite(g.rBezelOut) ? g.rBezelOut : Number(g.outerRadius) || 260;
        if (!Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(rOut) || rOut <= 10) return;

        const closed = !!g.closed;
        const sDeg = Number.isFinite(g.startDeg) ? g.startDeg : -90;
        const eDeg = closed ? sDeg + 360 : Number.isFinite(g.endDeg) ? g.endDeg : 243;
        const t0 = Number.isFinite(g.t0) ? g.t0 : 600;
        const t1 = Number.isFinite(g.t1) ? g.t1 : 1620;

        let ang;
        let lbl = "";
        if (Number.isFinite(ph.deg)) {
          ang = (ph.deg * Math.PI) / 180;
          lbl = closed ? `${Math.round(((ph.deg % 360) + 360) % 360)}°` : "";
        } else if (Number.isFinite(ph.angle)) {
          ang = ph.angle;
        } else if (Number.isFinite(ph.value)) {
          if (closed) {
            ang = (ph.value * Math.PI) / 180;
            lbl = `${Math.round(((ph.value % 360) + 360) % 360)}°`;
          } else {
            const frac = (ph.value - t0) / Math.max(1, t1 - t0);
            ang = ((sDeg + clamp01(frac) * (eDeg - sDeg)) * Math.PI) / 180;
            lbl = formatDialMinutes(ph.value);
          }
        } else {
          const norm = clamp01(ph.norm);
          const deg = sDeg + norm * (eDeg - sDeg);
          ang = (deg * Math.PI) / 180;
          lbl = closed ? `${Math.round(((deg % 360) + 360) % 360)}°` : formatDialMinutes(t0 + norm * (t1 - t0));
        }

        // Translucent angular phase beam
        const halfRad = ((closed ? 22 : 14) * Math.PI) / 180;
        ctx.beginPath();
        ctx.arc(cx, cy, rOut, ang - halfRad, ang + halfRad, false);
        ctx.arc(cx, cy, rIn, ang + halfRad, ang - halfRad, true);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.globalAlpha = T.ink ? 0.08 : 0.14;
        ctx.fill();

        const cos = Math.cos(ang);
        const sin = Math.sin(ang);
        const px = -sin;
        const py = cos;
        const rTail = Math.min(26, Math.max(12, rIn * 0.34));
        const rTip = rOut + 8;

        // Counterweight tail
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - cos * rTail, cy - sin * rTail);
        ctx.strokeStyle = halo;
        ctx.lineWidth = 3.8 * u;
        ctx.globalAlpha = 0.75;
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.9 * u;
        ctx.globalAlpha = 0.96;
        ctx.stroke();

        // Tapered pointer needle
        const bHalf = 3.1 * Math.min(1.2, u);
        ctx.beginPath();
        ctx.moveTo(cx + px * bHalf, cy + py * bHalf);
        ctx.lineTo(cx + cos * rTip, cy + sin * rTip);
        ctx.lineTo(cx - px * bHalf, cy - py * bHalf);
        ctx.closePath();
        ctx.strokeStyle = halo;
        ctx.lineWidth = 2.4 * u;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.98;
        ctx.fill();

        // Central engraved pivot jewel
        ctx.beginPath();
        ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = T.panel;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.7 * u;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();

        if (lbl) {
          const lr = rOut + 22;
          const anchor = cos > 0.2 ? "left" : cos < -0.2 ? "right" : "center";
          drawOverlayChip(ctx, cx + cos * lr, cy + sin * lr, lbl, c, col, u, anchor);
        }
      } else if (arch === "flow") {
        const x0 = Number(g.spineLeft);
        const x1 = Number(g.spineRight);
        const y0 = Number(g.band1Top ?? 120);
        const y1 = Number(g.band3Bottom ?? 910);
        if (!Number.isFinite(x0) || !Number.isFinite(x1) || x1 <= x0) return;

        const xs = Array.isArray(g.xs) ? g.xs : [];
        const stages = Array.isArray(g.stages) ? g.stages : [];
        let x;
        let lbl = "";
        if (Number.isFinite(ph.step) && xs.length) {
          const idx = Math.max(0, Math.min(xs.length - 1, Math.round(ph.step)));
          x = xs[idx];
          const st = stages[idx];
          if (st) lbl = [st.place, st.date].filter(Boolean).join(" · ");
        } else if (Number.isFinite(ph.value) && xs.length) {
          const fIdx = Math.max(0, Math.min(xs.length - 1, ph.value));
          const i0 = Math.floor(fIdx);
          const i1 = Math.min(xs.length - 1, i0 + 1);
          x = xs[i0] + (xs[i1] - xs[i0]) * (fIdx - i0);
          const st = stages[Math.round(fIdx)];
          if (st) lbl = [st.place, st.date].filter(Boolean).join(" · ");
        } else {
          const norm = clamp01(ph.norm);
          x = x0 + norm * (x1 - x0);
          if (stages.length) {
            let best = stages[0];
            let bestD = Infinity;
            for (const st of stages) {
              const d = Math.abs(st.x - x);
              if (d < bestD) {
                bestD = d;
                best = st;
              }
            }
            if (best) lbl = [best.place, best.date].filter(Boolean).join(" · ");
          }
        }
        if (!Number.isFinite(x)) return;

        // Vertical campaign needle with paper halo
        ctx.beginPath();
        ctx.moveTo(x, y0);
        ctx.lineTo(x, y1);
        ctx.strokeStyle = halo;
        ctx.lineWidth = 4.2 * u;
        ctx.globalAlpha = 0.72;
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.9 * u;
        ctx.globalAlpha = 0.96;
        ctx.stroke();

        // Top brass diamond pennant
        const ds = 5.0 * Math.min(1.2, u);
        ctx.beginPath();
        ctx.moveTo(x, y0 - ds);
        ctx.lineTo(x + ds, y0);
        ctx.lineTo(x, y0 + ds);
        ctx.lineTo(x - ds, y0);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = halo;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        if (lbl) drawOverlayChip(ctx, x, Math.max(30, y0 - 15), lbl, c, col, u, "center");
      } else if (arch === "phase-space") {
        const px0 = Number(g.px0);
        const py0 = Number(g.py0);
        const px1 = Number(g.px1);
        const py1 = Number(g.py1);
        if (!Number.isFinite(px0) || !Number.isFinite(py0) || !Number.isFinite(px1) || !Number.isFinite(py1)) return;

        let cx;
        let cy;
        let uVal = null;
        let vVal = null;
        const samples = Array.isArray(g.trajectorySamples) ? g.trajectorySamples : [];
        if (Number.isFinite(ph.x) && Number.isFinite(ph.y)) {
          if (ph.x >= 0 && ph.x <= 100 && ph.y >= 0 && ph.y <= 100 && (px1 - px0) > 120) {
            uVal = ph.x;
            vVal = ph.y;
            cx = px0 + (uVal / 100) * (px1 - px0);
            cy = py1 - (vVal / 100) * (py1 - py0);
          } else {
            cx = Math.max(px0, Math.min(px1, ph.x));
            cy = Math.max(py0, Math.min(py1, ph.y));
            uVal = Math.round(((cx - px0) / Math.max(1, px1 - px0)) * 100);
            vVal = Math.round(((py1 - cy) / Math.max(1, py1 - py0)) * 100);
          }
        } else if (samples.length) {
          const norm = clamp01(ph.norm);
          const f = norm * (samples.length - 1);
          const i0 = Math.floor(f);
          const i1 = Math.min(samples.length - 1, i0 + 1);
          const t = f - i0;
          uVal = samples[i0].x + (samples[i1].x - samples[i0].x) * t;
          vVal = samples[i0].y + (samples[i1].y - samples[i0].y) * t;
          cx = px0 + (uVal / 100) * (px1 - px0);
          cy = py1 - (vVal / 100) * (py1 - py0);
        } else {
          const norm = clamp01(ph.norm);
          uVal = Math.round(norm * 100);
          vVal = Math.round(50);
          cx = px0 + norm * (px1 - px0);
          cy = (py0 + py1) * 0.5;
        }
        if (!Number.isFinite(cx) || !Number.isFinite(cy)) return;

        // Categorical plates have no intermediate states. Snap both the
        // reticle and its captions to the same recorded observation.
        let category;
        if (g.categorical) {
          if (!samples.length) return;
          if (Number.isFinite(ph.x) && Number.isFinite(ph.y)) {
            const distance = (p) => Math.hypot(p.x - uVal, p.y - vVal);
            category = samples.reduce((a, b) => distance(a) <= distance(b) ? a : b);
          } else {
            category = samples[Math.round(clamp01(ph.norm) * (samples.length - 1))];
          }
          cx = px0 + (category.x / 100) * (px1 - px0);
          cy = py1 - (category.y / 100) * (py1 - py0);
        }

        // Dashed crosshairs
        ctx.beginPath();
        ctx.moveTo(cx, py0);
        ctx.lineTo(cx, py1);
        ctx.moveTo(px0, cy);
        ctx.lineTo(px1, cy);
        ctx.strokeStyle = halo;
        ctx.lineWidth = 3.0 * u;
        ctx.globalAlpha = 0.65;
        ctx.stroke();

        ctx.setLineDash([4, 2.5]);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.45 * u;
        ctx.globalAlpha = 0.94;
        ctx.stroke();
        ctx.setLineDash([]);

        // Double-ring reticle
        ctx.beginPath();
        ctx.arc(cx, cy, 7.2, 0, Math.PI * 2);
        ctx.strokeStyle = halo;
        ctx.lineWidth = 3.0 * u;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.7 * u;
        ctx.globalAlpha = 0.98;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();

        if (Number.isFinite(uVal) && Number.isFinite(vVal)) {
          drawOverlayChip(ctx, cx, Math.min((world?.[3] || 960) - 20, py1 + 12), category ? category.xBand : `X ${Math.round(uVal)}`, c, col, u, "center");
          drawOverlayChip(ctx, px0 - 6, cy, category ? category.yBand : `Y ${Math.round(vVal)}`, c, col, u, "right");
        }
      } else if (arch === "matrix") {
        const bounds = Array.isArray(g.colBounds) ? g.colBounds : [];
        const y0 = Number(g.gridTop ?? 100);
        const y1 = Number(g.gridBottom ?? 820);
        if (!bounds.length || !Number.isFinite(y0) || !Number.isFinite(y1) || y1 <= y0) return;

        let idx;
        if (Number.isFinite(ph.step)) {
          idx = Math.max(0, Math.min(bounds.length - 1, Math.round(ph.step)));
        } else if (Number.isFinite(ph.value)) {
          idx = Math.max(0, Math.min(bounds.length - 1, Math.round(ph.value)));
        } else {
          idx = Math.max(0, Math.min(bounds.length - 1, Math.round(clamp01(ph.norm) * (bounds.length - 1))));
        }
        const cb = bounds[idx];
        if (!cb || !Number.isFinite(cb.x0) || !Number.isFinite(cb.w)) return;

        // Translucent column highlight wash + crisp edge rails
        ctx.fillStyle = col;
        ctx.globalAlpha = T.ink ? 0.08 : 0.14;
        ctx.fillRect(cb.x0, y0, cb.w, y1 - y0);

        ctx.strokeStyle = halo;
        ctx.lineWidth = 3.2 * u;
        ctx.globalAlpha = 0.72;
        ctx.strokeRect(cb.x0, y0, cb.w, y1 - y0);

        ctx.strokeStyle = col;
        ctx.lineWidth = 1.65 * u;
        ctx.globalAlpha = 0.96;
        ctx.strokeRect(cb.x0, y0, cb.w, y1 - y0);

        const lbl = [cb.roman, cb.label].filter(Boolean).join(" · ");
        if (lbl) drawOverlayChip(ctx, cb.cx, Math.max(28, y0 - 12), lbl, c, col, u, "center");
      }
    } finally {
      ctx.restore();
    }
  }

  AC.drawDiagramScene = drawScene;
  AC.drawDiagramBase = drawDiagramBase;
  AC.drawDiagramHover = drawDiagramHover;
  AC.drawDiagramDynamicOverlay = drawDiagramDynamicOverlay;
})(_AtlasCanvasInternals);
