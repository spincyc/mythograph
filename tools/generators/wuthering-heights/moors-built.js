// What people have built on "Four Miles of Moor", and the trees of the park: Wuthering Heights on its hill
// top, Thrushcross Grange in the valley, the kirk, the village, the guide-post and the wall of the park.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const { cut } = require("./lettering");
const { group, times, dice, box } = K;
const { f, l, mix } = L;
// The two tours that end at the three stones, as moors-tours.js names them.
const NIGHT = "Four times across the moor", YARD = "The corner by the low wall";
const CRIMSON = { deep: "#5c1520", mid: "#b3212f", light: "#e8485a" };

// ---- Wuthering Heights ----
// A long, low farmhouse with narrow windows set deep and large jutting stones at the corners. A few stunted firs slant at
// its end, and a range of gaunt thorns all stretch their limbs one way (Ch. 1, ¶11). Black against the sky.
const BLACK = { wall: "#17141a", side: "#0f0d12", roof: "#0b0a0e", edge: "#3d4b59", line: "#2a2730", stone: "#24202a" };
const leaning = (x, y, s, seed) => { const rnd = dice(seed), top = [x + 17 * s, y - 34 * s], tier = (t, w, h) => { const [a, b] = [x + (top[0] - x) * t, y + (top[1] - y) * t]; return [[a - w * 0.5 * s, b + 1.5 * s], [a + 1 * s, b - h * s], [a + w * 1.25 * s, b - h * 0.2 * s + rnd(-1, 1)], [a + w * 0.7 * s, b + 1 * s]]; }; return group(f(P.limb([[x, y + 2], [x + 5 * s, y - 14 * s], top], [3 * s, 2 * s, 0.6]), BLACK.roof), [[0.32, 9, 9], [0.52, 8, 9], [0.7, 6.5, 8], [0.86, 4.4, 8]].map((q) => f(tier(...q), BLACK.roof))); };
const thorn = (x, y, s, seed) => { const rnd = dice(seed), arm = (p, w) => f(P.limb(K.smooth(p.map(([a, b]) => [x + a * s, y + b * s]), 5), times(K.smooth(p, 5).length, (i, n) => w * s * (1 - (0.8 * i) / n))), BLACK.roof); return group(arm([[0, 2], [0, -8], [4, -16], [13, -22], [26 + rnd(-3, 3), -25]], 3.4), arm([[2, -12], [10, -16], [22 + rnd(-2, 2), -17]], 2.2), arm([[6, -19], [14, -27], [25 + rnd(-3, 3), -30]], 2), arm([[12, -22], [19, -21], [27, -20]], 1.5), arm([[16, -27], [21, -32], [28, -34]], 1.2)); };
function heights(x, y) { // x, y is the ground at the middle of the front
  const c = BLACK, w = (a, b, h = 9, lit) => group(f(box(x + a, y + b, 5.4, h), lit ? CRIMSON.mid : "#07060a"), lit && f(box(x + a + 1, y + b + 2, 3, h - 3), "#ff8a5c"), l([[x + a - 1, y + b - 0.8], [x + a + 6.4, y + b - 0.8]], 1.3, c.edge)), row = (a, b, n, h, lit = []) => times(n, (i) => w(a + i * 7.6, b, h, lit.includes(i)));
  const quoin = (a, top, n, d) => times(n, (i) => f(box(x + a - (i % 2 ? 3 : 1.4) * (d < 0 ? 1 : 0), y + top + i * 7, (i % 2 ? 4.4 : 2.8), 6), i % 2 ? c.stone : c.wall));
  const stack = (a, b, s = 1) => group(f(box(x + a, y + b, 12 * s, 24 * s), c.roof), f(box(x + a - 1.6, y + b - 1, 12 * s + 3.2, 3.4), c.side), l([[x + a + 12 * s - 0.6, y + b + 2], [x + a + 12 * s - 0.6, y + b + 22 * s]], 1.4, c.edge), times(2, (i) => f(box(x + a + 1.4 + i * 5.4 * s, y + b - 5.4, 3.6, 5), c.roof)));
  return group([[-117, 4, 1.02, 3], [-104, 2, 0.8, 4], [-128, 6, 0.72, 5]].map(([a, b, s, k]) => leaning(x + a, y + b, s, k)), [[104, 3, 0.95, 6], [124, 8, 0.86, 7], [143, 14, 0.8, 8], [160, 21, 0.7, 9]].map(([a, b, s, k]) => thorn(x + a, y + b, s, k)),
    // the barn at the end, with its round window
    f([[x + 48, y + 3], [x + 48, y - 27], [x + 54, y - 40], [x + 92, y - 40], [x + 98, y - 27], [x + 98, y + 4]], c.side), f([[x + 45, y - 26], [x + 53, y - 43], [x + 93, y - 43], [x + 101, y - 26]], c.roof), l([[x + 53, y - 42.6], [x + 93, y - 42.6], [x + 100.6, y - 26.6]], 1.7, c.edge), f(P.circle(x + 60, y - 15, 3.4, 9), "#05040a"), f([[x + 74, y + 3], [x + 74, y - 13], [x + 80, y - 17], [x + 86, y - 13], [x + 86, y + 3]], "#060509"),
    stack(-66, -84), stack(26, -84), stack(-20, -78, 0.86),
    // the long roof, then the front with its two gables
    f([[x - 88, y - 44], [x - 76, y - 67], [x + 45, y - 67], [x + 56, y - 44]], c.roof), l([[x - 76, y - 66.6], [x + 45, y - 66.6], [x + 55, y - 45]], 1.9, c.edge),
    f(box(x - 84, y - 46, 136, 50), c.wall), f([[x - 90, y - 40], [x - 65, y - 72], [x - 40, y - 40], [x - 42, y - 36], [x - 65, y - 66], [x - 88, y - 36]], c.roof), f([[x - 84, y - 40], [x - 65, y - 65], [x - 46, y - 40], [x - 46, y + 4], [x - 84, y + 4]], c.stone), l([[x - 65, y - 71], [x - 41, y - 41]], 1.8, c.edge),
    f([[x + 8, y - 40], [x + 28, y - 67], [x + 48, y - 40], [x + 46, y - 36], [x + 28, y - 61], [x + 10, y - 36]], c.roof), f([[x + 13, y - 40], [x + 28, y - 60], [x + 43, y - 40], [x + 43, y + 4], [x + 13, y + 4]], c.stone), l([[x + 28, y - 66], [x + 47, y - 41]], 1.8, c.edge),
    quoin(-84, -42, 6, -1), quoin(49, -42, 6, 1), f(box(x + 50.6, y - 44, 1.8, 48), c.edge),
    row(-76, -34, 3, 9), row(-36, -36, 5, 9), row(18, -34, 3, 9), w(-67.6, -53, 7), w(25.6, -51, 7),
    // "a fine red fire illumined the chimney" (Ch. 32, ¶18): one window has it
    row(-76, -15, 3, 12, []), row(-36, -15, 2, 12, [0, 1]), row(20, -15, 3, 12),
    f(box(x - 14, y - 19, 18, 23), c.side), f([[x - 11, y + 4], [x - 11, y - 10], [x - 5, y - 15], [x + 1, y - 10], [x + 1, y + 4]], "#050409"), l([[x - 15, y - 20], [x + 5, y - 20]], 2, c.edge),
    // the garden wall and the gate
    f([[x - 132, y + 10], [x - 80, y + 6], [x - 6, y + 5.4], [x - 6, y + 11], [x - 80, y + 13], [x - 134, y + 17]], c.side), f([[x + 9, y + 5.4], [x + 62, y + 6], [x + 112, y + 13], [x + 114, y + 19], [x + 62, y + 13], [x + 9, y + 11]], c.side), l([[x - 130, y + 10], [x - 80, y + 6], [x - 6, y + 5.4]], 1.6, "#4a4754", [0.5, 0.8]), l([[x + 9, y + 5.4], [x + 62, y + 6], [x + 112, y + 13]], 1.6, "#4a4754", [0.8, 0.5]));
}
const smoke = (pts, w, tint) => f(P.limb(K.smooth(pts, 7), times(K.smooth(pts, 7).length, (i, n) => w * (0.35 + 0.9 * Math.sin((Math.PI * (i + 0.4)) / (n + 0.6))))), tint);

