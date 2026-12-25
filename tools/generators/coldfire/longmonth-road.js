// The road between the two darknesses, one light at a time: the cellar, the attic, the boat, the shore, the pass, the
// false night, the shelter, and the woman who walks on air (Crown of Shadows, Ch. 21, 25, 29, 31, 33 and 36).
"use strict";

const G = require("./longmonth-ground");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, flat, l, hollow, TINT } = G;
const { group, times, dice, place } = K;
const { glow, strokes } = P;
const { LAMP, COLD, FIRE } = TINT;
const WOOD = "#3b2a1e", PALE = "#8fa0bd";
// A man who sits on the ground has laid his sword aside.
const { tarrant } = G, unarmed = (state, more) => tarrant(state, { sheath: null, ...more });

// Domina gives a little light to the way north (Ch. 25 and 29).
const moon = () => group(place(group(glow(P.circle(0, 0, 52, 18), "#1c2a47"), glow(P.circle(0, 0, 36, 18), "#2b3d60"), f(P.circle(0, 0, 23, 18), "#d5dbe2"), f([[-8, -10], [2, -14], [6, -4], [-4, 2]], "#b4bdca"), f([[6, 6], [14, 2], [13, 14], [4, 16]], "#b4bdca")), 560, 236, { scale: 1.4 }));

// Low houses of timber and brick, a dome among them for the temple of the god of pleasure, and one attic with a lamp in it.
// The way down to Hell begins at the first two, so they are lit for that tour as well.
const house = (x, w, h, r, t) => flat([[x, 696], [x, 696 - h], [x + w / 2, 696 - h - r], [x + w, 696 - h], [x + w, 696]], t), pane = (x, y) => flat(K.box(x, y, 3.4, 4.6), LAMP.gold);
function lodging() {
  return group(house(442, 21, 16, 9, "#10131c"), f([[464, 696], [464, 672], [470, 660], [482, 654], [494, 660], [500, 672], [500, 696]], "#1a1f2e"), l([[482, 655], [482, 644]], 1.6, "#1a1f2e", [1, 1]), pane(470, 676), pane(479, 676), pane(450, 684));
}
const town = () => group(house(621, 17, 15, 8, "#10131c"), pane(628, 684));
// The book lies on the floor with the lamp beside it (Ch. 25).
function attic() {
  const at = { scale: 0.62, light: "lamp", fine: false }, room = [[502, 648], [556, 584], [610, 648]];
  return group(flat([[494, 696], [494, 648], [486, 648], [556, 566], [626, 648], [618, 648], [618, 696]], WOOD), flat([[498, 648], [556, 580], [614, 648]], "#1b130e"), glow(C.inside(room, P.circle(556, 640, 52, 18)), LAMP.deep), glow(C.inside(room, P.circle(556, 640, 35, 18)), LAMP.gold),
    l([[486, 648], [556, 566], [626, 648]], 3.4, "#1f1712", [1, 1]), l([[494, 649], [618, 649]], 3.4, "#1f1712", [1, 1]), flat(P.joined([K.box(508, 635, 13, 12), K.box(592, 637, 12, 10), K.box(588, 628, 9, 8)]), "#4a3423"), flat(P.joined([K.box(508, 666, 11, 14), K.box(550, 666, 11, 14), K.box(592, 666, 11, 14)]), "#120d0a"),
    C.person(unarmed("scarred"), { ...at, x: 536, y: 648, hip: [-3, -12], chest: [4, -44], feet: [[20, -4], [15, -4]], hands: [[25, -13], [20, -12]], head: 18, from: [1, 0.4] }), C.person("damien-vryce", { ...at, state: "bearded", empty: true, x: 581, y: 648, flip: true, hip: [-6, -24], chest: [6, -50], feet: [[13, -4], [-9, -4]], hands: [[17, -28], [11, -24]], head: 18, from: [-1, 0.4] }),
    f([[546, 647], [554, 643], [562, 647], [570, 641.5], [562, 642], [554, 639], [546, 642]], "#efe0b8"), f(P.flame(573, 647, 3.6, 10), LAMP.white));
}
// Racks to the ceiling, casks, a couch, and a man with a scar who says that he should have been left where he was (Ch. 21).
const CELLAR = [[466, 806], [462, 760], [474, 722], [520, 712], [570, 716], [600, 734], [606, 772], [600, 806]];
function cellar() {
  const at = { scale: 0.76, light: "lamp", fine: false };
  const rack = times(4, (r) => times(5, (c) => P.circle(580 - c * 7.6 + (r % 2) * 3, 742 + r * 9, 2.7, 7))).flat();
  return group(hollow(CELLAR, { back: "#17110d", lip: "#2e271f", seed: 16, by: 4, wide: 4, pools: [[522, 768, 50, LAMP.deep, 3]] }), flat(P.joined(rack), "#4a3524"), f([[466, 806], [474, 800], [598, 800], [600, 806]], "#0c0a08"),
    f([[472, 801], [470, 768], [477, 764], [482, 782], [522, 783], [526, 801]], "#5a2230"), l([[480, 784], [524, 784]], 3, "#7a3040", [1, 1]),
    C.person(tarrant("robed"), { ...at, pose: "sit", x: 492, y: 802, head: 14, from: [0.8, -0.8], hands: [[16, -30], [9, -28]] }), C.person("damien-vryce", { ...at, state: "bearded", empty: true, x: 552, y: 802, flip: true, hands: [[27, -60], [-6, -46]], hold: { far: "cup" }, from: [-0.6, -1] }),
    f(P.circle(523, 735, 3.4, 8), LAMP.white), l([[523, 714], [523, 732]], 1.2, "#4a3524", [1, 1]));
}
// Two riders on the good dark road, and a ferry behind them (Ch. 29). The road runs before the house, wide enough to ride on.
const RIDER = [[-13, 0], [-12, -9], [-15, -5], [-16, -12], [-10, -16], [-3, -15], [-4, -25], [-2, -28], [-3, -32], [0, -34], [2, -31], [1, -28], [3, -24], [3, -16], [8, -17], [13, -25], [18, -21], [16, -19], [12, -18], [10, -10], [15, -5], [13, -4], [8, -8], [4, -9], [-6, -9], [-9, -5], [-11, 0]];
const riders = () => group(f([[482, 702], [496, 693], [560, 690.5], [610, 693], [634, 703], [606, 706], [560, 708], [500, 706.5]], "#7d7868"), l([[482, 703], [500, 707], [560, 708.6], [606, 706.6], [634, 703.6]], 1.6, "#c9bfa4", [0.6, 0.6]),
  [578, 530].map((x) => flat([[x - 17, 702], [x, 699.6], [x + 17, 701.4], [x + 2, 704.6]], "#45433f")), place(flat(RIDER, "#c3cfe4"), 578, 702, { scale: 1.08 }), place(flat(RIDER, "#9fadc8"), 530, 702, { scale: 1.04 }));

