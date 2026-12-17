const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");
const genealogy = require("../atlas/render/genealogy");

const ids = ["black-company", "black-company-genealogy", "black-company-timeline", "black-company-flow"];
const { worlds } = compile({ ids });

test("at Dejagore, Lady and Murgen write while Croaker survives in captivity", () => {
  const world = worlds.find(w => w.id === "black-company-flow");
  const g = world.geography;
  const { step, lens } = g.dynamic.presets.find(p => p.id === "dejagore-false-death");
  const dynamicView = { step, lens };
  const geometry = diagram.prepare(g, dynamicView);
  const scene = diagram.buildScene(world.styles.parchment, g, geometry, world, { dynamicView });
  const siege = geometry.hitById.get("stage_dejagore-siege");
  assert.equal(siege.meta.step, step);
  assert.equal(geometry.hitById.get("strand_croaker-captivity").meta.entityId, lens);
  assert.match(scene.meta.readout.subtitle, /Lady · Murgen/);
  const accounts = geometry.hitById.get("bc-4");
  assert.deepEqual(accounts.relatedIds, [siege.id]);
  assert.match(accounts.note, /Croaker is taken captive.*Murgen believes Croaker dead/);
});

test("the Black Company map, genealogy, timeline and flow pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});

test("Croaker’s two adoptions and return to the Annals stay visible in both views", () => {
  const world = worlds.find(w => w.id === "black-company-genealogy");
  const g = world.geography;
  assert.deepEqual(review(world).filter(f => ["Line through a card", "Crossing lines"].includes(f.kind)), []);
  const annalists = g.dynamic.presets.find(p => p.id === "company-voroshk-panel");
  assert.ok(annalists);
  for (const view of [null, annalists]) {
    const { edges } = genealogy.prepare(g, view);
    const paths = edges.filter(e => (e.from === "croaker" && e.kind === "adoptive") ||
      (e.from === "sleepy" && e.to === "croaker"));
    assert.deepEqual(paths.map(e => e.to).sort(), ["arkana", "croaker", "shukrat"]);
    // Leave a full symbol diameter between the three returns and stay inside the frame.
    const lanes = paths.map(e => Math.max(...e.pts.map(([, y]) => y))).sort((a, b) => a - b);
    assert.ok(lanes[2] < 912 && lanes[1] - lanes[0] > 18 && lanes[2] - lanes[1] > 18);
  }
});