// ---- Thrushcross Grange ----
// A large house with many projecting parts, buried in trees (material from Ch. 6, ¶7; Ch. 12, ¶41). One window is crimson.
const PALE = { wall: "#8397a5", light: "#a2b4bf", side: "#647987", deep: "#4a5c69", roof: "#34434f", ridge: "#5c7080", trim: "#c6d3d9", glass: "#22303c", pane: "#6f8593" };
function sash(x, y, w, h, lit) {
  const c = PALE, g = lit ? CRIMSON.mid : c.glass;
  return group(f(box(x - 1.8, y - 2.4, w + 3.6, h + 4.6), c.trim), f(box(x, y, w, h), g), lit && [f([[x, y], [x + w * 0.24, y], [x + w * 0.14, y + h], [x, y + h]], CRIMSON.deep), f([[x + w, y], [x + w * 0.76, y], [x + w * 0.86, y + h], [x + w, y + h]], CRIMSON.deep), f(P.ellipse(x + w / 2, y + h * 0.42, w * 0.22, h * 0.24, 9), CRIMSON.light), f(P.ellipse(x + w / 2, y + h * 0.32, w * 0.1, h * 0.08, 7), "#ffe9e4")], !lit && f([[x, y], [x + w * 0.7, y], [x, y + h * 0.6]], c.pane), f(P.joined([box(x, y + h / 2 - 0.6, w, 1.2), box(x + w / 2 - 0.6, y, 1.2, h)]), lit ? "#f2c6c4" : c.trim), f(box(x - 3, y + h + 1.6, w + 6, 2.6), c.light));
}
function wing(x, y, w, h, { roof = 22, inset = 12, floors = [], front = "wall", over = 5 } = {}) { // x is the left edge, y the ground
  const c = PALE;
  return group(f([[x - over, y - h], [x + inset, y - h - roof], [x + w - inset, y - h - roof], [x + w + over, y - h]], c.roof), f([[x + w - inset, y - h - roof], [x + w + over, y - h], [x + w * 0.72, y - h]], "#26323c"), l([[x + inset, y - h - roof], [x + w - inset, y - h - roof]], 2, c.ridge), K.shape(box(x, y - h, w, h), "masonry", c[front]), f([[x + w * 0.86, y - h], [x + w, y - h], [x + w, y], [x + w * 0.8, y]], c.side), f(box(x - over, y - h - 2.4, w + 2 * over, 4.6), c.trim), l([[x - over, y - h + 3.4], [x + w + over, y - h + 3.4]], 1.6, c.deep), floors);
}
const chimney = (x, y, h = 20) => group(f(box(x, y - h, 12, h), PALE.side), f(box(x, y - h, 5, h), PALE.wall), f(box(x - 1.6, y - h - 2, 15.2, 3.4), PALE.trim), times(2, (i) => f(box(x + 1.6 + i * 5, y - h - 7, 3.4, 5), PALE.deep)));
// Two children stand among the flowers with their hands on the ledge and look in (Ch. 6, ¶7). x is between them, y at their feet.
function watchers(x, y) {
  const dark = "#12151c", coat = "#262d38", frock = "#43303f", limb = (pts, w, t) => f(P.limb(pts, pts.map((_, i) => w * (1 - i * 0.16))), t);
  return group(limb([[x - 9.4, y - 13], [x - 12.6, y - 11.4], [x - 12.4, y - 16.2]], 2.6, coat), limb([[x - 3.6, y - 13], [x - 0.8, y - 11.2], [x - 1.2, y - 16]], 2.6, coat), limb([[x + 9, y - 10.4], [x + 12, y - 9.6], [x + 11.6, y - 15.4]], 2.2, frock),
    f([[x - 9.4, y + 1], [x - 9.2, y - 7], [x - 10.4, y - 13], [x - 8, y - 15.6], [x - 5, y - 15.6], [x - 2.6, y - 13], [x - 3.8, y - 7], [x - 3.4, y + 1], [x - 6, y + 1], [x - 6.4, y - 4], [x - 6.8, y + 1]], coat), f([[x + 0.4, y - 0.6], [x + 3.6, y - 7.4], [x + 2.8, y - 11.6], [x + 5, y - 13.4], [x + 8, y - 13.2], [x + 9.8, y - 11], [x + 8.6, y - 7.4], [x + 11.4, y - 0.6]], frock),
    // tangled hair, and a long mane with the glow of the room on its edge
    f([[x - 9.8, y - 15.4], [x - 11, y - 18.4], [x - 10, y - 19.4], [x - 10.4, y - 21.6], [x - 8.4, y - 22], [x - 7.6, y - 23.8], [x - 5.6, y - 22.8], [x - 3.6, y - 23], [x - 3.2, y - 21], [x - 1.8, y - 19.6], [x - 2.8, y - 17.8], [x - 2.8, y - 15.2], [x - 5, y - 14.4], [x - 7.8, y - 14.2]], dark), f([[x + 3, y - 8.6], [x + 1.8, y - 11.4], [x + 3, y - 14], [x + 2.6, y - 17], [x + 4.2, y - 19.4], [x + 6.8, y - 19.8], [x + 9, y - 18], [x + 9.4, y - 14.6], [x + 10.4, y - 11.6], [x + 9, y - 8.4], [x + 7.6, y - 9.6], [x + 6, y - 6.8], [x + 4.6, y - 9.4]], dark),
    P.strokes([[[x - 9.4, y - 21], [x - 7.4, y - 22.6]], [[x - 5.4, y - 22], [x - 3.4, y - 21]], [[x + 4, y - 18.4], [x + 6.6, y - 19]], [[x + 8.6, y - 17], [x + 9, y - 13.6]]], 1, "#a3323d"));
}
function grange(x, y, { looking = true } = {}) { // x, y is the ground at the middle of the front
  const c = PALE, row = (a, b, n, w, h, gap, lit = []) => times(n, (i) => sash(x + a + i * gap, y + b, w, h, lit.includes(i)));
  return group(chimney(x - 104, y - 66), chimney(x + 86, y - 68), wing(x - 128, y - 6, 74, 54, { roof: 20, floors: [row(-118, -51, 3, 11, 14, 21), row(-118, -28, 3, 11, 16, 21)] }), wing(x + 58, y - 6, 76, 56, { roof: 20, floors: [row(80, -53, 2, 11, 14, 21), row(80, -29, 2, 11, 16, 21)] }),
    chimney(x - 40, y - 88, 22), chimney(x + 28, y - 88, 22), wing(x - 60, y, 122, 74, { roof: 24, inset: 22, floors: [row(-52, -66, 5, 12, 18, 23.4)] }),
    // the middle steps forward, with a pediment over it
    f([[x - 26, y - 74], [x + 2, y - 93], [x + 30, y - 74]], c.trim), f([[x - 18, y - 76], [x + 2, y - 89], [x + 22, y - 76]], c.side), f(P.circle(x + 2, y - 80, 3.4, 9), c.trim),
    // the drawing-room with its bow, and the flower-plot under it
    f([[x - 62, y + 5], [x - 62, y - 38], [x - 54, y - 42], [x - 22, y - 42], [x - 14, y - 38], [x - 14, y + 5]], c.light), f([[x - 66, y - 38], [x - 54, y - 45], [x - 22, y - 45], [x - 10, y - 38], [x - 14, y - 36], [x - 62, y - 36]], c.trim), sash(x - 50, y - 31, 24, 26, true),
    // the porch
    f(box(x - 8, y - 36, 32, 5), c.trim), f(box(x - 3, y - 31, 22, 33), c.deep), f(box(x + 1, y - 26, 14, 28), "#1c2731"), [-7, 19].map((a) => f(box(x + a, y - 31, 4, 33), c.trim)), f([[x - 12, y + 6], [x - 9, y + 1], [x + 25, y + 1], [x + 28, y + 6]], c.light), row(33, -31, 1, 12, 22, 0),
    f([[x - 72, y + 14], [x - 58, y + 6], [x - 18, y + 6], [x - 8, y + 14]], "#6b2a35"), f([[x - 60, y + 13], [x - 50, y + 7], [x - 26, y + 7], [x - 20, y + 13]], "#a43a45"), P.strokes(times(12, (i) => [[x - 70 + i * 5, y + 13], [x - 69 + i * 5, y + 5 - (i % 3) * 1.6]]), 1.8, "#26343a"), looking && watchers(x - 37.6, y + 9));
}

