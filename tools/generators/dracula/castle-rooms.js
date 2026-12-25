// The rooms above the rock. Lamp and fire burn only where the guest lives (Ch. 2); the ladies' wing
// has the moon (Ch. 3), and the Count's own room has nothing but dust and old gold (Ch. 4).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const S = require("./castle-stone");
const { L, COUNT_HOLE } = require("./castle-setting");
const { f, flat, line, glow, box, many, cold, room, flags, arch, voussoirs, kept, mix } = S;
const { group, dice, times, place } = K;
const { lerp, strokes } = P;

// Lamplight stops at the walls of the room k.
const halo = (k, ...a) => kept(S.halo(...a), box(L[k].x, L[k].y, L[k].w, L[k].h));
const SIZE = 0.84; // people on this sheet, against the cast's own hundred units
const WARM = { ceiling: "#2a1a13", left: "#7a4a29", right: "#5f3a22", back: "#96602f", floor: "#4a2e1c" };
const lerp2 = (q, a, b, t) => lerp(q[a], q[b], t);
const flame = (x, y, w, h, lean = 0) => group(f(P.flame(x, y, w, h, lean), "#ff9a38"), f(P.flame(x, y - h * 0.05, w * 0.56, h * 0.62, lean * 0.5), "#ffeebb"));
const quad = (r, u0, v0, u1, v1, t = 1) => [r.at(u0, v0, t), r.at(u1, v0, t), r.at(u1, v1, t), r.at(u0, v1, t)];
const blocks = (r, n, tint, seed, t = 1) => { const rnd = dice(seed); return many(times(n, () => { const u = rnd(0.02, 0.86), v = rnd(0.04, 0.84); return quad(r, u, v, u + rnd(0.07, 0.13), v + 0.1, t); }), tint); };
// A slab with a lit top: a table, a chest, a box. u and t give its footprint, tall its height.
function slab(r, u0, u1, t0, t1, tall, [top, front, side], under = 0) {
  const lift = ([x, y], t, h) => [x, y - h * r.size(t)], p = (u, t, h) => lift(r.at(u, 1, t), t, h), mid = (u0 + u1) / 2;
  return group(flat([p(u0, t0, tall), p(u1, t0, tall), p(u1, t1, tall), p(u0, t1, tall)], top), flat([p(u0, t0, tall), p(u1, t0, tall), p(u1, t0, under), p(u0, t0, under)], front), mid > 0.5 ? flat([p(u0, t0, tall), p(u0, t1, tall), p(u0, t1, under), p(u0, t0, under)], side) : flat([p(u1, t0, tall), p(u1, t1, tall), p(u1, t1, under), p(u1, t0, under)], side));
}

