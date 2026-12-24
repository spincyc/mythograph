// Invented ground from a few control points: coasts, islands, ranges, rivers and
// woods that look surveyed rather than typed. Everything is plain points for the
// land of a standard 3 sheet, whose renderer draws them exactly as given.
//
// A coast is bent at several scales. One slow noise decides how rocky each
// stretch is, so that a sandy bight and a torn headland can share a shore.
// The bends move the plane, not each line, so two shores of a strait bend
// together and do not close it.
const base = require("../../atlas/render/base");
const { round, dist, dice, times, smooth, shape, line, group } = require("./shapes");
const { simplify } = require("./map");

const TAU = Math.PI * 2;
const two = (points) => points.map(([x, y]) => [round(x), round(y)]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---- noise ----
// Smooth noise between -1 and 1 over the plane. The same seed gives the same field.
function noise(seed = 1) {
  const at = (x, y) => {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed + 101, 1597334677);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1;
  };
  const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j);
    const top = at(i, j) + (at(i + 1, j) - at(i, j)) * u, low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * u;
    return top + (low - top) * v;
  };
}
// Moves points by layers of noise, each [reach, wavelength, how far it obeys the rockiness].
function bend(seed, layers) {
  const fields = layers.map((_, i) => [noise(seed * 31 + i * 7), noise(seed * 31 + i * 7 + 3)]), rock = noise(seed * 31 + 97);
  const rocky = (x, y) => clamp(0.62 + 1.1 * rock(x / 105, y / 105), 0.2, 1.35);
  const move = ([x, y], k = 1) => {
    const r = rocky(x, y);
    let a = x, b = y;
    layers.forEach(([reach, wave, obey], i) => {
      const g = reach * k * (1 - obey + obey * r);
      a += g * fields[i][0](x / wave, y / wave);
      b += g * fields[i][1](x / wave, y / wave);
    });
    return [a, b];
  };
  return { move, rocky };
}

// ---- outlines ----
// The first two sides of an outline that cross, as [i, j], or null.
function crossing(points) {
  const n = points.length, cells = new Map(), size = 24;
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  for (let i = 0; i < n; i++) {
    const a = points[i], b = points[(i + 1) % n];
    for (let x = Math.floor(Math.min(a[0], b[0]) / size); x <= Math.floor(Math.max(a[0], b[0]) / size); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / size); y <= Math.floor(Math.max(a[1], b[1]) / size); y++) {
      const key = x + "," + y, near = cells.get(key) || [];
      for (const j of near) {
        if (Math.abs(i - j) < 2 || Math.abs(i - j) > n - 2) continue;
        const c = points[j], d = points[(j + 1) % n];
        if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return [j, i];
      }
      near.push(i);
      cells.set(key, near);
    }
  }
  return null;
}
const crosses = (points) => !!crossing(points);
// Cuts off the small loops where an outline crosses itself, as at the root of a cape.
function unloop(points) {
  let out = points;
  for (let at, k = 0; k < 40 && (at = crossing(out)); k++) {
    const [i, j] = at;
    out = j - i < out.length / 2 ? [...out.slice(0, i + 1), ...out.slice(j + 1)] : out.slice(i + 1, j + 1);
  }
  return out;
}
const wound = (points) => points.reduce((s, [x, y], i) => { const [a, b] = points[(i + 1) % points.length]; return s + x * b - a * y; }, 0) / 2;
// Drops points that a pen could not show, all the way round.
function thin(points, reach = 0.35, closed = true) {
  if (!closed || points.length < 8) return two(closed ? points : simplify(points, reach));
  const half = Math.floor(points.length / 2);
  return two([...simplify(points.slice(0, half + 1), reach).slice(0, -1), ...simplify([...points.slice(half), points[0]], reach).slice(0, -1)]);
}

