// The inside of the old helm: the firelight behind the slit, and the iron, leather and rivets
// round it. Everything here is laid out on the slit, whose two lips are TOP and LOW.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, dice, smooth, offset, box } = K;
const { facet, soft, shadow, pen, strokes, lerp } = P;

const flat = (points, tint) => facet(points, tint, false);
const IRON = { lit: "#c06a2c", warm: "#7c3d1d", near: "#2c1a12", rust: "#1f130f", deep: "#160d0c", dark: "#0c0707", edge: "#4a2a1a" };
const FIRE = { night: "#3d0c10", crimson: "#701414", red: "#ad2a12", orange: "#df5a1c", amber: "#f08c24", gold: "#fbb936", white: "#ffd968" };
const HIDE = { worn: "#27170f", mid: "#2e1b12", light: "#59371f", thread: "#7d5e3a" };

// ── The slit: one long opening, cut by hand, with the iron of the nose in its middle ──
const LEFT = [[26, 470], [36, 424], [62, 384], [110, 356], [190, 338], [310, 326], [440, 320], [546, 322], [606, 330], [636, 346], [651, 376], [659, 420], [666, 468], [677, 502], [699, 516]];
const RIGHT = [[722, 503], [735, 468], [742, 420], [750, 376], [765, 345], [796, 329], [862, 320], [970, 317], [1096, 322], [1214, 334], [1296, 352], [1342, 382], [1366, 422], [1376, 470]];
const TOP = smooth([...LEFT, ...RIGHT], 16), LOW = smooth([[1376, 470], [1366, 516], [1334, 552], [1276, 574], [1170, 589], [1010, 598], [850, 603], [700, 605], [552, 602], [396, 597], [232, 588], [124, 572], [66, 548], [36, 514], [26, 470]], 16);
// Cuts parts to the opening. A tour draws whoever it lights over the iron, so nobody may reach
// behind it. The lips have one height for each x, so what lies past them is pressed onto them.
const heightOn = (line) => { const l = line[0][0] < line.at(-1)[0] ? line : line.slice().reverse(); return (x) => { const i = Math.max(1, l.findIndex(([u]) => u >= x)), [a, b] = l[i - 1], [c, d] = l[i]; return b + ((d - b) * (x - a)) / (c - a || 1); }; };
const topAt = heightOn(TOP), lowAt = heightOn(LOW);
const area = (p) => Math.abs(p.reduce((sum, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return sum + x * v - u * y; }, 0)) / 2;
function through(part) {
  const structures = [], X = [TOP[0][0] + 0.5, TOP.at(-1)[0] - 0.5], held = ([x, y]) => { const u = Math.max(X[0], Math.min(X[1], x)); return [u, Math.max(topAt(u), Math.min(lowAt(u), y))]; }, same = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.01;
  for (const s of part.structures) {
    if (s.points.every((p) => same(p, held(p)))) { structures.push(s); continue; }
    const { soft, ...rest } = s, round = soft ? smooth(s.points, 7, true) : s.points, points = [];
    round.forEach((p, i) => { const q = round[(i + 1) % round.length], out = !same(p, held(p)) || !same(q, held(q)), n = out ? Math.max(1, Math.ceil(K.dist(p, q) / 9)) : 1; for (let k = 0; k < n; k++) points.push(held(lerp(p, q, k / n))); });
    const kept = points.filter((p, i) => !same(p, points[(i + 1) % points.length]));
    if (kept.length > 2 && area(kept) > 1) structures.push({ ...rest, points: kept });
  }
  return { structures, lines: part.lines };
}
// The same opening without the nose, for the light that creeps away from it over the iron.
const BROW = smooth([...LEFT.slice(0, 7), [560, 315], [700, 312], [840, 314], ...RIGHT.slice(7)], 24);
const above = (line) => [[0, 0], [1400, 0], [1400, line.at(-1)[1]], ...line.slice().reverse(), [0, line[0][1]]];
const below = (line) => [[1400, line[0][1]], ...line, [0, line.at(-1)[1]], [0, 960], [1400, 960]];
const wider = (line, d) => offset(line, -d);