// ---- the guest's rooms ----
// The bedroom: "the window opened on the courtyard" and has bars; the shaving glass hangs by it.
// The Count's hand is on Jonathan's shoulder, and he is not in the glass. It is morning, "on 8 May" (Ch. 2).
function bedroom() {
  const r = room({ ...L.bedroom, d: 0.2, vy: 0.36, tint: WARM }), floor = L.bedroom.y + L.bedroom.h - 5, w = quad(r, 0.02, 0.1, 0.24, 0.66), [gx, gy] = [L.bedroom.x + 27, L.bedroom.y + 38];
  return group(r.shell, flags(r, { across: 7, deep: 2, tint: "#38220f" }), blocks(r, 9, "#a66c37", 5), halo("bedroom", L.bedroom.x + 14, L.bedroom.y + 56, 96, "#cfe3ea", 3, 1.15, 0.9),
    // The bed, "great" and curtained.
    flat(quad(r, 0.6, 0.12, 1.0, 1), "#4b1f2400".slice(0, 7)), f([r.at(0.58, 0.1, 1), r.at(1, 0.1, 1), r.at(1, 0.26, 1), r.at(0.86, 0.22, 1), r.at(0.74, 0.28, 1), r.at(0.58, 0.24, 1)], "#7b4a4a"), f([r.at(0.58, 0.2, 1), r.at(0.67, 0.2, 1), r.at(0.65, 0.6, 1), r.at(0.68, 1, 1), r.at(0.57, 1, 1)], "#6b3d3f"), slab(r, 0.64, 1, 0.5, 1, 24, ["#d9c6a4", "#8d6b4d", "#6f5038"]), f([r.at(0.88, 0.7, 0.9), r.at(1, 0.7, 0.9), r.at(1, 0.8, 0.8), r.at(0.86, 0.8, 0.8)], "#f0e4c8"),
    // The window, its bars, and the morning in it, over the tops of the trees.
    flat(w, "#dfeaec"), flat([lerp2(w, 0, 3, 0.62), lerp2(w, 1, 2, 0.56), w[2], w[3]], "#8fa58f"), many([0.25, 0.5, 0.75].map((t) => { const a = lerp(w[0], w[1], t), b = lerp(w[3], w[2], t); return [[a[0] - 0.8, a[1]], [a[0] + 0.8, a[1]], [b[0] + 0.8, b[1]], [b[0] - 0.8, b[1]]]; }), "#0c131d"), flat([w[3], w[2], [w[2][0] + 3, w[2][1] + 5], [w[3][0] - 1, w[3][1] + 5]], "#c08a4c"),
    // The glass: one face in it, where there should be two.
    line([[gx, gy - 17], [gx, gy - 11]], 1, "#2a1a13", [1, 1]), f(P.ellipse(gx, gy, 10.6, 13, 18), "#d9a657"), f(P.ellipse(gx, gy, 8.6, 11, 18), "#c9dae4"), f(P.ellipse(gx + 0.6, gy - 1, 3.4, 4.6, 12), "#e0b392"), f([[gx - 3.2, gy - 2], [gx - 3, gy - 6], [gx + 1, gy - 7.4], [gx + 4.4, gy - 5.4], [gx + 4.2, gy - 1.6], [gx + 2.6, gy - 4]], "#3a261b"), f([[gx - 6.4, gy + 7], [gx - 2, gy + 4], [gx + 3, gy + 4], [gx + 6.6, gy + 7], [gx + 3.6, gy + 10], [gx - 3.6, gy + 10]], "#e8e4d8"),
    C.person("count", { state: "castle", x: L.bedroom.x + 93, y: floor + 1, scale: SIZE, flip: true, light: "day", from: [-1, -0.5], hands: [[8, -50], [6, -48]] }),
    C.person("jonathan", { state: "shaving", x: L.bedroom.x + 61, y: floor, scale: SIZE, flip: true, light: "day", from: [-1, -0.5], hands: [[15, -85], [12, -58]], pose: "stand" }),
    // "Suddenly I felt a hand on my shoulder".
    place(group(f([[0, -5.4], [-14, -4], [-24, 2], [-23, 7], [-12, 3.4], [0, 4.6]], "#07080c"), f([[-22, 0.6], [-29, -1], [-34, 1], [-36, 6], [-33, 8.6], [-28, 7], [-23, 7]], "#ffe9c4"), strokes([[[-29, 1.6], [-34.6, 6.6]], [[-27, 3], [-31, 8]]], 0.8, "#b48f6a")), L.bedroom.x + 94, floor - 66, { scale: 0.86 }));
}
// "a small octagonal room lit by a single lamp, and seemingly without a window of any sort" (Ch. 2).
function octagon() {
  const { x, y, w, h } = L.octagon, c = x + w / 2, foot = y + h, tops = [[x, y + 46], [x + 14, y + 22], [x + 30, y + 10], [c + 6, y + 10], [x + w - 14, y + 22], [x + w, y + 46]], b = [x + 15, x + w - 15], lamp = [c, y + 64];
  return group(flat(box(x, y, w, h), "#1f1510"), f([[x, foot], [x, y + 46], [x + 10, y + 20], [c, y + 4], [x + w - 10, y + 20], [x + w, y + 46], [x + w, foot]], "#3a2417"), flat([[x, y + 44], [b[0], y + 50], [b[0], foot - 10], [x, foot]], "#84532c"), flat([[b[0], y + 50], [b[1], y + 50], [b[1], foot - 10], [b[0], foot - 10]], "#a86e37"), flat([[b[1], y + 50], [x + w, y + 44], [x + w, foot], [b[1], foot - 10]], "#6d4326"), flat([[x, foot], [b[0], foot - 10], [b[1], foot - 10], [x + w, foot]], "#54341f"),
    f([[b[0], y + 50], [c - 6, y + 14], [c + 6, y + 14], [b[1], y + 50]], "#80512c"), f([[x, y + 44], [x + 8, y + 24], [c - 8, y + 11], [b[0], y + 50]], "#5f3c22"), many([tops.slice(0, 0)].filter((p) => p.length), "#000"),
    halo("octagon", lamp[0], lamp[1], 40, "#ffc069", 3, 0.8, 1),
    line([[c, y + 12], [c, lamp[1] - 8]], 1.1, "#e2b063", [1, 1]), flame(lamp[0], lamp[1] - 1, 5, 11), f([[c - 8, lamp[1]], [c + 8, lamp[1]], [c + 4, lamp[1] + 5], [c - 4, lamp[1] + 5]], "#d9dfe6"));
}
// The dining-room: a mighty hearth, a table with gold on it, and one chair, for only one eats (Ch. 2).
function dining() {
  const r = room({ ...L.dining, d: 0.22, vy: 0.34, tint: { ...WARM, back: "#8d5a2e" } }), { x, y, w, h } = L.dining, h0 = r.at(0.08, 1, 1), h1 = r.at(0.5, 1, 1), hy = h0[1], hx = (h0[0] + h1[0]) / 2;
  const chair = (cx, cy) => group(flat([[cx - 9, cy - 44], [cx + 2, cy - 45], [cx + 2, cy - 18], [cx - 9, cy - 18]], "#5a351d"), flat([[cx - 7, cy - 41], [cx, cy - 41.6], [cx, cy - 24], [cx - 7, cy - 24]], "#a3423a00".slice(0, 7) === "#a3423a" ? "#7a4b2a" : "#7a4b2a"), flat([[cx - 9, cy - 20], [cx + 11, cy - 20], [cx + 11, cy - 16], [cx - 9, cy - 16]], "#8a5830"), many([box(cx - 9, cy - 16, 3, 16), box(cx + 8, cy - 16, 3, 16)], "#47290f"));
  return group(r.shell, flags(r, { across: 7, deep: 2, tint: "#36200f" }), blocks(r, 10, "#9c6635", 15), many(times(5, (i) => [r.at(0.06 + i * 0.22, 0), r.at(0.12 + i * 0.22, 0), r.at(0.12 + i * 0.22, 0, 1), r.at(0.06 + i * 0.22, 0, 1)]), "#4a2d1b"),
    halo("dining", hx, hy - 22, 62, "#ff9f45", 4, 1.1, 0.95),
    // The hearth.
    flat([[h0[0] - 3, hy], [h0[0] - 3, hy - 58], [h1[0] + 3, hy - 58], [h1[0] + 3, hy]], "#c2874a"), flat([[h0[0] + 4, hy - 58], [h0[0] + 11, hy - 92], [h1[0] - 11, hy - 92], [h1[0] - 4, hy - 58]], "#a26a38"), flat(box(h0[0] - 6, hy - 62, h1[0] - h0[0] + 12, 5), "#e0ac68"), flat(arch(h0[0] + 5, hy, h1[0] - h0[0] - 10, 44), "#2a0f0a"), glow(P.ellipse(hx, hy - 12, 20, 15, 14), "#ff7a2a"), flame(hx - 9, hy - 2, 13, 25, -2), flame(hx + 8, hy - 2, 14, 21, 2), flame(hx, hy - 2, 17, 34), line([[hx - 16, hy - 2], [hx + 16, hy - 4]], 4, "#3a1a0e", [1, 1]), line([[hx - 14, hy - 5], [hx + 13, hy - 1]], 3.6, "#5a2a12", [1, 1]),
    // The way to the library.
    flat(P.facet(arch(...r.at(0.68, 1, 1), 26, 62), "#000").structures[0].points, "#2b1a11"), glow(arch(...r.at(0.7, 1, 1), 21, 58), "#ffb45a"), voussoirs(...r.at(0.68, 1, 1), 26, 62, 5, "#c08a4c", "#a87540", 7),
    // The table, laid for one.
    flat([[x + 44, y + h - 30], [x + 118, y + h - 30], [x + 124, y + h - 24], [x + 38, y + h - 24]], "#f2e4c4"), flat([[x + 38, y + h - 24], [x + 124, y + h - 24], [x + 122, y + h - 12], [x + 104, y + h - 15], [x + 80, y + h - 11], [x + 58, y + h - 15], [x + 40, y + h - 12]], "#c9b48c"), many([box(x + 45, y + h - 13, 4, 13), box(x + 113, y + h - 13, 4, 13)], "#4a2b14"), chair(x + 31, y + h - 2),
    f([[x + 56, y + h - 28.6], [x + 72, y + h - 28.6], [x + 69, y + h - 26], [x + 59, y + h - 26]], "#ffd86f"), f([[x + 84, y + h - 28], [x + 86, y + h - 34], [x + 98, y + h - 34], [x + 100, y + h - 28]], "#e3ae45"), f([[x + 85, y + h - 34], [x + 92, y + h - 40], [x + 99, y + h - 34]], "#ffd86f"), f([[x + 76, y + h - 28], [x + 75.4, y + h - 38], [x + 79.6, y + h - 38], [x + 79, y + h - 28]], "#ffd86f"), line([[x + 108, y + h - 28], [x + 108, y + h - 42]], 2, "#e3ae45", [1, 1]), flame(x + 108, y + h - 42, 4, 9));
}
// The library: the Count on the sofa with Bradshaw's Guide, and the atlas with its three rings (Ch. 2).
function library() {
  const r = room({ ...L.library, d: 0.18, vy: 0.36, tint: { ...WARM, back: "#5b3820" } }), rnd = dice(27), { x, y, w, h } = L.library, spines = { "#a8743c": [], "#7b5a3a": [], "#c9a05c": [], "#5d6a58": [], "#6f4a3a": [] }, tints = Object.keys(spines), rows = [0.06, 0.25, 0.44, 0.63];
  for (const v of rows) for (let u = 0.03; u < 0.94; ) { const wide = rnd(0.03, 0.065), tall = rnd(0.1, 0.15); spines[tints[Math.floor(rnd(0, 4.99))]].push(quad(r, u, v + 0.155 - tall, u + wide * 0.86, v + 0.155)); u += wide; }
  const sx = x + 34, sy = y + h;
  return group(r.shell, Object.entries(spines).map(([t, p]) => many(p, t)), many(rows.map((v) => quad(r, 0, v + 0.158, 1, v + 0.182)), "#a06c39"), halo("library", x + 66, y + 58, 46, "#ffbd66", 3),
    // The sofa.
    f([[sx - 27, sy - 40], [sx - 14, sy - 46], [sx + 12, sy - 40], [sx + 16, sy - 18], [sx - 27, sy - 18]], "#5d3a2a"), flat([[sx - 29, sy - 24], [sx + 20, sy - 24], [sx + 20, sy - 8], [sx - 29, sy - 8]], "#7f5236"), f([[sx - 32, sy - 34], [sx - 24, sy - 35], [sx - 22, sy - 8], [sx - 32, sy - 8]], "#96643f"), many([box(sx - 30, sy - 8, 4, 8), box(sx + 15, sy - 8, 4, 8)], "#3a2210"),
    C.person("count", { state: "castle", pose: "sit", x: sx - 11, y: sy - 2, scale: SIZE, light: "lamp", from: [1, -0.4], hands: [[18, -52], [14, -49]] }), place(group(flat([[-1, -7], [9, -9], [10, 2], [0, 4]], "#f1e3c0"), flat([[-1, -7], [-7, -8], [-6, 3], [0, 4]], "#7d8f6a")), sx + 6, sy - 45),
    // The table with the lamp and the atlas.
    flat([[x + 58, sy - 36], [x + 84, sy - 36], [x + 86, sy - 32], [x + 56, sy - 32]], "#9a6838"), many([box(x + 60, sy - 32, 3, 32), box(x + 80, sy - 32, 3, 32)], "#4a2b14"), flat([[x + 58, sy - 37], [x + 61, sy - 48], [x + 82, sy - 48], [x + 84, sy - 37]], "#efe2c1"), f([[x + 64, sy - 46], [x + 70, sy - 46], [x + 72, sy - 40], [x + 66, sy - 38.6]], "#8fb0a8"), line([[x + 71.4, sy - 48], [x + 71.2, sy - 37]], 0.9, "#a98c5c", [1, 1]), many([[70, 41], [66.4, 40.4], [69, 45]].map(([a, b]) => P.diamond(x + a, sy - b, 1.3)), "#3b2a55"),
    line([[x + 77, sy - 48], [x + 77, sy - 56]], 2.4, "#d9dfe6", [1, 1]), flame(x + 77, sy - 56, 5, 11));
}

