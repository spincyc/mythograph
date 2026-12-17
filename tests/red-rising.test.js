const test = require("node:test");
const assert = require("node:assert/strict");
const { prepareWorld } = require("../atlas/cartography");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { crosses, pierces } = require("../tools/kit/tree");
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

test("the family lines, including Cassius’s guardianship of Lysander, clear every card and each other", () => {
  const tree = prepareWorld(worlds.find(w => w.id === "red-rising-genealogy"));
  const lines = [...tree.edges, ...tree.unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = lines.flatMap(({ pts }) => pts.slice(1).map((end, i) => [pts[i], end]));
  for (const [i, segment] of segments.entries()) {
    assert.deepEqual(segments.slice(i + 1).filter(other => crosses(segment, other)), [], `Crossing at ${segment}`);
    for (const { name, _rect: { x, y, w, h } } of tree.nodes) {
      assert.ok(!pierces(segment, [x, y, w, h], 0), `${segment} runs through ${name}`);
    }
  }
});

test("all six Red Rising sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
