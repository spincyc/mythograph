// The little scenes of the three tours on "Four Miles of Moor". They lie under the ground of the sheet, so nobody sees them at
// rest; the reader draws a chosen tour once more on top, and then its people stand on the moor in the weather of their own day.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const B = require("./moors-built");
const { small, pony, pointer, sheep, lamb } = require("./cast-small");
const { group, times, dice, belongs, box } = K;
const { f, l, mix } = L;

const { NIGHT, YARD } = B, ROCKS = "The way to the golden rocks";
// A piece of ground with a ragged edge, and a paler or darker one inside it.
const plot = (x, y, w, h, tint, inner, seed = 1) => { const rnd = dice(seed), ring = (k) => times(16, (i) => { const a = ((i + 0.5) / 16) * 2 * Math.PI, q = k * (i % 2 ? rnd(1, 1.08) : rnd(0.9, 0.98)), full = (v) => Math.sign(v) * Math.abs(v) ** 0.72; return [x + full(Math.cos(a)) * w * q, y + full(Math.sin(a)) * h * 0.92 * q]; }); return group(f(ring(1), tint, true), inner && f(ring(0.72), inner, true)); };
const rain = (x, y, w, h, n, tint, seed = 2, slant = -5, long = 9) => { const rnd = dice(seed); return P.strokes(times(n, () => { const u = x + rnd(0, w), v = y + rnd(0, h); return [[u, v], [u + slant, v + long]]; }), 1.1, tint); };
const flakes = (x, y, w, h, n, seed = 3) => { const rnd = dice(seed); return f(P.joined(times(n, () => P.circle(x + rnd(0, w), y + rnd(0, h), rnd(0.7, 1.4), 5))), "#eef4f6"); };
const heath = (x, y, w, n, tint, seed = 4, h = 5) => { const rnd = dice(seed); return P.strokes(times(n, () => { const u = x + rnd(-w, w), v = y + rnd(-3, 4); return [[u, v], [u + rnd(-1, 2), v - rnd(h * 0.6, h)]]; }), 1.5, tint); };
const spade = (x, y, h, turn) => K.place(group(l([[0, 0], [0, -30]], 2.4, "#8d6a45"), l([[-3.6, -30], [3.6, -30]], 2.2, "#8d6a45"), f([[-4, -1], [4, -1], [3.6, 8], [0, 11], [-3.6, 8]], "#aab4ba")), x, y, { scale: h / 34, turn });

// The scenes are drawn small and then set on the moor half as large again: the point (a, b) of the scene comes to (x, y).
const set = (part, [a, b], [x, y], s = 1.5) => K.place(part, x - a * s, y - b * s, { scale: s });

// ---- the crossings ----
// "from the top of the Heights to the park, without stopping": she has lost her shoes in the bog (Ch. 6, ¶7).
const race = () => set(group(plot(232, 612, 88, 25, "#1d1d26", "#2a2731", 3), f([[176, 616], [206, 610], [232, 614], [214, 621], [186, 622]], "#6d8392", true), f([[262, 624], [286, 620], [306, 624], [284, 629]], "#6d8392", true), f([[169, 612], [174, 609], [178, 611], [177, 614], [171, 615]], "#8a5a34"), small("catherine-earnshaw", { state: "child", pose: "run", x: 222, y: 620, high: 25, bare: true }), small("heathcliff", { state: "boy", pose: "run", x: 268, y: 624, high: 26 }), rain(150, 556, 180, 66, 34, "#9db2c0")), [232, 612], [186, 610], 1.4);
// In thin slippers and a light silk frock, straight across the marsh (Ch. 17, ¶3, 6, 67).
const flight = () => set(group(plot(438, 578, 78, 25, "#262630", "#2f2d38", 5), [[390, 586, 28, 4], [466, 592, 36, 5], [430, 566, 30, 3.4], [498, 574, 16, 3]].map(([x, y, w, h]) => f([[x - w, y], [x - w * 0.4, y - h], [x + w * 0.5, y - h * 0.8], [x + w, y + h * 0.2], [x + w * 0.2, y + h], [x - w * 0.6, y + h * 0.8]], "#cfdce2", true)), f([[414, 590], [440, 584], [466, 588], [446, 594]], "#7790a0", true), small("isabella-linton", { state: "flight", pose: "run", x: 438, y: 587, high: 28 }), P.strokes([[[418, 588], [412, 581]], [[424, 589], [421, 580]], [[456, 588], [460, 581]], [[463, 589], [470, 584]]], 1.6, "#d9e6ec"), flakes(360, 530, 156, 60, 20, 6)), [438, 578], [420, 576], 1.42);
// The whole hill-back is one white ocean, with a dirty dot of stone here and there (Ch. 3, ¶65).
const snowed = () => set(group(plot(640, 583, 72, 27, "#b7c8d2", "#dfe9ed", 7), [[572, 580], [596, 594], [682, 586], [706, 594]].map(([x, y]) => f([[x - 2.4, y], [x - 1.6, y - 4], [x + 1.6, y - 4.6], [x + 2.6, y]], "#6f6a66")), small("lockwood", { pose: "trudge", x: 654, y: 594, high: 29 }), small("heathcliff", { pose: "point", x: 616, y: 588, high: 31 }), f([[600, 592], [604, 583], [618, 581], [632, 585], [644, 587], [658, 586], [676, 591], [668, 601], [630, 602]], "#dfe9ed", true), f([[606, 597], [640, 594], [672, 597], [640, 603]], "#c3d2da", true)), [640, 583], [612, 602], 1.4);
// He lingers round them under that benign sky, and watches the moths (Ch. 34, ¶85).
const lingering = () => group(small("lockwood", { pose: "bowed", x: 886, y: 612, high: 43 }), f(P.joined([[908, 562], [928, 556], [950, 560], [968, 552], [986, 566]].map(([x, y], i) => [[x, y], [x - 3.4, y - 3 + (i % 2)], [x - 3, y + 1.4], [x, y + 0.8], [x + 3, y + 1.4], [x + 3.4, y - 3]])), "#fbf6df"));

