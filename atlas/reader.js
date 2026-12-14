(async () => {
  const map = Cartography,
    labelsMod = AtlasLabels,
    trips = Journeys,
    renderer = AtlasCanvas;
  const { esc, world, panelCells } = map;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const number = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const count = (n, unit, plural = unit + "s") => number(n) + " " + (n === 1 ? unit : plural);
  const option = (value, name) => `<option value="${esc(value)}">${esc(name)}</option>`;
  const urlFor = (svg) => URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));

  // Load atlas data from inline JSON tag (standalone offline mode) or manifest fetch (site mode).
  let atlasData;
  const dataEl = $("atlas-data");
  if (dataEl) {
    atlasData = JSON.parse(dataEl.textContent);
  } else {
    const resp = await fetch("data/manifest.json");
    atlasData = await resp.json();
  }
  const fontCSS = $("atlas-fonts")?.textContent || atlasData.shared?.font || "";
  const shared = { font: fontCSS, grain: atlasData.shared?.grain || "" };
  const styleBank = atlasData.styles || {};
  const hydrateWorld = (w) => {
    if (!w.styles && styleBank[w.geography?.chart || "land"]) {
      w.styles = styleBank[w.geography?.chart || "land"];
    }
    return w;
  };
  atlasData.worlds.forEach(hydrateWorld);
  window.atlasData = atlasData;

  const { worlds, sizes } = atlasData;
  const worldDataCache = new Map();

  async function ensureWorldLoaded(item) {
    if (!item._url) return hydrateWorld(item);
    if (worldDataCache.has(item.id)) return worldDataCache.get(item.id);
    const resp = await fetch(item._url);
    const full = await resp.json();
    Object.assign(item, full);
    hydrateWorld(item);
    delete item._url;
    worldDataCache.set(item.id, item);
    return item;
  }

  // DOM refs
  const view = $("viewport"),
    cameraLayer = $("cameraLayer"),
    baseCanvas = $("baseCanvas"),
    overlayCanvas = $("overlayCanvas"),
    hoverCanvas = $("hoverCanvas"),
    header = document.querySelector("header"),
    main = document.querySelector("main"),
    drawer = $("drawer");

  // App state
  let data = null,
    shelfItems = [],
    activeSeries = "",
    cycles = [],
    kind = "all",
    rosterQuery = "",
    previousName = "";
  let style = undefined,
    selectedBooks = [],
    mergedCatalog = null,
    lastPickedBookIdx = -1,
    booksCollapsed = false,
    bookQuery = "",
    activeRegion = "",
    regionQuery = "",
    routes = [], // array of { ...route, hidden?, isTrunk?, isBranch?, parentGroup? }
    expandedGroup = null,
    current = -1,
    activeRoute = 0,
    syncAll = false,
    followCam = true,
    frame = world,
    focused = world;

  // Chart- & Style-Aware Display Configurator state & presets
  const DEFAULT_DISPLAY = {
    settlements: true,
    titles: true,
    zoomLandmarks: true,
    terrain: true,
    networks: true,
    boundaries: true,
    ornaments: true,
    routes: true,
    chevrons: true,
    badges: true,
    presenceRings: true,
  };
  const DISPLAY_PRESETS = [
    { id: "full", label: "Full", opts: { ...DEFAULT_DISPLAY } },
    {
      id: "routes",
      label: "Routes",
      opts: { ...DEFAULT_DISPLAY, zoomLandmarks: false, terrain: false, ornaments: false },
    },
    {
      id: "geography",
      label: "Atlas",
      opts: { ...DEFAULT_DISPLAY, routes: false, chevrons: false, badges: false, presenceRings: false },
    },
    {
      id: "minimal",
      label: "Minimal",
      opts: {
        settlements: true,
        titles: false,
        zoomLandmarks: false,
        terrain: false,
        networks: false,
        boundaries: false,
        ornaments: false,
        routes: true,
        chevrons: false,
        badges: false,
        presenceRings: false,
      },
    },
  ];
  const displayOpts = { ...DEFAULT_DISPLAY };
  const BASE_DISPLAY_KEYS = new Set(["terrain", "networks", "boundaries", "ornaments"]);
  const LABEL_DISPLAY_KEYS = new Set(["settlements", "titles", "zoomLandmarks"]);

  const displayBaseMask = () =>
    (displayOpts.terrain ? 8 : 0) |
    (displayOpts.networks ? 4 : 0) |
    (displayOpts.boundaries ? 2 : 0) |
    (displayOpts.ornaments ? 1 : 0);

  // Camera & 60fps Compositor Canvas state
  const ZOOM_TIERS = [1.0, 1.35, 1.85, 2.5, 3.5, 5.0, 7.5, 12.0];
  function quantizeZoom(z) {
    let tier = ZOOM_TIERS[0];
    for (let i = 1; i < ZOOM_TIERS.length; i++) {
      if (z >= ZOOM_TIERS[i]) tier = ZOOM_TIERS[i];
      else break;
    }
    return tier;
  }

  const MAX_DPR = 3,
    MAX_CANVAS_W = 6656,
    MAX_CANVAS_H = 4096;

  let x = 0,
    y = 0,
    scale = 1,
    fitted = 1,
    viewW = 1,
    viewH = 1,
    viewLeft = 0,
    viewTop = 0,
    overMargin = 0,
    bufCssW = 1,
    bufCssH = 1,
    dprBase = 1,
    dprBaseX = 1,
    dprBaseY = 1,
    dprHover = 1,
    dprHoverX = 1,
    dprHoverY = 1,
    lastSeenDpr = window.devicePixelRatio || 1,
    watchedDpr = null,
    wheelActive = false,
    wheelTimer = 0,
    raf = 0,
    anim = null,
    settleTimer = 0,
    sharpenTimer = 0,
    sharpenIdle = 0,
    sharpBox = null,
    playTimer = 0,
    forceCommit = true;

  let rendered = { valid: false, x: 0, y: 0, scale: 1, plateKey: "", lowQual: false };
  let lastOverlayFactor = 1,
    lastOverlayLabelScale = 1;

  // Bounded 3-slot per-world base plate cache & relief ImageBitmap (instant style switches, low RAM!)
  const plateCache = new Map();
  let plateKey = "";
  let activeRelief = { worldId: null, bitmap: null, loading: null };
  let reliefIdleTimer = 0;
  let lastLabelLayout = null,
    lastJourneyLayout = null,
    lastLabelKey = "",
    lastJourneyKey = "";
  let hoveredHit = null,
    hoveredRouteIdx = -1,
    hoverRaf = 0,
    pendingHover = null;

  // Format selector for export modal
  $("format").innerHTML =
    option("svg", "SVG · scalable, " + number(sizes[0]) + " px long edge") +
    sizes.map((size) => option(size, "PNG · " + number(size) + " px long edge")).join("");

  function drawerInsetLeft() {
    if (window.innerWidth <= 720 || drawer.classList.contains("collapsed") || main.hidden) return 0;
    return 348;
  }

  function currentDpr() {
    return Math.min(MAX_DPR, Math.max(1, window.devicePixelRatio || 1));
  }

  function updateViewMetrics() {
    const r = view.getBoundingClientRect();
    viewW = Math.max(1, r.width);
    viewH = Math.max(1, r.height);
    viewLeft = r.left;
    viewTop = r.top;
    const dpr = currentDpr();
    lastSeenDpr = window.devicePixelRatio || 1;
    const rawMargin = viewW >= 480 ? Math.min(160, Math.round(Math.min(viewW, viewH) * 0.2)) : 48;
    // Scale overscan modestly on HiDPI displays so GPU-composited pan headroom stays smooth
    // while guaranteeing full native 1:1 physical pixel DPR on 4K/5K/6K/Retina monitors.
    overMargin = viewW >= 480 ? Math.max(96, Math.min(rawMargin, Math.round(240 / Math.max(1, dpr)))) : 48;
    bufCssW = viewW + overMargin * 2;
    bufCssH = viewH + overMargin * 2;
    dprBase = Math.min(dpr, MAX_CANVAS_W / Math.max(1, bufCssW), MAX_CANVAS_H / Math.max(1, bufCssH));
    dprHover = Math.min(dpr, MAX_CANVAS_W / Math.max(1, viewW), MAX_CANVAS_H / Math.max(1, viewH));
    const bw = Math.max(1, Math.round(bufCssW * dprBase));
    const bh = Math.max(1, Math.round(bufCssH * dprBase));
    dprBaseX = bw / bufCssW;
    dprBaseY = bh / bufCssH;
    if (baseCanvas.width !== bw || baseCanvas.height !== bh) {
      baseCanvas.width = bw;
      baseCanvas.height = bh;
    }
    if (overlayCanvas.width !== bw || overlayCanvas.height !== bh) {
      overlayCanvas.width = bw;
      overlayCanvas.height = bh;
    }
    baseCanvas.dataset.dpr = dprBase.toFixed(3);
    const posCss = { left: -overMargin + "px", top: -overMargin + "px", width: bufCssW + "px", height: bufCssH + "px" };
    Object.assign(baseCanvas.style, posCss);
    Object.assign(overlayCanvas.style, posCss);

    const hw = Math.max(1, Math.round(viewW * dprHover));
    const hh = Math.max(1, Math.round(viewH * dprHover));
    dprHoverX = hw / viewW;
    dprHoverY = hh / viewH;
    if (hoverCanvas.width !== hw || hoverCanvas.height !== hh) {
      hoverCanvas.width = hw;
      hoverCanvas.height = hh;
    }
    sharpBox = null;
    rendered.valid = false;
    forceCommit = true;
    if (watchedDpr !== lastSeenDpr) watchDevicePixelRatio();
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

  async function ensureReliefBitmap(worldObj) {
    if (!worldObj.relief && !worldObj._reliefUrl) return null;
    if (activeRelief.worldId === worldObj.id && activeRelief.bitmap) return activeRelief.bitmap;
    if (activeRelief.worldId === worldObj.id && activeRelief.loading) return activeRelief.loading;

    if (activeRelief.bitmap && typeof activeRelief.bitmap.close === "function") {
      try {
        activeRelief.bitmap.close();
      } catch {}
    }
    const src = worldObj.relief || worldObj._reliefUrl;
    const promise = (async () => {
      try {
        const blob = src.startsWith("data:") ? dataUriToBlob(src) : await (await fetch(src)).blob();
        const bmp = await createImageBitmap(blob);
        if (data?.id === worldObj.id) {
          activeRelief = { worldId: worldObj.id, bitmap: bmp, loading: null };
          plateKey = "";
          sharpBox = null;
          forceCommit = true;
          schedule(true);
        } else if (typeof bmp.close === "function") {
          bmp.close();
        }
        return bmp;
      } catch {
        return await new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            if (data?.id === worldObj.id) {
              activeRelief = { worldId: worldObj.id, bitmap: img, loading: null };
              plateKey = "";
              sharpBox = null;
              forceCommit = true;
              schedule(true);
            }
            resolve(img);
          };
          img.onerror = () => {
            if (activeRelief.worldId === worldObj.id) activeRelief.loading = null;
            resolve(null);
          };
          img.src = src;
        });
      }
    })();
    activeRelief = { worldId: worldObj.id, bitmap: null, loading: promise };
    return promise;
  }

  function targetPlateWidth() {
    const fitCssW = Math.min(viewW, viewH * 1.55);
    const raw = Math.ceil((fitCssW * dprBase * 1.25) / 256) * 256;
    return clamp(raw, 2560, 4864);
  }

  function computePlateKey(reliefBmp, plateW = targetPlateWidth()) {
    return [data.id, style, displayBaseMask(), reliefBmp ? 1 : 0, plateW].join("|");
  }

  function getBasePlateCanvas() {
    if (!data || !style) return null;
    const c = data.styles[style];
    const wantsRelief = !!(c.usesRelief && displayOpts.terrain && (data.relief || data._reliefUrl));
    const reliefBmp = wantsRelief && activeRelief.worldId === data.id ? activeRelief.bitmap : null;
    if (wantsRelief && !reliefBmp) {
      ensureReliefBitmap(data);
    }
    const plateW = targetPlateWidth();
    const nextKey = computePlateKey(reliefBmp, plateW);
    plateKey = nextKey;
    const hit = plateCache.get(nextKey);
    if (hit) {
      // Refresh LRU position
      plateCache.delete(nextKey);
      plateCache.set(nextKey, hit);
      return hit;
    }
    const plateH = Math.round((plateW * world[3]) / world[2]);
    const cacheLimit = plateW >= 4096 ? 2 : 3;
    let cv = null;
    while (plateCache.size >= cacheLimit) {
      const oldestKey = plateCache.keys().next().value;
      const oldCv = plateCache.get(oldestKey);
      plateCache.delete(oldestKey);
      if (!cv) cv = oldCv;
      else if (oldCv) {
        oldCv.width = 0;
        oldCv.height = 0;
      }
    }
    if (!cv) cv = document.createElement("canvas");
    renderer.renderBasePlate(cv, data, style, reliefBmp, {
      width: plateW,
      height: plateH,
      zoomRatio: 1,
      display: displayOpts,
    });
    plateCache.set(nextKey, cv);
    sharpBox = null;
    return cv;
  }

  function visibleRoutes() {
    return routes
      .map((r, idx) => ({ r, idx }))
      .filter(({ r }) => !r.hidden)
      .map(({ r, idx }) => {
        if (current < 0) return { ...r, fullStops: r.stops, _origIdx: idx };
        if (syncAll) {
          const mainLen = Math.max(1, (routes[activeRoute]?.stops.length || 1) - 1);
          const frac = current / mainLen;
          const stopEnd = Math.min(r.stops.length, Math.max(1, Math.round(frac * (r.stops.length - 1)) + 1));
          return { ...r, stops: r.stops.slice(0, stopEnd), fullStops: r.stops, _origIdx: idx };
        }
        if (idx === activeRoute) return { ...r, stops: r.stops.slice(0, current + 1), fullStops: r.stops, _origIdx: idx };
        return { ...r, fullStops: r.stops, _origIdx: idx };
      });
  }

  function cancelDeferredRender() {
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = 0;
    }
    if (sharpenTimer) {
      clearTimeout(sharpenTimer);
      sharpenTimer = 0;
    }
    if (sharpenIdle && typeof cancelIdleCallback === "function") {
      cancelIdleCallback(sharpenIdle);
      sharpenIdle = 0;
    }
  }

  function needsSharpBase() {
    if (!data || !style) return false;
    const zoomRatio = Math.max(1, scale / Math.max(1e-4, fitted));
    if (zoomRatio > 1.05) return true;
    const hit = plateCache.get(plateKey);
    const displayPhysW = world[2] * scale * dprBase;
    return !hit || displayPhysW > hit.width * 1.02;
  }

  function queueSettledPasses(afterAnim = false) {
    cancelDeferredRender();
    if (anim || pointers.size || wheelActive) return;
    if (!rendered.valid || rendered.x !== x || rendered.y !== y || rendered.scale !== scale || rendered.lowQual) {
      settleTimer = setTimeout(
        () => {
          settleTimer = 0;
          if (!anim && !pointers.size && !wheelActive && !main.hidden) {
            forceCommit = true;
            schedule(true);
          }
        },
        afterAnim ? 16 : 90,
      );
      return;
    }
    if (needsSharpBase()) {
      sharpenTimer = setTimeout(
        () => {
          sharpenTimer = 0;
          const run = () => {
            sharpenIdle = 0;
            if (!anim && !pointers.size && !wheelActive && !main.hidden) renderSharpBase();
          };
          if (!afterAnim && typeof requestIdleCallback === "function") {
            sharpenIdle = requestIdleCallback(run, { timeout: 320 });
          } else {
            run();
          }
        },
        afterAnim ? 40 : 160,
      );
    }
  }

  function renderSharpBase() {
    if (!data || !style || !needsSharpBase() || anim || pointers.size || wheelActive) return;
    const zoomRatio = Math.max(1, scale / Math.max(1e-4, fitted));
    if (!rendered.valid || rendered.x !== x || rendered.y !== y || rendered.scale !== scale) {
      // Ensure cameraLayer is committed at exact (x, y, scale) before vector-sharpening baseCanvas
      commitFrame(false);
    }
    if (
      sharpBox &&
      sharpBox.x === rendered.x &&
      sharpBox.y === rendered.y &&
      sharpBox.scale === rendered.scale &&
      sharpBox.key === plateKey
    ) {
      return;
    }
    const c = data.styles[style];
    const wantsRelief = !!(c.usesRelief && displayOpts.terrain);
    const reliefBmp = wantsRelief && activeRelief.worldId === data.id ? activeRelief.bitmap : null;
    const boxX = (-overMargin - rendered.x) / rendered.scale;
    const boxY = (-overMargin - rendered.y) / rendered.scale;
    const boxW = bufCssW / rendered.scale;
    const boxH = bufCssH / rendered.scale;
    renderer.renderBasePlate(baseCanvas, data, style, reliefBmp, {
      width: baseCanvas.width,
      height: baseCanvas.height,
      box: [boxX, boxY, boxW, boxH],
      zoomRatio,
      display: displayOpts,
    });
    // Mask any pixels outside the [0..1400, 0..960] world bounds cleanly.
    const bctx = baseCanvas.getContext("2d");
    bctx.save();
    bctx.setTransform(dprBaseX, 0, 0, dprBaseY, 0, 0);
    const ox = overMargin + rendered.x, oy = overMargin + rendered.y;
    const w = world[2] * rendered.scale, h = world[3] * rendered.scale;
    if (ox > 0) bctx.clearRect(0, 0, ox, bufCssH);
    if (oy > 0) bctx.clearRect(0, 0, bufCssW, oy);
    if (ox + w < bufCssW) bctx.clearRect(ox + w, 0, bufCssW - (ox + w), bufCssH);
    if (oy + h < bufCssH) bctx.clearRect(0, oy + h, bufCssW, bufCssH - (oy + h));
    bctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    bctx.lineWidth = 1;
    bctx.strokeRect(ox - 0.5, oy - 0.5, w + 1, h + 1);
    bctx.restore();
    sharpBox = { x: rendered.x, y: rendered.y, scale: rendered.scale, key: plateKey };
    baseCanvas.dataset.sharp = "1";
  }

  function drawHover() {
    if (!data || !style || main.hidden) return;
    const c = data.styles[style];
    renderer.renderHoverLayer(
      hoverCanvas,
      c,
      hoveredHit,
      hoveredRouteIdx,
      displayOpts.routes ? lastJourneyLayout : null,
      { x, y, scale, dpr: dprHover, dprX: dprHoverX, dprY: dprHoverY },
      {
        unit: lastOverlayFactor,
        labelScale: lastOverlayLabelScale,
        isSurvey: !!data.geography?.survey,
        showBadges: displayOpts.badges,
      },
    );
  }

  function commitFrame(allowFastSkipBase = true) {
    const plateCv = getBasePlateCanvas();
    if (!plateCv) return;
    baseCanvas.dataset.plateWidth = String(plateCv.width);
    const zoomRatio = Math.max(1, scale / Math.max(1e-4, fitted));
    const width = world[2] * scale,
      height = world[3] * scale;

    const isSharpValid =
      allowFastSkipBase &&
      sharpBox &&
      sharpBox.x === x &&
      sharpBox.y === y &&
      sharpBox.scale === scale &&
      sharpBox.key === plateKey;

    const isInteractive = !!(anim || pointers.size || wheelActive);
    if (!isSharpValid) {
      const bctx = baseCanvas.getContext("2d");
      bctx.save();
      bctx.setTransform(dprBaseX, 0, 0, dprBaseY, 0, 0);
      bctx.clearRect(0, 0, bufCssW, bufCssH);
      bctx.translate(overMargin, overMargin);
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = isInteractive ? "low" : "high";
      bctx.drawImage(plateCv, x, y, width, height);
      bctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      bctx.lineWidth = 1;
      bctx.strokeRect(x - 0.5, y - 0.5, width + 1, height + 1);
      bctx.restore();
      sharpBox = null;
      baseCanvas.dataset.sharp = "0";
    }

    // 2. Dynamic crisp vector overlay layer (labels, progressive zoom details, bundled routes, chevrons, badges)
    const c = data.styles[style];
    const minFactor = data.layout.minFactor ?? 0.12;
    const minLabelScale = data.layout.minLabelScale ?? 0.18;
    const zoomTier = quantizeZoom(zoomRatio);
    const tierScale = Math.max(1e-4, fitted * zoomTier);
    const effScale = pointers.size || anim ? tierScale : scale;
    const factor = clamp(Math.round(16 / effScale) / 16, minFactor, 1.45);
    const labelScale = clamp(Math.round((data.layout.interactiveLabelBase + factor * 0.84) * 14) / 14, minLabelScale, 1);
    lastOverlayFactor = factor;
    lastOverlayLabelScale = labelScale;

    const anyLabels = displayOpts.settlements || displayOpts.titles || displayOpts.zoomLandmarks;
    const lblKey = [
      data.id,
      style,
      labelScale,
      zoomTier,
      displayOpts.settlements ? 1 : 0,
      displayOpts.titles ? 1 : 0,
      displayOpts.zoomLandmarks ? 1 : 0,
    ].join("|");
    if (lastLabelKey !== lblKey) {
      const chart = c.elevation ? "elevation" : c.star ? "stars" : "land";
      const geom = map.prepareWorld(data, chart);
      lastLabelLayout = anyLabels
        ? labelsMod.layout(c, data.places, world, labelScale, {
            zoomRatio: zoomTier,
            showSettlements: displayOpts.settlements,
            showTitles: displayOpts.titles,
            showDetails: displayOpts.zoomLandmarks,
            roads: geom.roadGeoms,
            lanes: geom.laneGeoms,
            lines: geom.lineGeoms,
            peaks: geom.peaks,
            trees: geom.trees,
            survey: !!data.geography?.survey,
          })
        : null;
      lastLabelKey = lblKey;
    }

    const shown = displayOpts.routes ? visibleRoutes() : [];
    const jKey = [
      data.id,
      style,
      factor,
      labelScale,
      shown.map((r) => r.name + ":" + r.stops.length + ":" + (r.isTrunk ? "T" : "") + (r.color || "")).join(","),
      current,
      activeRoute,
      syncAll ? 1 : 0,
    ].join("|");
    if (shown.length && lastJourneyKey !== jKey) {
      const activeVisIdx = shown.findIndex((r) => r._origIdx === activeRoute);
      lastJourneyLayout = trips.compute(data, shown, c, factor, {
        active: current,
        activeRoute: activeVisIdx >= 0 ? activeVisIdx : 0,
        allNames: trips.keys(routes),
        box: world,
        labelScale,
        labelLayout: lastLabelLayout,
        badgeMode: routes.length === 1 ? "numbers" : "letters",
        forceLetters: routes.length > 1,
      });
      lastJourneyKey = jKey;
    } else if (!routes.length) {
      lastJourneyLayout = null;
      lastJourneyKey = "";
    }

    const octx = overlayCanvas.getContext("2d");
    octx.save();
    octx.setTransform(dprBaseX, 0, 0, dprBaseY, 0, 0);
    octx.clearRect(0, 0, bufCssW, bufCssH);
    octx.translate(overMargin + x, overMargin + y);
    octx.scale(scale, scale);
    octx.beginPath();
    octx.rect(0, 0, world[2], world[3]);
    octx.clip();

    const viewBox = [
      clamp((-overMargin - x) / scale, 0, world[2]),
      clamp((-overMargin - y) / scale, 0, world[3]),
      clamp((viewW + overMargin - x) / scale, 0, world[2]),
      clamp((viewH + overMargin - y) / scale, 0, world[3]),
    ];

    if (lastLabelLayout) {
      renderer.drawLabelsLayer(octx, c, lastLabelLayout, viewBox, labelScale, null, null, !!data.geography?.survey);
    }
    if (displayOpts.routes && lastJourneyLayout) {
      renderer.drawJourneysLayer(octx, c, lastJourneyLayout, factor, {
        showChevrons: displayOpts.chevrons,
        showBadges: displayOpts.badges,
        showPresenceRings: displayOpts.presenceRings,
        hoveredRoute: -1,
        hoveredStop: null,
      });
    }
    octx.restore();

    cameraLayer.style.transform = "";
    rendered = { valid: true, x, y, scale, plateKey, lowQual: isInteractive && !isSharpValid };
    forceCommit = false;
    drawHover();
  }

  function withinOverscan(relX, relY, relS) {
    if (Math.abs(Math.log2(relS)) >= 0.55) return false;
    const leftInBuf = -relX / relS;
    const topInBuf = -relY / relS;
    const rightInBuf = (viewW - relX) / relS;
    const bottomInBuf = (viewH - relY) / relS;
    const pad = 4;
    return (
      leftInBuf >= -overMargin + pad &&
      topInBuf >= -overMargin + pad &&
      rightInBuf <= viewW + overMargin - pad &&
      bottomInBuf <= viewH + overMargin - pad
    );
  }

  function display(ts) {
    raf = 0;
    if (!data || !style || main.hidden) return;
    if (Math.abs((window.devicePixelRatio || 1) - lastSeenDpr) > 1e-3) {
      updateViewMetrics();
    }

    let justFinishedAnim = false;
    if (anim) {
      const t = Math.min(1, (ts - anim.t0) / anim.dur);
      const ease = 1 - Math.pow(1 - t, 3);
      x = anim.x0 + (anim.x1 - anim.x0) * ease;
      y = anim.y0 + (anim.y1 - anim.y0) * ease;
      scale = anim.s0 + (anim.s1 - anim.s0) * ease;
      if (t >= 1) {
        anim = null;
        justFinishedAnim = true;
      } else {
        schedule();
      }
    }

    const width = world[2] * scale,
      height = world[3] * scale;
    x = clamp(x, Math.min(drawerInsetLeft(), viewW * 0.22 - width), viewW * 0.85);
    y = clamp(y, Math.min(0, viewH * 0.22 - height), viewH * 0.82);

    $("percent").value = Math.round((100 * scale) / fitted) + "%";

    const c = data.styles[style];
    const wantsRelief = !!(c.usesRelief && displayOpts.terrain && (data.relief || data._reliefUrl));
    const reliefBmp = wantsRelief && activeRelief.worldId === data.id ? activeRelief.bitmap : null;
    const expectedPlateKey = computePlateKey(reliefBmp);

    // 60fps compositor fast path: pure GPU translate3d/scale while inside overscan margin!
    if (!forceCommit && !justFinishedAnim && rendered.valid && rendered.plateKey === expectedPlateKey) {
      const relS = scale / rendered.scale;
      const relX = x - rendered.x * relS;
      const relY = y - rendered.y * relS;
      if (withinOverscan(relX, relY, relS)) {
        cameraLayer.style.transform = `translate3d(${relX.toFixed(2)}px, ${relY.toFixed(2)}px, 0) scale(${relS.toFixed(5)})`;
        if (hoveredHit || hoveredRouteIdx >= 0) drawHover();
        queueSettledPasses(false);
        return;
      }
    }

    commitFrame(true);
    queueSettledPasses(justFinishedAnim);
  }

  function schedule(commit = false) {
    if (commit) forceCommit = true;
    if (!raf) raf = requestAnimationFrame(display);
  }

  function targetFor(box) {
    const leftInset = drawerInsetLeft();
    const mobileDrawerH =
      window.innerWidth <= 720 && !drawer.classList.contains("collapsed") && !main.hidden
        ? Math.round(window.innerHeight * 0.43) + 14
        : 0;
    const bottomInset = mobileDrawerH + (!$("dock").hidden ? 96 : 24);
    const pad = viewW < 620 ? 10 : 24;
    const availW = Math.max(120, viewW - leftInset - 2 * pad);
    const availH = Math.max(120, viewH - bottomInset - 2 * pad);
    fitted = Math.min(availW / world[2], availH / world[3]);
    const s = Math.min(availW / box[2], availH / box[3], 32 * fitted);
    const tx = leftInset + pad + availW / 2 - (box[0] + box[2] / 2) * s;
    const ty = pad + availH / 2 - (box[1] + box[3] / 2) * s;
    return { x: tx, y: ty, scale: s };
  }

  function fit(box = frame, animate = false) {
    $("callout").hidden = true;
    focused = box;
    const tgt = targetFor(box);
    if (animate && viewW > 1) {
      anim = { x0: x, y0: y, s0: scale, x1: tgt.x, y1: tgt.y, s1: tgt.scale, t0: performance.now(), dur: 260 };
    } else {
      anim = null;
      x = tgt.x;
      y = tgt.y;
      scale = tgt.scale;
    }
    schedule(!animate);
  }

  function zoom(factor, u = (viewW + drawerInsetLeft()) / 2, v = viewH / 2) {
    anim = null;
    cancelDeferredRender();
    $("callout").hidden = true;
    const s = clamp(scale * factor, fitted * 0.6, fitted * 44);
    x = u - ((u - x) * s) / scale;
    y = v - ((v - y) * s) / scale;
    scale = s;
    schedule();
  }

  function stopPlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = 0;
      $("playBtn").innerHTML = '<svg><use href="#play"/></svg>';
      $("playBtn").setAttribute("aria-label", "Play journey");
    }
  }

  // ─────────────────────────── WORLD & STYLE SELECTION ───────────────────────────
  function styleSwatch(c) {
    if (c.star) return c.sky;
    if (c.ink) return "#ffffff";
    if (c.elevation) {
      return c.dark
        ? `linear-gradient(135deg,${c.skyTop} 0%,${c.cutaway} 65%,${c.accent} 100%)`
        : `linear-gradient(135deg,${c.skyTop} 0%,${c.stone} 60%,${c.ground} 100%)`;
    }
    if (c.usesRelief) return "linear-gradient(135deg,#8fc4d8 0%,#b7d2aa 55%,#c5a57a 100%)";
    return `linear-gradient(135deg,${c.oceanEdge} 0%,${c.landCenter} 60%,${c.forest} 100%)`;
  }

  function setStyle(next) {
    style = next;
    for (const button of $("styles").children) {
      button.setAttribute("aria-pressed", button.dataset.id === style);
    }
    const c = data.styles[style];
    const survey = !!data.geography?.survey;
    $("key").querySelector(".keep").textContent = c.elevation ? "◈" : c.star || c.modern || survey ? "◉" : "♜";
    $("major").textContent = c.elevation
      ? "Major ringdom or hub"
      : c.star
        ? "Charted body or system"
        : survey
          ? "Major civic landmark"
          : "Major stronghold";
    $("minor").textContent = c.elevation
      ? "Chamber, dock or station"
      : c.star
        ? "Inferred placement"
        : survey
          ? "Address or local site"
          : "Settlement or landmark";
    $("key").classList.toggle("monochrome", !!c.ink);
    $("key").style.setProperty("--route", c.dark ? "#b57418" : trips.color(0, c));
    plateKey = "";
    lastLabelKey = "";
    lastJourneyKey = "";
    sharpBox = null;
    rendered.valid = false;
    renderDisplayMenu();
    renderNotes();
    schedule(true);
  }

  let resumeThumbPump = null;
  function library() {
    stopPlayback();
    cancelDeferredRender();
    closePopovers(false);
    $("library").hidden = false;
    header.hidden = main.hidden = true;
    document.title = atlasData.title;
    if (resumeThumbPump) resumeThumbPump();
  }

  function link(source, index) {
    const url = new URL(source);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    let title = url.pathname.split("/").filter(Boolean).pop() || "";
    try {
      title = decodeURIComponent(title);
    } catch {}
    title = title.replace(/\.html?$/, "").replace(/[-_]+/g, " ").trim();
    if (title.length > 74) title = title.slice(0, 70) + "…";
    const host = url.hostname.replace("www.", "");
    return `<a target="_blank" rel="noopener" href="${esc(url.href)}">${index + 1}. ${esc(host)}${title ? "<span>" + esc(title) + "</span>" : ""}</a>`;
  }

  function selectWorld(item) {
    stopPlayback();
    cancelDeferredRender();
    if (reliefIdleTimer) {
      clearTimeout(reliefIdleTimer);
      reliefIdleTimer = 0;
    }
    data = { ...item, assets: shared };
    for (const cv of plateCache.values()) {
      cv.width = 0;
      cv.height = 0;
    }
    plateCache.clear();
    plateKey = "";
    lastLabelKey = "";
    lastJourneyKey = "";
    sharpBox = null;
    rendered.valid = false;
    hoveredHit = null;
    hoveredRouteIdx = -1;
    expandedGroup = null;
    $("library").hidden = true;
    header.hidden = main.hidden = false;
    updateViewMetrics();

    $("realm").textContent = data.name;
    $("stage").classList.toggle("stellar", data.geography.chart === "stars");
    $("stage").classList.toggle("elevation", data.geography.chart === "elevation");
    document.title = data.name + " · " + atlasData.title;
    document.querySelector(".series").textContent = data.title;
    $("geoNote").textContent = data.geography.note;
    $("geoNote").hidden = !data.geography.note;
    $("geoLinks").innerHTML = (data.geography.sources || []).map(link).join("");
    $("geographyNotes").hidden = !data.geography.note && !(data.geography.sources || []).length;

    const styles = map.stylesFor(data);
    if (style === undefined || !Object.hasOwn(styles, style)) style = Object.keys(styles)[0];
    $("styles").replaceChildren();
    for (const [id, label] of Object.entries(styles)) {
      const button = document.createElement("button");
      button.dataset.id = id;
      button.innerHTML = `<span class="swatch" style="background:${styleSwatch(data.styles[id])}"></span>${esc(label)}`;
      button.onclick = () => setStyle(id);
      $("styles").append(button);
    }

    closePopovers(false);
    activeRegion = "";
    regionQuery = "";
    if ($("regionFilter")) $("regionFilter").value = "";
    syncRegionsButton();
    renderRegionsMenu();

    // Schedule silent idle relief pre-decode so switching to Relief style is instant!
    if ((data.relief || data._reliefUrl) && activeRelief.worldId !== data.id) {
      const targetWorld = data;
      reliefIdleTimer = setTimeout(() => {
        reliefIdleTimer = 0;
        const run = () => {
          if (data?.id === targetWorld.id && !main.hidden) ensureReliefBitmap(targetWorld);
        };
        if (typeof requestIdleCallback === "function") requestIdleCallback(run, { timeout: 1200 });
        else run();
      }, 400);
    }
  }

  function shortMapLabel(w) {
    const raw = w.name || w.id;
    return raw.replace(/^The\s+/i, "");
  }

  function syncRegionsButton() {
    const btn = $("regionsBtn");
    if (!btn) return;
    btn.classList.toggle("is-active", !!activeRegion);
    $("regionsLabel").textContent = activeRegion || "Regions";
    $("regionsDot").hidden = !activeRegion;
    btn.title = activeRegion ? "Region: " + activeRegion + " (click to change)" : "Jump to region";
  }

  function renderRegionsMenu() {
    const areas = Object.keys(data?.places?.regions || {}).sort();
    $("regions").hidden = !areas.length;
    if (!areas.length) return;
    $("regionsCount").textContent = String(areas.length);
    $("regionsMenu").classList.toggle("wide", areas.length > 10);
    $("regionFilterWrap").hidden = areas.length <= 8;
    const allBtn = $("regionsAll");
    allBtn.setAttribute("aria-pressed", String(!activeRegion));
    allBtn.textContent = activeRegion ? "Reset · All" : "All regions";

    const q = fold(regionQuery);
    const filtered = q ? areas.filter((name) => fold(name).includes(q)) : areas;
    const listEl = $("regionsList");
    listEl.classList.toggle("two-col", areas.length > 10 && filtered.length > 4);
    listEl.innerHTML =
      filtered
        .map((name) => {
          const sel = name === activeRegion;
          return `<button type="button" class="region-opt" role="option" data-region="${esc(name)}" aria-selected="${sel}">
            <span>${esc(name)}</span>${sel ? '<svg aria-hidden="true"><use href="#check"/></svg>' : ""}
          </button>`;
        })
        .join("") || '<div class="roster-empty">No matching regions.</div>';
  }

  function setRegion(name, { fitView = true, close = true } = {}) {
    const valid = !!(name && data?.places?.regions && Object.hasOwn(data.places.regions, name));
    activeRegion = valid ? name : "";
    syncRegionsButton();
    renderRegionsMenu();
    if (fitView) {
      frame = activeRegion ? data.places.regions[activeRegion] : routes.length ? trips.bounds(data, routes) : world;
      fit(frame, true);
    }
    if (close) closePopovers(false);
  }

  function selectSeries(seriesName, preserveBookTitles = null) {
    activeSeries = seriesName || "";
    for (const btn of $("seriesTabs").children) {
      btn.setAttribute("aria-pressed", String(btn.dataset.series === activeSeries));
    }
    cycles = activeSeries ? data.books.filter((b) => b.series === activeSeries) : [];
    $("travel").hidden = $("journeyNotes").hidden = $("journeyKey").hidden = !cycles.length;
    bookQuery = "";
    if ($("bookFilter")) $("bookFilter").value = "";
    booksCollapsed = false;
    lastPickedBookIdx = -1;
    routes = [];
    expandedGroup = null;
    const wanted = Array.isArray(preserveBookTitles)
      ? preserveBookTitles
      : preserveBookTitles
        ? [preserveBookTitles]
        : [];
    const matchedBooks = wanted.length ? cycles.filter((b) => wanted.includes(b.title)) : [];
    setStyle(style);
    setBooks(matchedBooks);
  }

  function selectMap(item, preferredSeries = null, preserveBookTitles = null) {
    const keepTrav = previousName || (routes[activeRoute] || routes[0])?.name || "";
    const prevSeries = activeSeries;
    if (item.id !== data?.id || main.hidden) selectWorld(item);
    previousName = keepTrav;

    for (const btn of $("mapTabs").children) {
      btn.setAttribute("aria-pressed", String(btn.dataset.mapId === item.id));
    }

    const seriesList = item.books.length ? [...new Set(item.books.map((b) => b.series))] : [];
    const seriesTabs = $("seriesTabs");
    seriesTabs.replaceChildren();
    $("seriesSwitch").hidden = seriesList.length < 2;
    if (seriesList.length >= 2) {
      $("seriesMeta").textContent = count(seriesList.length, "cycle");
      for (const s of seriesList) {
        const n = item.books.filter((b) => b.series === s).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.series = s;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-pressed", "false");
        btn.innerHTML = `<span>${esc(s)}</span><span class="pill-cnt">${n}</span>`;
        btn.onclick = () => {
          previousName = "";
          selectSeries(s);
        };
        seriesTabs.append(btn);
      }
    }

    const nextSeries =
      preferredSeries && seriesList.includes(preferredSeries)
        ? preferredSeries
        : prevSeries && seriesList.includes(prevSeries)
          ? prevSeries
          : seriesList[0] || "";
    selectSeries(nextSeries, preserveBookTitles);
  }

  const shelves = new Map();
  for (const item of worlds) {
    if (!shelves.has(item.title)) shelves.set(item.title, []);
    shelves.get(item.title).push(item);
  }

  async function openShelf(target, series = null) {
    await ensureWorldLoaded(target);
    shelfItems = shelves.get(target.title) || [target];
    for (const w of shelfItems) await ensureWorldLoaded(w);
    previousName = "";
    activeSeries = "";

    const mapTabs = $("mapTabs");
    mapTabs.replaceChildren();
    $("mapSwitch").hidden = shelfItems.length < 2;
    if (shelfItems.length >= 2) {
      $("mapCount").textContent = count(shelfItems.length, "sheet");
      for (const w of shelfItems) {
        const ck = chartKeyFor(w);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.dataset.mapId = w.id;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-pressed", String(w.id === target.id));
        btn.innerHTML = `<span class="chart-dot ${esc(ck)}" aria-hidden="true"></span><span>${esc(shortMapLabel(w))}</span>`;
        btn.onclick = () => {
          if (data?.id === w.id) return;
          const curBookTitles = selectedBooks.map((b) => b.title);
          selectMap(w, activeSeries, curBookTitles);
        };
        mapTabs.append(btn);
      }
    }
    selectMap(target, series);
  }

  // ─────────────────────────── SCALABLE CARTOGRAPHIC CATALOGUE ───────────────────────────
  const chartKeyFor = (item) => {
    const ch = item.geography?.chart || "land";
    return ch === "land" && item.geography?.survey ? "survey" : ch;
  };
  const chartLabelFor = (item) => {
    const ch = item.geography?.chart || "land";
    if (ch === "elevation") return "Elevation";
    if (ch === "stars") return item.geography?.orbits?.length ? "Orbital" : "Star Chart";
    if (item.geography?.survey) return "Urban Survey";
    return "Land";
  };

  let activeCat = "";
  let activeChart = "";
  let catalogQuery = "";
  let catalogSort = "curated";
  let catalogMode = "index";
  let spotlightShelf = null;
  let spotlightStyle = null;
  const shelfRecords = [];

  let spotlightRelief = { id: null, img: null };
  const spotlightCache = new Map();
  let spotlightRaf = 0,
    pendingSpotlight = null;

  function spotlightPixelSize(cv) {
    const dpr = currentDpr();
    const r = cv.getBoundingClientRect();
    const cssW = r.width > 40 ? r.width : 560;
    const w = clamp(Math.ceil((cssW * dpr) / 160) * 160, 640, 1920);
    const h = Math.round((w * 9) / 16);
    return [w, h];
  }

  function clearSpotlightCache() {
    for (const snap of spotlightCache.values()) {
      snap.width = 0;
      snap.height = 0;
    }
    spotlightCache.clear();
  }

  function drawSpotlightPlate(cv, item, stId, relImg) {
    const [spotW, spotH] = spotlightPixelSize(cv);
    if (cv.width !== spotW || cv.height !== spotH) {
      cv.width = spotW;
      cv.height = spotH;
    }
    const cacheKey = `${item.id}|${stId}|${relImg ? 1 : 0}|${spotW}x${spotH}`;
    const cached = spotlightCache.get(cacheKey);
    if (cached) {
      const ctx = cv.getContext("2d");
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(cached, 0, 0, cv.width, cv.height);
      ctx.restore();
      return;
    }
    renderer.renderThumbnail(cv, { ...item, assets: shared }, stId, relImg, spotW, spotH, item.preview);
    let snap;
    if (spotlightCache.size >= 8) {
      const oldest = spotlightCache.keys().next().value;
      snap = spotlightCache.get(oldest);
      spotlightCache.delete(oldest);
    } else {
      snap = document.createElement("canvas");
    }
    if (snap.width !== spotW || snap.height !== spotH) {
      snap.width = spotW;
      snap.height = spotH;
    }
    const sctx = snap.getContext("2d");
    sctx.clearRect(0, 0, spotW, spotH);
    sctx.drawImage(cv, 0, 0);
    spotlightCache.set(cacheKey, snap);
  }

  function renderSpotlight(rec, chosenStyle) {
    if (!rec) return;
    spotlightShelf = rec;
    const item = rec.item;
    const availStyles = map.stylesFor(item);
    const styleIds = Object.keys(availStyles);
    spotlightStyle = chosenStyle && Object.hasOwn(availStyles, chosenStyle) ? chosenStyle : styleIds[0];
    const targetStyle = spotlightStyle;

    const cv = $("spotCanvas");
    if (cv) {
      const st = item.styles[targetStyle];
      const relImg = st?.usesRelief && spotlightRelief.id === item.id ? spotlightRelief.img : null;
      drawSpotlightPlate(cv, item, targetStyle, relImg);
      if (st?.usesRelief && !relImg && (item.relief || item._reliefUrl)) {
        const img = new Image();
        img.onload = () => {
          spotlightRelief = { id: item.id, img };
          if (spotlightShelf === rec && spotlightStyle === targetStyle) {
            drawSpotlightPlate(cv, item, targetStyle, img);
          }
        };
        img.src = item.relief || item._reliefUrl;
      }
    }
    const styEl = $("spotStyles");
    if (styEl) {
      styEl.innerHTML = styleIds
        .map((id) => `<button type="button" data-spot-style="${esc(id)}" aria-pressed="${id === spotlightStyle}">${esc(availStyles[id])}</button>`)
        .join("");
    }
    $("spotCategory").textContent = item.category;
    const tag = $("spotChart");
    tag.textContent = rec.chartLabel;
    tag.className = "spot-chart-tag folio-chart-pill " + rec.chart;
    $("spotTitle").textContent = rec.title;
    $("spotAuthor").textContent = item.author || "";
    $("spotAuthor").hidden = !item.author;
    const note = item.geography?.note || "";
    $("spotNote").textContent = note.length > 260 ? note.slice(0, 256).replace(/\s+\S*$/, "").replace(/[.,;:\s]+$/, "") + "…" : note;
    $("spotNote").hidden = !note;

    const seriesEl = $("spotSeries");
    if (rec.items.length > 1) {
      seriesEl.hidden = false;
      seriesEl.innerHTML = rec.items
        .map((subItem) => `<button type="button" data-spot-id="${esc(subItem.id)}">${esc(shortMapLabel(subItem))}</button>`)
        .join("");
    } else if (rec.seriesList.length > 1) {
      seriesEl.hidden = false;
      seriesEl.innerHTML = rec.seriesList
        .map(({ item: subItem, series }) => `<button type="button" data-spot-series="${esc(series)}" data-spot-id="${esc(subItem.id)}">${esc(series)}</button>`)
        .join("");
    } else {
      seriesEl.hidden = true;
      seriesEl.innerHTML = "";
    }

    const stats = [];
    if (rec.volumes) stats.push(count(rec.volumes, "volume"));
    if (rec.regions) stats.push(count(rec.regions, "region"));
    if (rec.entries) stats.push(count(rec.entries, "journey", "journeys"));
    if (!stats.length) stats.push(count(rec.items.length, "map"));
    $("spotStats").innerHTML = stats.map((s) => `<span>${esc(s)}</span>`).join("");

    for (const r of shelfRecords) {
      r.el?.classList.toggle("active-preview", r === rec);
    }
  }

  function applyCatalogView() {
    const q = fold(catalogQuery);
    const matching = shelfRecords.filter((rec) => {
      if (activeCat && rec.category !== activeCat) return false;
      if (activeChart && rec.chart !== activeChart) return false;
      if (q && !rec.searchBlob.includes(q)) return false;
      return true;
    });

    const sorted = [...matching];
    if (catalogSort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else if (catalogSort === "author") sorted.sort((a, b) => (a.author || a.title).localeCompare(b.author || b.title));
    else if (catalogSort === "volumes") sorted.sort((a, b) => b.volumes - a.volumes || a.order - b.order);
    else if (catalogSort === "entries") sorted.sort((a, b) => b.entries - a.entries || a.order - b.order);
    else sorted.sort((a, b) => a.order - b.order);

    const shell = $("catalogShell");
    const container = $("shelves");
    shell.classList.toggle("plates-mode", catalogMode === "plates");
    container.className = catalogMode === "plates" ? "shelves-plates" : "shelves-index";

    const useGroups = !activeCat && catalogSort === "curated" && new Set(shelfRecords.map((r) => r.category)).size > 1;
    const matchSet = new Set(sorted);

    // Keep EVERY .folio button mounted in the DOM (with .hidden toggled on non-matches)
    // so both keyboard accessibility and external checks always see the complete shelf roster.
    container.replaceChildren();
    if (!sorted.length) {
      const empty = document.createElement("div");
      empty.className = "catalog-empty";
      empty.textContent = "No worlds match the current filter.";
      container.append(empty);
    }

    if (useGroups) {
      const catOrder = [...new Set(shelfRecords.map((r) => r.category))];
      for (const cat of catOrder) {
        const groupRecs = sorted.filter((r) => r.category === cat);
        const hiddenRecs = shelfRecords.filter((r) => r.category === cat && !matchSet.has(r));
        const grp = document.createElement("div");
        grp.className = "shelf-group";
        grp.hidden = !groupRecs.length;
        const head = document.createElement("div");
        head.className = "shelf-group-head";
        head.innerHTML = `<span>${esc(cat)}</span><small>${count(groupRecs.length, "world")}</small>`;
        const list = document.createElement("div");
        list.className = "shelf-list";
        for (const r of groupRecs) {
          r.el.hidden = false;
          list.append(r.el);
        }
        for (const r of hiddenRecs) {
          r.el.hidden = true;
          list.append(r.el);
        }
        grp.append(head, list);
        container.append(grp);
      }
    } else {
      const list = document.createElement("div");
      list.className = "shelf-list";
      for (const r of sorted) {
        r.el.hidden = false;
        list.append(r.el);
      }
      for (const r of shelfRecords) {
        if (!matchSet.has(r)) {
          r.el.hidden = true;
          list.append(r.el);
        }
      }
      container.append(list);
    }

    if (sorted.length && (!spotlightShelf || !matchSet.has(spotlightShelf))) {
      renderSpotlight(sorted[0]);
    } else if (spotlightShelf && matchSet.has(spotlightShelf)) {
      renderSpotlight(spotlightShelf, spotlightStyle);
    }
  }

  function buildLibrary() {
    document.title = $("libraryTitle").textContent = atlasData.title;
    const kicker = document.querySelector(".kicker");
    kicker.textContent = atlasData.subtitle;
    kicker.hidden = !atlasData.subtitle;
    const totalBooks = atlasData.stats?.books ?? worlds.reduce((n, w) => n + (w.books?.length || 0), 0);
    const totalEntries =
      atlasData.stats?.entries ?? worlds.reduce((n, w) => n + (w.books || []).reduce((m, b) => m + b.routes.length, 0), 0);
    const worldCount = shelves.size;
    $("total").textContent = totalBooks
      ? count(worldCount, "world") + " · " + count(totalBooks, "volume") + " · " + count(totalEntries, "journey", "journeys")
      : count(worlds.length, "map");

    for (const category of new Set(worlds.map((item) => item.category))) {
      const button = document.createElement("button");
      button.textContent = category;
      button.setAttribute("aria-pressed", "false");
      $("categories").append(button);
    }

    const chartOrder = ["land", "survey", "stars", "elevation"];
    const chartKinds = chartOrder.filter((k) => worlds.some((w) => chartKeyFor(w) === k));
    const chartBox = $("chartFilters");
    if (chartKinds.length > 1) {
      chartBox.hidden = false;
      const chartNames = { land: "Land", survey: "Urban Survey", stars: "Orbital & Star", elevation: "Elevation" };
      chartBox.innerHTML =
        `<button type="button" data-chart="" aria-pressed="true">All charts</button>` +
        chartKinds.map((ch) => `<button type="button" data-chart="${esc(ch)}" aria-pressed="false">${esc(chartNames[ch] || ch)}</button>`).join("");
    }

    const thumbPixelSize = () => {
      const tdpr = clamp(window.devicePixelRatio || 1, 1, 2.5);
      return [Math.round(360 * tdpr), Math.round(200 * tdpr)];
    };
    const [initThumbW, initThumbH] = thumbPixelSize();

    let order = 0;
    for (const [title, items] of shelves) {
      const item = items[0];
      const volumes = items.reduce((n, w) => n + (w._bookCount ?? w.books?.length ?? 0), 0);
      const entries = items.reduce((n, w) => n + (w._entryCount ?? (w.books || []).reduce((m, b) => m + b.routes.length, 0)), 0);
      const regions = items.reduce((n, w) => n + (w._regionCount ?? Object.keys(w.places?.regions || {}).length), 0);
      const seriesList = items.flatMap((w) => {
        const names = w._series ?? (w.books?.length ? [...new Set(w.books.map((b) => b.series))] : []);
        return names.map((series) => ({ item: w, series }));
      });
      const badge = volumes ? count(volumes, "volume") : count(items.length, "map");
      const meta = [regions ? count(regions, "region") : "", entries ? count(entries, "entry", "entries") : ""]
        .filter(Boolean)
        .join(" · ");
      const chart = chartKeyFor(item);
      const cLabel = chartLabelFor(item);
      const compactStat = volumes ? `${volumes} vol` + (entries ? ` · ${number(entries)}` : "") : count(items.length, "map");

      const card = document.createElement("button");
      card.className = "folio";
      card.dataset.category = item.category;
      card.dataset.chart = chart;
      card.innerHTML = `<div class="cover"><canvas width="${initThumbW}" height="${initThumbH}"></canvas><span class="book-count">${esc(badge)}</span></div>
        <div class="folio-details">
          <div class="folio-main">
            <strong>${esc(title)}</strong>
            <small>${esc(item.author)}</small>
            ${meta ? `<span class="folio-stats">${esc(meta)}</span>` : ""}
          </div>
          <div class="folio-meta-pills">
            <span class="folio-chart-pill ${esc(chart)}">${esc(cLabel)}</span>
            <span class="folio-stat-pill">${esc(compactStat)}</span>
          </div>
          <span class="go" aria-hidden="true">→</span>
        </div>`;

      const rec = {
        order: order++,
        title,
        author: item.author || "",
        category: item.category,
        chart,
        chartLabel: cLabel,
        item,
        items,
        volumes,
        entries,
        regions,
        seriesList,
        searchBlob: fold([title, item.author, item.name, item.category, cLabel, ...seriesList.map((s) => s.series)].join(" ")),
        el: card,
      };
      card.onclick = () => openShelf(item);
      const queueSpot = () => {
        if (catalogMode !== "index" || spotlightShelf === rec) return;
        pendingSpotlight = rec;
        if (!spotlightRaf) {
          spotlightRaf = requestAnimationFrame(() => {
            spotlightRaf = 0;
            if (pendingSpotlight && !$("library").hidden) renderSpotlight(pendingSpotlight);
            pendingSpotlight = null;
          });
        }
      };
      card.onpointerenter = queueSpot;
      card.onfocus = queueSpot;
      shelfRecords.push(rec);

      const cv = card.querySelector("canvas");
      rec.thumbCanvas = cv;
      rec.thumbDone = false;
    }

    // Defer offscreen thumbnail rasterization via IntersectionObserver + idle queue, paused when in reader!
    const thumbQueue = [];
    let thumbScheduled = false;
    const renderOneThumb = (rec) => {
      const [tw, th] = thumbPixelSize();
      if (rec.thumbDone && rec.thumbW === tw) return;
      rec.thumbDone = true;
      rec.thumbW = tw;
      const cv = rec.thumbCanvas;
      if (cv.width !== tw || cv.height !== th) {
        cv.width = tw;
        cv.height = th;
      }
      const item = rec.item;
      if (item._thumbUrl) {
        const img = new Image();
        img.onload = () => {
          const tctx = cv.getContext("2d");
          tctx.imageSmoothingEnabled = true;
          tctx.imageSmoothingQuality = "high";
          tctx.drawImage(img, 0, 0, cv.width, cv.height);
        };
        img.src = item._thumbUrl;
      } else {
        const firstStyle = Object.keys(map.stylesFor(item))[0];
        renderer.renderThumbnail(cv, { ...item, assets: shared }, firstStyle, null, tw, th, item.preview);
      }
    };
    const pumpThumbs = (deadline) => {
      thumbScheduled = false;
      if ($("library").hidden) return;
      const t0 = performance.now();
      while (thumbQueue.length) {
        if ($("library").hidden) return;
        const rec = thumbQueue.shift();
        renderOneThumb(rec);
        const spent = performance.now() - t0;
        const left = deadline && typeof deadline.timeRemaining === "function" ? deadline.timeRemaining() : 12 - spent;
        if (left < 4 || spent > 14) break;
      }
      if (thumbQueue.length && !$("library").hidden) scheduleThumbPump();
    };
    const scheduleThumbPump = () => {
      if (thumbScheduled || !thumbQueue.length || $("library").hidden) return;
      thumbScheduled = true;
      if (typeof requestIdleCallback === "function") requestIdleCallback(pumpThumbs, { timeout: 250 });
      else setTimeout(() => pumpThumbs(null), 16);
    };
    resumeThumbPump = () => {
      const [tw] = thumbPixelSize();
      for (const rec of shelfRecords) {
        if (rec.thumbDone && rec.thumbW < tw) {
          rec.thumbDone = false;
          enqueueThumb(rec, false);
        }
      }
      scheduleThumbPump();
    };
    const enqueueThumb = (rec, front = false) => {
      if (rec.thumbDone || thumbQueue.includes(rec)) return;
      if (front) thumbQueue.unshift(rec);
      else thumbQueue.push(rec);
      scheduleThumbPump();
    };
    if (typeof IntersectionObserver !== "undefined") {
      const thumbIO = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const rec = shelfRecords.find((r) => r.el === entry.target);
            if (rec) {
              enqueueThumb(rec, false);
              thumbIO.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "160px" },
      );
      for (const rec of shelfRecords) thumbIO.observe(rec.el);
    } else {
      for (const rec of shelfRecords) enqueueThumb(rec, false);
    }

    if (shelves.size < 2) {
      $("catalogFilter").closest(".catalog-filter-wrap").hidden = true;
      $("catalogSort").hidden = true;
      $("viewMode").hidden = true;
    }

    applyCatalogView();
  }

  $("categories").onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    for (const b of $("categories").children) b.setAttribute("aria-pressed", b === button);
    activeCat = button === $("categories").firstElementChild ? "" : button.textContent;
    applyCatalogView();
  };
  $("chartFilters").onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    for (const b of $("chartFilters").children) b.setAttribute("aria-pressed", b === button);
    activeChart = button.dataset.chart || "";
    applyCatalogView();
  };
  $("catalogFilter").oninput = () => {
    catalogQuery = $("catalogFilter").value;
    applyCatalogView();
  };
  $("catalogSort").onchange = () => {
    catalogSort = $("catalogSort").value;
    applyCatalogView();
  };
  $("viewMode").onclick = (e) => {
    const btn = e.target.closest("button[data-mode]");
    if (!btn) return;
    catalogMode = btn.dataset.mode;
    for (const b of $("viewMode").children) b.setAttribute("aria-pressed", b === btn);
    applyCatalogView();
  };
  $("spotStyles").onclick = (e) => {
    const btn = e.target.closest("button[data-spot-style]");
    if (!btn || !spotlightShelf) return;
    renderSpotlight(spotlightShelf, btn.dataset.spotStyle);
  };
  $("spotSeries").onclick = (e) => {
    const btn = e.target.closest("button[data-spot-id]");
    if (!btn || !spotlightShelf) return;
    const sub = spotlightShelf.items.find((w) => w.id === btn.dataset.spotId) || spotlightShelf.item;
    openShelf(sub, btn.dataset.spotSeries || null);
  };
  $("spotOpen").onclick = () => {
    if (spotlightShelf) openShelf(spotlightShelf.item);
  };
  $("back").onclick = library;
  $("regionsBtn").onclick = (e) => {
    e.stopPropagation();
    const willOpen = $("regionsMenu").hidden;
    togglePopover($("regionsBtn"), $("regionsMenu"));
    if (willOpen) {
      regionQuery = "";
      if ($("regionFilter")) $("regionFilter").value = "";
      renderRegionsMenu();
      $("regionsList").querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
      if (!$("regionFilterWrap").hidden && window.innerWidth > 720) {
        $("regionFilter").focus();
      }
    }
  };
  $("regionsAll").onclick = () => {
    setRegion("", { fitView: true, close: true });
  };
  $("regionFilter").oninput = () => {
    regionQuery = $("regionFilter").value;
    renderRegionsMenu();
  };
  $("regionFilter").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("regionsList").querySelector(".region-opt")?.click();
    }
  };
  $("regionsList").onclick = (e) => {
    const btn = e.target.closest("[data-region]");
    if (!btn) return;
    setRegion(btn.dataset.region, { fitView: true, close: true });
  };

  // ─────────────────────────── MULTI-BOOK MERGING, ROSTER, GROUPS & FOLLOW ───────────────────────────
  const MAX_ROUTES = 8;

  function formatIndexRanges(indices) {
    if (!indices.length) return "";
    const sorted = [...new Set(indices)].sort((a, b) => a - b);
    const parts = [];
    let start = sorted[0],
      prev = sorted[0];
    for (let i = 1; i <= sorted.length; i++) {
      if (i < sorted.length && sorted[i] === prev + 1) {
        prev = sorted[i];
      } else {
        parts.push(start === prev ? "#" + (start + 1) : "#" + (start + 1) + "–" + (prev + 1));
        if (i < sorted.length) start = prev = sorted[i];
      }
    }
    return parts.join(", ");
  }

  function buildMergedCatalog(booksList) {
    if (!booksList.length) return null;
    const ordered = [...new Set(booksList)].sort((a, b) => {
      const ia = cycles.indexOf(a),
        ib = cycles.indexOf(b);
      return (ia >= 0 ? ia : 999) - (ib >= 0 ? ib : 999);
    });
    const isMulti = ordered.length > 1;
    const title = !isMulti
      ? ordered[0].title
      : ordered.length === cycles.length && activeSeries
        ? `${activeSeries} (${ordered.length} vols)`
        : `${ordered[0].title} + ${ordered.length - 1} more`;

    const byName = new Map();
    for (const b of ordered) {
      const bookIdx = cycles.indexOf(b);
      const bookNum = bookIdx >= 0 ? bookIdx + 1 : 1;
      for (const r of b.routes) {
        if (!byName.has(r.name)) byName.set(r.name, []);
        byName.get(r.name).push({ book: b, bookIdx, bookNum, route: r });
      }
    }

    const mergedRoutes = [];
    for (const [name, apps] of byName) {
      const stops = [];
      const stopBooks = [];
      const segments = [];
      const memberSet = new Set();
      let hasMembers = false;

      for (const { book: b, bookIdx, bookNum, route: r } of apps) {
        if (Array.isArray(r.members)) {
          hasMembers = true;
          for (const m of r.members) memberSet.add(m);
        }
        const stopEntries = [];
        for (let si = 0; si < r.stops.length; si++) {
          const s = r.stops[si];
          if (si === 0 && stops.length > 0 && stops[stops.length - 1] === s) {
            stopEntries.push({ name: s, globalIdx: stops.length - 1, continued: true });
          } else {
            const gIdx = stops.length;
            stops.push(s);
            stopBooks.push(b);
            stopEntries.push({ name: s, globalIdx: gIdx, continued: false });
          }
        }
        segments.push({
          book: b,
          bookIdx,
          bookNum,
          time: r.time || "",
          note: r.note || "",
          refs: r.refs || [],
          sources: b.sources || [],
          limits: b.limits || "",
          members: r.members,
          stopEntries,
        });
      }

      const single = apps.length === 1;
      mergedRoutes.push({
        name,
        stops,
        time: single ? apps[0].route.time || "" : "",
        note: single ? apps[0].route.note || "" : "",
        refs: single ? apps[0].route.refs || [] : [],
        ...(hasMembers ? { members: [...memberSet] } : {}),
        _books: apps.map((a) => a.book),
        _bookNums: apps.map((a) => a.bookNum),
        _segments: segments,
        _stopBooks: stopBooks,
        _isMultiBook: apps.length > 1,
      });
    }

    return {
      title,
      books: ordered,
      isMulti,
      routes: mergedRoutes,
    };
  }

  function renderBooks() {
    const booksEl = $("books");
    const prevScroll = booksEl.scrollTop;
    const selSet = new Set(selectedBooks);
    const total = cycles.length;
    const selCount = selectedBooks.length;

    const countEl = $("bookCount");
    countEl.classList.toggle("active", selCount > 0);
    if (!total) countEl.textContent = "";
    else if (!selCount) countEl.textContent = count(total, "vol", "vols");
    else if (total === 1) countEl.textContent = "Active";
    else countEl.textContent = `${selCount} of ${total}`;

    $("booksAll").hidden = total < 2 || selCount === total;
    $("clear").hidden = selCount === 0;
    const canCollapse = total > 4 && selCount > 0;
    if (!canCollapse) booksCollapsed = false;
    $("booksCollapse").hidden = !canCollapse;
    $("booksCollapse").textContent = booksCollapsed ? "Edit" : "Hide";
    $("booksCollapse").setAttribute("aria-expanded", String(!booksCollapsed));

    $("booksPanel").hidden = booksCollapsed;
    const sumEl = $("booksSummary");
    sumEl.hidden = !booksCollapsed;
    if (booksCollapsed) {
      const shown = selectedBooks.slice(0, 5);
      const extra = selectedBooks.length - shown.length;
      sumEl.innerHTML =
        shown
          .map((b) => {
            const bi = cycles.indexOf(b);
            return `<span class="vol-chip"><b>${bi + 1}</b><span>${esc(b.title)}</span><button type="button" data-vol-remove="${bi}" aria-label="Remove ${esc(b.title)}" title="Remove ${esc(b.title)}"><svg><use href="#cross"/></svg></button></span>`;
          })
          .join("") + (extra > 0 ? `<span class="vol-chip"><span>+${extra} more</span></span>` : "");
    } else {
      sumEl.innerHTML = "";
    }

    $("bookFilterWrap").hidden = total <= 8;
    const q = fold(bookQuery);
    const padNum = total >= 10;
    const rows = [];
    for (let i = 0; i < total; i++) {
      const b = cycles[i];
      if (q && !fold(b.title).includes(q) && !String(i + 1).includes(q)) continue;
      const isSel = selSet.has(b);
      const numStr = padNum ? String(i + 1).padStart(2, "0") : String(i + 1);
      const checkBtn =
        total > 1
          ? `<button type="button" class="vol-check" role="checkbox" aria-checked="${isSel}" data-book-toggle="${i}" aria-label="${isSel ? "Remove" : "Combine"} ${esc(b.title)}" title="${isSel ? "Uncheck volume" : "Add volume to multi-book selection"}"><span class="vol-box" aria-hidden="true"><svg><use href="#check"/></svg></span></button>`
          : "";
      rows.push(`<div class="vol-row${isSel ? " selected" : ""}${total === 1 ? " solo" : ""}" data-book-idx="${i}">
        ${checkBtn}
        <button type="button" class="vol-pick" data-book-pick="${i}" aria-pressed="${isSel}" title="${esc(b.title)}">
          <span class="vol-num">${numStr}</span>
          <span class="vol-title">${esc(b.title)}</span>
          <span class="vol-routes">${b.routes.length}</span>
        </button>
      </div>`);
    }
    booksEl.innerHTML = rows.join("") || '<div class="roster-empty">No matching volumes.</div>';
    booksEl.scrollTop = prevScroll;

    const hint = $("volHint");
    if (total <= 1) {
      hint.hidden = true;
    } else if (selCount >= 2) {
      const ranges = formatIndexRanges(selectedBooks.map((b) => cycles.indexOf(b)));
      hint.hidden = false;
      hint.className = "vol-hint multi";
      hint.textContent = `Combining ${selCount} volumes (${ranges}) chronologically`;
    } else {
      hint.hidden = false;
      hint.className = "vol-hint";
      hint.textContent = "Click title to browse solo · check boxes to combine";
    }
  }

  function assignColors() {
    if (!data || !style) return;
    const c = data.styles[style];
    routes.forEach((r, i) => {
      r.color = trips.color(i, c);
    });
  }

  function renderRoster() {
    if (!mergedCatalog) return;
    const q = fold(rosterQuery);
    const filtered = mergedCatalog.routes
      .filter((r) => {
        if (kind === "people" && r.members) return false;
        if (kind === "groups" && !r.members) return false;
        if (q && !fold(r.name).includes(q)) return false;
        return true;
      })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

    $("rosterCount").textContent = filtered.length + " of " + mergedCatalog.routes.length;
    const activeNames = new Set(routes.map((r) => r.name));
    $("roster").innerHTML =
      filtered
        .map((r) => {
          const isAdded = activeNames.has(r.name);
          const isGroup = Array.isArray(r.members);
          const meta = r.stops.length === 1 ? "1 pin" : r.stops.length + " stops";
          const volBadge = mergedCatalog.isMulti
            ? r._books.length > 1
              ? `<span class="roster-vols">${r._books.length} vols</span>`
              : `<span class="roster-bk">Bk ${r._bookNums[0]}</span>`
            : "";
          return `<div class="roster-item${isAdded ? " selected" : ""}">
            <button type="button" class="roster-pick" data-pick="${esc(r.name)}" title="Show ${esc(r.name)}">
              <strong>${esc(r.name)}</strong>
              ${isGroup ? `<span class="roster-badge">${r.members.length ? r.members.length + " grp" : "group"}</span>` : ""}
              ${volBadge}
              <small>${meta}</small>
            </button>
            <button type="button" class="roster-add${isAdded ? " added" : ""}" data-toggle="${esc(r.name)}" title="${isAdded ? "Remove from overlay" : "Overlay on map (up to 8)"}">${isAdded ? "✓" : "+"}</button>
          </div>`;
        })
        .join("") || '<div class="roster-empty">No matching travelers or groups.</div>';
  }

  function renderActiveTray() {
    const has = routes.length > 0;
    $("activeTray").hidden = !has;
    $("activeCount").textContent = has ? `${routes.length}/${MAX_ROUTES}` : "";
    if (!has) return;
    const c = data.styles[style];
    $("routeChips").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        const canExpand = Array.isArray(r.members) && r.members.length > 0;
        const isExp = expandedGroup === r.name;
        return `<div class="route-chip${i === activeRoute ? " active" : ""}${r.hidden ? " muted" : ""}" style="--route:${esc(col)}">
          <span class="chip-swatch"></span>
          <button type="button" class="chip-name" data-focus-route="${i}" title="Make active route">${esc(r.name)}</button>
          ${r.isTrunk ? '<span class="chip-tag">trunk</span>' : ""}
          ${canExpand ? `<button type="button" class="chip-act${isExp ? " expanded" : ""}" data-expand="${esc(r.name)}" title="${isExp ? "Collapse group members" : "Expand group into member branches"}"><svg><use href="#branch"/></svg></button>` : ""}
          <button type="button" class="chip-act" data-mute="${i}" title="${r.hidden ? "Show route" : "Hide route"}"><svg><use href="#eye"/></svg></button>
          <button type="button" class="chip-act" data-remove="${i}" title="Remove route"><svg><use href="#cross"/></svg></button>
        </div>`;
      })
      .join("");
  }

  function expandGroup(groupName) {
    if (!mergedCatalog) return;
    if (expandedGroup === groupName) {
      // Collapse back to the group trunk only
      expandedGroup = null;
      const trunk = mergedCatalog.routes.find((r) => r.name === groupName);
      routes = trunk ? [{ ...trunk }] : [];
      refresh();
      return;
    }
    const grp = mergedCatalog.routes.find((r) => r.name === groupName);
    if (!grp?.members?.length) return;
    expandedGroup = groupName;
    const memberRoutes = grp.members
      .map((m) => mergedCatalog.routes.find((r) => r.name === m))
      .filter(Boolean)
      .slice(0, MAX_ROUTES - 1)
      .map((m) => ({ ...m, isBranch: true, parentGroup: groupName }));
    routes = [{ ...grp, isTrunk: true }, ...memberRoutes];
    syncAll = true;
    refresh();
  }

  function setBooks(nextList) {
    stopPlayback();
    const keepNames = routes.length ? routes.map((r) => r.name) : previousName ? [previousName] : [];
    const prevActiveName = routes[activeRoute]?.name || "";
    expandedGroup = null;
    selectedBooks = [...new Set((nextList || []).filter(Boolean))].sort((a, b) => cycles.indexOf(a) - cycles.indexOf(b));
    mergedCatalog = buildMergedCatalog(selectedBooks);

    if (mergedCatalog) {
      const hasGroups = mergedCatalog.routes.some((r) => r.members);
      const hasPeople = mergedCatalog.routes.some((r) => !r.members);
      if ((kind === "groups" && !hasGroups) || (kind === "people" && !hasPeople)) kind = "all";
      if (!keepNames.length) {
        rosterQuery = "";
        if ($("rosterFilter")) $("rosterFilter").value = "";
      }
      const lookup = (name) => mergedCatalog.routes.find((r) => r.name === name);
      const kept = [...new Set(keepNames)].map(lookup).filter(Boolean).slice(0, MAX_ROUTES);
      routes = (kept.length ? kept : [mergedCatalog.routes[0]]).map((r) => ({ ...r }));
      const nextActiveIdx = routes.findIndex((r) => r.name === prevActiveName);
      activeRoute = nextActiveIdx >= 0 ? nextActiveIdx : 0;
    } else {
      kind = "all";
      rosterQuery = "";
      if ($("rosterFilter")) $("rosterFilter").value = "";
      routes = [];
      activeRoute = 0;
    }

    $("picker").hidden = $("record").hidden = !mergedCatalog;
    $("warning").hidden = !!mergedCatalog;
    $("limits").innerHTML = selectedBooks
      .filter((b) => b.limits)
      .map((b) => "<h4>" + esc(b.title) + "</h4><p>" + esc(b.limits) + "</p>")
      .join("");
    if (mergedCatalog) {
      $("types").hidden = !mergedCatalog.routes.some((r) => r.members) || !mergedCatalog.routes.some((r) => !r.members);
    }
    renderBooks();
    refresh();
  }

  const setBook = (next) => setBooks(next ? [next] : []);

  function renderFollow() {
    const primary = routes[activeRoute] || routes[0];
    if (!primary || !data) {
      $("follow").hidden = true;
      return;
    }
    // Cross-map & cross-series Follow: scan ALL maps & books in the active shelf!
    const allMatches = [];
    const mapsToScan = shelfItems.length ? shelfItems : [data];
    for (const w of mapsToScan) {
      (w.books || []).forEach((b, bIdx) => {
        if (b.routes.some((r) => r.name === primary.name)) {
          allMatches.push({ mapItem: w, book: b, bookIdx: bIdx });
        }
      });
    }
    $("follow").hidden = allMatches.length < 2;
    if (allMatches.length < 2) {
      $("follow").innerHTML = "";
      return;
    }
    const groups = new Map();
    const multiMap = new Set(allMatches.map((m) => m.mapItem.id)).size > 1;
    const multiSeries = new Set(allMatches.map((m) => m.book.series)).size > 1;
    for (const m of allMatches) {
      const heading = multiMap
        ? shortMapLabel(m.mapItem) + (multiSeries && new Set(m.mapItem.books.map((b) => b.series)).size > 1 ? " · " + m.book.series : "")
        : m.book.series;
      if (!groups.has(heading)) groups.set(heading, []);
      groups.get(heading).push(m);
    }
    const showHeads = groups.size > 1;
    const selSet = new Set(selectedBooks);
    let body = "";
    for (const [heading, list] of groups) {
      if (showHeads) body += `<div class="follow-series">${esc(heading)}</div>`;
      body += list
        .map(
          (m) =>
            `<button type="button" data-map-id="${esc(m.mapItem.id)}" data-book-idx="${m.bookIdx}" aria-pressed="${m.mapItem.id === data.id && selSet.has(m.book)}">${esc(m.book.title)}</button>`,
        )
        .join("");
    }
    $("follow").innerHTML = `<details><summary>Follow ${esc(primary.name)} across ${allMatches.length} appearances</summary>${body}</details>`;
  }

  function refresh() {
    stopPlayback();
    current = -1;
    if (activeRoute >= routes.length) activeRoute = 0;
    lastJourneyKey = "";
    if (routes[0]) previousName = routes[0].name;
    assignColors();
    for (const b of $("types").children) b.setAttribute("aria-pressed", b.dataset.kind === kind);
    activeRegion = "";
    syncRegionsButton();
    renderRegionsMenu();
    renderRoster();
    renderActiveTray();
    renderFollow();
    renderNotes();
    renderDisplayMenu();
    progress();
    frame = routes.length ? trips.bounds(data, routes) : world;
    fit(frame, true);
    forceCommit = true;
  }

  function renderNotes() {
    if (!data || !style) return;
    const c = data.styles[style];
    const names = trips.keys(routes);
    const multi = routes.length > 1;
    const catalogRoutes = mergedCatalog?.routes || [];

    $("legend").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        return `<button type="button" class="legend-item${i === activeRoute ? " active" : ""}" data-legend="${i}" style="--route:${esc(col)}">${esc(r.name)}</button>`;
      })
      .join("");

    const renderStopBtn = (routeIdx, stopName, globalIdx, continued = false) => {
      const approx = trips.estimated(data, stopName);
      const badgeText = multi ? trips.letter(names.indexOf(stopName)) : String(globalIdx + 1);
      const isSel = activeRoute === routeIdx && current === globalIdx && !continued;
      return `<button type="button" data-route="${routeIdx}" data-index="${globalIdx}"${continued ? ' data-cont="1"' : ""} class="${isSel ? "selected" : ""}">
        <b class="${approx ? "approx" : ""}">${badgeText}</b><span>${esc(stopName)}</span>${continued ? '<em class="cont-tag">cont.</em>' : ""}${approx ? "<small>est.</small>" : ""}</button>`;
    };

    $("record").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        const isGroup = Array.isArray(r.members);
        const membersHtml = r.members?.length
          ? `<div class="members">${r.members.map((n) => (catalogRoutes.some((t) => t.name === n) ? `<button type="button" data-member="${esc(n)}" title="Overlay ${esc(n)}">${esc(n)}</button>` : esc(n))).join("")}</div>`
          : "";
        const segs = r._segments || [];

        if (segs.length > 1) {
          const segHtml = segs
            .map((seg) => {
              const segStops = seg.stopEntries
                .map((st) => renderStopBtn(i, st.name, st.globalIdx, st.continued))
                .join("");
              const refs = (seg.refs || []).map((idx) => (seg.sources[idx] ? link(seg.sources[idx], idx) : "")).join("");
              const limits = seg.limits ? `<p>${esc(seg.limits)}</p>` : "";
              return `<div class="book-seg">
                <div class="book-seg-head">
                  <span class="book-seg-num">${seg.bookNum}</span>
                  <h4>${esc(seg.book.title)}</h4>
                  ${seg.time ? `<span class="book-seg-time">${esc(seg.time)}</span>` : ""}
                </div>
                ${seg.note ? `<p>${esc(seg.note)}</p>` : ""}
                <div class="stops">${segStops}</div>
                ${limits || refs ? `<details><summary>Sources &amp; coverage</summary>${limits}${refs}</details>` : ""}
              </div>`;
            })
            .join("");

          return `<article class="entry" style="--route:${esc(col)}">
            <div class="entry-head">
              <span class="line"></span>
              <h3>${esc(r.name)}</h3>
              ${isGroup && !r.members.length ? '<span class="roster-badge">group</span>' : ""}
              <span class="entry-vols">${segs.length} vols</span>
            </div>
            ${membersHtml}
            <p class="muted-meta">${r.stops.length > 1 ? r.stops.length + " stops · " + (r.stops.length - 1) + " legs" : "One documented location"} across ${segs.length} volumes</p>
            ${segHtml}
          </article>`;
        }

        const seg = segs[0];
        const stops = r.stops.map((s, j) => renderStopBtn(i, s, j, false)).join("");
        const sources = seg?.sources || [];
        const refs = (seg?.refs || r.refs || []).map((idx) => (sources[idx] ? link(sources[idx], idx) : "")).join("");
        const limits = seg?.limits ? `<p>${esc(seg.limits)}</p>` : "";
        const singleBookTag =
          mergedCatalog?.isMulti && seg
            ? `<div class="entry-book-tag"><span>Bk ${seg.bookNum} · ${esc(seg.book.title)}</span></div>`
            : "";

        return `<article class="entry" style="--route:${esc(col)}">
          <div class="entry-head"><span class="line"></span><h3>${esc(r.name)}</h3>${isGroup && !r.members.length ? '<span class="roster-badge">group</span>' : ""}</div>
          ${singleBookTag}
          ${membersHtml}
          ${r.time ? `<p class="time-note">${esc(r.time)}</p>` : ""}
          ${r.note ? `<p>${esc(r.note)}</p>` : ""}
          <p class="muted-meta">${r.stops.length > 1 ? r.stops.length + " stops · " + (r.stops.length - 1) + " legs" : "One documented location"}</p>
          <div class="stops">${stops}</div>
          ${limits || refs ? `<details><summary>Sources &amp; coverage</summary>${limits}${refs}</details>` : ""}
        </article>`;
      })
      .join("");
  }

  function progress() {
    const route = routes[activeRoute];
    const hasRoutes = routes.length > 0;
    const multiStop = route && route.stops.length > 1;
    $("dock").hidden = !hasRoutes;
    $("progress").hidden = !multiStop;
    $("syncAll").hidden = routes.length < 2;
    $("syncAll").setAttribute("aria-pressed", String(syncAll));
    $("followCam").setAttribute("aria-pressed", String(followCam));
    $("whole").setAttribute("aria-pressed", String(current < 0));
    if (!route) return;
    $("step").max = route.stops.length;
    $("step").value = current < 0 ? route.stops.length : current + 1;
    $("currentStop").textContent =
      current < 0
        ? (routes.length > 1 ? route.name + " · " : "") + "All " + route.stops.length + " stops"
        : (routes.length > 1 ? route.name + " · " : "") + "Stop " + (current + 1) + " of " + route.stops.length;
    if (current < 0) {
      $("place").textContent = route._isMultiBook ? `${route._books.length} volumes · Full route` : "Full route";
    } else {
      const stopBook = mergedCatalog?.isMulti ? route._stopBooks?.[current] : null;
      if (stopBook) {
        $("place").innerHTML = `${esc(route.stops[current])} <span class="place-book">· ${esc(stopBook.title)}</span>`;
      } else {
        $("place").textContent = route.stops[current];
      }
    }
    for (const el of $("record").querySelectorAll(".selected")) el.classList.remove("selected");
    const targetBtn =
      $("record").querySelector(`[data-route="${activeRoute}"][data-index="${current}"]:not([data-cont])`) ||
      $("record").querySelector(`[data-route="${activeRoute}"][data-index="${current}"]`);
    targetBtn?.classList.add("selected");
  }

  function clampBoxToWorldAndPanel(box, pt) {
    let minX = 0, minY = 0, maxX = world[2], maxY = world[3];
    const cells = panelCells(data.geography.panels);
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

  function showStop(index, panCamera = followCam) {
    const route = routes[activeRoute];
    if (!route) return;
    if (index < 0 || index >= route.stops.length) {
      current = -1;
      if (panCamera) fit(frame, true);
      else schedule(true);
    } else {
      current = index;
      if (panCamera) {
        const pt = trips.position(data, route.stops[index]);
        if (index === 0) {
          fit(clampBoxToWorldAndPanel([pt[0] - 95, pt[1] - 64, 190, 128], pt), true);
        } else {
          const seg = { ...route, stops: route.stops.slice(index - 1, index + 1) };
          fit(clampBoxToWorldAndPanel(trips.bounds(data, [seg]), pt), true);
        }
      } else {
        schedule(true);
      }
    }
    forceCommit = true;
    progress();
  }

  // Event wiring for drawer, volumes, roster, chips, follow, playback
  $("drawerClose").onclick = () => {
    drawer.classList.add("collapsed");
    $("drawerToggle").hidden = false;
    fit(focused, true);
  };
  $("drawerToggle").onclick = () => {
    drawer.classList.remove("collapsed");
    $("drawerToggle").hidden = true;
    fit(focused, true);
  };
  $("books").onclick = (e) => {
    const tog = e.target.closest("[data-book-toggle]");
    if (tog) {
      const idx = +tog.dataset.bookToggle;
      const target = cycles[idx];
      if (!target) return;
      lastPickedBookIdx = idx;
      const next = selectedBooks.includes(target)
        ? selectedBooks.filter((b) => b !== target)
        : [...selectedBooks, target];
      setBooks(next);
      return;
    }
    const pick = e.target.closest("[data-book-pick]");
    if (pick) {
      const idx = +pick.dataset.bookPick;
      const target = cycles[idx];
      if (!target) return;
      if (e.shiftKey && lastPickedBookIdx >= 0 && cycles.length > 1) {
        const lo = Math.min(lastPickedBookIdx, idx),
          hi = Math.max(lastPickedBookIdx, idx);
        const range = cycles.slice(lo, hi + 1);
        setBooks([...selectedBooks, ...range]);
      } else if ((e.metaKey || e.ctrlKey) && cycles.length > 1) {
        const next = selectedBooks.includes(target)
          ? selectedBooks.filter((b) => b !== target)
          : [...selectedBooks, target];
        setBooks(next);
      } else if (selectedBooks.length === 1 && selectedBooks[0] === target) {
        setBooks([]);
      } else {
        setBooks([target]);
      }
      lastPickedBookIdx = idx;
    }
  };
  $("booksAll").onclick = () => setBooks([...cycles]);
  $("clear").onclick = () => {
    booksCollapsed = false;
    setBooks([]);
  };
  $("booksCollapse").onclick = () => {
    booksCollapsed = !booksCollapsed;
    renderBooks();
  };
  $("booksSummary").onclick = (e) => {
    const rem = e.target.closest("[data-vol-remove]");
    if (rem) {
      const target = cycles[+rem.dataset.volRemove];
      setBooks(selectedBooks.filter((b) => b !== target));
      return;
    }
    booksCollapsed = false;
    renderBooks();
  };
  $("bookFilter").oninput = () => {
    bookQuery = $("bookFilter").value;
    renderBooks();
  };
  $("clearRoutes").onclick = () => {
    routes = [];
    expandedGroup = null;
    refresh();
  };
  $("types").onclick = (e) => {
    if (!e.target.dataset.kind) return;
    kind = e.target.dataset.kind;
    for (const b of $("types").children) b.setAttribute("aria-pressed", b.dataset.kind === kind);
    renderRoster();
  };
  $("rosterFilter").oninput = () => {
    rosterQuery = $("rosterFilter").value;
    renderRoster();
  };
  $("roster").onclick = (e) => {
    if (!mergedCatalog) return;
    const pick = e.target.closest("[data-pick]")?.dataset.pick;
    if (pick) {
      const next = mergedCatalog.routes.find((r) => r.name === pick);
      if (!next) return;
      expandedGroup = null;
      if (e.shiftKey && routes.length < MAX_ROUTES && !routes.some((r) => r.name === pick)) {
        routes.push({ ...next });
        activeRoute = routes.length - 1;
      } else {
        routes = [{ ...next }];
        activeRoute = 0;
      }
      refresh();
      return;
    }
    const tog = e.target.closest("[data-toggle]")?.dataset.toggle;
    if (tog) {
      const idx = routes.findIndex((r) => r.name === tog);
      if (idx >= 0) {
        routes.splice(idx, 1);
        if (expandedGroup === tog) expandedGroup = null;
      } else if (routes.length < MAX_ROUTES) {
        const next = mergedCatalog.routes.find((r) => r.name === tog);
        if (next) {
          routes.push({ ...next });
          activeRoute = routes.length - 1;
        }
      }
      refresh();
    }
  };

  $("routeChips").onclick = (e) => {
    const exp = e.target.closest("[data-expand]")?.dataset.expand;
    if (exp) return expandGroup(exp);
    const mute = e.target.closest("[data-mute]")?.dataset.mute;
    if (mute !== undefined) {
      routes[+mute].hidden = !routes[+mute].hidden;
      lastJourneyKey = "";
      renderActiveTray();
      schedule(true);
      return;
    }
    const rem = e.target.closest("[data-remove]")?.dataset.remove;
    if (rem !== undefined) {
      const removed = routes.splice(+rem, 1)[0];
      if (removed?.name === expandedGroup) expandedGroup = null;
      refresh();
      return;
    }
    const foc = e.target.closest("[data-focus-route]")?.dataset.focusRoute;
    if (foc !== undefined) {
      activeRoute = +foc;
      current = -1;
      renderActiveTray();
      renderFollow();
      renderNotes();
      progress();
      schedule(true);
    }
  };

  $("follow").onclick = (e) => {
    const btn = e.target.closest("button[data-book-idx]");
    if (!btn) return;
    const mapId = btn.dataset.mapId;
    const idx = +btn.dataset.bookIdx;
    const targetMap = (shelfItems.length ? shelfItems : [data]).find((w) => w.id === mapId) || data;
    const targetBook = targetMap?.books?.[idx];
    if (!targetBook) return;
    const primaryName = (routes[activeRoute] || routes[0])?.name || "";
    previousName = primaryName;
    if (targetMap.id !== data.id) {
      selectMap(targetMap, targetBook.series, targetBook.title);
    } else if (!cycles.includes(targetBook)) {
      selectSeries(targetBook.series, targetBook.title);
    } else if (e.shiftKey || e.metaKey || e.ctrlKey) {
      const next = selectedBooks.includes(targetBook)
        ? selectedBooks.filter((b) => b !== targetBook)
        : [...selectedBooks, targetBook];
      setBooks(next);
    } else {
      setBook(targetBook);
    }
    $("follow").querySelector("details")?.setAttribute("open", "");
  };

  $("record").onclick = (e) => {
    const member = e.target.closest("[data-member]")?.dataset.member;
    if (member && mergedCatalog) {
      const next = mergedCatalog.routes.find((r) => r.name === member);
      if (!next) return;
      const existing = routes.findIndex((r) => r.name === member);
      if (existing >= 0) {
        activeRoute = existing;
      } else if (routes.length < MAX_ROUTES) {
        routes.push({ ...next, isBranch: true });
        activeRoute = routes.length - 1;
      } else {
        routes[0] = { ...next };
        activeRoute = 0;
      }
      refresh();
      return;
    }
    const btn = e.target.closest("[data-index]");
    if (!btn) return;
    activeRoute = +btn.dataset.route;
    showStop(+btn.dataset.index, true);
  };

  $("legend").onclick = (e) => {
    const item = e.target.closest("[data-legend]");
    if (!item) return;
    activeRoute = +item.dataset.legend;
    renderActiveTray();
    renderFollow();
    renderNotes();
    progress();
    schedule(true);
  };
  $("legend").onpointerover = (e) => {
    const item = e.target.closest("[data-legend]");
    const nextIdx = item ? +item.dataset.legend : -1;
    if (nextIdx !== hoveredRouteIdx) {
      hoveredRouteIdx = nextIdx;
      drawHover();
    }
  };
  $("legend").onpointerleave = () => {
    if (hoveredRouteIdx !== -1) {
      hoveredRouteIdx = -1;
      drawHover();
    }
  };

  // Playback dock controls (60fps scrub — never triggers layout reflow!)
  $("step").oninput = () => {
    stopPlayback();
    showStop(+$("step").value - 1, false);
  };
  $("step").onchange = () => {
    if (followCam && current >= 0) showStop(current, true);
  };
  $("next").onclick = () => {
    stopPlayback();
    showStop(current + 1);
  };
  $("prev").onclick = () => {
    stopPlayback();
    showStop(current < 0 ? routes[activeRoute].stops.length - 1 : current - 1);
  };
  $("whole").onclick = () => {
    stopPlayback();
    activeRegion = "";
    syncRegionsButton();
    renderRegionsMenu();
    frame = trips.bounds(data, routes);
    showStop(-1, true);
  };
  $("syncAll").onclick = () => {
    syncAll = !syncAll;
    lastJourneyKey = "";
    progress();
    schedule(true);
  };
  $("followCam").onclick = () => {
    followCam = !followCam;
    progress();
  };
  $("playBtn").onclick = () => {
    if (playTimer) return stopPlayback();
    const route = routes[activeRoute];
    if (!route || route.stops.length < 2) return;
    if (current < 0 || current >= route.stops.length - 1) showStop(0);
    $("playBtn").innerHTML = '<svg><use href="#pause"/></svg>';
    $("playBtn").setAttribute("aria-label", "Pause journey");
    playTimer = setInterval(() => {
      const r = routes[activeRoute];
      if (!r || current >= r.stops.length - 1) return stopPlayback();
      showStop(current + 1);
    }, 1150);
  };

  // Chart- & Style-Aware Display Configurator (#layersMenu)
  function displaySchemaFor(worldObj, c) {
    if (!worldObj || !c) return [];
    const geo = worldObj.geography || {};
    const places = worldObj.places || {};
    const chart = c.elevation ? "elevation" : c.star ? "stars" : "land";
    const survey = chart === "land" && !!geo.survey;
    const orbital = chart === "stars" && !!(geo.orbits && geo.orbits.length);
    const relief = chart === "land" && !!c.usesRelief;

    const hasSettlements = Object.keys(places.settlements || {}).length > 0;
    const hasTitles = Object.keys(places.titles || {}).length > 0;
    const hasDetails =
      Object.keys(places.details || {}).length > 0 ||
      Object.keys(places.estimates || {}).length > 0 ||
      (worldObj.land?.roads || []).some((r) => r.name) ||
      (geo.lanes || []).some((l) => l.name) ||
      (geo.lines || []).some((l) => l.name);
    const hasNetworks =
      chart === "land"
        ? (worldObj.land?.roads || []).length > 0
        : chart === "stars"
          ? !!c.layers.grid || (geo.lanes || []).length > 0 || (geo.orbits || []).some((o) => o.kind !== "zone")
          : !!c.layers.grid || (geo.lines || []).length > 0;
    const hasBoundaries =
      chart === "land"
        ? (geo.boundaries || []).length > 0
        : chart === "stars"
          ? (geo.orbits || []).some((o) => o.kind === "zone")
          : (geo.strata || []).length > 0;
    const hasOrnaments = !!(c.layers.frame || c.layers.cartouche || c.layers.compass || c.layers.axis || c.layers.ships);
    const hasBooks = (worldObj.books || []).length > 0;

    const typo = [];
    if (hasSettlements) {
      typo.push({
        key: "settlements",
        label:
          chart === "elevation"
            ? "Ringdoms & chambers"
            : orbital
              ? "Planets, moons & stations"
              : chart === "stars"
                ? "Charted systems"
                : survey
                  ? "Landmarks & addresses"
                  : "Strongholds & settlements",
      });
    }
    if (hasTitles) {
      typo.push({
        key: "titles",
        label:
          chart === "elevation"
            ? "Tier & hall titles"
            : orbital
              ? "Zone & sector titles"
              : chart === "stars"
                ? "Sector & arm titles"
                : survey
                  ? "District & sea titles"
                  : "Region & sea titles",
      });
    }
    if (hasDetails) {
      typo.push({
        key: "zoomLandmarks",
        label:
          chart === "elevation"
            ? "Zoom chambers & shafts"
            : orbital
              ? "Moons & local stations"
              : chart === "stars"
                ? "Deep systems & lane names"
                : survey
                  ? "Street names & local sites"
                  : "Zoom sites & road names",
      });
    }

    const carto = [
      {
        key: "terrain",
        label:
          chart === "elevation"
            ? "Hatching, clouds & texture"
            : orbital
              ? "Asteroid belts & starfield"
              : chart === "stars"
                ? "Starfield, nebulae & core"
                : survey
                  ? "City blocks, hatching & texture"
                  : relief
                    ? "Hillshade relief & bathymetry"
                    : "Mountains, forests & texture",
      },
    ];
    if (hasNetworks) {
      carto.push({
        key: "networks",
        label:
          chart === "elevation"
            ? "Arch. linework & drafting grid"
            : orbital
              ? "Orbits & transit lanes"
              : chart === "stars"
                ? "Galactic grid & hyperlanes"
                : survey
                  ? "Streets, avenues, rails & canals"
                  : "Roads & trails",
      });
    }
    if (hasBoundaries) {
      carto.push({
        key: "boundaries",
        label:
          chart === "elevation"
            ? "Elevation strata bands"
            : orbital
              ? "Zone frontiers"
              : chart === "stars"
                ? "Zone rings"
                : survey
                  ? "District boundaries"
                  : "Borders & walls",
      });
    }
    if (hasOrnaments) {
      carto.push({
        key: "ornaments",
        label:
          chart === "elevation"
            ? "Frame, title block & ruler"
            : chart === "stars"
              ? "Frame & chart plaque"
              : survey
                ? "Frame, compass & title block"
                : relief
                  ? "Compass & cartouche"
                  : "Frame, compass & cartouche",
      });
    }

    const sections = [];
    if (typo.length) sections.push({ title: "Typography", items: typo });
    if (carto.length) sections.push({ title: "Cartography", items: carto });
    if (hasBooks) {
      sections.push({
        title: "Journeys",
        hint: routes.length ? "" : "Choose a volume",
        items: [
          {
            key: "routes",
            label:
              chart === "elevation"
                ? "Vertical paths"
                : orbital
                  ? "Orbital arcs"
                  : chart === "stars"
                    ? "Starship arcs"
                    : "Journey paths",
          },
          { key: "chevrons", label: "Direction arrows", subOf: "routes" },
          { key: "badges", label: "Stop badges & leaders", subOf: "routes" },
          { key: "presenceRings", label: "Area & estimate rings", subOf: "routes" },
        ],
      });
    }
    return sections;
  }

  function updateDisplayBadge() {
    if (!data || !style) return;
    const schema = displaySchemaFor(data, data.styles[style]);
    const visibleKeys = schema.flatMap((s) => s.items.map((it) => it.key));
    let offCount = 0;
    for (const k of visibleKeys) {
      if (!displayOpts[k]) offCount++;
    }
    const badge = $("layersBadge");
    if (badge) {
      badge.hidden = offCount === 0;
      badge.textContent = offCount ? `${offCount} off` : "";
    }
    const resetBtn = $("displayReset");
    if (resetBtn) resetBtn.hidden = offCount === 0;

    // Highlight matching preset pill
    const presetEl = $("displayPresets");
    if (presetEl) {
      for (const btn of presetEl.children) {
        const p = DISPLAY_PRESETS.find((x) => x.id === btn.dataset.preset);
        const match = !!p && visibleKeys.every((k) => !!displayOpts[k] === !!p.opts[k]);
        btn.setAttribute("aria-pressed", String(match));
      }
    }
  }

  function renderDisplayMenu() {
    if (!data || !style) return;
    const c = data.styles[style];
    const schema = displaySchemaFor(data, c);
    const presetEl = $("displayPresets");
    if (presetEl && !presetEl.children.length) {
      presetEl.innerHTML = DISPLAY_PRESETS.map(
        (p) => `<button type="button" data-preset="${esc(p.id)}" aria-pressed="false">${esc(p.label)}</button>`,
      ).join("");
    }
    const groupsEl = $("displayGroups");
    if (groupsEl) {
      groupsEl.innerHTML = schema
        .map(
          (sec) => `<div class="display-section">
            <div class="display-sec-head"><h5>${esc(sec.title)}</h5>${sec.hint ? `<small>${esc(sec.hint)}</small>` : ""}</div>
            ${sec.items
              .map((it) => {
                const dimmed = it.subOf && !displayOpts[it.subOf];
                return `<label class="switch-row${dimmed ? " dimmed" : ""}" data-row="${esc(it.key)}">
                  <span class="sw-lbl">${esc(it.label)}</span>
                  <span class="switch-ctl">
                    <input type="checkbox" role="switch" data-disp="${esc(it.key)}" ${displayOpts[it.key] ? "checked" : ""}>
                    <span class="switch-track" aria-hidden="true"></span>
                  </span>
                </label>`;
              })
              .join("")}
          </div>`,
        )
        .join("");
    }
    updateDisplayBadge();
  }

  function applyDisplayChange(changedKeys) {
    let baseChanged = false,
      labelChanged = false,
      routesTurnedOn = false;
    for (const k of changedKeys) {
      if (BASE_DISPLAY_KEYS.has(k)) baseChanged = true;
      if (LABEL_DISPLAY_KEYS.has(k)) labelChanged = true;
      if (k === "routes" && displayOpts.routes && !lastJourneyLayout && routes.length) routesTurnedOn = true;
    }
    if (baseChanged) {
      plateKey = "";
      sharpBox = null;
    }
    if (labelChanged) {
      lastLabelKey = "";
    }
    if (routesTurnedOn) {
      lastJourneyKey = "";
    }
    // Sync sub-row dim state cleanly without full DOM rebuild if already mounted
    for (const key of ["chevrons", "badges", "presenceRings"]) {
      const row = $("displayGroups")?.querySelector(`[data-row="${key}"]`);
      if (row) row.classList.toggle("dimmed", !displayOpts.routes);
    }
    updateDisplayBadge();
    schedule(true);
  }

  function hasOpenPopover() {
    return !$("regionsMenu").hidden || !$("layersMenu").hidden || !$("key").hidden;
  }

  function closePopovers(returnFocus = false) {
    const opener = !$("regionsMenu").hidden
      ? $("regionsBtn")
      : !$("layersMenu").hidden
        ? $("layersBtn")
        : !$("key").hidden
          ? $("keyToggle")
          : null;
    $("regionsMenu").hidden = true;
    $("layersMenu").hidden = true;
    $("key").hidden = true;
    $("regionsBtn").setAttribute("aria-expanded", "false");
    $("layersBtn").setAttribute("aria-expanded", "false");
    $("keyToggle").setAttribute("aria-expanded", "false");
    if (returnFocus && opener) opener.focus();
  }

  function togglePopover(btn, menu) {
    const open = menu.hidden;
    closePopovers(false);
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  }
  $("layersBtn").onclick = (e) => {
    e.stopPropagation();
    togglePopover($("layersBtn"), $("layersMenu"));
  };
  $("keyToggle").onclick = (e) => {
    e.stopPropagation();
    togglePopover($("keyToggle"), $("key"));
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".popover-anchor")) closePopovers(false);
  });
  $("displayPresets").onclick = (e) => {
    const btn = e.target.closest("button[data-preset]");
    if (!btn) return;
    const preset = DISPLAY_PRESETS.find((p) => p.id === btn.dataset.preset);
    if (!preset) return;
    const changed = [];
    for (const [k, v] of Object.entries(preset.opts)) {
      if (displayOpts[k] !== v) {
        displayOpts[k] = v;
        changed.push(k);
        const inp = $("displayGroups")?.querySelector(`input[data-disp="${k}"]`);
        if (inp) inp.checked = v;
      }
    }
    if (changed.length) applyDisplayChange(changed);
    else updateDisplayBadge();
  };
  $("displayReset").onclick = () => {
    $("displayPresets")?.querySelector('[data-preset="full"]')?.click();
  };
  $("displayGroups").onchange = (e) => {
    const inp = e.target.closest("input[data-disp]");
    if (!inp) return;
    const key = inp.dataset.disp;
    displayOpts[key] = inp.checked;
    applyDisplayChange([key]);
  };

  // Anchored stop callout
  function openCallout(badge) {
    const name = badge.name;
    const matchNames = new Set([name, ...(badge.absorbedAreas || [])]);
    const c = data.styles[style];
    const list = routes
      .flatMap((r, i) =>
        r.stops.map((stop, j) => {
          if (!matchNames.has(stop)) return "";
          if (current >= 0 && !syncAll && i === activeRoute && j > current) return "";
          const col = r.color || trips.color(i, c);
          const extra = stop !== name ? ` (${stop})` : "";
          const bkNote = mergedCatalog?.isMulti && r._stopBooks?.[j] ? ` · ${r._stopBooks[j].title}` : "";
          return `<button type="button" data-route="${i}" data-index="${j}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(r.name)} · Stop ${j + 1}${esc(extra)}${esc(bkNote)}</span></button>`;
        }),
      )
      .join("");
    const areaSuffix = badge.absorbedAreas?.length ? " · within " + badge.absorbedAreas.join(", ") : "";
    $("visitName").textContent = name + areaSuffix + (trips.estimated(data, name) ? " · est." : "");
    $("visits").innerHTML = list || "<p class='muted-meta'>No visible visits at current step.</p>";
    const el = $("callout");
    el.hidden = false;
    // Anchor cleanly beside the clicked stop pin, clamped inside viewport!
    const sx = x + badge.x * scale;
    const sy = y + badge.y * scale;
    const left = clamp(sx + 16, drawerInsetLeft() + 12, viewW - 280);
    const top = clamp(sy - 24, 12, viewH - 180);
    el.style.left = left + "px";
    el.style.top = top + "px";
  }
  $("hideVisit").onclick = () => ($("callout").hidden = true);
  $("visits").onclick = (e) => {
    const btn = e.target.closest("[data-route]");
    if (!btn) return;
    activeRoute = +btn.dataset.route;
    showStop(+btn.dataset.index, true);
    $("callout").hidden = true;
    $("record").querySelector(".selected")?.scrollIntoView({ block: "nearest" });
  };

  // ─────────────────────────── POINTER PAN/ZOOM + LIVE HOVER HIT-TESTING ───────────────────────────
  let tap = null;
  const pointers = new Map();
  const dist2 = ([a, b]) => Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  const mid = (ps, k) => (ps[0][k] + ps[ps.length - 1][k]) / 2;
  const localPtr = (e) => ({ x: e.clientX - viewLeft, y: e.clientY - viewTop });

  function updateTooltip(px, py, hit) {
    const tip = $("tooltip");
    if (!hit || pointers.size) {
      tip.hidden = true;
      view.classList.remove("pointer");
      return;
    }
    view.classList.add("pointer");
    if (hit.kind === "stop") {
      const b = hit.badge;
      const visitors = [...new Set(b.visits.map((v) => v.route.name))].join(", ");
      const withinTxt = b.absorbedAreas?.length ? " · in " + b.absorbedAreas.join(", ") : "";
      tip.innerHTML = `<strong>${esc(b.name)}${esc(withinTxt)}${b.approx ? " · est." : ""}</strong><small>${esc(visitors)} (click for stops)</small>`;
    } else if (hit.kind === "leg") {
      const l = hit.leg;
      tip.innerHTML = `<strong>${esc(l.route.name)}</strong><small>${esc(l.from)} → ${esc(l.to)}${l.mode !== "land" ? " · " + l.mode : ""}</small>`;
    } else if (hit.kind === "settlement") {
      const s = hit.settlement;
      const chart = data.geography.chart;
      const majorLbl = chart === "stars" ? "Charted body or system" : chart === "elevation" ? "Major ringdom or hub" : "Major stronghold";
      const minorLbl = chart === "elevation" ? "Chamber / station" : "Settlement / landmark";
      tip.innerHTML = `<strong>${esc(s.name)}</strong><small>${s.fort ? majorLbl : minorLbl}</small>`;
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
      tip.innerHTML = `<strong>${esc(d.name)}</strong><small>${labels[d.kind] || "Detail landmark"}</small>`;
    }
    tip.hidden = false;
    tip.style.left = clamp(px + 14, 10, viewW - 250) + "px";
    tip.style.top = clamp(py - 46, 10, viewH - 64) + "px";
  }

  function runHoverHit() {
    hoverRaf = 0;
    const p = pendingHover;
    pendingHover = null;
    if (!p || !data || main.hidden || pointers.size) return;
    const wx = (p.x - x) / scale, wy = (p.y - y) / scale;
    const hit = renderer.hitTest(wx, wy, scale, lastLabelLayout, lastJourneyLayout, displayOpts);
    const prevKey = hoveredHit ? hoveredHit.kind + (hoveredHit.badge?.name || hoveredHit.settlement?.name || hoveredHit.detail?.name || hoveredHit.leg?.routeIdx) : "";
    const nextKey = hit ? hit.kind + (hit.badge?.name || hit.settlement?.name || hit.detail?.name || hit.leg?.routeIdx) : "";
    hoveredHit = hit;
    updateTooltip(p.x, p.y, hit);
    if (prevKey !== nextKey) drawHover();
  }

  view.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2) return;
    anim = null;
    cancelDeferredRender();
    if (hasOpenPopover()) closePopovers(false);
    $("callout").hidden = true;
    $("tooltip").hidden = true;
    const p = localPtr(e);
    const wx = (p.x - x) / scale, wy = (p.y - y) / scale;
    const hit = !pointers.size ? renderer.hitTest(wx, wy, scale, lastLabelLayout, lastJourneyLayout, displayOpts) : null;
    tap = { ...p, hit };
    view.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, p);
  };

  view.onpointermove = (e) => {
    const p = localPtr(e);
    if (!pointers.has(e.pointerId)) {
      if (!data || main.hidden) return;
      pendingHover = p;
      if (!hoverRaf) hoverRaf = requestAnimationFrame(runHoverHit);
      return;
    }
    cancelDeferredRender();
    if (tap && Math.hypot(tap.x - p.x, tap.y - p.y) > 6) tap = null;
    const before = [...pointers.values()];
    pointers.set(e.pointerId, p);
    const after = [...pointers.values()];
    const u = mid(before, "x"), v = mid(before, "y");
    if (before.length === 2) zoom(dist2(after) / dist2(before), u, v);
    x += mid(after, "x") - u;
    y += mid(after, "y") - v;
    schedule();
  };

  view.onpointerleave = () => {
    pendingHover = null;
    if (hoveredHit) {
      hoveredHit = null;
      $("tooltip").hidden = true;
      view.classList.remove("pointer");
      drawHover();
    }
  };

  view.onpointerup = (e) => {
    if (tap && pointers.has(e.pointerId)) {
      if (tap.hit?.kind === "stop") {
        openCallout(tap.hit.badge);
      } else if (tap.hit?.kind === "leg") {
        activeRoute = tap.hit.leg.route._origIdx ?? tap.hit.leg.routeIdx;
        showStop(tap.hit.leg.legIdx + 1, false);
        renderActiveTray();
        renderNotes();
      }
    }
    tap = null;
    pointers.delete(e.pointerId);
    if (!pointers.size) queueSettledPasses();
  };
  view.onlostpointercapture = view.onpointercancel = (e) => {
    tap = null;
    pointers.delete(e.pointerId);
    if (!pointers.size) queueSettledPasses();
  };
  view.ondblclick = (e) => {
    const p = localPtr(e);
    zoom(1.85, p.x, p.y);
  };
  view.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      wheelActive = true;
      if (wheelTimer) clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => {
        wheelTimer = 0;
        wheelActive = false;
        if (!anim && !pointers.size && !main.hidden) queueSettledPasses(false);
      }, 140);
      const p = localPtr(e);
      zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0022), -0.8, 0.8)), p.x, p.y);
    },
    { passive: false },
  );
  $("in").onclick = () => zoom(1.5);
  $("out").onclick = () => zoom(1 / 1.5);
  $("reset").onclick = () => {
    if (activeRegion) setRegion("", { fitView: true, close: false });
    else fit(frame, true);
  };

  // Global keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      return find();
    }
    if (e.key === "Escape" && !document.querySelector("dialog[open]") && hasOpenPopover()) {
      e.preventDefault();
      return closePopovers(true);
    }
    if (e.target.matches("input, textarea, select") || document.querySelector("dialog[open]")) return;
    if (e.key === "/") {
      e.preventDefault();
      return find();
    }
    if (main.hidden) return;
    if (e.key.toLowerCase() === "b") {
      e.preventDefault();
      if (drawer.classList.contains("collapsed")) $("drawerToggle").click();
      else $("drawerClose").click();
      return;
    }
    if (e.key === " " && routes.length) {
      e.preventDefault();
      return $("playBtn").click();
    }
    if (e.key === "[" && routes.length) {
      e.preventDefault();
      return $("prev").click();
    }
    if (e.key === "]" && routes.length) {
      e.preventDefault();
      return $("next").click();
    }
    const f = {
      ArrowRight: () => (x -= 64),
      ArrowLeft: () => (x += 64),
      ArrowUp: () => (y += 64),
      ArrowDown: () => (y -= 64),
      "+": () => zoom(1.5),
      "=": () => zoom(1.5),
      "-": () => zoom(1 / 1.5),
      Escape: () => {
        if (hasOpenPopover()) closePopovers(true);
        else $("callout").hidden = true;
      },
      Home: () => {
        if (activeRegion) setRegion("", { fitView: true, close: false });
        else fit(frame, true);
      },
    }[e.key];
    if (f) {
      e.preventDefault();
      anim = null;
      cancelDeferredRender();
      f();
      schedule();
    }
  });

  const observer = new ResizeObserver(() => {
    if (!main.hidden) {
      updateViewMetrics();
      fit(focused, false);
    }
  });
  observer.observe(view);

  let dprMedia = null;
  function onDprChange() {
    watchDevicePixelRatio();
    if (!main.hidden && data) {
      updateViewMetrics();
      schedule(true);
    } else if (!$("library").hidden) {
      clearSpotlightCache();
      if (spotlightShelf) renderSpotlight(spotlightShelf, spotlightStyle);
      if (resumeThumbPump) resumeThumbPump();
    }
  }
  function watchDevicePixelRatio() {
    if (typeof window.matchMedia !== "function") return;
    const cur = window.devicePixelRatio || 1;
    if (dprMedia && watchedDpr === cur) return;
    if (dprMedia && typeof dprMedia.removeEventListener === "function") {
      try {
        dprMedia.removeEventListener("change", onDprChange);
      } catch {}
    }
    watchedDpr = cur;
    dprMedia = window.matchMedia(`(resolution: ${cur}dppx)`);
    if (dprMedia && typeof dprMedia.addEventListener === "function") {
      dprMedia.addEventListener("change", onDprChange, { once: true });
    }
  }
  watchDevicePixelRatio();
  window.addEventListener("resize", () => {
    const nextDpr = window.devicePixelRatio || 1;
    if (Math.abs(nextDpr - lastSeenDpr) > 1e-3) {
      onDprChange();
    } else if (!$("library").hidden && spotlightShelf) {
      renderSpotlight(spotlightShelf, spotlightStyle);
    }
  });
  window.addEventListener("focus", () => {
    if (Math.abs((window.devicePixelRatio || 1) - lastSeenDpr) > 1e-3) onDprChange();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Math.abs((window.devicePixelRatio || 1) - lastSeenDpr) > 1e-3) onDprChange();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      clearSpotlightCache();
      if (!$("library").hidden && spotlightShelf) {
        renderSpotlight(spotlightShelf, spotlightStyle);
      }
      if (!main.hidden && data) {
        for (const cv of plateCache.values()) {
          cv.width = 0;
          cv.height = 0;
        }
        plateCache.clear();
        plateKey = "";
        sharpBox = null;
        rendered.valid = false;
        schedule(true);
      }
    });
  }

  // ─────────────────────────── EXPORT DIALOG ───────────────────────────
  $("guide").onclick = () => {
    closePopovers(false);
    $("info").showModal();
  };
  document.querySelectorAll(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("export").onclick = () => {
    closePopovers(false);
    $("status").textContent = "";
    $("partial").hidden = current < 0;
    $("scope").value = "part";
    $("description").textContent = [map.stylesFor(data)[style], mergedCatalog?.title, ...routes.map((r) => r.name)]
      .filter(Boolean)
      .join(" · ");
    $("framing").innerHTML =
      (activeRegion ? option("region", activeRegion) : "") +
      (routes.length ? option("journey", "Full journey") : "") +
      option("world", $("regions").hidden ? "Full map" : "All regions") +
      option("view", "Current view");
    $("save").showModal();
  };

  function crop() {
    const [, , w, h] = world;
    const a = clamp(-x / scale, 0, w), b = clamp(-y / scale, 0, h);
    return [a, b, Math.max(1, clamp((viewW - x) / scale, 0, w) - a), Math.max(1, clamp((viewH - y) / scale, 0, h) - b)];
  }

  async function pngFromSVG(svg) {
    const url = urlFor(svg), img = new Image();
    try {
      img.src = url;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext("2d").drawImage(img, 0, 0);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw Error("No PNG produced");
      return URL.createObjectURL(blob);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async function resolveReliefDataURI(worldObj) {
    if (worldObj.relief) return worldObj.relief;
    if (!worldObj._reliefUrl) return null;
    const resp = await fetch(worldObj._reliefUrl);
    const blob = await resp.blob();
    return await new Promise((resolve) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.readAsDataURL(blob);
    });
  }

  $("saveFile").onclick = async () => {
    const format = $("format").value, mode = $("framing").value;
    const partial = current >= 0 && $("scope").value === "part";
    const selected = routes
      .filter((r) => !r.hidden)
      .map((r, i) => (partial && (syncAll || i === activeRoute) ? { ...r, stops: r.stops.slice(0, current + 1) } : r));
    const box = { region: frame, journey: trips.bounds(data, selected), world, view: crop() }[mode];
    const subject = mode === "region" ? activeRegion : mode === "view" ? "Detail" : "";
    const title = [mergedCatalog?.title, subject, partial ? "Stop " + (current + 1) : ""].filter(Boolean).join(" · ") || data.name;
    const filename = [atlasData.title, title, ...selected.map((r) => r.name), map.stylesFor(data)[style]]
      .join("-")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    $("saveFile").disabled = true;
    $("status").textContent = "Rendering map…";
    try {
      const exportData = { ...data };
      if (data.styles[style].usesRelief && !exportData.relief && exportData._reliefUrl) {
        exportData.relief = await resolveReliefDataURI(exportData);
      }
      const p = map.plate(exportData, style);
      const svg = trips.sheet(exportData, p, box, title, selected, Number(format) || sizes[0], trips.keys(routes));
      const a = document.createElement("a");
      a.href = format === "svg" ? urlFor(svg) : await pngFromSVG(svg);
      a.download = filename + "." + (format === "svg" ? "svg" : "png");
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      $("status").textContent = "Download started.";
    } catch (error) {
      console.error(error);
      $("status").textContent = "This browser could not render the image. Try SVG or a smaller PNG.";
    } finally {
      $("saveFile").disabled = false;
    }
  };

  // ─────────────────────────── COMMAND-PALETTE SEARCH ───────────────────────────
  const fold = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .replace(/[-.\s]+/g, " ")
      .trim();

  let index = null;
  async function ensureSearchIndex() {
    if (index) return index;
    index = [];
    if (atlasData._searchUrl) {
      const resp = await fetch(atlasData._searchUrl);
      const raw = await resp.json();
      for (const row of raw) {
        const item = worlds.find((w) => w.id === row[0]);
        if (item) index.push({ item, label: row[1], type: row[2], bookTitle: row[3] || null, routeName: row[4] || null, stop: row[5] || null, term: fold(row[1]) });
      }
      return index;
    }
    const add = (item, label, type, b = null, r = null, stop = null) =>
      index.push({ item, label, type, b, r, stop, term: fold(label) });
    for (const item of worlds) {
      add(item, item.name, "Map");
      if (item.title !== item.name) add(item, item.title, "Collection");
      for (const area of Object.keys(item.places.regions)) add(item, area, "Region");
      const visited = new Set();
      for (const b of item.books) {
        add(item, b.title, "Book", b);
        for (const r of b.routes) {
          add(item, r.name, r.members ? "Group" : "Traveler", b, r);
          for (const stop of new Set(r.stops)) {
            add(item, stop, "Visit", b, r, stop);
            visited.add(stop);
          }
        }
      }
      for (const name of Object.keys(item.places.settlements)) {
        if (!visited.has(name)) add(item, name, "Landmark");
      }
      for (const name of Object.keys(item.places.details || {})) {
        if (!visited.has(name) && !Object.hasOwn(item.places.settlements, name)) add(item, name, "Detail");
      }
    }
    return index;
  }

  let matches = [],
    filterTitle = "",
    kbIndex = 0;

  async function search() {
    const idx = await ensureSearchIndex();
    const q = fold($("query").value);
    const score = (hit) => (hit.term === q ? 0 : hit.term.startsWith(q) ? 2 : 4) + (hit.stop ? 1 : 0);
    matches = idx
      .filter(
        (hit) =>
          (!filterTitle || hit.item.title === filterTitle) &&
          (q ? hit.term.includes(q) : hit.type === "Book" || (!hit.item.books?.length && !hit.item._bookCount && hit.type === "Map")),
      )
      .sort((a, b) => score(a) - score(b));
    kbIndex = 0;
    listMatches(0);
  }

  function listMatches(start) {
    const end = start + 40;
    $("matches").innerHTML =
      matches
        .slice(start, end)
        .map(({ item, label, type, b, r, bookTitle, routeName, stop }, i) => {
          const bName = b?.title || bookTitle;
          const rName = r?.name || routeName;
          const context = [stop ? rName : null, bName && type !== "Book" ? bName : null, item.name].filter(Boolean).join(" · ");
          return `<button data-hit="${start + i}" class="${i === 0 ? "kb-active" : ""}">
            <div><strong>${esc(label)}</strong>${context ? `<small>${esc(context)}</small>` : ""}</div>
            <span class="hit-kind">${esc(type)}</span>
          </button>`;
        })
        .join("") || '<p class="roster-empty">No matches. Try a shorter name.</p>';
    if (matches.length > 40) {
      $("matches").insertAdjacentHTML(
        "beforeend",
        '<div class="row">' +
          (start ? `<button data-page="${start - 40}">← Previous</button>` : "<span></span>") +
          `<small>${start + 1}–${Math.min(end, matches.length)} of ${matches.length}</small>` +
          (end < matches.length ? `<button data-page="${end}">Next →</button>` : "<span></span>") +
          "</div>",
      );
    }
    $("matches").scrollTop = 0;
  }

  function find() {
    closePopovers(false);
    const inWorld = !main.hidden && data;
    filterTitle = inWorld ? data.title : "";
    $("findScope").hidden = !inWorld;
    if (inWorld) {
      for (const b of $("findScope").children) b.setAttribute("aria-pressed", b.dataset.scope === "world");
    }
    $("findNote").textContent = (filterTitle || "All worlds") + " · Results may contain spoilers.";
    $("query").value = "";
    search();
    $("finder").showModal();
    $("query").focus();
  }

  $("findScope").onclick = (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    for (const b of $("findScope").children) b.setAttribute("aria-pressed", b === btn);
    filterTitle = btn.dataset.scope === "world" ? data.title : "";
    $("findNote").textContent = (filterTitle || "All worlds") + " · Results may contain spoilers.";
    search();
  };
  $("query").oninput = search;
  $("query").onkeydown = (e) => {
    const btns = [...$("matches").querySelectorAll("[data-hit]")];
    if (!btns.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      btns[kbIndex]?.classList.remove("kb-active");
      kbIndex = (kbIndex + (e.key === "ArrowDown" ? 1 : btns.length - 1)) % btns.length;
      btns[kbIndex]?.classList.add("kb-active");
      btns[kbIndex]?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      (btns[kbIndex] || btns[0])?.click();
    }
  };
  $("matches").onclick = async (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.page !== undefined) return listMatches(+button.dataset.page);
    const hit = matches[button.dataset.hit];
    if (!hit) return;
    $("finder").close();
    const loaded = await ensureWorldLoaded(hit.item);
    const b = hit.b || (hit.bookTitle ? loaded.books.find((x) => x.title === hit.bookTitle) : null);
    const r = hit.r || (b && hit.routeName ? b.routes.find((x) => x.name === hit.routeName) : null);
    await openShelf(loaded, b?.series);
    if (hit.type === "Region") {
      setRegion(hit.label, { fitView: true, close: true });
    } else if (hit.type === "Landmark" || hit.type === "Detail") {
      const dEntry = data.places.details?.[hit.label];
      const pt = dEntry ? (Array.isArray(dEntry) ? dEntry.slice(0, 2) : dEntry.at) : trips.position(data, hit.label);
      const [a, y0] = pt;
      const spanX = hit.type === "Detail" ? 72 : 95;
      const spanY = hit.type === "Detail" ? 48 : 65;
      frame = clampBoxToWorldAndPanel([a - spanX, y0 - spanY, spanX * 2, spanY * 2], [a, y0]);
      fit(frame, true);
    } else if (b) {
      previousName = r?.name || "";
      setBook(b);
      $("books").querySelector(".vol-row.selected")?.scrollIntoView({ block: "nearest" });
      if (hit.stop && r) {
        const si = r.stops.indexOf(hit.stop);
        if (si >= 0) showStop(si, true);
      }
      if (drawer.classList.contains("collapsed")) $("drawerToggle").click();
    }
  };

  $("searchAll").onclick = $("heroSearch").onclick = $("searchWorld").onclick = find;
  buildLibrary();
})();
