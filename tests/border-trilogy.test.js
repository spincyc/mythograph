const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { review } = require("../tools/review");
const diagram = require("../atlas/render/diagram");

const ids = ["border-trilogy", "border-trilogy-timeline", "border-trilogy-itinerary"];
const { worlds } = compile({ ids });
const sheet = id => worlds.find(w => w.id === id);

test("Billy and John Grady share Cross Fours Ranch in 1952 across all three views", () => {
  const cities = sheet("border-trilogy").books.find(b => b.title === "Cities of the Plain");
  for (const rider of ["Billy Parham", "John Grady Cole"]) {
    assert.equal(cities.routes.find(r => r.name === rider).stops[0], "Cross Fours Ranch (McGovern)");
  }
  const event = sheet("border-trilogy-timeline").geography.events.find(e => e.id === "bt-cross-fours");
  assert.equal(event.date, "1952");
  assert.deepEqual(event.actors, ["billy", "johngrady"]);

  const [id, query] = "#border-trilogy-itinerary?item=s11-cross-fours-converge".slice(1).split("?");
  const world = sheet(id);
  const g = world.geography;
  const dynamicView = Object.fromEntries(new URLSearchParams(query));
  const geom = diagram.prepare(g, dynamicView);
  diagram.buildScene(world.styles.parchment, g, geom, world, { dynamicView });
  const stop = geom.hitById.get(dynamicView.item);
  assert.match(stop.title, /Cross Fours Ranch/);
  assert.match(stop.note, /Billy Parham and John Grady Cole/);
  assert.equal(g.dynamic.scrubber.stops[stop.meta.step].id, stop.id);
});

test("the Border Trilogy map, timeline and itinerary clear visual review", () => {
  const severe = ["Bare ground", "Small type", "Mostly estimates", "Crowded corner", "Nothing to read"];
  assert.deepEqual(worlds.flatMap(review).filter(f => f.level === "must" || severe.includes(f.kind)), []);
});
