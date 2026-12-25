// What lies in front of the two houses: a dry-stone wall with the three cousins behind it, the ledge of
// the oak bed with three names scratched into its paint (Ch. 3, ¶5), and behind it all the winter sky and the moor.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { cut } = require("./lettering");
const { mix } = require("./cast");
const { group, times, dice, box } = K;
const f = (points, tint, curved = false) => P.facet(points, tint, curved);
const l = (points, w, tint, press = [1, 1]) => P.pen(points, w, { tint, press });

// Night above, and the last cold light on the edge of the moor.
const SKY = [[0, "#121a22"], [54, "#18222c"], [104, "#1f2c38"], [150, "#293846"], [196, "#354858"], [240, "#445a6b"], [282, "#566e80"], [322, "#6b8495"], [358, "#839baa"], [392, "#9db2bf"], [424, "#b8c9d2"]];
function sky(x0, x1) {
  const rnd = dice(21), wave = (y, a) => times(9, (i) => [x0 + ((x1 - x0) * i) / 8, y + (i ? rnd(-a, a) : 0)]);
  const streak = (x, y, w, h, tint) => f([[x - w, y], [x - w * 0.4, y - h], [x + w * 0.2, y - h * 0.7], [x + w, y - h * 0.2], [x + w * 0.3, y + h * 0.6], [x - w * 0.5, y + h * 0.5]], tint, true);
  return group(SKY.map(([y, t], i) => f([...(i ? wave(y, 5) : [[x0, 0], [x1, 0]]), [x1, 480], [x0, 480]], t)), streak(500, 268, 60, 5, "#6b8495"), streak(905, 236, 66, 5, "#5a7284"), streak(520, 352, 54, 4, "#b8c9d2"), streak(890, 330, 64, 5, "#9db2bf"), streak(880, 392, 60, 4, "#d6e2e7"), streak(520, 404, 46, 4, "#d6e2e7"));
}
// Gaunt thorns that stretch their limbs one way, as if craving alms of the sun (Ch. 1, ¶11).
const thornTree = (x, y, s) => { const limb = (p, w) => f(P.limb(K.smooth(p.map(([a, b]) => [x + a * s, y + b * s]), 4), times(K.smooth(p, 4).length, (i, n) => w * s * (1 - (0.85 * i) / n))), "#141a20"); return group(limb([[0, 4], [-1, -10], [3, -22], [12, -31], [26, -36], [40, -37]], 6), limb([[2, -18], [10, -22], [24, -24], [36, -23]], 3.6), limb([[8, -28], [14, -38], [26, -43], [38, -46]], 3.4), limb([[20, -35], [28, -31], [40, -30]], 2.4), limb([[0, -10], [8, -13], [18, -14]], 2.6)); };
const moor = (x0, x1) => group(f([[x0, 452], [x0 + 60, 444], [x0 + 150, 456], [x1 - 160, 452], [x1 - 60, 438], [x1, 446], [x1, 500], [x0, 500]], "#5e7485", true), thornTree(904, 452, 0.86), thornTree(468, 462, 0.8), f([[x0 - 20, 470], [x0 + 80, 458], [x0 + 200, 474], [x1 - 180, 470], [x1 - 70, 456], [x1 + 20, 464], [x1 + 20, 830], [x0 - 20, 830]], "#2b3843", true), f([[x0 - 20, 520], [x0 + 90, 506], [x0 + 220, 530], [x1 - 220, 530], [x1 - 80, 508], [x1 + 20, 516], [x1 + 20, 830], [x0 - 20, 830]], "#161c22", true));

