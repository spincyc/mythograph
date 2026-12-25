// The lines of the family tree are what the book makes of the two families: "It was not the thorn
// bending to the honeysuckles, but the honeysuckles embracing the thorn" (Ch. 10, ¶12). Earnshaw blood is
// a thorn, Linton blood a honeysuckle, and Cathy, who has both, a thorn with a honeysuckle round it.
// Whoever has no family in the book has a bare stem.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, times, dice } = K;
const { mix } = C;
const f = (points, tint, curved = true) => P.facet(points, tint, curved);
const pen = (points, w, tint, press = [0.8, 0.5]) => P.pen(points, w, { tint, press });

const THORN = { dark: "#1d120b", mid: "#7c5836", light: "#c79a66" };
const VINE = { dark: "#26382f", mid: "#557562", light: "#9dbb93", leaf: "#648a6c", pale: "#8fb08a", petal: "#fbefc9", gold: "#e9c36c", blush: "#e2a48c" };
const BARE = { dark: "#050505", mid: "#2b2624", light: "#9aa3aa" };
const BONE = "#f0e4cb";

const long = (pts) => pts.slice(1).reduce((s, p, i) => s + K.dist(p, pts[i]), 0);
const at = (pts, t) => P.along(pts, t);
const off = ({ at: [x, y], dir: [dx, dy] }, out, on = 0) => [x - dy * out + dx * on, y + dx * out + dy * on];

// A thorn: a crooked stem with long spines, now and then a short dead twig.
function thorn(points, { w = 7, seed = 3, tip = 0.6, spines = 1 } = {}) {
  const rnd = dice(seed), pts = K.smooth(points, 10), len = long(pts), n = Math.round((len / 17) * spines);
  const bent = pts.map((p, i) => (i && i < pts.length - 1 ? [p[0] + rnd(-1.3, 1.3), p[1] + rnd(-1.3, 1.3)] : p)), wide = bent.map((_, i) => w * (1 - ((1 - tip) * i) / bent.length));
  const spine = times(n, (i) => { const t = (i + 0.5) / n, p = at(bent, t), s = i % 2 ? 1 : -1, r = w * 0.36, k = rnd(8, 12.5) * (w / 7) ** 0.5; return [off(p, r * s, -2.6), off(p, (r + k) * s, rnd(1, 5)), off(p, r * s, 2.6)]; });
  return group(f(P.limb(bent, wide.map((v) => v + 2.6)), THORN.dark), f(P.joined(spine.map(([a, b, c]) => [a, b, c])), THORN.light, false), f(P.limb(bent, wide), THORN.mid), pen(bent.map((p, i) => [p[0] - w * 0.12, p[1] - w * 0.2]), w * 0.32, THORN.light));
}
const leaf = (a, b, w, tint) => f(P.leaf(a, b, w), tint);
// One head of honeysuckle: trumpets that open to all sides.
function bloom(x, y, r, turn = 0, seed = 1) {
  const rnd = dice(seed), N = 6;
  return group(times(N, (i) => { const a = turn + (360 / N) * i + rnd(-8, 8), k = r * rnd(0.86, 1.1), p = (d, da) => P.polar(x, y, d * k, a + da); return group(f([p(0.12, -40), p(0.62, -7), p(0.94, -17), p(1.12, -6), p(0.92, 2), p(1.04, 16), p(0.66, 9), p(0.12, 40)], i % 3 ? VINE.petal : VINE.gold), pen([p(0.2, 0), p(0.76, 0)], r * 0.09, VINE.blush)); }), f(P.circle(x, y, r * 0.24, 8), VINE.gold));
}
// A honeysuckle: a winding stem with leaves in pairs and flowers where they are asked for.
function vine(points, { w = 5, seed = 5, tip = 0.6, blooms = [], leaves = 1, size = 1 } = {}) {
  const rnd = dice(seed), pts = K.smooth(points, 9), len = long(pts), n = Math.max(1, Math.round((len / 30) * leaves));
  const pairs = times(n, (i) => { const p = at(pts, (i + 0.6) / (n + 0.2)), k = rnd(12, 16) * size; return [1, -1].map((s) => [off(p, s * w * 0.3), off(p, s * k, rnd(5, 9)), i + s]); }).flat();
  return group(f(P.limb(pts, pts.map((_, i) => (w + 2.2) * (1 - ((1 - tip) * i) / pts.length))), VINE.dark), pairs.map(([a, b, i]) => leaf(a, b, 9.4 * size, i % 2 ? VINE.leaf : VINE.pale)), f(P.limb(pts, pts.map((_, i) => w * (1 - ((1 - tip) * i) / pts.length))), VINE.mid), pen(pts.map(([x, y]) => [x, y - w * 0.2]), w * 0.3, VINE.light), blooms.map(([t, r = 13, s = 0], i) => { const [x, y] = off(at(pts, t), s); return bloom(x, y, r, i * 23, seed + i); }));
}
// The honeysuckle round the thorn, or round a bare stem. It goes over at one turn and behind at the next.
function twined(points, { w = 6, turns, blooms = [], seed = 4, swing = 6.4, leafy = 11, core } = {}) {
  const pts = K.smooth(points, 4), n = turns || Math.max(2, Math.round(long(pts) / 34)), wave = times(n * 12 + 1, (i) => { const t = i / (n * 12); return off(at(pts, t), Math.sin(t * n * 2 * Math.PI) * swing); });
  const part = (front) => times(n * 2, (i) => (i % 2 === (front ? 0 : 1) ? wave.slice(i * 6 + (front ? 0 : 1), i * 6 + 7) : null)).filter(Boolean), rope = (p) => group(f(P.limb(p, 5.6), VINE.dark), f(P.limb(p, 3.8), VINE.leaf));
  const rnd = dice(seed), leaves = times(n, (i) => { const p = at(pts, (i + 0.5) / n); return [1, -1].map((s) => leaf(off(p, s * swing), off(p, s * (swing + leafy), rnd(2, 7)), leafy * 0.73, s > 0 ? VINE.leaf : VINE.pale)); });
  return group(part(false).map(rope), core ? core(points, w) : thorn(points, { w, seed, tip: 0.9 }), part(true).map(rope), leaves, blooms.map(([t, r = 12, s = 0], i) => { const [x, y] = off(at(pts, t), s); return bloom(x, y, r, i * 31, seed + i); }));
}
// A stem without leaf, flower or spine.
const bare = (points, { w = 6, tint = BARE, twigs = 3, tip = 0.7, reach = 1 } = {}) => { const pts = K.smooth(points, 10); return group(f(P.limb(pts, pts.map((_, i) => (w + 3) * (1 - ((1 - tip) * i) / pts.length))), tint.light), times(twigs, (i) => { const p = at(pts, (i + 0.7) / (twigs + 0.4)), s = i % 2 ? 1 : -1, a = off(p, 0), b = off(p, 13 * s * reach, 7 * reach), c = off(p, 17 * s * reach, 13 * reach); return group(pen([a, b, c], w * 0.8, tint.light, [1, 0.5]), pen([a, b, c], w * 0.46, tint.mid, [1, 0.5])); }), f(P.limb(pts, pts.map((_, i) => w * (1 - ((1 - tip) * i) / pts.length))), tint.mid)); };

