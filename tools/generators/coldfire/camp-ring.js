// The first camp, seen from the west and a little above: drop pods in a circle, a fence of logs round them, and every lamp
// lit (Nightborn, Ch. 4, 10, 13 and 18). The gate and its field are on the right, which is south, the quarantine pod, the
// graves and the last tents on the left. Pods and tents are cut open where something happens in them.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const N = require("./camp-night");
const F = require("./camp-people");
const { group, times, dice, place } = K;
const { f, flat, l } = N;
const { LAMP } = C.TINT;
const { glow } = P;

const X = 742, Y = 740, RX = 370, RY = 92;
const on = (deg, k = 1) => [X + Math.cos(K.rad(deg)) * RX * k, Y - Math.sin(K.rad(deg)) * RY * k];
const many = (rings, t) => rings.length > 0 && flat(P.joined(rings), t);

// ---- light on the ground ----
const ground = () => group([[1.16, 1.22, "#1f1c2c"], [1.05, 1.07, "#382724"], [0.93, 0.92, "#46302a"], [0.78, 0.74, "#553a29"]].map(([a, b, t]) => f(P.ellipse(X, Y, RX * a, RY * b, 26), t)), [[640, 788, 150, 28], [1010, 790, 120, 24]].map(([x, y, a, b]) => group(f(P.ellipse(x, y, a, b, 18), "#7d5529"), f(P.ellipse(x, y, a * 0.7, b * 0.66, 16), "#a87436"))));

// ---- the fence ----
const log = (x, y, w, h) => [[x - w / 2, y], [x - w / 2, y - h + 3], [x, y - h - 2.4], [x + w / 2, y - h + 3], [x + w / 2, y]];
function farFence() { const all = []; for (let a = 10; a <= 172; a += 2.1) { const [x, y] = on(a); all.push(log(x, y, Math.max(4, RX * K.rad(2.1) * Math.sin(K.rad(a)) + 0.4), 42 + 2.4 * Math.sin(a * 2.7))); } return group(many(all.filter((_, i) => i % 2), "#4a3223"), many(all.filter((_, i) => i % 2 === 0), "#654529")); }
// The near side is dark, and the light comes through the gaps between its logs (Ch. 18). Before the gate it is left out,
// so that one sees who stands there.
const [NEAR0, NEAR1] = [205, 311];
function nearFence() {
  const h = 27, arc = times(30, (i) => on(NEAR0 + (i / 29) * (NEAR1 - NEAR0))), all = [];
  for (let a = NEAR0; a <= NEAR1; a += 1.7) { const [x, y] = on(a); all.push(log(x, y + 1, Math.max(3, RX * K.rad(1.7) * Math.abs(Math.sin(K.rad(a))) - 2.4), h + 2.2 * Math.sin(a * 3.1))); }
  return group(flat([...arc, ...arc.slice().reverse().map(([x, y]) => [x, y - h + 7])], "#f0ab48"), many(all, "#120e16"));
}

// ---- lamps ----
const lampAt = (pts, r = 1) => group([17, 10].map((k) => pts.map(([x, y]) => glow(P.circle(x, y, k * r, 9), LAMP.light))), many(pts.map(([x, y]) => P.circle(x, y, 4 * r, 7)), "#ffefb8"));
const farLamps = () => lampAt([18, 32, 46, 60, 74, 88, 102, 116, 130, 144, 158, 170].map((a) => { const [x, y] = on(a); return [x, y - 48]; }), 1.15);
// One on each post of the gate, and one on the roof of the pod where nobody wants the dark.
const postLamps = () => lampAt([[GATE[0] - 31, GATE[1] - 112], [GATE[0] + 25, GATE[1] - 102], [424, 658]], 1.3);
const nearLamps = () => lampAt([206, 219, 235, 247, 258, 271, 284, 297].map((a) => { const [x, y] = on(a); return [x, y - 33]; }), 1.3);

