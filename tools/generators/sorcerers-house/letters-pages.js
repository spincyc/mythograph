// Who Comes Home?, the small things: the leaves pulled out of the earlier letters, each with
// one picture, the four versions of one drive, the fox, the basket and the empty cabinet.
// Every part is drawn about its own middle, or stands on 0, 0, and is set down by letters.js.
// What is of this world is ink, bronze and paper. Colour comes only from the other side.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, FLAME, OPAL, BEYOND, FOX, folk, opalFringe, opalEdge, cut, script: lines } = require("./common");
const { group, times, box, place } = K;

const INK = ICE.ink, SEPIA = "#8a7550", WASH = "#cbbb98", PALE = "#f8f3e4";
const flat = (pts, tint) => P.facet(pts, tint, false), soft = (pts, tint) => P.facet(pts, tint);
const pen = (pts, w = 1.4, tint = INK) => P.pen(pts, w, { tint, press: [0.35, 0.35] });
// Writing as shapes, so that a leaf keeps it when a tour lights the leaf, and a pen can lie on it.
const script = (...of) => group(lines(...of).lines.map((l) => P.pen(l.points, l.weight, { tint: INK, press: [1, 1], curved: false })));
const sides = (half) => [...half, ...half.map(([x, y]) => [-x, y]).reverse()];
const both = (f) => [1, -1].map((s) => f((pts) => pts.map(([x, y]) => [x * s, y]), s));

// ---- A leaf: paper with a turned corner, a few lines that nobody can read, and its picture ----
function leaf(w, h, picture, { seed = 3, slant = 1, head = 1, foot = 1, tint = ICE.paper } = {}) {
  const x = -w / 2, y = -h / 2, r = 13, row = (t, i, end) => script([x + 9, t], [x + w - 9, t], { h: 2.9, slant, seed: seed + i, weight: 0.62, end });
  return group(
    flat([[x + 4, y + 6], [x + w + 4, y + 6], [x + w + 4, y + h + 6], [x + 4, y + h + 6]], "#08080a"),
    flat([[x, y], [x + w - r, y], [x + w, y + r], [x + w, y + h], [x, y + h]], tint), flat([[x + w - r, y], [x + w, y + r], [x + w - r + 1, y + r - 1]], ICE.edge),
    flat([[x, y + h * 0.5], [x + w, y + h * 0.5], [x + w, y + h * 0.5 + 1.6], [x, y + h * 0.5 + 1.6]], ICE.crease),
    times(head, (i) => row(y + 13 + i * 9, i, i ? 1 : 0.82)), times(foot, (i) => row(y + h - 8 - i * 9, i + 5, 0.7)), picture);
}

// ---- What points to Bax ----
// Martha takes her son's hand and asks him to stay.
const promise = () => group(
  flat([[-40, 34], [-40, -6], [-24, -20], [-8, -6], [-8, 34]], PALE), flat([[-43, -5], [-24, -23], [-5, -5], [-9, -5], [-24, -18.4], [-39, -5]], NIGHT.ash), flat(box(-29, 12, 10, 22), WASH), flat(box(-34, -1, 7, 8), WASH), flat(box(-20, -1, 7, 8), WASH),
  flat([[-46, 34], [46, 34], [46, 36], [-46, 36]], SEPIA),
  place(folk("martha", { arms: [[[9, -64], [21, -56]], [[8, -62], [22, -54]]], tilt: 4 }), -1, 34, { scale: 0.62 }), place(folk("bax", { arms: [[[8, -64], [20, -55]], [[7, -63], [20, -53]]], tilt: 6 }), 28, 34, { scale: 0.62, flip: true }));
