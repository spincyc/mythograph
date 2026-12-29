// What only the tours of the two houses show. All of it lies under the finished picture, so that a reader
// who has chosen no tour sees one hour of one night. The reader lifts the parts of a tour to the top.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const N = require("./cast-night");
const A = require("./dossier-asylum");
const X = require("./dossier-carfax");
const { f, flat, line, glow, box, many } = require("./castle-stone");
const { group, belongs, place, times } = K;

const NIGHT = "One night, two houses", RENFIELD = "Renfield waits for his master", PAPERS = "How the papers come through the fire", BOXES = "The boxes in the chapel";

// The ways between the houses, as a person has to go.
const WAY = {
  down: [[1304, 690], [1238, 694], [1196, 700], [1150, 754], [1112, 802], [1092, 806]],
  cell: [[1040, 806], [976, 806]],
  up: [[1112, 796], [1150, 754], [1188, 704], [1150, 634], [1112, 566], [1040, 560], [976, 556]],
  lawn: [[866, 780], [800, 780], [700, 740], [600, 690], [540, 640]],
  escape: [[856, 734], [854, 684], [824, 656], [776, 654], [714, 676], [648, 680], [590, 662], [552, 628], [538, 588]],
  over: [[520, 590], [512, 520], [516, 480]],
  chapel: [[470, 478], [420, 480], [330, 484], [240, 482]],
  door: [[140, 482], [70, 474]],
  round: [[538, 588], [500, 545], [430, 518], [300, 508], [150, 507], [60, 504]], // before the house, outside, to its great door
  in: [[976, 798], [1040, 798]],
};
const go = (...legs) => legs.flatMap((l) => (typeof l === "string" ? (l[0] === "-" ? [...WAY[l.slice(1)]].reverse() : WAY[l]) : [l]));

// A tour with pictures of its own has to bring its road as well: a row of steps, light on dark.
function road(points, tint, { step = 19, r = 2.2, marks = 5 } = {}) {
  const dots = [], heads = [];
  let left = 0, n = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let d = left; d < l; d += step) {
      const [x, y] = [a[0] + u[0] * d, a[1] + u[1] * d];
      if (marks && ++n % marks === 0) heads.push([[x + u[0] * 5, y + u[1] * 5], [x - u[0] * 3 - u[1] * 4, y - u[1] * 3 + u[0] * 4], [x - u[0], y - u[1]], [x - u[0] * 3 + u[1] * 4, y - u[1] * 3 - u[0] * 4]]);
      else dots.push([x, y]);
      left = d + step - l;
    }
  }
  const wider = (h) => { const c = [0, 1].map((k) => h.reduce((t, p) => t + p[k], 0) / h.length); return h.map(([x, y]) => [c[0] + (x - c[0]) * 1.5, c[1] + (y - c[1]) * 1.5]); };
  return group(many([...dots.map(([x, y]) => P.circle(x, y, r + 1.3, 5)), ...heads.map(wider)], "#0a0f16"), many(dots.map(([x, y]) => P.circle(x, y, r, 5)), tint), many(heads, tint));
}

