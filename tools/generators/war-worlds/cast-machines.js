// The machines of the Martians and the Martian himself, built as solids. One unit is one foot.
// The page stands beside each trait: unit and paragraph of the text. "Open" is what the book leaves open and
// this set has chosen once for all five sheets.
//
//   fighter({ feet, body, hood, arm, … })  a fighting-machine in motion
//   handler({ … })                         the handling-machine, a crab with five legs
//   martian({ … })                         the thing that drives them
"use strict";

const { add, sub, unit, len, lerp, cross, curve, joint, solid, turning } = require("./sculpt");
const { times, dice } = require("../../kit/shapes");

// "Disks in an elastic sheath" (u0020 ¶27): a limb is polished where it is long, and ringed where it works.
const ringed = (width, zones, pitch, length, deep = 0.17) => (t) => { const w = width(t), k = Math.max(0, ...zones.map(([a, b]) => { const m = (a + b) / 2, h = (b - a) / 2; return Math.max(0, 1 - Math.abs(t - m) / h) ** 0.35; })); return w * (1 + k * (0.1 + deep * (Math.abs((((t * length) / pitch) % 1) - 0.5) * 4 - 1))); };
const longOf = (line) => line.slice(1).reduce((s, p, i) => s + len(sub(p, line[i])), 0);
const between = (list) => (t) => { const f = Math.max(0, Math.min(1, t)) * (list.length - 1), k = Math.min(list.length - 2, Math.floor(f)); return list[k] + (list[k + 1] - list[k]) * (f - k); };

// A steel rope or a tentacle: it hangs, swings, and thins to a point.
const rope = (s, line, w, stuff = "rope", { ring = 1.5, tip = 0.16, round = 8 } = {}) => { const c = curve(line, 10), L = longOf(c); return s.tube(c, ringed((t) => w * (1 - (1 - tip) * t ** 1.2), [[-0.6, 1.4]], ring, L, 0.2), stuff, { round }); };

/**
 * A fighting-machine: "a hundred feet high" (u0013 ¶15), three legs, "a body like aluminium", a brazen hood that turns like
 * a head (u0011 ¶17), "a mass of white metal like a gigantic fisherman's basket" behind (¶17), "ropes of steel dangling" (¶14).
 * Its limbs are curved and live (u0020 ¶10): never a stilt. The body looks to +x.
 *   body   { at: [x, y, z], yaw, pitch, roll }   the middle of the body; at rest [0, 69, 0]
 *   feet   three points; hips: the first two in front, the third behind. knee: how far each is bent out
 *   hood   { yaw, pitch } or "torn", as after the shell at Shepperton (u0013 ¶56)
 *   arm    { to: [x, y, z], aim: [x, y, z], what: "ray" | "tube" } in the space of the ground; false leaves it out
 *   ropes  how far the hanging ropes swing [x, z], and how many
 *   basket false for one without
 */
