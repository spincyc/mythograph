// Shaitan (Crown of Shadows, Ch. 36 and 38): the false guide, the demons who come to watch, the rim, the cloud of
// changing pictures that is their mother, and after it a man in the sun.
"use strict";

const G = require("./longmonth-ground");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, flat, l, hollow, TINT } = G;
const { group, times, dice, place } = K;
const { glow, strokes, polar, lerp } = P;
const { FIRE, COLD } = TINT;

// ---- their mother ----
// All colours are here and nowhere else on the sheet. She is pictures that turn into one another: a planet, a flower, a
// stone, a face that becomes another face, stars, a ship. She has no body, and nothing here may look like one.
const HUE = { rose: "#d8407f", red: "#e2503a", orange: "#f08a2c", gold: "#f7c83e", lime: "#9ccb45", green: "#2fa56f", teal: "#1f9fa8", sky: "#45b5e8", blue: "#2f63c8", violet: "#6a45b8", plum: "#a33fa6", white: "#fff6e2" };
const EYE = [1228, 170];
function mother() {
  const [cx, cy] = EYE, rnd = dice(27), hues = [HUE.violet, HUE.blue, HUE.teal, HUE.green, HUE.lime, HUE.gold, HUE.orange, HUE.red, HUE.rose, HUE.plum];
  // An arm of colour: out of the middle, round, and away in a point.
  const arm = (a, sweep, r0, r1, w, tint) => { const n = 11; return flat(P.limb(times(n, (i) => { const t = i / (n - 1), r = r0 + (r1 - r0) * t ** 0.8; return [cx + Math.cos(K.rad(a + sweep * t)) * r * 1.08, cy + Math.sin(K.rad(a + sweep * t)) * r]; }), times(n, (i) => { const t = i / (n - 1); return Math.max(0.6, w * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.9)) ** 0.8); })), tint); };
  const plume = times(9, (i) => { const x = 1206 + i * 9.4, t = hues[(i * 3 + 1) % 10]; return flat(P.limb(K.smooth([[x, 440], [1249 + (i - 4) * 6 + rnd(-3, 3), 382], [1250 + (i - 4) * 7 + rnd(-5, 5), 336], [1244 + (i - 4) * 16, 280], [1236 + (i - 4) * 24, 216]], 24), [2, 5, 8, 11, 13, 15, 17, 18, 18, 17, 15, 12, 10, 8].map((v) => v * rnd(0.8, 1.1)).concat(Array(40).fill(8))), t); });
  return group(glow(P.ellipse(cx, cy + 6, 208, 176, 26), "#2c1a33"), glow(P.ellipse(cx, cy + 2, 180, 158, 26), "#46264f"), plume,
    hues.map((t, i) => arm(i * 36 + 8, 128, 26, 168 + rnd(-16, 6), 44, G.mix(t, "#12081e", 0.42))), hues.map((t, i) => arm(i * 36 + 30, 104, 16, 142 + rnd(-14, 12), 26, t)), hues.map((t, i) => arm(i * 36 + 44, 80, 40, 150 + rnd(-10, 14), 7, G.mix(t, "#ffffff", 0.45))),
    glow(P.circle(cx, cy, 34, 18), HUE.gold), f(P.star(cx, cy, 30, 13, 9, 10), HUE.white));
}
function pictures() {
  const rnd = dice(33), petal = (a, r, t) => { const [x, y] = [1150, 122], p = polar(x, y, r, a); return f(P.leaf([x, y], p, r * 0.56), t); };
  const profile = [[0, -30], [-10, -27], [-15, -19], [-15, -12], [-20, -3], [-16, 0], [-17, 4], [-15, 7], [-16, 10], [-12, 16], [-4, 15], [-2, 26], [16, 26], [15, 8], [20, -6], [16, -22], [9, -29]];
  const face = (x, y, s, t) => place(flat(profile, t), x, y, { scale: s });
  const ship = place(group(f([[-34, 0], [-6, -5], [10, -4], [22, 0], [10, 4], [-6, 5]], HUE.white), flat([[-34, 0], [-6, 5], [10, 4], [22, 0]], "#9fb2cc"), flat([[-12, -4], [-22, -13], [-2, -5]], HUE.sky), flat([[-12, 4], [-22, 13], [-2, 5]], HUE.blue)), 1322, 62, { turn: -32, scale: 0.86 });
  return group(
    // a planet with its ring
    f(P.circle(1310, 128, 27, 18), HUE.teal), f([[1286, 118], [1300, 114], [1334, 121], [1337, 129], [1310, 126], [1285, 127]], HUE.lime), f([[1288, 140], [1310, 137], [1334, 139], [1324, 151], [1306, 154], [1292, 149]], HUE.blue), l([[1284, 136], [1266, 148], [1282, 151], [1312, 139], [1342, 120], [1354, 107], [1336, 109]], 5, HUE.gold, [0.5, 0.5]),
    // a flower, half of it open
    [180, 225, 270, 315, 0].map((a, i) => petal(a, 34 - (i % 2) * 3, i % 2 ? HUE.rose : "#f27aa6")), [45, 90, 135].map((a) => { const p = polar(1150, 122, 30, a); return l(K.smooth([[1150, 122], P.along ? lerp([1150, 122], p, 0.5) : p, p], 8), 1.6, "#f7b4cc", [1, 0.2]); }), f(P.circle(1150, 122, 9, 10), HUE.gold),
    // a cut stone
    f([[1212, 44], [1226, 32], [1250, 32], [1264, 45], [1238, 80]], HUE.green), flat([[1226, 32], [1250, 32], [1246, 45], [1230, 45]], "#d9f7dc"), flat([[1230, 45], [1246, 45], [1238, 80]], "#7fdca0"), flat([[1212, 44], [1226, 32], [1230, 45]], "#54c386"), flat([[1246, 45], [1264, 45], [1238, 80]], "#1c7a55"),
    // one face that is already the next
    face(1194, 224, 1.14, HUE.violet), face(1181, 226, 1.1, HUE.red), face(1168, 229, 1.04, HUE.gold), l([[1153, 220], [1157, 222], [1162, 220]], 1.8, "#5a2a12", [0.6, 0.6]), l([[1151, 236], [1156, 236]], 1.5, "#5a2a12", [0.5, 0.5]),
    // a crescent, and stars that fall out of it all
    f(P.crescent(1290, 226, 22, 0.3), HUE.sky), ship, flat(P.joined(times(30, () => { const a = rnd(0, 360), r = rnd(60, 176), q = rnd(1.4, 3.6), p = polar(...EYE, r, a); return P.diamond(p[0], p[1], q * 0.8, q * 1.5); })), HUE.white));
}

