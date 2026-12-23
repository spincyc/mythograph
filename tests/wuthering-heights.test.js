const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const { world } = require("../atlas/cartography");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { geometry } = require("../engine/geography");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const tree = require("../atlas/render/genealogy");

const [sheet, moors, timeline] = require("./companion")(
  "wuthering-heights", "wuthering-heights", "wuthering-heights-moors", "wuthering-heights-timeline",
);
const g = sheet.geography;
const family = tree.prepare(g);
const person = id => family.nodeById.get(id);
const parents = id => g.unions.find(u => u.children?.includes(id))?.partners;

test("Heathcliff stays unparented while Earnshaws and Lintons keep two distinct bloodlines", () => {
  assert.equal(g.nodes.length, 26);
  assert.deepEqual(parents("hindley-earnshaw"), ["old-mr-earnshaw", "old-mrs-earnshaw"]);
  assert.deepEqual(parents("catherine-earnshaw"), ["old-mr-earnshaw", "old-mrs-earnshaw"]);
  assert.equal(parents("heathcliff"), undefined);
  assert.deepEqual(parents("hareton-earnshaw"), ["hindley-earnshaw", "frances-earnshaw"]);
  assert.deepEqual(parents("cathy-linton"), ["edgar-linton", "catherine-earnshaw"]);
  assert.deepEqual(parents("linton-heathcliff"), ["heathcliff", "isabella-linton"]);
  assert.ok(g.edges.some(e => e.from === "old-mr-earnshaw" && e.to === "heathcliff" && e.kind === "adoptive"));
  assert.ok(g.edges.some(e => e.from === "old-mr-earnshaw" && e.to === "heathcliff" && e.kind === "kin" && e.certainty === "disputed"));
});

test("Elder Catherine Earnshaw, younger Cathy Linton, and the window apparition stay distinct", () => {
  const elder = person("catherine-earnshaw");
  const younger = person("cathy-linton");
  const ghost = person("catherine-apparition");
  assert.ok(elder && younger && ghost);
  assert.deepEqual(elder.forms.map(f => f.name), ["Catherine Earnshaw", "Catherine Linton"]);
  assert.deepEqual(younger.forms.map(f => [f.name, f.certainty ?? "canonical"]), [
    ["Catherine Linton", "canonical"],
    ["Mrs. Linton Heathcliff", "canonical"],
    ["Mrs. Hareton Earnshaw", "inferred"],
  ]);
  assert.equal(ghost.forms[0].certainty, "disputed");
  assert.ok(g.unions.some(u => u.id === "union-linton-cathy" && u.partners.includes("cathy-linton") && u.partners.includes("linton-heathcliff")));
  assert.ok(g.unions.some(u => u.id === "union-hareton-cathy" && u.certainty === "inferred"));
});

test("Inheritance tours track mortgages, entailment, and reversion to Hareton and Cathy", () => {
  const [heights, grange, reunion] = sheet.books[0].routes;
  assert.equal(heights.name, "Earnshaw & Heights Inheritance");
  assert.equal(grange.name, "Linton Entailment & Capture");
  assert.equal(reunion.name, "Second-Generation Reunion");
  assert.ok(heights.stops.includes("Heathcliff") && heights.stops.includes("Hareton Earnshaw"));
  assert.ok(grange.stops.includes("Edgar Linton") && grange.stops.includes("Linton Heathcliff") && grange.stops.includes("Mr. Green"));
  assert.ok(reunion.stops.includes("Hareton Earnshaw") && reunion.stops.includes("Cathy Linton"));
  assert.equal(person("heathcliff").solid, true);
  assert.equal(person("heathcliff").house, "house-heathcliff");
});

