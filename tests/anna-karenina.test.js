const test = require("node:test");
const assert = require("node:assert/strict");
const book = require("../data/anna-karenina/book-01.json");
const { settlements, titles } = require("../data/anna-karenina/places.json");
const { structures } = require("../data/anna-karenina/geography.json");
const passages = require("../data/anna-karenina/passages.json");
const journey = name => book.routes.find(r => r.name === name);

test("Anna changes lines in Moscow and remembers the guard at Obiralovka", () => {
  const first = journey("Anna, the first visit");
  const last = journey("Anna, after she leaves");
  assert.equal(first.stops[0], "Petersburg line");
  assert.deepEqual(first.stops.slice(3, 6), ["The carriage", "Bologova", "Petersburg station"]);
  assert.deepEqual(last.stops.slice(-2), ["Nizhigorod", "Obiralovka"]);
  assert.equal(journey("Vronsky").stops.at(-1), "Kursk");
  assert.match(first.visits[0].note, /guard.*two hundred roubles/);
  assert.match(last.visits.at(-1).note, /guard.*red bag.*first carriage.*second/);
  const westToEast = ["Petersburg station", "Bologova", "Petersburg line", "Nizhigorod", "Obiralovka"];
  const x = westToEast.map(place => settlements[place].at[0]);
  assert.deepEqual(x, x.toSorted((a, b) => a - b));
  const bags = structures.filter(s => s.tint === "#ed191c");
  assert.equal(bags.length, 3);
  ["The carriage", "Nizhigorod", "Obiralovka"].forEach((place, i) => {
    assert.ok(bags[i].points.every(([x, y]) => Math.abs(x - settlements[place].at[0]) < 80 && y > 500 && y < 590), place);
  });
});

test("Levin returns to Pokrovskoe and meets Anna once in the room with the portrait", () => {
  const levin = journey("Levin");
  assert.deepEqual(levin.stops.filter(p => journey("Anna, after she leaves").stops.includes(p)), ["Anna’s house"]);
  assert.deepEqual(levin.stops.slice(1, 6), ["Pokrovskoe", "The meadow", "The road at dawn", "The card-table", "Pokrovskoe"]);
  assert.match(levin.visits[2].note, /forty-two mowers.*Tit/);
  assert.match(levin.visits[3].note, /Four horses abreast.*nearly forty miles/);
  assert.equal(levin.stops.at(-1), "The copse");
  assert.ok(titles["Hardly fifty miles"]);
  assert.match(journey("Dolly").visits[2].note, /Levin insists she take four of his/);
  for (const place of levin.stops) {
    const y = settlements[place].at[1];
    assert.ok(y < 350 || y > 600, place);
    for (const p of passages.filter(p => p.from === place && levin.stops.includes(p.to))) {
      assert.ok(p.break || p.via.every(([, y]) => y < 350 || y > 600), p.to);
    }
  }
});

test("Garnett’s chapters support each scene, including the two accounts of Frou-Frou’s fall", () => {
  const visits = book.routes.flatMap(r => r.visits);
  assert.deepEqual(new Set(visits.map(v => v.place)), new Set(Object.keys(settlements)));
  for (const v of visits) {
    assert.match(v.locator, /^[1-8]\.\d+/);
    assert.ok(v.note && v.refs.some(n => book.sources[n].endsWith("/pg1399.txt")), v.id);
  }
  const fall = visits.find(v => v.id === "vronsky/race");
  assert.match(fall.locator, /2\.25.*2\.28–29/);
  assert.match(fall.note, /Seventeen.*three-mile.*nine obstacles.*clears.*Vronsky.*breaks her back/);
});
