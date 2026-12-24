// The people of "One Is Always Left". Whoever the book describes has a face from cast.js. Of the others it tells a name and
// nothing more, so they are cut from dark paper: the head on a warm ground had a life to live, the head on a cold one had not.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./genealogy-wood");
const { f, flat, l, strokes } = W;
const { coronet } = require("./genealogy-man");
const { group, times, place } = K;
const { GOLD, STEEL, FIRE } = C.TINT;

const LIFE = { ground: "#dcc08a", rim: GOLD.leaf }, FATHER = { ground: "#cdbba6", rim: "#7b5240" }, COLDER = { ground: "#7298ba", rim: STEEL.dark };
const HEAD = "#231c2b", HAIR = "#473847";

// ---- heads of cut paper, in a disc of radius 1 that looks to the right ----
const FACE = { // forehead to chin
  man: [[0.2, -0.5], [0.33, -0.34], [0.35, -0.2], [0.33, -0.13], [0.5, 0.06], [0.37, 0.12], [0.42, 0.19], [0.36, 0.25], [0.41, 0.4], [0.3, 0.48], [0.1, 0.46]],
  woman: [[0.2, -0.46], [0.31, -0.3], [0.31, -0.16], [0.29, -0.1], [0.45, 0.06], [0.33, 0.11], [0.39, 0.18], [0.32, 0.24], [0.35, 0.36], [0.26, 0.43], [0.08, 0.4]],
  child: [[0.22, -0.36], [0.35, -0.2], [0.33, -0.04], [0.3, 0.02], [0.43, 0.12], [0.34, 0.18], [0.38, 0.24], [0.32, 0.3], [0.33, 0.4], [0.22, 0.46], [0.06, 0.44]],
};
const BUST = { man: [[0.12, 0.62], [0.42, 0.78], [0.6, 1.1], [-0.95, 1.1], [-0.72, 0.74], [-0.36, 0.6]], broad: [[0.12, 0.62], [0.52, 0.72], [0.8, 1.1], [-1.1, 1.1], [-0.92, 0.68], [-0.38, 0.56]], woman: [[0.06, 0.62], [0.28, 0.82], [0.4, 1.1], [-0.76, 1.1], [-0.58, 0.8], [-0.24, 0.62]], child: [[0.04, 0.6], [0.24, 0.8], [0.32, 1.1], [-0.62, 1.1], [-0.48, 0.78], [-0.2, 0.6]] };
const BACK = { man: [[-0.32, 0.36], [-0.44, 0.02], [-0.42, -0.34], [-0.2, -0.6]], woman: [[-0.22, 0.4], [-0.38, 0.02], [-0.36, -0.32], [-0.16, -0.56]], child: [[-0.18, 0.4], [-0.36, 0.12], [-0.38, -0.2], [-0.16, -0.48]] };
// What the hair is like. Each is drawn over the head in a lighter paper.
const STYLE = {
  short: [[0.26, -0.44], [0.02, -0.46], [-0.06, -0.2], [-0.12, 0.06], [-0.22, 0.24], [-0.42, 0.18], [-0.52, -0.12], [-0.42, -0.5], [-0.12, -0.72], [0.18, -0.66]],
  cropped: [[0.24, -0.46], [0.08, -0.5], [0, -0.3], [-0.04, -0.06], [-0.14, 0.08], [-0.24, 0.26], [-0.44, 0.14], [-0.5, -0.16], [-0.42, -0.46], [-0.16, -0.67], [0.16, -0.62]],
  bald: [[-0.04, -0.12], [-0.06, 0.06], [-0.18, 0.28], [-0.46, 0.24], [-0.56, 0], [-0.52, -0.3], [-0.38, -0.36], [-0.2, -0.2]],
  long: [[0.26, -0.44], [0.02, -0.42], [-0.08, -0.12], [-0.12, 0.3], [-0.2, 0.86], [-0.62, 0.84], [-0.6, 0.2], [-0.54, -0.3], [-0.34, -0.62], [0, -0.72], [0.2, -0.62]],
  tied: [[0.26, -0.42], [0.02, -0.4], [-0.1, -0.12], [-0.24, 0.12], [-0.36, 0.3], [-0.5, 0.86], [-0.74, 0.8], [-0.62, 0.24], [-0.54, -0.2], [-0.38, -0.58], [-0.04, -0.7], [0.18, -0.6]],
  knot: [[0.26, -0.42], [0, -0.38], [-0.12, -0.1], [-0.26, 0.12], [-0.4, 0.06], [-0.66, 0.12], [-0.82, -0.08], [-0.72, -0.32], [-0.52, -0.36], [-0.34, -0.6], [-0.02, -0.7], [0.18, -0.6]],
  high: [[0.26, -0.42], [0, -0.36], [-0.14, -0.08], [-0.28, 0.06], [-0.46, -0.16], [-0.42, -0.46], [-0.56, -0.66], [-0.34, -0.9], [-0.04, -0.82], [0.02, -0.7], [0.2, -0.6]],
  curls: [[0.28, -0.3], [0.08, -0.3], [0, -0.06], [-0.04, 0.16], [-0.14, 0.4], [-0.34, 0.5], [-0.5, 0.36], [-0.62, 0.16], [-0.6, -0.14], [-0.64, -0.36], [-0.46, -0.56], [-0.26, -0.7], [0, -0.66], [0.2, -0.56]],
  bob: [[0.3, -0.26], [0.06, -0.28], [-0.02, 0.04], [-0.04, 0.36], [-0.46, 0.36], [-0.54, 0.02], [-0.48, -0.36], [-0.28, -0.6], [0.02, -0.62], [0.24, -0.46]],
  mop: [[0.38, -0.28], [0.14, -0.3], [0.02, -0.1], [-0.08, 0.06], [-0.22, 0.26], [-0.44, 0.14], [-0.5, -0.14], [-0.44, -0.44], [-0.18, -0.64], [0.12, -0.58], [0.32, -0.44]],
};
const BEARD = [[0.02, 0.1], [0.2, 0.14], [0.37, 0.12], [0.42, 0.2], [0.36, 0.26], [0.46, 0.4], [0.36, 0.66], [0.14, 0.62], [-0.06, 0.36]];
const GREAT = [[0, 0.06], [0.2, 0.14], [0.37, 0.12], [0.42, 0.2], [0.36, 0.26], [0.47, 0.42], [0.42, 0.72], [0.24, 0.98], [0.06, 0.8], [-0.08, 0.42]], POINTED = [[0.18, 0.2], [0.37, 0.13], [0.42, 0.2], [0.35, 0.27], [0.45, 0.42], [0.46, 0.74], [0.26, 0.54], [0.08, 0.48]];
const HAT = { // what a man of his century wore on his head
  cap: [[0.4, -0.38], [0.02, -0.44], [-0.5, -0.24], [-0.64, -0.5], [-0.36, -0.86], [0.1, -0.8], [0.3, -0.6]],
};
const RUFF = [[-0.44, 0.42], [-0.1, 0.52], [0.24, 0.56], [0.34, 0.68], [0.06, 0.74], [-0.3, 0.68], [-0.54, 0.56]];
function cut({ x, y, r, kind = "man", bust = kind, hair, beard, hat, band, ruff, flip, tint = LIFE, rim = true }) {
  const at = ([a, b]) => [x + a * r * 0.94 * (flip ? -1 : 1), y + (b + 0.08) * r * 0.94], ring = K.ring(x, y, r, r, 24), lay = (pts, t) => { const q = C.inside(pts.map(at), ring); return q.length > 2 && f(q, t); };
  return group(rim && f(P.circle(x, y, r * 1.1, 18), "#17121a"), f(P.circle(x, y, r * 1.02, 18), tint.rim), f(P.circle(x, y, r * 0.93, 18), tint.ground), lay([...FACE[kind], ...BUST[bust], ...BACK[kind]], HEAD), hair && lay(STYLE[hair], HAIR), beard && lay({ great: GREAT, pointed: POINTED }[beard] || BEARD, HAIR), ruff && lay(RUFF, tint.ground), hat && lay(HAT[hat], HAIR), band && coronet([[0.34, -0.46], [0.02, -0.5], [-0.5, -0.34]].map(at), r * 0.17, [...at([0.2, -0.56]), r * 0.27]));
}

