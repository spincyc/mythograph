// The north of "What the Water Shows": the sea gate, the harbor and the city of Mercia, and the Kierstaad keep.
// Citations: When True Night Falls.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./east-water");
const { f, flat, l, SHORE, LIGHT, STONE, CLAY, GREEN, WATER, sunk } = W;
const { group, times, dice, place } = K;
const { joined, strokes } = P;
const { GOLD, LAMP } = C.TINT;

// ---- small forms, many in one outline ----
const many = (rings, tint) => (rings.length ? flat(joined(rings), tint) : null);
const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y - h], [x, y - h]];

// ---- the gate of the inland sea ----
// Two peaks with a narrow gap between them, sheer granite on both sides, and forts with cannon (Ch. 4 and 6).
function gate() {
  const n = [[0, SHORE], [0, 372], [12, 346], [24, 362], [34, 392], [37, 430], [42, SHORE]], s = [[54, SHORE], [57, 436], [64, 404], [73, 386], [84, 408], [94, 440], [110, SHORE]];
  return group([n, s].map((p) => flat(p, "#a27a5f")), flat([[12, 346], [24, 362], [34, 392], [37, 430], [42, SHORE], [25, SHORE], [22, 420]], "#6f5049"), flat([[73, 386], [84, 408], [94, 440], [110, SHORE], [84, SHORE], [80, 440]], "#6f5049"),
    [[11, 350], [72, 388]].map(([x, y]) => flat([[x - 6, y + 4], [x - 6, y - 8], [x - 2, y - 8], [x - 2, y - 5], [x + 2, y - 5], [x + 2, y - 8], [x + 6, y - 8], [x + 6, y + 4]], STONE.pale)));
}

