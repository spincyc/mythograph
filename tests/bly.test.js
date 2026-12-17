const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { breakBefore } = require("../atlas/journeys");

const { worlds } = compile({ ids: ["bly", "karnstein"] });
const bly = worlds.find(w => w.id === "bly");
const karnstein = worlds.find(w => w.id === "karnstein");

test("Bly numbers each sighting by chapter and leaves November at one window", () => {
  assert.deepEqual(bly.books.map(b => b.title), ["June", "Summer", "Autumn", "November"]);
  assert.ok(bly.books.every(b => b.unit === "part"));
  const chapters = ["III", "IV", "VI", "IX", "X", "X", "XV", "XX", "XXIV"];
  const strip = Object.keys(bly.places.titles).filter(t => /^\d +·/.test(t));
  assert.deepEqual(strip.map(t => t.split(/ +· +/)), chapters.map((ch, i) => [String(i + 1), ch]));
  const last = bly.books.at(-1).routes;
  assert.deepEqual(last.map(r => r.name), ["Peter Quint", "Miles"]);
  for (const route of last) assert.deepEqual(route.stops, ["Dining-room window"]);
});

test("The sixth red line ends at Miles, and Mrs Grose gets two shorter grey lines", () => {
  const ribbons = tint => bly.geography.structures.filter(s => s.tint === tint && s.points.length === 4);
  const red = ribbons("#dc2921");
  assert.equal(red.length, 9);
  assert.equal(ribbons("#a2a3a1").length, 2);
  const [eye, boy] = red[5].points;
  const [x, y] = bly.places.settlements.Miles;
  assert.ok(eye[1] < 500 && Math.hypot(x - boy[0], y - boy[1]) < 20);
  const routes = bly.books.flatMap(b => b.routes);
  const visits = name => routes.filter(r => r.name === name).flatMap(r => r.visits);
  const quint = visits("Peter Quint");
  assert.deepEqual(quint.map(v => v.place), [
    "The old tower", "Dining-room window", "The landing", "The battlements", "Dining-room window",
  ]);
  assert.match(quint[3].note, /infers/);
  assert.deepEqual(visits("Miss Jessel").map(v => v.place),
    ["Far bank", "Lower steps", "Schoolroom table", "Near shore"]);
});

test("Laura places the two villages on opposite sides of her hall door", () => {
  const { places, land, geography } = karnstein;
  assert.equal(geography.allEstimated, true);
  const mile = geography.scale.width / 5;
  const home = places.settlements["Laura’s schloss"][0];
  const distance = x => (x - home) / mile;
  assert.equal(distance(places.settlements["General Spielsdorf’s schloss"][0]), -20);
  assert.equal(distance(places.settlements["Ruined Karnstein"][0]), -3);
  assert.equal(distance(places.titles["The inhabited village"][0]), 7);
  const trees = land.forests.flat().map(([x]) => distance(x));
  assert.deepEqual([Math.min(...trees), Math.max(...trees)], [-15, 12]);
});

test("the road west crosses the stream before Laura meets the General among the hills", () => {
  const { land, places } = karnstein;
  const [home] = places.settlements["Laura’s schloss"];
  const [bend, road] = places.settlements["The bend"];
  assert.ok(land.rivers.some(stream => stream.some(([x, y]) => bend < x && x < home && Math.abs(y - road) < 6)));
  assert.ok(land.hills.some(slope => slope.every(([, y]) => y < road)));
  assert.ok(land.hills.some(slope => slope.every(([, y]) => y > road)));
});

test("Carmilla’s three names, Laura’s dream and the commission’s report stay distinct", () => {
  const [carmilla, general, laura] = karnstein.books[0].routes;
  const names = Object.entries(karnstein.places.titles).filter(([, t]) => t[4] === "warning").map(([n]) => n);
  assert.deepEqual(names.sort(), ["Carmilla", "Millarca", "Mircalla"]);
  assert.equal(carmilla.tint, "#891d23");
  assert.deepEqual(carmilla.aliases, ["Millarca", "Mircalla, Countess Karnstein"]);
  assert.deepEqual(carmilla.stops, [
    "Gothic bridge", "Lime tree", "The schloss", "Laura’s room", "Roofless chapel", "Mircalla’s tomb",
  ]);
  assert.match(breakBefore(karnstein, carmilla, 3), /dream/);
  assert.match(breakBefore(karnstein, carmilla, 5), /commission/);
  assert.deepEqual(general.stops, [
    "General Spielsdorf’s schloss", "Count Carlsfeld’s schloss", "General Spielsdorf’s schloss",
    "The bend", "Ruined Karnstein", "Roofless chapel",
  ]);
  assert.deepEqual(laura.stops, ["Laura’s schloss", "Ruined Karnstein", "Roofless chapel"]);
});
