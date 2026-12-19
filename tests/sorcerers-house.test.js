const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["sorcerers-house", "sorcerers-house-genealogy", "sorcerers-house-letters"];
const { worlds } = compile({ ids });

test("Letter 44 bears George’s name but leaves open whether Bax wrote it", () => {
  const w = worlds.find(world => world.id === "sorcerers-house-letters");
  const dynamicView = w.geography.dynamic.presets.find(p => p.id === "trace-letter-44");
  assert.ok(dynamicView, "the board offers the trace-letter-44 preset");
  const scene = diagram.buildScene(w.styles.parchment, w.geography, null, w, { dynamicView });
  const letter = scene.hits.find(h => h.id === "l44");
  assert.ok(scene.meta.readout.title.endsWith(letter.title));
  assert.match(letter.title, /Signed George/);
  assert.match(letter.note, /authorship is disputed/);
  // The signature stays as printed: the dispute never overwrites the book.
  const asPrinted = scene.hits.find(h => h.id === "as-printed");
  assert.match(asPrinted.subtitle, /prints it as George/);
  // The open question reaches the letter from the night of the siege.
  const question = scene.hits.find(h => h.id === "who-signs");
  assert.ok(question.relatedIds.includes(letter.id));
  assert.match(question.note, /wrote Letter 44 in George/);
  // The reread's answer lives as a hypothesis, off by default.
  const [hypothesis] = w.geography.hypotheses;
  assert.equal(hypothesis.id, "bax-wrote-44");
  assert.equal(hypothesis.default, false);
});

test("the house, letters and tree clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
