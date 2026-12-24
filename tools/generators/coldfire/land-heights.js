// The mountains of the map "The Black Sun in the North". Every peak is a dark shard with one plane
// that takes the moon, from the west. Snow and ice lie where the pages put them.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const G = require("./land-ground");
const { group, dice } = K;
const { ROCK, LAND, flat, soft, many, jet } = G;

// One range, given as rows from the back to the front. Each peak is [x of its middle, foot, width,
// height]. ice is how far down the snow comes, as a part of the height.
function range(rows, { ice = 0, seed = 5, lit = "#4e5a72", snow = ROCK.snow, blue = "#8fa3bd" } = {}) {
  const rnd = dice(seed);
  return group(rows.map((row) => {
    const bodies = [], planes = [], white = [], shaded = [];
    for (const [x, y, w, h] of row) {
      const s = x + rnd(-0.1, 0.1) * w, top = y - h, l = x - w / 2, r = x + w / 2, on = (a, b, t, off = 0) => [a[0] + (b[0] - a[0]) * t + off, a[1] + (b[1] - a[1]) * t];
      const L = [l, y], S = [s, top], Q = [r, y], l1 = on(L, S, rnd(0.34, 0.5), rnd(-0.03, 0.07) * w), l2 = on(L, S, rnd(0.68, 0.8), rnd(-0.03, 0.02) * w), r1 = on(S, Q, rnd(0.2, 0.32), rnd(-0.02, 0.04) * w), r2 = on(S, Q, rnd(0.52, 0.68), rnd(-0.07, 0.04) * w);
      const spine = [on(S, [x + w * 0.04, y], 0.3, rnd(-0.02, 0.07) * w), on(S, [x + w * 0.04, y], 0.62, rnd(-0.1, 0.02) * w), [x - w * rnd(0, 0.1), y + h * 0.06], [x - w * 0.24, y + h * 0.05]];
      bodies.push([L, l1, l2, S, r1, r2, Q, [x + w * 0.2, y + h * 0.07], [x - w * 0.24, y + h * 0.05]]); planes.push([L, l1, l2, S, ...spine]);
      if (ice) { const d = ice * rnd(0.8, 1.2), a = on(S, l1, d * 1.05), b = on(S, spine[1], d * 0.9), c = on(S, r2, d * 0.95), m = on(S, spine[1], d * 0.55); white.push([S, l2[1] < a[1] ? l2 : S, a, on(a, m, 0.36), on(a, b, 0.7, w * 0.01).map((v, i) => v + (i ? h * 0.07 : 0)), b, m]); shaded.push([S, m, b, on(b, c, 0.4).map((v, i) => v - (i ? h * 0.05 : 0)), c, r1[1] < c[1] ? r1 : S]); }
    }
    return group(jet(P.joined(bodies)), many(planes, lit), ice ? [many(shaded, blue), many(white, snow)] : null);
  }));
}

// The Dividers, cold and the most treacherous of all: between Ganji and the east (Black Sun Rising, Ch. 1).
const dividers = () => range([[[128, 742, 44, 56], [160, 734, 40, 44]], [[104, 776, 40, 48], [140, 780, 48, 62]], [[122, 822, 46, 58], [156, 826, 42, 46]], [[104, 868, 42, 50], [142, 874, 48, 60]], [[118, 924, 50, 56], [160, 918, 40, 42]]], { ice: 0.24, seed: 8 });
// The Worldsend: the western wall of the rakhlands, ice over bare granite (Ch. 12, 34 and 46).
const worldsend = () => range([[[628, 632, 56, 62], [668, 624, 50, 50]], [[606, 676, 56, 74], [652, 680, 62, 86]], [[630, 726, 62, 88], [676, 730, 54, 66]], [[608, 776, 60, 80], [658, 782, 64, 92]], [[638, 832, 64, 86], [686, 836, 54, 62]], [[616, 886, 58, 74], [668, 890, 64, 84]], [[646, 944, 66, 78], [698, 946, 52, 58]]], { ice: 0.52, seed: 21, lit: "#7d90a9" });
// The east of the rakhlands: wooded hills that rise into snow, with one low way through (Ch. 34).
const east = () => range([[[1232, 668, 40, 40]], [[1184, 692, 52, 52], [1140, 704, 50, 48]], [[1160, 744, 52, 58], [1204, 748, 44, 44]], [[1128, 838, 46, 40], [1170, 842, 52, 54], [1212, 836, 44, 46]], [[1146, 890, 52, 54], [1196, 892, 50, 58]]], { ice: 0.3, seed: 13 });
// The mountains on the northern border of the Forest.
const behind = () => range([[[236, 176, 50, 50], [452, 170, 52, 56]], [[272, 164, 56, 64], [330, 152, 60, 76], [392, 154, 58, 70]]], { ice: 0.22, seed: 31 });