// ---- wide things that no head stands for ----
// The cathedral of Jaggonath, white and smooth, arch above arch (Black Sun Rising, Ch. 1, p. 33).
function church(x, y, s) {
  const arch = (cx, by, w, h) => [[cx - w, by], [cx - w, by - h * 0.5], [cx - w * 0.6, by - h * 0.8], [cx, by - h], [cx + w * 0.6, by - h * 0.8], [cx + w, by - h * 0.5], [cx + w, by]], spire = (cx, by, w, h) => [[cx - w, by], [cx - w * 0.8, by - h * 0.5], [cx, by - h], [cx + w * 0.8, by - h * 0.5], [cx + w, by]];
  const white = "#f6efe0", dim = "#c9b9a6", deep = "#8c6f63", at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]);
  return group([spire(-34, 0, 7, 70), spire(34, 0, 7, 70), spire(-17, 0, 7, 92), spire(17, 0, 7, 92), spire(0, 0, 9, 122)].map((p, i) => flat(at(p), i % 2 ? dim : white)), f(at(arch(0, 0, 25, 74)), white), flat(at([[25, 0], [44, 0], [43, -32], [25, -44]]), dim), flat(at([[-25, 0], [-44, 0], [-43, -32], [-25, -44]]), white),
    [arch(0, 0, 10, 44), arch(-34, 0, 5, 24), arch(34, 0, 5, 24), arch(-18, -4, 4, 28), arch(18, -4, 4, 28)].map((p) => f(at(p), deep)), f(at(arch(0, 0, 5.6, 32)), "#ffd98a"), f(at(P.circle(0, -56, 6, 8)), "#ffd98a"));
}
// A white wolf that walks to the right; its feet stand on y.
function wolf(x, y, s, { flip = false, howl = false } = {}) {
  const body = [[-30, -24], [-20, -30], [-4, -29], [10, -33], [16, -38], [19, -46], [22, -39], [30, -36], [40, -31], [39, -28], [30, -26], [26, -20], [20, -14], [18, -8], [21, 0], [14, 0], [12, -12], [2, -14], [-12, -14], [-16, -8], [-10, 0], [-17, 0], [-24, -10], [-28, -16], [-36, -14], [-48, -8], [-44, -18]];
  const up = [[-30, -24], [-20, -30], [-4, -29], [6, -34], [9, -44], [3, -50], [13, -51], [20, -60], [27, -66], [31, -63], [27, -54], [23, -46], [24, -32], [20, -14], [18, -8], [21, 0], [14, 0], [12, -12], [2, -14], [-12, -14], [-16, -8], [-10, 0], [-17, 0], [-24, -10], [-28, -16], [-36, -14], [-48, -8], [-44, -18]];
  return place(group(f([[4, -16], [10, -16], [6, -6], [8, 0], [2, 0], [0, -8]], "#a9a3ac"), f([[-22, -16], [-14, -16], [-22, -6], [-22, 0], [-28, 0], [-28, -8]], "#a9a3ac"), f(howl ? up : body, "#f3f1ee"), f([[-30, -22], [-16, -20], [2, -19], [16, -16], [12, -12], [2, -14], [-12, -14], [-24, -12]], "#c4bfc6"), f(P.circle(howl ? 18 : 27, howl ? -53 : -33, 1.5, 5), "#a83a2c")), x, y, { scale: s, flip });
}
// Willow bark round a graft: where a strange twig was bound to the tree.
const graft = (x, y, turn, w) => place(group(f([[-13, -w * 0.62], [13, -w * 0.56], [15, 0], [13, w * 0.56], [-13, w * 0.62], [-16, 0]], "#d9bd84"), strokes([-8, -1, 6].map((a) => [[a - 3, -w * 0.58], [a + 3, w * 0.58]]), 2.4, "#7a5230")), x, y, { turn });