// Two masts with a steam pipe between them. The cold sword gives the wind, and the sails stand white in the moonlight (Ch. 29).
function boat() {
  const sail = (x, y, w, h) => f([[x, y], [x + w * 0.7, y + h * 0.2], [x + w, y + h * 0.62], [x + w * 0.8, y + h], [x, y + h * 0.92]], "#dfe6ee");
  return place(group(l([[652, 706], [652, 640]], 2.2, "#4a3a2e", [1, 1]), l([[678, 706], [678, 648]], 2, "#4a3a2e", [1, 1]), sail(653, 642, 19, 46), sail(679, 650, 17, 40), flat(K.box(663, 684, 5, 20), "#2c2f3a"), flat([[632, 700], [640, 703], [690, 703], [700, 697], [692, 716], [642, 717]], "#4b3526"), l([[633, 701], [699, 698]], 1.8, "#8a6a4a", [1, 1]),
    flat([[684, 703], [684, 694], [688, 688], [693, 690], [690, 694], [691, 703]], "#241a14"), glow(P.circle(642, 686, 12, 12), COLD.deep), flat([[638, 703], [638, 692], [640, 688], [643, 688], [645, 692], [645, 703]], "#24386e"), l([[645, 694], [649, 676]], 2.4, COLD.light, [1, 0.3]), strokes([[[630, 719], [660, 721]], [[668, 720], [704, 719]]], 1.6, "#9fb4d0")), -80, -82, { scale: 1.12 });
}
// Through the surf with the horses, onto land as bare as the moon (Ch. 31).
const LED = [[-14, 0], [-13, -9], [-15, -14], [-8, -17], [2, -16], [7, -22], [13, -20], [12, -17], [8, -15], [7, -8], [8, 0], [5.6, 0], [3.4, -8], [-8, -9], [-10, 0]], MAN = [[-3, 0], [-2, -10], [-4, -18], [-1, -22], [-1.6, -25.4], [1, -27], [3, -25], [2, -22], [4, -18], [8, -13], [3, -13], [3, -9], [6, 0], [3, 0], [0.6, -7], [0, 0]];
const landing = () => group(place(flat(LED, "#6c7c99"), 700, 702, { scale: 0.74, turn: -14 }), place(flat(MAN, PALE), 716, 697, { scale: 0.86 }));

