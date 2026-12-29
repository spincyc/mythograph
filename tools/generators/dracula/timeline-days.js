// The small scenes of the ring, each beside its own day. A man is 21 units high in them, as beside
// the fifty boxes.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { black } = require("./cast-light");
const { warm } = require("./timeline-sky");
const { f, flat, line, glow, box, many, arch, halo, kept } = require("./castle-stone");
const { boxes, heap, W, H } = require("./timeline-boxes");
const Y = require("./timeline-way");
const M = require("./timeline-small");
const { group, dice, times, place } = K;
const { man, HAVE, nag, spine, rider, wagon, wheel } = M;

const RED = "#c8202c", LAMP = "#ffcf7a";
const spot = (day, d = 0) => Y.beside(day, d);
const tilt = (day) => { const { dir } = Y.along((day - Y.FIRST) * Y.DAY); return (Math.atan2(dir[1], dir[0]) * 180) / Math.PI; };

// ---- May and June ----
// The calèche with four black horses at the castle gate, "driven by a tall man" with red eyes (Ch. 1).
function caleche() {
  const left = { flip: true };
  return place(group(
    many([[-44, -2.4], [-66, -2.4]].map(([a, b]) => nag(a, b, 17, left)), "#07080c"), many([[-40, 0], [-62, 0]].map(([a, b]) => nag(a, b, 17, left)), "#10131b"), many([[-40, 0], [-62, 0]].map(([a, b]) => spine(a, b, 17, left)), "#93a5b8"),
    line([[-34, -11], [-16, -9]], 1.2, "#2b211b", [1, 1]), f([[-18, -18], [-14, -6], [16, -5], [22, -10], [23, -20], [16, -14], [4, -12], [-6, -14]], "#18202d"), line([[-18, -18], [-6, -14], [4, -12], [16, -14], [23, -20]], 1.4, "#93a5b8", [0.8, 0.8]), wheel(-10, -5, 5), wheel(13, -6.4, 6.4),
    man("jonathan", { state: "guest", pose: "sit", x: 10, y: -7, h: 20, flip: true }), man("count", { state: "driver", pose: "sit", x: -10, y: -12, h: 23, flip: true, hat: "#07080c" }), many([P.diamond(-12, -27.2, 0.8)], "#ff5a4a"),
  ), 1328, 219, { turn: -21 });
}
// 24 May: three men ask Lucy, one after the other (Ch. 5).
function suitors() {
  const [x, y] = [1266, 402];
  return group(glow(P.ellipse(x - 4, y - 14, 58, 25, 22), "#ffe3a0"), glow(P.ellipse(x - 4, y - 12, 44, 18, 22), "#ffe3a0"),
    man("lucy", { state: "day", x: x - 46, y: y - 7, h: 24, light: "day", from: [1, -0.6] }),
    man("seward", { state: "doctor", x: x + 4, y: y - 1, h: 25, flip: true, light: "day", from: [-1, -0.6], extra: (p) => flat([[p.hands[0][0] - 3, p.hands[0][1]], [p.hands[0][0] + 13, p.hands[0][1] + 1], [p.hands[0][0] + 11, p.hands[0][1] + 13], [p.hands[0][0] - 1, p.hands[0][1] + 12]], "#1b1a1f") }), man("quincey", { state: "bowie", x: x + 19, y, h: 26, flip: true, light: "day", from: [-1, -0.6] }), man("arthur", { state: "lord", x: x + 36, y: y + 2, h: 26, flip: true, light: "day", from: [-1, -0.6] }));
}
// 17 June: two leiter-wagons, each with eight horses, and a Slovak at the head of each team (Ch. 4).
// They come up with empty boxes, so they go against the year.
// "at the head of each pair a Slovak, with his wide hat", in dirty sheepskin and high boots, with a staff.
const slovaks = (xs, y) => { const all = (p) => xs.map((x) => p.map(([a, b]) => [x + a, y + b])); return group(many(all([[-1, -13], [2.6, -13], [3.4, -6], [3.8, 0], [1.6, 0], [1.2, -5], [-0.6, 0], [-3, 0], [-1.8, -6]]), "#c9bea6"), many(all([[-2, -17], [2.4, -17], [3.4, -8], [-2.4, -8]]), "#e6dcc4"), many([...all([[-2.4, -4], [-0.6, -4], [-0.4, 0], [-3, 0]]), ...all([[1.4, -4], [3.2, -4], [4, 0], [1.6, 0]]), ...all([[-4, -20.4], [4.6, -20.8], [2.4, -21.8], [2, -24], [-1.6, -24], [-1.8, -21.6]])], "#15110f"), many(all([[-1.4, -20.6], [2, -20.8], [2.4, -18.4], [0.4, -17], [-1.2, -17.6]]), "#b98a68"), many(all([[4.8, -21], [5.7, -21], [6.1, 0.4], [5.2, 0.4]]), "#86603c")); };
function team(x, y, turn, flip) {
  const pairs = times(4, (i) => 56 + i * 21);
  return place(group(wagon({ x: 0, y: 0, load: boxes(heap(-29, -10, [4, 3], { w: 14.2, h: 7, gap: 0.4 }), "full", { w: 14.2, h: 7, plain: true }), flip: true }),
    many(pairs.map((a) => nag(a + 4, -2.4, 16)), "#1d1613"), many(pairs.map((a) => nag(a, 0.6, 16)), "#4a392d"), many(pairs.map((a) => spine(a, 0.6, 16)), "#a58d78"), line([[40, -9], [126, -9]], 0.9, "#16100c", [1, 1]),
    slovaks(pairs.map((a) => a + 11.5), 1.4)), x, y, { turn, flip });
}
// 30 June: "the crack of whips", and the wheels go down the rocky way with the boxes (Ch. 4).
// 1 May, 8:35 in the evening: the train from Munich, far off under the mountains (Ch. 1).
function munich() {
  const [x, y] = [1346, 197], D = "#0b111a";
  return group(line([[1336, y + 0.4], [1394, y + 0.4]], 1.2, "#5c6d82", [1, 1]), f(P.ellipse(x + 10, y - 13, 7, 2.4, 10), "#6f849a"), flat([[x, y - 1], [x, y - 6], [x + 3, y - 6], [x + 3, y - 10], [x + 5, y - 10], [x + 5, y - 6], [x + 8, y - 6], [x + 8, y - 9.4], [x + 14, y - 9.4], [x + 14, y - 1]], D), many(times(2, (i) => box(x + 15.4 + i * 16, y - 9, 15, 7.4)), D), many([box(x + 9.6, y - 7.8, 3, 3), ...times(8, (i) => box(x + 17 + (i >> 2) * 16 + (i % 4) * 3.3, y - 7.2, 2.2, 3))], LAMP), many([P.diamond(x - 0.6, y - 4, 1.4)], "#fff1c8"));
}
const load = () => place(group(wagon({ x: 0, y: 0, load: boxes(heap(-27, -10, [2, 2, 1])) }), many([nag(-60, -2.4, 17, { flip: true }), nag(-82, -2.4, 17, { flip: true })], "#1d1613"), many([nag(-56, 0.6, 17, { flip: true }), nag(-78, 0.6, 17, { flip: true })], "#4a392d"), many([spine(-56, 0.6, 17, { flip: true }), spine(-78, 0.6, 17, { flip: true })], "#a58d78"), man("szgany", { x: -98, y: 1, h: 21, flip: true, pose: "walk", extra: HAVE.whip })), 1262, 793, { turn: -23, scale: 0.8 });
const wagons = () => group(team(1220, 516, -13, false), team(1312, 623, 14, true));

