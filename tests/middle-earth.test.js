const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const { crosses, pierces } = require("../tools/kit/tree");
const { prepareWorld } = require("../atlas/cartography");
const { estimated } = require("../atlas/journeys");
const timeline = require("../atlas/render/timeline-layout");

const ids = ["middle-earth", "middle-earth-beleriand", "middle-earth-genealogy", "middle-earth-mandala", "middle-earth-timeline"];
const { worlds } = compile({ ids });
const world = id => worlds.find(w => w.id === id);

test("the Fellowship breaks at Parth Galen and eight companions meet again at Cormallen", () => {
  const { eventById } = timeline.prepare(world("middle-earth-timeline").geography);
  const parting = eventById.get("me-amon-hen");
  assert.equal(parting.kind, "divergence");
  assert.match(parting.note, /Sam follows him across the Anduin/);

  const books = world("middle-earth").books;
  const company = books.find(b => b.title === parting.books[0]).routes.find(r => r.name === "Fellowship of the Ring");
  assert.equal(company.members.length, 9);
  assert.equal(company.stops.at(-1), "Parth Galen");
  const returning = books.find(b => b.title === "The Return of the King").routes;
  const reunited = returning.filter(r => r.stops.includes("Field of Cormallen")).map(r => r.name);
  assert.deepEqual(company.members.filter(name => !reunited.includes(name)), ["Boromir"]);
});

test("both maps distinguish individual estimates from settled locations", () => {
  for (const [id, known, guess] of [["middle-earth", "Parth Galen", "Amon Hen"], ["middle-earth-beleriand", "Vinyamar", "Valinor"]]) {
    const map = world(id);
    assert.equal(estimated(map, known), false);
    assert.equal(estimated(map, guess), true);
    assert.equal(map.geography.scale.label, "MOST POSITIONS ESTIMATED");
  }
});

test("the family tree includes both disputed lines to Gil-galad without crossing any line or card", () => {
  const { nodes, edges, unions } = prepareWorld(world("middle-earth-genealogy"));
  const fathers = edges.filter(e => e.to === "gil-galad" && e.kind === "parent" && e.certainty === "disputed");
  assert.deepEqual(fathers.map(e => e.from).sort(), ["fingon", "orodreth"]);
  const lines = [...edges, ...unions.flatMap(u => [...u.partnerSegs, ...u.childSegs])];
  const segments = lines.flatMap(({ pts }) => pts.slice(1).map((p, i) => [pts[i], p]));
  for (const [i, segment] of segments.entries()) {
    assert.ok(!segments.slice(i + 1).some(other => crosses(segment, other)), `Crossing at ${segment}`);
    for (const { name, _rect: { x, y, w, h } } of nodes) {
      assert.ok(!pierces(segment, [x, y, w, h], 0), name);
    }
  }
});

test("all five Middle-earth sheets clear visual review", () => {
  assert.deepEqual(worlds.map(w => w.id).sort(), ids);
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
