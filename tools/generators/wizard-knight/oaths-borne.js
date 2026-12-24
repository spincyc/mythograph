// Those who have Eterne, on her own blade: the smith, the last of the dead and the dragon, Able out
// of the well, Svon on his knees under her, Leort in the snow, the king who cannot draw her, and Able at the ford. Everybody
// stands upright on a gleam of the silver in the black, and does one thing.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GOLD, LAPIS, MADDER, GREEN, STEEL, VELLUM, OPAL } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { eterne } = require("./oaths-swords");
const { group, times, dice } = K;
const { strokes, lerp } = P;

const POSE = C.POSES;
// The lowest a foot may stand so that somebody 2w wide is still on the blade.
const foot = (x, w = 22, v = 47) => eterne.at(x + w, v);
// Silver under the feet, or behind a whole scene.
const gleam = (x, y, w, h = 6, tint = "#8b98a3", seed = 3) => { const rnd = dice(seed); return f([[x - w, y + rnd(-1, 3)], [x - w * 0.5, y - h * 0.6], [x + w * 0.1, y - h * 0.35], [x + w * 0.62, y - h * 0.7], [x + w * 1.06, y - h * 0.5], [x + w * 0.5, y + h * 0.4], [x - w * 0.1, y + h * 0.6], [x - w * 0.6, y + h * 0.5]], tint); };

// ---- the sword as somebody else holds it ----
// Eterne herself, small, from a hand at a toward b; drawn or in her jewelled scabbard.
function small(a, b, { sheathed, long = 74, w = 8 } = {}) {
  const d = K.dist(a, b) || 1, u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = (s, t = 0) => [a[0] + u[0] * s - u[1] * t, a[1] + u[1] * s + u[0] * t], q = w / 8;
  const hilt = group(l([on(-15 * q), on(0)], 4.4 * q, GOLD.dark, [1, 1]), F(P.circle(...on(-17 * q, 2.6 * q), 2.6 * q, 7), GOLD.leaf), F(P.circle(...on(-17 * q, -2.6 * q), 2.6 * q, 7), GOLD.leaf), F([on(-2 * q, -9 * q), on(3.6 * q, -10 * q), on(3 * q, 0), on(3.6 * q, 10 * q), on(-2 * q, 9 * q), on(-3 * q, 0)], GOLD.leaf));
  if (!sheathed) return group(F(P.blade(on(1), on(long), w, 0.16), "#c3ced5"), f(P.blade(on(2), on(long - 3), w * 0.62, 0.16), "#17151d"), strokes(times(4, (i) => [on(10 + i * long * 0.18, i % 2 ? 1.2 : -1.2), on(18 + i * long * 0.18, i % 2 ? -0.6 : 0.8)]), 1.1, "#dfe5e8"), hilt);
  return group(F([on(1, -w * 0.62), on(long - 5, -w * 0.5), on(long, 0), on(long - 5, w * 0.5), on(1, w * 0.62)], GOLD.dark), l([on(3, -w * 0.3), on(long - 7, -w * 0.24)], w * 0.22, GOLD.light, [1, 1]), times(4, (i) => { const [x, y] = on(long * (0.14 + i * 0.23), w * 0.1); return F(P.circle(x, y, w * 0.24, 7), [MADDER.red, LAPIS.mid, "#f3f7f7", MADDER.red][i]); }), F([on(0, -w * 0.72), on(5 * q, -w * 0.72), on(5 * q, w * 0.72), on(0, w * 0.72)], GOLD.light), hilt);
}
// The belt of fine gold mesh, hanging in a loop.
const mesh = (line, w = 5) => { const at = K.smooth(line, 7), edge = P.limb(at, w); return group(F(edge, GOLD.leaf), strokes(at.slice(1).flatMap((p, i) => { const a = at[i], d = K.dist(a, p) || 1, n = [-(p[1] - a[1]) / d, (p[0] - a[0]) / d]; return [[[a[0] + n[0] * w * 0.42, a[1] + n[1] * w * 0.42], [p[0] - n[0] * w * 0.42, p[1] - n[1] * w * 0.42]], [[a[0] - n[0] * w * 0.42, a[1] - n[1] * w * 0.42], [p[0] + n[0] * w * 0.42, p[1] + n[1] * w * 0.42]]]; }), 0.9, GOLD.old)); };

