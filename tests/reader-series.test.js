const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("../tools/data");
const { series } = require("../atlas/reader/progress");
const AtlasTimelineLayout = require("../atlas/render/timeline-layout");
const AtlasGenealogy = require("../atlas/render/genealogy");
const AtlasDiagram = require("../atlas/render/diagram");

const { worlds } = library({
  ids: ["coldfire", "coldfire-genealogy", "coldfire-timeline", "coldfire-phase",
    "wizard-knight-mythgarthr", "wizard-knight-worlds", "wizard-knight-genealogy", "wizard-knight-timeline", "wizard-knight-oaths"],
  vectorOnly: true, reliefTier: "none",
});
const world = id => worlds.find(w => w.id === id);
const coldfire = worlds.filter(w => w.title === world("coldfire").title);
const source = file => fs.readFileSync(path.join(__dirname, "../atlas/reader", file), "utf8");

function memory(start = {}) {
  const kept = { ...start };
  return { kept, getItem: k => kept[k] ?? null, setItem: (k, v) => { kept[k] = String(v); } };
}

// The reader's own modules, without a page.
function reader(id, { storage = memory(), files = ["state.js", "journeys-ui.js", "visits.js", "dynamic-ui.js"], nodes = {}, ...more } = {}) {
  const $ = key => nodes[key] ??= { style: {}, dataset: {}, classList: { toggle() {}, contains: () => false, add() {}, remove() {} },
    setAttribute() {}, removeAttribute() {}, focus() {}, replaceChildren() {}, querySelector: () => null, querySelectorAll: () => [], insertAdjacentHTML() {} };
  const context = vm.createContext({
    Cartography: {}, AtlasCanvas: {}, AtlasLabels: {}, Journeys: require("../atlas/journeys"),
    AtlasTimelineLayout, AtlasGenealogy, AtlasDiagram, URLSearchParams, MythographSeries: series, localStorage: storage, console,
    window: { innerWidth: 1360, innerHeight: 900 }, setTimeout, clearTimeout,
    document: { getElementById: $, querySelector: () => null, addEventListener() {} }, ...more,
  });
  for (const file of files) vm.runInContext(source(file), context);
  const MR = context._MR;
  for (const w of worlds) {
    MR.shelves.set(w.title, [...(MR.shelves.get(w.title) || []), w]);
    MR.worldsById.set(w.id, w);
  }
  MR.data = world(id);
  MR.shelfItems = MR.shelves.get(MR.data.title);
  MR.chartKeyFor = w => w.geography.chart || "land";
  MR.indexPeople?.(MR.shelfItems);
  return MR;
}

test("the reading order is the one the timeline states, not the order of events", () => {
  assert.deepEqual(series.readingOrder(coldfire),
    ["Black Sun Rising", "When True Night Falls", "Crown of Shadows", "Dominion", "Nightborn: Coldfire Rising"]);
});

test("after the first volume no form shows what later volumes tell", () => {
  const order = series.readingOrder(coldfire);
  const [map, tree, timeline, board] = ["coldfire", "coldfire-genealogy", "coldfire-timeline", "coldfire-phase"]
    .map(id => series.maskWorld(world(id), order, 0));
  assert.deepEqual(map.books.map(b => b.title), ["Black Sun Rising"]);
  assert.ok(!Object.hasOwn(map.places.settlements, "Mercia"));
  const names = timeline.geography.events.map(e => e.name);
  assert.ok(names.length > 3 && names.length < 15, String(names.length));
  for (const spoiler of ["River Lethe sealed", "Lopescu founds Mercia"]) assert.ok(!names.includes(spoiler), spoiler);
  const tarrant = tree.geography.nodes.find(n => n.name === "Gerald Tarrant");
  assert.equal(tarrant.note, "");
  assert.ok(tarrant._later, "says where more is told");
  const here = new Set(tree.geography.nodes.map(n => n.id));
  assert.ok(tree.geography.edges.every(e => here.has(e.from) && here.has(e.to)));
  assert.ok(board._closed);
  for (const era of timeline.geography.eras) assert.notEqual(era.label, "When True Night Falls");
  assert.ok(timeline.geography.axis.ticks.every(t => t.t < 330), "the axis stops with the told events");
  // Nothing of a hidden event or person is left in any text of the copies.
  const text = JSON.stringify([map, tree, timeline].map(({ _from, ...w }) => w));
  for (const word of ["Shaitan self-sacrifice", "Lethe sealed", "Undying Prince"]) assert.ok(!text.includes(word), word);
});

