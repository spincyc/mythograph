// The night of "What Was Given to the Fire": the plain, the sky over it, the road from fire to fire, and the
// two kinds of flame. Whoever gives away what belongs to others has a ragged fire with many tongues, and it throws
// long shadows. Whoever gives himself has one still, upright flame with rings of light round it, and no shadow.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { simplify } = require("../../kit/map");
const { TINT, mix } = require("./cast");
const { group, times, dice } = K;
const { FIRE } = TINT;

const W = 1400, H = 960, LEVEL = 336;
const flat = (points, tint) => P.facet(points, tint, false), f = (points, tint) => P.facet(points, tint);
const clip = (pts, [x0, y0, x1, y1] = [-4, -4, W + 4, H + 4]) => pts.map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]).filter((q, i, all) => !i || K.dist(q, all[i - 1]) > 0.4);

// Where the words by the wolf stand, on the road: nothing small lies on the ground there.
const WORDS = [[1250, 812, 1380, 872], [1190, 866, 1346, 934]], worded = (x, y) => WORDS.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1);

const NIGHT = { sky: "#121b37", low: "#1f2b50", haze: "#33406a", far: "#303554", mid: "#272a45", near: "#1d1f32", foot: "#151622", ink: "#08080f" };

// Light in rings about a point, each with a drifting edge. frame cuts it off, so that light in the air ends on the ground.
function rings(x, y, rx, ry, tones, { seed = 3, frame, drift = 0.035 } = {}) {
  const rnd = dice(seed);
  return tones.map(([k, tint]) => {
    const a = rnd(0, 6), n = 26;
    return f(clip(times(n, (i) => { const t = (i / n) * Math.PI * 2, q = k * (1 + drift * Math.sin(t * 3 + a) + rnd(-drift, drift) * 0.6); return [x + Math.cos(t) * rx * q, y + Math.sin(t) * ry * q]; }), frame), tint);
  });
}

