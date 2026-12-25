// The end of the year: fog in the west, snow in the east, and what happens on it in November.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, flat, line, glow, box, many, halo } = require("./castle-stone");
const { rock, mesh } = require("./timeline-east");
const { warm } = require("./timeline-sky");
const { man, HAVE } = require("./timeline-small");
const { group, dice, times } = K;

// Fog lies along the way of the ship. It goes with her as far as the river.
function fog() {
  const bank = (pts, t) => f(pts, t);
  return group(
    bank([[262, 344], [268, 312], [296, 300], [350, 300], [430, 306], [500, 300], [580, 304], [660, 298], [740, 298], [806, 301], [880, 297], [918, 306], [892, 321], [820, 338], [720, 354], [650, 348], [560, 358], [480, 352], [420, 360], [340, 352], [290, 358]], "#93a5b8"),
    bank([[274, 326], [306, 308], [370, 310], [440, 318], [510, 310], [600, 314], [690, 306], [752, 311], [816, 323], [762, 330], [700, 336], [610, 332], [520, 342], [430, 336], [340, 340], [300, 344]], "#b9c7d5"),
    bank([[330, 322], [400, 318], [470, 326], [550, 318], [640, 322], [730, 316], [780, 322], [740, 326], [660, 328], [570, 328], [480, 334], [390, 328]], "#dbe5ee"));
}
// Snow under the castle, steep, with the moon on it.
function slope() {
  const top = [[690, 306], [740, 294], [790, 290], [840, 286], [880, 282], [930, 280], [984, 262]], low = [[690, 340], [736, 362], [782, 396], [826, 440], [872, 486], [922, 520], [964, 548]];
  const rows = times(5, (r) => top.map(([x, y], i) => { const v = r / 4, rnd = dice(40 + r * 9 + i), j = r && r < 4 && i && i < 6; return [x + (low[i][0] - x) * v + (j ? rnd(-10, 10) : 0), y + (low[i][1] - y) * v + (j ? rnd(-8, 8) : 0)]; }));
  return group(f([[660, 306], ...top, [984, 420], [968, 560], ...[...low].reverse(), [650, 330]], "#c3d0dd"), rock(rows, { pale: ["#eef4f9", "#dbe5ee", "#cbd7e3"], deep: ["#aebdcd", "#9db0c3", "#8da2b8"], seed: 14, turn: 1 }), P.pen(low, 2, { tint: "#ffffff", press: [0.3, 0.3] }));
}

// ---- the ring in the snow ----
// On the night of 4 November Van Helsing draws a ring round the place where Mina sits, and breaks the
// Wafer over it. The fire is outside. Three women come in the wheeling mist and snow, and point, and
// call her sister (Ch. 27).
const RING = [890, 464];
function ring(show) {
  const [x, y] = RING, ghost = (a, b, hair, flip, k = 1) => { const m = (p) => p.map(([q, r]) => [a + (flip ? -q : q) * k, b + r * k]); return group(f(m([[-4, -37], [4, -38], [7, -32], [22, -38], [23, -35], [9, -26], [6, -20], [10, -8], [14, 2], [2, 0], [-6, 5], [-14, 1], [-9, -10], [-6, -22], [-8, -31]]), "#ffffff"), f(m([[-4, -37], [-1, -36], [-3, -20], [-4, -8], [-6, 5], [-14, 1], [-9, -10], [-6, -22], [-8, -31]]), "#a9bfd6"), f(m([[-7, -45], [-2, -50], [4, -48], [5, -44], [0, -44], [-1, -38], [-4, -30], [-9, -24], [-13, -27], [-10, -36]]), hair), f(m([[-1, -46], [4, -45], [6, -42], [4, -39], [1, -37.6], [-2, -40]]), "#f6f2ef"), many([m([[2, -39.6], [4.4, -40], [3.4, -38.6]])], "#c8202c")); };
  const flakes = dice(8);
  return group(
    // Night lies on this part of the snow.
    f([[x - 128, y - 92], [x - 60, y - 114], [x + 10, y - 118], [x + 72, y - 106], [x + 78, y - 20], [x + 74, y + 26], [x + 20, y + 40], [x - 30, y + 16], [x - 76, y - 28]], "#33475f"), f([[x - 104, y - 84], [x - 50, y - 104], [x + 10, y - 108], [x + 66, y - 96], [x + 70, y - 18], [x + 60, y + 22], [x + 18, y + 28], [x - 24, y + 6], [x - 66, y - 34]], "#263850"),
    show("ev-ring-in-snow",
    ghost(x - 74, y - 28, "#141017", false, 0.86), ghost(x - 51, y - 33, "#e2b95c", false, 0.9), ghost(x - 29, y - 27, "#141017", false, 0.86),
    P.pen(P.ellipse(x + 22, y + 2, 42, 11, 24).concat([P.ellipse(x + 22, y + 2, 42, 11, 24)[0]]), 2.4, { tint: "#ffffff", press: [1, 1] }), glow(P.ellipse(x + 22, y + 2, 41, 10, 20), "#ffffff"), glow(P.ellipse(x + 22, y + 2, 34, 8, 20), "#ffffff"),
    halo(x - 32, y - 2, 30, "#ff9d47", 3), many([[[x - 40, y + 5], [x - 23, y + 1], [x - 22, y + 3.4], [x - 39, y + 8]], [[x - 40, y + 1], [x - 24, y + 5], [x - 24, y + 8], [x - 41, y + 3.6]]], "#3b2418"), warm(f(P.flame(x - 32, y + 3, 15, 24, 1.6), "#ff8a35"), 4), f(P.flame(x - 31, y + 3, 8, 14, 1), "#ffe9a8"),
    C.person("mina", { state: "scarred", x: x + 34, y: y + 4, scale: 0.6, pose: "sit", flip: true, light: "fire", from: [-1, -0.1], fine: false }), C.person("vanhelsing", { state: "furs", x: x + 12, y: y + 5, scale: 0.6, pose: "reach", flip: true, light: "fire", from: [-1, -0.1], fine: false }),
    many(times(34, () => P.diamond(x + flakes(-118, 70), y + flakes(-98, 24), flakes(0.7, 1.5))), "#ffffff")));
}

// ---- seven years later ----
// At home, seven years later: Van Helsing sums it all up "with our boy on his knee" (Note).
const GREEN = [944, 342];
function after() {
  const [x, y] = GREEN, d = { light: "day", from: [-1, -0.7] };
  return group(f([[x - 44, y + 2], [x - 30, y - 5], [x + 2, y - 7], [x + 30, y - 6], [x + 34, y + 10], [x + 4, y + 14], [x - 26, y + 11]], "#5d8a5c"), f([[x - 44, y + 2], [x - 30, y - 5], [x + 2, y - 7], [x + 30, y - 6], [x + 10, y + 2], [x - 20, y + 4]], "#9cc07c"),
    man("jonathan", { ...d, state: "london", x: x - 17, y: y + 2, h: 28, coat: "#8a7b62" }), man("mina", { ...d, state: "whitby", x: x + 19, y: y + 3, h: 27, flip: true }),
    many([box(x - 6, y - 15, 1.6, 18), box(x - 6, y - 5, 9, 1.6), box(x + 1.6, y - 5, 1.4, 8)], "#4a2f1e"), man("vanhelsing", { ...d, state: "bag", x: x - 1, y: y + 3, h: 28, pose: "sit" }), man("arthur", { ...d, state: "lord", x: x + 5, y: y - 3.4, h: 15, pose: "sit", flip: true, coat: "#e6edf3", legs: "#4d5b70" }));
}

module.exports = { fog, slope, ring, after, RING, GREEN };
