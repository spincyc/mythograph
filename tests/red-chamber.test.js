const assert = require("node:assert/strict");
const { test } = require("node:test");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [hearing, kin, garden] = require("./companion")("red-chamber", "red-chamber", "red-chamber-kin", "red-chamber-garden");

test("The wedding hour joins the scenes, but no cry reaches the bridal chamber", () => {
  const marks = hearing.geography.spec;
  const find = id => marks.find(m => m.id === id);
  const reader = loadReader();
  checkRoute(reader, hearing, "#red-chamber?item=unheard", "unheard");
  assert.match(find("unheard").note, /too far.*hear the weeping/);
  assert.match(find("music").note, /never trace the sound/);
  assert.equal(find("music").line, "dotted");
  assert.match(find("hour").note, /no way to match the instant/);
  assert.match(find("veil").note, /repeated questions before Xiren/);
  assert.match(find("news").note, /Baochai tells Baoyu outright/);
  assert.match(find("return").note, /Only now.*deathbed/);
  for (const id of ["music", "unheard", "hour", "news", "return"]) {
    const m = find(id);
    assert.match(decodeURI(hearing.geography.sources[m.refs[0]]), /程甲本）\/九十八$/);
  }
  assert.deepEqual(marks.filter(m => m.mark === "link" && typeof m.from === "string").map(m => [m.from,m.to]),
    [["xiren","news"],["news","return"],["return","coffin"]]);
});

test("Daiyu and Baochai are Baoyu’s cousins through different parents", () => {
  checkRoute(loadReader(), kin, "#red-chamber-kin?node=baochai", "baochai");
  const { unions, edges } = kin.geography;
  const parents = child => unions.find(u => u.children?.includes(child)).partners;
  assert.deepEqual(parents("daiyu"), ["ruhai","min"]);
  assert.deepEqual(parents("baoyu"), ["zheng","wang"]);
  assert.deepEqual(parents("min"), parents("zheng"));
  assert.deepEqual(edges.map(e=>[e.from,e.kind,e.to]), [["wang","kin","aunt"],["aunt","parent","baochai"]]);
  assert.deepEqual(unions.filter(u=>u.partners.includes("baoyu")).map(u=>u.partners), [["baoyu","baochai"]]);
});

test("The bearers change inside Rongguo and the later visit follows a break", () => {
  const [arrival, ...rest] = garden.books[0].routes;
  assert.deepEqual(arrival.stops, ["Ningguo","Rongguo","West corner gate","Hanging-flower gate"]);
  const [ning,rong,west] = arrival.stops.map(place=>garden.places.settlements[place][0]);
  assert.ok(ning > rong && rong > west);
  assert.equal(garden.geography.allEstimated, true);
  assert.deepEqual(garden.passages.filter(p=>p.break).map(p=>[p.from,p.to,p.directed]), [
    ["West corner gate","Hanging-flower gate",true],
    ["Bridal chamber","Xiaoxiang Lodge",true],
  ]);
  const later = rest.pop();
  assert.deepEqual(later.stops, ["Bridal chamber","Xiaoxiang Lodge"]);
  assert.match(later.note, /after Baochai has told him/);
  assert.deepEqual(rest.map(r=>r.stops), [
    ["Hengwu"],["Xiaoxiang Lodge"],["Zhuijin Tower"],["Qiuyan study"],
    ["Liaofeng"],["Rice Fragrance Village"],["Yihong Court"],
  ]);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#red-chamber-garden?visit=garden%2Fyan");
  const { route, index } = reader.findVisit(garden,params.visit);
  assert.equal(route, rest[3]);
  assert.match(route.visits[index].note,/秋掩書齋.*秋爽齋.*cannot establish that she moved/);
  assert.match(rest[5].visits[0].note, /澣葛山莊 to 稻香村.*Only in chapter 23/);
  for (const r of garden.books[0].routes) for (const v of r.visits) for (const link of v.links) {
    checkRoute(reader, hearing, link.hash, reader.parseHashRoute(link.hash).params.item);
  }
});

test("The Red Chamber companions share one book and stay within print budgets", () => {
  for (const w of [hearing, kin, garden]) {
    assert.deepEqual(w.books.map(b=>b.title), ["Dream of the Red Chamber"]);
    assert.ok(Buffer.byteLength(renderThumbSVG(w)) < plateLimit(w), w.id);
  }
});
