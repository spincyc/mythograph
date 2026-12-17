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
  assert.match(item("pledge").note, /Olaf’s sons be left in peace if Helgi is killed/);
  assert.match(item("count").note, /counts to ten.*think they hear eleven/);
  assert.match(item("grip").note, /does not name that gift.*Footbiter/);
  assert.deepEqual(item("fine").refs.slice(1).map(i => new URL(board.geography.sources[i]).hash),
    ["#Chap_LXVII", "#Chap_LXXI"]);
  assert.equal(board.geography.sources[0], "https://www.gutenberg.org/cache/epub/17803/pg17803.txt");
  for (const mark of board.geography.spec.filter(m => m.id)) {
    assert.ok(mark.note && mark.locator);
    assert.equal(mark.refs[0], 0);
    assert.ok(mark.refs.length > 1);
    const chapters = mark.locator.split(" · ")[1].split(/, |–/);
    for (const i of mark.refs.slice(1)) {
      const { hash } = new URL(board.geography.sources[i]);
      assert.match(hash, /^#Chap_[IVXL]+$/);
      assert.ok(chapters.includes(hash.slice("#Chap_".length)), mark.id);
    }
  }
});

test("Gudrun’s marriages lead to separate lines at Tongue and Holyfell", () => {
  const { unions, nodes, sources } = kin.geography;
  const marriages = unions.filter(u => u.partners.includes("gudrun"));
  assert.deepEqual(marriages.map(u => u.partners.find(id => id !== "gudrun")),
    ["thorvald", "ingun", "father", "thorkell"]);
  assert.deepEqual(marriages.map(u => u.children || []), [[], ["cat"], ["thorleik", "son"], ["gellir"]]);
  const gellir = nodes.find(n => n.id === "gellir");
  assert.match(gellir.locator, /6594–6599, 6622–6640.*Þorkelsson/);
  assert.ok(gellir.refs.some(i => sources[i] === "https://sagadb.org/laxdaela_saga.is#78"));
  const holy = kin.books[0].routes.find(r => r.visits[0].id === "holy/osvif");
  assert.deepEqual(holy.visits.slice(-4).map(v => v.id), ["holy/gellir", "holy/heir", "holy/thorgils", "holy/ari"]);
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
    [["Tongue", "Drangar"], ["Drangar", "Thorness Thing"], ["Micklegarth", "Islefirth"]]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#laxdaela-land?visit=peace%2Fpayment");
  assert.equal(reader.findVisit(land, params.visit).index, 4);
  for (const route of land.books[0].routes) for (const visit of route.visits) {
    assert.ok(visit.locator && visit.note && visit.refs.length);
    for (const { hash } of visit.links || []) checkRoute(reader, board, hash, reader.parseHashRoute(hash).params.item);
  }
});

test("The later journeys distinguish the wreck, Bolli’s homecoming and Gellir’s burial", () => {
  const route = id => land.books[0].routes.find(r => r.visits.some(v => v.id === id));
  const timber = route("timber/wreck"), bolli = route("varangian/return"), gellir = route("pilgrim/burial");
  assert.deepEqual(timber.stops.slice(-3), ["Herdholt · LXXV", "Lea-shaws · Lent", "Bjorn’s isle"]);
  assert.match(timber.visits.at(-1).note, /Skofnung is recovered/);
  assert.deepEqual(bolli.stops.slice(-3), ["Micklegarth", "Islefirth", "Tongue · return"]);
  assert.equal(bolli.visits.at(-2).links[0].hash, "#laxdaela?item=grip");
  assert.deepEqual(gellir.stops, ["Holyfell", "Norway · LXXVIII", "Rome", "Denmark · LXXVIII", "Roskild"]);
  assert.match(gellir.visits.at(-1).note, /Thorkell takes over Holyfell.*Skofnung is lost/);
  assert.match(gellir.visits.at(-1).locator, /LXXVIII · 6634–6642/);
});

test("All three Laxdæla plates fit the library", () => {
  for (const view of [board, kin, land]) {
    assert.equal(view.books[0].title, "Laxdæla Saga");
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
