// The night, the ground, the white house of the first day, the winding stair and the walls
// of what Bax finds later. Shapes and positions only. The first day's house is square and
// painted; the rest unfolds from it like a letter and is walled with writing paper.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { NIGHT, ICE, OPAL, mix, letterWall } = require("./common");
const { group, times, dice } = K;
const { facet, pen, strokes, limb } = P;

const flat = (pts, tint) => facet(pts, tint, false);
const box = (x, y, w, h, tint) => flat(K.box(x, y, w, h), tint);
const ink = (pts, w, tint = ICE.ink) => pen(pts, w, { tint, press: [0.7, 0.7], curved: false });
const bars = (pairs, w, tint) => flat(P.joined(pairs.map(([a, b]) => { const l = K.dist(a, b) || 1, nx = (-(b[1] - a[1]) / l) * w / 2, ny = ((b[0] - a[0]) / l) * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; })), tint);
const on = ([a, b], x) => a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);

// ---- the plan ----
const GROUND = 640;
// The first day: five rooms below and four above. The dark slit is the pantry.
const DOWN = { reception: [278, 62], living: [346, 92], dining: [444, 74], pantry: [524, 34], kitchen: [564, 76] };
const F1 = { top: 536, floor: 622 }, F2 = { top: 437, floor: 521 };
const EAVES = 430, APEX = [459, 350], L0 = 272, R0 = 646, WING = [646, 716];
// Later: inner edges of the walls, left to right.
const ATTIC = { floor: [[410, 340], [1374, 292]], left: [[410, 340], [886, 34]], right: [[886, 34], [1374, 118]], end: [[1374, 118], [1374, 292]] };
const IEUAN = { floor: [[690, 438], [1008, 446]], top: [[690, 352], [1000, 334]], end: [[1000, 334], [1008, 446]] };
const BED = { floor: [[716, 626], [1374, 690]], hall: [[716, 540], [828, 522]], step: [[828, 522], [834, 466]], low: [[834, 466], [1026, 466]], rise: [[1026, 466], [1030, 330]], top: [[1030, 330], [1374, 308]], end: [[1374, 308], [1374, 690]] };
const CELLAR = { top: [[104, 704], [306, 672]], over: [[306, 672], [706, 672]], left: [[104, 704], [90, 926]], floor: 924 };
const CANDLE = { floor: [[882, 800], [1092, 806]], top: [[882, 712], [1092, 720]] };

function night() {
  return S.atmosphere([NIGHT.sky[0], "#111216", "#141519", "#16171b", "#18191e"], { box: [0, 0, 1400, 780], seed: 8, drift: 20, stars: 84 });
}

