// The light of "One Street, from Noon to True Night": the hours of the sky from left to right, the sun, the Core, two
// moons with the tidal fae between them, and the colours of the whole sheet. Citations: BSR Black Sun Rising.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, times, dice } = K, { strokes } = P;
const { mix } = C;

const f = (p, t) => P.facet(p, t), flat = (p, t) => P.facet(p, t, false), l = (p, w, tint, press = [0.35, 0.2]) => P.pen(p, w, { tint, press });
const quad = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
// Many plain forms of one colour as one shape. They all run the same way round, or they would cut holes in each other.
const turning = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const many = (rings, t) => rings.length > 0 && flat(P.joined(rings.map((r) => (turning(r) < 0 ? r.slice().reverse() : r))), t);

const GROUND = 612, UNDER = 640; // the paving, and its lower side
// Six families: daylight, the gold of the Core, dusk and night, the blue of the earth, the violet of the dark, and rock.
const DAY = { white: "#fffdf4", pale: "#fffdf4", warm: "#f8e3a8", gold: "#f2c25c", amber: "#dc9a48", clay: "#a8623c", brown: "#6d4334" };
const NIGHT = { gray: "#5d5f74", dusk: "#3b4362", blue: "#28315a", deep: "#1a2146", ink: "#10132c", last: "#090919", black: "#040308" };
const EARTH = { white: "#f2fcff", light: "#a5e2fb", blue: "#4aa8e2", mid: "#2676b8", deep: "#174a82", night: "#102c54" };
const DARK = { light: "#c39cf0", mid: "#8a55cf", deep: "#5a2f9a", night: "#33195e", black: "#180b2e" };
const ROCK = { black: "#0b0a10", deep: "#131119", dark: "#1c1922", mid: "#2a252f", pale: "#40383f" };
const IVORY = { white: "#fdf9ee", pale: "#dfe0ea", mid: "#a9b0cc", dark: "#69719b", deep: "#3f4775" };

// The hours. Each has a left edge that leans, as a shadow does on a wall.
const HOURS = [[-60, -20, DAY.pale], [250, 196, DAY.warm], [306, 256, DAY.gold], [432, 396, DAY.amber], [486, 452, DAY.clay], [520, 488, NIGHT.gray], [566, 536, NIGHT.dusk], [760, 760, NIGHT.blue], [900, 930, NIGHT.deep], [1040, 1072, NIGHT.ink], [1130, 1156, NIGHT.last], [1196, 1204, NIGHT.black]];
const sky = () => group(HOURS.map(([a, b, t]) => flat([[a, 0], [1400, 0], [1400, UNDER], [b, UNDER]], t)));

// A piercing white sun (BSR Prologue).
const sun = (x = 140, y = 138) => group([[176, "#fff7d8"], [128, "#fff0b8"], [86, "#ffe58e"], [58, "#ffd45c"]].map(([r, t]) => f(P.circle(x, y, r, 24), t)), flat(P.circle(x, y, 45, 24), "#ffffff"));

// The heart of the galaxy with its millions of stars. It sets after the sun, and its light is gold (BSR Ch. 8 and 34).
function core(x = 372, y = 96) {
  const rnd = dice(5), lens = (a, b, n = 26) => K.turned ? times(n, (i) => { const u = (i / n) * Math.PI * 2, p = [Math.cos(u) * a, Math.sin(u) * b], c = Math.cos(-0.36), s = Math.sin(-0.36); return [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]; }) : [];
  const stars = times(46, () => { const u = rnd(0, 6.28), r = rnd(0.2, 1) ** 0.6 * 1.12, p = [Math.cos(u) * 96 * r, Math.sin(u) * 40 * r], c = Math.cos(-0.36), s = Math.sin(-0.36); return P.diamond(x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c, rnd(1, 2.3)); });
  return group([[106, 47, "#f9d884"], [82, 34, "#fde8a4"], [57, 23, "#fff5cc"], [32, 13, "#ffffff"]].map(([a, b, t]) => flat(lens(a, b), t)), many(stars, "#ffffff"));
}

// Domina is large and pale blue, Casca a whiter crescent on the other side of the sky (BSR Ch. 21).
const DOMINA = [858, 112, 42], CASCA = [1140, 140, 25];
function moons() {
  const [x, y, r] = DOMINA, [a, b, c] = CASCA, bow = times(15, (i) => { const u = -1.9 + (3.5 * i) / 14; return [a + Math.cos(u) * c, b + Math.sin(u) * c]; }), back = times(15, (i) => { const u = 1.6 - (3.5 * i) / 14; return [a - 9 + Math.cos(u) * c * 0.86, b + 2 + Math.sin(u) * c * 0.9]; });
  return group([[74, 0.16], [57, 0.32]].map(([k, m]) => f(P.circle(x, y, k, 20), mix(NIGHT.blue, "#a9c8e8", m))), f(P.circle(x, y, r, 20), "#cfe2f4"), f([[x - 20, y - 14], [x - 6, y - 24], [x + 6, y - 14], [x - 2, y + 2], [x - 18, y]], "#a9c4de"), f([[x + 8, y + 8], [x + 22, y + 4], [x + 24, y + 18], [x + 10, y + 24]], "#a9c4de"), f(P.circle(a, b, 42, 18), mix(NIGHT.ink, "#a9c8e8", 0.12)), flat([...bow, ...back], "#f8fbff"));
}

// For one moment the tides of light and weight join in one web between the moons, in every colour (BSR Ch. 21 and 41).
// Few ever see it, so it is a breath lighter than the night.
function veil() {
  const [x0, y0, r0] = DOMINA, [x1, y1, r1] = CASCA, hues = ["#ef9ab0", "#f3c98a", "#eef0a0", "#a5e6b4", "#96d2f4", "#b6a4f2"], at = (row, t) => [x0 + r0 * 1.04 + (x1 - r1 * 1.3 - x0 - r0 * 1.04) * t, y0 + (y1 - y0) * t + (row - 2.5) * (12 + 15 * Math.sin(Math.PI * t)) + Math.sin(t * 7 + row * 0.7) * 6 * Math.sin(Math.PI * t) + 34 * Math.sin(Math.PI * t)];
  return group(hues.map((h, r) => l(times(9, (i) => at(r, i / 8)), 2.2, mix(NIGHT.deep, h, 0.5), [0.3, 0.3])), hues.slice(1).map((h, r) => strokes(times(9, (i) => [at(r, (i + 0.7) / 10), at(r + 1, (i + 1 + (r % 2) * 0.5) / 10)]), 1.2, mix(NIGHT.deep, h, 0.36))));
}
// Only a few stars are left after the Core, and then none (BSR Ch. 1 and 8).
const stars = () => many([[596, 40], [742, 58], [806, 34], [944, 40], [996, 262], [1016, 34], [1082, 58], [1176, 76]].map(([x, y], i) => P.diamond(x, y, 1.6 + (i % 3) * 0.6, 2.4 + (i % 3) * 0.8)), "#c9d6ea");

module.exports = { K, P, C, group, times, dice, strokes, mix, f, flat, l, quad, many, GROUND, UNDER, DAY, NIGHT, EARTH, DARK, ROCK, IVORY, HOURS, sky, sun, core, moons, veil, stars, DOMINA, CASCA };
