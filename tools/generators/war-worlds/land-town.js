// London on that morning, from Ealing to East Ham (Book I, chapter 14), with its real main streets, its river and its parks; the
// towns round it; the high roads and the people on them.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const S = require("./sculpt");
const E = require("./land-eye");
const C = require("./land-country");
const { layer } = C;
const { covered, clear } = require("./land-glass");
const { clamp, step } = S;

// How far the houses reached, in kilometres of the grid. The marshes of the Lea divide the east.
const TOWN = [[-9.9, 0.2], [-9.6, 1.6], [-8.6, 2.2], [-8.8, 3.9], [-7.2, 4.9], [-6.6, 6], [-5.2, 5.4], [-4.2, 6.6], [-2.9, 5.6], [-1.5, 5.9], [-1.7, 7.4], [-0.4, 7.9], [-0.2, 9.4], [0.8, 10.9], [2.2, 9.6], [3.1, 11.4], [3.7, 13.9], [4.8, 13.7], [4.6, 11], [4.7, 8.6], [5.5, 6.9], [6.2, 5.4], [6.9, 5], [7.3, 6.3], [6.8, 8.2], [7, 10], [8.9, 10.4], [9.9, 8.6], [11.3, 6.7], [13.4, 6.2], [13.5, 3.3], [12.3, 1.9], [13.7, 0.5], [13.9, -0.4], [16.2, -1.2], [15.6, -2.4], [12.6, -2.3], [11.2, -2.7], [10.6, -5.2], [9.1, -5.5], [8.8, -7.4], [7.6, -7.2], [6.9, -5.8], [6.2, -7.2], [6.6, -9.4], [5.2, -10.2], [3.4, -9.9], [2.2, -9], [0.4, -9.8], [-0.6, -8.4], [-1.9, -9.4], [-3, -8.4], [-2.3, -6.8], [-4.2, -6.3], [-6.7, -5.6], [-6.9, -3.6], [-8.4, -2.2]];
// Towns and villages: [x, y, how wide in km].
const TOWNS = [[-12, -5.2, 1.5], [-11.8, -10.9, 1.8], [-11.4, -12.6, 1.2], [-13.6, -6.8, 1.2], [-12.2, 1, 1.8], [-12.4, -2.7, 1.1], [-16, -4.4, 1.2], [-5.6, -9.4, 1.4], [-4, -8.6, 1], [2.2, -14.4, 2.2], [10.3, -10.9, 1.5], [7.4, -10.4, 1.2], [-5.4, 16.3, 1.3], [2.6, 16.6, 1.2], [-10.7, 11.9, 0.8], [-14.6, 7.2, 1], [13.9, 6.6, 1.1], [14.3, 4.1, 1.1], [21.2, 9, 1.2], [-18.9, 16.4, 1.5], [-15.2, 27.3, 1.5], [-24.4, 4.2, 1.1], [2.6, 32.6, 1.2], [5.6, 34.4, 0.8], [-9.2, -19.2, 1.2], [-13.5, -23.5, 0.8], [-13.3, -30.5, 1], [-22.6, -15.2, 0.9], [-19.9, -13.7, 0.8], [-26, -13.2, 0.8], [-26.2, -8.5, 1], [-29.4, -21, 1], [24, -5.9, 1.3], [34.7, -6.2, 1.5], [44.6, -11.6, 2.4], [46, -24.3, 1.9], [40.8, 26.8, 1.5], [58, 5.8, 2.2], [69.6, 45.2, 2.4], [29.6, 13.8, 1], [84.9, -22.2, 2], [16, 22, 0.8], [8.3, 20.4, 0.9], [55, 26.8, 1.1], [23, -25, 1.2], [28.8, -33.6, 1.2], [18.8, 41.3, 1.2], [71.6, -18.7, 1.2], [101.6, -38.3, 2], [-6.9, 29, 0.8], [-33.5, -3.4, 1.6], [63.2, 5, 0.9], [-16.2, -15.3, 0.6], [-14, -12.9, 0.6], [-20, -20, 0.6], [-24.8, -23.2, 0.5], [-16.3, -9.4, 0.7], [-19, -10.6, 0.8]];
// What stayed green within reach of the houses.
const PARKS = {
  hyde: [[-2.2, 1], [-2, -0.4], [-3.2, -0.6], [-4.6, -0.5], [-4.4, 0.7]], james: [[-0.3, -0.1], [-0.4, -0.5], [-1.1, -0.5], [-2, -0.2], [-1.6, 0.15]], regent: [[-1.5, 2], [-1.9, 2], [-2.8, 2.9], [-2.4, 3.6], [-1.6, 3.6], [-1.3, 2.9]], primrose: [[-2.4, 3.7], [-2.8, 4.1], [-2.3, 4.4], [-1.9, 3.9]],
  battersea: [[-2.6, -2.5], [-1.4, -2.6], [-1.5, -3.2], [-2.6, -3.3]], victoria: [[5.2, 3.4], [6.4, 4.2], [6.8, 3.9], [5.6, 3]], greenwich: [[8.6, -2.3], [9.4, -2.5], [9.6, -4], [8.5, -3.9]], heath: [[-3.5, 6.2], [-2.2, 5.6], [-1.9, 6.6], [-2.6, 7.6], [-3.8, 7.3]],
  clapham: [[-1.6, -4.9], [-0.8, -4.9], [-0.9, -5.8], [-1.9, -5.4]], wandsworth: [[-2.8, -5.3], [-2.3, -5.4], [-2.4, -7.1], [-2.9, -7]], scrubs: [[-8.3, 1.9], [-6.8, 1.8], [-6.9, 1.2], [-8.2, 1.2]], finsbury: [[1.2, 7.8], [1.9, 7.8], [2, 7.1], [1.4, 7.1]], peckham: [[4.4, -5.2], [5, -4.4], [5.4, -5.2], [4.8, -5.8]], tooting: [[-1, -7.6], [-0.4, -7.2], [-0.2, -8.6], [-0.9, -8.6]],
};
const inside = (p, ring) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [c, d] = ring[j]; if (b > p[1] !== d > p[1] && p[0] < ((c - a) * (p[1] - b)) / (d - b) + a) on = !on; } return on; };
// How far a point lies inside a ring, in the units of the ring; outside it is less than nothing.
const depth = (p, ring) => { let d = Infinity; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], ux = b[0] - a[0], uy = b[1] - a[1], t = clamp(((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)); d = Math.min(d, Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t)); } return inside(p, ring) ? d : -d; };

