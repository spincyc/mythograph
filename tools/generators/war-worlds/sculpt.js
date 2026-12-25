// A small sculptor for The War of the Worlds. Everything of weight on these sheets (the machines, the
// Martian, the ship, the people, steam and smoke) is built as a solid, set in one light, and printed
// in a few flat tones, as a lithograph is. So the same machine can stride, reel or wade on any sheet, and be
// known again, and all five sheets have one hand.
//
//   const s = solid();                       // a heap of surfaces
//   s.tube([[0,0,0],[0,40,6]], [3,2], "steel");   s.ball([0,50,0], [6,8,6], "skin");
//   print(s, { at: [300, 640], scale: 5, turn: 30, light: NOON, stuff: { steel: metal(...), skin: matte("#c99") } })
//
// Space: x to the right, y up, z towards the reader. print() gives a part of the kit: planes without an outline.
// The same input gives the same bytes: nothing here is left to chance but dice() with a seed.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, dice, rad } = K;

// ---- three numbers at a time ----
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
// yaw turns about the upright, from the right (0) towards the reader (90); pitch lifts the front, roll tips to the near side.
function turning({ yaw = 0, pitch = 0, roll = 0 } = {}) {
  const [a, b, c] = [rad(yaw), rad(pitch), rad(roll)], [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return ([x, y, z]) => { const y1 = y * cc - z * sc, z1 = y * sc + z * cc, x2 = x * cb - y1 * sb, y2 = x * sb + y1 * cb; return [x2 * ca - z1 * sa, y2, x2 * sa + z1 * ca]; };
}
// A soft line through points in space, n steps to a stretch.
function curve(points, n = 8) {
  const m = points.length, at = (i) => points[Math.max(0, Math.min(m - 1, i))], out = [];
  for (let i = 0; i < m - 1; i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n; out.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } }
  return [...out, points[m - 1]];
}
// The middle joint of a limb from a to b, bent towards pole.
function joint(a, b, up, low, pole) {
  const d = Math.min(len(sub(b, a)) || 1, (up + low) * 0.999), u = unit(sub(b, a)), t = (d * d + up * up - low * low) / (2 * d), h = Math.sqrt(Math.max(0, up * up - t * t)), p = unit(sub(pole, [u[0] * dot(pole, u), u[1] * dot(pole, u), u[2] * dot(pole, u)]));
  return add(add(a, u, t), p, h);
}

// ---- surfaces ----
// Rings of points joined into a skin. Every surface below is a loft.
function solid() {
  const parts = [];
  const loft = (rings, stuff, { caps = [true, true], open = false } = {}) => { parts.push({ rings, stuff, caps, open }); return api; };
  // A tube along a line. width is the half thickness: a number, a list, or a function of the fraction of its length.
  // flat squeezes it in one direction, so that a belt or a sleeve is no pipe.
  const tube = (line, width, stuff, { round = 12, flat = 1, side = [0, 0, 1], caps } = {}) => {
    const n = line.length - 1, w = (i) => (typeof width === "function" ? width(i / n) : Array.isArray(width) ? (() => { const f = (i / n) * (width.length - 1), k = Math.min(width.length - 2, Math.floor(f)); return width.length === 1 ? width[0] : width[k] + (width[k + 1] - width[k]) * (f - k); })() : width);
    let s = side;
    return loft(line.map((p, i) => { const u = unit(sub(line[Math.min(n, i + 1)], line[Math.max(0, i - 1)])); let v = cross(u, s); if (len(v) < 1e-3) v = cross(u, [1, 0.1, 0]); v = unit(v); s = unit(cross(v, u)); return times(round, (k) => { const a = (2 * Math.PI * k) / round; return add(add(p, v, Math.cos(a) * w(i) * flat), s, Math.sin(a) * w(i)); }); }), stuff, { caps });
  };
  // A ball or an egg. shape may push each point about: it is given the point on a unit ball.
  const ball = (at, r, stuff, { turn, shape, n = 14, m = 20 } = {}) => {
    const R = Array.isArray(r) ? r : [r, r, r], go = turn ? turning(turn) : (p) => p;
    return loft(times(n + 1, (i) => { const b = -Math.PI / 2 + (Math.PI * i) / n; return times(m, (k) => { const a = (2 * Math.PI * k) / m; let p = [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)]; if (shape) p = shape(p); return add(at, go([p[0] * R[0], p[1] * R[1], p[2] * R[2]])); }); }), stuff, { caps: [false, false] });
  };
  // A thing turned on a lathe about a line from a to b: profile is [[distance along, radius], ...].
  const lathe = (a, b, profile, stuff, { round = 18 } = {}) => {
    const u = unit(sub(b, a)); let v = cross(u, [0, 0, 1]); if (len(v) < 1e-3) v = cross(u, [1, 0, 0]); v = unit(v); const s = unit(cross(v, u));
    return loft(profile.map(([t, r]) => times(round, (k) => { const q = (2 * Math.PI * k) / round; return add(add(add(a, u, t), v, Math.cos(q) * r), s, Math.sin(q) * r); })), stuff);
  };
  // A block with flat sides, from its middle.
  const block = (at, [w, h, d], stuff, { turn } = {}) => {
    const go = turn ? turning(turn) : (p) => p, q = (x, y, z) => add(at, go([(x * w) / 2, (y * h) / 2, (z * d) / 2]));
    for (const face of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [[-1, -1, 1], [-1, -1, -1], [1, -1, -1], [1, -1, 1]], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]]]) sheet([[q(...face[0]), q(...face[1])], [q(...face[3]), q(...face[2])]], stuff);
    return api;
  };
  // A cloth or a plate given as rows of points, seen from both sides.
  const sheet = (rows, stuff) => loft(rows, stuff, { caps: [false, false], open: true });
  const put = (other, { turn, at = [0, 0, 0], scale = 1 } = {}) => { const go = turn ? turning(turn) : (p) => p; for (const p of other.parts) parts.push({ ...p, rings: p.rings.map((r) => r.map((q) => add(at, go(q), scale))) }); return api; };
  const api = { parts, loft, tube, ball, lathe, block, sheet, put };
  return api;
}

