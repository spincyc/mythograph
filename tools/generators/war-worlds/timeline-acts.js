// Three Weeks under One Moon: what each night brings. The machines, the people and the smoke, from the white flag to the window.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const A = require("./timeline-air");
const L = require("./timeline-land");
const H = require("./timeline-house");
const { times, dice, group } = K;
const { solid, matte, metal, flat, clamp, step, field } = S;
const { nz, nq, bell } = A;

const PARTS = ["steel", "belly", "white", "brass", "rope", "void", "spark", "black", "inside", "glass"];
const plain = (dark, lit) => Object.fromEntries(PARTS.map((k) => [k, lit && (k === "steel" || k === "white" || k === "brass") ? matte([dark, lit], { cuts: [0.62] }) : flat(dark)]));
const small = (at, scale, turn, pose, dark, lit, more = {}) => C.fighter({ at, scale, turn, air: "gold", pose: { ...pose, ropes: { n: scale > 1 ? 4 : 2, swing: [-5, 3] } }, stuff: plain(dark, lit), fine: 3, off: 0.3, least: 3, ...more });

// ---- the three great machines ----
// Saturday, midnight: "heeling over one way with two feet in the air" (u0011 ¶14), in the light of the storm.
const STORM = { at: [348, 782], scale: 4.8, turn: 20 };
const storming = () => C.fighter({ ...STORM, air: "moon", pose: C.GAITS.heel, ...C.LEAN, off: 0.68, least: 13 });
// The fourth or fifth night in the house: one stands on the remoter bank of the pit, before the moon (u0021 ¶16). Black, with a bright edge.
const watching = () => C.fighter({ at: [908, 652], scale: 3.66, turn: 14, air: "moon", pose: { ...C.GAITS.empty, hood: { yaw: 4, pitch: -10 } }, ...C.LEAN, off: 0.5, light: { from: [-0.1, 0.55, -0.8], fill: 0.04, rim: 1.2 }, stuff: { steel: metal(["#080b12", "#111824", "#1c2736", "#33455a", "#cfe0ea"], { cuts: [0.24, 0.5, 0.72, 0.97] }), belly: metal(["#06080d", "#0d131d", "#1a2432"], { cuts: [0.3, 0.62] }), brass: metal(["#0b0a10", "#15141c", "#23232e", "#3d4250", "#dbe6ea"], { cuts: [0.2, 0.46, 0.7, 0.97] }), rope: flat("#0c1119"), inside: flat("#141d29") } });
// Primrose Hill: erect and motionless on the summit, with the birds about its hood (u0026 ¶20–23).
const DEAD = { at: [1300, 626], scale: 2.86, turn: 158 };
const dead = () => C.fighter({ ...DEAD, air: "dawn", pose: { ...C.GAITS.empty, hood: { yaw: 0, pitch: -24 } }, ...C.LEAN, off: 0.5, least: 8, light: { from: [0.55, 0.25, -0.8], fill: 0.04, rim: 1.1 }, stuff: { steel: metal(["#151320", "#221e2c", "#342d3a", "#5a4b4c", "#ffe3b0"], { cuts: [0.24, 0.5, 0.74, 0.96] }), belly: metal(["#15131c", "#242029", "#3a323b"], { cuts: [0.3, 0.62] }), brass: metal(["#17131c", "#292127", "#43343a", "#745847", "#ffdf9e"], { cuts: [0.2, 0.48, 0.74, 0.96] }), rope: flat("#1c1a26"), inside: flat("#2c2732") } });
function birds() {
  const r = dice(19), hood = [1290, 372], list = times(22, (i) => { const a = r(0, 6.28), d = r(34, 92); return [hood[0] + Math.cos(a) * d * 1.05, hood[1] + Math.sin(a) * d * 0.72 - 8, r(4.2, 7.6), r(-0.5, 0.5), r(0.2, 0.7)]; }).filter(([x, y]) => x > 1238 || y < 368);
  return L.black(list.map(([x, y, w, t, up]) => { const c = Math.cos(t), s = Math.sin(t); return [[-w, -w * up], [-w * 0.4, -w * up * 0.8], [0, 0], [w * 0.4, -w * up * 0.8], [w, -w * up], [w * 0.42, -w * up * 0.42], [0, w * 0.26], [-w * 0.42, -w * up * 0.42]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]); }), "#231f2a");
}

