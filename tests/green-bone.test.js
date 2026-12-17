const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { crosses, pierces } = require("../tools/kit/tree");
const diagram = require("../atlas/render/diagram");
const genealogy = require("../atlas/render/genealogy");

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

test("Anden and Niko have distinct paths to their birth and adoptive families", () => {
  const { geography } = worlds.find(w => w.id === "green-bone-genealogy");
  const { nodes, edges, unions } = genealogy.prepare(geography);
  const parents = child => unions.find(u => u.children.includes(child)).partners;
  const adoptedBy = child => edges.filter(e => e.to === child && e.kind === "adoptive").map(e => e.from);
  assert.deepEqual(parents("emery-anden"), ["aun-uremayada", "emery-father"]);
  assert.deepEqual(adoptedBy("emery-anden"), ["kaul-sen"]);
  assert.deepEqual(parents("kaul-niko"), ["kaul-lan", "haru-eyni"]);
  assert.deepEqual(adoptedBy("kaul-niko"), ["kaul-hilo", "kaul-wen"]);

  const lines = [...edges, ...unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = lines.flatMap(({ pts }) => pts.slice(1).map((p, i) => [pts[i], p]));
  for (const [i, segment] of segments.entries()) {
    assert.deepEqual(segments.slice(i + 1).filter(other => crosses(segment, other)), []);
    for (const { name, _rect: { x, y, w, h } } of nodes)
      assert.ok(!pierces(segment, [x, y, w, h], 0), name);
  }
});

test("all five Green Bone sheets clear required and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
