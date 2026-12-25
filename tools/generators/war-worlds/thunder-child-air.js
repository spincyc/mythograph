// One in the River, Two at Sea: the sky, the water, the bed under it and the land behind. Everything that stands still.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const { times, dice, group } = K;
const { clamp, step, mix, field, noise } = S;

// The front edge of the water, the far one at sea, the sun, and the bed: where it is cut in front.
const W = 700, FAR = 640, SUN = [908, 574];
const BED = [[0, 689], [34, 692], [62, 706], [92, 748], [136, 800], [220, 832], [420, 842], [560, 852], [660, 882], [760, 918], [880, 938], [1100, 946], [1400, 948]];
// The line where the bed meets the far bank under water.
const BACK = [[0, 689], [40, 694], [120, 722], [420, 731], [540, 748], [640, 800], [740, 876], [860, 916], [1100, 930], [1400, 932]];
const bed = (x) => K.heightAt(BED, x);
const bell = (v, at, w) => Math.exp(-(((v - at) / w) ** 2));
const nz = noise(11), nq = noise(29);

const walk = (stops, n) => times(n, (i) => { const f = (i / (n - 1)) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(f)); return mix(stops[k], stops[k + 1], f - k); });
function sky() {
  // From the hard white noon of the river to the gold of the late sea: one path of colour, walked from left to right and
  // towards the sun, in many small steps, as a printer lays a blended sky.
  const path = walk(["#7f9fb0", "#9db7c0", "#bccdcb", "#d6dbcb", "#e6dcb9", "#eed39a", "#f3cf84", "#f9db8c", "#ffe7a0", "#fff0b4"], 22);
  const at = (x, y) => { const low = clamp(y / FAR, 0, 1), go = step(250, 860, x + (low - 0.5) * 190 + (nz.many(x / 260, y / 150, 2) - 0.5) * 120), d = Math.hypot((x - SUN[0]) * 0.74, y - SUN[1]); return (0.0 + 0.36 * low ** 1.35) * (1 - go) + go * (0.47 + 0.09 * low + 0.22 * Math.exp(-d / 220) + 0.24 * Math.exp(-((d / 74) ** 2))) + (nz.many(x / 210, y / 34, 2) - 0.5) * 0.045; };
  const over = (x, y) => step(880, 1420, x - (y - 200) * 0.34) * (1.05 - 0.72 * clamp(y / FAR, 0, 1)) + (nq.many(x / 230, y / 60, 2) - 0.5) * 0.1;
  return group(field([0, 0, 1400, 712], at, [-9, ...times(21, (i) => 0.04 + i * 0.0455)], path, { cell: 7, off: 1.1, soft: 4, least: 600 }),
    field([880, 0, 520, 712], over, times(9, (i) => 0.24 + i * 0.09), walk(["#e9cd92", "#dfb874", "#c3965d", "#9c744c"], 9), { cell: 7, off: 0.8, soft: 4, least: 600 }));
}
const clouds = () => { const o = { tones: ["#b7c8cc", "#cdd9d9", "#e4e9e3", "#f8f8f0"], cuts: [0.3, 0.48, 0.7], light: [-0.35, 0.9], form: 0.6, loose: 0.7, off: 0.9 }; return group(S.plume([[-40, 512, 40], [50, 470, 66], [170, 440, 84], [300, 452, 70], [420, 488, 44], [520, 500, 20]], { ...o, seed: 5, hold: (x, y) => (512 - y) / 16 }), S.plume([[318, 160, 15], [372, 142, 30], [440, 134, 38], [512, 146, 27], [592, 158, 13]], { ...o, seed: 9, hold: (x, y) => (170 - y) / 8 })); };
const sun = () => group(P.glow(K.ring(...SUN, 78, 78, 24), "#ffeb8c"), P.facet(K.ring(...SUN, 43, 43, 28), "#ffe06c"));

