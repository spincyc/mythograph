// The wood, the leaves, the ice and the fire of "Children of Two Worlds".
//
// A bough is { line, w }: a few points from its root to its tip, and its width at both ends. All
// boughs of one tree go to timber() together, which binds them with ink from outside only, so that
// a limb grows out of the trunk instead of lying on it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { INK, GOLD, GREEN, OPAL, ICE, VELLUM } = require("./common");
const { group, times, shade, dice, dist } = K;
const { lerp, limb, facet, pen, strokes, joined } = P;

const F = (points, tint) => P.soft(points, tint);
const f = (points, tint, curved) => facet(points, tint, curved);
const l = (points, w, tint = INK, press = [0.3, 0.1]) => pen(points, w, { tint, press });

// Leaves and flames need no tenths of a unit, and the sheet has thousands of them.
const whole = (part) => ({ lines: part.lines, structures: part.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(Math.round)) })) });

// One of a tree's kinds of growth: its wood, its leaf, and the ground behind a face in it.
const KINDS = {
  oak: { wood: "#8a5a35", dark: "#5b3822", light: "#b58350", leaf: ["#8f3f1f", "#bb6326", "#d98a34", "#eab354"], ground: "#5d4a86" },
  orange: { wood: "#eee7d6", dark: "#b3a992", light: "#ffffff", leaf: ["#17513a", "#23714a", "#3d9459", "#8fcb8a"], ground: "#8fb6de" },
  beech: { wood: "#66505a", dark: "#3b2b35", light: "#9c8390", leaf: ["#5e2149", "#863262", "#ad4b76", "#d97f9b"], ground: "#2f3f73" },
  fire: { wood: "#2f1518", dark: "#170a0d", light: "#7d2a1c", leaf: [OPAL.crimson, OPAL.orange, OPAL.gold, OPAL.white], ground: "#53131c" },
  ice: { wood: "#b9d7e6", dark: "#7fa9c6", light: "#eff8fb", leaf: ["#7fb0d0", "#a8cfe2", "#d3e9f1", "#ffffff"], ground: "#2d4f80" },
  skai: { wood: "#c99a3f", dark: "#93691c", light: "#f3d678", leaf: [GOLD.dark, GOLD.leaf, GOLD.light, GOLD.pale], ground: "#6d2233" },
};

