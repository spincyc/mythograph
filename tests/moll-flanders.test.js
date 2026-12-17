const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [bay, telling, journey] = require("./companion")(
  "moll-flanders", "moll-flanders", "moll-flanders-timeline", "moll-flanders-itinerary",
);
const { events, links } = telling.geography;
const { samples, legs } = journey.geography.spec;
const route = bay.books[0].routes[0];
const event = id => events.find(e => e.id === id);
const stop = id => samples.find(s => s.id === id);

test("Moll brings James the silver before she identifies the steward as her son", () => {
  const names = ["shared", "daughter", "owen", "mother", "will", "silver", "cousin", "death", "son"];
  const ordered = events.filter(e => names.includes(e.id));
  assert.deepEqual(ordered.map(e => e.id), names);
  assert.ok(ordered.slice(1).every((e, i) => ordered[i].t < e.t));
  assert.match(event("shared").note, /share a mother/);
  assert.match(event("will").note, /people who work/);
  assert.match(event("silver").note, /£100 a year/);
  assert.match(event("cousin").note, /£100 in silver.+her cousin/);
  assert.match(event("son").note, /brother is dead/);
  assert.ok(links.some(e => e.from === "cousin" && e.to === "son"));
  assert.match(telling.geography.chronology.uncertainty, /inventory and disclosure open/);
  assert.match(event("return").note, /Both are alive/);
  checkRoute(loadReader(), telling, "#moll-flanders-timeline?event=son", "son");
});

test("Both inland reaches join the estuaries and stay clear of the payment scenes", () => {
  const { coast, rivers } = bay.land;
  const [divider] = bay.geography.panels.x;
  assert.equal(bay.geography.survey, true, "Coastal smoothing closes the narrow York channel");
  assert.equal(rivers.length, 2);
  for (const course of rivers) {
    assert.ok(course.length > 2);
    const [x, y] = course.at(-1);
    assert.ok(coast[0].some(([a, b]) => a === x && b === y));
  }
  assert.ok([...coast, ...rivers].flat().every(([x]) => x < divider));
  assert.ok(bay.geography.sources.some(url => url.endsWith("/10m-rivers-lake-centerlines/")));
});

test("The unnamed landing leaves a gap and two distinct bay visits", () => {
  assert.deepEqual(route.stops, ["York River", "Potomac River", "Chesapeake Bay", "Rappahannock River", "Chesapeake Bay"]);
  assert.deepEqual(bay.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["York River", "Potomac River"], ["Chesapeake Bay", "Rappahannock River"],
  ]);
  const reader = loadReader();
  const hash = "#moll-flanders?visit=bay%2Fcousin";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  const { route: selected, index } = reader.findVisit(bay, params.visit);
  assert.equal(selected, route);
  assert.equal(index, 4);
  checkRoute(reader, telling, selected.visits[index].links[0].hash, "cousin");
  for (const v of route.visits) checkRoute(reader, telling, v.links[0].hash);
});

test("The two eight-year stays exclude the sentence and the sea passages", () => {
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id, s.kind, s.end - s.position, s.unit]), [
    ["virginia", "dwell", 8, "year"], ["maryland", "dwell", 8, "year"],
  ]);
  assert.match(stop("transport").note, /five-year term/);
  assert.ok(stop("transport").breakBefore);
  assert.match(stop("restart").note, /forty-two days begins when they sail again/);
  assert.ok(stop("ashore").order < stop("report").order && stop("report").order < stop("goods").order);
  assert.equal(stop("home").stationId, stop("land").stationId);
  assert.match(stop("home").note, /two days/);
  assert.ok(stop("land").order < stop("payment").order && stop("payment").order < stop("home").order);
  checkRoute(loadReader(), journey, "#moll-flanders-itinerary?item=home", "home");
});

test("Every telling of the journey points back to Defoe and fits the library", () => {
  for (const m of [...route.visits, ...events, ...links, ...samples, ...legs]) {
    assert.match(m.locator, /^Lines \d+–\d+/);
    assert.ok(m.refs.includes(0));
  }
  for (const e of events) assert.deepEqual(e.books, ["Moll Flanders"]);
  for (const w of [bay, telling, journey]) {
    assert.match(w.geography.sources[0], /pg370\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
