const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "tom-jones", "tom-jones", "tom-jones-timeline", "tom-jones-itinerary",
);
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);
const [sophia, tom] = map.books[0].routes;
const { samples, legs } = itinerary.geography.spec;

test("At Upton the two accounts explain different parts of the same discovery", () => {
  const order = ["empty", "pin", "order", "gone", "quilt", "floor", "read", "commit", "found", "susan", "free"];
  for (const [i, id] of order.slice(1).entries()) assert.ok(event(order[i]).t < event(id).t);
  assert.ok(event("road").t < event("empty").t && event("road").readingOrder > event("free").readingOrder);
  assert.ok(event("quilt").readingOrder > event("floor").readingOrder);
  for (const [from, to] of [["floor", "found"], ["order", "susan"], ["kitchen", "commit"], ["susan", "free"]]) {
    assert.ok(links.some(l => l.from === from && l.to === to));
  }
  assert.equal(event("found").track, "partridge");
  assert.equal(event("susan").track, "susan");
  assert.match(event("susan").note, /Sophia herself/);
  assert.match(event("free").note, /choice open/);
  const reader = loadReader();
  const hearing = reader.findVisit(map, "tom/hearing");
  assert.equal(hearing.route, tom);
  const visit = tom.visits[hearing.index];
  assert.equal(visit.place, sophia.visits[1].place);
  checkRoute(reader, timeline, visit.links[0].hash, "susan");
  checkRoute(reader, timeline, "#tom-jones-timeline?preset=chapters", "chapters");
});

test("The London coach is already gone when Tom expects to find it at dinner", () => {
  assert.deepEqual(Object.keys(map.places.estimates).sort(), ["Stony Stratford", "Upton upon Severn"]);
  assert.deepEqual(sophia.stops, ["Gloucester", "Upton upon Severn", "Dunstable", "St Albans", "London"]);
  assert.ok(map.passages.some(p => p.from === sophia.stops[1] && p.to === "Dunstable" && p.break && !p.via));
  assert.deepEqual(tom.stops.slice(2), ["Coventry", "Daventry", "Stony Stratford", "Dunstable", "St Albans", "Barnet", "London"]);
  const relay = samples.find(s => s.id === "relay");
  assert.equal(relay.kind, "report");
  assert.match(relay.note, /coach left two hours ago/);
  const stays = samples.filter(s => s.end !== undefined);
  assert.deepEqual(stays.map(s => [s.id, s.unit, s.end - s.position]), [["sleep", "hour", 9]]);
  assert.match(stays[0].locator, /22884–22892/);
  assert.ok(!legs.some(l => l.from === "arrive" && l.to === "walk"));
  const reader = loadReader();
  checkRoute(reader, itinerary, "#tom-jones-itinerary?item=relay", relay.id);
});

test("Every mark and jump in Tom Jones leads back to its source", () => {
  const reader = loadReader();
  for (const mark of [...events, ...links, ...samples, ...legs]) {
    assert.deepEqual(mark.refs, [0]);
    assert.match(mark.locator, /^Book \d+, ch\. \d+ · lines \d+–\d+/);
    if (!legs.includes(mark)) assert.deepEqual(mark.books, ["Tom Jones"]);
  }
  for (const visit of [...sophia.visits, ...tom.visits]) {
    assert.equal(visit.refs[0], 0);
    assert.match(map.books[0].sources[visit.refs[1]], /^https:\/\/www\.geonames\.org\/\d+\//);
    for (const { hash } of visit.links) {
      const { worldId, params } = reader.parseHashRoute(hash);
      checkRoute(reader, worldId === timeline.id ? timeline : itinerary, hash, params.event ?? params.item);
    }
  }
  for (const view of [map, timeline, itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
