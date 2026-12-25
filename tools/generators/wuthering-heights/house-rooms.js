// The rooms of the farmhouse, each lit at its own hour, with the people who are in it at that hour.
// Furniture is what the book puts there: the dresser, the guns and the canisters (Ch. 1, ¶13), the oak bed
// (Ch. 3, ¶3), the crimson curtains torn from their rings (Ch. 13, ¶58), the indigo quilt (Ch. 13, ¶54).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const S = require("./house-setting");
const { hand } = require("./cast-figure");
const { child, toddler } = require("./cast-child");
const { carved } = require("./house-carving");
const { figure } = require("./window-small");
const { person, tinted, f, l, lerp } = require("./cast-room");
const { group, times, dice, box, belongs } = K;
const { mix } = C;
const { FIRE, ROOMS } = S;

const SIZE = 0.88; // everybody in the house is drawn to one scale
const WARM = "#f5a955", COLD = "#c6d5de";
const clip = (points, [a, b, c, d]) => points.map(([x, y]) => [Math.max(a, Math.min(c, x)), Math.max(b, Math.min(d, y))]);
const glow = (room, x, y, rx, ry, tints) => { const rnd = dice(Math.round(x + y)); return tints.map((t, i) => { const k = 1 - i / tints.length; return f(clip(times(15, (n) => P.polar(x, y, 1, n * 24)).map(([a, b]) => { const j = rnd(0.9, 1.08); return [x + (a - x) * rx * k * j, y + (b - y) * ry * k * j]; }), room), t); }); };
const walls = (room, tint) => f(box(room[0], room[1], room[2] - room[0], room[3] - room[1]), tint);
const who = (id, at, more = {}) => person(id, { at, scale: SIZE, ...more });
const boards = (x0, x1, y, h, tint) => group(f(box(x0, y, x1 - x0, h), tint), l([[x0, y + 1], [x1, y + 1]], 2, mix(tint, "#ffffff", 0.3)));
const candle = (x, y, s = 1) => group(f(P.ellipse(x, y - 13 * s, 13 * s, 15 * s, 10), "#c8752f"), f(P.ellipse(x, y - 13 * s, 7 * s, 10 * s, 8), "#ffb84a"), f(box(x - 1.8 * s, y - 9 * s, 3.6 * s, 9 * s), "#f3ebda"), f([[x - 2.4 * s, y - 9 * s], [x, y - 19 * s], [x + 2.4 * s, y - 9 * s]], "#fff0c4"));
// A lattice in a deep wall, with the night or the day behind it.
const lattice = (x, y, w, h, { sky = ["#5d778b", "#8fa5b3"], bars = "#1b1410", nx = 3, ny = 3 } = {}) => group(f(box(x - 7, y - 7, w + 14, h + 14), "#2b1d14"), f(box(x, y, w, h), sky[0]), f([[x, y + h], [x, y + h * 0.5], [x + w, y + h * 0.3], [x + w, y + h]], sky[1]), times(nx - 1, (i) => l([[x + (w * (i + 1)) / nx, y], [x + (w * (i + 1)) / nx, y + h]], 2, bars)), times(ny - 1, (i) => l([[x, y + (h * (i + 1)) / ny], [x + w, y + (h * (i + 1)) / ny]], 2, bars)), f(box(x - 10, y + h + 5, w + 20, 5), "#6b543c"));

const joists = (x0, x1, y, step, tint, lit) => times(Math.floor((x1 - x0) / step), (i) => { const x = x0 + (i + 0.5) * step; return group(f(box(x - 5, y, 10, 9), tint), l([[x - 5, y + 9], [x + 5, y + 9]], 1.8, lit)); });
const planks = (x0, x1, y0, y1, n, tint) => times(n - 1, (i) => { const x = x0 + ((x1 - x0) * (i + 1)) / n; return l([[x, y0], [x, y1]], 1.2, tint); });
const ham = (x, y, s, t = "#8a4326") => group(l([[x, y - 12 * s], [x, y]], 1.4, "#1d0d07"), f(K.smooth([[x - 2 * s, y - 3 * s], [x - 7 * s, y + 8 * s], [x - 4 * s, y + 16 * s], [x + 4 * s, y + 16 * s], [x + 7 * s, y + 8 * s], [x + 2 * s, y - 3 * s]], 6), t), l([[x + 2 * s, y], [x + 5 * s, y + 9 * s]], 1.8, "#e0935a"));

