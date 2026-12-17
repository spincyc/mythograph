const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["iliad", "iliad-genealogy", "iliad-timeline", "iliad-ledger"];
const { worlds } = compile({ ids });

test("Agamemnon refuses the ransom and takes Briseis before Chryseis reaches her father", () => {
  const world = worlds.find(w => w.id === "iliad-ledger");
  const g = world.geography;
  const draw = dynamicView => diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
  const { hits } = draw();
  const [offer, seizure, homecoming] = ["e1-chryses-offer", "e3-briseis-seized", "e2-chryseis-return"]
    .map(id => hits.find(h => h.id === id));
  assert.ok(offer.x < seizure.x && seizure.x < homecoming.x);
  assert.ok(offer.badges.includes("No transfer"));
  assert.match(homecoming.subtitle, /Agamemnon → Chryses.*unransomed/);
  const { readout } = draw(seizure.meta.clickPatch).meta;
  assert.match(readout.title, /SEIZED.*Briseis/);
  assert.match(readout.subtitle, /Achilles → Agamemnon/);
});

test("the four Iliad sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
