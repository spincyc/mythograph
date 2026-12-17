const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["dark-winden", "dark-genealogy", "dark-timeline", "dark-mandala"];
const { worlds } = compile({ ids });

test("Charlotte and Elisabeth each give birth to the other in Winden", () => {
  const { unions } = worlds.find(w => w.id === "dark-genealogy").geography;
  const parentOf = (parent, child) => unions.some(u => u.partners.includes(parent) && u.children.includes(child));
  assert.ok(parentOf("charlotte", "elisabeth"));
  assert.ok(parentOf("elisabeth", "charlotte"));

  const world = worlds.find(w => w.id === "dark-mandala");
  const g = world.geography;
  const { hits } = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g), world);
  const chord = hits.find(hit => hit.id === "chord_ch-charlotte");
  assert.match(chord.note, /2041.*Elisabeth gives birth to Charlotte.*1971/);
  assert.match(hits.find(hit => hit.id === "node_n-1971-ch").note, /Adult Charlotte.*infant Charlotte/);
});

test("the four Dark sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
