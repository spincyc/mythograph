// What stands on the far bank behind the seven Ables, and what hangs over it: the wood and the cabin,
// Disiri's cave, the arch of light up to Skai, the snow, the stairs of the dungeon, the city that has
// fallen and the field of the last fire. Far out lie a ship and the Mountain of Fire.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const H = require("./worlds-heights");
const { MADDER, OPAL } = require("./common");
const { WATER, GROUND, bank, pale } = require("./timeline-river");
const { F, f, l } = require("./cast-head");
const { group, times, dice } = K;
const { facet, glow, strokes, limb } = P;
const flat = (pts, tint) => facet(pts, tint, false), bound = (pts, tint) => K.shape(pts, "interior", tint);
const hill = (pts, tint) => facet([...K.smooth(pts, 14), [pts.at(-1)[0], GROUND + 8], [pts[0][0], GROUND + 8]], tint, false);

// The cabin at the edge of the wood. The leaves have turned.
function autumn(x1) {
  const y = GROUND;
  return group(hill([[-4, 410], [30, 398], [80, 418], [x1 - 10, 446], [x1, 470]], "#c9973f"), H.tree(14, 414, 76, "#c05a24", 4), H.tree(116, 456, 52, "#cf7a2a", 9),
    group(bound([[2, y - 20], [2, y - 45], [38, y - 45], [38, y - 20]], "#6e4f35"), bound([[-3, y - 44], [8, y - 62], [33, y - 62], [43, y - 44]], "#4a3527"), flat([[14, y - 20], [14, y - 38], [24, y - 38], [24, y - 20]], "#f2c86b")),
    strokes(times(9, (i) => { const x = 92 + i * 4.4; return [[x, y], [x + 3, y - 12 - ((i * 7) % 6)]]; }), 1.5, "#8f6a26"), bank(-4, x1, { turf: "#c98f3a", seed: 3, torn: [false, true] }));
}
// A little cave in the rocks above a wood of mossy beeches, just high enough for him to stand up in (I p. 63).
function cave(x0, x1) {
  const y = GROUND, m = (x0 + x1) / 2, w = (x1 - x0) / 2, at = (u, v) => [m + u * w, y - v];
  const rock = [at(-1, 0), at(-1.02, 70), at(-0.94, 128), at(-0.8, 190), at(-0.5, 236), at(-0.12, 252), at(0.3, 246), at(0.66, 214), at(0.9, 150), at(1, 84), at(1.02, 0)];
  const mouth = [at(-0.8, 0), at(-0.82, 90), at(-0.72, 160), at(-0.46, 206), at(-0.06, 224), at(0.36, 214), at(0.66, 172), at(0.8, 96), at(0.8, 0)];
  return group(F(rock, "#7d8570"), f([at(-1, 0), at(-1.02, 70), at(-0.94, 128), at(-0.8, 190), at(-0.5, 236), at(-0.62, 188), at(-0.82, 120), at(-0.88, 0)], "#5d6556"),
    f([at(-0.78, 196), at(-0.5, 238), at(-0.12, 254), at(0.3, 248), at(0.66, 216), at(0.72, 190), at(0.34, 226), at(-0.1, 236), at(-0.5, 216)], "#6f9a4a"), F(mouth, "#1f2b2c"), f([at(-0.1, 0), at(0.04, 120), at(0.3, 190), at(0.62, 170), at(0.78, 96), at(0.78, 0)], "#31484a"),
    strokes(times(9, (i) => [at(-0.7 + i * 0.13, 250 - Math.abs(i - 4) * 9), at(-0.72 + i * 0.13, 226 - Math.abs(i - 4) * 11 - (i % 3) * 5)]), 2.4, "#86ad55"),
    bank(x0 - 8, x1 + 6, { turf: "#7fae4b", seed: 6 }));
}
// Where years are lost the bank is only an outline, and the river runs on under it.
function lost(x0, x1, seed = 1) {
  const rnd = dice(seed), y = GROUND, n = Math.max(2, Math.round((x1 - x0) / 14)), w = (x1 - x0) / n;
  return group(strokes(times(n, (i) => [[x0 + i * w + 2, y + rnd(-1, 1)], [x0 + (i + 1) * w - 4, y + rnd(-1, 1)]]), 3, "#f6ead0"), strokes(times(n, (i) => [[x0 + i * w + 4, y + 21], [x0 + (i + 1) * w - 5, y + 21]]), 1.8, "#c6dbec"),
    flat(P.joined([[x0 + 5, y + 9, 2.8], [x0 + 12, y + 14, 1.9], [x1 - 6, y + 10, 3], [x1 - 14, y + 15, 1.8]].map(([u, v, r]) => P.poly(u, v, r, 5, u))), "#d9c598"));
}
// Far out on the water where three years go by: the sail of the Western Trader.
const sail = (x) => group(f([[x - 17, WATER - 7], [x + 18, WATER - 7], [x + 13, WATER + 1], [x - 12, WATER + 1]], "#4a3527"), l([[x, WATER - 6], [x, WATER - 44]], 2, "#4a3527", [1, 1]), f([[x - 13, WATER - 41], [x + 13, WATER - 41], [x + 16, WATER - 26], [x + 12, WATER - 12], [x - 12, WATER - 12], [x - 9, WATER - 27]], "#f3e7c8"));
// And where one does: the Mountain of Fire.
const fireMountain = (x) => group(P.pen([[x, 434], [x - 7, 416], [x + 3, 400], [x - 9, 380]], 7, { tint: "#6d6379", press: [0.7, 0.1] }), F([[x - 32, WATER + 1], [x - 17, 458], [x - 8, 436], [x + 7, 436], [x + 17, 456], [x + 32, WATER + 1]], "#33303f"), f([[x - 8, 436], [x + 7, 436], [x + 4, 446], [x + 9, 460], [x + 1, 455], [x - 2, 470], [x - 5, 450]], OPAL.orange), [15, 9].map((r, i) => glow(P.circle(x, 433, r, 10), [OPAL.crimson, OPAL.orange][i])));

