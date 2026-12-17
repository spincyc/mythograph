const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");

const [board, kin, land] = require("./companion")("laxdaela", "laxdaela", "laxdaela-kin", "laxdaela-land");
const item = id => board.geography.spec.find(m => m.id === id);

test("Snorri counts a life, Bolli reports a fine, and only the father’s award is paid at Thorness", () => {
  const reader = loadReader();
  checkRoute(reader, board, "#laxdaela?item=reply", "reply");
  assert.equal(item("snorri-enough").from, "snorri");
  assert.equal(item("snorri-enough").to, "enough");
  assert.equal(item("fine-reply").to, "reply");
  assert.match(item("fine").locator, /LXVII, LXXI/);
  assert.match(item("fine").note, /Thorstein pays two shares.*kills Thorgils as he counts out the third/);
  assert.match(item("fine").text, /Bolli says it was paid/);
  assert.match(item("reply").note, /Helgi’s death alone.*father’s claim still stands/);
  assert.match(item("reply").locator, /LXXI · 6076–6082/);
  assert.match(item("offer").note, /if his brothers agree/);
  assert.equal(item("award").title, "Drangar");
  assert.equal(item("paid").title, "Thorness Thing");
  assert.match(item("paid").note, /money was paid.*withholds the amount/);
  for (const mark of board.geography.spec.filter(m => m.id)) {
    assert.ok(mark.note && mark.locator);
    assert.deepEqual(mark.refs, [0]);
  }
});

test("The Bollis remain distinct across two fosterings", () => {
  checkRoute(loadReader(), kin, "#laxdaela-kin?node=son", "son");
  const { edges, unions, nodes } = kin.geography;
  const person = id => nodes.find(n => n.id === id);
  assert.equal(person("father").name, "Bolli Thorliekson");
  assert.equal(person("son").name, "Bolli Bollison");
  assert.equal(person("son").epithet, "Kills Helgi");
  assert.deepEqual(unions.find(u => u.partners.includes("father")).children, ["thorleik", "son"]);
  assert.deepEqual(edges.filter(e => e.kind === "foster").map(e => [e.from, e.to]),
    [["olaf", "father"], ["gudrun", "herdis"]]);
  assert.deepEqual(edges.filter(e => e.to === "father" && e.kind === "parent").map(e => e.from), ["thorliek"]);
});

test("Two raids reach separate dairies and Snorri’s errand ends before the two assemblies", () => {
  const [first, second, peace] = land.books[0].routes;
  assert.equal(first.stops.at(-1), "Bolli’s dairy");
  assert.equal(second.stops.at(-1), "Sarp");
  assert.equal(land.geography.allEstimated, true);
  assert.deepEqual(peace.stops, ["Tongue", "Herdholt · LXXI", "Tongue", "Drangar", "Thorness Thing"]);
  assert.deepEqual(land.passages.filter(p => p.break).map(p => [p.from, p.to]),
    [["Tongue", "Drangar"], ["Drangar", "Thorness Thing"]]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#laxdaela-land?visit=peace%2Fpayment");
  assert.equal(reader.findVisit(land, params.visit).index, 4);
  for (const route of land.books[0].routes) for (const visit of route.visits) {
    assert.ok(visit.locator && visit.note && visit.refs.length);
    for (const { hash } of visit.links || []) checkRoute(reader, board, hash, reader.parseHashRoute(hash).params.item);
  }
});

test("All three Laxdæla plates fit the library", () => {
  for (const view of [board, kin, land]) {
    assert.equal(view.books[0].title, "Laxdæla Saga");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