// ---- light ----
// from points to the light. sky, earth and dark are what a mirror sees above, below and at the horizon.
const LIGHTS = {
  noon: { from: [-0.42, 0.8, 0.5], fill: 0.34, rim: 0.12 },
  gold: { from: [0.35, 0.34, -0.75], fill: 0.3, rim: 0.75 },
  fire: { from: [0.8, -0.1, 0.4], fill: 0.16, rim: 0.4 },
  moon: { from: [-0.5, 0.75, 0.1], fill: 0.2, rim: 0.4 },
  dawn: { from: [0.8, 0.35, 0.2], fill: 0.3, rim: 0.4 },
  lamp: { from: [0.6, 0.25, 0.7], fill: 0.16, rim: 0.1 },
};
const light = (name, own) => ({ ...LIGHTS[name] || LIGHTS.noon, ...own });

// Stuffs. tones run from dark to light, and cuts say how much light it takes to come to the next one.
const ramp = (dark, mid, lit, n) => times(n, (i) => { const t = i / (n - 1); return t < 0.5 ? mix(dark, mid, t * 2) : mix(mid, lit, t * 2 - 1); });
const even = (n, lo = 0.2, hi = 0.86) => times(n - 1, (i) => lo + ((hi - lo) * i) / Math.max(1, n - 2));
// Cloth, skin, leather, wood: what faces the light is lit.
const matte = (tones, { cuts, shine = 0 } = {}) => ({ kind: "matte", tones, cuts: cuts || even(tones.length), shine });
// Polished metal: it shows the sky, a dark line where the land ends, and the ground.
const metal = (tones, { cuts, rough = 0 } = {}) => ({ kind: "metal", tones, cuts: cuts || even(tones.length, 0.14, 0.9), rough });
const flat = (tint) => ({ kind: "flat", tones: [tint], cuts: [] });
// What a mirror shows in the direction r.
const mirror = (r, L) => { const up = r[1], sky = 0.5 + 0.34 * up, land = 0.36 + 0.24 * (-up - 0.2), sun = Math.max(0, dot(r, L.beam)); const base = up > 0.06 ? sky : up > -0.16 ? 0.05 : land; return base + 0.75 * sun ** 7 + 0.2 * sun ** 2; };