// The horses go down in convulsions between the peaks, and the cold blade ends it (Ch. 33).
// Each lies on its side with the neck along the snow and the legs towards us, and both still have their saddles on (p. 339).
const HORSE = {
  body: [[-37, -2], [-38, -11], [-33, -18], [-23, -20.5], [-11, -17.5], [0, -17], [9, -19.5], [17, -18], [25, -14], [33, -9], [35, -2], [31, 2], [24, 0], [18, 1], [12, 4], [2, 5], [-10, 3], [-20, 5], [-31, 4]],
  head: [[31, -9.6], [37, -8.6], [44, -5], [51, -1], [54, 2], [52.5, 5], [47, 5], [42, 4], [38, 6.4], [32.4, 6], [29.6, 0]], ear: [[32.6, -8.6], [32, -15], [37, -8.4]],
  mane: [[13, -19], [24, -15.4], [33, -10.4], [34.4, -5], [30.4, -7], [29, -1.6], [25, -8], [22.4, -3], [18.4, -10.4]], tail: [[-36, -9], [-44, -6], [-50, 0], [-54, 7], [-47, 6], [-40, 2], [-35.6, -3]],
  far: [[[4, 1], [10, 10], [20, 12.4], [27, 12]], [[-31, 1], [-26, 11], [-14, 13.6], [-7, 13]]], near: [[[11, 0], [21, 7], [31, 5.6], [38, 7.6]], [[-25, 0], [-17, 8], [-5, 6.6], [3, 8.4]]],
  light: [[-36, -12], [-32, -17.6], [-23, -19.8], [-11, -17], [-10, -13], [-22, -14.6], [-31, -11]],
};
// near is the one that lies before us, and only it is drawn down to the bridle.
function horse(x, y, s, flip, t, hair, near) {
  const legs = (list, tint) => list.map((p) => group(flat(P.limb(p, [8, 5.4, 4.2, 3.4]), tint), flat([[-1.6, -1.8], [2, -1.4], [4, 2], [-1.4, 2.2]].map(([a, b]) => [p[3][0] + a, p[3][1] + b]), "#15131a")));
  return place(group(f(HORSE.tail, hair), legs(HORSE.far, G.mix(t, "#000000", 0.42)), P.soft(HORSE.body, t), flat(HORSE.light, G.mix(t, COLD.light, 0.4)), legs(HORSE.near, G.mix(t, "#000000", 0.16)),
    flat([[-10, -17.6], [9, -19], [12, -6], [-8, -4]], "#8c93a8"), near && l([[1, -8], [2, 0], [0, 4.6]], 2, "#241712", [1, 1]), f([[-8, -16], [-10, -22], [-7, -23.4], [-2, -19.6], [4, -20], [8, -24.6], [11, -23], [10, -16], [9, -8], [1, -6.4], [-5, -10]], "#9a5527"), near && group(l([[-9, -22.6], [-3, -19], [4, -19.6], [9.4, -23.8]], 1.6, "#d99a5a", [1, 1]), l([[6, -8], [6, 0], [3.4, 3.6], [8.4, 3.8], [6, 0]], 1.3, "#c3cad4", [1, 1])),
    flat(HORSE.ear, G.mix(t, "#000000", 0.2)), P.soft(HORSE.head, G.mix(t, COLD.light, 0.1)), flat(HORSE.mane, hair), strokes([[[40, -2.6], [43, -1.4]], ...(near ? [[[36, -8], [38.4, 6]], [[46, -3.8], [46.4, 5]], [[37, -1], [46, 0.6]]] : [])], 1.3, "#1c1210")), x, y, { scale: s, flip });
}
function pass() {
  return group(glow(P.ellipse(808, 396, 62, 74, 18), "#13224a"), glow(P.ellipse(814, 402, 42, 52, 18), COLD.deep), flat([[736, 256], [745, 304], [737, 336], [730, 318], [718, 350], [712, 334], [704, 352], [714, 322]], PALE), flat([[878, 236], [896, 286], [909, 334], [894, 316], [888, 346], [878, 318], [866, 350], [876, 310]], PALE), f([[738, 444], [806, 451], [876, 445], [870, 466], [842, 476], [796, 480], [754, 474], [742, 460]], "#9fb3d0"), horse(838, 452, 0.72, false, "#2f2b38", "#0d0c10"),
    C.person(tarrant("cloaked"), { x: 806, y: 453, scale: 0.9, light: "cold", from: [1, 0], hands: [[13, -50], [20, -56]], head: 24, hold: { near: ["cold", 158, 44] } }), horse(794, 463, 0.92, true, "#7a5238", "#1a1210", true));
}

