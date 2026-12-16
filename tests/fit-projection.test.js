const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { fitProjection, project, scaleBarWidth } = require("../tools/fit-projection");
const epics = require("../research/audit-v2/epics-audit.json");
const novels = require("../research/audit-v2/novels-audit.json");
const frames = [
  "classical-aegean-near-east", "europe-london-paris", "global-circumnavigation-silk-road", "russia-nordic-central-europe",
].flatMap(name => require("../research/cartography-v2/proj-" + name + ".json").frames);

function close(actual, expected, tolerance) {
  assert.ok(Math.abs(actual - expected) < tolerance, actual + " differs from " + expected);
}

test("Aeneid recovers the shared Mercator scale, both offsets and 17 audited residuals", () => {
  const marks = epics.coordinates.filter(c => c.sheet === "aeneid");
  const controls = marks.map(({ marker: id, latLon: [lat, lon], at }) => ({ id, lat, lon, at }));
  const fit = fitProjection({ kind: "mercator", controls, barAtLatitude: 38.2, scale: { distance: 150, units: "nmi" } });
  close(fit.kx, epics.mercator.unitsPerDegree, 1e-10);
  assert.equal(fit.kx, fit.ky);
  fit.offset.forEach((value, i) => close(value, epics.mercator.offset[i], 1e-9));
  assert.equal(fit.residuals.length, 17);
  fit.residuals.forEach(({ residual }, i) => close(residual, marks[i].residual, 0.005));
  // The epic audit approximated each latitude degree by 60 nautical miles.
  close(fit.scale.width, epics.mercator.barWidthAt38_2N, 1);
  assert.ok(fit.maxResidual < 4);
  assert.deepEqual(fit.inversions, [{ from: "Cumae", to: "Lake Avernus", axis: "north-south" }]);
});

for (const [sheet, count, barAtLatitude, distance, units, width] of [
  ["monte-cristo", 16, 44.5, 200, "km", 97.1],
  ["dracula", 13, 46, 250, "mi", 156.5],
]) {
  test(sheet + " recovers the audited equirectangular positions and bar within one drawing unit", () => {
    const marks = novels.controls.filter(c => c.sheet === sheet);
    const frame = fitProjection({
      kind: "equirectangular",
      controls: marks.map(({ id, lat, lon, expected: at }) => ({ id, lat, lon, at })),
    });
    const [kx, ky] = sheet === "dracula" ? [30.04, 43.24] : [38.5, 54];
    close(frame.kx, kx, 0.001);
    close(frame.ky, ky, 0.001);
    const offset = sheet === "dracula" ? [30.04 * 11.6, 43.24 * 56.6] : [226.85, 2865];
    frame.offset.forEach((n, i) => close(n, offset[i], 0.03));
    assert.ok(frame.maxResidual < 0.01);

    // The published equations describe the frame. Some markers were moved.
    // Weight whole-unit coordinates against tenths by inverse squared precision.
    const raw = marks.map(({ id, lat, lon, stored: at }) => ({ id, lat, lon, at }));
    const controls = raw.map(p => ({ ...p, weight: p.at.every(Number.isInteger) ? 0.01 : 1 }));
    if (sheet === "dracula") {
      // Equal weights let the displaced integer markers pull the fitted frame.
      const unweighted = fitProjection({ kind: "equirectangular", controls: raw });
      assert.ok(unweighted.residuals.some(p => p.excessive));
    }
    const fit = fitProjection({ kind: "equirectangular", controls, barAtLatitude, scale: { distance, units } });
    assert.equal(fit.residuals.length, count);
    fit.residuals.forEach(({ at, residual }, i) => {
      const { expected, distanceDU, id } = marks[i];
      assert.ok(Math.hypot(at[0] - expected[0], at[1] - expected[1]) < 1, id);
      close(residual, distanceDU, 1);
    });
    close(fit.scale.width, width, 1);
    assert.deepEqual(fit.inversions, sheet === "dracula" ? [] : [{ from: "Brussels", to: "Nîmes", axis: "east-west" }]);
  });
}

test("cartography frames recover WGS84 parallel widths and project their centres to [700, 480]", () => {
  assert.equal(frames.length, 25);
  for (const frame of frames) {
    const { kind, lon0, lat0, k, barAtLatitude, scale } = frame;
    const controls = frame.controls.map(({ id, lonLat: [lon, lat], at }) => ({ id, lat, lon, at }));
    const fit = fitProjection({ kind, controls });
    const [x, y] = project(fit, { lat: lat0, lon: lon0 });
    close(x, 700, 0.01);
    close(y, 480, 0.01);
    assert.ok(fit.maxResidual < 0.01);
    close(scaleBarWidth(k, barAtLatitude, { distance: parseFloat(scale.label), units: scale.units }), scale.width, 1e-9);
  }
});

const input = {
  kind: "equirectangular",
  controls: [
    { id: "A", lat: 0, lon: 0, at: [300, 300] },
    { id: "B", lat: 1, lon: 1, at: [316, 280] },
    { id: "C", lat: 2, lon: 2, at: [320, 260] },
  ],
};

test("residuals use the unrounded fit and flag discrepancies at the threshold", () => {
  const fit = fitProjection(input);
  assert.deepEqual(fit.offset, [302, 300]);
  assert.deepEqual([fit.kx, fit.ky], [10, 20]);
  assert.equal(fit.maxResidual, 4);
  assert.equal(fit.rms, Math.sqrt(8));
  assert.deepEqual(fit.residuals.filter(p => p.excessive), [{ id: "B", at: [312, 280], residual: 4, excessive: true }]);
  assert.ok(fitProjection({ ...input, tolerance: 5 }).residuals.every(p => !p.excessive));
});

test("rejects degenerate fits, reversed grids, invalid WGS84 inputs and off-sheet markers", () => {
  const patch = fn => ({ ...input, controls: input.controls.map(fn) });
  assert.throws(() => fitProjection(patch(p => ({ ...p, lat: 0 }))), /spread/);
  assert.throws(() => fitProjection(patch(p => ({ ...p, lon: -p.lon }))), /inverted/);
  assert.throws(() => fitProjection(patch(p => ({ ...p, weight: 0 }))), /weight/);
  assert.throws(() => fitProjection(patch(p => ({ ...p, at: [1401, 960] }))), /at/);
  assert.throws(() => fitProjection(patch(p => ({ ...p, lon: NaN }))), /lon/);
  assert.throws(() => fitProjection({ ...patch(p => ({ ...p, lat: -90 })), kind: "mercator" }), /poles/);
  assert.throws(() => scaleBarWidth(5, 90, { distance: 100, units: "km" }), /pole/);
  assert.throws(() => scaleBarWidth(5, 0, { distance: Number.MAX_VALUE, units: "km" }), /width/);
});

test("CLI prints the same JSON report as the pure fitter and diagnoses invalid input", t => {
  const scratch = path.join(__dirname, "../.scratch");
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, "fit-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "controls.json");
  fs.writeFileSync(file, JSON.stringify(input));
  const run = source => spawnSync(process.execPath, [require.resolve("../tools/fit-projection"), "--controls", source], { encoding: "utf8" });
  const result = run(file);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), fitProjection(input));
  const invalid = run('{"controls":[]}');
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /controls/);
  assert.equal(invalid.stdout, "");
});