// ---- flames ----
// A ragged fire: tongues of unequal length that sway and part, one colour laid in the other.
function blaze(x, y, w, h, { tones = [FIRE.dark, FIRE.deep, FIRE.hot, FIRE.light, FIRE.white], n = 7, seed = 4, lean = 0, steps = [1, 0.84, 0.66, 0.46, 0.27], licks = 4 } = {}) {
  const rnd = dice(seed), tongues = times(n, (i) => {
    const u = n > 1 ? (i / (n - 1) - 0.5) * 0.86 : 0, mid = 1 - Math.abs(u) * 1.15;
    return { u, len: (0.44 + 0.56 * mid ** 1.2) * rnd(0.84, 1.02), wide: rnd(0.24, 0.34) * (0.8 + 0.5 * mid), sway: rnd(0.05, 0.12) * (i % 2 ? 1 : -1), a: rnd(0, 1.4) };
  });
  const tongue = ({ u, len, wide, sway, a }, k) => {
    const l = len * h * (k + (1 - k) * 0.1) * (0.55 + 0.45 * k), m = Math.max(7, Math.min(13, Math.round(l / 26))), line = times(m, (j) => { const t = j / (m - 1); return [x + u * w * (0.74 + 0.26 * k) * (1 - 0.5 * t) + Math.sin(a + t * 4.4) * sway * w * (0.4 + t) + lean * t * t * (l / h), y - l * t]; });
    return P.limb(line, line.map((_, j) => { const t = j / (m - 1); return Math.max(0.4, wide * w * (0.42 + 0.58 * k) * (1 - t) ** 0.72 * (0.74 + 0.5 * Math.sin(Math.PI * Math.min(1, t * 1.7)))); }));
  };
  // What has torn loose above it is smaller the higher it flies.
  const torn = times(licks, (i) => { const u = rnd(-0.3, 0.3), t = 0.62 + (0.3 * (i + 0.5)) / licks, l = h * rnd(0.04, 0.06) * (1.5 - t * 0.7); return P.flame(x + u * w * (1 - t * 0.4) + lean * t * t, y - h * t * (1 - Math.abs(u) * 0.5), l * 0.34, l, (i % 2 ? 1 : -1) * l * 0.12); });
  return group(tones.map((tint, i) => group(tongues.map((t) => f(tongue(t, steps[i]), tint)), i < tones.length - 1 && f(P.ellipse(x, y - h * 0.012, w * 0.46 * (0.5 + 0.5 * steps[i]), Math.min(h * 0.05, w * 0.12) * (0.4 + 0.6 * steps[i]), 14), tint))), torn.map((t) => f(t, tones[Math.min(2, tones.length - 1)])));
}
// A still flame: one tall leaf that stands straight up, like that of a candle in a room without wind.
const WHITE = { glow: ["#262941", "#3a3a55", "#5a5468"], flame: ["#b5a89c", "#e4d8c0", "#fbf4e2", "#ffffff"] };
const upright = (x, y, w, h, k = 1) => { const q = (u, t) => [x + (u * w * (0.35 + 0.65 * k)) / 2, y - h * (0.02 * (1 - k)) - h * t * (0.3 + 0.7 * k)]; return [q(0, 0), q(0.55, 0.02), q(0.92, 0.12), q(1, 0.25), q(0.86, 0.42), q(0.56, 0.62), q(0.26, 0.81), q(0.05, 1), q(-0.12, 0.84), q(-0.42, 0.65), q(-0.78, 0.44), q(-1, 0.26), q(-0.92, 0.12), q(-0.55, 0.02)]; };
function still(x, y, w, h, { tones = WHITE.flame, steps = [1, 0.84, 0.64, 0.4] } = {}) { return group(tones.map((t, i) => f(upright(x, y, w, h, steps[i]), t))); }
const halo = (x, y, w, h, { tones = WHITE.glow, grow = [1.95, 1.62, 1.32] } = {}) => group(tones.map((t, i) => f(upright(x, y + h * 0.05 * grow[i], w * grow[i], h * (0.5 + 0.5 * grow[i])), t)));
// Fine rays that part round the flame. In ink they tell it from the ragged ones.
const beams = (x, y, r0, r1, { n = 24, tint = "#fbf4e2", w = 1.5, from = 180, to = 360 } = {}) => P.strokes(times(n, (i) => { const a = from + ((to - from) * (i + 0.5)) / n, k = i % 2 ? 0.82 : 1; return [P.polar(x, y, r0, a), P.polar(x, y, r0 + (r1 - r0) * k, a)]; }), w, tint);
// The same part without what lies lower than y, along an edge that drifts. A tour paints its light over the plate and its
// names, so light that is lit up for a tour ends above them.
const above = (part, y) => ({ lines: [], structures: group(part).structures.map((s) => ({ ...s, points: s.points.map(([a, b]) => [a, Math.min(b, y + 3 * Math.sin(a / 37))]).filter((q, i, all) => !i || K.dist(q, all[i - 1]) > 0.4) })).filter((s) => s.points.length > 3) });
// What a fire lights of the ground round its foot.
const lit = (x, y, rx, ry, tones, seed = 8) => rings(x, y, rx, ry, tones, { seed, drift: 0.05 });
// The shadow of somebody who stands at x, y, thrown over the ground: every unit of height goes [dx, dy].
const shadowOf = (art, x, y, [dx, dy], deep = 2) => { const all = art.structures.filter((q) => q.kind !== "pen" && q.kind !== "glow").map((q) => simplify(q.points, 1.2).map(([a, b]) => [x + (a - x) * 0.8 + (y - b) * dx, y + (y - b) * dy + (a - x) * 0.12])).filter((q) => q.length > 3); return times(deep, () => P.shadow(hull(all), false)); };
// The outline of many shapes together, as seen from the line on which they stand.
function hull(shapes) {
  const pts = shapes.flat(), [a, b] = [pts.reduce((m, p) => (p[0] < m[0] ? p : m)), pts.reduce((m, p) => (p[0] > m[0] ? p : m))], n = 26, d = K.dist(a, b) || 1, ux = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], up = [], low = [];
  const edges = shapes.flatMap((q) => q.map((p, i) => [p, q[(i + 1) % q.length]])).map((e) => e.map((p) => [(p[0] - a[0]) * ux[0] + (p[1] - a[1]) * ux[1], -(p[0] - a[0]) * ux[1] + (p[1] - a[1]) * ux[0]]));
  for (let i = 0; i <= n; i++) { const u = (d * (i + 0.02)) / (n + 0.04), v = edges.filter(([p, q]) => (p[0] - u) * (q[0] - u) <= 0 && p[0] !== q[0]).map(([p, q]) => p[1] + ((q[1] - p[1]) * (u - p[0])) / (q[0] - p[0])); if (!v.length) continue; for (const [list, w] of [[up, Math.min(...v)], [low, Math.max(...v)]]) list.push([a[0] + ux[0] * u - ux[1] * w, a[1] + ux[1] * u + ux[0] * w]); }
  return [...up, ...low.reverse()];
}
// A long shadow from the feet at a to b, growing as it goes.
const cast = (a, b, w, tint = "#140d15") => f(P.limb(times(6, (i) => P.lerp(a, b, i / 5)), [w * 0.5, w * 0.7, w * 0.92, w, w * 0.72, w * 0.16]), tint);

