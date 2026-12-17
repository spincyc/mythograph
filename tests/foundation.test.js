const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const diagram = require("../atlas/render/diagram");

const ids = ["foundation", "foundation-trantor", "foundation-genealogy", "foundation-timeline", "foundation-phase"];
const { worlds } = compile({ ids });

test("the rescue of the Plan and resistance to its rescuers share the exposed recovery cell", () => {
  const w = worlds.find(w => w.id === "foundation-phase");
  const g = w.geography;
  const preset = g.dynamic.presets.find(p => p.id === "stacked-recovery-conflict");
  for (const id of ["response", "conflict"]) {
    const dynamicView = { ...preset, focusId: id };
    const scene = diagram.buildScene(w.styles.parchment, g, null, w, { dynamicView });
    const hit = scene.hits.find(h => h.id === id);
    assert.equal(hit.meta.clickPatch.focusId, id);
    const { xBand, yBand, activeIds } = scene.meta.readout;
    assert.equal(xBand, "Existence exposed");
    assert.equal(yBand, "Row II Recovery / Conflict");
    assert.ok(activeIds.includes("response") && activeIds.includes("conflict"));
    assert.ok(!activeIds.includes("fall"));
  }
});

test("all five Foundation sheets pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
