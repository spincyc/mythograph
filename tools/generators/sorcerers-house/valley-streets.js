// The town by day, seen from a little above. The main street comes up from the river and bends
// away to the road that the Black House stands on. Houses stand shoulder to shoulder on both
// sides of it, each before the next, and over them all rises the dome of the courthouse.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, mix } = require("./common");
const { bars } = require("./house-walls");
const { flat, box, band, INK } = require("./valley-ground");
const { GLASS, SIDE } = require("./valley-house");
const { group, place, times, dice } = K;
const { facet } = P;

const { slate: SLATE, ash: ASH, dust: DUST, stone: STONE } = NIGHT, { white: WHITE, clap: CLAP } = ICE;
const SAND = "#cdb996", BRICK = "#b39a86", BLUE = "#a3a9ac", TREE = ["#9b9d80", "#868a70"], GOLD = "#d9a531";

// ---- a house on its own ground: x, y is the near left corner, w its front, h its wall, d its depth ----
const panes = (x, y, cols, rows, [dx, dy], [w, h]) => P.joined(times(cols * rows, (i) => K.box(x + (i % cols) * dx, y + Math.floor(i / cols) * dy, w, h)));
const back = (d) => [d * 0.55, -d * 0.6];
/** roof: "flat", "long" with its ridge along the street, or "gable" with its end to it. */
function house(x, y, w, h, d, { wall = WHITE, top = ASH, roof = "long", rise = 9, shop, win = true } = {}) {
  const [a, b] = back(d), dark = mix(wall, SLATE, 0.3), side = [[x + w, y], [x + w + a, y + b], [x + w + a, y + b - h], [x + w, y - h]], mid = [x + w + a / 2, y - h + b / 2 - rise];
  const cap = roof === "flat" ? [flat([[x - 1, y - h], [x + w, y - h], [x + w + a, y - h + b], [x + a - 1, y - h + b]], top), flat([[x - 1, y - h - 2], [x + w + 1, y - h - 2], [x + w + 1, y - h + 1.6], [x - 1, y - h + 1.6]], SLATE)]
    : roof === "gable" ? [flat([[x + w / 2, y - h - rise], [x + w / 2 + a, y - h - rise + b], [x + w + a + 2, y - h + b + 1], [x + w + 2, y - h + 1]], top), flat([[x - 2, y - h + 1], [x + w / 2, y - h - rise], [x + w / 2 + 2, y - h - rise + 1], [x, y - h + 2.4]], top)]
      : [flat([[x - 2, y - h + 1.4], [x + w + 1.6, y - h + 1.4], [mid[0] + 1, mid[1]], [x + a / 2 - 1, mid[1]]], top)];
  const n = Math.max(1, Math.floor(w / 9)), rows = Math.max(1, Math.floor((h - (shop ? 8 : 3)) / 11)), step = w / n;
  return group(flat(roof === "long" ? [side[0], side[1], side[2], mid, side[3]] : side, dark), flat(roof === "gable" ? [[x, y], [x + w, y], [x + w, y - h], [x + w / 2, y - h - rise], [x, y - h]] : K.box(x, y - h, w, h), wall), cap,
    win && flat(panes(x + step / 2 - 1.9, y - h + 4, n, rows, [step, 11], [3.8, 5.4]), GLASS), shop && flat([[x - 1, y - 9.6], [x + w + 1, y - 9.6], [x + w + 1, y - 6.4], [x - 1, y - 6.4]], shop), shop && box(x + 2, y - 6.4, w - 4, 6.4, GLASS));
}
const small = (w = 30, h = 14, rise = 11, { tint = WHITE, roof = ASH } = {}) => group(house(-w / 2, 0, w, h, 16, { wall: tint, top: roof, rise, win: false }), box(-3, -10, 6, 10, SLATE), flat(P.joined([K.box(-w / 2 + 4, -10, 5, 5), K.box(w / 2 - 9, -10, 5, 5)]), GLASS));
const tree = (rnd, x, y, r, tint) => group(flat([[x - 1.4, y], [x - 0.8, y - r], [x + 0.8, y - r], [x + 1.4, y]], ASH), facet(times(8, (i) => { const a = (i / 8) * Math.PI * 2, q = r * rnd(0.86, 1.12); return [x + Math.cos(a) * q, y - r * 1.5 + Math.sin(a) * q]; }), tint));

