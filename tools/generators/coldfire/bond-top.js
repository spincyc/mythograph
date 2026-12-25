// The top of the hill and what lies under all of it: Crown of Shadows. Each scene was drawn from its page.
// Hell is the last place with any blue in it. After the mountain there is none.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { ROCK, f, flat, l, hollow, TINT } = require("./bond-hill");
const { group, times, dice, place } = K;
const { strokes } = P;
const { LAMP, GOLD } = TINT;
const both = (at) => (who, options) => C.layers(who, { shared: true, ...at, ...options });

// Crown of Shadows, Ch. 19, pp. 207 to 217. Karril goes ahead in a woman's shape with a candle and will not touch him. Damien has
// him over the left shoulder. Behind them hang the living ropes that held him.
const PIT = [[172, 866], [198, 806], [248, 764], [318, 740], [410, 724], [520, 716], [640, 722], [740, 722], [830, 734], [910, 764], [950, 816], [962, 884], [956, 950], [164, 950]];
function hell() {
  const at = { x: 430, y: 940, scale: 2.12, light: "lamp", from: [-1, -0.5] }, one = both(at), rnd = dice(17);
  const D = one("damien-vryce", { state: "bearded", face: -1, hip: [6, -45], chest: [-8, -70], feet: [[-22, -4], [25, -7]], hands: [[2, -46], [-23, -54]], open: [null, 0], elbows: [-1, -1], head: 10, turn: [0, 26], bare: true, belt: null });
  const T = one("gerald-tarrant", { state: "ragged", face: 1, hip: [6, -84], chest: [29, -70], feet: [[-22, -36], [-31, -42]], turn: [58, 70], hands: [[23, -38], [45, -42]], elbows: [1, 1], knees: [-1, -1], head: 176, light: "cold", from: [0.5, -1], style: "hung" });
  // The boots hang below the arm that lies across his shins, and the candle ahead lights the back of each.
  const size = at.scale * C.LOOKS["gerald-tarrant"].s, put = ([x, y]) => [at.x + x * size, at.y + y * size], boots = T.at.legs.map(([knee, ankle], i) => {
    const a = put(ankle), k = put(knee), d = Math.hypot(a[0] - k[0], a[1] - k[1]), u = [(a[0] - k[0]) / d, (a[1] - k[1]) / d], on = (t, s) => [a[0] + u[0] * t - u[1] * s, a[1] + u[1] * t + u[0] * s];
    return f([on(-30, 7.2), on(-29, 3), on(-12, 1.6), on(0, 2.4), on(1, 4.8), on(-12, 5.8)], i ? "#6f5a48" : "#4a3d38");
  });
  const karril = C.person("karril", { state: "woman", x: 252, y: 934, scale: 1.6, flip: true, light: "lamp", from: [-1, -0.3], pose: "walk", hands: [[25, -66], [-9, -45]], hold: { far: "candle" } });
  // What held him: ropes that live and have heads. They have let go, and look after him.
  const rope = (p, w, a) => { const line = K.smooth(p, 7), n = line.length, thick = (k) => line.map((_, i) => k * w * (1 - 0.5 * (i / n))); return group(flat(P.limb(line, thick(1)), "#080b08"), flat(P.limb(line.map(([x, y]) => [x - w * 0.16, y]), thick(0.34)), "#6f8c4a"), flat(P.limb(line.map(([x, y]) => [x - w * 0.24, y]), thick(0.12)), "#c9dd96"),
    place(group(f([[4, -5.4], [-4, -6.6], [-13, -3.4], [-19, 0.4], [-13, 3.6], [-4, 6.4], [4, 5]], "#080b08"), f([[-3, -4.4], [-11, -2.6], [-16, 0], [-8, -0.6]], "#6f8c4a"), f(P.diamond(-7, -2.2, 1.9, 1.2), "#e6f3b0")), ...p.at(-1), { scale: w / 12, turn: a })); };
  const ropes = [[[[584, 728], [596, 762], [578, 796], [552, 814], [556, 836], [540, 846]], 13, 8], [[[644, 734], [632, 776], [654, 816], [640, 852], [606, 872], [590, 870]], 16, 12], [[[706, 734], [720, 778], [694, 816], [708, 852], [694, 876], [668, 886]], 15, 4], [[[768, 738], [752, 784], [776, 818], [762, 852], [742, 860]], 13, 10], [[[822, 746], [808, 786], [822, 816], [812, 846], [792, 856]], 11, 0]];
  const heaps = times(9, (i) => { const x = 520 + i * 48 + rnd(-6, 6), h = rnd(8, 17); return f([[x - 26, 950], [x - 18, 946 - h * 0.6], [x - 6, 946 - h], [x + 4, 944 - h * 0.7], [x + 14, 946 - h * 0.9], [x + 26, 950]], i % 2 ? "#1b2219" : "#232c20"); });
  return group(
    hollow(PIT, { back: "#10140f", lip: "#2f382a", seed: 23, by: 9, wide: 7, pools: [[640, 794, 142, "#6f8a48", 4], [214, 836, 122, LAMP.gold, 4]] }), ropes.map(([p, w, a]) => rope(p, w, a)), ropes.map(([[[x, y]], w]) => f([[x - w * 1.5, y - 9], [x - w * 0.5, y - 13], [x + w * 0.8, y - 12], [x + w * 1.6, y - 7], [x + w * 0.8, y + 4], [x - w * 0.2, y + 7], [x - w, y + 3]], "#2f382a")), heaps,
    f([[164, 952], [182, 938], [290, 931], [390, 938], [510, 932], [640, 942], [952, 937], [956, 952]], "#0c100d"),
    karril, D.far, T.far, D.body, T.body, boots, T.near, D.near,
  );
}

