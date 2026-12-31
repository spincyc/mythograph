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
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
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
    innerWidth: 1400, navigator: {}, location, history: { pushState: write, replaceState: write },
    URLSearchParams, fetch: () => new Promise(() => {}), requestAnimationFrame: () => 1, cancelAnimationFrame() {},
  });
  context.window = context;
  for (const file of ["state", "compositor", "journeys-ui", "dynamic-ui", "split", "main"]) {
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
  return { mr, $, location, context };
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

test("the cache, the sharp drawing and label picking all cross a depth together", () => {
  // Widths where multiplying and dividing by the fitted scale loses a fraction.
  for (const [chart, width, depth] of [["timeline", 223, 1.6], ["timeline", 255, 2.8], ["land", 298, 2.4], ["elevation", 240, 6]]) {
    const w = sheet(chart), { mr } = reader(w);
    const fitted = width / 1400;
    w.layout = { interactiveLabelBase: 0.36 };
    Object.assign(mr, { style: "ink", fitted, scale: fitted * (depth - 0.001), viewW: 390, viewH: 800 });
    const below = mr.computePlateKey(null);
    mr.scale = fitted * depth;
    assert.notEqual(mr.computePlateKey(null), below);
    const draws = [], labels = [];
    mr.map.prepareWorld = () => ({});
    mr.trips.lit = () => [];
    mr.renderer.renderBasePlate = (canvas, data, style, relief, opts) => draws.push(opts.zoomRatio);
    mr.labelsMod.layout = (c, places, box, scale, opts) => { labels.push(opts.zoomRatio); };
    const ctx = new Proxy({}, { get: () => () => {} });
    mr.dom.overlayCanvas.getContext = mr.dom.baseCanvas.getContext = () => ctx;
    mr.commitFrame();
    mr.renderSharpBase();
    assert.deepEqual(draws, [depth, depth]);
    assert.deepEqual(labels, [depth]);
    if (chart === "timeline") assert.equal(mr.hitOpts().zoomRatio, depth);
  }
});

test("an intermediate detail can also disappear at its own depth", () => {
  const w = sheet("land"), { mr } = reader(w);
  w.geography.engraving = [{ minZoom: 2.1, maxZoom: 2.3 }];
  const pane = { data: w, scale: 2.19, fitted: 1 };
  assert.equal(mr.plateDepth(pane), 2.1);
  pane.scale = 2.3;
  assert.equal(mr.plateDepth(pane), 2.3);
});

test("a narrow crop preserves the camera's depth for both art and lettering", () => {
  const { sheet: exportSheet } = require("../atlas/journeys");
  const w = sheet("land"), depths = [];
  w.layout = { printLabelBase: 0.24 };
  const p = {
    c: {}, geom: {},
    terrainAt(box, zoom) { depths.push(zoom); return ""; },
    labelsLayout(box, scale, opts) { depths.push(opts.zoomRatio); },
    labelsAt: () => "",
  };
  exportSheet(w, p, [12, 12, 140, 240], "Detail", [], 480, [], { preserveCrop: true, zoomRatio: 2.4 });
  assert.deepEqual(depths, [2.4, 2.4]);
});

test("an addressed set on a table opens at the phone reading scale", async () => {
  const w = sheet("timeline");
  w.geography.events = [];
  const { mr } = reader(w);
  let opened = 0;
  mr.openOnPhone = () => opened++;
  await mr.openReading("#timeline?set=approach");
  assert.equal(opened, 1);
});

test("a change of timeline projection keeps phone text at its opening scale", () => {
  for (const [standard, width] of [[4, 390], [3, 390], [4, 1280]]) {
    const w = sheet("timeline", standard);
    w.geography.events = [];
    const { mr, context } = reader(w);
    context.innerWidth = width;
    let frame;
    mr.openOnPhone = () => { frame = "crop"; };
    mr.fit = () => { frame = "world"; };
    mr.updateDynamicView({ projection: "theaters" }, { silentUI: true, skipUrlSync: true, refit: true });
    assert.equal(frame, standard === 4 && width === 390 ? "crop" : "world");
  }
});
