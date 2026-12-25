// The House on the Edge of the Pit: the pit in the hard sunlight of the ninth day, and the earth that lies on the house.
// Everything here is out of doors, and as bright as the house is dark.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const L = require("./sheen-light");
const { times, dice, group } = K;
const { clamp, step, mix, field, noise, solid, matte, metal, flat } = S;

// The edge of the cut: the outer wall of the house stands on it. FLOOR is the floor of the house.
const WALL = 423, FLOOR = 800, on = S.viewer(L.VIEW);
const nz = noise(17), nq = noise(41);
const DAY = { from: [-0.62, 0.74, 0.22], fill: 0.4, rim: 0.4 };

// ---- far away ----
const RIM = [[-10, 600], [40, 583], [96, 578], [160, 569], [236, 566], [330, 572], [420, 584], [520, 600], [720, 640]];
const FOOT = [[-10, 742], [120, 722], [300, 716], [460, 736], [720, 800]];
const rim = (x) => K.heightAt(RIM, x) + (nz.many(x / 22, 3, 3) - 0.5) * 11, foot = (x) => K.heightAt(FOOT, x) + (nz.many(x / 40, 9, 2) - 0.5) * 10;
const sky = () => field([0, 0, 1404, 640], (x, y) => (x > 720 && y > 200 ? -5 : 0.06 + 0.8 * (y / 600) ** 1.25 + 0.16 * Math.min(1.5, x / 730)) + (nz.many(x / 260, y / 60, 2) - 0.5) * 0.12, [-9, ...times(7, (i) => 0.17 + i * 0.115)], ["#8fbccb", "#a3c8d0", "#b7d3d3", "#cadcd4", "#dbe5d6", "#e9ecd8", "#f3f1dc", "#fbf7e4"], { cell: 7, off: 1.2, soft: 4, least: 500 });
function far() {
  // The road to Mortlake: a few roofs and trees that still stand beyond the heaps.
  const r = dice(6), roofs = [[8, 566, 30, 18, "#b98e78"], [44, 566, 22, 15, "#c4a893"], [250, 560, 26, 17, "#bf9a85"], [286, 562, 20, 13, "#c9b3a0"], [338, 566, 30, 19, "#b98e78"]].map(([x, y, w, h, t]) => group(P.facet([[x, y + 14], [x, y - h * 0.4], [x + w * 0.2, y - h], [x + w * 0.8, y - h], [x + w, y - h * 0.4], [x + w, y + 14]], t, false), P.facet([[x, y - h * 0.4], [x + w * 0.2, y - h], [x + w * 0.8, y - h], [x + w, y - h * 0.4]], mix(t, "#6b4a44", 0.35), false)));
  const trees = S.billow([[70, 556, 13], [84, 560, 11], [58, 562, 9], [206, 556, 10], [220, 552, 13], [234, 559, 9], [318, 560, 10], [376, 562, 13], [392, 566, 10]].flatMap(([x, y, q]) => [[x, y, q, 3], ...times(3, () => [x + r(-q, q) * 0.7, y + r(-q, q) * 0.5, q * r(0.4, 0.65), q * 0.6])]), { tones: ["#7f9a86", "#97ad92", "#b3c2a2"], cuts: [0.5, 0.78], cell: 1.6, off: 0.6, least: 16, seed: 8 });
  return group(roofs, trees);
}
// The walls of the pit: gravel, sand, and blue clay under it, lit from the left. The weed has climbed the side.
const walls = () => field([0, 548, 730, 280], (x, y) => { const a = rim(x), b = foot(x), f = (y - a) / (b - a); if (f < 0) return -5; const ribs = nz.many(x / 34 + f * 0.7, f * 1.1, 3) - 0.5; return clamp(0.6 - 0.42 * f + ribs * 0.9 + 0.2 * step(60, 330, x) - 0.3 * step(0.86, 1, f), 0.02, 2); }, [-0.9, 0.2, 0.36, 0.52, 0.68, 0.86], ["#7d6a55", "#98805f", "#b59a6d", "#cdb37f", "#e2cb96", "#f5e4b6"], { cell: 3, off: 0.8, least: 40, soft: 1 });
const weed = () => field([0, 560, 460, 260], (x, y) => { const a = rim(x), b = foot(x), f = (y - a) / (b - a); return 0.3 + 0.62 * f + (nq.many(x / 15, y / 11, 3) - 0.5) * 1.7 - 0.55 * step(1.02, 1.3, f) - 0.5 * step(0.35, 0.05, f) - 0.35 * step(120, 260, x) * step(420, 330, x); }, [0.92, 1.14], ["#a32638", "#d34550"], { cell: 2, off: 0.6, least: 14, soft: 1 });
const ground = () => field([0, 700, 730, 262], (x, y) => { const f = (y - foot(x)) / 240; if (f < -0.02) return -5; return 0.72 - 0.2 * f + (nz.many(x / (26 + 90 * f), y / (4 + 16 * f), 3) - 0.5) * 0.85 - 0.2 * step(260, 420, x) * f; }, [-0.9, 0.36, 0.5, 0.64, 0.8], ["#ab946c", "#c4ad7f", "#d9c596", "#ead9ad", "#f8edca"], { cell: 3, off: 1, least: 90, soft: 1 });

