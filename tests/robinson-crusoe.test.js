const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [island, timeline, itinerary] = require("./companion")(
  "robinson-crusoe", "robinson-crusoe", "robinson-crusoe-timeline", "robinson-crusoe-itinerary",
);
const { events, links } = timeline.geography;
const { samples, legs } = itinerary.geography.spec;
const event = id => events.find(e => e.id === id);
const sample = id => samples.find(s => s.id === id);
const [crusoe, friday] = island.books[0].routes;

test("The freshwater brook reaches the tidal inlet above both landings", () => {
  const { coast: [shore], rivers: [brook], hills } = island.land;
  const sites = island.places.settlements;
  const [x,y] = brook.at(-1);
  assert.ok(shore.some(([a,b]) => a === x && b === y));
  assert.ok(brook[0][1] < y && y < sites["The creek"][1]);
  assert.ok(sites["The crossing"][0] < x && x < sites["Raft cove"][0]);
  const [wallX,wallY] = sites["Crusoe’s wall"];
  assert.ok(hills.some(h => h[0][0] < wallX && h.at(-1)[0] > wallX && h.every(([,v]) => v < wallY)));
  assert.ok([...shore, ...brook, ...hills.flat()].every(([u]) => u >= island.places.regions["The creek"][0]));
  assert.match(island.geography.note, /3375–3385/);
});

test("Crusoe’s two possible weeks shift the seventh cuts and keep the month fixed", () => {
  const cuts = island.geography.lines.map(l => l.points)
    .filter(p => p.length === 5 && p[0][0] === p[4][0] && p[0][1] === p[4][1] && p[0][1] < p[1][1] && p[1][1] < p[2][1] && p[1][0] === p[2][0])
    .map(p => p[1][0] - p[0][0]);
  const a = cuts.filter(n => n > 0), b = cuts.filter(n => n < 0).map(Math.abs);
  const ratios = series => series.map(n => n / Math.min(...series));
  assert.deepEqual(ratios(a), [1,1,1,2,1,1,1,4,1,1,2,1,1,1,1]);
  assert.deepEqual(ratios(b), [1,1,1,1,2,1,1,4,1,1,1,2,1,1,1]);
  assert.match(island.books[0].limits, /hypothetical/);
  assert.ok(island.geography.allEstimated);
});

test("One landing and a lost Sunday leave the weekday of Friday’s rescue open", () => {
  assert.ok(links.some(e => e.from === "journal" && e.to === "landing" && e.kind === "retrograde"));
  assert.match(event("sunday").note, /11th Sunday/);
  assert.match(event("sleep").note, /never finds out how/);
  const days = (Date.UTC(1660, 8, 30) - Date.UTC(1659, 8, 30)) / 86400000;
  assert.equal(event("leap").name, days + " days");
  assert.equal(event("fast").name, "365 days");
  assert.match(event("leap").note, /29 February 1660/);
  assert.ok(links.some(e => e.from === "sunday" && e.to === "name"));
  assert.match(event("name").note, /Only Crusoe supplies the weekday/);
  assert.match(event("moon").note, /never recovered his day count/);
  checkRoute(loadReader(), timeline, "#robinson-crusoe-timeline?event=name", "name");
});

test("Friday returns to his father and the Spaniard before Crusoe counts three subjects", () => {
  assert.deepEqual(island.passages.filter(p => p.break).map(p => [p.from,p.to]), [
    ["Raft cove", "Crusoe’s wall"], ["The far cave", "His father’s canoe"],
  ]);
  assert.deepEqual(friday.stops.slice(6,11), [
    "His father’s canoe", "The Spaniard", "His father’s canoe", "The Spaniard", "His father’s canoe",
  ]);
  assert.ok(event("check").t < event("lift").t && event("lift").t < event("rule").t);
  assert.ok(links.some(e => e.from === "paddle" && e.to === "rule"));
  const reader = loadReader(), hash = "#robinson-crusoe?visit=friday%2Fcheck";
  const {worldId,params} = reader.parseHashRoute(hash);
  assert.equal(reader.formatHashRoute(worldId,params), hash);
  const {route,index} = reader.findVisit(island,params.visit);
  assert.equal(route,friday);
  assert.equal(index,8);
  checkRoute(reader,timeline,route.visits[index].links[0].hash,"check");
  for (const visit of [...crusoe.visits, ...friday.visits]) checkRoute(reader,timeline,visit.links[0].hash);
});

