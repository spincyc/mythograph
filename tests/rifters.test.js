const test = require("node:test");
const assert = require("node:assert/strict");
const diagram = require("../atlas/render/diagram");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["rifters", "rifters-abyss", "rifters-flow", "rifters-timeline"];
const { worlds } = compile({ ids });

test("the Oregon breach links Beebe’s destruction to βehemoth reaching shore", () => {
  const world = worlds.find(w => w.id === "rifters-flow");
  const g = world.geography;
  const geom = diagram.prepare(g);
  const scene = diagram.buildScene(world.styles.parchment, g, geom, world);
  const shore = geom.hitById.get("stage_oregon-beachhead");
  assert.equal(g.dynamic.scrubber.stops[shore.meta.step].id, "oregon-beachhead");
  assert.match(shore.note, /Desjardins confirms βehemoth on the Oregon coast/);
  assert.deepEqual(geom.hitById.get("rf-2").relatedIds, ["stage_choice-1211", shore.id]);
  assert.ok(scene.cmds.some(c => c.op === "text" &&
    /Desjardins.*five years.*ascent.*Clarke counts five years on the Mid-Atlantic Ridge/.test(c.text)));
});

test("all four Rifters sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
