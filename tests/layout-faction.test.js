const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review, marks } = require("../tools/review");

const ids = ["asoiaf", "first-law", "elderlings", "empire-of-salt", "sun-eater", "dune", "monte-cristo", "inherent-vice"]
  .map(name => name + "-board");
const { worlds } = compile({ ids });

test("faction boards keep the full captions, edge labels and selectable evidence", () => {
  assert.equal(worlds.length, ids.length);
  for (const world of worlds) {
    const geo = world.geography, { hub, edges } = geo.spec;
    assert.deepEqual(review(world).filter(f => /^(Type |Small type|Cards over|Line through)/.test(f.kind)), [], world.id);
    for (const style of Object.values(world.styles)) {
      const geom = diagram.prepare(geo);
      const scene = diagram.buildScene(style, geo, geom, world);
      const words = scene.cmds.filter(c => c.op === "text").map(c => c.text);
      assert.ok(words.join(" ").includes([hub.sublabel, hub.kindLabel].join(" ")), world.id);
      for (const e of edges) {
        if (e.label && !e.suppressLabel) assert.ok(words.includes(e.label), e.id);
        const from = geom.hitById.get(e.from);
        assert.ok(from.relatedIds.includes(e.to), e.id);
        assert.deepEqual(from.meta.clickPatch, { focusId: e.from });
      }
    }
  }
});

test("selecting a card leaves a clear route past other actors, the seal and its facets", () => {
  for (const focusId of ["old_king", "aldia", "lothria", "cersei"]) {
    const world = worlds.find(w => w.geography.spec.zones.some(z => z.nodes.some(n => n.id === focusId)));
    const geo = world.geography;
    const scene = diagram.buildScene(world.styles.parchment, geo, null, world, { dynamicView: { focusId } });
    assert.equal(scene.meta.readout.focusId, focusId);
    // Each outer edge has a paper casing followed by its coloured stroke.
    const paths = scene.cmds.filter((c, i) => c.layer === "links" && c.op === "path" &&
      c.d.includes(" L") && c.d === scene.cmds[i + 1]?.d);
    assert.equal(paths.length, geo.spec.edges.length);
    for (const path of paths) {
      const [line] = marks(`<path d="${path.d}"/>`)[0].lines;
      for (let i = 1; i < line.length; i++) {
        const [x, y] = line[i - 1], dx = line[i][0] - x, dy = line[i][1] - y;
        const steps = Math.ceil(Math.hypot(dx, dy) / 5);
        for (let j = 0; j < steps; j++) {
          const px = x + dx * j / steps, py = y + dy * j / steps;
          const covered = scene.hits.find(b => b.shape === "circle" ? Math.hypot(px - b.cx, py - b.cy) < b.r :
            px > b.x + 1 && px < b.x + b.w - 1 && py > b.y + 1 && py < b.y + b.h - 1);
          assert.ok(!covered, `${focusId} · ${covered?.id} · ${path.d}`);
        }
      }
    }
  }
});
