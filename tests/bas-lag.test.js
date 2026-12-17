const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["bas-lag", "bas-lag-forks", "bas-lag-new-crobuzon", "bas-lag-timeline"];
const { worlds } = compile({ ids });
function geometry(id) {
  const world = worlds.find(w => w.id === id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment").geom;
}

test("Hedrigall’s story turns Armada back while Bellis leaves Doul’s use of the sword open", () => {
  assert.match(require("../data/questions.json")["bas-lag"], /possibility sword/i);
  const { links } = geometry("bas-lag-timeline");
  const report = links.find(l => l.from === "bl-alternative" && l.to === "bl-survivor");
  assert.equal(report.certainty, "disputed");
  const mutiny = links.find(l => l.from === report.to && l.to === "bl-scar-mutiny");
  assert.equal(mutiny.kind, "causal");
  assert.equal(mutiny.certainty, "canonical");

  const { hitById } = geometry("bas-lag-forks");
  const letter = hitById.get("bl-doul-open");
  assert.ok(letter.badges.includes("DISPUTED"));
  assert.match(letter.note, /Possibility Sword.*Hedrigall/);
  assert.ok(letter.relatedIds.includes("bl-scar-abyss"));
  assert.ok(letter.relatedIds.includes("bl-armada-mutiny"));
});

test("all four Bas-Lag sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
