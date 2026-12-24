// Skai and Mythgarthr, for the well of the seven worlds.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { INK, LAPIS, GOLD, GREEN, MADDER, OPAL, ICE, VELLUM, STEEL } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { RINGS, CX, arc, back, rim, between, cutX, lobes, air, mix, flat, bound } = require("./worlds-well");
const { group, times, shade, dice } = K;
const { strokes, lerp } = P;

// ---- Skai ----
// Towers out of all six sides, so that it looks like a star with spikes (I pp. 26, 84, 429); white stone and coloured flags (I pp. 37-38).
function castle(x, y, s) {
  const W = "#fbf8ee", D = "#c3cad8", tower = (deg, long, w, tint = W) => K.place(group(bound([[-w, 0], [-w * 0.86, -long], [-w * 1.25, -long - 1], [-w * 1.25, -long - 6], [w * 1.25, -long - 6], [w * 1.25, -long - 1], [w * 0.86, -long], [w, 0]], tint), flat([[-w, 0], [-w * 0.86, -long], [-w * 0.3, -long], [-w * 0.3, 0]], shade(tint, 0.84)), bound([[-w * 1.3, -long - 6], [0, -long - 20], [w * 1.3, -long - 6]], LAPIS.blue), dot(w * 0.2, -long * 0.72, 1.3)), 0, 0, { turn: deg });
  const flag = (deg, long, t) => { const a = K.rad(deg - 90), p = [Math.cos(a) * (long + 19), Math.sin(a) * (long + 19)]; return group(l([p, [p[0], p[1] - 9]], 1, INK, [1, 1]), f([[p[0], p[1] - 9], [p[0] + 8, p[1] - 10], [p[0] + 15, p[1] - 7], [p[0] + 8, p[1] - 6], [p[0], p[1] - 5]], t)); };
  return K.place(group(tower(150, 21, 5, D), tower(-32, 25, 5, D), tower(28, 26, 5, D), tower(-146, 21, 5, D), flag(-32, 25, GOLD.leaf), flag(28, 26, MADDER.red), tower(180, 24, 6), tower(90, 28, 6), tower(-90, 28, 6),
    bound([[-19, -13], [-15.6, -13], [-15.6, -17], [-10, -17], [-10, -13], [-4, -13], [-4, -17], [4, -17], [4, -13], [10, -13], [10, -17], [15.6, -17], [15.6, -13], [19, -13], [17, 13], [-17, 13]], W), flat([[-19, -13], [-17, 13], [-9, 13], [-10, -13]], D), times(5, (i) => flat([[-13 + i * 6, 0], [-13 + i * 6, -5], [-11.6 + i * 6, -7], [-10.2 + i * 6, -5], [-10.2 + i * 6, 0]], i % 2 ? GOLD.leaf : LAPIS.deep)),
    tower(0, 34, 6.6), flag(0, 34, MADDER.red), flag(90, 28, GOLD.leaf), flag(-90, 28, GOLD.leaf)), x, y, { scale: s });
}
// Clouds are the mountains and meadows of Skai (II p. 573).
function skaiBehind() {
  const line = arc("skai", 780, 8);
  return group(F([...lobes(cutX(line, 0, 1400), 74, 24, 5), [1400, 214], [0, 214]], "#dfe8f2"), f([...lobes(cutX(arc("skai", 780, 24), 0, 1400), 96, 18, 9), [1400, 214], [0, 214]], "#eef3f7"));
}
function skaiFront() {
  const edge = (dy, w, h, seed, x0 = 0, x1 = 1400) => lobes(cutX(arc("skai", 716, dy), x0, x1), w, h, seed);
  // The near clouds end in lobes that hang into the sky of Mythgarthr.
  const under = lobes(cutX(arc("skai", RINGS.skai.hole, 0, 41), 53, 1347).reverse(), 46, 15, 21).reverse();
  return group(F([[0, 214], [0, 176], ...edge(6, 80, 20, 14).slice(1, -1), [1400, 176], ...lobes([[1400, 222], [1347, 222]], 30, 11, 4), ...under.slice().reverse(), ...lobes([[53, 222], [0, 222]], 30, 11, 6)], "#fbfcfb"),
    flat(between(cutX(arc("skai", RINGS.skai.hole, -9), 53, 1347), under), "#d5dfeb"), strokes(times(22, (i) => { const x = 70 + i * 60 + (i % 3) * 9, y = back("skai", x) + 40 - (i % 2) * 9; return [[x - 16, y + 24], [x + 15, y + 22 - (i % 2) * 3]]; }), 2, "#b9c8dc"));
}
// The stars that Mythgarthr sees are the wild flowers of the Lady's meadow (II p. 573).
function flowerStars() {
  const rnd = dice(31), all = times(46, () => { const x = rnd(90, 1310), y0 = rim("skai", x) + 24; return [x, y0 + rnd(0, 1) ** 1.5 * 46, rnd(1.7, 3.8)]; }).filter(([x, y]) => (x < 640 || x > 850 || y < 168 || y > 196) && (x < 70 || x > 240 || y < 238) && (x < 880 || x > 1050 || y < 200) && (x < 1110 || y < 206));
  return group(strokes(all.filter((s) => s[2] > 2.5).map(([x, y, r]) => [[x, y], [x + r * 0.7, y - r * 3.4]]), 0.9, "#e4eef8"), flat(P.joined(all.map(([x, y, r], i) => P.star(x, y, r, r * 0.42, 5, i * 17))), "#fffbe6"), flat(P.joined(all.filter((s) => s[2] > 2.7).map(([x, y, r]) => P.poly(x, y, r * 0.3, 5))), GOLD.leaf));
}
// Mimir's spring. No page says where in Skai it lies (II p. 483).
const spring = (x, y) => group(F(P.ellipse(x, y, 27, 8, 12), "#dfe8f2"), F(P.ellipse(x, y, 20, 5.2, 12), LAPIS.blue), l([[x - 11, y - 0.6], [x + 2, y - 1.4], [x + 10, y - 0.4]], 1.1, LAPIS.pale), strokes([[[x - 6, y - 5], [x - 8, y - 12]], [[x, y - 5.4], [x, y - 14]], [[x + 6, y - 5], [x + 8, y - 12]]], 1.4, LAPIS.mid));
// Dream lies on the level of Mythgarthr: green hills in long grass and a warm wind, crowned with
// poplars and drooping cypresses (II pp. 480, 484). Mist holds it up.
function dreamHill(x, y) {
  const poplar = (dx, dy, h) => group(l([[x + dx, y + dy], [x + dx, y + dy - 5]], 1.5, VELLUM.brown, [1, 1]), F([[x + dx, y + dy - 3], [x + dx - h * 0.13, y + dy - h * 0.35], [x + dx - h * 0.09, y + dy - h * 0.75], [x + dx + h * 0.06, y + dy - h], [x + dx + h * 0.15, y + dy - h * 0.7], [x + dx + h * 0.13, y + dy - h * 0.3]], "#4d8a4a")), cypress = (dx, dy, h) => group(l([[x + dx, y + dy], [x + dx + 1, y + dy - h * 0.5]], 1.6, VELLUM.brown, [1, 1]), F([[x + dx, y + dy - h], [x + dx + h * 0.24, y + dy - h * 0.7], [x + dx + h * 0.4, y + dy - h * 0.2], [x + dx + h * 0.2, y + dy - h * 0.34], [x + dx + h * 0.05, y + dy - h * 0.16], [x + dx - h * 0.12, y + dy - h * 0.34], [x + dx - h * 0.3, y + dy - h * 0.14], [x + dx - h * 0.2, y + dy - h * 0.7]], "#2f6a55"));
  return group(f(lobes([[x - 66, y + 13], [x + 66, y + 13]], 30, 7, 4).concat([[x + 44, y + 22], [x - 44, y + 22]]), "#f3f6f4"), F([[x - 62, y + 13], [x - 46, y - 4], [x - 22, y - 13], [x + 6, y - 4], [x + 18, y + 13]], "#86b257"), poplar(-30, -11, 25), poplar(-20, -12, 29), poplar(-10, -9, 23), F([[x - 26, y + 14], [x - 8, y - 2], [x + 20, y - 9], [x + 46, y - 1], [x + 62, y + 13], [x + 20, y + 17]], "#a3c667"), cypress(24, -7, 20), cypress(41, -2, 16),
    strokes(times(12, (i) => { const u = x - 16 + i * 6, v = y + 8 - ((i * 5) % 9) + Math.abs(i - 6) * 0.4; return [[u, v + 2], [u + 3, v - 4]]; }), 1.2, GREEN.moss));
}

