// Module 4/9: Viewport-culled HiDPI Land & Urban Survey Canvas2D renderer.
((AC) => {
  const {
    map,
    EMPTY_PATH,
    blitTextureLayer,
    blitPlateTexture,
    blitPlateWash,
    tracePoly,
    traceSmoothPoly,
    traceCubics,
    inView,
    boxIntersectsView,
    ensurePath2DCache,
    selectVisiblePath,
    getHatchPattern,
    getGlyphSprites,
    drawPeak,
    drawHill,
    drawTree,
    drawShip,
    drawSteamer,
    drawCompass,
    drawCartouche,
    drawNeatline,
    drawPanelSeparators,
    onClearCaches,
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

  // Cached canopy/park micro-texture tiles matching AtlasTerrain SVG <pattern id="reliefForest" / "surveyPark">.
  const canopyTileCache = new Map();
  if (typeof onClearCaches === "function") {
    onClearCaches(() => {
      for (const t of canopyTileCache.values()) {
        if (t) {
          t.width = 0;
          t.height = 0;
        }
      }
      canopyTileCache.clear();
    });
  }
  function getCanopyPattern(ctx, c, mode) {
    if (typeof document === "undefined") return null;
    const col = c.green || "#133b28";
    const key = mode + "|" + col;
    let tile = canopyTileCache.get(key);
    if (!tile) {
      const isRelief = mode === "relief";
      const w = isRelief ? 12 : 14, h = isRelief ? 10 : 12;
      const sc = 4;
      tile = document.createElement("canvas");
      tile.width = w * sc;
      tile.height = h * sc;
      const tctx = tile.getContext("2d");
      tctx.scale(sc, sc);
      tctx.fillStyle = col;
      const dots = isRelief
        ? [
            [2.5, 2.6, 1.25, 0.22],
            [8.5, 7.4, 1.35, 0.2],
            [9.2, 2.2, 0.85, 0.16],
            [3.2, 7.8, 0.8, 0.16],
          ]
        : [
            [3, 3.2, 1.0, 0.24],
            [10, 8.6, 1.15, 0.22],
            [10.8, 2.8, 0.7, 0.18],
          ];
      for (const [dx, dy, dr, op] of dots) {
        tctx.globalAlpha = op;
        tctx.beginPath();
        tctx.arc(dx, dy, dr, 0, Math.PI * 2);
        tctx.fill();
      }
      canopyTileCache.set(key, tile);
    }
    const pat = ctx.createPattern(tile, "repeat");
    if (pat && typeof DOMMatrix !== "undefined") {
      pat.setTransform(new DOMMatrix().scale(0.25, 0.25));
    }
    return pat;
  }

  function drawLandBase(ctx, c, data, geom, view, reliefImg, opts = {}) {
    const { layers, weights } = c;
    const geo = data.geography;
    if (geo.standard === 4 && geo.engraving) {
      const press = typeof module !== "undefined" ? require("../render/engraving") : AtlasEngraving;
      return press.canvas(AC, ctx, c, geo, view, opts, getOverlays(), reliefImg);
    }
    const disp = opts.displayOpts || opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : opts.terrainDetail !== false;
    const showNetworks = disp ? disp.networks !== false : opts.showDetails !== false;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    const showGrid = disp ? disp.grid !== false && showOrnaments : showOrnaments;
    const showWater = disp ? disp.water !== false : true;
    const activeView = opts.viewBox || view;

    // Scale-adaptive cartographic precision:
    // Mountain/tree glyphs stay near crisp constant screen proportion while LOD 1/2 sub-peaks & understory trees emerge.
    const zoomRatio = Math.max(1, opts.zoomRatio || 1);
    const pxPerWorld = opts.pxPerWorld || 2;
    const glyphScale = zoomRatio > 1 ? 1 / Math.pow(zoomRatio, 0.65) : 1;
    const strokeScale = zoomRatio > 1 ? 1 / Math.pow(zoomRatio, 0.56) : 1;
    const maxLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
    const lod1Alpha = Math.min(1, Math.max(0, (zoomRatio - 1.42) / 0.45));
    const lod2Alpha = Math.min(1, Math.max(0, (zoomRatio - 2.95) / 0.5));
    const needSpriteScale = pxPerWorld * glyphScale * 1.4;
    const spriteOversample = needSpriteScale > 3.5 ? 6 : 4;
    const useSprites = zoomRatio < 3.0 && needSpriteScale <= 5.8;

    // Ensure lazy LOD 1/2 peaks & trees are materialized before rendering zoomed views.
    if (showTerrain && maxLod > (geom._maxLod ?? 2) && map && typeof map.ensureWorldLod === "function") {
      map.ensureWorldLod(data, "land", maxLod);
    }

    const p2d = ensurePath2DCache(geom, "land");
    const usePolyCulling =
      zoomRatio >= 1.8 ||
      activeView[0] > 2 ||
      activeView[1] > 2 ||
      activeView[2] < 1398 ||
      activeView[3] < 958;

    const traceRegion = (polys) => {
      ctx.beginPath();
      for (let i = 0; i < polys.length; i++) {
        if (geom.survey) tracePoly(ctx, polys[i], true);
        else traceSmoothPoly(ctx, polys[i], true);
      }
    };

    const shoreScale = Math.max(0.45, Math.pow(zoomRatio, -0.35));
    const visCoastOuter =
      geom.hasCoast && p2d?.coastOuterP2D
        ? selectVisiblePath(p2d.coastOuterItems, p2d.coastOuterP2D, activeView, 62 * shoreScale, usePolyCulling)
        : null;
    const visCoastExact =
      geom.hasCoast && p2d?.coastP2D
        ? selectVisiblePath(p2d.coastItems, p2d.coastP2D, activeView, 32 * shoreScale, usePolyCulling)
        : null;
    const visCoastClip =
      geom.hasCoast && p2d?.coastP2D
        ? selectVisiblePath(p2d.coastItems, p2d.coastP2D, activeView, 4, usePolyCulling)
        : null;

    // 1. Ocean
    if (geom.hasCoast) {
      if (geo.standard >= 3) blitPlateWash(ctx, 0.47, 0.45, 0.76, [[0, c.oceanCenter], [1, c.oceanEdge]]);
      else {
        const og = ctx.createRadialGradient(1400 * 0.47, 960 * 0.45, 0, 1400 * 0.47, 960 * 0.45, 1400 * 0.76);
        og.addColorStop(0, c.oceanCenter);
        og.addColorStop(1, c.oceanEdge);
        ctx.fillStyle = og;
        ctx.fillRect(0, 0, 1400, 960);
      }

      if (c.modern && layers.frame && showGrid) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.45 * strokeScale;
        ctx.globalAlpha = 0.14;
        ctx.beginPath();
        for (let gx = 140; gx < 1400; gx += 140) {
          ctx.moveTo(gx, 12);
          ctx.lineTo(gx, 948);
        }
        for (let gy = 120; gy < 960; gy += 120) {
          ctx.moveTo(12, gy);
          ctx.lineTo(1388, gy);
        }
        ctx.stroke();
        ctx.restore();
      }

      if (layers.rays && geo.compass && showTerrain) {
        const [rx, ry] = geo.compass;
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.55 * strokeScale;
        ctx.globalAlpha = c.ink ? 0.1 : 0.22;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = (i * Math.PI) / 8;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx + Math.cos(a) * 1700, ry + Math.sin(a) * 1700);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2-row ocean wave crests matching AtlasTerrain waveBatchPath exactly
      if (layers.waves && showTerrain && showWater && geom.waves.length) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = (c.ink ? 0.46 : 0.56) * strokeScale;
        ctx.globalAlpha = c.ink ? 0.32 : 0.45;
        ctx.beginPath();
        for (let i = 0; i < geom.waves.length; i++) {
          const [wx, wy, rawWs] = geom.waves[i];
          const ws = rawWs * glyphScale;
          if (!inView(wx, wy, 14 * glyphScale, activeView)) continue;
          const h = 2.6 * ws;
          ctx.moveTo(wx - 9 * ws, wy);
          ctx.quadraticCurveTo(wx - 6 * ws, wy - h, wx - 3 * ws, wy);
          ctx.quadraticCurveTo(wx, wy + h, wx + 3 * ws, wy);
          ctx.quadraticCurveTo(wx + 6 * ws, wy - h, wx + 9 * ws, wy);
          const wy2 = wy + 3 * ws;
          const h2 = 1.8 * ws;
          ctx.moveTo(wx - 4.5 * ws, wy2);
          ctx.quadraticCurveTo(wx - 2.3 * ws, wy2 - h2, wx, wy2);
          ctx.quadraticCurveTo(wx + 2.3 * ws, wy2 + h2, wx + 4.5 * ws, wy2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Bathymetry & shore contours
      // Wide outer shelves (> 13u) use simplified coastOuterP2D; inner shelves (<= 13u) & contours use exact coastP2D!
      if (showTerrain && showWater && visCoastOuter !== EMPTY_PATH) {
        ctx.save();
        ctx.lineJoin = "round";
        const needsFallbackTrace = !p2d?.coastP2D;
        if (needsFallbackTrace) traceRegion(geom.coastPolys);
        if (layers.shore && !c.ink) {
          if (c.modern) {
            for (const [w, col, op, isobath] of [
              [56, "#88bfd5", 0.38, true],
              [38, "#9ecfe1", 0.45, false],
              [24, "#b6dfed", 0.54, true],
              [13, "#cfeef6", 0.64, false],
              [6.0, "#e5f6fb", 0.76, false],
            ]) {
              const target = w <= 13 ? visCoastExact : visCoastOuter;
              if (target === EMPTY_PATH) continue;
              if (isobath) {
                ctx.strokeStyle = c.water;
                ctx.lineWidth = (w + 1.2) * shoreScale;
                ctx.globalAlpha = 0.12;
                if (target) ctx.stroke(target);
                else ctx.stroke();
              }
              ctx.strokeStyle = col;
              ctx.lineWidth = w * shoreScale;
              ctx.globalAlpha = op;
              if (target) ctx.stroke(target);
              else ctx.stroke();
            }
          } else {
            // 6 parchment shore bands matching AtlasTerrain shoreline()
            for (const [w, op] of [
              [44, 0.06],
              [34, 0.08],
              [25, 0.1],
              [17, 0.13],
              [10, 0.16],
              [5, 0.18],
            ]) {
              const target = w <= 13 ? visCoastExact : visCoastOuter;
              if (target === EMPTY_PATH) continue;
              ctx.strokeStyle = c.shore;
              ctx.lineWidth = w * shoreScale;
              ctx.globalAlpha = op;
              if (target) ctx.stroke(target);
              else ctx.stroke();
            }
          }
        }
        if (layers.contours && visCoastExact !== EMPTY_PATH) {
          const cScale = Math.max(0.42, strokeScale);
          const cp = visCoastExact;
          if (c.ink) {
            for (const [w, op, gap] of [
              [27, 0.16, 1.2],
              [19.5, 0.22, 1.2],
              [13.2, 0.29, 1.25],
              [8.0, 0.38, 1.2],
              [4.2, 0.48, 1.1],
              [1.8, 0.6, 0.95],
            ]) {
              ctx.strokeStyle = c.water;
              ctx.lineWidth = w * cScale;
              ctx.globalAlpha = op;
              if (cp) ctx.stroke(cp);
              else ctx.stroke();
              ctx.strokeStyle = c.foam;
              ctx.lineWidth = Math.max(0.4, (w - gap) * cScale);
              ctx.globalAlpha = 1;
              if (cp) ctx.stroke(cp);
              else ctx.stroke();
            }
          } else {
            for (const w of [20, 12, 5.5]) {
              ctx.strokeStyle = c.water;
              ctx.lineWidth = w * cScale;
              ctx.globalAlpha = 0.17;
              if (cp) ctx.stroke(cp);
              else ctx.stroke();
              ctx.strokeStyle = c.foam;
              ctx.lineWidth = Math.max(0.4, (w - 1.4) * cScale);
              ctx.globalAlpha = 0.42;
              if (cp) ctx.stroke(cp);
              else ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      // Maritime sea lanes across open ocean
      if (showNetworks && geom.roadGeoms?.length) {
        ctx.save();
        ctx.strokeStyle = c.water;
        ctx.lineWidth = 0.78 * strokeScale;
        ctx.setLineDash([1.8 * strokeScale, 4.4 * strokeScale]);
        ctx.globalAlpha = c.ink ? 0.46 : 0.38;
        for (let ri = 0; ri < geom.roadGeoms.length; ri++) {
          const r = geom.roadGeoms[ri];
          if (r.kind !== "sealane") continue;
          const rBox = p2d?.roadBoxes?.[ri];
          if (usePolyCulling && rBox && !boxIntersectsView(rBox, activeView, 10)) continue;
          const rp = p2d?.roadP2D?.[ri];
          if (rp) ctx.stroke(rp);
          else {
            ctx.beginPath();
            traceCubics(ctx, r.cubics, false);
            ctx.stroke();
          }
        }
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // 3. Mainland clipped to coastline (skip completely if zoomed into pure open ocean with 0 coast polygons in view)
    if (!geom.hasCoast || visCoastClip !== EMPTY_PATH) {
      ctx.save();
      if (geom.hasCoast) {
        if (visCoastClip) ctx.clip(visCoastClip);
        else {
          traceRegion(geom.coastPolys);
          ctx.clip();
        }
      }
      if (c.usesRelief && reliefImg && showTerrain) {
        const prevSmooth = ctx.imageSmoothingEnabled;
        const prevQual = ctx.imageSmoothingQuality;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(reliefImg, 0, 0, 1400, 960);
        ctx.imageSmoothingEnabled = prevSmooth;
        ctx.imageSmoothingQuality = prevQual;
      } else if (geo.standard >= 3 && (c.base === "tint" || (c.usesRelief && !showTerrain))) {
        blitPlateWash(ctx, 0.5, 0.5, 0.5, [[0, c.landCenter || c.paper], [0.78, c.landMiddle || c.paper], [1, c.landEdge || c.paper]]);
      } else if (c.base === "tint" || (c.usesRelief && !showTerrain)) {
        const lg = ctx.createRadialGradient(700, 480, 0, 700, 480, 750);
        lg.addColorStop(0, c.landCenter || c.paper);
        lg.addColorStop(0.78, c.landMiddle || c.paper);
        lg.addColorStop(1, c.landEdge || c.paper);
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, 1400, 960);
      } else {
        ctx.fillStyle = c.paper;
        ctx.fillRect(0, 0, 1400, 960);
      }

      if (layers.wash && geom.hasCoast && showTerrain) {
        ctx.strokeStyle = c.wash;
        ctx.lineWidth = 13 * Math.max(0.45, strokeScale);
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.2;
        if (visCoastExact && visCoastExact !== EMPTY_PATH) ctx.stroke(visCoastExact);
        else {
          traceRegion(geom.coastPolys);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (c.ink && geom.hasCoast && showTerrain) {
        ctx.strokeStyle = c.pen;
        ctx.lineWidth = 3.2 * strokeScale;
        ctx.lineJoin = "round";
        ctx.globalAlpha = 0.08;
        if (visCoastExact && visCoastExact !== EMPTY_PATH) ctx.stroke(visCoastExact);
        else {
          traceRegion(geom.coastPolys);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      if (geom.blockGeoms?.length && showTerrain) {
        const blockHatchAlpha = zoomRatio > 2.2 ? Math.max(0.32, 1 - (zoomRatio - 2.2) * 0.18) : 1;
        const maxMinZ = Math.max(1.5, zoomRatio);
        const civicMaxMinZ = geom.survey ? Math.max(2.4, zoomRatio) : maxMinZ;
        for (let bi = 0; bi < geom.blockGeoms.length; bi++) {
          const b = geom.blockGeoms[bi];
          const lim = b.kind === "civic" ? civicMaxMinZ : maxMinZ;
          if ((b.minZoom ?? 1) > lim) continue;
          if (!boxIntersectsView(b.box, activeView, 10)) continue;
          const isCivic = b.kind === "civic";
          const isCem = b.kind === "cemetery";
          const bp = p2d?.blockP2D?.[bi];
          ctx.fillStyle = isCivic
            ? c.ink
              ? "#d4d4d4"
              : c.shadow || c.trim
            : isCem
              ? c.ink
                ? "#efefef"
                : c.forest
              : c.ink
                ? "#f3f3f3"
                : c.wash || c.landEdge;
          const baseOp = isCivic ? (c.ink ? 0.9 : 0.48) : isCem ? 0.24 : c.ink ? 0.85 : 0.26;
          ctx.globalAlpha = b.kind === "district" ? baseOp * Math.max(0.55, blockHatchAlpha) : baseOp;
          if (bp) {
            ctx.fill(bp);
          } else {
            ctx.beginPath();
            tracePoly(ctx, b.points, true);
            ctx.fill();
          }
          if (b.hatch !== "none" && opts.showHatch !== false) {
            const pat = getHatchPattern(ctx, c, b.hatch, pxPerWorld, true);
            if (pat) {
              ctx.fillStyle = pat;
              ctx.globalAlpha = blockHatchAlpha;
              if (bp) ctx.fill(bp);
              else ctx.fill();
            }
          }
          ctx.strokeStyle = isCivic ? c.pen : c.trim;
          ctx.lineWidth = (isCivic ? 0.92 : 0.54) * strokeScale;
          ctx.globalAlpha = isCivic ? 0.82 : 0.44 * blockHatchAlpha;
          if (bp) ctx.stroke(bp);
          else ctx.stroke();

          if (geom.survey && b.insetPts && b.insetPts.length >= 3) {
            ctx.beginPath();
            tracePoly(ctx, b.insetPts, true);
            if (isCivic) {
              ctx.strokeStyle = c.pen;
              ctx.lineWidth = 0.45 * strokeScale;
              ctx.globalAlpha = 0.46;
              ctx.stroke();
            } else if (!isCem) {
              ctx.fillStyle = c.paper;
              ctx.globalAlpha = (c.ink ? 0.55 : 0.34) * blockHatchAlpha;
              ctx.fill();
              ctx.strokeStyle = c.trim;
              ctx.lineWidth = 0.42 * strokeScale;
              ctx.globalAlpha = 0.36 * blockHatchAlpha;
              ctx.stroke();
            }
          }
        }
        ctx.globalAlpha = 1;
      }

      if (layers.grass && showTerrain && geom.grass.length) {
        ctx.save();
        ctx.strokeStyle = c.green;
        ctx.lineWidth = 0.55 * strokeScale;
        ctx.globalAlpha = 0.46;
        ctx.beginPath();
        for (let i = 0; i < geom.grass.length; i++) {
          const [gx, gy, rawGs] = geom.grass[i];
          const gs = rawGs * glyphScale;
          if (!inView(gx, gy, 8 * glyphScale, activeView)) continue;
          ctx.moveTo(gx - 3 * gs, gy);
          ctx.lineTo(gx - 4.8 * gs, gy - 3.2 * gs);
          ctx.moveTo(gx, gy);
          ctx.lineTo(gx - 0.8 * gs, gy - 5 * gs);
          ctx.moveTo(gx + 2 * gs, gy);
          ctx.lineTo(gx + 3.2 * gs, gy - 3.2 * gs);
          ctx.moveTo(gx - 5.5 * gs, gy + gs);
          ctx.lineTo(gx + 5.5 * gs, gy + gs);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Biomes (deserts & marshes) with per-polygon viewport culling
      if (showTerrain && geom.desertPolys?.length) {
        const dp = selectVisiblePath(p2d?.desertItems, p2d?.desertP2D, activeView, 14, usePolyCulling);
        if (dp !== EMPTY_PATH) {
          ctx.save();
          if (!c.ink && !c.modern) {
            if (!dp) traceRegion(geom.desertPolys);
            ctx.fillStyle = "#dfb87a";
            ctx.globalAlpha = 0.24;
            if (dp) ctx.fill(dp);
            else ctx.fill();
            ctx.strokeStyle = "#dfb87a";
            ctx.lineWidth = 10 * strokeScale;
            ctx.lineJoin = "round";
            ctx.globalAlpha = 0.12;
            if (dp) ctx.stroke(dp);
            else ctx.stroke();
          }
          if (geom.dunes?.length) {
            ctx.strokeStyle = c.ink ? c.pen : c.trim;
            ctx.lineWidth = (c.ink ? 0.5 : 0.55) * strokeScale;
            ctx.lineCap = "round";
            ctx.globalAlpha = c.modern ? 0.22 : c.ink ? 0.46 : 0.38;
            ctx.beginPath();
            for (let i = 0; i < geom.dunes.length; i++) {
              const [dx, dy, rawS] = geom.dunes[i];
              const s = rawS * glyphScale;
              if (!inView(dx, dy, 14 * glyphScale, activeView)) continue;
              ctx.moveTo(dx - 8 * s, dy);
              ctx.quadraticCurveTo(dx - 2 * s, dy - 3.6 * s, dx + 3 * s, dy - 1.2 * s);
              ctx.quadraticCurveTo(dx + 7 * s, dy + 0.6 * s, dx + 9 * s, dy + 0.2 * s);
              ctx.moveTo(dx + 1 * s, dy - 1.8 * s);
              ctx.lineTo(dx + 4.2 * s, dy + 0.4 * s);
            }
            ctx.stroke();
          }
          if (geom.sandDots?.length) {
            ctx.fillStyle = c.ink ? c.pen : c.trim;
            ctx.globalAlpha = c.modern ? 0.18 : c.ink ? 0.34 : 0.28;
            const r = 0.52 * strokeScale;
            ctx.beginPath();
            for (let i = 0; i < geom.sandDots.length; i++) {
              const [sx, sy] = geom.sandDots[i];
              if (!inView(sx, sy, 4, activeView)) continue;
              ctx.moveTo(sx + r, sy);
              ctx.arc(sx, sy, r, 0, Math.PI * 2);
            }
            ctx.fill();
          }
          ctx.restore();
        }
      }

      if (showTerrain && geom.marshPolys?.length) {
        const mp = selectVisiblePath(p2d?.marshItems, p2d?.marshP2D, activeView, 12, usePolyCulling);
        if (mp !== EMPTY_PATH) {
          ctx.save();
          if (!c.ink && !c.modern) {
            if (!mp) traceRegion(geom.marshPolys);
            ctx.fillStyle = c.forest;
            ctx.globalAlpha = 0.2;
            if (mp) ctx.fill(mp);
            else ctx.fill();
            ctx.strokeStyle = c.forest;
            ctx.lineWidth = 8 * strokeScale;
            ctx.lineJoin = "round";
            ctx.globalAlpha = 0.1;
            if (mp) ctx.stroke(mp);
            else ctx.stroke();
          }
          if (geom.reeds?.length) {
            ctx.strokeStyle = c.ink ? c.pen : c.water;
            ctx.lineWidth = (c.ink ? 0.46 : 0.52) * strokeScale;
            ctx.lineCap = "round";
            ctx.globalAlpha = c.modern ? 0.24 : c.ink ? 0.48 : 0.42;
            ctx.beginPath();
            for (let i = 0; i < geom.reeds.length; i++) {
              const [mx, my, rawS] = geom.reeds[i];
              const s = rawS * glyphScale;
              if (!inView(mx, my, 12 * glyphScale, activeView)) continue;
              ctx.moveTo(mx - 7 * s, my);
              ctx.lineTo(mx + 7 * s, my);
              ctx.moveTo(mx - 4.5 * s, my + 2.2 * s);
              ctx.lineTo(mx + 5 * s, my + 2.2 * s);
              ctx.moveTo(mx - 2 * s, my);
              ctx.lineTo(mx - 2.8 * s, my - 3.2 * s);
              ctx.moveTo(mx, my);
              ctx.lineTo(mx, my - 4.2 * s);
              ctx.moveTo(mx + 2 * s, my);
              ctx.lineTo(mx + 2.9 * s, my - 3.0 * s);
            }
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      if (showTerrain && geom.forestPolys.length && (layers.forest || (c.ink && !geom.survey))) {
        const fp = selectVisiblePath(p2d?.forestItems, p2d?.forestP2D, activeView, 16, usePolyCulling);
        if (fp !== EMPTY_PATH) {
          ctx.save();
          if (!fp) traceRegion(geom.forestPolys);
          if (layers.forest) {
            if (geom.survey) {
              ctx.fillStyle = c.ink ? "#eaeaea" : c.forest;
              ctx.globalAlpha = c.ink ? 0.72 : 0.36;
              if (fp) ctx.fill(fp);
              else ctx.fill();
              if (!c.ink) {
                const spPat = getCanopyPattern(ctx, c, "survey");
                if (spPat) {
                  ctx.fillStyle = spPat;
                  ctx.globalAlpha = 1;
                  if (fp) ctx.fill(fp);
                  else ctx.fill();
                }
              }
              ctx.strokeStyle = c.ink ? c.pen : c.green;
              ctx.lineWidth = 0.78 * strokeScale;
              ctx.globalAlpha = 0.68;
              if (fp) ctx.stroke(fp);
              else ctx.stroke();
            } else if (c.modern) {
              ctx.fillStyle = c.forest;
              ctx.globalAlpha = 0.32;
              if (fp) ctx.fill(fp);
              else ctx.fill();
              const rfPat = getCanopyPattern(ctx, c, "relief");
              if (rfPat) {
                ctx.fillStyle = rfPat;
                ctx.globalAlpha = 1;
                if (fp) ctx.fill(fp);
                else ctx.fill();
              }
              ctx.strokeStyle = c.forest;
              ctx.lineJoin = "round";
              ctx.lineWidth = 5.2 * strokeScale;
              ctx.globalAlpha = 0.14;
              if (fp) ctx.stroke(fp);
              else ctx.stroke();
              ctx.strokeStyle = c.green;
              ctx.lineWidth = 0.7 * strokeScale;
              ctx.globalAlpha = 0.34;
              if (fp) ctx.stroke(fp);
              else ctx.stroke();
            } else {
              ctx.fillStyle = c.forest;
              ctx.globalAlpha = 0.36;
              if (fp) ctx.fill(fp);
              else ctx.fill();
              ctx.strokeStyle = c.forest;
              ctx.lineWidth = 5.5 * strokeScale;
              ctx.lineJoin = "round";
              ctx.globalAlpha = 0.16;
              if (fp) ctx.stroke(fp);
              else ctx.stroke();
            }
          } else if (c.ink && !geom.survey) {
            const pat = getHatchPattern(ctx, c, "inkForest", pxPerWorld, false);
            if (pat) {
              ctx.fillStyle = pat;
              ctx.globalAlpha = 1;
              if (fp) ctx.fill(fp);
              else ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      // Physical z-order: roads -> rivers -> lakes -> hills -> trees -> peaks
      if (showNetworks && geom.roadGeoms?.length) {
        const streetMaxZ = Math.max(2.4, zoomRatio);
        const tramMaxZ = Math.max(2.2, zoomRatio);
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let ri = 0; ri < geom.roadGeoms.length; ri++) {
          const r = geom.roadGeoms[ri];
          if (r.kind === "sealane") continue;
          const minZ = r.minZoom ?? 1.8;
          // Exact SVG parity (AtlasTerrain roadsMarkup): Dublin/Janloon streets, lanes, trams & regional roads stay visible at 1x!
          let visible = false;
          if (
            r.kind === "highway" ||
            r.kind === "road" ||
            r.kind === "track" ||
            r.kind === "avenue" ||
            r.kind === "rail" ||
            r.kind === "canal" ||
            r.kind === "wall"
          ) {
            visible = true;
          } else if (r.kind === "street") {
            visible = minZ <= streetMaxZ;
          } else if (r.kind === "tram") {
            visible = minZ <= tramMaxZ;
          } else if (r.kind === "lane") {
            visible = geom.survey || (zoomRatio >= 2.2 && minZ <= zoomRatio);
          } else {
            visible = zoomRatio >= minZ;
          }
          if (!visible) continue;
          const rBox = p2d?.roadBoxes?.[ri];
          if (usePolyCulling && rBox && !boxIntersectsView(rBox, activeView, 12)) continue;
          const alpha =
            r.kind === "highway"
              ? zoomRatio > 1.45
                ? Math.min(0.88, 0.48 + (zoomRatio - 1.45) * 0.32)
                : 0.48
              : r.kind === "road"
                ? zoomRatio > 1.45
                  ? Math.min(0.88, 0.52 + (zoomRatio - 1.45) * 0.32)
                  : 0.52
                : r.kind === "track"
                  ? zoomRatio > 1.45
                    ? Math.min(0.82, 0.44 + (zoomRatio - 1.45) * 0.3)
                    : 0.44
                  : zoomRatio >= minZ
                    ? Math.min(0.95, 0.68 + (zoomRatio - minZ) * 0.25)
                    : 0.85;

          const rp = p2d?.roadP2D?.[ri];
          const strokeRoad = () => {
            if (rp) ctx.stroke(rp);
            else ctx.stroke();
          };
          if (!rp) {
            ctx.beginPath();
            if (r.straight) tracePoly(ctx, r.points, false);
            else traceCubics(ctx, r.cubics, false);
          }

          if (r.kind === "canal") {
            ctx.setLineDash([]);
            ctx.strokeStyle = c.water;
            ctx.lineWidth = 2.6 * strokeScale;
            ctx.globalAlpha = 0.88;
            strokeRoad();
            ctx.strokeStyle = c.ink ? "#ffffff" : c.sea;
            ctx.lineWidth = 1.25 * strokeScale;
            ctx.globalAlpha = 1;
            strokeRoad();
          } else if (r.kind === "avenue") {
            ctx.setLineDash([]);
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 2.15 * strokeScale;
            ctx.globalAlpha = c.ink ? 0.72 : 0.56;
            strokeRoad();
            ctx.strokeStyle = c.ink ? "#ffffff" : c.paper;
            ctx.lineWidth = 1.15 * strokeScale;
            ctx.globalAlpha = 1;
            strokeRoad();
          } else if (r.kind === "street") {
            ctx.setLineDash([]);
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 1.15 * strokeScale;
            ctx.globalAlpha = c.ink ? 0.54 : 0.44;
            strokeRoad();
            ctx.strokeStyle = c.ink ? "#ffffff" : c.paper;
            ctx.lineWidth = 0.55 * strokeScale;
            ctx.globalAlpha = 0.84;
            strokeRoad();
          } else if (r.kind === "lane") {
            ctx.setLineDash([]);
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = (zoomRatio >= 3.2 ? 0.68 : 0.46) * strokeScale;
            ctx.globalAlpha = c.ink ? 0.36 : 0.3;
            strokeRoad();
            if (zoomRatio >= 4.0) {
              ctx.strokeStyle = c.ink ? "#ffffff" : c.paper;
              ctx.lineWidth = 0.34 * strokeScale;
              ctx.globalAlpha = 0.78;
              strokeRoad();
            }
          } else if (r.kind === "rail") {
            ctx.setLineDash([]);
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 1.05 * strokeScale;
            ctx.globalAlpha = 0.82;
            strokeRoad();
            ctx.lineWidth = 2.8 * strokeScale;
            ctx.setLineDash([1.0 * strokeScale, 4.2 * strokeScale]);
            ctx.globalAlpha = 0.62;
            strokeRoad();
            ctx.setLineDash([]);
          } else if (r.kind === "wall") {
            const prevCap = ctx.lineCap;
            const prevJoin = ctx.lineJoin;
            ctx.lineCap = "butt";
            ctx.lineJoin = "miter";
            ctx.setLineDash([]);
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = 3.4 * strokeScale;
            ctx.globalAlpha = 0.64;
            strokeRoad();
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 2.1 * strokeScale;
            ctx.globalAlpha = 0.88;
            strokeRoad();
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = 0.75 * strokeScale;
            ctx.globalAlpha = 0.82;
            strokeRoad();
            ctx.strokeStyle = c.pen;
            ctx.lineWidth = 3.3 * strokeScale;
            ctx.setLineDash([1.25 * strokeScale, 3.75 * strokeScale]);
            ctx.globalAlpha = 0.86;
            strokeRoad();
            ctx.setLineDash([]);
            ctx.lineCap = prevCap;
            ctx.lineJoin = prevJoin;
          } else if (r.kind === "tram") {
            ctx.strokeStyle = c.ink ? c.pen : c.water;
            ctx.lineWidth = 0.8 * strokeScale;
            ctx.setLineDash([3.0 * strokeScale, 2.4 * strokeScale]);
            ctx.globalAlpha = 0.72;
            strokeRoad();
            ctx.setLineDash([]);
          } else {
            const isHighway = r.kind === "highway";
            const rw = (isHighway ? 1.35 : r.kind === "track" ? 0.8 : 1.02) * strokeScale;
            ctx.setLineDash([]);
            ctx.strokeStyle = c.paper;
            ctx.lineWidth = rw + 1.3 * strokeScale;
            ctx.globalAlpha = alpha * 0.58;
            strokeRoad();
            ctx.strokeStyle = c.ink ? c.pen : isHighway ? c.trim : c.bark || c.trim;
            ctx.lineWidth = rw;
            ctx.setLineDash(
              isHighway
                ? [6.5 * strokeScale, 2.8 * strokeScale]
                : r.kind === "track"
                  ? [1.8 * strokeScale, 3.0 * strokeScale]
                  : [4.2 * strokeScale, 3.0 * strokeScale],
            );
            ctx.globalAlpha = alpha;
            strokeRoad();
            ctx.setLineDash([]);
          }
        }
        ctx.setLineDash([]);
        ctx.restore();
      }

      // Rivers BEFORE lakes (smooth C1 curves)
      if (layers.rivers && showWater && geom.riverGeoms.length) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const rw = weights.river * strokeScale;
        const widths = [rw * 0.62, rw * 1.0, rw * 1.54];
        const haloOp = c.modern ? 0.2 : c.ink ? 0.76 : 0.58;
        for (let tier = 0; tier < 3; tier++) {
          const rp = p2d?.riverTierP2D?.[tier];
          if (!rp) {
            ctx.beginPath();
            let any = false;
            for (const r of geom.riverGeoms) {
              const pts = r.tiers[tier];
              if (pts && pts.length >= 2) {
                traceSmoothPoly(ctx, pts, false);
                any = true;
              }
            }
            if (!any) continue;
          }
          ctx.strokeStyle = c.paper;
          ctx.lineWidth = widths[tier] + (c.modern ? 1.0 : 1.4) * strokeScale;
          ctx.globalAlpha = haloOp;
          if (rp) ctx.stroke(rp);
          else ctx.stroke();
          ctx.strokeStyle = c.water;
          ctx.lineWidth = widths[tier];
          ctx.globalAlpha = 1;
          if (rp) ctx.stroke(rp);
          else ctx.stroke();
        }
        ctx.restore();
      }

      if (layers.lakes && showWater && geom.lakePolys.length) {
        const lp = selectVisiblePath(p2d?.lakeItems, p2d?.lakeP2D, activeView, 8, usePolyCulling);
        if (lp !== EMPTY_PATH) {
          ctx.save();
          ctx.lineJoin = "round";
          if (!lp) traceRegion(geom.lakePolys);
          if (c.ink) {
            ctx.fillStyle = c.paper;
            if (lp) ctx.fill(lp);
            else ctx.fill();
            const wPat = getHatchPattern(ctx, c, "inkWater", pxPerWorld, false);
            if (wPat) {
              ctx.fillStyle = wPat;
              if (lp) ctx.fill(lp);
              else ctx.fill();
            }
            ctx.strokeStyle = c.water;
            ctx.lineWidth = 3.2 * strokeScale;
            ctx.globalAlpha = 0.16;
            if (lp) ctx.stroke(lp);
            else ctx.stroke();
            ctx.lineWidth = 1.05 * strokeScale;
            ctx.globalAlpha = 1;
            if (lp) ctx.stroke(lp);
            else ctx.stroke();
          } else {
            ctx.fillStyle = c.sea;
            if (lp) ctx.fill(lp);
            else ctx.fill();
            ctx.strokeStyle = c.water;
            ctx.lineWidth = 0.95 * strokeScale;
            if (lp) ctx.stroke(lp);
            else ctx.stroke();
            ctx.strokeStyle = c.shore;
            ctx.lineWidth = (c.modern ? 2.6 : 3.2) * strokeScale;
            ctx.globalAlpha = c.modern ? 0.36 : 0.28;
            if (lp) ctx.stroke(lp);
            else ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Scale-adaptive multi-LOD hills, trees & mountains (4×–6× HiDPI copperplate sprites or live AtlasSymbols vectors!)
      const hasTrees = layers.trees && (geom.treesByLod ? geom.treesByLod[0].length > 0 : geom.trees.length > 0);
      const hasPeaks = layers.peaks && (geom.peaksByLod ? geom.peaksByLod[0].length > 0 : geom.peaks.length > 0);
      const hasHills = layers.peaks && (geom.hills?.length || 0) > 0;
      const sprites = useSprites && showTerrain && (hasTrees || hasPeaks || hasHills) ? getGlyphSprites(c, spriteOversample) : null;

      if (hasHills && showTerrain) {
        const pad = 26 * glyphScale;
        ctx.save();
        if (sprites) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
        }
        const hb = sprites ? sprites.hillBox : null;
        let curAlpha = 1;
        for (let i = 0; i < geom.hills.length; i++) {
          const [hx, hy, hs, hk, hlod] = geom.hills[i];
          const lod = hlod || 0;
          if (lod > maxLod) continue;
          if (!inView(hx, hy, pad, activeView)) continue;
          const a = lod === 1 && lod1Alpha < 0.99 ? lod1Alpha : 1;
          if (a !== curAlpha) {
            ctx.globalAlpha = a;
            curAlpha = a;
          }
          const s = hs * glyphScale;
          if (sprites) ctx.drawImage(sprites.hills[hk & 3], hx - hb[0] * s, hy - hb[1] * s, hb[2] * s, hb[3] * s);
          else drawHill(ctx, c, hx, hy, s, hk);
        }
        ctx.restore();
      }

      // Partitioned treesByLod[0..maxTreeLod]: skips 100% of invisible LOD 1 understory trees at zoom 1×!
      if (hasTrees && showTerrain) {
        const pad = 18 * glyphScale;
        ctx.save();
        if (sprites) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
        }
        const tb = sprites ? sprites.treeBox : null;
        const maxTreeLod = Math.min(1, maxLod);
        if (geom.treesByLod) {
          for (let lod = 0; lod <= maxTreeLod; lod++) {
            const list = geom.treesByLod[lod];
            if (!list || !list.length) continue;
            const a = lod === 1 ? lod1Alpha : 1;
            if (a <= 0.02) continue;
            ctx.globalAlpha = a < 0.99 ? a : 1;
            for (let i = 0; i < list.length; i++) {
              const [tx, ty, ts, tk] = list[i];
              if (!inView(tx, ty, pad, activeView)) continue;
              const s = ts * glyphScale;
              if (sprites) ctx.drawImage(sprites.trees[tk & 7], tx - tb[0] * s, ty - tb[1] * s, tb[2] * s, tb[3] * s);
              else drawTree(ctx, c, tx, ty, s, tk);
            }
          }
        } else {
          let curAlpha = 1;
          for (let i = 0; i < geom.trees.length; i++) {
            const [tx, ty, ts, tk, tlod] = geom.trees[i];
            const lod = tlod || 0;
            if (lod > maxTreeLod) continue;
            if (!inView(tx, ty, pad, activeView)) continue;
            const a = lod === 1 && lod1Alpha < 0.99 ? lod1Alpha : 1;
            if (a !== curAlpha) {
              ctx.globalAlpha = a;
              curAlpha = a;
            }
            const s = ts * glyphScale;
            if (sprites) ctx.drawImage(sprites.trees[tk & 7], tx - tb[0] * s, ty - tb[1] * s, tb[2] * s, tb[3] * s);
            else drawTree(ctx, c, tx, ty, s, tk);
          }
        }
        ctx.restore();
      }

      // Partitioned peaksByLod[0..maxLod]: skips 71% of invisible LOD 1/2 peaks at zoom 1×!
      if (hasPeaks && showTerrain) {
        const pad = 30 * glyphScale;
        ctx.save();
        if (sprites) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
        }
        const pb = sprites ? sprites.peakBox : null;
        if (geom.peaksByLod) {
          for (let lod = 0; lod <= maxLod; lod++) {
            const list = geom.peaksByLod[lod];
            if (!list || !list.length) continue;
            const a = lod === 0 ? 1 : lod === 1 ? lod1Alpha : lod2Alpha;
            if (a <= 0.02) continue;
            ctx.globalAlpha = a < 0.99 ? a : 1;
            for (let i = 0; i < list.length; i++) {
              const [px, py, ps, pk] = list[i];
              if (!inView(px, py, pad, activeView)) continue;
              const s = ps * glyphScale;
              if (sprites) ctx.drawImage(sprites.peaks[pk & 7], px - pb[0] * s, py - pb[1] * s, pb[2] * s, pb[3] * s);
              else drawPeak(ctx, c, px, py, s, pk);
            }
          }
        } else {
          let curAlpha = 1;
          for (let i = 0; i < geom.peaks.length; i++) {
            const [px, py, ps, pk, plod] = geom.peaks[i];
            const lod = plod || 0;
            if (lod > maxLod) continue;
            if (!inView(px, py, pad, activeView)) continue;
            const a = lod === 0 ? 1 : lod === 1 ? lod1Alpha : lod2Alpha;
            if (a <= 0.02) continue;
            const effA = a < 0.99 ? a : 1;
            if (effA !== curAlpha) {
              ctx.globalAlpha = effA;
              curAlpha = effA;
            }
            const s = ps * glyphScale;
            if (sprites) ctx.drawImage(sprites.peaks[pk & 7], px - pb[0] * s, py - pb[1] * s, pb[2] * s, pb[3] * s);
            else drawPeak(ctx, c, px, py, s, pk);
          }
        }
        ctx.restore();
      }
      ctx.restore(); // end clipLand
    }

    // 4. Smooth curved Catmull-Rom boundaries, coast ink, paper grain, ships, panel dividers, ornaments
    if (layers.boundaries && showBoundaries && geom.boundaryCurves?.length) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const bp = p2d?.boundaryP2D;
      const strokeB = () => {
        if (bp) ctx.stroke(bp);
        else {
          ctx.beginPath();
          for (const b of geom.boundaryCurves) traceCubics(ctx, b.cubics, b.closed);
          ctx.stroke();
        }
      };
      if (!c.ink) {
        ctx.setLineDash([]);
        ctx.strokeStyle = c.boundary;
        ctx.lineWidth = (weights.boundary + 3.2) * strokeScale;
        ctx.globalAlpha = 0.11;
        strokeB();
      }
      ctx.setLineDash([]);
      ctx.strokeStyle = c.paper;
      ctx.lineWidth = (weights.boundary + 1.5) * strokeScale;
      ctx.globalAlpha = c.modern ? 0.36 : 0.52;
      strokeB();
      ctx.strokeStyle = c.boundary;
      ctx.lineWidth = weights.boundary * strokeScale;
      ctx.setLineDash([7 * strokeScale, 3 * strokeScale, 1.4 * strokeScale, 3 * strokeScale]);
      ctx.globalAlpha = 1;
      strokeB();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (layers.coast && geom.hasCoast && visCoastClip !== EMPTY_PATH) {
      ctx.save();
      ctx.lineJoin = "round";
      ctx.strokeStyle = c.pen;
      ctx.lineWidth = weights.coast * strokeScale;
      if (visCoastClip) ctx.stroke(visCoastClip);
      else {
        traceRegion(geom.coastPolys);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (layers.texture && showTerrain) {
      if (geo.standard >= 3) blitPlateTexture(ctx, activeView, c.fade, 0.78, 0.68, 0.26);
      else blitTextureLayer(ctx, activeView, c.fade || "#6a4726", 0.78, 0.24);
    }

    if (layers.ships && showTerrain && showOrnaments) {
      for (const s of geo.ships || []) {
        const sc = s[2] ?? 1;
        if (!inView(s[0], s[1], 80 * sc, activeView)) continue;
        if (geom.survey && typeof drawSteamer === "function") drawSteamer(ctx, c, s[0], s[1], sc);
        else drawShip(ctx, c, s[0], s[1], sc);
      }
    }

    if (geom.scene && showTerrain) {
      AC.drawElevationScene(ctx, AC.elevationMod.landPalette(c), geom.scene, activeView, {
        zoomRatio, strokeScale, pxPerWorld, showTerrain, showNetworks: true, showHatch: opts.showHatch,
      });
    }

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

    if (geo.panels) drawPanelSeparators(ctx, c, geo.panels, showOrnaments);

    if (showOrnaments) {
      if (layers.compass && geo.compass) drawCompass(ctx, c, geo.compass, geo);
      drawCartouche(ctx, c, data);
      drawNeatline(ctx, c);
    }
  }

  function drawOverlaysLayer(ctx, c, overlays, opts = {}) {
    const ovMod = getOverlays();
    if (ovMod && overlays?.length) {
      ovMod.drawCanvas(ctx, c, overlays, { ac: AC, ...opts });
    }
  }

  AC.drawOverlaysLayer = drawOverlaysLayer;
  AC.drawLandBase = drawLandBase;
})(_AtlasCanvasInternals);
