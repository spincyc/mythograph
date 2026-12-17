const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { crosses, pierces } = require("../tools/kit/tree");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["wheel-of-time", "wheel-of-time-cosmology", "wheel-of-time-genealogy", "wheel-of-time-timeline"];
const { worlds } = compile({ ids });
const draw = world => plate({ ...world, assets: { font: "", grain: "" } }, "parchment");

test("Jurador appears on closer inspection and stays on Mat and Tuon’s escape route", () => {
  const land = worlds.find(w => w.id === "wheel-of-time");
  const map = draw(land);
  assert.doesNotMatch(map.labels, /Jurador/);
  assert.match(map.labelsAt(undefined, 1, { zoomRatio: 1.4 }), /Jurador/);
  const book = land.books.find(b => b.title === "Crossroads of Twilight");
  const escape = book.routes.find(r => r.name === "Valan Luca’s Altara Escape");
  assert.deepEqual(escape.stops, ["Jurador", "Maderin"]);
  assert.ok(escape.members.includes("Mat Cauthon") && escape.members.includes("Tuon"));
});

test("the Age returns after its stories have been forgotten", () => {
  const { hitById } = draw(worlds.find(w => w.id === "wheel-of-time-cosmology")).geom;
  const claim = hitById.get("row-return_claim");
  assert.ok(claim.relatedIds.includes("age-return") && claim.relatedIds.includes("oblivion-node"));
  assert.match(claim.note, /comes again after its stories have vanished/);
});

test("Rand’s family, adoption and soul ties stay clear of cards and one another", () => {
  const { nodes, edges, unions } = draw(worlds.find(w => w.id === "wheel-of-time-genealogy")).geom;
  const ties = [...edges, ...unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = ties.flatMap(({ pts }) => pts.slice(1).map((end, i) => [pts[i], end]));
  for (const [i, segment] of segments.entries()) {
    assert.deepEqual(segments.slice(i + 1).filter(other => crosses(segment, other)), [], `Crossing at ${segment}`);
    for (const { name, _rect: { x, y, w, h } } of nodes) {
      assert.ok(!pierces(segment, [x, y, w, h], 0), `${segment} passes through ${name}`);
    }
  }
});

test("all four Wheel of Time sheets pass mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
