// The House on the Edge of the Pit: what only the tours show, stop by stop. At rest the plate is the ninth day; here are the green
// night of the fall, the twilight in which the first man is lifted out of the cage, the moonlit night of the guns, the red light, and
// the morning on the ruin. All of it lies under the finished picture, and comes up with its stop.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const H = require("./sheen-house");
const Q = require("./sheen-pit");
const E = require("./sheen-earth");
const L = require("./sheen-light");
const { times, dice, group } = K;
const { clamp, field, noise, solid, matte, flat } = S;
const { wardrobe } = require("./cast-people");

const nz = noise(31), FT = 0.0575;
// See-through planes with hard edges: the dark, and a coloured light.
const night = (points, n = 1) => group(times(n, () => K.shape(points, "shade"))), wash = (points, tint, n = 1) => group(times(n, () => K.shape(points, "glow", tint)));

// ---- the rooms before anything has come in ----
const rooms = () => H.before({ fine: 0.8, off: 1.5, least: 64 });
const HOUSE = [[442, 406], [817, 406], [817, 441], [1095, 441], [1095, 493], [1383, 493], [1383, 800], [442, 800]];
// What stands in the hole: the sky of that hour.
const hole = (tint) => P.facet(E.WINDOW.map(([x, y]) => [576 + (x - 576) * 1.12, 614 + (y - 614) * 1.12]), tint, false);
// How that light falls into the room, in two steps.
const BEAM = [[560, 474], [650, 634], [866, 736], [820, 799], [510, 799], [492, 728]], CORE = [[566, 520], [640, 644], [800, 742], [742, 792], [536, 792], [506, 722]];

// ---- people in the rooms: [name, look and pose, [x, height, z] in feet, the way they look] ----
// The light comes to them from the hole: they are pale on that side and black on the other.
const AIR = { day: ["#101319", "#fff6dc", 0.84, 0.42], green: ["#08110e", "#a4ffb4", 0.88, 0.5], dusk: ["#0a1012", "#a9d2b4", 0.88, 0.42], red: ["#17070b", "#e2505c", 0.84, 0.6] };
function people(list, air = "day", more) {
  const all = solid(), made = list.map(([who, o, at, turn]) => { const b = C.body(who, { fine: true, ...o }); all.put(b, { at, turn: { yaw: turn }, scale: FT }); return { on: (p) => S.add(at, S.turning({ yaw: turn })(p.map((v) => v * FT))), marks: b.marks }; });
  const stuff = { ...wardrobe(AIR[air], { tones: 3 }), blade: S.metal(["#9aa3a5", "#ccd2d0", "#fbfcf4"], { cuts: [0.2, 0.6] }), arm: S.metal(["#0a0c10", "#3f4a54", "#98a4ab", "#fdfef8"], { cuts: [0.3, 0.55, 0.85] }) };
  return { all, made, print: () => S.print(all, { ...L.VIEW, stuff, light: { from: [-0.86, 0.42, 0.06], fill: 0.2, rim: 0.5 }, cast: false, hollow: 0.2, fine: 1.2, off: 0.7, least: 9, ...more }) };
}
const HERO = { state: "sheen", own: { close: true, beard: "short", wide: 1.3 } }, CURATE = { state: "house", own: { close: true } };

