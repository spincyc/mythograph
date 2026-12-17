const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["aeneid", "aeneid-genealogy", "aeneid-timeline", "aeneid-itinerary"];
const { worlds } = compile({ ids });

test("at Carthage Aeneas recounts a voyage already in its seventh summer", () => {
  const world = worlds.find(w => w.id === "aeneid-itinerary");
  const geo = world.geography;
  const { hits } = diagram.buildScene(world.styles.parchment, geo, diagram.prepare(geo), world);
  const carthage = hits.find(h => h.id === "carthage");
  assert.match(carthage.note, /seventh summer/);
  const landing = geo.spec.samples.filter(s => carthage.relatedIds.includes(s.id) &&
    ["report", "arrival"].includes(s.kind));
  assert.deepEqual(landing.map(s => [s.travelerId, s.kind]), [
    ["aeneas-report", "report"], ["narrator-frame", "arrival"]
  ]);
});

test("all four Aeneid sheets pass the required and severe review checks", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
