const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["empire-of-salt", "empire-of-salt-darien", "empire-of-salt-timeline", "empire-of-salt-board"];
const { worlds } = compile({ ids });

test("Gabriel forces the Twelve Families to combine their relics in Darien’s defence", () => {
  const [id, query] = "#empire-of-salt-board?item=salt_artefacts".slice(1).split("?");
  const world = worlds.find(w => w.id === id);
  const focusId = new URLSearchParams(query).get("item");
  const scene = diagram.buildScene(world.styles.parchment, world.geography, null, world, { dynamicView: { focusId } });
  assert.equal(scene.meta.readout.focusId, focusId);
  assert.deepEqual(scene.meta.readout.activeIds.sort(), ["facet_iv", "gabriel", "salt_artefacts"]);
  assert.match(scene.hits.find(h => h.id === "facet_iv").note, /Twelve Families to combine their artefacts/);

  const boys = scene.hits.find(h => h.id === "boys_rumor");
  assert.deepEqual(boys.relatedIds, ["tellius"]);
  assert.match(boys.note, /If .*soldier at least forty years ago/);
  assert.equal(world.geography.spec.edges.find(e => e.from === boys.id).kind, "hypothesis");
});

test("all four Empire of Salt sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
