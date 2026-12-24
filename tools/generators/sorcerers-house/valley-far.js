// The people of the far bank: Lupine on her log, and the last fight, with the river behind Bax
// and his friends, the pack about them, and three Rivermen coming out of the leaves.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { OPAL, folk, terrier, opalFringe } = require("./common");
const { slight } = require("./genealogy-paper");
const { flat, pool } = require("./valley-ground");
const { group, place, times, dice } = K;
const { facet, limb, strokes } = P;

const SC = 0.62;
const set = (part, x, y, o = {}) => place(slight(part, 2.2, 0.32), x, y, { scale: SC, ...o });
const other = (part, x, y, o = {}) => opalFringe(set(part, x, y, o), { d: 1.2, least: 7 });

// ---- animals and giants, on the scale of folk.js ----
const PACK = { gray: ["#aaa59e", "#74706d"], black: ["#6b6872", "#434049"] };
/** A wolf that stalks to the right. low lowers its head. */
function wolf(coat = "gray", { low = 0, jaws } = {}) {
  const [fur, dark] = PACK[coat], leg = (pts, tint) => facet(limb(pts, [9, 6, 4.4], { cap: true }), tint), hd = (pts) => pts.map(([x, y]) => [x, y + low]);
  return group(facet(limb([[-30, -27], [-44, -22], [-56, -8]], [9, 11, 3], { cap: true }), dark), leg([[-22, -22], [-16, -12], [-20, -1]], dark), leg([[17, -20], [25, -11], [24, -1]], dark),
    facet([[-34, -20], [-31, -33], [-14, -36], [4, -37], [16, -43], [24, -38], [25, -22], [15, -13], [-4, -17], [-20, -13], [-31, -12]], fur), facet([[-34, -20], [-20, -23], [2, -22], [25, -24], [15, -13], [-4, -17], [-20, -13], [-31, -12]], dark), leg([[-27, -20], [-31, -10], [-28, -1]], fur), leg([[13, -20], [13, -10], [17, -1]], fur),
    facet(hd([[13, -40], [20, -46], [22, -57], [28, -49], [34, -47], [38, -41], [50, -36], [49, -32], [38, -30], [28, -26], [18, -26]]), fur), jaws && flat(hd([[36, -30], [48, -32], [47, -24], [37, -26]]), "#7a1f2c"), jaws && flat(hd([[39, -31], [41, -28], [43, -31.4], [45, -28.4], [47, -32]]), "#f8f5ec"), flat(hd(P.diamond(34, -40.6, 3.2, 2.2)), OPAL.gold));
}
/** Eight feet high and covered with hair, but he walks upright. arms: [left, right], each [elbow, hand]. */
function riverman({ arms, step = 0, seed = 3, snarl = false }) {
  const fur = "#9a744b", dark = "#664930", light = "#c9a274", rnd = dice(seed), arm = (side, v, tint) => facet(limb([[side * 23, -106], ...v], [21, 17, 12], { cap: true }), tint);
  const shag = [[-24, -120], [-34, -104], [-28, -84], [-33, -80], [-24, -62], [-27, -54], [-18, -44], [-6, -47], [2, -39], [10, -46], [20, -43], [22, -55], [30, -58], [26, -72], [33, -84], [30, -98], [35, -104], [24, -120], [9, -126], [-9, -126]];
  return group(facet(limb([[-10, -56], [-15 - step, -28], [-13 - step, -4]], [24, 18, 13], { cap: true }), dark), facet(limb([[10, -56], [15 + step, -28], [13 + step, -4]], [24, 18, 13], { cap: true }), fur), flat([[-22 - step, -6], [-7 - step, -7], [-4 - step, 1], [-26 - step, 1]], dark), flat([[7 + step, -7], [22 + step, -6], [26 + step, 1], [4 + step, 1]], fur),
    arm(-1, arms[0], dark), facet(shag, fur), facet([...shag.slice(0, 8), [-9, -70], [-13, -100]], dark), arm(1, arms[1], fur),
    // A broad, hairy face that sits low between the shoulders.
    facet([[-15, -114], [-20, -126], [-14, -132], [-15, -141], [-6, -142], [0, -149], [6, -142], [15, -141], [14, -132], [20, -126], [15, -114], [9, -108], [6, -100], [0, -104], [-6, -100], [-9, -108]], fur), facet([[-11, -130], [-4, -133], [0, -130], [4, -133], [11, -130], [10, -121], [4, -116], [-4, -116], [-10, -121]], light), flat([[-10, -132], [-1, -128.4], [1, -128.4], [10, -132], [10, -129.6], [1, -126], [-1, -126], [-10, -129.6]], dark), flat(P.joined([P.diamond(-5, -126.6, 2.2, 1.7), P.diamond(5, -126.6, 2.2, 1.7)]), "#140d08"),
    snarl ? group(facet([[-7, -121], [7, -121], [6, -113], [-6, -113]], "#4a1219"), flat([[-6, -121], [-4.4, -114.6], [-2.6, -121], [2.6, -121], [4.4, -114.6], [6, -121]], "#fbf6e6")) : flat([[-6, -119.6], [6, -119.6], [5, -117.6], [-5, -117.6]], dark),
    strokes(times(18, () => { const x = rnd(-10, 25), y = rnd(-108, -56); return [[x, y], [x + rnd(-2, 2), y + rnd(8, 13)]]; }), 1.9, light));
}

