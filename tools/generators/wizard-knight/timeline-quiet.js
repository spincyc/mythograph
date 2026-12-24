// The few small scenes on the near bank of The Boy in the Water. Each stands in a light of its own.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const H = require("./worlds-heights");
const { LAPIS, GOLD, GREEN, MADDER } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { NEAR, grounded, lean } = require("./timeline-river");
const { group, times } = K;
const { facet, glow, strokes, limb } = P;

const FLOOR = NEAR + 2, m = 0.84;
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const who = (name, x, o = {}) => C.person(name, { x, y: FLOOR, scale: m, fine: true, ...o });
const able = (state, x, o) => who("able", x, { state, ...o });
const pose = (o, base = "stand") => ({ ...C.POSES[base], ...o });
// Light on the ground and in the air behind a scene, so that it stands out from the dark water.
const lit = (x, w, h, tint) => group([1, 0.72].map((k) => glow([[x - w * k, FLOOR], ...times(9, (i) => { const a = Math.PI * (1 - (i + 0.5) / 9); return [x + Math.cos(a) * w * k, FLOOR - Math.sin(a) * h * k]; }), [x + w * k, FLOOR]], tint)));
// The light he brings back from Skai.
const spark = (x, y, r) => group([1, 0.62].map((k, i) => glow(P.circle(x, y, r * k, 10), i ? GOLD.pale : GOLD.leaf)), f(P.star(x, y, r * 0.72, r * 0.3, 6), "#fff4c4"));

const SCENES = {
  // Half gone into the wind already: the light comes through him.
  bluestone(x) {
    const B = "#8fa3ba", D = "#5b7089", y = FLOOR, knight = able("phantom", x + 26, { scale: 0.86, flip: true, pose: pose({ hands: [[12, -46], [-13, -46]] }) });
    return group(lit(x, 78, 118, "#b9d3e6"), F([[x - 62, y], [x - 64, y - 66], [x - 56, y - 76], [x - 49, y - 62], [x - 40, y - 84], [x - 30, y - 72], [x - 28, y - 46], [x - 16, y - 40], [x - 10, y - 22], [x - 2, y]], B), f([[x - 62, y], [x - 64, y - 66], [x - 56, y - 76], [x - 54, y]], D), strokes([[[x - 52, y - 52], [x - 34, y - 53]], [[x - 48, y - 36], [x - 24, y - 36]], [[x - 52, y - 20], [x - 28, y - 21]]], 1.3, D),
      { lines: [], structures: knight.structures.map((s) => ({ ...s, tint: s.tint && s.kind !== "glow" ? mix(s.tint, "#b9d3e6", 0.2) : s.tint })) }, strokes([[[x + 6, y - 74], [x + 58, y - 77]], [[x, y - 50], [x + 52, y - 53]], [[x + 6, y - 24], [x + 56, y - 26]]], 2.6, "#dfeaf2"),
      grounded(able("boy", x - 30, { hold: null, pose: pose({ hands: [[21, -36], [17, -33]], tilt: 16 }, "kneel") }), FLOOR + 3), F([[x - 18, y - 17], [x + 5, y - 17], [x + 1, y - 6], [x - 2, y], [x - 11, y], [x - 14, y - 6]], "#c9d5df"), f(P.ellipse(x - 6.5, y - 17, 10.5, 2.6, 10), LAPIS.pale));
  },
  // By the spring in Skai. The light is shut in his hands, and he may not use it.
  spring: (x) => group(lit(x, 74, 122, "#c6dbec"), F([[x - 66, FLOOR + 1], [x - 58, FLOOR - 7], [x - 30, FLOOR - 9], [x, FLOOR - 5], [x + 34, FLOOR - 9], [x + 60, FLOOR - 6], [x + 68, FLOOR + 1], [x + 30, FLOOR + 6], [x - 34, FLOOR + 6]], "#eef3f7"), f(P.ellipse(x - 2, FLOOR - 1, 20, 4.4, 12), "#2f56a6"),
    who("valfather", x + 34, { state: "king", scale: 0.86, flip: true, pose: pose({ hands: [[24, -64], [-15, -46]], tilt: 8 }) }), grounded(able("risen", x - 32, { pose: pose({ hands: [[19, -48], [16, -45]], tilt: -12 }, "kneel") }), FLOOR + 3), spark(x - 15, FLOOR - 44, 14)),
  // Tag round a tree in the garden of her palace: she runs, and he runs after her.
  children: (x) => { const run = [[[12, -27], [17, -5], -10], [[-4, -25], [-16, -10], 34]]; return group(lit(x, 72, 116, "#9ec46f"), H.tree(x + 1, FLOOR, 92, "#4f8f52", 5), able("boy", x - 44, { hold: null, pose: pose({ hands: [[25, -66], [-19, -52]], legs: run, tilt: -4 }) }), who("disiri", x + 43, { state: "child", pose: pose({ hands: [[25, -62], [-20, -54]], legs: run, tilt: -6 }) })); },
  // The light slips out of his hand: clouds before the moon, and cold.
  trifle: (x) => group(lit(x, 72, 116, "#8d9fc9"), dot(x + 34, FLOOR - 86, 13, "#f4ecd2"), F([[x + 4, FLOOR - 80], [x + 14, FLOOR - 92], [x + 32, FLOOR - 87], [x + 48, FLOOR - 93], [x + 62, FLOOR - 80], [x + 44, FLOOR - 72], [x + 18, FLOOR - 73]], "#7f88ab"), H.fir(x + 44, FLOOR, 54, "#35503f"), H.fir(x + 60, FLOOR, 38, "#35503f"),
    able("lastfire", x - 24, { pose: pose({ hands: [[23, -90], [-15, -45]], tilt: -10 }) }), spark(x + 1, FLOOR - 87, 17), strokes(times(9, (i) => [[x + 8 + (i % 4) * 11, FLOOR - 66 + i * 6], [x + 4 + (i % 4) * 11, FLOOR - 56 + i * 6]]), 1.7, "#eef4f8")),
  drinks: (x) => group(lit(x, 72, 116, "#cdbd97"), able("spent", x - 25, { pose: pose({ hands: [[28, -62], [-15, -45]], tilt: 9 }) }), who("disiri", x + 27, { state: "puppet", flip: true, pose: pose({ chest: [3, -70], hands: [[17, -66], [15, -62]], tilt: 12 }) }), strokes([[[x + 1, FLOOR - 56], [x + 2, FLOOR - 43]]], 3.4, MADDER.red)),
};

