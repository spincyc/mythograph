// One in the River, Two at Sea: what happens in it. The village and its guns, the machine without a head, the steam, the ram
// on fire between two machines, the wreck, and the people who see it from the water and from the rail.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const A = require("./thunder-child-air");
const { times, dice, group } = K;
const { solid, mix, matte, flat, clamp, step, torn } = S;
const { W, FAR, bell } = A;

const dry = (edge = W) => ([x, y]) => y < edge + 1.4 * Math.sin(x / 9), wet = (edge = W) => ([x, y]) => y >= edge + 1.4 * Math.sin(x / 9);

const spindle = (a, b, w) => { const m = [a[0] + (b[0] - a[0]) * 0.35, a[1] + (b[1] - a[1]) * 0.35], l = K.dist(a, b) || 1, n = [(-(b[1] - a[1]) / l) * w / 2, ((b[0] - a[0]) / l) * w / 2]; return [a, [m[0] + n[0], m[1] + n[1]], b, [m[0] - n[0], m[1] - n[1]]]; };

// ---- the far bank: St George's Hill, the outskirts of Shepperton, the church ----
// The tower is of brick and square, of two stages, battlemented, with paired openings under round arches, about fifty feet high.
function village() {
  const s = solid(), roof = (x, y, z, w, h, d, up, stuff = "tile") => { const o = 1; s.sheet([[[x - w / 2 - o, y + h, z + d / 2 + o], [x + w / 2 + o, y + h, z + d / 2 + o]], [[x - w / 2 - o, y + h + up, z], [x + w / 2 + o, y + h + up, z]], [[x - w / 2 - o, y + h, z - d / 2 - o], [x + w / 2 + o, y + h, z - d / 2 - o]]], stuff); for (const q of [-1, 1]) s.sheet([[[x + (q * w) / 2, y + h, z + d / 2], [x + (q * w) / 2, y + h, z - d / 2]], [[x + (q * w) / 2, y + h + up, z], [x + (q * w) / 2, y + h + up, z]]], "wall"); };
  const house = (x, z, w, h, d, up, stuff = "wall") => { s.block([x, h / 2, z], [w, h, d], stuff); roof(x, 0, z, w, h, d, up); for (const q of [-0.36, 0.36]) s.block([x + w * q, h + up * 0.86, z], [2.6, 6.4, 2.6], "brick"); for (let i = 0; i < Math.floor(w / 7); i++) for (const y of h > 15 ? [5, 13] : [5.5]) s.block([x - w / 2 + 4.4 + i * 7, y, z + d / 2 + 0.1], [2.5, 4, 0.5], "pane"); };
  // Tower and nave.
  s.block([0, 13, 0], [15.6, 26, 15.6], "brick"); s.block([0, 26.4, 0], [16.6, 1.2, 16.6], "stone"); s.block([0, 35, 0], [14.6, 17, 14.6], "brick"); s.block([0, 43.6, 0], [15.8, 1.1, 15.8], "stone");
  for (let i = 0; i < 4; i++) for (const [x, z, w, d] of [[-6.2 + i * 4.13, 7.1, 2.3, 1.2], [-6.2 + i * 4.13, -7.1, 2.3, 1.2], [7.1, -6.2 + i * 4.13, 1.2, 2.3], [-7.1, -6.2 + i * 4.13, 1.2, 2.3]]) s.block([x, 46.2, z], [w, 4.2, d], "brick");
  for (const x of [-2.6, 2.6]) { s.block([x, 35, 7.4], [2.9, 6, 0.6], "dark"); s.ball([x, 38, 7.4], [1.45, 1.6, 0.4], "dark", { n: 6, m: 12 }); s.block([7.4, 35, x], [0.6, 6, 2.9], "dark"); s.ball([7.4, 38, x], [0.4, 1.6, 1.45], "dark", { n: 6, m: 12 }); }
  s.lathe([0, 23, 7.7], [0, 23, 8.5], [[0, 2.5], [0.8, 2.5], [0.81, 0.1]], "stone", { round: 18 }); // Noon by the clock: both hands stand near twelve.
  s.tube([[0.15, 22.7, 8.7], [-0.75, 25, 8.7]], [0.24, 0.16], "dark", { round: 5 }); s.tube([[0, 22.7, 8.7], [0, 24.4, 8.7]], [0.4, 0.3], "dark", { round: 5 });
  s.block([0, 8, 7.9], [4.6, 9, 0.6], "dark"); s.ball([0, 12.5, 7.9], [2.3, 3.2, 0.4], "dark", { n: 6, m: 12 });
  s.block([-19, 9, -3], [25, 18, 19], "flint"); roof(-19, 0, -3, 25, 18, 19, 11);
  for (const x of [-27, -20, -13]) { s.block([x, 9, 6.8], [2.6, 7, 0.4], "dark"); s.ball([x, 12.5, 6.8], [1.3, 1.9, 0.3], "dark", { n: 6, m: 10 }); }
  // The village on this side of it, down to the ferry.
  house(-46, 6, 21, 17, 15, 9); house(-66, -4, 15, 12, 14, 8, "brick");
  return s;
}
const trees = (list, seed = 3, tones = ["#4c5f4e", "#6b7f5d", "#93a06f", "#bcc08a"]) => S.billow(list.flatMap(([x, y, r], i) => { const q = dice(seed + i); return times(5, (k) => [x + q(-0.7, 0.7) * r, y - r * q(0.3, 1.3), r * q(0.42, 0.66), q(-4, 4)]); }), { tones, cuts: [0.4, 0.64, 0.88], curl: 0.5, cell: 1.4, off: 0.55, least: 14, seed, hold: (x, y) => (680 - y) / 5 });
function farBank() {
  const stuff = { brick: matte(["#6f4c42", "#96695a", "#bd8c74", "#d9b195"]), wall: matte(["#8a867c", "#b7b2a2", "#ded8c3", "#f6f1de"]), flint: matte(["#7c7f79", "#a19f93", "#c6c1ae"]), tile: matte(["#6d4540", "#955f50", "#bb8166", "#d3a184"]), stone: matte(["#a29e8f", "#d4cdb8", "#f3ecd8"]), pane: flat("#4a4f52"), dark: flat("#3b3435") };
  const hill = (list, tint) => P.facet([...list, [list[list.length - 1][0], 690], [list[0][0], 690]], tint, false), r = K.rough;
  const far = group(hill(r([[0, 604], [56, 562], [108, 536], [168, 531], [226, 548], [310, 590], [430, 634], [534, 658]], { amp: 2.4, seed: 3, closed: false }), "#a9bcb8"), hill(r([[0, 650], [90, 644], [200, 652], [330, 650], [450, 658], [548, 666]], { amp: 2.2, seed: 8, closed: false }), "#93aa9c"));
  const bank = group(P.facet(K.rough([[0, 666], [140, 668], [300, 665], [440, 667], [530, 671], [552, 678], [552, 684], [400, 683], [0, 681]], { amp: 1.4, seed: 6 }), "#8a9468", false), P.facet(K.rough([[0, 677], [280, 676], [552, 681], [552, 686], [0, 686]], { amp: 1, seed: 2 }), "#5c6a4c", false));
  const hedge = trees([[8, 673, 22], [52, 672, 17], [96, 672, 19], [132, 673, 21], [168, 672, 20], [206, 672, 21], [242, 673, 17], [344, 672, 19], [534, 675, 14]]);
  const front = trees([[102, 683, 23], [124, 684, 24], [146, 683, 24], [168, 684, 24], [190, 683, 24], [212, 684, 23], [232, 684, 20]], 9, ["#17211b", "#1d2a22", "#26362b", "#34483a"]);
  const church = S.print(village(), { at: [498, 680], scale: 4.5, turn: 20, depth: 700, eye: 8, light: S.light("noon"), stuff, fine: 1.7, off: 0.85, least: 22 });
  return { far, church, hedge, front, bank };
}
// "Six guns which, unknown to any of us, had been hidden behind the outskirts of that village" (u0013 ¶53): from the river there
// are only the muzzles over the hedge, six flashes and six puffs.
function guns() {
  const s = solid(), r = dice(12), at = [86, 652], k = 4, on = S.viewer({ at, scale: k, turn: -8, depth: 500, eye: 6 }), mouth = times(6, (i) => on([i * 4.7 + 5.6, 9.2, 0]));
  times(6, (i) => { const x = i * 4.7; s.tube([[x - 4.4, 0.2, 0], [x + 5.4, 8.9, 0]], [0.8, 0.62, 0.48], "gun", { round: 8 }); s.tube([[x + 5, 8.55, 0], [x + 5.5, 9, 0]], 0.62, "gun", { round: 8 }); });
  const puff = mouth.map(([x, y], i) => S.plume([[x + 7, y - 5, 5], [x + 15 + r(-1, 2), y - 15, 9.5], [x + 21 + r(-2, 3), y - 27, 11], [x + 27 + r(-2, 4), y - 38, 7]], { tones: ["#bfc3ba", "#dfddcf", "#fbf8ec"], cuts: [0.36, 0.58], light: [-0.4, 0.8], cell: 1.3, off: 0.45, least: 9, seed: 20 + i, lobes: 1.4, loose: 0.55 }));
  const flash = (q, tint) => K.shape(P.joined(mouth.map(([x, y]) => [[x - 2, y + 1], [x + 1 * q, y - 9 * q], [x + 5 * q, y - 6 * q], [x + 16 * q, y - 15 * q], [x + 9 * q, y - 3.4 * q], [x + 11 * q, y + 1 * q], [x + 1, y + 3]])), "facet", tint);
  return group(puff, S.print(s, { at, scale: k, turn: -8, depth: 500, eye: 6, light: S.light("noon"), stuff: { gun: matte(["#22242a", "#4c5258", "#9aa09e"]) }, off: 0.42, least: 3.4 }), flash(1, "#f29a2e"), flash(0.62, "#ffe15c"));
}
// "And then along the bank came another, and another" (u0013 ¶62): four grey ones over the roofs, in the steam of the river.
function four() {
  const grey = (a, b, c) => Object.fromEntries(["steel", "belly", "white", "brass", "rope", "void", "spark", "black", "inside"].map((k) => [k, k === "steel" || k === "white" ? matte([b, c], { cuts: [0.62] }) : flat(k === "void" ? a : k === "brass" ? b : a)])), o = { air: "far", fine: 2.8, off: 0.85, least: 22 };
  const one = (x, y, scale, turn, pose, tone) => C.fighter({ ...o, at: [x, y], scale, turn, pose: { ...pose, ropes: { n: 4, swing: [-5, 3] } }, stuff: grey(...tone) }), near = ["#7f939b", "#93a5aa", "#b4c2c3"], off = ["#93a6ad", "#a4b4b8", "#c0cccb"];
  return { all: group(one(220, 644, 1.22, 40, C.GAITS.stride, off), one(282, 650, 1.55, 24, C.GAITS.stoop, near), one(384, 652, 1.82, 150, C.GAITS.stride, near)), last: one(528, 664, 1.98, 30, C.GAITS.wade, ["#aab2a8", "#b9bfb2", "#d2d3c2"]),
    mist: S.plume([[120, 628, 15], [190, 616, 24], [290, 614, 30], [390, 608, 32], [480, 598, 30], [546, 588, 26]], { tones: ["#c3cfcd", "#d3dbd5", "#e3e7de"], cuts: [0.42, 0.66], light: [-0.3, 0.9], seed: 31, loose: 0.9, form: 0.6, hold: (x, y) => (646 - y) / 10 }) };
}

