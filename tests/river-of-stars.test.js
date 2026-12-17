const assert = require("node:assert/strict");
const { test } = require("node:test");
const { lintCanon } = require("../tools/lint-canon");
const [board, road, time, kin] = require("./companion")(
  "river-of-stars", "river-of-stars", "river-of-stars-road", "river-of-stars-timeline", "river-of-stars-kin",
);
const mark = id => board.geography.spec.find(m => m.id === id);
const beat = id => time.geography.events.find(e => e.id === id);

test("Wang gives Daiyan six deaths, the publisher all seven", () => {
  assert.equal(board.geography.spec.filter(m => m.mark === "dot").length, 7);
  assert.equal(mark("six").title, "Six by Daiyan");
  assert.equal(mark("seven").title, "All seven by Daiyan");
  assert.deepEqual(mark("six").refs, [0]);
  assert.deepEqual(mark("seven").refs, [1]);
  assert.match(mark("seventh").note, /sixth shot.*Another guard kills.*ironic/);
  assert.equal(mark("two-bowmen").from, "wound");
  assert.equal(mark("two-bowmen").to, "seventh");
  assert.match(mark("reuse").note, /same observer/);
  assert.equal(mark("fifteen").text, "Wang’s account");
  assert.equal(mark("twelve").text, "Some retellings");
});

test("Daiyan’s route links to the wounded man and stops in the forest", () => {
  const [route] = road.books[0].routes;
  assert.equal(route.stops[0], "Shengdu");
  assert.equal(route.stops.at(-1), "Into the forest");
  const stop = route.visits.find(v => v.id === "east/riders");
  assert.deepEqual(stop.links.map(l => l.hash), ["#river-of-stars?item=seventh","#river-of-stars-timeline?event=sixth"]);
  assert.equal(beat("sixth").t, 25);
  assert.equal(beat("guard").t, 27);
  assert.equal(time.geography.links[0].from, "sixth");
  assert.equal(time.geography.links[0].to, "guard");
  assert.deepEqual(lintCanon({ worlds:[board,road,time,kin], chapters:{}, comparisons:{atlases:[]}, tours:{tours:[]} }), []);
});

test("The gibbons keep calling across the interruption in birdsong", () => {
  const span = id => time.geography.spans.find(s => s.track === id);
  assert.equal(span("birds").t1, beat("quiet").t);
  assert.ok(beat("quiet").t < beat("sixth").t && beat("sixth").t < beat("return").t);
  assert.equal(span("gibbons").t0, span("birds").t0);
  assert.equal(span("gibbons").t1, beat("return").t);
  for (const item of [...time.geography.events,...time.geography.links]) {
    assert.deepEqual(item.books, ["River of Stars"]);
    assert.ok(item.locator && item.refs.length);
  }
});

test("The two sons who leave for the woods belong to different households", () => {
  const { nodes, edges } = kin.geography;
  assert.deepEqual(nodes.filter(n=>n.solid).map(n=>n.id), ["daiyan","missing"]);
  assert.deepEqual(edges.filter(e=>e.from==="yuan").map(e=>e.to), ["tzu","daiyan"]);
  assert.deepEqual(edges.filter(e=>e.from==="watchman").map(e=>e.to), ["missing","bian","pan"]);
  assert.match(nodes.find(n=>n.id==="pan").note, /threat.*Ziji.*remains open/);
});

test("The wounded man and the last target are different people", () => {
  const dots = board.geography.spec.filter(m => m.mark === "dot");
  assert.deepEqual(dots.map(m => m.id), ["shot-1", "shot-2", "shot-3", "shot-4", "shot-5", "shot-7", "shot-6"]);
  assert.equal(mark("shot-6").tint, mark("seventh").tint);
  assert.equal(mark("shot-7").tint, mark("six").tint);
  assert.match(mark("shot-6").locator, /25, 27/);
  assert.deepEqual(mark("father").refs, [2]);
  assert.match(mark("father").note, /without assigning a number/);
});

