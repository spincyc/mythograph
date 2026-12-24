// The middle of the hill: When True Night Falls. Each scene was drawn from its page.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { ROCK, f, flat, l, hollow, TINT } = require("./bond-hill");
const { group, times, dice, place } = K;
const { glow, strokes } = P;
const { COLD, LAMP } = TINT;
const both = (at) => (who, options) => C.layers(who, { shared: true, ...at, ...options });

// When True Night Falls, Ch. 20, pp. 251 to 259. Strips of Damien's shirt are tied from belt to belt. The sky grows pale, and he
// hauls Tarrant over the edge. Beside him is the hole under the thornbush.
function cliff() {
  const at = { x: 648, y: 219, scale: 1.12, light: "dawn", from: [1, -0.5] }, one = both(at);
  const T = one("gerald-tarrant", { state: "silk", face: 1, hip: [-22, 62], chest: [-24, 31], feet: [[-10, 108], [-24, 111]], hands: [[-7, 0], [-13, 52]], elbows: [1, 1], knees: [1, 1], head: -30, light: "cold", from: [-1, -0.2], sway: [-28, -8], turn: [-20, 24] });
  const D = one("damien-vryce", { state: "leather", face: -1, hip: [28, -26], chest: [6, -45], feet: [[13, -4], [48, -5]], hands: [[-6, -3], [-9, -5]], head: 24, turn: [0, 150] });
  return group(T.far, T.body, D.far, D.body, l([[672, 190], [648, 212], [630, 250], [626, 284]], 3, "#f3ead6", [1, 1]), T.near, D.near);
}
// The hole he tears open, and the mud below it where the sun does not come.
function cave() {
  const at = { x: 712, y: 298, scale: 0.44, fine: false, light: "dawn", from: [0.1, -1] }, one = both(at);
  const D = one("damien-vryce", { state: "leather", face: 1, hip: [-30, -44], chest: [-22, -72], feet: [[-14, -4], [-46, -5]], hands: [[-2, -40], [-6, -38]], head: 24, bare: true, empty: true }), T = one("gerald-tarrant", { state: "silk", face: -1, hip: [30, -9], chest: [6, -25], feet: [[68, -4], [66, -3]], hands: [[-2, -38], [22, -4]], head: -60, bare: true });
  const HOLE = [[704, 238], [707, 219], [721, 219], [724, 238], [746, 262], [752, 300], [672, 302], [678, 264]];
  return group(hollow(HOLE, { back: "#0c0d12", lip: ROCK.cut, seed: 3, by: 4 }), P.glow([[708, 221], [721, 221], [736, 296], [706, 298]], "#ffe2b0"), f([[674, 296], [712, 294], [750, 296], [752, 301], [673, 302]], "#4a3a30"), T.far, D.far, T.body, D.body, T.near, D.near,
    strokes([[[734, 219], [742, 204]], [[736, 214], [748, 208]], [[738, 210], [736, 198]], [[731, 221], [728, 206]], [[742, 206], [750, 198]]], 1.8, "#4d3a2c"));
}
// When True Night Falls, Ch. 41, pp. 551 to 557. Banded walls, moonlight and three boats. Damien is on his knees with his hands bound
// behind him, and Tarrant stands apart with the Prince's men and says nothing of why.
function canyon() {
  const L = { light: "moon", from: [0.5, -1], scale: 0.84, fine: false }, rnd = dice(6), R = [[762, 648], [758, 590], [772, 536], [800, 492], [842, 462], [884, 446], [926, 440], [962, 456], [982, 496], [990, 560], [982, 650]];
  const boat = (x, y, k) => place(f([[-26, -6], [-18, 0], [16, 0], [26, -7], [20, 5], [-18, 5]], "#141a26"), x, y, { scale: k });
  // The walls stand in bands and lean together, and between them is the night with a moon that nobody here can use.
  const band = ["#2c2a36", "#3b3641", "#322f3c", "#464048", "#38343f", "#2f2c38"], shut = (pts) => C.inside(pts, R), west = (y) => 856 - (y - 450) * 0.17 + Math.sin(y * 0.09) * 5, east = (y) => 916 + (y - 440) * 0.1 + Math.sin(y * 0.08 + 1) * 5;
  const walls = times(7, (i) => { const y = 440 + i * 28, t = band[i % 6]; return [flat(shut([[740, y], [west(y), y + 3], [west(y + 10) + 4, y + 10], [west(y + 20) + 1, y + 22], [west(y + 28), y + 31], [740, y + 28]]), t), flat(shut([[east(y), y - 2], [1010, y - 6], [1010, y + 22], [east(y + 28), y + 26], [east(y + 16) - 4, y + 14]]), t)]; });
  return group(hollow(R, { back: "#141d33", lip: "#363b49", seed: 14, by: 5 }), S.pool(886, 490, 34, "#a9c3e4", { rings: 2 }), f(P.circle(886, 490, 9, 14), "#e9eef4"), strokes([[[862, 474], [864, 474]], [[908, 470], [910, 470]], [[868, 512], [870, 512]], [[902, 520], [904, 520]]], 1.8, "#dfe8f4"),
    walls,
    f(shut([[740, 634], [800, 626], [880, 630], [1010, 624], [1010, 660], [740, 660]]), "#37587a"), strokes(times(12, () => { const x = rnd(768, 950), y = rnd(634, 645); return [[x, y], [x + rnd(8, 20), y]]; }), 1.2, "#b4cde4"), boat(790, 638, 0.8), boat(958, 636, 0.7),
    f([[784, 632], [796, 618], [860, 613], [962, 610], [974, 622], [930, 632], [850, 636]], "#4a4b57"),
    C.person("soldier", { ...L, x: 822, y: 616, fine: false, hold: { near: ["springbolt", 70] } }), C.person("soldier", { ...L, x: 842, y: 617, fine: false }), C.person("katassah", { ...L, x: 802, y: 624, hands: [[24, -62], [6, -52]], hold: { far: ["pistol", 90] } }), C.person("jenseny-kierstaad", { ...L, x: 858, y: 622, hands: [[20, -66], [16, -60]], head: -6 }),
    C.person("damien-vryce", { ...L, state: "leather", x: 890, y: 630, pose: "beg", hands: [[-15, -34], [-18, -32]], head: -14, bare: true }), l([[873, 604], [878, 600]], 2.6, "#c9d2dc", [1, 1]),
    C.person("gerald-tarrant", { ...L, state: "silk", x: 950, y: 618, flip: true, light: "cold", from: [-0.6, -1], head: -6, hands: [[8, -44], [-6, -43]] }));
}

