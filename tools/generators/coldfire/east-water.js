// The great shapes of "What the Water Shows": a sky full of light, and under it still water that is nearly black.
// The shore runs along y 478. Whatever stands on it stands on its own other face in the water, foot to foot.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, times, dice } = K, { strokes } = P;
const { mix } = C;

const f = (p, t) => P.facet(p, t), flat = (p, t) => P.facet(p, t, false), l = (p, w, tint, press = [0.35, 0.2]) => P.pen(p, w, { tint, press });
const SHORE = 478, HALO = [262, 200];
// Six families of colour and no more: the light, white stone, clay, green land, black land, and the water.
const LIGHT = { white: "#fff6dc", pale: "#fbe3a6", gold: "#f3c86f", amber: "#e6a552", clay: "#cd7f4b", rose: "#ac5f57", plum: "#7d4a63", dusk: "#53406b", night: "#353561" };
const STONE = { white: "#fbf3e2", pale: "#e9d9bd", mid: "#cbb193", dark: "#8f7463" };
const CLAY = { light: "#d98a5a", mid: "#b8613c", dark: "#7f3f2f" };
const GREEN = { light: "#a9b06a", mid: "#71834f", dark: "#435a41", deep: "#2a3f36" };
const LAVA = { black: "#120f16", dark: "#1e1a26", mid: "#2f2a3c", pale: "#5a5470" };
const WATER = { black: "#070d11", deep: "#0b161b", dark: "#10212a", mid: "#17303a", pale: "#27505a", light: "#5f9aa0" };

const SHEET = K.box(0, 0, 1400, 960);
const within = (points, x0, y0, x1, y1) => C.inside(points, K.box(x0, y0, x1 - x0, y1 - y0));

// ---- the other face of things ----
// Turns a part over at the shore and sinks it. k says how much of its own colour is left.
const step = (v) => Math.round(v / 12) * 12;
const coarse = (hex) => "#" + [1, 3, 5].map((i) => Math.min(255, step(parseInt(hex.slice(i, i + 2), 16))).toString(16).padStart(2, "0")).join("");
function sunk(part, k = 0.45, { into = WATER.deep, about = SHORE } = {}) {
  const over = ([x, y]) => [x, 2 * about - y];
  return { structures: part.structures.map((s) => ({ ...s, points: s.points.map(over).reverse(), ...(s.tint && { tint: coarse(mix(into, s.tint, k)) }) })), lines: part.lines.map((s) => ({ ...s, points: s.points.map(over) })) };
}

// Deeper down the other face is darker, and pale words stand out on it in every style. The edge lies under what is drawn next.
const deeper = (points, y) => P.shadow(within(points.map(([a, b]) => [a, 2 * SHORE - b]), 0, y, 1400, 960), false);

// ---- the sky ----
// All light comes from behind her head and goes out over the land in rings. It grows old on the way south.
const RINGS = [[1500, LIGHT.night], [1010, LIGHT.dusk], [890, LIGHT.plum], [770, LIGHT.rose], [640, LIGHT.clay], [500, LIGHT.amber], [360, LIGHT.gold], [230, LIGHT.pale]];
function sky() {
  return group(flat(K.box(0, 0, 1400, SHORE + 4), RINGS[0][1]), RINGS.slice(1).map(([r, t]) => { const p = within(K.ring(...HALO, r, r, 44), 0, 0, 1400, SHORE + 4); return f(p, t); }));
}
function halo() {
  const [x, y] = HALO;
  return group(f(P.circle(x, y, 128, 24), LIGHT.gold), f(P.circle(x, y, 118, 24), LIGHT.white));
}

// ---- the water ----
function water() {
  const [x, y] = [HALO[0], 2 * SHORE - HALO[1]];
  return group(flat(K.box(0, SHORE, 1400, 960 - SHORE), WATER.black), [[760, WATER.deep], [480, WATER.dark], [250, WATER.mid]].map(([r, t]) => flat(within(K.ring(x, y, r, r * 0.82, Math.round(r / 3.2)), 0, SHORE, 1400, 960), t)));
}
// The same sun in the water, put out.
function eclipse() {
  const [x, y] = [HALO[0], 2 * SHORE - HALO[1]];
  return group(f(P.circle(x, y, 128, 24), "#6e3f20"), f(P.circle(x, y, 118, 24), "#05080a"));
}
// The skin of the water: long quiet strokes, thick near the shore and rare below.
function ripples(tint = WATER.light) {
  // None may cross a face or a thing that has to be read.
  const busy = [[484, 600], [662, 776], [776, 1010], [1020, 1262], [1284, 1392]], free = ([[x, y], [x1]]) => y < SHORE + 7 || y > 730 || !busy.some(([a, b]) => x < b && x1 > a);
  const rnd = dice(12), row = (n, y0, y1, w, a, b, t = tint) => P.strokes(times(n, () => { const x = rnd(10, 1370), y = y0 + (y1 - y0) * rnd(0, 1) ** 1.6, len = rnd(a, b); return [[x, y], [Math.min(1390, x + len), y + rnd(-0.6, 0.6)]]; }).filter(free), w, t);
  return group(row(46, SHORE + 4, SHORE + 60, 1.5, 16, 70), row(22, 740, 940, 1.6, 40, 120, WATER.pale));
}
// One arrow for north. The land runs from left to right, so north is at the left.
function north(x, y) {
  const t = "#a9bfb8";
  return group(flat([[x, y], [x + 22, y - 7], [x + 18, y], [x + 22, y + 7]], t), l([[x + 16, y], [x + 120, y]], 1.8, t, [1, 0.3]), l([[x - 27, y + 9], [x - 27, y - 9]], 2.6, t, [1, 1]), l([[x - 27, y - 9], [x - 14, y + 9]], 2.6, t, [1, 1]), l([[x - 14, y + 9], [x - 14, y - 9]], 2.6, t, [1, 1]));
}

module.exports = { f, flat, l, SHORE, HALO, LIGHT, STONE, CLAY, GREEN, LAVA, WATER, SHEET, within, sunk, deeper, coarse, sky, halo, water, eclipse, ripples, north, mix };
