const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const journeys = require("../atlas/journeys");

const [sheet] = compile({ spec: require.resolve("../data/dead-souls/map.json") }).worlds;
const { routes } = sheet.books[0];
const view = route => journeys.compute(sheet, [route], Object.values(sheet.styles)[0], 1);

test("Chichikov returns to the inn after Plushkin’s and walks to court the next day", () => {
  const circuit = routes.find(r => r.name === "Chichikov, out and back");
  const stops = [
    "Inn", "Manilovka", "The storm", "Korobotchka’s", "The tavern", "Nozdrev’s fields",
    "Nozdrev’s house", "The collision", "Sobakevitch’s", "Plushkin’s", "Inn", "Civil Court",
  ];
  assert.deepEqual(circuit.stops, stops);
  const { legs, badges } = view(circuit);
  assert.deepEqual(legs.map(leg => [leg.from, leg.to]), stops.slice(1).map((to, i) => [stops[i], to]));
  assert.equal(badges.find(b => b.name === "Inn").visits.length, 2);
  assert.ok(!badges.some(b => b.name === "Governor’s house"));
  assert.match(circuit.visits[0].note, /Petrushka stays behind/);
  assert.match(circuit.visits.at(-2).note, /Petrushka meets/);
});

test("the widow sells the whole lot for fifteen, Nozdrev sells nothing and Plushkin charges for runaways", () => {
  const visits = new Map(routes.flatMap(r => r.visits).map(v => [v.id, v]));
  assert.match(visits.get("price/offer").note, /fifteen roubles .*whole lot/);
  assert.match(visits.get("road/nozdrev").note, /draught .*cuff.*sale he never makes/);
  const terms = visits.get("road/plushkin").note.match(/(\d+) runaways for (\d+) kopecks each/);
  assert.deepEqual(terms.slice(1), ["78", "32"]);
  const kopecks = Number(terms[1]) * Number(terms[2]);
  assert.ok(sheet.places.titles[`${Math.floor(kopecks / 100)} roubles ${kopecks % 100} kopecks.`]);
});

test("the three surviving scenes have no invented road across the gaps in Part II", () => {
  const fragments = routes.find(r => r.visits[0].id === "fragments/net");
  const { legs, badges } = view(fragments);
  assert.deepEqual(fragments.stops, ["Pietukh’s lake", "Khlobuev’s village", "Prison"]);
  assert.equal(legs.length, 0);
  assert.equal(badges.length, 3);
  assert.equal(badges.filter(b => b.breakBefore).length, 2);
});