// ---- Friday: the common at Horsell ----
// The sand pit with the thing in it, three puffs of green smoke, the thin mast with its mirror (u0006 ¶10–21).
function pit() {
  const [x, y] = [132, 808], rim = K.rough(K.ring(x, y, 104, 27, 28), { amp: 3, levels: 2, seed: 4 }), hole = K.rough(K.ring(x + 2, y + 2, 86, 18.5, 26), { amp: 2, levels: 2, seed: 8 });
  const sand = group(P.facet(rim, "#8a5836", false), P.facet(rim.map(([u, v]) => [x + (u - x) * 0.97, y - 2 + (v - y) * 0.86]), "#c68b50", false), P.facet(hole, "#1a1015", false));
  // The cylinder lies in the sand, and what is being built there shows over the edge.
  const s = solid(); s.lathe([-30, -10, -20], [20, 8, 14], [[0, 19], [54, 19], [56, 17.6], [58, 17.4], [58.5, 6], [61, 5.6], [61.5, 0.2]], "iron", { round: 24 });
  const tube = S.print(s, { at: [x + 4, y + 4], scale: 1.16, light: S.light("fire"), stuff: { iron: metal(["#1c1210", "#4a2a20", "#8a4e30", "#cf8748"]) }, clip: ([u, v]) => v < y + 12 - Math.abs(u - x) * 0.12, off: 0.4, least: 4 });
  const puffs = [[x + 1, 780], [x + 8, 744], [x + 16, 704]].map(([u, v], i) => S.plume([[u - 3, v + 9, 6 + i * 2.6], [u, v, 11 + i * 3], [u + 5, v - 11 - i * 2, 8 + i * 2.6]], { tones: ["#1c6b41", "#38b066", "#8bf09a"], cuts: [0.4, 0.64], light: [-0.3, 0.8], seed: 14 + i, cell: 1.6, off: 0.5, least: 12, loose: 0.9, veil: "#38b066" }));
  const mast = group(P.pen([[x + 44, y + 2], [x + 46, 744]], 1.8, { tint: "#1a1015", curved: false }), P.facet(K.ring(x + 46, 738, 9, 6.6, 14), "#f3e3b0", false), P.facet(K.ring(x + 47, 739, 6, 4.4, 12), "#fffbe6", false));
  return { sand: group(sand, tube, mast), puffs: group(puffs) };
}
// The little black knot of men, the foremost with a white flag, and he who stands on the common and watches them.
const FIRELIT = ["#170f15", "#e8975a", 0.56, 0.6], BEFORE = { from: [0.1, 0.45, -0.75], fill: 0.12, rim: 0.85 };
// Seen from this side they stand beyond the pit, a wedge with the flag at its apex, and the green smoke lights their faces (u0006 ¶15).
function flag() {
  const at = [40, 764], k = 0.46, hats = ["bowler", "boater", "bowler", "cap", "bowler", "topper"];
  const men = [[-22, -20], [6, -26], [-36, 4], [-6, 0], [20, -6], [-20, 22]].map(([x, z], i) => ({ seed: 31 + i * 3, kind: "man", x: x * 0.96, z, turn: 24 + (i % 3) * 12, pose: i % 3 === 1 ? "ease" : "walk", own: { hat: hats[i], top: "black", legs: "black", jacket: true } }));
  const air = ["#120c11", "#9be08a", 0.5, 0.42], light = { from: [0.75, 0.2, 0.3], fill: 0.04, rim: 0.6 }, he = [82, 768], pole = [[he[0] + 1, he[1] - 34], [he[0] - 2, he[1] - 96]], [px, py] = pole[1];
  return { men: group(C.crowd(men, { at, scale: k, air, light, tones: 3, off: 0.18, least: 1 }), P.pen(pole, 1.8, { tint: "#1a1117", curved: false }), C.person("anyone", { seed: 12, kind: "man", at: he, scale: 0.48, turn: 26, pose: "wave", own: { hat: "bowler", top: "black", legs: "black", jacket: true }, air, light, tones: 3, off: 0.18, least: 1 })), flag: group(P.facet([[px, py], [px + 11, py - 4], [px + 22, py + 1], [px + 36, py - 3], [px + 34, py + 10], [px + 37, py + 21], [px + 23, py + 25], [px + 11, py + 19], [px + 2, py + 22]], "#fffaf0"), P.facet([[px + 11, py - 3], [px + 18, py - 1], [px + 16, py + 10], [px + 17, py + 21], [px + 11, py + 19]], "#cbbfb8")) };
}
const witness = () => C.person("narrator", { state: "lane", pose: { pose: "stand", face: { yaw: -8, pitch: 6 } }, at: [214, 1014], scale: 1.6, turn: 250, air: FIRELIT, light: BEFORE, tones: 4, off: 0.36, least: 3, clip: ([, y]) => y < 959 });

