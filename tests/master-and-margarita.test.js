const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const journeys = require("../atlas/journeys");
const { contains } = require("../atlas/render/base");

const { worlds: [sheet] } = compile({ spec: "data/master-and-margarita/map.json" });
const { settlements, estimates, titles } = sheet.places;
const [book] = sheet.books;
const route = name => book.routes.find(r => r.name === name);

test("the two reaches of the Moscow River leave the steps and the southwest inset on dry ground", () => {
  const onLand = ([x, y]) => sheet.land.coast.some(bank => contains(bank, x, y));
  assert.equal(sheet.land.rivers.length, 2);
  assert.ok(sheet.land.rivers.flat().every(point => !onLand(point)));
  assert.ok(Object.values({ ...settlements, ...estimates }).every(onLand));
});

test("Margarita reaches Latunsky off the Arbat, then returns through Dorogomilovo to Sadovaya", () => {
  const flight = route("Margarita, the flight");
  assert.deepEqual(flight.stops, [
    "Margarita’s house", "The Arbat", "The Dramlit House", "Dorogomilovo cemetery", "302-bis, Sadovaya",
  ]);
  assert.match(flight.visits[2].note, /piano/);
  assert.match(flight.visits[3].note, /hog/);
  assert.match(journeys.breakBefore(sheet, flight, 3), /south/);
  assert.ok(journeys.breakBefore(sheet, flight, 4));
  const { badges, legs } = journeys.compute(sheet, [flight], sheet.styles.parchment, 1);
  assert.equal(legs.length, 2);
  assert.deepEqual(badges.map(b => b.name), flight.stops);
  const [house, , dramlit, , sadovaya] = badges;
  assert.ok(house.approx);
  assert.ok(dramlit.anchorX < settlements["The river steps"][0]);
  assert.ok(titles["Lavrushinsky 17 · Dramlit’s model"][0] > settlements["The river steps"][0]);
  assert.deepEqual([sadovaya.anchorX, sadovaya.anchorY], [359, 145]);
});

test("Ivan speaks at the pond and loses his clothes before reaching the writers’ restaurant", () => {
  const ivan = route("Ivan, the chase");
  assert.match(ivan.visits[0].note, /^Ivan tells a stranger/);
  assert.deepEqual(ivan.stops.slice(1, 5), ["Nikitsky Gates", "Arbat Square", "The river steps", "Griboedov’s"]);
  assert.match(ivan.visits[3].note, /Jordan/);
  assert.match(ivan.visits[4].note, /candle and an icon/);
  assert.ok(journeys.breakBefore(sheet, ivan, 5));
  assert.ok(settlements["Patriarch’s Ponds"][1] > settlements["302-bis, Sadovaya"][1]);
});

test("The lovers return to the basement, then release Pilate beyond Moscow", () => {
  const lovers = route("The Master and Margarita");
  assert.deepEqual(lovers.stops.slice(1), ["The basement", "302-bis, Sadovaya", "The basement", "Sparrow Hills", "The moon road"]);
  assert.ok(estimates["The basement"] && estimates["The lane off Tverskaya"]);
  assert.match(lovers.visits.at(-1).note, /another way/);
  assert.ok(journeys.breakBefore(sheet, lovers, 5));
  assert.ok(settlements["Bald Mountain"][0] < titles["Hebron gate"][0]);
  assert.ok(titles["Hebron gate"][0] < settlements["Herod’s palace"][0]);
  assert.ok(settlements["Lower City"][0] < settlements.Gethsemane[0]);
});
