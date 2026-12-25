// The rooms of the Castillo Blanco and what stands in them, from the wheel to the keel.
// Shapes and positions only. The two hiding places have the one strong red of the sheet.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const H = require("./white-ship-hull");
const { TIMBER, novia, chris, estrellita, ben, jose, jaime, broken } = require("./white-ship-people");
const { times, dice, group } = K;
const { facet, glow, shadow, pen, strokes } = P;
const { L, C, mix, flat, MAIN, FORE, at } = H;

const box = (x, y, w, h, tint) => facet(K.box(x, y, w, h), tint, false);
const plate = (pts, tint) => facet(pts, tint, false);
// Boards, straps and rungs: straight pieces of one width, as one shape.
const bars = (pairs, w, tint) => facet(P.joined(pairs.map(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * w / 2, ny = ((b[0] - a[0]) / l) * w / 2; return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]]; })), tint, false);
const inRoom = (pts, [x0, y0, x1, y1]) => pts.map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]);
// Light in a room stops at its walls.
const light = (x, y, rings, room) => rings.map(([r, tint]) => facet(inRoom(P.circle(x, y, r, 26), room), tint));

// ---- small things ----
function candle(x, y, h = 9) { return group(box(x - 4, y - 1.6, 8, 1.6, "#8b6a34"), box(x - 1.3, y - h, 2.6, h, "#fbf3dc"), facet(P.flame(x, y - h, 4.8, 11), "#ffb52e"), facet(P.flame(x, y - h - 0.6, 2.2, 5), "#ffe58c")); }
function lantern(x, y, lit = "#ffc64a") { return group(strokes([[[x - 3, y - 14], [x, y - 18]], [[x + 3, y - 14], [x, y - 18]]], 1.1, "#2b2622"), box(x - 4.4, y - 14, 8.8, 14, "#2b2622"), box(x - 2.8, y - 11.6, 5.6, 8.6, lit), facet(P.flame(x, y - 3.6, 2.6, 6), "#fff0b0")); }
function bottle(x, y, tint = "#23402f") { return group(plate([[x - 2.8, y], [x - 2.8, y - 9], [x - 1.1, y - 12.4], [x - 1.1, y - 17], [x + 1.1, y - 17], [x + 1.1, y - 12.4], [x + 2.8, y - 9], [x + 2.8, y]], tint), strokes([[[x - 1.5, y - 1.5], [x - 1.5, y - 9]]], 0.9, "#8fb59c")); }
function glass(x, y) { return group(plate([[x - 2.6, y - 10], [x + 2.6, y - 10], [x + 1.4, y - 5], [x - 1.4, y - 5]], "#fbeed2"), plate([[x - 2, y - 8], [x + 2, y - 8], [x + 1.2, y - 5.2], [x - 1.2, y - 5.2]], "#6a1f2b"), strokes([[[x, y - 5], [x, y - 0.4]], [[x - 2.4, y - 0.4], [x + 2.4, y - 0.4]]], 1, "#fbeed2")); }
function bag(x, y, w, h, tint, letter) {
  const p = (u, v) => [x + u * w, y - v * h];
  const g = letter ? pen([p(0.13, 0.5), p(0, 0.58), p(-0.15, 0.46), p(-0.15, 0.27), p(0, 0.16), p(0.14, 0.24), p(0.14, 0.36), p(0.02, 0.36)], 1.7, { tint: "#ffe9a8", press: [1, 1] }) : null;
  return group(facet([p(-0.42, 0), p(-0.52, 0.3), p(-0.34, 0.66), p(-0.12, 0.8), p(0.12, 0.8), p(0.36, 0.64), p(0.52, 0.28), p(0.42, 0)], tint), facet([p(-0.12, 0.78), p(-0.24, 1), p(0, 0.93), p(0.24, 1), p(0.12, 0.78)], tint), shadow([p(0.42, 0), p(0.52, 0.28), p(0.36, 0.64), p(0.16, 0.78), p(0.26, 0.4), p(0.16, 0)]), flat([p(-0.15, 0.79), p(0.15, 0.79)], 1.8, "#e8c873"), g);
}
function cask(x, y, w, h, tint) { return group(facet([[x - w * 0.42, y], [x - w * 0.5, y - h / 2], [x - w * 0.42, y - h], [x + w * 0.42, y - h], [x + w * 0.5, y - h / 2], [x + w * 0.42, y]], tint), bars([0.2, 0.8].map((t) => [[x - w * 0.46, y - h * t], [x + w * 0.46, y - h * t]]), 2.2, mix(tint, "#000000", 0.55)), strokes([-0.22, 0.02, 0.25].map((t) => [[x + w * t, y - 2], [x + w * t * 1.15, y - h + 2]]), 0.7, mix(tint, "#000000", 0.4))); }
function chest(x, y, w, h, tint = "#6b4326") { return group(box(x, y - h, w, h, tint), box(x, y - h, w, h * 0.36, mix(tint, "#ffcf8a", 0.22)), bars([[[x, y - h * 0.64], [x + w, y - h * 0.64]]], 1.2, "#2c1a0e"), box(x + w / 2 - 1.6, y - h * 0.72, 3.2, 4, "#d9b45c")); }
function chair(x, y, s, tint = "#3e2616") { return group([[0, -45, 1.4, 0], [1, -22, 1.2, 0], [15, -22, 15.4, 0]].map(([a, b, c, d]) => flat([[x + a * s, y + b], [x + c * s, y + d]], 2.6, tint)), plate([[x - s, y - 24], [x + 17 * s, y - 24], [x + 17 * s, y - 20.6], [x - s, y - 20.6]], tint), flat([[x - s * 0.6, y - 44], [x + s * 1.2, y - 30]], 4.4, tint)); }
function pistol(x, y, s = 1, tint = "#c9a45a") { return group(plate([[x, y - 2.6], [x + 13 * s, y - 3.2], [x + 13 * s, y - 1.2], [x, y - 0.4]], "#a8b0b4"), plate([[x + 2 * s, y - 2.6], [x - 3 * s, y - 2.4], [x - 6 * s, y + 3.4], [x - 3 * s, y + 4], [x - 0.5 * s, y], [x + 7 * s, y - 0.6]], tint)); }

