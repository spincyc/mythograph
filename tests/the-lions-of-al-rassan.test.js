const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const [map, time, kin, board] = require("./companion")(
  "the-lions-of-al-rassan", "the-lions-of-al-rassan", "the-lions-of-al-rassan-timeline",
  "the-lions-of-al-rassan-kin", "the-lions-of-al-rassan-testimony",
);
const { anchors } = require("../data/the-lions-of-al-rassan/map.json");
const index = items => Object.fromEntries(items.filter(i => i.id).map(i => [i.id, i]));
const events = index(time.geography.events), marks = index(board.geography.spec);
const [ride] = map.books[0].routes;

test("Garcia’s charge stops short of the wall and never reaches the southern pasture", () => {
  assert.deepEqual(ride.stops, ["Western wood", "By the pool", "The pit", "Wood’s edge", "Wet grass"]);
  assert.deepEqual(map.land.roads[0].points.at(-1), anchors.halt);
  assert.deepEqual(map.places.settlements["Wet grass"].slice(0, 2), anchors.halt);
  assert.ok(anchors.wood[0] < anchors.edge[0] && anchors.edge[0] < anchors.halt[0]);
  assert.ok(anchors.halt[0] < anchors.wall[0]);
  assert.equal(anchors.halt[1], anchors.wall[1]);
  assert.equal(anchors.wall[0], anchors.pasture[0]);
  assert.ok(anchors.pasture[1] > anchors.wall[1]);
  assert.equal(map.books[0].routes.length, 1);
  assert.equal(ride.visits.at(-1).id, "garcia/halt");
  assert.match(ride.visits.at(-1).note, /walk towards the wall under guard/);
  assert.equal(ride.visits.at(-1).links[0].hash, "#the-lions-of-al-rassan-testimony?item=walls");
});

test("The Duric and Jaloña frame Valledo in the inset, clear of the level ranch approach", () => {
  const { coast, lakes, rivers, hills, ridges, roads } = map.land;
  const [left, top, width, height] = map.places.regions.Valledo;
  const inside = ([x, y]) => x >= left && x <= left + width && y >= top && y <= top + height;
  const [grassland] = map.places.titles["Grasslands of Valledo"];
  assert.equal(coast.length, 0);
  assert.equal(ridges.length, 0);
  assert.equal(rivers.length, 1);
  assert.ok(hills.length > 0);
  assert.ok(rivers.flat().every(point => inside(point) && point[0] < grassland));
  assert.ok(hills.flat().every(point => inside(point) && point[0] > grassland));
  assert.ok(roads[0].points.every(point => !inside(point)));
  assert.equal(lakes.length, 1);
  assert.ok(lakes[0].every(point => point[1] > anchors.pool[1] && !inside(point)));
  assert.match(ride.visits.at(-1).note, /two hollows/);
});

test("Miranda can question the direction. Only the reader gets the private plan and the order", () => {
  const links = Object.values(marks).filter(m => m.mark === "link");
  assert.deepEqual(links.filter(m => m.to === "walls").map(m => m.from), ["horses", "charge"]);
  assert.deepEqual(links.filter(m => m.onFocus).map(m => [m.from, m.to, m.onFocus]),
    [["thought", "reader", "reader"], ["order", "reader", "reader"]]);
  assert.equal(marks.walls.locator, "Chapter 5 · ¶65–68");
  assert.equal(marks.order.locator, "Chapter 5 · ¶28–31");
  assert.equal(marks.judgment.line, "dashed");
  assert.ok(links.every(l => l.to !== "judgment" && l.from !== "judgment"));
  assert.equal(ride.visits.at(-2).links[0].hash, "#the-lions-of-al-rassan-testimony?item=reader");
});

test("The two mentions of a wet boot bracket the journey to the wood", () => {
  assert.equal(time.geography.warp.mode, "narrative");
  assert.ok(events.boot.order < events.parazor.order && events.parazor.order < events.rain.order);
  assert.ok(events.parazor.t < events.boot.t);
  assert.equal(events.boot.t, events.rain.t);
  assert.deepEqual(time.geography.links.map(l => [l.from, l.to]), [["boot", "rain"]]);
  assert.equal(ride.visits[0].links[0].hash, "#the-lions-of-al-rassan-timeline?event=rain");
  assert.match(events.four.note, /sends four men/);
  assert.match(events.two.note, /decides against it/);
  assert.match(events.report.note, /may report/);
  assert.ok(events.rain.t < events.order.t && events.order.t < events.halt.t && events.halt.t < events.question.t);
  assert.equal(time.geography.events.at(-1).id, "west");
});

test("The cousin and brother are kin. The questioner belongs to the other family", () => {
  const { unions, edges, nodes } = kin.geography;
  assert.equal(unions.length, 1);
  assert.deepEqual(unions[0].partners, ["miranda", "rodrigo"]);
  assert.deepEqual(unions[0].children, ["fernan", "diego"]);
  assert.deepEqual(edges.map(e => [e.from, e.to, e.kind]), [
    ["parazor", "garcia", "kin"], ["garcia", "constable", "kin"], ["miranda", "garcia", "bond"],
  ]);
  assert.equal(index(nodes).miranda.generation, index(nodes).garcia.generation);
  assert.ok([...unions, ...edges].every(relation => relation.note.startsWith("Chapter 5 · ¶")));
});

test("Each Rancho Belmonte reading points to the chapter 5 extract", () => {
  for (const sheet of [map, time, kin, board]) {
    assert.ok(Buffer.byteLength(renderThumbSVG(sheet)) < plateLimit(sheet));
    assert.deepEqual(sheet.geography.sources, ["https://brightweavings.com/lions-2/"]);
    assert.deepEqual(sheet.books[0].sources, sheet.geography.sources);
  }
  for (const item of [...ride.visits, ...Object.values(events), ...time.geography.links,
    ...kin.geography.nodes, ...kin.geography.vignettes, ...Object.values(marks)]) {
    assert.match(item.locator, /^Chapter 5 · ¶\d+/);
    assert.deepEqual(item.refs, [0]);
    assert.ok(item.note);
  }
  for (const item of [...Object.values(events), ...time.geography.links, ...Object.values(marks)]) {
    assert.deepEqual(item.books, ["The Lions of Al-Rassan"]);
  }
});
