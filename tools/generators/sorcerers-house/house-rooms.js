// What stands in the rooms of the Black House and who is there. Shapes and positions only.
// One scale for every room: a grown person is about 46 units high, so that the rooms grow
// and the people do not.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { ICE, OPAL, LOOKS, mix, cut, opalEdge, opalFringe, folk, head, fox, terrier } = require("./common");
const { flat, box, bars, on, DOWN, F1, F2, WING, ATTIC, IEUAN, BED, CELLAR, CANDLE } = require("./house-walls");
const { spire, forest, sash, forestEdge, screen } = require("./house-beyond");
const { group, times, dice } = K;
const { facet, pen, strokes, limb, glow } = P;

const SC = 0.46;
const one = (part, x, y, o = {}) => K.place(part, x, y, { scale: SC, ...o });
const other = (part, x, y, o = {}) => opalFringe(one(part, x, y, o), { d: 1.15, least: 2.6 });
// Light stops at the walls of the room that it falls in. room: a box, or a convex outline.
const boxOf = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const light = (x, y, radii, room, tint = "#ffe9b0", squash = 1) => radii.map((r) => { const p = cut(P.ellipse(x, y, r, r * squash, 20), Array.isArray(room[0]) ? room : boxOf(room)); return p.length > 2 ? glow(p, tint) : null; });

// Whose a part is. of(["tenants"], ...parts) ties the parts to those tours, and
// house.js hands over the tours of the sheet by these short names. What stands in front of a
// part belongs to that part's tours as well, or the lit part would cover it.

// ---- things ----
const BLACK = "#141216", DARK = "#211e23", RIM = "#6d6570";
const candle = (x, y, h = 7) => group(box(x - 1.1, y - h, 2.2, h, "#fbf6e6"), facet(P.flame(x, y - h + 0.4, 3.6, 8), "#ffd970"), facet(P.flame(x, y - h, 1.8, 4), "#fffdf0"));
const chair = (x, y, s = 1, tint = BLACK, h = 24) => group(bars([[[x - 5 * s, y], [x - 6.4 * s, y - h]], [[x + 5 * s, y], [x + 4.6 * s, y - h * 0.46]], [[x - 5.6 * s, y - h * 0.48], [x + 6 * s, y - h * 0.48]], [[x - 6.2 * s, y - h * 0.86], [x - 5.6 * s, y - h * 0.6]]], 2, tint), strokes([[[x - 5.4 * s, y - h * 0.5 - 1.2], [x + 6 * s, y - h * 0.5 - 1.2]]], 0.9, RIM));
const chest = (x, y, w, h, tint = DARK) => group(box(x, y - h, w, h, tint), flat([[x - 1, y - h], [x + 1.6, y - h - 4], [x + w - 1.6, y - h - 4], [x + w + 1, y - h]], mix(tint, "#ffffff", 0.14)), bars([[[x, y - h * 0.62], [x + w, y - h * 0.62]]], 1, RIM), box(x + w / 2 - 1.2, y - h * 0.74, 2.4, 3, "#a99a7c"));
const wardrobe = (x, y, w, h, tint = BLACK) => group(flat([[x, y], [x, y - h], [x - 2.4, y - h - 3], [x + w / 2, y - h - 8], [x + w + 2.4, y - h - 3], [x + w, y - h], [x + w, y]], tint), strokes([[[x + w / 2, y - 3], [x + w / 2, y - h + 2]], [[x + 3, y - 4], [x + 3, y - h + 3]], [[x + w - 3, y - 4], [x + w - 3, y - h + 3]], [[x + 3, y - h + 3], [x + w - 3, y - h + 3]], [[x + 3, y - h * 0.4], [x + w - 3, y - h * 0.4]]], 1, RIM), strokes([[[x + w / 2 - 2.4, y - h * 0.52], [x + w / 2 - 2.4, y - h * 0.46]]], 1.6, "#a99a7c"));
// A high black four-poster. cover is what lies on it.
function fourPoster(x, y, w, h, { cover = "#b8ac94", tint = BLACK, drape = false } = {}) {
  const post = (a) => group(box(a - 1.8, y - h, 3.6, h, tint), facet(P.ellipse(a, y - h * 0.6, 3.1, 5), tint), facet(P.circle(a, y - h - 3, 2.6), tint), strokes([[[a - 0.9, y - h + 2], [a - 0.9, y - 2]]], 0.8, RIM));
  return group(post(x + 6), post(x + w - 6), flat([[x + w - 7, y - h * 0.7], [x + w - 3, y - h * 0.7], [x + w - 3, y - 6], [x + w - 7, y - 6]], tint), box(x + 2, y - h * 0.26, w - 4, h * 0.14, tint), facet([[x + 3, y - h * 0.24], [x + 4, y - h * 0.38], [x + w * 0.4, y - h * 0.42], [x + w - 5, y - h * 0.39], [x + w - 4, y - h * 0.24], [x + w * 0.5, y - h * 0.18]], cover), facet([[x + w - 26, y - h * 0.38], [x + w - 24, y - h * 0.48], [x + w - 8, y - h * 0.48], [x + w - 7, y - h * 0.38]], mix(cover, "#ffffff", 0.45)), strokes([[[x + 14, y - h * 0.38], [x + 22, y - h * 0.22]], [[x + w * 0.45, y - h * 0.4], [x + w * 0.5, y - h * 0.2]]], 1, mix(cover, "#000000", 0.4)),
    flat([[x - 2, y - h - 1], [x + w + 2, y - h - 1], [x + w + 2, y - h + 4], [x - 2, y - h + 4]], tint), strokes([[[x - 1, y - h - 0.6], [x + w + 1, y - h - 0.6]]], 1, RIM), drape && facet([[x, y - h + 3], [x + 15, y - h + 3], [x + 9, y - h * 0.64], [x + 3, y - h * 0.3]], "#3b3540"), box(x, y - h * 0.14, 4, h * 0.14, tint), box(x + w - 4, y - h * 0.14, 4, h * 0.14, tint));
}
const hearth = (x, y, w, h, tint, lit = true) => group(box(x, y - h, w, h, tint), box(x - 3, y - h - 4, w + 6, 4, mix(tint, "#ffffff", 0.35)), flat([[x + w * 0.2, y], [x + w * 0.2, y - h * 0.5], [x + w * 0.34, y - h * 0.64], [x + w * 0.66, y - h * 0.64], [x + w * 0.8, y - h * 0.5], [x + w * 0.8, y]], "#17131a"), lit && group(facet(P.flame(x + w * 0.42, y - 1, w * 0.26, h * 0.42, -1), "#f0b63e"), facet(P.flame(x + w * 0.58, y - 1, w * 0.24, h * 0.34, 1), "#ffd970"), facet(P.flame(x + w * 0.5, y - 1, w * 0.14, h * 0.2), "#fff7d8")), bars([[[x + w * 0.24, y - 1.2], [x + w * 0.76, y - 1.2]]], 2.2, "#3a2b22"));
const cross = (x, y, w, h, tint, t = 1.4) => bars([[[x + w / 2, y], [x + w / 2, y + h]], [[x, y + h / 2], [x + w, y + h / 2]]], t, tint);
const pane = (x, y, w, h, glass, frame = "#f8f5ec") => group(box(x - 2, y - 2, w + 4, h + 4, frame), box(x, y, w, h, glass), cross(x, y, w, h, frame));
const boards = (x, y, w, h) => bars([[[x - 4, y + h * 0.2], [x + w + 4, y + h * 0.12]], [[x - 4, y + h * 0.48], [x + w + 4, y + h * 0.54]], [[x - 4, y + h * 0.84], [x + w + 4, y + h * 0.78]]], 5, "#d9cfb8");
const torch = (x, y, deg) => K.place(group(box(-2, -1.6, 9, 3.2, "#26242a"), flat([[7, -2.6], [10, -3], [10, 3], [7, 2.6]], "#cfd2d0"), box(9.4, -2.2, 1.4, 4.4, "#fffbe6")), x, y, { turn: deg });

