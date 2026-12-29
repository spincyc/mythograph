// The nearer scenes of the ring, with the people of cast.js: Lucy’s bed and the four men, the house
// of Dr. Seward, the churchyard, the vault under the castle, and the ring in the snow.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { black } = require("./cast-light");
const { warm } = require("./timeline-sky");
const { man } = require("./timeline-small");
const { f, flat, line, glow, box, many, arch, halo, kept } = require("./castle-stone");
const { group, dice, times, place } = K;

const RED = "#c8202c", LAMP = "#ffcf7a";
const who = (name, x, y, scale, o = {}) => C.person(name, { x, y, scale, fine: false, ...o });

// ---- Hillingham: four men give their blood ----
// Each man stands over his own day, 7, 10, 13 and 18 September, with his coat off and one sleeve
// turned up. One thread runs from arm to arm and ends in hers (Ch. 10, 11, 12). On the 17th a wolf
// puts its head through the window (Ch. 11).
const BED = { x: 96, y: 500, w: 312, h: 103.4 };
const MEN = { arthur: 127, seward: 192, vanhelsing: 257, quincey: 347 };
function hillingham() {
  const { x, y, w, h } = BED, foot = y + h;
  return group(
    // The house round the room.
    flat([[x - 8, foot], [x - 8, y - 4], [x + 30, y - 25], [x + w - 34, y - 25], [x + w + 8, y - 4], [x + w + 8, foot]], "#0f1825"), many([box(x + 40, y - 34, 12, 10)], "#0f1825"),
    line([[x + 30, y - 25], [x + w - 34, y - 25], [x + w + 7, y - 4], [x + w + 7, foot]], 2, "#6d8299", [0.4, 0.6]),
    flat(box(x, y, w, h), "#3a2a2b"), many(times(12, (i) => box(x + 8 + i * 26, y, 11, h - 20)), "#44312f"), flat(box(x, foot - 20, w, 20), "#2a1d1c"), line([[x, foot - 20], [x + w, foot - 20]], 1.6, "#7a5a45", [1, 1]), flat(box(x, foot - 5, w, 5), "#5d4032"),
    kept(halo(x + 226, y + 38, 92, LAMP, 4), box(x, y, w, h)),
  );
}
function wolfWindow() {
  const [x, y, w, h] = [286, 511, 36, 45];
  return group(flat(box(x - 3, y - 3, w + 6, h + 6), "#8a6a4c"), flat(box(x, y, w, h), "#1a2a42"), many([[[x, y], [x + 12, y], [x + 4, y + 12], [x, y + 9]], [[x + w, y], [x + w, y + 14], [x + w - 7, y + 6], [x + w - 12, y]], [[x, y + h], [x, y + h - 10], [x + 6, y + h - 4], [x + 9, y + h]]], "#9fb9d2"),
    // The head of a great, gaunt grey wolf.
    f([[x + 2, y + h], [x + 4, y + 26], [x + 9, y + 17], [x + 10, y + 6], [x + 16, y + 14], [x + 21, y + 14], [x + 26, y + 5], [x + 28, y + 17], [x + 31, y + 25], [x + 27, y + 32], [x + 23, y + 42], [x + 17, y + 44], [x + 12, y + 40], [x + 11, y + h]], "#77838f"), f([[x + 16, y + 14], [x + 21, y + 14], [x + 26, y + 5], [x + 28, y + 17], [x + 31, y + 25], [x + 27, y + 32], [x + 23, y + 42], [x + 19, y + 43], [x + 19, y + 28]], "#c3ccd4"), many([[[x + 12, y + 23], [x + 17, y + 26], [x + 13, y + 26]], [[x + 28, y + 23], [x + 23, y + 26], [x + 27, y + 26]]], "#ffd34a"), flat([[x + 16, y + 40], [x + 23, y + 40], [x + 20, y + 44]], "#0f1218"));
}
// Lucy, and the bed that she does not leave.
function sickbed() {
  const [x, foot] = [292, BED.y + BED.h - 2], top = foot - 30;
  return group(many([box(x, top + 2, 4, 28), box(x + 104, top - 30, 5, 60)], "#7a4a2c"), flat([[x + 80, top - 26], [x + 106, top - 34], [x + 106, foot - 6], [x + 80, foot - 6]], "#5d3621"),
    f([[x + 72, top + 4], [x + 78, top - 13], [x + 92, top - 21], [x + 104, top - 17], [x + 105, top + 6]], "#efe6d6"), f([[x + 72, top + 4], [x + 78, top - 13], [x + 86, top - 17], [x + 84, top + 5]], "#cdbda6"),
    // Her head on the pillow, with the black velvet band and its buckle.
    who("lucy", x + 46, top + 7, 0.66, { state: "band", pose: "lie", flip: true, light: "lamp", from: [-0.6, -1], fine: true }),
    f([[x + 2, top + 2], [x + 12, top - 6], [x + 34, top - 5], [x + 60, top - 3], [x + 74, top + 4], [x + 98, top + 8], [x + 98, foot - 4], [x + 2, foot - 4]], "#e9dfce"), f([[x + 2, top + 2], [x + 12, top - 6], [x + 34, top - 5], [x + 60, top - 3], [x + 66, top + 6], [x + 36, top + 9], [x + 2, top + 16]], "#fbf5e8"), many([[[x + 12, foot - 4], [x + 24, top + 12], [x + 28, top + 12], [x + 20, foot - 4]], [[x + 52, foot - 4], [x + 60, top + 8], [x + 65, top + 9], [x + 62, foot - 4]]], "#b9a88f"));
}
// The thread. It goes from one bare arm to the next.
function blood() { const y = BED.y + 65; return warm(group([[[MEN.arthur + 19, y + 1], [168, y + 9], [MEN.seward + 18, y]], [[MEN.seward + 19, y], [234, y + 9], [MEN.vanhelsing + 18, y]], [[MEN.vanhelsing + 19, y], [290, y - 1], [304, y + 3], [322, y - 1], [336, y - 3], [350, y + 1]], [[MEN.quincey + 14, y - 8], [358, y - 5], [351, y + 1]]].map((way) => P.pen(K.smooth(way, 5), 2.2, { tint: RED, press: [0.9, 0.9] }))), 6); }
function donors(show) {
  const y = BED.y + BED.h - 2, s = 0.75, sleeves = { over: { wear: "shirt", top: "#efe8d8", vest: undefined, rolled: true, hold: undefined, tie: undefined }, light: "lamp", from: [1, -0.5], hands: [[25, -50], [8, -46]], hold: [null, null] };
  return group(show("ev-transfusion-1", who("arthur", MEN.arthur, y, s, sleeves)), show("ev-transfusion-2", who("seward", MEN.seward, y, s, sleeves)), show("ev-transfusion-3", who("vanhelsing", MEN.vanhelsing, y, s, { ...sleeves, state: "crucifix", hold: [null, null] })));
}
const last = (show) => show("ev-transfusion-4", who("quincey", MEN.quincey - 6, BED.y + BED.h - 6, 0.78, { hold: [null, null], over: { wear: "shirt", top: "#efe8d8", vest: undefined, rolled: true, tie: undefined }, light: "lamp", from: [-1, -0.5], hands: [[20, -52], [4, -48]] }));