// Midnight, Day 4: thrown "against the oven handle and stunned", and the curate with a wet cloth over him (u0019 ¶23).
const stunned = () => people([
  ["narrator", { ...HERO, pose: { pose: "sit", hip: [0, 7, 0], neck: [-15, 45, 2], feet: [[44, 4, 12], [30, 4, -10]], toes: [-66, -60], hands: [[10, 6, 20], [6, 8, -18]], face: { yaw: 6, pitch: 22 } } }, [-5.1, 0, -2.6], 172],
  ["curate", { ...CURATE, pose: { pose: "kneel", neck: [15, 56, 0], hands: [[33, 52, 4], [22, 42, -8]], face: { yaw: 0, pitch: -26 } } }, [-8, 0, -2.4], 0],
], "green").print();
// He at the slit: on the rubbish under the hole, his hands on the beam (u0020 ¶4, u0021 ¶10–11, ¶16).
const watching = (air) => people([["narrator", { ...HERO, pose: { pose: "crouch", hip: [-7, 36, 0], neck: [10, 63, 0], feet: [[6, 0, 8], [-16, -8, -8]], hands: [[27, 66, 10], [25, 58, -10]], grip: ["grip", "grip"], face: { yaw: 0, pitch: 4 } } }, [-8.55, 0.55, -4.1], 172]], air).print();
// Stop 4: kneeling in the scullery beside the floor hole, trying to dig out ("Two feet, and no farther", u0021 ¶14).
function digging() {
  const g = people([["narrator", { ...HERO, pose: { pose: "kneel", hip: [0, 22, 0], neck: [28, 44, 0], hands: [[44, 16, 8], [34, 28, -8]], grip: ["grip", "grip"], face: { yaw: 0, pitch: -32 } } }, [-0.55, 0, -1.5], 176]], "day", { fine: 1.4, off: 0.9, least: 12 });
  const me = g.made[0], h1 = me.on([34, 28, -4]), h2 = me.on([44, 16, 6]), tip = S.add(h2, S.unit(S.sub(h2, h1)), 0.85);
  g.all.tube([h1, tip], 0.06, "wood", { round: 6 });
  g.all.block(tip, [0.42, 0.06, 0.34], "blade", { turn: { roll: -46 } });
  return g.print();
}
// Stop 8: alone at the scullery pump in the red light, listening for the Martians (u0023 ¶6-8).
const pumping = () => people([["narrator", { ...HERO, pose: { pose: "crouch", hip: [-2, 44, 0], neck: [16, 70, 0], feet: [[8, 0, 7], [-8, 0, -7]], hands: [[30, 64, 10], [26, 54, -10]], grip: ["grip", "flat"], face: { yaw: 0, pitch: -10 } } }, [0.3, 0, -4.1], 16]], "red", { fine: 1.4, off: 0.9, least: 12 }).print();
// "With one last touch of humanity I turned the blade back and struck him with the butt. He went headlong forward" (u0022 ¶17).
function blow() {
  const g = people([
    ["curate", { ...CURATE, pose: { pose: "run", hip: [0, 41, 0], neck: [27, 62, 0], arch: [2, 5, 0], feet: [[-34, 16, 5], [6, 0, -5]], hands: [[58, 62, 17], [52, 44, -15]], grip: ["flat", "flat"], toes: [60, -8], face: { yaw: 0, pitch: 12 } } }, [-7.1, 0, -2.3], 178],
    ["narrator", { ...HERO, pose: { pose: "run", hip: [2, 47, 0], neck: [15, 75, 0], arch: [-4, 3, 0], feet: [[24, 0, 6], [-30, 9, -6]], toes: [-8, 56], hands: [[36, 88, 6], [-20, 60, -20]], grip: ["fist", "loose"], elbows: [[-0.3, 0.8, 0.6], [-0.5, -0.4, -0.8]], face: { yaw: 0, pitch: -6 } } }, [-4.35, 0, -1.6], 174],
  ]), me = g.made[1], a = me.on([34, 86, 6]), b = me.on([50, 98, 6]), u = S.unit(S.sub(b, a)), v = S.unit([-u[1], u[0], 0]), p = (s, t, z) => S.add(S.add(S.add(a, u, s), v, t), [0, 0, 1], z);
  // The chopper, its back to the front.
  g.all.tube([S.add(a, u, -0.25), S.add(a, u, 0.62)], 0.075, "wood", { round: 6 }); g.all.sheet([[p(0.6, 0.12, 0), p(1.45, 0.12, 0)], [p(0.6, -0.46, 0), p(1.45, -0.52, 0)]], "blade");
  return g.print();
}
// "Then a heavy body was dragged across the floor of the kitchen towards the opening" (u0022 ¶20).
function dragged() {
  const g = people([["curate", { ...CURATE, pose: { pose: "lie", hip: [0, 9, 0], neck: [-34, 20, 2], arch: [0, 2, 0], feet: [[47, 3, 9], [44, 4, -9]], toes: [20, 34], hands: [[8, 3, 27], [-10, 3, -24]], face3: [0, 1, 0], face: { yaw: 0, pitch: 18 } } }, [-7.5, 0.16, -2.2], 8]]), way = [[-13, 2.4, -5], [-11.6, 3.1, -4.7], [-10.3, 3.35, -3.9], [-9.1, 3, -2.9], [-8.45, 2, -1.7], [-8.4, 0.8, -1.25], [-8.5, 0.2, -2], [-8.4, 0.7, -3], [-8.1, 1.65, -2.8], [-7.85, 1.5, -1.8], [-7.75, 0.7, -1.3]], line = S.curve(way, 9);
  g.all.tube(line, (t) => (0.36 - 0.17 * t) * (1 + 0.12 * Math.abs(((t * 34) % 1) * 2 - 1)), "arm", { round: 10 });
  return g.print();
}
// The way that he has gone so far lies behind him on the floor.
const swept = () => S.print(H.inOne([H.swath(true)]), { ...H.PRESS, stuff: { ...H.PRESS.stuff, floor: flat("#6e5148"), dust: flat("#d9d0bd"), crumb: matte(["#8d8375", "#f2ead8"], { cuts: [0.6] }) }, light: { from: [-0.6, 0.7, 0.2], fill: 0.2, rim: 0 }, fine: 1.2, off: 0.9, least: 12, under: null });
// The machine at the hole, as the room sees it: dark before the light, with its glass (u0022 ¶18).
const before = () => C.handler({ ...Q.CRAB, air: "moon", pose: Q.STAND, light: { from: [-0.5, 0.62, -0.6], fill: 0.16, rim: 0.9 }, stuff: { ...DIM("#0c1118", "#33414e"), brass: matte(["#4a3a26", "#b99a63"], { cuts: [0.5] }), hide: matte(["#50453a", "#8f7e6b"], { cuts: [0.3] }), eye: flat("#040506"), pane: flat("#1a2622") }, fine: 1.4, off: 0.7, least: 12, clip: Q.INSIDE });

