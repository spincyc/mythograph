const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [board, town, night] = require("./companion")("winesburg", "winesburg", "winesburg-land", "winesburg-timeline");

test("The two tellings of Hartman’s entrance share the fist, message and listener", () => {
  const spec = board.geography.spec;
  const mark = id => spec.find(m => m.id === id);
  const visit = mark("one-visit");
  assert.equal(visit.from, "hartman");
  assert.equal(visit.to, "george");
  const centre = ([x, , w]) => x + w / 2;
  assert.equal(centre(mark(visit.from).box), centre(mark(visit.to).box));
  for (const m of [visit, mark(visit.from), mark(visit.to)]) {
    assert.match(m.locator, /4262–4286.*4540–4544/);
    assert.match(m.note, /bleeding fist.*message to George/);
    assert.match(m.note, /Kate has already fled/);
    checkRoute(loadReader(), board, "#winesburg?item=" + m.id, m.id);
  }
  assert.match(mark("four").note, /what Kate was trying to tell him/);
});

test("The second story returns to the same winter night without doubling the visit", () => {
  const { events, links } = night.geography;
  const event = id => events.find(e => e.id === id);
  const first = event("arrival"), again = event("replay");
  assert.ok(first.readingOrder < event("walk").readingOrder);
  assert.ok(event("walk").t < first.t);
  assert.ok(event("flight").t < first.t);
  assert.equal(first.t, again.t);
  assert.equal(first.at[1], again.at[1]);
  assert.ok(first.at[0] < again.at[0]);
  assert.equal(again.narrativeRole, "recap");
  assert.ok(links.some(l => l.from === first.id && l.to === again.id && l.kind === "convergence"));
  assert.ok(again.t < event("four").t);
  assert.equal(event("book").t, event("cheek").t);
  assert.ok(event("book").t < event("stove").t);
  for (const item of [...events, ...links]) {
    assert.deepEqual(item.books, ["Winesburg, Ohio"]);
    assert.match(item.locator, /ll\. \d+–\d+/);
    assert.deepEqual(item.refs, [0]);
  }
  checkRoute(loadReader(), night, "#winesburg-timeline?event=replay", "replay");
});

test("Kate and Hartman arrive separately and the unreported streets stay open", () => {
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#winesburg-land?visit=kate%2Foffice");
  const { route, index } = reader.findVisit(town, params.visit);
  assert.equal(route.name, "Kate Swift");
  assert.deepEqual(route.stops.slice(-3), ["Sucker Road", "Main Street", "Eagle office"]);
  assert.equal(route.visits[index].id, "kate/office");
  assert.ok(!route.stops.includes("Waterworks Pond"));
  const gap = town.passages.find(p => p.from === "Sucker Road");
  assert.equal(gap.to, "Main Street");
  assert.ok(gap.directed && gap.break && !gap.via);
  assert.ok(town.geography.allEstimated);
  const routes = town.books[0].routes;
  assert.deepEqual(routes.find(r => r.name === "Curtis Hartman").stops, ["Church", "Eagle office"]);
  for (const r of routes) for (const v of r.visits) {
    assert.ok(v.locator && v.refs.length);
    for (const { hash } of v.links || []) {
      const { worldId, params } = reader.parseHashRoute(hash);
      checkRoute(reader, worldId === board.id ? board : night, hash, params.item || params.event);
    }
  }
});

test("The Winesburg plates fit the library", () => {
  for (const world of [board, town, night]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
  }
});