// ---- the nine rooms ----
function nineRooms(of) {
  const lived = (...p) => of(["tenants"], ...p);
  const cell = (k, top, floor, tint) => box(DOWN[k][0], top, DOWN[k][1], floor - top, tint);
  const below = (k, tint) => cell(k, F1.top, F1.floor, tint), above = (k, tint) => cell(k, F2.top, F2.floor, tint), yd = F1.floor, yu = F2.floor;
  const [rx] = DOWN.reception, [lx, lw] = DOWN.living, [dx, dw] = DOWN.dining, [px, pw] = DOWN.pantry, [kx, kw] = DOWN.kitchen;
  const steps = times(9, (i) => box(rx + 4 + i * 6, yd - (i + 1) * 9, 58 - i * 6 - 2, 9.4, i % 2 ? "#e9dfc4" : "#d6c9a8"));
  return group(
    // Below: the reception room with the front stairs, and nothing else in it.
    group(below("reception", "#bfb18e"), steps, bars(times(8, (i) => [[rx + 7 + i * 6, yd - (i + 1) * 9], [rx + 7 + i * 6, yd - (i + 1) * 9 - 15]]), 1, "#6b6149"), bars([[[rx + 6, yd - 24], [rx + 52, yd - 86]]], 1.8, "#6b6149")),
    // The living room, where he sleeps, cooks and writes.
    lived(below("living", ICE.lamp), light(lx + 74, yd - 14, [74, 50, 28], [lx, F1.top, lx + lw, yd], "#ffd27a"), hearth(lx + 62, yd, 28, 50, "#cdbd98"), coatCloset(lx + 1, yd),
    flat([[lx + 20, yd], [lx + 26, yd - 3.4], [lx + 60, yd - 3.4], [lx + 62, yd]], "#6d6570"), strokes([[[lx + 24, yd - 1.7], [lx + 60, yd - 1.7]]], 1, "#cbb88c"),
    facet([[lx + 23, yd - 4], [lx + 20, yd - 30], [lx + 24, yd - 33], [lx + 28, yd - 30], [lx + 30, yd - 17], [lx + 45, yd - 16], [lx + 46, yd - 4]], "#5a555c"),
    one(folk("bax", { hip: [0, -31], chest: [-5, -62], tilt: 14, legs: [[[21, -31], [24, -2]], [[19, -33], [19, -2]]], arms: [[[8, -46], [18, -45]], [[3, -44], [17, -40]]], over: group(flat([[8, -38], [27, -41], [28, -38.6], [9, -35]], "#6b5a48"), flat([[10, -39.6], [25, -42], [26, -40.6], [11, -37.6]], "#fffdf4")) }), lx + 30, yd - 2),
    other(fox({ pose: "sitting" }), lx + 55, yd, { scale: 0.42, flip: true })),
    // The dining room, with the table that Nick has put in.
    group(below("dining", "#d8c69a"), light(dx + 37, F1.top + 36, [40, 24], [dx, F1.top, dx + dw, yd]), pane(dx + 6, F1.top + 14, 15, 28, "#26272d"), bars([[[dx + 37, F1.top], [dx + 37, F1.top + 16]]], 1.2, "#5a555c"), bars([[[dx + 27, F1.top + 18], [dx + 47, F1.top + 18]]], 1.6, "#5a555c"), [30, 37, 44].map((a) => candle(dx + a, F1.top + 18, 5)), chair(dx + 14, yd, 1, "#3b363c"), K.place(chair(0, 0, 1, "#3b363c"), dx + 61, yd, { flip: true }), flat([[dx + 16, yd - 21], [dx + 59, yd - 21], [dx + 57, yd - 10], [dx + 52, yd - 13], [dx + 24, yd - 13], [dx + 18, yd - 10]], "#fbf7ea"), bars([[[dx + 23, yd - 14], [dx + 22, yd]], [[dx + 53, yd - 14], [dx + 54, yd]]], 2.4, "#3b363c"), facet(P.ellipse(dx + 37, yd - 22, 6, 2), "#b8ac94"),
    // The kitchen with its old sink. Something in the last fish still gleams.
    below("kitchen", "#eadcb2"), light(kx + 40, F1.top + 20, [40, 24], [kx, F1.top, kx + kw, yd]), pane(kx + 9, F1.top + 13, 20, 26, "#1d1e23"), box(kx + 3, yd - 26, 34, 26, "#c4b691"), box(kx + 1, yd - 29, 38, 4, "#fbf7ea"), bars([[[kx + 12, yd - 29], [kx + 12, yd - 37]], [[kx + 12, yd - 37], [kx + 18, yd - 36]]], 1.8, "#8a8380"), facet([[kx + 20, yd - 30], [kx + 27, yd - 33.4], [kx + 34, yd - 31], [kx + 38, yd - 34], [kx + 38, yd - 28.6], [kx + 33, yd - 30], [kx + 26, yd - 28.8]], "#8f979b"), strokes([0, 60, 120].map((a) => [P.polar(kx + 27, yd - 31, 4.6, a), P.polar(kx + 27, yd - 31, 4.6, a + 180)]), 1.2, OPAL.green), facet(P.circle(kx + 27, yd - 31, 1.7), OPAL.red),
    box(kx + 46, yd - 30, 27, 30, "#4a464f"), strokes([[[kx + 48, yd - 21], [kx + 71, yd - 21]], [[kx + 52, yd - 13], [kx + 66, yd - 13]]], 1.2, "#8a8380"), facet([[kx + 53, yd - 30], [kx + 52, yd - 38], [kx + 56, yd - 43], [kx + 62, yd - 43], [kx + 66, yd - 38], [kx + 65, yd - 30]], "#cfd2d0"), pen([[kx + 66, yd - 34], [kx + 71, yd - 38], [kx + 72, yd - 42]], 2, { tint: "#cfd2d0", press: [1, 0.6] }), pen([[kx + 59, yd - 45], [kx + 56, yd - 53], [kx + 61, yd - 60], [kx + 58, yd - 68]], 1.6, { tint: "#fffdf4" }),
    // The last room has the side door that somebody broke and Bax nailed shut, and a narrow stair.
    box(WING[0] + 6, F1.top + 6, 64, yd - F1.top - 6, "#cdbb91"), light(WING[0] + 40, F1.top + 46, [34, 20], [WING[0] + 6, F1.top + 6, WING[1], yd]), times(7, (i) => box(WING[0] + 6, yd - (i + 1) * 10, 27 - i * 3.6, 10.4, i % 2 ? "#e9dfc4" : "#d6c9a8")), box(WING[0] + 39, yd - 58, 25, 58, "#f8f5ec"), box(WING[0] + 42, yd - 55, 19, 55, "#6b5a48"), flat([[WING[0] + 42, yd - 30], [WING[0] + 47, yd - 34], [WING[0] + 46, yd - 22], [WING[0] + 42, yd - 20]], "#17151a"), bars([[[WING[0] + 36, yd - 40], [WING[0] + 67, yd - 45]], [[WING[0] + 36, yd - 20], [WING[0] + 67, yd - 14]]], 5, "#e9dec6")),
    // Above: a boy runs at a window as if it stood open.
    lived(above("reception", "#a3946f"), light(rx + 29, yu - 42, [34, 19], [rx, F2.top, rx + 62, yu], "#ffe9b0"), opalEdge([[rx + 7, F2.top + 13], [rx + 26, F2.top + 13], [rx + 26, F2.top + 56], [rx + 7, F2.top + 56]], { w: 2.4, ray: 8, gap: 4, seed: 4 }), box(rx + 7, F2.top + 13, 19, 43, "#e6f7f1"), cross(rx + 7, F2.top + 13, 19, 43, "#fbf7ea"),
    other(folk("boy", { hip: [0, -48], chest: [10, -78], tilt: 6, legs: [[[17, -36], [27, -15]], [[-12, -26], [-31, -16]]], arms: [[[24, -72], [35, -80]], [[4, -62], [16, -54]]], over: group(flat([[33, -82], [38, -82], [38, -94], [33, -94]], "#fbf6e6"), facet(P.flame(35.6, -93, 8, 17), "#ffd970")) }), rx + 44, yu, { flip: true })),
    // The tramps' favourite: a hearth, cans, old papers. Nick has his crutch and his dog.
    lived(above("living", "#b8a87f"), light(lx + 14, yu - 12, [56, 36, 20], [lx, F2.top, lx + lw, yu], "#ffd27a"), hearth(lx + 2, yu, 25, 46, "#8f8468"), facet([[lx + 30, yu], [lx + 33, yu - 3], [lx + 60, yu - 3.4], [lx + 66, yu]], "#e9e2d0"), strokes([[[lx + 36, yu - 2], [lx + 44, yu - 1.6]], [[lx + 48, yu - 2], [lx + 58, yu - 1.4]]], 0.8, "#6b6149"), box(lx + 82, yu - 6, 4.4, 6, "#cfd2d0"), box(lx + 87, yu - 5, 4, 5, "#8a8380"),
    one(folk("nick", { hip: [-2, -48], chest: [5, -76], tilt: 16, legs: [[[7, -25], [5, -2]], [[-4, -26], [-11, -2]]], arms: [[[17, -66], [27, -58]], [[-6, -62], [2, -50]]] }), lx + 63, yu, { flip: true }), group(bars([[[lx + 68, yu - 25], [lx + 71, yu]], [[lx + 68, yu - 25], [lx + 64, yu - 31]], [[lx + 68, yu - 25], [lx + 73, yu - 31]]], 2, "#5b4a38"), strokes([[[lx + 63, yu - 31.6], [lx + 74, yu - 31.6]]], 2.6, "#e9e2d0")), K.place(other(terrier(), 0, 0, { scale: 0.42 }), lx + 42, yu, { turn: -14 })),
    // The closet: a ladder of oak rods goes up through its ceiling.
    group(above("dining", "#94866a"), box(dx + 23, F2.top, 30, yu - F2.top, "#6f654f"), flat([[dx + 25, F2.top], [dx + 51, F2.top], [dx + 51, F2.top + 3], [dx + 25, F2.top + 3]], "#17151a"), bars(times(9, (i) => [[dx + 28, yu - 8 - i * 8.6], [dx + 48, yu - 8 - i * 8.6]]), 2, "#d9b98a"), bars([[[dx + 24, F2.top], [dx + 24, yu]], [[dx + 52, F2.top], [dx + 52, yu]]], 1.6, "#d8c69a"), flat([[dx + 53, F2.top + 4], [dx + 65, F2.top + 9], [dx + 65, yu + 0], [dx + 53, yu]], "#d8c69a"), facet(P.circle(dx + 62, yu - 34, 1.1), "#4a464f"),
    // An empty bedroom, the glass knocked out and boarded.
    above("kitchen", "#85795f"), light(kx + 36, yu - 40, [34], [kx, F2.top, kx + kw, yu]), pane(kx + 26, F2.top + 15, 25, 38, "#17151a", "#cbb88c"), flat([[kx + 28, F2.top + 50], [kx + 32, F2.top + 38], [kx + 35, F2.top + 52]], "#cfd2d0"), boards(kx + 26, F2.top + 15, 25, 38), flat([[kx + 34, yu], [kx + 38, yu - 3], [kx + 41, yu]], "#e9f0ee"), flat([[kx + 46, yu], [kx + 48, yu - 4], [kx + 52, yu]], "#e9f0ee"),
    // The pantry, a dark slit.
    box(px, F1.top, pw, yd - F1.top, "#17151a"), box(px, F2.top - 7, pw, yu - F2.top + 7 + 16, "#1d1b20"), box(px, F1.top - 1, pw, 3, "#17151a"), strokes([[[px + 0.6, F2.top - 6], [px + 0.6, yd]], [[px + pw - 0.6, F2.top - 6], [px + pw - 0.6, yd]]], 1.2, "#8f8a80")));
}
// The coat closet by the living room. On the shelf for hats, pushed back, lies the triannulus: a square
// frame of bronze as wide as ten thumbs, three rings in it, and a pointer in the middle (pp. 26, 50).
function coatCloset(x, y) {
  const lie = (u, v) => [x + 3 + u * 13 + (v * 1.8 - 0.9) * (0.5 - u) * 1.6, y - 45.4 - v * 6.6], ring = (q, tint) => facet(times(16, (i) => { const a = (i / 16) * Math.PI * 2; return lie(0.5 + Math.cos(a) * q, 0.5 + Math.sin(a) * q); }), tint);
  return group(box(x, y - 66, 20, 66, "#efe3c4"), box(x + 1.6, y - 64.4, 16.8, 64.4, "#5a4e3c"), flat([[x + 1.6, y - 44], [x + 3.4, y - 53.4], [x + 16.6, y - 53.4], [x + 18.4, y - 44]], "#a8956a"), box(x + 1.6, y - 44, 16.8, 2, "#efe3c4"),
    flat([lie(0, 0), lie(1, 0), lie(1, 1), lie(0, 1)], "#8f5a1e"), flat([lie(0.05, 0.08), lie(0.95, 0.08), lie(0.95, 0.95), lie(0.05, 0.95)], "#f0b84a"), [[0.42, "#6b3f14"], [0.38, "#f7cf6a"], [0.3, "#6b3f14"], [0.26, "#f7cf6a"], [0.18, "#6b3f14"], [0.14, "#f7cf6a"]].map(([q, t]) => ring(q, t)), flat([lie(0.42, 0.48), lie(0.62, 0.4), lie(0.6, 0.62)], "#3a2208"),
    bars([[[x + 2, y - 38], [x + 18, y - 38]]], 1, "#a8956a"), facet([[x + 6, y - 37], [x + 10, y - 38], [x + 12.4, y - 35], [x + 13, y - 14], [x + 5, y - 13], [x + 4.6, y - 34]], "#2f2b33"), strokes([[[x + 9.4, y - 36], [x + 9, y - 15]]], 0.8, "#6d6570"));
}