// Crown of Shadows, Ch. 38, pp. 416 to 423. Among the rocks above the mist, by a red evening, Damien holds him by the shoulder while the heart is mended.
function heart() {
  const at = { x: 1020, y: 218, scale: 1.02, light: "red", from: [-1, -0.5] }, one = both(at);
  const T = one("gerald-tarrant", { state: "mortal", face: -1, hip: [-4, -8], chest: [22, -25], feet: [[-48, 0], [-50, 2]], hands: [[6, -4], [18, 4]], head: -58 });
  const D = one("damien-vryce", { state: "bearded", face: 1, hip: [-12, -24], chest: [-3, -54], feet: [[-32, -4], [-30, -4]], hands: [[14, -28], [16, -29]], elbows: [-1, -1], head: 26, bare: true, turn: [150, 150] });
  return group(f([[972, 226], [980, 214], [1010, 216], [1046, 206], [1056, 212], [1050, 232], [990, 234]], "#241c20"), D.far, D.body, T.far, T.body, T.near, D.near);
}

// Crown of Shadows, Ch. 40, pp. 446 to 455. The worked door has shut. He climbs the stair alone, and nobody sees what is behind it.
function door() {
  const steps = [[1064, 590], [1064, 574], [1086, 574], [1086, 556], [1108, 556], [1108, 538], [1130, 538], [1130, 520], [1152, 520], [1152, 502], [1174, 502], [1174, 484], [1196, 484]];
  return group(hollow([[1000, 480], [1050, 462], [1110, 428], [1164, 396], [1204, 400], [1208, 486], [1130, 560], [1070, 596], [1000, 596]], { back: "#1f1815", lip: "#3a2d25", seed: 6, pools: [[1192, 430, 150, LAMP.gold, 5]] }),
    flat([...steps, [1204, 484], [1196, 520], [1140, 562], [1080, 598], [1000, 600], [1000, 590]], "#191519"), strokes(times(6, (i) => [[1064 + i * 22, 574 - i * 18], [1085 + i * 22, 574 - i * 18]]), 2.6, "#d9a25c"), strokes(times(6, (i) => [[1064 + i * 22, 590 - i * 18], [1064 + i * 22, 574 - i * 18]]), 1.6, "#6b4a32"),
    f([[1010, 590], [1010, 512], [1020, 498], [1034, 494], [1048, 500], [1056, 514], [1056, 590]], "#5a4030"), flat([[1015, 590], [1015, 516], [1024, 504], [1034, 500], [1045, 505], [1051, 517], [1051, 590]], "#33241b"), l([[1033, 502], [1033, 588]], 1.2, "#15100d", [1, 1]),
    strokes([[[1021, 528], [1045, 552]], [[1045, 528], [1021, 552]]], 1.6, GOLD.dark), l([...P.circle(1033, 540, 9, 12), [1042, 540]], 1.6, GOLD.dark, [1, 1]),
    C.person("damien-vryce", { state: "bearded", x: 1118, y: 540, scale: 0.8, light: "lamp", from: [1, -0.6], hip: [0, -50], chest: [8, -77], feet: [[13, -24], [-9, -6]], hands: [[12, -88], [-2, -46]], elbows: [1, -1], head: 30, turn: [0, 18], bare: true }));
}