// ---- the children of the mountain ----
const globe = (x, y, r, tint) => group(P.glow(P.circle(x, y, r * 1.5, 14), tint), f(P.circle(x, y, r * 1.08, 14), "#2c1b26"), f(P.circle(x, y, r, 14), tint));
// Shapes that the Iezu wore at the crater: a flame, a bird, a mask, a veil, a bloom.
const SHAPES = [
  [[-0.1, 0.8], [-0.55, 0.4], [-0.45, -0.1], [-0.15, -0.3], [-0.1, -0.8], [0.3, -0.35], [0.55, 0.1], [0.4, 0.6]],
  [[-0.85, -0.3], [-0.3, -0.25], [0, 0.05], [0.35, -0.3], [0.85, -0.4], [0.45, 0.15], [0.05, 0.5], [-0.35, 0.2]],
  [[-0.55, -0.6], [0, -0.45], [0.55, -0.6], [0.55, 0.05], [0.25, 0.55], [0, 0.72], [-0.25, 0.55], [-0.55, 0.05]],
  [[-0.2, -0.8], [0.25, -0.6], [0.2, -0.2], [0.55, 0.2], [0.35, 0.8], [-0.4, 0.8], [-0.5, 0.2], [-0.15, -0.2]],
];
const nameless = (x, y, r, tint, i) => group(globe(x, y, r, tint), f(SHAPES[i % 4].map(([a, b]) => [x + a * r, y + b * r]), "#fff3d6"));
// Saris is all of silver, neither man nor woman, in a veil like spun silk (Crown of Shadows, Ch. 14, p. 150).
function saris(x, y, r) {
  const at = ([a, b]) => [x + a * r, y + b * r], ring = K.ring(x, y, r * 0.95, r * 0.95, 26), lay = (pts, t) => f(C.inside(K.smooth(pts.map(at), 6, true), ring), t);
  return group(f(P.circle(x, y, r * 1.12, 18), "#2c1b26"), f(P.circle(x, y, r * 1.04, 18), "#f7fafc"), f(P.circle(x, y, r * 0.95, 18), "#3a4058"),
    lay([[0.1, -0.86], [-0.42, -0.7], [-0.66, -0.2], [-0.78, 0.4], [-0.98, 1], [0.7, 1], [0.5, 0.66], [0.2, 0.5], [0.42, -0.5]], "#8d9ab0"), lay([[0.1, -0.7], [0.34, -0.5], [0.42, -0.24], [0.39, -0.12], [0.55, 0.08], [0.42, 0.14], [0.45, 0.24], [0.4, 0.3], [0.41, 0.42], [0.3, 0.5], [0.12, 0.5], [0.14, 0.72], [0.4, 1], [-0.4, 1], [-0.2, 0.6], [-0.2, -0.4]], "#eef4f8"), lay([[0.16, -0.78], [-0.3, -0.66], [-0.5, -0.16], [-0.52, 0.4], [-0.82, 1], [-0.24, 1], [-0.12, 0.4], [-0.06, -0.1], [0.12, -0.44], [0.36, -0.5]], "#c3cfdc"),
    strokes([[[-0.2, -0.56], [-0.36, 0], [-0.4, 0.5], [-0.6, 0.94]], [[0, -0.56], [-0.2, -0.1], [-0.26, 0.44], [-0.42, 0.94]]].map((q) => K.smooth(q.map(at), 8)), 1.6, "#ffffff"), f([[0.2, -0.16], [0.36, -0.18], [0.3, -0.08]].map(at), "#3a4058"));
}
// Calesta, black glass with mirrors for eyes, as he hangs there now: burnt out and cracked.
function calesta(x, y, r) {
  return group(C.roundel("calesta", { x, y, r, flip: true, ground: "#3b2027", rim: "#0b0c11", light: "fire", from: [1, 0.4] }), strokes([[[x - r * 0.9, y - r * 0.2], [x - r * 0.45, y - r * 0.05], [x - r * 0.3, y + r * 0.35], [x + r * 0.05, y + r * 0.5], [x + r * 0.2, y + r * 0.92]], [[x - r * 0.3, y + r * 0.35], [x - r * 0.62, y + r * 0.72]]], 2.6, FIRE.light));
}

