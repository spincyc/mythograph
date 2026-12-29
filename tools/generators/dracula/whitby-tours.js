// What only the tours of Whitby show. All of it lies under the finished picture, so that a reader who
// has chosen no tour sees one night and nothing else. The reader lifts the parts of a tour to the top.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const N = require("./cast-night");
const T = require("./whitby-town");
const { f, flat, line, glow, box, many } = require("./castle-stone");
const { group, belongs, place, times } = K;

const RUN = "Mina’s run", SHIP = "The ship with the dead man", SUMMER = "Lucy’s summer";

// The ways of the town, piece by piece, as a person has to go: along the terrace, down to the quay,
// over the bridge, behind the houses of the far shore and up the church stairs.
const WAY = {
  terrace: [[90, 934], [160, 926], [206, 922]],
  quay: [[420, 930], [540, 938], [690, 912], [840, 884], [990, 848], [1130, 804], [1240, 770], [1330, 744]],
  bridge: [[1316, 716], [1290, 680]],
  town: [[1262, 646], [1240, 616], [1190, 600], [1090, 596], [980, 570], [916, 530], [896, 500]],
  stairs: [[888, 466], [874, 440]],
  up: [[850, 404], [826, 362], [818, 334], [812, 308]],
  graves: [[760, 312], [700, 314]],
  seat: [[640, 320], [560, 330], [500, 334]],
  strand: [[640, 604], [760, 600], [860, 560], [896, 510]],
  mole: [[330, 562], [240, 552], [214, 520]],
};
const go = (...legs) => legs.flatMap((l) => (typeof l === "string" ? (l[0] === "-" ? [...WAY[l.slice(1)]].reverse() : WAY[l]) : [l]));

// A tour that has pictures of its own has to bring its road as well: the reader draws no line for it.
// The road is a row of steps, dark under light, with a mark now and then for the way it goes.
function road(points, tint, { step = 9, r = 1.9, marks = 0 } = {}) {
  const dots = [], heads = [];
  let left = 0, n = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let d = left; d < l; d += step) {
      const [x, y] = [a[0] + u[0] * d, a[1] + u[1] * d];
      if (marks && ++n % marks === 0) heads.push([[x + u[0] * 5, y + u[1] * 5], [x - u[0] * 3 - u[1] * 4, y - u[1] * 3 + u[0] * 4], [x - u[0] * 1, y - u[1] * 1], [x - u[0] * 3 + u[1] * 4, y - u[1] * 3 - u[0] * 4]]);
      else dots.push([x, y]);
      left = d + step - l;
    }
  }
  return group(line(points, r * 2 + 0.8, "#0a111c", [1, 1]), many(dots.map(([x, y]) => P.circle(x, y, r, 6)), tint), many(heads, tint));
}

// Mina on her way: along the quay, on the bridge, and on the stairs.
const small = (x, y, scale, flip) => C.person("mina", { state: "whitby", pose: "walk", x, y, scale, flip, light: "moon", from: [-0.6, -1] });
// "The coffin was carried by captains all the way from Tate Hill Pier up to the churchyard" (Ch. 7).
function bearers() {
  const man = (x, y) => [f([[x - 3, y], [x - 3.4, y - 9], [x - 2, y - 12.6], [x + 2, y - 12.6], [x + 3.4, y - 9], [x + 3, y]], "#0b1019"), f(P.circle(x, y - 15, 2.2, 10), "#c9ab95"), flat([[x - 2.6, y - 15.6], [x + 2.6, y - 15.6], [x + 1.8, y - 18.2], [x - 1.8, y - 18.2]], "#0b1019")];
  return group(man(866, 430), man(873, 442), man(880, 455), flat([[858, 414], [863, 410], [888, 446], [884, 451]], "#8a6b45"), flat([[858, 414], [884, 451], [884, 455.6], [858, 418.6]], "#5e452b"), man(859, 435), man(866, 448), man(873, 461));
}
// The goods train that takes the boxes to London.
function train() {
  const wheels = (xs, y, r) => many(xs.map((x) => P.circle(x, y, r, 12)), "#080c13"), wagon = (x) => group(flat(box(x, -13, 38, 9), "#5e4a38"), flat(box(x, -13, 38, 1.6), "#a98a63"), many([box(x + 2, -21, 10, 8), box(x + 13, -21, 10, 8), box(x + 24, -21, 10, 8), box(x + 8, -29, 10, 8), box(x + 19, -29, 10, 8)], "#a98a63"), many([box(x + 9.6, -21, 2.4, 8), box(x + 20.6, -21, 2.4, 8), box(x + 31.6, -21, 2.4, 8), box(x + 15.6, -29, 2.4, 8), box(x + 26.6, -29, 2.4, 8)], "#6b533b"), wheels([x + 8, x + 30], -2.6, 3.6));
  const track = group(flat(box(-22, -0.6, 190, 6.4), "#20262f"), many(times(24, (i) => box(-20 + i * 7.9, 0.4, 3.4, 4.4)), "#5e4a38"), flat(box(-22, 0.6, 190, 1.4), "#a9bacb"));
  return place(group(track, wagon(0), wagon(42), flat(box(84, -26, 20, 21), "#1f3a35"), flat(box(82, -29, 24, 3.4), "#0d1a1a"), flat(box(88, -22, 11, 8), "#ffcf7a"), f([[104, -21], [128, -21], [131, -14], [128, -6], [104, -6]], "#2c5049"), flat(box(119, -31, 5, 11), "#0d1a1a"), flat(box(109, -25, 6, 5), "#c9a75a"), wheels([90, 101], -4, 5.2), wheels([113, 124], -3, 4), f([[121, -33], [114, -41], [102, -43], [90, -51], [74, -50], [84, -44], [98, -39], [112, -34]], "#9aa8b6")), 1262, 790, { turn: -13.5, scale: 0.94 });
}

