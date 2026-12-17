const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { prepare } = require("../atlas/render/timeline-layout");
const [board, timeline] = require("./companion")("liaisons", "liaisons", "liaisons-timeline");
const marks = new Map(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));

test("XL resumes after two letters and CLIII carries a reply on the same page", () => {
  const ids = [...marks.keys()].filter(id => /^l\d{3}b?$/.test(id));
  assert.equal(ids.length, 176);
  assert.equal(new Set(ids.map(id => id.slice(1, 4))).size, 175);
  assert.deepEqual(ids.slice(39, 43), ["l040", "l041", "l042", "l040b"]);
  assert.equal(marks.get("resume").to, "l040b");
  assert.equal(marks.get("answer").at[0], marks.get("l153").at[0]);
  assert.match(marks.get("l161").note, /unnamed reader/);
  const g = board.geography, scene = diagram.prepare(g, {});
  diagram.buildScene({}, g, scene, board, { dynamicView: {} });
  for (const m of marks.values()) {
    assert.ok(scene.hitById.has(m.id), m.id);
    assert.ok(m.locator && m.refs.length, m.id);
  }
});

test("Note 54 names two disclosures. Both copies go to Rosemonde and Danceny keeps the originals", () => {
  const stars = [...marks.values()].filter(m => m.mark === "shape");
  assert.deepEqual(stars.map(s => s.id), ["publish-81", "publish-85"]);
  for (const n of [81, 85]) {
    const copy = marks.get("duplicate-" + n);
    assert.equal(copy.from, "original-" + n);
    assert.equal(copy.to, "copy-" + n);
    assert.match(marks.get(copy.to).note, /Rosemonde a copy/);
    assert.match(marks.get(copy.from).note, /Danceny says he keeps this original/);
    assert.match(marks.get("publish-" + n).locator, /CLXVIII · note 54, 15853/);
  }
  assert.match(marks.get("bundle").note, /cannot say what they contain/);
  assert.match(marks.get("publish-85").note, /Prévan/);
  checkRoute(loadReader(), board, "#liaisons?item=publish-85", "publish-85");
});

test("Printed dates reverse XVI and XVII and preserve the September discrepancy", () => {
  const g = timeline.geography;
  const strip = prepare(g, { projection: "clock-strip" }).eventById;
  const dated = prepare(g, { projection: "unrolled" }).eventById;
  assert.ok(strip.get("harp").at[0] < strip.get("overture").at[0]);
  assert.ok(dated.get("harp").at[0] > dated.get("overture").at[0]);
  assert.deepEqual(["draft", "open", "yesterday"].map(k => dated.get(k).date),
    ["7 September", "9 September", "9 September"]);
  assert.equal(dated.get("open").at[0], dated.get("yesterday").at[0]);
  assert.match(dated.get("yesterday").note, /eighth by his account/);
  for (const id of ["yesterday", "rumour", "blame"]) assert.equal(strip.get(id).certainty, "disputed");
  assert.equal(strip.get("forward").certainty, "inferred");
  for (const m of [...g.events, ...g.links]) {
    assert.ok(m.locator && m.refs.length);
    assert.deepEqual(m.books, [timeline.title]);
  }
  checkRoute(loadReader(), timeline, "#liaisons-timeline?event=publish", "publish");
});