// Calesta has hung stars before the sunrise. When Karril calls out, they go out like a lamp (Ch. 33).
function night() {
  const rnd = dice(9), torn = [[872, 660], [880, 600], [874, 560], [888, 520], [886, 474], [902, 446], [910, 404], [922, 452], [936, 470], [930, 520], [948, 548], [942, 596], [958, 660]], light = (r, t) => glow(C.inside(torn, P.ellipse(912, 622, r, r * 1.5, 20)), t);
  const stars = times(13, () => [rnd(882, 962), rnd(352, 440), rnd(0.9, 1.8)]);
  return group(flat(torn.map(([x, y]) => [914 + (x - 914) * 1.2, 640 + (y - 640) * 1.05]), "#26325a"), flat(torn, "#5d5f7d"), light(92, "#8c7d86"), light(64, "#c19a80"), light(40, "#eac795"), f(P.circle(912, 620, 15, 18), "#fffaf0"),
    f([[910, 404], [922, 452], [936, 470], [930, 520], [946, 500], [954, 462], [940, 440]], "#1a2850"), f([[886, 474], [902, 446], [910, 404], [892, 420], [872, 470], [874, 520], [886, 512]], "#1a2850"), flat(P.joined(stars.map(([x, y, r]) => P.diamond(x, y, r, r * 1.4))), "#e8eefa"));
}
// The constellation of Arago over the top of the ridge, brighter than all the rest. It never stands so high before the
// sun is nearly up, and that is the flaw in Calesta's night (Ch. 33 and 36).
const ARAGO = [[768, 206, 2.6], [784, 178, 3.2], [806, 188, 2.4], [823, 158, 3.6], [848, 170, 2.6], [842, 203, 3]];
const arago = () => group(l(ARAGO.map(([x, y]) => [x, y]), 1.2, "#8fa6d6", [1, 1]), flat(P.joined(ARAGO.map(([x, y, r]) => P.star(x, y, r * 1.75, r * 0.62, 4))), "#f4f8ff"));
// Karril has driven them down off the slope, and the Hunter goes in under the rock (Ch. 33).
function cave() {
  const at = { fine: false, light: "day" };
  return group(hollow([[752, 668], [746, 618], [768, 574], [814, 562], [854, 580], [868, 620], [864, 668]], { back: "#101219", lip: "#2c313e", seed: 12, by: 4, wide: 4, pools: [[862, 636, 58, "#4d5262", 3]] }), f([[752, 668], [764, 662], [862, 660], [866, 670]], "#08090d"),
    C.person(tarrant("cloaked"), { ...at, x: 780, y: 664, scale: 0.72, flip: true, pose: "walk", from: [1, 0], head: 20 }), C.person("damien-vryce", { ...at, state: "bearded", x: 826, y: 664, scale: 0.7, flip: true, pose: "walk", from: [1, 0] }), C.person("karril", { ...at, state: "robe", x: 872, y: 541, scale: 0.6, from: [1, 0.4], hands: [[24, -98], [15, -52]], head: -16 }));
}
// The way goes down to it from the cave on the ridge. Here he will not take blood, and here Damien swallows one cold drop (Ch. 36).
function shelter() {
  const at = { scale: 0.98, light: "lamp", from: [0.2, 0.7] }, down = [[828, 667], [824, 704], [832, 752], [824, 802]];
  return group(l(down, 4.2, "#3a3f4c", [1, 1]), l(down, 2, "#c9bfa4", [1, 1]), hollow([[706, 926], [698, 866], [720, 818], [776, 796], [840, 804], [878, 846], [884, 926]], { back: "#15100d", lip: "#2e271f", seed: 26, by: 5, wide: 5, pools: [[790, 896, 76, LAMP.deep, 4]] }), f([[706, 926], [724, 916], [868, 915], [884, 926]], "#0a0808"),
    C.person(unarmed("scarred", { burn: "#cf7a68", scar: { core: "#ffffff", w: 2 } }), { ...at, x: 746, y: 919, hip: [0, -9], chest: [-3, -40], feet: [[28, -4], [20, -4]], hands: [[31, -47], [12, -22]], head: 2 }), C.person("damien-vryce", { ...at, state: "bearded", empty: true, x: 838, y: 919, flip: true, pose: "crouch", hands: [[30, -45], [14, -26]], from: [-0.2, 0.7] }),
    f(P.diamond(790, 869, 2.4, 3.8), "#050507"), flat([[784, 919], [785.5, 900], [797.5, 900], [799, 919]], LAMP.deep), f([[787.6, 916], [788.8, 903], [794.2, 903], [795.4, 916]], LAMP.white));
}