// ---- the attic ----
function attic() {
  const { floor, left, right } = ATTIC, y = (x) => on(floor, x), rnd = dice(41), eye = [250, 392];
  const roofAt = (x) => (x < 886 ? on(left, x) : on(right, x));
  const frame = (x, t) => group(bars([[[x, y(x)], [x + 3, roofAt(x + 3) + 4]]], 5, t), bars([[[x + 1, y(x) - 74], [x + 70, y(x + 70) - 90]]], 3.4, t));
  // Lines that all come out of the little house.
  const ray = (yy, x0) => { const a = [1374, yy], t = (x0 - eye[0]) / (a[0] - eye[0]); return [[x0, eye[1] + (a[1] - eye[1]) * t], a]; };
  return group(
    // Dark gathers under the ridge. Below the long beam there is still a little day.
    flat([floor[0], left[1], right[1], floor[1]], "#151318"), flat([left[0], left[1], [896, 92], [560, 262]], "#121015"), flat([left[1], right[1], [1374, 158], [896, 92]], "#18161b"),
    flat([[704, 228], [1374, 170], [1374, 292], [704, y(704)]], "#36313c"),
    strokes([[206, 900], [226, 860], [244, 720], [262, 720], [276, 720]].map(([a, b]) => ray(a, b)), 1.5, "#4b4552"), strokes([146, 128].map((a) => [[1060 + (146 - a) * 2, 114 - (146 - a) * 0.8], [1374, a]]), 1.4, "#3a353f"),
    [702, 852, 1050].map((x, i) => frame(x, ["#443e4a", "#4b4552", "#544d5b"][i])), bars([[[700, 228], [1374, 170]]], 4, "#544d5b"),
    flat([floor[0], [452, 320], [1374, 266], floor[1]], "#4b4550"), strokes([[272, 470], [280, 440], [286, 430]].map(([a, b]) => [[b, y(b) - (b - 410) * 0.01 - 6], [1374, a]]), 1.1, "#5f5866"),
    // The little window throws its light a long way into the room.
    glow([[1240, 216], [1240, 264], [1020, 309], [716, 324], [716, 252]], "#b4e3df"), glow([[1240, 226], [1240, 262], [1090, 305], [930, 313], [930, 274]], "#b4e3df"), light(1262, 240, [46], [floor[0], left[1], right[1], [1374, 292]], "#b4e3df"));
}
function atticThings(of) {
  const y = (x) => on(ATTIC.floor, x), bar = "#a9b0b2";
  const cage = (x, w, h) => { const f0 = y(x) - 2, k = Math.round(w / 8.6); return group(bars([[[x, f0], [x + w, f0]], [[x, f0 - h], [x + w, f0 - h]]], 2, bar), bars([...times(k + 1, (i) => [[x + (w * i) / k, f0], [x + (w * i) / k, f0 - h]]), [[x, f0 - h / 2], [x + w, f0 - h / 2]]], 0.9, bar)); };
  return group(
    // The trapdoor, and the fox in her cage not far from it.
    group(flat([[511, y(511)], [508, y(511) - 30], [512, y(511) - 31], [516, y(511)]], "#8d8069")), of(["tenants"], light(590, 306, [54, 36], [470, 200, 700, 336], "#ffe9b0"),
    box(552, y(552) - 49, 78, 48, "#1a171c"), other(fox({ pose: "caged" }), 590, y(590) - 3, { scale: 0.84 }), cage(552, 78, 47)),
    // Heavy black furniture, far too big for any trapdoor.
    group(wardrobe(842, y(842), 44, 92), wardrobe(892, y(892), 34, 70, "#1b181d"), fourPoster(716, y(716), 112, 102, { cover: "#9a8f7d", drape: true }), chest(930, y(930), 34, 20), chest(935, y(935) - 24, 24, 13, "#2c282f"), K.place(chair(0, 0, 1.1), 953, y(953) - 41, { turn: 176 }), chest(690, y(690) + 1, 24, 14),
    // The writing desk. Three gold coins lay under the paper.
    bars([[[984, y(984)], [986, y(984) - 24]], [[1024, y(1024)], [1022, y(1024) - 24]]], 2.6, BLACK), flat([[980, y(984) - 24], [1028, y(1024) - 24], [1028, y(1024) - 34], [1022, y(1024) - 50], [986, y(984) - 50], [980, y(984) - 34]], BLACK), strokes([[[982, y(984) - 33], [1027, y(1024) - 33]], [[988, y(984) - 47], [1020, y(1024) - 47]], [[1004, y(1000) - 47], [1004, y(1000) - 35]]], 1, RIM), flat([[990, y(990) - 34], [1000, y(990) - 37], [1012, y(990) - 35.6], [1002, y(990) - 32.6]], "#fffdf4"), [1009, 1014, 1019].map((x, i) => facet(P.ellipse(x, y(x) - 35 - (i % 2) * 1.6, 2.4, 1.7), "#f4c84a"))),
    of(["opens"], wardrobe(1322, y(1322), 40, 78, "#141216"), chest(1300, y(1300) + 3, 26, 14, "#211e23")),
    // Bax shows the tower to Kate Finn. She has come up from the town, and she sees it.
    of(["opens"], one(folk("bax", { chest: [1, -80], arms: [[[14, -78], [29, -84]], [[-5, -64], [0, -50]]], tilt: -4 }), 1172, y(1172) + 1), one(folk("kate", { hip: [2, -48], chest: [7, -77], tilt: -8, arms: [[[17, -66], [27, -70]], [[12, -61], [24, -62]]], legs: [[[7, -25], [7, -2]], [[-1, -26], [-6, -2]]] }), 1212, y(1212) + 1)));
}