// Someone who climbs, small as an ant against the slope, arms to the fire.
const climber = (x, y, s, { flip = false, tint = "#120d14", up = true } = {}) => place(group(f([[-3, -22], [3, -22], [5, -10], [8, 0], [4, 0], [0, -9], [-4, 0], [-8, 0], [-4, -11]], tint), f(P.circle(0.8, -26, 3.4, 7), tint), f(up ? [[1, -21], [9, -31], [11, -30], [3, -17]] : [[1, -20], [9, -15], [9, -13], [1, -16]], tint)), x, y, { scale: s, flip });

// Riven Forrest, in outline only: dark hair, a nose like a beak, eyes that take the light (Crown of Shadows, Ch. 44, p. 480).
function outline(x, y, r) {
  const at = ([a, b]) => [x - a * r, y + b * r], face = [[0.2, -0.58], [0.35, -0.4], [0.35, -0.24], [0.35, -0.16], [0.52, 0.03], [0.5, 0.1], [0.38, 0.11], [0.42, 0.2], [0.36, 0.26], [0.39, 0.4], [0.28, 0.5], [0.08, 0.46], [0.1, 0.66], [0.4, 0.82]], hair = [[0.24, -0.54], [0.02, -0.76], [-0.34, -0.66], [-0.54, -0.3], [-0.52, 0.2], [-0.62, 0.7]], inner = [[0.2, -0.58], [0.04, -0.3], [-0.06, 0.1], [-0.16, 0.6]];
  const ring = times(11, (i) => { const a = (i / 11) * 2 * Math.PI; return times(5, (k) => [x + Math.cos(a + k * 0.085) * r, y + Math.sin(a + k * 0.085) * r]); });
  return group(f(P.circle(x, y, r * 1.02, 18), "#2f1d2a"), ring.map((q) => l(q, 3.4, "#fbe7c2", [1, 1])), [face, hair, inner].map((q, i) => l(K.smooth(q.map(at), 6), i ? 2.2 : 2.8, "#fbe7c2", [0.7, 0.7])), l([[0.2, -0.13], [0.31, -0.15]].map(at), 2.6, "#fbe7c2", [1, 1]));
}

module.exports = { LIFE, FATHER, COLDER, cut, church, wolf, graft, globe, nameless, saris, calesta, climber, outline };
