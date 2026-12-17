const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { plateLimit, renderThumbSVG } = require("../tools/build");
const [board, map, timeline, family] = require("./companion")("three-kingdoms",
  "three-kingdoms", "three-kingdoms-land", "three-kingdoms-timeline", "three-kingdoms-kin");

test("Xian leaves alive before Chengdu hears of his death", () => {
  const marks = new Map(board.geography.spec.filter(m => m.id).map(m => [m.id, m]));
  assert.match(marks.get("shanyang").note, /mounts a horse/);
  assert.match(marks.get("rumour").note, /hearsay/);
  assert.equal(marks.get("rumour-mourning").line, "dotted");
  assert.equal(marks.get("mourning-shu").to, "shu");
  for (const [from, to] of [["wei", "jin"], ["jin", "wei"]]) {
    const pair = marks.get(from + "-" + to);
    assert.equal(pair.onFocus, from);
    assert.match(pair.locator, /80 and 119/);
  }
  checkRoute(loadReader(), board, "#three-kingdoms?item=rumour", "rumour");
});

test("two arrivals in Chengdu distinguish an untold road from a returning coffin", () => {
  const passage = (from, to) => map.passages.find(p => p.from === from && p.to === to);
  const news = passage("Luoyang", "Chengdu");
  assert.match(news.break, /Chapter 80/);
  assert.ok(!news.via && !news.mode);
  assert.ok(passage("Wuzhang plains", "Chengdu").via.length);
  const reader = loadReader();
  const { route, index } = reader.findVisit(map, "news/mourning");
  const visit = route.visits[index];
  assert.equal(visit.place, "Chengdu");
  checkRoute(reader, timeline, visit.links[0].hash, "rumour");
  for (const route of map.books[0].routes) {
    for (const stop of route.visits) {
      assert.equal(stop.refs[0], 0);
      for (const target of stop.links) checkRoute(reader, timeline, target.hash);
    }
  }
});

test("the chronicle separates the four turns of chapter 80 and the two endings", () => {
  const { events, links } = timeline.geography;
  const selected = require("../research/expansion-v2/three-kingdoms.json").timeline.events;
  const ids = selected.map(e => e.id);
  assert.deepEqual(events.filter(e => ids.includes(e.id)).map(e => e.id), ids);
  assert.deepEqual(events.filter(e => e.date === "Chapter 80").map(e => e.id), ["wei", "duke", "rumour", "shu"]);
  const time = id => events.find(e => e.id === id).t;
  assert.ok(time("quan") < time("wu") && time("jin") < time("end"));
  for (const mark of [...events, ...links]) {
    assert.deepEqual(mark.books, [board.title]);
    assert.match(mark.locator, /^Chapter/);
    assert.deepEqual(mark.refs, [0]);
  }
});

test("the oath, the chancellor’s charge and descent have different meanings", () => {
  const { edges } = family.geography;
  const relation = (a, b) => edges.find(e => e.from === a && e.to === b)?.kind;
  const member = key => family.geography.nodes.find(n => n.id === key);
  assert.equal(member("bei").generation, member("guan").generation);
  assert.equal(member("bei").generation, member("fei").generation);
  assert.equal(member("shan").generation, member("bei").generation + 1);
  assert.equal(member("liang").generation, undefined);
  assert.ok(family.geography.nodes.every(n => n.eraOrders?.length));
  assert.equal(relation("guan", "bei"), "bond");
  assert.equal(relation("liang", "shan"), "bond");
  assert.equal(relation("bei", "shan"), "parent");
  assert.equal(relation("ce", "quan"), "kin");
  assert.equal(relation("he", "hao"), "parent");
  assert.equal(relation("xiu", "hao"), undefined);
  checkRoute(loadReader(), family, "#three-kingdoms-kin?node=shan", "shan");
});

test("Guan Yu keeps Xiakou while Lu Su meets Liu Bei at Jiangxia", () => {
  const event = key => timeline.geography.events.find(e => e.id === key);
  assert.equal(event("refuge").name, "Refuge at Jiangxia");
  assert.match(event("refuge").note, /Xiakou.*Guan Yu stays/);
  assert.match(event("mission").note, /leaves Jiangxia/);
  assert.ok(event("refuge").t < event("mission").t);
});

test("Liu Shan meets two different coffins at Chengdu", () => {
  const reader = loadReader();
  const emperor = reader.findVisit(map, "last/home");
  const chancellor = reader.findVisit(map, "coffin/welcome");
  assert.deepEqual(emperor.route.stops, ["Chengdu", "Baidicheng", "Xiaoting", "Baidicheng", "Chengdu"]);
  assert.match(emperor.route.visits[emperor.index].locator, /Chapter 85/);
  assert.equal(chancellor.route.stops[chancellor.index], "Chengdu");
  assert.match(chancellor.route.visits[chancellor.index].locator, /Chapter 105/);
});

test("the Wei throne crosses branches and a Sima son has two fathers", () => {
  const { nodes, edges, unions } = family.geography;
  const relation = (a, b) => edges.find(e => e.from === a && e.to === b)?.kind;
  assert.equal(relation("guo", "rui"), "foster");
  assert.equal(relation("rui", "fang"), "adoptive");
  assert.equal(relation("shi", "you"), "adoptive");
  assert.deepEqual(unions.find(u => u.id === "zhao-wang").children, ["you", "yan"]);
  assert.match(nodes.find(n => n.id === "yu").note, /chapter 106.*chapter 114/);
  const reader = loadReader();
  const { route } = reader.findVisit(family, "wei/adoption");
  assert.deepEqual(route.stops, ["Cao Pi", "Cao Rui", "Cao Fang", "Cao Mao", "Cao Huan"]);
  for (const path of family.books[0].routes) {
    for (const visit of path.visits || []) {
      for (const target of visit.links) checkRoute(reader, timeline, target.hash);
    }
  }
});

test("the four Three Kingdoms plates fit the library", () => {
  for (const view of [board, map, timeline, family]) assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
});