// Lets a limb into an outline at the shore nearest to the start of path: a cape, a
// spit, a firth or a delta. wide(t) is its width from root (0) to tip (1).
function graft(points, path, wide) {
  const n = points.length;
  let at = 0;
  points.forEach((p, i) => { if (dist(p, path[0]) < dist(points[at], path[0])) at = i; });
  // The shore has moved since the path was chosen: take the limb to it.
  const start = points[at], spine = smooth(path.map(([x, y], i) => [x + (start[0] - path[0][0]) * (i ? 0.5 : 1), y + (start[1] - path[0][1]) * (i ? 0.5 : 1)]), 5);
  const reach = wide(0) / 2;
  let back = 1, ahead = 1;
  while (back < n / 4 && dist(points[(at - back + n) % n], points[at]) < reach) back++;
  while (ahead < n / 4 && dist(points[(at + ahead) % n], points[at]) < reach) ahead++;
  const from = points[(at - back + n) % n], d = [spine[1][0] - start[0], spine[1][1] - start[1]];
  const hand = Math.sign(d[0] * (from[1] - points[at][1]) - d[1] * (from[0] - points[at][0])) || 1;
  const edge = (sign) => spine.map((p, i) => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)], l = dist(a, b) || 1, w = (sign * wide(i / (spine.length - 1))) / 2;
    return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
  }).slice(1);
  const limb = [...edge(hand), ...edge(-hand).reverse()], out = [];
  for (let i = (at + ahead) % n; i !== (at - back + 1 + n) % n; i = (i + 1) % n) out.push(points[i]);
  return [...out, ...limb];
}
const CAPE = (w) => (t) => w * (1 - 0.72 * t ** 1.4);
const SPIT = (w) => (t) => w * (0.55 + 0.45 * Math.sin(t * 5)) * (t > 0.92 ? 0.7 : 1);
const FAN = (w) => (t) => w * (1 - 0.62 * t ** 2.6);
const FIRTH = (w) => (t) => w * (1 - 0.78 * t ** 0.8);

// Halves every side of an outline and pushes each new point sideways. push(x, y) is
// how far, as a share of the side; a point that would make the shore cross itself stays put.
function crinkle(points, push, rnd) {
  const n = points.length, out = [], cut = (p, q, a, b) => {
    const side = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    return side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0;
  };
  const clear = (p, m, q, l) => {
    const near = (a, b) => Math.min(a[0], b[0]) < m[0] + l && Math.max(a[0], b[0]) > m[0] - l && Math.min(a[1], b[1]) < m[1] + l && Math.max(a[1], b[1]) > m[1] - l;
    const free = (a, b) => !near(a, b) || !(cut(p, m, a, b) || cut(m, q, a, b) || (a !== q && b !== p && base.distToSegSqVal(...m, ...a, ...b) < 4));
    for (let i = 0; i < n; i++) if (points[i] !== p && !free(points[i], points[(i + 1) % n])) return false;
    for (let i = 1; i < out.length - 1; i++) if (!free(out[i - 1], out[i])) return false;
    return true;
  };
  for (let i = 0; i < n; i++) {
    const o = points[(i - 1 + n) % n], p = points[i], q = points[(i + 1) % n], r = points[(i + 2) % n], l = dist(p, q);
    out.push(p);
    if (l < 1.4) continue;
    // Between the two, on the curve through all four, and then out to one side.
    const m = [0, 1].map((k) => (9 * (p[k] + q[k]) - o[k] - r[k]) / 16), g = push(...m) * (rnd(-1, 1) + rnd(-1, 1)) * 0.7;
    const at = [m[0] - (q[1] - p[1]) * g, m[1] + (q[0] - p[0]) * g];
    if (clear(p, at, q, l)) out.push(at);
    else if (clear(p, m, q, l)) out.push(m);
  }
  return out;
}
const spaced = (points, gap) => points.flatMap((p, i) => { const q = points[(i + 1) % points.length], n = Math.max(1, Math.round(dist(p, q) / gap)); return times(n, (j) => [p[0] + ((q[0] - p[0]) * j) / n, p[1] + ((q[1] - p[1]) * j) / n]); });

/**
 * A coast from a dozen or two control points, as one closed outline.
 *   seed      another seed is another shore on the same plan
 *   rough     1 is a mixed shore, 0.4 a low sandy one, 1.6 a drowned mountain coast
 *   capes, spits, firths   [{ path: [[x, y] on the shore, …, tip], width }]
 *   torn      how many small inlets and heads to cut in the rocky stretches
 */
