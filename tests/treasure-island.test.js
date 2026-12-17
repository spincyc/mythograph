const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const work = require("../data/works/travel.json").find(w => w.id === "treasure-island");
const [island] = compile({ ids: [work.sheet] }).worlds;

test("Flint’s chart saves Silver’s command and leads him to the pit Gunn emptied", () => {
  assert.match(work.question, /Silver’s command.*empty pit/);
  const book = island.books.find(b => b.title === work.book);
  const chart = book.routes.find(r => r.name === "Flint’s chart");
  const hoard = book.routes.find(r => r.name === "The hoard");
  assert.equal(chart.stops.at(-1), "The tall pine");
  assert.deepEqual(hoard.stops.slice(0, 2), ["The tall pine", "Ben Gunn’s cave"]);
  const titles = Object.keys(island.places.titles).join(" ");
  assert.match(titles, /Ch\. 12 .*unmarked copy.*Ch\. 29 .*original keeps him captain/);
  assert.match(titles, /Ch\. 32 .*empty pit.*Ch\. 33 .*two months before the ship arrived/);
});

test("the island clears mandatory and severe visual checks", () => {
  assert.deepEqual(review(island).filter(blocking), []);
});
