const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["expanse", "expanse-flow", "expanse-rings", "expanse-timeline"];
const { worlds } = compile({ ids });

test("Medina stops Savage Landing before Drummer receives the recording", () => {
  const flow = worlds.find(w => w.id === "expanse-flow");
  const g = flow.geography;
  const preset = g.dynamic.presets.find(p => p.id === "medina-revocation");
  const geom = diagram.prepare(g, preset);
  diagram.buildScene(flow.styles.parchment, g, geom, flow, { dynamicView: preset });
  const decision = geom.hitById.get("stage_clearance-revoked");
  assert.equal(decision.meta.entityId, preset.focusId);
  assert.equal(decision.meta.step, preset.step);
  assert.match(decision.note, /Medina.*revoke Savage Landing/);
  const brake = geom.hitById.get("stage_aborted-brake");
  assert.ok(decision.meta.step < brake.meta.step);
  assert.ok(brake.meta.step < geom.hitById.get("stage_archived-log").meta.step);
  assert.equal(g.spec.strands.find(s => s.id === "counterfactual-loss").projected, true);
});

test("all four Expanse sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
