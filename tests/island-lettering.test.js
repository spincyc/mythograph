const assert = require("node:assert/strict");
const { test } = require("node:test");
const { strokes } = require("../tools/review/geometry");
const { build, visible, palette } = require("../atlas/render/engraving");
const { compile } = require("../tools/data");

const [world] = compile({ ids: ["treasure-island"], reliefTier: "none" }).worlds;
const { engraving, measuredRelief } = world.geography;
const foot = engraving.find(r => r.text === "Foot of the hill");

test("at rest the slope continues through the future site of Foot of the hill", () => {
  assert.ok(!visible(foot, 1));
  const marks = engraving.filter(r => r.role === "relief" && visible(r, 1)).flatMap(r => strokes(r.d));
  const under = marks.filter(line => line.some(([x, y]) =>
    Math.abs(x - foot.x) < 3.3 * foot.size && y > foot.y - 0.75 * foot.size && y < foot.y));
  assert.ok(under.length > 1, "the hillside still has a rectangular clearing");
});

test("both painters clear the actual letters of each inscription only while it is on the slope", () => {
  for (const edition of ["parchment", "ink"]) for (const zoomRatio of [1, 2.4, 6]) {
    const c = world.styles[edition];
    const { cmds } = build(c, engraving, { zoomRatio }, measuredRelief);
    for (const text of ["Ben Gunn’s Cave", foot.text]) {
      const labels = cmds.filter(cmd => cmd.op === "text" && cmd.text === text);
      assert.equal(labels.length, text === foot.text && zoomRatio === 1 ? 0 : 1);
      for (const label of labels) {
        assert.equal(label.halo, palette(c).land);
        assert.ok(label.haloW > 0 && label.haloW < label.size / 2);
      }
    }
    const hidden = build(c, engraving, { zoomRatio, display: { labels: false } }, measuredRelief);
    assert.ok(hidden.cmds.every(cmd => !cmd.halo));
  }
});

test("inland water names and the cave clear streams as well as hachures", () => {
  for (const c of Object.values(world.styles)) for (const [text, zoomRatio, n] of [
    ["Second river", 2.4, 1], ["Spring", 6, 2], ["Ben Gunn’s Cave", 1, 1],
  ]) {
    const labels = build(c, engraving, { zoomRatio }, measuredRelief).cmds
      .filter(cmd => cmd.op === "text" && cmd.text === text);
    assert.equal(labels.length, n);
    assert.ok(labels.every(cmd => cmd.halo === palette(c).land && cmd.haloW > 0), text);
  }
});