// The dwarf steps out of an open novel.
const dwarf = () => group(
  soft([[-42, 24], [-22, 17], [0, 24], [22, 17], [42, 24], [42, 34], [22, 28], [0, 36], [-22, 28], [-42, 34]], NIGHT.slate), soft([[-40, 20], [-22, 13], [0, 21], [0, 32], [-22, 24], [-40, 30]], PALE), soft([[40, 20], [22, 13], [0, 21], [0, 32], [22, 24], [40, 30]], "#fffaf0"),
  times(3, (i) => group(pen([[-35, 20 + i * 2.6], [-22, 16.6 + i * 2.6], [-6, 21.6 + i * 2.6]], 0.7, SEPIA), pen([[35, 20 + i * 2.6], [22, 16.6 + i * 2.6], [6, 21.6 + i * 2.6]], 0.7, SEPIA))),
  place(opalFringe(folk("quorn", { arms: [[[15, -56], [23, -72]], [[-14, -56], [-20, -40]]], legs: [[[9, -26], [13, -2]], [[-8, -26], [-9, -2]]] }), { d: 2 }), -2, 23, { scale: 1.02 }));
// A few hours out of the twelve lie in a wood.
function hours() {
  const r = 34, at = (h, k = 1) => P.polar(0, 0, r * k, h * 30 - 90), wedge = [[0, 0], ...times(9, (i) => at(-1.1 + (i * 4.4) / 8, 0.93))], g = BEYOND.forest;
  const trunk = (x, w, y) => cut([[x - w, y], [x + w, y], [x + w * 0.7, -40], [x - w * 0.7, -40]], wedge), wood = (pts, tint) => { const p = cut(pts, wedge); return p.length > 2 && flat(p, tint); };
  return group(flat(P.circle(1.6, 2.4, r + 3, 28), ICE.edge), flat(P.circle(0, 0, r + 3, 28), NIGHT.slate), flat(P.circle(0, 0, r, 28), PALE), times(12, (i) => flat(P.limb([at(i, 0.84), at(i, 0.95)], i % 3 ? 1.4 : 2.8), INK)),
    opalEdge(wedge, { w: 2.2, ray: 9, gap: 5, seed: 9 }), flat(wedge, g[4]), wood([[-20, -40], [40, -40], [40, -12], [18, -20], [4, -14], [-20, -22]], g[3]), wood([[-20, -9], [-4, -13], [12, -8], [40, -12], [40, 4], [-20, 4]], g[2]),
    [[-7, 1.5, 0], [3, 1.9, 2], [13, 1.7, 0], [22, 1.8, 2]].map(([x, w, y]) => { const p = trunk(x, w, y); return p.length > 2 && flat(p, g[0]); }), wood([[-20, -34], [-4, -27], [8, -31], [20, -24], [40, -26], [40, -50], [-20, -50]], g[1]),
    flat(P.blade([0, 5], at(-1.1, 0.8), 3.4), INK), flat(P.blade([0, 0], at(3.3, 0.66), 4.2), INK), flat(P.circle(0, 0, 3), INK));
}
// Her prints beside a man's, all the way over the leaf.
const paw = (x, y, turn, s = 1) => place(group(soft([[0, -1], [4.4, 3], [3.2, 6.6], [0, 5.4], [-3.2, 6.6], [-4.4, 3]], FLAME.fox), [[-5, -2.6, -18], [-1.9, -6.6, -6], [1.9, -6.6, 6], [5, -2.6, 18]].map(([a, b, t]) => place(soft([[0, -3], [1.6, 0], [0, 2.4], [-1.6, 0]], FLAME.fox), a, b, { turn: t }))), x, y, { turn, scale: s });
const sole = (x, y, turn) => place(group(soft([[0, -15], [5, -11], [5.4, -3], [3.4, 3], [-3.4, 3], [-5, -4], [-4.6, -11]], NIGHT.slate), soft([[-3.6, 6], [3.6, 6], [3.8, 12], [0, 14], [-3.8, 12]], NIGHT.slate)), x, y, { turn });
const tracks = () => place(group([[-27, 29, 40], [-6, 19, 42], [-4, -6, 40], [21, -13, 42]].map((s) => sole(...s)), [[-14, 41, 40], [-4, 34, 44], [12, 22, 40], [17, 9, 38], [33, 4, 42], [40, -9, 40]].map((p) => paw(...p, 1.12))), -6, -5);
// Two boys with one face, and one name between them.
function boys(face) {
  const one = place(face, -26, -23, { scale: 0.5 });
  return group(one, place(one, 0, 0, { flip: true }), flat([[-25, 25], [-19, 19], [25, 19], [25, 35], [-19, 35], [-25, 29]], PALE), pen([[-25, 25], [-19, 19], [25, 19], [25, 35], [-19, 35], [-25, 29], [-25, 25]], 1.2), flat(P.circle(-19.4, 27, 1.9), INK), script([-13, 30], [23, 30], { h: 5, seed: 21, weight: 1.1 }));
}
// Two tablets and two pens at once: joined writing on the one, and print on the other.
function pens() {
  const quill = (x, y, turn) => place(group(flat([[0, 0], [-2.6, -8], [2.6, -8]], NIGHT.dust), flat(box(-3.4, -12, 6.8, 4), "#c9a45a"), soft([[-3.6, -12], [3.6, -12], [4.4, -34], [3, -50], [-3, -50], [-4.4, -34]], INK), pen([[-1.4, -15], [-2, -34], [-1.2, -46]], 1.2, SEPIA)), x, y, { turn });
  const pad = (x, turn) => place(group(flat(box(-19, -25, 38, 51), PALE), flat(box(-19, -25, 38, 6), SEPIA)), x, 7, { turn }), print = (y, n) => P.strokes(times(n, (i) => i).flatMap((i) => { const x = 8 + i * 5.4; return [[[x, y], [x, y - 6]], i % 2 ? [[x, y - 6], [x + 3.4, y - 6]] : [[x, y], [x + 3.4, y]], i % 3 ? [[x + 3.4, y - 6], [x + 3.4, y]] : [[x, y - 3], [x + 3, y - 3]]]; }), 1.4, INK);
  return group(pad(-22, -4), pad(23, 4), script([-38, -3], [-15, -5], { h: 4.2, seed: 5, weight: 1.05 }), script([-38, 9], [-18, 7], { h: 4.2, seed: 8, weight: 1.05 }), script([-37, 20], [-24, 19], { h: 4.2, seed: 11, weight: 1.05 }), print(-3, 4), print(9, 3), print(21, 2), quill(-21, 21, 28), quill(21, 22, 28));
}

