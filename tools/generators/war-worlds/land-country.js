// The country round London as it lies under the balloon on a clear June morning: sky and sea in the east, the light over the hills,
// woods and rivers. Everything has the shape of the real ground (land-ground.json); only the tones are painted.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const S = require("./sculpt");
const E = require("./land-eye");
const { clamp, step, mix } = S;

const SHEET = [0, 0, 1400, 960], CUT = [-4, -4, 1404, 964];
const nz = S.noise(7), nq = S.noise(23);
const area = (r) => r.reduce((s, [x, y], i) => { const [X, Y] = r[(i + 1) % r.length]; return s + x * Y - X * y; }, 0) / 2;
const walk = (tones, n) => K.times(n, (i) => { const t = (i / (n - 1)) * (tones.length - 1), k = Math.min(tones.length - 2, Math.floor(t)); return mix(tones[k], tones[k + 1], t - k); });
// Like field() of the sculptor, for ground that is full of small holes and necks. The renderer tells the outlines of one shape apart
// by the points at which they close, so here no point of a layer is used twice.
// Nothing in open country runs dead straight for long.
const rough = (r) => r.flatMap((a, i) => { const b = r[(i + 1) % r.length], h = Math.abs(b[1] - a[1]); return h > 13 && Math.abs(b[0] - a[0]) < h * 0.12 ? [a, [Math.round((a[0] + b[0]) / 2) + (i % 2 ? 2.5 : -2.5), Math.round((a[1] + b[1]) / 2)]] : [a]; });
function rings(list, snap = 1) {
  const used = new Set();
  return list.map((r) => r.map(([x, y]) => [Math.round(x / snap) * snap, Math.round(y / snap) * snap]).filter((q, k, all) => { const b = all[(k + 1) % all.length]; return q[0] !== b[0] || q[1] !== b[1]; })).filter((r) => r.length > 2).map(rough).map((r) => r.map(([x, y]) => { let q = [x, y], k = 0; while (used.has(q.join())) { k++; q = [+(x + 0.1 * (k % 5)).toFixed(1), +(y + 0.1 * Math.floor(k / 5)).toFixed(1)]; } used.add(q.join()); return q; }));
}
const shape = (list, tint, { kind = "facet", snap = 1 } = {}) => { const r = rings(list, snap); return r.length ? K.shape(P.joined(r), kind, tint) : null; };
function layer(box, value, cuts, tints, { cell = 4, off = 0.5, least = 40, soft = 0, kind = "facet", snap = 1 } = {}) {
  const [x0, y0, bw, bh] = box, w = Math.round(bw / cell) + 1, h = Math.round(bh / cell) + 1;
  let f = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f[y * w + x] = value(x0 + x * cell, y0 + y * cell);
  if (soft) f = S.blur(f, w, h, soft);
  return K.group(cuts.map((c, i) => {
    const tint = tints[Math.min(i, tints.length - 1)];
    if (c <= -9) return K.shape([[x0, y0], [x0 + bw * 0.52, y0 - 0.6], [x0 + bw, y0], [x0 + bw, y0 + bh], [x0 + bw * 0.47, y0 + bh + 0.6], [x0, y0 + bh]], kind, tint);
    return shape(S.contours(f, w, h, c).filter((r) => Math.abs(area(r)) * cell * cell > least).map((r) => {
      const p = r.map(([x, y]) => [clamp(x0 + x * cell, x0, x0 + bw), clamp(y0 + y * cell, y0, y0 + bh)]); let n = 0; p.forEach((q, k) => { if (K.dist(q, p[0]) > K.dist(p[n], p[0])) n = k; });
      return [...M.simplify(p.slice(0, n + 1), off).slice(0, -1), ...M.simplify([...p.slice(n), p[0]], off).slice(0, -1)];
    }), tint, { kind, snap });
  }));
}
// The light comes from the east-south-east, a third of the way up the sky.
const SUN = [0.86, -0.34];