// ---- pods ----
const SHELL = { out: "#a69d98", dark: "#575363", edge: "#e2d8ca" };
const hullOf = (w, h) => [[-0.5, 0], [-0.53, -0.16], [-0.46, -0.58], [-0.3, -0.9], [0, -1], [0.3, -0.9], [0.46, -0.58], [0.53, -0.16], [0.5, 0]].map(([a, b]) => [a * w, b * h]);
const WARM = ["#5f3a1e", "#8e5a28", "#c4853a", "#efb95e"];
// A pod cut open, about the middle of its floor. back is what stands behind the light, inside what stands in it.
function pod(x, y, w, h, inside, { tones = WARM, lamp = [0, -0.5] } = {}) {
  const inner = hullOf(w * 0.88, h * 0.92).map(([a, b]) => [a, b - 2]), part = (list) => list.map(([a, b]) => [a * w, b * h]);
  return place(group(flat(part([[-0.4, 0], [-0.44, 0.06], [0.44, 0.06], [0.4, 0]]), "#1d1a25"), f(hullOf(w, h), SHELL.out), f(part([[0.12, -0.97], [0.3, -0.9], [0.46, -0.58], [0.53, -0.16], [0.5, 0], [0.42, 0], [0.42, -0.4], [0.3, -0.78]]), SHELL.dark), f(inner, tones[0]),
    [0.98, 0.7, 0.42].map((k, i) => f(C.inside(P.ellipse(lamp[0] * w, lamp[1] * h, w * 0.44 * k, h * 0.5 * k, 16), inner), tones[i + 1])), inside, l([[-0.5, -0.02], [-0.525, -0.18], [-0.455, -0.58], [-0.29, -0.9], [0, -0.995]].map(([a, b]) => [a * w, b * h]), 2.4, SHELL.edge, [0.7, 0.4])), x, y);
}
const shut = (x, y, w, h) => place(group(f(hullOf(w, h), "#5b5660"), f([[-0.5, 0], [-0.53, -0.16], [-0.46, -0.58], [-0.3, -0.9], [0, -1], [-0.14, -0.84], [-0.24, -0.5], [-0.26, 0]].map(([a, b]) => [a * w, b * h]), "#8d8580"), f([[0.04, 0], [0.04, -0.5], [0.3, -0.5], [0.32, 0]].map(([a, b]) => [a * w, b * h]), "#2c2934")), x, y);

