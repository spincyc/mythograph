// The House on the Edge of the Pit: its rooms as measures, and the light in them. One unit is one foot. The section is cut
// at z 0, the rooms go back from there, and x 0 is where the eye stands. All the light there is comes in at one
// three-cornered hole in the left wall: the sun straight, and the glare of the pit from every side.
"use strict";

const { add, sub, dot, len, unit, clamp, step } = require("./sculpt");

// How the section stands on the sheet.
const VIEW = { at: [980, 800], scale: 48, depth: 12, eye: 5 };
// Walls: the outer one with the hole, kitchen and scullery, scullery and cellar, the last one. The book gives no measures: open.
const X = { hole: -11.2, kitchen: -3.4, scullery: 2.4, end: 8.4 }, BACK = { kitchen: -10, scullery: -6.4, cellar: -6 }, HIGH = { kitchen: 8.2, scullery: 7.5, cellar: 6.4 }, DOOR = { high: 6.5, deep: -2.9 };
// "A triangular aperture between a beam and a heap of broken bricks" (u0019 ¶33): corners as [z, y].
const HOLE = [[-1.2, 1.3], [-3.7, 7.3], [-8.7, 1.9]];
const SUN = unit([-0.74, 0.55, -0.27]);

// How far a point of that wall lies outside the hole; below 0 it is inside.
const near3 = (z, y) => Math.max(...[0, 1, 2].map((i) => { const [a, b] = [HOLE[i], HOLE[(i + 1) % 3]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return ((b[1] - a[1]) * (z - a[0]) - (b[0] - a[0]) * (y - a[1])) / l; }));

// What stands in the way, in small cubes.
function blocks(solids, size = 0.2) {
  const lo = [X.hole - 0.4, -2.4, -10.6], n = [Math.ceil(21 / size), Math.ceil(11.4 / size), Math.ceil(14 / size)], full = new Uint8Array(n[0] * n[1] * n[2]);
  const put = (p) => { const i = Math.floor((p[0] - lo[0]) / size), j = Math.floor((p[1] - lo[1]) / size), k = Math.floor((p[2] - lo[2]) / size); if (i >= 0 && j >= 0 && k >= 0 && i < n[0] && j < n[1] && k < n[2]) full[(i * n[1] + j) * n[2] + k] = 1; };
  for (const s of solids) for (const p of s.parts) for (let i = 0; i < p.rings.length - 1; i++) { const m = p.rings[i].length; for (let k = 0; k < (p.open ? m - 1 : m); k++) { const a = p.rings[i][k], b = p.rings[i][(k + 1) % m], c = p.rings[i + 1][k], d = p.rings[i + 1][(k + 1) % m], u = Math.max(1, Math.ceil(Math.max(len(sub(b, a)), len(sub(d, c))) / size * 1.5)), v = Math.max(1, Math.ceil(Math.max(len(sub(c, a)), len(sub(d, b))) / size * 1.5)); for (let e = 0; e <= u; e++) for (let f = 0; f <= v; f++) { const s1 = e / u, t = f / v; put([0, 1, 2].map((q) => (a[q] * (1 - s1) + b[q] * s1) * (1 - t) + (c[q] * (1 - s1) + d[q] * s1) * t)); } } }
  return (p) => { const i = Math.floor((p[0] - lo[0]) / size), j = Math.floor((p[1] - lo[1]) / size), k = Math.floor((p[2] - lo[2]) / size); return i >= 0 && j >= 0 && k >= 0 && i < n[0] && j < n[1] && k < n[2] && full[(i * n[1] + j) * n[2] + k] === 1; };
}
// Is the way from p along d open as far as the outer wall? The two inner walls have doors, and the doors are cut by the section.
function open(p, d, taken, wide = 0.26, until = X.hole) {
  if (d[0] >= -1e-4) return false;
  for (const x of [X.kitchen, X.scullery]) if (p[0] > x + 0.02 && until < x - 0.02) { const t = (x - p[0]) / d[0], y = p[1] + d[1] * t, z = p[2] + d[2] * t; if (y < 0 || y > DOOR.high || z < DOOR.deep) return false; }
  const T = (until - p[0]) / d[0]; for (let t = 0.42; t < T - 0.1; t += wide) if (taken([p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t])) return false;
  return true;
}
/** The light of the house: sun(p), glare(p, n) and sees(p, r), what a polished thing at p shows in the direction r. */
function lighting(solids) {
  const taken = blocks(solids), [A, B, C] = HOLE, picks = [[0.6, 0.2], [0.2, 0.6], [0.2, 0.2], [0.4, 0.4], [0.33, 0.1], [0.1, 0.34], [0.5, 0.06]].map(([u, v]) => [X.hole, A[1] + (B[1] - A[1]) * u + (C[1] - A[1]) * v, A[0] + (B[0] - A[0]) * u + (C[0] - A[0]) * v]), size = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
  const sun = (p) => { const t = (X.hole - p[0]) / SUN[0], y = p[1] + SUN[1] * t, z = p[2] + SUN[2] * t, d = near3(z, y); return d < 0.05 && open(p, SUN, taken) ? clamp((0.05 - d) / 0.1) : 0; };
  // Where the sun strikes the floor it lights the room from below; and each doorway lights the next room, faintly.
  const patch = [[-8.6, 0.05, -4.6], [-6.6, 0.05, -3], [-4.6, 0.05, -1.9]];
  const door = (x) => [[x, 1.4, -0.7], [x, 3.4, -2], [x, 5.4, -1]], first = door(X.kitchen), second = door(X.scullery);
  const from = (list, p, n, power, test) => { let s = 0; for (const q of list) { const v = sub(q, p), l = len(v) || 1, c = dot(n, v) / l, o = -v[0] / l; if (o <= 0.03) continue; const w = clamp((c + 0.34) / 1.34); if (w <= 0 || (test && !open(p, v.map((k) => k / l), taken, 0.3, q[0]))) continue; s += (w * (0.25 + o) * power) / (l * l + 1.6); } return s; };
  const glare = (p, n) => {
    let s = 0; for (const q of picks) { const v = sub(q, p), l = len(v), d = v.map((c) => c / l), c = dot(n, d); if (c <= 0) continue; const o = -d[0]; if (o <= 0.02 || !open(p, d, taken, 0.34)) continue; s += (c * o * size) / (picks.length * (l * l + 1)); }
    let b = 0; for (const q of patch) { const v = sub(q, p), l = len(v) || 1, c = dot(n, v) / l, up = -v[1] / l; if (c > 0 && up > 0 && p[0] < X.kitchen + 0.1) b += (c * (0.25 + up)) / (l * l + 2.5); }
    if (p[0] > X.kitchen) b += from(first, p, n, 0.9, true); if (p[0] > X.scullery) b += from(second, p, n, 0.3, true) + from(second, p, n, 0.06, false) + 0.0018 * (1 + n[1]);
    return s + b * 0.42;
  };
  // What a polished thing shows: the white hole, the floor in the sun, a doorway.
  const sees = (p, r) => {
    let v = 0;
    if (r[0] < -0.02) { const t = (X.hole - p[0]) / r[0], d = near3(p[2] + r[2] * t, p[1] + r[1] * t); if (d < 0.9 && open(p, r, taken, 0.5)) v = clamp((0.9 - d) / 1.1); for (const [x, k] of [[X.kitchen, 0.62], [X.scullery, 0.5]]) if (p[0] > x + 0.1) { const f = (x - p[0]) / r[0], y = p[1] + r[1] * f, z = p[2] + r[2] * f; v = Math.max(v, k * clamp(1.2 - Math.max(Math.abs(y - 3.2) - 2.6, Math.abs(z + 1.2) - 1.4, 0) * 0.9)); } }
    if (r[1] < -0.05) { const t = -p[1] / r[1], q = add(p, r, t); if (t < 9 && sun([q[0], 0.06, q[2]]) > 0.5) v = Math.max(v, 0.8 * clamp(1.2 - t / 9)); }
    return v;
  };
  return { sun, glare, sees, taken };
}
// From light to a tone between 0 and 1, as an eye sees that has been in the dark for days: it opens wider in the darker room.
const tone = (v, x = -9) => clamp(0.66 + 0.092 * Math.log2(Math.max(v * (1 + 5 * step(X.kitchen - 0.5, X.kitchen + 1.5, x) + 8 * step(X.scullery - 0.3, X.scullery + 1, x)), 1e-6)), 0, 1.4);

module.exports = { VIEW, X, BACK, HIGH, DOOR, HOLE, SUN, near3, blocks, lighting, tone, step };