// ---- Mythgarthr ----
const tree = (x, y, h, tint, seed = 3) => group(l([[x, y], [x - 0.6, y - h * 0.5]], h * 0.1, VELLUM.brown, [1, 0.8]), F(lobes([...K.ring(x, y - h * 0.66, h * 0.24, h * 0.28, 10), [x + h * 0.24, y - h * 0.66]], h * 0.3, h * 0.1, seed), tint), f([[x - h * 0.24, y - h * 0.6], [x - h * 0.1, y - h * 0.42], [x + h * 0.16, y - h * 0.44], [x - h * 0.02, y - h * 0.56]], shade(tint, 0.72)));
const fir = (x, y, h, tint) => bound([[x - 1, y], [x - 1, y - h * 0.16], [x - h * 0.22, y - h * 0.14], [x - h * 0.09, y - h * 0.42], [x - h * 0.16, y - h * 0.42], [x - h * 0.05, y - h * 0.7], [x - h * 0.09, y - h * 0.7], [x, y - h], [x + h * 0.09, y - h * 0.7], [x + h * 0.05, y - h * 0.7], [x + h * 0.16, y - h * 0.42], [x + h * 0.09, y - h * 0.42], [x + h * 0.22, y - h * 0.14], [x + 1, y - h * 0.16], [x + 1, y]], tint);
// The outline comes down to the ground at both ends.
const wood = (x0, x1, base, h, tint, seed) => { const pts = times(9, (i) => { const x = x0 + ((x1 - x0) * i) / 8; return [x, base(x)]; }); return group(F([...lobes(pts.map(([x, y], i) => [x, y - h * (0.55 + 0.4 * Math.sin((Math.PI * (i + 0.6)) / 9.2))]), h * 0.62, h * 0.24, seed), [x1 + 4, base(x1) - h * 0.2], [x1 + 1, base(x1)], ...pts.slice(1, -1).reverse(), [x0, base(x0)], [x0 - 4, base(x0) - h * 0.2]], tint), strokes(times(Math.round((x1 - x0) / 9), (i) => { const x = x0 + 6 + i * 9, y = base(x); return [[x, y], [x + 0.6, y - h * 0.34]]; }), 1.3, shade(tint, 0.5))); };
const peak = (x, y, w, h, tint, snow) => { const top = [x + w * 0.04, y - h]; return group(bound([[x - w * 0.5, y], [x - w * 0.27, y - h * 0.5], [x - w * 0.2, y - h * 0.48], top, [x + w * 0.2, y - h * 0.62], [x + w * 0.27, y - h * 0.6], [x + w * 0.5, y]], tint), flat([top, [x + w * 0.2, y - h * 0.62], [x + w * 0.27, y - h * 0.6], [x + w * 0.5, y], [x + w * 0.1, y], [x + w * 0.14, y - h * 0.4]], shade(tint, 0.74)), snow && flat([top, [x - w * 0.12, y - h * 0.66], [x - w * 0.05, y - h * 0.6], [x - w * 0.02, y - h * 0.7], [x + w * 0.07, y - h * 0.56], [x + w * 0.1, y - h * 0.68], [x + w * 0.18, y - h * 0.64]], "#fbfcfb")); };
function mythAir() { return group(air("skai", "myth", ["#4f7dbd", "#6f9bd0", "#9bbfe0", "#c8dbe4", "#f1e5bf"]), flowerStars()); }

