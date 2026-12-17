const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["divine-comedy", "divine-comedy-cosmology", "divine-comedy-timeline"];
const { worlds } = compile({ ids });

test("Virgil distinguishes simple fraud in Circle VIII from betrayal of special trust in IX", () => {
  const [id, query] = "#divine-comedy-cosmology?item=row-treachery_lines".slice(1).split("?");
  const world = worlds.find(w => w.id === id);
  const { hitById } = plate({ ...world, assets: { grain: "", font: "" } }, "parchment").geom;
  const fraud = hitById.get("row-simple_lines");
  const betrayal = hitById.get(new URLSearchParams(query).get("item"));
  assert.match(fraud.subtitle, /XI\.52–60/);
  assert.match(fraud.note, /without a special bond/);
  assert.match(betrayal.subtitle, /XI\.61–66/);
  assert.match(betrayal.note, /natural love and added special trust/);
  assert.ok(betrayal.relatedIds.includes("treachery"));
});

test("all three Divine Comedy sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
