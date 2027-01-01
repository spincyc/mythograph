"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");

function loadCrosslink() {
  const src = fs.readFileSync(path.join(ROOT, "atlas/reader/crosslink.js"), "utf8");
  const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const MR = { fold, shelfItems: [] };
  const sandbox = { window: { _MR: MR }, _MR: MR, Map, Set, Array, Object, Math, Number, String, Boolean };
  vm.runInNewContext(src, sandbox, { filename: "atlas/reader/crosslink.js" });
  return MR;
}

function loadStateModule(extraGlobals = {}) {
  const src = fs.readFileSync(path.join(ROOT, "atlas/reader/state.js"), "utf8");
  const sandbox = {
    Cartography: { world: [0, 0, 1400, 960], panelCells: () => null },
    AtlasLabels: {},
    Journeys: {},
    AtlasCanvas: {},
    MythographSeries: { readingOrder: () => [], place: () => -1 },
    document: { getElementById: () => null, querySelector: () => null },
    window: { devicePixelRatio: 1, innerWidth: 1280 },
    location: { hash: "", pathname: "/", search: "", href: "https://example.test/" },
    history: { state: null, replaceState() {}, pushState() {} },
    URLSearchParams,
    URL,
    Blob,
    Map,
    Set,
    Array,
    Object,
    Math,
    Number,
    String,
    Boolean,
    RegExp,
    JSON,
    encodeURIComponent,
    decodeURIComponent,
    setTimeout,
    clearTimeout,
    ...extraGlobals,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(src + "\n;globalThis.__MR = _MR;", sandbox, { filename: "atlas/reader/state.js" });
  return sandbox.__MR;
}

// Lightweight interactive DOM shim for testing split.js & explorer.js keyboard/cleanup flows
function makeMiniDom() {
  const byId = new Map();
  const docListeners = new Map();
  const winListeners = new Map();

  function makeEl(tag, id = "") {
    const attrs = new Map();
    const classes = new Set();
    const listeners = new Map();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id,
      hidden: false,
      tabIndex: 0,
      textContent: "",
      dataset: {},
      style: {
        _props: new Map(),
        setProperty(k, v) { this._props.set(k, v); },
        removeProperty(k) { this._props.delete(k); },
        getPropertyValue(k) { return this._props.get(k) || ""; },
      },
      width: 640,
      height: 480,
      children,
      parentNode: null,
      get className() { return [...classes].join(" "); },
      set className(v) {
        classes.clear();
        for (const token of String(v || "").split(/\s+/).filter(Boolean)) classes.add(token);
      },
      classList: {
        add(c) { classes.add(c); },
        remove(c) { classes.delete(c); },
        toggle(c, f) { if (f === undefined) { if (classes.has(c)) classes.delete(c); else classes.add(c); } else if (f) classes.add(c); else classes.delete(c); },
        contains(c) { return classes.has(c); },
      },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatchEvent(ev) {
        ev.currentTarget = el;
        if (!ev.target) ev.target = el;
        for (const fn of listeners.get(ev.type) || []) fn(ev);
      },
      click() {
        const ev = { type: "click", target: el, stopPropagation() {}, preventDefault() {} };
        if (typeof el.onclick === "function") el.onclick(ev);
        el.dispatchEvent(ev);
      },
      focus() { doc.activeElement = el; },
      scrollIntoView() {},
      contains(target) {
        if (target === el) return true;
        return children.some((c) => c.contains?.(target));
      },
      append(...nodes) {
        for (const n of nodes) {
          if (typeof n === "object" && n) {
            n.parentNode = el;
            children.push(n);
          }
        }
      },
      replaceChildren(...nodes) {
        children.length = 0;
        el.append(...nodes);
      },
      querySelector(sel) {
        return el.querySelectorAll(sel)[0] || null;
      },
      querySelectorAll(sel) {
        const out = [];
        const visit = (node) => {
          for (const ch of node.children || []) {
            if (sel === '[role="option"]' && ch.getAttribute("role") === "option") out.push(ch);
            else if (sel.startsWith(".") && ch.classList?.contains(sel.slice(1))) out.push(ch);
            visit(ch);
          }
        };
        visit(el);
        return out;
      },
      getBoundingClientRect() { return { left: 0, top: 0, width: 640, height: 480 }; },
      setPointerCapture() {},
      getContext() {
        return {
          save() {}, restore() {}, setTransform() {}, clearRect() {}, translate() {}, scale() {},
          beginPath() {}, rect() {}, roundRect() {}, clip() {}, drawImage() {}, strokeRect() {},
          fill() {}, stroke() {}, moveTo() {}, lineTo() {}, fillText() {},
          measureText(t) { return { width: String(t).length * 7 }; },
        };
      },
    };
    if (id) byId.set(id, el);
    return el;
  }

  const doc = {
    activeElement: null,
    getElementById: (id) => byId.get(id) || null,
    createElement: (tag) => makeEl(tag),
    createTextNode: (t) => ({ textContent: String(t) }),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of docListeners.get(ev.type) || []) fn(ev);
    },
  };

  const win = {
    innerWidth: 1280,
    devicePixelRatio: 1,
    document: doc,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
  };

  // Seed core split DOM nodes
  makeEl("div", "stage");
  makeEl("aside", "drawer");
  makeEl("div", "splitHandle").hidden = true;
  const splitPane = makeEl("section", "splitPane");
  splitPane.hidden = true;
  const roleSpan = makeEl("span");
  roleSpan.classList.add("split-pane-role");
  splitPane.append(roleSpan);
  const picker = makeEl("div", "splitSheetSelect");
  const sheetBtn = makeEl("button", "splitSheetBtn");
  sheetBtn.setAttribute("aria-expanded", "false");
  sheetBtn.append(makeEl("span", "splitSheetLabel"));
  const sheetMenu = makeEl("div", "splitSheetMenu");
  sheetMenu.hidden = true;
  picker.append(sheetBtn, sheetMenu);
  splitPane.append(picker);
  makeEl("div", "splitOverlayBar").hidden = true;
  makeEl("div", "splitOverlayNoteBar").hidden = true;
  makeEl("div", "splitPeerNotice").hidden = true;
  makeEl("div", "splitViewport");
  makeEl("canvas", "splitBaseCanvas");
  makeEl("canvas", "splitOverlayCanvas");
  makeEl("canvas", "splitHoverCanvas");
  makeEl("button", "splitBtn");
  makeEl("button", "splitFollow");
  makeEl("button", "splitSwap");
  makeEl("button", "splitClose");
  makeEl("button", "splitZoomIn");
  makeEl("button", "splitZoomOut");
  makeEl("button", "splitZoomFit");
  makeEl("span", "splitZoomPct");
  makeEl("div", "overlayBar").hidden = true;
  makeEl("div", "overlayNoteBar").hidden = true;
  makeEl("nav", "mapSwitch");
  makeEl("button", "sheetMenuBtn");

  return { doc, win, byId, makeEl };
}