// ---- Ieuan's bedroom ----
function ieuan(of) {
  const y = (x) => on(IEUAN.floor, x), t = (x) => on(IEUAN.top, x), room = [690, 336, 1006, 446];
  return group(group(flat([IEUAN.floor[0], IEUAN.top[0], IEUAN.top[1], IEUAN.floor[1]], "#38323a"), strokes(times(13, (i) => [[722 + i * 23, t(722 + i * 23)], [722 + i * 23.6, y(722 + i * 23) - 14]]), 1, "#453e48"), flat([IEUAN.floor[0], [702, y(702) - 12], [1004, 431], IEUAN.floor[1]], "#4f4750")),
    of(["tenants"], light(716, 398, [118, 80, 46], room, "#ffe9b0"),
    // The door on the stair, and its frame with the staple.
    flat([[690, t(690)], [702, t(702)], [702, y(702)], [690, y(690)]], "#e9dec6"), flat([[702, 372], [726, 377], [726, y(726) - 2], [702, y(702)]], "#8d8069"), strokes([[[706, 380], [722, 383]], [[706, 404], [722, 405]], [[706, 430], [722, 431]]], 1, "#5a5148")),
    // Wardrobes, chests and chairs stand round the bed and keep their distance.
    group(wardrobe(968, y(968), 32, 78), wardrobe(778, y(778) - 9, 24, 62, "#1b181d"), fourPoster(824, y(824), 92, 78, { cover: "#8a7f70" }), chair(806, y(806), 1, "#17151a"), chair(790, y(790) + 1, 1, "#17151a"), K.place(chair(0, 0, 1, "#17151a"), 932, y(932), { flip: true }), K.place(chair(0, 0, 1, "#17151a"), 947, y(947) + 1, { flip: true }), chest(950, y(950) + 3, 32, 13),
    // What he has caught: a fox over a chest, a rabbit on the floor.
    facet([[948, y(950) - 16], [960, y(950) - 20], [974, y(950) - 18], [986, y(950) - 14], [990, y(950) - 4], [985, y(950) - 5], [980, y(950) - 11], [958, y(950) - 11], [950, y(950) - 4], [946, y(950) - 6]], "#8a4a2c"), facet([[886, y(886) + 1], [890, y(886) - 4], [902, y(886) - 5], [908, y(886) - 2], [918, y(886) - 4], [910, y(886) + 1]], "#b8ac94")),
    // Quorn, on his chain.
    of(["tenants"], pen([[702, 398], [712, 409], [724, 409], [733, 405]], 2.4, { tint: "#c9d2d8", press: [1, 1] }), strokes([[[704, 401], [707, 404]], [[710, 406], [714, 408]], [[719, 408], [723, 408]]], 1.2, DARK), facet(P.circle(701, 397, 2.4), "#c9d2d8"), other(folk("quorn", { hip: [-2, -44], chest: [8, -74], tilt: -6, legs: [[[16, -28], [22, -2]], [[-14, -28], [-22, -2]]], arms: [[[32, -86], [50, -88]], [[26, -62], [46, -66]]] }), 738, y(738) + 1, { scale: 0.56 })));
}

