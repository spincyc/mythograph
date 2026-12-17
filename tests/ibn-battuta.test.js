const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { prepare } = require("../atlas/render/timeline-layout");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "ibn-battuta", "ibn-battuta", "ibn-battuta-timeline", "ibn-battuta-itinerary",
);
const { visits, stops } = map.books[0].routes[0];
const { events, links } = timeline.geography;
const { samples, legs } = itinerary.geography.spec;

test("Three audiences at one Fez, two declarations of an ending", () => {
  const audiences = visits.filter(v => v.place === "Fez");
  assert.deepEqual(audiences.map(v => v.id), ["fez/first", "fez/middle", "fez/last"]);
  assert.deepEqual(events.filter(e => e.track === "fez").map(e => [e.t, e.date]),
    [[226, "Shaaban 750 AH"], [230, undefined], [243, undefined]]);
  assert.match(audiences[1].locator, /230–231/);
  assert.match(audiences[1].note, /takes leave/);
  assert.match(audiences[2].note, /Lee gives no year/);
  assert.ok(stops.indexOf("Granada") < visits.indexOf(audiences[1]));
  assert.ok(stops.indexOf("Sigilmasa") > visits.indexOf(audiences[1]));
  assert.deepEqual(Object.keys(map.places.estimates).sort(), ["Abu Latin?", "Nakda?", "Thaghari?"]);
  assert.ok(!stops.includes("Mali"));
  const gap = map.passages.find(p => p.from === "Abu Latin?" && p.to === "Timbuktu");
  assert.match(gap.break, /city of Mali/);
  assert.ok(gap.directed && !gap.via && !gap.mode);
});

test("A poem fits between two events on page 226, and the date on page 242 stays with departure", () => {
  const x = (projection, id) => prepare(timeline.geography, { projection }).eventById.get(id).at[0];
  assert.equal(x("story", "first"), x("story", "father"));
  assert.ok(x("reading", "first") < x("reading", "father"));
  const nakda = events.find(e => e.id === "nakda");
  assert.equal(nakda.t, 242);
  assert.equal(nakda.date, "Shaaban 754 AH");
  assert.match(nakda.note, /departure/);
  assert.match(events.at(-1).note, /Fordham.*December 1355.*Tresso.*dictation/);
  assert.deepEqual(events.at(-1).refs, [0, 1, 2]);
  assert.ok(links.some(l => l.kind === "foreshadow" && l.from === "catalogue" && l.to === "towns"));
});

test("A journey of 25 days differs from a stay of 50 and a wait after a meal", () => {
  assert.deepEqual(samples.filter(s => s.end !== undefined).map(s => [s.place, s.kind, s.end - s.position, s.unit]),
    [["Abu Latin", "dwell", 50, "day"], ["Mali", "dwell", 2, "month"]]);
  assert.equal(samples.find(s => s.id === "salt").kind, "arrival");
  assert.match(samples.find(s => s.id === "wait").note, /after it.*earlier illness/);
  assert.deepEqual(samples.filter(s => s.place === "Fez").map(s => s.kind), ["arrival", "departure", "arrival"]);
  for (const item of [...events, ...links, ...samples, ...legs]) {
    assert.match(item.locator, /^Lee · XX[IV]/);
    assert.deepEqual(item.books, ["Ibn Battuta, Travels"]);
    assert.equal(item.refs[0], 0);
  }
});

test("The middle visit opens its own audience, with live links for both endings and the stays", () => {
  const reader = loadReader();
  const { worldId, params } = reader.parseHashRoute("#ibn-battuta?visit=fez%2Fmiddle");
  assert.equal(worldId, map.id);
  const { route, index } = reader.findVisit(map, params.visit);
  assert.equal(route.visits[index].label, "Another farewell");
  checkRoute(reader, timeline, route.visits[index].links[0].hash, "middle");
  for (const { hash } of visits.flatMap(v => v.links)) {
    const target = reader.parseHashRoute(hash);
    const world = target.worldId === timeline.id ? timeline : itinerary;
    checkRoute(reader, world, hash, target.params.event ?? target.params.item);
  }
  checkRoute(reader, itinerary, "#ibn-battuta-itinerary?item=fifty", "fifty");
  for (const world of [map, timeline, itinerary]) {
    assert.equal(world.books[0].title, "Ibn Battuta, Travels");
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world));
  }
});
