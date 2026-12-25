// The Black Smoke. It is heavier than the densest smoke, runs down into the valleys and lies there like a pool, banks up against
// the hills and sends out arms (Book I, chapters 15 and 17). So it is poured here over the real heights: from the places where the
// canisters burst it goes first where the ground is low.
"use strict";

const K = require("../../kit/shapes");
const S = require("./sculpt");
const E = require("./land-eye");
const { layer } = require("./land-country");
const { clamp, step } = S;

const BOX = [-42, -31, 6, 14], CELL = 0.25;
// Where it was laid: [x, y, start]. A later start gives a smaller pool.
const POURED = [[-26, -8.6, 0], [-20.4, -11, 0], [-19.6, -14.4, 0.4], [-16.2, -4.6, 0.5], [-14.4, 1, 1.4], [-12, 0.2, 1.8], [-13.6, -13, 0], [-16.4, -15.6, 0], [-11.6, -11.6, 0.6], [-8.6, -10.6, 0.8], [-6, -9.6, 1.6], [-11.8, -5, 2.2], [-22.8, -23, 0.2], [-25, -23.4, 0.4], [-23, -17, 0.8], [-28, -20, 1.9], [-8.3, -4, 2.2], [-6.6, -8.6, 1.2], [-9, -8, 1], [-15.2, -2.2, 1.6], [-20.5, -6, 0.4], [-7.2, -10, -0.8], [-6.6, -9.8, -0.9], [-6, -9.6, -0.9], [-5.4, -9.4, -0.8], [-4.8, -9.2, -0.3]];
// What it spared: Hampton Court, Bushey Park and Twickenham in one patch, the house at Halliford, Castle Hill at Ealing (Book II, chapter 1; Book I, chapter 16).
// Outside Richmond the narrator finds no trace of it on Monday evening, so Sheen and Kew have no more than the veil.
const SPARED = [[-16.6, -9.8, 1], [-15.2, -9.4, 1.6], [-14.3, -8.2, 1.3], [-13.6, -6.9, 1.4], [-12.9, -6.4, 0.8], [-14.2, -11.4, 1.9], [-9.4, -4.7, 1.3], [-11.4, -3, 0.9], [-20.76, -11.8, 1.1], [-12.9, 1.9, 0.7]];

// Along the rivers it runs fastest.
const BEDS = ["River Thames", "River Wey", "River Mole", "River Colne", "River Brent", "Hogsmill River", "Beverley Brook", "River Crane", "Yeading Brook", "River Wandle"];
function pour() {
  const mud = S.noise(19);
  const w = Math.round((BOX[2] - BOX[0]) / CELL) + 1, h = Math.round((BOX[3] - BOX[1]) / CELL) + 1, T = new Float32Array(w * h).fill(99), cost = new Float32Array(w * h);
  const xy = (i) => [BOX[0] + (i % w) * CELL, BOX[1] + Math.floor(i / w) * CELL];
  for (let i = 0; i < w * h; i++) { const [x, y] = xy(i), g = E.height([x, y]), floor = 6 + clamp((-8 - x) / 22) * 13 + clamp((-14 - y) / 10) * 8, up = Math.max(0, g - floor); let c = (0.34 + (up / 13) ** 1.7) * (0.25 + 2.3 * Math.max(0, mud.many(x / 1.9, y / 1.9, 3)) ** 1.6) * (1 + 0.45 * clamp(-27 - x, 0, 9)) * (1 + 0.5 * clamp(x + 7, 0, 9)); cost[i] = c; }
  for (const [n, , flat] of E.D.rivers) if (BEDS.includes(n)) { const l = E.pairs(flat); l.slice(1).forEach((b, i) => { const a = l[i], n = Math.ceil(K.dist(a, b) / 0.1); for (let k = 0; k <= n; k++) { const x = Math.round((a[0] + ((b[0] - a[0]) * k) / n - BOX[0]) / CELL), y = Math.round((a[1] + ((b[1] - a[1]) * k) / n - BOX[1]) / CELL); if (x > 0 && y > 0 && x < w - 1 && y < h - 1) for (const j of [0, 1, w]) cost[y * w + x + j] = Math.min(cost[y * w + x + j], 0.15); } }); }
  for (let i = 0; i < w * h; i++) { const [x, y] = xy(i); for (const [a, b, r] of SPARED) cost[i] += 9 * step(r, r * 0.7, Math.hypot(x - a, y - b) + (mud.many(x / 0.8 + 40, y / 0.8, 2) - 0.5) * 0.9 * Math.min(1, r)); }
  const heap = []; const push = (t, i) => { heap.push([t, i]); let k = heap.length - 1; while (k) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } }, pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { let c = 2 * k + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[k][0] <= heap[c][0]) break; [heap[k], heap[c]] = [heap[c], heap[k]]; k = c; } } return top; };
  for (const [x, y, t] of POURED) { const i = Math.round((y - BOX[1]) / CELL) * w + Math.round((x - BOX[0]) / CELL); T[i] = t; push(t, i); }
  while (heap.length) { const [t, i] = pop(); if (t > T[i] + 1e-5) continue; const cx = i % w, cy = (i / w) | 0; for (const [a, b, l] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]]) { const x = cx + a, y = cy + b; if (x < 0 || y < 0 || x >= w || y >= h) continue; const j = y * w + x, n = t + l * CELL * (cost[i] + cost[j]) * 0.5; if (n < T[j]) { T[j] = n; push(n, j); } } }
  return ([x, y]) => { const u = (x - BOX[0]) / CELL, v = (y - BOX[1]) / CELL; if (u < 0 || v < 0 || u >= w - 1 || v >= h - 1) return 99; const i = u | 0, j = v | 0, p = u - i, q = v - j, g = (a, b) => T[(j + b) * w + i + a]; return (g(0, 0) * (1 - p) + g(1, 0) * p) * (1 - q) + (g(0, 1) * (1 - p) + g(1, 1) * p) * q; };
}

function ink(limit = 2.45) {
  const T = pour(), nz = S.noise(41), nw = S.noise(8);
  const body = (x, y) => { const g = E.back([x, y]); if (!g) return -9; return Math.min(1.6, limit - T(g)) * 0.8 + (nz.many(x / 9, y / 9, 3) - 0.5) * 0.75 + (nw.many(x / 30, y / 30, 2) - 0.5) * 0.9; };
  const box = [0, 330, 560, 630], o = { cell: 2.2, off: 0.75, least: 26, soft: 1, snap: 0.5 };
  const veil = layer(box, body, [-0.7], ["#22161c"], { ...o, kind: "shade", soft: 2, least: 90, off: 1.1, snap: 1 });
  const black = layer(box, body, [-0.3, 0.06], ["#5a4d4c", "#1f191c"], o);
  // Its surface is a slow, heavy swell with a dull shine on the side of the morning.
  const swell = (x, y) => nw.many(x / 58 - y / 160, y / 21, 3) * 1.25 + nz.many(x / 19, y / 9, 2) * 0.3;
  const top = (x, y) => (body(x, y) < 0.34 || body(x + 4, y) < 0.3 || body(x - 4, y) < 0.3 ? -1 : 0.5 + (swell(x + 6, y - 2) - swell(x - 6, y + 2)) * -1.9);
  const shine = layer(box, top, [0.66, 0.92], ["#463c41", "#6d6166"], { cell: 2.6, off: 1, least: 70, soft: 1 });
  const deep = layer(box, body, [0.12], ["#22161c"], { ...o, kind: "shade", least: 200, off: 1.3, soft: 1, snap: 1 });
  return { part: K.group(veil, black, shine, deep), body };
}
module.exports = { ink, pour };
