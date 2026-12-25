// The Castillo Blanco from outside: night, sea, white planks torn open, and her rig.
// This file holds shapes and positions only; who and what stands in her is in
// white-ship-people.js and white-ship.js.
//
// She lies with her stern to the left. Everything is set out from a few levels and from
// the curves of the planking, so that every strake runs fair into both ends of her.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { times, dice, group } = K;
const { facet, soft, pen, strokes } = P;
const lerp = (a, b, t) => a + (b - a) * t;

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const curve = (f, x0, x1, n = 24) => times(n + 1, (i) => { const x = lerp(x0, x1, i / n); return [x, f(x)]; });
const flat = (pts, w, tint) => pen(pts, w, { tint, press: [1, 1], curved: false });

// ---- levels ----
// The ship and the sea are set out as if the horizon stood at 344, and then all of it is let
// down by `down`, so that she lies in the middle of the plate.
const L = { horizon: 344, water: 588, quarter: 388, sole: 534, fore: 606, locker: 640, hold: 690, down: 36 };
const rail = (x) => (x > 760 ? 462 - 48 * ((x - 760) / 472) ** 2 : 462);
const deck = (x) => rail(x) + 38;
const low = (x) => (x > 700 ? 584 - 20 * ((x - 700) / 500) ** 2 : 584); // the last white strake

// ---- colours ----
const C = {
  white: "#f1ead8", moon: "#cfd5d8", wet: "#8197a8", deep: "#22364a",
  sky: ["#0a0e20", "#0f152d", "#151e3b", "#1d2a4b", "#29395c", "#3a4c6e"], sea: "#0d1628", black: "#0a0b10",
  spar: "#c9b48c", rope: "#8e8a7c", oak: "#7a5532", dark: "#2b1d13", lamp: "#ffe3a3", amber: "#e2a550", ember: "#d63f1c",
};

// ---- the two ends of her ----
const COUNTER = K.smooth([[126, 534], [138, 556], [158, 574], [192, 588]], 10); // the stern above water
const POST = [[192, 588], [228, 690]];
const STEM = K.smooth([[1236, 408], [1230, 470], [1219, 530], [1201, 588], [1166, 642], [1112, 692], [1050, 728], [985, 747]], 12);
const cross = (line, y) => { for (let i = 1; i < line.length; i++) { const [a, b] = [line[i - 1], line[i]]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return y < line[0][1] ? line[0][0] : line.at(-1)[0]; };

// ---- white planks above the water ----
const ROWS = 8;
// The strakes under the cabins are the broad ones. They carry the names and the captions.
const STRAKE = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.757, 0.957, 1];
const rowAt = (k) => (x) => lerp(rail(x), low(x), STRAKE[k]);
// Where each strake stands, from the rail down. The gap amidships is torn open over the hatch.
const TOP = [
  [[588, 722], [826, 1240]], [[600, 734], [814, 1240]], [[584, 716], [832, 1240]], [[604, 728], [820, 1240]], [[590, 612], [1136, 1240]],
  [[100, 634], [1148, 1240]], [[100, 648], [1168, 1240]], [[100, 640], [1156, 1240]],
];
function topsides() {
  const rnd = dice(41), planks = [], seams = [], butts = [], ends = [];
  TOP.forEach((runs, k) => runs.forEach(([a, b]) => {
    const [top, bot] = [rowAt(k), rowAt(k + 1)], edge = (y, x) => Math.min(cross(STEM, y), Math.max(k > 4 ? cross(COUNTER, y) : 0, x));
    const [ta, tb, ba, bb] = [edge(top(a), a), edge(top(b), b), edge(bot(a), a), edge(bot(b), b)], n = Math.max(4, Math.round((b - a) / 40));
    const torn = (x) => (x > 100 && x < 1240 ? rnd(-5, 5) : 0), [ja, jb] = [torn(a), torn(b)];
    const hi = curve(top, ta, tb, n), lo = curve(bot, ba + ja, bb + jb, n), tone = mix(C.white, C.moon, rnd(0, 0.3) + k * 0.05);
    planks.push(facet([...hi, ...[...lo].reverse()], tone, false)); seams.push(lo);
    for (let x = Math.max(a, 130) + rnd(60, 130); x < Math.min(b, 1215) - 40; x += rnd(110, 210)) if (k < 5 || k > 6 || x > 640) butts.push([[x, top(x)], [x, bot(x)]], [[x - 4, top(x) + 5], [x - 4, top(x) + 5.8]], [[x + 4, top(x) + 5], [x + 4, top(x) + 5.8]], [[x - 4, bot(x) - 5], [x - 4, bot(x) - 4.2]], [[x + 4, bot(x) - 5], [x + 4, bot(x) - 4.2]]);
    if (b < 1240) ends.push(facet([hi.at(-1), lo.at(-1), [lo.at(-1)[0] + 6, lo.at(-1)[1] - 1], [hi.at(-1)[0] + 6, hi.at(-1)[1] + 1.5]], "#b99b6b", false));
    if (a > 100) ends.push(facet([hi[0], lo[0], [lo[0][0] - 6, lo[0][1] - 1], [hi[0][0] - 6, hi[0][1] + 1.5]], "#d2b583", false));
  }));
  return group(ends, planks, seams.map((l) => flat(l, 0.9, "#8b8a83")), strokes(butts, 0.8, "#9b988e"));
}

