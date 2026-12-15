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
    const geom = map.prepareWorld(data, chart, { maxLod: targetLod });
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
    if (!hit && !(hoveredRouteIdx >= 0 && journeyLayout)) {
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
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = c.elevation ? 3.6 : 3.0;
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
    ctx.restore();
  }

  // Zero-allocation AABB + scalar distance hit tester.
  // Supports canonical (wx, wy, scale, labelLayout, journeyLayout, opts) AND (wx, wy, data, jLayout, labelLayout, scale, opts).
  function hitTest(wx, wy, arg3, arg4, arg5, arg6 = true, arg7 = true) {
    let scale, labelLayout, journeyLayout, opts;
    if (typeof arg3 === "object" && arg3 !== null && typeof arg6 === "number") {
      journeyLayout = arg4;
      labelLayout = arg5;
      scale = arg6 || 1;
      opts = arg7;
    } else {
      scale = typeof arg3 === "number" && arg3 > 0 ? arg3 : 1;
      labelLayout = arg4;
      journeyLayout = arg5;
      opts = arg6;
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

    // 2.5 Interactive Genealogy (nodes, unions, edges) & Timeline (events, links, spans, ribbons)
    const diagramGeom = typeof opts === "object" && opts ? opts.geom : null;
    if (diagramGeom && showSettlements) {
      const zoomRatio = typeof opts === "object" && opts && opts.zoomRatio ? opts.zoomRatio : 1;
      const showNetworks = typeof opts === "object" && opts ? opts.networks !== false : true;
      const showOverlays = typeof opts === "object" && opts ? opts.genealogyOverlays !== false : true;
      if (diagramGeom._chart === "genealogy" && diagramGeom.nodes) {
        const pad = Math.max(3 / scale, 2);
        for (let i = diagramGeom.nodes.length - 1; i >= 0; i--) {
          const n = diagramGeom.nodes[i];
          if ((n.minZoom ?? 1) > zoomRatio) continue;
          const r = n._rect;
          if (wx >= r.x - pad && wx <= r.x + r.w + pad && wy >= r.y - pad && wy <= r.y + r.h + pad) {
            return { kind: "gnode", node: n, geom: diagramGeom };
          }
        }
        if (showNetworks && diagramGeom.unions) {
          const uTol = Math.max(9 / scale, 7.5);
          const uTolSq = uTol * uTol;
          for (let i = diagramGeom.unions.length - 1; i >= 0; i--) {
            const u = diagramGeom.unions[i];
            const dx = wx - u.at[0], dy = wy - u.at[1];
            if (dx * dx + dy * dy <= uTolSq) return { kind: "gunion", union: u, geom: diagramGeom };
          }
        }
        if (showNetworks && diagramGeom.edges) {
          const mTol = Math.max(9 / scale, 7.5);
          const mTolSq = mTol * mTol;
          for (let i = diagramGeom.edges.length - 1; i >= 0; i--) {
            const e = diagramGeom.edges[i];
            if ((e.minZoom ?? 1) > zoomRatio) continue;
            if (e._overlay && !showOverlays) continue;
            if (e.mid) {
              const dx = wx - e.mid[0], dy = wy - e.mid[1];
              if (dx * dx + dy * dy <= mTolSq) return { kind: "gedge", edge: e, geom: diagramGeom };
            }
          }
          const eTol = Math.max(6 / scale, 4.5);
          const eTolSq = eTol * eTol;
          for (let i = diagramGeom.edges.length - 1; i >= 0; i--) {
            const e = diagramGeom.edges[i];
            if ((e.minZoom ?? 1) > zoomRatio) continue;
            if (e._overlay && !showOverlays) continue;
            const pts = e.pts;
            if (!pts || pts.length < 2) continue;
            for (let j = 1; j < pts.length; j++) {
              if (distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]) <= eTolSq) {
                return { kind: "gedge", edge: e, geom: diagramGeom };
              }
            }
          }
        }
      } else if (diagramGeom._chart === "timeline" && diagramGeom.events) {
        const tol = Math.max(9 / scale, 6);
        const tolSq = tol * tol;
        for (let i = diagramGeom.events.length - 1; i >= 0; i--) {
          const ev = diagramGeom.events[i];
          if ((ev.minZoom ?? 1) > zoomRatio) continue;
          const dx = wx - ev.at[0], dy = wy - ev.at[1];
          if (dx * dx + dy * dy <= tolSq) return { kind: "tevent", event: ev, geom: diagramGeom };
          const hb = ev._hitBox;
          if (hb && wx >= hb[0] && wx <= hb[2] && wy >= hb[1] && wy <= hb[3]) {
            return { kind: "tevent", event: ev, geom: diagramGeom };
          }
        }
        if (showNetworks && diagramGeom.links) {
          const lTol = Math.max(7 / scale, 5);
          const lTolSq = lTol * lTol;
          for (let i = diagramGeom.links.length - 1; i >= 0; i--) {
            const l = diagramGeom.links[i];
            if ((l.minZoom ?? 1) > zoomRatio) continue;
            if (l.mid) {
              const dx = wx - l.mid[0], dy = wy - l.mid[1];
              if (dx * dx + dy * dy <= (lTol + 2) * (lTol + 2)) return { kind: "tlink", link: l, geom: diagramGeom };
            }
            const pts = l.pts;
            if (!pts || pts.length < 2) continue;
            for (let j = 1; j < pts.length; j++) {
              if (distToSegSqVal(wx, wy, pts[j - 1][0], pts[j - 1][1], pts[j][0], pts[j][1]) <= lTolSq) {
                return { kind: "tlink", link: l, geom: diagramGeom };
              }
            }
          }
        }
        if (showNetworks && diagramGeom.spans) {
          for (let i = diagramGeom.spans.length - 1; i >= 0; i--) {
            const s = diagramGeom.spans[i];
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
        for (let i = diagramGeom.hits.length - 1; i >= 0; i--) {
          const h = diagramGeom.hits[i];
          if (h.shape === "circle") {
            const dx = wx - h.cx, dy = wy - h.cy;
            const rr = h.r + pad;
            if (dx * dx + dy * dy <= rr * rr) return { kind: "ditem", item: h, geom: diagramGeom };
          } else {
            if (wx >= h.x - pad && wx <= h.x + h.w + pad && wy >= h.y - pad && wy <= h.y + h.h + pad) {
              return { kind: "ditem", item: h, geom: diagramGeom };
            }
          }
        }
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
    const zoomRatio = Math.max(1, world[2] / bw);
    const targetLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const geom = map.prepareWorld(data, chart, { maxLod: targetLod });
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

      const routes = opts.routes || [];
      const showRoutes = !disp || disp.routes !== false;
      if (showRoutes && routes.length && trips) {
        const unit = opts.unit ?? Math.min(1.12, Math.max(0.078, Math.max(bw, bh) / 1100));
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
  AC.hitTest = hitTest;
  AC.exportTiledPNG = exportTiledPNG;
})(_AtlasCanvasInternals);

const AtlasCanvas = _AtlasCanvasInternals.finalize();
if (typeof module !== "undefined") module.exports = AtlasCanvas;
