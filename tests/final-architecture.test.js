const { test } = require("node:test");
const assert = require("node:assert/strict");
const { lintCanon } = require("../tools/lint-canon");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const worlds = require("./companion")("final-architecture",
  "final-architecture", "final-architecture-timeline", "final-architecture-signals");
const [sky, time, signals] = worlds;
const byId = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const marks = byId(signals.geography.spec);
const events = byId(time.geography.events);
const visits = byId(sky.books.flatMap(b => b.routes.flatMap(r => r.visits)));
const gaps = sky.passages.filter(p => p.break);

test("The trilogy shares its volumes and each claim points to that volume’s sources", () => {
  assert.deepEqual(lintCanon({worlds, chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]}}), []);
  for (const w of worlds) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w));
    assert.deepEqual(w.books.map(b => b.title), ["Shards of Earth", "Eyes of the Void", "Lords of Uncreation"]);
    if (w === sky) continue;
    const g = w.geography;
    const claims = w === time ? [...g.events, ...g.links] : g.spec.filter(m => m.note);
    for (const c of claims) {
      const book = w.books.find(b => b.title === c.books[0]);
      assert.equal(c.books.length, 1);
      assert.ok(c.locator && c.refs.length && c.note);
      assert.ok(c.refs.every(i => book.sources.includes(g.sources[i])));
    }
    for (const book of w.books) assert.ok(claims.some(c => c.books.includes(book.title)));
  }
});

test("The Gamin never reaches Roshu and 122 years is a strict lower bound", () => {
  assert.ok(!sky.books[0].routes.flatMap(r => r.stops).includes("Roshu"));
  assert.match(visits["signal/departure"].note, /over seven hundred passengers.*Roshu.*never arrive/);
  assert.ok(gaps.some(p => p.from === "Amraji" && p.to === "The Gamin"));
  assert.ok(events.earth.t < events.departure.t && events.departure.t < events.found.t && events.found.t < events.salvage.t);
  assert.match(events.departure.date, /51 years/);
  assert.match(events.found.date, /Over 70 years/);
  assert.equal(events.approach.date, "A year later");
  assert.equal(marks.salvage.title, "Over 122 years");
  assert.equal(events.salvage.certainty, "inferred");
  assert.equal(visits["signal/salvage"].links[0].hash, "#final-architecture-signals?item=salvage");
});

test("Criccieth’s Hell is a destination, the nursery is a sight and the lift into orbit comes later", () => {
  assert.deepEqual(sky.books[1].routes[0].stops, ["Arc Pallator", "The Temple", "Criccieth’s Hell", "In orbit"]);
  const gap = gaps.find(p => p.to === "Criccieth’s Hell");
  assert.deepEqual([gap.from, gap.mode, gap.via], ["The Temple", undefined, undefined]);
  assert.equal(visits["signal/lab"].links[0].hash, "#final-architecture-signals?item=machine");
  assert.match(marks.machine.note, /remains on Criccieth’s Hell/);
  assert.ok(events.machine.t < events.nursery.t && events.nursery.t < events.orbit.t);
  assert.match(events.return.note, /half a century.*forty years.*eighty years/);
});

test("The Assur appeal joins two voices and leaves two possible listeners after withdrawal", () => {
  assert.equal(visits["signal/pair"].links[0].hash, "#final-architecture-signals?item=plea");
  const lines = signals.geography.spec.filter(m => m.mark === "link");
  assert.deepEqual(lines.filter(m => m.to === "plea").map(m => m.from), ["andecka", "grave"]);
  const replies = lines.filter(m => m.from === "plea");
  assert.deepEqual(replies.map(m => m.to), ["listeners", "masters"]);
  assert.ok(replies.every(m => m.line === "dotted" && m.arrow === "none"));
  assert.ok(lines.every(m => m.from !== "presence" && m.to !== "presence"));
  assert.equal(events.presence.certainty, "disputed");
  assert.ok(events.plea.t < events.withdrawal.t && events.withdrawal.t < events.presence.t);
});
