// Rock, snow and firs for "The Race for the Sunset", in cut planes like those of the castle and of Whitby.
//
// The sun stands low beside the castle and shines at us. So whatever stands up is dark on the side
// that we see, has a warm edge towards the sun, and throws its shadow away from it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, many } = require("./castle-stone");
const { group, times, dice } = K;
const { lerp, along } = P;

const SUN = [432, 246], FOOT = [432, 296];
const SHADE = ["#0c1420", "#131e2d", "#1a283a", "#24364c", "#33485f", "#4a617b", "#6f87a0", "#9cb0c4"];
const COLD = ["#0c1420", "#131e2d", "#1c2a3d", "#2a3b52", "#41566f", "#6b8199"], SNOW = ["#1f2f45", "#33475f", "#526a85", "#7a92ab", "#a5b8ca", "#cfdae4"], WARM = ["#53303a", "#8a4640", "#c0674f", "#e78e66", "#f8b387", "#ffd6b0"];

// A line from a to b, broken n times, the way a mountain breaks it.
function jag(a, b, n, much, seed) {
  const rnd = dice(seed), l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return times(n + 1, (i) => { const p = lerp(a, b, i / n), k = i === 0 || i === n ? 0 : rnd(-much, much); return [p[0] + u[0] * k, p[1] + u[1] * k + (i % 2 ? much * 0.3 : -much * 0.3) * (i && i < n ? 1 : 0)]; });
}
// The ground between two lines that both run from top to bottom, in planes. Each plane takes the tone
// of the ramp that its own slope towards the light asks for.
function mesh(left, right, { cols = 4, rows = 6, seed = 1, jolt = 0.34, bulge = 0.5, ramp = COLD, light = [-0.62, -0.5, 0.6], lift = 0, high = 0, base } = {}) {
  const rnd = dice(seed), at = (l, t) => along(l, t).at, wide = Math.max(...times(5, (i) => Math.hypot(at(right, i / 4)[0] - at(left, i / 4)[0], 1))), cell = wide / cols;
  const grid = times(rows + 1, (r) => times(cols + 1, (c) => {
    const inC = c > 0 && c < cols, inR = r > 0 && r < rows, v = (r + (inR && inC ? rnd(-jolt, jolt) : 0)) / rows, u = (c + (inC ? rnd(-jolt, jolt) : 0)) / cols, p = lerp(at(left, v), at(right, v), u);
    return [p[0], p[1], Math.sin(Math.PI * u) * wide * bulge * 0.5 + rnd(-1, 1) * cell * 0.42];
  }));
  const l = Math.hypot(...light), L = light.map((v) => v / l), bins = ramp.map(() => []);
  const y0 = at(left, 0)[1], y1 = at(left, 1)[1];
  const tri = (a, b, c) => {
    const p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], m = Math.hypot(...n) || 1, s = n[2] < 0 ? -1 : 1;
    if (Math.abs(p[0] * q[1] - p[1] * q[0]) < 3) return;
    const lit = (s * (n[0] * L[0] + n[1] * L[1] + n[2] * L[2])) / m;
    bins[Math.max(0, Math.min(ramp.length - 1, Math.floor((lit * 0.5 + 0.5 + lift + high * (0.5 - ((a[1] + b[1] + c[1]) / 3 - y0) / (y1 - y0))) * ramp.length)))].push([a, b, c].map((v) => [v[0], v[1]]));
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const [a, b, d, e] = [grid[r][c], grid[r][c + 1], grid[r + 1][c], grid[r + 1][c + 1]];
    if ((r + c) % 2) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
  }
  return group(flat([...times(rows + 1, (i) => at(left, i / rows)), ...times(rows + 1, (i) => at(right, 1 - i / rows))], base || ramp[Math.floor(ramp.length / 2) - 1]), bins.map((b, i) => (b.length ? many(b, ramp[i]) : null)));
}
// One mountain: its top, its two feet, and where the ridge that comes towards us ends. sun is the side
// that has the light: only a strip along that edge has it, for the sun is behind. much is how rough it is.
function peak(top, l, r, m, { seed = 1, sun, strip = 0.24, rows = 5, much = 8, ramp = SHADE, warm = WARM, high = 0.34, lift = 0, bright = "#ffc296", w = 1.6 } = {}) {
  const A = jag(top, l, rows + 1, much, seed), M = jag(top, m, rows + 1, much, seed + 3), B = jag(top, r, rows + 1, much, seed + 7), right = sun === "right", from = right ? B : A, S = from.map((p, i) => lerp(p, M[i], strip * (i / (rows + 1)) ** 0.7));
  const o = { cols: 2, rows, ramp, bulge: 0.16, high };
  return group(
    mesh(A, right || !sun ? M : M, { ...o, seed: seed + 1, light: [-0.3, -0.6, 0.6], lift: lift - (right ? 0.02 : 0.1) }), mesh(M, B, { ...o, seed: seed + 2, light: [0.3, -0.6, 0.6], lift: lift - (right ? 0.12 : 0.02) }),
    sun && (right ? mesh(S, B, { cols: 1, rows: rows + 1, seed: seed + 4, ramp: warm, light: [0.6, -0.4, 0.5], bulge: 0.05 }) : mesh(A, S, { cols: 1, rows: rows + 1, seed: seed + 4, ramp: warm, light: [-0.6, -0.4, 0.5], bulge: 0.05 })),
    sun && line(from, w, bright, [0.8, 0.2]));
}
// Snow that lies on a top: a cap with a torn lower edge.
const cap = (top, l, r, seed, tint = "#a9bbcd", n = 5) => { const rnd = dice(seed); return f([top, ...times(3, (i) => lerp(top, r, (i + 1) / 3)), ...times(n, (i) => { const p = lerp(r, l, (i + 0.5) / n); return [p[0], p[1] + (i % 2 ? rnd(-14, -5) : rnd(4, 13))]; }), l, lerp(top, l, 0.5)], tint); };
// Firs: a thick stand along a line. Each is a spire with torn sides.
function firs(points, h, { seed = 1, gap = 0.42, tint = "#0b131e", vary = 0.4 } = {}) {
  const rnd = dice(seed), total = points.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0), n = Math.max(1, Math.round(total / (h * gap)));
  return many(times(n, (i) => { const [x, y] = along(points, (i + rnd(0.1, 0.9)) / n).at, k = h * rnd(1 - vary, 1 + vary * 0.6), w = k * 0.21, b = y + rnd(-1, 2.4); if (k < 34) return [[x, b - k], [x + w * 1.24, b], [x - w * 1.24, b]].map((q) => q.map((v) => Math.round(v * 5) / 5)); return [[x, b - k], [x + w * 0.62, b - k * 0.6], [x + w * 0.36, b - k * 0.6], [x + w, b - k * 0.26], [x + w * 0.55, b - k * 0.27], [x + w * 1.24, b], [x - w * 1.24, b], [x - w * 0.55, b - k * 0.27], [x - w, b - k * 0.26], [x - w * 0.36, b - k * 0.6], [x - w * 0.62, b - k * 0.6]]; }), tint);
}
// Where the shadow of something falls: away from the foot of the sun. far is how long it is, 1 as far
// again as the thing stands from the sun.
const away = (p, far) => [p[0] + (p[0] - FOOT[0]) * far, p[1] + (p[1] - FOOT[1]) * far];
const cast = (a, b, far, tint = "#a86f6b", w = 1.25) => { const p = away(a, far), q = away(b, far), c = lerp(p, q, 0.5); return flat([a, b, [c[0] + (q[0] - c[0]) * w, q[1]], [c[0] + (p[0] - c[0]) * w, p[1]]], tint); };

module.exports = { SUN, FOOT, COLD, SHADE, SNOW, WARM, jag, mesh, peak, cap, firs, away, cast };