// ---- What points to George ----
const telephone = () => place(group(
  times(9, (i) => pen(P.ellipse(-24 + i * 5.6, 26 + Math.sin(i * 0.9) * 4, 4.4, 5.6, 10).concat([[-19.6 + i * 5.6, 26 + Math.sin(i * 0.9) * 4]]), 1.7, NIGHT.ash)),
  place(group(soft([[-35, 2], [-34, -13], [-19, -23], [0, -26], [19, -23], [34, -13], [35, 2], [16, 5], [15, -7], [0, -11], [-15, -7], [-16, 5]], INK), soft([[-38, 0], [-13, 3], [-15, 13], [-26, 16], [-37, 11]], NIGHT.coal), soft([[38, 0], [13, 3], [15, 13], [26, 16], [37, 11]], NIGHT.coal), pen([[-27, -15], [-12, -21], [4, -22.6]], 2.2, NIGHT.dust), pen([[-34, 5], [-26, 7], [-17, 6.4]], 1.4, NIGHT.dust), pen([[34, 5], [26, 7], [17, 6.4]], 1.4, NIGHT.dust)), 0, -4, { turn: -24 })), 0, 2);
// Two wills that say the same, one for each brother.
function wills() {
  const one = (seed) => group(flat([[-15, -34], [17, -34], [17, 36], [-15, 36]], ICE.edge), flat([[-17, -36], [15, -36], [15, 34], [-17, 34]], PALE), flat([[-17, -8], [15, -10], [15, -7], [-17, -5]], WASH), script([-12, -26], [12, -26], { h: 3.6, seed, weight: 1 }), script([-12, -17], [8, -17], { h: 3.6, seed: seed + 2, weight: 1 }), flat([[-17, 8], [15, 8], [15, 13], [-17, 13]], NIGHT.ash), soft(P.star(-1, 10.5, 9, 7.4, 9), NIGHT.slate), pen(P.star(-1, 10.5, 5, 2.4, 4).concat([[-1, 5.5]]), 1, NIGHT.stone));
  return group(place(one(31), 13, 3, { turn: 13 }), place(one(44), -13, 3, { turn: -13 }));
}
// Kate Finn swears that she forgives him.
const oath = () => group(flat([[-46, 38], [46, 38], [46, 40], [-46, 40]], SEPIA),
  place(folk("kate", { arms: [[[5, -64], [9, -52]], [[14, -70], [19, -95]]], tilt: -3 }), -22, 38, { scale: 0.66 }), place(folk("george", { arms: [[[6, -64], [9, -50]], [[4, -64], [10, -51]]], tilt: 24, neck: [2.4, -5] }), 24, 38, { scale: 0.66, flip: true }),
  flat(box(-9, 12, 14, 26), SEPIA), flat(box(-12, 9, 20, 4), NIGHT.slate), flat(box(-6, 16, 8, 18), WASH));