// ---- the city ----
// A tapestry of clay tiles, white stone and whitewashed brick on the lower slopes of a line of mountains, with fields in
// steps above it (Ch. 6, p. 115).
const SLOPE = [[118, SHORE], [132, 430], [160, 392], [186, 372], [230, 350], [370, 340], [420, 332], [470, 322], [520, 326], [566, 350], [606, 392], [634, 440], [648, SHORE]];
function hills() {
  return group(flat([[96, SHORE], [150, 392], [186, 344], [214, 330], [250, 340], [360, 344], [420, 322], [450, 290], [476, 250], [496, 262], [524, 218], [552, 246], [580, 292], [612, 330], [650, 420], [664, SHORE]], "#c98a56"),
    flat([[476, 250], [496, 262], [500, 330], [470, 330]], "#a96a48"), flat([[524, 218], [552, 246], [580, 292], [612, 330], [650, 420], [600, 400], [556, 340], [532, 300]], "#a96a48"),
    flat(SLOPE, "#d3b36c"), [[[420, 336], [470, 330], [524, 336], [570, 360]], [[410, 352], [470, 344], [530, 352], [590, 384]], [[150, 410], [180, 386], [220, 366]]].map((p) => l(p, 3, GREEN.light, [0.6, 0.6])));
}
function houses(x0, x1, seed) {
  const rnd = dice(seed), walls = [], shades = [], roofs = [], dark = [], windows = [];
  for (let row = 0; row < 6; row++) for (let x = x0 + rnd(0, 12); x < x1; x += rnd(15, 22)) {
    const y = SHORE - 74 + row * 15 + rnd(-3, 3), w = rnd(10, 16), h = rnd(9, 15);
    if (y - h < K.heightAt(SLOPE, x) + 4 || y - h < K.heightAt(SLOPE, x + w) + 4) continue;
    walls.push(quad(x, y, w * 0.6, h)); shades.push(quad(x + w * 0.6, y, w * 0.4, h)); roofs.push([[x - 1, y - h], [x + w * 0.3, y - h - 5.4], [x + w * 0.62, y - h]]); dark.push([[x + w * 0.62, y - h], [x + w * 0.3, y - h - 5.4], [x + w * 0.76, y - h - 5.4], [x + w + 1, y - h]]);
    windows.push(quad(x + w * 0.2, y - h * 0.3, 2.2, 3.6));
  }
  return group(many(walls, STONE.white), many(shades, STONE.mid), many(roofs, CLAY.light), many(dark, CLAY.mid), many(windows, CLAY.dark));
}
// The cathedral at the true center of the city, with gilded arches (Ch. 3, Ch. 8 and Ch. 30).
function cathedral(x, y, s) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]), arch = (cx, by, w, h) => [[cx - w, by], [cx - w, by - h * 0.55], [cx - w * 0.6, by - h * 0.82], [cx, by - h], [cx + w * 0.6, by - h * 0.82], [cx + w, by - h * 0.55], [cx + w, by]];
  const tower = (cx, w, h, cap) => group(flat(at(quad(cx - w, 0, w * 2, h)), STONE.white), flat(at(quad(cx + w * 0.2, 0, w * 0.8, h)), STONE.mid), flat(at([[cx - w * 1.15, -h], [cx, -h - cap], [cx + w * 0.2, -h]]), CLAY.light), flat(at([[cx + w * 0.2, -h], [cx, -h - cap], [cx + w * 1.15, -h]]), CLAY.dark), f(at(arch(cx - w * 0.2, -h * 0.62, w * 0.42, h * 0.24)), CLAY.dark), l(at([[cx, -h - cap + 1], [cx, -h - cap - 9]]), 1.6 * s, GOLD.leaf, [1, 0.4]));
  return group(tower(-30, 9, 66, 34), tower(30, 9, 66, 34), flat(at(quad(-24, 0, 48, 52)), STONE.pale), flat(at([[-24, -52], [0, -78], [6, -52]]), STONE.white), flat(at([[6, -52], [0, -78], [24, -52]]), STONE.mid), tower(0, 8, 92, 44), f(at(arch(0, 0, 13, 44)), GOLD.leaf), f(at(arch(0, 0, 9, 35)), CLAY.dark), f(at(arch(0, 0, 5, 25)), LAMP.white), [-17, 17].map((c) => f(at(arch(c, -6, 4, 26)), GOLD.leaf)), f(at(P.circle(0, -57, 5.4, 9)), GOLD.light));
}
// Thousands of sails in the one harbor that is truly sheltered (Ch. 6, p. 114).
function sails() {
  const rnd = dice(5), lit = [], dim = [], hulls = [];
  times(17, (i) => { const y = SHORE - 3 - (i < 8 ? 15 : 0) - rnd(0, 6), x = 104 + (i % 9) * 9 + rnd(-3, 3), h = rnd(14, 26); lit.push([[x, y - h], [x + 7, y - 5], [x, y - 4]]); dim.push([[x - 1, y - h * 0.9], [x - 1, y - 4], [x - 6, y - 5]]); hulls.push([[x - 7, y - 3], [x + 8, y - 3], [x + 5, y], [x - 5, y]]); });
  return group(many(dim, STONE.mid), many(lit, "#fffaf0"), many(hulls, CLAY.dark));
}
// After the Matria is dead: Toshida in white and gold, on a horse the color of champagne with a white mane (Ch. 49, p. 635).
function rider(x, y, s) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]), H = { lit: "#ecd3a2", mid: "#c9a873", dark: "#8f7148", mane: "#fffaf0" };
  const leg = (p, t) => flat(at(p), t);
  return group(leg([[-20, -30], [-12, -30], [-14, -14], [-10, 0], [-15, 0], [-20, -13]], H.dark), leg([[12, -30], [20, -30], [26, -22], [20, -10], [16, -11], [20, -20]], H.dark),
    f(at([[-32, -40], [-38, -28], [-42, -8], [-36, -14], [-30, -30]]), H.mane), f(at([[-30, -44], [-20, -49], [0, -47], [14, -50], [22, -62], [27, -74], [32, -78], [34, -72], [44, -62], [45, -57], [39, -55], [31, -58], [27, -46], [23, -36], [10, -29], [-10, -29], [-22, -28], [-31, -34]]), H.lit), f(at([[-30, -34], [-20, -36], [6, -34], [24, -40], [23, -36], [10, -29], [-10, -29], [-22, -28]]), H.mid),
    leg([[-30, -36], [-20, -34], [-25, -16], [-23, 0], [-29, 0], [-31, -16]], H.lit), leg([[14, -36], [22, -36], [20, -18], [22, 0], [16, 0], [14, -17]], H.lit), f(at([[28, -76], [22, -70], [14, -54], [10, -44], [18, -48], [25, -60]]), H.mane), flat(at(P.circle(35, -66, 1.3, 5)), "#2a1a12"),
    f(at([[-10, -50], [-6, -76], [4, -80], [10, -72], [9, -50], [12, -28], [6, -20], [0, -30], [-2, -48]]), STONE.white), f(at([[-10, -50], [-6, -76], [-10, -72], [-20, -46], [-24, -30], [-12, -36]]), GOLD.leaf), l(at([[3, -80], [6, -64], [5, -50]]), 2.6 * s, GOLD.leaf, [1, 1]), leg([[2, -26], [9, -26], [12, -14], [4, -14]], "#4a2f21"),
    f(at([[-1, -80], [-3, -90], [2, -97], [8, -95], [10, -89], [11.6, -86], [9, -80], [5, -78]]), "#6b432b"), f(at([[-3, -86], [-4, -94], [2, -99], [9, -96], [6, -93], [1, -91]]), "#1d1412"), f(at([[6, -76], [22, -88], [32, -98], [35, -95], [26, -83], [9, -69]]), STONE.pale), flat(at(P.circle(35, -99, 2.6, 6)), "#6b432b"));
}
// The pyre on its platform of stone; the stake has burned and nobody is on it any more. The square is black with people.
function pyre(x, y, s) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]);
  return group(f(at([[-6, -40], [-14, -70], [2, -96], [-6, -124], [14, -108], [22, -78], [12, -44]]), "#8a5a4c"), flat(at([[-20, 0], [-18, -12], [18, -12], [20, 0]]), STONE.dark), l(at([[0, -12], [1, -50]]), 3 * s, "#2a1712", [1, 1]), f(at(P.flame(0, -11, 34, 40, 4)), "#e0572a"), f(at(P.flame(2, -11, 22, 28, 2)), "#ffb03e"), f(at(P.flame(0, -11, 11, 16, 1)), "#fff0bc"));
}
// The great square of the city.
const square = () => group(flat([[516, SHORE], [528, 412], [646, 412], [654, SHORE]], "#a96a48"), flat([[516, SHORE], [520, 456], [650, 456], [654, SHORE]], "#8a5a4c"));
function crowd(x0, x1, y, tint, seed) {
  const rnd = dice(seed), pts = [[x0, y]];
  for (let x = x0; x < x1; x += rnd(6.5, 8.5)) { const h = rnd(13, 18); pts.push([x, y - h + 6], [x + 1.6, y - h + 4.6], [x + 1.4, y - h + 1], [x + 3.2, y - h - 1], [x + 5, y - h + 1], [x + 4.6, y - h + 4.6], [x + 6.4, y - h + 6]); }
  return flat([...pts, [x1, y]], tint);
}

