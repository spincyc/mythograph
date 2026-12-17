const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../engine/spec");
const { typeWidth } = require("../tools/type");

const { worlds: [world] } = compile({ ids: ["moby-dick-concordance"] });
const geo = world.geography;
const draw = (dynamicView, g = geo) =>
  diagram.buildScene(world.styles.parchment, g, diagram.prepare(g, dynamicView), world, { dynamicView });
const width = t => typeWidth(t.text, t.size, t.italic, t.ls);
const inside = (c, box) => c.x > box.x && c.x < box.x + box.w && c.y > box.y && c.y < box.y + box.h;

test("motif notes wrap intact inside their rows even when reordered by density", () => {
  for (const mode of ["all", "density-sort"]) {
    const { cmds, hits } = draw({ mode });
    for (const motif of geo.spec.motifs.filter(m => !m.inflectedOf && m.note)) {
      const row = hits.find(h => h.id === motif.id);
      const lines = cmds.filter(c => c.op === "text" && c.italic && inside(c, row));
      assert.equal(lines.map(t => t.text).join(" "), motif.note);
      for (const line of lines) {
        assert.ok(line.size >= 7 && line.x + width(line) <= row.x + row.w, line.text);
      }
    }
  }
});

test("the rule totals and chapter readout fit beside the key while scrubbing", () => {
  for (const { id: mode } of geo.dynamic.modes) {
    for (const { value: step } of geo.dynamic.scrubber.stops) {
      const { cmds } = draw({ mode, step });
      const key = cmds.filter(c => c.op === "text" && c.layer === "legend");
      const keyEnd = Math.max(...key.map(t => t.x + width(t)));
      const hud = cmds.filter(c => c.layer === "hud");
      const boxes = hud.filter(c => c.op === "rect" && c.fill !== "none");
      const text = hud.filter(c => c.op === "text");
      assert.ok(text.some(t => t.text === geo.spec.rows[step].label));
      for (const t of text) {
        const box = boxes.find(b => inside(t, b));
        const left = t.x - (t.anchor === "middle" ? width(t) / 2 : 0);
        assert.ok(box && box.x >= keyEnd && left >= box.x && left + width(t) <= box.x + box.w, t.text);
      }
    }
  }
});

test("compact rows keep measured zeros visible and long notes available on selection", () => {
  const g = structuredClone(geo);
  for (let i = 0; i < 14; i++) g.spec.motifs.push({ id: "term-" + i });
  const { cmds, hits } = draw({}, g);
  const row = hits.find(h => h.id === "whale");
  assert.equal(row.note, g.spec.motifs.find(m => m.id === "whale").note);
  assert.ok(!cmds.some(c => c.op === "text" && inside(c, row) && c.text.endsWith("…")));
  const zero = hits.find(h => h.id === "cell:doubloon:ch-36");
  assert.ok(cmds.some(c => c.text === "0" && inside(c, zero)));
  const coin = hits.find(h => h.id === "cell:coin:ch-36");
  const count = cmds.find(c => c.text === "1" && inside(c, coin));
  const bar = cmds.find(c => c.op === "rect" && c.h < coin.h / 2 && inside(c, coin));
  assert.ok(count.y + 2 < bar.y, "bar clears the count");
});
