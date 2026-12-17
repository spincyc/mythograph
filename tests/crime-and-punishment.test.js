const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: require.resolve("../data/crime-and-punishment/map.json") });
const { settlements, estimates, titles } = sheet.places;
const walk = name => sheet.books[0].routes.find(route => route.name === "Raskolnikov, " + name);
const lodging = "S. Place?", house = "Pawnbroker’s house?";

test("the 730 steps compare two proposed addresses in a straight line", () => {
  const [x, y] = settlements[lodging], [u, v] = settlements[house];
  assert.ok(Math.abs(Math.hypot(u - x, v - y) * 1.52 - 550) < 5);
  assert.deepEqual(titles["730 steps"].slice(0, 2), [(x + u) / 2, (y + v) / 2]);
  assert.ok(Object.keys(estimates).every(name => titles[name + "?"]));
  assert.deepEqual(walk("the rehearsal").stops, [lodging, "Kokushkin Bridge", house]);
});

test("the axe walk passes the garden and doubles back through the same painters’ flat", () => {
  const { stops, visits } = walk("with the axe");
  assert.deepEqual(stops, [lodging, "Past the garden", house, "The gate", "Wet paint", "The torn card",
    "Alyona’s flat", "Top landing", "Wet paint", "The gate", lodging]);
  assert.ok(sheet.passages.find(p => p.from === house && p.to === "The gate").break);
  const floors = ["The gate", "Wet paint", "The torn card", "Alyona’s flat"].map(name => settlements[name][1]);
  assert.deepEqual(floors, floors.slice().sort((a, b) => b - a));
  assert.deepEqual(visits.filter(v => v.place === "Wet paint").map(v => v.id), ["axe/painters", "axe/hide"]);
  assert.match(visits.find(v => v.id === "axe/sisters").note, /Lizaveta in the front room/);
});

test("the confession follows the second climb, after Sonia waits in the yard", () => {
  const { stops, visits } = walk("the last walk");
  assert.deepEqual(stops.slice(-6), ["Sonia’s house", "Haymarket", "Police office", "Police stairs",
    "Sonia waits", "Police stairs"]);
  assert.deepEqual(visits.slice(-3).map(v => v.id), ["last/silence", "last/yard", "last/confession"]);
  assert.equal(visits.at(-1).locator, "VI.8");
});