// ---- under the city ----
// A clearing in the forest outside the wall: a low granite boulder, a steel ring, a chain, and a girl of twelve in a
// woolen smock (Ch. 3, pp. 62 to 65). Every city of the north keeps children for this (Ch. 10, p. 158).
const CHILD = { stands: {}, s: 0.72, w: [15, 11.4, 12.4], arm: 0.8, thigh: 0.74, woman: true, skin: ["#c69a75", "#8a664b"], hair: "#3a2820", sheen: "#6d4c39", style: "straight", face: "soft", top: "#d8cdb6", hose: "bare", boot: null, high: 0, tail: 0.7, flare: 3, wide: 0.6 };
const fir = (x, h, w) => [[x, SHORE - h], ...times(4, (i) => [[x + w * (0.34 + i * 0.2), SHORE - h * (0.74 - i * 0.22)], [x + w * (0.16 + i * 0.12), SHORE - h * (0.7 - i * 0.22)]]).flat(), [x + w * 0.5, SHORE], [x - w * 0.5, SHORE], ...times(4, (i) => [[x - w * (0.16 + (3 - i) * 0.12), SHORE - h * (0.04 + i * 0.22)], [x - w * (0.34 + (3 - i) * 0.2), SHORE - h * (0.08 + i * 0.22)]]).flat()];
function bait() {
  const trees = [[432, 150, 40], [458, 214, 46], [486, 250, 50], [600, 238, 50], [628, 176, 44], [650, 120, 36]], x = 545;
  const steel = "#b9c6cc";
  return sunk(group(many([[418, 120, 34], [474, 196, 44], [612, 200, 46], [642, 146, 38]].map((t) => fir(...t)), "#12282b"), flat([[x - 62, SHORE], [x + 26, SHORE - 152], [x + 34, SHORE - 152], [x + 74, SHORE]], "#2c4f58"), flat([[x - 44, SHORE], [x + 26, SHORE - 152], [x + 34, SHORE - 152], [x + 40, SHORE]], "#4b7a84"), f(P.crescent(x + 14, SHORE - 146, 15, 0.3), "#dfe8e4"), many(trees.map((t) => fir(...t)), "#050b0d"),
    f([[x + 2, SHORE], [x + 6, SHORE - 20], [x + 20, SHORE - 30], [x + 38, SHORE - 27], [x + 48, SHORE - 12], [x + 50, SHORE]], "#8b9a9c"), f([[x + 24, SHORE], [x + 26, SHORE - 26], [x + 38, SHORE - 27], [x + 48, SHORE - 12], [x + 50, SHORE]], "#4f5f64"),
    C.person(CHILD, { x: x - 18, y: SHORE - 1, scale: 1.24, flip: true, light: "moon", from: [-0.2, -1], hip: [2, -9], chest: [-4, -38], feet: [[30, -4], [25, -4]], hands: [[14, -30], [9, -27]], head: 24, fine: false }),
    [[606, 34], [622, 30]].map(([a, h]) => f([[a - 7, SHORE], [a - 8, SHORE - h * 0.7], [a - 3, SHORE - h], [a + 3, SHORE - h], [a + 7, SHORE - h * 0.7], [a + 8, SHORE]], "#050b0d")), P.glow(P.circle(614, SHORE - 14, 11, 10), LAMP.gold), flat(quad(611.6, SHORE - 9, 5, 8), LAMP.light),
    l([[x - 34, SHORE - 5], [x - 22, SHORE - 1.6], [x - 4, SHORE - 3], [x + 8, SHORE - 12], [x + 14, SHORE - 19]], 2.6, steel, [1, 1]), l([...P.circle(x + 17, SHORE - 22, 4.6, 9), [x + 21.6, SHORE - 22]], 2.2, steel, [1, 1])), 1);
}

