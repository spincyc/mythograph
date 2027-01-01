const assert = require("node:assert/strict");

module.exports = function checkPlateDepth(w, { plate: plan, tier }) {
  const { plate, world } = require("../atlas/cartography");
  const g = w.geography;
  assert.deepEqual(g.sets, plan.sets, w.id);
  assert.ok(g.overlays.every(l => l.defaultOn === false));
  assert.deepEqual(g.overlays.map(o => o.id).sort(), plan.layers.map(o => o.id).sort());
  const ink = (zoomRatio, activeOverlays) => {
    const p = plate({ ...w, assets: { grain: "", font: "" } }, "ink", { zoomRatio, activeOverlays });
    return p.ground + p.labelsAt(world, 1, { zoomRatio });
  };
  assert.deepEqual(plan.depth.map(d => d.from), tier === "timeline" ? [1, 1.6, 2.8, 4.8] : [1, 2.4, 6]);
  const impressions = plan.depth.map(d => ink(d.from));
  assert.equal(new Set(impressions).size, plan.depth.length, w.id + " has an empty depth");
  const base = impressions[0];
  assert.ok(base === ink(1, []), w.id + " should open without a layer");
  for (const { id, layer_ids } of g.sets) {
    const together = ink(1, layer_ids);
    assert.ok(together !== base, id + " is blank");
    for (const layer of layer_ids) {
      assert.ok(ink(1, [layer]) !== base, layer + " is blank");
      assert.ok(ink(1, layer_ids.filter(l => l !== layer)) !== together, layer + " is lost in " + id);
    }
  }
};
