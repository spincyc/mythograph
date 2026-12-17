const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "don-quixote", "don-quixote", "don-quixote-timeline", "don-quixote-itinerary",
);
const { events, links } = timeline.geography;
const { samples } = itinerary.geography.spec;
const [first, second] = map.books.map(b => b.routes[0]);
const event = id => events.find(e => e.id === id);

test("Sancho interrupts the reading, the listeners stay at the same inn", () => {
  assert.equal(first.visits[1].place, first.visits.at(-1).place);
  assert.ok(map.passages.some(p => p.break && p.from === first.visits[1].place && p.to === "Sierra Morena"));
  assert.ok(!first.stops.some(s => /Florence|Micomicon/.test(s)));
  const inChapter = events.filter(e => e.date === "I.XXXV");
  assert.deepEqual(inChapter.map(e => e.id), ["cry", "blood", "wine", "county", "dorothea", "resume"]);
  assert.equal(event("trial").track, event("resume").track);
  assert.match(event("resume").note, /same manuscript/);
  assert.ok(links.some(l => l.from === "county" && l.to === "dorothea"));
  const reader = loadReader();
  const inn = reader.findVisit(map, "princess/skins");
  assert.equal(inn.route, first);
  assert.equal(inn.index, first.stops.length - 1);
  checkRoute(reader, timeline, first.visits[inn.index].links[0].hash, "cry");
});

test("The rival tilts at Saragossa, the knight reaches Barcelona", () => {
  assert.deepEqual(events.filter(e => e.date === "II.LIX").map(e => e.id), ["rival", "juan", "refuse", "redirect"]);
  assert.match(event("juan").note, /Don Juan/);
  assert.match(event("redirect").note, /Don Jeronimo/);
  assert.equal(event("press").track, "text");
  assert.equal(event("sea").track, "road");
  assert.ok(event("press").t < event("sea").t && event("sea").t < event("proof").t);
  assert.equal(second.stops.at(-1), "Barcelona");
  assert.ok(!second.stops.includes("Saragossa"));
  const report = samples.find(s => s.id === "tilt");
  assert.equal(report.kind, "report");
  assert.equal(report.travelerId, "juan");
  assert.ok(!samples.some(s => s.stationId === report.stationId && s.travelerId === "knight"));
  assert.match(event("tarfe").note, /Avellaneda/);
  assert.deepEqual(events.filter(e => e.kind === "death").map(e => e.id), ["death"]);
  assert.match(event("death").note, /Alonso Quixano and Don Quixote/);
  const reader = loadReader();
  checkRoute(reader, timeline, "#don-quixote-timeline?event=tarfe", "tarfe");
  checkRoute(reader, itinerary, "#don-quixote-itinerary?item=tilt", "tilt");
});

test("Only stated stays have duration, and every reading has a source", () => {
  const stays = samples.filter(s => s.end !== undefined);
  assert.deepEqual(stays.map(s => [s.stationId, s.unit, s.end - s.position]),
    [["inn", "day", 2], ["diego", "day", 4], ["couple", "day", 3]]);
  assert.equal(new Set(stays.map(s => s.panelId)).size, 3);
  for (const mark of [...events, ...links, ...samples]) {
    assert.deepEqual(mark.refs, [0]);
    assert.match(mark.locator, /^II?\.[IVXL]+/);
    assert.deepEqual(mark.books, [map.books[Number(mark.locator.startsWith("II."))].title]);
  }
  for (const view of [map, timeline, itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
