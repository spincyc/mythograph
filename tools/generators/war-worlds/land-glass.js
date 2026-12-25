// What hangs in the balloon: the rim of the car, and on it a field-glass that looks at the two brothers on that same Monday morning.
// On the left the narrator and the curate in the empty house at Halliford (Book II, chapter 1), on the right his brother with
// Miss and Mrs Elphinstone where their lane meets the Great North Road at Barnet (Book I, chapter 16).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const S = require("./sculpt");
const C = require("./cast");
const { layer, shape } = require("./land-country");
const { annulus } = require("./land-acts");
const { matte, metal, solid, step, clamp } = S;

const R = 97, LEFT = [1006, 818], RIGHT = [1258, 818]; // what one sees, and the middle of each eyepiece
const circle = (c, r, n = 44) => K.ring(c[0], c[1], r, r, n);
const FINE = { off: 0.31, least: 3, tones: 4 }; // how closely the people in the glass are drawn
// A part cut to a round window. Everything convex can cut like this.
function through(part, c, r = R + 1) {
  const w = circle(c, r, 40), n = w.length, turn = Math.sign(w.reduce((s, [x, y], i) => { const [X, Y] = w[(i + 1) % n]; return s + x * Y - X * y; }, 0));
  const cut = (pts) => w.reduce((p, a, i) => { const b = w[(i + 1) % n], side = (q) => turn * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); return p.flatMap((q, k) => { const o = p[(k + p.length - 1) % p.length], s = side(q), t = side(o), m = () => { const f = t / (t - s); return [o[0] + (q[0] - o[0]) * f, o[1] + (q[1] - o[1]) * f]; }; return s >= 0 ? (t >= 0 ? [q] : [m(), q]) : t >= 0 ? [m()] : []; }); }, pts);
  return { structures: part.structures.map((s) => ({ ...s, points: cut(s.points) })).filter((s) => s.points.length > 2), lines: [] };
}
const within = (c, r = R + 2) => ([x, y]) => Math.hypot(x - c[0], y - c[1]) < r;
const box = (x0, y0, x1, y1, tint) => P.facet([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], tint, false);