// A door by which one comes and goes, with gold behind it.
function gold() {
  const g = BEYOND.forest, room = [[-20, -36], [20, -36], [20, 32], [-20, 32]], coin = (x, y) => group(flat(P.ellipse(x, y + 1.4, 4.4, 2.5), "#a87a1c"), flat(P.ellipse(x, y, 4.4, 2.5), OPAL.gold)), wood = (pts, tint) => flat(cut(pts, room), tint);
  return group(opalEdge(room, { w: 2.8, ray: 11, gap: 5, seed: 4 }), flat(room, g[4]), wood([[-20, -36], [20, -36], [20, -14], [8, -21], [-6, -12], [-20, -18]], g[3]), wood([[-20, 0], [-6, -7], [8, 0], [20, -5], [20, 32], [-20, 32]], g[2]), [[-15, 2], [-3, 1.5], [11, 2.2]].map(([x, w]) => wood([[x - w, 14], [x + w, 14], [x + w * 0.8, -36], [x - w * 0.8, -36]], g[0])), wood([[-20, -36], [20, -36], [20, -25], [6, -20], [-8, -27], [-20, -22]], g[1]),
    flat([[20, -36], [37, -30], [37, 40], [20, 32]], NIGHT.slate), pen([[23.6, -30], [33.6, -26], [33.6, 1], [23.6, -2], [23.6, -30]], 1.2, NIGHT.dust), pen([[23.6, 5], [33.6, 8], [33.6, 33], [23.6, 27], [23.6, 5]], 1.2, NIGHT.dust), flat(P.circle(24.6, 1.6, 1.9), "#c9a45a"),
    [[-12, 30], [-4, 31], [5, 30], [13, 31], [-8, 26], [1, 26.4], [9, 26], [-3, 22], [5, 22], [1, 18], [-19, 37], [-7, 39], [9, 40], [21, 41]].map((c) => coin(...c)));
}
// The pistols are laid down, and nobody has fired them.
function pistols() {
  const one = place(group(soft([[-38, 4], [-35, -6], [-22, -9.6], [-6, -8], [22, -7.6], [22, -2.4], [-4, -1], [-16, 1], [-26, 12], [-33, 21], [-41, 19], [-43, 13]], "#7b5b36"), flat([[-8, -11], [42, -10.4], [42, -5.6], [-8, -5.6]], NIGHT.dust), pen([[-6, -9.6], [40, -9.2]], 1.4, PALE), flat([[-14, -9], [-3, -10], [-2, -4], [-14, -3]], NIGHT.stone), soft([[-13, -9], [-20, -14], [-17, -20], [-13, -17], [-9, -10]], NIGHT.slate), flat([[-2, -10], [3, -17], [6, -16], [3, -9]], NIGHT.slate), pen([[-13, -2], [-10, 6], [-2, 5], [0, -2]], 1.7, NIGHT.slate), pen([[-41, 14], [-36, 19]], 3, "#c9a45a"), pen([[-34, 0], [-28, -4], [-18, -5]], 1.4, "#a98352")), 0, 0);
  return group(place(one, 2, -9, { turn: 16 }), place(one, -2, 17, { turn: -16, flip: true }));
}
// George's one earlier letter. The foot of the sheet is turned up over the name, and the thread
// goes through it: the book never says what either signature looks like, so nobody can compare.
const challenge = () => group([[-36, 0.42], [-24, 1], [-12, 0.94], [0, 1], [12, 0.8]].map(([y, end], i) => script([-41, y], [41, y], { h: 3.6, seed: 61 + i * 3, weight: 0.78, end })),
  flat([[-52, 8], [52, 4], [52, 10], [-52, 14]], "#9f9274"), flat([[-53, 12], [52, 7.6], [52.6, 50], [-52.6, 50]], "#d3c6a6"), pen([[-53, 12], [0, 9.8], [52, 7.6]], 1, PALE), flat([[-52.6, 47.6], [52.6, 47.6], [52.6, 50], [-52.6, 50]], "#bfb08c"));