// On his knees somebody's skirt hangs a corner and a fold through the ground: they stop on it here.
const kneeling = (y, part) => ({ lines: part.lines, structures: part.structures.filter((s) => s.kind !== "pen" || Math.max(...s.points.map((p) => p[1])) < y + 2.4).map((s) => (s.soft && s.points.some((p) => p[1] > y + 2.4) ? { ...s, points: s.points.map(([a, b]) => (b > y + 2.4 ? [a + 6, y - 2] : [a, b])) } : s)) });

// ---- the bearers ----
function weland() {
  const x = 279, y = foot(x, 34), me = { x, y, scale: 0.86, pose: { hip: [0, -46], chest: [2, -74], legs: [[[10, -27], [15, -3]], [[-6, -24], [-12, -3.6]]], hands: [[26, -60], [-14, -96]], tilt: 6 } }, { far } = C.spots("weland", me), tip = [far[0] + 23, far[1] - 5];
  const shard = ([a, b, w]) => F([a, lerp(a, b, 0.5), b, [b[0] - 2, b[1] + w], [lerp(a, b, 0.6)[0], lerp(a, b, 0.6)[1] + w * 1.2], [a[0] + 1, a[1] + w]], STEEL.light);
  return group(gleam(x + 4, y + 3, 48, 9),
    f(P.star(tip[0] + 10, tip[1] - 6, 21, 10, 9, 10), OPAL.crimson), f(P.star(tip[0] + 10, tip[1] - 6, 15, 7, 9, 30), OPAL.orange),
    F([[x + 22, y - 25], [x + 62, y - 32], [x + 53, y - 22], [x + 48, y - 20], [x + 49, y - 11], [x + 56, y - 8], [x + 30, y - 2], [x + 35, y - 10], [x + 34, y - 18], [x + 23, y - 20]], "#4b535f"),
    C.person("weland", { ...me, hold: "hammer" }), l([far, lerp(far, tip, 0.96)], 3.2, "#5a6470", [1, 1]), F(P.blade([tip[0] - 7, tip[1] + 3], [tip[0] + 29, tip[1] - 16], 7.6, 0.2), "#fff6d2"), l([[tip[0] - 5, tip[1] + 2], [tip[0] + 20, tip[1] - 11]], 2.4, "#ffffff"),
    [[[x - 41, y + 6], [x - 26, y + 1], 4], [[x - 30, y + 12], [x - 14, y + 9], 4], [[x - 21, y + 3], [x - 7, y + 7], 3.6], [[x - 6, y + 9], [x + 9, y + 3], 4], [[x + 6, y + 1], [x + 20, y + 5], 3.6], [[x - 44, y + 15], [x - 34, y + 13], 3.4]].map(shard));
}
const WELL = [518, 646];
function skoll() {
  const x = 384, y = foot(x, 26), me = { state: null, x, y, scale: 0.8, pose: { hip: [-5, -27], chest: [-9, -53], legs: [[[10, -27], [15, -3]], [[-4, -6], [-21, -8], 82]], hands: [[24, -61], [23, -56]], tilt: -14 } }, { hand } = C.spots("skoll", me);
  return group(gleam(x - 2, y + 2, 34, 7), C.person("skoll", { ...me, bare: true }), small([hand[0] + 1, hand[1] - 1], [hand[0] + 21, hand[1] - 44], { long: 48, w: 7 }), f(P.ellipse(...hand, 3.2, 3, 7), "#fae8d8"));
}
function dragon() {
  const [wx, wy] = WELL, k = 0.62, home = ([x, y]) => [-(x - wx) / k, (y - wy) / k]; // turned round, he looks to the left
  const spine = [[wx + 6, wy + 6], [wx + 10, wy - 26], [wx + 2, wy - 60], [wx - 22, wy - 82], [wx - 48, wy - 76], [wx - 62, wy - 58]].map(home), [nx, ny] = home([wx - 64, wy - 52]);
  return group(
    f([[wx - 128, wy - 26], [wx - 104, wy - 46], [wx - 62, wy - 92], [wx - 6, wy - 112], [wx + 34, wy - 104], [wx + 46, wy - 52], [wx + 60, wy + 2], [wx - 6, wy + 14], [wx - 62, wy + 8], [wx - 96, wy - 2]], "#8b98a3"),
    f([[wx - 100, wy - 24], [wx - 60, wy - 80], [wx - 4, wy - 100], [wx + 28, wy - 92], [wx + 34, wy - 40], [wx + 38, wy], [wx - 10, wy + 8], [wx - 58, wy - 4]], "#b3c0c9"),
    F(P.ellipse(wx, wy, 50, 16, 16), "#5f6b78"), F(P.ellipse(wx, wy - 2, 41, 11, 14), LAPIS.blue), f(P.ellipse(wx, wy + 1, 34, 7, 12), LAPIS.deep),
    C.dragon("grengarm", { x: wx, y: wy, scale: k, flip: true, head: 24, pose: { spine, widths: [44, 40, 36, 31, 27, 24], neck: [nx, ny, 0], wings: [[-4, -46, 0.4, 8], [-4, -40, 0.4, 16, true]] } }),
    l([[wx - 36, wy + 1], [wx - 14, wy + 6.4], [wx + 12, wy + 6], [wx + 37, wy + 1]], 3, LAPIS.sky, [0.4, 0.4]));
}
function able() {
  const x = WELL[0] + 44, y = foot(x, 20) + 1, me = { state: "grotto", x, y, scale: 0.8, pose: { hip: [0, -44], chest: [5, -71], legs: [[[13, -30], [14, -5]], [[-7, -26], [-19, -12], 40]], hands: [[19, -90], [-16, -60]], tilt: -6 } }, { far } = C.spots("able", me);
  return group(gleam(x + 6, y + 2, 26, 6), mesh([[far[0] + 3, far[1] - 3], [far[0] + 15, far[1] + 8], [far[0] + 13, far[1] + 25], [far[0] + 5, far[1] + 14], [far[0] + 1, far[1]]], 4.4), small([far[0], far[1]], [far[0] + 3, far[1] - 52], { sheathed: true, long: 46, w: 8 }), C.person("able", { ...me, bare: true }), strokes([[[x - 13, y - 30], [x - 14, y - 22]], [[x + 14, y - 24], [x + 13, y - 17]]], 2, LAPIS.sky),
    strokes([[[x - 5, y - 58], [x + 1, y - 55]], [[x + 6, y - 46], [x + 12, y - 48]], [[x - 4, y - 38], [x + 3, y - 36]]], 3.2, "#5f4d36"), l([[x + 9, y - 63], [x + 5, y - 52], [x + 9, y - 41], [x + 6, y - 33]], 2.2, "#4f7d4a", [1, 0.4])); // mud and water-weed on the mail
}
// He goes down on his knees in the open, and she touches one shoulder and then the other (II pp. 484-485).
function svon() {
  const x = 626, y = foot(x, 18), me = { state: "returned", x, y, scale: 0.74, fine: true, pose: { ...POSE.stand, hands: [[20, -62], [-11, -50]], legs: [[[7, -26], [10, -3]], [[-5, -25], [-8, -3]]], tilt: 8 } }, { far } = C.spots("able", me);
  const kx = x + 43, ky = foot(kx, 22), he = { state: "squire", x: kx, y: ky, scale: 0.78, flip: true, fine: true, pose: { ...POSE.kneel, hands: [[14, -42], [9, -40]], tilt: 14 } };
  return group(gleam(x + 2, y + 2, 26, 6), gleam(kx + 2, ky + 2, 30, 7, "#8b98a3", 5), kneeling(ky, C.person("svon", { ...he, bare: true })), C.person("able", { ...me, bare: true }), small([far[0] - 1, far[1]], [far[0] + 40, far[1] - 4], { long: 48, w: 7 }), f(P.ellipse(...far, 3.2, 3, 7), "#f3d2b0"));
}
function leort() {
  const x = 722, y = foot(x, 25), me = { x, y, scale: 0.84, pose: { ...POSE.kneel, hands: [[22, -50], [10, -46]], tilt: 10 } }, { far, hand } = C.spots("leort", me), m = lerp(far, hand, 0.5);
  const spots = strokes([[-24, -30], [-18, -40], [-27, -19], [-19, -25], [-22, -12], [-14, -15], [-13, -33]].map(([a, b]) => [[x + a * 0.9, y + b * 0.9], [x + a * 0.9 + 3, y + b * 0.9 + 1.4]]), 2.6, "#4a3216");
  return group(gleam(x, y + 3, 38, 11, "#e9eef0"), [[38, -88, 21, -72], [22, -103, 13, -86], [-22, -88, -5, -78]].map(([a, b, c, d]) => f(P.blade([x + a, y + b], [x + c, y + d], 5, 0.3), "#dbe4e9")), kneeling(y, C.person("leort", { ...me, bare: true })), spots, small([m[0] - 27, m[1] - 4], [m[0] + 40, m[1] - 5], { long: 52, w: 8.4 }), f(P.ellipse(...far, 3.4, 3, 7), "#f3d2b0"), f(P.ellipse(...hand, 3.4, 3, 7), "#f3d2b0"));
}
function king() {
  const x = 783, y = foot(x, 20, 50), me = { x, y, scale: 0.7, pose: { ...POSE.stand, hands: [[14, -46], [-8, -72]], tilt: 9 } }, { far, hand } = C.spots("arnthor", me);
  return group(gleam(x, y + 2, 30, 7), C.person("arnthor", me), small([hand[0] + 4, hand[1] + 2], [far[0] + 7, far[1] + 13], { sheathed: true, long: 42, w: 8 }), f(P.ellipse(hand[0] + 1, hand[1] + 0.6, 3.2, 3.2, 7), "#fae8d8"));
}
function ford() {
  const x = 1076, y = foot(x, 30) + 8, me = { state: "returned", x, y, scale: 0.88, fine: false, pose: { ...POSE.walk, chest: [4, -74], hands: [[17, -60], [-9, -103]], tilt: -5 } }, { hand } = C.spots("able", me), top = y - 35;
  // The river stands level in the leaning blade, and its currents run out to points like the silver.
  const low = (px) => [px, eterne.at(px, 55)], water = (dy, from, tint) => { const far = eterne.x(top + dy, 55), n = 9, w = (far - from) / n; return f([[from, top + dy + 9], [from + w * 0.5, top + dy + 5], ...times(n - 1, (i) => [from + w * (i + 1), top + dy + (i % 2 ? -2.6 : 2.4)]), [far, top + dy], low((far + 1062) / 2), low(1062), [from + 62, top + dy + 28], [from + 26, top + dy + 15]], tint); };
  const arrow = ([a, b]) => { const e = [a - 27, b + 8]; return group(l([[a, b], e], 1.7, VELLUM.page, [1, 1]), f([[e[0] - 6, e[1] + 2], [e[0] + 1, e[1] - 3], [e[0] + 2, e[1] + 3]], STEEL.light), f([[a - 5, b - 2], [a + 4, b - 5], [a + 5, b + 2], [a - 4, b + 3]], MADDER.red)); };
  return group(C.person("able", { ...me, bare: true }), small(hand, [hand[0] + 20, hand[1] - 40], { long: 50, w: 8 }), water(0, 934, LAPIS.mid), water(13, 958, LAPIS.blue), water(29, 984, LAPIS.deep), l([[912, top + 31], [940, top + 27], [972, top + 34]], 3.4, LAPIS.mid), l([[948, top + 49], [980, top + 46], [1016, top + 53]], 3.4, LAPIS.blue), l([[1000, top + 9], [1020, top + 6], [1042, top + 10]], 1.8, "#c6dbec"), l([[1090, top + 8], [1108, top + 5], [1130, top + 8]], 1.8, "#c6dbec"), l([[1046, top + 21], [1066, top + 18], [1084, top + 22]], 1.6, LAPIS.sky), [[x + 62, y - 82], [x + 90, y - 66], [x + 80, y - 104]].map(arrow));
}
// What the silver flows round: [u, v, r] in the frame of the blade.
const STONES = [[288, 40], [378, 36], [518, 50], [566, 30], [644, 40], [722, 34], [783, 28], [1072, 48]].map(([x, r]) => [eterne.u(x), 0, r]);

module.exports = { weland, skoll, dragon, able, svon, leort, king, ford, STONES, WELL, small, mesh, kneeling, foot, gleam };
