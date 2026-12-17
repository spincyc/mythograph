const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["dying-earth", "dying-earth-timeline", "dying-earth-ledger"];
const { worlds } = compile({ ids });
const ledger = worlds.find(w => w.id === "dying-earth-ledger");
const g = ledger.geography;

test("Fianosther’s offer leaves Cugel owing Iucounu a violet Eye", () => {
  const scene = diagram.buildScene(ledger.styles.parchment, g, null, ledger);
  const offer = scene.hits.find(h => h.id === "e1-burglary-offer");
  const debt = scene.hits.find(h => h.id === "e2-firx-binding");
  assert.ok(offer.badges.includes("No transfer"));
  assert.ok(debt.relatedIds.includes(offer.id));
  assert.match(debt.note, /matching violet Eye.*binds Firx/);
});

test("the Spatterlight selection ends with Cugel in possession of the manse", () => {
  const dynamicView = g.dynamic.presets.find(p => p.id === "spatterlight-chain-to-manse");
  const scene = diagram.buildScene(ledger.styles.parchment, g, null, ledger, { dynamicView });
  const manse = scene.hits.find(h => h.id === dynamicView.focusId);
  assert.ok(manse.relatedIds.includes("e8-spatterlight"));
  assert.deepEqual(manse.meta.clickPatch, { step: dynamicView.step });
  assert.equal(scene.meta.readout.title, manse.title);
  assert.match(scene.meta.readout.subtitle, /Iucounu → Cugel the Clever · 1 manse/);
});

test("the Dying Earth map, timeline and ledger pass visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