// ---- sky and plain ----
const COURSE = [[318, 900], [430, 930], [560, 922], [668, 888], [830, 880], [1000, 884], [1160, 880], [1280, 848], [1326, 800], [1316, 742], [1258, 694], [1190, 668], [1068, 626], [950, 600], [824, 570], [744, 534], [718, 484], [706, 436], [690, 380], [752, 396], [850, 408], [954, 408], [1050, 408], [1150, 412], [1270, 412], [1340, 404]];
function sky() {
  return group(flat(K.box(-4, -4, W + 8, LEVEL + 40), NIGHT.sky), f([[-4, 230], [430, 212], [700, 190], [1000, 206], [1404, 180], [1404, LEVEL + 30], [-4, LEVEL + 30]], NIGHT.low), f([[-4, 304], [430, 296], [760, 288], [1100, 296], [1404, 286], [1404, LEVEL + 30], [-4, LEVEL + 30]], NIGHT.haze));
}
const stars = () => { const rnd = dice(31); return group([1, 1.5].map((r, k) => flat(P.joined(times(k ? 14 : 44, () => P.diamond(rnd(520, 1160), rnd(14, 250), r, r * 1.4))), "#e8e4d6"))); };
// A print in ink makes gray of black. These two shades keep the night a night there.
const deepen = (y0, y1) => times(2, () => P.shadow(K.box(-4, y0, W + 8, y1 - y0), false));
function plain() {
  const rnd = dice(17), edge = (y, amp, s) => S.broken(times(9, (i) => [-4 + (i * 1408) / 8, y + Math.sin(i * 1.1 + s) * amp]), { rough: 3, depth: 3, seed: s });
  const band = (y, amp, s, tint) => flat([...edge(y, amp, s), [W + 4, H + 4], [-4, H + 4]], tint);
  return group(band(LEVEL, 2, 2, NIGHT.far), band(432, 7, 5, NIGHT.mid), band(610, 12, 9, NIGHT.near), band(806, 14, 12, NIGHT.foot));
}
// Tufts of grass, larger the nearer they stand, so that the ground runs away to the horizon. None stands behind the lowest words.
function grass() {
  const rnd = dice(17), all = times(74, () => { const t = rnd(0, 1) ** 1.2, y = LEVEL + 14 + t * 590; return [rnd(8, W - 10), y, 1.6 + t * 8]; }).filter(([x, y]) => (x - 322) ** 2 / 340 ** 2 + (y - 800) ** 2 / 250 ** 2 > 1 && !worded(x, y - 5));
  return P.strokes(all.flatMap(([x, y, l]) => [-0.7, -0.1, 0.55].map((u, i) => [[x + u * l * 0.3, y], [x + u * l * 0.95, y - l * (i === 1 ? 1.25 : 0.9)]])), 1.4, "#454a6b");
}
// The track that has been trodden from fire to fire. It narrows as it goes away, and embers lie on it, but none among words.
const way = () => K.smooth(COURSE.slice(0, 19), 12), wide = (y) => Math.max(2.4, (y - LEVEL) * 0.06);
const road = () => { const line = way(), at = (k) => line.map((p, i) => wide(p[1]) * k * Math.min(1, 0.1 + i / 11)); return group(f(P.limb(line, at(1.5)), "#33303f"), f(P.limb(line, at(0.95)), "#504858")); };
function embers() {
  const rnd = dice(29), line = way(), all = times(96, (i) => { const p = P.along(line, 0.05 + 0.94 * (i + rnd(-0.4, 0.4)) / 96).at, w = wide(p[1]); return P.diamond(p[0] + rnd(-0.6, 0.6) * w, p[1] + rnd(-0.34, 0.34) * w, 0.8 + w * 0.052, 0.6 + w * 0.036); }).filter((q) => !q.some(([x, y]) => worded(x, y)));
  return group(flat(P.joined(all.filter((_, i) => i % 3)), "#ff9a4a"), flat(P.joined(all.filter((_, i) => i % 3 === 0)), "#ffe3a6"));
}

// Words stand in a shade of their own, so that the letters are white in every style. On the night it is hardly seen.
const dusk = (x, y, w, h) => [1].map((k) => P.shadow(times(14, (i) => { const a = (i / 14) * Math.PI * 2, c = Math.cos(a), v = Math.sin(a), e = 0.62; return [x + Math.sign(c) * Math.abs(c) ** e * w * k, y + Math.sign(v) * Math.abs(v) ** e * h * k]; })));

module.exports = { above, dusk, deepen, shadowOf, W, H, LEVEL, NIGHT, WHITE, COURSE, flat, f, clip, rings, blaze, still, upright, halo, beams, lit, cast, sky, stars, plain, grass, road, embers };
