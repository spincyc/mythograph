// The eye in the balloon for the view of London. It looks straight down from very high up over the south-west of the town.
// North is up and every bearing from the middle is true, but the miles draw together towards the horizon, which shows on the right.
// The ground is in kilometres of the national grid, counted from TQ 30 80 (land-ground.json), and to() brings it to the sheet.
"use strict";

const D = require("./land-ground.json");

const UNDER = [-5, -4], HIGH = 31, K = 10, MID = [470, 495]; // the point under the car, its height, units to a degree, the middle on the sheet
const RIM = 900; // where the sky begins
const deg = 180 / Math.PI;

// Longitude and latitude to the grid, by the formula of the Ordnance Survey. The two shifts bring it within a few metres here.
function grid(lon, lat) {
  const a = 6377563.396, b = 6356256.909, F = 0.9996012717, la0 = 49 / deg, lo0 = -2 / deg, la = (lat - 0.000512) / deg, lo = (lon + 0.00159) / deg, e2 = 1 - (b * b) / (a * a), n = (a - b) / (a + b), s = Math.sin(la), c = Math.cos(la), t = Math.tan(la) ** 2;
  const nu = (a * F) / Math.sqrt(1 - e2 * s * s), rho = (a * F * (1 - e2)) / (1 - e2 * s * s) ** 1.5, et = nu / rho - 1, d = lo - lo0;
  const M = b * F * ((1 + n + 1.25 * n * n + 1.25 * n ** 3) * (la - la0) - (3 * n + 3 * n * n + 2.625 * n ** 3) * Math.sin(la - la0) * Math.cos(la + la0) + (1.875 * n * n + 1.875 * n ** 3) * Math.sin(2 * (la - la0)) * Math.cos(2 * (la + la0)) - (35 / 24) * n ** 3 * Math.sin(3 * (la - la0)) * Math.cos(3 * (la + la0)));
  const N = M - 100000 + (nu / 2) * s * c * d * d + (nu / 24) * s * c ** 3 * (5 - t + 9 * et) * d ** 4;
  const E = 400000 + nu * c * d + (nu / 6) * c ** 3 * (nu / rho - t) * d ** 3 + (nu / 120) * c ** 5 * (5 - 18 * t + t * t + 14 * et - 58 * t * et) * d ** 5;
  return [E / 1000 - 530, N / 1000 - 180];
}

function to([x, y]) {
  const dx = x - UNDER[0], dy = y - UNDER[1], d = Math.hypot(dx, dy), f = d < 1e-6 ? (K * deg) / HIGH : (K * deg * Math.atan(d / HIGH)) / d;
  return [MID[0] + dx * f, MID[1] - dy * f];
}
// From the sheet back to the ground; nothing beyond the horizon.
function back([X, Y]) {
  const dx = X - MID[0], dy = MID[1] - Y, r = Math.hypot(dx, dy);
  if (r >= RIM - 1) return null;
  const f = r < 1e-6 ? HIGH / (K * deg) : (HIGH * Math.tan(r / K / deg)) / r;
  return [UNDER[0] + dx * f, UNDER[1] + dy * f];
}
const far = ([X, Y]) => Math.hypot(X - MID[0], Y - MID[1]);
// How many units a kilometre has across the line of sight, and along it.
const across = (p) => { const d = Math.hypot(p[0] - UNDER[0], p[1] - UNDER[1]); return d < 1e-6 ? (K * deg) / HIGH : (K * deg * Math.atan(d / HIGH)) / d; };

const pairs = (flat) => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
const place = (lon, lat) => to(grid(lon, lat));

// A table of numbers over the ground, read between its points.
function table({ x0, y0, c, nx, ny, step, data }) {
  const b = Buffer.from(data, "base64");
  return ([x, y]) => {
    const u = Math.max(0, Math.min(nx - 1.001, (x - x0) / c)), v = Math.max(0, Math.min(ny - 1.001, (y - y0) / c)), i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, g = (a, d) => b[(j + d) * nx + i + a];
    return step * ((g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q);
  };
}
const wide = table(D.height), fine = table(D.near), wood = table(D.wood), N = D.near;
const inNear = ([x, y]) => Math.min(x - N.x0, y - N.y0, N.x0 + N.c * (N.nx - 1) - x, N.y0 + N.c * (N.ny - 1) - y);
// Metres above the sea.
const height = (p) => { const t = Math.max(0, Math.min(1, inNear(p) / 4)); return t <= 0 ? wide(p) : t >= 1 ? fine(p) : wide(p) * (1 - t) + fine(p) * t; };

// What runs along the ground, cut into the runs that the sheet shows.
function run(line, pad = 6) {
  const out = []; let now = [];
  for (const p of line) { const q = to(p), on = q[0] > -pad && q[0] < 1400 + pad && q[1] > -pad && q[1] < 960 + pad; now.push(q); if (!on) { if (now.length > 2 || (now.length === 2 && out.length === 0 && now.some((r) => r[0] > 0 && r[1] > 0 && r[1] < 960))) out.push(now); now = [q]; } }
  if (now.length > 1) out.push(now);
  return out;
}

module.exports = { D, UNDER, MID, RIM, K, grid, to, back, far, across, pairs, place, height, wood, run };