// ---- the ship ----
// Nine men sail. The ship is painted as she comes in at Whitby, and on her deck stand those of whom
// the log tells: the tall thin man, the mate as he leaps, and the captain at the wheel (Ch. 7).
function deckhands(show, ship) {
  const s = ship.scale || 0.8, at = (x, y) => [ship.x + x * s, ship.y + y * s], [cx, cy] = at(78, -60), [tx, ty] = at(-150, -69), [mx, my] = at(-62, -58), [ax, ay] = at(184, -66);
  // Olgaren sees him come up at the stern, and the mate sees him in the bows, looking out.
  // He is already iron-grey in his box on 30 June (Ch. 4).
  const tall = (x, y) => group(man("count", { state: "box", x, y, h: 25, flip: true }), many([P.diamond(x - 2.4, y - 22.6, 0.8)], "#ff5a4a"));
  return group(
    show("ev-tall-man-aboard", tall(ax, ay), tall(tx, ty)),
    show("ev-mate-overboard", place(man("mate", { state: "flannels", h: 34, pose: "leap", flip: true }), mx, my, { turn: -34 })),
    // The wheel stands on its post, and his hands are tied to it.
    show("ev-captain-at-wheel", group([13, 8].map((r) => glow(P.circle(cx - 6, cy - 13, r + 6, 14), LAMP)), man("captain", { state: "wheel", x: cx + 5, y: cy, h: 24, pose: "tied", flip: true, light: "lamp", from: [-1, -0.2] }), flat(box(cx - 8, cy - 9, 3, 9), "#5d3621"), P.pen([...P.circle(cx - 6.4, cy - 14, 7, 14), P.circle(cx - 6.4, cy - 14, 7, 14)[0]], 1.7, { tint: "#a9743f", press: [1, 1] }), many(times(4, (i) => { const a = (Math.PI * i) / 4 + 0.2, c = Math.cos(a) * 9.4, q = Math.sin(a) * 9.4; return [[cx - 6.4 - c - q * 0.05, cy - 14 - q + c * 0.05], [cx - 6.4 + c - q * 0.05, cy - 14 + q + c * 0.05], [cx - 6.4 + c + q * 0.05, cy - 14 + q - c * 0.05], [cx - 6.4 - c + q * 0.05, cy - 14 - q - c * 0.05]]; }), "#a9743f"))),
  );
}
// "an immense dog sprang up on deck from below" and jumps from the bow on to the sand (Ch. 7).
const hound = () => place(f([[-22, -8], [-34, -12], [-30, -7], [-24, -3], [-32, 6], [-38, 12], [-32, 11], [-22, 4], [-10, 2], [2, 3], [10, 8], [20, 14], [26, 13], [16, 6], [14, 2], [28, 8], [35, 6], [22, -2], [20, -7], [28, -9], [36, -6], [37, -10], [31, -15], [25, -19], [24, -24], [20, -18], [12, -14], [-6, -11]], "#07080c"), 416, 822, { scale: 0.58, flip: true, turn: 22 });

