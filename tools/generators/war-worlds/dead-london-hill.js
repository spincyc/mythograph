// The Voice in the Empty City: the hill itself (u0026 ¶22–27). The great heaps round the crest and the pit behind them, modelled as
// ground and lit by a low sun from the left; in the dark of it the engines and their dead. One unit of the ground is one of the sheet.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const M = require("./cast-machines");
const { times, dice, group } = K;
const { clamp, step, mix, noise, solid, matte, metal, flat, curve, viewer, field } = S;

const SUNRISE = { from: [-0.86, 0.36, 0.22], fill: 0.2, rim: 0.4 };
const nz = noise(41), nr = noise(8);
// The pit: an oval. ground(x, z): how high the hill is there. z grows towards the reader.
const PIT = { x: 858, wide: 398, deep: 322 }, TILT = 19, AT = [0, 762];
const LAND = { at: AT, scale: 1, turn: { roll: TILT }, depth: Infinity, eye: 0 };
const round = (x, z) => { const u = (x - PIT.x) / PIT.wide, v = z / PIT.deep, a = Math.atan2(v, u), r = Math.hypot(u, v) / (1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 5 + 2.4) + 0.02 * Math.sin(a * 9)); return [r, a]; };
function ground(x, z) {
  const [r, a] = round(x, z), lumps = nz.many(x / 74, z / 74, 3), fine = nr.many(x / 22, z / 22, 2);
  if (r < 0.98) { const wall = step(0.98, 0.7, r); return lerp(20 + (lumps - 0.5) * 30, -74 + (lumps - 0.5) * 24 + (fine - 0.5) * 8, wall); }
  // The heaps: a rampart of thrown clay, broken into great mounds, highest behind and to the right.
  const crest = Math.exp(-(((r - 1.14) / 0.145) ** 2)), behind = step(0.15, -0.9, Math.sin(a)), side = 0.5 + 0.42 * behind + 0.2 * Math.max(0, Math.cos(a)) - 0.12 * step(-0.6, -1, Math.cos(a)), heap = nz.many(x / 128 + 3.1, z / 128, 2), mound = crest * side * (20 + 62 * step(0.3, 0.74, heap) + 14 * (lumps - 0.5));
  // Beyond the heaps the hill falls away: behind towards the park, on the right towards St. Edmund's Terrace.
  const down = -30 * step(1.2, 2, r) - 330 * step(-330, -760, z) - 150 * step(1215, 1480, x) - 20 * step(260, 560, z) - 60 * step(150, -120, x) * step(0, -400, z), up = 26 * Math.exp(-(((x - 270) / 230) ** 2)) * step(-460, -60, z);
  return 12 + mound + down + up + (lumps - 0.5) * 18 * step(1.3, 1.5, r) + (fine - 0.5) * 6;
}
const lerp = (a, b, t) => a + (b - a) * t;
const on = (() => { const v = viewer(LAND); return (x, z, h = 0) => v([x, ground(x, z) + h, z]); })();

function earth() {
  const s = solid(), N = 176, ring = (r) => times(N + 1, (k) => { const a = (Math.PI * 2 * k) / N, w = 1 + 0.05 * Math.sin(a * 3 + 1) + 0.035 * Math.sin(a * 5 + 2.4) + 0.02 * Math.sin(a * 9), x = PIT.x + Math.cos(a) * PIT.wide * r * w, z = Math.sin(a) * PIT.deep * r * w; return [x, ground(x, z), z]; });
  const turf = 1.36, sheet = (from, to, n, stuff) => s.sheet(times(n + 1, (i) => ring(from + ((to - from) * i) / n)), stuff);
  sheet(0.02, 0.9, 26, "deep"); sheet(0.9, turf, 30, "clay"); sheet(turf, 2.5, 46, "turf"); sheet(2.5, 3.6, 24, "turf");
  return S.print(s, { ...LAND, light: { ...S.light("dawn", SUNRISE) }, stuff: {
    clay: matte(["#3b3138", "#5b464a", "#86634f", "#b98a5e", "#e6bd7f", "#ffe3ad"], { cuts: [0.24, 0.4, 0.56, 0.74, 0.93] }),
    turf: matte(["#3f3d38", "#5d573f", "#7e7448", "#a59555", "#cdb871"], { cuts: [0.26, 0.42, 0.6, 0.82] }),
    deep: matte(["#0e1521", "#141e2c", "#1f2c3c", "#33404d"], { cuts: [0.34, 0.6, 0.86] }) },
    fine: 0.62, off: 1.35, least: 120, cast: true, under: false, soften: 1, clip: ([x, y]) => x > -6 && x < 1406 && y < 966 });
}

