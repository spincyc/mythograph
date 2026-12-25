// The sky of "Three Harvest Moons": thirty years of weather over one moor, from the harvest of 1771 on the left to
// September 1802 on the right. It is night everywhere at the top. The weathers stand in front of the night, each as long as the
// story stays in it, and the three moons hang above them all.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const { group, times, dice } = K;
const { f, l, mix } = L;

// The three moons: where, how large, and how far their light reaches.
const MOONS = [{ x: 594, y: 314, r: 57, reach: [1.36, 1.74, 2.12] }, { x: 1046, y: 284, r: 108, reach: [1.22, 1.46, 1.72] }, { x: 1300, y: 190, r: 45, reach: [1.34, 1.6, 1.86] }];
const NIGHT = [[-10, "#10151d"], [120, "#141c26"], [230, "#19232f"], [340, "#202d3a"], [440, "#283746"], [530, "#334555"]];

// ---- pieces ----
const wave = (y, a, seed, x0 = -10, x1 = 1410, n = 11) => { const rnd = dice(seed); return times(n + 1, (i) => [x0 + ((x1 - x0) * i) / n, y + rnd(-a, a)]); };
const streak = (x, y, w, h, tint) => f([[x - w, y], [x - w * 0.4, y - h], [x + w * 0.25, y - h * 0.7], [x + w, y - h * 0.1], [x + w * 0.3, y + h * 0.6], [x - w * 0.5, y + h * 0.5]], tint, true);
// A heap of cloud: humps along the top, flat below. humps are [x, y, radius].
function cloud(humps, base, tint, lit, dark) {
  const top = humps.flatMap(([x, y, r]) => K.arc(x, y, r, r * 0.92, 200, 340, 5)), first = humps[0], last = humps.at(-1), body = [[first[0] - first[2] * 1.3, base], ...top, [last[0] + last[2] * 1.3, base]];
  return group(f(body, tint, true), lit && humps.map(([x, y, r]) => f([...K.arc(x, y, r * 0.98, r * 0.9, 205, 325, 5), ...K.arc(x + r * 0.12, y + r * 0.2, r * 0.8, r * 0.72, 320, 215, 4)], lit, true)), dark && f([[first[0] - first[2] * 1.3, base], [first[0], base - first[2] * 0.4], [(first[0] + last[0]) / 2, base - 8], [last[0], base - last[2] * 0.4], [last[0] + last[2] * 1.3, base], [(first[0] + last[0]) / 2, base + 6]], dark, true));
}
const slant = (x0, x1, y0, y1, n, w, tint, seed, dx, dy) => { const rnd = dice(seed); return P.strokes(times(n, () => { const x = rnd(x0, x1), y = rnd(y0, y1), k = rnd(0.7, 1.2); return [[x, y], [x + dx * k, y + dy * k]]; }), w, tint); };
const flakes = (x0, x1, y0, y1, n, r, seed, tint = "#f2f6f7") => { const rnd = dice(seed); return f(P.joined(times(n, () => P.circle(rnd(x0, x1), rnd(y0, y1), rnd(r * 0.55, r), 5))), tint); };

// A few stars where the night is clear, thinning out towards the moons.
const stars = () => { const rnd = dice(61); return [["#93a5b2", 15, 1.5, 2.1], ["#61727f", 22, 1.2, 1.7]].map(([t, n, a, b]) => f(P.joined(times(n, () => { const x = rnd(0, 1) ** 1.25 * 1360 + 24, y = rnd(24, 150); return (x < 470 && y > 28 && y < 112) || (x > 480 && x < 710 && y > 128) || (x > 930 && y < 112) || Math.hypot(x - 1046, y - 284) < 190 || Math.hypot(x - 1314, y - 192) < 94 ? null : P.circle(x, y, rnd(a, b), 5); }).filter(Boolean)), t)); };
const night = () => group(NIGHT.map(([y, t], i) => f([...(i ? wave(y, 9, 40 + i) : [[-10, -10], [1410, -10]]), [1410, 700], [-10, 700]], t)));
const halo = ({ x, y, r, reach }, tints = ["#5f7a8b", "#435a6a", "#2c3e4d"]) => group([...reach.keys()].reverse().map((i) => f(P.circle(x, y, r * reach[i], 20), tints[i], true)));
const disc = ({ x, y, r }) => group(f(P.circle(x, y, r, 22), "#f3efdd", true), f([...K.arc(x, y, r, r, -38, 142, 10), ...K.arc(x - r * 0.1, y - r * 0.08, r * 0.96, r * 0.96, 128, -24, 10)], "#dedccb", true), [[-0.36, -0.3, 0.29, 0.2], [0.2, -0.12, 0.24, 0.17], [-0.12, 0.34, 0.27, 0.16], [0.42, 0.36, 0.13, 0.1], [0.34, -0.5, 0.12, 0.08], [-0.55, 0.14, 0.1, 0.12]].map(([a, b, k, q]) => f(P.ellipse(x + a * r, y + b * r, r * k, r * q, 9), "#cfd2c8", true)));

