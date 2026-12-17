const assert = require("node:assert/strict");
const { test } = require("node:test");
const { renderThumbSVG, plateLimit } = require("../tools/build");
const { heightAt } = require("../tools/kit/shapes");
const [map, time, kin, watch] = require("./companion")(
  "all-the-seas-of-the-world", "all-the-seas-of-the-world", "all-the-seas-of-the-world-timeline",
  "all-the-seas-of-the-world-kin", "all-the-seas-of-the-world-watch",
);
const keyed = rows => Object.fromEntries(rows.filter(row => row.id).map(row => [row.id, row]));
const marks = keyed(watch.geography.spec);
const events = keyed(time.geography.events);

test("The rocky strand flanks the Majriti landing without extending inland", () => {
  const { coast, hills, rivers, ridges } = map.land;
  const shore = coast[0].slice(1, -1); // Omit the two corners closing the land to the south.
  const [beach, waterline] = map.places.settlements["Majriti beach"];
  assert.equal(heightAt(shore, beach), waterline);
  assert.ok(hills.some(line => line.every(([x]) => x < beach)));
  assert.ok(hills.some(line => line.every(([x]) => x > beach)));
  for (const line of hills) for (const [x, y] of line) {
    const inland = y - heightAt(shore, x);
    assert.ok(inland > 0 && inland < 35);
    assert.ok(Math.abs(x - beach) > 80);
  }
  assert.deepEqual(rivers, []);
  assert.deepEqual(ridges, []);
});

test("The view from the Silver Wake stops offshore and resumes with the boat’s return", () => {
  const [out, rider, back, wake] = map.books[0].routes;
  assert.deepEqual(out.stops, ["Silver Wake", "Last glimpse", "Majriti beach"]);
  assert.deepEqual(rider.stops, ["Majriti beach", "Al-Siyab rides off"]);
  assert.deepEqual(back.stops, ["Majriti beach", "One man returns", "Silver Wake"]);
  assert.deepEqual(wake.stops, ["Silver Wake", "East under lights"]);
  const last = out.visits[1];
  assert.equal(last.id, "boat/sight");
  assert.equal(last.links[0].hash, "#all-the-seas-of-the-world-watch?item=sight");
  assert.equal(last.locator, marks.sight.locator);
  assert.equal(marks.sight.locator, "Chapter I · unit 45");
  const direct = watch.geography.spec.filter(m => m.from === "rafel");
  assert.deepEqual(direct.map(m => m.to), ["sight", "fast"]);
  assert.equal(marks["rafel-fast"].onFocus, "rafel");
  for (const route of map.books[0].routes) for (const v of route.visits) {
    for (const link of v.links) assert.ok(marks[link.hash.split("?item=")[1]]);
  }
});

test("Four passengers land, one rows back and both onward journeys remain plans", () => {
  const landed = watch.geography.spec.filter(m => m.from?.endsWith("-out")).map(m => m.to);
  assert.deepEqual(landed, ["rower", "ghazzali", "third", "nadia"]);
  const next = id => watch.geography.spec.find(m => m.from === id).to;
  assert.deepEqual(landed.map(next), ["fast", "ride", "pair", "pair"]);
  assert.deepEqual(watch.geography.spec.filter(m => m.mark === "link" && m.line === "dashed").map(m => m.to),
    ["detour", "road"]);
  assert.match(marks.synopsis.locator, /Publisher/);
});

test("The account from the rail comes later but describes an earlier crossing", () => {
  assert.ok(events.land.t > events.sight.t && events.land.order < events.sight.order);
  assert.ok(events.ride.order < events.row.order && events.gone.order > events.row.order);
  assert.equal(events.ride.t, events.gone.t);
  assert.ok(events.row.t < events.fast.t && events.fast.t < events.order.t);
  for (const row of [...time.geography.events, ...time.geography.links, ...Object.values(marks)]) {
    assert.ok(row.locator && row.note);
    assert.deepEqual(row.refs, [0]);
    assert.deepEqual(row.books, [map.title]);
  }
});

test("Rafel’s two dependants have no descent line or inferred marriage", () => {
  const {edges, unions, nodes} = kin.geography;
  assert.deepEqual(unions, []);
  assert.deepEqual(edges.filter(e => e.kind === "parent").map(e => [e.from, e.to]), [["parents", "rafel"]]);
  assert.equal(edges.find(e => e.to === "children").kind, "bond");
  assert.match(keyed(nodes).children.note, /parentage/);
  assert.equal(edges.find(e => e.to === "nadia").kind, "bond");
});

test("All four views of the landing fit the library", () => {
  for (const view of [map, time, kin, watch]) assert.ok(Buffer.byteLength(renderThumbSVG(view)) < plateLimit(view));
});
