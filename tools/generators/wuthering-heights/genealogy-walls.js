// The two houses of "Two Families and a Stranger", drawn as one shape and its reflection. On the left
// the gable of Wuthering Heights: dark stone, narrow windows set deep, big jutting corner stones, and
// over the door a wilderness of griffins with the date and the name (Ch. 1, ¶11–12). On the right the
// Grange in smooth pale stone, with sashes and thin glazing bars. Embers behind the one, moonlight on
// the other. Below runs a low wall, and in front of everything the ledge of the oak bed, on which the
// three names are scratched (Ch. 3, ¶5).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, times, dice, box } = K;
const { mix } = C;
const f = (points, tint, curved = false) => P.facet(points, tint, curved);
const l = (points, w, tint, press = [1, 1]) => P.pen(points, w, { tint, press, curved: false });

const AXIS = 700, mirror = (x) => 2 * AXIS - x;
const over = (points) => points.map(([x, y]) => [mirror(x), y]);
// Inner edge of the left house and the slope of its gable.
const EDGE = 464, EAVES = 142, PEAK = 316;
const WALL = [[0, 0], [PEAK, 0], [EDGE, EAVES], [EDGE, 830], [0, 830]];
const slope = (x) => (x < PEAK ? 0 : ((x - PEAK) * EAVES) / (EDGE - PEAK));

const HEIGHTS = { wall: "#2e2118", dark: "#21160e", light: "#48341f", joint: "#170f0a", trim: "#6b543c", lit: "#a08360", shade: "#3b2a1c", sill: "#c0a681" };
const GRANGE = { wall: "#8b9fae", dark: "#7a8f9f", light: "#a3b5c0", joint: "#6b8091", trim: "#c9d5db", lit: "#eef3f4", shade: "#74899a", sill: "#dfe7ea" };

// Rough courses, each stone a little lighter or darker than the wall.
function rubble(clear) {
  const rnd = dice(11), light = [], dark = [];
  for (let y = 6; y < 826; y += rnd(17, 25)) for (let x = rnd(-8, 20); x < EDGE - 20;) {
    const w = rnd(26, 64), h = rnd(12, 18), hid = clear.some(([a, b, c, d]) => x > a - 6 && x + w < c + 6 && y > b - 6 && y + h < d + 6);
    if (!hid && y > slope(x + w) + 12 && rnd() < 0.46) (rnd() < 0.5 ? light : dark).push([[x + 1, y + rnd(0, 2)], [x + w - 2, y + rnd(0, 2)], [x + w - rnd(1, 3), y + h], [x + rnd(1, 3), y + h]]);
    x += w;
  }
  return group(f(P.joined(light), mix(HEIGHTS.wall, HEIGHTS.light, 0.55)), f(P.joined(dark), mix(HEIGHTS.wall, HEIGHTS.dark, 0.8)));
}
// clear holds the boxes in which stones would not be seen.
function heights(clear = []) {
  const E = EDGE, stones = times(9, (i) => [i % 2, 176 + i * 72]);
  return group(K.shape(WALL, "masonry", HEIGHTS.wall), rubble(clear),
    // The corner stones jut out into the wind (Ch. 1, ¶11).
    stones.map(([long, y]) => group(f(box(E - (long ? 42 : 26), y, long ? 51 : 32, 68), mix(HEIGHTS.trim, HEIGHTS.wall, long ? 0.3 : 0.5)), l([[E + (long ? 8 : 5), y + 1], [E + (long ? 8 : 5), y + 67]], 2.4, mix(HEIGHTS.lit, HEIGHTS.trim, 0.3)))), P.strokes(stones.map(([long, y]) => [[E - (long ? 42 : 26), y + 68], [E + 8, y + 68]]), 3, HEIGHTS.joint),
    f([[PEAK - 20, 0], [PEAK + 6, 0], [E + 13, EAVES + 4], [E + 13, EAVES + 24], [E - 6, EAVES + 24], [PEAK - 14, 14]], HEIGHTS.trim), l([[PEAK + 4, 0], [E + 13, EAVES + 5]], 3.6, HEIGHTS.lit), l([[PEAK - 16, 12], [E - 6, EAVES + 24]], 3, HEIGHTS.joint), times(5, (i) => { const x = PEAK + 18 + i * 29, y = slope(x); return l([[x - 9, y + 18], [x + 5, y + 2]], 2, HEIGHTS.shade); }));
}
function grange() {
  const g = over, E = EDGE, rows = times(17, (i) => 26 + i * 48), joints = rows.flatMap((y, i) => times(5, (j) => { const x = 40 + j * 92 + (i % 2) * 46; return x < E - 30 && y - 24 > slope(x) && y < 800 ? [[x, y], [x, Math.min(830, y + 48)]] : null; }).filter(Boolean));
  return group(K.shape(g(WALL), "masonry", GRANGE.wall), P.strokes([...rows.map((y) => g([[0, y], [Math.min(E, y < EAVES ? PEAK + (y * (E - PEAK)) / EAVES : E), y]])), ...joints.map(g)], 1.7, GRANGE.joint),
    f(g([[0, 0], [118, 0], [62, 830], [0, 830]]), mix(GRANGE.wall, GRANGE.dark, 0.75)),
    f(g(box(E - 34, 170, 34, 660)), mix(GRANGE.trim, GRANGE.wall, 0.35)), l(g([[E - 1, 170], [E - 1, 830]]), 2.8, GRANGE.lit), l(g([[E - 34, 180], [E - 34, 830]]), 2.2, GRANGE.shade), f(g([[E - 42, EAVES + 22], [E + 12, EAVES + 22], [E + 12, EAVES + 32], [E + 4, EAVES + 42], [E - 38, EAVES + 42]]), GRANGE.trim), l(g([[E - 42, EAVES + 41], [E + 4, EAVES + 42]]), 2, GRANGE.shade),
    f(g([[PEAK - 24, 0], [PEAK + 6, 0], [E + 13, EAVES + 4], [E + 13, EAVES + 24], [E - 6, EAVES + 24], [PEAK - 18, 14]]), GRANGE.trim), l(g([[PEAK + 4, 0], [E + 13, EAVES + 5]]), 3.6, "#fbfdfc"), l(g([[PEAK - 20, 12], [E - 6, EAVES + 24]]), 2.6, GRANGE.shade), l(g([[PEAK - 4, 6], [E + 6, EAVES + 15]]), 1.8, GRANGE.shade));
}

