// The strings of The Past Comes Last. Each is stretched from an old event, on the upper line, to
// the thing or the hand on the lower line by which Bax hears of it. What came first is told last,
// so they cross like the strings of a harp turned over. Shapes and positions only.
//
// Three red cords are twisted of two strands: they belong to the twins. The rest are single. A
// string is whole where the letters leave no doubt, and broken where there is only hearsay.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, cut } = require("./common");
const { group, times, dist } = K;
const { facet, joined, lerp } = P;

const RED = { bright: "#f0465a", deep: "#6a0f20" }, PALE = "#f0e2bf", THREAD = "#bfb08e", W = { cord: 14, string: 3.4 }, DARK = 2.6;
// Along the line from a to b: t units on, and s units to the side.
const frame = (a, b) => { const l = dist(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { l, on: (t, s = 0) => [a[0] + u[0] * t - u[1] * s, a[1] + u[1] * t + u[0] * s] }; };
const meet = ([a, b], [c, d]) => {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], z = r[0] * s[1] - r[1] * s[0], q = [c[0] - a[0], c[1] - a[1]];
  const t = (q[0] * s[1] - q[1] * s[0]) / z, u = (q[0] * r[1] - q[1] * r[0]) / z;
  return z && t > 0 && t < 1 && u > 0 && u < 1 ? { t, u, sin: Math.abs(z) / (Math.hypot(...r) * Math.hypot(...s)) } : null;
};

// Two strands laid round each other: slanted turns of the dark one over the bright one. In ink, red
// is a middle grey, so the tone is set by hand: light of its own colour on the bright strand, and a
// bed of shade under the cord. In colour neither shows. The single strings are dull for the same end.
function cord(a, b, [from, to] = [0, dist(a, b)], bed = 3, dark = from) {
  const { l, on } = frame(a, b), w = W.cord / 2, n = Math.max(1, Math.round(l / 17)), step = l / n, room = [on(from, -w), on(to, -w), on(to, w), on(from, w)];
  const turns = times(n + 1, (i) => (i - 0.5) * step).filter((t) => t + step * 1.1 > from && t - step * 0.1 < to);
  return group(shaded([on(dark, -w - 3.4), on(to, -w - 3.4), on(to, w + 3.4), on(dark, w + 3.4)], bed), facet(room, RED.bright, false), lit(room, 3),
    facet(joined(turns.map((t) => cut([on(t - step * 0.08, w), on(t + step * 0.36, w), on(t + step * 1.08, -w), on(t + step * 0.64, -w)], room)).filter((t) => t.length > 2)), RED.deep, false));
}
const lit = (points, n = 1) => times(n, () => K.shape(points, "glow", RED.bright));
const shaded = (points, n = 1) => times(n, () => K.shape(points, "shade"));
const single = (a, b, w = W.string) => { const { l, on } = frame(a, b), line = [on(0, -w / 2), on(l, -w / 2), on(l, w / 2), on(0, w / 2)]; return facet(line, THREAD, false); };
function broken(runs, whole, { on: long = 13, off = 9, w = W.string, tint = THREAD } = {}) {
  // The dashes keep their places along the whole string, whatever passes over it.
  const { l, on } = frame(...whole), n = Math.round((l + off) / (long + off)), step = (l + off) / n, rings = [];
  for (let i = 0; i < n; i++) for (const [from, to] of runs) { const a = Math.max(from, i * step), b = Math.min(to, i * step + step - off); if (b - a > 4) rings.push([on(a, -w / 2), on(b, -w / 2), on(b, w / 2), on(a, w / 2)]); }
  return facet(joined(rings), tint, false);
}

// A loose string: the points that it hangs by, and the soft line through them.
const hung = (s) => K.smooth([s.from, ...s.by, s.to], 24);

// What is left of a string of length l beside the places where another hides it.
const clear = (hidden, l) => { const runs = []; let start = 0; for (const [a, b] of [...hidden].sort((p, q) => p[0] - q[0])) { if (a > start) runs.push([start, a]); start = Math.max(start, b); } return l > start ? [...runs, [start, l]] : runs; };

