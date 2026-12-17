const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");

function sheet(id) {
  const read = file => require(`../data/${id}/${file}`);
  const map = read("map.json");
  return {
    books: map.books.map(read),
    geography: read(map.geography),
    places: read(map.places),
    land: read(map.land),
  };
}

const london = sheet("sherlock-holmes");
const rooms = sheet("baker-street");
const route = (book, name) => book.routes.find(r => r.name === name);

test("the same nine books open on the street plan and in the rooms", () => {
  assert.equal(london.books.length, 9);
  assert.deepEqual(rooms.books.map(b => b.title), london.books.map(b => b.title));
  assert.equal(london.books.flatMap(b => b.routes).length, 54);
  for (const book of rooms.books) assert.ok(book.routes.length, book.title);
});

test("the two invented addresses face one another on the Baker Street of the early cases", () => {
  const { estimates } = london.places;
  const [x, y] = estimates["221B Baker Street"];
  const [cx, cy] = estimates["Camden House"];
  assert.ok(Math.abs(y - cy) < 5 && cx > x && cx - x < 20);
  assert.ok(london.land.roads.some(r => r.name === "Baker Street" && r.kind === "avenue"));
  assert.ok(!london.land.roads.some(r => /Tower Bridge|Kingsway|Aldwych/.test(r.name)));
  const yellow = london.geography.structures.filter(s => s.tint === "#ffe332");
  assert.ok(yellow.length && yellow.every(s => s.points.every(([a, b]) => Math.hypot(a - x, b - y) < 20)));
});

test("Mary meets her guide at the Lyceum and visits Thaddeus before Norwood", () => {
  const mary = route(london.books[1], "Mary Morstan");
  assert.deepEqual(mary.stops.slice(1, 5), [
    "Lyceum Theatre", "Vauxhall Bridge", "Thaddeus Sholto’s house", "Pondicherry Lodge",
  ]);
  const visit = mary.visits.find(v => v.id === "mary-morstan/lyceum");
  assert.equal(visit.place, "Lyceum Theatre");
  assert.match(visit.note, /third pillar from the left at seven/);
  assert.ok(london.places.estimates["Pondicherry Lodge"][1] > 920);
});

test("Toby doubles back from the wrong barrel before taking the trail to the wharf", () => {
  const work = require("../data/works/britain.json").find(w => w.id === "the-sign-of-the-four");
  assert.match(work.question, /Toby.*search goes astray/);
  const toby = route(london.books.find(b => b.title === work.book), "Toby’s trail");
  assert.deepEqual(toby.stops.slice(-4), [
    "Knight’s Place", "The timber-yard, Nine Elms", "Knight’s Place", "Smith’s Wharf",
  ]);
  assert.match(toby.note, /barrel of creosote.*wrong one/);
});

test("the West End stays legible at full scale and both Holmes views pass review", () => {
  const { worlds } = compile({ ids: ["sherlock-holmes", "baker-street"] });
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  for (const world of worlds) {
    assert.deepEqual(review(world).filter(f => f.level === "must" || severe.includes(f.kind)), []);
  }
});

test("Melas leaves to the south and Woolwich is beyond the east edge", () => {
  const { settlements, estimates } = london.places;
  assert.ok(route(london.books[5], "Mr Melas").stops.includes("Toward Beckenham"));
  assert.ok(estimates["Toward Beckenham"][1] > 920);
  // Project the Royal Arsenal itself, as the arrow on the sheet stops well short of it.
  const arsenal = [14 + (0.0699 + 0.210) * 6236, 14 + (51.540 - 51.4912) * 10018];
  const [x, y] = settlements["Charing Cross"].at;
  assert.ok(arsenal[0] > 1400 && estimates.Woolwich[0] > 1350 && estimates.Woolwich[0] < 1400);
  const miles = Math.hypot(arsenal[0] - x, arsenal[1] - y) / london.geography.scale.width;
  assert.equal(miles.toFixed(2), "8.46");
  assert.match(london.books[7].limits, /8\.46 miles east of Charing Cross/);
});

test("the Baker Street division climbs seventeen numbered steps", () => {
  const { titles } = rooms.places;
  assert.deepEqual(route(rooms.books[0], "The Irregulars").stops,
    ["Baker Street", "Street door", "The stair", "Sitting-room"]);
  assert.equal(Object.keys(titles).filter(k => /^\d+$/.test(k)).length, 17);
  for (let i = 1; i < 17; ++i) {
    assert.ok(titles[i + 1][1] < titles[i][1] && titles[i + 1][0] < titles[i][0]);
  }
});

test("Moran enters at the back, Lestrade at the front, and the shot rises to the wax head", () => {
  const book = rooms.books[6];
  assert.deepEqual(route(book, "Colonel Moran").stops, ["Back door", "Front room", "Dusty window"]);
  assert.deepEqual(route(book, "Lestrade and the constables").stops, ["Front entrance", "Front room"]);
  const watson = route(book, "Watson, the night Holmes returned").stops;
  assert.deepEqual(watson.slice(0, 5), ["The passage", "The yard", "Back door", "Front room", "Street door"]);
  assert.equal(watson.at(-1), "The wax bust");
  const [x, y] = rooms.places.settlements["The wax bust"].at;
  const [wx, wy] = rooms.places.settlements["Dusty window"].at;
  assert.ok(rooms.geography.lines.some(({ points }) => {
    if (points.length !== 2) return false;
    const [[a, b], [c, d]] = points;
    return a === x && b === y && c > 810 && d > y && Math.hypot(c - wx, d - wy) < 30;
  }));
  assert.equal(rooms.geography.structures.filter(s => s.tint === "#ffe332").length, 2);
});
