const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { crosses, pierces } = require("../tools/kit/tree");
const { prepare } = require("../atlas/render/genealogy");
const { loadReader, checkRoute } = require("./reader-route");

const id = "second-apocalypse-genealogy";
const [world] = compile({ ids: [id] }).worlds;

test("the two Moënghuses have separate addresses in their own family panels", () => {
  const reader = loadReader();
  for (const [person, panel] of [
    ["moenghus-elder", "dunyain-eugenics-panel"],
    ["moenghus-younger", "imperial-household-panel"],
  ]) {
    checkRoute(reader, world, `#${id}?node=${person}`, person);
    checkRoute(reader, world, `#${id}?preset=${panel}`, panel);
    assert.ok(prepare(world.geography, reader.dynamicView).nodeById.has(person), person);
  }
});

test("the genealogy and both family panels have no crossings or lines through cards", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read", "Line through a card", "Crossing lines"];
  assert.deepEqual(review(world).filter(f => f.level === "must" || severe.includes(f.kind)), []);

  // Review allows occasional crossings. Check each segment of the rendered paths too.
  for (const view of [{}, ...world.geography.dynamic.presets.filter(p => p.mode === "panel")]) {
    const { nodes, edges, unions } = prepare(world.geography, view);
    const lines = [...edges, ...unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
    const segments = lines.flatMap(line => line.pts.slice(1).map((end, i) => ({
      name: line.from ? line.from + " to " + line.to : "imperial marriage",
      points: [line.pts[i], end],
    })));
    for (const [i, a] of segments.entries()) {
      for (const b of segments.slice(i + 1)) {
        if (a.name !== b.name) assert.ok(!crosses(a.points, b.points), `${a.name} crosses ${b.name}`);
      }
      for (const { id, _rect: { x, y, w, h } } of nodes) {
        assert.ok(!pierces(a.points, [x, y, w, h], 0), `${a.name} passes through ${id}`);
      }
    }
  }
});
