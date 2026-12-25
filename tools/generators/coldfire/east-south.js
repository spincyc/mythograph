// The south of "What the Water Shows": the Sea of Dreams, the Wasting and those who cross it, and the crystal palace.
// Citations: When True Night Falls.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./east-water");
const { many } = require("./east-north");
const { DAMIEN } = require("./east-middle");
const { f, flat, l, SHORE, STONE, LAVA, WATER, sunk } = W;
const { group, times, place } = K;
const { strokes } = P;
const { GOLD, STEEL } = C.TINT;

// ---- the Sea of Dreams ----
// Barren granite, edges like knives, mist and moonlight, and a merchantman under white sails (Ch. 33 and 34).
function strait() {
  return group([[1056, 22, 90], [1078, 22, 136], [1098, 18, 72]].map(([x, w, h]) => [flat([[x - w * 0.5, SHORE], [x - w * 0.2, SHORE - h * 0.6], [x, SHORE - h], [x + w * 0.5, SHORE]], "#4a3c56"), flat([[x + w * 0.02, SHORE], [x + w * 0.08, SHORE - h * 0.5], [x, SHORE - h], [x + w * 0.5, SHORE]], "#2c2440")]));
}
function ship(x, y, s, sail = STONE.white) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]);
  return group(strokes([[-10, -46], [6, -54]].map(([a, b]) => at([[a, -6], [a, b]])), 1.8 * s, "#3a251c"), f(at([[-9, -42], [2, -28], [-1, -14], [-9, -12]]), sail), f(at([[7, -50], [22, -30], [18, -14], [7, -12]]), sail), f(at([[7, -50], [22, -30], [18, -14], [14, -13], [16, -30]]), STONE.mid), f(at([[-11, -38], [-22, -14], [-11, -13]]), STONE.pale), f(at([[-26, -9], [24, -9], [30, -12], [24, 0], [-18, 0]]), "#4a2f21"));
}
// Silver faces on the skin of the water, eyes like diamonds, long hair that shines by itself. What they have under it is
// slender arms like a squid's (Ch. 34, pp. 453 to 456).
const SONG = [[1036, 1, 1.02], [1092, -1, 0.92]];
const SINGER = { s: 1, w: [12, 9, 9], woman: true, skin: ["#eef4f4", "#a9bfc6"], hair: "#6fb3b0", sheen: "#c9efe4", style: "straight", face: "soft", eyes: "#ffffff", top: "#8fc4c0", hose: "#8fc4c0", neckWide: 0.8, stands: {} };
function sirens() {
  const over = (part) => ({ structures: part.structures.map((s) => ({ ...s, points: W.within(s.points, 900, 300, 1300, SHORE + 2) })).filter((s) => s.points.length > 2), lines: [] });
  const hair = ([x, d, s]) => times(5, (i) => l([[x - 6 * d * s, SHORE - (20 - i * 2.6) * s], [x - (15 + i) * d * s, SHORE - (15 - i * 2.4) * s], [x - (22 + i * 1.5) * d * s, SHORE - (6 - i) * s], [x - (36 - i * 2.4) * d * s, SHORE]], 4.2 * s, i % 2 ? "#c9efe4" : "#6fb3b0", [0.9, 0.1]));
  return group(SONG.map(hair), SONG.map(([x, d, s]) => over(C.person(SINGER, { x: x - 4 * d, y: SHORE + 82 * s, scale: s, flip: d < 0, light: "moon", from: [0.6, -1], chest: [-2, -82], hands: [[8, -50], [-6, -50]], head: -26, fine: true }))));
}
// Slender arms in a slow wave, thin at the ends.
const arm = (x, dx, h, sway, phase, w) => l(times(9, (i) => [x + (dx * i) / 8 + Math.sin(phase + i * 0.9) * sway * (i / 8), SHORE + 2 + (h * i) / 8]), w, "#8fc4c0", [1, 0.08]);
const under = () => group(SONG.map(([x, d, s], k) => times(7, (i) => arm(x + (i - 3) * 2 * s, (i - 3) * 6.4, (86 + ((i * 37 + k * 13) % 60)) * s, 7 * d, i * 1.7 + k, 4))));