// ---- the machine without a head ----
// Middle foot lifted into the splash at the surface so no claw hangs down in empty water above the narrator.
const HEADLESS = { at: [236, 732], scale: 5, turn: -14, pose: { ...C.GAITS.lunge, feet: [[39, 9, 20], [27, 6.2, -22], [-33, 0, 0]], hood: "torn", body: { at: [6, 65, 0], pitch: -10, roll: 13 }, arm: { to: [28, 92, 16], aim: [50, 84, 22], what: "ray" }, ropes: { swing: [-16, 4], n: 6 } } };
const lean = C.LEAN;
const headless = () => ({ dry: C.fighter({ ...HEADLESS, air: "noon", clip: dry(W - 6), ...lean, off: 0.72, least: 13 }), wet: C.fighter({ ...HEADLESS, air: "river", clip: wet(W - 6), ...lean }) });
// The shell that burst in its face: light, bright fragments, brown smoke (u0013 ¶54–56).
function burst([x, y]) {
  const r = dice(31), nz = S.noise(8);
  const bits = times(20, (i) => { const a = r(-195, 12) * Math.PI / 180, d = r(66, 142), q = r(2.4, 7), b = r(0, 6.3), o = [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9]; return K.ring(0, 0, q, q * r(0.25, 0.5), 4).map(([c, e]) => [o[0] + c * Math.cos(b) - e * Math.sin(b), o[1] + c * Math.sin(b) + e * Math.cos(b)]); });
  // Light has no outline of its own: it is torn, longest where the shell was going.
  const flash = (size, tint) => S.field([x - 175, y - 175, 350, 350], (u, v) => { const dx = u - x, dy = v - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), spoke = Math.max(0, nz.many(Math.cos(a) * 3.4 + 5, Math.sin(a) * 3.4 + 9, 2) - 0.36) * 3.4; return 1 - d / (size * (0.55 + 0.52 * spoke * (0.8 + 0.4 * Math.cos(a + 1.9)))); }, [0], [tint], { cell: 1.3, off: 0.4, least: 12, soft: 1 });
  const cloud = S.plume([[x + 46, y + 8, 40], [x + 2, y - 14, 72], [x - 74, y - 34, 62], [x - 150, y - 46, 40], [x - 222, y - 50, 20], [x - 284, y - 48, 7]], { tones: ["#57473d", "#75614f", "#978069"], cuts: [0.46, 0.72], light: [-0.45, 0.85], seed: 18, lobes: 1.1, loose: 0.75, form: 0.95, cell: 3, off: 0.8, least: 160, veil: "#8d7a68" });
  return { back: group(cloud, flash(80, "#ee9a35"), flash(63, "#ffc83c")), front: group(flash(38, "#ffe65c"), K.shape(P.joined(bits.filter((_, i) => i % 2)), "facet", "#33261e"), K.shape(P.joined(bits.filter((_, i) => !(i % 2))), "facet", "#d9b478")) };
}
// Where a foot goes down into the water, or comes up out of it.
const splash = (x, y, w, h, seed, tones = ["#8fa9a1", "#c6d5ca", "#fbfbf0"]) => torn([x - w * 0.75, y - h * 1.25, w * 1.5, h * 1.25 + 4], (u, v) => { const t = Math.abs(u - x) / (w / 2), top = h * (0.25 + 0.75 * Math.min(1, t * 1.4)) * (1.25 - t * 0.6), up = (y - v) / top; return v > y + 1 ? -5 : 1.15 - up - Math.max(0, t - 0.75) * 3; }, { tones, cuts: [0.24, 0.52, 0.86], grain: [3.6, 13, 90], tear: 1.15, seed, cell: 1, off: 0.36, least: 3 });