// ---- the streets ----
const STREETS = {
  broad: [[66, 450], [72, 506], [100, 566], [156, 616], [236, 656], [318, 700], [392, 724]],
  walnut: [[226, 652], [262, 590], [312, 544], [374, 516]],
  wilson: [[236, 656], [216, 722], [212, 792], [232, 858], [300, 890], [410, 886]],
  railway: [[212, 792], [306, 776], [396, 768]],
};
const LINES = Object.fromEntries(Object.entries(STREETS).map(([k, v]) => [k, K.smooth(v, 10)]));
const WIDE = { broad: 17, walnut: 10, wilson: 12, railway: 10 };
const streets = () => group(flat(P.joined(["walnut", "railway", "wilson", "broad"].map((k) => band(LINES[k], WIDE[k] + 3))), mix(STONE, ICE.crease, 0.3)), flat(P.joined(["walnut", "railway", "wilson", "broad"].map((k) => band(LINES[k], WIDE[k]))), "#f1e9d8"));

// ---- the houses that somebody of the letters goes into; each stands with its near left corner at 0, 0 ----
const dome = (x, y, r) => group(box(x - r * 0.86, y - r * 0.8, r * 1.72, r * 0.9, CLAP), flat(panes(x - r * 0.68, y - r * 0.66, 4, 1, [r * 0.39, 0], [r * 0.18, r * 0.6]), SLATE), facet([[x - r, y - r * 0.8], [x - r * 0.9, y - r * 1.6], [x, y - r * 2.1], [x + r * 0.9, y - r * 1.6], [x + r, y - r * 0.8]], ASH), facet([[x + r * 0.2, y - r * 0.84], [x + r * 0.4, y - r * 1.5], [x, y - r * 2.1], [x + r * 0.9, y - r * 1.6], [x + r, y - r * 0.8]], SLATE), box(x - 2.4, y - r * 2.5, 4.8, r * 0.5, WHITE), box(x - 0.8, y - r * 2.5 - 9, 1.6, 10, INK));
const temple = (w, h, n) => group(flat([[-5, -h], [w / 2, -h - 12], [w + 5, -h]], WHITE), box(-3, -h, w + 6, 3.6, CLAP), flat(panes(3, -h + 4, n, 1, [(w - 8) / (n - 1), 0], [3.6, h - 6]), SLATE), box(-5, -3, w + 10, 4, STONE));
const NAMED = {
  courthouse: () => group(house(-16, 0, 78, 30, 26, { roof: "flat", top: STONE }), dome(30, -38, 16), place(temple(34, 30, 5), 6, 1)),
  library: () => group(house(0, 0, 50, 22, 18, { roof: "long", top: SLATE, rise: 8 }), place(temple(22, 20, 4), 14, 1)),
  hilton: () => group(house(0, 0, 34, 50, 20, { roof: "flat", top: DUST, win: false }), flat(panes(3, -46, 4, 4, [8, 9.4], [4.4, 5]), GLASS), box(-3, -8, 40, 8, STONE), box(12, -7, 10, 7, SLATE), bars([[[13, -62], [13, -52]], [[21, -62], [21, -52]], [[13, -57], [21, -57]]], 2.2, INK)),
  police: () => group(house(0, 0, 36, 24, 18, { roof: "flat", top: DUST, wall: BRICK }), box(14, -10, 8, 10, SLATE), flat(P.joined([P.circle(11, -9, 2.2, 7), P.circle(25, -9, 2.2, 7)]), WHITE)),
  // A pawnbroker's three balls, and a jeweler's ring a little farther along.
  pawnshop: () => group(house(24, -1, 22, 24, 15, { wall: BLUE, roof: "gable", shop: WHITE }), house(0, 0, 24, 30, 15, { wall: BRICK, roof: "flat", top: DUST, shop: ASH }), bars([[[0, -21], [-7, -21]]], 1.4, INK), flat(P.joined([[-8.4, -17.6], [-3.4, -17.6], [-5.9, -13.4]].map(([x, y]) => P.circle(x, y, 2.6, 7))), GOLD), flat([...K.ring(35, -14, 4, 4, 9), ...K.ring(35, -14, 2.2, 2.2, 9).reverse()], GOLD)),
  countryHill: () => group(house(0, 0, 40, 20, 16, { roof: "flat", top: DUST, shop: TREE[1] }), flat([[3, -21], [13, -32], [20, -26], [27, -35], [38, -21]], TREE[1])),
  garden: () => group(flat([[40, 0], [48, -9], [48, -26], [40, -18]], mix(SAND, SLATE, 0.3)), box(0, -18, 40, 18, SAND), flat([[-9, -20], [-4, -17], [46, -17], [55, -24], [38, -30], [6, -30]], SLATE), box(10, -36, 24, 7, STONE), flat([[2, -37], [6, -35], [38, -35], [44, -40], [30, -46], [14, -46]], SLATE), flat(panes(4, -13, 2, 1, [24, 0], [8, 8]), GLASS), box(16, -13, 8, 13, ASH), [[-5, -12], [47, -13]].map(([x, y]) => facet(K.ring(x, y, 3, 3.6, 8), GOLD))),
  flats: () => group(house(0, 0, 40, 36, 18, { wall: BLUE, roof: "flat", top: DUST }), bars([[[2, -22], [18, -22]], [[21, -11], [37, -11]]], 1.8, SLATE)),
  trelawny: () => house(0, 0, 28, 38, 18, { wall: WHITE, roof: "flat", top: ASH, shop: SLATE }),
  finns: () => group(house(0, 0, 34, 12, 20, { wall: SAND, rise: 11, win: false }), box(3, -9, 28, 9, SIDE), bars([[[4, -9], [4, 0]], [[13, -9], [13, 0]], [[22, -9], [22, 0]], [[30, -9], [30, 0]]], 1.8, WHITE), box(15.6, -8, 5, 8, SLATE)),
  hospital: () => group(house(0, 0, 52, 26, 20, { roof: "flat", top: DUST }), box(17, -36, 18, 36, WHITE), flat(P.joined([K.box(24.4, -34, 3.4, 11), K.box(20.6, -30.2, 11, 3.4)]), INK), box(21, -9, 10, 9, SLATE)),
  inn: () => group(house(0, 0, 62, 14, 18, { wall: SAND, rise: 7, win: false }), flat(panes(4, -11, 5, 1, [11.6, 0], [4.4, 11]), SLATE), flat(panes(10, -10, 5, 1, [11.6, 0], [3.4, 5]), GLASS), bars([[[-9, 1], [-9, -27]]], 2, INK), box(-18, -40, 18, 15, SLATE), bars([[[-15, -36], [-3, -36]], [[-15, -32], [-6, -32]], [[-15, -28.4], [-4, -28.4]]], 1.4, WHITE)),
};
// Where each of them stands.
const STANDS = {
  hospital: [292, 520], finns: [330, 582], hilton: [150, 592], police: [206, 622], pawnshop: [92, 542], countryHill: [258, 652], inn: [318, 698],
  courthouse: [74, 726], library: [92, 800], garden: [258, 756], trelawny: [220, 772], flats: [240, 850],
};

