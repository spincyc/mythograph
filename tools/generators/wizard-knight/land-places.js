// The towns, castles, farms and caves of the map "From the Ice to the Fire". Every part stands on
// its ground at x, y and comes as { y, part }, so that the near can be laid over the far. Pages
// stand beside what the book describes; what has no page is ours and is kept plain.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { INK, LAPIS, GOLD, GREEN, MADDER, OPAL, VELLUM, STEEL } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { mix, flat, soft, many, bound, lighter } = require("./land-ground");
const R = require("./worlds-heights");
const { group, times, dice, shade, place } = K;
const { strokes } = P;

const on = (y, ...parts) => ({ y, part: lighter(group(parts), { small: 2, off: 0.3 }) });
const flag = (x, y, h, tint, k = 1) => group(l([[x, y], [x, y - h]], 1.2, INK, [1, 1]), f([[x, y - h], [x + 9 * k, y - h - 1], [x + 14 * k, y - h + 2], [x + 8 * k, y - h + 4], [x, y - h + 6]], tint));
// A tower with a dark side: roof is "cap", "crown" or null for a broken top.
const tower = (x, y, w, h, tint, { roof = "crown", cap = MADDER.dark, lights = 1 } = {}) => group(
  bound(roof ? [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]] : [[x - w / 2, y], [x - w / 2, y - h * 0.92], [x - w * 0.2, y - h], [x, y - h * 0.8], [x + w * 0.24, y - h * 0.86], [x + w / 2, y - h * 0.6], [x + w / 2, y]], tint), flat([[x + w * 0.12, y], [x + w * 0.12, y - h * (roof ? 1 : 0.82)], [x + w / 2, y - h * (roof ? 1 : 0.6)], [x + w / 2, y]], shade(tint, 0.76)),
  roof === "cap" && bound([[x - w * 0.66, y - h], [x, y - h - w * 1.1], [x + w * 0.66, y - h]], cap),
  roof === "crown" && bound([[x - w * 0.62, y - h + 1], [x - w * 0.62, y - h - 5], [x - w * 0.3, y - h - 5], [x - w * 0.3, y - h - 2.4], [x - w * 0.12, y - h - 2.4], [x - w * 0.12, y - h - 5], [x + w * 0.2, y - h - 5], [x + w * 0.2, y - h - 2.4], [x + w * 0.36, y - h - 2.4], [x + w * 0.36, y - h - 5], [x + w * 0.62, y - h - 5], [x + w * 0.62, y - h + 1]], tint),
  times(lights, (i) => flat(K.box(x - w * 0.16, y - h * (0.8 - i * 0.34), Math.max(1.6, w * 0.16), 4), INK)));
