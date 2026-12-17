const test = require("node:test");
const assert = require("node:assert/strict");
const { horizon, lines, structures } = require("../data/germinal/geography.json");
const { settlements, titles } = require("../data/germinal/places.json");
const { routes } = require("../data/germinal/book-01.json");

const depth = metres => horizon + 1.2 * metres;
const level = name => settlements[name].at[1];
const journey = name => routes.find(route => route.name === name);

test("the Voreux has a lit landing at 320 m, a breach at 374 m and a ten-metre sump below the iron plates", () => {
  assert.equal(horizon, 230);
  assert.equal(level("First level"), depth(320));
  assert.equal(level("Lower tubbing"), depth(374));
  assert.equal(level("The pit-eye"), depth(554));
  assert.equal(level("Haulage gallery"), level("The pit-eye"));
  assert.ok(structures.some(({ points }) => {
    const ys = points.map(p => p[1]);
    return Math.min(...ys) === depth(554) && Math.max(...ys) === depth(564);
  }));
  for (const d of [0, 100, 200, 320, 374, 554, 580]) {
    assert.ok(Math.abs(titles[d || "0 m"].at[1] - depth(d)) <= 5);
    assert.ok(lines.some(({ points }) => points.some(([x, y]) => x <= 64 && y === depth(d))));
  }
  assert.ok(structures.some(({ points }) => points.some(([x, y]) => Math.abs(x - settlements.Réquillart.at[0]) < 35 && y === depth(580))));
});

test("the flood cuts off the way to Réquillart and the rescuers approach from above", () => {
  const flood = journey("The flood");
  assert.deepEqual(flood.stops, ["Lower tubbing", "The pit-eye", "Towards Réquillart", "Guillaume seam", "The refuge"]);
  assert.deepEqual(journey("The rescue").stops, ["Réquillart", "The ladders", "Three galleries", "The refuge"]);
  assert.ok(level("Three galleries") < level("The refuge"));
  assert.ok(level("The refuge") < level("Guillaume seam"));
  assert.equal(journey("The first descent").stops.at(-1), "Maheu’s cutting");
  assert.match(journey("The first descent").visits[2].note, /Three more lit landings/);
  assert.match(flood.visits.at(-1).note, /Étienne kills him/);
  assert.match(journey("The rescue").visits.at(-1).note, /Catherine brought up dead/);
});