function coastline(points, { seed = 1, rough = 1, capes = [], spits = [], firths = [], torn = Math.round(points.length * 0.6 * rough) } = {}) {
  const { move, rocky } = bend(seed, [[15, 112, 0]]), rnd = dice(seed + 9), on = ([x, y]) => x > 4 && y > 4 && x < 1396 && y < 956;
  const push = (x, y) => (on([x, y]) ? 0.36 * rough * rocky(x, y) : 0);
  let out = smooth(points, 26, true).map((p) => move(p, Math.min(1, rough)));
  out = crinkle(crinkle(out, push, rnd), push, rnd);const turn = Math.sign(wound(out)) || 1, add = (list, wide) => { for (const { path, width = 14, fan } of list) out = graft(out, path, (fan ? FAN : wide)(width)); };
  add(capes, CAPE);
  add(spits, SPIT);
  add(firths, FIRTH);
  out = unloop(out);
  for (let k = 0, tries = 0; k < torn && tries < torn * 6; tries++) {
    const i = Math.floor(rnd(0, out.length)), p = out[i], a = out[(i - 2 + out.length) % out.length], b = out[(i + 2) % out.length], l = dist(a, b) || 1;
    if (rocky(...p) < 0.75 || !on(p)) continue;
    // Outward is to the right of a shore wound clockwise on the page.
    const inlet = rnd() < 0.7, away = (inlet ? -1 : 1) * turn, long = (inlet ? rnd(14, 38) : rnd(9, 20)) * Math.min(1.2, rough), w = inlet ? rnd(7, 13) : rnd(12, 20), lean = rnd(-0.6, 0.6), hook = rnd(-0.5, 0.5);
    const c = Math.cos(lean), s = Math.sin(lean), u = [((b[1] - a[1]) / l) * away, (-(b[0] - a[0]) / l) * away], v = [u[0] * c - u[1] * s, u[0] * s + u[1] * c];
    const next = graft(out, [p, [p[0] + v[0] * long * 0.55, p[1] + v[1] * long * 0.55], [p[0] + (v[0] - v[1] * hook) * long, p[1] + (v[1] + v[0] * hook) * long]], (inlet ? FIRTH : CAPE)(w));
    if (!crosses(next)) (out = next), k++;
  }
  out = spaced(out, 7.5);
  for (let k = 0; k < 2; k++) out = crinkle(out, push, rnd);
  const whole = thin(out, 0.3);
  out = unloop(whole);
  if (crosses(out) || out.length < whole.length * 0.9) throw Error("The coast from " + points[0].map(round) + " crosses itself. Move its control points apart, or shorten its capes and firths.");
  return out;
}

