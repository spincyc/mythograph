const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["inherent-vice", "inherent-vice-board", "inherent-vice-timeline"];
const { worlds } = compile({ ids });

test("selecting the Golden Fang connects five leads while ownership stays open", () => {
  const board = worlds.find(w => w.id === "inherent-vice-board");
  const dynamicView = { focusId: "golden-fang" };
  const geom = diagram.prepare(board.geography, dynamicView);
  const scene = diagram.buildScene(board.styles.parchment, board.geography, geom, board, { dynamicView });
  const fang = geom.hitById.get(scene.meta.readout.focusId);
  assert.equal(fang.id, "golden-fang");
  assert.equal(fang.relatedIds.length, 5);
  assert.ok(fang.relatedIds.every(id => scene.meta.readout.activeIds.includes(id)));
  assert.match(fang.note, /without proving.*single organization/);
  assert.match(geom.hitById.get("facet_iv").note, /Doc sees Coy.*suggests a link/);
});

test("the Inherent Vice map, board and timeline clear required and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
