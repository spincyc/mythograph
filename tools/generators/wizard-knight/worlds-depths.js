// Aelfrice, Muspel and Niflheim, for the well of the seven worlds.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { INK, LAPIS, GOLD, GREEN, MADDER, OPAL, COPPER, ICE, VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { RINGS, CX, arc, back, rim, between, cutX, heightOn, lobes, air, mix, flat, bound } = require("./worlds-well");
const { tree, fir, peak, wood, ship } = require("./worlds-heights");
const { group, times, shade, dice } = K;
const { strokes, lerp } = P;

// What a world sees when it looks up: the ground of the one above, hanging head down.
const hung = (part, x, y, scale = 1) => K.place(part, x, y, { scale, turn: 180 });
const lip = (id, tint, deep = 9) => { const h = arc(id, RINGS[id].hole, 0, 41); return flat(between(h.map(([x, y]) => [x, y - 0.6]), S.broken(arc(id, RINGS[id].hole, deep, 21), { rough: 3, seed: 6, depth: 2 })), tint); };

// ---- Aelfrice ----
// No sun, no moon and no stars; the air itself is bright, as if one stood in a great gem (II p. 851). So it has the facets of one.
function aelfAir() {
  const rnd = dice(19), n = 8, rows = 3, high = arc("myth", RINGS.myth.hole, 0, n + 1), low = arc("aelf", RINGS.aelf.out, 2, n + 1), at = times(rows + 1, (r) => times(n + 1, (c) => { const [x, y] = lerp(high[c], low[c], r / rows), edge = c === 0 ? -16 : c === n ? 16 : 0; return [x + (edge || (r && r < rows ? rnd(-30, 30) : 0)), y + (r && r < rows ? rnd(-20, 20) : 0)]; }));
  const tones = [["#b3bde6", "#c3cbee", "#a6b1e0"], ["#bfc8ec", "#d3d9f4", "#aebae4"], ["#dbe0f6", "#eceffa", "#cbd3f0"]];
  return group(flat(between(arc("myth", RINGS.myth.hole), arc("aelf", RINGS.aelf.out, 2)), "#c3cbee"), times(rows, (r) => times(n, (c) => { const [a, b, d, e] = [at[r][c], at[r][c + 1], at[r + 1][c + 1], at[r + 1][c]], pick = () => tones[r][Math.floor(rnd(0, 2.99))]; return (r + c) % 2 ? [flat([a, b, d], pick()), flat([a, d, e], pick())] : [flat([a, b, e], pick()), flat([b, d, e], pick())]; })));
}
// A league overhead lies Mythgarthr: Jotunland in snow, Celidon in its first green (II p. 851).
function fieldsAbove() {
  const h = (x) => rim("myth", x), strip = (x0, x1, deep, tint, seed) => { const line = cutX(arc("myth", RINGS.myth.hole, 7, 41), x0, x1); return F([...line, ...lobes(line.map(([x, y], i) => [x, y + deep * (0.6 + 0.4 * Math.sin((Math.PI * i) / (line.length - 1)))]).reverse(), 38, 6, seed)], tint); };
  return group(strip(252, 660, 22, "#8fb9cf", 3), strip(640, 810, 17, "#eef3f6", 5), strip(800, 1148, 22, "#cbd394", 7),
    [[300, 0.5], [462, 0.62], [402, 0.45]].map(([x, s]) => hung(ship(0, 0, s), x, h(x) + 26)), [[676, 34, 20], [716, 46, 30], [760, 38, 24], [792, 30, 17]].map(([x, w, t]) => hung(peak(0, 0, w, t, "#a9bbd6", true), x, h(x) + 21)),
    [[838, 21], [852, 26], [868, 19], [944, 24], [959, 20], [1052, 22], [1066, 18], [1108, 20]].map(([x, t], i) => hung(i % 3 ? tree(0, 0, t, i % 2 ? "#86b06a" : "#9cc06f", i + 1) : fir(0, 0, t, "#6d9c86"), x, h(x) + 26)), [[896, "#d9836c"], [910, "#c9b07c"], [1000, "#d9836c"], [1016, "#9a8fc0"]].map(([x, t]) => hung(group(bound([[-6, 0], [-6, -6], [6, -6], [6, 0]], "#f6ecd2"), bound([[-8, -5.4], [0, -13], [8, -5.4]], t)), x, h(x) + 26)), lip("myth", "#7a6650", 9));
}
function aelfGround() {
  const out = arc("aelf", RINGS.aelf.out, 0, 41), hole = arc("aelf", RINGS.aelf.hole, 0, 41), SHORE = 842, cliff = (x0, x1, h, seed) => { const base = (x) => back("aelf", x) + 8, top = S.broken([[x0, base(x0)], [x0 + 5, base(x0) - h * 0.86], [(x0 + x1) / 2, base((x0 + x1) / 2) - h], [x1 - 6, base(x1) - h * 0.8], [x1, base(x1)]], { rough: 6, seed, depth: 2 }); return group(bound([...top, [x1, base(x1)], [x0, base(x0)]], "#f7f4ee"), flat([[x1 - 6, base(x1) - h * 0.8], [x1, base(x1)], [x1 - (x1 - x0) * 0.34, base(x1) + 1], [x1 - (x1 - x0) * 0.24, base(x1) - h * 0.76]], "#c5c8dc"), strokes(times(4, (i) => { const x = x0 + ((x1 - x0) * (i + 0.8)) / 5; return [[x, base(x) - h * 0.7], [x - 3, base(x) - h * 0.12]]; }), 1.2, "#aeb4cf")); };
  return group(flat(between(cutX(out, 232, SHORE + 14), cutX(hole, 400, SHORE)), LAPIS.blue), flat([[232, 650], ...cutX(arc("aelf", 420, 0, 31), 282, SHORE), ...cutX(hole, 400, SHORE - 10).reverse()], "#3f6fc4"),
    strokes(times(26, (i) => { const x = 262 + ((i * 97) % 560), y = back("aelf", x) + 6 + ((i * 29) % 30); return [[x, y], [x + 10 + (i % 4) * 5, y - 0.6]]; }).filter(([a]) => a[1] < (a[0] > 402 ? rim("aelf", a[0]) - 4 : 647)), 1.5, "#b5d2f2"),
    wood(866, 1010, (x) => back("aelf", x) + 4, 44, "#22593f", 11), wood(990, 1112, (x) => back("aelf", x) + 7, 37, "#2f6b47", 17), cliff(836, 884, 34, 4), cliff(1086, 1140, 30, 9),
    flat(between(cutX(out, SHORE - 2, 1168), cutX(hole, SHORE - 16, 1000)), "#7fa56b"), flat([[SHORE - 2, back("aelf", SHORE)], [SHORE + 22, back("aelf", SHORE + 22)], [SHORE + 14, rim("aelf", SHORE + 14)], [SHORE - 18, rim("aelf", SHORE - 18)]], "#ece2c6"), flat([[1062, 604], [1112, 606], [1168, 650], [1000, 650], [1012, 628], [1040, 616]], "#a59a94"),
    strokes(times(9, (i) => { const x = 1022 + i * 15, y = 640 - ((i * 7) % 16) + (i > 6 ? 6 : 0); return [[x, y], [x + 9, y - 1.4]]; }), 1.8, "#74696b"));
}
// The garden that Able finds again when he comes to stay (II ch. 40): flowers and a bower.
const garden = (x, y) => group(times(17, (i) => { const u = x - 38 + i * 4.8, v = y + ((i * 5) % 11) - 4; return [l([[u, v], [u, v - 5]], 0.9, GREEN.deep, [1, 1]), dot(u, v - 5.6, 1.9, [GOLD.light, MADDER.rose, "#ffffff", "#b79ae0"][i % 4])]; }));

