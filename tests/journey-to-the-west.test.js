const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const diagram = require("../atlas/render/diagram");
const { estimated } = require("../atlas/journeys");

const ids = ["journey-to-the-west", "journey-to-the-west-hierarchy", "journey-to-the-west-timeline"];
const { worlds } = compile({ ids });

test("Monkey defies the rulers of Diyu and Heaven before the Buddha grants him a new rank", () => {
  const [id, query] = "#journey-to-the-west-hierarchy?item=vec_card_wukong-arc".slice(1).split("?");
  const world = worlds.find(w => w.id === id);
  const g = world.geography;
  const draw = dynamicView => diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
  const card = draw().hits.find(h => h.id === new URLSearchParams(query).get("item"));
  const { readout } = draw(card.meta.clickPatch).meta;
  assert.equal(readout.focusVecId, "wukong-arc");
  assert.deepEqual(readout.activeCellIds, ["tier_9", "tier_10", "tier_5", "tier_3", "tier_8", "tier_1"]);
  assert.match(card.note, /Diyu.*Jade Emperor.*Buddha.*Five Elements Mountain.*Buddhahood/);
});

test("the Silk Road keeps historical places distinct from Monkey’s estimated stops", () => {
  const world = worlds.find(w => w.id === "journey-to-the-west");
  assert.equal(estimated(world, "Chang'an (Tang Capital)"), false);
  assert.equal(estimated(world, "Underworld (Diyu)"), true);
});

test("all three Journey to the West sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