// ---- the press ----
// Blurs a field where the mask allows it.
function blur(f, w, h, r) {
  if (r < 1) return f;
  const t = new Float32Array(w * h), o = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += f[y * w + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[y * w + x] = s / n; s += f[y * w + Math.min(w - 1, x + r + 1)] - f[y * w + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
  return o;
}
// The outlines of all that lies above a level, as rings: those round a hole run the other way.
function contours(f, w, h, level) {
  const next = new Map(), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : f[y * w + x]), W = w + 2, id = (x, y, v) => ((y + 1) * W + x + 1) * 2 + v;
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const a = at(x, y) > level, b = at(x + 1, y) > level, c = at(x + 1, y + 1) > level, d = at(x, y + 1) > level, k = a * 8 + b * 4 + c * 2 + d;
    if (k === 0 || k === 15) continue;
    const T = id(x, y, 0), R = id(x + 1, y, 1), B = id(x, y + 1, 0), L = id(x, y, 1), go = (p, q) => next.set(p, q);
    if (k === 1) go(B, L); else if (k === 2) go(R, B); else if (k === 3) go(R, L); else if (k === 4) go(T, R); else if (k === 5) { go(T, L); go(B, R); } else if (k === 6) go(T, B); else if (k === 7) go(T, L); else if (k === 8) go(L, T); else if (k === 9) go(B, T); else if (k === 10) { go(L, B); go(R, T); } else if (k === 11) go(R, T); else if (k === 12) go(L, R); else if (k === 13) go(B, R); else go(L, B);
  }
  const point = (e) => { const v = e % 2, g = (e - v) / 2, x = (g % W) - 1, y = Math.floor(g / W) - 1, p = at(x, y), q = v ? at(x, y + 1) : at(x + 1, y), t = clamp((level - p) / (q - p || 1), 0.02, 0.98); return v ? [x, y + t] : [x + t, y]; };
  const rings = [];
  for (const start of [...next.keys()]) { if (!next.has(start)) continue; const ring = []; let e = start; while (next.has(e)) { const q = next.get(e); next.delete(e); ring.push(point(e)); e = q; } if (ring.length > 3) rings.push(ring); }
  return rings;
}
const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
function thin(p, off) {
  const keep = new Uint8Array(p.length), stack = [[0, p.length - 1]]; keep[0] = keep[p.length - 1] = 1;
  while (stack.length) { const [i, j] = stack.pop(), [a, b] = [p[i], p[j]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let far = off, k = 0; for (let m = i + 1; m < j; m++) { const d = l > 1e-6 ? Math.abs((b[0] - a[0]) * (a[1] - p[m][1]) - (a[0] - p[m][0]) * (b[1] - a[1])) / l : Math.hypot(p[m][0] - a[0], p[m][1] - a[1]); if (d > far) { far = d; k = m; } } if (k) { keep[k] = 1; stack.push([i, k], [k, j]); } }
  return p.filter((_, i) => keep[i]);
}
// A ring with fewer points, begun at its two farthest ends so that no corner is lost.
function ringThin(r, off) {
  let k = 0, far = 0; r.forEach((p, i) => { const d = Math.hypot(p[0] - r[0][0], p[1] - r[0][1]); if (d > far) { far = d; k = i; } });
  return [...thin(r.slice(0, k + 1), off).slice(0, -1), ...thin([...r.slice(k), r[0]], off).slice(0, -1)];
}
// All that is above a level in a field, as one plane of colour. to() takes a cell of the field to the sheet.
// Air and water have no straight edges: a long run gets back a little of the bend that thinning took from it.
const bent = (r) => r.flatMap((a, i) => { const b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(l / 19); if (n < 1 || Math.abs(b[0] - a[0]) > l * 0.2) return [a]; return [a, ...times(n, (k) => { const t = (k + 1) / (n + 1), w = 1.1 * (((Math.round(a[0] * 2) + k * 3) % 2) ? 1 : -1) * (1 + 0.3 * Math.sin(a[1] + k)); return [a[0] + (b[0] - a[0]) * t + w, a[1] + (b[1] - a[1]) * t]; })]; });
// snap: soft things such as steam do not need tenths, and half their numbers are shorter without them.
function plane(f, w, h, level, tint, { to, off = 0.22, least = 3, kind = "facet", unitArea = 1, snap = 0 } = {}) {
  const near = (v) => Math.round(v / snap) * snap, set = (r) => (snap ? bent(r).map(([x, y]) => [near(x), near(y)]).filter((q, i, a) => { const b = a[(i + 1) % a.length]; return q[0] !== b[0] || q[1] !== b[1]; }) : r);
  const rings = contours(f, w, h, level).filter((r) => Math.abs(area(r)) * unitArea > least).map((r) => set(ringThin(r.map(to), off))).filter((r) => r.length > 2);
  return rings.length ? K.shape(P.joined(rings), kind, tint) : null;
}
/**
 * A field of light printed in tones: value(x, y) gives a number for each point of the box, and each
 * cut that it passes lays the next colour on. For skies, water, mist and other great soft things.
 */
function field(box, value, cuts, tints, { cell = 4, off = 0.5, least = 40, soft = 0, kind = "facet", snap = 0.5 } = {}) {
  const [x0, y0, bw, bh] = box, w = Math.round(bw / cell) + 1, h = Math.round(bh / cell) + 1, to = ([x, y]) => [clamp(x0 + x * cell, x0, x0 + bw), clamp(y0 + y * cell, y0, y0 + bh)];
  let f = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f[y * w + x] = value(x0 + x * cell, y0 + y * cell);
  f = blur(f, w, h, soft);
  return group(cuts.map((c, i) => { const t = tints[Math.min(i, tints.length - 1)]; if (t && c <= -9) return K.shape([[x0, y0], [x0 + bw * 0.52, y0 - 0.6], [x0 + bw, y0], [x0 + bw, y0 + bh], [x0 + bw * 0.47, y0 + bh + 0.6], [x0, y0 + bh]], kind, t); return t && plane(f, w, h, c, t, { to, off, least, unitArea: cell * cell, kind, snap }); }));
}

// Where a point of a printed solid comes to stand on the sheet: for a rope, a flame or a name that belongs to it.
// Take the same at, scale, turn, depth and eye as for print().
function viewer({ at = [0, 0], scale = 1, turn = 0, depth = Infinity, eye = 0 } = {}) {
  const go = turning(typeof turn === "number" ? { yaw: turn } : turn);
  return (p) => { const q = go(p), k = depth === Infinity ? 1 : depth / (depth - q[2]); return [at[0] + q[0] * k * scale, at[1] - ((q[1] - eye) * k + eye) * scale, q[2], k]; };
}

/**
 * Prints a solid.
 *   at        where its origin comes to stand on the sheet; scale: units of the sheet to one of its own
 *   turn      { yaw, pitch, roll } or a number for yaw alone
 *   depth     how far off the eye is, in its own units: small is steep perspective. eye: height of the eye
 *   light     from LIGHTS or your own; the light stays where it is when the thing turns
 *   stuff     { name: matte(...) | metal(...) | flat(...) }
 *   glints    [{ from, tint, cuts, kind, at, far, wrap }], a second light that lays its own colour on what faces it, as a fire
 *             does; at and far are the place of the fire on the sheet and how far it reaches
 *   clip      ([x, y]) => true where it is seen: what stands under water or behind a bank is left out
 *   fine      cells to a unit of the sheet; off: how far an outline may stray; least: smallest plane kept
 *   lamp      (point, way it faces, stuff, how shut in it is, name) => tone: a light of your own, for a room where all of it comes through
 *             one hole. It takes the place of the light above. point is in the space of the solid after its turn
 *   under     the colour laid under everything, seen as a dark thread where two stuffs meet; false leaves it out
 */
function print(s, { at = [0, 0], scale = 1, turn = 0, depth = Infinity, eye = 0, light: L = LIGHTS.noon, stuff, glints = [], clip, fine = 2, off = 0.22, least = 2.4, under, hollow = 0.55, cast = true, soften = 1, lamp } = {}) {
  const go = turning(typeof turn === "number" ? { yaw: turn } : turn), beam = unit(L.from), near = (z) => (depth === Infinity ? 1 : depth / (depth - z));
  const see = (p) => { const q = go(p), k = near(q[2]); return [at[0] + q[0] * k * scale, at[1] - ((q[1] - eye) * k + eye) * scale, q[2], q]; };
  // Corners and faces, with a soft normal at every corner.
  const V = [], N = [], F = [], names = Object.keys(stuff);
  for (const p of s.parts) {
    const id = names.indexOf(p.stuff); if (id < 0) throw Error(`No stuff called ${p.stuff}`);
    const base = V.length, m = p.rings[0].length, n = p.rings.length, tri = (a, b, c) => F.push([a, b, c, id, F.length]);
    for (const r of p.rings) for (const q of r) { V.push(see(q)); N.push([0, 0, 0]); }
    const from = F.length;
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < (p.open ? m - 1 : m); k++) { const [a, b, c, d] = [base + i * m + k, base + i * m + ((k + 1) % m), base + (i + 1) * m + ((k + 1) % m), base + (i + 1) * m + k]; tri(a, b, c); tri(a, c, d); }
    for (const [end, on] of [[0, p.caps[0]], [n - 1, p.caps[1]]]) if (on && !p.open) { const c = V.length, r = p.rings[end], mid = r.reduce((t, q) => add(t, q, 1 / m), [0, 0, 0]); V.push(see(mid)); N.push([0, 0, 0]); for (let k = 0; k < m; k++) { const a = V.length; V.push(see(r[k]), see(r[(k + 1) % m])); N.push([0, 0, 0], [0, 0, 0]); if (end) tri(c, a, a + 1); else tri(c, a + 1, a); } }
    // Which way is out: away from the middle line of the ring it belongs to.
    let out = 0; const mids = p.rings.map((r) => go(r.reduce((t, q) => add(t, q, 1 / m), [0, 0, 0])));
    for (let j = from; j < F.length; j++) { const [a, b, c] = F[j], nn = cross(sub(V[b][3], V[a][3]), sub(V[c][3], V[a][3])); for (const v of [a, b, c]) N[v] = add(N[v], nn); const ring = Math.floor((a - base) / m); if (ring < n) out += dot(nn, sub(V[a][3], mids[ring])); }
    if (!p.open && out < 0) for (let v = base; v < V.length; v++) N[v] = [-N[v][0], -N[v][1], -N[v][2]];
    if (p.open) for (let v = base; v < V.length; v++) if (N[v][2] < 0) N[v] = [-N[v][0], -N[v][1], -N[v][2]];
  }
  if (!V.length) return group();
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]; for (const v of V) { x0 = Math.min(x0, v[0]); y0 = Math.min(y0, v[1]); x1 = Math.max(x1, v[0]); y1 = Math.max(y1, v[1]); }
  x0 = Math.max(x0, -30) - 3; y0 = Math.max(y0, -30) - 3; x1 = Math.min(x1, 1430) + 3; y1 = Math.min(y1, 990) + 3;
  const w = Math.max(2, Math.ceil((x1 - x0) * fine)), h = Math.max(2, Math.ceil((y1 - y0) * fine)), size = w * h; if (!(size > 0 && size < 4e7)) return group();
  const Z = new Float32Array(size).fill(-1e9), ID = new Int16Array(size).fill(-1), NX = new Float32Array(size), NY = new Float32Array(size), NZ = new Float32Array(size), PX = new Float32Array(size), PY = new Float32Array(size), PZ = new Float32Array(size);
  const nn = N.map(unit);
  const fillTri = (A, B, C, put, W, H) => {
    const minx = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]))), maxx = Math.min(W - 1, Math.floor(Math.max(A[0], B[0], C[0]))), miny = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]))), maxy = Math.min(H - 1, Math.floor(Math.max(A[1], B[1], C[1]))), d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
    if (Math.abs(d) < 1e-9) return;
    for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) { const a = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / d, b = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / d, c = 1 - a - b; if (a >= -1e-6 && b >= -1e-6 && c >= -1e-6) put(y * W + x, a, b, c); }
  };
  const S = V.map((v) => [(v[0] - x0) * fine - 0.5, (v[1] - y0) * fine - 0.5]);
  for (const [a, b, c, id] of F) fillTri(S[a], S[b], S[c], (i, u, v, t) => { const z = u * V[a][2] + v * V[b][2] + t * V[c][2]; if (z <= Z[i]) return; Z[i] = z; ID[i] = id; NX[i] = u * nn[a][0] + v * nn[b][0] + t * nn[c][0]; NY[i] = u * nn[a][1] + v * nn[b][1] + t * nn[c][1]; NZ[i] = u * nn[a][2] + v * nn[b][2] + t * nn[c][2]; PX[i] = u * V[a][3][0] + v * V[b][3][0] + t * V[c][3][0]; PY[i] = u * V[a][3][1] + v * V[b][3][1] + t * V[c][3][1]; PZ[i] = z; }, w, h);
  // What one part throws on another.
  let shaded = null;
  if (cast && beam[2] > -0.35) {
    const e1 = unit(cross(Math.abs(beam[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], beam)), e2 = cross(beam, e1), Q = V.map((v) => [dot(v[3], e1), dot(v[3], e2), dot(v[3], beam)]), lo = [0, 1].map((k) => Q.reduce((m, q) => Math.min(m, q[k]), Infinity)), hi = [0, 1].map((k) => Q.reduce((m, q) => Math.max(m, q[k]), -Infinity)), g = Math.min(900, Math.max(w, h)) / Math.max(hi[0] - lo[0], hi[1] - lo[1], 1e-6), sw = Math.ceil((hi[0] - lo[0]) * g) + 3, sh = Math.ceil((hi[1] - lo[1]) * g) + 3, D = new Float32Array(sw * sh).fill(-1e9), T = Q.map((q) => [(q[0] - lo[0]) * g + 1, (q[1] - lo[1]) * g + 1]);
    for (const [a, b, c] of F) fillTri(T[a], T[b], T[c], (i, u, v, t) => { const z = u * Q[a][2] + v * Q[b][2] + t * Q[c][2]; if (z > D[i]) D[i] = z; }, sw, sh);
    const slack = 2.2 / g + 0.02 * Math.max(hi[0] - lo[0], hi[1] - lo[1]) * 0.6;
    shaded = (i) => { const p = [PX[i], PY[i], PZ[i]], x = Math.round((dot(p, e1) - lo[0]) * g + 1), y = Math.round((dot(p, e2) - lo[1]) * g + 1); return x >= 0 && y >= 0 && x < sw && y < sh && D[y * sw + x] > dot(p, beam) + slack; };
  }
  // Hollows are darker: a point is shut in when what lies round it stands nearer to the eye.
  const zs = Float32Array.from(Z, (z) => (z < -1e8 ? 0 : z)), seen = Float32Array.from(Z, (z) => (z < -1e8 ? 0 : 1)), reach = Math.max(1, Math.round(2.4 * fine)), zb = blur(zs, w, h, reach), sb = blur(seen, w, h, reach), deepness = (hollow * scale) / 3;
  const tone = new Float32Array(size).fill(-1), glint = glints.map(() => new Float32Array(size));
  const Lr = { ...L, beam };
  for (let i = 0; i < size; i++) {
    if (ID[i] < 0) continue;
    if (clip) { const x = x0 + ((i % w) + 0.5) / fine, y = y0 + (Math.floor(i / w) + 0.5) / fine; if (!clip([x, y])) { ID[i] = -1; continue; } }
    const m = stuff[names[ID[i]]], l = Math.hypot(NX[i], NY[i], NZ[i]) || 1, n = [NX[i] / l, NY[i] / l, NZ[i] / l]; if (n[2] < 0) { n[0] = -n[0]; n[1] = -n[1]; n[2] = -n[2]; }
    const shut = clamp((zb[i] / (sb[i] || 1) - Z[i]) * deepness, 0, 0.5), dark = shaded && shaded(i) ? 1 : 0, edge = (1 - n[2]) ** 2.4;
    if (m.kind === "flat") { tone[i] = 0; continue; }
    if (lamp) { tone[i] = lamp([PX[i], PY[i], PZ[i]], n, m, shut, names[ID[i]]); continue; }
    const lamb = Math.max(0, dot(n, beam)) * (dark ? 0.12 : 1), rim = L.rim * edge * clamp(0.35 + dot(n, [beam[0], beam[1], 0]));
    if (m.kind === "metal") { const r = [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]; tone[i] = (dark ? 0.62 : 1) * mirror(r, Lr) + 0.16 * lamb + rim * 0.8 - shut; }
    else { const half = unit(add(beam, [0, 0, 1])); tone[i] = L.fill + (1 - L.fill) * lamb + 0.1 * n[1] + rim - shut + m.shine * Math.max(0, dot(n, half)) ** 18 * (dark ? 0 : 1); }
    glints.forEach((g, k) => { glint[k][i] = Math.max(0, dot(n, unit(g.from)) + (g.wrap || 0)) * (1 - shut) * (g.on && !g.on.includes(names[ID[i]]) ? 0 : 1) * (g.at ? Math.exp(-((Math.hypot(x0 + ((i % w) + 0.5) / fine - g.at[0], y0 + (Math.floor(i / w) + 0.5) / fine - g.at[1]) / g.far) ** 2)) : 1); });
  }
  // Each colour is laid within the smallest frame that holds its stuff.
  const out = [], frame = (test) => { let [a, b, c, d] = [w, h, -1, -1]; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (test(i)) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return c < 0 ? null : [Math.max(0, a - 4), Math.max(0, b - 4), Math.min(w - 1, c + 4), Math.min(h - 1, d + 4)]; };
  const layer = (box, test) => { if (!box) return () => {}; const [a, b, c, d] = box, W = c - a + 1, H = d - b + 1, mask = new Float32Array(W * H), to = ([x, y]) => [x0 + (x + a + 0.5) / fine, y0 + (y + b + 0.5) / fine]; return (more, tint, o = {}) => { for (let y = 0, j = 0; y < H; y++) for (let x = 0, i = (y + b) * w + a; x < W; x++, i++, j++) mask[j] = test(i) && more(i, j) ? 1 : 0; const p = plane(blur(mask, W, H, soften), W, H, 0.5, tint, { to, off, least, unitArea: 1 / (fine * fine), ...o }); if (p) out.push(p); }; };
  const used = names.filter((_, id) => ID.includes(id)), whole = (i) => ID[i] >= 0, all = layer(frame(whole), whole);
  // What there is most of is laid under everything in its darkest tone, and needs no plane of its own for that.
  const most = new Map(); for (let i = 0; i < size; i++) if (ID[i] >= 0) most.set(ID[i], (most.get(ID[i]) || 0) + 1);
  const main = names[[...most].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0], base = under === undefined ? stuff[main].tones[0] : under;
  if (base) all(() => true, base);
  for (const name of used) {
    const id = names.indexOf(name), m = stuff[name], mine = (i) => ID[i] === id, box = frame(mine), lay = layer(box, mine), [a, b, c, d] = box, W = c - a + 1, H = d - b + 1, v = new Float32Array(W * H), ok = new Float32Array(W * H);
    for (let y = 0, j = 0; y < H; y++) for (let x = 0, i = (y + b) * w + a; x < W; x++, i++, j++) if (mine(i)) { v[j] = tone[i]; ok[j] = 1; }
    const p = blur(v, W, H, 1), q = blur(ok, W, H, 1);
    if (m.tones[0] !== base) lay(() => true, m.tones[0], { least: least * 0.5 });
    m.cuts.forEach((cut, k) => lay((i, j) => p[j] / (q[j] || 1) > cut, m.tones[k + 1]));
  }
  glints.forEach((g, k) => (g.cuts || [0.35, 0.7]).forEach((c, j) => all((i) => glint[k][i] > c, Array.isArray(g.tint) ? g.tint[j] : g.tint, { kind: g.kind || "glow" })));
  return group(out);
}

