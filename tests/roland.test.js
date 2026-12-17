const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [land, song, journey] = require("./companion")("roland", "roland", "roland-timeline", "roland-itinerary");
const { events, links, chronology } = song.geography;
const { samples, legs } = journey.geography.spec;
const route = land.books[0].routes[0];
const event = id => events.find(e => e.id === id);

test("Four appeals precede the reversal and a call for vengeance and burial", () => {
  assert.deepEqual(["ask-one", "ask-two", "ask-three", "renew"].map(id => event(id).t), [83, 84, 85, 87]);
  assert.equal(event("blast").t - event("ask-one").t, 50);
  assert.match(chronology.basis, /1409.*2288.*50 laisses.*879 file lines/);
  assert.match(chronology.uncertainty, /overlapping accounts/);
  assert.match(event("reverse").note, /Oliver turns Roland’s own fear/);
  assert.match(event("conditional").note, /imagines/);
  assert.ok(event("reverse").t < event("purpose").t && event("purpose").t < event("blast").t);
  assert.match(event("purpose").note, /vengeance.*bury/);
  assert.ok(links.some(l => l.from === "purpose" && l.to === "burial"));
  assert.ok(event("faint").t < event("arrival").t && event("arrival").t < event("resound").t);
  assert.match(event("resound").note, /weep/);
  checkRoute(loadReader(), song, "#roland-timeline?event=purpose", "purpose");
});

test("CXXIV appears twice and the hare belongs to Ganelon’s second reading", () => {
  const headings = events.filter(e => e.name.startsWith("CXXIV ·"));
  assert.deepEqual(headings.map(e => e.t), [124, 134]);
  assert.match(headings[0].note, /drive their opponents/);
  assert.match(headings[1].note, /Ganelon.*hare/);
  assert.match(headings[1].locator, /2307–2324/);
  assert.equal(event("battle").t, event("blast").t);
  checkRoute(loadReader(), song, "#roland-timeline?event=dismiss", "dismiss");
});

test("The horn stays at Burdele and the bodies cross the Girunde", () => {
  assert.deepEqual(route.stops, ["Rencesvals", "Sarraguce", "Nerbone", "Burdele", "Blaive", "Aix"]);
  assert.match(land.passages.find(p => p.from === "Rencesvals").break, /Baligant/);
  assert.equal(land.passages.find(p => p.from === "Burdele").mode, "river");
  const reader = loadReader();
  const hash = "#roland?visit=charles%2Fburial";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  const { index } = reader.findVisit(land, params.visit);
  assert.equal(index, 4);
  assert.match(route.visits[index - 1].note, /Saint Sevrin.*horn/);
  assert.match(route.visits[index].note, /Roland, Oliver and Turpin.*Saint Romain/);
  for (const v of route.visits) {
    const link = v.links[0].hash;
    checkRoute(reader, link.includes("?event=") ? song : journey, link, v.id.split("/")[1]);
  }
});

test("Charles calls on his first return and finds Roland after the night in camp", () => {
  assert.deepEqual(samples.filter(s => s.place === "Rencesvals" && s.kind === "arrival").map(s => [s.id, s.visit]),
    [["calls", 1], ["finds", 2]]);
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id, s.end - s.position, s.unit]),
    [["camp", 1, "night"], ["surrender", 1, "night"]]);
  assert.deepEqual(samples.slice(-4).map(s => s.id), ["display", "ships", "burial", "court"]);
  checkRoute(loadReader(), journey, "#roland-itinerary?item=finds", "finds");
});

test("Every scene points to Scott-Moncrieff and all three views fit the library", () => {
  for (const e of [...events, ...links, ...route.visits, ...samples, ...legs]) {
    assert.match(e.locator, /ll\. \d+–\d+/);
    assert.ok(e.refs.includes(0));
  }
  for (const e of events) assert.deepEqual(e.books, ["The Song of Roland"]);
  for (const view of [land, song, journey]) {
    assert.match(view.geography.sources[0], /pg391\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
