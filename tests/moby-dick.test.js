const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const trips = require("../atlas/journeys");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["moby-dick", "moby-dick-timeline", "moby-dick-matrix", "moby-dick-hierarchy", "moby-dick-ledger", "moby-dick-concordance"];
const { worlds } = compile({ ids });

test("Queequeg’s account leaves the passage to Sag Harbor uncharted", () => {
  const world = worlds.find(w => w.id === "moby-dick");
  const route = world.books[0].routes.find(r => r.name === "Queequeg");
  assert.deepEqual(route.stops.slice(0, 2), ["Kokovoko (Rokovoko)", "Sag Harbor"]);
  assert.match(trips.breakBefore(world, route, 1), /Chapter 12/);
  assert.equal(trips.breakBefore(world, route, 2), null);
});

test("the Pequod’s encounters distinguish an unanswered hail from news kept from the officers", () => {
  const world = worlds.find(w => w.id === "moby-dick-matrix");
  const geo = world.geography;
  const { hits } = diagram.buildScene(world.styles.parchment, geo, diagram.prepare(geo), world);
  const ships = hits.filter(h => h.id.startsWith("col_g"));
  assert.equal(ships.length, 9);
  assert.match(ships[0].note, /No answer reaches Ahab/);
  assert.match(ships[1].note, /Tashtego.*never reaches the officers/);
  const cetology = hits.find(h => h.id === "sub_md01");
  assert.match(cetology.note, /six Folios, five Octavos and three Duodecimos/);
  assert.match(cetology.note, /Huzza Porpoise.*smallest.*Quog Whale.*outside/);
});

test("the voyage and its companions have no required or severe review findings", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
