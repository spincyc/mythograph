// The year 613, on the left: the wood is wild, the lid has holes, and a man who has nowhere else to go walks in.
// Pages: Dominion, pp. 258-292. The page gives Faith no color of hair and the man who was a wolf no clothes but a cloak.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./forest-wood");
const B = require("./forest-beasts");
const { f, flat, l, many, whole, mix, group, times, dice, glow, strokes, COLD } = W;

const VIOLET = { deep: "#2c1f5e", mid: "#5b3fae", light: "#a58bea" };

// The moon finds two ways in.
const beams = () => group(W.beam([[48, 330], [96, 330]], [[10, 678], [140, 678]]), W.beam([[180, 330], [228, 330]], [[160, 700], [270, 700]]));

// ---- the clearing ----
// Moonlight stands in it like water. The man has a cloak and a man's shape, and behind him stands a pale ghost of the white wolf that he was. The rest of the pack has fled (p. 274).
function clearing() {
  const y = 678, man = { ...C.LOOKS.amoril, style: "matted", vest: null, top: "#2c3a63", hose: "#2c3a63", sleeve: "#2c3a63", gown: true, tail: 0.9, flare: 6, belt: null, boot: null, cloak: "#26325a", cloakOver: true, line: false };
  return group(f(P.ellipse(74, 680, 66, 8, 12), "#6f93b8"), B.shadow({ x: 62, y: 684, s: 0.87, tint: "#16253f", pose: "howl", flip: true }), B.shadow({ x: 60, y: 682, s: 0.82, tint: "#c3d6e8", pose: "howl", flip: true }),
    C.person(man, { x: 76, y, scale: 0.88, light: "moon", from: [0.2, -1], hands: [[17, -58], [7, -60]], open: [1, 1], head: 14, bow: -4 }),
    C.person("gerald-tarrant", { x: 126, y, scale: 0.98, flip: true, light: "cold", from: [1, 0.2], hold: { near: ["cold", 158, 46] }, hands: [[27, -62], [10, -44]] }));
}

// ---- the bed of the stream ----
function stream() {
  const y = 700, r = dice(9), stones = times(20, (i) => { const x = 156 + i * 7 + r(-3, 3), s = r(1.6, 4.4); return P.poly(x, 703 + r(-3, 4), s, 6, r(0, 60)).map(([a, b]) => [a, 703 + (b - 703) * 0.6]); });
  return group(f([[146, 688], [176, 696], [230, 697], [284, 690], [290, 700], [240, 712], [180, 712], [150, 702]], "#4e6a8a"), many(stones, "#8fa7c0"), l([[196, 707], [226, 709], [262, 706], [300, 697], [338, 692]], 2.6, "#a9d8f2", [0.4, 0.8]),
    B.beast({ x: 228, y: 684, s: 0.44, flip: true, fur: "grey", pose: "stand" }), B.beast({ x: 268, y: 690, s: 0.5, flip: true, fur: "grey", pose: "howl" }),
    W.halo(196, 628, 46, "#c9702f"),
    C.person("faith", { x: 172, y: 702, scale: 0.86, light: "fire", from: [0.8, -0.7], feet: [[15, -4], [-13, -4]], hip: [0, -50], chest: [2, -79], hands: [[25, -80], [16, -52]], hold: { near: ["broad", 62, 50] } }), torch(195, 626),
    B.beast({ x: 250, y: 703, s: 0.7, flip: true, pose: "stalk" }));
}
const torch = (x, y) => group(l([[x - 3, y + 16], [x, y]], 3, "#6b4a30", [1, 1]), f(P.flame(x, y + 2, 12, 24, 2), "#f2742c"), f(P.flame(x, y + 1, 6, 14, 1), "#ffe2a0"));

// ---- the vines ----
const WEB = [[[294, 452], [306, 500], [342, 524], [364, 566], [388, 604]], [[390, 446], [376, 498], [336, 520], [312, 566], [294, 616]], [[292, 520], [322, 548], [358, 546], [388, 526]], [[294, 648], [314, 622], [346, 640], [366, 618], [388, 640]], [[292, 486], [322, 474], [352, 492], [390, 474]], [[292, 682], [308, 654], [330, 668], [340, 690]], [[392, 684], [370, 660], [352, 672], [344, 690]], [[318, 392], [310, 440], [328, 486], [316, 540]], [[362, 392], [372, 436], [354, 478], [368, 540]]];
function vines() {
  const x = 338, y = 682, at = (a, b) => [x + a, y + b];
  return group(W.halo(x, 580, 86, "#7fb0de", 4), WEB.map((v, i) => l(v, i % 2 ? 5 : 7, "#070a10", [0.8, 0.6])),
    C.person("faith", { x, y, scale: 1.02, light: "moon", from: [0.7, -0.8], hip: [0, -52], chest: [0.4, -83], feet: [[7, -4], [-7, -4]], hands: [[29, -79], [-30, -76]], elbows: [-1, 1], open: [1, 1], head: -10 }),
    // round ankles, arms, chest and brow, and none of them bows her
    [[at(-46, -92), at(-26, -72), at(-24, -84), at(-40, -66)], [at(48, -96), at(28, -76), at(25, -87), at(42, -68)], [at(-42, -56), at(-12, -72), at(12, -66), at(44, -76)], [at(-44, -84), at(-10, -62), at(14, -56), at(46, -52)], [at(-30, 2), at(-12, -13), at(-2, -7), at(-20, 4)], [at(30, 2), at(12, -14), at(1, -8), at(18, 4)], [at(-40, -116), at(-8, -106), at(8, -103), at(44, -120)]].map((v, i) => l(v, i > 5 ? 3 : 4.4, "#06080d", [0.7, 0.7])),
    many(times(16, (i) => { const v = WEB[i % WEB.length], p = P.along(v, 0.2 + (i % 4) * 0.2).at, a = i * 1.9; return W.leaf(p[0], p[1], a, 10, 0.3); }), "#070a10"),
    // her sword, point down, just out of her reach
    glow(P.ellipse(372, 664, 13, 34, 10), "#8fb4de"), f(P.blade([372, 650], [373, 692], 6, 0.12), "#dfe6ec"), l([[362, 650], [382, 650]], 3.4, "#9aa5b0", [1, 1]), l([[372, 650], [372, 636]], 3.2, "#553823", [1, 1]), f(P.circle(372, 633, 3, 8), "#e0b04a"));
}

