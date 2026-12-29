// Canvas2D renderer for Timeline v2 charts (100% parity across all 5 archetypes + 60fps hover scrim & causal-chain illumination).
((AC) => {
  const { timelineMod, world, blitTextureLayer, blitPlateTexture, getPath2D, drawPanelSeparators } = AC;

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
    const r = ev.major ? 6.6 : 4.2;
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
    if (ev._focus) {
      const hlCol = c.dark ? "#ffca64" : "#d98218";
      ctx.save();
      ctx.beginPath();
      ctx.arc(ev.at[0], ev.at[1], (ev.major ? 6.6 : 4.2) + 4.2, 0, Math.PI * 2);
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 1.9;
      ctx.globalAlpha = alpha * 0.92;
      ctx.stroke();
      ctx.restore();
    }
    drawEventMarker(ctx, c, ev);
    const lines = ev._lines || [ev.name];
    const fSize = ev._fontSize || (ev.major ? 10.2 : 8.5);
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
    const rx = s._clippedLeft || s._clippedRight ? 1.5 : Math.min(4.5, s.h / 2);
    roundRectPath(ctx, s.x0, y0, w, s.h, rx);
    ctx.fillStyle = col;
    ctx.globalAlpha = alpha * (c.ink ? 0.14 : c.dark ? 0.28 : 0.2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.0;
    if (s.kind === "hibernation") ctx.setLineDash([4, 2.5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (s._clippedLeft) {
      ctx.beginPath();
      ctx.moveTo(s.x0 + 5, s.y - 3.2);
      ctx.lineTo(s.x0 + 2, s.y);
      ctx.lineTo(s.x0 + 5, s.y + 3.2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
    if (s._clippedRight) {
      ctx.beginPath();
      ctx.moveTo(s.x1 - 5, s.y - 3.2);
      ctx.lineTo(s.x1 - 2, s.y);
      ctx.lineTo(s.x1 - 5, s.y + 3.2);
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.35;
      ctx.stroke();
    }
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
      const { lines, x, y, size, tracking } = timelineMod.layout.axisCaption(ax);
      ctx.fillStyle = dCol;
      ctx.textAlign = "left";
      ctx.font = `${c.font.weight} ${size}px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = `${tracking}px`;
      lines.forEach((line, i) => ctx.fillText(line, x, y + i * 11));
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

    const isDim = (kind, item) =>
      timelineMod.itemDimmed ? timelineMod.itemDimmed(kind, item, activeBooks, geom) : timelineMod.bookDimmed(item, activeBooks);

    // Empty-state graceful archival card when combined dynamic filters match 0 events
    if (geom.emptyState) {
      const cx = (geom.plotLeft + geom.plotRight) / 2;
      const cy = 480;
      const msg = geom.emptyState.reason || "No events match the active view filter.";
      const bw = Math.min(540, Math.max(280, Math.round(layout.measureText(msg, 11) + 48)));
      ctx.save();
      roundRectPath(ctx, cx - bw / 2, cy - 34, bw, 68, 6);
      ctx.fillStyle = c.track;
      ctx.fill();
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = c.trim;
      ctx.font = `700 8.2px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "1.2px";
      ctx.fillText("FILTERED VIEW", cx, cy - 10);
      ctx.fillStyle = c.pen;
      ctx.font = `italic ${c.font.weight} 10.6px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.fillText(msg, cx, cy + 12);
      ctx.restore();
      ctx.restore();
      return;
    }

    // A standard 3 chart is one list of lines and words, drawn as the plate draws it.
    if (geom.engraving) {
      if (geom.scene) AC.drawElevationBase(ctx, c, data, geom.scene, view || [0, 0, world[2], world[3]], opts);
      timelineMod.paintEngraved(ctx, c, geom, data, opts, getPath2D);
      if (!geom.scene && c.layers.texture && (!disp || disp.terrain !== false)) blitPlateTexture(ctx, view || [0, 0, world[2], world[3]], c.fade, 0.32, 0.72, 0.1);
      ctx.restore();
      return;
    }

    // 0. Cycle Highway Channels, Reading Jump Channel, or Warp Dilation Membrane
    if (geom.channels) {
      const chFill = c.channel || c.band;
      for (const [label, bounds] of [
        [geom.channels.topLabel || "BACKWARD & LOOPS", geom.channels.top],
        [geom.channels.bottomLabel || "LEAPS & BREACHES", geom.channels.bottom],
      ]) {
        if (!bounds) continue;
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

    if (geom.readingChannel && geom.readingArcs?.length) {
      const [ry0, ry1] = geom.readingChannel;
      ctx.save();
      roundRectPath(ctx, geom.railLeft, ry0, geom.plotRight - geom.railLeft, ry1 - ry0, 4);
      ctx.fillStyle = c.channel || c.band;
      ctx.globalAlpha = c.dark ? 0.72 : 0.62;
      ctx.fill();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.65;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "left";
      ctx.font = `${c.font.weight} 7.0px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0.8px";
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.88;
      ctx.fillText("READING ORDER JUMPS", geom.railLeft + 8, (ry0 + ry1) / 2 + 3);
      for (const ra of geom.readingArcs) {
        const meta = timelineMod.LINK_META[ra.kind] || timelineMod.LINK_META["time-jump"];
        const col = timelineMod.linkColor(c, ra.kind);
        const p2 = getPath2D(ra.d);
        if (!p2) continue;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = meta.width + 2.2;
        ctx.globalAlpha = 0.72;
        ctx.setLineDash([]);
        ctx.stroke(p2);
        ctx.strokeStyle = col;
        ctx.lineWidth = meta.width;
        ctx.globalAlpha = 0.84;
        ctx.setLineDash(meta.dash || []);
        ctx.stroke(p2);
        ctx.setLineDash([]);
        if (meta.arrow && ra.end) drawArrow(ctx, ra.end, ra.angle, col, 4.6, 2.5);
        if (meta.glyph && ra.mid) {
          ctx.beginPath();
          ctx.arc(ra.mid[0], ra.mid[1], 5.2, 0, Math.PI * 2);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = `${c.font.weight} 7.2px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(meta.glyph, ra.mid[0], ra.mid[1] + 2.5);
        }
      }
      ctx.restore();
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
      if (wm.emptyAxisNote) {
        ctx.textAlign = "center";
        ctx.font = `italic ${c.font.weight} 8.6px ${c.font.face}`;
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.88;
        ctx.fillText(wm.emptyAxisNote, (geom.plotLeft + geom.plotRight) / 2, wm.aTop + 62);
      }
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
      }
      ctx.restore();
    }

    // 0.5 Polar Clock Dial (`clock-dial` projection!)
    if (geom.dialMeta) {
      const dm = geom.dialMeta;
      const isDiurnal = dm.format === "HH:MM";
      const dCol = timelineMod.dateColor ? timelineMod.dateColor(c) : (!c.dark && !c.ink ? "#5c3914" : c.trim);
      ctx.save();
      if (dm.prologueBox) {
        const pb = dm.prologueBox;
        roundRectPath(ctx, pb.x, pb.y, pb.w, pb.h, 5);
        ctx.fillStyle = c.bandAlt;
        ctx.globalAlpha = c.dark ? 0.42 : 0.38;
        ctx.fill();
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(pb.x, pb.y, pb.w, 3);
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.fillStyle = c.pen;
        ctx.font = `700 8.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0.8px";
        ctx.fillText(String(pb.label || "Memory & Past").toUpperCase(), pb.x + pb.w / 2, pb.y + 18);
        if (pb.dates) {
          ctx.font = `italic ${c.font.weight} 7.6px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillStyle = dCol;
          ctx.fillText(pb.dates, pb.x + pb.w / 2, pb.y + 30);
        }
        ctx.strokeStyle = c.retrograde || c.trim;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 3]);
        ctx.globalAlpha = 0.42;
        for (const ev of geom.events || []) {
          if (!ev._isPrologueDial) continue;
          ctx.beginPath();
          ctx.moveTo(ev.at[0] + 6, ev.at[1]);
          ctx.quadraticCurveTo((ev.at[0] + dm.cx - dm.bezelR1) / 2, ev.at[1], dm.cx - dm.bezelR1 - 4, dm.cy);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      // Outer Phase Bezel Wedges
      for (let pi = 0; pi < (dm.phaseArcs || []).length; pi++) {
        const ph = dm.phaseArcs[pi];
        const p2 = getPath2D(ph.d);
        if (p2) {
          const phFill = ph.tint ? ph.tint : isDiurnal ? timelineMod.phaseColor(c, ph.tone) : pi % 2 ? c.bandAlt : c.band;
          ctx.fillStyle = phFill;
          ctx.globalAlpha = ph.tint ? (c.dark ? 0.28 : 0.24) : isDiurnal ? (c.dark ? 0.86 : 0.82) : 0.62;
          ctx.fill(p2);
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.7;
          ctx.globalAlpha = 1;
          ctx.stroke(p2);
        }
        if (ph.label && ph.labelAt) {
          ctx.globalAlpha = 1;
          ctx.textAlign = "center";
          ctx.font = `700 7.2px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0.6px";
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.2;
          ctx.strokeText(ph.label.toUpperCase(), ph.labelAt[0], ph.labelAt[1] + 2.8);
          ctx.fillStyle = c.pen;
          ctx.fillText(ph.label.toUpperCase(), ph.labelAt[0], ph.labelAt[1] + 2.8);
        }
      }
      // Concentric Annular Track Rings
      for (let ri = 0; ri < (dm.rings || []).length; ri++) {
        const rg = dm.rings[ri];
        const p2 = getPath2D(rg.d);
        if (p2) {
          const fill = rg.tint || (ri % 2 ? c.track : c.band);
          ctx.fillStyle = fill;
          ctx.globalAlpha = rg.tint ? (c.dark ? 0.14 : 0.12) : c.dark ? 0.32 : 0.36;
          ctx.fill(p2);
          ctx.strokeStyle = rg.tint || c.trackBorder;
          ctx.lineWidth = 0.85;
          ctx.globalAlpha = 0.58;
          ctx.stroke(p2);
        }
        const lx = dm.cx + Math.cos(dm.startRad - 0.05) * rg.rMid;
        const ly = dm.cy + Math.sin(dm.startRad - 0.05) * rg.rMid;
        ctx.globalAlpha = 1;
        ctx.textAlign = "center";
        ctx.font = `700 7.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.4;
        ctx.strokeText(rg.label, lx, ly);
        ctx.fillStyle = c.trim;
        ctx.fillText(rg.label, lx, ly);
      }
      // Radial Chimes & Synchrony Alignment Spokes
      for (const ch of dm.chimes || []) {
        ctx.strokeStyle = c.synchrony || c.accent;
        ctx.lineWidth = ch.major ? 1.1 : 0.6;
        ctx.globalAlpha = ch.major ? 0.48 : 0.25;
        ctx.beginPath();
        ctx.moveTo(ch.p0[0], ch.p0[1]);
        ctx.lineTo(ch.p1[0], ch.p1[1]);
        ctx.stroke();
      }
      for (const sp of dm.radialSpokes || []) {
        const syCol = c.synchrony || c.accent;
        ctx.strokeStyle = syCol;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.78;
        ctx.setLineDash(sp.kind === "near-miss" ? [4, 3] : []);
        ctx.beginPath();
        ctx.moveTo(sp.p0[0], sp.p0[1]);
        ctx.lineTo(sp.p1[0], sp.p1[1]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = syCol;
        ctx.beginPath();
        ctx.arc(sp.p0[0], sp.p0[1], 3.2, 0, Math.PI * 2);
        ctx.arc(sp.p1[0], sp.p1[1], 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Radial Ticks
      ctx.globalAlpha = 1;
      for (const tk of dm.ticks || []) {
        ctx.strokeStyle = c.axis;
        ctx.lineWidth = tk.major ? 1.4 : 0.85;
        ctx.beginPath();
        ctx.moveTo(tk.p0[0], tk.p0[1]);
        ctx.lineTo(tk.p1[0], tk.p1[1]);
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.font = `${tk.major ? 700 : 600} ${tk.major ? 8.6 : 7.6}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.4;
        ctx.strokeText(tk.label, tk.labelAt[0], tk.labelAt[1] + 2.8);
        ctx.fillStyle = c.pen;
        ctx.fillText(tk.label, tk.labelAt[0], tk.labelAt[1] + 2.8);
      }
      // Inner Hub Medallion
      ctx.beginPath();
      ctx.arc(dm.cx, dm.cy, dm.rInner - 10, 0, Math.PI * 2);
      ctx.fillStyle = c.track;
      ctx.globalAlpha = 0.95;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dm.cx, dm.cy, dm.rInner - 14, 0, Math.PI * 2);
      ctx.strokeStyle = c.trim;
      ctx.lineWidth = 0.65;
      ctx.globalAlpha = 0.75;
      ctx.stroke();
      ctx.globalAlpha = 1;
      const hubHdr = layout.fitColumnHeader(dm.title || "Clock Dial", (dm.rInner - 18) * 1.8, 8.6, 6.6);
      ctx.textAlign = "center";
      ctx.fillStyle = c.pen;
      ctx.font = `700 ${hubHdr.fontSize}px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = `${hubHdr.tracking}px`;
      hubHdr.lines.forEach((ln, li) => ctx.fillText(ln, dm.cx, dm.cy - (hubHdr.lines.length - 1) * 5 + li * 10 + 3));
      // Concentric Arc Duration Spans
      if (showSpans) {
        for (const s of geom.spans || []) {
          if (!s._arcD) continue;
          const p2 = getPath2D(s._arcD);
          if (!p2) continue;
          const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
          ctx.strokeStyle = col;
          ctx.lineWidth = 5;
          ctx.globalAlpha = isDim("span", s) ? 0.18 : 0.38;
          ctx.stroke(p2);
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
    if (showTracks && geom.tracks.length && geom.warpMeta?.mode !== "narrative" && !geom.dialMeta) {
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

    // 3. Grid, Harmonic Guides, Chimes & Scale Breaks
    if (showGrid && !geom.dialMeta) {
      ctx.save();
      if (geom.axis?.ticks?.length) {
        const y0 = geom.axis.isBottom ? 114 : geom.axis.y;
        const y1 = geom.axis.isBottom ? geom.axis.y : geom.channels?.bottom ? geom.channels.bottom[0] - 8 : geom.warpMeta?.mode === "dilation" ? geom.warpMeta.aBot : 920;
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
      for (const ha of geom.harmonicArcs || []) {
        ctx.strokeStyle = c.loop || c.accent;
        ctx.lineWidth = 0.95;
        ctx.globalAlpha = 0.42;
        ctx.setLineDash([2, 3.5]);
        ctx.beginPath();
        ctx.moveTo(ha.x, ha.y0);
        ctx.lineTo(ha.x, ha.y1);
        ctx.stroke();
        ctx.setLineDash([]);
        if (ha.label) {
          ctx.fillStyle = c.loop || c.accent;
          ctx.globalAlpha = 0.78;
          ctx.textAlign = "center";
          ctx.font = `700 7.0px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(ha.label, ha.x, ha.y0 + 10);
        }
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
      for (const { x, y0, y1, ys } of geom.trackBreaks || []) {
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = 0.86;
        ctx.fillRect(x - 7, y0, 14, y1 - y0);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 0.65;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(x - 7, y0);
        ctx.lineTo(x - 7, y1);
        ctx.moveTo(x + 7, y0);
        ctx.lineTo(x + 7, y1);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = c.accent;
        ctx.lineWidth = 1.4;
        ctx.globalAlpha = 0.72;
        for (const y of ys) {
          ctx.beginPath();
          ctx.moveTo(x - 5, y + 6);
          ctx.lineTo(x - 1, y - 6);
          ctx.moveTo(x + 1, y + 6);
          ctx.lineTo(x + 5, y - 6);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 3.4 Continuous Reading Ribbon & Dilation Markers (`clock-a` / `clock-b`)
    if (geom.storyCurve?.length && geom.warpMeta?.mode !== "narrative") {
      ctx.save();
      for (const seg of geom.storyCurve) {
        const p2 = getPath2D(seg.d);
        if (!p2) continue;
        const col = seg.slope === "flashback" ? c.retrograde || c.loop : seg.slope === "forward" ? c.jump : seg.track?.tint && !c.ink ? seg.track.tint : c.trim;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 4.0;
        ctx.globalAlpha = 0.78;
        ctx.setLineDash([]);
        ctx.stroke(p2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.9;
        ctx.globalAlpha = 0.82;
        ctx.setLineDash(seg.slope === "flashback" ? [5, 3] : []);
        ctx.stroke(p2);
        ctx.setLineDash([]);
      }
      ctx.restore();
    }
    if (geom.dilationMarkers?.length) {
      ctx.save();
      for (const dm of geom.dilationMarkers) {
        if (dm.kind === "leap") {
          const col = c.accent || c.jump || c.trim;
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.75;
          ctx.beginPath();
          ctx.moveTo(dm.x0, dm.y);
          ctx.lineTo(dm.x1, dm.y);
          ctx.moveTo(dm.x0, dm.y - 4);
          ctx.lineTo(dm.x0, dm.y + 4);
          ctx.moveTo(dm.x1, dm.y - 4);
          ctx.lineTo(dm.x1, dm.y + 4);
          ctx.stroke();
          ctx.font = `700 7.6px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          const pw = Math.ceil(ctx.measureText(dm.label).width + 14);
          roundRectPath(ctx, dm.cx - pw / 2, dm.y - 8, pw, 16, 4);
          ctx.fillStyle = c.track;
          ctx.globalAlpha = 0.96;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = c.pen;
          ctx.textAlign = "center";
          ctx.fillText(dm.label, dm.cx, dm.y + 2.8);
        } else if (dm.kind === "stasis") {
          const col = c.jump || c.water || c.trim;
          const w = Math.max(20, dm.x1 - dm.x0);
          const y0 = dm.y - dm.h / 2;
          roundRectPath(ctx, dm.x0, y0, w, dm.h, 4);
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.14;
          ctx.fill();
          // Diagonal hatch clip
          ctx.save();
          roundRectPath(ctx, dm.x0, y0, w, dm.h, 4);
          ctx.clip();
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.65;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          for (let sx = dm.x0 - dm.h; sx <= dm.x0 + w + dm.h; sx += 8) {
            ctx.moveTo(sx, y0 + dm.h);
            ctx.lineTo(sx + dm.h, y0);
          }
          ctx.stroke();
          ctx.restore();
          roundRectPath(ctx, dm.x0, y0, w, dm.h, 4);
          ctx.strokeStyle = col;
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.9;
          ctx.setLineDash([4, 2.5]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = `700 7.4px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.4;
          ctx.strokeText(dm.label, (dm.x0 + dm.x1) / 2, dm.y + 2.6);
          ctx.fillStyle = c.pen;
          ctx.fillText(dm.label, (dm.x0 + dm.x1) / 2, dm.y + 2.6);
        }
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
        if ((l._effMinZoom ?? l.minZoom ?? 1) > zoomRatio) continue;
        const dim = isDim("link", l);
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
      // Cycle causal-loop SCC paradox brackets above the causal-depth ruler
      if (geom.sccBrackets?.length) {
        ctx.save();
        const by = geom.axis.y - 21;
        const col = c.loop || c.accent;
        for (const br of geom.sccBrackets) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.82;
          ctx.beginPath();
          ctx.moveTo(br.x0, by + 5);
          ctx.lineTo(br.x0, by);
          ctx.lineTo(br.x1, by);
          ctx.lineTo(br.x1, by + 5);
          ctx.stroke();
          const lbl = `∞ ${br.label}`;
          ctx.font = `700 7.2px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          const pw = Math.ceil(ctx.measureText(lbl).width + 10);
          const cx = (br.x0 + br.x1) / 2;
          roundRectPath(ctx, cx - pw / 2, by - 7, pw, 13, 3);
          ctx.fillStyle = c.paper;
          ctx.globalAlpha = 1;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 0.85;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.textAlign = "center";
          ctx.fillText(lbl, cx, by + 2.2);
        }
        ctx.restore();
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
        const rbOp = rb._actorRole === "copresent" ? 0.30 : isDim("ribbon", rb) ? 0.18 : rb._focus ? 0.96 : 0.80;
        const rbW = rb._focus ? 2.8 : 2.1;
        const p2 = getPath2D(rb.d);
        if (p2) {
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = rbW + 1.9;
          ctx.globalAlpha = rbOp < 0.4 ? 0.35 : 0.82;
          ctx.stroke(p2);
          ctx.strokeStyle = col;
          ctx.lineWidth = rbW;
          ctx.globalAlpha = rbOp;
          ctx.stroke(p2);
        }
        ctx.globalAlpha = rbOp;
        if (rb._clippedLeft) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(rb.startPt[0] + 4, rb.startPt[1] - 4);
          ctx.lineTo(rb.startPt[0] - 1, rb.startPt[1]);
          ctx.lineTo(rb.startPt[0] + 4, rb.startPt[1] + 4);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(rb.startPt[0], rb.startPt[1], 3.2, 0, Math.PI * 2);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        if (rb._clippedRight) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(rb.endPt[0] - 4, rb.endPt[1] - 4);
          ctx.lineTo(rb.endPt[0] + 1, rb.endPt[1]);
          ctx.lineTo(rb.endPt[0] - 4, rb.endPt[1] + 4);
          ctx.stroke();
        } else if (rb.endKind === "death") {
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
        ctx.globalAlpha = Math.min(1, rbOp + 0.12);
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
    if (showSpans && geom.spans.length && !geom.dialMeta) {
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        drawSpanFull(ctx, c, s, hasLS, isDim("span", s) ? 0.2 : 1);
      }
    }

    // 6. Temporal & Causal Links
    if (showLinks && geom.links.length) {
      const ordered = [...geom.links].sort((a, b) => (b._busLane ?? -1) - (a._busLane ?? -1));
      for (const l of ordered) {
        if ((l._effMinZoom ?? l.minZoom ?? 1) > zoomRatio) continue;
        const dim = isDim("link", l);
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

    // 6.5 Cycle Cross-World Portal Stubs
    if (showLinks && geom.portalStubs?.length) {
      ctx.save();
      for (const ps of geom.portalStubs) {
        const col = timelineMod.linkColor(c, ps.kind || "world-hop");
        const px = ps.dir === "out" ? ps.x : ps.x + ps.w;
        const py = ps.y + ps.h / 2;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.15;
        ctx.setLineDash([3, 2.5]);
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.moveTo(ps.event.at[0], ps.event.at[1]);
        ctx.lineTo(px, py);
        ctx.stroke();
        ctx.setLineDash([]);
        roundRectPath(ctx, ps.x, ps.y, ps.w, ps.h, 3.5);
        ctx.fillStyle = c.track;
        ctx.globalAlpha = 0.95;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = `700 7.2px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillText(ps.label, ps.x + ps.w / 2, ps.y + 10);
      }
      ctx.restore();
    }

    // 6.6 Warp correspondence ratio pills (drawn above links so cross-axis arcs pass beneath labels)
    if (geom.warpMeta?.mode === "dilation" && (geom.correspondences || []).some((cw) => cw.ratioLabel && cw.labelAt)) {
      ctx.save();
      for (const cw of geom.correspondences || []) {
        if (!cw.ratioLabel || !cw.labelAt) continue;
        const col = cw.kind === "portal" ? c.worldHop || c.accent : c.jump || c.trim;
        ctx.font = `700 7.6px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        const rw = Math.ceil(ctx.measureText(cw.ratioLabel).width + 12);
        const [lx, ly] = cw.labelAt;
        roundRectPath(ctx, lx - rw / 2, ly - 8, rw, 16, 4);
        ctx.fillStyle = c.track;
        ctx.globalAlpha = 0.96;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.fillStyle = c.pen;
        ctx.textAlign = "center";
        ctx.fillText(cw.ratioLabel, lx, ly + 2.8);
      }
      ctx.restore();
    }

    // 7. Milestone Events (quiet clickable pips for detail tiers when zoomed out)
    if (showEvents && geom.events.length) {
      const hlCol = c.dark ? "#ffca64" : "#d98218";
      for (const ev of geom.events) {
        const effMinZ = ev._effMinZoom ?? ev.minZoom ?? 1;
        const dim = isDim("event", ev);
        if (effMinZ > zoomRatio) {
          const pCol = timelineMod.eventColor(c, ev.kind);
          ctx.save();
          if (ev._focus) {
            ctx.beginPath();
            ctx.arc(ev.at[0], ev.at[1], 5.9, 0, Math.PI * 2);
            ctx.strokeStyle = hlCol;
            ctx.lineWidth = 1.7;
            ctx.globalAlpha = 0.92;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(ev.at[0], ev.at[1], 2.4, 0, Math.PI * 2);
          ctx.globalAlpha = dim ? 0.16 : 0.72;
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = pCol;
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
          continue;
        }
        drawEventFull(ctx, c, ev, hasLS, dim ? 0.2 : 1);
      }
    }

    // 8. Annotations
    if (showAnns && geom.annotations.length) {
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        if (a._chronology && activeBooks?.size) continue;
        const [ax, ay] = a.at;
        const { pad, size, heading, step, afterHeading } = a._type || layout.annotationType;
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
        let ty = ay + pad + 4;
        if (a.title) {
          ctx.font = `${c.font.weight} ${heading}px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0.8px";
          ctx.fillStyle = col;
          ctx.fillText(a.title.toUpperCase(), ax + pad, ty);
          ty += afterHeading;
        }
        ctx.font = `italic ${c.font.weight} ${size}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillStyle = c.pen;
        ctx.globalAlpha = 0.88;
        for (const line of a.lines) {
          ctx.fillText(line, ax + pad, ty);
          ty += step;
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
        const items = timelineMod.activeLegendItems(c, data.geography, geom);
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
                const rad = i % 2 === 0 ? 4.8 : 2.5;
                if (i === 0) ctx.moveTo(ix + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
                else ctx.lineTo(ix + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
              }
              ctx.closePath();
              ctx.fillStyle = it.color;
              ctx.fill();
              ctx.strokeStyle = c.paper;
              ctx.lineWidth = 0.7;
              ctx.stroke();
              ctx.beginPath();
              ctx.arc(ix, cy, 1.65, 0, Math.PI * 2);
              ctx.fillStyle = c.paper;
              ctx.fill();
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

  function drawHoverPill(ctx, c, label, ax, ay, col, hasLS, placedBoxes, size = 8.1) {
    if (!label) return;
    ctx.save();
    ctx.font = `italic 600 ${size}px ${c.font.face}`;
    if (hasLS) ctx.letterSpacing = "0px";
    const tw = ctx.measureText(label).width;
    const pw = Math.ceil(tw + 14);
    const ph = size + 7.9;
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
    ctx.fillText(label, px + pw / 2, py + size + 3.1);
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

    // 1. Translucent paper veil dims unrelated clutter in <0.2ms. A painting keeps its light:
    // its words are pale or dark by the ground under them, and a veil would drown half of them.
    if (!geom.scene) {
      ctx.fillStyle = c.veil || c.paper;
      ctx.globalAlpha = c.dark ? 0.66 : 0.62;
      ctx.fillRect(12, 12, 1376, 936);
      ctx.globalAlpha = 1;
    }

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

    // 4. Illuminated causal/temporal links at 1.0 opacity with halo (including incident zoom-LOD links at 60fps!).
    const incidentLodLinks =
      primaryEv && geom.lodLinks?.length
        ? geom.lodLinks.filter((l) => l.d && (l.from === primaryEv.id || l.to === primaryEv.id)).slice(0, 14)
        : [];
    const allFocusLinks = hit.lit ? [] : [...focusLinks, ...incidentLodLinks];
    for (const l of allFocusLinks) {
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
      if (meta.arrow) drawArrow(ctx, l.end, l.angle, col, geom.scene ? 9 : 5.8, l._tip ?? (l._highway ? 2.5 : 7.5));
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
    // On an engraved chart nothing the reader asks for is set smaller than the plate itself.
    const pillSize = geom.engraving ? 11 : undefined;
    const drawEngravedFocusText = (ev) => {
      if (!ev._lines?.length) return;
      ctx.save();
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = ev._align === "start" ? "left" : ev._align === "end" ? "right" : "center";
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.font = `${c.font.weight} ${ev._fontSize || 12}px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3.2;
      ctx.fillStyle = c.pen;
      const lineH = ev._lineH || (ev._fontSize || 12) + 1.5;
      ev._lines.forEach((ln, k) => {
        const yy = ev._ly + k * lineH;
        ctx.strokeText(ln, ev._lx, yy);
        ctx.fillText(ln, ev._lx, yy);
      });
      if (ev._dateLines?.length) {
        const dSize = ev._dateSize || 11;
        const dH = ev._dateH || dSize + 1.5;
        ctx.font = `italic ${c.font.weight} ${dSize}px ${c.font.face}`;
        ctx.fillStyle = timelineMod.dateColor(c);
        if (ev._dateBeside) {
          const right = ev._align !== "end";
          const dx = right ? ev._lx + (ev._nameW || 0) + 7 : ev._lx - (ev._nameW || 0) - 7;
          ctx.strokeText(ev._dateLines[0], dx, ev._ly);
          ctx.fillText(ev._dateLines[0], dx, ev._ly);
        } else {
          ev._dateLines.forEach((ln, k) => {
            const yy = ev._ly + (ev._lines.length - 1) * lineH + (k + 1) * dH;
            ctx.strokeText(ln, ev._lx, yy);
            ctx.fillText(ln, ev._lx, yy);
          });
        }
      }
      ctx.restore();
    };
    const drawEngravedFocusSign = (ev) => {
      const signRaw = (geom.engraving || []).filter((it) => it.layer === "events" && it.text === undefined && it.of?.[0] === "event" && it.of[1] === ev);
      if (!signRaw.length || !timelineMod.engravedItems) {
        drawEventMarker(ctx, c, ev);
        return;
      }
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "butt";
      for (const it of timelineMod.engravedItems(c, { ...geom, engraving: signRaw }, null, { skipOrnaments: true })) {
        const shape = getPath2D(it.d);
        if (!shape) continue;
        ctx.globalAlpha = it.opacity;
        if (it.fill !== "none") {
          ctx.fillStyle = it.fill;
          ctx.fill(shape);
        }
        if (it.stroke !== "none") {
          ctx.strokeStyle = it.stroke;
          ctx.lineWidth = it.width;
          ctx.setLineDash(it.dash || []);
          ctx.stroke(shape);
        }
      }
      ctx.restore();
    };
    for (const ev of hit.lit ? [primaryEv] : focusEvents) {
      if (geom.engraving && (ev._clusterNo || ev._lodDetail)) {
        drawEventMarker(ctx, c, ev);
        drawHoverPill(ctx, c, [ev.name, ev.date].filter(Boolean).join(" · "), ev.at[0], ev.at[1], hlCol, hasLS, placedBoxes, pillSize);
      } else if (geom.engraving && !geom.scene) {
        drawEngravedFocusSign(ev);
        drawEngravedFocusText(ev);
        if (ev._labelBox) placedBoxes.push(ev._labelBox);
      } else {
        if (!geom.scene) drawEventFull(ctx, c, ev, hasLS, 1);
        if (ev._labelBox) placedBoxes.push(ev._labelBox);
      }
      if (ev === primaryEv) {
        ctx.beginPath();
        ctx.arc(ev.at[0], ev.at[1], geom.course ? ev._r + 5 : 10.5 * unit, 0, Math.PI * 2);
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
        ctx.arc(ev.at[0], ev.at[1], geom.course ? ev._r + 4 : 8 * unit, 0, Math.PI * 2);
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
      if (geom.course && l._labelBox) continue; // its words stand on the plate
      if (lbl) drawHoverPill(ctx, c, lbl, l.mid[0], l.mid[1], timelineMod.linkColor(c, l.kind), hasLS, placedBoxes, pillSize);
    }

    ctx.restore();
  }

  // ── 60fps Live Tier-2 Playhead Overlay (`drawTimelinePlayhead`) — Zero Base-Plate Re-Renders! ──
  function drawTimelinePlayhead(ctx, c, geom, playhead, unit = 1, opts = {}) {
    if (!ctx || !c || !geom || !playhead) return;
    const layout = timelineMod?.layout;
    if (!layout?.samplePlayhead) return;
    const sample = layout.samplePlayhead(geom, playhead);
    if (!sample) return;
    const hasLS = "letterSpacing" in ctx;
    const hlCol = c.dark ? "#ffca64" : "#d98218";
    const haloCol = c.dark ? c.paper : "#ffffff";

    const chips = [];
    const drawReadoutChip = (label, cx, cy, col = hlCol, floating = false) => {
      if (!label) return;
      ctx.save();
      const size = geom.engraving ? 11 : 8.2;
      ctx.font = `700 ${size}px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0px";
      const tw = ctx.measureText(label).width;
      const pw = Math.ceil(tw + 16);
      const ph = size + 9.8;
      const left = x => Math.max(18, Math.min(1382 - pw, x - pw / 2));
      const top = y => Math.max(18, Math.min(930 - ph, y - ph / 2));
      let px = left(cx), py = top(cy);
      if (floating) {
        // Prefer the original side of the travelling bead. At a turn in
        // the curve, the selected event can already occupy that space.
        position: for (const dy of [0, 48, -24, 72, -48, 96]) {
          const y = top(cy + dy);
          for (const x of [px, left(2 * sample.x - cx)]) {
            const overlaps = b => b && x < b[2] + 3 && x + pw > b[0] - 3 &&
              y < b[3] + 3 && y + ph > b[1] - 3;
            if (chips.some(overlaps) || geom.events.some(e => !e._hidden && (overlaps(e._labelBox) ||
              (e.at && e.at[0] > x - 8 && e.at[0] < x + pw + 8 &&
                e.at[1] > y - 8 && e.at[1] < y + ph + 8)))) continue;
            px = x;
            py = y;
            break position;
          }
        }
      }
      chips.push([px, py, px + pw, py + ph]);
      roundRectPath(ctx, px, py, pw, ph, 4);
      ctx.fillStyle = c.track || c.paper;
      ctx.globalAlpha = 0.97;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2 * Math.min(1.5, unit);
      ctx.stroke();
      ctx.fillStyle = c.pen;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText(label, px + pw / 2, py + size + 4);
      ctx.restore();
    };

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";

    // 0. A painted line — the way run so far, and a bead on it
    if (sample.kind === "path") {
      const trail = getPath2D(geom.course.piece(0, sample.way));
      const ring = (x, y, r, width, fill) => {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (width) { ctx.strokeStyle = hlCol; ctx.lineWidth = width; ctx.stroke(); }
      };
      if (trail) for (const [col, width] of [[haloCol, 5], [hlCol, 3]]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = width;
        ctx.stroke(trail);
      }
      for (const ev of sample.activeEvents) ring(...ev.at, ev._r + 5, 2);
      ring(sample.x, sample.y, 7.5, 2.5, c.paper);
      ring(sample.x, sample.y, 3.4, 0, hlCol);
      // The card of a chosen event tells its date, and its links would run over the chip.
      if (opts.hoveredHit?.kind !== "tevent") drawReadoutChip(sample.primaryLabel, sample.x, sample.y - 26, hlCol, true);
      ctx.restore();
      return;
    }

    // 1. CLOCK DIAL — Rotating Brass/Gold Hand + Radial Simultaneity Wedge
    if (sample.kind === "clock-dial" && geom.dialMeta) {
      const dm = geom.dialMeta;
      const ang = sample.angle;
      const dAng = Math.max(0.06, Math.abs(dm.sweepRad) * 0.028);
      ctx.beginPath();
      ctx.arc(dm.cx, dm.cy, dm.bezelR1, ang - dAng, ang + dAng);
      ctx.arc(dm.cx, dm.cy, dm.rInner, ang + dAng, ang - dAng, true);
      ctx.closePath();
      ctx.fillStyle = hlCol;
      ctx.globalAlpha = 0.16;
      ctx.fill();

      // Clock hand from hub to outer bezel
      ctx.globalAlpha = 0.86;
      ctx.strokeStyle = haloCol;
      ctx.lineWidth = 4.4 * unit;
      ctx.beginPath();
      ctx.moveTo(dm.cx, dm.cy);
      ctx.lineTo(sample.x, sample.y);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.1 * unit;
      ctx.beginPath();
      ctx.moveTo(dm.cx, dm.cy);
      ctx.lineTo(sample.x, sample.y);
      ctx.stroke();

      // Concentric ring intersections along active hand
      for (const rg of dm.rings || []) {
        const ix = dm.cx + Math.cos(ang) * rg.rMid;
        const iy = dm.cy + Math.sin(ang) * rg.rMid;
        ctx.beginPath();
        ctx.arc(ix, iy, 3.2 * unit, 0, Math.PI * 2);
        ctx.fillStyle = rg.tint || hlCol;
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.2 * unit;
        ctx.stroke();
      }
      // Hub pin & bezel jewel
      ctx.beginPath();
      ctx.arc(dm.cx, dm.cy, 5 * unit, 0, Math.PI * 2);
      ctx.fillStyle = hlCol;
      ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.4 * unit;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sample.x, sample.y, 4.2 * unit, 0, Math.PI * 2);
      ctx.fillStyle = hlCol;
      ctx.fill();
      ctx.stroke();

      for (const ev of sample.activeEvents || []) {
        drawEventFull(ctx, c, ev, hasLS, 1);
        ctx.beginPath();
        ctx.arc(ev.at[0], ev.at[1], 9 * unit, 0, Math.PI * 2);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 2 * unit;
        ctx.stroke();
      }
      drawReadoutChip(sample.readout || sample.primaryLabel, dm.cx, dm.cy - dm.rInner + 24, hlCol);
      ctx.restore();
      return;
    }

    // 2. WARP:NARRATIVE 2D CURVE — Spline Bead + Traversed Trail + Dual X & Y Crosshairs
    if (sample.kind === "narrative-2d" && geom.warpMeta?.mode === "narrative") {
      const wm = geom.warpMeta;
      const axY = geom.axis?.y ?? 882;
      const curve = geom.storyCurve || [];
      // Traversed spline segments highlighted
      for (let i = 0; i < (sample.curveIndex ?? 0); i++) {
        const p2 = getPath2D(curve[i]?.d);
        if (!p2) continue;
        ctx.strokeStyle = haloCol;
        ctx.lineWidth = 5.2 * unit;
        ctx.globalAlpha = 0.85;
        ctx.stroke(p2);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 3.0 * unit;
        ctx.globalAlpha = 0.94;
        ctx.stroke(p2);
      }
      // Partial active cubic segment up to curveFrac
      const curSeg = curve[sample.curveIndex ?? 0];
      if (curSeg && curSeg.from && curSeg.to) {
        const a = curSeg.from.at, b = curSeg.to.at;
        const xm = (a[0] + b[0]) / 2;
        const steps = 12;
        const maxT = sample.curveFrac ?? 0;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        for (let s = 1; s <= steps; s++) {
          const t = (s / steps) * maxT, u = 1 - t, u2 = u * u, t2 = t * t;
          ctx.lineTo(
            u2 * u * a[0] + 3 * u2 * t * xm + 3 * u * t2 * xm + t2 * t * b[0],
            u2 * u * a[1] + 3 * u2 * t * a[1] + 3 * u * t2 * b[1] + t2 * t * b[1],
          );
        }
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 3.2 * unit;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      // Dual dashed crosshairs to Reading X-axis & Story Y-axis
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 1.35 * unit;
      ctx.globalAlpha = 0.88;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(sample.x, sample.y);
      ctx.lineTo(sample.x, axY);
      ctx.moveTo(sample.x, sample.y);
      ctx.lineTo(wm.yAxisX, sample.y);
      ctx.stroke();
      ctx.setLineDash([]);
      // Axis ticks
      ctx.fillStyle = hlCol;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(sample.x, axY, 4 * unit, 0, Math.PI * 2);
      ctx.arc(wm.yAxisX, sample.y, 4 * unit, 0, Math.PI * 2);
      ctx.fill();
      // Live traveler bead on spline
      const beadCol = sample.slope === "flashback" ? c.retrograde || c.loop : sample.slope === "forward" ? c.jump : hlCol;
      ctx.beginPath();
      ctx.arc(sample.x, sample.y, 7.5 * unit, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = beadCol;
      ctx.lineWidth = 2.5 * unit;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sample.x, sample.y, 3.2 * unit, 0, Math.PI * 2);
      ctx.fillStyle = beadCol;
      ctx.fill();

      drawReadoutChip(sample.primaryLabel, sample.x, axY + 20, hlCol);
      if (sample.secondaryLabel) drawReadoutChip(sample.secondaryLabel, Math.max(84, wm.yAxisX - 44), sample.y, hlCol);
      if (sample.deltaLabel) drawReadoutChip(sample.deltaLabel, sample.x + 62, sample.y - 24, beadCol, true);
      ctx.restore();
      return;
    }

    // 3. WARP:DILATION DUAL CLOCKS — 3-Piece Warped Plumb-Line Across Central Membrane
    if (sample.kind === "dilation-dual" && geom.warpMeta?.mode === "dilation") {
      const wm = geom.warpMeta;
      const aY = geom.axis?.y ?? wm.aTop + 34;
      const bY = geom.secondaryAxes?.[0]?.y ?? wm.bTop + 34;
      const ym = (wm.aBot + wm.bTop) / 2;
      if (sample.activeBand?.d) {
        const p2 = getPath2D(sample.activeBand.d);
        if (p2) {
          ctx.fillStyle = hlCol;
          ctx.globalAlpha = 0.18;
          ctx.fill(p2);
          ctx.strokeStyle = hlCol;
          ctx.lineWidth = 1.6 * unit;
          ctx.globalAlpha = 0.85;
          ctx.stroke(p2);
        }
      }
      const tracePlumb = () => {
        ctx.beginPath();
        ctx.moveTo(sample.xA, aY);
        ctx.lineTo(sample.xA, wm.aBot);
        ctx.bezierCurveTo(sample.xA, ym, sample.xB, ym, sample.xB, wm.bTop);
        ctx.lineTo(sample.xB, wm.bBot);
      };
      ctx.strokeStyle = haloCol;
      ctx.lineWidth = 4.6 * unit;
      ctx.globalAlpha = 0.82;
      tracePlumb();
      ctx.stroke();
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.0 * unit;
      ctx.globalAlpha = 1;
      tracePlumb();
      ctx.stroke();
      // Glowing beads on BOTH rulers
      for (const [bx, by] of [[sample.xA, aY], [sample.xB, bY]]) {
        ctx.beginPath();
        ctx.arc(bx, by, 4.8 * unit, 0, Math.PI * 2);
        ctx.fillStyle = hlCol;
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.3 * unit;
        ctx.stroke();
      }
      for (const ev of sample.activeEvents || []) {
        drawEventFull(ctx, c, ev, hasLS, 1);
        ctx.beginPath();
        ctx.arc(ev.at[0], ev.at[1], 8.5 * unit, 0, Math.PI * 2);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.9 * unit;
        ctx.stroke();
      }
      drawReadoutChip(sample.readout || `${sample.primaryLabel} ↔ ${sample.secondaryLabel}`, (sample.xA + sample.xB) / 2, ym, hlCol);
      ctx.restore();
      return;
    }

    // 4. CYCLE LOOP MODE — Comet-Head Cursor Illuminating Causal Chain & Bootstrap Loop Arrows
    if (sample.kind === "cycle-loop" && sample.loopChain?.hops?.length) {
      const chain = sample.loopChain;
      const hops = chain.hops;
      ctx.fillStyle = c.veil || c.paper;
      ctx.globalAlpha = c.dark ? 0.56 : 0.50;
      ctx.fillRect(12, 12, 1376, 936);
      ctx.globalAlpha = 1;

      const chainEvs = [];
      const seenEv = new Set();
      for (let i = 0; i < hops.length; i++) {
        const h = hops[i];
        if (!seenEv.has(h.fromEv.id)) { seenEv.add(h.fromEv.id); chainEvs.push(h.fromEv); }
        if (!seenEv.has(h.toEv.id)) { seenEv.add(h.toEv.id); chainEvs.push(h.toEv); }
        const col = timelineMod.linkColor(c, h.kind);
        if (i < sample.loopHopIndex) {
          const p2 = getPath2D(h.link.d);
          if (p2) {
            ctx.strokeStyle = haloCol;
            ctx.lineWidth = 5.0 * unit;
            ctx.globalAlpha = 0.85;
            ctx.stroke(p2);
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.6 * unit;
            ctx.globalAlpha = 1;
            ctx.stroke(p2);
            drawArrow(ctx, h.link.end, h.link.angle, col, 5.4, h.link._highway ? 2.5 : 7.5);
          }
        } else if (i === sample.loopHopIndex) {
          // Progressive partial stroke up to comet head
          const targetDist = sample.loopHopFrac * h.len;
          ctx.beginPath();
          ctx.moveTo(h.pts[0][0], h.pts[0][1]);
          for (let k = 1; k < h.pts.length; k++) {
            if (h.cum[k] <= targetDist) {
              ctx.lineTo(h.pts[k][0], h.pts[k][1]);
            } else {
              const segLen = Math.max(1e-6, h.cum[k] - h.cum[k - 1]);
              const u = Math.max(0, Math.min(1, (targetDist - h.cum[k - 1]) / segLen));
              ctx.lineTo(h.pts[k - 1][0] + (h.pts[k][0] - h.pts[k - 1][0]) * u, h.pts[k - 1][1] + (h.pts[k][1] - h.pts[k - 1][1]) * u);
              break;
            }
          }
          ctx.strokeStyle = haloCol;
          ctx.lineWidth = 5.4 * unit;
          ctx.globalAlpha = 0.88;
          ctx.stroke();
          ctx.strokeStyle = hlCol;
          ctx.lineWidth = 3.0 * unit;
          ctx.globalAlpha = 1;
          ctx.stroke();
        }
      }
      // Chain events + numbered step badges
      chainEvs.forEach((ev, idx) => {
        drawEventFull(ctx, c, ev, hasLS, 1);
        const bx = ev.at[0] + 9, by = ev.at[1] - 9;
        ctx.beginPath();
        ctx.arc(bx, by, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 && chain.isClosedLoop ? c.loop || hlCol : hlCol;
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = c.paper;
        ctx.font = `700 7.2px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillText(String(idx + 1), bx, by + 2.5);
      });
      // Glowing comet head
      ctx.beginPath();
      ctx.arc(sample.x, sample.y, 7.5 * unit, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.6 * unit;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sample.x, sample.y, 3.4 * unit, 0, Math.PI * 2);
      ctx.fillStyle = hlCol;
      ctx.fill();
      drawReadoutChip(sample.readout || sample.primaryLabel, sample.x, Math.max(92, sample.y - 24), hlCol);
      ctx.restore();
      return;
    }

    // 5. LINEAR / BRAID / READING / CLOCK-STRIP / UNROLLED / CLOCK-A / CLOCK-B — Vertical Playhead Needle
    const yTop = geom.axis?.isBottom ? 114 : geom.axis?.y ?? 122;
    const yBot = geom.channels?.bottom ? geom.channels.bottom[0] - 8 : 922;
    if (playhead.mode === "cumulative" && sample.x < geom.plotRight) {
      ctx.fillStyle = c.veil || c.paper;
      ctx.globalAlpha = 0.46;
      ctx.fillRect(sample.x, yTop, geom.plotRight - sample.x, yBot - yTop);
      ctx.globalAlpha = 1;
    }
    // Highlight crossing links
    for (const l of sample.activeLinks || []) {
      const p2 = getPath2D(l.d);
      if (!p2) continue;
      const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
      const col = timelineMod.linkColor(c, l.kind);
      ctx.strokeStyle = haloCol;
      ctx.lineWidth = meta.width + 3.4 * unit;
      ctx.globalAlpha = 0.78;
      ctx.stroke(p2);
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + 0.7 * unit;
      ctx.globalAlpha = 0.94;
      if (meta.dash) ctx.setLineDash(meta.dash);
      ctx.stroke(p2);
      ctx.setLineDash([]);
    }
    // Highlight active spans
    for (const s of sample.activeSpans || []) {
      roundRectPath(ctx, s.x0, s.y - s.h / 2, Math.max(8, s.x1 - s.x0), s.h, 4);
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 1.8 * unit;
      ctx.globalAlpha = 0.95;
      ctx.stroke();
    }
    // Vertical brass/accent playhead hairline + paper halo
    ctx.strokeStyle = haloCol;
    ctx.lineWidth = 4.2 * unit;
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.moveTo(sample.x, yTop);
    ctx.lineTo(sample.x, yBot);
    ctx.stroke();
    ctx.strokeStyle = hlCol;
    ctx.lineWidth = 1.8 * unit;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(sample.x, yTop);
    ctx.lineTo(sample.x, yBot);
    ctx.stroke();
    // Top axis diamond handle
    ctx.fillStyle = hlCol;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 1.2 * unit;
    ctx.beginPath();
    ctx.moveTo(sample.x, yTop - 5.5 * unit);
    ctx.lineTo(sample.x + 5.5 * unit, yTop);
    ctx.lineTo(sample.x, yTop + 5.5 * unit);
    ctx.lineTo(sample.x - 5.5 * unit, yTop);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Concurrent braid ribbon beads right at (x, y)!
    for (const ar of sample.activeRibbons || []) {
      const col = c.ink ? c.pen : ar.ribbon.color || hlCol;
      ctx.beginPath();
      ctx.arc(sample.x, ar.y, 4.6 * unit, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.6 * unit;
      ctx.stroke();
    }
    // Active event focus rings
    for (const ev of sample.activeEvents || []) {
      drawEventFull(ctx, c, ev, hasLS, 1);
      ctx.beginPath();
      ctx.arc(ev.at[0], ev.at[1], 8.8 * unit, 0, Math.PI * 2);
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.0 * unit;
      ctx.stroke();
    }
    drawReadoutChip(sample.readout || sample.primaryLabel, sample.x, Math.max(24, yTop - 16), hlCol);
    ctx.restore();
  }

  // Semantic-zoom LOD overlay renderer: progressively reveals chapter & scene events,
  // zoom-unlocked links, and subdivided axis ticks with inverse-zoom collision-free typography.
  function drawTimelineLOD(ctx, c, data, geom, viewBox, opts = {}) {
    if (!timelineMod || !geom) return null;
    const zoom = Math.max(1, opts.zoomRatio || 1);
    const lodEvents = geom.lodEvents || [];
    const lodLinks = geom.lodLinks || [];
    const totalEvents = (geom.events || []).length;
    const restingCount = geom.restingEventCount ?? (totalEvents - lodEvents.length);
    for (let i = 0; i < lodEvents.length; i++) {
      lodEvents[i]._liveLabelBox = null;
      lodEvents[i]._liveVisible = false;
    }
    for (let i = 0; i < lodLinks.length; i++) {
      lodLinks[i]._liveVisible = false;
    }
    if (zoom <= 1.05 || (!lodEvents.length && !lodLinks.length)) {
      geom._liveLodStats = { visibleTotal: restingCount, labeledTotal: restingCount, allTotal: totalEvents, zoomRatio: zoom };
      return geom._liveLodStats;
    }
    const disp = opts.displayOpts || null;
    const showEvents = c.layers.events !== false && (!disp || disp.settlements !== false);
    const showLinks = c.layers.links !== false && (!disp || disp.networks !== false);
    const activeBooks = opts.activeBooks || null;
    const isDim = (kind, item) =>
      timelineMod.itemDimmed ? timelineMod.itemDimmed(kind, item, activeBooks, geom) : timelineMod.bookDimmed(item, activeBooks);
    const vb = viewBox || [0, 0, world[2], world[3]];
    const pad = 44 / zoom;
    const vx0 = vb[0] - pad, vy0 = vb[1] - pad, vx1 = vb[0] + vb[2] + pad, vy1 = vb[1] + vb[3] + pad;
    const hasLS = "letterSpacing" in ctx;
    const fs = Math.max(2.1, Math.min(10.8, 10.6 / Math.pow(zoom, 0.74)));
    const subFs = fs * 0.82;
    const mr = Math.max(1.05, 3.8 / Math.pow(zoom, 0.65));
    const sw = Math.max(0.45, 1.05 / Math.pow(zoom, 0.56));

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    if (hasLS) ctx.letterSpacing = "0px";

    // 1. Subdivided intermediate axis ticks along the top ruler when zoomed >= 1.4x
    if (zoom >= 1.4 && geom.axis && geom.eras?.length && geom.axis.y >= vy0 - 20 && geom.axis.y <= vy1 + 20) {
      const ay = geom.axis.y;
      const tickFs = Math.max(2.2, 8.8 / Math.pow(zoom, 0.72));
      ctx.font = `italic 600 ${tickFs}px ${c.font.face}`;
      ctx.textAlign = "center";
      const subSteps = zoom >= 4.0 ? 8 : zoom >= 2.2 ? 4 : 2;
      for (const era of geom.eras) {
        if (era.xRight < vx0 || era.xLeft > vx1) continue;
        const w = era.xRight - era.xLeft;
        for (let k = 1; k < subSteps; k++) {
          const tx = era.xLeft + (w * k) / subSteps;
          if (tx < vx0 || tx > vx1) continue;
          ctx.strokeStyle = c.axis;
          ctx.lineWidth = sw * 0.7;
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          ctx.moveTo(tx, ay + 2.4);
          ctx.lineTo(tx, ay + 2.4 + 4.5 / Math.pow(zoom, 0.55));
          ctx.stroke();
        }
      }
    }

    // 2. Zoom-unlocked detail links: keep idle zoomed views crisp (zero curved arcs slicing resting 1x
    // titles); draw only links incident to a hovered/selected event here (also illuminated on hoverCanvas).
    if (showLinks && lodLinks.length && opts.focusEventIds?.size) {
      const focusSet = opts.focusEventIds;
      for (let i = 0; i < lodLinks.length; i++) {
        const l = lodLinks[i];
        const minZ = l._effMinZoom ?? l.minZoom ?? 1;
        if (minZ > zoom || !l.d) continue;
        if (!focusSet.has(l.from) && !focusSet.has(l.to)) continue;
        const a = l.fromEv?.at, b = l.toEv?.at;
        if (!a || !b) continue;
        if ((a[0] < vx0 || a[0] > vx1 || a[1] < vy0 || a[1] > vy1) && (b[0] < vx0 || b[0] > vx1 || b[1] < vy0 || b[1] > vy1)) continue;
        const p2 = getPath2D(l.d);
        if (!p2) continue;
        l._liveVisible = true;
        const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
        const col = timelineMod.linkColor(c, l.kind);
        const dim = isDim("link", l);
        const alpha = Math.min(1, 0.4 + (zoom - minZ) / 0.5) * (dim ? 0.18 : 0.78);
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(0.5, (meta.width * 1.15) / Math.pow(zoom, 0.55));
        ctx.globalAlpha = alpha;
        ctx.setLineDash(meta.dash ? meta.dash.map((v) => v / Math.pow(zoom, 0.45)) : []);
        ctx.stroke(p2);
      }
      ctx.setLineDash([]);
    }

    // 3. Semantic-zoom event markers & priority-ordered collision-free labels
    let visibleExtra = 0;
    let labeledExtra = 0;
    if (showEvents && lodEvents.length) {
      const taken = [];
      const restPad = 3.2 / Math.pow(zoom, 0.55);
      for (const ev of geom.events || []) {
        if (!ev._lodDetail) {
          if (ev._labelBox) {
            const b = ev._labelBox;
            if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) {
              taken.push([b[0] - restPad, b[1] - restPad, b[2] + restPad, b[3] + restPad]);
            }
          }
          if (ev.at && ev.at[0] >= vx0 && ev.at[0] <= vx1 && ev.at[1] >= vy0 && ev.at[1] <= vy1) {
            const rr = (ev._r || 5) + 5;
            taken.push([ev.at[0] - rr, ev.at[1] - rr, ev.at[0] + rr, ev.at[1] + rr]);
          }
        }
      }
      for (const sp of geom.spans || []) {
        if (sp._box) {
          const b = sp._box;
          if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) {
            taken.push([b[0] - 4, b[1] - 4, b[2] + 4, b[3] + 4]);
          }
        }
      }
      // Reserve band/track title engraving headings so micro-labels never collide with band names.
      for (const item of geom.engraving || []) {
        if (item.layer !== "tracks" || !item.text) continue;
        const sz = item.size || 11;
        const twEst = item.text.length * sz * 0.62;
        const x0 = item.anchor === "end" ? item.x - twEst : item.anchor === "start" ? item.x : item.x - twEst / 2;
        const b = [x0 - 3, item.y - sz - 2, x0 + twEst + 3, item.y + 4];
        if (b[2] >= vx0 && b[0] <= vx1 && b[3] >= vy0 && b[1] <= vy1) taken.push(b);
      }
      // Reserve resting 1x link polylines so zoomed micro-labels never sit astride a resting causal/loop arc.
      const linkSegs = [];
      for (const l of geom.links || []) {
        if (l._hidden || l._lodDetail || !l.pts || l.pts.length < 2) continue;
        for (let pi = 1; pi < l.pts.length; pi++) {
          const a = l.pts[pi - 1], b = l.pts[pi];
          const sx0 = Math.min(a[0], b[0]), sx1 = Math.max(a[0], b[0]);
          const sy0 = Math.min(a[1], b[1]), sy1 = Math.max(a[1], b[1]);
          if (sx1 >= vx0 - 6 && sx0 <= vx1 + 6 && sy1 >= vy0 - 6 && sy0 <= vy1 + 6) {
            linkSegs.push([a[0], a[1], b[0], b[1], sx0, sy0, sx1, sy1]);
          }
        }
      }
      const segHitsBox = (b, pad) => {
        const x0 = b[0] - pad, y0 = b[1] - pad, x1 = b[2] + pad, y1 = b[3] + pad;
        for (let i = 0; i < linkSegs.length; i++) {
          const s = linkSegs[i];
          if (s[6] < x0 || s[4] > x1 || s[7] < y0 || s[5] > y1) continue;
          // Orthogonal / general segment-AABB intersection (Liang-Barsky)
          const dx = s[2] - s[0], dy = s[3] - s[1];
          let t0 = 0, t1 = 1;
          const p = [-dx, dx, -dy, dy];
          const q = [s[0] - x0, x1 - s[0], s[1] - y0, y1 - s[1]];
          let hit = true;
          for (let k = 0; k < 4; k++) {
            if (Math.abs(p[k]) < 1e-9) { if (q[k] < 0) { hit = false; break; } }
            else {
              const t = q[k] / p[k];
              if (p[k] < 0) { if (t > t1) { hit = false; break; } if (t > t0) t0 = t; }
              else { if (t < t0) { hit = false; break; } if (t < t1) t1 = t; }
            }
          }
          if (hit) return true;
        }
        return false;
      };
      const restObstacles = taken.slice();
      const dotBlocked = (px, py) => {
        for (let i = 0; i < restObstacles.length; i++) {
          const t = restObstacles[i];
          if (px >= t[0] && px <= t[2] && py >= t[1] && py <= t[3]) return true;
        }
        if (segHitsBox([px - mr, py - mr, px + mr, py + mr], 2.5)) return true;
        return false;
      };
      const boxPadX = 2.6 / Math.pow(zoom, 0.6);
      const boxPadY = 1.8 / Math.pow(zoom, 0.6);
      const overlaps = (b) => {
        for (let i = 0; i < taken.length; i++) {
          const t = taken[i];
          if (b[0] < t[2] + boxPadX && b[2] > t[0] - boxPadX && b[1] < t[3] + boxPadY && b[3] > t[1] - boxPadY) return true;
        }
        if (segHitsBox(b, 3.0)) return true;
        return false;
      };
      const eligible = [];
      for (let i = 0; i < lodEvents.length; i++) {
        const ev = lodEvents[i];
        const minZ = ev._effMinZoom ?? ev.minZoom ?? 1;
        if (minZ <= zoom && ev.at) {
          visibleExtra++;
          if (ev.at[0] >= vx0 && ev.at[0] <= vx1 && ev.at[1] >= vy0 && ev.at[1] <= vy1 && !dotBlocked(ev.at[0], ev.at[1])) eligible.push(ev);
        }
      }
      eligible.sort((a, b) => (a._effMinZoom ?? 2) - (b._effMinZoom ?? 2) || Number(b._rawMajor || 0) - Number(a._rawMajor || 0) || a.t - b.t);
      const dCol = timelineMod.dateColor(c);
      const gap = mr + 3.2 / Math.pow(zoom, 0.58);
      const stemOff = fs * 1.15;
      const drawnDots = [];
      const minDotDistSq = Math.pow(11 / Math.pow(zoom, 0.65), 2);

      for (let i = 0; i < eligible.length; i++) {
        const ev = eligible[i];
        const [x, y] = ev.at;
        if (overlaps([x - mr - 1, y - mr - 1, x + mr + 1, y + mr + 1])) continue;
        const minZ = ev._effMinZoom ?? ev.minZoom ?? 1.5;
        const dim = isDim("event", ev);
        const alpha = Math.min(1, 0.35 + (zoom - minZ) / 0.45) * (dim ? 0.2 : 1);
        const col = timelineMod.eventColor(c, ev.kind);

        // Priority collision-free label placement with clean word-boundary wrapping (zero mid-word ellipsis).
        const wrapMicro = (txt, maxPerLine) => {
          if (txt.length <= maxPerLine) return [txt];
          const words = txt.split(/\s+/);
          const lines = [];
          let cur = "";
          for (let wi = 0; wi < words.length; wi++) {
            const w = words[wi];
            if (!cur) cur = w;
            else if (cur.length + 1 + w.length <= maxPerLine) cur += " " + w;
            else if (lines.length === 0) { lines.push(cur); cur = w; }
            else { cur += " " + w; }
          }
          if (cur) lines.push(cur);
          if (lines.length === 2 && lines[1].length > maxPerLine + 10) return null;
          return lines;
        };
        const lblLines = wrapMicro(ev.name, 28);
        ctx.font = `${ev._rawMajor ? 700 : 600} ${fs}px ${c.font.face}`;
        const tw = lblLines ? Math.max(...lblLines.map((ln) => ctx.measureText(ln).width)) : 0;
        const showSub = zoom >= 2.35 && (ev.date || ev.locator);
        let subRaw = showSub ? (ev.date && ev.date.length <= 28 ? ev.date : ev.locator || "") : "";
        if (subRaw && /^Ch\.\s*\d+/i.test(subRaw) && ev.books?.[0]) {
          const bk = ev.books[0].replace(/^(?:The\s+)?(?:Book\s+of\s+the\s+)?/i, "").split(/[\s:’']+/).find((w) => w.length > 2) || "";
          if (bk) subRaw = `${bk}, ${subRaw}`;
        }
        const subStr = subRaw.length <= 34 ? subRaw : "";
        let subW = 0;
        if (subStr) {
          ctx.font = `italic 600 ${subFs}px ${c.font.face}`;
          subW = ctx.measureText(subStr).width;
        }
        const lineStep = fs * 1.16;
        const bw = Math.max(tw, subW) * 1.18 + 4;
        const bh = (lblLines ? lblLines.length * lineStep : fs) + (subStr ? subFs * 1.15 : 0);
        const era = ev._col;
        const tr = ev._trackObj;
        const cell = tr?._cells?.find((cl) => cl.era === era?.i);
        const minX = era ? era.x0 + 2 : 16;
        const maxX = era ? era.x1 - 2 : 1384;
        const minY = cell ? Math.max(84, cell.box[1] + 2) : tr ? Math.max(84, tr.yTop + 2) : 84;
        const maxY = cell ? Math.min(936, cell.box[3] - 2) : tr ? Math.min(936, tr.yBottom - 2) : 936;
        const cands = lblLines ? [
          [x + gap, y + fs * 0.34 - (lblLines.length - 1) * lineStep * 0.4, "left", x + gap, false],
          [x - gap, y + fs * 0.34 - (lblLines.length - 1) * lineStep * 0.4, "right", x - gap - bw, false],
          [x + gap, y - stemOff - (lblLines.length - 1) * lineStep, "left", x + gap, true],
          [x + gap, y + stemOff + fs * 0.5, "left", x + gap, true],
          [x - gap, y - stemOff - (lblLines.length - 1) * lineStep, "right", x - gap - bw, true],
          [x - gap, y + stemOff + fs * 0.5, "right", x - gap - bw, true],
        ] : [];
        let placed = null;
        for (let k = 0; k < cands.length; k++) {
          const [lx, ly, align, bx0, stemmed] = cands[k];
          const box = [bx0, ly - fs * 0.9, bx0 + bw, ly - fs * 0.9 + bh + fs * 0.25];
          if (box[0] < minX || box[2] > maxX || box[1] < minY || box[3] > maxY || overlaps(box)) continue;
          placed = { lx, ly, align, stemmed, box };
          break;
        }
        if (!placed) {
          let tooClose = false;
          for (let d = 0; d < drawnDots.length; d++) {
            const dx = drawnDots[d][0] - x, dy = drawnDots[d][1] - y;
            if (dx * dx + dy * dy < minDotDistSq) { tooClose = true; break; }
          }
          if (tooClose) continue;
        }
        drawnDots.push([x, y]);
        taken.push([x - mr - 1.5, y - mr - 1.5, x + mr + 1.5, y + mr + 1.5]);
        ev._liveVisible = true;

        // Crisp museum event sign (scaled semantically)
        ctx.globalAlpha = placed ? alpha : alpha * 0.62;
        ctx.fillStyle = col;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = Math.max(0.35, mr * 0.36);
        ctx.beginPath();
        if (ev.kind === "jump" || ev.kind === "paradox") {
          ctx.moveTo(x, y - mr * 1.25);
          ctx.lineTo(x + mr * 1.25, y);
          ctx.lineTo(x, y + mr * 1.25);
          ctx.lineTo(x - mr * 1.25, y);
          ctx.closePath();
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.45, mr * 0.42);
          ctx.stroke();
        } else if (ev.kind === "death") {
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(0.55, mr * 0.46);
          ctx.moveTo(x, y - mr * 1.25);
          ctx.lineTo(x, y + mr * 1.35);
          ctx.moveTo(x - mr * 0.8, y - mr * 0.4);
          ctx.lineTo(x + mr * 0.8, y - mr * 0.4);
          ctx.stroke();
        } else {
          ctx.arc(x, y, ev._rawMajor ? mr * 1.15 : mr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        if (placed) {
          const { lx, ly, align, stemmed, box } = placed;
          taken.push(box);
          ev._liveLabelBox = box;
          labeledExtra++;
          if (stemmed) {
            ctx.strokeStyle = c.grid;
            ctx.lineWidth = sw * 0.55;
            ctx.globalAlpha = alpha * 0.55;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(lx, ly - fs * 0.3);
            ctx.stroke();
          }
          ctx.globalAlpha = alpha;
          ctx.font = `${ev._rawMajor ? 700 : 600} ${fs}px ${c.font.face}`;
          ctx.textAlign = align;
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = Math.max(0.9, fs * 0.26);
          for (let li = 0; li < lblLines.length; li++) {
            const lineY = ly + li * lineStep;
            ctx.strokeText(lblLines[li], lx, lineY);
            ctx.fillStyle = c.pen;
            ctx.fillText(lblLines[li], lx, lineY);
          }
          if (subStr) {
            const subY = ly + (lblLines.length - 1) * lineStep + subFs * 1.18;
            ctx.font = `italic 600 ${subFs}px ${c.font.face}`;
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = Math.max(0.7, subFs * 0.24);
            ctx.strokeText(subStr, lx, subY);
            ctx.fillStyle = dCol;
            ctx.fillText(subStr, lx, subY);
          }
        }
      }
    }

    ctx.restore();
    geom._liveLodStats = {
      visibleTotal: restingCount + visibleExtra,
      labeledTotal: restingCount + labeledExtra,
      allTotal: totalEvents,
      zoomRatio: zoom,
    };
    return geom._liveLodStats;
  }

  // Highlight timeline events linked to a hovered/selected map place in side-by-side split view.
  function drawTimelinePeerHighlights(ctx, c, geom, peer, unit = 1, zoomRatio = 1) {
    if (!geom || !peer || !peer.eventIds || !peer.eventIds.size) return;
    const hlCol = c.dark ? "#ffca64" : "#b83a22";
    const halo = c.dark ? c.paper : "#ffffff";
    const hasLS = "letterSpacing" in ctx;
    const placedPills = [];
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const r = Math.max(2.6, 7.2 / Math.pow(Math.max(1, zoomRatio), 0.55));
    const sw = Math.max(0.7, 2.0 / Math.pow(Math.max(1, zoomRatio), 0.55));
    let count = 0;
    for (const evId of peer.eventIds) {
      const ev = geom.eventById?.get(evId);
      if (!ev || !ev.at) continue;
      const [x, y] = ev.at;
      const isZoomedOut = (ev._effMinZoom ?? ev.minZoom ?? 1) > zoomRatio;
      // Subtle vertical axis guide so the user sees every era that visits this place
      if (geom.axis) {
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = Math.max(0.45, 0.9 * unit);
        ctx.globalAlpha = isZoomedOut ? 0.24 : 0.42;
        ctx.setLineDash([2.5 * unit, 2.5 * unit]);
        ctx.beginPath();
        ctx.moveTo(x, geom.axis.y);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(x, y, isZoomedOut ? r * 0.65 : r, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.globalAlpha = isZoomedOut ? 0.62 : 0.9;
      ctx.fill();
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = isZoomedOut ? sw * 0.75 : sw;
      ctx.globalAlpha = isZoomedOut ? 0.78 : 0.98;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, isZoomedOut ? r * 0.28 : r * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = hlCol;
      ctx.fill();
      if (!isZoomedOut && count < 4) {
        drawHoverPill(ctx, c, ev.name, x, y - r - 2, hlCol, hasLS, placedPills, Math.max(3.5, 8.2 / Math.pow(Math.max(1, zoomRatio), 0.62)));
        count++;
      }
    }
    if (peer.label && geom.axis) {
      drawHoverPill(ctx, c, `${peer.label} · ${peer.eventIds.size} event${peer.eventIds.size === 1 ? "" : "s"}`, 700, Math.max(30, geom.axis.y - 10), hlCol, hasLS, placedPills, Math.max(4.5, 9.2 / Math.pow(Math.max(1, zoomRatio), 0.5)));
    }
    ctx.restore();
  }

  AC.drawTimelineBase = drawTimelineBase;
  AC.drawTimelineHover = drawTimelineHover;
  AC.drawTimelinePlayhead = drawTimelinePlayhead;
  AC.drawTimelineLOD = drawTimelineLOD;
  AC.drawTimelinePeerHighlights = drawTimelinePeerHighlights;
})(_AtlasCanvasInternals);