// When True Night Falls, Ch. 48, pp. 619 to 622. The crystal has grown over his arms and legs. Damien breaks it with the pommel of a short
// sword while the light comes over the mountains, and the captain pulls him free.
const spike = (x, y, h, w, lean, t) => group(flat([[x - w, y], [x - w * 0.6 + lean * 0.6, y - h * 0.7], [x + lean, y - h], [x + w * 0.7 + lean * 0.6, y - h * 0.66], [x + w, y]], t[0]), flat([[x - w * 0.1, y], [x + lean * 0.7, y - h * 0.62], [x + lean, y - h], [x + w * 0.7 + lean * 0.6, y - h * 0.66], [x + w, y]], t[1]));
const ICE = [["#7fb4c9", "#d9f1f4"], ["#8f9fc9", "#e6e4f6"], ["#6fa0b8", "#fbeecb"]];
function roof() {
  const at = { x: 789, y: 222, scale: 1.12, light: "dawn", from: [1, -0.4] }, one = both(at);
  const T = one("gerald-tarrant", { state: "bare", face: 1, hip: [32, -10], chest: [4, -24], feet: [[76, -5], [80, -4]], hands: [[38, -20], [-16, -31]], elbows: [1, 1], head: -78 });
  const D = one("damien-vryce", { state: "wool", face: 1, hip: [-33, -27], chest: [-24, -57], feet: [[-13, -4], [-53, -5]], hands: [[9, -80], [-13, -33]], elbows: [1, -1], head: 16, turn: [0, 150], bare: true, hold: { far: ["short", 8, 30] } });
  const katassah = C.person("katassah", { x: 888, y: 227, scale: 0.94, flip: true, light: "dawn", from: [1, -0.4], hip: [-6, -30], chest: [6, -56], feet: [[12, -4], [-16, -4]], hands: [[26, -22], [20, -18]], head: 12 });
  const arch = (x, w, h, t) => f([[x - w, 222], [x - w * 0.8, 222 - h * 0.7], [x - w * 0.1, 222 - h], [x + w * 0.7, 222 - h * 0.74], [x + w, 222], [x + w * 0.62, 222], [x + w * 0.4, 222 - h * 0.6], [x - w * 0.1, 222 - h * 0.76], [x - w * 0.5, 222 - h * 0.56], [x - w * 0.62, 222]], t);
  return group(glow([[672, 214], [690, 176], [736, 150], [792, 142], [850, 150], [894, 176], [908, 216], [872, 222], [690, 219]], "#d9f1f4"), [[716, 222, 60, 9, -10, 0], [734, 223, 104, 11, -5, 1], [756, 223, 52, 9, 3, 2], [822, 224, 88, 11, 5, 0], [846, 225, 128, 12, 9, 1], [872, 227, 74, 10, 12, 2]].map(([x, y, h, w, b, c]) => spike(x, y, h, w, b, ICE[c])),
    katassah, T.far, T.body, T.near, arch(838, 13, 21, "#d9f1f4"), arch(864, 12, 18, "#bfe0ea"), D.far, D.body, D.near, f([[772, 222], [780, 212], [786, 222]], "#d9f1f4"), f([[800, 222], [804, 210], [812, 222]], "#bfe0ea"), strokes([[[802, 206], [808, 197]], [[812, 208], [822, 203]], [[796, 200], [794, 189]], [[816, 198], [824, 190]]], 1.8, "#ffffff"));
}
// The palace itself is one crystal, and it goes down into the black.
function crystal() {
  return group([[[700, 219], [738, 220], [726, 300], [712, 268]], [[738, 220], [784, 222], [774, 320], [748, 286]], [[784, 222], [836, 224], [820, 344], [796, 300]], [[836, 224], [884, 230], [874, 296], [850, 318]]].map((p, i) => group(flat(p, ["#2c5266", "#3a4d74", "#2f5d6c", "#3c4a6e"][i]), flat([p[0], [(p[0][0] + p[1][0]) / 2, p[0][1]], p[2], p[3]], ["#1c3442", "#253252", "#1e3c48", "#27304c"][i]))),
    f([[694, 219], [786, 216], [884, 226], [882, 233], [780, 227], [696, 227]], "#bfe6ee"));
}
// White spears of light over the eastern mountains.
function daybreak() {
  const o = [924, 268], frame = [[14, 14], [1386, 14], [1386, 330], [14, 330]];
  return group(times(6, (i) => { const a = -142 + i * 13, end = (d) => [o[0] + Math.cos(K.rad(a + d)) * 520, o[1] + Math.sin(K.rad(a + d)) * 520]; return glow(C.inside([o, end(-2.2), end(2.2)], frame), "#fff6dc"); }), S.pool(...o, 92, "#fff1c8", { rings: 3 }));
}