const town = TOWN.map(E.to), parks = Object.values(PARKS).map((r) => r.map(E.to));
const BOX = [330, 180, 470, 420];
function london() {
  const nz = S.noise(31), rough = (x, y) => (nz.many(x / 9, y / 9, 3) - 0.5) * 20;
  const cutTo = (l) => { const out = []; let now = []; for (const p of l) { if (depth(p, town) > -5) now.push(p); else { if (now.length > 1) out.push(now); now = []; } } if (now.length > 1) out.push(now); return out; };
  const long = (l) => l.slice(1).reduce((s, p, i) => s + K.dist(p, l[i]), 0);
  const all = E.D.streets.map(E.pairs).map((l) => E.run(l)[0]).filter(Boolean).flatMap(cutTo), streets = all.map((l) => M.simplify(l, 1)).filter((l) => long(l) > 26);
  // How far each spot is from the next main street: houses are thickest between them.
  const cell = 2, w = Math.ceil(BOX[2] / cell) + 1, h = Math.ceil(BOX[3] / cell) + 1, near = new Float32Array(w * h).fill(9);
  for (const l of all) l.slice(1).forEach((b, i) => { const a = l[i], ux = b[0] - a[0], uy = b[1] - a[1], q = ux * ux + uy * uy || 1; for (let y = Math.max(0, Math.floor((Math.min(a[1], b[1]) - BOX[1] - 9) / cell)); y <= Math.min(h - 1, (Math.max(a[1], b[1]) - BOX[1] + 9) / cell); y++) for (let x = Math.max(0, Math.floor((Math.min(a[0], b[0]) - BOX[0] - 9) / cell)); x <= Math.min(w - 1, (Math.max(a[0], b[0]) - BOX[0] + 9) / cell); x++) { const X = BOX[0] + x * cell, Y = BOX[1] + y * cell, t = clamp(((X - a[0]) * ux + (Y - a[1]) * uy) / q), d = Math.hypot(X - a[0] - ux * t, Y - a[1] - uy * t); if (d < near[y * w + x]) near[y * w + x] = d; } });
  const off = (x, y) => near[Math.round((y - BOX[1]) / cell) * w + Math.round((x - BOX[0]) / cell)] ?? 9;
  const deep = (x, y) => depth([x, y], town) + rough(x, y);
  const body = layer(BOX, deep, [0], ["#d2b697"], { cell: 2.6, off: 0.8, least: 60 });
  const roofs = layer(BOX, (x, y) => { const d = deep(x, y); if (d < 1) return 0; const old = Math.exp(-((x - 600) ** 2 + (y - 395) ** 2) / 7000); return 0.32 + 0.5 * step(0.6, 3.4, off(x, y)) + (nz.many(x / 6, y / 6, 2) - 0.5) * 0.75 + old * 0.16 - step(14, 0, d) * 0.12; }, [0.5, 0.86], ["#b98f76", "#94705f"], { cell: 2.4, off: 0.9, least: 44 });
  const flat = (rings, tint) => C.shape(rings.map((r) => M.simplify([...r, r[0]], 0.3).slice(0, -1)), tint, { snap: 0.5 });
  return { body, roofs, streets: C.shape(streets.map((l) => K.ribbon(l, 1.2, 1.2)), "#f3e6c9", { snap: 0.5 }), green: flat(parks, "#a3b47d"), water: flat(DOCKS.map((r) => r.map(E.to)), "#668f9e"), n: streets.length };
}
// The docks, and the water in the parks.
const DOCKS = [[[10, 0.75], [11.9, 0.7], [11.9, 0.35], [10, 0.4]], [[12, 0.7], [14.6, 0.75], [14.6, 0.45], [12, 0.4]], [[7.2, 0.45], [8.2, 0.4], [8.2, 0.12], [7.2, 0.16]], [[7.2, -0.05], [8.2, -0.05], [8.2, -0.25], [7.2, -0.25]], [[4.2, 0.6], [5.1, 0.6], [5.1, 0.4], [4.2, 0.4]], [[5.3, -0.1], [6.1, 0.1], [6.2, -0.7], [5.6, -0.8]], [[-3.8, 0.45], [-3.2, 0.2], [-2.4, 0.1], [-2.5, -0.05], [-3.4, 0.05]]];

