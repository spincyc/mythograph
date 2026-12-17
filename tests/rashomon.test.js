const test = require("node:test");
const assert = require("node:assert/strict");
const { compile } = require("../tools/data");
const { breakBefore, legs, position } = require("../atlas/journeys");

const { worlds: [sheet] } = compile({ spec: require.resolve("../data/rashomon/map.json") });
const { routes } = sheet.books[0];
const [bandit, wife, husband, woodcutter, walk, fall] = routes;

test("Rashomon pairs different accounts on the release and on the weapon, leaving Masago’s gap open", () => {
  const { titles } = sheet.places;
  const claims = ["Who freed him", "Who killed him", "With what", "Where is the dagger"].map(heading =>
    Object.entries(titles)
      .filter(([, [x, y]]) => x === titles[heading][0] && y > titles[heading][1])
      .sort(([, a], [, b]) => a[1] - b[1]).map(([name]) => name));
  assert.deepEqual(claims, [
    ["The bandit", "Masago", "Tajomaru, later", "His wife"],
    ["Tajomaru", "Unknown", "Himself", "The outlaw"],
    ["Sword", "Dagger", "Her dagger", "His sword"],
    ["He forgot about it", "In the body", "when she woke", "Someone took it", "He will not say"],
  ]);
  assert.match(wife.note, /faints/);
  assert.match(husband.visits.at(-1).note, /cannot tell who/);
  assert.match(woodcutter.visits.at(-1).note, /accuses/);
});

test("the four accounts of the dagger stay on separate leaves and end at the four blades", () => {
  const ink = bandit.tint;
  const shapes = sheet.geography.structures;
  const blades = shapes.filter(s => s.tint === ink);
  assert.equal(blades.length, 4);
  for (const [i, route] of [bandit, wife, husband, woodcutter].entries()) {
    const path = legs(sheet, route).flat();
    const x0 = 40 + i * 334;
    assert.ok(path.length && path.every(([x, y]) => x > x0 && x < x0 + 318 && y > 36 && y < 466));
    assert.equal(route.tint, ink);
    const [x, y] = path.at(-1);
    assert.ok(blades[i].points.every(([u, v]) => Math.hypot(u - x, v - y) < 25));
  }
  const outline = shapes[shapes.indexOf(blades[3]) + 1];
  assert.equal(outline.tint, "#ffffff");
  const [x, y] = position(sheet, "The missing dagger");
  assert.ok(outline.points.every(([u, v]) => Math.hypot(u - x, v - y) < 25));
});

test("the woodcutter changes venues twice, while one fall spans two bodies in shots 303–304", () => {
  assert.deepEqual(walk.stops, [
    "Path", "Hat", "Cap", "Rope", "Amulet case", "Body", "Prison courtyard", "Rashomon gate", "Home with the child",
  ]);
  assert.deepEqual(walk.stops.filter((_, i) => breakBefore(sheet, walk, i)), ["Prison courtyard", "Rashomon gate"]);
  assert.deepEqual(fall.stops, ["On his knees", "The medium"]);
  assert.deepEqual(fall.visits.map(v => v.locator), ["Shots 298–303", "Shots 304–305"]);
  const [path] = legs(sheet, fall);
  assert.ok(path[0][1] < 466 && path.at(-1)[1] > 482 && path.at(-1)[1] < 586);
});