// Water in the light: long level flakes, and a road of light under the sun.
function surface() {
  const river = field([0, 672, 652, 32], (x, y) => { const f = (y - 672) / 30; return 0.5 + (nz.many(x / (18 + 46 * f), y / 3.2, 3) - 0.5) * 1.1 - step(560, 700, x) * 0.1; }, [-9, 0.42, 0.56, 0.7], ["#7f9a92", "#a3b8ab", "#ccd6c6", "#f3f3e4"], { cell: 2, off: 0.42, least: 7, soft: 1 });
  const sea = field([600, FAR - 2, 800, 66], (x, y) => { const f = clamp((y - FAR) / 60, 0, 1), road = bell(x, SUN[0] - 10 * f, 26 + 120 * f), n = nq.many(x / (9 + 52 * f), y / (1.7 + 4.4 * f), 3) - 0.5; return 0.36 + n * (0.95 + 0.5 * road) + road * 0.52 + 0.14 * (1 - f) - step(1080, 1400, x) * 0.1 + step(680, 540, x) * 0.2; }, [-9, 0.3, 0.44, 0.6, 0.78, 0.98], ["#5b5744", "#7a6f4e", "#a58b58", "#d1ae6c", "#f3d592", "#fff4cf"], { cell: 2, off: 0.42, least: 7, soft: 1 });
  return { river, sea };
}
// Under it. The river is thin and lit to the ground; the sea goes down to green and to black.
function under() {
  const sea = ["#0a1a1d", "#0e2225", "#132a2c", "#193d3a", "#28564c", "#3c6e5c", "#5a8a6e", "#83a985"], shaft = (x, y) => { const q = x - (y - W) * -0.55 - 850; return 0.13 * bell(q, -150, 34) + 0.15 * bell(q, -40, 26) + 0.12 * bell(q, 70, 40) + 0.09 * bell(q, 210, 26) + 0.1 * bell(q, -290, 30); };
  const river = ["#34463a", "#3e5342", "#4a614b", "#587156", "#6a8464", "#809a76", "#9db28b"], murk = field([0, W - 2, 720, 254], (x, y) => 0.96 - ((y - W) / 150) * 0.86 - 0.05 * step(420, 700, x) + (nz.many(x / 260, y / 26, 2) - 0.5) * 0.09, [-9, ...times(6, (i) => 0.1 + i * 0.145)], river, { cell: 5, off: 0.8, least: 260, soft: 3 });
  const deep = field([560, W - 2, 840, 254], (x, y) => { const d = (y - W) / 250, a = step(548, 690, x + (nz.many(x / 60, y / 24, 2) - 0.5) * 90 + d * 40); return a < 0.42 ? -50 : (0.84 - d * 1.12) * (1 - step(760, 890, x)) + (d < 0.2 ? 0.27 + (0.2 - d) * 2.2 : 0.27 - (d - 0.2) * 0.28) * step(760, 890, x) + shaft(x, y) * (1 - d * 0.7) * 1.2 * (1 - 0.9 * step(790, 880, x)) + 0.16 * step(760, 600, x) * (1 - d) + (nz.many(x / 110, y / 18, 2) - 0.5) * 0.1; }, [-0.95, ...times(7, (i) => 0.06 + i * 0.125)], sea, { cell: 3, off: 0.7, least: 130 });
  // The river bed: one murky green that darkens downwards, with nothing on it that could be grass.
  const silt = field([0, 686, 720, 200], (x, y) => { const a = K.heightAt(BACK, x), b = bed(x); return y < a || y > b + 3 ? -9 : (y - a) / 105 + 0.16 * step(520, 690, x) + (nq.many(x / 240, y / 30, 2) - 0.5) * 0.12; }, [-1, 0.2, 0.42, 0.64, 0.86], ["#6d8867", "#5e7a5e", "#506a54", "#435a49", "#374b3f"], { cell: 4, off: 0.9, least: 200, soft: 1 });
  return group(murk, silt, deep);
}
// The bed, seen from the edge where it is cut: gravel in the river, then mud that falls away.
function ground() {
  const r = dice(5), top = (x) => K.heightAt(BACK, x);
  const lie = (tints, from, to, dark) => field([from, 712, to - from, 240], (x, y) => { const a = top(x), b = bed(x), f = (y - a) / Math.max(1, b - a); return x < from + 34 + (y - 800) * 0.4 + 60 * (nz.many(x / 40, y / 14, 2) - 0.5) ? -9 : Math.min((y - a) / 3, (b + 3 - y) / 3, 0.35 + 0.42 * f - dark(x) + (nq.many(x / (8 + 24 * f), y / (2 + 5 * f), 2) - 0.5) * 0.7); }, [-0.4, 0.14, 0.36, 0.54, 0.76], tints, { cell: 3, off: 0.7, least: 30, soft: 1 });
  const floor = group(lie(["#1b3634", "#264640", "#35564a", "#4d6d55"], 610, 1000, (x) => 0.1 + 0.55 * step(560, 800, x)));
  // The ground in the cut: turf and gravel on the left, London clay under all of it.
  const rough = K.rough([...BED.map(([x, y]) => [x, y])], { amp: 2.4, seed: 4, closed: false }), foot = [[1400, 962], [0, 962]];
  const clay = field([0, 700, 1000, 262], (x, y) => { const d = y - bed(x), f = clamp((y - 790) / 170, 0, 1); return Math.min((d - 25) / 12, 0.5 + (nz.many(x / 230, (y + 0.05 * x) / 8, 3) - 0.5) * 1.15 - 0.1 * f - step(640, 960, x) * 0.7); }, [0.4, 0.6], ["#9b825b", "#ab9269"], { cell: 4, off: 0.8, least: 120, soft: 2 });
  const stones = times(72, () => { const x = r(0, 1) ** 1.3 * 760, y = bed(x) + r(5, 25) * (1 - 0.6 * step(500, 760, x)), q = r(1.3, 4.4); return K.ring(x, y, q * 1.4, q * 0.85, 6).map(([a, b]) => [a + r(-0.6, 0.6), b + r(-0.5, 0.5)]); });
  return { floor, cut: group(P.facet([...rough, ...foot], "#5d5140", false), P.facet([[0, bed(0) + 3], ...rough.filter(([x]) => x < 760), [820, 962], [0, 962]], "#8d7650", false), clay, K.shape(P.joined(stones.slice(0, 46)), "facet", "#cbb98f"), K.shape(P.joined(stones.slice(46)), "facet", "#6b5a40"), P.pen(rough.filter(([x]) => x < 1090), 2.2, { tint: "#33281d", curved: false })) };
}