// A few islands round a point, or along a line: the largest near the middle.
// size is the long half-axis of the largest.
function islands(where, { n = 5, spread = 40, size = 12, seed = 5, rough = 1 } = {}) {
  const rnd = dice(seed), track = Array.isArray(where[0]) ? smooth(where, 6) : null, out = [], turn = rnd(0, Math.PI);
  for (let k = 0, tries = 0; k < n && tries < n * 30; tries++) {
    const t = (k + 0.5) / n, r = size * (k ? 0.22 + 0.62 * rnd() ** 1.6 : 1), a = rnd(0, TAU), q = k || track ? spread * Math.sqrt(rnd()) : 0;
    const mid = track ? track[Math.floor(t * (track.length - 1))] : where, c = [mid[0] + q * Math.cos(a), mid[1] + q * Math.sin(a) * 0.8];
    if (out.some((o) => dist(o.c, c) < (o.r + r) * 1.25 + 3)) continue;
    const lean = turn + rnd(-0.5, 0.5), flat = rnd(0.42, 0.72), cos = Math.cos(lean), sin = Math.sin(lean), rolls = times(8, () => rnd(0.62, 1.12));
    let ring = rolls.map((w, i) => { const b = (i / 8) * TAU, x = r * w * Math.cos(b), y = r * w * flat * Math.sin(b); return [c[0] + x * cos - y * sin, c[1] + x * sin + y * cos]; });
    for (let gap = r * 0.75; gap > 2.4; gap /= 2) ring = crinkle(ring, () => 0.3 * rough, rnd);
    if (!crosses(ring)) out.push({ c, r, ring: thin(ring, 0.25) }), k++;
  }
  return out.map((o) => o.ring);
}
// Rocks and islets off the rocky stretches of a coast already drawn.
function skerries(coast, { n = 12, seed = 3 } = {}) {
  const rnd = dice(seed), turn = Math.sign(wound(coast)) || 1, { rocky } = bend(seed, []), out = [];
  for (let tries = 0; out.length < n && tries < n * 20; tries++) {
    const i = Math.floor(rnd(0, coast.length)), a = coast[i], b = coast[(i + 3) % coast.length], l = dist(a, b) || 1, off = rnd(6, 15), r = rnd(1.3, 3.6);
    const c = [a[0] + ((b[1] - a[1]) / l) * off * turn, a[1] - ((b[0] - a[0]) / l) * off * turn];
    if (rocky(...a) < 0.7 || c[0] < 20 || c[1] < 20 || c[0] > 1380 || c[1] > 940 || base.contains(coast, ...c)) continue;
    if (base.closestOnPoly(coast, ...c).dist < r + 2.5 || out.some((o) => dist(o[0], c) < 9)) continue;
    out.push(two(times(7, (k) => { const t = (k / 7) * TAU, q = r * rnd(0.65, 1.25); return [c[0] + q * Math.cos(t), c[1] + q * 0.7 * Math.sin(t)]; })));
  }
  return out;
}

// ---- the lie of the land ----
/**
 * What the ground is at a point, for rivers and roads to be led over.
 * land is a sheet's land: coast, lakes, ridges, hills.
 *   dry(x, y)      on land and in no lake
 *   high(x, y)     0 on the plain, about 1 on the crest of a range
 *   shore(p)       the nearest point of the coast, with its distance: { at, far }
 *   wet(points)    the share of a line that lies in water
 */
function ground({ coast = [], lakes = [], ridges = [], hills = [] }) {
  const mask = coast.length && base.buildPolyMask(coast), pools = lakes.length && base.buildPolyMask(lakes);
  const inland = (x, y) => !mask || base.maskTest(mask, x, y), dry = (x, y) => inland(x, y) && !(pools && base.maskTest(pools, x, y));
  const size = 6, across = Math.ceil(1400 / size), down = Math.ceil(960 / size), relief = new Float32Array(across * down);
  for (const [lines, top, width] of [[ridges, 1, 17], [hills, 0.34, 14]]) for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [a, b] = [l[i - 1], l[i]], pad = width * 2.4;
    for (let y = Math.max(0, Math.floor((Math.min(a[1], b[1]) - pad) / size)); y <= Math.min(down - 1, Math.ceil((Math.max(a[1], b[1]) + pad) / size)); y++)
      for (let x = Math.max(0, Math.floor((Math.min(a[0], b[0]) - pad) / size)); x <= Math.min(across - 1, Math.ceil((Math.max(a[0], b[0]) + pad) / size)); x++) {
        const d2 = base.distToSegSqVal(x * size, y * size, ...a, ...b), h = top * Math.exp(-d2 / (width * width));
        if (h > relief[y * across + x]) relief[y * across + x] = h;
      }
  }
  const high = (x, y) => relief[clamp(Math.round(y / size), 0, down - 1) * across + clamp(Math.round(x / size), 0, across - 1)];
  const nearest = (rings, [x, y]) => rings.reduce((best, ring) => { const q = base.closestOnPoly(ring, x, y); return q.dist < best.far ? { at: [q.x, q.y], far: q.dist, ring } : best; }, { at: [x, y], far: Infinity });
  const wet = (points) => {
    let all = 0, sea = 0;
    points.slice(1).forEach((b, i) => { const a = points[i], n = Math.max(1, Math.ceil(dist(a, b) / 2)); for (let j = 0; j < n; j++) { all++; if (!dry(a[0] + ((b[0] - a[0]) * (j + 0.5)) / n, a[1] + ((b[1] - a[1]) * (j + 0.5)) / n)) sea++; } });
    return all ? sea / all : 0;
  };
  return { coast, lakes, ridges, dry, inland, high, wet, shore: (p) => nearest(coast, p), bank: (p) => nearest(lakes, p) };
}

