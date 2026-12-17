const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["elric", "elric-timeline", "elric-cosmology"];
const { worlds } = compile({ ids });

test("Roland’s Horn calls Law before the last blast ends the old world", () => {
  const world = worlds.find(w => w.id === "elric-cosmology");
  const g = world.geography;
  const dynamicView = g.dynamic.presets.find(p => p.id === "horn-of-fate-apocalypse");
  const scene = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g), world, { dynamicView });
  const horn = scene.hits.find(h => h.id === "horn-of-fate");
  assert.equal(scene.meta.readout.title, horn.title);
  assert.match(horn.note, /dragons.*White Lords of Law.*Moonglum.*ends the old world/);

  const { events } = worlds.find(w => w.id === "elric-timeline").geography;
  const [first, second, third] = ["el-dragons-wake", "el-lords", "el-horn-of-fate"].map(id => events.find(e => e.id === id));
  assert.ok(first.t < second.t && second.t < third.t);
  assert.match(second.note, /forces of Law arrive/);
  assert.match(third.note, /Moonglum’s life/);
});

test("the Elric map, timeline and cosmology clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
