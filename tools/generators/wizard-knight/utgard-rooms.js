// The rooms of the keep, each with its small light and the people who are there when the
// scene happens. Who is where was read out of the chapters: Able comes only to Thiazi's rooms.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GOLD, MADDER, OPAL, STEEL, VELLUM, INK } = require("./common");
const { Z, ROOMS, ROOM, STONE, SNOW, FROST, mix, f, F, dim, lamp, flame, room, shorn } = require("./utgard-castle");
const { watcher, shapeOf } = require("./utgard-yard");
const { group, times, box, shade } = K;
const { strokes, pen } = P;

const who = (id, x, y, o = {}) => C.person(id, { x, y, scale: Z, ...o });
const WOOD = { face: "#4a3a45", dark: "#30263a", light: "#6d5458" }; // giants' furniture by night
const lines = (pairs, w, tint) => strokes(pairs, w, tint), strokesOf = (pairs, tint) => strokes(pairs, 1.6, tint);
const candle = (x, y) => group(f(box(x - 1.6, y - 8, 3.2, 8), VELLUM.page), flame(x, y - 7, 8));
const plank = (x, y, w, h, tint = WOOD.face) => group(F(box(x, y, w, h), tint), f(box(x, y, w, 2.4), shade(tint, 1.4)));
const fire = (x, y, w, h) => group([[-0.3, 0.7, -2], [0.28, 0.76, 2], [0, 1, 0]].map(([u, k, l], i) => f(P.flame(x + w * u, y, w * 0.5, h * k, l), i < 2 ? "#e8661f" : "#ff9a35")), f(P.flame(x, y, w * 0.26, h * 0.55), "#ffe9a8"));
const tallDoor = (x, y, w, h, tint) => group(F(box(x, y - h, w, h), tint), lines([[[x + w * 0.33, y - h + 3], [x + w * 0.33, y - 2]], [[x + w * 0.66, y - h + 3], [x + w * 0.66, y - 2]]], 1, shade(tint, 0.6)), f(P.circle(x + w * 0.84, y - h * 0.52, 1.8, 6), GOLD.dark));

// The turret room: the frame is empty, and the man who was in it comes in at the door.
function turret() {
  const [x, y, w, h] = ROOMS.turret, floor = y + h - 6, bent = { ...C.POSES.walk, hip: [-4, -45], chest: [7, -68], tilt: 10 };
  return group(room(x, y, w, h, { seed: 3, high: 26 }), f(box(x + 16, y + 40, 46, h - 56), "#080c20"), lines([[[x + 62.6, y + 40], [x + 62.6, y + h - 17]], [[x + 15.4, y + 40], [x + 15.4, y + h - 17]]], 3, WOOD.light),
    lamp(x + 100, y + 108, 46, { rings: 3, within: ROOMS.turret }), F(box(x + 70, y + 36, 34, 58), GOLD.old), f(box(x + 74, y + 40, 26, 50), "#3a3f5c"), f([[x + 74, y + 74], [x + 88, y + 68], [x + 100, y + 76], [x + 100, y + 90], [x + 74, y + 90]], "#575a72"),
    shapeOf("thiazi", x + 87, y + 90, {}, "#e9dfc6", 0.19), dim(who("thiazi", x + 38, floor + 2, { pose: bent }), 0.18),
    plank(x + 70, floor - 34, 40, 5), lines([[[x + 74, floor - 30], [x + 73, floor + 3]], [[x + 106, floor - 30], [x + 107, floor + 3]]], 4, WOOD.dark), candle(x + 103, floor - 34), C.mani({ x: x + 84, y: floor - 34, scale: 0.42 }),
    F([[x + 116, floor + 4], [x + 116, floor - 30], [x + w - 1, floor - 30], [x + w - 1, floor + 4]], "#5d3a4c"), F([[x + 112, floor - 28], [x + 114, floor - 37], [x + 134, floor - 39], [x + w - 1, floor - 38], [x + w - 1, floor - 26]], VELLUM.page), f([[x + 138, floor - 37], [x + 141, floor - 48], [x + w - 1, floor - 49], [x + w - 1, floor - 37]], VELLUM.white),
    who("toug", x + 127, floor - 24.4, { flip: true, pose: "sit" }));
}

