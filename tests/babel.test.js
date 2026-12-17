const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["babel", "babel-timeline", "babel-flow"];
const { worlds } = compile({ ids });
const world = worlds.find(w => w.id === "babel-flow");
const g = world.geography;

function render(dynamicView) {
  const geometry = diagram.prepare(g, dynamicView);
  const scene = diagram.buildScene(world.styles.parchment, g, geometry, world, { dynamicView });
  return { geometry, readout: scene.meta.readout };
}

test("Senlin loses sight of Marya in the Market and finds her portrait on Tier III", () => {
  const { step, lens } = g.dynamic.presets.find(p => p.id === "tower-ringdom-ascent");
  const { geometry, readout } = render({ step, lens });
  const portrait = geometry.hitById.get("art-ogier-paintings_s0");
  assert.equal(portrait.meta.entityId, lens);
  assert.deepEqual(portrait.relatedIds, ["stage_the-baths"]);
  assert.match(readout.summary, /The Baths · Tier III · Portrait found/);
  assert.ok(geometry.hitById.get("stage_socks-cart").meta.step < step);
});

test("the last stage reaches Nebos above Ringdom 64 without assigning it a tier", () => {
  const { readout } = render({ step: g.dynamic.scrubber.max });
  assert.match(readout.summary, /Nebos.*Above Ringdom 64/);
  assert.deepEqual(readout.metrics, []);
});

test("the Babel elevation, timeline and flow pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