// ── Skai ──
const ARCH = { x: 668, foot: 194, top: 114 };
const onArch = (deg, k = 1) => [ARCH.x + Math.cos(K.rad(deg)) * ARCH.foot * k, WATER - Math.sin(K.rad(deg)) * (WATER - ARCH.top) * k];
// The bridge of light: one foot where he fell, the other where he comes back.
function bridge() {
  const run = (k) => times(23, (i) => onArch(180 - (i * 180) / 22, k));
  return group([[58, "#8fb6de"], [40, "#c6dbec"], [20, "#fbf6dc"]].map(([w, t]) => glow(limb(run(1), run(1).map(() => w)), t)), P.pen(run(1.062), 2.4, { tint: "#f4f8fb", press: [0.5, 0.5] }), P.pen(run(0.938), 2, { tint: "#f4f8fb", press: [0.5, 0.5] }));
}
function skai() {
  const x = ARCH.x, y = ARCH.top + 4, cloud = (u, v, w, h, t) => F([[u - w, v], [u - w * 0.8, v - h * 0.7], [u - w * 0.42, v - h * 0.8], [u - w * 0.1, v - h * 1.25], [u + w * 0.3, v - h * 0.9], [u + w * 0.62, v - h], [u + w * 0.9, v - h * 0.4], [u + w, v], [u + w * 0.5, v + h * 0.34], [u - w * 0.4, v + h * 0.4]], t);
  return group(H.castle(x, y, 1.05), cloud(x + 4, y + 47, 60, 15, "#eef3f7"));
}
// Grengarm falls away under them.
const dragon = (x, y) => K.place(C.dragon("grengarm", { scale: 0.27 }), x, y, { turn: 64 });
// Snow in the pass where he comes back.
const snow = (x0, x1) => group(hill([[x0 + 8, 462], [x0 + 60, 438], [(x0 + x1) / 2, 428], [x1 - 60, 440], [x1 - 4, 464]], "#8794b4"), bank(x0, x1, { turf: "#f4f7f9", earth: "#6d7690", seed: 7 }));
// The stairs of the dungeon under Thortower, which have no rail.
function dungeon(x0, x1) {
  const y = GROUND, top = 200;
  return group(bound([[x0, y + 6], [x0 + 2, top + 24], [x0 + 16, top + 6], [x0 + 40, top + 12], [x0 + 66, top - 2], [x1 - 26, top + 8], [x1 - 6, top + 2], [x1, top + 34], [x1 - 3, y + 6]], "#4d495c"), pale(x0 + (x1 - x0) / 2, 238, 62, 34, "#4d495c"), flat([[x0 + 10, y], [x0 + 10, y - 104], [x0 + 24, y - 140], [x0 + 48, y - 152], [x0 + 72, y - 140], [x0 + 86, y - 104], [x0 + 86, y]], "#2b2838"),
    flat([[x1 - 62, y], [x1 - 62, y - 9], [x1 - 44, y - 9], [x1 - 44, y - 19], [x1 - 24, y - 19], [x1 - 24, y - 29], [x1 - 3, y - 29], [x1 - 3, y]], "#6b667c"), bank(x0 - 4, x1 + 4, { turf: "#5c576c", earth: "#2f2b3c", seed: 8 }));
}
// Half a day below, and Kingsdoom is a ruin under a red flag.
const ruin = (x) => K.place(group(bound([[-30, 0], [-31, -50], [-25, -60], [-20, -46], [-15, -48], [-14, -92], [-8, -86], [-7, -104], [-5, -104], [-4, -96], [2, -74], [3, -38], [10, -44], [17, -28], [22, -56], [28, -50], [30, 0]], "#544260"), flat([[-14, -40], [-14, -92], [-9, -85], [-8, -40]], "#3f324e"), F([[-6, -106], [7, -110], [21, -104], [15, -98], [20, -91], [7, -93], [-6, -92]], MADDER.red), [[-22, -20], [-8, -58], [8, -18], [24, -30]].map(([a, b]) => flat(K.box(a, b, 4, 7), "#f0a05a"))), x, WATER + 1, { scale: 0.74 });
// The field after the battle, and beyond it the mountain behind which the sun is still waiting.
function field(x0, x1) {
  return group(hill([[x1 - 190, 462], [x1 - 140, 424], [x1 - 100, 380], [x1 - 66, 352], [x1 - 40, 330], [x1 - 20, 346], [x1, 336]], "#7b5673"), hill([[x0 + 4, 466], [x0 + 60, 450], [x0 + 130, 454], [x0 + 190, 442], [x1, 432]], "#4c3d57"), bank(x0, x1, { turf: "#5d7048", earth: "#46343f", seed: 9, torn: [true, false] }));
}

module.exports = { ARCH, onArch, autumn, cave, lost, sail, fireMountain, bridge, skai, dragon, snow, dungeon, ruin, field };
