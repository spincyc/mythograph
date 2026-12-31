const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const genealogy = require("../atlas/render/genealogy");
const { AtlasScene } = require("../atlas/render/diagram-00-scene");
const { relationshipLayers } = require("../tools/kit/sheets/genealogy");

const ink = {
  layers: { nodes: true, edges: true }, font: { face: "serif" }, ink: true,
  paper: "#fff", pen: "#232323", card: "#fff", trim: "#454545",
};
function example(standard = 4) {
  const plate = {
    layers: [
      { id: "duty", label: "Duty", relationship_ids: ["ab"] },
      { id: "aid", label: "Aid", relationship_ids: ["bc"] },
    ],
    sets: [{ id: "both", label: "Duty and aid", layer_ids: ["duty", "aid"] }],
  };
  return {
    chart: "genealogy", standard,
    nodes: ["A", "B", "C"].map((id, i) => ({ id, name: id, at: [150 + i * 250, 270] })),
    edges: [
      { id: "ab", from: "A", to: "B", kind: "service" },
      { id: "bc", from: "B", to: "C", kind: "rescue" },
    ],
    ...relationshipLayers(plate, { duty: { dash: [9, 2] }, aid: { dash: [2, 3] } }),
  };
}

// Read back the scene that the actual canvas entry point gives its painter.
function impression(geo, geom, opts = {}) {
  let drawing;
  const ac = { genealogyMod: genealogy, drawDiagramScene(ctx, c, art) { drawing = art; } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/genealogy"), "utf8"), { _AtlasCanvasInternals: ac });
  ac.drawGenealogyBase({}, ink, { geography: geo }, geom, null, { ...opts, skipOrnaments: true });
  const svg = genealogy.render(ink, geo, geom, opts);
  assert.equal(AtlasScene.toSVG(drawing, ink, null, opts), svg);
  return drawing.cmds;
}

test("a set overprints both source ties on their actual lines, distinguishable in ink", () => {
  const geo = example(), geom = genealogy.prepare(geo);
  const base = impression(geo, geom);
  const activeOverlays = geo.sets[0].layer_ids;
  const marked = impression(geo, geom, { activeOverlays });
  for (const [i, edge] of geom.edges.entries()) {
    const marks = cmds => cmds.filter(row => row.d === edge.d && row.stroke === ink.pen);
    assert.ok(marks(base).length);
    assert.deepEqual(marks(marked).at(-1).dash, geo.overlays[i].dash);
    assert.equal(marks(marked).length, marks(base).length + 1);
  }
  const duty = impression(geo, geom, { displayOpts: { activeOverlays: { duty: true } } });
  assert.deepEqual(duty, impression(geo, geom, { activeOverlays, hiddenOverlays: ["aid"] }));
  assert.deepEqual(base, impression(geo, geom, { activeOverlays, displayOpts: { overlays: false } }));
  assert.deepEqual(base, impression(geo, geom));
});

test("layer selection leaves older genealogies unchanged", () => {
  const geo = example(3), geom = genealogy.prepare(geo);
  assert.deepEqual(impression(geo, geom), impression(geo, geom, { activeOverlays: ["duty", "aid"] }));
});