// The great hall, which could hold a village with its gardens and fields. The giants sit in the
// smoke of the fire, the king on his two steps, and the gifts come in across the bare floor.
// Whoever stands farther in is smaller: far(y) is the scale of somebody whose feet are at y.
const SMOKE = { wall: "#24141b", side: "#180e17", top: "#110a13", floor: "#36201f" };
const far = (y) => 0.00245 * (y - 400);
function hall() {
  const [x, y, w, h] = ROOMS.hall, b = y + h, back = b - 104, hx = x + 176, seat = { hip: [0, -34], chest: [-1, -62], legs: [[[20, -33], [22, -3]], [[14, -31], [13, -3]]], hands: [[26, -44], [13, -42]] };
  const at = (id, px, py, o = {}) => C.person(id, { x: px, y: py, scale: far(py), ...o }), sitter = (id, px, py, tint) => watcher(id, px, py, { tint, eyes: "#ffcf8a", scale: far(py), pose: { ...seat, hands: [[24, -52], [18, -50]] } });
  const flipped = (id, px, py, tint) => watcher(id, px, py, { tint, eyes: "#ffcf8a", scale: far(py), pose: seat }), plankOf = (px, py, pw) => group(f(box(px, py, pw, 5), "#6b4226"), f(box(px, py + 5, pw, 3), "#2a1714"), f(P.joined([box(px + 3, py + 8, 3, 18), box(px + pw - 6, py + 8, 3, 18)]), "#20130f"));
  const mule = (px, py) => { const s = far(py) * 0.8; return group(C.horse({ pose: "stand", coat: "#5f4a40", mane: "#33251f", x: px, y: py, scale: s }), F([[px - 34 * s, py - 62 * s], [px - 38 * s, py - 104 * s], [px - 26 * s, py - 122 * s], [px + 8 * s, py - 122 * s], [px + 22 * s, py - 104 * s], [px + 18 * s, py - 62 * s]], "#b58a4e"), lines([[[px - 8 * s, py - 122 * s], [px - 8 * s, py - 62 * s]], [[px - 37 * s, py - 94 * s], [px + 21 * s, py - 94 * s]]], 1.6, "#6d3b2a")); };
  return group(room(x, y, w, h, { seed: 5, deep: 50, high: 34, low: 104, tints: SMOKE }),
    // rafters
    f(P.joined([[6, 3, 7], [24, 15, 5.4], [40, 26, 4]].map(([d, t, k]) => box(x + d, y + t, w - 2 * d, k)).concat([0.16, 0.38, 0.62, 0.84].map((t) => [[x + w * t - 3, y + 3], [x + w * t + 4, y + 3], [x + 42 + (w - 84) * t, y + 30], [x + 39 + (w - 84) * t, y + 30]]))), "#2b1a20"),
    // the light of the fire on the wall and across the floor
    P.facet([[x + 6, b - 20], [x + 4, y + 120], [x + 30, y + 78], [x + 92, y + 56], [x + 150, y + 46], [x + 214, y + 48], [x + 280, y + 86], [x + 306, back], [x + 52, back]], "#5a2d22"), P.facet([[x + 60, back], [x + 72, y + 118], [x + 118, y + 88], [x + 236, y + 88], [x + 258, y + 120], [x + 262, back]], "#7a3f24"),
    P.facet([[hx - 60, back], [hx + 60, back], [hx + 170, back + 50], [hx + 208, b - 4], [hx - 110, b - 4], [hx - 96, back + 40]], "#6d3a22"), P.facet([[hx - 44, back], [hx + 44, back], [hx + 104, back + 50], [hx + 120, b - 12], [hx - 70, b - 12], [hx - 62, back + 40]], "#a65d2a"), P.facet([[hx - 38, back], [hx + 38, back], [hx + 62, back + 40], [hx + 50, back + 70], [hx - 34, back + 70], [hx - 46, back + 36]], "#d8893c"),
    // the hearth
    F([[hx - 66, back + 2], [hx - 66, y + 84], [hx - 44, y + 36], [hx + 44, y + 36], [hx + 66, y + 84], [hx + 66, back + 2]], "#4a3835"), f([[hx - 72, y + 92], [hx - 70, y + 80], [hx + 70, y + 80], [hx + 72, y + 92]], "#7d6458"), strokesOf([[[hx - 58, y + 62], [hx - 10, y + 62]], [[hx + 6, y + 50], [hx + 48, y + 50]], [[hx + 8, y + 68], [hx + 56, y + 68]]], "#2d2023"),
    f([[hx - 50, back + 2], [hx - 50, y + 112], [hx - 36, y + 98], [hx + 36, y + 98], [hx + 50, y + 112], [hx + 50, back + 2]], "#5a1c12"), P.glow([[hx - 46, back], [hx - 44, y + 124], [hx, y + 106], [hx + 44, y + 124], [hx + 46, back]], "#e2621f"), fire(hx - 18, back, 54, 52), fire(hx + 20, back, 54, 56), fire(hx, back, 46, 40), lines([[[hx - 34, back - 2], [hx + 30, back + 1]], [[hx - 28, back + 2], [hx + 36, back - 3]]], 5, "#2a1210"),
    // the giants at their long table
    sitter("skoel", x + 100, b - 97, "#2b1418"), sitter("bitergarm", x + 88, b - 86, "#26121a"), sitter("angrborn", x + 74, b - 68, "#1f1018"), sitter("skoel", x + 54, b - 42, "#190d16"), sitter("angrborn", x + 34, b - 10, "#120a13"), flipped("angrborn", x + 258, b - 98, "#2b1418"), flipped("skoel", x + 286, b - 98, "#26121a"), plankOf(x + 244, b - 122, 58),
    F([[x + 106, b - 124], [x + 120, b - 124], [x + 108, b - 48], [x + 62, b - 48]], "#6b4226"), F([[x + 62, b - 48], [x + 108, b - 48], [x + 108, b - 39], [x + 62, b - 39]], "#3a231c"), f(P.joined([box(x + 64, b - 39, 6, 36), box(x + 100, b - 39, 6, 36), box(x + 110, b - 80, 4, 24)]), "#20130f"),
    [[x + 84, b - 55, 1], [x + 98, b - 76, 0.7], [x + 108, b - 100, 0.5]].map(([a, c, s]) => group(F([[a - 5 * s, c - 13 * s], [a + 5 * s, c - 13 * s], [a + 3.4 * s, c], [a - 3.4 * s, c]], GOLD.dark))),
    // the throne on its two steps, the king, and the minister beside them, who looks like a child
    dim(at("thiazi", x + 348, b - 62), 0.24, "#2a1418"),
    F([[x + 322, b - 1], [x + 336, b - 14], [x + w - 2, b - 14], [x + w - 1, b - 1]], "#4d3231"), F([[x + 352, b - 14], [x + 362, b - 27], [x + w - 4, b - 27], [x + w - 2, b - 14]], "#614038"), lines([[[x + 337, b - 14], [x + w - 4, b - 14]], [[x + 363, b - 27], [x + w - 6, b - 27]]], 1.6, "#a5714a"),
    F([[x + 394, b - 26], [x + 390, y + 62], [x + 398, y + 42], [x + 412, y + 54], [x + 432, y + 30], [x + 452, y + 54], [x + 466, y + 42], [x + 474, y + 62], [x + 470, b - 26]], GOLD.dark), f([[x + 402, b - 60], [x + 400, y + 66], [x + 464, y + 66], [x + 462, b - 60]], "#4a1f22"), f([[x + 390, y + 64], [x + 398, y + 42], [x + 403, y + 60], [x + 404, b - 30], [x + 394, b - 30]], GOLD.leaf),
    shorn(C.person("gilling", { state: "vast", x: x + 436, y: b - 25, scale: 0.44, flip: true, pose: { ...seat, hands: [[30, -50], [15, -40]] } })), C.mani({ x: x + 403, y: b - 84, scale: 0.36, flip: true }),
    // the gifts
    mule(x + 152, b - 22), mule(x + 226, b - 16), at("svon", x + 260, b - 14, { state: "knight", pose: "walk", shieldOff: true, hold: null }), at("garvaon", x + 275, b - 8, { pose: "walk", shieldOff: true, hold: null }), at("idnn", x + 296, b - 14, { pose: "walk" }), at("beel", x + 310, b - 9, { pose: "walk" }));
}

