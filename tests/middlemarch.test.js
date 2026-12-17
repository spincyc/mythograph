const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { compile } = require("../tools/data");
const { crosses } = require("../tools/kit/tree");
const map = require("../atlas/cartography");
const tree = require("../atlas/render/genealogy");
const trips = require("../atlas/journeys");

const [sheet] = compile({ spec: require.resolve("../data/middlemarch/map.json") }).worlds;
const g = sheet.geography;
const geom = map.prepareWorld(sheet);
const person = id => geom.nodeById.get(id);
const pair = (a, b) => g.unions.find(u => u.partners.includes(a) && u.partners.includes(b));
const tie = (a, b) => g.edges.find(e => e.from === a && e.to === b);

test("Will descends from both Julia and Mrs Dunkirk, through different parents", () => {
  assert.equal(tie("mother", "julia").kind, "kin");
  assert.equal(tie("mother", "casaubon").kind, "parent");
  assert.deepEqual(pair("julia", "pole").children, ["father"]);
  assert.deepEqual(pair("dunkirk", "widow").children, ["sarah"]);
  assert.deepEqual(pair("father", "sarah").children, ["will"]);
  assert.equal(pair("widow", "bulstrode").kind, "secret");
  assert.equal(pair("widow", "bulstrode").children, undefined);
  assert.deepEqual(pair("bulstrode", "harriet").children, ["daughters"]);
  assert.deepEqual(pair("dorothea", "will").children, ["heir", "second"]);
  assert.equal(pair("casaubon", "dorothea").children, undefined);
});

test("Featherstone’s two wives connect him to Mary and Fred, and Rigg stands above their marriage", () => {
  assert.equal(tie("caleb", "aunt-mary").kind, "kin");
  assert.equal(tie("aunt-fred", "lucy").kind, "kin");
  assert.equal(pair("aunt-mary", "peter").children, undefined);
  assert.equal(pair("peter", "aunt-fred").children, undefined);
  assert.equal(tie("peter", "rigg").certainty, "inferred");
  assert.equal(tie("raffles", "rigg").label, "stepfather");
  assert.equal(tie("raffles", "bulstrode").kind, "bond");
  assert.equal(tie("raffles", "bulstrode").label, "blackmail");
  assert.match(person("mary").note, /Farebrother/);
  const [x, y] = pair("mary", "fred").at;
  assert.equal(x, person("rigg").at[0]);
  assert.ok(person("rigg").at[1] < y);
  assert.equal(person("mary").at[1], y);
  assert.equal(person("fred").at[1], y);
});

test("the two bands fit 45 cards with at least 16 units of space and at most three crossings", () => {
  assert.equal(geom.nodes.length, 45);
  assert.equal(geom.bands.length, 2);
  for (const [i, a] of geom.nodes.entries()) {
    for (const b of geom.nodes.slice(i + 1)) {
      const r = a._rect, s = b._rect;
      const gap = Math.max(r.x - s.x - s.w, s.x - r.x - r.w, r.y - s.y - s.h, s.y - r.y - r.h);
      assert.ok(gap >= 16, a.name + " / " + b.name);
    }
  }
  const lines = [...geom.edges, ...geom.unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = lines.flatMap(({ pts }) => pts.slice(1).map((p, i) => [pts[i], p]));
  const crossings = segments.flatMap((s, i) => segments.slice(i + 1).filter(t => crosses(s, t)));
  assert.ok(crossings.length <= 3);
});

test("both renderers emphasize only Bulstrode’s marriages in violet and preserve monochrome Ink", () => {
  const canvas = { genealogyMod: tree, world: map.world, getPath2D: d => d, blitTextureLayer() {}, drawPanelSeparators() {} };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/genealogy"), "utf8"), { _AtlasCanvasInternals: canvas });
  const unions = geom.unions.filter(u => u.partners.includes("bulstrode"));
  const paths = unions.flatMap(u => u.partnerSegs.map(s => s.d));
  assert.ok(["widow", "bulstrode", "harriet"].every(id => person(id).at[0] === 1060));
  for (const [style, c] of Object.entries(sheet.styles)) {
    const strokes = [], labels = [];
    const ctx = new Proxy({
      stroke(d) { if (d && this.strokeStyle === "#8642b0") strokes.push([d, this.lineWidth]); },
      fillText(label) { labels.push(label); },
      measureText() { return { width: 10 }; },
    }, { get: (o, k) => o[k] ?? (() => {}) });
    canvas.drawGenealogyBase(ctx, c, sheet, geom, map.world);
    const svg = map.plate({ ...sheet, assets: { font: "" } }, style).ground;
    const svgStrokes = Array.from(svg.matchAll(/<path d="([^"]+)"[^>]*stroke="#8642b0" stroke-width="([^"]+)"/g),
      ([, d, width]) => [d, +width]);
    assert.deepEqual(strokes, c.ink ? [] : paths.map(d => [d, 5]));
    assert.deepEqual(svgStrokes, strokes);
    assert.ok(labels.includes("MIDDLEMARCH · GEORGE ELIOT"));
    assert.match(svg, /MIDDLEMARCH · GEORGE ELIOT/);
    assert.match(svg, /stroke-dasharray="5 3"/);
    labels.length = 0;
    canvas.drawGenealogyHover(ctx, c, { kind: "gnode", node: person("bulstrode"), geom }, 1);
    assert.equal(labels.filter(label => label === "blackmail").length, 1);
  }
});

