// The Voice in the Empty City: the buildings that he names from the hill (u0026 ¶29–30), each in its true direction, "clear and little".
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, dice } = K;
const V = require("./dead-london-view");

const face = (pts, tint) => P.facet(pts, tint, false), many = (rings, tint) => K.shape(P.joined(rings), "facet", tint);
const place = (x0, y0, sx, sy = sx) => { const q = (x, y) => [Math.round((x0 + x * sx) * 10) / 10, Math.round((y0 - y * sy) * 10) / 10]; return { q, poly: (list, tint) => face(list.map((p) => q(...p)), tint), box: (a, b, c, d, tint) => face([q(a, c), q(a, d), q(b, d), q(b, c)], tint), rows: (list, tint) => many(list.map(([a, b, c, d]) => [q(a, c), q(a, d), q(b, d), q(b, c)]), tint) }; };
const arch = (cx, w, lo, hi) => [[cx - w, lo], [cx - w, hi - w], [cx - w * 0.6, hi - w * 0.3], [cx, hi], [cx + w * 0.6, hi - w * 0.3], [cx + w, hi - w], [cx + w, lo]];

// St. Paul's: dark against the sunrise, and in its western side a huge gaping hole. One looks at it from the north-west: the front with
// the two towers is turned to us, the long body goes away to the left.
function paul() {
  const { poly, box, rows } = place(98, 350, 0.92, 1.1), D = "#4b4a5e", M = "#5f5c6c", E = "#777079", G = "#f2cd8d", W = "#ffeec2";
  const dome = (r, x, y, k) => times(13, (i) => { const a = Math.PI - (Math.PI * i) / 12; return [x + Math.cos(a) * r, y + Math.sin(a) * k]; });
  return group(
    // The dome on its ring of columns, the lantern and the cross.
    box(-54, -8, 30, 52, M), box(-54, -49, 30, 52, G), box(-55, -7, 51, 54, E), box(-52, -10, 54, 74, D), rows(times(9, (i) => [-51 + i * 4.7, -49 + i * 4.7, 55, 71]), E), rows([[-52, -50, 54, 74], [-47.4, -45.6, 55, 71]], G), box(-54, -8, 72, 76, M), box(-54, -44, 72, 76, G),
    box(-47, -15, 76, 82, D), poly([...dome(17.5, -31, 81, 25)], D), poly([[-48.5, 81], [-47.4, 90], [-43, 98.5], [-37, 104], [-33, 106], [-38.5, 100], [-42.5, 92], [-43.6, 81]], G), poly([[-43.6, 81], [-42.5, 92], [-38.5, 100], [-33, 106], [-36, 98], [-38.5, 90], [-39, 81]], E),
    box(-34.6, -27.4, 105, 116, M), box(-34.6, -32.6, 105, 116, G), poly([[-35.5, 116], [-31, 123], [-26.5, 116]], M), box(-31.7, -30.3, 122, 131, D), box(-34, -28, 126.4, 128, D),
    // The hole: the light of the sunrise comes through the broken ribs.
    poly([[-23, 60], [-25.5, 66], [-22, 71], [-26.5, 77], [-23.5, 83], [-27, 88], [-23, 91], [-23.6, 97], [-18.6, 99], [-14.8, 93.5], [-12.6, 86], [-12, 79], [-8.6, 75], [-10.6, 68], [-9, 62], [-14, 58], [-17.6, 61]], "#2f2c3c"), poly([[-20.4, 63], [-22.6, 67], [-19.4, 72], [-23.4, 77.6], [-20.6, 83], [-23.8, 87.4], [-19.8, 91], [-19.8, 95], [-17.4, 95.6], [-15.4, 90], [-13.8, 84], [-13.6, 78], [-11, 74.6], [-12.6, 68.6], [-11.4, 63.6], [-14.4, 61.4], [-17.4, 64.4]], W),
    poly([[-19.6, 63.6], [-18.4, 74], [-18.8, 84], [-20, 91], [-18.6, 91.4], [-17.2, 84], [-16.8, 74], [-18.2, 64]], "#3a3647"), poly([[-23, 77], [-17, 78.4], [-13.4, 77.6], [-13.4, 79.4], [-17, 80], [-22, 79]], "#3a3647"),
    // The long body, and the front with its two towers.
    poly([[-76, 0], [-76, 29], [-64, 31], [0, 36], [0, 0]], M), poly([[-76, 0], [-76, 29], [-70, 30], [-70, 0]], G), rows(times(8, (i) => [-64 + i * 8, -61 + i * 8, 6, 15]), D), rows(times(8, (i) => [-64 + i * 8, -61 + i * 8, 20, 27]), D),
    box(0, 53, 0, 36, D), poly([[12, 36], [27, 46], [42, 36]], M), rows(times(5, (i) => [15 + i * 5.4, 17 + i * 5.4, 3, 18]), E), rows(times(5, (i) => [15 + i * 5.4, 17 + i * 5.4, 21, 34]), E),
    ...[0, 41].map((x) => group(box(x, x + 12, 0, 54, D), box(x, x + 2.6, 0, 54, G), box(x + 4, x + 8.6, 41, 51, "#33313f"), box(x + 1.4, x + 10.6, 54, 64, M), box(x + 1.4, x + 3.4, 54, 64, G), poly([[x + 1.4, 64], [x + 3, 70], [x + 6, 77], [x + 9, 70], [x + 10.6, 64]], D))));
}
// The Houses of Parliament and the Abbey: what is left of them stands up jagged in the haze.
function westminster() {
  const { poly, rows } = place(458, 349, 0.86, 0.98), A = "#8a96a0", B = "#a3abaf", G = "#ecdcb8", H = "#737f8c";
  return group(
    poly([[-52, 0], [-52, 13], [-47, 17], [-44, 12], [-38, 20], [-33, 15], [-28, 24], [-22, 14], [-12, 18], [-6, 11], [2, 16], [10, 9], [16, 14], [26, 12], [31, 19], [36, 11], [46, 15], [52, 6], [54, 0]], B),
    // The clock tower, broken off below its face; the great tower with one corner standing.
    poly([[-40, 0], [-40, 46], [-38, 52], [-36, 47], [-34, 58], [-32, 50], [-30, 43], [-30, 0]], A), poly([[-40, 0], [-40, 46], [-38, 52], [-37.4, 45], [-37.4, 0]], G),
    poly([[24, 0], [24, 57], [26, 66], [28, 58], [31, 49], [35, 44], [37, 34], [41, 37], [42, 28], [42, 0]], A), poly([[24, 0], [24, 57], [26, 66], [27, 58], [27.2, 0]], G), poly([[32, 20], [32, 30], [34, 33], [36, 30], [36, 20]], H), poly([[31, 5], [31, 14], [33.6, 17], [36, 14], [36, 5]], H),
    poly([[-22, 0], [-22, 14], [-20, 26], [-17, 21], [-14, 30], [-12, 18], [-9, 0]], H), poly([[-22, 0], [-22, 14], [-20, 26], [-19.4, 14], [-19.6, 0]], G),
    rows([[-6, -3.6, 3, 9], [0, 2.4, 3, 9], [6, 8.4, 3, 8], [12, 14.4, 3, 10], [18, 20.4, 3, 9]], H));
}
// The Langham Hotel: a great pale block with a tower at the corner.
function langham() {
  const { poly, box, rows } = place(497, 394, 0.92, 1), L = "#fbe6b4", M = "#d9b98d", D = "#a78e80", R = "#7d7479";
  return group(poly([[-30, 0], [-30, 33], [-9, 34], [-9, 0]], L), box(-9, 28, 0, 33, M), poly([[-31, 33], [-28, 41], [-10, 42], [-9, 34]], "#c3a07c"), poly([[-9, 33], [-9, 42], [25, 41], [29, 33]], R),
    rows([4, 12, 20, 27].flatMap((y) => times(4, (i) => [-27 + i * 4.6, -25 + i * 4.6, y, y + 4])), D), rows([4, 12, 20, 27].flatMap((y) => times(7, (i) => [-1 + i * 4.1, 1 + i * 4.1, y, y + 4])), D),
    box(-13, -2, 0, 45, M), box(-13, -9.6, 0, 45, L), poly([[-13.6, 45], [-11.4, 53], [-7.6, 57], [-3.6, 53], [-1.4, 45]], R), poly([[-13.6, 45], [-11.4, 53], [-7.6, 57], [-10, 50], [-10.6, 45]], "#e8c795"));
}
// The dome of the Albert Hall, the Imperial Institute with its tower, and the tall white houses of the Brompton Road.
function kensington() {
  const a = place(1068, 361, 0.9, 1), b = place(1027, 354, 0.76, 1), c = place(888, 352, 0.95, 1);
  const dome = (x, y, r, k) => times(11, (i) => { const t = Math.PI - (Math.PI * i) / 10; return [x + Math.cos(t) * r, y + Math.sin(t) * k]; });
  return group(
    ...[[-34, 11, 17, 0], [-22, 10, 21, 1], [-11, 12, 18, 0], [2, 11, 23, 1], [14, 12, 19, 0], [27, 9, 16, 1]].map(([x, w, h, k]) => group(c.box(x, x + w, 0, h, k ? "#fff1cd" : "#ffe6b4"), c.box(x + w * 0.62, x + w, 0, h, "#cdb596"), c.poly([[x, h], [x + 1.6, h + 3.6], [x + w - 1.6, h + 3.6], [x + w, h]], "#9b8d88"))),
    b.box(-27, 27, 0, 13, "#e2c496"), b.box(-27, -19, 0, 18, "#fdeabd"), b.box(19, 27, 0, 18, "#d3b48c"), b.poly([[-28, 18], [-23, 25], [-18, 18]], "#8b8386"), b.poly([[18, 18], [23, 25], [28, 18]], "#8b8386"), b.poly([[-19, 13], [-17, 17], [17, 17], [19, 13]], "#8f8587"), b.box(-4.6, 4.6, 0, 42, "#d3b48c"), b.box(-4.6, -1.4, 0, 42, "#fff1cd"), b.box(-5.4, 5.4, 41, 44, "#ecd3a4"), b.poly([[-4.6, 44], [-3.8, 50], [0, 57], [3.8, 50], [4.6, 44]], "#8f9d97"), b.poly([[-4.6, 44], [-3.8, 50], [0, 57], [-1.4, 50], [-1.6, 44]], "#dfe3cd"),
    a.poly([[-23, 0], [-23, 16], [23, 16], [23, 0]], "#c98d6c"), a.poly([[-23, 0], [-23, 16], [-11, 16.6], [-11, 0]], "#f0c08c"), a.poly([[-24, 16], [-24, 18.4], [24, 18.4], [24, 16]], "#f8dcaa"), a.poly(dome(0, 18.4, 20, 11), "#93a0a2"), a.poly([[-20, 18.4], [-18.6, 22.6], [-14, 26.4], [-6, 29], [0, 29.4], [-7, 25.6], [-10, 18.4]], "#f3efdc"));
}
// Church towers and spires over the roofs. Which churches they are the book does not say.
function spires(from, to) {
  const r = dice(19), list = [[640, 398, 1], [700, 392, 0.9], [604, 412, 1.1], [842, 402, 1], [930, 408, 1], [1000, 398, 0.9], [1108, 392, 0.9], [1192, 398, 1], [1262, 384, 0.8], [1330, 384, 0.8], [230, 398, 0.9], [36, 404, 1], [756, 376, 0.7], [560, 378, 0.7], [414, 382, 0.7], [1150, 372, 0.7]];
  return group(list.filter(([, y]) => y >= from && y < to).map(([x, y, k]) => { const w = 3.1 * k, h = r(15, 21) * k, t = h * r(0.9, 1.5), wide = r() < 0.3; return group(face([[x - w, y], [x - w, y - h], [x + w, y - h], [x + w, y]], "#a18d86"), face([[x - w, y], [x - w, y - h], [x - w * 0.1, y - h], [x - w * 0.1, y]], "#f6d9a4"), wide ? face([[x - w, y - h], [x - w, y - h - 3], [x - w * 0.4, y - h - 1], [x + w * 0.4, y - h - 1], [x + w, y - h - 3], [x + w, y - h]], "#b59f92") : group(face([[x - w * 1.1, y - h], [x, y - h - t], [x + w * 1.1, y - h]], "#7f7680"), face([[x - w * 1.1, y - h], [x, y - h - t], [x - w * 0.1, y - h]], "#eccb98"))); }));
}
// The black ruins of Albert Terrace, towards the sun, and behind them the splintered spire of the church (u0026 ¶29).
function ruins() {
  const { poly, rows } = place(0, 640, 1, 1), B = "#2e2a33", M = "#48404a", G = "#e3a763";
  const tower = [[7, 40], [7, 118], [10, 122], [12, 150], [14.6, 171], [16, 158], [18.4, 164], [19.6, 141], [22, 146], [23, 124], [27, 121], [27, 40]];
  return group(poly(tower, "#5c5059"), poly([[7, 40], [7, 118], [10, 122], [12, 150], [14.6, 171], [14.4, 140], [12.4, 118], [12, 40]], "#f0bd78"), poly([[16, 96], [16, 107], [18.4, 111], [21, 107], [21, 96]], B),
    poly([[-6, 0], [-6, 66], [4, 72], [10, 60], [16, 64], [21, 52], [27, 57], [33, 74], [40, 78], [44, 63], [52, 60], [55, 48], [62, 52], [70, 58], [73, 40], [80, 34], [84, 16], [92, 12], [96, 0]], B),
    poly([[33, 0], [33, 74], [35.4, 75.4], [35.4, 0]], G), poly([[62, 0], [62, 52], [64, 53.4], [64, 0]], G), poly([[-6, 63], [-6, 66], [4, 72], [10, 60], [4, 67]], G),
    rows([[0, 5, 40, 52], [9, 14, 38, 49], [0, 5, 18, 30], [9, 14, 18, 30], [21, 26, 20, 32], [21, 26, 38, 46]], "#d9c08e"), rows([[40, 45, 42, 55], [48.6, 53, 40, 50], [40, 45, 18, 30], [48.6, 53, 18, 30], [67.4, 71, 26, 36]], "#c9ab7a"), poly([[-6, 34], [30, 32], [30, 35], [-6, 37]], M), poly([[36, 34], [60, 32], [60, 35], [36, 37]], M));
}
module.exports = { paul, westminster, langham, kensington, spires, ruins, place };
