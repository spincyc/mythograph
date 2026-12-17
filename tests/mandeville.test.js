const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { prepare } = require("../atlas/render/timeline-layout");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, timeline, itinerary] = require("./companion")(
  "mandeville", "mandeville", "mandeville-timeline", "mandeville-itinerary",
);
const { routes } = map.books[0];
const { events, links } = timeline.geography;
const { samples, legs } = itinerary.geography.spec;

test("High ground follows Mount Joy and Hebron, leaving the coastal plain and facing illustration clear", () => {
  const [seam] = map.geography.panels.x;
  const { coast, hills } = map.land;
  const [rames] = map.places.settlements.Rames;
  assert.ok(coast.length && coast.flat().every(([x]) => x <= seam));
  assert.ok(hills.flat().every(([x]) => rames < x && x < seam));
  for (const [x, y] of [map.places.estimates["Mount Joy"], map.places.settlements.Hebron]) {
    assert.ok(hills.flat().some(([a, b]) => Math.hypot(a - x, b - y) < 16));
  }
});

test("Two tellings of the first view share Samuel’s tomb and one stop before Jerusalem", () => {
  const reader = loadReader();
  const hash = "#mandeville?visit=port%2Fjoy";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(worldId, map.id);
  const { route, index } = reader.findVisit(map, params.visit);
  assert.deepEqual(route.stops, ["Jaffa", "Rames", "Dispolis", "Emmaus", "Mount Joy", "Jerusalem"]);
  assert.equal(index, 4);
  const sight = route.visits[index];
  assert.match(sight.locator, /XI · 2430–2433 and XIV · 3154–3156/);
  assert.match(sight.note, /Samuel’s tomb/);
  assert.deepEqual(Object.keys(map.places.estimates).sort(), ["Emmaus", "Mount Joy"]);
  assert.ok(links.some(link => link.from === "name" && link.to === "sight"));
  assert.deepEqual(events.filter(e => e.track === "joy").map(e => [e.id, e.t]),
    [["name", 11], ["samuel", 12], ["sight", 14]]);
  checkRoute(reader, timeline, "#mandeville-timeline?event=name", "name");
  checkRoute(reader, itinerary, "#mandeville-itinerary?item=view", "view");
  for (const { hash } of routes.flatMap(r => r.visits.flatMap(v => v.links || []))) {
    const target = reader.parseHashRoute(hash);
    checkRoute(reader, target.worldId === timeline.id ? timeline : itinerary, hash, target.params.event || target.params.item);
  }
});

test("The guide keeps Jaffa’s two mileages distinct and repeats the time from the port", () => {
  const find = id => events.find(e => e.id === id);
  assert.equal(find("radius").name, "Jaffa · 16 miles");
  assert.equal(find("miles").name, "Jaffa · 36 miles");
  assert.deepEqual(["haven", "repeat"].map(id => find(id).t), [5, 14]);
  assert.ok(links.some(l => l.from === "haven" && l.to === "repeat"));
  assert.ok(links.some(l => l.from === "radius" && l.to === "miles"));
  assert.match(find("units").note, /Jericho to Jaffa/);
  const xs = projection => {
    const { eventById } = prepare(timeline.geography, { projection });
    return ["direct", "repeat", "miles", "sight"].map(id => eventById.get(id).at[0]);
  };
  assert.equal(new Set(xs("story")).size, 1);
  assert.ok(xs("reading").every((x, i, list) => !i || list[i-1] < x));
  const jump = map.passages.find(p => p.from === "Jaffa" && p.to === "Jerusalem");
  assert.ok(jump.directed && jump.break && !jump.via && !jump.mode);
});

test("The sight costs no extra step and neither resting place gains a duration", () => {
  const fromSea = samples.filter(s => s.travelerId === "sea");
  const byLand = samples.filter(s => s.travelerId === "land");
  const [hill, eye, city] = fromSea.slice(-3);
  assert.equal(hill.place, "Mount Joy");
  assert.equal(eye.place, city.place);
  assert.equal(eye.kind, "sighting");
  assert.equal(city.kind, "arrival");
  assert.equal(eye.position, hill.position);
  assert.equal(city.position, eye.position + 1);
  assert.deepEqual(byLand.slice(-3).map(s => s.place), ["Rames", "Emmaus", "Jerusalem"]);
  assert.ok(!byLand.some(s => s.kind === "sighting"));
  assert.ok(samples.every(s => s.unit === "step" && s.end === undefined));
  const traveler = id => samples.find(s => s.id === id).travelerId;
  assert.ok(legs.every(l => traveler(l.from) === traveler(l.to)));
  for (const row of [...events, ...links, ...samples, ...legs]) {
    assert.deepEqual(row.books, ["The Travels of Sir John Mandeville"]);
    assert.deepEqual(row.refs, [0]);
    assert.match(row.locator, /^[IVX]+ · \d/);
  }
  for (const w of [map, timeline, itinerary]) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
});
