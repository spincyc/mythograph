const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["covenant", "covenant-timeline", "covenant-phase"];
const { worlds } = compile({ ids });
const phase = worlds.find(w => w.id === "covenant-phase");

test("Elena’s summons fixes forty Land years but leaves the days at home disputed", () => {
  const g = phase.geography;
  const dynamicView = g.dynamic.presets.find(p => p.id === "disputed-40yr-gap");
  const scene = diagram.buildScene(phase.styles.parchment, g, null, phase, { dynamicView });
  const visit = scene.hits.find(h => h.id === "elena-40yr");
  assert.equal(scene.meta.readout.title, visit.title);
  assert.deepEqual(visit.meta.clickPatch, { focusId: dynamicView.focusId });
  assert.match(visit.note, /one Earth day per Land year.*forty days.*jacket.*“four days”/);
});

test("the two decades away both mark lower bounds of 3,500 Land years", () => {
  const meters = phase.geography.spec.sidebar.sections.find(s => s.kind === "meters");
  for (const id of ["mtr-gap1", "mtr-gap2"]) {
    const gap = meters.items.find(m => m.id === id);
    assert.equal(gap.value, 3500);
    assert.match(gap.metric, /3,500\+/);
  }
});

test("the Covenant map, timeline and phase chart clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
