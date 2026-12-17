const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const map = require("../atlas/cartography");
const diagram = require("../atlas/render/diagram");

const { worlds } = compile({ ids: ["asoiaf", "asoiaf-board", "asoiaf-genealogy", "asoiaf-timeline"] });
const sheet = id => worlds.find(w => w.id === id);

test("Tywin’s letter names Tyrion as deputy but leaves royal consent in dispute", () => {
  const [id, query] = "#asoiaf-board?item=tywins-letter".slice(1).split("?");
  const board = sheet(id);
  const dynamicView = Object.fromEntries(new URLSearchParams(query));
  const scene = diagram.prepare(board.geography, dynamicView);
  diagram.buildScene(board.styles.parchment, board.geography, scene, board, { dynamicView });
  const letter = scene.hitById.get(dynamicView.item);
  assert.match(letter.note, /Joffrey.*appointment of Tywin.*delegation to Tyrion/);
  assert.match(letter.note, /royal consent remains open/);
});

test("the Riverlands keep the main castles visible and reveal smaller stops on zoom", () => {
  const plate = map.plate({ ...sheet("asoiaf"), assets: {} }, "parchment");
  const labels = zoomRatio => new Set(plate.labelsLayout(map.world, zoomRatio, { zoomRatio })
    .settlements.filter(s => s.label).map(s => s.name));
  const home = labels(1), detail = labels(1.8);
  for (const name of ["Riverrun", "Harrenhal"]) assert.ok(home.has(name), name);
  for (const name of ["Seagard", "Stoney Sept"]) {
    assert.ok(!home.has(name) && detail.has(name), name);
  }
});

test("all four Ice and Fire views clear the visual review", () => {
  const severe = new Set(["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"]);
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.has(f.kind)), []);
});
