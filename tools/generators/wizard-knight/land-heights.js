// The high places of the map "From the Ice to the Fire": the sky beyond the land with the sun
// coming up, the Mountains of the Sun before it, the wall of the Mountains of the Mice from the
// east down to the sea, and the Mountain of Fire with its smoke. One looks east. The light comes
// from the left, so every peak has a bright and a dark side.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { GOLD, OPAL } = require("./common");
const { mix, flat, soft, many, bound, tintAt } = require("./land-ground");
const { group, times, dice, shade } = K;
const { lerp } = P;

/**
 * A peak on its foot at x, y: a bright and a dark face that meet in a crooked ridge, gullies in
 * both, and snow from the summit down to a torn edge. lean moves the summit off the middle.
 */
function peak(x, y, w, h, { lean = 0, snow = 0.42, light = "#9fb0b8", dark = "#5f7482", cap = "#fbfdfc", capDark = "#c3d6df", seed = 1, gullies = 2, edge = true, foot } = {}) {
  const rnd = dice(seed * 13 + 5), sx = x + lean * w, top = [sx, y - h];
  // Each side falls steeply from the summit and runs out at its foot.
  const slope = (s) => [0.2, 0.44, 0.72].map((t) => [sx + (x + (s * w) / 2 - sx) * t ** 1.28 + rnd(-0.022, 0.022) * w, y - h * (1 - t) + rnd(-0.02, 0.02) * h]);
  const L = [top, ...slope(-1), [x - w / 2, y]], R = [top, ...slope(1), [x + w / 2, y]], turn = rnd() < 0.5 ? 1 : -1;
  const ridge = [top, [sx + w * 0.05 * turn, y - h * 0.8], [sx - w * 0.03 * turn, y - h * 0.6], [sx + w * 0.08 * turn, y - h * 0.38], [sx + w * 0.02 * turn, y - h * 0.18], [sx + w * 0.07 * turn, y + 1]];
  const on = (side, t) => { const i = Math.min(0.999, t) * (side.length - 1), k = Math.floor(i); return lerp(side[k], side[k + 1], i - k); };
  const above = (side, t) => side.filter((_, i) => i / (side.length - 1) < t), out = [];
  const zig = (p, q, n) => times(n, (i) => { const [a, b] = lerp(p, q, (i + 1) / (n + 1)); return [a + rnd(-0.01, 0.01) * w, b + (i % 2 ? -0.05 : 0.1) * h * rnd(0.6, 1.3)]; });
  const shape = [...L.slice().reverse(), ...R.slice(1)], gully = (side, t, u, k, l) => { const a = on(side, t), b = on(ridge, t), p = lerp(a, b, u); return [p, [p[0] + k * w * 0.05, p[1] + h * l], [p[0] - k * w * 0.035, p[1] + h * l * 0.94]]; };
  out.push(edge ? bound(shape, light) : flat(shape, light), flat([...ridge, ...R.slice(1).reverse()], dark));
  if (gullies) {
    const n = (k) => times(gullies, (i) => gully(k < 0 ? L : R, 0.4 + 0.42 * (i / gullies) + rnd(0, 0.08), rnd(0.25, 0.75), k, rnd(0.2, 0.32)));
    out.push(many([...n(-1), ...n(1)], mix(light, dark, 0.5)));
  }
  if (snow) { const mid = on(ridge, snow * 1.1), l = on(L, snow), r = on(R, snow * 0.94); out.push(flat([...above(L, snow).reverse(), ...above(ridge, snow * 1.1).slice(1), mid, ...zig(mid, l, 3), l], cap), flat([...above(ridge, snow * 1.1), mid, ...zig(mid, r, 3), r, ...above(R, snow * 0.94).slice(1).reverse()], capDark)); }
  // It rises out of its own scree, so that no foot is cut off straight.
  if (foot) out.push(soft([[x - w * 0.62, y + 9], [x - w * 0.42, y - h * 0.07], [x - w * 0.12, y - h * 0.02], [x + w * 0.16, y - h * 0.075], [x + w * 0.44, y - h * 0.04], [x + w * 0.62, y + 9], [x, y + 12]], foot));
  return group(out);
}