// ---- England ----
// 17 August: by goods train from Whitby to King’s Cross (Ch. 8).
function goodsTrain() {
  const [x, y] = [180, 874], D = "#0b111a", truck = (i) => box(x + 52 + i * 33, y - 19, 30, 14);
  return place(group(
    [[8, -40, 9], [26, -48, 12], [50, -52, 14], [80, -54, 15]].map(([a, b, r]) => f(P.ellipse(x + a, y + b, r * 1.3, r * 0.62, 10), "#8ea1b5")),
    f([[x - 6, y - 5], [x - 6, y - 18], [x + 22, y - 18], [x + 22, y - 27], [x + 42, y - 27], [x + 42, y - 5]], D, false), flat([[x - 1, y - 18], [x, y - 30], [x - 3, y - 33], [x + 8, y - 33], [x + 5, y - 30], [x + 6, y - 18]], D), flat(box(x + 27, y - 24, 9, 8), LAMP), line([[x - 6, y - 17], [x + 21, y - 17]], 1.4, "#93a5b8", [0.8, 0.8]), many([P.diamond(x - 7, y - 12, 2.6)], "#fff1c8"),
    many(times(5, truck), D), many(times(5, (i) => box(x + 52 + i * 33, y - 19, 30, 1.8)), "#93a5b8"), many(times(5, (i) => box(x + 66 + i * 33, y - 16, 1.4, 10)), "#46586f"), many([...times(3, (i) => [x + 3 + i * 14, 5]), ...times(10, (i) => [x + 58 + (i >> 1) * 33 + (i % 2) * 18, 3.4])].map(([a, r]) => P.circle(a, y - r, r, 9)), "#5c6d82"),
  ), 0, 0);
}
// 24 August: the hospital of Saint Joseph and Ste. Mary in Buda-Pesth, and a wedding at a bedside (Ch. 9).
function wedding() {
  const [x, y] = [22, 940], h = 30;
  return group(flat([[x - 6, y + 3], [x - 6, y - 50], [x + 34, y - 66], [x + 86, y - 66], [x + 86, y + 3]], "#0f1825"), flat(box(x, y - 46, 82, 46), "#4a3a34"), halo(x + 46, y - 30, 20, LAMP, 3), flat(box(x, y - 3, 82, 3), "#2a1d1c"),
    flat(box(x + 70, y - 38, 1.8, 11), "#f6ead2"), flat(box(x + 66, y - 35, 10, 1.8), "#f6ead2"),
    man("jonathan", { state: "london", pose: "sit", x: x + 18, y: y - 6, h, light: "lamp", from: [1, -0.4], coat: "#efe8d8" }), flat([[x + 2, y - 16], [x + 38, y - 14], [x + 39, y - 2], [x + 2, y - 2]], "#fbf5e8"), flat([[x + 2, y - 9], [x + 39, y - 8], [x + 39, y - 2], [x + 2, y - 2]], "#cdbda6"), many([box(x + 1, y - 28, 2.4, 28), box(x + 38, y - 17, 2.4, 17)], "#7a4a2c"),
    man("mina", { state: "whitby", x: x + 50, y: y - 1, h: 32, flip: true, light: "lamp", from: [-1, -0.4] }), man("mina", { state: "whitby", x: x + 72, y: y - 1, h: 32, flip: true, light: "lamp", from: [-1, -0.4], coat: "#15161c", legs: "#15161c" }), f([[x + 68.4, y - 32], [x + 71, y - 34.6], [x + 75.4, y - 33], [x + 78, y - 22], [x + 73.4, y - 21.6], [x + 72, y - 27]], "#15161c"), f([[x + 68.2, y - 31.6], [x + 69.8, y - 33.6], [x + 72, y - 33], [x + 72.4, y - 25.6], [x + 70, y - 25]], "#f6f2ea"), f([[x + 68, y - 31], [x + 70.8, y - 31.4], [x + 71, y - 27.6], [x + 68.8, y - 27.2]], "#e6bfa4"));
}
// 22 September, in Piccadilly: "It is the man himself!" (Ch. 13). He is young again and has a pointed beard.
function piccadilly() {
  return group(C.person("count", { state: "piccadilly", x: 437, y: 561, scale: 0.46, flip: true, light: "none" }), man("jonathan", { state: "london", x: 396, y: 612, h: 33, light: "day", from: [1, -0.5], pose: "point" }), man("mina", { state: "typist", x: 383, y: 615, h: 31, light: "day", from: [1, -0.5] }));
}
// 1 October before dawn: five men in the old chapel, the rats, and Arthur’s three terriers (Ch. 19).
// They stand before the boxes and count them, each in front of the middle of one.
function carfax([x, y]) {
  const rnd = dice(5), rat = (a, b, k) => [[a - 3.4 * k, b], [a - 2 * k, b - 2.2 * k], [a + 1 * k, b - 2.4 * k], [a + 3.4 * k, b - 0.6 * k], [a + 3 * k, b], [a + 1, b]], men = [["jonathan", "london", 142], ["quincey", "bowie", 168], ["vanhelsing", "bag", 190], ["seward", "doctor", 201], ["arthur", "whistle", 222]];
  const dog = [[-6, -4.6], [-7.6, -7.4], [-6.4, -7.4], [-5, -5.6], [3, -5.6], [4.4, -9], [5.6, -8.6], [6.6, -7.6], [8.6, -6.6], [8, -5.4], [6, -5], [5, -3], [5.4, 0], [4, 0], [3.4, -2.6], [-3.4, -2.6], [-4.4, 0], [-5.8, 0], [-5.4, -2.6]];
  return group(kept(group([30, 20].map((r) => glow(P.circle(x + 180, y - 16, r + 4, 16), LAMP))), box(x + 128, y - 60, 108, 60)), men.map(([n, state, a], i) => man(n, { state, x: x + a, y: y + 1, h: 24, light: "lamp", from: [i < 2 ? 1 : -1, -0.4], flip: i !== 0 && i !== 2, pose: i === 0 || i === 3 ? "lantern" : "stand", extra: i === 0 || i === 3 ? HAVE.lantern : undefined })),
    many(times(17, () => rat(x + 38 + rnd(0, 76), y + 1 - rnd(0, 1.4), rnd(0.8, 1.1))), "#07080c"),
    many([72, 101, 122].map((a) => dog.map(([p, q]) => [x + a - p * 0.94, y + 0.4 + q * 0.94])), "#e9e0cc"));
}
// 3 October, about five in the afternoon: he drives the last box to the wharf himself, tall and thin, in
// black, with a hat of straw "which suit not him or the time". A mist lies round the ship (Ch. 24).
function wharf() {
  const y = 356;
  return group(f([[174, y + 4], [173, 338], [182, 326], [204, 320], [232, 324], [250, 334], [257, 348], [256, y + 4]], "#40536b"), f([[174, y + 4], [176, 348], [198, 342], [226, 345], [254, 350], [256, y + 4]], "#7286a0"), flat(box(173, y, 84, 3), "#2b3a4e"), many([box(176, y - 7, 4, 8), box(250, y - 7, 4, 8)], "#0f1825"),
    flat(nag(237, y, 17), "#1a1512"), flat(spine(237, y, 17), "#8a7464"), line([[212, y - 6.4], [240, y - 9]], 1.4, "#4a392d", [1, 1]), flat(box(181, y - 6.6, 32, 1.8), "#4a392d"), boxes([[183, y - 6.6]], "black"),
    man("count", { state: "docks", x: 209, y: y - 6, h: 30, pose: "sit", hat: "#d9c27a" }), line([[217, y - 17.6], [238, y - 15.6]], 0.8, "#c9a779", [1, 1]), wheel(197, y - 4.4, 4.6));
}