// ---- wood ----
const run = ({ line, w: [a, b], knots = 0.05, seed = 3, power = 0.8, root }, step = 24) => {
  const pts = K.smooth(line, step), rnd = dice(seed), n = pts.length - 1;
  return { root, pts, w: pts.map((_, i) => (b + (a - b) * (1 - i / n) ** power) * (1 + (i && i < n ? rnd(-knots, knots) : 0))) };
};
// What lies between two shares of a limb's width, u from -0.5 to 0.5.
const strip = ({ pts, w }, u, v, wedge) => {
  const n = pts.length - 1, side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], d = dist(a, b) || 1; return [p[0] - ((b[1] - a[1]) / d) * w[i] * s, p[1] + ((b[0] - a[0]) / d) * w[i] * s]; });
  const far = side(v).reverse();
  return [...side(u), ...(wedge ? far.slice(0, -1) : far)];
};
// The same bough without its first d units, which lie inside the bough that bears it.
const later = ({ pts, w }, d) => { let i = 0, left = d; while (i < pts.length - 3 && left > 0) left -= dist(pts[i], pts[++i]); return { pts: pts.slice(i), w: w.slice(i) }; };
// Which side of the limb lies away from the light, which comes from the upper left.
const lee = ({ pts }) => { const a = pts[0], b = pts.at(-1); return -(b[1] - a[1]) * 0.75 + (b[0] - a[0]) * 0.66 > 0 ? 1 : -1; };
// One line of the bark along a stretch of a bough, thin at both ends.
const score = (part, u, w, tint) => { const m = part.pts.length, a = strip(part, u, u).slice(0, m); return K.shape(limb(a, a.map((_, i) => (i && i < m - 1 ? w * 1.2 : 0.2))), "pen", tint); };
function timber(boughs, { wood, dark, light }, { grain = 1, seed = 5 } = {}) {
  const rnd = dice(seed), all = boughs.map((b, i) => run({ seed: seed + i, ...b }));
  return group(
    all.map((b) => F(limb(b.pts, b.w), wood)),
    all.map((b) => f(limb(b.pts, b.w.map((w) => Math.max(0.6, w - 1.3))), wood)),
    all.map((b) => { const s = lee(b), c = later(b, b.root ? 0 : b.w[0] * 0.75); return [f(strip(c, 0.47 * s, 0.14 * s, !b.root), dark, false), b.w[0] > 9 && f(strip(c, -0.36 * s, -0.24 * s, !b.root), light, false)]; }),
    grain > 0 && all.filter((b) => b.w[0] > 9).map((b) => times(Math.round((grain * b.pts.length * b.w[0]) / 70), () => {
      const n = b.pts.length - 1, i = Math.floor(rnd(0, n * 0.8)), k = Math.min(n, i + Math.round(rnd(2, 4))), u = rnd(-0.34, 0.4), part = { pts: b.pts.slice(i, k + 1), w: b.w.slice(i, k + 1) };
      return part.pts.length > 2 ? score(part, u, rnd(0.9, 1.6), shade(dark, 0.72)) : null;
    })),
  );
}
// Where a bough was sawn through: rings of the year, seen a little from the side.
const sawn = (x, y, r, turn, { wood, light }) => K.place(group(F(P.ellipse(0, 0, r * 0.45, r, 12), light), pen(K.ring(0, 0, r * 0.27, r * 0.62, 10).concat([[r * 0.27, 0]]), 0.9, { tint: wood, press: [1, 1] }), f(P.ellipse(0, 0, r * 0.1, r * 0.22, 6), wood)), x, y, { turn });
// Cord laid round a joint between two points, w wide.
function lashing(a, b, w, { turns = 5, tint = "#e6cf96", tail } = {}) {
  const d = dist(a, b) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, tilt = [(b[0] - a[0]) / d * 3, (b[1] - a[1]) / d * 3];
  const band = (t, s) => { const p = lerp(a, b, t); return [p[0] + nx * w * 0.5 * s - tilt[0] * s, p[1] + ny * w * 0.5 * s - tilt[1] * s]; }, thick = (d / turns) * 0.94;
  const wraps = times(turns, (i) => { const t = (i + 0.5) / turns, p = band(t, -1.08), q = band(t, 1.08), m = lerp(p, q, 0.5); return F(limb([p, [m[0] - tilt[0] * 0.5, m[1] - tilt[1] * 0.5], q], [thick * 0.8, thick, thick * 0.8], { cap: false }), i % 2 ? shade(tint, 0.9) : tint); });
  return group(tail && group(l(tail, 3.4, INK, [1, 0.7]), l(tail, 2, tint, [1, 0.7])), wraps, strokes(times(turns * 2, (i) => { const t = (Math.floor(i / 2) + 0.5) / turns, u = i % 2 ? 0.4 : -0.3; return [band(t - 0.05, u), band(t + 0.05, u + 0.24)]; }), 0.9, shade(tint, 0.6)));
}
// Thorns, in pairs along a bough.
function thorns(bough, { n = 9, long = 9, tint = "#3d3227", from = 0.06, to = 0.96 } = {}) {
  const b = run(bough);
  return f(joined(times(n, (i) => {
    const t = from + ((to - from) * (i + 0.5)) / n, { at, dir } = P.along(b.pts, t), s = i % 2 ? 1 : -1, w = b.w[Math.round(t * (b.w.length - 1))] / 2, nx = -dir[1] * s, ny = dir[0] * s, root = [at[0] + nx * w * 0.8, at[1] + ny * w * 0.8];
    return [[root[0] - dir[0] * 1.9, root[1] - dir[1] * 1.9], [root[0] + nx * long + dir[0] * long * 0.5, root[1] + ny * long + dir[1] * long * 0.5], [root[0] + dir[0] * 1.9, root[1] + dir[1] * 1.9]];
  })), tint, false);
}

