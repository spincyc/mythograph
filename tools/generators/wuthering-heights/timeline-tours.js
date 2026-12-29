// The scenes that a tour of "Three Harvest Moons" brings with it. They are painted before the sky, so nobody sees them at rest;
// the reader draws a chosen tour once more on top, and its people stand there in the light of their own day.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const S = require("./timeline-sky");
const G = require("./timeline-ground");
const W = require("./timeline-people");
const { small, pony, sheep, lamb } = require("./cast-small");
const { group, times, dice, belongs, box } = K;
const { f, l, mix } = L;
const { on, who } = W;
const { lattice } = G;

const MOONS = "Three moons", WEEK = "One week in March", HOUSES = "How Heathcliff takes both houses", HEARD = "In the order in which Lockwood hears it", WEATHER = "The years by their weather";
const paper = (x, y, w, h, turn = 0, seal = "#a8322a") => K.place(group(f(box(-w / 2, -h, w, h), "#e9dfc6"), f([[w / 2 - w * 0.3, -h], [w / 2, -h], [w / 2, 0], [w / 2 - w * 0.14, 0]], "#cbbd9d"), P.strokes(times(5, (i) => [[-w * 0.36, -h * (0.86 - i * 0.13)], [w * (i === 4 ? 0 : 0.34), -h * (0.86 - i * 0.13)]]), 1.4, "#6b5a48"), seal && f(P.circle(w * 0.2, -h * 0.14, w * 0.15, 8), seal)), x, y, { turn });

// A piece of another day, laid over the ridge from a to b: its own sky from y0 down and its own ground, so that whoever stands there
// at rest makes room for the people of the stop.
function stage(a, b, y0, tints, ground, seed = 1) {
  const rnd = dice(seed), foot = 652, h = (foot - y0) / tints.length, L0 = (y) => a + 4 * Math.sin(y / 19 + seed), R0 = (y) => b + 4 * Math.sin(y / 23 + seed * 2), n = Math.round((b - a) / 14);
  const base = times(n + 1, (i) => { const x = b + 3 - ((b - a + 6) * i) / n; return [x, G.top(x) + 7]; });
  return group(tints.map((t, i) => { const y = y0 + i * h; return f([...times(n + 1, (k) => { const x = L0(y) + ((R0(y) - L0(y)) * k) / n; return [x, y + (k % n ? rnd(-5, 5) : 0)]; }), ...[0.25, 0.5, 0.75].map((k) => { const v = y + (foot - y) * k; return [R0(v), v]; }), ...base, ...[0.75, 0.5, 0.25].map((k) => { const v = y + (foot - y) * k; return [L0(v), v]; })], t); }), G.turf(a - 3, b + 3, 13, ground, seed));
}

// ---- under the moons ----
// He makes no ceremony of knocking: he is master. It is the library, and the same moon shines through the window (Ch. 29, ¶4-5).
function master() {
  const a = 1092, b = 1166, y0 = 562, y1 = 660, books = ["#7a3b2e", "#a08a5a", "#4a5d58", "#8a5a34", "#5b4a5f"];
  return group(f(box(a - 4, y0 - 5, b - a + 8, y1 - y0 + 9), "#a2b4bf"), f(box(a, y0, b - a, y1 - y0), "#5a4038"), f(box(a, y0, b - a, 6), "#33231e"), f(box(a, y1 - 9, b - a, 9), "#7a5a42"), f(box(a, y0 + 6, 20, y1 - y0 - 15), "#2c1d17"),
    times(5, (r) => times(5, (i) => f(box(a + 2 + i * 3.4, y0 + 10 + r * 15.6 + ((i * 7 + r * 3) % 4), 2.8, 13 - ((i * 7 + r * 3) % 4)), books[(i * 2 + r) % 5]))),
    f(box(a + 25, y0 + 12, 23, 33), "#c9d3d6"), f(box(a + 27, y0 + 14, 19, 29), "#2f4a5e"), f(P.circle(a + 37, y0 + 24, 6.4, 12), "#f3efdd", true), f(P.joined([box(a + 35.8, y0 + 14, 1.6, 29), box(a + 27, y0 + 28, 19, 1.6)]), "#c9d3d6"), f([[a + 27, y1 - 1], [a + 39, y1 - 9], [a + 56, y1 - 9], [a + 48, y1 - 1]], "#b9b39c"),
    f(box(b - 18, y0 + 14, 15, y1 - y0 - 23), "#17110f"), who("heathcliff", 1141, 64, { y: y1 - 3, pose: "walk", flip: true }));
}