// ── What burns behind it ──
// One wall of fire from edge to edge. high says how tall it stands at some places, from 0 to 1,
// and it burns lower behind whoever is bright.
const HIGH = [[0, 0.72], [150, 0.95], [236, 0.42], [330, 0.36], [410, 0.95], [520, 0.9], [580, 0.42], [660, 0.4], [760, 0.86], [850, 0.8], [940, 0.4], [1000, 0.5], [1050, 0.94], [1140, 0.96], [1196, 0.42], [1260, 0.34], [1400, 0.4]];
const high = (x) => { const i = Math.max(1, HIGH.findIndex(([u]) => u >= x)), [a, h] = HIGH[i - 1], [b, k] = HIGH[i]; return h + ((k - h) * (x - a)) / (b - a); };
function blaze(tall, wide, tint, seed) {
  const rnd = dice(seed), line = [], foot = 612;
  for (let x = -10; x < 1410;) {
    const w = wide * rnd(0.6, 1.4), m = x + w * 0.5, h = tall * high(Math.max(0, Math.min(1399, m))) * rnd(0.62, 1.08), lean = w * rnd(-0.35, 0.5), up = foot - h;
    line.push([x, foot - h * rnd(0.12, 0.3)], [x + w * 0.1, foot - h * 0.42], [m - w * 0.22 + lean * 0.1, foot - h * 0.66], [m - w * 0.1 + lean, up], [m + w * 0.12 + lean * 0.4, foot - h * 0.7], [m + w * 0.34, foot - h * 0.46]);
    x += w;
  }
  return facet([[-20, 640], ...line, [1420, 560], [1420, 640]], tint);
}
const STARS = [[262, 362, 7], [312, 344, 5], [352, 372, 6], [548, 338, 7], [486, 372, 5], [452, 344, 5], [780, 346, 6], [1000, 338, 6], [942, 352, 5], [1078, 346, 5], [1186, 350, 6]];
function light() {
  return group(flat(box(10, 300, 1380, 320), FIRE.night), blaze(330, 120, FIRE.crimson, 5), blaze(262, 74, FIRE.red, 12), blaze(222, 62, FIRE.orange, 23), blaze(178, 54, FIRE.amber, 31), blaze(118, 44, FIRE.gold, 47),
    // Through the helm the stars burn too.
    STARS.map(([x, y, h], i) => facet(P.flame(x, y + h, h * 0.9, h * 2, (i % 3) - 1), FIRE.white)));
}

// ── The iron ──
const LIT = "#e0893d";
function iron() {
  const rnd = dice(41), thin = (line) => line.filter((_, i) => i % 3 === 0 || i === line.length - 1), plates = (d, tint, shades) => { const t = d ? thin(wider(BROW, d)) : TOP, u = d ? thin(wider(LOW, d)) : LOW; return [flat(above(t), tint), flat(below(u), tint), times(shades, () => [shadow(above(t), false), shadow(below(u), false)])]; };
  return group(plates(0, IRON.near, 0), plates(26, IRON.rust, 2), plates(62, IRON.deep, 1), plates(118, IRON.dark, 3), nose(), rust(rnd), lips(rnd), marks(), seams());
}
// Marks about the eyes, struck from outside so that they stand out within (II p. 778).
const marks = () => { const row = (line, d, from, to, step) => { const o = offset(line, d); return o.flatMap((p, i) => (i % step === 0 && line[i][0] > from && line[i][0] < to ? [[p, [p[0] + (i % (2 * step) ? 3 : -3), p[1] + (d < 0 ? -9 : 9)]]] : [])); }; return strokes([...row(TOP, -19, 90, 590, 2), ...row(TOP, -19, 812, 1310, 2), ...row(LOW, -20, 120, 1280, 3).map(([a, b]) => [a, [b[0], a[1] + 7]])], 2.4, IRON.warm); };
// The thickness of the iron takes the light, most of all where it lies under it.
function lips(rnd) {
  const cut = (line, from, to) => line.filter(([x]) => x >= from && x <= to), hacked = (line, d, k) => offset(line, d).map(([x, y]) => [x + rnd(-k, k), y + rnd(-k, k)]);
  const strip = (line, w, tint) => flat([...line, ...hacked(line, -w, w * 0.16).filter((_, i) => i % 2 === 0).reverse()], tint);
  return group(strip(TOP, 10, IRON.warm), strip(LOW, 12, IRON.lit), strip(cut(LOW, 90, 1310), 4.6, LIT), strip(cut(TOP, 632, 700), 5, IRON.lit), strip(cut(TOP, 700, 768), 5, IRON.lit));
}
// A ridge runs down the nose, hammered from both sides.
const nose = () => group(facet([[606, 262], [656, 336], [676, 420], [685, 482], [700, 509], [716, 482], [725, 420], [745, 336], [796, 262], [700, 246]], "#1a100d"), facet([[694, 262], [690, 380], [692, 470], [700, 500], [703, 470], [702, 380], [706, 262]], "#3a2015"), [[676, 300], [724, 300], [686, 408], [715, 408]].map(([x, y]) => rivet(x, y, 4.6)));
const rivet = (x, y, r = 5.4) => group(facet(P.circle(x + 0.6, y + 1.2, r * 1.18, 9), "#070404"), facet(P.circle(x, y, r, 9), "#33201a"), facet(P.crescent(x, y, r * 0.8, 0.3).map(([a, b]) => { const [u, v] = [a - x, b - y]; return [x + v, y + u]; }), IRON.warm));
function rust(rnd) {
  const spots = times(90, () => [rnd(20, 1380), rnd(110, 940)]).filter(([x, y]) => (y > 226 && y < 296) || (y > 612 && y < 640) || y > 912 || (y > 104 && y < 226 && Math.abs(x - 700) > 420));
  return group(spots.slice(0, 13).map(([x, y]) => { const r = rnd(5, 17); return facet(K.rough(P.ellipse(x, y, r, r * rnd(0.4, 0.8), 7), { amp: r * 0.3, seed: Math.round(x), levels: 1 }), y > 240 && y < 700 ? "#22130e" : "#150c0b"); }), strokes(spots.slice(13).map(([x, y]) => [[x, y], [x + rnd(2, 9), y + rnd(-1.4, 1.4)]]), 1.6, "#3a2118"));
}
// One plate laps over the next above the brow and below the cheeks.
const BAND = smooth([[0, 288], [180, 262], [420, 246], [700, 240], [980, 246], [1220, 262], [1400, 288]], 40), CHEEK = smooth([[0, 604], [160, 626], [430, 640], [700, 645], [970, 640], [1240, 626], [1400, 604]], 40);
const seams = () => group([BAND, CHEEK].map((line, i) => [pen(line.map(([x, y]) => [x, y + 1.6]), 2.4, { tint: "#070404", press: [1, 1], curved: false }), pen(line, 1.1, { tint: i ? "#6a3a20" : "#4a2a1a", press: [1, 1], curved: false })]), [[92, 283], [262, 262], [432, 254], [968, 254], [1138, 262], [1308, 283]].map(([x, y]) => rivet(x, y)));

