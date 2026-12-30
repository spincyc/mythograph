const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { minifyCSS } = require("../tools/build");

const ROOT = path.resolve(__dirname, "..");
const chromeCss = fs.readFileSync(path.join(ROOT, "atlas/reader/chrome.css"), "utf8");
const journeysSrc = fs.readFileSync(path.join(ROOT, "atlas/reader/journeys-ui.js"), "utf8");

function makeNode(extra = {}) {
  const classes = new Set();
  const listeners = new Map();
  return {
    hidden: false,
    style: {},
    dataset: {},
    children: [],
    scrollTop: 0,
    scrollHeight: 0,
    clientHeight: 0,
    offsetWidth: 280,
    offsetHeight: 200,
    offsetTop: 0,
    offsetLeft: 0,
    textContent: "",
    innerHTML: "",
    classList: {
      toggle(name, force) {
        const next = force === undefined ? !classes.has(name) : Boolean(force);
        if (next) classes.add(name);
        else classes.delete(name);
        return next;
      },
      contains: (name) => classes.has(name),
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
    },
    addEventListener(type, fn, opts) {
      const list = listeners.get(type) || [];
      list.push({ fn, opts });
      listeners.set(type, list);
    },
    dispatch(type, event = {}) {
      for (const { fn } of listeners.get(type) || []) fn(event);
    },
    listeners,
    contains: () => false,
    focus() {},
    setAttribute() {},
    removeAttribute() {},
    replaceChildren() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    ...extra,
  };
}

function loadJourneysHarness() {
  const nodes = {};
  const $ = (id) => (nodes[id] ??= makeNode());
  const windowListeners = new Map();
  const resizeObservers = [];

  class FakeResizeObserver {
    constructor(cb) {
      this.cb = cb;
      this.targets = [];
      resizeObservers.push(this);
    }
    observe(target) {
      this.targets.push(target);
    }
  }

  const mr = {
    $,
    trips: {
      color: () => "#1e5b53",
      estimated: () => false,
      breakBefore: () => false,
      position: () => [500, 400],
      bounds: () => [0, 0, 1400, 960],
      keys: () => [],
      letter: () => "A",
      onDisc: () => "#fff",
      deepened: () => "#142f30",
    },
    esc: (s) => String(s ?? ""),
    world: [0, 0, 1400, 960],
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    fold: (s) => String(s ?? "").toLowerCase(),
    link: (s) => String(s ?? ""),
    dom: { drawer: makeNode(), view: makeNode(), main: makeNode() },
    viewW: 1440,
    viewH: 900,
    x: 0,
    y: 0,
    scale: 1,
    fitted: 1,
    routes: [],
    activeRoute: 0,
    current: -1,
    cycles: [],
    selectedBooks: [],
    shelfItems: [],
    style: "parchment",
    data: {
      id: "test-world",
      styles: { parchment: { trim: "#6b4319", pen: "#142f30", union: "#8b3a2b" } },
      geography: { chart: "land" },
      books: [],
      places: { settlements: { Viron: [420, 310], Hamlet: [220, 180] } },
    },
    drawerInsetLeft: () => 280,
    clampBoxToWorldAndPanel: (b) => b,
    roomyBox: (b) => b,
    fit() {},
    schedule() {},
    updateUrlHash() {},
    slug: (s) => String(s).toLowerCase().replace(/\s+/g, "-"),
    findVisit: () => null,
    placeCard: (name) => `<p>${name}</p>`,
    happenings: () => [],
  };

  const ctx = vm.createContext({
    _MR: mr,
    ResizeObserver: FakeResizeObserver,
    window: {
      innerWidth: 1440,
      innerHeight: 900,
      addEventListener(type, fn, opts) {
        const list = windowListeners.get(type) || [];
        list.push({ fn, opts });
        windowListeners.set(type, list);
      },
    },
    document: { activeElement: null },
    location: { hash: "" },
    setInterval,
    clearInterval,
  });

  vm.runInContext(journeysSrc, ctx);
  mr.bindJourneyEvents();
  return { mr, $, nodes, windowListeners, resizeObservers };
}

