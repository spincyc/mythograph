const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["sun-eater", "sun-eater-board", "sun-eater-emesh", "sun-eater-genealogy",
  "sun-eater-timeline", "sun-eater-worlds"];
const { worlds } = compile({ ids });
function geometry(id) {
  const world = worlds.find(w => w.id === id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment").geom;
}

test("House Marlowe reaches Jadd through Cassandra, whom Hadrian raises in exile", () => {
  const tree = geometry("sun-eater-genealogy");
  const daughter = tree.nodeById.get("cassandra");
  assert.equal(daughter.house, "marlowe");
  assert.match(daughter.note, /raised by Hadrian.*Jadd/);
  assert.ok(tree.edges.some(e => e.from === "hadrian" && e.to === daughter.id && e.kind === "parent"));
});

test("on Pharaoh, Hadrian lives only twelve of the forty-eight years he counts", () => {
  const event = geometry("sun-eater-timeline").eventById.get("pharaoh");
  assert.match(event.properLabel, /12 yrs lived/);
  assert.match(event.worldLabel, /48 yrs counted/);
});

test("the Jadd board attributes the tribute rumour and the target claim to Marlowe", () => {
  const { hitById } = geometry("sun-eater-board");
  assert.match(hitById.get("facet_iv").note, /Hadrian.*rumour/);
  const target = hitById.get("target_belief");
  assert.ok(target.relatedIds.includes("hadrian"));
  assert.deepEqual(target.badges, ["BELIEF ONLY"]);
});

test("all six Sun Eater sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
