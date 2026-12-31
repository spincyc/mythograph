// Module 9/9: GC-free AABB hitTest, decoupled hover layer, renderBasePlate, renderThumbnail,
// safe tiled PNG export & AtlasCanvas public API finalization.
((AC) => {
  const {
    map,
    labelsMod,
    trips,
    world,
    distToSegSqVal,
    tracePoly,
    drawLandBase,
    drawSkyBase,
    drawElevationBase,
    drawGenealogyBase,
    drawTimelineBase,
    drawDiagramBase,
    drawGenealogyHover,
    drawTimelineHover,
    drawDiagramHover,
    drawLabelsLayer,
    drawJourneysLayer,
    drawSettlementMarker,
    drawDetailIcon,
  } = AC;

  function renderBasePlate(canvas, data, styleId, reliefImg, opts = {}) {
    const c = data.styles[styleId];
    const chart = c.diagram
      ? "diagram"
      : c.genealogy
        ? "genealogy"
        : c.timeline
          ? "timeline"
          : c.elevation
            ? "elevation"
            : c.star
              ? "stars"
              : data.geography?.chart || "land";
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const targetLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const dynView = opts?.dynamicView || null;
    const prepOpts = dynView
      ? { maxLod: targetLod, dynamicView: dynView, ...(opts.dynamicKey ? { dynamicKey: opts.dynamicKey } : {}) }
      : { maxLod: targetLod };
    const geom = map.prepareWorld(data, chart, prepOpts);
    const w = opts.width || 2800;
    const h = opts.height || 1920;
    const box = opts.box || world;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const sx = w / box[2], sy = h / box[3];
    ctx.scale(sx, sy);
    ctx.translate(-box[0], -box[1]);
    const view = opts.viewBox || [box[0], box[1], box[0] + box[2], box[1] + box[3]];
    const drawOpts = opts.pxPerWorld ? opts : { ...opts, pxPerWorld: Math.max(sx, sy) };
    if (chart === "stars") drawSkyBase(ctx, c, data, geom, view, drawOpts);
    else if (chart === "elevation") drawElevationBase(ctx, c, data, geom, view, drawOpts);
    else if (chart === "genealogy" && drawGenealogyBase) drawGenealogyBase(ctx, c, data, geom, view, drawOpts);
    else if (chart === "timeline" && drawTimelineBase) drawTimelineBase(ctx, c, data, geom, view, drawOpts);
    else if (chart === "diagram" && drawDiagramBase) drawDiagramBase(ctx, c, data, geom, view, drawOpts);
    else drawLandBase(ctx, c, data, geom, view, reliefImg, drawOpts);
    ctx.restore();
  }

  function renderThumbnail(canvas, data, styleId, reliefImg, w, h, cropBox) {
    renderBasePlate(canvas, data, styleId, reliefImg, {
      width: w,
      height: h,
      box: cropBox || data.preview || world,
      zoomRatio: 1,
      skipOrnaments: true,
    });
    const c = data.styles[styleId];
    const chart = c.diagram ? "diagram" : c.genealogy ? "genealogy" : c.timeline ? "timeline" : c.elevation ? "elevation" : c.star ? "stars" : data.geography?.chart || "land";
    const geom = map.prepareWorld(data, chart, { maxLod: 0 });
    const box = cropBox || data.preview || world;
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(w / box[2], h / box[3]);
    ctx.translate(-box[0], -box[1]);
    const scale = Math.min(1, 0.85 * (box[2] / 720));
    const clampedScale = Math.max(0.45, Math.min(0.95, scale));
    const survey = !!data.geography?.survey;
    const laid = labelsMod.layout(c, data.places, box, clampedScale, {
      survey,
      lanes: geom?.laneGeoms,
      lines: geom?.lineGeoms,
      diagramStops: geom?.diagramStops,
    });
    drawLabelsLayer(
      ctx,
      c,
      laid,
      [box[0], box[1], box[0] + box[2], box[1] + box[3]],
      clampedScale,
      null,
      null,
      survey,
    );
    ctx.restore();
  }

  // Tier-2 60fps live dynamic overlay dispatcher (timeline playhead/dial/crosshair, diagram dial/needle,
  // and optional live genealogy era/cone reticle). Safe when sub-painters are not loaded yet.
  function drawDynamicOverlay(ctxOrCanvas, data, styleKey, dynamicView, unit = 1, opts = {}) {
    const isCanvas = !!(ctxOrCanvas && typeof ctxOrCanvas.getContext === "function");
    const ctx = isCanvas ? ctxOrCanvas.getContext("2d") : ctxOrCanvas;
    if (!ctx || !dynamicView) return;
    const c =
      typeof styleKey === "string"
        ? data?.styles?.[styleKey]
        : styleKey && typeof styleKey === "object"
          ? styleKey
          : data?.styles
            ? Object.values(data.styles)[0]
            : null;
    if (!c) return;
    const chart =
      opts?.geom?._chart ||
      (c.diagram
        ? "diagram"
        : c.genealogy
          ? "genealogy"
          : c.timeline
            ? "timeline"
            : c.elevation
              ? "elevation"
              : c.star
                ? "stars"
                : data?.geography?.chart || "land");
    const geom =
      opts?.geom ||
      (data && map ? map.prepareWorld(data, undefined, { maxLod: 0, dynamicView }) : null);
    if (!geom) return;

    if (chart === "timeline") {
      const playhead = opts?.playhead !== undefined ? opts.playhead : dynamicView.playhead ?? null;
      if (playhead != null && typeof AC.drawTimelinePlayhead === "function") {
        AC.drawTimelinePlayhead(ctx, c, geom, playhead, unit, opts);
      }
      return;
    }

    if (chart === "diagram") {
      const playhead =
        opts?.playhead !== undefined
          ? opts.playhead
          : dynamicView.playhead ?? (dynamicView.dialAngle != null ? { angle: dynamicView.dialAngle } : null);
      if (typeof AC.drawDiagramDynamicOverlay === "function" && (playhead != null || opts?.forceOverlay)) {
        let scene = opts?.scene || null;
        if (!scene && data?.geography && AC.diagramMod && typeof AC.diagramMod.buildScene === "function") {
          scene = AC.diagramMod.buildScene(c, data.geography, geom, data, { ...opts, dynamicView });
        }
        AC.drawDiagramDynamicOverlay(ctx, c, geom, scene, playhead, unit, opts);
      }
      return;
    }

    if (chart === "genealogy") {
      if (typeof AC.drawGenealogyDynamicOverlay === "function") {
        AC.drawGenealogyDynamicOverlay(ctx, c, geom, dynamicView, unit, opts);
        return;
      }
      const halo = c.dark ? c.paper : "#ffffff";
      const accent = c.ink ? c.pen : c.trim || "#e09c2b";
      if (dynamicView.mode === "era" && geom.eraRail && Array.isArray(geom.eraRail.stops)) {
        const idx = opts?.previewEraIndex ?? dynamicView.eraIndex;
        const stop = geom.eraRail.stops.find((s) => s.index === idx) || geom.eraRail.stops[idx];
        if (stop && Number.isFinite(stop.x)) {
          const sy = Number.isFinite(stop.y) ? stop.y : geom.eraRail.trackY;
          if (Number.isFinite(sy)) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(stop.x, sy, 8.5 * unit, 0, Math.PI * 2);
            ctx.strokeStyle = halo;
            ctx.lineWidth = 3.2 * unit;
            ctx.globalAlpha = 0.85;
            ctx.stroke();
            ctx.strokeStyle = accent;
            ctx.lineWidth = 1.8 * unit;
            ctx.globalAlpha = 1;
            ctx.stroke();
            ctx.restore();
          }
        }
      } else if (dynamicView.mode === "cone" && dynamicView.focusId && geom.nodeById) {
        const focusNode = typeof geom.nodeById.get === "function" ? geom.nodeById.get(dynamicView.focusId) : geom.nodeById[dynamicView.focusId];
        const r = focusNode?._rect;
        if (r && Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.w) && Number.isFinite(r.h)) {
          ctx.save();
          ctx.beginPath();
          if (typeof ctx.roundRect === "function") ctx.roundRect(r.x - 3.5, r.y - 3.5, r.w + 7, r.h + 7, 7);
          else ctx.rect(r.x - 3.5, r.y - 3.5, r.w + 7, r.h + 7);
          ctx.strokeStyle = halo;
          ctx.lineWidth = 3.6 * unit;
          ctx.globalAlpha = 0.82;
          ctx.stroke();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.0 * unit;
          ctx.globalAlpha = 0.96;
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // Ultra-fast (<0.3ms) decoupled hover-only canvas renderer (zero overlayCanvas redraws on mousemove!).
  // Accepts either a <canvas> element or an already-configured CanvasRenderingContext2D.
  function renderHoverLayer(target, c, hit, hoveredRouteIdx, journeyLayout, tx, opts = {}) {
    const isCanvas = !!(target && typeof target.getContext === "function");
    const ctx = isCanvas ? target.getContext("2d") : target;
    if (!ctx) return;
    ctx.save();
    if (isCanvas) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, target.width, target.height);
    }
    const dynOv = opts.dynamicOverlay || null;
    const dynView = opts.dynamicView || dynOv?.dynamicView || null;
    const playhead = opts.playhead !== undefined ? opts.playhead : dynOv?.playhead ?? dynView?.playhead ?? null;
    const hasDynOverlay = Boolean(
      dynOv ||
        (playhead != null && (opts.data || opts.geom || hit?.geom)) ||
        (dynView && (dynView.dialAngle != null || opts.forceDynamicOverlay) && (opts.data || opts.geom || hit?.geom)),
    );
    const peer = opts.peerHighlights || null;
    const hasPeer = Boolean(peer && (peer.places?.length || peer.eventIds?.size || peer.routeIndices?.size));
    if (!hit && !(hoveredRouteIdx >= 0 && journeyLayout) && !hasDynOverlay && !hasPeer) {
      ctx.restore();
      return;
    }
    if (tx) {
      const dprX = tx.dprX || tx.dpr || 1;
      const dprY = tx.dprY || tx.dpr || 1;
      ctx.setTransform(dprX, 0, 0, dprY, 0, 0);
      ctx.translate(tx.x || 0, tx.y || 0);
      ctx.scale(tx.scale || 1, tx.scale || 1);
      ctx.beginPath();
      ctx.rect(0, 0, world[2], world[3]);
      ctx.clip();
    }

    const haloColor = c.dark ? c.paper : "#ffffff";
    const unit = opts.unit || 1;
    const labelScale = opts.labelScale || 1;
    const isSurvey = !!opts.isSurvey;
    const showBadges = opts.showBadges !== false;
    const hasRoundRect = typeof ctx.roundRect === "function";

    if (hasDynOverlay) {
      const ovData = opts.data || dynOv?.data || null;
      const ovDynView = dynView || (playhead != null ? { playhead } : null);
      const ovGeom =
        opts.geom ||
        dynOv?.geom ||
        hit?.geom ||
        (ovData && map ? map.prepareWorld(ovData, undefined, ovDynView ? { maxLod: 0, dynamicView: ovDynView } : { maxLod: 0 }) : null);
      if (ovGeom && ovDynView) {
        drawDynamicOverlay(ctx, ovData, c, ovDynView, unit, {
          hoveredHit: hit,
          ...opts,
          geom: ovGeom,
          scene: opts.scene || dynOv?.scene || null,
          playhead,
        });
      }
    }

    // Match hoveredRouteIdx against leg.route._origIdx ?? leg.routeIdx (fixes muted-route legend hover mismatch!)
    if (hoveredRouteIdx >= 0 && journeyLayout) {
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      for (const leg of journeyLayout.legs) {
        const origIdx = leg.route?._origIdx ?? leg.routeIdx;
        if (origIdx !== hoveredRouteIdx) continue;
        ctx.beginPath();
        tracePoly(ctx, leg.pts, false);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = leg.width + 4.4 * unit;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        if (leg.dash) ctx.setLineDash(leg.dash);
        ctx.strokeStyle = leg.stroke;
        ctx.lineWidth = leg.width * 1.32;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    if ((hit?.kind === "gnode" || hit?.kind === "gedge" || hit?.kind === "gunion") && drawGenealogyHover) {
      drawGenealogyHover(ctx, c, hit, unit, opts);
      if (journeyLayout && opts.showBadges !== false && drawJourneysLayer) {
        drawJourneysLayer(ctx, c, journeyLayout, unit, { ...opts, badgesOnly: true });
      }
    } else if (hit?.kind === "gportal" && hit.portal) {
      const p = hit.portal;
      if (Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.w) && Number.isFinite(p.h)) {
        ctx.save();
        ctx.beginPath();
        const pad = 2 * unit;
        if (hasRoundRect) ctx.roundRect(p.x - pad, p.y - pad, p.w + pad * 2, p.h + pad * 2, 5);
        else ctx.rect(p.x - pad, p.y - pad, p.w + pad * 2, p.h + pad * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = 3.8 * unit;
        ctx.globalAlpha = 0.86;
        ctx.stroke();
        ctx.strokeStyle = c.ink ? c.pen : p.color || c.trim || "#e09c2b";
        ctx.lineWidth = 2.0 * unit;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.restore();
      }
    } else if (hit?.kind === "gerastop" && hit.stop) {
      const st = hit.stop;
      const sx = st.x;
      const sy = Number.isFinite(st.y) ? st.y : hit.geom?.eraRail?.trackY;
      if (Number.isFinite(sx) && Number.isFinite(sy)) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sx, sy, 8.5 * unit, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = 3.4 * unit;
        ctx.globalAlpha = 0.88;
        ctx.stroke();
        ctx.strokeStyle = c.ink ? c.pen : c.trim || "#e09c2b";
        ctx.lineWidth = 2.0 * unit;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.restore();
      }
    } else if (hit?.kind === "gbandhdr" && hit.rect) {
      const r = hit.rect;
      if (Number.isFinite(r.x) && Number.isFinite(r.y) && Number.isFinite(r.w) && Number.isFinite(r.h)) {
        ctx.save();
        ctx.beginPath();
        if (hasRoundRect) ctx.roundRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, 5);
        else ctx.rect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1);
        ctx.fillStyle = c.ink ? c.pen : hit.band?.tint || c.trim || "#e09c2b";
        ctx.globalAlpha = 0.12;
        ctx.fill();
        ctx.strokeStyle = c.ink ? c.pen : hit.band?.tint || c.trim || "#e09c2b";
        ctx.lineWidth = 1.5 * unit;
        ctx.globalAlpha = 0.85;
        ctx.stroke();
        ctx.restore();
      }
    } else if ((hit?.kind === "tevent" || hit?.kind === "tlink" || hit?.kind === "tspan" || hit?.kind === "tribbon") && drawTimelineHover) {
      drawTimelineHover(ctx, c, hit, unit, opts);
    } else if (hit?.kind === "ditem" && drawDiagramHover) {
      drawDiagramHover(ctx, c, hit, unit, opts);
    } else if (hit?.kind === "stop") {
      const b = hit.badge;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      if (!b.isRingAnchored) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, unit * 11, 0, Math.PI * 2);
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = unit * 4.0;
        ctx.globalAlpha = 0.9;
        ctx.stroke();
        ctx.strokeStyle = "#e09c2b";
        ctx.lineWidth = unit * 2.2;
        ctx.globalAlpha = 1;
        ctx.stroke();
      }
      if (showBadges) {
        ctx.beginPath();
        if (b.pillWidth > b.r * 2.05) {
          if (hasRoundRect) ctx.roundRect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2, b.halfH);
          else ctx.rect(b.u - b.halfW, b.v - b.halfH, b.pillWidth, b.r * 2);
        } else {
          ctx.arc(b.u, b.v, b.r, 0, Math.PI * 2);
        }
        ctx.strokeStyle = "#e09c2b";
        ctx.lineWidth = 2.4 * unit;
        ctx.stroke();
      }
    } else if (hit?.kind === "leg") {
      const leg = hit.leg;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      tracePoly(ctx, leg.pts, false);
      ctx.strokeStyle = haloColor;
      ctx.lineWidth = leg.width + 4.2 * unit;
      ctx.globalAlpha = 0.86;
      ctx.stroke();
      if (leg.dash) ctx.setLineDash(leg.dash);
      ctx.strokeStyle = leg.stroke;
      ctx.lineWidth = leg.width * 1.28;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (hit?.kind === "settlement") {
      const s = hit.settlement;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(labelScale, labelScale);
      if (c.layers.markers) {
        if (!s.suppressMarker) {
          drawSettlementMarker(ctx, c, s.fort, true, isSurvey, s.kind);
        } else {
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = 0.88;
          ctx.beginPath();
          ctx.arc(0, 0, ((s.bodyR || 10) + 4.5) / Math.max(0.25, labelScale), 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      if (s.label) {
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.font = `${c.font.weight} ${s.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = s.label.anchor === "end" ? "right" : s.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = s.tone?.halo || c.paper;
        ctx.lineWidth = s.tone?.haloWidth || (c.elevation ? 3.6 : 3.0);
        ctx.globalAlpha = 0.96;
        ctx.strokeText(s.name, s.label.ox, s.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(s.name, s.label.ox, s.label.oy);
      }
      ctx.restore();
    } else if (hit?.kind === "detail") {
      const d = hit.detail;
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.scale(labelScale, labelScale);
      if (c.layers.markers) drawDetailIcon(ctx, c, d.kind, true);
      if (d.label) {
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.font = `${d.label.italic ? "italic " : ""}${c.font.weight} ${d.label.fontSize}px ${c.font.face}`;
        ctx.textAlign = d.label.anchor === "end" ? "right" : d.label.anchor === "start" ? "left" : "center";
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.7;
        ctx.globalAlpha = 0.96;
        ctx.strokeText(d.name, d.label.ox, d.label.oy);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(d.name, d.label.ox, d.label.oy);
      }
      ctx.restore();
    }

    // Cross-pane highlights (Timeline <-> Map bidirectional hover/selection in split view)
    if (hasPeer) {
      if (peer.eventIds?.size && AC.drawTimelinePeerHighlights) {
        const tlGeom = opts.geom || dynOv?.geom || (opts.data && map ? map.prepareWorld(opts.data, undefined, { maxLod: 0, dynamicView: dynView || undefined }) : null);
        if (tlGeom) AC.drawTimelinePeerHighlights(ctx, c, tlGeom, peer, unit, opts.zoomRatio || 1, opts);
      }
      if (peer.routeIndices?.size && journeyLayout) {
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        for (const leg of journeyLayout.legs) {
          const origIdx = leg.route?._origIdx ?? leg.routeIdx;
          if (!peer.routeIndices.has(origIdx)) continue;
          ctx.beginPath();
          tracePoly(ctx, leg.pts, false);
          ctx.strokeStyle = haloColor;
          ctx.lineWidth = leg.width + 4.4 * unit;
          ctx.globalAlpha = 0.85;
          ctx.stroke();
          if (leg.dash) ctx.setLineDash(leg.dash);
          ctx.strokeStyle = leg.stroke;
          ctx.lineWidth = leg.width * 1.3;
          ctx.globalAlpha = 0.98;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
      if (peer.places?.length) {
        const hlCol = c.dark ? "#ffca64" : "#b83a22";
        const vb = opts.viewBox || [0, 0, world[2], world[3]];
        const vx0 = vb[0], vy0 = vb[1], vx1 = vb[0] + vb[2], vy1 = vb[1] + vb[3];
        const cx = (vx0 + vx1) / 2, cy = (vy0 + vy1) / 2;
        const rOuter = 16 * unit;
        const rInner = 8.5 * unit;
        const fs = 11.2 * unit;
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.textBaseline = "alphabetic";
        for (const pl of peer.places) {
          const inBounds = pl.x >= vx0 + 8 * unit && pl.x <= vx1 - 8 * unit && pl.y >= vy0 + 8 * unit && pl.y <= vy1 - 8 * unit;
          if (inBounds) {
            ctx.beginPath();
            ctx.arc(pl.x, pl.y, rOuter, 0, Math.PI * 2);
            ctx.fillStyle = hlCol;
            ctx.globalAlpha = pl.primary ? 0.18 : 0.11;
            ctx.fill();
            ctx.strokeStyle = haloColor;
            ctx.lineWidth = 4.2 * unit;
            ctx.globalAlpha = 0.92;
            ctx.beginPath();
            ctx.arc(pl.x, pl.y, rInner, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = hlCol;
            ctx.lineWidth = 2.1 * unit;
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.arc(pl.x, pl.y, rInner, 0, Math.PI * 2);
            ctx.stroke();
            const t0 = rInner + 2 * unit, t1 = rOuter + 2 * unit;
            ctx.beginPath();
            ctx.moveTo(pl.x - t1, pl.y); ctx.lineTo(pl.x - t0, pl.y);
            ctx.moveTo(pl.x + t0, pl.y); ctx.lineTo(pl.x + t1, pl.y);
            ctx.moveTo(pl.x, pl.y - t1); ctx.lineTo(pl.x, pl.y - t0);
            ctx.moveTo(pl.x, pl.y + t0); ctx.lineTo(pl.x, pl.y + t1);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(pl.x, pl.y, 2.8 * unit, 0, Math.PI * 2);
            ctx.fillStyle = hlCol;
            ctx.fill();
            const txt = pl.label || pl.name;
            if (txt) {
              ctx.font = `700 ${fs}px ${c.font.face}`;
              const tw = ctx.measureText(txt).width;
              const pw = tw + 14 * unit, ph = fs + 8 * unit;
              const px = Math.max(vx0 + 8 * unit, Math.min(vx1 - pw - 8 * unit, pl.x - pw / 2));
              const py = Math.max(vy0 + 8 * unit, pl.y - rOuter - ph - 6 * unit);
              ctx.beginPath();
              if (hasRoundRect) ctx.roundRect(px, py, pw, ph, 4 * unit);
              else ctx.rect(px, py, pw, ph);
              ctx.fillStyle = c.dark ? "rgba(14,24,36,0.94)" : "rgba(251,246,234,0.96)";
              ctx.globalAlpha = 0.96;
              ctx.fill();
              ctx.strokeStyle = hlCol;
              ctx.lineWidth = 1.25 * unit;
              ctx.stroke();
              ctx.fillStyle = c.pen;
              ctx.textAlign = "center";
              ctx.fillText(txt, px + pw / 2, py + ph - 5.2 * unit);
            }
          } else {
            const ang = Math.atan2(pl.y - cy, pl.x - cx);
            const margin = 22 * unit;
            const halfW = Math.max(10, (vx1 - vx0) / 2 - margin);
            const halfH = Math.max(10, (vy1 - vy0) / 2 - margin);
            const cos = Math.cos(ang), sin = Math.sin(ang);
            const txEdge = Math.abs(cos) > 1e-4 ? halfW / Math.abs(cos) : 1e9;
            const tyEdge = Math.abs(sin) > 1e-4 ? halfH / Math.abs(sin) : 1e9;
            const distEdge = Math.min(txEdge, tyEdge);
            const ex = cx + cos * distEdge, ey = cy + sin * distEdge;
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate(ang);
            ctx.fillStyle = hlCol;
            ctx.strokeStyle = haloColor;
            ctx.lineWidth = 1.8 * unit;
            ctx.globalAlpha = 0.95;
            ctx.beginPath();
            ctx.moveTo(9 * unit, 0);
            ctx.lineTo(-6 * unit, -6 * unit);
            ctx.lineTo(-3 * unit, 0);
            ctx.lineTo(-6 * unit, 6 * unit);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // Zero-allocation AABB + scalar distance hit tester.
  // Supports:
  //   1) Contract: hitTest(data, u, v, zoom, opts)
  //   2) Reader:   hitTest(wx, wy, scale, labelLayout, journeyLayout, opts)
  //   3) Legacy:   hitTest(wx, wy, data, jLayout, labelLayout, scale, opts)
  function hitTest(arg1, arg2, arg3, arg4, arg5, arg6 = true, arg7 = true) {
    let wx, wy, scale, labelLayout, journeyLayout, opts, worldData = null;
    if (typeof arg1 === "object" && arg1 !== null) {
      worldData = arg1;
      wx = arg2;
      wy = arg3;
      scale = typeof arg4 === "number" && arg4 > 0 ? arg4 : 1;
      opts = arg5;
      labelLayout = typeof opts === "object" && opts ? opts.labelLayout || null : null;
      journeyLayout = typeof opts === "object" && opts ? opts.journeyLayout || null : null;
    } else if (typeof arg3 === "object" && arg3 !== null && typeof arg6 === "number") {
      wx = arg1;
      wy = arg2;
      worldData = arg3;
      journeyLayout = arg4;
      labelLayout = arg5;
      scale = arg6 || 1;
      opts = arg7;
    } else {
      wx = arg1;
      wy = arg2;
      scale = typeof arg3 === "number" && arg3 > 0 ? arg3 : 1;
      labelLayout = arg4;
      journeyLayout = arg5;
      opts = arg6;
      worldData = typeof opts === "object" && opts ? opts.data || null : null;
    }

    const showRoutes = typeof opts === "object" && opts ? opts.routes !== false : true;
    const showBadges = typeof opts === "object" && opts ? opts.badges !== false : opts !== false;
    const showSettlements = typeof opts === "object" && opts ? opts.settlements !== false : true;
    const showDetails = typeof opts === "object" && opts ? opts.zoomLandmarks !== false : true;

    // 1. Badges & stop pins
    if (journeyLayout && showRoutes) {
      const pinTol = Math.max(8 / scale, 6);
      const pinTolSq = pinTol * pinTol;
      const badgePad = 3 / scale;
      for (let i = journeyLayout.badges.length - 1; i >= 0; i--) {
        const b = journeyLayout.badges[i];
        if (
          showBadges &&
          wx >= b.u - b.halfW - badgePad &&
          wx <= b.u + b.halfW + badgePad &&
          wy >= b.v - b.halfH - badgePad &&
          wy <= b.v + b.halfH + badgePad
        ) {
          return { kind: "stop", badge: b };
        }
        const dx = wx - b.x, dy = wy - b.y;
        if (dx * dx + dy * dy <= pinTolSq) {
          return { kind: "stop", badge: b };
        }
      }

      // 2. Route legs: precomputed AABB reject FIRST, then GC-free scalar distToSegSqVal
      const legTol = Math.max(8 / scale, 4.5);
      const legTolSq = legTol * legTol;
      for (let i = journeyLayout.legs.length - 1; i >= 0; i--) {
        const leg = journeyLayout.legs[i];
        if (
          leg.minX !== undefined &&
          (wx < leg.minX - legTol || wx > leg.maxX + legTol || wy < leg.minY - legTol || wy > leg.maxY + legTol)
        ) {
          continue;
        }
        const pts = leg.pts;
        for (let j = 1; j < pts.length; j++) {
          const d2 = distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]);
          if (d2 <= legTolSq) {
            return {
              kind: "leg",
              leg,
              routeIdx: leg.route?._origIdx ?? leg.routeIdx,
              legIdx: leg.legIdx,
            };
          }
        }
      }
    }

    // 2.5 Interactive Genealogy (era stops, portals, nodes, unions, edges, band headers),
    // Timeline (events, links, spans, ribbons) & Analytical Diagrams (hits)
    let diagramGeom = typeof opts === "object" && opts ? opts.geom || null : null;
    if (!diagramGeom && worldData && map) {
      const ch = worldData.geography?.chart || "land";
      if (ch === "genealogy" || ch === "timeline" || ch === "diagram") {
        const dynView = typeof opts === "object" && opts ? opts.dynamicView || null : null;
        diagramGeom = map.prepareWorld(
          worldData,
          undefined,
          dynView ? { maxLod: 0, dynamicView: dynView } : { maxLod: 0 },
        );
        if (
          ch === "diagram" &&
          (!diagramGeom.hits || !diagramGeom.hits.length) &&
          AC.diagramMod &&
          typeof AC.diagramMod.buildScene === "function"
        ) {
          const optStyle = typeof opts === "object" && opts ? opts.style : null;
          const styleObj =
            (typeof optStyle === "string" ? worldData.styles?.[optStyle] : optStyle) ||
            (worldData.styles ? Object.values(worldData.styles)[0] : null);
          if (styleObj) {
            AC.diagramMod.buildScene(styleObj, worldData.geography, diagramGeom, worldData, {
              ...(typeof opts === "object" && opts ? opts : {}),
              dynamicView: dynView,
            });
          }
        }
      }
    }
    if (diagramGeom && showSettlements) {
      const zoomRatio = typeof opts === "object" && opts && opts.zoomRatio ? opts.zoomRatio : 1;
      const showNetworks = typeof opts === "object" && opts ? opts.networks !== false : true;
      const showOverlays = typeof opts === "object" && opts ? opts.genealogyOverlays !== false : true;
      if (diagramGeom._chart === "genealogy") {
        // 2.5a Era Axis Rail stops ("era" mode)
        const eraRail = diagramGeom.eraRail;
        if (eraRail && Array.isArray(eraRail.stops) && eraRail.stops.length) {
          const stopTol = Math.max(12 / scale, 10);
          const stopTolSq = stopTol * stopTol;
          for (let i = eraRail.stops.length - 1; i >= 0; i--) {
            const st = eraRail.stops[i];
            if (!st || !Number.isFinite(st.x)) continue;
            const sy = Number.isFinite(st.y) ? st.y : eraRail.trackY;
            if (!Number.isFinite(sy)) continue;
            const dx = wx - st.x, dy = wy - sy;
            if (dx * dx + dy * dy <= stopTolSq) {
              const idx = st.index ?? i;
              return { kind: "gerastop", stop: st, index: idx, eraIndex: idx, geom: diagramGeom };
            }
          }
          if (
            Number.isFinite(eraRail.x) &&
            Number.isFinite(eraRail.y) &&
            Number.isFinite(eraRail.w) &&
            Number.isFinite(eraRail.h) &&
            wx >= eraRail.x - 6 &&
            wx <= eraRail.x + eraRail.w + 6 &&
            wy >= eraRail.y - 4 &&
            wy <= eraRail.y + eraRail.h + 4
          ) {
            let bestStop = null;
            let bestIdx = -1;
            let bestDx = Infinity;
            for (let i = 0; i < eraRail.stops.length; i++) {
              const st = eraRail.stops[i];
              if (!st || !Number.isFinite(st.x)) continue;
              const d = Math.abs(wx - st.x);
              if (d < bestDx) {
                bestDx = d;
                bestStop = st;
                bestIdx = st.index ?? i;
              }
            }
            const pitch = eraRail.stops.length > 1 ? eraRail.w / (eraRail.stops.length - 1) : 40;
            if (bestStop && bestDx <= Math.max(20, pitch * 0.45)) {
              return { kind: "gerastop", stop: bestStop, index: bestIdx, eraIndex: bestIdx, geom: diagramGeom };
            }
          }
        }
        // 2.5b External Portal Pills ("panel" mode)
        if (Array.isArray(diagramGeom.portals) && diagramGeom.portals.length) {
          const pPad = Math.max(3 / scale, 2);
          for (let i = diagramGeom.portals.length - 1; i >= 0; i--) {
            const p = diagramGeom.portals[i];
            if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.w) || !Number.isFinite(p.h)) {
              continue;
            }
            if (wx >= p.x - pPad && wx <= p.x + p.w + pPad && wy >= p.y - pPad && wy <= p.y + p.h + pPad) {
              return { kind: "gportal", portal: p, geom: diagramGeom };
            }
          }
        }
        // 2.5c Genealogy Cards
        if (diagramGeom.nodes) {
          const pad = Math.max(3 / scale, 2);
          for (let i = diagramGeom.nodes.length - 1; i >= 0; i--) {
            const n = diagramGeom.nodes[i];
            if (n._hidden) continue;
            if ((n.minZoom ?? 1) > zoomRatio) continue;
            const r = n._rect;
            if (r && wx >= r.x - pad && wx <= r.x + r.w + pad && wy >= r.y - pad && wy <= r.y + r.h + pad) {
              return { kind: "gnode", node: n, geom: diagramGeom };
            }
          }
        }
        if (showNetworks && diagramGeom.unions) {
          const uTol = Math.max(9 / scale, 7.5);
          const uTolSq = uTol * uTol;
          for (let i = diagramGeom.unions.length - 1; i >= 0; i--) {
            const u = diagramGeom.unions[i];
            if (u._hidden || !u.at) continue;
            const dx = wx - u.at[0], dy = wy - u.at[1];
            if (dx * dx + dy * dy <= uTolSq) return { kind: "gunion", union: u, geom: diagramGeom };
          }
        }
        if (showNetworks && diagramGeom.edges) {
          const forceOnto = diagramGeom._dynamic?.edgeLens === "ontological";
          const mTol = Math.max(9 / scale, 7.5);
          const mTolSq = mTol * mTol;
          for (let i = diagramGeom.edges.length - 1; i >= 0; i--) {
            const e = diagramGeom.edges[i];
            if (e._hidden) continue;
            if ((e.minZoom ?? 1) > zoomRatio) continue;
            if (e._overlay && !showOverlays && !forceOnto) continue;
            if (e.mid) {
              const dx = wx - e.mid[0], dy = wy - e.mid[1];
              if (dx * dx + dy * dy <= mTolSq) return { kind: "gedge", edge: e, geom: diagramGeom };
            }
          }
          const eTol = Math.max(6 / scale, 4.5);
          const eTolSq = eTol * eTol;
          for (let i = diagramGeom.edges.length - 1; i >= 0; i--) {
            const e = diagramGeom.edges[i];
            if (e._hidden) continue;
            if ((e.minZoom ?? 1) > zoomRatio) continue;
            if (e._overlay && !showOverlays && !forceOnto) continue;
            const pts = e.pts;
            if (!pts || pts.length < 2) continue;
            for (let j = 1; j < pts.length; j++) {
              if (distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]) <= eTolSq) {
                return { kind: "gedge", edge: e, geom: diagramGeom };
              }
            }
          }
        }
        // 2.5d Band Header Bars ("atlas" mode -> click to zoom into "panel" mode)
        const isAtlasMode = !diagramGeom._dynamic || !diagramGeom._dynamic.mode || diagramGeom._dynamic.mode === "atlas";
        if (isAtlasMode && Array.isArray(diagramGeom.bands) && diagramGeom.bands.length) {
          const hdrH = 24;
          for (let i = diagramGeom.bands.length - 1; i >= 0; i--) {
            const b = diagramGeom.bands[i];
            if (!b || !b.id) continue;
            const left = b.left ?? b.x;
            const top = b.top ?? b.y;
            const right = b.right ?? (left !== undefined && b.w !== undefined ? left + b.w : undefined);
            const bottom = b.bottom ?? (top !== undefined && b.h !== undefined ? top + b.h : undefined);
            if (!Number.isFinite(left) || !Number.isFinite(right) || !Number.isFinite(top) || !Number.isFinite(bottom)) {
              continue;
            }
            const h = Math.min(hdrH, Math.max(12, bottom - top));
            if (wx >= left && wx <= right && wy >= top && wy <= top + h) {
              return {
                kind: "gbandhdr",
                band: b,
                panelId: b.id,
                rect: { x: left, y: top, w: right - left, h },
                geom: diagramGeom,
              };
            }
          }
        }
      } else if (diagramGeom._chart === "timeline" && diagramGeom.events) {
        const tol = Math.max(9 / scale, Math.min(6, 6 / Math.pow(Math.max(1, zoomRatio), 0.45)));
        const lodTol = Math.min(tol, Math.max(5.5 / scale, 3.8));
        const evList = diagramGeom.events;
        const evLen = evList.length;

        // Build cached 40x40 spatial hit grid on large timelines (> 128 events) so Malazan-scale (16,965 events) hitTest runs <0.1ms/call.
        let hitGrid = diagramGeom._hitGrid;
        if (evLen > 128 && (!hitGrid || hitGrid.len !== evLen)) {
          const CELL = 40;
          const gW = Math.ceil(world[2] / CELL) + 1;
          const gH = Math.ceil(world[3] / CELL) + 1;
          const ptBuckets = new Array(gW * gH);
          const restingEvents = [];
          const staticBoxEvents = [];
          for (let i = 0; i < evLen; i++) {
            const ev = evList[i];
            if (!ev._lodDetail) restingEvents.push(ev);
            else if (ev._labelBox || ev._hitBox) staticBoxEvents.push(ev);
            if (!ev.at) continue;
            const gx = Math.max(0, Math.min(gW - 1, Math.floor(ev.at[0] / CELL)));
            const gy = Math.max(0, Math.min(gH - 1, Math.floor(ev.at[1] / CELL)));
            const bi = gy * gW + gx;
            const b = ptBuckets[bi];
            if (!b) ptBuckets[bi] = [ev];
            else b.push(ev);
          }
          hitGrid = { CELL, gW, gH, ptBuckets, restingEvents, staticBoxEvents, len: evLen };
          diagramGeom._hitGrid = hitGrid;
        }

        // Pass 1: nearest event marker center within tolerance (tighter radius on micro LOD dots so they never steal clicks from adjacent 1x labels).
        let bestEv = null;
        let bestD2 = Infinity;
        const testEvPt = (ev) => {
          if (ev._hidden || !ev.at) return;
          if (ev._lodDetail && ev._liveVisible === false) return;
          if (!ev._liveVisible && (ev._effMinZoom ?? ev.minZoom ?? 1) > zoomRatio) return;
          const rTol = ev._lodDetail ? lodTol : tol;
          const dx = wx - ev.at[0], dy = wy - ev.at[1];
          const d2 = dx * dx + dy * dy;
          if (d2 <= rTol * rTol && d2 < bestD2) {
            bestD2 = d2;
            bestEv = ev;
          }
        };
        if (hitGrid) {
          const { CELL, gW, gH, ptBuckets } = hitGrid;
          const gx0 = Math.max(0, Math.min(gW - 1, Math.floor((wx - tol) / CELL)));
          const gx1 = Math.max(0, Math.min(gW - 1, Math.floor((wx + tol) / CELL)));
          const gy0 = Math.max(0, Math.min(gH - 1, Math.floor((wy - tol) / CELL)));
          const gy1 = Math.max(0, Math.min(gH - 1, Math.floor((wy + tol) / CELL)));
          for (let gy = gy0; gy <= gy1; gy++) {
            const rowOff = gy * gW;
            for (let gx = gx0; gx <= gx1; gx++) {
              const b = ptBuckets[rowOff + gx];
              if (!b) continue;
              for (let i = b.length - 1; i >= 0; i--) testEvPt(b[i]);
            }
          }
        } else {
          for (let i = evLen - 1; i >= 0; i--) testEvPt(evList[i]);
        }
        if (bestEv) return { kind: "tevent", event: bestEv, geom: diagramGeom };

        // Pass 1b: numbered cluster ring hit test (fixes dead zoom-1 clusters!).
        if (diagramGeom.clusters?.length) {
          for (let i = diagramGeom.clusters.length - 1; i >= 0; i--) {
            const cl = diagramGeom.clusters[i];
            if (!cl.at || (cl.minZoom && zoomRatio >= cl.minZoom)) continue;
            const dx = wx - cl.at[0], dy = wy - cl.at[1];
            const lb = cl.labelBox;
            const inLabel = lb && wx >= lb[0] - 2 && wx <= lb[2] + 2 && wy >= lb[1] - 2 && wy <= lb[3] + 2;
            if (dx * dx + dy * dy <= 11 * 11 || inLabel) {
              const leadEv = cl.eventIds?.length ? diagramGeom.eventById?.get(cl.eventIds[0]) : null;
              if (leadEv) return { kind: "tevent", event: leadEv, cluster: cl, geom: diagramGeom };
            }
          }
        }

        // Pass 2: exact label rectangle hit test (prefers live zoomed _liveLabelBox, then _labelBox / _hitBox).
        const pad = Math.min(3 / scale, 2.5);
        const testEvBox = (ev) => {
          if (ev._hidden || !ev.at) return false;
          if (ev._lodDetail && ev._liveVisible === false) return false;
          if (!ev._liveVisible && (ev._effMinZoom ?? ev.minZoom ?? 1) > zoomRatio) return false;
          const lb = ev._liveLabelBox || ev._labelBox || ev._hitBox;
          return Boolean(lb && wx >= lb[0] - pad && wx <= lb[2] + pad && wy >= lb[1] - pad && wy <= lb[3] + pad);
        };
        if (hitGrid && evLen > 512) {
          const liveLbl = diagramGeom._liveLabeledEvents;
          if (liveLbl) {
            for (let i = liveLbl.length - 1; i >= 0; i--) {
              if (testEvBox(liveLbl[i])) return { kind: "tevent", event: liveLbl[i], geom: diagramGeom };
            }
          }
          const restEvs = hitGrid.restingEvents;
          for (let i = restEvs.length - 1; i >= 0; i--) {
            if (testEvBox(restEvs[i])) return { kind: "tevent", event: restEvs[i], geom: diagramGeom };
          }
          if (!liveLbl && hitGrid.staticBoxEvents.length) {
            const stEvs = hitGrid.staticBoxEvents;
            for (let i = stEvs.length - 1; i >= 0; i--) {
              if (testEvBox(stEvs[i])) return { kind: "tevent", event: stEvs[i], geom: diagramGeom };
            }
          }
        } else {
          for (let i = evLen - 1; i >= 0; i--) {
            if (testEvBox(evList[i])) return { kind: "tevent", event: evList[i], geom: diagramGeom };
          }
        }

        // Pass 3: zero-allocation link hit test (lodLinks then resting links; avoids spread-array allocation on every mousemove!).
        if (showNetworks && (diagramGeom.links?.length || diagramGeom.lodLinks?.length)) {
          const lTol = Math.max(7 / scale, 5);
          const lTolSq = lTol * lTol;
          const midTolSq = (lTol + 2) * (lTol + 2);
          const testLinkList = (list) => {
            if (!list?.length) return null;
            for (let i = list.length - 1; i >= 0; i--) {
              const l = list[i];
              if (l._hidden && !l._lodDetail) continue;
              if (l._lodDetail && !l._liveVisible) continue;
              if ((l._effMinZoom ?? l.minZoom ?? 1) > zoomRatio) continue;
              if (l.mid) {
                const dx = wx - l.mid[0], dy = wy - l.mid[1];
                if (dx * dx + dy * dy <= midTolSq) return { kind: "tlink", link: l, geom: diagramGeom };
              }
              const pts = l.pts;
              if (!pts || pts.length < 2) continue;
              for (let j = 1; j < pts.length; j++) {
                if (distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]) <= lTolSq) {
                  return { kind: "tlink", link: l, geom: diagramGeom };
                }
              }
            }
            return null;
          };
          if (zoomRatio > 1.05) {
            const lodHit = testLinkList(diagramGeom._liveLodLinks !== undefined ? diagramGeom._liveLodLinks : diagramGeom.lodLinks);
            if (lodHit) return lodHit;
          }
          const linkHit = testLinkList(diagramGeom.links);
          if (linkHit) return linkHit;
        }
        if (showNetworks && diagramGeom.spans) {
          for (let i = diagramGeom.spans.length - 1; i >= 0; i--) {
            const s = diagramGeom.spans[i];
            if (s._hidden) continue;
            if ((s.minZoom ?? 1) > zoomRatio) continue;
            const b = s._box;
            if (b && wx >= b[0] && wx <= b[2] && wy >= b[1] && wy <= b[3]) {
              return { kind: "tspan", span: s, geom: diagramGeom };
            }
          }
        }
        if (diagramGeom.ribbons) {
          const rTol = Math.max(6 / scale, 4.5);
          const rTolSq = rTol * rTol;
          for (let i = diagramGeom.ribbons.length - 1; i >= 0; i--) {
            const rb = diagramGeom.ribbons[i];
            if (rb._hidden) continue;
            const pts = rb.pts;
            if (!pts || pts.length < 2) continue;
            for (let j = 1; j < pts.length; j++) {
              if (distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]) <= rTolSq) {
                return { kind: "tribbon", ribbon: rb, geom: diagramGeom };
              }
            }
          }
        }
      } else if (diagramGeom._chart === "diagram" && Array.isArray(diagramGeom.hits)) {
        const pad = Math.max(2.5 / scale, 1.5);
        let fallbackHit = null;
        for (let i = diagramGeom.hits.length - 1; i >= 0; i--) {
          const h = diagramGeom.hits[i];
          if (h._hidden) continue;
          let matched = false;
          if (h.shape === "circle") {
            const dx = wx - h.cx, dy = wy - h.cy;
            const rr = h.r + pad;
            matched = dx * dx + dy * dy <= rr * rr;
          } else if (h.shape === "line") {
            const reach = Math.max(6 / scale, 5) ** 2;
            matched = h.pts.some((p, j) => j && distToSegSqVal(wx, wy, ...h.pts[j - 1], ...p) <= reach);
          } else {
            matched = wx >= h.x - pad && wx <= h.x + h.w + pad && wy >= h.y - pad && wy <= h.y + h.h + pad;
          }
          if (matched) {
            if (h.meta?.priority === "active") return { kind: "ditem", item: h, geom: diagramGeom };
            if (!fallbackHit) fallbackHit = { kind: "ditem", item: h, geom: diagramGeom };
          }
        }
        if (fallbackHit) return fallbackHit;
      }
    }

    // 3. Settlements & zoom-revealed detail landmarks
    if (labelLayout) {
      if (showSettlements) {
        const sTol = Math.max(10 / scale, 6);
        const sTolSq = sTol * sTol;
        for (let i = 0; i < labelLayout.settlements.length; i++) {
          const s = labelLayout.settlements[i];
          const dx = wx - s.x, dy = wy - s.y;
          if (dx * dx + dy * dy <= sTolSq) return { kind: "settlement", settlement: s };
          if (s.label) {
            const lb = s.label.lb;
            if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "settlement", settlement: s };
          }
        }
      }
      if (showDetails) {
        const dTol = Math.max(8 / scale, 4.5);
        const dTolSq = dTol * dTol;
        const details = labelLayout.details || [];
        for (let i = 0; i < details.length; i++) {
          const d = details[i];
          const dx = wx - d.x, dy = wy - d.y;
          if (dx * dx + dy * dy <= dTolSq) return { kind: "detail", detail: d };
          if (d.label) {
            const lb = d.label.lb;
            if (wx >= lb[0] && wx <= lb[2] && wy >= lb[1] && wy <= lb[3]) return { kind: "detail", detail: d };
          }
        }
      }
      // 4. Painted names and captions that have something to tell
      const tPad = Math.max(3 / scale, 2);
      for (const t of labelLayout.titles || []) {
        const b = t.aabb;
        if (!t.opens || wx < b[0] - tPad || wx > b[2] + tPad || wy < b[1] - tPad || wy > b[3] + tPad) continue;
        const rad = ((t.angle || 0) * Math.PI) / 180;
        if (Math.abs(rad) < 0.14 || Math.abs((wx - t.x) * Math.sin(rad) - (wy - t.y) * Math.cos(rad)) < t.st.fontSize * 0.9) return { kind: "title", title: t };
      }
    }
    return null;
  }

  // Safe, zero-double-allocation high-res PNG exporter via Canvas2D with striped rendering for large plates
  // and automatic mobile/WebKit pixel-area capping. Always zeros temporary canvases in finally.
  async function exportTiledPNG(data, styleId, opts = {}) {
    const c = data.styles[styleId];
    if (!c) throw new Error(`Unknown style ${styleId}`);
    const chart = c.diagram
      ? "diagram"
      : c.genealogy
        ? "genealogy"
        : c.timeline
          ? "timeline"
          : c.elevation
            ? "elevation"
            : c.star
              ? "stars"
              : data.geography?.chart || "land";
    const box = opts.box || world;
    const bw = Math.max(1, box[2]);
    const bh = Math.max(1, box[3]);
    const targetEdge = opts.size || opts.longEdge || 4096;
    const rawScale = targetEdge / Math.max(bw, bh);
    let outW = opts.width || Math.max(1, Math.round(bw * rawScale));
    let outH = opts.height || Math.max(1, Math.round(bh * rawScale));

    const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
    const isMobileOrWebKit =
      /iPhone|iPad|iPod|Mobile|Android/i.test(ua) || (/Safari/i.test(ua) && !/Chrome|Chromium|Edg/i.test(ua));
    const maxArea = opts.maxPixels || (isMobileOrWebKit ? 16_000_000 : 64_000_000);
    let capped = false;
    if (outW * outH > maxArea) {
      const shrink = Math.sqrt(maxArea / (outW * outH));
      outW = Math.max(1, Math.floor(outW * shrink));
      outH = Math.max(1, Math.floor(outH * shrink));
      capped = true;
    }

    const disp = opts.displayOpts || opts.display || null;
    const isFullWorld =
      Math.abs(box[0] - world[0]) < 1 &&
      Math.abs(box[1] - world[1]) < 1 &&
      Math.abs(box[2] - world[2]) < 1 &&
      Math.abs(box[3] - world[3]) < 1;
    const zoomRatio = data.geography?.standard === 4 && opts.zoomRatio
      ? opts.zoomRatio : Math.max(1, world[2] / bw);
    const targetLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const dynView = opts?.dynamicView || null;
    const prepOpts = dynView
      ? { maxLod: targetLod, dynamicView: dynView, ...(opts.dynamicKey ? { dynamicKey: opts.dynamicKey } : {}) }
      : { maxLod: targetLod };
    const geom = map.prepareWorld(data, chart, prepOpts);
    const sx = outW / bw;
    const sy = outH / bh;
    const pxPerWorld = Math.max(sx, sy);
    const skipOrnaments = opts.skipOrnaments !== undefined ? Boolean(opts.skipOrnaments) : !isFullWorld;
    const survey = !!data.geography?.survey;

    const outCanvas = document.createElement("canvas");
    outCanvas.width = outW;
    outCanvas.height = outH;
    try {
      const ctx = outCanvas.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, outW, outH);

      // Render base plate in clipped horizontal stripes when total pixel area > 8M px to bound peak GPU command buffer
      // with ZERO duplicate giant offscreen canvas allocations.
      const stripeArea = 4_000_000;
      const stripePxH = outW * outH > 8_000_000 ? Math.max(256, Math.floor(stripeArea / outW)) : outH;
      for (let py0 = 0; py0 < outH; py0 += stripePxH) {
        const bandH = Math.min(stripePxH, outH - py0);
        const wy0 = box[1] + (py0 / outH) * bh;
        const wy1 = box[1] + ((py0 + bandH) / outH) * bh;
        const stripeView = [box[0], wy0, box[0] + bw, wy1];
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, py0, outW, bandH);
        ctx.clip();
        ctx.scale(sx, sy);
        ctx.translate(-box[0], -box[1]);
        const drawOpts = {
          zoomRatio,
          pxPerWorld,
          displayOpts: disp,
          skipOrnaments,
          viewBox: stripeView,
          ...(opts.activeOverlays !== undefined ? { activeOverlays: opts.activeOverlays } : {}),
          ...(opts.hiddenOverlays !== undefined ? { hiddenOverlays: opts.hiddenOverlays } : {}),
          ...(dynView ? { dynamicView: dynView } : {}),
          ...(opts.activeBooks ? { activeBooks: opts.activeBooks } : {}),
          ...(opts.playhead ? { playhead: opts.playhead } : {}),
        };
        if (chart === "stars") drawSkyBase(ctx, c, data, geom, stripeView, drawOpts);
        else if (chart === "elevation") drawElevationBase(ctx, c, data, geom, stripeView, drawOpts);
        else if (chart === "genealogy" && drawGenealogyBase) drawGenealogyBase(ctx, c, data, geom, stripeView, drawOpts);
        else if (chart === "timeline" && drawTimelineBase) drawTimelineBase(ctx, c, data, geom, stripeView, drawOpts);
        else if (chart === "diagram" && drawDiagramBase) drawDiagramBase(ctx, c, data, geom, stripeView, drawOpts);
        else drawLandBase(ctx, c, data, geom, stripeView, opts.reliefImg || null, drawOpts);
        ctx.restore();
      }

      // Draw crisp vector labels & journey routes across full output bounds (zero text seam clipping)
      const fullView = [box[0], box[1], box[0] + bw, box[1] + bh];
      const labelScale =
        opts.labelScale ?? Math.min(1, (data.layout?.printLabelBase ?? 0.25) + Math.max(bw, bh * 1.45) / 1250);
      const showDetails =
        opts.showDetails ??
        (disp ? disp.zoomLandmarks !== false && disp.labels !== false && zoomRatio >= 1.7 : zoomRatio >= 1.7);
      const labelLayout =
        opts.labelLayout !== undefined
          ? opts.labelLayout
          : labelsMod && (!disp || disp.labels !== false)
            ? labelsMod.layout(c, data.places, box, labelScale, {
                zoomRatio,
                showDetails,
                survey,
                displayOpts: disp,
                peaks: geom.peaks,
                trees: geom.trees,
                roads: geom.roadGeoms,
                lanes: geom.laneGeoms,
                lines: geom.lineGeoms,
                diagramStops: geom.diagramStops,
              })
            : null;

      ctx.save();
      ctx.scale(sx, sy);
      ctx.translate(-box[0], -box[1]);
      if (labelLayout) {
        drawLabelsLayer(ctx, c, labelLayout, fullView, labelScale, null, null, survey);
      }

      if (chart === "timeline" && zoomRatio > 1.05 && typeof AC.drawTimelineLOD === "function") {
        AC.drawTimelineLOD(ctx, c, data, geom, box, {
          zoomRatio,
          activeOverlays: opts.activeOverlays,
          activeBooks: opts.activeBooks || null,
          displayOpts: disp,
          focusEventIds: opts.focusEventIds || null,
        });
      }

      const exportPlayhead = opts.playhead !== undefined ? opts.playhead : dynView?.playhead ?? null;
      const exportUnit = opts.unit ?? Math.min(1.12, Math.max(0.078, Math.max(bw, bh) / 1100));
      if (exportPlayhead != null || dynView?.dialAngle != null) {
        if (chart === "timeline" && exportPlayhead != null && typeof AC.drawTimelinePlayhead === "function") {
          AC.drawTimelinePlayhead(ctx, c, geom, exportPlayhead, exportUnit, { displayOpts: disp });
        } else {
          drawDynamicOverlay(ctx, data, c, dynView || { playhead: exportPlayhead }, exportUnit, {
            geom,
            displayOpts: disp,
            playhead: exportPlayhead,
          });
        }
      }

      const routes = opts.routes || [];
      const showRoutes = !disp || disp.routes !== false;
      if (showRoutes && routes.length && trips) {
        const unit = exportUnit;
        const jLayout =
          opts.journeyLayout ||
          trips.compute(data, routes, c, unit, {
            active: opts.active ?? -1,
            activeRoute: opts.activeRoute ?? 0,
            allNames: opts.allNames || trips.keys(routes),
            box,
            labelScale,
            labelLayout,
            badgeMode: opts.badgeMode || "letters",
            forceLetters: opts.forceLetters ?? true,
            buildSvgPaths: false,
          });
        drawJourneysLayer(ctx, c, jLayout, unit, { displayOpts: disp, zoomRatio });
      }
      ctx.restore();

      const blob =
        typeof outCanvas.toBlob === "function"
          ? await new Promise((resolve) => outCanvas.toBlob(resolve, "image/png"))
          : null;
      return { blob, width: outW, height: outH, capped };
    } finally {
      outCanvas.width = 0;
      outCanvas.height = 0;
    }
  }

  AC.renderBasePlate = renderBasePlate;
  AC.renderThumbnail = renderThumbnail;
  AC.renderHoverLayer = renderHoverLayer;
  AC.drawHoverLayer = renderHoverLayer;
  AC.drawDynamicOverlay = drawDynamicOverlay;
  AC.hitTest = hitTest;
  AC.exportTiledPNG = exportTiledPNG;
})(_AtlasCanvasInternals);

const AtlasCanvas = Object.assign(_AtlasCanvasInternals.finalize(), {
  drawDynamicOverlay: _AtlasCanvasInternals.drawDynamicOverlay,
  drawTimelineLOD: _AtlasCanvasInternals.drawTimelineLOD,
  drawTimelinePeerHighlights: _AtlasCanvasInternals.drawTimelinePeerHighlights,
});
if (typeof module !== "undefined") module.exports = AtlasCanvas;
