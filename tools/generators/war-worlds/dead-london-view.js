// The Voice in the Empty City: what one sees from the top of Primrose Hill towards the south, at sunrise. Every street, park, water and
// building stands in its true direction, and the farther off the higher on the sheet, as in a view from a balloon; heights are drawn larger.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const G = require("./dead-london-ground");
const { times, dice, group } = K;
const { clamp, step, mix, field, noise, solid, matte, flat } = S;

const HORIZON = 240, nz = noise(23), nq = noise(57), TURN = 180 / Math.PI;
// From metres east and north of the hill, and metres up, to the sheet. up: how much larger heights are drawn.
const far = (x, y) => Math.hypot(x, y) / 1000;
const aim = (x, y) => (Math.atan2(x, y) * TURN + 360) % 360;
const see = (x, y, h = 0, up = 2.2) => { const d = far(x, y); return [92 + (aim(x, y) - 122.2) * 13.3, HORIZON + 255 / d ** 0.53 - (h * up * 0.78) / d]; };
// How far off the ground is that lies at a height of the sheet.
const depth = (y) => (255 / Math.max(1, y - HORIZON)) ** (1 / 0.53);
const inside = (p, x, y) => { let on = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };
// What is far off is pale: gold to the left, where the sun is, and blue to the right.
// In a few steps only, so that what has one colour can be one shape.
const AIR = (x) => mix("#ecd9b0", "#c3c9c6", x < 520 ? 0.12 : x < 960 ? 0.5 : 0.85);
const hazed = (tint, d, x) => mix(tint, AIR(x), d < 1.25 ? 0.08 : d < 2.1 ? 0.2 : d < 2.9 ? 0.32 : d < 4.2 ? 0.46 : 0.6);

// ---- the sky: gold where the sun comes up, outside the picture on the left, and clear blue away from it ----
function sky() {
  const path = ["#6f98b4", "#82a7be", "#98b8c6", "#afc8cb", "#c6d5cb", "#dadec5", "#eedfae", "#f9dc96", "#ffd985", "#ffe7a8"];
  return field([0, 0, 1400, 330], (x, y) => { const low = clamp(y / 262), near = 1 - step(-120, 1500, x); return 0.03 + 0.5 * low ** 1.5 * (0.72 + 0.5 * near) + 0.42 * near ** 1.25 * (0.55 + 0.45 * low) + (nz.many(x / 420, y / 70, 2) - 0.5) * 0.05; }, [-9, ...times(9, (i) => 0.09 + i * 0.098)], path, { cell: 7, off: 1.1, soft: 4, least: 600 });
}
// The Surrey hills, and before them the ridge of Norwood with the Crystal Palace.
function hills() {
  const line = (list, amp, seed) => K.rough(list, { amp, seed, closed: false }), land = (list, tint) => P.facet([...list, [1400, 330], [0, 330]], tint, false);
  const down = line([[0, 239], [140, 236], [300, 233], [430, 229], [610, 231], [760, 227], [900, 231], [1040, 226], [1190, 230], [1300, 233], [1400, 231]], 1.6, 4);
  const ridge = line([[0, 262], [150, 264], [300, 262], [380, 256], [440, 249], [500, 245], [560, 247], [630, 254], [720, 261], [840, 265], [960, 262], [1060, 256], [1130, 253], [1210, 255], [1300, 262], [1400, 264]], 1.8, 9);
  return group(land(down, "#b3c3c6"), land(ridge, "#9fb2b6"));
}
// The two water towers, nine miles off, that glitter like two silver rods, and the glass hall between them.
function palace() {
  const x = 506, y = 247, rod = (q) => group(P.facet([[q - 2.4, y + 2], [q - 2, y - 39], [q + 2, y - 39], [q + 2.4, y + 2]], "#8fa3ad", false), P.facet([[q - 2.4, y + 2], [q - 2, y - 39], [q + 0.3, y - 39], [q + 0.3, y + 2]], "#ffffff", false), P.facet([[q - 3.2, y - 39], [q - 1.6, y - 44], [q + 1.6, y - 44], [q + 3.2, y - 39]], "#f4f6ef", false));
  const hall = [[x - 20, y + 3], [x - 20, y - 5], [x - 9, y - 6], [x - 8, y - 12], [x - 4, y - 15], [x + 4, y - 15], [x + 8, y - 12], [x + 9, y - 6], [x + 20, y - 5], [x + 20, y + 3]];
  return group(P.facet(hall, "#7f97a3", false), P.facet([[x - 20, y - 1], [x - 20, y - 5], [x - 9, y - 6], [x - 8, y - 12], [x - 4, y - 15], [x + 1, y - 15], [x - 3, y - 9], [x - 5, y - 1]], "#e6ecea", false), rod(x - 27), rod(x + 27));
}