// ---- steam and smoke ----
// Even noise in two or three directions, without a table: value() is smooth and between 0 and 1.
function noise(seed = 1) {
  const h = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647) + Math.imul(seed, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const value = (x, y, z = 0) => { const [i, j, k] = [x, y, z].map(Math.floor), s = [x - i, y - j, z - k].map((t) => t * t * (3 - 2 * t)), l = (a, b, t) => a + (b - a) * t; return l(l(l(h(i, j, k), h(i + 1, j, k), s[0]), l(h(i, j + 1, k), h(i + 1, j + 1, k), s[0]), s[1]), l(l(h(i, j, k + 1), h(i + 1, j, k + 1), s[0]), l(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), s[0]), s[1]), s[2]); };
  const many = (x, y, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * value(x, y, i * 7.1); t += a; a *= 0.52; x *= 2.03; y *= 2.03; } return s / t; };
  return { value, many };
}
/**
 * A cloud of steam, dust or smoke, heaped from round puffs [[x, y, r, z], ...] on the sheet.
 *   tones   from the shaded side to the lit one. light points to the light, z towards the reader
 *   curl    how ragged the puffs are; edge: a paler skin outside the cloud, laid on thinly, in this colour
 *   hold    (x, y) => 0..1 thins the cloud out where it is small
 */
