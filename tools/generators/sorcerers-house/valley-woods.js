// The two woods of the map: the oaks of the Skotos Strip, in full leaf and black below, and the
// little wood that falls from the back lawn of the Black House to the water.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, OPAL, mix } = require("./common");
const { flat, DEEP, WOOD, MOSS, LEAF, SHINE, water } = require("./valley-ground");
const { group, place, times, dice } = K;
const { facet, limb, strokes } = P;

const BLACK = NIGHT.sky[0], SHADE = mix(DEEP, BLACK, 0.45);
// A clump of oak leaves with a ragged, rounded edge.
const clump = (rnd, x, y, r, tint, n = 9) => facet(times(n * 2, (i) => { const a = (i / (n * 2)) * Math.PI * 2 + 0.2, q = r * (i % 2 ? 0.8 : 1) * rnd(0.88, 1.12); return [x + Math.cos(a) * q * 1.18, y + Math.sin(a) * q * 0.84]; }), tint);
// The light that lies on the top of a clump.
const lit = (rnd, x, y, r) => { const a = rnd(-2.6, -2), b = a + rnd(0.7, 1.2), at = (t, q) => [x + Math.cos(t) * q * 1.18, y + Math.sin(t) * q * 0.84]; return [...times(5, (i) => at(a + ((b - a) * i) / 4, r * 0.92)), ...times(4, (i) => at(b - ((b - a) * i) / 3, r * (0.86 - 0.08 * Math.sin((i * Math.PI) / 3))))]; };
const eyes = (x, y, tint, k = 1) => flat(P.joined([P.diamond(x - 3.4 * k, y, 2.5 * k, 1.5 * k), P.diamond(x + 3.4 * k, y - 0.3, 2.5 * k, 1.5 * k)]), tint);
const trunk = (x, y, h, w, lean, tint) => group(facet([[x - w * 1.7, y + 3], [x - w * 0.8, y - 4], [x - w * 0.5, y - h * 0.3], [x - w * 0.42 + lean, y - h], [x + w * 0.42 + lean, y - h], [x + w * 0.48, y - h * 0.3], [x + w * 0.84, y - 4], [x + w * 1.8, y + 3]], tint),
  facet(limb([[x + lean * 0.5, y - h * 0.5], [x + lean * 0.5 + w * 1.7, y - h * 0.84], [x + lean + w * 3, y - h * 1.02]], [w * 0.56, w * 0.42, w * 0.2]), tint), facet(limb([[x + lean * 0.4, y - h * 0.42], [x + lean * 0.4 - w * 1.8, y - h * 0.76], [x + lean - w * 2.8, y - h]], [w * 0.5, w * 0.36, w * 0.18]), tint));

/** The Strip behind its people: leaves above, trunks, and what light there is between them. */
function oaks() {
  const rnd = dice(31), top = (x) => 104 + 9 * Math.sin(x / 74) + (x < 400 ? (400 - x) * 0.62 : 0) + (x > 1020 ? (x - 1020) * 0.6 : 0);
  const row = (n, x0, x1, dy, r, wander = 6) => times(n, (i) => { const x = x0 + ((x1 - x0) * (i + rnd(-0.18, 0.18))) / (n - 1); return [x, top(x) + dy + rnd(-wander, wander), r * rnd(0.86, 1.16)]; });
  const back = row(15, 330, 1106, -6, 35), mid = row(12, 322, 1112, 26, 38), low = row(14, 320, 1118, 62, 32, 8);
  const glade = (x, y, w, h, t) => facet(times(14, (i) => { const a = (i / 14) * Math.PI * 2, q = rnd(0.94, 1.06); return [x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * w * q, y + Math.sin(a) * h * q]; }), t);
  return group(
    back.map((c) => clump(rnd, ...c, mix(WOOD, MOSS, 0.35))),
    glade(900, 244, 206, 86, mix(BLACK, WOOD, 0.62)), glade(500, 252, 120, 54, mix(BLACK, WOOD, 0.62)), glade(902, 250, 164, 66, mix(WOOD, MOSS, 0.35)), glade(500, 260, 74, 34, mix(WOOD, MOSS, 0.2)),
    [[352, 12, 6], [404, 9, -5], [452, 14, 6], [566, 10, 5], [628, 15, -7], [690, 10, 5], [1060, 13, -7], [1098, 9, 5]].map(([x, w, lean]) => trunk(x, 300 + rnd(-6, 8), 152, w, lean, BLACK)),
    mid.map((c) => clump(rnd, ...c, mix(DEEP, WOOD, 0.75))), low.map((c) => clump(rnd, ...c, SHADE)),
    flat(P.joined([...back, ...mid].filter((_, i) => i % 2 === 0).map((c) => lit(rnd, ...c))), LEAF),
    strokes(times(22, () => { const x = rnd(330, 1110), y = top(x) + rnd(-20, 60); return [[x, y], [x + rnd(3, 7), y - rnd(1, 4)]]; }), 1.7, mix(MOSS, LEAF, 0.3)),
    eyes(376, 236, OPAL.gold), eyes(478, 262, SHINE, 0.9), eyes(526, 248, OPAL.red, 0.9), eyes(596, 226, OPAL.gold, 0.9), eyes(660, 250, SHINE, 0.8), eyes(1080, 242, OPAL.gold, 0.8));
}

/** The thick growth by the water, in front of the feet of everybody on that bank. */
function brush(gaps = []) {
  const rnd = dice(8), open = (x) => !gaps.some(([a, b]) => x > a && x < b);
  const blades = (n, h, tint) => facet(P.joined(times(n, (i) => 336 + (776 * (i + rnd(0, 0.9))) / n).filter(open).map((x) => { const y = water(x, 0.02) + 1, t = rnd(-6, 6), k = h * rnd(0.6, 1.2); return [[x - 3, y], [x + t - 1, y - k], [x + 3, y]]; })), tint, false);
  return group(times(21, (i) => 336 + i * 38 + rnd(-8, 8)).filter(open).map((x) => clump(rnd, x, water(x, 0) - 6, rnd(10, 17), rnd() < 0.5 ? BLACK : SHADE, 6)), blades(42, 16, mix(BLACK, WOOD, 0.5)), blades(20, 13, MOSS));
}

/** The wood behind the house, by night, in ink and ash, down to the water. */
function littleWood() {
  const rnd = dice(14), ash = NIGHT.slate, dim = NIGHT.sky[3], y = (x) => water(x, 1);
  return group([[412, 24], [456, 28], [506, 30], [558, 26], [612, 30], [664, 28], [708, 27], [852, 22]].map(([x, r]) => clump(rnd, x, y(x) + 34 + rnd(-6, 5), r, dim)),
    [[414, 6, 3], [488, 7, 3], [540, 5, -3], [594, 7, 4], [652, 6, -4], [704, 7, 3], [742, 5, -3], [840, 6, 3]].map(([x, w, lean]) => trunk(x, y(x) + 102, 74, w, lean, ash)),
    [[432, 20], [482, 24], [548, 24], [616, 22], [676, 25], [728, 19], [846, 21]].map(([x, r]) => clump(rnd, x, y(x) + 24 + rnd(-4, 6), r, mix(ash, NIGHT.ash, 0.3))),
    eyes(576, 512, OPAL.green, 0.8), eyes(722, 520, OPAL.red, 0.9), eyes(806, 512, OPAL.gold, 0.9), eyes(464, 520, OPAL.gold, 0.7));
}

module.exports = { oaks, brush, littleWood, eyes, clump, trunk };
