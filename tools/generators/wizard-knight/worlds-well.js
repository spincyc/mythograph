// The well of the seven worlds: its rings, its walls and the rock between them, for the sheet
// "One World Is Another's Sky". One looks down into it from the light at the mouth. Each world
// is a ring round the hole that leads to the next, and each is smaller than the one above it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { INK, LAPIS, GOLD, GREEN, MADDER, OPAL, ICE, VELLUM, STEEL } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { group, times, shade, dice, dist } = K;
const { strokes, lerp } = P;

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const flat = (pts, tint) => P.facet(pts, tint, false);
const bound = (pts, tint) => K.shape(pts, "interior", tint); // as F, and with straight sides

// y is the height of the cut across each ring, out and hole its two radii, and lean how far one
// sees into it from above, which grows with the depth.
const CX = 700;
const RINGS = {
  skai: { y: 214, out: 860, hole: 648, lean: 0.12 },
  myth: { y: 394, out: 616, hole: 452, lean: 0.2 },
  aelf: { y: 650, out: 468, hole: 300, lean: 0.235 },
  muspel: { y: 818, out: 308, hole: 142, lean: 0.27 },
  nifl: { y: 930, out: 146, hole: 0, lean: 0.3 },
};
// The far half of a circle in a ring, left to right. dy moves it down.
const arc = (id, r, dy = 0, n = 25) => { const { y, lean } = RINGS[id]; return times(n, (i) => { const a = Math.PI * (1 - i / (n - 1)); return [CX + r * Math.cos(a), y + dy - r * lean * Math.sin(a)]; }); };
// The height of that line at x.
const on = (id, r, x) => { const { y, lean } = RINGS[id], u = Math.min(1, Math.abs(x - CX) / r); return y - r * lean * Math.sqrt(1 - u * u); };
const back = (id, x) => on(id, RINGS[id].out, x), rim = (id, x) => on(id, RINGS[id].hole, x);
const between = (top, low) => [...top, ...low.slice().reverse()];
// The part of a line between two x, with its ends set exactly.
const cutX = (line, x0, x1) => [[x0, S_at(line, x0)], ...line.filter((p) => p[0] > x0 && p[0] < x1), [x1, S_at(line, x1)]];
const S_at = (line, x) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return line.at(-1)[1]; };

// The edge of clouds and of crowns of trees: round lobes along a line, on its left side.
function lobes(line, w, h, seed = 3) {
  const rnd = dice(seed), long = line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0), out = [line[0]];
  for (let d = 0; d < long - w * 0.3;) {
    const s = Math.min(w * rnd(0.7, 1.35), long - d), k = h * rnd(0.7, 1.25) * Math.min(1, s / w), up = (t, q) => { const { at, dir } = P.along(line, (d + s * t) / long); return [at[0] + dir[1] * k * q, at[1] - dir[0] * k * q]; };
    out.push(up(0.06, 0.45), up(0.3, 0.95), up(0.68, 1), up(0.95, 0.5), up(1, 0));
    d += s;
  }
  return out;
}

// ---- the wall behind a ring ----
// The air of a world on the far wall, in belts from the hole above to its own horizon.
// It reaches a little way in behind the rock on both sides.
const air = (up, id, tints, dy = 0) => {
  const wide = (line) => [[line[0][0] - 16, line[0][1] + 6], ...line, [line.at(-1)[0] + 16, line.at(-1)[1] + 6]], high = wide(arc(up, RINGS[up].hole, dy, 17)), low = wide(arc(id, RINGS[id].out, 2, 17)), n = tints.length;
  return times(n, (i) => { const at = (t) => high.map((p, k) => lerp(p, low[k], t)); const top = at(i / n).map(([x, y], k) => [x, y + (i ? Math.sin(k * 1.05 + i * 2) * 4 : 0)]); return flat(between(top, low), tints[i]); });
};
const ringFloor = (id, tint, from = 0, to = 1400) => flat(between(cutX(arc(id, RINGS[id].out), Math.max(from, CX - RINGS[id].out), Math.min(to, CX + RINGS[id].out)), cutX(arc(id, RINGS[id].hole), Math.max(from, CX - RINGS[id].hole), Math.min(to, CX + RINGS[id].hole))), tint);