const wall = (x0, x1, y, h, tint) => { const n = Math.max(2, Math.round((x1 - x0) / 9)), s = (x1 - x0) / n; return group(bound([[x0, y], ...times(n, (i) => [[x0 + s * i, y - h], [x0 + s * (i + 0.55), y - h], [x0 + s * (i + 0.55), y - h + 2.6], [x0 + s * (i + 1), y - h + 2.6]]).flat(), [x1, y]], tint), flat([[x0, y], [x0, y - h * 0.34], [x1, y - h * 0.34], [x1, y]], shade(tint, 0.84))); };
const house = (x, y, w, roof, { h = w * 0.55, tint = "#efe2c2", rise = w * 0.62 } = {}) => group(bound([[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], tint), bound([[x - w * 0.64, y - h + 1], [x - w * 0.18, y - h - rise], [x + w * 0.3, y - h - rise], [x + w * 0.64, y - h + 1]], roof), flat(K.box(x - w * 0.12, y - h * 0.72, w * 0.2, h * 0.72), VELLUM.dark));
const gate = (x, y, w, h) => flat([[x - w / 2, y], [x - w / 2, y - h * 0.6], [x, y - h], [x + w / 2, y - h * 0.6], [x + w / 2, y]], "#241a2c");
const mound = (x, y, w, h, tint) => soft([[x - w / 2 - 8, y + 5], [x - w * 0.34, y - h * 0.72], [x, y - h], [x + w * 0.36, y - h * 0.7], [x + w / 2 + 8, y + 5], [x, y + 8]], tint);

// ---- the north ----
// A wall like a range of low steep mountains with whole trunks set on it, a gate like a mouth,
// and squat towers, blue with distance, that carry crooked scaffolds (I ch. 61, II ch. 6).
function utgard(x, y) {
  const rnd = dice(4), B = "#7f9fc0", D = "#4e6f97", S = "#8ea6b8";
  const keep = (dx, w, h, k) => { const c = mix(B, "#c4d9e6", k), X = x + dx; return group(bound([[X - w / 2, y - 26], [X - w * 0.44, y - h], [X - w * 0.56, y - h - 2], [X - w * 0.54, y - h - 11], [X + w * 0.54, y - h - 13], [X + w * 0.56, y - h - 3], [X + w * 0.44, y - h], [X + w / 2, y - 26]], c), flat([[X + w * 0.08, y - 26], [X + w * 0.06, y - h - 12], [X + w * 0.54, y - h - 13], [X + w * 0.56, y - h - 3], [X + w * 0.44, y - h], [X + w / 2, y - 26]], mix(D, "#c4d9e6", k * 0.8)), strokes([[[X - w * 0.4, y - h - 11], [X - w * 0.26, y - h - 34]], [[X + w * 0.34, y - h - 12], [X + w * 0.2, y - h - 38]], [[X - w * 0.5, y - h - 22], [X + w * 0.5, y - h - 27]], [[X - w * 0.26, y - h - 34], [X + w * 0.34, y - h - 12]], [[X - w * 0.36, y - h - 34], [X + w * 0.4, y - h - 37]]], 2.2, "#3d5474"), flat(P.joined([[-0.2, 0.72], [-0.24, 0.5], [0.24, 0.62]].map(([a, t]) => K.box(X + a * w, y - h * t - 6, w * 0.12, 8))), "#22344f")); };
  const top = times(13, (i) => [x - 98 + i * 16.6, y - 34 - (i % 2 ? 14 : 0) - rnd(0, 9)]);
  const crag = [[x - 110, y + 2], ...top, [x + 114, y + 2]];
  const stones = times(9, (i) => { const X = x - 92 + i * 23 + rnd(-4, 4); return [[X, y - 1], [X + 2, y - 17], [X + 12, y - 25], [X + 9, y - 6]]; });
  return on(y,
    keep(-52, 40, 92, 0.42), keep(44, 36, 100, 0.36), keep(-6, 46, 134, 0.18), keep(78, 26, 66, 0.12), keep(-88, 26, 60, 0.2),
    strokes(top.slice(0, -1).flatMap(([a, b], i) => times(2, (k) => { const [u, v] = P.lerp([a, b], top[i + 1], k / 2); return [[u, v + 6], [u + rnd(-1, 1), v - 12]]; })), 4.4, "#6b5644"),
    bound(crag, S), flat(P.joined(stones), "#647f97"), flat(P.joined(top.filter((_, i) => i % 2).map(([a, b]) => [[a - 9, b + 9], [a, b], [a + 7, b + 8], [a, b + 5]])), "#f4f8f8"),
    // the gate with its teeth
    bound([[x - 24, y + 3], [x - 25, y - 28], [x - 12, y - 41], [x + 12, y - 41], [x + 25, y - 28], [x + 24, y + 3]], "#c2d3dc"), flat([[x - 17, y + 3], [x - 18, y - 22], [x - 8, y - 33], [x + 8, y - 33], [x + 18, y - 22], [x + 17, y + 3]], "#1a1626"),
    flat([[x - 16, y - 24], [x - 12, y - 13], [x - 8, y - 27], [x - 4, y - 12], [x, y - 30], [x + 4, y - 12], [x + 8, y - 27], [x + 12, y - 13], [x + 16, y - 24], [x + 8, y - 33], [x - 8, y - 33]], "#e7eef0"), flat([[x - 14, y + 3], [x - 9, y - 8], [x - 4, y + 2], [x, y - 8], [x + 4, y + 2], [x + 9, y - 8], [x + 14, y + 3]], "#e7eef0"));
}
const farm = (x, y) => on(y, R.fir(x + 26, y - 2, 34, "#4c6b55"), R.fir(x + 38, y + 1, 28, "#3f5d4b"), house(x - 14, y - 1, 34, "#8d6a3c", { tint: "#c6a878", h: 15, rise: 17 }), house(x + 14, y + 4, 24, "#a07c45", { tint: "#d3b98a", h: 11, rise: 14 }), strokes(times(6, (i) => [[x - 34 + i * 4, y + 11], [x - 31 + i * 4, y + 6]]), 1.4, "#8d6a3c"));
const hill = (x, y) => on(y, mound(x, y, 46, 20, "#a98d55"), R.fir(x, y - 16, 34, "#3f5d4b"));
const cairn = (x, y) => on(y, [[-7, 0, 5], [0, 1, 5.6], [7, 0, 5], [-3.6, -6, 4.6], [4, -6, 4.6], [0, -12, 4.2]].map(([a, b, r]) => F(P.ellipse(x + a, y + b, r, r * 0.72, 7), "#c9cfd2")), l([[x, y - 12], [x, y - 30]], 1.8, STEEL.dark, [1, 1]), l([[x - 5, y - 25], [x + 5, y - 25]], 1.8, GOLD.dark, [1, 1]));

// ---- the forest ----
// The spring of the Griffin comes out of the mouth of a weathered stone griffin cut in the cliff (I ch. 69).
function grotto(x, y) {
  const S = "#c4baaa", M = "#a29889", D = "#746b63", K0 = "#524a45";
  const pt = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  return on(y,
    // Craggy limestone cliff mass framing the relief carving
    bound(pt([[-56, 6], [-52, -26], [-42, -52], [-28, -74], [-8, -88], [16, -86], [34, -70], [46, -44], [54, -18], [58, 6]]), M),
    flat(pt([[12, -86], [34, -70], [46, -44], [54, -18], [58, 6], [28, 6], [30, -34], [20, -64]]), D),
    // Swept carved stone griffin wings folded back along the cliff shoulders
    bound(pt([[-46, -18], [-44, -44], [-34, -66], [-20, -56], [-26, -30], [-34, -14]]), S),
    bound(pt([[46, -18], [44, -44], [34, -66], [20, -56], [26, -30], [34, -14]]), D),
    strokes([
      [[x - 40, -34 + y], [x - 28, -22 + y]], [[x - 36, -48 + y], [x - 24, -36 + y]],
      [[x + 40, -34 + y], [x + 28, -22 + y]], [[x + 36, -48 + y], [x + 24, -36 + y]],
    ], 1.8, K0),
    // Weathered monolithic stone griffin head in proud high relief (eagles' brow, tufted stone ears, hooked stone beak)
    bound(pt([[-24, -52], [-34, -78], [-14, -66], [0, -72], [14, -66], [34, -78], [24, -52], [20, -28], [0, -18], [-20, -28]]), S),
    flat(pt([[0, -72], [14, -66], [34, -78], [24, -52], [20, -28], [0, -18], [2, -46]]), M),
    // Recessed carved eye-sockets under fierce stone brows (stone shadow, never cartoon eyes)
    flat(pt([[-20, -52], [-9, -56], [-6, -48], [-15, -45]]), K0),
    flat(pt([[20, -52], [9, -56], [6, -48], [15, -45]]), K0),
    strokes([[[x - 22, y - 55], [x - 7, y - 59], [x - 3, y - 49]], [[x + 22, y - 55], [x + 7, y - 59], [x + 3, y - 49]]], 2.4, D),
    // Carved hooked eagle-beak of pale weathered stone overhanging the cavern mouth
    bound(pt([[-8, -50], [0, -56], [8, -50], [11, -34], [5, -21], [0, -10], [-5, -21], [-11, -34]]), "#d3c9b7"),
    flat(pt([[0, -56], [8, -50], [11, -34], [5, -21], [0, -10], [1.5, -31]]), M),
    strokes([[[x - 7, y - 30], [x, y - 24], [x + 7, y - 30]]], 1.4, K0),
    // Deep cavern mouth beneath the griffin, pouring out the spring of the Griffin
    flat(pt([[-18, 5], [-19, -12], [-9, -22], [9, -22], [19, -12], [18, 5]]), "#251d2a"),
    soft(pt([[-15, 4], [-6, -2], [6, -2], [15, 4], [18, 13], [4, 12], [-10, 12]]), "#5f9bb8"),
    soft(pt([[-7, 4], [0, 1], [8, 4], [4, 8], [-4, 8]]), "#b7dce2"),
  );
}
// Hearths and chimneys that stand among young trees (I ch. 5).
const ruinedVillage = (x, y) => on(y, [[-16, 0, 14], [0, 5, 18], [15, 0, 12]].map(([a, b, h]) => group(bound([[x + a - 5, y + b], [x + a - 5, y + b - h * 0.5], [x + a - 2, y + b - h], [x + a + 3, y + b - h], [x + a + 3, y + b - h * 0.4], [x + a + 7, y + b - h * 0.3], [x + a + 7, y + b]], "#a79a8b"), flat(K.box(x + a - 2, y + b - 5, 4, 5), "#3a2a22"))), strokes([[[x - 7, y + 4], [x - 6, y - 10]], [[x + 9, y + 6], [x + 9, y - 8]], [[x - 24, y + 3], [x - 23, y - 9]]], 1.6, "#6f9f5b"));
const berthold = (x, y) => on(y, place(R.hut(0, 0), x, y, { scale: 1.05 }));
const village = (x, y) => on(y + 4, house(x - 16, y - 2, 15, "#a4713d"), house(x + 14, y - 1, 15, "#b5813f"), house(x - 1, y + 5, 17, "#8d5a32"));
const cave = (x, y, tint = "#7f9a5a") => on(y, mound(x, y, 40, 22, tint), flat([[x - 8, y + 3], [x - 9, y - 6], [x - 3, y - 13], [x + 5, y - 12], [x + 10, y - 4], [x + 9, y + 3]], "#241a2c"));
const cottage = (x, y) => on(y, bound([[x - 11, y], [x - 11, y - 9], [x + 11, y - 9], [x + 11, y]], "#b9ab90"), bound([[x - 14, y - 8], [x - 5, y - 20], [x + 1, y - 17], [x + 3, y - 10], [x + 7, y - 17], [x + 14, y - 8]], "#7d6a4a"), flat(K.box(x - 3, y - 8, 5, 8), "#241a2c"));
const pool = (x, y) => on(y, F(P.ellipse(x, y, 25, 8, 10), "#9cbf5a"), F(P.ellipse(x, y + 0.6, 17, 5, 10), LAPIS.mid), l([[x - 10, y], [x, y - 1], [x + 9, y + 0.4]], 1.2, LAPIS.pale));
const camp = (x, y, tint = LAPIS.blue) => on(y, [[-22, -3], [22, -2], [0, 4]].map(([a, b]) => { const X = x + a, Y = y + b; return group(bound([[X - 12, Y], [X - 13, Y - 11], [X, Y - 24], [X + 13, Y - 11], [X + 12, Y]], "#f3ead2"), flat([[X, Y - 24], [X + 13, Y - 11], [X + 12, Y], [X + 3, Y]], "#cbbd9c"), bound([[X - 13, Y - 11], [X, Y - 24], [X + 13, Y - 11], [X + 6, Y - 9], [X, Y - 12], [X - 6, Y - 9]], tint), flat([[X - 3, Y], [X, Y - 8], [X + 3, Y]], VELLUM.dark)); }), flag(x, y - 19, 11, GOLD.leaf, 0.8));

// ---- the coast ----
// A port that has been burned: black gables and a wall with a gap in it (I ch. 2).
const burned = (x, y) => on(y, wall(x - 32, x - 12, y - 6, 10, "#a89a8c"), [[-20, 0, 17, 20], [0, 3, 18, 26], [20, 1, 15, 18]].map(([a, b, w, h]) => group(bound([[x + a - w / 2, y + b], [x + a - w / 2, y + b - h * 0.55], [x + a - w * 0.2, y + b - h], [x + a, y + b - h * 0.5], [x + a + w * 0.24, y + b - h * 0.72], [x + a + w / 2, y + b - h * 0.3], [x + a + w / 2, y + b]], "#4b3d3a"), strokes([[[x + a - w * 0.3, y + b - h * 0.5], [x + a - w * 0.02, y + b - h * 1.06]], [[x + a + w * 0.3, y + b - h * 0.4], [x + a + w * 0.04, y + b - h]]], 1.8, "#1f1717"), flat(K.box(x + a - 2, y + b - 6, 4, 5), OPAL.orange))));
// High and rocky, of blue stone, with a broken tower on it (I pp. 28-29).
function bluestone(x, y) {
  return on(y, soft([[x - 33, y + 1], [x - 26, y + 7], [x, y + 10], [x + 28, y + 6], [x + 35, y], [x + 20, y - 4], [x - 20, y - 4]], "#a9cfd0"), F([[x - 28, y + 2], [x - 27, y - 14], [x - 19, y - 25], [x - 4, y - 28], [x + 12, y - 26], [x + 22, y - 16], [x + 30, y - 6], [x + 32, y + 2], [x + 4, y + 5]], "#7f98b6"), f([[x + 2, y - 28], [x + 12, y - 26], [x + 22, y - 16], [x + 30, y - 6], [x + 32, y + 2], [x + 6, y + 4], [x + 9, y - 10]], "#526a8a"), F([[x - 22, y - 22], [x - 4, y - 30], [x + 13, y - 27], [x + 5, y - 22], [x - 10, y - 20]], GREEN.leaf), tower(x - 10, y - 25, 11, 21, "#b3c0cf", { roof: null, lights: 1 }), bound([[x, y - 26], [x + 1, y - 35], [x + 5, y - 33], [x + 8, y - 37], [x + 11, y - 27]], "#b3c0cf"),
    // the cave that looks to the sunset
    flat([[x - 14, y + 3], [x - 15, y - 5], [x - 10, y - 10], [x - 4, y - 7], [x - 3, y + 4]], "#1b1a30"));
}
// Streets that climb a hill above the bay (I ch. 34).
const forcetti = (x, y) => on(y, mound(x, y, 74, 26, "#a7b26a"), [[4, -18, 12, 0], [-13, -13, 13, 1], [19, -11, 13, 1], [-27, -3, 14, 0], [2, -5, 14, 1], [30, -1, 13, 0], [-10, 5, 14, 0], [15, 6, 14, 1]].map(([a, b, w, k]) => house(x + a, y + b, w, k ? "#b5532f" : "#8d4a34")));
// High square towers in a moat (I ch. 32).
const sheerwall = (x, y) => on(y + 8, F(P.ellipse(x, y + 1, 48, 9, 12), "#6d9fb5"), wall(x - 35, x + 35, y, 21, "#c3c4c4"), tower(x - 9, y - 12, 15, 46, "#b4b8bc", { lights: 2 }), tower(x + 13, y - 12, 13, 36, "#c3c4c4"), tower(x - 34, y + 2, 15, 38, "#c3c4c4"), tower(x + 34, y + 2, 15, 38, "#c3c4c4"), gate(x, y + 2, 13, 17), flag(x - 9, y - 63, 13, "#2f5f8f"));
const nukara = (x, y) => on(y, house(x, y, 19, "#c39a4a"), strokes(times(5, (i) => [[x + 14 + i * 4, y + 1], [x + 15 + i * 4, y - 5]]), 1.4, "#7d6a3a"));
// Two gate towers and stone lions on pillars (II ch. 27).
const redhall = (x, y) => { const T = "#b0574a", lion = (a) => group(bound(K.box(x + a - 3.4, y - 7, 6.8, 11), "#d8cbb0"), F([[x + a - 5, y - 7], [x + a - 4, y - 13], [x + a - 1, y - 17], [x + a + 4, y - 17], [x + a + 5.6, y - 13], [x + a + 3, y - 11], [x + a + 5, y - 7]], "#e4d8bf")); return on(y + 4, bound([[x - 27, y - 14], [x - 27, y - 36], [x + 27, y - 36], [x + 27, y - 14]], "#8f4138"), bound([[x - 31, y - 35], [x - 20, y - 52], [x + 20, y - 52], [x + 31, y - 35]], "#5d2b2f"), wall(x - 38, x + 38, y, 18, T), tower(x - 12, y + 1, 12, 36, "#c06a59", { roof: "cap", cap: "#5d2b2f" }), tower(x + 12, y + 1, 12, 36, "#c06a59", { roof: "cap", cap: "#5d2b2f" }), gate(x, y + 1, 10, 15), lion(-24), lion(24)); };
// The gate is ruinous and the house behind it more so. Beside the entrance sits a manticore of stone:
// a lion with a man's face and the tail of a scorpion (II ch. 27, p. 765; ch. 21, p. 681).
function goldenlawn(x, y) {
  const at = (pts, dx = 0, dy = 0) => pts.map(([a, b]) => [x + a + dx, y + b + dy]), G = "#a9aaa8", D = "#8e8f90", S = "#d8cbb0";
  return on(y + 3,
    // the house: one gable, a stump of the round keep, holes for windows
    bound(at([[-22, -8], [-23, -30], [-17, -27], [-14, -39], [-9, -35], [-7, -24], [-1, -21], [2, -13], [2, -6]]), "#bfbfba"), bound(at([[7, -8], [6, -33], [10, -37], [13, -31], [17, -35], [19, -22], [25, -18], [26, -7]]), D), flat(P.joined([K.box(x - 18, y - 24, 4, 7), K.box(x - 11, y - 21, 4, 6), K.box(x + 11, y - 26, 4, 7)]), INK),
    // the wall, fallen in two places, and what is left of the gate
    bound(at([[-37, 3], [-37, -7], [-32, -10], [-28, -5], [-23, -12], [-17, -9], [-14, -2], [-11, 3]]), G), bound(at([[-9, 3], [-9, -17], [-6, -21], [1, -23], [3, -19], [-3, -15], [-4, 3]]), G), bound(at([[9, 3], [9, -9], [12, -12], [15, -8], [15, 3]]), G),
    // fallen stones and weeds
    flat(P.joined([[-8, 7, 3], [4, 6, 2.4], [38, 6, 3]].map(([a, b, r]) => P.ellipse(x + a, y + b, r, r * 0.7, 5))), D), strokes([[[x - 33, y + 6], [x - 35, y - 4]], [[x - 30, y + 6], [x - 28, y - 3]], [[x + 6, y + 5], [x + 5, y - 5]], [[x - 13, y + 6], [x - 14, y - 6]]], 1.8, "#6f9f5b"),
    // Carved stone plinth and weathered heraldic manticore (lion's body, sculpted mane & stern stone visage, scorpion tail)
    bound(K.box(x + 12, y, 31, 6), G),
    bound(at([[14, 0], [14, -9], [18, -16], [28, -16], [33, -11], [38, -10], [41, 0], [36, 0], [33, -6], [23, -7], [20, 0]]), S),
    flat(at([[25, -16], [28, -16], [33, -11], [38, -10], [41, 0], [36, 0], [33, -6], [28, -7]]), D),
    // Arched segmented scorpion tail curling over the beast's back to a carved stone sting
    bound(at([[16, -12], [10, -18], [9, -27], [15, -34], [24, -35], [22, -30], [16, -29], [14, -23], [19, -15]]), S),
    bound(at([[22, -37], [30, -33], [23, -29]]), "#bdb099"),
    // Angular sculpted limestone mane & stern carved human-lion visage in relief (matching the stone Griffin)
    bound(at([[25, -10], [23, -21], [27, -28], [34, -29], [41, -25], [43, -16], [39, -9], [32, -8]]), D),
    bound(at([[28, -13], [27, -21], [31, -26], [37, -25], [39, -18], [36, -11], [31, -11]]), "#ddd2bc"),
    flat(at([[34, -25], [37, -25], [39, -18], [36, -11], [33, -11], [34, -18]]), "#b8aa93"),
    // Recessed carved stone brow-shadows and nose-ridge (no comic dots)
    flat(at([[29, -21], [33, -22], [33, -19], [29, -19]]), "#635a52"),
    flat(at([[35, -21], [38, -21], [38, -19], [35, -19]]), "#554c46"),
    strokes([[[x + 33.5, y - 22], [x + 33.5, y - 16.5]], [[x + 31, y - 14], [x + 36, y - 14]]], 1.2, "#635a52"));
}
// The king's city, taken and empty: Thortower in the middle and strange flags on it (II ch. 36).
const kingsdoom = (x, y) => on(y, mound(x, y - 6, 88, 18, "#b9b070"), [[-33, -12, 12, 0], [-40, 0, 14, 1], [32, -12, 12, 0], [42, 0, 13, 1]].map(([a, b, w, k]) => house(x + a, y + b, w, k ? "#7d5b56" : "#94726a", { tint: "#d9cdb4" })), place(R.thortower(0, 0), x, y - 9, { scale: 0.92 }), [[-22, 3, 14, 0], [24, 3, 14, 1]].map(([a, b, w, k]) => house(x + a, y + b, w, k ? "#94726a" : "#7d5b56", { tint: "#d9cdb4" })), F([[x - 46, y + 8], [x - 40, y - 1], [x - 24, y + 3], [x - 8, y + 3], [x - 6, y + 8]], "#b7a99a"), F([[x + 8, y + 8], [x + 9, y + 2], [x + 28, y + 3], [x + 44, y - 1], [x + 50, y + 8]], "#b7a99a"));
const sevengates = (x, y) => on(y, wall(x - 21, x + 21, y, 11, "#cdbb92"), gate(x, y, 7, 8), tower(x - 14, y, 7, 17, "#cdbb92", { lights: 0 }), tower(x + 14, y, 7, 17, "#cdbb92", { lights: 0 }));

// ---- the south ----
// Walls and cylindrical Round Tower beside the one road up the mountain, of gray and black stone, and palms at its foot (I chs. 28-29).
const palm = (x, y, h) => group(l([[x, y], [x + 1.6, y - h * 0.5], [x + 4, y - h]], 2.4, "#6b4a30", [1, 0.8]), f(P.joined([[-13, -1], [-9, -8], [0, -12], [10, -8], [14, 0]].map(([a, b]) => { const X = x + 4, Y = y - h; return [[X, Y], [X + a * 0.55, Y + b * 0.9 - 3], [X + a, Y + b + 4], [X + a * 0.5, Y + b * 0.4]]; })), "#4f8a45"));
function roundTower(x, y, r, h, tint, { cap = "#5b5156", lights = 2 } = {}) {
  const ry = Math.max(2.6, r * 0.34);
  const bot = K.arc(x, y, r, ry, 0, 180, 9), top = K.arc(x, y - h, r, ry, 180, 360, 9);
  const drum = [...bot, ...top];
  const shadow = [...K.arc(x, y, r, ry, 0, 82, 5), [x + r * 0.14, y - h + ry * 0.9], ...K.arc(x, y - h, r, ry, 278, 360, 5)];
  const mid = [...K.arc(x, y, r, ry, 42, 110, 4), [x - r * 0.34, y - h + ry * 0.7], [x + r * 0.3, y - h + ry * 0.85]];
  const corbel = [...K.arc(x, y - h + 2, r * 1.14, ry * 1.1, 0, 180, 9), ...K.arc(x, y - h - 4, r * 1.14, ry * 1.1, 180, 360, 9)];
  const cone = cap ? [bound([[x - r * 1.16, y - h - 3], [x, y - h - r * 1.55], [x + r * 1.16, y - h - 3], ...K.arc(x, y - h - 3, r * 1.16, ry * 1.05, 0, 180, 7)], cap), flat([[x, y - h - r * 1.55], [x + r * 1.16, y - h - 3], ...K.arc(x, y - h - 3, r * 1.16, ry * 1.05, 0, 84, 4)], shade(cap, 0.74))] : [];
  return group(
    bound(drum, tint),
    flat(mid, shade(tint, 0.9)),
    flat(shadow, shade(tint, 0.72)),
    bound(corbel, shade(tint, 0.95)),
    flat(K.arc(x, y - h - 4, r * 1.14, ry * 1.05, 0, 360, 10), shade(tint, 0.78)),
    cone,
    times(lights, (i) => flat(K.box(x - r * 0.24, y - h * (0.76 - i * 0.34), Math.max(1.8, r * 0.2), 4.4), INK)),
  );
}
const mountainWalls = (x, y) => on(y + 40,
  l([[x - 40, y + 46], [x - 26, y + 34], [x - 44, y + 6], [x - 14, y - 12], [x - 20, y - 44]], 5, "#c9a37c", [1, 0.7]),
  wall(x - 50, x - 24, y + 2, 10, "#9b9490"),
  // Main cylindrical Round Tower of gray stone right at [1066, 556] (x - 14, y - 4)
  roundTower(x - 14, y - 2, 11.5, 36, "#c2b6aa", { cap: "#64585c", lights: 2 }),
  flag(x - 14, y - 54, 12, OPAL.crimson),
  // Upper dark-stone round watch-turret guarding the stair up the volcano
  roundTower(x - 36, y + 4, 7.8, 22, "#736468", { cap: "#473c42", lights: 1 }),
  palm(x - 66, y + 90, 22), palm(x - 54, y + 96, 26));
// Stones across the Greenflood: the Caan's black banners on the north bank, and those who come (II ch. 40).
const ford = (x, y, tint) => on(y + 6, flat(P.joined(times(5, (i) => K.ring(x - 15 + i * 7.6, y + (i % 2) * 3, 4, 2.4, 6))), "#e6d9bd"), flag(x - 26, y + 5, 25, INK, 1.2), flag(x - 36, y - 3, 21, INK, 1.1), flag(x + 25, y + 6, 25, tint, 1.2));
// The wood where nobody could swing a sword (II ch. 38, pp. 888-889).
function forestFight(x, y) {
  const row = (dx, dy, n) => [[x + dx, y + dy], ...times(n, (i) => { const X = x + dx + i * 14, h = 27 + ((i * 7) % 4) * 3; return [[X + 1, y + dy - h * 0.62], [X + 6, y + dy - h], [X + 12, y + dy - h * 0.8]]; }).flat(), [x + dx + n * 14 + 2, y + dy]], lit = (dx, dy, n) => times(n, (i) => { const X = x + dx + i * 14, h = 27 + ((i * 7) % 4) * 3; return [[X + 1, y + dy - h * 0.62], [X + 6, y + dy - h], [X + 8, y + dy - h * 0.6], [X + 3, y + dy - h * 0.4]]; });
  const sword = (s) => group(l([[x - s * 13, y + 3], [x + s * 13, y - 25]], 3.4, STEEL.light, [1, 0.5]), l([[x - s * 14, y - 4], [x - s * 6, y + 4]], 2.8, GOLD.leaf, [1, 1]));
  return on(y, flat(P.joined([row(-34, -14, 5), row(-48, -4, 7)]), "#2c6444"), many([...lit(-34, -14, 5), ...lit(-48, -4, 7)], "#5f8a4e"), flat(row(-41, 7, 6).map(([a, b]) => [a, Math.max(b, y - 14 + Math.abs(a - x) * -0.2)]), "#1f4b38"), sword(1), sword(-1));
}

module.exports = { on, flag, tower, wall, house, mound, palm, utgard, farm, hill, cairn, grotto, ruinedVillage, berthold, village, cave, cottage, pool, camp, burned, bluestone, forcetti, sheerwall, nukara, redhall, goldenlawn, kingsdoom, sevengates, mountainWalls, ford, forestFight };