// A horse, about five feet at the shoulder, in feet; and a light cart with two wheels.
const SKIN = { cuts: [0.34, 0.56, 0.84] };
function horse(s, { down = false } = {}) {
  s.tube([[-3.1, 4.3, 0], [-1.6, 4.25, 0], [0.6, 4.1, 0], [2.3, 4.35, 0]], [1.15, 1.2, 1.18, 1.05], "horse", { round: 12 }); s.ball([-3, 4.3, 0], [1.2, 1.15, 0.95], "horse", { n: 8, m: 12 }); s.ball([2.4, 4.3, 0], [1.05, 1.2, 0.85], "horse", { n: 8, m: 12 });
  const up = down ? [[3, 4.7, 0], [4.4, 5.2, 0], [5.5, 5.1, 0]] : [[2.7, 4.8, 0], [3.6, 6.1, 0], [4.4, 7.1, 0]], at = up[2], nose = down ? [at[0] + 2.1, at[1] - 0.5, 0] : [at[0] + 1.6, at[1] - 1.3, 0];
  s.tube(up, [1.05, 0.72, 0.5], "horse", { round: 10 }); s.tube([[at[0] - 0.3, at[1] + 0.1, 0], S.lerp(at, nose, 0.5), nose], [0.55, 0.44, 0.28], "horse", { round: 10 }); for (const z of [-0.22, 0.22]) s.tube([[at[0] - 0.1, at[1] + 0.4, z], [at[0] - 0.25, at[1] + 1, z * 1.2]], [0.16, 0.05], "horse", { round: 6 });
  const legs = down ? [[[2.4, 3.7, 0.5], [4, 2.6, 0.8], [5, 1.5, 1]], [[2.1, 3.6, -0.5], [3, 2, -0.6], [4.2, 1.2, -0.6]], [[-3, 3.7, 0.6], [-2, 2.3, 0.9], [-3, 0.9, 1]], [[-3.2, 3.7, -0.5], [-3.4, 2, -0.6], [-4.6, 1.2, -0.6]]] : [[[2.4, 3.8, 0.5], [2.6, 1.9, 0.5], [2.5, 0.1, 0.5]], [[2.2, 3.8, -0.5], [1.9, 1.9, -0.5], [2.1, 0.1, -0.5]], [[-3.1, 3.8, 0.6], [-3.6, 2, 0.6], [-3.3, 0.1, 0.6]], [[-3, 3.8, -0.5], [-2.9, 2, -0.5], [-3.1, 0.1, -0.5]]];
  for (const l of legs) { s.tube(l, [0.5, 0.26, 0.2], "horse", { round: 8 }); s.ball(l[2], [0.3, 0.2, 0.26], "horse", { n: 5, m: 8 }); }
  s.tube([[-4, 4.8, 0], [-4.7, 4, 0], [-4.8, 2.4, 0]], [0.18, 0.34, 0.1], "mane", { round: 7 }); s.tube(up.map(([x, y, z]) => [x - 0.5, y + 0.42, z]), [0.3, 0.3, 0.2], "mane", { round: 6 });
  return s;
}
function wheels(s, x, r = 2.2) { for (const z of [-2.1, 2.1]) { s.tube(times(23, (i) => { const a = (i / 22) * 2 * Math.PI; return [x + Math.cos(a) * r, r + Math.sin(a) * r, z]; }), 0.17, "wheel", { round: 6 }); times(6, (i) => { const a = (i * Math.PI) / 6; s.tube([[x + Math.cos(a) * r, r + Math.sin(a) * r, z], [x - Math.cos(a) * r, r - Math.sin(a) * r, z]], 0.08, "wheel", { round: 5 }); }); } s.tube([[x, r, -2.4], [x, r, 2.4]], 0.16, "wheel", { round: 6 }); }
function cart() { const s = solid(); wheels(s, 0); s.block([0, 3.3, 0], [4.6, 0.3, 3.4], "box"); for (const z of [-1.7, 1.7]) s.block([0, 4.1, z], [4.6, 1.3, 0.16], "box"); s.block([-2.2, 4.1, 0], [0.16, 1.3, 3.4], "box"); s.block([-0.6, 4.5, 0], [1.3, 0.22, 3.3], "seat"); for (const z of [-1.3, 1.3]) s.tube([[2.2, 3.3, z], [6, 3.7, z], [11.4, 4.4, z * 0.8]], 0.13, "wheel", { round: 6 }); return s; }

