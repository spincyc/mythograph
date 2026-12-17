const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../engine/spec");
const diagram = require("../atlas/render/diagram");
const { review } = require("../tools/review");

const ids = ["between-two-fires", "between-two-fires-timeline", "between-two-fires-itinerary"];
const { worlds } = compile({ ids });

test("the travellers find shelter at Jehan’s house, while the castle vanishes at dawn", () => {
  const world = worlds.find(w => w.id === "between-two-fires-itinerary");
  const g = world.geography;
  const { hits } = diagram.buildScene(world.styles.parchment, g, diagram.prepare(g), world);
  const hit = id => hits.find(item => item.id === id);
  const castle = hit("btf-castle-mirage");
  assert.equal(castle.shape, "circle");
  assert.match(castle.note, /empty field/);
  const house = hit("btf-paris-stay");
  assert.equal(house.shape, "rect");
  assert.match(house.title, /Jehan/);
  const flight = g.dynamic.presets.find(p => p.id === "paris-statues-crisis");
  assert.equal(g.dynamic.scrubber.stops[flight.step].id, flight.focusId);
  assert.match(hit(flight.focusId).note, /Ch\. 12.*stone Virgin/);
});

test("the barn reunion follows Hell without dating Delphine’s return from Avignon", () => {
  const { samples } = worlds.find(w => w.id === "between-two-fires-itinerary").geography.spec;
  const [feast, hell, barn] = samples.slice(-3);
  assert.notEqual(feast.panelId, hell.panelId);
  assert.deepEqual([hell, barn].map(s => [s.id, s.unit, s.position]), [
    ["btf-hell-report", "step", 1], ["btf-normandy-return", "step", 2]
  ]);
  assert.match(barn.note, /Thomas knows Delphine’s name.*without memory/);
});

test("the Between Two Fires map, timeline and itinerary clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