// ---- the ground, cut through: the lawn in front, the wood behind that falls to the river ----
// The lawn ends at the edge of the cut. Behind it the wood goes down to the river in mist.
const EDGE = [[1086, 714], [1150, 716], [1188, 721], [1193, 742], [1181, 778], [1162, 820], [1134, 864], [1116, 912], [1104, 960]];
const SLOPE = [[1150, 716], [1220, 742], [1290, 792], [1340, 838], [1400, 866]];
function ground() {
  const rnd = dice(12), top = [[0, GROUND], [1060, GROUND], [1070, 700], ...EDGE];
  const beds = [[700, "#111013", 1188], [790, "#0d0c0f", 1172], [880, "#0a090b", 1122]];
  return group(woodBehind(),
    flat([...top.slice(0, 2), ...S.broken(top.slice(2), { rough: 5, seed: 4 }), [0, 960]], "#17161a"),
    beds.map(([y, t, x], i) => flat([[0, y], ...times(12, (k) => [60 + k * 94, y + Math.sin(k * 1.3 + i * 2) * 9]).filter((p) => p[0] < x - 16), [x - 10, y + 10], [1100, 960], [0, 960]], t)),
    strokes(times(46, () => { const y = rnd(664, 944), w = rnd(12, 46), x = rnd(16, 1060); return [[x, y], [x + w, y + rnd(-1.6, 1.6)]]; }), 1.2, "#2b292f"),
    pen([[14, GROUND], [278, GROUND]], 2.2, { tint: "#6a665f", press: [1, 1] }), strokes(times(44, (i) => { const x = 18 + i * 5.9 + rnd(-2, 2); return [[x, GROUND + 0.6], [x + rnd(-1.6, 1.6), GROUND - rnd(2, 6)]]; }).filter(([a]) => a[0] < 34 || a[0] > 205), 1.1, "#8a867a"));
}
// A tree with no kindness in it. x, y is its foot.
function tree(rnd, x, y, h, w, tint, lean = 0) {
  const crown = times(11, (i) => { const a = Math.PI * (1 + i / 10), r = w * rnd(0.82, 1.16); return [x + lean + Math.cos(a) * r, y - h * 0.58 + Math.sin(a) * h * 0.44 * rnd(0.86, 1.1)]; }), limbs = [[-0.8, 0.52, 0.76], [0.74, 0.46, 0.7], [-0.3, 0.6, 0.94], [0.36, 0.6, 0.9]];
  return group(facet([...crown, [x + lean + w * 0.7, y - h * 0.4], [x + lean + 3, y - h * 0.5], [x + lean - w * 0.72, y - h * 0.38]], tint), facet(limb([[x, y], [x + lean * 0.3, y - h * 0.3], [x + lean, y - h * 0.72]], [w * 0.3, w * 0.19, w * 0.06]), mix(tint, "#000000", 0.4)),
    limbs.map(([a, b, c]) => pen([[x + lean * b, y - h * (b - 0.12)], [x + lean + a * w * 0.6, y - h * (b + c) * 0.5], [x + lean + a * w, y - h * c]], w * 0.09, { tint: mix(tint, "#000000", 0.4), press: [1, 0.2] })));
}
// Mist, a far bank, the slope with its trees, and the river at the foot of it.
function woodBehind() {
  const rnd = dice(31), row = (list, tint) => list.map(([x, h, w, lean = 0, y = on([SLOPE.filter((p) => p[0] <= x).at(-1), SLOPE.find((p) => p[0] > x)], x) + 6]) => tree(rnd, x, y, h, w, tint, lean));
  return group(flat([[1060, 690], [1400, 690], [1400, 960], [1060, 960]], "#3a3e46"), facet([[1120, 742], [1210, 716], [1310, 728], [1400, 716], [1400, 880], [1120, 880]], "#4d535c"), facet([[1180, 776], [1270, 752], [1400, 762], [1400, 880], [1180, 880]], "#626a74"),
    // The far bank, in rows of small crowns.
    flat([[1160, 838], ...times(25, (i) => [1160 + i * 10, 800 - (i % 2 ? rnd(9, 20) : 0)]), [1400, 838]], "#505760"),
    flat([[1200, 836], [1400, 832], [1400, 960], [1096, 960]], "#97a1a8"), facet([[1230, 848], [1320, 840], [1400, 844], [1400, 866], [1330, 872], [1250, 868]], "#b9c2c6"),
    strokes(times(30, () => { const y = 850 + rnd(0, 1) ** 1.3 * 96, x = rnd(1290, 1386), w = rnd(8, 32); return [[x - w / 2, y], [x + w / 2, y + rnd(-0.6, 0.6)]]; }).filter(([a, b]) => a[1] < 914 || a[1] > 940 || b[0] < 1296), 1.7, "#f1f4f1"),
    facet([[1140, 712], ...SLOPE.slice(1, 4), [1366, 852], [1338, 868], [1296, 884], [1268, 912], [1240, 930], [1232, 962], [1090, 962]], "#31343b"), row([[1204, 84, 24, 3], [1240, 88, 26, -3], [1278, 96, 27, 2], [1322, 92, 25, -2], [1364, 88, 22, 2]], "#2b2d34"));
}
// The trees in front, and eyes between the trunks.
function wood() {
  const rnd = dice(44), eyes = (x, y, hue, s = 1) => flat(P.joined([P.diamond(x, y, 3 * s, 1.9 * s), P.diamond(x + 9.6 * s, y - 0.6, 3 * s, 1.9 * s)]), hue);
  return group([[1178, 908, 116, 34, 4], [1290, 888, 100, 30, -3], [1232, 948, 142, 40, -4]].map(([x, y, h, w, lean], i) => tree(rnd, x, y, h, w, ["#1c1d22", "#1a1b20", "#101114"][i], lean)),
    eyes(1172, 844, OPAL.green), eyes(1284, 832, OPAL.red, 0.86), eyes(1220, 872, OPAL.green, 1.1), eyes(1317, 762, "#f4d650", 0.7),
    // The ring that came up on the lawn overnight.
    group(facet(P.ellipse(1140, 716, 34, 4.4, 16), "#3b3a40"), times(11, (i) => { const a = (i / 11) * Math.PI * 2 + 0.2, x = 1140 + Math.cos(a) * 31, y = 716 + Math.sin(a) * 4.4, h = 5.4 + (i % 3); return group(box(x - 0.9, y - h, 1.8, h, "#d9d3c4"), facet([[x - 3.6, y - h + 0.6], [x - 2.6, y - h - 3], [x + 2.6, y - h - 3], [x + 3.6, y - h + 0.6]], ICE.white)); })));
}

