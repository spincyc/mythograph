const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { estimated } = require("../atlas/journeys");

const work = require("../data/works/media.json").find(w => w.id === "the-wire-season-3");
const { worlds: [city] } = compile({ ids: [work.sheet] });

test("the Western’s monthly figure covers the district, leaving Hamsterdam’s rate unknown", () => {
  assert.match(work.question, /Western District’s crime figures/);
  const routes = city.books.find(b => b.title === work.book).routes;
  const visits = routes.find(r => r.name === "Into the free zones").visits;
  const block = visits.find(v => v.id === "zones/second");
  assert.equal(block.place, "Hamsterdam");
  assert.ok(estimated(city, block.place));
  assert.ok(!estimated(city, "Western District station"));
  assert.match(visits.find(v => v.id === "zones/fourth").note, /Western reports an eight per cent fall for the month/);
  assert.match(work.limit, /Neither set of blocks has its own rate/);
});

test("Baltimore’s scale distinguishes real streets from estimated locations", () => {
  assert.match(city.geography.scale.label, /Real streets.*places estimated/);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(review(city).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