test("crosslink resolves timeline events to map coordinates across direct IDs, within_id ancestry, and multiple maps", () => {
  const MR = loadCrosslink();
  const timeline = {
    id: "epic-timeline",
    title: "Epic",
    tier: "timeline",
    geography: {
      chart: "timeline",
      events: [
        { id: "ev-city", name: "Trial in the Tower", place_ids: ["matachin-tower"], actors: ["severian"], roles: { severian: "protagonist" } },
        { id: "ev-whorl", name: "Vision on Sun Street", place_ids: ["sun-street-manteion"], actors: ["silk"], roles: { silk: "protagonist" } },
      ],
    },
  };
  const worldMap = {
    id: "world-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "land" },
    places: {
      settlements: { Nessus: { at: [774, 624], major: true } },
      ids: { Nessus: "nessus" },
      within: { "matachin-tower": "citadel-of-nessus", "citadel-of-nessus": "nessus" },
    },
  };
  const cityMap = {
    id: "city-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "land", survey: true },
    places: {
      settlements: { "Matachin Tower": { at: [840, 600] } },
      ids: { "Matachin Tower": "matachin-tower" },
      within: { "matachin-tower": "nessus" },
    },
  };
  const whorlCutaway = {
    id: "whorl-map",
    title: "Epic",
    tier: "atlas",
    geography: { chart: "elevation" },
    places: {
      settlements: { Viron: { at: [420, 540] } },
      ids: { Viron: "viron" },
      within: { "sun-street-manteion": "viron" },
    },
  };
  const shelf = [timeline, worldMap, cityMap, whorlCutaway];
  MR.shelfItems = shelf;
  MR.buildShelfCrossIndex(shelf);

  // Default split partner from timeline -> primary continental land map
  assert.equal(MR.defaultSplitPartner(timeline, shelf).id, "world-map");
  // Default split partner from map -> Tier 1 timeline
  assert.equal(MR.defaultSplitPartner(worldMap, shelf).id, "epic-timeline");

  // Ancestor resolution via within_id chain: matachin-tower -> citadel-of-nessus -> nessus on world-map!
  const onWorld = MR.resolveEventOnSheet(timeline.geography.events[0], worldMap, [
    { name: "Severian", entity_id: "severian", stops: ["Nessus"], _origIdx: 0 },
  ]);
  assert.equal(onWorld.places.length, 1);
  assert.equal(onWorld.places[0].name, "Nessus");
  assert.deepEqual([onWorld.places[0].x, onWorld.places[0].y], [774, 624]);
  assert.ok(onWorld.routeIndices.has(0), "participating character route should highlight");
  assert.equal(onWorld.otherSheets[0].sheet.id, "city-map");

  // Cross-world event on world-map -> reports whorl-map in otherSheets & bestCompanionMapForEvent switches cleanly!
  const whorlEv = timeline.geography.events[1];
  const missOnWorld = MR.resolveEventOnSheet(whorlEv, worldMap, []);
  assert.equal(missOnWorld.places.length, 0);
  assert.equal(missOnWorld.otherSheets.length, 1);
  assert.equal(missOnWorld.otherSheets[0].sheet.id, "whorl-map");
  assert.equal(MR.bestCompanionMapForEvent(whorlEv, worldMap).id, "whorl-map");

  // Reverse resolution: hovering Nessus on world-map highlights ev-city (which happened inside matachin-tower!)
  const rev = MR.resolvePlaceOnTimeline("Nessus", worldMap, timeline);
  assert.ok(rev.eventIds.has("ev-city"));
  assert.ok(!rev.eventIds.has("ev-whorl"));
});

