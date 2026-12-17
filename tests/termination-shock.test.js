const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const [map, timeline, itinerary] = require("./companion")(
  "termination-shock", "termination-shock", "termination-shock-timeline", "termination-shock-itinerary"
);

test("The jet and pickup converge on the runway, then share a way out by water", () => {
  const [pilot, hunter, together] = map.books[0].routes;
  assert.equal(pilot.stops.at(-1), "Waco airport");
  assert.deepEqual(hunter.stops.slice(-2), ["Fence road", pilot.stops.at(-1)]);
  assert.equal(together.stops[0], pilot.stops.at(-1));
  const modes = route => route.stops.slice(1).map((to, i) => {
    const leg = map.passages.find(p => p.from === route.stops[i] && p.to === to);
    return leg.break ? "cut" : leg.mode;
  });
  assert.deepEqual(modes(pilot), ["air"]);
  assert.deepEqual(modes(hunter), ["river", "cut", "cut", "cut", "land"]);
  assert.deepEqual(modes(together), ["land", "river", "river"]);
  assert.ok(map.books[0].routes.every(r => !r.stops.includes("Houston")));
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#termination-shock?visit=hunt%2Froad");
  const { route, index } = reader.findVisit(map, params.visit);
  assert.equal(route.visits[index].place, "Fence road");
  assert.match(route.visits[index].note, /16:06/);
});

test("One impact precedes recognition and face-to-face contact in Texas", () => {
  const { events, sessions } = timeline.geography;
  const { camera, impact, pigs, sample, road, crash, meeting } = Object.fromEntries(events.map(e => [e.id,e]));
  assert.ok(camera.t < impact.t && impact.t < pigs.t && pigs.t < meeting.t);
  assert.equal(crash.t, impact.t);
  assert.ok(road.t < impact.t);
  assert.ok(sample.t < camera.t && sample.readingOrder > pigs.readingOrder);
  assert.match(impact.note, /before the wheels touch/);
  assert.doesNotMatch(camera.note + impact.note, /pigs|Snout/i);
  assert.equal(sessions.find(s => s.members.length === 2).eventId, meeting.id);
  const reader = loadReader();
  for (const visit of map.books[0].routes.flatMap(r => r.visits)) {
    for (const link of visit.links || []) checkRoute(reader, timeline, link.hash);
  }
  checkRoute(reader, timeline, "#termination-shock-timeline?event=impact", "impact");
});

test("Houston remains two proposals and only the boat ramp gets a measured stay", () => {
  const { samples, legs } = itinerary.geography.spec;
  const plans = samples.filter(s => s.stationId === "houston");
  assert.deepEqual(plans.map(s => s.id), ["by-air", "ride"]);
  assert.ok(plans.every(s => s.kind === "requested-dwell" && s.end == null));
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.place,s.end-s.position,s.unit]),
    [["Boat ramp",1,"night"]]);
  assert.equal(samples.at(-1).kind, "elapsed");
  for (const event of [...samples, ...legs, ...timeline.geography.events, ...timeline.geography.links]) {
    assert.ok(event.locator && event.refs.length, event.id);
  }
  checkRoute(loadReader(), itinerary, "#termination-shock-itinerary?item=overnight", "overnight");
});
