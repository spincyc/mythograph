// The evening sky of 6 November (Ch. 27): the sun "sank down towards the far mountain tops" in the west,
// a red hole in the clouds round it, and out of the north, at the right, the snow.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, glow, many } = require("./castle-stone");
const { SUN } = require("./race-ground");
const { group, times, dice } = K;

// A bank of cloud with cut edges: long flat steps with short slanted risers between them.
const RIDGE = [[-20, 342], [24, 318], [52, 326], [84, 304], [120, 324], [150, 310], [176, 318], [212, 292], [250, 316], [286, 300], [318, 312], [356, 298], [392, 314], [420, 306], [452, 316], [486, 300], [522, 314], [560, 302], [600, 318], [854, 332]];
const ridgeY = (px) => {
  for (let i = 1; i < RIDGE.length; i++) if (px <= RIDGE[i][0]) { const [a, b] = [RIDGE[i - 1], RIDGE[i]]; return a[1] + ((b[1] - a[1]) * (px - a[0])) / (b[0] - a[0]); }
  return 332;
};
const foot = (x0, x1) => [[x1 + 8, ridgeY(x1 + 8)], ...RIDGE.filter(([rx]) => rx > x0 - 8 && rx < x1 + 8).reverse(), [x0 - 8, ridgeY(x0 - 8)]];
function bank(crest, tint, edge, w = 1.4, base = foot(crest[0][0], crest[crest.length - 1][0])) {
  return group(flat([...crest, ...base], tint), edge && line(crest, w, edge, [0.5, 0.5]));
}
const bar = (x, y, w, h, tint) => f([[x, y], [x + w * 0.22, y - h * 0.7], [x + w * 0.5, y - h], [x + w * 0.7, y - h * 0.5], [x + w, y - h * 0.2], [x + w * 0.76, y + h * 0.36], [x + w * 0.4, y + h * 0.2], [x + w * 0.16, y + h * 0.5]], tint);
const skyBase = () => flat([[0, 0], [1400, 0], [1400, 470], [0, 470]], "#121b29");
function sunset() {
  const [x, y] = SUN;
  const clip = (pts) => pts.map(([px, py]) => [px, Math.min(py, ridgeY(px) + 1)]);
  return group(
    // The hole in the cloud, ring in ring, hotter towards the sun — cut along the far ridge so lifting
    // the sunset at the last stops never covers the western hills or the Borgo Pass peak.
    bank([[-20, 92], [70, 80], [96, 58], [210, 52], [236, 30], [388, 26], [410, 12], [640, 14], [664, 32], [780, 40], [806, 70], [872, 84], [900, 128], [948, 146], [968, 206], [1004, 226]], "#331d2b", "#6b3039", 1.4, [[1012, 282], [968, 296], [918, 190], ...foot(-20, 854)]),
    bank([[-20, 150], [44, 142], [66, 118], [168, 110], [190, 86], [300, 80], [322, 60], [556, 58], [578, 76], [700, 82], [724, 106], [800, 116], [822, 152], [872, 168], [890, 226]], "#611f2b", "#93303a", 1.4, [[898, 232], ...foot(-20, 854)]),
    bank([[-20, 208], [60, 198], [82, 172], [176, 164], [200, 134], [300, 126], [322, 106], [520, 106], [542, 124], [650, 134], [674, 160], [752, 172], [772, 216], [832, 236]], "#94212b", "#c9423c"),
    bank([[44, 272], [118, 258], [140, 222], [220, 208], [246, 176], [330, 164], [352, 150], [506, 150], [530, 168], [612, 184], [636, 218], [700, 236], [716, 280], [752, 296]], "#c22a2c", "#ec6a48"),
    glow(clip(P.circle(x, y, 104, 30)), "#ff7a3c"), glow(clip(P.circle(x, y, 80, 30)), "#ff9a50"), glow(clip(P.circle(x, y, 62, 28)), "#ffb060"),
    f(P.circle(x, y, 45, 30), "#e8452c"), f(P.circle(x, y, 39, 28), "#ff8038"), f(P.circle(x, y, 31, 26), "#ffa93a"), f(P.circle(x, y, 21, 22), "#ffd044"),
    // Bars of cloud before it.
    bar(296, 274, 210, 7, "#7a1c26"), bar(96, 232, 190, 7, "#6d1a25"), bar(20, 176, 210, 8, "#4c1c28"), bar(470, 216, 150, 6, "#8a1f28"), bar(210, 104, 260, 8, "#411a27"), bar(826, 196, 120, 7, "#3a1c29"),
  );
}
const sky = () => group(skyBase(), sunset());
// The snow that the north wind brings: a slate bank at the right, and wide veils that hang out of it
// and are blown to the left.
function snow() {
  return group(
    flat([[1410, -10], [1410, 262], [1346, 236], [1300, 198], [1214, 184], [1176, 142], [1068, 128], [1034, 88], [930, 74], [902, 34], [840, 22], [820, -10]], "#1c2a3c"),
    flat([[1410, 60], [1410, 340], [1190, 340], [1262, 214], [1330, 96]], "#213247"), flat([[1306, 60], [1376, 80], [1240, 340], [1090, 340], [1180, 220]], "#1f2f44"), flat([[1150, 50], [1204, 70], [1100, 260], [1010, 300], [1060, 190]], "#1b2a3d"),
    flat([[1410, -10], [1410, 178], [1356, 160], [1322, 120], [1220, 108], [1188, 68], [1080, 58], [1048, 26], [1000, 14], [990, -10]], "#2a3b50"), flat([[1410, -10], [1410, 92], [1372, 84], [1340, 52], [1262, 44], [1236, 14], [1190, 6], [1184, -10]], "#374a61"),
  );
}
// Flakes, driven to the left. Large ones near us, and thicker at the right.
function flakes(n, box, seed, size = [1, 2.2], tint = "#e6edf4", keep = () => true) {
  const rnd = dice(seed), out = [];
  for (let i = 0; i < n * 6 && out.length < n; i++) { const x = box[0] + box[2] * rnd(0, 1) ** 0.7, y = rnd(box[1], box[1] + box[3]), r = rnd(...size); if (keep(x, y)) out.push([[x, y - r], [x + r, y - r * 0.2], [x - r * 0.2, y + r * 0.9], [x - r * 1.5, y + r * 0.7]]); }
  return many(out, tint);
}

module.exports = { sky, skyBase, sunset, snow, flakes };
