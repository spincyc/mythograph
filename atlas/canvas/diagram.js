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
      if (cmd.op === "clipPop") {
        if (clipDepth > 0) {
          ctx.restore();
          clipDepth--;
        }
        continue;
      }
      if (!layerVis(cmd.layer, disp, c)) continue;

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

    if (c.layers?.texture && !c.ink && !c.dark && (!disp || disp.terrain !== false)) {
      blitTextureLayer(ctx, view || [0, 0, world[2], world[3]], c.fade || "#6a4726", 0.30, 0.08);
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

  AC.drawDiagramBase = drawDiagramBase;
  AC.drawDiagramHover = drawDiagramHover;
})(_AtlasCanvasInternals);