// The other towns, as small heaps of roofs.
function towns() {
  const rnd = K.dice(9), blots = TOWNS.map(([x, y, w]) => { const c = E.to([x, y]), k = E.across([x, y]) * w * 0.5; if (c[0] < -8 || c[1] < -8 || c[1] > 968) return null; const r = E.far(c), squeeze = 1 / (1 + (Math.tan(r / E.K / 57.3)) ** 2) ** 0.5; const a = Math.atan2(c[1] - E.MID[1], c[0] - E.MID[0]); return K.times(9, (i) => { const q = (i / 9) * Math.PI * 2, u = k * rnd(0.7, 1.25) * Math.cos(q) * squeeze, v = k * rnd(0.7, 1.25) * Math.sin(q); return [c[0] + u * Math.cos(a) - v * Math.sin(a), c[1] + u * Math.sin(a) + v * Math.cos(a)]; }); }).filter(Boolean);
  return C.shape(blots, "#d3b897");
}

// The high roads out of London, and how many are on them: [road, width of the road, crowd near London, crowd far out].
const FLIGHT = { north: [4.6, 1.15, 0.6], holyhead: [3, 0.7, 0.42], edgware: [4.4, 1.1, 0.6], hertford: [4.4, 1.1, 0.55], epping: [4.2, 1.05, 0.6], essex: [4.6, 1.15, 0.7], southend: [4, 1, 0.65], dover: [3.6, 0.85, 0.5], thanet: [2.4, 0.55, 0.5], deal: [2.4, 0.55, 0.5], maidstone: [3, 0.66, 0.4], enfield: [3.4, 1, 0.55], barnetcross: [3.2, 0.75, 0.6], eastingold: [2.8, 0.6, 0.55], tillingham: [2.6, 0.55, 0.5], billericay: [2.6, 0.5, 0.5], harrow: [2.8, 0.6, 0.3] };
const QUIET = ["brighton", "epsomroad", "portsmouth", "exeter", "bath", "uxbridge", "richmond", "hastings", "watford", "colne", "roding", "weybridgeroad"];
function roads() {
  const lines = (names) => names.flatMap((n) => E.run(E.pairs(E.D.roads[n])).flatMap(clear).map((l) => ({ n, l: M.simplify(l, 1.4) }))).filter(({ l }) => l.length > 1);
  const bed = K.group(lines(QUIET).map(({ l }) => C.shape([K.ribbon(l, 1.3, 1.3)], "#e9dfbd", { snap: 0.5 })), lines(Object.keys(FLIGHT)).map(({ n, l }) => C.shape([K.ribbon(l, FLIGHT[n][0], FLIGHT[n][0] * 0.75)], "#f8f0d6", { snap: 0.5 })));
  return bed;
}

