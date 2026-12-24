// The foot of the hill: Black Sun Rising. Each scene was drawn from its page.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { ROCK, f, flat, l, hollow, TINT, mix, onto } = require("./bond-hill");
const { group, times, dice, place } = K;
const { glow, strokes, lerp } = P;
const { COLD, LAMP, FIRE } = TINT;

// Two people in one frame. ways are the options both share.
const both = (at) => (who, options) => C.layers(who, { shared: true, ...at, ...options });

// Black Sun Rising, Ch. 30, pp. 336 to 340. Moonlight, white water between high walls. Tarrant has laid
// down his sword. One hand is on Damien's wrist and the other in the harness on his shoulders.
const pit = () => group(flat([[92, 446], [118, 446], [130, 540], [130, 764], [92, 764]], ROCK.black), flat([[126, 540], [290, 540], [290, 764], [126, 764]], "#111b31"));
function gorge() {
  const rnd = dice(9);
  return group(f([[110, 462], [150, 498], [166, 548], [176, 600], [180, 680], [108, 690]], "#18233c"), f([[272, 476], [240, 506], [222, 552], [212, 606], [208, 680], [272, 690]], "#1b2843"),
    f([[191, 498], [199, 496], [206, 530], [214, 566], [236, 606], [262, 640], [262, 690], [112, 690], [112, 644], [150, 612], [174, 566], [184, 530]], "#6f8fb4"), f([[193, 508], [197, 508], [206, 570], [222, 612], [240, 650], [220, 690], [146, 690], [140, 650], [168, 614], [184, 570]], "#b7cce2"),
    strokes(times(20, (i) => { const t = i / 20, y = 530 + t * 120, w = 6 + t * 56, x = 194 + rnd(-w, w); return [[x, y], [x + (x - 194) * 0.16 + rnd(-2, 2), y + 10 + t * 12]]; }), 2, "#f2f7fb"));
}
function river() {
  const at = { x: 190, y: 706, scale: 1.3, light: "moon", from: [-0.9, -0.7] }, one = both(at), rnd = dice(4);
  const T = one("gerald-tarrant", { state: "clipped", face: -1, hip: [23, -50], chest: [29, -81], feet: [[4, -4], [44, -4]], hands: [[-9, -66], [-20, -50]], elbows: [-1, -1], head: 12, bare: true, sway: [4, -2] });
  const D = one("damien-vryce", { state: "wool", face: 1, hip: [-43, -26], chest: [-29, -53], feet: [[-62, -4], [-52, 2]], hands: [[-3, -70], [-54, -34]], elbows: [1, -1], head: -20, empty: true });
  const wave = (y, amp, tint, seed, low) => { const r = dice(seed), up = times(13, (i) => [106 + i * 13.6, y + Math.sin(i * 1.3 + seed) * amp + r(-2, 2)]); return f([...up, ...low], tint); };
  const bed = [[268, 706], [262, 726], [234, 738], [206, 744], [170, 740], [138, 744], [114, 730], [104, 706]];
  return group(
    T.far, D.far, D.body, T.body, T.near, D.near,
    wave(668, 5, "#2f527a", 2, bed), wave(694, 4, "#1c3554", 3, bed), wave(716, 3, "#13233a", 5, bed.slice(1, 7)),
    f([[110, 678], [116, 664], [124, 668], [130, 655], [138, 664], [147, 659], [152, 668], [163, 664], [170, 676], [158, 683], [148, 679], [138, 686], [126, 681]], "#eef5fb"), f([[200, 677], [208, 665], [215, 670], [222, 658], [230, 667], [240, 661], [246, 672], [258, 675], [248, 684], [236, 680], [226, 687], [212, 683]], "#dbe8f3"),
    strokes(times(22, () => { const x = rnd(114, 236), y = rnd(684, 712); return [[x, y], [x + rnd(8, 24), y + rnd(-2, 2)]]; }), 1.6, "#a9c4de"), f([[100, 716], [122, 702], [142, 712], [150, 728], [168, 746], [100, 748]], ROCK.black), f([[214, 746], [230, 726], [250, 710], [272, 714], [276, 748]], ROCK.black),
  );
}
// Far upstream on the ledge, Ciani with the moon on her bleached hair, lanky Senzei, and the horses.
function ledge() {
  const at = { scale: 0.42, light: "moon", from: [-0.9, -0.6], fine: false };
  return group(f([[242, 520], [276, 512], [280, 530], [246, 528]], ROCK.cut), C.person("ciani-faraday", { ...at, state: "road", x: 252, y: 519, flip: true }), C.person("senzei-reese", { ...at, x: 266, y: 516, flip: true }));
}
// The Hunter with the moon behind him, and no face to see (Ch. 46, p. 577).
const shade = () => C.person("gerald-tarrant", { state: "shade", x: 70, y: 437, scale: 0.94, light: "moon", from: [-1, -0.4], flip: false });