/**
 * strings: [{ id, from, to, twins, sure, by }] from left to right as they hang from the upper line.
 * Gives { id: { whole, gap, over } }. Paint every whole string first, and then what passes over
 * another with the dark gap round it, so that an eye never loses the string that it follows. The gap
 * belongs to no tour, or it would stand as a black mark on a plate that steps back. The cords and the
 * strings pass over each other by turns, as in a weave, and hearsay passes under what is sure. One
 * that hangs loose, by the points that it names, lies under all the rest. Paint it first.
 */
function strung(all) {
  const strings = all.filter((s) => !s.by), loose = all.filter((s) => s.by).map((s) => ({ ...s, line: hung(s) }));
  const over = strings.map(() => []), under = strings.map(() => []), wide = (s) => (s.twins ? W.cord : W.string) / 2;
  strings.forEach((s, i) => strings.slice(i + 1).forEach((o, d) => {
    const j = i + 1 + d, x = meet([s.from, s.to], [o.from, o.to]);
    if (!x) return;
    const first = !s.twins && !o.twins && s.sure !== o.sure ? s.sure : (i + j) % 2 === 0, [high, low] = first ? [s, o] : [o, s], l = dist(high.from, high.to), at = (first ? x.t : x.u) * l;
    const r = (wide(low) + (wide(high) + DARK) * Math.sqrt(1 - x.sin ** 2)) / x.sin + 1.5;
    over[first ? i : j].push([Math.max(0, at - r), Math.min(l, at + r)]);
    const below = (first ? x.u : x.t) * dist(low.from, low.to), hidden = (wide(high) + DARK + wide(low) * Math.sqrt(1 - x.sin ** 2)) / x.sin;
    under[first ? j : i].push([below - hidden, below + hidden]);
  }));
  for (const { line } of loose) line.slice(1).forEach((p, n) => strings.forEach((s, i) => {
    const x = meet([s.from, s.to], [line[n], p]), l = dist(s.from, s.to);
    if (x) { const r = (W.string / 2 + (wide(s) + DARK) * Math.sqrt(1 - x.sin ** 2)) / x.sin + 1.5; over[i].push([Math.max(0, x.t * l - r), Math.min(l, x.t * l + r)]); }
  }));
  const knot = ([x, y], twins) => [facet(P.circle(x, y, twins ? 8.4 : 5, 12), NIGHT.sky[0]), facet(P.circle(x, y, twins ? 6 : 3.4, 10), twins ? RED.bright : PALE)];
  return Object.fromEntries([...loose.map((s) => { const ring = P.limb(s.line, W.string); return [s.id, { whole: facet(ring, THREAD, false), over: group(knot(s.line[0]), knot(s.to)) }]; }), ...strings.map((s, i) => {
    const { l, on } = frame(s.from, s.to), runs = [], w = wide(s) + DARK;
    for (const [a, b] of over[i].sort((p, q) => p[0] - q[0])) { const last = runs[runs.length - 1]; if (last && a < last[1] + 6) last[1] = Math.max(last[1], b); else runs.push([a, b]); }
    const line = (some, bed) => (s.sure ? some.map(([a, b]) => (s.twins ? cord(s.from, s.to, [a, b], bed, Math.max(a, 10)) : single(on(a), on(b)))) : broken(some, [s.from, s.to]));
    return [s.id, { whole: group(line(s.sure ? [[0, l]] : clear(under[i], l))), gap: group(runs.map(([a, b]) => facet([on(a, -w), on(b, -w), on(b, w), on(a, w)], s.twins ? "#08080a" : NIGHT.sky[1], false))), over: group(runs.length > 0 && line(runs.map(([a, b]) => [Math.max(0, a - 1.6), Math.min(l, b + 1.6)]), 1), knot(s.to, s.twins)) }];
  })]);
}

module.exports = { strung, hung, cord, lit, single, broken, RED, PALE, THREAD };
