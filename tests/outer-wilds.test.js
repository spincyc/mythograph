const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { compile } = require("../tools/data");
const { legs, position } = require("../atlas/journeys");

const [world] = compile({ spec: path.resolve(__dirname, "../data/outer-wilds/map.json") }).worlds;
const route = name => world.books[0].routes.find(r => r.name === name);

test("the eight events use one unit per second from waking to collapse", () => {
  const marks = Object.entries(world.places.titles)
    .filter(([text]) => /^\d+(:\d\d)?$/.test(text))
    .sort((a, b) => a[1][0] - b[1][0]);
  assert.deepEqual(marks.map(([text]) => text), ["0", "2", "5", "7:50", "11:30", "20", "20:35", "22"]);
  const [, [start, baseline]] = marks[0];
  for (const [time, [x, y]] of marks) {
    const [minutes, seconds = 0] = time.split(":").map(Number);
    assert.equal(x - start, minutes * 60 + seconds, time);
    assert.equal(y, baseline);
  }
});

test("the last loop draws every leg from the village to the Eye through the Vessel", () => {
  const last = route("The last loop");
  assert.equal(last.major, true);
  assert.deepEqual(last.stops, ["Timber Hearth", "Ash Twin", "Ash Twin Project", "Dark Bramble", "The Vessel", "The Eye"]);
  const paths = legs(world, last);
  assert.equal(paths.length, 5);
  paths.forEach((points, i) => {
    assert.deepEqual(points[0], position(world, last.stops[i]));
    assert.deepEqual(points.at(-1), position(world, last.stops[i + 1]));
  });
});

test("the third pod's survivors reach the grave and go no farther", () => {
  for (const pod of ["Escape Pod 1", "Escape Pod 2", "Escape Pod 3"])
    assert.deepEqual(route(pod).stops, ["The Vessel", pod]);
  assert.deepEqual(route("Shelter under the ice").stops, ["Escape Pod 1", "Old Settlement", "Hanging City", "Black Hole Forge"]);
  assert.deepEqual(route("Below the canyon").stops, ["Escape Pod 2", "Sunless City", "High Energy Lab"]);
  assert.deepEqual(route("The nearer signal").stops, ["Escape Pod 3", "Nomai Grave"]);
});

test("the mine, comet, pilgrimage and falling rock have different destinations", () => {
  assert.deepEqual(route("The ore").stops, ["Nomai mines", "Hollow’s Lantern", "Ash Twin"]);
  assert.deepEqual(route("The comet’s crew").stops, ["Gravity cannon", "Frozen shuttle", "Ruptured core"]);
  assert.deepEqual(route("The pilgrims").stops, ["Tower of Quantum Trials", "Lakebed Cave", "Tower of Quantum Knowledge", "Quantum Moon"]);
  assert.deepEqual(route("A piece of Brittle Hollow").stops, ["Brittle Hollow’s crust", "Black hole", "White hole"]);
});

test("three of the eight masks around the Ash Twin core are lit", () => {
  const [cx, cy] = position(world, "Ash Twin Project");
  const ring = world.geography.structures.filter(s => s.points.every(([x, y]) => {
    const r = Math.hypot(x - cx, y - cy);
    return r > 19 && r < 45;
  }));
  // Each horned mask has fourteen vertices. A four-point star marks an active link.
  assert.equal(ring.filter(s => s.points.length === 14).length, 8);
  assert.equal(ring.filter(s => s.points.length === 8).length, 3);
});