const DEEP = (air = "dawn") => { const k = C.stuffs(air, true), dark = ["#1a2432", "#2c3848", "#4b5563", "#8d7c70", "#f0c98c"]; return { ...k, steel: metal(dark, { cuts: [0.3, 0.52, 0.72, 0.95] }), belly: metal(dark.slice(0, 3), { cuts: [0.4, 0.75] }), brass: metal(["#1c222c", "#39393f", "#6d5644", "#b98a52", "#ffd98f"], { cuts: [0.24, 0.46, 0.66, 0.92] }), white: matte(["#202b39", "#3c4857", "#7d7770", "#dcbd8e"], { cuts: [0.36, 0.62, 0.9] }), rope: metal(dark.slice(0, 3), { cuts: [0.4, 0.8] }), inside: flat("#141c28"), void: flat("#05080d"), hide: matte(["#1f2630", "#38393f", "#5d5350", "#a37f61"], { cuts: [0.36, 0.62, 0.88] }), arm: matte(["#262c36", "#494548", "#7a665a"], { cuts: [0.4, 0.75] }) }; };
const LEAN = { ...C.LEAN, off: 0.9, least: 13 };
const inPit = (x, y, more) => ({ at: [x, y], light: SUNRISE, air: "dawn", stuff: DEEP(), ...LEAN, ...more });

// The place on the floor of the pit that is seen at a point of the sheet.
const floorAt = (x, y) => [x, -73, (y - AT[1] - 73 * 0.9455) / 0.3256];
// Gaunt dogs. Built like the rest: a body, four legs, a tail, a head with ears.
function dog({ at, scale, turn, up = 0, stuff }) {
  const s = solid(), leg = (x, z, k, y = 6) => s.tube(curve([[x, y, z], [x + k * 0.5, y * 0.55, z], [x - k * 0.3, y * 0.28, z], [x + k, 0.2, z]], 4), [1, 0.7, 0.5, 0.45], "fur", { round: 7 });
  s.tube(curve([[-7, 7.4, 0], [-3, 8, 0], [1.6, 7.2 + up * 0.3, 0], [5.4, 8.4 + up, 0]], 5), [1.7, 1.5, 2.1, 1.7], "fur"); s.tube(curve([[5.4, 8.6 + up, 0], [7.8, 10.6 + up, 0], [9.6, 11 + up, 0], [12.6, 10 + up, 0]], 5), [1.4, 1.2, 1.3, 0.5], "fur"); s.tube([[8.6, 12, 0.8].map((v, i) => v + (i === 1 ? up : 0)), [8, 14 + up, 1]], [0.7, 0.1], "fur"); s.tube(curve([[-7, 7.6, 0], [-10, 7, 0], [-12, 9.4, 0]], 5), [0.7, 0.4, 0.15], "fur");
  leg(5, 1.1, 1.4, 7 + up); leg(4.4, -1.1, up ? 3.4 : -1.6, 7 + up); leg(-6, 1.1, -1.8, 7); leg(-5.4, -1.1, 1.2, 7);
  return S.print(s, { at, scale, turn, depth: 90, eye: 6, light: S.light("dawn", SUNRISE), stuff: { fur: stuff || matte(["#33302f", "#7a634e", "#cda271"], { cuts: [0.42, 0.78] }) }, fine: 3, off: 0.3, least: 1.5 });
}