// The king's bed, as large as a house. Schildstarr and Thiazi bend over him, and three listen below.
const gold = GOLD.dark, PLUM = { face: "#6d4258", dark: "#472a40" };
function bed() {
  const [x, y, w, h] = ROOMS.bed, g = y + h - 5, top = g - 52, roof = y + 28;
  // Of the king one sees the head, without its crown, a bandage and one arm.
  const lying = K.place(C.person("gilling", { state: "vast", scale: Z, flip: true }), x + 14, top - 27, { turn: 90 }), crownless = dim({ lines: [], structures: lying.structures.filter((s) => ![STEEL.dark, shade(STEEL.dark, 0.6), STEEL.light].includes(s.tint) && Math.min(...s.points.map((p) => p[0])) > x + 164) }, 0.1, "#e6e8f0"), skin = "#d8c8be";
  const post = (a) => group(F(box(a - 5, roof + 12, 10, g - roof - 11), gold), f(box(a - 5, roof + 12, 3, g - roof - 11), GOLD.leaf));
  const curtain = (pts) => group(F(pts, MADDER.dark), lines([[[pts[0][0] + (pts[1][0] - pts[0][0]) * 0.3, pts[0][1] + 5], [pts[3][0] + 2, pts[2][1] - 8]], [[pts[0][0] + (pts[1][0] - pts[0][0]) * 0.7, pts[0][1] + 5], [pts[3][0] + 5, pts[2][1] - 12]]], 1.2, "#3a0e18"));
  return group(room(x, y, w, h, { seed: 9, deep: 14, high: 24, tints: { ...ROOM, floor: "#3a1d36" } }), lamp(x + 168, y + 88, 74, { squash: 0.8, rings: 3, from: "#b4602c", within: ROOMS.bed }),
    F([[x + 38, roof], [x + 226, roof], [x + 234, roof + 13], [x + 30, roof + 13]], MADDER.dark), lines([[[x + 32, roof + 12], [x + 232, roof + 12]]], 2.4, GOLD.leaf),
    shorn(dim(who("schildstarr", x + 70, g - 5, { state: "bearded", hold: null, pose: { hip: [-5, -44], chest: [7, -65], legs: C.POSES.stand.legs, hands: [[29, -50], [18, -46]], tilt: 14 } }), 0.18)), dim(who("thiazi", x + 154, g - 4, { flip: true, hold: null, pose: { ...C.POSES.stand, chest: [4, -73], tilt: 12 } }), 0.14),
    f([[x + 32, top + 14], [x + 232, top + 14], [x + 230, g], [x + 34, g]], "#0d0712"), lamp(x + 124, g - 14, 44, { squash: 0.42, rings: 3, within: ROOMS.bed }),
    F([[x + 30, top + 16], [x + 30, top + 2], [x + 38, top - 4], [x + 226, top - 4], [x + 234, top + 2], [x + 234, top + 16]], VELLUM.page), f([[x + 30, top + 16], [x + 30, top + 9], [x + 234, top + 9], [x + 234, top + 16]], VELLUM.dun),
    F([[x + 164, top - 3], [x + 166, top - 14], [x + 182, top - 19], [x + 222, top - 20], [x + 227, top - 8], [x + 226, top - 2]], "#e3d3ea"),
    F([[x + 134, top - 2], [x + 134, top - 42], [x + 150, top - 46], [x + 166, top - 38], [x + 170, top - 14], [x + 162, top - 2]], skin), f([[x + 142, top - 2], [x + 140, top - 44], [x + 153, top - 45], [x + 157, top - 2]], VELLUM.white), crownless,
    F([[x + 38, top + 11], [x + 38, top - 8], [x + 54, top - 16], [x + 82, top - 20], [x + 102, top - 44], [x + 128, top - 48], [x + 142, top - 34], [x + 146, top + 8], [x + 128, top + 12], [x + 88, top + 9]], PLUM.face), P.facet([[x + 38, top + 11], [x + 38, top - 6], [x + 72, top - 8], [x + 112, top - 10], [x + 145, top - 4], [x + 146, top + 8], [x + 128, top + 12], [x + 88, top + 9]], PLUM.dark), lines([[[x + 82, top - 19], [x + 76, top + 6]], [[x + 110, top - 44], [x + 106, top + 8]]], 1.3, PLUM.dark), lines([[[x + 141, top - 35], [x + 146, top + 6]]], 3, GOLD.leaf), F(P.limb([[x + 150, top - 34], [x + 134, top - 43], [x + 118, top - 38], [x + 108, top - 30]], [13, 11, 9, 7]), skin),
    who("toug", x + 98, g + 1, { state: "boy", pose: "sit" }), who("baki", x + 146, g + 1, { state: "slave", pose: "kneel", flip: true }), C.mani({ x: x + 122, y: g + 1, scale: 0.4 }),
    post(x + 34), post(x + 230), f(P.joined([box(x + 200, top, 2, g - top), box(x + 211, top, 2, g - top), ...times(5, (i) => box(x + 202, g - 9 - i * 9, 9, 1.8))]), "#9a7a52"), curtain([[x + 29, roof + 14], [x + 54, roof + 14], [x + 38, top - 8], [x + 29, top - 8]]), curtain([[x + 235, roof + 14], [x + 212, roof + 14], [x + 226, top - 24], [x + 235, top - 24]]));
}

