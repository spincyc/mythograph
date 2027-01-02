// Module 8/9: Journey routes, directional chevrons, presence rings, pins & badges Canvas2D renderer.
((AC) => {
  const { tracePoly, getPath2D } = AC;

  // Canonical signature: drawJourneysLayer(ctx, c, journeyLayout, unit, opts = {})
  // Also tolerates (ctx, journeyLayout, c, opts) cleanly if invoked with swapped args.
  function drawJourneysLayer(ctx, arg2, arg3, arg4, arg5) {
    let c, journeyLayout, unit, opts;
    if (arg2 && Array.isArray(arg2.legs)) {
      journeyLayout = arg2;
      c = arg3;
      if (typeof arg4 === "number") {
        unit = arg4;
        opts = arg5 || {};
      } else {
        opts = arg4 || {};
        unit = opts.unit || 1;
      }
    } else {
      c = arg2;
      journeyLayout = arg3;
      unit = typeof arg4 === "number" ? arg4 : 1;
      opts = arg5 || {};
    }
    if (!journeyLayout || !c) return;
    unit = journeyLayout.badgeUnit ?? unit;
    const disp = opts.displayOpts || opts.display || null;
    if (disp && disp.routes === false) return;

    const haloColor = c.dark ? c.paper : "#ffffff";
    const showChevrons =
      opts.showChevrons !== undefined ? opts.showChevrons !== false : disp ? disp.chevrons !== false : true;
    const showBadges =
      opts.showBadges !== undefined ? opts.showBadges !== false : disp ? disp.badges !== false : true;
    const showPresenceRings =
      opts.showPresenceRings !== undefined ? opts.showPresenceRings !== false : disp ? disp.presenceRings !== false : true;
    const hoveredRoute = opts.hoveredRoute ?? -1;
    const hoveredStop = opts.hoveredStop || null;
    const hasRoundRect = typeof ctx.roundRect === "function";

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (!opts.badgesOnly && disp?.networks !== false && journeyLayout.highlights?.length) {
      ctx.save();
      ctx.lineWidth = 6;
      for (const h of journeyLayout.highlights) {
        if (opts.painted?.has(h.name) || h.minZoom > (opts.zoomRatio ?? 1) || (h.overlay && disp?.genealogyOverlays === false)) continue;
        const p = getPath2D(h.d);
        if (!p) continue;
        ctx.strokeStyle = h.stroke;
        ctx.lineWidth = h.width || 6;
        ctx.globalAlpha = hoveredRoute >= 0 && hoveredRoute !== h.routeIdx ? 0.08 : h.alpha || 0.28;
        ctx.stroke(p);
      }
      ctx.restore();
    }

    // 0. Soft dashed area-presence rings for landmarks contained inside enclosing regions/forests
    if (!opts.badgesOnly && showPresenceRings) {
      for (const pr of journeyLayout.presenceRings || []) {
        const prRouteIdx = pr.route?._origIdx ?? pr.routeIdx;
        const dimmed = hoveredRoute >= 0 && prRouteIdx !== hoveredRoute;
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

    // 1. Route curves & directional chevrons. Where the painting itself shows a journey, its own
    // parts light up, and a second line over them would only cross the faces.
    if (!opts.badgesOnly) for (const leg of journeyLayout.legs) {
      if (opts.painted?.has(leg.route?.name)) continue;
      const legRouteIdx = leg.route?._origIdx ?? leg.routeIdx;
      const dimmed = hoveredRoute >= 0 && legRouteIdx !== hoveredRoute;
      const alpha = (dimmed ? 0.22 : 1) * (opts.ahead ? 0.5 : 1);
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
      ctx.lineWidth = leg.width * (hoveredRoute === legRouteIdx ? 1.18 : 1);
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

    // The way that is still to come is a faint road without numbers.
    if (opts.ahead) return void ctx.restore();

    // 2. Leaders, origin/destination stop pins & conflict-free badges
    const strokeEdge = c.dark ? "#eef4fa" : "#18201e";

    for (const b of journeyLayout.badges) {
      const isHover = hoveredStop === b.name;
      const lx = b.anchorX ?? b.x, ly = b.anchorY ?? b.y;
      if (showBadges && !b.card) {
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
      if (opts.badgesOnly) {
        // Focus overlay already drew the highlighted card frame; render only crisp step badges on top.
      } else if (b.card || c.timeline || c.diagram) {
        ctx.beginPath();
        if (b.card) {
          const { x, y, w, h } = b.card;
          if (hasRoundRect) ctx.roundRect(x - 2, y - 2, w + 4, h + 4, 6);
          else ctx.rect(x - 2, y - 2, w + 4, h + 4);
        } else {
          ctx.arc(b.x, b.y, 9, 0, Math.PI * 2);
        }
        ctx.strokeStyle = isHover ? "#d49022" : b.chosen ? b.activeColor : b.fill;
        ctx.lineWidth = isHover || b.chosen ? 3.2 : 1.9;
        ctx.stroke();
      } else if (!b.isRingAnchored) {
        if (b.breakBefore) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 6, 0, Math.PI * 2);
          ctx.fillStyle = b.approx ? haloColor : b.routeColors[0];
          ctx.fill();
          if (b.approx) ctx.setLineDash([2.8 * unit, 1.8 * unit]);
          ctx.strokeStyle = b.approx ? b.routeColors[0] : haloColor;
          ctx.lineWidth = 1.5 * unit;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = `700 ${9 * unit}px Arial, sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = b.approx ? b.routeColors[0] : haloColor;
          ctx.fillText("‖", b.x, b.y);
        } else if (b.isOrigin && !b.isDest) {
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
          ctx.fillStyle = b.approx ? haloColor : b.routeColors[0];
          ctx.fill();
          if (b.approx) ctx.setLineDash([2.8 * unit, 1.8 * unit]);
          ctx.strokeStyle = b.approx ? b.routeColors[0] : haloColor;
          ctx.lineWidth = 1.6 * unit;
          ctx.stroke();
          ctx.setLineDash([]);
          if (!b.approx) {
            ctx.beginPath();
            ctx.arc(b.x, b.y, unit * 1.7, 0, Math.PI * 2);
            ctx.fillStyle = haloColor;
            ctx.fill();
          }
        } else if (b.chosen && !b.approx) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, unit * 1.5, 0, Math.PI * 2);
          ctx.fillStyle = b.fill;
          ctx.fill();
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = 0.9 * unit;
          ctx.stroke();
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

      if ((b.chosen || isHover) && !b.isRingAnchored && !b.card && !c.timeline && !c.diagram) {
        const ringColor = isHover ? "#e09c2b" : c.dark ? "#ffffff" : b.activeColor;
        ctx.beginPath();
        ctx.arc(b.x, b.y, unit * 12, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 2.2;
        ctx.globalAlpha = 0.6;
        ctx.stroke();
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = unit * 1.4;
        ctx.globalAlpha = 0.92;
        ctx.stroke();
      }

      if (!showBadges) continue;

      const bgFill = b.approx ? haloColor : b.fill;
      const borderColor = isHover ? "#e09c2b" : b.approx ? b.fill : c.dark ? "#eef4fa" : b.fill;
      const fontSize = (b.label.length > 2 ? 7.6 : b.label.length === 2 ? 8.6 : 10.6) * unit;

      // Halo + capsule
      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        if (hasRoundRect) {
          ctx.roundRect(
            b.u - b.halfW - 1.5 * unit,
            b.v - b.halfH - 1.5 * unit,
            b.pillWidth + 3 * unit,
            b.r * 2 + 3 * unit,
            b.halfH + 1.5 * unit,
          );
        } else {
          ctx.rect(b.u - b.halfW - 1.5 * unit, b.v - b.halfH - 1.5 * unit, b.pillWidth + 3 * unit, b.r * 2 + 3 * unit);
        }
      } else {
        ctx.arc(b.u, b.v, b.r + 1.5 * unit, 0, Math.PI * 2);
      }
      ctx.fillStyle = haloColor;
      ctx.fill();

      ctx.beginPath();
      if (b.pillWidth > b.r * 2.05) {
        if (hasRoundRect) {
          ctx.roundRect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, b.halfH);
        } else {
          ctx.rect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2);
        }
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
      ctx.fillStyle = b.number;
      ctx.fillText(b.label, b.u, b.v + 0.4 * unit);

      if (b.routeColors.length > 1) {
        const pipR = 2.1 * unit;
        const pipStep = 5.2 * unit;
        const startX = b.u - ((b.routeColors.length - 1) * pipStep) / 2;
        const pipY = b.v + (b.card && b.v < b.card.y ? -1 : 1) * (b.halfH + 2.5 * unit);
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

  AC.drawJourneysLayer = drawJourneysLayer;
})(_AtlasCanvasInternals);