// ---- high ground ----
/**
 * A range along its own line: not one wall but a file of massifs with saddles between them.
 * Each massif stands a little across the line, so that where the range runs up the page the
 * next one steps out beside it and does not stand on its head. The larger ones have a second
 * crest behind the first. Spurs run down on both sides, and the ends sink into hills.
 *   passes   [[x, y, r]] leaves the crest open round a pass, for a road or a river
 *   spurs    0 for a bare wall
 *   breadth  how far the massifs step aside and how wide the range is, 1 as usual
 * Returns { ridges, hills } to add to the land.
 */
function range(points, { seed = 3, passes = [], spurs = 1, wander = 1, breadth = 1 } = {}) {
  const rnd = dice(seed), { move } = bend(seed, [[6 * wander, 52, 0], [2.6 * wander, 17, 0]]), out = { ridges: [], hills: [] };
  const crest = smooth(points, 6).map((p) => move(p)), run = [0];
  crest.slice(1).forEach((p, i) => run.push(run[i] + dist(crest[i], p)));
  const total = run.at(-1), open = (p) => !passes.some(([x, y, r = 14]) => dist(p, [x, y]) < r);
  // A point of the crest s along it and off to its side, with the way the range runs there.
  const at = (s, off = 0) => {
    const i = Math.max(1, run.findIndex((r) => r >= Math.min(s, total) - 1e-6)), a = crest[i - 1], b = crest[i], l = dist(a, b) || 1, t = (s - run[i - 1]) / (run[i] - run[i - 1] || 1), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { p: [a[0] + (b[0] - a[0]) * t - u[1] * off, a[1] + (b[1] - a[1]) * t + u[0] * off], u, steep: Math.abs(u[1]) };
  };
  // Lays a crest, and leaves it open at the passes.
  const lay = (line, into = out.ridges) => { let part = []; const close = () => { if (part.length > 1) into.push(two(thin(part, 0.8, false))); part = []; }; for (const p of line) if (open(p)) part.push(p); else close(); close(); };
  const spur = (s, off, hand, long) => {
    const { p, u } = at(s, off), lean = rnd(-0.5, 0.5), v = [-u[1] * hand + u[0] * lean, u[0] * hand + u[1] * lean], down = (d) => [p[0] + v[0] * d, p[1] + v[1] * d];
    if (long > 22 && rnd() < 0.6) lay([down(1), down(long * 0.4 + rnd(-1, 2)), down(long * 0.62)]);
    lay([down(long * 0.66), down(long * 1.15)], out.hills);
  };
  let hand = rnd() < 0.5 ? 1 : -1;
  for (let from = 0; from < total - 4;) {
    let to = from + rnd(46, 84);
    if (total - to < 34) to = total;
    const { steep } = at((from + to) / 2), long = to - from, step = (3 + 10 * steep) * breadth, side = hand, n = Math.max(3, Math.round(long / 7));
    // It starts on one side of the line and ends on the other, a little past where the next begins.
    const off = (s) => side * step * (1 - (2 * (s - from)) / long), start = Math.max(0, from - 5 * steep), end = Math.min(total, to - 7 + 9 * steep);
    lay(times(n + 1, (i) => { const s = start + ((end - start) * i) / n; return at(s, off(s) + rnd(-1.4, 1.4)).p; }));
    if (long > 54 && rnd() < 0.8) {
      const a = from + long * rnd(0.12, 0.3), z = a + long * rnd(0.34, 0.5), back = (rnd() < 0.5 ? 1 : -1) * rnd(17, 24) * breadth, m = Math.max(2, Math.round((z - a) / 7));
      lay(times(m + 1, (i) => { const s = a + ((z - a) * i) / m; return at(s, off(s) + back + rnd(-2, 2)).p; }));
    }
    if (spurs) for (let s = from + rnd(6, 14); s < to - 5; s += rnd(15, 27) / spurs) { spur(s, off(s), hand, rnd(18, 36) * breadth); hand = -hand; }
    if (to < total) lay([at(to - 6, off(to - 6)).p, at(Math.min(total, to + 6), side * step).p], out.hills);
    // Mostly the next steps out the same way, as ranges do. Now and then it steps back.
    hand = rnd() < 0.72 ? side : -side;
    from = to;
  }
  const [a, b, y, z] = [crest[0], crest[1], crest.at(-2), crest.at(-1)], past = (p, q, k) => { const l = dist(p, q) || 1; return [q[0] + ((q[0] - p[0]) / l) * k, q[1] + ((q[1] - p[1]) / l) * k]; };
  out.hills.push(two([past(b, a, 7), past(b, a, 21)]), two([past(y, z, 7), past(y, z, 21)]));
  return out;
}

