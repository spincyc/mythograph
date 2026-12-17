const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const diagram = require("../atlas/render/diagram");

const ids = ["little-big", "little-big-genealogy", "little-big-mandala", "little-big-timeline"];
const { worlds } = compile({ ids });

test("Edgewood grows larger inward from the City to the Fairies’ Parliament", () => {
  const wheel = worlds.find(w => w.id === "little-big-mandala");
  const scene = diagram.buildScene(wheel.styles.parchment, wheel.geography, null, wheel, {});
  const hit = id => scene.hits.find(h => h.id === id);
  const center = hit("center_core");
  const radius = id => Math.hypot(hit(id).cx - center.cx, hit(id).cy - center.cy);
  const [city, house, deepWood] = ["seg_ow-1", "seg_eh-1", "seg_dw-1"].map(radius);
  assert.ok(city > house && house > deepWood);
  assert.match(center.subtitle, /Bigger Inside/i);
  assert.match(center.note, /Deep Wood.*Parliament/);
});

test("all four Little, Big sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