test("chrome.css defines non-occluding warm parchment bottom fade and chevron cue gated by .has-scroll-more", () => {
  assert.match(chromeCss, /#callout\s*\{[^}]*overflow:\s*hidden;/);
  assert.match(chromeCss, /#callout::before,\s*#callout::after\s*\{[^}]*content:\s*"";[^}]*pointer-events:\s*none;[^}]*opacity:\s*0;/);
  assert.match(chromeCss, /#callout::before\s*\{[^}]*linear-gradient\([\s\S]*?transparent[\s\S]*?var\(--paper\)/);
  assert.match(chromeCss, /#callout::after\s*\{[^}]*rotate\(45deg\)/);
  assert.match(chromeCss, /#callout\.has-scroll-more::before\s*\{\s*opacity:\s*1;\s*\}/);
  assert.match(chromeCss, /#callout\.has-scroll-more::after\s*\{[^}]*opacity:\s*0\.85;/);
  assert.match(chromeCss, /@media \(max-width: 720px\)[\s\S]*?#callout::before\s*\{\s*height:\s*52px;\s*\}/);

  const minified = minifyCSS(chromeCss);
  assert.ok(minified.includes("#callout.has-scroll-more::before{opacity:1}"));
  assert.ok(minified.includes("var(--paper)"));
  assert.ok(minified.includes("pointer-events:none"));
});

test("hasCalloutOverflowBelow applies the 2px overflow and bottom thresholds cleanly", () => {
  const { mr } = loadJourneysHarness();
  assert.equal(mr.hasCalloutOverflowBelow(null), false);
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 0, scrollHeight: 400, scrollTop: 0 }), false);
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 300, scrollTop: 0 }), false);
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 302, scrollTop: 0 }), false, "within 2px tolerance");
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 303, scrollTop: 0 }), true, "overflows beyond 2px");
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 600, scrollTop: 0 }), true);
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 600, scrollTop: 297 }), true);
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 600, scrollTop: 298 }), false, "within 2px of bottom");
  assert.equal(mr.hasCalloutOverflowBelow({ clientHeight: 300, scrollHeight: 600, scrollTop: 300 }), false, "at bottom");
});

test("syncCalloutScroll reacts to scroll, <details> toggle capture, ResizeObserver, resize, openPlace, and hideVisit", () => {
  const { mr, $, windowListeners, resizeObservers } = loadJourneysHarness();
  const callout = $("callout");
  const visits = $("visits");

  // Listeners are registered cleanly: passive scroll, capture-phase toggle, ResizeObserver, and window resize.
  assert.equal(visits.listeners.get("scroll")?.[0]?.opts?.passive, true);
  assert.equal(visits.listeners.get("toggle")?.[0]?.opts, true, "toggle listener uses capture phase for non-bubbling <details>");
  assert.ok(resizeObservers.some((ro) => ro.targets.includes(visits)), "ResizeObserver watches #visits");
  assert.ok(windowListeners.get("resize")?.length >= 1, "window resize listener registered");

  // 1. Overflowing place callout starts with fade/cue enabled.
  visits.clientHeight = 420;
  visits.scrollHeight = 960;
  visits.scrollTop = 120; // stale scroll position from a prior card must reset on open
  assert.equal(mr.openPlace("Viron", { move: false }), true);
  assert.equal(callout.hidden, false);
  assert.equal(visits.scrollTop, 0);
  assert.equal(callout.classList.contains("has-scroll-more"), true);

  // 2. Scrolling to the bottom removes .has-scroll-more; scrolling back up restores it.
  visits.scrollTop = 540;
  visits.dispatch("scroll");
  assert.equal(callout.classList.contains("has-scroll-more"), false);

  visits.scrollTop = 480;
  visits.dispatch("scroll");
  assert.equal(callout.classList.contains("has-scroll-more"), true);

  // 3. Collapsing a <details class="place-volume"> so content fits removes .has-scroll-more immediately.
  visits.scrollTop = 0;
  visits.scrollHeight = 320;
  visits.dispatch("toggle");
  assert.equal(callout.classList.contains("has-scroll-more"), false);

  // 4. Expanding a <details class="place-volume"> past clientHeight re-enables .has-scroll-more.
  visits.scrollHeight = 760;
  visits.dispatch("toggle");
  assert.equal(callout.classList.contains("has-scroll-more"), true);

  // 5. Viewport resize / ResizeObserver shrinks or grows #visits dynamically.
  visits.clientHeight = 800;
  resizeObservers.find((ro) => ro.targets.includes(visits)).cb();
  assert.equal(callout.classList.contains("has-scroll-more"), false);

  visits.clientHeight = 340;
  for (const { fn } of windowListeners.get("resize")) fn();
  assert.equal(callout.classList.contains("has-scroll-more"), true);

  // 6. Switching to a short non-overflowing card leaves ZERO cue.
  visits.clientHeight = 160;
  visits.scrollHeight = 160;
  assert.equal(mr.openPlace("Hamlet", { move: false }), true);
  assert.equal(callout.classList.contains("has-scroll-more"), false);

  // 7. Hiding via #hideVisit clears .has-scroll-more even if heights remain overflowing.
  visits.clientHeight = 300;
  visits.scrollHeight = 700;
  mr.syncCalloutScroll();
  assert.equal(callout.classList.contains("has-scroll-more"), true);
  $("hideVisit").onclick();
  assert.equal(callout.hidden, true);
  assert.equal(callout.classList.contains("has-scroll-more"), false);
});
