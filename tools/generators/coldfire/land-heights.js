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
    const bodies = [], planes = [], ribs = [], white = [], shaded = [];
    for (const [x, y, w, h] of row) {
      const lean = rnd(-0.22, 0.18), s = x + lean * w, top = y - h, l = x - w * rnd(0.5, 0.64), r = x + w * rnd(0.48, 0.62);
      const on = (a, b, t, ox = 0, oy = 0) => [a[0] + (b[0] - a[0]) * t + ox, a[1] + (b[1] - a[1]) * t + oy];
      const L = [l, y + h * rnd(-0.04, 0.05)], S = [s, top], Q = [r, y + h * rnd(-0.04, 0.05)];
      // Craggy alpine ridges with a jagged shoulder horn and crooked gullies matching Black Ridge's character.
      const leftHorn = rnd() < 0.55;
      const l1 = on(L, S, rnd(0.32, 0.44), rnd(-0.14, -0.02) * w, (leftHorn ? rnd(-0.16, -0.08) : rnd(-0.02, 0.06)) * h);
      const l2 = on(L, S, rnd(0.62, 0.74), rnd(-0.04, 0.06) * w, (leftHorn ? rnd(0.04, 0.1) : rnd(-0.05, 0.02)) * h);
      const r1 = on(S, Q, rnd(0.24, 0.36), rnd(-0.05, 0.06) * w, (!leftHorn ? rnd(0.03, 0.09) : rnd(-0.04, 0.04)) * h);
      const r2 = on(S, Q, rnd(0.54, 0.68), rnd(0.02, 0.14) * w, (!leftHorn ? rnd(-0.16, -0.07) : rnd(-0.04, 0.05)) * h);
      const foot = [x + w * rnd(-0.06, 0.1), y + h * 0.06];
      const spine = [on(S, foot, 0.26, rnd(-0.08, 0.09) * w), on(S, foot, 0.58, rnd(-0.14, 0.05) * w), [x - w * rnd(0.02, 0.16), y + h * 0.06], [x - w * rnd(0.26, 0.36), y + h * 0.05]];
      bodies.push([L, l1, l2, S, r1, r2, Q, [x + w * 0.26, y + h * 0.08], [x - w * 0.28, y + h * 0.06]]);
      planes.push([L, l1, l2, S, ...spine]);
      // Secondary carved rock rib on the shaded side, kept strictly inside the peak's body.
      const ribTop = !leftHorn ? r2 : on(S, r2, 0.45), ribBotY = ribTop[1] + (y - ribTop[1]) * 0.82;
      ribs.push([ribTop, [ribTop[0] - w * 0.08, ribTop[1] + (ribBotY - ribTop[1]) * 0.52], [ribTop[0] - w * 0.04, ribBotY], [ribTop[0] + w * 0.03, ribTop[1] + (ribBotY - ribTop[1]) * 0.58]]);
      if (ice) {
        const d = ice * rnd(0.78, 1.22), a = on(S, l1, d * 1.05), b = on(S, spine[1], d * 0.92), c = on(S, r2, d * 0.96), m = on(S, spine[1], d * 0.52);
        white.push([S, l2[1] < a[1] ? l2 : S, a, on(a, m, 0.36), on(a, b, 0.68, w * 0.01, h * 0.08), b, m]);
        shaded.push([S, m, b, on(b, c, 0.4, 0, -h * 0.05), c, r1[1] < c[1] ? r1 : S]);
      }
    }
    return group(jet(P.joined(bodies)), many(planes, lit), many(ribs, "#2f384e"), ice ? [many(shaded, blue), many(white, snow)] : null);
  }));
}

// The Dividers, cold and the most treacherous of all: between Ganji and the east (Black Sun Rising, Ch. 1).
const dividers = () => range([[[118, 744, 48, 60], [150, 750, 42, 42]], [[98, 780, 42, 46], [136, 784, 52, 68]], [[116, 826, 48, 56], [156, 828, 44, 48]], [[100, 872, 46, 54], [142, 876, 52, 64]], [[114, 926, 56, 60], [160, 920, 44, 42]]], { ice: 0.24, seed: 8 });
// The Worldsend: the western wall of the rakhlands, ice over bare granite (Ch. 12, 34 and 46).
const worldsend = () => range([[[624, 632, 60, 68], [670, 626, 48, 46]], [[604, 678, 58, 72], [652, 682, 68, 92]], [[628, 728, 64, 86], [678, 732, 54, 62]], [[606, 778, 62, 82], [658, 784, 68, 96]], [[636, 834, 66, 84], [688, 838, 52, 58]], [[614, 888, 60, 76], [668, 892, 66, 86]], [[644, 944, 70, 80], [698, 946, 54, 54]]], { ice: 0.52, seed: 21, lit: "#7d90a9" });
// The east of the rakhlands: wooded hills that rise into snow, with one low way through (Ch. 34).
const east = () => range([[[1234, 668, 44, 42]], [[1184, 694, 56, 56], [1138, 706, 50, 46]], [[1158, 746, 58, 64], [1206, 748, 46, 44]], [[1126, 838, 48, 42], [1170, 842, 56, 58], [1214, 836, 46, 44]], [[1144, 890, 56, 56], [1196, 892, 54, 62]]], { ice: 0.3, seed: 13 });
// The mountains on the northern border of the Forest.
const behind = () => range([[[236, 176, 50, 50], [452, 170, 52, 56]], [[272, 164, 56, 64], [330, 152, 60, 76], [392, 154, 58, 70]]], { ice: 0.22, seed: 31 });

// The Black Ridge: one wall of black rock, once under the sea, with snow on its peaks (Crown of
// Shadows, Ch. 31). Two gaps go through it (Black Ridge Pass at x=600, Gastine Pass at x=794);
// between them the wall dips low before Shaitan's mist valley, rising into broad craggy alpine massifs.
function ridge() {
  const wall = [
    [496, 160], [516, 128], [546, 108], [580, 126], [600, 140], [622, 128], [654, 118], [684, 124],
    [724, 96], [766, 116], [794, 140], [824, 118], [860, 94], [904, 108], [948, 92], [994, 110],
    [1038, 98], [1084, 116], [1134, 130], [1186, 158],
    [1130, 166], [1060, 162], [980, 170], [900, 164], [830, 170], [794, 160], [740, 168], [660, 164], [600, 158], [556, 166],
  ];
  const high = range([
    [[546, 156, 74, 88], [724, 158, 84, 98], [858, 158, 86, 104], [948, 158, 88, 98], [1036, 158, 82, 92]],
    [[756, 162, 66, 72], [898, 164, 68, 76], [990, 164, 66, 70], [1078, 164, 66, 66]],
  ], { ice: 0.36, seed: 17, lit: "#343e56", blue: "#859ab5" });
  const low = range([
    [[648, 158, 62, 52], [684, 162, 58, 56], [826, 162, 56, 62], [1114, 162, 68, 56]],
    [[518, 162, 54, 52], [572, 162, 48, 48], [624, 162, 46, 42], [742, 166, 58, 54], [1148, 162, 56, 42]],
  ], { ice: 0, seed: 29, lit: "#2b3449" });
  return group(jet(wall), high, low);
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
