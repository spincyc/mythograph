const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const journeys = require("../atlas/journeys");

const spec = path.join(__dirname, "../data/war-and-peace-roads/map.json");
const { worlds: [map] } = compile({ spec });
const { routes } = map.books[0];
const trip = name => routes.find(route => route.name === name);
const point = name => journeys.position(map, name).slice(0, 2);
const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v);

test("Bald Hills is forty miles east of Smolensk and two miles off the road in Book 10", () => {
  const hills = point("Bald Hills"), smolensk = point("Smolensk");
  const mile = 1.609344 * map.geography.scale.width / 80;
  assert.ok(hills[0] > smolensk[0]);
  assert.ok(Math.abs(distance(hills, smolensk) / mile - 40) < 2);
  assert.ok(Math.abs(distance(hills, point("Bogucharovo")) / mile - 25) < 1);
  const road = map.land.roads.find(r => r.name === "Smolensk road").points;
  const nearest = Math.min(...road.slice(1).map(([x, y], i) => {
    const [u, v] = road[i], dx = x - u, dy = y - v;
    const t = Math.max(0, Math.min(1, ((hills[0] - u) * dx + (hills[1] - v) * dy) / (dx * dx + dy * dy)));
    return distance(hills, [u + t * dx, v + t * dy]);
  }));
  assert.ok(Math.abs(nearest / mile - 2) < 0.1);
  for (const name of ["Bald Hills", "Bogucharovo", "Otradnoe"]) {
    assert.ok(journeys.estimated(map, name));
    assert.ok(routes.flatMap(r => r.visits).some(v => v.place === name && v.note.includes("a guess")));
  }
});

test("Andrew calls twice at Bald Hills and goes on with the Rostovs to Yaroslavl", () => {
  const andrew = trip("Andrew, 1812");
  assert.deepEqual(andrew.stops, [
    "Bald Hills", "Drissa", "Smolensk", "Bald Hills", "Borodino", "Moscow", "Mytishchi", "Troitsa", "Yaroslavl",
  ]);
  assert.deepEqual(andrew.stops.slice(5), trip("The Rostovs").stops);
  assert.match(andrew.visits[3].note, /plums/);
  assert.match(andrew.visits.at(-1).note, /dies/);
  const layout = journeys.compute(map, [andrew], map.styles.parchment, 1);
  assert.equal(layout.legs.length, 8);
  assert.equal(layout.badges.find(b => b.name === "Bald Hills").label, "1·4");
  assert.equal(layout.badges.find(b => b.name === "Yaroslavl").label, "9");
});

test("the flank march turns west, and Pierre is free before the French cross the Berezina", () => {
  const russian = trip("Kutuzov’s army"), french = trip("Napoleon’s army");
  assert.deepEqual(russian.stops.slice(1, 6), ["Fili", "Moscow", "Ryazan road", "Kaluga road", "Tarutino"]);
  assert.ok(journeys.breakBefore(map, russian, 1));
  assert.ok(journeys.breakBefore(map, russian, 2));
  const [east, south] = point("Ryazan road");
  assert.ok(east > point("Moscow")[0] && south > point("Moscow")[1] && point("Kaluga road")[0] < east);
  assert.deepEqual(french.stops.slice(-5), ["Vyazma", "Smolensk", "Krasnoe", "The Berezina", "Vilna"]);
  const pierre = trip("Pierre, 1812");
  assert.deepEqual(pierre.stops.slice(-4), ["Vyazma", "Shamshevo", "Orel", "Moscow"]);
  assert.ok(!pierre.stops.includes("The Berezina"));
  assert.match(pierre.visits.at(-3).note, /frees Pierre/);
});

test("Borodino separates the commanders and puts Andrew between the battery and Semenovsk", () => {
  const [x, y] = point("Oatfield");
  assert.ok(point("Shevardino")[0] < x && x < point("Gorki")[0]);
  assert.ok(point("Knoll Battery")[1] < y && y < point("Semenovsk")[1]);
  assert.deepEqual(trip("Before the invasion").stops.slice(-3), ["The oak", "Otradnoe", "The oak"]);
});
