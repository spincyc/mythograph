// The moor under the sky of "Three Harvest Moons". Along the ridge the years pass from left to right, each with the ground that
// its weather makes. Below the ridge lie the lands of the two houses, field after field, and on them the shadow of one man.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const B = require("./moors-built");
const { small } = require("./cast-small");
const { group, times, dice, box } = K;
const { f, l, mix } = L;

const PEAT = "#1b1612", RIDGE = K.smooth([[-10, 642], [60, 640], [140, 646], [226, 642], [298, 624], [336, 606], [408, 604], [452, 630], [500, 652], [586, 642], [674, 650], [744, 642], [810, 628], [866, 640], [934, 660], [1036, 664], [1116, 654], [1170, 642], [1246, 634], [1330, 628], [1410, 634]], 4);
const top = (x) => L.at(RIDGE, x);
// A stretch of the ridge from a to b with a surface of its own, thick in the middle and running out at both ends.
const turf = (a, b, thick, tint, seed = 1, lift = 0) => { const rnd = dice(seed), n = Math.max(4, Math.round((b - a) / 16)); return f([...times(n + 1, (i) => { const x = a + ((b - a) * i) / n; return [x, top(x) - lift * Math.sin((Math.PI * i) / n)]; }), ...times(n - 1, (i) => { const x = b - ((b - a) * (i + 1)) / n; return [x, top(x) + thick * Math.sin((Math.PI * (i + 1)) / n) * rnd(0.6, 1.2) + 1]; })], tint, true); };
const blades = (a, b, n, h, tint, seed, w = 1.6) => { const rnd = dice(seed); return P.strokes(times(n, () => { const x = rnd(a, b); return [[x, top(x) + 1], [x + rnd(-2, 3), top(x) - rnd(h * 0.5, h)]]; }), w, tint); };
const stook = (x, s) => { const y = top(x) + 2; return group(f([[x - 9 * s, y], [x - 3 * s, y - 15 * s], [x - 5 * s, y - 24 * s], [x, y - 20 * s], [x + 5 * s, y - 25 * s], [x + 3 * s, y - 15 * s], [x + 9 * s, y]], "#a8703c"), f([[x + 1 * s, y], [x + 1 * s, y - 20 * s], [x + 5 * s, y - 25 * s], [x + 3 * s, y - 15 * s], [x + 9 * s, y]], "#7a4a2b"), l([[x - 4 * s, y - 14 * s], [x + 4 * s, y - 14 * s]], 1.8 * s, "#e0a868")); };
const haycock = (x, w, h) => { const y = top(x) + 2; return group(f([[x - w, y], [x - w * 0.8, y - h * 0.6], [x - w * 0.2, y - h], [x + w * 0.4, y - h * 0.9], [x + w * 0.9, y - h * 0.5], [x + w, y]], "#b3a765", true), f([[x + w * 0.1, y], [x + w * 0.3, y - h * 0.9], [x + w * 0.9, y - h * 0.5], [x + w, y]], "#85803f", true)); };
const crocus = (x, k) => { const y = top(x) + 1; return group(P.strokes([[[x, y], [x, y - 6]]], 1.4, "#4d6b45"), f([[x, y - 4], [x - 3, y - 9], [x - 1, y - 8.4], [x, y - 11], [x + 1, y - 8.4], [x + 3, y - 9]], k % 3 ? "#e9c44e" : "#cdb6d8")); };

function ridge() {
  return group(f([...RIDGE, [1410, 970], [-10, 970]], PEAT),
    turf(-10, 134, 15, "#6b4a2d", 2), turf(118, 252, 13, "#cbd7df", 3, 2), turf(244, 334, 12, "#7d8a4d", 4), turf(318, 462, 9, "#2f3038", 5), turf(450, 530, 8, "#43464a", 6), turf(516, 666, 9, "#3a4a50", 7), turf(654, 714, 6, "#0e0f12", 8), turf(702, 796, 13, "#7f9560", 9), turf(782, 890, 16, "#dfe8ec", 10, 3), turf(876, 974, 12, "#5f7a5b", 11), turf(964, 1132, 10, "#34505a", 12), turf(1118, 1214, 15, "#dfe8ec", 13, 3), turf(1200, 1304, 8, "#4d5a5f", 14), turf(1288, 1412, 11, "#4b5f50", 15),
    blades(0, 130, 38, 8, "#c98d4e", 3), blades(250, 332, 26, 6, "#a9b565", 4), blades(522, 660, 26, 7, "#5c7078", 5), blades(708, 790, 30, 6, "#a7bd78", 6), blades(1296, 1392, 30, 7, "#7f6d86", 7), blades(456, 526, 12, 5, "#6d7276", 8));
}