// The children's schoolroom: globes, forms and copybooks, and outside the windows the smoke.
function halliford() {
  const [x, y] = LEFT, at = (a, b) => [x + a, y + b], on = within(LEFT), nz = S.noise(3);
  const wall = layer([x - 100, y - 100, 200, 200], (X, Y) => 0.5 + (x - X) / 190 + (nz.many(X / 60, Y / 60, 2) - 0.5) * 0.3, [-9, 0.36, 0.62], ["#8b7a62", "#a89473", "#c4ae88"], { cell: 5, off: 1, least: 60 });
  const pane = [[-88, -84], [-14, -78], [-14, 26], [-88, 30]].map(([a, b]) => at(a, b));
  const out = K.group(P.facet(pane, "#e9efdf", false), P.facet([at(-88, -30), at(-14, -34), at(-14, 26), at(-88, 30)], "#cfdcc6", false));
  const bank = (y0, rise, wave, tint, seed) => P.facet([at(-88, 31), ...K.times(20, (i) => { const u = -88 + (i * 74) / 19; return at(u, y0 - rise * Math.sin((i / 19) * 2.6 + 0.3) + wave * (nz.many(i / 3.2, seed, 2) - 0.5)); }), at(-14, 27)], tint, false);
  const smoke = K.group(P.facet([at(-88, -34), at(-70, -47), at(-52, -36), at(-52, -8), at(-88, -8)], "#b98f76", false), P.facet([at(-91, -32), at(-70, -50), at(-49, -34), at(-52, -32), at(-70, -45), at(-88, -29)], "#6f5a50", false), P.facet([at(-44, -20), at(-36, -38), at(-26, -44), at(-14, -36), at(-14, 0), at(-44, 0)], "#8ea377", false), bank(-16, 5, 9, "#8d8480", 2), bank(4, 6, 4, "#1f191c", 5), S.plume([[...at(-96, 12), 15], [...at(-78, 2), 13], [...at(-62, 9), 11], [...at(-44, 3), 14], [...at(-26, 9), 12], [...at(-10, 2), 14]], { tones: ["#1f191c", "#3a3136", "#5f5556"], cuts: [0.46, 0.74], cell: 1.5, off: 0.55, least: 9, seed: 6, loose: 0.9, hold: (X, Y) => (X < x - 14 && X > x - 88 && Y < y + 28 ? 1 : 0) }));
  const bar = (a, b, w, t) => P.facet(K.ribbon([a, b], w, w), t, false);
  const frame = K.group([[-88, 1], [-51, 1], [-14, 1]].map(([a], i) => bar(at(a, -86), at(a, 32), i === 1 ? 4 : 7, "#efe3c6")), [[-84, -80], [-26, -27], [30, 27]].map(([a, b], i) => bar(at(-92, a), at(-10, b), i === 2 ? 7 : 4.4, i === 2 ? "#d9c8a4" : "#efe3c6")), P.facet([at(-94, 33), at(-6, 30), at(-3, 36), at(-94, 40)], "#8f7a58", false));
  // A low desk with a globe on it, and copybooks.
  const s = solid(); s.tube([[0, 2, 0], [0, 7, 0]], [7, 2.4], "wood"); s.ball([0, 21, 0], 13, "globe", { n: 18, m: 26 }); s.tube(K.times(13, (i) => { const a = -1.2 + (i / 12) * 3.5; return [14.6 * Math.cos(a), 21 + 14.6 * Math.sin(a), 0]; }), 0.8, "brass", { round: 6 });
  const globe = S.print(s, { at: at(12, 28), scale: 1.12, turn: 20, depth: 500, eye: 20, light: S.LIGHTS.noon, stuff: { wood: matte(["#3a271a", "#6a492e", "#94693f"]), brass: matte(["#6b4a22", "#b98a3e", "#f0cf83"]), globe: matte(["#3d5b63", "#5f8589", "#8fb0a8", "#cfdcc4"]) }, clip: on, least: 2 });
  const lands = K.group(P.facet([at(6, -2), at(13, -5), at(17, 1), at(13, 7), at(15, 13), at(9, 10), at(5, 4)], "#c9b27c"), P.facet([at(18, -6), at(22, -3), at(22, 4), at(19, 2)], "#b39a66"));
  const desk = K.group(P.facet([at(-8, 28), at(44, 28), at(54, 37), at(-14, 37)], "#a37a4c", false), P.facet([at(-14, 37), at(54, 37), at(54, 43), at(-14, 43)], "#6b4a2d", false), P.facet([at(-4, 43), at(2, 43), at(2, 100), at(-4, 100)], "#543821", false), P.facet([at(28, 33), at(42, 32), at(45, 35), at(30, 36)], "#e9dfc6", false), P.facet([at(29, 31), at(42, 30), at(44, 32), at(31, 33.5)], "#3f5f7d", false));
  const him = C.person("narrator", { state: "scalded", pose: { pose: "ease", hands: [[19, 92, 9], [3, 42, -14]], neck: [3, 82, 0], face: { yaw: -8, pitch: 4 } }, at: at(-26, 124), scale: 1.86, turn: 148, air: "noon", own: { close: true }, clip: on, ...FINE });
  const curate = C.person("curate", { state: "hill", pose: { pose: "sit", hands: [[21, 53, 3], [21, 52, -3]], grip: ["grip", "grip"], neck: [5, 57, 0], face: { yaw: 10, pitch: 14 } }, at: at(56, 104), scale: 1.86, turn: 150, air: "noon", own: { close: true }, clip: on, ...FINE });
  const form = K.group(P.facet([at(26, 62), at(100, 62), at(100, 69), at(26, 69)], "#7b5735", false), P.facet([at(40, 69), at(46, 69), at(46, 100), at(40, 100)], "#4c331f", false));
  const light = P.glow([at(-88, 30), at(-14, 26), at(30, 100), at(-60, 100)], "#fff3cf");
  return through(K.group(wall, out, smoke, frame, light, globe, lands, desk, form, curate, him), LEFT);
}

