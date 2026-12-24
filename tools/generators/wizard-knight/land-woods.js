// The forest of the map "From the Ice to the Fire", which goes on for hundreds of miles from the
// Mountains of the Sun to the sea (I ch. 13). It stands in rows, the near before the far: firs
// towards the mountains, round crowns towards the tilled land. Glades are left open in it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix, flat, many } = require("./land-ground");
const { times, dice, group } = K;

// Where the forest reaches at each height of the sheet: [y, from, to].
const EDGE = [[222, 776, 846], [262, 784, 850], [306, 792, 836], [330, 540, 800], [384, 534, 798], [430, 560, 804], [470, 572, 790], [510, 566, 772], [560, 548, 760], [600, 540, 750], [636, 544, 742], [660, 552, 620]];
const span = (y) => { const i = Math.max(1, Math.min(EDGE.length - 1, EDGE.findIndex((e) => e[0] >= y))), [a, b] = [EDGE[i - 1], EDGE[i]], t = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };

/** Rows of trees, each { y, part }, over their own dark floor. glades: [[x, y, rx, ry]] stay open. */
function forest(glades, { step = 22, seed = 9 } = {}) {
  const rnd = dice(seed), out = [];
  for (let y = 232, r = 0; y < 668; y += step, r++) {
    const [from, to] = span(y), runs = [[]], open = (x) => glades.some(([gx, gy, rx, ry]) => ((x - gx) / rx) ** 2 + ((y - 6 - gy) / ry) ** 2 < 1);
    for (let x = from + rnd(-16, 16); x < to + rnd(-16, 12);) { const w = rnd(18, 26), h = rnd(28, 42); if (open(x + w / 2)) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push([x, w, h, rnd() < 0.92 - (x - 540) / 300]); x += w; }
    const far = Math.max(0, 0.3 - r * 0.04), tone = (c) => mix(c, "#cfd9b8", far), deep = mix("#143a2e", "#2c6444", rnd(0, 0.75)), lit = mix(deep, "#79ad55", 0.42);
    // One dark row: firs stand in points, the others are round. The light falls on them from the left.
    const crown = ([x, w, h, fir]) => (fir ? [[x + w * 0.3, y - h * 0.5], [x + w * 0.5, y - h], [x + w * 0.72, y - h * 0.48]] : [[x + w * 0.1, y - h * 0.6], [x + w * 0.4, y - h * 0.84], [x + w * 0.74, y - h * 0.78], [x + w * 0.94, y - h * 0.52]]);
    const side = ([x, w, h, fir]) => (fir ? [[x + w * 0.5, y - h], [x + w * 0.52, y - h * 0.46], [x + w * 0.14, y - h * 0.22]] : [[x + w * 0.1, y - h * 0.6], [x + w * 0.4, y - h * 0.84], [x + w * 0.7, y - h * 0.74], [x + w * 0.3, y - h * 0.5]]);
    const rows = runs.filter((t) => t.length), foot = (t) => { const a = t[0][0], z = t.at(-1)[0] + t.at(-1)[1], n = Math.max(1, Math.round((z - a) / 46)); return [[a - 3, y - 1], ...t.flatMap(crown), [z + 3, y - 1], ...times(n, (i) => [z - ((z - a) * (i + 0.5)) / n, y + (i % 2 ? 0 : 6)])]; };
    if (rows.length) out.push({ y, part: group(flat(P.joined(rows.map(foot)), tone(deep)), many(rows.flat().filter(() => rnd() < 0.6).map(side), tone(lit))) });
  }
  return out;
}

module.exports = { forest, span };