// Thiazi's rooms with the doors of many woods. The narrowest is pale and stands ajar.
function thiazi() {
  const [x, y, w, h] = ROOMS.thiazi, g = y + h - 5, back = y + h - 16;
  return group(room(x, y, w, h, { seed: 4, high: 26, tints: { ...ROOM, floor: "#33283f" } }), tallDoor(x + 72, back, 23, 110, "#33252e"), tallDoor(x + 101, back, 23, 110, "#4d302c"), tallDoor(x + 130, back, 23, 110, "#454233"),
    lamp(x + 42, y + 100, 56, { rings: 3, from: "#c86f2a", within: ROOMS.thiazi }), F([[x + 14, g], [x + 13, g - 88], [x + 18, g - 104], [x + 30, g - 108], [x + 42, g - 104], [x + 46, g - 88], [x + 45, g - 44], [x + 66, g - 44], [x + 66, g], [x + 58, g], [x + 58, g - 26], [x + 22, g - 26], [x + 22, g]], WOOD.face), lines([[[x + 20, g - 98], [x + 20, g - 46]], [[x + 30, g - 102], [x + 30, g - 46]]], 1.4, WOOD.dark),
    pen([[x + 12, g + 2], [x + 9, g - 128]], 2.6, { tint: GOLD.leaf, press: [1, 1] }), f(P.circle(x + 9, g - 130, 4, 8), GOLD.light), dim(who("thiazi", x + 36, g + 1, { hold: null, pose: { hip: [0, -34], chest: [-1, -62], legs: [[[18, -33], [20, -3]], [[13, -31], [12, -3]]], hands: [[20, -40], [9, -38]] } }), 0.12),
    P.glow([[x + 169, y + 40], [x + 169, back], [x + 120, g + 4], [x + 84, g + 4]], "#fff0c0"), P.glow([[x + 169, y + 60], [x + 169, back], [x + 140, g + 4], [x + 112, g + 4]], "#fff6dc"),
    who("toug", x + 80, g + 2, { flip: true, state: "boy", pose: { ...C.POSES.stand, hands: [[2, -56], [-14.6, -43]] } }), f([[x + 88, g - 28], [x + 88, g - 20], [x + 77, g - 21], [x + 76, g - 25]], VELLUM.white), pen([[x + 85, g - 27], [x + 81.4, g - 31.4], [x + 77.4, g - 23]], 1.6, { tint: VELLUM.white, press: [1, 1] }), who("etela", x + 100, g + 2, { flip: true }),
    who("able", x + 126, g + 1, { state: "returned", pose: { ...C.POSES.walk, hands: [[24, -60], [-15, -51]] }, shieldOff: true }), who("lynnet", x + 150, g + 2, { pose: { ...C.POSES.walk, hands: [[22, -56], [-14, -56]] } }), C.mani({ pose: "walk", x: x + 175, y: g + 4, scale: 0.36 }));
}