// ---- leaves, as outlines from a stalk at a to a tip at b ----
const cut = (a, b, half) => { const d = dist(a, b) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, on = ([t, s]) => [a[0] + ux * d * t - uy * d * s, a[1] + uy * d * t + ux * d * s]; return [a, ...half.map(on), b, ...half.map(([t, s]) => on([t, -s])).reverse()]; };
const LEAVES = {
  oak: (a, b) => cut(a, b, [[0.16, 0.1], [0.24, 0.23], [0.38, 0.16], [0.52, 0.32], [0.64, 0.2], [0.8, 0.26], [0.94, 0.12]]),
  orange: (a, b) => cut(a, b, [[0.22, 0.2], [0.5, 0.25], [0.78, 0.15]]),
  beech: (a, b) => cut(a, b, [[0.2, 0.2], [0.44, 0.29], [0.72, 0.19]]),
  ice: (a, b) => cut(a, b, [[0.34, 0.15]]),
  fire: (a, b) => { const d = dist(a, b), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, on = (t, s) => [a[0] + ux * d * t - uy * d * s, a[1] + uy * d * t + ux * d * s]; return [on(0, -0.2), on(0.3, -0.27), on(0.56, -0.1), on(0.8, -0.14), on(1, 0.1), on(0.76, 0.06), on(0.5, 0.24), on(0.24, 0.27), on(0, 0.18)]; },
};
// The same leaves for a bank of them, with fewer corners.
const SMALL = { ...LEAVES, oak: (a, b) => cut(a, b, [[0.26, 0.22], [0.42, 0.12], [0.62, 0.3], [0.86, 0.18]]), orange: (a, b) => cut(a, b, [[0.5, 0.24]]), beech: (a, b) => cut(a, b, [[0.45, 0.28]]) };
const vein = (a, b, w = 0.8, tint) => strokes([[lerp(a, b, 0.1), lerp(a, b, 0.86)]], w, tint);

// A bank of leaves: one mass with a lobed edge, and leaves that catch the light on it.
function clump(kind, x, y, rx, ry = rx * 0.8, { seed = 3, tone = 0, leaves = 1, size = 17 } = {}) {
  const rnd = dice(seed), { leaf } = KINDS[kind], turn = rnd(0, 6.3), round = Math.PI * (rx + ry), n = Math.max(7, Math.round(round / (size * 1.5)));
  const edge = times(n, (i) => {
    const at = (k, r) => { const a = turn + ((i + k) / n) * Math.PI * 2; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }, out = rnd(1.02, 1.14);
    return [at(0, 0.89), at(0.14, out - 0.05), at(0.36, out + 0.02), at(0.62, out + 0.02), at(0.86, out - 0.05)];
  }).flat();
  const many = Math.round((leaves * rx * ry) / (size * size * 0.62)), sets = [[], [], []];
  times(many, () => {
    const a = rnd(0, 6.3), r = Math.sqrt(rnd(0, 1)) * 0.94, px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r, lit = (y - py) / ry + (x - px) / rx * 0.7 + rnd(-0.6, 0.6), way = rnd(-2.6, -0.5) + (px > x ? 0.35 : -0.35), s = size * rnd(0.75, 1.1);
    sets[lit > 0.5 ? 2 : lit > -0.35 ? 1 : 0].push(SMALL[kind]([px, py], [px + Math.cos(way) * s, py + Math.sin(way) * s]));
  });
  const tint = (i) => leaf[Math.max(0, Math.min(3, i + tone))];
  return whole(group(K.shape(edge, "interior", tint(0)), sets.map((set, i) => set.length > 0 && f(joined(set), i ? tint(i) : shade(tint(0), 0.8), false))));
}
// Leaves in a ring round a face, two rows deep. Each row is one outline that runs round all its
// leaves, and one half of every leaf lies in shade. behind: the kind of the row at the back, for
// somebody whose father and mother are of two worlds.
function wreath(kind, x, y, r, { seed = 3, behind = kind, n = Math.round(r / 2.5) + 5, long = r * 0.38 + 6 } = {}) {
  const rnd = dice(seed);
  const row = (off, k, sort, tint, dark) => {
    const hot = sort === "fire", make = dark ? LEAVES[sort] : SMALL[sort];
    const all = times(n, (i) => {
      const a = ((i + off) / n) * 360 + rnd(-4, 4) - 90, rise = Math.max(0, Math.cos(K.rad(a + 90))), q = long * k * rnd(0.9, 1.1) * (hot ? 0.8 + 0.8 * rise : 1);
      return make(P.polar(x, y, r * 0.86, a), P.polar(x, y, r + q, a + (hot ? -Math.sin(K.rad(a + 90)) * 14 : rnd(-6, 6))));
    });
    const halves = all.map((q) => q.slice(0, Math.floor(q.length / 2) + 1));
    return group(K.shape(all.flat(), "interior", tint), dark && f(joined(halves), dark, false));
  };
  const back = KINDS[behind].leaf, front = KINDS[kind].leaf, hot = kind === "fire", mixed = behind !== kind;
  return whole(group(row(0.5, mixed ? 1.12 : 1, behind, back[mixed ? 1 : 0], mixed && back[0]), row(0, 0.76, kind, front[hot ? 1 : 2], front[hot ? 2 : 1])));
}

