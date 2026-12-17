const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const journeys = require("../atlas/journeys");

const ids = ["dune-arrakis", "dune-imperium", "dune-genealogy", "dune-timeline", "dune-board"];
const { worlds } = compile({ ids });
const arrakis = worlds.find(w => w.id === "dune-arrakis");
const routes = arrakis.books[0].routes;

test("Paul escapes through a storm and returns with the Fremen through the Shield Wall", () => {
  const storm = routes.flatMap(r => r.visits || []).find(v => v.id === "flight/storm");
  assert.equal(storm.place, "Landing after the Storm");
  assert.ok(journeys.estimated(arrakis, storm.place));
  const assault = routes.find(r => r.name === "Muad'Dib's Assault Force");
  assert.deepEqual(assault.stops, ["Shield Wall", "Arrakeen"]);
  assert.ok(assault.members.includes("Paul Atreides"));
  assert.match(assault.note, /Fremen ride their worms/);
});

test("all five Dune sheets pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
