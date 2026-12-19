const test = require("node:test");
const assert = require("node:assert/strict");
const { board } = require("../engine/board");
const diagram = require("../atlas/render/diagram");
const kit = require("../tools/kit/board");

const BASE_GEO = {
  chart: "diagram",
  archetype: "board",
  cartouche: [700, 100],
  subtitle: "Test board v2",
  sources: [{ label: "Primary", url: "https://example.org/primary", type: "primary" }],
  hypotheses: [
    { id: "orthodox", label: "Orthodox Reading", default: true, note: "Surface account." },
    { id: "alternate", label: "Hidden Identity", note: "Counter-reading." },
  ],
  spec: [
    {
      mark: "card", id: "n-a", name: "Station A", title: "Station A", box: [120, 180, 180, 64],
      tint: "blue", lens: "letters", note: "First claim.", locator: "Letter 1", refs: [0],
    },
    {
      mark: "card", id: "n-b", name: "Station B", title: "Station B", box: [520, 180, 180, 64],
      tint: "gold", lens: "house", note: "Second claim.", locator: "Letter 12", refs: [0],
      when: { hypothesis: "alternate", tint: "red", line: "dashed" },
    },
    {
      mark: "card", id: "n-alt", name: "Hidden Double", title: "Hidden Double", box: [920, 180, 200, 64],
      tint: "red", hypothesis: "alternate", when: { hypothesis: "alternate", show: "only" },
      note: "Only visible under alternate hypothesis.", locator: "Letter 44", refs: [0],
    },
    {
      mark: "link", id: "l-ab", name: "A to B", from: "n-a", to: "n-b", arrow: "end", tint: "blue",
      lens: ["letters", "house"], note: "Link between A and B.", locator: "Letter 12", refs: [0],
    },
  ],
};

test("diagram:board v2 validates lens, hypothesis, and when fields and exposes controls", () => {
  const parsed = board(BASE_GEO.spec, "test.spec", 1, { at: BASE_GEO.cartouche, name: "Board V2", title: "Test", author: "Author", line: BASE_GEO.subtitle });
  assert.equal(parsed.marks.length, 4);

  const controls = diagram.describeControls(BASE_GEO);
  assert.deepEqual(controls.modes.map(m => m.id), ["all", "orthodox", "alternate"]);
  assert.equal(controls.defaultMode, "orthodox");
  assert.deepEqual(controls.lenses.map(l => l.id), ["all", "letters", "house"]);
});

test("diagram:board v2 filters show:only marks and applies when style overrides by hypothesis and lens", () => {
  const style = { ink: false, paper: "#f5eedc", pen: "#2b2118", muted: "#6c5d4c", trim: "#8c6d3f", border: "#b8a688", font: { face: "serif", weight: 600 } };
  const world = { id: "board-v2", name: "Board V2", title: "Test", author: "Author", geography: BASE_GEO };

  const restGeom = diagram.prepare(BASE_GEO, { mode: "orthodox" });
  const restScene = diagram.buildScene(style, BASE_GEO, restGeom, world, { dynamicView: { mode: "orthodox" } });
  assert.ok(!restScene.hits.some(h => h.id === "n-alt"), "show:only mark hidden outside alternate hypothesis");

  const altGeom = diagram.prepare(BASE_GEO, { mode: "alternate" });
  const altScene = diagram.buildScene(style, BASE_GEO, altGeom, world, { dynamicView: { mode: "alternate" } });
  assert.ok(altScene.hits.some(h => h.id === "n-alt"), "show:only mark revealed under alternate hypothesis");
  assert.equal(altScene.meta.dynamicActive, true);
  assert.equal(altScene.meta.readout.title, "Hidden Identity");

  const lensGeom = diagram.prepare(BASE_GEO, { lens: "letters" });
  const lensScene = diagram.buildScene(style, BASE_GEO, lensGeom, world, { dynamicView: { lens: "letters" } });
  assert.equal(lensScene.meta.dynamicActive, true);
});

test("tools/kit/board helpers produce valid diagram:board specs passing engine/board checks", () => {
  const marks = [
    ...kit.nestedFrames({
      box: [60, 165, 560, 290],
      frames: [
        { id: "fr-outer", name: "Outer Shell", label: "OUTER", note: "Outer frame.", locator: "Ch. 1", refs: [0] },
        { id: "fr-inner", name: "Inner Room", label: "INNER", note: "Inner frame.", locator: "Ch. 2", refs: [0] },
      ],
    }),
    ...kit.correspondenceComb({
      box: [660, 175, 660, 280],
      letters: [
        { id: "l-1", name: "Letter 1", title: "L1", note: "First.", locator: "L1", refs: [0] },
        { id: "l-2", name: "Letter 2", title: "L2", missing: true, note: "Missing.", locator: "L2", refs: [0] },
        { id: "l-3", name: "Letter 3", title: "L3", note: "Third.", locator: "L3", refs: [0] },
      ],
      hubs: [
        { id: "hub-a", name: "George", title: "George", letters: ["l-1", "l-3"], note: "Recipient.", locator: "L1-3", refs: [0] },
      ],
    }),
    ...kit.foldingInset({
      box: [60, 480, 560, 410],
      title: "FOLDED CORRIDORS",
      stations: [
        { id: "s-1", name: "Landing", label: "Landing", u: 0.15, v: 0.3, note: "Start.", locator: "Ch. 3", refs: [0] },
        { id: "s-2", name: "Cellar", label: "Cellar", u: 0.85, v: 0.7, note: "End.", locator: "Ch. 4", refs: [0] },
      ],
      folds: [
        { id: "f-1", name: "Secret Fold", from: "s-1", to: "s-2", note: "Fold link.", locator: "Ch. 4", refs: [0] },
      ],
    }),
    ...kit.chordWheel({
      center: [1000, 690],
      rx: 210,
      ry: 150,
      nodes: [
        { id: "w-1", name: "East", label: "East", note: "East stop.", locator: "Ch. 1", refs: [0] },
        { id: "w-2", name: "South", label: "South", note: "South stop.", locator: "Ch. 2", refs: [0] },
        { id: "w-3", name: "West", label: "West", note: "West stop.", locator: "Ch. 3", refs: [0] },
      ],
      chords: [
        { id: "c-1", name: "Cycle Chord", from: "w-1", to: "w-3", note: "Chord.", locator: "Ch. 3", refs: [0] },
      ],
    }),
  ];
  const parsed = board(marks, "kit.spec", 1, { at: [700, 96], name: "Kit Board", title: "Kit", author: "Test", line: "Kit smoke test" });
  assert.ok(parsed.marks.length >= 12);
  assert.ok(parsed.stops.length >= 10);
});
test("retired engine jargon banners no longer appear in testimony or forks plates", () => {
  const { compile } = require("../engine/spec");
  const { worlds } = compile({ ids: ["name-of-the-rose-testimony", "aegypt-forks"] });
  for (const w of worlds) {
    const scene = diagram.buildScene(w.styles.parchment, w.geography, diagram.prepare(w.geography, {}), w, {});
    const allText = scene.cmds.filter(c => c.op === "text").map(c => c.text).join("\n");
    assert.doesNotMatch(allText, /PROV-O · ENTITY · ACTIVITY · AGENT|BRANCH AUDIT SUMMARY|CHRONOLOGICAL DISCLOSURE & EVIDENCE LEDGER|LAYER I\b/);
  }
});