// The sign of a hiding place: a heavy line round it and a slanting hatch inside. Red alone says
// it in colour, and these say it where there is none.
const heavy = (x0, y0, x1, y1, w) => { const { structures } = bars([[[x0 - w / 2, y0], [x1 + w / 2, y0]], [[x0 - w / 2, y1], [x1 + w / 2, y1]], [[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]]], w, "#000000"); return { structures: times(7, () => structures.map(({ tint, ...s }) => ({ ...s, kind: "shade" }))).flat(), lines: [] }; };
const slant = ([x0, y0, x1, y1], step, w, tint) => bars(times(Math.floor((x1 - x0 + y1 - y0) / step), (i) => { const c = (i + 0.7) * step; return [[x0 + Math.max(0, c - (y1 - y0)), y0 + Math.min(c, y1 - y0)], [x0 + Math.min(c, x1 - x0), y0 + Math.max(0, c - (x1 - x0))]]; }), w, tint);

// ---- the toy of a quarterdeck ----
function quarterdeck() {
  const y = L.quarter, top = y - 31, posts = times(15, (i) => 104 + i * 31.4).filter((x) => x < 452 || x > 490), [wx, wy] = [474, y - 25];
  const chestAt = 372, white = "#e6e4da", dim = "#a9b1b8";
  const wheel = group(plate([[wx - 7, y], [wx - 4, wy], [wx + 4, wy], [wx + 7, y]], "#5a3d24"), strokes(times(8, (i) => { const a = (i * Math.PI) / 4 + 0.2; return [[wx - Math.cos(a) * 1, wy - Math.sin(a)], [wx + Math.cos(a) * 24, wy + Math.sin(a) * 24]]; }), 2.4, "#caa165"),
    pen(K.ring(wx, wy, 16.4, 16.4, 22).concat([[wx + 16.4, wy]]), 3.6, { tint: "#8f6536", press: [1, 1] }), pen(K.ring(wx, wy, 16.4, 16.4, 22).concat([[wx + 16.4, wy]]), 1.1, { tint: "#e6c48c", press: [1, 1] }), facet(P.circle(wx, wy, 4), "#caa165"), facet(P.circle(wx, wy, 1.5), "#3a2716"));
  return group(posts.map((x) => box(x - 1.4, top, 2.8, 31, dim)), plate([[84, top - 4], [452, top - 2], [452, top + 2], [85, top + 1]], white), plate([[490, top - 2], [552, top - 2], [552, top + 2], [490, top + 2]], white),
    plate([[74, y - 46], [86, y - 46], [96, y], [88, y]], white),
    chest(chestAt, y, 34, 17, "#6f4b2a"), plate([[chestAt, y - 17], [chestAt + 34, y - 17], [chestAt + 31, y - 27], [chestAt - 3, y - 27]], "#53361d"), facet([[chestAt + 3, y - 17], [chestAt + 6, y - 22], [chestAt + 14, y - 20], [chestAt + 22, y - 23], [chestAt + 30, y - 17]], "#e8e0c8"), [["#3f6a94", 4], ["#e8e0c8", 9], ["#d9b24a", 14]].map(([c, d]) => plate([[chestAt + d, y - 18], [chestAt + d + 5, y - 18], [chestAt + d + 5, y - 7 + (d % 4)], [chestAt + d + 2.5, y - 9 + (d % 4)], [chestAt + d, y - 7 + (d % 4)]], c)), wheel);
}