// ---- the house of Dr. Seward ----
// Two of its rooms: the table on 30 September, and the night before 3 October (Ch. 18, 21).
const ASYLUM = { x: 298, y: 356, w: 138, h: 68, mid: 62 };
function asylum() {
  const { x, y, w, h } = ASYLUM, foot = y + h, mid = x + ASYLUM.mid;
  return group(
    flat([[x - 6, foot + 9], [x - 6, y - 10], [x + 12, y - 44], [x + w - 12, y - 44], [x + w + 6, y - 10], [x + w + 6, foot + 9]], "#0f1825"), many([box(x + 26, y - 54, 10, 12), box(x + w - 40, y - 54, 10, 12)], "#0f1825"), line([[x + 12, y - 44], [x + w - 12, y - 44], [x + w + 5, y - 10], [x + w + 5, foot]], 1.8, "#6d8299", [0.4, 0.6]),
    // "through the thick yellow blind the room was light enough to see".
    flat(box(x, y, mid - x - 3, h), "#22324a"), flat(box(x + 40, y + 5, 15, 29), "#7f8fa0"), flat(box(x + 42, y + 7, 11, 25), "#d9d3b0"), flat([[x + 36, y + 34], [x + 55, y + 34], [x + 40, foot], [x + 4, foot]], "#33485f"), flat(box(x, foot - 4, mid - x - 3, 4), "#141d2b"),
    // Lamplight.
    flat(box(mid + 3, y, x + w - mid - 3, h), "#4a3430"), kept(halo(mid + 39, y + 24, 48, LAMP, 4), box(mid + 3, y, x + w - mid - 3, h)), many([0, 1, 2].map((i) => box(x + w - 15, y + 8 + i * 9, 12, 6.5)), "#7a5a45"), flat(box(mid + 3, foot - 4, x + w - mid - 3, 4), "#2a1d1c"),
    flat(box(mid + 38.4, y, 1.2, 9), "#2a1d1c"), flat([[mid + 31, y + 14], [mid + 35, y + 8.6], [mid + 43, y + 8.6], [mid + 47, y + 14]], "#3c5a4c"), warm(f(P.circle(mid + 39, y + 15.6, 3.2, 9), "#ffe3a0"), 3),
  );
}
// "On the bed beside the window lay Jonathan", in a stupor. She kneels on the near edge of the bed in
// white. The Count stands beside her: with one hand he holds both of hers away, "with her arms at full
// tension", and with the other he grips her by the back of the neck and forces her face down (Ch. 21).
function night() {
  const { x, y, h } = ASYLUM, foot = y + h - 3, bed = foot - 17;
  return group(
    many([box(x + 9, bed - 3, 2.6, 20), box(x + 55, bed - 15, 2.8, 32)], "#5d3b28"), f([[x + 40, bed - 1], [x + 43, bed - 8], [x + 55, bed - 9], [x + 56, bed]], "#dfe5ec"),
    who("jonathan", x + 32, bed + 1, 0.46, { state: "shaving", pose: "lie", flip: true, light: "moon", from: [0.4, -1], over: { beads: undefined } }),
    f([[x + 10, bed], [x + 14, bed - 5], [x + 34, bed - 5], [x + 44, bed - 1], [x + 57, bed], [x + 57, bed + 12], [x + 10, bed + 12]], "#9db0c6"), f([[x + 10, bed], [x + 14, bed - 5], [x + 34, bed - 5], [x + 44, bed - 1], [x + 57, bed], [x + 57, bed + 3], [x + 10, bed + 4]], "#cfdae6"),
    who("mina", x + 38, bed + 3, 0.52, { state: "typist", pose: "kneel", flip: true, light: "moon", from: [0.6, -0.6], chest: [17, -52], head: 52, hands: [[31, -18], [29, -15]], elbows: [1, 1], hold: [null, null], over: { wear: "loose", top: "#e4e6ea", sleeves: "full", cuff: "#ffffff", collar: "#ffffff", feet: "bare", hose: "bare" } }),
    f([[x + 32, bed - 13], [x + 40, bed - 15], [x + 47, bed - 7], [x + 53, bed + 2.4], [x + 26, bed + 2.4], [x + 28, bed - 4]], "#e4e6ea"), f([[x + 40, bed - 15], [x + 47, bed - 7], [x + 53, bed + 2.4], [x + 43, bed + 2.4]], "#b3bdca"),
    who("count", x + 14, foot + 1, 0.6, { state: "october", light: "none", hands: [[25, -71], [15, -39]], elbows: [1, -1], fine: true }));
}
// Van Helsing at the head of the table, Mina and Jonathan on this side, and opposite them Lord
// Godalming, Dr. Seward and Quincey Morris. The little golden crucifix lies on the table (Ch. 18).
function table() {
  const { x, y, w, h } = ASYLUM, foot = y + h - 3, l = x + ASYLUM.mid + 3, top = foot - 20, sit = (n, state, a, flip, o = {}) => man(n, { state, x: l + a, y: foot - 2, h: 46, pose: "sit", flip, light: "lamp", from: [0, -1], ...o });
  // Two of them are seen from behind.
  const back = (a, coat, hair, knot) => { const c = l + a; return group(f([[c - 7.4, foot], [c - 7.4, top - 1], [c - 5, top - 6.4], [c - 1.6, top - 8], [c + 1.6, top - 8], [c + 5, top - 6.4], [c + 7.4, top - 1], [c + 7.4, foot]], coat), f([[c - 3.6, top - 12], [c - 2.6, top - 16.4], [c, top - 17.6], [c + 2.6, top - 16.4], [c + 3.6, top - 12], [c + 1.8, top - 8], [c - 1.8, top - 8]], hair), knot && f(P.circle(c, top - 13, 2.4, 8), "#95694a"), flat(box(c - 6, top + 3, 12, 1.8), "#7a4a2c"), many([box(c - 6, top + 1, 1.6, foot - top - 1), box(c + 4.4, top + 1, 1.6, foot - top - 1)], "#7a4a2c")); };
  return group(sit("arthur", "lord", 23, true), sit("seward", "doctor", 42, true), sit("quincey", "bowie", 61, true),
    f([[l + 12, top], [l + 18, top - 5], [l + 62, top - 5], [l + 68, top]], "#a8713f"), flat([[l + 12, top], [l + 68, top], [l + 68, top + 3], [l + 12, top + 3]], "#6b4327"), many([box(l + 14, top + 3, 2.4, 17), box(l + 63.6, top + 3, 2.4, 17)], "#4a2d1b"), many([box(l + 24.4, top - 4.4, 1.2, 4), box(l + 23, top - 3.4, 4, 1.1)], "#ffe08a"),
    sit("vanhelsing", "bag", 6, false), back(32, "#355863", "#4a3022", true), back(51.4, "#2d3038", "#3a261b"));
}

