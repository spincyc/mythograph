const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { library } = require("../tools/data");
const { board, faults } = require("../engine/board");
const Board = require("../atlas/render/diagram-15-board");
const AtlasDiagram = require("../atlas/render/diagram");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const map = require("../atlas/cartography");
const journeys = require("../atlas/journeys");
const { hitSummary } = require("../atlas/reader/a11y");

const examples = ["decameron", "frankenstein"].map(name => {
  const model = library({ spec: path.join(__dirname, "../examples/board", name + ".json"), vectorOnly: true });
  return { name, model, w: model.worlds[0] };
});

// A small board with one card that can be opened, the title plate out of the way.
const about = { at: [1150, 780], name: "The Test", title: "A Book", author: "A. Writer", line: "a line" };
const open = { id: "a", note: "A note.", locator: "chapter 1" };
const card = { mark: "card", box: [100, 300, 200, 60], title: "Alpha", ...open };
const check = (spec, sources = 1) => board(spec, "spec", sources, about);

test("a board refuses what would print badly, and says what to change", () => {
  const faulty = [
    [[{ ...card, colour: "red" }], /spec\[0\]\.colour: card "Alpha" \(spec\[0\]\): unknown field; a card takes box, cell, title/],
    [[{ box: [1, 1, 1, 1] }], /every entry needs a mark: grid, band, rule, axis, card, dot, link, text, shape, key/],
    [[{ ...card, tint: "#ff0000" }], /"#ff0000" is not one of red, orange, gold, green, teal, blue, violet, rose, ink/],
    [[{ ...card, size: 9 }], /spec\[0\]\.size: card "Alpha" \(spec\[0\]\): type below 11 cannot be read; use 11 to 60/],
    [[{ ...card, box: [100, 300, 60, 30], title: "A title much too long" }], /its words need \d+ by \d+ and the card is 60 by 30; enlarge the card, cut words, or lower size/],
    [[card, { mark: "text", at: [1380, 500], text: "Over the edge", anchor: "start" }], /text "Over the edge" \(spec\[1\]\): runs 83 past the right of the sheet; keep between 22 and 1378 across/],
    [[card, { mark: "text", at: [500, 500], text: "Words here" }, { mark: "text", at: [505, 503], text: "Words there" }],
      /text "Words there" \(spec\[2\]\): its words "Words there" run into the words "Words here" \(spec\[1\]\); move one of them/],
    [[card, { mark: "card", box: [250, 320, 200, 60], title: "Beta" }], /card "Beta" \(spec\[1\]\): overlaps card "Alpha" \(spec\[0\]\) by 40; move one of them, or put it wholly inside/],
    [[card, { mark: "card", box: [1080, 760, 160, 60], title: "Under" }], /card "Under" \(spec\[1\]\): lies under the title plate; move it, or move the plate with geography.cartouche/],
    [[card, { mark: "card", id: "b", box: [900, 300, 200, 60], title: "Beta" }, { mark: "card", box: [500, 300, 200, 60], title: "Gamma" }, { mark: "link", from: "a", to: "b" }],
      /link "a to b" \(spec\[3\]\): runs through card "Gamma" \(spec\[2\]\); lead it around with via points or bend, or move the card/],
    [[card, { mark: "card", id: "a", box: [600, 600, 100, 40], title: "Other" }], /spec\[1\]\.id: card "Other" \(spec\[1\]\): the id "a" is already taken by card "Alpha" \(spec\[0\]\)/],
    [[card, { mark: "link", from: "a", to: "zz" }], /spec\[1\]\.to: link "a to zz" \(spec\[1\]\): no mark has the id "zz"/],
    [[{ ...card, refs: [3] }], /there is no source 3; geography.sources holds 1, counted from 0/],
    [[{ ...card, locator: undefined }], /has a note but no locator; say where in the work it is/],
    [[card], /needs refs, the numbers of its sources/, 2],
    [[{ ...card, id: undefined, note: undefined, locator: undefined }], /nothing here can be opened; give at least one mark an id, a note and a locator/],
    [[card, { mark: "shape", path: "M0 0 A 5 5 0 0 1 10 10", fill: "red" }], /a path uses capital M, L, H, V, Q, C and Z with plain numbers/],
    [[card, { mark: "card", box: [400, 300, 100, 40], title: "Gamma", cell: [1, 1] }], /put a grid before the first mark that uses a cell/],
  ];
  for (const [spec, message, sources] of faulty) assert.throws(() => check(spec, sources), message, message.source);
});

