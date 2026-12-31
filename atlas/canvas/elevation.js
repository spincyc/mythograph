// Module 6/9: Full-parity Engraved Architectural Elevation Canvas2D renderer + Babel All 64 Ringdoms.
((AC) => {
  const {
    elevationMod,
    elevObjsMod,
    blitTextureLayer,
    blitPlateTexture,
    getPath2D,
    tracePoly,
    boxIntersectsView,
    ensurePath2DCache,
    getHatchPattern,
    drawPanelSeparators,
  } = AC;

  const getOverlays = () =>
    AC.overlaysMod ||
    (typeof AtlasOverlays !== "undefined"
      ? AtlasOverlays
      : typeof require === "function"
        ? (() => {
            try {
              return require("../render/overlays");
            } catch {
              return null;
            }
          })()
        : null);

  function traceStructure(ctx, s) {
    const pts = s.points || [];
    if (!pts.length) return;
    const curve = Number.isFinite(s.curve) ? s.curve : 0;
    if (!curve) {
      tracePoly(ctx, pts, true);
      return;
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const cx = (a[0] + b[0]) * 0.5;
        const cy = (a[1] + b[1]) * 0.5 - 2 * curve;
        ctx.quadraticCurveTo(cx, cy, b[0], b[1]);
      } else {
        ctx.lineTo(b[0], b[1]);
      }
    }
    ctx.closePath();
  }

  function objectInView(kind, x, y, scale, flip, view) {
    const bounds = elevObjsMod?.objectBounds ? elevObjsMod.objectBounds(kind) : [-40, -55, 40, 20];
    const s = Number.isFinite(scale) ? scale : 1;
    const x0 = x + (flip ? -bounds[2] : bounds[0]) * s;
    const x1 = x + (flip ? -bounds[0] : bounds[2]) * s;
    const y0 = y + bounds[1] * s;
    const y1 = y + bounds[3] * s;
    return x1 >= view[0] - 8 && x0 <= view[2] + 8 && y1 >= view[1] - 8 && y0 <= view[3] + 8;
  }

  function fallbackStructureStyle(c, kind, tint) {
    const useTint = tint && !c.ink && !c.dark;
    switch (kind) {
      case "foundation":
        return { fill: useTint ? tint : c.stoneShade, stroke: c.pen, width: 1.1, fillOp: 1 };
      case "cutaway":
        return { fill: useTint ? tint : c.cutaway, stroke: c.pen, width: 1.28, fillOp: 1, doubleEdge: true };
      case "interior":
        return { fill: useTint ? tint : c.interior, stroke: c.pen, width: 0.65, fillOp: 0.96 };
      case "water":
        return {
          fill: useTint ? tint : c.ink ? "#ececec" : c.sea,
          stroke: c.water,
          width: 0.85,
          fillOp: c.dark ? 0.65 : 0.84,
          ripples: true,
        };
      case "glass":
        return {
          fill: useTint ? tint : c.ink ? "#f8f8f8" : c.dark ? "#2b6d96" : "#d6ebed",
          stroke: c.dark ? c.water : c.pen,
          width: 0.8,
          fillOp: c.dark ? 0.42 : 0.68,
        };
      case "metal":
        return {
          fill: useTint ? tint : c.ink ? "#d8d8d8" : c.dark ? "#204c73" : c.stoneShade,
          stroke: c.dark ? c.accent : c.pen,
          width: 1.0,
          fillOp: 0.94,
        };
      case "roof":
        return {
          fill: useTint ? tint : c.ink ? "#d4d4d4" : c.dark ? "#163b5e" : c.trim,
          stroke: c.pen,
          width: 0.95,
          fillOp: c.dark ? 0.94 : 0.86,
        };
      case "scaffold":
        return { fill: "none", stroke: c.dark ? c.accent : c.pen, width: 0.78, fillOp: 0 };
      default:
        return { fill: useTint ? tint : c.stone, stroke: c.pen, width: 0.98, fillOp: 1 };
    }
  }

  function drawAllLevelsLayer(ctx, c, geom, activeView, zoomRatio, strokeScale) {
    if (!geom.levels?.levels?.length || !elevationMod?.computeLevelCallouts) return;
    const callouts = elevationMod.computeLevelCallouts(geom, zoomRatio);
    if (!callouts.length) return;
    const maxObjZoom = Math.max(1.35, zoomRatio);
    const hasLS = "letterSpacing" in ctx;

    // 1. Alternating tier bands & crisp Ringdom deck dividers
    ctx.save();
    for (let i = 0; i < callouts.length; i++) {
      const { lv, bandH, isTight } = callouts[i];
      if (lv.yBottom < activeView[1] - 12 || lv.yTop > activeView[3] + 12) continue;
      const w = Math.max(4, lv.xRight - lv.xLeft);
      if (i % 2 === 1) {
        ctx.fillStyle = c.dark ? c.accent : c.stone;
        ctx.globalAlpha = c.dark ? 0.065 : c.ink ? 0.045 : 0.09;
        ctx.fillRect(lv.xLeft, lv.yTop, w, bandH);
      }
      ctx.strokeStyle = c.dark ? c.grid : c.pen;
      ctx.lineWidth = (isTight ? 0.34 : 0.58) * strokeScale;
      ctx.globalAlpha = isTight ? 0.42 : 0.58;
      ctx.beginPath();
      ctx.moveTo(lv.xLeft, lv.yTop);
      ctx.lineTo(lv.xRight, lv.yTop);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Bespoke engraved architectural/interpretive objects per visible Ringdom
    if (elevObjsMod?.drawObjectCanvas) {
      for (let i = 0; i < callouts.length; i++) {
        const { lv, isTight } = callouts[i];
        if (lv.yBottom < activeView[1] - 60 || lv.yTop > activeView[3] + 20) continue;
        const objs = lv.objects;
        if (!objs || !objs.length) continue;
        for (let oi = 0; oi < objs.length; oi++) {
          const o = objs[oi];
          if ((o.minZoom ?? 1) > maxObjZoom && !isTight) continue;
          const [ox, oy] = o.at || [0, 0];
          if (!objectInView(o.kind, ox, oy, o.scale ?? 1, Boolean(o.flip), activeView)) continue;
          elevObjsMod.drawObjectCanvas(ctx, c, o, strokeScale);
        }
      }
    }

    // 3. Canon vs interpretive leader lines, Ringdom callouts, summaries (zoom >= 3.2), and footnote
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.textBaseline = "alphabetic";
    if (hasLS) ctx.letterSpacing = "0px";
    const haloLW = c.ink ? 2.4 : 2.0;
    const haloBaseOp = c.ink ? 0.95 : 0.85;

    for (let i = 0; i < callouts.length; i++) {
      const { lv, midY, isTight, side, labelX, anchor, fontSize, showLabel, showSummary } = callouts[i];
      if (showLabel === false) continue;
      if (midY < activeView[1] - 28 || midY > activeView[3] + 28) continue;

      const isCanon = lv.canonical !== false;
      const tickStart = side < 0 ? lv.xLeft - 14 : lv.xRight + 14;
      const leaderEnd = side < 0 ? labelX + 3 : labelX - 3;
      ctx.strokeStyle = isCanon ? (c.dark ? c.accent : c.trim) : c.grid;
      ctx.lineWidth = (isTight ? 0.35 : 0.5) * strokeScale;
      ctx.globalAlpha = isCanon ? 0.68 : 0.52;
      ctx.setLineDash(isCanon ? [] : [2 * strokeScale, 1.6 * strokeScale]);
      ctx.beginPath();
      ctx.moveTo(tickStart, midY);
      ctx.lineTo(leaderEnd, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      const code = lv.code || "L" + lv.level;
      const caption = isCanon ? `${code} · ${lv.name}` : `${code} · ${lv.name}*`;
      const fill = isCanon ? c.pen : c.dark ? c.grid : c.trim;
      const capOp = isCanon ? 0.92 : 0.78;
      ctx.textAlign = anchor === "end" ? "right" : "left";
      ctx.font = isCanon
        ? `600 ${fontSize}px ${c.font.face}`
        : `italic ${c.font.weight || 400} ${fontSize}px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = haloLW;
      ctx.globalAlpha = capOp * haloBaseOp;
      ctx.strokeText(caption, labelX, midY + fontSize * 0.34);
      ctx.fillStyle = fill;
      ctx.globalAlpha = capOp;
      ctx.fillText(caption, labelX, midY + fontSize * 0.34);

      if (showSummary && lv.summary) {
        const sumSize = Math.max(2.6, fontSize * 0.74);
        ctx.font = `italic ${c.font.weight || 400} ${sumSize}px ${c.font.face}`;
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = haloLW;
        ctx.globalAlpha = 0.72 * haloBaseOp;
        ctx.strokeText(lv.summary, labelX, midY + fontSize * 1.48);
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.72;
        ctx.fillText(lv.summary, labelX, midY + fontSize * 1.48);
      }
    }

    // Discreet architectural footnote when interpretive (non-canonical) levels are present
    const hasInterpretive = geom.levels.levels.some((lv) => lv.canonical === false);
    const noteX = geom.cartouche ? geom.cartouche[0] : 1215;
    const noteY = geom.cartouche ? geom.cartouche[1] + 109 : 227;
    if (hasInterpretive && noteY >= activeView[1] - 20 && noteY <= activeView[3] + 20) {
      const noun = /ringdom/i.test(geom.levels?.label || "") ? "Ringdom" : "level";
      const note = `* Interpretive reconstruction of ${noun} architecture`;
      ctx.textAlign = "center";
      ctx.font = `italic ${c.font.weight || 400} 7.2px ${c.font.face}`;
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = haloLW;
      ctx.globalAlpha = 0.84 * haloBaseOp;
      ctx.strokeText(note, noteX, noteY);
      ctx.fillStyle = c.trim;
      ctx.globalAlpha = 0.84;
      ctx.fillText(note, noteX, noteY);
    }
    ctx.restore();
  }

  function drawElevationBase(ctx, c, data, geom, view, opts = {}) {
    const { layers } = c;
    const geo = data.geography;
    if (geo.standard === 4 && geo.engraving) {
      const press = typeof module !== "undefined" ? require("../render/engraving") : AtlasEngraving;
      return press.canvas(AC, ctx, c, geo, view, opts, getOverlays());
    }
    const hz = geom.horizon ?? 860;
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const pxPerWorld = opts.pxPerWorld || 2;
    const strokeScale = 1 / Math.pow(zoomRatio, 0.56);
    const disp = opts.displayOpts || opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showGrid = disp ? disp.grid !== false && showNetworks : showNetworks && opts.showGrid !== false;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    const showVesselOrn = disp ? disp.ornaments !== false && disp.ornament !== false : true;
    const showAllLevels = disp && disp.allLevels !== undefined ? Boolean(disp.allLevels) : Boolean(geom.allLevels);
    const activeView = opts.viewBox || view;
    const hasLS = "letterSpacing" in ctx;

    // 1. Sky & Ground
    if (layers.sky) {
      const sg = ctx.createLinearGradient(0, 0, 0, hz);
      sg.addColorStop(0, c.skyTop);
      sg.addColorStop(1, c.skyBottom);
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 1400, hz);
      const gg = ctx.createLinearGradient(0, hz, 0, 960);
      gg.addColorStop(0, c.ground);
      gg.addColorStop(1, c.stoneShade);
      ctx.fillStyle = gg;
      ctx.fillRect(0, hz, 1400, 960 - hz);
    } else {
      ctx.fillStyle = c.paper;
      ctx.fillRect(0, 0, 1400, 960);
    }

    const groundBandH = Math.min(26, Math.max(0, 960 - hz));
    if (groundBandH > 2) {
      if (showTerrain) {
        ctx.save();
        const pat = getHatchPattern(ctx, c, "diagonal", pxPerWorld, false);
        if (pat) {
          ctx.fillStyle = pat;
          ctx.globalAlpha = c.ink ? 0.55 : 0.42;
          ctx.fillRect(0, hz, 1400, groundBandH);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 1.6 * strokeScale;
      ctx.beginPath();
      ctx.moveTo(0, hz);
      ctx.lineTo(1400, hz);
      ctx.stroke();
      ctx.lineWidth = 0.6 * strokeScale;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, hz + 3.2);
      ctx.lineTo(1400, hz + 3.2);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Architectural drafting grid
    if (layers.grid && showGrid) {
      ctx.save();
      ctx.strokeStyle = c.grid;
      ctx.lineWidth = 0.4 * strokeScale;
      ctx.globalAlpha = c.dark ? 0.12 : c.ink ? 0.1 : 0.08;
      ctx.beginPath();
      for (let gx = 40; gx < 1400; gx += 40) {
        if (gx % 160 !== 0) {
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, 960);
        }
      }
      for (let gy = 40; gy < 960; gy += 40) {
        if (gy % 160 !== 0) {
          ctx.moveTo(0, gy);
          ctx.lineTo(1400, gy);
        }
      }
      ctx.stroke();
      ctx.lineWidth = 0.65 * strokeScale;
      ctx.globalAlpha = c.dark ? 0.22 : c.ink ? 0.17 : 0.14;
      ctx.beginPath();
      for (let gx = 160; gx < 1400; gx += 160) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, 960);
      }
      for (let gy = 160; gy < 960; gy += 160) {
        ctx.moveTo(0, gy);
        ctx.lineTo(1400, gy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Horizontal strata / Ringdom guide bands
    if (layers.strata && showBoundaries && geom.strata.length) {
      ctx.save();
      geom.strata.forEach((s, idx) => {
        const sx = s.left ?? 14;
        const ex = s.right ?? 1386;
        const tint =
          s.tint ||
          (s.kind === "cloud"
            ? c.cloud
            : s.kind === "ground" || s.kind === "subterranean"
              ? c.ground
              : idx % 2
                ? c.stone
                : c.skyBottom);
        ctx.fillStyle = tint;
        ctx.globalAlpha = s.kind === "cloud" ? (c.dark ? 0.08 : 0.22) : s.kind === "tier" ? (c.dark ? 0.09 : 0.12) : 0.1;
        ctx.fillRect(sx, s.top, ex - sx, s.bottom - s.top);
        ctx.strokeStyle = c.grid;
        ctx.lineWidth = 0.65 * strokeScale;
        ctx.setLineDash([4 * strokeScale, 4 * strokeScale]);
        ctx.globalAlpha = c.dark ? 0.42 : 0.38;
        ctx.beginPath();
        ctx.moveTo(sx, s.top);
        ctx.lineTo(ex, s.top);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.restore();
    }

    // 4. Volumetric engraved clouds (background) via AtlasElevationObjects
    if (layers.clouds && showTerrain && geom.clouds.length && elevObjsMod?.drawCloudCanvas) {
      for (let ci = 0; ci < geom.clouds.length; ci++) {
        const cl = geom.clouds[ci];
        if (cl[3]) continue;
        const cx = cl[0], cy = cl[1], sc = cl[2] ?? 1;
        if (!objectInView("cloud", cx, cy, sc, false, activeView)) continue;
        elevObjsMod.drawCloudCanvas(ctx, c, cx, cy, sc, strokeScale);
      }
    }

    drawScene(ctx, c, geom, activeView, { zoomRatio, strokeScale, pxPerWorld, showTerrain, showNetworks, showHatch: opts.showHatch });

    // 6b. Engraved architectural & mechanical objects (viewport culled + minZoom)
    if (layers.structures && showTerrain && geom.objects?.length && elevObjsMod?.drawObjectCanvas) {
      const maxObjZoom = Math.max(1.35, zoomRatio);
      for (let oi = 0; oi < geom.objects.length; oi++) {
        const o = geom.objects[oi];
        if ((o.minZoom ?? 1) > maxObjZoom) continue;
        const [ox, oy] = o.at || [0, 0];
        if (!objectInView(o.kind, ox, oy, o.scale ?? 1, Boolean(o.flip), activeView)) continue;
        elevObjsMod.drawObjectCanvas(ctx, c, o, strokeScale);
      }
    }

    // 6c. Full allLevels layer (e.g. Books of Babel — All 64 Ringdoms!)
    if (layers.structures && showAllLevels && geom.levels?.levels?.length) {
      drawAllLevelsLayer(ctx, c, geom, activeView, zoomRatio, strokeScale);
    }

    // 7. Engraved vessels (dirigible, skiff, ship, locomotive, cutter, submersible with flip support)
    if (layers.vessels && showTerrain && showVesselOrn && geom.vessels?.length && elevObjsMod?.drawVesselCanvas) {
      const normFn =
        elevationMod?.normVessel ||
        ((v) =>
          Array.isArray(v)
            ? { kind: "dirigible", at: [v[0], v[1]], scale: v[2] ?? 1, flip: false }
            : { kind: v.kind || "dirigible", at: v.at, scale: v.scale ?? 1, flip: Boolean(v.flip) });
      for (let vi = 0; vi < geom.vessels.length; vi++) {
        const nv = normFn(geom.vessels[vi]);
        const [vx, vy] = nv.at || [0, 0];
        if (!objectInView(nv.kind, vx, vy, nv.scale, nv.flip, activeView)) continue;
        elevObjsMod.drawVesselCanvas(ctx, c, nv.kind, vx, vy, nv.scale, nv.flip, strokeScale);
      }
    }

    // 7b. Style-adaptive dynamic cutaway overlays
    if (geo.overlays?.length) {
      const ovMod = getOverlays();
      if (ovMod) {
        ovMod.drawCanvas(ctx, c, geo.overlays, {
          ...opts,
          view: activeView,
          zoomRatio,
          pxPerWorld,
          strokeScale,
          ac: AC,
        });
      }
    }

    // 8. Vertical elevation axis
    if (layers.axis && showOrnaments && geom.axis) {
      const { x: ax, top, bottom, label, ticks } = geom.axis;
      const barW = 5.5;
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.fillStyle = c.paper;
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = 0.85;
      ctx.fillRect(ax - barW / 2, top, barW, bottom - top);
      ctx.strokeRect(ax - barW / 2, top, barW, bottom - top);
      ctx.fillStyle = c.pen;
      ctx.globalAlpha = 0.78;
      for (let ty = top, idx = 0; ty < bottom; ty += 24, idx++) {
        if (idx % 2 === 0) ctx.fillRect(ax - barW / 2, ty, barW, Math.min(24, bottom - ty));
      }
      ctx.globalAlpha = 1;
      const rightSide = ax < 700;
      const dir = rightSide ? 1 : -1;
      ctx.textAlign = rightSide ? "left" : "right";
      ctx.textBaseline = "alphabetic";
      ctx.font = `700 9.2px ${c.font.face}`;
      if (hasLS) ctx.letterSpacing = "0.9px";
      for (const t of ticks || []) {
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        ctx.moveTo(ax - barW * 0.9, t.y);
        ctx.lineTo(ax + dir * 13, t.y);
        ctx.stroke();
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = c.ink ? 0.96 : 0.82;
        ctx.strokeText(t.label, ax + dir * 17, t.y + 3.4);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(t.label, ax + dir * 17, t.y + 3.4);
      }
      if (label) {
        ctx.textAlign = "center";
        ctx.font = `700 9.5px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.6px";
        ctx.strokeStyle = c.paper;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = c.ink ? 0.96 : 0.82;
        ctx.strokeText(label.toUpperCase(), ax, top - 10);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.fillText(label.toUpperCase(), ax, top - 10);
      }
      if (hasLS) ctx.letterSpacing = "0px";
      ctx.restore();
    }

    // 9. Paper grain texture (Folio)
    if (layers.texture && showTerrain) {
      if (geo.standard >= 3) blitPlateTexture(ctx, activeView, c.fade, 0.68, 0.7, 0.22);
      else blitTextureLayer(ctx, activeView, c.fade || "#6b4a29", 0.68, 0.22);
    }

    if (geo.panels) drawPanelSeparators(ctx, c, geo.panels, showOrnaments);

    // 10. Architectural title block & drafting frame
    if (showOrnaments) {
      if (layers.cartouche && geo.cartouche) {
        const [cx, cy] = geo.cartouche;
        const cm =
          elevationMod && typeof elevationMod.cartoucheMetrics === "function"
            ? elevationMod.cartoucheMetrics(c, data)
            : (() => {
                const name = (data.name || "").replace(/^The /, "");
                const hasThe = (data.name || "").startsWith("The ");
                const rawSize = Math.min(28, Math.round(310 / Math.max(8, name.length)));
                const boxW = Math.min(340, Math.max(248, Math.ceil(name.length * (rawSize * 0.72 + 1.8) + 40)));
                const maxFit = Math.floor((boxW - 32) / Math.max(1, name.length * 0.68 + 1.6));
                const titleSize = Math.max(10, Math.min(rawSize, maxFit));
                const titleY = 12;
                const theY = Math.max(-20, Math.min(-4, titleY - titleSize * 0.86 - 7));
                const topY = hasThe ? Math.min(-24, Math.floor(theY - 17)) : Math.min(-24, Math.floor(titleY - titleSize - 13));
                const notes =
                  elevationMod && typeof elevationMod.scaleNotes === "function"
                    ? elevationMod.scaleNotes(geo)
                    : geo.allEstimated
                      ? [geo.scale?.label || "ARCHITECTURAL SCHEMATIC", "POSITIONS ESTIMATED"]
                      : [geo.scale?.label || "ARCHITECTURAL CROSS-SECTION"];
                return { name, hasThe, titleSize, titleY, theY, boxW, halfW: boxW / 2, topY, boxH: 94 - topY, notes };
              })();
        const { name, hasThe, titleSize, titleY, theY, boxW, halfW, topY, boxH } = cm;
        const notes =
          cm.notes ||
          (elevationMod && typeof elevationMod.scaleNotes === "function"
            ? elevationMod.scaleNotes(geo)
            : [cm.scaleNote || "ARCHITECTURAL CROSS-SECTION"]);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
        ctx.fillStyle = c.paper;
        ctx.globalAlpha = c.dark ? 0.88 : 0.92;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") ctx.roundRect(-halfW, topY, boxW, boxH, 2);
        else ctx.rect(-halfW, topY, boxW, boxH);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        ctx.strokeStyle = c.trim;
        ctx.globalAlpha = 0.78;
        ctx.lineWidth = 0.65;
        ctx.strokeRect(-halfW + 4, topY + 4, boxW - 8, boxH - 8);
        ctx.globalAlpha = 1;
        if (hasThe) {
          ctx.fillStyle = c.trim;
          ctx.font = `700 10.5px ${c.font.face}`;
          if (hasLS) ctx.letterSpacing = "2.4px";
          ctx.fillText("T H E", 0, theY);
        }
        ctx.fillStyle = c.pen;
        ctx.font = `700 ${titleSize}px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.8px";
        ctx.fillText(name.toUpperCase(), 0, titleY);
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 0.85;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.moveTo(-halfW + 22, 24);
        ctx.lineTo(halfW - 22, 24);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.arc(0, 24, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.pen;
        ctx.font = `700 10.2px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.8px";
        ctx.fillText((data.title || "").toUpperCase(), 0, 44);
        if (data.author) {
          if (hasLS) ctx.letterSpacing = "0px";
          ctx.font = `italic 600 13.5px ${c.font.face}`;
          ctx.fillText(data.author, 0, 62);
        }
        ctx.fillStyle = c.trim;
        ctx.globalAlpha = 0.86;
        ctx.font = `700 7.9px ${c.font.face}`;
        if (hasLS) ctx.letterSpacing = "1.2px";
        notes.forEach((note, i) => ctx.fillText(note, 0, notes.length === 1 ? 81 : 74 + i * 11));
        if (hasLS) ctx.letterSpacing = "0px";
        ctx.restore();
      }
      if (layers.frame) {
        ctx.save();
        ctx.fillStyle = c.paper;
        ctx.fillRect(0, 0, 1400, 7);
        ctx.fillRect(0, 953, 1400, 7);
        ctx.fillRect(0, 0, 7, 960);
        ctx.fillRect(1393, 0, 7, 960);
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 1.9;
        ctx.strokeRect(7, 7, 1386, 946);
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = 0.75;
        ctx.strokeRect(13, 13, 1374, 934);
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        for (let tx = 80; tx < 1360; tx += 80) {
          ctx.moveTo(tx, 7);
          ctx.lineTo(tx, 13);
          ctx.moveTo(tx, 947);
          ctx.lineTo(tx, 953);
        }
        for (let ty = 80; ty < 920; ty += 80) {
          ctx.moveTo(7, ty);
          ctx.lineTo(13, ty);
          ctx.moveTo(1387, ty);
          ctx.lineTo(1393, ty);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) {
          const kx = i % 2 ? 1387 : 13, ky = i < 2 ? 13 : 947;
          const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(kx, ky + sy * 18);
          ctx.lineTo(kx, ky);
          ctx.lineTo(kx + sx * 18, ky);
          ctx.stroke();
          ctx.fillStyle = c.trim;
          ctx.beginPath();
          ctx.arc(kx + sx * 8, ky + sy * 8, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  function drawScene(ctx, c, geom, activeView, { zoomRatio, strokeScale, pxPerWorld, showTerrain, showNetworks, showHatch }) {
    const { layers } = c;
    const p2d = ensurePath2DCache(geom, "elevation");
    // 5. Crisp architectural structures, cross-section hatching & clipped continuous horizontal water ripples
    if (layers.structures && geom.structures.length) {
      const styleFn = elevationMod?.structureStyle || fallbackStructureStyle;
      ctx.save();
      ctx.lineJoin = "miter";
      for (let si = 0; si < geom.structures.length; si++) {
        const s = geom.structures[si];
        if (!boxIntersectsView(s.box, activeView, 10)) continue;
        const st = styleFn(c, s.kind, s.tint);
        const sp = s.curve ? getPath2D(s.d) : p2d?.structP2D?.[si];
        if (!sp) {
          ctx.beginPath();
          traceStructure(ctx, s);
        }
        if (st.fill && st.fill !== "none") {
          ctx.fillStyle = st.fill;
          ctx.globalAlpha = st.fillOp ?? 1;
          if (sp) ctx.fill(sp);
          else ctx.fill();
        }
        if (layers.hatch && showTerrain && showHatch !== false && s.hatch && s.hatch !== "none") {
          const pat = getHatchPattern(ctx, c, s.hatch, pxPerWorld, false);
          if (pat) {
            ctx.fillStyle = pat;
            ctx.globalAlpha = 1;
            if (sp) ctx.fill(sp);
            else ctx.fill();
          }
        }
        if (st.ripples && showTerrain) {
          // Clipped continuous horizontal water ripples matching AtlasElevation
          const [x0, y0, x1, y1] = s.box;
          ctx.save();
          if (sp) {
            ctx.clip(sp);
          } else {
            ctx.beginPath();
            traceStructure(ctx, s);
            ctx.clip();
          }
          ctx.strokeStyle = c.water;
          ctx.lineWidth = 0.5 * strokeScale;
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          for (let ry = y0 + 4; ry < y1 - 2; ry += 5) {
            ctx.moveTo(x0 + 6, ry);
            ctx.lineTo(x1 - 6, ry);
          }
          ctx.stroke();
          ctx.restore();
          // Restore path if falling back without Path2D
          if (!sp) {
            ctx.beginPath();
            traceStructure(ctx, s);
          }
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = st.stroke;
        ctx.lineWidth = st.width * strokeScale;
        if (sp) ctx.stroke(sp);
        else ctx.stroke();
        if (st.doubleEdge) {
          ctx.strokeStyle = c.trim;
          ctx.lineWidth = 0.65 * strokeScale;
          ctx.setLineDash([6 * strokeScale, 3 * strokeScale]);
          ctx.globalAlpha = 0.55;
          if (sp) ctx.stroke(sp);
          else ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }

    // 5.5. Interior / foreground volumetric clouds
    if (layers.clouds && showTerrain && geom.clouds.length && elevObjsMod?.drawCloudCanvas) {
      for (let ci = 0; ci < geom.clouds.length; ci++) {
        const cl = geom.clouds[ci];
        if (!cl[3]) continue;
        const cx = cl[0], cy = cl[1], sc = cl[2] ?? 1;
        if (!objectInView("cloud", cx, cy, sc, false, activeView)) continue;
        elevObjsMod.drawCloudCanvas(ctx, c, cx, cy, sc, strokeScale);
      }
    }

    // 6. Architectural linework (progressive minZoom reveal)
    if (layers.lines && showNetworks && geom.lineGeoms.length) {
      const maxLineZoom = Math.max(1.35, zoomRatio);
      ctx.save();
      for (let li = 0; li < geom.lineGeoms.length; li++) {
        const l = geom.lineGeoms[li];
        if ((l.minZoom ?? 1) > maxLineZoom) continue;
        const w = (l.weight ?? (l.kind === "deck" ? 2.2 : l.kind === "wall" ? 1.5 : l.kind === "canal" ? 2.0 : 1.05)) * strokeScale;
        const alpha = (l.minZoom ?? 1) > 1.35 ? Math.min(1, 0.3 + (zoomRatio - l.minZoom) * 0.65) : 1;
        const lp = p2d?.lineP2D?.[li];
        const strokeLine = () => {
          if (lp) ctx.stroke(lp);
          else ctx.stroke();
        };
        ctx.save();
        ctx.globalAlpha = alpha;
        if (l.kind === "deck") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.stoneShade;
          ctx.lineWidth = w + 2.4 * strokeScale;
          strokeLine();
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w * 0.72;
          strokeLine();
        } else if (l.kind === "shaft") {
          const half = 2.1 * strokeScale;
          ctx.strokeStyle = c.dark ? c.accent : c.pen;
          for (let i = 1; i < l.points.length; i++) {
            const a = l.points[i - 1], b = l.points[i];
            const dx = b[0] - a[0], dy = b[1] - a[1];
            const len = Math.hypot(dx, dy);
            if (len < 1) continue;
            const nx = (-dy / len) * half, ny = (dx / len) * half;
            ctx.lineWidth = w * 0.72;
            ctx.globalAlpha = alpha * 0.82;
            ctx.beginPath();
            ctx.moveTo(a[0] + nx, a[1] + ny);
            ctx.lineTo(b[0] + nx, b[1] + ny);
            ctx.moveTo(a[0] - nx, a[1] - ny);
            ctx.lineTo(b[0] - nx, b[1] - ny);
            ctx.stroke();
            const steps = Math.floor(len / 8);
            ctx.lineWidth = w * 0.52;
            ctx.globalAlpha = alpha * 0.62;
            ctx.beginPath();
            for (let k = 1; k < steps; k++) {
              const t = k / steps;
              const rx = a[0] + dx * t, ry = a[1] + dy * t;
              ctx.moveTo(rx - nx, ry - ny);
              ctx.lineTo(rx + nx, ry + ny);
            }
            ctx.stroke();
          }
        } else if (l.kind === "cable") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.dark ? c.accent : c.trim;
          ctx.lineWidth = w * 0.8;
          ctx.setLineDash([3 * strokeScale, 2.5 * strokeScale]);
          ctx.globalAlpha = alpha * 0.78;
          strokeLine();
          ctx.setLineDash([]);
        } else if (l.kind === "canal") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.lineCap = "round";
          ctx.strokeStyle = c.water;
          ctx.lineWidth = w + 1.4 * strokeScale;
          ctx.globalAlpha = alpha * 0.35;
          strokeLine();
          ctx.lineWidth = w;
          ctx.globalAlpha = alpha;
          strokeLine();
        } else if (l.kind === "rail") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w * 0.85;
          ctx.globalAlpha = alpha * 0.8;
          strokeLine();
          ctx.lineWidth = w * 2.2;
          ctx.setLineDash([1.2 * strokeScale, 4.5 * strokeScale]);
          ctx.globalAlpha = alpha * 0.55;
          strokeLine();
          ctx.setLineDash([]);
        } else if (l.kind === "guide") {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.strokeStyle = c.grid;
          ctx.lineWidth = w * 0.7;
          ctx.setLineDash([5 * strokeScale, 4 * strokeScale]);
          ctx.globalAlpha = alpha * 0.52;
          strokeLine();
          ctx.setLineDash([]);
        } else {
          if (!lp) {
            ctx.beginPath();
            tracePoly(ctx, l.points, false);
          }
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.strokeStyle = c.pen;
          ctx.lineWidth = w;
          strokeLine();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // The marks that belong to a chosen journey, in full colour over a plate that has stepped back.
  // A mark says in `of` whose it is, by number in owners: the thread of a life, a rope of clues, a road.
  function drawChosenLayer(ctx, c, geom, owners, names, view, opts) {
    const scene = geom?.scene || geom;
    if (!scene?.structures?.length || !owners?.length) return;
    const key = names.join("|");
    if (scene._chosen?.key !== key) {
      const own = (list) => (list || []).filter((s) => s.of?.some((n) => names.includes(owners[n])));
      Object.defineProperty(scene, "_chosen", { value: { key, structures: own(scene.structures), lineGeoms: own(scene.lineGeoms), clouds: [] }, configurable: true });
    }
    const plain = c.elevation || c.timeline || !AC.elevationMod?.landPalette;
    drawScene(ctx, plain ? c : AC.elevationMod.landPalette(c), scene._chosen, view, { showTerrain: true, showNetworks: true, showHatch: false, ...opts });
  }

  AC.drawChosenLayer = drawChosenLayer;
  AC.drawElevationScene = drawScene;
  AC.drawElevationBase = drawElevationBase;
})(_AtlasCanvasInternals);
