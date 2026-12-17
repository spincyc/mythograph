const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");

const ids = ["mason-dixon", "mason-dixon-itinerary", "mason-dixon-timeline"];
const { worlds } = compile({ ids });

test("the escort limits the survey at the Warrior Path and Cherrycoke imagines the Mississippi crossing", () => {
  const world = worlds.find(w => w.id === "mason-dixon-itinerary");
  const g = world.geography;
  const geom = diagram.prepare(g);
  diagram.buildScene(world.styles.parchment, g, geom, world);
  const halt = geom.hitById.get("m10-warrior-halt");
  const west = geom.hitById.get("m11-imagined-west");
  assert.equal(g.dynamic.scrubber.stops[halt.meta.clickPatch.step].id, halt.id);
  assert.match(halt.note, /Six Nations escort.*Warrior Path.*Dunkard Creek/);
  assert.match(halt.note, /short extension/);
  assert.match(west.note, /Cherrycoke imagines.*Mississippi/);
  assert.equal(g.spec.samples.find(s => s.id === west.id).status, "unplaced");
});

test("all three Mason & Dixon sheets pass mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
