const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { breakBefore, legs, position } = require("../atlas/journeys");

const spec = path.join(__dirname, "../data/prosperos-island/map.json");
const { worlds: [isle] } = compile({ spec });
const routes = isle.books.flatMap(book => book.routes);
const plotters = "Stephano, Trinculo and Caliban";
const story = name => routes.filter(r => r.name === name)
  .flatMap(r => r.stops).filter((place, i, stops) => place !== stops[i - 1]);

test("Ariel separates the company and keeps the crew aboard until the last act", () => {
  assert.deepEqual(isle.books.map(b => b.title), ["Act 1", "Act 2", "Act 3", "Act 4", "Act 5"]);
  assert.ok(isle.books.every(b => b.unit === "part"));
  const scattered = routes.filter(r => r.stops[0] === "The storm");
  assert.equal(scattered.length, 4);
  for (const r of scattered) assert.equal(breakBefore(isle, r, 1), "Ariel scatters them in troops");
  assert.deepEqual(story("The mariners"), ["The storm", "The deep nook", "Magic circle"]);
  const crew = isle.books[4].routes.find(r => r.name === "The mariners");
  assert.match(crew.note, /Master and Boatswain/);
  assert.deepEqual(story("Ariel"), [
    "The storm", "The odd angle", "The deep nook", "The lush meadow", "The banquet",
    "Thorn brake", "The pool", "The line grove", "The deep nook", "Magic circle",
  ]);
});

test("the prince comes to chess, the court to the circle and the three thieves to the line", () => {
  assert.deepEqual(story("Ferdinand"), [
    "The storm", "The odd angle", "Prospero’s cell", "Ferdinand’s logs", "Chess table",
  ]);
  assert.deepEqual(story("The King’s party"), [
    "The storm", "The lush meadow", "Forthrights and meanders", "The banquet", "The line grove", "Magic circle",
  ]);
  assert.deepEqual(story("Caliban, before"), ["Caliban’s rock", "Clowns’ beach"]);
  assert.deepEqual(story(plotters), [
    "Clowns’ beach", "Stephano’s cellar", "Thorn brake", "The pool", "Clothes line", "Magic circle",
  ]);
  const chase = isle.books[3].routes.find(r => r.name === plotters);
  assert.match(chase.visits[1].note, /guess/);
  assert.equal(legs(isle, chase).length, 4);
  assert.ok(legs(isle, chase).flat().every(([x]) => x > 600));
  const [, cell] = position(isle, "Prospero’s cell");
  assert.ok(position(isle, "The pool")[1] < cell && cell < position(isle, "Thorn brake")[1]);
  assert.ok(position(isle, "Magic circle")[1] > cell);
});

test("only the inset gives real coordinates, with no route locating Prospero’s island", () => {
  assert.ok(isle.geography.allEstimated);
  for (const [name, lat, lon] of [
    ["Milan", 45.467, 9.190], ["Naples", 40.836, 14.249],
    ["Tunis", 36.806, 10.182], ["Argier", 36.733, 3.087],
  ]) {
    const [x, y] = position(isle, name);
    assert.ok(Math.abs(x - (1060 + lon * 16.3)) < 0.051, name);
    assert.ok(Math.abs(y - (690 + (46.5 - lat) * 21.6)) < 0.051, name);
    assert.ok(routes.every(r => !r.stops.includes(name)));
  }
  assert.ok(isle.land.coast[0].every(([x, y]) => x < 1060 || y < 690));
});