// ---- the master bedroom ----
const EAST = [[1030, 332], [1374, 310], [1374, 690], [1030, 655]];
function bedroom() {
  const { floor, hall, step, low, rise, top } = BED, y = (x) => on(floor, x), rnd = dice(9);
  const deep = (x) => y(x) - 4 - (x - 716) * 0.052;
  return group(flat([floor[0], hall[0], hall[1], step[1], low[1], rise[1], top[1], floor[1]], "#2b272f"),
    // The long hall that leads there.
    flat([[716, 540], [828, 522], [828, deep(828)], [716, 622]], "#17151a"), strokes([[[720, 556], [828, 543]], [[720, 607], [828, 610]]], 1.2, "#4b4552"),
    strokes(times(20, (i) => { const x = 846 + i * 27; return [[x, x < 1028 ? 470 : on(top, x) + 2], [x + 0.6, deep(x)]]; }), 1, "#3a353f"), flat([[1030, 330], [1374, 308], [1374, 351], [1030, 372]], "#17151a"),
    flat([floor[0], [716, 622], [828, deep(828)], [1374, deep(1374)], floor[1]], "#57505a"), strokes([0.25, 0.5, 0.75].map((k) => [[720, 622 + 3 * k], [1374, deep(1374) + (y(1374) - deep(1374)) * k]]), 1, "#6d6570"), strokes(times(22, () => { const x = rnd(760, 1360), k = rnd(0.1, 0.9), h = y(x) - deep(x); return [[x, deep(x) + h * k], [x + 1.6, deep(x) + h * Math.min(1, k + 0.24)]]; }), 1, "#6d6570"),
    light(1040, 560, [168, 112], [[838, 474], [1030, 474], [1030, 655], [838, 638]], "#f3b0a4"), light(1040, 560, [168, 112], EAST, "#f3b0a4"), light(1262, 512, [168, 122], EAST, "#6fd077"), glow([[1000, 640], [1086, 648], [1040, 658], [930, 646]], "#f3b0a4"), glow([[1190, 652], [1352, 666], [1300, 682], [1110, 664]], "#8fe39a"));
}
function bedroomThings(of) {
  const { floor } = BED, y = (x) => on(floor, x);
  // He leans in with his head down and his shoulder against her.
  const outside = one(folk("bax", { hip: [-20, -44], chest: [14, -62], tilt: 34, neck: [5, -2], legs: [[[-8, -24], [-22, -2]], [[-36, -26], [-52, -6]]], arms: [[[28, -72], [40, -80]], [[30, -54], [42, -62]]] }), 1272, 634, { flip: true, scale: 0.6 });
  return group(
    // The first fireplace, no longer hidden, and the high black bed.
    group(light(861, y(861) - 18, [50, 32], [[838, 474], [960, 474], [960, y(960)], [838, y(838)]], "#ffd27a"), hearth(846, y(846) - 6, 30, 46, "#6d6570"), fourPoster(882, y(882) + 2, 106, 124, { cover: "#d9d0bb" })),
    of(["opens"], screen(), forest(), outside, stuck.without(), sash(),
      // The wall below the sill hides his feet.
      flat([[1174, 614], [1356, 626], [1362, 655], [1170, 644]], "#4b4552"), forestEdge(EAST), stuck.within(),
      other(folk("winker", { hip: [-8, -46], chest: [-19, -73], tilt: -6, arms: [[[6, -76], [32, -80]], [[2, -70], [32, -76]]], hem: [-22, 18, 0] }), 1149, 657, { scale: 0.54 })));
}
// Madame Orizia in the small light, half in and half out, and too broad for it. Her hips are
// outside, and Bax heaves at them. She claws at the frame, and Winker has her other hand (p. 148).
const stuck = (() => {
  const k = LOOKS.orizia, calf = "#d3c5a6", boot = (x, y, turn) => K.place(facet([[-3, -8], [3, -8], [4, -1], [11, 1], [11, 4], [-4, 4]], "#17151a"), x, y, { turn, scale: 0.62 });
  return {
    without: () => group(facet(limb([[1242, 590], [1256, 577], [1251, 562]], [9, 6, 4.4]), calf), boot(1250.6, 559, 200),
      facet([[1190, 588], [1204, 581], [1218, 571], [1234, 568], [1249, 576], [1256, 592], [1252, 610], [1238, 624], [1210, 622], [1192, 612]], k.top), facet([[1256, 592], [1252, 610], [1238, 624], [1210, 622], [1192, 612], [1212, 610], [1232, 608], [1246, 598], [1250, 579]], k.fold), strokes([[[1222, 574], [1226, 606]], [[1236, 574], [1240, 604]]], 1.4, k.fold)),
    within: () => group(facet(limb([[1190, 600], [1181, 590], [1174, 580]], [7, 5.4, 4]), k.fold), facet(P.circle(1172.6, 577.6, 2.6), k.skin), strokes([[[1172, 577], [1168.6, 574]], [[1172, 578], [1168, 577]], [[1172, 579], [1168.4, 580]]], 1.1, k.skin),
      facet([[1213, 588], [1202, 588], [1190, 592], [1180, 600], [1177, 611], [1183, 621], [1196, 624], [1208, 619], [1214, 612]], k.top), facet([[1214, 612], [1208, 619], [1196, 624], [1183, 621], [1177, 611], [1190, 614], [1204, 610]], k.fold),
      facet([[1203, 588], [1188, 590], [1177, 598], [1174, 607], [1182, 612], [1195, 607], [1202, 598]], k.shawl), strokes([[[1196, 591], [1186, 608]], [[1201, 592], [1196, 604]]], 1.1, "#8f846f"), K.place(head(k, 6), 1180, 599, { scale: 0.66, flip: true }),
      facet(limb([[1190, 611], [1177, 615], [1167, 614]], [7.4, 5.6, 4.2], { cap: true }), k.top), facet(P.circle(1165.6, 613.8, 2.4), k.skin)),
  };
})();

