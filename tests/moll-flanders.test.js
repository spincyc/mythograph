const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [bay, telling, journey] = require("./companion")(
  "moll-flanders", "moll-flanders", "moll-flanders-timeline", "moll-flanders-itinerary",
);
const { events, links } = telling.geography;
const { samples, legs } = journey.geography.spec;
const routes = bay.books[0].routes;
const route = routes[0];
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

test("All 33 editorial sections have a place in the order of telling", () => {
  const { index } = require("../research/expansion-v4/moll-flanders.json");
  const lines = events.map(e => Number(e.locator.match(/^Lines (\d+)/)[1]));
  assert.equal(index.length, 33);
  assert.deepEqual(lines, [...lines].sort((a, b) => a - b));
  for (const section of index) assert.ok(lines.some(n => section.start <= n && n <= section.end), section.id);
  assert.match(event("window").note, /no answering recognition/);
  assert.match(event("blame").note, /fails to recognise her/);
  assert.match(event("owen").note, /guesses his father’s/);
  assert.match(event("dateline").note, /cannot establish a return/);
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
  assert.ok([...coast, ...rivers].flat().every(([x, y]) => x < divider && y < bay.places.regions["The silver"][1]));
  assert.ok(bay.land.roads.every(r => r.points.every(([x]) => x > divider)));
  assert.ok(bay.geography.sources.some(url => url.endsWith("/10m-rivers-lake-centerlines/")));
});

test("The unnamed landing leaves a gap and two distinct bay visits", () => {
  assert.deepEqual(route.stops, ["York River", "Potomac River", "Chesapeake Bay", "Rappahannock River", "Chesapeake Bay"]);
  assert.deepEqual(bay.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["York River", "Potomac River"], ["Chesapeake Bay", "Rappahannock River"],
    ["Newgate Prison", "York River"], ["Newgate Prison", "Colchester"],
    ["Redriff", "York River"], ["York River", "Kinsdale"], ["Milford Haven", "London"],
    ["Liverpool", "Black Rock"], ["Fenchurch Street?", "Thames Street"],
    ["Newgate Prison", "Bugby’s Hole"], ["Virginia coast", "Potomac River"],
    ["Maryland", "Virginia landing"],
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

test("Routes keep the two London escapes and the two Ipswich visits distinct", () => {
  const path = key => routes.find(r => r.visits[0].id.startsWith(key + "/"));
  const reader = loadReader();
  assert.deepEqual(path("beads").stops, ["Aldersgate Street", "Bartholomew Close", "St John Street", "Smithfield", "Chick Lane", "Field Lane", "Holborn Bridge"]);
  assert.deepEqual(path("parcel").stops, ["St John Street", "Charterhouse Lane", "Bartholomew Close", "Little Britain", "Bluecoat Hospital", "Newgate Street"]);
  assert.deepEqual(path("east").visits.filter(v => v.place === "Ipswich").map(v => v.id), ["east/out", "east/customs"]);
  assert.equal(bay.passages.find(p => p.from === "Harwich").mode, "river");
  for (const r of routes) {
    assert.ok(r.visits.length >= 3);
    for (const [i, v] of r.visits.entries()) {
      assert.equal(reader.findVisit(bay, v.id).index, i);
      for (const link of v.links) checkRoute(reader, telling, link.hash);
      if (i) {
        const from = r.stops[i - 1];
        assert.ok(bay.passages.some(p => p.from === from && p.to === v.place ||
          !p.directed && p.to === from && p.from === v.place), v.id);
      }
    }
  }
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
  assert.ok(stop("news").breakBefore);
  assert.deepEqual(samples.slice(-3).map(s => s.place), ["Virginia landing", "Maryland", "England"]);
  assert.match(stop("finish").note, /James follows/);
  checkRoute(loadReader(), journey, "#moll-flanders-itinerary?item=home", "home");
  checkRoute(loadReader(), journey, "#moll-flanders-itinerary?item=finish", "finish");
});

test("Every telling of the journey points back to Defoe and fits the library", () => {
  for (const m of [...routes.flatMap(r => r.visits), ...events, ...links, ...samples, ...legs]) {
    assert.match(m.locator, /^Lines \d+–\d+/);
    assert.ok(m.refs.includes(0));
  }
  for (const [sheet, marks] of [[telling, events], [journey, [...samples, ...legs]]]) {
    const { sources } = sheet.geography;
    const cited = new Set(marks.flatMap(m => m.refs));
    assert.equal(cited.size, sources.length);
    for (const m of marks) {
      assert.ok(m.refs.length >= 2 && m.refs.every(i => sources[i]), m.id || m.to);
      assert.ok(m.note);
    }
  }
  for (const e of events) assert.deepEqual(e.books, ["Moll Flanders"]);
  for (const w of [bay, telling, journey]) {
    assert.match(w.geography.sources[0], /pg370\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
