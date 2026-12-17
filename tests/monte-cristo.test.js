const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { segmentInfo } = require("../atlas/journeys");
const diagram = require("../atlas/render/diagram");

const ids = ["monte-cristo", "monte-cristo-timeline", "monte-cristo-genealogy", "monte-cristo-board"];
const { worlds } = compile({ ids });
const sheet = id => worlds.find(world => world.id === id);

test("Dantès returns to Monte Cristo by yacht before hosting Franz there years later", () => {
  const map = sheet("monte-cristo");
  const book = map.books[1];
  const route = book.routes.find(r => r.name.startsWith("Edmond Dantès"));
  const island = "Island of Monte Cristo";
  const start = route.stops.indexOf("Genoa");
  assert.ok(route.refs.some(ref => book.sources[ref].endsWith("#linkC2HCH0025")));
  assert.deepEqual(route.stops.slice(start, start + 3), ["Genoa", island, "Marseille"]);
  for (const [from, to] of [["Genoa", island], [island, "Marseille"]]) {
    assert.equal(segmentInfo(map, from, to, route.name).passage.mode, "sea");
  }
  assert.ok(route.stops.includes(island, start + 3));
  const events = sheet("monte-cristo-timeline").geography.events;
  const yacht = events.find(e => e.id === "mc-genoa-yacht");
  const franz = events.find(e => e.id === "mc-sinbad-grotto");
  assert.equal(yacht.locator, "Chapter 25");
  assert.match(yacht.note, /Genoa.*Monte Cristo.*Jacopo.*Marseille/);
  assert.match(franz.locator, /Chapter 31/);
  assert.ok(franz.t > yacht.t);
});

test("the selected prison clue leads to Fernand and the surviving accusation, distinct from the burnt letter", () => {
  const board = sheet("monte-cristo-board");
  const focusId = "faria_boville";
  const scene = diagram.buildScene(board.styles.parchment, board.geography, null, board, { dynamicView: { focusId } });
  const hit = id => scene.hits.find(h => h.id === id);
  assert.equal(scene.meta.readout.focusId, focusId);
  assert.ok(hit(focusId).relatedIds.includes("fernand"));
  assert.match(hit(focusId).note, /Faria.*Ch\. 17.*Boville.*Danglars.*Ch\. 28/);
  assert.match(hit("la_reserve_letter").note, /Danglars.*Fernand.*Boville/);
  assert.ok(hit("elba_letter").badges.includes("DESTROYED"));
  assert.ok(hit("elba_letter").relatedIds.includes("villefort"));
});

test("all four Monte Cristo views clear required and severe visual findings", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.map(w => w.id).sort(), ids.slice().sort());
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