// ---- the kirk, the village and the guide-post ----
// A small grey church in a hollow. By September 1802 many a window is a black gap, and slates jut off here and there beyond
// the right line of the roof (Ch. 34, ¶83). Two fir-trees and a few scattered stones stand by it, and three at the corner next
// the moor, where the wall is so low that heath and bilberry have climbed over it (Ch. 16, ¶21).
const STONE = { wall: "#75828b", light: "#93a0a8", side: "#525d67", roof: "#333c46", ridge: "#5b6771", gap: "#0c0d12" };
const fir = (x, y, h, seed) => { const rnd = dice(seed), n = 6, half = (s) => times(n, (i) => { const t = (i + 1) / n, w = h * 0.23 * t ** 0.9 * rnd(0.9, 1.15), yy = y - h * (1 - t * 0.9); return [[x + s * w, yy + h * 0.03], [x + s * w * 0.45, yy - h * 0.005]]; }).flat(); const r = half(1), q = half(-1); return group(f(box(x - h * 0.025, y - h * 0.12, h * 0.05, h * 0.13), "#0e1114"), f([[x, y - h], ...r, [x, y - h * 0.08], ...[...q].reverse()], "#131d1e"), P.strokes(times(5, (i) => { const t = (i + 1.2) / n; return [[x - h * 0.02, y - h * (1 - t * 0.9)], [x - h * 0.17 * t, y - h * (0.96 - t * 0.9)]]; }), h * 0.03, "#36494b")); };
function kirk(x, y) { // x, y is the ground at the middle of the long wall
  const c = STONE, lancet = (a, w = 6, h = 17) => group(f([[x + a - 1.6, y - 6], [x + a - 1.6, y - 6 - h * 0.7], [x + a + w / 2, y - 8 - h], [x + a + w + 1.6, y - 6 - h * 0.7], [x + a + w + 1.6, y - 6]], c.light), f([[x + a, y - 7], [x + a, y - 6 - h * 0.68], [x + a + w / 2, y - 5 - h], [x + a + w, y - 6 - h * 0.68], [x + a + w, y - 7]], c.gap));
  return group(fir(x - 56, y + 1, 62, 4), fir(x + 58, y + 3, 54, 9),
    // the bell-cote on the gable
    f([[x - 47, y - 50], [x - 47, y - 68], [x - 41, y - 76], [x - 35, y - 68], [x - 35, y - 50]], c.wall), f([[x - 41, y - 76], [x - 35, y - 68], [x - 35, y - 50], [x - 38, y - 50]], c.side), f([[x - 44.4, y - 56], [x - 44.4, y - 64], [x - 41, y - 68], [x - 37.6, y - 64], [x - 37.6, y - 56]], c.gap), f([[x - 43, y - 58], [x - 41, y - 64], [x - 39, y - 58]], "#8a8f92"),
    f([[x - 48, y - 27], [x - 41, y - 52], [x + 40, y - 52], [x + 48, y - 27]], c.roof), l([[x - 41, y - 51.6], [x + 40, y - 51.6]], 2, c.ridge), P.strokes([[[x - 38, y - 44], [x + 30, y - 44]], [[x - 44, y - 36], [x + 42, y - 36]]], 1.2, "#46525d"),
    // the roof is whole, with the joints of its slates
    P.strokes(times(17, (i) => { const r = i % 3, u = x - 38 + ((i * 37) % 74), v = y - 50 + r * 8; return [[u, v], [u + (u - x) * 0.03, v + 6]]; }), 1, "#46525d"),
    f(box(x - 44, y - 27, 88, 29), c.wall), f(box(x + 32, y - 27, 12, 29), c.side), P.strokes(times(18, (i) => [[x - 42 + ((i * 29) % 74), y - 23 + (i % 5) * 5], [x - 35 + ((i * 29) % 74), y - 23 + (i % 5) * 5]]), 1.2, "#5f6b75"), lancet(-34), lancet(8), lancet(24),
    // slates that jut off beyond the right line of the roof, for the storms of autumn to take
    [[-46, 3, -1.8], [-26, 2.6, 1.2], [14, 3.4, -1.6], [20.6, 2, 0.8], [39, 2.8, 1.8]].map(([a, d, e], i) => group(f([[x + a + 0.6, y - 27], [x + a + 6.6, y - 27], [x + a + 6.6 + e, y - 25.8 + d], [x + a + e, y - 25.4 + d]], "#262d36"), f([[x + a, y - 30], [x + a + 5.8, y - 30], [x + a + 5.8 + e, y - 27 + d], [x + a + e, y - 26.6 + d]], i % 2 ? "#46525d" : "#3d4852"))),
    f([[x + 38, y - 49.6], [x + 43.6, y - 48], [x + 43, y - 45.2], [x + 38, y - 46]], "#46525d"), f([[x + 41, y - 41.6], [x + 48.4, y - 39.2], [x + 47.6, y - 36.4], [x + 42, y - 37.6]], "#3d4852"),
    // the porch
    f([[x - 18, y - 14], [x - 9, y - 27], [x, y - 14]], c.roof), f([[x - 16, y + 3], [x - 16, y - 14], [x - 9, y - 23], [x - 2, y - 14], [x - 2, y + 3]], c.light), f([[x - 13, y + 3], [x - 13, y - 9], [x - 9, y - 15], [x - 5, y - 9], [x - 5, y + 3]], c.gap));
}
const headstone = (x, y, h, { tint = "#8c989f", light = "#c1ccd2", lean = 0, w = 0.62 } = {}) => { const a = h * w, top = (k) => x + k * a + lean * h * 0.1, sh = lean * h * 0.08; return group(f([[x - a * 0.7, y + 1.5], [x + a * 1.1, y + 2.4], [x + a * 0.4, y - 1]], "#1f2826"), f([[x - a / 2, y + 1], [x - a / 2 + sh, y - h * 0.8], [top(-0.25), y - h * 0.97], [top(0), y - h * 1.03], [top(0.25), y - h * 0.97], [x + a / 2 + sh, y - h * 0.8], [x + a / 2, y + 1]], tint), f([[x - a / 2, y + 1], [x - a / 2 + sh, y - h * 0.8], [top(-0.25), y - h * 0.97], [top(-0.1), y - h], [x - a * 0.24, y + 1]], light)); };
// Catherine in the middle (1784), grey and half buried in heath; Edgar (1801) with moss at the foot of his stone;
// Heathcliff's (1802) stone still bare. All three lie under green sods (Ch. 34, ¶70, 84).
function graves(x, y) {
  const rnd = dice(6), tuft = (a, b, n, t, h = 9) => P.strokes(times(n, () => { const u = x + a + rnd(0, b - a); return [[u, y + rnd(2, 5)], [u + rnd(-1, 3), y - rnd(h * 0.4, h)]]; }), 2, t), mound = (d, t, u) => group(f([[x + d - 14, y + 6], [x + d - 11, y], [x + d - 3, y - 3], [x + d + 6, y - 3], [x + d + 13, y + 1], [x + d + 15, y + 6], [x + d, y + 9]], t, true), f([[x + d - 10, y + 2], [x + d - 3, y - 2], [x + d + 6, y - 2], [x + d + 11, y + 2], [x + d, y + 3]], u, true));
  return {
    edgar: group(headstone(x - 29, y, 25, { tint: "#8b9793", light: "#b4c0ba" }), mound(-29, "#4d6f52", "#668a63"), f([[x - 38, y + 3], [x - 37, y - 6], [x - 31, y - 3], [x - 26, y - 7], [x - 20, y - 2], [x - 19, y + 3]], "#5d7a4c", true)),
    catherine: group(headstone(x, y, 24, { tint: "#737c83", light: "#8f999f", lean: -0.4 }), mound(0, "#4d6f52", "#5c7d5c"), f([[x - 18, y + 6], [x - 14, y - 7], [x - 7, y - 5], [x - 2, y - 11], [x + 4, y - 7], [x + 10, y - 10], [x + 13, y + 4]], "#5d4458", true), tuft(-16, 12, 18, "#b080a6", 13)),
    heathcliff: group(headstone(x + 29, y, 26, { tint: "#c3ced4", light: "#f4f8f9" }), mound(29, "#4d6f52", "#668a63")),
  };
}
// The house that goes with the kirk has two rooms, and will soon have one (Ch. 3, ¶22).
const manse = (x, y) => group(f([[x - 17, y - 11], [x - 11, y - 22], [x + 4, y - 22], [x + 1, y - 11]], STONE.roof), f([[x + 1, y - 11], [x + 5, y - 19], [x + 10, y - 12], [x + 13, y - 15], [x + 17, y - 9], [x + 17, y - 6]], STONE.gap), f([[x - 14, y - 11], [x + 3, y - 11], [x + 8, y - 8], [x + 11, y - 12], [x + 15, y - 9], [x + 15, y + 2], [x - 14, y + 2]], STONE.side), f(box(x - 9, y - 7, 5, 9), STONE.gap), f(box(x + 4, y - 6, 5, 4), STONE.gap), l([[x + 6, y - 20], [x + 13, y - 10]], 1.4, "#6b5f55"));
const STONE_1784 = ["tour-crossings/ev-38", "tour-kirkyard/ev-48", "tour-kirkyard/ev-46", "tour-kirkyard/ev-32", "tour-kirkyard/ev-38"];
const STONES_1802 = ["tour-crossings/ev-38", "tour-kirkyard/ev-38"];
function kirkyard(x, y) {
  const back = [[x - 158, y - 8], [x - 130, y - 26], [x - 92, y - 36], [x - 40, y - 41], [x + 40, y - 40], [x + 96, y - 32], [x + 124, y - 14]], low = [[x - 158, y - 8], [x - 146, y + 10], [x - 96, y + 26], [x - 20, y + 32], [x + 70, y + 26], [x + 118, y + 8], [x + 124, y - 14]];
  // The wall is whole on the right. Towards the corner next the moor it sinks into the ground.
  const row = (pts, from, h, t, top) => { const p = K.smooth(pts, 12).filter(([a]) => a > x + from), k = ([a]) => Math.min(1, 0.12 + (a - x - from) / 58); return group(f(P.limb(p, p.map((q) => h * k(q))), t), l(p.map(([a, b]) => [a, b - h * 0.4 * k([a])]), 1.8, top, [0.2, 0.6])); };
  const turf = f([...K.smooth(back, 12), ...K.smooth(low, 12).reverse()], "#43544b"), near = f([[x - 100, y + 10], [x - 60, y - 4], [x + 60, y - 6], [x + 116, y], [x + 104, y + 18], [x + 60, y + 27], [x - 20, y + 32], [x - 96, y + 26]], "#394a44", true);
  const three = graves(x - 106, y + 2);
  return group(turf, near, row(back, -112, 6, "#4b5660", "#8a97a0"), L.spill(), manse(x + 92, y - 2), kirk(x + 6, y - 6), [[-44, 18, 11, -1], [-30, 6, 12, 0], [30, 14, 11, 1], [52, 9, 12, -1], [70, 15, 10, 1], [2, 20, 11, -1]].map(([a, b, h, e]) => headstone(x + a, y + b, h, { lean: e, tint: "#6e7a82", light: "#93a0a8" })), K.belongs(STONES_1802, three.edgar), K.belongs(STONE_1784, three.catherine), K.belongs(STONES_1802, three.heathcliff), row(low, -112, 6.6, "#5a666f", "#9ba8b0"));
}
// One of the few living things on the sheet at rest: a moor-sheep that crops the short turf on the graves (Ch. 32, ¶6).
const sheep = (x, y, s, { flip = false, head = "down", tint = "#c6cdcc" } = {}) => K.place(group([-6, -3, 4, 7].map((a, i) => f(box(a, -5, 1.7, 6), i % 2 ? "#15151a" : "#26262c")), f([[-10, -6], [-10, -12], [-6, -15], [1, -15.6], [7, -15], [10, -11], [10, -6], [5, -4], [-6, -4]], tint, true), f([[-10, -6], [-9, -9], [0, -7], [9, -8], [10, -6], [5, -4], [-6, -4]], "#8b979b", true), head === "down" ? f([[8, -12], [12, -11], [15, -5], [14, -1.6], [11.4, -2], [8, -7]], "#1a1a20", true) : f([[8, -12], [9, -18], [13, -19], [17, -16], [16, -14], [12, -13], [11, -9]], "#1a1a20", true)), x, y, { scale: s, flip });
// The road to the village goes over the beck on one low arch. We look at it from down the water.
function bridge(x, y) {
  const arch = (r, h) => times(9, (i) => { const a = Math.PI * (1 - i / 8); return [x + Math.cos(a) * r, y + 14 - Math.sin(a) * h]; }), top = [[x - 31, y + 2], [x - 17, y - 4], [x, y - 6.6], [x + 17, y - 4], [x + 31, y + 2]];
  return group(f([...top, [x + 34, y + 13], [x + 15, y + 15], ...arch(12, 13).reverse(), [x - 15, y + 15], [x - 34, y + 13]], "#6d7982"), f([...arch(12, 13), [x + 9, y + 15], [x - 9, y + 15]], "#10161d"), f([[x - 11, y + 14], [x - 6, y + 9.6], [x + 5, y + 9.6], [x + 11, y + 14], [x + 7, y + 16], [x - 8, y + 16]], "#8fa3af", true),
    P.strokes([-1.05, -0.62, -0.2, 0.2, 0.62, 1.05].map((a) => [[x + Math.sin(a) * 12.4, y + 14 - Math.cos(a) * 13.4], [x + Math.sin(a) * 16, y + 14 - Math.cos(a) * 17]]), 1.2, "#47525b"), l(top.map(([a, b]) => [a, b]), 3, "#b4bec4", [0.7, 0.7]));
}
function village(x, y) {
  const cot = (a, b, w, h, t) => group(f([[x + a - 2, y + b - h], [x + a + 3, y + b - h - w * 0.42], [x + a + w - 3, y + b - h - w * 0.42], [x + a + w + 2, y + b - h]], "#2b3440"), f(box(x + a, y + b - h, w, h + 1), t), f(box(x + a + w * 0.74, y + b - h, w * 0.26, h + 1), "#4e5a66"), f(box(x + a + w * 0.2, y + b - h * 0.7, 2.6, 3), "#11151b"), f(box(x + a + w * 0.48, y + b - h * 0.62, 2.6, h * 0.62), "#11151b"), f(box(x + a + w * 0.7, y + b - h - w * 0.42 - 4, 3, 6), "#2c3540"));
  return group([[-34, -10, 15, 7], [-14, -13, 17, 8], [10, -11, 14, 7], [30, -15, 16, 8], [-46, 0, 17, 8], [-24, 1, 16, 9], [22, 0, 18, 9], [44, -3, 15, 8], [-2, 3, 19, 10]].map(([a, b, w, h], i) => cot(a, b, w, h, ["#84909a", "#74818c", "#919ca4"][i % 3])));
}
// A rough sand-pillar with a grey head. T. G. is cut on the side that we see, the south-west (Ch. 11, ¶3).
function post(x, y) {
  return group(f([[x - 16, y + 3], [x + 24, y + 5], [x + 14, y - 1], [x - 8, y - 2]], "#1a1b20", true), f([[x - 8, y + 2], [x - 7.4, y - 18], [x - 8, y - 36], [x - 4, y - 42], [x + 4, y - 42], [x + 8, y - 37], [x + 7.6, y - 16], [x + 9, y + 2]], "#8d8277"), f([[x + 2.6, y - 41], [x + 8, y - 37], [x + 7.6, y - 16], [x + 9, y + 2], [x + 3.6, y + 2], [x + 3, y - 20]], "#5c544f"), f([[x - 8.4, y - 34], [x - 4, y - 43], [x + 4, y - 43], [x + 8.4, y - 36], [x + 3, y - 33]], "#b9c0c2"), f([[x + 2.6, y - 42.6], [x + 8.4, y - 36], [x + 3, y - 33]], "#7d868b"), cut("T", x - 4.4, y - 21, 7, { w: 1.3, dark: "#2a2322" }), cut("G", x + 0.8, y - 21, 7, { w: 1.3, dark: "#2a2322" }), f(P.ellipse(x - 2, y - 2.6, 3, 2.2, 8), "#16130f"), P.strokes([[[x - 11, y + 3], [x - 10, y - 4]], [[x - 9, y + 3], [x - 12, y - 2]], [[x + 11, y + 3], [x + 13, y - 4]]], 1.6, "#6c6c58"));
}

