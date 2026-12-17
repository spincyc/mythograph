const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { blocking } = require("../tools/tasks");
const diagram = require("../atlas/render/diagram");

const ids = ["first-law", "first-law-board", "first-law-genealogy", "first-law-theaters", "first-law-timeline"];
const { worlds } = compile({ ids });
const sheet = id => worlds.find(w => w.id === id);

test("after Glokta borrows at Dagoska, Valint and Balk demand that he halt an inquiry", () => {
  const siege = sheet("first-law-timeline").geography.events.find(e => e.id === "fl-dagoska-siege");
  assert.match(siege.note, /Glokta.*one million marks.*Valint and Balk.*unspecified favors/);
  assert.match(siege.note, /Adua.*demands.*halt an inquiry/);
});

test("the Mauthis selection links the Crown’s loans to the banker Monza finds in Westport", () => {
  const board = sheet("first-law-board");
  const dynamicView = { focusId: "mauthis" };
  const scene = diagram.buildScene(board.styles.parchment, board.geography, null, board, { dynamicView });
  assert.equal(scene.meta.readout.focusId, dynamicView.focusId);
  assert.ok(scene.meta.readout.outbound.some(e => e.to === "jezal" && e.kind === "debt"));
  const banker = scene.hits.find(h => h.id === dynamicView.focusId);
  const stop = board.geography.stops.find(s => s.name === banker.title);
  const book = sheet("first-law-theaters").books.find(b => b.title === "Best Served Cold");
  const visit = book.routes.flatMap(r => r.visits || []).find(v => v.id === "monza/mauthis");
  assert.match(visit.locator, /Westport/);
  for (const entry of [banker, stop]) assert.match(entry.note, /Westport/);
});

test("all five First Law sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  assert.deepEqual(worlds.flatMap(review).filter(blocking), []);
});
