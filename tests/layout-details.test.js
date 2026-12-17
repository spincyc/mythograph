const assert = require("node:assert/strict");
const { test } = require("node:test");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

test("the key leaves ritual tags clear, echo labels stay visible and compact lettering fits", () => {
  const ids = ["gormenghast-matrix", "ulysses-score", "dark-mandala", "elric-cosmology", "journey-to-the-west-hierarchy"];
  for (const world of compile({ ids }).worlds) {
    assert.deepEqual(review(world).filter(f => /^(Type |Small type)/.test(f.kind)), [], world.id);
  }
});

test("selecting a cosmology cell reads its own account or the context of its row", () => {
  const ids = ["elric", "wheel-of-time", "wizard-knight", "divine-comedy"].map(id => id + "-cosmology");
  for (const world of compile({ ids }).worlds) {
    const geo = world.geography;
    const { hits } = diagram.buildScene(world.styles.parchment, geo, diagram.prepare(geo), world);
    const cells = hits.filter(h => h.meta?.kind === "matrix-row" && geo.spec.matrix.rows.some(r => h.id.startsWith(r.id + "_")));
    assert.ok(cells.length, world.id);
    for (const h of cells) {
      const row = geo.spec.matrix.rows.find(r => h.id.startsWith(r.id + "_"));
      assert.equal(h.note, row.cells[h.id.slice(row.id.length + 1)].note || row.note, h.id);
    }
  }
});