// ---- Saturday: the lane ----
// The dog cart lies over on its side with the horse, one wheel still in the air (u0011 ¶15); he crouches under a clump of furze.
function lane() {
  const low = solid(), s = solid(); low.put(cart(), { turn: { roll: 84 }, at: [0, 2.6, 0] }); low.put(horse(solid(), { down: true }), { turn: { roll: 82 }, at: [9, 1, 0.6] }); s.put(low, { turn: { yaw: 194 } });
  return S.print(s, { at: [446, 838], scale: 8, turn: { roll: 34 }, depth: 120, eye: 2, light: { from: [-0.35, 0.8, 0.35], fill: 0.14, rim: 0.7 }, stuff: { horse: matte(["#0f0c15", "#2f2740", "#6d6190", "#bdb0de"], SKIN), mane: flat("#0b0910"), wheel: matte(["#4b4160", "#b9acdc", "#f2edff"], { cuts: [0.3, 0.6] }), box: matte(["#17111c", "#4a3c55", "#8f81ab"], { cuts: [0.4, 0.75] }), seat: flat("#2b2333") }, off: 0.24, least: 1.6 });
}
function pool() {
  const [x, y] = [334, 912], shore = K.rough(K.ring(x, y, 66, 13, 24), { amp: 3, levels: 2, seed: 3 }), r = dice(8);
  const furze = L.black(times(26, (i) => { const u = x - 62 + r(0, 58), h = r(18, 40) * (1 - Math.abs(u - x + 34) / 60), l = r(-9, 9); return [[u - 3, y + 2], [u + l, y - h], [u + 3, y + 2]]; }), "#0e0b12");
  return { water: group(P.facet(shore, "#3c3552", false), P.facet([[x - 40, y - 3], [x - 6, y - 7], [x + 40, y - 5], [x + 52, y], [x + 12, y - 1], [x - 20, y + 1]], "#a79ad0"), P.facet([[x - 10, y + 6], [x + 24, y + 4], [x + 38, y + 7], [x + 10, y + 9]], "#7a6ea6")), furze };
}
const crouching = () => C.person("narrator", { state: "lane", pose: { pose: "crouch", face: { yaw: 0, pitch: 34 } }, at: [328, 918], scale: 0.74, turn: 24, air: ["#17121f", "#cfc6ee", 0.42, 0.6], light: { from: [-0.5, 0.7, 0.2], fill: 0.12, rim: 0.7 }, tones: 4, off: 0.2, least: 1.2 });
const rain = () => { const r = dice(9); return P.strokes(times(92, () => { const x = r(150, 470), y = r(300, 800), l = r(10, 26); return [[x, y], [x - l * 0.34, y + l]]; }), 0.9, "#b8aed8"); };

// ---- Sunday: the river, the smoke ----
// "The tower of Shepperton Church" goes down before the machine that has lost its head, and the river boils (u0013 ¶57–60).
function shepperton() {
  const [x, y] = [554, 764], brick = "#4a2a2c", lit = "#c57a4c", r = dice(5), turned = (list, t, u, v) => list.map(([a, b]) => [u + a * Math.cos(t) - b * Math.sin(t), v + a * Math.sin(t) + b * Math.cos(t)]);
  const steam = S.plume([[488, 786, 9], [496, 766, 19], [510, 740, 27], [534, 716, 30], [566, 700, 24], [596, 694, 10]], { tones: ["#8d6a68", "#b98d7b", "#e0b592", "#f7d9b0"], cuts: [0.4, 0.58, 0.76], light: [0.1, 0.8], seed: 12, cell: 2, off: 0.6, least: 26, loose: 0.6 });
  const stump = [[x - 11, y], [x - 11, y - 36], [x - 6, y - 42], [x - 2, y - 34], [x + 4, y - 42], [x + 11, y - 32], [x + 11, y]], top = turned([[-11, 12], [-11, -12], [-9, -12], [-9, -17], [-5, -17], [-5, -12], [-1.6, -12], [-1.6, -17], [2, -17], [2, -12], [6, -12], [6, -17], [11, -17], [11, 8], [5, 13], [-3, 8]], 0.58, x + 25, y - 58), window1 = turned([[-5, 2], [-5, -6], [-2, -8], [1, -6], [1, 2]], 0.58, x + 25, y - 58);
  const bits = times(22, () => { const u = x + r(-8, 50), v = y - r(6, 74), q = r(1.2, 3.4); return [[u - q, v - q * 0.6], [u + q, v - q * 0.8], [u + q * 0.8, v + q * 0.7], [u - q * 0.9, v + q * 0.5]]; });
  const nave = [[x + 11, y], [x + 11, y - 17], [x + 20, y - 29], [x + 45, y - 29], [x + 53, y - 17], [x + 53, y]];
  return { steam, church: group(P.facet(nave, "#3a2127", false), P.facet([[x + 20, y - 29], [x + 45, y - 29], [x + 53, y - 17], [x + 11, y - 17]], "#7a4638", false), P.facet(stump, brick, false), P.facet([[x - 11, y], [x - 11, y - 36], [x - 7, y - 40], [x - 7, y]], lit, false), P.facet(top, brick, false), P.facet(window1, "#1b1015", false), K.shape(P.joined(bits.slice(0, 12)), "facet", lit), K.shape(P.joined(bits.slice(12)), "facet", brick)),
    machine: C.fighter({ at: [x - 38, y + 24], scale: 1.42, turn: 10, air: "gold", pose: { ...C.GAITS.lunge, body: { at: [18, 60, 0], pitch: -24, roll: 8 }, hood: "torn", ropes: { n: 4, swing: [-12, 4] }, arm: { to: [38, 82, 16], aim: [62, 74, 22], what: "ray" } }, stuff: plain("#22171e", "#8f5c49"), fine: 2.2, off: 0.34, least: 4 }) };
}
// Machines black against the west, with the smoke about them to a third of their height, the tubes held gunwise (u0016 ¶14–25).
function smokers() {
  const dark = "#1a1118", raise = { arm: { to: [34, 84, 10], aim: [70, 112, 12], what: "tube" } };
  return group(small([536, 648], 1.5, 22, { ...C.GAITS.wade, ...raise }, dark, "#6b4440"), small([636, 650], 1.42, 28, { ...C.GAITS.wade, ...raise }, dark, "#6b4440"));
}
// It lies on the land like a pool and pours itself into the low ground.
function vapour() {
  const o = { tones: ["#0a070c", "#151018", "#272030", "#453a4a"], cuts: [0.46, 0.66, 0.86], light: [-0.2, 0.9], form: 0.5, lobes: 1.1, cell: 2.4, off: 0.7, least: 44 };
  return group(S.plume([[444, 676, 9], [474, 658, 21], [518, 640, 32], [562, 634, 36], [608, 634, 36], [650, 642, 30], [690, 656, 20], [722, 670, 8]], { ...o, seed: 23, loose: 0.97 }), S.plume([[462, 700, 10], [500, 690, 20], [548, 690, 25], [600, 690, 25], [644, 688, 20], [684, 684, 9]], { ...o, seed: 29, loose: 0.97, cuts: [0.5, 0.7, 0.9] }));
}

