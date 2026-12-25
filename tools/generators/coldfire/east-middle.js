// The middle of "What the Water Shows": the green shore with a grave, the valley of the Terata, and Esperanova.
// Citations: When True Night Falls.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./east-water");
const { many, quad } = require("./east-north");
const { f, flat, l, SHORE, LIGHT, STONE, CLAY, GREEN, WATER, sunk } = W;
const { group, times, dice } = K;
const { strokes } = P;
const { GOLD, LAMP } = C.TINT;

// ---- the green shore ----
// A mile or more down the coast from the burned keep, among green trees (Ch. 49, pp. 632 and 633). Damien kneels, and
// Tarrant's hand is on his shoulder.
const crown = (x, y, r) => K.rough(K.ring(x, y, r, r * 0.86, 11), 0.1, x);
function grave() {
  const trees = [[790, 398, 24], [812, 378, 26], [838, 392, 22]];
  return group(flat([[770, SHORE], [784, 462], [812, 456], [846, 462], [862, SHORE]], GREEN.mid), many(trees.map(([x, y]) => [[x - 2.4, 466], [x - 1.4, y], [x + 1.4, y], [x + 2.4, 466]]), "#5a3a2b"),
    trees.map(([x, y, r]) => [f(crown(x, y, r), GREEN.mid), f(crown(x - r * 0.28, y - r * 0.24, r * 0.62), GREEN.light)]),
    f([[788, 467], [792, 459], [801, 456], [811, 458], [816, 467]], "#5a3a2b"), f([[790, 462], [796, 457], [804, 456], [800, 462]], GREEN.light),
    C.person(DAMIEN, { x: 827, y: 467, scale: 0.46, flip: true, light: "day", from: [0.6, -1], hip: [-2, -28], chest: [2, -60], feet: [[13, -4], [-22, -4]], knees: [1, 1], hands: [[12, -58], [11, -55]], head: 22, fine: false }),
    C.person("gerald-tarrant", { state: "silk", x: 844, y: 468, scale: 0.46, flip: true, light: "moon", from: [0.6, -1], hands: [[25, -66], [-3, -50]], head: 12, fine: false }));
}
// He has let his beard grow on the way (Ch. 32, p. 418).
const DAMIEN = { ...C.LOOKS["damien-vryce"], beard: "#6d4d32", top: "#7a5236", collar: "#b79a6c", tail: 0.32 };

// ---- the valley of the Terata ----
// A deep crease with steep walls, filled with white mist, and in the lake an island of boulders and crooked trees (Ch. 22).
const PEAK = [896, 440];
function valley() {
  const R = { lit: "#c39d7c", mid: "#9a7a68", dark: "#6d5150" };
  return group(flat([[830, SHORE], [834, 408], [844, 352], [854, 312], [866, 306], [874, 318], [872, 350], [880, 372], [878, 410], [890, SHORE]], R.mid), flat([[854, 312], [866, 306], [874, 318], [872, 350], [880, 372], [878, 410], [890, SHORE], [876, SHORE], [868, 400], [866, 352]], R.dark), flat([[904, SHORE], [916, 404], [912, 372], [924, 344], [922, 306], [936, 286], [950, 292], [960, 326], [964, 384], [974, SHORE]], R.mid), flat([[904, SHORE], [916, 404], [912, 372], [924, 344], [922, 306], [936, 286], [934, 340], [926, 380], [930, SHORE]], R.lit), flat([[950, 292], [960, 326], [964, 384], [974, SHORE], [956, SHORE], [952, 380], [946, 330]], R.dark),
    flat([[842, 360], [852, 312], [864, 300], [878, 316], [868, 322], [860, 330]], GREEN.mid), flat([[920, 310], [934, 280], [952, 288], [964, 332], [950, 316], [938, 312]], GREEN.mid),
    [[862, 402, 26, 10], [896, 392, 40, 13], [936, 404, 32, 11], [876, 422, 40, 14], [922, 428, 44, 14]].map(([x, y, a, b]) => f(K.ring(x, y, a, b, 14), y > 415 ? "#f4e6d0" : "#dcc3ae")), flat([[838, 430], [966, 430], [968, SHORE], [838, SHORE]], "#f4e6d0"));
}
// Black obsidian, the crude shape of a man with his arms held out, large faceted eyes like a fly's (Ch. 23, p. 299).
function idol(dead) {
  const [x, y] = PEAK, g = dead ? ["#0b0f14", "#36525b", "#8fc4c0"] : ["#15131b", "#453c58", "#c9b7d9"], half = (s) => [[0, -64], [s * 12, -63], [s * 22, -62], [s * 50, -80], [s * 59, -76], [s * 57, -66], [s * 48, -62], [s * 24, -44], [s * 17, -24], [s * 23, 16], [s * 8, 16], [s * 3, -8], [0, -10]].map(([a, b]) => [x + a, y + b]);
  return group(flat(half(1), g[0]), flat(half(-1), g[1]), flat([[x, y - 58], [x - 13, y - 64], [x - 15, y - 82], [x - 7, y - 92], [x + 7, y - 92], [x + 15, y - 82], [x + 13, y - 64]], g[0]),
    [-1, 1].map((s) => { const c = [x + s * 9, y - 78], rim = times(6, (i) => [c[0] + Math.cos(K.rad(i * 60 + 8)) * 8, c[1] + Math.sin(K.rad(i * 60 + 8)) * 9.4]); return [flat(rim, g[2]), strokes(times(3, (i) => [rim[i], rim[i + 3]]), 1.1, g[0])]; }));
}
const rocks = () => group(f([[848, SHORE], [854, 468], [866, 460], [878, 454], [892, 450], [908, 452], [922, 458], [938, 460], [950, 470], [956, SHORE]], "#6d5a63"), f([[878, 454], [892, 450], [908, 452], [902, 464], [884, 466]], "#a08a8c"), f([[938, 460], [950, 470], [956, SHORE], [936, SHORE], [930, 468]], "#463a47"),
  strokes([[[858, 466], [853, 444]], [[854, 450], [846, 440]], [[855, 452], [861, 436]], [[948, 468], [952, 446]], [[951, 452], [960, 440]], [[951, 450], [945, 436]]], 2.2, "#2a3f36"));