// In the pit: "gigantic machines here and there within it, huge mounds of material and strange shelter-places" and the dead (¶23).
function engines() {
  const heap = solid(), pile = (x, y, w, h, kind) => { const p = floorAt(x, y); heap.ball([p[0], p[1] - 2, p[2]], [w, h, w * 0.7], kind, { n: 10, m: 18, shape: ([a, b, c]) => { const k = 1 + 0.16 * Math.sin(a * 7 + x) * Math.cos(c * 6 + y); return [a * k, Math.max(-0.1, b * k), c * k]; } }); };
  pile(660, 716, 40, 22, "clay"); pile(960, 718, 44, 24, "clay"); pile(578, 742, 40, 22, "clay");
  // Shelter places: long vaults of plate, open at one end. What they were for the book does not say.
  for (const [x, y, w, l] of [[566, 776, 21, 50], [612, 764, 17, 46], [1026, 806, 18, 46]]) { const p = floorAt(x, y), go = S.turning({ yaw: 64 }), q = (t, u, k = 1) => S.add(p, go([t, Math.sin(u) * w * 0.86 * k, Math.cos(u) * w * k])); heap.sheet(times(8, (i) => times(13, (j) => q(-l / 2 + (l * i) / 7, (Math.PI * j) / 12, 1 + (i % 2) * 0.03))), "plate"); heap.sheet([0.02, 0.96].map((k) => times(13, (j) => q(l / 2 - 1, (Math.PI * j) / 12, k))), "hole"); }
  const heaps = S.print(heap, { ...LAND, light: S.light("dawn", SUNRISE), stuff: { clay: matte(["#1b2331", "#2d3340", "#54484b", "#a27a58"], { cuts: [0.34, 0.6, 0.88] }), plate: metal(["#1b2533", "#33404f", "#677078", "#e0bf90"], { cuts: [0.36, 0.62, 0.94] }), hole: flat("#070b12") }, fine: 1.2, off: 0.5, least: 8, cast: false });
  const fight = (x, y, scale, turn, pose, more) => C.fighter({ ...inPit(x, y, more), scale, turn, pose: { ...C.GAITS.empty, ...pose } }), crab = (x, y, scale, turn, more) => C.handler({ ...inPit(x, y, more), scale, turn, pose: { dig: false } });
  return group(heaps,
    // One is still on its legs, aslant, and its hood comes up into the light; one is overturned.
    fight(994, 748, 2.3, { yaw: 160, pitch: 0, roll: 12 }, { arm: false, ropes: { swing: [0, 0], n: 4 }, hood: { yaw: 30, pitch: -24 }, feet: [[30, 0, 22], [20, 6, -24], [-33, 0, 4]] }),
    crab(880, 738, 4.4, 20), crab(610, 806, 5, -30),
    fight(752, 780, 2.3, { yaw: 24, roll: 4, pitch: -78 }, { arm: false, ropes: { swing: [0, 0], n: 5 } }));
}
// "A dozen of them, stark and silent and laid in a row": collapsed, oily dark-brown leathery Martian bodies with slack sprawling tentacles.
function deadMartian(seed) {
  const s = solid(), r = dice(seed);
  // Slumped, deflated leathery mantle resting flat on the pit floor (never upright skull-like spheres).
  s.ball([0, 0.78, 0], [2.45, 1.05, 1.98], "hide", { n: 12, m: 20, shape: ([a, b, c]) => {
    const fold = 0.09 * Math.sin(a * 6 + seed) * Math.cos(c * 5) + 0.06 * Math.sin(b * 9 + c * 4);
    const skirt = b < -0.15 ? 1 + 0.24 * (-b - 0.15) : 1 - 0.08 * Math.max(0, b);
    return [a * skirt * (1 + fold), Math.max(-0.56, b * (1 + fold * 0.5)), c * skirt * (1 + fold)];
  } });
  // Subtle dark tympanic ear fold at the rear crown — no front-facing empty skull eye sockets.
  s.ball([-1.9, 1.02, 0.2], [0.22, 0.44, 0.56], "lid", { n: 6, m: 10 });
  // Eight long, limp, curling leathery tentacles splayed out across the dark pit floor in two bunches.
  for (const z of [-1, 1]) for (let i = 0; i < 4; i++) {
    const ang = z * (0.28 + i * 0.34) + r(-0.14, 0.14), reach = 2.6 + r(0.7, 2.0), bend = z * r(0.4, 1.4);
    const root = [1.55 + r(-0.2, 0.25), 0.45 - i * 0.04, z * (0.45 + i * 0.32)];
    const mid = [root[0] + Math.cos(ang) * reach * 0.52, 0.28 + r(-0.06, 0.12), root[2] + Math.sin(ang) * reach * 0.52 + bend * 0.35];
    const far = [root[0] + Math.cos(ang) * reach, 0.12, root[2] + Math.sin(ang) * reach + bend];
    const tip = [far[0] + Math.cos(ang + z * 0.6) * 0.85, 0.08, far[2] + Math.sin(ang + z * 0.6) * 0.85];
    s.tube(curve([root, mid, far, tip], 6), M.between([0.23, 0.18, 0.12, 0.05]), "arm", { round: 5 });
  }
  return s;
}
function row() {
  const s = solid(), yaws = [62, 112, 34, 146, 86, 18, 126, 58, 168, 96, 44, 134];
  times(12, (i) => {
    const at = floorAt(714 + i * 21.8, 804 + i * 1.0 + (i % 3) * 1.4);
    s.put(deadMartian(3 + i), { at, scale: 5.0, turn: { yaw: yaws[i], pitch: ((i * 19) % 15) - 7, roll: ((i * 23) % 17) - 8 } });
  });
  const deadStuff = {
    ...DEEP(),
    hide: matte(["#1a1418", "#36241f", "#593b2d", "#865c42"], { cuts: [0.34, 0.58, 0.86] }),
    arm: matte(["#1e1619", "#3f2a22", "#674432", "#906648"], { cuts: [0.32, 0.58, 0.86] }),
    lid: matte(["#140f13", "#271b19", "#442e25"], { cuts: [0.42, 0.78] }),
  };
  return S.print(s, { ...LAND, light: S.light("dawn", SUNRISE), stuff: deadStuff, fine: 2.1, off: 0.65, least: 5, cast: false });
}
// The flying-machine lies on the farther lip: "flat and vast and strange" (¶26). How it is made the book does not say, only that it is flat and broad.
function flyer() {
  const s = solid(), span = 172, N = 44, chord = (t) => 104 * (1 - Math.abs(t) ** 1.9) ** 0.8 + 3, back = (t) => 12 * t * t - 16 * t, lift = (t) => 5 * t * t, thick = (t) => 4 * (1 - Math.abs(t) ** 2.2) + 1.1 + 9 * Math.exp(-((t / 0.15) ** 2));
  const at = (t, u, k = 1) => [t * span, lift(t) + k * thick(t) * Math.sin(Math.PI * Math.min(1, Math.max(0, 1.08 * u + 0.02))) ** 0.7, back(t) - chord(t) * 0.5 + chord(t) * u];
  s.loft(times(N + 1, (i) => { const t = -1 + (2 * i) / N, q = t * 0.995; return [...times(9, (j) => at(q, j / 8)), ...times(7, (j) => at(q, 1 - (j + 1) / 8, -0.4))]; }), "skin");
  // Ribs that spread like a fan from the middle of the near edge, and the thick edge itself.
  for (let i = 0; i < 13; i++) { const q = -1 + i / 6, t1 = 0.94 * Math.sin((q * Math.PI) / 2), t0 = 0.12 * q; s.tube(times(12, (j) => { const k = j / 11, p = at(t0 + (t1 - t0) * k, 0.97 - 0.95 * k * (1 - 0.35 * Math.abs(q) ** 6)); return [p[0], p[1] + 0.6, p[2]]; }), (k) => 1.5 - 0.8 * k, "edge", { round: 6 }); }
  s.tube(times(41, (i) => at(-1 + i / 20, 0.99)), (t) => 1.7 - 1.1 * Math.abs(2 * t - 1), "edge", { round: 7 });
  return S.print(s, { at: [800, 624], scale: 1, turn: { yaw: 5, roll: 27, pitch: 3 }, light: S.light("dawn", SUNRISE), stuff: { skin: metal(["#1b2231", "#2b3547", "#454e5e", "#857f7c", "#f0d3a2"], { cuts: [0.32, 0.54, 0.76, 0.97] }), edge: metal(["#141a28", "#6b6258", "#f4c67f"], { cuts: [0.4, 0.8] }) }, fine: 1.8, off: 0.7, least: 12 });
}