// ---- the brother, behind the hills ----
const DIM = ["#1b1219", "#f0b070", 0.4, 0.55], BACKLIT = { from: [0.1, 0.4, -0.8], fill: 0.1, rim: 0.9 };
// The chaise in the meadow, and he keeps watch beside it (u0018 ¶8).
function chaise() {
  const [x, y] = [718, 602], s = solid(); wheels(s, 0, 1.7); s.block([0, 2.6, 0], [3.6, 0.3, 2.8], "box"); s.block([-1.7, 3.5, 0], [0.2, 1.6, 2.8], "box"); s.block([1.7, 2.9, 0], [0.2, 0.9, 2.8], "box"); for (const z of [-1, 1]) s.tube([[1.6, 2.6, z], [5, 2.9, z], [9.6, 3.2, z * 0.8]], 0.12, "wheel", { round: 5 }); s.put(horse(solid()), { at: [7.4, 0, 0], scale: 0.8 });
  const cartAndPony = S.print(s, { at: [x, y], scale: 5.6, turn: 10, depth: 90, eye: 4, light: BACKLIT, stuff: { horse: matte(["#1a1118", "#4a2f2c", "#c98256"], { cuts: [0.5, 0.86] }), mane: flat("#120c12"), wheel: flat("#1a1118"), box: matte(["#1a1118", "#5a3a34"], { cuts: [0.6] }) }, off: 0.18, least: 1.2 });
  return group(C.crowd([{ who: "miss-elphinstone", x: 6, z: -6, y: 40, turn: 10, pose: "sit" }, { who: "mrs-elphinstone", x: -14, z: 6, y: 40, turn: 20, pose: "sit" }], { at: [x - 1, y], scale: 0.31, air: DIM, light: BACKLIT, tones: 3, off: 0.14, least: 0.6 }), cartAndPony, C.person("brother", { state: "road", at: [x - 27, y + 1], scale: 0.34, turn: 30, pose: { pose: "point", face: { pitch: 16 } }, air: DIM, light: BACKLIT, tones: 3, off: 0.14, least: 0.6 }));
}
// Six millions on the roads out of London (u0017): a dark thread along the ridge.
function flight() {
  const row = (y, x0, x1, scale, n, seed) => { const r = dice(seed), step = (x1 - x0) / scale / n; return C.crowd(times(n, (i) => ({ seed: seed + i, x: i * step + r(-0.3, 0.3) * step, z: r(-12, 12), turn: r(-16, 16), pose: ["walk", "run", "carry", "walk", "flee"][i % 5] })), { at: [x0, y], scale, air: DIM, light: BACKLIT, tones: 2, off: 0.12, least: 0.4 }); };
  return group(row(557, 672, 716, 0.09, 9, 40), row(568, 662, 712, 0.13, 8, 60), row(583, 652, 694, 0.18, 6, 80));
}
// The ram on fire between the machines, the last thing in his strip.
function ship() {
  const o = { at: [766, 555], scale: 0.46, turn: 24, depth: 380 }, part = C.thunderChild({ ...o, air: "gold", stuff: Object.fromEntries(["iron", "upper", "funnel", "gun", "deck", "boat", "bronze", "dark"].map((k) => [k, flat("#1c1218")])), fine: 3, off: 0.2, least: 1.4 }), [a, b] = part.marks.funnels.map(part.on);
  const smoke = S.plume([[a[0], a[1] - 2, 3], [a[0] + 6, a[1] - 14, 7], [a[0] + 20, a[1] - 30, 12], [a[0] + 42, a[1] - 48, 17], [a[0] + 74, a[1] - 62, 14]], { tones: ["#1a1218", "#3b2529", "#7d4836"], cuts: [0.5, 0.76], light: [-0.7, -0.3], seed: 6, cell: 1.3, off: 0.4, least: 8, loose: 0.6 });
  return { back: group(small([800, 553], 0.46, 200, C.GAITS.stoop, "#2a1a20"), smoke), front: group(part, L.fire([[a[0] + 1, a[1] + 3, 6, 15, 4], [b[0] + 1, b[1] + 3, 6, 13, 4], [766, 548, 19, 18, 6]], 7, { cell: 0.8, off: 0.24, least: 1.5, grain: [3, 9, 80] })) };
}