// ---- One drive, four stories: the same lamps, and each time something else in their light ----
const ROAD = { sky: "#26272d", road: "#3a383e", beam: "#c9ad68", car: "#0d0d10" };
function drive(thing, { w = 50, h = 62 } = {}) {
  const x = -w / 2, y = -h, seen = { girl: () => group(soft([[5.6, -46], [9, -50.4], [13.6, -48.6], [15, -42], [16, -33], [12.4, -33], [8.4, -40]], "#3a3029"), soft([[5.8, -46.6], [9.4, -48], [11, -44.6], [9.6, -41], [6.6, -41.4]], "#fffdf6"), soft([[7.4, -40], [12.6, -39.4], [13, -30], [15.4, -20], [18.4, -11], [3.4, -11], [6.8, -22], [7.6, -30]], "#fffdf6"), P.facet(P.limb([[9.6, -37], [3, -34], [-3, -38]], [3, 2.4, 1.8]), "#fffdf6"), pen([[11, -30], [10.6, -20], [8.4, -12]], 1, ICE.edge)),
    wolves: () => group([[10, -38, 0.86], [-2.4, -30, 0.7], [9.6, -20, 1.08]].map(([a, b, s]) => place(group(soft([[-9, 2], [-11, -9], [-5, -5], [0, -6], [5, -5], [10, -9], [9, 2], [5, 9], [0, 13], [-5, 9]], "#17171b"), flat([[-6.4, 0], [-2, 2], [-5, 3]], OPAL.gold), flat([[6.4, 0], [2, 2], [5, 3]], OPAL.gold), flat([[-3, 8], [-1.8, 11.4], [-0.6, 8]], PALE), flat([[3, 8], [1.8, 11.4], [0.6, 8]], PALE)), a, b, { scale: s * 0.92 }))),
    animal: () => group(soft([[-9, -31], [-4, -37], [4, -37], [8, -44], [16, -47], [21, -46], [21, -24], [14, -21], [6, -25], [0, -28], [-6, -28]], "#3b383f"), P.facet(P.limb([[4, -30], [-3, -25], [-9, -26]], [6, 4.4, 2.6]), "#3b383f"), P.facet(P.limb([[9, -26], [3, -19], [-4, -19]], [6, 4.4, 2.6]), "#2c2a30")),
    man: () => place(group(P.facet(P.limb([[-12, -1], [-2, -3], [8, -1]], [6, 7.4, 4]), "#f6e6cb"), P.facet(P.limb([[7, -1], [14, -6], [20, 0]], [4.4, 3.6, 2.6]), "#f6e6cb"), P.facet(P.limb([[-9, -2], [-6, 5], [1, 6]], [3, 2.6, 2]), "#c8ad84"), soft(P.ellipse(-16.6, -2, 3.6, 3.2), "#f6e6cb"), soft([[-20.6, -1], [-19, -5.6], [-15, -5.4], [-16.4, -3], [-18, 0.6]], "#4b4247")), 5, -18, { scale: 0.8 }) }[thing]();
  return group(flat(box(x + 3, y + 3, w, h + 2), "#08080a"), flat(box(x, y, w, h + 4), ICE.paper), flat(box(x + 4, y + 4, w - 8, h - 10), ROAD.sky), flat([[x + 4, -20], [x + w - 4, -24], [x + w - 4, -6], [x + 4, -6]], ROAD.road),
    soft([[x + 11, -20], [x + 24, -36], [x + w - 6, -50], [x + w - 4, -40], [x + w - 4, -12], [x + 24, -10]], ROAD.beam), seen, soft([[x + 4, -26], [x + 10, -25], [x + 12, -19], [x + 11, -11], [x + 4, -10]], ROAD.car), flat(P.circle(x + 10.6, -19, 3), "#fffdf6"));
}