// ---- out of doors by night ----
const SKY = ["#17233a", "#1e3144", "#28424f", "#365659", "#4b6d64", "#688772"], dark = (a, b) => matte([a, b], { cuts: [0.62] });
function nightSky() {
  const f = field([0, 0, 1404, 640], (x, y) => (x > 640 && y > 230 ? -5 : 0.05 + 0.85 * (y / 590) ** 1.5) + (nz.many(x / 260, y / 60, 2) - 0.5) * 0.1, [-9, 0.2, 0.36, 0.52, 0.68, 0.82], SKY, { cell: 9, off: 1.8, soft: 3, least: 900 }), r = dice(12);
  return group(f, K.shape(P.joined(times(26, () => { const x = r(8, 640), y = r(20, 500), q = r(0.9, 1.7); return [[x - q, y], [x, y - q], [x + q, y], [x, y + q]]; })), "facet", "#dfe9dc"));
}
// The pit without the sun: only its form.
function nightPit() {
  const rim = (x) => K.heightAt(Q.RIM, x) + (nz.many(x / 22, 3, 3) - 0.5) * 9, foot = (x) => K.heightAt(Q.FOOT, x);
  const walls = field([0, 548, 460, 280], (x, y) => { const a = rim(x), f = (y - a) / (foot(x) - a); return f < 0 ? -5 : clamp(0.5 - 0.3 * f + (nz.many(x / 34 + f * 0.7, f * 1.1, 2) - 0.5) * 0.9, 0.02, 2); }, [-0.9, 0.34, 0.6], ["#1c1c1d", "#2b2b28", "#44443a"], { cell: 4, off: 1.4, least: 130, soft: 1 });
  const ground = field([0, 706, 460, 256], (x, y) => { const f = (y - foot(x)) / 240; return f < -0.02 ? -5 : 0.6 - 0.1 * f + (nz.many(x / (30 + 90 * f), y / (5 + 16 * f), 2) - 0.5) * 0.9; }, [-0.9, 0.42, 0.68], ["#232320", "#323129", "#4a493b"], { cell: 4, off: 1.6, least: 170, soft: 1 });
  return group(walls, ground);
}
const DIM = (a, b, glass = "#0c1114") => ({ ...Object.fromEntries(["steel", "belly", "white", "brass", "rope", "inside", "black", "hide", "arm", "lid"].map((k) => [k, dark(a, b)])), spark: flat(b), eye: flat("#050607"), gleam: flat(b), glass: flat(glass), pane: flat(glass), void: flat("#07090c") });
const farTower = () => C.fighter({ at: [150, 588], scale: 2.62, turn: 58, air: "moon", light: { from: [0.6, 0.5, 0.3], fill: 0.2 }, pose: C.GAITS.empty, stuff: DIM("#10161d", "#71858c"), fine: 1.2, off: 0.8, least: 12 });