test("six money tours use the full companion tree and preserve the return journey of £1,000", () => {
  const reader = vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/state"), "utf8") + "\n_MR;",
    { Cartography: map, AtlasLabels: {}, Journeys: trips, AtlasCanvas: {}, AtlasGenealogy: tree });
  assert.ok(reader.usesJourneyOverlay(sheet));
  assert.ok(!reader.usesJourneyOverlay({ ...sheet, companion: undefined }));
  assert.ok(!reader.usesJourneyOverlay({ ...sheet, books: [{ routes: [] }] }));
  reader.dynamicView = { mode: "panel", panelId: "county" };
  assert.ok(!reader.usesJourneyOverlay(sheet));

  const routes = sheet.books[0].routes;
  assert.equal(routes.length, 6);
  for (const route of routes) {
    const { badges, legs } = trips.compute(sheet, [route], sheet.styles.parchment, 1);
    assert.equal(badges.length, new Set(route.stops).size);
    assert.ok(badges.every(b => b.card));
    assert.deepEqual(legs, []);
  }
  const loan = routes.find(r => r.name === "The thousand pounds");
  const layout = trips.compute(sheet, [loan], sheet.styles.parchment, 1);
  assert.deepEqual(layout.badges.map(b => [b.name, b.label]),
    [["Nicholas Bulstrode", "1·5"], ["Tertius Lydgate", "2·4"], ["Dorothea Brooke", "3"]]);
  assert.deepEqual(routes.find(r => r.name === "Lowick Manor").stops, ["Edward Casaubon", "Dorothea Brooke"]);
  assert.match(routes.find(r => r.name === "The Dunkirk money").note, /refuses/);
});

test("the open Explorer leaves both generations and all loan badges in view on desktop and phone", () => {
  const [book] = sheet.books;
  const loan = book.routes.find(r => r.name === "The thousand pounds");
  for (const [innerWidth, innerHeight, header, bar] of [[1360, 900, 54, 48], [390, 844, 79, 108]]) {
    const dom = { dock: { hidden: true }, dynamicBar: { offsetHeight: bar }, percent: { parentElement: { offsetHeight: 40 } } };
    const reader = vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/state"), "utf8") + "\n_MR;",
      { Cartography: map, AtlasLabels: {}, Journeys: trips, AtlasCanvas: {}, AtlasGenealogy: tree });
    Object.assign(reader, { data: sheet, routes: [loan], current: 0, viewW: innerWidth, viewH: innerHeight - header,
      dom: { drawer: { classList: { contains: () => false } }, main: {} }, $: id => dom[id] || {} });
    vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/reader/compositor"), "utf8"),
      { _MR: reader, window: { innerWidth, innerHeight }, requestAnimationFrame() {} });
    reader.fit(map.world);
    const mobile = innerWidth <= 720;
    assert.ok(reader.y >= (mobile ? 48 : 0));
    assert.ok(reader.x >= (mobile ? 0 : 348));
    assert.ok(reader.y + reader.scale * map.world[3] <= reader.viewH - bar - (mobile ? 0.43 * innerHeight : 0));
    const visible = reader.visibleRoutes(sheet.styles.parchment.genealogy);
    assert.equal(trips.compute(sheet, visible, sheet.styles.parchment, 1).badges.length, 3);
  }
});
