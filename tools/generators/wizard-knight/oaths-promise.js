// Under the black sword, in the forest: how Able comes to want her and no other. Sir Ravd lets a
// boy hold his sword by the fire; Able vows to Disiri; Toug draws what he cannot say; and by one tree
// hang and stand the mace that Able carries instead and what is left of Ravd's sword.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GOLD, LAPIS, MADDER, OPAL, STEEL, VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { eterne } = require("./oaths-swords");
const { mesh, kneeling } = require("./oaths-borne");
const { group, times } = K;
const { lerp, strokes } = P;

const FOOT = 896;
// Ravd's sword: gold on the blade, bronze and black horsehide, a gold lion's head (I p. 48).
function battlemaid(a, b, { long = 52, w = 6, broken } = {}) {
  const d = K.dist(a, b) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = (s, t = 0) => [a[0] + u[0] * s - u[1] * t, a[1] + u[1] * s + u[0] * t], q = w / 6;
  const lion = group(F(P.star(...on(-13 * q), 6.4 * q, 4.6 * q, 8), GOLD.dark), F(P.circle(...on(-13.6 * q), 3.6 * q, 8), GOLD.leaf), dot(...on(-14.4 * q, 1.4 * q), 0.7 * q), dot(...on(-14.4 * q, -1.4 * q), 0.7 * q));
  return group(F(broken ? [on(2, -w / 2), on(long * 0.8, -w * 0.46), on(long * 0.72, -w * 0.1), on(long, w * 0.1), on(long * 0.9, w * 0.45), on(2, w / 2)] : P.blade(on(2), on(long), w, 0.14), STEEL.light), l([on(6), on(long * 0.7)], 1.5 * q, GOLD.dark), l([on(1.4, -8 * q), on(1.4, 8 * q)], 3 * q, GOLD.dark, [1, 1]), l([on(0), on(-9 * q)], 3.4 * q, "#1c181a", [1, 1]), w > 10 && [-3, -6].map((s) => l([on(s * q, -1.9 * q), on((s - 0.6) * q, 1.9 * q)], 0.8 * q, GOLD.dark, [1, 1])), lion);
}
function fire() {
  const x = 424, S = 1.14, boy = { state: "boy", x: x + 58, y: FOOT, scale: S, flip: true, pose: { ...C.POSES.strike, hands: [[15, -52], [10, -101]], tilt: -12 } }, { hand } = C.spots("able", boy);
  return group(f(P.ellipse(x + 2, FOOT - 5, 98, 13, 12), "#4a5f34"), f(P.ellipse(x, FOOT - 4, 62, 9, 12), "#8a6b2f"), F(P.limb([[x - 80, FOOT - 20], [x - 32, FOOT - 17]], [18, 16], { cap: true }), "#5d4430"), C.person("ravd", { x: x - 62, y: FOOT, scale: S, pose: { ...C.POSES.sit, hands: [[24, -38], [17, -33]], tilt: -6 }, bare: true, fine: true }),
    F(P.flame(x, FOOT, 34, 56, 3), OPAL.crimson), f(P.flame(x - 1, FOOT - 1, 23, 38, 1), OPAL.orange), f(P.flame(x + 1, FOOT - 1, 13, 22), OPAL.gold), l([[x - 23, FOOT - 1], [x + 22, FOOT - 8]], 6.4, "#4a3220", [1, 1]), l([[x + 23, FOOT], [x - 19, FOOT - 8]], 6.4, "#5d4430", [1, 1]),
    battlemaid(hand, [hand[0] - 24, hand[1] - 34], { long: 60, w: 8 }), C.person("able", { ...boy, bare: true, fine: true }), f(P.ellipse(...hand, 4.6, 4.4, 7), "#f3d2b0"));
}
const vow = () => group(C.person("disiri", { x: 622, y: FOOT, scale: 1.16, flip: true, pose: { ...C.POSES.stand, hands: [[13, -46], [20, -58]], tilt: 6 } }), kneeling(FOOT + 2, C.person("able", { x: 568, y: FOOT + 2, scale: 1.12, bare: true, fine: true, pose: { ...C.POSES.kneel, hands: [[27, -58], [6, -48]], tilt: -14 } })));
// On one tree hang the bar of steel that he will carry and its scabbard of white rayskin, and
// between two stones under it stands what is left of Ravd's sword (I pp. 106, 111-112).
const TREE = 1300;
function broken() {
  const x = 1206, stone = (a, w, h, t) => group(F([[a - w, FOOT + 3], [a - w * 0.9, FOOT - h * 0.6], [a - w * 0.2, FOOT - h], [a + w * 0.7, FOOT - h * 0.8], [a + w, FOOT + 3]], t), f([[a - w, FOOT + 3], [a - w * 0.9, FOOT - h * 0.6], [a - w * 0.2, FOOT - h], [a - w * 0.3, FOOT + 3]], "#4d5660"));
  return group(battlemaid([x + 2, FOOT - 48], [x - 3, FOOT], { long: 42, w: 14, broken: true }), stone(x - 24, 22, 34, "#7a838a"), stone(x + 25, 24, 27, "#8d959a"));
}
function mace() {
  const y = FOOT - 122, a = TREE - 14, b = TREE + 16, at = (x, pts) => pts.map(([u, v]) => [x + u * 1.7, y + v * 1.7]);
  return group(l([[a, y - 6], [a + 3, y - 46]], 2.6, VELLUM.brown, [1, 1]), l([[b, y - 12], [b + 2, y - 38]], 2.6, VELLUM.brown, [1, 1]),
    F(at(a, [[-4, -2], [4, -3], [5, 47], [1.4, 53], [-3, 47]]), VELLUM.white), f(at(a, [[1, -2.6], [4, -3], [5, 47], [1.4, 53], [1.4, 47]]), "#d5d2c6"), strokes(times(10, (i) => at(a, [[-1.6 + (i % 2) * 2.4, 3 + i * 4.4], [0 + (i % 2) * 2.4, 3.8 + i * 4.4]])), 1.7, "#a7b1b8"),
    F(at(b, [[-2.8, 6], [2.8, 6], [3.2, 46], [0, 49], [-3, 46]]), STEEL.mail), l(at(b, [[-1.2, 8], [-1, 44]]), 2.6, STEEL.light), l(at(b, [[-7, 5], [7, 5]]), 4.6, STEEL.dark, [1, 1]), l(at(b, [[0, 4], [0, -6]]), 5.4, VELLUM.dark, [1, 1]), dot(...at(b, [[0, -7]])[0], 3.8, STEEL.dark));
}
// He cannot say it, so he draws it: a long mark on a flat stone and a small one across (I p. 417).
function toug() {
  const x = 716, y = FOOT, sx = x + 40, COAL = "#1d1a1c", me = { x, y, scale: 1.2, fine: true, pose: { hip: [-4, -21], chest: [4, -47], legs: [[[17, -27], [15, -3]], [[-1, -4], [-19, -7], 82]], hands: [[33, -30], [6, -60]], tilt: 16 } }, { far } = C.spots("toug", me);
  return group(F([[sx - 26, y + 2], [sx - 24, y - 22], [sx - 8, y - 33], [sx + 26, y - 35], [sx + 36, y - 20], [sx + 34, y + 3]], "#a9afb0"), f([[sx - 26, y + 2], [sx - 24, y - 22], [sx - 20, y - 23], [sx - 18, y + 2.4]], "#6f777c"), l([[sx - 10, y - 26], [sx + 26, y - 8]], 3.4, COAL, [1, 0.6]), l([[sx - 6, y - 14], [sx + 3, y - 28]], 3.2, COAL, [1, 1]),
    kneeling(y, C.person("toug", { ...me, bare: true })), l([far, [far[0] + 7, far[1] + 5]], 3.4, COAL, [1, 1]));
}

