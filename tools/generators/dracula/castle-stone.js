// Stone, rooms and light for the castle: what the other castle files build with.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast-light");
const { group, dice, times } = K;
const { lerp, joined } = P;

const f = (points, tint) => P.facet(points, tint);
const flat = (points, tint) => P.facet(points, tint, false);
const line = (points, w, tint, press = [0.4, 0.3]) => P.pen(points, w, { tint, press });
const glow = (points, tint) => P.glow(points, tint);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Many plain polygons of one colour as one shape.
const many = (rings, tint) => (rings.length ? P.facet(joined(rings.map(clockwise)), tint, false) : null);
const area = (p) => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0);
const clockwise = (p) => (area(p) < 0 ? [...p].reverse() : p);
const inside = (poly, [x, y]) => { let on = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };

// The colours of stone by how much moon it gets.
const STONE = {
  pale: { base: "#7e8ea3", hi: "#cdd8e3", mid: "#bac7d5", lo: "#a5b3c4", joint: "#64748a" },
  shaded: { base: "#3c495d", hi: "#76869b", mid: "#68788d", lo: "#5a697e", joint: "#2f3b4d" },
  mid: { base: "#6c7b8f", hi: "#7f8ea2", lo: "#5c6a7e", joint: "#3f4b5d" },
  cut: { base: "#2a3444", hi: "#56657b", mid: "#465469", lo: "#39465a", joint: "#1b2432" },
  dark: { base: "#222c3a", hi: "#2d3848", lo: "#1a2330", joint: "#121924" },
};

// A line of broken battlements from a to b, as points: "a jagged line against the moonlit sky" (Ch. 1).
function battlements(x0, x1, y, { tooth = 15, gap = 10, high = 13, seed = 5, ruin = 0.35 } = {}) {
  const rnd = dice(seed), out = [];
  for (let x = x0; x < x1 - 2; ) {
    const w = Math.min(tooth * rnd(0.85, 1.15), x1 - x), g = gap * rnd(0.8, 1.2), h = high * rnd(0.88, 1.08), low = rnd(0, 1) < ruin;
    out.push(...(low ? [[x, y - h * rnd(0.1, 0.5)], [x + w * 0.4, y - h * rnd(0.3, 0.8)], [x + w * 0.62, y - h * 0.24], [x + w, y - h * rnd(-0.1, 0.2)]] : [[x, y - h], [x + w * rnd(0.6, 0.9), y - h * rnd(0.98, 1.06)], [x + w, y - h * 0.9]]));
    x += w;
    if (x < x1 - g) { out.push([x, y + rnd(-0.6, 1)], [x + g, y + rnd(-0.6, 1)]); }
    x += g;
  }
  return out;
}
// The edge of a hole in a wall: stones have fallen out of it, one by one.
function ragged(points, { step = 13, bite = 6, seed = 7 } = {}) {
  const rnd = dice(seed);
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, out = [];
    let d = rnd(-0.3, 1) * bite;
    for (let k = 0; k < n; k++) { const p = lerp(a, b, k / n), q = lerp(a, b, (k + rnd(0.7, 0.95)) / n); out.push([p[0] + nx * d, p[1] + ny * d], [q[0] + nx * (d + rnd(-1, 1)), q[1] + ny * (d + rnd(-1, 1))]); d = rnd(-0.3, 1) * bite; }
    return out;
  });
}

