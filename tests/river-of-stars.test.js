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