// ---- the first day ----
const clap = (x0, x1, y0, y1, gap = 7.4) => strokes(times(Math.floor((y1 - y0) / gap), (i) => [[x0, y0 + (i + 1) * gap], [x1, y0 + (i + 1) * gap]]), 0.9, ICE.clap);
function firstDay() {
  const course = times(10, (i) => { const y = APEX[1] + 12 + i * 7.4, k = (y - APEX[1]) / (EAVES - APEX[1]); return [[APEX[0] - (APEX[0] - L0) * k + 6, y], [APEX[0] + (R0 - APEX[0]) * k - 6, y]]; });
  return group(
    // The chimney and a little smoke.
    box(338, 366, 22, 50, "#d9d4c8"), box(335, 361, 28, 7, ICE.white), box(338, 368, 7, 40, "#aaa598"), strokes([[[338, 378], [360, 378]], [[338, 388], [360, 388]], [[338, 398], [356, 398]]], 0.8, "#8b867b"),
    // Porch: roof, posts, steps.
    flat([[222, 566], [272, 548], [272, 556], [222, 573]], ICE.white), flat([[226, 572], [272, 556], [272, 560], [226, 576]], "#a9a498"), box(228, 572, 4.4, 54, ICE.white), box(248, 566, 3.6, 60, "#c9c4b8"), box(222, 626, 50, 14, "#d9d4c8"), box(210, 633, 14, 7, "#aaa598"), strokes([[[222, 631], [272, 631]]], 1, "#8b867b"), bars([[[232, 604], [272, 604]], ...times(8, (i) => [[235 + i * 4.8, 604], [235 + i * 4.8, 626]])], 1.3, "#d9d4c8"),
    // The body, painted white, with the front off.
    flat([[L0 - 8, GROUND], [L0 - 8, EAVES], [L0 - 14, EAVES + 2], [L0 - 14, EAVES - 5], [APEX[0], APEX[1] - 9], [R0 + 14, EAVES - 5], [R0 + 14, EAVES + 2], [R0 + 2, EAVES], [R0 + 2, F1.top - 12], [WING[1] + 8, F1.top + 4], [WING[1] + 8, F1.top + 12], [WING[1], F1.top + 10], [WING[1], GROUND]], ICE.white),
    flat([[L0 - 14, EAVES + 2], [L0 - 14, EAVES - 5], [APEX[0], APEX[1] - 9], [R0 + 14, EAVES - 5], [R0 + 14, EAVES + 2], [APEX[0], APEX[1]]], "#8f8a80"), strokes(course, 0.9, ICE.clap),
    // A boarded window in the gable.
    box(378, 384, 30, 34, "#b9b4a7"), box(381, 387, 24, 28, "#26242a"), bars([[[376, 393], [410, 390]], [[376, 402], [410, 405]], [[377, 413], [409, 411]]], 5, "#d2c8b2"),
    strokes([[[264, 440], [264, 632]], [[268, 440], [268, 632]]], 0.8, ICE.clap), strokes([[[L0 - 8, 638.8], [WING[1], 638.8]]], 1.4, "#a9a498"));
}

