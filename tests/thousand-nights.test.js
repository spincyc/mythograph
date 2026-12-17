const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [board, timeline] = require("./companion")("thousand-nights", "thousand-nights", "thousand-nights-timeline");

const marks = new Map(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
const { events, links } = timeline.geography;
const event = id => events.find(e => e.id === id);

test("The Barber changes listeners and the brother’s imagined gift becomes a gift to him", () => {
  assert.equal(marks.get("company").title, marks.get("caliph").title);
  assert.equal(marks.get("company").text, "To the company");
  assert.equal(marks.get("caliph").text, "To the Caliph");
  assert.equal(marks.get("display").text, marks.get("resume").text);
  assert.equal(marks.get("resume").line, "dashed");
  assert.equal(marks.get("glass").box[1] > marks.get("resume").box[1], true);
  assert.match(marks.get("glass").locator, /338/);
  assert.equal(marks.get("largesse").title, marks.get("purse").title);
  assert.match(marks.get("largesse").text, /gives/);
  assert.match(marks.get("purse").text, /receives/);
  const reader = loadReader();
  for (const item of marks.keys()) checkRoute(reader, board, reader.formatHashRoute(board.id, { item }), item);
});

test("The wedding returns after dawn, the glass breaks one level up, and the next dawn keeps only the Hunchback", () => {
  const dawns = events.filter(e => e.id.startsWith("dawn-"));
  assert.deepEqual(dawns.map(e => e.t), Array.from({ length: 34 }, (_, i) => i + 1));
  assert.deepEqual(timeline.books[0].routes[0].stops, dawns.map(e => e.name));
  assert.deepEqual(["dawn-32", "repeat", "glass", "return", "dawn-33"].map(id => event(id).track),
    ["thought", "thought", "brothers", "inside", "tale"]);
  assert.ok(links.some(l => l.from === "repeat" && l.to === "glass" && l.kind === "causal"));
  assert.match(event("dawn-32").note, /Barber’s defence › Fifth brother › Imagined prosperity and wedding/);
  assert.match(event("dawn-33").note, /Royal chamber › Hunchback\.$/);
  const reader = loadReader();
  for (const id of ["dawn-32", "glass"]) checkRoute(reader, timeline, reader.formatHashRoute(timeline.id, { event: id }), id);
});

test("Night 3 repeats the remission and Night 34 runs through the volume break", () => {
  assert.equal(event("release").narrativeRole, "recap");
  assert.equal(event("release").t, 3);
  assert.equal(event("life").t, event("wazirs").t);
  assert.deepEqual(event("wazirs").refs, [0, 1]);
  assert.equal(event("dawn-34").t, 34);
  assert.deepEqual(event("dawn-34").refs, [1]);
  assert.equal(event("fear").t, 35);
  for (const e of [...events, ...links]) {
    assert.deepEqual(e.books, [timeline.books[0].title]);
    assert.ok(e.locator && e.refs?.length && e.refs.every(ref => timeline.geography.sources[ref]));
  }
});