// She stands in the middle of nothing and holds out her hand (Ch. 36). Whether it is she, nobody can say, so her lines
// are not closed and mist comes through her.
const HER = [974, 757], BIG = 1.28;
function almea() {
  const wisp = (p, w, t) => { const s = K.smooth(p, 9), n = s.length - 1; return flat(P.limb(s, s.map((_, i) => 0.4 + w * Math.sin(Math.PI * Math.min(1, 0.14 + (i / n) * 0.86)))), t); };
  const her = C.person("almea-tarrant", { state: "shadow", x: HER[0], y: HER[1], scale: BIG, flip: true, light: "none", feet: [[5, -4], [-5, -4]], hands: [[33, -66], [-6, -46]], open: [1, 0], head: 6 });
  return group(glow(P.ellipse(972, 700, 41, 80, 18), "#2f3445"), glow(P.ellipse(973, 700, 27, 64, 18), "#565d74"), her, place(group(wisp([[944, 726], [938, 744], [948, 758], [940, 780]], 7, "#c3c8d0"), wisp([[956, 728], [962, 746], [954, 764], [960, 796]], 6, "#9aa3b2"), wisp([[950, 730], [950, 748], [956, 762], [948, 776]], 5, "#eef0f2"), wisp([[966, 734], [974, 748], [968, 762]], 4, "#7c869c")), HER[0] - BIG * 953, HER[1] - BIG * 742, { scale: BIG }));
}
// The living man goes first, because she has no cause to hate him.
function follow() {
  const at = { state: "veiled", light: "moon", from: [1, -0.2], scale: 1.06 };
  return group(glow(P.ellipse(886, 706, 50, 64, 18), "#232838"), C.person(tarrant("veiled"), { ...at, state: undefined, x: 872, y: 762, hands: [[14, -52], [4, -48]], head: 4 }), C.person("damien-vryce", { ...at, x: 902, y: 762, hip: [1, -51], chest: [3, -80], feet: [[17, -5], [-9, -4]], hands: [[28, -66], [-9, -48]], open: [1, 0] }));
}

module.exports = { moon, lodging, town, attic, cellar, riders, boat, landing, pass, night, arago, cave, shelter, almea, follow };
