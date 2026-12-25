// What nobody can see need not be written. A plate that shows a different scene at every stop of a tour is heavy, and much of it lies
// under something else or is a fleck of nearly the colour that it lies on. cull() looks at the plate as it is at rest and at every
// stop, asks of each outline how much would change without it, and leaves out what would change nothing.
"use strict";

const P = require("../../kit/paths");

const W = 1400, H = 960, F = 1.5, w = W * F, h = H * F;
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255), BASE = rgb("#8b8680");
const same = (a, b) => a === b || (a[0] === b[0] && a[1] === b[1]);
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// The outlines that P.joined() has made one, or null if it is a single one.
function rings(points) {
  const out = []; let i = 0;
  while (i < points.length) {
    let j = i + 3; while (j < points.length && points[j] !== points[i]) j++;
    if (j >= points.length) break;
    out.push(points.slice(i, j)); i = j + 1;
  }
  const back = points.slice(i), starts = out.slice(0, -1).map((r) => r[0]).reverse();
  return out.length && back.length === starts.length && back.every((p, k) => same(p, starts[k])) ? out : null;
}
function fill(list, put) {
  let y0 = Infinity, y1 = -Infinity; for (const r of list) for (const p of r) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  for (let y = Math.max(0, Math.ceil(y0 * F - 0.5)); y <= Math.min(h - 1, Math.floor(y1 * F - 0.5)); y++) {
    const c = (y + 0.5) / F, xs = [];
    for (const r of list) for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (a[1] > c !== b[1] > c) xs.push(a[0] + ((b[0] - a[0]) * (c - a[1])) / (b[1] - a[1])); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] * F - 0.5)), e = Math.min(w - 1, Math.floor(xs[k + 1] * F - 0.5)); x <= e; x++) put(y * w + x);
  }
}
const holds = (r, [x, y]) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

/**
 * part: a part of the kit; stops: the ids of the stops, tours: the names of the tours that light up as a whole.
 * rest and tour: how much must change for an outline to stay, in square units of the sheet times the difference in colour (0..1).
 * faces: boxes [x, y, w, h] in which a tenth of that is enough, for an eye is small.
 */
function cull(part, { stops, rest = 0.6, tour = 1.6, faces = [] }) {
  const near = (r) => faces.some(([x, y, a, b]) => r[0][0] > x && r[0][0] < x + a && r[0][1] > y && r[0][1] < y + b);
  const list = part.structures.map((s) => { const own = rings(s.points); return { s, rings: own || [s.points], single: !own, plain: s.kind === "facet" || s.kind === "pen", tint: s.tint && rgb(s.tint), of: [].concat(s.of || []), keep: null }; });
  for (const t of list) t.keep = t.rings.map(() => false);
  for (const view of [null, ...stops]) {
    const seen = list.map((t, n) => n).filter((n) => !view || list[n].of.includes(view) || list[n].of.includes(view.split("/")[0])), top = new Int16Array(w * h).fill(-1), under = new Int16Array(w * h).fill(-1), need = view ? tour : rest;
    for (const n of seen) if (list[n].plain) fill(list[n].rings, (i) => { under[i] = top[i]; top[i] = n; });
    const colour = (n) => (n < 0 ? BASE : list[n].tint || BASE), gap = (a, b) => { const p = colour(a), q = colour(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 1.732; };
    for (const n of seen) {
      const t = list[n]; if (!t.plain) { t.keep.fill(true); continue; }
      t.rings.forEach((r, k) => { if (t.keep[k]) return; let sum = 0; fill([r], (i) => { if (top[i] === n) sum += gap(n, under[i]); else if (top[i] < n) sum += gap(top[i], n); }); if (sum / (F * F) >= need * (near(r) ? 0.1 : 1)) t.keep[k] = true; });
    }
  }
  // A hole goes with the plane that it is in.
  const structures = [];
  for (const t of list) {
    const size = t.rings.map(area), main = Math.sign(size.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0));
    const kept = t.rings.filter((r, k) => t.keep[k] && (Math.sign(size[k]) === main || t.rings.some((q, m) => t.keep[m] && Math.sign(size[m]) === main && Math.abs(size[m]) > Math.abs(size[k]) && holds(q, r[0]))));
    if (kept.length) structures.push(t.single || kept.length === t.rings.length ? t.s : { ...t.s, points: P.joined(kept) });
  }
  return { structures, lines: part.lines };
}

module.exports = { cull };