// ---- Monday: the two who go under the ground ----
// The steamer to Ostend, far out (u0018 ¶16), and what flew after her, flat and broad, raining down darkness upon the land (u0018 ¶37).
const steamer = () => { const [x, y] = [851, 543], dark = "#2a1a26"; return group(P.pen(K.smooth([[x + 1, y - 13], [x - 5, y - 20], [x - 15, y - 23], [x - 26, y - 30]], 4), 4.4, { tint: "#4b3340", from: 0.3, to: 1 }), L.black([[[x - 17, y - 4], [x + 15, y - 4], [x + 18, y - 6], [x + 14, y], [x - 15, y]], K.box(x - 9, y - 6.6, 16, 3), K.ring(x - 1, y - 2.6, 4, 3.4, 10), [[x - 0.6, y - 6], [x - 0.2, y - 13.4], [x + 2.4, y - 13.4], [x + 2.8, y - 6]], K.box(x - 11.4, y - 15, 0.8, 11), K.box(x + 9.6, y - 15, 0.8, 11)], dark)); };
const flyer = () => { const [x, y] = [764, 470], wing = [[-27, 3.6], [-16, -0.6], [-2, -3], [12, -4.8], [27, -7.4], [18, -1], [5, 3], [-10, 5]].map(([a, b]) => [x + a, y + b]); return group(P.shadow([[x - 22, y + 3], [x + 20, y - 3], [x + 14, y + 48], [x + 2, y + 58], [x - 13, y + 50]]), P.shadow([[x - 12, y + 3], [x + 12, y], [x + 8, y + 34], [x - 6, y + 38]]), P.facet(wing, "#130d18", false), P.facet([[-16, -0.6], [-2, -3], [12, -4.8], [27, -7.4], [12, -3.4], [-3, -1.4]].map(([a, b]) => [x + a, y + b]), "#5f4552", false)); };
const road = () => { const o = { scale: 0.76, air: ["#150f18", "#d88a5c", 0.42, 0.62], light: { from: [-0.6, 0.5, -0.4], fill: 0.12, rim: 0.8 }, tones: 4, off: 0.22, least: 1.4 }; return group(C.person("curate", { ...o, state: "hill", at: [530, 940], turn: 12, pose: { pose: "gasp", face: { pitch: 10 } } }), C.person("narrator", { ...o, state: "halliford", at: [574, 943], turn: 6, pose: "walk" })); };