// The pages, and a hand that the book gives to nobody for certain: only its outline.
function letter(x) {
  const k = 1.24, y = FLOOR - 1, leaf = (u, v, t, tint) => K.place(F([[-31, -36], [31, -38], [32, 35], [-30, 37]], tint), u, v, { turn: t });
  const lines = strokes(times(5, (i) => [[-24, -26 + i * 8.6], [15 + ((i * 7) % 11), -26.6 + i * 8.6]]), 2, "#6d5136");
  const pn = (pts, w = 2) => P.pen(pts, w, { tint: "#fbf4e1", press: [0.7, 0.5] });
  const back = [[6, -9], [9, -15], [17, -24], [25, -32], [36, -34], [47, -29], [60, -22]], palm = [[6, -9], [11, -8], [19, -14]], heel = [[13, -7], [10, -2], [13, 3], [21, 4], [24, 8], [33, 7], [37, 9], [45, 6], [52, -1], [60, -4]];
  const hand = group(facet([...back, ...[...heel].reverse()], "#18264c"), P.pen([[0, 1], [9, -13], [34, -52]], 2.8, { tint: "#f7f0dc", press: [0.4, 1] }), F([[21, -34], [26, -54], [42, -72], [43, -58], [31, -38]], "#f7f0dc"), pn(back), pn(palm), pn(heel), pn([[13, -7], [22, -9], [30, -15]], 1.7), pn([[21, 4], [27, 0], [31, -5]], 1.7), pn([[33, 7], [36, 2], [40, -2]], 1.5));
  return K.place(group(leaf(-16, -33, -7, "#cdbd97"), leaf(-10, -33, 2, "#f4e9cc"), K.place(lines, -10, -33, { turn: 2 }), K.place(hand, 12, -14)), x, y, { scale: k });
}
const quiet = (name, x) => lean(SCENES[name](x), { crisp: 18, tiny: 1.4, reach: 0.32 });

module.exports = { FLOOR, SCENES, quiet, letter, spark, mix };
