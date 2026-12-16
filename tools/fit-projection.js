// North-up cylindrical projections on Mythograph's drawing grid. East is
// positive x and north is negative y. Keep full precision through the fit.
const { parseArgs } = require("node:util");
const { WORLD_W, WORLD_H } = require("../engine/config");
const { expect, list, number, readJSON, record, string, unique } = require("../engine/validation");

const radians = Math.PI / 180;
const metres = { km: 1000, mi: 1609.344, nmi: 1852 };

function positive(value, at) {
  expect(Number.isFinite(value) && value > 0, at, "expected a positive finite number");
  return value;
}

function northing(kind, lat, at = "lat") {
  number(lat, at, -90, 90);
  if (kind === "equirectangular") return lat;
  expect(kind === "mercator", "kind", "expected mercator or equirectangular");
  expect(Math.abs(lat) < 90, at, "Mercator is undefined at the poles");
  return Math.asinh(Math.tan(lat * radians)) / radians;
}

function project({ kind, kx, ky, offset }, { lat, lon }) {
  return [offset[0] + kx * number(lon, "lon", -180, 180), offset[1] - ky * northing(kind, lat)];
}

// WGS84 distance along the reference parallel, per research/cartography-v2.
// kx is the number of drawing units per degree of longitude.
function scaleBarWidth(kx, barAtLatitude, { distance, units }) {
  const phi = number(barAtLatitude, "barAtLatitude", -90, 90) * radians;
  expect(Math.abs(barAtLatitude) < 90, "barAtLatitude", "a pole has no parallel");
  expect(typeof units === "string" && Object.hasOwn(metres, units), "scale.units", "expected km, mi or nmi");
  const f = 1 / 298.257223563;
  const radius = 6378137 * Math.cos(phi) / Math.sqrt(1 - f * (2 - f) * Math.sin(phi) ** 2);
  const width = positive(kx, "kx") * positive(distance, "scale.distance") * metres[units] / (radius * radians);
  return positive(width, "scale.width");
}

// Check the drawn marks against one another, including close neighbours whose
// displacement reverses a bearing even when both residuals pass tolerance.
function inversions(points) {
  const pairs = [];
  for (const [i, a] of points.entries()) {
    for (let j = i + 1; j < points.length; j++) {
      const b = points[j];
      if ((a.lon - b.lon) * (a.x - b.x) < 0) pairs.push({ from: a.id, to: b.id, axis: "east-west" });
      if ((a.lat - b.lat) * (a.y - b.y) > 0) pairs.push({ from: a.id, to: b.id, axis: "north-south" });
    }
  }
  return pairs;
}

function fitProjection(input) {
  const { kind, controls, tolerance = 4, barAtLatitude, scale } = record(input, "input");
  positive(tolerance, "tolerance");
  const points = list(controls, "controls", 2).map((control, i) => {
    const path = "controls[" + i + "]";
    const { id, lat, lon, at, weight = 1 } = record(control, path);
    string(id, path + ".id");
    number(lon, path + ".lon", -180, 180);
    const [x, y] = list(at, path + ".at", 2, 2);
    number(x, path + ".at[0]", 0, WORLD_W);
    number(y, path + ".at[1]", 0, WORLD_H);
    positive(weight, path + ".weight");
    return { id, x, y, lat, lon, south: -northing(kind, lat, path + ".lat"), weight };
  });
  unique(points.map(p => p.id), "controls");

  // Centring eliminates the two offsets. Mercator shares one scale across
  // both axes. The novel audits fit longitude and latitude independently.
  const sum = fn => points.reduce((s, p) => s + p.weight * fn(p), 0);
  const total = sum(() => 1);
  const x = sum(p => p.x) / total, y = sum(p => p.y) / total;
  const u = sum(p => p.lon) / total, v = sum(p => p.south) / total;
  const xx = sum(p => (p.lon - u) ** 2), yy = sum(p => (p.south - v) ** 2);
  const dx = sum(p => (p.lon - u) * (p.x - x)), dy = sum(p => (p.south - v) * (p.y - y));
  const shared = kind === "mercator";
  const east = points.some(p => p.lon !== points[0].lon);
  const north = points.some(p => p.lat !== points[0].lat);
  expect(shared ? east || north : east && north, "controls", "insufficient geographic spread for " + kind);
  const kx = shared ? (dx + dy) / (xx + yy) : dx / xx;
  const ky = shared ? kx : dy / yy;
  expect([kx, ky].every(k => Number.isFinite(k) && k > 0), "controls", "inverted or collapsed projection");
  const fit = { kind, kx, ky, offset: [x - kx * u, y - ky * v] };
  const residuals = points.map(p => {
    const at = project(fit, p);
    const residual = Math.hypot(at[0] - p.x, at[1] - p.y);
    return { id: p.id, at, residual, excessive: residual >= tolerance };
  });
  const maxResidual = residuals.reduce((max, p) => Math.max(max, p.residual), 0);
  const rms = Math.sqrt(residuals.reduce((s, p) => s + p.residual ** 2, 0) / points.length);
  const report = { ...fit, tolerance, residuals, maxResidual, rms, inversions: inversions(points) };
  if (scale !== undefined || barAtLatitude !== undefined) {
    const { distance, units } = record(scale, "scale");
    const width = scaleBarWidth(kx, barAtLatitude, scale);
    report.barAtLatitude = barAtLatitude;
    report.scale = { label: distance + " " + units.toUpperCase(), units, width };
  }
  return report;
}

module.exports = { fitProjection, project, scaleBarWidth };

if (require.main === module) {
  const usage = "node tools/fit-projection.js --controls FILE_OR_JSON";
  try {
    const { values } = parseArgs({ options: { controls: { type: "string" }, help: { type: "boolean" } } });
    if (values.help) {
      console.log(usage);
      console.log('{"kind":"mercator","controls":[{"id":"A","lat":0,"lon":0,"at":[700,480]},' +
        '{"id":"B","lat":1,"lon":1,"at":[800,380]}],"barAtLatitude":0,"scale":{"distance":100,"units":"km"}}');
      console.log("Use mercator or equirectangular, optional positive control weight and tolerance (default 4).");
      console.log("Supply barAtLatitude and a distance in km, mi or nmi for a WGS84 width in drawing units.");
    } else {
      if (!values.controls) throw Error(usage);
      const source = values.controls.trim();
      const input = source.startsWith("{") ? JSON.parse(source) : readJSON(source);
      console.log(JSON.stringify(fitProjection(input), null, 2));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