// ---- one week, side by side ----
// They take the place of the two lands, and the sun goes out in the middle of them. A row of [left edge, sky, hills].
const WEEKDAYS = [[438, "#a9cdd0", "#dbe6cf"], [556, "#7f93a4", "#d9b9a0"], [674, "#9cc0c9", "#dfe5d2"], [792, "#1c2530", "#3a4856"], [910, "#10151c", "#222c37"], [1068, "#8b9aa6", "#c6d2d9"], [1190]];
function week() {
  const y0 = 752, y1 = 904, foot = 884, snow = "#e4ecef", rnd = dice(33);
  const days = WEEKDAYS.slice(0, -1).map(([x, high, low], i) => { const a = i ? x - 9 : x, b = WEEKDAYS[i + 1][0] + (i < 5 ? 9 : 0); return group(f([[a, y0], [b, y0], [b, y1], [a, y1]], high), f([[a, y0 + 62], [a + 40, y0 + 54], [a + 90, y0 + 64], [b, y0 + 56], [b, y1], [a, y1]], low, true)); });
  const ground = [[438, foot - 2], [500, foot - 5], [560, foot - 2], [620, foot - 7], [680, foot - 2], [740, foot - 9], [792, foot - 5], [850, foot - 8], [910, foot - 3], [970, foot - 5], [1030, foot - 2], [1090, foot - 6], [1140, foot - 3], [1190, foot - 5]];
  const land = group(f([...ground.filter(([x]) => x <= 792), [792, y1], [438, y1]], "#6f8a56"), f([...ground.filter(([x]) => x >= 792), [1190, y1], [792, y1]], snow), P.strokes(times(40, () => { const x = rnd(442, 786), y = L.at(ground, x); return [[x, y + 1], [x + rnd(-2, 2), y - rnd(3, 7)]]; }), 1.6, "#a7bd78"));
  const at = (x) => L.at(ground, x) + 4, stand = (name, x, high, more) => small(name, { x, y: at(x), high, ...more });
  // Sunday: a loose white dress, a light shawl, the recess of the open window (Ch. 15, ¶5).
  const sunday = group(f(box(458, 794, 76, 90), "#8397a5"), f(box(464, 800, 64, 84), "#2f2622"), f([[464, 800], [472, 800], [470, 884], [464, 884]], "#7d3a35"), f([[528, 800], [520, 800], [522, 884], [528, 884]], "#7d3a35"), f(box(454, 790, 84, 6), "#c6d3d9"), small("catherine-earnshaw", { state: "last", x: 486, y: 886, high: 66 }), small("heathcliff", { state: "returned", x: 508, y: 886, high: 74, flip: true }), f(P.circle(497, 850, 3.6, 7), "#e8cdb4"), S.larks([[448, 776, 0.8], [546, 780, 0.7]]));
  // Monday, soon after sunrise: he leans against an old ash-tree, his hair soaked with dew (Ch. 16, ¶7).
  const monday = group(f(P.circle(566, 842, 13, 12), "#f0d0a8", true), l([[640, 890], [638, 850], [644, 812], [638, 770]], 15, "#2c2a2c", [1, 0.6]), l([[641, 826], [622, 800], [600, 790], [584, 772]], 6, "#2c2a2c", [1, 0.3]), l([[642, 812], [656, 790], [664, 768]], 5, "#2c2a2c", [1, 0.3]), P.strokes([[[610, 794], [602, 774]], [[622, 802], [618, 776]], [[594, 782], [578, 784]], [[654, 792], [670, 784]], [[640, 786], [626, 766]]], 3, "#2c2a2c"), stand("heathcliff", 614, 66, { state: "returned", pose: "bowed" }));
  // Friday: tenants and servants, and her husband behind them (Ch. 16, ¶20). The coffin rests on their shoulders, with their heads seen in front of it.
  const friday = group(f([[752, at(760)], [756, 872], [784, 872], [790, at(784)]], "#5b4331", true), f([[688, 840], [694, 834], [746, 833], [754, 838], [746, 846], [694, 847]], "#4a3020"), f([[690, 839], [695, 834], [746, 833], [752, 837]], "#7a5638"), [702, 734].map((x, i) => stand("joseph", x, 56, { pose: "bear", hat: null, change: { hair: i ? "chestnut" : "grey", style: "short", wear: { coat: { tint: i ? "#3b3a40" : "#4a4238" } } } })), stand("edgar-linton", 676, 58, { pose: "bowed", change: { wear: { coat: { tint: "#23262c", vest: "#3a3f47" } } } }));
  // The same evening, alone, in the snow (Ch. 29, ¶18).
  const evening = group(f([[806, at(806)], [812, 868], [822, 862], [834, 866], [842, at(838)]], "#4b372a", true), f([[858, at(860)], [866, 877], [892, 877], [900, at(896)], [890, 890], [866, 890]], "#0d0b0e", true), stand("heathcliff", 856, 62, { state: "snow", pose: "dig" }), W.spade(878, 860, 34, -50));
  // The same night. The house is cut open: he stands in the snow before the window, and inside are Hindley with his pistol and
  // Isabella, who has taken the candle from him (Ch. 17, ¶20-40).
  const white = (part) => group(part, f([[-8.6, -94], [-8, -98], [-5, -101], [-2.4, -100.6], [0.6, -102.6], [4.4, -102.4], [7, -100], [8.8, -98], [5.4, -98.8], [3, -98], [0, -99.6], [-3, -97.6], [-5.4, -97.4]], snow, true), f([[-10, -68], [-9, -75], [-5, -79], [-1, -79.4], [-3, -75], [-6.6, -72]], snow, true), f([[7, -76], [13, -73.4], [23, -74], [26, -72], [14, -70.6], [8, -72]], snow, true));
  const outside = K.place(white(small("heathcliff", { state: "snow", pose: "point", x: 0, y: 0, high: 100, change: { wear: { coat: { tint: "#2b2b35", vest: "#43434f" } } } })), 932, 887, { scale: 0.74 });
  const room = group(f(box(960, 752, 108, 152), "#4a332a"), f(box(960, 752, 108, 13), "#1f1613"), [986, 1016, 1046].map((x) => f(box(x, 765, 7, 5), "#1f1613")), f(P.circle(1024, 832, 40, 14), "#6b4530", true), f(P.circle(1024, 832, 24, 12), "#9c6335", true), f(box(960, 884, 108, 20), "#6d5b4e"), P.strokes([[[960, 893], [1068, 893]], [[984, 885], [980, 892]], [[1012, 885], [1010, 892]], [[1042, 885], [1044, 892]], [[996, 894], [993, 903]], [[1028, 894], [1028, 903]]], 1.4, "#46382f"),
    f(box(951, 752, 13, 60), "#77716a"), f(box(951, 850, 13, 54), "#77716a"), f(box(951, 752, 4, 60), "#a4a8a6"), f(box(951, 850, 4, 54), "#a4a8a6"), f(box(947, 847, 21, 5), "#c9ced0"), f(box(947, 809, 21, 4), "#8f8b84"), f(box(957, 812, 2.4, 36), "#1a1512"), f([[946, 847], [948, 843], [956, 844], [957, 847]], snow, true));
  const pistol = f([[966, 834], [981, 834], [982, 840], [979, 841], [977, 838], [966, 837.4]], "#c4ccd0");
  const inside = group(small("hindley-earnshaw", { state: "master", pose: "point", x: 998, y: 890, high: 70, flip: true, change: { style: "shaggy", wear: { coat: { tint: "#3a2c26", vest: "#a08660" } } } }), pistol, small("isabella-linton", { state: "flight", x: 1048, y: 891, high: 66, pose: "point", flip: true }), f(P.flame(1029, 838, 5, 14), "#fbd68a", true), f(box(1027, 838, 4, 12), "#e6dcc8"));
  const night = group(outside, room, inside);
  // Saturday: thin slippers, a light silk frock, no bonnet (Ch. 17, ¶6).
  const saturday = group(stand("isabella-linton", 1126, 62, { state: "flight", pose: "run" }), P.strokes([[[1092, 884], [1080, 874]], [[1102, 886], [1096, 874]], [[1148, 884], [1158, 875]]], 2, "#ffffff"));
  return group(days, [[792, 910, 40], [912, 950, 22], [1070, 1188, 40]].map(([a, b, n], i) => S.flakes(a, b, 760, 880, n, 2.6, 41 + i)), land, sunday, monday, friday, evening, night, saturday);
}

