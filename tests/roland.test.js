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

const stepsOf = key => land.books[0].routes.find(r => r.visits[0].id.startsWith(key + "/")).visits;

test("The false drowning, water errand and last summons add no completed journeys", () => {
  const at = id => stepsOf(id.split("/")[0]).find(v => v.id === id);
  assert.match(at("keys/report").note, /claims.*drowned/);
  assert.match(at("watch/wound").note, /Marsile’s uncle/);
  assert.equal(stepsOf("mitre").at(-1).place, "Stream path");
  assert.match(at("mitre/water").note, /before he can reach/);
  assert.equal(stepsOf("justice").at(-1).place, "Royal chamber");
  assert.match(at("justice/last").note, /Imphe in Bire/);
  assert.ok(land.books[0].routes.every(r => r.stops.every(n => !/Bire|Imphe|Babilonie/.test(n))));
  assert.equal(event("fleet").narrativeRole, "flashback");
  assert.equal(event("search").narrativeRole, "flashback");
});

test("A pursuit ends at the river and the other reaches the city after Baligant falls", () => {
  assert.deepEqual(stepsOf("pursuit").slice(2).map(v => v.place),
    ["Valley of Shadows", "Sebre bank", "Meadow", "Battlefield", "Marble terraces"]);
  assert.deepEqual(stepsOf("march").map(v => v.place),
    ["Battlefield", "March plain", "Naimes’s rescue", "Duel", "Sarraguce"]);
  assert.deepEqual(samples.filter(s => s.panelId === "return").map(s => s.id),
    ["finds", "wagons", "challenge", "march", "rescue", "duel", "chase"]);
  assert.ok(event("defeat").t < event("tower").t);
  assert.deepEqual(["proof", "pledges", "sentence", "juliane", "commission"].map(id => event(id).t),
    [286, 288, 289, 290, 291]);
});

test("Every new visit resolves to the right episode and every land leg has a path or a reason for the break", () => {
  const visits = song.books[0].routes.flatMap(r => r.visits);
  assert.deepEqual(visits.map(v => v.place).sort(), events.map(e => e.name).sort());
  for (const scene of events) {
    const visit = visits.find(v => v.place === scene.name);
    assert.equal(visit.locator, scene.locator);
    assert.deepEqual(visit.refs, scene.refs);
  }
  for (const r of land.books[0].routes) {
    for (const [i, v] of r.visits.entries()) {
      assert.match(v.locator, /ll\. \d+–\d+/);
      assert.ok(v.refs.includes(0));
      for (const { hash } of v.links) {
        const [address, target] = hash.split("=");
        assert.ok((address === "#roland-timeline?event" ? events : samples).some(e => e.id === target), hash);
      }
      if (!i) continue;
      const before = r.stops[i - 1];
      const passage = land.passages.find(p => p.from === before && p.to === v.place ||
        !p.directed && p.to === before && p.from === v.place);
      assert.ok(passage?.via?.length || passage?.break, v.id);
    }
  }
});
