// The House on the Edge of the Pit: the four rooms and what is in them, as solids in feet. See sheen-light.js for the measures.
"use strict";

const K = require("../../kit/shapes");
const S = require("./sculpt");
const L = require("./sheen-light");
const C = require("./cast");
const { wardrobe } = require("./cast-people");
const { times, dice, group } = K;
const { solid, matte, metal, mix, add, curve, clamp } = S;
const { X, BACK, HIGH, DOOR, HOLE, VIEW } = L;

const quad = (s, a, b, c, d, stuff) => s.sheet([[a, b], [d, c]], stuff);
// The shell: floors, walls and ceilings, seen from within.
function shell() {
  const s = solid(), F = 0;
  // Kitchen: quarry tiles, the outer wall round the hole, the wall with the paper, a ceiling that has come down.
  quad(s, [X.hole, 0, F], [X.scullery, 0, F], [X.scullery, 0, BACK.kitchen], [X.hole, 0, BACK.kitchen], "floor");
  quad(s, [X.scullery, 0, F], [X.end, 0, F], [X.end, 0, BACK.cellar], [X.scullery, 0, BACK.cellar], "earth");
  quad(s, [X.hole, 0, BACK.kitchen], [X.kitchen, 0, BACK.kitchen], [X.kitchen, HIGH.kitchen, BACK.kitchen], [X.hole, HIGH.kitchen, BACK.kitchen], "paper");
  quad(s, [X.hole, HIGH.kitchen, 0], [X.kitchen, HIGH.kitchen, 0], [X.kitchen, HIGH.kitchen, BACK.kitchen], [X.hole, HIGH.kitchen, BACK.kitchen], "ceiling");
  // The outer wall in strips, with the hole left out of it.
  const N = 60; for (let i = 0; i < N; i++) { const z0 = (BACK.kitchen * i) / N, z1 = (BACK.kitchen * (i + 1)) / N, z = (z0 + z1) / 2; let lo = null, hi = null; for (let y = 0; y < HIGH.kitchen; y += 0.05) if (L.near3(z, y) < 0.12 * Math.sin(z * 7) * Math.sin(y * 5)) { lo ??= y; hi = y; } for (const [a, b] of lo === null ? [[0, HIGH.kitchen]] : [[0, lo], [hi, HIGH.kitchen]]) quad(s, [X.hole, a, z0], [X.hole, a, z1], [X.hole, b, z1], [X.hole, b, z0], "plaster"); }
  // Scullery and cellar.
  quad(s, [X.kitchen + 0.4, 0, BACK.scullery], [X.scullery, 0, BACK.scullery], [X.scullery, HIGH.scullery, BACK.scullery], [X.kitchen + 0.4, HIGH.scullery, BACK.scullery], "wash");
  quad(s, [X.kitchen + 0.4, HIGH.scullery, 0], [X.scullery, HIGH.scullery, 0], [X.scullery, HIGH.scullery, BACK.scullery], [X.kitchen + 0.4, HIGH.scullery, BACK.scullery], "ceiling");
  quad(s, [X.kitchen + 0.4, 0, DOOR.deep], [X.kitchen + 0.4, 0, BACK.scullery], [X.kitchen + 0.4, HIGH.scullery, BACK.scullery], [X.kitchen + 0.4, HIGH.scullery, DOOR.deep], "wash");
  quad(s, [X.scullery, 0, DOOR.deep], [X.scullery, 0, BACK.scullery], [X.scullery, HIGH.scullery, BACK.scullery], [X.scullery, HIGH.scullery, DOOR.deep], "wash");
  quad(s, [X.scullery, DOOR.high, 0.1], [X.scullery, DOOR.high, DOOR.deep], [X.scullery, HIGH.scullery, DOOR.deep], [X.scullery, HIGH.scullery, 0.1], "wash");
  quad(s, [X.scullery + 0.4, 0, BACK.cellar], [X.end, 0, BACK.cellar], [X.end, HIGH.cellar, BACK.cellar], [X.scullery + 0.4, HIGH.cellar, BACK.cellar], "brick");
  quad(s, [X.end, 0, F], [X.end, 0, BACK.cellar], [X.end, HIGH.cellar, BACK.cellar], [X.end, HIGH.cellar, F], "brick");
  quad(s, [X.scullery + 0.4, HIGH.cellar, 0], [X.end, HIGH.cellar, 0], [X.end, HIGH.cellar, BACK.cellar], [X.scullery + 0.4, HIGH.cellar, BACK.cellar], "ceiling");
  return s;
}
// The kitchen: the window that the garden has come in by, the table under it, the dresser, the range (u0019 ¶34).
function kitchen() {
  const s = solid(), z = BACK.kitchen, r = dice(4);
  // Dresser: pale green, plates above, copper and tin below.
  const dx = -7.1; s.block([dx, 1.5, z + 0.8], [2.9, 3, 1.5], "green"); s.block([dx, 3.08, z + 0.85], [3.1, 0.16, 1.7], "green"); s.block([dx, 5.2, z + 0.12], [2.8, 4.2, 0.16], "greendark"); for (const y of [4.3, 5.4, 6.5]) s.block([dx, y, z + 0.45], [2.8, 0.1, 0.7], "green"); for (const q of [-1.4, 1.4]) s.block([dx + q, 5.2, z + 0.45], [0.12, 4.2, 0.75], "green"); s.block([dx, 7.32, z + 0.5], [3.1, 0.2, 0.9], "green");
  for (const [y, n] of [[4.36, 3], [5.46, 4], [6.55, 3]]) times(n, (i) => { const x = dx - 1.1 + (i * 2.2) / (n - 1) + r(-0.1, 0.1); s.lathe([x, y + 0.42, z + 0.3], [x, y + 0.46, z + 0.42], [[0, 0.42], [0.1, 0.36], [0.11, 0.02]], "china", { round: 16 }); });
  for (const [x, w] of [[-0.95, 0.42], [0, 0.5], [0.95, 0.4]]) { s.lathe([dx + x, 3.16, z + 1.1], [dx + x, 4, z + 1.1], [[0, w * 0.9], [0.1, w], [0.62, w * 0.86], [0.7, w * 0.95]], x ? "tin" : "copper", { round: 16 }); }
  for (const x of [-0.7, 0.7]) s.block([dx + x, 1.4, z + 1.58], [1.2, 2, 0.06], "greendark");
  // The range in its chimney, and the coloured sheets above it.
  const gx = -4.75; s.block([gx, 1.35, z + 0.9], [2.3, 2.7, 1.8], "black"); s.block([gx, 2.8, z + 0.95], [2.5, 0.18, 1.95], "black"); s.block([gx, 4.6, z + 0.2], [2.5, 0.22, 0.7], "wood"); s.block([gx - 0.3, 1.5, z + 1.84], [1.1, 1.2, 0.08], "blackedge"); s.tube([[gx - 0.75, 2.24, z + 1.95], [gx + 0.15, 2.24, z + 1.95]], 0.06, "steel", { round: 7 }); s.lathe([gx + 0.5, 2.9, z + 0.9], [gx + 0.5, 3.7, z + 0.9], [[0, 0.42], [0.5, 0.42], [0.66, 0.2], [0.8, 0.06]], "copper", { round: 14 });
  for (const [x, y, w, h, t] of [[-0.62, 6.1, 0.95, 1.3, "print1"], [0.5, 6.2, 0.9, 1.2, "print2"]]) s.sheet([[[gx + x - w / 2, y + h / 2, z + 0.06], [gx + x + w / 2, y + h / 2, z + 0.06]], [[gx + x - w / 2, y, z + 0.12], [gx + x + w / 2, y, z + 0.1]], [[gx + x - w / 2 + 0.06, y - h / 2, z + 0.42], [gx + x + w / 2 + 0.05, y - h / 2 + 0.1, z + 0.26]]], t);
  return s;
}
// Garden mould through the burst window and over the table: a slope of it, with the frame hanging in it and a drainpipe.
function mould() {
  const s = solid(), nz = S.noise(6), z = BACK.kitchen;
  s.block([-9.9, 5.2, z + 0.1], [2.3, 0.2, 0.3], "wood"); s.block([-11, 3.9, z + 0.1], [0.2, 2.8, 0.3], "wood"); s.block([-8.8, 3.9, z + 0.1], [0.2, 2.8, 0.3], "wood");
  s.tube(curve([[-10.9, 5.6, z + 0.3], [-10.1, 4.9, z + 0.5], [-9.2, 4.7, z + 0.7]], 5), 0.17, "tin", { round: 9 });
  // It fills the window, lies high on the table, and falls from its edge to the floor.
  const slope = [[0, 4.5], [0.6, 4.2], [1.8, 3.35], [3.2, 2.95], [4, 2.1], [5, 0.9], [6.6, 0]], top = (x, zz) => { const f = zz - z, w = Math.exp(-(Math.abs((x + 10) / (1.75 + f * 0.2)) ** 3)), ragged = (nz.many(x * 1.7, zz * 1.7, 3) - 0.5) * 1.9; return Math.max(-0.1, w * (K.heightAt(slope, f) + ragged * Math.min(1, 0.2 + f * 0.4))); };
  s.sheet(times(19, (i) => { const x = X.hole + 0.02 + (i / 18) * 4.4; return times(21, (k) => { const zz = z + 0.02 + (k / 20) * 6.4; return [x, top(x, zz), zz]; }); }), "mould");
  // The corner of the table that still stands out of it.
  s.block([-8.4, 2.6, z + 2.7], [3.2, 0.14, 1.9], "wood", { turn: { roll: 2, yaw: -6 } }); for (const [a, b] of [[-7.05, 3.4], [-7.1, 1.9]]) s.block([a, 1.2, z + b], [0.2, 2.4, 0.2], "wood");
  return s;
}
// The heap of broken bricks under the hole and the beam that crosses it: together they make the three-cornered window.
function rubble() {
  const s = solid(), r = dice(21), heap = (n, x0, x1, z0, z1, high, stuff = "brickbat") => times(n, () => { const x = r(x0, x1), z = r(z0, z1), f = 1 - (x - x0) / (x1 - x0), y = high * f * r(0, 1) ** 0.8; s.block([x, y + 0.12, z], [r(0.45, 0.78), 0.24, 0.36], stuff, { turn: { yaw: r(0, 180), pitch: r(-32, 32), roll: r(-30, 30) } }); });
  heap(30, X.hole + 0.1, X.hole + 1.7, -8.8, -0.6, 1.5); heap(12, X.hole + 1, X.hole + 3.6, -8, -0.6, 0.35);
  s.tube([[X.hole - 0.1, 0.9, -9.3], [X.hole + 0.12, 7.9, -3.3]], 0.34, "wood", { round: 4 });
  s.tube([[X.hole + 0.1, 7.5, -0.3], [-7.4, 6.2, -5.4]], 0.24, "wood", { round: 4 });
  return s;
}
// The scullery: the copper in its brickwork, the sink and the pump, the door into the pantry with its shelves behind it.
function scullery() {
  const s = solid(), z = BACK.scullery;
  s.block([-2.2, 1.4, z + 1.05], [1.7, 2.8, 2.1], "brick"); s.lathe([-2.2, 2.8, z + 1.05], [-2.2, 3.2, z + 1.05], [[0, 0.82], [0.1, 0.84], [0.16, 0.78], [0.2, 0.1]], "copper", { round: 20 }); s.lathe([-2.2, 3, z + 1.05], [-2.2, 3.3, z + 1.05], [[0, 0.74], [0.09, 0.72], [0.1, 0.05]], "wood", { round: 18 }); s.block([-2.2, 0.8, z + 2.12], [0.7, 0.7, 0.06], "black");
  // Pantry: dark, with its shelves and what is still on them.
  s.block([0.1, 3.3, z + 0.02], [2.1, 6.6, 0.05], "void"); for (const q of [-1.1, 1.1]) s.block([0.1 + q, 3.3, z + 0.1], [0.16, 6.7, 0.24], "wood"); s.block([0.1, 6.7, z + 0.1], [2.4, 0.18, 0.24], "wood");
  for (const y of [2.2, 3.7, 5.05]) s.block([0.1, y, z + 0.1], [2, 0.09, 0.08], "wood");
  for (const [x, y, w, h, t] of [[-0.6, 2.25, 0.18, 0.72, "glass"], [-0.25, 2.25, 0.18, 0.72, "glass"], [0.5, 2.25, 0.3, 0.42, "tin"], [-0.45, 3.75, 0.36, 0.44, "tin"], [0.35, 3.75, 0.36, 0.44, "tin"], [0.55, 5.15, 0.2, 0.3, "tin"]]) s.lathe([x + 0.1, y, z + 0.18], [x + 0.1, y + h, z + 0.18], t === "glass" ? [[0, w], [h * 0.6, w], [h * 0.74, w * 0.4], [h, w * 0.36]] : [[0, w], [h, w], [h + 0.01, 0.02]], t, { round: 12 });
  // On the nail hung the meat chopper (u0022 ¶17): the wall is paler where it was.
  s.block([-2.4, 5.1, z + 0.03], [0.56, 0.86, 0.02], "ghost"); s.block([-2.6, 5.8, z + 0.03], [0.16, 0.62, 0.02], "ghost"); s.ball([-2.6, 6.16, z + 0.08], 0.05, "iron", { n: 5, m: 7 });
  // Sink and pump in the corner.
  s.block([1.65, 2.5, z + 1.6], [1.4, 0.6, 2.4], "stone"); s.block([1.65, 1.1, z + 0.9], [1.1, 2.2, 0.3], "brick"); s.block([1.65, 1.1, z + 2.4], [1.1, 2.2, 0.3], "brick");
  s.lathe([1.7, 2.8, z + 0.7], [1.7, 5.6, z + 0.7], [[0, 0.24], [1.5, 0.2], [1.55, 0.3], [2.3, 0.3], [2.4, 0.2], [2.7, 0.06]], "iron", { round: 14 }); s.tube(curve([[1.6, 4.3, z + 0.8], [1.35, 4.3, z + 1.4], [1.3, 3.9, z + 1.6]], 5), 0.1, "iron", { round: 8 }); s.tube(curve([[1.75, 5.3, z + 0.7], [1.2, 5.5, z + 1.5], [0.9, 4.2, z + 2.1]], 6), [0.09, 0.08, 0.07], "iron", { round: 7 });
  return s;
}
// The floor of the kitchen in the dust of fallen plaster, with the crockery that the blow has thrown about. On the ninth day a strip
// of it is swept clean, from the middle of the room to the hole: "a heavy body—I knew too well what" was dragged there (u0022 ¶20).
const way = (x) => -1.55 - 2.5 * clamp((-5.6 - x) / 4.6) ** 1.5 + 0.1 * Math.sin(x * 3), BROAD = 0.86, BEGIN = -4.9;
function dust(swept) {
  const s = solid(), nz = S.noise(12), r = dice(31), N = 40, start = (x) => (swept ? BROAD * Math.sqrt(clamp((BEGIN - x) / 0.8)) : 0);
  for (const [near, far] of [[(x) => way(x) + start(x), () => -0.05], [() => -7.6, (x) => way(x) - start(x)]]) { let run = []; const flush = () => { if (run.length > 1) s.sheet(run, "dust"); run = []; }; for (let i = 0; i <= N; i++) { const x = -10.4 + (i * 7) / N, a = near(x) + (start(x) ? (nz.many(x * 4, near(x), 2) - 0.5) * 0.2 : 0.01), b = far(x) + (start(x) ? (nz.many(x * 4, far(x) + 9, 2) - 0.5) * 0.2 : -0.01), end = 1 - clamp((x + 4.3) / 0.8), m = (a + b) / 2, h = ((b - a) / 2) * end; if (h <= 0.05) { flush(); continue; } run.push([0, 0.33, 0.67, 1].map((t) => [x, 0.02, m - h + 2 * h * t])); } flush(); }
  times(30, () => { const x = r(-9, -3.8), z = r(-6.4, -0.4), q = r(0.1, 0.24); if (Math.abs(z - way(x)) < 1.1) return; s.lathe([x, 0.05, z], [x + r(-0.1, 0.1), 0.12, z + 0.05], [[0, q], [0.04, q * 1.1], [0.05, 0.02]], "china", { round: 5 }); });
  if (swept) s.put(swath());
  return s;
}
// What the body has pushed aside lies as a low ridge along both edges; its heels have drawn two lines.
function swath(bare) {
  const s = solid(), r = dice(44), N = 26, X0 = -10.2, at = (t) => X0 + (BEGIN - X0) * t;
  if (bare) s.sheet(times(N + 1, (i) => { const x = at(i / N), w = BROAD * Math.sqrt(clamp((BEGIN - x) / 0.8) || 0.001); return [-1, 0, 1].map((k) => [x, 0.025, way(x) + k * w]); }), "floor");
  for (const k of [-1, 1]) times(46, (i) => { const x = at((i + r(0, 1)) / 46), q = r(0.07, 0.2) * (i % 5 ? 1 : 1.35), z = way(x) + k * (BROAD * Math.sqrt(clamp((BEGIN - x) / 0.8)) + r(-0.06, 0.12)); s.ball([x, q * 0.5, z], [q * r(1, 1.7), q * 0.8, q], "crumb", { n: 4, m: 7, turn: { yaw: r(0, 180) } }); });
  for (const k of [-0.34, 0.26]) s.sheet(times(15, (i) => { const x = at(0.12 + 0.8 * (i / 14)), z = way(x) + k + 0.05 * Math.sin(i * 1.7), w = 0.055 * Math.sin((Math.PI * (i + 0.4)) / 14.8); return [[x, 0.035, z - w], [x, 0.035, z + w]]; }), "dust");
  return s;
}
// The coal cellar (u0022 ¶21–26): coal in the corner, firewood, and the door that a Martian has opened.
// few: a third of the lumps, and larger, for the days on which nobody looks into the corner.
function cellar(few) {
  const s = solid(), r = dice(8), much = few ? 1.6 : 1, lump = (x, y, z, q0) => { const q = q0 * much; s.ball([x, y, z], [q, q * r(0.6, 0.9), q * r(0.7, 1)], "coal", { n: 4, m: 6, turn: { yaw: r(0, 180), roll: r(-40, 40) }, shape: ([a, b, c]) => { const k = 0.82 + 0.3 * Math.abs(Math.sin(a * 5 + b * 3 + x * 9)); return [a * k, b * k, c * k]; } }); };
  // Behind him it lies high against the wall; in front he has pulled it over himself.
  const back = (x, z) => 0.2 + 3.9 * clamp((x - 4.6) / 3.6) ** 1.1 * clamp((-0.9 - z) / 3.4) ** 0.5 + 0.9 * clamp((x - 6.9) / 1.4);
  times(few ? 52 : 150, () => { const x = r(4.5, X.end - 0.15), z = r(BACK.cellar + 0.2, -1.5), q = r(0.16, 0.3 + 0.2 * clamp((x - 4.6) / 1.5)); lump(x, back(x, z) - r(0, 0.35), z, q); });
  const front = (x) => 0.3 + 1.35 * clamp((x - 5.5) / 0.8) * clamp((8.7 - x) / 1.2) ** 0.4;
  times(few ? 30 : 95, () => { const x = r(5.6, X.end - 0.12), f = r(0, 1), q = r(0.15, 0.33); lump(x, (front(x) - 0.12) * f ** 0.6, r(-0.4, 0.12) - q * 0.5 - 0.35 * f, q); }); times(14, () => lump(r(3.6, 5.4), 0.12, r(-2, -0.2), r(0.09, 0.2)));
  // Firewood, split and sawn off.
  for (const [a, b, w] of [[[5.9, 0.62, -0.05], [7.9, 1.75, -0.2], 0.21], [[6.2, 2.0, -0.55], [8.2, 1.55, -0.1], 0.2], [[5.5, 0.16, 0.02], [7.1, 0.3, 0.1], 0.19], [[6.7, 0.3, 0.05], [8.3, 0.75, 0], 0.2]]) s.tube([a, b], [w, w * 0.92], "log", { round: 6 });
  s.block([X.scullery + 1.45, 3.1, DOOR.deep - 0.1], [2.2, 6.2, 0.14], "door", { turn: { yaw: -8 } }); for (const y of [1, 3.2, 5.4]) s.block([X.scullery + 1.45, y, DOOR.deep + 0.02], [2.1, 0.4, 0.1], "door", { turn: { yaw: -8 } });
  s.tube([[X.scullery + 2.2, 3.35, DOOR.deep + 0.42], [X.scullery + 2.5, 3.35, DOOR.deep + 0.46]], 0.07, "steel", { round: 6 });
  return s;
}
// The narrator on the ninth day: boots, a flannel shirt, a week's beard. He sits in the corner with the coal over his lap. One boot
// is out of it. He looks at what has touched it, and he bites his hand so as not to scream (u0022 ¶25).
const FOOT = 0.058, HIM = { at: [7.12, 0.3, -1.5], turn: 162 }, TOE = 72;
function man(own = {}) {
  const s = solid(), pose = { pose: "sit", hip: [0, 7, 0], neck: [-13, 47, 0], arch: [-4, -1, 0], feet: [[13, 5, 9], [42, 2, -8]], toes: [-10, -TOE], hands: [[21, 27, 9], [0, 50, 0]], grip: ["grip", "fist"], elbows: [[-0.2, -0.5, 0.8], [-0.5, -0.62, -1]], face: { yaw: -20, pitch: -13 }, ...own.pose };
  const make = () => C.body("narrator", { state: "sheen", fine: true, own: { close: true, beard: "short", wide: 1.4, fear: true, legs: "grey", boots: "leather", braces: "brown", tall: 1, gaze: { yaw: 17, pitch: -3 }, ...own.look }, pose }), first = make().marks, bite = add(first.head, S.turning(first.look)(own.bite || [7.9, -3, -1]));
  pose.hands = [pose.hands[0], bite]; const k = make(), place = (p) => add(HIM.at, S.turning({ yaw: HIM.turn })(p.map((v) => v * FOOT))), f = pose.feet[1];
  s.put(k, { at: HIM.at, turn: { yaw: HIM.turn }, scale: FOOT }); s.marks = { head: place(k.marks.head), heel: place(add([f[0], f[1] + 5, f[2]], S.turning({ pitch: TOE, yaw: -8 })([-2, -7.8, 0]))) };
  return s;
}
// The arm (u0022 ¶18–28): "a long metallic snake of tentacle", "like an elephant's trunk more than anything else", "a black worm swaying its blind head".
const ARM = [[-15.4, 1.9, -5.2], [-14, 2.2, -5.1], [-12.6, 2.75, -5], [-11.2, 3.05, -4.6], [-9.8, 2.35, -3.7], [-8.6, 0.8, -3], [-7.2, 0.5, -2.4], [-5.9, 1.5, -1.9], [-4.7, 3.5, -1.6], [-3.4, 4.7, -1.4], [-1.9, 4.4, -1.2], [-0.6, 2.7, -1], [0.7, 1.7, -0.9], [2, 2.4, -0.7], [2.75, 3.9, -0.6], [3.5, 4.4, -0.7], [4.02, 3.8, -0.75], [4.2, 2.6, -0.75], [3.98, 1.35, -0.7], [3.98, 0.72, -0.65], [4.28, 0.46, -0.62], [4.5, 0.5, -0.6]];
function arm() {
  const s = solid(), c = curve(ARM, 14), n = c.length - 1, long = c.slice(1).reduce((t, p, i) => t + S.len(S.sub(p, c[i])), 0), pitch = 0.34, parts = 9;
  const wide = (t) => (0.44 - 0.27 * t ** 0.9) * (t > 0.965 ? 1 + 0.3 * Math.sin(((t - 0.965) / 0.035) * Math.PI * 0.8) : 1), ring = (t) => 1 + 0.13 * Math.abs((((t * long) / pitch) % 1) * 2 - 1);
  for (let k = 0; k < parts; k++) { const a = Math.round((n * k) / parts), b = Math.round((n * (k + 1)) / parts), fine = []; for (let i = a; i < b; i++) for (let j = 0; j < 5; j++) fine.push([S.lerp(c[i], c[i + 1], j / 5), (i + j / 5) / n]); fine.push([c[b], b / n]); s.tube(fine.map((q) => q[0]), fine.map(([, t]) => wide(t) * ring(t)), "arm", { round: 12, caps: [k === 0, k === parts - 1] }); }
  const [e, d] = [c[n], S.unit(S.sub(c[n], c[n - 4]))]; s.ball(add(e, d, 0.02), [0.2, 0.2, 0.2], "arm", { n: 8, m: 12 });
  s.marks = { tip: add(e, d, 0.2), line: c };
  return s;
}

