const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["zafon", "zafon-genealogy", "zafon-timeline", "zafon-epistemic"];
const { worlds } = compile({ ids });
const world = worlds.find(w => w.id === "zafon-epistemic");
const g = world.geography;
const dynamicView = { focusId: "claim-2" };
const scene = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
const hit = id => scene.hits.find(h => h.id === id);

test("selecting Nuria’s manuscript connects Daniel to Carax through Miquel’s death", () => {
  const claim = hit(dynamicView.focusId);
  assert.ok(scene.meta.readout.title.includes(claim.title));
  assert.match(claim.note, /Nuria.*Daniel.*Miquel.*Carax.*1936.*Laín Coubert/);
  assert.deepEqual(new Set(claim.relatedIds), new Set(["nuria-ms-hull", "ent-carax", "ent-miquel", "ent-daniel"]));
  assert.match(hit("nuria-ms-hull").note, /Isaac.*Daniel.*passport/);
});

test("Martín’s account and the shore epilogue keep both years for Isaac’s parcel", () => {
  for (const id of ["ent-martin", "david-epilogue-hull", "claim-7"]) {
    assert.match(hit(id).note, /Isaac.*1940.*1941/, id);
  }
});

test("all four Barcelona sheets pass review without required or severe findings", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
