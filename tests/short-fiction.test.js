const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const [words, bedsides] = require("./companion")("short-fiction", "short-fiction", "short-fiction-bedsides");

function hits(sheet, focusId) {
  const view = { focusId }, g = sheet.geography, geometry = diagram.prepare(g, view);
  diagram.buildScene({}, g, geometry, sheet, { dynamicView: view });
  return geometry.hitById;
}

test("Kay’s two hundred-word stories start again at one and give Jennifer ninety words to change hands", () => {
  const { spec } = words.geography;
  assert.deepEqual(words.books.map(b => b.title), ["A Name", "Aliana in the West"]);
  const paragraphs = [[9, 10, 2, 8, 1, 9, 7, 8, 10, 20, 16], [10, 65, 25]];
  for (const [i, book] of words.books.entries()) {
    const marks = spec.filter(m => m.books?.includes(book.title));
    const bands = marks.filter(m => m.mark === "band");
    const ticks = marks.filter(m => m.mark === "rule" || m.mark === "dot")
      .map(m => m.at?.[0] ?? m.points[0][0]).sort((a, b) => a - b);
    assert.equal(new Set(ticks).size, 100);
    assert.deepEqual(bands.map(({ box: [x, , w] }) => ticks.filter(t => x < t && t < x + w).length), paragraphs[i]);
    for (const mark of marks.filter(m => m.mark === "dot")) {
      const n = Number(mark.locator.match(/word (\d+)$/)?.[1]);
      if (n) assert.equal(mark.at[0], ticks[n - 1], mark.id);
    }
  }
  const open = hits(words);
  assert.ok(open.get("proposal").relatedIds.includes("promise"));
  assert.match(open.get("jenny").note, /proposes a ban/);
  assert.match(open.get("promise").note, /he hopes/);
  assert.match(open.get("lowell").note, /remains unnamed/);
  checkRoute(loadReader(), words, "#short-fiction?item=promise", "promise");
});

test("First in the room, then in memory, the two names open separately after the spoiler warning", () => {
  const closed = hits(words), first = hits(words, "bedside"), second = hits(words, "memory");
  for (const id of ["first-name", "second-name"]) assert.ok(!closed.has(id));
  assert.match(first.get("first-name").note, /Crispin/);
  assert.ok(!first.has("second-name"));
  assert.ok(first.get("bedside").relatedIds.includes("first-love"));
  assert.match(second.get("second-name").note, /Petrus in Sarantium/);
  assert.ok(!second.has("first-name"));
  assert.ok(second.get("memory").relatedIds.includes("next-love"));
  assert.match(second.get("daughter").locator, /word 95/);
  checkRoute(loadReader(), words, "#short-fiction?item=memory", "memory");
});

test("James takes a hand before answering while Aliana hears a daughter and a less certain cry", () => {
  const open = hits(bedsides);
  assert.match(open.get("silence").locator, /¶9/);
  assert.match(open.get("touch").locator, /¶10/);
  assert.ok(open.get("touch").relatedIds.includes("help"));
  assert.match(open.get("help").locator, /¶11/);
  assert.match(open.get("inward").note, /pregnancy or .* grief/);
  assert.match(open.get("one-child").note, /one child/);
  const byId = Object.fromEntries(bedsides.geography.spec.filter(m => m.id).map(m => [m.id, m]));
  assert.equal(byId.uncertain.line, "dotted");
  assert.equal(byId.recollection.line, "dashed");
  assert.deepEqual([byId.call.from, byId.call.to, byId.call.arrow], ["hall", "sleeper", "end"]);
  for (const sheet of [words, bedsides]) {
    const shown = hits(sheet);
    for (const m of sheet.geography.spec.filter(m => m.note)) {
      assert.ok(m.locator.startsWith(m.books[0]) && m.refs.length);
      assert.ok((m.onFocus ? hits(sheet, m.onFocus) : shown).has(m.id), m.id);
    }
  }
  checkRoute(loadReader(), bedsides, "#short-fiction-bedsides?item=inward", "inward");
});
