const test = require("node:test");
const assert = require("node:assert/strict");
const { routes } = require("../data/obra-dinn/book-01.json");
const { estimates, titles } = require("../data/obra-dinn/places.json");
const { structures, lines } = require("../data/obra-dinn/geography.json");
const { cast, events } = require("../research/expansion-v2/obra-dinn.json");
const { conic } = require("../tools/kit/map");

const chapters = routes.slice(0, 10);
const memories = chapters.flatMap(r => r.visits);
const position = id => estimates[memories.find(v => v.label.startsWith(id + " ·")).place];

test("The Obra Dinn has 43 memories aboard and six in the boats, in the book’s order", () => {
  assert.deepEqual(chapters.map(r => r.stops.length), [2, 3, 3, 6, 4, 8, 8, 5, 6, 4]);
  assert.deepEqual(memories.map(v => v.label.split(" · ")[0]), events.map(e => e.id));
  assert.equal(memories.filter(v => estimates[v.place][0] < 1200).length, 43);
  for (const { id, chapter } of events) {
    assert.ok(titles[id], id);
    const [x, y] = position(id);
    assert.equal(x > 1200, chapter === "IV", id);
    assert.equal(x < 415 && y > 573, chapter === "VIII", id);
  }
  assert.equal(chapters[6].name, "VII The Doom");
  assert.equal(new Set(chapters[6].stops).size, 8);
  assert.ok(position("II.1")[1] < 500, "Syed dies in a hammock on the gun deck");
  assert.ok(position("V.3")[1] > 506 && position("V.3")[1] < 568, "Wasim falls to the orlop");
  assert.ok(position("V.4")[0] > 670, "Naples lies forward of the leg found at the aft ladder");
});

test("Sixty on the roll, 47 deaths in memories, nine disappearances at sea, four boats", () => {
  const deaths = memories.flatMap(v => Array.from(v.locator.matchAll(/ · (\d+) /g), m => Number(m[1])));
  assert.deepEqual(deaths, events.flatMap(e => e.people.map(id => Number(id.slice(1)))));
  assert.equal(new Set(deaths).size, 47);
  assert.deepEqual(cast.map(p => p.number).filter(n => !deaths.includes(n)), [7, 8, 16, 17, 21, 22, 32, 36, 41, 46, 47, 48, 57]);
  const boats = [];
  for (const { number } of cast) {
    const [x, y] = titles[number];
    assert.ok(structures.some(s => s.points.every(([u, v]) => Math.abs(x - u) < 12 && v > y && v < y + 40)));
    if (structures.some(s => s.points.every(([u, v]) => Math.abs(x - u) < 12 && v > y + 40 && v < y + 55))) boats.push(number);
  }
  assert.deepEqual(boats, [8, 21, 22, 32]);
});

test("The inspector hears the verdict first and enters the lazarette last", () => {
  const inspector = routes.find(r => r.name === "As the inspector finds them");
  const order = [...events].sort((a, b) => a.order - b.order);
  assert.deepEqual(inspector.visits.map(v => v.label.split(" · ")[0]), order.map(e => e.id));
  assert.match(inspector.visits[20].label, /Hok-Seng Lau/);
  assert.match(inspector.visits[21].note, /Nichols/);
  assert.match(inspector.visits[44].label, /Monkey/);
  assert.equal(inspector.stops.at(-1), "Fillip Dahl · VIII.1");
});

test("The voyage turns west of the Canaries and returns north before the kraken attack", () => {
  const projection = conic([1199, 35, 180, 284], [-26, 26, -3, 52]);
  const coordinates = [
    [-5.06, 50.16], [-12, 38], [-20.5, 29.5], [-20.5, 28], [-22, 28],
    [-24, 30], [-23.6, 33], [-23.03, 33.55], [-21.85, 35.1], [-19.5, 36.5],
  ];
  const course = lines.find(l => l.points.length === 10 && l.points[0][0] === projection.at(...coordinates[0])[0]);
  assert.deepEqual(course.points, coordinates.map(point => projection.at(...point)));
});
