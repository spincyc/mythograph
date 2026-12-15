// Shared reader state, DOM references, constants, and core utilities.
var _MR = (() => {
  const map = Cartography;
  const labelsMod = AtlasLabels;
  const trips = Journeys;
  const renderer = AtlasCanvas;
  const { esc, world, panelCells } = map;

  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const number = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const count = (n, unit, plural = unit + "s") => number(n) + " " + (n === 1 ? unit : plural);
  const option = (value, name) => `<option value="${esc(value)}">${esc(name)}</option>`;
  const urlFor = (svg) => URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const fold = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .replace(/[-.\s]+/g, " ")
      .trim();

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isTouchMobile = () =>
    typeof window !== "undefined" &&
    ((window.innerWidth <= 900 && ("ontouchstart" in window || (navigator.maxTouchPoints || 0) > 0)) ||
      /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || ""));

  const MAX_ROUTES = 8;
  const MAX_DPR = 3;
  const MAX_CANVAS_W = 6656;
  const MAX_CANVAS_H = 4096;
  const MAX_AREA_DESKTOP = 24_000_000;
  const MAX_AREA_MOBILE = 12_000_000;
  const ZOOM_TIERS = [1.0, 1.35, 1.85, 2.5, 3.5, 5.0, 7.5, 12.0];

  const DEFAULT_DISPLAY = {
    settlements: true,
    titles: true,
    zoomLandmarks: true,
    terrain: true,
    networks: true,
    genealogyOverlays: true,
    edgeLabels: false,
    focusActiveBooks: true,
    boundaries: true,
    ornaments: true,
    routes: true,
    chevrons: true,
    badges: true,
    presenceRings: true,
    allLevels: false,
  };

  const STANDARD_DISPLAY_KEYS = [
    "settlements",
    "titles",
    "zoomLandmarks",
    "terrain",
    "networks",
    "genealogyOverlays",
    "edgeLabels",
    "focusActiveBooks",
    "boundaries",
    "ornaments",
    "routes",
    "chevrons",
    "badges",
    "presenceRings",
  ];

  const DISPLAY_PRESETS = [
    {
      id: "full",
      label: "Full",
      opts: {
        settlements: true,
        titles: true,
        zoomLandmarks: true,
        terrain: true,
        networks: true,
        genealogyOverlays: true,
        edgeLabels: false,
        focusActiveBooks: true,
        boundaries: true,
        ornaments: true,
        routes: true,
        chevrons: true,
        badges: true,
        presenceRings: true,
      },
    },
    {
      id: "routes",
      label: "Routes",
      requiresBooks: true,
      opts: {
        settlements: true,
        titles: true,
        zoomLandmarks: false,
        terrain: false,
        networks: true,
        genealogyOverlays: true,
        edgeLabels: false,
        focusActiveBooks: true,
        boundaries: true,
        ornaments: false,
        routes: true,
        chevrons: true,
        badges: true,
        presenceRings: true,
      },
    },
    {
      id: "geography",
      label: "Atlas",
      requiresBooks: true,
      opts: {
        settlements: true,
        titles: true,
        zoomLandmarks: true,
        terrain: true,
        networks: true,
        genealogyOverlays: true,
        edgeLabels: false,
        focusActiveBooks: true,
        boundaries: true,
        ornaments: true,
        routes: false,
        chevrons: false,
        badges: false,
        presenceRings: false,
      },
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
        genealogyOverlays: false,
        edgeLabels: false,
        focusActiveBooks: false,
        boundaries: false,
        ornaments: false,
        routes: true,
        chevrons: false,
        badges: false,
        presenceRings: false,
      },
    },
  ];

  const BASE_DISPLAY_KEYS = new Set([
    "terrain",
    "networks",
    "genealogyOverlays",
    "edgeLabels",
    "focusActiveBooks",
    "boundaries",
    "ornaments",
    "allLevels",
  ]);
  const LABEL_DISPLAY_KEYS = new Set(["settlements", "titles", "zoomLandmarks"]);

  const MR = {
    map,
    labelsMod,
    trips,
    renderer,
    esc,
    world,
    panelCells,
    $,
    clamp,
    number,
    count,
    option,
    urlFor,
    fold,
    prefersReducedMotion,
    isTouchMobile,

    MAX_ROUTES,
    MAX_DPR,
    MAX_CANVAS_W,
    MAX_CANVAS_H,
    MAX_AREA_DESKTOP,
    MAX_AREA_MOBILE,
    ZOOM_TIERS,
    DEFAULT_DISPLAY,
    STANDARD_DISPLAY_KEYS,
    DISPLAY_PRESETS,
    BASE_DISPLAY_KEYS,
    LABEL_DISPLAY_KEYS,

    // DOM refs populated by initDomRefs()
    dom: {
      view: null,
      cameraLayer: null,
      baseCanvas: null,
      overlayCanvas: null,
      hoverCanvas: null,
      header: null,
      main: null,
      drawer: null,
    },

    // Loaded atlas data & indexes
    atlasData: null,
    worlds: [],
    worldsById: new Map(),
    sizes: [],
    shared: { font: "", grain: "" },
    styleBank: {},
    defaultLayout: null,
    defaultJourneys: null,
    shelves: new Map(),
    worldDataCache: new Map(),

    // Navigation & active world state
    navToken: 0,
    _syncingHash: false,
    data: null,
    shelfItems: [],
    activeSeries: "",
    cycles: [],
    kind: "all",
    rosterQuery: "",
    previousName: "",
    style: undefined,
    selectedBooks: [],
    mergedCatalog: null,
    lastPickedBookIdx: -1,
    booksCollapsed: false,
    bookQuery: "",
    activeRegion: "",
    regionQuery: "",
    routes: [],
    expandedGroup: null,
    current: -1,
    activeRoute: 0,
    syncAll: false,
    followCam: true,
    frame: world,
    focused: world,

    // Display configurator
    displayOpts: { ...DEFAULT_DISPLAY },

    // Dynamic visual-forms state (Tier 1 structural + Tier 2 live playhead)
    dynamicView: null,
    dynamicPlay: { playing: false, rafId: 0, lastTs: 0, speed: 1 },
    dynamicControls: null,
    lastGeom: null,
    lastGeomKey: "",

    // Compositor & camera state
    x: 0,
    y: 0,
    scale: 1,
    fitted: 1,
    viewW: 1,
    viewH: 1,
    viewLeft: 0,
    viewTop: 0,
    overMargin: 0,
    bufCssW: 1,
    bufCssH: 1,
    dprBase: 1,
    dprBaseX: 1,
    dprBaseY: 1,
    dprHover: 1,
    dprHoverX: 1,
    dprHoverY: 1,
    lastSeenDpr: typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
    watchedDpr: null,
    wheelActive: false,
    wheelTimer: 0,
    raf: 0,
    anim: null,
    settleTimer: 0,
    sharpenTimer: 0,
    sharpenIdle: 0,
    sharpBox: null,
    playTimer: 0,
    forceCommit: true,
    rendered: { valid: false, x: 0, y: 0, scale: 1, plateKey: "", lowQual: false },
    lastOverlayFactor: 1,
    lastOverlayLabelScale: 1,

    // Caches & hover state
    plateCache: new Map(),
    plateKey: "",
    activeRelief: { worldId: null, bitmap: null, loading: null, isHd: false, gen: 0 },
    reliefIdleTimer: 0,
    lastLabelLayout: null,
    lastJourneyLayout: null,
    lastLabelKey: "",
    lastJourneyKey: "",
    hoveredHit: null,
    selectedDiagHit: null,
    hoveredRouteIdx: -1,
    hoverRaf: 0,
    pendingHover: null,
    lastTooltipKey: "",
    tap: null,
    pointers: new Map(),

    // Catalogue state
    activeCat: "",
    activeChart: "",
    catalogQuery: "",
    catalogSort: "curated",
    catalogMode: "index",
    spotlightShelf: null,
    spotlightStyle: null,
    spotlightGen: 0,
    shelfRecords: [],
    spotlightRelief: { id: null, img: null, gen: 0 },
    spotlightCache: new Map(),
    spotlightRaf: 0,
    spotlightHoverTimer: 0,
    pendingSpotlight: null,
    resumeThumbPump: null,

    // Toast timer
    toastTimer: 0,

    // Search state
    searchIndex: null,
    searchIndexPromise: null,
    searchMatches: [],
    searchFilterTitle: "",
    searchKbIndex: 0,
    searchTimer: 0,
    searchToken: 0,
  };

  MR.initDomRefs = function initDomRefs() {
    MR.dom.view = $("viewport");
    MR.dom.cameraLayer = $("cameraLayer");
    MR.dom.baseCanvas = $("baseCanvas");
    MR.dom.overlayCanvas = $("overlayCanvas");
    MR.dom.hoverCanvas = $("hoverCanvas");
    MR.dom.header = document.querySelector("header");
    MR.dom.main = document.querySelector("main");
    MR.dom.drawer = $("drawer");
  };

  const DYNAMIC_CHARTS = new Set(["timeline", "genealogy", "diagram"]);

  MR.isDynamicChart = function isDynamicChart(w = MR.data) {
    const ch = typeof w === "string" ? w : w?.geography?.chart || w?.chart || "";
    return DYNAMIC_CHARTS.has(ch);
  };

  MR.usesJourneyOverlay = function usesJourneyOverlay(w = MR.data) {
    return !MR.isDynamicChart(w);
  };

  MR.dynamicViewKey = function dynamicViewKey(dv = MR.dynamicView, w = MR.data) {
    if (!dv || typeof dv !== "object") return "";
    const geo = w?.geography || null;
    const ch = geo?.chart || w?.chart || "";
    if (!DYNAMIC_CHARTS.has(ch)) return "";

    if (ch === "timeline") {
      if (typeof AtlasTimelineLayout !== "undefined" && typeof AtlasTimelineLayout.dynamicViewKey === "function") {
        return AtlasTimelineLayout.dynamicViewKey(geo, dv) || "";
      }
      const defProj = geo?.dynamic?.defaultProjection || "default";
      const proj = dv.projection && dv.projection !== "default" && dv.projection !== defProj ? String(dv.projection) : "";
      const books = Array.isArray(dv.activeBooks) && dv.activeBooks.length ? [...dv.activeBooks].sort().join("\x1f") : "";
      const dom =
        Array.isArray(dv.domain) && dv.domain.length === 2 && Number.isFinite(dv.domain[0]) && Number.isFinite(dv.domain[1])
          ? `${Math.round(dv.domain[0] * 100) / 100}..${Math.round(dv.domain[1] * 100) / 100}`
          : "";
      const actor = dv.actor ? String(dv.actor) : "";
      const tracks = Array.isArray(dv.trackIds) && dv.trackIds.length ? [...dv.trackIds].sort().join("\x1f") : "";
      const phaseId = dv.phaseId ? String(dv.phaseId) : "";
      const loopId = dv.loopId ? String(dv.loopId) : "";
      const linkFilter = dv.linkFilter && dv.linkFilter !== "all" ? String(dv.linkFilter) : "";
      const variantDate = dv.variantDate ? "1" : "";
      const traceEventId = dv.traceEventId ? String(dv.traceEventId) : "";
      const narrowed = Boolean(books || dom || actor || tracks || phaseId || loopId);
      const fit = dv.fitAxes === false ? "0" : narrowed ? "1" : "";
      if (!proj && !books && !dom && !actor && !tracks && !phaseId && !loopId && !linkFilter && !variantDate && !traceEventId && !fit) {
        return "";
      }
      return ["tl", proj, fit, books, dom, actor, tracks, phaseId, loopId, linkFilter, variantDate, traceEventId].join("|");
    }

    if (ch === "genealogy") {
      if (typeof AtlasGenealogy !== "undefined" && typeof AtlasGenealogy.dynamicViewKey === "function") {
        return AtlasGenealogy.dynamicViewKey(geo, dv) || "";
      }
      const mode = dv.mode && dv.mode !== "atlas" ? String(dv.mode) : "";
      const panelId = mode === "panel" && dv.panelId ? String(dv.panelId) : "";
      const focusId = mode === "cone" && dv.focusId ? String(dv.focusId) : "";
      const dir = mode === "cone" && dv.direction && dv.direction !== "both" ? String(dv.direction) : "";
      const depth = mode === "cone" && dv.depth != null && dv.depth !== 2 ? String(dv.depth) : "";
      const edgeLens = dv.edgeLens && dv.edgeLens !== "all" ? String(dv.edgeLens) : "";
      const eraIndex = mode === "era" && dv.eraIndex != null && dv.eraIndex >= 0 ? String(dv.eraIndex) : "";
      const eraMode = mode === "era" && dv.eraMode && dv.eraMode !== "cumulative" ? String(dv.eraMode) : "";
      const showForms = dv.showForms ? "1" : "";
      const dissolveErased = dv.dissolveErased ? "1" : "";
      if (!mode && !panelId && !focusId && !edgeLens && !eraIndex && !showForms && !dissolveErased) return "";
      return ["gn", mode, panelId, focusId, dir, depth, edgeLens, eraIndex, eraMode, showForms, dissolveErased].join("|");
    }

    if (ch === "diagram") {
      if (typeof AtlasDiagram !== "undefined" && typeof AtlasDiagram.dynamicViewKey === "function") {
        return AtlasDiagram.dynamicViewKey(geo, dv) || "";
      }
      const defMode = geo?.dynamic?.defaultMode || "";
      const mode = dv.mode && dv.mode !== "all" && dv.mode !== "default" && dv.mode !== defMode ? String(dv.mode) : "";
      const lens = dv.lens && dv.lens !== "all" ? String(dv.lens) : "";
      const focusId = dv.focusId ? String(dv.focusId) : "";
      const hops = focusId && dv.hops != null && dv.hops !== 1 ? String(dv.hops) : "";
      const filterIds = Array.isArray(dv.filterIds) && dv.filterIds.length ? [...dv.filterIds].sort().join("\x1f") : "";
      const step = dv.step != null && dv.step !== "" ? String(dv.step) : "";
      if (!mode && !lens && !focusId && !hops && !filterIds && !step) return "";
      return ["dg", mode, lens, focusId, hops, filterIds, step].join("|");
    }
    return "";
  };

  MR.displayBaseMask = function displayBaseMask() {
    const d = MR.displayOpts;
    return (
      (d.focusActiveBooks ? 128 : 0) |
      (d.edgeLabels ? 64 : 0) |
      (d.genealogyOverlays ? 32 : 0) |
      (d.allLevels ? 16 : 0) |
      (d.terrain ? 8 : 0) |
      (d.networks ? 4 : 0) |
      (d.boundaries ? 2 : 0) |
      (d.ornaments ? 1 : 0)
    );
  };

  MR.showToast = function showToast(msg, durationMs = 3200) {
    const el = $("toast");
    if (!el) return;
    if (MR.toastTimer) {
      clearTimeout(MR.toastTimer);
      MR.toastTimer = 0;
    }
    el.textContent = msg;
    el.hidden = false;
    el.classList.add("visible");
    if (durationMs > 0) {
      MR.toastTimer = setTimeout(() => {
        MR.toastTimer = 0;
        el.classList.remove("visible");
        el.hidden = true;
      }, durationMs);
    }
  };

  MR.eventEraLabel = function eventEraLabel(event) {
    const g = MR.data?.geography;
    const era = g?.eras?.find((e) => e.id === event.era);
    if (era?.label) return era.label;
    // A scale segment may carry only a projection key. Use the chart's
    // printed heading where one exists, never the key itself.
    const clock = g?.clock;
    if (!clock) return "";
    if (event.t < clock.t0) return clock.prologue?.label || "";
    return clock.phases?.find((p) => event.t >= p.t0 && event.t < p.t1)?.label || "";
  };

  MR.shortMapLabel = function shortMapLabel(w) {
    let raw = String(w.name || w.id || "").trim();
    const title = String(w.title || "").trim();
    if (title && raw.length > title.length) {
      const lowRaw = raw.toLowerCase();
      const lowTitle = title.toLowerCase();
      const prefixes = [lowTitle, lowTitle.replace(/^the\s+/, "")].filter(Boolean);
      for (const p of prefixes) {
        if (lowRaw.startsWith(p)) {
          const tail = raw.slice(p.length);
          if (/^\s*[·•—–:-]/.test(tail)) {
            const rest = tail.replace(/^\s*[·•—–:-]\s*/, "").trim();
            if (rest) {
              raw = rest;
              break;
            }
          }
        }
      }
    }
    return raw.split(/\s+/).length > 2 ? raw.replace(/^The\s+/i, "") : raw;
  };

  MR.parseHashWorldId = function parseHashWorldId() {
    if (typeof location === "undefined") return "";
    const raw = String(location.hash || "").replace(/^#\/?/, "").trim();
    if (!raw) return "";
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  };

  MR.updateUrlHash = function updateUrlHash(worldId, { replace = false } = {}) {
    if (MR._syncingHash || typeof location === "undefined") return;
    const nextId = worldId ? String(worldId) : "";
    if (MR.parseHashWorldId() === nextId) return;
    const targetUrl = nextId
      ? "#" + encodeURIComponent(nextId)
      : (location.pathname || "") + (location.search || "");
    try {
      if (typeof history !== "undefined" && typeof history.pushState === "function") {
        if (replace) history.replaceState(null, "", targetUrl || "#");
        else history.pushState(null, "", targetUrl || "#");
        return;
      }
    } catch {
      // Fallback for restricted origins
    }
    location.hash = nextId ? encodeURIComponent(nextId) : "";
  };

  MR.link = function link(source, index) {
    if (!source) return "";
    let url;
    try {
      url = new URL(source);
    } catch {
      return "";
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    const citation = MR.atlasData.citations?.[source];
    if (citation) {
      return `<a target="_blank" rel="noopener" href="${esc(url.href)}">${index + 1}. ${esc(citation.type)} · ${esc(url.hostname.replace("www.", ""))}<span>${esc(citation.label)}</span></a>`;
    }
    const host = url.hostname.replace("www.", "");
    const secondary = /(?:^|\.)(?:wikipedia\.org|fandom\.com|supersummary\.com|litcharts\.com|westeros\.org|tolkiengateway\.net|redrisingwiki\.com|theplenty\.net|tarvalon\.net|encyclopaedia-wot\.org|malazanexplorer\.com)$/.test(host);
    const text = /(?:^|\.)wikisource\.org$/.test(host) || host === "gutenberg.org";
    const kind = secondary ? "secondary · " : text ? "text · " : "";
    const segments = url.pathname.split("/").filter(Boolean);
    let title = segments.slice(/^(litcharts|supersummary)\.com$/.test(host) ? -2 : -1).join(" / ");
    if (url.hash) title += " · " + url.hash.slice(1);
    try {
      title = decodeURIComponent(title);
    } catch {}
    title = title.replace(/\.html?\b/g, "").replace(/[-_]+/g, " ").trim();
    return `<a target="_blank" rel="noopener" href="${esc(url.href)}">${index + 1}. ${kind}${esc(host)}${title ? "<span>" + esc(title) + "</span>" : ""}</a>`;
  };

  MR.hydrateWorld = function hydrateWorld(item) {
    if (!item) return item;
    if (item._url && !item._dataUrl) item._dataUrl = item._url;
    const chart = item.geography?.chart || item.chart || "land";
    if (!item.styles && MR.styleBank[chart]) {
      item.styles = MR.styleBank[chart];
    }
    if (!item.layout && MR.defaultLayout) {
      item.layout = MR.defaultLayout;
    } else if (typeof item.layout === "string" && MR.atlasData?.layouts?.[item.layout]) {
      item.layout = MR.atlasData.layouts[item.layout];
    }
    if (!item.journeys && MR.defaultJourneys) {
      item.journeys = MR.defaultJourneys;
    }
    if (item.places && Array.isArray(item.books)) {
      item._loaded = true;
    }
    return item;
  };

  MR.ensureWorldLoaded = function ensureWorldLoaded(item) {
    if (!item) return Promise.reject(new Error("Missing world"));
    MR.hydrateWorld(item);
    if (item._loaded || !item._url) {
      return Promise.resolve(item);
    }
    if (MR.worldDataCache.has(item.id)) {
      return MR.worldDataCache.get(item.id);
    }
    const url = item._url;
    const promise = fetch(url)
      .then((resp) => {
        if (!resp.ok) {
          throw new Error(`Could not load ${item.name || item.id} (HTTP ${resp.status})`);
        }
        return resp.json();
      })
      .then((payload) => {
        Object.assign(item, payload);
        MR.hydrateWorld(item);
        delete item._url;
        return item;
      })
      .catch((err) => {
        MR.worldDataCache.delete(item.id);
        throw err;
      });
    MR.worldDataCache.set(item.id, promise);
    return promise;
  };

  return MR;
})();