// ---- the first man ----
// "With its legs contracted, crumpled, and abbreviated" it stands "across the corner of the pit"; in its hood are the oily gleam and the
// bright eyes, and over its shoulder a tentacle has gone to the cage on its back (u0021 ¶10–11).
const CROUCH = { at: [240, 872], scale: 4.35, turn: 40, depth: 420, eye: 6 };
function firstMan() {
  const glare = { from: [-0.9, 0.12, 0.42], fill: 0.12, rim: 0.7 }, two = (a, b, c) => S.metal([a, b, c], { cuts: [0.42, 0.8] }), on = S.viewer(CROUCH), [mx, my] = [350, 506], near = 90;
  const it = C.fighter({ ...CROUCH, air: "moon", light: glare, pose: { body: { at: [0, 30, 0], pitch: -6 }, feet: [[25, 0, 21], [27, 0, -21], [-25, 0, 3]], knees: [1, 1, 1], hood: { yaw: 14, pitch: -4 }, arm: false, ropes: { swing: [0, 0], n: 3 } }, stuff: { ...DIM("#0c1512", "#5e8f72"), steel: two("#0c1413", "#2e4a40", "#a9e0a8"), brass: two("#17150d", "#4b4f2c", "#c6dc8d"), belly: matte(["#080d0c", "#2c4338"], { cuts: [0.62] }) }, fine: 1.1, off: 1, least: 26 });
  // Where the man hangs, in the space of the machine: nearer to the slit than the machine is, and on the sheet at mx, my.
  const back = S.turning({ yaw: -CROUCH.turn }), k = CROUCH.depth / (CROUCH.depth - near), end = back([(mx - CROUCH.at[0]) / CROUCH.scale / k, ((CROUCH.at[1] - my) / CROUCH.scale - CROUCH.eye) / k + CROUCH.eye, near]), s = solid(), up = (p, d) => S.add(p, back(d));
  s.tube(S.curve([[-8, 34, 6], [-20, 48, 10], [-22, 66, 12], S.lerp([-22, 78, 14], end, 0.5), up(end, [-5, 7, 0]), up(end, [0.4, 6, 0]), up(end, [2, 1, 1]), up(end, [0, -0.6, 2.2]), up(end, [-2, 0.4, 0])], 8), [1.6, 1.4, 1.1, 0.8, 0.6, 0.5], "steel", { round: 8 });
  const rope = S.print(s, { ...CROUCH, light: { from: [-0.9, 0.2, 0.4], fill: 0.2, rim: 0.6 }, stuff: { steel: matte(["#0b1312", "#8fc79a"], { cuts: [0.55] }) }, fine: 1.6, off: 0.5, least: 5 });
  const man = C.person("anyone", { seed: 5, kind: "man", at: [mx - 3, my + 16], scale: 0.3, turn: 28, air: ["#0a1512", "#d4ffbe", 0.75, 0.55], pose: { pose: "run", hip: [0, 50, 0], neck: [-6, 80, 0], feet: [[-24, 20, 9], [22, 12, -9]], hands: [[27, 104, 16], [-25, 100, -16]] }, own: { build: [1.24, 1.5], tall: 1, jacket: true, open: 0.6, top: "black", legs: "black", shirt: "white", collar: "white", hat: null, hair: "greyhair", skin: "skin", moustache: true, beard: false }, fine: 3, off: 0.3, least: 1.4 });
  // In the hood: the eyes, that shine, and the wet gleam over them.
  const [hx, hy] = on([17, 49, 5]), eye = (x, y, q, lean) => P.facet(K.turned(K.ring(x, y, q, q * 0.62, 12), lean, x, y), "#e4ffc0", false);
  return group(it, P.pen([[hx - 13, hy - 5], [hx - 4, hy - 14], [hx + 9, hy - 13]], 2.6, { tint: "#5d8a60" }), eye(hx - 6.5, hy + 1, 5.4, 24), eye(hx + 7, hy - 1, 4.8, -20), wash(K.ring(mx, my - 2, 54, 50, 30), "#e2ffc8", 2), wash(K.ring(mx, my - 2, 37, 35, 26), "#e2ffc8", 3), rope, man);
}
// The mound that has risen, and the green fire that comes and goes beside it.
const flames = (tint, k, list) => K.shape(P.joined(list.map(([x, h, q]) => P.flame(x, 742, 22 * k * q, h * k, q * 3))), "facet", tint);
const FLAMES = [[20, 70, 1], [40, 118, 1.3], [62, 84, 1.1], [80, 48, 0.8]];
const fire = () => group(wash(K.ring(48, 690, 160, 120, 32), "#8bff9a", 2), wash(K.ring(48, 700, 96, 84, 28), "#b8ffae", 2), P.facet(K.rough([[84, 764], [104, 716], [128, 676], [150, 646], [166, 640], [186, 658], [212, 706], [244, 764]], { amp: 2, seed: 8 }), "#20343a", false), P.facet([[84, 764], [104, 716], [128, 676], [150, 646], [160, 644], [146, 690], [128, 734], [120, 766]], "#6fae92", false), flames("#4fbf70", 1, FLAMES), flames("#dcffcf", 0.6, FLAMES));