// Black Sun Rising, Ch. 41, pp. 507 to 517. A long crack in the floor burns to the roof. Ciani, white with cold to the
// shoulder, breaks the bands with his sword. Hesseth holds a dark bridge of fae over the fire. Damien has him by the wrist.
function fire() {
  const at = { x: 350, y: 692, scale: 1.16, light: "fire", from: [1, -0.4] }, one = both(at);
  const D = one("damien-vryce", { state: "wool", face: 1, hip: [-28, -45], chest: [-39, -73], feet: [[4, -4], [-46, -4]], hands: [[-2, -42], [-5, -45]], head: 6, turn: [-12, 0], empty: true });
  const T = one("gerald-tarrant", { state: "burnt", face: 1, hip: [44, -14], chest: [19, -29], feet: [[86, -8], [90, -5]], hands: [[36, -5], [-3, -44]], elbows: [1, 1], knees: [1, 1], head: -112 });
  const ciani = C.person("ciani-faraday", { state: "road", x: 474, y: 686, scale: 1.04, flip: true, light: "fire", from: [-1, -0.3], hip: [0, -50], chest: [5, -79], feet: [[13, -4], [-10, -4]], hands: [[22, -57], [20, -54]], hold: { near: ["cold", 118, 44] }, head: 10 });
  const hesseth = C.person("hesseth", { x: 322, y: 590, scale: 0.84, light: "fire", from: [1, 0.4], hip: [-4, -30], chest: [4, -56], feet: [[12, -4], [-8, -4]], hands: [[34, -60], [31, -50]], open: [1, 1] });
  return group(
    hollow([[284, 520], [330, 484], [392, 468], [452, 476], [488, 512], [496, 600], [492, 696], [280, 697], [276, 600]], { back: "#2b1310", lip: "#53271f", seed: 12, pools: [[430, 610, 170, FIRE.deep, 5]] }),
    [[404, 694, 64, 172, 5, FIRE.deep], [454, 696, 70, 196, -6, FIRE.deep], [428, 696, 66, 222, 2, FIRE.hot], [412, 692, 34, 120, 4, FIRE.light], [450, 692, 34, 138, -4, FIRE.light], [430, 692, 26, 96, 2, FIRE.white]].map(([x, y, w, h, b, t]) => f(P.flame(x, y, w, h, b), t)),
    f([[277, 594], [300, 589], [346, 588], [356, 596], [332, 606], [300, 628], [278, 640]], "#3a1c16"), l([[279, 593], [302, 589], [350, 589]], 2.6, "#c2603a", [1, 0.4]), f([[352, 541], [364, 538], [378, 548], [392, 551], [404, 566], [420, 569], [430, 583], [448, 586], [462, 598], [478, 602], [486, 616], [478, 632], [462, 634], [448, 645], [432, 638], [416, 634], [404, 620], [388, 612], [380, 596], [366, 586], [362, 568], [352, 558]], "#1b1120"), f([[360, 550], [376, 560], [398, 582], [424, 598], [452, 606], [468, 616], [446, 626], [420, 616], [394, 600], [374, 580]], "#35213f"), hesseth,
    l([[384, 672], [486, 672]], 3, "#ff9a4a", [1, 1]), l([[376, 691], [490, 691]], 3.4, "#e0562a", [1, 1]), strokes(times(7, (i) => [[392 + i * 14, 672], [398 + i * 14, 691]]), 2.4, "#ff7a34"),
    ciani, T.far, D.far, D.body, T.body, T.near, D.near, strokes([[[424, 662], [430, 654]], [[438, 656], [446, 652]], [[416, 652], [418, 643]]], 3, "#cfeefb"),
  );
}

// Black Sun Rising, Ch. 43, pp. 522 to 526. By a lantern Damien lowers his cut arm to Tarrant's mouth.
function blood() {
  const at = { x: 604, y: 692, scale: 1.02, light: "lamp", from: [1, -0.4] }, one = both(at);
  const D = one("damien-vryce", { state: "wool", face: 1, hip: [-34, -18], chest: [-26, -48], feet: [[-54, -5], [-50, -5]], hands: [[-2, -16], [7, -39]], elbows: [-1, -1], head: 30, turn: [150, 150], bare: true });
  const T = one("gerald-tarrant", { state: "burnt", face: 1, hip: [50, -7], chest: [21, -15], feet: [[96, -5], [94, -4]], hands: [[36, -6], [42, -3]], head: -96 });
  return group(hollow([[516, 646], [548, 612], [604, 596], [664, 602], [704, 632], [712, 697], [512, 698]], { back: "#241c19", lip: "#40332b", seed: 5, by: 5, pools: [[690, 676, 82, LAMP.gold, 4]] }), T.far, T.body, T.near, D.far, D.body, D.near, l([[598, 652], [604, 645]], 3.4, "#e8dcc6", [1, 1]), l([[611, 658], [612, 668]], 2, "#c22a22"), place(C.THINGS.lantern(), 694, 672));
}