// The Tower of Glas and the isle under it, of fire opal. It is like a needle that is a little thicker at the foot (I pp. 146-148), torn open in places. Its stair hangs like a slack string and meets the wall a quarter of the way up.
function tower(x, top, foot) {
  const h = foot - top, w = (t) => 11.5 + 11 * t ** 1.3, at = (t, u) => [x + u * w(t), top + h * t], rnd = dice(12), n = 17, tones = [OPAL.crimson, OPAL.orange, OPAL.gold, OPAL.crimson, OPAL.ember, OPAL.orange, "#f29a4a", OPAL.crimson, OPAL.gold];
  const cuts = times(n + 1, (i) => [i / n + (i && i < n ? rnd(-0.016, 0.016) : 0), i && i < n ? rnd(-0.035, 0.035) : 0]);
  const flashes = times(n, (i) => { const [a, s] = cuts[i], [b, r] = cuts[i + 1], m = rnd(-0.35, 0.45), k = Math.floor(rnd(0, 8.99)); return [flat([at(Math.max(0, a - s), -1), at(a, m), at(b, m * 0.4), at(Math.min(1, b - r), -1)], tones[k]), flat([at(a, m), at(Math.max(0, a + s), 1), at(Math.min(1, b + r), 1), at(b, m * 0.4)], shade(tones[(k + 3) % 9], 0.82))]; });
  const windows = [[0.13, -0.3], [0.2, 0.36], [0.29, -0.1], [0.39, 0.4], [0.46, -0.42], [0.55, 0.12], [0.64, -0.3], [0.72, 0.34]].map(([t, u]) => { const [a, b] = at(t, u); return bound([[a - 2.4, b + 5], [a - 2.4, b - 2], [a, b - 5.4], [a + 2.4, b - 2], [a + 2.4, b + 5]], OPAL.black); });
  const balconies = [[0.24, -1], [0.5, 1], [0.6, -1]].map(([t, s]) => { const [a, b] = at(t, s * 0.8); return group(bound([[a - s, b], [a + s * 9, b], [a + s * 7, b + 3.6], [a, b + 7]], OPAL.orange), strokes(times(3, (i) => [[a + s * (2.4 + i * 3), b], [a + s * (2.4 + i * 3), b - 4.4]]), 1, OPAL.black), l([[a, b - 4.4], [a + s * 9, b - 4.4]], 1.1, OPAL.black, [1, 1])); });
  const tear = (t, s, k) => { const p = (dt, u) => at(t + dt, s * u); return flat([p(-0.03, 1.04), p(-0.014, 0.4), p(0, 0.62), p(0.016, 0.24), p(0.036, 1.04)], k); };
  // Steps rise from the rocks on the left, steeper and steeper.
  const string = K.smooth([[x - 74, foot - 2], [x - 56, foot - 10], [x - 40, foot - 27], at(0.75, -0.9)], 7), stair = bound([...string.flatMap(([a, b], i) => (i ? [[a, string[i - 1][1]], [a, b]] : [[a, b]])), ...string.slice().reverse().map(([a, b]) => [a + 1.6, b + 5.6])], OPAL.gold);
  return group(F([[x - 86, foot + 5], [x - 70, foot - 6], [x - 48, foot - 3], [x - 30, foot - 9], [x + 24, foot - 8], [x + 44, foot - 3], [x + 58, foot + 5], [x + 20, foot + 11], [x - 40, foot + 11]], OPAL.crimson), bound([at(0, -1), at(0, 1), at(0.5, 1), at(1, 1), at(1, -1), at(0.5, -1)], OPAL.crimson), flashes, l([at(0.01, -0.62), at(0.5, -0.66), at(0.97, -0.66)], 2.2, OPAL.white, [0.7, 0.5]), tear(0.34, 1, OPAL.black), tear(0.68, -1, OPAL.black), windows, balconies, K.shape([at(0, -1), at(0, 1), at(0.5, 1), at(1, 1), at(1, -1), at(0.5, -1)], "scaffold"), stair,
    F([[x - 86, foot + 6], [x - 78, foot], [x - 60, foot + 1], [x - 44, foot + 5], [x - 20, foot + 2], [x + 4, foot + 6], [x + 26, foot + 1], [x + 44, foot + 5], [x + 60, foot + 7], [x + 20, foot + 13], [x - 44, foot + 13]], OPAL.orange), flat([[x - 78, foot + 1], [x - 60, foot + 1], [x - 52, foot + 8], [x - 70, foot + 7]], OPAL.gold), flat([[x + 4, foot + 6], [x + 26, foot + 2], [x + 30, foot + 10], [x + 10, foot + 12]], OPAL.crimson));
}
// Its top is an island in the sea of Mythgarthr: fruit trees, a brook, a white statue and a pool that has no bottom (I pp. 158-175).
function isle(x, y) {
  const palm = (dx, dy, h, lean) => { const t = [x + dx + lean, y + dy - h]; return group(l([[x + dx, y + dy], [x + dx + lean * 0.3, y + dy - h * 0.6], t], 2, VELLUM.brown, [1, 0.6]), [[-9, 1], [-7, -5], [0, -8], [7, -5], [9, 1]].map(([a, b]) => F(P.leaf(t, [t[0] + a, t[1] + b], 3.6, a > 0 ? 1.4 : -1.4), a % 2 ? GREEN.moss : GREEN.leaf))); }, round = (dx, dy, h, fruit) => group(tree(x + dx, y + dy, h, GREEN.moss, 7), times(4, (i) => dot(x + dx - h * 0.16 + i * h * 0.11, y + dy - h * (0.6 + (i % 2) * 0.16), 1.4, fruit)));
  return group(F([[x - 58, y + 2], [x - 40, y - 8], [x, y - 12], [x + 42, y - 8], [x + 60, y + 2], [x + 34, y + 11], [x + 13, y + 20], [x - 12, y + 20], [x - 34, y + 11]], "#6a4f3d"), F([[x - 60, y + 2], [x - 38, y - 8], [x, y - 12], [x + 40, y - 8], [x + 62, y + 2], [x + 30, y + 8], [x - 30, y + 8]], "#f0dfae"), F([[x - 47, y - 1], [x - 26, y - 10], [x, y - 13], [x + 32, y - 9], [x + 48, y - 1], [x + 22, y + 4], [x - 26, y + 4]], GREEN.leaf),
    palm(-36, 0, 27, -5), round(-20, -6, 24, OPAL.orange), round(27, -5, 26, GOLD.leaf), palm(43, 0, 24, 5), l([[x - 26, y - 5], [x - 12, y - 1], [x - 2, y - 1.6]], 2, "#bfe0ef", [0.5, 1]), F(P.ellipse(x + 5, y - 1, 11, 3.4, 10), LAPIS.deep),
    group(l([[x + 5, y - 6], [x + 5, y - 15]], 3.4, "#ffffff", [1, 0.8]), dot(x + 5, y - 17.4, 2, "#ffffff"), l([[x + 5, y - 13], [x + 11, y - 12]], 1.4, "#ffffff", [1, 1]), l([[x + 1, y - 5], [x + 9, y - 5]], 2, "#dfe3ea", [1, 1])), [[-3, 3], [14, 2], [17, -3]].map(([dx, dy]) => l([[x + dx, y + dy], [x + dx + 1, y + dy - 6], [x + dx + 5, y + dy - 7]], 1.5, GREEN.deep)));
}