// ---- the cellar ----
const CAVE = (() => { const a = [[706, 672], [760, 690], [806, 712], [842, 742], [868, 790], [874, 812], [980, 818], [1062, 822], [1082, 850], [1072, 890], [1082, 926]]; return a.flatMap((p, i) => (i ? [[(a[i - 1][0] + p[0]) / 2 + (i % 2 ? 5 : -4), (a[i - 1][1] + p[1]) / 2 + (i % 2 ? -4 : 5)], p] : [p])); })();
function cellar() {
  const { top, floor } = CELLAR, rnd = dice(77), body = [[90, floor + 4], [104, 704], top[1], ...CAVE, ...times(9, (i) => [1000 - i * 104, floor + (i % 2 ? 6 : 1)])];
  const web = (x, y, r, a0, a1) => { const ribs = times(5, (i) => a0 + ((a1 - a0) * i) / 4), ring = (k) => ribs.slice(1).map((a, i) => [P.polar(x, y, r * k, ribs[i]), P.polar(x, y, r * k * 0.96, a)]); return strokes([...ribs.map((a) => [P.polar(x, y, r, a), [x, y]]), ...ring(0.36), ...ring(0.64), ...ring(0.92)], 0.9, "#6d6570"); };
  const beam = (x, yy, a, len, open, tints) => tints.map((t, i) => flat(cut([[x, yy], P.polar(x, yy, len * (1 - i * 0.24), a - open * (1 - i * 0.24)), P.polar(x, yy, len * (1.03 - i * 0.24), a), P.polar(x, yy, len * (1 - i * 0.24), a + open * (1 - i * 0.24))], [[92, floor], [104, 712], [306, 682], [706, 690], [790, 724], [866, 806], [876, 926]]), t));
  return group(flat(body, "#151318"), flat([[104, 712], [306, 680], [306, floor], [92, floor]], "#1c191e"), strokes(times(10, (i) => [[104 + (i % 3) * 6, 726 + i * 20], [300 - (i % 4) * 9, 710 + i * 21]]), 1, "#29252c"),
    // Rock where there should be a wall.
    flat([...CAVE.slice(0, 13), [866, 806], [850, 780], [826, 750], [790, 724], [740, 706], [706, 690]], "#242027"),
    // Two lights in all that dark.
    beam(608, 850, -8, 246, 13, ["#2a262a", "#3f3936", "#5a5148"]), beam(486, 915, 187, 250, 10, ["#2a262a", "#3a3433", "#4b443e"]),
    web(306, 682, 66, 8, 84), web(706, 684, 54, 92, 176), web(110, 716, 46, 2, 82), web(858, 800, 40, 176, 262), facet([[90, floor + 4], ...times(19, (i) => [100 + i * 53, floor - 4 - (i % 3) * 2.4]), [1080, floor + 4]], "#2b272d"));
}
const SPIDERS = [[330, 898, 1, 12], [372, 846, 0.8, -30], [262, 878, 0.9, 40], [418, 890, 1.15, 0], [712, 790, 1, 60], [742, 768, 1.2, 100], [800, 840, 0.85, 20], [452, 716, 1, 180], [562, 704, 0.9, 170]];
function spider(x, y, s, turn) {
  const legs = [[-1, 26], [-1, 58], [-1, 104], [-1, 142], [1, 26], [1, 58], [1, 104], [1, 142]].map(([d, a]) => { const k = P.polar(0, 0, 6.6, a * d), f = P.polar(k[0], k[1], 6, a * d + (a < 80 ? -34 : 34) * d); return [[0, 0], k, f]; });
  return K.place(group(strokes(legs.flatMap(([a, b, c]) => [[b, a], [c, b]]), 1.3, "#b8ac94"), facet(P.ellipse(-2.6, 0, 4.4, 3.6), "#8d8069"), facet(P.circle(2.6, 0, 2.4), "#b8ac94")), x, y, { scale: s, turn });
}
function cellarThings() {
  const f0 = CELLAR.floor, heap = (x, y, w, seed) => { const r = dice(seed); return facet([[x, y], ...times(8, (i) => [x + (w * (i + 0.5)) / 8, y - r(5, 14)]), [x + w, y]], "#4b4552"); };
  const table = (x, w, h, seed) => group(heap(x + 4, f0 - h, w - 8, seed), box(x, f0 - h, w, 3.4, "#5a5148"), bars([[[x + 4, f0 - h], [x + 3, f0]], [[x + w - 4, f0 - h], [x + w - 3, f0]]], 2.6, "#3d3733"));
  const shelf = (x, w, h, seed) => { const r = dice(seed); return group(bars([[[x, f0], [x, f0 - h]], [[x + w, f0], [x + w, f0 - h]], ...times(4, (i) => [[x, f0 - 8 - (i * (h - 10)) / 3], [x + w, f0 - 8 - (i * (h - 10)) / 3]])], 2.4, "#4b443e"), times(3, (i) => { const y = f0 - 9 - (i * (h - 10)) / 3; return times(4, (k) => { const a = x + 4 + k * ((w - 8) / 4), hh = r(5, 14); return r() < 0.75 ? facet([[a, y], [a + 0.6, y - hh * 0.8], [a + 3, y - hh], [a + 6, y - hh * 0.7], [a + 7, y]], mix("#4b4552", "#6d6570", r())) : null; }); })); };
  // The stair that ought to be there: broken lines, and nothing to stand on.
  const gone = times(11, (i) => [[298 - i * 13.6, 690 + i * 21], [298 - (i + 1) * 13.6, 690 + i * 21], [298 - (i + 1) * 13.6, 690 + (i + 1) * 21]]);
  const dash = ([a, b, c]) => [[a, P.lerp(a, b, 0.62)], [P.lerp(b, c, 0.1), P.lerp(b, c, 0.4)], [P.lerp(b, c, 0.6), P.lerp(b, c, 0.86)]];
  const up = times(8, (i) => { const x = 740 + i * 17.4, y = f0 - i * 14.6, h = [13, 16, 12, 17, 14, 15, 13, 16][i]; return group(flat([[x, y], [x, y - h], [x + 21, y - h - 1.4], [x + 21, y + 2]], ["#a99a7c", "#8d8069"][i % 2]), flat([[x - 2, y - h - 2.6], [x + 22, y - h - 4], [x + 22, y - h], [x - 2, y - h + 1]], "#efe3c4")); });
  return group(bars(gone.flatMap(dash), 1.9, "#d9cdb0"), bars(times(4, (i) => [[284 - i * 27.2, 664 + 16 + i * 42 - 18], [284 - i * 27.2 - 14, 664 + 16 + i * 42 + 4]]), 1.5, "#a99a7c"),
    // The laundry room by the door: a washer and a dryer, both new.
    box(110, 852, 78, 72, "#b8ac94"), light(149, 876, [38, 24], [110, 852, 188, 924]), [116, 152].map((x, i) => group(box(x, 888, 31, 36, "#fbf7ea"), box(x, 888, 31, 6, "#d9d4c8"), facet(P.circle(x + 15.5, 909, 9.6), "#8a8380"), facet(P.circle(x + 15.5, 909, 7), i ? "#4a464f" : "#6d767e"), strokes([[[x + 3, 891], [x + 11, 891]]], 1.4, "#4a464f"))), flat([[104, 846], [194, 846], [194, 853], [104, 853]], "#6d6358"), box(187, 853, 5, 71, "#6d6358"),
    // A furnace, and no coal for it.
    facet([[352, f0], [350, 846], [364, 826], [394, 826], [408, 846], [406, f0]], "#3d3733"), pen([[370, 830], [360, 770], [330, 720], [326, 676]], 9, { tint: "#3d3733", press: [1, 1] }), pen([[388, 830], [398, 760], [440, 712], [446, 674]], 9, { tint: "#332e2c", press: [1, 1] }), box(364, 868, 30, 24, "#17131a"), strokes([[[366, 874], [392, 874]], [[366, 880], [392, 880]], [[366, 886], [392, 886]]], 1.4, "#6d6358"), strokes([[[356, 850], [402, 850]], [[354, 904], [404, 904]]], 1.4, "#5a5148"),
    table(424, 46, 30, 4), shelf(646, 40, 92, 8), shelf(694, 32, 70, 15),
    // More of the same further off, and nobody knows how far it goes.
    [[438, 30, 34], [650, 26, 40], [700, 34, 30], [764, 24, 44], [806, 30, 28], [886, 34, 42], [928, 26, 32], [962, 36, 40], [1006, 28, 34], [1040, 24, 26]].map(([x, w, h], i) => { const y = 902 - (i % 2) * 5 - (i > 4 ? 8 + (i - 5) * 1.6 : 0), t = i > 4 ? ["#403a42", "#37313a"][i % 2] : "#2f2a30"; return group(bars([[[x, y], [x, y - h]], [[x + w, y], [x + w, y - h]], ...times(3, (n) => [[x, y - 6 - n * (h / 3)], [x + w, y - 6 - n * (h / 3)]])], 1.8, t), facet([[x + 3, y - h * 0.4], [x + 7, y - h * 0.62], [x + 13, y - h * 0.42]], t), facet([[x + 9, y - h], [x + 14, y - h - 8], [x + 22, y - h - 5], [x + 24, y - h]], t)); }),
    up, SPIDERS.map((s) => spider(...s)),
    // A rat as large as her head hangs in Doris's hair. She has dropped her light, and Bax swings his (p. 227).
    light(560, 884, [46], [[430, 700], [700, 700], [700, 924], [430, 924]]),
    one(folk("doris", { hip: [-2, -47], chest: [9, -73], tilt: 20, neck: [3, -4], legs: [[[14, -29], [15, -2]], [[-6, -25], [-20, -2]]], arms: [[[25, -80], [18, -95]], [[23, -70], [8, -88]]] }), 545, f0, { flip: true, scale: 0.62 }), strokes([[[537, 869], [540, 862]], [[539, 870], [542.6, 863.6]], [[541, 872], [545, 866]]], 2, LOOKS.doris.hair), K.place(rat(), 545, 869.6, { turn: 16, scale: 0.76 }),
    one(folk("bax", { hip: [-3, -48], chest: [6, -77], tilt: 6, legs: [[[17, -31], [21, -2]], [[-10, -27], [-25, -2]]], arms: [[[20, -70], [31, -78]], [[-10, -91], [-15, -112]]], over: group(pen([[2, -52], [12, -40]], 4, { tint: "#4b2a20", press: [1, 1] }), pen([[-4, -52], [6, -38]], 4, { tint: "#6b3a26", press: [1, 1] })) }), 592, f0, { flip: true, scale: 0.62 }), torch(600, 851.4, -8), torch(490, 919, 187),
    // The swing of it.
    pen([[596, 842], [584, 838], [570, 843], [562, 853]], 1.8, { tint: "#8d8069", press: [0.2, 1] }), pen([[592, 847], [583, 844], [573, 848]], 1.2, { tint: "#8d8069", press: [0.2, 1] }));
}
// It hangs by its forefeet, with its tail down her back.
const rat = () => group(pen([[3, 13], [6, 21], [2, 28], [6, 34]], 2, { tint: "#c9a79a", press: [1, 0.2] }), facet([[-3, -7], [3, -8], [7.6, -1], [8, 8], [4.4, 14.6], [-1.4, 13], [-4, 4]], "#a39788"), facet([[3, -8], [7.6, -1], [8, 8], [4.4, 14.6], [4, 6], [3, -2]], "#6f665c"), facet([[-7.6, -10.4], [-3, -14.4], [2.4, -13], [4.4, -8], [1, -4.6], [-3.4, -5.6]], "#a39788"), facet(P.circle(2.4, -14, 2.7), "#d8b8ab"), facet(P.circle(-2.4, -10.8, 1.1), "#ff5f38"),
  strokes([[[-1, -5], [-8, -4]], [[0, -2], [-7, 0.6]], [[1, 11], [-5, 12]], [[-7, -9.6], [-10, -7.4]]], 1.7, "#d8b8ab"));