test("crosslink prioritizes place_ids[0] over generic land-before-elevation tie-breaking", () => {
  const MR = loadCrosslink();
  const timeline = {
    id: "solar-cycle-timeline",
    title: "Solar Cycle",
    tier: "timeline",
    geography: {
      chart: "timeline",
      events: [
        {
          id: "sc-whorl-launch",
          name: "Whorl Launched Under Typhon",
          place_ids: ["mainframe-pylon", "red-sun-dream-shore"],
          present_ids: ["typhon"],
        },
      ],
    },
  };
  const urthMap = {
    id: "urth",
    title: "Solar Cycle",
    tier: "atlas",
    geography: { chart: "land" },
    places: { settlements: { Nessus: { at: [774, 624] } }, ids: { Nessus: "nessus" } },
  };
  const blueGreenMap = {
    id: "blue-and-green",
    title: "Solar Cycle",
    tier: "atlas",
    geography: { chart: "land" },
    places: {
      settlements: { "Red Sun Dream Shore": { at: [310, 420] } },
      ids: { "Red Sun Dream Shore": "red-sun-dream-shore" },
    },
  };
  const whorlCutaway = {
    id: "the-whorl",
    title: "Solar Cycle",
    tier: "atlas",
    geography: { chart: "elevation" },
    places: {
      settlements: { "Mainframe Pylon": { at: [700, 180] } },
      ids: { "Mainframe Pylon": "mainframe-pylon" },
    },
  };

  const shelf = [timeline, urthMap, blueGreenMap, whorlCutaway];
  MR.shelfItems = shelf;
  MR.buildShelfCrossIndex(shelf);

  const ev = timeline.geography.events[0];
  const fromUrth = MR.resolveEventOnSheet(ev, urthMap, []);
  assert.equal(fromUrth.places.length, 0);
  assert.equal(fromUrth.otherSheets[0].sheet.id, "the-whorl", "place_ids[0] (mainframe-pylon on The Whorl) must outrank land map Blue & Green");
  assert.equal(fromUrth.otherSheets[1].sheet.id, "blue-and-green");
  assert.equal(MR.bestCompanionMapForEvent(ev, urthMap).id, "the-whorl");
  assert.equal(MR.bestCompanionMapForEvent(ev, blueGreenMap).id, "the-whorl", "even from secondary-place map, bestCompanionMapForEvent prefers primary place sheet");
});