// ---- the corner ----
// The mourners are her husband, tenants and servants (Ch. 16, ¶20).
const bearing = () => set(group(plot(850, 612, 64, 17, "#7d8b76", "#97a28a", 9), f([[790, 614], [850, 609], [912, 616], [912, 621], [850, 615], [790, 620]], "#c3b9a3", true), small("kenneth", { pose: "walk", x: 806, y: 619, high: 26, hat: null, change: { hair: "chestnut", style: "short", wear: { coat: { tint: "#4d4238" } } } }), small("edgar-linton", { pose: "bowed", x: 826, y: 619, high: 28, change: { wear: { coat: { tint: "#23262c", vest: "#3a3f47" } } } }), [852, 882].map((x, i) => small("joseph", { pose: "bear", x, y: 619, high: 27, hat: null, change: { hair: i ? "chestnut" : "grey", style: "short", wear: { coat: { tint: i ? "#3b3a40" : "#4a4238" } } } })), f([[838, 590], [844, 587], [890, 587], [897, 589.6], [890, 594.6], [844, 594.6]], "#4a3020"), f([[840, 589.4], [845, 587], [890, 587], [895, 589]], "#7a5638")), [850, 612], [948, 649], 1.45);
// In the evening it snows. He is alone there with a spade from the tool-house (Ch. 29, ¶18).
const delving = () => set(group(plot(950, 552, 56, 23, "#17212b", "#1e2a35", 11), plot(950, 566, 54, 10, "#b9cad4", "#dfe9ed", 12), f([[950, 567], [962, 562], [984, 563], [990, 568], [976, 572], [958, 572]], "#0d0b0e", true), f([[908, 569], [916, 560], [926, 557], [936, 562], [942, 569]], "#4b372a", true), f([[912, 565], [918, 560], [926, 557], [934, 561], [924, 562]], "#dfe9ed"), small("heathcliff", { state: "snow", pose: "dig", x: 948, y: 568, high: 30 }), spade(957, 556, 17, -52), flakes(904, 532, 92, 34, 18, 13)), [950, 552], [928, 545], 1.45);
// The sexton is there for Edgar's grave beside Catherine's in the kirkyard; the other man has asked him for more (Ch. 29, ¶14).
const opening = () => set(group(plot(1076, 612, 56, 17, "#6f7657", "#838a66", 14), f([[1062, 612], [1070, 606], [1096, 606], [1106, 611], [1096, 617], [1072, 617]], "#120e10", true), f([[1066, 610], [1072, 606], [1096, 606], [1102, 609], [1084, 608.4]], "#5a4230"), f([[1108, 616], [1114, 604], [1123, 600], [1131, 606], [1136, 616]], "#5b4331", true), f([[1112, 610], [1116, 603], [1123, 600], [1129, 604], [1120, 606]], "#7b5d44"), small("heathcliff", { pose: "bowed", x: 1038, y: 616, high: 31 }), small("joseph", { pose: "stand", x: 1106, y: 620, high: 27, flip: true, change: { hat: "round", hatTint: { mid: "#3b3029", dark: "#251d18" }, wear: { coat: { tint: "#6a5a45", vest: "#8a7452" } } } }), spade(1097, 610, 21, 6)), [1076, 612], [966, 616], 1.32);