// ---- under the ground ----
const COLD = ["#0c0b11", "#dcebf2", 0.3, 0.66], GREEN = ["#07100c", "#a6f0b4", 0.36, 0.62];
function under() {
  const y = H.FLOOR + 1, one = (who, at, turn, pose, more = {}) => C.person(who, { state: who === "narrator" ? "sheen" : "house", at: [at, y], scale: 0.9, turn, pose, tones: 4, off: 0.22, least: 1.4, air: COLD, ...more });
  // The fight for the hole; the night of the six reports; the ninth day; the coal; the way out.
  const peep = group(one("curate", 680, 22, { pose: "crouch", face: { yaw: 0, pitch: 18 } }, { air: GREEN, light: { from: [0.5, 0.6, -0.5], fill: 0.1, rim: 1 } }), one("narrator", 762, 196, { pose: "lean", face: { yaw: 0, pitch: -4 } }, { air: GREEN, light: { from: [-0.6, 0.5, -0.4], fill: 0.1, rim: 1 } }));
  const crate = group(P.facet(K.box(826, y - 41, 30, 40), "#17161c", false), P.facet(K.box(826, y - 41, 30, 4), "#4d6272", false), P.strokes([[[826, y - 27], [856, y - 27]], [[826, y - 14], [856, y - 14]]], 1, "#33424f"));
  const listen = one("narrator", 838, 24, { pose: "sit", face: { yaw: 6, pitch: 22 } }, { light: { from: [0.2, 0.9, 0.1], fill: 0.08, rim: 0.7 } });
  const ninth = group(one("curate", 920, 200, { pose: "gasp", hands: [[8, 84, 34], [8, 86, -34]], face: { pitch: 16 } }, { light: { from: [-0.6, 0.4, -0.2], fill: 0.12, rim: 0.7 } }), one("narrator", 958, 196, { pose: "strain" }, { light: { from: [-0.6, 0.4, -0.2], fill: 0.1, rim: 0.6 } }));
  return { peep, listen: group(crate, listen), ninth };
}
// "All the tenth day" under coal and firewood (u0022 ¶24): a heap, and a face in it.
function coal() {
  const [x, y] = [1040, H.FLOOR], r = dice(4), heap = (n, w, h, q0, q1, dx = 0) => times(n, () => { const u = x + dx + r(-w, w), top = h * (1 - Math.abs(u - x - dx) / (w + 6)) ** 0.6, v = y - r(0, 1) * top, q = r(q0, q1); return K.ring(u, v - 1, q, q * 0.8, 6).map(([a, b]) => [a + r(-1.4, 1.4), Math.min(y, b + r(-1.2, 1.2))]); });
  const him = C.person("narrator", { state: "sheen", at: [x + 40, y - 9], scale: 0.92, turn: 180, pose: "lie", own: { close: true }, tones: 4, off: 0.2, least: 1, air: COLD, light: { from: [-0.5, 0.7, 0.3], fill: 0.24, rim: 0.6 } });
  return group(L.black(heap(26, 50, 46, 5, 9), "#17161d"), L.black(heap(14, 42, 40, 3, 6), "#33323e"), him, L.black(heap(50, 36, 37, 5.6, 9, 10), "#24232c"), L.black(heap(20, 30, 34, 3, 5, 12), "#4a4a58"), [[[x - 30, y - 22], [x + 46, y - 30]], [[x - 22, y - 36], [x + 34, y - 40]], [[x - 40, y - 9], [x + 36, y - 14]]].map(([p, q]) => group(P.pen([p, q], 5.4, { tint: "#35281f", curved: false }), P.pen([[p[0], p[1] - 1], [q[0], q[1] - 1]], 2.4, { tint: "#7a5f48", curved: false }))), L.black(heap(9, 46, 5, 3, 5), "#3a3945"));
}
// The long arm that comes in at the hole and feels its way along the floor (u0022 ¶7–19).
const feeler = () => { const way = K.smooth([[700, 862], [724, 892], [780, 912], [850, 920], [914, 916], [960, 918], [988, 908], [1004, 884]], 6), wide = (i) => 3.6 * (1 - 0.72 * (i / (way.length - 1))), band = (k, dy) => [...way.map(([x, y], i) => [x, y - wide(i) * k + dy]), ...way.map(([x, y], i) => [x, y + wide(i) * k + dy]).reverse()]; return group(P.facet(band(1, 0), "#3e4c58", false), P.facet(band(0.36, -1.2), "#93aab4", false)); };
const climbing = () => C.person("narrator", { state: "sheen", at: [1120, 820], scale: 0.88, turn: 30, pose: { pose: "strain", face: { pitch: 30 } }, tones: 4, off: 0.22, least: 1.4, air: ["#120e14", "#dfe9ee", 0.36, 0.55], light: { from: [0.3, 0.9, -0.1], fill: 0.12, rim: 0.8 } });