// The Black Ridge: one wall of black rock, once under the sea, with snow on its peaks (Crown of
// Shadows, Ch. 31). Two gaps go through it, and by the western one the wall is low.
const CREST = [[500, 150], [514, 118], [528, 104], [540, 78], [549, 70], [560, 88], [571, 82], [582, 104], [590, 128], [600, 136], [611, 130], [620, 112], [634, 108], [650, 116], [672, 112], [690, 118], [704, 96], [716, 84], [726, 62], [736, 74], [748, 70], [760, 92], [772, 98], [784, 126], [794, 136], [805, 128], [814, 100], [828, 84], [838, 88], [852, 58], [862, 72], [874, 68], [890, 90], [904, 80], [918, 86], [934, 54], [946, 72], [960, 78], [974, 64], [990, 90], [1006, 84], [1022, 60], [1034, 74], [1048, 70], [1064, 96], [1082, 88], [1096, 102], [1116, 98], [1132, 122], [1154, 128], [1176, 150]];
function ridge() {
  const rnd = dice(17), foot = [[1192, 160], [1130, 168], [1060, 162], [980, 172], [900, 164], [830, 172], [794, 160], [740, 170], [660, 164], [600, 158], [560, 168], [496, 160]], tops = CREST.filter((p, i) => i && i < CREST.length - 1 && p[1] < CREST[i - 1][1] && p[1] < CREST[i + 1][1]);
  const ribs = CREST.slice(1, -1).filter(([, y]) => y < 124).map(([x, y]) => { const w = rnd(4, 9), h = (164 - y) * rnd(0.35, 0.95); return [[x, y], [x - w, y + h * 0.3], [x - w * 0.8, y + h * 0.62], [x - w * 1.3, y + h], [x - w * 0.3, y + h * 0.55]]; });
  const snow = tops.filter(([, y]) => y < 92).map(([x, y]) => { const k = rnd(0.8, 1.35); return [[x, y], [x - 11 * k, y + 15 * k], [x - 6 * k, y + 12 * k], [x - 3 * k, y + 20 * k], [x + 1 * k, y + 11 * k], [x + 5 * k, y + 15 * k], [x + 8 * k, y + 9 * k]]; });
  return group(jet([...CREST, ...foot]), many(ribs, "#39415a"), many(snow, ROCK.snow));
}
// Behind it Shaitan, no more than a glow over a valley full of mist.
const lens = (x, y, w, h) => [[x - w, y], [x - w * 0.5, y - h * 0.8], [x + w * 0.1, y - h], [x + w * 0.6, y - h * 0.6], [x + w, y], [x + w * 0.3, y + h * 0.7], [x - w * 0.4, y + h * 0.5]];
const shaitan = (x, y) => group([[64, 34, "#30202f"], [44, 25, "#43212d"], [25, 16, "#66262a"]].map(([w, h, tint]) => soft(P.ellipse(x, y - 20, w, h, 10), tint)), flat([[x - 34, y + 18], [x - 9, y - 20], [x - 4, y - 25], [x + 5, y - 24], [x + 11, y - 16], [x + 36, y + 18]], "#1a1019"), flat([[x - 6, y - 23], [x, y - 28], [x + 6, y - 23], [x + 3, y - 14], [x + 6, y - 1], [x, y - 10], [x - 3, y - 17]], "#f0532c"),
  [[-14, 25, 74, 9, "#43465b"], [16, 32, 62, 8, "#5a5f77"], [-24, 33, 44, 5, "#7d839c"]].map(([a, b, w, h, tint]) => soft(lens(x + a, y + b, w, h), tint)));

// Low hills, [middle, foot, half the width, height]: a dark back and a crest that takes the moon.
function hills(list) {
  return group(many(list.map(([x, y, w, h]) => [[x - w, y], [x - w * 0.5, y - h * 0.75], [x - w * 0.05, y - h], [x + w * 0.45, y - h * 0.6], [x + w, y]]), LAND.deep), many(list.map(([x, y, w, h]) => [[x - w, y], [x - w * 0.5, y - h * 0.75], [x - w * 0.05, y - h], [x - w * 0.1, y - h * 0.5], [x - w * 0.45, y - h * 0.3]]), LAND.lit));
}
// Torn cliffs along the northern coast of the rakhlands: teeth of basalt that stand up from the shore.
function crags(shore, seed = 7) {
  const rnd = dice(seed), teeth = shore.map(([x, y]) => [x, y + 3, rnd(9, 15), rnd(8, 17)]);
  return group(jet(P.joined(teeth.map(([x, y, w, h]) => [[x - w / 2, y], [x - w * 0.2, y - h], [x + w * 0.12, y - h * 0.8], [x + w / 2, y + 1]]))), many(teeth.map(([x, y, w, h]) => [[x - w / 2, y], [x - w * 0.2, y - h], [x - w * 0.1, y]]), "#6a7690"));
}

module.exports = { range, dividers, worldsend, east, behind, ridge, shaitan, hills, crags };