// ---- six guns, and six again ----
// Heard and not seen: strokes at the edge of the sky, six, a gap, and six (u0021 ¶16).
function guns() {
  const moon = [384, 462], stroke = (x) => [[x - 1.6, 562], [x - 1.2, 538], [x + 1.2, 538], [x + 1.6, 562]];
  // "Bars and patches of white moonlight", and a pale glow from the machine that he cannot see.
  const lit = field([0, 716, 460, 246], (x, y) => { const f = (y - K.heightAt(Q.FOOT, x)) / 240; return f < 0.05 ? -5 : 0.5 + (nz.many(x / (40 + 60 * f) + 9, y / (5 + 9 * f), 2) - 0.5) * 1.3; }, [0.6], ["#8d9c9b"], { cell: 4, off: 1.4, least: 260, soft: 1 });
  return group(lit, wash(K.ring(...moon, 46, 46, 30), "#e4eef2"), wash(K.ring(...moon, 31, 31, 26), "#e4eef2"), P.facet(K.ring(...moon, 18, 18, 20), "#f8f8ea", false), P.facet(K.ring(moon[0] + 5, moon[1] - 4, 5, 3.4, 8), "#dfe2d2", false),
    K.shape(P.joined([...times(6, (i) => stroke(246 + i * 8.6)), ...times(6, (i) => stroke(332 + i * 8.6))]), "facet", "#ffe9ae"), wash(K.ring(424, 900, 80, 60, 28), "#d9f5c4", 2), wash(K.ring(428, 910, 44, 34, 24), "#e9ffd8", 2));
}

