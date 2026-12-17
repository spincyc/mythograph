const { test } = require("node:test");
const assert = require("node:assert/strict");
const { loadReader, checkRoute } = require("./reader-route");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [sky, time, council] = require("./companion")("seveneves", "seveneves", "seveneves-timeline", "seveneves-council");
const marks = council.geography.spec;
const item = id => marks.find(m => m.id === id);
const event = id => time.geography.events.find(e => e.id === id);

test("Endurance carries the survivors to the Cleft while Rufus stays on Earth", () => {
  const [voyage] = sky.books[0].routes;
  assert.deepEqual(voyage.stops, ["Izzy", "First burn", "High ellipse", "Last perigee", "Reunion", "Cloud edge", "Cleft"]);
  assert.ok(sky.books[0].routes.every(r => !r.stops.includes("Brooks Range")));
  const { lanes, bodies } = sky.geography;
  assert.equal(bodies.filter(b => b.kind === "moon" && !b.name).length, 7);
  assert.deepEqual(lanes[0].points.at(-1), lanes[1].points[0]);
  assert.deepEqual(sky.passages[0].via, lanes[1].points.slice(1, -1));
  assert.match(voyage.visits[0].note, /260 miles up and 2,000 miles south of Rufus/);
  const reader = loadReader();
  const { params } = reader.parseHashRoute("#seveneves?visit=endurance/refuge");
  const { route, index } = reader.findVisit(sky, params.visit);
  assert.equal(route.stops[index], "Cleft");
  checkRoute(reader, time, voyage.visits[0].links[0].hash, "signal");
  checkRoute(reader, council, route.visits[index].links[0].hash, "luisa");
});

test("Luisa takes the eighth seat but has no maternal spoke", () => {
  const women = ["dinah", "ivy", "moira", "tekla", "julia", "aida", "camila", "luisa"];
  const spokes = marks.filter(m => m.mark === "link");
  for (const woman of women) {
    assert.equal(item(woman).mark, "card");
    assert.match(item(woman).locator, /548–549/);
  }
  assert.equal(spokes.length, 7);
  assert.deepEqual(new Set(spokes.map(m => m.from)), new Set(women.slice(0, 7)));
  assert.equal(new Set(spokes.map(m => m.to)).size, 7);
  assert.ok(spokes.every(m => item(m.to).mark === "card"));
  assert.deepEqual(new Set(spokes.map(m => item(m.to).text)),
    new Set(["Ty", "Doc", "Kath Two", "Beled", "Ariane", "Bard", "Memmie"]));
  assert.match(item("memory").note, /Luisa/);
  assert.match(item("proposal").note, /imagines thirteen/);
  assert.equal(item("proposal").line, "dashed");
});

test("Five millennia pass before the meetings, with two reports before the Pingers appear", () => {
  assert.equal(time.geography.scale.segments[0].breakAfter, true);
  assert.equal(event("choices").segment, "ark");
  assert.equal(event("ring").segment, "return");
  assert.match(event("change").note, /successive identities in one Moiran life/);
  const order = ["miners", "burial", "donno", "account", "surf", "seats"].map(id => event(id).readingOrder);
  assert.ok(order.slice(1).every((n, i) => n > order[i]));
  assert.deepEqual(["diggers", "donno", "sonar", "pingers"].map(id => item(id).shape),
    ["circle", "ring", "ring", "circle"]);
  assert.match(time.geography.sources[event("donno").refs[0]], /nicdevera/);
  assert.match(time.geography.sources[event("surf").refs[0]], /Seveneves .*Part Three .*Cal’s portrait/);
  assert.match(time.geography.sources[event("seats").refs[0]], /Epilogue .*Ark Darwin/);
  assert.match(event("seats").note, /Nine.*Sonar.*Einstein/);
  checkRoute(loadReader(), time, "#seveneves-timeline?event=donno", "donno");
});

test("The two round trips change vehicles, and every leg has a cited arrival", () => {
  const routes = sky.books[0].routes;
  const trip = prefix => routes.find(r => r.visits[0].id.startsWith(prefix + "/")).stops;
  assert.deepEqual(trip("ymir").slice(-4), ["L1", "Grigg–Skjellerup", "L1", "Ymir"]);
  assert.equal(trip("caird").at(-1), "Izzy");
  assert.deepEqual(trip("ascent").slice(-2), ["Whip station", "Quarantine"]);
  assert.equal(trip("elevator")[0], "Quarantine");
  assert.equal(trip("coast").at(-1), "Ark Darwin");
  for (const r of routes) {
    assert.ok(r.stops.length >= 3);
    for (const [i, v] of r.visits.entries()) {
      assert.ok(v.note && v.locator && v.refs.length);
      assert.ok(v.refs.every(ref => sky.books[0].sources[ref]));
      if (i) assert.ok(sky.passages.some(p => p.from === r.stops[i - 1] && p.to === v.place));
    }
  }
});

test("Every scene cites its passage and every view fits its library card", () => {
  for (const world of [sky, time, council]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(world)) < plateLimit(world), world.id);
    assert.deepEqual(world.books.map(b => b.title), ["Seveneves"]);
    const g = world.geography;
    const scenes = [...(g.events || []), ...(g.links || []), ...(g.spec || []).filter(m => m.id)];
    for (const scene of scenes) {
      assert.deepEqual(scene.books, ["Seveneves"]);
      assert.ok(scene.locator && scene.note && scene.refs.length);
      assert.ok(scene.refs.every(i => g.sources[i]));
    }
  }
});
