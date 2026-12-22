const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { normalizeSpec } = require("../atlas/render/diagram-11-testimony");
const { compile } = require("../tools/data");
const { marks } = require("../tools/review");

const ids = ["name-of-the-rose", "outer-dark", "vineland"].map(id => id + "-testimony");
const { worlds } = compile({ ids });

// Sample the reviewer's flattened curves at one-unit intervals. The small
// action labels are narrower than the reviewer's general card threshold.
function sample(path) {
  const points = [];
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1], [u, v] = path[i];
    const n = Math.ceil(Math.hypot(u - x, v - y));
    for (let j = 0; j < n; j++) points.push([x + (u - x) * j / n, y + (v - y) * j / n]);
  }
  return points;
}

test("transmission lines clear the cards and each edge selects the right step on its own curve", () => {
  assert.equal(worlds.length, ids.length);
  for (const w of worlds) {
    const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w);
    const cards = scene.hits.filter(h => ["action", "carrier", "witness"].includes(h.meta.kind));
    const links = scene.cmds.filter(c => c.layer === "links" && c.op === "path" && c.fill === "none");
    const paths = marks(links.map(c => `<path d="${c.d}"/>`).join("")).flatMap(m => m.lines);
    const curves = paths.map(path => ({ ends: [path[0], path.at(-1)], points: sample(path) }));
    for (const { points } of curves) {
      for (const card of cards) {
        const inside = ([x, y]) => x > card.x + 1 && x < card.x + card.w - 1 && y > card.y + 1 && y < card.y + card.h - 1;
        assert.ok(!points.some(inside), `${w.id} line through ${card.id}`);
      }
    }
    const { actions } = normalizeSpec(w.geography.spec);
    const edges = scene.hits.filter(h => h.meta.kind === "edge");
    assert.equal(edges.length, actions.length + actions.filter(a => a.recipientId).length);
    for (const edge of edges) {
      const [action, witness] = edge.relatedIds.map(id => cards.find(c => c.id === id));
      const near = (card, y) => ([x, v]) => x >= card.x && x <= card.x + card.w && Math.abs(v - y) < 3;
      assert.ok(curves.some(({ ends, points }) =>
        ends.some(near(action, action.y + action.h)) && ends.some(near(witness, witness.y)) &&
        points.some(([x, y]) => Math.hypot(x - edge.cx, y - edge.cy) <= edge.r)), edge.id);
      assert.equal(actions[edge.meta.clickPatch.step].id, action.id);
    }
  }
});

test("tracing a carrier and filtering firsthand access dim different steps without moving their hits", () => {
  const w = worlds.find(w => w.id === "name-of-the-rose-testimony");
  const draw = dynamicView => diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const base = draw(null);
  const edges = scene => scene.hits.filter(h => h.meta.kind === "edge");
  const active = (scene, id) => {
    const h = scene.hits.find(h => h.id === id);
    const card = scene.cmds.find(c => c.op === "rect" && c.x === h.x && c.y === h.y);
    return (card.opacity ?? 1) === 1;
  };
  for (const [view, cipherCopy, warningHeard] of [
    [{ focusId: "cipher" }, true, false],
    [{ mode: "firsthand-only" }, true, false],
    [{ focusId: "alinardo-warning" }, false, true],
    [{ focusId: "alinardo-warning", mode: "firsthand-only" }, false, false],
  ]) {
    const scene = draw(view);
    assert.equal(active(scene, "act-tablet"), cipherCopy);
    assert.equal(active(scene, "act-4"), warningHeard);
    assert.deepEqual(edges(scene), edges(base));
  }
});