// ---- steam: the river boils (u0013 ¶60–68), and what rises there drifts over into the haze of the sea ----
const STEAM = { tones: ["#cccbb8", "#d9d6c2", "#e6e2ce", "#f3efe0"], cuts: [0.36, 0.54, 0.74], light: [0.3, 0.85], form: 0.62 };
function boiling() {
  return { up: S.plume([[552, 690, 30], [562, 610, 46], [574, 520, 54], [596, 430, 56], [634, 340, 54], [692, 262, 42], [766, 214, 24], [848, 196, 12]], { ...STEAM, seed: 21, loose: 0.55, veil: "#efe9d6" }), low: S.plume([[458, 700, 10], [502, 694, 16], [546, 690, 20], [588, 694, 16], [628, 700, 8]], { ...STEAM, seed: 6, cell: 1.8, off: 0.55, least: 26, hold: (a, b) => (W + 1 - b) / 3 }) };
}

// ---- the sea ----
// Clear to the right of Shepperton Church and standing fully in the open sea, with open water still between its front leg and the ram's spur.
const SECOND = { at: [718, 936], scale: 4.85, turn: 20, pose: { body: { at: [-5, 67, 0], pitch: 9, roll: -4 }, feet: [[23, 0, 19], [21, 5, -22], [-30, 0, 4]], hood: { yaw: -6, pitch: -26 }, arm: { to: [25, 74, 20], aim: [78, 40, 26], what: "ray" }, ropes: { swing: [-12, 5], n: 6 } } };
const second = () => ({ dry: C.fighter({ ...SECOND, air: "gold", clip: dry(W - 8), ...lean }), wet: C.fighter({ ...SECOND, air: "sea", clip: wet(W - 8), ...lean, off: 0.82, least: 22 }) });
const third = () => C.fighter({ at: [914, FAR + 1], scale: 1.06, turn: 28, air: "gold", pose: C.GAITS.stride, fine: 3, off: 0.26, least: 2, stuff: Object.fromEntries(["steel", "belly", "white", "brass", "rope", "void", "spark", "black", "inside"].map((k) => [k, flat(k === "brass" || k === "white" ? "#5d4429" : "#47341f")])) });
// Drifting sea steam rising across the legs and waist of the third machine so it is truly lost in the vapour.
const thirdSteam = () => S.plume([[858, 646, 16], [892, 636, 24], [924, 624, 26], [956, 610, 22], [988, 594, 12]], { ...STEAM, tones: ["#d4ba88", "#e8d29e", "#f7e8bc", "#fff6d8"], cuts: [0.36, 0.56, 0.76], light: [-0.4, 0.7], seed: 53, cell: 2.3, off: 0.72, least: 52, loose: 0.72, form: 0.55, veil: "#f6e5b4", hold: (x, y) => (FAR + 12 - y) / 6 });
// Essex, low and blue-brown against the light, and the mud before it. The ships lie behind us.
function coast() {
  const land = K.rough([[536, 634], [640, 629], [750, 632], [830, 636], [930, 633], [1040, 629], [1180, 631], [1300, 634], [1400, 633]], { amp: 1.6, seed: 9, closed: false });
  return group(P.facet([...land, [1400, 644], [536, 644]], "#a98a5b", false), P.facet([[680, 641], [770, 638.4], [900, 638], [990, 641], [900, 644], [770, 644.4]], "#6f5a3c"));
}
// Seen from the steamer the sun stands low on the left, behind what is black.
const SEAWARD = { from: [-0.6, 0.36, -0.42], fill: 0.32, rim: 0.7 };
// The ram: her bow towards us, so that her 240 feet are seen from the front and not measured along the plate. On fire amidships.
const RAM = { at: [1122, 690], scale: 4.2, turn: 102, depth: 340 };
const ram = () => { const on = S.viewer({ ...RAM, eye: 14 }), blaze = on([0, 34, 6]); const top = C.thunderChild({ ...RAM, air: "gold", light: SEAWARD, glints: [{ from: [0, 0.35, 0.8], wrap: 0.25, at: blaze, far: 112, tint: ["#5a2a18", "#97471d", "#dc8130"], cuts: [0.36, 0.6, 0.86], kind: "facet" }], clip: dry(W - 3), fine: 1.6, off: 0.6, least: 10 }), low = C.thunderChild({ ...RAM, air: "sea", clip: wet(W - 3), fine: 1.4, off: 0.7, least: 24 }); return { top, low, on: top.on, marks: top.marks }; };
// Fire: thick at the foot, torn into threads as it goes up, leaning with the wind of her speed.
const fire = (list, seed = 4) => { const x0 = Math.min(...list.map(([x, , w]) => x - w)), x1 = Math.max(...list.map(([x, , w, h, l]) => x + w + l * 1.4)), y0 = Math.min(...list.map(([, y, , h]) => y - h * 1.3)), y1 = Math.max(...list.map(([, y]) => y)); return torn([x0, y0, x1 - x0, y1 - y0 + 14], (u, v) => Math.max(...list.map(([x, y, w, h, l]) => { const t = (y - v) / h; if (t < -0.12 || t > 1.3) return -3; return Math.min(1.25 + t * 9, 1.25 - t * 1.15) - (Math.abs(u - x - l * Math.max(0, t) ** 1.3) / (w / 2)) * (0.8 + Math.max(0, t) * 0.9); })), { tones: ["#a83a18", "#e2701d", "#f9a52e", "#ffcf42", "#ffe968"], cuts: [0.05, 0.24, 0.46, 0.7, 0.98], grain: [7, 26, 78], tear: 0.62, seed, cell: 1.2, off: 0.42, least: 5 }); };
function burning({ on, marks }) {
  const [fore, aft] = marks.funnels.map(on), o = { tones: ["#1f1818", "#372a24", "#5b4431", "#94693f"], cuts: [0.5, 0.7, 0.88], light: [-0.9, 0.3], loose: 0.8, lobes: 1.3, form: 0.9, cell: 3, off: 0.8, least: 150, veil: "#5b4431" };
  const smoke = group(S.plume([[aft[0], aft[1] - 6, 12], [aft[0] + 14, aft[1] - 52, 24], [aft[0] + 52, aft[1] - 120, 42], [aft[0] + 112, aft[1] - 196, 60], [aft[0] + 196, aft[1] - 276, 80], [1440, 60, 100]], { ...o, seed: 33 }), S.plume([[fore[0], fore[1] - 6, 14], [fore[0] + 12, fore[1] - 60, 27], [fore[0] + 48, fore[1] - 136, 46], [fore[0] + 112, fore[1] - 218, 64], [fore[0] + 206, fore[1] - 300, 84], [1390, 10, 104]], { ...o, seed: 37 }));
  const waist = on([-2, 25, 6]), vents = marks.vents.map(on);
  return { smoke, back: fire([[fore[0] + 1, fore[1] + 3, 23, 66, 14], [aft[0] + 1, aft[1] + 3, 21, 58, 13]], 8), front: group(fire([[waist[0] - 12, waist[1] + 12, 66, 88, 24], [waist[0] + 22, waist[1] + 11, 54, 114, 30], ...vents.map(([x, y]) => [x, y + 2, 13, 36, 10])], 12)) };
}
// What her stem throws up, and the white water along her side, tapering smoothly aft and along the waterline.
function bowWave({ on }) {
  const stem = on([114, 0, 0]), line = times(24, (i) => { const t = i / 23; return on([114 - t * 226, 0, 20 * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.94)) ** 0.6]); }).map(([x, y]) => [x, Math.min(W - 2, y + 9)]), x1 = line[23][0], foot = (x) => (x < stem[0] ? W - 1 : Math.min(W - 1, K.heightAt(line, x) + 4)), high = (x) => { const d = x - stem[0]; return d < 0 ? 54 * Math.exp(d / 34) + 5 : 50 * Math.exp(-d / 62) + 13 - 6 * clamp(d / 400, 0, 1); };
  return torn([stem[0] - 128, stem[1] - 62, x1 - stem[0] + 196, W - stem[1] + 68], (x, y) => { const f = foot(x), up = (f - y) / high(x), end = 1.4 * step(stem[0] - 62, stem[0] - 126, x), stern = 1.45 * step(x1 - 58, x1 + 44, x), low = 1.35 * step(W - 6, W + 2, y); return y > W + 2 ? -5 : (up < 0 ? 0.62 + up * 0.35 - (x > stem[0] ? 0.0 : 0.1) : 1.12 - up) - end - stern - low; }, { tones: ["#8d774f", "#c9ae76", "#f1dcaa", "#fffbec"], cuts: [0.2, 0.38, 0.58, 0.82], grain: [5, 19, 158], tear: 0.95, seed: 14, cell: 1.3, off: 0.45, least: 6 });
}
// The first: cut down behind her, in a tumult of steam.
const FIRST = { at: [1282, 832], scale: 3.7, turn: 26, pose: { body: { at: [0, 50, 0], pitch: 34, roll: -16 }, feet: [[52, 66, 16], [34, 0, -30], [-40, 4, 10]], hood: { yaw: 6, pitch: 30 }, arm: { to: [26, 96, 22], aim: [40, 118, 26], what: "ray" }, ropes: { swing: [20, 6], n: 5 } } };
function wreck() {
  const o = { ...STEAM, tones: ["#bfa477", "#d5b985", "#ecd29b", "#fceec4"], light: [-0.75, 0.6] };
  return { back: S.plume([[1290, 700, 40], [1296, 610, 58], [1306, 520, 66], [1322, 430, 64], [1352, 350, 50], [1400, 290, 36]], { ...o, seed: 47, loose: 0.75, veil: "#f0d9a4" }), dry: C.fighter({ ...FIRST, air: "gold", light: SEAWARD, cast: false, stuff: { brass: matte(C.METAL.gold.brass, { cuts: [0.3, 0.42, 0.56, 0.74, 0.96] }) }, clip: dry(W - 14), ...lean }), wet: C.fighter({ ...FIRST, air: "sea", clip: ([x, y]) => wet(W - 14)([x, y]) && y < K.heightAt(CREST, x) + 5, ...lean, off: 0.9, least: 24, tones: 3 }), front: S.plume([[1196, 700, 8], [1240, 694, 15], [1290, 691, 20], [1340, 694, 18], [1396, 698, 12]], { ...o, seed: 8, cell: 1.7, off: 0.5, least: 24, hold: (a, b) => (W + 1 - b) / 3 }) };
}