// ---- houses with nobody of the letters in them: along a street, on its near side or its far one ----
function row(line, half, side, [from, to], seed, { low = 14, high = 24, room = () => true } = {}) {
  const rnd = dice(seed), y = (x) => { const i = line.findIndex((p) => p[0] >= x); return i < 1 ? line[i < 0 ? line.length - 1 : 0][1] : P.lerp(line[i - 1], line[i], (x - line[i - 1][0]) / (line[i][0] - line[i - 1][0]))[1]; }, out = [];
  for (let x = from; x < to;) {
    const w = rnd(15, 25), h = rnd(low, high), d = rnd(13, 17), roof = ["long", "gable", "flat"][Math.floor(rnd(0, 3))], wall = [WHITE, SAND, BRICK, CLAP, BLUE, STONE][Math.floor(rnd(0, 6))], top = [ASH, SLATE, DUST][Math.floor(rnd(0, roof === "flat" ? 3 : 2))], rise = rnd(7, 11);
    const at = side === "far" ? Math.min(y(x), y(x + w)) - half : Math.max(y(x), y(x + w + d * 0.55)) + half + h + d * 0.6 + (roof === "flat" ? 1 : rise * 0.7);
    if (room(x, at, w)) out.push({ y: at, part: () => dim(house(x, at, w, h, d, { wall, top, roof, rise, win: false }), 0.7) });
    x += w + (rnd() < 0.16 ? 6 : 0.6);
  }
  return out;
}

