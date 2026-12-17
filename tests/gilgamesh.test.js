const test = require("node:test");
const assert = require("node:assert/strict");
const { routes, sources } = require("../data/gilgamesh/book-01.json");
const { estimates, titles } = require("../data/gilgamesh/places.json");
const { structures, lines } = require("../data/gilgamesh/geography.json");
const passages = require("../data/gilgamesh/passages.json");
const journey = name => routes.find(r => r.name === name);
const visits = routes.flatMap(r => r.visits);
const note = id => visits.find(v => v.id === id).note;
const passage = (from, to) => passages.find(p => p.from === from && p.to === to);
const painted = tint => structures.filter(s => s.tint === tint);

test("Gilgamish can walk through twelve double hours, dive and return to his own wall", () => {
  const { stops } = journey("Gilgamish alone");
  assert.deepEqual(stops, [
    "Erech", "The passes", "Gate of Mashu", "Road of the Sun", "Tree of the Gods",
    "Wine-maker’s house", "Waters of Death", "Uta-Napishtim", "The sea floor", "The pool", "Erech",
  ]);
  for (let i = 1; i < stops.length; i++) {
    const leg = passage(stops[i - 1], stops[i]);
    assert.ok(leg.via.length && !leg.break, stops[i]);
  }
  assert.equal(painted("#e4b875").length, 12);
  for (let hour = 1; hour <= 12; hour++) assert.ok(titles[hour]);
  assert.match(note("quest/dark"), /eight double hours.*ninth.*twelfth/);
  assert.match(note("quest/return"), /Ur-Shanabi.*kiln-burnt bricks.*seven courses of bitumen/);
  const courses = painted("#332c28").filter(s => s.points[0][0] === 356);
  assert.equal(courses.length, 7);
});

test("The forest gate precedes the road markers and the friends wash after the Bull", () => {
  assert.deepEqual(journey("The two friends, to the forest").stops,
    ["Erech", "Gate of the Forest", "Road markers", "Humbaba", "Erech"]);
  assert.match(passage("Humbaba", "Erech").break, /no road home/);
  assert.match(note("cedars/winds"), /Hittite.*eight winds.*Assyrian.*head/);
  const winds = painted("#f4dfb2").filter(({ points }) => {
    const [x, y] = points[0];
    return x < 170 && y > 180 && y < 349 && points.length === 17;
  });
  assert.equal(winds.length, 8);
  assert.match(note("bull/shrine"), /ancestors’ shrine.*thirty minas.*Together they hold six measures/);
  assert.deepEqual(journey("The friends after the Bull").stops.slice(-2), ["Euphrates", "Erech"]);
});

test("The serpent stops the plant at the pool and only three scenes bear lapis", () => {
  assert.deepEqual(journey("The plant").stops, ["The sea floor", "The boat", "The pool"]);
  assert.match(note("plant/loss"), /serpent makes off with the plant/);
  assert.match(note("plant/thorn"), /blue is a guess/);
  const lapis = painted("#144797");
  const scenes = [
    [360, 370, 440, 420],    // Horns in the shrine
    [1040, 365, 1130, 495],  // Leaves on the Tree of the Gods
    [1270, 820, 1340, 915],  // Thorny plant
  ];
  const inside = (shape, [left, top, right, bottom]) =>
    shape.points.every(([x, y]) => x >= left && x <= right && y >= top && y <= bottom);
  assert.equal(lapis.filter(s => inside(s, scenes[0])).length, 2);
  for (const scene of scenes) assert.ok(lapis.some(s => inside(s, scene)));
  for (const shape of lapis) assert.ok(scenes.some(scene => inside(shape, scene)));
  assert.equal(painted("#fff6dd").length, 5, "five missing chips of clay");
});

test("Seven marks count the sleep test and the flood vessel has seven decks divided into nine", () => {
  assert.match(note("quest/sleep"), /wall.*six steps.*seventh count/);
  const marks = lines.filter(l => l.points[0][1] === 419 && l.points[0][0] > 1320);
  assert.equal(marks.length, 7);
  assert.deepEqual(journey("Uta-Napishtim, the flood").stops, ["Shurippak", "Nisir", "The vessel"]);
  assert.match(note("flood/birds"), /dove returns.*swallow.*raven.*stays away/);
  const decks = structures.filter(s => ["#d6bc84", "#c9a667"].includes(s.tint));
  assert.equal(decks.length, 7);
  const top = decks[0].points[0][1];
  const bottom = decks.at(-1).points[2][1];
  const dividers = lines.find(l => l.points[0][0] > decks[0].points[0][0] && l.points[0][1] === top);
  for (const y of [top, bottom]) assert.equal(dividers.points.filter(p => p[1] === y).length, 8);
});

test("Each visit cites Thompson and the hole in Tablet XII stays separate from the earlier dream", () => {
  assert.deepEqual(new Set(visits.map(v => v.place)), new Set(Object.keys(estimates)));
  for (const visit of visits) {
    assert.match(visit.locator, /^[IVX]+\b/);
    assert.ok(visit.note && visit.refs.some(n => sources[n].includes("thompson-1928-gilgamesh")), visit.id);
  }
  assert.deepEqual(journey("Enkidu, after death").stops, ["Enkidu’s bed", "House of the Dust", "The hole"]);
  assert.match(note("enkidu/dust"), /dream.*feathers.*Belit-seri.*Ereshkigal/);
  assert.match(passage("House of the Dust", "The hole").break, /Tablet XII.*separate/);
  assert.match(note("enkidu/wind"), /Nergal.*Ea.*spirit rises/);
});