test("The peony relay, Shan and the Wei garden visitors have distinct journeys", () => {
  const { routes } = road.books[0];
  const path = id => routes.find(r => r.visits[0].id.startsWith(id + "/")).stops;
  assert.deepEqual(path("relay"), ["Yenling", "Six post stations", "Hanjin"]);
  assert.ok(path("lin").includes("Painted gazebo"));
  assert.ok(!path("lin").includes("Peony island"));
  assert.deepEqual(path("wei"), ["Wei garden", "Pond", "Peony island"]);
  const visits = routes.flatMap(r => r.visits);
  assert.equal(new Set(visits.map(v => v.id)).size, visits.length);
  for (const v of visits) assert.ok(v.locator && v.refs.length, v.id);
});

test("Gaps preserve the unseen ride to Guan and Pan’s circuit outside the yard", () => {
  const gap = (from, to) => road.passages.find(p => p.from === from && p.to === to).break;
  assert.match(gap("Five riders", "Guan Family Village"), /dispatch/);
  assert.match(gap("Fence", "Front door"), /unseen/);
  const arrivals = road.books[0].routes.filter(r => r.stops.includes("Guan Family Village"));
  assert.deepEqual(arrivals.map(r => r.visits.at(-1).id), ["inquiry/guan"]);
});

test("Shan has a late brother and the text leaves Mah’s mother unnamed", () => {
  const { unions, edges } = kin.geography;
  const pair = (a, b) => unions.find(u => u.partners.includes(a) && u.partners.includes(b));
  assert.deepEqual(pair("kuo", "linmother").children, ["linson", "shan"]);
  assert.equal(pair("shan", "wai").kind, "marriage");
  assert.equal(unions.filter(u => u.partners.includes("chen")).length, 2);
  assert.ok(unions.every(u => !u.children?.includes("mah")));
  assert.deepEqual(edges.filter(e => e.to === "mah").map(e => e.from), ["chen"]);
});

test("The festival follows a flash forward and the Chunyu reading ends before the report", () => {
  const link = (from, to) => time.geography.links.find(l => l.from === from && l.to === to);
  assert.equal(link("woods", "walk").kind, "time-jump");
  assert.equal(link("march", "walk").kind, "retrograde");
  assert.equal(link("letter", "restraint").kind, "causal");
  assert.equal(link("patrol", "resolve").kind, "convergence");
  assert.equal(beat("resolve").date, "After Pan returns");
  assert.match(time.books[0].limits, /before Pan reports/);
});

test("The continuation after the reading in VIII follows the men back to their weapons", () => {
  const escape = road.books[0].routes.find(r => r.visits[0].id === "breakout/room");
  assert.deepEqual(escape.stops, ["Shao house", "Cordon", "North edge", "Turn east", "Hidden weapons"]);
  assert.ok(escape.visits.every(v => v.locator.startsWith("VIII") && v.locator.includes("AST")));
  assert.ok(beat("escape").t > beat("resolve").t);
  assert.ok(beat("escape").t < beat("hire").t);
});

test("The southern succession changes both the throne and the ministry", () => {
  const node = id => kin.geography.nodes.find(n => n.id === id);
  assert.equal(node("chizu").epithet, "Son and heir");
  assert.match(node("jen").note, /ninth son is the emperor/);
  assert.match(node("hsien").note, /prime minister to Zhizeng/);
  assert.ok(beat("retire").t < beat("prince").t && beat("prince").t < beat("minister").t);
  assert.deepEqual(kin.geography.unions.find(u => u.id === "peng-husband").children, ["zhili", "younger", "conscribed"]);
});

test("Later accounts distinguish two archer stories and leave the last cup unresolved", () => {
  assert.match(mark("lead").locator, /^X ·/);
  assert.match(mark("seven-told").locator, /^XVI ·/);
  assert.match(mark("cup").locator, /^XXX ·/);
  assert.match(mark("cup").note, /never sees Daiyan drink/);
  assert.equal(mark("rivals").from, "statue");
  assert.equal(mark("rivals").to, "fox");
  assert.ok(beat("cell").t < beat("cup").t && beat("cup").t < beat("song").t);
  assert.equal(time.geography.events.at(-1).id, "song");
});