// The deep of that sea, cut open: blue, then purple, then black, with fishes that carry lights (I pp. 176-178).
function abyss() {
  const wall = [[232, 650], [214, 676], [200, 706], [212, 742], [238, 774], [284, 800], [334, 811], [378, 806], [392, 780], [396, 700], [400, 650]], line = S.broken(wall, { rough: 5, seed: 13, depth: 2 }), level = (y, tint) => { const own = line.filter((p) => p[1] > y), a = own[0], b = own.at(-1); return flat([[a[0] - 1, y], ...own, [b[0], y], ...times(5, (i) => [b[0] + ((a[0] - b[0]) * (i + 1)) / 6, y + (i % 2 ? 3 : -3)])], tint); };
  const fish = (x, y, s, t, flip) => K.place(group(f([[-8, 0], [-3, -3.4], [5, -2.6], [8, 0], [5, 2.6], [-3, 3.4]], t), f([[-7, 0], [-13, -4], [-11, 0], [-13, 4]], t), dot(5, -0.8, 0.8)), x, y, { scale: s, flip });
  return group(bound(line, LAPIS.blue), level(662, "#161f50"), level(708, "#1d1647"), level(740, "#140f33"), level(774, "#0a0920"),
    fish(252, 716, 0.7, OPAL.orange), fish(378, 742, 0.8, OPAL.gold, true), fish(296, 660, 0.7, "#cfe0f0"), fish(312, 666, 0.55, "#cfe0f0"), strokes([[[238, 655], [262, 654]], [[330, 656], [358, 655]]], 1.2, "#8fb6de"));
}