// The lane, the pony chaise and, beyond, the road.
function barnet() {
  const [x, y] = RIGHT, at = (a, b) => [x + a, y + b], on = within(RIGHT), rnd = K.dice(21);
  const sky = K.group(box(x - 100, y - 100, x + 100, y + 100, "#93bccb"), P.facet([at(-100, -52), at(-40, -60), at(20, -54), at(100, -60), at(100, 0), at(-100, 0)], "#bfd3cd"));
  const house = (a, w, h, tint, roof) => K.group(P.facet([at(a, 0), at(a, -h), at(a + w, -h), at(a + w, 0)], tint, false), P.facet([at(a - 3, -h), at(a + w * 0.2, -h - 15), at(a + w * 0.8, -h - 15), at(a + w + 3, -h)], roof, false), K.times(3, (i) => box(x + a + w * (0.16 + 0.27 * i), y - h + 8, x + a + w * (0.3 + 0.27 * i), y - h + 22, "#5b5a58")));
  const villas = K.group(house(-34, 34, 34, "#ece2cb", "#7b6a62"), house(6, 40, 30, "#e4d6ba", "#83594a"), house(54, 46, 36, "#efe6d0", "#6f625c"), house(-88, 44, 38, "#b77a5c", "#4a332c"));
  const burning = [S.plume([[...at(-66, -48), 9], [...at(-60, -66), 15], [...at(-38, -84), 22], [...at(0, -98), 28]], { tones: ["#2c2320", "#51433c", "#7e6a5b"], cuts: [0.42, 0.7], cell: 1.5, off: 0.5, least: 12, seed: 4, loose: 0.8 }),
    K.group([[-84, 16, 22], [-71, 22, 34], [-57, 18, 27], [-46, 12, 17]].map(([a, w, h], i) => K.group(P.facet([at(a - w / 2, -34), at(a - w * 0.42, -44), at(a - w * 0.14, -40), at(a + (i % 2 ? 3 : -3), -36 - h), at(a + w * 0.22, -44), at(a + w * 0.5, -48), at(a + w / 2, -34)], "#d2401a"), P.facet([at(a - w * 0.26, -34), at(a - w * 0.1, -42), at(a + (i % 2 ? 2 : -2), -36 - h * 0.62), at(a + w * 0.26, -40), at(a + w * 0.26, -34)], "#ffb02e"))))];
  // The stream of people in its bank of dust: heads and shoulders, all going one way.
  const row = (z, n, scale, air, y0, shift, seed) => C.crowd(K.times(n, (i) => ({ seed: seed + i * 3, x: i * ((14 + (i % 3) * 2) / scale), z: ((i * 7) % 3) * 8, turn: 8 + ((i * 31) % 26) - 13, pose: ["walk", "run", "carry", "walk", "flee", "walk"][i % 6] === "flee" ? "run" : ["walk", "run", "carry", "walk", "run", "walk"][i % 6] })), { at: at(shift, y0), scale, turn: 0, air, tones: 2, clip: on, least: 8, off: 0.65 });
  const dust = (y0, y1, tint, seed) => { const q = S.noise(seed); return P.facet([at(-100, y1), ...K.times(26, (i) => at(-100 + i * 8, y0 - 9 * q.many(i / 2.4, seed, 2))), at(100, y1)], tint); };
  // Heads and hats without number, seen against the dust.
  const mass = (y0, n, h, tints, seed) => { const r = K.dice(seed), all = tints.map(() => []); for (let i = 0; i < n; i++) { const a = -104 + (i * 208) / n + r(-3, 3), b = y0 - r(0, h * 0.5), q = h * r(0.85, 1.1), lean = q * 0.12, hat = r(); all[Math.floor(r() * tints.length)].push([at(a - q * 0.36, b + q * 1.5), at(a - q * 0.34, b + q * 0.44), at(a - q * 0.1 + lean, b + q * 0.24), at(a - q * 0.17 + lean, b), at(a - q * (hat < 0.4 ? 0.3 : 0.16) + lean, b - q * 0.1), at(a - q * 0.14 + lean, b - q * (hat < 0.25 ? 0.42 : 0.26)), at(a + q * 0.14 + lean, b - q * (hat < 0.25 ? 0.42 : 0.26)), at(a + q * (hat < 0.4 ? 0.32 : 0.17) + lean, b - q * 0.1), at(a + q * 0.17 + lean, b + q * 0.06), at(a + q * 0.1 + lean, b + q * 0.24), at(a + q * 0.36, b + q * 0.46), at(a + q * 0.36, b + q * 1.5)]); } return K.group(tints.map((t, i) => shape(all[i], t, { snap: 0.5 }))); };
  const stream = K.group(dust(-6, 30, "#e2d5b4", 2), mass(-13, 27, 13, ["#a89a86", "#8f8478"], 4), mass(1, 21, 18, ["#6d625c", "#7d6a58", "#5a5560"], 9), dust(25, 48, "#efe5c8", 3), row(0, 5, 0.8, "noon", 58, -100, 83), dust(40, 100, "#f1e8cd", 9));
  const lane = K.group(P.facet([at(-100, 58), at(-20, 52), at(100, 60), at(100, 100), at(-100, 100)], "#dfd0a6", false), P.facet([...K.times(12, (i) => at(48 + i * 5, 6 + 5 * Math.sin(i * 2.1) - i * 0.6)), at(104, 66), at(62, 58)], "#6f7c4e"));
  // The pony: small, thick-necked, its head up at the noise.
  const p = solid(), nose = [[28, 98, 0], [34, 95, 0], [42, 87, 0], [49, 79, 0], [53, 74, 0]];
  p.tube(S.curve([[-12, 58, 0], [4, 70, 0], [18, 88, 0], [28, 97, 0]], 6), [17, 15, 10.6, 7.6], "coat", { round: 18, flat: 0.62 });
  p.tube(S.curve(nose, 5), [7.2, 7.6, 6, 4.6, 4.8, 3.4], "coat", { round: 16 }); p.ball([-9, 56, 0], [15, 19, 13.5], "coat"); p.tube(S.curve([[-98, 62, 0], [-70, 60, 0], [-42, 56, 0], [-14, 57, 0]], 5), [15, 19, 19, 17], "coat", { round: 18, flat: 0.86 });
  for (const z of [-1, 1]) { p.tube([[25, 101, z * 3.6], [25, 107, z * 4.4], [27, 112, z * 4]], [2.4, 2.2, 0.3], "coat", { round: 8 }); p.ball([37, 94.6, z * 5.7], [1.7, 1.5, 0.9], "eye", { n: 6, m: 8 }); }
  p.tube([[-6, 48, 7], [-4, 34, 7.5], [-4, 24, 7.5], [-5, 12, 7.5], [-5, 5, 7.5], [-2, 0, 7.5]], [7.5, 5.4, 4.2, 3, 3.5, 4.6], "coat", { round: 10 }); p.tube([[-6, 48, -7], [7, 36, -8], [13, 27, -8], [7, 17, -8], [3, 11, -8]], [7.5, 5.4, 4.2, 3, 4], "coat", { round: 10 });
  p.tube(S.curve([[29, 107, 0], [19, 102, 0], [7, 90, 0], [-6, 77, 0]], 5), [2, 4.4, 5, 3], "mane", { round: 8 }); p.tube([[31, 105, 0], [35, 103, 0], [37, 97, 0]], [2.4, 2.4, 0.6], "mane", { round: 8 });
  const loop = (at, r, w, tilt, stuff) => p.tube(K.times(17, (i) => { const a = (i / 16) * 2 * Math.PI; return [at[0] - r[0] * Math.cos(a) * tilt, at[1] + r[0] * Math.cos(a), r[1] * Math.sin(a)]; }), w, stuff, { round: 7 });
  loop([46.5, 82], [5.6, 5.8], 0.8, -0.2, "strap"); loop([-1, 66], [18.6, 12.6], 2.2, 0.75, "strap"); loop([-40, 56.6], [19.6, 17.4], 1.5, 0, "strap");
  p.tube([[45, 86, 5.6], [36, 98, 6.4], [28, 104, 4]], 0.8, "strap", { round: 6 }); p.tube([[46, 82, 5.8], [20, 80, 12], [-10, 76, 15], [-46, 78, 13], [-90, 88, 8]], 0.55, "strap", { round: 5 }); p.tube([[4, 60, 17], [-40, 58, 19], [-110, 56, 19]], 1.9, "shaft", { round: 8 });
  const pony = S.print(p, { at: at(17, 94), scale: 1.12, turn: 158, depth: 700, eye: 60, light: S.LIGHTS.noon, off: 0.32, stuff: { coat: matte(["#3b2418", "#5f3b25", "#8a5b39", "#b98456"]), mane: matte(["#1d1411", "#3d2a20"]), eye: S.flat("#120c0a"), strap: matte(["#1d1512", "#5a4231"]), shaft: matte(["#54331d", "#a06a3a"]) }, clip: on, least: 2.4 });
  const chaise = K.group(P.facet([at(50, 30), at(104, 26), at(104, 72), at(62, 72), at(54, 54)], "#3a2f38", false), P.facet([at(50, 30), at(104, 26), at(104, 30.5), at(51, 34.5)], "#a37f4a", false), P.facet(circle(at(78, 86), 29, 30), "#241a18", false), P.facet(circle(at(78, 86), 27, 30), "#a04a33", false), P.facet(circle(at(78, 86), 23.4, 30), "#cfc09a", false), P.strokes(K.times(5, (i) => { const a = -0.3 - i * 0.62; return [at(78, 86), at(78 + 24 * Math.cos(a), 86 + 24 * Math.sin(a))]; }), 3, "#a04a33"));
  const him = C.person("brother", { state: "road", pose: { pose: "ease", hands: [[27, 66, 7], [1, 44, -14]], face: { yaw: 22, pitch: 2 } }, at: at(-60, 100), scale: 1.42, turn: 34, air: "noon", own: { close: true }, clip: on, ...FINE });
  const miss = C.person("miss-elphinstone", { pose: { pose: "sit", hands: [[22, 47, 6], [20, 45, -7]], grip: ["fist", "fist"] }, at: at(60, 56), scale: 1.3, turn: 146, air: "noon", own: { close: true }, clip: on, ...FINE });
  const lady = C.person("mrs-elphinstone", { pose: { pose: "sit", hands: [[11, 66, 4], [12, 40, -8]], face: { yaw: 14, pitch: -4 } }, at: at(86, 54), scale: 1.3, turn: 138, air: "noon", own: { close: true }, clip: on, ...FINE });
  return through(K.group(sky, burning[0], villas, burning[1], stream, lane, lady, miss, chaise, pony, him), RIGHT);
}

