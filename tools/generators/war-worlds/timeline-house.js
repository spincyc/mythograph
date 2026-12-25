// Three Weeks under One Moon: the black band. Fifteen days in the fallen house at Sheen, as one long dark room under the ground,
// with the light that came into it: green, white, none, red, day. Above it the heap, and the weed that comes red and goes white.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const A = require("./timeline-air");
const L = require("./timeline-land");
const { times, dice, group } = K;
const { clamp, step, field, solid, matte } = S;
const { nz, nq, bell } = A;

const LEFT = 664, RIGHT = 1122, HEAD = 790, FLOOR = 930;
const TOP = [[612, 776], [622, 740], [634, 712], [652, 694], [700, 682], [760, 668], [820, 650], [880, 640], [950, 646], [1020, 660], [1080, 676], [1130, 698], [1166, 742], [1186, 796], [1200, 846], [1224, 896], [1240, 954]];
const ROOF = K.rough([[LEFT - 8, HEAD + 26], [LEFT + 26, HEAD + 4], [770, HEAD - 6], [860, HEAD + 2], [950, HEAD - 5], [1030, HEAD + 6], [RIGHT - 34, HEAD - 2], [RIGHT, HEAD + 10]], { amp: 5, seed: 6, closed: false });
const SHAFT = [[RIGHT - 38, HEAD + 14], [1090, 748], [1100, 690], [1142, 698], [1146, 750], [RIGHT + 10, HEAD + 26]];
const roof = L.y(ROOF);