// Children in war paint, with spears, dancing in a ring and touching the stone (Ch. 23, pp. 299 to 301).
const YOUNG = { s: 0.72, w: [17, 12, 13], arm: 0.8, thigh: 0.76, skin: ["#c98f62", "#8d5d3e"], style: "matted", headScale: 1.24, face: "soft", tail: 0.3, ragged: true, stands: {} };
const KIDS = [["#e9d9bd", "#8b6540", "cropped", 862, 1, [22, -82], [4, -92], 0], ["#a8443f", "#1d1412", "matted", 880, 1, [22, -86], [-13, -70], 1], ["#5f8f98", "#c98a4a", "cropped", 913, -1, [21, -86], [-12, -74], 0], ["#d9a94e", "#5b3a20", "matted", 933, -1, [24, -78], [-14, -82], 1]];
function dance() {
  return group(KIDS.map(([top, hair, style, x, s, a, b, up], i) => C.person({ ...YOUNG, style, top, hose: "#4a3428", hair, sheen: hair }, { x, y: i % 3 ? 465 : 474, scale: 0.62, flip: s < 0, light: "fire", from: [0.4, -1], hip: [0, -46], chest: [3, -78], feet: up ? [[13, -16], [-5, -4]] : [[8, -4], [-13, -12]], knees: [1, 1], hands: [a, b], head: -12, fine: false, hold: i % 2 ? undefined : { far: ["spear", -24, 70] } })));
}
// Seen as they are, most of them are men and women who grew old and ill there and never knew it (Ch. 27).
const OLD = { s: 0.92, w: [13, 9, 9], arm: 0.56, thigh: 0.54, skin: ["#b9c4bd", "#6a7f80"], hair: "#dfe8e4", sheen: "#ffffff", style: "matted", face: "fine", top: "#4c636a", hose: "#30454e", tail: 0.4, ragged: true, torn: true, stands: {} };
function old() {
  return group([[862, 1], [881, 1], [912, -1], [933, -1]].map(([x, s], i) => C.person({ ...OLD, beard: i % 2 ? "#dfe8e4" : null }, { x, y: i % 3 ? 465 : 474, scale: 0.56, flip: s < 0, light: "moon", from: [-0.4, -1], hip: [-6, -40], chest: [9, -64], feet: [[5, -4], [-9, -4]], hands: i % 2 ? [[22, -30], [16, -26]] : [[20, -46], [8, -34]], head: 34, fine: false, hold: i % 2 ? undefined : { near: ["spear", 4, 58] } })));
}

