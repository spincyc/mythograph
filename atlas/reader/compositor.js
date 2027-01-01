// 60fps Canvas2D compositor, camera physics, DPR watcher, relief loader, and pointer/hover hit-testing.
((MR) => {
  const { map, labelsMod, trips, renderer, esc, world, panelCells, $, clamp } = MR;

  // Multiplying the fitted scale by 2.4 and dividing again can yield
  // 2.3999999999999995. The two panes, picking and export must agree at a cut.
  function viewZoom(camera = MR) {
    const z = Math.max(1, camera.scale / Math.max(1e-4, camera.fitted));
    return camera.data?.geography?.standard === 4 ? Number(z.toPrecision(14)) : z;
  }

  // During motion cache a plate for each change of detail. Once the camera
  // settles we still draw at its exact scale, in the visible rectangle only.
  const depths = new WeakMap();
  function plateDepth(camera = MR) {
    const g = camera.data?.geography;
    if (g?.standard !== 4) return 1;
    if (!depths.has(g)) {
      const steps = new Set(g.chart === "timeline" ? [1, 1.6, 2.8, 4.8] : [1, 2.4, 6]);
      function add(rows) {
        for (const row of rows || []) {
          if (row.minZoom) steps.add(row.minZoom);
          if (row.maxZoom) steps.add(row.maxZoom);
        }
      }
      for (const rows of [g.engraving, g.nodes, g.edges, g.events, g.links, g.spans, g.annotations]) add(rows);
      for (const ov of g.overlays || []) {
        add(ov.lines);
        add(ov.polygons);
        add(ov.markers);
      }
      depths.set(g, [...steps].sort((a, b) => b - a));
    }
    const zoom = viewZoom(camera);
    return depths.get(g).find(step => step <= zoom);
  }

  function quantizeZoom(z) {
    let tier = MR.ZOOM_TIERS[0];
    for (let i = 1; i < MR.ZOOM_TIERS.length; i++) {
      if (z >= MR.ZOOM_TIERS[i]) tier = MR.ZOOM_TIERS[i];
      else break;
    }
    return tier;
  }

  function drawerInsetLeft() {
    if (window.innerWidth <= 720 || MR.dom.drawer.classList.contains("collapsed") || MR.dom.main.hidden) return 0;
    return 348;
  }

  function currentDpr() {
    return Math.min(MR.MAX_DPR, Math.max(1, window.devicePixelRatio || 1));
  }

  // Detect whether AtlasCanvas.renderBasePlate uses Wave 2 (ctx, data, c, opts) or legacy (canvas, data, styleId, reliefImg, opts).
  let basePlateUsesCtx = null;
  function renderPlateToCanvas(cv, dataObj, styleId, reliefBmp, opts) {
    if (basePlateUsesCtx === null) {
      const src = typeof renderer.renderBasePlate === "function" ? renderer.renderBasePlate.toString().slice(0, 120) : "";
      basePlateUsesCtx =
        /^\s*(?:async\s+)?function\s*\w*\s*\(\s*ctx\b|^\s*\(\s*ctx\b/.test(src) &&
        !/\(\s*canvas\b/.test(src);
    }
    const w = opts.width || 2800;
    const h = opts.height || 1920;
    const box = opts.box || world;
    const zoomRatio = opts.zoomRatio || 1;
    const disp = opts.displayOpts || opts.display || MR.displayOpts;

    if (basePlateUsesCtx) {
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const ctx = cv.getContext("2d");
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const sx = w / box[2],
        sy = h / box[3];
      ctx.scale(sx, sy);
      ctx.translate(-box[0], -box[1]);
      renderer.renderBasePlate(ctx, dataObj, dataObj.styles[styleId], {
        width: w,
        height: h,
        box,
        viewBox: [box[0], box[1], box[0] + box[2], box[1] + box[3]],
        zoomRatio,
        pxPerWorld: Math.max(sx, sy),
        reliefImg: reliefBmp,
        display: disp,
        displayOpts: disp,
        activeOverlays: opts.activeOverlays ?? MR.activeOverlaysFor?.(dataObj) ?? null,
        activeBooks: opts.activeBooks || null,
        dynamicView: opts.dynamicView ?? null,
        dynamicKey: opts.dynamicKey || "",
        skipOrnaments: opts.skipOrnaments,
      });
      ctx.restore();
    } else {
      renderer.renderBasePlate(cv, dataObj, styleId, reliefBmp, {
        width: w,
        height: h,
        box,
        zoomRatio,
        display: disp,
        displayOpts: disp,
        activeOverlays: opts.activeOverlays ?? MR.activeOverlaysFor?.(dataObj) ?? null,
        activeBooks: opts.activeBooks || null,
        dynamicView: opts.dynamicView ?? null,
        dynamicKey: opts.dynamicKey || "",
        skipOrnaments: opts.skipOrnaments,
      });
    }
  }

  function clearPlateCache() {
    for (const cv of MR.plateCache.values()) {
      cv.width = 0;
      cv.height = 0;
    }
    MR.plateCache.clear();
    MR.plateKey = "";
    MR.sharpBox = null;
  }

  function releaseActiveRelief() {
    if (MR.reliefIdleTimer) {
      clearTimeout(MR.reliefIdleTimer);
      MR.reliefIdleTimer = 0;
    }
    const nextGen = (MR.activeRelief.gen || 0) + 1;
    if (MR.activeRelief.bitmap && typeof MR.activeRelief.bitmap.close === "function") {
      try {
        MR.activeRelief.bitmap.close();
      } catch {}
    }
    MR.activeRelief = { worldId: null, bitmap: null, loading: null, isHd: false, gen: nextGen };
  }

  function shrinkStageCanvases() {
    const { baseCanvas, overlayCanvas, hoverCanvas, cameraLayer } = MR.dom;
    if (baseCanvas) {
      baseCanvas.width = 0;
      baseCanvas.height = 0;
    }
    if (overlayCanvas) {
      overlayCanvas.width = 0;
      overlayCanvas.height = 0;
    }
    if (hoverCanvas) {
      hoverCanvas.width = 0;
      hoverCanvas.height = 0;
    }
    if (cameraLayer) cameraLayer.style.transform = "";
    MR.rendered.valid = false;
    MR.sharpBox = null;
  }

  function updateViewMetrics() {
    const { view, baseCanvas, overlayCanvas, hoverCanvas } = MR.dom;
    const r = view.getBoundingClientRect();
    MR.viewW = Math.max(1, r.width);
    MR.viewH = Math.max(1, r.height);
    MR.viewLeft = r.left;
    MR.viewTop = r.top;
    const dpr = currentDpr();
    MR.lastSeenDpr = window.devicePixelRatio || 1;
    const rawMargin = MR.viewW >= 480 ? Math.min(160, Math.round(Math.min(MR.viewW, MR.viewH) * 0.2)) : 48;
    // Scale overscan modestly on HiDPI displays so GPU-composited pan headroom stays smooth
    // while guaranteeing full native 1:1 physical pixel DPR on 4K/5K/6K/Retina monitors.
    MR.overMargin = MR.viewW >= 480 ? Math.max(96, Math.min(rawMargin, Math.round(240 / Math.max(1, dpr)))) : 48;
    MR.bufCssW = MR.viewW + MR.overMargin * 2;
    MR.bufCssH = MR.viewH + MR.overMargin * 2;

    const areaCap = MR.isTouchMobile() ? MR.MAX_AREA_MOBILE : MR.MAX_AREA_DESKTOP;
    const areaDprBase = Math.sqrt(areaCap / Math.max(1, MR.bufCssW * MR.bufCssH));
    const areaDprHover = Math.sqrt(areaCap / Math.max(1, MR.viewW * MR.viewH));

    MR.dprBase = Math.min(
      dpr,
      MR.MAX_CANVAS_W / Math.max(1, MR.bufCssW),
      MR.MAX_CANVAS_H / Math.max(1, MR.bufCssH),
      areaDprBase,
    );
    MR.dprHover = Math.min(
      dpr,
      MR.MAX_CANVAS_W / Math.max(1, MR.viewW),
      MR.MAX_CANVAS_H / Math.max(1, MR.viewH),
      areaDprHover,
    );

    const bw = Math.max(1, Math.round(MR.bufCssW * MR.dprBase));
    const bh = Math.max(1, Math.round(MR.bufCssH * MR.dprBase));
    MR.dprBaseX = bw / MR.bufCssW;
    MR.dprBaseY = bh / MR.bufCssH;
    if (baseCanvas.width !== bw || baseCanvas.height !== bh) {
      baseCanvas.width = bw;
      baseCanvas.height = bh;
    }
    if (overlayCanvas.width !== bw || overlayCanvas.height !== bh) {
      overlayCanvas.width = bw;
      overlayCanvas.height = bh;
    }
    baseCanvas.dataset.dpr = MR.dprBase.toFixed(3);
    const posCss = {
      left: -MR.overMargin + "px",
      top: -MR.overMargin + "px",
      width: MR.bufCssW + "px",
      height: MR.bufCssH + "px",
    };
    Object.assign(baseCanvas.style, posCss);
    Object.assign(overlayCanvas.style, posCss);

    const hw = Math.max(1, Math.round(MR.viewW * MR.dprHover));
    const hh = Math.max(1, Math.round(MR.viewH * MR.dprHover));
    MR.dprHoverX = hw / MR.viewW;
    MR.dprHoverY = hh / MR.viewH;
    if (hoverCanvas.width !== hw || hoverCanvas.height !== hh) {
      hoverCanvas.width = hw;
      hoverCanvas.height = hh;
    }
    MR.sharpBox = null;
    MR.rendered.valid = false;
    MR.forceCommit = true;
    if (MR.watchedDpr !== MR.lastSeenDpr) watchDevicePixelRatio();
  }

  function dataUriToBlob(uri) {
    const idx = uri.indexOf(";base64,");
    if (idx < 0) return null;
    const mime = uri.slice(5, idx) || "image/jpeg";
    const bin = atob(uri.slice(idx + 8));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  async function ensureReliefBitmap(worldObj, { hd = false } = {}) {
    if (!worldObj) return null;
    const wantHd = Boolean(hd && worldObj._reliefHdUrl);
    const src = wantHd ? worldObj._reliefHdUrl : worldObj.relief || worldObj._reliefUrl;
    if (!src) return null;

    if (MR.activeRelief.worldId === worldObj.id && MR.activeRelief.bitmap && (!wantHd || MR.activeRelief.isHd)) {
      return MR.activeRelief.bitmap;
    }
    if (
      MR.activeRelief.worldId === worldObj.id &&
      MR.activeRelief.loading &&
      MR.activeRelief.loadingHd === wantHd
    ) {
      return MR.activeRelief.loading;
    }

    const keepOldDuringUpgrade =
      wantHd && MR.activeRelief.worldId === worldObj.id && MR.activeRelief.bitmap && !MR.activeRelief.isHd;
    const oldBmp = keepOldDuringUpgrade ? MR.activeRelief.bitmap : null;
    if (!keepOldDuringUpgrade && MR.activeRelief.bitmap && typeof MR.activeRelief.bitmap.close === "function") {
      try {
        MR.activeRelief.bitmap.close();
      } catch {}
    }

    const gen = (MR.activeRelief.gen || 0) + 1;
    const promise = (async () => {
      try {
        let blob;
        if (src.startsWith("data:")) {
          blob = dataUriToBlob(src);
        } else {
          const resp = await fetch(src);
          if (!resp.ok) throw new Error("Relief HTTP " + resp.status);
          blob = await resp.blob();
        }
        const bmp = await createImageBitmap(blob);
        if (MR.activeRelief.gen === gen && MR.data?.id === worldObj.id && !MR.dom.main.hidden) {
          if (oldBmp && oldBmp !== bmp && typeof oldBmp.close === "function") {
            try {
              oldBmp.close();
            } catch {}
          }
          MR.activeRelief = { worldId: worldObj.id, bitmap: bmp, loading: null, loadingHd: false, isHd: wantHd, gen };
          MR.plateKey = "";
          MR.sharpBox = null;
          MR.forceCommit = true;
          schedule(true);
          return bmp;
        }
        if (typeof bmp.close === "function") {
          try {
            bmp.close();
          } catch {}
        }
        return null;
      } catch {
        // Fallback to HTMLImageElement decode (or preserve standard bitmap if HD fetch failed offline)
        if (keepOldDuringUpgrade) {
          if (MR.activeRelief.gen === gen) {
            MR.activeRelief.loading = null;
            MR.activeRelief.loadingHd = false;
          }
          return oldBmp;
        }
        return await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            if (MR.activeRelief.gen === gen && MR.data?.id === worldObj.id && !MR.dom.main.hidden) {
              MR.activeRelief = { worldId: worldObj.id, bitmap: img, loading: null, loadingHd: false, isHd: wantHd, gen };
              MR.plateKey = "";
              MR.sharpBox = null;
              MR.forceCommit = true;
              schedule(true);
              resolve(img);
            } else {
              resolve(null);
            }
          };
          img.onerror = () => {
            if (MR.activeRelief.gen === gen) {
              MR.activeRelief.loading = null;
              MR.activeRelief.loadingHd = false;
            }
            resolve(null);
          };
          img.src = src;
        });
      }
    })();

    MR.activeRelief = {
      worldId: worldObj.id,
      bitmap: keepOldDuringUpgrade ? oldBmp : null,
      loading: promise,
      loadingHd: wantHd,
      isHd: false,
      gen,
    };
    return promise;
  }

  function targetPlateWidth() {
    const fitCssW = Math.min(MR.viewW, MR.viewH * 1.55);
    const raw = Math.ceil((fitCssW * MR.dprBase * 1.25) / 256) * 256;
    const cap = MR.isTouchMobile() ? 3328 : 4864;
    return clamp(raw, 2560, cap);
  }

  function activeTimelineBookSet() {
    if (
      MR.data?.geography?.chart !== "timeline" ||
      MR.displayOpts.focusActiveBooks === false ||
      !MR.selectedBooks?.length
    ) {
      return null;
    }
    return new Set(MR.selectedBooks.map((b) => b.title));
  }

  function getCurrentGeom() {
    if (!MR.data) return null;
    const chart = MR.data.geography?.chart || "land";
    const isDyn = MR.isDynamicChart();
    const dv = isDyn ? MR.dynamicView : null;
    const dynKey = isDyn ? MR.dynamicViewKey() : "";
    const gKey = [MR.data.id, chart, chart === "diagram" ? MR.style || "" : "", dynKey].join("|");
    if (MR.lastGeom && MR.lastGeomKey === gKey) return MR.lastGeom;
    const prepOpts = dynKey ? { maxLod: 0, dynamicView: dv, dynamicKey: dynKey } : { maxLod: 0 };
    const geom = map.prepareWorld(MR.data, chart, prepOpts);
    if (chart === "diagram" && typeof AtlasDiagram !== "undefined") {
      const c = MR.data.styles?.[MR.style] || Object.values(MR.data.styles || {})[0];
      if (c && (!geom.hits?.length || dynKey)) {
        const scene = AtlasDiagram.buildScene(c, MR.data.geography, geom, MR.data, {
          dynamicView: dv,
          dynamicKey: dynKey,
          displayOpts: MR.displayOpts,
        });
        if (scene?.meta) geom.sceneMeta = scene.meta;
      }
    }
    MR.lastGeom = geom;
    MR.lastGeomKey = gKey;
    return geom;
  }

  function computePlateKey(reliefBmp, plateW = targetPlateWidth()) {
    const relTier = reliefBmp ? (MR.activeRelief.isHd ? 2 : 1) : 0;
    const chart = MR.data?.geography?.chart;
    const dynKey = MR.isDynamicChart() ? MR.dynamicViewKey() : "";
    const bookKey =
      chart === "timeline" && MR.displayOpts.focusActiveBooks !== false && MR.selectedBooks?.length
        ? MR.selectedBooks.map((b) => b.title).join(",")
        : "";
    const measured = MR.data.geography?.standard === 4;
    const labelMask =
      measured || chart === "diagram" ? (MR.displayOpts.settlements ? 2 : 0) | (MR.displayOpts.titles ? 1 : 0) : "";
    const ovMask = MR.overlayMaskFor?.(MR.data) || "";
    const key = [MR.data.id, MR.style, MR.displayBaseMask(), relTier, plateW, bookKey, labelMask, dynKey, ovMask];
    if (measured) key.push(plateDepth());
    return key.join("|");
  }

  function getBasePlateCanvas() {
    if (!MR.data || !MR.style) return null;
    const c = MR.data.styles[MR.style];
    const wantsRelief = !!(c.usesRelief && MR.displayOpts.terrain && (MR.data.relief || MR.data._reliefUrl));
    const reliefBmp = wantsRelief && MR.activeRelief.worldId === MR.data.id ? MR.activeRelief.bitmap : null;
    if (wantsRelief && !reliefBmp) {
      ensureReliefBitmap(MR.data);
    }
    const plateW = targetPlateWidth();
    const nextKey = computePlateKey(reliefBmp, plateW);
    MR.plateKey = nextKey;
    const hit = MR.plateCache.get(nextKey);
    if (hit) {
      MR.plateCache.delete(nextKey);
      MR.plateCache.set(nextKey, hit);
      return hit;
    }
    const plateH = Math.round((plateW * world[3]) / world[2]);
    const cacheLimit = plateW >= 4096 || MR.isTouchMobile() ? 2 : 3;
    let cv = null;
    while (MR.plateCache.size >= cacheLimit) {
      const oldestKey = MR.plateCache.keys().next().value;
      const oldCv = MR.plateCache.get(oldestKey);
      MR.plateCache.delete(oldestKey);
      if (!cv) cv = oldCv;
      else if (oldCv) {
        oldCv.width = 0;
        oldCv.height = 0;
      }
    }
    if (!cv) cv = document.createElement("canvas");
    const dynView = MR.isDynamicChart() ? MR.dynamicView : null;
    const dynKey = MR.isDynamicChart() ? MR.dynamicViewKey() : "";
    renderPlateToCanvas(cv, MR.data, MR.style, reliefBmp, {
      width: plateW,
      height: plateH,
      zoomRatio: plateDepth(),
      displayOpts: MR.displayOpts,
      activeBooks: activeTimelineBookSet(),
      dynamicView: dynView,
      dynamicKey: dynKey,
    });
    MR.plateCache.set(nextKey, cv);
    MR.sharpBox = null;
    return cv;
  }

  function visibleRoutes(includeAllStops = false) {
    return MR.routes
      .map((r, idx) => ({ r, idx }))
      .filter(({ r }) => !r.hidden)
      .map(({ r, idx }) => {
        if (includeAllStops || MR.current < 0) return { ...r, fullStops: r.stops, _origIdx: idx };
        if (MR.syncAll) {
          const mainLen = Math.max(1, (MR.routes[MR.activeRoute]?.stops.length || 1) - 1);
          const frac = MR.current / mainLen;
          const stopEnd = Math.min(r.stops.length, Math.max(1, Math.round(frac * (r.stops.length - 1)) + 1));
          return { ...r, stops: r.stops.slice(0, stopEnd), fullStops: r.stops, _origIdx: idx };
        }
        if (idx === MR.activeRoute) return { ...r, stops: r.stops.slice(0, MR.current + 1), fullStops: r.stops, _origIdx: idx };
        return { ...r, fullStops: r.stops, _origIdx: idx };
      });
  }

  function cancelDeferredRender(clearWheel = false) {
    if (MR.settleTimer) {
      clearTimeout(MR.settleTimer);
      MR.settleTimer = 0;
    }
    if (MR.sharpenTimer) {
      clearTimeout(MR.sharpenTimer);
      MR.sharpenTimer = 0;
    }
    if (MR.sharpenIdle && typeof cancelIdleCallback === "function") {
      cancelIdleCallback(MR.sharpenIdle);
      MR.sharpenIdle = 0;
    }
    if (clearWheel) {
      if (MR.wheelTimer) {
        clearTimeout(MR.wheelTimer);
        MR.wheelTimer = 0;
      }
      MR.wheelActive = false;
    }
  }

  function needsSharpBase() {
    if (!MR.data || !MR.style) return false;
    const zoomRatio = viewZoom();
    if (zoomRatio > 1.05) return true;
    const hit = MR.plateCache.get(MR.plateKey);
    const displayPhysW = world[2] * MR.scale * MR.dprBase;
    return !hit || displayPhysW > hit.width * 1.02;
  }

  function maybeUpgradeReliefHd() {
    if (!MR.data || !MR.style || !MR.data._reliefHdUrl) return;
    const c = MR.data.styles[MR.style];
    if (!c?.usesRelief || !MR.displayOpts.terrain) return;
    const zoomRatio = viewZoom();
    if (zoomRatio >= 2.4 && (!MR.activeRelief.isHd || MR.activeRelief.worldId !== MR.data.id)) {
      ensureReliefBitmap(MR.data, { hd: true });
    }
  }

  function queueSettledPasses(afterAnim = false) {
    cancelDeferredRender(false);
    if (MR.anim || MR.pointers.size || MR.wheelActive) return;
    if (
      !MR.rendered.valid ||
      MR.rendered.x !== MR.x ||
      MR.rendered.y !== MR.y ||
      MR.rendered.scale !== MR.scale ||
      MR.rendered.lowQual
    ) {
      MR.settleTimer = setTimeout(
        () => {
          MR.settleTimer = 0;
          if (!MR.anim && !MR.pointers.size && !MR.wheelActive && !MR.dom.main.hidden) {
            MR.forceCommit = true;
            schedule(true);
          }
        },
        afterAnim ? 16 : 90,
      );
      return;
    }
    maybeUpgradeReliefHd();
    if (needsSharpBase()) {
      MR.sharpenTimer = setTimeout(
        () => {
          MR.sharpenTimer = 0;
          const run = () => {
            MR.sharpenIdle = 0;
            if (!MR.anim && !MR.pointers.size && !MR.wheelActive && !MR.dom.main.hidden) renderSharpBase();
          };
          if (!afterAnim && typeof requestIdleCallback === "function") {
            MR.sharpenIdle = requestIdleCallback(run, { timeout: 320 });
          } else {
            run();
          }
        },
        afterAnim ? 40 : 160,
      );
    }
  }

  // Mobile-anchored LOD zoom shared consistently across drawTimelineLOD, hitOpts, drawHover, and renderSharpBase.
  function timelineLodZoom() {
    if (MR.data?.geography?.standard === 4) return viewZoom();
    const lodBase = MR.viewW < 640 ? Math.max(MR.fitted, (MR.viewH - 24) / world[3]) : MR.fitted;
    return Math.max(1, MR.scale / Math.max(1e-4, lodBase));
  }

  function renderSharpBase() {
    if (!MR.data || !MR.style || !needsSharpBase() || MR.anim || MR.pointers.size || MR.wheelActive) return;
    maybeUpgradeReliefHd();
    const zoomRatio =
      MR.data.geography?.chart === "timeline"
        ? timelineLodZoom()
        : viewZoom();
    if (!MR.rendered.valid || MR.rendered.x !== MR.x || MR.rendered.y !== MR.y || MR.rendered.scale !== MR.scale) {
      commitFrame(false);
    }
    if (
      MR.sharpBox &&
      MR.sharpBox.x === MR.rendered.x &&
      MR.sharpBox.y === MR.rendered.y &&
      MR.sharpBox.scale === MR.rendered.scale &&
      MR.sharpBox.key === MR.plateKey
    ) {
      return;
    }
    const c = MR.data.styles[MR.style];
    const wantsRelief = !!(c.usesRelief && MR.displayOpts.terrain);
    const reliefBmp = wantsRelief && MR.activeRelief.worldId === MR.data.id ? MR.activeRelief.bitmap : null;
    const boxX = (-MR.overMargin - MR.rendered.x) / MR.rendered.scale;
    const boxY = (-MR.overMargin - MR.rendered.y) / MR.rendered.scale;
    const boxW = MR.bufCssW / MR.rendered.scale;
    const boxH = MR.bufCssH / MR.rendered.scale;
    const { baseCanvas } = MR.dom;
    const dynView = MR.isDynamicChart() ? MR.dynamicView : null;
    const dynKey = MR.isDynamicChart() ? MR.dynamicViewKey() : "";
    renderPlateToCanvas(baseCanvas, MR.data, MR.style, reliefBmp, {
      width: baseCanvas.width,
      height: baseCanvas.height,
      box: [boxX, boxY, boxW, boxH],
      zoomRatio,
      displayOpts: MR.displayOpts,
      activeBooks: activeTimelineBookSet(),
      dynamicView: dynView,
      dynamicKey: dynKey,
    });
    const bctx = baseCanvas.getContext("2d");
    bctx.save();
    bctx.setTransform(MR.dprBaseX, 0, 0, MR.dprBaseY, 0, 0);
    const ox = MR.overMargin + MR.rendered.x,
      oy = MR.overMargin + MR.rendered.y;
    const w = world[2] * MR.rendered.scale,
      h = world[3] * MR.rendered.scale;
    if (ox > 0) bctx.clearRect(0, 0, ox, MR.bufCssH);
    if (oy > 0) bctx.clearRect(0, 0, MR.bufCssW, oy);
    if (ox + w < MR.bufCssW) bctx.clearRect(ox + w, 0, MR.bufCssW - (ox + w), MR.bufCssH);
    if (oy + h < MR.bufCssH) bctx.clearRect(0, oy + h, MR.bufCssW, MR.bufCssH - (oy + h));
    bctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    bctx.lineWidth = 1;
    bctx.strokeRect(ox - 0.5, oy - 0.5, w + 1, h + 1);
    bctx.restore();
    MR.sharpBox = { x: MR.rendered.x, y: MR.rendered.y, scale: MR.rendered.scale, key: MR.plateKey };
    baseCanvas.dataset.sharp = "1";
  }

  let hoverChecksOrigIdx = null;
  let hoverDrawsDynamic = null;
  let dynOverlayWantsStyleId = null;
  function drawHover() {
    if (!MR.data || !MR.style || MR.dom.main.hidden) return;
    const c = MR.data.styles[MR.style];
    const hoverFn = renderer.renderHoverLayer || renderer.drawHoverLayer;
    if (typeof hoverFn !== "function") return;
    if (hoverChecksOrigIdx === null) {
      const src = hoverFn.toString();
      hoverChecksOrigIdx = src.includes("_origIdx");
      hoverDrawsDynamic = src.includes("drawDynamicOverlay");
    }
    const jLayout = MR.displayOpts.routes && MR.usesJourneyOverlay() ? MR.lastJourneyLayout : null;
    let effHoverRoute = -1;
    if (MR.hoveredRouteIdx >= 0 && jLayout && !MR.routes[MR.hoveredRouteIdx]?.hidden) {
      if (hoverChecksOrigIdx) {
        effHoverRoute = MR.hoveredRouteIdx;
      } else {
        const matchLeg = jLayout.legs?.find(
          (leg) => (leg.route?._origIdx ?? leg.routeIdx) === MR.hoveredRouteIdx,
        );
        effHoverRoute = matchLeg ? matchLeg.routeIdx : -1;
      }
    }
    const isDyn = MR.isDynamicChart();
    const dynView = isDyn ? MR.dynamicView : null;
    const dynGeom = isDyn ? getCurrentGeom() : null;
    const activeHit = MR.hoveredHit || MR.selectedDiagHit;
    const zoomRatio =
      MR.data.geography?.chart === "timeline"
        ? timelineLodZoom()
        : viewZoom();
    const hvx0 = clamp(-MR.x / MR.scale, 0, world[2]);
    const hvy0 = clamp(-MR.y / MR.scale, 0, world[3]);
    let effRightCss = MR.viewW;
    let effBotCss = MR.viewH;
    const calloutEl = $("callout");
    if (calloutEl && !calloutEl.hidden && MR.dom.stage) {
      const sr = MR.dom.stage.getBoundingClientRect();
      const cr = calloutEl.getBoundingClientRect();
      if (cr.width > 20 && cr.height > 20) {
        if (cr.left - sr.left > MR.viewW * 0.45 && cr.width < MR.viewW * 0.6) {
          effRightCss = Math.max(MR.viewW * 0.35, cr.left - sr.left - 8);
        } else if (cr.top - sr.top > MR.viewH * 0.45) {
          effBotCss = Math.max(MR.viewH * 0.3, cr.top - sr.top - 8);
        }
      }
    }
    const hvx1 = clamp((effRightCss - MR.x) / MR.scale, 0, world[2]);
    const hvy1 = clamp((effBotCss - MR.y) / MR.scale, 0, world[3]);
    const hoverViewBox = [hvx0, hvy0, Math.max(1, hvx1 - hvx0), Math.max(1, hvy1 - hvy0)];
    hoverFn(
      MR.dom.hoverCanvas,
      c,
      activeHit,
      effHoverRoute,
      jLayout,
      { x: MR.x, y: MR.y, scale: MR.scale, dpr: MR.dprHover, dprX: MR.dprHoverX, dprY: MR.dprHoverY },
      {
        unit: MR.lastOverlayFactor,
        labelScale: MR.lastOverlayLabelScale,
        isSurvey: !!MR.data.geography?.survey,
        showBadges: MR.displayOpts.badges,
        displayOpts: MR.displayOpts,
        data: MR.data,
        geom: dynGeom,
        dynamicView: dynView,
        dynamicOverlay: isDyn && MR.hasActiveDynamicOverlay?.() ? { geom: dynGeom, dynamicView: dynView } : null,
        peerHighlights: MR.primaryPeerHighlights || null,
        viewBox: hoverViewBox,
        zoomRatio,
      },
    );

    if (isDyn && dynView && !hoverDrawsDynamic) {
      const hctx = MR.dom.hoverCanvas.getContext("2d");
      if (hctx) {
        if (typeof renderer.drawDynamicOverlay === "function") {
          if (dynOverlayWantsStyleId === null) {
            const fnSrc = renderer.drawDynamicOverlay.toString();
            dynOverlayWantsStyleId = /styles\[/.test(fnSrc) && !/typeof\s+\w+\s*===?\s*["']string["']/.test(fnSrc);
          }
          hctx.save();
          hctx.setTransform(MR.dprHoverX, 0, 0, MR.dprHoverY, 0, 0);
          hctx.translate(MR.x, MR.y);
          hctx.scale(MR.scale, MR.scale);
          hctx.beginPath();
          hctx.rect(0, 0, world[2], world[3]);
          hctx.clip();
          renderer.drawDynamicOverlay(
            hctx,
            MR.data,
            dynOverlayWantsStyleId ? MR.style : c,
            dynView,
            MR.lastOverlayFactor,
            { geom: dynGeom, styleId: MR.style, displayOpts: MR.displayOpts, hoveredHit: activeHit },
          );
          hctx.restore();
        } else if (MR.data.geography?.chart === "timeline" && dynView.playhead != null && dynGeom) {
          // Lightweight fallback playhead line if AtlasCanvas.drawDynamicOverlay is not loaded yet.
          const left = dynGeom.plotLeft ?? 80;
          const right = dynGeom.plotRight ?? 1320;
          const px = left + clamp(dynView.playhead.norm ?? 0, 0, 1) * Math.max(1, right - left);
          const top = dynGeom.axisY ?? 88;
          const bot = dynGeom.plotBottom ?? 905;
          hctx.save();
          hctx.setTransform(MR.dprHoverX, 0, 0, MR.dprHoverY, 0, 0);
          hctx.translate(MR.x, MR.y);
          hctx.scale(MR.scale, MR.scale);
          hctx.beginPath();
          hctx.rect(0, 0, world[2], world[3]);
          hctx.clip();
          hctx.strokeStyle = c.paper || "#f9f6ee";
          hctx.lineWidth = 4 * MR.lastOverlayFactor;
          hctx.globalAlpha = 0.72;
          hctx.beginPath();
          hctx.moveTo(px, top);
          hctx.lineTo(px, bot);
          hctx.stroke();
          hctx.strokeStyle = c.jump || c.trim || "#b5531a";
          hctx.lineWidth = 1.8 * MR.lastOverlayFactor;
          hctx.globalAlpha = 0.95;
          hctx.beginPath();
          hctx.moveTo(px, top);
          hctx.lineTo(px, bot);
          hctx.stroke();
          hctx.restore();
        }
      }
    }
  }

  function commitFrame(allowFastSkipBase = true) {
    const plateCv = getBasePlateCanvas();
    if (!plateCv) return;
    const { baseCanvas, overlayCanvas, cameraLayer } = MR.dom;
    baseCanvas.dataset.plateWidth = String(plateCv.width);
    const zoomRatio = viewZoom();
    const width = world[2] * MR.scale,
      height = world[3] * MR.scale;

    const isSharpValid =
      allowFastSkipBase &&
      MR.sharpBox &&
      MR.sharpBox.x === MR.x &&
      MR.sharpBox.y === MR.y &&
      MR.sharpBox.scale === MR.scale &&
      MR.sharpBox.key === MR.plateKey;

    const isInteractive = !!(MR.anim || MR.pointers.size || MR.wheelActive);
    if (!isSharpValid) {
      const bctx = baseCanvas.getContext("2d");
      bctx.save();
      bctx.setTransform(MR.dprBaseX, 0, 0, MR.dprBaseY, 0, 0);
      bctx.clearRect(0, 0, MR.bufCssW, MR.bufCssH);
      bctx.translate(MR.overMargin, MR.overMargin);
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = isInteractive ? "low" : "high";
      bctx.drawImage(plateCv, MR.x, MR.y, width, height);
      bctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      bctx.lineWidth = 1;
      bctx.strokeRect(MR.x - 0.5, MR.y - 0.5, width + 1, height + 1);
      bctx.restore();
      MR.sharpBox = null;
      baseCanvas.dataset.sharp = "0";
    }

    const c = MR.data.styles[MR.style];
    const minFactor = MR.data.layout.minFactor ?? 0.12;
    const minLabelScale = MR.data.layout.minLabelScale ?? 0.18;
    const measured = MR.data.geography?.standard === 4;
    const zoomTier = measured ? plateDepth() : quantizeZoom(zoomRatio);
    const tierScale = Math.max(1e-4, MR.fitted * zoomTier);
    const effScale = MR.pointers.size || MR.anim || MR.wheelActive ? tierScale : MR.scale;
    const factor = clamp(Math.round(16 / effScale) / 16, minFactor, 1.45);
    const labelScale = clamp(
      Math.round((MR.data.layout.interactiveLabelBase + factor * 0.84) * 14) / 14,
      minLabelScale,
      1,
    );
    MR.lastOverlayFactor = factor;
    MR.lastOverlayLabelScale = labelScale;

    const dynKey = MR.isDynamicChart() ? MR.dynamicViewKey() : "";
    const shown = MR.displayOpts.routes && MR.usesJourneyOverlay() ? visibleRoutes(Boolean(c.genealogy)) : [];
    // On a painted plate with route-owned art or stop-owned captions, compute the active stop/journey owners.
    const chosen = MR.data.geography?.standard >= 3 ? trips.lit(shown, MR.activeRoute, MR.current) : [];
    // The stop where a reader is has a ring round it, and the names give it room.
    const here = MR.data.geography?.standard >= 3 && MR.current >= 0 && shown.find((r) => r._origIdx === MR.activeRoute)?.stops[MR.current];
    const anyLabels = MR.displayOpts.settlements || MR.displayOpts.titles || MR.displayOpts.zoomLandmarks;
    const lblKey = [
      MR.data.id,
      MR.style,
      labelScale,
      zoomTier,
      MR.displayOpts.settlements ? 1 : 0,
      MR.displayOpts.titles ? 1 : 0,
      MR.displayOpts.zoomLandmarks ? 1 : 0,
      dynKey,
      here ? here + factor : "",
      MR.data.places?.titleOwners ? chosen.join(",") : "",
    ].join("|");
    if (MR.lastLabelKey !== lblKey) {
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
                : "land";
      const geom = MR.isDynamicChart()
        ? getCurrentGeom()
        : map.prepareWorld(MR.data, chart);
      MR.lastLabelLayout = anyLabels
        ? labelsMod.layout(c, MR.data.places, world, labelScale, {
            zoomRatio: zoomTier,
            ...(measured ? { displayOpts: MR.displayOpts } : {}),
            showSettlements: MR.displayOpts.settlements,
            showTitles: MR.displayOpts.titles,
            showDetails: MR.displayOpts.zoomLandmarks,
            roads: geom.roadGeoms,
            lanes: geom.laneGeoms,
            lines: geom.lineGeoms,
            peaks: geom.peaks,
            trees: geom.trees,
            diagramStops: geom.diagramStops,
            survey: !!MR.data.geography?.survey,
            chosen,
            ring: here ? { name: here, r: (12.3 * factor) / labelScale + 2, frame: frameAhead() } : undefined,
          })
        : null;
      MR.lastLabelKey = lblKey;
    }

    const jKey = [
      MR.data.id,
      MR.style,
      factor,
      labelScale,
      shown.map((r) => r.name + ":" + r.stops.length + ":" + (r.isTrunk ? "T" : "") + (r.color || "")).join(","),
      MR.current,
      MR.activeRoute,
      MR.syncAll ? 1 : 0,
      ...(measured ? [zoomTier] : []),
    ].join("|");
    if (shown.length && MR.lastJourneyKey !== jKey) {
      const activeVisIdx = shown.findIndex((r) => r._origIdx === MR.activeRoute);
      MR.lastJourneyLayout = trips.compute(MR.data, shown, c, factor, {
        active: MR.current,
        activeRoute: activeVisIdx >= 0 ? activeVisIdx : 0,
        allNames: trips.keys(MR.routes),
        box: world,
        labelScale,
        labelLayout: MR.lastLabelLayout,
        badgeMode: MR.routes.length === 1 ? "numbers" : "letters",
        forceLetters: MR.routes.length > 1,
        buildSvgPaths: false,
      });
      MR.lastJourneyKey = jKey;
      // On a painted map the plate steps back, so whoever follows a journey sees faintly where it still goes.
      const on = shown[activeVisIdx], cut = MR.data.geography?.standard >= 3 && on && on.stops.length < on.fullStops.length;
      MR.aheadLayout = cut ? trips.compute(MR.data, [{ ...on, stops: on.fullStops }], c, factor, { allNames: trips.keys(MR.routes), box: world, labelScale, buildSvgPaths: false }) : null;
    } else if (!shown.length) {
      MR.lastJourneyLayout = MR.aheadLayout = null;
      MR.lastJourneyKey = "";
    }

    const octx = overlayCanvas.getContext("2d");
    octx.save();
    octx.setTransform(MR.dprBaseX, 0, 0, MR.dprBaseY, 0, 0);
    octx.clearRect(0, 0, MR.bufCssW, MR.bufCssH);
    octx.translate(MR.overMargin + MR.x, MR.overMargin + MR.y);
    octx.scale(MR.scale, MR.scale);
    octx.beginPath();
    octx.rect(0, 0, world[2], world[3]);
    octx.clip();

    const viewBox = [
      clamp((-MR.overMargin - MR.x) / MR.scale, 0, world[2]),
      clamp((-MR.overMargin - MR.y) / MR.scale, 0, world[3]),
      clamp((MR.viewW + MR.overMargin - MR.x) / MR.scale, 0, world[2]),
      clamp((MR.viewH + MR.overMargin - MR.y) / MR.scale, 0, world[3]),
    ];

    // On a painted plate with route-owned art a chosen journey stands out, because everything else steps back.
    // On a reference base map (no route-owned art), keep the map at full crisp contrast under dynamic paths.
    const hasOwned = chosen.length > 0 && (MR.data.geography.owners || []).some((o) => chosen.includes(o));
    baseCanvas.classList.toggle("stands-back", hasOwned);
    if (hasOwned) {
      renderer.drawChosenLayer(octx, c, getCurrentGeom(), MR.data.geography.owners, chosen, viewBox, { zoomRatio, strokeScale: 1 / Math.pow(Math.max(1, zoomRatio), 0.56), pxPerWorld: MR.scale });
    }

    if (MR.lastLabelLayout) {
      renderer.drawLabelsLayer(octx, c, MR.lastLabelLayout, viewBox, labelScale, null, null, !!MR.data.geography?.survey);
    }
    if (MR.data.geography?.chart === "timeline" && typeof renderer.drawTimelineLOD === "function") {
      const tlGeom = getCurrentGeom();
      const lodBox = [viewBox[0], viewBox[1], Math.max(1, viewBox[2] - viewBox[0]), Math.max(1, viewBox[3] - viewBox[1])];
      let visRightCss = MR.viewW, visBotCss = MR.viewH;
      const calloutEl = $("callout");
      if (calloutEl && !calloutEl.hidden && MR.dom.stage) {
        const sr = MR.dom.stage.getBoundingClientRect();
        const cr = calloutEl.getBoundingClientRect();
        if (cr.width > 20 && cr.height > 20) {
          if (cr.left - sr.left > MR.viewW * 0.45 && cr.width < MR.viewW * 0.6) {
            visRightCss = Math.max(MR.viewW * 0.35, cr.left - sr.left - 8);
          } else if (cr.top - sr.top > MR.viewH * 0.45) {
            visBotCss = Math.max(MR.viewH * 0.3, cr.top - sr.top - 8);
          }
        }
      }
      const vx0 = clamp(-MR.x / MR.scale, 0, world[2]);
      const vy0 = clamp(-MR.y / MR.scale, 0, world[3]);
      const vx1 = clamp((visRightCss - MR.x) / MR.scale, 0, world[2]);
      const vy1 = clamp((visBotCss - MR.y) / MR.scale, 0, world[3]);
      const visibleViewBox = [vx0, vy0, Math.max(1, vx1 - vx0), Math.max(1, vy1 - vy0)];
      const lodZoom = timelineLodZoom();
      const focusIds = [MR.hoveredHit?.event?.id, MR.selectedDiagHit?.event?.id].filter(Boolean);
      const stats = renderer.drawTimelineLOD(octx, c, MR.data, tlGeom, lodBox, {
        zoomRatio: lodZoom,
        activeOverlays: MR.activeOverlaysFor?.(MR.data),
        activeBooks: activeTimelineBookSet(),
        displayOpts: MR.displayOpts,
        focusEventIds: focusIds.length ? new Set(focusIds) : null,
        visibleViewBox,
      });
      if (stats && tlGeom?.lodEvents?.length) {
        const pct = Math.round((100 * MR.scale) / MR.fitted) + "%";
        $("percent").value = `${pct} · ${stats.visibleTotal}/${stats.allTotal}`;
      }
    }
    if (MR.displayOpts.routes && MR.usesJourneyOverlay() && MR.lastJourneyLayout) {
      // On a map only the little pictures light up. The road itself is still the reader's to draw.
      const g = MR.data.geography, painted = new Set(["elevation", "timeline", "genealogy"].includes(g?.chart) ? g.owners : []);
      if (MR.aheadLayout) {
        // Leave the chart’s own marks clear of arrows on the way ahead.
        // Draw the traveller’s present position over them as usual.
        const markers = trips.journeyMarkers(MR.data, shown, MR.activeOverlaysFor?.(MR.data), zoomRatio);
        octx.save();
        for (const { at: [x, y], r } of markers) {
          octx.beginPath();
          octx.rect(...world);
          const radius = (r ?? 4.2) / Math.pow(Math.max(1, zoomRatio), 0.56);
          octx.moveTo(x + radius, y);
          octx.arc(x, y, radius, 0, 2 * Math.PI);
          octx.clip("evenodd");
        }
        renderer.drawJourneysLayer(octx, c, MR.aheadLayout, factor, { displayOpts: MR.displayOpts, zoomRatio, showPresenceRings: false, painted, ahead: true });
        octx.restore();
      }
      renderer.drawJourneysLayer(octx, c, MR.lastJourneyLayout, factor, {
        showChevrons: MR.displayOpts.chevrons,
        showBadges: MR.displayOpts.badges,
        displayOpts: MR.displayOpts,
        zoomRatio,
        showPresenceRings: MR.displayOpts.presenceRings,
        hoveredRoute: -1,
        hoveredStop: null,
        painted,
      });
    }
    octx.restore();

    cameraLayer.style.transform = "";
    MR.rendered = {
      valid: true,
      x: MR.x,
      y: MR.y,
      scale: MR.scale,
      plateKey: MR.plateKey,
      lowQual: isInteractive && !isSharpValid,
    };
    MR.forceCommit = false;
    drawHover();
  }

  function withinOverscan(relX, relY, relS) {
    if (Math.abs(Math.log2(relS)) >= 0.55) return false;
    const leftInBuf = -relX / relS;
    const topInBuf = -relY / relS;
    const rightInBuf = (MR.viewW - relX) / relS;
    const bottomInBuf = (MR.viewH - relY) / relS;
    const pad = 4;
    return (
      leftInBuf >= -MR.overMargin + pad &&
      topInBuf >= -MR.overMargin + pad &&
      rightInBuf <= MR.viewW + MR.overMargin - pad &&
      bottomInBuf <= MR.viewH + MR.overMargin - pad
    );
  }

  function display(ts) {
    MR.raf = 0;
    if (!MR.data || !MR.style || MR.dom.main.hidden) return;
    if (Math.abs((window.devicePixelRatio || 1) - MR.lastSeenDpr) > 1e-3) {
      updateViewMetrics();
    }

    let justFinishedAnim = false;
    if (MR.anim) {
      const t = Math.min(1, (ts - MR.anim.t0) / MR.anim.dur);
      const ease = 1 - Math.pow(1 - t, 3);
      MR.x = MR.anim.x0 + (MR.anim.x1 - MR.anim.x0) * ease;
      MR.y = MR.anim.y0 + (MR.anim.y1 - MR.anim.y0) * ease;
      MR.scale = MR.anim.s0 + (MR.anim.s1 - MR.anim.s0) * ease;
      if (t >= 1) {
        MR.anim = null;
        justFinishedAnim = true;
      } else {
        schedule();
      }
    }

    const width = world[2] * MR.scale,
      height = world[3] * MR.scale;
    MR.x = clamp(MR.x, Math.min(drawerInsetLeft(), MR.viewW * 0.22 - width), MR.viewW * 0.85);
    MR.y = clamp(MR.y, Math.min(0, MR.viewH * 0.22 - height), MR.viewH * 0.82);

    const tlStats = MR.data.geography?.chart === "timeline" ? MR.lastGeom?._liveLodStats : null;
    const pctStr = Math.round((100 * MR.scale) / MR.fitted) + "%";
    $("percent").value = tlStats && MR.lastGeom?.lodEvents?.length ? `${pctStr} · ${tlStats.visibleTotal}/${tlStats.allTotal}` : pctStr;

    const c = MR.data.styles[MR.style];
    const wantsRelief = !!(c.usesRelief && MR.displayOpts.terrain && (MR.data.relief || MR.data._reliefUrl));
    const reliefBmp = wantsRelief && MR.activeRelief.worldId === MR.data.id ? MR.activeRelief.bitmap : null;
    const expectedPlateKey = computePlateKey(reliefBmp);

    // 60fps compositor fast path: pure GPU translate3d/scale while inside overscan margin!
    if (!MR.forceCommit && !justFinishedAnim && MR.rendered.valid && MR.rendered.plateKey === expectedPlateKey) {
      const relS = MR.scale / MR.rendered.scale;
      const relX = MR.x - MR.rendered.x * relS;
      const relY = MR.y - MR.rendered.y * relS;
      if (withinOverscan(relX, relY, relS)) {
        MR.dom.cameraLayer.style.transform = `translate3d(${relX.toFixed(2)}px, ${relY.toFixed(2)}px, 0) scale(${relS.toFixed(5)})`;
        if (MR.hoveredHit || MR.selectedDiagHit || MR.hoveredRouteIdx >= 0 || MR.hasActiveDynamicOverlay?.() || MR.primaryPeerHighlights) drawHover();
        queueSettledPasses(false);
        return;
      }
    }

    commitFrame(true);
    queueSettledPasses(justFinishedAnim);
  }

  function schedule(commit = false) {
    if (commit) MR.forceCommit = true;
    if (!MR.raf) MR.raf = requestAnimationFrame(display);
  }

  function targetFor(box, callout) {
    const leftInset = drawerInsetLeft();
    const mobileDrawerH =
      window.innerWidth <= 720 && !MR.dom.drawer.classList.contains("collapsed") && !MR.dom.main.hidden
        ? MR.dom.drawer.offsetHeight || Math.round(window.innerHeight * 0.46)
        : 0;
    const dynBar = $("dynamicBar");
    const dynBarH = dynBar && !dynBar.hidden ? Math.max(62, (dynBar.offsetHeight || 48) + 18) : 0;
    const dock = $("dock");
    // On a phone the dock rests on the Contents bar, or on the open drawer.
    const toggle = $("drawerToggle");
    const low = toggle && !toggle.hidden && toggle.offsetTop > MR.viewH / 2;
    const barH = low ? toggle.offsetHeight + (window.innerWidth > 720 ? 10 : 0) : 0;
    const dockGap = window.innerWidth > 720 ? 14 : low ? barH + 8 : mobileDrawerH ? 8 : 56;
    const dockHeight = dock.hidden ? 0 : (dock.offsetHeight || 82) + dockGap;
    const bottomInset = mobileDrawerH + (dockHeight || dynBarH + barH || 24);
    // A small Contents button at the top needs room above the route badges.
    const phone = window.innerWidth <= 720;
    const above = toggle && !toggle.hidden && !low ? toggle.offsetTop + toggle.offsetHeight : 0;
    let topInset = phone && dockHeight ? above : 0;
    const pad = MR.viewW < 620 ? 10 : low ? 12 : 24;
    let availW = Math.max(120, MR.viewW - leftInset - 2 * pad);
    let availH = Math.max(120, MR.viewH - topInset - bottomInset - 2 * pad);
    MR.fitted = Math.min(availW / world[2], availH / world[3]);
    if (callout) {
      // Place the note beside or below the highlighted path, whichever leaves it larger.
      if (above) topInset = above;
      availH = MR.viewH - topInset - bottomInset - 2 * pad - (dynBarH && window.innerWidth <= 960 ? 48 : 0);
      callout.style.left = "12px";
      const w = callout.offsetWidth, h = callout.offsetHeight;
      const beside = Math.min((availW - w - pad) / box[2], availH / box[3]);
      const below = Math.min(availW / box[2], (availH - h - pad) / box[3]);
      if (beside > below) {
        callout.style.left = (MR.viewW - w - pad) + "px";
        callout.style.top = (topInset + pad + Math.max(0, (availH - h) / 2)) + "px";
        availW = Math.max(80, availW - w - pad);
      } else {
        availH = Math.max(80, availH - h - pad);
        callout.style.left = (leftInset + pad + (availW - w) / 2) + "px";
        callout.style.top = (topInset + 2 * pad + availH) + "px";
      }
    }
    const s = Math.min(availW / box[2], availH / box[3], 32 * MR.fitted);
    // Room to spare beside the box goes to the sheet, and not to the bare table behind it.
    const settle = (start, room, from, side, whole) => {
      const spare = Math.max(0, (room - side * s) / 2), at = start + (room - side * s) / 2 - from * s, over = room - whole * s;
      return clamp(over > 0 ? start + over / 2 : clamp(at, start + over, start), at - spare, at + spare);
    };
    return { x: settle(leftInset + pad, availW, box[0], box[2], world[2]), y: settle(topInset + pad, availH, box[1], box[3], world[3]), scale: s };
  }

  function fit(box = MR.frame, animate = false, callout = null) {
    $("callout").hidden = !callout;
    MR.focused = box;
    const tgt = targetFor(box, callout);
    const doAnimate = animate && MR.viewW > 1 && !MR.prefersReducedMotion();
    if (doAnimate) {
      MR.anim = {
        x0: MR.x,
        y0: MR.y,
        s0: MR.scale,
        x1: tgt.x,
        y1: tgt.y,
        s1: tgt.scale,
        t0: performance.now(),
        dur: 260,
      };
    } else {
      MR.anim = null;
      MR.x = tgt.x;
      MR.y = tgt.y;
      MR.scale = tgt.scale;
    }
    schedule(!doAnimate);
  }

  // The part of the sheet that is seen, or that will be when the view has come to rest.
  function frameAhead() {
    const { x1: x, y1: y, s1: s } = MR.anim || { x1: MR.x, y1: MR.y, s1: MR.scale };
    return [-x / s, -y / s, MR.viewW / s, MR.viewH / s];
  }

  function selectedTrack() {
    const g = MR.data?.geography;
    if (g?.standard !== 4 || g.chart !== "timeline") return;
    const state = MR.activeOverlaysFor?.(MR.data);
    const layers = (g.overlays || []).filter(layer => state?.[layer.id]);
    if (layers.length === 1 && layers[0].track_ids?.length === 1) return layers[0].track_ids[0];
  }

  // A phone opens on a full screen of picture, at a size that can be read.
  // The whole sheet is one tap away on the fit button.
  function openOnPhone() {
    MR.openFrame = null;
    if (window.innerWidth > 720) return;
    MR.updateViewMetrics();
    const g = MR.data.geography;
    // The type of an older tree or timeline is smaller than the type of a map. A painting is seen from top to bottom.
    const h = world[3] / ((g.standard ?? 0) < 3 && (g.nodes || g.events) ? 1.55 : 1);
    const w = Math.min(world[2], h * MR.viewW / Math.max(1, MR.viewH - ($("drawerToggle").offsetHeight || 48)));
    // A headland's lettering can be well offshore. Fit the names on both
    // coasts, including displaced names, before admitting the marginalia.
    if (g.standard === 4 && g.chart === "land" && g.engraving) {
      let west = Infinity, east = -Infinity;
      for (const row of g.engraving) {
        if (!row.place || !row.text || row.minZoom > 1 || row.maxZoom <= 1) continue;
        const width = row.text.length * (row.size * 0.58 + (row.ls ?? 0));
        const left = row.x - width * (row.anchor === "start" ? 0 : row.anchor === "end" ? 1 : 0.5);
        west = Math.min(west, left);
        east = Math.max(east, left + width);
      }
      if (west < east) {
        const span = Math.min(world[2], Math.max(w, east - west + 24));
        MR.openFrame = [clamp((west + east - span) / 2, 0, world[2] - span), 0, span, h];
        return fit(MR.openFrame, false);
      }
    }
    // A long section can carry a battle entirely on its small plan.
    // Keep that plan in the opening crop whether the layers are on or off.
    if (g.standard === 4 && g.chart === "elevation" && g.engraving) {
      let west = Infinity, east = -Infinity;
      for (const layer of g.overlays || []) {
        for (const shape of [...(layer.lines || []), ...(layer.polygons || []), ...(layer.markers || [])]) {
          for (const [x] of shape.points || [shape.at]) {
            west = Math.min(west, x);
            east = Math.max(east, x);
          }
        }
      }
      if (west < east && east - west < world[2] / 3) {
        const span = Math.max(w, (east - west) * 1.5);
        MR.openFrame = [clamp((west + east - span) / 2, 0, world[2] - span), 0, span, h];
        return fit(MR.openFrame, false);
      }
    }
    // A timeline starts at its first event. Other sheets open on their
    // principal figures or on the middle of what is charted.
    const geom = g.nodes || g.events ? MR.getCurrentGeom?.() : null;
    const drawn = [...(geom?.nodeById || geom?.eventById || new Map()).values()].filter((m) => Number.isFinite(m.at?.[0]));
    // A single account may begin well into the story. Centre its marks if
    // they fit, otherwise open on its first one at the usual reading scale.
    const track = selectedTrack();
    if (track) {
      const xs = drawn.filter(e => (e._sourceTrack ?? e.track) === track).map(e => e.at[0]);
      if (xs.length) {
        const first = Math.min(...xs), last = Math.max(...xs);
        const left = last - first <= w ? (first + last - w) / 2 : first - w * 0.3;
        MR.openFrame = [clamp(left, 0, world[2] - w), 0, w, h];
        return fit(MR.openFrame, false);
      }
    }
    const major = drawn.filter((m) => m.major);
    const marks = (g.events ? drawn : g.nodes ? (major.length ? major : drawn) : Object.values(MR.data.places.settlements || {}).map((at) => ({ at })))
      .map((m) => m.at).filter((at) => Number.isFinite(at?.[0])).sort((a, b) => a[0] - b[0]);
    // A painted sheet opens on its name, which is the largest title on it.
    // The picture usually lies toward the middle of the sheet, so the name is moved to the outer side of the screen.
    const [words, name] = (g.standard >= 3 && Object.entries(MR.data.places.titles || {}).sort(([, a], [, b]) => b[3] - a[3])[0]) || [];
    if (name) {
      const half = Math.min(w / 2 - 12, Math.min(words.length, name[6] || 99) * name[3] * 0.36) + 12, off = name[0] - world[2] / 2;
      const x = Math.abs(off) < half ? name[0] - w / 2 : off < 0 ? name[0] - half : name[0] + half - w;
      MR.openFrame = [clamp(x, 0, world[2] - w), clamp(name[1] - h * 0.3, 0, world[3] - h), w, h];
      return fit(MR.openFrame, false);
    }
    // A painted line may start anywhere and run to either side.
    const line = geom?.course && geom.playheadStops;
    const [x, y] = line ? [line[0].x, line[0].y] : marks[g.events ? 0 : marks.length >> 1] || [world[2] / 2, world[3] / 2];
    const left = line ? (line[1]?.x < line[0].x ? 0.7 : 0.3) : g.events ? 0.3 : 0.5;
    MR.openFrame = [clamp(x - w * left, 0, world[2] - w), clamp(y - h * (g.events ? 0.4 : 0.5), 0, world[3] - h), w, h];
    fit(MR.openFrame, false);
  }

  // On a phone a long leg would shrink the names until nobody can read them. Then the view
  // keeps a size that can be read, and shows the stop with as much of the way as fits.
  function readableBox(box, [x, y]) {
    const most = MR.viewW / 0.72;
    if (window.innerWidth > 720 || Math.max(box[2], box[3]) <= most) return box;
    const w = Math.min(box[2], most), h = Math.min(box[3], most);
    const lean = (p, from, long, side) => clamp(from + (long - side) / 2, p - side * 0.8, p - side * 0.2);
    return [lean(x, box[0], box[2], w), lean(y, box[1], box[3], h), w, h];
  }

  // On a painted sheet a stop is a scene and not a dot: show enough of it to know where one is.
  function roomyBox(box, [x, y]) {
    if ((MR.data.geography?.standard ?? 0) < 3) return box;
    const wide = window.innerWidth <= 720 ? MR.viewW / 1.15 : 560, w = Math.max(box[2], wide), h = Math.max(box[3], (w * 2) / 3);
    if (w === box[2] && h === box[3]) return box;
    const lean = (p, from, long, side) => (long > side * 0.8 ? from + (long - side) / 2 : clamp(from + (long - side) / 2, p - side * 0.7, p - side * 0.3));
    return [lean(x, box[0], box[2], w), lean(y, box[1], box[3], h), w, h];
  }

  function zoom(factor, u = (MR.viewW + drawerInsetLeft()) / 2, v = MR.viewH / 2) {
    MR.anim = null;
    cancelDeferredRender(false);
    $("callout").hidden = true;
    const s = clamp(MR.scale * factor, MR.fitted * 0.6, MR.fitted * 44);
    MR.x = u - ((u - MR.x) * s) / MR.scale;
    MR.y = v - ((v - MR.y) * s) / MR.scale;
    MR.scale = s;
    schedule();
  }

  function clampBoxToWorldAndPanel(box, pt) {
    let minX = 0,
      minY = 0,
      maxX = world[2],
      maxY = world[3];
    const cells = panelCells(MR.data.geography.panels);
    if (cells) {
      const cell = cells.find(([cx, cy, cw, ch]) => pt[0] >= cx && pt[1] >= cy && pt[0] <= cx + cw && pt[1] <= cy + ch);
      if (cell) {
        minX = cell[0];
        minY = cell[1];
        maxX = cell[0] + cell[2];
        maxY = cell[1] + cell[3];
      }
    }
    const w = Math.min(box[2], maxX - minX);
    const h = Math.min(box[3], maxY - minY);
    return [clamp(box[0], minX, maxX - w), clamp(box[1], minY, maxY - h), w, h];
  }

  // Hover hit-testing & tooltip
  const dist2 = ([a, b]) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  const mid = (ps, k) => (ps[0][k] + ps[ps.length - 1][k]) / 2;
  const localPtr = (e) => ({ x: e.clientX - MR.viewLeft, y: e.clientY - MR.viewTop });

  function hitKey(hit) {
    if (!hit) return "";
    if (hit.kind === "gnode") return "gnode:" + (hit.node?.id ?? "");
    if (hit.kind === "gedge") return "gedge:" + (hit.edge?._idx ?? "");
    if (hit.kind === "gunion") return "gunion:" + (hit.union?._idx ?? "");
    if (hit.kind === "gportal") return "gportal:" + (hit.portal?.id ?? hit.portal?.targetNodeId ?? "");
    if (hit.kind === "gerastop") return "gerastop:" + (hit.stop?.id ?? hit.stop?.index ?? "");
    if (hit.kind === "gbandhdr") return "gbandhdr:" + (hit.band?.id ?? "");
    if (hit.kind === "tevent") return "tevent:" + (hit.event?.id ?? "");
    if (hit.kind === "tlink") return "tlink:" + (hit.link?._idx ?? "");
    if (hit.kind === "tspan") return "tspan:" + (hit.span?._idx ?? "");
    if (hit.kind === "tribbon") return "tribbon:" + (hit.ribbon?.id ?? "");
    if (hit.kind === "ditem") return "ditem:" + (hit.item?.id ?? "");
    if (hit.kind === "stop") return "stop:" + (hit.badge?.name ?? "");
    if (hit.kind === "leg") {
      const rIdx = hit.leg?.route?._origIdx ?? hit.leg?.routeIdx ?? "";
      return "leg:" + rIdx + ":" + (hit.leg?.legIdx ?? "");
    }
    if (hit.kind === "settlement") return "settlement:" + (hit.settlement?.name ?? "");
    if (hit.kind === "detail") return "detail:" + (hit.detail?.name ?? "");
    if (hit.kind === "title") return "title:" + (hit.title?.name ?? "");
    return hit.kind;
  }

  // The first sentence of what a click on the name will tell.
  function tellTip(name) {
    const places = MR.data.places || {}, about = places.about?.[name], stop = about?.stop && MR.findVisit(MR.data, about.stop);
    const visit = stop?.route.visits[stop.index], note = visit?.note || about?.note || places.about?.[about?.place]?.note;
    if (!note) return "";
    const first = note.match(/^.*?[.!?](?=\s|$)/)?.[0] || note;
    return `<strong>${esc(visit?.label || about.place || name)}</strong><small>${esc(first.length > 130 ? first.slice(0, 126).replace(/\s+\S*$/, "") + " …" : first)}</small>`;
  }

  function updateTooltip(px, py, hit, key) {
    const tip = $("tooltip");
    if (!hit || MR.pointers.size) {
      tip.hidden = true;
      MR.lastTooltipKey = "";
      MR.dom.view.classList.remove("pointer");
      return;
    }
    MR.dom.view.classList.add("pointer");
    if (key !== MR.lastTooltipKey) {
      MR.lastTooltipKey = key;
      if (hit.kind === "gnode") {
        const n = hit.node;
        const meta = [n.dates, n.epithet, n._houseObj?.name || n.world].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(n.name)}</strong><small>${esc(meta || n.kind)} (click to inspect)</small>`;
      } else if (hit.kind === "gedge") {
        const e = hit.edge;
        const meta = typeof AtlasGenealogy !== "undefined" ? AtlasGenealogy.EDGE_META[e.kind] : null;
        const head = `${meta?.glyph ? meta.glyph + " " : ""}${meta?.label || e.kind}: ${e.fromNode?.name || e.from} → ${e.toNode?.name || e.to}`;
        const sub = [e.label, e.certainty !== "canonical" ? e.certainty : ""].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(head)}</strong><small>${esc(sub || "Click to inspect connection")}</small>`;
      } else if (hit.kind === "gunion") {
        const u = hit.union;
        const partners = (u.partnerNodes || []).map((p) => p.name).join(" + ");
        const sub = [u.label || u.kind, u.childNodes?.length ? `${u.childNodes.length} offspring` : ""].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(partners)}</strong><small>${esc(sub)} (click to inspect)</small>`;
      } else if (hit.kind === "gportal") {
        const p = hit.portal || hit;
        tip.innerHTML = `<strong>→ ${esc(p.targetName || p.label || "Linked figure")}</strong><small>${esc(p.targetBandLabel ? `Click to open ${p.targetBandLabel} · Shift+click for cone` : "Click to jump to linked panel")}</small>`;
      } else if (hit.kind === "gerastop") {
        const st = hit.stop || hit;
        tip.innerHTML = `<strong>${esc(st.label || "Era")}</strong><small>Click to view era cohort</small>`;
      } else if (hit.kind === "gbandhdr") {
        const b = hit.band || hit;
        tip.innerHTML = `<strong>${esc(b.label || "Panel")}</strong><small>Click to focus full panel</small>`;
      } else if (hit.kind === "tevent") {
        const ev = hit.event;
        const meta = [ev.date, ev.altDate ? `alt: ${ev.altDate}` : "", ev._trackObj?.label || MR.eventEraLabel(ev)].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(ev.name)}</strong><small>${esc(meta || ev.kind)} (click to inspect)</small>`;
      } else if (hit.kind === "tlink") {
        const l = hit.link;
        const meta = typeof AtlasTimeline !== "undefined" ? AtlasTimeline.LINK_META[l.kind] : null;
        const head = `${meta?.glyph ? meta.glyph + " " : ""}${l.label || meta?.label || l.kind}`;
        const sub = [`${l.fromEv?.name || l.from} → ${l.toEv?.name || l.to}`, l.method].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(head)}</strong><small>${esc(sub)}</small>`;
      } else if (hit.kind === "tspan") {
        const s = hit.span;
        const trLbl = hit.geom?.trackById?.get(s.track)?.label || "";
        const sub = [s.kind, trLbl, s.note ? s.note.slice(0, 72) : ""].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(s.label)}</strong><small>${esc(sub)}</small>`;
      } else if (hit.kind === "tribbon") {
        const rb = hit.ribbon;
        tip.innerHTML = `<strong>${esc(rb.label)}</strong><small>Story thread (click to inspect)</small>`;
      } else if (hit.kind === "ditem") {
        const it = hit.item;
        const sub = [it.subtitle, it.badges?.[0]].filter(Boolean).join(" · ");
        tip.innerHTML = `<strong>${esc(it.title)}</strong><small>${esc(sub || "Diagram element")} (click to inspect)</small>`;
      } else if (hit.kind === "stop") {
        const b = hit.badge;
        const visitors = [...new Set(b.visits.map((v) => v.route.name))].join(", ");
        const withinTxt = b.absorbedAreas?.length ? " · in " + b.absorbedAreas.join(", ") : "";
        tip.innerHTML = `<strong>${esc(b.name)}${esc(withinTxt)}${b.approx ? " · est." : ""}</strong><small>${esc(visitors)} (click for stops)</small>`;
      } else if (hit.kind === "leg") {
        const l = hit.leg;
        tip.innerHTML = `<strong>${esc(l.route.name)}</strong><small>${esc(l.from)} → ${esc(l.to)}${l.mode !== "land" ? " · " + esc(l.mode) : ""}</small>`;
      } else if (hit.kind === "settlement") {
        const s = hit.settlement;
        const chart = MR.data.geography?.chart || "land";
        const survey = chart === "land" && !!MR.data.geography?.survey;
        const majorLbl =
          chart === "stars"
            ? "Charted body or system"
            : chart === "elevation"
              ? "Major tier or hub"
              : survey
                ? "Major civic landmark"
                : "Major stronghold";
        const minorLbl =
          chart === "stars"
            ? "Inferred placement"
            : chart === "elevation"
              ? "Chamber / station"
              : survey
                ? "Address or local site"
                : "Settlement / landmark";
        tip.innerHTML = tellTip(s.name) || `<strong>${esc(s.name)}</strong><small>${s.fort ? majorLbl : minorLbl}</small>`;
      } else if (hit.kind === "detail") {
        const d = hit.detail;
        const labels = {
          town: "Local town",
          village: "Village",
          fort: "Outpost / fort",
          ruin: "Ruins",
          port: "Harbour / port",
          bridge: "Bridge / crossing",
          pass: "Mountain pass",
          landmark: "Landmark",
          station: "Waystation / outpost",
          estimate: "Approximate landmark",
        };
        tip.innerHTML = tellTip(d.name) || `<strong>${esc(d.name)}</strong><small>${labels[d.kind] || "Detail landmark"}</small>`;
      } else if (hit.kind === "title") tip.innerHTML = tellTip(hit.title.name) || `<strong>${esc(hit.title.name)}</strong>`;
    }
    tip.hidden = false;
    const tipW = tip.offsetWidth || 240;
    const tipH = tip.offsetHeight || 48;
    tip.style.left = clamp(px + 14, 10, Math.max(10, MR.viewW - tipW - 10)) + "px";
    tip.style.top = clamp(py - tipH - 10, 10, Math.max(10, MR.viewH - tipH - 10)) + "px";
  }

  function hitOpts() {
    const geom = MR.isDynamicChart() ? getCurrentGeom() : null;
    const zoomRatio =
      MR.data?.geography?.chart === "timeline"
        ? timelineLodZoom()
        : viewZoom();
    const dynamicView = MR.isDynamicChart() ? MR.dynamicView : null;
    return geom ? { ...MR.displayOpts, geom, zoomRatio, dynamicView } : MR.displayOpts;
  }

  function runHoverHit() {
    MR.hoverRaf = 0;
    const p = MR.pendingHover;
    MR.pendingHover = null;
    if (!p || !MR.data || MR.dom.main.hidden || MR.pointers.size) return;
    const wx = (p.x - MR.x) / MR.scale,
      wy = (p.y - MR.y) / MR.scale;
    const hit = renderer.hitTest(wx, wy, MR.scale, MR.lastLabelLayout, MR.lastJourneyLayout, hitOpts());
    const prevKey = hitKey(MR.hoveredHit);
    const nextKey = hitKey(hit);
    MR.hoveredHit = hit;
    updateTooltip(p.x, p.y, hit, nextKey);
    if (prevKey !== nextKey) {
      drawHover();
      MR.onPrimaryHoverChange?.(hit);
    }
  }

  // DPR change monitoring
  let dprMedia = null;
  function onDprChange() {
    watchDevicePixelRatio();
    if (!MR.dom.main.hidden && MR.data) {
      updateViewMetrics();
      schedule(true);
    } else if (!$("library").hidden) {
      if (MR.resumeThumbPump) MR.resumeThumbPump();
    }
  }

  function watchDevicePixelRatio() {
    if (typeof window.matchMedia !== "function") return;
    const cur = window.devicePixelRatio || 1;
    if (dprMedia && MR.watchedDpr === cur) return;
    if (dprMedia && typeof dprMedia.removeEventListener === "function") {
      try {
        dprMedia.removeEventListener("change", onDprChange);
      } catch {}
    }
    MR.watchedDpr = cur;
    dprMedia = window.matchMedia(`(resolution: ${cur}dppx)`);
    if (dprMedia && typeof dprMedia.addEventListener === "function") {
      dprMedia.addEventListener("change", onDprChange, { once: true });
    }
  }

  function bindViewportEvents() {
    const { view } = MR.dom;
    view.onpointerdown = (e) => {
      if (e.button !== 0 || MR.pointers.size >= 2) return;
      MR.anim = null;
      cancelDeferredRender(true);
      if (MR.hasOpenPopover()) MR.closePopovers(false);
      $("callout").hidden = true;
      $("tooltip").hidden = true;
      MR.lastTooltipKey = "";
      const p = localPtr(e);
      const wx = (p.x - MR.x) / MR.scale,
        wy = (p.y - MR.y) / MR.scale;
      const hit = !MR.pointers.size
        ? renderer.hitTest(wx, wy, MR.scale, MR.lastLabelLayout, MR.lastJourneyLayout, hitOpts())
        : null;
      MR.tap = { ...p, hit };
      view.setPointerCapture(e.pointerId);
      MR.pointers.set(e.pointerId, p);
    };

    view.onpointermove = (e) => {
      const p = localPtr(e);
      if (!MR.pointers.has(e.pointerId)) {
        if (!MR.data || MR.dom.main.hidden) return;
        MR.pendingHover = p;
        if (!MR.hoverRaf) MR.hoverRaf = requestAnimationFrame(runHoverHit);
        return;
      }
      cancelDeferredRender(false);
      if (MR.tap && Math.hypot(MR.tap.x - p.x, MR.tap.y - p.y) > 6) MR.tap = null;
      const before = [...MR.pointers.values()];
      MR.pointers.set(e.pointerId, p);
      const after = [...MR.pointers.values()];
      const u = mid(before, "x"),
        v = mid(before, "y");
      if (before.length === 2) zoom(dist2(after) / dist2(before), u, v);
      MR.x += mid(after, "x") - u;
      MR.y += mid(after, "y") - v;
      schedule();
    };

    view.onpointerleave = () => {
      MR.pendingHover = null;
      if (MR.hoveredHit) {
        MR.hoveredHit = null;
        $("tooltip").hidden = true;
        MR.lastTooltipKey = "";
        view.classList.remove("pointer");
        drawHover();
        MR.onPrimaryHoverChange?.(null);
      }
    };

    const DIAG_HIT_KINDS = new Set(["gnode", "gedge", "gunion", "tevent", "tlink", "tspan", "tribbon", "ditem"]);
    const DYN_DIRECT_HITS = new Set(["gportal", "gerastop", "gbandhdr"]);
    let acted = false;
    view.onpointerup = (e) => {
      acted = Boolean(MR.tap?.hit && MR.pointers.has(e.pointerId));
      if (MR.tap && MR.pointers.has(e.pointerId)) {
        if (DYN_DIRECT_HITS.has(MR.tap.hit?.kind) && MR.handleDynamicHit?.(MR.tap.hit, e)) {
          MR.selectedDiagHit = null;
          drawHover();
        } else if (DIAG_HIT_KINDS.has(MR.tap.hit?.kind)) {
          const hit = MR.tap.hit;
          MR.selectDiagramMark(() => {
            const handledExclusively = hit.kind === "ditem" && MR.handleDynamicHit?.(hit, e);
            if (!handledExclusively) {
              MR.selectedDiagHit = hit;
              drawHover();
              MR.onPrimarySelectChange?.(hit);
              MR.openDiagramCallout?.(hit);
            }
            return true;
          });
        } else {
          if (MR.selectedDiagHit) {
            MR.selectedDiagHit = null;
            drawHover();
            MR.onPrimarySelectChange?.(null);
            MR.syncDynamicUrlHash({ preserveView: true });
          }
          if (MR.tap.hit?.kind === "stop") {
            MR.openCallout(MR.tap.hit.badge);
          } else if (MR.tap.hit?.kind === "leg") {
            MR.activeRoute = MR.tap.hit.leg.route._origIdx ?? MR.tap.hit.leg.routeIdx;
            MR.showStop(MR.tap.hit.leg.legIdx + 1, false);
            MR.renderActiveTray();
            MR.renderFollow();
            MR.renderNotes();
          } else if (["settlement", "detail", "title"].includes(MR.tap.hit?.kind)) {
            MR.onPrimarySelectChange?.(MR.tap.hit);
            MR.openPlace((MR.tap.hit.settlement || MR.tap.hit.detail || MR.tap.hit.title).name, { move: false });
          } else {
            MR.onPrimarySelectChange?.(null);
          }
        }
      }
      MR.tap = null;
      MR.pointers.delete(e.pointerId);
      if (!MR.pointers.size) queueSettledPasses();
    };

    // A touch sends its click afterwards, to whatever lies under the finger by
    // then. A card that this very tap opened must not receive it.
    view.addEventListener("touchend", (e) => {
      if (acted && e.cancelable) e.preventDefault();
      acted = false;
    }, { passive: false });

    view.onlostpointercapture = view.onpointercancel = (e) => {
      MR.tap = null;
      MR.pointers.delete(e.pointerId);
      if (!MR.pointers.size) queueSettledPasses();
    };

    view.ondblclick = (e) => {
      const p = localPtr(e);
      zoom(1.85, p.x, p.y);
    };

    view.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        MR.wheelActive = true;
        const p = localPtr(e);
        zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0022), -0.8, 0.8)), p.x, p.y);
        if (MR.wheelTimer) clearTimeout(MR.wheelTimer);
        MR.wheelTimer = setTimeout(() => {
          MR.wheelTimer = 0;
          MR.wheelActive = false;
          if (!MR.anim && !MR.pointers.size && !MR.dom.main.hidden) queueSettledPasses(false);
        }, 140);
      },
      { passive: false },
    );

    $("in").onclick = () => zoom(1.5);
    $("out").onclick = () => zoom(1 / 1.5);
    $("reset").onclick = () => {
      if (MR.activeRegion) MR.setRegion("", { fitView: true, close: false });
      else fit(MR.frame, true);
    };
  }

  MR.drawerInsetLeft = drawerInsetLeft;
  MR.currentDpr = currentDpr;
  MR.renderPlateToCanvas = renderPlateToCanvas;
  MR.clearPlateCache = clearPlateCache;
  MR.releaseActiveRelief = releaseActiveRelief;
  MR.shrinkStageCanvases = shrinkStageCanvases;
  MR.updateViewMetrics = updateViewMetrics;
  MR.ensureReliefBitmap = ensureReliefBitmap;
  MR.computePlateKey = computePlateKey;
  MR.getCurrentGeom = getCurrentGeom;
  MR.timelineLodZoom = timelineLodZoom;
  MR.viewZoom = viewZoom;
  MR.plateDepth = plateDepth;
  MR.hitOpts = hitOpts;
  MR.visibleRoutes = visibleRoutes;
  MR.cancelDeferredRender = cancelDeferredRender;
  MR.needsSharpBase = needsSharpBase;
  MR.queueSettledPasses = queueSettledPasses;
  MR.renderSharpBase = renderSharpBase;
  MR.drawHover = drawHover;
  MR.renderHover = drawHover;
  MR.commitFrame = commitFrame;
  MR.schedule = schedule;
  MR.render = schedule;
  function getCameraView() {
    if (!MR.data || !MR.fitted || MR.viewW <= 1) return null;
    const leftInset = drawerInsetLeft();
    const u = (MR.viewW + leftInset) / 2;
    const v = MR.viewH / 2;
    const cx = (u - MR.x) / MR.scale;
    const cy = (v - MR.y) / MR.scale;
    const fitted = MR.fitted, z = MR.scale / fitted;
    const measured = MR.data.geography?.standard === 4;
    const fitTgt = targetFor(MR.openFrame || MR.frame, null);
    const fitCx = (u - fitTgt.x) / fitTgt.scale;
    const fitCy = (v - fitTgt.y) / fitTgt.scale;
    const fitZ = fitTgt.scale / MR.fitted;
    if (measured) MR.fitted = fitted;
    if (Math.abs(z - fitZ) < (measured ? 1e-10 : 0.08) && Math.hypot(cx - fitCx, cy - fitCy) < 24) return null;
    return {
      x: Math.round(clamp(cx, 0, world[2])),
      y: Math.round(clamp(cy, 0, world[3])),
      z: measured ? Number(clamp(z, 0.6, 44).toFixed(10)) : Math.round(clamp(z, 0.6, 44) * 10) / 10,
    };
  }

  function applyCameraView(cam) {
    if (!cam || !Number.isFinite(cam.x) || !Number.isFinite(cam.y) || !Number.isFinite(cam.z) || cam.z <= 0) return;
    MR.updateViewMetrics();
    targetFor(MR.frame, null);
    const leftInset = drawerInsetLeft();
    const u = (MR.viewW + leftInset) / 2;
    const v = MR.viewH / 2;
    const s = clamp(MR.fitted * cam.z, MR.fitted * 0.6, MR.fitted * 44);
    MR.anim = null;
    MR.scale = s;
    MR.x = u - clamp(cam.x, 0, world[2]) * s;
    MR.y = v - clamp(cam.y, 0, world[3]) * s;
    schedule(true);
  }

  MR.fit = fit;
  MR.openOnPhone = openOnPhone;
  MR.openSelectedTrackOnPhone = () => {
    if (window.innerWidth <= 720 && selectedTrack() && !MR.splitActive && !MR.selectedDiagHit &&
        MR.openFrame && MR.focused === MR.openFrame && !getCameraView()) openOnPhone();
  };
  MR.readableBox = readableBox;
  MR.roomyBox = roomyBox;
  MR.zoom = zoom;
  MR.getCameraView = getCameraView;
  MR.applyCameraView = applyCameraView;
  MR.clampBoxToWorldAndPanel = clampBoxToWorldAndPanel;
  MR.onDprChange = onDprChange;
  MR.watchDevicePixelRatio = watchDevicePixelRatio;
  MR.renderPlateToCanvas = renderPlateToCanvas;
  MR.setPrimaryPeerHighlights = function setPrimaryPeerHighlights(peer) {
    MR.primaryPeerHighlights = peer || null;
    drawHover();
  };
  MR.panToWorldPoint = function panToWorldPoint(wx, wy) {
    if (!MR.data) return;
    const sx = MR.x + wx * MR.scale;
    const sy = MR.y + wy * MR.scale;
    const left = drawerInsetLeft() + 60;
    if (sx >= left && sx <= MR.viewW - 60 && sy >= 60 && sy <= MR.viewH - 60) return;
    const tx = (MR.viewW + drawerInsetLeft()) / 2 - wx * MR.scale;
    const ty = MR.viewH / 2 - wy * MR.scale;
    MR.anim = { t0: performance.now(), dur: 260, x0: MR.x, y0: MR.y, s0: MR.scale, x1: tx, y1: ty, s1: MR.scale };
    schedule();
  };
  MR.bindViewportEvents = bindViewportEvents;
})(_MR);