// ---- how he takes both houses ----
// Each step reveals only its own scene: the shadow lies on the Heights from 1784, reaches down onto the Grange only from
// September 1801, and lifts in spring 1802 when Hareton and Cathy walk into 1803.
const P_TOUR = "tour-property-capture";
const P_HE = ["ev-23", "ev-24", "ev-30", "ev-31", "ev-33"].map((e) => `${P_TOUR}/${e}`);
const P_GRANGE = ["ev-31", "ev-33"].map((e) => `${P_TOUR}/${e}`);
function deeds() {
  // A mortgage on every yard, and a child lifted on to the table (Ch. 17, ¶88, 93).
  const debt = group(paper(850, 812, 27, 36, -8), f(box(908, 780, 28, 4), "#7a5638"), f(box(911, 784, 3, 20), "#5a3d27"), f(box(930, 784, 3, 20), "#5a3d27"), small("hareton-earnshaw", { state: "child", x: 921, y: 781, high: 38, flip: true, change: { age: 1 } }));
  // A son for Isabella, and so an heir for the Grange (Ch. 16, ¶2; Ch. 17, ¶67).
  const heir = group(small("isabella-linton", { x: 968, y: 890, high: 48, flip: true }), f([[950, 866], [956, 861], [964, 863], [964, 869], [956, 872]], "#e9e4d6", true), f(P.circle(953, 864, 3.2, 7), "#e8c9ae"));
  // He turns the key and puts it in his pocket. In a few days she is married (Ch. 27, ¶36; Ch. 28, ¶8). The key stands in a lock beside them.
  const key = (x, y, s, turn) => K.place(group(f(P.joined([P.circle(0, 0, 7, 10), P.circle(0, 0, 3.4, 8)]), "#d5dbdf"), f(box(6, -1.6, 24, 3.2), "#d5dbdf"), f(box(22, 1, 3, 6), "#d5dbdf"), f(box(27, 1, 3, 7), "#d5dbdf")), x, y, { scale: s, turn });
  const lock = group(f(box(1018, 850, 18, 34), "#3a281d"), f(box(1020, 852, 14, 30), "#523a29"), f(P.circle(1027, 864, 3.4, 9), "#120d0b"), f([[1025.4, 865], [1028.6, 865], [1030, 875], [1024, 875]], "#120d0b"), key(1027, 847, 0.78, 90));
  const wedding = group(lock, small("linton-heathcliff", { state: "cousin", x: 1054, y: 890, high: 46 }), small("cathy-linton", { state: "rose", x: 1072, y: 890, high: 48, flip: true, hat: null }));
  // The lawyer has sold himself (Ch. 28, ¶36).
  const late = group(small("kenneth", { x: 1156, y: 890, high: 50, pose: "walk", change: { hat: "round", hatTint: { mid: "#2b2a30", dark: "#17161a" }, wear: { coat: { tint: "#34363d", vest: "#7d7a6a" } } } }), f([[1167, 868], [1181, 868], [1181, 879], [1167, 879]], "#6b4327"), paper(1136, 862, 15, 19, 10));
  // A boy who can hardly hold the pen (Ch. 30, ¶20).
  const will = group(f(box(1246, 868, 34, 4), "#7a5638"), f(box(1249, 872, 3, 20), "#5a3d27"), f(box(1274, 872, 3, 20), "#5a3d27"), small("linton-heathcliff", { state: "cousin", x: 1236, y: 890, high: 46, pose: "ride" }), paper(1262, 868, 13, 17, 14), f(P.circle(1275, 854, 9, 9), "#6b3a22", true), f(P.flame(1275, 858, 4, 10), "#fbd68a", true), f(box(1273.6, 858, 2.8, 10), "#e6dcc8"));
  return group(belongs(HOUSES, G.plots()), belongs(P_HE, G.shadowBody(), G.owner()), belongs(P_GRANGE, G.shadowArm()), at(P_TOUR, "ev-23", debt), at(P_TOUR, "ev-24", heir), at(P_TOUR, "ev-30", wedding), at(P_TOUR, "ev-31", late), at(P_TOUR, "ev-33", will), at(P_TOUR, "ev-37", W.pair()));
}