// ---- the candlelit room ----
// A sword of the earliest kind, quite straight, in its sheath (pp. 230, 300). x, y is the end of the hilt.
const foxSword = (x, y) => group(flat([[x + 17, y - 2.4], [x + 58, y - 2.4], [x + 63, y], [x + 58, y + 2.4], [x + 17, y + 2.4]], "#f3ead2"), flat([[x + 17, y + 0.8], [x + 60, y + 0.8], [x + 58, y + 2.4], [x + 17, y + 2.4]], "#a99a7c"), flat([[x, y - 2], [x + 16, y - 2], [x + 16, y + 2], [x, y + 2]], "#16131a"), strokes([4, 8, 12].map((a) => [[x + a - 1.4, y - 1.8], [x + a + 1.4, y + 1.8]]), 1.3, "#f3ead2"), box(x + 15.2, y - 5.4, 2.8, 10.8, "#f4c84a"), box(x - 1.6, y - 2.8, 2.6, 5.6, "#f4c84a"), box(x + 30, y - 2.8, 2.4, 5.6, "#f4c84a"), box(x + 53, y - 2.8, 2.4, 5.6, "#f4c84a"));
function candlelit() {
  const y = (x) => on(CANDLE.floor, x), room = [882, 712, 1092, 806];
  return group(flat([CANDLE.floor[0], CANDLE.top[0], CANDLE.top[1], CANDLE.floor[1]], "#a8956a"), light(990, 780, [120, 84, 52], room, "#ffe9b0"), light(1050, 770, [46], room, "#ffe9b0"),
    // The door he broke in by, and the one that was never broken.
    box(882, 736, 5, 66, "#e9dec6"), flat([[887, 742], [902, 748], [900, 764], [904, 770], [899, 775], [903, 786], [902, 806], [887, 801]], "#5a4a38"), flat([[902, 768], [909, 765], [903, 773]], "#cbb88c"), box(1062, 738, 28, 68, "#e9dec6"), box(1066, 742, 20, 64, "#2b272d"), flat([[1066, 742], [1076, 746], [1076, 810], [1066, 806]], "#6b5a48"),
    [[914, 0, 9], [921, 1, 6], [1052, 0, 10], [1046, 2, 6], [962, 1, 7], [1057, 3, 5]].map(([x, d, h]) => candle(x, y(x) + d - 1, h)), box(1022, 742, 22, 3, "#6b5a48"), [1027, 1033, 1039].map((x, i) => candle(x, 742, 5 + (i % 2) * 3)), box(908, 740, 18, 3, "#6b5a48"), [913, 920].map((x, i) => candle(x, 740, 6 + i * 2)),
    one(folk("doris", { tilt: -4, arms: [[[10, -66], [18, -72]], [[4, -66], [12, -60]]] }), 934, y(934) + 1), one(folk("bax", { hip: [-1, -49], chest: [-1, -79], tilt: 12, arms: [[[14, -70], [22, -80]], [[8, -62], [19, -64]]] }), 962, y(962) + 2),
    // Winker bows her head and holds the pillow up over it, with the sword across.
    other(folk("winker", { hip: [-6, -25], chest: [-2, -53], tilt: 36, neck: [2, -5], arms: [[[15, -70], [27, -82]], [[10, -66], [23, -80]]], hem: [-34, 14, 0], over: group(facet([[4, -86], [8, -94], [40, -94], [46, -88], [40, -82], [10, -81]], "#c4203a"), foxSword(-7, -97)) }), 1014, y(1014) + 1, { flip: true, scale: 0.52 }));
}