function earth() {
  const line = TOP, r = dice(33), bits = { brick: [], tile: [], stone: [], wood: [] };
  const edge = K.rough([[612, 776], [604, 806], [616, 842], [600, 884], [610, 926], [598, 962]], { amp: 6, levels: 2, seed: 12, closed: false });
  const ground = P.facet([...line, [1244, 962], ...edge.slice().reverse()], "#241c21", false);
  const face = L.side(line, 960, (u, v) => { const d = v - K.heightAt(TOP, u), low = v > FLOOR; return (u < K.heightAt([[770, 612], [806, 606], [842, 618], [884, 602], [926, 612], [962, 600]].map(([a, b]) => [a, b]), v) + 4 ? -3 : low ? 0.4 : 0.5 - 0.1 * clamp(d / 120)) + (nz.many(u / 60 + v / 90, v / 14 - u / 160, 3) - 0.5) * 0.9 + 0.3 * Math.exp(-d / 9); }, [0.32, 0.52, 0.74], ["#33282a", "#44363a", "#5c4d52"], { least: 150 });
  for (let i = 0; i < 190; i++) { const u = r(LEFT - 24, 1216), v = r(K.heightAt(TOP, 900) - 6, 955), q = r(0, 1), d = v - K.heightAt(TOP, u); if (d < 6 || (u > 720 && u < 1016 && v > 740 && v < 774) || (u > 944 && u < 1080 && v > 694 && v < 720) || (v > roof(clamp(u, LEFT, RIGHT)) - 9 && v < FLOOR + 9 && u > LEFT - 12 && u < RIGHT + 14)) continue; const kind = v > FLOOR ? "stone" : q < 0.5 ? "brick" : q < 0.62 ? "tile" : q < 0.84 ? "stone" : "wood", [w, h] = { brick: [10, 4.6], tile: [12, 2], stone: [r(2, 4), r(1.4, 3)], wood: [r(18, 40), 2.2] }[kind], a = r(-0.8, 0.8) * (v > FLOOR ? 0.2 : 1), c = Math.cos(a), s = Math.sin(a), f = r(0.6, 1); bits[kind].push((kind === "stone" ? K.ring(0, 0, w, h, 6) : [[-w / 2, -h / 2], [w * f - w / 2, -h / 2], [w * f - w / 2, h / 2], [-w / 2, h / 2]]).map(([a1, b]) => [u + a1 * c - b * s, v + a1 * s + b * c])); }
  return group(ground, face, Object.entries({ brick: "#6d4440", tile: "#5b4a4c", stone: "#6b5f5e", wood: "#5e4836" }).map(([k, t]) => K.shape(P.joined(bits[k]), "facet", t)));
}
// The room: black. Then what lights it, from the first night to the last.
function room() {
  const shell = [...ROOF, [RIGHT + 10, FLOOR], [LEFT - 14, FLOOR]];
  const jamb = (u) => L.black([[[u - 3, roof(u)], [u - 3, FLOOR], [u, FLOOR], [u, roof(u)]], [[u + 27, roof(u + 27)], [u + 27, FLOOR], [u + 30, FLOOR], [u + 30, roof(u + 30)]], [[u - 3, HEAD + 26], [u + 30, HEAD + 26], [u + 30, HEAD + 30], [u - 3, HEAD + 30]]], "#191620");
  return group(P.facet(shell, "#07060a", false), P.facet(SHAFT, "#07060a", false), jamb(778), jamb(976));
}
const HOLE = [[706, 812], [760, 850], [698, 874]];
function lights() {
  const pool = (cx, cy, w, h, cuts, tints, seed = 1) => field([cx - w * 1.3, Math.max(cy - h * 1.3, HEAD), w * 2.6, Math.min(FLOOR, cy + h * 1.3) - Math.max(cy - h * 1.3, HEAD)], (u, v) => (v < roof(clamp(u, LEFT, RIGHT)) + 2 ? -2 : 1 - Math.hypot((u - cx) / w, (v - cy) / h) + (nq.many(u / 18 + seed, v / 11, 2) - 0.5) * 0.24), cuts, tints, { cell: 3, off: 0.6, soft: 1, least: 24 });
  const green = pool(718, 850, 96, 86, [0.1, 0.34, 0.58], ["#0d1c18", "#143227", "#215640"]);
  // At the far end the day comes down red through the fronds that have grown over the hole (u0023 ¶6).
  const red = field([1010, HEAD - 6, 124, FLOOR - HEAD + 6], (u, v) => (v < roof(clamp(u, LEFT, RIGHT)) + 1 || u > RIGHT + 8 ? -2 : 1.02 - Math.abs(u - 1112 + (v - HEAD) * 0.36) / (26 + (v - HEAD) * 0.36) - (v - HEAD) / 250 + (nq.many(u / 14, v / 16, 2) - 0.5) * 0.5), [0.12, 0.38, 0.62], ["#2b070f", "#600f1f", "#a51c33"], { cell: 2.6, off: 0.5, soft: 1, least: 20 });
  // "Bars and patches of white moonlight" (u0021 ¶16).
  const bar = [[872, 8, 60], [892, 11, 64], [914, 6, 70]], ray = (u, v) => Math.max(...bar.map(([q, w, dx]) => { const t = (v - HEAD) / (FLOOR - HEAD); return 1 - Math.abs(u - (q - dx * t)) / (w * (0.7 + 0.5 * t)); })) * (1.1 - 0.42 * (v - HEAD) / (FLOOR - HEAD));
  const moon = group(field([790, HEAD - 6, 140, FLOOR - HEAD + 6], (u, v) => (v < roof(u) + 1 ? -2 : ray(u, v) + (nq.many(u / 9, v / 26, 2) - 0.5) * 0.3), [0.05, 0.3, 0.56], ["#17212d", "#2c3e52", "#56738a"], { cell: 1.7, off: 0.45, soft: 1, least: 12 }), K.shape(P.joined([[812, 15], [832, 16], [848, 9]].map(([u, w]) => [[u - w, FLOOR - 1], [u - w * 0.5, FLOOR - 5], [u + w * 0.8, FLOOR - 5.4], [u + w, FLOOR - 1]])), "facet", "#c4d5da"));
  return { green, red, moon, hole: group(P.glow(HOLE.map(([u, v]) => [720 + (u - 720) * 1.4, 846 + (v - 846) * 1.4]), "#58d08a"), P.facet(HOLE, "#aef2b0", false), P.facet(HOLE.map(([u, v]) => [718 + (u - 718) * 0.66, 846 + (v - 846) * 0.66]), "#efffe0", false)) };
}

