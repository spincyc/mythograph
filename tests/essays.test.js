const assert = require("node:assert/strict");
const { test } = require("node:test");
const diagram = require("../atlas/render/diagram");
const { checkRoute, loadReader } = require("./reader-route");
const [view] = require("./companion")("essays", "essays");

function selections() {
  const geography = view.geography, geometry = diagram.prepare(geography, {});
  diagram.buildScene({}, geography, geometry, view, { dynamicView: {} });
  return geometry.hitById;
}

test("Friel precedes Kundera in Kay’s recollection and closes the bibliography", () => {
  const hits = selections();
  const column = ref => [...hits.values()].filter(h => h.refs.length === 1 && h.refs[0] === ref)
    .sort((a, b) => a.at[1] - b.at[1]).map(h => h.id);
  assert.deepEqual(column(0), ["cabin", "photo", "friel", "palm", "kundera", "memory"]);
  assert.deepEqual(column(1), ["italy", "commerce", "braudel", "walkers", "novels", "return"]);
  assert.match(hits.get("cabin").note, /he imagines/);
  assert.match(hits.get("memory").note, /cannot settle/);
  assert.match(hits.get("return").note, /cannot say why/);
  assert.match(hits.get("return").locator, /¶10$/);
  assert.match(hits.get("friel").locator, /¶¶8–9$/);
  checkRoute(loadReader(), view, "#essays?item=friel", "friel");
});

test("A double line follows the lost name and a broken line follows Kundera", () => {
  const hits = selections();
  for (const [id, from, to, line] of [["erasure", "friel", "return", "double"], ["private", "kundera", "novels", "dashed"]]) {
    const m = view.geography.spec.find(mark => mark.id === id);
    assert.deepEqual([m.from, m.to, m.line], [from, to, line]);
    assert.ok(hits.get(from).relatedIds.includes(to));
    assert.deepEqual(hits.get(id).refs, [0, 1]);
  }
  assert.match(hits.get("erasure").note, /altered place names/);
  checkRoute(loadReader(), view, "#essays?item=erasure", "erasure");
});

test("Both journal farewells lead their pages and every passage has a working source", () => {
  const hits = selections();
  assert.equal(view.books.length, 1);
  assert.equal(view.books[0].title, "Guy Gavriel Kay’s essays, afterwords and journals");
  assert.equal(hits.get("last-light").locator, "Top · 19 March 2004 / Bottom · 25 February 2004");
  assert.equal(hits.get("under-heaven").locator, "Top · 1 July 2010 / Bottom · 14 September 2009");
  for (const m of view.geography.spec.filter(mark => mark.note)) {
    const hit = hits.get(m.id);
    assert.ok(hit?.locator && hit.refs.length, m.id);
    assert.deepEqual(m.books, [view.books[0].title]);
    for (const ref of hit.refs) assert.match(view.geography.sources[ref], /^https:\/\/brightweavings\.com\//);
  }
});