test("the original stays whole, and the last volume shows everything", () => {
  const order = series.readingOrder(coldfire), full = world("coldfire-timeline");
  const before = full.geography.events.length;
  series.maskWorld(full, order, 0);
  assert.equal(full.geography.events.length, before);
  assert.equal(series.maskWorld(full, order, order.length - 1).geography.events.length, before);
});

test("the choice is kept per series, and refused or damaged storage shows everything", () => {
  const storage = memory();
  const MR = reader("coldfire", { storage });
  assert.equal(MR.readThrough(), null);
  assert.equal(MR.shown(MR.data), MR.data);
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  assert.equal(MR.readThrough().index, 0);
  assert.equal(MR.readThrough(world("wizard-knight-mythgarthr").title), null);
  const again = reader("coldfire", { storage });
  assert.equal(again.readThrough().volume, "Black Sun Rising");
  assert.equal(again.shown(again.data).books.length, 1);
  assert.equal(reader("coldfire", { storage: memory({ [series.KEY]: "{not json" }) }).readThrough(), null);
  const refused = { getItem() { throw Error("denied"); }, setItem() { throw Error("denied"); } };
  const blocked = reader("coldfire", { storage: refused });
  blocked.saveReadThrough(blocked.data.title, "Black Sun Rising");
  assert.equal(blocked.readThrough().index, 0, "still holds for this visit");
});

test("Damien is followed only to events where he is present", () => {
  const MR = reader("coldfire");
  const damien = MR.data.books.find(b => b.title === "When True Night Falls").routes.find(r => r.name === "Damien Vryce");
  MR.routes = [damien];
  const found = MR.presentEvents({ entity_id: [damien.entity_id].flat(), names: new Set(["damien vryce"]), label: damien.name }, world("coldfire-timeline"));
  assert.ok(found.length > 5);
  assert.ok(!found.some(e => e.name === "Lopescu founds Mercia"), "seven centuries before his birth");
});

test("one person is found on every other sheet by id, whatever each sheet calls them", () => {
  const MR = reader("wizard-knight-mythgarthr");
  const able = MR.data.books[0].routes.find(r => r.name === "Sir Able of the High Heart");
  MR.routes = [able];
  const rows = MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [able] }).join("\n");
  assert.match(rows, /data-xref-node="[^"]+"/);
  assert.match(rows, /data-xref-event="[^"]+"/);
  assert.match(rows, /data-xref-world="wizard-knight-oaths" data-xref-item=/);
  assert.match(rows, /^<button type="button"/, "each one is a button, so the keyboard reaches it");

  // From the tree back to the map.
  MR.data = world("wizard-knight-genealogy");
  const node = MR.data.geography.nodes.find(n => [n.entity_id].flat().some(id => [able.entity_id].flat().includes(id)));
  assert.notEqual(node.name, able.name);
  assert.match(MR.crossSheetActionsForCallout({ kind: "gnode", node }).join("\n"), /data-xref-world="wizard-knight-mythgarthr"/);
});

test("a sheet without ids still links by name", () => {
  const MR = reader("coldfire");
  const strip = w => ({ ...w, books: w.books.map(b => ({ ...b, routes: b.routes.map(({ entity_id, ...r }) => r) })),
    geography: { ...w.geography, nodes: w.geography.nodes?.map(({ entity_id, ...n }) => n) } });
  const old = coldfire.map(strip);
  MR.shelves.set(MR.data.title, old);
  MR.shelfItems = old;
  MR.data = old.find(w => w.id === "coldfire");
  const damien = MR.data.books.flatMap(b => b.routes).find(r => r.name === "Damien Vryce");
  assert.match(MR.crossSheetActionsForCallout({ kind: "stop", visibleRoutes: [damien] }).join(), /data-xref-node="damien-vryce"/);
});