function toursOnly() {
  const seat = { x: T.SEAT[0], y: T.SEAT[1] + 3, eyes: true };
  return group(
    belongs(RUN, road(go([90, 934], [206, 922], "quay", "bridge", "town", "stairs", "up", "graves", "seat"), "#ffd98a", { marks: 7 })),
    belongs(SHIP, road([[318, 451], [248, 452], [186, 455], [152, 468], [160, 492], [184, 516], [190, 552], [236, 574], [290, 566], [350, 562], [430, 578], [540, 600], [640, 604], ...go("strand", "stairs", "up")], "#a9dcf0", { step: 11, r: 1.9, marks: 8 })),
    belongs(SUMMER, road(go("terrace", "quay", "bridge", "town", "stairs", "up", "graves", "seat"), "#e6b6cd", { step: 13, r: 1.8 }), road([[440, 330], [320, 380], [220, 440], [160, 400]], "#e6b6cd", { step: 13, r: 1.8, marks: 6 })),
    belongs(["dr-whitby-run/ev-lucy-cliff", "dr-whitby-run/ev-lucy-found", "dr-whitby-summer/ev-lucy-cliff", "dr-whitby-summer/ev-red-eyes"], N.atTheSeat(seat)),
    belongs("dr-whitby-run/ev-mina-runs", small(1010, 850, 0.46), small(1286, 676, 0.36, true)),
    belongs(["dr-whitby-run/ev-lucy-found", "dr-whitby-run/ev-mud-shoes"], small(858, 418, 0.24, true)),
    belongs("dr-whitby-ship/ev-demeter-wreck", glow([[330, 318], [336, 326], [196, 566], [40, 530]], "#fff3cf"), glow([[331, 319], [335, 325], [170, 556], [80, 536]], "#fff3cf"), place(T.demeter({ sails: true }), 186, 592, { scale: 0.56, turn: -5 })),
    belongs("dr-whitby-ship/thing-wheel-beads", C.person("captain", { state: "wheel", x: 470, y: 577, scale: 0.36, light: "moon", from: [1, -0.6] }), C.beast("dog", { x: 640, y: 584, scale: 0.72, light: "moon", from: [1, -0.6], turn: -12 })),
    belongs("dr-whitby-ship/ev-swales-dead", bearers()),
    belongs("dr-whitby-ship/ev-boxes-rail-london", train()),
    belongs("dr-whitby-summer/ev-bat-crescent", N.bat({ x: 132, y: 806, scale: 1.7, turn: -10 })),
    belongs(["dr-whitby-summer/ev-lying-stones", "dr-whitby-summer/thing-canon-stone", "dr-whitby-summer/ev-swales-dead"], C.person("swales", { state: "bench", pose: "sit", x: 602, y: 338, scale: 0.46, flip: true, light: "moon", from: [0.6, -1] }), many([box(588, 326, 32, 4), box(592, 330, 24, 9)], "#8b949e")),
  );
}

module.exports = { go, toursOnly, RUN, SHIP, SUMMER };