// ---- the churchyard at Kingstead ----
// She comes between the yews in the grave clothes, dark-haired now, and holds out her arms. Four men
// stand in a line before the tomb, and Van Helsing steps between with the little cross (Ch. 16).
const yew = (x, y, h, w) => { const n = 7; return group(f([[x - w * 0.12, y], ...times(n, (i) => [x - w * (0.5 - 0.42 * (i / n)) * (i % 2 ? 0.8 : 1.05), y - h * (0.1 + 0.8 * (i / n))]), [x, y - h], ...times(n, (i) => { const k = n - 1 - i; return [x + w * (0.5 - 0.42 * (k / n)) * (k % 2 ? 1.05 : 0.82), y - h * (0.13 + 0.8 * (k / n))]; }), [x + w * 0.12, y]], "#0c141e"), many(times(4, (i) => { const v = y - h * (0.2 + i * 0.18), r = w * (0.44 - i * 0.09); return [[x + r, v], [x + r * 0.5, v - h * 0.1], [x + r * 0.34, v + 2]]; }), "#4d6c76")); };
function churchyard() {
  const y = 483;
  return group(yew(446, y + 2, 68, 22), yew(462, y, 54, 18),
    // The tomb of the Westenras, with its door open.
    f([[495, y], [495, y - 62], [514, y - 75], [534, y - 62], [534, y - 2]], "#3b4d64"), flat([[491, y - 60], [514, y - 77], [537, y - 60], [537, y - 56], [491, y - 56]], "#6d8299"), flat([[514, y - 77], [537, y - 60], [537, y - 56], [514, y - 72]], "#dbe5ee"), flat([[528, y - 56], [534, y - 56], [534, y - 2], [528, y - 1]], "#c3d0dd"), flat(arch(503, y, 17, 42, 7), "#07080c"));
}
const tombMen = (show) => { const y = 484, moon = { light: "moon", from: [1, -0.5] }; return show(["ev-lucy-walks", "ev-lucy-staked"],
  who("seward", 518, y, 0.46, { ...moon, flip: true, over: { hold: undefined } }), who("quincey", 506, y + 1, 0.48, { ...moon, flip: true, state: "bowie", hold: [null, null] }), who("arthur", 492, y + 1, 0.48, { ...moon, flip: true, state: "mourning", pose: "reach" }), who("vanhelsing", 476, y + 2, 0.46, { ...moon, flip: true, state: "crucifix", pose: "reach", hold: ["crucifix", null] })); };
