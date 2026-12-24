// The paper of the family tree: people cut out of a letter, the strips that join them, and the
// signs that lie on the strips. Shapes only; what they mean is said in the key.
//
// Whoever is kin is cut from writing paper. Twins are one cut in a folded sheet, so they are
// never drawn as two pieces. A strip of the same letter runs from parents to children.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { ICE, NIGHT, OPAL, script } = require("./common");
const { group, times, dice, dist } = K;
const { facet, pen, lerp, limb, strokes } = P;

const flat = (pts, tint) => facet(pts, tint, false);
const LAMP = "#f2c65a", BLOOD = "#d8324a", GOLD = "#e8bf52";

// ---- the scissors ----
// The outline that lies margin away from everything in the parts: where somebody would cut.
// A field of distances is laid over them, and the line is followed through it.
function cutOut(parts, margin, { step = 3, slack = 1.2 } = {}) {
  const rings = group(parts).structures.filter((s) => !["glow", "pen"].includes(s.kind) && s.points.length > 2).map((s) => s.points), xs = rings.flat().map((p) => p[0]), ys = rings.flat().map((p) => p[1]);
  const x0 = Math.min(...xs) - margin - 2 * step, y0 = Math.min(...ys) - margin - 2 * step, nx = Math.ceil((Math.max(...xs) + margin + 2 * step - x0) / step) + 1, ny = Math.ceil((Math.max(...ys) + margin + 2 * step - y0) / step) + 1;
  const field = new Float64Array(nx * ny).fill(margin + step), reach = Math.ceil((margin + step) / step) + 1;
  for (const ring of rings) {
    // Along every edge, its neighbours; inside the ring, nothing is far.
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
      const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - x0) / step) - reach), i1 = Math.min(nx - 1, Math.ceil((Math.max(a[0], b[0]) - x0) / step) + reach), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - y0) / step) - reach), j1 = Math.min(ny - 1, Math.ceil((Math.max(a[1], b[1]) - y0) / step) + reach);
      for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
        const px = x0 + k * step, py = y0 + j * step, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2)), d = Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t);
        if (d < field[j * nx + k]) field[j * nx + k] = d;
      }
    });
    for (let j = 0; j < ny; j++) {
      const y = y0 + j * step, hits = [];
      ring.forEach(([ax, ay], i) => { const [bx, by] = ring[(i + 1) % ring.length]; if (ay > y !== by > y) hits.push(ax + ((bx - ax) * (y - ay)) / (by - ay)); });
      hits.sort((a, b) => a - b);
      for (let h = 0; h + 1 < hits.length; h += 2) for (let k = Math.ceil((hits[h] - x0) / step); x0 + k * step <= hits[h + 1]; k++) field[j * nx + k] = 0;
    }
  }
  const at = (k, j) => field[j * nx + k] - margin, next = new Map(), key = (p) => p.map((v) => v.toFixed(3)).join();
  const on = (k, j, m, n) => { if (m < k || n < j) return on(m, n, k, j); const u = at(k, j), v = at(m, n), t = u / (u - v); return [x0 + (k + (m - k) * t) * step, y0 + (j + (n - j) * t) * step]; };
  for (let j = 0; j + 1 < ny; j++) for (let k = 0; k + 1 < nx; k++) {
    const c = [[k, j], [k + 1, j], [k + 1, j + 1], [k, j + 1]], sign = c.map(([a, b]) => at(a, b) < 0), ways = [];
    c.forEach((a, i) => { const b = c[(i + 1) % 4]; if (sign[i] !== sign[(i + 1) % 4]) ways.push([sign[i], on(...a, ...b)]); });
    const outs = ways.filter((w) => w[0]), ins = ways.filter((w) => !w[0]);
    outs.forEach(([, p], i) => { const q = ins[i][1]; if (key(p) !== key(q)) next.set(key(p), [p, q]); });
  }
  const loops = [];
  while (next.size) { const loop = []; let k = next.keys().next().value; while (next.has(k)) { const [p, q] = next.get(k); next.delete(k); loop.push(p); k = key(q); } loops.push(loop); }
  const area = (l) => Math.abs(l.reduce((s, [x, y], i) => { const [a, b] = l[(i + 1) % l.length]; return s + x * b - a * y; }, 0) / 2);
  return loops.filter((l) => area(l) > 260).sort((a, b) => area(b) - area(a)).map((l) => thinned(l, slack));
}
// Points that a straight line can do without are left out (Douglas and Peucker).
function thinned(loop, slack) {
  const far = loop.reduce((b, p, i) => (dist(p, loop[0]) > dist(loop[b], loop[0]) ? i : b), 0), run = (pts) => {
    if (pts.length < 3) return pts;
    const [a, b] = [pts[0], pts.at(-1)], l = dist(a, b) || 1, off = pts.map((p) => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l), m = off.reduce((k, v, i) => (v > off[k] ? i : k), 0);
    return off[m] <= slack ? [a, b] : [...run(pts.slice(0, m + 1)).slice(0, -1), ...run(pts.slice(m))];
  };
  return [...run(loop.slice(0, far + 1)).slice(0, -1), ...run([...loop.slice(far), loop[0]]).slice(0, -1)];
}
// Somebody small needs neither buttons nor lashes: what would be a speck is left out, and so
// are points that nobody would miss.
// Two neighbours of one tint would be painted as one, with a hole where they overlap, so every
// second one gets a tint that no eye can tell from the first.
const parted = (list) => { list.forEach((s, i) => { const last = list[i - 1]; if (last && last.tint === s.tint && /^#/.test(s.tint)) list[i] = { ...s, tint: s.tint.slice(0, 6) + (parseInt(s.tint[6], 16) ^ 1).toString(16) }; }); return list; };
const slight = (part, speck = 1.7, slack = 0.22) => { const g = group(part); return { ...g, structures: parted(g.structures.filter((s) => { const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) > speck; }).map((s) => (s.points.length > 6 && s.points.length < 50 ? { ...s, points: thinned(s.points, slack) } : s))) }; };
const half = (ring, x, side) => { const out = []; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], a = (p[0] - x) * side >= 0, b = (q[0] - x) * side >= 0; if (a) out.push(p); if (a !== b) out.push(lerp(p, q, (x - p[0]) / (q[0] - p[0]))); }); return out; };