// ---- water ----
/**
 * A river from its source to the water. It takes the low ground between the points
 * given, and swings wider as it grows. The last point may be a little short of the
 * coast, a lake or another river: the mouth is carried there.
 *   on      ground(): needed to find the mouth and to keep off the ranges
 *   into    the points of a river it joins
 *   swing   0 for a canal, 1 as usual, 1.6 for a slow river on a plain
 */
function river(points, { on, into, seed = 2, swing = 1 } = {}) {
  let course = points.map((p) => p.slice());
  if (into) course[course.length - 1] = join(into, course);
  const rnd = dice(seed), path = smooth(course, 1.6), run = [0];
  path.slice(1).forEach((p, i) => run.push(run[i] + dist(path[i], p)));
  const total = run.at(-1), wild = noise(seed + 50), steer = noise(seed + 77);
  let phase = rnd(0, TAU);
  const out = path.map((p, i) => {
    const t = run[i] / total, a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], l = dist(a, b) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const wave = 25 + 21 * t, gone = i ? run[i] - run[i - 1] : 0, room = Math.min(1, run[i] / 14, (total - run[i]) / 16), flat = on ? 1 - 0.7 * Math.min(1, on.high(...p) * 1.6) : 1;
    phase += (gone / wave) * TAU * (1 + 0.5 * steer(run[i] / 40, 1));
    // Leaning each bend back on itself makes loops of what would be a sine wave.
    const bow = swing * room * flat * (1.7 + 4.6 * t) * (0.8 + 0.7 * wild(run[i] / 47, 2)), off = bow * Math.sin(phase) + swing * room * 13 * wild(run[i] / 58, 5), back = -0.5 * bow * Math.sin(2 * phase);
    return [p[0] - u[1] * off + u[0] * back, p[1] + u[0] * off + u[1] * back];
  });
  if (into || !on) return thin(out, 0.3, false);
  // Stop at the first water, or go on to the nearest.
  const first = out.findIndex((p, i) => i > out.length / 3 && !on.dry(...p));
  if (first > 0) return thin(out.slice(0, first + 2), 0.3, false);
  const end = out.at(-1), sea = on.shore(end), pool = on.bank(end), mouth = pool.far < sea.far ? pool : sea;
  if (mouth.far > 60) throw Error(`The river from ${two([course[0]])} ends ${Math.round(mouth.far)} units from any water. Carry it to a coast, a lake or another river.`);
  const l = mouth.far || 1;
  out.push([mouth.at[0] + ((mouth.at[0] - end[0]) / l) * 2.5, mouth.at[1] + ((mouth.at[1] - end[1]) / l) * 2.5]);
  return thin(out, 0.3, false);
}
// Where a tributary meets a river: a little downstream of the nearest point, so that it joins at a slant.
function join(main, course) {
  const end = course.at(-1);
  let at = 0;
  main.forEach((p, i) => { if (dist(p, end) < dist(main[at], end)) at = i; });
  return main[Math.min(main.length - 1, at + 1)].slice();
}
/**
 * A delta built out from the coast at a river's mouth. Give limb to coastline() as a
 * cape. When the coast is drawn, lead each arm with river(arm, { on }), join the main
 * river into the middle one, and give flats to the marshes.
 */
