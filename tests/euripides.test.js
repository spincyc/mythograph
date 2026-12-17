const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");

const { worlds: [sheet] } = compile({ spec: require.resolve("../data/euripides/map.json") });
const { books: [bacchae, medea], places } = sheet;
const route = (book, name) => book.routes.find(r => r.name === name);
const point = place => places.settlements[place] || places.estimates[place];

test("the Theban and Corinthian journeys stay on their respective stages", () => {
  assert.deepEqual(sheet.books.map(b => b.title), ["The Bacchae", "Medea"]);
  for (const book of sheet.books) {
    for (const journey of book.routes) {
      assert.deepEqual(journey.visits.map(v => v.place), journey.stops);
      for (const { place, locator, refs } of journey.visits) {
        assert.equal(point(place)[0] < 700, book === bacchae, place);
        assert.match(locator, /^Lines \d+/);
        assert.ok(refs.length);
      }
    }
  }
});

test("the king rises in the pine before Agave brings his head back to Thebes", () => {
  assert.deepEqual(route(bacchae, "Pentheus").stops, [
    "Pentheus’s palace", "The stable", "The plain", "The bent pine",
  ]);
  const stranger = route(bacchae, "Dionysus");
  assert.match(stranger.visits.find(v => v.place === "The bent pine").note, /seats Pentheus .*lets it rise/);
  const agave = route(bacchae, "Agave");
  assert.deepEqual(agave.stops, [
    "Three bands of women", "The uprooted pine", "The plain", "Pentheus’s palace",
  ]);
  assert.match(agave.visits[2].note, /lion cub/);
  assert.match(agave.visits[3].note, /recognises her son/);
});

test("the gifts go to the bride, while the boys are heard behind Medea’s own door", () => {
  assert.deepEqual(route(medea, "The gifts").stops, ["Medea’s house", "Creon’s palace"]);
  const mother = route(medea, "Medea");
  assert.deepEqual(mother.stops, ["Medea’s house", "The chariot of the Sun", "Hera’s precinct", "Athens"]);
  assert.match(mother.visits[0].note, /boys call for help from inside/);
  assert.ok(point(mother.stops[1])[1] < point(mother.stops[0])[1]);
  assert.match(mother.visits[3].note, /before she reaches him/);
  assert.deepEqual(route(medea, "Aegeus").stops, ["From Delphi", "Medea’s house", "To Troezen"]);
});
