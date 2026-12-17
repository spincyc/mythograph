const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const [board, kin, land] = require("./companion")("pan-tadeusz", "pan-tadeusz", "pan-tadeusz-kin", "pan-tadeusz-land");

test("The interrupted proclamation and the toasts give the villagers different roles", () => {
  const marks = board.geography.spec;
  const get = id => marks.find(m => m.id === id);
  const leads = id => marks.filter(m => m.from === id).map(m => m.to);
  assert.match(get("list").text, /peasants/);
  assert.deepEqual(leads("list"), ["objection", "villagers"]);
  assert.equal(get("list-villagers").line, "dotted");
  assert.deepEqual(leads("objection"), ["order"]);
  assert.deepEqual(leads("order"), []);
  assert.deepEqual(leads("sophia"), ["arms", "priest"]);
  assert.deepEqual(leads("arms"), []);
  assert.deepEqual(leads("priest"), ["villagers"]);
  assert.deepEqual(leads("villagers"), ["equals"]);
  assert.equal(get("villagers").title, "“our masters!”");
  assert.equal(get("equals").title, "“our equals!”");
  assert.match(get("equals").locator, /XII · 9670–9681/);
  assert.match(get("commission").note, /No deed/);
  checkRoute(loadReader(), board, "#pan-tadeusz?item=equals", "equals");
  for (const mark of marks.filter(m => m.id)) {
    assert.ok(mark.note && mark.locator, mark.id);
    assert.deepEqual(mark.refs, [0]);
  }
});

test("Eva’s daughter is Telimena’s ward and the future wife of Jacek’s son", () => {
  checkRoute(loadReader(), kin, "#pan-tadeusz-kin?node=sophia", "sophia");
  const { nodes, unions, edges } = kin.geography;
  assert.ok(nodes.find(n => n.id === "sophia").aliases.includes("Zosia"));
  assert.deepEqual(unions.map(u => [u.partners, u.children]), [
    [["mother", "jacek"], ["thaddeus"]],
    [["eva", "wojewoda"], ["sophia"]],
  ]);
  const ties = edges.filter(e => e.to === "sophia").map(e => [e.from, e.kind, e.label]);
  assert.deepEqual(ties, [
    ["jacek", "bond", "Paid for her care"],
    ["telimena", "foster", "Guardian"],
    ["thaddeus", "bond", "Betrothed"],
  ]);
  for (const tie of [...unions, ...edges]) assert.match(tie.note, /^Noyes · /);
});

test("The hungry gentry and Protazy take separate paths on the estate", () => {
  const [raid, escape] = land.books[0].routes;
  assert.ok(land.geography.allEstimated);
  assert.deepEqual(raid.stops, ["The mansion", "Farmhouse kitchen"]);
  assert.deepEqual(escape.stops, ["The yard", "Garden fence", "Cabbage patch", "Dark hemp", "Hop patch"]);
  assert.match(escape.visits.at(-1).note, /leaves him here/);
  const reader = loadReader();
  const hash = "#pan-tadeusz-land?visit=escape%2Fhemp";
  const { params } = reader.parseHashRoute(hash);
  const target = reader.findVisit(land, params.visit);
  assert.equal(target.route, escape);
  assert.equal(target.index, 3);
  for (const route of [raid, escape]) for (const visit of route.visits) {
    assert.match(visit.locator, /VIII/);
    assert.deepEqual(visit.refs, [0]);
    for (const { hash } of visit.links || []) checkRoute(reader, board, hash, reader.parseHashRoute(hash).params.item);
  }
});

test("The three Pan Tadeusz readings fit the library and cite the Noyes translation", () => {
  for (const view of [board, kin, land]) {
    assert.equal(view.books[0].title, "Pan Tadeusz");
    assert.match(view.books[0].limits, /George Rapall Noyes/);
    assert.deepEqual(view.geography.sources, ["https://www.gutenberg.org/cache/epub/28240/pg28240.txt"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
