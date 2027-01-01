const test = require("node:test");
const assert = require("node:assert/strict");
const { deflateSync } = require("node:zlib");
const { relief, hillshade, shade } = require("../tools/kit/relief");

const samples = [
  -120, 40, 200,
   -80, 80, 240,
   -40, 120, 280,
];
const bytes = Buffer.alloc(samples.length * 2);
samples.forEach((v, i) => bytes.writeInt16LE(v, i * 2));
const grid = { width: 3, height: 3, origin: [10, 5], step: [40, 20], zlibInt16LE: deflateSync(bytes).toString("base64") };
const base = {
  grid, verticalPerUnit: 20, interval: 40,
  coast: [[[40, 5], [90, 5], [90, 45], [20, 45]]],
};

test("a survey reads from its north-west sample east and south, keeping signed elevations across a shore", () => {
  const m = relief(base, { draw: false });
  assert.equal(m.depth(10, 5), 120);
  assert.equal(m.height(90, 45), 280);
  assert.equal(m.height(50, 25), 80);
  assert.equal(m.depth(30, 15), 20);
  assert.equal(m.height(30, 15), 0);
  assert.equal(m.height(35, 15), 0);
  assert.equal(m.depth(50, 25), null);
  assert.equal(m.depth(9, 5), null);
  assert.equal(m.height(91, 15), 0);
  assert.deepEqual(m.profile([10, 25], [90, 25], 4).map(p => p[1]), [0, 0, 80, 160, 240]);
  assert.ok(Math.abs(m.slope(60, 15) - Math.hypot(4, 2) / 20) < 1e-9);
});

test("the engraving and continuous wash use the same survey slopes without inventing a summit", () => {
  const project = ([x, y]) => [2 * x + 3, 2 * y + 9];
  const m = relief(base, { project });
  assert.ok(m.rows.some(r => r.role === "index"));
  const pixels = hillshade(base, { origin: [3, 9], scale: 2 }, 1400, 960);
  assert.equal(pixels[59 * 1400 + 103], shade(4 / 20, 2 / 20));
  assert.equal(pixels[59 * 1400 + 44], 0);
});

test("a survey refuses to guess the cell size or fill a truncated row", () => {
  const read = (edits) => relief({ ...base, grid: { ...grid, ...edits } }, { draw: false });
  assert.throws(() => read({ step: [3, 0] }), /positive/);
  assert.throws(() => read({ origin: [] }), /origin/);
  assert.throws(() => read({ height: 4 }), /length/);
});
