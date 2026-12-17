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
  const times = [...new Set(g.events.map(e => e.t))];
  assert.deepEqual(times, [1200, 1326, 1463, 1517, 1772, 1794]);
  const at = id => g.events.find(e => e.id === id).t;
  assert.equal(at("pool"), at("stopped"));
  assert.equal(at("drop") - at("pool"), 277);
  assert.equal(at("drop") - at("approach"), 22);
  assert.equal(g.clock.t1 - at("drop"), 6);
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
