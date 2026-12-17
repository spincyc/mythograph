const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["odyssey", "odyssey-genealogy", "odyssey-timeline", "odyssey-matrix", "odyssey-itinerary"];
const { worlds } = compile({ ids });

test("the household recognises Odysseus by different signs", () => {
  const world = worlds.find(w => w.id === "odyssey-matrix");
  const geo = world.geography;
  const { hits } = diagram.buildScene(world.styles.parchment, geo, diagram.prepare(geo), world);
  const note = id => hits.find(h => h.id === id).note;
  assert.match(note("col_god"), /Athena.*no scar/);
  assert.match(note("col_scar"), /Eurycleia feels the scar/);
  assert.match(note("col_bed"), /built the room around a living rooted olive tree/);
  assert.match(note("cell_initiative_accept"), /Penelope runs to embrace him/);
  assert.match(note("col_orchard"), /shows the Parnassus boar scar.*orchard/);
});

test("all five Odyssey sheets pass the required and severe review checks", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