// ---- the Count's own room ----
// "barely furnished with odd things, which seemed to have never been used"; in one corner a great
// heap of gold, all of it more than three hundred years old, and in another a heavy door (Ch. 4).
function countRoom() {
  const { x, y, w, h } = L.count, r = room({ x: x - 4, y: y - 4, w: w + 8, h: h + 4, d: 0.24, vy: 0.4, tint: { ceiling: "#192433", left: "#1f2b3a", right: "#1a2636", back: "#2b3a4d", floor: "#1b2634" } }), [gx, gy] = [x + 74, y + h - 3], rnd = dice(83), coins = times(46, () => { const a = rnd(-1, 1), v = rnd(0, 1) ** 1.4; return [gx + a * 23 * (1 - v * 0.8), gy - v * 23 + 2]; });
  return kept(group(r.shell, blocks(r, 9, "#35465b", 25), flags(r, { across: 6, deep: 2, tint: "#111a25" }),
    // Light from the window next door falls across the floor.
    glow([r.at(1, 1, 0.2), r.at(1, 1, 0.9), r.at(0.3, 1, 0.8), r.at(0.16, 1, 0.3)], "#b9cde1"), glow([r.at(1, 0.3, 0.9), r.at(1, 0.98, 0.9), r.at(0.6, 0.98, 1), r.at(0.6, 0.4, 1)], "#8fa8c2"),
    // Odd things, never used.
    flat([r.at(0.46, 0.5, 0.95), r.at(0.55, 0.49, 0.95), r.at(0.56, 1, 0.9), r.at(0.45, 1, 0.9)], "#3a4a5e"),
    f([[gx - 26, gy + 3], [gx - 19, gy - 8], [gx - 10, gy - 14], [gx - 3, gy - 22], [gx + 5, gy - 20], [gx + 12, gy - 10], [gx + 21, gy - 5], [gx + 26, gy + 3]], "#8d6420"), f([[gx - 26, gy + 3], [gx - 19, gy - 8], [gx - 10, gy - 14], [gx - 3, gy - 22], [gx - 1, gy - 12], [gx - 8, gy - 4], [gx - 10, gy + 3]], "#c9942f"), many(coins.map(([a, b]) => P.ellipse(a, b, 2, 1.2, 6)), "#f3c95c"), many(coins.slice(0, 14).map(([a, b]) => P.ellipse(a + 1, b - 1, 1.5, 0.9, 6)), "#fff0b8")), COUNT_HOLE);
}