// ---- who sees it ----
// The narrator in the river (u0013 ¶52): nearer to us than anything else, as his brother is on the other side. He has his back to
// us, he has just come up to breathe, and he looks up. The near river sweeps cleanly across the whole left corner and around his chest.
const NEAR = [[-4, 868], [110, 870], [230, 875], [346, 885], [428, 902], [482, 926], [516, 962]], RIVER = ["#2f4239", "#455b4e", "#667e6e", "#95ab9b", "#cfdacc"];
const chestWater = (x) => 896 + 3.2 * Math.cos((x - 296) / 68) + 1.1 * Math.sin(x / 11);
// One unbroken full-width foreground river pool; the narrator is clipped cleanly at the waterline so ripples curl across his chest with zero seam.
function nearRiver() {
  const n = S.noise(37), top = (x) => K.heightAt(NEAR, x);
  const wave = (x, y) => { const f = (y - top(x)) / 68; return f < 0 ? -9 : 0.78 - 0.56 * f + (n.many(x / 120, y / 6.5, 2) - 0.5) * 0.65 * Math.min(1, 0.2 + f * 2); };
  const back = group(
    P.facet([...NEAR, [516, 962], [-4, 962]], RIVER[1], false),
    S.field([-4, 864, 524, 98], wave, [-1, 0.24, 0.4, 0.56, 0.72], RIVER, { cell: 2, off: 0.6, least: 28, soft: 1 }),
    P.pen(NEAR.slice(0, -1), 2.2, { tint: "#dde6d8", curved: true }),
  );
  // Rings that go out from him, brighter on the side of the light, plus a soft meniscus line across his chest.
  const ring = (a, b, from, to, w) => { const arc = (k) => times(15, (i) => { const t = (from + (to - from) * i / 14) * Math.PI, thick = w * Math.sin((Math.PI * i) / 14) * k; return [296 + Math.cos(t) * a, 902 + Math.sin(t) * b + thick]; }); return [...arc(0), ...arc(1).reverse()]; };
  const ripples = K.shape(P.joined([ring(88, 7, 0.06, 0.94, 2.2), ring(118, 13, 0.04, 0.96, 2), ring(154, 20, 0.64, 1.02, 2.1), ring(154, 19, 0, 0.36, 1.8)].map((l) => l.filter(([, y]) => y < 956))), "facet", "#dfe8da");
  return { back, front: group(ripples, reeds()) };
}
// A few reeds at our right hand.
const reeds = () => group(...[[432, 958, 416, 840, 5], [442, 960, 451, 860, 4.4], [424, 960, 398, 878, 4], [452, 960, 470, 894, 3.6]].map(([x, y, u, v, w], i) => { const m = [(x + u) / 2 + (x - u) * 0.18, (y + v) / 2]; return P.facet([[x - w / 2, y], [m[0] - w * 0.42, m[1]], [u, v], [m[0] + w * 0.42, m[1]], [x + w / 2, y]], ["#3f5238", "#58704a", "#4a5f40", "#66804f"][i], false); }), P.facet(K.ring(417, 847, 3.2, 11, 10), "#4b3526", false));
const HIM = { at: [298, 1344], scale: 6.2, turn: 235 };
const narrator = () => C.person("narrator", { state: "river", pose: { pose: "stand", face: { yaw: -40, pitch: 26 }, neck: [2, 80, 0] }, at: HIM.at, scale: HIM.scale, turn: HIM.turn, eye: 90, depth: 700, air: "noon", light: { from: [-0.62, 0.72, 0.12], fill: 0.26, rim: 0.5 }, own: { close: true, forelock: false }, wet: 0.7, tones: 5, off: 0.55, least: 8, clip: ([x, y]) => y < chestWater(x) });

