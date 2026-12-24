// What stands at the end of a thread in The Ship's Company, and the church where three of them end.
// Every sign is about 24 units high and hangs from the point at which its thread stops.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { group, place, shade, times } = K;
const { facet, soft, shadow, pen, strokes, joined } = P;

const BONE = "#f6ead0", INK = "#1b1512", GOLD = "#eebf57", STEEL = "#d9e0de";

const SIGNS = {
  // A head thrown back, and somebody else's hand round the throat.
  throat: () => [
    soft([[-19, 33], [-17, 26], [-9, 22], [-8, 10], [2, 12], [2.4, 22], [8, 25.6], [10, 33]], "#dcbc98"), facet([[-19, 33], [-17, 26], [-10, 22.6], [-3, 27], [3.4, 22.6], [8, 25.6], [10, 33]], "#5f7c86", false),
    soft([[-13, 9], [-14.6, 2], [-11, -5], [-3, -8], [3.4, -6.6], [6, -3], [10.4, -3.6], [9, 1], [9.4, 3], [6, 3.6], [8.6, 7], [6.6, 10.4], [1, 12.6], [-7, 14]], "#efd6b4"), facet([[-11.4, 13], [-15.6, 7], [-15.4, -1], [-10, -7.4], [-2, -9.6], [2.6, -8], [-3, -4.4], [-5, 2], [-8, 5]], "#4a3226", false),
    strokes([[[1.6, -2.6], [4.4, -1]]], 1.5, INK), facet([[4.4, 3.6], [9, 3.4], [8, 7], [5, 6.4]], INK, false),
    soft([[8, 13.4], [27, 9], [28, 20], [9, 22.6]], "#8c3a30"), soft([[11, 13], [3, 11.6], [-1, 13], [-9.6, 12.4], [-11.4, 14.4], [-10.6, 21], [-8, 23.4], [3, 23.4], [11, 22.4]], "#c2703f"), strokes([[[-11, 16.2], [-1, 16]], [[-11, 18.6], [-0.6, 18.6]], [[-10.4, 21], [-0.4, 21]]], 1.1, "#5e2f1f"),
  ],
  // A wave that closes over.
  wave: () => [soft([[-17, 20], [-12, 9], [-2, 2], [8, 4], [12, 11], [8, 15], [5, 11], [1, 11], [1, 17], [8, 21], [17, 20], [14, 25], [-14, 25]], "#cfe5de"), pen([[-13, 20], [-7, 11], [1, 6.6], [8, 8]], 1.8, { tint: "#2f6674" }), pen([[-6, 21], [-3, 15]], 1.6, { tint: "#2f6674" })],
  // A cutlass, point down.
  blade: () => [soft([[-2.6, 7], [2.8, 7], [4.4, 17], [2, 27], [-1.6, 34], [-1, 24], [-1.4, 16]], STEEL), facet([[0.4, 8], [2.8, 8], [4.2, 17], [2, 26], [1.4, 16]], shade(STEEL, 0.7)), soft([[-8, 5], [-4, 7.4], [4, 7.4], [8, 5], [7, 3], [-7, 3]], GOLD), facet([[-1.8, -3], [1.8, -3], [1.8, 4], [-1.8, 4]], "#6b3f2a", false)],
  // A handspike, with its iron tip down.
  spike: () => [facet([[-4.6, -3], [-1, -4], [4.6, 23], [0.6, 24]], "#c08a52", false), facet([[-4.6, -3], [-3.2, -3.4], [1.8, 23.6], [0.6, 24]], "#7e5630", false), facet([[0.2, 21], [5, 19.8], [6.4, 27], [6, 35], [2.4, 28]], "#aab4b8", false), facet([[0.2, 21], [5, 19.8], [5.4, 22], [0.6, 23.2]], "#3a3230", false)],
  // A broken timber with the ring that held.
  wreck: () => [facet([[-17, 13], [-11, 8], [-13, 5], [12, 1], [10, 5], [17, 8], [14, 12], [-12, 19]], "#a06c42", false), facet([[-17, 13], [-11, 13.4], [14, 9], [17, 8], [14, 12], [-12, 19]], "#6b4429", false), pen([[-1, 5], [-5, 0], [-1, -5], [4, -3], [4, 2], [0, 5]], 2.4, { tint: "#d9e0de", press: [1, 1] }), strokes([[[-20, 21], [-6, 23]], [[2, 21], [18, 18]]], 2, "#cfe5de")],
  // An eye that does not open.
  eye: () => [soft([[-15, 8], [-8, 3], [0, 1.4], [8, 3], [15, 8], [8, 14], [0, 16], [-8, 14]], BONE), pen([[-15, 8], [-8, 12.6], [0, 14.2], [8, 12.6], [15, 8]], 2.6, { tint: INK, press: [0.4, 0.4] }), strokes([[[-10, 12], [-13, 17.4]], [[-3.6, 14], [-5, 20]], [[3.6, 14], [5, 20]], [[10, 12], [13, 17.4]]], 1.8, BONE)],
  // A ship's gun as it goes off.
  gun: () => [
    facet(joined([[-14, 5.6, 6, 5], [-19, 2, 4.6, 4], [-20, 8.4, 4, 3.4]].map(([x, y, a, b]) => P.ellipse(x, y, a, b, 9))), "#d5e6da", false), facet(P.star(-9.6, 5.6, 6.6, 2.8, 7, -10), "#f2a93b", false),
    soft([[17, 14], [15, 10.6], [8, 11], [7, 8], [-4, 8], [-6, 17], [16, 18]], "#a5663a"), soft([[16.6, 5.4], [14, 3.4], [4, 3], [-6, 2.6], [-8, 1.6], [-8.4, 8.6], [-6, 8], [4, 9.6], [14, 10], [16.6, 8.4], [19, 7]], "#aab4b8"),
    facet(joined([[12, 18.4], [-1, 18.4]].map(([x, y]) => P.circle(x, y, 4, 10))), "#5b3521"), facet(joined([[12, 18.4], [-1, 18.4]].map(([x, y]) => P.circle(x, y, 1.3, 6))), "#e0b078", false),
  ],
  // A church door, open and lit.
  door: () => [facet([[-9, 25], [-9, 8], ...K.arc(0, 8, 9, 9, 180, 360, 10), [9, 25]], "#d8c49a", false), facet([[-5.6, 25], [-5.6, 9], ...K.arc(0, 9, 5.6, 6, 180, 360, 8), [5.6, 25]], "#ffd98a", false)],
};
// The light in the door, in which the threads are lost from sight.
const threshold = (x, y) => facet([[x + 11, y - 2], [x + 11, y - 38], ...K.arc(x + 20, y - 38, 9, 10, 180, 360, 10), [x + 29, y - 2], [x + 20, y - 1]], "#fff3cf");
const link = (x, y, a, open) => place(group(pen(open ? [[-3, -3.6], [-6, 0], [-3, 3.8], [3, 3.8], [6.4, 0.4]] : [[-3, -3.6], [-6, 0], [-3, 3.6], [3, 3.6], [6, 0], [3, -3.6], [-3, -3.6]], 2.4, { tint: "#c9d2d0", press: [1, 1] })), x, y, { turn: a });
// A chain struck off, lying where its owner stood in it.
const chain = (x, y) => [link(x - 13, y, 14), link(x - 4, y + 1.4, -10, true), link(x + 9, y + 1, 24), link(x + 18, y + 2, -8)];
const sign = (kind, x, y, scale = 1) => place(group(SIGNS[kind]()), x, y, { scale });