// ── The lining: tongues of old leather, worn and cracked, drawn together with a cord ──
const TONGUES = [[-8, 168, 84], [150, 366, 68], [352, 540, 60], [526, 742, 50], [730, 896, 54], [884, 1070, 56], [1056, 1238, 72], [1224, 1408, 80]];
function leather() {
  const rnd = dice(17);
  const holes = TONGUES.map(([a, b, h]) => [(a + b) / 2, h - 12]), cord = holes.flatMap(([x, y], i) => (i ? [[(x + holes[i - 1][0]) / 2, Math.max(y, holes[i - 1][1]) + 5], [x, y]] : [[-4, y + 10], [x, y]]));
  return group(TONGUES.map(([a, b, h], i) => {
    const m = (a + b) / 2, w = b - a, p = [[a, -8], [b, -8], [b - 4, h * 0.6], [b - w * 0.1, h * 0.9], [m + w * 0.2, h + rnd(-3, 5)], [m + rnd(-4, 4), h + 3], [m - w * 0.22, h + rnd(-3, 5)], [a + w * 0.09, h * 0.86], [a + 3, h * 0.56]], c = (k, up) => p.slice(2).map(([x, y]) => [m + (x - m) * k, y - up]);
    const crack = times(4, () => { const x = rnd(a + 14, b - 14), y = rnd(0, h * 0.7), l = rnd(8, 26); return pen([[x, y], [x + rnd(-5, 5), y + l * 0.5], [x + rnd(-7, 7), y + l]], rnd(1, 2.2), { tint: "#080403" }); });
    return [facet(p.map(([x, y]) => [x + 2, y + 5]), "#050303"), soft(p, i % 2 ? HIDE.mid : HIDE.worn), pen(c(0.99, 1.4), 1.8, { tint: HIDE.light, press: [0.4, 0.4] }), crack, stitches(c(0.92, 8))];
  }), pen(cord.concat([[1404, 60]]), 2.4, { tint: HIDE.thread, press: [1, 1], curved: true }), holes.map(([x, y]) => facet(P.circle(x, y, 3.8, 8), "#070303")));
}
function stitches(line) {
  const run = smooth(line, 7), out = [];
  for (let i = 1; i + 1 < run.length; i += 3) out.push([run[i], run[i + 1]]);
  return strokes(out, 1.6, HIDE.thread);
}

module.exports = { TOP, LOW, through, FIRE, IRON, light, iron, leather, rivet, flat };
