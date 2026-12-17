const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const work = require("../data/works/stage.json").find(w => w.id === "merchant-of-venice");
const { worlds: [play] } = compile({ ids: [work.sheet] });

test("the doctor declines 3,000 ducats and receives Bassanio’s ring through Gratiano", () => {
  assert.match(work.question, /Bassanio’s ring.*doctor.*3,000 ducats/);
  const dynamicView = { focusId: "rings" };
  const g = play.geography;
  const scene = diagram.buildScene(play.styles.parchment, g, diagram.prepare(g, dynamicView), play, { dynamicView });
  const caption = scene.cmds.filter(c => c.op === "text").map(c => c.text).join(" ");
  assert.match(caption, /Portia refuses 3,000 ducats.*Gratiano brings her Bassanio’s ring/);
  assert.match(scene.meta.readout.note, /Antonio’s urging.*doctor.*Gratiano delivers it to Portia/);
  assert.match(scene.meta.readout.note, /his own ring to the clerk, Nerissa/);
});

test("Venice and Belmont clear required and severe visual checks", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(review(play).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