// The sea close to us, churned up by the paddle wheel: the steamer floats on it, and spray stands behind the heads.
const CREST = [[934, 962], [946, 926], [964, 884], [988, 842], [1018, 806], [1060, 778], [1120, 760], [1200, 748], [1300, 739], [1404, 730]], DUSKY = ["#22383a", "#30473f", "#4b5a45", "#746f4d", "#a38b56", "#cfae6c"];
function wash() {
  const n = S.noise(53), r = dice(8), top = (x) => K.heightAt(CREST, x), body = S.field([934, 726, 470, 236], (x, y) => { const f = (y - top(x)) / 200; return f < 0 ? -9 : 0.98 - 1.25 * f ** 0.72 + (n.many(x / 150, (y - 0.25 * top(x)) / 13, 2) - 0.5) * 0.34; }, [-1, 0.14, 0.32, 0.5, 0.68, 0.84], DUSKY, { cell: 2.8, off: 0.75, least: 96, soft: 2 });
  // Long level glints, closer together where the slope is steep.
  const glints = times(34, () => { const f = r(0, 1) ** 1.5, x = r(985, 1400), y = top(x) + 18 + f * 170, w = (9 + 34 * f) * r(0.6, 1.3), h = 1 + 2.4 * f; return y > 956 ? null : [[x - w, y + 1], [x - w * 0.2, y - h], [x + w, y - 0.6], [x + w * 0.3, y + h * 0.7]]; }).filter(Boolean);
  const foam = torn([912, 676, 492, 284], (x, y) => { const h = 13 + 34 * step(1130, 1330, x), t = top(Math.max(936, x)), up = (t + 7 - y) / h; return up < 0 ? 0.5 + up * 1.5 : 1.02 - up - (x < 950 ? (950 - x) / 24 : 0); }, { tones: ["#c2a672", "#ead2a0", "#fff6df"], cuts: [0.24, 0.46, 0.74], grain: [6, 15, 160], tear: 0.95, seed: 23, cell: 1.6, off: 0.55, least: 11 });
  return group(P.facet([...CREST, [1404, 962]], DUSKY[1], false), body, K.shape(P.joined(glints), "facet", "#ecca88"), foam);
}
// Deep evening twilight veil for Stop 6 only (hidden behind A.sky() at rest and on earlier stops): seamless full-canvas dusk plus soft curved zenith cloud washes.
const twilight = () => {
  const n = S.noise(41);
  const sky = S.field([0, 0, 1400, 340], (x, y) => { const arch = 240 - 70 * Math.sin((x / 1400) * Math.PI); return (arch - y) / 160 + (n.many(x / 210, y / 70, 2) - 0.5) * 0.55; }, [0.15, 0.55], ["#22161c", "#22161c"], { cell: 8, off: 1.4, least: 420, soft: 4, kind: "shade" });
  return group(K.shape([[0, 0], [1400, 0], [1400, 960], [0, 960]], "shade"), sky);
};
// "Something flat and broad, and very large" (u0018 ¶37), aslant over the west, and the darkness that it rains down.
const flying = () => { const at = [934, 342], r = dice(4), q = (list) => list.map(([x, y]) => { const a = -0.18, c = Math.cos(a), d = Math.sin(a); return [at[0] + x * c - y * d, at[1] + x * d + y * c]; }), rain = times(15, (i) => { const [x, y] = q([[-76 + i * 10.8, 8]])[0], l = r(36, 86); return [[x - 1.6, y], [x + 1.6, y], [x - l * 0.34, y + l]]; }); return group(K.shape(P.joined(rain), "facet", "#4e433a"), P.facet(q([[-90, 3], [-56, -8], [-8, -14], [42, -12], [82, -3], [98, 4], [64, 11], [10, 15], [-48, 13]]), "#3a2e25", false), P.facet(q([[-90, 3], [-48, 4], [10, 6], [64, 5], [98, 4], [64, 11], [10, 15], [-48, 13]]), "#1a1514", false), P.pen(q([[-86, 5], [-44, 12], [10, 14], [62, 10], [94, 4]]), 1.8, { tint: "#b79260" })); };

