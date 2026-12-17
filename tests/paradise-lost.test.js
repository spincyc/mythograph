const { test } = require("node:test");
const assert = require("node:assert/strict");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [world, time, board, family] = require("./companion")("paradise-lost",
  "paradise-lost", "paradise-lost-timeline", "paradise-lost-bridge", "paradise-lost-kin");

test("Paradise Lost · one flight, then one reversible causeway to the same landing", () => {
  const [alone, builders, home] = world.books[0].routes;
  assert.deepEqual(alone.stops.slice(2, 6), ["Gates of Hell", "The sudden drop", "Chaos and Night", "Outer wall"]);
  assert.ok(world.passages.find(p => p.from === "Burning lake").break);
  assert.deepEqual(builders.stops, ["Gates of Hell", "Outer wall"]);
  assert.deepEqual(home.stops, [...builders.stops].reverse());
  const roads = world.passages.filter(p => p.mode === "land");
  assert.equal(roads.length, 1);
  assert.deepEqual([roads[0].from, roads[0].to], builders.stops);
  assert.ok(!roads[0].directed);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#paradise-lost?visit=build%2Fwall");
  const visit = reader.findVisit(world, params.visit);
  assert.equal(visit.route, builders);
  assert.equal(visit.index, 1);
  const landing = builders.visits[visit.index];
  assert.equal(landing.locator, "X.301–350");
  checkRoute(reader, board, landing.links[0].hash, "bridge");
  checkRoute(reader, time, landing.links[1].hash, "built");
});

test("Paradise Lost · Book II borrows the bridge from Book X and resumes the flight", () => {
  const { events, links } = time.geography;
  const e = Object.fromEntries(events.map(event => [event.id, event]));
  assert.ok(e.directions.order < e.forecast.order && e.forecast.order < e.glimpse.order);
  assert.equal(e.forecast.t, e.built.t);
  assert.ok(e.landing.t < e.eat.t && e.eat.t < e.join.t && e.join.t < e.built.t && e.built.t < e.return.t);
  assert.ok(e.lake.order < e.fall.order && e.fall.t < e.lake.t);
  assert.ok(e.flood.order < e.exit.order && e.exit.t < e.flood.t);
  assert.ok(e.sleep.t < e.dream.t);
  for (const mark of [...events, ...links]) {
    assert.deepEqual(mark.books, ["Paradise Lost"]);
    assert.ok(mark.locator);
    assert.deepEqual(mark.refs, [0]);
  }
  assert.ok(links.some(l => l.from === "forecast" && l.to === "built" && l.kind === "foreshadow"));
  const b = Object.fromEntries(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
  assert.equal(b.forecast.shape, "ring");
  assert.equal(b.bridge.shape, "circle");
  assert.equal(b.forecast.locator, e.forecast.locator);
  assert.equal(b.bridge.locator, e.built.locator);
  assert.equal(b.traffic.arrow, "both");
  assert.equal(b.launch.line, "dashed");
  checkRoute(loadReader(), board, "#paradise-lost-bridge?item=forecast", "forecast");
});

test("Paradise Lost · Death is both son and grandson in Sin’s account", () => {
  const { edges, unions } = family.geography;
  assert.ok(edges.some(e => e.from === "satan" && e.to === "sin" && e.kind === "parent"));
  const child = unions.find(u => u.children.includes("death"));
  assert.equal(child.kind, "incest");
  assert.deepEqual(child.partners, ["satan", "sin"]);
  assert.match(unions.find(u => u.children.includes("hounds")).note, /assault/);
  checkRoute(loadReader(), family, "#paradise-lost-kin?node=death", "death");
});

test("Paradise Lost · the four thumbnails fit their budgets", () => {
  for (const w of [world, time, board, family]) {
    assert.equal(w.books[0].title, "Paradise Lost");
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  }
});
