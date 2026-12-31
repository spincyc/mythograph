const test = require("node:test");
const assert = require("node:assert/strict");
const { engraving } = require("../engine/engraving");
const { visible } = require("../atlas/render/engraving");
const { section } = require("../tools/kit/section");
const { circle } = require("../tools/kit/paths");

const sheet = { x: 80, y: 240, planY: 420, scale: 8 };

test("the plan and section register at a measured station and look towards positive offsets", () => {
  const rows = [], s = section({ ...sheet, rows });
  const post = { station: 12, height: 9, behind: 3 };
  assert.deepEqual(s.point(post.station, post.height), [176, 168]);
  assert.deepEqual(s.plan(post.station, post.behind), [176, 396]);
  s.cut(-2, 20);
  assert.equal(rows[0].d, "M64 420L240 420");
  assert.deepEqual(rows.filter((r) => r.text).map((r) => r.text), ["A", "A′"]);
  s.level(post.height, -2, post.station);
  assert.equal(rows.find((r) => r.role === "level").d, "M64 168L176 168");
  s.dimension([0, 0], [3, 4], 10);
  assert.equal(rows.at(-1).text, "5′");
  s.dimension([post.station, 0], [post.station, post.behind], 10, undefined, { plan: true });
  assert.equal(rows.at(-1).text, "3′");
  assert.equal(rows.at(-1).rotate, -90);
  assert.equal(rows.at(-1).y, 408);
  assert.equal(engraving(rows, "sample"), rows);
});

test("four pens distinguish cuts, visible and hidden edges and assumptions in one ink", () => {
  const s = section(sheet);
  const [cut, beyond, hidden, assumed, joint] = ["cut", "beyond", "hidden", "assumed", "joint"]
    .map((role) => s.line([[1, 2], [3, 2]], role));
  assert.ok(cut.sw >= 5 * joint.sw && cut.sw > beyond.sw && beyond.sw > hidden.sw && hidden.sw > assumed.sw);
  assert.ok(!cut.dash && !beyond.dash && hidden.dash && assumed.dash);
  assert.notDeepEqual(hidden.dash, assumed.dash);
  assert.equal(s.line([[0, 0], [1, 1], [2, 0]], "assumed", { closed: true, fill: "wood" }).fill, undefined);
});

test("cut materials have distinct marks in ink, clipped at the return and introduced at their own depth", () => {
  const s = section(sheet);
  const outline = [[0, 0], [6, 0], [6, 3], [4, 3], [4, 1], [2, 1], [2, 3], [0, 3]];
  const grains = new Set();
  for (const material of ["plank", "timber", "iron", "stone", "brick", "earth", "sand", "rock"]) {
    s.body(outline, material, { minZoom: 2.4, hatchZoom: 6 });
    const [wash, grain, edge] = s.rows.slice(-3);
    assert.ok(wash.fill && wash.material === material && wash.d === edge.d);
    assert.ok(visible(wash, 2.4) && !visible(grain, 2.4) && visible(grain, 6));
    grains.add(grain.d);
  }
  assert.equal(grains.size, 8);
  // Horizontal planking must stop on both sides of the open notch.
  const strokes = s.rows[1].d.split("M").slice(1).map((d) => d.split(/[ L]/).map(Number));
  assert.ok(strokes.some(([x, y, end]) => y < 232 && x === 80 && end === 96));
  assert.ok(strokes.every(([x, y, end]) => y >= 232 || end <= 96 || x >= 112));
  // A six-inch log end seen close up should keep its grain inside the cut.
  s.body(circle(1, 1, 0.25), "timber", { sw: 0.5, hatchZoom: 6 });
  const arc = s.rows.at(-2).d.slice(1).split("L");
  assert.ok(arc.length > 2);
  for (const point of arc) {
    const [x, y] = point.split(" ").map(Number);
    assert.ok(Math.hypot(x - 88, y - 232) < 1.75);
  }
  engraving(s.rows, "sample");
});

test("both graduated bars measure the same paper distance per foot as the model", () => {
  const s = section(sheet);
  const scale = s.bars(60, 600, { feet: 20, metres: 5 });
  assert.deepEqual(scale, { label: "20 feet", width: 160 });
  const labels = s.rows.filter((r) => r.text && Number.isFinite(+r.text));
  assert.ok(labels.length > 4);
  for (const { x, y, text } of labels) {
    const feet = y < 600 ? +text : +text / 0.3048;
    assert.ok(Math.abs(x - 60 - feet * sheet.scale) < 0.01);
  }
  engraving(s.rows, "sample");
  assert.throws(() => section({ ...sheet, scale: 0 }), /positive scale/);
  assert.throws(() => s.dimension([1, 1], [1, 1], 6), /span/);
  assert.throws(() => s.bars(60, 600, { feet: 100 }), /400/);
});