function billow(puffs, { tones, cuts, light: from = [-0.5, 0.75, 0.45], curl = 0.3, cell = 1.6, off = 0.42, least = 16, seed = 3, edge, hold, kind = "facet", lift = 0, melt = 1, rough = 3, snap = 0.5 } = {}) {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, y, r] of puffs) { x0 = Math.min(x0, x - r * 1.35); y0 = Math.min(y0, y - r * 1.35); x1 = Math.max(x1, x + r * 1.35); y1 = Math.max(y1, y + r * 1.35); }
  x0 = Math.max(x0, -20); y0 = Math.max(y0, -20); x1 = Math.min(x1, 1420); y1 = Math.min(y1, 980);
  const w = Math.ceil((x1 - x0) / cell) + 1, h = Math.ceil((y1 - y0) / cell) + 1, Z = new Float32Array(w * h).fill(-1e9), wide = new Float32Array(w * h), nz = noise(seed), b = unit(from);
  for (const [cx, cy, r, z = 0] of puffs) {
    const R = r * 1.3, a0 = Math.max(0, Math.floor((cx - R - x0) / cell)), a1 = Math.min(w - 1, Math.ceil((cx + R - x0) / cell)), b0 = Math.max(0, Math.floor((cy - R - y0) / cell)), b1 = Math.min(h - 1, Math.ceil((cy + R - y0) / cell)), f = 2.6 / r;
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const x = x0 + i * cell, y = y0 + j * cell, d = Math.hypot(x - cx, y - cy) / r, q = d * (1 + curl * 1.5 * (nz.many(x * f + cx, y * f + cy, rough) - 0.5)); if (hold && hold(x, y) < q * 0.98) continue; if (q < 1) { const zz = z + r * Math.sqrt(1 - q * q); if (zz > Z[j * w + i]) Z[j * w + i] = zz; } if (q < 1.22) wide[j * w + i] = 1; }
  }
  const mask = Float32Array.from(Z, (z) => (z > -1e8 ? 1 : 0)), zs = Float32Array.from(Z, (z) => (z > -1e8 ? z : 0)), num = blur(zs, w, h, melt), den = blur(mask, w, h, melt), G = num.map((v, i) => (den[i] ? v / den[i] : 0)), r2 = Math.max(2, Math.round(9 / cell)), far = blur(zs, w, h, r2), fard = blur(mask, w, h, r2), tone = new Float32Array(w * h).fill(-1);
  const top = y0, deep = y1 - y0 || 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i; if (!mask[k]) continue; const get = (a, c) => { const q = clamp(c, 0, h - 1) * w + clamp(a, 0, w - 1); return mask[q] ? G[q] : G[k] - 2 * cell; }, n = unit([-(get(i + 1, j) - get(i - 1, j)) / (2 * cell), (get(i, j + 1) - get(i, j - 1)) / (2 * cell), 1]); tone[k] = 0.42 + 0.6 * dot(n, b) - clamp((far[k] / (fard[k] || 1) - G[k]) / 26, -0.12, 0.34) + lift * (0.5 - (j * cell + y0 - top) / deep); }
  const soft = blur(tone.map((v, i) => (mask[i] ? v : 0)), w, h, 1), sm = blur(mask, w, h, 1), to = ([x, y]) => [x0 + x * cell, y0 + y * cell], o = { to, off, least, unitArea: cell * cell, kind, snap }, field2 = new Float32Array(w * h);
  const lay = (test, tint, more) => { for (let i = 0; i < w * h; i++) field2[i] = test(i) ? 1 : 0; return plane(blur(field2, w, h, 1), w, h, 0.5, tint, { ...o, ...more }); };
  return group(edge && lay((i) => wide[i], edge, { kind: "glow" }), lay((i) => mask[i], tones[0]), (cuts || even(tones.length, 0.36, 0.86)).map((c, k) => lay((i) => mask[i] && soft[i] / (sm[i] || 1) > c, tones[k + 1])));
}

