const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["sorcerers-house", "sorcerers-house-testimony", "sorcerers-house-timeline"];
const { worlds } = compile({ ids });

test("Letter 44 bears George’s name but leaves open whether Bax wrote it", () => {
  const w = worlds.find(world => world.id === "sorcerers-house-testimony");
  const dynamicView = w.geography.dynamic.presets.find(p => p.id === "trace-letter-44");
  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const letter = scene.hits.find(h => h.id === "letter-44");
  assert.ok(scene.meta.readout.title.endsWith(letter.title));
  assert.match(letter.subtitle, /Authorship disputed/);
  const claims = scene.hits.filter(h => h.meta?.kind === "attribution" && h.relatedIds.includes(letter.id));
  assert.equal(claims.find(h => h.id === "attr-printed-sig").badges[0], "ATTESTED");
  assert.equal(claims.find(h => h.id === "attr-bax-imposture").badges[0], "DISPUTED");
});

test("the house, letters and timeline clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