// ---- Muspel ----
// A sky red with dust and lit from below, and high in it Aelfrice, with trees, snow and a cool blue sea (I p. 195).
// The dust rolls up from the fires in clouds.
function muspelAir() {
  const high = arc("aelf", RINGS.aelf.hole, 0, 11), low = arc("muspel", RINGS.muspel.out, 4, 11), foot = [[1024, 824], ...low.slice().reverse(), [376, 824]], line = (t) => high.map((p, i) => lerp(p, low[i], t)).map(([x, y], i) => [i === 0 ? 376 : i === 10 ? 1024 : x, y]);
  return group(flat([[386, 657], [400, 650], ...high.slice(1, -1), [1000, 650], [1014, 657], ...foot], "#3e0f1c"), [[0.58, "#6b1a20", 86, 17, 3], [0.69, "#932a20", 70, 15, 8], [0.8, "#c04a20", 58, 13, 5], [0.91, "#e8782a", 48, 11, 11]].map(([t, tint, w, h, seed]) => flat([...lobes(line(t), w, h, seed), ...foot], tint)));
}
function forestAbove() {
  const h = (x) => rim("aelf", x), strip = (x0, x1, deep, tint, seed) => { const line = cutX(arc("aelf", RINGS.aelf.hole, 6, 31), x0, x1); return F([...line, ...lobes(line.map(([x, y], i) => [x, y + deep * (0.6 + 0.4 * Math.sin((Math.PI * i) / (line.length - 1)))]).reverse(), 30, 5, seed)], tint); };
  return group(strip(404, 850, 14, "#3a5fae", 3), strip(836, 996, 14, "#6f9462", 9), [[862, 19], [876, 23], [890, 18], [932, 21], [946, 17]].map(([x, t], i) => hung(i % 2 ? tree(0, 0, t, "#5f8f5b", i + 2) : fir(0, 0, t, "#3f6f5a"), x, h(x) + 17)), [[908, 26, 16], [966, 24, 14]].map(([x, w, t]) => hung(peak(0, 0, w, t, "#a9a9c6", true), x, h(x) + 16)), lip("aelf", "#4b3f55", 8));
}
function muspelGround() {
  const out = arc("muspel", RINGS.muspel.out, 0, 41), hole = arc("muspel", RINGS.muspel.hole, 0, 31), rnd = dice(5), top = S.broken(out, { rough: 4, seed: 15, depth: 2 });
  const fires = times(15, (i) => { const x = 412 + i * 41 + rnd(-8, 8), y = back("muspel", x) + 6, k = rnd(17, 36); return [F(P.flame(x, y, k * 0.62, k, rnd(-5, 5)), i % 2 ? OPAL.crimson : OPAL.orange), f(P.flame(x + 1, y, k * 0.3, k * 0.58, rnd(-2, 2)), OPAL.gold)]; });
  const crack = (pts, w = 3.4) => [l(pts, w + 1.8, OPAL.crimson, [0.4, 0.4]), l(pts, w * 0.55, OPAL.gold, [0.4, 0.4])];
  return group(fires, bound([...top, ...hole.slice().reverse()], "#331519"), flat([...cutX(arc("muspel", 290, 0, 31), 412, 988), ...cutX(arc("muspel", 215, 0, 31), 486, 914).reverse()], "#4a1c1d"),
    crack([[430, 806], [452, 797], [470, 800], [500, 786], [528, 790]]), crack([[540, 768], [566, 772], [590, 760], [620, 764]]), crack([[700, 748], [730, 758], [756, 752], [790, 764]]), crack([[846, 778], [868, 790], [896, 786], [930, 802]]), crack([[892, 760], [910, 768], [934, 768]], 2.4));
}
// Dragons in the dust, as far as the light shows them.
const flier = (x, y, s, flip) => K.place(flat([[-30, 6], [-18, 2], [-8, -2], [-12, -16], [-30, -26], [-10, -24], [2, -14], [6, -3], [14, -4], [18, -18], [34, -24], [28, -12], [20, 0], [24, -6], [36, -9], [41, -5], [28, -1], [16, 5], [0, 7], [-14, 7]], "#2a0d14"), x, y, { scale: s, flip });