// What stands of the house: a gable with its window, a chimney, rafters.
function ruin() {
  const D = 128;
  const at = (x) => K.heightAt(TOP, x + D), rows = [], base = at(744) + 8;
  const wall = [[706, base + 6], [708, base - 34], [714, base - 40], [716, base - 58], [724, base - 62], [728, base - 78], [737, base - 86], [744, base - 80], [748, base - 64], [757, base - 60], [760, base - 40], [770, base - 34], [776, base - 16], [782, base - 12], [784, base + 2]];
  const inside = (u, v) => { let on = false; for (let i = 0, j = wall.length - 1; i < wall.length; j = i++) { const [a, b] = wall[i], [c, d] = wall[j]; if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) on = !on; } return on; };
  for (let j = 0; j < 28; j++) for (let i = 0; i < 15; i++) { const u = 706 + i * 5.4 + (j % 2 ? 2.7 : 0), v = base - j * 3.2; if (inside(u + 1, v - 1) && inside(u + 4.4, v - 1) && inside(u + 2, v - 2) && nq.many(u / 11, v / 9, 2) > 0.5) rows.push([[u, v - 2.4], [u + 4.6, v - 2.4], [u + 4.6, v], [u, v]]); }
  const w = [724, base - 46, 19, 27], stack = [[806, at(810) + 6], [804, at(810) - 40], [801, at(810) - 42], [801, at(810) - 48], [823, at(810) - 50], [823, at(810) - 44], [820, at(810) - 42], [824, at(810) + 6]], pots = [[[804, at(810) - 48], [804, at(810) - 60], [809, at(810) - 60], [809, at(810) - 48]], [[814, at(810) - 49], [814, at(810) - 59], [819, at(810) - 59], [819, at(810) - 49]]];
  const part = group([[[770, at(770) + 4], [798, at(770) - 32]], [[784, at(784) + 6], [768, at(784) - 28]], [[830, at(830) + 5], [862, at(830) - 20]]].map((l) => P.pen(l, 3.4, { tint: "#2c2229", curved: false })), P.facet(wall, "#2b2029", false), K.shape(P.joined(rows.filter((_, i) => i % 4)), "facet", "#5a4048"), K.shape(P.joined(rows.filter((_, i) => i % 4 === 0)), "facet", "#7b5a5c"), P.facet(K.box(w[0] - 2, w[1] - 2, w[2] + 4, w[3] + 4), "#8c8490", false), P.facet(K.box(...w), "#121826", false), L.black([K.box(w[0] + w[2] / 2 - 0.7, w[1], 1.4, w[3]), K.box(w[0], w[1] + 12, w[2], 1.4)], "#8c8490"), P.facet(stack, "#2f232c", false), P.facet([[814, at(810) - 41], [820, at(810) - 42], [824, at(810) + 6], [816, at(810) + 6]], "#6a4d55", false), L.black(pots, "#8a5f58"));
  return K.place(part, D, 0);
}

// ---- the weed ----
const branch = (s, at, dir, size, r, deep = 3) => { const far = S.add(at, dir, size); s.ball(S.lerp(at, far, 0.5), [size * 0.6, size * 0.27, size * 0.2], "weed", { n: 6, m: 7, turn: { yaw: (-Math.atan2(dir[2], dir[0]) * 180) / Math.PI, pitch: (Math.asin(clamp(dir[1], -1, 1)) * 180) / Math.PI } }); if (deep > 0) for (const a of r() < 0.72 ? [r(0.35, 0.8), -r(0.35, 0.8)] : [r(-0.4, 0.4)]) branch(s, far, S.unit([dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a), dir[2] + r(-0.3, 0.3)]), size * r(0.66, 0.88), r, deep - 1); };
const CRIMSON = ["#560d1d", "#9c1a32", "#d92c48", "#ff7384"], WHITE = ["#6d6266", "#a99b98", "#ddd3c8", "#fbf6e8"];
// [x, y, height], bush by bush.
function weed(list, tones, seed, light = { from: [0.1, 0.8, -0.1], fill: 0.4, rim: 0.7 }) {
  const s = solid(), r = dice(seed);
  for (const [x, y, h, n = 3] of list) times(n, (i) => branch(s, [x + (i - (n - 1) / 2) * h * 0.24, -y - 1, 0], S.unit([(i - (n - 1) / 2) * 0.55 + r(-0.2, 0.2), 1, 0]), h * 0.42 * r(0.8, 1.1), r, 2));
  return S.print(s, { at: [0, 0], scale: 1, light, stuff: { weed: matte(tones, { cuts: [0.36, 0.58, 0.84] }) }, fine: 2, off: 0.45, least: 5 });
}

module.exports = { LEFT, RIGHT, HEAD, FLOOR, TOP, SHAFT, HOLE, roof, earth, room, lights, ruin, weed, CRIMSON, WHITE };
