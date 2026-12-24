// Those who have the narrow sword, on her upper edge and in her light: the chest with seven chains,
// Uri at the bars of the cell, Escan, Able at the gate of Redhall and before the shield-wall; and
// beyond the tent the king and the last of six brothers, whose five helms lie on the bank.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GOLD, LAPIS, MADDER, STEEL, VELLUM, GREEN } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { gray } = require("./oaths-swords");
const { group, times, dice, shade } = K;
const { lerp, strokes } = P;

// A foot on the edge; what hangs lower goes behind the blade.
const edge = (x) => gray.at(x, -27);
// The narrow sword in a hand at a, with its point toward b.
function narrow(a, b, { long = 58, w = 4.6, lit = 0 } = {}) {
  const d = K.dist(a, b) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = (s, t = 0) => [a[0] + u[0] * s - u[1] * t, a[1] + u[1] * s + u[0] * t];
  return group(lit && strokes([[0.3, 1], [0.62, 1], [0.92, 0.8], [0.3, -1], [0.62, -1], [0.92, -0.8]].map(([t, q]) => [on(long * t, q * 5), on(long * t + 5, q * (5 + lit))]), 1.7, "#dbe6ec"), F(P.blade(on(3), on(long), w, 0.14), "#c9d0d4"), l([on(6), on(long * 0.8)], 1.2, "#66717b"), l([on(3, -6.4), on(3, 6.4)], 2.4, "#aebac2", [1, 1]), l([on(2), on(-9)], 2.8, VELLUM.white, [1, 1]), dot(...on(-10.4), 2.2, "#aebac2"));
}
// An iron chest under seven chains (II p. 839). It stands level behind the edge. Four chains go over
// the lid and hang straight down, three are slung from side to side, and each has its lock at its lowest link.
function chain(pts) {
  const ends = pts.reduce((sum, p, i) => [...sum, i ? sum[i - 1] + K.dist(pts[i - 1], p) : 0], []), long = ends.at(-1), n = Math.round(long / 5.8);
  const on = (s) => { const i = Math.max(1, ends.findIndex((e) => e >= Math.min(s, long) - 1e-6)); return lerp(pts[i - 1], pts[i], (Math.min(s, long) - ends[i - 1]) / (ends[i] - ends[i - 1])); };
  return P.facet(P.joined(times(n, (i) => { const a = on((i / n) * long), b = on(((i + 1.15) / n) * long), d = K.dist(a, b) || 1, w = i % 2 ? 0.9 : 2.1, q = [(-(b[1] - a[1]) / d) * w, ((b[0] - a[0]) / d) * w], m = lerp(a, b, 0.5); return [a, [m[0] + q[0], m[1] + q[1]], b, [m[0] - q[0], m[1] - q[1]]]; })), "#d3dbe0", false);
}
function chest() {
  const x = 292, low = edge(x) + 34, top = low - 98, W = 47;
  const slung = [[38, 5, 6], [W, 11, 17], [W, 17, 27]], hung = [[-37, 24], [-19, 36], [19, 50], [37, 60]];
  const lock = (a, b) => group(l([[a - 3, b + 3], [a - 2.8, b - 1.4], [a, b - 3], [a + 2.8, b - 1.4], [a + 3, b + 3]], 1.8, "#262c36", [1, 1]), F([[a - 5.2, b + 2], [a + 5.2, b + 2], [a + 4.6, b + 11], [a - 4.6, b + 11]], GOLD.leaf), dot(a, b + 6.4, 1.3));
  return group(F([[-W, 20], [W, 20], [W, 116], [-W, 76]].map(([u, v]) => [x + u, top + v]), "#4b535f"), F([[-W - 2, 21], [-W + 1, 8], [-W + 14, 0], [W - 14, 0], [W - 1, 8], [W + 2, 21]].map(([u, v]) => [x + u, top + v]), "#626d7a"), f([[W - 16, 22], [W, 22], [W, 116], [W - 16, 109]].map(([u, v]) => [x + u, top + v]), "#39414c"), l([[x - W - 1, top + 21], [x + W + 1, top + 21]], 2, "#262c36", [1, 1]),
    hung.map(([u, v]) => chain([[x + u, top + 1], [x + u, top + v]])), slung.map(([w, y, sag]) => chain(times(9, (i) => { const s = i / 4 - 1; return [x + w * s, top + y + sag * (1 - s * s)]; }))),
    hung.map(([u, v]) => lock(x + u, top + v)), slung.map(([, y, sag]) => lock(x, top + y + sag)));
}
function uri() {
  const x = 386, y = edge(x), me = { x, y: edge(x) + 1, scale: 0.84, pose: { ...C.POSES.stand, chest: [-1, -75], hands: [[17, -72], [-20, -92]], legs: [[[7, -26], [11, -3]], [[-5, -25], [-7, -3]]], tilt: -8 } }, { hand, far } = C.spots("uri", me), cell = x + 48, low = edge(cell);
  return group(F([[cell - 28, low + 24], [cell - 28, low - 66], [cell - 18, low - 84], [cell, low - 92], [cell + 18, low - 84], [cell + 28, low - 66], [cell + 28, low + 24]], "#59606e"), f([[cell - 21, low + 24], [cell - 21, low - 62], [cell - 13, low - 77], [cell, low - 83], [cell + 13, low - 77], [cell + 21, low - 62], [cell + 21, low + 24]], "#1d2130"),
    C.person("able", { state: "prisoner", x: cell + 1, y: low + 10, scale: 0.7, flip: true, bare: true }), l([[cell - 21, low - 44], [cell + 21, low - 44]], 2.4, "#39414c", [1, 1]), strokes(times(5, (i) => [[cell - 16 + i * 8, low + 20], [cell - 16 + i * 8, low - 80 + Math.abs(i - 2) * 5]]), 3, "#39414c"),
    narrow(hand, [hand[0] - 14, hand[1] - 40], { long: 52, lit: 8 }), C.person("uri", me), group(F(P.limb([[far[0] - 2, far[1] - 5], [far[0] + 5, far[1] + 38]], [7, 5]), "#c8a45e"), l([[far[0] - 2.6, far[1] - 5], [far[0] + 1.4, far[1] - 5.6]], 4, "#f7f1e0", [1, 1]), [0.24, 0.5, 0.76].map((t, i) => dot(...lerp([far[0] - 1.6, far[1] - 4], [far[0] + 4.6, far[1] + 36], t), 1.6, i % 2 ? LAPIS.mid : MADDER.red))));
}
function escan() {
  const x = 484, me = { x, y: edge(x) + 1, scale: 0.86, pose: { hip: [-4, -45], chest: [11, -66], legs: [[[5, -25], [6, -3]], [[-6, -25], [-7, -3]]], hands: [[38, -57], [32, -51]], tilt: 20 } }, { hand, far } = C.spots("escan", me), m = lerp(hand, far, 0.5);
  return group(C.person("escan", { ...me, bare: true }), narrow([m[0] + 22, m[1] - 4], [m[0] - 30, m[1] + 3], { long: 60, lit: 7 }), F(P.ellipse(m[0] - 2, m[1] + 2, 4.6, 3.4, 8), "#f3d2b0"));
}
// At Redhall women as tall as trees overturn the tower on wheels, at night and in the rain.
function redhall() {
  const x = 574, WOODS = ["#a0743f", "#6d4a29"], t = (u, v) => { const a = -0.2; return [x + u * Math.cos(a) - v * Math.sin(a), edge(x) + 6 + u * Math.sin(a) + v * Math.cos(a)]; };
  const woman = { x: x + 52, y: edge(x + 52) + 8, scale: 0.64, flip: true, pose: { hip: [-4, -46], chest: [7, -72], legs: [[[9, -27], [10, -3]], [[-9, -24], [-17, -5], 20]], hands: [[31, -80], [28, -66]], tilt: 4 } };
  return group(F([t(-21, 20), t(-17, -112), t(17, -112), t(21, 20)], WOODS[0]), f([t(-21, 20), t(-17, -112), t(-7, -112), t(-8, 20)], WOODS[1]), F([t(-20, -112), t(-20, -124), t(-12, -124), t(-12, -118), t(-4, -118), t(-4, -124), t(4, -124), t(4, -118), t(12, -118), t(12, -124), t(20, -124), t(20, -112)], WOODS[0]), strokes([[t(-20, -30), t(20, -30)], [t(-19, -58), t(19, -58)], [t(-18, -88), t(18, -88)], [t(-19, -56), t(20, -32)], [t(-18, -86), t(19, -62)]], 2.6, "#3d2a1a"), f([t(-6, -106), t(7, -106), t(7, -90), t(-6, -90)], "#2a1c14"), F(P.circle(...t(17, 4), 11, 10), WOODS[1]), dot(...t(17, 4), 3, "#3d2a1a"), C.person("skjaldmey", woman));
}
// Before the shield-wall the sword goes ahead of him and draws him on (II p. 893).
function wall() {
  const x = 658, me = { state: "returned", x: x - 6, y: edge(x - 6) + 1, scale: 0.84, fine: false, pose: { hip: [-2, -45], chest: [7, -71], legs: [[[14, -30], [19, -4]], [[-8, -24], [-21, -9], 34]], hands: [[34, -64], [-12, -50]], tilt: -4 } }, { far } = C.spots("able", me);
  return group(C.person("able", { ...me, bare: true }), narrow(far, [far[0] + 40, far[1] - 5], { long: 54, w: 5, lit: 9 }));
}
const rain = () => { const rnd = dice(6); return strokes(times(30, () => { const x = rnd(520, 690), y = rnd(172, 300); return [[x, y], [x - 4, y + 13]]; }), 1.1, LAPIS.sky); };
function caan() {
  const x = 1242, king = { x: x - 40, y: edge(x - 40) + 1, scale: 0.94, pose: { hip: [0, -46], chest: [6, -72], legs: [[[14, -27], [20, -3]], [[-6, -24], [-17, -4]]], hands: [[31, -66], [-6, -50]], tilt: 4 } }, { far } = C.spots("arnthor", king), foe = { x: x + 34, y: edge(x + 34) + 8, scale: 0.94, flip: true, pose: { hip: [-4, -44], chest: [-13, -69], legs: [[[8, -26], [18, -8], -14], [[-6, -24], [-10, -3]]], hands: [[8, -92], [-30, -88]], tilt: -16 } };
  const [sx, sy] = [foe.x, foe.y], splash = group(l([[sx - 34, sy - 5], [sx - 20, sy - 12], [sx - 6, sy - 7], [sx + 8, sy - 14], [sx + 22, sy - 8], [sx + 40, sy - 13], [sx + 60, sy - 7]], 3, "#dbe6ec", [0.6, 0.4]), strokes([[[sx - 24, sy - 16], [sx - 30, sy - 27]], [[sx - 12, sy - 17], [sx - 14, sy - 30]], [[sx + 18, sy - 17], [sx + 22, sy - 29]], [[sx + 30, sy - 17], [sx + 39, sy - 26]]], 3, "#dbe6ec"));
  return { men: group(C.person("black_caan", { state: "black", ...foe }), C.person("arnthor", { ...king, bare: true }), narrow(far, [far[0] + 40, far[1] - 6], { long: 50, lit: 7 })), splash };
}
// The river over his feet. It is nobody's, so it goes between him and the foam.
const flood = () => { const sx = 1276, sy = edge(sx) + 8; return f([[sx - 34, sy - 4], [sx - 20, sy - 12], [sx - 6, sy - 7], [sx + 8, sy - 14], [sx + 22, sy - 8], [sx + 40, sy - 13], [sx + 62, sy - 6], [sx + 78, sy + 20], [sx - 20, sy + 20]], "#2f5f86"); };
// The helms of the five who died as was foretold: red, brown, white, golden and blue (II p. 874).
const helms = () => group([["#b3282d", 1052], ["#7c5532", 1077], ["#f2efe4", 1102], ["#e2b13a", 1127], ["#2f56a6", 1152]].map(([tint, x], i) => K.place(group(F([[-9.4, 2.4], [-9.8, -14], [-6.4, -21.4], [1, -24.6], [8.2, -21.8], [11, -14.2], [10.6, 2.6], [3, 5.4], [-4, 4.6]], tint), f([[-9.4, 2.4], [-9.8, -14], [-6.4, -21.4], [-3.4, -14], [-3.8, 4.4]], shade(tint, 0.66)), l([[-6.8, -10.2], [2.4, -9.2], [10.4, -10.4]], 2.4, "#17141a", [0.8, 0.8])), x, edge(x) - 1, { scale: 0.82, turn: [38, 14, 62, -8, 40][i] })));

module.exports = { chest, uri, escan, redhall, wall, rain, caan, flood, helms, narrow, edge };