// ---- the weathers, from left to right ----
// Each has a stretch of the horizon, and its colours there: over the hills, half way up, and where the night takes it back.
const YEARS = [
  { x: [-60, 116], tints: ["#e39a5c", "#a9604a", "#4a3238"] }, // harvest, 1771 (Ch. 4, ¶35)
  { x: [116, 240], tints: ["#a9b7c1", "#66737f", "#2f3a46"] }, // the gale of October and the snow of Christmas, 1777 (Ch. 5, ¶7)
  { x: [240, 326], tints: ["#c3e0e2", "#6ba1ba", "#2e4a5a"] }, // a fine June day, 1778 (Ch. 8, ¶2)
  { x: [326, 446], tints: ["#74808c", "#171d27", "#0b0f15"] }, // thunder, 1780 (Ch. 9, ¶109)
  { x: [446, 520], tints: ["#8b9196", "#5d656d", "#30373f"] }, // three years without weather and without news
  { x: [520, 656], tints: ["#4c677a", "#324859", "#1f2d3a"] }, // the first moon, 1783 (Ch. 10, ¶13)
  { x: [656, 704], tints: ["#07090d", "#090c12", "#0d131b"] }, // "There was no moon", January 1784 (Ch. 12, ¶41)
  { x: [704, 786], tints: ["#e6ecd2", "#8dbac3", "#3a5563"] }, // three weeks of summer in March (Ch. 13, ¶5)
  { x: [786, 880], tints: ["#b7c5ce", "#66747f", "#2f3a45"] }, // and then the drifts (Ch. 17, ¶2)
  { x: [880, 968], tints: ["#e0d8bd", "#93a3a8", "#3c4b57"] }, // twelve quiet years (Ch. 18, ¶2)
  { x: [968, 1124], tints: ["#58758a", "#3a5264", "#223140"] }, // the second moon, 1801 (Ch. 28, ¶31)
  { x: [1124, 1204], tints: ["#c5d2da", "#6b7985", "#323d48"] }, // snow, November 1801 (Ch. 2, ¶4)
  { x: [1204, 1292], tints: ["#66747f", "#3b4650", "#232c36"] }, // rain until day-dawn, 1802 (Ch. 34, ¶64)
  { x: [1292, 1460], tints: ["#4c677a", "#324859", "#1f2d3a"] }, // the third moon, 1802 (Ch. 32, ¶17)
];
// The light lies in layers from the hills upward, and every layer runs through all the years. One weather drives the next one
// before it: the seam between them leans with the wind, and there the light changes in a few steps.
const LAYERS = [[262, 0.22], [318, 0.52], [372, 0.82], [424, 1.1], [476, 1.38], [528, 1.68], [578, 2]];
// In the west, where the story starts, the day stands higher in the sky.
const RISE = (x) => 128 * Math.max(0, 1 - x / 540) ** 1.15;
function weathers() {
  const rnd = dice(17), tone = ([low, mid, high], k) => (k < 1 ? mix(high, mid, k) : mix(mid, low, k - 1)), last = YEARS.length - 1;
  const seams = YEARS.slice(1).map(({ x: [x] }, i) => { const w = Math.min(x - YEARS[i].x[0], YEARS[i + 1].x[1] - x), lean = i > 11 ? -0.03 : i > 10 ? 0.04 : rnd(0.1, 0.17), a = rnd(0, 6), soft = w < 60 ? 7 : 11; return { at: (y) => x + (640 - y) * lean + 5 * Math.sin(y / 38 + a), soft }; });
  return LAYERS.map(([y0, k], n) => {
    const top = (x) => y0 - RISE(x) * (1 - n / 6.4) + 9 * Math.sin(x / 83 + n * 1.9) + 5 * Math.sin(x / 29 + n * 2.7), y1 = n < 6 ? LAYERS[n + 1][0] + 18 : 700, tones = YEARS.map(({ tints }) => tone(tints, k));
    const cell = (a, b, tint) => { const [xa, xb] = [a(y0), b(y0)], m = Math.max(1, Math.round((xb - xa) / 28)), mid = (y0 + y1) / 2; const own = (s, x) => { const y = top(x); return [s(y), y]; }; return f([own(a, xa), ...times(m - 1, (j) => { const x = xa + ((xb - xa) * (j + 1)) / m; return [x, top(x)]; }), own(b, xb), [b(mid), mid], [b(y1), y1], [a(y1), y1], [a(mid), mid]], tint); };
    const side = (i, d) => (i < 0 ? () => -12 : i >= last ? () => 1412 : (y) => seams[i].at(y) + d * seams[i].soft);
    return [YEARS.map((_, i) => cell(side(i - 1, -1.5), side(i, 0.5), tones[i])), seams.map((_, i) => [[-1.5, 0.3], [-0.5, 0.5], [0.5, 0.7]].map(([d, t]) => cell(side(i, d), side(i, d + 1.2), mix(tones[i], tones[i + 1], t))))];
  });
}
const harvest = () => group([[88, "#eba868"], [58, "#f3bd80"]].map(([r, t]) => f(K.arc(52, 640, r, r, 180, 360, 10), t, true)), f(P.circle(52, 612, 27, 16), "#fbe3bb", true), streak(92, 560, 52, 4, "#f0b87c"));
const dusk = () => group(streak(34, 508, 56, 4, "#c67d59"), streak(84, 456, 46, 4, "#a9604a"), streak(40, 372, 60, 5, "#8d5650"), streak(92, 286, 54, 5, "#7a4b48"), streak(36, 216, 50, 4, "#63403f"));
// "A high wind blustered round the house, and roared in the chimney" (Ch. 5, ¶7).
const gale = () => ({ clouds: group(cloud([[108, 262, 22], [146, 236, 36], [198, 220, 44], [250, 240, 32], [286, 262, 20]], 288, "#2b343f", "#566270", "#1a2029"), cloud([[96, 398, 17], [126, 384, 25], [172, 388, 26], [210, 402, 16]], 414, "#4d5a67", "#83909c")), fall: group(slant(128, 262, 300, 372, 16, 1.7, "#a5b2bc", 5, 28, 5), slant(130, 244, 424, 520, 18, 1.7, "#c1ccd4", 15, 28, 5), flakes(128, 250, 440, 636, 58, 2.8, 7)) });
const june = () => group(cloud([[280, 424, 11], [300, 412, 18], [324, 420, 13]], 438, "#dfe9ea", "#f8faf7"), cloud([[256, 524, 9], [273, 516, 14], [294, 524, 9]], 534, "#f1f5f2", "#fdfdfa"));
// The gale splits a tree and knocks down part of the chimney (Ch. 9, ¶109).
const thunder = () => K.place(group(cloud([[350, 292, 24], [388, 258, 42], [444, 236, 52], [500, 254, 40], [542, 284, 24]], 346, "#141922", "#434d5a", "#06080c"), cloud([[366, 374, 18], [402, 360, 28], [452, 358, 32], [502, 374, 22]], 398, "#0d1118", "#2e3642"),
  slant(376, 500, 396, 606, 66, 1.8, "#5b6979", 9, -10, 28), f([[462, 394], [480, 394], [462, 462], [481, 460], [450, 578], [456, 494], [438, 497]], "#fbf7de"), f([[458, 420], [430, 470], [439, 470], [410, 528], [448, 466], [440, 467]], "#fbf7de")), -36, 0);
