const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const vm = require("node:vm");
const { world } = require("../atlas/cartography");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { compile } = require("../tools/data");
const { geometry } = require("../engine/geography");
const tree = require("../atlas/render/genealogy");

const spec = path.resolve(__dirname, "../data/wuthering-heights/map.json");
const { worlds: [sheet] } = compile({ spec });
const g = sheet.geography;
const family = tree.prepare(g);
const person = id => family.nodeById.get(id);
const parents = id => g.unions.find(u => u.children?.includes(id))?.partners;

test("the Earnshaws give the boy from Liverpool their dead son’s name", () => {
  assert.deepEqual(parents("son"), ["mr-earnshaw", "mrs-earnshaw"]);
  assert.equal(parents("heathcliff"), undefined);
  assert.equal(g.edges.some(e => ["parent", "foster", "adoptive"].includes(e.kind)), false);
  assert.deepEqual(parents("hareton"), ["frances", "hindley"]);
  assert.deepEqual(parents("linton"), ["heathcliff", "isabella"]);
  assert.deepEqual(g.edges.filter(e => e.dotted).map(e => [e.from, e.to]), [
    ["hindley", "nelly"], ["heathcliff", "lockwood"],
  ]);
});

test("the two Catherines read across the ledge in opposite directions", () => {
  const names = g.vignettes[0].marks.filter(m => m.text?.startsWith("CATHERINE ")).map(m => m.text);
  assert.deepEqual(names, ["CATHERINE EARNSHAW", "CATHERINE HEATHCLIFF", "CATHERINE LINTON"]);
  assert.deepEqual(parents("younger"), ["elder", "edgar"]);
  assert.deepEqual(person("elder").forms.map(f => f.name), ["Catherine Linton"]);
  assert.deepEqual(person("younger").forms.map(f => [f.name, f.certainty]), [
    ["Catherine Heathcliff", undefined], ["Catherine Earnshaw", "inferred"],
  ]);
  assert.deepEqual(g.unions.filter(u => u.partners.includes("younger")).map(u => u.partners), [["younger", "linton"]]);
  assert.match(g.edges.find(e => e.from === "hareton" && e.to === "younger").label, /New Year’s Day/);
  assert.ok(person("hareton").at[0] < person("younger").at[0] && person("younger").at[0] < person("linton").at[0]);
});

test("the chapel marriage clears both intervening cards and drops directly to the daughter", () => {
  const marriage = family.unions.find(u => u.id === "elder-edgar");
  assert.equal(marriage.at[0], person("younger").at[0]);
  for (const { pts } of marriage.partnerSegs) {
    assert.equal(pts.length, 3);
    assert.equal(pts[0][0], pts[1][0]);
    assert.equal(pts[1][1], pts[2][1]);
    for (const id of ["heathcliff", "isabella"]) assert.ok(pts[1][1] < person(id)._rect.y);
  }
});

test("Hindley’s mortgages and Linton’s death put Heathcliff in possession of both houses", () => {
  const [, heights, grange, graves] = sheet.books[0].routes;
  assert.deepEqual(heights.stops, ["Mr Earnshaw", "Hindley Earnshaw", "Heathcliff", "Hareton Earnshaw"]);
  assert.deepEqual(grange.stops, ["Mr Linton", "Edgar Linton", "Linton Heathcliff", "Heathcliff", "Catherine Linton"]);
  assert.match(grange.note, /Nelly doubts/);
  assert.deepEqual(graves.stops, ["Heathcliff", "Catherine Earnshaw", "Edgar Linton"]);
  const black = person("heathcliff")._houseObj.color;
  assert.deepEqual(g.nodes.filter(n => n.solid && n.house === "heathcliff").map(n => n.id), ["heathcliff"]);
  for (const route of [heights, grange]) {
    const { marks } = g.vignettes.find(v => v.name === route.name);
    const chip = marks.findIndex(m => m.text === "Heathcliff");
    assert.equal(marks[chip - 1].fill, black);
    assert.equal(marks.filter(m => m.stroke === black).length, 1);
  }
});

test("the reader follows three generations and keeps each cousin’s ancestry distinct", () => {
  const { eras, presets } = tree.describeControls(g);
  assert.deepEqual(eras.map(e => e.count), [4, 8, 4]);
  const ancestors = presets.filter(p => p.mode === "cone").map(p => {
    const cone = tree.prepare(g, p);
    assert.equal(tree.vignettes(sheet.styles.parchment, g, cone), null);
    return cone.nodes.filter(n => n.generation === 0).map(n => n.name);
  });
  assert.deepEqual(ancestors, [
    ["Mr Earnshaw", "Mrs Earnshaw", "Mr Linton", "Mrs Linton"],
    ["Mr Linton", "Mrs Linton"],
    ["Mr Earnshaw", "Mrs Earnshaw"],
  ]);
});

test("the illustrations, owner arrows and solid cards appear on Canvas and SVG in all styles", () => {
  const canvas = { genealogyMod: tree, sceneMod: AtlasScene, world, getPath2D: d => d };
  for (const script of ["diagram", "genealogy"]) {
    vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/" + script), "utf8"),
      { _AtlasCanvasInternals: canvas });
  }
  for (const style of Object.values(sheet.styles)) {
    const svg = tree.render(style, g, family, sheet);
    assert.match(svg, /1500 · Hareton Earnshaw/);
    assert.doesNotMatch(svg, /NaN|undefined/);
    const strokes = [], labels = [], fills = [];
    const ctx = new Proxy({
      fill() { fills.push(this.fillStyle); },
      stroke(d) { if (d) strokes.push([d, this.strokeStyle]); },
      fillText(label) { labels.push(label); },
      measureText() { return { width: 10 }; },
    }, { get: (o, k) => o[k] ?? (() => {}) });
    canvas.drawGenealogyBase(ctx, style, sheet, family, world);
    const black = person("heathcliff")._houseObj.color;
    const ink = tree.cardPaint(style, person("heathcliff"), black).face;
    const arrows = g.vignettes.flatMap(v => v.marks).filter(m => m.stroke === black);
    assert.equal(arrows.length, 2);
    for (const arrow of arrows) {
      assert.ok(strokes.some(([d, color]) => d === arrow.path && color === ink));
      assert.ok(svg.includes(arrow.path));
    }
    assert.ok(fills.includes(ink));
    assert.ok(labels.includes("1500 · Hareton Earnshaw"));
    assert.ok(labels.includes("CATHERINE HEATHCLIFF"));
  }
});

test("family illustrations use the board path vocabulary and require local evidence", () => {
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