function fighter({ body = {}, feet = [[26, 0, 17], [27, 0, -18], [-31, 0, 2]], knees = [1, 1, 1], hood = {}, arm = { to: [30, 78, 12], aim: [70, 40, 20], what: "ray" }, arm2, ropes = { swing: [-6, 3], n: 6 }, basket = true, seed = 5 } = {}) {
  const s = solid(), rnd = dice(seed), at = body.at || [0, 69, 0], go = turning(body), on = (p) => add(at, go(p)), dir = (p) => go(p);
  // The body: a shell like a crab's back over a darker belly.
  const shell = solid();
  shell.ball([0, 0, 0], [15.5, 8.2, 12.5], "steel", { n: 18, m: 30, shape: ([x, y, z]) => [x + (y > 0 ? 0.1 * y : 0), y > 0 ? y * (1 - 0.3 * x * x) : y * 0.5, z * (1 - 0.18 * x)] });
  shell.lathe([0, -2.2, 0], [0, -9, 0], [[0, 10.5], [1.6, 10.2], [2.4, 7.4], [5, 6.4], [6.6, 3.4], [7, 0.4]], "belly", { round: 24 });
  shell.tube(times(33, (i) => { const a = (Math.PI * 2 * i) / 32; return [Math.cos(a) * 15.3, -0.9 - Math.cos(a) * 0.2, Math.sin(a) * 12.2 * (1 - 0.18 * Math.cos(a))]; }), 0.95, "brass", { round: 8 });
  // The collar on which the hood turns.
  shell.lathe([4.2, 4.6, 0], [5.8, 10.6, 0], [[0, 8.4], [1.4, 8], [1.8, 6.8], [3, 7.2], [3.4, 6], [4.6, 6.4], [5, 5.4], [6.4, 5.4]], "belly", { round: 22 });
  s.put(shell, { turn: body, at });
  // The hood, "like the head of a cowled human being" (u0012 ¶31). Nothing is painted on it: there is only the dark inside.
  if (hood === "torn") {
    // What the shell has left of it: a torn brim, its plates bent outward.
    const r = solid(); [[0.2, 9, 1.5], [1.05, 4.5, 1.2], [1.75, 7.5, 1.7], [2.7, 3, 1.1], [3.4, 11, 1.25], [4.3, 5, 1.6], [5.2, 6.5, 1.3]].forEach(([a, h, l]) => { const q = (t, k, y) => [Math.cos(a + k) * 5.5 * t, y, Math.sin(a + k) * 5.5 * t]; r.sheet([[q(1, -0.42, 0), q(1, 0, 0.2), q(1, 0.42, 0)], [q(1.18 * l * 0.86, -0.36, h * 0.42), q(1.26 * l * 0.86, 0.02, h * 0.5), q(1.18 * l * 0.86, 0.3, h * 0.4)], [q(1.45 * l, -0.16, h * 0.82), q(1.5 * l, 0.02, h * 0.86), q(1.4 * l, 0.2, h * 0.66)], [q(1.75 * l, -0.05, h * 0.98), q(1.8 * l, 0, h), q(1.7 * l, 0.06, h * 0.92)]], "brass"); });
    for (let i = 0; i < 5; i++) { const a = i * 1.31, c = Math.cos(a), d = Math.sin(a); r.tube(curve([[c * 3, 0, d * 3], [c * 4, 4 + (i % 3) * 1.6, d * 4], [c * (7 + i), 5.4 + (i % 2) * 3, d * (6 + i)], [c * (9 + i), 3.4 + (i % 2) * 4, d * 9]], 6), [0.5, 0.42, 0.16], "rope", { round: 6 }); }
    r.ball([0, 0.4, 0], [5, 1.6, 5], "void"); s.put(r, { turn: body, at: on([5.6, 10.4, 0]) });
  } else {
    const c = solid(), seatA = on([5.6, 9.4, 0]), turn = { yaw: (body.yaw || 0) + (hood.yaw || 0), pitch: (body.pitch || 0) * 0.6 + (hood.pitch ?? -6), roll: (body.roll || 0) * 0.7 };
    // A cowl: it rises from the collar, bends forward over the opening, and is drawn out behind to a point.
    const N = 20, M = 30, ringAt = (t, grow = 1) => { const a = lerpN(96, -16, step01(t * 0.92 + 0.02)), u = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)], n = [-u[1], u[0]], mid = [spine[0](t), spine[1](t)], tall = high(t) * grow, wide = broad(t) * grow; return times(M, (k) => { const q = (Math.PI * 2 * k) / M, v = Math.cos(q), w = Math.sin(q), back = Math.max(0, v) ** 3 * tip(t), peak = Math.max(0, v) ** 2 * brow(t); return [mid[0] + n[0] * (v * tall + back) + u[0] * peak, mid[1] + n[1] * (v * tall + back) + u[1] * peak, w * wide * (1 - 0.16 * v)]; }); };
    c.loft(times(N + 1, (i) => ringAt(i / N)), "brass", { caps: [true, false] });
    // The dark inside, and the lip of the opening. Nothing is painted on the hood and nothing looks out of it.
    c.loft([ringAt(1, 0.97), ringAt(0.93, 0.8), ringAt(0.84, 0.5), ringAt(0.8, 0.1)], "void", { caps: [false, true] });
    const lip = ringAt(1); c.tube([...lip, lip[0]], 0.62, "brass", { round: 8 });
    // Three hoops hold the plates of it together.
    for (const t of [0.12, 0.42, 0.68]) { const r = ringAt(t, 1.015); c.tube([...r, r[0]], 0.34, "brass", { round: 6 }); }
    s.put(c, { turn, at: seatA });
  }
  // The basket, where the caught are carried (u0019 ¶15, u0021 ¶11): white metal, woven.
  if (basket) {
    const b = solid(), hoop = (y) => 7.6 * Math.sin(Math.acos(Math.max(-1, Math.min(1, (y + 1) / 9.4)))) + 1.3;
    b.ball([0, -1, 0], [7.4, 8, 7.4], "inside", { n: 12, m: 18 });
    for (const y of [-7, -3.4, 0.2, 3.6]) b.tube(times(23, (i) => { const a = (Math.PI * 2 * i) / 22; return [Math.cos(a) * hoop(y), y + 0.3 * Math.sin(a * 11), Math.sin(a) * hoop(y)]; }), 0.62, "white", { round: 6 });
    b.tube(times(23, (i) => { const a = (Math.PI * 2 * i) / 22; return [Math.cos(a) * hoop(6), 6, Math.sin(a) * hoop(6)]; }), 1.15, "white", { round: 7 });
    for (let k = 0; k < 13; k++) { const a = (Math.PI * 2 * k) / 13; b.tube(times(9, (i) => { const y = -9 + (15 * i) / 8, r = hoop(y) * (i ? 1 : 0.35); return [Math.cos(a + i * 0.05) * r, y, Math.sin(a + i * 0.05) * r]; }), 0.52, "white", { round: 6 }); }
    s.put(b, { turn: { ...body, pitch: (body.pitch || 0) * 0.3 }, at: on([-19.5, -1.5, 0]) });
    s.tube(curve([on([-10, 3.4, 5]), on([-15, 7.4, 5.4]), on([-20, 6.2, 5.8])], 5), 0.9, "steel"); s.tube(curve([on([-10, 3.4, -5]), on([-15, 7.4, -5.4]), on([-20, 6.2, -5.8])], 5), 0.9, "steel");
  }
  // Legs. They start under the shell, rise a little, and come down in one long bend. The knee is a bend and not a hinge.
  const roots = [[8, -4.2, 6.6], [8, -4.2, -6.6], [-9.5, -4, 0]];
  feet.forEach((foot, i) => {
    if (!foot) return;
    const hip = on(roots[i]), away = unit([foot[0] - hip[0], 0, foot[2] - hip[2]].map((v, k) => v + dir([roots[i][0], 0, roots[i][2]])[k] * 0.4)), out = add(hip, [away[0] * 6, 3.6, away[2] * 6]), ankle = add(foot, [-away[0] * 2.4, 7.5, -away[2] * 2.4]);
    const L = len(sub(ankle, out)), up = Math.max(34.5, L * 0.53), knee = joint(out, ankle, up, Math.max(33, L * 0.51), add([away[0], 0.32, away[2]], [0, 0, 0], 1).map((v) => v * knees[i]));
    const bent = [hip, out, lerp(out, knee, 0.5), knee, lerp(knee, ankle, 0.5), ankle, add(foot, [0, 1.8, 0])];
    // Pull the long stretches in, so that both thigh and shin are bows.
    bent[2] = add(bent[2], [away[0], 0.5, away[2]], 3.2 * knees[i]); bent[4] = add(bent[4], [away[0], 0, away[2]], -2.4 * knees[i]);
    const line = curve(bent, 26), long = longOf(line), wide = between([3.1, 3.3, 2.5, 1.95, 2.35, 1.9, 1.55, 1.3, 1.25, 1.5]);
    s.tube(line, ringed(wide, [[-0.06, 0.27], [0.4, 0.66], [0.84, 0.97]], 3.1, long), "steel", { round: 14 });
    s.ball(hip, [4.3, 4, 4.3], "belly");
    // The foot: a pad and three curved toes that bite the ground.
    for (const a of [0, 125, -125]) { const c = Math.cos((a * Math.PI) / 180), d = Math.sin((a * Math.PI) / 180), v = [away[0] * c - away[2] * d, 0, away[0] * d + away[2] * c]; s.tube(curve([add(foot, [0, 2.6, 0]), add(foot, [v[0] * 2.8, 3.3, v[2] * 2.8]), add(foot, [v[0] * 5.6, 0.2, v[2] * 5.6])], 6), [1.35, 1.2, 0.35], "steel", { round: 8 }); }
    s.ball(add(foot, [0, 2, 0]), [2.2, 1.6, 2.2], "belly");
  });
  // Ropes of steel under the body.
  const n = ropes?.n ?? 6;
  for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * (i + 0.35)) / n, r = 7.4, top = on([Math.cos(a) * r, -6.4, Math.sin(a) * r * 0.9]), L = rnd(18, 34), sw = ropes.swing || [0, 0], w = rnd(-3, 3), q = rnd(-3, 3); rope(s, [top, add(top, [sw[0] * 0.12 + w * 0.4, -L * 0.3, sw[1] * 0.12]), add(top, [sw[0] * 0.5 + w, -L * 0.66, sw[1] * 0.5 + q]), add(top, [sw[0] * 1.1 - w * 0.4, -L * 0.94, sw[1] * 1.1 + q * 1.6]), add(top, [sw[0] * 1.5 - w * 1.3, -L * 1.02, sw[1] * 1.5 + q])], 0.62); }
  // "A kind of arm carried a complicated metallic case", and out of its funnel the ray (u0012 ¶31).
  for (const [j, a] of [arm, arm2].entries()) if (a) {
    const root = on([9.5, -1, j ? -9 : 9]), to = a.to, far = unit(sub(a.aim, to)), back = add(to, far, -3), m = a.via || add(lerp(root, back, 0.45), [0, 9, 0]);
    const line = curve([root, add(root, dir([4, 1.5, j ? -3 : 3])), m, add(back, far, -4), back], 14); s.tube(line, ringed(between([1.7, 1.45, 1.2, 1.1]), [[-0.4, 1.4]], 2.2, longOf(line), 0.2), "steel", { round: 10 });
    const u = far, v = unit(cross([0, 1, 0], u)), up = cross(u, v), q = (x, y, z) => add(add(add(to, u, x), up, y), v, z), slab = (x0, x1, h, d, stuff, y = 0) => s.loft([[x0, 1], [x1, 1]].map(([x, k]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([p, r], i, all) => { const [e, g] = all[(i + 1) % 4]; return [0, 0.5].map((t) => q(x, y + (p + (e - p) * t) * h * k, (r + (g - r) * t) * d * k)); })), stuff);
    if (a.what === "tube") { s.lathe(q(-5, 0, 0), q(15, 0, 0), [[0, 1.6], [0.6, 2.3], [4, 2.3], [4.4, 1.9], [17, 1.9], [17.4, 2.5], [19.4, 2.5], [20, 2]], "black", { round: 16 }); s.ball(q(14.9, 0, 0), [0.5, 1.6, 1.6], "void"); }
    else { slab(-4.6, 3.4, 2.9, 2.3, "steel"); slab(-3.2, 1.6, 0.8, 1.4, "brass", 3.4); slab(-2.6, 2.2, 1.7, 2.7, "belly"); s.lathe(q(3.2, 0, 0), q(12, 0, 0), [[0, 1.3], [1.2, 1], [2, 1.5], [7.4, 3.5], [8, 3.6]], "brass", { round: 18 }); s.ball(q(10.6, 0, 0), [1.1, 3, 3], "spark", { turn: { yaw: (Math.atan2(u[2], u[0]) * 180) / Math.PI, pitch: (Math.asin(u[1]) * 180) / Math.PI } }); s.lathe(q(-4.6, 0, 0), q(-7, 0, 0), [[0, 2], [1.2, 1.8], [1.5, 1.1], [2.4, 1]], "belly"); }
  }
  // Where the vapour comes out: hips and knees (u0011 ¶17).
  s.marks = { hood: on([10, 20, 0]), neck: on([7.2, 10, 0]), hips: roots.map(on), arm: arm && arm.to, basket: on([-19.5, 5, 0]), body: at };
  return s;
}
const lerpN = (a, b, t) => a + (b - a) * t;
// The line of the cowl from the collar to the opening, how high and broad it is there, the point behind and the peak before.
const spine = [between([0, -1.6, -2.4, -1.6, 0.8, 4.4, 7.8]), between([0, 3.6, 7.2, 10.2, 11.8, 11.6, 10.4])], high = between([5.3, 6.6, 7.7, 8.3, 8.2, 7.7, 7.3]), broad = between([5.3, 6.9, 7.9, 8.2, 7.8, 7, 6.2]), tip = (t) => 4.6 * Math.exp(-(((t - 0.5) / 0.16) ** 2)), brow = (t) => 3.6 * step01((t - 0.55) / 0.45);
const step01 = (t) => { const v = Math.max(0, Math.min(1, t)); return v * v * (3 - 2 * v); };

