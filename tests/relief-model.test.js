const test = require("node:test");
const assert = require("node:assert/strict");
const { relief } = require("../tools/kit/relief");

// A headland, a smaller island with a measured section, one river and two
// groups of lead casts. The drawing deliberately uses a different scale.
const base = {
  seed: 14, verticalPerUnit: 1, interval: 6,
  coast: [
    [[0, 200], [20, 50], [90, 0], [230, 10], [250, 40], [325, 130], [320, 195], [225, 235], [130, 250]],
    [[350, 20], [410, 20], [410, 80], [350, 80]],
  ],
  peaks: [
    { at: [160, 130], height: 78, radii: [130, 100], angle: 22, flat: 0.16, lean: [0.08, 0.12] },
    { at: [380, 50], height: 9, radii: [30, 30], profile: [[0, 9], [6, 8], [18, 3], [30, 0]] },
  ],
  woods: [[[35, 20], [100, 20], [180, 180], [70, 190], [0, 100]]],
  marshes: [[[55, 80], [93, 77], [110, 108], [65, 120]]],
  rivers: [[[208, 138], [215, 154], [210, 201], [225, 235]]],
  surveyRadius: 45, isobaths: [4],
  soundings: [[70, 280, 2], [110, 280, 6], [98, 320, 7], [270, 280, 8], [290, 260, 3]],
};
const project = ([x, y]) => [20 + x / 2, 40 + y / 2];

test("section, crest, shore and slope are sampled in ground units independently of the plate", () => {
  const m = relief(base, { draw: false });
  assert.deepEqual(m.rows, []);
  assert.equal(m.height(160, 130), 78);
  assert.equal(m.slope(160, 130), 0);
  assert.ok(m.slope(380, 65) > m.slope(380, 51));
  assert.equal(m.height(325, 130), 0);
  assert.equal(m.height(340, 55), 0);
  const profile = m.profile([380, 50], [380, 80], 30);
  assert.equal(profile.length, 31);
  assert.deepEqual(profile.filter(([r]) => [0, 6, 18, 30].includes(r)), base.peaks[1].profile);
  assert.ok(profile.every(([, h], i) => !i || h <= profile[i - 1][1]));
  assert.throws(() => m.profile([0, 0], [10, 20], 0), /intervals/);
});

test("the main channel gains bends and descends from the original source to the measured mouth", () => {
  const m = relief(base, { draw: false }), [run] = m.rivers;
  assert.ok(run.length > base.rivers[0].length);
  assert.deepEqual(run[0], base.rivers[0][0]);
  assert.deepEqual(run.at(-1), base.rivers[0].at(-1));
  const bed = run.map((p) => m.height(...p));
  assert.ok(bed[0] > 0);
  assert.equal(bed.at(-1), 0);
  assert.ok(bed.every((z, i) => !i || z <= bed[i - 1] + 1e-9));
});

test("depth honors casts, leaves gaps in the survey and never extends onto land", () => {
  const m = relief(base, { draw: false });
  for (const [x, y, z] of base.soundings) assert.equal(m.depth(x, y), z);
  assert.ok(m.depth(90, 285) > 2 && m.depth(90, 285) < 6);
  assert.equal(m.depth(200, 290), null);
  const close = relief({ ...base, surveyRadius: 90 }, { draw: false });
  assert.equal(close.depth(260, 215), null);
  assert.equal(m.depth(89, 350), null);
  assert.throws(() => relief({ ...base, surveyRadius: 0 }), /surveyRadius/);
});

test("the same base engraves deterministically, with indexed contours, graded strokes and detail by depth", () => {
  const input = structuredClone(base), plate = relief(input, { project }), { rows } = plate;
  const cut = relief(input, { draw: false });
  assert.deepEqual(plate.profile([0, 130], [325, 130]), cut.profile([0, 130], [325, 130]));
  assert.deepEqual(input, base);
  assert.deepEqual(rows, relief(base, { project }).rows);
  assert.ok(rows.every((r) => r.text || (r.d.startsWith("M") && !/NaN|Infinity/.test(r.d))));
  const strokes = (role) => rows.filter((r) => r.role === role && r.stroke);
  assert.ok(new Set(strokes("relief").map((r) => r.sw)).size >= 4);
  assert.ok(strokes("cover").some((r) => r.minZoom === 2.4));
  assert.ok(rows.some((r) => r.role === "cover" && r.fill));
  assert.ok(strokes("water").some((r) => r.dash && r.minZoom === 2.4));
  assert.ok(strokes("water").some((r) => r.minZoom === 6));
  assert.equal(strokes("index")[0].sw, 2 * strokes("contour")[0].sw);
  const figures = rows.filter((r) => r.text);
  assert.ok(figures.length > 0);
  assert.ok(figures.every((r) => Number(r.text) % (base.interval * 5) === 0 && r.italic && r.minZoom === 2.4));
  const reserved = relief(base, { project, reserve: [[0, 0, 400, 400]] }).rows;
  assert.ok(!reserved.some((r) => r.text || r.role === "contour" || r.role === "relief"));
  assert.ok(!reserved.some((r) => r.role === "water" && r.minZoom === 2.4));
  assert.ok(reserved.some((r) => r.role === "water" && r.maxZoom === 6));
});

test("hachures stop inside the line actually drawn for the shore", () => {
  // The model extends to the right of this reach. The engraved bank cuts
  // back across it and must stop the strokes even at positive heights.
  const shoreline = [[[0, 0], [102, 0], [102, 250], [0, 250]]];
  const { rows } = relief(base, { project, shoreline });
  let seen = 0;
  for (const { d } of rows.filter(r => r.role === "relief")) {
    for (const mark of d.split("M").slice(1)) {
      const [x, , ...steps] = mark.split(/[ l]/).map(Number);
      let at = x;
      assert.ok(at < 102);
      for (let i = 0; i < steps.length; i += 2) {
        at += steps[i];
        assert.ok(at < 102);
        seen++;
      }
    }
  }
  assert.ok(seen > 0);
});
