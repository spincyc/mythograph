// The ground of the map "The Black Sun in the North": two dark countries by moonlight, seen from
// high over the south, and the Serpent between them. Every coast is an estimate. What the pages
// give is written beside the place that follows it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const T = require("../../kit/terrain");
const M = require("../../kit/map");
const { group, times, dice, dist } = K;

// ---- colours: slate by moonlight. Cold blue is kept for the fae, gold for people ----
const LAND = { gloom: "#13111c", deep: "#1c1a28", dark: "#272536", mid: "#2f2c40", lit: "#434159" };
const SEA = { deep: "#173640", mid: "#2a5966", shoal: "#417a86" };
const ROCK = { mid: "#3a4559", lit: "#8596aa", snow: "#dbe6ee" };

const flat = (pts, tint) => P.facet(pts, tint, false);
const soft = (pts, tint) => P.facet(pts, tint);
const many = (rings, tint) => (rings.length ? flat(P.joined(rings), tint) : null);
// A shape in the black of the pen: the darkest thing that every style can print.
const jet = (pts, curved = false) => { const part = K.shape(pts, "pen"); return curved ? P.soften(part) : part; };
const down = (pts, d) => pts.map(([x, y]) => [x, y + d]);
// A line with a width of its own at every point, given by the way gone (0 to 1).
function band(line, w) {
  const run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + dist(line[i - 1], line[i]));
  const side = (s) => line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = dist(a, b) || 1, k = (w(run[i] / (run.at(-1) || 1)) / 2) * s; return [p[0] - ((b[1] - a[1]) / l) * k, p[1] + ((b[0] - a[0]) / l) * k]; });
  return [...side(1), ...side(-1).reverse()];
}

// ---- the coasts ----
// The north: a cape in the west, Mordreth's harbor, the empty shore between Asmody and Hade, Sattin
// where the water is narrow, and at the far end Faraday, whose bluffs stand west of the harbor.
const NORTH = T.coastline([[238, -60], [236, 20], [228, 96], [198, 160], [146, 192], [104, 206], [90, 240], [106, 280], [84, 322], [112, 378], [166, 398], [204, 436], [256, 440], [308, 454], [356, 438], [398, 450], [442, 436], [494, 452], [540, 470], [584, 456], [626, 462], [664, 474], [704, 468], [752, 446], [806, 458], [850, 444], [896, 432], [920, 446], [968, 436], [1024, 458], [1080, 428], [1136, 440], [1194, 404], [1240, 412], [1280, 380], [1292, 344], [1316, 316], [1344, 272], [1322, 214], [1350, 150], [1330, 84], [1354, 16], [1350, -60]], { seed: 4, rough: 0.95, torn: 0 });
// The south: Ganji on its cliffs, the delta of the Stekkis between Kale and Seth, and the torn north
// coast of the rakhlands, which only the Achron opens.
const SOUTH = T.coastline([[66, 1020], [44, 944], [62, 884], [38, 822], [58, 760], [42, 704], [82, 664], [124, 636], [160, 648], [196, 618], [236, 602], [268, 616], [306, 594], [350, 580], [392, 582], [424, 604], [448, 610], [470, 590], [500, 576], [544, 590], [588, 568], [636, 562], [690, 566], [736, 540], [780, 548], [806, 572], [836, 546], [884, 548], [934, 526], [986, 540], [1036, 518], [1090, 532], [1136, 508], [1196, 524], [1240, 556], [1268, 606], [1258, 660], [1284, 712], [1264, 772], [1286, 832], [1256, 890], [1236, 940], [1250, 1020]], { seed: 9, rough: 0.95, torn: 0 });
// Morgot: the crater of an old volcano, open to the sea on one side (Black Sun Rising, Ch. 21).
const MORGOT = [348, 512];

function sea() {
  const rnd = dice(12), waves = [];
  for (let y = 24; y < 950; y += 26) for (let x = 14 + rnd(0, 70); x < 1390; x += rnd(110, 236)) waves.push([x, y + rnd(-6, 6), rnd(7, 13)]);
  const wet = waves.filter(([x, y]) => ![NORTH, SOUTH].some((o) => within(o, x, y + 3, 16)));
  return group(flat(K.box(-4, -4, 1408, 968), SEA.mid), jet(P.joined(wet.map(([x, y, w]) => [[x - w, y], [x, y - 2.2], [x + w, y], [x, y - 1]]))));
}
// Whether a point lies in an outline, or nearer to it than d.
function within(o, x, y, d = 0) {
  let c = false;
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [ax, ay] = o[i], [bx, by] = o[j];
    if (d) { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1))); if (Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < d) return true; }
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) c = !c;
  }
  return c;
}
const dry = (x, y) => within(NORTH, x, y) || within(SOUTH, x, y);
// The land stands on its cliffs, so every shore that looks south shows a face of rock with the moon on its edge.
function shelf(outline, cliff) {
  const o = M.simplify([...outline, outline[0]], 1.75).slice(0, -1), broad = M.simplify([...outline, outline[0]], 5).slice(0, -1), n = o.length;
  const turn = Math.sign(o.reduce((s, [x, y], i) => { const [a, b] = o[(i + 1) % n]; return s + x * b - a * y; }, 0)), faces = [];
  let run = null;
  for (let i = 0; i <= n; i++) { const a = o[i % n], b = o[(i + 1) % n], south = (a[0] - b[0]) * turn > 0.8; if (south && i < n) (run ||= [a]).push(b); else if (run) { faces.push(run); run = null; } }
  const sunk = faces.map((f) => [...f, ...down(f, cliff).reverse()]), edge = (f) => [...f, ...down(f, 1.7).reverse()];
  return group(soft(K.offset(broad, -8 * turn), SEA.shoal), jet(P.joined([down([...o, o[0]], -1.5), ...sunk])), flat(o, LAND.dark), many(faces.filter((f) => dist(f[0], f.at(-1)) > 7).map(edge), ROCK.lit));
}
// Broad low swells of the ground, so that a plain is not one flat colour.
const swells = (list, tint) => group(list.map(([x, y, w, h, lean = 0]) => soft(times(7, (i) => { const a = (i / 7) * Math.PI * 2; return [x + w * Math.cos(a) + lean * Math.sin(a), y + h * Math.sin(a) * (1 + 0.24 * Math.cos(3 * a + x))].map(Math.round); }), tint)));