test("a card may sit wholly inside a band or another card, and marks may touch", () => {
  const spec = [
    { mark: "band", box: [60, 200, 700, 400], label: "A room", tint: "blue" },
    { mark: "card", box: [80, 280, 400, 200], title: "Outer" },
    { ...card, box: [100, 380, 200, 60] },
    { mark: "card", box: [480, 280, 150, 60], title: "Touching" },
    { mark: "dot", id: "d", at: [600, 500], label: "A dot", note: "Dot.", locator: "chapter 2" },
    { mark: "link", from: "a", to: "d", bend: "elbow", arrow: "end" },
  ];
  const { marks, stops } = check(spec);
  assert.equal(marks.length, 6);
  assert.deepEqual(stops.map(s => s.name), ["Alpha", "A dot"]);
});

test("a grid places cells, and later grids replace earlier ones", () => {
  const { marks } = check([
    { mark: "grid", box: [100, 200, 400, 200], columns: 4, rows: 2, gap: [10, 10] },
    { ...card, box: undefined, cell: [1, 1] },
    { mark: "card", cell: [2, 2, 3, 1], title: "Wide" },
    { mark: "grid", box: [600, 200, 100, 100], columns: 1, rows: 1 },
    { mark: "dot", cell: [1, 1] },
  ].map(m => JSON.parse(JSON.stringify(m))));
  assert.deepEqual(marks.map(m => m.box || m.at), [[100, 200, 92.5, 95], [202.5, 305, 297.5, 95], [650, 250]]);
});

test("the examples pass, and the drawing sets the words where the validator measured them", () => {
  for (const { name, w } of examples) {
    const g = w.geography;
    assert.equal(g.archetype, "board", name);
    const laid = Board.layout(g.spec, Board.about(g, w));
    assert.deepEqual(faults(g.spec, Board.about(g, w)), [], name);
    const lines = [...laid.marks, laid.title].flatMap(m => (m.texts || []).flatMap(t => t.lines));
    const scene = AtlasDiagram.buildScene(w.styles.parchment, g, AtlasDiagram.prepare(g), w);
    const drawn = scene.cmds.filter(c => c.op === "text").map(c => c.text ?? c.str ?? c.t);
    assert.deepEqual([...new Set(lines)].filter(l => !drawn.includes(l)), [], name);
    // Every mark with a note is a stop to search for and an item to select.
    const openable = g.spec.filter(m => m.note);
    assert.deepEqual(g.stops.map(s => s.name), openable.map(m => m.name || m.title || m.label), name);
    assert.deepEqual(scene.hits.map(h => h.id), openable.map(m => m.id), name);
    assert.deepEqual(AtlasDiagram.describeControls(g).entities.map(e => e.id), openable.map(m => m.id), name);
  }
});