// A room in one-point perspective. at(u, v, t): u from left to right, v from ceiling to floor,
// t from the cut (0) to the back wall (1). size(t) is how much smaller a thing is back there.
function room({ x, y, w, h, d = 0.2, vx = 0.5, vy = 0.42, tint }) {
  const v0 = [x + w * vx, y + h * vy], at = (u, v, t = 0) => lerp([x + w * u, y + h * v], v0, d * t), wall = (pts, c) => c && flat(pts, c);
  const shell = group(wall([at(0, 0), at(1, 0), at(1, 0, 1), at(0, 0, 1)], tint.ceiling), wall([at(0, 0), at(0, 0, 1), at(0, 1, 1), at(0, 1)], tint.left), wall([at(1, 0), at(1, 0, 1), at(1, 1, 1), at(1, 1)], tint.right), wall([at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1)], tint.back), wall([at(0, 1), at(1, 1), at(1, 1, 1), at(0, 1, 1)], tint.floor));
  return { at, size: (t) => 1 - d * t, shell, box: [x, y, w, h], x, y, w, h };
}
// Flagstones on the floor of a room.
const flags = (r, { across = 6, deep = 3, w = 0.9, tint }) => many([...times(across - 1, (i) => [r.at((i + 1) / across, 1), r.at((i + 1) / across, 1, 1)]), ...times(deep - 1, (i) => { const t = ((i + 1) / deep) ** 0.85; return [r.at(0, 1, t), r.at(1, 1, t)]; })].map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * w / 2, ny = ((b[0] - a[0]) / l) * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; }), tint);
// A round arch: the opening as points, from its left foot over the top to its right foot.
const arch = (x, y, w, h, n = 9) => { const r = w / 2; return [[x, y], ...times(n + 1, (i) => { const a = Math.PI - (Math.PI * i) / n; return [x + r + Math.cos(a) * r, y - h + r - Math.sin(a) * r]; }), [x + w, y]]; };
// The ring of wedge stones round an arch.
function voussoirs(x, y, w, h, thick, tint, alt, n = 9) {
  const r = w / 2, c = [x + r, y - h + r], on = (a, q) => [c[0] + Math.cos(a) * q, c[1] - Math.sin(a) * q], ring = times(n, (i) => { const a = Math.PI - (Math.PI * (i + 0.05)) / n, b = Math.PI - (Math.PI * (i + 0.93)) / n; return [on(a, r), on(a, r + thick), on(b, r + thick), on(b, r)]; }), legs = [];
  for (let v = y - h + r; v < y - 3; v += thick * 1.5) { const g = Math.min(v + thick * 1.4, y); legs.push([[x - thick, v + 0.5], [x, v + 0.5], [x, g], [x - thick, g]], [[x + w, v + 0.5], [x + w + thick, v + 0.5], [x + w + thick, g], [x + w, g]]); }
  return group(many(ring.filter((_, i) => i % 2 === 0), tint), many(ring.filter((_, i) => i % 2), alt), many(legs.filter((_, i) => i % 4 < 2), alt), many(legs.filter((_, i) => i % 4 > 1), tint));
}
// A wall with every stone in it, rough and without mortar. Each course runs from edge to edge of the
// outline and stops at the holes; there its last stones stick out by up to poke, as broken walls do.
// The part has the mortar as base and the stones apart, so that a room can go between the two.
function wallOf(outline, { stone = "pale", course = () => 16, ratio = 1.8, seed = 3, holes = [], poke = 0, gone = 0.03 } = {}) {
  const s = typeof stone === "string" ? STONE[stone] : stone, rnd = dice(seed), ys = outline.map((p) => p[1]), y1 = Math.max(...ys), sets = [[], [], []];
  const cuts = (y) => [outline, ...holes].flatMap((o, n) => o.flatMap(([ax, ay], i) => { const [bx, by] = o[(i + 1) % o.length]; return ay > y !== by > y ? [{ x: ax + ((bx - ax) * (y - ay)) / (by - ay), n }] : []; })).sort((a, b) => a.x - b.x);
  for (let y = Math.min(...ys); y < y1 - 2; ) {
    let h = course(y) * rnd(0.86, 1.14);
    if (y + h > y1 - 3) h = y1 - y;
    const mid = cuts(y + h * 0.5), top = cuts(y + h * 0.1), low = cuts(y + h * 0.9), same = top.length === mid.length && low.length === mid.length;
    for (let k = 0; k + 1 < mid.length; k += 2) {
      const l = mid[k].x - (mid[k].n ? rnd(0, poke) : 0), r = mid[k + 1].x + (mid[k + 1].n ? rnd(0, poke) : 0), wide = r - l;
      if (wide < 6) continue;
      const edge = (q, v) => { const m = mid[q], a = same && !m.n ? top[q].x : m.x, b = same && !m.n ? low[q].x : m.x; return a + (b - a) * v; }, hold = (x, v) => (x < l + 2 && !mid[k].n ? edge(k, v) + 0.4 : x > r - 2 && !mid[k + 1].n ? edge(k + 1, v) - 0.4 : x), steps = [l];
      for (let x = l + h * ratio * rnd(0.35, 1.3); x < r - h * 0.6; x += h * ratio * rnd(0.55, 1.5)) steps.push(x);
      steps.push(r);
      steps.slice(1).forEach((q, i) => {
        const p = steps[i], g = Math.max(0.5, h * 0.045), gy = Math.max(0.05, 0.5 / h), c = Math.min(h * 0.16, (q - p) * 0.2), at = (x, v) => [hold(x, v), y + h * v], v = rnd(0, 1);
        const pts = [at(p + g + c * rnd(0, 1.3), gy + rnd(-0.02, 0.03)), at(q - g - c * rnd(0, 1.3), gy + rnd(-0.02, 0.03)), at(q - g, rnd(0.25, 0.6)), at(q - g - c * rnd(0, 1), 1 - gy), at(p + g + c * rnd(0, 1), 1 - gy + rnd(-0.03, 0.02)), at(p + g, rnd(0.3, 0.65))];
        if (rnd(0, 1) > gone) sets[v < 0.3 ? 0 : v < 0.72 ? 1 : 2].push(pts);
      });
    }
    y += h;
  }
  const base = flat(outline, s.base), stones = group(many(sets[0], s.hi), many(sets[1], s.mid), many(sets[2], s.lo));
  return Object.assign(group(base, stones), { base, stones });
}
// A cold shadow, twice as deep where it is given twice.
const cold = (points, deep = 1) => group(times(deep, () => ({ ...P.shadow(points, false), structures: P.shadow(points, false).structures.map((t) => ({ ...t, kind: "glow", tint: "#0a1626" })) })));
// The broken rim of a hole: stones that stick out into it all the way round.
function rim(points, { stone = "cut", size = 11, seed = 9, reach = 0.5, skip = 0.2, sides } = {}) {
  const s = typeof stone === "string" ? STONE[stone] : stone, rnd = dice(seed), sets = [[], [], []], dir = area(points) > 0 ? 1 : -1;
  points.forEach((a, i) => {
    if (sides && !sides.includes(i)) return;
    const b = points[(i + 1) % points.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * dir, u[0] * dir];
    for (let k = -size * 0.4; k < l - 2; ) {
      const w = size * rnd(0.8, 1.7), out = size * rnd(0.4, 0.7), into = size * reach * rnd(0.1, 1.3), at = (q, t) => [a[0] + u[0] * q + n[0] * t, a[1] + u[1] * q + n[1] * t];
      if (rnd(0, 1) > skip) sets[Math.floor(rnd(0, 2.99))].push([at(k + rnd(0, 1.4), -out), at(k + w - 0.9, -out + rnd(0, 1)), at(k + w - rnd(0.8, 2.4), into), at(k + rnd(0.6, 2.6), into * rnd(0.7, 1.1))]);
      k += w;
    }
  });
  return group(many(sets[0], s.hi), many(sets[1], s.mid), many(sets[2], s.lo));
}
// Light from a flame on a wall: rings that grow and fade.
const halo = (x, y, r, tint, n = 3, sx = 1, sy = 1) => group(times(n, (i) => glow(P.ellipse(x, y, r * sx * (1 - i / (n + 0.6)), r * sy * (1 - i / (n + 0.6)), 14), tint)));

// Keeps a part inside a convex outline, so that lamplight stops at the walls of its room.
function kept(part, outline) {
  const o = clockwise(outline), n = o.length;
  const cut = (pts) => o.reduce((poly, a, i) => {
    const b = o[(i + 1) % n], d = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    return poly.flatMap((p, m) => { const q = poly[(m + 1) % poly.length], u = d(p), v = d(q), t = u / (u - v), x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return u >= 0 ? (v >= 0 ? [p] : [p, x]) : v >= 0 ? [x] : []; });
  }, pts);
  const g = K.group(part);
  return { ...g, structures: g.structures.flatMap((t) => { const pts = cut(t.points); return pts.length > 2 ? [{ ...t, points: pts }] : []; }) };
}

module.exports = { f, flat, line, glow, box, many, clockwise, inside, STONE, wallOf, cold, rim, battlements, ragged, room, flags, arch, voussoirs, halo, kept, area, mix };
