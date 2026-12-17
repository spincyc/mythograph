const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [board, halls] = require("./companion")("made-things", "made-things", "made-things-land");

test("Rosso and Arc assess the same golem independently of the reported mission", () => {
  const reader = loadReader();
  checkRoute(reader, board, "#made-things?item=golem", "golem");
  const g = board.geography, geometry = diagram.prepare(g, {});
  diagram.buildScene({}, g, geometry, board, { dynamicView: {} });
  const item = id => geometry.hitById.get(id);
  for (const m of g.spec.filter(m => m.note)) {
    assert.ok(item(m.id), m.id);
    assert.ok(m.refs.length && m.locator && m.books.length === 1, m.id);
  }
  const golem = item("golem");
  assert.deepEqual(golem.relatedIds.sort(), ["arc", "danger", "rosso", "weight"]);
  for (const [id, page] of [["rosso", "PT55"], ["arc", "PT61"]]) {
    assert.equal(item(id).locator, page);
    assert.deepEqual(item(id).refs.map(i => new URL(g.sources[i]).searchParams.get("pg")), [page]);
  }
  const report = g.spec.find(m => m.id === "delegation");
  assert.deepEqual([report.from, report.to, report.line], ["tef", "envoy", "dashed"]);
  assert.match(g.sources[report.refs[0]], /publishersweekly/);
  assert.match(item("council").note, /names no members/);
});

test("Tam climbs for a day and his daughter rides with a summons to the same Shelf", () => {
  const [city, tower] = halls.books;
  const [climb, ride] = tower.routes;
  assert.ok(halls.geography.structures.length >= 120);
  assert.equal(halls.places.settlements.Shelf[1], halls.places.settlements["Shelf school"][1]);
  assert.match(climb.visits[1].locator, /145–146/);
  assert.equal(climb.visits[1].links[0].hash, "#made-things?item=bargain");
  const reader = loadReader();
  checkRoute(reader, board, climb.visits[1].links[0].hash, "bargain");
  const { params } = reader.parseHashRoute("#made-things-land?visit=liat%2Flift");
  const found = reader.findVisit(halls, params.visit);
  assert.equal(found.route, ride);
  assert.equal(found.index, 0);
  assert.equal(ride.visits[0].links[0].hash, climb.visits[1].links[0].hash);
  assert.match(ride.visits[0].note, /already called for Liat/);
  assert.match(tower.limits, /day.*year.*untimed/);
  assert.deepEqual(city.routes.map(r => r.stops), [["Palace wall", "Cellars"]]);
  assert.ok(city.routes[0].visits.every(v => v.locator === "PT50"));
});
