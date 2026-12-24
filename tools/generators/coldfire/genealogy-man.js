// The man in the trunk of "One Is Always Left". He is the biggest figure of the sheet by far, so his head, his sleeves and
// the hands on the hilt are cut here for their size, and only the coat and the blade come from cast.js. The light comes
// from the blade below him, and from the burning mountain behind him.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, flat, l, BARK, side } = require("./genealogy-wood");
const { group, times } = K;
const { GOLD } = C.TINT;

const MAN = { x: 402, y: 912, scale: 5.5, flip: true };
const LOOK = { ...C.LOOKS["gerald-tarrant"], top: "#1b2142", sleeve: "#1f2850", belt: null, sheath: null, boot: null, hose: "#14121a" };
const POSE = { hip: [0, -50], chest: [-1.4, -83], feet: [null, null], hands: [[20, -30], [11.6, -47.6]], elbows: [-1, -1], head: 6 };
const SKIN = { base: "#ded8d4", dim: "#b4aeb7", deep: "#8a8594", ice: "#c9dfec", cold: "#94c6e6", line: "#5d5766" };
const SILK = { base: "#1f2850", dark: "#131733", cold: "#425980", far: "#171e3b", farCold: "#324362" };
const HAIR = { base: "#6f5138", dark: "#4b3627", light: "#987350", fire: "#c4713c" };