// ---- what stands on the ridge ----
const heights = () => K.place(B.heights(0, 0), 388, 601, { scale: 0.5 });
// The tree at the corner that wind or lightning split; a huge bough falls across the roof (Ch. 9, ¶109).
const bough = () => K.place(group(l([[479, 628], [478, 596], [482, 566], [478, 546]], 6, "#08070a", [1, 0.4]), l([[481, 580], [464, 560], [446, 553], [428, 556]], 4.4, "#08070a", [1, 0.3]), P.strokes([[[458, 557], [448, 545]], [[446, 553], [434, 545]], [[438, 554], [428, 562]], [[479, 560], [488, 544]], [[481, 572], [494, 560]], [[478, 550], [472, 536]]], 2.6, "#08070a"), f([[474, 582], [479, 566], [482, 584]], "#d8c9a4")), -36, 0);
const grange = () => K.place(B.grange(0, 0, { looking: false }), 1044, 662, { scale: 0.52 });
// The rocks at the end of the park years, golden when everything else is in shadow (Ch. 18, ¶7).
const crags = () => {
  const G = L.GOLD, rock = ([a, b, t0, t1, t2, front]) => { const w = b - a, foot = 612; return group(f([[a - 1, foot], [a + 1, t0 + 8], [a + 0.5, t0 + 3], [a + w * 0.24, t0], [a + w * 0.5, t1], [b - w * 0.2, t2], [b, t2 + 5], [b - 1, t2 + 14], [b + 1, foot]], front ? G.light : G.mid, true), f([[b - w * 0.3, t2 + 2], [b, t2 + 5], [b - 1, t2 + 14], [b + 1, foot], [b - w * 0.36, foot]], front ? "#c0812f" : G.side), f([[a + 0.5, t0 + 4], [a + w * 0.24, t0], [a + w * 0.5, t1], [b - w * 0.2, t2], [b - w * 0.34, t2 + 5], [a + w * 0.4, t1 + 5]], G.cap)); };
  const at = (part) => K.place(part, -58, 0);
  return { back: at(f([[952, 668], [968, 634], [984, 596], [1004, 566], [1026, 560], [1046, 584], [1062, 618], [1084, 668]], "#4a3b46")),
    rocks: at(group([[981, 994, 594, 590, 592, 0], [1014, 1028, 560, 558, 564, 0], [1038, 1051, 588, 590, 596, 0], [990, 1005, 578, 573, 575, 1], [1002, 1018, 558, 552, 556, 2], [1024, 1041, 566, 568, 576, 1]].map(rock), P.strokes([[[992, 588], [1003, 587]], [[1004, 574], [1016, 573]], [[1003, 590], [1016, 589]], [[1026, 586], [1039, 587]]], 1.6, G.deep))),
    front: at(group(f([[974, 612], [986, 604], [1000, 608], [1014, 602], [1028, 608], [1044, 604], [1058, 614], [1064, 630], [968, 630]], "#6b4a35"), f([[968, 634], [984, 616], [1006, 620], [1030, 614], [1054, 622], [1068, 640], [1070, 668], [956, 668]], "#4a3b46"))) };
};
const tree = (x, r, k) => { const y = top(x) + 2; return group(l([[x, y], [x + 1, y - r * 1.6]], r * 0.26, "#1b2526", [1, 0.6]), f([[x - r, y - r * 1.5], [x - r * 0.7, y - r * 2.3], [x, y - r * 2.7], [x + r * 0.8, y - r * 2.3], [x + r * 1.05, y - r * 1.6], [x + r * 0.5, y - r * 1.1], [x - r * 0.5, y - r * 1.05]], k, true), f([[x - r * 0.6, y - r * 2.1], [x, y - r * 2.6], [x + r * 0.5, y - r * 2.2], [x - r * 0.1, y - r * 1.9]], mix(k, "#d8e4c8", 0.3), true)); };
// "Till she reached the age of thirteen she had not once been beyond the range of the park by herself" (Ch. 18, ¶3).
const wall = () => { const line = [[876, 646], [892, 649], [914, 655], [940, 661]], up = (h) => line.map(([x, y]) => [x, y - h]); return group(f([...up(13), ...up(-3).reverse()], "#8d979a"), f([...up(13), ...up(9.6).reverse()], "#c9d1d0"), P.strokes(times(12, (i) => { const x = 879 + i * 5.2, y = L.at(line, x); return [[x, y - 8 + (i % 3) * 3], [x + 4, y - 8 + (i % 3) * 3]]; }), 1.3, "#5d676b")); };
// The middle one grey and half buried in heath, Edgar's with moss at its foot, Heathcliff's still bare on a grave sodded over like the others (Ch. 34, ¶69, 84).
const stones = () => [[1332, "#8d9a92", 0], [1353, "#767b80", 1], [1374, "#dfe6e8", 2]].map(([x, t, k]) => { const y = top(x) + 3, s = k === 1 ? 24 : 30; return group(f([[x - 8, y], [x - 8, y - s + 5], [x - 4, y - s], [x + 4, y - s], [x + 8, y - s + 5], [x + 8, y]], t), f([[x + 4, y - s], [x + 8, y - s + 5], [x + 8, y], [x + 4, y]], mix(t, "#1b1f26", 0.35)), k === 0 && f([[x - 9, y], [x - 8, y - 8], [x - 2, y - 5], [x + 3, y - 9], [x + 9, y]], "#5d7a4c", true), k === 1 && group(f([[x - 12, y + 1], [x - 9, y - 12], [x - 3, y - 8], [x + 2, y - 14], [x + 8, y - 8], [x + 13, y + 1]], "#6f4b69", true), P.strokes(times(7, (i) => [[x - 10 + i * 3.4, y], [x - 11 + i * 3.6, y - 10 - (i % 3) * 3]]), 1.8, "#a675a0")), k === 2 && f([[x - 13, y + 2], [x - 6, y - 2], [x + 7, y - 2], [x + 14, y + 2]], "#5f8a4c", true)); });
const harvest = () => [stook(16, 1), stook(36, 0.8), stook(110, 0.9)];
const hay = () => [haycock(250, 12, 16), haycock(324, 11, 15)];
const flowers = () => [712, 720, 731, 770, 778, 786].map(crocus);