// ---- the garage and the box by the road ----
function garage(of) {
  const y = 640, tyre = (x, r) => group(facet(P.circle(x, y - r, r), "#0f0e10"), facet(P.circle(x, y - r, r * 0.62), "#d9d4c8"), strokes(times(4, (i) => [P.polar(x, y - r, r * 0.58, i * 45), P.polar(x, y - r, r * 0.58, i * 45 + 180)]), 1.1, "#4a464f"), facet(P.circle(x, y - r, r * 0.2), "#4a464f")), body = "#4a464f", hi = "#8a8380";
  return group(of(["tenants"], flat([[22, 568], [40, 536], [190, 536], [208, 568]], "#d9d4c8"), strokes(times(3, (i) => [[36 - i * 5, 544 + i * 8], [194 + i * 5, 544 + i * 8]]), 1, "#a9a498"), box(26, 566, 178, 74, ICE.white), box(33, 573, 164, 67, "#2b272d"), box(33, 634, 164, 6, "#3d3733"),
    // Old tools in good order, and pictures.
    pen([[44, 624], [49, 582]], 2, { tint: "#a99a7c", press: [1, 1] }), pen([[49, 583], [60, 579], [70, 586]], 2.6, { tint: "#cfd2d0", press: [1, 0.2] }), pen([[78, 592], [84, 580], [94, 582], [92, 590]], 2.2, { tint: "#cfd2d0", press: [0.8, 0.2] }), strokes([[[78, 592], [76, 601]]], 2.4, "#a99a7c"), box(140, 578, 17, 13, "#a99a7c"), box(142, 580, 13, 9, "#4b4552"), box(162, 577, 12, 16, "#a99a7c"), box(164, 579, 8, 12, "#5a555c"),
    light(66, 606, [44, 28], [33, 573, 197, 640]),
    // The largest car he has ever seen: three axles, six doors, an open seat for the driver.
    flat([[44, 621], [44, 607], [76, 604], [78, 592], [81, 592], [84, 606], [98, 606], [98, 586], [101, 582], [156, 582], [160, 588], [161, 621]], body), flat([[44, 607], [76, 604], [76, 606.4], [44, 609.4]], hi), flat([[98, 583.6], [101, 580], [157, 580], [161, 586], [157, 583.4], [101, 583.4]], "#1a171c"), [103, 121.6, 140].map((x) => box(x, 587, 15, 14, "#1a171c")), bars([[[84, 607], [84, 620]], [[98, 602], [98, 620]], [[120, 602], [120, 620]], [[138.4, 602], [138.4, 620]], [[98, 604], [160, 604]]], 0.9, "#1a171c"), pen([[79, 598], [87, 594]], 1.6, { tint: "#a99a7c", press: [1, 1] }), facet([[84, 606], [84, 600], [88, 597], [92, 606]], "#6b5a48"), strokes([[[50, 612], [50, 619]], [[56, 611], [56, 619]], [[62, 610], [62, 619]], [[68, 610], [68, 619]]], 1, "#1a171c"), pen([[40, 626], [54, 612], [70, 618], [80, 627], [118, 627], [134, 613], [152, 614], [168, 628]], 3, { tint: "#1a171c", press: [1, 1] }), facet(P.circle(41, 609, 5), "#d9d4c8"), facet(P.circle(40, 609, 3.4), "#fff3c8"), light(33, 609, [17], [33, 590, 60, 630]),
    tyre(57, 11.4), tyre(132, 11.4), tyre(155, 11.4)),
    // The trunk is a trunk. It is strapped on behind, and somebody lies in it.
    of(["tenants", "cellar"], box(163, 590, 33, 37, "#8d6a48"), box(166, 593, 27, 31, "#17100f"), other(folk("nicholas", { hip: [-7, -13], chest: [-9, -40], tilt: 24, legs: [[[17, -33], [13, -2]], [[15, -35], [8, -2]]], arms: [[[6, -26], [19, -24]], [[4, -24], [18, -28]]] }), 178, 624, { scale: 0.43 }), strokes([[[163, 590], [196, 590]], [[163, 627], [196, 627]]], 2.4, "#5a3b26"), bars([[[170, 587], [170, 593]], [[189, 587], [189, 593]], [[170, 624], [170, 630]], [[189, 624], [189, 630]]], 3, "#d9b98a")));
}
const mailbox = () => group(bars([[[214, 640], [214, 616]]], 2.4, "#8d8069"), facet([[206, 616], [206, 609], [209, 605.6], [217, 605.6], [221, 609], [221, 616]], "#8a5a40"), strokes([[[219, 610], [219, 601]]], 1.4, "#cfd2d0"), flat([[219, 600.6], [225, 602], [219, 604.6]], "#c4203a"), flat([[203, 612], [210, 610.6], [210, 614], [203, 615.4]], "#fffdf4"));

// Rooms that Bax and Kate find later, or never reach. Nobody says where they are, so they
// have broken outlines and stand outside the wall, with nothing in them. One is a laboratory.
function furtherRooms() {
  const a = [516, 254], b = [804, 71], len = K.dist(a, b), u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = [u[1], -u[0]], at = (t, h) => [a[0] + u[0] * t + n[0] * h, a[1] + u[1] * t + n[1] * h], cuts = [0, 74, 134, 232, 306], tall = [40, 60, 48, 62];
  const dash = (p, q, l = 9, g = 6) => { const d = K.dist(p, q), k = Math.max(1, Math.round((d + g) / (l + g))), s = d / (k * l + (k - 1) * g); return times(k, (i) => [P.lerp(p, q, (i * (l + g) * s) / d), P.lerp(p, q, ((i * (l + g) + l) * s) / d)]); };
  const rooms = cuts.slice(1).map((t, i) => { const s = cuts[i], h = tall[i], left = Math.max(h, tall[i - 1] || 0); return [dash(at(s, 3), at(s, left)), dash(at(s, h), at(t, h))]; });
  const lab = (t, h) => at(cuts[2] + t, h);
  return group(bars([...rooms.flat(2), ...dash(at(cuts[4], 3), at(cuts[4], tall[3]))], 1.6, "#a99a7c"),
    bars([[lab(16, 14), lab(80, 14)], [lab(22, 14), lab(22, 0)], [lab(74, 14), lab(74, 0)]], 1.5, "#d3c5a6"), pen([lab(32, 28), lab(26, 20), lab(33, 15), lab(41, 19), lab(37, 27), lab(48, 32), lab(56, 22)], 1.8, { tint: "#d3c5a6", press: [1, 0.7] }), pen([lab(62, 15), lab(58, 20), lab(62, 25), lab(67, 20), lab(63, 15)], 1.6, { tint: "#d3c5a6", press: [1, 1] }), bars([[lab(62, 25), lab(62, 33)]], 2.2, "#d3c5a6"));
}

module.exports = { furtherRooms, nineRooms, attic, atticThings, atticWindow: spire, ieuan, bedroom, bedroomThings, cellar, cellarThings, candlelit, garage, mailbox, light };
