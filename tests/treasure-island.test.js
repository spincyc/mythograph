const assert = require("node:assert/strict");
const { test } = require("node:test");
const { prepare } = require("../atlas/render/timeline-layout");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const SHEET_IDS = [
  "treasure-island-timeline",
  "treasure-island",
  "treasure-island-hispaniola",
  "treasure-island-stockade",
  "treasure-island-company",
];
const work = require("../data/works/travel.json").find((w) => w.id === "treasure-island");
const views = require("./companion")("treasure-island", ...SHEET_IDS);
const [timeline, island, hispaniola, stockade, company] = views;

test("All five Standard-3 Treasure Island sheets clear visual review and fit", () => {
  for (const w of views) {
    assert.equal(w.geography.standard, 3, `${w.id} must be standard 3`);
    assert.deepEqual(review(w).filter(blocking), [], `${w.id} has blocking review findings`);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  }
  assert.deepEqual(lintCanon({ worlds: views, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  assert.deepEqual(
    SHEET_IDS.map((id) => require(`../sources/treasure-island/sheets/${id}.json`).tier),
    ["timeline", "atlas", "atlas", "atlas", "relations"],
  );
});

test("Flint’s Island stays reference-only at rest with Flint’s crosses and routes layered dynamically", () => {
  assert.match(work.question, /Silver’s command.*empty pit/);
  const overlays = island.geography.overlays || [];
  assert.equal(overlays.length, 3);
  assert.ok(overlays.every((o) => o.defaultOn === false));
  const bearings = overlays.find((o) => o.id === "flints-bearings");
  assert.ok(bearings, "missing flints-bearings overlay");
  assert.equal((bearings.markers || []).filter((m) => m.kind === "cross").length, 3);
  const book = island.books.find((b) => b.title === work.book);
  assert.ok(book, "missing Treasure Island book");
  const routeNames = new Set(book.routes.map((r) => r.name));
  for (const expected of [
    "Jim Hawkins",
    "Long John Silver",
    "Dr. Livesey",
    "Abraham Gray",
    "Flint’s three red crosses & bearings",
  ]) {
    assert.ok(routeNames.has(expected), `missing route ${expected}`);
  }
});

test("Chronicle covers all 135 events with place links and separates story time from reading order", () => {
  const { events, links } = timeline.geography;
  assert.equal(events.length, 135);
  assert.ok(events.filter((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0).length >= 134);
  assert.ok(links.length >= 20);
  const story = prepare(timeline.geography, { projection: "story" });
  const reading = prepare(timeline.geography, { projection: "reading" });
  assert.equal(story.eventById.size, 135);
  assert.equal(reading.eventById.size, 135);
});

test("Hispaniola cutaway, Stockade section, and Company relations plate preserve key structures", () => {
  assert.equal((hispaniola.geography.overlays || []).length, 2);
  assert.equal((stockade.geography.overlays || []).length, 2);
  assert.equal((company.geography.nodes || []).length, 39);
  assert.equal((company.geography.edges || []).length, 61);
});