// ---- the leg comes out at Lupine's feet ----
const hide = () => group(facet([[-20, -46], [-16, -34], [-9, -22], [4, -8], [18, -9], [22, -18], [8, -25], [-2, -32], [-6, -44]], "#7f6852"), strokes([[[-13, -38], [-10, -30]], [[-6, -30], [-1, -23]], [[3, -23], [7, -16]], [[10, -20], [14, -13]]], 1.8, "#b09a80"));
function lupineOnHerLog(x, y) {
  const lupine = folk("lupine", { hip: [2, -20], chest: [-14, -46], tilt: 6, neck: [3, -4], hem: [10, 24, -10], arms: [[[-4, -34], [6, -24]], [[-26, -34], [-25, -17]]], legs: [[[24, -24], [42, -10]], [[22, -18], [38, -2]]], over: hide() });
  const log = group(facet([[-46, -14], [-40, -20], [0, -18], [34, -21], [54, -14], [52, 0], [20, 2], [-20, 1], [-44, 2]], "#4c4038"), facet([[-46, -14], [-40, -20], [0, -18], [34, -21], [50, -17], [20, -12], [-20, -13]], "#6d5d50"), facet(K.ring(50, -8, 6, 9.6, 9), "#a08b74"), facet(K.ring(50, -8, 3, 5, 7), "#6d5d50"));
  return group(place(log, x, y, { scale: SC * 1.3 }), other(lupine, x + 2, y - 9, { scale: SC * 1.26 }));
}