test("ov: URL hash roundtrip parses, serializes non-default overlays, and hydrates activeOverlaysBySheet", () => {
  const fakeLibrary = { hidden: true };
  const MR = loadStateModule({
    document: {
      getElementById: (id) => (id === "library" ? fakeLibrary : null),
      querySelector: () => null,
    },
  });

  const coldfire = {
    id: "coldfire",
    name: "Erna",
    title: "Coldfire",
    styles: { parchment: {}, relief: {} },
    books: [],
    geography: {
      chart: "land",
      overlays: [
        { id: "earth-fae", label: "Earth-Fae currents", defaultOn: false },
        { id: "canopy", label: "The Canopy", defaultOn: false },
        { id: "tectonic-rifts", label: "Tectonic rifts", defaultOn: false },
      ],
    },
  };
  MR.data = coldfire;
  MR.style = "parchment";

  // 1. Default state omits ov:
  assert.equal(MR.serializeOverlayParam(coldfire), "");
  assert.equal(MR.formatShareHash(), "#coldfire");

  // 2. Parse compact ov: + with: route
  const parsed = MR.parseHashRoute("#coldfire/ov:earth-fae,canopy/with:coldfire-timeline");
  assert.equal(parsed.worldId, "coldfire");
  assert.equal(parsed.params.overlays, "earth-fae,canopy");
  assert.equal(parsed.params.with, "coldfire-timeline");
  assert.equal(parsed.strange, undefined, "ov: must be recognized in SHORT_PARAM_TO_KEY (never strange)");

  // 3. Hydrate into activeOverlaysBySheet and roundtrip through formatShareHash()
  MR.hydrateOverlaysFromParam(coldfire, parsed.params.overlays);
  const state = MR.activeOverlaysFor(coldfire);
  assert.deepEqual({ ...state }, { "earth-fae": true, canopy: true, "tectonic-rifts": false });
  assert.equal(MR.serializeOverlayParam(coldfire), "earth-fae,canopy");
  assert.equal(MR.formatShareHash(), "#coldfire/ov:earth-fae,canopy");

  // 4. Sheets with defaultOn:true turning all off serialize as ov:none and roundtrip back to all false
  const defOnSheet = {
    id: "default-on-map",
    styles: { parchment: {} },
    books: [],
    geography: { chart: "land", overlays: [{ id: "front", label: "Front", defaultOn: true }] },
  };
  MR.data = defOnSheet;
  MR.activeOverlaysFor(defOnSheet).front = false;
  assert.equal(MR.serializeOverlayParam(defOnSheet), "none");
  assert.equal(MR.formatShareHash(), "#default-on-map/ov:none");
  MR.activeOverlaysBySheet.clear();
  const parsedNone = MR.parseHashRoute("#default-on-map/ov:none");
  MR.hydrateOverlaysFromParam(defOnSheet, parsedNone.params.overlays);
  assert.equal(MR.activeOverlaysFor(defOnSheet).front, false);

  // 5. Verify main.js openReading hydrates overlays BEFORE selectCompanion / displayShelf renders
  const mainSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/main.js"), "utf8");
  const hydrateIdx = mainSrc.indexOf("MR.hydrateOverlaysFromParam?.(target");
  const displayIdx = mainSrc.indexOf("MR.displayShelf(target", hydrateIdx);
  assert.ok(hydrateIdx > 0 && displayIdx > hydrateIdx, "openReading must hydrate activeOverlaysBySheet before rendering");
});

