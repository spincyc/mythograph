const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: require.resolve("../data/two-cities/map.json") });
const [first, second, third] = sheet.books;
const journey = (part, name) => part.routes.find(r => r.name === name);

test("Darnay goes free twice before Manette’s words condemn him", () => {
  assert.deepEqual(sheet.books.map(b => b.title), ["Recalled to Life", "The Golden Thread", "The Track of a Storm"]);
  const visits = [second, third].flatMap(part => journey(part, "Darnay").visits);
  assert.deepEqual(visits.filter(v => /Bailey|Tribunal/.test(v.place)).map(v => [v.place, v.label]), [
    ["Old Bailey and Newgate", "The first trial, 1780"],
    ["The Tribunal", "The second trial, freed"],
    ["The Tribunal", "The third trial, condemned"],
  ]);
  assert.match(visits.find(v => v.id === "darnay/third").note, /Manette’s own hand/);
  assert.deepEqual(visits.slice(-8).map(v => v.place), [
    "La Force", "The Conciergerie", "The Tribunal", "The family’s lodging",
    "The Conciergerie", "The Tribunal", "The Conciergerie", "North Barrier",
  ]);
  assert.ok(!visits.some(v => v.place === "The Abbaye"));
  assert.match(visits.at(-1).note, /Sydney Carton/);
});

test("The two doubles part at the Conciergerie and the three books keep different ground", () => {
  assert.deepEqual(journey(first, "Lorry, 1775").stops.slice(-3), ["Defarge’s wine-shop", "Calais", "Dover"]);
  assert.deepEqual(journey(second, "Carton").stops, ["The tavern", "The Temple", "Doctor Manette’s house"]);
  assert.deepEqual(journey(third, "Carton").stops.slice(-2), ["The Conciergerie", "The guillotine"]);
  const { settlements, estimates } = sheet.places;
  const x = name => (settlements[name] || estimates[name])[0];
  assert.deepEqual(sheet.geography.panels.x, [560, 840]);
  const storm = new Set(third.routes.flatMap(r => r.stops));
  assert.deepEqual([...storm].filter(s => x(s) < 560).sort(), ["Doctor Manette’s house", "The Temple"]);
  assert.ok(x("Beauvais") > 560 && x("Beauvais") < 840 && storm.has("Beauvais"));
  for (const name of ["North Barrier", "Defarge’s wine-shop", "The guillotine", "The wood-sawyer’s corner"]) {
    assert.ok(estimates[name] && x(name) > 840, name);
  }
  const trips = sheet.books.flatMap(b => b.routes);
  assert.equal(new Set(trips.map(r => r.name)).size, 9);
  for (const r of trips) assert.equal(r.stops.length, r.visits.length);
});