// ---- Winkle, who knows, and who looks at nobody but you ----
function fox() {
  const body = sides([[0, -100], [15, -95], [24, -76], [31, -48], [40, -22], [38, -4], [26, 0], [0, 0]]), face = sides([[0, -133], [11, -136], [20, -137], [28, -127], [40, -109], [31, -104], [21, -95], [11, -84], [5, -78], [0, -77]]);
  const bush = P.limb(K.smooth([[30, -20], [46, -16], [50, -3], [34, 6], [12, 8], [-14, 5]], 7), [9, 13, 16, 18, 19, 20, 20, 20, 19, 18, 17, 15, 12, 8, 3]), tip = P.limb(K.smooth([[14, 8], [0, 7.4], [-15, 5]], 6), [16.6, 15, 11, 7, 3]);
  return opalFringe(group(
    soft(body, FOX.red), both((m) => soft(m([[24, -76], [31, -48], [40, -22], [38, -4], [26, 0], [20, -12], [23, -34], [18, -58]]), FOX.deep)),
    soft(sides([[0, -86], [14, -84], [17, -68], [11, -50], [5, -38], [0, -34]]), FOX.pale), pen([[-4, -70], [-2, -60], [-3, -52]], 1.4, "#d8c7a6"), pen([[5, -72], [4, -62], [2, -54]], 1.4, "#d8c7a6"),
    both((m) => soft(m([[2, -40], [12, -46], [15, -26], [14, -4], [16, 1], [2, 1], [3, -14]]), FOX.black)),
    soft(bush, FOX.red), soft(tip, FOX.pale), pen([[54, -6], [45, 7], [22, 13]], 2.6, FOX.deep), pen([[40, -6], [32, -1], [18, 2]], 1.6, FOX.deep),
    both((m) => group(soft(m([[8, -131], [22, -166], [36, -124]]), FOX.black), soft(m([[14, -132], [22.6, -154], [31, -127]]), "#5d2412"))),
    soft(face, FOX.red), soft(sides([[0, -133], [5, -134], [4, -118], [2.4, -104], [0, -100]]), FOX.deep),
    both((m) => group(soft(m([[1.4, -100], [8, -104], [16, -103], [27, -110], [40, -109], [31, -104], [21, -95], [11, -84], [5, -78], [0, -77], [0, -88]]), FOX.pale), soft(m([[6, -113.4], [12, -120], [21.6, -121], [17, -113], [10, -110.6]]), FOX.black), soft(m([[8, -113.6], [12.6, -118.2], [19, -119], [15.6, -113.4], [11, -112]]), FOX.eye), flat(m(P.ellipse(13.2, -115.6, 1.5, 3.2, 8)), FOX.black))),
    soft(sides([[0, -89], [4.6, -88], [3.6, -83], [0, -80.6]]), FOX.black), pen([[-5, -78.8], [0, -80], [5, -78.8]], 1.3, FOX.black)), { d: 1.8, least: 24 });
}