// ---- beyond the mountains ----
const SUN = [790, 112];
function sky() {
  const rays = times(27, (i) => { const a = Math.PI * (1.005 + (i / 26) * 0.99), s = Math.abs(Math.sin(a)), r = (i % 2 ? 330 : 250) + 130 * s, d = i % 2 ? 0.02 : 0.012; return [SUN, [SUN[0] + Math.cos(a - d) * r, SUN[1] + Math.sin(a - d) * r], [SUN[0] + Math.cos(a + d) * r, SUN[1] + Math.sin(a + d) * r]]; });
  const disc = (r, tint, k = 1) => soft(times(17, (i) => { const a = Math.PI * (1 + i / 16); return [SUN[0] + r * k * Math.cos(a), SUN[1] + r * Math.sin(a) + 24]; }), tint);
  return group(
    flat([[-10, -10], [1410, -10], [1410, 190], [-10, 190]], "#c4d9e6"),
    soft([[330, 200], [390, 90], [520, 20], [640, -20], [1200, -20], [1300, 60], [1420, 90], [1420, 200]], "#e6dfc4"),
    soft([[470, 200], [540, 90], [660, 22], [790, 0], [930, 14], [1080, 70], [1190, 200]], "#f3dfa0"),
    many(rays, "#fbf0c9"), disc(50, GOLD.leaf), disc(41, "#fbe08a"),
    // Osterland, a far plain
    soft([[380, 136], [470, 120], [640, 128], [800, 118], [980, 128], [1130, 116], [1300, 130], [1420, 120], [1420, 220], [380, 220]], "#d9b27a"),
  );
}
function sunrise() {
  const rnd = dice(31), back = [], front = [];
  for (let x = 470; x < 1100; x += rnd(54, 80)) if (Math.abs(x - SUN[0]) > 44) back.push([x, 206, rnd(120, 164), rnd(84, 122)]);
  for (let x = 500; x < 1090; x += rnd(74, 104)) front.push([x, 230 + rnd(-5, 6), rnd(140, 190), rnd(74, 108) * (Math.abs(x - SUN[0]) < 60 ? 0.8 : 1)]);
  const far = { light: "#dcc29a", dark: "#9b86a3", cap: "#fff6da", capDark: "#d3c2d0", edge: false, gullies: 0 }, near = { light: "#b7b088", dark: "#6c7282", cap: "#fffaea", capDark: "#bfc3d2", gullies: 1 };
  return group(back.map(([x, y, w, h], i) => peak(x, y, w, h, { ...far, seed: i + 3, lean: rnd(-0.12, 0.12), snow: 0.42 })), front.map(([x, y, w, h], i) => peak(x, y, w, h, { ...near, seed: i + 40, lean: rnd(-0.14, 0.14), snow: 0.3 })));
}

// ---- the wall ----
// From the east down to the cape: [x, foot, width, height, lean]. It is open once, at the pass.
const MICE = [
  [440, 216, 150, 130, 0.05], [372, 232, 130, 112, -0.06], [506, 236, 136, 104, 0.05], [330, 262, 104, 74, 0.08], [424, 262, 158, 150, -0.02], [486, 286, 128, 112, 0.05], [360, 290, 122, 106, -0.04],
  [446, 448, 156, 128, 0.02], [376, 446, 130, 104, 0.06], [404, 520, 168, 158, 0.03], [336, 536, 96, 72, 0.08], [476, 552, 146, 120, -0.05], [412, 592, 170, 150, -0.04], [350, 610, 116, 88, 0.05], [470, 640, 138, 118, 0.06], [420, 676, 164, 146, 0.03], [372, 704, 104, 88, -0.05], [456, 724, 116, 98, 0.05], [414, 756, 116, 104, -0.03],
];
const mice = () => MICE.map(([x, y, w, h, lean], i) => ({ y, part: peak(x, y, w, h, { lean, seed: i * 7 + 2, snow: 0.5, light: "#a7bbc8", dark: "#56708a", foot: shade(tintAt(x + (x - 420) * 0.6), 0.94) }) }));

