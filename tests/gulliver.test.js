const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { fitProjection, project } = require("../tools/fit-projection");
const [map, timeline, itinerary] = require("./companion")(
  "gulliver", "gulliver", "gulliver-timeline", "gulliver-itinerary",
);
const { events, links } = timeline.geography;
const { samples, legs } = itinerary.geography.spec;
const event = id => events.find(e => e.id === id);
const locations = require("../data/volume-locations.json")["gullivers-travels"];
const routes = map.books[0].routes;

test("The Nile runs from Lake Victoria to the Mediterranean on the ports’ grid", () => {
  const controls = Object.entries(map.places.settlements).map(([id, pt]) => {
    const [lon, lat] = locations[id];
    return { id, lon, lat, at: pt.slice(0, 2) };
  });
  const fit = fitProjection({ controls, kind: "equirectangular" });
  assert.ok(fit.maxResidual < .1);
  assert.deepEqual(fit.inversions, []);
  const near = ([x, y], lon, lat) => {
    const [u, v] = project(fit, { lon, lat });
    return Math.hypot(x - u, y - v) < 1;
  };
  assert.ok(map.land.lakes.some(lake => lake.some(p => near(p, 33.19, .43))));
  assert.ok(map.land.rivers.some(line => near(line[0], 33.19, .43) && near(line.at(-1), 30.4, 31.46)));
  for (const line of [...map.land.rivers, ...map.land.lakes]) {
    assert.ok(line.every(([x, y]) => x >= 196 && x <= 993 && y >= 104 && y <= 700));
  }
});

test("Each voyage leaves a gap and no fictional island gets a position", () => {
  assert.equal(routes.length, 4);
  assert.deepEqual(map.passages.filter(p => p.break).map(p => [p.from, p.to]), [
    ["Bristol", "The Downs"], ["Cape of Good Hope", "The Downs"],
    ["Fort St. George", "Yedo"], ["Portsmouth", "Lisbon"],
  ]);
  for (const gap of map.passages.filter(p => p.break)) {
    assert.ok(gap.directed && !gap.via && !gap.mode);
  }
  for (const r of routes) {
    assert.equal(r.stops.at(-1), "The Downs");
    assert.ok(r.stops.every(p => Object.hasOwn(locations, p)));
  }
});

test("The ring, the sailor’s report and Wilcocks’s drift have separate accounts", () => {
  const reader = loadReader();
  const { route, index } = reader.findVisit(map, "second/ring");
  assert.equal(route.visits[index].label, "The box at sea");
  checkRoute(reader, timeline, route.visits[index].links[0].hash, "ring");
  assert.match(event("ring").note, /imagines an eagle/);
  assert.match(event("birds").note, /sailor saw three eagles/);
  assert.match(event("drift").note, /44° and longitude 143 belong to Wilcocks’s earlier drift/);
  assert.ok(event("ring").t < event("birds").t && event("birds").t < event("drift").t);
  assert.match(event("pirates").note, /183 without direction or reference meridian/);
  assert.match(event("guess").note, /45° S from words he overheard/);
  assert.equal(event("guess").certainty, "inferred");
});

test("Elapsed days check the wind, the tour, disputed stays and the whole span", () => {
  const spans = [
    ["first-stay", "1702-04-13", "1702-06-20"],
    ["weather", "1703-04-19", "1703-05-02"],
    ["road", "1703-08-17", "1703-10-26"],
    ["luggnagg", "1708-04-21", "1709-05-06"],
    ["third", "1706-08-05", "1710-04-17"],
    ["home-stay", "1710-04-17", "1710-08-07"],
    ["whole", "1699-05-04", "1715-12-05"],
  ];
  for (const [id, from, to] of spans) {
    const elapsed = (Date.parse(to) - Date.parse(from)) / 86400000;
    assert.equal(event(id).name, elapsed.toLocaleString("en-US") + " days");
    assert.equal(event(id).track, "count");
  }
  assert.equal(event("wind").certainty, "disputed");
  assert.equal(event("weather").date, "14 inclusive");
  assert.equal(event("weather").t, event("wind").t);
  assert.ok(event("sight").t < event("creek").t);
  assert.match(event("creek").note, /Brobdingrag/);
  assert.equal(event("exile").date, "15 Feb 1714–15");
  checkRoute(loadReader(), timeline, "#gulliver-timeline?event=wind", "wind");
});

test("Maldonada is one port called at twice around the ten-day visit", () => {
  const calls = samples.filter(s => s.stationId === "port" && s.unit === "step");
  assert.deepEqual(calls.map(s => s.visit), [1, 2]);
  const between = samples.filter(s => s.order > calls[0].order && s.order < calls[1].order);
  assert.deepEqual(between.map(s => s.stationId), ["ghosts"]);
  assert.match(calls[0].note, /expects at least a month/);
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.stationId, s.kind, s.unit, s.end - s.position]), [
    ["fort", "dwell", "day", 21], ["ghosts", "dwell", "day", 10], ["port", "dwell", "day", 14],
  ]);
  checkRoute(loadReader(), itinerary, "#gulliver-itinerary?item=again", "again");
});

test("The visits and both companions cite Swift and fit the library", () => {
  for (const m of [...events, ...links, ...samples, ...legs, ...routes.flatMap(r => r.visits)]) {
    assert.deepEqual(m.refs, [0]);
    assert.match(m.locator, /Part [1-4], chapter \d+, lines/);
  }
  for (const e of events) assert.deepEqual(e.books, ["Gulliver’s Travels"]);
  for (const w of [map, timeline, itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    assert.match(w.geography.sources[0], /pg829\.txt$/);
  }
});