// The sea in the west and the land in the east, on a ring round the hole.
const COAST = 652;
function mythGround() {
  const out = arc("myth", RINGS.myth.out, 0, 41), hole = arc("myth", RINGS.myth.hole, 0, 41), east = between(cutX(out, COAST, 1316), [...cutX(hole, COAST - 12, 1152)]);
  const fields = [[690, 742, "#e0c46f"], [742, 800, "#b5b85e"], [870, 912, "#dcb95d"], [1046, 1090, "#b9b45a"], [1108, 1152, "#e3c877"]];
  return group(
    // Jotunland under snow in the far north, and the mountains before it.
    peak(716, back("myth", 716) + 4, 84, 34, "#a9bccd", true), peak(772, back("myth", 772) + 4, 96, 46, "#9db2c6", true), peak(846, back("myth", 846) + 5, 104, 40, "#8fa6ba", true), peak(902, back("myth", 902) + 5, 74, 30, "#9db2c6", true),
    flat(between(cutX(out, 84, COAST + 20), cutX(hole, 248, COAST + 20)), "#2f6f8f"), flat([[84, 394], ...cutX(arc("myth", 566, 0, 31), 134, COAST + 6), ...cutX(hole, 248, COAST).reverse()], "#3b86a0"),
    flat(east, "#cfae5b"), flat([[COAST - 14, back("myth", COAST) + 40], [COAST, back("myth", COAST)], [COAST + 10, back("myth", COAST) + 12], [COAST + 4, rim("myth", COAST)]], "#f1dfab"),
    fields.map(([a, b, t]) => flat(between(cutX(arc("myth", 596, 0, 31), a, b), cutX(arc("myth", 478, 0, 31), a - (a > 700 ? 10 : 0), b - 12)), t)),
    strokes(times(22, (i) => { const x = 110 + ((i * 83) % 520), y = Math.min(390, rim("myth", Math.max(x, 250)) - 6 - ((i * 37) % 26)); return [[x, y], [x + 12 + (i % 4) * 5, y - 0.6]]; }).filter(([a]) => a[1] > back("myth", a[0]) + 4), 1.5, "#bfe0e0"));
}
// Bluestone Island, with the walls of a ruined castle and the stump of its tower (I pp. 28-29).
function bluestone(x, y) {
  const B = "#7189a6", D = "#4d6380";
  return K.place(group(F([[-60, 4], [-52, -14], [-36, -22], [-12, -26], [16, -24], [38, -20], [50, -6], [58, 4]], B), f([[-60, 4], [-52, -14], [-40, -19], [-34, -4], [-10, 0], [58, 4]], D), F([[-46, -18], [-30, -24], [-6, -28], [18, -25], [34, -21], [12, -19], [-20, -17]], GREEN.leaf),
    bound([[-26, -22], [-27, -42], [-22, -40], [-20, -46], [-14, -44], [-12, -36], [-6, -34], [-4, -24]], "#a7b6c6"), flat([[-26, -22], [-27, -42], [-22, -40], [-21, -23]], "#7f90a6"), bound([[4, -25], [5, -37], [10, -35], [13, -40], [19, -38], [22, -30], [28, -31], [29, -22]], "#a7b6c6"), strokes([[[-20, -36], [-13, -35]], [[-19, -30], [-10, -29]], [[9, -31], [17, -31]]], 0.9, D)), x, y);
}
// The ships of the dead knights come out of the fog when Eterne is drawn (II ch. 26).
const ghost = (x, y, s, flip) => K.place(group(F([[-24, -7], [-20, 3], [16, 3], [25, -9], [18, -6], [-16, -5]], "#8e9fd0"), l([[0, -5], [0, -42]], 1.8, "#5b6aa6", [1, 0.7]), F([[-14, -10], [-17, -24], [-12, -37], [12, -37], [17, -24], [14, -10], [6, -16], [0, -10], [-7, -15]], "#eef1fb"), l([[-24, -7], [0, -4], [24, -8]], 1.2, "#eef1fb")), x, y, { scale: s, flip });
const ship = (x, y, s) => K.place(group(F([[-24, -7], [-20, 3], [16, 3], [25, -9], [18, -6], [-16, -5]], "#7a5233"), l([[0, -5], [0, -42]], 1.8, "#4b3526", [1, 0.7]), l([[-14, -5], [-14, -30]], 1.4, "#4b3526", [1, 0.7]), F([[-10, -12], [-13, -25], [-9, -37], [9, -37], [13, -25], [10, -12], [0, -15]], "#f6ecd2"), F([[-21, -10], [-23, -18], [-20, -27], [-10, -27], [-8, -18], [-10, -10]], "#eadcb9"), l([[-24, -7], [0, -4], [24, -8]], 1.2, GOLD.leaf), f([[0, -42], [9, -44], [14, -41], [0, -39]], MADDER.red)), x, y, { scale: s });