function delta(mouth, toward, { size = 26, arms = 3 } = {}) {
  const l = dist(mouth, toward) || 1, u = [(toward[0] - mouth[0]) / l, (toward[1] - mouth[1]) / l], at = (d, side) => [mouth[0] + u[0] * d - u[1] * side, mouth[1] + u[1] * d + u[0] * side];
  return {
    limb: { path: [at(0, 0), at(size * 0.5, 0), at(size, 0)], width: size * 2.5, fan: true },
    arms: times(arms, (i) => { const s = (i - (arms - 1) / 2) / arms; return two([at(-size * 0.7, 0), at(size * 0.15, s * size * 1.1), at(size * 1.5, s * size * 2.2)]); }),
    flats: two([at(-size * 0.6, 0), at(-size * 0.1, -size * 0.8), at(size * 0.55, -size * 0.8), at(size * 0.85, 0), at(size * 0.55, size * 0.8), at(-size * 0.1, size * 0.8)]),
  };
}
const lake = (points, options = {}) => coastline(points, { torn: 2, rough: 0.55, ...options });

// ---- cover ----
/**
 * A wood, marsh or desert with a ragged edge: tongues and bays, and small patches
 * that have come away from it. Returns a list of outlines, the main one first.
 */
function cover(points, { seed = 6, ragged = 1, patches = 3, size = 9 } = {}) {
  const { move } = bend(seed, [[12 * ragged, 44, 0], [6 * ragged, 19, 0]]), rnd = dice(seed), push = () => 0.3 * ragged;
  const main = thin(crinkle(crinkle(smooth(points, 16, true).map((p) => move(p)), push, rnd), push, rnd), 0.5);
  const turn = Math.sign(wound(main)) || 1, out = [main];
  for (let tries = 0; out.length <= patches && tries < 60; tries++) {
    const i = Math.floor(rnd(0, main.length)), a = main[i], b = main[(i + 2) % main.length], l = dist(a, b) || 1, off = size * rnd(1.5, 2.6), r = size * rnd(0.5, 1);
    const c = [a[0] + ((b[1] - a[1]) / l) * off * turn, a[1] - ((b[0] - a[0]) / l) * off * turn];
    if (base.contains(main, ...c) || base.closestOnPoly(main, ...c).dist < r + 2) continue;
    out.push(two(times(8, (k) => { const t = (k / 8) * TAU, q = r * rnd(0.7, 1.2); return [c[0] + q * 1.2 * Math.cos(t), c[1] + q * 0.8 * Math.sin(t)]; })));
  }
  return out;
}
/**
 * Ice, as a part for the scene: a sheet with a torn edge and crevasses, and floes
 * that have broken from it on the side it faces. It covers what lies under it.
 */
function ice(points, { seed = 8, floes = 6, toward = [0, 1], tint = "#eef3f1", shade = "#cddcde" } = {}) {
  const rnd = dice(seed), [main] = cover(points, { seed, ragged: 0.8, patches: 0 }), box = base.polyBox(main), l = Math.hypot(...toward) || 1, u = toward.map((v) => v / l);
  const cracks = times(Math.round((box[2] - box[0]) / 26), () => [rnd(box[0], box[2]), rnd(box[1], box[3])]).filter((p) => base.contains(main, ...p) && base.closestOnPoly(main, ...p).dist > 9);
  const front = main.filter((p) => !base.contains(main, p[0] + u[0] * 5, p[1] + u[1] * 5));
  return group(
    shape(main.map(([x, y]) => [x + 1.4 * u[0], y + 2.4 * Math.abs(u[1]) + 0.6]), "interior", shade), shape(main, "interior", tint),
    cracks.map(([x, y]) => line(two(smooth([[x - rnd(6, 11), y + rnd(-3, 3)], [x, y], [x + rnd(6, 11), y + rnd(-3, 3)]], 5)), 0.5)),
    front.length && times(floes, () => { const p = front[Math.floor(rnd(0, front.length))], d = rnd(9, 26), r = rnd(2.4, 6.5), c = [p[0] + u[0] * d + rnd(-5, 5), p[1] + u[1] * d + rnd(-3, 3)]; return shape(two(times(6, (k) => { const t = (k / 6) * TAU, q = r * rnd(0.75, 1.2); return [c[0] + q * 1.3 * Math.cos(t), c[1] + q * 0.6 * Math.sin(t)]; })), "interior", tint); }),
  );
}