// ---- Esperanova ----
// A ridge two hundred feet high, a waterfall that comes down in steps, a crescent of lights at the foot (Ch. 29). The sunset
// is rose and mauve with the gold of the Core in it (Ch. 30).
const RIDGE = [[944, SHORE], [956, 356], [966, 322], [990, 312], [1024, 318], [1040, 344], [1046, 400], [1056, SHORE]];
function ridge() {
  return group(flat(RIDGE, "#8f5a58"), flat([[944, SHORE], [956, 356], [966, 322], [990, 312], [984, 360], [970, 410], [962, SHORE]], "#b8765f"), flat([[1024, 318], [1040, 344], [1046, 400], [1056, SHORE], [1036, SHORE], [1030, 380]], "#5f3e4e"),
    flat([[1008, 315], [1018, 316], [1016, 344], [1024, 348], [1021, 380], [1030, 386], [1028, 440], [1008, 440], [1012, 388], [1004, 384], [1008, 350], [1002, 346]], "#f4e6d0"), flat([[1014, 316], [1018, 316], [1016, 344], [1024, 348], [1021, 380], [1030, 386], [1028, 440], [1020, 440], [1021, 390], [1014, 384], [1017, 350], [1011, 346]], "#cfa9a0"));
}
// The village lay on their way in the Protectorates, and everything in it was dead (Ch. 16 and 17). Dark doors, no smoke.
function village() {
  return group([[784, 24, 26], [806, 30, 38], [834, 24, 24]].map(([x, w, h]) => [flat(quad(x, SHORE - 6, w, h), "#5f767a"), flat(quad(x + w * 0.62, SHORE - 6, w * 0.38, h), "#30454e"), flat([[x - 3, SHORE - 6 - h], [x + w * 0.4, SHORE - 18 - h], [x + w * 0.62, SHORE - 6 - h]], "#30454e"), flat([[x + w * 0.62, SHORE - 6 - h], [x + w * 0.4, SHORE - 18 - h], [x + w * 0.7, SHORE - 18 - h], [x + w + 3, SHORE - 6 - h]], "#1c2d36"), flat([[x + w * 0.16, SHORE - 6], [x + w * 0.16, SHORE - 21], [x + w * 0.46, SHORE - 21], [x + w * 0.46, SHORE - 6]], "#050b0d"), flat([[x + w * 0.16, SHORE - 6], [x + w * 0.16, SHORE - 21], [x - w * 0.02, SHORE - 18], [x - w * 0.02, SHORE - 3]], "#8fa3a2")]), flat([[776, SHORE], [782, SHORE - 7], [862, SHORE - 7], [868, SHORE]], "#22343c"));
}
function town() {
  const rnd = dice(8), homes = times(13, (i) => [948 + i * 7.6 + rnd(-2, 2), SHORE - rnd(1, 20) - (i % 3) * 5, rnd(6, 9), rnd(7, 11)]);
  return group(many(homes.map(([x, y, w, h]) => [[x, y], [x + w, y], [x + w, y - h], [x + w / 2, y - h - 4], [x, y - h]]), "#5a3a44"), many(homes.map(([x, y, w, h]) => quad(x + w * 0.34, y - h * 0.4, 2.6, 3)), LAMP.light));
}
// A little church of faded brick on a narrow lot, an iron fence, and few windows of colored glass (Ch. 30, pp. 395 to 397).
function church(sunken) {
  const f = flat, x = 996, y = SHORE, b = sunken ? ["#e8a05c", "#b8663c", "#6d3426"] : ["#d99a72", "#b06a50", "#6d3f3a"], win = (cx, by, w, h) => [[cx - w, by], [cx - w, by - h * 0.6], [cx, by - h], [cx + w, by - h * 0.6], [cx + w, by]];
  return group(sunken && [[72, "#7a4a24"], [54, "#c9833a"]].map(([r, t]) => P.glow(K.arc(x, y, r * 0.86, r * 1.5, 180, 360, 18), t)), f([[x - 20, y], [x - 20, y - 42], [x, y - 62], [x + 20, y - 42], [x + 20, y]], b[0]), f([[x + 6, y], [x + 6, y - 56], [x + 20, y - 42], [x + 20, y]], b[1]), l([[x - 23, y - 40], [x, y - 64], [x + 23, y - 40]], 3.4, b[2], [1, 1]), f([[x - 6, y - 56], [x - 6, y - 76], [x, y - 90], [x + 6, y - 76], [x + 6, y - 56]], b[0]), f([[x + 1, y - 58], [x + 1, y - 88], [x + 6, y - 76], [x + 6, y - 56]], b[1]), f(win(x, y - 66, 2.6, 10), b[2]),
    f(win(x, y, 6, 20), b[2]), f(win(x, y, 3.6, 15), LAMP.white), [[-13, "#3f7f93"], [13, "#c8503c"]].map(([a, t]) => f(win(x + a, y - 14, 3, 15), sunken ? LAMP.white : t)), f(P.circle(x, y - 34, 5, 9), sunken ? LAMP.white : GOLD.light), l([[x - 5, y - 34], [x + 5, y - 34]], 1.2, b[2], [1, 1]), l([[x, y - 39], [x, y - 29]], 1.2, b[2], [1, 1]),
    strokes([...times(5, (i) => [[x - 40 + i * 4.4, y], [x - 40 + i * 4.4, y - 14]]), ...times(5, (i) => [[x + 23 + i * 4.4, y], [x + 23 + i * 4.4, y - 14]]), [[x - 42, y - 10], [x - 21, y - 10]], [[x + 21, y - 10], [x + 43, y - 10]]], 1.6, sunken ? "#1b0f0a" : "#2a1b22"));
}

// ---- in the water ----
const island = () => group(sunk(valley(), 0.2), sunk(group(flat([[842, SHORE], [848, 424], [868, 392], [896, 380], [924, 392], [946, 424], [954, SHORE]], WATER.pale), rocks()), 0.55), sunk(group(idol(true), old()), 1));
const clean = () => group(sunk(group(ridge(), town()), 0.2), W.deeper(RIDGE, 545), sunk(church(true), 1));
const dead = () => sunk(village(), 1);

module.exports = { grave, valley, idol, rocks, dance, ridge, town, church, island, clean, village: dead, DAMIEN };