// ---- the last ship and the train ----
// The Czarina Catherine goes home in a fog that travels with her (Ch. 24, 26). One box is in her hold.
function czarina() {
  const [x, y] = [582, 300], hullT = "#2a374a", sail = "#8da0b4", pale = "#d3dde7", s = (pts, t) => f(pts.map(([a, b]) => [x + a, y + b]), t), l = (a, b, w, t = "#1a2433") => line([[x + a[0], y + a[1]], [x + b[0], y + b[1]]], w, t, [1, 0.8]);
  const sheet = (m, y0, y1, w0, w1) => { const b = (y0 - y1) * 0.22; return [s([[m - w0, y1], [m + w0, y1], [m + w0 + b, (y0 + y1) / 2], [m + w1, y0], [m, y0 - b * 0.6], [m - w1, y0], [m - w1 * 0.8 + b, (y0 + y1) / 2]], sail), s([[m + w0 * 0.2, y1], [m + w0, y1], [m + w0 + b, (y0 + y1) / 2], [m + w1, y0], [m + w1 * 0.3, y0 - b * 0.6]], pale)]; };
  return group(
    l([-46, -24], [-46, -112], 2), l([2, -24], [2, -124], 2.2), l([48, -24], [48, -108], 2), l([74, -28], [104, -42], 2.4),
    [[-46, 0], [2, 1], [48, 0]].map(([m, k]) => group(sheet(m, -34, -60, 17, 20), sheet(m, -63, -86, 14, 17), sheet(m, -88, -105 - k * 8, 10, 14))), s([[50, -98], [102, -42], [66, -36]], sail), s([[-50, -84], [-78, -36], [-50, -34]], sail),
    s([[-84, -34], [-78, -26], [-30, -21], [30, -21], [72, -28], [90, -34], [80, -14], [66, 2], [-66, 2], [-78, -14]], hullT), P.pen([[-84, -34], [-78, -26], [-30, -21], [30, -21], [72, -28], [90, -34]].map(([a, b]) => [x + a, y + b]), 1.8, { tint: pale, press: [0.7, 0.7] }),
    // Her side is open too, and the hold is empty round the one box.
    s([[-46, -16], [48, -16], [46, -1], [-44, -1]], "#c3cfda"), boxes([[x - 11, y - 1.4]], "black", { w: 24, h: 10 }));
}
// 12 to 15 October: all six go by train, faster than the ship (Ch. 25).
function express() {
  const [x, y] = [430, 298], D = "#0b111a";
  return group([[1, -23, 5], [-12, -25, 7], [-30, -26, 8]].map(([a, b, r]) => f(P.ellipse(x + a, y + b, r * 1.5, r * 0.6, 10), "#6f849a")), flat([[x + 14, y - 3], [x + 14, y - 12], [x - 4, y - 12], [x - 4, y - 18], [x - 16, y - 18], [x - 16, y - 3]], D), flat(box(x + 6, y - 19, 4, 8), D), many([P.diamond(x + 15, y - 8, 2)], "#fff1c8"),
    many(times(2, (i) => box(x - 48 - i * 31, y - 17, 29, 14)), D), many(times(2, (i) => box(x - 48 - i * 31, y - 17, 29, 1.5)), "#8ea1b5"), many([...times(8, (i) => box(x - 45 - (i >> 2) * 31 + (i % 4) * 6.4, y - 14, 4.4, 5)), box(x - 13, y - 15, 5, 5)], LAMP), many(times(7, (i) => P.circle(x + 10 - i * 12.6, y - 2, 2, 8)), "#5c6d82"));
}
// 28 October: Galatz on the Danube, with its domes and its lamps (Ch. 26).
function galatz() {
  const x = 700, y = 290, D = "#121a27", dome = (a, w, h) => [[x + a - w, y], [x + a - w, y - h], [x + a - w * 1.1, y - h - w * 0.7], [x + a - w * 0.5, y - h - w * 1.6], [x + a, y - h - w * 2.5], [x + a + w * 0.5, y - h - w * 1.6], [x + a + w * 1.1, y - h - w * 0.7], [x + a + w, y - h], [x + a + w, y]];
  return group(flat([[x - 46, y], [x - 46, y - 18], [x - 36, y - 26], [x - 26, y - 18], [x - 20, y - 18], [x - 20, y - 24], [x + 26, y - 22], [x + 36, y - 30], [x + 46, y - 22], [x + 52, y - 16], [x + 52, y]], D), many([dome(-6, 8, 24), dome(11, 5, 22), dome(-22, 4.4, 20)], D), many([box(x - 6.6, y - 52, 1.2, 8), box(x - 8.6, y - 50, 5.2, 1.2)], "#c9a24a"), many([[-40, 12], [-32, 14], [-9, 14], [-3, 14], [20, 14], [28, 13], [37, 18], [44, 11]].map(([a, b]) => box(x + a, y - b, 3, 4.6)), LAMP));
}

