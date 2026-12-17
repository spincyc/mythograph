const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["coldfire", "coldfire-timeline", "coldfire-phase"];
const { worlds } = compile({ ids });

test("Tarrant buys life at Merentha and offers his own on Mount Shaitan", () => {
  const world = worlds.find(w => w.id === "coldfire-phase");
  const g = world.geography;
  const dynamicView = g.dynamic.presets.find(p => p.id === "mount-shaitan-inversion");
  const scene = diagram.buildScene(world.styles.parchment, g, null, world, { dynamicView });
  const hit = id => scene.hits.find(h => h.id === id);
  assert.match(hit("merentha-pact").note, /Almea.*immortal/);
  assert.match(hit("cf-ax-2").note, /Black Sun Rising.*heir.*Crown of Shadows.*Andrys/);
  assert.equal(scene.meta.readout.title, hit("mount-shaitan").title);
  assert.deepEqual(hit("mount-shaitan_card").meta.clickPatch, { focusId: "mount-shaitan" });
  assert.match(hit("mount-shaitan").note, /self-sacrifice.*Calesta cannot survive/);
  assert.match(hit("jaxom-reshaping").note, /permanent.*danger of Working/);
});

test("the Coldfire map, chronicle and diagram pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