// The glass itself: black leather, brass rims, a screw in the middle.
function fieldGlass() {
  const [a, b] = [LEFT, RIGHT], m = [(a[0] + b[0]) / 2, a[1]], disc = (c, r, tint, n = 50 + (Math.round(r * 7 + c[0]) % 9)) => shape([circle(c, r, n)], tint, { snap: 0.5 });
  const eye = (c) => K.group(disc(c, 126, "#8a6128"), disc([c[0] - 0.7, c[1] - 0.9], 124.4, "#efcf88"), disc(c, 122.4, "#17120f"), shape([crescent(c, 121, 9, -2.7, -0.7)], "#40352f", { snap: 0.5 }), disc(c, 102.6, "#8a6128"), disc([c[0] - 0.7, c[1] - 0.9], 101, "#e2b862"), disc(c, 98.6, "#3a2710"));
  const bridge = K.group([-1, 1].map((k) => P.facet([[m[0] - 32, m[1] + k * 64], [m[0] + 32, m[1] + k * 64], [m[0] + 22, m[1] + k * 38], [m[0] - 22, m[1] + k * 38]], k < 0 ? "#a87b36" : "#8a6128", false)));
  return { under: K.group(bridge, eye(a), eye(b)), over: K.group(disc(m, 13, "#5c3f1a", 18), disc([m[0] - 1, m[1] - 1], 11, "#c99a4a", 18), disc([m[0] - 3, m[1] - 3], 5, "#f3d793", 10)) };
}
function crescent(c, r, w, from, to) { const o = K.times(20, (i) => { const a = from + ((to - from) * i) / 19; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }), p = K.times(20, (i) => { const t = i / 19, a = to + ((from - to) * t), q = r - w * Math.sin(Math.PI * t); return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)]; }); return [...o, ...p]; }