// The coronet of Merentha: a worked band, small figures along it, and the sun over the brow (Crown of Shadows, Ch. 5, p. 72).
function coronet(line, w, sun, { tint = GOLD.leaf, dark = "#8a5a22", core = "#fff0bd" } = {}) {
  const pts = K.smooth(line, w * 0.8), n = pts.length - 1, top = side({ pts, w: pts.map(() => w) }, line[0][0] < line.at(-1)[0] ? -0.5 : 0.5), [x, y, r] = sun;
  return group(f(P.limb(pts, pts.map(() => w)), tint), flat(P.joined(times(Math.floor(n / 2), (i) => { const [a, b] = top[Math.min(n, i * 2 + 2)]; return [[a - w * 0.42, b + w * 0.14], [a - w * 0.3, b - w * 0.3], [a, b - w * 0.72], [a + w * 0.3, b - w * 0.3], [a + w * 0.42, b + w * 0.14]]; })), tint), l(pts, Math.max(1, w * 0.18), dark, [1, 1]),
    flat(times(20, (i) => { const a = (i / 20) * 2 * Math.PI, k = i % 2 ? r * 0.66 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), dark), flat(times(20, (i) => { const a = (i / 20) * 2 * Math.PI, k = (i % 2 ? r * 0.66 : r) * 0.84; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }), tint), f(P.circle(x, y, r * 0.42, 10), core));
}

// ---- the head, looking down along the blade ----
const up = (pts) => pts.map(([x, y]) => [x, y - 6]);
const FACE = [[374, 336], [367, 347], [364.6, 357], [365, 364], [367.6, 369.5], [364.4, 376.5], [359.6, 385], [356.8, 390.4], [358.8, 393.8], [365, 395.4], [364.6, 399.4], [362.8, 402.6], [364.8, 405], [363.4, 408.2], [366, 411.6], [363, 417.4], [364, 425.6], [370.6, 431.4], [386, 429.6], [403, 420.6], [412, 406], [418, 392], [420, 350], [396, 334]];
const head = () => group(
  f(up([[384, 418], [387, 440], [381, 456], [398, 474], [426, 462], [426, 380], [412, 384]]), SKIN.deep), f(up([[384, 424], [388, 440], [383, 456], [392, 468], [396, 440], [398, 420]]), "#a9b7c6"),
  f(up(FACE), SKIN.base),
  f(up([[398, 338], [394, 362], [401, 380], [391, 396], [396, 408], [388, 429], [403, 420.6], [412, 406], [418, 392], [420, 350]]), SKIN.dim), // the side away from the blade
  f(up([[374, 336], [367, 347], [364.6, 357], [365, 364], [372, 361], [376, 350]]), SKIN.ice), f(up([[367.6, 369.5], [364.4, 376.5], [359.6, 385], [356.8, 390.4], [366, 387.6], [370, 376]]), SKIN.ice),
  f(up([[372, 384], [378, 379], [391, 380], [401, 380], [392, 394], [381, 400], [375, 394]]), SKIN.ice), // the cheekbone
  f(up([[356.8, 390.4], [358.8, 393.8], [365, 395.4], [370, 393.6], [365, 389.4]]), SKIN.cold), f(up([[363, 417.4], [364, 425.6], [370.6, 431.4], [386, 429.6], [403, 420.6], [410, 411], [398, 418], [386, 424], [374, 425], [367, 420]]), SKIN.cold), // lit from below
  f(up([[367, 366.4], [377, 364.4], [390, 366.6], [394, 372], [386, 377.4], [375, 378.4], [370, 374]]), SKIN.dim), f(up([[367, 366.4], [377, 364.4], [390, 366.6], [394, 372], [386, 371], [376, 369.6], [369.6, 371]]), SKIN.deep), // the socket, and the brow's shadow in it
  f(up([[371.4, 371.6], [377, 370.8], [386.4, 374.8], [378, 376.4], [373.4, 376]]), "#eef2f4"), f(up([[371.8, 371.4], [376.6, 370.6], [377.4, 374], [375.6, 376.4], [373, 376]]), "#6d7d8a"), f(up([[372, 371.8], [374.2, 371.2], [374.8, 373.6], [373.8, 375.6], [372.8, 375]]), "#14121a"),
  l(up([[369.6, 371.2], [376.6, 369.8], [383, 372], [389.4, 376]]), 2.7, "#2a2028", [0.5, 0.1]), l(up([[374.4, 377.4], [380.6, 377.4], [386, 375.6]]), 1.1, SKIN.line), l(up([[366, 368.4], [372, 364.4], [382, 361.8], [396, 365.4]]), 4.6, HAIR.dark, [0.6, 0]),
  l(up([[365.4, 392.8], [368.6, 390.8], [371, 392.4]]), 1.8, SKIN.line), l(up([[371.6, 386], [374, 390.6], [371.6, 395]]), 1.4, SKIN.deep),
  f(up([[364.6, 400.4], [362.8, 402.6], [364.8, 404.8], [375.6, 405], [369, 402.2]]), "#a2898f"), f(up([[364.8, 405.2], [363.4, 408.2], [366.4, 410], [375, 405.6]]), "#b7a2a6"), l(up([[364, 405], [370, 404.6], [378, 406.4]]), 1.5, "#5a4450", [0.6, 0.1]), l(up([[379, 392], [382.4, 398], [381.4, 402]]), 1.1, SKIN.deep));
const hair = () => group(
  f([[371, 331], [369, 321], [377, 310], [394, 303], [415, 303], [435, 312], [449, 331], [457, 358], [461, 390], [467, 424], [478, 452], [471, 474], [459, 462], [455, 484], [443, 466], [434, 476], [425, 452], [420, 426], [415, 402], [409, 384], [411, 366], [403, 351], [391, 342], [379, 337]], HAIR.base),
  f([[405, 364], [412, 361], [416, 369], [413, 382], [407, 387], [404, 377]], SKIN.dim), l([[408, 367], [412.6, 369], [410, 379]], 1.3, SKIN.deep, [0.6, 0.2]),
  f([[411, 352], [424, 366], [427, 400], [434, 436], [434, 476], [425, 452], [420, 426], [417, 396], [418, 372]], HAIR.dark), f([[436, 356], [444, 392], [448, 430], [455, 484], [446, 470], [440, 430], [436, 396]], HAIR.dark),
  [[[378, 324], [396, 313], [418, 316], [434, 332]], [[384, 334], [402, 329], [418, 340], [426, 362]], [[426, 372], [431, 402], [437, 432], [441, 460]], [[441, 350], [449, 384], [455, 422], [464, 456]]].map((q, i) => l(q, i < 2 ? 3 : 4.6, HAIR.light, [0.1, 0.1])),
  f([[435, 312], [449, 331], [457, 358], [461, 390], [467, 424], [478, 452], [471, 474], [469, 450], [460, 422], [454, 388], [450, 358], [443, 334]], HAIR.fire));

// ---- the hilt and the hands: a runs along the grip from the guard, b down across it ----
const at = (pts) => pts.map(([a, b]) => [326 + a * 0.982 - b * 0.189, 613 + a * 0.189 + b * 0.982]);
const hilt = () => group(flat(at([[-8, -4.6], [66, -4.4], [66, 4.4], [-8, 4.6]]), "#20243a"), f(at([[-15, -5], [-19, -26], [-14, -35], [-8, -30], [-9, -8], [-6, 0], [-9, 8], [-8, 30], [-14, 35], [-19, 26], [-15, 5]]), "#dfe6ec"), f(at([[-11, -6], [-12, -28], [-8, -30], [-9, -8], [-6, 0], [-9, 8], [-8, 30], [-12, 27], [-11, 6]]), "#8f9fb2"), f(at([[66, -7], [74, -9], [81, 0], [74, 9], [66, 7]]), "#dfe6ec"), f(at([[74, -9], [81, 0], [74, 9], [73, 0]]), "#8f9fb2"));
// Four fingers side by side, from their root at b0 to their end at b1.
const fingers = (a0, b0, b1, bend, tint, w = 8.4) => times(4, (i) => { const a = a0 + i * w, k = [0.9, 1, 0.96, 0.8][i], e = b0 + (b1 - b0) * k, d = Math.sign(b1 - b0) * 3.4; return group(f(at([[a, b0], [a + w, b0], [a + w + bend, (b0 + e) / 2], [a + w - 0.8 + bend * 0.6, e - d * 0.7], [a + w * 0.72 + bend * 0.6, e], [a + w * 0.28 + bend * 0.6, e], [a + 0.8 + bend * 0.6, e - d * 0.7], [a + bend, (b0 + e) / 2]]), tint)); });
const seams = (a0, b0, b1, w = 8.4) => times(3, (i) => l(at([[a0 + (i + 1) * w, b0], [a0 + (i + 1) * w + 0.8, b1]]), 1.5, SKIN.line, [0.5, 0.2]));
// His right hand is behind the grip, next to the guard, and its fingers come round to us.
const rightHand = () => group(f(at([[-5, -10], [2, -17], [14, -21], [26, -17], [31, -8], [30, 11], [22, 17], [2, 17], [-5, 9]]), SKIN.deep));
const rightFingers = () => group(fingers(-4, 12, -7, 0, "#c5cfd8"), seams(-4, 12, -4), l(at([[-3, 12.6], [12, 14.6], [29, 11.6]]), 3, SKIN.cold, [0.4, 0.2]));
// His left hand lies over it from our side: the back of the hand, the knuckles, and the fingers going under.
const leftHand = () => group(fingers(30, 5, 19, -1.6, SKIN.dim), seams(30, 6, 17), f(at([[45, -30], [38, -18], [31, -8], [29, 3], [33, 8.5], [41, 9.6], [50, 9.4], [59, 7.6], [64, 1], [65, -9], [66, -24]]), SKIN.base), f(at([[57, -28], [55, -14], [58, -2], [59, 7.6], [64, 1], [65, -9], [66, -24]]), SKIN.dim), f(at([[38, -18], [31, -8], [29, 3], [33, 8.5], [41, 9.6], [39, 1], [41, -9]]), SKIN.ice),
  [[36, 5], [44, 6], [52, 5.4]].map(([a, b]) => l(at([[a - 2.6, b], [a, b - 3], [a + 3, b - 0.6]]), 1.3, SKIN.deep)), f(at([[40, -16], [33, -13.6], [25, -9.6], [20.6, -5], [22.6, -0.6], [29, -2.4], [36, -5], [41, -8]]), SKIN.base), l(at([[23, -0.8], [30, -2.6], [37, -5.2]]), 1.4, SKIN.line, [0.2, 0.2]), l(at([[21.4, -5.6], [24, -8]]), 1.6, SKIN.ice, [0.6, 0.4]));

// ---- the sleeves ----
const farSleeve = () => { const pts = K.smooth([[362, 452], [342, 492], [331, 542], [338, 600]], 14), n = pts.length - 1, w = pts.map((_, i) => 46 - (20 * i) / n + 5 * Math.sin((Math.PI * i) / n)); return group(P.soft(P.limb(pts, w, { cap: true }), SILK.far), f([...side({ pts, w }, 0.46), ...side({ pts, w }, 0.04).reverse()], SILK.farCold), l([[320, 530], [330, 540], [345, 540]], 3, SILK.dark), l([[316, 552], [330, 558], [342, 554]], 2.6, SILK.dark)); };
const nearSleeve = () => group(
  P.soft([[424, 436], [446, 428], [466, 438], [475, 466], [474, 506], [468, 542], [454, 566], [430, 583], [404, 600], [388, 612], [371, 590], [383, 574], [400, 556], [414, 538], [419, 512], [414, 482], [414, 456]], SILK.base),
  f([[424, 436], [438, 431], [432, 456], [436, 490], [436, 522], [428, 546], [408, 566], [390, 584], [378, 598], [371, 590], [383, 574], [400, 556], [414, 538], [419, 512], [414, 482], [414, 456]], SILK.cold), f([[466, 438], [475, 466], [474, 506], [468, 542], [454, 566], [430, 583], [404, 600], [396, 606], [418, 582], [444, 556], [456, 528], [460, 490], [458, 456]], SILK.dark),
  [[[417, 520], [434, 530], [452, 524]], [[414, 536], [432, 546], [454, 540]], [[404, 554], [424, 562], [446, 556]], [[430, 446], [440, 468], [440, 492]]].map((q) => l(q, 3, SILK.dark, [0.1, 0.1])),
  f([[371, 590], [388, 612], [383, 616], [365, 593]], "#c9d6e2"), f([[380, 601], [388, 612], [383, 616], [375, 605]], "#8f9fb2"));
const disk = () => group(l([[375, 428], [384, 460], [391, 482]], 3.6, GOLD.leaf, [1, 1]), l([[424, 442], [412, 462], [402, 482]], 3.6, GOLD.leaf, [1, 1]), f(P.circle(395, 490, 14, 18), GOLD.leaf), f(P.circle(395, 490, 14, 18).filter(([x, y]) => x - 395 > (y - 490) * 0.8 - 2), "#b57a2c"), pen(K.ring(395, 490, 10, 10, 16)), l([[388, 491], [393, 486], [398, 492], [403, 488]], 2.2, "#7a4c1c", [0.3, 0.3]));
const pen = (r) => l([...r, r[0]], 1.8, "#7a4c1c", [1, 1]);

// In the order of the sheet: back lies behind the bark of his coat, front before it.
function man() {
  const cast = C.layers(LOOK, { ...MAN, ...POSE, light: { tint: "#8fc4ea", much: 0.5 }, from: [-1, 0.5], hold: { near: ["cold", 79, 46] }, fine: true }), some = (part, from, to) => ({ lines: [], structures: part.structures.slice(from, to) });
  return { back: group(f([[338, 520], [376, 520], [376, 660], [350, 660], [344, 610]], BARK.black), farSleeve(), some(cast.body, 0, 7), l([[372, 500], [376, 540], [384, 572]], 3, SILK.dark), l([[404, 516], [402, 548], [396, 580]], 3, SILK.dark)), front: group(some(cast.near, 0, 4), rightHand(), hilt(), rightFingers(), head(), disk(), leftHand(), nearSleeve(), hair(), coronet([[369.5, 328], [388, 327], [416, 331], [451, 342]], 9, [379, 324, 11])) };
}

module.exports = { MAN, man, coronet };
