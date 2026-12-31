// Canvas2D renderer for Genealogy v2 charts (100% parity with atlas/render/genealogy.js across atlas, panel, cone & era modes + 18%-dimming subgraph spotlight).
((AC) => {
  const { genealogyMod, world, blitTextureLayer, blitPlateTexture, getPath2D, drawPanelSeparators } = AC;

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function strokePathOrPts(ctx, d, pts) {
    const p2 = getPath2D(d);
    if (p2) {
      ctx.stroke(p2);
      return;
    }
    if (pts && pts.length >= 2) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    }
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function formToneColor(c, tone) {
    if (c.ink) return c.pen;
    if (tone === "special") return c.special || c.accent;
    if (tone === "divine") return c.divine || c.trim;
    if (tone === "pen") return c.pen;
    return c.trim;
  }

  function drawArrow(ctx, end, angle, color, size = 5.4) {
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(end[0], end[1]);
    ctx.lineTo(end[0] + Math.cos(a1) * size, end[1] + Math.sin(a1) * size);
    ctx.lineTo(end[0] + Math.cos(a2) * size, end[1] + Math.sin(a2) * size);
    ctx.closePath();
    ctx.fill();
  }

  function drawCardFormTray(ctx, c, n, accent, hasLS) {
    if (!n._formPills || !n._formPills.length) return;
    const first = n._formPills[0];
    ctx.save();
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.textAlign = "center";
    if (first.compact) {
      roundRectPath(ctx, first.x, first.y, first.w, first.h, 3);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([]);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = `700 7.0px ${c.font.face}`;
      ctx.fillText(first.text, first.x + first.w / 2, first.y + first.h - 2.6);
      ctx.restore();
      return;
    }
    const r = n._rect;
    if (n._formTrayY) {
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.6;
      ctx.globalAlpha *= 0.6;
      ctx.beginPath();
      ctx.moveTo(r.x + 7, n._formTrayY - 2.5);
      ctx.lineTo(r.x + r.w - 6, n._formTrayY - 2.5);
      ctx.stroke();
      ctx.restore();
    }
    for (const pill of n._formPills) {
      const col = formToneColor(c, pill.tone);
      roundRectPath(ctx, pill.x, pill.y, pill.w, pill.h, 3);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 0.75;
      ctx.setLineDash(pill.dashed ? [2.5, 1.8] : []);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = c.pen;
      ctx.font = `500 7.3px ${c.font.face}`;
      ctx.fillText(pill.text, pill.x + pill.w / 2, pill.y + pill.h - 3.2);
    }
    ctx.restore();
  }

  function drawGenerationAxis(ctx, c, axisRuler, hasLS) {
    if (!axisRuler || !axisRuler.layers?.length) return;
    const focusCol = c.ink ? c.pen : c.accent || c.trim;
    ctx.save();
    // Alternating generation tint bands across the plot
    for (let i = 0; i < axisRuler.layers.length; i++) {
      const l = axisRuler.layers[i];
      const lh = Math.max(20, l.yBottom - l.yTop);
      if (l.isFocus) {
        roundRectPath(ctx, 152, l.yTop, 1222, lh, 4);
        ctx.fillStyle = focusCol;
        ctx.globalAlpha = c.dark ? 0.12 : 0.07;
        ctx.fill();
        roundRectPath(ctx, 152, l.yTop, 3, lh, 1.5);
        ctx.globalAlpha = 0.78;
        ctx.fill();
      } else {
        roundRectPath(ctx, 152, l.yTop, 1222, lh, 4);
        ctx.fillStyle = i % 2 ? c.bandAlt : c.band;
        ctx.globalAlpha = c.dark ? 0.28 : 0.22;
        ctx.fill();
      }
    }
    // Left ruler plaque & vertical spine
    ctx.globalAlpha = c.dark ? 0.55 : 0.62;
    roundRectPath(ctx, axisRuler.x, axisRuler.y, axisRuler.w, axisRuler.h, 5);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(axisRuler.spineX, axisRuler.y + 8);
    ctx.lineTo(axisRuler.spineX, axisRuler.y + axisRuler.h - 8);
    ctx.strokeStyle = c.trim;
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.75;
    ctx.stroke();

    for (const l of axisRuler.layers) {
      const col = l.isFocus ? focusCol : c.trim;
      const y0 = clamp(l.yTop + 4, axisRuler.y + 6, axisRuler.y + axisRuler.h - 6);
      const y1 = clamp(l.yBottom - 4, axisRuler.y + 6, axisRuler.y + axisRuler.h - 6);
      const ym = clamp(l.yMid, axisRuler.y + 18, axisRuler.y + axisRuler.h - 18);

      ctx.beginPath();
      ctx.moveTo(axisRuler.spineX - 5, y0);
      ctx.lineTo(axisRuler.spineX, y0);
      ctx.lineTo(axisRuler.spineX, y1);
      ctx.lineTo(axisRuler.spineX - 5, y1);
      ctx.strokeStyle = col;
      ctx.lineWidth = l.isFocus ? 1.4 : 0.9;
      ctx.globalAlpha = 0.75;
      ctx.stroke();

      ctx.globalAlpha = 1;
      if (l.isFocus) {
        ctx.beginPath();
        ctx.arc(axisRuler.spineX, ym, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = focusCol;
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(axisRuler.spineX, ym, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = focusCol;
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(axisRuler.spineX, ym, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = c.card;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      ctx.textAlign = "right";
      ctx.font = `700 8.2px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0.8px";
      ctx.fillStyle = col;
      ctx.globalAlpha = 1;
      ctx.fillText(l.tag, axisRuler.spineX - 11, ym - 3);

      ctx.font = `italic ${c.font.weight} 7.8px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.fillStyle = c.pen;
      ctx.globalAlpha = 0.88;
      ctx.fillText(l.label, axisRuler.spineX - 11, ym + 7.5);

      ctx.font = `${c.font.weight} 7.0px ${c.font.face}`;
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.75;
      ctx.fillText(`${l.count} fig.`, axisRuler.spineX - 11, ym + 16.5);
    }

    if (axisRuler.hasParadoxLoops || axisRuler.rankConsistent === false) {
      const loopCol = c.ink ? c.pen : c.loop || c.accent;
      const by = axisRuler.y + axisRuler.h - 24;
      const bw = axisRuler.w - 18;
      const note = axisRuler.hasParadoxLoops ? "∞ Paradox return" : "Rank inconsistent";
      ctx.globalAlpha = 1;
      roundRectPath(ctx, axisRuler.x + 8, by, bw, 17, 3);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = loopCol;
      ctx.lineWidth = 0.85;
      ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = "center";
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.font = `700 7.4px ${c.font.face}`;
      ctx.fillStyle = loopCol;
      ctx.fillText(note, axisRuler.x + 8 + bw / 2, by + 11.4);
    }
    ctx.restore();
  }

  function drawEraAxisRail(ctx, c, eraRail, hasLS, hlStopIndex = -1) {
    if (!eraRail || !eraRail.stops?.length) return;
    const activeCol = c.ink ? c.pen : c.accent || c.trim;
    ctx.save();
    roundRectPath(ctx, eraRail.x, eraRail.y, eraRail.w, eraRail.h, 4);
    ctx.fillStyle = c.card;
    ctx.globalAlpha = 0.94;
    ctx.fill();
    ctx.strokeStyle = c.trim;
    ctx.lineWidth = 0.85;
    ctx.globalAlpha = 0.7;
    ctx.stroke();

    // Track spine
    ctx.beginPath();
    ctx.moveTo(eraRail.trackX0, eraRail.trackY);
    ctx.lineTo(eraRail.trackX1, eraRail.trackY);
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.8;
    ctx.stroke();

    const activeStop = eraRail.stops[eraRail.activeIndex];
    if (activeStop && eraRail.eraMode !== "cohort" && activeStop.x > eraRail.trackX0) {
      ctx.beginPath();
      ctx.moveTo(eraRail.trackX0, eraRail.trackY);
      ctx.lineTo(activeStop.x, eraRail.trackY);
      ctx.strokeStyle = activeCol;
      ctx.lineWidth = 2.1;
      ctx.globalAlpha = 0.82;
      ctx.stroke();
    }

    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    for (const s of eraRail.stops) {
      const isHover = s.index === hlStopIndex;
      if (s.active || isHover) {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, isHover && !s.active ? 7.2 : 6.4, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
        ctx.strokeStyle = isHover ? (c.dark ? "#ffca64" : "#d98218") : activeCol;
        ctx.lineWidth = isHover ? 1.8 : 1.25;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = s.active ? activeCol : (c.dark ? "#ffca64" : "#d98218");
        ctx.fill();
      } else if (s.past) {
        ctx.globalAlpha = 0.82;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = c.trim;
        ctx.fill();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } else {
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 3.0, 0, Math.PI * 2);
        ctx.fillStyle = c.card;
        ctx.fill();
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      let fs = 7.4;
      while (fs > 6.3 && (genealogyMod.estWidth ? genealogyMod.estWidth(s.shortLabel, fs, s.active ? 1.05 : 1) : s.shortLabel.length * fs * 0.55) > s.w) {
        fs = Math.round((fs - 0.25) * 100) / 100;
      }
      ctx.font = `${s.active ? 700 : 500} ${fs}px ${c.font.face}`;
      ctx.fillStyle = s.active ? c.pen : c.trim;
      ctx.globalAlpha = s.active ? 1 : 0.85;
      ctx.fillText(s.shortLabel, s.x, eraRail.y + eraRail.h - 5.2);
    }

    // Right-aligned telemetry chip
    const tx = eraRail.x + eraRail.w - eraRail.telemetryW - 7;
    const ty = eraRail.y + 8;
    ctx.globalAlpha = 1;
    roundRectPath(ctx, tx, ty, eraRail.telemetryW, 20, 3);
    ctx.fillStyle = c.paper;
    ctx.fill();
    ctx.strokeStyle = activeCol;
    ctx.lineWidth = 0.75;
    ctx.globalAlpha = 0.65;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.font = `600 7.5px ${c.font.face}`;
    ctx.fillStyle = c.pen;
    ctx.fillText(eraRail.telemetryText, tx + eraRail.telemetryW / 2, ty + 12.6);
    ctx.restore();
  }

  function drawPortalAnchor(ctx, c, p, hasLS, boost = 0) {
    const col = genealogyMod.edgeColor(c, p.kind);
    const meta = genealogyMod.EDGE_META[p.kind] || genealogyMod.EDGE_META.parent;
    const glyph = p.certainty === "false-belief" ? "×" : meta.glyph || (p.direction === "union" ? "=" : "→");

    ctx.save();
    if (p.pathGeom?.d) {
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 3.6 + boost * 1.6;
      ctx.globalAlpha = boost ? 0.9 : 0.72;
      ctx.setLineDash([]);
      strokePathOrPts(ctx, p.pathGeom.d, p.pathGeom.pts);

      ctx.strokeStyle = col;
      ctx.lineWidth = 1.35 + boost * 0.75;
      ctx.globalAlpha = boost ? 1 : 0.88;
      ctx.setLineDash([4.5, 2.5]);
      strokePathOrPts(ctx, p.pathGeom.d, p.pathGeom.pts);
      ctx.setLineDash([]);

      if (p.pathGeom.mid && p.pathGeom.pts?.length >= 2) {
        const p0 = p.pathGeom.pts[0], p1 = p.pathGeom.pts[p.pathGeom.pts.length - 1];
        if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 34) {
          ctx.globalAlpha = 0.88;
          ctx.beginPath();
          ctx.arc(p.pathGeom.mid[0], p.pathGeom.mid[1], 7.4 + boost * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.beginPath();
          ctx.arc(p.pathGeom.mid[0], p.pathGeom.mid[1], 6.4 + boost * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = c.card;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.1 + boost * 0.4;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = `700 8.4px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(glyph, p.pathGeom.mid[0], p.pathGeom.mid[1] + 2.8);
        }
      }
    }

    roundRectPath(ctx, p.x, p.y, p.w, p.h, 5);
    ctx.fillStyle = c.card;
    ctx.globalAlpha = 0.96;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = boost ? (c.dark ? "#ffca64" : "#d98218") : col;
    ctx.lineWidth = 1.2 + boost * 1.1;
    ctx.setLineDash(p.certainty !== "canonical" && !boost ? [3.5, 2] : []);
    ctx.stroke();
    ctx.setLineDash([]);

    const tabX = p.side === "right" ? p.x + p.w - 4 : p.x + 1;
    roundRectPath(ctx, tabX, p.y + 1, 3, p.h - 2, 1.2);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.globalAlpha = 1;

    const arrowPrefix = p.side === "left" ? "← " : p.side === "top" ? "↑ " : p.side === "bottom" ? "↓ " : "";
    const arrowSuffix = p.side === "right" ? " →" : "";
    const line1 = `${arrowPrefix}${p.targetName}${arrowSuffix}`;
    let fs1 = 8.1;
    while (fs1 > 6.8 && (genealogyMod.estWidth ? genealogyMod.estWidth(line1, fs1, 1.04) : line1.length * fs1 * 0.56) > p.w - 14) {
      fs1 = Math.round((fs1 - 0.25) * 100) / 100;
    }
    const y1 = p.targetBandTitle ? p.y + 11.2 : p.cy + 2.8;
    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.font = `600 ${fs1}px ${c.font.face}`;
    ctx.fillStyle = c.pen;
    ctx.fillText(line1, p.cx, y1);

    if (p.targetBandTitle) {
      let fs2 = 6.9;
      while (fs2 > 6.0 && (genealogyMod.estWidth ? genealogyMod.estWidth(p.targetBandTitle, fs2) : p.targetBandTitle.length * fs2 * 0.54) > p.w - 14) {
        fs2 = Math.round((fs2 - 0.25) * 100) / 100;
      }
      ctx.font = `italic ${c.font.weight} ${fs2}px ${c.font.face}`;
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.9;
      ctx.fillText(p.targetBandTitle, p.cx, p.y + p.h - 4.2);
    }
    ctx.restore();
  }

  function drawPortalAnchors(ctx, c, portals, hasLS) {
    if (!portals || !portals.length) return;
    for (const p of portals) drawPortalAnchor(ctx, c, p, hasLS, 0);
  }

  function drawCard(ctx, c, n, hasLS, focusMode = 0) {
    if (n._hidden && !focusMode) return;
    const r = n._rect;
    const accent = !c.ink && n._houseObj?.color
      ? n._houseObj.color
      : n.kind === "god"
        ? c.divine
        : n.kind === "paradox"
          ? c.loop
          : n.kind === "composite"
            ? c.special
            : c.trim;
    const isErased = n.status === "erased";
    const isUncertain = n.status === "inferred" || n.status === "disputed";
    const dashedFuture = n._eraState === "future" || n._dissolved;
    const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
    const sw = n.major ? 1.55 : 1.05;
    const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

    ctx.save();
    if (!focusMode) {
      const cardOp = n._opacity !== undefined ? n._opacity : isErased ? 0.68 : 1;
      if (cardOp < 1) ctx.globalAlpha = cardOp;
    }
    if (!c.ink) {
      ctx.save();
      roundRectPath(ctx, r.x + 1.4, r.y + 1.8, r.w, r.h, rx);
      ctx.fillStyle = c.fade;
      ctx.globalAlpha *= c.dark ? 0.35 : 0.12;
      ctx.fill();
      ctx.restore();
    }
    if (n._isFocus) {
      ctx.save();
      const focusCol = c.ink ? c.pen : c.accent || c.trim;
      roundRectPath(ctx, r.x - 3.4, r.y - 3.4, r.w + 6.8, r.h + 6.8, rx + 2.5);
      ctx.strokeStyle = focusCol;
      ctx.lineWidth = 2;
      ctx.globalAlpha *= 0.92;
      ctx.stroke();
      ctx.restore();
    } else if (n._eraState === "active") {
      ctx.save();
      roundRectPath(ctx, r.x - 2.2, r.y - 2.2, r.w + 4.4, r.h + 4.4, rx + 1.8);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.35;
      ctx.globalAlpha *= 0.76;
      ctx.stroke();
      ctx.restore();
    }

    const paint = genealogyMod.cardPaint(c, n, accent);
    roundRectPath(ctx, r.x, r.y, r.w, r.h, rx);
    ctx.fillStyle = paint.face;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = sw;
    ctx.setLineDash(isErased || dashedFuture ? [4, 2.5] : isUncertain ? [2.5, 2] : []);
    ctx.stroke();
    ctx.setLineDash([]);

    if (n.kind === "god" || n.kind === "paradox" || n.kind === "clone") {
      ctx.save();
      roundRectPath(ctx, r.x - 2.2, r.y - 2.2, r.w + 4.4, r.h + 4.4, rx + 1.5);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.75;
      ctx.globalAlpha *= 0.75;
      if (n.kind === "clone") ctx.setLineDash([3, 2]);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    roundRectPath(ctx, r.x + 1, r.y + 1, 3.8, r.h - 2, 1.5);
    ctx.fillStyle = accent;
    ctx.globalAlpha *= c.ink ? 0.7 : 0.9;
    ctx.fill();
    if (n.kind === "composite") {
      roundRectPath(ctx, r.x + r.w - 4.8, r.y + 1, 3.8, r.h - 2, 1.5);
      ctx.fillStyle = c.ink ? c.pen : c.water;
      ctx.fill();
    }
    ctx.restore();

    const badgeGlyph =
      n.kind === "god"
        ? "✶"
        : n.kind === "composite"
          ? "⊕"
          : n.kind === "clone"
            ? "◎"
            : n.kind === "paradox"
              ? "∞"
              : n.kind === "ai"
                ? "◈"
                : isUncertain
                  ? "?"
                  : isErased
                    ? "◌"
                    : "";
    if (badgeGlyph) {
      ctx.save();
      ctx.globalAlpha *= 0.94;
      ctx.font = `700 9.2px ${c.font.face}`;
      ctx.textAlign = "center";
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.fillStyle = accent;
      ctx.fillText(badgeGlyph, r.x + r.w - 9, r.y + 10.5);
      ctx.restore();
    }

    const nameY = r.nameY ?? (r.sub ? r.y + (n.major ? 14.8 : 13.8) : r.cy + 3.6);
    const subY = r.subY ?? (r.y + r.h - 5.6);
    const nameSize = r.nameSize || (n.major ? 10.4 : 9.5);
    const subSize = r.subSize || 8.8;
    const subCol = paint.sub;
    ctx.font = `${n.major ? 700 : 600} ${nameSize}px ${c.font.face}`;
    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.fillStyle = paint.text;
    ctx.fillText(r.displayName || n.name, r.cx + 1.5, nameY);
    if (r.sub) {
      ctx.save();
      ctx.font = `italic ${c.font.weight} ${subSize}px ${c.font.face}`;
      ctx.fillStyle = subCol;
      ctx.globalAlpha *= 0.96;
      ctx.fillText(r.sub, r.cx + 1.5, subY);
      ctx.restore();
    }
    if (n._formPills?.length) {
      drawCardFormTray(ctx, c, n, accent, hasLS);
    }
    ctx.restore();
  }

  function drawUnion(ctx, c, u, hasLS, { showLabel = false, boost = 0 } = {}) {
    if (u._hidden && !boost) return;
    const col = genealogyMod.unionColor(c, u.kind, u.color);
    const baseOp = boost
      ? 1
      : u.certainty === "false-belief"
        ? 0.45
        : u.certainty === "disputed"
          ? 0.65
          : u.certainty === "inferred"
            ? 0.76
            : 0.92;
    const uScale = !boost && u._opacity !== undefined ? u._opacity : 1;
    const op = baseOp * uScale;
    const dashed = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical";
    ctx.save();
    for (const seg of u.partnerSegs) {
      if (boost || u.bridge) {
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = u.bridge ? (u.weight ?? 2.6) + 3 : 5.2;
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([]);
        strokePathOrPts(ctx, seg.d, seg.pts);
      }
      if (u.kind === "marriage" && u.certainty === "canonical") {
        ctx.strokeStyle = col;
        ctx.lineWidth = (u.weight ?? 2.6) + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash([]);
        strokePathOrPts(ctx, seg.d, seg.pts);
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 0.95 * uScale;
        strokePathOrPts(ctx, seg.d, seg.pts);
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = (u.weight ?? 1.6) + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash(dashed ? [4.5, 2.5] : []);
        strokePathOrPts(ctx, seg.d, seg.pts);
      }
    }
    if (u.childDropD) {
      const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
      const dropP2 = getPath2D(u.childDropD);
      if (dropP2) {
        if (boost) {
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 4.4;
          ctx.globalAlpha = 0.85;
          ctx.setLineDash([]);
          ctx.stroke(dropP2);
        }
        ctx.strokeStyle = dropCol;
        ctx.lineWidth = 1.45 + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash(u.certainty === "canonical" && u.kind !== "secret" ? [] : [5, 3]);
        ctx.stroke(dropP2);
      } else if (u.childSegs.length) {
        ctx.strokeStyle = dropCol;
        ctx.lineWidth = 1.45 + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash(u.certainty === "canonical" && u.kind !== "secret" ? [] : [5, 3]);
        for (const cs of u.childSegs) strokePathOrPts(ctx, "", cs.pts);
      }
      ctx.setLineDash([]);
      ctx.globalAlpha = op;
      for (const cs of u.childSegs) {
        drawArrow(ctx, cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4 + boost * 0.8);
      }
    }
    const [ux, uy] = u.at;
    const gCh = u.certainty === "false-belief" ? "×" : genealogyMod.UNION_GLYPH[u.kind] || "=";
    ctx.globalAlpha = 0.86 * uScale;
    ctx.beginPath();
    ctx.arc(ux, uy, 8.9 + boost * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = c.paper;
    ctx.fill();
    ctx.globalAlpha = op;
    ctx.beginPath();
    ctx.arc(ux, uy, 7.6 + boost * 0.6, 0, Math.PI * 2);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.35 + boost * 0.4;
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = `700 9.8px ${c.font.face}`;
    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.fillText(gCh, ux, uy + 3.4);
    if (u.label && (showLabel || u.pinLabel)) {
      ctx.font = `italic ${c.font.weight} 7.8px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 2.6;
      ctx.globalAlpha = 0.9 * uScale;
      ctx.strokeText(u.label, ux, uy - 10.5);
      ctx.fillStyle = col;
      ctx.fillText(u.label, ux, uy - 10.5);
    }
    ctx.restore();
  }

  function drawEdge(ctx, c, e, hasLS, { showLabel = false, boost = 0, pen } = {}) {
    if (e._hidden && !boost) return;
    const meta = genealogyMod.EDGE_META[e.kind] || genealogyMod.EDGE_META.parent;
    const col = genealogyMod.edgeColor(c, e.kind);
    const baseOp = boost
      ? 1
      : e.certainty === "false-belief"
        ? 0.48
        : e.certainty === "disputed"
          ? 0.66
          : e.certainty === "inferred"
            ? 0.78
            : 0.92;
    const eScale = !boost && e._opacity !== undefined ? e._opacity : 1;
    const op = baseOp * eScale;
    const dashArr = e.certainty === "disputed" ? [3, 3] : e.dotted ? [1.5, 3] : meta.dash;
    const widthBump = e._paradoxLoop ? 0.35 : 0;
    ctx.save();
    if (boost || e._overlay || e._paradoxLoop || (e.via && e.via.length >= 2)) {
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = meta.width + widthBump + (boost ? 4.4 : 2.6);
      ctx.globalAlpha = (boost ? 0.88 : 0.72) * eScale;
      ctx.setLineDash([]);
      strokePathOrPts(ctx, e.d, e.pts);
    }
    if (e.kind === "bootstrap" || e.kind === "identity") {
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + widthBump + 1.4 + boost * 0.7;
      ctx.globalAlpha = op;
      ctx.setLineDash(dashArr || []);
      strokePathOrPts(ctx, e.d, e.pts);
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.0;
      ctx.globalAlpha = 0.92 * eScale;
      ctx.setLineDash([]);
      strokePathOrPts(ctx, e.d, e.pts);
    } else {
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + widthBump + boost * 0.8;
      ctx.globalAlpha = op;
      ctx.setLineDash(dashArr || []);
      strokePathOrPts(ctx, e.d, e.pts);
    }
    if (pen) {
      ctx.strokeStyle = pen.stroke;
      ctx.lineWidth = pen.sw;
      ctx.globalAlpha = eScale;
      ctx.setLineDash(pen.dash || []);
      strokePathOrPts(ctx, e.d, e.pts);
    }
    ctx.setLineDash([]);
    if (meta.arrow) {
      ctx.globalAlpha = op;
      drawArrow(ctx, e.end, e.angle, col, (e.kind === "bootstrap" || e.kind === "time-loop" ? 5.8 : 4.8) + boost * 0.8);
    }
    const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
    if (glyph) {
      ctx.globalAlpha = 0.86 * eScale;
      ctx.beginPath();
      ctx.arc(e.mid[0], e.mid[1], 8.8 + boost * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.globalAlpha = op;
      ctx.beginPath();
      ctx.arc(e.mid[0], e.mid[1], 7.5 + boost * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = c.card;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.3 + boost * 0.4;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.font = `700 9.6px ${c.font.face}`;
      ctx.textAlign = "center";
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.fillText(glyph, e.mid[0], e.mid[1] + 3.3);
    }
    if (showLabel || e.pinLabel) {
      const lbl = e.label || (e.certainty === "inferred" ? "inferred" : e.certainty === "disputed" ? "disputed" : "");
      if (lbl) {
        const ly = glyph ? e.mid[1] - 10.5 : e.mid[1] - 5;
        ctx.font = `italic ${c.font.weight} 7.8px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.6;
        ctx.globalAlpha = 0.92 * eScale;
        ctx.strokeText(lbl, e.mid[0], ly);
        ctx.fillStyle = col;
        ctx.fillText(lbl, e.mid[0], ly);
      }
    }
    ctx.restore();
  }

  function drawHoverPill(ctx, c, label, ax, ay, col, hasLS, placedBoxes) {
    if (!label) return;
    ctx.save();
    ctx.font = `italic 600 8.2px ${c.font.face}`;
    if (hasLS) ctx.letterSpacing = "0px";
    const tw = ctx.measureText(label).width;
    const pw = Math.ceil(tw + 14);
    const ph = 16;
    let px = Math.max(18, Math.min(1382 - pw, ax - pw / 2));
    let py = Math.max(18, Math.min(930 - ph, ay - ph - 8));
    // Greedy de-collision against already placed hover pills & focused cards
    const overlaps = (x0, y0, x1, y1) => {
      for (const b of placedBoxes) {
        if (x0 < b[2] + 3 && x1 > b[0] - 3 && y0 < b[3] + 3 && y1 > b[1] - 3) return true;
      }
      return false;
    };
    const shifts = [
      [0, 0], [0, 26], [0, -20], [0, 46], [0, -40],
      [pw * 0.55, 0], [-pw * 0.55, 0], [0, 66], [0, -60],
    ];
    for (const [dx, dy] of shifts) {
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
    ctx.fillStyle = c.card;
    ctx.globalAlpha = 0.97;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.15;
    ctx.stroke();
    ctx.fillStyle = c.pen;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(label, px + pw / 2, py + 11.2);
    ctx.restore();
  }

  function drawGenealogyBase(ctx, c, data, geom, view, opts = {}) {
    if (!genealogyMod || !geom) return;
    const disp = opts.displayOpts || null;
    // A standard 3 plate is one display list, so the reader paints the list the page prints.
    if (geom.standard >= 3) {
      AC.drawDiagramScene(ctx, c, genealogyMod.buildPlate(c, data.geography, geom, opts), disp);
      if (c.layers.texture && (!disp || disp.terrain !== false)) blitPlateTexture(ctx, view || [0, 0, world[2], world[3]], c.fade, 0.32, 0.72, 0.16);
      const frame = opts.skipOrnaments ? null : genealogyMod.drawPlateFrame(c, data, { ...opts, geom });
      if (frame) AC.drawDiagramScene(ctx, c, frame, disp);
      return;
    }
    const zoomRatio = opts.zoomRatio ?? 1;
    const skipOrnaments = !!opts.skipOrnaments;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
    const forceOnto = geom._dynamic?.edgeLens === "ontological";
    const showOverlays = showEdges && (forceOnto || !disp || disp.genealogyOverlays !== false);
    const showEdgeLabels = !!(disp && disp.edgeLabels === true);
    const showNodes = c.layers.nodes && (!disp || disp.settlements !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);
    const showOrnaments = !skipOrnaments && (!disp || (disp.ornament !== false && disp.ornaments !== false));
    const hasLS = "letterSpacing" in ctx;
    const dyn = geom._dynamic && !geom._dynamic.isCanonical ? geom._dynamic : null;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = c.paper;
    ctx.fillRect(0, 0, world[2], world[3]);

    // 1. Subtle drafting grid
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.4;
      ctx.globalAlpha = c.dark ? 0.15 : 0.13;
      ctx.beginPath();
      for (let x = 70; x < world[2]; x += 70) {
        ctx.moveTo(x, 14);
        ctx.lineTo(x, world[3] - 14);
      }
      for (let y = 60; y < world[3]; y += 60) {
        ctx.moveTo(14, y);
        ctx.lineTo(world[2] - 14, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 1.5 Dynamic Left-Edge Generation Axis Ruler (mode === "cone")
    if (geom.axisRuler) {
      drawGenerationAxis(ctx, c, geom.axisRuler, hasLS);
    }

    // 2. Spatial Panel / House / World Zones
    if (showBands && geom.bands.length) {
      for (let i = 0; i < geom.bands.length; i++) {
        const b = geom.bands[i];
        const w = b.right - b.left, h = b.bottom - b.top;
        const fill = b.tint || (i % 2 ? c.bandAlt : c.band);
        const op = b.tint ? (c.dark ? 0.14 : 0.12) : c.ink ? 0.32 : c.dark ? 0.52 : 0.40;
        const accentCol = b.tint && !c.ink ? b.tint : c.trim;
        ctx.save();
        roundRectPath(ctx, b.left, b.top, w, h, 6);
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fill();
        roundRectPath(ctx, b.left, b.top, w, 2.6, 1.3);
        ctx.fillStyle = accentCol;
        ctx.globalAlpha = c.ink ? 0.65 : 0.8;
        ctx.fill();
        roundRectPath(ctx, b.left, b.top, w, h, 6);
        ctx.strokeStyle = b.tint || c.grid;
        ctx.lineWidth = b.kind === "world" ? 1.05 : 0.75;
        ctx.globalAlpha = c.dark ? 0.48 : 0.42;
        if (b.kind === "program") ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        const lblUpper = b.label.toUpperCase();
        const estW = genealogyMod.estWidth ? genealogyMod.estWidth(lblUpper, 9.0) + lblUpper.length * 1.1 : lblUpper.length * 6.2;
        const hdrSize = estW > w - 20 ? 7.8 : 9.0;
        const track = hdrSize > 8.2 ? 1.2 : 0.7;
        ctx.font = `${c.font.weight} ${hdrSize}px ${c.font.face}`;
        ctx.textAlign = "left";
        if (hasLS) ctx.letterSpacing = `${track}px`;
        ctx.fillStyle = accentCol;
        ctx.globalAlpha = 0.94;
        ctx.fillText(lblUpper, b.left + 10, b.top + 16);
        ctx.restore();
      }
    }

    const art = showAnns && genealogyMod.vignettes(c, data.geography, geom);
    if (art) AC.drawDiagramScene(ctx, c, art, disp);

    // 2.5 Identity Capsules
    if (showOverlays && geom.capsules?.length) {
      const capCol = c.ink ? c.pen : c.special || c.accent;
      for (const cap of geom.capsules) {
        ctx.save();
        roundRectPath(ctx, cap.x, cap.y, cap.w, cap.h, 8);
        ctx.fillStyle = capCol;
        ctx.globalAlpha = c.ink ? 0.06 : c.dark ? 0.14 : 0.09;
        ctx.fill();
        ctx.strokeStyle = capCol;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.55;
        ctx.setLineDash([4, 2.5]);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Unions & pedigree drop trees
    if (showUnions && geom.unions.length) {
      for (const u of geom.unions) {
        drawUnion(ctx, c, u, hasLS, { showLabel: showEdgeLabels, boost: 0 });
      }
    }

    // 4. Typed Genealogy Edges (structural first, overlays on top)
    if (showEdges && geom.edges.length) {
      const pens = genealogyMod.edgePens(c, data.geography, opts);
      const ordered = [...geom.edges].sort((a, b) => (a._overlay ? 1 : 0) - (b._overlay ? 1 : 0));
      for (const e of ordered) {
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        if (e._overlay && !showOverlays) continue;
        drawEdge(ctx, c, e, hasLS, { showLabel: showEdgeLabels, pen: pens?.get(e.id) });
      }
    }

    // 4.5 External Portal Pills (mode === "panel")
    if (geom.portals?.length) {
      drawPortalAnchors(ctx, c, geom.portals, hasLS);
    }

    // 5. Person / God / Composite / Clone / Paradox Cards
    if (showNodes && geom.nodes.length) {
      for (const n of geom.nodes) {
        if ((n.minZoom ?? 1) > zoomRatio) continue;
        drawCard(ctx, c, n, hasLS, 0);
      }
    }

    // 6. Annotations
    if (showAnns && geom.annotations.length) {
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        ctx.save();
        roundRectPath(ctx, ax, ay, a.width, a.h, 4);
        ctx.fillStyle = c.card;
        ctx.globalAlpha = 0.92;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col;
        ctx.lineWidth = 0.95;
        if (a.kind === "paradox") ctx.setLineDash([4, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "left";
        let ty = ay + 12;
        if (a.title) {
          ctx.font = `${c.font.weight} 7.8px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0.8px";
          ctx.fillStyle = col;
          ctx.fillText(a.title.toUpperCase(), ax + 8, ty);
          ty += 11;
        }
        ctx.font = `italic ${c.font.weight} 7.8px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillStyle = c.pen;
        ctx.globalAlpha = 0.88;
        for (const line of a.lines) {
          ctx.fillText(line, ax + 8, ty);
          ty += 10.5;
        }
        ctx.restore();
      }
    }

    // 6.5 Top-Right Horizontal Era Axis Rail (mode === "era")
    if (geom.eraRail) {
      drawEraAxisRail(ctx, c, geom.eraRail, hasLS, -1);
    }

    // 7. Paper grain texture
    if (c.layers.texture && (!disp || disp.terrain !== false) && blitTextureLayer) {
      blitTextureLayer(ctx, view || world, c.fade, 0.32, 0.16);
    }

    // 8. Panel separators
    if (data?.geography?.panels && drawPanelSeparators) {
      drawPanelSeparators(ctx, c, data.geography.panels);
    }

    // 9. Ornaments (frame, cartouche, house legend bar)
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
      const cartouche = data?.geography?.cartouche || geom.cartouche;
      if (c.layers.cartouche && cartouche) {
        const [cx, cy] = cartouche;
        const title = data?.name || "Genealogy";
        const rawSub = (data?.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
        const baseSub =
          rawSub.toLowerCase() === String(title || "").toLowerCase()
            ? data?.author
              ? `${data.author} · Lineage & Pedigree`
              : "Lineage & Pedigree"
            : rawSub;
        const sub = dyn?.subtitleOverride || data?.geography?.subtitle || baseSub;
        ctx.save();
        ctx.font = `700 14.2px ${c.font.face}`;
        const tw = ctx.measureText(title).width;
        ctx.font = `${c.font.weight} 8.0px ${c.font.face}`;
        const sw = ctx.measureText(sub.toUpperCase()).width + sub.length * 1.4;
        const boxW = Math.min(540, Math.max(210, Math.max(tw, sw) + 38));
        const boxH = 44;
        const x = cx - boxW / 2, y = cy - boxH / 2;
        roundRectPath(ctx, x, y, boxW, boxH, 4);
        ctx.fillStyle = c.card;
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
        ctx.fillText(title, cx, y + 20);
        ctx.font = `${c.font.weight} 8.0px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.35px";
        ctx.fillStyle = c.trim;
        ctx.fillText(sub.toUpperCase(), cx, y + 34.5);
        ctx.restore();
      }
      const houses = geom.houses || [];
      if (c.layers.frame) {
        ctx.save();
        ctx.font = `${c.font.weight} 7.9px ${c.font.face}`;
        ctx.textAlign = "left";
        if (hasLS) ctx.letterSpacing = "0px";
        let houseEnd = 24;
        const y = 937;
        for (const h of houses) {
          const w = Math.round(genealogyMod.estWidth ? genealogyMod.estWidth(h.name, 7.9) + 21 : ctx.measureText(h.name).width + 21);
          if (houseEnd + w > 1376) break;
          const col = !c.ink && h.color ? h.color : c.trim;
          roundRectPath(ctx, houseEnd, y - 11, w, 15, 3);
          ctx.fillStyle = c.card;
          ctx.globalAlpha = 0.94;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.65;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(houseEnd + 7.5, y - 3.5, 3.1, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.fillStyle = c.pen;
          ctx.fillText(h.name, houseEnd + 14.5, y - 0.8);
          houseEnd += w + 5.5;
        }
        const keySource = dyn ? geom : data?.geography || geom;
        const keyItems = genealogyMod.activeLegendItems
          ? genealogyMod.activeLegendItems(c, keySource, { displayOpts: disp })
          : [];
        if (keyItems.length) {
          const minKeyX = houses.length ? houseEnd + 10 : 24;
          const fitted = [];
          let totalW = 0;
          for (const it of keyItems) {
            const pw = Math.round((genealogyMod.estWidth ? genealogyMod.estWidth(it.label, 7.7) : ctx.measureText(it.label).width) + 23);
            const nextW = totalW + (fitted.length ? 4.5 : 0) + pw;
            if (1376 - nextW < minKeyX) break;
            fitted.push({ ...it, w: pw });
            totalW = nextW;
          }
          let kx = Math.round(1376 - totalW);
          for (const it of fitted) {
            roundRectPath(ctx, kx, y - 11, it.w, 15, 3);
            ctx.fillStyle = c.card;
            ctx.globalAlpha = 0.94;
            ctx.fill();
            ctx.strokeStyle = it.color;
            ctx.globalAlpha = 0.55;
            ctx.lineWidth = 0.7;
            ctx.stroke();
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(kx + 8.5, y - 3.5, 5.1, 0, Math.PI * 2);
            ctx.fillStyle = c.paper;
            ctx.fill();
            ctx.strokeStyle = it.color;
            ctx.lineWidth = 0.95;
            ctx.stroke();
            ctx.fillStyle = it.color;
            ctx.font = `700 7.3px ${c.font.face}`;
            ctx.textAlign = "center";
            ctx.fillText(it.glyph, kx + 8.5, y - 1.1);
            ctx.fillStyle = c.pen;
            ctx.font = `${c.font.weight} 7.7px ${c.font.face}`;
            ctx.textAlign = "left";
            ctx.fillText(it.label, kx + 16.5, y - 0.8);
            kx += it.w + 4.5;
          }
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // O(1) 18%-contrast dimming veil + crisp full-opacity subgraph & unwrapped caption pills on hoverCanvas!
  function drawGenealogyHover(ctx, c, hit, unit, opts = {}) {
    const geom = hit?.geom;
    if (!geom) return;
    const disp = opts.displayOpts || null;
    if (geom.standard >= 3 && hit.kind !== "gerastop" && hit.kind !== "gportal") {
      AC.drawDiagramScene(ctx, c, genealogyMod.buildPlateFocus(c, hit, unit, opts), disp);
      return;
    }
    const forceOnto = geom._dynamic?.edgeLens === "ontological";
    const showOverlays = forceOnto || !disp || disp.genealogyOverlays !== false;
    const hasLS = "letterSpacing" in ctx;
    const hlCol = c.dark ? "#ffca64" : "#d98218";

    // Dynamic lightweight hover handlers for Era Rail stops, Portal Pills, and Band Headers
    if (hit.kind === "gerastop" && hit.stop && geom.eraRail) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.textBaseline = "alphabetic";
      drawEraAxisRail(ctx, c, geom.eraRail, hasLS, hit.stop.index);
      drawHoverPill(
        ctx,
        c,
        `${hit.stop.label} · ${hit.stop.count} figures`,
        hit.stop.x,
        geom.eraRail.y + geom.eraRail.h + 26,
        hlCol,
        hasLS,
        [],
      );
      ctx.restore();
      return;
    }

    if (hit.kind === "gbandhdr" && hit.band) {
      const b = hit.band;
      const bw = b.right - b.left;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.textBaseline = "alphabetic";
      roundRectPath(ctx, b.left, b.top, bw, 24, 5);
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.0 * unit;
      ctx.stroke();
      drawHoverPill(ctx, c, `Open panel · ${b.label}`, b.left + Math.min(180, bw / 2), b.top + 38, hlCol, hasLS, []);
      ctx.restore();
      return;
    }

    if (hit.kind === "gportal" && hit.portal) {
      const p = hit.portal;
      const anchorNode = geom.nodeById?.get(p.fromNodeId);
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = c.paper;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(12, 12, 1376, 936);
      ctx.globalAlpha = 1;
      drawPortalAnchor(ctx, c, p, hasLS, 1);
      const placedBoxes = [[p.x - 2, p.y - 2, p.x + p.w + 2, p.y + p.h + 2]];
      if (anchorNode && !anchorNode._hidden) {
        drawCard(ctx, c, anchorNode, hasLS, 1);
        const rr = anchorNode._rect;
        placedBoxes.push([rr.x - 2, rr.y - 2, rr.x + rr.w + 2, rr.y + rr.h + 2]);
        roundRectPath(ctx, rr.x - 2.5, rr.y - 2.5, rr.w + 5, rr.h + 5, 6);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.8 * unit;
        ctx.stroke();
      }
      const tip = p.targetBandTitle ? `Jump to ${p.targetBandTitle} · ${p.targetName}` : `Focus ${p.targetName}`;
      drawHoverPill(ctx, c, tip, p.cx, p.y - 4, hlCol, hasLS, placedBoxes);
      ctx.restore();
      return;
    }

    const focusNodes = new Set();
    const focusUnions = new Set();
    const focusEdges = new Set();
    let primaryNode = null;

    if (hit.kind === "gnode" && hit.node) {
      if (hit.node._hidden) return;
      primaryNode = hit.node;
      focusNodes.add(primaryNode);
      const adj = geom.adjById?.get(primaryNode.id);
      if (adj) {
        if (showOverlays) {
          for (const peer of adj.capsulePeers || []) if (!peer._hidden) focusNodes.add(peer);
        }
        for (const u of adj.unions) {
          if (u._hidden) continue;
          focusUnions.add(u);
          for (const pn of u.partnerNodes) if (!pn._hidden) focusNodes.add(pn);
          for (const cn of u.childNodes) if (!cn._hidden) focusNodes.add(cn);
        }
        for (const e of adj.edges) {
          if (e._hidden) continue;
          if (e._overlay && !showOverlays) continue;
          focusEdges.add(e);
          if (!e.fromNode._hidden) focusNodes.add(e.fromNode);
          if (!e.toNode._hidden) focusNodes.add(e.toNode);
        }
      }
    } else if (hit.kind === "gedge" && hit.edge) {
      const e = hit.edge;
      if (e._hidden || (e._overlay && !showOverlays)) return;
      focusEdges.add(e);
      if (!e.fromNode._hidden) focusNodes.add(e.fromNode);
      if (!e.toNode._hidden) focusNodes.add(e.toNode);
    } else if (hit.kind === "gunion" && hit.union) {
      const u = hit.union;
      if (u._hidden) return;
      focusUnions.add(u);
      for (const pn of u.partnerNodes) if (!pn._hidden) focusNodes.add(pn);
      for (const cn of u.childNodes) if (!cn._hidden) focusNodes.add(cn);
    } else {
      return;
    }

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";

    // 1. Matte paper veil at 0.82 alpha → dims all unrelated elements to exact 18% contrast in O(1)!
    ctx.fillStyle = c.paper;
    ctx.globalAlpha = 0.82;
    ctx.fillRect(12, 12, 1376, 936);
    ctx.globalAlpha = 1;

    // 2. Re-render focused unions & edges at crisp 1.0 opacity with boost
    for (const u of focusUnions) {
      drawUnion(ctx, c, u, hasLS, { showLabel: false, boost: 1 });
    }
    for (const e of focusEdges) {
      drawEdge(ctx, c, e, hasLS, { showLabel: false, boost: 1 });
    }

    // 3. Re-render focused cards at full 1.0 opacity
    const placedBoxes = [];
    for (const rn of focusNodes) {
      drawCard(ctx, c, rn, hasLS, rn === primaryNode ? 2 : 1);
      const rr = rn._rect;
      placedBoxes.push([rr.x - 2, rr.y - 2, rr.x + rr.w + 2, rr.y + rr.h + 2]);
      if (rn !== primaryNode) {
        roundRectPath(ctx, rr.x - 2, rr.y - 2, rr.w + 4, rr.h + 4, 6);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 1.6 * unit;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
    if (primaryNode) {
      const r = primaryNode._rect;
      roundRectPath(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 7);
      ctx.strokeStyle = c.dark ? c.paper : "#ffffff";
      ctx.lineWidth = 4.2 * unit;
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 2.4 * unit;
      ctx.globalAlpha = 1;
      ctx.stroke();

      // Fan out active era form or fixed-plate compact forms[] ribbon below focused card (de-collided!)
      if (primaryNode._activeForm) {
        const af = primaryNode._activeForm;
        drawHoverPill(
          ctx,
          c,
          `Active in ${af.eraLabel}: ${af.name} (${af.kind})`,
          r.cx,
          r.y + r.h + 24,
          c.special || c.accent || hlCol,
          hasLS,
          placedBoxes,
        );
      }
      if (primaryNode._formPills?.[0]?.compact && primaryNode._formItems?.length) {
        const col = c.special || c.trim;
        const maxRibbon = Math.min(4, primaryNode._formItems.length);
        for (let fi = 0; fi < maxRibbon; fi++) {
          const fm = primaryNode._formItems[fi];
          const lbl = `${fm.glyph ? fm.glyph + " " : ""}${fm.name} (${fm.kind})`;
          drawHoverPill(ctx, c, lbl, r.cx, r.y + r.h + 24 + fi * 20, col, hasLS, placedBoxes);
        }
      }
    }

    // 4. Keep the pinned captions drawn above. Add pills only for extra information.
    for (const u of focusUnions) {
      const lbl = u.label || (u.certainty && u.certainty !== "canonical" ? `${u.kind} · ${u.certainty}` : "");
      if (lbl && !(u.pinLabel && u.label)) drawHoverPill(ctx, c, lbl, u.at[0], u.at[1], genealogyMod.unionColor(c, u.kind, u.color), hasLS, placedBoxes);
    }
    for (const e of focusEdges) {
      const meta = genealogyMod.EDGE_META[e.kind] || genealogyMod.EDGE_META.parent;
      const parts = [e.label || meta.label];
      if (e.certainty && e.certainty !== "canonical" && !parts[0].toLowerCase().includes(e.certainty)) {
        parts.push(e.certainty);
      }
      if (e.pinLabel && e.label && parts.length === 1) continue;
      drawHoverPill(ctx, c, parts.join(" · "), e.mid[0], e.mid[1], genealogyMod.edgeColor(c, e.kind), hasLS, placedBoxes);
    }

    ctx.restore();
  }

  AC.drawGenealogyBase = drawGenealogyBase;
  AC.drawGenealogyHover = drawGenealogyHover;
})(_AtlasCanvasInternals);