// Jeff in the quarantine pod, every lamp lit but one (Ch. 8 and 13).
function jeff() {
  const lamps = [[-42, -30], [-44, -8], [-32, -56], [-16, -74], [6, -80], [26, -70], [40, -50], [47, -26], [-26, -30], [-34, -4]], off = [34, -34];
  return pod(424, 768, 122, 104, group(lampAt(lamps, 0.74), l([[34, -50], [34, -38]], 1.2, "#3a2418", [1, 1]), f([[29.6, -38], [38.4, -38], [40, -26], [28, -26]], "#2b1c1a"),
    flat([[-22, -12], [30, -12], [30, -7], [-22, -7]], "#6a5348"), [-18, 24].map((d) => flat(K.box(d, -8, 3, 8), "#3a2820")), F.one("jeff", { x: -4, y: -11, scale: 0.78, hip: [0, -9], chest: [3, -37], feet: [[19, -4], [14, -4]], hands: [[23, -27], [21, -24]], head: 34, from: [-0.6, -1] })), { tones: ["#a86f2c", "#dca045", "#f5cb70", "#ffe9ae"] });
}
const tent = (x, y, w, h, tint, ...more) => place(group(f([[-w / 2, 0], [-w * 0.41, -h * 0.5], [0, -h], [w * 0.41, -h * 0.5], [w / 2, 0]], tint), f([[0, -h], [-w * 0.41, -h * 0.5], [-w / 2, 0], [-w * 0.2, 0]], K.shade(tint, 0.6)), more), x, y);
// The tent where Wayne died, and the one that was closed again over Faren.
const waste = () => tent(510, 706, 76, 62, "#69705c", f([[-11, 0], [-7, -26], [0, -36], [7, -26], [11, 0]], "#1a0d2a"));
const faren = () => group(tent(600, 688, 64, 54, "#9a6a4c", l([[0, -51], [3, -2]], 2, "#33211c")), lampAt([[626, 660]], 0.62));
// Cargo pods end to end, with sleepers on two shelves (Ch. 10).
function longhouse() {
  const x = 700, y = 682, w = 124, h = 54, tones = ["#7a5a68", "#5f7382", "#8a7550", "#6d7a5e"], faces = ["#d9ac86", "#6b4632", "#e8cdb0", "#a87650"];
  return group(flat(K.box(x, y - h, w, h), "#6a6d78"), flat(K.box(x, y - h, w, 4), "#a7a6a6"), flat(K.box(x + 5, y - h + 7, w - 10, h - 9), "#9a6229"), f(P.ellipse(x + w / 2, y - h * 0.5, w * 0.4, h * 0.36, 16), "#cf8f3c"), [0, 1].map((r) => flat(K.box(x + 5, y - 4 - r * 23, w - 10, 3), "#3f281a")),
    [0, 1].map((r) => times(3, (i) => place(group(f([[-15, 0], [-14, -8], [-4, -11], [8, -9], [14, -3], [15, 0]], tones[(i + r) % 4]), f(P.circle(-16, -5, 4.4, 8), faces[(i + r * 2) % 4]), f([[-20, -5], [-19, -10], [-15, -10], [-13, -7]], "#2a1c18")), x + 28 + i * 35, y - 4 - r * 23))));
}
// The long table in the mess tent, and the people who fall back from it (Ch. 15).
function mess() {
  const x = 652, y = 804, away = (dx, flip, look, lean, own) => F.one(look, { x: x + dx, y: y - 3, scale: 0.66, flip, from: [0, -1], hip: [-2, -51], chest: [lean, -79], feet: [[12, -4], [-9, -5]], hands: [[20, -72], [16, -84]], head: -22, open: [1, 1], ...own });
  return group(flat([[x - 104, y], [x - 100, y - 72], [x + 100, y - 72], [x + 104, y]], "#5f3f27"), f(P.ellipse(x, y - 36, 92, 33, 18), "#9a6630"), f(P.ellipse(x, y - 34, 60, 26, 16), "#cf8f3c"),
    [-103, 99].map((d) => flat(K.box(x + d, y - 74, 4, 74), "#3f281a")), away(-74, false, F.plain({ top: "#7f8c78" }), -9), away(-44, false, "woman", -8), away(72, true, F.plain({ top: "#6f8696", hair: "#16131a" }), -9), away(44, true, F.plain({ top: "#9c8558", skin: ["#8a5a3e", "#5b3827"], hair: "#17120f" }), -8),
    F.one("tom", { x, y: y - 14, scale: 0.66, hip: [0, -52], chest: [-3, -82], feet: [[7, -4], [-7, -4]], hands: [[17, -92], [-15, -94]], elbows: [-1, 1], open: [1, 1], head: -34, from: [0, -1] }),
    flat([[x - 88, y - 24], [x + 88, y - 24], [x + 93, y - 18], [x - 93, y - 18]], "#dcb27a"), [-80, -28, 26, 77].map((d) => flat(K.box(x + d, y - 18, 3.4, 17), "#5d3d22")), many([-60, -22, 20, 62].map((d) => [[x + d - 6, y - 26], [x + d + 6, y - 26], [x + d + 4, y - 23], [x + d - 4, y - 23]]), "#f2e4c4"),
    f([[x - 122, y - 64], [x - 74, y - 86], [x, y - 96], [x + 74, y - 86], [x + 122, y - 64], [x + 62, y - 73], [x, y - 78], [x - 62, y - 73]], "#7b8070"), l([[x - 116, y - 66], [x - 74, y - 85], [x, y - 95], [x + 74, y - 85], [x + 116, y - 66]], 2.2, "#b5b39c", [0.6, 0.6]));
}
// Sally Chang as she slept, on her right side, under a blanket. In this pod the light is cold (Ch. 16).
const sally = () => pod(872, 712, 118, 78, group(f([[-44, -1], [-42, -8], [42, -8], [46, -1]], "#52647f"), F.one("sally", { x: 6, y: -7, scale: 0.72, pose: "lie", hands: [[-22, -9], [-14, -9]], light: "moon", from: [0, -1] }), f([[-14, -7], [-10, -17], [6, -20], [26, -18], [42, -12], [44, -7]], "#b9cbdc"), f([[-45, -1], [-43, -7], [43, -7], [47, -1]], "#52647f"), l([[-12, -15], [6, -19.4], [28, -17], [42, -11]], 2, "#f2fbff", [0.5, 0.3])), { tones: ["#2f3d5a", "#43597c", "#648099", "#8fb0c4"] });
// Leo Case in the smallest pod, his arms round what he takes for his son, and Lise in the door with a chair (Ch. 10 and 11).
function first() {
  const chair = group(P.strokes([[[-9, -4], [-9, -30]], [[9, -4], [9, -30]], [[-10, -28], [10, -28]], [[-10, -18], [10, -18]], [[-9, -5], [-13, 11]], [[9, -5], [13, 11]]], 4, "#3a2116"), flat([[-11, -7], [11, -7], [13, -2], [-13, -2]], "#6d4326"));
  return pod(990, 742, 116, 96, group(C.person("leon-case", { x: -14, y: -4, scale: 0.72, fine: false, light: "lamp", from: [0.3, -1], hip: [-3, -27], chest: [2, -57], feet: [[14, -4], [-22, -5]], turn: [0, 150], hands: [[22, -92], [-10, -92]], elbows: [-1, 1], open: [1, 1], head: -34 }), F.one("lise", { x: 36, y: -4, scale: 0.7, flip: true, from: [1, -0.6], feet: [[12, -4], [-12, -5]], chest: [3, -81], hands: [[8, -100], [-3, -100]], head: -6 }), place(chair, 34, -66, { scale: 0.72, turn: -24 })));
}
// The clinic is shut. Nobody dies there.
const clinic = () => shut(796, 742, 78, 54);
// Two stones with flowers, across from the pod where Jeff is (Ch. 8 and 14).
const graves = () => group([[490, 770, 1.15], [512, 777, 1.2]].map(([x, y, s]) => place(group(f([[-8, 0], [-8, -13], [-4, -18], [4, -18], [8, -13], [8, 0]], "#8d8c94"), f([[-8, 0], [-8, -13], [-4, -18], [-1, -18], [-3, -12], [-3, 0]], "#55525f"), many([[-7, -1], [-2, 0], [5, -1]].map(([a, b]) => P.circle(a, b, 2, 6)), "#e8c9d2")), x, y, { scale: s })));