// ---- over the doors ----
// The one wall has a name and griffins. The other has nothing but good plain work.
function lintel(x, y, w, h) {
  const c = HEIGHTS, { cut } = require("./lettering"), m = x + w / 2, pale = mix(c.trim, c.lit, 0.42), { griffin } = require("./house-carving");
  const stone = { dark: "#1a100a", low: mix(c.shade, c.joint, 0.5), mid: mix(c.shade, c.trim, 0.55), light: c.sill, deep: c.shade };
  return group(f(box(x - 8, y + h - 2, w + 16, 7), c.joint), f(box(x, y, w, h), pale), l([[x, y + 1.4], [x + w, y + 1.4]], 3, c.sill), f(box(x, y + h - 4, w, 4), c.shade), l([[x + 1.4, y], [x + 1.4, y + h]], 2.4, c.sill),
    K.place(griffin(stone), x + 23, y + 41, { scale: 0.84 }), K.place(griffin(stone), x + w - 23, y + 41, { scale: 0.84, flip: true }),
    cut("1500", m, y + 20, 14, { w: 2.8, dark: "#1a100a", light: c.sill, shake: 0.05 }), cut("HARETON EARNSHAW", m, y + 40, 14.6, { w: 2.6, dark: "#1a100a", light: c.sill, shake: 0.07, seed: 3 }));
}
function garland(x, y, w, h) {
  const c = GRANGE, m = x + w / 2, swag = (a, b) => { const q = K.smooth([[a, y + 10], [(a * 3 + b) / 4, y + 26], [(a + b) / 2, y + 31], [(a + 3 * b) / 4, y + 26], [b, y + 10]], 6); return group(l(q, 9, c.shade), l(q.map(([u, v]) => [u, v - 1.5]), 6.4, c.lit), P.strokes(times(12, (i) => { const p = P.along(q, (i + 0.5) / 12).at; return [[p[0] - 3, p[1] - 5], [p[0] + 2, p[1] + 4]]; }), 1.6, c.shade)); };
  return group(f(box(x - 8, y + h - 2, w + 16, 6), c.shade), f(box(x, y, w, h), c.trim), l([[x, y + 1.4], [x + w, y + 1.4]], 3, "#fbfdfc"), swag(x + 18, m - 6), swag(m + 6, x + w - 18), [x + 16, m, x + w - 16].map((u) => group(f(P.circle(u, y + 11, 7, 10), c.lit, true), f(P.circle(u, y + 11, 3, 8), c.shade, true), l([[u, y + 17], [u - 1, y + 29]], 3, c.shade))));
}