// ---- the planks under water ----
// The run aft is long: from amidships the bottom rises all the way to the foot of the sternpost.
const RABBET = K.smooth([[228, 690], [300, 713], [390, 733], [500, 746], [640, 753], [830, 754], [985, 747]], 12), EDGE = curve(low, 192, 1208, 20);
const POSTS = [[192, 584], ...POST.slice(1)], BOW = [EDGE.at(-1), ...STEM.filter((p) => p[1] > 566)];
const on = (line, t) => P.along(line, t).at;
const floorOf = (x) => { const i = Math.max(1, RABBET.findIndex((p) => p[0] >= x)), [a, b] = [RABBET[i - 1], RABBET[i]]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); }; // her inside, above the keel
// s runs from stern to bow and t from the waterline to the keel.
function skin(s, t) {
  const [a, b, c, d] = [on(EDGE, s), on(RABBET, s), on(POSTS, t), on(BOW, t)], end = [EDGE[0], EDGE.at(-1), RABBET[0], RABBET.at(-1)];
  return [0, 1].map((k) => (1 - t) * a[k] + t * b[k] + (1 - s) * c[k] + s * d[k] - ((1 - s) * (1 - t) * end[0][k] + s * (1 - t) * end[1][k] + (1 - s) * t * end[2][k] + s * t * end[3][k]));
}
const CUT = [[0.03, 0.968], [0.056, 0.98], [0.038, 0.962], [0.082, 0.966], [0.064, 0.944], [0.13, 0.945], [0.105, 0.955], [0.19, 0.978], [0.16, 0.988]];
function bottom() {
  const rnd = dice(77), planks = [], seams = [], butts = [], ends = [], N = CUT.length;
  CUT.forEach(([aft, fore], i) => [[0, aft], [fore, 1]].forEach(([s0, s1], side) => {
    const t0 = i / N, t1 = (i + 1) / N, jag = rnd(-0.006, 0.006), n = side ? 9 : 5;
    const hi = times(n + 1, (k) => skin(lerp(s0, s1, k / n), t0)), lo = times(n + 1, (k) => skin(lerp(s0 + (side ? jag : 0), s1 + (side ? 0 : jag), k / n), t1));
    planks.push(facet([...hi, ...[...lo].reverse()], mix(C.wet, C.deep, Math.min(1, t0 * 1.05 + rnd(0, 0.09))), false)); seams.push(lo);
    const [p, q, d] = side ? [hi[0], lo[0], -6] : [hi.at(-1), lo.at(-1), 6];
    ends.push(facet([p, q, [q[0] + d, q[1]], [p[0] + d, p[1]]], mix("#a58a63", C.deep, t0 * 0.75), false));
    for (let s = s0 + rnd(0.02, 0.07); s < s1 - 0.012; s += rnd(0.05, 0.09)) butts.push([skin(s, t0), skin(s, t1)]);
  }));
  const post = facet([[180, 583], [194, 588], [231, 692], [216, 704]], mix(C.wet, C.deep, 0.3), false), under = RABBET.map(([x, y], i) => [x, y + 12.5 - 2 * (i / (RABBET.length - 1))]);
  const keel = facet([[214, 684], ...RABBET, [1030, 733], [1044, 732], [1016, 748], ...[...under].reverse(), [214, 701]], mix(C.wet, C.deep, 0.42), false);
  return group(ends, planks, seams.map((l) => flat(l, 0.8, "#16283a")), strokes(butts, 0.7, "#16283a"), post, keel, flat([[215, 700.6], ...under.map(([x, y]) => [x, y - 0.6]), [1016, 747.4], [1042, 732.8]], 1.4, "#0c1826"), rudder());
}
function rudder() {
  const wet = mix(C.wet, C.deep, 0.18);
  return group(facet([[166, 588], [178, 590], [215, 700], [212, 709], [176, 711], [160, 646]], wet, false), facet([[146, 548], [163, 562], [178, 590], [166, 588]], C.moon, false),
    strokes([[[161, 622], [189, 619]], [[165, 660], [202, 655]], [[173, 696], [213, 690]]], 3, "#33465a"), flat([[179, 588], [217, 701]], 1.6, "#13222f"));
}