// ---- the storm ----
// All the power of the place streams towards him under the lid. He is on his knees in the eye of it, and opens himself
// instead of shutting it out.
const EYE = [468, 690];
const ribbon = (line, w, t, k = 9) => { const pts = K.smooth(line, 45), n = pts.length - 1; return f(P.limb(pts, pts.map((_, i) => Math.max(0.8, w * Math.sin(Math.PI * Math.min(1, (i + 0.3) / n)) ** 0.7 * (1 + 0.25 * Math.sin(i * 1.7 + k))))), t); };
const STREAMS = [[[[-10, 470], [70, 430], [160, 452], [250, 418], [330, 440], [430, 412], [540, 436]], 20], [[[-10, 520], [80, 498], [180, 520], [270, 480], [360, 500], [440, 470]], 15], [[[90, 412], [190, 404], [280, 440], [370, 412], [470, 446], [560, 420]], 13], [[[-10, 566], [60, 548], [130, 566], [220, 548], [300, 560], [400, 528]], 9]];
function streams() {
  const lift = (line, d) => line.map(([x, y]) => [x, y + d]);
  return group(STREAMS.map(([line, w], i) => [ribbon(line, w * 1.5, ["#2a2560", "#1d3a70"][i % 2]), ribbon(lift(line, 2), w * 0.72, i % 2 ? COLD.mid : VIOLET.mid, 5), ribbon(lift(line, -w * 0.22), w * 0.2, i % 2 ? "#8fd4f7" : VIOLET.light, 7)]));
}
function whirl(front) {
  const out = [], n = 9, r = dice(front ? 77 : 70);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), y = 690 - t * 268, w = 34 + 84 * t ** 1.25, h = w * (0.2 + 0.05 * Math.sin(i * 2.1)), x = EYE[0] + Math.sin(t * 4.2) * 9, a0 = (front ? 4 : 184) + r(-34, 30), a1 = a0 + r(120, 176), tilt = r(-0.13, 0.1);
    out.push({ line: times(7, (k) => { const a = K.rad(a0 + ((a1 - a0) * k) / 6), g = 0.94 + 0.2 * (k / 6), u = Math.cos(a) * w * g; return [x + u, y + Math.sin(a) * h * g + u * tilt]; }), w: (7 + 13 * t) * r(0.7, 1.3), i });
  }
  return out;
}
const band = ({ line, w }, k, t) => f(P.limb(line, line.map((_, i) => i % 6 ? w * k * Math.sin((Math.PI * i) / 6) ** 0.7 : 0.6)), t);
const eased = (b, d, k) => ({ line: b.line.map(([a, c]) => [a, c + d]), w: b.w * k });
function storm() {
  const [x, y] = EYE, fly = (n, size, seed) => { const q = dice(seed); return times(n, () => { const a = q(0, 6.28), h = q(10, 268), d = (30 + 92 * (h / 268) ** 1.2) * q(0.7, 1.16), px = x + Math.cos(a) * d, py = y - h + Math.sin(a) * 10, t = q(-0.6, 0.6), s = q(...size); return [[px - s, py - s * t], [px + s * 0.2, py - s * 0.34], [px + s, py + s * t], [px - s * 0.1, py + s * 0.3]]; }); };
  return group([1, 0.76, 0.5].map((k) => glow([[x - 40 * k, y + 4], [x - 62 * k, y - 100], [x - 104 * k, y - 250], [x, y - 282], [x + 104 * k, y - 250], [x + 62 * k, y - 100], [x + 40 * k, y + 4]], k > 0.9 ? "#3a3a9a" : "#4f86d6")),
    whirl(false).map((b) => [band(b, 1, [VIOLET.deep, VIOLET.mid, "#1a4f86"][b.i % 3]), b.i % 2 === 0 && band(eased(b, -2, 0.3), 1, VIOLET.light)]),
    f(P.blade([500, 690], [542, 685], 4, 0.14), "#c9dcee"), l([[499, 684], [501, 695]], 2.4, "#9aa5b0", [1, 1]),
    C.person("gerald-tarrant", { x: x - 3, y: y - 2, scale: 1.4, pose: "kneel", light: "cold", from: [0.3, -1], fine: true, hands: [[33, -84], [-34, -80]], elbows: [-1, 1], open: [1, 1], hip: [-3, -27], chest: [-1, -58], head: -26, drawn: true, bare: true, sway: [-8, 2] }),
    whirl(true).filter((b) => ![1, 3].includes(b.i)).map((b) => [band(b, 0.9, [COLD.mid, VIOLET.mid, "#2f8fd0"][b.i % 3]), band(eased(b, 1.6, 0.3), 1, b.i % 3 === 1 ? VIOLET.light : COLD.light)]),
    many(fly(20, [4, 11], 5), "#0a0d14"), many(fly(26, [2.6, 5.6], 6), COLD.light));
}

module.exports = { beams, clearing, stream, vines, streams, storm };