// ---- the cylinder ----
// "The still glowing cylinder" (u0019 ¶35), thirty yards across, open, with the crust of its flight upon it and the plates of its lining.
function cylinder() {
  const s = solid(), rr = noise(3), axis = S.unit([0.3, 0.86, 0.42]), u = S.unit(S.cross(axis, [0, 0, 1])), v = S.cross(u, axis), at = (h, a, q) => S.add(S.add(S.add([0, 0, 0], axis, h), u, Math.cos(a) * q), v, Math.sin(a) * q), ring = (h, q, rough = 0) => times(72, (i) => { const a = (Math.PI * 2 * i) / 72; return at(h, a, q * (1 + rough * (rr.many(i / 3.2, h / 5, 3) - 0.5) * (i > 66 ? (72 - i) / 6 : 1))); });
  s.loft([ring(-44, 45, 0.1), ...times(9, (i) => ring(-38 + i * 4.6, 45, 0.11)), ring(1.4, 44.6, 0.04), ring(2, 43.4)], "crust", { caps: [false, false] });
  s.loft([ring(2, 43.6), ring(2.2, 40.6), ring(1.2, 39.8)], "lip", { caps: [false, false] });
  s.loft([ring(1.4, 40), ring(-8, 39.4), ring(-20, 38), ring(-26, 20), ring(-26, 0.5)], "inside", { caps: [false, false] });
  // The rods and plates that strengthened its walls: some are out already.
  for (let i = 0; i < 26; i++) if (![3, 4, 5, 11, 12, 20].includes(i)) { const a = (Math.PI * 2 * i) / 26; s.tube([at(1, a, 39.2), at(-19, a, 37.4)], 0.95, "rod", { round: 6 }); }
  return S.print(s, { at: [172, 926], scale: 3.25, depth: 420, eye: 60, light: DAY, stuff: { crust: matte(["#4a3b33", "#6b5546", "#8f745b", "#b59773", "#d8bd93"], { cuts: [0.34, 0.52, 0.7, 0.92] }), lip: metal(["#8a8272", "#c9c1a6", "#fbf6e0"], { cuts: [0.3, 0.6] }), inside: matte(["#17161a", "#2a272b", "#4a4340", "#776757"], { cuts: [0.46, 0.62, 0.86] }), rod: metal(["#2b2d33", "#6f757a", "#c9cdc8", "#fbfaf0"], { cuts: [0.24, 0.5, 0.8] }) }, fine: 1.4, off: 0.7, least: 13 });
}
// The melting (u0021 ¶7–8): a body like a milk can, a pear-shaped vessel over it, a basin, a mound of bluish dust, and white bars.
const MELT = { light: DAY, fine: 2, off: 0.4, least: 4 };
function melter() {
  const s = solid(); s.lathe([0, 0, 0], [0, 13, 0], [[0, 4.6], [8, 4.6], [10, 2.7], [12, 2.7], [12.6, 3.6]], "steel", { round: 20 }); s.lathe([1.2, 14.6, 0], [2.6, 22, 0], [[0, 0.8], [1.4, 2.4], [3.4, 3.6], [5.6, 2.8], [7.4, 1.2]], "brass", { round: 18 }); s.lathe([8.6, 0, 1], [8.6, 2, 1], [[0, 3], [1.6, 3.8], [1.8, 3.3]], "steel", { round: 18 }); s.tube([[2, 8, 3], [5, 6, 3], [8, 2.4, 2]], 0.5, "steel", { round: 7 });
  return S.print(s, { ...MELT, at: [52, 742], scale: 3.5, depth: 300, eye: 12, stuff: C.stuffs("noon", true) });
}
function bars() {
  const s = solid(), r = dice(4); for (let k = 0; k < 5; k++) for (let i = 0; i < 6 - k; i++) s.block([(i - (5 - k) / 2) * 3.1 + r(-0.3, 0.3), k * 1.5 + 0.7, r(-0.6, 0.6)], [2.6, 1.3, 11], "bar", { turn: { yaw: r(-3, 3) } });
  return S.print(s, { ...MELT, at: [238, 742], scale: 3, turn: { yaw: 32 }, depth: 260, eye: 18, stuff: { bar: matte(["#8fa0a6", "#c3ced0", "#eef2ec", "#ffffff"], { cuts: [0.4, 0.62, 0.84] }) } });
}
const heap = () => field([84, 668, 130, 84], (x, y) => { const t = Math.abs(x - 146) / 56, top = 676 + 62 * t ** 1.25; return y < top || t > 1 ? -5 : 0.62 - 0.55 * ((x - 122) / 80) + (nz.many(x / 9, y / 6, 3) - 0.5) * 0.5 - (y - top) / 190; }, [-0.9, 0.3, 0.5, 0.7], ["#64788a", "#7f95a3", "#a2b5bb", "#cad5d0"], { cell: 2, off: 0.5, least: 8, soft: 1 });
const vapour = () => { const o = { tones: ["#7fae80", "#9cc692", "#bcdcaa", "#dbeec8"], cuts: [0.38, 0.58, 0.78], light: [-0.6, 0.75], loose: 0.5, form: 0.7, veil: "#c2dfae" }; return S.plume([[62, 662, 7], [60, 630, 12], [50, 590, 19], [30, 540, 25], [0, 490, 26], [-34, 450, 18]], { ...o, seed: 12, cell: 1.8, off: 0.6, least: 24 }); };
const tower = () => C.fighter({ at: [150, 588], scale: 2.62, turn: 58, air: "noon", light: { from: DAY.from, fill: 0.36 }, pose: C.GAITS.empty, ...C.LEAN, off: 0.62, least: 10 });
const masters = () => group(C.martian({ at: [372, 912], scale: 9.5, turn: 160, air: "noon", light: DAY, pose: { reach: 0.5 }, off: 0.4, least: 4 }), C.martian({ at: [300, 742], scale: 5.4, turn: 30, air: "noon", light: DAY, pose: { reach: 0.4 }, off: 0.4, least: 3 }));