// ---- in the order in which Lockwood hears it, and by the weather ----
// He is in the oak closet and has broken the pane; what takes hold of him is a little, ice-cold hand (Ch. 3, ¶27-32).
const hand = () => { const panel = (x, y, w, h) => group(f(box(x, y, w, h), "#120d0b"), f(box(x + 2, y + 2, w - 2, h - 2), "#2f2019")); return group(f(box(1112, 452, 104, 206), "#1d1410"), [[1116, 456, 28, 60], [1186, 456, 26, 60], [1116, 522, 28, 60], [1186, 522, 26, 60], [1116, 588, 28, 62], [1150, 588, 30, 62], [1186, 588, 26, 62]].map((q) => panel(...q)), f(box(1112, 648, 104, 11), "#463023"), lattice(1134, 470, 58, 84, { glass: "#5d7889", lead: "#9fb2bd", stone: "#5b4b3f", broken: true }), S.flakes(1138, 1188, 474, 550, 26, 2.2, 31),
  small("lockwood", { pose: "point", x: 1196, y: 655, high: 92, flip: true, hat: null, change: { wear: { shirt: { vest: "#e6dfcf", w: 1 } } } }), l([[1172, 526], [1173.6, 550], [1171, 577]], 6.4, "#b9c9d2", [0.9, 0.7]), [[[1168, 581], [1165.4, 587], [1166, 593]], [[1170, 583], [1168.4, 590], [1169, 596]], [[1172, 583], [1171.6, 590], [1172, 596]], [[1174, 582], [1174.6, 588], [1174, 593.4]], [[1174.4, 577], [1178, 581], [1178.4, 586]]].map((p) => l(p, 2.2, "#eef5f7", [1, 0.8])), f(P.circle(1171, 580, 4.8, 9), "#eef5f7", true)); };