// ---- the Wasting ----
// Black lava in folds, and trees with no leaf, white as bone, that reach out of it like hands (Ch. 37, pp. 489 to 497).
const BONE = { white: "#fbf3e2", mid: "#cbb193", low: "#8fa3a2" };
const lava = () => group(flat([[1112, SHORE], [1118, 470], [1150, 464], [1182, 467], [1214, 463], [1246, 466], [1252, SHORE]], LAVA.black), [[[1122, 473], [1144, 468], [1168, 472]], [[1178, 471], [1204, 467], [1232, 471]]].map((p) => l(p, 2, LAVA.pale, [0.2, 0.2])));
function tree(x, y, s, d = 1, tint = BONE.white, thin = 0.86) {
  const g = (p, w) => l(p.map(([a, b]) => [x + a * s * d, y + b * s]), w * s * thin, tint, [1, 0.22]);
  return group(g([[0, 2], [-3, -34], [3, -66], [-2, -100]], 11), g([[1, -58], [16, -82], [14, -112], [22, -136]], 6.4), g([[-1, -84], [-14, -106], [-12, -132], [-19, -152]], 6), g([[-1, -92], [3, -120], [0, -142], [5, -164]], 6), g([[14, -92], [28, -106], [32, -126]], 4), g([[0, -48], [-18, -66], [-22, -92]], 5), g([[-12, -112], [-26, -124], [-30, -142]], 3.6));
}
const TREES = [[1112, 468, 1.06, -1], [1152, 467, 1.36, 1], [1196, 467, 1.5, -1], [1240, 467, 1.18, 1]], REAR = [[1132, 466, 1.0, 1], [1174, 466, 1.16, 1], [1222, 466, 1.24, -1]];
const woods = () => group(REAR.map((t) => tree(...t, "#9d8296", 0.7)), TREES.map((t) => tree(...t)));
// Three and a girl. Damien has the lantern, a pack and his sword, Hesseth her ears free and the girl by the hand; Tarrant
// carries nothing (Ch. 37, pp. 494 to 496).
const pack = (x, y, s) => group(f([[-9, -14], [6, -16], [8, 10], [-10, 12]].map(([a, b]) => [x + a * s, y + b * s]), "#5b4332"), f(K.ring(x - 1 * s, y - 18 * s, 10 * s, 4.6 * s, 10), "#b09468"));
const FOUR = {
  damien: { x: 1220, y: 469, scale: 1.02, light: "lamp", from: [1, -0.2], hip: [2, -48], chest: [7, -82], feet: [[17, -4], [-15, -5]], hands: [[27, -62], [2, -54]], head: 2, hold: { far: "lantern" } },
  tarrant: { x: 1180, y: 469, scale: 1.02, light: "lamp", from: [1, -0.4], feet: [[12, -4], [-11, -4]], hands: [[11, -46], [-7, -46]], head: -2 },
  hesseth: { x: 1146, y: 470, scale: 1.0, light: "lamp", from: [1, -0.4], feet: [[13, -4], [-12, -4]], hands: [[17, -52], [-19, -46]], head: 0 },
  jenseny: { x: 1117, y: 471, scale: 1.0, light: "lamp", from: [1, -0.4], feet: [[10, -4], [-9, -4]], hands: [[14, -66], [-3, -52]], head: 2 },
};
const walkers = () => group(C.person("jenseny-kierstaad", FOUR.jenseny), C.person("hesseth", { ...FOUR.hesseth, state: "wound" }), C.person("gerald-tarrant", { ...FOUR.tarrant, state: "silk" }), pack(1211, 398, 1.1), C.person(DAMIEN, FOUR.damien));
// What the trees hide: whole skeletons among the trunks, and roots that go into whoever sleeps there (Ch. 37 and 38).
// So each tree stands on an arm of bones, and the hand at the end of it is open.
function hand(x, s, d, turn) {
  const g = (p, w, press = [1, 0.8]) => l(p, w, BONE.low, press), knob = (a, b, r) => flat(P.circle(a, b, r, 7), BONE.low), fingers = [[-22, 34, 22, 15, 11], [-9, 40, 26, 17, 12], [3, 41, 27, 18, 12], [14, 38, 24, 16, 11]];
  const bony = group(g([[-4, 0], [-7, 40], [-5, 92]], 5), g([[4, 0], [8, 42], [5, 92]], 5), knob(-5, 93, 4.6), knob(5, 93, 4.6), [[-7, 101], [0, 102], [7, 101], [-3, 108], [5, 108]].map(([a, b]) => knob(a, b, 3.6)),
    fingers.map(([lean, a, b, c, e], i) => { const at = K.rad(90 - lean), from = [-8 + i * 5.4, 111], pts = [from]; [a, b, c, e].forEach((n, j) => { const q = pts.at(-1), t = at - (j * lean) / 420; pts.push([q[0] + Math.cos(t) * n * 0.62, q[1] + Math.sin(t) * n * 0.62]); }); return pts.slice(1).map((q, j) => [g([pts[j], [(pts[j][0] + q[0]) / 2, (pts[j][1] + q[1]) / 2], q], 4 - j * 0.5, [0.8, 0.8]), knob(...q, 2.6 - j * 0.4)]); }),
    g([[-8, 104], [-20, 112], [-28, 124]], 4), knob(-28, 124, 2.4), g([[-28, 124], [-33, 134], [-35, 146]], 3.2));
  return place(bony, x, SHORE + 2, { scale: s, flip: d < 0, turn });
}
const bones = () => group(hand(1112, 0.98, 1, 7), hand(1152, 1.2, -1, 2), hand(1196, 1.3, 1, -2), hand(1238, 0.94, 1, 5));