// Her own scabbard at her hilt: gold set with stones, and the belt of fine mesh (I p. 422).
function scabbard() {
  const on = (u, v) => eterne(u, 134 + v), half = 27, gem = (u, v, r, t) => { const [x, y] = on(u, v); return group(F(P.circle(x, y, r + 2.6, 9), GOLD.dark), F(P.circle(x, y, r, 9), t), dot(x - r * 0.3, y - r * 0.3, r * 0.28, "#ffffff")); };
  return group(F([on(-90, -half + 4), on(222, -half), on(226, 0), on(222, half), on(-90, half - 4)], GOLD.leaf), f([on(-90, 6), on(224, 8), on(222, half), on(-90, half - 4)], GOLD.dark), l([on(-90, -half + 10), on(220, -half + 6)], 3, GOLD.pale, [1, 1]),
    [44, 118, 192].map((u) => group(F([on(u - 6, -half - 1), on(u + 6, -half - 1), on(u + 6, half + 1), on(u - 6, half + 1)], GOLD.light), l([on(u, -half), on(u, half)], 1.6, GOLD.old, [1, 1]))),
    gem(80, 0, 9, MADDER.red), gem(155, 0, 9, LAPIS.mid), gem(16, 0, 7, "#f3f7f7"), [[62, -14], [62, 14], [100, -14], [100, 14], [137, -14], [137, 14], [174, -14], [174, 14]].map(([u, v], i) => dot(...on(u, v), 3, [LAPIS.mid, MADDER.red][i % 2])),
    F([on(212, -half - 3), on(226, -half - 4), on(226, half + 4), on(212, half + 3)], GOLD.light), mesh([on(196, 24), on(170, 50), on(110, 46), on(70, 30), on(96, 14), on(150, 34), on(205, 58), on(240, 40)], 8), F([on(234, 32), on(252, 28), on(256, 44), on(238, 50)], GOLD.light), dot(...on(245, 38.6), 3, MADDER.red));
}
module.exports = { fire, vow, broken, mace, toug, scabbard, FOOT, TREE };