// The line for the words on the black leather, over the top of an eyepiece.
const lettering = (c, r = 107.5) => K.times(25, (i) => { const a = Math.PI * (1.13 + (0.74 * i) / 24); return [Math.round((c[0] + r * Math.cos(a)) * 10) / 10, Math.round((c[1] + r * Math.sin(a)) * 10) / 10]; });

// The wicker of the car, and its padded edge.
const EDGE = [[742, 976], [800, 900], [880, 812], [980, 736], [1090, 690], [1220, 668], [1410, 664]];
// What lies under the car or the glass and cannot be seen.
const RIM = K.smooth(EDGE, 6);
function covered([x, y]) {
  if ([LEFT, RIGHT].some((c) => Math.hypot(x - c[0], y - c[1]) < 128)) return true;
  const i = RIM.findIndex((p) => p[0] >= x); if (i < 0) return y > RIM.at(-1)[1]; if (!i) return false;
  const [a, b] = [RIM[i - 1], RIM[i]]; return y > a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1) - 2;
}
const clear = (line) => { const out = []; let now = []; for (const p of line) { if (covered(p)) { if (now.length > 1) out.push(now); now = []; } else now.push(p); } if (now.length > 1) out.push(now); return out; };
function car() {
  const line = RIM, n = line.length, normal = (i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], l = K.dist(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const down = (d) => line.map((p, i) => { const q = normal(i); return [p[0] + q[0] * d, p[1] + q[1] * d]; });
  const body = P.facet([...line, [1410, 976]], "#553822", false), weave = [], light = [], L = 44;
  for (let k = 0; k < 24; k++) {
    const row = down(27 + k * 12.4), way = [row[0]]; let left = L * (k % 2 ? 0.5 : 1); for (let i = 1; i < row.length; i++) { let a = row[i - 1]; const b = row[i]; let d = K.dist(a, b); while (d > left) { a = [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d]; way.push(a); d = K.dist(a, b); left = L; } left -= d; }
    way.slice(1).forEach((q, i) => { const p = way[i], d = K.dist(p, q) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], v = [-u[1], u[0]], on = (s, t) => [p[0] + u[0] * d * s + v[0] * t, p[1] + u[1] * d * s + v[1] * t]; if (d < 12 || Math.min(p[0], q[0]) > 1392 || Math.min(p[1], q[1]) > 956 || p[1] < 640 || (hiddenBy(p) && hiddenBy(q))) return; weave.push([on(-0.04, 0.6), on(0.16, -4.6), on(0.5, -6), on(0.84, -4.6), on(1.04, 0.6), on(0.8, 5), on(0.2, 5)]); light.push([on(0.14, -2.6), on(0.5, -4.6), on(0.86, -2.6), on(0.5, -1.2)]); });
  }
  const pad = K.group(shape([[...down(-4), ...down(21).reverse()]], "#2e1d15"), shape([[...down(-2.5), ...down(16).reverse()]], "#8c5a37"), shape([[...down(0.5), ...down(7).reverse()]], "#c98e5c"), shape((line.filter((_, i) => i % 3 === 1).map((p, k) => { const i = k * 3 + 1, q = normal(i), t = [q[1], -q[0]]; return [[p[0] - q[0] * 3, p[1] - q[1] * 3], [p[0] - q[0] * 3 + t[0] * 2.6, p[1] - q[1] * 3 + t[1] * 2.6], [p[0] + q[0] * 17 + t[0] * 2.6, p[1] + q[1] * 17 + t[1] * 2.6], [p[0] + q[0] * 17, p[1] + q[1] * 17]]; })), "#4a2f1f", { snap: 0.5 }));
  // Two ropes go up to the ring.
  const rope = (a, b) => { const l = K.dist(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], v = [-u[1], u[0]], m = Math.floor(l / 9); return K.group(P.facet(K.ribbon([a, b], 8, 9), "#3f2d1e", false), P.facet(K.ribbon([a, b], 5.6, 6.6), "#c4a068", false), K.shape(P.joined(K.times(m, (i) => { const s = i * 9 + 2, p = [a[0] + u[0] * s, a[1] + u[1] * s]; return [[p[0] + v[0] * 3.4, p[1] + v[1] * 3.4], [p[0] - v[0] * 3.4 + u[0] * 5, p[1] - v[1] * 3.4 + u[1] * 5], [p[0] - v[0] * 3.4 + u[0] * 7, p[1] - v[1] * 3.4 + u[1] * 7], [p[0] + v[0] * 3.4 + u[0] * 2, p[1] + v[1] * 3.4 + u[1] * 2]]; })), "facet", "#6f512f")); };
  return { body: K.group(body, shape(weave, "#8f653c"), shape(light, "#bb8d55"), pad), rope };
}
const hiddenBy = ([x, y]) => [LEFT, RIGHT].some((c) => Math.hypot(x - c[0], y - c[1]) < 121);

module.exports = { covered, clear, lettering, R, LEFT, RIGHT, halliford, barnet, fieldGlass, car, through };