/**
 * Smoke, steam or dust that goes somewhere: great round lobes along a way, each with its own lit edge, the whole with a lit side
 * and a shaded one. Towards the end they are drawn out along the wind, part from each other and thin away.
 *   way    [[x, y, r], ...] from the source on; r is half its breadth there
 *   tones  from the shaded side to the lit one: near to each other for steam, farther apart for smoke. light points to the light
 *   lobes  how many to a breadth of the way; loose: from where on it comes apart, 0..1; veil: a thin skin of this colour round it
 *   form   how much each lobe is modelled for itself; hold: (x, y) => 0..1 where something cuts it off
 */
function plume(way, { tones, cuts, light: from = [-0.6, 0.8], lobes = 1.5, loose = 0.62, veil, hold, seed = 3, cell = 2.4, off = 0.7, least = 70, snap = 0.5, kind = "facet", form = 0.8, stretch = 1 } = {}) {
  const pts = [], n0 = way.length; for (let i = 0; i < n0 - 1; i++) { const at = (k) => way[Math.max(0, Math.min(n0 - 1, k))], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < 12; k++) { const t = k / 12; pts.push([0, 1, 2].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); } } pts.push(way[n0 - 1]);
  const run = [0]; for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const all = run[run.length - 1], r1 = dice(seed), balls = [], b = unit([from[0], -from[1], 0]), nz = noise(seed);
  let s = 0, k = 0; while (s <= all) {
    let i = run.findIndex((v) => v >= s); if (i < 1) i = 1; const f = (s - run[i - 1]) / (run[i] - run[i - 1] || 1), [x, y, r] = lerp(pts[i - 1], pts[i], f), u = [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]], l = Math.hypot(...u) || 1, d = [u[0] / l, u[1] / l], t = s / all, q = Math.max(0, (t - loose) / (1 - loose || 1));
    // One in the middle, and two that swell out at the sides by turns.
    balls.push({ x, y, r: r * (0.82 - 0.42 * q), z: -r * 0.1, d, t, q });
    for (const m of [1, -1]) { const w = r * r1(0.46, 0.7) * (1 - 0.45 * q), o = m * r * r1(0.5, 0.78) * (1 + 0.35 * q), e = r * r1(-0.35, 0.35); if (q > 0.25 && r1(0, 1) < q * 0.75) continue; balls.push({ x: x - d[1] * o + d[0] * e, y: y + d[0] * o + d[1] * e, r: w, z: r * r1(0.05, 0.4), d, t, q }); }
    s += (r / lobes) * (1 + 1.1 * q); k++;
  }
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity]; for (const { x, y, r, q } of balls) { const e = r * (1.4 + 2 * q * stretch); x0 = Math.min(x0, x - e); y0 = Math.min(y0, y - e); x1 = Math.max(x1, x + e); y1 = Math.max(y1, y + e); }
  x0 = Math.max(x0, -20); y0 = Math.max(y0, -20); x1 = Math.min(x1, 1420); y1 = Math.min(y1, 980);
  const w = Math.ceil((x1 - x0) / cell) + 1, h = Math.ceil((y1 - y0) / cell) + 1, N = w * h, body = new Float32Array(N).fill(-1), top = new Float32Array(N).fill(-1e9), tone = new Float32Array(N), sum = new Float32Array(N);
  for (const o of balls) {
    const long = o.r * (1 + 1.5 * o.q * stretch), wide = o.r * (1 - 0.35 * o.q), e = long * 1.35, a0 = Math.max(0, Math.floor((o.x - e - x0) / cell)), a1 = Math.min(w - 1, Math.ceil((o.x + e - x0) / cell)), b0 = Math.max(0, Math.floor((o.y - e - y0) / cell)), b1 = Math.min(h - 1, Math.ceil((o.y + e - y0) / cell));
    for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
      const x = x0 + i * cell - o.x, y = y0 + j * cell - o.y, p = (x * o.d[0] + y * o.d[1]) / long, c = (-x * o.d[1] + y * o.d[0]) / wide, d = Math.hypot(p, c) * (1 + 0.24 * (nz.many((x + o.x) / (o.r * 0.62), (y + o.y) / (o.r * 0.62), 2) - 0.5)), g = j * w + i; if (d > 1.25) continue;
      if (1 - d > body[g]) body[g] = 1 - d; if (d >= 1) continue;
      const z = o.z + o.r * Math.sqrt(1 - d * d), lit = 0.8 * (x * b[0] + y * b[1]) / o.r + 0.75 * Math.sqrt(1 - d * d) - 0.42, m = clamp((z - top[g]) / (o.r * 0.12)); if (z > top[g]) { tone[g] = tone[g] * (1 - m) + lit * m; top[g] = z; } sum[g] = 1;
    }
  }
  // The great form: how far a point lies to the lit side of the whole.
  const far = Math.max(3, Math.round(way.reduce((v, p) => Math.max(v, p[2]), 0) / cell * 0.7)), mass = blur(blur(sum, w, h, far), w, h, far), near = blur(tone, w, h, 1), one = blur(sum, w, h, 1), val = new Float32Array(N);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const g = j * w + i, a = clamp(i - far, 0, w - 1), c = clamp(i + far, 0, w - 1), e = clamp(j - far, 0, h - 1), f = clamp(j + far, 0, h - 1), gx = mass[j * w + a] - mass[j * w + c], gy = mass[e * w + i] - mass[f * w + i]; val[g] = 0.5 + 0.44 * (gx * b[0] + gy * b[1]) + form * 0.52 * (near[g] / (one[g] || 1)); if (hold) body[g] = Math.min(body[g], hold(x0 + i * cell, y0 + j * cell) - 0.5); }
  const edge = blur(body, w, h, 1), to = ([x, y]) => [x0 + x * cell, y0 + y * cell], lay = (f, tint, more) => plane(f, w, h, 0, tint, { to, off, least, unitArea: cell * cell, kind, snap, ...more });
  return group(veil && lay(edge.map((v) => v + 0.13), veil, { kind: "glow" }), lay(edge, tones[0]), (cuts || even(tones.length, 0.36, 0.72)).map((c, i) => lay(val.map((v, g) => Math.min(v - c, edge[g] - 0.03 * (i + 1))), tones[i + 1])));
}

/**
 * What water does when it is thrown, and fire: a mask that you give, torn by noise that runs along the way they go.
 *   body   (x, y) => how much of it is here: above 0 inside, 1 where it is thick
 *   grain  [across, along, angle]: how fine the threads are, and which way they run; tear: how deep they cut
 */
function torn(box, body, { tones, cuts, grain = [4, 14, 90], tear = 0.9, seed = 5, cell = 1.2, off = 0.36, least = 5, snap = 0, kind, soft = 1 } = {}) {
  const nz = noise(seed), a = (grain[2] * Math.PI) / 180, c = Math.cos(a), d = Math.sin(a);
  return field(box, (x, y) => { const b = body(x, y); return b < -1 ? b : b + (nz.many((x * c + y * d) / grain[1], (-x * d + y * c) / grain[0], 3) - 0.5) * tear * 2; }, cuts, tones, { cell, off, least, soft, snap, kind });
}

module.exports = { plume, torn, add, sub, dot, cross, len, unit, lerp, clamp, step, mix, turning, curve, joint, solid, LIGHTS, light, ramp, matte, metal, flat, blur, contours, plane, field, print, viewer, noise, billow };