// ---- the ground of the city: dust, parks, the river ----
const outline = (list, off = 0.6) => list.map(([x, y]) => see(x, y));
function floor() {
  const dust = field([0, 286, 1400, 420], (x, y) => 0.5 + (nz.many(x / 90, y / 9, 3) - 0.5) * 0.8 - 0.25 * step(300, 640, y), [-9, 0.36, 0.56, 0.72], ["#a9977c", "#bba785", "#ccb68e", "#dcc79b"], { cell: 5, off: 1, least: 120, soft: 2 });
  const green = (list, a) => P.facet(K.smooth(outline(list), 26, true), a, false);
  const haze = (top, y, tint, seed) => P.facet([...K.rough([[0, y], [300, y + 2], [620, y - 2], [900, y + 3], [1160, y - 1], [1400, y + 1]], { amp: 2.4, seed, closed: false }), [1400, top], [0, top]], tint, false);
  return group(dust, haze(283, 309, "#b9ae98", 3), haze(283, 296, "#aeafa6", 6), green(G.hyde, "#a9ad7d"), green(G.green, "#a9b088"));
}
function river() {
  const seen = G.thames.map((p) => p.filter(([, y]) => y < -200)).filter((p) => p.length > 3).map((p) => outline(p)).filter((p) => p.some(([x]) => x > 0 && x < 1400));
  return group(seen.map((p) => P.facet(p.map(([x, y]) => [clamp(x, -5, 1405), y]), "#e9ead2", false)));
}

// ---- his way ----
// Every street of it is a real street. 
// Over the bridge of the Serpentine and through Hyde Park to the Marble Arch he goes by the paths.
// Round the sharp perspective hairpin at St. Edmund's Terrace (~1118, 584) so the way sweeps smoothly into the climb.
const backRaw = outline(G.back).slice(1);
const backSmooth = [...backRaw.slice(0, -3), ...K.smooth([backRaw[backRaw.length - 3], [1156, 568], [1142, 579], [1156, 588], [1202, 594], backRaw[backRaw.length - 1]], 10, false)];
const WAY = { park: [[1018, 359], [1005, 361.5], [997, 364], [989, 372.5], [930, 378], [868, 382], [809, 384]], south: outline(G.south).slice(0, -3), north: outline(G.north), back: backSmooth };
const samples = [WAY.north, WAY.back].flatMap((p) => p.slice(1).flatMap(([x, y], i) => { const [a, b] = p[i], n = Math.max(1, Math.round(Math.hypot(x - a, y - b) / 2.5)); return times(n, (k) => [a + ((x - a) * k) / n, b + ((y - b) * k) / n]); }));
const hides = (pts) => samples.some(([x, y]) => inside(pts, x, y));

