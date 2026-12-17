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

test("Paradise Lost · two scales of Eden and three different ways in", () => {
  const routes = world.books[0].routes;
  const journey = id => routes.find(r => r.visits.some(v => v.id === id));
  assert.deepEqual(journey("flight/life").stops.slice(-2), ["Garden in Eden", "Tree of life"]);
  assert.deepEqual(journey("guest/east").stops.slice(-3), ["Garden in Eden", "Eastern gate", "The bower"]);
  assert.deepEqual(journey("mist/stream").stops, ["Tigris", "Fountain", "Roses", "Tree of knowledge"]);
  assert.deepEqual(journey("exile/hill").stops, ["The bower", "Highest hill", "The bower", "Eastern gate", "Plain"]);
  assert.ok(world.passages.some(p => p.from === "Tigris" && p.to === "Fountain" && p.mode === "river"));
  for (const to of ["Tree of life", "Eastern gate"])
    assert.ok(world.passages.find(p => p.from === "Garden in Eden" && p.to === to).break);
  const reader = loadReader();
  for (const visit of routes.flatMap(r => r.visits)) {
    assert.match(visit.locator, /^[IVX]+\.\d/);
    for (const link of visit.links) {
      const { worldId, params } = reader.parseHashRoute(link.hash);
      const target = [time, board].find(w => w.id === worldId);
      assert.ok(target, link.hash);
      checkRoute(reader, target, link.hash, params.event || params.item);
    }
  }
});

test("Paradise Lost · the two halves of Michael’s lesson span the exile", () => {
  const { events, tracks, links } = time.geography;
  const e = Object.fromEntries(events.map(event => [event.id, event]));
  assert.deepEqual([...new Set(events.map(row => row.locator.split(".")[0]))],
    ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]);
  assert.deepEqual(new Set(events.map(row => row.track)), new Set(tracks.map(t => t.id)));
  assert.ok(e.flood.order < e.speech.order && e.speech.order < e.abraham.order);
  assert.ok(e.renewed.order < e.within.order && e.within.order < e.exit.order);
  assert.ok(e.within.t < e.exit.t && e.exit.t < e.brothers.t && e.brothers.t < e.flood.t);
  assert.ok(e.flood.t < e.abraham.t && e.abraham.t < e.renewed.t);
  assert.ok(links.some(l => l.from === "hill" && l.to === "brothers" && l.kind === "time-jump"));
  assert.ok(links.some(l => l.from === "question" && l.to === "decree" && l.kind === "retrograde"));
  assert.ok(links.some(l => l.from === "prayer" && l.to === "incense" && l.kind === "causal"));
});

test("Paradise Lost · the immediate heir and the promised king have different claims", () => {
  const { edges, unions } = family.geography;
  const relation = (from, to) => edges.find(e => e.from === from && e.to === to)?.kind;
  assert.equal(relation("david", "temple"), "parent");
  assert.equal(relation("david", "son"), "ancestor");
  assert.equal(relation("mary", "son"), "parent");
  assert.equal(relation("father", "son"), "divine");
  assert.equal(relation("reaper", "daughters"), "ancestor");
  assert.equal(relation("shepherd", "hillmen"), undefined);
  assert.deepEqual(unions.find(u => u.children?.includes("giants")).partners, ["daughters", "hillmen"]);
  assert.deepEqual(unions.find(u => u.children?.includes("sons")).partners, ["builder", "wife"]);
});

test("Paradise Lost · the five thematic readings reach every scene in the telling", () => {
  const [telling, ...readings] = time.books[0].routes;
  const visits = readings.flatMap(r => r.visits);
  assert.deepEqual(new Set(visits.map(v => v.place)), new Set(telling.stops));
  assert.equal(new Set(visits.map(v => v.id)).size, visits.length);
  assert.equal(new Set(visits.map(v => v.note)).size, visits.length);
  for (const route of readings) {
    assert.deepEqual(route.visits.map(v => v.place), route.stops);
    for (const v of route.visits) {
      assert.match(v.locator, /^[IVX]+\.\d+–\d+/);
      assert.deepEqual(v.refs, [0]);
    }
  }
  const arrival = visits.find(v => v.id === "road/sun");
  const warning = visits.find(v => v.id === "watch/sun");
  assert.equal(arrival.place, warning.place);
  assert.notEqual(arrival.locator, warning.locator);
});

test("Paradise Lost · the prisoners cross Lethe in both directions", () => {
  const reader = loadReader();
  const outward = reader.findVisit(world, "furies/ford");
  const home = reader.findVisit(world, "guard/ford");
  assert.equal(outward.route, home.route);
  assert.deepEqual(outward.route.stops, ["Fire beds", "Lethe", "Ice", "Lethe", "Fire beds"]);
  assert.equal(outward.index, 1);
  assert.equal(home.index, 3);
  const crossings = world.passages.filter(p => [p.from, p.to].includes("Lethe"));
  assert.equal(crossings.length, 2);
  assert.ok(crossings.every(p => !p.directed && !p.break));
});
