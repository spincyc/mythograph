const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");

const stories = ["babel", "black-company", "expanse", "rifters", "blood-meridian", "malazan-chain"];
const { worlds } = compile({ ids: stories.map(name => name + "-flow") });
const draw = (world, dynamicView) =>
  diagram.buildScene(world.styles.parchment, world.geography, null, world, { dynamicView });

test("flow labels fit the printed cards and clear other labels", () => {
  assert.equal(worlds.length, stories.length);
  const issues = worlds.flatMap(review).filter(f => /^Type |^Small type$/.test(f.kind));
  assert.deepEqual(issues, []);
});

test("wrapping preserves each rail title, citation and both sides of every comparison", () => {
  for (const world of worlds) {
    const { cmds, hits } = draw(world);
    const spec = world.geography.spec;
    const labels = cmds.filter(c => c.op === "text");
    const words = labels.map(t => t.text).join(" ");
    const inside = (t, box) => t.x >= box.x && t.x <= box.x + box.w && t.y >= box.y && t.y <= box.y + box.h;
    for (const art of spec.artifacts || []) assert.ok(words.includes(art.label.toUpperCase()), art.label);
    for (const stage of spec.stages.filter(st => st.chapter)) {
      const hit = hits.find(h => h.id === "stage_" + stage.id);
      assert.ok(labels.some(t => t.text === stage.chapter && inside(t, hit)), stage.id);
    }
    for (const pair of spec.mirror.pairs) {
      const hit = hits.find(h => h.id === pair.id);
      const body = labels.filter(t => t.layer === "annotations" && inside(t, hit));
      const text = [pair.upperLines ?? pair.upperText, pair.lowerLines ?? pair.lowerText].flat().filter(Boolean);
      assert.equal(body.map(t => t.text).join(" "), text.join(" "), pair.id);
    }
  }
});

test("scrubbing keeps labels on both sides of the progress clip in their static positions", () => {
  for (const world of worlds) {
    const { stages, counterThreads = [], upperCallouts = [], secondaryRibbon } = world.geography.spec;
    const names = new Set([
      ...counterThreads.flatMap(t => [...(t.notes || []).map(n => n.text), t.finale?.quote]),
      ...upperCallouts.map(c => c.title),
      secondaryRibbon?.banner?.text,
    ].filter(Boolean));
    const printed = draw(world).cmds.filter(c => c.op === "text" && names.has(c.text));
    const scrubbed = draw(world, { step: Math.floor(stages.length / 2) });
    assert.equal(printed.length, names.size, world.id);
    for (const label of printed) {
      const copies = scrubbed.cmds.filter(c => c.op === "text" && c.text === label.text);
      assert.ok(copies.length && copies.every(c => c.x === label.x && c.y === label.y), label.text);
    }
  }
});