// The low sun on cloth and faces.
const DUSK = ["#33241c", "#ffdc9a", 0.44, 0.72];
// The after deck of the paddle steamer, in front of everything: we stand on it with them (u0018 ¶17–37).
const DECK = { at: [1086, 942], scale: 1.36 };
function steamer() {
  const s = solid(), rail = (x0, x1, z) => { s.tube([[x0, 41, z], [(x0 + x1) / 2, 41.6, z], [x1, 41, z]], 1.7, "rail", { round: 8 }); s.tube([[x0, 24, z], [x1, 24, z]], 0.8, "rail", { round: 6 }); s.tube([[x0, 9, z], [x1, 9, z]], 0.8, "rail", { round: 6 }); for (let x = x0; x <= x1 + 1; x += 27) s.tube([[x, 0, z], [x, 41, z]], 1.05, "rail", { round: 7 }); };
  rail(-34, 250, -34);
  s.tube(S.curve([[-34, 41, -34], [-50, 41, -20], [-56, 41, 6], [-52, 41, 34]], 6), 1.7, "rail", { round: 8 }); for (const p of [[-50, -20], [-56, 6]]) s.tube([[p[0], 0, p[1]], [p[0], 41, p[1]]], 1.05, "rail", { round: 7 });
  s.loft([[-3, 1], [-9, 0.985], [-60, 0.9]].map(([y, k]) => [...times(9, (i) => { const a = Math.PI * (0.5 + i / 8); return [-20 + Math.cos(a) * 42 * k, y, Math.sin(a) * 40 * k]; }), [270, y, -40 * k], [270, y, 40 * k]]), "hull", { caps: [true, false] });
  s.lathe([-62, 25, 12], [-59, 25, 12], [[0, 9], [1.4, 10], [3, 9]], "ring", { round: 20 });
  const look = { at: DECK.at, scale: DECK.scale, turn: 0, depth: 700, eye: 100, light: SEAWARD };
  const box = solid(); // The paddle-box, and the bridge on the top of it.
  box.loft([-12, 14].map((z) => times(23, (i) => { const a = Math.PI * (i / 22); return [Math.cos(a) * 66, Math.sin(a) * 74 - 6, z]; })), "box", { caps: [true, true] }); box.tube(times(23, (i) => { const a = Math.PI * (i / 22); return [Math.cos(a) * 66, Math.sin(a) * 74 - 6, 15]; }), 3, "trim", { round: 8 }); times(9, (i) => { const a = Math.PI * (0.1 + i * 0.1); box.tube([[Math.cos(a) * 37, Math.sin(a) * 41 - 4, 15], [Math.cos(a) * 57, Math.sin(a) * 64 - 5, 15]], [2, 3.2], "vent", { round: 6 }); }); box.lathe([0, -6, 13], [0, -6, 17], [[0, 27], [2, 27], [3, 24], [3.4, 23], [3.5, 0.3]], "trim", { round: 26 }); box.lathe([0, -6, 16], [0, -6, 18], [[0, 20], [1.8, 19]], "box", { round: 24 }); box.block([0, 69, 0], [150, 3, 40], "trim"); for (const x of [-70, -42, -14]) box.tube([[x, 70, -16], [x, 104, -16]], 1.1, "rail", { round: 6 }); box.tube([[-72, 104, -16], [80, 104, -16]], 1.5, "rail", { round: 6 });
  const wood = { rail: matte(["#3a2618", "#7d5531", "#d79d53", "#ffe2a0"], { cuts: [0.3, 0.6, 0.95] }), hull: matte(["#1a1413", "#3a2b22", "#8d6a43"], { cuts: [0.4, 0.8] }), ring: matte(["#7a684c", "#c4aa78", "#fbe8b8"], { cuts: [0.4, 0.8] }), box: matte(["#4a3a2c", "#7e6446", "#b8935c"], { cuts: [0.4, 0.75] }), trim: matte(["#5c4528", "#b88a45", "#ffdf93"], { cuts: [0.36, 0.7] }), vent: matte(["#1f1713", "#33261d"], { cuts: [0.6] }) };
  const at = (x, z, turn, o) => ({ fine: true, x, z, turn, reach: [[x - 19, 43, -32], [x - 3, 43, -33]], ...o, pose: { face: { yaw: 172 - turn, pitch: 9 }, ...o.pose } });
  const back = [
    at(44, -13, 216, { seed: 21, kind: "man", pose: { pose: "lean" } }), at(70, -17, 205, { seed: 34, kind: "woman", pose: { pose: "gasp" }, reach: null }),
    at(97, -16, 212, { seed: 33, kind: "man", own: { hat: null, jacket: true, top: "slate" }, pose: { pose: "hat" }, hold: { right: "hat" }, reach: [[86, 121, -12], [92, 43, -33]] }), at(122, -14, 214, { seed: 29, kind: "woman", pose: { pose: "strain" } }),
    at(84, 9, 196, { seed: 47, kind: "child", pose: { pose: "point" }, reach: [[64, 55, 6], [91, 41, 0]] }), at(147, -17, 208, { seed: 26, kind: "man", pose: { pose: "point" }, reach: [[112, 88, -26], [140, 43, -33]] }), at(162, -15, 218, { seed: 35, kind: "man", own: { hat: "bowler", hatTint: "black", top: "black" }, pose: { pose: "lean" } }),
  ];
  const air = { air: "gold", tones: 4 };
  return { deck: S.print(s, { ...look, stuff: wood, fine: 1.5, off: 0.45, least: 6 }), crowd: C.crowd(back, { at: DECK.at, scale: DECK.scale, depth: 700, eye: 100, air: DUSK, light: SEAWARD, tones: 3, fine: 1.9, off: 0.56, least: 1.6 }), box: S.print(box, { ...look, at: [1352, 966], stuff: wood, fine: 1.5, off: 0.45, least: 6 }),
    captain: C.person("captain", { at: [1286, 874], scale: 1.16, light: SEAWARD, turn: 190, pose: { pose: "point", face: { yaw: -14, pitch: 28 }, hands: [[24, 112, 8], [16, 52, -14]], grip: ["point", "grip"] }, air: DUSK, tones: 3, off: 0.32, least: 3 }) };
}
// The brother, broad, both hands on the rail; Miss Elphinstone, dark and slender, between the two; Mrs. Elphinstone, short and in white, holds on to her.
const three = () => { const o = { air: DUSK, light: SEAWARD, scale: 1.46, depth: 700, eye: 100, tones: 5, off: 0.34, least: 1.1 }, y = DECK.at[1] + 7; return group(
  C.person("mrs-elphinstone", { ...o, at: [1131, y], turn: 170, pose: { pose: "gasp", face: { yaw: 6, pitch: 4 }, grip: ["flat", "grip"] }, reach: [null, [20, 62, -8]] }),
  C.person("miss-elphinstone", { ...o, at: [1090, y - 3], turn: 192, pose: { pose: "strain", face: { yaw: -20, pitch: 9 } }, reach: [[13, 45, 13], [22, 58, -9]] }),
  C.person("brother", { ...o, at: [1044, y + 3], turn: 188, state: "road", pose: { pose: "lean", face: { yaw: -22, pitch: 13 } }, reach: [[24, 45, 8], [23, 45, -9]] })); };

