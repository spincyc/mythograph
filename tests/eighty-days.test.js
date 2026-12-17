const assert = require("node:assert/strict");
const { test } = require("node:test");
const { prepare } = require("../atlas/render/timeline-layout");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { fitProjection } = require("../tools/fit-projection");
const { loadReader, checkRoute } = require("./reader-route");

const views = require("./companion")("eighty-days", "eighty-days", "eighty-days-timeline", "eighty-days-itinerary");
const [map, timeline, itinerary] = views;
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);

test("Fogg and Passepartout sail separately, then cross one Pacific seam together", () => {
  const branches = map.passages.filter(p => p.from === "Hong Kong");
  assert.deepEqual(branches.map(p => [p.names[0], p.to]), [["Fogg and Aouda", "Yokohama"], ["Passepartout", "Yokohama"]]);
  assert.notDeepEqual(branches[0].via, branches[1].via);
  assert.equal(event("solo").certainty, "disputed");
  assert.match(event("solo").note, /6 November.*7 November/);
  assert.match(event("log").note, /Wednesday.*Friday/);
  const [cut] = map.passages.filter(p => p.break);
  assert.match(cut.break, /XXIV.*single crossing/);
  assert.equal(cut.via, undefined);
  const left = map.places.estimates[cut.to], right = map.places.estimates[cut.from];
  assert.deepEqual([left[0], right[0]], [34, 1366]);
  assert.equal(left[1], right[1]);
  const stops = map.books[0].routes.at(-1).stops;
  assert.deepEqual(stops.slice(0, 4), ["Yokohama", cut.from, cut.to, "San Francisco"]);

  const coordinates = require("../data/volume-locations.json")["around-the-world-in-eighty-days"];
  const controls = Object.entries(map.places.settlements).map(([id, point]) => {
    const [lon, lat] = coordinates[id];
    return { id, lat, lon, at: point.slice(0, 2) };
  });
  const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude: 0, scale: { distance: 3000, units: "km" } });
  assert.ok(fit.maxResidual < .1);
  assert.deepEqual(fit.inversions, []);
  assert.equal(map.geography.scale.width, fit.scale.width);
});

test("The rivers meet at Allahabad and near Omaha, with Great Salt Lake west of Ogden", () => {
  const { rivers, lakes, ridges, hills, coast } = map.land;
  const { settlements } = map.places;
  for (const city of ["Allahabad", "Omaha"]) {
    const [x, y] = settlements[city];
    const mouth = rivers.map(line => line.at(-1)).find(([a, b]) => Math.hypot(x - a, y - b) < 1);
    assert.ok(mouth, city);
    assert.ok(rivers.some(line => line.slice(1, -1).some(([a, b]) => a === mouth[0] && b === mouth[1])), city);
  }
  const [x, y] = settlements.Ogden;
  assert.ok(lakes.some(lake => lake.every(([a, b]) => a < x && Math.hypot(x - a, y - b) < 5)));
  assert.ok(ridges.some(range => range.some(([a, b]) => a > x && a < settlements["Medicine Bow"][0] && Math.abs(b - y) < 5)));
  assert.ok([coast, rivers, lakes, ridges, hills].flat(2).every(([, y]) => y < 570), "keep the hour scale and dials clear");
});

test("The eastern and western edges share the twelfth hour of the circuit", () => {
  const { titles, estimates } = map.places;
  const left = estimates["180° towards America"][0], right = estimates["180° from Japan"][0];
  for (const direction of ["E", "W"]) assert.ok(titles["180° " + direction + " · +12 h"]);
  assert.equal(titles["90° E · +6 h"][0], left + (right - left) * .75);
  assert.equal(titles["90° W · +18 h"][0], left + (right - left) * .25);
});

test("The wedding errand changes the verdict before the club door opens, but the reader learns why afterward", () => {
  const x = projection => {
    const { eventById } = prepare(timeline.geography, { projection });
    return id => eventById.get(id).at[0];
  };
  const journey = x("story"), pages = x("reading");
  assert.equal(journey("arrival"), journey("explain"));
  assert.ok(journey("proposal") < journey("errand") && journey("errand") < journey("finish"));
  assert.ok(pages("finish") < pages("errand") && pages("errand") < pages("explain"));
  assert.ok(journey("transfer") < journey("reunion") && pages("transfer") > pages("reunion"));
  assert.match(event("proposal").note, /Aouda.*Monday/);
  assert.match(event("errand").note, /Sunday.*Saturday/);
  assert.match(event("finish").note, /second 57.*before second 60/);
  assert.match(event("explain").note, /Friday.*23 hours 55 minutes/);
  assert.ok(links.some(l => l.from === "errand" && l.to === "finish" && l.kind === "causal"));
  assert.ok([...links, ...events].every(e => e.locator && e.refs.includes(0) && e.books[0] === timeline.title));
  const reader = loadReader();
  checkRoute(reader, timeline, "#eighty-days-timeline?event=errand", "errand");
  checkRoute(reader, timeline, "#eighty-days-timeline?preset=chapters", "chapters");
});

test("The train’s stop includes the visit, and the wedding errand has no invented start for the wait", () => {
  const { samples } = itinerary.geography.spec;
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.stationId, s.unit, s.end - s.position]),
    [["ogden", "hour", 6], ["salt", "hour", 2]]);
  assert.match(samples.find(s => s.id === "visit").note, /within the six/);
  assert.equal(samples.find(s => s.id === "wait").kind, "stop");
  assert.match(samples.find(s => s.id === "home").note, /Sunday/);
  const reader = loadReader();
  const hash = reader.formatHashRoute(map.id, { visit: "east/station" });
  assert.equal(hash, "#eighty-days?visit=east%2Fstation");
  const { route, index } = reader.findVisit(map, reader.parseHashRoute(hash).params.visit);
  const visit = route.visits[index];
  assert.equal(visit.place, "London");
  assert.equal(visit.links[1].hash, "#eighty-days-itinerary?item=home");
  checkRoute(reader, itinerary, visit.links[1].hash, "home");
});

test("Verne’s visits open the cited scenes and all three plates fit", () => {
  assert.deepEqual(lintCanon({ worlds: views, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  for (const w of views) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
});
