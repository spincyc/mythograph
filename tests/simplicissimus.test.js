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
  for (const row of [...pair.visits, ...visitors.visits, ...events, ...links, ...samples, ...legs]) {
    assert.match(row.locator, /lines \d+–\d+/);
    assert.deepEqual(row.refs, [0, 1]);
  }
  for (const v of [...events, ...links, ...samples]) assert.deepEqual(v.books, ["The Adventurous Simplicissimus"]);
  for (const w of [island, account, trip]) {
    assert.match(w.geography.sources[1], /pg33858\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