// ---- houses ----
// Terraces as long blocks under a ridged roof. Only what is seen of them is kept. Where a terrace would hide his way it is lower, or left out.
const SUN = [Math.sin((58 * Math.PI) / 180), Math.cos((58 * Math.PI) / 180)];
let built = null;
function build() {
  if (built) return built;
  const r = dice(31), faces = [], T = G.terraces, all = times(T.length / 5, (i) => T.slice(i * 5, i * 5 + 5));
  for (const [x0, y0, x1, y1, main] of all) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = far(mx, my), [sx] = see(mx, my); if (sx < -60 || sx > 1460 || d < 0.47) continue;
    const l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], n = [-u[1], u[0]], deep = 7.5, tall = (main ? 17 : 13) * r(0.86, 1.16), stucco = r() < (sx > 900 && d < 1.9 ? 0.75 : 0.42), white = r() < 0.09;
    const lit = (q) => q[0] * SUN[0] + q[1] * SUN[1], seen = (q, a, b) => q[0] * -(mx + u[0] * a * l / 2 + n[0] * b * deep) + q[1] * -(my + u[1] * a * l / 2 + n[1] * b * deep) > 0;
    const wall = (k) => (k > 0.72 ? (stucco ? "#fff0c4" : "#f3c78f") : k > 0.3 ? (stucco ? "#e9d0a0" : "#d2a27a") : k > -0.2 ? (stucco ? "#bfa88e" : "#a5806f") : stucco ? "#918489" : "#7d6569"), slate = (k) => (k > 0.6 ? "#dfb681" : k > 0.2 ? "#a99583" : k > -0.3 ? "#83777b" : "#666071");
    const shape = (k) => { const high = tall * k, top = high + 5.5 * k, c = (a, b, h) => see(mx + u[0] * a * l / 2 + n[0] * b * deep, my + u[1] * a * l / 2 + n[1] * b * deep, h), out = [], add = (pts, tint, kind) => out.push({ pts: pts.map((p) => p.map((v) => Math.round(v * 2) / 2)), tint: hazed(tint, d, sx), kind, d });
      for (const s of [1, -1]) if (seen([n[0] * s, n[1] * s], 0, s)) { add([c(-1, s, 0), c(-1, s, high), c(1, s, high), c(1, s, 0)], wall(lit(n) * s), "wall"); if (d < 0.74) { const m = Math.max(3, Math.round(l / 11)); for (const [lo, hi] of [[0.16, 0.38], [0.56, 0.8]]) for (let i = 0; i < m; i++) { const a = -0.88 + (1.76 * (i + 0.28)) / m, b = a + (0.8 / m); add([c(a, s, lo * high), c(a, s, hi * high), c(b, s, hi * high), c(b, s, lo * high)], lit(n) * s > 0.3 ? "#a58a77" : "#5d4f58", "stack"); } } }
      for (const s of [1, -1]) if (seen([u[0] * s, u[1] * s], s, 0)) add([c(s, -1, 0), c(s, -1, high), c(s, 0, top), c(s, 1, high), c(s, 1, 0)], wall(lit(u) * s), "end");
      const [near, off] = seen(n, 0, 1) ? [1, -1] : [-1, 1];
      for (const s of [off, near]) add([c(-1, s, high), c(-1, 0, top), c(1, 0, top), c(1, s, high)], white && s === near ? "#ffffff" : slate(lit(n) * s), "roof");
      if (d < 1.62) { const m = Math.max(2, Math.round(l / 34)); for (let i = 0; i < m; i++) { const a = -0.92 + (1.84 * i) / (m - 1), p = c(a, 0, top - 1), q = c(a, 0, top + 4.5), w = Math.max(0.9, 1.5 / d); add([[p[0] - w, p[1]], [q[0] - w, q[1]], [q[0] + w, q[1]], [p[0] + w, p[1]]], "#8d6655", "stack"); } }
      return out; };
    for (const k of [1, 0.66, 0.42]) { const got = shape(k); if (!got.some((f) => f.kind !== "stack" && hides(f.pts))) { faces.push(...got); break; } }
  }
  // Who hides whom: the near ones are painted over the far ones.
  const W = 1400, H = 700, id = new Int32Array(W * H).fill(-1), full = new Float32Array(faces.length), left = new Float32Array(faces.length);
  faces.forEach((f, i) => { if (f.kind === "stack") { full[i] = left[i] = 99; return; } const ys = f.pts.map((p) => p[1]), a = Math.max(0, Math.floor(Math.min(...ys))), b = Math.min(H - 1, Math.ceil(Math.max(...ys))); for (let y = a; y <= b; y++) { const xs = []; f.pts.forEach(([px, py], j) => { const [qx, qy] = f.pts[(j + 1) % f.pts.length]; if (py > y + 0.5 !== qy > y + 0.5) xs.push(px + ((qx - px) * (y + 0.5 - py)) / (qy - py)); }); xs.sort((p, q) => p - q); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.round(xs[k])); x < Math.min(W, Math.round(xs[k + 1])); x++) { id[y * W + x] = i; full[i]++; } } });
  for (const v of id) if (v >= 0) left[v]++;
  return (built = faces.filter((f, i) => left[i] >= (f.d > 2.6 ? (f.kind === "end" ? 15 : 19) : f.kind === "end" ? 7 : 12) && left[i] > full[i] * 0.27));
}
// The houses that stand between two distances, in kilometres.
const houses = (from = 0, to = 99) => pack(build().filter((f) => f.d >= from && f.d < to));
// Faces that do not lie over one another and have one colour become one shape: a face may sink back past those that it does not touch.
function pack(faces) {
  const layers = [];
  for (const f of faces) {
    const xs = f.pts.map((p) => p[0]), ys = f.pts.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; let at = -1;
    for (let i = layers.length - 1; i >= 0; i--) { const l = layers[i]; if (l.tint === f.tint) { at = i; } if (l.boxes.some((b) => b[0] < box[2] - 0.6 && box[0] < b[2] - 0.6 && b[1] < box[3] - 0.6 && box[1] < b[3] - 0.6)) break; }
    if (at < 0) layers.push({ tint: f.tint, rings: [f.pts], boxes: [box] }); else { layers[at].rings.push(f.pts); layers[at].boxes.push(box); }
  }
  return group(layers.map((l) => K.shape(l.rings.length > 1 ? P.joined(l.rings) : l.rings[0], "facet", l.tint)));
}


