// The seven Ables of The Boy in the Water, and the boy under each of them.
//
// Every Able stands on the far bank, or is caught over the water, and the same boy hangs from the same
// place in the river, in the pose of the first. Only the last water is a true mirror.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { F, f, l, HATS } = require("./cast-head");
const { GOLD, GREEN, MADDER, STEEL, VELLUM } = require("./common");
const { WATER, GROUND, grounded, lean } = require("./timeline-river");
const { group, times, dice } = K;
const { glow, pen, strokes, limb } = P;

const M = 1.7;
const AT = { cabin: 70, night: 290, fall: 566, back: 822, sword: 990, fire: 1190, dawn: 1310 };
const able = (state, x, more = {}) => C.person("able", { state, x, y: GROUND, scale: M, fine: true, ...more });

// The straight branch that wants to be a bow, held like a staff.
const BRANCH = group(pen([[2, 40], [0, 0], [-1.5, -52]], 3.4, { tint: "#d2722c", press: [0.9, 0.5] }), strokes([[[0.6, 20], [5.4, 15]], [[0, 6], [-5, 1]], [[-0.4, -12], [4.4, -17]], [[-1, -28], [-5.4, -33]], [[-1.2, -40], [3, -45]]], 1.7, "#d2722c"));
const BOY = { pose: { ...C.POSES.stand, hands: [[13, -43], [-19, -58]], tilt: 0 }, hold: BRANCH };
const mirrored = (part, x) => K.place(part, x, 2 * WATER - GROUND + 1, { turn: 180, flip: true });
// Light that lies on moving water, over whatever is mirrored in it.
function ripples(x, wide, high, tint, seed) {
  const rnd = dice(seed);
  return strokes(times(Math.round(high / 17), (i) => { const y = WATER + 24 + i * 17 + rnd(-3, 3), w = wide * rnd(0.35, 0.95), u = x - wide / 2 + rnd(0, wide - w); return [[u, y], [u + w, y + rnd(-0.5, 0.5)]]; }), 1.6, tint);
}
const inWater = (x, tint, seed) => group(mirrored(C.person("able", { state: "boy", scale: M, fine: true, ...BOY }), x), ripples(x, 84, 100, tint, seed));

// ── the light of the oath ──
const light = (x, y, r) => group([1, 0.66, 0.4].map((k, i) => glow(P.circle(x, y, r * k, 12), [GOLD.leaf, GOLD.light, "#fffbe6"][i])), strokes(times(9, (i) => { const a = i * 40 + 12; return [P.polar(x, y, r * 0.5, a), P.polar(x, y, r * (i % 2 ? 1.5 : 1.15), a)]; }), 1.8, GOLD.pale));