test("Masthead vignettes (1500 lintel and Grange) render identically across SVG and Canvas in all styles", () => {
  const canvas = { genealogyMod: tree, sceneMod: AtlasScene, world, getPath2D: d => d };
  for (const script of ["diagram", "genealogy"]) {
    vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/" + script), "utf8"),
      { _AtlasCanvasInternals: canvas });
  }
  for (const style of Object.values(sheet.styles)) {
    const svg = tree.render(style, g, family, sheet);
    assert.match(svg, /Carved 1500/);
    assert.match(svg, /Lintons of Thrushcross Grange/);
    assert.doesNotMatch(svg, /NaN|undefined/);
    const labels = [];
    const ctx = new Proxy({
      fill() {},
      stroke() {},
      fillText(label) { labels.push(label); },
      measureText() { return { width: 10 }; },
    }, { get: (o, k) => o[k] ?? (() => {}) });
    canvas.drawGenealogyBase(ctx, style, sheet, family, world);
    assert.ok(labels.some(l => l.includes("Carved 1500")));
    assert.ok(labels.some(l => l.includes("Lintons of Thrushcross Grange")));
  }
});

test("The moorland elevation drops from Wuthering Heights past Penistone Crags to Thrushcross Grange", () => {
  assert.equal(moors.geography.chart, "elevation");
  const s = moors.places.settlements;
  assert.ok(s["Wuthering Heights"] && s["Penistone Crags & Fairy Cave"] && s["Thrushcross Grange"]);
  assert.ok(s["Wuthering Heights"][1] < s["Thrushcross Grange"][1],
    "Wuthering Heights must sit visibly higher on the moor than Thrushcross Grange");
  assert.equal(moors.books[0].title, "Wuthering Heights");
  assert.ok(moors.books[0].routes.length >= 6);
});

test("The 2D warp timeline untangles Lockwood’s 1801–1802 frame from Sanger’s 1757–1803 story calendar", () => {
  assert.equal(timeline.geography.chart, "timeline");
  assert.equal(timeline.geography.archetype, "warp");
  assert.ok(timeline.geography.warp);
  assert.equal(timeline.geography.events.length, 38);
  assert.equal(timeline.geography.events[0].id, "ev-34");
  assert.equal(timeline.geography.events.at(-1).id, "ev-38");
  for (const e of timeline.geography.events) assert.deepEqual(e.books, ["Wuthering Heights"]);
  const { loadSourceGroup, unitCoverage } = require("../tools/kit/source");
  const covered = unitCoverage(loadSourceGroup("wuthering-heights")).flatMap((volume) => volume.units).filter((unit) => unit.cited_in.length);
  assert.equal(covered.length, 34);
  for (const w of [sheet, moors, timeline]) {
    assert.equal(w.title, "Wuthering Heights");
    assert.equal(w.companion, "wuthering-heights");
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), `${w.id} exceeds plate budget`);
  }
  const genDir = path.join(__dirname, "../tools/generators/wuthering-heights");
  for (const fn of fs.readdirSync(genDir).filter(f => f.endsWith(".js"))) {
    const src = fs.readFileSync(path.join(genDir, fn), "utf8");
    assert.doesNotMatch(src, /data\/wuthering-heights|companions-v3/, `${fn} must not read legacy data`);
  }
});

test("family illustrations use the board path vocabulary and require local evidence", () => {
  const spec = path.resolve(__dirname, "../data/wuthering-heights/map.json");
  const read = (mark, refs = [0]) => geometry({ geography: {
    chart: "genealogy", sources: g.sources,
    vignettes: [{ name: "House", note: "The name above the door.", locator: "Ch. I", refs, marks: [mark] }],
  } }, spec);
  const shape = { path: "M20 30L40 60", stroke: "pen" };
  assert.throws(() => read(shape, []), /at least 1/);
  assert.throws(() => read({ ...shape, stroke: "url(#unknown)" }), /hex color/);
  assert.throws(() => read({ ...shape, path: "M20 30L-50 0" }), /expected a number/);
  assert.throws(() => read({ text: "Heights", at: [90, 30], size: 8 }), /expected a number/);
});
