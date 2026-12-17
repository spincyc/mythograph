const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["firefall", "firefall-phase", "firefall-timeline"];
const { worlds } = compile({ ids });

test("Rorschach pairs intelligence with no awareness while Portia’s consciousness stays open", () => {
  const world = worlds.find(w => w.id === "firefall-phase");
  const g = world.geography;
  const dynamicView = g.dynamic.presets.find(p => p.id === "chinese-room-apex");
  const scene = diagram.buildScene(world.styles.parchment, g, null, world, { dynamicView });
  const hit = id => scene.hits.find(h => h.id === id);
  const { readout } = scene.meta;
  assert.deepEqual(hit("rorschach_card").meta.clickPatch, { focusId: "rorschach" });
  assert.equal(readout.title, hit("rorschach").title);
  assert.equal(readout.xBand, "Alien Superintelligence");
  assert.equal(readout.yBand, "Zero / Chinese Room");
  assert.equal(readout.milestone.id, "ms-rorschach");
  assert.match(readout.milestone.metric, />0\.5 ly · Oort Cloud/);
  assert.match(hit("portia").note, /consciousness remain uncertain/);
});

test("the Firefall star chart, phase diagram and timeline pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