// ---- the house: the great fire, and everybody who has not noticed yet (Ch. 5, ¶7) ----
function flames(x, y, w, h, seed = 2) {
  const rnd = dice(seed), tongue = (dx, k, wide, lean, t) => f(K.smooth([[x + dx - wide, y], [x + dx - wide * 1.06, y - h * k * 0.3], [x + dx - wide * 0.5 + lean * 0.4, y - h * k * 0.66], [x + dx + lean, y - h * k], [x + dx + wide * 0.4 + lean * 0.3, y - h * k * 0.6], [x + dx + wide * 0.98, y - h * k * 0.34], [x + dx + wide, y]], 7), t);
  const row = (n, k, wide, t) => times(n, (i) => { const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1; return tongue(u * w * 0.36 * k ** 0.6, k * (1 - 0.34 * u * u) * rnd(0.82, 1.12), w * wide, rnd(-0.07, 0.09) * w, t); });
  return group(row(5, 0.98, 0.15, FIRE[4]), row(4, 0.8, 0.14, FIRE[5]), row(4, 0.56, 0.12, FIRE[6]), row(3, 0.34, 0.1, "#ffd24a"), row(1, 0.24, 0.12, "#fff0b0"));
}
const log = (x0, y0, x1, y1, w) => group(l([[x0, y0], [x1, y1]], w, "#2a140c"), l([[x0, y0 - w * 0.25], [x1, y1 - w * 0.25]], w * 0.3, FIRE[4]));
function dresser(x0, x1, top, floor) {
  const wood = "#3c1f12", dark = "#241009", light = "#8a4a22", w = x1 - x0, shelves = [top + 40, top + 80, top + 120], rnd = dice(3);
  // Pewter is grey, and the fire lies on it as a red light. No copper shines here (Ch. 1, ¶13).
  const plate = (x, y, r) => group(f(P.ellipse(x, y, r, r, 14), "#5d6469"), f(P.ellipse(x - r * 0.06, y, r * 0.88, r * 0.9, 14), "#a4adb2"), f(P.ellipse(x, y, r * 0.6, r * 0.62, 12), "#7b858b"), f([[x - r * 0.96, y - r * 0.1], [x - r * 0.8, y - r * 0.56], [x - r * 0.4, y - r * 0.86], [x - r * 0.3, y - r * 0.6], [x - r * 0.6, y - r * 0.3], [x - r * 0.7, y + r * 0.2]], "#e2683a"), f([[x + r * 0.1, y + r * 0.86], [x + r * 0.62, y + r * 0.6], [x + r * 0.86, y + r * 0.1], [x + r * 0.7, y + r * 0.1], [x + r * 0.46, y + r * 0.5]], "#dfe6e9"));
  const jug = (x, y, s) => group(f([[x - 7 * s, y], [x - 9 * s, y - 12 * s], [x - 5 * s, y - 20 * s], [x - 6 * s, y - 26 * s], [x + 6 * s, y - 25 * s], [x + 4 * s, y - 19 * s], [x + 8 * s, y - 11 * s], [x + 6 * s, y]], "#aab3b8"), f([[x - 7 * s, y - 1], [x - 8.6 * s, y - 12 * s], [x - 4.6 * s, y - 20 * s], [x - 2 * s, y - 12 * s]], "#e2683a"), l([[x + 1 * s, y - 24 * s], [x, y - 12 * s], [x + 2 * s, y - 2 * s]], 2, "#eef2f4"), l([[x + 5 * s, y - 22 * s], [x + 13 * s, y - 17 * s], [x + 7 * s, y - 7 * s]], 2, "#7b858b"));
  return group(f(box(x0, top, w, floor - top), wood), f(box(x0 + 5, top + 8, w - 10, 118), dark), shelves.map((y, r) => group([0, 1, 2, 3].map((i) => { const x = x0 + 20 + i * ((w - 40) / 3); return r === 1 && i % 3 === 2 ? jug(x, y - 1, 1.1) : r === 2 && i === 0 ? jug(x, y - 1, 1.15) : plate(x, y - 16, 14 + rnd(-0.6, 0.8)); }), f(box(x0 + 3, y - 2, w - 6, 5), light))), f(box(x0 - 4, top + 130, w + 4, 8), light), f(box(x0 + 4, top + 142, w - 8, 18), "#4d2917"), [0.25, 0.75].map((k) => f(P.ellipse(x0 + w * k, top + 151, 2.6, 2.6, 6), "#d58a4c")), f(K.smooth([[x0 + 14, floor], [x0 + 14, floor - 34], [x0 + w * 0.5, floor - 48], [x1 - 14, floor - 34], [x1 - 14, floor]], 8), "#120805"));
}
// The liver-coloured pointer in the arch, with her chin on her paws and two of her puppies (Ch. 1, ¶13).
const dog = (x, y) => group(f(K.smooth([[x - 26, y], [x - 28, y - 12], [x - 16, y - 21], [x + 8, y - 23], [x + 26, y - 15], [x + 28, y]], 8), "#7a3f28"), l([[x - 20, y - 20], [x + 4, y - 23], [x + 22, y - 18]], 2, "#c9784a"), f(P.limb([[x - 50, y - 1.6], [x - 36, y - 2], [x - 20, y - 4]], [5, 5.4, 7], { cap: true }), "#b56c44"), f(K.smooth([[x - 51, y - 8], [x - 49, y - 13], [x - 38, y - 17], [x - 33, y - 24], [x - 22, y - 25], [x - 15, y - 16], [x - 20, y - 7], [x - 34, y - 4], [x - 46, y - 4]], 6), "#a35a38"), f([[x - 52, y - 12], [x - 47, y - 13], [x - 47, y - 9], [x - 51, y - 8]], "#120805"), f(P.circle(x - 37, y - 15, 1.8, 6), "#120805"), f([[x - 30, y - 23], [x - 21, y - 23], [x - 15, y - 12], [x - 19, y - 3], [x - 27, y - 8], [x - 31, y - 15]], "#4a2214"),
  [[0, -5], [15, -4]].map(([a, b]) => group(f(P.ellipse(x + a, y + b, 8, 5, 9), "#c98a5c"), f(P.circle(x + a - 7, y + b - 2, 4, 8), "#d99a68"), f([[x + a - 7, y + b - 6], [x + a - 3, y + b - 4], [x + a - 4, y + b + 1]], "#6b341f"))));