// The black inside of her, seen between the planks, with the frames of the far side.
const INSIDE = [[126, 534], [604, 534], [604, 470], [1200, 470], ...STEM.filter((p) => p[1] > 480), ...[...RABBET].reverse(), [192, 588], [150, 566]];
// So much of it stands open. A tour that goes below lights this and leaves the planks alone.
const OPEN = [[194, 586], [647, 586], [648, 577], [656, 576], [656, 555], [642, 554], [642, 538], [613, 538], [613, 524], [736, 524], [742, 508], [818, 508], [822, 523], [980, 512], [1112, 493], [1130, 517], [1144, 522], [1142, 536], [1162, 540], [1162, 556], [1150, 562], [1150, 582], ...STEM.filter((p) => p[1] > 588), ...[...RABBET].reverse()];
function inside() {
  const ribs = times(19, (i) => { const s = 0.09 + i * 0.045, k = Math.max(0, (s - 0.62) / 0.38); const foot = times(6, (j) => { const p = skin(s, j / 5); return [p[0] - (j / 5) ** 2 * 26 * k, p[1]]; }); return [[foot[0][0] + 2, foot[0][0] < 640 ? 590 : 526], ...foot]; });
  return { dark: facet(INSIDE, C.black, false), open: group(facet(OPEN, C.black, false), ribs.map((r) => pen(r, 7, { tint: "#17161a", press: [1, 1], curved: false }))) };
}

// ---- the sky and the sea ----
const MOON = [1252, 112];
function night() {
  const rnd = dice(17), n = C.sky.length, h = L.horizon + L.down;
  const bands = times(n, (i) => { const y = h * (i / n) ** 0.92; return facet([[0, i ? y : 0], ...times(9, (k) => [175 * k, i ? y + Math.sin(k * 1.7 + i * 2.1) * 5 : 0]), [1400, h], [0, h]], C.sky[i], false); });
  const [x, y] = MOON, halo = [[98, "#17213f"], [58, "#25335a"]].map(([r, tint]) => facet(P.circle(x, y, r, 30), tint));
  const clear = ([a, b]) => !(a > 600 && a < 980 && b > 58 && b < 182) && Math.hypot(a - x, b - y) > 62;
  const stars = [0.8, 1.25].map((r, k) => facet(P.joined(times(k ? 30 : 130, () => [rnd(20, 1380), 18 + rnd(0, 1) ** 1.5 * 300]).filter(clear).map(([a, b]) => P.diamond(a, b, r, r * 1.35))), k ? "#fff4d6" : "#a9b4ca", false));
  const seas = [[-12, -9, 8, 5], [2, -14, 7, 4], [-7, 5, 11, 7], [11, 4, 6, 8], [5, 17, 9, 4]].map(([dx, dy, a, b]) => facet(P.ellipse(x + dx, y + dy, a, b), "#dcd6c0", false));
  return group(bands, halo, stars, facet(P.circle(x, y, 34, 30), "#f6efd9"), seas);
}
// Glass, with the moon and the fire lying on it.
function seaTop() {
  const rnd = dice(5), h = L.horizon, y1 = L.water + 3, tones = ["#273853", "#1a2943", "#121e35", "#0e182b"], at = [h, h + 16, h + 52, h + 128];
  const beds = at.map((y, i) => facet([...times(15, (k) => [100 * k, y + (i ? Math.sin(k * 1.9 + i) * 3 : 0)]), [1400, y1], [0, y1]], tones[i], false));
  const glitter = times(26, (i) => { const y = h + 5 + (i / 26) ** 1.5 * (y1 - h - 16), w = 5 + i * 1.3, x = MOON[0] + rnd(-7, 7); return [[x - w * rnd(0.6, 1), y], [x + w * rnd(0.6, 1), y]]; });
  // On so still a night the stars lie on the water too.
  const drowned = facet(P.joined(times(46, () => P.diamond(rnd(20, 1200), h + 12 + rnd(0, 1) ** 1.3 * 190, 1.5, 0.6))), "#6f86a8", false);
  return group(beds, drowned, flat([[0, h], [1400, h]], 1.2, "#6d83a3"), strokes(glitter, 1.7, "#cfd9e2"));
}
function seaCut() {
  const tones = ["#1b3049", "#16283e", "#112033", "#0c1828", "#08111d", "#050b14"], at = [L.water, 624, 674, 730, 794, 860], foot = 960 - L.down;
  return group(at.map((y, i) => facet([...times(15, (k) => [100 * k, y + Math.sin(k * 1.1 + i * 1.7) * (i ? 6 : 0.8)]), [1400, foot], [0, foot]], tones[i], false)));
}
// The sea stops at her planks. Inside she is dry.
const waterline = () => group([[0, 168], [cross(STEM, L.water), 1400]].map(([a, b]) => flat(curve((x) => L.water + Math.sin(x * 0.011) * 0.8, a, b, Math.ceil((b - a) / 50)), 1.5, "#a9c0d0")));