const undead = (show) => show(["ev-lucy-walks", "ev-lucy-staked"], who("lucy", 450, 486, 0.48, { state: "grave", pose: "greet", light: "moon", from: [1, -0.6], fine: true }),
  // The fair-haired child that she has flung to the ground.
  f([[458, 487], [461, 482], [467, 481], [472, 483], [475, 487], [472, 489.6], [463, 490]], "#c9b9a0"), f(P.circle(459, 485, 3, 8), "#f0d3b8"), f([[455.6, 485], [456.2, 481.6], [459.4, 480.6], [461.6, 482.6], [458.6, 483]], "#e2b95c"));

// ---- under the churchyard ----
// The next day, by candles, in the tomb: Lucy lies in the open coffin, Arthur holds the stake and lifts
// the hammer, Van Helsing reads from his book, and the other two stand by (Ch. 16).
function tomb() {
  const [x, y, w, h] = [454, 551, 62, 40], l = { light: "lamp", from: [0.4, -0.6] };
  return group(flat(arch(x - 4, y + 3, w + 8, h + 7, 7), "#5f7188"), flat(arch(x, y, w, h, 7), "#1d2836"), kept(halo(x + 36, y - 20, 40, LAMP, 3), arch(x, y, w, h, 7)), flat(box(x, y - 4, w, 4), "#3d3a3c"),
    man("seward", { state: "doctor", x: x + 5.6, y: y - 3.4, h: 26, ...l }), man("vanhelsing", { state: "bag", x: x + 13, y: y - 2, h: 27, ...l, extra: (p) => flat([[p.hands[0][0] - 2, p.hands[0][1] - 8], [p.hands[0][0] + 12, p.hands[0][1] - 12], [p.hands[0][0] + 14, p.hands[0][1] - 2], [p.hands[0][0], p.hands[0][1] + 3]], "#efe6d6") }), man("quincey", { state: "bowie", x: x + 54.4, y: y - 3, h: 27, flip: true, ...l }),
    man("arthur", { state: "mourning", x: x + 25, y: y - 3, h: 23, pose: "strike", ...l, hat: undefined, extra: (p) => group(line([[p.hands[1][0] - 8, p.hands[1][1] + 2], [p.hands[1][0] + 26, p.hands[1][1] - 8]], 4, "#a9743f", [1, 1]), f([[p.hands[1][0] + 20, p.hands[1][1] - 24], [p.hands[1][0] + 34, p.hands[1][1] - 26], [p.hands[1][0] + 37, p.hands[1][1] + 8], [p.hands[1][0] + 23, p.hands[1][1] + 10]], "#c4ced8")) }),
    // The coffin on its trestles, and the point of the stake over her heart.
    f([[x + 20, y - 12], [x + 23, y - 15], [x + 45, y - 15], [x + 48, y - 12]], "#f2f4f7"), f(P.circle(x + 45.6, y - 14.4, 2.3, 8), "#f0d3c4"), f([[x + 45, y - 16.8], [x + 48.4, y - 16], [x + 49, y - 12], [x + 46.6, y - 12.4]], "#e2b95c"), line([[x + 36.6, y - 25], [x + 37.4, y - 14.4]], 1.7, "#d8b48a", [1, 0.4]), line([[x + 27, y - 19.5], [x + 36.6, y - 21]], 2, "#2b2b32", [1, 1]), f(P.circle(x + 36.8, y - 21, 1.3, 7), "#e8bfa0"),
    flat([[x + 17, y - 12], [x + 51, y - 12], [x + 49, y - 4], [x + 19, y - 4]], "#6b4a33"), line([[x + 17, y - 12], [x + 51, y - 12]], 1.4, "#c39a6c", [1, 1]), many([box(x + 21, y - 4, 2, 4), box(x + 45, y - 4, 2, 4)], "#3b2618"),
    many([box(x + 19, y - 15.4, 1.6, 3.6), box(x + 49, y - 15.4, 1.6, 3.6)], "#f1ead6"), warm(group(f([[x + 18.4, y - 16.4], [x + 19.8, y - 20], [x + 21.2, y - 16.4], [x + 19.8, y - 15]], "#ffd98a"), f([[x + 48.4, y - 16.4], [x + 49.8, y - 20], [x + 51.2, y - 16.4], [x + 49.8, y - 15]], "#ffd98a")), 3));
}

