// Canvas2D renderer for Timeline v2 charts (100% parity across all 5 archetypes + 60fps hover scrim & causal-chain illumination).
((AC) => {
  const { timelineMod, world, blitTextureLayer, getPath2D, drawPanelSeparators } = AC;

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawArrow(ctx, end, angle, color, size = 5.2, pullBack = 7.5) {
    const tipX = end[0] - Math.cos(angle) * pullBack;
    const tipY = end[1] - Math.sin(angle) * pullBack;
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX + Math.cos(a1) * size, tipY + Math.sin(a1) * size);
    ctx.lineTo(tipX + Math.cos(a2) * size, tipY + Math.sin(a2) * size);
    ctx.closePath();
    ctx.fill();
  }

  function drawEventMarker(ctx, c, ev) {
    const [x, y] = ev.at;
    const col = timelineMod.eventColor(c, ev.kind);
    const r = ev.major ? 6.0 : 4.5;
    ctx.save();
    if (ev._xRange && Math.abs(ev._xRange[1] - ev._xRange[0]) > 4) {
      const [rx0, rx1] = ev._xRange;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.1;
      ctx.globalAlpha *= 0.72;
      ctx.beginPath();
      ctx.moveTo(rx0, y);
      ctx.lineTo(rx1, y);
      ctx.moveTo(rx0, y - 3.5);
      ctx.lineTo(rx0, y + 3.5);
      ctx.moveTo(rx1, y - 3.5);
      ctx.lineTo(rx1, y + 3.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (ev._xAlt !== null && ev._xAlt !== undefined && Math.abs(ev._xAlt - x) > 6) {
      const ax = ev._xAlt;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2.5]);
      ctx.globalAlpha *= 0.75;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + ax) / 2, y - 12, ax, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(ax, y, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    if (ev.kind === "apocalypse") {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r + 2.6 : r * 0.6;
        if (i === 0) ctx.moveTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
        else ctx.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
    } else if (ev.kind === "divergence" || ev.kind === "convergence" || ev.kind === "paradox" || ev.kind === "jump") {
      const dr = r + 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y - dr);
      ctx.lineTo(x + dr, y);
      ctx.lineTo(x, y + dr);
      ctx.lineTo(x - dr, y);
      ctx.closePath();
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.75;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    } else if (ev.kind === "discovery" || ev.kind === "revelation") {
      const dr = r + 1.8;
      const ir = r * 0.44;
      ctx.beginPath();
      ctx.moveTo(x, y - dr);
      ctx.lineTo(x + ir, y - ir);
      ctx.lineTo(x + dr, y);
      ctx.lineTo(x + ir, y + ir);
      ctx.lineTo(x, y + dr);
      ctx.lineTo(x - ir, y + ir);
      ctx.lineTo(x - dr, y);
      ctx.lineTo(x - ir, y - ir);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else if (ev.kind === "death") {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 2.5, y - 2.5);
      ctx.lineTo(x + 2.5, y + 2.5);
      ctx.moveTo(x + 2.5, y - 2.5);
      ctx.lineTo(x - 2.5, y + 2.5);
      ctx.lineWidth = 1.35;
      ctx.stroke();
    } else if (ev.kind === "birth") {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.65;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (ev.major) {
        ctx.beginPath();
        ctx.arc(x, y, 2.1, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawEventFull(ctx, c, ev, hasLS, alpha = 1) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (ev._stem && ev._stem.length >= 2) {
      ctx.save();
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.8;
      ctx.globalAlpha = alpha * 0.62;
      ctx.beginPath();
      ctx.moveTo(ev._stem[0][0], ev._stem[0][1]);
      for (let k = 1; k < ev._stem.length; k++) ctx.lineTo(ev._stem[k][0], ev._stem[k][1]);
      ctx.stroke();
      ctx.restore();
    }
    drawEventMarker(ctx, c, ev);
    const lines = ev._lines || [ev.name];
    const fSize = ev._fontSize || (ev.major ? 9.4 : 8.6);
    const lH = ev._lineH || Math.round((fSize + 1.3) * 10) / 10;
    const dSize = ev._dateSize || Math.max(8.0, Math.round(fSize * 8.8) / 10);
    const dCol = timelineMod.dateColor ? timelineMod.dateColor(c) : (!c.dark && !c.ink ? "#5c3914" : c.trim);
    ctx.textAlign = ev._align === "start" ? "left" : ev._align === "end" ? "right" : "center";
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.font = `${ev.major ? 700 : 600} ${fSize}px ${c.font.face}`;
    for (let li = 0; li < lines.length; li++) {
      const y = ev._ly + li * lH;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3;
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeText(lines[li], ev._lx, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.pen;
      ctx.fillText(lines[li], ev._lx, y);
    }
    if (ev.date) {
      const dy = ev._ly + (lines.length - 1) * lH + dSize + 2;
      ctx.font = `italic ${c.font.weight} ${dSize}px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = alpha * 0.94;
      ctx.strokeText(ev.date, ev._lx, dy);
      ctx.fillStyle = dCol;
      ctx.globalAlpha = alpha;
      ctx.fillText(ev.date, ev._lx, dy);
    }
    ctx.restore();
  }

  function drawSpanFull(ctx, c, s, hasLS, alpha = 1) {
    const w = Math.max(8, s.x1 - s.x0);
    const y0 = s.y - s.h / 2;
    const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (s.x0Early !== undefined && s.x0Early < s.x0 - 3) {
      roundRectPath(ctx, s.x0Early, y0, s.x0 - s.x0Early, s.h, 3);
      ctx.fillStyle = col;
      ctx.globalAlpha = alpha * (c.ink ? 0.06 : 0.1);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.75;
      ctx.setLineDash([2, 2.5]);
      ctx.globalAlpha = alpha * 0.8;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (s.x1Late !== undefined && s.x1Late > s.x1 + 3) {
      roundRectPath(ctx, s.x1, y0, s.x1Late - s.x1, s.h, 3);
      ctx.fillStyle = col;
      ctx.globalAlpha = alpha * (c.ink ? 0.06 : 0.1);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.75;
      ctx.setLineDash([2, 2.5]);
      ctx.globalAlpha = alpha * 0.8;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    roundRectPath(ctx, s.x0, y0, w, s.h, Math.min(4.5, s.h / 2));
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha * (c.ink ? 0.14 : c.dark ? 0.28 : 0.2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.0;
    if (s.kind === "hibernation") ctx.setLineDash([4, 2.5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 2.4;
    const sLines = s._labelLines || [s.label];
    const sSz = s._labelSize || 8.0;
    const sStep = sSz + 1.4;
    ctx.font = `600 ${sSz}px ${c.font.face}`;
    if (s._labelMode === "outside-right") {
      ctx.textAlign = "left";
      const baseY = s.y + 2.8 - ((sLines.length - 1) * sStep) / 2;
      for (let li = 0; li < sLines.length; li++) {
        ctx.strokeText(sLines[li], s.x1 + 5, baseY + li * sStep);
        ctx.fillStyle = c.pen;
        ctx.fillText(sLines[li], s.x1 + 5, baseY + li * sStep);
      }
    } else if (s._labelMode === "outside-left") {
      ctx.textAlign = "right";
      const baseY = s.y + 2.8 - ((sLines.length - 1) * sStep) / 2;
      for (let li = 0; li < sLines.length; li++) {
        ctx.strokeText(sLines[li], s.x0 - 5, baseY + li * sStep);
        ctx.fillStyle = c.pen;
        ctx.fillText(sLines[li], s.x0 - 5, baseY + li * sStep);
      }
    } else if (s._labelMode === "above") {
      ctx.textAlign = "center";
      const lx = s._labelX ?? (s.x0 + s.x1) / 2;
      const firstY = y0 - 3 - (sLines.length - 1) * sStep;
      for (let li = 0; li < sLines.length; li++) {
        ctx.strokeText(sLines[li], lx, firstY + li * sStep);
        ctx.fillStyle = c.pen;
        ctx.fillText(sLines[li], lx, firstY + li * sStep);
      }
    } else {
      ctx.textAlign = "center";
      const baseY = s.y + 2.8 - ((sLines.length - 1) * sStep) / 2;
      for (let li = 0; li < sLines.length; li++) {
        ctx.strokeText(sLines[li], (s.x0 + s.x1) / 2, baseY + li * sStep);
        ctx.fillStyle = c.pen;
        ctx.fillText(sLines[li], (s.x0 + s.x1) / 2, baseY + li * sStep);
      }
    }
    ctx.restore();
  }

  function drawAxisCanvas(ctx, c, ax, breaks, hasLS) {
    if (!ax) return;
    ctx.save();
    ctx.strokeStyle = c.axis;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax.xLeft, ax.y);
    ctx.lineTo(ax.xRight, ax.y);
    ctx.stroke();
    ctx.lineWidth = 0.55;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(ax.xLeft, ax.y + 3.2);
    ctx.lineTo(ax.xRight, ax.y + 3.2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    const dCol = timelineMod.dateColor ? timelineMod.dateColor(c) : (!c.dark && !c.ink ? "#5c3914" : c.trim);
    if (ax.label) {
      ctx.textAlign = "left";
      ctx.font = `${c.font.weight} 8.0px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "1.1px";
      ctx.fillStyle = dCol;
      ctx.fillText(ax.label.toUpperCase(), ax.xLeft, ax.isBottom ? ax.y + 24 : ax.y - 20);
    }
    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    for (const t of ax.ticks || []) {
      const th = t.major ? 8 : 4.5;
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = t.major ? 1.45 : 0.9;
      ctx.beginPath();
      ctx.moveTo(t.x, ax.y - th);
      ctx.lineTo(t.x, ax.y + th);
      ctx.stroke();
      if (t.break) {
        ctx.fillStyle = c.paper;
        ctx.fillRect(t.x - 7, ax.y - 7, 14, 14);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(t.x - 5, ax.y + 6);
        ctx.lineTo(t.x - 1, ax.y - 6);
        ctx.moveTo(t.x + 1, ax.y + 6);
        ctx.lineTo(t.x + 5, ax.y - 6);
        ctx.stroke();
      }
      if (t._showLabel !== false) {
        const lblY = ax.isBottom ? ax.y + (t.major ? 16 : 14) : ax.y - (t.major ? 11 : 9);
        ctx.font = `${t.major ? 700 : 600} ${t.major ? 9.6 : 8.2}px ${c.font.face}`;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.92;
        ctx.strokeText(t.label, t.x, lblY);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.pen;
        ctx.fillText(t.label, t.x, lblY);
      }
      if (t.sublabel) {
        ctx.font = `italic ${c.font.weight} 8.0px ${c.font.face}`;
        ctx.fillStyle = dCol;
        ctx.fillText(t.sublabel, t.x, ax.y + 15.5);
      }
    }
    for (const st of ax.secondaryTicks || []) {
      if (st._showLabel === false) continue;
      ctx.font = `italic ${c.font.weight} 8.0px ${c.font.face}`;
      ctx.fillStyle = dCol;
      ctx.globalAlpha = 0.95;
      ctx.fillText(st.label, st.x, ax.y + 15.5);
    }
    ctx.globalAlpha = 1;
    for (const br of breaks || []) {
      if (br.x === undefined) continue;
      ctx.fillStyle = c.paper;
      ctx.fillRect(br.x - 7, ax.y - 7, 14, 14);
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(br.x - 5, ax.y + 6);
      ctx.lineTo(br.x - 1, ax.y - 6);
      ctx.moveTo(br.x + 1, ax.y + 6);
      ctx.lineTo(br.x + 5, ax.y - 6);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTimelineBase(ctx, c, data, geom, view, opts = {}) {
    if (!timelineMod || !geom) return;
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
    const activeBooks = opts.activeBooks || null;
    const skipOrnaments = !!opts.skipOrnaments;
    const showEras = c.layers.eras && (!disp || disp.boundaries !== false);
    const showTracks = c.layers.tracks && (!disp || disp.terrain !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showSpans = c.layers.spans && (!disp || disp.networks !== false);
    const showLinks = c.layers.links && (!disp || disp.networks !== false);
    const showEvents = c.layers.events && (!disp || disp.settlements !== false);
    const showAxis = c.layers.axis && (!disp || disp.ornaments !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);
    const showOrnaments = !skipOrnaments && (!disp || (disp.ornament !== false && disp.ornaments !== false));
    const hasLS = "letterSpacing" in ctx;
    const layout = timelineMod.layout;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = c.paper;
    ctx.fillRect(0, 0, world[2], world[3]);

    // 0. Cycle Highway Channels or Warp Dilation Membrane
    if (geom.channels) {
      const chFill = c.channel || c.band;
      for (const [label, bounds] of [
        ["BACKWARD & LOOPS", geom.channels.top],
        ["LEAPS & BREACHES", geom.channels.bottom],
      ]) {
        const [y0, y1] = bounds;
        ctx.save();
        roundRectPath(ctx, geom.railLeft, y0, geom.plotRight - geom.railLeft, y1 - y0, 4);
        ctx.fillStyle = chFill;
        ctx.globalAlpha = c.dark ? 0.75 : 0.65;
        ctx.fill();
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.65;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "left";
        ctx.font = `${c.font.weight} 7.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0.8px";
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.88;
        ctx.fillText(label, geom.railLeft + 8, (y0 + y1) / 2 + 3);
        ctx.restore();
      }
    }

    if (geom.warpMeta?.mode === "dilation") {
      const wm = geom.warpMeta;
      const mh = wm.membraneBot - wm.membraneTop;
      ctx.save();
      roundRectPath(ctx, geom.railLeft, wm.membraneTop, geom.plotRight - geom.railLeft, mh, 4);
      ctx.fillStyle = c.channel || c.band;
      ctx.globalAlpha = c.dark ? 0.72 : 0.58;
      ctx.fill();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.65;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "left";
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.9;
      ctx.font = `${c.font.weight} 7.6px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0.9px";
      ctx.fillText("TIME DILATION", geom.railLeft + 8, (wm.membraneTop + wm.membraneBot) / 2 - 4);
      ctx.font = `italic ${c.font.weight} 7.0px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.fillText("& PORTAL MEMBRANE", geom.railLeft + 8, (wm.membraneTop + wm.membraneBot) / 2 + 7);
      for (const cw of geom.correspondences || []) {
        const col = cw.kind === "portal" ? c.worldHop || c.accent : c.jump || c.trim;
        const p2 = getPath2D(cw.d);
        if (p2) {
          if (cw.kind === "dilation-band") {
            ctx.fillStyle = col;
            ctx.globalAlpha = c.ink ? 0.09 : c.dark ? 0.18 : 0.14;
            ctx.fill(p2);
            ctx.strokeStyle = col;
            ctx.lineWidth = 1;
            ctx.globalAlpha = 0.55;
            ctx.stroke(p2);
          } else {
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.65;
            ctx.setLineDash([5, 3]);
            ctx.globalAlpha = 0.82;
            ctx.stroke(p2);
            ctx.setLineDash([]);
          }
        }
        if (cw.ratioLabel && cw.labelAt) {
          ctx.font = `700 7.6px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          const rw = Math.ceil(ctx.measureText(cw.ratioLabel).width + 12);
          const [lx, ly] = cw.labelAt;
          roundRectPath(ctx, lx - rw / 2, ly - 8, rw, 16, 4);
          ctx.fillStyle = c.track;
          ctx.globalAlpha = 0.95;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 0.9;
          ctx.stroke();
          ctx.fillStyle = c.pen;
          ctx.textAlign = "center";
          ctx.fillText(cw.ratioLabel, lx, ly + 2.8);
        }
      }
      ctx.restore();
    }

    // 1. Era Columns / Clock Sky Band
    if (geom.clockMeta) {
      const cm = geom.clockMeta;
      const isDiurnal = cm.format === "HH:MM";
      const dCol = timelineMod.dateColor ? timelineMod.dateColor(c) : (!c.dark && !c.ink ? "#5c3914" : c.trim);
      ctx.save();
      if (cm.proj?.hasPrologue) {
        const px0 = cm.proj.proX0, pw = cm.proj.proX1 - px0;
        ctx.fillStyle = c.bandAlt;
        ctx.globalAlpha = c.dark ? 0.42 : 0.38;
        ctx.fillRect(px0, cm.phaseTop, pw, 922 - cm.phaseTop);
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.8;
        ctx.fillRect(px0, cm.phaseTop, pw, 2.8);
        const pHdr = layout.fitColumnHeader(cm.prologue.label || "Prologue", pw, 8.2, 6.6);
        ctx.textAlign = "center";
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.pen;
        ctx.font = `${c.font.weight} ${pHdr.fontSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = `${pHdr.tracking}px`;
        pHdr.lines.forEach((ln, li) => ctx.fillText(ln, px0 + pw / 2, cm.phaseTop + 12 + li * 9.5));
        if (cm.prologue.dates) {
          ctx.font = `italic ${c.font.weight} 8.0px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillStyle = dCol;
          ctx.fillText(cm.prologue.dates, px0 + pw / 2, cm.phaseBot + 16);
        }
      }
      const phases = cm.phases || [];
      for (let pi = 0; pi < phases.length; pi++) {
        const ph = phases[pi];
        const w = Math.max(4, ph.x1 - ph.x0);
        const phFill = ph.tint
          ? ph.tint
          : isDiurnal
            ? timelineMod.phaseColor(c, ph.tone)
            : pi % 2
              ? c.bandAlt
              : c.band;
        const phOp = ph.tint ? (c.dark ? 0.24 : 0.22) : isDiurnal ? (c.dark ? 0.88 : 0.82) : c.dark ? 0.62 : 0.58;
        ctx.fillStyle = phFill;
        ctx.globalAlpha = phOp;
        ctx.fillRect(ph.x0, cm.phaseTop, w, cm.phaseBot - cm.phaseTop);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.5;
        ctx.strokeRect(ph.x0, cm.phaseTop, w, cm.phaseBot - cm.phaseTop);
        if (!isDiurnal) {
          ctx.fillStyle = ph.tint || c.trim;
          ctx.globalAlpha = 0.82;
          ctx.fillRect(ph.x0, cm.phaseTop, w, 2.6);
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.font = `${c.font.weight} 7.8px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0.9px";
        ctx.fillStyle = c.pen;
        ctx.fillText(ph.label.toUpperCase(), (ph.x0 + ph.x1) / 2, cm.phaseTop + 15.5);
      }
      ctx.restore();
    } else if (showEras && geom.eras.length) {
      for (let i = 0; i < geom.eras.length; i++) {
        const era = geom.eras[i];
        const top = era.yTop ?? 72;
        const bot = era.yBottom ?? 922;
        const w = Math.max(4, era.xRight - era.xLeft);
        const h = bot - top;
        const fill = era.tint || (i % 2 ? c.bandAlt : c.band);
        const op = era.tint ? (c.dark ? 0.15 : 0.13) : c.ink ? 0.32 : c.dark ? 0.44 : 0.40;
        ctx.save();
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fillRect(era.xLeft, top, w, h);
        // Contested-era 45° diagonal hatching (100% parity with SVG #tContested 12×12 pattern!)
        if (era.kind === "contested") {
          ctx.save();
          ctx.beginPath();
          ctx.rect(era.xLeft, top, w, h);
          ctx.clip();
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.6;
          ctx.globalAlpha = 0.22;
          ctx.beginPath();
          const sStart = Math.floor((era.xLeft + top) / 12) * 12;
          const sEnd = era.xRight + bot;
          for (let s = sStart; s <= sEnd; s += 12) {
            ctx.moveTo(era.xLeft, s - era.xLeft);
            ctx.lineTo(era.xRight, s - era.xRight);
          }
          ctx.stroke();
          ctx.restore();
        }
        const topBarCol = era.kind === "apocalypse" ? c.loop : era.kind === "dilation" ? c.worldHop : era.tint || c.trim;
        ctx.fillStyle = topBarCol;
        ctx.globalAlpha = c.ink ? 0.7 : 0.85;
        ctx.fillRect(era.xLeft, top, w, 3.0);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = 0.42;
        if (era.kind === "dilation") ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(era.xLeft, top);
        ctx.lineTo(era.xLeft, bot);
        ctx.moveTo(era.xRight, top);
        ctx.lineTo(era.xRight, bot);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 2. Swimlane Tracks + Dedicated Left Rail
    if (showTracks && geom.tracks.length && geom.warpMeta?.mode !== "narrative") {
      for (const tr of geom.tracks) {
        const xL = tr.xLeft ?? geom.plotLeft;
        const xR = tr.xRight ?? geom.plotRight;
        const h = tr.yBottom - tr.yTop;
        const fill = tr.tint || c.track;
        const op = tr.tint ? (c.dark ? 0.12 : 0.1) : c.ink ? 0.22 : c.dark ? 0.32 : 0.36;
        const accent = !c.ink && tr.tint ? tr.tint : c.trim;
        ctx.save();
        roundRectPath(ctx, xL, tr.yTop, xR - xL, h, 4);
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fill();
        ctx.strokeStyle = tr.tint || c.trackBorder;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = 0.5;
        ctx.stroke();
        const spineY = tr._spineY ?? (tr.yTop + tr.yBottom) / 2;
        if (geom.archetype !== "braid") {
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.55;
          ctx.globalAlpha = 0.4;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.moveTo(xL + 6, spineY);
          ctx.lineTo(xR - 6, spineY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (geom.isV2) {
          const rw = geom.railRight - geom.railLeft;
          roundRectPath(ctx, geom.railLeft, tr.yTop, rw, h, 4);
          ctx.fillStyle = c.track;
          ctx.globalAlpha = 0.92;
          ctx.fill();
          ctx.strokeStyle = tr.tint || c.trackBorder;
          ctx.lineWidth = 0.8;
          ctx.globalAlpha = 0.75;
          ctx.stroke();
          roundRectPath(ctx, geom.railLeft, tr.yTop, 4.5, h, 2);
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.9;
          ctx.fill();
          const lblLines = tr._railLabel || [tr.label.toUpperCase()];
          const subLines = tr._railSub || [];
          const rfz = tr._railFontSize || 8.0;
          const rtr = tr._railTracking ?? 0.5;
          const lStep = rfz + 1.8;
          const totalTextH = lblLines.length * lStep + subLines.length * 8.4;
          let ty = tr.yTop + Math.max(12, (h - totalTextH) / 2 + rfz);
          ctx.textAlign = "left";
          ctx.globalAlpha = 1;
          ctx.fillStyle = c.pen;
          ctx.font = `700 ${rfz}px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = `${rtr}px`;
          for (const ln of lblLines) {
            ctx.fillText(ln, geom.railLeft + 10, ty);
            ty += lStep;
          }
          ctx.font = `italic ${c.font.weight} 7.0px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillStyle = c.trim;
          ctx.globalAlpha = 0.9;
          for (const sl of subLines) {
            ctx.fillText(sl, geom.railLeft + 10, ty);
            ty += 8.4;
          }
        } else {
          roundRectPath(ctx, xL, tr.yTop, 5, h, 2);
          ctx.fillStyle = accent;
          ctx.globalAlpha = 0.88;
          ctx.fill();
          ctx.textAlign = "left";
          ctx.globalAlpha = 1;
          ctx.font = `${c.font.weight} 9px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "1px";
          ctx.fillStyle = c.pen;
          ctx.fillText(tr.label.toUpperCase(), xL + 12, tr.yTop + 15);
          if (tr.sublabel) {
            ctx.font = `italic ${c.font.weight} 7.6px ${c.font.face}`;
            if (hasLS) ctx.letterSpacing = "0px";
            ctx.fillStyle = c.trim;
            ctx.globalAlpha = 0.9;
            ctx.fillText(tr.sublabel, xL + 12, tr.yTop + 26);
          }
        }
        ctx.restore();
      }
    }

    // 3. Grid, Chimes & Scale Breaks
    if (showGrid) {
      ctx.save();
      if (geom.axis?.ticks?.length) {
        const y0 = geom.axis.isBottom ? 114 : geom.axis.y;
        const y1 = geom.axis.isBottom ? geom.axis.y : geom.channels ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 920;
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.5;
        ctx.globalAlpha = c.dark ? 0.3 : 0.26;
        ctx.setLineDash([2.5, 4]);
        ctx.beginPath();
        for (const t of geom.axis.ticks) {
          ctx.moveTo(t.x, y0);
          ctx.lineTo(t.x, y1);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (geom.clockMeta?.chimes?.length) {
        for (const ch of geom.clockMeta.chimes) {
          ctx.strokeStyle = c.synchrony || c.accent;
          ctx.lineWidth = ch.major ? 0.95 : 0.55;
          ctx.globalAlpha = ch.major ? 0.45 : 0.25;
          ctx.beginPath();
          ctx.moveTo(ch.x, geom.clockMeta.phaseBot);
          ctx.lineTo(ch.x, 920);
          ctx.stroke();
          if (ch.major) {
            const cy = geom.clockMeta.phaseBot + 6;
            ctx.fillStyle = c.synchrony || c.accent;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.moveTo(ch.x, cy - 3.5);
            ctx.lineTo(ch.x + 3.5, cy);
            ctx.lineTo(ch.x, cy + 3.5);
            ctx.lineTo(ch.x - 3.5, cy);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      for (const br of geom.scaleBreaks || []) {
        if (br.x === undefined) continue;
        const y0 = geom.channels ? geom.channels.top[1] + 4 : 74;
        const y1 = geom.channels ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 922;
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.86;
        ctx.fillRect(br.x - 7, y0, 14, y1 - y0);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = 0.55;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(br.x - 7, y0);
        ctx.lineTo(br.x - 7, y1);
        ctx.moveTo(br.x + 7, y0);
        ctx.lineTo(br.x + 7, y1);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 3.5 Warp Narrative Y-Axis & Story Curve
    if (geom.warpMeta?.mode === "narrative") {
      const wm = geom.warpMeta;
      ctx.save();
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wm.yAxisX, wm.yTop);
      ctx.lineTo(wm.yAxisX, wm.yBottom);
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.font = `${c.font.weight} 7.6px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0.9px";
      ctx.fillStyle = c.trim;
      ctx.fillText(wm.yLabel.toUpperCase(), 30, wm.yTop - 10);
      if (hasLS) ctx.letterSpacing = "0px";
      for (const yt of wm.yTicks || []) {
        ctx.strokeStyle = c.axis;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(wm.yAxisX - 5, yt.y);
        ctx.lineTo(wm.yAxisX + 4, yt.y);
        ctx.stroke();
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.45;
        ctx.globalAlpha = 0.28;
        ctx.setLineDash([2.5, 4]);
        ctx.beginPath();
        ctx.moveTo(geom.plotLeft, yt.y);
        ctx.lineTo(geom.plotRight, yt.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.textAlign = "right";
        ctx.font = `${yt.major ? 700 : 600} 8px ${c.font.face}`;
        ctx.fillStyle = c.pen;
        ctx.fillText(yt.label, wm.yAxisX - 9, yt.y + 3);
      }
      for (const yb of wm.yBreaks || []) {
        if (yb.y === undefined) continue;
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.86;
        ctx.fillRect(geom.plotLeft, yb.y - 6, geom.plotRight - geom.plotLeft, 12);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = 0.55;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(geom.plotLeft, yb.y - 6);
        ctx.lineTo(geom.plotRight, yb.y - 6);
        ctx.moveTo(geom.plotLeft, yb.y + 6);
        ctx.lineTo(geom.plotRight, yb.y + 6);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.paper;
        ctx.fillRect(wm.yAxisX - 7, yb.y - 7, 14, 14);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(wm.yAxisX - 6, yb.y - 4);
        ctx.lineTo(wm.yAxisX + 6, yb.y - 1);
        ctx.moveTo(wm.yAxisX - 6, yb.y + 1);
        ctx.lineTo(wm.yAxisX + 6, yb.y + 4);
        ctx.stroke();
      }
      for (const seg of geom.storyCurve || []) {
        const p2 = getPath2D(seg.d);
        if (!p2) continue;
        const col = seg.slope === "flashback" ? c.retrograde || c.loop : seg.slope === "forward" ? c.jump : seg.track?.tint && !c.ink ? seg.track.tint : c.trim;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 4.4;
        ctx.globalAlpha = 0.8;
        ctx.setLineDash([]);
        ctx.stroke(p2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.1;
        ctx.globalAlpha = 0.88;
        ctx.setLineDash(seg.slope === "flashback" ? [5, 3] : []);
        ctx.stroke(p2);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // 3.8 Cycle Highway Paths (painted UNDER Axis ticks, Era headers, Spans & Events!)
    if (showLinks && geom.channels && geom.links.length) {
      const hwLinks = [...geom.links].filter((l) => !!l._highway).sort((a, b) => (b._busLane ?? -1) - (a._busLane ?? -1));
      for (const l of hwLinks) {
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const dim = timelineMod.bookDimmed(l, activeBooks);
        const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
        const col = timelineMod.linkColor(c, l.kind);
        const baseOp = dim ? 0.16 : 0.82;
        const op = l.certainty === "disputed" ? baseOp * 0.78 : baseOp;
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const p2 = getPath2D(l.d);
        if (!p2) continue;
        ctx.save();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = meta.width + 2.4;
        ctx.globalAlpha = 0.72;
        ctx.setLineDash([]);
        ctx.stroke(p2);
        if (l.kind === "bootstrap" || l.kind === "time-loop") {
          ctx.strokeStyle = col;
          ctx.lineWidth = meta.width + 1.2;
          ctx.globalAlpha = op;
          ctx.setLineDash(dashArr || []);
          ctx.stroke(p2);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 0.9;
          ctx.globalAlpha = 0.88;
          ctx.setLineDash([]);
          ctx.stroke(p2);
        } else {
          ctx.strokeStyle = col;
          ctx.lineWidth = meta.width;
          ctx.globalAlpha = op;
          ctx.setLineDash(dashArr || []);
          ctx.stroke(p2);
        }
        ctx.setLineDash([]);
        if (meta.arrow) {
          ctx.globalAlpha = op;
          drawArrow(ctx, l.end, l.angle, col, 4.8, 2.5);
        }
        ctx.restore();
      }
    }

    // 4. Era Header Labels (cleanly ABOVE cycle highway risers!) & Axes
    if (showEras && !geom.clockMeta && geom.eras.length) {
      for (const era of geom.eras) {
        const top = era.yTop ?? 72;
        const w = Math.max(4, era.xRight - era.xLeft);
        const cx = (era.xLeft + era.xRight) / 2;
        const hdr = era._hdr || layout.fitColumnHeader(era.label, w);
        const baseY = hdr.lines.length > 1 ? top + 13 : top + 16;
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = `${c.font.weight} ${hdr.fontSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = `${hdr.tracking}px`;
        hdr.lines.forEach((ln, li) => {
          const ly = baseY + li * (hdr.fontSize + 1.4);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.8;
          ctx.globalAlpha = 0.92;
          ctx.strokeText(ln, cx, ly);
          ctx.globalAlpha = 1;
          ctx.fillStyle = c.pen;
          ctx.fillText(ln, cx, ly);
        });
        if (era.dates && !geom.channels) {
          const dtY = hdr.lines.length > 1 ? top + 31.5 : top + 28.5;
          const dtSize = layout.measureText(era.dates, 8.0, { italic: true }) > w - 6 ? 7.6 : 8.0;
          const dCol = timelineMod.dateColor ? timelineMod.dateColor(c) : (!c.dark && !c.ink ? "#5c3914" : c.trim);
          ctx.font = `italic ${c.font.weight} ${dtSize}px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillStyle = dCol;
          ctx.globalAlpha = 0.95;
          ctx.fillText(era.dates, cx, dtY);
        }
        ctx.restore();
      }
    }
    if (showAxis && geom.axis) {
      drawAxisCanvas(ctx, c, geom.axis, geom.scaleBreaks, hasLS);
      for (const sax of geom.secondaryAxes || []) {
        drawAxisCanvas(ctx, c, sax, sax.breaks, hasLS);
      }
    }

    // 4.5 Braid Scene Pills & StoryFlow Ribbons
    if (geom.archetype === "braid" && (geom.sessions?.length || geom.ribbons?.length)) {
      ctx.save();
      for (const s of geom.sessions || []) {
        if ((s.members?.length || 0) < 2) continue;
        roundRectPath(ctx, s.x0 - 4, s.y0, s.x1 - s.x0 + 8, s.h, 8);
        ctx.fillStyle = c.scenePill || c.bandAlt;
        ctx.globalAlpha = c.dark ? 0.72 : 0.68;
        ctx.fill();
        ctx.strokeStyle = c.trackBorder;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      for (const rb of geom.ribbons || []) {
        const col = c.ink ? c.pen : rb.color || c.trim;
        const p2 = getPath2D(rb.d);
        if (p2) {
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 4.0;
          ctx.globalAlpha = 0.82;
          ctx.stroke(p2);
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.1;
          ctx.globalAlpha = 0.80;
          ctx.stroke(p2);
        }
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(rb.startPt[0], rb.startPt[1], 3.2, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (rb.endKind === "death") {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(rb.endPt[0], rb.endPt[1] - 5);
          ctx.lineTo(rb.endPt[0], rb.endPt[1] + 5);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(rb.endPt[0], rb.endPt[1], 3.2, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        }
        ctx.font = `700 7.6px ${c.font.face}`;
        ctx.textAlign = rb.startTag.align === "end" ? "right" : "left";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.6;
        ctx.strokeText(rb.label, rb.startTag.x, rb.startTag.y);
        ctx.fillStyle = col;
        ctx.fillText(rb.label, rb.startTag.x, rb.startTag.y);
      }
      ctx.restore();
    }

    // 4.6 Clock Synchrony Pillars
    if (geom.synchronies?.length) {
      const syCol = c.synchrony || c.accent;
      ctx.save();
      for (const sy of geom.synchronies) {
        ctx.strokeStyle = syCol;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.75;
        ctx.setLineDash(sy.kind === "near-miss" ? [4, 3] : []);
        ctx.beginPath();
        ctx.moveTo(sy.x, sy.y0);
        ctx.lineTo(sy.x, sy.y1);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = syCol;
        ctx.beginPath();
        ctx.arc(sy.x, sy.y0, 3.4, 0, Math.PI * 2);
        ctx.arc(sy.x, sy.y1, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. Duration Spans
    if (showSpans && geom.spans.length) {
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        drawSpanFull(ctx, c, s, hasLS, timelineMod.bookDimmed(s, activeBooks) ? 0.2 : 1);
      }
    }

    // 6. Temporal & Causal Links
    if (showLinks && geom.links.length) {
      const ordered = [...geom.links].sort((a, b) => (b._busLane ?? -1) - (a._busLane ?? -1));
      for (const l of ordered) {
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const dim = timelineMod.bookDimmed(l, activeBooks);
        const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
        const col = timelineMod.linkColor(c, l.kind);
        const isHighway = !!l._highway;
        const baseOp = dim ? 0.16 : isHighway ? 0.86 : l.kind === "causal" || l.kind === "foreshadow" ? 0.44 : 0.72;
        const op = l.certainty === "disputed" ? baseOp * 0.78 : baseOp;
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const p2 = getPath2D(l.d);
        if (!p2) continue;
        ctx.save();
        if (!isHighway) {
          if (l.kind === "bootstrap" || l.kind === "time-loop") {
            ctx.strokeStyle = col;
            ctx.lineWidth = meta.width + 1.3;
            ctx.globalAlpha = op;
            ctx.setLineDash(dashArr || []);
            ctx.stroke(p2);
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = 0.95;
            ctx.globalAlpha = 0.9;
            ctx.setLineDash([]);
            ctx.stroke(p2);
          } else {
            ctx.strokeStyle = col;
            ctx.lineWidth = meta.width;
            ctx.globalAlpha = op;
            ctx.setLineDash(dashArr || []);
            ctx.stroke(p2);
          }
          ctx.setLineDash([]);
          if (meta.arrow) {
            ctx.globalAlpha = op;
            drawArrow(ctx, l.end, l.angle, col, 4.5, 7.5);
          }
        }
        if (meta.glyph && (isHighway || l.kind !== "causal")) {
          ctx.globalAlpha = Math.min(1, op + 0.12);
          ctx.beginPath();
          ctx.arc(l.mid[0], l.mid[1], 5.6, 0, Math.PI * 2);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.05;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = `${c.font.weight} 7.6px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(meta.glyph, l.mid[0], l.mid[1] + 2.6);
        }
        if (isHighway && (l.shortLabel || l.label) && !dim) {
          const tag = l.shortLabel || l.label;
          ctx.font = `600 7.0px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          const tw = Math.ceil(ctx.measureText(tag).width + 10);
          const tx = l.mid[0] + (meta.glyph ? 8 + tw / 2 : 0);
          roundRectPath(ctx, tx - tw / 2, l.mid[1] - 6.5, tw, 13, 3);
          ctx.fillStyle = c.paper;
          ctx.globalAlpha = 0.94;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 0.75;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.textAlign = "center";
          ctx.fillText(tag, tx, l.mid[1] + 2.4);
        }
        ctx.restore();
      }
    }

    // 7. Milestone Events
    if (showEvents && geom.events.length) {
      for (const ev of geom.events) {
        if ((ev.minZoom ?? 1) > zoomRatio) continue;
        drawEventFull(ctx, c, ev, hasLS, timelineMod.bookDimmed(ev, activeBooks) ? 0.2 : 1);
      }
    }

    // 8. Annotations
    if (showAnns && geom.annotations.length) {
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        ctx.save();
        roundRectPath(ctx, ax, ay, a.width, a.h, 4);
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.92;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.95;
        ctx.stroke();
        ctx.textAlign = "left";
        let ty = ay + 12;
        if (a.title) {
          ctx.font = `${c.font.weight} 7.6px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0.8px";
          ctx.fillStyle = col;
          ctx.fillText(a.title.toUpperCase(), ax + 8, ty);
          ty += 10.5;
        }
        ctx.font = `italic ${c.font.weight} 7.6px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillStyle = c.pen;
        ctx.globalAlpha = 0.88;
        for (const line of a.lines) {
          ctx.fillText(line, ax + 8, ty);
          ty += 10.2;
        }
        ctx.restore();
      }
    }

    // 9. Paper grain
    if (c.layers.texture && (!disp || disp.terrain !== false)) {
      blitTextureLayer(ctx, view || world, c.fade, 0.32, 0.16);
    }

    // 10. Panel separators
    if (data.geography?.panels && drawPanelSeparators) {
      drawPanelSeparators(ctx, c, data.geography.panels);
    }

    // 11. Ornaments
    if (showOrnaments) {
      if (c.layers.frame) {
        ctx.save();
        ctx.fillStyle = c.paper;
        ctx.beginPath();
        ctx.rect(0, 0, 1400, 960);
        ctx.rect(7, 7, 1386, 946);
        ctx.fill("evenodd");
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = c.modern ? 1.3 : 1.8;
        ctx.strokeRect(7, 7, 1386, 946);
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 0.75;
        ctx.strokeRect(12, 12, 1376, 936);
        ctx.restore();
      }
      if (c.layers.cartouche && data.geography?.cartouche) {
        const [cx, cy] = data.geography.cartouche;
        const title = data.name;
        const cal = data.geography.calendar || ((data.title && data.title !== data.name ? data.title + " · " : "") + "Timeline");
        ctx.save();
        ctx.font = `700 14.2px ${c.font.face}`;
        const tw = ctx.measureText(title).width;
        ctx.font = `${c.font.weight} 7.8px ${c.font.face}`;
        const sw = ctx.measureText(cal.toUpperCase()).width + cal.length * 1.15;
        const boxW = Math.min(720, Math.max(220, Math.max(tw, sw) + 42));
        const boxH = 44;
        const x = Math.max(24, cx - boxW / 2), y = cy - boxH / 2;
        const tcx = x + boxW / 2;
        roundRectPath(ctx, x, y, boxW, boxH, 4);
        ctx.fillStyle = c.track;
        ctx.globalAlpha = 0.96;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        roundRectPath(ctx, x + 3.5, y + 3.5, boxW - 7, boxH - 7, 2.5);
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.65;
        ctx.stroke();
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.font = `700 14.2px ${c.font.face}`;
        ctx.fillStyle = c.pen;
        ctx.fillText(title, tcx, y + 20);
        ctx.font = `${c.font.weight} 7.8px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.15px";
        ctx.fillStyle = c.trim;
        ctx.fillText(cal.toUpperCase(), tcx, y + 34.5);
        ctx.restore();
      }
      // Compact Auto-Generated Active-Symbol Legend Strip inside bottom neatline (100% parity with SVG)
      if (c.layers.frame && data.geography && timelineMod.activeLegendItems) {
        const items = timelineMod.activeLegendItems(c, data.geography);
        if (items.length) {
          ctx.save();
          if (hasLS) ctx.letterSpacing = "0px";
          let kx = 24;
          const cy = 935.5;
          for (const it of items) {
            const iconW = it.kind === "line" ? 16 : 12;
            const pw = Math.round(layout.measureText(it.label, 7.8) + iconW + 12);
            if (kx + pw > 1376) break;
            const ix = kx + 4 + iconW / 2;
            roundRectPath(ctx, kx, cy - 7, pw, 14, 3);
            ctx.fillStyle = c.track;
            ctx.globalAlpha = 0.94;
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.strokeStyle = c.grid;
            ctx.lineWidth = 0.65;
            ctx.stroke();

            if (it.kind === "glyph") {
              ctx.beginPath();
              ctx.arc(ix, cy, 4.8, 0, Math.PI * 2);
              ctx.fillStyle = c.paper;
              ctx.fill();
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 0.95;
              ctx.stroke();
              ctx.fillStyle = it.color;
              ctx.font = `700 7.0px ${c.font.face}`;
              ctx.textAlign = "center";
              ctx.fillText(it.glyph, ix, cy + 2.4);
            } else if (it.kind === "line") {
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 1.9;
              ctx.setLineDash(it.dash || []);
              ctx.beginPath();
              ctx.moveTo(kx + 5, cy);
              ctx.lineTo(kx + 5 + iconW - 2, cy);
              ctx.stroke();
              ctx.setLineDash([]);
            } else if (it.kind === "bar") {
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(ix, cy - 4.5);
              ctx.lineTo(ix, cy + 4.5);
              ctx.stroke();
              ctx.fillStyle = it.color;
              ctx.beginPath();
              ctx.arc(ix, cy - 4.2, 1.8, 0, Math.PI * 2);
              ctx.arc(ix, cy + 4.2, 1.8, 0, Math.PI * 2);
              ctx.fill();
            } else if (it.kind === "swatch") {
              roundRectPath(ctx, ix - 5, cy - 3.8, 10, 7.6, 1.5);
              ctx.fillStyle = it.color;
              ctx.globalAlpha = 0.22;
              ctx.fill();
              ctx.globalAlpha = 1;
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 0.9;
              ctx.stroke();
            } else if (it.kind === "hatch") {
              roundRectPath(ctx, ix - 5, cy - 3.8, 10, 7.6, 1.5);
              ctx.fillStyle = c.band;
              ctx.fill();
              ctx.strokeStyle = c.grid;
              ctx.lineWidth = 0.8;
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(ix - 4, cy + 3);
              ctx.lineTo(ix + 2, cy - 3);
              ctx.moveTo(ix - 1, cy + 3.5);
              ctx.lineTo(ix + 4.5, cy - 2);
              ctx.lineWidth = 0.85;
              ctx.stroke();
            } else if (it.kind === "apocalypse") {
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const ang = (i * Math.PI) / 4;
                const rad = i % 2 === 0 ? 4.8 : 2.3;
                if (i === 0) ctx.moveTo(ix + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
                else ctx.lineTo(ix + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
              }
              ctx.closePath();
              ctx.fillStyle = it.color;
              ctx.fill();
              ctx.strokeStyle = c.paper;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            } else if (it.kind === "diamond") {
              ctx.beginPath();
              ctx.moveTo(ix, cy - 4.5);
              ctx.lineTo(ix + 4.5, cy);
              ctx.lineTo(ix, cy + 4.5);
              ctx.lineTo(ix - 4.5, cy);
              ctx.closePath();
              ctx.fillStyle = c.paper;
              ctx.fill();
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 1.3;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(ix, cy, 1.5, 0, Math.PI * 2);
              ctx.fillStyle = it.color;
              ctx.fill();
            } else if (it.kind === "star4") {
              ctx.beginPath();
              ctx.moveTo(ix, cy - 4.8);
              ctx.lineTo(ix + 1.6, cy - 1.6);
              ctx.lineTo(ix + 4.8, cy);
              ctx.lineTo(ix + 1.6, cy + 1.6);
              ctx.lineTo(ix, cy + 4.8);
              ctx.lineTo(ix - 1.6, cy + 1.6);
              ctx.lineTo(ix - 4.8, cy);
              ctx.lineTo(ix - 1.6, cy - 1.6);
              ctx.closePath();
              ctx.fillStyle = it.color;
              ctx.fill();
            } else if (it.kind === "death") {
              ctx.beginPath();
              ctx.arc(ix, cy, 4.0, 0, Math.PI * 2);
              ctx.fillStyle = c.paper;
              ctx.fill();
              ctx.strokeStyle = it.color;
              ctx.lineWidth = 1.2;
              ctx.stroke();
              ctx.beginPath();
              ctx.moveTo(ix - 1.9, cy - 1.9);
              ctx.lineTo(ix + 1.9, cy + 1.9);
              ctx.moveTo(ix + 1.9, cy - 1.9);
              ctx.lineTo(ix - 1.9, cy + 1.9);
              ctx.lineWidth = 1.1;
              ctx.stroke();
            }
            ctx.fillStyle = c.pen;
            ctx.font = `${c.font.weight} 7.8px ${c.font.face}`;
            ctx.textAlign = "left";
            ctx.fillText(it.label, kx + iconW + 7.5, cy + 2.7);
            kx += pw + 5;
          }
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

  function drawHoverPill(ctx, c, label, ax, ay, col, hasLS, placedBoxes) {
    if (!label) return;
    ctx.save();
    ctx.font = `italic 600 8.1px ${c.font.face}`;
    if (hasLS) ctx.letterSpacing = "0px";
    const tw = ctx.measureText(label).width;
    const pw = Math.ceil(tw + 14);
    const ph = 16;
    let px = Math.max(18, Math.min(1382 - pw, ax - pw / 2));
    let py = Math.max(18, Math.min(930 - ph, ay - ph - 8));
    const overlaps = (x0, y0, x1, y1) => {
      for (const b of placedBoxes) {
        if (x0 < b[2] + 3 && x1 > b[0] - 3 && y0 < b[3] + 3 && y1 > b[1] - 3) return true;
      }
      return false;
    };
    for (const [dx, dy] of [[0, 0], [0, 24], [0, -20], [0, 44], [0, -40], [pw * 0.5, 0], [-pw * 0.5, 0]]) {
      const cx0 = Math.max(18, Math.min(1382 - pw, px + dx));
      const cy0 = Math.max(18, Math.min(930 - ph, py + dy));
      if (!overlaps(cx0, cy0, cx0 + pw, cy0 + ph)) {
        px = cx0;
        py = cy0;
        break;
      }
    }
    placedBoxes.push([px, py, px + pw, py + ph]);
    roundRectPath(ctx, px, py, pw, ph, 4);
    ctx.fillStyle = c.track || c.paper;
    ctx.globalAlpha = 0.97;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = c.pen;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(label, px + pw / 2, py + 11.2);
    ctx.restore();
  }

  // 60fps Hover Veil + Multi-Hop Causal-Chain BFS Illumination (tevent, tlink, tspan, tribbon)
  function drawTimelineHover(ctx, c, hit, unit) {
    const geom = hit?.geom;
    if (!geom) return;
    const hasLS = "letterSpacing" in ctx;
    const hlCol = c.dark ? "#ffca64" : "#d98218";

    const focusEvents = new Set();
    const focusLinks = new Set();
    const focusSpans = new Set();
    let focusRibbon = null;
    let primaryEv = null;

    if (hit.kind === "tevent" && hit.event) {
      primaryEv = hit.event;
      focusEvents.add(primaryEv);
      // BFS depth <= 2 upstream & downstream (or full loop cycle)
      const q = [{ ev: primaryEv, depth: 0 }];
      const seen = new Set([primaryEv.id]);
      while (q.length) {
        const { ev, depth } = q.shift();
        const adj = geom.adjById?.get(ev.id);
        if (!adj) continue;
        for (const l of adj.links) {
          const isLoop = l.kind === "time-loop" || l.kind === "bootstrap";
          if (depth >= 2 && !isLoop) continue;
          focusLinks.add(l);
          const other = l.from === ev.id ? l.toEv : l.fromEv;
          focusEvents.add(other);
          if (!seen.has(other.id) && (depth < 1 || isLoop)) {
            seen.add(other.id);
            q.push({ ev: other, depth: depth + 1 });
          }
        }
      }
    } else if (hit.kind === "tlink" && hit.link) {
      focusLinks.add(hit.link);
      focusEvents.add(hit.link.fromEv);
      focusEvents.add(hit.link.toEv);
    } else if (hit.kind === "tspan" && hit.span) {
      const s = hit.span;
      focusSpans.add(s);
      for (const ev of geom.events || []) {
        if ((!s.track || ev.track === s.track) && ev.at[0] >= s.x0 - 6 && ev.at[0] <= s.x1 + 6) {
          focusEvents.add(ev);
        }
      }
    } else if (hit.kind === "tribbon" && hit.ribbon) {
      focusRibbon = hit.ribbon;
      for (const sess of geom.sessions || []) {
        if (sess.members?.includes(focusRibbon.id) && sess.eventId) {
          const ev = geom.eventById?.get(sess.eventId);
          if (ev) focusEvents.add(ev);
        }
      }
    } else {
      return;
    }

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";

    // 1. Translucent paper veil dims unrelated clutter in <0.2ms
    ctx.fillStyle = c.veil || c.paper;
    ctx.globalAlpha = c.dark ? 0.66 : 0.62;
    ctx.fillRect(12, 12, 1376, 936);
    ctx.globalAlpha = 1;

    // 2. Highlighted ribbon (if braid)
    if (focusRibbon) {
      const p2 = getPath2D(focusRibbon.d);
      const col = c.ink ? c.pen : focusRibbon.color || hlCol;
      if (p2) {
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 7.2;
        ctx.globalAlpha = 0.92;
        ctx.stroke(p2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 3.8;
        ctx.globalAlpha = 1;
        ctx.stroke(p2);
      }
    }

    // 3. Highlighted spans + vertical drop-hairlines to axis ruler!
    for (const s of focusSpans) {
      if (geom.axis) {
        ctx.save();
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(s.x0, s.y - s.h / 2);
        ctx.lineTo(s.x0, geom.axis.y);
        ctx.moveTo(s.x1, s.y - s.h / 2);
        ctx.lineTo(s.x1, geom.axis.y);
        ctx.stroke();
        ctx.restore();
      }
      drawSpanFull(ctx, c, s, hasLS, 1);
    }

    // 4. Illuminated causal/temporal links at 1.0 opacity with halo
    for (const l of focusLinks) {
      const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
      const col = timelineMod.linkColor(c, l.kind);
      const p2 = getPath2D(l.d);
      if (!p2) continue;
      ctx.save();
      ctx.strokeStyle = c.dark ? c.paper : "#ffffff";
      ctx.lineWidth = meta.width + 4.2 * unit;
      ctx.globalAlpha = 0.86;
      ctx.setLineDash([]);
      ctx.stroke(p2);
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + 0.9 * unit;
      ctx.globalAlpha = 1;
      if (meta.dash) ctx.setLineDash(meta.dash);
      ctx.stroke(p2);
      ctx.setLineDash([]);
      if (meta.arrow) drawArrow(ctx, l.end, l.angle, col, 5.8, l._highway ? 2.5 : 7.5);
      if (meta.glyph) {
        ctx.beginPath();
        ctx.arc(l.mid[0], l.mid[1], 6.4, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = `700 8.2px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillText(meta.glyph, l.mid[0], l.mid[1] + 2.8);
      }
      ctx.restore();
    }

    // 5. Illuminated events at 1.0 opacity + focus rings
    const placedBoxes = [];
    for (const ev of focusEvents) {
      drawEventFull(ctx, c, ev, hasLS, 1);
      if (ev._labelBox) placedBoxes.push(ev._labelBox);
      if (ev === primaryEv) {
        ctx.beginPath();
        ctx.arc(ev.at[0], ev.at[1], 10.5 * unit, 0, Math.PI * 2);
        ctx.strokeStyle = c.dark ? c.paper : "#ffffff";
        ctx.lineWidth = 3.8 * unit;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 2.2 * unit;
        ctx.globalAlpha = 1;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(ev.at[0], ev.at[1], 8 * unit, 0, Math.PI * 2);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.6 * unit;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    // 6. Floating full unwrapped link caption pills (de-collided!)
    for (const l of focusLinks) {
      const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
      const lbl = [l.label || meta.label, l.method].filter(Boolean).join(" · ");
      if (lbl) drawHoverPill(ctx, c, lbl, l.mid[0], l.mid[1], timelineMod.linkColor(c, l.kind), hasLS, placedBoxes);
    }

    ctx.restore();
  }

  AC.drawTimelineBase = drawTimelineBase;
  AC.drawTimelineHover = drawTimelineHover;
})(_AtlasCanvasInternals);