test("a board draws in Folio, Obsidian and Ink, on canvas as in SVG, and dims what a selection leaves out", () => {
  const AC = { diagramMod: AtlasDiagram, sceneMod: AtlasScene, world: map.world, blitTextureLayer: () => {}, getPath2D: d => ({ _d: d }), onClearCaches: () => {} };
  const makeCtx = () => {
    let depth = 0, ops = 0;
    const finite = (...v) => v.forEach(n => assert.ok(Number.isFinite(n), "non-finite " + n));
    return {
      letterSpacing: "0px", save() { depth++; }, restore() { depth--; assert.ok(depth >= 0); }, scale: finite, translate: finite, rotate: finite,
      beginPath() {}, closePath() {}, clip() {}, moveTo: finite, lineTo: finite, rect: finite, roundRect: (...a) => finite(...a.slice(0, 4)),
      arc: finite, ellipse: finite, bezierCurveTo: finite, quadraticCurveTo: finite, setLineDash() {}, fill() { ops++; }, stroke() { ops++; },
      fillText(t, x, y) { finite(x, y); ops++; }, strokeText(t, x, y) { finite(x, y); ops++; },
      createLinearGradient() { return { addColorStop() {} }; }, createRadialGradient(...a) { finite(...a); return { addColorStop() {} }; },
      createPattern() { return { setTransform() {} }; }, get depth() { return depth; }, get ops() { return ops; },
    };
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../atlas/canvas/diagram.js"), "utf8"), {
    _AtlasCanvasInternals: AC, document: { createElement: () => ({ width: 0, height: 0, getContext: makeCtx }) }, DOMMatrix: undefined,
    Math, Map, WeakMap, Set, Array, Object, Number, String, Boolean,
  });
  for (const { name, model, w } of examples) {
    const data = { ...w, assets: model.shared };
    const sizes = [];
    for (const style of ["parchment", "relief", "ink"]) {
      const p = map.plate(data, style);
      const svg = journeys.sheet(data, p, map.world, w.name, [], 1400);
      assert.doesNotMatch(svg, /="(?:NaN|undefined|Infinity|null)"|>(?:NaN|undefined)</, name + " " + style);
      assert.doesNotMatch(svg, /#[0-9a-f]{6}[0-9a-f]*;?(?:NaN)/i);
      sizes.push(svg.length);
      const ctx = makeCtx();
      AC.drawDiagramBase(ctx, w.styles[style], data, p.geom, map.world);
      assert.equal(ctx.depth, 0, name + " " + style);
      assert.ok(ctx.ops > 200, name + " " + style);
      for (const item of [p.geom.hits.find(h => h.shape === "line"), p.geom.hits.find(h => h.shape === "circle"), p.geom.hits[0]].filter(Boolean)) {
        const hover = makeCtx();
        AC.drawDiagramHover(hover, w.styles[style], { item }, 1);
        assert.equal(hover.depth, 0);
        assert.ok(hover.ops >= 1, name + " hover " + item.id);
      }
    }
    assert.equal(new Set(sizes).size, 3, name + " themes differ");
    const g = w.geography, item = g.spec.find(m => m.note && m.mark !== "band");
    const plain = AtlasDiagram.buildScene(w.styles.parchment, g, AtlasDiagram.prepare(g), w);
    const lit = AtlasDiagram.buildScene(w.styles.parchment, g, AtlasDiagram.prepare(g, { focusId: item.id }), w, { dynamicView: { focusId: item.id } });
    assert.equal(lit.meta.readout.title, item.name || item.title || item.label);
    assert.notDeepEqual(lit.cmds, plain.cmds);
    const hit = plain.hits.find(h => h.id === item.id);
    assert.equal(hitSummary(g, { item: hit }).split(". ")[0], hit.title);
  }
});

test("the board stays out of the other archetypes' chrome", () => {
  const { w } = examples[0];
  const scene = AtlasDiagram.buildScene(w.styles.parchment, w.geography, AtlasDiagram.prepare(w.geography), w);
  const words = scene.cmds.filter(c => c.op === "text").map(c => c.text ?? c.str ?? c.t);
  assert.ok(!words.some(t => /MYTHOGRAPH|DIAGRAM|^[IVX]+\.\s/.test(t)), "no kicker, header strip or numbered panels");
  assert.ok(scene.cmds.every(c => !c.shadow && !c.filter), "no shadows");
});

test("every ink of a board reads as text on its paper, cards and washes in Folio and Obsidian", () => {
  const { w } = examples[0];
  const lum = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const id of ["parchment", "relief"]) {
    const T = Board.palette(w.styles[id]);
    const grounds = Object.keys(Board.hues).flatMap(n => [AtlasScene.colorMix(T.paper, T.hue(n).wash, T.dark ? 0.2 : 0.24), T.hue(n).fill]);
    for (const ink of ["pen", "muted", "trim", ...Object.keys(Board.hues)])
      for (const ground of [T.paper, T.panel, ...grounds])
        assert.ok(ratio(T[ink] || T.hue(ink).line, ground) >= 4.5, `${id} ${ink} on ${ground}`);
  }
  const ink = Board.palette(w.styles.ink);
  assert.ok(Object.keys(Board.hues).every(n => ink.hue(n).line === "#161616" && (n === "ink" || ink.hue(n).ruling)));
});

test("the title plate wraps a full writing team without splitting the catalogue credit", () => {
  const author = "Neal Stephenson, Greg Bear, Erik Bear, Joseph Brassey, E.D. deBirmingham, Cooper Moo and Mark Teppo";
  const { title } = Board.layout([], { ...about, author });
  const credit = title.texts.find(t => t.str === author);
  assert.equal(credit.lines.length, 3);
  assert.equal(credit.lines.join(" "), author);
  for (const line of credit.lines) {
    assert.ok(Board.measure(line, credit.size, credit) <= title.box[2] - 48);
  }
  assert.ok(credit.y + (credit.lines.length - 1) * credit.lead < title.texts.at(-1).y);
});