/**
 * The handling-machine: "a sort of metallic spider with five jointed, agile legs", most of its arms drawn in (u0020 ¶8), a
 * crab with a glittering skin (¶11). A plate of glass at the edge, and behind it the Martian's face (u0022 ¶18). Two flat
 * hands that dig, a tentacle that slides out like a telescope (u0021 ¶8). The front is +x. It is about nine feet high.
 */
function handler({ feet, long = [[16, 3, 5], [15, 7, -3], [13, 0.6, 9]], dig = true, pane = { yaw: 50, pitch: 4 }, seed = 9 } = {}) {
  const s = solid(), rnd = dice(seed), y = 6.4;
  s.ball([0, y, 0], [6.2, 2.5, 5.6], "steel", { n: 16, m: 28, shape: ([a, b, c]) => [a, b > 0 ? b * (1 - 0.3 * a * a) : b * 0.6, c * (1 - 0.12 * a)] });
  s.lathe([0, y - 0.6, 0], [0, y - 3.2, 0], [[0, 5], [0.8, 4.6], [1.2, 3.4], [2.2, 2.6], [2.6, 0.4]], "belly", { round: 22 });
  s.tube(times(31, (i) => { const a = (Math.PI * 2 * i) / 30; return [Math.cos(a) * 6.2, y - 0.35, Math.sin(a) * 5.5 * (1 - 0.12 * Math.cos(a))]; }), 0.42, "steel", { round: 7 });
  // The window near the edge, and the driver behind it.
  { const t = pane, turn = turning(t), c = [3.3, y + 0.1, 3.7], f = (p) => add(c, turn(p.map((v) => v * 0.84))), oval = (r, x) => times(33, (i) => { const a = (Math.PI * 2 * i) / 32, u = Math.cos(a), v = Math.sin(a); return f([x - 0.25 * u * u, 0.1 + Math.sign(v) * Math.abs(v) ** 0.8 * 1.45 * r, Math.sign(u) * Math.abs(u) ** 0.8 * 2.2 * r]); });
    // The plate of glass sits in the edge of the shell, and the shell bulges round it: there is no head to this thing.
    s.ball(f([-1.5, 0.1, 0]), [2.6, 2.05, 4.4], "steel", { turn: t, n: 14, m: 28 }); s.tube(curve([[-0.6, 1.2, -4.2], [0.8, 1.75, -2], [1.1, 1.85, 0], [0.8, 1.75, 2], [-0.6, 1.2, 4.2]].map(f), 6), [0.2, 0.42, 0.5, 0.42, 0.2], "belly", { round: 8 }); s.ball(f([0.75, 0.1, 0]), [0.88, 1.26, 1.9], "pane", { turn: t }); s.tube(oval(1.02, 1.32), 0.2, "brass", { round: 6 });
    // His face fills the glass (u0022 ¶18; u0005 ¶16–18): wet hide in folds, two very large dark eyes, and the upper lip that runs down to a point.
    s.ball(f([1.0, 0.05, 0]), [0.84, 1.3, 1.72], "hide", { turn: t, n: 22, m: 34, shape: ([a, b, k]) => { const g = 1 + 0.07 * Math.sin((b + 0.55 * Math.abs(k)) * 15) * (b < 0.05 ? 1 : 0.35); return [a * g, b * g, k * g]; } });
    for (const z of [-1, 1]) { const e = { ...t, roll: z * -20 }; s.ball(f([1.62, 0.44, z * 0.86]), [0.35, 0.78, 0.68], "lid", { turn: e, n: 12, m: 18 }); s.ball(f([1.8, 0.4, z * 0.88]), [0.34, 0.68, 0.58], "eye", { turn: e, n: 12, m: 18 }); }
    s.tube(curve([[1.78, -0.5, -0.62], [1.9, -0.56, -0.34], [2.02, -1.0, 0], [1.9, -0.56, 0.34], [1.78, -0.5, 0.62]].map(f), 5), between([0.04, 0.17, 0.2, 0.17, 0.04]), "eye", { round: 6 });
    // A gleam on the glass itself.
    s.tube(times(11, (i) => { const a = 1.9 + i * 0.12; return f([2.0, 0.1 + Math.sin(a) * 1.26, Math.cos(a) * 1.86]); }), between([0.02, 0.1, 0.12, 0.02]), "gleam", { round: 5 }); }
  const at = feet || [[9.5, 0, 8.6], [10.5, 0, -7.4], [-2, 0, 11.4], [-10.5, 0, 5.2], [-7, 0, -9.6]];
  for (const f of at) {
    const u = unit([f[0], 0, f[2]]), hip = [u[0] * 4.6, y - 0.9, u[2] * 4.3], knee = add(lerp(hip, f, 0.5), [0, 5.6, 0], 1), a1 = add(f, [-u[0] * 0.9, 2.6, -u[2] * 0.9]);
    s.tube(curve([hip, lerp(hip, knee, 0.55), knee], 12), ringed(between([0.85, 0.7, 0.62]), [[-0.3, 0.3], [0.8, 1.3]], 0.75, 9), "steel", { round: 10 }); s.ball(knee, 0.95, "belly", { n: 8, m: 12 });
    s.tube(curve([knee, add(lerp(knee, a1, 0.5), u, 0.9), a1, f], 9), between([0.7, 0.62, 0.42, 0.14]), "steel", { round: 9 });
  }
  // Arms folded in along the rim, more than one can count.
  for (let i = 0; i < 11; i++) { const a = -1.5 + (i * 3) / 10 + rnd(-0.06, 0.06), c = Math.cos(a), d = Math.sin(a), p = [c * 5.6, y - 0.6, d * 5]; if (a > 0.36 && a < 1.42) continue; s.tube(curve([p, add(p, [c * 1.7, rnd(0.4, 1.4), d * 1.7]), add(p, [c * 1.9, rnd(-1.8, -1.2), d * 1.9]), add(p, [c * 0.5, rnd(-2.6, -2), d * 0.5])], 6), between([0.4, 0.34, 0.26]), i % 3 ? "steel" : "belly", { round: 7 }); }
  for (const [i, to] of long.entries()) { const a = [0.35, -0.3, 0.9][i % 3], p = [Math.cos(a) * 5.4, y + 0.4, Math.sin(a) * 4.8]; rope(s, [p, add(p, [3, 2.6, i - 1]), add(lerp(p, to, 0.6), [0, 2.4, 0]), to, add(to, [0.4, -1.2, 0.6])], 0.42, "steel", { ring: 0.7, tip: 0.35 }); }
  if (dig) for (const z of [4.4, -4]) { const p = [4.6, y - 1, z * 0.9], e = [10.4, y - 1.4, z * 1.25], h = [12.6, 1.5, z * 1.2]; s.tube(curve([p, e, h], 9), ringed(between([0.6, 0.5, 0.42]), [[0.3, 0.7]], 0.7, 11), "steel", { round: 9 }); s.loft([[-0.5, 0.45], [0.5, 1.5], [2.2, 1.7], [3, 1.2]].map(([t, w]) => [[-1, 0.13], [0, 0.2], [1, 0.13], [1, -0.13], [0, -0.05], [-1, -0.13]].map(([a, b]) => [h[0] + t * 0.62 + b, h[1] - t * 0.6 + b, h[2] + a * w])), "steel"); }
  return s;
}