test("Lisbon receives the goods first and the ship’s date contradicts the long stay", () => {
  assert.deepEqual(samples.filter(s => s.travelerId === "goods").map(s => s.place), ["London","Lisbon","Brazil"]);
  assert.deepEqual(samples.filter(s => s.place === "Lisbon").map(s => s.id), ["consignment","friday"]);
  assert.equal(sample("landing").stationId,sample("revisit").stationId);
  assert.ok(sample("landing").breakBefore && sample("revisit").breakBefore);
  assert.equal(sample("years").evidence,"disputed");
  assert.match(sample("years").note,/28 years, 2 months and 19 days.+27 years, 2 months and 19 days/);
  assert.match(sample("revisit").note,/about twenty days/);
  assert.deepEqual(samples.filter(s => s.end != null).map(s => [s.id,s.end-s.position,s.unit]), [["snow",20,"day"]]);
  assert.match(sample("snow").note,/minimum/);
  checkRoute(loadReader(), itinerary, "#robinson-crusoe-itinerary?item=years", "years");
});

test("Each step is sourced to the Gutenberg text and all three views fit the library", () => {
  for (const x of [...crusoe.visits,...friday.visits,...events,...links,...samples,...legs]) {
    assert.match(x.locator,/^Lines \d+–\d+/);
    assert.deepEqual(x.refs,[0]);
    assert.ok(x.note);
  }
  for (const e of events) assert.deepEqual(e.books,["Robinson Crusoe"]);
  for (const view of [island,timeline,itinerary]) {
    assert.match(view.geography.sources[0],/pg521\.txt$/);
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});

test("The shore walks, the boarding party and the cave prisoners use distinct recorded paths", () => {
  const routes = island.books[0].routes;
  const path = prefix => routes.find(r => r.visits[0].id.startsWith(prefix + "/"));
  assert.deepEqual(path("crossing").stops.slice(2,5), ["The pole", "Lost valley", "The pole"]);
  assert.deepEqual(path("search").stops.slice(-3), ["The creek", "The decoy", "The creek"]);
  assert.deepEqual(path("prisoners").stops, ["The creek", "The far cave", "The bower", "Crusoe’s wall"]);
  assert.deepEqual(path("recover").stops.slice(0,3), ["Longboat", "English ship", "Raft cove"]);
  for (const route of routes) {
    assert.deepEqual(route.visits.map(v => v.place), route.stops);
    for (const [i,to] of route.stops.slice(1).entries()) {
      const from = route.stops[i];
      assert.ok(island.passages.some(p => p.from === from && p.to === to ||
        !p.directed && p.from === to && p.to === from), from + " to " + to);
    }
  }
});

test("Every chapter and every event can be reached by a cited reading", () => {
  const walked = new Set(timeline.books[0].routes.flatMap(r => r.stops));
  assert.deepEqual(walked, new Set(events.map(e => e.name)));
  const { index } = require("../research/expansion-v4/robinson-crusoe.json");
  const positions = events.map(e => Number(e.date.split(" ")[1]));
  assert.deepEqual(positions, positions.toSorted((a,b) => a-b));
  for (const chapter of index)
    assert.ok(positions.some(p => chapter.start <= p && p <= chapter.end), chapter.heading);
  const reader = loadReader(), verified = new Set();
  for (const w of [island,timeline]) for (const route of w.books[0].routes) {
    for (const visit of route.visits) {
      assert.match(visit.locator, /^Lines \d+–\d+.* · Chapters? [IVX]+/);
      assert.deepEqual(visit.refs, [0]);
      for (const { hash } of visit.links) {
        if (verified.has(hash)) continue;
        const target = hash.includes("?event=") ? timeline : itinerary;
        checkRoute(reader, target, hash, hash.split("=")[1]);
        verified.add(hash);
      }
    }
  }
});

test("The headland is sighted at sea and the last mention of a return has no sailing date", () => {
  assert.equal(sample("cape").kind, "sighting");
  assert.equal(sample("increased").kind, "report");
  assert.equal(sample("increased").stationId, sample("revisit").stationId);
  assert.ok(sample("increased").breakBefore && sample("increased").end == null);
  assert.ok(event("nephew").t < event("raid").t && event("raid").t < event("revisit").t);
  assert.ok(event("revisit").t < event("supply").t && event("supply").t < event("later").t);
  assert.match(event("later").locator, /10183–10197 · Chapter XX/);
});