// ---- the stair behind the pantry: it winds up through the roof and away ----
const AXIS = K.smooth([[541, 622], [541, 560], [541, 490], [544, 446], [566, 420], [610, 404], [642, 380], [657, 346], [660, 312]], 6);
function stair() {
  const n = 74, r = (t) => 13 + 24 * Math.max(0, (t - 0.42) / 0.58) ** 0.8, spin = (i) => i * 0.46, sq = 0.3;
  const spot = (i, k = 1) => { const t = i / n, { at: [x, y] } = P.along(AXIS, t), a = spin(i); return [x + Math.cos(a) * r(t) * k, y + Math.sin(a) * r(t) * sq * k]; };
  const treads = times(n - 1, (i) => { const c = P.along(AXIS, i / n).at, a = Math.sin(spin(i + 0.5)), light = 0.5 + 0.5 * Math.cos(spin(i + 0.5) - 2.4), h = 2.6 + 2.2 * (i / n); return { front: a > 0, a, part: group(flat([c, spot(i), spot(i + 1)], mix("#5a5148", "#efe3c4", light)), a > -0.2 && flat([spot(i), spot(i + 1), [spot(i + 1)[0], spot(i + 1)[1] + h], [spot(i)[0], spot(i)[1] + h]], mix("#2c2829", "#8d8069", light))) }; });
  const runs = []; // the hand rail, on the near side only
  for (let i = 0; i < n; i++) { const near = Math.sin(spin(i)) > -0.15; if (near) (runs.at(-1)?.end === i - 1 ? runs.at(-1) : (runs.push({ pts: [] }), runs.at(-1))).pts.push([spot(i)[0], spot(i)[1] - 5 - 9 * (i / n)]), (runs.at(-1).end = i); }
  return group(treads.filter((t) => !t.front).map((t) => t.part), pen(AXIS, 4.4, { tint: "#8d8069", press: [1, 1], curved: false }), treads.filter((t) => t.front).map((t) => t.part),
    strokes(runs.flatMap((u) => u.pts.filter((_, i) => i % 2 === 0).map(([x, y]) => [[x, y], [x, y + 6 + 5 * (x > 560 ? 1 : 0)]])), 0.9, "#d3c5a6"), runs.filter((u) => u.pts.length > 2).map((u) => pen(u.pts, 1.9, { tint: ICE.paper, press: [0.7, 0.7], curved: false })));
}
// The roof where the stair has come through it.
const breach = () => group(flat([[530, 384], [540, 392], [556, 388], [566, 398], [584, 396], [596, 408], [616, 412], [606, 426], [586, 421], [576, 431], [522, 431], [526, 410], [520, 396]], "#121115"),
  flat([[530, 384], [524, 374], [534, 380], [540, 392]], ICE.white), flat([[584, 396], [592, 388], [596, 408]], "#d9d4c8"), flat([[616, 412], [630, 408], [622, 418]], ICE.white));

// ---- the walls of paper ----
const walls = {
  attic: () => group(letterWall([[404, 340], [886, 34]], [8, 13], { seed: 3, fold: 128, blank: 0 }), letterWall([[884, 34], [1378, 119]], [13, 15], { seed: 6, slant: -1, h: 5, fold: 122, blank: 1 }), letterWall([[1374, 112], [1374, 300]], [10, 10], { seed: 8, write: false }), letterWall(ATTIC.floor, [8, 11], { out: -1, seed: 21, slant: -1, fold: 126 })),
  ieuan: () => group(letterWall(IEUAN.top, [7, 8], { seed: 31, write: false }), letterWall(IEUAN.end, [8, 8], { seed: 33, write: false }), letterWall(IEUAN.floor, [8, 10], { out: -1, seed: 35, fold: 104 })),
  bed: () => group(letterWall(BED.hall, [7, 7], { write: false }), letterWall([[828, 526], [834, 460]], [7, 7], { write: false }), letterWall(BED.low, [7, 7], { write: false, seed: 5 }), letterWall([[1026, 470], [1030, 322]], [9, 9], { write: false }), letterWall([[1022, 330], [1378, 308]], [10, 6], { write: false }), letterWall([[1374, 300], [1374, 700]], [10, 10], { write: false }), letterWall([[712, 625.6], [1378, 690.4]], [10, 15], { out: -1, seed: 46, slant: -1, h: 5, fold: 128 })),
  cellar: () => group(letterWall([[104, 712], [90, 930]], [-10, -13], { write: false }), letterWall([[96, 705], [306, 672]], [10, 9], { seed: 51, fold: 108 }), letterWall([[304, 672], [706, 672]], [9, 8], { seed: 53, slant: -1, fold: 116 })),
  candle: () => group(letterWall(CANDLE.top, [8, 8], { seed: 61, write: false }), letterWall([[1092, 712], [1092, 814]], [8, 8], { write: false }), letterWall(CANDLE.floor, [8, 9], { out: -1, seed: 64, fold: 100 })),
};

module.exports = { flat, box, ink, bars, on, GROUND, DOWN, F1, F2, WING, ATTIC, IEUAN, BED, CELLAR, CANDLE, night, ground, wood, firstDay, stair, breach, walls };