// ---- signs that are not wood ----
const GOLD = { dark: "#5d3f12", mid: "#d6a53c", light: "#ffe7a0" };
// A wedding ring; one that is not yet given is only its broken outline.
function ring(x, y, r = 12, { open = false } = {}) {
  if (open) return group(times(9, (i) => pen(K.arc(x, y, r, r, i * 40, i * 40 + 25, 4), 5.4, GOLD.dark, [1, 1])), times(9, (i) => pen(K.arc(x, y, r, r, i * 40 + 1.5, i * 40 + 23.5, 4), 3, GOLD.light, [1, 1])));
  const c = [...P.circle(x, y, r, 20), [x + r, y]];
  return group(pen(c, 8, GOLD.dark, [1, 1]), pen(c, 5.2, GOLD.mid, [1, 1]), pen(K.arc(x, y, r, r, 190, 290, 8), 2.2, GOLD.light));
}
// A broken line, for somebody who was taken in and not born.
function broken(points, { w = 3.4, tint = BONE, dash = 12, gap = 8 } = {}) {
  const pts = K.smooth(points, 5), len = long(pts), n = Math.floor((len + gap) / (dash + gap)), step = len / (n * (dash + gap) - gap);
  const part = (i) => { const a = (i * (dash + gap) * step) / len, b = a + (dash * step) / len; return times(4, (j) => at(pts, a + ((b - a) * j) / 3).at); };
  return group(times(n, (i) => pen(part(i), w + 2.4, "#1a120c", [1, 1])), times(n, (i) => pen(part(i), w, tint, [1, 1])));
}
const thin = (points, w = 1.7, tint = BONE) => { const p = K.smooth(points, 8); return group(pen(p, w + 1.8, "#1a120c", [1, 1]), pen(p, w, tint, [1, 1])); };
// The one red line of the sheet: a thread of two strands.
const red = (points, w = 7) => { const p = K.smooth(points, 6); return group(pen(p, w + 2.4, "#3a0710", [1, 1]), f(P.limb(p, w), C.LOVE, false), P.strokes(times(Math.round(long(p) / 8), (i, n) => { const q = at(p, (i + 0.5) / n); return [off(q, w * 0.4, -3), off(q, -w * 0.4, 3)]; }), 1.6, "#ff8a80")); };

module.exports = { THORN, VINE, BONE, thorn, vine, twined, bare, bloom, ring, broken, thin, red };