/** The spot on the shore nearest to p, a step inland: where a port stands on a coast drawn by coastline(). */
function harbour(on, p, most = 40) {
  const { at, far } = on.shore(p);
  if (far > most) throw Error(`There is no shore within ${most} units of ${two([p])}: the nearest is ${Math.round(far)} away.`);
  for (const r of [3, 5, 8]) for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, q = [at[0] + r * Math.cos(a), at[1] + r * Math.sin(a)]; if (on.dry(...q)) return two([q])[0]; }
  return two([at])[0];
}

/**
 * What is wrong with drawn ground, in words. gorges: [[x, y, r]] are the gaps where a
 * river is said to cut a range; a river may always rise in the range it leaves.
 */
function groundFaults(land, { gorges = [] } = {}) {
  const on = ground(land), out = [], name = (r) => `The river from ${two([r[0]])}`, marsh = (land.marshes || []).some.bind(land.marshes || []);
  const side = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  for (const r of land.rivers || []) {
    const end = r.at(-1), edge = end[0] < 6 || end[1] < 6 || end[0] > 1394 || end[1] > 954;
    const met = (land.rivers || []).some((o) => o !== r && base.closestOnPoly(o, ...end, false).dist < 4);
    if (!edge && !met && on.shore(end).far > 4 && on.bank(end).far > 4 && on.dry(...end) && !marsh((m) => base.contains(m, ...end))) out.push(`${name(r)} ends on dry land at ${two([end])}.`);
    let run = 0;
    for (let i = 1; i < r.length; i++) {
      run += dist(r[i - 1], r[i]);
      if (run < 24) continue;
      for (const g of land.ridges || []) for (let j = 1; j < g.length; j++) {
        if (side(r[i - 1], r[i], g[j - 1]) * side(r[i - 1], r[i], g[j]) < 0 && side(g[j - 1], g[j], r[i - 1]) * side(g[j - 1], g[j], r[i]) < 0 && !gorges.some(([x, y, w = 16]) => dist(r[i], [x, y]) < w)) out.push(`${name(r)} runs over a range at ${two([r[i]])}. Name the gorge, or lead it round.`);
      }
    }
    const long = r.slice(1).reduce((s, p, i) => s + dist(r[i], p), 0), flat = dist(r[0], end);
    if (flat > 90 && long / flat < 1.06) out.push(`${name(r)} is as straight as a canal (${(long / flat).toFixed(2)}).`);
  }
  return out;
}
/** A line that runs beside a coast, range or river without its small bends, for a title: off is above it when positive. */
function beside(points, { off = 9, from = 0, to = 1 } = {}) {
  const line = smooth(points, 5), cut = line.slice(Math.floor(from * (line.length - 1)), Math.ceil(to * (line.length - 1)) + 1), n = cut.length;
  const near = (i, w) => { let x = 0, y = 0, k = 0; for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) { x += cut[j][0]; y += cut[j][1]; k++; } return [x / k, y / k]; };
  const soft = times(9, (i) => { const at = Math.round((i / 8) * (n - 1)); return near(at, Math.min(at, n - 1 - at, Math.round(n / 5))); });
  const run = soft[0][0] <= soft.at(-1)[0] ? soft : soft.reverse();
  return two(run.map((p, i) => { const a = run[Math.max(0, i - 1)], b = run[Math.min(8, i + 1)], l = dist(a, b) || 1; return [p[0] + ((b[1] - a[1]) / l) * off, p[1] - ((b[0] - a[0]) / l) * off]; }));
}

module.exports = { harbour, groundFaults, beside, noise, bend, crosses, thin, coastline, islands, skerries, ground, range, river, delta, lake, cover, ice };