// ---- the wall ----
const COPING = [806, 858];
// The long stones that carry a name.
const STONES = [[76, 348], [390, 570], [606, 794], [830, 1010], [1052, 1324]];
function wall() {
  const rnd = dice(8), [y0, y1] = COPING, caps = [];
  for (let x = 0; x < 1400;) { const w = STONES.find(([a]) => x === a)?.[1] ?? Math.min(...[...STONES.map(([a]) => a), 1400].filter((v) => v > x), x + Math.round(rnd(74, 120))); caps.push([x, w]); x = w; }
  const tone = (x) => mix("#c0ae90", "#b4c6cf", Math.max(0, Math.min(1, (x - 300) / 800)));
  return group(f(box(0, y0 - 2, 1400, y1 - y0 + 4), "#1a1613"), caps.map(([a, b], i) => { const t = mix(tone((a + b) / 2), i % 3 ? "#ffffff" : "#1c1814", i % 3 === 1 ? 0.1 : i % 3 ? 0.02 : 0.08), r = () => rnd(0, 2); return group(f([[a + 1.5, y0 + 2 + r()], [a + 12, y0 + r() - 1], [b - 10, y0 + r() - 1], [b - 1.5, y0 + 2 + r()], [b - 2, y1 - 3], [a + 2, y1 - 3]], t), l([[a + 4, y0 + 2], [b - 4, y0 + 2]], 2.4, mix(t, "#ffffff", 0.4), [0.5, 0.5]), l([[a + 4, y1 - 5], [b - 4, y1 - 5]], 3, mix(t, "#1a1613", 0.36), [0.5, 0.5])); }));
}
// Two hands on the wall, one brown and one white. x, y is where they meet.
function hands(x, y, brown, white) {
  const finger = (pts, w, tint, edge) => group(l(pts, w + 1.6, edge), l(pts, w, tint));
  // His sleeve comes down from the shoulder and bends at the elbow on the wall.
  return group(f([[x - 90, y - 42], [x - 79, y - 53], [x - 64, y - 47], [x - 53, y - 30], [x - 43, y - 14.5], [x - 20, y - 11.5], [x - 20, y + 9.6], [x - 60, y + 9.6], [x - 74, y - 2], [x - 84, y - 22]], brown.sleeve, true), f([[x - 84, y - 24], [x - 74, y - 24], [x - 62, y - 4], [x - 44, y + 3], [x - 20, y + 3], [x - 20, y + 9.6], [x - 62, y + 9.6], [x - 74, y - 2]], brown.under), l([[x - 72, y - 50], [x - 61, y - 42], [x - 51, y - 26], [x - 42, y - 14], [x - 21, y - 11]], 3, brown.light), l([[x - 47, y - 14], [x - 56, y - 7], [x - 62, y - 3]], 2.2, brown.under), l([[x - 51, y - 22], [x - 62, y - 14], [x - 69, y - 12]], 2, brown.under), f(box(x - 25, y - 12, 7, 23), brown.cuff),
    f(P.limb([[x + 60, y - 1], [x + 40, y - 1], [x + 22, y - 1]], [22, 21, 17]), white.sleeve), l([[x + 59, y + 8], [x + 40, y + 8], [x + 22, y + 6]], 3, white.shade), f(box(x + 17, y - 9, 6, 17), white.cuff),
    f([[x - 19, y - 9], [x - 6, y - 12], [x + 8, y - 8], [x + 12, y], [x + 6, y + 9], [x - 8, y + 11], [x - 19, y + 8]], brown.skin, true), f([[x + 18, y - 7], [x + 8, y - 11], [x - 4, y - 9], [x - 9, y - 3], [x - 4, y + 3], [x + 8, y + 7], [x + 18, y + 6]], white.skin, true),
    [0, 1, 2, 3].map((i) => finger([[x + 2 - i * 0.6, y - 7 + i * 4.4], [x - 7, y - 7.4 + i * 4.6], [x - 13 + i * 0.8, y - 4 + i * 4.4]], 3.8, white.skin, white.line)), l([[x + 12, y - 8], [x + 2, y - 13], [x - 7, y - 11]], 4.4, brown.light, [1, 0.6]));
}

// ---- the ledge ----
const LEDGE = { top: 858, edge: 895, foot: 960 };
const PAINT = { top: "#cdbf9f", worn: "#b7a680", light: "#e7dcc1", edge: "#e2d6ba", low: "#a3916c", line: "#5d4a30", cut: "#38281a" };
function ledge() {
  const rnd = dice(17), { top, edge, foot } = LEDGE, c = PAINT, grain = times(26, () => { const x = rnd(0, 1300), y = rnd(top + 5, edge - 5), w = rnd(50, 170); return [[x, y], [x + w, y + rnd(-1, 1)]]; });
  const flake = (x, y, r) => f(times(8, (i) => { const [a, b] = P.polar(x, y, r * rnd(0.6, 1.2), i * 45); return [a, y + (b - y) * 0.42]; }), c.worn);
  return group(f(box(0, top, 1400, foot - top), c.top), P.strokes(grain, 1.3, mix(c.top, c.line, 0.24)), [[52, 884, 12], [470, 868, 11], [938, 885, 12], [1352, 870, 13]].map((q) => flake(...q)), l([[0, top + 1.5], [1400, top + 1.5]], 3, "#40301f"),
    // smaller tries of the same hand
    cut("Catherine", 494, 885, 8.6, { w: 1.1, dark: mix(c.cut, c.top, 0.35), shake: 0.2, seed: 31 }), cut("Catherine", 906, 872, 8.4, { w: 1, dark: mix(c.cut, c.top, 0.4), shake: 0.2, seed: 41 }), cut("Catherine", 70, 872, 8.6, { w: 1, dark: mix(c.cut, c.top, 0.4), shake: 0.2, seed: 51 }), cut("Catherine", 1330, 888, 8.6, { w: 1, dark: mix(c.cut, c.top, 0.4), shake: 0.2, seed: 61 }),
    [["Catherine Earnshaw", 278, 888, 26, 7], ["Catherine Heathcliff", 700, 887, 26, 12], ["Catherine Linton", 1122, 888, 26, 5]].map(([t, x, y, s, seed]) => cut(t, x, y, s, { w: 2.7, dark: c.cut, light: "#f6edd6", shake: 0.13, seed })),
    // the front edge
    f(box(0, edge, 1400, foot - edge), c.edge), l([[0, edge + 1], [1400, edge + 1]], 3.4, "#fbf4e2"), l([[0, edge + 5], [1400, edge + 5]], 1.6, c.low));
}

module.exports = { sky, moor, wall, hands, ledge, LEDGE, COPING, PAINT, f, l };