// ---- the handling-machine at the wall ----
// It stands on the side of the pit, and its glass looks in at the hole (u0022 ¶18, ¶20).
const CRAB = { at: [519, 693], scale: 17, turn: 10, depth: 90, eye: 6 };
const AGAINST = { steel: metal(["#080b10", "#121922", "#1f2934", "#33414e", "#61727f", "#a9bac2"], { cuts: [0.16, 0.36, 0.54, 0.78, 1.02] }), belly: metal(["#050709", "#0d1218", "#1a222b", "#2c3843"], { cuts: [0.26, 0.5, 0.84] }), brass: metal(["#1d1610", "#4a3a26", "#8d7347", "#d9c08a"], { cuts: [0.24, 0.5, 0.86] }), pane: S.flat("#1a2622"), hide: matte(["#2c251f", "#50453a", "#7f705f", "#b3a48e"], { cuts: [0.1, 0.22, 0.44] }), lid: matte(["#231d18", "#463b31"], { cuts: [0.26] }), eye: matte(["#040506", "#0e1012"], { cuts: [0.9] }), gleam: S.flat("#dfe8e2") };
const STAND = { feet: [[-0.6, -8, 11.8], [11, 2, -8], [-7.6, -7.6, 9.4], [-11.6, -6, 3], [-9, -3, -9]], long: [[-9, -5, 7]], dig: false }, INSIDE = ([x, y]) => x > 482 && x < 676 && y > 466 && y < 730 && y < 730 - (x - 491) * 0.38 && x > 478 + (727 - y) * 0.3;
// Out in the sun it glitters; from the room one sees its lower side against the light.
const crabOut = () => C.handler({ ...CRAB, air: "noon", pose: STAND, light: { from: DAY.from, fill: 0.3, rim: 0.6 }, clip: ([x]) => x < WALL + 6, fine: 1.4, off: 0.7, least: 14 });
const crabIn = () => C.handler({ ...CRAB, air: "moon", pose: STAND, light: { from: [-0.5, 0.62, -0.6], fill: 0.16, rim: 0.9 }, stuff: AGAINST, fine: 2, off: 0.55, least: 8, clip: INSIDE });

module.exports = { RIM, FOOT, sky, far, walls, weed, ground, cylinder, heap, bars, melter, vapour, tower, masters, crabOut, crabIn, CRAB, STAND, INSIDE, WALL, FLOOR, on, DAY };
