const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { breakBefore } = require("../atlas/journeys");

const spec = path.join(__dirname, "../data/borges-labyrinths/map.json");
const [sheet] = compile({ spec }).worlds;
const { books, places: { settlements, regions, titles }, geography: { structures, lines } } = sheet;
const at = name => settlements[name].slice(0, 2);
const panel = place => {
  const [x, y] = at(place);
  const hits = Object.entries(regions).filter(([, [a, b, w, h]]) => x >= a && x <= a + w && y >= b && y <= b + h);
  assert.equal(hits.length, 1, place);
  return hits[0][0];
};

test("Borges’s two collections visit exactly their own labyrinths, in their own order", () => {
  const [f, l] = books;
  assert.deepEqual(books.map(b => b.title), ["Ficciones", "Labyrinths"]);
  assert.deepEqual(f.routes[0].stops, ["Fire", "The platform", "Crimson Hexagon", "Stephen Albert’s house", "Triste-le-Roy"]);
  assert.deepEqual(l.routes[0].stops, ["Stephen Albert’s house", "Fire", "Crimson Hexagon", "Triste-le-Roy",
    "River of the Immortals", "Street door", "The jaguar"]);
  for (const { routes: [tour, ...journeys] } of books) {
    const visited = journeys.flatMap(r => r.stops.map(panel));
    assert.deepEqual(tour.stops.map(panel), [...new Set(visited)]);
    for (let i = 1; i < tour.stops.length; i++) assert.ok(breakBefore(sheet, tour, i));
  }
  assert.deepEqual(l.routes.find(r => r.name === "Asterion").stops,
    ["Courtyards", "Street door", "Street", "Street door"]);
  assert.deepEqual(f.routes.find(r => r.name === "Yu Tsun").stops,
    ["Departure platform", "Ashgrove", "Garden gate", "Stephen Albert’s house"]);
});

test("Lönnrot completes the equilateral triangle to the south, then asks for a line", () => {
  const route = books[0].routes.find(r => r.name === "Erik Lönnrot");
  assert.deepEqual(route.stops, ["Hôtel du Nord", "Deserted street", "Rue de Toulon", "Triste-le-Roy"]);
  const [north, west, east, south] = route.stops.map(at);
  assert.ok(north[1] < west[1] && west[1] === east[1] && east[1] < south[1]);
  assert.ok(west[0] < north[0] && north[0] === south[0] && north[0] < east[0]);
  const side = east[0] - west[0];
  for (const [x, y] of [north, south]) for (const [a, b] of [west, east]) {
    assert.ok(Math.abs(Math.hypot(x - a, y - b) - side) < 0.1);
  }
  const [a, b, c, d] = ["A", "B", "C", "D"].map(k => titles[k][0]);
  assert.equal(c, (a + b) / 2);
  assert.equal(d, (a + c) / 2);
});

test("The Library of Babel has five shelves of 32 volumes on each visible wall", () => {
  // Sample a complete storey above the enlarged book, away from the figures.
  const spans = lines.flatMap(({ points }) => points.slice(1).map((end, i) => [points[i], end]));
  for (const left of [528, 776]) {
    const right = left + 96;
    const storeys = structures.filter(({ points: p }) => p.length === 4 &&
      Math.min(...p.map(([x]) => x)) === left && Math.max(...p.map(([x]) => x)) === right &&
      Math.max(...p.map(([, y]) => y)) - Math.min(...p.map(([, y]) => y)) === 25);
    assert.equal(storeys.length, 34);
    const heights = new Set(spans.filter(([[x, y], [u, v]]) =>
      y === v && y >= 264 && y <= 289 && Math.min(x, u) === left && Math.max(x, u) === right)
      .map(([[, y]]) => y));
    assert.equal(heights.size - 1, 5);
    const dividers = new Set(spans.filter(([[x, y], [u, v]]) =>
      x === u && x > left && x < right && Math.min(y, v) <= 264 && Math.max(y, v) >= 289)
      .map(([[x]]) => x));
    assert.equal(dividers.size + 1, 32);
  }
});