// The people of the tours are drawn with fewer strokes than those of the night itself.
const who = (name, o) => X.plain(C.person(name, o), 2, 200);
// At rest Renfield stands at the sash. A tour lights him there only when it tells of it.
const SASH = ["dr-house-one-night/ev-renfield-lets-him-in", "dr-house-renfield/ev-seward-renfield", "dr-house-renfield/ev-renfield-lets-him-in"];
const S = A.SIZE, LAMP = { light: "lamp", from: [0.4, -0.8] };
// "there was a big bat, which sat on the window-sill" (Ch. 18): the council, and who listens to it.
function council() {
  const { x, y, h } = A.L.study, foot = y + h;
  // It has folded its wings, and the pane behind it is still whole.
  const wing = (s) => [[0, -20], [s * 6, -20], [s * 9.5, -11], [s * 7, 0], [s * 3.4, -4], [0, 1]], bat = group(f([...wing(-1), ...wing(1).reverse(), [3, -21], [4.4, -28], [0.8, -24], [-0.8, -24], [-4.4, -28], [-3, -21]], "#06080c"),
    line([[-6, -20], [-9.5, -11], [-7, 0]], 1, "#b9cbdc", [0.5, 1]), line([[6, -20], [9.5, -11], [7, 0]], 1, "#b9cbdc", [0.5, 1]), many([P.diamond(-1.7, -20, 1.1, 0.9), P.diamond(1.7, -20, 1.1, 0.9)], "#ff4a3a"));
  return group(A.pane(false), place(bat, x + 128, y + 93, { scale: 1.1 }),
    who("arthur", { state: "lord", pose: "sit", x: x + 100, y: foot - 12, scale: S * 0.9, ...LAMP }),
    who("mina", { state: "typist", pose: "sit", x: x + 155, y: foot - 12, scale: S * 0.88, flip: true, ...LAMP }),
    A.desk(), who("vanhelsing", { state: "bag", hold: [null, null], x: x + 62, y: foot - 2, scale: S * 0.94, hands: [[27, -72], [4, -46]], ...LAMP }));
}
// Renfield on his knees, "his whole face and form expressive of the deepest emotion", and the men who will not hear (Ch. 18).
function pleading() {
  const foot = 804;
  return group(who("renfield", { pose: "kneel", over: { lift: -7 }, x: 1040, y: foot, scale: S, light: "lamp", from: [-0.6, -0.8], hands: [[27, -74], [23, -70]], head: -14 }),
    who("vanhelsing", { state: "bag", hold: [null, null], x: 1146, y: foot, scale: S, flip: true, ...LAMP }), who("seward", { state: "doctor", x: 1118, y: foot + 1, scale: S, flip: true, hands: [[20, -62], [-4, -46]], ...LAMP }));
}
// "So when He came I grabbed it tight" (Ch. 21): two nights later Renfield holds the mist with both arms.
function holding() {
  const x = 994, y = 804;
  return group(f([[x - 34, y], [x - 20, y - 24], [x - 14, y - 66], [x - 20, y - 110], [x - 12, y - 150], [x + 4, y - 172], [x + 20, y - 158], [x + 22, y - 118], [x + 17, y - 74], [x + 22, y - 28], [x + 36, y]], A.MIST[0]), f([[x - 22, y], [x - 11, y - 28], [x - 6, y - 68], [x - 11, y - 110], [x - 4, y - 146], [x + 5, y - 162], [x + 13, y - 150], [x + 13, y - 114], [x + 9, y - 72], [x + 13, y - 30], [x + 22, y]], A.MIST[1]),
    glow(P.ellipse(x + 3, y - 142, 14, 8, 14), "#ff4a3a"), many([P.diamond(x - 2, y - 142, 3, 2), P.diamond(x + 8, y - 142, 3, 2)], "#e0222c"),
    who("renfield", { pose: "walk", x: x - 38, y, scale: S, light: "lamp", from: [0.5, -0.8], hands: [[36, -66], [33, -78]], chest: [6, -78] }));
}
// August: over the wall in his night-clothes, and pressed "close against the old ironbound oak door of the chapel" (Ch. 8).
function climbing() {
  return group(who("renfield", { pose: "walk", x: 538, y: 590, scale: 1.02, flip: true, light: "moon", from: [-0.4, -1], hands: [[15, -104], [-10, -100]], feet: [[12, -30], [-9, -8]] }),
    // In August the great door is shut.
    flat(box(37, 392, 8, X.FLOOR - 390), "#8a6b45"), many([box(37, 402, 8, 4), box(37, 436, 8, 4), box(37, 470, 8, 4)], "#c3cfdb"),
    who("renfield", { x: 23, y: X.FLOOR + 5, scale: X.SIZE, light: "moon", from: [-0.6, -1], hands: [[17, -76], [15, -62]] }));
}
// The night of 2 October in the study: "blue flames were flickering amongst the white ashes" (Ch. 21).
function burning() {
  const [x, y] = A.HEARTH, blue = (a, w, h, lean) => group(f(P.flame(a, y, w, h, lean), "#3f7fe0"), f(P.flame(a, y - 1, w * 0.55, h * 0.62, lean), "#bfe2ff"));
  return group(flat(box(x - 22, y - 48, 44, 48), "#0a1226"), glow(P.ellipse(x, y - 18, 40, 34, 18), "#6fb0ff"), glow(P.ellipse(x, y - 14, 26, 24, 16), "#6fb0ff"), blue(x - 12, 13, 28, -2), blue(x + 12, 13, 25, 2), blue(x, 16, 40, 0),
    f([[x - 24, y + 1], [x - 16, y - 5], [x - 4, y - 7], [x + 9, y - 6], [x + 20, y - 4], [x + 25, y + 1]], "#e4e6e4"), many([[[x - 14, y - 5], [x - 5, y - 11], [x - 2, y - 7], [x - 10, y - 2]], [[x + 4, y - 6], [x + 13, y - 11], [x + 16, y - 6], [x + 8, y - 2]]], "#ffffff"));
}
// Mina at the machine.
function typing() {
  const { x, y, h } = A.L.study;
  return group(who("mina", { state: "typist", pose: "sit", x: x + 155, y: y + h - 12, scale: S * 0.92, flip: true, hands: [[25, -38], [22, -36]], head: 10, ...LAMP }), A.desk());
}
// The safe with the other copy in it.
function safe() {
  const { x, y, h } = A.L.study, [a, b] = [x + 7.4, y + h - 48.6];
  return group(flat(box(a, b, 26, 41), "#141a22"), flat(box(a, b + 24, 26, 1.8), "#7f8d9c"), many(times(3, (i) => box(a + 4, b + 20 - i * 4.4, 18, 3.6)), "#fff6df"), glow(box(a, b, 26, 24), "#ffe9b0"), flat([[a, b], [a - 9, b - 4], [a - 9, b + 46], [a, b + 41]], "#566271"));
}
// The twenty-one that are no longer here stand as outlines where the dust is torn up.
function outlines() {
  const gone = times(21, (i) => [82 + (i % 7) * 22.4, X.FLOOR - 26 - Math.floor(i / 7) * 16.6]);
  return group(many(gone.flatMap(([a, b]) => [box(a, b, 20.6, 1.2), box(a, b + 13.8, 20.6, 1.2), box(a, b, 1.2, 15), box(a + 19.4, b, 1.2, 15)]), "#e8c98a"));
}
// A piece of the Wafer lies on each of the twenty-nine, as the men leave them on the morning of 3 October (Ch. 22).
const wafers = () => many(X.ends().map(([a, b, w]) => P.circle(a + w - 4.4, b + 7.6, 2.1, 10)), "#ffffff");

