const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["banished", "banished-timeline", "banished-hierarchy"];
const { worlds } = compile({ ids });

test("Halion serves Edana in exile while Vonn shares her flight without holding office", () => {
  const map = worlds.find(w => w.id === "banished");
  const routes = map.books.find(b => b.title === "Valour").routes;
  const stops = name => routes.find(r => r.name === name).stops;
  assert.deepEqual(stops("Halion"), stops("Edana"));
  assert.deepEqual(stops("Vonn"), stops("Edana"));
  assert.equal(stops("Edana").at(-1), "Domhain coast");
  assert.ok(map.places.estimates["Domhain coast"]);

  const court = worlds.find(w => w.id === "banished-hierarchy");
  const g = court.geography;
  const { hits } = diagram.buildScene(court.styles.parchment, g, diagram.prepare(g), court);
  const household = hits.find(h => h.id === "split_col_fugitive-court");
  assert.match(household.note, /Edana and Halion.*Vonn.*fellow fugitive/);
});

test("the Banished Lands map, timeline and court clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