// The clearing where Michael sits at a pool in the forest, with four white wings (I pp. 278-280).
function poolWood(x, y) {
  return group(wood(x - 78, x + 66, (u) => back("myth", u) + 9, 32, "#3f6b4f", 8), F(P.ellipse(x - 4, y + 3, 36, 6.4, 12), "#8fae62"), F(P.ellipse(x - 20, y + 2, 19, 4.2, 12), LAPIS.deep), l([[x - 32, y + 1.4], [x - 20, y + 0.4], [x - 9, y + 1.6]], 1, LAPIS.pale));
}
// The grotto: a griffin's face carved in the cliff, with a river out of its mouth (I pp. 418-419).
function grotto(x, y) {
  const R = "#bdb09c", D = "#8d7f70", E = "#e7c25c", drop = rim("myth", x - 26);
  return group(K.place(group(bound([[-50, 6], [-46, -20], [-36, -34], [-32, -54], [-18, -72], [0, -78], [18, -72], [32, -54], [38, -36], [46, -22], [50, 6]], R), flat([[-50, 6], [-46, -20], [-36, -34], [-32, -54], [-18, -72], [-20, -44], [-30, -20], [-32, 6]], D), F([[-24, -62], [-34, -90], [-12, -72]], R), F([[24, -62], [34, -90], [12, -72]], D),
    [[-34, -26, -44, -8], [-26, -20, -32, 0], [34, -26, 44, -8], [26, -20, 32, 0]].map(([a, c, d, e]) => l([[a, c], [d, e]], 2.2, D)),
    F([[-15, 6], [-17, -10], [-8, -20], [8, -20], [17, -10], [15, 6]], "#2c2230"), F([[-27, -48], [-16, -52], [-7, -42], [-14, -36], [-24, -39]], E), F([[27, -48], [16, -52], [7, -42], [14, -36], [24, -39]], E), dot(-14, -43, 2.6, INK), dot(14, -43, 2.6, INK), l([[-32, -52], [-16, -58], [-3, -44]], 4, D), l([[32, -52], [16, -58], [3, -44]], 4, D),
    F([[-8, -48], [0, -54], [8, -48], [15, -28], [17, -14], [8, -16], [5, -4], [0, 4], [-5, -4], [-8, -16], [-17, -14], [-15, -28]], "#d8a93f"), f([[-8, -48], [0, -54], [-3, -24], [-5, -4], [-8, -16], [-17, -14], [-15, -28]], "#b0822c"), dot(-6, -32, 1.4, INK), dot(6, -32, 1.4, INK)), x, y, { scale: 0.86 }),
    flat([[x - 13, y + 3], [x - 5, y - 2], [x + 5, y - 2], [x + 12, y + 3], [x + 2, y + 9], [x - 12, drop + 2], [x - 38, drop + 3], [x - 22, y + 8]], "#4f9bb0"), l([[x - 1, y + 1], [x - 8, y + 6], [x - 26, drop + 1]], 1.4, "#cfeaea"));
}
// Thortower, from whose cellars a stair goes on for ever (II pp. 847-850).
function thortower(x, y) {
  const W = "#cfc4d6", D = "#9486a3", T = "#4c3b6b", t = (dx, w, h, cap = 14) => group(bound([[dx - w, 0], [dx - w, -h], [dx - w * 1.25, -h - 1], [dx - w * 1.25, -h - 5], [dx + w * 1.25, -h - 5], [dx + w * 1.25, -h - 1], [dx + w, -h], [dx + w, 0]], W), flat([[dx - w, 0], [dx - w, -h], [dx - w * 0.35, -h], [dx - w * 0.35, 0]], D), bound([[dx - w * 1.35, -h - 5], [dx, -h - 5 - cap], [dx + w * 1.35, -h - 5]], T), dot(dx + w * 0.25, -h * 0.72, 1.1), dot(dx + w * 0.25, -h * 0.4, 1.1));
  return K.place(group(t(-26, 5.6, 34), t(26, 5.6, 38), bound([[-26, 0], [-26, -20], [-22, -20], [-22, -24], [-17, -24], [-17, -20], [17, -20], [17, -24], [22, -24], [22, -20], [26, -20], [26, 0]], W), t(-10, 6, 50, 17), t(9, 7.4, 70, 22), flat([[-8, 0], [-8, -9], [-3, -13], [2, -9], [2, 0]], "#241a2c"), l([[9, -97], [9, -106]], 1, INK, [1, 1]), f([[9, -106], [19, -107], [25, -104], [9, -101]], MADDER.red)), x, y);
}
// The Mountain of Fire: walls and towers on its side, snow round the top and black smoke (I p. 185). It is cut open, so that one sees the pipe.
function fireMountain(x, y) {
  const R = "#6f4a48", smoke = (pts, w, t) => F(lobes(K.smooth(P.limb(pts, w), 9).filter((_, i) => i % 2 === 0), 15, 5, 5), t);
  return group(smoke([[x - 3, y - 128], [x + 7, y - 148], [x + 26, y - 162], [x + 52, y - 164]], [13, 21, 22, 6], "#3a3036"),
    bound([[x - 82, y], [x - 60, y - 34], [x - 48, y - 40], [x - 34, y - 78], [x - 26, y - 86], [x - 17, y - 122], [x - 11, y - 130], [x + 11, y - 131], [x + 18, y - 121], [x + 27, y - 90], [x + 40, y - 70], [x + 52, y - 36], [x + 78, y]], R), flat([[x + 11, y - 131], [x + 18, y - 121], [x + 27, y - 90], [x + 40, y - 70], [x + 52, y - 36], [x + 78, y], [x + 30, y], [x + 20, y - 60]], "#4d3036"),
    flat([[x - 11, y - 130], [x - 17, y - 122], [x - 23, y - 98], [x - 15, y - 104], [x - 11, y - 94], [x - 8, y - 112]], "#fbfcfb"), flat([[x + 11, y - 131], [x + 18, y - 121], [x + 25, y - 96], [x + 17, y - 101], [x + 13, y - 93], [x + 9, y - 112]], "#dfe6ec"),
    // The Round Tower and a wall on the one road that leads up.
    bound([[x - 62, y - 20], [x - 62, y - 44], [x - 65, y - 45], [x - 65, y - 50], [x - 45, y - 50], [x - 45, y - 45], [x - 48, y - 44], [x - 48, y - 20]], "#c8b9a6"), flat([[x - 62, y - 20], [x - 62, y - 44], [x - 57, y - 44], [x - 57, y - 20]], "#9a8a7c"), bound([[x - 48, y - 20], [x - 48, y - 32], [x - 26, y - 38], [x - 25, y - 26]], "#b3a390"), l([[x - 55, y - 50], [x - 55, y - 60]], 1, INK, [1, 1]), f([[x - 55, y - 60], [x - 46, y - 61], [x - 41, y - 58], [x - 55, y - 55]], MADDER.red));
}
// Trees, houses and fields that stand about on the ring.
function mythThings() {
  const at = (x, d = 0.4) => { const a = back("myth", x), b = rim("myth", Math.min(x, 1151)); return a + (b - a) * d; };
  const house = (x, y, t) => group(bound([[x - 6, y], [x - 6, y - 6], [x + 6, y - 6], [x + 6, y]], "#efe2c2"), bound([[x - 8, y - 5.4], [x, y - 13], [x + 8, y - 5.4]], t));
  return group([[672, 0.24, 20], [704, 0.3, 24], [758, 0.4, 22], [1106, 0.2, 22]].map(([x, d, h], i) => tree(x, at(x, d), h, i % 2 ? "#5f8a4e" : GREEN.moss, i + 2)), house(1122, at(1122, 0.34), MADDER.red), house(1138, at(1138, 0.5), VELLUM.dun), [[888, 0.1, 22], [900, 0.24, 25], [1166, 0.18, 21], [1178, 0.3, 24]].map(([x, d, h]) => fir(x, at(x, d), h, "#33594a")));
}

