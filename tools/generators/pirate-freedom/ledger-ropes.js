// The ropes of Loose Ends: how a rope is laid, how it hangs, and how it ends.
//
// ledger.js says from which pin to which pin a rope runs and how it ends, both from the
// records. This file knows only shapes: the course a rope takes between its two pins.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { dice, dist, smooth, ribbon, times } = K;
const { facet, pen, shadow, strokes, joined } = P;

const INK = "#2b1d16", HEMP = "#c39a62", HEMP_LIT = "#ecd2a0", HEMP_DIM = "#8a6238";
const RED = "#d5452a", RED_LIT = "#f58d68", RED_DIM = "#8f2517";
const TWINE = "#fbf3dc";
// Ink has no red. There a loose end turns white, with an edge of black: light is printed as
// white, and the bare pen as black. On parchment the same light only warms the red a little.
const EMBER = "#f2502c";
const aglow = (points) => K.shape(points, "glow", EMBER), edged = (points) => K.shape(points, "pen");
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ── A line and its length ──
const measure = (line) => line.reduce((run, p, i) => [...run, i ? run[i - 1] + dist(line[i - 1], p) : 0], []);
// The stretch of a line between two lengths, with its ends cut clean.
function stretch(line, run, from, to) {
  const at = (s) => { let i = 1; while (i < line.length - 1 && run[i] < s) i++; return P.lerp(line[i - 1], line[i], (s - run[i - 1]) / (run[i] - run[i - 1] || 1)); };
  return [at(from), ...line.filter((_, i) => run[i] > from + 0.5 && run[i] < to - 0.5), at(to)];
}
// Fewer points where a soft outline carries the curve, and more where it bends.
function thin(line, gap) {
  const out = [line[0]], turnOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  let from = turnOf(line[0], line[1] || line[0]);
  line.slice(1, -1).forEach((p, i) => {
    const now = turnOf(p, line[i + 2]), bend = Math.abs(Math.atan2(Math.sin(now - from), Math.cos(now - from))), far = dist(out.at(-1), p);
    if (far >= gap || (bend > 0.2 && far > 7)) { out.push(p); from = now; }
  });
  if (out.length > 1 && dist(out.at(-1), line.at(-1)) < 6) out.pop();
  return [...out, line.at(-1)];
}
const normal = (a, b) => { const l = dist(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
const moved = (line, d) => line.map((p, i) => { const [nx, ny] = normal(line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]); return [p[0] + nx * d, p[1] + ny * d]; });

// ── The lay of a rope: dark edge, body, light and shade along it, and the turns of its strands ──
// The turns are one saw whose back lies on the dark edge below the rope.
function turnsOf(fine, run, w, down) {
  const total = run.at(-1), great = w > 9, step = great ? w * 0.86 : w * 1.25, lean = great ? 0.5 : 0.62, wide = great ? 2.1 : 1.6;
  const on = (s, d) => { const a = stretch(fine, run, Math.max(0, s - 1), Math.min(total, s + 1)), [nx, ny] = normal(a[0], a.at(-1)); return [a[0][0] + nx * d * down, a[0][1] + ny * d * down]; };
  const teeth = times(Math.max(1, Math.floor((total - step) / step)), (i) => { const s = step * (i + 0.6); return [on(s, w * 0.5), on(Math.min(total - 1, s + w * lean), -w * 0.42), on(Math.min(total - 1, s + wide), w * 0.5)]; });
  return [...teeth.flat(), ...teeth.filter((_, i) => i % (great ? 2 : 3) === 0).map(([a]) => a).reverse()];
}
function laid(line, w, tint = HEMP, { lit = HEMP_LIT, dim = HEMP_DIM, edge = true, over = [], side = line.at(-1)[0] >= line[0][0] ? 1 : -1 } = {}) {
  const fine = smooth(line, 5), run = measure(fine), gap = w > 9 ? 30 : 26, body = thin(fine, gap);
  // Below a rope is always the side that lies in shade.
  const down = (d) => moved(body, d * side);
  return [
    edge && facet(ribbon(body, w + 2.6), INK), facet(ribbon(body, w), tint), over,
    w > 9 && facet(ribbon(down(w * 0.29), w * 0.38), dim), w > 9 && facet(ribbon(down(-w * 0.24), w * 0.2), lit),
    run.at(-1) > w * 1.5 && facet(turnsOf(fine, run, w, side), mix(dim, INK, w > 9 ? 0.4 : 0.15), false),
  ];
}
const shadeOf = (line, w, [dx, dy]) => shadow(ribbon(thin(smooth(line, 5), 34).map(([x, y]) => [x + dx, y + dy]), w));

// ── How a rope ends ──
// The strands come apart, the outer ones first, and each goes its own way in the wind.
function fray(at, turn, w, { seed = 3, long = w > 9 ? w * 4.2 : w * 5, tint = RED, lit = RED_LIT, dim = RED_DIM, spread = 40, edge = false } = {}) {
  const rnd = dice(seed), n = w > 9 ? 11 : 9;
  const hair = (i, wide, l) => {
    const k = (2 * i) / (n - 1) - 1, a = turn + k * spread + rnd(-5, 5), side = Math.max(-1, Math.min(1, k * 1.4)), curl = side * rnd(14, 44), root = P.polar(at[0], at[1], w * 0.36 * k, turn + 90);
    const mid = P.polar(root[0], root[1], l * 0.5, a - side * 12), tip = P.polar(mid[0], mid[1], l * 0.55, a + curl);
    return { way: [P.polar(root[0], root[1], -w * 0.4, turn), root, mid, tip], wide };
  };
  // Broad at the rope and pointed at the tip, in as few points as the curve needs.
  const stroke = ({ way: [back, root, mid, tip], wide }, more = 0) => { const run = smooth([root, mid, tip], long / (w > 9 ? 9 : 5)), all = [back, ...run]; return P.limb(all, all.map((_, i) => (wide + more) * (i < 2 ? 1 : 1 - (0.88 * (i - 1)) / (run.length - 1)))); };
  const strands = times(n, (i) => hair(i, w > 9 ? 4.8 : 3.1, long * rnd(0.72, 1.06))), bright = w > 9 ? times(4, (i) => hair(1.4 + i * 2.6, 2, long * rnd(0.8, 1.15))) : [];
  const inked = (list, colour) => list.length && facet(joined(list.map((h) => stroke(h))), colour, false);
  return [
    edge && edged(joined(strands.map((h) => stroke(h, w > 9 ? 1.8 : 1.3)))),
    inked(strands.filter((_, i) => i % 3 !== 1), tint), inked(strands.filter((_, i) => i % 3 === 1), dim),
    inked(bright, lit),
  ];
}

// A rope that is loose: hemp from its pin, red where nobody holds it.
function loose(line, w, { red, seed }) {
  const fine = smooth(line, 5), run = measure(fine), total = run.at(-1), from = total - Math.min(red, total * 0.62), blend = w > 9 ? 44 : 22, end = fine.at(-1), before = fine.at(-4);
  const side = end[0] >= fine[0][0] ? 1 : -1, bit = (a, b) => stretch(fine, run, a, b);
  const hues = w > 9 ? [0.18, 0.4, 0.62, 0.84] : [0.34, 0.7], each = blend / hues.length;
  const steps = hues.map((t, i) => { const part = bit(from + each * i, from + each * (i + 1) + 1), body = mix(HEMP, RED, t); return w > 9 ? laid(part, w, body, { edge: false, side, lit: mix(HEMP_LIT, RED_LIT, t), dim: mix(HEMP_DIM, RED_DIM, t) }) : facet(ribbon(part, w), body, false); });
  const over = times(3, (i) => aglow(ribbon(thin(bit(from + (blend * (i + 0.5)) / 3, total), 16), w - 0.4)));
  return {
    fray: fray(end, (Math.atan2(end[1] - before[1], end[0] - before[0]) * 180) / Math.PI, w, { seed, edge: true }), rope: laid(bit(0, from + 2), w, HEMP, { side }),
    open: [edged(ribbon(thin(bit(from, total), 12), w + 2.6)), steps, laid(bit(from + blend, total), w, RED, { side, edge: false, over, lit: RED_LIT, dim: RED_DIM })],
  };
}
// A rope that is worn through short of its second pin. One yarn still holds.
function chafed(line, w, { seed, gap = 34 }) {
  const fine = smooth(line, 5), run = measure(fine), total = run.at(-1), cut = stretch(fine, run, 0, total - gap), end = cut.at(-1), before = cut.at(-3), yarn = stretch(fine, run, total - gap - 4, total);
  return {
    fray: fray(end, (Math.atan2(end[1] - before[1], end[0] - before[0]) * 180) / Math.PI, w, { seed, long: w * 1.7, tint: HEMP, lit: HEMP_LIT, dim: HEMP_DIM, spread: 44 }),
    yarn: [facet(ribbon(thin(yarn, 12), 5.2), INK), facet(ribbon(thin(yarn, 12), 3), HEMP_LIT)], rope: laid(cut, w),
  };
}
// One turn about a pin, seen from the front.
const turn = ([x, y], w, half = 5.4 + w * 0.42) => laid([[x - half, y + w * 0.16], [x, y - w * 0.04], [x + half, y - w * 0.24]], w * 0.9);
// A clue on a rope: a few turns of pale twine.
function twine(line, x, w) {
  const fine = smooth(line, 5), run = measure(fine), i = fine.reduce((best, p, k) => (Math.abs(p[0] - x) < Math.abs(fine[best][0] - x) ? k : best), 0), half = w > 9 ? 5 : 3.4, bit = stretch(fine, run, Math.max(0, run[i] - half), Math.min(run.at(-1), run[i] + half));
  const [a, b] = [bit[0], bit.at(-1)], on = (t) => P.lerp(a, b, t), [nx, ny] = normal(a, b), h = w / 2 + 1.4, seam = (t) => { const p = on(t); return [[p[0] - nx * h, p[1] - ny * h], [p[0] + nx * h, p[1] + ny * h]]; };
  return [facet(ribbon([a, b], w + 4.6), INK, false), facet(ribbon([on(0.13), on(0.87)], w + 2.4), TWINE, false), strokes([seam(0.38), seam(0.63)], 1.2, "#a98d62")];
}

module.exports = { INK, HEMP, HEMP_LIT, HEMP_DIM, RED, RED_LIT, RED_DIM, mix, measure, stretch, moved, thin, laid, shadeOf, loose, chafed, turn, twine, fray };
