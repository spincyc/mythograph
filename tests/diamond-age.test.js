const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const [board, timeline] = require("./companion")("diamond-age", "diamond-age", "diamond-age-timeline");
const marks = board.geography.spec.filter(m => m.id);
const events = timeline.geography.events;

test("Harv passes the book to Nell while Miranda reads for her", () => {
  const mark = id => marks.find(m => m.id === id);
  assert.match(mark("commission").note, /granddaughter Elizabeth/);
  assert.deepEqual(marks.filter(m => m.label === "Fiona").map(m => m.shape || "circle"),
    ["ring", "ring", "circle"]);
  assert.equal(mark("intention").at[1], mark("nell").at[1]);
  assert.notEqual(mark("fiona").at[1], mark("nell").at[1]);
  const links = marks.filter(m => m.mark === "link");
  assert.deepEqual(links.filter(l => !l.line || l.line === "solid").map(l => [l.from, l.to]),
    [["maker", "harv"], ["harv", "nell"]]);
  assert.deepEqual(links.filter(l => l.line === "dotted").map(l => [l.from, l.to]),
    [["cast", "elizabeth"], ["miranda", "nell"], ["father", "fiona"]]);
  checkRoute(loadReader(), board, "#diamond-age?item=nell", "nell");
});

test("the princess’s quest, Nell’s search and the two rescues stay distinct", () => {
  const event = id => events.find(e => e.id === id);
  assert.match(event("report").note, /Carl tells.*hoped/);
  assert.equal(event("quest").track, "princess");
  assert.match(event("quest").locator, /Chapter 71.*heading/);
  assert.equal(event("last-page").track, "nell");
  assert.match(event("last-page").note, /dormitory/);
  assert.match(event("sea").locator, /Chapter 73/);
  assert.ok(event("kiss").t < event("surf").t);
  assert.match(event("surf").note, /Nell, Carl and Miranda/);
  checkRoute(loadReader(), timeline, "#diamond-age-timeline?event=last-page", "last-page");
});

test("all selections cite their sources and open in the reader", () => {
  const reader = loadReader();
  for (const [world, items, param] of [[board, marks, "item"], [timeline, [...events, ...timeline.geography.links], "event"]]) {
    for (const item of items) {
      assert.deepEqual(item.books, ["The Diamond Age"]);
      assert.ok(item.locator && item.note && item.refs.length);
      assert.ok(item.refs.every(n => world.geography.sources[n]));
      if (item.id) checkRoute(reader, world, reader.formatHashRoute(world.id, { [param]: item.id }), item.id);
    }
  }
});
