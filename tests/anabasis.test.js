const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkRoute, loadReader } = require("./reader-route");
const { prepare } = require("../atlas/render/timeline-layout");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [coast, timeline, itinerary] = require("./companion")(
  "anabasis", "anabasis", "anabasis-timeline", "anabasis-itinerary",
);
const [voyage, scenes] = coast.books[0].routes;
const { events, links } = timeline.geography;
const { samples } = itinerary.geography.spec;

test("The Iris and Halys enter the sea on the earlier leg, above the unscaled comparison", () => {
  const { coast: shores, rivers, ridges, hills } = coast.land;
  const [edge] = coast.geography.panels.y;
  for (const layer of [shores, rivers, ridges, hills]) {
    assert.ok(layer.length && layer.flat().every(([, y]) => y <= edge));
  }
  const sites = coast.places.settlements;
  const [west, east] = [sites.Harmene[0], sites.Cotyora[0]];
  const mouths = rivers.map(r => r.at(-1)).filter(([x]) => west < x && x < east);
  assert.equal(mouths.length, 2);
  for (const name of ["Iris", "Halys"]) {
    const [x, y] = coast.places.titles[name];
    assert.ok(mouths.some(([mx, my]) => Math.hypot(mx - x, my - y) < 55));
  }
  assert.match(voyage.visits.find(v => v.id === "coast/three").note, /Dakyns.*earlier leg/);
});

test("Cerasus has two candidates and no journey assigned to either", () => {
  const sites = coast.places.settlements;
  const candidates = ["Cerasus east?", "Cerasus west?"];
  const xs = ["Trapezus", ...candidates, "Cotyora"].map(name => sites[name][0]);
  assert.deepEqual(xs, [...xs].sort((a, b) => b - a));
  assert.ok(candidates.every(name => !voyage.stops.includes(name)));
  assert.ok(coast.passages.some(p => p.from === "Trapezus" && p.to === "Cotyora" && p.break && !p.via));
  assert.equal(sites["At Cerasus"].at(-1), "illustrated");
  assert.ok(coast.passages.filter(p => scenes.stops.includes(p.from)).every(p => p.break));
});

test("Only the two musters have widths, with both Greek arms in the first", () => {
  const bars = coast.geography.structures.filter(s => s.hatch && s.points.length === 4);
  const widths = bars.map(s => s.points[1][0] - s.points[0][0]);
  assert.deepEqual(widths.map(w => Math.round(10400*w/widths[0])), [10400, 2500, 8600]);
  assert.equal(bars[0].points[0][0], bars[2].points[0][0]);
  assert.deepEqual(bars[0].points[1], bars[1].points[0]);
  const reader = loadReader();
  const ship = reader.findVisit(coast, "reading/ship");
  assert.equal(ship.route, scenes);
  assert.match(scenes.visits[ship.index].note, /overlap/);
  const review = scenes.visits.find(v => v.id === "reading/review");
  assert.match(review.note, /Some passengers may/);
  assert.match(review.note, /cannot recover.*death toll/);
  checkRoute(reader, timeline, review.links[0].hash, "review");
  checkRoute(reader, itinerary, review.links[1].hash, "halt");
});

test("The guest precedes departure, the story of his invitation follows the seizure", () => {
  const x = projection => {
    const { eventById } = prepare(timeline.geography, { projection });
    return id => eventById.get(id).at[0];
  };
  const story = x("story"), pages = x("reading");
  assert.ok(story("guest") < story("oracle") && story("oracle") < story("departure"));
  assert.ok(pages("seized") < pages("guest") && pages("guest") < pages("elected"));
  assert.match(events.find(e => e.id === "oracle").note, /rebukes/);
  for (const order of [story, pages]) {
    assert.ok(order("death") < order("sunrise"));
    assert.ok(order("front") < order("rear") && order("rear") < order("shore"));
    assert.ok(order("ship") < order("review") && order("review") < order("again"));
  }
  checkRoute(loadReader(), timeline, "#anabasis-timeline?preset=pages", "pages");
});

test("The passengers appear on both sides of the review without a dated arrival", () => {
  const stays = samples.filter(s => s.end !== undefined);
  assert.deepEqual(stays.map(s => [s.place, s.unit, s.end - s.position]),
    [["Cerasus", "day", 10], ["Cotyora", "day", 45], ["Harmene", "day", 5]]);
  assert.equal(new Set(stays.map(s => s.panelId)).size, 3);
  const afloat = samples.filter(s => s.travelerId === "passengers");
  assert.deepEqual(afloat.map(s => s.kind), ["departure", "departure"]);
  assert.ok(afloat[0].order < stays[0].order && stays[0].order < afloat[1].order);
  assert.match(stays[0].note, /8,600 under arms/);
  for (const mark of [...events, ...links, ...samples]) {
    assert.deepEqual(mark.books, ["Anabasis"]);
    assert.match(mark.locator, /^[IVX]+\.[IVX]+ · L\d+/);
    assert.deepEqual(mark.refs, [0]);
  }
  for (const view of [coast, timeline, itinerary]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
  }
});