// ---- what lies outside ----
// Old Night: nothing, and in it the giants that strive to come in, lit from within (I p. 382).
function night() {
  const rnd = dice(8);
  // One reaches for the rock of the worlds. Of the others one sees no more than eyes.
  const giant = group(F([[1168, 960], [1186, 912], [1222, 884], [1262, 874], [1276, 860], [1330, 858], [1352, 872], [1400, 884], [1400, 960]], "#1a2552"), F([[1256, 800], [1262, 770], [1284, 752], [1316, 750], [1340, 768], [1346, 800], [1338, 836], [1318, 864], [1292, 866], [1268, 842]], "#222f63"), l([[1268, 774], [1242, 758], [1238, 726]], 15, "#222f63", [1, 0.15]), l([[1332, 772], [1360, 758], [1368, 728]], 15, "#222f63", [1, 0.15]),
    f([[1270, 838], [1292, 826], [1318, 828], [1338, 836], [1322, 872], [1300, 892], [1282, 874]], "#2c3b78"), l([[1282, 800], [1296, 806]], 5, "#bcd2ff", [0.4, 1]), l([[1328, 800], [1314, 806]], 5, "#bcd2ff", [0.4, 1]), l([[1200, 930], [1238, 912], [1246, 936], [1282, 924]], 2.4, "#6f8bdc"), l([[1330, 900], [1352, 918], [1384, 910]], 2.4, "#6f8bdc"));
  const eyes = [[1376, 676, 0.7], [30, 560, 0.7], [44, 592, 0.5], [344, 918, 0.5], [986, 932, 0.6]].map(([x, y, s]) => group(l([[x - 9 * s, y - 2 * s], [x - 2 * s, y + s]], 4 * s, "#6f8bdc", [0.4, 1]), l([[x + 11 * s, y - 2 * s], [x + 4 * s, y + s]], 4 * s, "#6f8bdc", [0.4, 1])));
  return group(flat(K.box(0, 0, 1400, 960), "#0f1531"), flat([[0, 420], [180, 560], [330, 760], [520, 960], [0, 960]], "#0b1026"), flat([[1400, 420], [1230, 560], [1080, 760], [880, 960], [1400, 960]], "#0b1026"),
    giant, eyes, strokes(times(9, () => { const x = rnd(1200, 1380), y = rnd(600, 740), d = rnd(14, 40); return [[x, y], [x - d, y + d * 0.5]]; }), 1.2, "#27326a"));
}
// His hand has hold of the edge.
const grip = () => group(F([[1222, 900], [1176, 880], [1150, 850], [1134, 812], [1140, 792], [1162, 792], [1180, 822], [1204, 846], [1246, 866], [1282, 878], [1292, 902], [1266, 924]], "#1f2b5c"), [[1138, 812, 1108, 806, 1096, 786], [1140, 802, 1112, 786, 1108, 764], [1149, 796, 1132, 772, 1134, 752], [1160, 796, 1156, 774, 1164, 758]].map((q) => F(P.limb([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]]], [12, 10, 4]), "#26336d")), l([[1192, 862], [1168, 838], [1158, 812]], 2.2, "#6f8bdc"));
// The cabin in America, the last thing that he remembers there (I ch. 1). It is in none of the seven.
function cabin(x, y) {
  const wood = "#7a5638", tree = (dx, h, t) => group(l([[dx, 0], [dx - 1, -h * 0.6]], 2.4, "#4b3526", [1, 0.6]), F(lobes([...K.ring(dx, -h * 0.72, h * 0.24, h * 0.3, 12), [dx + h * 0.24, -h * 0.72]], h * 0.24, h * 0.08, 4 + h), t));
  return K.place(group(F([[-66, 4], [-40, -4], [0, -6], [42, -4], [72, 2], [52, 14], [6, 20], [-44, 15]], "#6f7a3f"), f([[-66, 4], [-44, 15], [6, 20], [52, 14], [72, 2], [40, 8], [0, 10], [-40, 8]], "#3d4527"), tree(-44, 52, "#c96f2a"), tree(50, 44, "#d99b34"), tree(34, 60, "#b5512a"),
    bound([[-26, 0], [-26, -22], [20, -22], [20, 0]], wood), strokes(times(3, (i) => [[-26, -5.5 - i * 5.5], [20, -5.5 - i * 5.5]]), 0.9, "#4b3526"), bound([[-32, -20], [-22, -38], [16, -38], [26, -20]], "#4f4a45"), bound([[8, -34], [8, -46], [14, -46], [14, -34]], "#8d8277"), flat(K.box(-18, -17, 10, 9), OPAL.gold), flat(K.box(4, -17, 8, 17), "#3b291c")), x, y);
}

// ---- the mouth ----
// Kleos and Elysion: nobody comes so far and tells of it, so there is light and nothing else.
// No ray runs through the words that stand there.
const WORDS = [[582, 70, 236, 28], [210, 64, 138, 28], [966, 70, 196, 28]];
function mouth() {
  const shell = (rx, ry, tint) => flat(times(21, (i) => { const a = Math.PI * (i / 20); return [700 + rx * Math.cos(a), -46 + ry * Math.sin(a)]; }), tint);
  return group(flat([[0, 0], [1400, 0], [1400, 230], [0, 230]], GOLD.light), shell(1180, 236, "#f8da7c"), shell(900, 196, "#fbe598"), shell(640, 160, "#fdf0bd"), shell(390, 122, "#ffffff"),
    strokes(times(31, (i) => { const a = Math.PI * ((i + 0.5) / 31), r0 = i % 2 ? 0.62 : 0.5, r1 = i % 3 ? 0.9 : 1; return [[700 + 800 * r0 * Math.cos(a), -46 + 200 * r0 * Math.sin(a)], [700 + 1050 * r1 * Math.cos(a), -46 + 236 * r1 * Math.sin(a)]]; }).filter(([a, b]) => !WORDS.some(([x, y, w, h]) => times(25, (i) => lerp(a, b, i / 24)).some(([u, v]) => u > x && u < x + w && v > y && v < y + h))), 1.6, GOLD.leaf));
}

module.exports = { CX, RINGS, arc, on, back, rim, between, cutX, heightOn: S_at, lobes, air, ringFloor, night, grip, cabin, mouth, mix, flat, bound };
