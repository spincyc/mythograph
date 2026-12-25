// The outside of the farmhouse in the snow: the night, the firs that lean away from the north wind
// (Ch. 1, ¶11), and the storm, which is the hair of the child at the window (Ch. 3, ¶27–29). It rises from
// her head and blows over the whole roof. Then the black shell of the house and the ground it stands on.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, l } = require("./cast-room");
const { group, times, dice, box } = K;
const { mix } = C;

// Floors and walls, in units of the sheet. A floor is the line that people stand on.
const FLOOR = { ground: 824, upper: 584, garret: 416 };
const BEAM = 18, LEFT = 205, RIGHT = 1322, RIDGE = 256;
const FLUE = { x: 641, w: 50 };
const ROOMS = { // left, top, right, floor
  front: [LEFT, 602, 392, 824], house: [404, 602, 884, 824], stairs: [900, 434, 1012, 824], kitchen: [1028, 602, 1308, 824],
  oak: [219, 434, 470, 584], parlour: [484, 434, 606, 584], best: [678, 434, 884, 584], zillah: [1028, 434, 1308, 584],
  lumber: [690, 300, 1012, 416], joseph: [1028, 300, 1296, 416],
};
const STONE = { black: "#14100d", dark: "#1d1611", mid: "#2a2019", light: "#43342a", edge: "#6b543c", cold: "#53687a", snow: "#e9f0f2", shade: "#a9bccb" };
const HEAD = [172, 500]; // the child's face

const NIGHT = [[0, "#141d26"], [70, "#1b2732"], [140, "#233240"], [212, "#2d4050"], [290, "#3a5063"], [372, "#4a6377"], [458, "#5d778b"], [548, "#758e9f"], [640, "#8fa5b3"], [730, "#aabcc6"]];
function sky() {
  const rnd = dice(21);
  return group(NIGHT.map(([y, t], i) => f(i ? [...times(8, (n) => [n * 200, y + 26 - n * 9 + rnd(-7, 7)]), [1400, 870], [0, 870]] : box(0, 0, 1400, 870), t)));
}

// One lock: from the crown, back against the wind, up past the eaves and away over the ridge.
function lock(rnd, { from, high, end, y, w, tint, seed }) {
  const [hx, hy] = from, wave = rnd(-16, 16);
  const path = K.smooth([[hx, hy], [hx - 22 - w * 0.6, hy - 26], [hx - 26 - w * 0.6, hy - 92 - high * 0.1], [hx + 38, 330 - high * 0.55], [hx + 150, 250 - high * 0.75], [hx + 330, 205 - high + wave * 0.3], [hx + 560, 196 - high * 0.9 + wave], [hx + 560 + 250 * end, y - wave * 0.6], [hx + 560 + 460 * end, y - 12 + wave], [hx + 560 + 700 * end, y - 30]], 16);
  return f(P.limb(path, path.map((_, i) => { const t = i / (path.length - 1); return 0.12 + w * Math.min(1, t * 13) * (1 - t) ** 0.7; })), tint);
}
const TONES = ["#6f8798", "#8fa6b5", "#adc0cb", "#c6d5de", "#e9f0f2"];
function storm(part) {
  const rnd = dice(part === "back" ? 5 : 12), n = part === "back" ? 17 : 11;
  return group(times(n, (i) => {
    const t = i / (n - 1), back = part === "back";
    // The roots run along the parting and down the back of her head to the nape.
    const root = [HEAD[0] + 13 - 47 * t ** 0.9 + rnd(-1.5, 1.5), HEAD[1] - 43 + 62 * t ** 1.5 + rnd(-1.5, 1.5)];
    return lock(rnd, { from: root, high: back ? 10 + 130 * t + rnd(-8, 8) : -30 + 120 * t + rnd(-10, 10), end: back ? 0.8 + 0.3 * rnd(0, 1) : rnd(0.55, 1), y: back ? 236 - 200 * t : 226 - 170 * t, w: back ? rnd(7, 19) : rnd(3, 8), tint: back ? TONES[(i * 2) % 3] : TONES[3 + (i % 2)] });
  }));
}
// Snow that flies past both ends of the house.
const flurry = () => group(flakes(30, 71, [22, 250, 190, 800], 2.6), flakes(16, 73, [1342, 250, 1384, 800], 2.4), flakes(18, 79, [820, 30, 1380, 230], 2.2));
const flakes = (n, seed, [x0, y0, x1, y1], big = 2.4) => { const rnd = dice(seed); return group(times(n, () => { const x = rnd(x0, x1), y = rnd(y0, y1), r = rnd(0.9, big); return f(P.ellipse(x, y, r * 1.5, r, 6), r > big * 0.62 ? "#ffffff" : "#c6d5de"); })); };

