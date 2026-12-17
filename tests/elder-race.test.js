const assert = require("node:assert/strict");
const { test } = require("node:test");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const { loadReader, checkRoute } = require("./reader-route");
const [sections, timeline, voices] = require("./companion")(
  "elder-race", "elder-race", "elder-race-timeline", "elder-race-voices",
);
const index = list => Object.fromEntries(list.filter(m => m.id).map(m => [m.id, m]));
const events = index(timeline.geography.events);
const items = index(voices.geography.spec);

test("Esha hears the compact on the climb, while Nyr faces two obligations", () => {
  assert.deepEqual(sections.books.map(b => b.title), ["Elder Race", "Engines of Reason"]);
  const route = sections.books[0].routes[0];
  assert.deepEqual(route.stops, ["Evening camp", "The pass", "Round door"]);
  assert.match(sections.passages.find(p => p.from === "Evening camp").break, /dawn/);
  assert.ok(events.pursuit.t < events.again.t && events.again.t < events.quiet.t);
  assert.ok(events.question.t < events.compact.t && events.compact.t < events.door.t);
  assert.equal(items["lyn-esha"].to, "esha");
  assert.equal(items["lyn-esha"].arrow, "end");
  assert.equal(items["orders-nyr"].to, items["pact-nyr"].to);
  assert.match(items.nyr.text, /anthropologist/);
  const refs = id => items[id].refs.map(i => new URL(voices.geography.sources[i]).hostname);
  assert.deepEqual(refs("esha"), ["bingebooks.com"]);
  assert.deepEqual(refs("orders"), ["us.macmillan.com"]);
  assert.deepEqual(refs("exception"), ["www.eyrie.org"]);
  assert.equal(items.exception.line, "dashed");
});

test("Blennardt reports twice, on opposite sides of Sendra’s first look", () => {
  assert.deepEqual(timeline.geography.events.filter(e => e.t >= events.call.t && e.t <= events.touch.t)
    .map(e => [e.id, e.track]), [
    ["call", "voice"], ["look", "voice"], ["rim", "sight"], ["metal", "voice"], ["touch", "sense"],
  ]);
  assert.equal(events.metal.segment, "moor");
  assert.equal(events.touch.segment, "below");
  assert.match(events.look.note, /Blennardt/);
  assert.match(events.touch.locator, /after the scene break/);
  assert.equal(items["blennardt-sendra"].line, "dashed");
  assert.match(items.sendra.note, /Sendr of the Enclave/);
  assert.match(items.six.note, /unidentified/);
  const cut = sections.passages.find(p => p.from === "Shaft rim");
  assert.equal(cut.to, "Metal lip");
  assert.ok(cut.directed && cut.break && !cut.via);
  assert.ok(timeline.passages.some(p => p.from === events.move.name && p.to === events.pupils.name && p.break));
  assert.deepEqual(["sara-ancestral", "sara-second"].map(k => items[k].to), ["ancestral", "second"]);
});

test("Only the shaft uses feet, and the exposed root band covers one tenth of its depth", () => {
  const { structures, allEstimated } = sections.geography;
  assert.equal(allEstimated, true);
  const [x, y] = sections.places.settlements["Shaft rim"];
  const [edge] = sections.places.settlements["Metal lip"];
  const foot = (edge - x) / 4;
  const shaft = structures.find(s => s.points.length === 4 && s.points[0][0] === x && s.points[0][1] === y);
  assert.deepEqual(shaft.points[2], [edge, y + 10 * foot]);
  const roots = structures.filter(s => s.hatch === "diagonal" && s.points.length === 4 &&
    s.points[0][1] === y && (s.points[1][0] === x || s.points[0][0] === edge));
  assert.deepEqual(roots.map(s => s.points[2][1] - y), [foot, foot]);
});

test("All routes open the right passage and witness in the same volume", () => {
  const reader = loadReader();
  const address = reader.parseHashRoute("#elder-race?visit=moor%2Fslot");
  const slot = reader.findVisit(sections, address.params.visit);
  assert.equal(slot.route.visits[slot.index].place, "Metal lip");
  assert.deepEqual(slot.route.visits[slot.index].links.map(l => l.hash),
    ["#elder-race-timeline?event=touch", "#elder-race-voices?item=sendra"]);
  for (const book of sections.books) for (const route of book.routes) for (const visit of route.visits) {
    assert.ok(visit.refs.length && visit.locator && visit.note);
    for (const { hash } of visit.links) {
      const { params } = reader.parseHashRoute(hash);
      const [world, lookup, key] = params.event ? [timeline, events, params.event] : [voices, items, params.item];
      checkRoute(reader, world, hash, key);
      assert.deepEqual(lookup[key].books, [book.title]);
    }
  }
});

test("The three Elder Race views cite each selection and stay within the plate budgets", () => {
  for (const w of [sections, timeline, voices]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
    assert.ok(w.books.every(b => b.limits && b.sources.length));
    const g = w.geography;
    for (const row of [...(g.events || []), ...(g.links || []), ...(g.spec || []).filter(m => m.id)]) {
      assert.ok(row.locator && row.refs.length && row.note && row.books.length);
      for (const ref of row.refs) assert.match(g.sources[ref], /^https:/);
    }
  }
});

test("The opening tests of identity lead to different decisions about admitting visitors", () => {
  const path = id => sections.books.flatMap(b => b.routes).find(r => r.visits[0].id.startsWith(id + "/"));
  assert.deepEqual(path("summons").stops, ["Round door", "Lineage test", "Tower base", "Suspension", "Tower base"]);
  assert.deepEqual(path("home").stops, ["Flight", "Suspension", "Lannesite", "Tower base"]);
  assert.match(items.test.note, /Astresse/);
  assert.match(items.return.note, /worker home/);
  assert.ok(events.flight.t < events.court.t && events.court.t < events.home.t);
  assert.ok(events.beacon.t < events.silent.t && events.silent.t < events.apprentice.t);
  assert.match(events.apprentice.locator, /Ch\. 18 · Nyr.+PT115/);
  assert.match(events.bypass.note, /avoids/);
  assert.match(events.needle.note, /Ilmoth/);
  assert.match(events.origin.note, /Sophos IV/);
  assert.deepEqual(path("brigand").stops, ["Chamber", "Edmen", "Hideout", "Tower cell", "Torn gate", "Edmen"]);
  assert.match(items.ilmoth.locator, /PT52/);
  assert.match(items.many.note, /single speaker/);
  assert.ok(events.orbit.t < events.gate.t && events.gate.t < events.many.t && events.many.t < events.stone.t);
  assert.ok(events.peace.t < events.specimen.t && events.specimen.t < events.future.t);
  assert.match(events.future.locator, /Ch\. 18 · Everyone.+PT124–125/);
});

test("Each volume can be followed from its opening chapter to its last, without an invented time between scenes", () => {
  for (const book of timeline.books) {
    const selected = timeline.geography.events.filter(e => e.books.includes(book.title));
    const headings = new Set(selected.map(e => Number(/^Ch\. (\d+)/.exec(e.locator)?.[1])));
    assert.deepEqual([...headings], Array.from({ length: 18 }, (_, i) => i + 1), book.title);
    assert.deepEqual(book.routes.flatMap(r => r.stops), selected.map(e => e.name));
    for (const r of book.routes) {
      const expected = new Set(selected.filter(e => r.stops.includes(e.name))
        .flatMap(e => e.refs.map(i => timeline.geography.sources[i])));
      assert.deepEqual(new Set(r.refs.map(i => book.sources[i])), expected);
    }
  }
});