// ---- the last three days ----
// The roof of the house on Putney Hill: he looks out over the dark city until the late moon rises (u0025 ¶96–98).
function putney() {
  const [x, y] = [1100, 660], dark = "#1b1828";
  return group(P.facet([[x - 34, y + 20], [x - 34, y - 18], [x - 17, y - 40], [x + 22, y - 40], [x + 36, y - 18], [x + 36, y + 30]], dark, false), P.facet([[x - 34, y - 18], [x - 17, y - 40], [x + 22, y - 40], [x + 20, y - 37], [x - 15, y - 37], [x - 31, y - 16]], "#6d6480", false), L.black([K.box(x - 13, y - 53, 7, 15), K.box(x + 26, y - 46, 6, 18)], dark), L.black([K.box(x - 21, y - 12, 6, 9), K.box(x + 8, y - 12, 6, 9)], "#3f3a55"), C.person("narrator", { state: "london", at: [x + 9, y - 39], scale: 0.36, turn: 20, pose: "stand", air: ["#1d1a2a", "#e6c6ba", 0.36, 0.6], light: { from: [0.6, 0.5, -0.5], fill: 0.1, rim: 0.9 }, tones: 3, off: 0.12, least: 0.6 }));
}
// The one that howled, its hood above the trees, quite still (u0026 ¶14).
const howler = () => group(small([1172, 598], 0.74, 160, C.GAITS.empty, "#3a3149", "#6c5a6a", { off: 0.2, least: 1.5 }), S.billow(times(24, (i) => [1134 + i * 3.4, 600 - (i * 7 % 5) * 2.2, 5 + (i * 3 % 4), (i * 5) % 7]), { tones: ["#30293f", "#4d4256", "#6a5865"], cuts: [0.5, 0.74], curl: 0.5, cell: 1.2, off: 0.36, least: 5, seed: 5 }));

const LATE = ["#251f2a", "#ffd9a0", 0.36, 0.55];
// He stands at the edge and looks in (u0026 ¶21); a dozen of them laid in a row.
const summit = () => group(C.person("narrator", { state: "london", at: [1214, 632], scale: 0.26, turn: 8, pose: "stand", air: LATE, light: { from: [0.7, 0.4, -0.5], fill: 0.1, rim: 0.9 }, tones: 2, off: 0.1, least: 0.5 }), L.black(times(12, (i) => K.ring(1262 + i * 9.4, 641 + (i % 2) * 1.6 + i * 0.5, 5.4, 3.7, 9)), "#6b4c42"), L.black(times(12, (i) => K.ring(1261 + i * 9.4, 640 + (i % 2) * 1.6 + i * 0.5, 3, 1.7, 7)), "#a98468"));
// Three days he cannot remember: mist and nothing in it. Then a French window at Maybury (u0027 ¶16–20).
function mist() { const f = (u, v) => step(1240, 1400, u + (nz.many(u / 60, v / 24, 3) - 0.5) * 130) * step(700, 800, v + (nq.many(u / 70, v / 20, 2) - 0.5) * 60) * 1.25; return field([1180, 690, 220, 270], f, [0.12, 0.3, 0.5, 0.72, 0.94], ["#5a6456", "#8a8a74", "#b9ae93", "#dccdae", "#f4e8cc"], { cell: 4, off: 0.7, soft: 3, least: 60 }); }
function home() {
  const [x, y, w, h] = [1300, 816, 72, 112], o = { scale: 0.74, tones: 3, off: 0.22, least: 0.9, air: ["#3a2a20", "#fff0cc", 0.34, 0.5], light: { from: [-0.5, 0.6, 0.5], fill: 0.2, rim: 0.5 } };
  const frame = P.facet(K.box(x - 6, y - 6, w + 12, h + 8), "#7b6a55", false), glow = P.facet(K.box(x, y, w, h), "#f6c569", false), warm = P.facet(K.box(x + 6, y + 8, w - 12, h - 8), "#ffdf93", false), bars = L.black([K.box(x + w / 2 - 1.4, y, 2.8, h), K.box(x, y + 33, w, 1.8), K.box(x, y + 70, w, 1.8)], "#8a7355");
  return group(P.glow(K.ring(x + w / 2, y + h / 2, 86, 84, 24), "#ffe6a6"), frame, glow, warm, bars, C.person("wife", { ...o, state: "end", at: [x + 24, y + h], turn: 112, pose: { pose: "gasp", hands: [[8.4, 75, -1], [4, 43, -13]], grip: ["flat", "loose"] } }), C.person("anyone", { ...o, seed: 5, kind: "man", at: [x + 54, y + h], turn: 128, pose: "ease", own: { hat: null } }));
}

module.exports = { steamer, flyer, horse, cart, storming, watching, dead, birds, pit, flag, witness, lane, pool, crouching, rain, shepperton, smokers, vapour, chaise, flight, ship, road, under, coal, feeler, climbing, putney, howler, summit, mist, home };