test("#splitSheetMenu keyboard navigation, Escape via hasOpenPopover/closePopovers, closeSplit cleanup & badge de-overlap", () => {
  const { doc, win, byId } = makeMiniDom();
  const rafTimers = new Map();
  let nextRaf = 1;
  let canceledRafs = [];
  let clearedTimeouts = [];
  let nextTimeout = 100;
  let syncDynCalls = 0;
  let urlUpdates = [];
  let primaryPeers = [];

  const timeline = {
    id: "sc-tl",
    name: "Timeline",
    title: "Solar Cycle",
    styles: { parchment: { font: { face: "Georgia" }, pen: "#111" } },
    geography: { chart: "timeline", events: [] },
  };
  const urth = {
    id: "urth",
    name: "Urth",
    title: "Solar Cycle",
    styles: { parchment: { font: { face: "Georgia" }, pen: "#111" } },
    geography: { chart: "land", overlays: [{ id: "front", label: "Front", note: "Northern border", defaultOn: false }] },
    places: { settlements: { Nessus: { at: [774, 624] } }, ids: { Nessus: "nessus" } },
  };
  const whorl = {
    id: "the-whorl",
    name: "The Whorl",
    title: "Solar Cycle",
    styles: { parchment: { font: { face: "Georgia" }, pen: "#111" } },
    geography: { chart: "elevation" },
    places: { settlements: { Viron: { at: [420, 540] } }, ids: { Viron: "viron" } },
  };

  const MR = {
    $: (id) => doc.getElementById(id),
    clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
    world: [0, 0, 1400, 960],
    map: { prepareWorld: () => ({ roadGeoms: [], laneGeoms: [], lineGeoms: [], peaks: [], trees: [] }) },
    labelsMod: { layout: () => null },
    renderer: {
      renderBasePlate() {},
      drawLabelsLayer() {},
      renderHoverLayer() {},
      hitTest: () => null,
    },
    data: urth,
    style: "parchment",
    shelfItems: [timeline, urth, whorl],
    displayOpts: { terrain: true, settlements: true, titles: true, zoomLandmarks: true },
    defaultSplitPartner: () => timeline,
    shortMapLabel: (w) => w.name,
    isDynamicChart: (w = MR.data) => w?.geography?.chart === "timeline",
    syncDynamicUrlHash: () => { syncDynCalls++; },
    parseHashRoute: () => ({ worldId: MR.data.id, params: {} }),
    updateUrlHash: (id, opts) => { urlUpdates.push({ id, opts }); },
    setPrimaryPeerHighlights: (peer) => { primaryPeers.push(peer); },
    resolvePlaceOnTimeline: (name) => ({ eventIds: new Set([`ev-${name}`]), label: name }),
    updateViewMetrics() {},
    fit() {},
    schedule() {},
    setDrawerCollapsed() {},
  };

  const splitSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/split.js"), "utf8");
  const sandbox = {
    window: { ...win, _MR: MR },
    _MR: MR,
    document: doc,
    requestAnimationFrame: (fn) => { const id = nextRaf++; rafTimers.set(id, fn); return id; },
    cancelAnimationFrame: (id) => { canceledRafs.push(id); rafTimers.delete(id); },
    setTimeout: () => nextTimeout++,
    clearTimeout: (id) => { clearedTimeouts.push(id); },
    performance: { now: () => 0 },
    Map, WeakMap, Set, Array, Object, Math, Number, String, Boolean,
  };
  vm.runInNewContext(splitSrc, sandbox, { filename: "atlas/reader/split.js" });

  // Open split view (primary = urth [non-dynamic], partner = timeline)
  assert.equal(MR.openSplit("sc-tl"), true);
  assert.equal(MR.splitActive, true);
  const btn = byId.get("splitSheetBtn");
  const menu = byId.get("splitSheetMenu");
  assert.equal(menu.hidden, true);

  // 1. ArrowDown on #splitSheetBtn opens menu and focuses selected option
  btn.dispatchEvent({ type: "keydown", key: "ArrowDown", preventDefault() {}, stopPropagation() {} });
  assert.equal(menu.hidden, false);
  assert.equal(btn.getAttribute("aria-expanded"), "true");
  assert.equal(MR.isSplitSheetMenuOpen(), true);
  const opts = menu.querySelectorAll('[role="option"]');
  assert.equal(opts.length, 2);
  assert.equal(doc.activeElement, opts[0], "selected option receives focus on open");

  // 2. ArrowDown / End / Home / ArrowUp move focus through listbox options
  menu.dispatchEvent({ type: "keydown", key: "ArrowDown", preventDefault() {}, stopPropagation() {} });
  assert.equal(doc.activeElement, opts[1]);
  assert.equal(opts[1].tabIndex, 0);
  assert.equal(opts[0].tabIndex, -1);

  menu.dispatchEvent({ type: "keydown", key: "Home", preventDefault() {}, stopPropagation() {} });
  assert.equal(doc.activeElement, opts[0]);

  menu.dispatchEvent({ type: "keydown", key: "End", preventDefault() {}, stopPropagation() {} });
  assert.equal(doc.activeElement, opts[1]);

  // 3. Escape closes menu and returns focus to #splitSheetBtn
  menu.dispatchEvent({ type: "keydown", key: "Escape", preventDefault() {}, stopPropagation() {} });
  assert.equal(menu.hidden, true);
  assert.equal(btn.getAttribute("aria-expanded"), "false");
  assert.equal(doc.activeElement, btn);

  // 4. Enter on second option switches split sheet to The Whorl WITHOUT calling syncDynamicUrlHash on non-dynamic Pane A
  btn.dispatchEvent({ type: "keydown", key: "ArrowDown", preventDefault() {}, stopPropagation() {} });
  menu.dispatchEvent({ type: "keydown", key: "End", preventDefault() {}, stopPropagation() {} });
  syncDynCalls = 0;
  menu.dispatchEvent({ type: "keydown", key: "Enter", preventDefault() {}, stopPropagation() {} });
  assert.equal(MR.splitSheetId, "the-whorl");
  assert.equal(menu.hidden, true);
  assert.equal(doc.activeElement, btn);
  assert.equal(syncDynCalls, 0, "must not call syncDynamicUrlHash unconditionally on non-dynamic sheets");

  // 5. Tab closes menu cleanly
  btn.dispatchEvent({ type: "keydown", key: "Enter", preventDefault() {}, stopPropagation() {} });
  assert.equal(menu.hidden, false);
  menu.dispatchEvent({ type: "keydown", key: "Tab", preventDefault() {}, stopPropagation() {} });
  assert.equal(menu.hidden, true);

  // 6. closeSplit() cancels raf & settleTimer, clears anim/pointers/tap, hides menu/notice/overlays, and zeros canvases
  const sp = MR.getSplitState();
  sp.raf = 77;
  sp.settleTimer = 88;
  sp.anim = { t0: 0 };
  sp.pointers.set(1, { x: 10, y: 10 });
  sp.tap = { x: 10, y: 10 };
  menu.hidden = false;
  byId.get("splitPeerNotice").hidden = false;
  byId.get("splitBaseCanvas").width = 1200;
  byId.get("splitBaseCanvas").height = 800;
  byId.get("splitOverlayCanvas").width = 1200;
  byId.get("splitOverlayCanvas").height = 800;
  byId.get("splitHoverCanvas").width = 1200;
  byId.get("splitHoverCanvas").height = 800;

  MR.closeSplit();
  assert.ok(canceledRafs.includes(77), "closeSplit cancels SP.raf");
  assert.ok(clearedTimeouts.includes(88), "closeSplit clears SP.settleTimer");
  assert.equal(sp.anim, null);
  assert.equal(sp.pointers.size, 0);
  assert.equal(sp.tap, null);
  assert.equal(menu.hidden, true);
  assert.equal(byId.get("splitPeerNotice").hidden, true);
  assert.equal(byId.get("splitBaseCanvas").width, 0);
  assert.equal(byId.get("splitBaseCanvas").height, 0);
  assert.equal(byId.get("splitOverlayCanvas").width, 0);
  assert.equal(byId.get("splitHoverCanvas").width, 0);

  // 7. Pane B click-pinning keeps Pane A peer highlight across pointermove/pointerleave until cleared by clicking empty space
  let mockHit = { kind: "settlement", settlement: { name: "Nessus" } };
  MR.renderer.hitTest = () => mockHit;
  MR.data = timeline;
  assert.equal(MR.openSplit("urth"), true);
  const vp = byId.get("splitViewport");
  primaryPeers.length = 0;
  vp.dispatchEvent({ type: "pointerdown", button: 0, pointerId: 1, clientX: 50, clientY: 50 });
  vp.dispatchEvent({ type: "pointerup", button: 0, pointerId: 1, clientX: 50, clientY: 50 });
  assert.ok(primaryPeers.at(-1)?.eventIds?.has("ev-Nessus"), "clicking a place in Pane B pins highlight on Pane A");
  mockHit = null;
  vp.dispatchEvent({ type: "pointermove", pointerId: 99, clientX: 120, clientY: 120 });
  assert.ok(primaryPeers.at(-1)?.eventIds?.has("ev-Nessus"), "hovering empty space preserves click-pinned highlight");
  vp.dispatchEvent({ type: "pointerleave" });
  assert.ok(primaryPeers.at(-1)?.eventIds?.has("ev-Nessus"), "pointerleave preserves click-pinned highlight");
  vp.dispatchEvent({ type: "pointerdown", button: 0, pointerId: 2, clientX: 120, clientY: 120 });
  vp.dispatchEvent({ type: "pointerup", button: 0, pointerId: 2, clientX: 120, clientY: 120 });
  assert.equal(primaryPeers.at(-1), null, "clicking empty space in Pane B clears pinned highlight");

  // 8. swapSplit() clears MR.primaryPeerHighlights and calls MR.onPrimarySelectChange(null), and "Switch map" hides #splitPeerNotice even when selectedDiagHit is null
  let primarySelectCleared = 0;
  let swappedTo = null;
  MR.data = timeline;
  MR.openSplit("urth");
  MR.selectCompanion = (w) => { swappedTo = w; MR.data = w; };
  const origOnPrimarySelect = MR.onPrimarySelectChange;
  MR.onPrimarySelectChange = (h) => { if (h === null) primarySelectCleared++; return origOnPrimarySelect(h); };
  primaryPeers.length = 0;
  MR.swapSplit();
  assert.equal(swappedTo.id, "urth");
  assert.equal(MR.splitSheetId, "sc-tl");
  assert.equal(primaryPeers.at(-1), null, "swapSplit clears MR.primaryPeerHighlights");
  assert.ok(primarySelectCleared >= 1, "swapSplit notifies onPrimarySelectChange(null)");

  // Switch map button hides #splitPeerNotice cleanly even when MR.selectedDiagHit is null
  MR.data = timeline;
  MR.selectedDiagHit = null;
  MR.openSplit("urth");
  MR.resolveEventOnSheet = () => ({ places: [], otherSheets: [{ sheet: whorl, places: [{ name: "Viron" }] }] });
  MR.onPrimaryHoverChange({ kind: "tevent", event: { id: "e1", name: "Vision" } });
  const noticeEl = byId.get("splitPeerNotice");
  assert.equal(noticeEl.hidden, false, "peer notice appears when event is on another map");
  const switchBtn = noticeEl.querySelector(".split-notice-btn");
  assert.ok(switchBtn);
  switchBtn.click();
  assert.equal(noticeEl.hidden, true, "clicking Switch map hides #splitPeerNotice even when selectedDiagHit is null");
  assert.equal(MR.splitSheetId, "the-whorl");

  // 9. Accessible overlay note strip appears when toggling an overlay ON and can be dismissed/re-opened on touch/desktop
  MR.data = urth;
  MR.closeSplit();
  MR.renderPrimaryOverlayBar();
  const ovBar = byId.get("overlayBar");
  const ovNoteBar = byId.get("overlayNoteBar");
  assert.equal(ovBar.hidden, false);
  assert.equal(ovNoteBar.hidden, true, "overlay note bar stays hidden at rest when overlays are off");
  const pill = ovBar.querySelector(".overlay-pill");
  assert.ok(pill);
  pill.click();
  assert.equal(ovNoteBar.hidden, false, "toggling overlay ON surfaces its note text accessibly");
  const closeNote = ovNoteBar.querySelector(".overlay-note-close");
  assert.ok(closeNote);
  closeNote.click();
  assert.equal(ovNoteBar.hidden, true, "overlay note strip can be dismissed cleanly");
  const noteToggle = ovBar.querySelector(".overlay-note-toggle");
  assert.ok(noteToggle);
  noteToggle.click();
  assert.equal(ovNoteBar.hidden, false, "overlay note toggle re-opens notes for touch/keyboard users");

  // 10. De-overlap pinned multi-place badges (Sun Street Manteion & Sun Street Palaestra)
  const colliding = [
    { x: 350, y: 500, w: 140, h: 20, idealY: 500, belowPinY: 560, anchorX: 420, anchorY: 540, primary: true, txt: "Sun Street Manteion" },
    { x: 356, y: 506, w: 140, h: 20, idealY: 506, belowPinY: 566, anchorX: 426, anchorY: 546, primary: false, txt: "Sun Street Palaestra" },
  ];
  const laid = MR._deoverlapPeerBadges(colliding, [0, 0, 1400, 960], 4);
  assert.equal(laid.length, 2);
  const [a, b] = laid;
  const overlapX = a.x < b.x + b.w + 4 && a.x + a.w + 4 > b.x;
  const overlapY = a.y < b.y + b.h + 4 && a.y + a.h + 4 > b.y;
  assert.ok(!(overlapX && overlapY), "colliding companion badges must be separated vertically without overlap");
});

