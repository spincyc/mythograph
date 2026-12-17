const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["green-bone", "green-bone-genealogy", "green-bone-janloon", "green-bone-ledger", "green-bone-timeline"];
const { worlds } = compile({ ids });

test("Lan’s burial jade passes to the grave robbers by theft", () => {
  const ledger = worlds.find(w => w.id === "green-bone-ledger");
  const { geography, styles } = ledger;
  assert.match(geography.spec.title, /inherits.*jade/);
  const geom = diagram.prepare(geography);
  diagram.buildScene(styles.parchment, geography, geom, ledger);
  const robbery = geom.hitById.get("lan-grave-robbery");
  assert.match(robbery.title, /SEIZED.*Lan’s Burial Jade/);
  assert.match(robbery.subtitle, /No Peak Clan → Bero/);
  assert.match(robbery.locator, /Jade War · Chapter 1, Heaven Awaiting Cemetery/);
  const dynamicView = robbery.meta.clickPatch;
  const scene = diagram.buildScene(styles.parchment, geography, diagram.prepare(geography, dynamicView), ledger, { dynamicView });
  assert.match(scene.meta.readout.note, /Sixteen months.*Bero and Mudt rob his grave.*Widow’s Park/);
});

test("all five Green Bone sheets clear required and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
