const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["gravitys-rainbow", "gravitys-rainbow-phase", "gravitys-rainbow-timeline"];
const { worlds } = compile({ ids });

test("comparing the London maps leaves Mexico unable to predict the next strike", () => {
  assert.match(require("../data/questions.json")["gravitys-rainbow"], /two maps of London/);
  const [id, query] = "#gravitys-rainbow-phase?item=two-surfaces".slice(1).split("?");
  const world = worlds.find(w => w.id === id);
  const { hitById } = plate({ ...world, assets: { grain: "", font: "" } }, "parchment").geom;
  const comparison = hitById.get(new URLSearchParams(query).get("item"));
  assert.ok(comparison.badges.includes("INFERRED"));
  assert.deepEqual(comparison.relatedIds, ["photo", "grid", "refusal"]);
  assert.ok(hitById.get("photo").badges.includes("COPY"));
  assert.ok(hitById.get("grid").badges.includes("POISSON"));
  assert.match(hitById.get("refusal").note, /Mexico refuses.*singular forecast/);
});

test("all three Gravity’s Rainbow sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
