const test = require("node:test");
const assert = require("node:assert/strict");
const { routes, sources } = require("../data/brothers-karamazov/book-01.json");
const { settlements } = require("../data/brothers-karamazov/places.json");
const passages = require("../data/brothers-karamazov/passages.json");

const trip = name => routes.find(r => r.name === name);
const visit = id => routes.flatMap(r => r.visits).find(v => v.id === id);
const x = place => settlements[place].at[0];

test("Dmitri returns to the fence while Smerdyakov returns to the bedroom window", () => {
  const dmitri = trip("Dmitri");
  assert.deepEqual(dmitri.stops.slice(4, 7), ["5 · Over the fence", "Under the window", "5 · Over the fence"]);
  assert.ok(!dmitri.stops.includes("Garden door") && !dmitri.stops.includes("Bedroom"));
  assert.match(visit("dmitri/blow").note, /Grigory.*pestle/);
  assert.match(visit("dmitri/drive").note, /fifteen hundred of Katerina’s/);

  const account = trip("Smerdyakov, as he tells it");
  assert.deepEqual(account.stops, [
    "Servants’ lodge", "Bedroom window", "Grigory falls", "Bedroom window",
    "Garden door", "Bedroom", "A hollow apple-tree", "Servants’ lodge",
  ]);
  assert.ok(account.visits.every(v => v.refs.some(i => sources[i].endsWith("#chap77"))));
  assert.match(visit("smerdyakov/weight").note, /iron paper-weight/);
  assert.match(account.note, /three thousand roubles/);
  assert.ok(x("Garden door") < x("Bedroom window"));
});

test("Grigory uses the gate, and the two other brothers are away", () => {
  assert.deepEqual(trip("Grigory").stops, ["Servants’ lodge", "Little gate", "5 · Over the fence"]);
  assert.match(visit("grigory/pursuit").note, /survives/);
  assert.deepEqual(trip("Alyosha").stops, ["Zossima’s cell", "Alyosha"]);
  assert.deepEqual(trip("Ivan").stops, ["Ivan’s room", "Ivan on the train", "Smerdyakov’s room"]);
  const after = passages.find(p => p.from === "Ivan on the train");
  assert.match(after.break, /two months/);
  assert.equal(after.via, undefined);
});
