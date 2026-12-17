const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");

const [water, kin, land] = require("./companion")("rizal", "rizal", "rizal-kin", "rizal-land");
const item = id => water.geography.spec.find(m => m.id === id);

test("Only the rescue gives Ibarra a dive, even with the captain’s account open", () => {
  const reader = loadReader();
  checkRoute(reader, water, "#rizal?item=captain", "captain");
  assert.deepEqual(water.books.map(b => b.title), ["Noli Me Tángere", "El Filibusterismo"]);
  assert.equal(item("dive").from, "rescue");
  assert.match(item("rescue").locator, /Noli 23/);
  assert.match(item("aboard").text, /banka/);
  assert.match(item("leap").name, /Elías/);
  assert.match(item("captain").note, /pursuing officer/);
  assert.deepEqual(water.geography.spec.filter(m => m.mark === "link" && m.locator.includes("Noli 61")).map(m => m.id), ["leap"]);
  assert.deepEqual(water.geography.spec.filter(m => m.mark === "link" && [m.from, m.to].some(id => ["captain", "aboard"].includes(id))), []);
});

test("The wedding figure stays unnamed and the prayer sends nothing back", () => {
  checkRoute(loadReader(), water, "#rizal?item=isagani", "isagani");
  assert.match(item("figure").locator, /Fili 35/);
  assert.doesNotMatch(item("figure").note, /Isagani/);
  assert.match(item("isagani").locator, /Fili 37/);
  assert.match(item("prayer").locator, /12942/);
  assert.deepEqual(water.geography.spec.filter(m => m.mark === "link" && m.locator.includes("Fili 39")).map(m => m.id), ["chest"]);
});

test("María Clara’s two fathers have distinct ties and Ibarra has one card", () => {
  checkRoute(loadReader(), kin, "#rizal-kin?node=maria", "maria");
  const { nodes, edges } = kin.geography;
  const ties = edges.filter(e => e.to === "maria");
  assert.equal(ties.find(e => e.from === "tiago").kind, "bond");
  assert.equal(ties.find(e => e.from === "damaso").kind, "secret-parent");
  assert.match(nodes.find(n => n.id === "damaso").note, /Derbyshire/);
  assert.equal(nodes.find(n => n.id === "ibarra").forms[0].name, "Simoun");
  assert.ok(!nodes.some(n => n.id === "simoun"));
});

test("The two Christmas walks share the brook and balete, with one grave", () => {
  const reader = loadReader();
  const [first, second] = land.books.map(b => b.routes[0]);
  assert.ok(land.geography.allEstimated);
  assert.deepEqual(first.stops.filter(s => second.stops.includes(s)), ["The brook", "The balete"]);
  assert.match(first.visits.at(-1).note, /burn both bodies/);
  const { worldId, params } = reader.parseHashRoute("#rizal-land?visit=student%2Fgrave");
  assert.equal(worldId, land.id);
  const selected = reader.findVisit(land, params.visit);
  assert.equal(selected.route, second);
  assert.match(second.visits[selected.index].note, /burn the first and bury Sisa/);
});

test("Rizal’s three library plates fit their budgets", () => {
  for (const world of [water, kin, land]) assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
});

test("The locket passes between households across the two books", () => {
  const route = kin.books[1].routes.find(r => r.visits[0].id === "locket/gift");
  assert.deepEqual(route.stops, [
    "Capitan Tiago", "María Clara", "The man in the plaza", "Basilio", "Juli",
    "Cabesang Tales", "Crisóstomo Ibarra"
  ]);
  assert.match(route.visits[1].locator, /Noli 27/);
  assert.match(route.visits[2].locator, /Fili 4/);
  assert.match(route.visits.at(-1).locator, /Fili 10/);
  assert.match(route.visits.at(-1).label, /Simoun/);
});

test("The ambush separates the unnamed rifleman from Tano’s grandfather", () => {
  const visits = land.books[1].routes.flatMap(r => r.visits);
  const first = visits.find(v => v.id === "patrol/rifle");
  const second = visits.find(v => v.id === "patrol/spear");
  assert.notEqual(first.place, second.place);
  assert.match(first.note, /no name/);
  assert.match(second.note, /grandfather Selo/);
  for (const v of [first, second]) {
    assert.match(v.locator, /Fili 38/);
    assert.ok(v.refs.some(i => land.books[1].sources[i].endsWith("#ch38")));
  }
});