// ---- the red light ----
// "The fronds of the red weed had grown right across the hole" (u0023 ¶7).
function shut() {
  const s = solid(), r = dice(83), w = E.WINDOW, mid = [574, 634];
  times(34, () => { let [a, b] = [r(0, 1), r(0, 1)]; if (a + b > 1) [a, b] = [1 - a, 1 - b]; const at = [w[0][0] + (w[1][0] - w[0][0]) * a + (w[2][0] - w[0][0]) * b, w[0][1] + (w[1][1] - w[0][1]) * a + (w[2][1] - w[0][1]) * b], d = S.unit([(mid[0] - at[0]) / 80 + r(-0.7, 0.7), 0.5 + r(-0.2, 0.9), 0]); E.branch(s, [at[0] - d[0] * 12, -at[1] - d[1] * 12, r(-6, 6)], d, r(13, 20), r, 2); });
  return S.print(s, { at: [0, 0], scale: 1, light: { from: [-0.3, 0.5, -0.4], fill: 0.24, rim: 1 }, stuff: { weed: matte(["#3d0b16", "#7f1a2b", "#c2394a"], { cuts: [0.36, 0.64] }) }, fine: 1.2, off: 0.7, least: 12 });
}

// ---- the fifteenth day ----
// "I stood upon it, and looked": a blue sky, crows in the empty pit (u0023 ¶13–19).
const blue = () => field([0, 0, 1404, 640], (x, y) => (x > 720 && y > 200 ? -5 : 0.1 + 0.7 * (y / 600)), [-9, 0.26, 0.44, 0.62], ["#5f9fc9", "#79b1d2", "#98c5da", "#bcdadf"], { cell: 12, off: 1.4, soft: 3, least: 900 });
const free = () => C.person("narrator", { state: "sheen", at: [484, 338], scale: 2.5, turn: 158, air: "noon", light: { from: Q.DAY.from, fill: 0.36 }, pose: { pose: "ease", feet: [[7, 5, 8], [-7, 0, -8]], hands: [[16, 82, 12], [5, 44, -15]], face: { yaw: 0, pitch: -12 } }, own: { close: true, beard: "short", wide: 1.3 }, fine: 1.3, off: 0.6, least: 9, tones: 3 });
// Crows over what the Martians have left of the dead (u0023 ¶13). They sit where at rest the cylinder lies.
function crows() {
  const crow = (x, y, q, f) => [[-9, 0], [-4, -4.6], [2, -6], [5, -9], [8, -9.6], [12.5, -7.6], [8.6, -6.6], [7, -2], [3, 1.4], [1.4, 1.6], [1.6, 4.6], [0.6, 4.6], [0, 1.6], [-4, 1.4], [-13, 4.4]].map(([a, b]) => [x + a * q * f, y + b * q]), bone = (x, y, l, a) => { const c = Math.cos(a), s = Math.sin(a); return [[-l, -1], [l, -1.3], [l, 1.3], [-l, 1]].map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };
  const rib = times(9, (i) => bone(120 + i * 7, 872 - (i % 2) * 2, 8, 1.25 + i * 0.05)), r = dice(5), scattered = times(12, () => bone(r(80, 250), r(866, 904), r(6, 13), r(-0.6, 0.6)));
  return group(P.facet(K.rough(K.ring(168, 888, 96, 20, 16), { amp: 3, seed: 4 }), "#a08d66", false), K.shape(P.joined([...rib, ...scattered, K.ring(200, 872, 8, 7, 8), K.ring(100, 884, 7.6, 6.6, 8)]), "facet", "#f1ead2"), K.shape(P.joined([crow(132, 858, 1.7, 1), crow(214, 860, 1.9, -1), crow(84, 878, 1.6, 1), crow(172, 892, 2, 1), crow(250, 896, 1.7, -1)]), "facet", "#14161a"));
}

module.exports = { HOUSE, BEAM, CORE, night, wash, rooms, hole, stunned, watching, digging, pumping, blow, dragged, swept, before, nightSky, nightPit, farTower, firstMan, fire, guns, shut, blue, free, crows };
