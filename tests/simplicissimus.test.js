const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const timeline = require("../atlas/render/timeline-layout");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [island, account, trip] = require("./companion")(
  "simplicissimus", "simplicissimus", "simplicissimus-timeline", "simplicissimus-itinerary",
);
const [pair, visitors] = island.books[0].routes;
const { events, links } = account.geography, { samples, legs } = trip.geography.spec;

test("The hermit recovers the book and gives it away, after refusing passage once", () => {
  const e = id => events.find(v => v.id === id);
  assert.deepEqual(events.filter(v => v.segment === "report").map(v => v.id),
    ["theft", "refusal", "loss", "recovery", "gift", "again", "sail"]);
  assert.match(e("gift").note, /Simplicissimus recovers the book and entrusts it to Cornelissen/);
  assert.match(e("sail").note, /without the writer/);
  assert.ok(links.some(l => l.from === "gift" && l.to === "again" && l.kind === "divergence"));
  assert.equal(e("spessart").segment, "books");
  assert.equal(e("wreck").segment, "isle");
  assert.deepEqual(account.geography.scale.segments.filter(s => s.breakAfter).map(s => s.id), ["books", "isle"]);

  const reader = loadReader();
  function selected(preset) {
    checkRoute(reader, account, "#simplicissimus-timeline?preset=" + preset, preset);
    return [...timeline.prepare(account.geography, reader.dynamicView).eventById.keys()];
  }
  assert.deepEqual(selected("alone").slice(-2), ["deposit", "finder"]);
  assert.deepEqual(selected("captain"), events.filter(v => v.segment === "report").map(v => v.id));
  assert.deepEqual(selected("complete"), events.map(v => v.id));
});

test("The handover returns to the hut and leaves the final crossing uncharted", () => {
  assert.ok(island.geography.allEstimated);
  const here = island.places.settlements;
  assert.ok(here.Summit[1] < here["Palm plain"][1]);
  assert.ok(here.Spring[0] < here["Brook mouth"][0]);
  assert.deepEqual(pair.stops, ["Landing", "Palm plain", "Summit", "Spring", "Brook mouth", "Landing", "The hut"]);
  assert.deepEqual(visitors.stops, ["The hut", "Cavern", "The hut", "Cornelissen’s ship"]);
  assert.deepEqual(island.passages.filter(p => p.break).map(p => [p.from, p.to]), [["The hut", "Cornelissen’s ship"]]);
  const reader = loadReader(), hash = "#simplicissimus?visit=visitors%2Fgift";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  const visit = reader.findVisit(island, params.visit);
  assert.equal(visit.route, visitors);
  assert.equal(visit.index, 2);
  checkRoute(reader, account, visitors.visits[visit.index].links[0].hash, "gift");
  for (const v of [...pair.visits, ...visitors.visits]) {
    for (const link of v.links || []) checkRoute(reader, account, link.hash);
  }
});

test("Of the two fortnights only Einsiedeln is a stay", () => {
  const at = id => samples.find(s => s.id === id);
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.place, s.end - s.position, s.unit, s.kind]),
    [["Einsiedeln", 14, "day", "dwell"]]);
  assert.equal(at("arrive").position - at("embark").position, 8);
  assert.equal(at("return").position - at("kiss").position, 14);
  assert.equal(at("return").kind, "arrival");
  assert.equal(at("return").stationId, at("lodge").stationId);
  assert.ok(legs.some(l => l.from === "doctors" && l.to === "livery" && l.uncertain));
  checkRoute(loadReader(), trip, "#simplicissimus-itinerary?item=return", "return");
});

test("The illustrated island, chronicle and itinerary cite Goodrick and fit the library", () => {
  for (const row of [...pair.visits, ...visitors.visits, ...links, ...legs]) {
    assert.match(row.locator, /lines \d+–\d+/);
    assert.deepEqual(row.refs, [0, 1]);
  }
  const readings = {
    2: "raid name burial guard calf troopers camp loan forecast rescue",
    3: "double fold cellar terms marriage credit",
    4: "post orpheus flight bill draft rhine oliver inn",
    5: "vow will adoption lossfriend second birth door",
    6: "plan spring orders mill king oars home oracle",
    9: "chest grace penance", 10: "salt wine garden", 14: "list", 15: "coach", 16: "lake common",
  };
  const parallels = { conversion: 2, arrive: 3, return: 4 };
  const german = {
    dream: [13], baldanders: [13], pass: [7], page: [7], coat: [7, 8], egypt: [8], captivity: [8],
    bargain: [8], signs: [11], pact: [11, 12], alms: [12], holland: [12],
  };
  for (const event of events) {
    if (german[event.id]) {
      assert.match(event.locator, /^German Continuatio VI\.\d+(?:–\d+)? · .+/);
      assert.deepEqual(event.refs, german[event.id]);
      for (const ref of event.refs) assert.match(account.geography.sources[ref], /Continuatio .*German/);
    } else {
      assert.match(event.locator, /lines \d+–\d+/);
      const ref = Object.keys(readings).find(n => readings[n].split(" ").includes(event.id));
      assert.deepEqual(event.refs, ref ? [0, 1, Number(ref)] : [0, 1]);
    }
  }
  for (const sample of samples) {
    assert.match(sample.locator, /lines \d+–\d+/);
    assert.deepEqual(sample.refs, parallels[sample.id] ? [0, 1, parallels[sample.id]] : [0, 1]);
  }
  for (const v of [...events, ...links, ...samples]) assert.deepEqual(v.books, ["The Adventurous Simplicissimus"]);
  for (const w of [island, account, trip]) {
    assert.match(w.geography.sources[1], /pg33858\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});

test("The German voyage supplies a prelude and a distinct account of the two deposits", () => {
  const all = account.books[0].routes.flatMap(r => r.visits);
  for (const event of events) assert.ok(all.some(v => v.place === event.name), event.id);
  const indexed = id => events.findIndex(e => e.id === id);
  assert.ok(indexed("spessart") < indexed("list") && indexed("list") < indexed("wreck"));
  assert.ok(indexed("sail") < indexed("alms") && indexed("alms") < indexed("holland"));
  assert.match(events[indexed("recovery")].note, /no corresponding recovery of the coins/);
  assert.match(events[indexed("alms")].note, /coins to Holland for the poor/);
  assert.match(events[indexed("pact")].note, /map/);
  assert.deepEqual(samples.slice(0, 4).map(s => s.place), ["Villingen", "Swiss village", "Schaffhausen", "Zurich"]);
  const reader = loadReader();
  for (const sheet of [island, account]) {
    const ids = new Set();
    for (const route of sheet.books[0].routes) {
      assert.deepEqual(route.visits.map(v => v.place), route.stops);
      assert.ok(route.stops.length >= 3);
      for (const v of route.visits) {
        assert.ok(!ids.has(v.id));
        ids.add(v.id);
        assert.match(v.locator, /lines \d+–\d+|^German Continuatio VI\.\d+/);
        for (const ref of v.refs) assert.ok(route.refs.includes(ref));
        for (const link of v.links) checkRoute(reader, sheet === island ? account : trip, link.hash);
      }
    }
  }
});