// One plain measure: a hundred feet, a mark for every ten, and a man at the foot of it.
const MAST = { x: 34, foot: 692, k: 5 };
const measure = () => { const { x, foot, k } = MAST, at = (v) => foot - v * k; return group(K.shape(P.joined([[[x - 0.9, at(0)], [x - 0.9, at(100)], [x + 0.9, at(100)], [x + 0.9, at(0)]], ...times(11, (i) => { const w = i % 5 ? 5 : 11, y = at(i * 10); return [[x + 0.9, y - 0.8], [x + w, y - 0.8], [x + w, y + 0.8], [x + 0.9, y + 0.8]]; }), [[x + 0.9, at(5.8) - 0.6], [x + 21, at(5.8) - 0.6], [x + 21, at(5.8) + 0.6], [x + 0.9, at(5.8) + 0.6]]]), "facet", "#2f2a26"), C.crowd([{ seed: 14, kind: "man", turn: 50, pose: "ease", own: { tall: 1, top: "black", legs: "black", hat: null, hair: "dark" } }], { at: [x + 15, foot + 1], scale: 0.29, air: "noon", off: 0.18, least: 0.7 })); };
// Rings on the water where something stands in it.
const rings = (list) => K.shape(P.joined(list.map(([x, y, w]) => [[x - w, y], [x - w * 0.3, y + 1.6], [x + w * 0.5, y + 1.2], [x + w, y - 0.6], [x + w * 0.4, y + 0.1], [x - w * 0.4, y + 0.4]])), "facet", "#f6f6e6");