// ---- where Hesseth fell ----
// Walls of black crystal, a white tree laid across for a bridge and split, and far down a flash of every color (Ch. 39, pp. 531 to 535).
const RAINBOW = ["#d2503c", "#ee9a3a", "#f5dc78", "#6fae6a", "#4f8fb8", "#7a5aa0"];
const chasm = () => group(flat([[1242, SHORE], [1246, 462], [1252, 454], [1257, 468], [1258, SHORE]], LAVA.dark), flat([[1271, SHORE], [1272, 466], [1278, 452], [1284, 462], [1288, SHORE]], LAVA.dark), l([[1234, 452], [1250, 453], [1261, 464]], 5, BONE.white, [1, 0.3]), l([[1290, 450], [1278, 453], [1269, 466]], 5, BONE.white, [1, 0.3]));
const deep = () => group(flat([[1257, SHORE], [1272, SHORE], [1275, 540], [1270, 640], [1265, 740], [1260, 640], [1255, 540]], "#050809"), RAINBOW.map((t, i) => { const u = i - 2.5; return flat([[1265 + u * 0.4, 706], [1265 + u * 3.6 - 1.4, 604 + Math.abs(u) * 7], [1265 + u * 4.6, 556 + Math.abs(u) * 14], [1265 + u * 3.6 + 1.6, 604 + Math.abs(u) * 7]], t); }));

