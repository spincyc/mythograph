const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const journeys = require("../atlas/journeys");

const { worlds: [sheet] } = compile({ spec: path.resolve(__dirname, "../data/red-and-black/map.json") });
const { geography, places, books: [novel] } = sheet;
const feet = name => (geography.horizon - places.settlements[name][1]) / 5;
const route = name => novel.routes.find(r => r.name === name);

test("Stendhal’s two windows and the cathedral cornice share a foot scale", () => {
  assert.equal(geography.horizon, 700);
  assert.equal(feet("Stream"), -10);
  assert.ok(feet("Her window") >= 8 && feet("Her window") <= 10);
  assert.equal(feet("Mathilde’s window"), 25);
  assert.equal(feet("Cornice"), 40);
  assert.deepEqual(route("The cathedral").stops, ["Ladder", "Cornice", "Baldachin", "Confessional"]);
  const cloth = geography.structures.filter(s => s.tint === "#b31830" && s.points[0][1] < 700);
  assert.equal(cloth.length, 2);
  for (const panel of cloth) {
    const heights = panel.points.map(([, y]) => (geography.horizon - y) / 5);
    assert.equal(Math.min(...heights), 0);
    assert.equal(Math.max(...heights), 30);
  }
});

test("the turret’s 180 steps set the count, the seven-inch rise is a guess", () => {
  assert.equal(feet("Turret room"), 180 * 7 / 12);
  assert.match(geography.note, /105 feet/);
  assert.match(geography.note, /condemned cell are guesses/);
  const ticks = geography.lines.filter(({ points: p }) =>
    p.length === 2 && p[0][0] === 818 && p[1][0] === 829 && p[0][1] === p[1][1]);
  assert.equal(ticks.length, 18);
  ticks.forEach(({ points }, i) => {
    const steps = (geography.horizon - points[0][1]) * 12 / (7 * 5);
    assert.ok(Math.abs(steps - 10 * (i + 1)) < 0.02);
  });
  assert.deepEqual(route("The turret").stops, ["Besançon", "Turret room", "Terrace", "Condemned cell"]);
  assert.ok(journeys.breakBefore(sheet, route("The turret"), 3));
});

test("Julien returns by one window, escapes by another and leaves the ladder behind", () => {
  const night = route("Back by night");
  assert.deepEqual(night.stops, ["Wood over the Cours", "Stream", "Terraces", "Her window", "Closet window", "The Doubs"]);
  const legs = journeys.legs(sheet, night);
  assert.equal(legs.length, 5);
  for (const [i, leg] of legs.entries()) {
    assert.deepEqual(leg[0], places.settlements[night.stops[i]].slice(0, 2));
    assert.deepEqual(leg.at(-1), places.settlements[night.stops[i + 1]].slice(0, 2));
  }
  assert.deepEqual(route("The ladder’s own road").stops, ["Her window", "Her room", "Corridor", "Loft"]);
  assert.deepEqual(route("The first ladder in Paris").stops, ["Well", "Mathilde’s window", "Flower bed"]);
  assert.deepEqual(route("The second").stops, ["Chained ladder", "Mathilde’s window", "Tress of hair"]);
});

test("Julien reads the letter in Paris between Strasbourg and the shooting", () => {
  assert.ok(places.estimates.Verrières);
  assert.ok(!places.settlements.Verrières);
  assert.deepEqual(route("The shot").stops, ["Strasbourg", "Metz", "Paris", "Verrières church", "Verrières prison"]);
  assert.deepEqual(route("The last road").stops, ["Condemned cell", "Grotto"]);
  assert.ok(novel.routes.every(r => !r.stops.includes("Geneva")));
  for (const journey of novel.routes) {
    assert.deepEqual(journey.visits.map(v => v.place), journey.stops);
    for (const visit of journey.visits) assert.ok(visit.note && visit.refs.includes(0) && visit.locator.startsWith("Ch. "));
  }
});
