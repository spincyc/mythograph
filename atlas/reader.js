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
    book = null,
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
    dprHover = 1,
    raf = 0,
    anim = null,
    settleTimer = 0,
    sharpenTimer = 0,
    sharpenIdle = 0,
    sharpBox = null,
    playTimer = 0,
    forceCommit = true;

  let rendered = { valid: false, x: 0, y: 0, scale: 1, plateKey: "" };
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

  function updateViewMetrics() {
    const r = view.getBoundingClientRect();
    viewW = Math.max(1, r.width);
    viewH = Math.max(1, r.height);
    viewLeft = r.left;
    viewTop = r.top;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    dprHover = dpr;
    overMargin = viewW >= 480 ? Math.min(160, Math.round(Math.min(viewW, viewH) * 0.2)) : 48;
    bufCssW = viewW + overMargin * 2;
    bufCssH = viewH + overMargin * 2;
    dprBase = Math.min(dpr, 2880 / Math.max(1, bufCssW), 2048 / Math.max(1, bufCssH));
    const bw = Math.max(1, Math.round(bufCssW * dprBase));
    const bh = Math.max(1, Math.round(bufCssH * dprBase));
    if (baseCanvas.width !== bw || baseCanvas.height !== bh) {
      baseCanvas.width = bw;
      baseCanvas.height = bh;
    }
    if (overlayCanvas.width !== bw || overlayCanvas.height !== bh) {
      overlayCanvas.width = bw;
      overlayCanvas.height = bh;
    }
    const posCss = { left: -overMargin + "px", top: -overMargin + "px", width: bufCssW + "px", height: bufCssH + "px" };
    Object.assign(baseCanvas.style, posCss);
    Object.assign(overlayCanvas.style, posCss);

    const hw = Math.max(1, Math.round(viewW * dprHover));
    const hh = Math.max(1, Math.round(viewH * dprHover));
    if (hoverCanvas.width !== hw || hoverCanvas.height !== hh) {
      hoverCanvas.width = hw;
      hoverCanvas.height = hh;
    }
    sharpBox = null;
    rendered.valid = false;
    forceCommit = true;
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

  function getBasePlateCanvas() {
    if (!data || !style) return null;
    const c = data.styles[style];
    const wantsRelief = !!(c.usesRelief && displayOpts.terrain && (data.relief || data._reliefUrl));
    const reliefBmp = wantsRelief && activeRelief.worldId === data.id ? activeRelief.bitmap : null;
    if (wantsRelief && !reliefBmp) {
      ensureReliefBitmap(data);
    }
    const nextKey = [data.id, style, displayBaseMask(), reliefBmp ? 1 : 0].join("|");
    plateKey = nextKey;
    const hit = plateCache.get(nextKey);
    if (hit) {
      // Refresh LRU position
      plateCache.delete(nextKey);
      plateCache.set(nextKey, hit);
      return hit;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const plateW = Math.min(2400, Math.max(1800, Math.ceil(viewW * dpr * 1.15)));
    const plateH = Math.round((plateW * world[3]) / world[2]);
    let cv;
    if (plateCache.size >= 3) {
      const oldestKey = plateCache.keys().next().value;
      cv = plateCache.get(oldestKey);
      plateCache.delete(oldestKey);
    } else {
      cv = document.createElement("canvas");
    }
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

  function queueSettledPasses(afterAnim = false) {
    cancelDeferredRender();
    const zoomRatio = Math.max(1, scale / Math.max(1e-4, fitted));
    if (anim || pointers.size) return;
    if (!rendered.valid || rendered.x !== x || rendered.y !== y || rendered.scale !== scale) {
      settleTimer = setTimeout(
        () => {
          settleTimer = 0;
          if (!anim && !pointers.size && !main.hidden) {
            forceCommit = true;
            schedule(true);
          }
        },
        afterAnim ? 16 : 90,
      );
    }
    if (zoomRatio > 1.2) {
      sharpenTimer = setTimeout(
        () => {
          sharpenTimer = 0;
          const run = () => {
            sharpenIdle = 0;
            if (!anim && !pointers.size && !main.hidden) renderSharpBase();
          };
          if (!afterAnim && typeof requestIdleCallback === "function") {
            sharpenIdle = requestIdleCallback(run, { timeout: 450 });
          } else {
            run();
          }
        },
        afterAnim ? 50 : 240,
      );
    }
  }

  function renderSharpBase() {
    const zoomRatio = Math.max(1, scale / Math.max(1e-4, fitted));
    if (!data || !style || zoomRatio <= 1.2 || anim || pointers.size) return;
    if (!rendered.valid || rendered.x !== x || rendered.y !== y || rendered.scale !== scale) {
      // Ensure cameraLayer is committed at exact (x, y, scale) before vector-sharpening baseCanvas
      commitFrame(false);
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
    bctx.setTransform(dprBase, 0, 0, dprBase, 0, 0);
    const ox = overMargin + rendered.x, oy = overMargin + rendered.y;
    const w = world[2] * rendered.scale, h = world[3] * rendered.scale;
    if (ox > 0) bctx.clearRect(0, 0, ox, bufCssH);
    if (oy > 0) bctx.clearRect(0, 0, bufCssW, oy);
    if (ox + w < bufCssW) bctx.clearRect(ox + w, 0, bufCssW - (ox + w), bufCssH);
    if (oy + h < bufCssH) bctx.clearRect(0, oy + h, bufCssW, bufCssH - (oy + h));
    bctx.restore();
    sharpBox = { x: rendered.x, y: rendered.y, scale: rendered.scale, key: plateKey };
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
      { x, y, scale, dpr: dprHover },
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

    if (!isSharpValid) {
      const bctx = baseCanvas.getContext("2d");
      bctx.save();
      bctx.setTransform(dprBase, 0, 0, dprBase, 0, 0);
      bctx.clearRect(0, 0, bufCssW, bufCssH);
      bctx.translate(overMargin, overMargin);
      bctx.imageSmoothingEnabled = true;
      bctx.imageSmoothingQuality = "low";
      bctx.drawImage(plateCv, x, y, width, height);
      bctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      bctx.lineWidth = 1;
      bctx.strokeRect(x - 0.5, y - 0.5, width + 1, height + 1);
      bctx.restore();
      sharpBox = null;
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
    octx.setTransform(dprBase, 0, 0, dprBase, 0, 0);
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
    rendered = { valid: true, x, y, scale, plateKey };
    forceCommit = false;
    drawHover();
  }

  function withinOverscan(relX, relY, relS) {
    if (Math.abs(Math.log2(relS)) >= 0.42) return false;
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
    const expectedPlateKey = [data.id, style, displayBaseMask(), reliefBmp ? 1 : 0].join("|");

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
    const bottomInset = !$("dock").hidden ? 96 : 24;
    const pad = viewW < 620 ? 12 : 24;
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
    $("key").style.setProperty("--route", trips.color(0, c));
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

    const areas = Object.keys(data.places.regions);
    $("regions").hidden = !areas.length;
    $("area").innerHTML = option("", "All regions") + areas.sort().map((name) => option(name, name)).join("");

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

  function selectSeries(seriesName, preserveBookTitle = null) {
    activeSeries = seriesName || "";
    for (const btn of $("seriesTabs").children) {
      btn.setAttribute("aria-pressed", String(btn.dataset.series === activeSeries));
    }
    cycles = activeSeries ? data.books.filter((b) => b.series === activeSeries) : [];
    $("travel").hidden = $("journeyNotes").hidden = $("journeyKey").hidden = !cycles.length;
    $("bookCount").textContent = cycles.length ? count(cycles.length, "vol", "vols") : "";
    const booksEl = $("books");
    booksEl.replaceChildren();
    booksEl.classList.remove("stacked");
    if (cycles.length <= 4 && cycles.every((b) => b.title.length <= 8)) {
      cycles.forEach((b, i) => {
        const button = document.createElement("button");
        button.innerHTML = "<b>" + ["I", "II", "III", "IV"][i] + "</b>" + esc(b.title);
        button.onclick = () => setBook(book === b ? null : b);
        booksEl.append(button);
      });
    } else if (cycles.length <= 4 && cycles.length > 0) {
      booksEl.classList.add("stacked");
      cycles.forEach((b, i) => {
        const button = document.createElement("button");
        const num = cycles.length === 1 ? "I" : String(i + 1);
        button.innerHTML = `<b>${num}</b><span>${esc(b.title)}</span>`;
        button.onclick = () => setBook(book === b ? null : b);
        booksEl.append(button);
      });
    } else if (cycles.length > 4) {
      booksEl.innerHTML =
        '<select id="volume" aria-label="Book">' +
        option("", "Choose a volume…") +
        cycles.map((b, i) => option(i, i + 1 + " · " + b.title)).join("") +
        "</select>";
      $("volume").onchange = () => setBook(cycles[$("volume").value] || null);
    }
    routes = [];
    expandedGroup = null;
    const matchedBook = preserveBookTitle ? cycles.find((b) => b.title === preserveBookTitle) || null : null;
    setStyle(style);
    setBook(matchedBook);
  }

  function selectMap(item, preferredSeries = null, preserveBookTitle = null) {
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
    selectSeries(nextSeries, preserveBookTitle);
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
          const curBookTitle = book?.title || null;
          selectMap(w, activeSeries, curBookTitle);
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

  function drawSpotlightPlate(cv, item, stId, relImg) {
    const cacheKey = `${item.id}|${stId}|${relImg ? 1 : 0}`;
    const cached = spotlightCache.get(cacheKey);
    if (cached) {
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.drawImage(cached, 0, 0);
      return;
    }
    renderer.renderThumbnail(cv, { ...item, assets: shared }, stId, relImg, 640, 360, item.preview);
    let snap;
    if (spotlightCache.size >= 8) {
      const oldest = spotlightCache.keys().next().value;
      snap = spotlightCache.get(oldest);
      spotlightCache.delete(oldest);
    } else {
      snap = document.createElement("canvas");
      snap.width = 640;
      snap.height = 360;
    }
    snap.getContext("2d").clearRect(0, 0, 640, 360);
    snap.getContext("2d").drawImage(cv, 0, 0);
    spotlightCache.set(cacheKey, snap);
  }

  function renderSpotlight(rec, chosenStyle) {
    if (!rec) return;
    spotlightShelf = rec;
    const item = rec.item;
    const availStyles = map.stylesFor(item);
    const styleIds = Object.keys(availStyles);
    spotlightStyle = chosenStyle && Object.hasOwn(availStyles, chosenStyle) ? chosenStyle : styleIds[0];

    const cv = $("spotCanvas");
    if (cv) {
      const st = item.styles[spotlightStyle];
      const relImg = st?.usesRelief && spotlightRelief.id === item.id ? spotlightRelief.img : null;
      drawSpotlightPlate(cv, item, spotlightStyle, relImg);
      if (st?.usesRelief && !relImg && (item.relief || item._reliefUrl)) {
        const img = new Image();
        img.onload = () => {
          spotlightRelief = { id: item.id, img };
          if (spotlightShelf === rec && spotlightStyle === chosenStyle) {
            drawSpotlightPlate(cv, item, spotlightStyle, img);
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
      card.innerHTML = `<div class="cover"><canvas width="360" height="200"></canvas><span class="book-count">${esc(badge)}</span></div>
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
      if (rec.thumbDone) return;
      rec.thumbDone = true;
      const cv = rec.thumbCanvas;
      const item = rec.item;
      if (item._thumbUrl) {
        const img = new Image();
        img.onload = () => cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
        img.src = item._thumbUrl;
      } else {
        const firstStyle = Object.keys(map.stylesFor(item))[0];
        renderer.renderThumbnail(cv, { ...item, assets: shared }, firstStyle, null, 360, 200, item.preview);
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
    resumeThumbPump = scheduleThumbPump;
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
              enqueueThumb(rec, true);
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
  $("area").onchange = () => {
    frame = data.places.regions[$("area").value] || world;
    fit(frame, true);
  };

  // ─────────────────────────── MULTI-ROUTE ROSTER, GROUPS & FOLLOW ───────────────────────────
  const MAX_ROUTES = 8;

  function assignColors() {
    if (!data || !style) return;
    const c = data.styles[style];
    routes.forEach((r, i) => {
      r.color = trips.color(i, c);
    });
  }

  function renderRoster() {
    if (!book) return;
    const q = fold(rosterQuery);
    const filtered = book.routes
      .filter((r) => {
        if (kind === "people" && r.members) return false;
        if (kind === "groups" && !r.members) return false;
        if (q && !fold(r.name).includes(q)) return false;
        return true;
      })
      .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

    $("rosterCount").textContent = filtered.length + " of " + book.routes.length;
    const activeNames = new Set(routes.map((r) => r.name));
    $("roster").innerHTML =
      filtered
        .map((r) => {
          const isAdded = activeNames.has(r.name);
          const isGroup = Array.isArray(r.members);
          const meta = r.stops.length === 1 ? "1 pin" : r.stops.length + " stops";
          return `<div class="roster-item${isAdded ? " selected" : ""}">
            <button class="roster-pick" data-pick="${esc(r.name)}" title="Show ${esc(r.name)}">
              <strong>${esc(r.name)}</strong>
              ${isGroup ? `<span class="roster-badge">${r.members.length ? r.members.length + " grp" : "group"}</span>` : ""}
              <small>${meta}</small>
            </button>
            <button class="roster-add${isAdded ? " added" : ""}" data-toggle="${esc(r.name)}" title="${isAdded ? "Remove from overlay" : "Overlay on map (up to 8)"}">${isAdded ? "✓" : "+"}</button>
          </div>`;
        })
        .join("") || '<div class="roster-empty">No matching travelers or groups.</div>';
  }

  function renderActiveTray() {
    const has = routes.length > 0;
    $("activeTray").hidden = !has;
    $("activeCount").textContent = has ? `(${routes.length}/${MAX_ROUTES})` : "";
    if (!has) return;
    const c = data.styles[style];
    $("routeChips").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        const canExpand = Array.isArray(r.members) && r.members.length > 0;
        const isExp = expandedGroup === r.name;
        return `<div class="route-chip${i === activeRoute ? " active" : ""}${r.hidden ? " muted" : ""}" style="--route:${esc(col)}">
          <span class="chip-swatch"></span>
          <button class="chip-name" data-focus-route="${i}" title="Make active route">${esc(r.name)}</button>
          ${r.isTrunk ? '<span class="chip-tag">trunk</span>' : ""}
          ${canExpand ? `<button class="chip-act${isExp ? " expanded" : ""}" data-expand="${esc(r.name)}" title="${isExp ? "Collapse group members" : "Expand group into member branches"}"><svg><use href="#branch"/></svg></button>` : ""}
          <button class="chip-act" data-mute="${i}" title="${r.hidden ? "Show route" : "Hide route"}"><svg><use href="#eye"/></svg></button>
          <button class="chip-act" data-remove="${i}" title="Remove route"><svg><use href="#cross"/></svg></button>
        </div>`;
      })
      .join("");
  }

  function expandGroup(groupName) {
    if (expandedGroup === groupName) {
      // Collapse back to the group trunk only
      expandedGroup = null;
      const trunk = book.routes.find((r) => r.name === groupName);
      routes = trunk ? [{ ...trunk }] : [];
      refresh();
      return;
    }
    const grp = book.routes.find((r) => r.name === groupName);
    if (!grp?.members?.length) return;
    expandedGroup = groupName;
    const memberRoutes = grp.members
      .map((m) => book.routes.find((r) => r.name === m))
      .filter(Boolean)
      .slice(0, MAX_ROUTES - 1)
      .map((m) => ({ ...m, isBranch: true, parentGroup: groupName }));
    routes = [{ ...grp, isTrunk: true }, ...memberRoutes];
    syncAll = true;
    refresh();
  }

  function setBook(next) {
    stopPlayback();
    const keepNames = routes.length ? routes.map((r) => r.name) : previousName ? [previousName] : [];
    kind = "all";
    rosterQuery = "";
    if ($("rosterFilter")) $("rosterFilter").value = "";
    expandedGroup = null;
    book = next;
    const lookup = (name) => book.routes.find((r) => r.name === name);
    if (book) {
      const kept = keepNames.map(lookup).filter(Boolean).slice(0, MAX_ROUTES);
      routes = (kept.length ? kept : [book.routes[0]]).map((r) => ({ ...r }));
    } else {
      routes = [];
    }
    if ($("volume")) $("volume").value = book ? cycles.indexOf(book) : "";
    else {
      for (const [i, button] of [...$("books").children].entries()) {
        button.setAttribute("aria-pressed", cycles[i] === book);
      }
    }
    $("picker").hidden = $("record").hidden = $("clear").hidden = !book;
    $("warning").hidden = !!book;
    $("limits").innerHTML = book?.limits ? "<h4>" + esc(book.title) + "</h4><p>" + esc(book.limits) + "</p>" : "";
    if (book) {
      $("types").hidden = !book.routes.some((r) => r.members) || !book.routes.some((r) => !r.members);
    }
    refresh();
  }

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
    let body = "";
    for (const [heading, list] of groups) {
      if (showHeads) body += `<div class="follow-series">${esc(heading)}</div>`;
      body += list
        .map(
          (m) =>
            `<button data-map-id="${esc(m.mapItem.id)}" data-book-idx="${m.bookIdx}" aria-pressed="${m.mapItem.id === data.id && m.book === book}">${esc(m.book.title)}</button>`,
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
    $("area").value = "";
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

    $("legend").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        return `<button class="legend-item${i === activeRoute ? " active" : ""}" data-legend="${i}" style="--route:${esc(col)}">${esc(r.name)}</button>`;
      })
      .join("");

    $("record").innerHTML = routes
      .map((r, i) => {
        const col = r.color || trips.color(i, c);
        const stops = r.stops
          .map((s, j) => {
            const approx = trips.estimated(data, s);
            const badgeText = multi ? trips.letter(names.indexOf(s)) : String(j + 1);
            return `<button data-route="${i}" data-index="${j}" class="${activeRoute === i && current === j ? "selected" : ""}">
              <b class="${approx ? "approx" : ""}">${badgeText}</b><span>${esc(s)}</span>${approx ? "<small>est.</small>" : ""}</button>`;
          })
          .join("");
        const refs = (r.refs || []).map((idx) => link(book.sources[idx], idx)).join("");
        const limits = book?.limits ? `<p>${esc(book.limits)}</p>` : "";
        const isGroup = Array.isArray(r.members);
        return `<article class="entry" style="--route:${esc(col)}">
          <div class="entry-head"><span class="line"></span><h3>${esc(r.name)}</h3>${isGroup && !r.members.length ? '<span class="roster-badge">group</span>' : ""}</div>
          ${r.members?.length ? `<div class="members">${r.members.map((n) => (book.routes.some((t) => t.name === n) ? `<button data-member="${esc(n)}" title="Overlay ${esc(n)}">${esc(n)}</button>` : esc(n))).join("")}</div>` : ""}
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
    $("place").textContent = current < 0 ? "Full route" : route.stops[current];
    $("record").querySelector(".selected")?.classList.remove("selected");
    $("record").querySelector(`[data-route="${activeRoute}"][data-index="${current}"]`)?.classList.add("selected");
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

  // Event wiring for drawer, roster, chips, follow, playback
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
  $("clear").onclick = () => setBook(null);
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
    const pick = e.target.closest("[data-pick]")?.dataset.pick;
    if (pick) {
      const next = book.routes.find((r) => r.name === pick);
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
        const next = book.routes.find((r) => r.name === tog);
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
    } else {
      setBook(targetBook);
    }
    $("follow").querySelector("details")?.setAttribute("open", "");
  };

  $("record").onclick = (e) => {
    const member = e.target.closest("[data-member]")?.dataset.member;
    if (member) {
      const next = book.routes.find((r) => r.name === member);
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
    $("area").value = "";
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

  function closePopovers(returnFocus = false) {
    const wasLayers = !$("layersMenu").hidden;
    $("layersMenu").hidden = true;
    $("key").hidden = true;
    $("layersBtn").setAttribute("aria-expanded", "false");
    $("keyToggle").setAttribute("aria-expanded", "false");
    if (returnFocus && wasLayers) $("layersBtn").focus();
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
          return `<button data-route="${i}" data-index="${j}" style="--route:${esc(col)}"><span class="vdot"></span><span>${esc(r.name)} · Stop ${j + 1}${esc(extra)}</span></button>`;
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
      const p = localPtr(e);
      zoom(Math.exp(clamp(-e.deltaY * (e.deltaMode ? 0.04 : 0.0022), -0.8, 0.8)), p.x, p.y);
    },
    { passive: false },
  );
  $("in").onclick = () => zoom(1.5);
  $("out").onclick = () => zoom(1 / 1.5);
  $("reset").onclick = () => fit(frame, true);

  // Global keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      return find();
    }
    if (e.key === "Escape" && !document.querySelector("dialog[open]") && (!$("layersMenu").hidden || !$("key").hidden)) {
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
        if (!$("layersMenu").hidden || !$("key").hidden) closePopovers(true);
        else $("callout").hidden = true;
      },
      Home: () => fit(frame, true),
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

  // ─────────────────────────── EXPORT DIALOG ───────────────────────────
  $("guide").onclick = () => $("info").showModal();
  document.querySelectorAll(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
  $("export").onclick = () => {
    $("status").textContent = "";
    $("partial").hidden = current < 0;
    $("scope").value = "part";
    $("description").textContent = [map.stylesFor(data)[style], book?.title, ...routes.map((r) => r.name)]
      .filter(Boolean)
      .join(" · ");
    $("framing").innerHTML =
      ($("area").value ? option("region", $("area").value) : "") +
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
    const subject = mode === "region" ? $("area").value : mode === "view" ? "Detail" : "";
    const title = [book?.title, subject, partial ? "Stop " + (current + 1) : ""].filter(Boolean).join(" · ") || data.name;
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
      $("area").value = hit.label;
      $("area").onchange();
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