// ---- the way to the rocks ----
// Thirteen, on Minny, with Charlie and Phoenix; the farm lad opens the mysteries of the Fairy Cave (Ch. 18, ¶14, 17, 55).
const cave = () => set(group(plot(884, 350, 76, 14, "#6d705d", "#858769", 15), small("hareton-earnshaw", { state: "farm", pose: "point", x: 862, y: 353, high: 27, flip: true }), pony(904, 355, 26, { flip: true, rider: small("cathy-linton", { state: "child", pose: "ride", high: 86, y: -32, veil: true }) }), pointer(936, 357, 12, { flip: true }), pointer(956, 354, 12, { flip: true, spot: "#2b2522" })), [884, 350], [908, 382], 1.5);
// Sixteen, and out for the nests of the moor-game. She finds none, only the two men whose land it is (Ch. 21, ¶10–20).
const nests = () => set(group(plot(276, 404, 84, 21, "#6b6a4b", "#83815a", 16), heath(276, 412, 80, 26, "#a59a5e", 17), small("nelly-dean", { pose: "walk", x: 204, y: 410, high: 26 }), small("cathy-linton", { state: "rose", pose: "run", x: 264, y: 412, high: 26, hat: null }), small("heathcliff", { pose: "stand", x: 336, y: 410, high: 31, flip: true }), small("hareton-earnshaw", { state: "farm", pose: "stand", x: 354, y: 407, high: 29, flip: true }), f(P.joined([[276, 372], [306, 364]].map(([x, y]) => [[x, y], [x - 7, y - 4], [x - 2.4, y + 0.4], [x - 1, y + 2.4], [x + 4, y + 1.4], [x + 6, y - 0.6], [x + 2, y - 0.4], [x + 3, y - 6]])), "#33281f")), [276, 404], [198, 425], 1.5);
// They find him lying in the heath, a quarter of a mile from his own door (Ch. 26, ¶5).
const lying = () => group(plot(690, 438, 122, 34, "#6d4e63", "#84607a", 18), pony(752, 442, 38, { graze: true }), pony(784, 452, 36, { tint: "grey", graze: true, flip: true }), small("nelly-dean", { pose: "stand", x: 706, y: 448, high: 40, flip: true }), heath(622, 452, 40, 16, "#5d4256", 23, 8), K.place(small("linton-heathcliff", { state: "cousin", pose: "stand", high: 42 }), 640, 454, { turn: -87 }), small("cathy-linton", { state: "rose", pose: "kneel", x: 662, y: 458, high: 40, flip: true, hat: null }), heath(640, 464, 60, 26, "#b089a6", 19, 8));
// "There's Heathcliff and a woman yonder, under t' nab" (Ch. 34, ¶72). Nelly sees nothing, so there is hardly anything to see.
const ghosts = () => { const pale = (part, k) => ({ ...part, structures: part.structures.map((s) => ({ ...s, tint: mix("#120f15", mix(s.tint, "#b9c7d2", 0.7), k) })) }), shade = (pts, t) => f(K.smooth([...pts, pts[0]], 6), t, true); return group(L.nab(true), shade([[330, 484], [400, 470], [470, 462], [540, 462], [590, 482], [616, 502], [560, 520], [480, 522], [396, 510]], "#1b161e"), shade([[440, 494], [486, 474], [536, 470], [576, 486], [590, 502], [548, 514], [486, 514]], "#110e14"), pale(small("heathcliff", { pose: "stand", x: 520, y: 509, high: 43 }), 0.45), pale(small("catherine-earnshaw", { pose: "stand", x: 543, y: 510, high: 39, change: { hat: null } }), 0.52)); };
const passing = () => group(ghosts(), plot(420, 560, 108, 31, "#4a5148", "#5b6354", 21), small("nelly-dean", { pose: "stand", x: 344, y: 572, high: 41 }), small("hareton-earnshaw", { state: "child", pose: "weep", x: 384, y: 574, high: 31, change: { hair: "straw" } }), sheep(424, 572, 22, { graze: false }), lamb(460, 575, 15), lamb(484, 570, 15), heath(420, 582, 90, 24, "#7f8567", 22, 7));

// Three things happen on one small piece of ground in the kirkyard, so each comes and goes with its own stop.
const at = (event) => `tour-kirkyard/${event}`;
// Lockwood by the stones ends two of the tours. The stones are the real ones, in moors-built.js.
const scenes = () => group(belongs(NIGHT, race(), flight(), snowed()), belongs(at("ev-48"), bearing()), belongs(at("ev-46"), delving()), belongs(at("ev-32"), opening()), belongs(["tour-crossings/ev-38", at("ev-38")], lingering()), belongs(ROCKS, cave(), nests(), lying(), passing()));
module.exports = { NIGHT, YARD, ROCKS, scenes };