// ---- the last fight ----
const pistol = (x, y, d) => group(flat([[x, y - 2], [x + 15 * d, y - 3], [x + 15 * d, y], [x + 5 * d, y + 1], [x + 1 * d, y + 7], [x - 3 * d, y + 6]], "#e0b64a"));
const arm = (x, y, turn, flip) => place(opalFringe(group(facet([[-4, 2], [-3, -10], [-2, -19], [-5, -26], [-2, -25], [-1, -29], [1, -25], [3, -29], [4, -24], [7, -25], [4, -18], [5, -9], [5, 2]], "#f6f0e6")), { d: 1.4, least: 4 }), x, y, { scale: 0.86, turn, flip });
function fight() {
  const bax = folk("bax", { chest: [1, -80], tilt: -14, arms: [[[12, -96], [7, -112]], [[-5, -98], [3, -113]]], legs: [[[8, -27], [12, -2]], [[-6, -26], [-11, -2]]] });
  const sword = opalFringe(group(facet([[0, -118], [-2, -150], [13, -196], [18, -150], [12, -118]], "#8fd0f5"), flat(P.blade([4, -116], [13, -182], 6), "#ffffff"), flat([[-5, -119], [13, -116.4], [13, -113], [-5, -115.6]], "#e0b64a")), { d: 0, least: 99 });
  const martha = folk("martha", { hem: [-13, 14, -24], arms: [[[14, -72], [27, -76]], [[-14, -68], [-27, -70]]] }), winker = folk("winker", { hem: [-15, 15, -9], arms: [[[13, -70], [24, -80]], [[-10, -66], [-20, -76]]] });
  const geta = strokes([[[-8, -9], [-8, 0]], [[-2, -9], [-2, 0]], [[4, -9], [4, 0]], [[10, -9], [10, 0]]], 3, "#b98f5c");
  // One of them holds a wolf by a hind leg and swings it like a club.
  const club = [865, 143], turn = -74, foot = [-28, -2], k = SC * 0.95, c = Math.cos(K.rad(turn)), s = Math.sin(K.rad(turn));
  return group(
    place(wolf("gray", { jaws: true }), club[0] - (foot[0] * c - foot[1] * s) * k, club[1] - (foot[0] * s + foot[1] * c) * k, { scale: k, turn }),
    other(riverman({ arms: [[[-46, -84], [-50, -56]], [[42, -126], [30, -152]]], step: 2, seed: 4 }), 846, 238), other(riverman({ arms: [[[-44, -84], [-46, -52]], [[46, -88], [52, -58]]], step: 4, seed: 7, snarl: true }), 924, 226), other(riverman({ arms: [[[-46, -84], [-44, -54]], [[40, -122], [16, -136]]], step: 1, seed: 9 }), 1006, 236),
    set(wolf("black", { low: 4 }), 862, 258), other(folk("lupine", { hem: [-11, 11, -24], arms: [[[14, -74], [28, -84]], [[-14, -72], [-27, -80]]] }), 966, 252, { flip: true }), set(wolf("black", { low: 2 }), 976, 256, { flip: true }), set(wolf("gray", { low: 2 }), 1028, 272, { flip: true }),
    set(group(martha, pistol(29, -77, 1), pistol(-29, -71, -1)), 884, 298), set(group(bax, sword), 921, 302), other(group(geta, winker), 958, 308, { flip: true }), set(group(terrier(), flat(P.blade([27, -22], [48, -27], 4.4), "#f4f6f2")), 992, 316),
    set(wolf("black", { jaws: true, low: 3 }), 1042, 318, { flip: true }));
}
/** A Riverman who has not come out yet: a face among the leaves. */
const watcher = (x, y, scale) => { const all = riverman({ arms: [[[-46, -84], [-50, -56]], [[46, -88], [52, -58]]], seed: 4 }), face = all.structures.filter((s) => s.points.every((p) => p[1] < -99)); return place(opalFringe({ structures: face, lines: [] }, { d: 1.4, least: 20 }), x, y, { scale }); };
/** Bax on the town bank, at the end of his path, with a flashlight in his other hand. */
function thrower(x, y) {
  const bax = folk("bax", { hip: [-1, -48], chest: [5, -77], tilt: -8, arms: [[[17, -86], [30, -98]], [[-8, -64], [6, -56]]], legs: [[[12, -28], [16, -2]], [[-6, -26], [-14, -2]]] });
  return place(slight(group(bax, flat([[6, -58], [17, -61], [17, -53], [6, -55]], "#f2e3b6")), 2.2, 0.32), x, y, { scale: SC * 1.12 });
}
/** What Lupine calls out of the water. */
const called = (x, y) => group(arm(x, y, -14), arm(x + 16, y + 5, 16, true));

/** What Nick has sunk: a head that lies on the water in a little night of its own, eyes shut, seen from the side. */
function drowned(x, y) {
  const hair = "#84492f", deep = "#5a301f";
  return place(group(pool(K.smooth([[-46, 0], [-34, -15], [-4, -22], [32, -19], [62, -9], [70, 3], [52, 13], [10, 17], [-30, 13], [-46, 0]], 4)),
    facet([[4, -10], [13, -13.6], [24, -11], [34, -7], [47, -8], [62, -3], [49, -0.6], [60, 4.6], [42, 4], [30, 9], [12, 9], [2, 3]], hair), facet([[12, -3], [26, -2], [44, -3.6], [34, 1], [42, 4], [30, 9], [12, 9]], deep),
    flat([[-25, 7], [-23, 1.4], [-21.4, -3.6], [-19, -6.4], [-16.6, -6.6], [-15, -5], [-13.6, -7.6], [-12, -6.4], [-10.4, -8.4], [-8, -7.8], [-6.8, -9.4], [-5, -15.6], [-3.4, -15.2], [-0.8, -10.6], [2.6, -11.6], [9, -12], [13, -9], [13, 2], [6, 7]], "#eee2d6"), flat([[-25, 7], [-23, 1.4], [-14, 2], [-2, 0], [8, -3], [13, 0], [13, 2], [6, 7]], "#c3b4ac"),
    facet([[6, -12.4], [13, -13.6], [18, -8], [17, 3], [11, 7.4], [10, -1], [8, -6]], hair), strokes([[[-2.4, -7], [3.4, -6.4]], [[-13, -6.2], [-9.6, -5]]], 1.5, "#4a332c"),
    strokes([[[-38, 7], [-6, 7]], [[-2, 10.4], [30, 11.4]], [[-28, 10.4], [-14, 10.8]]], 1.6, "#8fb8a8")), x, y, { scale: 1.12 });
}

module.exports = { lupineOnHerLog, fight, called, thrower, watcher, drowned, wolf };