// A house that no tour goes to is dim, almost the colour of the ground, and nobody looks out of it.
const BLOCK = mix(ICE.paper, ICE.crease, 0.62), dim = (part, k) => ({ ...part, structures: part.structures.map((s) => (s.tint ? { ...s, tint: mix(s.tint, BLOCK, k) } : s)) });
const DIM = ["hospital", "hilton", "police", "pawnshop", "trelawny", "flats"];
/** Everything of the town but its streets. own(keys, part) says whose a part is. */
function town(own) {
  const rnd = dice(23), clear = (x, y, w) => !Object.entries(STANDS).some(([k, [a, b]]) => { const [l, r] = { courthouse: [-20, 80], library: [-4, 62], inn: [-22, 74], hospital: [-3, 66], garden: [-8, 56], pawnshop: [-9, 54], countryHill: [-2, 50], flats: [-2, 52] }[k] || [-2, 46]; return x + w + 8 > a + l && x < a + r && Math.abs(y - b) < 21; });
  const mine = { hospital: ["cathy_ruth", "doris_griffin"], finns: ["river-town", "bax_dunn", "cathy_ruth"], hilton: ["bax_dunn", "doris_griffin", "george_dunn"], police: ["george_dunn"], pawnshop: ["bax_dunn"], countryHill: ["river-town", "bax_dunn", "doris_griffin"], inn: ["bax_dunn"], courthouse: ["river-town", "bax_dunn", "george_dunn"], library: ["river-town", "bax_dunn", "george_dunn"], garden: ["river-town", "bax_dunn", "doris_griffin"], trelawny: ["bax_dunn", "doris_griffin", "george_dunn"], flats: ["bax_dunn", "doris_griffin"] };
  const all = [
    ...Object.entries(STANDS).map(([k, [x, y]]) => ({ y, part: () => own(mine[k], place(DIM.includes(k) ? dim(NAMED[k](), 0.55) : NAMED[k](), x, y)) })),
    ...row(LINES.broad, 10, "far", [86, 330], 5, { low: 15, high: 27, room: clear }), ...row(LINES.broad, 10, "near", [70, 352], 8, { low: 13, high: 20, room: clear }),
    ...row(LINES.railway, 7, "far", [300, 360], 11, { room: clear }), ...row(LINES.railway, 7, "near", [290, 366], 17, { low: 12, high: 18, room: clear }), ...row(LINES.walnut, 6, "far", [226, 292], 6, { low: 11, high: 14, room: clear }),
    // The upper end of the main street, which runs straight down to the water.
    ...[[84, 492, 19, 20, BRICK, "gable"], [87, 512, 20, 25, WHITE, "flat"], [28, 494, 22, 16, CLAP, "long"], [30, 518, 20, 22, SAND, "gable"], [32, 544, 24, 18, BLUE, "flat"], [42, 568, 22, 24, WHITE, "gable"], [52, 592, 24, 17, BRICK, "long"]].map(([x, y, w, h, wall, roof], i) => ({ y, part: () => dim(house(x, y, w, h, 14, { wall, roof, top: [SLATE, ASH][i % 2], win: false }), 0.7) })),
    ...[[134, 498, 11], [168, 496, 10], [198, 526, 12], [236, 508, 10], [266, 494, 11], [46, 634, 12], [68, 660, 9], [44, 700, 10], [276, 566, 9], [168, 762, 11], [186, 782, 9], [56, 782, 12], [40, 806, 9], [180, 850, 10], [156, 868, 12], [318, 852, 11], [352, 862, 10], [384, 842, 9]].map(([x, y, r], i) => ({ y, part: () => dim(tree(rnd, x, y, r, TREE[i % 2]), 0.45) })),
  ];
  all.sort((a, b) => a.y - b.y);
  return group(all.map((o) => o.part()));
}

module.exports = { town, streets, LINES, STANDS, house, small, dim, TREE, tree };
