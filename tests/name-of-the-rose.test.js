const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const diagram = require("../atlas/render/diagram");

const ids = ["name-of-the-rose", "name-of-the-rose-testimony", "name-of-the-rose-timeline"];
const { worlds } = compile({ ids });

test("tracing the poisoned book distinguishes who handled it from who read it", () => {
  const w = worlds.find(w => w.id === "name-of-the-rose-testimony");
  const dynamicView = w.geography.dynamic.presets.find(p => p.id === "trace-poisoned-codex");
  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const codex = scene.hits.find(h => h.id === "codex");
  assert.ok(scene.meta.readout.title.endsWith(codex.title));
  const steps = w.geography.spec.actions.filter(a => codex.relatedIds.includes(a.id));
  assert.deepEqual(steps.filter(a => a.actor === "Severinus").map(a => a.kind), ["carry"]);
  assert.equal(steps.find(a => a.actor === "Benno" && a.kind === "dispatch").recipient, "Malachi");
  const readers = evidence => steps.filter(a => a.kind === "read" && a.evidence === evidence).map(a => a.actor);
  assert.deepEqual(readers("inferred"), ["Venantius", "Berengar", "Malachi"]);
  assert.deepEqual(readers("primary"), ["William"]);
});

test("the abbey, timeline and testimony clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