// ---- the keep of the Protector ----
// A house on top of a steep granite cliff over a white beach, and a garden of glass at the edge (Ch. 5, p. 90; Ch. 15, p. 203).
const CLIFF = [[652, SHORE], [660, 420], [668, 372], [664, 330], [676, 306], [752, 300], [766, 318], [764, 372], [776, 430], [784, SHORE]];
function keep() {
  const glass = times(7, (i) => { const x = 676 + i * 5.4, h = 12 + ((i * 7) % 5) * 4; return [[x, 304], [x - 2.6, 304 - h * 0.6], [x, 304 - h], [x + 2.6, 304 - h * 0.6]]; });
  return group(flat(CLIFF, "#9a7a68"), flat([[752, 300], [766, 318], [764, 372], [776, 430], [784, SHORE], [752, SHORE], [748, 390]], "#6d5150"), flat([[652, SHORE], [660, 420], [668, 372], [664, 330], [676, 306], [690, 306], [682, 360], [676, 420], [674, SHORE]], "#c39d7c"), f([[618, SHORE], [650, 468], [700, 470], [676, SHORE]], STONE.white),
    flat([[714, 304], [714, 236], [718, 236], [718, 230], [724, 230], [724, 236], [730, 236], [730, 252], [752, 252], [752, 246], [757, 246], [757, 252], [762, 252], [762, 306]], STONE.pale), flat([[742, 304], [742, 252], [752, 252], [752, 246], [757, 246], [757, 252], [762, 252], [762, 306]], STONE.dark), flat([[724, 230], [724, 236], [730, 236], [730, 304], [722, 304], [722, 230]], STONE.dark), many([quad(717, 262, 4, 8), quad(735, 276, 4, 8), quad(748, 276, 4, 8)], "#5a2f2a"),
    many(glass, "#dff4ee"), many(glass.map((g) => [g[0], g[2], g[3]]), "#8fc9c9"), l([[668, 306], [714, 304]], 3, STONE.white, [1, 1]));
}
const ROOM = [[674, SHORE - 8], [672, 412], [680, 392], [716, 384], [750, 390], [758, 412], [758, SHORE - 8]];
// Deep in the keep, in a chamber with no windows, her father opens his arms (Ch. 5, pp. 92 to 95).
const HOME = { ...C.LOOKS["jenseny-kierstaad"], style: "straight", top: "#a8443f", hose: "#a8443f", tail: 0.86, flare: 4, torn: false, ragged: false, boot: "#3b2a28" };
const FATHER = { s: 1, w: [25, 18, 17], skin: ["#b98f6c", "#7d5d45"], hair: "#2a1f1c", sheen: "#594338", style: "cropped", face: "strong", beard: null, top: "#8a6a2f", hose: "#4a3428", boot: "#2b1d18", tail: 0.62, flare: 4, wide: 0.6, belt: "#3a251c", collar: "#e9d9bd", stands: {} };
const girl = () => C.person(HOME, { x: 691, y: SHORE - 10, scale: 0.84, light: "lamp", from: [1, -0.6], hands: [[17, -66], [13, -62]], head: -10, fine: false });
function room() {
  return group(f(ROOM, "#5a3320"), f([[682, SHORE - 8], [682, 416], [692, 398], [716, 392], [742, 397], [750, 416], [750, SHORE - 8]], "#a0612f"), f([[694, SHORE - 8], [696, 424], [714, 404], [734, 420], [738, SHORE - 8]], "#d9964a"), flat(quad(674, SHORE - 6, 84, 4), "#3b2113"),
    C.person(FATHER, { x: 732, y: SHORE - 10, scale: 0.84, flip: true, light: "lamp", from: [-0.6, -0.8], hands: [[27, -62], [25, -56]], head: 8, chest: [2, -82], fine: false }), girl());
}
// What the Light shows her in the same place: something on four legs, eyes like black pits, and in its teeth a rag of
// her father's coat (Ch. 5, pp. 95 and 96).
function beast(x, y, s) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]), B = { black: "#050507", mid: "#101a24", lit: "#4c636a" }, g = (p, t) => flat(at(p), t);
  return group(g([[40, -44], [54, -52], [66, -74], [62, -46], [46, -32]], B.black), g([[-16, -32], [-6, -32], [-8, -14], [-2, 0], [-16, 0], [-20, -12]], B.black), g([[30, -30], [42, -30], [48, -15], [42, 0], [30, 0], [37, -13]], B.black),
    g([[-30, -56], [-22, -68], [-12, -60], [-4, -72], [4, -60], [12, -68], [20, -56], [30, -60], [42, -46], [40, -28], [20, -24], [-4, -22], [-20, -22], [-30, -30]], B.mid), g([[-30, -56], [-22, -68], [-12, -60], [-4, -72], [4, -60], [12, -68], [20, -56], [30, -60], [42, -46], [22, -48], [0, -52], [-20, -48]], B.lit),
    g([[-28, -34], [-14, -28], [-22, -12], [-20, 0], [-36, 0], [-32, -14]], B.mid), g([[18, -30], [36, -32], [36, -14], [26, 0], [12, 0], [22, -13]], B.mid), many([[-36, 0], [-31, 0], [-26, 0], [12, 0], [17, 0], [22, 0]].map(([a]) => at([[a, -4], [a + 4, -4], [a - 2, 4]])), "#f2ead2"),
    g([[-60, -46], [-34, -44], [-26, -30], [-36, -20], [-54, -24], [-46, -32]], "#1a0c0a"), g([[-62, -40], [-46, -40], [-40, -34], [-42, -16], [-48, -4], [-54, -12], [-60, 0], [-66, -14]], "#a8803a"), g([[-62, -40], [-52, -40], [-54, -22], [-56, -8], [-60, 0], [-66, -14]], "#6d4f24"),
    g([[-66, -48], [-62, -56], [-48, -62], [-42, -74], [-34, -64], [-24, -62], [-20, -44], [-28, -34], [-38, -42], [-54, -42]], B.mid), g([[-62, -56], [-48, -62], [-42, -74], [-34, -64], [-40, -56], [-54, -52]], B.lit), g([[-56, -24], [-38, -24], [-26, -34], [-24, -24], [-38, -16], [-54, -18]], B.mid),
    many([[-64, -44], [-56, -43], [-48, -42]].map(([a, b]) => at([[a, b], [a + 5, b], [a + 2, b + 10]])), "#fbf3e2"), many([[-54, -23], [-46, -23]].map(([a, b]) => at([[a, b], [a + 5, b], [a + 2.4, b - 8]])), "#fbf3e2"), g([[-54, -51], [-46, -56], [-38, -53], [-45, -47]], "#d8502f"), g([[-51, -51], [-46, -54], [-41, -52], [-46, -49]], "#050507"));
}
function shown() {
  return group(sunk(keep(), 0.22), W.deeper(CLIFF, 548), sunk(f(ROOM, "#5f8f98"), 0.22), sunk(group(f([[682, SHORE - 8], [680, 416], [692, 396], [716, 390], [744, 396], [752, 416], [752, SHORE - 8]], "#27505a"), flat(quad(674, SHORE - 6, 84, 4), "#070d11"), beast(741, SHORE - 10, 0.66)), 1), sunk(girl(), 0.62));
}

module.exports = { gate, hills, houses, cathedral, sails, rider, pyre, square, crowd, bait, keep, room, girl, beast, shown, many, quad };