// ---- the Mountain of Fire ----
// Snow about its top, black smoke above that, and fire that finds its way down (I ch. 29).
const FIRE = { x: 1136, y: 716, w: 284, h: 392, rim: 25 };
const smoke = () => {
  const { x, y, h } = FIRE, top = y - h, way = K.smooth([[x, top + 10], [x + 8, top - 40], [x - 2, top - 84], [x + 22, top - 134], [x + 76, top - 190], [x + 160, top - 240], [x + 300, top - 286]], 16), n = way.length - 1;
  // Billows down both sides of its way, wider as it climbs.
  const cloud = (dx, dy, wide, tint, seed) => {
    const rnd = dice(seed), rim = (s) => way.map((p, i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = wide(i / n); return [p[0] + ((b[1] - a[1]) / d) * r * s + dx, p[1] - ((b[0] - a[0]) / d) * r * s + dy]; });
    const lobes = (line, s) => { const out = []; for (let i = 0; i < n;) { const j = Math.min(n, i + 2 + Math.floor((i / n) * 3 + rnd(0, 1.6))), a = line[i], b = line[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, up = (t, q) => { const [u, v] = lerp(a, b, t); return [u + ((b[1] - a[1]) / d) * d * q * s, v - ((b[0] - a[0]) / d) * d * q * s]; }; out.push(a, up(0.12, 0.26), up(0.5, 0.42), up(0.88, 0.26)); i = j; } return [...out, line[n]]; };
    return soft([...lobes(rim(-1), -1), ...lobes(rim(1), 1).reverse()], tint);
  };
  return group(cloud(0, 0, (t) => 15 + 84 * t ** 0.85, "#75504f", 2), cloud(5, -5, (t) => 11 + 62 * t ** 0.85, "#4a2d33", 5), cloud(12, -9, (t) => 6 + 38 * t ** 0.85, "#2b1920", 8));
};
function volcano() {
  const { x, y, w, h, rim } = FIRE, top = y - h, rnd = dice(8), side = (s) => [[x + s * rim, top], ...[0.12, 0.26, 0.42, 0.6, 0.8].map((t) => [x + s * (rim + (w / 2 - rim) * t ** 1.45) + rnd(-3, 3), top + h * t]), [x + s * (w / 2 + 14), y + 10]], L = side(-1), R = side(1);
  const ridge = [[x + 6, top + 6], [x + 14, top + 60], [x + 2, top + 118], [x + 22, top + 180], [x + 10, top + 250], [x + 30, top + 320], [x + 24, y + 10]];
  const flow = (pts, a, b) => { const l = K.smooth(pts, 14); return group(soft(K.ribbon(l, a + 3, b + 3.6), OPAL.ember), soft(K.ribbon(l, a, b), OPAL.orange), soft(K.ribbon(l, a * 0.4, b * 0.4), OPAL.gold)); };
  const zig = (p, q, n, d) => times(n, (i) => { const [a, b] = lerp(p, q, (i + 1) / (n + 1)); return [a, b + (i % 2 ? -d : d * 1.6) * rnd(0.7, 1.2)]; });
  return group(
    bound([...L.slice().reverse(), ...R], "#7a3a30"), flat([...ridge, ...R.slice(1).reverse(), R[0]], "#40202a"),
    many(times(9, (i) => { const t = 0.34 + i * 0.065, px = x - rnd(10, 26 + 90 * t), py = top + h * t; return [[px, py], [px - 13, py + rnd(34, 58)], [px + 5, py + rnd(30, 46)]]; }), "#5a2a2a"),
    flat([...L.slice(0, 3).reverse(), [x - 6, top + 4], ridge[0], ridge[1], [x + 8, top + 90], ...zig([x + 8, top + 90], L[2], 6, 9)], "#fbfaf4"), flat([ridge[0], R[0], R[1], R[2], ...zig(R[2], [x + 8, top + 90], 6, 9), [x + 8, top + 90], ridge[1]], "#c9b8c4"),
    soft([[x - rim - 1, top + 1], [x - 12, top - 5], [x + 12, top - 5], [x + rim + 1, top + 1], [x + 12, top + 8], [x - 12, top + 8]], OPAL.gold), soft([[x - rim + 5, top + 1], [x - 9, top - 2.6], [x + 9, top - 2.6], [x + rim - 5, top + 1], [x + 9, top + 4.6], [x - 9, top + 4.6]], OPAL.crimson),
    flow([[x + 8, top + 5], [x + 14, top + 44], [x + 6, top + 86], [x + 22, top + 140], [x + 40, top + 190], [x + 34, top + 250], [x + 58, top + 318]], 5, 9), flow([[x + 22, top + 140], [x + 4, top + 176], [x - 2, top + 214]], 4, 3), flow([[x - 10, top + 6], [x - 14, top + 34], [x - 24, top + 62]], 4, 2.4),
  );
}

module.exports = { peak, sky, sunrise, mice, smoke, volcano, FIRE };
