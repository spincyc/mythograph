const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

// Exercise the reader's actual router, selection, Back and comparison handlers.
// The two tiny sheets need only a geometry index and no canvas.
function reader() {
  const noop = () => {};
  const events = {}, nodes = {}, entries = [], announcements = [];
  let focused;
  const element = () => ({
    style: {}, listeners: {}, attributes: {}, isConnected: true,
    focus() { focused = this; },
    getAttribute(key) { return this.attributes[key]; },
    setAttribute(key, value) { this.attributes[key] = value; },
    removeAttribute(key) { delete this.attributes[key]; },
    addEventListener(key, fn) { this.listeners[key] = fn; },
    showModal() { this.open = true; },
    close() { this.open = false; this.listeners.close?.(); },
    querySelector: () => null,
  });
  const $ = id => nodes[id] ||= element();
  const marks = names => names.map(name => ({ id: name.toLowerCase(), name, at: [40, 50] }));
  const sheets = [
    { id: "kin", name: "Kin", geography: { chart: "genealogy", nodes: marks(["Hector", "Priam"]) } },
    { id: "time", name: "Time", geography: { chart: "timeline", events: marks(["Duel", "Ransom"]) } },
  ].map(w => ({ ...w, title: "Iliad", books: [], places: {}, styles: { ink: {} } }));
  $("atlas-data").textContent = JSON.stringify({ worlds: sheets });
  $("main").hidden = true;
  const location = { hash: "", get href() { return "https://atlas.test/" + this.hash; } };
  const history = {
    pushState(state, _, hash) {
      this.state = state;
      location.hash = hash;
      entries.push(hash);
    },
    replaceState(state, _, hash) {
      this.state = state;
      if (hash) location.hash = entries[entries.length - 1] = hash;
    },
    back() {
      entries.pop();
      location.hash = entries.at(-1);
      this.state = null;
      this.traversal = events.popstate();
      events.hashchange({ newURL: location.href });
    },
  };
  const ctx = vm.createContext({
    Cartography: { esc: String, world: [0, 0, 1400, 960] }, AtlasLabels: {}, Journeys: {}, AtlasCanvas: {},
    location, history, URLSearchParams, ResizeObserver: class { observe() {} },
    window: { innerWidth: 1200, addEventListener(key, fn) { events[key] = fn; } },
    document: { getElementById: $, querySelector: $, addEventListener: noop },
  });
  const load = name => vm.runInContext(fs.readFileSync(require.resolve("../atlas/reader/" + name), "utf8"), ctx);
  for (const file of ["state", "dynamic-ui", "journeys-ui", "compare"]) load(file);
  const mr = ctx._MR;
  for (const key of ["initExportFormats", "bindCatalogueEvents", "bindExplorerEvents", "bindJourneyEvents",
    "bindDynamicEvents", "bindSearchEvents", "bindExportEvents", "bindViewportEvents", "watchDevicePixelRatio",
    "buildLibrary", "applyDynamicParams", "fit", "focusTimelinePlayheadOn"]) mr[key] = noop;
  function selectMap(sheet) {
    mr.data = sheet;
    mr.shelfItems = mr.shelves.get(sheet.title);
    mr.dom.main.hidden = false;
    mr.updateUrlHash(sheet.id); // An intermediate sheet address must never leak.
  }
  Object.assign(mr, {
    style: "ink", selectMap, selectCompanion: selectMap, displayShelf: selectMap,
    drawerInsetLeft: () => 0, clampBoxToWorldAndPanel: b => b, roomyBox: b => b, crossSheetActionsForCallout: () => [],
    a11y: { hit: hit => announcements.push((hit.event || hit.node).name) },
    getCurrentGeom() {
      const index = list => new Map((list || []).map(m => [m.id, m]));
      return { nodeById: index(mr.data.geography.nodes), eventById: index(mr.data.geography.events) };
    },
    comparisonsData: { atlases: [{ id: "war", title: "War", entries: ["duel", "ransom"].map(event => ({
      worldId: "time", work: "Iliad", targetLabel: event, deepLinkHash: "#time?event=" + event,
    })) }] },
  });
  load("main");
  function selected(key, name) {
    assert.equal(mr.selectedDiagHit[key].id, name.toLowerCase());
    assert.equal($("visitName").textContent, name);
    assert.equal($("callout").hidden, false);
    assert.equal(focused, $("hideVisit"));
    assert.equal(announcements.at(-1), name);
  }
  function click(index) {
    const button = $("card" + index);
    button.dataset = { cmpOpen: String(index) };
    button.textContent ||= "Open live sheet →";
    $("compareDialog").listeners.click({ target: { closest: sel => sel === "[data-cmp-open]" ? button : null } });
    return button;
  }
  function delay() {
    const load = mr.ensureWorldLoaded;
    let resume, fail;
    const gate = new Promise((resolve, reject) => { resume = resolve; fail = reject; });
    mr.ensureWorldLoaded = sheet => {
      if (sheet.id !== "time") return load(sheet);
      mr.ensureWorldLoaded = load;
      return gate;
    };
    return { resume, fail };
  }
  return { mr, $, entries, announcements, history, selected, click, delay };
}

test("a direct selection supersedes a late sheet and Back restores the original mark once", async () => {
  const { mr, entries, announcements, history, selected, delay } = reader();
  await mr.openReading("#kin?node=hector");
  const { resume } = delay();
  const pending = mr.openReading("#time?event=duel");
  mr.focusDiagramEntry({ diagNode: "priam" });
  resume();
  assert.equal(await pending, false);
  selected("node", "Priam");
  await mr.navigateCrossSheet(mr.worldsById.get("time"), null, { params: { event: "duel" } });
  selected("event", "Duel");
  assert.deepEqual(entries, ["#kin?node=hector", "#kin?node=priam", "#time?event=duel"]);
  await mr.navigateBack();
  await history.traversal;
  selected("node", "Priam");
  assert.equal(mr.navReturnStack.length, 0);
  history.back();
  await history.traversal;
  selected("node", "Hector");
  assert.deepEqual(entries, ["#kin?node=hector"]);
  assert.deepEqual(announcements, ["Hector", "Priam", "Duel", "Priam", "Hector"]);
});

const settle = () => new Promise(resolve => setImmediate(resolve));

test("a comparison stays open through a failed load and only the latest card commits", async () => {
  const { mr, $, entries, history, selected, click, delay } = reader();
  await mr.openReading("#kin?node=hector");
  await mr.openCompare("war");
  const dialog = $("compareDialog");
  const failed = delay();
  const first = click(0);
  assert.equal(dialog.open, true);
  assert.equal(dialog.getAttribute("aria-busy"), "true");
  assert.match(first.textContent, /Loading/);
  failed.fail(new Error("offline"));
  await settle();
  assert.equal(dialog.open, true);
  assert.equal(dialog.getAttribute("aria-busy"), undefined);
  assert.match($("compareError").textContent, /retry/);
  assert.match(first.textContent, /Open/);
  assert.equal(mr.navReturnStack.length, 0);
  selected("node", "Hector");

  const old = delay();
  click(0);
  const latest = delay();
  const second = click(1);
  old.resume();
  await settle();
  assert.equal(dialog.open, true);
  assert.match(second.textContent, /Loading/);
  assert.deepEqual(entries, ["#kin?node=hector"]);
  latest.resume();
  await settle();
  assert.equal(dialog.open, false);
  assert.equal(history.state, null);
  assert.equal(mr.navReturnStack.at(-1).entryIdx, 1);
  assert.deepEqual(entries, ["#kin?node=hector", "#time?event=ransom"]);
  selected("event", "Ransom");
});