// ---- fire along a bough ----
// Tongues leave the bough on both sides and turn upward; what is left of the wood glows in its cracks.
function burning(bough, { seed = 4, high = 40, wide = 15, from = 0 } = {}) {
  const rnd = dice(seed), b = run(bough), total = b.pts.slice(1).reduce((s, p, i) => s + dist(p, b.pts[i]), 0);
  const tongues = (k, step, w) => times(Math.max(3, Math.round(total / step)), (i, m) => {
    const t = Math.min(0.97, from + ((1 - from) * (i + rnd(0.2, 0.8))) / m), { at, dir } = P.along(b.pts, t), s = i % 2 ? 1 : -1, half = b.w[Math.round(t * (b.w.length - 1))] / 2, out = [-dir[1] * s, dir[0] * s], h = high * k * rnd(0.7, 1.2) * (out[1] > 0.4 ? 0.7 : 1);
    const root = [at[0] + out[0] * half * 0.3, at[1] + out[1] * half * 0.3], way = [out[0] * 0.75, out[1] * 0.35 - 0.95], d = Math.hypot(...way), tip = [root[0] + (way[0] / d) * h, root[1] + (way[1] / d) * h - h * 0.12];
    return flick(root, tip, w * rnd(0.85, 1.2), s);
  });
  return {
    back: whole(group(tongues(1.35, 22, wide * 1.5).map((q) => F(q, OPAL.crimson)), tongues(1, 20, wide * 1.2).map((q) => f(q, OPAL.orange, false)), tongues(0.62, 24, wide * 0.75).map((q) => f(q, OPAL.gold, false)))),
    cracks: strokes(times(Math.round(total / 15), (i, m) => { const t = (i + 0.5) / m, { at, dir } = P.along(b.pts, t), w = b.w[Math.round(t * (b.w.length - 1))] * rnd(-0.26, 0.26); return [[at[0] - dir[1] * w - dir[0] * 9, at[1] + dir[0] * w - dir[1] * 9], [at[0] - dir[1] * w * 0.4 + dir[0] * 9, at[1] + dir[0] * w * 0.4 + dir[1] * 9]]; }), 3.2, OPAL.gold),
  };
}
// One tongue of fire from a broad root to a tip that turns aside.
const flick = (a, b, w, s = 1) => { const d = dist(a, b) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, on = (t, u) => [a[0] + ux * d * t - uy * w * u * s, a[1] + uy * d * t + ux * w * u * s]; return [on(-0.05, -0.45), on(0.25, -0.62), on(0.55, -0.2), on(0.78, -0.24), on(1, 0.24), on(0.72, 0.2), on(0.48, 0.5), on(0.2, 0.55), on(-0.05, 0.4)]; };