// ---- The two ends of the row ----
// Torn letters that Millie took out of the garbage, and one of them taped together again.
function basket() {
  const wire = NIGHT.stone, torn = (pts, tint) => flat(pts, tint), patch = (x, y, t) => place(flat(box(-7, -2.4, 14, 4.8), "#cfc39a"), x, y, { turn: t });
  return group(
    place(group(torn([[-23, -36], [2, -37], [-3, -22], [3, -12], [-4, -3], [-24, -5]], ICE.paper), torn([[4, -37], [24, -35], [24, -10], [14, -7], [5, -13], [-1, -22]], "#f1e8d3"), torn([[-24, -3], [-3, -1], [5, -11], [14, -5], [24, -8], [23, 36], [-22, 36]], "#e4d8bd"), times(6, (i) => script([-19, -27 + i * 9], [19, -27 + i * 9], { h: 2.9, seed: 90 + i, weight: 0.66 })), patch(0, -29, 72), patch(-14, -4, 84), patch(15, -8, 96), patch(4, -11, 20)), 2, -92, { turn: 9 }),
    soft([[-26, -56], [-14, -70], [-2, -62], [4, -52], [-24, -48]], "#efe6d0"), soft([[2, -56], [10, -68], [24, -64], [28, -52], [6, -48]], "#dccfb2"),
    flat([[-32, -56], [32, -56], [25, 0], [-25, 0]], "#1f1f25"), P.strokes([...times(9, (i) => [[-32 + i * 8, -56], [-25 + i * 6.25, 0]]), ...times(4, (i) => [[-30.6 + i * 1.8, -44 + i * 14], [30.6 - i * 1.8, -44 + i * 14]])], 2, wire), pen([[-33, -56], [0, -54.6], [33, -56]], 3.4, wire), pen([[-25.6, 0], [0, 1], [25.6, 0]], 3, wire));
}
// A tall locker with a dial on its open door. Nothing is in it.
const cabinet = () => group(
  flat(box(-20, -128, 42, 128), "#7f8a8e"), flat(box(-16, -124, 34, 119), "#08080a"), flat([[-16, -124], [-9, -118], [-9, -9], [-16, -5]], "#1d1f24"), flat([[-16, -5], [-9, -9], [18, -9], [18, -5]], "#2b2e34"), pen([[-4, -96], [-1, -91], [4, -96]], 1.6, "#a8b0b4"), pen([[-4, -30], [-1, -25], [4, -30]], 1.6, "#a8b0b4"),
  flat([[-20, -128], [-46, -136], [-46, 8], [-20, 0]], "#a8b0b4"), flat([[-23, -124], [-43, -130], [-43, 1], [-23, -4]], "#8f999d"), P.strokes(times(4, (i) => [[-39, -119 + i * 5], [-27, -116 + i * 5]]), 1.6, "#4f585c"),
  flat(P.ellipse(-33, -66, 7.4, 9), "#d9dee0"), flat(P.ellipse(-33, -66, 4.6, 5.8), "#2b2e34"), P.strokes(times(10, (i) => [P.polar(-33, -66, 6.2, i * 36), P.polar(-33, -66, 8.6, i * 36)]), 1, "#4f585c"), pen([[-33, -70], [-33, -64]], 1.4, "#d9dee0"));

module.exports = { INK, leaf, promise, dwarf, hours, tracks, boys, pens, telephone, wills, oath, gold, pistols, challenge, drive, fox, basket, cabinet };
