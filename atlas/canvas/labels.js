// Module 7/9: Full-parity Labels, Settlements & Detail Markers Canvas2D renderer via AtlasSymbols.
((AC) => {
  const { symbolsMod, execCommands, inView } = AC;

  function drawDetailIcon(ctx, c, kind, isHover) {
    if (symbolsMod && typeof symbolsMod.detailMarkerCommands === "function") {
      const cmds = symbolsMod.detailMarkerCommands(c, kind, { hover: !!isHover });
      const s = cmds.scale ?? 1;
      if (s !== 1) {
        ctx.save();
        ctx.scale(s, s);
        execCommands(ctx, cmds, 1);
        ctx.restore();
      } else {
        execCommands(ctx, cmds, 1);
      }
      return;
    }
    ctx.fillStyle = isHover ? c.trim : c.pen;
    ctx.strokeStyle = c.paper;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  function drawSettlementMarker(ctx, c, fort, isHover, isSurvey, kind = "") {
    if (symbolsMod && typeof symbolsMod.settlementMarkerCommands === "function") {
      const cmds = symbolsMod.settlementMarkerCommands(c, kind, {
        fort: !!fort,
        survey: !!isSurvey,
        hover: !!isHover,
        s: isHover ? 1.12 : 1,
      });
      const s = cmds.scale ?? 1;
      if (s !== 1) {
        ctx.save();
        ctx.scale(s, s);
        execCommands(ctx, cmds, 1);
        ctx.restore();
      } else {
        execCommands(ctx, cmds, 1);
      }
      return;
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
    if (!labelLayout || labelLayout.engraved) return;
    ctx.save();
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const hasLetterSpacing = "letterSpacing" in ctx;
    // Each glyph group restores its own canvas state, including the font.
    // Road, hyperlane & architectural-line inline italic labels (revealed progressively on zoom)
    if (labelLayout.roads?.length) {
      ctx.textAlign = "center";
      if (hasLetterSpacing) ctx.letterSpacing = "0.5px";
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.8;
      ctx.lineJoin = "round";
      for (const r of labelLayout.roads) {
        if (!inView(r.x, r.y, 80 * scale, view)) continue;
        ctx.save();
        ctx.translate(r.x, r.y);
        if (r.angle) ctx.rotate((r.angle * Math.PI) / 180);
        ctx.scale(scale, scale);
        ctx.font = `italic ${c.font.weight} ${r.fontSize}px ${c.font.face}`;
        ctx.lineJoin = "round";
        ctx.globalAlpha = r.alpha * (c.ink ? 0.96 : 0.82);
        ctx.strokeText(r.name, 0, -2.6);
        ctx.fillStyle = r.isLane ? c.trim : c.ink ? c.pen : c.bark || c.trim;
        ctx.globalAlpha = r.alpha;
        ctx.fillText(r.name, 0, -2.6);
        ctx.restore();
      }
    }

    for (const t of labelLayout.titles || []) {
      if (t.aabb[2] < view[0] - 40 || t.aabb[0] > view[2] + 40 || t.aabb[3] < view[1] - 40 || t.aabb[1] > view[3] + 40)
        continue;
      const { st } = t;
      ctx.save();
      ctx.translate(t.x, t.y);
      if (t.angle) ctx.rotate((t.angle * Math.PI) / 180);
      ctx.font = `${st.isItalic ? "italic " : ""}${c.font.weight} ${st.fontSize}px ${c.font.face}`;
      ctx.textAlign = "center";
      ctx.lineJoin = "round";
      if (hasLetterSpacing) ctx.letterSpacing = st.tracking + "px";
      ctx.strokeStyle = st.haloColor;
      ctx.lineWidth = st.haloWidth;
      ctx.globalAlpha = st.haloOpacity;
      // A title on a curve comes twice, its halos and then its letters. Each is laid once.
      if (st.haloOpacity) ctx.strokeText(t.display, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = st.fill;
      if (!st.haloOnly) ctx.fillText(t.display, 0, 0);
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
        ctx.font = `${d.label.italic ? "italic " : ""}${c.font.weight} ${d.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = d.label.anchor === "end" ? "right" : d.label.anchor === "start" ? "left" : "center";
        ctx.lineJoin = "round";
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

    const haloLW = c.elevation ? 3.6 : c.ink ? 3.8 : 3.1;
    const haloOp = c.elevation ? (c.dark ? 0.9 : 0.92) : c.ink ? 0.98 : 0.86;
    for (const s of labelLayout.settlements || []) {
      if (!inView(s.x, s.y, 120 * scale, view)) continue;
      const isHover = hoveredSettlement === s.name;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(scale, scale);

      if (c.layers.markers) {
        if (!s.suppressMarker) {
          drawSettlementMarker(ctx, c, s.fort, isHover, isSurvey, s.kind);
        } else if (isHover) {
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.88;
          ctx.beginPath();
          ctx.arc(0, 0, ((s.bodyR || 10) + 4.5) / Math.max(0.25, scale), 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      if (s.label) {
        ctx.font = `${c.font.weight} ${s.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = s.label.anchor === "end" ? "right" : s.label.anchor === "start" ? "left" : "center";
        ctx.lineJoin = "round";
        ctx.strokeStyle = s.tone?.halo || c.paper;
        ctx.lineWidth = s.tone?.haloWidth || haloLW;
        ctx.globalAlpha = s.tone?.haloOpacity || haloOp;
        ctx.strokeText(s.name, s.label.ox, s.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = isHover ? c.trim : s.tone?.fill || c.pen;
        ctx.fillText(s.name, s.label.ox, s.label.oy);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  AC.drawDetailIcon = drawDetailIcon;
  AC.drawSettlementMarker = drawSettlementMarker;
  AC.drawLabelsLayer = drawLabelsLayer;
})(_AtlasCanvasInternals);