// The rim of the world and the sky behind it, brightest where the sea meets it.
const arc = (r, from, to, n = 34) => K.times(n, (k) => { const q = from + ((to - from) * k) / (n - 1); return [E.MID[0] + r * Math.cos(q), E.MID[1] + r * Math.sin(q)]; });
function sky() {
  const tones = walk(["#fff4cf", "#f7e5b4", "#e6dcb8", "#c9d2c6", "#a4bfc4", "#86a9b6"], 9);
  return K.group(tones.map((t, i) => { const r = E.RIM + [0, 6, 15, 27, 42, 60, 82, 108, 138][i], up = arc(r, -0.62, 0).filter(([x, y]) => x < 1404 && y > -4), low = arc(r, 0, 0.62).filter(([x, y]) => x < 1404 && y < 964);
    return K.group(up.length > 1 && P.facet([[up[0][0] - 2, -4], ...up, [1404, up.at(-1)[1]], [1404, -4]], t, false), low.length > 1 && P.facet([[1404, low[0][1]], ...low, [low.at(-1)[0] - 2, 964], [1404, 964]], t, false), i === 0 && P.facet([[1360, 300], ...arc(r, -0.22, 0.22).filter(([x]) => x < 1404), [1360, 690], [1404, 690], [1404, 300]], t, false)); }));
}

// Water and its islands, on the sheet.
function shore(reach = 0.8) {
  const way = Math.sign(area(E.pairs(E.D.coast[0])));
  const rings = E.D.coast.map(E.pairs).map((ring) => ({ sea: Math.sign(area(ring)) === way, pts: ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], n = Math.max(1, Math.ceil(K.dist(p, q) / 4)); return K.times(n, (k) => E.to([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n])); }) }));
  return rings.map((r) => { const c = M.clip(r.pts, CUT); return { ...r, pts: c.length ? M.simplify([...c, c[0]], reach).slice(0, -1) : [] }; }).filter((r) => r.pts.length > 3 && Math.abs(area(r.pts)) > 9);
}
// Beyond the ground that was measured the sea goes on to the rim.
const edge = (q) => { const x = Math.cos(q), y = -Math.sin(q), d = Math.min((172 - E.UNDER[0]) / x, y > 0 ? (82 - E.UNDER[1]) / y : (-67 - E.UNDER[1]) / y), p = E.to([E.UNDER[0] + x * d, E.UNDER[1] + y * d]); return p; };
const OPEN = [...arc(E.RIM + 1, -0.63, 0.7, 50), ...K.times(60, (k) => edge(0.7 - (1.33 * k) / 59))];
// Which cells of the sheet are water, two units wide.
function wetness(shores) {
  const w = 701, h = 481, f = new Uint8Array(w * h);
  for (const { sea, pts } of [{ sea: true, pts: OPEN }, ...shores]) for (let j = 0; j < h; j++) { const y = j * 2 + 0.01, xs = []; for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) { const [a, b] = pts[i], [c, d] = pts[k]; if (b > y !== d > y) xs.push(a + ((c - a) * (y - b)) / (d - b)); } xs.sort((a, b) => a - b); for (let q = 0; q + 1 < xs.length; q += 2) for (let i = Math.max(0, Math.ceil(xs[q] / 2)); i <= Math.min(w - 1, xs[q + 1] / 2); i++) f[j * w + i] = sea ? 1 : 0; }
  return (x, y) => (x < 0 || y < 0 || x > 1400 || y > 960 ? 0 : f[Math.round(y / 2) * w + Math.round(x / 2)]);
}

// The sun stands in the east-south-east, half-way up, so its image lies on the water at the mouth of the Thames.
const GLEAM = [1010, 560];
function sea(shores) {
  const wet = wetness(shores), tones = ["#7a9fa9", "#92b1b1", "#b4c6b6", "#dbd9b2", "#faecc0"];
  const light = layer([560, 0, 840, 960], (x, y) => {
    if (!wet(x, y)) return -0.4;
    const d = Math.hypot((x - GLEAM[0]) / 1.25, y - GLEAM[1]), r = E.far([x, y]), a = Math.atan2(y - E.MID[1], x - E.MID[0]), swell = nq.many(a * 34, r / 6.5, 3) - 0.5;
    return 0.94 - d / 420 + step(860, 899, r) * 0.55 + swell * (0.62 - 0.2 * step(200, 420, d));
  }, [0.14, 0.32, 0.52, 0.7, 0.86], tones, { cell: 3.5, off: 1.2, least: 80 });
  const ground = K.group(P.facet(OPEN, "#668f9e", false), shores.filter((r) => r.sea).map((r) => shape([r.pts], "#668f9e")));
  return { ground, light, isles: K.group(shores.filter((r) => !r.sea).map((r) => shape([r.pts], "#c5c59b"))), wet };
}