// A stone lattice of two lights with small panes. open lets one of them swing; broken knocks out a pane.
function lattice(x, y, w, h, { glass = "#2b3a48", lead = "#7d8f9c", stone = "#5a544f", open = false, broken = false } = {}) {
  const bars = (a, b) => f(P.joined([...times(3, (i) => box(a, y + (h * (i + 1)) / 4 - 0.8, b - a, 1.6)), box((a + b) / 2 - 0.8, y, 1.6, h)]), lead), m = x + w / 2;
  return group(f(box(x - 6, y - 6, w + 12, h + 12), stone), f(box(x - 6, y - 6, w + 12, 4), mix(stone, "#c6d3d9", 0.4)), f(box(x, y, w, h), glass), !open && bars(x, m), bars(m, x + w), open && group(f(box(x, y, w / 2, h), "#0a0c10"), f([[x, y], [x - 17, y + 7], [x - 17, y + h + 7], [x, y + h]], glass), P.strokes([...times(3, (i) => [[x, y + (h * (i + 1)) / 4], [x - 17, y + (h * (i + 1)) / 4 + 7]]), [[x - 8.5, y + 3], [x - 8.5, y + h + 3]]], 1.5, lead)), f(box(m - 2.4, y, 4.8, h), stone), broken && f([[m + 5, y + h * 0.52], [m + w * 0.2, y + h * 0.44], [m + w * 0.42, y + h * 0.56], [m + w * 0.36, y + h * 0.8], [m + w * 0.16, y + h * 0.84], [m + 4, y + h * 0.74]], "#07080b"));
}
// Spring 1802: "I observed the master's window swinging open, and the rain driving straight in" (Ch. 34, ¶64).
const chamber = () => { const a = 1212, b = 1284, m = 1248, foot = top(m) + 6; return group(f([[a, foot], [a, 578], [m, 544], [b, 578], [b, foot]], "#20222a"), f([[a, foot], [a, 578], [a + 9, 570], [a + 9, foot]], "#343841"), times(5, (i) => f(box(a - 1.5, 582 + i * 12, i % 2 ? 8 : 12, 6.4), "#4b525c")), P.strokes([[[a + 18, 612], [a + 25, 612]], [[b - 12, 596], [b - 4, 596]], [[a + 16, 626], [a + 30, 626]], [[b - 24, 622], [b - 10, 622]], [[b - 14, 610], [b - 7, 610]]], 1.6, "#434955"), f([[a - 6, 583], [m, 538], [b + 6, 583], [b + 6, 589], [m, 545], [a - 6, 589]], "#66717c"), lattice(1239, 570, 24, 32, { open: true, glass: "#7d95a4", lead: "#c3d0d6", stone: "#5b636c" })); };

