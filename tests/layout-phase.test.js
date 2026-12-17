const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review, marks } = require("../tools/review");
const { typeWidth } = require("../tools/type");

const ids = ["covenant-phase", "coldfire-phase", "foundation-phase", "three-body-phase",
  "firefall-phase", "gravitys-rainbow-phase"];
const { worlds } = compile({ ids });
const draw = (w, style, dynamicView) =>
  diagram.buildScene(w.styles[style], w.geography, null, w, { dynamicView });
const labels = (scene, box) => scene.cmds.filter(c => c.op === "text" && c.x > box.x &&
  c.x < box.x + box.w && c.y > box.y && c.y < box.y + box.h);

// The general review exempts boxes near either endpoint. On these plots even
// a leader that ends beside a card must stay outside its painted interior.
function linkSamples(scene) {
  const points = [];
  for (const c of scene.cmds.filter(c => c.layer === "links" && c.stroke)) {
    const paths = c.op === "line" ? [[[c.x1, c.y1], [c.x2, c.y2]]] :
      c.op === "path" ? marks(`<path d="${c.d}"/>`)[0].lines : [];
    for (const path of paths) {
      for (let i = 1; i < path.length; i++) {
        const [x, y] = path[i - 1], [u, v] = path[i];
        const n = Math.ceil(Math.hypot(u - x, v - y));
        for (let j = 1; j <= n; j++) points.push([x + (u - x) * j / n, y + (v - y) * j / n]);
      }
    }
  }
  return points;
}

test("phase plots keep labels, transition lines and cards clear across all six works", () => {
  for (const w of worlds) {
    assert.deepEqual(review(w).filter(f => /^(Type |Cards over|Line through|Small type)/.test(f.kind)), [], w.id);
    const scene = draw(w, "parchment");
    const plot = scene.meta.geometry.plotBounds;
    const cards = scene.hits.filter(h => h.shape === "rect" && h.x < plot.x1 && h.y < plot.y1);
    const points = scene.hits.filter(h => h.shape === "circle");
    const links = linkSamples(scene);
    for (const card of cards) {
      assert.ok(!links.some(([x, y]) => x > card.x + 1 && x < card.x + card.w - 1 &&
        y > card.y + 1 && y < card.y + card.h - 1), card.id + " intersects a line");
      assert.ok(card.x > plot.x && card.y > plot.y && card.x + card.w < plot.x1 &&
        card.y + card.h < plot.y1, card.id);
      for (const p of points) {
        assert.ok(p.cx + p.r < card.x || p.cy + p.r < card.y || p.cx - p.r > card.x + card.w ||
          p.cy - p.r > card.y + card.h, card.id + " covers " + p.id);
      }
      for (const line of labels(scene, card)) {
        const width = typeWidth(line.text, line.size, line.italic, line.ls);
        const x = line.anchor === "middle" ? line.x - width / 2 : line.x;
        assert.ok(x > card.x && x + width < card.x + card.w, line.text);
      }
    }
    for (const section of w.geography.spec.sidebar.sections) {
      for (const row of section.rows || section.items || []) {
        if (!row.text) continue;
        const box = scene.hits.find(h => h.id === row.id);
        assert.ok(labels(scene, box).map(t => t.text).join(" ").includes(row.text), row.id);
      }
    }
  }
});

test("phase cards preserve observations, evidence and click targets as lenses change", () => {
  for (const w of worlds) {
    const base = draw(w, "parchment");
    const hidden = draw(w, "ink", { mode: "no-frontiers" });
    assert.equal(hidden.meta.readout.showFrontiers, false);
    const focused = draw(w, "relief", { focusId: w.geography.spec.entities[0].id });
    for (const e of w.geography.spec.entities) {
      const cardId = e.id + "_card";
      const card = base.hits.find(h => h.id === cardId);
      const text = labels(base, card).map(t => t.text);
      assert.ok(text.includes(e.name), e.id);
      if (e.shortRole) assert.ok(text.includes(e.shortRole), e.id);
      if (e.fate) assert.ok(text.includes(e.fate.toUpperCase()), e.id);
      for (const scene of [base, hidden, focused]) {
        const point = scene.hits.find(h => h.id === e.id);
        const panel = scene.hits.find(h => h.id === cardId);
        const plot = scene.meta.geometry.plotBounds;
        assert.ok(Math.abs(point.cx - (plot.x + plot.w * e.x / 100)) < 0.01, e.id);
        assert.ok(Math.abs(point.cy - (plot.y1 - plot.h * e.y / 100)) < 0.01, e.id);
        assert.equal(panel.note, e.note || "", e.id);
        assert.deepEqual(panel.meta.clickPatch, { focusId: e.id });
        assert.deepEqual(point.meta.clickPatch, panel.meta.clickPatch);
        for (const key of ["x", "y", "w", "h"]) assert.equal(panel[key], card[key], e.id);
      }
    }
  }
});

test("the live readout has its own space in the phase title bar", () => {
  for (const w of worlds) {
    for (const preset of w.geography.dynamic.presets) {
      const scene = draw(w, "parchment", preset);
      const box = scene.cmds.find(c => c.layer === "hud" && c.op === "rect" && c.y < scene.meta.geometry.py0);
      const [title] = labels(scene, box);
      assert.equal(title.text, scene.meta.readout.title.toUpperCase(), preset.id);
      assert.ok(title.x + typeWidth(title.text, title.size, title.italic, title.ls) < box.x + box.w, title.text);
      const header = scene.cmds.filter(c => c.op === "text" && c.layer === "titles" &&
        c.x < scene.meta.geometry.px1 && c.y > box.y && c.y < box.y + box.h);
      for (const t of header) {
        const end = t.x + (t.anchor === "end" ? 0 : typeWidth(t.text, t.size, t.italic, t.ls));
        assert.ok(end < box.x, t.text);
      }
    }
  }
});
