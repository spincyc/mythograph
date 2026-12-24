// Black Sun Rising, in the keep: two men are led in, one of them makes a bargain, and the host shows them his moon.
// Pages: Black Sun Rising, Ch. 25 and Epilogue.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./forest-wood");
const B = require("./forest-beasts");
const { X, low } = require("./forest-keep");
const { f, flat, l, many, group, glow } = W;

// The albino goes before them. Damien, whose arm is hurt, holds up the friend who carries the torch.
function led() {
  const y = 626;
  return group(B.beast({ x: 528, y: 652, s: 0.4, pose: "sit" }),
    C.person("amoril", { x: 684, y, scale: 0.72, pose: "walk", light: "lamp", from: [-1, -0.4], hands: [[24, -62], [-10, -44]], open: [1, 1] }),
    C.person("senzei-reese", { x: 606, y, scale: 0.66, pose: "walk", light: "lamp", from: [1, -0.7], chest: [9, -76], head: 26, hands: [[24, -80], [14, -56]] }), torch(623, 566),
    C.person("damien-vryce", { state: "leather", x: 634, y, scale: 0.7, pose: "walk", light: "lamp", from: [-0.6, -0.9], hands: [[-16, -66], [-22, -60]], head: -4 }));
}
const torch = (x, y) => group(l([[x, y + 13], [x, y]], 2.4, "#6b4a30", [1, 1]), f(P.flame(x, y, 8, 18, 1), "#f2902c"), f(P.flame(x, y, 4, 10, 0.6), "#ffe2a0"));
// Senzei lies on the floor. Damien stands between him and the man with the golden flames about his neck.
function bargain() {
  const y = 512;
  return group(C.person("senzei-reese", { x: 612, y, scale: 0.7, pose: "ground", light: "lamp", from: [1, -0.6], hip: [4, -8], chest: [-18, -20], head: -46, hands: [[-2, -8], [-30, -4]], feet: [[42, -4], [36, -4]] }),
    C.person("damien-vryce", { state: "leather", x: 652, y, scale: 0.78, light: "lamp", from: [1, -0.5], hands: [[15, -50], [-9, -44]], fine: true }), C.person("gerald-tarrant", { state: "host", x: 694, y, scale: 0.84, flip: true, light: "lamp", from: [1, -0.5], fine: true, hands: [[20, -64], [-5, -50]], open: [1, 0] }));
}
function heals() {
  return group(f([[775, 492], [784, 487], [806, 490], [808, 498], [774, 499]], "#8a2f38"), f(P.circle(779, 489, 4.4, 8), "#e9ddd0"), f([[774, 490], [776, 484], [782, 484], [783, 487], [778, 487]], "#1d1a20"),
    C.person("gerald-tarrant", { x: 817, y: 512, scale: 0.6, flip: true, light: "fire", from: [1, -0.2], hands: [[20, -56], [6, -48]], open: [1, 1], head: 12, fine: false }), glow(P.circle(803, 478, 9, 10), W.COLD.blue), f(P.flame(803, 481, 6, 12, 0), W.COLD.light));
}
// Before the dark of the moon: the priest at the eyepiece, and his host in blue with the gold band about his hair.
function roof() {
  const y = 104, who = (id, x, scale, own) => C.person({ ...C.LOOKS[id], back: null, ...(id === "gerald-tarrant" && { sheath: null }) }, { x, y, scale, fine: false, light: "moon", ...own });
  return group(who("damien-vryce", X - 29, 0.4, { head: -14, from: [0.4, -1], hands: [[10, -62], [16, -66]] }), glow(P.circle(X + 29, 80, 19, 14), "#7fa6cf"), who("gerald-tarrant", X + 29, 0.47, { flip: true, from: [1, -0.6], hands: [[22, -92], [-4, -44]] }));
}
// He has lain here as if dead for nearly a long month, to heal, and the dark fae lies over him like a second robe. Now he is waked.
function sleeper() {
  return low(C.person("amoril", { x: 656, y: 762, scale: 0.72, light: { tint: "#b7a5f0", much: 0.5 }, from: [0.6, -0.9], chest: [13, -76], head: 30, hands: [[24, -54], [14, -50]] }), glow(P.circle(670, 700, 11, 10), "#d9ccff"),
    flat([[642, 742], [716, 742], [718, 734], [640, 734]], "#2a2636"), l([[641, 734], [717, 734]], 2, "#b0302c", [1, 1]),
    C.person({ ...C.LOOKS["gerald-tarrant"], sheath: null, disk: false, lids: true, style: "fallen" }, { x: 676, y: 733, scale: 0.68, pose: "lie", light: { tint: "#a58bea", much: 0.5 }, from: [0, -1], flip: true, fine: true }),
    f([[654, 731], [690, 730], [696, 734], [692, 752], [684, 746], [678, 756], [668, 748], [660, 754], [654, 744]], "#26376f"), f([[676, 733], [690, 732], [688, 748], [683, 743]], "#3f55a0"),
    [[640, 724, 660, 712, 690, 720, 722, 708], [644, 742, 664, 752, 694, 744, 720, 754]].map(([a, b, c, d, e, g, h, i]) => glow(P.limb(K.smooth([[a, b], [c, d], [e, g], [h, i]], 7), [3, 10, 14, 13, 11, 8, 6, 3]), "#7a4fd8")));
}

module.exports = { led, bargain, heals, roof, sleeper };