// A stunted fir with its boughs blown to one side.
function fir(points, w, reach, n, seed, tint = "#0f1519", lit = "#33434f") {
  const rnd = dice(seed), spine = K.smooth(points, 14), at = (t) => spine[Math.min(spine.length - 1, Math.floor(t * (spine.length - 1)))];
  return group(f(P.limb(spine, spine.map((_, i) => w * (1 - (0.85 * i) / spine.length))), tint), times(n, (i) => {
    const t = 0.24 + (0.76 * i) / n, [x, y] = at(t), k = reach * (1.12 - t) * rnd(0.8, 1.15), up = rnd(6, 16);
    const tips = times(6, (j) => { const s = 1 - j / 5; return [x + k * s, y - up * s + 6 + 11 * (1 - s) + (j % 2 ? 9 : 0)]; });
    return group(f([[x - 3, y - 7], [x + k * 0.5, y - up * 0.5 - 7], [x + k, y - up], ...tips, [x - k * 0.34, y + 15], [x - k * 0.2, y + 4]], tint), l([[x - 2, y - 6], [x + k * 0.5, y - up * 0.5 - 6], [x + k * 0.96, y - up]], 2.2, lit, [0.3, 0.1]));
  }));
}
// They end where the wall and the snow hide them, because a tour lights them in front of both.
const firs = () => C.within(group(fir([[14, 850], [20, 760], [38, 660], [66, 570], [104, 490]], 11, 66, 9, 3, "#26343f", "#50667a"), fir([[57, 850], [70, 740], [92, 620], [122, 500], [162, 390], [206, 316]], 17, 96, 11, 9)), [0, 330, 188, FLOOR.ground + 3]);

