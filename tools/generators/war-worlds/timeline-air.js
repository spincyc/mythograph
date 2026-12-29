// Three Weeks under One Moon: the air. One sky that goes from the dusk of the first Friday to the sunrise on Primrose Hill, the
// moon on every night of it, the storm, Mars with its ten sparks and the seven falling stars.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const { times, dice, group } = K;
const { clamp, step, mix, field, noise } = S;

const nz = noise(11), nq = noise(29);
const bell = (v, at, w) => Math.exp(-(((v - at) / w) ** 2));
const walk = (stops, n) => times(n, (i) => { const f = (i / (n - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(f)); return mix(stops[k], stops[k + 1], f - k); });

const LOW = 640; // as far down as the sky is painted
const MOON = { x: 930, y: 300, r: 108 }; // the bright one, of the fourth or fifth night in the house

// Night first, palest round the moon; then the dusk of the first days on the left and the dawn of the last on the right. Both lie
// low and long on the land, so that it stays one sky.
function sky() {
  const night = field([0, 0, 1400, LOW], (x, y) => { const d = Math.max(0, Math.hypot(x - MOON.x, (y - MOON.y) * 1.08) - MOON.r); return 0.08 + 0.34 * clamp(y / LOW) ** 1.5 + 0.56 * Math.exp(-((d / 118) ** 0.9)) + (nz.many(x / 230, y / 60, 2) - 0.5) * 0.1; }, [-9, ...times(12, (i) => 0.13 + i * 0.062)], walk(["#0c1322", "#121d35", "#1a2b49", "#26405f", "#3a5a7c", "#5a7b98", "#82a0b3"], 13), { cell: 7, off: 1.3, soft: 3, least: 700 });
  // Friday over Horsell; Sunday red over the Thames; Wednesday gold on the sea, behind the hills. One long low light.
  const strong = [[0, 0.86], [120, 0.78], [240, 0.54], [360, 0.78], [500, 1.08], [620, 0.82], [720, 0.74], [800, 0.92], [860, 0.66], [900, 0.2]], high = [[0, 520], [120, 450], [240, 380], [380, 440], [500, 440], [600, 320], [700, 170], [800, 110], [860, 70], [900, 40]];
  const dusk = field([0, 40, 900, LOW - 40], (x, y) => K.heightAt(strong, x) * (1 - Math.max(0, 575 - y) / K.heightAt(high, x)) + (nz.many(x / 300, y / 20, 3) - 0.5) * 0.3, times(12, (i) => 0.12 + i * 0.076), walk(["#1d2746", "#33304f", "#573752", "#84434e", "#b25444", "#d9763a", "#f0a24b", "#fad07e", "#ffe6a6"], 12), { cell: 6, off: 1.15, soft: 4, least: 400 });
  const glow = [[960, 0], [1000, 0.16], [1070, 0.52], [1150, 0.86], [1250, 1.08], [1345, 1.2], [1400, 1.2]], rise = [[960, 30], [1000, 60], [1070, 150], [1150, 290], [1250, 420], [1345, 480], [1400, 480]];
  const dawn = field([960, 0, 440, LOW], (x, y) => K.heightAt(glow, x) * (1 - Math.max(0, 585 - y) / K.heightAt(rise, x)) + (nq.many(x / 280, y / 20, 3) - 0.5) * 0.26 - (x < 990 ? 1 : 0), times(13, (i) => 0.1 + i * 0.076), walk(["#1c2b48", "#36426a", "#5f5f80", "#8c7d8c", "#b8958c", "#d9a985", "#eabb85", "#f3cb8c", "#fadd9e"], 13), { cell: 6, off: 1.15, soft: 4, least: 400 });
  return group(night, dusk, dawn);
}

// A moon with a part of it lit. lit is the share, from 0 to 1; to is the side the light comes from, in degrees (0 right, 90 down).
function moon(x, y, r, lit, to, { face = "#f6f1d6", dark } = {}) {
  const a = (to * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), k = 1 - 2 * lit, n = Math.max(9, Math.round(r / 2)), on = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const rim = times(n + 1, (i) => { const q = -Math.PI / 2 + (Math.PI * i) / n; return on(Math.cos(q) * r, Math.sin(q) * r); }), inner = times(n + 1, (i) => { const q = Math.PI / 2 - (Math.PI * i) / n; return on(Math.cos(q) * r * k, Math.sin(q) * r); });
  return group(dark && P.facet(K.ring(x, y, r, r, 2 * n), dark, false), P.facet([...rim, ...inner.slice(1, -1)], face, false));
}
// The bright one has a face: its seas, as the eye sees them, and a soft convex edge where the night begins on it.
function great() {
  const { x, y, r } = MOON, to = 30, a = (to * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const snap = (v) => Math.round(v * 2) / 2, on = (u, v) => [snap(x + u * c - v * s), snap(y + u * s + v * c)];
  const gibbous = (lit) => {
    const k = 1 - 2 * lit, n = 30;
    const rim = times(n + 1, (i) => { const q = -Math.PI / 2 + (Math.PI * i) / n; return on(Math.cos(q) * r, Math.sin(q) * r); });
    const inner = times(n + 1, (i) => { const q = Math.PI / 2 - (Math.PI * i) / n; return on(Math.cos(q) * r * k, Math.sin(q) * r); });
    return [...rim, ...inner.slice(1, -1)];
  };
  const seas = [[-0.08, -0.44, 0.34, 0.25], [0.22, -0.32, 0.26, 0.22], [0.34, -0.06, 0.28, 0.22], [0.64, -0.18, 0.12, 0.14], [0.48, 0.2, 0.2, 0.22], [0.24, 0.26, 0.2, 0.18], [0.06, -0.12, 0.22, 0.16]];
  const maria = field([x - r, y - r, 2 * r, 2 * r], (u, v) => {
    const p = (u - x) / r, q = (v - y) / r, d = Math.hypot(p, q);
    if (d > 0.95) return -1;
    const along = p * c + q * s, across = Math.sqrt(Math.max(0, 1 - (-p * s + q * c) ** 2));
    const inside = clamp((along + 0.54 * across) * 5) * step(0.95, 0.8, d);
    if (inside <= 0) return -1;
    const sea = Math.max(...seas.map(([m, n, b, h]) => 1.0 - Math.hypot((p - m) / b, (q - n) / h))) + (nz.many(u / 18, v / 18, 3) - 0.5) * 0.92 + (nq.many(u / 9, v / 9, 2) - 0.5) * 0.34;
    return sea * inside;
  }, [0.3, 0.56], ["#ecebd5", "#d9ded0"], { cell: 2.6, off: 0.55, soft: 1, least: 28 });
  return group(
    P.facet(K.ring(x, y, r, r, 48).map(([u, v]) => [snap(u), snap(v)]), "#2b405a", false),
    P.facet(gibbous(0.845), "#7b96a8", false),
    P.facet(gibbous(0.818), "#c4d0c8", false),
    P.facet(gibbous(0.778), "#ecead3", false),
    P.facet(gibbous(0.738), "#fbf7e2", false),
    maria,
  );
}
// Every other night: small, and in its true shape. Between Tuesday and the house the evenings are clear; a storm hides the Saturday.
const EVENINGS = [[34, 250, 11, 0.17], [606, 170, 12, 0.42], [664, 146, 12, 0.53], [732, 134, 12, 0.64], [796, 146, 12, 0.74]];
// The ten nights between the bright one and the night on the roof.
const LATER = [[1056, 150, 0.95], [1080, 155, 0.99], [1103, 164, 1], [1124, 177, 0.98], [1143, 193, 0.93], [1160, 211, 0.86], [1174, 231, 0.78], [1185, 252, 0.68], [1193, 275, 0.58], [1197, 299, 0.47]];
const moons = () => group(EVENINGS.map(([x, y, r, lit], i) => moon(x, y, r, lit, 38, { dark: i ? "#31475f" : "#4b3c56" })), LATER.map(([x, y, lit], i) => moon(x, y, 9.4, lit, i < 2 ? 30 : 158, { dark: "#3d4d6c" })));
const slender = () => moon(472, 232, 31, 0.31, 42, { dark: "#4d3a58" });
const late = () => moon(1186, 350, 27, 0.33, 142, { dark: "#6f6a86" });

// A star that falls: a bright head, a tail that is widest behind it and thins to nothing where it came from, and splinters of light.
const FALLS = { horsell: [[142, 802], [96, 122], 6], pines: [[246, 652], [160, 116], 4.8], pyrford: [[432, 702], [312, 44], 6.4], bushey: [[588, 624], [504, 62], 5.8], wimbledon: [[668, 538], [618, 222], 3.2], sheen: [[652, 696], [546, 22], 7.4], primrose: [[722, 534], [678, 204], 3.2] };
function fall([[x, y], [a, b], w]) {
  const l = K.dist([x, y], [a, b]), u = [(x - a) / l, (y - b) / l], n = [-u[1], u[0]], bow = l * 0.022, on = (t, s) => { const q = 4 * t * (1 - t) * bow; return [x - u[0] * l * t + n[0] * (s + q), y - u[1] * l * t + n[1] * (s + q)]; }, tail = (k, to, from = 0) => { const ts = times(15, (i) => from + ((to - from) * i) / 14), wide = (t) => w * k * (1 - (t - from) / (to - from)) ** 1.15; return [...ts.map((t) => on(t, wide(t))), ...ts.reverse().slice(1).map((t) => on(t, -wide(t)))]; };
  const r = dice(Math.round(x)), bits = times(9, (i) => { const t = r(0.03, 0.42), s = r(-1, 1) * w * (1.3 + 2 * t), q = w * r(0.1, 0.24); const [p, o] = on(t, s); return [[p - q * 0.5, o], [p + u[0] * q * 2, o + u[1] * q * 2], [p + q * 0.5, o], [p - u[0] * q * 5, o - u[1] * q * 5]]; });
  return group(P.glow(tail(2, 0.8), "#2fd977"), P.facet(tail(1, 1), "#16b45a", false), P.facet(tail(0.62, 0.72), "#4dfb80", false), P.facet(tail(0.32, 0.4), "#d8ffb8", false), K.shape(P.joined(bits), "facet", "#7dff8e"));
}
// A point beside the path of a star, for its name: t from the head to the tail, off to the right; the words run down with it.
function along([[x, y], [a, b]], t, off) {
  const l = K.dist([x, y], [a, b]), u = [(x - a) / l, (y - b) / l], n = [-u[1], u[0]], q = 4 * t * (1 - t) * l * 0.022 - off, slope = 4 * (1 - 2 * t) * 0.022;
  return [x - u[0] * l * t + n[0] * q, y - u[1] * l * t + n[1] * q, Math.round((Math.atan2(u[1], u[0]) - slope) * 1800 / Math.PI) / 10];
}
// Where one has struck: a low burst of green light on the ground.
const struck = ([[x, y], , w]) => { const r = dice(Math.round(x + 5)), rays = (n, a, b) => times(n * 2, (i) => { const q = -Math.PI * (i / (2 * n - 1)), d = w * (i % 2 ? a : b * r(0.8, 1.35)) * (0.62 + 0.38 * Math.abs(Math.cos(q))); return [x + Math.cos(q) * d, y + 1 + Math.sin(q) * d * 0.72]; }); return group(P.glow(K.ring(x, y, w * 5.4, w * 2.6, 20), "#2fe07c"), P.facet([...rays(9, 1.7, 4.4)], "#38ee7c", false), P.facet([...rays(7, 0.9, 2.5)], "#dcffba", false)); };

// Saturday at midnight: a great cloud over the lane to Maybury, and lightning in it.
function storm() {
  const tones = ["#100e1a", "#1b1829", "#2b263e", "#443b59", "#6d6081"], o = { tones, cuts: [0.4, 0.56, 0.72, 0.9], light: [0.55, -0.55], form: 0.7, cell: 3, off: 0.9, least: 160 };
  return {
    upper: S.plume([[112, 220, 34], [150, 176, 66], [218, 132, 92], [290, 124, 90], [348, 160, 58], [384, 200, 32], [404, 230, 14]], { ...o, seed: 5, loose: 0.94 }),
    lower: S.plume([[136, 256, 22], [196, 248, 38], [260, 252, 42], [322, 248, 36], [368, 254, 28], [396, 260, 16]], { ...o, seed: 9, loose: 0.96, cuts: [0.44, 0.62, 0.8, 0.98] }),
  };
}
function bolt(way, w, seed, root = true) {
  const pts = K.rough(way, { amp: 13, levels: 3, seed, closed: false }), wide = (i) => w * (root && i === 0 ? 0.08 : root && i === 1 ? 0.55 : 1) * (1 - 0.72 * (i / (pts.length - 1))), band = (k) => [...pts.map(([x, y], i) => [x + wide(i) * k, y]), ...pts.map(([x, y], i) => [x - wide(i) * k, y]).reverse()];
  return group(P.glow(band(6), "#8f7ad0"), P.facet(band(1), "#c9bbff", false), P.facet(band(0.5), "#fbf8ff", false));
}
const lightning = () => group(bolt([[242, 252], [218, 330], [240, 400], [214, 500], [222, 604]], 4.6, 4), bolt([[224, 350], [186, 402], [176, 462]], 2.4, 7, false), bolt([[362, 256], [402, 330], [394, 390], [424, 470]], 3.4, 12));

// Mars, and the ten flames that left it, one each midnight.
function mars() {
  const at = [54, 54], sparks = times(10, (i) => { const a = (-20 + i * 13.4) * Math.PI / 180, d = 36; return [at[0] + Math.cos(a) * d, at[1] + Math.sin(a) * d, a]; });
  return group(P.glow(K.ring(...at, 23, 23, 20), "#ff8a5a"), P.facet(K.ring(...at, 14, 14, 24), "#e2552f"), P.facet(K.ring(at[0] - 3, at[1] - 3.4, 8.4, 8, 16), "#ff9163"), K.shape(P.joined(sparks.map(([x, y, a]) => { const c = Math.cos(a), s = Math.sin(a); return [[x - c * 11, y - s * 11], [x - s * 2.4, y + c * 2.4], [x + c * 5, y + s * 5], [x + s * 2.4, y - c * 2.4]]; })), "facet", "#ffd18a"));
}
function stars() {
  const r = dice(77), out = []; let k = 0;
  while (out.length < 74 && k++ < 900) { const x = r(12, 1388), y = r(14, 400), q = r(0.55, 1.5), d = Math.hypot(x - MOON.x, y - MOON.y); if (d < 215 || (x < 450 && x > 90 && y > 30) || y > 330 - Math.abs(x - 860) * 0.2 || (x > 1130 && y > 190) || (x < 90 && y < 90) || (x > 735 && x < 1130 && y > 22 && y < 134) || (x > 565 && x < 640 && y > 150 && y < 206) || (x > 634 && x < 835 && y > 118 && y < 186) || (x > 696 && x < 830 && y > 224 && y < 284) || (x > 1250 && x < 1378 && y > 260 && y < 302)) continue; out.push(P.diamond(x, y, q)); }
  return K.shape(P.joined(out), "facet", "#dfe6e4");
}

module.exports = { nz, nq, bell, walk, LOW, MOON, sky, moon, great, moons, slender, late, FALLS, fall, along, struck, storm, lightning, mars, stars };
