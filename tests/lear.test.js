const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const trips = require("../atlas/journeys");

const [sheet] = compile({ spec: path.join(__dirname, "../data/lear/map.json") }).worlds;
const journey = name => ({
  name,
  stops: sheet.books.flatMap(book => book.routes.find(r => r.name === name)?.stops || []),
});

test("Lear passes from the map into the storm, then comes to the tent and prison", () => {
  assert.deepEqual(sheet.books.map(b => b.title), ["Act 1", "Act 2", "Act 3", "Act 4", "Act 5"]);
  assert.ok(sheet.books.every(b => b.unit === "part"));
  const king = journey("Lear");
  assert.deepEqual(king.stops, [
    "The map", "Albany’s hall", "The gate", "Open ground", "The hovel", "The farmhouse",
    "The field", "The French tent", "The prison",
  ]);
  assert.equal(trips.legs(sheet, king).length, 8);
  assert.match(sheet.books[1].limits, /questions/);
  assert.match(sheet.books[2].limits, /thirty-five or thirty-six/);
});

test("Gloucester’s route breaks at the blinding and never visits the court", () => {
  const father = journey("Gloucester");
  assert.deepEqual(father.stops, ["Gloucester’s hall", "The upper room", "The cliff place", "The tree"]);
  assert.match(trips.breakBefore(sheet, father, 2), /smell his way to Dover/);
  assert.equal(trips.legs(sheet, father).length, 2);
  const [x, y] = trips.position(sheet, "The cliff place");
  assert.ok(x <= 1224 - 55 && y < 660, "Gloucester stays on the level ground back from the edge");
  const son = journey("Edgar");
  assert.deepEqual(son.stops.slice(-3), ["The cliff place", "The field", "The tree"]);
  const cliff = sheet.books[3].routes.find(r => r.name === "Gloucester").visits[0];
  assert.match(cliff.note, /falls forward on the grass/);
  assert.ok(cliff.refs.some(n => sheet.books[3].sources[n].endsWith("/read/4/6/")));
});

test("the French expedition separates Cordelia’s visits while Kent goes by way of the stocks", () => {
  const daughter = journey("Cordelia");
  assert.deepEqual(daughter.stops, ["The court", "The French tent", "The prison"]);
  assert.match(trips.breakBefore(sheet, daughter, 1), /France/);
  assert.equal(trips.legs(sheet, daughter).length, 1);
  assert.deepEqual(journey("Kent").stops, [
    "The court", "Albany’s hall", "The stocks", "Open ground", "The hovel", "The farmhouse",
    "The French tent", "The prison",
  ]);
  for (const book of sheet.books) for (const r of book.routes) {
    assert.deepEqual(r.visits.map(v => v.place), r.stops);
    assert.ok(r.visits.every(v => v.note && v.locator && v.refs.some(n => book.sources[n].includes("folger.edu"))));
  }
});
