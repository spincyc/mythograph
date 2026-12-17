const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const diagram = require("../atlas/render/diagram");
const { normalizeSpec, computeChainBFS } = require("../atlas/render/diagram-11-testimony");
const [house, testimony] = require("./companion")("house-of-leaves", "house-of-leaves", "house-of-leaves-testimony");

test("The two widths differ by a tick and the shelf has its own endpoints", () => {
  const { settlements, titles } = house.places;
  const tick = (titles["½"][0] - titles["0"][0]) / 8;
  for (const [observer, label, ticks] of [["Will alone", "¼ inch", 4], ["Will and Tom", "5/16 inch", 5]]) {
    const x = titles["0"][0] + tick * ticks;
    assert.equal(settlements[observer][0], x);
    assert.equal(titles[label][0], x);
  }
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#house-of-leaves?visit=survey%2Fgap");
  const { route, index } = reader.findVisit(house, params.visit);
  const [tapes, first, second, match, gap] = route.visits;
  assert.equal(route.visits[index], gap);
  assert.equal(tapes.place, "Johnny’s room");
  assert.match(first.locator, /p\. 30/);
  assert.match(second.locator, /p\. 32/);
  assert.match(second.note, /cannot establish/);
  assert.match(match.note, /no precise zero/);
  assert.match(gap.locator, /p\. 40/);
  assert.match(gap.note, /at least a foot.*shelf edge and the plaster/);
  assert.equal(titles["At least a foot"][0], settlements[gap.place][0]);
  for (const visit of route.visits) for (const { hash } of visit.links)
    checkRoute(reader, testimony, hash, reader.parseHashRoute(hash).params.item);
});

test("Johnny changes the heater but the two books share only a title", () => {
  const g = testimony.geography, m = normalizeSpec(g.spec, g, testimony);
  const heater = m.actions.find(a => a.id === "heater");
  assert.deepEqual([heater.actor, heater.carrier, heater.output], ["Johnny Truant", "papers", "text"]);
  assert.match(heater.claim, /“water” before “heater”/);
  assert.equal(m.carrierById.get("film").evidence, "disputed");
  assert.ok(computeChainBFS(m, "papers").downstream.has("text"));
  assert.equal(m.carrierById.get("dark").contentKey, m.carrierById.get("band").contentKey);
  assert.ok(!computeChainBFS(m, "dark").all.has("band"));
  const reader = loadReader();
  for (const query of ["item=heater", "lens=johnny&item=scraps", "mode=disputed-highlight&item=public", "mode=firsthand-only&item=hours"])
    checkRoute(reader, testimony, "#house-of-leaves-testimony?" + query, query.split("item=")[1]);
});

test("Each account has its own selectable passage and source", () => {
  const g = testimony.geography, geom = diagram.prepare(g, {});
  diagram.buildScene({}, g, geom, testimony, { dynamicView: {} });
  const { propositions, carriers, witnesses, actions, attributions } = g.spec;
  const rows = [...propositions, ...carriers, ...witnesses, ...actions, ...attributions];
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const row of rows) {
    assert.ok(row.locator && row.refs.length && row.refs.every(i => g.sources[i]), row.id);
    assert.ok(geom.hitById.get(row.id)?.note, row.id);
  }
});

test("Revisits change what can be reached without joining the two openings", () => {
  const { breakBefore } = require("../atlas/journeys");
  const reader = loadReader();
  const crossing = id => {
    const { route, index } = reader.findVisit(house, id);
    return breakBefore(house, route, index);
  };
  assert.match(crossing("children/echo"), /downstairs/);
  assert.match(crossing("team/hall"), /next expedition/);
  assert.ok(!crossing("rescue/hall"));
  assert.match(crossing("return/lawn"), /no walking route/);
  const { route, index } = reader.findVisit(house, "survey/return");
  assert.match(route.visits[index].locator, /p\. 55/);
  assert.match(route.visits[index].note, /greater dimension inside/);
});

test("Both sides of the interrupted sentence and the last shot have addresses", () => {
  const reader = loadReader();
  const { actions } = testimony.geography.spec;
  const cursor = id => actions.find(a => a.id === id);
  assert.match(cursor("screen").locator, /p\. 417/);
  assert.match(cursor("blank").locator, /p\. 522/);
  assert.ok(cursor("screen").order < cursor("credit").order);
  assert.ok(cursor("child").order < cursor("blank").order);
  assert.equal(cursor("rescue").carrier, "interview");
  assert.equal(cursor("end").carrier, "film");
  assert.match(cursor("end").locator, /p\. 528/);
  for (const route of house.books[0].routes) for (const visit of route.visits) {
    assert.ok(visit.refs.length && visit.refs.every(n => route.refs.includes(n)));
    for (const { hash } of visit.links)
      checkRoute(reader, testimony, hash, reader.parseHashRoute(hash).params.item);
  }
});
