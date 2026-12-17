const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { position, segmentInfo } = require("../atlas/journeys");

const sheet = id => compile({ spec: path.resolve(__dirname, "../data", id, "map.json") }).worlds[0];
const island = sheet("lost");
const below = sheet("lost-below");
const route = (w, season, name) => w.books[season - 1].routes.find(r => r.name === name);

test("both Lost views follow six seasons with episode evidence at every stop", () => {
  for (const w of [island, below]) {
    assert.equal(w.title, "Lost");
    assert.equal(w.books.length, 6);
    w.books.forEach((book, i) => {
      assert.equal(book.title, "Season " + (i + 1));
      assert.equal(book.unit, "season");
      assert.ok(book.routes.some(r => r.major));
      for (const r of book.routes) {
        assert.deepEqual(r.visits.map(v => v.place), r.stops);
        for (const v of r.visits) {
          assert.match(v.locator, /S[1-6]E\d+/);
          assert.ok(v.note && v.refs.some(index => book.sources[index]), v.id);
          if (i === 4) assert.match(v.locator, /19\d\d|20\d\d/);
        }
      }
    });
  }
});

test("the wreckage runs northeast, and a mile inland stays a mile at both scales", () => {
  const x = name => position(island, name)[0];
  const y = name => position(island, name)[1];
  const distance = (a, b) => Math.hypot(x(a) - x(b), y(a) - y(b));
  const wreck = ["Beach camp", "Cockpit", "Tail section"];
  assert.deepEqual([...wreck].sort((a, b) => x(a) - x(b)), wreck);
  assert.deepEqual([...wreck].sort((a, b) => y(b) - y(a)), wreck);
  const mile = 14 * 1.609344;
  assert.ok(Math.abs(distance("Beach camp", "The Swan") - mile) < 0.1);
  for (const site of ["The caves", "The hatch"]) assert.equal(distance("First camp", site), 130);
  assert.equal(x("Barracks"), x("The Pearl"));
  assert.ok(y("Barracks") < y("The Pearl"));
  assert.ok(x("The Flame") > x("Barracks") && y("The Flame") < y("Barracks"));
  assert.ok(x("The Temple") < x("Barracks") && y("The Temple") < y("Barracks"));
  assert.ok(Math.abs(distance("Hole in the wall", "The Temple") - mile / 2) < 0.1);
  assert.ok(y("Second well") > y("Man in Black’s camp"));
});

test("the Island keeps the cable, the crossing, the missing cabin and the return to the grove distinct", () => {
  const leg = (a, b, name) => segmentInfo(island, a, b, name);
  assert.equal(leg("Beach camp", "Cable beach", "Sayid follows the cable").mode, "land");
  assert.equal(leg("Beach camp", "Cable beach", "Charlie’s last dive").mode, "sea");
  assert.equal(route(island, 1, "Sayid follows the cable").stops.at(-1), "The caves");
  assert.deepEqual(route(island, 2, "The tail survivors").stops,
    ["Tail section", "River camp", "The Arrow", "Coco Bay", "The Swan"]);
  assert.equal(leg("Hydra Island", "Main shore", "Out of the cages").mode, "sea");
  assert.match(leg("Barracks", "The Orchid", "Locke to the Orchid").passage.break, /cabin/);
  assert.ok(leg("The Orchid", "Barracks", "Skipping through time").points.length > 2);
  assert.deepEqual(route(island, 6, "Jack, the last walk").stops,
    ["Beach camp", "Hidden stream", "Cliff cave", "Hidden stream", "The Heart", "Bamboo grove"]);
});

test("the hatch opens before anyone descends, and two entrances reach the same frozen wheel", () => {
  const stops = (season, name) => route(below, season, name).stops;
  const depth = name => position(below, name)[1];
  assert.deepEqual(stops(1, "Jack and Locke, down the hatch"), ["The hatch", "Jack and Locke"]);
  assert.deepEqual(stops(2, "Desmond, to the key"), ["Computer", "Under the floor", "Fail-safe"]);
  assert.ok(depth("Fail-safe") > depth("Bunks"));
  assert.deepEqual(stops(3, "Charlie, to the keypad"), ["Cable ashore", "Moon pool", "Keypad", "Not Penny’s boat"]);
  assert.ok(depth("Moon pool") > depth("Keypad"));
  assert.deepEqual(stops(4, "Ben, to the wheel"), ["The Orchid", "Lift", "Rabbit cages", "Vault", "Frozen wheel"]);
  assert.deepEqual(stops(5, "Locke, down the well"), ["The well", "Locke", "Frozen wheel"]);
  assert.ok(depth("Juliet") > depth("The rig · 1977"));
  assert.deepEqual(stops(6, "Jack, to the cork"), ["The hidden stream", "Hurley and Ben", "The Heart", "The cork"]);
  assert.ok(depth("The cork") > depth("Frozen wheel"));
});