// ---- the vault ----
// "with a bitter smile on the bloated face": the shovel turns in Jonathan’s hand and the blow only
// marks the forehead (Ch. 4).
const VAULT = { x: 1136, y: 762, w: 132, h: 96 };
function vault(show) {
  const { x, y, w, h } = VAULT, inner = arch(x, y, w, h, 9).map(([a, b]) => [a, Math.max(b, y - h)]), bx = x + 56, by = y - 4;
  // The roof of the old chapel is broken (Ch. 4), and grey morning falls in.
  const beam = (a, b, c, d) => [[x + a, y - h + 4], [x + b, y - h + 4], [x + d, y - 6], [x + c, y - 6]];
  return show("ev-shovel-escape", flat(arch(x - 7, y + 3, w + 14, h + 9, 9), "#5f7188"), flat(inner, "#26323f"), kept(group([[36, 78, 4, 128], [46, 72, 22, 112], [52, 68, 40, 96]].map((q, i) => flat(beam(...q), ["#3f4e5c", "#5f7180", "#8597a3"][i]))), arch(x, y, w, h, 9)), flat([[x + 34, y - h + 9], [x + 42, y - h - 1], [x + 52, y - h - 10], [x + 60, y - h - 6], [x + 68, y - h - 10], [x + 80, y - h - 1], [x + 78, y - h + 8], [x + 68, y - h + 5], [x + 56, y - h + 10], [x + 46, y - h + 5]], "#dfe8ee"), flat([[x, y], [x, y - 8], [x + w, y - 8], [x + w, y]], "#4a4744"), many([[[x + 100, y - 8], [x + 104, y - 14], [x + 113, y - 15], [x + 119, y - 8]], [[x + 2, y - 8], [x + 5, y - 15], [x + 12, y - 13], [x + 15, y - 8]]], "#6d7f8d"),
    // The box is open, and he lies in it on the earth, with his eyes wide.
    flat([[bx, by - 21], [bx + 68, by - 21], [bx + 66, by], [bx + 2, by]], "#7a6344"), flat([[bx + 3, by - 26], [bx + 65, by - 26], [bx + 68, by - 20], [bx, by - 20]], "#2b1c14"),
    who("count", bx + 31, by - 16, 0.64, { state: "box", pose: "lie", light: "day", from: [-0.2, -1], fine: true }), flat([[bx, by - 21], [bx + 68, by - 21], [bx + 66, by], [bx + 2, by]], "#7a6344"),
    line([[bx, by - 21], [bx + 68, by - 21]], 2.4, "#b8a07c", [1, 1]), line([[bx + 1.4, by - 9], [bx + 66.6, by - 9]], 1.2, "#4c3b29", [1, 1]), many([12, 48].map((a) => [[bx + a - 4, by - 17], [bx + a - 2.6, by - 8], [bx + a + 2.6, by - 8], [bx + a + 4, by - 17], [bx + a + 1.8, by - 11], [bx + a - 1.8, by - 11]]), "#d8c6a0"),
    who("jonathan", x + 34, y - 3, 0.66, { state: "climber", pose: "strike", light: "day", from: [0.5, -1], hands: [[21, -103], [6, -99.3]], shut: [true, true], hold: ["shovel", null], holdTurn: [-14, 0] }));
}

module.exports = { hillingham, wolfWindow, sickbed, blood, donors, last, asylum, night, table, tomb, churchyard, tombMen, undead, vault, VAULT, BED, MEN, who, yew };