// ---- rivers: water of the common kind, dull beside the fae ----
const RIVERS = {
  stekkis: [[536, 980], [512, 916], [494, 862], [480, 806], [492, 752], [474, 700], [464, 654], [446, 606]],
  lethe: [[470, 108], [506, 128], [560, 236], [622, 262], [676, 330], [742, 344], [806, 396], [862, 402], [902, 428], [907, 452]],
  achron: [[776, 836], [800, 790], [786, 736], [812, 690], [798, 640], [812, 600], [806, 574], [804, 556]],
};
const river = (id, a = 1.6, b = 5) => { const line = M.simplify(K.smooth(RIVERS[id], 9), 0.5); return group(flat(band(line, (t) => a + (b - a) * t + 2), LAND.gloom), flat(band(line, (t) => a + (b - a) * t), SEA.shoal)); };

// The delta, with its arms among the mud (I ch. 19).
const DELTA = [[[462, 646], [436, 626], [424, 602]], [[466, 640], [480, 612], [476, 588]]];
const delta = () => many(DELTA.map((l) => band(K.smooth(l, 9), (t) => 2.4 + 2.6 * t)), SEA.shoal);

// The old bed of the Stekkis. On the survey map from before the Landing it runs west and meets the sea at
// Merentha; five centuries ago the river turned north and left the port on dry land (I chs. 19 and 30, II ch. 24).
// It is a shallow trough with loose stones along both banks, and no water.
const OLD_BED = [[474, 702], [440, 717], [404, 707], [364, 719], [326, 706], [290, 716], [252, 692], [216, 690], [190, 676], [166, 664], [148, 650]];
function dryBed() {
  const rnd = dice(27), line = M.simplify(K.smooth(OLD_BED, 9), 0.8), stones = times(70, (i) => { const { at: [x, y], dir: [u, v] } = P.along(line, (i + rnd(0.2, 0.8)) / 70), s = i % 2 ? 1 : -1, o = s * (2.6 + 1.4 * (i / 70) + rnd(-0.7, 0.7)), r = rnd(1.1, 1.7), a = x - v * o, b = y + u * o; return [[a - r, b + r * 0.7], [a, b - r], [a + r, b + r * 0.7]]; });
  return group(flat(band(line, (t) => 5.4 + 3.4 * t), LAND.deep), many(stones, "#918798"));
}

// ---- what grows and what is tilled ----
const tuft = ([x, y]) => [[x - 12, y], [x - 7, y - 6], [x - 8.4, y], [x - 2, y - 9], [x - 4.4, y], [x + 4, y - 10], [x, y], [x + 9, y - 8], [x + 4.6, y], [x + 13, y - 5], [x + 9, y]];
// Tall grass on the plains of the rakh, dead grass on the way to the Forest.
const grass = (list, tint) => many(list.map(tuft), tint);
// Ploughed parcels on both banks of the Lethe, where a dozen settlements stand (I ch. 28).
function fields(line, n, seed = 6) {
  const rnd = dice(seed), sets = [[], []];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const { at: [x, y], dir: [u, v] } = P.along(line, (i + 0.5 + rnd(-0.2, 0.2)) / n), a = rnd(9, 15), d0 = rnd(6, 9), d1 = d0 + rnd(9, 20), on = (p, q) => [x + u * p - v * q * s, y + v * p + u * q * s * 0.8]; sets[i % 2 ^ (s > 0)].push([on(-a, d0), on(a, d0 + 1), on(a + 3, d1), on(-a + 4, d1 + 2)]); }
  return group(many(sets[0], LAND.mid), many(sets[1], "#2f3b3f"));
}

module.exports = { LAND, SEA, ROCK, NORTH, SOUTH, MORGOT, flat, soft, many, jet, down, band, within, dry, sea, shelf, swells, RIVERS, river, delta, dryBed, grass, fields };