// At the foot of the cliff a dragon has caught Pouk, and in its open mouth is Garsecg's face (I p. 195).
function wyrm(x, y) {
  const B = "#2d4a9c", D = "#1b2c66", G = "#e2b13a", neck = K.smooth([[-46, 12], [-40, -22], [-14, -36], [4, -52], [2, -74], [18, -90]], 14);
  return K.place(group(F([[-52, -6], [-92, -34], [-128, -36], [-112, -52], [-84, -78], [-56, -84], [-66, -60], [-44, -44], [-34, -14]], D), l([[-46, -10], [-78, -46], [-60, -80]], 1.6, G), l([[-60, -26], [-94, -46], [-122, -40]], 1.4, G), F(P.limb(neck, [26, 24, 21, 18, 15, 14]), B), strokes(times(7, (i) => { const { at: [a, b], dir: [u, v] } = P.along(neck, 0.1 + i * 0.13); return [[a - v * 2, b + u * 2], [a - v * -9 + u * 3, b + u * -9 + v * 3]]; }).map((q) => q), 1.4, G),
    F([[8, -84], [4, -104], [20, -118], [36, -118], [54, -126], [78, -126], [82, -118], [62, -110], [46, -102], [40, -94], [48, -80], [66, -72], [80, -74], [76, -64], [52, -62], [30, -70], [16, -76]], B), f([[8, -84], [4, -104], [14, -112], [22, -98], [30, -88], [30, -70], [16, -76]], D), F([[42, -112], [58, -111], [64, -96], [58, -78], [44, -82], [38, -96]], "#a9d3ea"), F([[44, -90], [62, -92], [62, -78], [54, -66], [46, -76]], "#f4f7f7"), l([[41, -104], [46, -113], [58, -112]], 3.4, "#f4f7f7"), dot(50, -100, 1.5), dot(58, -100, 1.5), l([[51, -89], [57, -89]], 1.2, INK),
    [[58, -112, 60, -104], [68, -116, 69, -108], [76, -120, 76, -113], [70, -72, 69, -80], [76, -74, 76, -81]].map(([a, b, c, d]) => flat([[a - 2.4, b], [a + 2.4, b - 1], [c, d]], "#fff6da")), F([[16, -114], [2, -130], [-10, -132], [6, -112]], G), dot(32, -108, 2.6, G), dot(32.6, -108, 1.1)), x, y, {});
}

