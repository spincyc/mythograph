const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { lintCanon } = require("../tools/lint-canon");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "martin-fierro", "martin-fierro", "martin-fierro-timeline", "martin-fierro-itinerary",
);
const { events, spans, links } = timeline.geography;
const event = id => events.find(e => e.id === id);
const span = id => spans.find(s => s.id === id);

test("Fierro announces the ruin before the promise and reaches it once", () => {
  const [first, levy, post, returnHome] = map.books[0].routes[0].visits;
  assert.equal(first.place, returnHome.place);
  assert.match(first.locator, /III · L514–530/);
  assert.match(returnHome.locator, /VI · L1456–1491/);
  assert.match(map.passages.find(p => p.from === first.place && p.to === levy.place).break, /^III/);
  assert.equal(map.passages.filter(p => p.to === first.place && p.from === post.place && p.via).length, 1);
  assert.ok(event("home").readingOrder < event("term").readingOrder);
  assert.equal(event("term").t, 0.5);
  assert.equal(event("ruin").t, 3);
  assert.equal(event("home").t, event("ruin").t);
  assert.ok(links.some(l => l.from === "home" && l.to === "ruin" && l.kind === "foreshadow"));
  const reader = loadReader();
  const hash = "#martin-fierro?visit=home%2Fruin";
  assert.equal(reader.formatHashRoute(map.id, { visit: returnHome.id }), hash);
  assert.equal(reader.findVisit(map, reader.parseHashRoute(hash).params.visit).index, 3);
});

test("Fierro’s two years apart from Cruz fit inside the five beyond the line", () => {
  assert.deepEqual(["service", "run", "beyond"].map(id => [span(id).t0, span(id).t1]), [[0,3],[3,5],[5,10]]);
  const apart = span("separation");
  assert.equal(apart.certainty, "inferred");
  assert.ok(span("beyond").t0 <= apart.t0 && apart.t1 < span("beyond").t1);
  assert.equal(apart.t1 - apart.t0, 2);
  assert.match(timeline.geography.chronology.uncertainty, /at least about two years/);
  assert.ok(links.some(l => l.from === "cross" && l.to === "resume" && l.refs.length === 2));
});

test("The name at the races and the missing name belong to different discoveries", () => {
  assert.match(event("sons").note, /hear his name/);
  assert.match(event("charge").note, /no name/);
  assert.match(event("name").locator, /XX ·/);
  assert.doesNotMatch(event("name").note, /Cruz/);
  assert.match(event("father").locator, /XXVI · L5061–5083/);
  assert.match(event("father").note, /Sergeant Cruz was his father/);
  assert.ok(links.some(l => l.from === "charge" && l.to === "father"));
  assert.ok(events.every(e => e.books.length === 1 && e.books[0] === map.books[e.refs[0]].title && e.locator));
  const visit = map.books[1].routes[1].visits.find(v => v.id === "names/name");
  assert.equal(visit.links[0].hash, "#martin-fierro-timeline?event=father");
  checkRoute(loadReader(), timeline, visit.links[0].hash, "father");
});

test("The two riding parties stay separate and only frontier service has a measured stay", () => {
  const { samples } = itinerary.geography.spec;
  const sample = id => samples.find(s => s.id === id);
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id, s.unit, s.end]), [["service","year",3]]);
  assert.equal(sample("behind").kind, "sighting");
  assert.equal(sample("retold").kind, "report");
  assert.equal(sample("passed").stationId, sample("retold").stationId);
  assert.equal(sample("passed").travelerId, "outward");
  assert.equal(sample("part").travelerId, "inward");
  assert.notEqual(sample("part").stationId, sample("horses").stationId);
  checkRoute(loadReader(), itinerary, "#martin-fierro-itinerary?item=part", "part");
});

test("The illustrated stops link to the companion chronicles within the library’s size limits", () => {
  const worlds = [map, timeline, itinerary];
  assert.deepEqual(lintCanon({ worlds, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const view of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view), view.id);
  }
});

test("Both songs cover every canto and preserve the order of the testimony", () => {
  for (const [volume, count] of [[0, 13], [1, 33]]) {
    const account = events.filter(e => e.refs[0] === volume).sort((a, b) => a.readingOrder - b.readingOrder);
    const locators = account.map(e => e.locator.match(/^Canto ([IVX]+) · L(\d+)–(\d+)/));
    assert.ok(locators.every(m => m && Number(m[2]) < Number(m[3])));
    assert.equal(new Set(locators.map(m => m[1])).size, count);
    assert.ok(locators.every((m, i) => !i || Number(m[2]) > Number(locators[i - 1][2])));
    const stops = new Set(timeline.books[volume].routes.flatMap(r => r.stops));
    assert.ok(account.every(e => stops.has(e.name)));
  }
  assert.ok(event("brother").readingOrder < event("creek").readingOrder);
  assert.ok(event("disperse").readingOrder < event("rights").readingOrder);
  assert.match(event("close").locator, /XXXIII · L6913–6935/);
});

test("The two journeys divide at the grave and the sierra is only a sighting", () => {
  const { samples } = itinerary.geography.spec;
  assert.equal(samples.filter(s => s.travelerId === "outward").at(-1).stationId, "grave");
  const returning = samples.filter(s => s.travelerId === "inward");
  assert.equal(returning.find(s => s.stationId === "hills").kind, "sighting");
  assert.ok(returning.find(s => s.id === "rescue").order < returning.find(s => s.id === "mount").order);
  assert.ok(event("rescue").refs.includes(4));
  assert.equal(samples.at(-1).kind, "departure");
});
