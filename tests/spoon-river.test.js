const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { readingIndex } = require("../research/expansion-v6/spoon-river.json");
const [stones, voices] = require("./companion")("spoon-river", "spoon-river", "spoon-river-voices");

function hits(world) {
  const geo = world.geography;
  const view = diagram.prepare(geo, {});
  diagram.buildScene({}, geo, view, world, { dynamicView: {} });
  for (const mark of geo.spec.filter(m => m.note)) {
    const hit = view.hitById.get(mark.id);
    assert.equal(hit?.locator, mark.locator, mark.id);
    assert.deepEqual(hit.refs, [0]);
    assert.deepEqual(mark.books, ["Spoon River Anthology"]);
  }
  return view.hitById;
}

test("Hueffer pairs the carved words with a wish, leaving Bone’s shop separate", () => {
  const marks = hits(stones);
  checkRoute(loadReader(), stones, "#spoon-river?item=gentle", "gentle");
  assert.deepEqual(marks.get("gentle").relatedIds, ["inscription", "revision"]);
  assert.match(marks.get("inscription").locator, /511–516/);
  assert.match(marks.get("revision").locator, /517–524/);
  assert.deepEqual(marks.get("bone").relatedIds, []);
  assert.match(marks.get("unknown").note, /no stone/);
  assert.deepEqual(marks.get("roots").relatedIds, ["under", "soil", "ripen", "fruit"]);
});

test("Two explanations lead to fourteen years and the fragment stops before sentencing", () => {
  const marks = hits(voices);
  checkRoute(loadReader(), voices, "#spoon-river-voices?item=term", "term");
  assert.equal(marks.get("term").title, "Fourteen years");
  assert.deepEqual(marks.get("term").relatedIds, ["dream-term", "dream", "bargain-term", "bargain"]);
  assert.match(marks.get("dream").locator, /The Town Marshal/);
  assert.match(marks.get("bargain").locator, /Jack McGuire/);
  assert.deepEqual(marks.get("fragment").relatedIds, []);
  assert.match(marks.get("fragment").locator, /6920–6926/);
});

test("All 246 readings open individually in the printed contents order", () => {
  const marks = hits(voices);
  const headings = [...marks.values()].filter(m => /^sr\d{3}$/.test(m.id));
  assert.equal(headings.length, 246);
  assert.deepEqual(headings.map(m => m.id), readingIndex.map(r => r.id));
  const printed = headings.toSorted((a, b) => a.x - b.x || a.y - b.y);
  const contents = readingIndex.toSorted((a, b) => a.contentsLine - b.contentsLine);
  for (const [i, { id, heading, lines, contentsLine }] of contents.entries()) {
    assert.equal(printed[i].id, id);
    assert.equal(printed[i].locator, "Contents l. " + contentsLine + " · " + heading + " · ll. " + lines.join("–"));
  }
  assert.equal(printed[134].title, "Jack McGuire");
  assert.equal(printed[140].title, "The Town Marshal");
  checkRoute(loadReader(), voices, "#spoon-river-voices?item=sr041", "sr041");
});
