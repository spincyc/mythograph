const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["vineland", "vineland-genealogy", "vineland-testimony", "vineland-timeline"];
const { worlds } = compile({ ids });
const world = worlds.find(w => w.id === "vineland-testimony");

test("Prairie reads the Kunoichi file and sees Ditzah’s edited film", () => {
  const dynamicView = world.geography.dynamic.presets.find(p => p.id === "trace-prairie-provenance");
  const scene = diagram.buildScene(world.styles.parchment, world.geography, null, world, { dynamicView });
  assert.match(scene.meta.readout.title, /Prairie Wheeler$/);
  const hit = id => scene.hits.find(h => h.id === id);
  assert.deepEqual(hit("vl-a5").relatedIds, ["kunoichi-file", "w:prairie"]);
  assert.ok(hit("vl-a5").badges.includes("READ"));
  assert.deepEqual(hit("vl-a6").relatedIds, ["ditzah-edit", "w:prairie"]);
  assert.equal(hit("vl-a6").badges[0], "Copy Fork");
});

test("Vond speaks directly to Prairie but his paternity remains disputed when the radio recalls him", () => {
  const dynamicView = { focusId: "rex84-radio" };
  const scene = diagram.buildScene(world.styles.ink, world.geography, null, world, { dynamicView });
  const hit = id => scene.hits.find(h => h.id === id);
  assert.ok(scene.meta.readout.title.endsWith(hit(dynamicView.focusId).title));
  assert.deepEqual(hit("vl-a8").badges, ["Direct", "REPORT", "Evidence: disputed"]);
  assert.ok(hit("vl-a9").badges.includes("Evidence: primary"));
  assert.match(hit("vl-a9").note, /radio.*recalls Vond/);
});

test("all four Vineland sheets pass mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
