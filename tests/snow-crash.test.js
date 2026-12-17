const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const [road, clock, cards] = require("./companion")("snow-crash", "snow-crash", "snow-crash-timeline", "snow-crash-cards");

test("Hiro’s route ends where Y.T. takes the pizza and his card", () => {
  const [car, board] = road.books[0].routes;
  assert.equal(car.stops.at(-1), "Dry pool");
  assert.deepEqual(board.stops.filter(s => car.stops.includes(s)), ["Dry pool"]);
  assert.deepEqual(board.stops.slice(-2), ["White Columns", "5 Oglethorpe Circle"]);
  const reader = loadReader();
  const hash = "#snow-crash?visit=board%2Fpool";
  const { worldId, params } = reader.parseHashRoute(hash);
  assert.equal(reader.formatHashRoute(worldId, params), hash);
  const pick = reader.findVisit(road, params.visit);
  assert.equal(pick.route, board);
  assert.equal(pick.index, 0);
  const [timer, paper] = board.visits[pick.index].links;
  checkRoute(reader, clock, timer.hash, "pool");
  checkRoute(reader, cards, paper.hash, "business");
});

test("The interval on the box includes the conversation and a last 22 seconds inside White Columns", () => {
  const g = clock.geography;
  const deadline = g.clock.phases[0].t1;
  assert.equal(deadline, 1800);
  const readings = g.events.filter(e => e.t <= deadline);
  assert.equal(readings.length, 9);
  assert.deepEqual(g.events.filter(e => e.clockValue), readings);
  const times = [...new Set(readings.map(e => e.t))];
  assert.deepEqual(times, [1200, 1326, 1463, 1517, 1772, 1794]);
  const at = id => g.events.find(e => e.id === id).t;
  assert.equal(at("pool"), at("stopped"));
  assert.equal(at("drop") - at("pool"), 277);
  assert.equal(at("drop") - at("approach"), 22);
  assert.equal(deadline - at("drop"), 6);
  assert.match(g.chronology.uncertainty, /conversation/);
  for (const mark of [...g.events, ...g.links]) {
    assert.deepEqual(mark.books, ["Snow Crash"]);
    assert.ok(mark.locator && mark.refs.length && mark.refs.every(i => g.sources[i]));
  }
  checkRoute(loadReader(), clock, "#snow-crash-timeline?event=approach", "approach");
});

test("Juanita’s gift precedes Da5id opening a different card", () => {
  const spec = cards.geography.spec;
  const holder = id => spec.find(m => m.id === id);
  const links = spec.filter(m => m.mark === "link");
  assert.ok(spec.indexOf(holder("librarian")) < spec.indexOf(holder("sample")));
  assert.match(holder("librarian").note, /Emanuel Lagos/);
  assert.match(holder("juanita").note, /before Da5id/);
  const neighbours = id => links.filter(m => [m.from,m.to].includes(id)).map(m => m.from === id ? m.to : m.from);
  assert.deepEqual(neighbours("librarian"), ["juanita", "research"]);
  assert.deepEqual(neighbours("sample"), ["da5id", "mercy"]);
  assert.equal(holder("later").line, "dashed");
  checkRoute(loadReader(), cards, "#snow-crash-cards?item=librarian", "librarian");
});

test("After the timer the pursuit unfolds in chapter order through the airport pickup", () => {
  const { events, clock: ruler } = clock.geography;
  const later = events.filter(e => e.t > ruler.phases[0].t1);
  assert.ok(later.every(e => /^Ch\. \d+/.test(e.date) && !e.clockValue));
  const event = id => later.find(e => e.id === id);
  for (const sequence of [
    ["gift", "opened", "mercy", "scroll", "scan", "cube", "benefit"],
    ["tags", "stun", "van", "tablet", "broadcast", "alarm", "rescue", "home"],
    ["pier", "sinking", "yacht", "pilot", "breach", "reunion"],
  ]) {
    sequence.slice(1).forEach((id,i) => assert.ok(event(sequence[i]).t < event(id).t));
  }
  assert.equal(event("port").track, "street");
  assert.equal(event("fathers").track, "babel");
  assert.equal(event("engine").date, "Ch. 71");
  assert.equal(later.at(-1).id, "home");
  for (const book of [clock.books[0],road.books[0]]) {
    const ids = new Set();
    for (const route of book.routes) {
      assert.deepEqual(route.visits.map(v=>v.place), route.stops);
      for (const visit of route.visits) {
        assert.ok(!ids.has(visit.id));
        ids.add(visit.id);
        assert.ok(visit.locator && visit.note && visit.refs.length && visit.refs.every(i=>book.sources[i]));
      }
    }
  }
});

test("The salvaged yacht snags and a guide pilots the smaller boat", () => {
  const sea = road.books[0].routes.find(r => r.visits[0].id === "sea/kowloon");
  assert.deepEqual(sea.stops.slice(0,5), ["Kowloon","Life raft","Pirate yacht","Cargo nets","Clear water"]);
  assert.match(sea.visits[3].note, /yacht/);
  const names = road.books[0].routes.flatMap(r=>r.stops);
  for (const place of ["Port 127","Nagasaki","Eridu","Black Sun"]) assert.ok(!names.includes(place));
  const objects = cards.geography.spec.filter(m => ["broken","photograph","microphone"].includes(m.id));
  assert.deepEqual(objects.map(m => [m.from,m.to]), [
    ["parcel","fragments"], ["fragments","picture"], ["picture","voices"],
  ]);
  for (const item of objects) assert.match(item.locator, /Chapter 61/);
});

test("Every event has a guided visit, including the paired displays and the loss of the Kowloon", () => {
  const events = clock.geography.events.map(e=>e.name);
  const visits = clock.books[0].routes.flatMap(r=>r.visits.map(v=>v.place));
  assert.deepEqual(visits.toSorted(),events.toSorted());
});
