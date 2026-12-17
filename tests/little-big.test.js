const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const { crosses, pierces } = require("../tools/kit/tree");
const diagram = require("../atlas/render/diagram");
const genealogy = require("../atlas/render/genealogy");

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

test("the six generations at Edgewood have no crossing lines or lines through cards", () => {
  const family = worlds.find(w => w.id === "little-big-genealogy");
  const { nodes, unions, edges } = genealogy.prepare(family.geography);
  const lines = [...edges, ...unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = lines.flatMap(({ pts }) => pts.slice(1).map((p, i) => [pts[i], p]));
  for (const [i, segment] of segments.entries()) {
    assert.deepEqual(segments.slice(i + 1).filter(other => crosses(segment, other)), [], JSON.stringify(segment));
    for (const { name, _rect: { x, y, w, h } } of nodes) {
      assert.ok(!pierces(segment, [x, y, w, h], 0), name);
    }
  }
});

test("all four Little, Big sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