// ---- the two cabins and the wall between them ----
const STERN = 98, WALL = 334, FALSE = 414, FRONT = 540;
const beams = (x0, x1, y, h, tint, step = 27) => times(Math.floor((x1 - x0) / step), (i) => box(x0 + 8 + i * step, y, 13, h, tint));
function bunk(x, y, w, cloth, away = false) { return group(box(x, y - 3, w, 5, "#4a2d18"), facet([[x + 2, y - 3], [x + 3, y - 10], [x + 14, y - 11.6], [x + w - 4, y - 9], [x + w - 1, y - 3]], cloth), facet([[3, 8], [4, 14], [17, 14.6], [18, 8]].map(([a, b]) => [away ? x + w - a : x + a, y - b]), "#f6ecd4"), strokes([[[x + 28, y - 9.6], [x + 31, y - 3.6]], [[x + w * 0.62, y - 9], [x + w * 0.64, y - 3.6]]], 0.9, mix(cloth, "#000000", 0.35))); }
function backCabin() {
  const top = 412, floor = L.sole, room = [118, top, WALL, floor], wall = "#b8742f";
  const pane = (x) => { const k = 0.28, a = [x, 424], b = [x + 13, 424], c = [x + 13 + 38 * k, 462], d = [x + 38 * k, 462], m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return group(plate([[a[0] - 2.4, a[1] - 2.6], [b[0] + 2, b[1] - 2.6], [c[0] + 3, c[1] + 2.6], [d[0] - 1.6, d[1] + 2.6]], "#5b3518"), plate([a, b, c, d], "#16233f"), bars([[m(a, d, 0.5), m(b, c, 0.5)], [m(a, b, 0.5), m(d, c, 0.5)]], 1.5, "#5b3518"), facet(P.joined([[0.3, 0.2], [0.75, 0.34], [0.2, 0.7]].map(([u, v]) => P.diamond(...m(m(a, b, u), m(d, c, u), v), 0.9, 1.1))), "#fff4d6", false)); };
  return group(plate([[92, 404], [WALL, 404], [WALL, floor], [126, floor]], wall),
    strokes(times(9, (i) => [[172 + i * 18, top], [172 + i * 18, floor]]), 0.9, "#925620"),
    light(227, 474, [[112, "#c67a2a"], [84, "#dc9641"], [57, "#ecb25e"], [31, "#f8ca78"]], room), strokes(times(9, (i) => [[190 + i * 18, top], [190 + i * 18, floor]]), 0.8, "#b8742f"),
    plate([[94, 404], [146, 404], [178, floor], [126, floor]], "#ad6c2c"), plate([[146, 404], [149, 404], [181, floor], [178, floor]], "#7d4a1e"), pane(108), pane(130),
    bunk(260, 470, 56, "#7d8f6d", true), bunk(260, 506, 56, "#a39160", true), flat([[259, 440], [259, floor]], 3, "#4a2d18"),
    box(WALL - 15, 420, 15, floor - 420, "#5b3719"), strokes([[[WALL - 7.5, 424], [WALL - 7.5, floor - 4]]], 1.2, "#2f1b0c"),
    chair(148, floor, -1),
    // The folding table, with the candle that lights them both.
    plate([[204, 492], [250, 492], [250, 496], [204, 496]], "#6b4021"), bars([[[210, 496], [242, floor]], [[244, 496], [212, floor]]], 2.8, "#4a2d18"), candle(227, 492, 11), bottle(240, 492), glass(213, 492));
}
function hidingPlace() {
  const [x0, x1, y0, y1] = [WALL + 2, FALSE, 412, L.sole], hot = mix(C.ember, "#ff4a1f", 0.45), dim = mix(hot, "#3a0c06", 0.3);
  return group(box(x0 - 5, y0 - 8, x1 - x0 + 10, y1 - y0 + 8, "#ff6a3c"), box(x0, y0, x1 - x0, y1 - y0, hot), times(2, () => glow(K.box(x0, y0, x1 - x0, y1 - y0), hot)), plate([[x0, y0], [x1, y0], [x1, y0 + 20], [x0, y0 + 44]], dim), plate([[x0, y0], [x0 + 9, y0], [x0 + 7, y1], [x0, y1]], dim), slant([x0, y0, x1, y1], 7.4, 1.5, "#b92c10"),
    box(x0, 447, x1 - x0, 3, "#5a170b"), bottle(x0 + 12, 447), bottle(x0 + 21, 447, "#33301c"), glass(x0 + 34, 447), glass(x0 + 43, 447), facet([[x0 + 52, 447], [x0 + 53, 441], [x0 + 60, 438.6], [x0 + 68, 441], [x0 + 69, 447]], "#c98a4a"),
    facet([[x0 + 1, y1], [x0 + 2, y1 - 7], [x0 + 20, y1 - 9], [x0 + 52, y1 - 6.4], [x0 + 56, y1]], "#e9d2ac"), strokes([[[x0 + 8, y1 - 5], [x0 + 24, y1 - 2]], [[x0 + 34, y1 - 6], [x0 + 44, y1 - 2]]], 0.9, "#9c7a4e"));
}
function guzmans() {
  const floor = L.sole, room = [FALSE + 4, 412, FRONT, floor], wall = "#a5682c", wx = 484, wy = 424;
  return group(box(FALSE + 4, 413, FRONT - FALSE - 4, floor - 413, wall), strokes(times(7, (i) => [[430 + i * 16, 412], [430 + i * 16, floor]]), 0.9, "#7f4c1d"),
    light(462, 450, [[78, "#b56c20"], [52, "#d08a38"], [28, "#e8ac56"]], room),
    box(wx - 3, wy - 3, 34, 30, "#5b3518"), box(wx, wy, 28, 24, "#1b2c4c"), bars([[[wx + 14, wy], [wx + 14, wy + 24]], [[wx, wy + 12], [wx + 28, wy + 12]]], 1.7, "#5b3518"), facet(P.joined([[6, 5], [21, 8], [9, 18], [24, 19]].map(([u, v]) => P.diamond(wx + u, wy + v, 0.9, 1.2))), "#fff4d6", false),
    bunk(472, 484, 66, "#8c5f77"), bunk(472, 512, 66, "#6f7f8d"), flat([[471, 462], [471, floor]], 3, "#4a2d18"),
    lantern(462, 452), flat([[462, 412], [462, 435]], 1, "#2b2622"), chest(490, floor, 40, 15));
}
// The matching cabinet, swung out from the wall with everything still on its pegs.
function cabinetDoor() {
  const a = [FALSE + 3, 420], b = [FALSE + 37, 411], c = [FALSE + 37, 543], d = [FALSE + 3, L.sole - 1], y = (t, v) => a[1] + (b[1] - a[1]) * t + v * ((d[1] - a[1]) + ((c[1] - b[1]) - (d[1] - a[1])) * t), p = (t, v) => [a[0] + (b[0] - a[0]) * t, y(t, v)];
  return group(plate([b, [b[0] + 8, b[1] + 3], [c[0] + 8, c[1] - 4], c], "#3b2210"), plate([a, b, c, d], "#6e431f"), plate([p(0.12, 0.05), p(0.9, 0.05), p(0.9, 0.95), p(0.12, 0.95)], "#4a2a12"),
    flat([p(0.14, 0.15), p(0.88, 0.15)], 2.6, "#8d5a2c"), facet([p(0.24, 0.17), p(0.5, 0.17), p(0.56, 0.4), p(0.62, 0.74), p(0.18, 0.72), p(0.22, 0.4)], "#8fa7a2"), strokes([[p(0.34, 0.24), p(0.3, 0.68)], [p(0.44, 0.24), p(0.48, 0.7)]], 0.9, "#4f6863"), facet([p(0.62, 0.17), p(0.84, 0.18), p(0.88, 0.52), p(0.62, 0.5)], "#d8c79a"),
    facet(P.circle(...p(0.37, 0.15), 1.9), "#e8c98a"), facet(P.circle(...p(0.73, 0.15), 1.9), "#e8c98a"), facet([p(0.2, 0.93), p(0.2, 0.88), p(0.36, 0.87), p(0.5, 0.92), p(0.5, 0.94)], "#241409"));
}
function cabins(white, both) {
  const y = L.quarter, floor = L.sole;
  return group(white(backCabin(), hidingPlace()), both(guzmans()), white(
    // The deck above them, on beams that are too low for a tall man, and the broad board that closes it.
    box(88, y + 16, FRONT + 8 - 88, 9, "#3a2412"), beams(96, FRONT, y + 15, 11, "#8a5a2e"), plate([[86, y], [558, y], [556, y + 19], [91, y + 19]], C.white), flat([[91, y + 19.4], [556, y + 19.4]], 1, "#8b8a83"),
    // The transom, the sole and the bulkhead with its narrow door.
    plate([[82, y], [96, y], [131, floor + 2], [118, floor + 2]], C.white), flat([[99, y + 19], [130, floor]], 1.4, "#6e553a"), box(FRONT, y + 19, 8, floor - y - 19, "#d8d0bb"), box(120, floor, FRONT + 8 - 120, 4, "#7a5130"),
    plate([[FRONT + 8, 438], [FRONT + 24, 446], [FRONT + 24, floor + 1], [FRONT + 8, floor]], "#8a5c33"), flat([[FRONT + 12, 442], [FRONT + 12, floor]], 0.9, "#4c2f18"), facet(P.circle(FRONT + 20, 492, 1.6), "#e3bf66")));
}
const steps = () => group(times(4, (i) => plate([[566 + i * 11, 500 + 8.6 * (3 - i)], [612, 500 + 8.6 * (3 - i)], [612, 536], [566 + i * 11, 536]], mix("#8a623c", "#3a2817", (3 - i) * 0.2))), times(4, (i) => flat([[565 + i * 11, 500 + 8.6 * (3 - i)], [612, 500 + 8.6 * (3 - i)]], 1.4, "#d3b283")));

