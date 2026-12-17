const test = require("node:test");
const assert = require("node:assert/strict");
const map = require("../data/helmer-flat/map.json");
const places = require("../data/helmer-flat/places.json");
const [eve, christmas, after] = map.books.map(file => require("../data/helmer-flat/" + file));
const journey = (act, name) => act.routes.find(r => r.name === name);
const point = name => places.settlements[name]?.at ?? places.estimates[name];

test("Ibsen puts the piano between the back doors and the window opposite the stove", () => {
  const across = ["The window", "To the nursery", "To the study", "The piano", "The stripped tree",
    "To the hall", "Dining room and bedroom", "The stove"];
  const xs = across.map(name => (point(name) ?? places.titles[name])[0]);
  assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
  assert.ok(point("The ball")[1] < point("The room")[1]);
  assert.ok(point("The room")[1] < point("The street door")[1]);
});

test("the letter waits behind glass during the tarantella, while the maid brings the bond directly", () => {
  assert.deepEqual([eve, christmas, after].map(b => b.title), ["Act I", "Act II", "Act III"]);
  assert.ok([eve, christmas, after].every(b => b.unit === "part"));
  assert.match(journey(eve, "Krogstad").visits.find(v => v.id === "krogstad/forgery").note,
    /29 September.*2 October.*Nora admits writing his name/);
  assert.equal(journey(eve, "The letter"), undefined);
  assert.deepEqual(journey(christmas, "The letter").stops, ["The back stairs", "The room", "The letter-box"]);
  assert.match(journey(christmas, "The letter").visits.at(-1).note, /only Helmer has the key/);
  assert.ok(journey(christmas, "Nora").stops.includes("The piano"));
  assert.deepEqual(journey(christmas, "Krogstad").stops.slice(-2), ["The letter-box", "The stairs"]);
  assert.deepEqual(journey(after, "The letter").stops, ["The letter-box", "Helmer’s study", "The stove"]);
  assert.deepEqual(journey(after, "The bond").stops, ["The hall", "The table", "The stove"]);
  assert.match(journey(after, "Dr Rank").visits.at(-1).note, /two cards/);
});

test("Nora comes down from the ball and leaves by the hall before the sound below", () => {
  const nora = journey(after, "Nora");
  assert.equal(nora.stops[0], "The ball");
  assert.deepEqual(nora.stops.slice(-4), ["Dining room and bedroom", "The room", "The hall", "The street door"]);
  assert.match(nora.visits.at(-1).note, /sound of a door shutting below/);
});

test("opening Act II lights the back stairs, the letter-box and the piano in order", () => {
  const [opening] = christmas.routes;
  assert.equal(opening.name, "At the doors");
  assert.deepEqual(opening.stops.filter(name => ["The back stairs", "The letter-box", "The piano"].includes(name)),
    ["The back stairs", "The letter-box", "The piano"]);
});
