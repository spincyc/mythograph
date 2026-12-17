const test = require("node:test");
const assert = require("node:assert/strict");

const { isContainedIn } = require("../atlas/journeys");
const bank = require("../data/great-expectations/places.json");
const river = require("../data/great-expectations/geography.json");
const ground = require("../data/great-expectations/land.json");
const passages = require("../data/great-expectations/passages.json");
const trips = require("../data/great-expectations/book-01.json").routes;
const visits = require("../data/satis-house/book-01.json").routes;
const house = require("../data/satis-house/geography.json");

test("Pip’s four-mile road home ends short of the church and east of the distant kiln", () => {
  const distance = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
  const mile = 3534 / 69; // the lower strip’s units per degree of latitude
  const e = bank.estimates;
  const forge = e["The forge"];
  // A near point labelled as an area would silently absorb the churchyard.
  assert.equal(isContainedIn({ places: bank }, "The churchyard", "The forge"), false);
  const road = ground.roads.find(r => distance(r.points.at(-1), forge) === 0 &&
    distance(r.points[0], bank.settlements["The market town"]) === 0);
  const length = road.points.slice(1).reduce((d, point, i) => d + distance(point, road.points[i]), 0);
  assert.ok(Math.abs(length / mile - 4) < 0.15);
  assert.ok(distance(forge, bank.settlements["The churchyard"]) >= mile);
  assert.ok(e["The ditch"][0] > e["The old Battery"][0]);
  assert.ok(distance(e["Limekiln and sluice-house"], e["The old Battery"]) > 2 * mile);
  assert.ok(e["The Ship"][0] - bank.settlements.Gravesend[0] > 5 * mile);
  const lights = river.structures.filter(s => s.tint === "#ff6918");
  const near = [[857, 285], forge, [1180, 576], e["Limekiln and sluice-house"], e["The Ship"]];
  assert.ok(near.every(site => lights.some(s => distance(site, s.points[0]) < 23)));
  assert.ok(lights.every(s => near.some(site => distance(site, s.points[0]) < 23)));
});

test("the rowers follow the Thames on both strips and Magwitch survives the interception", () => {
  assert.equal(trips.length, 7);
  const rowers = trips.find(r => r.name.startsWith("The rowers"));
  assert.deepEqual(rowers.stops, [
    "Temple stairs", "Old London Bridge", "Mill Pond Bank", "Below Greenwich", "Above Woolwich",
    "Gravesend", "Last green barge", "The Ship", "Interception",
  ]);
  const [divide] = river.panels.y;
  const where = name => bank.settlements[name] || bank.estimates[name];
  for (const [i, to] of rowers.stops.slice(1).entries()) {
    const from = rowers.stops[i];
    const path = passages.find(p => p.from === from && p.to === to);
    if (where(from)[1] < divide && where(to)[1] > divide) assert.ok(path.break);
    else assert.equal(path.mode, "river");
  }
  assert.match(rowers.visits.at(-1).note, /Hamburg.*Rotterdam behind/);
  const returns = trips.find(r => r.name === "Magwitch, second time");
  assert.ok(passages.find(p => p.from === returns.stops[0] && p.to === returns.stops[1]).break);
  assert.match(returns.visits.at(-1).note, /dies in the prison infirmary/);
  assert.match(trips.find(r => r.name === "Compeyson").visits.at(-1).note, /drowns/);
});

test("both clocks and the watch at Satis House read twenty minutes to nine", () => {
  for (const [x, y] of [[318, 419], [439, 370], [935, 438]]) {
    const hands = house.lines.find(l => l.points.length === 3 && l.points[1][0] === x && l.points[1][1] === y);
    const [hour, , minute] = hands.points;
    const angle = ([a, b]) => Math.atan2(b - y, a - x) * 180 / Math.PI;
    assert.ok(Math.abs(angle(hour) - ((8 + 40 / 60) * 30 - 90)) < 1);
    assert.ok(Math.abs(angle(minute) - (40 * 6 - 90)) < 1);
    assert.ok(Math.hypot(hour[0] - x, hour[1] - y) < Math.hypot(minute[0] - x, minute[1] - y));
  }
});

test("Miss Havisham crosses the landing at night and catches fire later in the long room", () => {
  assert.equal(visits.length, 7);
  const walk = visits.find(r => r.time === "Ch. 38");
  assert.deepEqual(walk.stops.slice(-5), ["Stairs", "The long room", "Dressing-room", "The long room", "Barred gate"]);
  const fire = visits.find(r => r.time === "Ch. 49");
  assert.deepEqual(fire.stops.slice(-4), ["The long room", "The fire", "Bride-cake", "Barred gate"]);
  assert.deepEqual(visits.at(-1).stops, ["Rough gate", "Old garden wall", "The bench", "Rough gate"]);
  const walls = house.structures.filter(s => s.hatch === "brick" && s.points[0][0] === 1284);
  assert.equal(walls.length, 2);
  assert.deepEqual(walls[0].points.map(([x, y]) => [x, y + 210]), walls[1].points);
});