/**
 * People cut from paper. parts are the figures in their places.
 * fold: the x at which the sheet was folded. other: true gives the opal's edge.
 * over: more shapes that the scissors go round but nobody sees.
 * stand: [x0, x1, y, height] of the strip under their feet, which is one piece with them.
 * stock: the colors of the paper, its shaded side and its edge.
 */
function paper(parts, { margin = 8, fold, other = false, over = [], stand, stock = ICE } = {}) {
  // The foot is folded up into a flap, and the names stand on the flap.
  const flap = stand && [[stand[0] + 5, stand[2] + 2], [stand[1] - 5, stand[2] + 2], [stand[1] - 6, stand[2] + stand[3] - 3.4], [stand[0] + 6, stand[2] + stand[3] - 3.4]];
  const foot = stand && flat(K.box(stand[0] + margin, stand[2] + margin * 0.6, stand[1] - stand[0] - 2 * margin, stand[3] - margin * 1.6), stock.paper);
  const [body, ...holes] = cutOut([parts, over, foot], margin), inked = group(parts).structures.length ? cutOut([parts], 1.3, { step: 2.2, slack: 0.9 }) : [], rough = thinned(body, 1.8), put = (dx, dy, t) => facet(rough.map(([x, y]) => [x + dx, y + dy]), t);
  return group(
    put(3.4, 5, NIGHT.sky[0]), other && [thorns(body), put(-3, -1.8, OPAL.green), put(3, 1.8, OPAL.red)],
    facet(body, stock.paper), fold !== undefined && flat(half(body, fold, 1), stock.crease), holes.filter((h) => h.length > 4).map((h) => facet(h, NIGHT.sky[1])),
    flap && [flat(flap, stock.crease), flat([[flap[0][0], flap[0][1] + 0.6], [flap[1][0], flap[1][1] + 0.6], [flap[1][0] - 1, flap[1][1] - 1.4], [flap[0][0] + 1, flap[0][1] - 1.4]], stock.edge)], fold !== undefined && creased(body, fold), inked.map((r) => facet(r, "#8f8267")), parts);
}
// Whoever is not of this world has an edge that throws out sparks, as the windows of the house
// do. They tell it also where the opal's colors are lost.
function thorns(ring, { gap = 18, long = 9.5, seed = 5 } = {}) {
  const rnd = dice(seed), c = [...ring, ring[0]], l = c.slice(1).reduce((s, p, i) => s + dist(c[i], p), 0), n = Math.round(l / gap), turn = ring.reduce((s, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return s + x * b - a * y; }, 0) > 0 ? 1 : -1, sets = [[], []];
  times(n, (i) => { const { at: [x, y], dir: [u, v] } = P.along(c, (i + rnd(0.2, 0.8)) / n), o = [v * turn, -u * turn], h = long * (i % 3 ? rnd(0.55, 0.8) : rnd(1, 1.35)); sets[o[0] * 0.55 + o[1] < 0 ? 0 : 1].push([[x - u * 1.1, y - v * 1.1], [x + u * 1.1, y + v * 1.1], [x + o[0] * h, y + o[1] * h]]); });
  return sets.map((s, i) => s.length > 0 && flat(P.joined(s), i ? OPAL.red : OPAL.green));
}
const creased = (ring, x) => { const ys = ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length]; return p[0] - x >= 0 !== q[0] - x >= 0 ? [lerp(p, q, (x - p[0]) / (q[0] - p[0]))[1]] : []; }); return ys.length > 1 && pen([[x, Math.min(...ys)], [x, Math.max(...ys)]], 1.2, { tint: ICE.edge, press: [1, 1] }); };