test("a place tells what happens there by volume, and only as far as the reader has read", () => {
  const MR = reader("coldfire");
  assert.equal(MR.placeNamed(MR.data, "jaggonath"), "Jaggonath");
  const all = MR.placeCard("Jaggonath");
  assert.match(all, /Black Sun Rising/);
  assert.match(all, /Damien Vryce/);
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  MR.shelfItems = MR.shelfItems.map(MR.shown);
  MR.data = MR.shown(MR.data);
  assert.equal(MR.placeNamed(MR.data, "mercia"), "");
  assert.doesNotMatch(MR.placeCard("Jaggonath"), /Crown of Shadows|Nightborn/);
});

test("search finds a place once as a place, and leaves out later volumes", async () => {
  const nodes = { query: { value: "mercia", removeAttribute() {}, setAttribute() {} } };
  const MR = reader("coldfire", { nodes, files: ["state.js", "journeys-ui.js", "visits.js", "dynamic-ui.js", "search.js"] });
  Object.assign(MR, { worlds, atlasData: {}, searchFilterTitle: MR.data.title, ensureWorldLoaded: async w => w });
  MR.document = null;
  nodes["tours-data"] = null;
  MR.searchIndex = coldfire.flatMap(item => [
    ...item.books.flatMap(b => b.routes.flatMap(r => [...new Set(r.stops)].map(stop =>
      ({ item, label: stop, type: "Visit", b, r, stop, term: MR.fold(stop) })))),
    ...(item.geography.events || []).map(e => ({ item, label: e.name, type: "Event", term: MR.fold(e.name) })),
  ]);
  await MR.search();
  const places = MR.searchMatches.filter(h => h.type === "Place" && h.label === "Mercia");
  assert.equal(places.length, 1);
  assert.ok(MR.searchMatches.some(h => h.label === "Lopescu founds Mercia"));
  MR.saveReadThrough(MR.data.title, "Black Sun Rising");
  await MR.search();
  assert.deepEqual(Array.from(MR.searchMatches, h => h.label), []);
  nodes.query.value = "jaggonath";
  await MR.search();
  assert.ok(MR.searchMatches.some(h => h.type === "Place" && h.label === "Jaggonath"));
});

test("a relationship card gives its passage and sources", () => {
  const nodes = {};
  const MR = reader("coldfire-genealogy", { nodes });
  Object.assign(MR, { viewW: 1360, viewH: 800, x: 0, y: 0, scale: 1, drawerInsetLeft: () => 0, style: Object.keys(world("coldfire-genealogy").styles)[0], updateUrlHash() {} });
  const g = MR.data.geography;
  const edge = g.edges.find(e => e.refs?.length && e.locator && g.nodes.some(n => n.id === e.from));
  assert.ok(edge, "the sheet carries sources on its lines");
  const geom = { nodes: g.nodes, edges: g.edges, unions: g.unions };
  MR.openDiagramCallout({ kind: "gedge", edge: { ...edge, _idx: 0, mid: [100, 100] }, geom }, { announce: false });
  const html = nodes.visits.innerHTML;
  assert.ok(html.includes(MR.esc(edge.locator)), html);
  assert.match(html, /Source/);
});

test("both text faces are asked for, and their arrival measures and paints again", async () => {
  const main = source("main.js");
  const body = main.slice(main.indexOf("const fonts = document.fonts;"), main.indexOf("}\n", main.indexOf('fonts.addEventListener?.("loadingdone"')) + 2);
  assert.ok(body.length > 200);
  const asked = [], calls = [];
  let arrive, later;
  const fonts = { load: face => { asked.push(face); return new Promise(r => { arrive = r; }); }, addEventListener: (type, f) => { later = f; } };
  const MR = { dom: { main: { hidden: false } }, data: {}, rendered: { valid: true }, lastLabelKey: "old", clearPlateCache: () => calls.push("plate"), schedule: () => calls.push("paint") };
  vm.runInNewContext(body, { MR, document: { fonts }, AtlasCanvas: { clearCaches: () => calls.push("text") }, Cartography: {}, Promise });
  assert.ok(asked.some(f => /italic/.test(f)) && asked.some(f => /^700/.test(f)), asked.join());
  assert.deepEqual(calls, [], "the first paint does not wait");
  later();
  assert.deepEqual(calls, ["text", "plate", "paint"]);
  assert.equal(MR.lastLabelKey, "");
  assert.equal(MR.rendered.valid, false);
  arrive();
});