test("splitHitAt, focusDiagramEntry, #hideVisit, explorer popovers, and responsive CSS invariants hold", () => {
  const splitSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/split.js"), "utf8");
  const journeysSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/journeys-ui.js"), "utf8");
  const explorerSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/explorer.js"), "utf8");
  const splitCss = fs.readFileSync(path.join(ROOT, "atlas/reader/split.css"), "utf8");
  const chromeCss = fs.readFileSync(path.join(ROOT, "atlas/reader/chrome.css"), "utf8");

  assert.match(splitSrc, /function splitHitAt[\s\S]{0,450}\bgeom\b[\s\S]{0,120}\bsettlements:\s*true/);
  assert.doesNotMatch(splitSrc, /diagramGeom\s*:/, "splitHitAt must pass geom, not diagramGeom");
  assert.match(splitSrc, /AtlasDiagram\.buildScene/, "getSplitGeom builds scene for Pane B diagrams");
  assert.match(journeysSrc, /function focusMark[\s\S]+?MR\.onPrimarySelectChange\?\.\(hit\)/, "focusDiagramEntry fires onPrimarySelectChange");
  assert.match(journeysSrc, /\$\("hideVisit"\)\.onclick[\s\S]{0,450}MR\.hoveredHit = null[\s\S]{0,120}MR\.onPrimarySelectChange\?\.\(null\)/);
  assert.match(explorerSrc, /function hasOpenPopover[\s\S]{0,200}isSplitSheetMenuOpen/);
  assert.match(explorerSrc, /function closePopovers[\s\S]{0,200}closeSplitSheetMenu/);
  assert.match(explorerSrc, /MR\.primaryPeerHighlights = null;\s*MR\.onPrimarySelectChange\?\.\(null\);/);

  // CSS stacking, horizontal overlay bars, horizontal mobile handle, dock-also wrap & mobile split toggle
  assert.match(splitCss, /\.split-pane-head\s*\{[^}]*z-index:\s*20;/);
  assert.match(splitCss, /\.split-overlay-bar\s*\{[^}]*flex-wrap:\s*nowrap;[^}]*overflow-x:\s*auto;[^}]*z-index:\s*5;/);
  assert.match(splitCss, /\.split-peer-notice\s*\{[^}]*position:\s*relative;/);
  assert.doesNotMatch(splitCss, /\.split-peer-notice\s*\{[^}]*top:\s*46px/);
  assert.match(splitCss, /\.dock-also\s*\{[^}]*flex-wrap:\s*wrap;/);
  assert.match(splitCss, /@media \(max-width: 1023px\)[\s\S]*?\.split-handle::after\s*\{\s*width:\s*36px;\s*height:\s*2px;/);
  assert.doesNotMatch(splitCss, /@media \(max-width: 720px\)[\s\S]*?\.split-btn\s*\{\s*display:\s*none;/);
  assert.match(chromeCss, /#callout\s*\{[^}]*max-height:/);
});

test("the opening hunt frames all three crosses and turns on the sights only with the tour", () => {
  const [sheet] = require("../tools/data").compile({ ids: ["treasure-island"], reliefTier: "none" }).worlds;
  const trips = require("../atlas/journeys");
  const MR = loadStateModule({ Journeys: trips });
  MR.data = sheet;
  MR.cycles = sheet.books;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "atlas/reader/journeys-ui.js"), "utf8"), { _MR: MR });
  const routes = MR.buildMergedCatalog(sheet.books).routes;
  const hunt = routes.find(r => r.name === "Flint’s three red crosses & bearings");
  const jim = routes.find(r => r.name === "Jim Hawkins");
  const marks = sheet.geography.overlays.find(layer => layer.id === "flints-bearings");
  assert.deepEqual(Array.from(hunt.layer_ids || []), [marks.id]);
  const [x, y, w, h] = trips.bounds(sheet, [hunt]);
  const points = [...marks.markers.map(m => m.at), ...marks.lines.flatMap(l => l.points)];
  for (const [u, v] of points) assert.ok(u > x && u < x + w && v > y && v < y + h);
  const state = MR.activeOverlaysFor(sheet);
  assert.equal(state[marks.id], false);
  state["currents-tides"] = true;
  MR.syncJourneyLayers(sheet, [hunt]);
  assert.equal(state[marks.id], true);
  assert.equal(state["currents-tides"], true);
  const clear = trips.journeyMarkers(sheet, [hunt], state, 1);
  assert.deepEqual(clear, marks.markers);
  assert.deepEqual(trips.journeyMarkers(sheet, [jim], state, 1), []);
  assert.deepEqual(trips.journeyMarkers(sheet, [hunt], {}, 1), []);
  MR.syncJourneyLayers(sheet, [jim]);
  assert.equal(state[marks.id], false);
  state[marks.id] = true;
  MR.syncJourneyLayers(sheet, [hunt]);
  MR.syncJourneyLayers(sheet, []);
  assert.equal(state[marks.id], true, "keep a layer that was on before the tour");
  const off = MR.hydrateOverlaysFromParam(sheet, "none");
  MR.syncJourneyLayers(sheet, [hunt], true);
  assert.equal(off[marks.id], false, "respect an explicit link with the marks turned off");
});