// ---- light and colour ----
// Three colours to a stuff: in the dark, in the glare of the hole, in the sun. Six tones are mixed from them.
const DARK = "#0d0c10", worn = (a, b, c) => matte([a, mix(a, b, 0.55), b, mix(b, c, 0.4), mix(b, c, 0.72), c], { cuts: [0.12, 0.26, 0.4, 0.56, 0.8] });
const STUFF = Object.fromEntries(Object.entries({ floor: [DARK, "#43302c", "#c9a88c"], dust: ["#100f12", "#5a5049", "#fdf6e2"], crumb: ["#1c1a1b", "#867b6f", "#fffaea"], ghost: ["#17171c", "#8b8a86", "#fbf6e8"], earth: [DARK, "#2c2726", "#a89c88"], paper: ["#0f1016", "#3d4a5c", "#e6e8e0"], ceiling: ["#0b0a0d", "#2f2b2b", "#cfc6b4"], plaster: [DARK, "#4a4544", "#efe6d2"], wash: ["#0d0c11", "#3a3a40", "#dad6c8"], brick: ["#0c0a0c", "#3f2b27", "#c99a82"], green: ["#0f1412", "#44594c", "#d3dfc4"], greendark: ["#0b0f0e", "#2b3a33", "#9fb096"], china: ["#14151b", "#5c6470", "#fbf8ec"], tin: ["#0f1013", "#4f5459", "#f0f2ee"], copper: ["#140c0a", "#6d3c26", "#ffd2a0"], black: ["#08080a", "#1f1f22", "#8d8a86"], blackedge: ["#08080a", "#2b2b2e", "#9d9a94"], steel: ["#101216", "#5a626a", "#fbfcf5"], print1: ["#14100f", "#6d4a35", "#f2cf9a"], print2: ["#0f1214", "#3f5a60", "#cfe0d6"], wood: ["#0c0908", "#40301f", "#d9b98a"], mould: ["#0a0807", "#2e2219", "#a98a62"], brickbat: ["#0f0a0a", "#5a3830", "#f0c6a6"], stone: ["#0d0d10", "#4a4a4c", "#dcd8cc"], iron: ["#0c0c0f", "#4a4e54", "#dfe2de"], glass: ["#07100c", "#1f3a2c", "#b6d8bc"], coal: ["#070709", "#1d1d22", "#8e9096"], door: ["#0b0908", "#2c2118", "#b8986c"], arm: ["#0a0c10", "#56616b", "#fdfef8"], log: ["#0c0908", "#4a3524", "#e0bf8e"] }).map(([k, v]) => [k, worn(...v)]));
STUFF.void = S.flat("#060608");
// What he wears, in the same dark; the whites of his eyes keep a little more light than they get.
for (const [k, m] of Object.entries(wardrobe(["#0a0c11", "#dfe3d6", 0.86, 0.42], { tones: 6 }))) STUFF[k] ??= matte(m.tones, { cuts: m.tones.slice(1).map((_, i) => 0.13 + 0.13 * i) });
STUFF.white = matte(["#3a3d40", "#8e9492", "#d6d9d0", "#fbfaf0"], { cuts: [0.05, 0.2, 0.34] });
const POLISHED = new Set(["arm", "copper", "tin", "steel"]);
// The light of a set of rooms, as a lamp for the press.
function lampOf(rooms) {
  const light = L.lighting(rooms);
  return (p, n, m, shut, name) => {
    if (p[0] < X.hole - 0.15) return 0.12 + 0.5 * (1 - n[2]) ** 1.6 * clamp(0.5 + S.dot(n, L.SUN)) + 0.12 * Math.max(0, n[1]);
    // Round the hole the wall is black: only its broken edge takes the light.
    if (name === "plaster") return 0.02 + 0.5 * clamp((0.2 - L.near3(p[2], p[1])) / 0.2);
    const t = L.tone(light.sun(p) * Math.max(0, S.dot(n, L.SUN)) * 3 + light.glare(p, n), p[0]) - shut * 0.4;
    // Plaster dust is pale in the shade too: so it is seen where it has been swept away.
    if (name === "dust" || name === "crumb") return 0.36 + 0.5 * t;
    if (!POLISHED.has(name)) return t;
    return Math.max(t * 0.7, light.sees(p, [2 * n[2] * n[0], 2 * n[2] * n[1], 2 * n[2] * n[2] - 1]) * 1.1);
  };
}
const PRESS = { ...VIEW, stuff: STUFF, cast: false, hollow: 0.2 }, inOne = (list) => { const all = solid(); for (const s of list) all.put(s); return all; };
/** The rooms on the ninth day as one drawing, and the last of them once more and finer, for the man in it. */
function draw() {
  const rooms = [kitchen(), mould(), dust(true), rubble(), scullery(), cellar(), arm()], o = { ...PRESS, lamp: lampOf(rooms) }, all = inOne([shell(), ...rooms, man()]), seam = 1086;
  return group(S.print(all, { ...o, fine: 1.2, off: 0.8, least: 16, clip: ([x]) => x < seam + 5 }), S.print(all, { ...o, fine: 1.9, off: 0.44, least: 7, under: null, clip: ([x]) => x >= seam }));
}
/** The same rooms on the other days: nothing has come in yet. With fewer strokes, for only the tours show them. */
function before(more) { const rooms = [kitchen(), mould(), dust(), rubble(), scullery(), cellar(true)]; return S.print(inOne([shell(), ...rooms]), { ...PRESS, lamp: lampOf(rooms), fine: 1, off: 0.9, least: 24, ...more }); }

module.exports = { draw, before, swath, lampOf, PRESS, inOne, way, dust, man, shell, kitchen, mould, rubble, scullery, cellar, arm, ARM, quad };