// Black Sun Rising, Ch. 45. Pages 560 to 562: a cold hand in his shirt, and Damien comes up out of the fallen earth.
const DEN = [[490, 566], [494, 512], [520, 474], [566, 456], [610, 462], [660, 456], [716, 470], [746, 512], [750, 567]];
const tunnel = () => hollow(DEN, { back: "#1f1c22", lip: "#3a3330", seed: 9, pools: [[724, 556, 58, LAMP.gold, 3]] });
function earth() {
  const at = { x: 672, y: 565, scale: 1.02, light: "lamp", from: [1, -0.5] }, one = both(at);
  const T = one("gerald-tarrant", { state: "silk", face: -1, hip: [24, -36], chest: [13, -64], feet: [[-6, -4], [42, -4]], hands: [[-20, -38], [-10, -48]], head: 14, light: "cold", from: [-1, -0.6], bare: true, sway: [6, 0] });
  const D = one("damien-vryce", { state: "wool", face: 1, hip: [-40, -6], chest: [-32, -37], feet: [null, null], hands: [[0, -54], [-58, -10]], elbows: [1, -1], head: -20, bare: true });
  return group(l([[634, 462], [612, 520], [600, 566]], 7, "#4a3424", [1, 1]), l([[606, 474], [644, 492], [690, 474]], 6, "#3a2a1e", [1, 1]), T.far, D.far, onto(D.body, 566), T.body, T.near, D.near, f([[580, 567], [592, 550], [608, 544], [622, 548], [640, 544], [654, 552], [668, 558], [676, 567]], "#3f332b"), f([[584, 567], [606, 554], [636, 556], [668, 567]], "#5a493d"), strokes([[[588, 540], [592, 545]], [[654, 536], [658, 541]], [[600, 530], [602, 536]]], 2.4, "#5a493d"), f(P.flame(724, 562, 5, 11, 1), LAMP.white), f([[718, 566], [720, 561], [728, 561], [730, 566]], "#6b4a2c"));
}
// Pages 569 to 573: he thrusts the sword into the roof, and the morning comes down on him.
function sun() {
  const T = C.person("gerald-tarrant", { state: "silk", x: 545, y: 566, scale: 0.98, light: "dawn", from: [0.2, -1], hip: [0, -52], chest: [-1, -83], feet: [[9, -4], [-9, -4]], hands: [[6, -113], [4, -110]], elbows: [1, -1], head: -26, hold: { near: ["cold", 3, 42] }, sway: [-5, 0] });
  // Dark Ones, from whom the light takes everything: bent things with long arms before their eyes.
  const dark = [[504, 566, 1], [516, 566, 0.74]].map(([x, y, k]) => place(group(f([[-9, 0], [-8, -16], [-10, -28], [-5, -37], [2, -39], [7, -34], [7, -26], [4, -18], [6, 0], [2, 0], [0, -13], [-4, 0]], "#07080b"), f(P.ellipse(6, -40, 5, 6, 10), "#07080b"), l([[2, -33], [11, -36], [12, -47], [9, -53]], 3.4, "#07080b", [1, 0.3]), l([[0, -30], [9, -26], [14, -34], [13, -42]], 3, "#0d0f14", [1, 0.3])), x, y, { scale: k }));
  return { light: group(glow([[526, 388], [560, 390], [590, 566], [508, 566]], "#fff4d6"), f([[532, 386], [554, 388], [568, 566], [524, 566]], "#fdf1cf"), f([[537, 388], [549, 388], [556, 566], [536, 566]], "#ffffff")), folk: group(dark, strokes([[[509, 525], [512.6, 526]], [[519.6, 536], [522.4, 536.6]]], 1.8, "#ffe9b8"), T) };
}
// Outside, Damien and Hesseth drag Ciani up from the crater to the trees.
function climb() {
  const L = { light: "dawn", from: [1, 0.3], scale: 0.58 };
  return group([[398, 405, 44], [412, 402, 58], [384, 408, 36]].map(([x, y, h]) => f([[x - 9, y], [x - 3, y - h * 0.45], [x - 6, y - h * 0.45], [x, y - h], [x + 6, y - h * 0.45], [x + 3, y - h * 0.45], [x + 9, y]], "#0b0e16")),
    C.person("hesseth", { ...L, x: 484, y: 385, flip: true, hip: [0, -44], chest: [9, -69], feet: [[14, -4], [-12, -4]], hands: [[6, -36], [2, -34]], head: 18 }),
    C.person("ciani-faraday", { ...L, state: "road", x: 492, y: 386, face: 1, hip: [8, -9], chest: [-20, -19], feet: [[56, -1], [54, 3]], hands: [[-46, -40], [-2, -6]], elbows: [1, 1], head: -104 }), C.person("damien-vryce", { ...L, state: "winter", x: 452, y: 390, hip: [-4, -46], chest: [-13, -73], feet: [[14, -4], [-22, -4]], hands: [[23, -46], [20, -44]], head: 8 }));
}

// Briand lies on the road over the plain, a house with one lit window. That is where it began.
const inn = () => group(f([[12, 441], [12, 426], [22, 416], [33, 426], [33, 441]], "#0b0e16"), flat([[19, 437], [19, 429], [26, 429], [26, 437]], LAMP.gold));

module.exports = { pit, inn, gorge, river, ledge, shade, fire, blood, tunnel, earth, sun, climb };
