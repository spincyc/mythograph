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
      .replaceAll("æ", "ae")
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
    MAX_NAV_RETURN: 8,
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
    navReturnStack: [],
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

    // Redraws library plates in a build that holds no images of them.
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

  MR.hasFamilyTours = function hasFamilyTours(w = MR.data) {
    return Boolean(w?.companion && w.geography?.chart === "genealogy" && w.books?.some(b => b.routes.length));
  };

  MR.hasBoardBooks = function hasBoardBooks(w = MR.data) {
    const geo = w?.geography;
    return geo?.archetype === "board" && geo.spec.some(mark => mark.books);
  };

  MR.usesJourneyOverlay = function usesJourneyOverlay(w = MR.data) {
    // Tour badges belong to the full tree. A panel or cone moves the cards.
    return !MR.isDynamicChart(w) || (MR.hasFamilyTours(w) && !MR.dynamicViewKey(MR.dynamicView, w));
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
    // A modal makes content outside it inert, including status messages.
    const host = document.querySelector("dialog[open]") || document.body;
    if (el.parentNode !== host) host.appendChild(el);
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

  MR.companionsFor = function companionsFor(worldObj = MR.data) {
    if (!worldObj) return [];
    const list =
      MR.shelfItems?.length && MR.shelfItems.some((s) => s && s.id === worldObj.id)
        ? MR.shelfItems
        : MR.shelves?.get(worldObj.title) ||
          (MR.worlds?.length ? MR.worlds.filter((w) => w && w.title === worldObj.title) : []);
    return list.filter((s) => s && s.id !== worldObj.id);
  };

  MR.parseHashRoute = function parseHashRoute(hashStr = typeof location !== "undefined" ? location.hash : "") {
    const raw = String(hashStr || "").replace(/^#\/?/, "").trim();
    if (!raw) return { worldId: "", params: {}, hasParams: false };
    const qIdx = raw.indexOf("?");
    const rawId = qIdx >= 0 ? raw.slice(0, qIdx).trim() : raw;
    const rawQuery = qIdx >= 0 ? raw.slice(qIdx + 1).trim() : "";
    let worldId = rawId;
    try {
      worldId = decodeURIComponent(rawId);
    } catch {}
    const params = {};
    if (rawQuery) {
      if (typeof URLSearchParams !== "undefined") {
        const sp = new URLSearchParams(rawQuery);
        for (const [k, v] of sp.entries()) {
          const key = k.trim();
          if (key && v !== "") params[key] = v;
        }
      } else {
        for (const part of rawQuery.split("&")) {
          if (!part) continue;
          const eq = part.indexOf("=");
          const kRaw = eq >= 0 ? part.slice(0, eq) : part;
          const vRaw = eq >= 0 ? part.slice(eq + 1) : "1";
          let k = kRaw,
            v = vRaw;
          try {
            k = decodeURIComponent(kRaw.replace(/\+/g, " "));
          } catch {}
          try {
            v = decodeURIComponent(vRaw.replace(/\+/g, " "));
          } catch {}
          k = k.trim();
          if (k && v !== "") params[k] = v;
        }
      }
    }
    return { worldId, params, hasParams: Object.keys(params).length > 0 };
  };

  MR.parseHashWorldId = function parseHashWorldId(hashStr) {
    return MR.parseHashRoute(hashStr).worldId;
  };

  MR.formatHashRoute = function formatHashRoute(worldId, params = null) {
    const nextId = worldId ? String(worldId).trim() : "";
    if (!nextId) return "";
    const base = "#" + encodeURIComponent(nextId);
    if (!params || typeof params !== "object") return base;
    const pairs = [];
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null || v === "") continue;
      pairs.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
    }
    return pairs.length ? base + "?" + pairs.join("&") : base;
  };

  MR.serializeDynamicParams = function serializeDynamicParams(dv = MR.dynamicView, w = MR.data) {
    if (!dv || typeof dv !== "object" || !MR.isDynamicChart(w)) return {};
    if (!MR.dynamicViewKey(dv, w)) return {};
    const geo = w?.geography || null;
    const ch = geo?.chart || w?.chart || "";
    const params = {};

    if (ch === "timeline") {
      const defProj =
        geo?.dynamic?.defaultProjection ||
        (w === MR.data ? MR.dynamicControls?.defaultProjection : "") ||
        "default";
      if (dv.projection && dv.projection !== "default" && dv.projection !== defProj) {
        params.proj = String(dv.projection);
      }
      if (dv.actor) params.actor = String(dv.actor);
      if (dv.phaseId) params.phase = String(dv.phaseId);
      if (dv.loopId) params.loop = String(dv.loopId);
      if (dv.linkFilter && dv.linkFilter !== "all") params.links = String(dv.linkFilter);
      if (dv.variantDate) params.alt = "1";
      if (dv.traceEventId) params.trace = String(dv.traceEventId);
      if (Array.isArray(dv.activeBooks) && dv.activeBooks.length) {
        params.books = dv.activeBooks.join("|");
      }
      if (Array.isArray(dv.trackIds) && dv.trackIds.length) {
        params.tracks = dv.trackIds.join(",");
      }
      if (
        Array.isArray(dv.domain) &&
        dv.domain.length === 2 &&
        Number.isFinite(dv.domain[0]) &&
        Number.isFinite(dv.domain[1])
      ) {
        params.domain = `${Math.round(dv.domain[0] * 100) / 100},${Math.round(dv.domain[1] * 100) / 100}`;
      }
      const narrowed = Boolean(params.books || params.domain || params.actor || params.tracks || params.phase || params.loop);
      if (dv.fitAxes === false) params.fit = "0";
      else if (narrowed) params.fit = "1";
      return params;
    }

    if (ch === "genealogy") {
      const mode = dv.mode && dv.mode !== "atlas" ? String(dv.mode) : "";
      if (mode) params.mode = mode;
      if (mode === "panel" && dv.panelId) params.panel = String(dv.panelId);
      if (mode === "cone" && dv.focusId) {
        params.focus = String(dv.focusId);
        if (dv.direction && dv.direction !== "both") params.dir = String(dv.direction);
        if (dv.depth != null && dv.depth !== 2) params.depth = String(dv.depth);
      }
      if (mode === "era" && dv.eraIndex != null && dv.eraIndex >= 0) {
        params.era = String(dv.eraIndex);
        if (dv.eraMode && dv.eraMode !== "cumulative") params.eramode = String(dv.eraMode);
      }
      if (dv.edgeLens && dv.edgeLens !== "all") params.lens = String(dv.edgeLens);
      if (dv.showForms) params.forms = "1";
      if (dv.dissolveErased) params.dissolve = "1";
      return params;
    }

    if (ch === "diagram") {
      if (geo?.archetype === "board" && dv.activeBooks?.length) params.books = dv.activeBooks.join("|");
      const defMode =
        geo?.dynamic?.defaultMode ||
        (w === MR.data ? MR.dynamicControls?.defaultMode : "") ||
        "all";
      if (dv.mode && dv.mode !== "all" && dv.mode !== "default" && dv.mode !== defMode) {
        params.mode = String(dv.mode);
      }
      if (dv.step != null && dv.step !== "") {
        // Keep published numbers in an append-only list of IDs, even if
        // a mark moves off the scrubber or a new cue is inserted.
        const ids = geo?.spec?.bookmarkStepIds;
        const cue = ids && geo.dynamic?.scrubber?.stops?.find(s => s.value === dv.step);
        const bookmark = cue ? ids.indexOf(cue.id) : -1;
        params.step = String(bookmark >= 0 ? bookmark : dv.step);
      }
      if (dv.lens && dv.lens !== "all") params.lens = String(dv.lens);
      if (dv.focusId) {
        params.focus = String(dv.focusId);
        if (dv.hops != null && dv.hops !== 1) params.hops = String(dv.hops);
      }
      if (Array.isArray(dv.filterIds) && dv.filterIds.length) {
        params.filters = dv.filterIds.join(",");
      }
      return params;
    }

    return params;
  };

  MR.updateUrlHash = function updateUrlHash(worldId, { replace = false, params = null, force = false, state = null } = {}) {
    if (MR._syncingHash || typeof location === "undefined") return;
    const nextId = worldId ? String(worldId) : "";
    const nextHash = MR.formatHashRoute(nextId, params);
    const cur = MR.parseHashRoute();
    const curHash = MR.formatHashRoute(cur.worldId, cur.params);
    if (!force && curHash === nextHash) return;
    const targetUrl = nextHash || (location.pathname || "") + (location.search || "");
    try {
      if (typeof history !== "undefined" && typeof history.pushState === "function") {
        if (replace) history.replaceState(state, "", targetUrl || "#");
        else history.pushState(state, "", targetUrl || "#");
        return;
      }
    } catch {
      // Fallback for restricted origins
    }
    location.hash = nextHash ? nextHash.slice(1) : "";
  };

  MR.link = function link(source, index) {
    if (!source) return "";
    let url;
    try {
      url = new URL(source);
    } catch {
      return `<p class="unlinked">${index + 1}. ${esc(source)}</p>`; // A printed citation.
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

  // Only the published site packs large JSON fields. A rejected decode
  // follows the same retry path as a failed network request.
  MR.unpack = async function unpack(record) {
    if (!record._gzip) return record;
    const bytes = Uint8Array.from(atob(record._gzip), c => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    const fields = await new Response(stream).json();
    delete record._gzip;
    return Object.assign(record, fields);
  };

  MR.hydrateWorld = function hydrateWorld(item) {
    if (!item) return item;
    if (item._url && !item._dataUrl) item._dataUrl = item._url;
    const chart = item.geography?.chart || item.chart || "land";
    const styleKey = item._styleKey || chart;
    if (!item.styles && MR.styleBank[styleKey]) {
      item.styles = MR.styleBank[styleKey];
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
      .then(MR.unpack)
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
