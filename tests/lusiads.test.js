const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [map, time, itinerary] = require("./companion")("lusiads", "lusiads", "lusiads-timeline", "lusiads-itinerary");
const { events, links } = time.geography;
const event = id => events.find(e => e.id === id);
const { samples } = itinerary.geography.spec;
const fleet = map.books[0].routes[0];

test("Quiloa lies between the Rufiji and Ruvuma mouths, off the fleet’s course", () => {
  const { Quiloa: [qx, qy] } = require("../data/lusiads/map.json").anchors;
  const { coast, lakes, rivers, hills, roads } = map.land;
  const [divide] = map.geography.panels.x;
  for (const layer of [coast, lakes, rivers, hills]) {
    assert.ok(layer.length && layer.flat().every(([x]) => x < divide), "terrain stays west of the barge");
  }
  // The two river mouths bracket Kilwa Kisiwani at the map’s 200 km scale.
  const mouths = rivers.map(line => line.at(-1)).filter(([x, y]) =>
    Math.hypot(x - qx, y - qy) < map.geography.scale.width &&
    coast[0].some(([cx, cy]) => Math.hypot(x - cx, y - cy) < 3));
  assert.ok(mouths.some(([x, y]) => x < qx && y < qy), "Rufiji to the northwest");
  assert.ok(mouths.some(([x, y]) => x > qx && y > qy), "Ruvuma to the southeast");
  const leg = roads[0].points;
  const north = leg.findIndex(([, y]) => y < qy);
  assert.ok(north > 0 && leg[north - 1][0] > qx && leg[north][0] > qx);
  assert.ok(!fleet.stops.includes("Quiloa"));
});

test("Vasco reverses the first two dangers and gives the last one a longer name", () => {
  const first = events.filter(e => links.some(l => l.from === e.id));
  const recaps = events.filter(e => e.narrativeRole === "recap");
  assert.deepEqual(first.map(e => e.name), ["Mozambique", "Past Quiloa", "Mombas"]);
  assert.deepEqual(recaps.map(e => e.locator), ["V · 7629", "V · 7630", "V · 7630"]);
  assert.deepEqual(recaps.map(e => e.t), [first[1].t, first[0].t, first[2].t]);
  assert.deepEqual(links.map(l => l.to), recaps.map(e => e.id));
  for (const link of links) assert.equal(event(link.from).t, event(link.to).t);
  for (const e of [...events, ...links]) {
    assert.ok(e.locator && e.note && e.refs.includes(0));
    assert.deepEqual(e.books, ["The Lusiads"]);
  }
  assert.ok(event("reply").order < recaps[0].order && recaps[2].order < event("catchup").order);
  assert.ok(event("catchup").order < event("parting").order);
});

test("The king’s visit opens all three memories and the moored barge", () => {
  assert.deepEqual(fleet.stops, ["Mozambique", "Mombas", "Melinda"]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#lusiads?visit=fleet%2Flistener");
  assert.equal(reader.findVisit(map, params.visit).index, 2);
  const targets = fleet.visits[2].links;
  assert.equal(targets[0].hash, "#lusiads-timeline?event=again-quiloa");
  for (const {hash} of fleet.visits.flatMap(v => v.links)) {
    const {params} = reader.parseHashRoute(hash);
    checkRoute(reader, params.item ? itinerary : time, hash, params.item ?? params.event);
  }
  checkRoute(reader, itinerary, targets[3].hash, "question");
});

test("Two parties share a night at Mombas, and only the heralds go to the shrine", () => {
  const bars = samples.filter(s => s.end != null);
  assert.deepEqual(bars.map(s => [s.panelId, s.travelerId, s.place]), [
    ["dark", "fleet", "Mombas"], ["dark", "scouts", "The shrine"], ["lights", "fleet", "Melinda"],
  ]);
  for (const s of bars) assert.deepEqual([s.kind, s.unit, s.end - s.position], ["dwell", "night", 1]);
  assert.deepEqual(samples.filter(s => s.place === "Quiloa").map(s => s.kind), ["sighting","report"]);
  const hearing = samples.filter(s => s.panelId === "words");
  assert.deepEqual(hearing.filter(s => s.travelerId === "fleet").map(s => s.place), ["Melinda", "Melinda", "Indian Ocean"]);
  assert.deepEqual(hearing.filter(s => s.kind === "report").map(s => s.place), ["Quiloa", "Mozambique", "Mombas", "Vasco’s barge"]);
});

test("The Calicut comparison keeps Mickle’s standard separate from the seizure of the factors", () => {
  assert.ok(event("india").order < event("calicut").order);
  assert.deepEqual(event("detention").refs, [0,1]);
  assert.deepEqual(event("release").refs, [0,2]);
  assert.match(event("release").note, /aboard before/);
  for (const w of [map, time, itinerary]) assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
});
