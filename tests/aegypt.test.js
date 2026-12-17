const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["aegypt", "aegypt-timeline", "aegypt-forks"];
const { worlds } = compile({ ids });

test("Pierce’s one fuel stop branches into a withdrawn breakdown and a rescue", () => {
  const world = worlds.find(w => w.id === "aegypt-forks");
  const g = world.geography;
  const dynamicView = { focusId: "ae-fuel-stop" };
  const scene = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
  assert.match(scene.meta.readout.note, /filling station.*twice/);
  const branches = scene.hits.filter(h => h.meta?.from === dynamicView.focusId);
  assert.deepEqual(Object.fromEntries(branches.map(h => [h.meta.to, h.meta.mode])), {
    "ae-diesel-mistake": "averted",
    "ae-petrol-caught": "enacted"
  });
  assert.equal(scene.hits.find(h => h.id === "tr-rescue-pilgrimage").meta.from, "ae-petrol-caught");
});

test("the Ægypt map, timeline and forks clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = new Set(["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"]);
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.has(f.kind)), []);
});