// Fields and downs. The near country is straw and pale green, the far one blue with air.
function land() {
  const airy = (x, y) => E.far([x, y]) / 900 + (nz.many(x / 70, y / 70, 3) - 0.5) * 0.13 + step(660, 960, y) * 0.17; // the hills that rise southward of the river are blue
  const air = layer(SHEET, airy, [-9, 0.34, 0.44, 0.53, 0.62, 0.71, 0.8], ["#eae0b4", "#e3dcb5", "#dad8b8", "#cfd3bc", "#c4cdc1", "#b9c7c5", "#b3c4c7"], { cell: 9, off: 1.6, least: 900 });
  const slope = (x, y) => { const g = E.back([x, y]); if (!g) return 0; const h = 0.4, dx = (E.height([g[0] + h, g[1]]) - E.height([g[0] - h, g[1]])) / (2 * h), dy = (E.height([g[0], g[1] + h]) - E.height([g[0], g[1] - h])) / (2 * h); return -(dx * SUN[0] + dy * SUN[1]) * (0.75 + 0.6 * clamp(E.far([x, y]) / 600)); };
  const relief = (sign, cuts, kind, tint) => layer(SHEET, (x, y) => sign * slope(x, y), cuts, [tint], { cell: 4, off: 1.3, least: 170, soft: 1, kind });
  const lee = (x, y) => -slope(x, y) * (1 - 0.45 * step(520, 380, y)); // the hills of the south are the higher ones and make the picture
  const near = (x, y) => step(600, 520, E.far([x, y]));
  const dim = (v, tints, k) => layer(SHEET, (x, y) => lee(x, y) - 60 * (k ? near(x, y) : 1 - near(x, y)), v, tints, { cell: 4, off: 1.1, least: 160, soft: 2 });
  return K.group(air, relief(1, [13, 28], "glow", "#fff6d2"), dim([12, 26], ["#c9cba2", "#adb68d"], 0), dim([14, 30], ["#a9b9b3", "#95abae"], 1));
}

function woods() {
  const thick = (x, y) => { const g = E.back([x, y]); return g && g[0] > -29 ? E.wood(g) / 16 + (nz.many(x / 7, y / 7, 2) - 0.5) * 0.3 : 0.2 + nz.many(x / 34 + 9, y / 20, 3) * 0.55; };
  const near = layer(SHEET, (x, y) => thick(x, y) - step(430, 620, E.far([x, y])) * 0.6, [0.44, 0.64], ["#c6c69a", "#a5b080"], { cell: 4, off: 1.3, least: 190, soft: 1 });
  const far = layer(SHEET, (x, y) => thick(x, y) - step(560, 460, E.far([x, y])) * 0.6, [0.48], ["#aebaa5"], { cell: 4.5, off: 1.3, least: 200, soft: 1 });
  return K.group(near, far);
}

// The rivers that the story needs, and a few that show how the country runs.
const RIVERS = { "River Thames": 3, "River Wey": 1.8, "River Mole": 1.6, "River Lea": 1.7, "River Colne": 1.2, "River Roding": 1.1, "River Medway": 1.8, "River Chelmer": 1.1, "River Darent": 1, "River Wandle": 1.2, "River Brent": 1.1, "River Stort": 1, "River Crouch": 1.1, "River Can": 1, "River Mimram": 0.9 };
function rivers(clear) {
  return K.group(E.D.rivers.filter(([n, l]) => RIVERS[n] && l > 7).map(([n, , flat]) => {
    const tidal = (p) => n === "River Thames" && p[0] > -13.2, pts = E.pairs(flat).filter((p) => !tidal(p) && p[0] < 66);
    return pts.length > 1 && K.group(E.run(pts).flatMap(clear).map((r) => { const l = M.simplify(r, 1.15), w = RIVERS[n]; return l.length > 1 && shape([K.ribbon(l, w, w)], "#5d8a9b", { snap: 0.5 }); }));
  }));
}

module.exports = { layer, rings, shape, SHEET, CUT, GLEAM, SUN, arc, nz, nq, walk, area, sky, shore, sea, land, woods, rivers };
