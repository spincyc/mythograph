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
  assert.match(g.sources[report.refs[1]], /samples.overdrive.com/);
  assert.match(item("tef").locator, /Ch. 2/);
  assert.match(item("tef").note, /five human cities/);
  assert.match(item("council").note, /names no members/);
  assert.match(g.sources[item("council").refs[0]], /Tor.com-Fall-2019/);
});

test("Tam climbs for a day and his daughter rides with a summons to the same Shelf", () => {
  const [, tower] = halls.books;
  const [climb, ride] = tower.routes;
  assert.ok(halls.geography.structures.length >= 120);
  assert.equal(halls.places.settlements.Shelf[1], halls.places.settlements["Shelf school"][1]);
  const offer = climb.visits.at(-1);
  assert.equal(offer.id, "tam/offer");
  assert.match(offer.locator, /145–146/);
  assert.equal(offer.links[0].hash, "#made-things?item=bargain");
  const reader = loadReader();
  checkRoute(reader, board, offer.links[0].hash, "bargain");
  const { params } = reader.parseHashRoute("#made-things-land?visit=liat%2Flift");
  const found = reader.findVisit(halls, params.visit);
  assert.equal(found.route, ride);
  assert.equal(found.index, 0);
  assert.equal(ride.visits[0].links[0].hash, offer.links[0].hash);
  assert.match(ride.visits[0].note, /already called for Liat/);
  assert.match(tower.limits, /day.*year.*untimed/);
});

test("The crew’s admission stays separate from the earlier escape and the two judgments", () => {
  const [city] = halls.books;
  const [crew, escape, pair, arrival] = city.routes;
  assert.deepEqual(crew.stops, ["Meeting place", "Palace wall", "Cellars", "Golem"]);
  assert.deepEqual(crew.visits.map(v => v.id), ["crew/meeting", "crew/wall", "crew/cellars", "crew/golem"]);
  assert.deepEqual(crew.visits.map(v => v.refs.map(i => new URL(city.sources[i]).searchParams.get("pg"))),
    [["PT45"], ["PT50"], ["PT50"], ["PT55", "PT61"]]);
  assert.ok(crew.visits.slice(1, 3).every(v => v.locator === "PT50"));
  assert.ok(halls.passages.find(p => p.from === "Cellars" && p.to === "Golem")?.break);
  assert.deepEqual(escape.stops.slice(1, 4), ["Redfountain Square", "Lancemill Alley bridge", "Barrio"]);
  assert.deepEqual(pair.stops.slice(-2), ["Attic", "Beetle Chamber"]);
  assert.deepEqual(arrival.stops.slice(0, 3), ["Forest Tower", "Orvenizzo", "Siderea"]);
  assert.match(arrival.visits[1].locator, /Ch. 2/);
});

test("The coin, the breach and the final proposal keep separate addresses and routes", () => {
  const reader = loadReader();
  const at = id => {
    const found = reader.findVisit(halls, id);
    return found.route.visits[found.index];
  };
  assert.equal(at("spy/pouch").place, "Belt pouch");
  assert.match(at("spy/pouch").locator, /153/);
  assert.match(at("watch/loss").locator, /156/);
  assert.match(at("entry/steps").locator, /157–158/);
  assert.equal(at("ward/gear").place, "Abandoned gear");
  assert.match(at("ward/council").locator, /158–159/);
  assert.equal(at("ward/council").links[0].hash, "#made-things?item=council");
  assert.ok(halls.passages.find(p => p.to === "Second council")?.break);
  for (const book of halls.books) for (const route of book.routes) {
    assert.ok(route.stops.length >= 3);
    assert.deepEqual(route.visits.map(v => v.place), route.stops);
    for (const visit of route.visits) assert.ok(visit.refs.length && visit.locator && visit.note, visit.id);
    route.stops.slice(1).forEach((to, i) => {
      const from = route.stops[i];
      assert.ok(halls.passages.some(p => (p.from === from && p.to === to) ||
        (!p.directed && p.from === to && p.to === from)), from + " to " + to);
    });
  }
});
