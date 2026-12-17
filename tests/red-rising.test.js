const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["red-rising", "red-rising-genealogy", "red-rising-hierarchy",
  "red-rising-mars", "red-rising-mercury", "red-rising-timeline"];
const { worlds } = compile({ ids });

test("Darrow crosses from Red to Gold with Mickey the Violet as his Carver", () => {
  const w = worlds.find(w => w.id === "red-rising-hierarchy");
  const draw = dynamicView => diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const card = draw().hits.find(h => h.id === "vec_card_carving");
  const focused = draw(card.meta.clickPatch);
  assert.equal(focused.meta.readout.focusVecId, "carving");
  assert.deepEqual(card.badges, ["RED", "GOLD"]);
  assert.deepEqual(focused.hits.find(h => h.id === "vec_rail_carving").badges, card.badges);
  assert.ok(focused.cmds.some(c => c.layer === "annotations" && c.text === "Mickey (Violet)"));
  assert.match(card.note, /Darrow of Lykos.*Darrow au Andromedus/);
});

test("all six Red Rising sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