// ---- the gate and the field ----
const GATE = [1108, 748];
function gate() {
  const [x, y] = GATE;
  return group(flat([[x - 26, y - 6], [x - 26, y - 92], [x + 20, y - 86], [x + 20, y + 14]], "#6b4629"), P.strokes(times(4, (i) => [[x - 17 + i * 9.4, y - 90 + i * 1.3], [x - 17 + i * 9.4, y - 2 + i * 4]]), 2, "#35211a"), flat([[x - 27, y - 50], [x + 22, y - 42], [x + 22, y - 33], [x - 27, y - 41]], "#a8763f"), flat(log(x - 31, y - 4, 10, 102), "#8a5f38"), flat(log(x + 25, y + 18, 11, 114), "#7a5230"));
}
// Angie's ward: black lines on a plaque, gone over in her blood, which has dried (Ch. 16, 19 and 22).
const ward = () => place(group(flat([[-14, -18], [14, -19], [15, 18], [-13, 19]], "#d3b487"), P.strokes([[[-7, -11], [7, 11]], [[7, -11], [-7, 11]], [[-9, 0], [9, -1]], [[0, -14], [0, 14]], [[-7, -11], [7, -11]], [[-7, 11], [7, 11]]], 2.6, "#5a1f18")), GATE[0] - 49, GATE[1] - 67);
// Three kinds of people from behind, turned a little to the right: body, face and hair.
const KINDS = [
  [[[-13, 0], [-14, -40], [-12, -62], [-7, -70], [-3, -73], [3, -73], [9, -68], [12, -58], [11, -34], [10, 0]], [[2, -90], [6, -87], [6.6, -83], [9, -79], [7, -75], [3, -72], [-2, -73]], [[-4, -73], [-7.6, -80], [-6.6, -89], [0, -94], [5.6, -91], [6, -86], [2, -84], [0, -76]]],
  [[[-11, 0], [-13, -20], [-8, -44], [-10, -58], [-5, -67], [3, -68], [8, -62], [9, -50], [7, -42], [12, -18], [11, 0]], [[2, -84], [6, -81], [6.4, -77], [8.6, -74], [6.6, -70], [2, -67], [-1, -70]], [[-10, -48], [-10, -66], [-8, -82], [-1, -89], [5.6, -86], [6.4, -80], [2, -78], [1, -68], [-1, -54]]],
  [[[-15, 0], [-18, -36], [-17, -62], [-10, -74], [-3, -78], [5, -77], [13, -71], [17, -58], [24, -50], [23, -43], [10, -46], [13, -30], [12, 0]], [[1, -96], [6, -93], [7, -88], [9, -84], [8, -76], [2, -74], [-3, -78]], [[-6, -80], [-8, -88], [-5, -97], [2, -100], [6, -97], [6, -93], [0, -91], [-2, -82]]],
];
// Everybody has come and nobody knows why. They look to the right, where he stands. The first three stand behind the last
// posts of the fence, so no boot may come lower than its foot.
function crowd() {
  const rnd = dice(12), line = (n, x, step, y, s) => times(n, (i) => ({ kind: [0, 1, 2, 1, 0, 2, 0, 1][(i + (s > 0.6 ? 3 : 0)) % 8], tone: (i * 2 + (s > 0.6 ? 1 : 0)) % 3, x: x + i * step + rnd(-3, 3), y: y + (i % 2) * 5, s: s + rnd(-0.03, 0.03) }));
  const row = (list, bodies, faces, hairs) => group([bodies, faces, hairs].map((tints, part) => tints.map((t, k) => many(list.filter((p) => p.tone % tints.length === k).map(({ kind, x, y, s }) => KINDS[kind][part].map(([a, b]) => [x + a * s, y + b * s])), t))));
  return group(row(line(8, 796, 17, 782, 0.56), ["#4d3a38", "#46465a", "#5a4a34"], ["#a87a58", "#7a5038"], ["#2a1d1e", "#5b3a26"]), row(line(8, 786, 18, 806, 0.62), ["#33272d", "#2c3446", "#443526"], ["#c79468", "#8a5a3e"], ["#1a1318", "#4e301f"]), [["dani", 930, 800], ["angie", 951.5, 804.5], ["lise", 973, 809]].map(([n, x, y]) => F.one(n, { x, y, scale: 0.72, from: [1, -0.6], hands: [[12, -58], [8, -60]], head: -6 })));
}
// Leo Case stands on a tarp before the gate, a hand in his pocket (Ch. 22). He has done nothing yet.
const LEO = [1054, 812];
const leo = () => { const [x, y] = LEO; return group(f([[x - 48, y + 1], [x - 28, y - 9], [x + 34, y - 9], [x + 54, y + 2], [x + 14, y + 11], [x - 26, y + 10]], "#d9cfbd"), C.person("leon-case", { x, y, scale: 1, flip: true, light: "lamp", from: [-0.6, -1], hands: [[15, -47], [1, -49]], head: -14 })); };

module.exports = { X, Y, RX, RY, on, ground, farFence, nearFence, farLamps, nearLamps, postLamps, lampAt, pod, shut, jeff, waste, faren, longhouse, mess, sally, first, clinic, graves, gate, ward, crowd, leo, LEO, GATE };