// Farther off than three and a half kilometres there are only roofs and walls without number, and the parks and the river between them.
const ground = (x, y) => { const d = depth(y) * 1000, a = ((x - 92) / 13.3 + 122.2) / TURN; return [d * Math.sin(a), d * Math.cos(a)]; };
function farTown() {
  const r = dice(77), sets = { "#8f8480": [], "#c79f7b": [], "#ecd3a2": [], "#fff8e2": [], "#a9a19b": [], "#c4b49a": [], "#dfceaa": [] };
  for (let y = 298; y < 374; y += 2.2 + (y - 290) * 0.036) for (let x = r(-6, 8); x < 1406; x += r(18, 56) * (0.62 + (y - 280) / 120)) {
    const q = [x, y + r(-0.8, 0.8)], [e, n] = ground(...q); if (inside(G.hyde, e, n) || inside(G.green, e, n) || G.thames.some((p) => inside(p, e, n))) continue;
    if (nz.many(x / 60 + 9, y / 7, 2) < 0.36) continue;
    const w = r(5, 15) * (0.6 + (y - 285) / 95), h = (1.2 + (y - 290) / 40) * r(0.75, 1.15), k = r(), pale = y < 322; const tint = pale ? (k < 0.45 ? "#a9a19b" : k < 0.8 ? "#c4b49a" : "#dfceaa") : k < 0.4 ? "#8f8480" : k < 0.68 ? "#c79f7b" : k < 0.93 ? "#ecd3a2" : "#fff8e2", s = r(-0.8, 0.8);
    sets[tint].push([[q[0], q[1]], [q[0] + s, q[1] - h], [q[0] + w + s, q[1] - h - r(0, 0.5)], [q[0] + w, q[1]]].map((p) => p.map((v) => Math.round(v * 2) / 2)));
  }
  return group(Object.entries(sets).map(([tint, rings]) => rings.length && K.shape(P.joined(rings), "facet", tint)));
}