// The stair under the palace, three turns down into the dark, and the prison at the end of it.
function stair() {
  const flight = (a, b, n, w) => { const up = times(n, (i) => [[a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n], [a[0] + ((b[0] - a[0]) * (i + 1)) / n, a[1] + ((b[1] - a[1]) * (i + 1)) / n]]).flat(); return group(flat([[a[0], a[1] - w], ...up.slice(0, -1), [b[0], b[1]], [b[0], b[1] - w]], "#0b0d13"), strokes(times(n, (i) => [up[i * 2], up[i * 2 + 1]]), 1.8, "#8fb7c6"), strokes(times(n - 1, (i) => [up[i * 2 + 1], up[i * 2 + 2]]), 1.3, "#4d6b78")); };
  return group(flight([772, 236], [832, 284], 6, 17), flight([834, 284], [776, 336], 6, 17), hollow([[748, 342], [780, 338], [836, 342], [842, 392], [744, 394]], { back: "#1b1613", lip: ROCK.cut, seed: 8, by: 3, wide: 3, pools: [[826, 366, 44, LAMP.gold, 3]] }),
    C.person("damien-vryce", { state: "leather", x: 776, y: 393, scale: 0.46, fine: false, pose: "sit", hip: [0, -9], chest: [-5, -38], hands: [[20, -30], [16, -28]], light: "lamp", from: [1, -0.4], head: 12, empty: true, bare: true }), l([[784, 380], [790, 376]], 2, "#9fdcf2", [1, 0.2]),
    C.person("jenseny-kierstaad", { x: 812, y: 393, scale: 0.46, fine: false, flip: true, light: "lamp", from: [1, -0.4] }), times(8, (i) => l([[751 + i * 12, 342], [751 + i * 12, 393]], 1.1, "#7d8088", [1, 1])));
}

module.exports = { cliff, cave, canyon, roof, crystal, daybreak, stair };
