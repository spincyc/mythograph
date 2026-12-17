const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["hyperion", "hyperion-epistemic", "hyperion-genealogy", "hyperion-timeline", "hyperion-web"];
const { worlds } = compile({ ids });

test("Gladstone’s warning concerns the seven pilgrims without identifying a spy", () => {
  const world = worlds.find(w => w.id === "hyperion-epistemic");
  const g = world.geography;
  const dynamicView = g.dynamic.presets.find(p => p.id === "suspicion-boundary-rule");
  const scene = diagram.buildScene(world.styles.parchment, g, null, world, { dynamicView });
  const warning = scene.hits.find(h => h.id === "claim-4");
  assert.ok(scene.meta.readout.title.endsWith(warning.title));
  assert.match(warning.note, /at least one pilgrim.*does not know which pilgrim/i);
  const targets = from => g.spec.transfers.filter(t => t.from === from).map(t => t.to);
  assert.deepEqual(targets("authority-hull"), ["seven-pilgrims-hull"]);
  assert.deepEqual(targets("ent-spy"), ["seven-pilgrims-hull"]);
});

test("all five Hyperion sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
