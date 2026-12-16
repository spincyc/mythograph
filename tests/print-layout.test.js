const test = require("node:test");
const assert = require("node:assert/strict");
const { printLayout, posterTiles, checkTypeSize } = require("../engine/print-layout");
const { world } = require("../atlas/render/base");
const { plans } = require("../research/craft/print-editions.json");
const { formats, press } = require("../research/craft-v2/print-export-spec.json");

// Round only for comparison with each study's published precision.
function rounded(value, places) {
  return JSON.parse(JSON.stringify(value, (_, v) => typeof v === "number" ? Number(v.toFixed(places)) : v));
}

test("all three wall editions reproduce the exact scales and six physical tile manifests", () => {
  for (const plan of plans) {
    const page = printLayout(plan.id);
    const [n, d] = plan.mmPerWorldUnit;
    assert.equal(page.mmPerSceneUnit, n / d);
    assert.deepEqual(page.trimMm, plan.trim);
    assert.equal(page.marginMm, plan.margin);
    assert.equal(page.gapMm, plan.gap);
    assert.deepEqual(rounded(page.layoutMm, 7), {
      title: plan.header, plot: plan.plot, legend: plan.legend, footer: plan.colophon, art: plan.view,
    });
    assert.equal(rounded(page.pointsPerSceneUnit, 7), plan.pointsPerWorldUnit);
    assert.equal(rounded(page.minimum12ptSceneUnits, 7), plan.minWorldFontFor12pt);
    for (const [box, key] of [["MediaBox", "media"], ["TrimBox", "trim"], ["BleedBox", "bleed"]]) {
      assert.deepEqual(rounded(page.pdfPressPt[box].map(v => v * 25.4 / 72), 7), plan.pressBoxes[key]);
    }
    for (const [paper, expected] of Object.entries(plan.tiling)) {
      const tiles = posterTiles(plan.id, paper);
      assert.equal(tiles.tiles.length, expected.count);
      assert.deepEqual(rounded(tiles, 7), expected, plan.id + " on " + paper);
    }
  }
});

test("all four compositions match the scene fit, press marks and PDF boxes", () => {
  assert.deepEqual(printLayout('24×36"'), printLayout("24x36"));
  for (const expected of formats) {
    const page = printLayout(expected.id);
    assert.deepEqual(page, printLayout(expected.id, { scene: world }));
    assert.deepEqual(page.trimMm, expected.trimMm);
    assert.deepEqual(rounded(page.layoutMm, 5), expected.layoutMm);
    assert.equal(rounded(page.mmPerSceneUnit, 9), expected.mmPerSceneUnit);
    assert.equal(Math.ceil(page.minimum12ptSceneUnits * 1000) / 1000, expected.minimum12ptSceneUnits);
    assert.equal(page.bleedMm, press.bleedMm);
    assert.equal(page.markStrokeMm, press.markStrokeMm);
    assert.deepEqual(page.marksMm, expected.marksMm);
    assert.deepEqual(page.svgMedia, expected.svgMedia);
    assert.deepEqual(rounded(page.pdfPressPt, 5), expected.pdfPressPt);
    assert.deepEqual(rounded(page.pdfReaderPt, 5), expected.pdfReaderPt);
  }
});

test("the unrounded physical type floor distinguishes 12 scene units from 12 pt", () => {
  const page = printLayout("A2");
  const size = checkTypeSize(page, 12);
  assert.equal(rounded(size.sizePt, 2), 11.55);
  assert.equal(size.belowMinimum, true);
  assert.equal(checkTypeSize(page, 12.466).belowMinimum, true);
  assert.equal(checkTypeSize(page, size.minimumSceneUnits).belowMinimum, false);
  assert.equal(checkTypeSize(page, 12.467).belowMinimum, false);
  assert.equal(checkTypeSize(printLayout("A1"), 12).belowMinimum, false);
  assert.equal(checkTypeSize(printLayout("A1"), 12, 18).belowMinimum, true);
});

test("a translated crop rescales the type and a printer bleed changes only the bleed box", () => {
  const scene = Object.freeze([50, -20, 700, 480]);
  const page = printLayout("A2", { scene, bleedMm: 3.175 });
  const full = printLayout("A2");
  const [x, y] = page.translateMm;
  const scale = page.mmPerSceneUnit;
  assert.equal(scale, 2 * full.mmPerSceneUnit);
  assert.equal(page.minimum12ptSceneUnits, full.minimum12ptSceneUnits / 2);
  assert.deepEqual([x + 50 * scale, y - 20 * scale], full.layoutMm.art.slice(0, 2));
  assert.deepEqual(page.marksMm, full.marksMm);
  assert.deepEqual(rounded(page.pdfPressPt.BleedBox.map(v => v * 25.4 / 72), 3), [6.825, 6.825, 607.175, 433.175]);
});

test("protected borders require four sheets even for A3 on A3, with cuts halfway through each seam", () => {
  const plan = posterTiles("A3");
  assert.deepEqual(plan.grid, [2, 2]);
  assert.deepEqual(plan.tiles[0].crop, [0, 0, 216, 154.5]);
  assert.deepEqual(plan.tiles[3].retain, [210, 148.5, 210, 148.5]);
  assert.deepEqual(posterTiles("A3", "Letter").grid, [2, 2]);
  const wider = posterTiles("A3", "Letter", 90);
  assert.deepEqual(wider.grid, [2, 3]);
  assert.deepEqual(wider.tiles[1].crop, [165, 0, 255, 159]);
});

test("poster seams cover each master once after trimming and stay inside the printable border", () => {
  for (const { id, trimMm: [width, height] } of formats) {
    for (const paper of ["A3", "Letter"]) {
      const plan = posterTiles(id, paper);
      const [columns] = plan.grid;
      const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, id + " on " + paper);
      let area = 0;
      for (const [i, { crop, retain }] of plan.tiles.entries()) {
        for (const axis of [0, 1]) {
          assert.ok(plan.placeCropAt[axis] >= plan.marginAtLeast);
          near(plan.placeCropAt[axis] * 2 + crop[axis + 2], plan.paper[axis]);
          const previous = axis === 0 ? i % columns && plan.tiles[i - 1] : plan.tiles[i - columns];
          if (previous) {
            near(previous.crop[axis] + previous.crop[axis + 2] - crop[axis], plan.overlap);
            near(previous.retain[axis] + previous.retain[axis + 2], retain[axis]);
          } else {
            near(retain[axis], 0);
          }
        }
        area += retain[2] * retain[3];
      }
      near(area, width * height);
    }
  }
});

test("invalid formats, dimensions, type, overlapping marks and unusable seams fail early", () => {
  assert.throws(() => printLayout("A0"), RangeError);
  assert.throws(() => printLayout("A1", { scene: [0, 0, 0, 100] }), RangeError);
  assert.throws(() => printLayout("A3", { bleedMm: 5 }), RangeError);
  assert.throws(() => checkTypeSize(printLayout("A2"), NaN), RangeError);
  assert.throws(() => posterTiles("A2", "Legal"), RangeError);
  assert.throws(() => posterTiles("A2", "Letter", 96), RangeError);
});