// The chimney leans a little towards the front of the house on its way down, so that the fire stands near the door.
const HEARTH = 600;
function bare() {
  const r = ROOMS.house, [x0, y0, x1, y1] = r, X = HEARTH, floor = y1 - 26;
  return group(walls(r, FIRE[0]), glow(r, X, 770, 330, 290, ["#6d2814", FIRE[1], "#9a3b1b", FIRE[2], "#b84e23"]), f(box(x0, floor, x1 - x0, 26), "#a8806a"), f([[X - 170, floor], [X + 170, floor], [X + 214, y1], [X - 214, y1]].map(([x, y]) => [Math.max(x0, x), y]), "#dcb290"), f([[X - 90, floor], [X + 90, floor], [X + 122, y1], [X - 122, y1]], "#ffe0b0"),
    // smooth white stone (Ch. 1, ¶13), in two rows of flags
    [[0, 11, 52, 26], [11, 26, 61, 0]].map(([a, b, wide, off]) => [l([[x0, floor + a], [x1, floor + a]], 1.5, "#7a5747"), times(9, (i) => { const x = x0 + off + i * wide, at = (y) => X + (x - X) * (1 + y * 0.004); return x > x0 && x < x1 - 4 && l([[at(a), floor + a], [Math.min(x1, at(b)), floor + b]], 1.5, "#7a5747"); })]));
}
const dim = { dim: 0.34, shade: "#1d0a05", face: 0.12 }, near = { dim: 0.12, shade: "#5d2213", face: 0.04 };
const table = (x) => group(f(box(x, 772, 76, 6), "#6b3a1f"), l([[x, 773], [x + 76, 773]], 2.2, "#e08a4c"), f(box(x + 6, 778, 5, 44), "#3a1c10"), f(box(x + 66, 778, 5, 44), "#3a1c10"));
// The chimney-breast with the guns, the three canisters and the mouth of the hearth.
function chimney() {
  const [, y0, , y1] = ROOMS.house, X = HEARTH, F = S.FLUE.x, floor = y1 - 26, bend = (w0, w1, t) => f([[F - w0, y0], [F + w0, y0], [X + w1, 690], [X - w1, 690]], t);
  const arch = (rx, ry, y, t) => f(P.ellipse(X, y, rx, ry, 14).map(([a, b]) => [a, Math.min(b, floor)]), t);
  return group(f([[F - 96, y0], [F + 96, y0], [X + 104, 690], [X + 104, floor], [X - 104, floor], [X - 104, 690]], "#3a160c"), bend(40, 72, "#6d2814"), bend(24, 44, FIRE[2]), bend(11, 22, FIRE[3]),
    f(K.smooth([[X - 97, floor], [X - 87, 716], [X - 60, 696], [X, 690], [X + 60, 696], [X + 87, 716], [X + 97, floor]], 10), "#2a0d06"), arch(84, 76, 780, FIRE[2]), arch(66, 60, 786, FIRE[4]), flames(X - 2, floor - 4, 142, 100, 6), log(X - 58, floor - 6, X + 52, floor - 12, 10), log(X - 40, floor - 12, X + 60, floor - 4, 9),
    f(box(X - 112, 676, 224, 10), "#8a4a22"), l([[X - 112, 677], [X + 112, 677]], 2.4, "#f2a35c"), [[-88, "#7a2f2a"], [-66, "#2f4f49"], [-44, "#2e4460"]].map(([d, t]) => group(f(box(X + d - 8, 652, 16, 24), t), f(box(X + d - 5, 647, 10, 6), t), l([[X + d - 8, 660], [X + d + 8, 660]], 2, "#d8a24a"), l([[X + d - 8, 670], [X + d + 8, 670]], 2, "#d8a24a"))),
    [[624, 0], [640, 1]].map(([y, k]) => group(l([[F - 80 + k * 14, y + 4], [F + 74, y]], 3.4, "#140a06", [1, 0.7]), f([[F - 92 + k * 14, y + 1], [F - 60 + k * 14, y + 1], [F - 58 + k * 14, y + 6], [F - 90 + k * 14, y + 11]], "#5a2c16"))));
}
const shelves = () => dresser(752, ROOMS.house[2], ROOMS.house[1] + 8, ROOMS.house[3] - 18);
const room = () => group(bare(), joists(ROOMS.house[0], S.FLUE.x - 100, ROOMS.house[1], 20, "#2a1009", "#b8562a"), ham(412, 622, 0.9), ham(526, 617, 0.7, "#6d3420"), chimney(), shelves());
// Four later hours of this room. They lie under the evening of 1777 (evening(), below) and are seen when the tour of
// the hearth lights its own parts alone: a face at the window (Ch. 17, ¶35); a boy lifted on to the table (Ch. 17,
// ¶88), and the same boy grown, over a book at it, with Cathy behind him (Ch. 32, ¶22); and the key (Ch. 27, ¶42).
function hours() {
  const at = (stops, ...parts) => K.belongs(stops.map((id) => "tour-main-room/" + id), C.within(group(...parts), ROOMS.house));
  const blue = (part) => tinted(part, "#223c50", 0.18), dark = { change: { wear: { coat: { tint: "#2a2529", vest: "#3d3138", neck: "stock", w: 1.1 } } } };
  const face = C.within(blue(C.bust("heathcliff", { state: "snow", x: 455, y: 757, scale: 0.5, head: 4 })), [424, 688, 486, 744]);
  const master = { change: { wear: { coat: { tint: "#3a3438", vest: "#6a4c32", collar: "high", neck: "high", w: 1.1 } } } };
  // Each hour comes and goes with its stop, so that nobody stands three times in one room. The window stays.
  const every = ["ev-40", "ev-23", "ev-30", "ev-38"];
  return group(
    at(every, lattice(424, 688, 62, 56, { sky: ["#1b2732", "#2d4050"], nx: 1, ny: 1 })), at(["ev-40"], face), at(every, l([[439.5, 688], [439.5, 744]], 2, "#1b1410"), l([[474, 688], [474, 744]], 2, "#1b1410")), at(["ev-40"], times(9, (i) => f(P.ellipse(428 + ((i * 23) % 56), 692 + ((i * 17) % 48), 1.7, 1.3, 6), "#ffffff"))),
    at(["ev-23"], who("heathcliff", [540, 822], { flip: true, hands: [[27, -78], [23, -70]], head: 6, ...dark, ...near }), person("hareton-earnshaw", { state: "child", at: [508, 773], scale: 0.68, hands: [[14, -60], [-13, -40]], ...near })),
    at(["ev-38"], who("cathy-linton", [418, 822], { hands: [[25, -58], [30, -54]], neck: [3, -76], head: 14, tilt: 4, ...near }), who("hareton-earnshaw", [441, 822], { pose: "sit", hands: [[24, -47], [18, -44]], head: 18, ...near })), at(["ev-23", "ev-38"], table(448)), at(["ev-38"], f([[456, 771], [466, 765], [477, 770], [488, 765], [498, 771], [477, 774]], "#fff0d0"), l([[477, 770], [477, 773]], 1.6, "#a8683a")),
    at(["ev-30"], who("heathcliff", [850, 822], { flip: true, hands: [[30, -74], [-8, -45]], head: 4, ...master, ...near }), who("cathy-linton", [794, 822], { hands: [[31, -73], [27, -66]], neck: [6, -76], head: 4, change: { mouth: "bared", style: "loose" }, ...near }), l([[823, 754], [823, 741]], 2.6, "#ffd24a"), l(P.circle(823, 737, 4, 8).concat([P.circle(823, 737, 4, 8)[0]]), 2.2, "#ffd24a"), l([[823, 752], [828, 752]], 2.2, "#ffd24a")));
}
// What is painted again goes a hair further with every coat, so that no seam shows where it ends.
const coats = (part, [x0, y0, x1, y1], [left, top, right]) => group(...part.structures.map((s, i, all) => { const k = i / all.length; return C.within({ lines: [], structures: [s] }, [x0 - left * k, y0 - top * k, x1 + right * k, y1]); }));
// The evening of October 1777. It covers the other hours, and it is the first stop of the hearth.
function evening() {
  const [x0, , x1, y1] = ROOMS.house, floor = y1 - 26;
  return group(coats(room(), [x0, 684, 560, y1], [0, 5, 9]), coats(group(bare(), shelves()), [738, 697, x1, y1], [9, 5, 0]), lattice(424, 688, 62, 56), dog(812, floor + 6), table(420), candle(434, 772, 1.1),
    who("joseph", [452, 822], { pose: "sit", flip: false, head: 14, hands: [[25, -46], [20, -42]], ...dim, face: 0.08 }), f([[468, 776], [488, 770], [492, 784], [472, 790]], "#f3dcae"), f([[468, 776], [478, 773], [482, 787], [472, 790]], "#c98a54"),
    who("nelly-dean", [856, 822], { state: "young", pose: "sit", flip: true, head: 12, hands: [[20, -40], [16, -36]], ...dim, rim: { side: 1, tint: WARM } }), l([[848, 786], [832, 776]], 1.8, "#ffe3ae"), f([[844, 788], [828, 786], [830, 804], [840, 802]], "#5f7688"));
}
// The three before the fire, whom the evening and the tour share.
function family() {
  const X = HEARTH, chair = (x, y) => group(f([[x + 10, y - 98], [x + 26, y - 100], [x + 25, y - 26], [x + 26, y], [x + 20, y], [x + 18, y - 24], [x - 18, y - 24], [x - 20, y], [x - 26, y], [x - 24, y - 31], [x + 12, y - 32]], "#2c4031"), l([[x + 11, y - 97], [x + 13, y - 34], [x - 23, y - 30]], 2.4, "#7f9a62"));
  return group(chair(X + 98, 822), who("old-mr-earnshaw", [X + 96, 822], { change: { lid: 1 }, pose: "sit", flip: true, head: 30, neck: [-1, -57], hands: [[8, -30], [-2, -26]], ...dim, face: 0.1, rim: { side: 1, tint: WARM } }),
    who("catherine-earnshaw", [X + 58, 822], { state: "child", flip: true, pose: "sit", hip: [0, -8], neck: [-4, -38], feet: [[34, 0], [30, 0]], hem: [[9, -12], [38, -8], [42, 1], [-10, 1], [-10, -8]], hands: [[16, -14], [20, -12]], head: 16, ...dim, rim: { side: 1, tint: WARM } }), heathcliffLying(X + 17, 818, dim));
}
// He lies on the floor with his head in her lap (Ch. 5, ¶7).
const heathcliffLying = (x, y, dim) => person("heathcliff", { state: "boy", at: [x, y], scale: SIZE, flip: true, hip: [44, -7], neck: [13, -13], feet: [[74, -1], [68, -2]], knees: [-1, -1], hands: [[30, -13], [40, -15]], elbows: [-1, -1], tilt: -84, rim: { side: 1, tint: WARM }, ...dim, dim: 0.16, face: 0 });