// ---- the third Martian, and what is at his feet ----
const HERO = { at: [290, 822], scale: 7, turn: 33, air: "dawn", light: SUNRISE, pose: { ...C.GAITS.empty, body: { at: [0, 69, 0] }, hood: { yaw: 8, pitch: -14 }, ropes: { swing: [0, 0], n: 7 } }, ...C.LEAN, off: 0.9, least: 20 };
const hero = () => C.fighter(HERO);
// Birds: two wings and a body, black. list: [x, y, half the span, lean, how the wings stand]
const bird = ([x, y, k, a, w]) => { const c = Math.cos(a), s = Math.sin(a), pts = [[-1, -w], [-0.5, -w * 0.62 - 0.1], [-0.14, -0.12], [0.1, -0.2], [0.42, -w * 0.5 - 0.14], [1, -w * 0.82], [0.5, -w * 0.2 + 0.08], [0.16, 0.12], [0.02, 0.34], [-0.12, 0.12], [-0.5, -w * 0.3 + 0.08]]; return pts.map(([u, v]) => [Math.round((x + (u * c - v * s) * k) * 10) / 10, Math.round((y + (u * s + v * c) * k) * 10) / 10]); };
const flock = (list, tint = "#1b1a20") => K.shape(P.joined(list.map(bird)), "facet", tint);
function birds() {
  const r = dice(88), list = [], hood = [348, 186];
  for (let i = 0; i < 900 && list.length < 46; i++) { const a = r(0, Math.PI * 2), d = r(60, 175) * (0.75 + 0.4 * Math.abs(Math.cos(a))), x = hood[0] + Math.cos(a) * d * 1.1, y = hood[1] + Math.sin(a) * d * 0.74, k = r(6, 13.5); if (y < 30 || y > 330 || (Math.abs(x - 345) < 88 && y > 118 && y < 268)) continue; if (Math.hypot((x - 70) / 60, (y - 250) / 60) < 1 || Math.hypot((x - 506) / 46, (y - 225) / 30) < 1) continue; if (list.some((b) => Math.hypot(b[0] - x, b[1] - y) < 21)) continue; list.push([x, y, k, r(-0.45, 0.45), r(-0.35, 0.85)]); }
  // Some sit on the hood and tear.
  return flock([...list, [404, 160, 12, 0.3, 0.7], [424, 186, 11, -0.2, 0.6], [330, 112, 11, 0.1, 0.55], [300, 124, 8, -0.2, 0.2], [408, 232, 12, 0.4, 0.8], [366, 104, 9, 0.3, 0.3]]);
}
const halo = (x, y, w, h, n, seed) => { const r = dice(seed); return flock(times(n, (i) => { const a = (Math.PI * 2 * (i + r(-0.4, 0.4))) / n, k = r(0.82, 1.3); return [x + Math.cos(a) * w * k, y + Math.sin(a) * h * k, r(3.2, 5.2), r(-0.4, 0.4), r(0, 0.8)]; })); };
module.exports = { SUNRISE, LAND, PIT, HERO, ground, on, earth, DEEP, dog, engines, row, flyer, hero, birds, flock, halo };
