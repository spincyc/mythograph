const assert = require("node:assert/strict");
const { test } = require("node:test");
const { floors, evaluate, measure, pct, thresholds } = require("../tools/depth");
const { weakDomain } = require("../tools/citation-domains");
const reference = require("../research/depth-reference.json");

test("historical comparisons use the frozen 288 and floor indices", () => {
  assert.equal(pct([6, 1, 9, 2], 0.25), 2);
  assert.equal(pct([], 0.25), 0);
  assert.equal(pct([4], 1), 4);
  assert.deepEqual(Object.values(thresholds(reference.sheets)).map(t => [t.count,t.p10,t.p25]),
    [[82,47096,74602], [28,37642,40861], [58,46292,53907], [72,17006,23148], [38,80717,203295], [10,24204,42365]]);
});

test("high values cannot compensate for a missing layer or hide a box coastline", () => {
  const land = { routes: 80, stops: 40, passages: 18, sources: 5, relief: 0, coastVertices: [20,4] };
  const result = evaluate(land, floors("land", land));
  assert.deepEqual(result.failed, ["relief: 0 < 6", "coastVertices: 4 < 5"]);
  assert.equal(result.depthScore, 4.8 / 6);
  assert.deepEqual(evaluate(land, floors("land", { survey: true })).failed, ["stops: 40 < 60", "passages: 18 < 30"]);
  assert.equal(evaluate({ ...land, relief: 6, coastVertices: [] }, floors("land", land)).depthScore, 1);
});

test("braids use strands, and either timeline journey floor suffices", () => {
  const clock = { events: 28, tracks: 3, links: 4, sources: 6, routes: 4, stops: 40, strands: 2 };
  assert.equal(evaluate(clock, floors("timeline:clock")).depthScore, 1);
  assert.deepEqual(evaluate(clock, floors("timeline:braid")).failed, ["strands: 2 < 3"]);
  assert.equal(evaluate({ ...clock, stops: 39 }, floors("timeline")).failed.length, 1);
  assert.equal(evaluate({ ...clock, stops: 39, routes: 5 }, floors("timeline")).depthScore, 1);
});

test("every family floor counts, including the layers inside analytical diagrams", () => {
  for (const chart of ["stars", "elevation", "genealogy", "diagram:board"]) {
    const limits = floors(chart);
    assert.equal(evaluate(limits, limits).depthScore, 1);
    for (const key of Object.keys(limits))
      assert.equal(evaluate({ ...limits, [key]: limits[key] - 1 }, limits).failed.length, 1);
  }
  const w = { id: "sample", geography: { chart: "diagram", archetype: "itinerary",
    sources: ["A","B","C","D"], spec: { stations: [1,2,3], travelers: [1], panels: [1] } },
    books: [{ routes: [], sources: ["https://sparknotes.com/guide"] }] };
  const row = measure(w, 30000);
  assert.deepEqual(row.weak, w.books[0].sources);
  assert.deepEqual(evaluate(row.metrics, floors(row.archetype, row.metrics)).failed,
    ["layers.stations: 3 < 4", "layers.samples: 0 < 1"]);
});

test("citation exclusions respect DNS boundaries, paths and primary author posts", () => {
  assert.equal(weakDomain("https://www.Goodreads.com./en/book%2Fshow/23"), "goodreads.com/book/show/");
  assert.equal(weakDomain("https://www.goodreads.com/author_blog_posts/123"), null);
  assert.equal(weakDomain("https://notreddit.com/?site=reddit.com"), null);
  assert.equal(weakDomain("First edition, book II"), null);
});
