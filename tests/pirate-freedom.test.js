const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["pirate-freedom", "pirate-freedom-timeline", "pirate-freedom-forks"];
const { worlds } = compile({ ids });

test("the priest plans to return as Ignacio, but his account ends in flight", () => {
  const world = worlds.find(w => w.id === "pirate-freedom-forks");
  const g = world.geography;
  const dynamicView = { focusId: "st-open-ending" };
  const scene = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
  const hit = id => scene.hits.find(h => h.id === id);
  assert.equal(scene.meta.readout.title, hit(dynamicView.focusId).title);
  assert.match(scene.meta.readout.note, /Miami/);
  assert.equal(hit("st-open-ending").meta.scope, "open");
  assert.ok(hit("tr-loopback-ignacio").badges.includes("PREDICTED"));
  assert.deepEqual(hit("tr-loopback-ignacio").relatedIds, ["st-closed-loop", "st-monastery"]);
});

test("all three Pirate Freedom sheets pass review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must"), []);
});