// ---- Niflheim ----
// White light without pity, sheets of ice that hang like curtains out of a black sky, and ground slick with frost (II pp. 852-853).
// The most low god on his throne of ice: a gross creature, with toad and dragon in it, and the
// two men who stand before it as well (II p. 853). The mouth is the toad's, the wings and the tail
// are the dragon's, and the two men look out of its belly. More of him nobody tells.
function lowGod(x, y) {
  const B = "#2f4759", D = "#1a2b3a", L = "#4c6a7e", M = "#a9c7d5", at = (pts) => pts.map(([a, b]) => [x + a, y + b]), wing = (s) => group(F(at([[s * 40, -48], [s * 58, -88], [s * 50, -122], [s * 68, -106], [s * 90, -112], [s * 82, -84], [s * 96, -62], [s * 76, -54], [s * 68, -30]]), D), l(at([[s * 46, -46], [s * 64, -88], [s * 50, -120]]), 1.8, L), l(at([[s * 48, -44], [s * 70, -76], [s * 89, -110]]), 1.4, L), l(at([[s * 50, -40], [s * 74, -58], [s * 95, -62]]), 1.4, L));
  // One man is fat and bald. The other is tall, and his hair is thin. The ice of him has them up to the throat.
  const man = (dx, fat) => { const c = (u, v) => [x + dx + u, y - 34 + v], w = fat ? 10.8 : 8.4, h = fat ? 10.6 : 12.4; return group(f([c(-w - 6, 27), c(-w - 3, 14), c(-w * 0.5, h - 1), c(w * 0.5, h - 1), c(w + 3, 14), c(w + 6, 27), c(0, 30)], "#7fa3b6"), F(P.ellipse(...c(0, 0), w, h, 12), M), !fat && f([c(-w, -1), c(-w * 0.8, -h * 0.8), c(0, -h - 1), c(w * 0.8, -h * 0.8), c(w, -1), c(w * 0.62, -h * 0.55), c(0, -h * 0.76), c(-w * 0.62, -h * 0.55)], "#5e8196"), strokes([[c(-w * 0.64, -0.6), c(-w * 0.16, -1.8)], [c(w * 0.16, -1.8), c(w * 0.64, -0.6)], [c(0.4, -0.4), c(-0.8, 3.4)], ...(fat ? [[c(-5, 9.4), c(5, 9.4)]] : [])], 1.4, D), f(P.ellipse(...c(0, 6.4), 2.2, 2.8, 8), D)); };
  const spikes = times(9, (i) => { const u = -40 + i * 10, v = -82 - 15 * Math.cos((u / 44) * 1.4); return f(at([[u - 5, v + 5], [u + (i - 4) * 1.6, v - 12 + (i % 2) * 5], [u + 5, v + 5]]), D); });
  return group(wing(-1), wing(1), l(at([[48, -8], [68, 3], [88, 0], [97, -14], [90, -28]]), 13, B, [1, 0.12]), F(at([[90, -24], [80, -36], [92, -40], [100, -32]]), D), spikes,
    // Humped shoulders with the head sunk between them, as a toad has it.
    F(at([[-60, 3], [-72, -14], [-70, -38], [-60, -62], [-48, -80], [-26, -92], [0, -96], [26, -92], [48, -80], [60, -62], [70, -38], [72, -14], [60, 3], [0, 7]]), B), f(at([[-60, 3], [-72, -14], [-70, -38], [-60, -62], [-48, -80], [-54, -46], [-50, -14]]), D), f(at([[-40, 1], [-47, -18], [-40, -42], [0, -50], [40, -42], [47, -18], [40, 1], [0, 5]]), "#3f5c70"), man(-19, true), man(19, false),
    F(at([[-42, 6], [-70, 6], [-84, -6], [-80, -24], [-64, -26], [-50, -12]]), B), F(at([[42, 6], [70, 6], [84, -6], [80, -24], [64, -26], [50, -12]]), B), strokes([-1, 1].flatMap((s) => [[[s * 66, 4], [s * 80, 9]], [[s * 58, 5], [s * 65, 12]], [[s * 50, 5], [s * 50, 12]]].map(at)), 3.4, D),
    // The mouth goes from side to side and turns down, and the lids are heavy.
    l(at([[-55, -52], [-46, -61], [-24, -65], [0, -66], [24, -65], [46, -61], [55, -52]]), 3.4, "#0b141d", [0.5, 0.5]), f(P.joined([-40, -28, 28, 40].map((u) => at([[u - 2.4, -64.6 + Math.abs(u) * 0.06], [u + 2.4, -64.6 + Math.abs(u) * 0.06], [u, -56]]))), "#dcebf0"), l(at([[-40, -54], [-16, -57.6], [16, -57.6], [40, -54]]), 1.4, D),
    [-25, 25].map((u) => { const s = Math.sign(u); return group(F(at([[u - 11, -76], [u - 6, -85], [u + 6, -85], [u + 11, -76], [u, -72]]), D), f(at([[u - 8, -76.6], [u, -79.6], [u + 8, -76.6], [u, -74]]), "#e6f4f8"), l(at([[u - 4, -76.8], [u + 4, -76.8]]), 2.2, "#0b141d", [0.4, 0.4]), l(at([[u - s * 13, -76], [u, -82], [u + s * 12, -83]]), 4, B, [0.8, 0.4])); }), strokes([[[-3, -74], [-4, -71]], [[3, -74], [4, -71]]].map(at), 2, "#0b141d"),
    [[-60, -34, 3.4], [58, -40, 3], [-52, -66, 2.4], [51, -68, 2.8], [-63, -18, 2.6], [62, -22, 2.2], [-12, -88, 2.2], [9, -86, 1.8]].map(([a, b, r]) => dot(x + a, y + b, r, L)));
}
function niflheim() {
  const dark = air("muspel", "nifl", ["#0a0f1f", "#0e162b", "#14203c", "#3f6787", "#a5c6d6"]), floor = arc("nifl", RINGS.nifl.out, 0, 21), hole = arc("muspel", RINGS.muspel.hole, 3, 21);
  const throne = group(bound([[550, 914], [564, 868], [556, 838], [570, 846], [574, 812], [584, 826], [594, 792], [606, 808], [622, 786], [640, 800], [656, 784], [672, 804], [688, 790], [700, 822], [710, 806], [716, 840], [728, 832], [722, 868], [738, 914]], "#cfe5ec"), flat([[594, 792], [606, 808], [622, 786], [614, 830], [600, 870], [596, 914], [550, 914], [564, 868], [556, 838], [570, 846], [574, 812], [584, 826]], "#eef7f9"), flat([[700, 822], [710, 806], [716, 840], [728, 832], [722, 868], [738, 914], [704, 914], [706, 866]], "#8fb9cc"), strokes([[[606, 810], [600, 850]], [[656, 786], [660, 806]], [[714, 842], [712, 886]]], 1.4, "#7fadc4"));
  return group(dark, S.icicles(hole, { n: 11, long: [14, 40], tint: "#a9cbdc", seed: 9, keep: [[738, 826]] }), S.icicles(hole, { n: 9, long: [8, 15], tint: "#a9cbdc", seed: 4, keep: [[558, 738]] }),
    bound([...floor.slice(0, 21), [846, 938], [554, 938]], "#eef7f9"), throne, flat([[556, 938], [562, 914], [600, 906], [690, 906], [728, 914], [736, 938]], "#ffffff"), bound([[552, 916], [566, 893], [722, 893], [736, 916]], "#a9cbd9"), flat([[566, 893], [600, 893], [590, 916], [552, 916]], "#d9ebf1"), flat([[676, 893], [722, 893], [736, 916], [694, 916]], "#86b0c4"), K.place(lowGod(0, 0), 643, 896, { scale: 0.97 }),
    // The crack that opens between him and them.
    bound([[744, 938], [752, 927], [745, 918], [754, 908], [757, 897], [763, 908], [757, 919], [766, 928], [763, 938]], ICE.black));
}

module.exports = { aelfAir, fieldsAbove, aelfGround, garden, tower, isle, abyss, muspelAir, forestAbove, muspelGround, flier, wyrm, niflheim };