// ---- the two lands ----
// The upper and lower edge of each. The Heights lie behind and the Grange before them, "over the hill".
const UP = [[-12, 764], [90, 772], [190, 768], [300, 758], [430, 752], [560, 765], [700, 769], [840, 762], [980, 756], [1120, 764], [1260, 758], [1410, 763]], MID = [[-12, 832], [90, 838], [190, 836], [320, 830], [470, 836], [620, 827], [780, 833], [930, 840], [1080, 829], [1230, 834], [1410, 826]], LOW = [[-12, 904], [100, 900], [190, 905], [340, 900], [520, 907], [700, 900], [880, 907], [1060, 902], [1240, 907], [1410, 902]];
function fields(over, below, tints, seed, stone) {
  const rnd = dice(seed), xs = [-12, 462 + rnd(0, 26)]; while (xs.at(-1) < 1330) xs.push(xs.at(-1) + rnd(48, 118)); xs.push(1412);
  const T = (x) => L.at(over, x), F = (x) => L.at(below, x) + 6, slope = xs.map(() => rnd(-16, 16));
  return group(f([...over, [1412, 930], [-12, 930]], tints[0]), xs.slice(1).map((b, i) => { const a = xs[i], m = (a + b) / 2, d = slope[i], e = slope[i + 1]; return f([[a, T(a)], [m, T(m)], [b, T(b)], [b + e, F(b + e)], [m, F(m)], [a + d, F(a + d)]], tints[1 + (i % (tints.length - 1))]); }),
    xs.slice(1, -1).map((x, i) => l([[x, T(x)], [x + slope[i + 1] * 0.7, (T(x) + F(x)) / 2 - 3], [x + slope[i + 1], F(x) - 4]], 2.4, stone, [1, 1])), xs.slice(1).map((b, i) => { const a = xs[i], t = rnd(0.35, 0.7); return rnd() > 0.45 ? l([[a + slope[i] * t, T(a) + (F(a) - T(a)) * t], [(a + b) / 2, T(b) + (F(b) - T(b)) * t + rnd(-3, 3)], [b + slope[i + 1] * t, T(b) + (F(b) - T(b)) * t]], 2, stone, [1, 1]) : null; }), l(over, 3.2, stone, [1, 1]));
}
// His shadow. From September 1784 it lies along the land of the Heights (Ch. 17, ¶93), staying clear of the Grange border,
// and in the autumn of 1801 an arm reaches down onto the Grange (Ch. 29, ¶4). It ends with him, in the spring of 1802.
// Split into body (Heights alone, 1784–1801) and reaching arm/hand (Grange, 1801) so the property tour reveals them in turn.
const BODY = [
  [-0.6, -3.4], [0.2, -5.4], [2.4, -5.2], [4, -4.2], [12, -5], [20, -5.4], [26, -5.6], [25.2, -8.6], [26.4, -12.4], [32, -11.6], [38, -10.2], [44, -9.2], [50, -8.6], [56.6, -8.8], [59, -11.2], [61.6, -13], [65, -13.2], [70, -12.8], [75, -12], [78.6, -10.6], [81, -8], [82.6, -5],
  [83.6, -5.4], [84.4, -7.6], [86.6, -9], [90, -9.2], [93.6, -8.6], [96.8, -7], [99.2, -4.4], [100.4, -1.2], [100.4, 1.8], [99.2, 4.2], [97.2, 5.2], [95.4, 6.4], [94.4, 6.6], [93.4, 5.7], [92, 7.6], [90.6, 9.9], [89.8, 9.3], [89.6, 6.9], [88.3, 7.3], [87.3, 5.9], [86.2, 7.4], [84.8, 7.4], [83.8, 5.2], [83.2, 2.8], [82.4, 3], [81.8, 5.4], [81, 8], [79.6, 10.6],
  [70.6, 9.4], [65, 7.6], [58, 6.6], [51, 7], [44, 8], [36, 9.8], [30, 11.4], [26.4, 12.4], [26.8, 6.4], [20, 6], [12, 5], [4, 4.4], [2.4, 6.6], [0.4, 8.6], [-0.8, 8.2], [-0.8, 1.8], [2, 1.2], [12, 1.1], [26, 0.4], [26, -0.8], [12, -1.4], [3, -1.2], [1.2, 0.2], [-0.7, 0],
];
const ARM = [
  [80.2, 7.6], [79.6, 10.6], [78.2, 14], [79, 16.8], [82.4, 17.8], [87, 18.4], [89.4, 17.2], [92.6, 16.8], [93, 18], [90.8, 18.9], [95.6, 18.5], [99.6, 18.9], [99.4, 20], [95, 20.3], [100.2, 21.2], [99.8, 22.4], [94.4, 22.1], [98.4, 23.8], [97.6, 24.8], [92.4, 23.6], [94.8, 25.4], [93.6, 26], [88.6, 23.6], [85, 22.8], [79.6, 22.4], [75, 21.2], [72.6, 18], [71.8, 13], [70.6, 9.4], [72.4, 6.4],
];
const shadowPt = ([h, v], body = false) => {
  const x = 884 + h * 4.06, top = L.at(UP, x), bot = L.at(MID, x), mid = (top + bot) / 2 - (v < 11 ? 5 * Math.min(1, Math.max(0, (h - 80) / 5)) : 0);
  const y = body || v <= 10.6 ? Math.min(bot - 3.2, mid + v * 2.55) : mid + 10.6 * 2.55 + (v - 10.6) * 4.55;
  return [x, y];
};
const shadowBody = () => f(BODY.map((p) => shadowPt(p, true)), "#08070a");
const shadowArm = () => f(ARM.map((p) => shadowPt(p, false)), "#08070a");
const shadow = () => group(shadowBody(), shadowArm());
const growth = () => {
  const rnd = dice(12), heath = times(46, () => { const x = rnd(470, 1380), y = L.at(UP, x) + rnd(14, 62); return [[x, y], [x + rnd(-2, 2), y - rnd(4, 7)]]; }).filter(([[x]]) => x < 880 || x > 1316);
  const trees = [[486, 0.5], [508, 0.3], [548, 0.6], [716, 0.25], [738, 0.45], [866, 0.6], [1000, 0.3], [1024, 0.5], [1150, 0.2], [1356, 0.62], [1380, 0.4]];
  return group(P.strokes(heath, 2, "#a77f9c"), trees.map(([x, k]) => { const y = L.at(MID, x) + 14 + 46 * k; return group(l([[x, y], [x, y - 9]], 2.6, "#1e2b2a", [1, 0.7]), f([[x - 7, y - 7], [x - 6, y - 14], [x, y - 18], [x + 6, y - 14], [x + 7, y - 7], [x, y - 5]], "#2c463f", true)); }));
};
const owner = () => small("heathcliff", { pose: "stand", x: 880, y: 788, high: 56 });
const plots = () => group(fields(UP, MID, ["#54414b", "#6b5460", "#5a4651", "#775f6b", "#634d58"], 3, "#a3939a"), fields(MID, LOW, ["#3d5b54", "#4d6f65", "#41615a", "#5b7f72", "#486a61"], 5, "#a2b8ae"), f([...LOW, [1412, 970], [-12, 970]], "#151110"), growth());
const land = () => group(plots(), shadow(), owner());

module.exports = { RIDGE, UP, MID, LOW, PEAT, top, turf, blades, ridge, heights, bough, grange, crags, tree, wall, stones, lattice, chamber, harvest, hay, flowers, plots, shadowBody, shadowArm, owner, land };
