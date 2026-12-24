// The river of The Boy in the Water: the sky over it, the far bank that breaks off, the water and
// the near bank. It is autumn at the left edge and dawn at the right, and night in between.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { merge } = require("../../kit/write");
const { group, times, dice } = K;
const { facet, glow, pen, strokes, limb } = P;

const W = 1400, WATER = 484, GROUND = 470, NEAR = 872;

// Light that stands round a point in rings, cut off at the level of the water. down: the same light in the water.
const dome = (x, rx, ry, rings, seed, down) => {
  const rnd = dice(seed);
  return rings.map(([k, tint]) => {
    const n = 18, pts = times(n + 1, (j) => { const a = Math.PI * (j / n), q = k * (1 + rnd(-0.03, 0.03)); return [x + Math.cos(a) * rx * q, WATER + (down ? 1 : -1) * Math.sin(a) * ry * q]; });
    return facet(pts.map(([u, v]) => [Math.max(-4, Math.min(W + 4, u)), Math.max(-4, Math.min(964, v))]).filter((q, i, all) => !i || K.dist(q, all[i - 1]) > 0.5), tint);
  });
};
// A thin ring parts the light from the dark, so that a name always stands on one or on the other.
const AUTUMN = [[1, "#33508a"], [0.775, "#6385b0"], [0.74, "#a5bdcd"], [0.6, "#c4d1c8"], [0.45, "#e5dbb5"], [0.29, "#f3d998"]];
const DAWN = [[1, "#363876"], [0.88, "#4d4283"], [0.7, "#9a5f8c"], [0.665, "#f0b7a0"], [0.5, "#fbd6ac"], [0.35, "#fde3b0"], [0.2, "#fff3d2"]];
const SKYBLUE = "#22336e", DEEP = "#13224a";

// Mist behind the words that stand on the sky and on the water. It has the colour of the ground, so that it is seen
// only where a print in ink makes gray of everything, and there it lets the dark words stand on light.
const pale = (x, y, w, h, tint) => glow(times(18, (i) => { const a = (i / 18) * Math.PI * 2, c = Math.cos(a), v = Math.sin(a), e = 0.6; return [x + Math.sign(c) * Math.abs(c) ** e * w, y + Math.sign(v) * Math.abs(v) ** e * h]; }), tint);
// The heads of the ages stand on one strip of night from edge to edge.
const night = () => group(facet([[-4, -4], [W + 4, -4], [W + 4, 58], [1290, 52], [1150, 60], [1010, 52], [860, 60], [700, 50], [560, 58], [420, 52], [270, 60], [120, 52], [-4, 58]], "#15204c"), P.shadow([[-4, -4], [W + 4, -4], [W + 4, 50], [-4, 50]], false));

function sky() {
  return group(facet(K.box(-4, -4, W + 8, WATER + 8), SKYBLUE, false), facet([[380, -4], [1050, -4], [1010, 60], [860, 150], [700, 176], [520, 140], [420, 60]], "#1a285b"),
    dome(-30, 540, 752, AUTUMN, 5), dome(1392, 440, 560, DAWN, 9), night(),
    pale(392, 252, 50, 42, "#4a6699"), pale(838, 121, 62, 26, SKYBLUE), pale(890, 192, 66, 30, SKYBLUE));
}
// clear: [x0, y0, x1, y1] of the words that stand in the water.
function water(clear = []) {
  const rnd = dice(21);
  return group(facet(K.box(-4, WATER, W + 8, 480), DEEP, false),
    dome(-30, 520, 420, [[1, "#182f58"], [0.76, "#1e4163"], [0.5, "#28536b"], [0.28, "#366672"]], 6, true), dome(1392, 420, 400, [[1, "#242a5e"], [0.82, "#3a3169"], [0.62, "#5d4377"], [0.5, "#96607e"], [0.41, "#d38f7e"], [0.28, "#efb984"]], 10, true),
    pale(82, 660, 60, 28, "#28536b"), pale(156, 517, 34, 22, "#28536b"), pale(230, 517, 34, 22, "#1e4163"), pale(427, 527, 82, 24, "#182f58"), pale(690, 512, 82, 22, DEEP), pale(1104, 537, 58, 32, "#3a3169"),
    strokes(times(62, () => { const y = WATER + 9 + 384 * rnd(0, 1) ** 1.3, x = rnd(4, W - 80), l = rnd(14, 34) + (y - WATER) * 0.2; return [[x, y], [x + l, y + rnd(-0.6, 0.6)]]; }).filter(([[x, y], [u]]) => !clear.some(([a, b, c, d]) => u > a && x < c && y > b && y < d)), 1.5, "#7fa0c4"));
}
// One piece of the far bank from x0 to x1: turf above, and the broken earth below it that ends in the water.
function bank(x0, x1, { earth = "#7a5b3d", turf = "#b08a48", seed = 3, high = 0, torn = [true, true] } = {}) {
  const rnd = dice(seed), top = S.broken([[x0, GROUND + 3 - high], [x0 + (x1 - x0) * 0.3, GROUND - 1 - high], [x0 + (x1 - x0) * 0.7, GROUND - 1 - high], [x1, GROUND + 3 - high]], { rough: 2, seed });
  const foot = [[x1 - (torn[1] ? 9 : 0), WATER + 5], [x1 - (x1 - x0) * 0.3, WATER + 8 + rnd(0, 3)], [x0 + (x1 - x0) * 0.35, WATER + 7 + rnd(0, 3)], [x0 + (torn[0] ? 9 : 0), WATER + 5]];
  const body = [...top, [x1 + (torn[1] ? 2 : 0), GROUND + 6], ...foot, [x0 - (torn[0] ? 2 : 0), GROUND + 6]];
  return group(facet(body, earth, false), facet([...top, ...[...top].reverse().map(([x, y], i) => [x, y + 4 + (i % 3) * 1.3])], turf, false), pen(top, 1.5, { tint: "#2a1c16", curved: false }), pen([...foot].reverse(), 1.6, { tint: "#101a30" }));
}
// The bank on which the reader stands, with a few small scenes on it: low and dark, so that the river stays the shape.
function near() {
  const top = S.broken([[-4, NEAR - 4], [160, NEAR - 6], [380, NEAR + 3], [640, NEAR + 5], [860, NEAR], [1100, NEAR + 3], [1404, NEAR - 6]], { rough: 3, seed: 14 });
  return group(facet([...top, [W + 4, 964], [-4, 964]], "#1f1a26", false), facet([...top, ...[...top].reverse().map(([x, y], i) => [x, y + 5 + (i % 3) * 1.6])], "#7d7a52", false));
}
// The hem of a kneeling figure must not run out into a spike under the ground it kneels on.
const grounded = (part, y) => ({ lines: part.lines, structures: part.structures.map((s) => { const points = s.points.filter((p) => p[1] <= y); return points.length > 2 ? { ...s, points } : s; }) });

module.exports = { grounded, pale, W, WATER, GROUND, NEAR, sky, water, bank, near, dome, lean: merge };