// The people. Each speck is somebody; where they are thickest they run together into one dark stream.
function crowds() {
  const rnd = K.dice(77), nz = S.noise(5), specks = [], cores = [], on = ([x, y]) => x > 8 && x < 1392 && y > 8 && y < 952 && !covered([x, y]);
  for (const [n, [, close, wide]] of Object.entries(FLIGHT)) for (const l of E.run(E.pairs(E.D.roads[n]))) {
    // The same road in even steps.
    const way = [l[0]]; let left = 3; for (let i = 1; i < l.length; i++) { let a = l[i - 1]; const b = l[i]; let d = K.dist(a, b); while (d > left) { a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; way.push(a); d = K.dist(a, b); left = 3; } left -= d; }
    let run = [];
    const flush = () => { if (run.length > 2) cores.push([...run.map((q) => q[0]), ...run.map((q) => q[1]).reverse()]); run = []; };
    way.forEach((p, i) => {
      const a = way[Math.max(0, i - 1)], b = way[Math.min(way.length - 1, i + 1)], d = K.dist(a, b) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, r = Math.hypot(p[0] - 600, p[1] - 400), many = close + (wide - close) * clamp((r - 150) / 380), press = many * (0.5 + nz.many(i / 6 + close * 90, n.length * 3.7, 2)), half = 0.6 + press * 1.7;
      if (!on(p)) return flush();
      if (press > 0.84) run.push([[p[0] + nx * half * rnd(0.1, 0.95), p[1] + ny * half * rnd(0.1, 0.95)], [p[0] - nx * half * rnd(0.1, 0.95), p[1] - ny * half * rnd(0.1, 0.95)]]); else flush();
      for (let k = press * 0.95 + rnd(); k >= 1; k--) { const side = rnd() < 0.24 ? rnd(-1, 1) * (half + 9 * many) : rnd(-1, 1) * half * 1.15, t = rnd(-1.5, 1.5); specks.push([p[0] + nx * side - ny * t, p[1] + ny * side + nx * t]); }
    });
    flush();
  }
  const one = ([x, y]) => { const X = Math.round(x), Y = Math.round(y), f = rnd(); return f < 0.45 ? [[X, Y], [X + 1, Y], [X + 1, Y + 2], [X, Y + 2]] : [[X, Y], [X + 2, Y], [X + 1, Y + 2]]; };
  // Nobody stands on anybody else.
  const seen = (all) => { const taken = new Set(); return all.map(one).filter((q) => { const k = q[0].join(); if (taken.has(k)) return false; taken.add(k); return true; }); };
  return { part: K.group(C.shape(cores, "#1d1712", { kind: "pen" }), K.shape(P.joined(seen(specks)), "pen", "#1d1712")), n: specks.length };
}

module.exports = { london, towns, roads, crowds, depth, inside, town, parks, TOWN, PARKS };
