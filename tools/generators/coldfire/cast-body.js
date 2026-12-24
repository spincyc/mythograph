// Bodies, clothes and light for the people of The Coldfire Trilogy. cast.js says who wears what.
//
// A grown person is about 100 units high with the ground at y 0. A pose is a handful of points in
// one frame: the middle of the hips, the root of the neck, two feet and two hands. Knees and elbows
// follow from them, so two people drawn in the same frame can take hold of each other exactly.
// Everybody is lit from one side only: a limb is a dark form with one plane that faces the light.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, shade, times, dist } = K;
const { limb, strokes, lerp } = P;

const F = (p, t) => P.soft(p, t);
const f = (p, t) => P.facet(p, t);
const flat = (p, t) => P.facet(p, t, false);
const l = (p, w, tint, press = [0.35, 0.2]) => P.pen(p, w, { tint, press });
const dot = (x, y, r, tint) => f(P.ellipse(x, y, r, r, 8), tint);

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (a, b) => { const d = dist(a, b) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const across = (a, b) => a[0] * b[0] + a[1] * b[1];
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");

// ---- light ----
// How a stuff looks where the light falls on it. Dark cloth and leather take less of it than skin.
const glow = (tint, light, k = 1) => { const [r, g, b] = hex(tint), bright = (r * 0.3 + g * 0.59 + b * 0.11) / 255; return mix(tint, light.tint, Math.min(0.85, light.much * k * (0.5 + 0.75 * bright))); };
// from points towards the light. tint is its colour, much is how strongly it takes a form over.
const LIGHTS = {
  lamp: { tint: "#f2b45c", much: 0.62 },
  fire: { tint: "#ff8a3a", much: 0.68 },
  cold: { tint: "#a9e2fb", much: 0.62 },
  moon: { tint: "#c3d0e2", much: 0.52 },
  dead: { tint: "#9db27a", much: 0.42 },
  dawn: { tint: "#fff0cf", much: 0.66 },
  red: { tint: "#ec7a48", much: 0.6 },
  day: { tint: "#ffffff", much: 0.3 },
};
const lamp = (name, from = [1, -0.6]) => (name && typeof name === "object" ? { ...LIGHTS.lamp, from, ...name } : name === "none" ? null : { ...LIGHTS[name || "day"], from });

// A form along a line, dark, with one lit plane on the side that faces the light.
function tube(points, widths, tint, light, { cap = false, plane = 0.36, line = true } = {}) {
  const n = points.length - 1, w = (i) => widths[Math.min(i, widths.length - 1)] / 2, body = (line ? F : f)(limb(points, widths, { cap }), tint);
  if (!light || !plane) return body;
  const normal = points.map((_, i) => { const u = unit(points[Math.max(0, i - 1)], points[Math.min(n, i + 1)]); return [-u[1], u[0]]; });
  const faces = normal.map((v) => across(v, light.from)), sum = faces.reduce((a, b) => a + b, 0) / (n + 1), s = sum > 0 ? 1 : -1;
  if (Math.abs(sum) < 0.12) return body;
  const outer = points.map((p, i) => add(p, normal[i], w(i) * s * 0.97)), inner = points.map((p, i) => add(p, normal[i], w(i) * s * (1 - 2 * plane * (i && i < n ? 1 : 0.45))));
  return group(body, f([...outer, ...inner.reverse()], glow(tint, light)));
}

// ---- joints ----
// Where the middle joint of a limb goes. bend is 1 for a knee that points the way the body looks.
function joint(a, b, up, low, bend) {
  const d = Math.min(dist(a, b) || 1, up + low - 0.4), u = unit(a, b), end = add(a, u, d), t = (d * d + up * up - low * low) / (2 * d), bow = Math.sqrt(Math.max(0, up * up - t * t));
  return [add(add(a, u, t), [u[1], -u[0]], bow * bend), end];
}

// Poses for one person alone, looking right. feet and hands are [far, near]; knees and elbows say
// which way each bends, and turn how far each foot is turned from the flat ground, in degrees.
const POSES = {
  stand: { hip: [0, -52.8], chest: [0.6, -83], feet: [[6.4, -4], [-5, -4]], hands: [[11, -43], [-7, -42]] },
  walk: { hip: [0, -51], chest: [3.4, -80], feet: [[14, -4], [-13, -7]], hands: [[17, -51], [-9, -45]], turn: [-8, 26] },
  wade: { hip: [0, -46], chest: [4, -75], feet: [[14, -3], [-12, -4]], hands: [[20, -58], [-14, -54]] },
  sit: { hip: [0, -26], chest: [-3, -56], feet: [[23, -4], [17, -4]], hands: [[20, -33], [13, -30]] },
  ground: { hip: [0, -9], chest: [-7, -38], feet: [[31, -4], [24, -4]], hands: [[21, -24], [14, -20]] },
  kneel: { hip: [-3, -27], chest: [2, -57], feet: [[14, -4], [-22, -5]], hands: [[17, -40], [13, -36]], turn: [0, 150] },
  beg: { hip: [-5, -27], chest: [0, -57], feet: [[-20, -5], [-26, -5]], hands: [[9, -42], [11, -45]], turn: [160, 150] },
  reach: { hip: [0, -51], chest: [3, -81], feet: [[11, -4], [-9, -4]], hands: [[37, -99], [-7, -44]] },
  point: { hip: [0, -52], chest: [1, -82], feet: [[8, -4], [-6, -4]], hands: [[11, -44], [27, -80]] },
  guard: { hip: [0, -50], chest: [2, -79], feet: [[15, -4], [-13, -4]], hands: [[15, -52], [11, -49]] },
  strike: { hip: [0, -50], chest: [4, -78], feet: [[16, -4], [-15, -5]], hands: [[12, -92], [5, -94]] },
  crouch: { hip: [-6, -30], chest: [8, -56], feet: [[13, -4], [-9, -4]], hands: [[24, -36], [17, -28]], head: 4 },
  lie: { hip: [0, -7], chest: [-30, -8], feet: [[47, -5], [46, -4]], hands: [[4, -13], [-4, -4]], head: -88 },
};

function skeleton(k, own) {
  const alone = !own.pose || own.pose === "stand", at = { ...POSES[own.pose || "stand"], ...(alone && !own.hip ? k.stands : null), ...own }, face = own.face ?? 1, { hip, chest, bow = 0 } = at;
  const a = unit(chest, hip), d = dist(chest, hip), front = [a[1] * face, -a[0] * face], [sh, , hi] = k.w, size = k.limb ?? 1;
  const on = (t, u) => add(add(chest, a, d * t), front, u + bow * 4 * t * (1 - t) * (t > 0 && t < 1 ? 1 : 0));
  const shoulders = [on(0.09, sh * 0.3), on(0.1, -sh * 0.33)], hips = [on(1, hi * 0.17), on(1, -hi * 0.15)];
  const knees = at.knees || [1, 1], elbows = at.elbows || [-1, -1];
  const legs = hips.map((h, i) => (at.feet[i] ? joint(h, at.feet[i], 24.8 * size, 24.2 * size, knees[i] * face) : null));
  const arms = shoulders.map((s, i) => (at.hands[i] ? joint(s, at.hands[i], 17.4 * size, 17 * size, elbows[i] * face) : null));
  const lean = (Math.atan2(-a[0] * face, a[1]) * 180) / Math.PI;
  return { ...at, face, hip, chest, a, front, d, on, shoulders, hips, legs, arms, neck: on(-0.05, 0.6), head: at.head ?? lean * 0.55, turn: at.turn || [] };
}

// ---- parts of a body ----
const local = (p, face, turn, part) => K.place(K.place(part, 0, 0, { turn }), p[0], p[1], { flip: face < 0 });

function shoe(k, j, i, light) {
  const [knee, ankle] = j.legs[i], near = !!i, bare = !k.boot, tint = bare ? k.skin[near ? 0 : 1] : near ? k.boot : shade(k.boot, 0.74);
  const s = unit(knee, ankle), own = (Math.atan2(-s[0] * j.face, s[1]) * 180) / Math.PI, turn = j.turn[i] ?? (Math.abs(own) < 42 ? 0 : own);
  const size = (k.limb ?? 1) * (k.foot ?? 1);
  return local(ankle, j.face, turn, K.place(group(F(bare ? [[-3, -4], [2, -4], [5.6, 0.2], [9.4, 2], [9, 3.8], [-3.4, 3.8]] : [[-3.4, -5], [3, -5], [5.4, -0.8], [9.8, 1], [10, 3.8], [-3.8, 3.8]], tint), light && near && f(light.from[0] * j.face > 0 ? [[2.4, -4.4], [5, -0.6], [9.2, 1.2], [6, 1.2], [2.6, 0]] : [[-3.2, -4.6], [-0.8, -4.4], [-1.4, 3.2], [-3.6, 3.4]], glow(tint, light, 0.8)), k.claws && strokes([[[8, 1.8], [12, 3.6]], [[6, 2.8], [9.4, 4.8]]], 1.2, k.claws)), 0, 0, { scale: size }));
}
function leg(k, j, i, light) {
  if (!j.legs[i]) return null;
  const [knee, ankle] = j.legs[i], near = !!i, w = (k.w[2] / 17) * (k.thigh ?? 1), hose = k.hose === "bare" ? k.skin[near ? 0 : 1] : near ? k.hose : shade(k.hose, 0.72), from = j.hips[i], lit = near ? light : light && { ...light, much: light.much * 0.7 };
  return group(shoe(k, j, i, lit), tube([from, lerp(from, knee, 0.5), knee, lerp(knee, ankle, 0.36), ankle], [11.4 * w, 10 * w, 7.4 * w, 7.4 * w, 4.6 * w], hose, lit),
    k.boot && k.high !== 0 && tube([lerp(knee, ankle, 1 - (k.high ?? 0.6)), lerp(knee, ankle, 0.72), add(ankle, unit(knee, ankle), 1)], [9 * w, 7.8 * w, 6.4 * w], near ? k.boot : shade(k.boot, 0.74), lit),
    k.greave && tube([lerp(knee, ankle, 0.06), lerp(knee, ankle, 0.4), lerp(knee, ankle, 0.86)], [9 * w, 8.6 * w, 6.4 * w], near ? k.greave : shade(k.greave, 0.74), lit));
}
function arm(k, j, i, light, fine) {
  if (!j.arms[i]) return null;
  const [elbow, hand] = j.arms[i], from = j.shoulders[i], near = !!i, big = Math.sqrt(k.w[0] / 22) * (k.arm ?? 1), skin = k.skin[near ? 0 : 1], sleeve = k.sleeve ?? k.top, bare = sleeve === "bare", cloth = bare ? skin : near ? sleeve : shade(sleeve, 0.74);
  const lit = near ? light : light && { ...light, much: light.much * 0.75 }, u = unit(elbow, hand), n = [-u[1], u[0]], rolled = k.rolled ? 0.05 : 0.88, end = lerp(elbow, hand, 0.9), fingers = j.open?.[i];
  const mitt = k.glove ? (near ? k.glove : shade(k.glove, 0.74)) : skin, at = (r, t) => add(add(hand, u, (r - 2) * big * 0.84), n, t * big * 0.84 * j.face), shut = fingers === 0;
  const palm = group(F(shut ? [at(-2, -2.2), at(2, -3), at(5, -2.6), at(6, 0.4), at(4.6, 3), at(1, 3), at(-2, 2.2)] : [at(-2, -2.1), at(2, -2.9), at(6, -2.5), at(9.6, -0.8), at(9, 0.9), at(4, 2.6), at(-2, 2.1)], mitt), f([at(0.6, -2), at(3.4, -5), at(6, -4.8), at(4.4, -2)], lit ? glow(mitt, lit, 0.8) : shade(mitt, 0.86)));
  const wide = k.wide && F([add(from, j.front, -4), add(from, j.front, 4), lerp(elbow, hand, 0.92), add(lerp(elbow, hand, 0.8), [0, 13 * k.wide]), add(elbow, [-1, 12 * k.wide]), add(elbow, j.front, -3.4)], cloth);
  return group(
    k.rolled && tube([elbow, lerp(elbow, hand, 0.5), hand], [6 * big, 5.6 * big, 4.2 * big], skin, lit), palm,
    fingers && strokes([-1.8, -0.6, 0.7, 2].map((s) => [add(add(hand, u, 2), n, s), add(add(hand, u, 8.6 * big), n, s * 1.9)]), 1.5 * big, k.silk ? mitt : skin),
    k.claws && strokes([-1.6, 0, 1.6].map((s) => [add(add(hand, u, 4), n, s), add(add(hand, u, 9), n, s * 1.7)]), 1.3, k.claws),
    wide, wide && lit && l([add(from, j.front, 3.4 * Math.sign(across(j.front, light.from) || 1)), elbow, lerp(elbow, hand, 0.8)], 2.4, glow(cloth, lit)), wide && k.cuff && l([lerp(elbow, hand, 0.94), add(lerp(elbow, hand, 0.8), [0, 13 * k.wide])], 2, k.cuff, [1, 1]),
    !wide && tube([from, lerp(from, elbow, 0.5), elbow, ...(k.rolled ? [lerp(elbow, hand, rolled)] : [lerp(elbow, hand, 0.45), end])], [10.4 * big, 9.4 * big, 7.6 * big, 6.8 * big, 5.4 * big], cloth, lit, { cap: true }),
    k.bracer && tube([lerp(elbow, hand, 0.2), lerp(elbow, hand, 0.9)], [7.6 * big, 6 * big], k.bracer, lit),
    k.torn && !bare && near && f([lerp(from, elbow, 0.55), add(lerp(from, elbow, 0.75), n, 2.6), lerp(from, elbow, 0.95), add(lerp(from, elbow, 0.76), n, -1.6)], skin),
    fine && k.wraps && strokes([0.2, 0.45, 0.7].map((t) => { const p = lerp(from, elbow, t); return [add(p, n, -3.6), add(p, n, 3.6)]; }), 0.9, shade(cloth, 0.6)));
}

// The trunk, from the root of the neck to the hips.
function trunk(k, j, tint, light, fine) {
  const { on } = j, [sh, wa, hi] = k.w, bust = k.woman ? 1.6 : 0, bel = k.belly || 0;
  const back = [on(0, -sh * 0.42), on(0.16, -sh * 0.5), on(0.48, -sh * 0.43), on(0.78, -wa * 0.5), on(1.06, -hi * 0.52)], fore = [on(1.06, hi * 0.5 + bel * 0.6), on(0.78, wa * 0.52 + bel), on(0.44, sh * 0.42 + bust + bel * 0.4), on(0.16, sh * 0.47 + bust * 0.4), on(0, sh * 0.36)];
  const inner = (edge, r) => edge.map((p, i) => add(p, j.front, r * [0.7, 1, 1, 1, 0.9][i] * sh * 0.3));
  const ahead = light ? across(j.front, light.from) : 0, lit = light && glow(tint, light), dark = shade(tint, 0.64);
  const far = ahead > 0.15 ? f([...back, ...inner(back, 0.8).reverse()], dark) : f([...fore, ...inner(fore, -0.8).reverse()], dark);
  return group(F([on(-0.1, -3.4), ...back, ...fore, on(-0.1, 4.4)], tint), far,
    lit && Math.abs(ahead) > 0.15 && f(ahead > 0 ? [...fore, ...inner(fore, -0.72).reverse()] : [...back, ...inner(back, 0.72).reverse()], lit),
    lit && Math.abs(ahead) <= 0.15 && f([on(0.02, -sh * 0.4), on(-0.05, 0), on(0.02, sh * 0.36), on(0.16, sh * 0.3), on(0.13, -sh * 0.34)], lit),
    fine && k.wraps && strokes(times(6, (i) => [on(0.12 + i * 0.15, -sh * 0.42), on(0.2 + i * 0.15, sh * 0.4)]), 1, dark));
}

// A skirt, the tails of a tunic or a gown. long says how far down the legs it falls, sway where the
// hem is blown, and split shows the leg between its two halves.
function skirt(k, j, tint, light, { long, flare = 5, split, sway = j.sway || [0, 0], hemTint } = {}) {
  const { on, front } = j, [, wa, hi] = k.w, bel = k.belly || 0, L = 50 * (k.limb ?? 1), way = (i, t) => { const v = j.legs[i] || j.legs[1 - i]; if (!v) return on(1 + (t * L) / j.d, 0); return t < 0.51 ? lerp(j.hips[i], v[0], t / 0.51) : lerp(v[0], v[1], (t - 0.51) / 0.49); };
  const cross = (i) => across(add(way(i, long), j.hip, -1), front), rear = cross(0) < cross(1) ? 0 : 1, fore = 1 - rear;
  const out = (i, t, s) => { const u = unit(way(i, Math.max(0, t - 0.1)), way(i, Math.min(1, t + 0.05))), n = [u[1] * j.face, -u[0] * j.face], crook = j.legs[i] ? Math.max(0, across(unit(j.hips[i], j.legs[i][0]), front)) : 0, p = add(way(i, t), n, s * (hi * 0.32 + flare * t + bel * 0.5) * (t > 0.6 ? 1 - 0.7 * crook : 1)); return add(p, sway, t * t); };
  const steps = long > 0.62 ? [0.3, 0.51, long] : long > 0.34 ? [0.26, long] : [long];
  const a = [on(0.78, -wa * 0.53), on(1.04, -hi * 0.56), ...steps.map((t) => out(rear, t, -1))], b = [...steps.map((t) => out(fore, t, 1)).reverse(), on(1.04, hi * 0.54 + bel * 0.6), on(0.78, wa * 0.55 + bel)];
  const ha = a[a.length - 1], hb = b[0], m = lerp(ha, hb, 0.5), up = lerp(on(1, 0), m, split ? 0.42 : 0.97), ahead = light ? across(front, light.from) : 0, lit = light && glow(tint, light), dark = shade(tint, 0.62), rim = ahead > 0 ? b.slice().reverse() : a;
  const width = dist(ha, hb), inner = rim.map((p, i) => lerp(p, lerp(on(0.8, 0), m, i / (rim.length - 1)), 0.42)), shut = ahead > 0 ? a : b.slice().reverse(), deep = shut.map((p, i) => lerp(p, lerp(on(0.8, 0), m, i / (shut.length - 1)), 0.5));
  return group(F([...a, ...(split ? [lerp(ha, m, 0.72), up, lerp(hb, m, 0.7)] : [add(m, unit(on(0.8, 0), m), Math.min(3, width * 0.08))]), ...b], tint), f([...shut, ...deep.reverse()], dark), light && f([...rim, ...inner.slice().reverse()], lit),
    long > 0.4 && l([on(0.9, 0.6), lerp(on(1, 0), lerp(ha, hb, 0.62), 0.55), lerp(ha, hb, split ? 0.72 : 0.62)], 1.1, dark), hemTint && l([add(ha, front, 0.6), split ? lerp(ha, m, 0.7) : m, ...(split ? [] : [add(hb, front, -0.6)])], 1.8, hemTint, [1, 1]));
}

// A cloak hangs behind the body from both shoulders. low is where its hem is, along the legs.
function cloak(k, j, tint, light, { low = 0.94, sway = j.sway || [0, 0], over } = {}) {
  const { on } = j, sh = k.w[0], feet = lerp(...[0, 1].map((i) => (j.legs[i] ? lerp(j.hip, j.legs[i][1], low) : j.hip)), 0.5), m = lerp(on(0.4, 0), feet, 0.5), w = sh * 0.62;
  const a = [on(-0.12, -4), on(0.02, -sh * 0.56), add(add(m, j.front, -w * 1.1), sway, 0.35), add(add(feet, j.front, -w * 1.3), sway)], b = [add(add(feet, j.front, w * (over ? 1 : 0.7)), sway, 0.8), add(add(m, j.front, w * 0.8), sway, 0.25), on(0.04, sh * 0.5), on(-0.12, 5)];
  const ahead = light ? across(j.front, light.from) : 0, rim = ahead > 0 ? b.slice().reverse() : a, inner = rim.map((p, i) => lerp(p, lerp(on(0, 0), feet, i / 3), 0.3));
  return group(F([...a, ...b], tint), light && f([...rim, ...inner.reverse()], glow(tint, light, 0.9)), l([on(0.2, -sh * 0.2), lerp(m, a[2], 0.3), add(lerp(a[3], b[0], 0.4), [0, -2])], 1.2, shade(tint, 0.6)));
}

module.exports = { glow, F, f, flat, l, dot, add, unit, across, mix, LIGHTS, lamp, tube, joint, POSES, skeleton, local, leg, arm, trunk, skirt, cloak };