const drifts = () => ({ clouds: cloud([[784, 390, 16], [812, 370, 30], [852, 360, 34], [890, 374, 24]], 410, "#323c48", "#647280", "#222932"), fall: group(slant(806, 902, 418, 540, 26, 1.9, "#dbe4e9", 6, -22, 8), flakes(796, 882, 450, 634, 76, 3.1, 12)) });
// "the sky is blue, and the larks are singing" (Ch. 13, ¶5).
const larks = (spots, tint = "#33402f") => f(P.joined(spots.map(([x, y, k]) => [[x, y], [x - 8 * k, y - 5 * k], [x - 2.6 * k, y + 0.6 * k], [x - 1 * k, y + 3 * k], [x + 4.6 * k, y + 1.8 * k], [x + 7 * k, y - 0.6 * k], [x + 2.4 * k, y - 0.4 * k], [x + 3.6 * k, y - 7 * k]])), tint);
const quiet = () => group(streak(922, 520, 34, 3.4, "#c3c8bd"), streak(944, 548, 24, 3, "#dcd8c4"));
const blizzard = () => ({ clouds: cloud([[1118, 418, 14], [1140, 402, 22], [1170, 396, 26], [1200, 408, 18]], 434, "#4a5663", "#8391a0", "#353f4a"), fall: slant(1140, 1212, 440, 636, 60, 3, "#f8fafb", 21, -26, 10) });
// "it poured down till day-dawn" (Ch. 34, ¶64): this rain has a stretch of its own, and over the three stones the sky is clear.
const downpour = () => group(cloud([[1208, 372, 14], [1228, 356, 24], [1256, 352, 24], [1276, 370, 14]], 390, "#28313b", "#53616d", "#1a2129"), slant(1216, 1288, 396, 610, 74, 2, "#b5c4cf", 23, -7, 32));

module.exports = { MOONS, night, stars, weathers, halo, disc, harvest, dusk, gale, june, thunder, drifts, quiet, blizzard, downpour, cloud, streak, slant, flakes, larks };