// ---- strips of the letter ----
// A strip along points, folded over at every turn. torn names the stretches that begin or end
// in a tear: { 2: "from" } or { 1: "to" }.
function strip(points, { w = 13, torn = {}, write = true, seed = 5, h = 4.5, tones = [ICE.paper, ICE.crease] } = {}) {
  const r = w / 2, rnd = dice(seed), parts = [], folds = [], n = points.length - 1, dir = times(n, (i) => { const [a, b] = [points[i], points[i + 1]], l = dist(a, b); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  // The two edges at a point: square to an end, and along the fold at a turn.
  const edge = (i, s) => { const u = dir[Math.max(0, i - 1)], v = dir[Math.min(n - 1, i)], k = 1 + u[0] * v[0] + u[1] * v[1]; return [points[i][0] - ((u[1] + v[1]) / k) * r * s, points[i][1] + ((u[0] + v[0]) / k) * r * s]; };
  const rag = (i, s) => times(6, (k) => { const [p, q] = [edge(i, -s), edge(i, s)], e = (k % 2 ? -1 : 1) * rnd(1.4, 3.6), m = lerp(p, q, k / 5), u = dir[Math.min(n - 1, i)]; return [m[0] + u[0] * e, m[1] + u[1] * e]; });
  dir.forEach((u, i) => {
    parts.push(flat([...(torn[i] === "from" ? rag(i, -1) : [edge(i, 1), edge(i, -1)]), ...(torn[i] === "to" ? rag(i + 1, 1) : [edge(i + 1, -1), edge(i + 1, 1)])], tones[i % 2]));
    if (i + 1 < n && torn[i] !== "to" && torn[i + 1] !== "from") { const v = dir[i + 1], s = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1, inner = edge(i + 1, s), outer = edge(i + 1, -s); folds.push(flat([outer, inner, [inner[0] + v[0] * r * 1.1, inner[1] + v[1] * r * 1.1]], ICE.edge)); }
    const a = points[i], b = points[i + 1], l = dist(a, b), from = i ? 11 : 4, to = i + 1 < n ? 11 : 4;
    if (write && l > 40) { const m = [u[1] * -1, u[0]], on = (t, k) => [a[0] + u[0] * t + m[0] * k, a[1] + u[1] * t + m[1] * k], back = u[0] < -0.2; parts.push(back ? script(on(l - to, -h * 0.45), on(from, -h * 0.45), { h, seed: seed + i * 7, weight: 0.62 }) : script(on(from, h * 0.45), on(l - to, h * 0.45), { h, seed: seed + i * 7, weight: 0.62 })); }
  });
  return group(parts, folds);
}
// Sticky tape across a joint.
function tape(x, y, turn = 0, { l = 34, w = 13 } = {}) {
  const end = (s) => times(5, (i) => [s * (l / 2 + (i % 2 ? 2.4 : 0)), s * (-w / 2 + (w * i) / 4)]);
  return K.place(group(flat([...end(1), ...end(-1)], "#bfae7e"), flat([[-l / 2 + 2, -w / 2 + 2], [l / 2 - 2, -w / 2 + 2], [l / 2 - 5, -w / 2 + 5], [-l / 2 + 5, -w / 2 + 5]], "#dccf9f")), x, y, { turn });
}

// ---- signs ----
const loop = (x, y, r, w, tint) => flat([...K.ring(x, y, r + w / 2, r + w / 2, 18), K.ring(x, y, r + w / 2, r + w / 2, 18)[0], ...[...K.ring(x, y, r - w / 2, r - w / 2, 18), K.ring(x, y, r - w / 2, r - w / 2, 18)[0]].reverse()], tint);
const rings = (x, y, k = 1) => group(loop(x - 5 * k, y, 7.4 * k, 5.4 * k, NIGHT.sky[0]), loop(x + 5 * k, y, 7.4 * k, 5.4 * k, NIGHT.sky[0]), loop(x - 5 * k, y, 7.4 * k, 2.6 * k, GOLD), loop(x + 5 * k, y, 7.4 * k, 2.6 * k, GOLD));
const heartAt = (x, y, k) => [[0, 3.4], [-7.4, -3], [-8, -7.4], [-4.6, -10.4], [-1.2, -9], [0, -6.4], [1.2, -9], [4.6, -10.4], [8, -7.4], [7.4, -3]].map(([a, b]) => [x + a * k, y + (b + 3.4) * k]);
const heart = (x, y, k = 1) => group(facet(heartAt(x, y - k, k * 1.36), NIGHT.sky[0]), facet(heartAt(x, y, k), BLOOD));
const love = (a, b, { at = lerp(a, b, 0.5), k = 1 } = {}) => group(pen([a, at, b], 2.2, { tint: BLOOD, press: [1, 1] }), heart(at[0], at[1], k));

// A black ribbon across a corner, for the dead. sx and sy say to which sides the corner opens.
const ribbon = (x, y, sx, sy, { s = 17, w = 7 } = {}) => group(flat([[x + sx * s, y], [x + sx * (s + w), y], [x, y + sy * (s + w)], [x, y + sy * s]], "#17131b"), strokes([[[x + sx * (s + 1.6), y + sy * 0.6], [x + sx * 0.6, y + sy * (s + 1.6)]]], 1, "#6a6374"));

// The thread by which a stranger is found to be somebody. It is pinned to the paper.
const course = (points, n = 11) => (points.length === 4 ? times(n + 1, (i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u ** 3 * points[0][k] + 3 * u * u * t * points[1][k] + 3 * u * t * t * points[2][k] + t ** 3 * points[3][k]); }) : points);
const pin = ([x, y]) => group(facet(P.circle(x, y, 5.6), NIGHT.sky[0]), facet(P.circle(x, y, 4.2), LAMP));
const thread = (points) => { const c = course(points); return group(facet(P.limb(c, 5), NIGHT.sky[0]), facet(P.limb(c, 2.5), LAMP), pin(c.at(-1))); };
// What is only hinted: beads that do not touch, and no pin.
const hint = (points, { gap = 11, r = 2.3 } = {}) => { const c = course(points), l = c.slice(1).reduce((s, p, i) => s + dist(c[i], p), 0), n = Math.round(l / gap); return flat(P.joined(times(n + 1, (i) => P.diamond(...P.along(c, i / n).at, r))), LAMP); };

// An outline that is only thought of.
const dashes = (ring, { on = 5, off = 4, w = 1.3, tint = NIGHT.coal } = {}) => { const c = [...ring, ring[0]], l = c.slice(1).reduce((s, p, i) => s + dist(c[i], p), 0), n = Math.round(l / (on + off)); return flat(P.joined(times(n, (i) => { const a = P.along(c, i / n).at, m = P.along(c, (i + (0.5 * on) / (on + off)) / n).at, b = P.along(c, (i + on / (on + off)) / n).at; return limb([a, m, b], w); })), tint); };

module.exports = { thorns, LAMP, BLOOD, GOLD, flat, half, cutOut, slight, paper, strip, tape, rings, heart, love, ribbon, course, thread, hint, pin, dashes };