// St George's Hill, far behind (u0016 ¶7–8): one is down with a leg shot away, and another keeps watch over it while it is mended.
const hill = () => { const dim = Object.fromEntries(["steel", "belly", "white", "brass", "rope", "void", "spark", "black", "inside"].map((k) => [k, k === "steel" || k === "white" ? matte(["#5d747b", "#9fb1b3"], { cuts: [0.6] }) : flat(k === "void" ? "#3f545b" : "#5a7077")])), o = { air: "far", stuff: dim, fine: 5, off: 0.26, least: 1.6 }; return group(C.fighter({ ...o, at: [120, 538], scale: 0.38, turn: 40, pose: { ...C.GAITS.stoop, ropes: { n: 0 } } }), C.fighter({ ...o, at: [160, 535], scale: 0.38, turn: 150, pose: { body: { at: [0, 30, 0], pitch: -14, roll: 30 }, feet: [[44, 0, 26], [30, 0, -36], [-34, 26, 20]], hood: { yaw: 10, pitch: -30 }, arm: false, ropes: { n: 0 } } })); };
// Where the ray that nobody sees strikes the water at her side (u0018 ¶26, ¶31).
const hit = () => S.plume([[948, W + 4, 12], [944, 686, 17], [946, 668, 17], [952, 650, 12], [962, 634, 7], [972, 622, 3]], { ...STEAM, tones: ["#dcc08a", "#efd8a2", "#fdf1c8"], cuts: [0.4, 0.62], light: [0.7, 0.6], seed: 61, cell: 1.6, off: 0.5, least: 20, loose: 0.5, form: 0.7, veil: "#f8e6b4", hold: (a, b) => (W + 1 - b) / 3 });

module.exports = { nearRiver, wash, twilight, flying, hill, hit, four, MAST, measure, rings, SEAWARD, steamer, three, farBank, guns, headless, HEADLESS, burst, splash, boiling, second, third, thirdSteam, coast, ram, burning, bowWave, wreck, narrator, dry, wet };
