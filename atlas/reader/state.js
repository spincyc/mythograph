// Shared reader state, DOM references, constants, and core utilities.
var _MR = (() => {
  const map = Cartography;
  const labelsMod = AtlasLabels;
  const trips = Journeys;
  const renderer = AtlasCanvas;
  const esc = map.esc || ((s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])));
  const { world, panelCells } = map;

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

    // Display configurator & dynamic map overlays
    displayOpts: { ...DEFAULT_DISPLAY },
    activeOverlaysBySheet: new Map(),

    // Dynamic visual-forms state (Tier 1 structural + Tier 2 live playhead)
    dynamicView: null,
    dynamicPlay: { playing: false, rafId: 0, lastTs: 0, speed: 1 },
    dynamicControls: null,
    dynamicScrubOpen: false,
    inspectorTab: "explore",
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
    return Boolean((w?.companion || w?.geography?.standard >= 3) && w.geography?.chart === "genealogy" && w.books?.some(b => b.routes.length));
  };

  MR.hasBoardTours = function hasBoardTours(w = MR.data) {
    return Boolean(w?.geography?.chart === "diagram" && w.geography?.archetype === "board" && w.books?.some(b => b.routes.length));
  };

  // A timeline that is one painted line shows a tour on that line.
  MR.hasPaintedLine = function hasPaintedLine(w = MR.data) {
    return Boolean(w?.geography?.chart === "timeline" && w.geography.events?.some(e => e.label) && w.books?.some(b => b.routes.length));
  };

  // A painted or painted-structure timeline keeps fixed axes (timeline-layout sets fitAxes=false).
  MR.hasFixedTimelineAxes = function hasFixedTimelineAxes(w = MR.data) {
    const geo = w?.geography;
    return Boolean(
      geo?.chart === "timeline" &&
        (MR.hasPaintedLine(w) || MR.getCurrentGeom?.()?.course || (geo.structures && geo.structures.length > 0)),
    );
  };

  MR.hasBoardBooks = function hasBoardBooks(w = MR.data) {
    const geo = w?.geography;
    return geo?.archetype === "board" && geo.spec.some(mark => mark.books);
  };

  // "later in the same fight" at the head of a card.
  MR.capital = (t) => (t ? String(t).replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : "");

  MR.usesJourneyOverlay = function usesJourneyOverlay(w = MR.data) {
    // Tour badges belong to the full tree. A panel or cone moves the cards.
    return !MR.isDynamicChart(w) || ((MR.hasFamilyTours(w) || MR.hasPaintedLine(w)) && !MR.dynamicViewKey(MR.dynamicView, w));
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

  const ERAS = [
    { id: "antiquity", label: "Antiquity (Before 500 CE)", short: "Antiquity", match: (y) => y < 500 },
    { id: "medieval", label: "Medieval (500–1499)", short: "Medieval", match: (y) => y >= 500 && y < 1500 },
    { id: "early-modern", label: "Early Modern (1500–1799)", short: "Early Modern", match: (y) => y >= 1500 && y < 1800 },
    { id: "19th-century", label: "19th Century (1800–1899)", short: "19th c.", match: (y) => y >= 1800 && y < 1900 },
    { id: "1900-1949", label: "1900–1949", short: "1900–49", match: (y) => y >= 1900 && y < 1950 },
    { id: "1950-1979", label: "1950–1979", short: "1950–79", match: (y) => y >= 1950 && y < 1980 },
    { id: "1980-1999", label: "1980–1999", short: "1980–99", match: (y) => y >= 1980 && y < 2000 },
    { id: "2000-2009", label: "2000–2009", short: "2000–09", match: (y) => y >= 2000 && y < 2010 },
    { id: "2010-2019", label: "2010–2019", short: "2010–19", match: (y) => y >= 2010 && y < 2020 },
    { id: "2020s", label: "2020s", short: "2020s", match: (y) => y >= 2020 },
  ];
  MR.ERAS = ERAS;

  MR.formatYear = function formatYear(year, { circa = false, yearLabel = "" } = {}) {
    if (yearLabel) return yearLabel;
    if (!Number.isInteger(year)) return "";
    const prefix = circa ? "c. " : "";
    if (year < 0) return prefix + Math.abs(year) + " BCE";
    if (year < 500) return prefix + year + " CE";
    return prefix + year;
  };

  MR.eraOf = function eraOf(year) {
    for (const era of ERAS) if (era.match(year)) return era;
    return ERAS[ERAS.length - 1];
  };

  MR.genreSlug = function genreSlug(genre) {
    return String(genre || "")
      .toLowerCase()
      .replace(/&/g, " ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const LANDING_KEYS = new Set(["by", "sort", "cert", "genre", "kind", "view", "all", "q"]);
  const SHORT_PARAM_TO_KEY = {
    s: "style",
    r: "region",
    v: "visit",
    i: "item",
    e: "event",
    n: "node",
    j: "journey",
    at: "at",
    pl: "place",
    m: "mode",
    p: "proj",
    t: "step",
    f: "focus",
    a: "actor",
    l: "lens",
    pn: "panel",
    er: "era",
    em: "eramode",
    d: "dir",
    dp: "depth",
    ph: "phase",
    lp: "loop",
    lk: "links",
    tr: "trace",
    dm: "domain",
    ab: "books",
    tk: "tracks",
    fl: "filters",
    hp: "hops",
    alt: "alt",
    fm: "forms",
    ds: "dissolve",
    ft: "fit",
    ov: "overlays",
    set: "set",
    with: "with",
    withSet: "withSet",
    withOv: "withOverlays",
  };
  const KEY_TO_SHORT_PARAM = Object.fromEntries(
    Object.entries(SHORT_PARAM_TO_KEY).map(([short, key]) => [key, short]),
  );

  function safeDecode(str) {
    try {
      return decodeURIComponent(str);
    } catch {
      return str;
    }
  }

  function parseCamToken(raw) {
    const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),(\d+(?:\.\d+)?)$/.exec(String(raw || "").trim());
    if (!m) return null;
    const x = Number(m[1]), y = Number(m[2]), z = Number(m[3]);
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z) || z <= 0) return null;
    return { x, y, z };
  }

  function parseLandingPath(raw) {
    const segs = raw.split("/").filter(Boolean);
    if (!segs.length || !LANDING_KEYS.has(segs[0])) return null;
    const params = {};
    for (let i = 0; i < segs.length; i++) {
      const k = segs[i];
      if (k === "all") {
        params.scope = "all";
        continue;
      }
      if (i + 1 >= segs.length) continue;
      const val = safeDecode(segs[++i]);
      if (k === "by") params.group = val;
      else if (k === "sort") params.sort = val;
      else if (k === "genre") params.genre = val;
      else if (k === "kind") params.kind = val;
      else if (k === "view") params.view = val;
      else if (k === "q") params.q = val;
    }
    return { worldId: "library", params, cam: null, hasParams: Object.keys(params).length > 0 };
  }

  MR.parseHashRoute = function parseHashRoute(hashStr = typeof location !== "undefined" ? location.hash : "") {
    const raw = String(hashStr || "").replace(/^#\/?/, "").trim();
    if (!raw) {
      if (typeof location !== "undefined" && location.search && typeof URLSearchParams !== "undefined") {
        const sp = new URLSearchParams(location.search);
        const mapId = (sp.get("map") || "").trim();
        if (mapId) {
          const params = {};
          for (const [k, v] of sp.entries()) {
            const key = k.trim();
            if (key && key !== "map" && v !== "") params[key] = v;
          }
          const cam = params.cam ? parseCamToken(params.cam) : null;
          return { worldId: mapId, params, cam, hasParams: Object.keys(params).length > 0 || Boolean(cam), fromQuery: true };
        }
      }
      return { worldId: "", params: {}, cam: null, hasParams: false };
    }

    const qIdx = raw.indexOf("?");
    let pathPart = qIdx >= 0 ? raw.slice(0, qIdx).trim() : raw;
    const rawQuery = qIdx >= 0 ? raw.slice(qIdx + 1).trim() : "";

    // Short human-readable landing page routes: #/by/author/genre/fantasy/sort/date-asc
    if (!rawQuery) {
      const landing = parseLandingPath(pathPart);
      if (landing) return landing;
    }

    // Optional compact camera suffix: @x,y,z (e.g. #urth@680,410,2.4 or #urth/b0@680,410,2.4)
    let cam = null;
    const atIdx = pathPart.lastIndexOf("@");
    if (atIdx > 0) {
      const parsedCam = parseCamToken(pathPart.slice(atIdx + 1));
      if (parsedCam) {
        cam = parsedCam;
        pathPart = pathPart.slice(0, atIdx);
      }
    }

    const params = {};
    // Parts of the path that mean nothing here. The reader is told of them.
    const strange = [];
    let worldId = safeDecode(pathPart);

    // Compact sheet path modifiers: #<sheet-id>/b0/s:relief/r:North/i:foo
    // Leave #work/<id>, #bible/<BOOK>/<C:V>, #study/<id>, #compare/<id> untouched.
    if (pathPart.includes("/") && !/^(?:work|bible|study|compare)\//.test(pathPart)) {
      const segs = pathPart.split("/");
      worldId = safeDecode(segs[0]);
      for (let i = 1; i < segs.length; i++) {
        const seg = segs[i];
        if (!seg) continue;
        const bMatch = /^b(\d+(?:,\d+)*)$/.exec(seg);
        if (bMatch) {
          params.booksIdx = bMatch[1];
          continue;
        }
        // A volume by name. Positions stay readable, but a new link never uses one.
        if (seg.startsWith("b:")) {
          params.volumes = safeDecode(seg.slice(2));
          continue;
        }
        const colon = seg.indexOf(":");
        if (colon > 0) {
          const shortKey = seg.slice(0, colon);
          const val = safeDecode(seg.slice(colon + 1));
          const fullKey = SHORT_PARAM_TO_KEY[shortKey];
          if (fullKey && val !== "") params[fullKey] = val;
          else if (!fullKey) strange.push(safeDecode(seg));
        } else strange.push(safeDecode(seg));
      }
    }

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
          const k = safeDecode(kRaw.replace(/\+/g, " ")).trim();
          const v = safeDecode(vRaw.replace(/\+/g, " "));
          if (k && v !== "") params[k] = v;
        }
      }
    }

    if (!cam && params.cam) {
      cam = parseCamToken(params.cam);
    }

    return { worldId, params, cam, hasParams: Object.keys(params).length > 0 || Boolean(cam), ...(strange.length ? { strange } : {}) };
  };

  MR.parseHashWorldId = function parseHashWorldId(hashStr) {
    return MR.parseHashRoute(hashStr).worldId;
  };

  MR.formatLibraryHash = function formatLibraryHash(state = {}) {
    const segs = [];
    if (state.scope === "all") segs.push("all");
    if (state.group && state.group !== "none") segs.push("by/" + encodeURIComponent(state.group));
    if (state.sort && state.sort !== "title") segs.push("sort/" + encodeURIComponent(state.sort));
    if (state.genre) segs.push("genre/" + encodeURIComponent(MR.genreSlug(state.genre)));
    if (state.kind) segs.push("kind/" + encodeURIComponent(state.kind));
    if (state.view && state.view !== "grid") segs.push("view/" + encodeURIComponent(state.view));
    const q = String(state.q || "").trim();
    if (q) segs.push("q/" + encodeURIComponent(q));
    return segs.length ? "#/" + segs.join("/") : "";
  };

  MR.formatHashRoute = function formatHashRoute(worldId, params = null) {
    const nextId = worldId ? String(worldId).trim() : "";
    if (!nextId) return "";
    if (nextId === "library") return MR.formatLibraryHash(params || {});
    const base = "#" + encodeURIComponent(nextId);
    if (!params || typeof params !== "object") return base;
    const pairs = [];
    for (const [k, v] of Object.entries(params)) {
      if (v === undefined || v === null || v === "") continue;
      pairs.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
    }
    return pairs.length ? base + "?" + pairs.join("&") : base;
  };

  MR.formatShareHash = function formatShareHash() {
    if (!$("library")?.hidden || !MR.data) {
      return MR.formatLibraryHash(MR.libraryState ? MR.libraryState() : {});
    }
    const w = MR.data;
    const segs = [encodeURIComponent(w.id)];

    // Selected visit (if active)
    const activeRoute = MR.routes?.[MR.activeRoute];
    const visit = activeRoute?.visits?.[MR.current];
    if (visit?.id) {
      segs.push("v:" + encodeURIComponent(visit.id));
    } else if (MR.selectedBooks?.length && w.books?.length) {
      const volumes = MR.formatVolumes(w, MR.selectedBooks);
      if (volumes) segs.push("b:" + volumes);
      const journey = MR.usesJourneyOverlay?.(w) !== false && MR.formatJourney();
      if (journey) {
        segs.push("j:" + journey.journey);
        if (journey.at) segs.push("at:" + journey.at);
      }
    }
    if (MR.activePlace) segs.push("pl:" + MR.slug(MR.activePlace));

    // Non-default style
    const defaultStyle =
      w.geography?.preferDark && w.styles?.relief ? "relief" : Object.keys(w.styles || {})[0];
    if (MR.style && defaultStyle && MR.style !== defaultStyle) {
      segs.push("s:" + encodeURIComponent(MR.style));
    }

    // Active region
    if (MR.activeRegion) {
      segs.push("r:" + encodeURIComponent(MR.activeRegion));
    }

    // Selected diagram / timeline / genealogy mark
    const hit = !$("callout")?.hidden && MR.selectedDiagHit;
    if (hit?.item?.id) segs.push("i:" + encodeURIComponent(hit.item.id));
    else if (hit?.event?.id) segs.push("e:" + encodeURIComponent(hit.event.id));
    else if (hit?.node?.id) segs.push("n:" + encodeURIComponent(hit.node.id));

    // Non-default dynamic parameters
    if (MR.isDynamicChart?.(w)) {
      const dyn = MR.serializeDynamicParams(MR.dynamicView, w);
      for (const [k, v] of Object.entries(dyn)) {
        const shortKey = KEY_TO_SHORT_PARAM[k];
        if (shortKey && v !== undefined && v !== null && v !== "") {
          segs.push(shortKey + ":" + encodeURIComponent(String(v)));
        }
      }
    }

    function addLayers(sheet, companion = false) {
      const set = MR.activeLayerSet(sheet);
      if (set) segs.push((companion ? "withSet:" : "set:") + encodeURIComponent(set.id));
      else {
        const ids = MR.serializeOverlayParam(sheet);
        if (ids) segs.push((companion ? "withOv:" : "ov:") + ids.split(",").map(encodeURIComponent).join(","));
      }
    }
    addLayers(w);

    // Side-by-side companion sheet
    if (MR.splitActive && MR.splitSheetId) {
      segs.push("with:" + encodeURIComponent(MR.splitSheetId));
      const companion = MR.getSplitState?.().data;
      if (companion?.geography?.standard === 4) addLayers(companion, true);
    }

    // Camera framing when zoomed or panned away from default fit
    const cam = MR.getCameraView?.();
    const camSuffix = cam ? `@${cam.x},${cam.y},${cam.z}` : "";

    return "#" + segs.join("/") + camSuffix;
  };

  // ── Dynamic map overlay state & URL hash persistence ──

  MR.layerSetsFor = sheet => sheet?.geography?.standard === 4 ? sheet.geography.sets || [] : [];

  // Keep the name on the selection, outside the layer ids sent to the painters.
  // Replacing or forgetting the selection also forgets its name.
  const layerSets = new WeakMap();
  // A tour can borrow a layer. Turn off only what the tour itself turned on.
  const journeyLayers = new WeakMap();
  MR.syncJourneyLayers = function syncJourneyLayers(sheet, routes, keepLayers = false) {
    const wanted = new Set(routes.flatMap(route => route.layer_ids || []));
    const previous = journeyLayers.get(MR.activeOverlaysBySheet.get(sheet?.id));
    if (!previous && !wanted.size) return false;
    const state = MR.activeOverlaysFor(sheet);
    const borrowed = new Set();
    let changed = false;
    for (const id of previous?.borrowed || []) {
      if (wanted.has(id)) borrowed.add(id);
      else if (state[id] && !keepLayers) {
        state[id] = false;
        changed = true;
      }
    }
    for (const id of wanted) {
      if (keepLayers || previous?.wanted.has(id) || state[id]) continue;
      borrowed.add(id);
      state[id] = true;
      changed = true;
    }
    if (wanted.size) journeyLayers.set(state, { wanted, borrowed });
    else journeyLayers.delete(state);
    if (changed) layerSets.delete(state);
    return changed;
  };
  MR.activeLayerSet = (sheet = MR.data) => layerSets.get(MR.activeOverlaysBySheet.get(sheet?.id));

  MR.applyLayerSet = function applyLayerSet(sheet, set) {
    const state = MR.activeOverlaysFor(sheet);
    journeyLayers.get(state)?.borrowed.clear();
    for (const layer of sheet.geography.overlays) state[layer.id] = !!set?.layer_ids.includes(layer.id);
    if (set) layerSets.set(state, set);
    else layerSets.delete(state);
    return state;
  };

  MR.forgetLayerSet = state => layerSets.delete(state);

  MR.activeOverlaysFor = function activeOverlaysFor(sheet) {
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) return null;
    let state = MR.activeOverlaysBySheet.get(sheet.id);
    if (!state) {
      state = {};
      for (const ov of list) state[ov.id] = ov.defaultOn !== false;
      MR.activeOverlaysBySheet.set(sheet.id, state);
    }
    return state;
  };

  MR.serializeOverlayParam = function serializeOverlayParam(sheet = MR.data) {
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) return "";
    const state = MR.activeOverlaysFor(sheet);
    if (!state) return "";
    let differs = false;
    const activeIds = [];
    for (const ov of list) {
      const defOn = ov.defaultOn !== false;
      const curOn = state[ov.id] !== false;
      if (curOn !== defOn) differs = true;
      if (curOn) activeIds.push(ov.id);
    }
    if (!differs && !journeyLayers.get(state)?.wanted.size) return "";
    return activeIds.length ? activeIds.join(",") : "none";
  };

  MR.hydrateOverlaysFromParam = function hydrateOverlaysFromParam(sheet, raw, set, reset = false) {
    const list = sheet?.geography?.overlays;
    if (!Array.isArray(list) || !list.length) return null;
    if (set) return MR.applyLayerSet(sheet, set);
    const val = String(raw ?? "").trim();
    if (!val) {
      if (reset) MR.activeOverlaysBySheet.delete(sheet.id);
      return null;
    }
    const state = {};
    if (val === "none") {
      for (const ov of list) state[ov.id] = false;
    } else {
      const wanted = new Set(val.split(",").map((s) => s.trim()).filter(Boolean));
      for (const ov of list) state[ov.id] = wanted.has(ov.id);
    }
    MR.activeOverlaysBySheet.set(sheet.id, state);
    return state;
  };

  MR.syncOverlayUrlHash = function syncOverlayUrlHash({ replace = true } = {}) {
    if (!MR.data || MR._syncingHash) return;
    const route = MR.parseHashRoute?.();
    const params = route && route.worldId === MR.data.id ? { ...route.params } : {};
    const ovParam = MR.serializeOverlayParam(MR.data);
    delete params.ov;
    if (ovParam) params.overlays = ovParam;
    else delete params.overlays;
    if (MR.splitActive && MR.splitSheetId) params.with = MR.splitSheetId;
    MR.updateUrlHash(MR.data.id, { replace, params });
  };

  // ── Names that stay the same when a list is reordered ──

  MR.slug = (text) => fold(text).normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");

  // Neighbours in the published list are written as "first..last".
  MR.formatVolumes = function formatVolumes(w, books) {
    const all = w.books || [];
    const at = [...new Set(books.map((b) => all.indexOf(b)).filter((i) => i >= 0))].sort((a, b) => a - b);
    const runs = [];
    for (const i of at) {
      const run = runs.at(-1);
      if (run && i === run[1] + 1) run[1] = i;
      else runs.push([i, i]);
    }
    return runs.map(([a, b]) => b - a > 1 ? MR.slug(all[a].title) + ".." + MR.slug(all[b].title)
      : all.slice(a, b + 1).map((x) => MR.slug(x.title)).join(",")).join(",");
  };

  // Volumes named by an address. Positions from older links count the
  // published list, which grows at its end only, or the former list of a
  // sheet that was drawn again with other volumes. unknown collects the names
  // that this sheet does not have.
  MR.volumesFrom = function volumesFrom(w, { volumes, booksIdx } = {}, unknown = []) {
    const all = w?.books || [];
    if (volumes) {
      const at = (name) => all.findIndex((b) => MR.slug(b.title) === MR.slug(name));
      return [...new Set(String(volumes).split(",").flatMap((part) => {
        const names = part.split("..");
        unknown.push(...names.filter((name) => at(name) < 0));
        const [a, b = a] = names.map(at);
        return a < 0 || b < 0 ? [] : all.slice(Math.min(a, b), Math.max(a, b) + 1);
      }))];
    }
    const picks = String(booksIdx || "").split(",").filter(Boolean), former = w?.former;
    const counted = (i) => (former ? all.find((b) => b.title === former[i]) : all[i]);
    unknown.push(...picks.filter((i) => !counted(Number(i))).map((i) => former?.[Number(i)] || "number " + (Number(i) + 1)));
    return [...new Set(picks.map((i) => counted(Number(i))).filter(Boolean))];
  };

  // The journeys on show and the current stop. A stop is named by its place,
  // with a count only when the journey returns there.
  MR.formatJourney = function formatJourney() {
    const shown = (MR.routes || []).filter((r) => !r.isBranch);
    if (!shown.length) return null;
    const route = MR.routes[MR.activeRoute];
    const names = [route, ...shown.filter((r) => r !== route)].filter(Boolean).map((r) => MR.slug(r.name)).join(",");
    const stop = route?.stops[MR.current];
    if (!stop) return { journey: names };
    const nth = route.stops.slice(0, MR.current + 1).filter((s) => s === stop).length;
    return { journey: names, at: MR.slug(stop) + (nth > 1 ? "~" + nth : "") };
  };

  // The journey an address means. A name in two parts, such as "Vin / Valette",
  // answers to its first part too.
  MR.routeFor = function routeFor(routes, slug) {
    const first = (name) => String(name || "").split(/\s+(?:\/|→)\s+|\s\(/)[0];
    return routes.find((r) => MR.slug(r.name) === slug) || routes.find((r) => (r._names || r.aliases || []).some((n) => MR.slug(n) === slug)) ||
      routes.find((r) => MR.slug(first(r.name)) === slug);
  };

  MR.stopFrom = function stopFrom(route, at) {
    const [slug, nth = "1"] = String(at || "").split("~");
    let seen = 0;
    return route ? route.stops.findIndex((s) => MR.slug(s) === slug && ++seen === Number(nth)) : -1;
  };

  // ── Volumes in the order they are read ──

  const orders = new Map();

  MR.readingOrder = function readingOrder(title = MR.data?.title) {
    const shelf = (MR.shelves?.get(title) || []).filter((w) => Array.isArray(w.books));
    const key = shelf.map((w) => w.id).join();
    if (orders.get(title)?.key !== key) orders.set(title, { key, list: MythographSeries.readingOrder(shelf) });
    return orders.get(title).list;
  };

  // The position of a volume in that order, or -1.
  MR.volumeAt = function volumeAt(volume, title = MR.data?.title) {
    return MythographSeries.place(MR.readingOrder(title), volume);
  };

  MR.replaceHashRaw = function replaceHashRaw(nextHash) {
    if (MR._syncingHash || typeof location === "undefined") return;
    const targetUrl = nextHash || (location.pathname || "") + (location.search || "");
    if ((location.hash || "") === (nextHash || "")) return;
    try {
      if (typeof history !== "undefined" && typeof history.replaceState === "function") {
        history.replaceState(history.state, "", targetUrl || "#");
        return;
      }
    } catch {}
    location.hash = nextHash ? nextHash.slice(1) : "";
  };

  let shareBtnTimer = 0;
  MR.copyShareLink = function copyShareLink(btn = null) {
    const hash = MR.formatShareHash();
    MR.replaceHashRaw(hash);
    const base = typeof location !== "undefined" ? location.href.split("#")[0] : "";
    const fullUrl = base + hash;

    const confirm = () => {
      MR.showToast("Link copied", 2200);
      MR.a11y?.announce?.("Link copied");
      if (!btn) return;
      if (shareBtnTimer) clearTimeout(shareBtnTimer);
      const labelEl = btn.querySelector("span") || btn;
      const orig = btn.dataset.origLabel || labelEl.textContent;
      btn.dataset.origLabel = orig;
      labelEl.textContent = "Copied";
      btn.classList.add("is-copied");
      shareBtnTimer = setTimeout(() => {
        shareBtnTimer = 0;
        labelEl.textContent = orig;
        btn.classList.remove("is-copied");
      }, 1600);
    };

    const fallbackCopy = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = fullUrl;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        confirm();
      } catch {
        MR.showToast("Link ready in address bar.", 2400);
      }
    };

    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(fullUrl).then(confirm, fallbackCopy);
    } else {
      fallbackCopy();
    }
    return fullUrl;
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
    // Journeys, places and dynamic controls can each replace the address.
    // Read the layers of both panes at the same time as that change.
    if (nextId === MR.data?.id) {
      const companion = MR.splitActive && MR.getSplitState?.().data;
      if (MR.data.geography?.standard === 4) {
        const set = MR.activeLayerSet();
        params = { ...params, set: set?.id, overlays: set ? null : MR.serializeOverlayParam() };
        delete params.ov;
      }
      if (companion?.geography?.standard === 4 && companion.id !== nextId && companion.title === MR.data.title) {
        const set = MR.activeLayerSet(companion);
        params = { ...params, with: companion.id, withSet: set?.id, withOverlays: set ? null : MR.serializeOverlayParam(companion) };
      } else if (params?.withSet || params?.withOverlays) {
        params = { ...params, withSet: null, withOverlays: null };
      }
    }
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