// The iron door: a handful hold it, and the giants must stoop to come at them.
function iron() {
  const [x, y, w, h] = ROOMS.iron, g = y + h - 6, stoop = { hip: [-7, -44], chest: [12, -62], legs: [[[8, -25], [10, -3]], [[-7, -25], [-10, -3]]], hands: [[30, -52], [22, -46]], tilt: 16 };
  return group(room(x, y, w, h, { seed: 8, deep: 10, tints: { ...ROOM, floor: "#2c3a62" } }), f([[x + 132, y + 12], [x + w - 10, y + 12], [x + w - 10, y + h - 16], [x + 132, y + h - 16]], "#33466e"), f([[x + 176, y + 12], [x + w - 10, y + 12], [x + w - 10, y + h - 16], [x + 176, y + h - 16]], "#4f6488"), f([[x + 210, y + 12], [x + w - 1, y + 2], [x + w - 1, y + h - 2], [x + 210, y + h - 16]], "#7f91aa"),
    f([[x + 2, y + h - 2], [x + 2, y + 44], [x + 12, y + 44], [x + 12, y + 60], [x + 22, y + 60], [x + 22, y + 76], [x + 32, y + 76], [x + 32, y + 92], [x + 42, y + 92], [x + 42, y + h - 14]], "#2f4377"), lines([[[x + 2, y + 45], [x + 12, y + 45]], [[x + 12, y + 61], [x + 22, y + 61]], [[x + 22, y + 77], [x + 32, y + 77]], [[x + 32, y + 93], [x + 42, y + 93]]], 1.6, FROST),
    lamp(x + 64, y + 80, 56, { rings: 3, within: ROOMS.iron }), lamp(x + 62, y + 46, 20, { rings: 3, within: ROOMS.iron }), pen([[x + 62, y + 2], [x + 62, y + 34]], 1.2, { tint: INK, press: [1, 1] }), F([[x + 57, y + 34], [x + 67, y + 34], [x + 69, y + 50], [x + 55, y + 50]], "#3a2a24"), f(box(x + 58, y + 37, 8, 10), "#ffd98a"),
    watcher("skoel", x + 203, g - 4, { tint: "#4a5f8a", flip: true, eyes: "#e8eef2", pose: stoop }), shorn(dim(who("schildstarr", x + 172, g, { state: "bearded", flip: true, pose: stoop, hold: null }), 0.24)),
    F([[x + 122, y + h - 5], [x + 122, y + 8], [x + 136, y + 2], [x + 136, y + h - 1]], "#5a626e"), f([[x + 122, y + h - 5], [x + 122, y + 8], [x + 126, y + 6], [x + 126, y + h - 3]], "#8c96a4"), f(P.joined([28, 58, 88, 116].flatMap((d) => [P.circle(x + 129, y + d, 1.7, 6), P.circle(x + 133, y + d, 1.7, 6)])), "#20242e"),
    shorn(who("guard", x + 58, g, { state: "sword", pose: "strike" })), who("toug", x + 86, g + 4, { shieldOff: true }), shorn(who("svon", x + 108, g + 3, { state: "knight" })));
}

module.exports = { turret, hall, bed, thiazi, iron, who, fire, candle, WOOD, SNOW, OPAL, mix };
