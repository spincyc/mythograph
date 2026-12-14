// Canvas2D renderer for Genealogy charts (100% parity with atlas/render/genealogy.js + interactive hover illumination).
((AC) => {
  const { genealogyMod, world, blitTextureLayer, getPath2D, drawPanelSeparators } = AC;

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawArrow(ctx, end, angle, color, size = 5.5) {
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

  function drawGenealogyBase(ctx, c, data, geom, view, opts = {}) {
    if (!genealogyMod || !geom) return;
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
    const skipOrnaments = !!opts.skipOrnaments;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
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
      ctx.globalAlpha = c.dark ? 0.16 : 0.14;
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

    // 2. House / World / Era / Program Bands
    if (showBands && geom.bands.length) {
      for (let i = 0; i < geom.bands.length; i++) {
        const b = geom.bands[i];
        const w = b.right - b.left, h = b.bottom - b.top;
        const fill = b.tint || (i % 2 ? c.bandAlt : c.band);
        const op = b.tint ? (c.dark ? 0.16 : 0.14) : c.ink ? 0.35 : c.dark ? 0.55 : 0.42;
        ctx.save();
        roundRectPath(ctx, b.left, b.top, w, h, 6);
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fill();
        ctx.strokeStyle = b.tint || c.grid;
        ctx.lineWidth = b.kind === "world" ? 1.1 : 0.75;
        ctx.globalAlpha = c.dark ? 0.48 : 0.42;
        if (b.kind === "program") ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.font = `${c.font.weight} 9.4px ${c.font.face}`;
        ctx.textAlign = "left";
        if (hasLS) ctx.letterSpacing = "1.4px";
        ctx.fillStyle = b.tint && !c.ink ? b.tint : c.trim;
        ctx.globalAlpha = 0.92;
        ctx.fillText(b.label.toUpperCase(), b.left + 10, b.top + 15);
        ctx.restore();
      }
    }

    // 3. Unions & pedigree drop trees
    if (showUnions && geom.unions.length) {
      for (const u of geom.unions) {
        const col = genealogyMod.unionColor(c, u.kind);
        const op = u.certainty === "false-belief" ? 0.45 : u.certainty === "disputed" ? 0.65 : u.certainty === "inferred" ? 0.76 : 0.92;
        const dashed = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical";
        ctx.save();
        for (const seg of u.partnerSegs) {
          const p2 = getPath2D(seg.d);
          if (!p2) continue;
          if (u.kind === "marriage" && u.certainty === "canonical") {
            ctx.strokeStyle = col;
            ctx.lineWidth = 2.6;
            ctx.globalAlpha = op;
            ctx.setLineDash([]);
            ctx.stroke(p2);
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = 0.9;
            ctx.globalAlpha = 0.95;
            ctx.stroke(p2);
          } else {
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.6;
            ctx.globalAlpha = op;
            ctx.setLineDash(dashed ? [4.5, 2.5] : []);
            ctx.stroke(p2);
          }
        }
        if (u.childDropD) {
          const dropP2 = getPath2D(u.childDropD);
          const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
          ctx.strokeStyle = dropCol;
          ctx.lineWidth = 1.45;
          ctx.globalAlpha = op;
          ctx.setLineDash(u.certainty === "canonical" && u.kind !== "secret" ? [] : [5, 3]);
          if (dropP2) ctx.stroke(dropP2);
          ctx.setLineDash([]);
          for (const cs of u.childSegs) {
            drawArrow(ctx, cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4);
          }
        }
        const [ux, uy] = u.at;
        const gCh = u.certainty === "false-belief" ? "×" : genealogyMod.UNION_GLYPH[u.kind] || "=";
        ctx.globalAlpha = op;
        ctx.beginPath();
        ctx.arc(ux, uy, 6.2, 0, Math.PI * 2);
        ctx.fillStyle = c.card;
        ctx.fill();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([]);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = `700 8.2px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillText(gCh, ux, uy + 2.8);
        if (u.label) {
          ctx.font = `italic ${c.font.weight} 7.2px ${c.font.face}`;
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 0.88;
          ctx.strokeText(u.label, ux, uy - 9);
          ctx.fillStyle = col;
          ctx.fillText(u.label, ux, uy - 9);
        }
        ctx.restore();
      }
    }

    // 4. Typed Genealogy Edges (bloodlines, composites, eugenics, clones, possession, reincarnation, time-loops!)
    if (showEdges && geom.edges.length) {
      for (const e of geom.edges) {
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        const meta = genealogyMod.EDGE_META[e.kind] || genealogyMod.EDGE_META.parent;
        const col = genealogyMod.edgeColor(c, e.kind);
        const op = e.certainty === "false-belief" ? 0.46 : e.certainty === "disputed" ? 0.64 : e.certainty === "inferred" ? 0.76 : 0.92;
        const dashArr = e.certainty === "disputed" ? [3, 3] : meta.dash;
        const p2 = getPath2D(e.d);
        if (!p2) continue;
        ctx.save();
        if (e.kind === "bootstrap" || e.kind === "identity") {
          ctx.strokeStyle = col;
          ctx.lineWidth = meta.width + 1.5;
          ctx.globalAlpha = op;
          ctx.setLineDash(dashArr || []);
          ctx.stroke(p2);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 1.05;
          ctx.globalAlpha = 0.92;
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
          drawArrow(ctx, e.end, e.angle, col, e.kind === "bootstrap" || e.kind === "time-loop" ? 6 : 5);
        }
        const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
        if (glyph) {
          ctx.globalAlpha = op;
          ctx.beginPath();
          ctx.arc(e.mid[0], e.mid[1], 6.4, 0, Math.PI * 2);
          ctx.fillStyle = c.card;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.15;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = `${c.font.weight} 8.4px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(glyph, e.mid[0], e.mid[1] + 2.9);
        }
        const lbl = e.label || (e.certainty === "inferred" ? "inferred" : e.certainty === "disputed" ? "disputed" : "");
        if (lbl) {
          const ly = glyph ? e.mid[1] - 9.5 : e.mid[1] - 4.5;
          ctx.font = `italic ${c.font.weight} 7.3px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 0.9;
          ctx.strokeText(lbl, e.mid[0], ly);
          ctx.fillStyle = col;
          ctx.fillText(lbl, e.mid[0], ly);
        }
        ctx.restore();
      }
    }

    // 5. Person / God / Composite / Clone / Paradox Cards
    if (showNodes && geom.nodes.length) {
      for (const n of geom.nodes) {
        if ((n.minZoom ?? 1) > zoomRatio) continue;
        const r = n._rect;
        const accent = !c.ink && n._houseObj?.color ? n._houseObj.color : n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.kind === "composite" ? c.special : c.trim;
        const isErased = n.status === "erased";
        const isUncertain = n.status === "inferred" || n.status === "disputed";
        const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
        const sw = n.major ? 1.55 : 1.05;
        const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

        ctx.save();
        if (isErased) ctx.globalAlpha = 0.68;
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
        // Left accent bar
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
          ctx.font = `${c.font.weight} 7.6px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillStyle = accent;
          ctx.fillText(badgeGlyph, r.x + r.w - 7.5, r.y + 9.2);
        }

        const nameY = r.sub ? r.y + (n.major ? 14.5 : 13) : r.cy + 3.4;
        const nameSize = n.major ? 10.2 : 9.2;
        ctx.font = `${n.major ? 700 : 600} ${nameSize}px ${c.font.face}`;
        ctx.textAlign = "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.fillStyle = c.pen;
        ctx.fillText(r.displayName || n.name, r.cx + 1.5, nameY);
        if (r.sub) {
          ctx.font = `italic ${c.font.weight} 7.4px ${c.font.face}`;
          ctx.fillStyle = c.trim;
          ctx.globalAlpha *= 0.92;
          ctx.fillText(r.sub, r.cx + 1.5, r.y + r.h - 6.2);
        }
        ctx.restore();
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
        const sub = (data.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
        ctx.save();
        ctx.font = `700 14.5px ${c.font.face}`;
        const tw = ctx.measureText(title).width;
        ctx.font = `${c.font.weight} 8.2px ${c.font.face}`;
        const sw = ctx.measureText(sub.toUpperCase()).width + sub.length * 1.45;
        const boxW = Math.min(460, Math.max(210, Math.max(tw, sw) + 38));
        const boxH = 46;
        const x = cx - boxW / 2, y = cy - boxH / 2;
        roundRectPath(ctx, x, y, boxW, boxH, 4);
        ctx.fillStyle = c.card;
        ctx.globalAlpha = 0.95;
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
        ctx.font = `700 14.5px ${c.font.face}`;
        ctx.fillStyle = c.pen;
        ctx.fillText(title, cx, y + 21);
        ctx.font = `${c.font.weight} 8.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.4px";
        ctx.fillStyle = c.trim;
        ctx.fillText(sub.toUpperCase(), cx, y + 36);
        ctx.restore();
      }
      const houses = geom.houses || [];
      if (houses.length && c.layers.frame) {
        ctx.save();
        ctx.font = `${c.font.weight} 8px ${c.font.face}`;
        ctx.textAlign = "left";
        if (hasLS) ctx.letterSpacing = "0px";
        let x = 24;
        const y = 936;
        for (const h of houses.slice(0, 8)) {
          const w = Math.round(ctx.measureText(h.name).width + 22);
          if (x + w > 1376) break;
          const col = !c.ink && h.color ? h.color : c.trim;
          roundRectPath(ctx, x, y - 11, w, 15, 3);
          ctx.fillStyle = c.card;
          ctx.globalAlpha = 0.92;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = 0.65;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + 7.5, y - 3.5, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
          ctx.fillStyle = c.pen;
          ctx.fillText(h.name, x + 15, y - 0.8);
          x += w + 6;
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawGenealogyHover(ctx, c, hit, unit) {
    const n = hit?.node;
    const geom = hit?.geom;
    if (!n || !geom) return;
    const adj = geom.adjById?.get(n.id);
    const hlCol = c.dark ? "#ffca64" : "#d98218";
    const relNodes = new Set();

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (adj) {
      for (const u of adj.unions) {
        for (const pn of u.partnerNodes) relNodes.add(pn);
        for (const cn of u.childNodes) relNodes.add(cn);
        ctx.strokeStyle = hlCol;
        ctx.lineWidth = 2.6 * unit;
        ctx.globalAlpha = 0.85;
        for (const seg of u.partnerSegs) {
          const p2 = getPath2D(seg.d);
          if (p2) ctx.stroke(p2);
        }
        if (u.childDropD) {
          const dp2 = getPath2D(u.childDropD);
          if (dp2) ctx.stroke(dp2);
        }
      }
      for (const e of adj.edges) {
        relNodes.add(e.fromNode);
        relNodes.add(e.toNode);
        const col = genealogyMod.edgeColor(c, e.kind);
        const p2 = getPath2D(e.d);
        if (!p2) continue;
        ctx.strokeStyle = c.dark ? c.paper : "#ffffff";
        ctx.lineWidth = 5 * unit;
        ctx.globalAlpha = 0.78;
        ctx.stroke(p2);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.6 * unit;
        ctx.globalAlpha = 1;
        ctx.stroke(p2);
      }
    }
    relNodes.delete(n);
    for (const rn of relNodes) {
      const rr = rn._rect;
      roundRectPath(ctx, rr.x - 2, rr.y - 2, rr.w + 4, rr.h + 4, 6);
      ctx.strokeStyle = hlCol;
      ctx.lineWidth = 1.8 * unit;
      ctx.globalAlpha = 0.82;
      ctx.stroke();
    }
    const r = n._rect;
    roundRectPath(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 7);
    ctx.strokeStyle = c.dark ? "#ffffff" : "#ffffff";
    ctx.lineWidth = 4.2 * unit;
    ctx.globalAlpha = 0.85;
    ctx.stroke();
    ctx.strokeStyle = hlCol;
    ctx.lineWidth = 2.4 * unit;
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
  }

  AC.drawGenealogyBase = drawGenealogyBase;
  AC.drawGenealogyHover = drawGenealogyHover;
})(_AtlasCanvasInternals);
