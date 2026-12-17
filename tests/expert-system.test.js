const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const [board, timeline] = require("./companion")("expert-system", "expert-system", "expert-system-timeline");
const { spec } = board.geography;
const { events, links } = timeline.geography;
const mark = id => spec.find(m => m.id === id);
const event = id => events.find(e => e.id === id);

test("Only Sethr is sentenced, and the neighbours change before Handry leaves", () => {
  assert.match(mark("verdict").note, /recommendation for Sethr/);
  assert.match(mark("splash").note, /heel catches the rim/);
  assert.equal(mark("help").from[0] > mark("help").to[0], true);
  assert.equal(mark("fields").from[0] < mark("fields").to[0], true);
  assert.match(mark("fields").note, /still at work in Aro/);
  assert.deepEqual(spec.filter(m => m.onFocus === "berries").map(m => m.to), ["found", "bread"]);
  assert.match(mark("bread").note, /almost to burning/);
  assert.deepEqual(["food", "labour"].map(id => [mark(id).from, mark(id).to]),
    [["iblis", "clearing"], ["clearing", "iblis"]]);
  assert.match(mark("labour").note, /eight days.*die/);
  checkRoute(loadReader(), board, "#expert-system?item=berries", "berries");
});

test("The ten days end at discovery, and the two accounts of ten years disagree on the start", () => {
  assert.equal(event("found").kind, "discovery");
  assert.ok(event("found").t < event("berries").t);
  assert.equal(links.find(l => l.from === "found" && l.to === "berries").kind, "retrograde");
  assert.match(event("berries").note, /ten days before the hunter/);
  assert.ok(!events.some(e => e.kind === "death"));
  assert.deepEqual(events.filter(e => e.certainty === "disputed").map(e => e.id), ["separation", "priest"]);
  assert.match(timeline.geography.sources[event("separation").refs[0]], /macmillan/);
  assert.match(timeline.geography.sources[event("priest").refs[0]], /booksellerreview/);
  assert.equal(links.find(l => l.to === "priest").certainty, "disputed");
  checkRoute(loadReader(), timeline, "#expert-system-timeline?event=berries", "berries");
});

test("Graf brings news from Tsuno into the talks, while Lena’s count belongs to the prologue", () => {
  assert.deepEqual(board.books.map(b => b.title), ["The Expert System’s Brother", "The Expert System’s Champion"]);
  assert.equal(event("shells").segment, "survey");
  assert.match(mark("shells").note, /thirty shell bearers.*this view alone/);
  assert.deepEqual([mark("message").from, mark("message").to, mark("message").line], ["tsuno", "graf", "dotted"]);
  assert.deepEqual([mark("talks").to, mark("interruption").from], ["graf", "graf"]);
  assert.equal(mark("stop").to, "siblings");
  assert.match(mark("tsuno").note, /arrival at Tsuno remains unconfirmed/);
  assert.deepEqual(mark("graf").refs.map(i => new URL(board.geography.sources[i]).host),
    ["www.goodreads.com", "www.publishersweekly.com"]);
  for (const row of [...spec.filter(m => m.id), ...events, ...links]) {
    assert.ok(row.locator && row.note && row.refs.length);
    assert.equal(row.books.length, 1);
    const volume = timeline.books.find(b => b.title === row.books[0]);
    for (const ref of row.refs) assert.ok(volume.sources.includes(timeline.geography.sources[ref]), row.id);
  }
  checkRoute(loadReader(), board, "#expert-system?item=graf", "graf");
  checkRoute(loadReader(), timeline, "#expert-system-timeline?event=graf", "graf");
});