// ---- the oak bed: a child outside, a tenant inside, and the master at the door (Ch. 3) ----
function oak() {
  const r = ROOMS.oak, [x0, y0, x1, y1] = r, oakwood = "#4d2f1b", dark = "#26150c", light = "#8f6238", B = { x0: 224, x1: 392, top: 478 };
  const slat = (x, w) => f(box(x, B.top + 6, w, y1 - B.top - 6), oakwood);
  return group(walls(r, "#241a17"), glow(r, 440, 500, 90, 96, ["#33221a", "#4a2c1b", "#6b3d1f"]), f(box(x0, y1 - 6, x1 - x0, 6), "#3a261a"),
    f(box(B.x0, B.top, B.x1 - B.x0, y1 - B.top), dark), glow([B.x0, B.top + 22, B.x1, y1 - 18], 262, 540, 128, 74, ["#5d331a", "#8a4a22", "#b8692c", "#dc8d3c"]),
    // the ledge under the window, with books, and the candle
    f(box(x0, 551, 52, 6), "#cdbf9f"), [[238, 11, "#5b3324"], [250, 9, "#3b4a3a"], [259, 10, "#6b543c"]].map(([x, h, t], i) => f(box(x, 551 - h, 8, h), t)), candle(232, 551, 0.8),
    f(box(B.x0, 564, B.x1 - B.x0, 6), "#d9d0bb"), f([[B.x0 + 4, 564], [330, 560], [B.x1 - 6, 556], [B.x1 - 6, 566], [B.x0 + 4, 568]], "#b9ae97"),
    figure("lockwood", { at: [330, 566], scale: SIZE, change: { hat: null, mouth: "bared", wear: { shirt: { vest: "#e6dcc8", w: 1 } } }, flip: true, pose: "sit", hip: [-4, -12], neck: [12, -37], hands: [[55, -40], [38, -33]], feet: [[-34, -2], [-40, -2]], knees: [1, 1], head: -10, tilt: 18, arm: 25, rim: { side: 1, tint: WARM } }, [{ does: "open", aim: 2, size: 1.5 }, { does: "open", aim: 16, size: 1.3 }]),
    // the case: squares cut out near the top like coach windows, and a panel slid open
    f(box(B.x0 - 2, B.top - 6, B.x1 - B.x0 + 8, 8), light), f(box(B.x0, B.top + 2, B.x1 - B.x0, 22), oakwood), times(6, (i) => f(box(B.x0 + 8 + i * 27, B.top + 6, 18, 13), i < 3 ? "#dc8d3c" : "#8a4a22")), slat(B.x1 - 30, 30), f(box(B.x1 - 25, B.top + 30, 20, 60), dark), f(box(B.x0, y1 - 16, B.x1 - B.x0, 16), oakwood), times(4, (i) => f(box(B.x0 + 8 + i * 42, y1 - 13, 32, 9), dark)), l([[B.x1, B.top], [B.x1, y1]], 3, light),
    who("heathcliff", [434, y1 - 1], { flip: true, change: { skin: "ashen", wear: { shirt: { vest: "#6b5d4c", w: 1.1 } } }, hands: [[15, -58], [27, -52]], rim: { side: 1, tint: WARM } }), candle(410, 532, 0.9));
}
// Outside the same wall: her face, her arm through the broken pane, and a girl of the same name who
// climbs down from this window seventeen years after the other died (Ch. 28, ¶38).
// Her hair and brows go to the colour of the storm, and the skin only grows pale. The face is the one that looks
// through the glass on the sheet of the window: a child’s (Ch. 3, ¶29).
const luma = (t) => [1, 3, 5].reduce((n, i, k) => n + parseInt(t.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0) / 255;
function ghost() {
  const [x, y] = S.HEAD, white = "#e4ecef", scale = 0.74, by = y + 40;
  const mouth = (s) => s.points.every(([a, b]) => { const [u, v] = [(a - x) / scale, (b - by) / scale]; return u > -2 && u < 34 && v > -42 && v < -24; });
  // On the side where the storm pulls at it, her hair has no strands but those that fly.
  const flown = (s) => s.kind === "pen" && s.points.every(([a, b]) => a < x + 6 && (Math.hypot(a - x - 12, b - y + 6) > 30 || b < y - 22));
  const snowy = (part) => ({ lines: [], structures: part.structures.filter((s) => !flown(s)).map((s) => ({ ...s, tint: luma(s.tint) < 0.5 && s.points.some(([a, b]) => (b - by) / scale < -96 || Math.abs((a - x) / scale) > 40) ? mix("#7f98a9", "#eef4f6", Math.min(1, Math.max(0, (luma(s.tint) - 0.08) / 0.3))) : mix(s.tint, "#e4ecef", luma(s.tint) < 0.4 ? 0.3 : mouth(s) ? 0.12 : 0.7) })) });
  const trail = [[8, 30, 150, "#8fa5b3", 24], [-4, 26, 176, "#a9bccb", 19], [6, 22, 124, "#c6d5de", 13], [-14, 20, 138, "#dfe8ec", 8]], all = child("catherine-earnshaw", { state: "child", x, y: by, scale, change: { curl: false, style: "tresses", mouth: "soft", flush: 0, brow: "worn" }, only: "face" });
  return group(trail.map(([dx, from, to, t, w]) => { const p = K.smooth([[x + dx, y + from], [x + dx - 2, y + from + 34], [x + dx - 20, y + (from + to) / 2 + 12], [x + dx - 34, y + to]], 10); return f(P.limb(p, p.map((_, i) => w * Math.min(1.1, 0.3 + i / 5) * (1 - i / p.length))), t); }),
    f(P.limb(K.smooth([[x - 4, y + 42], [x + 22, y + 46], [x + 44, y + 34], [x + 68, y + 30]], 8), [13, 12, 10.4, 8.6, 7.6, 6.8, 6]), "#c6d5de"), f(P.limb(K.smooth([[x + 2, y + 39], [x + 24, y + 42.6], [x + 46, y + 31.4], [x + 68, y + 28.6]], 8), [5, 4, 3.2, 2.6]), white), hand(x + 81, y + 30, { scale: 0.33, turn: 6, tint: { mid: "#e4ebee", dark: "#a9bccb", light: "#ffffff", line: "#7d94a6" } }), snowy(all), f([[x + 29, y + 4], [x + 28, y + 12], [x + 20, y + 18], [x + 22, y + 9]], "#f0c79a"));
}
const pane = () => { const x = S.LEFT; return group(f(box(x - 2, 494, 18, 60), "#22303c"), f(box(x, 498, 13, 52), "#d08a3e"), l([[x + 6.5, 498], [x + 6.5, 524]], 2, "#140f0c"), l([[x, 516], [x + 13, 516]], 2, "#140f0c"), f([[x, 524], [x + 5, 526], [x + 9, 521], [x + 13, 525], [x + 13, 541], [x + 8, 543], [x + 3, 540], [x, 543]], "#ffd873"), f(box(x - 8, 550, 26, 6), S.STONE.snow)); };
const cold = { shade: "#7f97a8", dim: 0.34, face: 0.2 };
const climber = () => group(l([[64, 768], [92, 779], [130, 791]], 7, "#0f1519", [1, 0.3]), l([[68, 766], [94, 776], [126, 787]], 1.8, "#50667a", [0.6, 0.2]), times(5, (i) => l([[84 + i * 9, 778 + i * 3], [88 + i * 9, 791 + i * 2.4]], 5, "#0f1519", [1, 0.2])), who("cathy-linton", [99, 777], { flip: true, hip: [-3, -46], neck: [5, -78], feet: [[15, -5], [2, 0]], hands: [[25, -104], [27, -74]], elbows: [-1, 1], head: 12, tilt: 6, change: { wear: { gown: { tint: "#c3cdcb", w: 0.88, neck: "high", puff: true, sash: "#52708a" } } }, hem: [[9, -44], [21, -16], [17, -7], [-14, -2], [-14, -42]], ...cold, dim: 0.16, face: 0.06 }));

// ---- upstairs ----
function parlour() {
  const r = ROOMS.parlour, [x0, y0, x1, y1] = r;
  return group(walls(r, "#3b2219"), glow(r, x1, 552, 110, 100, ["#542a1a", "#7a3a1f", "#a34e25"]), f(box(x0, y1 - 8, x1 - x0, 8), "#6d2f2a"), f(box(x1 - 34, 520, 34, y1 - 520), "#231009"), f(box(x1 - 38, 514, 38, 7), "#8a5a34"), f(box(x1 - 28, 530, 28, 40), FIRE[3]), flames(x1 - 14, 572, 26, 32), group(f(box(x1 - 34, 508, 8, 6), "#e6dcc8")),
    group(f(K.smooth([[x0 + 10, y1 - 4], [x0 + 6, y1 - 70], [x0 + 18, y1 - 80], [x0 + 28, y1 - 70], [x0 + 32, y1 - 30], [x0 + 62, y1 - 30], [x0 + 64, y1 - 4]], 8), "#4f3d57"), l([[x0 + 19, y1 - 78], [x0 + 29, y1 - 68], [x0 + 33, y1 - 32], [x0 + 60, y1 - 31]], 2.2, "#a9859a")),
    who("linton-heathcliff", [x0 + 42, y1 - 4], { pose: "sit", head: 6, rim: { side: 1, tint: WARM } }));
}
const lower = (...parts) => { const p = group(...parts), at = ([x, y]) => [x, 582 - (582 - y) * 0.86]; return { lines: [], structures: p.structures.map((q) => ({ ...q, points: q.points.map(at) })) }; };
function best() {
  const r = ROOMS.best, [x0, y0, x1, y1] = r, red = "#8c2420", deep = "#5a1614", lit = "#c4453a";
  return group(walls(r, "#2b1d1c"), glow(r, 722, 524, 104, 96, ["#3d2620", "#57341f", "#7a4a26"]), f(box(x0, y1 - 7, x1 - x0, 7), "#5a3b34"),
    // the bed, with its valance in strips and the rod bent
    lower(f(box(778, 548, 104, 30), "#6b4528"), f(box(776, 538, 106, 14), "#b9ae97"), f(box(774, 462, 6, 118), "#4d2f1b"), f(box(876, 462, 6, 118), "#4d2f1b"), l([[774, 466], [806, 470], [836, 488], [882, 484]], 3, "#8a8078"), f([[838, 487], [880, 483], [880, 560], [868, 574], [852, 566], [858, 530]], red), f([[838, 487], [850, 486], [862, 530], [856, 566], [850, 552]], deep), l([[866, 486], [872, 530], [868, 570]], 3, lit), f([[782, 468], [800, 470], [796, 498], [790, 488], [784, 516], [780, 500]], red), f([[778, 580], [800, 562], [842, 566], [864, 582]], deep), f([[784, 581], [806, 566], [830, 572], [846, 582]], red)),
    who("joseph", [704, y1 - 2], { hands: [[25, -66], [8, -44]], rim: { side: 1, tint: WARM } }), candle(728, 527, 0.9), who("isabella-linton", [758, y1 - 2], { change: { style: "loose", mouth: "firm" }, flip: true, hands: [[8, -48], [12, -44]] }));
}
function zillah() {
  const r = ROOMS.zillah, [x0, y0, x1, y1] = r;
  return group(f([[x0, y0], [x1 - 26, y0], [x1, y0 + 34], [x1, y1], [x0, y1]], "#1d2830"), f([[1108, y0], [1196, y0], [1308, y1], [1160, y1]].map(([x, y]) => [Math.min(x, x1), y]), "#2c3d4a"), f([[1112, 480], [1160, 480], [1262, y1], [1156, y1]], "#4a6377"), f(box(x0, y1 - 6, x1 - x0, 6), "#3a4a55"), lattice(1104, 474, 44, 56, { sky: ["#8fa5b3", "#c6d5de"], nx: 2 }), f(box(1206, 434, 40, 5), "#6b543c"),
    who("cathy-linton", [1088, y1 - 2], { hands: [[25, -68], [20, -62]], change: { mouth: "firm" }, ...cold, dim: 0.16, face: 0.1, rim: { side: 1, tint: COLD } }),
    group(f([[1246, 494], [1254, 494], [1256, 552], [1258, y1], [1251, y1], [1249, 560], [1212, 560], [1210, y1], [1204, y1], [1205, 553], [1248, 552]], "#3a2d24")), who("nelly-dean", [1230, y1 - 2], { pose: "sit", flip: true, head: 10, ...cold, dim: 0.3 }));
}
function lumber() {
  const r = ROOMS.lumber, [x0, y0, x1, y1] = r, sack = (x, w, h, t) => group(f(K.smooth([[x - w, y1 - 2], [x - w * 1.05, y1 - h * 0.6], [x - w * 0.6, y1 - h], [x + w * 0.6, y1 - h * 0.98], [x + w * 1.04, y1 - h * 0.5], [x + w, y1 - 2]], 8), t), l([[x - w * 0.7, y1 - h * 0.92], [x, y1 - h * 0.86], [x + w * 0.7, y1 - h * 0.92]], 2, mix(t, "#ffffff", 0.3)));
  return group(walls(r, "#2a2f33"), f([[x0, y0], [x0 + 52, y0], [x0, y0 + 70]], "#171310"), planks(x0, x1, y0, y1, 11, "#1b2024"), f([[740, y0], [774, y0], [900, y1], [760, y1]], "#46525a"), f([[745, y0], [769, y0], [856, y1], [786, y1]], "#5d6b73"), f(box(742, y0, 30, 7), "#c6d5de"), l([[757, y0], [757, y0 + 7]], 2, "#141d26"), f(box(x0, y1 - 5, x1 - x0, 5), "#4a4038"),
    sack(984, 24, 60, "#6b5a42"), sack(954, 22, 40, "#54462f"), sack(868, 78, 25, "#7a6647"),
    who("joseph", [742, y1 - 2], { hands: [[22, -58], [19, -53]], head: 8 }), f([[756, 362], [770, 358], [772, 370], [759, 374]], "#d9d0bb"),
    [["heathcliff", 822, "boy"], ["catherine-earnshaw", 866, "child"]].map(([id, x, state]) => who(id, [x, y1 - 18], { state, flip: true, pose: "sit", hip: [0, -14], neck: [-1, -40], feet: [[20, 12], [15, 14]], hands: [[12, -20], [9, -17]], leg: 15, arm: 12, head: 6, hold: f([[6, -26], [17, -28], [18, -18], [8, -16]], "#4a2d22") })),
    person("hareton-earnshaw", { state: "farm", change: { hair: "straw", brow: "worn", mouth: "soft", age: 0.6, whiskers: false }, at: [910, y1 - 18], scale: SIZE, flip: true, pose: "sit", hip: [0, -14], neck: [-1, -42], feet: [[20, 12], [15, 14]], hands: [[12, -20], [9, -17]], leg: 15, arm: 12, head: 14, hold: f([[6, -26], [17, -28], [18, -18], [8, -16]], "#4a2d22") }));
}
function josephs() {
  const r = ROOMS.joseph, [x0, y0, x1, y1] = r;
  return group(f([[x0, y0], [x1 - 34, y0], [x1, 372], [x1, y1], [x0, y1]], "#1f2630"), planks(x0, x1, y0, y1, 9, "#141a22"), f([[1120, y0], [1172, y0], [1218, y1], [1100, y1]], "#33434f"), f(box(1118, y0, 56, 7), "#a9bccb"), l([[1146, y0], [1146, y0 + 7]], 2, "#141d26"), f(box(x0, y1 - 5, x1 - x0, 5), "#3a4048"),
    f(box(1182, 388, 108, 18), "#4d3a28"), f(box(1180, 370, 6, 44), "#6b543c"), f(box(1286, 380, 6, 34), "#6b543c"), f([[1186, 380], [1210, 376], [1290, 382], [1290, 398], [1186, 398]], "#34406e"), f([[1212, 377], [1290, 382], [1290, 387], [1212, 383]], "#5a69a3"), f(K.smooth([[1188, 380], [1190, 370], [1208, 370], [1212, 379]], 6), "#cfd6da"),
    who("heathcliff", [1118, y1 - 2], { state: "boy", pose: "sit", hip: [-6, -16], neck: [2, -44], feet: [[20, 0], [14, 0]], hands: [[20, -34], [16, -32]], leg: 18, head: 10, ...cold, dim: 0.14, face: 0.05 }), f(box(1100, 396, 26, 18), "#5a4636"));
}
// On Christmas night she creeps from skylight to skylight along the roof (Ch. 7, ¶39).
const creeping = () => person("catherine-earnshaw", { state: "christmas", change: { hat: null }, at: [1016, 256], scale: SIZE * 0.86, pose: "stand", hip: [-20, -20], neck: [8, -30], feet: [[-40, -1], [-34, 0]], knees: [-1, -1], hands: [[24, -2], [16, 0]], elbows: [1, 1], tilt: -30, hem: [[-12, -14], [-14, 1], [-44, 1], [-40, -10], [-30, -26]], ...cold, dim: 0.1, face: 0 });

// ---- the stairs: Hindley at the rail, the child in the air, and the arms below (Ch. 9, ¶8) ----
// In his cups, unshaven, and with darker hair than his sister, who sits in the next room.
const DARKER = { "#2c1509": "#1c0f08", "#5a2f14": "#3d2415", "#9b6030": "#664630", "#b87d44": "#86634a" };
const drunk = (part) => ({ lines: [], structures: part.structures.map((s) => ({ ...s, tint: DARKER[s.tint] || s.tint })) });
function stairs() {
  const r = ROOMS.stairs, [x0, y0, x1, y1] = r;
  const tread = times(9, (i) => { const x = 1004 - i * 11.4, y = 800 - i * 24; return f([[x - 11, y], [1012, y], [1012, y + 24], [x - 11, y + 24]], i % 2 ? "#40241a" : "#4a2a1c"); }), edge = times(9, (i) => l([[993 - i * 11.4, 801 - i * 24], [1012, 801 - i * 24]], 3, "#a3683f"));
  return group(walls(r, "#33201a"), f([[x0, y0], [x1, y0], [x1, 602], [x0, 602]], "#2a1c1b"), glow(r, x0 + 6, 800, 120, 180, ["#4a2618", "#6b331b", "#8f4522"]), tread.reverse(), edge, f(box(958, 584, 54, 18), "#6b543c"), l([[958, 585], [1012, 585]], 2.4, "#c0a681"),
    drunk(who("hindley-earnshaw", [986, 583], { flip: true, hip: [0, -44], neck: [20, -70], feet: [[4, 0], [-8, 0]], hands: [[36, -40], [30, -50]], tilt: 24, head: 10, change: { style: "shaggy", face: "strong", brow: "lowering", browWide: 1.5, stubble: "#1c110a", wear: { shirt: { vest: "#5a2a24", w: 1.1 } } } })), group(l([[958, 542], [1012, 542]], 5, "#8a5a34"), times(4, (i) => l([[961 + i * 16, 544], [961 + i * 16, 584]], 3, "#6b4528")), l([[958, 536], [958, 586]], 5, "#8a5a34")),
    toddler({ at: [950, 664], turn: 104, scale: 1.02, arms: [[17, -7], [-16, -9]], legs: [[15, 34], [-12, 37]], hem: [18, 24, -17, 26] }),
    who("heathcliff", [938, 822], { state: "lad", hands: [[27, -108], [-24, -107]], elbows: [1, -1], head: -26, arm: 22, rim: { side: -1, tint: WARM } }));
}

// ---- the back-kitchen: what he hears, and what he does not (Ch. 9, ¶80–85) ----
function kitchen() {
  const r = ROOMS.kitchen, [x0, y0, x1, y1] = r, floor = y1 - 14, X = 1262, dim = { dim: 0.26, shade: "#1d0a05", face: 0.08 };
  return group(walls(r, "#43201a"), glow(r, X, 780, 240, 210, ["#54271a", "#6b2f1a", "#853b1e", "#a34a22"]), f(box(x0, floor, x1 - x0, 14), "#7d4a30"), f([[1160, floor], [x1, floor], [x1, y1], [1130, y1]], "#c4743f"),
    joists(1076, X - 40, y0, 22, "#2a1009", "#96461f"),
    f([[X - 40, y0], [x1, y0], [x1, floor], [X - 48, floor], [X - 48, 712]], "#2a120b"), f([[X - 12, y0], [X + 16, y0], [X + 22, 722], [X - 20, 722]], FIRE[1]), f(K.smooth([[X - 40, floor], [X - 40, 738], [X, 722], [x1, 730], [x1, floor]], 8), "#1d0a05"), f(P.ellipse(X + 4, 790, 40, 48, 12).map(([a, b]) => [Math.min(a, x1), Math.min(b, floor)]), FIRE[3]), flames(X + 6, floor, 64, 62, 9), l([[X - 50, 708], [x1, 708]], 6, "#8a4a22"),
    // the ladder that vanishes in the roof through a trap (Ch. 3, ¶58)
    l([[1040, y1 - 6], [1048, y0]], 4, "#6b4528"), l([[1062, y1 - 6], [1066, y0]], 4, "#6b4528"), times(8, (i) => l([[1041 + i, 792 - i * 25], [1063 + i * 0.4, 792 - i * 25]], 3, "#8a5a34")), f(box(1036, y0, 40, 5), "#120805"),
    // the bench by the wall, and the high back of the settle that hides him
    f(box(1034, 792, 58, 6), "#5a3420"), f(box(1040, 798, 5, 24), "#3a1c10"),
    who("heathcliff", [1064, 822], { state: "lad", hip: [-4, -32], neck: [-10, -66], feet: [[14, 0], [-12, 0]], hands: [[14, -34], [-20, -30]], flip: true, head: 6, shade: "#1a1218", dim: 0.3, face: 0.06 }),
    f([[1098, 708], [1112, 706], [1114, 822], [1096, 822]], "#2a130b"), f([[1112, 706], [1118, 710], [1119, 822], [1114, 822]], "#a3582c"), f(box(1112, 786, 40, 7), "#6b3a1f"), f(box(1144, 793, 5, 29), "#3a1c10"),
    group(f(K.smooth([[1120, 786], [1119, 776], [1128, 770], [1138, 773], [1141, 786]], 6), "#7d7a74"), f([[1117, 777], [1117, 768], [1120, 764], [1123, 767], [1126, 764], [1128, 770], [1125, 777]], "#8f8c86"), l([[1140, 784], [1147, 780], [1146, 772]], 2.6, "#7d7a74"), l([[1130, 772], [1131, 781]], 1.6, "#45423e"), l([[1135, 773], [1136, 782]], 1.6, "#45423e")),
    group(f([[1232, 730], [1240, 730], [1242, 822], [1235, 822], [1234, 798], [1198, 798], [1196, 822], [1190, 822], [1191, 790], [1233, 790]], "#3a1c10")),
    who("nelly-dean", [1216, 822], { state: "young", pose: "sit", flip: true, head: 6, hands: [[22, -46], [8, -34]], ...dim, rim: { side: -1, tint: WARM }, hold: toddler({ at: [9, -44], turn: -66, scale: 1.02, asleep: true, legs: [[4, 36], [-5, 35]], arms: [[9, 15], [-10, 14]] }) }),
    who("catherine-earnshaw", [1160, 822], { state: "silk", pose: "sit", hip: [-2, -10], neck: [0, -43], feet: [[30, 0], [26, 0]], hem: [[9, -14], [34, -10], [40, 1], [-18, 1], [-12, -10]], hands: [[20, -30], [16, -24]], head: -6, ...dim, rim: { side: 1, tint: WARM } }));
}

// ---- the front that is still standing: the door, the name over it, and a man who can read it now (Ch. 24, ¶22) ----
function front() {
  const [x0, y0, x1, y1] = ROOMS.front, rnd = dice(9), stone = ["#4e6272", "#5a7082", "#465969", "#647b8d", "#53687a"], out = [];
  for (let r = 0; r < 11; r++) for (let x = x0 - (r % 2) * 22, y = y0 - 2 + r * 20.6; x < x1 + 6;) { const w = rnd(34, 62), a = Math.max(x0 - 6, x + 1), b = Math.min(x1 + (r % 2 ? 5 : -5), x + w); if (b - a > 6) out.push(f([[a, y + 1], [b, y + 1 + rnd(-0.6, 0.6)], [b, y + 19.4], [a, y + 19.4]], stone[Math.floor(rnd(0, 4.99))])); x += w; }
  const door = [262, 330];
  return group(f(box(x0 - 6, y0 - 2, x1 - x0 + 8, y1 - y0 + 8), "#2a3742"), out, f(box(door[0] - 12, 700, door[1] - door[0] + 24, 128), "#8fa5b3"), f(box(door[0] - 12, 700, 5, 128), "#d6e2e7"), f(box(door[0], 708, door[1] - door[0], 116), "#17100c"), times(4, (i) => f(box(door[0] + 2 + i * 17, 710, 14.6, 114), i % 2 ? "#3a2a20" : "#33251c")), [734, 790].map((y) => l([[door[0], y], [door[0] + 44, y]], 3.4, "#0f0c0a")), f(box(door[1] - 5, 708, 5, 116), "#f2913a"), carved(206, 612, 184, 74), f(box(door[0] - 16, 822, door[1] - door[0] + 32, 9), "#c6d5de"),
    who("hareton-earnshaw", [350, 824], { state: "farm", flip: true, hands: [[24, -62], [-8, -40]], head: -24, ...cold, dim: 0.22, face: 0.12, rim: { side: 1, tint: COLD } }));
}

module.exports = { room, hours, evening, family, oak, ghost, pane, climber, parlour, best, zillah, lumber, josephs, creeping, stairs, kitchen, front };