// They take the dairywoman's cloak and scamper on the moor under it (Ch. 3, ¶15).
const cloak = () => group(stage(120, 246, 462, ["#28313a", "#3d4a54", "#5b6972", "#7c8a90"], "#54503c", 7), who("heathcliff", 172, 50, { state: "boy", pose: "run" }), who("catherine-earnshaw", 196, 48, { state: "grey", pose: "run" }), S.slant(128, 238, 480, 622, 34, 1.7, "#dbe4e9", 27, -8, 22));
// "I went, through wind and rain", for the doctor and the parson (Ch. 5, ¶9). Nelly is twenty here.
const errand = () => group(stage(120, 246, 462, ["#1f2833", "#313d49", "#4a5863", "#6d7b85"], "#54503c", 5), S.streak(160, 498, 30, 5, "#55636f"), S.streak(214, 520, 26, 4, "#66747f"), who("nelly-dean", 176, 58, { state: "young", pose: "run", change: { wear: { cloak: { tint: "#8a4a3a" } } } }), S.slant(130, 238, 484, 626, 38, 1.8, "#dbe4e9", 28, -20, 12));
// A bright, frosty day in January 1802; he has given notice and rides away between November 1801 and Spring 1802 (Ch. 31, ¶2-41).
const leaving = () => group(stage(1158, 1244, 476, ["#6f97b3", "#97b8c9", "#bdd2da", "#e3ebea"], "#eef3f4", 9), pony(1202, on(1202), 54, { tint: "bay", rider: small("lockwood", { pose: "ride", high: 92, y: -32 }) }));
// "threw it back, and bent out, careless of the frosty air" (Ch. 12, ¶41).
const bent = () => K.place(group(f(box(712, 566, 40, 76), "#5c7080"), f(box(708, 562, 48, 5), "#a2b4bf"), f(box(717, 572, 30, 62), "#6b3a22"), f(box(717, 572, 30, 24), "#8c4d2a"), small("catherine-earnshaw", { state: "last", x: 732, y: 648, high: 66, pose: "bowed", flip: true, change: { wear: { gown: { tint: "#ddd6c8" } } } }), f(box(712, 620, 40, 26), "#5c7080"), f(box(708, 617, 48, 5), "#a2b4bf")), -54, 0);
// Sixteen, out for the nests of the moor-game, and there stands Heathcliff (Ch. 21, ¶7-14).
const birthday = () => group(stage(984, 1150, 470, ["#5d93b2", "#8bbccd", "#bcdcd9", "#e8efd2"], "#8a9550", 6), G.blades(990, 1144, 40, 9, "#a7759c", 21, 2), who("cathy-linton", 1030, 54, { state: "rose", pose: "run", hat: null }), who("heathcliff", 1108, 66, { flip: true }), S.larks([[1008, 520, 1.1], [1040, 500, 0.9], [1072, 526, 0.9]], "#2a2f2a"));
// A dark evening, with thunder coming (Ch. 34, ¶70).
const lost = () => group(stage(1284, 1392, 446, ["#12161d", "#212833", "#363f4a", "#555c60"], "#3f4d42", 8), S.cloud([[1306, 482, 14], [1330, 470, 22], [1360, 478, 16]], 498, "#0c1016", "#39434f"), who("nelly-dean", 1304, 54, { pose: "stand" }), who("hareton-earnshaw", 1330, 38, { state: "child", pose: "weep", flip: true, change: { hair: "straw" } }), sheep(1354, on(1354), 25, { flip: true, graze: false }), lamb(1373, on(1373), 17, { flip: true }), lamb(1385, on(1385), 15, { flip: true }));

// Each of these belongs to one stop alone: it comes with the stop and goes with it.
const at = (tour, event, ...parts) => belongs(`${tour}/${event}`, ...parts);
const hidden = () => group(at("tour-three-moons", "ev-51", master()), belongs(WEEK, week()), at("tour-frame-vs-history", "ev-35", hand()), at("tour-frame-vs-history", "ev-07", cloak()), at("tour-frame-vs-history", "ev-36", leaving()),
  at("tour-weather", "ev-06", errand()), at("tour-weather", "ev-17", bent()), at("tour-weather", "ev-27", birthday()), at("tour-weather", "ev-45", lost()));
module.exports = { MOONS, WEEK, HOUSES, HEARD, WEATHER, hidden, deeds };