// ---- the shell ----
function shell() {
  const rnd = dice(31), c = STONE, [top, eave] = [RIDGE, 430];
  const quoins = times(13, (i) => { const y = 434 + i * 30, out = i % 2 ? 7 : 15; return [f(box(LEFT - out, y + 1, out + 20, 28), i % 3 ? "#1f1812" : "#2a2019"), f(box(RIGHT - 20, y + 1, out + 20, 28), i % 3 ? "#1f1812" : "#2a2019"), l([[LEFT - out + 1, y + 2], [LEFT - out + 1, y + 28]], 3, "#7d94a6")]; });
  const slates = times(12, (r) => times(15, (i) => { const y = top + 20 + r * 13, x = LEFT + 2 + i * 31 + (r % 2 ? 15 : 0), w = 29; return x > 584 || rnd(0, 1) > 0.34 ? null : group(f([[x, y], [x + w, y], [x + w - 1, y + 11 + rnd(-1, 2)], [x + 1, y + 11]], rnd(0, 1) < 0.3 ? "#262c33" : "#1c2126"), l([[x + 1, y + 11], [x + w - 1, y + 11]], 1.4, "#33404b")); }));
  // The rubble of the thick walls, wherever no room has been cut into it.
  const free = (a, b, x, y) => !Object.values(ROOMS).some(([x0, y0, x1, y1]) => a < x1 && x > x0 && b < y1 - 1 && y > y0 + 1), rubble = times(34, (r) => times(26, (i) => { const y = 286 + r * 16.2, x = LEFT + 24 + i * 42 + (r % 2 ? 20 : 0), narrow = [0, 13, 26].map((d) => [x + d, 12]), whole = free(x, y, x + 38, y + 14) && x > 672; return (whole ? [[x, 38]] : narrow).map(([a, w]) => (a < RIGHT - 24 && (a > 672 || y > 434) && free(a, y, a + w, y + 13) && rnd(0, 1) < 0.5 ? f([[a, y + rnd(0, 2)], [a + w, y + rnd(0, 2)], [a + w, y + 13], [a, y + 13]], rnd(0, 1) < 0.3 ? "#2a2019" : "#1f1812") : null)); }));
  return group(f([[LEFT, FLOOR.ground + 10], [LEFT, eave], [LEFT - 20, eave + 4], [LEFT + 14, top + 6], [430, top - 5], [700, top + 3], [1000, top - 3], [RIGHT - 16, top + 2], [RIGHT + 20, eave + 4], [RIGHT, eave], [RIGHT, FLOOR.ground + 10]], c.black), rubble, slates, quoins);
}
// Snow on the ridge, on the eaves and in the lee of the slates.
function snow() {
  const s = STONE.snow, t = STONE.shade, top = RIDGE;
  return group(f([[LEFT - 24, 436], [LEFT - 8, 350], [LEFT + 8, top - 6], [330, top - 16], [430, top - 13], [560, top - 18], [614, top - 10], [614, top + 9], [540, top + 14], [470, top + 30], [400, top + 17], [330, top + 24], [270, top + 58], [252, top + 40], [LEFT + 26, top + 104], [LEFT + 8, 424], [LEFT + 2, 440]], s, true), f([[LEFT - 24, 436], [LEFT - 6, 370], [LEFT + 14, 330], [LEFT + 8, 424], [LEFT + 2, 440]], t),
    f([[668, top - 8], [760, top - 15], [900, top - 12], [1010, top - 17], [1140, top - 12], [RIGHT - 20, top - 10], [RIGHT + 2, top + 40], [RIGHT + 24, 436], [RIGHT + 4, 440], [RIGHT - 16, 340], [RIGHT - 34, top + 26], [1180, top + 14], [1020, top + 18], [860, top + 13], [668, top + 14]], s, true), f([[RIGHT - 34, top + 26], [1180, top + 14], [1020, top + 18], [860, top + 13], [668, top + 14], [668, top + 8], [860, top + 7], [1020, top + 11], [1180, top + 7], [RIGHT - 26, top + 14]], t));
}
// The great chimney, open so that the fire can be seen rising in it, and the smaller one that a bough
// has broken over the kitchen (Ch. 9, ¶109).
const FIRE = ["#5d2213", "#8a3318", "#a94420", "#c85a29", "#e2682a", "#f58a2c", "#ffb233"];
function flue() {
  const { x, w } = FLUE, y0 = 602, y1 = 168, side = (k, y) => x + k * (w / 2) * (y > 300 ? 1 : 0.86);
  const band = (k, t, a = y0, b = y1) => f([[side(-k, a), a], [side(-k * 0.92, 420), 420], [side(-k * 0.8, b), b], [side(k * 0.8, b), b], [side(k * 0.92, 420), 420], [side(k, a), a]], t);
  return group(f([[x - 44, 266], [x - 40, 176], [x - 48, 176], [x - 48, 160], [x + 48, 160], [x + 48, 176], [x + 40, 176], [x + 44, 266]], STONE.black), f(box(x - 34, 262, 68, 342), STONE.black), band(1, FIRE[0]), band(0.86, FIRE[1]), band(0.66, FIRE[2]), band(0.42, FIRE[3], y0, 300), band(0.2, FIRE[4], y0, 420), f(box(x - 52, 154, 104, 8), STONE.snow), l([[x - 47, 178], [x - 41, 180], [x - 43, 250]], 3, "#7d94a6"));
}
const broken = () => group(f([[1226, 262], [1230, 214], [1240, 222], [1248, 200], [1258, 212], [1266, 190], [1276, 190], [1280, 262]], STONE.black), f([[1264, 190], [1276, 186], [1280, 192], [1268, 196]], STONE.snow), f([[1228, 214], [1238, 218], [1240, 224], [1230, 220]], STONE.snow));
// Sparks run up out of the chimney and away in her hair.
function sparks() {
  const rnd = dice(44);
  return group(f(P.limb(K.smooth([[641, 170], [648, 142], [690, 116], [780, 104], [920, 96], [1090, 62], [1240, 48]], 12), [26, 26, 22, 18, 15, 12, 9, 6, 4, 2, 1]), "#9a4a2c"), f(P.limb(K.smooth([[641, 172], [650, 146], [700, 124], [790, 110], [930, 100], [1040, 80]], 12), [14, 15, 12, 9, 7, 5, 3, 1]), "#e2682a"), times(34, (i) => { const t = (i + rnd(0, 1)) / 34, x = 644 + 520 * t ** 1.3, y = 152 - 84 * Math.min(1, t * 1.8) ** 0.8 + rnd(-24, 26) * (0.3 + t); return f(P.ellipse(x, y, rnd(1.4, 3.4) * (1.2 - t * 0.6), rnd(1.1, 2) * (1.2 - t * 0.6), 6), i % 3 ? "#ffb84a" : "#f2913a"); }));
}