// ---- below ----
const plankFloor = (x0, x1, y, tint = "#54402c") => group(box(x0, y, x1 - x0, 6, tint), flat([[x0, y], [x1, y]], 1.2, mix(tint, "#ffe0b0", 0.4)), bars(times(Math.floor((x1 - x0) / 46), (i) => [[x0 + 23 + i * 46, y + 1], [x0 + 23 + i * 46, y + 6]]), 1, "#1d140d"));
function sailLocker() {
  const cloth = ["#98a2a8", "#838f99", "#a9b0b2", "#77838f"];
  const roll = (x, yy, r, i) => group(facet(P.circle(x, yy, r, 14), cloth[i % 4]), pen(times(12, (k) => { const a = k * 0.95, q = r * 0.86 * (1 - k / 13); return [x + Math.cos(a) * q, yy + Math.sin(a) * q]; }), 1.1, { tint: "#3b4650", press: [1, 1] }));
  const long = (x0, x1, yy, r, i) => group(facet([[x0, yy - r], [x1, yy - r + 1], [x1 + r * 0.5, yy], [x1, yy + r - 1], [x0, yy + r], [x0 - r * 0.5, yy]], cloth[i % 4]), shadow([[x0, yy + r], [x1, yy + r - 1], [x1 + r * 0.4, yy + 1], [x0 - r * 0.4, yy + 1]]), strokes(times(3, (k) => { const x = x0 + ((x1 - x0) * (k + 0.6)) / 3.2; return [[x, yy - r], [x + 2, yy + r]]; }), 1.8, "#4c4436"));
  const y = L.locker;
  return group(box(214, 590, 186, y - 590, "#15131a"), box(236, 614, 160, 3.6, "#4d3926"), long(262, 378, 606, 7.6, 0), long(270, 360, 593, 5.6, 1), roll(270, y - 9.6, 9.4, 2), roll(290, y - 9, 9, 3), long(318, 384, y - 8.4, 8.4, 2), long(312, 340, y - 20, 3.4, 1),
    box(396, 588, 7, y - 588, "#59412b"), plate([[403, 593], [424, 588], [424, y + 5], [403, y]], "#6a4a2e"), strokes([[[409, 593], [409, y]], [[416, 591], [416, y + 2]]], 0.9, "#33210f"), bars([[[404, 604], [420, 601]], [[404, y - 12], [420, y - 11]]], 2.4, "#1c1410"));
}
function hold() {
  const y = L.hold, m = (t) => at(MAIN, t);
  const mast = plate([[m(587) - 10, 587], [m(587) + 10, 587], [m(y) + 10, y], [m(y) - 10, y]], "#5d4a34"), post = group(box(754 - TIMBER * 1.08, 508, TIMBER * 2.16, y - 508, "#8a7350"), box(754 - TIMBER * 1.08, 508, 4.4, y - 508, "#4b3c2a"), strokes([[[753.4, 512], [753.8, y - 70]], [[757.6, 540], [757.2, y - 4]]], 0.8, "#5f4d35"));
  const slope = 36 / (y - 502), ladder = group([724, 741].map((x) => flat([[x - 20 * slope, 522], [x - 36, y]], 3, "#6d583c")), bars(times(10, (i) => { const v = 530 + i * 16, x = 724 - (v - 502) * slope; return [[x, v], [x + 17, v]]; }), 2.4, "#8a7150"));
  return group([[872, 0.9], [899, 1]].map(([x, k], i) => cask(x, y, 25 * k, 33 * k, ["#4a3828", "#3d2f23"][i])),
    mast,
    // Moonlight comes down the hatch as far as him.
    plate([[744, 500], [820, 500], [848, y], [716, y]], "#1d2736"), plate([[750, 500], [814, 500], [838, y], [728, y]], "#28354a"), plate([[757, 500], [806, 500], [824, y], [742, y]], "#33435a"), ladder, post, plate(P.ellipse(786, y + 1, 58, 4), "#53647a"), K.place(jose(), 754, y, { scale: 1.08 }));
}
function hatch() {
  const y = 500, m = (t) => at(MAIN, t);
  return group(plate([[m(520) - 10, 520], [m(520) + 10, 520], [m(588) + 10, 588], [m(588) - 10, 588]], "#5d4a34"), plate([[700, H.rail(700) + 3], [850, H.rail(850) + 3], [850, y], [700, y]], "#77838f"), flat([[700, 482], [850, 482]], 0.9, "#56616d"), plate([[700, H.rail(700)], [850, H.rail(850)], [850, H.rail(850) + 4], [700, H.rail(700) + 4]], "#c5cace"), plate([[604, y], [742, y], [742, y + 8], [604, y + 8]], "#b9b3a2"), plate([[820, y], [1130, H.deck(1130)], [1130, H.deck(1130) + 8], [820, y + 8]], "#b9b3a2"), beams(610, 742, y + 8, 14, "#3f3122", 33), box(738, y - 11, 5, 19, "#d9d2bf"), box(818, y - 11, 5, 19, "#d9d2bf"),
    plate([[824, y - 12], [882, y - 17], [883, y - 13], [824, y - 8]], "#9b8f78"));
}
function foreRooms() {
  const y = L.fore, m = (t) => at(FORE, t), lit = "#e88f2c", stove = 1000, wall = 1062;
  const hammock = (x0, x1, yy, sag, cloth, load) => { const mid = (x0 + x1) / 2; return group(strokes([[[x0, yy], [x0 + 12, yy + sag * 0.62]], [[x1, yy], [x1 - 12, yy + sag * 0.62]]], 1.3, "#8d7f63"), load ? facet([[x0 + 14, yy + sag * 0.7], [mid - 14, yy + sag * 0.62], [mid + 10, yy + sag * 0.5], [x1 - 12, yy + sag * 0.7], [mid, yy + sag + 4]], "#5d5148") : null, facet([[x0 + 10, yy + sag * 0.56], [mid, yy + sag * 0.98], [x1 - 10, yy + sag * 0.56], [x1 - 16, yy + sag * 0.96], [mid, yy + sag * 1.36], [x0 + 16, yy + sag * 0.96]], cloth)); };
  return group(box(928, 526, wall - 924, y - 526, "#1b1512"), plate([[wall, 526], [1130, 519], [1144, 522], [1142, 537], [1161, 540], [1160, 557], [1150, 562], [1152, y], [wall, y]], "#13131a"), plate([[m(520) - 9, 520], [m(520) + 9, 520], [m(L.hold) + 9, L.hold], [m(L.hold) - 9, L.hold]], "#5d4a34"),
    // The hearth, burned down for the night.
    light(stove + 20, y - 14, [[50, "#271b14"], [34, "#38261a"]], [932, 566, wall, y]), plate([[stove - 4, y], [stove - 4, y - 27], [stove + 44, y - 27], [stove + 44, y]], "#6b4a3a"), strokes(times(5, (i) => [[stove - 4 + (i % 2) * 6, y - 5 - i * 4.8], [stove + 44, y - 5 - i * 4.8]]), 0.8, "#3b2720"), box(stove + 6, y - 19, 28, 14, "#1a0f0b"), facet(P.flame(stove + 16, y - 4, 9, 11, -1), lit), facet(P.flame(stove + 25, y - 4, 8, 8, 2), lit), bars([[[stove + 9, y - 5], [stove + 31, y - 5]]], 2.4, "#4a2f20"),
    facet([[stove + 9, y - 27], [stove + 6, y - 34], [stove + 10, y - 38.6], [stove + 30, y - 38.6], [stove + 34, y - 34], [stove + 31, y - 27]], "#3a3634"), flat([[stove + 8, y - 37.4], [stove + 32, y - 37.4]], 2, "#6d6660"), bars([[[stove + 3, y - 34], [stove + 8, y - 33]], [[stove + 32, y - 33], [stove + 37, y - 34]]], 1.8, "#6d6660"),
    bars([[[945, 568], [945, 580]], [[958, 568], [958, 576]], [[937, 568], [968, 568]]], 1.6, "#8d7f63"), facet(P.circle(945, 582, 4.2), "#a08c62"), facet(P.circle(958, 578, 3.4), "#7f7256"), cask(976, y, 18, 21, "#6b5236"),
    // A bottle that nobody came back for.
    K.place(bottle(0, 0, "#4f7a5c"), 1052, y - 2.6, { turn: 90, scale: 0.9 }),
    box(wall, 524, 6, y - 524, "#4a3826"), box(1146, 548, 5, y - 548, "#33281e"), hammock(1067, 1147, 550, 21, "#98a0a8", true), hammock(1067, 1147, 574, 16, "#7d8690", false), chest(1084, y, 32, 12, "#4a3524"));
}
function guardedDoor() {
  const y = L.hold, x = 938, t = L.fore + 6, lamp = 1062;
  return group(plate([[930, t], [1156, t], [1130, 650], [1080, y], [930, y]], "#2c2119"), strokes(times(14, (i) => [[978 + i * 11, t], [978 + i * 11, y - Math.max(0, i - 9) * 14]]), 1, "#130e0a"),
    light(lamp, 668, [[66, "#38291d"], [42, "#483524"], [20, "#6a4d31"]], [972, t, 1100, y]), box(x - 4, t, 42, y - t, "#6d4e31"), box(x, t + 4, 34, y - t - 4, "#46321f"), strokes([[[x + 11, t + 4], [x + 11, y]], [[x + 22, t + 4], [x + 22, y]]], 1, "#1c130c"), bars([[[x, t + 15], [x + 28, t + 15]], [[x, y - 17], [x + 28, y - 17]]], 3.4, "#8f8a80"), box(x + 26, 650, 6, 9, "#c8b27a"), facet(P.circle(x + 29, 653.6, 1.3), "#1c130c"),
    lantern(lamp, 676), facet(P.circle(lamp, 657.6, 1.7), "#b9a274"),
    // The stool is empty and the pistols are left on it.
    plate([[982, y - 22], [1014, y - 22], [1014, y - 18], [982, y - 18]], "#a07a4c"), bars([[[986, y - 18], [983, y]], [[1010, y - 18], [1013, y]], [[985, y - 8], [1012, y - 8]]], 2.6, "#7b5b36"), pistol(993, y - 25, 1.55), box(1024, y - 8, 6, 8, "#8f8a80"), pen([[1030, y - 7], [1033, y - 5], [1030, y - 2]], 1.3, { tint: "#8f8a80", press: [1, 1] }));
}
// Under the floor there is only what Chris works out: a broken line, never a firm one.
function keelPlace() {
  const x0 = 494, x1 = 700, y0 = L.hold + 8, y1 = 746, line = [[x0 + 8, y0], [x1 - 14, y0], [x1, y0 + 16], [x1 - 5, y1], [x0 + 3, y1 - 3], [x0, y0 + 12], [x0 + 8, y0]];
  return group(plate([[292, L.hold + 6], [1080, L.hold + 6], ...H.curve(H.floorOf, 292, 984, 14).reverse()], "#0d0c10"),
    // Floor timbers across the keel, with the ballast between them.
    times(24, (i) => 318 + i * 33).filter((x) => x < x0 - 12).map((x) => plate([[x - 4, L.hold + 6], [x + 4, L.hold + 6], [x + 5, H.floorOf(x)], [x - 5, H.floorOf(x)]], "#2a221c")),
    plate([[x0 + 2, y0 + 1], [x1 - 12, y0 + 1], [x1 - 3, y0 + 17], [x1 - 7, y1 - 1], [x0 + 5, y1 - 4], [x0 + 2, y0 + 12]], "#200a08"),
    plate([[x0 + 5, y0 + 4], [x1 - 14, y0 + 4], [x1 - 5, y0 + 18], [x1 - 9, y1 - 3], [x0 + 7, y1 - 5], [x0 + 4, y0 + 14]], "#86200b"), slant([x0 + 8, y0 + 4, x1 - 9, y1 - 5], 7.4, 1.5, "#641607"), K.place(jaime("#ff9a64"), x0 + 1, y1 - 3.4, { scale: 0.985 }), broken(line, 3.4, "#f4552c", 11, 6));
}
function below() {
  const x = 584, y = L.locker, room = [404, 590, 652, y];
  return group(sailLocker(), light(x, y - 10, [[150, "#110f12"], [108, "#1a1514"], [70, "#271d17"], [36, "#3d2c1e"]], room), glow(inRoom(P.circle(x, y - 10, 36, 20), room), C.amber), hold(), foreRooms(), guardedDoor(), keelPlace(),
    plankFloor(222, 636, y), plankFloor(928, 1176, L.fore), plankFloor(292, 1080, L.hold), K.place(ben(), 508, y, { scale: 1.04 }), lantern(x, y));
}
// Three small guns along the white side, and in her rail the locks for the sweeps.
function guns() {
  const port = (x) => { const y = H.rowAt(2)(x) - 1; return group(box(x - 9, y - 9, 18, 17, "#8e8b80"), box(x - 7, y - 7, 14, 13, "#12131a"), facet(P.circle(x, y, 4.8, 14), "#5d6166"), facet(P.circle(x, y, 2.5), "#08080b"), plate([[x - 10, y - 19], [x + 10, y - 19], [x + 9, y - 9.6], [x - 9, y - 9.6]], "#d9d3c2")); };
  const lock = (x) => { const y = H.rail(x) + 1, t = 11; return group(bars([[[x, y], [x, y - 5]]], 2.6, "#d8c8a0"), pen([[x - 4.6, y - t], [x - 4, y - 6.4], [x, y - 4], [x + 4, y - 6.4], [x + 4.6, y - t]], 2.4, { tint: "#d8c8a0", press: [1, 1] })); };
  return group([880, 1000, 1096].map(port), [712, 752, 792, 832, 872, 1034, 1070, 1106, 1142].map(lock));
}
// Three long sweeps, lashed down on their stands in the waist until the wind dies.
function sweeps() {
  const oar = ([x0, y0], [x1, y1], tint) => { const l = Math.hypot(x1 - x0, y1 - y0), [u, v] = [(x1 - x0) / l, (y1 - y0) / l], p = (t, d) => [x0 + u * t - v * d, y0 + v * t + u * d]; return group(plate([p(0, -1.5), p(20, -2), p(l - 66, -1.8), p(l - 54, -4), p(l - 3, -4.6), p(l, -3), p(l, 3), p(l - 3, 4.6), p(l - 54, 4), p(l - 66, 1.8), p(20, 2), p(0, 1.5)], tint), flat([p(l - 60, 0), p(l - 6, 0)], 0.9, "#7b6440")); };
  const stand = (x) => group(bars([[[x, 432], [x, H.rail(x) + 2]]], 4, "#7a5b38"), bars([[[x - 7, 451], [x + 7, 451]]], 3, "#7a5b38"));
  return group([738, 858].map(stand), oar([934, 445], [648, 446], "#cdb688"), oar([650, 438], [936, 437], "#dfcba0"), oar([926, 430.6], [662, 431.4], "#c2aa7b"), strokes([738, 858].flatMap((x) => [[[x - 3, 427], [x - 2, 451]], [[x + 3, 427], [x + 2, 451]]]), 1.6, "#3b3022"));
}
const crew = () => group(K.place(novia(), 180, L.sole, { scale: 1.07 }), K.place(chris(), 291, L.sole, { scale: 1.07 }), K.place(estrellita(), 360, L.sole - 2, { scale: 1.02 }), bag(395, L.sole, 23, 26, "#8a5a2c", true), bag(405, L.sole + 1, 19, 20, "#6d4520", false), heavy(WALL + 0.4, 413.6, FALSE + 1.6, L.sole - 0.6, 3.2));
// The anchor, catted at her bow.
function anchor() {
  const x = 1172, y = 446, iron = "#3a4148";
  return group(flat([[x, y - 24], [x, y + 4]], 1.6, C.rope), bars([[[x - 8, y - 23], [x + 16, y - 28]]], 4.4, "#7a5b38"), pen(K.ring(x, y + 5, 4, 4, 12).concat([[x + 4, y + 5]]), 1.7, { tint: iron, press: [1, 1] }), flat([[x, y + 9], [x, y + 58]], 4.2, iron), bars([[[x - 17, y + 15], [x + 17, y + 15]]], 5, "#8a6a44"),
    pen([[x - 21, y + 42], [x - 14, y + 54], [x, y + 60], [x + 14, y + 54], [x + 21, y + 42]], 4.4, { tint: iron, press: [0.8, 0.8] }), plate([[x - 27, y + 46], [x - 21, y + 35], [x - 14, y + 45]], iron), plate([[x + 27, y + 46], [x + 21, y + 35], [x + 14, y + 45]], iron));
}
// Light from the stern windows lies on the water behind her.
const wake = () => { const rnd = dice(23); return strokes(times(15, (i) => { const y = 412 + i * 12, w = 15 + i * 2.2, x = 84 - i * 1.6 + (y > 534 ? 24 : 0); return [[Math.max(16, x - w * rnd(1.1, 2)), y], [x - rnd(2, 12), y]]; }), 1.9, "#e9b45e"); };
// Far off and later on, the same ship burns, with one man standing on her quarterdeck.
function burning() {
  const x = 1118, y = L.horizon, sky = [0, 0, 1400, y], man = x - 21;
  return group(light(x, y - 15, [[54, "#3f4867"], [35, "#6a5062"], [23, "#96604f"]], sky), strokes([[[x - 7, y - 7], [x - 11, y - 50]], [[x + 10, y - 7], [x + 14, y - 47]]], 1.6, "#1b1311"),
    facet(P.flame(x + 3, y - 7, 20, 37, 5), "#ee9a34"), facet(P.flame(x + 14, y - 7, 12, 23, 4), "#ee9a34"), facet(P.flame(x + 3, y - 7, 10, 23, 2), "#ffdc78"), facet(P.flame(x + 14, y - 7, 5, 11, 2), "#ffdc78"),
    // Low and white, with the same high stern.
    plate([[x - 30, y - 14], [x - 13, y - 13], [x - 12, y - 7.6], [x + 20, y - 7], [x + 33, y - 9.6], [x + 27, y], [x - 24, y]], "#f1ead8"), flat([[x + 30, y - 8.6], [x + 42, y - 14.4]], 1.4, "#c9b48c"), bars([[[x - 26, y - 7.6], [x - 16, y - 7.2]]], 3, "#ef9f3a"),
    strokes([[[man - 1.7, y - 13], [man - 0.6, y - 20]], [[man + 1.9, y - 13], [man + 0.6, y - 20]]], 1.9, "#120d0c"), bars([[[man, y - 18.6], [man, y - 25.4]]], 4, "#120d0c"), facet(P.circle(man, y - 28, 2.1, 10), "#120d0c"),
    strokes([[[x - 17, y + 6], [x + 19, y + 6]], [[x - 9, y + 14], [x + 13, y + 14]], [[x - 7, y + 21], [x + 7, y + 21]]], 1.7, "#ffc766"));
}

// Two tours go through her. The wall lights the white ship with her cabins. The deaths light
// what lies under her deck, the Guzmans' cabin where they began, the wheel, and the fire far off.
function scene({ deaths, wall }) {
  const dead = (...parts) => K.belongs(deaths, ...parts), white = (...parts) => K.belongs(wall, ...parts), both = (...parts) => K.belongs([deaths, wall], ...parts), { dark, open } = H.inside();
  const ship = group(H.seaTop(), dead(burning()), wake(), H.rig(), H.seaCut(), dark, dead(open), hatch(), dead(below(), H.bottom()), white(H.topsides(), guns(), sweeps(), anchor()), cabins(white, both), white(steps(), crew()), both(cabinetDoor(), quarterdeck()), H.waterline());
  return group(H.night(), K.place(ship, 0, L.down));
}

module.exports = { scene };