function toursOnly() {
  return group(
    // The men leave the house by its door, which is not on this side: their road begins again on the grass.
    belongs(NIGHT, road(go("down", "cell"), "#ffd98a"), road(go([730, 754], [700, 740], [600, 690], [540, 640], "over", "chapel", "door"), "#ffd98a"), road(go("in", "up"), "#ffd98a")),
    belongs(RENFIELD, road(go("escape", "round", [22, 492]), "#f0b48c")),
    // Each of these scenes comes and goes with its stop, so that nobody stands three times in one room.
    belongs("dr-house-one-night/ev-bat-shot", council()), belongs(["dr-house-one-night/ev-renfield-pleads", "dr-house-renfield/ev-renfield-pleads"], pleading()),
    belongs("dr-house-renfield/ev-renfield-carfax", climbing()), belongs("dr-house-renfield/ev-fire-and-blood", holding()),
    belongs(PAPERS, A.desk(), A.safe()), belongs(["dr-house-papers/ev-manifold-reunion", "dr-house-papers/doc-mina-manifold"], typing()), belongs(["dr-house-papers/ev-fire-and-blood", "dr-house-papers/doc-fire-ch21"], burning()), belongs("dr-house-papers/doc-fire-ch21", safe()),
    belongs(["dr-house-boxes/ev-boxes-rail-london", "dr-house-boxes/ev-carfax-29"], outlines()), belongs(BOXES, X.pile()), belongs("dr-house-boxes/ev-sweep-49", wafers()),
  );
}

module.exports = { go, toursOnly, SASH, NIGHT, RENFIELD, PAPERS, BOXES };
