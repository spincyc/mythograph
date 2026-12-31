const assert = require("node:assert/strict");
const { test } = require("node:test");
const { prepare } = require("../atlas/render/timeline-layout");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const SHEET_IDS = [
  "eighty-days-timeline",
  "eighty-days",
  "eighty-days-henrietta",
  "eighty-days-relations",
  "eighty-days-itinerary",
];
const views = require("./companion")("eighty-days", ...SHEET_IDS);
const [timeline, map, henrietta, relations, itinerary] = views;

test("All five Standard-3 Around the World in Eighty Days sheets clear visual review and fit", () => {
  for (const w of views) {
    assert.equal(w.geography.standard, 3, `${w.id} must be standard 3`);
    assert.deepEqual(review(w).filter(blocking), [], `${w.id} has blocking review findings`);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  }
  assert.deepEqual(lintCanon({ worlds: views, chapters: {}, comparisons: { atlases: [] }, tours: { tours: [] } }), []);
  assert.deepEqual(
    SHEET_IDS.map((id) => require(`../sources/eighty-days/sheets/${id}.json`).tier),
    ["timeline", "atlas", "atlas", "relations", "structure"],
  );
});

test("World map crosses the 180th meridian seam continuously and orders Bundelcund west to east", () => {
  const fogg = map.books[0].routes[0];
  assert.equal(fogg.name, "Phileas Fogg");
  assert.ok(fogg.stops.includes("One hundred and eightieth meridian"));
  assert.ok(fogg.stops.includes("Pacific"));
  assert.ok(fogg.stops.includes("San Francisco"));
  assert.ok(map.passages.some((p) => p.from === "One hundred and eightieth meridian" && p.to === "Pacific" && p.break));
  assert.ok(map.passages.some((p) => p.from === "Pacific" && p.to === "San Francisco" && p.mode === "sea"));
  const xs = ["Rothal", "Kholby", "Kallenger", "Pillaji", "Allahabad"].map((name) => {
    const pt = map.places.settlements[name] || map.places.estimates[name] || (map.places.details && map.places.details[name]);
    assert.ok(pt, `missing ${name}`);
    return pt[0];
  });
  assert.deepEqual([...xs].sort((a, b) => a - b), xs);
  assert.equal((map.geography.overlays || []).length, 3);
});

test("Chronicle covers all 135 place-linked events and separates story time from reading order", () => {
  const { events, links } = timeline.geography;
  assert.equal(events.length, 135);
  assert.equal(events.filter((e) => Array.isArray(e.place_ids) && e.place_ids.length > 0).length, 135);
  assert.ok(links.length >= 20);
  const x = (projection) => {
    const { eventById } = prepare(timeline.geography, { projection });
    return (id) => eventById.get(id).at[0];
  };
  const story = x("story");
  const reading = x("reading");
  const club = "ev-awed-counting-the-final-seconds-as";
  const errand = "ev-awed-passepartout-discovers-it-is-saturday";
  assert.ok(story(errand) < story(club), "Passepartout discovers Saturday before Fogg enters the Reform Club");
  assert.ok(reading(club) < reading(errand), "Verne reveals the Reform Club entrance before explaining the errand");
});

test("Henrietta cutaway, four-circle relations, and four-panel itinerary board preserve key facts", () => {
  assert.equal((henrietta.geography.overlays || []).length, 4);
  assert.equal(henrietta.books[0].routes[0].name, "Phileas Fogg");
  assert.equal((relations.geography.nodes || []).length, 30);
  assert.equal((relations.geography.unions || []).length, 2);
  assert.ok((itinerary.geography.spec || []).length >= 200);
});