// ---- the crystal palace ----
// Towers of black crystal like mirrors, wide ones and slender spines, their tips sharp (Ch. 42, p. 561). At sundown the last
// gold stands on the points like flames on glass candles (Ch. 43, p. 566).
const TOWERS = [[1298, 11, 236, -3], [1374, 12, 216, 5], [1314, 15, 306, -2], [1359, 15, 288, 4], [1337, 20, 392, 0]];
function palace(sunken) {
  const g = sunken ? ["#101a24", "#1c3440", "#3a6b74", "#7fb0b0", "#8fc4c0"] : ["#0d0b14", "#2d2549", "#8478b4", "#e0a08a", GOLD.light];
  return group(TOWERS.map(([x, w, h, t]) => { const top = SHORE - h, at = (u, v) => [x + w * u + t * v, SHORE - (h - w * 2.6) * v]; return [flat([[x - w, SHORE], at(-0.86, 1), [x + t, top], at(0.86, 0.98), [x + w, SHORE]], g[0]), flat([[x - w, SHORE], at(-0.86, 1), [x + t, top], at(-0.2, 0.95), [x - w * 0.34, SHORE]], g[2]), flat([at(-0.2, 0.95), [x + t, top], at(0.34, 0.92), [x + w * 0.16, SHORE], [x - w * 0.34, SHORE]], g[1]),
    flat([at(-0.98, 0.5), at(-0.88, 0.84), at(-0.32, 0.72), at(-0.4, 0.42)], g[3]), flat([at(0.3, 0.62), at(0.33, 0.8), at(0.84, 0.7), at(0.86, 0.56)], g[1]), flat([[x - w * 0.36 + t, top + w * 1.1], [x + t, top], [x + w * 0.22 + t, top + w * 1.3]], g[4])]; }));
}
// The outline of all five together.
const PALACE = [[1287, 416], [1386, 416], [1384, 296], [1379, 262], [1374, 266], [1363, 190], [1355, 211], [1337, 86], [1322, 186], [1312, 172], [1301, 256], [1295, 242], [1288, 296]];
const HALL = [[1286, SHORE], [1286, 408], [1300, 388], [1337, 374], [1370, 388], [1382, 408], [1382, SHORE]], INNER = [[1292, SHORE - 6], [1292, 412], [1304, 396], [1337, 383], [1366, 396], [1376, 412], [1376, SHORE - 6]];
// He has taken his captain's body for his own, and she has made him believe that she will be the next. She binds him with
// the light that only she can weave (Ch. 46, p. 601; Ch. 47, pp. 609 to 612).
const HER = { x: 1306, y: SHORE - 8, scale: 0.88, light: "lamp", from: [1, -0.6], hands: [[20, -74], [16, -80]], head: -14, fine: false };
const her = () => C.person("jenseny-kierstaad", HER);
function hall() {
  const loop = (cy, r, t, from, to) => l(K.arc(1357, cy, r, r * 0.34, from, to, 16), 2.4, t, [0.6, 0.6]), flow = (i, t) => l(K.smooth([[1321, 419], [1329, 408 + i * 2.6], [1339, 414 + i * 2.6], [1346, 422 + i * 5]], 5), 2.4, t, [0.4, 0.9]);
  return group(flat(HALL, "#0d0b14"), flat(INNER, "#3b3266"), flat([[1312, SHORE - 6], [1306, 414], [1332, 390], [1358, 412], [1356, SHORE - 6]], "#6a5d9a"),
    C.person("katassah", { x: 1357, y: SHORE - 8, scale: 0.74, flip: true, light: "lamp", from: [-0.6, -0.8], hands: [[15, -56], [10, -50]], head: 14, fine: false }), her(),
    RAINBOW.map((t, i) => [flow(i, t), loop(420 + i * 5, 17 + (i % 3), t, 20, 190)]));
}
// The Prince's own body, in glass, deep under the ground: swollen, grown over, small fish about it (Ch. 47, pp. 610 and 611).
// The book never says where, so it hangs in the reflection and in no room of the house.
function tank() {
  const b = SHORE - 8, V = { glass: "#5fae96", in: "#2f7a68", body: "#10302c", weed: "#7fb56a", pale: "#a9d9b0" }, x = 1348, at = (p) => p.map(([u, v]) => [x + u, b + v]);
  return group(flat(at([[-25, 0], [-25, -86], [25, -86], [25, 0]]), V.glass), flat(at([[-21, -4], [-21, -82], [21, -82], [21, -4]]), V.in),
    f(at([[-5, -58], [-14, -54], [-19, -40], [-20, -26], [-16, -25], [-14, -38], [-12, -44], [-13, -30], [-10, -18], [-12, -7], [-4, -7], [-1, -18], [3, -7], [11, -7], [10, -18], [13, -32], [12, -44], [15, -40], [17, -30], [20, -32], [18, -46], [12, -55], [5, -58]]), V.body), f(K.ring(x, b - 66, 7.4, 8.8, 10), V.body),
    strokes([[[-18, -5], [-19, -24]], [[-15, -5], [-13, -20]], [[17, -5], [19, -26]], [[14, -5], [12, -18]], [[-4, -44], [-9, -34]], [[5, -52], [9, -42]], [[2, -30], [-3, -20]], [[-2, -72], [-8, -79]], [[3, -73], [8, -80]]].map(at), 3, V.weed), many([[-7, -48], [4, -38], [-5, -26], [6, -24]].map(([u, v]) => K.ring(x + u, b + v, 2.6, 1.8, 6)), V.pale),
    many([[14, -70, 1], [-14, -64, -1], [15, -16, -1]].map(([u, v, d]) => at([[u - 3 * d, v], [u, v - 2], [u + 3 * d, v], [u + 5 * d, v - 2], [u + 5 * d, v + 2], [u, v + 2]])), STEEL.light));
}

const below = () => group(sunk(strait(), 0.34), under(), sunk(palace(true), 0.72), W.deeper(PALACE, 540), deep());
const vault = () => sunk(group(flat(HALL, "#0b161b"), flat(INNER, "#17303a"), tank(), her()), 1);
const mirrored = () => sunk(walkers(), 0.62);

module.exports = { strait, ship, sirens, lava, woods, walkers, mirrored, bones, chasm, palace, hall, below, tank: vault };
