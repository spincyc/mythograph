const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const diagram = require("../atlas/render/diagram");
const { normalizeSpec } = require("../atlas/render/diagram-09-itinerary");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");

const ids = ["between-two-fires", "odyssey", "aeneid", "border-trilogy", "mason-dixon", "cryptonomicon"].map(id => id + "-itinerary");
const { worlds } = compile({ ids });

test("each clock and its route fit without losing a stop, label or selection", () => {
  const canvas = { finalize() { return this; } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../atlas/canvas/hit"), "utf8"), { _AtlasCanvasInternals: canvas });
  assert.equal(worlds.length, ids.length);
  for (const world of worlds) {
    assert.deepEqual(review(world).filter(f => /^(Type |Small type|Cards over|Line through)/.test(f.kind)), [], world.id);
    const g = world.geography;
    const { panels, samples } = normalizeSpec(g.spec);
    for (const style of Object.values(world.styles)) {
      const geom = diagram.prepare(g);
      const scene = diagram.buildScene(style, g, geom, world);
      const lines = scene.cmds.filter(c => c.op === "text").map(c => c.text);
      const footer = lines.slice(lines.indexOf("LOCAL CLOCK ORIGINS & SCALE BREAKS") + 1, lines.indexOf("SOURCE ANCHORS & INVARIANTS"));
      for (const [i, panel] of panels.entries()) {
        assert.ok(lines.includes(panel.clock.toUpperCase()), panel.clock);
        assert.ok(footer.includes(`P${i + 1} · ${panel.clock}`), panel.clock);
        const route = [...new Set(panel.samples.map(s => s.place))].join(" → ");
        assert.ok(footer.join(" ").includes(route), route);
      }
      for (const [step, sample] of samples.entries()) {
        if (sample.label) assert.ok(lines.includes(sample.label), sample.label);
        const hit = geom.hitById.get(sample.id);
        assert.deepEqual(hit.meta.clickPatch, { step });
        assert.ok(hit.note.includes(sample.locator), sample.id);
        assert.equal(canvas.hitTest(world, ...hit.at, 1, { geom }).item.id, sample.id);
      }
    }
  }
});

test("ordinal steps and reported spans stay out of measured stay bars and totals", () => {
  const world = worlds[0];
  const samples = [
    { id: "order", place: "Crete", position: 1.6, end: 2.8, kind: "dwell", unit: "step" },
    { id: "report", place: "Scheria", position: 0, end: 20, kind: "report", unit: "day" },
    { id: "stay", place: "Scheria", position: 20, end: 22, kind: "dwell", unit: "day" },
    { id: "invitation", place: "Scheria", position: 22, end: 29, kind: "requested-dwell", unit: "day" },
  ];
  const g = { chart: "diagram", archetype: "itinerary", spec: { samples } };
  const geom = diagram.prepare(g);
  const scene = diagram.buildScene(world.styles.parchment, g, geom, world);
  assert.deepEqual(samples.map(s => geom.hitById.get(s.id).shape), ["circle", "circle", "rect", "rect"]);
  const text = scene.cmds.filter(c => c.op === "text").map(c => c.text);
  assert.ok(text.includes("2 days"));
  assert.ok(!text.some(t => t.includes("1.2 steps") || t === "9 days" || t === "29 days"));
});