// ---- the park ----
// Two miles of wood, cut like paper: one belt of tree-tops behind another, paler the farther it is. Oaks are round and larches pointed.
const HAZE = [["#456672", "#638691"], ["#385866", "#537787"], ["#2b4957", "#456a78"], ["#203a47", "#3a5e6c"], ["#172c37", "#31525f"], ["#101f28", "#28444f"]];
function belt(line, size, shade, seed, { larches = 0.42, deep = 0.6 } = {}) {
  const rnd = dice(seed), [dark, lit] = HAZE[shade], top = [], glints = [], dim = [], end = line.at(-1)[0];
  for (let x = line[0][0]; x < end;) {
    const s = size * rnd(0.78, 1.2), y = L.at(line, Math.max(line[0][0], x)) + rnd(-0.08, 0.08) * size;
    if (rnd() < larches) { const w = s * 0.62, h = s * rnd(1.25, 1.6), m = x + w / 2, n = 4, side = (d) => times(n, (i) => { const t = (i + 1) / n, r = w * 0.56 * t; return [[m + d * r, y - h * (1 - t * 0.86)], [m + d * r * 0.5, y - h * (1.02 - t * 0.86)]]; }); top.push(...side(-1).reverse().flat(), [m, y - h], ...side(1).map(([a, b]) => [b, a]).flat()); glints.push([[m - 0.4, y - h * 0.94], [m - w * 0.3, y - h * 0.42], [m - w * 0.12, y - h * 0.5]]); x += w * rnd(0.7, 1); }
    else if (size < 45) { const h = s * rnd(0.74, 0.96), lobes = [[0, 0.3], [0.06, 0.62], [0.2, 0.86], [0.42, 1], [0.64, 0.95], [0.84, 0.76], [0.97, 0.52], [1, 0.26]]; top.push(...lobes.map(([a, b]) => [x + a * s, y - h * b * rnd(0.95, 1.05)])); glints.push([[x + 0.12 * s, y - h * 0.6], [x + 0.24 * s, y - h * 0.8], [x + 0.44 * s, y - h * 0.91], [x + 0.6 * s, y - h * 0.84], [x + 0.42 * s, y - h * 0.74], [x + 0.26 * s, y - h * 0.62]]); x += s * rnd(0.72, 0.98); }
    else { // near ones: a crown of seven tufts of leaves, some of them lit
      const h = s * rnd(0.8, 0.98), n = 7, r = s * 0.15, heart = (i) => { const a = Math.PI * (1.04 + (0.92 * i) / (n - 1)); return [x + s * 0.5 + Math.cos(a) * s * 0.4, y - h * 0.34 + Math.sin(a) * h * 0.52]; }, rag = (cx, cy, q, from, to, m) => times(m, (j) => { const a = ((from + ((to - from) * j) / (m - 1)) * Math.PI) / 180, k = q * (j % 2 ? rnd(1.02, 1.2) : rnd(0.82, 0.94)); return [cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.86]; });
      times(n, (i) => { const [cx, cy] = heart(i), a = 187 + (166 * i) / (n - 1); top.push(...rag(cx, cy, r * rnd(0.95, 1.2), a - 70, a + 70, 5)); });
      [[0.26, 0.62, 0.8], [0.46, 0.78, 0.95], [0.68, 0.66, 0.7], [0.46, 0.44, 0.7]].forEach(([a, b, k], i) => (i < 3 ? glints : dim).push([...rag(x + a * s, y - b * h, r * k, 172, 376, 8), [x + a * s + r * k * 0.5, y - b * h + r * k * 0.3], [x + a * s, y - b * h + r * k * 0.12], [x + a * s - r * k * 0.5, y - b * h + r * k * 0.34]]));
      x += s * rnd(0.74, 0.96);
    }
  }
  const base = [...line].reverse().map(([a, b], i, all) => [a, b + size * (i && i < all.length - 1 ? deep : 0.1)]);
  return group(f([...top, ...base], dark), dim.length && f(P.joined(dim), mix(dark, lit, 0.45)), f(P.joined(glints), size < 45 ? lit : mix(dark, lit, 0.8)));
}
// A single old tree. x, y is the foot of the trunk, w the breadth of the crown.
function oak(x, y, w, seed, shade = 3) {
  const rnd = dice(seed), [dark, lit] = HAZE[shade], h = w * 0.86, ring = times(14, (i) => { const a = (i / 14) * 2 * Math.PI, k = i % 2 ? rnd(1, 1.1) : rnd(0.84, 0.92); return [x + Math.cos(a) * w * 0.5 * k, y - h * 0.62 + Math.sin(a) * h * 0.4 * k]; }), tuft = (a, b, r) => times(8, (i) => { const t = (i * 45 * Math.PI) / 180, k = r * rnd(0.84, 1.12); return [x + a * w + Math.cos(t) * k, y - b * h + Math.sin(t) * k * 0.62]; });
  return group(f([[x - w * 0.07, y + 2], [x - w * 0.03, y - h * 0.2], [x - w * 0.12, y - h * 0.4], [x + w * 0.14, y - h * 0.4], [x + w * 0.035, y - h * 0.2], [x + w * 0.08, y + 2]], HAZE[Math.min(5, shade + 1)][0]), f(ring, dark, true), [[-0.24, 0.72, 0.17], [0.02, 0.88, 0.19], [0.24, 0.7, 0.14], [-0.06, 0.6, 0.12]].map(([a, b, r]) => f(tuft(a, b, r * w), mix(dark, lit, 0.55), true)), [[-0.28, 0.77, 0.09], [-0.03, 0.94, 0.1]].map(([a, b, r]) => f(tuft(a, b, r * w), lit, true)));
}
const WALL = [[-10, 640], [120, 646], [260, 654], [420, 664], [560, 674], [694, 683], [720, 686], [860, 706], [1000, 724], [1160, 742], [1300, 754], [1410, 760]];
const gate = () => { const [x, y] = [706, 684]; return group([-19, 14].map((a) => group(f(box(x + a, y - 16, 8, 19), "#8f9da6"), f(box(x + a + 5, y - 16, 3, 19), "#5c6b76"), f(box(x + a - 1, y - 18, 10, 3), "#aab7be"), f(P.circle(x + a + 4, y - 21, 3.6, 8), "#aab7be")))); };
// The porter's lodge stands empty (Ch. 3, ¶66).
const lodge = (x, y) => group(f([[x - 15, y - 14], [x - 9, y - 26], [x + 11, y - 26], [x + 17, y - 14]], "#2a353e"), f(box(x - 12, y - 14, 26, 16), "#6c7d88"), f(box(x + 7, y - 14, 7, 16), "#4b5a65"), f(box(x - 7, y - 10, 5, 6), "#1a242c"), f(box(x, y - 10, 5, 12), "#1a242c"), f(box(x + 5, y - 32, 4.6, 9), "#3c4a55"));
function wall() {
  const top = K.smooth(WALL, 60), high = (x) => 7 + Math.abs(x - 700) * 0.004, open = (x) => x > 692 && x < 721, rnd = dice(9);
  const run = (part) => group(f([...part, ...[...part].reverse().map(([x, y]) => [x, y + high(x) + 4])], "#4d5c67"), f([...part, ...[...part].reverse().map(([x, y]) => [x, y + 3])], "#a9b7bf"), P.strokes(part.filter((_, i) => i % 2).flatMap(([x, y]) => [[[x + rnd(-6, 6), y + 4], [x + rnd(-6, 6), y + 10]], [[x - 9, y + 6.6], [x + 8, y + 7]]]), 1.2, "#36434d"));
  return group(run(top.filter(([x]) => x < 692)), run(top.filter(([x]) => x > 721)), P.strokes(times(34, () => { const x = rnd(0, 1400); return open(x) ? [[0, 0], [0.1, 0.1]] : [[x, L.at(top, x) + 2], [x + rnd(-8, 8), L.at(top, x) - rnd(2, 6)]]; }), 1.8, "#2c3b36"));
}
module.exports = { NIGHT, YARD, heights, smoke, grange, kirkyard, bridge, village, post, sheep, fir, headstone, oak, belt, wall, gate, lodge, sash, WALL, PALE, BLACK, CRIMSON, cut };