// Crown of Shadows, Ch. 45, pp. 488 to 496. A narrow deck along the mountain, the Forest burning below. The youth walks away. The book gives him
// no name, and so he has an outline and nothing in it.
function ridge() {
  return group(l([[1152, 251], [1310, 251]], 5.4, "#6a4430", [1, 1]), [1168, 1204, 1240, 1276, 1302].map((x) => l([[x, 253], [x + 1, 282]], 3.4, "#4a2f21", [1, 0.5])),
    C.youth({ x: 1268, y: 248, scale: 1.12, fill: "#94503f", tint: "#ffeccb", w: 1.5, hip: [0, -52], chest: [2, -82], feet: [[13, -4], [-11, -6]], hands: [[13, -50], [6, -48]], turn: [-6, 20], head: -4 }),
    C.person("damien-vryce", { state: "bearded", x: 1190, y: 248, scale: 1.12, light: "red", from: [1, -0.2], hands: [[19, -36], [-8, -44]], head: -4, bare: true }),
    [1160, 1196, 1232, 1268, 1304].map((x) => l([[x, 250], [x, 210]], 2.6, "#5a3a28", [1, 1])), l([[1154, 210], [1312, 210]], 3.2, "#8a5a3c", [1, 1]));
}

// What it costs the priest. Crown of Shadows, Ch. 26: he kneels before the altar that the Prophet never wanted. Ch. 22: the Patriarch
// lets him go from his duties, and he bows, for once from the heart.
function price() {
  const R = [[1010, 938], [1012, 836], [1040, 782], [1096, 748], [1166, 734], [1244, 736], [1312, 750], [1360, 786], [1380, 846], [1380, 938]], lancet = (x, y, w, h, t) => f([[x - w, y], [x - w, y - h * 0.62], [x - w * 0.62, y - h * 0.86], [x, y - h], [x + w * 0.62, y - h * 0.86], [x + w, y - h * 0.62], [x + w, y]], t);
  return group(hollow(R, { back: "#171210", lip: "#2f2621", seed: 31, by: 4, pools: [[1050, 860, 84, LAMP.gold, 4], [1352, 862, 84, LAMP.deep, 4]] }),
    [[1130, 928, 22, 132], [1196, 928, 24, 160], [1264, 928, 22, 138]].map(([x, y, w, h]) => group(lancet(x, y, w, h, "#0e0b0a"), l([[x - w, y - 4], [x - w, y - h * 0.62], [x, y - h], [x + w, y - h * 0.62], [x + w, y - 4]], 1.8, "#41332a", [1, 1]))), lancet(1352, 930, 19, 134, "#d9a050"), lancet(1352, 930, 13, 122, "#ffe0a0"),
    f([[1010, 940], [1012, 928], [1382, 928], [1382, 940]], "#231b17"), flat([[1030, 930], [1032, 892], [1072, 892], [1074, 930]], "#8a7a66"), flat([[1026, 894], [1028, 887], [1076, 887], [1078, 894]], "#e6d8ba"), [1037, 1052, 1067].map((x) => place(C.THINGS.candle(), x, 885, { scale: 0.72 })),
    C.person("damien-vryce", { state: "bearded", x: 1112, y: 930, scale: 0.78, flip: true, pose: "beg", light: "lamp", head: 30, bare: true, hands: [[13, -58], [14, -60]] }),
    C.person("damien-vryce", { state: "bearded", x: 1240, y: 930, scale: 0.78, light: "lamp", from: [1, -0.3], hip: [-2, -50], chest: [15, -73], feet: [[6, -4], [-8, -4]], hands: [[11, -42], [4, -40]], head: 44, bare: true }),
    C.person("patriarch-jaxom", { state: "silk", x: 1316, y: 930, scale: 0.84, flip: true, light: "lamp", from: [1, -0.5], hands: [[31, -74], [4, -58]] }));
}

module.exports = { hell, heart, door, ridge, price };