// The edge of the water itself, a bright thread, and the light that goes down through it.
const edge = () => { const line = times(47, (i) => 92 + i * 28.6), y = (x) => W + 1.1 * Math.sin(x / 9) + 0.9 * Math.sin(x / 23); return P.facet([...line.map((x) => [x, y(x) - 0.6 - 0.8 * Math.abs(Math.sin(x / 31))]), ...line.reverse().map((x) => [x, y(x) + 0.8 + 0.7 * Math.abs(Math.sin(x / 47))])], "#f4f3d6"); };
const shafts = () => K.group([[690, 12, 140], [782, 16, 180], [868, 14, 90]].map(([x, a, h]) => P.facet([[x, W + 1], [x + a, W + 1], [x + a * 0.7 - h * 0.36, W + h * 0.8], [x - h * 0.46, W + h]], "#5f9080", false)).map((s) => ({ ...s, structures: s.structures.map((q) => ({ ...q, kind: "glow" })) })));
// Steam that has thinned to haze and drifts over from the river to the sea.
const veil = () => field([640, 130, 520, 230], (x, y) => { const mid = 236 - (x - 760) * 0.06, d = Math.abs(y - mid) / 74; return 0.8 - d * 0.8 - step(780, 680, x) * 0.7 - step(900, 1150, x) * 0.6 + (nz.many(x / 150, y / 9, 3) - 0.5) * 1.5; }, [0.5, 0.78], ["#f0dcae", "#f5e6c0"], { cell: 4, off: 0.7, least: 260, soft: 2 });

module.exports = { edge, shafts, veil, W, FAR, SUN, bed, bell, sky, clouds, sun, surface, under, ground };