// ---- the rig ----
const GAFF = 0.86; // so much of the boom lies under the gaff
const MAIN = [[628, 474], [561.2, -22]], FORE = [[956, 474], [1016.4, -22]], SPRIT = [[1206, 438], [1386, 352]];
const at = ([a, b], y) => lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
function sailOn([x0, y0], [x1, y1], seed) {
  // A gaff sail let down and tied along its boom, with the gaff lying on top of it.
  const rnd = dice(seed), n = 9, bump = (t) => (11 + 13 * t) * Math.min(1, (1 - t) * 9 + 0.42) + rnd(-1.5, 1.5), p = (t, d) => [lerp(x0, x1, t), lerp(y0, y1, t) - d];
  const top = times(2 * n + 1, (i) => { const t = i / (2 * n); return p(t, i % 2 ? bump(t) + 2.5 : bump(t) - 1.5); }), body = [...top, p(1, 1), p(0, 1)];
  const ties = times(n - 1, (i) => { const t = (i + 1) / n, [x, y] = p(t, bump(t) - 1); return [[x, y - 1], [x + 1.5, p(t, 0)[1] - 6], [x - 0.6, p(t, -5)[1]]]; });
  const folds = times(n, (i) => { const t = i / n + 0.012, u = t + 0.085; return [p(t, bump(t) * 0.62), p((t + u) / 2, bump(t) * 0.36), p(u, bump(t) * 0.52)]; });
  return group(soft(body, "#dcdbd2"), facet([p(0, bump(0) * 0.42), ...times(n, (i) => p((i + 1) / n, bump(i / n) * 0.4)), p(1, 0), p(0, 0)], "#a7adb4", false), strokes(folds, 1, "#868d96"),
    facet([p(-0.02, -1), p(1, -1), p(1, -7), p(-0.02, -6)], C.spar, false), flat([p(-0.02, -6.4), p(1, -7.2)], 1.2, "#6d5b41"), strokes(ties, 1.5, "#5f5a50"),
    // The gaff, let down on the sail, with its jaws at the mast and its peak lifted a little.
    facet([p(-0.03, 16.5), p(GAFF, 38), p(GAFF, 42.5), p(-0.03, 23)], C.spar, false), flat([p(-0.03, 17), p(GAFF, 38.4)], 1.4, "#6d5b41"), strokes([0.2, 0.5, 0.74].map((t) => { const d = 17 + 21.5 * (t / GAFF); return [p(t, d + 6.5), p(t + 0.004, bump(t) * 0.5)]; }), 1.5, "#5f5a50"));
}
// A square sail furled on its yard, which crosses under the bowsprit. The near arm hangs lower.
function squareOn([x, y], half, seed) {
  const rnd = dice(seed), n = 6, [dx, dy] = [0.33, 0.944], p = (t, d) => [x + dx * half * t + dy * d, y + dy * half * t - dx * d], fat = (t) => 3 + 9.5 * Math.sqrt(1 - 0.94 * t * t) + rnd(-0.6, 0.6);
  const edge = times(2 * n + 1, (i) => { const t = -0.9 + (1.8 * i) / (2 * n); return p(t, fat(t) + (i % 2 ? 2.4 : -1)); }), ties = times(n - 1, (i) => { const t = -0.9 + (1.8 * (i + 1)) / n; return [p(t, fat(t) - 1), p(t, -4)]; });
  return group(soft([...edge, p(0.9, 0), p(-0.9, 0)], "#dcdbd2"), facet([p(-0.88, 4.4), p(0, 6), p(0.88, 4.4), p(0.9, 0), p(-0.9, 0)], "#a7adb4", false),
    facet([p(-1, 1.2), p(0, 2.4), p(1, 1.2), p(1, -1.2), p(0, -2.8), p(-1, -1.2)], C.spar, false), flat([p(-1, -1), p(0, -2.6), p(1, -1)], 1.1, "#6d5b41"), strokes(ties, 1.4, "#5f5a50"));
}
function mast(line, w) {
  const [a, b] = line, side = (d, e) => [[a[0] + d * w, a[1]], [b[0] + e * w, b[1]]];
  return group(facet([...side(-0.5, -0.34), ...side(0.5, 0.34).reverse()], C.spar, false), facet([...side(-0.5, -0.34), ...side(-0.12, -0.08).reverse()], "#8d7a5a", false),
    times(5, (i) => { const y = 408 - i * 84, x = at(line, y); return flat([[x - w * 0.5, y + 0.6], [x + w * 0.5, y - 0.6]], 2.2, "#5a4a34"); }));
}
function shrouds(line, spread) {
  const y0 = rail(line[0][0]) - 2, top = [at(line, 6), 6], feet = spread.map((d) => [line[0][0] + d, y0]);
  const rat = [];
  for (let y = y0 - 16; y > 80; y -= 15) { const xs = feet.map((f) => lerp(f[0], top[0], (y - y0) / (top[1] - y0))); rat.push([[Math.min(...xs), y], [Math.max(...xs), y]]); }
  return group(strokes(feet.map((f) => [f, top]), 1.2, C.rope), strokes(rat, 0.7, "#6b6d70"), feet.map((f) => facet(P.circle(f[0], f[1] - 3, 2.6), "#4a4134", false)));
}
// Two yards with square sails cross under her long bowsprit (p. 148). They come down only in Port Royal (p. 190).
function rig() {
  const [a, b] = SPRIT, tip = [1384, 353], stays = [[[1014, 2], [1380, 354]], [[1013, 8], [1316, 384]], [[1009, 30], [1262, 410]], [[556, -22], [104, 362]], [[565, -6], [1008, 30]]];
  const yards = [[0.45, 50, 9], [0.83, 35, 4]].map(([t, half, seed]) => { const at = [lerp(a[0], b[0], t) + 3.4, lerp(a[1], b[1], t) + 8]; return { at, half, seed, arms: [-1, 1].map((k) => [at[0] + 0.33 * half * k, at[1] + 0.944 * half * k]) }; });
  const slings = yards.flatMap(({ arms }, i) => arms.map((q) => [q, [lerp(a[0], b[0], i ? 0.99 : 0.74), lerp(a[1], b[1], i ? 0.99 : 0.74)]]));
  const lifts = [[[584, 150], [98, 261]], [[996, 150], [672, 285]], [[588, 178], [330, 266]], [[993, 178], [800, 284]], [[128, 268], [92, 346]], [[136, 268], [95, 346]], [[690, 292], [716, 460]], [[697, 292], [719, 460]]];
  const blocks = facet(P.joined([[132, 271], [94, 344], [693, 295], [717, 457], [584, 150], [996, 150]].map(([x, y]) => P.ellipse(x, y, 2.6, 3.8, 8))), "#6d5b41", false);
  return group(strokes(stays, 1.1, C.rope), lifts.map((l) => flat(l, 0.7, C.rope)), blocks, shrouds(MAIN, [-34, -14, 34, 58]), shrouds(FORE, [-46, -24, 28, 52]), mast(MAIN, 19), mast(FORE, 18),
    facet([[a[0], a[1] - 9], [tip[0], tip[1] - 3], [tip[0], tip[1] + 2], [a[0] + 4, a[1] + 9]], C.spar, false), facet([[a[0], a[1] + 1], [tip[0], tip[1]], [tip[0], tip[1] + 2], [a[0] + 4, a[1] + 9]], "#8d7a5a", false),
    flat([[1218, 520], [1380, 356]], 1.3, C.rope), strokes(slings, 0.9, C.rope), yards.map((q) => squareOn(q.at, q.half, q.seed)), sailOn([596, 288], [86, 262], 3), sailOn([972, 300], [664, 286], 8));
}

module.exports = { L, C, MOON, MAIN, FORE, at, mix, flat, curve, rail, deck, low, rowAt, TOP, skin, floorOf, topsides, bottom, inside, night, seaTop, seaCut, waterline, rig };
