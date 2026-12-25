const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { bibleIndex } = require("../tools/bible");
const voyages = require("../data/comparisons.json").atlases.find((a) => a.id === "voyages");

// Run the actual router and comparison event handlers with a minimal reader shell.
function reader({ inline = false, bible = true, historyState = null } = {}) {
  const noop = () => {};
  const callbacks = {};
  const dialog = () => ({
    open: false,
    showModal() { this.open = true; },
    close() {
      this.open = false;
      this.onclose?.();
      this.listeners.close?.();
    },
    listeners: {},
    addEventListener(name, callback, options) {
      this.listeners[name] = (...args) => {
        if (options?.once) delete this.listeners[name];
        return callback(...args);
      };
    },
    setAttribute: noop,
    replaceChildren: noop,
  });
  const elements = {
    "atlas-data": { textContent: JSON.stringify(bible ? { bible: bibleIndex() } : {}) },
    "bible-data": inline ? { textContent: JSON.stringify("<body></body>") } : null,
    bibleDialog: dialog(), openBible: {}, compareDialog: dialog(),
    compareBody: { querySelector: () => null }, library: { hidden: false },
  };
  const location = { pathname: "/index.html", search: "", hash: "", assign(url) { this.destination = url; } };
  const history = {
    state: historyState,
    replaceState(state, title, url) {
      this.state = state;
      if (url) location.hash = "";
    },
  };
  const ctx = vm.createContext({
    Cartography: { esc: String }, AtlasLabels: {}, Journeys: {}, AtlasCanvas: {},
    location, history, window: { addEventListener: (key, fn) => { callbacks[key] = fn; } },
    document: {
      getElementById: (id) => elements[id], createElement: () => ({ focus: noop }),
      querySelector: () => null, addEventListener: noop,
    },
    ResizeObserver: class { observe() {} },
  });
  const run = (name) => vm.runInContext(fs.readFileSync(path.join(__dirname, "../atlas/reader", name + ".js"), "utf8"), ctx);
  run("state");
  const mr = ctx._MR;
  for (const key of ["initExportFormats", "bindCatalogueEvents", "bindExplorerEvents", "bindJourneyEvents",
    "bindSearchEvents", "bindExportEvents", "bindViewportEvents", "watchDevicePixelRatio", "buildLibrary"]) mr[key] = noop;
  mr.comparisonsData = { atlases: [voyages] };
  mr.pushNavReturn = (snap) => mr.navReturnStack.push(snap);
  run("compare");
  run("main");
  return {
    ...elements, callbacks, mr, location, history,
    route(hash) { location.hash = hash; return callbacks.hashchange(); },
    openCreek() {
      const button = { dataset: { cmpOpen: "3" } };
      elements.compareDialog.listeners.click({ target: { closest: (sel) => sel === "[data-cmp-open]" ? button : null } });
    },
  };
}

test("Bible hashes delegate only valid verses in the bundled Douay-Rheims index", async () => {
  const r = reader();
  const opened = [];
  r.mr.openBible = (...args) => opened.push(args);
  for (const target of ["ACT/27:39", "ACT/27:44", "ACT/27:45", "ACT/0:1", "ACT/29:1", "ACT/1:0", "ZZZ/1:1", "ACT/27:39/x"]) {
    await r.route("#bible/" + target);
  }
  assert.deepEqual(opened, [["ACT", "27:39"], ["ACT", "27:44"]]);
  const limited = reader({ bible: false });
  // A build without the Bible says that the page is not there, and opens nothing.
  let notices = 0;
  limited.mr.notice = () => { notices++; };
  await limited.route("#bible/ACT/27:39");
  assert.equal(notices, 1);
});

test("comparison badges distinguish inferred and unclassified evidence and filter on explicit primary", async () => {
  const r = reader();
  const entries = ["inferred", undefined, "other", "primary"].map((evidence) => ({ ...voyages.entries[3], evidence }));
  r.mr.comparisonsData = { atlases: [{ ...voyages, entries }] };
  await r.mr.openCompare("voyages");
  assert.match(r.compareBody.innerHTML, /cmp-ev-badge inferred">Inferred</);
  assert.equal(r.compareBody.innerHTML.match(/>Unclassified</g).length, 2);
  await r.mr.openCompare("voyages", { primaryOnly: true });
  assert.deepEqual(r.compareBody.innerHTML.match(/data-cmp-entry-card="\d+"/g), ['data-cmp-entry-card="3"']);
  assert.match(r.compareBody.innerHTML, /cmp-ev-badge primary">Primary</);
});

test("closing the Bible or going Back restores the creek card and filters exactly once", async () => {
  const opts = { query: "creek", domain: voyages.domain, primaryOnly: true };
  for (const inline of [true, false]) {
    const r = reader({ inline, historyState: { other: 1 } });
    r.mr.navReturnStack.push({ kind: "sheet" });
    await r.mr.openCompare("voyages", opts);
    r.openCreek();
    assert.equal(r.compareDialog.open, false);
    const snap = r.mr.navReturnStack.at(-1);
    assert.equal(snap.entryIdx, 3);
    for (const key of Object.keys(opts)) assert.equal(snap[key], opts[key]);
    if (inline) {
      assert.equal(r.bibleDialog.open, true);
      r.bibleDialog.close();
    } else {
      assert.equal(r.location.destination, "bible.html#ACT/27:39");
      const fresh = reader({ historyState: structuredClone(r.history.state) });
      await Promise.resolve();
      assert.match(fresh.compareBody.innerHTML, /is-recent is-hit" data-cmp-entry-card="3"/);
      assert.equal(fresh.mr.navReturnStack.length, 0);
      r.callbacks.pageshow({ persisted: true });
      assert.equal(r.history.state.other, 1);
      assert.equal(r.history.state.compareReturn, undefined);
    }
    assert.equal(r.compareDialog.open, true);
    assert.match(r.compareBody.innerHTML, /is-recent is-hit" data-cmp-entry-card="3"/);
    r.compareDialog.close();
    if (inline) r.bibleDialog.close();
    else r.callbacks.pageshow({ persisted: true });
    assert.equal(r.compareDialog.open, false);
    assert.equal(r.mr.navReturnStack.length, 1);
  }
});
