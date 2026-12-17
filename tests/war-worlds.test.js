const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [land, time, stops] = require("./companion")(
  "war-worlds", "war-worlds", "war-worlds-timeline", "war-worlds-itinerary",
);
const { events, links, spans, sessions } = time.geography;
const { samples, legs } = stops.geography.spec;
const visits = land.books[0].routes.flatMap(r => r.visits);
const event = id => events.find(e => e.id === id);
const sample = id => samples.find(s => s.id === id);

test("Wells puts the hedge and bridge in one hour, with the brothers apart", () => {
  const pair = events.filter(e => e.t === event("bridge").t);
  assert.deepEqual(pair.map(e => e.id), ["hedge", "bridge"]);
  assert.deepEqual(pair.map(e => e.track), ["narrator", "brother"]);
  assert.ok(sessions.every(s => s.members.length === 1));
  assert.ok(links.some(l => l.from === "hedge" && l.to === "bridge" && l.locator.includes("2921")));
  assert.match(event("bridge").note, /crossing to the refugees/);
  assert.ok(visits.every(v => !["Westminster Bridge", "Ostend"].includes(v.place)));
  assert.deepEqual(land.passages.filter(p => p.break).map(p => [p.from,p.to]), [["Trafalgar Square","Chalk Farm"]]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#war-worlds?visit=flight%2Fsquare");
  const { route, index } = reader.findVisit(land,params.visit);
  assert.equal(route.stops[index], "Trafalgar Square");
  checkRoute(reader, time, route.visits[index].links[0].hash, "bridge");
});

test("The page turns from Wednesday off Essex to a Sunday already under way", () => {
  const ship = event("sail"), house = event("return");
  assert.equal(house.readingOrder, ship.readingOrder + 1);
  assert.ok(event("bridge").t < house.t && house.t < event("pony").t && event("pony").t < ship.t);
  assert.match(house.date, /Sunday night/);
  assert.match(ship.date, /Wednesday/);
  assert.ok(links.some(l => l.from === ship.id && l.to === house.id && l.kind === "retrograde"));
  assert.deepEqual(spans.map(s => [s.t0,s.t1]), [[house.t,event("leave").t]]);
  const reader = loadReader();
  checkRoute(reader, time, "#war-worlds-timeline?event=return", "return");
  for (const v of visits) checkRoute(reader, time, v.links[0].hash);
});

test("Only the night at Halliford has a bar and the three lost days have no path", () => {
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id,s.unit,s.end-s.position]), [["halliford","night",1]]);
  assert.deepEqual(samples.filter(s => s.breakBefore).map(s => s.id), ["halliford","train"]);
  assert.ok(legs.every(l => sample(l.from).travelerId === sample(l.to).travelerId));
  assert.equal(sample("thirst").evidence, "disputed");
  assert.match(sample("thirst").note, /two glasses.*twelfth/);
  assert.equal(sample("exit").position, 15);
  assert.match(sample("hill").note, /Carver’s unproved/);
  checkRoute(loadReader(), stops, "#war-worlds-itinerary?item=halliford", "halliford");
});

test("Every visit, event and passage cites Wells and every view fits the library", () => {
  for (const m of [...visits,...events,...links,...samples,...legs]) {
    assert.match(m.locator, /^II?\.\d+/);
    assert.ok(m.refs.includes(0));
  }
  for (const e of events) assert.deepEqual(e.books, ["The War of the Worlds"]);
  for (const w of [land,time,stops]) {
    assert.match(w.geography.sources[0], /pg36\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
  }
});
