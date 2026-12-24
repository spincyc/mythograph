// The Canopy: a wall of living fae round the rakhlands. It goes up through the middle of the
// Worldsend Mountains, along the northern coast and at times over the water, off the eastern shore
// and back through the swamps of the south (Black Sun Rising, Ch. 12). To the plain eye it is like
// the face of a lake seen from beneath, clear and never still (Ch. 28). It is drawn as a curtain,
// in silver and pale violet, for it is no part of the current.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const G = require("./land-ground");
const { group, times, dice } = K;
const { many, flat } = G;

const VEIL = { white: "#f3eefb", pale: "#c9bfe6", mid: "#8f86b8", dim: "#4d4770" };
// The foot of the curtain, once round, from the north-west against the sun: north, west, south, east.
const ROUND = [[1312, 640], [1300, 570], [1240, 520], [1150, 498], [1050, 512], [950, 514], [860, 532], [770, 528], [690, 556], [640, 602], [622, 680], [628, 760], [640, 840], [690, 906], [780, 936], [900, 944], [1020, 936], [1130, 944], [1230, 922], [1296, 862], [1322, 770], [1318, 700]];
const line = K.smooth([...ROUND, ROUND[0]], 8);

// One stretch of the curtain, from a to b (0 to 1, once round). It hangs in folds: one sees the
// ground through it, and light runs up and down in the bends.
function curtain(a, b, { h = 50, seed = 3, fold = 26 } = {}) {
  const rnd = dice(seed), way = line.slice(Math.floor(a * line.length), Math.floor(b * line.length) + 1), n = Math.round(((b - a) * 2100) / (fold / 4));
  const foot = times(n + 1, (i) => { const { at: [x, y], dir: [u, v] } = P.along(way, i / n), k = (i * Math.PI) / 2, w = (4.6 + 2.4 * Math.sin(i / 7)) * (0.3 + 0.7 * Math.abs(u)); return [x + Math.sin(k) * w * v + Math.cos(k) * u * 3, y - Math.sin(k) * w * Math.abs(u) + Math.cos(k) * v * 3]; });
  const tall = foot.map((_, i) => h * (0.74 + 0.16 * Math.sin(i / 5.3 + seed) + 0.14 * Math.sin(i / 2.1))), top = (i, k = 1) => [foot[i][0] + 3 * Math.sin(i / 3), foot[i][1] - tall[i] * k];
  const pleats = (from, k) => { const out = []; for (let i = from; i < n; i += 4) out.push([foot[i], foot[i + 1], foot[Math.min(n, i + 2)], top(Math.min(n, i + 2), k), top(i + 1, k), top(i, k)]); return out; };
  const veil = (rings, tint) => K.shape(P.joined(rings), "glow", tint), bends = times(Math.floor(n / 2), (i) => 2 * i + 1).map((i) => { const [x, y] = foot[i], [p, q] = top(i, rnd(0.7, 1.24)), w = rnd(0.9, 2.3); return [[x - w * 0.4, y], [x + (p - x) * 0.4 - w * 0.7, y + (q - y) * 0.4], [p, q], [x + (p - x) * 0.4 + w * 0.7, y + (q - y) * 0.4], [x + w * 0.4, y]]; });
  return group(veil([[...foot, ...foot.map((_, i) => top(i)).reverse()]], VEIL.pale), veil(pleats(0, 0.92), VEIL.white), veil(pleats(0, 0.5), VEIL.white), many(bends.filter((_, i) => i % 3), VEIL.mid), many(bends.filter((_, i) => i % 3 === 0), VEIL.white), flat(G.band(foot, () => 1.5), VEIL.pale));
}

module.exports = { VEIL, ROUND, line, curtain };