// ── the ages ──
const cabin = () => able("boy", AT.cabin, BOY);
// He stands at the mouth of her cave, in the gray wool he came in, and looks out at the river. She stays behind in
// the shade of the moss, and a curtain of leaves hangs over the way out.
function night() {
  const x = AT.night, u = x - 62, y = GROUND;
  const her = C.person("disiri", { state: "robed", x: u, y: y - 6, scale: M * 0.72, fine: true, pose: { ...C.POSES.stand, hands: [[11, -44], [-11, -44]], elbows: [-1, 1], tilt: 0 } });
  const shade = P.shadow([[u - 30, y], [u - 31, y - 90], [u - 24, y - 158], [u - 2, y - 204], [u + 26, y - 214], [u + 27, y - 100], [u + 26, y]]);
  const him = able("kept", x, { pose: { ...C.POSES.stand, hands: [[15, -43], [-14, -43]], tilt: 2 } });
  const rnd = dice(12), leaves = [[u + 21, 214, 148], [x + 27, 178, 96], [x + 34, 150, 52]].map(([a, top, low], i) => group(strokes([[[a, y - top], [a + 1, y - low]]], 1.6, "#3f6d38"), times(Math.round((top - low) / 11), (n) => { const v = y - top + 6 + n * 11, d = n % 2 ? 1 : -1; return f(P.leaf([a, v], [a + d * rnd(6, 8.5), v + 8], 5.4), ["#6f9a4a", "#86ad55", "#557f3e"][(n + i) % 3]); })));
  return group(her, shade, him, leaves);
}
// The third of the maidens has him: one strong arm across his back and beneath his right arm (I p. 429). His head comes no higher than her chin.
function fall() {
  const seat = { hip: [0, -62], chest: [5, -88], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[27, -70], [13, -72]], elbows: [-1, -1], tilt: 14 };
  const her = C.person("alvit", { x: -8, y: -27, scale: 1, hold: null, fine: true, pose: seat });
  const him = K.place(C.person("able", { state: "falling", scale: 1, hold: K.place(C.THINGS.eterne(46), 0, 0, { turn: 236 }), fine: true, pose: { hip: [0, -46], chest: [-1, -74], legs: [[[13, -31], [19, -9], -20], [[0, -23], [-10, -1], 22]], hands: [[27, -86], [-22, -51]], elbows: [1, 1], tilt: -14 } }), 0, -43, { turn: 24 });
  const sleeve = "#cdd9e0", arm = group(F(P.circle(-12, -139, 8, 10), sleeve), F(limb([[-14, -135], [-2, -119], [14, -114], [36, -115]], [13, 13, 12, 9]), sleeve), f(P.circle(-11.4, -135.6, 6, 9), sleeve), l([[-8, -131], [2, -117.6], [28, -114]], 1.2, "#8d9ba6"), F([[34, -120], [41, -121], [46, -117], [45, -112], [39, -109], [34, -110]], "#f3d2b0"));
  return K.place(K.place(group(lean(C.horse({ pose: "leap" }), { reach: 0.4, crisp: 14 }), her, him, arm), 0, 90), AT.fall, 270, { scale: 1.36, turn: -14 });
}
// He has taken off the helm with the black dragon and holds it before him (II p. 459).
function back() {
  const x = AT.back, s = 1.16, helm = K.place(HATS.helm(GREEN.able, { wyrm: "#14191b", trim: GOLD.leaf }), x + 57, GROUND - 158, { scale: 1.3 });
  const cloud = K.place(C.cloud({ pose: "stand", taper: true, rider: "able", riderState: "risen", riderPose: { hip: [0, -62], chest: [1, -90], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[29, -84], [9, -66]], elbows: [1, 1] } }), x, GROUND, { scale: s });
  return group(cloud, helm);
}
// Its hilt is of silver and white leather and its narrow blade is written over (II p. 838). Gold would be Eterne.
const SILVER = group(F(P.blade([0, -4], [0, -33], 4.4, 0.12), "#eef3f5"), strokes(times(4, (i) => [[-0.9, -10 - i * 6], [1, -13 - i * 6]]), 0.9, "#8fa0ae"), l([[-7, -3.4], [7, -3.4]], 2.8, "#cfd9de", [1, 1]), l([[0, -2.4], [0, 7]], 3.6, VELLUM.white, [1, 1]), strokes([[[-1.6, 0], [1.6, 1.6]], [[-1.6, 3], [1.6, 4.6]]], 0.7, "#a7b1b8"), F(P.circle(0, 8.6, 2.6, 8), "#cfd9de"));
function sword() {
  const x = AT.sword, k = 1.38, him = C.person("escan", { x: x + 63, y: GROUND, scale: k, fine: true, pose: "walk" });
  return group(able("whitened", x, { scale: k, pose: { hip: [0, -46.4], chest: [2.6, -74], legs: [[[10, -27], [13, -3.4], -4], [[-4, -24], [-14, -5], 20]], hands: [[17, -46], [9, -61]], elbows: [-1, -1], tilt: 0 }, hold: K.place(SILVER, 0, 0, { turn: 112, scale: 1.1 }) }), him);
}
function fire() {
  const x = AT.fire, k = 1.5;
  const old = C.person("berthold", { state: "blind", scale: k, hold: null, bare: true, x: x + 38, y: GROUND, pose: { hip: [-2, -14], chest: [-10, -40], legs: [[[17, -22], [34, -4]], [[15, -16], [32, -3]]], hands: [[-26, -14], [6, -26]], tilt: -14 } });
  return group(old, grounded(able("lastfire", x - 26, { scale: k, pose: { ...C.POSES.kneel, hands: [[24, -30], [19, -27]], elbows: [-1, 1], tilt: 12 } }), GROUND + 5), light(x + 16, GROUND - 54, 25));
}
// He leans on her: his arm lies over her shoulders and hers goes round his belt. The helm is the old one.
function pair() {
  const x = AT.dawn, y = GROUND, q = M / 1.5, u = x + 47 * q;
  const him = able("grim", x, { pose: { hip: [-3, -47], chest: [3, -73.6], legs: [[[4, -25], [6, -3]], [[-8, -25], [-12, -3]]], hands: [[15, -43], [-15, -43]], elbows: [-1, 1], tilt: 9 } });
  const her = C.person("disiri", { state: "woman", x: u, y, scale: M, fine: true, flip: true, pose: { ...C.POSES.stand, chest: [2, -74.6], hands: [[10, -43], [-10, -43]], tilt: 5 } });
  const on = (a, b) => [x + (9 + a) * q, y - (146 - b) * q], scratch = strokes([[-9, -9], [-3, -11], [4, -11], [10, -9], [-7, 9], [12, 9]].map(([a, b], i) => [on(a, b), on(a + (i % 2 ? 2 : -2), b + (b < 0 ? 5 : -4))]), 1.7, "#4b2d1d");
  return group(him, her, scratch, strokes([[on(-5, 0), on(1, 0.4)], [on(6, 0.6), on(12, 0.2)]], 3.8, GOLD.light));
}
const TINTS = ["#8fb8bd", "#7fa9c9", "#5c7fbd", "#6f8fc9", "#7a6cae", "#c58a9a"];
const ages = () => [cabin, night, fall, back, sword, fire].map((draw, i) => ({ name: Object.keys(AT)[i], above: lean(draw(), { crisp: 8, reach: 0.2 }), below: lean(inWater(Object.values(AT)[i], TINTS[i], 30 + i), { crisp: 16, reach: 0.35, tiny: 1.2 }) }));
const last = () => { const p = lean(pair(), { crisp: 8, reach: 0.2 }); return { name: "dawn", above: p, below: mirrorOf(p) }; };
// A true mirror: every point as far below the water as it stands above it.
const mirrorOf = (part) => ({ lines: part.lines, structures: part.structures.map((s) => ({ ...s, points: s.points.map(([x, y]) => [x, 2 * WATER - y + 1]) })) });

module.exports = { M, AT, ages, last };