/**
 * A Martian out of his machine. A head and nothing else, about four feet across (u0020 ¶12), as big as a bear and like wet
 * leather (u0005 ¶16), grey-brown (u0020 ¶11). Two very large dark eyes, a V-shaped mouth with a pointed upper lip, no brow,
 * no chin (u0005 ¶18), no nose. Sixteen thin tentacles about the mouth in two bunches of eight. One round drum of an ear at
 * the back. He looks to +x, and on earth he can hardly lift himself.
 */
function martian({ rise = 0, reach = 0.5, seed = 4 } = {}) {
  const s = solid(), rnd = dice(seed), y = 1.75 + rise;
  s.ball([0, y, 0], [2.05, 1.95, 2.05], "hide", { n: 34, m: 52, turn: { pitch: 6 }, shape: ([a, b, c]) => { const fold = 0.035 * Math.sin(b * 13 + Math.sin(c * 4) * 1.6) * (1 - Math.max(0, a) ** 2) + 0.02 * Math.sin(c * 11 + b * 5), sag = b < -0.35 ? 1 + 0.32 * (-b - 0.35) : 1, face = a > 0.35 ? -0.08 * (a - 0.35) : 0, k = 1 + fold + face; return [a * k * sag, Math.max(-0.86, b * k), c * k * sag]; } });
  const face = (u, v, out = 0) => { const a = u, b = v, r = 1 + out; return [2.0 * r * Math.cos(b) * Math.cos(a), y + 0.2 + 1.86 * r * Math.sin(b), 2.0 * r * Math.cos(b) * Math.sin(a)]; };
  for (const z of [-1, 1]) { const o = face(z * 0.5, 0.18, -0.1), t = { yaw: z * 29, pitch: 10 }; s.ball(o, [0.34, 0.6, 0.55], "lid", { turn: t, n: 12, m: 18 }); s.ball(add(o, turning(t)([0.13, 0, 0])), [0.3, 0.5, 0.45], "eye", { turn: t, n: 12, m: 18 }); s.ball(add(o, turning(t)([0.4, 0.2, -0.13])), [0.06, 0.1, 0.08], "gleam", { n: 6, m: 8 }); }
  // The mouth: a V, the upper lip a point.
  const V = [[-0.36, -0.06], [-0.19, -0.26], [0, -0.5], [0.19, -0.26], [0.36, -0.06]]; s.tube(curve(V.map(([u, v]) => face(u, v, 0.02)), 5), between([0.05, 0.17, 0.24, 0.17, 0.05]), "lid", { round: 8 }); s.tube(curve(V.map(([u, v]) => face(u * 0.8, v + 0.03, 0.09)), 5), between([0.02, 0.07, 0.1, 0.07, 0.02]), "eye", { round: 7 }); s.tube(curve([face(0, -0.08, 0.02), face(0, -0.22, 0.09), face(0, -0.36, 0.1)], 4), between([0.05, 0.2, 0.03]), "hide", { round: 8 });
  s.ball([-2.02, y + 0.35, 0], [0.12, 0.8, 0.8], "lid", { n: 10, m: 18 });
  for (const z of [-1, 1]) for (let i = 0; i < 8; i++) { const a = z * (0.5 + i * 0.055), v = -0.5 - (i % 4) * 0.09, p = face(a, v, -0.04), out = [1.2 + rnd(0, 1.5) * reach * 2, z * (0.75 + i * 0.3)], lift = rnd(0, 1) < reach * 0.4 ? rnd(0.8, 2.2) : 0; s.tube(curve([p, add(p, [0.6, -0.2 + lift * 0.4, z * 0.25]), [p[0] + out[0] * 0.7, Math.max(0.12, 0.5 + lift), p[2] + out[1] * 0.7], [p[0] + out[0], 0.1 + lift, p[2] + out[1]], [p[0] + out[0] + rnd(0.2, 0.7), 0.08 + lift * rnd(0.5, 1), p[2] + out[1] + z * rnd(-0.4, 0.5)]], 8), between([0.16, 0.13, 0.1, 0.07, 0.03]), "arm", { round: 7 }); }
  return s;
}

module.exports = { handler, martian, fighter, rope, ringed, longOf, between };