// ---- windows ----
// Fire behind the Earnshaws: rings of light with a hot middle.
const pool = (x, y, rx, ry, tints, clip, rnd = dice(Math.round(x + y))) => tints.map((t, i) => { const k = 1 - i / tints.length; return f(P.ellipse(x, y, rx * k, ry * k, 12).map(([a, b]) => [a + rnd(-4, 4), b + rnd(-4, 4)]).map(([a, b]) => [Math.max(clip[0], Math.min(clip[2], a)), Math.max(clip[1], Math.min(clip[3], b))]), t, false); });
const EMBERS = ["#8a3318", "#a94420", "#c85a29", "#de7a3a", "#eb9b52"], DUSK = ["#2f4152", "#37506a", "#446180", "#537493"];
// The opening of a window with what is behind the glass. x, y, w, h is the hole.
function hollow(side, x, y, w, h, { heat = 1, bars = true, hot = [0.62, 0.66] } = {}) {
  const c = side === "heights" ? HEIGHTS : GRANGE, inside = side === "heights" ? "#5d2213" : "#26323f", tints = side === "heights" ? EMBERS.slice(0, Math.round(5 * heat)) : DUSK;
  return group(f(box(x - 2, y - 2, w + 4, h + 4), inside), pool(x + w * (side === "heights" ? hot[0] : 1 - hot[0]), y + h * hot[1], w * 0.78, h * 0.74, tints, [x, y, x + w, y + h]),
    side === "grange" && bars && group([1, 2].map((i) => l([[x + (w * i) / 3, y], [x + (w * i) / 3, y + h]], 2.6, "#c3d0d8")), [0.3, 0.6].map((t) => l([[x, y + h * t], [x + w, y + h * t]], 2.6, "#c3d0d8"))),
    f([[x - 2, y - 2], [x + w + 2, y - 2], [x + w + 2, y + 7], [x + 8, y + 7], [x + 8, y + h], [x - 2, y + h]], c.joint === HEIGHTS.joint ? "#1c0d07" : "#1c2630"));
}
// The frame goes over the shoulders of whoever stands there, and the sill carries the name.
function frame(side, x, y, w, h, { sill = 40, t = 15, mullion } = {}) {
  const c = side === "heights" ? HEIGHTS : GRANGE, X0 = x - t, X1 = x + w + t, posts = [[X0, x], [x + w, X1], ...(mullion ? [[mullion - 7, mullion + 7]] : [])];
  return group(posts.map(([a, b]) => group(f([[a, y - 2], [b, y - 2], [b, y + h + 1], [a, y + h + 1]], c.trim), l([[a + 1.4, y], [a + 1.4, y + h]], 2.6, a < x || side === "grange" ? c.lit : c.shade), l([[b - 1.2, y], [b - 1.2, y + h]], 2.4, c.shade))),
    f(box(X0 - 2, y - t, X1 - X0 + 4, t), c.trim), l([[X0 - 2, y - t + 1], [X1 + 2, y - t + 1]], 2.6, c.lit), l([[X0, y - 1], [X1, y - 1]], 2.2, c.shade),
    side === "heights" ? group(f([[X0 - 12, y - t - 9], [X1 + 12, y - t - 9], [X1 + 12, y + 12], [X1 + 3, y + 12], [X1 + 3, y - t], [X0 - 3, y - t], [X0 - 3, y + 12], [X0 - 12, y + 12]], mix(c.trim, c.shade, 0.3)), l([[X0 - 12, y - t - 8], [X1 + 12, y - t - 8]], 2.6, c.lit)) : group(f([[X0 - 10, y - t - 10], [X1 + 10, y - t - 10], [X1 + 4, y - t], [X0 - 4, y - t]], c.lit), l([[X0 - 5, y - t], [X1 + 5, y - t]], 2, c.shade)),
    f(box(X0 - 8, y + h, X1 - X0 + 16, sill), c.sill), l([[X0 - 8, y + h + 1.4], [X1 + 8, y + h + 1.4]], 3, mix(c.sill, "#ffffff", 0.45)), f(box(X0 - 8, y + h + sill - 4, X1 - X0 + 16, 4), c.shade));
}
// A window that has been walled up, for the son who died (Ch. 4, ¶40).
function blind(x, y, w, h, sill = 34) {
  const rnd = dice(5), c = HEIGHTS, stones = times(4, (j) => { const m = x + w * rnd(0.36, 0.64), a = y + (h * j) / 4, b = a + h / 4; return [[[x, a], [m, a], [m, b], [x, b]], [[m, a], [x + w, a], [x + w, b], [m, b]]]; }).flat();
  return group(f(box(x, y, w, h), c.joint), [0, 1, 2].map((n) => f(P.joined(stones.filter((_, i) => i % 3 === n).map(([a, b, d, e]) => [[a[0] + 1.6, a[1] + 1.6], [b[0] - 1.6, b[1] + 1.6], [d[0] - 1.6, d[1] - 1], [e[0] + 1.6, e[1] - 1]])), mix(c.wall, c.trim, [0.35, 0.15, 0.5][n]))), f([[x, y], [x + w, y], [x + w, y + 6], [x + 7, y + 6], [x + 7, y + h], [x, y + h]], "#150d08"), frame("heights", x, y, w, h, { sill, t: 9 }));
}

module.exports = { AXIS, EDGE, mirror, over, slope, HEIGHTS, GRANGE, heights, grange, lintel, garland, hollow, frame, blind, f, l };