// ---- the mountain ----
// At the lava she looks back, and the love is not there. Karril has to catch him (Ch. 36).
function stream() {
  const at = { scale: 0.68, fine: false };
  return group(hollow([[1006, 716], [1002, 666], [1020, 622], [1070, 606], [1124, 612], [1152, 640], [1158, 716]], { back: "#160d0c", lip: "#3a2019", seed: 9, by: 5, wide: 4, pools: [[1138, 672, 104, "#6a2616", 3]] }), [[25, FIRE.deep], [14, FIRE.hot], [5, FIRE.light]].map(([w, t]) => flat(P.limb(K.smooth([[1140, 612], [1134, 632], [1138, 656], [1126, 680], [1130, 698], [1122, 712]], 7), times(60, (i) => w * (0.45 + 0.05 * i + 0.16 * Math.sin(i * 0.9)))), t)), f([[1006, 717], [1016, 709], [1112, 708], [1120, 718]], "#0c0808"),
    C.person("almea-tarrant", { ...at, state: "shadow", x: 1024, y: 710, scale: 0.62, light: "none", hands: [[12, -56], [16, -62]] }),
    C.person("karril", { ...at, state: "robe", x: 1056, y: 710, hands: [[38, -72], [34, -62]], chest: [7, -80], hip: [-3, -50], light: "fire", from: [1, 0] }), C.person("damien-vryce", { ...at, state: "veiled", x: 1090, y: 710, pose: "walk", chest: [-1, -80], hands: [[16, -52], [-14, -62]], light: "fire", from: [1, 0] }));
}
// Gold and smoke and glass, and one of nothing but silver (Ch. 36). They have come to see one of their own die.
function family() {
  // Standing people in long clothes, with no more face than smoke has. [outline, the lit half]
  const robe = [[-11, 0], [-9, -34], [-11, -52], [-15, -40], [-18, -42], [-13, -64], [-5, -72], [-4, -77], [-7, -84], [-4, -92], [2, -94], [7, -89], [8, -82], [4, -76], [6, -71], [13, -64], [19, -48], [17, -44], [11, -54], [9, -34], [14, 0]], lit = [[2, 0], [0, -40], [2, -70], [4, -76], [3, -94], [7, -89], [8, -82], [4, -76], [6, -71], [13, -64], [19, -48], [17, -44], [11, -54], [9, -34], [14, 0]];
  const one = (x, y, s, a, b, flip) => place(group(flat(robe, a), flat(lit, b)), x, y, { scale: s, flip });
  const smoke = place(group(f([[-8, 2], [-16, -14], [-9, -34], [-17, -50], [-10, -66], [-5, -72], [-8, -86], [-4, -94], [4, -95], [9, -87], [5, -75], [13, -66], [17, -50], [10, -36], [18, -18], [10, 0]], "#4d4a55"), f([[0, 0], [-4, -18], [5, -36], [-1, -54], [2, -78], [4, -95], [9, -87], [5, -75], [13, -66], [17, -50], [10, -36], [18, -18], [10, 0]], "#7b7684")), 1003, 462, { scale: 0.8 });
  const glass = place(group(l([...robe, robe[0]], 1.8, "#dfe9ee", [1, 1]), l([[-2, -70], [0, -40], [-3, -4]], 1.2, "#aebdc8", [0.4, 0.4]), l([[6, -66], [5, -40], [8, -4]], 1.2, "#aebdc8", [0.4, 0.4])), 1034, 408, { scale: 0.8 });
  return group(one(980, 519, 0.76, "#6f7a8a", "#dfe6ee"), one(958, 524, 0.86, "#8d6720", "#e0b24a", true), smoke, glass);
}
// Damien below the lip, behind a stone, and the demon who should not care beside him.
function watchers() {
  const at = { scale: 0.78, light: "fire", from: [0.8, -1], fine: false };
  return group(glow(P.ellipse(1032, 516, 44, 54, 18), "#4a1d17"), C.person("karril", { ...at, state: "robe", x: 1018, y: 557, hands: [[17, -58], [12, -52]], head: -16 }), C.person("damien-vryce", { ...at, state: "veiled", x: 1042, y: 557, hip: [-3, -48], chest: [3, -77], feet: [[12, -4], [-10, -4]], hands: [[25, -84], [16, -46]], open: [1, 0], head: -22 }), f([[1046, 560], [1048, 544], [1058, 536], [1068, 546], [1070, 562]], "#1c1213"));
}
// He stands open as he hung in the pit, and this time nobody holds him. The sword is already on its way (Ch. 36).
function rim() {
  const T = { state: "veiled", x: 1130, y: 431, scale: 1.42, flip: true, light: "fire", from: [1, 0.3], hip: [0, -52], chest: [0, -82], feet: [[9, -4], [-9, -4]], hands: [[39, -76], [-33, -108]], elbows: [-1, 1], open: [1, 1], head: 6, sway: [-6, 0], drawn: true };
  return group(glow(P.ellipse(1130, 362, 80, 96, 20), "#8a3a20"), glow(P.ellipse(1132, 356, 56, 80, 20), FIRE.hot), glow(P.ellipse(1132, 350, 40, 66, 18), FIRE.light),
    C.person("calesta", { x: 1070, y: 432, scale: 1.18, hip: [-6, -49], chest: [9, -76], feet: [[-4, -4], [-15, -6]], hands: [[27, -78], [16, -58]], head: 10 }), C.person("gerald-tarrant", T));
}
function sword() {
  return group(glow(P.ellipse(1204, 346, 22, 62, 18), "#0c0f22"), glow(P.ellipse(1204, 350, 15, 54, 18), "#1a2f78"), l([[1181, 272], [1192, 268], [1201, 278], [1203, 298]], 5, COLD.deep, [0.1, 1]), l([[1183, 272], [1192, 269], [1200, 280], [1202, 298]], 2, COLD.light, [0.1, 1]), place(C.THINGS.cold(58), 1203, 314, { turn: 176, scale: 1.3 }));
}
// He lies at the lip, and the priest has his head in his hands (Ch. 36).
function weeps() {
  const at = { state: "veiled", scale: 0.84, fine: false, light: "fire" };
  return group(glow(P.ellipse(1344, 416, 50, 36, 18), "#4a2230"), C.person("damien-vryce", { ...at, empty: true, x: 1324, y: 446, from: [-1, -0.2], hip: [-4, -12], chest: [6, -40], feet: [[20, -4], [14, -4]], hands: [[17, -48], [13, -46]], head: 36, turn: [0, 0] }), C.person("gerald-tarrant", { ...at, x: 1352, y: 452, from: [-0.6, -1], pose: "lie", drawn: true }));
}
// Nobody expected him to see it: the sun, and a drink of water (Ch. 38).
function sunlight() {
  const at = { scale: 0.84, light: "dawn" };
  return group(hollow([[1268, 742], [1264, 684], [1286, 640], [1330, 616], [1396, 604], [1404, 742]], { back: "#6e5148", lip: "#3a2a28", seed: 14, by: 5, wide: 5, pools: [[1378, 650, 122, "#dca268", 4]] }), glow(C.inside(P.circle(1366, 646, 38, 18), [[1290, 740], [1290, 640], [1392, 610], [1392, 740]]), "#f8dc9c"), f(P.circle(1368, 645, 17, 18), "#fffaf0"),
    f([[1268, 744], [1276, 728], [1312, 722], [1360, 726], [1394, 732], [1394, 744]], "#1c1514"), f([[1284, 732], [1286, 700], [1298, 682], [1312, 686], [1322, 710], [1326, 732]], "#2a1f1e"), f([[1298, 682], [1312, 686], [1322, 710], [1326, 732], [1316, 728], [1310, 704]], "#6a4c3e"),
    C.person("karril", { ...at, state: "robe", x: 1286, y: 730, from: [1, -0.2], hands: [[24, -48], [16, -52]], head: 16, chest: [4, -80] }), C.person("gerald-tarrant", { ...at, state: "waking", x: 1322, y: 728, from: [1, -0.4], hip: [0, -9], chest: [-3, -40], feet: [[31, -4], [24, -4]], hands: [[17, -44], [11, -20]], head: -10 }), C.person("damien-vryce", { ...at, state: "veiled", empty: true, x: 1364, y: 730, flip: true, pose: "crouch", from: [1, -0.4], hands: [[33, -46], [15, -28]] }),
    f([[1332, 694], [1337, 689], [1342, 692], [1341, 701], [1334, 702]], "#7a5a3c"));
}

module.exports = { mother, pictures, stream, family, watchers, rim, sword, weeps, sunlight, HUE };
