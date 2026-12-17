const test = require("node:test");
const assert = require("node:assert/strict");
const { plate } = require("../atlas/cartography");
const { compile } = require("../tools/data");
const { marks, review } = require("../tools/review");
const { blocking } = require("../tools/tasks");

const ids = ["gormenghast", "gormenghast-genealogy", "gormenghast-matrix", "gormenghast-outer", "gormenghast-timeline"];
const { worlds } = compile({ ids });
function draw(id) {
  const world = worlds.find(w => w.id === id);
  return plate({ ...world, assets: { font: "", grain: "" } }, "parchment");
}

test("the Countess interrupts the christening for a walk and the library gathering for a warbler", () => {
  const { geom, ground, labels } = draw("gormenghast-matrix");
  const authority = column => geom.hitById.get("cell_integrity_" + column);
  assert.match(authority("chr02").note, /Countess.*lawn walk before solar cue/);
  assert.match(authority("lib03").note, /Countess.*calls Flay/);
  assert.match(authority("lib03").title, /Warbler/);
  const drawn = marks(ground + labels);
  const tags = { chr01: "B1", chr02: "C1", chr03: "B2", lib01: "A2", lib03: "C2" };
  for (const [column, code] of Object.entries(tags)) {
    const cell = authority(column);
    assert.ok(cell.badges.includes(code));
    const [x, y, right, bottom] = drawn.find(m => m.text === code).box;
    assert.ok(x >= cell.x && y >= cell.y && right <= cell.x + cell.w && bottom <= cell.y + cell.h, code);
  }
});

test("Titus is already the seventy-seventh Earl before the second book opens at age seven", () => {
  const { eventById } = draw("gormenghast-timeline").geom;
  const earling = eventById.get("gh-earling");
  const opening = eventById.get("gh-seven");
  assert.match(earling.note, /seventy-seventh Earl/);
  assert.match(opening.axisLabel, /Age 7\b/);
  assert.ok(earling.at[0] < opening.at[0]);
});

test("all five Gormenghast sheets clear mandatory and severe visual checks", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