// ---- trees, and the weed: round heaps, lit from the left ----
// heaps: [x, y, rx, ry], y at the foot. The near ones hide the far ones.
function heaps(list, tints, { cell = 1.8, least = 9, off = 0.5, cuts = [-0.5, 0.42, 0.66], rough = 0.24, seed = 3 } = {}) {
  const wild = noise(seed), xs = list.flatMap(([x, , rx]) => [x - rx, x + rx]), ys = list.flatMap(([, y, , ry]) => [y - ry * 2, y]), box = [Math.max(-6, Math.min(...xs) - 3), Math.min(...ys) - 3], size = [Math.min(1406, Math.max(...xs) + 3) - box[0], Math.max(...ys) + 3 - box[1]], bins = new Map(), B = 24;
  for (const t of [...list].sort((a, b) => a[1] - b[1])) for (let i = Math.floor((t[0] - t[2] * 1.2) / B); i <= Math.floor((t[0] + t[2] * 1.2) / B); i++) (bins.get(i) || bins.set(i, []).get(i)).push(t);
  return field([...box, ...size], (x, y) => { const here = bins.get(Math.floor(x / B)) || []; for (let i = here.length - 1; i >= 0; i--) { const [cx, cy, rx, ry] = here[i], u = (x - cx) / rx, v = (y - (cy - ry)) / ry, k = Math.hypot(u, v) * (1 + rough * (wild.many(x / 7, y / 7, 2) - 0.5) * 2); if (k < 1) return 0.5 - 0.42 * u - 0.36 * v + 0.12 * Math.sqrt(1 - k * k) - 0.1 * k + (wild.many(x / 5 + 7, y / 4, 2) - 0.5) * 0.34; } return -1; }, cuts, tints, { cell, off, least, soft: 0, snap: 0.5 });
}
const segment = (p, a, b) => { const u = [b[0] - a[0], b[1] - a[1]], t = clamp(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2 || 1)); return Math.hypot(p[0] - a[0] - u[0] * t, p[1] - a[1] - u[1] * t); };
const beside = (line, p) => Math.min(...line.slice(1).map((b, i) => segment(p, line[i], b)));
// The canal, from the bridge in Park Road round the north of the park: dark-red and spongy.
const CANAL = [[-1010, -1560], [-760, -1330], [-560, -1215], [-374, -1176], [-352, -1130], [-346, -1000], [-331, -878], [-286, -776], [-241, -691], [-190, -610], [-140, -556], [-36, -490], [140, -412], [331, -330], [498, -278], [640, -238]];
const canalLine = outline(CANAL), thick = (y) => clamp(3.2 + (y - 440) * 0.075, 3, 17);
function canal(west) {
  const r = dice(12), list = [], way = K.smooth(west ? canalLine.slice(0, 5) : canalLine.slice(3), 40, false).filter(([x]) => x > -30 && x < 1430), side = (k) => way.map(([x, y], i) => { const [a, b] = [way[Math.max(0, i - 1)], way[Math.min(way.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = thick(y) * (0.5 + 0.09 * Math.sin(i * 1.7 + k)) * k; return [x - ((b[1] - a[1]) / l) * w, y + ((b[0] - a[0]) / l) * w * 0.8]; });
  let run = 0; for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = thick(b[1]); run += l / (w * 1.25); while (run > 1) { run -= 1; const t = r(), s = r(-0.42, 0.42); list.push([a[0] + (b[0] - a[0]) * t + s * w * 0.8, a[1] + (b[1] - a[1]) * t + s * w * 0.5 + w * 0.3, w * r(0.5, 0.95), w * r(0.3, 0.44)]); } }
  return group(P.facet([...side(1), ...side(-1).reverse()], "#5c1a2a", false), heaps(list.filter(([x]) => x > -14 && x < 1414), ["#8a2a38", "#c4625a"], { cell: 1.7, seed: 5, cuts: [-0.5, 0.6], least: 9, off: 0.6 }));
}
const LAKES = G.water.filter((p) => p.some(([x, y]) => far(x, y) < 1.6 && inside(G.regents, x, y)) && p.length !== 25);
// The Regent's Park: long grass in the low light, and over it the tree-tops like green waves (u0026 ¶30). clear: places [x, y, reach] that stay open.
function park(clear = [], glades = []) {
  // glades: [x, y, half its breadth, half its height], where the grass lies open in the light.
  const lerp = (a, b, t) => a + (b - a) * t, glade = (x, y) => Math.max(0, ...glades.map(([a, b, w, h]) => step(1.5, 0.98, Math.hypot((x - a) / w, (y - b) / h) + (nz.many(x / 34, y / 9, 2) - 0.5) * 0.7)));
  const r = dice(5), edge = K.smooth(outline(G.regents), 26, true), grass = group(P.facet(edge, "#7f8a55", false), field([-6, 408, 1230, 240], (x, y) => (inside(edge, x, y - 3) && inside(edge, x, y + 3) ? lerp(0.5 + (nz.many(x / 80, y / 13, 3) - 0.5) * 1.1 + 0.16 * step(250, 1000, x), 0.545, glade(x, y)) : -1), [0.47, 0.62], ["#98a062", "#bdb973"], { cell: 3, off: 0.9, least: 90, soft: 0 }));
  const water = LAKES.map((p) => P.facet(outline(p).map(([x, y]) => [x, y]), "#f0e6c0", false)), list = [], lakeside = LAKES.map((p) => outline(p));
  const outer = [...G.regents.map(([x, y]) => [x * 0.95 + 12, y * 0.97 - 22])], walk = [[250, -430], [330, -1000], [430, -1560]];
  for (let i = 0; i < 5200 && list.length < 160; i++) { const x = r(-420, 1000), y = -r(420, 1760), p = [x, y]; if (!inside(G.regents, x, y)) continue; const near = Math.min(beside([...outer, outer[0]], p) * 0.9, beside(walk, p) * 1.3), grove = nq.many(x / 260, y / 260, 2); if (near > 34 && grove < 0.57) continue; const q = see(x, y), d = far(x, y); if (q[0] < -20 || q[0] > 1230 || lakeside.some((l) => inside(l, q[0], q[1]) || inside(l, q[0], q[1] - 5))) continue; if (clear.some(([a, b, c]) => Math.hypot((q[0] - a) / c, (q[1] - b) / (c * 0.3)) < 1)) continue; const k = 9.2 / d ** 0.9; if (list.some((t) => Math.hypot(t[0] - q[0], (t[1] - q[1]) * 1.9) < k * 1.12)) continue; list.push([q[0], q[1] + 2, k * r(1.15, 1.95), k * r(0.8, 1.05)]); }
  return group(grass, water, heaps(list, ["#3f5140", "#6f8045", "#c2b661"], { cuts: [-0.5, 0.46, 0.76], cell: 2, least: 20, off: 0.9 }));
}
// Hyde Park and the gardens beyond it, with the long water.
function hyde() {
  const r = dice(15), list = [], pond = K.smooth([[836, 366], [880, 364], [930, 364], [975, 364.5], [1008, 365], [1040, 367.5], [1074, 373], [1058, 375], [1020, 371.5], [970, 370], [900, 370], [850, 369]], 10, true);
  for (let i = 0; i < 1500 && list.length < 48; i++) { const x = r(700, 1260), y = r(360, 386), g = ground(x, y); if (!inside(G.hyde, ...g) || inside(pond, x, y) || inside(pond, x, y - 3) || beside(WAY.park, [x, y - 1]) < 4) continue; if (nq.many(x / 40, y / 8, 2) < 0.47) continue; const k = 3 + (y - 358) * 0.07; if (list.some((t) => Math.hypot(t[0] - x, (t[1] - y) * 2.4) < k * 1.3)) continue; list.push([x, y, k * r(1, 1.6), k * r(0.6, 0.85)]); }
  return group(P.facet(pond, "#eef0dc", false), heaps(list, ["#6f7d62", "#98a06c", "#cfc588"], { cell: 1.3, least: 5, off: 0.4, cuts: [-0.5, 0.5, 0.78] }));
}

module.exports = { HORIZON, see, depth, far, aim, ground, inside, hazed, AIR, sky, hills, palace, floor, river, houses, farTown, heaps, beside, canal, canalLine, park, hyde, WAY, outline };
