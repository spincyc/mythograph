const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["three-body-galaxy", "three-body-phase", "three-body-sol", "three-body-timeline"];
const { worlds } = compile({ ids });

test("Gravity’s broadcast exposes Trisolaris to a strike", () => {
  const w = worlds.find(w => w.id === "three-body-phase");
  const draw = dynamicView => diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const ships = draw().hits.find(h => h.id === "blue-space-gravity");
  const broadcast = draw(ships.meta.clickPatch);
  assert.equal(broadcast.meta.readout.title, "Blue Space & Gravity");
  assert.match(ships.note, /vote to expose Trisolaris/);
  assert.ok(ships.relatedIds.includes("trisolaris"));
  const target = broadcast.hits.find(h => h.id === "trisolaris");
  assert.match(target.note, /Gravity broadcasts.*photoid/);
  assert.match(draw(target.meta.clickPatch).meta.readout.frontierSide, /^Below DARK FOREST STRIKE THRESHOLD/);
});

test("all four Three-Body sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