// Bold Berthold's hut is of sticks with hides over them and has a deerskin for a door (I p. 33).
const hut = (x, y) => group(times(3, (i) => l([[x - 9 + i * 8, y - 15 - (i % 2) * 2], [x - 6 + i * 6, y - 22]], 1.3, VELLUM.dark, [1, 1])), F([[x - 16, y + 1], [x - 13, y - 9], [x - 6, y - 17], [x + 4, y - 18], [x + 12, y - 11], [x + 17, y + 1], [x, y + 3]], "#a67c52"), f([[x - 16, y + 1], [x - 13, y - 9], [x - 6, y - 17], [x - 5, y + 2]], "#7d5a3a"), F([[x - 3, y + 2], [x - 2, y - 9], [x + 3, y - 10], [x + 6, y + 2]], "#d9b98a"), [-14, -10, 10, 14, 18].map((d, i) => dot(x + d, y + 1 + (i % 2) * 2, 1.5, "#8d6ac0")));
// Garvaon's pavilion in the camp, with Mani before it.
const pavilion = (x, y) => group(bound([[x - 13, y], [x - 15, y - 13], [x, y - 26], [x + 15, y - 13], [x + 13, y]], "#f3ead2"), flat([[x - 13, y], [x - 15, y - 13], [x, y - 26], [x - 5, y - 13], [x - 5, y]], "#cfc3a6"), bound([[x - 15, y - 13], [x, y - 26], [x + 15, y - 13], [x + 9, y - 10], [x + 4, y - 13], [x, y - 10], [x - 5, y - 13], [x - 9, y - 10]], LAPIS.blue), flat([[x - 3, y], [x, y - 10], [x + 4, y]], VELLUM.dark), l([[x, y - 26], [x, y - 33]], 1, INK, [1, 1]), f([[x, y - 33], [x + 8, y - 34], [x + 12, y - 31], [x, y - 28]], GOLD.leaf));

module.exports = { ghost, hut, pavilion, castle, skaiBehind, skaiFront, spring, dreamHill, tree, fir, wood, peak, mythAir, mythGround, bluestone, ship, poolWood, grotto, thortower, fireMountain, mythThings, COAST };
