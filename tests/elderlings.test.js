const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["elderlings", "elderlings-board", "elderlings-genealogy", "elderlings-timeline"];
const { worlds } = compile({ ids });

test("Dutiful inherits Verity’s crown and shares Fitz’s blood through the Skill", () => {
  const tree = worlds.find(w => w.id === "elderlings-genealogy").geography;
  const royal = tree.unions.find(u => u.children?.includes("dutiful"));
  assert.deepEqual(royal.partners, ["verity", "kettricken"]);
  assert.ok(tree.edges.some(e => e.from === "fitz" && e.to === "dutiful" && e.kind === "secret-parent"));

  const board = worlds.find(w => w.id === "elderlings-board");
  const dynamicView = { item: "dutiful" };
  const geom = diagram.prepare(board.geography, dynamicView);
  diagram.buildScene(board.styles.parchment, board.geography, geom, board, { dynamicView });
  const heir = geom.hitById.get(dynamicView.item);
  assert.equal(heir.meta.clickPatch.focusId, "dutiful");
  assert.match(heir.note, /Verity.*Kettricken.*Fitz.*Skill/);
});

test("all four Elderlings sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const blocking = [
    "Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read",
    "Line through a card", "Crossing lines",
  ];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || blocking.includes(f.kind)), []);
});
