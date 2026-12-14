// Canvas2D renderer for Timeline charts (100% parity with atlas/render/timeline.js + interactive hover illumination).
((AC) => {
  const { timelineMod, world, blitTextureLayer, getPath2D, drawPanelSeparators } = AC;

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (r > 0 && typeof ctx.roundRect === "function") ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }

  function drawArrow(ctx, end, angle, color, size = 5.4, pullBack = 8) {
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
    const r = ev.major ? 6.2 : 4.6;
    ctx.save();
    if (ev.kind === "apocalypse") {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r + 2.8 : r * 0.62;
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
      const dr = r + 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y - dr);
      ctx.lineTo(x + dr, y);
      ctx.lineTo(x, y + dr);
      ctx.lineTo(x - dr, y);
      ctx.closePath();
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    } else if (ev.kind === "discovery" || ev.kind === "revelation") {
      const dr = r + 2;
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
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 2.6, y - 2.6);
      ctx.lineTo(x + 2.6, y + 2.6);
      ctx.moveTo(x + 2.6, y - 2.6);
      ctx.lineTo(x - 2.6, y + 2.6);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else if (ev.kind === "birth") {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = c.paper;
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.7;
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
      ctx.lineWidth = 1.6;
      ctx.stroke();
      if (ev.major) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = c.paper;
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawTimelineBase(ctx, c, data, geom, view, opts = {}) {
    if (!timelineMod || !geom) return;
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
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

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = c.paper;
    ctx.fillRect(0, 0, world[2], world[3]);

    // 1. Vertical Era Columns
    if (showEras && geom.eras.length) {
      for (let i = 0; i < geom.eras.length; i++) {
        const era = geom.eras[i];
        const top = era.yTop ?? 64;
        const bot = era.yBottom ?? 924;
        const w = era.xRight - era.xLeft;
        const h = bot - top;
        const fill = era.tint || (i % 2 ? c.bandAlt : c.band);
        const op = era.tint ? (c.dark ? 0.16 : 0.14) : c.ink ? 0.35 : c.dark ? 0.48 : 0.44;
        ctx.save();
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fillRect(era.xLeft, top, w, h);
        const topBarCol = era.kind === "apocalypse" ? c.loop : era.kind === "dilation" ? c.worldHop : era.tint || c.trim;
        ctx.fillStyle = topBarCol;
        ctx.globalAlpha = c.ink ? 0.7 : 0.85;
        ctx.fillRect(era.xLeft, top, w, 3.2);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.65;
        ctx.globalAlpha = 0.45;
        if (era.kind === "dilation") ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(era.xLeft, top);
        ctx.lineTo(era.xLeft, bot);
        ctx.moveTo(era.xRight, top);
        ctx.lineTo(era.xRight, bot);
        ctx.stroke();
        ctx.setLineDash([]);

        const cx = (era.xLeft + era.xRight) / 2;
        const eraUpper = era.label.toUpperCase();
        const hdrSize = Math.min(9, Math.max(6.4, (w - 10) / Math.max(6, eraUpper.length * 0.68)));
        const hdrTrack = hdrSize >= 8 ? 1.0 : 0.4;
        ctx.textAlign = "center";
        ctx.globalAlpha = 1;
        ctx.font = `${c.font.weight} ${hdrSize.toFixed(1)}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = `${hdrTrack}px`;
        let hdrText = eraUpper;
        while (hdrText.length > 4 && ctx.measureText(hdrText).width + hdrText.length * hdrTrack > w - 8) {
          hdrText = hdrText.slice(0, -1);
        }
        if (hdrText !== eraUpper) hdrText = hdrText.trimEnd() + "…";
        ctx.fillStyle = c.pen;
        ctx.fillText(hdrText, cx, top + 16);
        if (era.dates) {
          ctx.font = `italic ${c.font.weight} 7.2px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "0px";
          let dtText = era.dates;
          while (dtText.length > 4 && ctx.measureText(dtText).width > w - 8) dtText = dtText.slice(0, -1);
          if (dtText !== era.dates) dtText = dtText.trimEnd() + "…";
          ctx.fillStyle = c.trim;
          ctx.globalAlpha = 0.9;
          ctx.fillText(dtText, cx, top + 27);
        }
        ctx.restore();
      }
    }

    // 2. Horizontal Swimlane Tracks
    if (showTracks && geom.tracks.length) {
      for (const tr of geom.tracks) {
        const xL = tr.xLeft ?? 24;
        const xR = tr.xRight ?? 1376;
        const h = tr.yBottom - tr.yTop;
        const fill = tr.tint || c.track;
        const op = tr.tint ? (c.dark ? 0.12 : 0.10) : c.ink ? 0.22 : c.dark ? 0.35 : 0.38;
        ctx.save();
        roundRectPath(ctx, xL, tr.yTop, xR - xL, h, 4);
        ctx.fillStyle = fill;
        ctx.globalAlpha = op;
        ctx.fill();
        ctx.strokeStyle = tr.tint || c.trackBorder;
        ctx.lineWidth = 0.85;
        ctx.globalAlpha = 0.55;
        ctx.stroke();
        const cy = (tr.yTop + tr.yBottom) / 2;
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.55;
        ctx.globalAlpha = 0.4;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(xL + 6, cy);
        ctx.lineTo(xR - 6, cy);
        ctx.stroke();
        ctx.setLineDash([]);
        const accent = !c.ink && tr.tint ? tr.tint : c.trim;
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
        ctx.restore();
      }
    }

    // 3. Vertical Tick Gridlines
    if (showGrid && geom.axis?.ticks?.length) {
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = c.dark ? 0.32 : 0.28;
      ctx.setLineDash([2.5, 4]);
      ctx.beginPath();
      for (const t of geom.axis.ticks) {
        ctx.moveTo(t.x, geom.axis.y);
        ctx.lineTo(t.x, 920);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 4. Chronological Axis
    if (showAxis && geom.axis) {
      const ax = geom.axis;
      ctx.save();
      ctx.strokeStyle = c.axis;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ax.xLeft, ax.y);
      ctx.lineTo(ax.xRight, ax.y);
      ctx.stroke();
      ctx.lineWidth = 0.6;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(ax.xLeft, ax.y + 3.5);
      ctx.lineTo(ax.xRight, ax.y + 3.5);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (ax.label) {
        ctx.textAlign = "left";
        ctx.font = `${c.font.weight} 8.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.2px";
        ctx.fillStyle = c.trim;
        ctx.fillText(ax.label.toUpperCase(), ax.xLeft, ax.y - 24);
      }
      ctx.textAlign = "center";
      if (hasLS) ctx.letterSpacing = "0px";
      for (const t of ax.ticks) {
        const th = t.major ? 10 : 6;
        ctx.strokeStyle = c.axis;
        ctx.lineWidth = t.major ? 1.6 : 1;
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
        ctx.font = `${t.major ? 700 : 600} ${t.major ? 10.6 : 8.8}px ${c.font.face}`;
        ctx.fillStyle = c.pen;
        ctx.fillText(t.label, t.x, ax.y - (t.major ? 14 : 11));
        if (t.sublabel) {
          ctx.font = `italic ${c.font.weight} 7.6px ${c.font.face}`;
          ctx.fillStyle = c.trim;
          ctx.fillText(t.sublabel, t.x, ax.y + 18);
        }
      }
      ctx.restore();
    }

    // 5. Duration Spans
    if (showSpans && geom.spans.length) {
      for (const s of geom.spans) {
        if ((s.minZoom ?? 1) > zoomRatio) continue;
        const w = Math.max(4, s.x1 - s.x0);
        const y0 = s.y - s.h / 2;
        const col = !c.ink && s.tint ? s.tint : s.kind === "war" ? c.accent : s.kind === "hibernation" ? c.jump : c.trim;
        ctx.save();
        roundRectPath(ctx, s.x0, y0, w, s.h, Math.min(5, s.h / 2));
        ctx.fillStyle = col;
        ctx.globalAlpha = c.ink ? 0.14 : c.dark ? 0.28 : 0.2;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.05;
        if (s.kind === "hibernation") ctx.setLineDash([4, 2.5]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "center";
        ctx.font = `600 7.8px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.2;
        ctx.strokeText(s.label, (s.x0 + s.x1) / 2, s.y + 3);
        ctx.fillStyle = c.pen;
        ctx.fillText(s.label, (s.x0 + s.x1) / 2, s.y + 3);
        ctx.restore();
      }
    }

    // 6. Temporal & Causal Links
    if (showLinks && geom.links.length) {
      for (const l of geom.links) {
        if ((l.minZoom ?? 1) > zoomRatio) continue;
        const meta = timelineMod.LINK_META[l.kind] || timelineMod.LINK_META.causal;
        const col = timelineMod.linkColor(c, l.kind);
        const op = l.certainty === "disputed" ? 0.62 : l.certainty === "inferred" ? 0.76 : 0.92;
        const dashArr = l.certainty === "disputed" ? [3, 3] : meta.dash;
        const p2 = getPath2D(l.d);
        if (!p2) continue;
        ctx.save();
        if (l.kind === "bootstrap" || l.kind === "time-loop") {
          ctx.strokeStyle = col;
          ctx.lineWidth = meta.width + 1.4;
          ctx.globalAlpha = op;
          ctx.setLineDash(dashArr || []);
          ctx.stroke(p2);
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 1;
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
          drawArrow(ctx, l.end, l.angle, col, 5.4, 8);
        }
        if (meta.glyph) {
          ctx.globalAlpha = op;
          ctx.beginPath();
          ctx.arc(l.mid[0], l.mid[1], 6.4, 0, Math.PI * 2);
          ctx.fillStyle = c.paper;
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.15;
          ctx.stroke();
          ctx.fillStyle = col;
          ctx.font = `${c.font.weight} 8.2px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.fillText(meta.glyph, l.mid[0], l.mid[1] + 2.9);
        }
        const lbl = [l.label, l.method].filter(Boolean).join(" · ");
        if (lbl) {
          ctx.font = `italic ${c.font.weight} 7.4px ${c.font.face}`;
          ctx.textAlign = "center";
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.6;
          ctx.globalAlpha = 0.92;
          ctx.strokeText(lbl, l.mid[0], l.mid[1] - (meta.glyph ? 9.5 : 4.5));
          ctx.fillStyle = col;
          ctx.fillText(lbl, l.mid[0], l.mid[1] - (meta.glyph ? 9.5 : 4.5));
        }
        ctx.restore();
      }
    }

    // 7. Milestone Events
    if (showEvents && geom.events.length) {
      for (const ev of geom.events) {
        if ((ev.minZoom ?? 1) > zoomRatio) continue;
        drawEventMarker(ctx, c, ev);
        ctx.save();
        ctx.textAlign = ev._align === "start" ? "left" : ev._align === "end" ? "right" : "center";
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.font = `${ev.major ? 700 : 600} ${ev.major ? 9.6 : 8.5}px ${c.font.face}`;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.9;
        ctx.strokeText(ev.name, ev._lx, ev._ly);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.pen;
        ctx.fillText(ev.name, ev._lx, ev._ly);
        if (ev.date) {
          ctx.font = `italic ${c.font.weight} 7.4px ${c.font.face}`;
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = 2.4;
          ctx.globalAlpha = 0.88;
          ctx.strokeText(ev.date, ev._lx, ev._ly + 9.5);
          ctx.fillStyle = c.trim;
          ctx.fillText(ev.date, ev._lx, ev._ly + 9.5);
        }
        ctx.restore();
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

    // 9. Paper grain texture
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
        ctx.font = `700 14.5px ${c.font.face}`;
        const tw = ctx.measureText(title).width;
        ctx.font = `${c.font.weight} 8px ${c.font.face}`;
        const sw = ctx.measureText(cal.toUpperCase()).width + cal.length * 1.35;
        const boxW = Math.min(480, Math.max(210, Math.max(tw, sw) + 38));
        const boxH = 46;
        const x = cx - boxW / 2, y = cy - boxH / 2;
        roundRectPath(ctx, x, y, boxW, boxH, 4);
        ctx.fillStyle = c.track;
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
        ctx.font = `${c.font.weight} 8px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.2px";
        ctx.fillStyle = c.trim;
        ctx.fillText(cal.toUpperCase(), cx, y + 36);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  function drawTimelineHover(ctx, c, hit, unit) {
    const ev = hit?.event;
    const geom = hit?.geom;
    if (!ev || !geom) return;
    const adj = geom.adjById?.get(ev.id);
    const hlCol = c.dark ? "#ffca64" : "#d98218";

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (adj) {
      for (const l of adj.links) {
        const col = timelineMod.linkColor(c, l.kind);
        const p2 = getPath2D(l.d);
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
    ctx.beginPath();
    ctx.arc(ev.at[0], ev.at[1], 11 * unit, 0, Math.PI * 2);
    ctx.strokeStyle = c.dark ? c.paper : "#ffffff";
    ctx.lineWidth = 3.8 * unit;
    ctx.globalAlpha = 0.85;
    ctx.stroke();
    ctx.strokeStyle = hlCol;
    ctx.lineWidth = 2.2 * unit;
    ctx.globalAlpha = 1;
    ctx.stroke();
    ctx.restore();
  }

  AC.drawTimelineBase = drawTimelineBase;
  AC.drawTimelineHover = drawTimelineHover;
})(_AtlasCanvasInternals);
