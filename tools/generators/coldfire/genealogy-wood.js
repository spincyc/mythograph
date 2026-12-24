// The wood of "One Is Always Left": black boughs with one side in the light, sawn faces, the stroke of the blade, and the
// little that is still green. The fire of the mountain lights one side of the tree and the blade the other.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { TINT, mix } = require("./cast");
const { group, times, dice, dist } = K;
const { pen, strokes, lerp } = P;
const { COLD } = TINT;

const f = (pts, t) => P.facet(pts, t);
const flat = (pts, t) => P.facet(pts, t, false);
const l = (pts, w, tint, press = [0.3, 0.3]) => pen(pts, w, { tint, press });

const BARK = { black: "#120f15", dark: "#1d1820", ember: "#8a432c", glow: "#c96a35", cold: "#3d6c98" };
const CUT = { face: "#ecd3a0", ring: "#b07c42", heart: "#7a4a26" };
const FIRE = [1090, 420], BLADE = [180, 610];

// A bough is { line, w: [root, tip] }. run gives its points and its width at each.
const run = ({ line, w: [a, b], power = 0.8, seed = 3, knots = 0.06, step = 20 }) => {
  const pts = K.smooth(line, step), rnd = dice(seed), n = pts.length - 1;
  return { pts, w: pts.map((_, i) => (b + (a - b) * (1 - i / n) ** power) * (1 + (i && i < n ? rnd(-knots, knots) : 0))) };
};
const side = ({ pts, w }, s) => { const n = pts.length - 1; return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], d = dist(a, b) || 1; return [p[0] - ((b[1] - a[1]) / d) * w[i] * s, p[1] + ((b[0] - a[0]) / d) * w[i] * s]; }); };
// The strip of a bough that faces a light at from, thin where the bough turns away.
function lit(b, from, tint, { deep = 0.26, reach = 1e9 } = {}) {
  const n = b.pts.length - 1, face = b.pts.map((p, i) => { const a = b.pts[Math.max(0, i - 1)], c = b.pts[Math.min(n, i + 1)], d = dist(a, c) || 1, to = dist(p, from) || 1; return ((-(c[1] - a[1]) / d) * (from[0] - p[0]) + ((c[0] - a[0]) / d) * (from[1] - p[1])) / to; });
  const parts = [];
  for (const s of [1, -1]) {
    const edge = side(b, 0.47 * s); let on = [];
    const close = () => { if (on.length > 2) { const inner = on.map((i, k) => lerp(edge[i], b.pts[i], Math.min(1, deep * 2 * Math.max(0.05, face[i] * s) * (k && k < on.length - 1 ? 1 : 0.05)))); parts.push(f([...on.map((i) => edge[i]), ...inner.reverse()], tint)); } on = []; };
    b.pts.forEach((p, i) => { if (face[i] * s > 0.12 && dist(p, from) < reach) on.push(i); else close(); });
    close();
  }
  return parts;
}
function timber(boughs, { tint = BARK.black, fire = BARK.ember, cold = BARK.cold, coldReach = 330, grain = 1, seed = 5 } = {}) {
  const all = boughs.map((b, i) => ({ ...run({ seed: seed + i, ...b }), fire: b.fire }));
  return grown(all, { tint, fire, cold, coldReach, grain, seed });
}
function grown(all, { tint = BARK.black, fire = BARK.ember, cold = BARK.cold, coldReach = 330, grain = 0, seed = 5 } = {}) {
  const rnd = dice(seed);
  return group(all.map((b) => f(P.limb(b.pts, b.w), tint)), all.map((b) => [fire && b.fire !== false && lit(b, FIRE, fire), cold && lit(b, BLADE, cold, { deep: 0.2, reach: coldReach })]),
    grain > 0 && all.filter((b) => b.w[0] > 14).map((b) => times(Math.round((grain * b.pts.length * b.w[0]) / 90), () => { const n = b.pts.length - 1, i = Math.floor(rnd(0, n * 0.75)), k = Math.min(n, i + Math.round(rnd(2, 4))), u = rnd(-0.3, 0.3), line = side({ pts: b.pts.slice(i, k + 1), w: b.w.slice(i, k + 1) }, u); return line.length > 2 && l(line, rnd(1.4, 2.4), "#2f2730", [0.1, 0.1]); })));
}
// A sawn face, seen a little from the side: rings of the years, and the cold still on its edge.
const sawn = (x, y, r, turn, { cold = true, flatness = 0.5, tint = CUT.face } = {}) => K.place(group(cold && f(P.ellipse(0, 0, r * flatness + 2.4, r + 2.4, 12), COLD.light), f(P.ellipse(0, 0, r * flatness, r, 12), tint),
  r > 9 && pen([...K.ring(0, 0, r * flatness * 0.66, r * 0.68, 12), [r * flatness * 0.66, 0]], Math.max(1, r * 0.07), { tint: CUT.ring, press: [1, 1] }), r > 16 && pen([...K.ring(0, 0, r * flatness * 0.38, r * 0.38, 10), [r * flatness * 0.38, 0]], Math.max(1, r * 0.06), { tint: CUT.ring, press: [1, 1] }), f(P.ellipse(0, 0, r * flatness * 0.16, r * 0.16, 6), CUT.heart)), x, y, { turn });
// A short stub and its face. From a, towards b.
const stub = (a, b, w, options = {}) => { const turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; return group(timber([{ line: [a, lerp(a, b, 0.5), b], w: [w * 1.35, w], step: 9 }], { grain: 0, ...options }), sawn(b[0], b[1], w / 2, turn, options)); };

// ---- what grows ----
const LEAF = { dark: "#2f6a3f", mid: "#4f9a50", light: "#9ccf6a" }, DRY = { dark: "#55423a", mid: "#7c6150", light: "#a68a6c" };
const leaf = (x, y, a, s) => { const c = Math.cos(a) * s, d = Math.sin(a) * s, at = (t, w) => [x + c * t - d * w, y + d * t + c * w]; return [[x, y], at(0.28, 0.2), at(0.6, 0.2), [x + c, y + d], at(0.6, -0.2), at(0.28, -0.2)]; };
// Leaves about a list of [x, y, angle, size], light on one half of them.
const leaves = (list, tint = LEAF) => { const all = list.map(([x, y, a, s]) => leaf(x, y, a, s)); return group(flat(P.joined(all), tint.mid), flat(P.joined(all.map((q) => q.slice(0, 4))), tint.dark), flat(P.joined(all.filter((_, i) => i % 3 === 0)), tint.light)); };
// Flowers of Earth: five round petals and a heart.
const petals = (x, y, r, turn = 0) => P.joined(times(5, (i) => { const a = K.rad(turn + i * 72); return P.circle(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.46, 7); }));
const flowers = (list, tints = ["#fbf3ea", "#f3b6c0"]) => group(list.map(([x, y, r], i) => flat(petals(x, y, r, i * 23), tints[i % 2])), flat(P.joined(list.map(([x, y, r]) => P.circle(x, y, r * 0.3, 6))), "#e6a93c"));

module.exports = { f, flat, l, mix, BARK, CUT, FIRE, BLADE, LEAF, DRY, COLD, run, side, lit, timber, grown, sawn, stub, leaf, leaves, flowers, strokes, lerp };