// ---- November ----
// 5 November: the gipsies dash from the river, all round one leiter-wagon (Ch. 27).
function dash() {
  const g = { light: "sunset", from: [1, -0.4] };
  return group(rider("szgany", { ...g, x: 772, y: 286, tint: "#15100f", glint: "#a0583f", tall: 17, h: 19 }), rider("szgany", { ...g, x: 850, y: 280, tint: "#15100f", glint: "#a0583f", tall: 17, h: 19 }),
    place(group(wagon({ x: 0, y: 0, load: boxes([[-14, -13]], "black", { w: 30, h: 12 }), flip: true, tint: "#2b1c17", glint: "#b5684a" }), flat(nag(53, 0, 18, { gait: "gallop" }), "#15100f"), flat(spine(53, 0, 18, { gait: "gallop" }), "#a0583f")), 804, 288, { turn: -3, scale: 0.86 }), rider("szgany", { ...g, x: 788, y: 291, tint: "#1c1413", glint: "#b5684a", tall: 17, h: 19 }));
}
// 6 November: the box lies in the snow. Jonathan’s Kukri goes through the throat and Quincey’s bowie
// knife into the heart, and the gipsies’ leader points at the sun (Ch. 27).
function sunset() {
  const [x, y] = [930, 278], g = { light: "sunset", from: [0.6, -0.8], fine: false };
  return group(C.person("quincey", { ...g, state: "furs", x: x + 32, y: y - 5, scale: 0.44, pose: "strike", flip: true, hold: ["bowie", null], hands: [[19, -92], [6, -100]] }),
    C.person("count", { state: "november", x: x + 1, y: y - 12, scale: 0.44, pose: "lie", light: "none", fine: true }), flat([[x - 24, y - 14], [x + 24, y - 16], [x + 22, y - 2], [x - 22, y]], "#07080c"), warm(line([[x - 24, y - 14], [x + 24, y - 16]], 1.8, RED, [1, 1]), 4), many([[[x - 15, y - 11], [x - 13, y - 5], [x - 8, y - 5], [x - 6, y - 11], [x - 8.6, y - 7], [x - 12.4, y - 7]], [[x + 6, y - 12], [x + 8, y - 6], [x + 13, y - 6], [x + 15, y - 12], [x + 12.4, y - 8], [x + 8.6, y - 8]]], "#5d1a20"),
    C.person("jonathan", { ...g, state: "hunter", x: x - 32, y: y + 1, scale: 0.44, pose: "strike", hold: ["kukri", null], hands: [[19, -92], [6, -100]] }));
}

module.exports = { munich, load, caleche, suitors, wagons, deckhands, hound, goodsTrain, wedding, piccadilly, carfax, wharf, czarina, express, galatz, dash, sunset, spot, tilt };