// A thread that frays and is lost: hairs that part, and then less and less of it.
function frayed(x, y, tint, w, turn = 0) {
  return place(group(
    strokes([[[-w * 0.3, -2], [-4.4, 7]], [[0, -2], [0.6, 9.4]], [[w * 0.3, -2], [4.8, 6.6]]], Math.max(1.8, w * 0.6), tint),
    facet(joined([[0.4, 13, 1.6], [-0.6, 17.6, 1.2], [0.6, 21.4, 0.8]].map(([a, b, r]) => P.circle(a, b, r * (w > 3.4 ? 1.15 : 1), 7))), tint, false),
  ), x, y, { turn });
}

// The new church by the market. The masons are still at work on its bell tower.
function church(x, y) {
  const at = ([a, b]) => [x + a, y + b], wall = "#e6d6b0", roof = "#a4583e", wood = "#b98a58";
  return [
    // Square courses, two piers begun, and the wooden form on which the bell arch will be turned.
    facet([[-62, 0], [-62, -106], [-51, -106], [-51, -88], [-35, -88], [-35, -98], [-24, -98], [-24, 0]].map(at), wall, false), facet([[-36, 0], [-36, -88], [-35, -88], [-35, -98], [-24, -98], [-24, 0]].map(at), shade(wall, 0.76), false),
    strokes(times(9, (i) => [[-62, -8 - i * 10], [-24, -8 - i * 10]].map(at)), 1, shade(wall, 0.66)),
    facet([[-51, -88], [-51, -92], ...K.arc(-43, -92, 8, 9, 180, 360, 8), [-35, -88]].map(at), wood, false), facet([[-47.6, -88], [-47.6, -91], ...K.arc(-43, -91, 4.6, 5.4, 180, 360, 6), [-38.4, -88]].map(at), "#2a211c", false),
    facet(joined([K.opening(x - 48, y - 58, 9, 17), K.opening(x - 48, y - 22, 9, 14)]), "#4b3a34", false),
    // Poles, planked floors and a ladder.
    [-69, -17].map((a) => pen([[a, 0], [a, -118]].map(at), 2.4, { tint: wood, press: [1, 0.9], curved: false })), facet(joined([-34, -70].map((b) => K.box(x - 74, y + b, 62, 3))), "#d0a26a", false), [[[-69, -34], [-55, -70]], [[-64, -34], [-50, -70]]].map((l) => pen(l.map(at), 1.6, { tint: "#8f6a42", press: [1, 1], curved: false })), strokes(times(6, (i) => [[-67.6 + i * 2.3, -38 - i * 5.8], [-62.4 + i * 2.3, -38 - i * 5.8]].map(at)), 1.4, "#8f6a42"),
    // The hoist, with a cut stone on its way up.
    pen([[-17, -96], [-40, -134]].map(at), 3, { tint: wood, press: [1, 0.8], curved: false }), pen([[-40, -133], [-43, -117]].map(at), 1.3, { tint: "#d9c8a4", press: [1, 1], curved: false }), facet([[-49, -117], [-37, -117], [-37, -109], [-49, -109]].map(at), "#fff3d6"),
    facet([[x - 24, y], [x - 24, y - 74], [x + 20, y - 108], [x + 64, y - 74], [x + 64, y]], wall, false), shadow([[x + 44, y], [x + 44, y - 90], [x + 64, y - 74], [x + 64, y]], false),
    facet([[x - 32, y - 70], [x + 20, y - 112], [x + 72, y - 70], [x + 66, y - 66], [x + 20, y - 101], [x - 26, y - 66]], roof, false),
    pen([[x + 20, y - 110], [x + 20, y - 134]], 3, { tint: INK, press: [1, 1] }), pen([[x + 12, y - 126], [x + 28, y - 126]], 3, { tint: INK, press: [1, 1] }),
    facet(P.circle(x + 20, y - 78, 6.6, 12), "#ffd98a"), pen([[x + 20, y - 84], [x + 20, y - 72]], 1.2, { tint: INK, press: [1, 1] }), pen([[x + 14, y - 78], [x + 26, y - 78]], 1.2, { tint: INK, press: [1, 1] }),
    
    facet([[x + 1, y], [x + 1, y - 40], ...K.arc(x + 20, y - 40, 19, 20, 180, 360, 12), [x + 39, y]], shade(wall, 0.72), false), facet([[x + 6, y], [x + 6, y - 40], ...K.arc(x + 20, y - 40, 14, 15, 180, 360, 12), [x + 34, y]], "#ffd98a", false), facet([[x + 12, y], [x + 12, y - 38], ...K.arc(x + 20, y - 38, 8, 9, 180, 360, 10), [x + 28, y]], "#fff3cf", false),
  ];
}

module.exports = { sign, chain, frayed, church, threshold };
