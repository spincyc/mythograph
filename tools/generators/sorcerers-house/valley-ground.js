// The ground of the map: a leaf of letter paper with the town on it, the river, and the night,
// which comes from the far bank over the water like spilt ink and stops at the porch.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, OPAL, BEYOND, mix } = require("./common");
const { simplify } = require("../../kit/map");
const { group, times, dice, smooth } = K;
const { facet, pen, strokes } = P;

const flat = (pts, tint) => facet(pts, tint, false);
const box = (x, y, w, h, tint) => flat(K.box(x, y, w, h), tint);
const INK = ICE.ink;
const [DEEP, WOOD, MOSS, LEAF, SHINE] = BEYOND.forest;

// ---- the river: clear by the far bank, dull by the town ----
const FAR = smooth([[-30, 306], [120, 316], [260, 308], [420, 318], [600, 332], [760, 334], [900, 344], [1040, 358], [1160, 376], [1290, 402], [1430, 424]], 14);
const NEAR = smooth([[-30, 432], [120, 442], [260, 434], [400, 444], [560, 458], [700, 452], [840, 464], [980, 488], [1110, 514], [1230, 532], [1430, 560]], 14);
const on = (line, x) => { const i = Math.max(1, line.findIndex((p) => p[0] >= x)), [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
const water = (x, t) => on(FAR, x) * (1 - t) + on(NEAR, x) * t; // t runs from the far bank, 0, to the near one, 1
const course = (t, step = 46) => times(Math.ceil(1460 / step) + 1, (i) => { const x = -30 + i * step; return [x, water(x, t)]; });
const CLEAR = "#d2e6da", MID = "#b9bdb2", DULL = "#a29c93";
function river() {
  const rnd = dice(12), ripple = (n, t0, t1, w, tint, long = [18, 62]) => strokes(times(n, () => { const x = rnd(4, 1390), t = rnd(t0, t1), l = rnd(...long); return [[x, water(x, t)], [x + l, water(x + l, t)]]; }), w, tint);
  const wavy = (t, seed) => { const r = dice(seed); return course(t).map(([x, y]) => [x, y + r(-6, 6)]); };
  return group(flat([...course(-0.01), ...course(1.01).reverse()], DULL), facet([...course(-0.01), ...wavy(0.66, 3).reverse()], MID), facet([...course(-0.01), ...wavy(0.34, 5).reverse()], CLEAR),
    ripple(30, 0.7, 0.97, 1.7, "#8b857d"), ripple(20, 0.6, 0.94, 1.6, "#bdb8ae"), ripple(24, 0.36, 0.66, 1.6, "#d3d8cd"), ripple(18, 0.05, 0.32, 1.7, "#f3fbf4"), ripple(10, 0.06, 0.34, 1.5, "#a3c9bb"),
    pen(course(1.01), 3.2, { tint: INK, press: [1, 1] }), pen(course(-0.01), 2, { tint: INK, press: [1, 1] }));
}

// ---- paper ----
function paper() {
  const at = [-20, 452, 948, 1420], shade = mix(ICE.paper, ICE.crease, 0.55);
  return group(box(-20, -20, 1440, 1000, ICE.paper), flat([[at[1], -20], [at[2], -20], [at[2] + 4, 980], [at[1] - 5, 980]], mix(ICE.paper, ICE.crease, 0.3)),
    [[at[1], -5], [at[2], 4]].map(([x, d]) => group(flat([[x, -20], [x + 9, -20], [x + d + 9, 980], [x + d, 980]], shade), pen([[x, -20], [x + d, 980]], 1.6, { tint: ICE.edge, press: [1, 1], curved: false }))));
}

// ---- night, spilt over the paper ----
// Its edge is the opal's: green where it looks up or left, red where it looks down or right.
const edged = (pools, d) => { const put = (dx, dy, tint) => pools.map((o) => facet(o.map(([x, y]) => [x + dx, y + dy]), tint)); return group(put(-d, -d * 0.7, OPAL.green), put(d, d * 0.7, OPAL.red), put(0, 0, NIGHT.sky[1])); };
function spill(outline, { seed = 1, drops = [], d = 2.6, every = 58, wild = 7 } = {}) {
  const rnd = dice(seed), line = outline.flatMap((p, i) => { const q = outline[(i + 1) % outline.length], n = Math.max(1, Math.round(K.dist(p, q) / every)); return times(n, (k) => { const [x, y] = P.lerp(p, q, k / n), r = k ? wild : 3; return [x + rnd(-r, r), y + rnd(-r, r)]; }); });
  return { line, part: edged([line, ...drops.map(([x, y, r]) => K.ring(x, y, r, r * 0.86, 7).map(([a, b]) => [a + rnd(-0.16, 0.16) * r, b + rnd(-0.16, 0.16) * r]))], d) };
}
/** The same for a sample: straight about its own middle. */
const pool = (outline) => { const put = (dx, dy, tint) => facet(outline.map(([x, y]) => [x + dx, y + dy]), tint); return group(put(-2, -1.4, OPAL.green), put(2, 1.4, OPAL.red), put(0, 0, NIGHT.sky[1])); };
// The ground of the town, a little darker than the leaf that it lies on.
const block = (outline) => flat(outline, mix(ICE.paper, ICE.crease, 0.62));
// The great night: the whole wood of the far bank, and its tongue over the water to the porch.
const GREAT = spill([[300, 160], [330, 104], [420, 78], [600, 68], [820, 64], [1000, 76], [1112, 100], [1160, 146], [1160, 232], [1144, 312], [1130, 372], [1082, 428], [984, 474], [908, 526], [872, 600], [852, 666], [806, 719], [690, 732], [540, 730], [430, 728], [392, 694], [384, 600], [390, 500], [376, 424], [344, 352], [306, 280]], { seed: 4, d: 3.6, every: 64, wild: 5, drops: [] });
const inside = ([x, y], line) => line.reduce((odd, [a, b], i) => { const [c, d] = line[(i + 1) % line.length]; return (b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a ? !odd : odd; }, false);
// Where the night begins and ends on one course of the river.
const shores = (t) => { const xs = times(300, (i) => 260 + i * 3).filter((x) => inside([x, water(x, t)], GREAT.line)); return [xs[0] + 3, xs[xs.length - 1] - 3]; };
/** The river under the night. It keeps its two colours: clear by the far bank, dull by the town. */
function darkRiver() {
  const rnd = dice(19), band = (t0, t1, tint) => { const run = (t) => { const [a, b] = shores(t), n = Math.round((b - a) / 44); return times(n + 1, (i) => { const x = a + ((b - a) * i) / n; return [x, water(x, t)]; }); }, sides = times(3, (i) => t0 + ((t1 - t0) * (i + 1)) / 4); return flat([...run(t0), ...sides.map((t) => [shores(t)[1], water(shores(t)[1], t)]), ...run(t1).reverse(), ...sides.reverse().map((t) => [shores(t)[0], water(shores(t)[0], t)])], tint); };
  const ripple = (n, t0, t1, w, tint) => strokes(times(n, () => { const t = rnd(t0, t1), [a, b] = shores(t), x = rnd(a + 6, b - 60), l = rnd(20, 54); return [[x, water(x, t)], [x + l, water(x + l, t)]]; }), w, tint);
  return group(band(0, 0.36, "#1f6a58"), band(0.36, 0.66, "#2b4a47"), band(0.66, 1, "#3a383f"), ripple(18, 0.05, 0.34, 1.7, "#58b795"), ripple(12, 0.38, 0.64, 1.6, "#4c7a70"), ripple(16, 0.7, 0.96, 1.6, "#5b5862"));
}
const NIGHTS = {
  lawn: [[[818, 762], [840, 728], [906, 708], [968, 706], [1000, 716], [1006, 756], [998, 790], [930, 801], [840, 796]], { seed: 3, d: 2, wild: 3 }],
  lake: [[[700, 852], [740, 826], [840, 820], [980, 820], [1090, 815], [1170, 801], [1270, 793], [1360, 803], [1382, 856], [1372, 914], [1240, 925], [1040, 922], [840, 924], [730, 916], [696, 890]], { seed: 6, d: 2, wild: 4 }],
};
const night = (name) => (name === "great" ? GREAT.part : spill(...NIGHTS[name]).part);

// A road or a way as a band: few points, for it is long.
const band = (line, w) => K.ribbon(simplify(line, 0.45), w);

module.exports = { flat, band, box, INK, DEEP, WOOD, MOSS, LEAF, SHINE, water, river, darkRiver, paper, block, night, pool, CLEAR, DULL };
