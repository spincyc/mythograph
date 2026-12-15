// Canvas2D renderer for Genealogy v2 charts (100% parity with atlas/render/genealogy.js + 18%-dimming subgraph spotlight).
((AC) => {
  const { genealogyMod, world, blitTextureLayer, getPath2D, drawPanelSeparators } = AC;

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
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

  function drawCard(ctx, c, n, hasLS, focusMode = 0) {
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
    const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
    const sw = n.major ? 1.55 : 1.05;
    const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

    ctx.save();
    if (isErased && !focusMode) ctx.globalAlpha = 0.68;
    if (!c.ink) {
      ctx.save();
      roundRectPath(ctx, r.x + 1.4, r.y + 1.8, r.w, r.h, rx);
      ctx.fillStyle = c.fade;
      ctx.globalAlpha *= c.dark ? 0.35 : 0.12;
      ctx.fill();
      ctx.restore();
    }
    roundRectPath(ctx, r.x, r.y, r.w, r.h, rx);
    ctx.fillStyle = c.card;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = sw;
    ctx.setLineDash(isErased ? [4, 2.5] : isUncertain ? [2.5, 2] : []);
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

    const nameY = r.sub ? r.y + (n.major ? 14.8 : 13.8) : r.cy + 3.6;
    const nameSize = r.nameSize || (n.major ? 10.4 : 9.5);
    const subSize = r.subSize || 8.8;
    const subCol = !c.dark && !c.ink ? "#633f18" : c.trim;
    ctx.font = `${n.major ? 700 : 600} ${nameSize}px ${c.font.face}`;
    ctx.textAlign = "center";
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.fillStyle = c.pen;
    ctx.fillText(r.displayName || n.name, r.cx + 1.5, nameY);
    if (r.sub) {
      ctx.font = `italic ${c.font.weight} ${subSize}px ${c.font.face}`;
      ctx.fillStyle = subCol;
      ctx.globalAlpha *= 0.96;
      ctx.fillText(r.sub, r.cx + 1.5, r.y + r.h - 5.6);
    }
    ctx.restore();
  }

  function drawUnion(ctx, c, u, hasLS, { showLabel = false, boost = 0 } = {}) {
    const col = genealogyMod.unionColor(c, u.kind);
    const op = boost
      ? 1
      : u.certainty === "false-belief"
        ? 0.45
        : u.certainty === "disputed"
          ? 0.65
          : u.certainty === "inferred"
            ? 0.76
            : 0.92;
    const dashed = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical";
    ctx.save();
    for (const seg of u.partnerSegs) {
      const p2 = getPath2D(seg.d);
      if (!p2) continue;
      if (boost) {
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 5.2;
        ctx.globalAlpha = 0.85;
        ctx.setLineDash([]);
        ctx.stroke(p2);
      }
      if (u.kind === "marriage" && u.certainty === "canonical") {
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6 + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash([]);
        ctx.stroke(p2);
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 0.9;
        ctx.globalAlpha = 0.95;
        ctx.stroke(p2);
      } else {
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.6 + boost * 0.7;
        ctx.globalAlpha = op;
        ctx.setLineDash(dashed ? [4.5, 2.5] : []);
        ctx.stroke(p2);
      }
    }
    if (u.childDropD) {
      const dropP2 = getPath2D(u.childDropD);
      const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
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
      }
      ctx.setLineDash([]);
      for (const cs of u.childSegs) {
        drawArrow(ctx, cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4 + boost * 0.8);
      }
    }
    const [ux, uy] = u.at;
    const gCh = u.certainty === "false-belief" ? "×" : genealogyMod.UNION_GLYPH[u.kind] || "=";
    ctx.globalAlpha = 0.86;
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
      ctx.globalAlpha = 0.9;
      ctx.strokeText(u.label, ux, uy - 10.5);
      ctx.fillStyle = col;
      ctx.fillText(u.label, ux, uy - 10.5);
    }
    ctx.restore();
  }

  function drawEdge(ctx, c, e, hasLS, { showLabel = false, boost = 0 } = {}) {
    const meta = genealogyMod.EDGE_META[e.kind] || genealogyMod.EDGE_META.parent;
    const col = genealogyMod.edgeColor(c, e.kind);
    const op = boost
      ? 1
      : e.certainty === "false-belief"
        ? 0.48
        : e.certainty === "disputed"
          ? 0.66
          : e.certainty === "inferred"
            ? 0.78
            : 0.92;
    const dashArr = e.certainty === "disputed" ? [3, 3] : meta.dash;
    const p2 = getPath2D(e.d);
    if (!p2) return;
    ctx.save();
    if (boost || e._overlay || (e.via && e.via.length >= 2)) {
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = meta.width + (boost ? 4.4 : 2.6);
      ctx.globalAlpha = boost ? 0.88 : 0.72;
      ctx.setLineDash([]);
      ctx.stroke(p2);
    }
    if (e.kind === "bootstrap" || e.kind === "identity") {
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + 1.4 + boost * 0.7;
      ctx.globalAlpha = op;
      ctx.setLineDash(dashArr || []);
      ctx.stroke(p2);
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = 1.0;
      ctx.globalAlpha = 0.92;
      ctx.setLineDash([]);
      ctx.stroke(p2);
    } else {
      ctx.strokeStyle = col;
      ctx.lineWidth = meta.width + boost * 0.8;
      ctx.globalAlpha = op;
      ctx.setLineDash(dashArr || []);
      ctx.stroke(p2);
    }
    ctx.setLineDash([]);
    if (meta.arrow) {
      ctx.globalAlpha = op;
      drawArrow(ctx, e.end, e.angle, col, (e.kind === "bootstrap" || e.kind === "time-loop" ? 5.8 : 4.8) + boost * 0.8);
    }
    const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
    if (glyph) {
      ctx.globalAlpha = 0.86;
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
        ctx.globalAlpha = 0.92;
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
    const zoomRatio = opts.zoomRatio ?? 1;
    const skipOrnaments = !!opts.skipOrnaments;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
    const showOverlays = showEdges && (!disp || disp.genealogyOverlays !== false);
    const showEdgeLabels = !!(disp && disp.edgeLabels === true);
    const showNodes = c.layers.nodes && (!disp || disp.settlements !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);
    const showOrnaments = !skipOrnaments && (!disp || (disp.ornament !== false && disp.ornaments !== false));
    const hasLS = "letterSpacing" in ctx;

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
      const ordered = [...geom.edges].sort((a, b) => (a._overlay ? 1 : 0) - (b._overlay ? 1 : 0));
      for (const e of ordered) {
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        if (e._overlay && !showOverlays) continue;
        drawEdge(ctx, c, e, hasLS, { showLabel: showEdgeLabels, boost: 0 });
      }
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

    // 7. Paper grain texture
    if (c.layers.texture && (!disp || disp.terrain !== false)) {
      blitTextureLayer(ctx, view || world, c.fade, 0.32, 0.16);
    }

    // 8. Panel separators
    if (data.geography?.panels && drawPanelSeparators) {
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
      if (c.layers.cartouche && data.geography?.cartouche) {
        const [cx, cy] = data.geography.cartouche;
        const title = data.name;
        const rawSub = (data.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
        const sub =
          rawSub.toLowerCase() === String(title || "").toLowerCase()
            ? data.author
              ? `${data.author} · Lineage & Pedigree`
              : "Lineage & Pedigree"
            : rawSub;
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
        const keyItems = genealogyMod.activeLegendItems
          ? genealogyMod.activeLegendItems(c, data.geography, { displayOpts: disp })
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
    const showOverlays = !disp || disp.genealogyOverlays !== false;
    const hasLS = "letterSpacing" in ctx;
    const hlCol = c.dark ? "#ffca64" : "#d98218";

    const focusNodes = new Set();
    const focusUnions = new Set();
    const focusEdges = new Set();
    let primaryNode = null;

    if (hit.kind === "gnode" && hit.node) {
      primaryNode = hit.node;
      focusNodes.add(primaryNode);
      const adj = geom.adjById?.get(primaryNode.id);
      if (adj) {
        if (showOverlays) {
          for (const peer of adj.capsulePeers || []) focusNodes.add(peer);
        }
        for (const u of adj.unions) {
          focusUnions.add(u);
          for (const pn of u.partnerNodes) focusNodes.add(pn);
          for (const cn of u.childNodes) focusNodes.add(cn);
        }
        for (const e of adj.edges) {
          if (e._overlay && !showOverlays) continue;
          focusEdges.add(e);
          focusNodes.add(e.fromNode);
          focusNodes.add(e.toNode);
        }
      }
    } else if (hit.kind === "gedge" && hit.edge) {
      const e = hit.edge;
      if (e._overlay && !showOverlays) return;
      focusEdges.add(e);
      focusNodes.add(e.fromNode);
      focusNodes.add(e.toNode);
    } else if (hit.kind === "gunion" && hit.union) {
      const u = hit.union;
      focusUnions.add(u);
      for (const pn of u.partnerNodes) focusNodes.add(pn);
      for (const cn of u.childNodes) focusNodes.add(cn);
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
    }

    // 4. Reveal full unwrapped caption pills on focused unions & edges (de-collided!)
    for (const u of focusUnions) {
      const lbl = u.label || (u.certainty !== "canonical" ? `${u.kind} · ${u.certainty}` : "");
      if (lbl) drawHoverPill(ctx, c, lbl, u.at[0], u.at[1], genealogyMod.unionColor(c, u.kind), hasLS, placedBoxes);
    }
    for (const e of focusEdges) {
      const meta = genealogyMod.EDGE_META[e.kind] || genealogyMod.EDGE_META.parent;
      const parts = [e.label || meta.label];
      if (e.certainty && e.certainty !== "canonical" && !parts[0].toLowerCase().includes(e.certainty)) {
        parts.push(e.certainty);
      }
      drawHoverPill(ctx, c, parts.join(" · "), e.mid[0], e.mid[1], genealogyMod.edgeColor(c, e.kind), hasLS, placedBoxes);
    }

    ctx.restore();
  }

  AC.drawGenealogyBase = drawGenealogyBase;
  AC.drawGenealogyHover = drawGenealogyHover;
})(_AtlasCanvasInternals);