function ground() {
  const g = FLOOR.ground;
  return group(f([[0, g + 6], [90, g - 6], [205, g + 4], [420, g + 10], [900, g + 8], [1322, g + 4], [1400, g - 10], [1400, 890], [0, 890]], STONE.snow, true), f([[0, g + 26], [160, g + 16], [420, g + 28], [820, g + 20], [1200, g + 26], [1400, g + 14], [1400, 890], [0, 890]], "#c6d5de", true));
}
// Gaunt thorns that stretch their limbs one way, and gooseberry bushes in the snow (Ch. 1, ¶11; Ch. 2, ¶3).
function thorns() {
  const limb = (p, w, t = "#0f1519") => { const q = K.smooth(p, 8); return f(P.limb(q, q.map((_, i) => w * (1 - (0.86 * i) / q.length))), t); }, g = FLOOR.ground;
  const bush = (x, y, s) => group(times(7, (i) => l([[x, y], [x + (i - 3) * 5 * s, y - 13 * s - (3 - Math.abs(i - 3)) * 3 * s], [x + (i - 2.4) * 9 * s, y - 12 * s]], 1.8, "#33434f", [1, 0.3])), f([[x - 13 * s, y - 13 * s], [x - 2 * s, y - 22 * s], [x + 14 * s, y - 15 * s], [x + 4 * s, y - 15 * s]], STONE.snow));
  return group(limb([[1346, g + 6], [1344, 780], [1350, 742], [1368, 712], [1396, 698]], 11), limb([[1345, 770], [1356, 752], [1376, 742], [1400, 742]], 6), limb([[1349, 746], [1354, 712], [1370, 684], [1398, 668]], 6), limb([[1366, 716], [1380, 716], [1400, 722]], 4), limb([[1345, 796], [1358, 784], [1378, 780]], 4), limb([[1356, 706], [1372, 702], [1384, 690]], 3), bush(1368, g + 20, 1), bush(372, g + 14, 0.9));
}
const STEP = [882, 960];
function doorstep() {
  const [y0, y1] = STEP;
  return group(f(box(0, y0, 1400, y1 - y0), "#cdbf9f"), f(box(0, y0 + 18, 1400, y1 - y0 - 18), "#e2d6ba"), l([[0, y0 + 1.5], [1400, y0 + 1.5]], 3.4, "#40301f"), l([[0, y0 + 19], [1400, y0 + 19]], 3.4, "#fbf4e2"), l([[0, y0 + 23], [1400, y0 + 23]], 1.6, "#a3916c"));
}

module.exports = { FLOOR, BEAM, LEFT, RIGHT, RIDGE, FLUE, ROOMS, STONE, HEAD, FIRE, STEP, TONES, sky, storm, flurry, firs, shell, snow, flue, broken, sparks, thorns, ground, doorstep };