// ---- the ladies' wing ----
// Great windows without curtains, moonlight "flooding in through the diamond panes", a little oak
// table, a couch drawn out from the corner, his own footprints in the dust. The three stand
// opposite, with the moon behind them, "they threw no shadow on the floor" (Ch. 3).
function ladiesWing() {
  const { x, y, w, h } = L.ladies, r = room({ x, y, w, h, d: 0.36, vx: 0.44, vy: 0.4, tint: { ceiling: "#131c29", left: "#48607c", right: "#1f2d3f", back: "#33475f", floor: "#53697f" } }), rnd = dice(91);
  // One window: its light in lozenges, its stone frame, and its light again on the floor.
  const panes = (pts, tint, lead, n = 4, m = 5) => { const [a, b, c, d] = pts, on = (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v), bar = ([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (-(q[1] - p[1]) / l) * 0.45, ny = ((q[0] - p[0]) / l) * 0.45; return [[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]]; }, leads = [];
    for (let k = -m; k < n + 1; k++) { const cut = (dir) => { const at = (s) => [dir > 0 ? (k + s) / n : (k + m - s) / n, s / m], ends = []; for (let s = 0; s <= m; s += 0.25) { const [u, v] = at(s); if (u >= -0.001 && u <= 1.001) ends.push(on(u, v)); } if (ends.length > 1) leads.push([ends[0], ends.at(-1)]); }; cut(1); cut(-1); }
    return group(flat(pts, tint), many(leads.map(bar), lead)); };
  const win = (u0, u1) => { const p = quad(r, u0, 0.1, u1, 0.76), mid = (a, b) => lerp(a, b, 0.5); return group(flat([[p[0][0] - 5, p[0][1] - 5], [p[1][0] + 5, p[1][1] - 5], [p[2][0] + 5, p[2][1] + 5], [p[3][0] - 5, p[3][1] + 5]], "#6d839b"), panes(p, "#e6f0f8", "#7d93aa"), line([mid(p[0], p[1]), mid(p[3], p[2])], 3, "#5d738b", [1, 1])); };
  const patch = (u0, u1, k) => { const q = [r.at(u0, 1, 0.96), r.at(u1, 1, 0.96), r.at(u1 + k, 1, 0.1), r.at(u0 + k, 1, 0.1)]; return panes(q, "#b9cddf", "#7f97ae", 3, 5); };
  const west = [r.at(0, 0.12, 0.2), r.at(0, 0.12, 0.84), r.at(0, 0.78, 0.84), r.at(0, 0.8, 0.2)];
  const step = (u, t, i) => { const [a, b] = r.at(u, 1, t), s = r.size(t); return [[a - 3.4 * s, b - 1 * s], [a + 2 * s, b - 1.5 * s], [a + 4 * s, b], [a + 2 * s, b + 0.9 * s], [a - 3.4 * s, b + 0.7 * s]].map(([p, q]) => [p, q + (i % 2 ? 1.6 : -1.6) * s]); };
  const three = [["darker", 0.16, 0.52, false], ["fair", 0.4, 0.46, false], ["dark", 0.64, 0.52, true]].map(([n, u, t, flip]) => { const [a, b] = r.at(u, 1, t); return C.sister(n, { x: a, y: b, scale: SIZE * 0.97 * (r.size(t) + 0.16), flip, light: { tint: "#eef5fb", much: 0.66, shade: "#0c1424", deep: 0.5 }, from: [-1, -0.6], train: 9 }); });
  const [cx, cy] = [x + w - 54, y + h - 7];
  return group(r.shell, blocks(r, 16, "#3d526b", 35), flat([r.at(1, 0, 0), r.at(1, 0, 1), r.at(1, 1, 1), r.at(1, 1, 0)], "#1a2636"),
    panes(west, "#dfeaf4", "#7d93aa", 3, 5), [[0.04, 0.23], [0.3, 0.49], [0.56, 0.75]].map(([a, b]) => win(a, b)), [[0.02, 0.24], [0.26, 0.5], [0.52, 0.76]].map(([a, b]) => patch(a, b, 0.05)),
    glow([west[1], west[2], r.at(0.56, 1, 0.2), r.at(0.1, 1, 0), r.at(0, 0.3, 0.2)], "#cfe0ef"),
    many(times(6, (i) => step(0.9 - i * 0.05, 0.86 - i * 0.115, i)), "#33475c"),
    // The little oak table.
    cold([r.at(0.69, 1, 0.82), r.at(0.78, 1, 0.82), r.at(0.82, 1, 0.66), r.at(0.72, 1, 0.66)]), slab(r, 0.665, 0.765, 0.8, 0.94, 24, ["#a08a6c", "#6a5742", "#4a3c2e"], 19), many([[0.67, 0.8], [0.755, 0.8]].map(([u, t]) => { const [a, b] = r.at(u, 1, t); return box(a, b - 16, 2.4, 16); }), "#4a3c2e"),
    three,
    // The couch, and Jonathan on it, looking out under his eyelashes.
    cold([[cx - 58, cy - 2], [cx + 50, cy - 2], [cx + 52, cy + 5], [cx - 46, cy + 5]]), f([[cx + 14, cy - 22], [cx + 20, cy - 44], [cx + 36, cy - 50], [cx + 47, cy - 42], [cx + 48, cy - 8], [cx + 14, cy - 10]], "#4c5f7c"), f([[cx + 14, cy - 22], [cx + 20, cy - 44], [cx + 36, cy - 50], [cx + 30, cy - 36], [cx + 24, cy - 14]], "#8ba0bb"), flat([[cx - 54, cy - 20], [cx + 46, cy - 20], [cx + 46, cy - 6], [cx - 54, cy - 6]], "#2f3f57"), flat([[cx - 54, cy - 20], [cx + 24, cy - 20], [cx + 18, cy - 15], [cx - 54, cy - 15]], "#8297b2"), many([box(cx - 51, cy - 6, 5, 7), box(cx + 38, cy - 6, 5, 7)], "#1a2534"),
    C.person("jonathan", { state: "guest", pose: "sit", x: cx - 22, y: cy - 3, scale: SIZE, flip: true, light: "moon", from: [-1, -0.6], hip: [-27, -27], chest: [-42, -51], feet: [[29, -22], [25, -20]], hands: [[-14, -33], [-20, -30]], head: -8, turned: [-52, -48], knees: [1, 1] }));
}

// ---- the hall and the yard ----
// "I heard a heavy step approaching behind the great door": the Count with the silver lamp, and
// round arches with several dark ways under them (Ch. 1, 2).
function hall() {
  const { x, y, w, h } = L.hall, r = room({ ...L.hall, d: 0.24, vx: 0.56, vy: 0.44, tint: { ceiling: "#0b1019", left: "#1a2331", right: "#2d2a2c", back: "#252d3a", floor: "#2a2d36" } }), foot = y + h, a = (u, wide, tall) => { const [ax, ay] = r.at(u, 1, 1); return group(flat(P.facet(arch(ax, ay, wide, tall), "#000").structures[0].points, "#05080d"), voussoirs(ax, ay, wide, tall, 6, "#4d5768", "#3b4555", 9)); };
  return group(r.shell, blocks(r, 14, "#2f3947", 45), flags(r, { across: 6, deep: 3, tint: "#171b23" }), a(0.05, 30, 74), a(0.4, 34, 84),
    // "up a great winding stair, and along another great passage" to the guest's rooms (Ch. 2).
    many(times(7, (i) => { const [ax, ay] = r.at(0.4, 1, 1); return box(ax + 3 + i * 4, ay - 5 - i * 7, 31 - i * 4, 7); }), "#3b4759"), many(times(7, (i) => { const [ax, ay] = r.at(0.4, 1, 1); return box(ax + 3 + i * 4, ay - 5 - i * 7, 31 - i * 4, 1.5); }), "#8294aa"),
    halo("hall", x + 146, foot - 66, 230, "#ffbe6b", 1), halo("hall", x + 146, foot - 66, 74, "#ffbe6b", 1), many([[r.at(0.62, 1, 0.1), r.at(1, 1, 0), r.at(1, 1, 0.6), r.at(0.7, 1, 0.6)]], "#5b4634"),
    // The leaf of the great door, with its iron studs, swung in.
    flat([[x + 96, foot - 12], [x + 96, foot - 104], [x + 110, foot - 114], [x + 110, foot - 3]], "#5e4028"), many(times(10, (i) => P.diamond(x + 100 + (i % 2) * 6, foot - 22 - Math.floor(i / 2) * 18 - (i % 2) * 3, 1.5)), "#c8b08a"));
}
function yard() {
  const { x, y, w, h } = L.yard, foot = y + h, g = [x + 98, foot - 34], rnd = dice(63), wallTop = y + 50, top = [[x, wallTop - 6], [x + 20, wallTop - 10], [x + 26, wallTop + 2], [x + 48, wallTop], [x + 52, wallTop - 14], ...[0, 1, 2].flatMap((i) => [[x + 80 + i * 20, wallTop - 30], [x + 92 + i * 20, wallTop - 30], [x + 92 + i * 20, wallTop - 21], [x + 100 + i * 20, wallTop - 21]]), [x + 144, wallTop - 14], [x + 150, wallTop + 2], [x + 180, wallTop - 4], [x + 196, wallTop + 8], [x + w, wallTop + 2]];
  const crate = (a, b, s, turn = 0) => place(group(flat(box(-15, -13, 30, 13), "#8b7355"), flat([[-15, -13], [-11, -18], [19, -18], [15, -13]], "#b9a07c"), flat([[15, -13], [19, -18], [19, -5], [15, 0]], "#5b4937"), many([box(-15, -9.4, 30, 1), box(-15, -5, 30, 1)], "#6a5540"), f([[-4, -9], [4, -9], [2.6, -5], [-2.6, -5]], "#4a3b2c")), a, b, { scale: s, turn });
  return group(flat(box(x, y, w, h), "#253a53"), f([[x, y + 34], [x + 50, y + 22], [x + 120, y + 36], [x + w, y + 20], [x + w, y + h], [x, y + h]], "#304a66"),
    S.wallOf([...top, [x + w, foot - 34], [x, foot - 34]], { stone: { base: "#2f3d51", hi: "#71849b", mid: "#5f7289", lo: "#506278" }, course: () => 10, ratio: 1.8, seed: 65, clear: [[g[0] - 20, g[1] - 56, 40, 56]] }),
    flat([[x, foot - 34], [x + w, foot - 34], [x + w, foot], [x, foot]], "#5a6d84"), many(times(26, () => { const a = rnd(x + 4, x + w - 12), b = rnd(foot - 30, foot - 3), s = 0.5 + (b - foot + 34) / 50; return [[a, b], [a + 13 * s, b - 1], [a + 14 * s, b + 4 * s], [a + 1, b + 4.4 * s]]; }), "#6d8098"),
    // The gateway, and the mother at its corner. Through it the way goes down into the woods.
    flat(P.facet(arch(g[0] - 21, g[1], 42, 60), "#000").structures[0].points, "#16253a"), f([[g[0] - 21, g[1] - 14], [g[0] - 6, g[1] - 20], [g[0] + 8, g[1] - 15], [g[0] + 21, g[1] - 19], [g[0] + 21, g[1]], [g[0] - 21, g[1]]], "#0f1b2b"), many(times(7, (i) => [[g[0] - 18 + i * 6, g[1] - 34 - (i % 3) * 4], [g[0] - 14.4 + i * 6, g[1] - 14], [g[0] - 21.6 + i * 6 + 1, g[1] - 14]]), "#0f1b2b"), f([[g[0] - 4, g[1] - 15], [g[0] - 1, g[1] - 15], [g[0] - 5, g[1] - 9], [g[0] + 6, g[1]], [g[0] - 12, g[1]], [g[0] - 9, g[1] - 9]], "#6f86a0"), many([[-14, -8], [-10.6, -8], [-2, -11], [0.8, -11], [5, -7], [8.4, -7]].map(([p, q]) => P.diamond(g[0] + p, g[1] + q, 0.9)), "#f3c65a"), voussoirs(g[0] - 21, g[1], 42, 60, 7, "#9fb0c3", "#8496ab", 9),
    cold([[g[0] + 16, g[1] + 4], [g[0] + 34, g[1] + 3], [g[0] + 50, g[1] + 7], [g[0] + 30, g[1] + 8]]), C.person("mother", { state: "gate", x: g[0] + 21, y: g[1] + 6, scale: SIZE * 0.66, flip: true, light: "moon", from: [-1, -0.7] }),
    // "a heap of square boxes", empty, with rope handles, in one corner of the yard (17 June, Ch. 4).
    cold([[x + 150, foot - 9], [x + w, foot - 9], [x + w, foot], [x + 166, foot]]), [[166, -16, 0.86], [194, -17, 0.86], [180, -30, 0.86], [160, -4, 1], [190, -4, 1], [174, -17, 1, -7]].map(([a, b, s, t]) => crate(x + a, foot + b, s, t)),
    // What is left of the shaving glass, "on the stones of the courtyard far below" (Ch. 2).
    many([[x + 116, foot - 9, 2.6], [x + 122, foot - 12, 1.8], [x + 126, foot - 7, 2.2], [x + 110, foot - 5, 1.7], [x + 131, foot - 10, 1.5]].map(([a, b, s]) => [[a, b - s], [a + s * 1.3, b], [a - s * 0.6, b + s * 0.7]]), "#eef6fc"),
    // Out of the door the lamp lights the first stones, and Jonathan with his bag.
    glow([[x - 12, foot - 6], [x + 14, foot - 18], [x + 62, foot - 14], [x + 74, foot], [x - 12, foot]], "#ffbe6b"),
    C.person("jonathan", { state: "guest", x: x + 42, y: foot - 5, scale: SIZE, flip: true, light: "lamp", from: [-1, -0.4], hold: [null, "bag"] }));
}
// The Count on his own threshold. The wall between hall and yard is cut through at the great door:
// "a great door, old and studded with large iron nails, and set in a projecting doorway of massive stone" (Ch. 2).
function doorway() {
  const { x, y, w, h } = L.hall, foot = y + h, a = x + w - 2, b = L.yard.x + 2, top = foot - 118;
  return group(flat(box(a - 4, top, b - a + 10, foot - top), "#5a4632"), glow(box(a - 4, top, b - a + 10, foot - top), "#ffbe6b"), glow([[a - 4, foot], [a - 4, foot - 90], [b + 6, foot - 84], [b + 6, foot]], "#ffdc9a"),
    many([box(a - 9, top - 13, b - a + 19, 13), box(a - 6, top - 25, b - a + 13, 11.4)], "#9fb0c3"), many([box(b + 2, top - 1, 9, 21), box(b + 2, top + 21, 9, 24), box(b + 2, top + 46, 9, 20), box(b + 2, top + 67, 9, 25), box(b + 2, top + 93, 9, 25)], "#8193a8"), many([box(b + 2, top + 21, 9, 24), box(b + 2, top + 67, 9, 25)], "#a9b9ca"), flat(box(a - 8, foot - 4, b - a + 22, 4), "#b9a686"),
    C.person("count", { state: "castle", pose: "greet", x: x + w - 22, y: foot - 3, scale: SIZE * 1.02, light: "lamp", from: [1, -0.3], hold: ["lamp", null], hands: [[25, -72], [15, -60]] }));
}
// Jonathan at the look-out: "tall and deep, stone-mullioned" (Ch. 3). He leans out and looks down.
function lookout() {
  const { x, y, w, h } = L.lookout, sill = y + h, half = w / 2, lights = [0, 1].map((i) => P.facet(arch(x + 4 + i * (half - 1), sill, half - 7, h - 8), "#000").structures[0].points);
  return group(flat([[x - 9, y - 10], [x + w + 9, y - 10], [x + w + 9, sill + 8], [x - 9, sill + 8]], "#eaf0f6"), flat([[x - 3, y - 4], [x + w + 3, y - 4], [x + w + 3, sill], [x - 3, sill]], "#8a9bb0"), lights.map((p) => flat(p, "#0b121c")), glow([[x + half + 4, sill], [x + half + 4, sill - 60], [x + w - 6, sill - 84], [x + w - 5, sill]], "#ffbe6b"),
    // The head of "the stone stair" by which he comes up (Ch. 3).
    many(times(5, (i) => box(x + 5, sill - 6 - i * 7, 8 + i * 5.4, 7)), "#6d4a2c"), many(times(5, (i) => box(x + 5, sill - 6 - i * 7, 8 + i * 5.4, 1.6)), "#e0a65c"), many([box(x + 5, y + 48, half - 9, 3.4), box(x + 4 + half, y + 48, half - 9, 3.4)], "#a9b8c9"),
    flat([[x - 12, sill - 3], [x + w + 12, sill - 3], [x + w + 12, sill + 7], [x - 12, sill + 7]], "#eef3f8"),
    // He is out as far as his belt. The rest of him is behind the sill.
    kept(C.person("jonathan", { state: "guest", x: x + 46, y: sill + 56, scale: 1.14, light: "moon", from: [-1, -0.6], chest: [23, -76], hip: [-2, -48], hands: [[40, -50], [15, -49]], elbows: [1, 1], head: 46, feet: [[2, -3.6], [-3, -3.6]] }), box(x + 30, y, 120, h + 3)),
    flat([[x - 12, sill + 3], [x + w + 12, sill + 3], [x + w + 12, sill + 8], [x - 12, sill + 8]], "#dbe5ee"), flat([[x - 12, sill + 8], [x + w + 12, sill + 8], [x + w + 8, sill + 14], [x - 8, sill + 14]], "#71839a"));
}
// The Count's window, one storey lower and to the right, and the ledge between the two (Ch. 3, 4).
function countWindow() {
  const { x, y, w, h } = L.countWindow, sill = y + h, p = P.facet(arch(x, sill, w, h), "#000").structures[0].points;
  return group(flat([[x - 8, y - 8], [x + w + 8, y - 8], [x + w + 8, sill + 5], [x - 8, sill + 5]], "#dfe7ef"), voussoirs(x, sill, w, h, 8, "#eef3f8", "#c9d5e1", 9), flat(p, "#080d15"), f([[x + w - 9, sill], [x + w - 9, y + 26], [x + w - 1, y + 20], [x + w, sill]], "#31435a"), flat([[x - 13, sill - 1], [x + w + 13, sill - 1], [x + w + 13, sill + 6], [x - 13, sill + 6]], "#f1f5f9"), flat([[x - 11, sill + 6], [x + w + 11, sill + 6], [x + w + 9, sill + 9], [x - 9, sill + 9]], "#64748a"));
}
const ledge = () => { const y = L.ledge, a = L.tower.x - 2, b = L.wall.turn, m = 1020; return group(flat([[a, y - 4], [L.tower.x + L.tower.w, y - 4], [L.tower.x + L.tower.w, y + 2], [a, y + 2]], "#d5dfe9"), flat(box(L.tower.x + L.tower.w, y - 4, m - L.tower.x - L.tower.w, 6), "#6f8198"), flat([[m, y - 4], [b, y - 4], [b, y + 2], [m + 1, y + 2]], "#e6edf4"), flat([[a, y + 2], [b, y + 2], [b, y + 6], [a, y + 6]], "#2f3d51")); };

// The doors that stand open to a guest: bedroom, eight-sided room, dining-room and library in a row
// (Ch. 2). They are cut through the walls, so that one can walk along them with the eye.
function doors() {
  const foot = L.bedroom.y + L.bedroom.h, gap = (a, b, tall) => group(flat(box(a - 3, foot - tall, b - a + 6, tall), "#a56a35"), flat(box(a - 3, foot - tall, b - a + 6, 7), "#6d4526"), flat(box(a - 3, foot - 9, b - a + 6, 9), "#5a3820"), flat(box(a - 7, foot - tall - 8, b - a + 14, 8), "#a9b8c9"), flat(box(a - 7, foot - tall - 1.6, b - a + 14, 1.6), "#5d6c81"));
  const end = (n) => L[n].x + L[n].w, up = L.ladies.y + L.ladies.h, a = end("ladies") - 1, b = L.hall.x + 1;
  // From the library a small door leads to the stair. In May it is locked, like all the others.
  const s = end("library"), low = L.library.y + L.library.h, locked = group(flat(box(s - 1, low - 68, L.stair.x - s + 2, 6), "#8d9cb0"), flat(box(s + 1, low - 62, L.stair.x - s - 2, 62), "#4a3626"), flat(box(s + 1, low - 62, 3, 62), "#6b5038"), many([48, 14].map((v) => box(s + 1, low - v, L.stair.x - s - 2, 3)), "#a9b8c9"));
  return group(locked, gap(end("bedroom"), L.octagon.x, 66), gap(end("octagon"), L.dining.x, 66), gap(end("dining"), L.library.x, 66),
    // The door of the ladies' wing: "the hinges had fallen somewhat, and the heavy door rested on the floor" (Ch. 3).
    flat(box(a - 2, up - 72, b - a + 5, 72), "#141d2a"), flat(box(a - 6, up - 80, b - a + 13, 8), "#8d9cb0"), flat(box(a - 4, up - 3, b - a + 9, 4), "#8d9cb0"), flat([[a + 1, up - 66], [a + 9, up - 70], [a + 15, up - 4], [a + 6, up - 2]], "#6b5340"), many([[[a + 2, up - 54], [a + 11, up - 57], [a + 11.4, up - 53], [a + 2.4, up - 50]], [[a + 5, up - 20], [a + 13.6, up - 22], [a + 14, up - 18], [a + 5.4, up - 16]]], "#a9b8c9"),
    // The steps that go up to it from the hall.
    many(times(4, (i) => box(b + 1, up + 1 + i * 7, 18 + i * 13, 7)), "#46546800".slice(0, 7)), many(times(4, (i) => box(b + 1, up + 1 + i * 7, 18 + i * 13, 1.8)), "#93a4b9"));
}

// Out of the corner of the Count's room "a stone passage" leads to the head of the stair (Ch. 4).
const passage = () => {
  const foot = L.count.y + L.count.h, a = 913, b = 957, top = foot - 66;
  return group(flat(box(a, top, b - a, foot - top), "#0a1019"), flat([[a + 5, top + 7], [b, top + 7], [b, foot - 8], [a + 5, foot - 8]], "#1a2636"), many([box(a + 9, top + 13, 13, 8), box(a + 25, top + 30, 14, 8), box(a + 11, top + 41, 12, 8)], "#25354a"), flat([[a + 5, foot - 8], [b, foot - 8], [b, foot], [a, foot]], "#2c3d53"),
    flat(box(a - 3, top - 8, b - a + 7, 8), "#5f728a"), flat(box(a - 3, top - 8, b - a + 7, 1.8), "#8496ab"), flat(box(a - 3, foot - 1, b - a + 7, 4.4), "#8093a9"),
    // Its door is heavy, and not locked: it stands open into the room.
    flat([[b, top + 1], [b + 15, top - 5], [b + 15, foot + 1], [b, foot - 2]], "#5b4632"), flat([[b, top + 1], [b + 2.4, top], [b + 2.4, foot - 1.6], [b, foot - 2]], "#8a6c4c"), many([14, 46].map((v) => [[b, top + v], [b + 15, top + v - 4], [b + 15, top + v], [b, top + v + 3.4]]), "#8d9cb0"), many([P.diamond(b + 12, foot - 30, 1.5)], "#c4d0dc"));
};

module.exports = { passage, doors, SIZE, bedroom, octagon, dining, library, countRoom, ladiesWing, hall, yard, doorway, lookout, countWindow, ledge, flame, quad, blocks, slab };