// ---- ice ----
// A limb of ice has edges, not bark: it is broken into planes that take the light differently.
function frozen(boughs, { seed = 5 } = {}) {
  const rnd = dice(seed), { wood, dark, light } = KINDS.ice;
  const all = boughs.map(({ line, w: [a, b] }) => { const n = line.length - 1; return { pts: line, w: line.map((_, i) => b + (a - b) * (1 - i / n) ** 0.9) }; });
  const hard = (points, tint) => K.shape(points, "interior", tint);
  return group(all.map((b) => hard(limb(b.pts, b.w), wood)), all.map((b) => f(limb(b.pts, b.w.map((w) => Math.max(0.5, w - 1.3))), wood, false)),
    all.map((b) => { const s = lee(b); return [f(strip(b, 0.46 * s, 0.1 * s), dark, false), f(strip(b, -0.44 * s, -0.2 * s), light, false),
      b.pts.slice(1).map((p, i) => { const q = b.pts[i], w = b.w[i] * 0.42, u = lerp(q, p, rnd(0.1, 0.35)), v = lerp(q, p, rnd(0.6, 0.95)); return w > 3 && f([[u[0] - w * 0.5, u[1]], [v[0], v[1] - w * 0.2], [u[0] + w * rnd(0.4, 0.8), u[1] + w * 0.5]], rnd(0, 1) > 0.5 ? "#dff0f6" : "#93bbd3", false); })]; }));
}
// Icicles from the lower edge of a bough.
function drips(bough, { n = 8, long = [10, 26], seed = 3, w = 4.4, from = 0.1, to = 0.95 } = {}) {
  const rnd = dice(seed), { line, w: [a, b] } = bough;
  const all = times(n, (i) => {
    const t = from + ((to - from) * (i + rnd(0.2, 0.8))) / n, { at, dir } = P.along(line, t), s = dir[0] > 0 ? 1 : -1, half = (b + (a - b) * (1 - t) ** 0.9) * 0.44, x = at[0] - dir[1] * half * s, y = at[1] + dir[0] * half * s, h = rnd(...long), k = w * rnd(0.8, 1.3);
    return [[x - k, y - 2], [x + k, y - 2], [x + rnd(-1, 1), y + h]];
  }), wider = all.map(([p, q, r]) => [[p[0] - 1, p[1]], [q[0] + 1, q[1]], [r[0], r[1] + 3]]);
  return group(f(joined(wider), "#2c5273", false), f(joined(all), "#d3e9f1", false), f(joined(all.map(([p, q, r]) => [lerp(p, q, 0.55), q, r])), "#8fbad4", false));
}
// Frost that stands off a twig like the barbs of a feather.
function rime(line, w, { n = 7, long = 20, seed = 2, tint = "#d3e9f1" } = {}) {
  const rnd = dice(seed), side = (s) => times(n, (i) => { const t = 0.14 + (0.86 * (i + (s > 0 ? 0.5 : 0.1))) / n, { at, dir } = P.along(line, t), h = long * (1.15 - t * 0.75) * rnd(0.8, 1.15), a = Math.atan2(dir[1], dir[0]) + s * 0.85; return cut(at, [at[0] + Math.cos(a) * h, at[1] + Math.sin(a) * h], [[0.4, 0.13]]); });
  return group([1, -1].map((s) => side(s).map((q) => f(q, s > 0 ? tint : "#a8cfe2", false))), K.shape(limb(line, line.map((_, i) => Math.max(1, w * (1 - (i / line.length) * 0.8)))), "interior", "#eff8fb"));
}

module.exports = { whole, flick, F, f, l, KINDS, LEAVES, SMALL, run, strip, timber, sawn, lashing, thorns, clump, wreath, vein, burning, frozen, drips, rime, cut };
