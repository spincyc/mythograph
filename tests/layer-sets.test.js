const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function sheet(chart, standard = 4) {
  return {
    id: chart, title: "Soundings", name: chart, styles: { ink: {} }, books: [],
    geography: {
      chart, standard,
      overlays: ["ebb", "shoal", "channel"].map(id => ({ id, label: id, defaultOn: false, note: id })),
      sets: [
        { id: "approach", label: "Approach", layer_ids: ["ebb", "shoal"], note: "Passage at low tide." },
        { id: "passage", label: "Passage", layer_ids: ["shoal", "channel"] },
      ],
    },
  };
}

// Use the real navigation and buttons with a small in-memory shelf.
function reader(...sheets) {
  const nodes = {};
  const element = () => ({
    children: [], hidden: false, dataset: {}, style: { setProperty() {}, removeProperty() {} },
    classList: { add() {}, remove() {}, contains: () => false },
    append(...children) { this.children.push(...children); },
    replaceChildren() { this.children = []; }, setAttribute(k, v) { this[k] = v; },
    querySelector: () => null, addEventListener() {},
  });
  const $ = id => id === "atlas-data" || id === "splitViewport" ? null : nodes[id] ??= element();
  $("library").hidden = true;
  const location = { hash: "#" + sheets[0].id };
  const write = (_, __, hash) => { location.hash = hash; };
  const context = vm.createContext({
    Cartography: { world: [0, 0, 1400, 960] }, AtlasCanvas: {}, Journeys: {}, AtlasLabels: {},
    document: { getElementById: $, querySelector: $, createElement: element, createTextNode: String },
    innerWidth: 1400, location, history: { pushState: write, replaceState: write },
    URLSearchParams, fetch: () => new Promise(() => {}), requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  });
  context.window = context;
  for (const file of ["state", "journeys-ui", "dynamic-ui", "split", "main"]) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, "../atlas/reader", file + ".js"), "utf8"), context);
  }
  const mr = context._MR;
  mr.shelfItems = sheets;
  mr.data = sheets[0];
  mr.shelves.set(mr.data.title, sheets);
  for (const w of sheets) mr.worldsById.set(w.id, w);
  mr.ensureWorldLoaded = async () => {};
  mr.showToast = mr.applyDynamicParams = mr.resetDynamicView = () => {};
  mr.renderPrimaryOverlayBar();
  return { mr, $, location };
}

test("sets replace all layers together and edits keep the remaining layers in the address", () => {
  const { mr, $, location } = reader(sheet("land"));
  const button = id => $("overlayBar").children.find(b => b.dataset.setId === id || b.dataset.overlayId === id);
  assert.equal(mr.overlayMaskFor(mr.data), "000");
  button("approach").onclick();
  assert.equal(mr.overlayMaskFor(mr.data), "110");
  assert.equal(location.hash, "#land?set=approach");
  assert.equal($("overlayNoteBar").children[0].children.length, 3);
  button("passage").onclick();
  assert.equal(mr.overlayMaskFor(mr.data), "011");
  assert.equal(button("approach")["aria-pressed"], "false");
  assert.equal(button("passage")["aria-pressed"], "true");
  assert.equal(button("channel")["aria-pressed"], "true");
  button("shoal").onclick();
  assert.equal(button("passage")["aria-pressed"], "false");
  assert.equal(location.hash, "#land?overlays=channel");
  assert.equal(mr.formatShareHash(), "#land/ov:channel");
  button("passage").onclick();
  button("passage").onclick();
  assert.equal(mr.overlayMaskFor(mr.data), "000");
  assert.equal(location.hash, "#land");
});

test("addresses restore named sets on every form, then restore the bare plate", async () => {
  for (const form of ["land", "elevation", "stars", "timeline", "genealogy", "diagram"]) {
    const { mr, location } = reader(sheet(form));
    assert.ok(await mr.openReading("#" + form + "?set=approach"));
    assert.equal(mr.overlayMaskFor(mr.data), "110");
    assert.equal(location.hash, "#" + form + "?set=approach");
    const shared = mr.formatShareHash();
    assert.equal(shared, "#" + form + "/set:approach");
    assert.equal(await mr.openReading("#" + form + "?set=missing"), false);
    assert.equal(mr.overlayMaskFor(mr.data), "110");
    await mr.openReading("#" + form, { fromHash: true });
    assert.equal(mr.overlayMaskFor(mr.data), "000");
    await mr.openReading(shared, { fromHash: true });
    assert.equal(mr.overlayMaskFor(mr.data), "110");
    if (mr.isDynamicChart()) {
      mr.syncDynamicUrlHash();
      assert.equal(location.hash, "#" + form + "?set=approach");
    }
  }
});

test("the two panes restore and change their layers independently", async () => {
  const timeline = sheet("timeline"), map = sheet("land");
  const { mr, $, location } = reader(timeline, map);
  assert.ok(await mr.openReading("#timeline?set=passage&with=land&withSet=approach"));
  assert.equal(mr.overlayMaskFor(timeline), "011");
  assert.equal(mr.overlayMaskFor(map), "110");
  const saved = mr.formatShareHash();
  assert.equal(saved, "#timeline/set:passage/with:land/withSet:approach");
  $("splitOverlayBar").children.find(b => b.dataset.overlayId === "shoal").onclick();
  assert.equal(mr.parseHashRoute(location.hash).params.withSet, undefined);
  assert.equal(mr.parseHashRoute(location.hash).params.withOverlays, "ebb");
  assert.equal(mr.overlayMaskFor(timeline), "011");
  await mr.openReading(saved, { fromHash: true });
  assert.equal(mr.overlayMaskFor(map), "110");
  mr.closeSplit();
  assert.equal(location.hash, "#timeline?set=passage");
});

test("older sheets keep their individual overlay controls and links", () => {
  const { mr, $ } = reader(sheet("land", 3));
  assert.ok(!$("overlayBar").children.some(b => b.dataset.setId));
  $("overlayBar").children.find(b => b.dataset.overlayId === "ebb").onclick();
  assert.equal(mr.formatShareHash(), "#land/ov:ebb");
});
