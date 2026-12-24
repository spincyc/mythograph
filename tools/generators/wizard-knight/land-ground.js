// The ground of the map "From the Ice to the Fire": the coast of Mythgarthr as one sees it from
// high over the western sea, with the north on the left. Ice and dry grass, then a wall of
// mountains, forest and tilled land, then sand, and at last black ash about a mountain that
// burns. The sea is laid over the foot of the land, so that every cliff looks at the reader.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const T = require("../../kit/terrain");
const M = require("../../kit/map");
const { OPAL, VELLUM } = require("./common");
const { group, times, dice, dist, shade, round } = K;

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const flat = (pts, tint) => P.facet(pts, tint, false);
// Broad things need no tenths of a unit.
const whole = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: s.points.map((p) => p.map(Math.round)) })) });
const soft = (pts, tint) => P.facet(pts, tint);
// Many small shapes of one colour, strung together as one.
const many = (rings, tint) => (rings.length ? flat(P.joined(rings), tint) : null);
const bound = (pts, tint) => K.shape(pts, "interior", tint);
// A figure drawn for a large sheet carries more than a small one shows. This takes out what is
// smaller than a hair, and the points that lie on the line of their neighbours. Shapes that were
// strung together are taken apart for it and strung again.
function lighter(part, { small = 2.4, off = 0.4 } = {}) {
  part = group(part);
  const span = (pts, i) => Math.max(...pts.map((p) => p[i])) - Math.min(...pts.map((p) => p[i])), same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const apart = (pts) => { const rings = []; for (let i = 0, k; i < pts.length && (k = pts.findIndex((p, j) => j > i + 1 && same(p, pts[i]))) > 0; i = k + 1) rings.push(pts.slice(i, k)); return rings.length > 1 ? rings : [pts]; };
  return { lines: part.lines, structures: part.structures.flatMap((s) => {
    const rings = apart(s.points).filter((r) => Math.max(span(r, 0), span(r, 1)) >= small).map((r) => (r.length > 5 ? M.simplify([...r, r[0]], off).slice(0, -1) : r)).filter((r) => r.length > 2);
    return rings.length ? [{ ...s, points: rings.length > 1 ? P.joined(rings) : rings[0] }] : [];
  }) };
}
const between = (top, low) => [...top, ...low.slice().reverse()];
const at = (line, x) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return line.at(-1)[1]; };

// ---- the coast ----
// North to south: the ice shelf of Jotunland, the cape of the Mountains of the Mice, the mouth of
// the Irring with its burned port, the Bay of Forcetti behind its two arms, the harbour of
// Kingsdoom, the long bight of the desert, the foot of the Mountain of Fire in the sea, the mouth
// of the Greenflood, and the cliffs of the south.
const SHORE = [
  [-60, 664], [6, 660], [58, 690], [108, 676], [150, 636], [204, 640], [236, 680], [284, 676], [316, 640], [350, 656],
  [378, 706], [402, 752], [436, 772], [466, 738], [478, 696], [508, 664], [548, 678], [588, 660], [632, 672], [662, 664], [690, 674],
  [716, 700], [752, 706], [768, 668], [776, 628], [806, 606], [842, 616], [862, 652], [856, 692], [888, 716], [918, 700], [930, 660], [954, 638], [984, 652], [994, 690],
  [1022, 694], [1044, 668], [1074, 688], [1098, 714], [1138, 730], [1184, 716], [1212, 676], [1240, 648], [1264, 654], [1284, 694], [1322, 680], [1350, 712], [1386, 700], [1460, 712],
];
const LAND = T.coastline([[-60, -60], [700, -60], [1460, -60], [1460, 320], ...SHORE.slice().reverse(), [-60, 320]], { seed: 11, rough: 0.72, torn: 9 });
// The shore from north to south.
const COAST = (() => { const n = LAND.length, far = (p, q) => dist(p, q), i = LAND.reduce((b, p, k) => (far(p, SHORE.at(-1)) < far(LAND[b], SHORE.at(-1)) ? k : b), 0), j = LAND.reduce((b, p, k) => (far(p, SHORE[0]) < far(LAND[b], SHORE[0]) ? k : b), 0), run = []; for (let k = i; k !== (j + 1) % n; k = (k + 1) % n) run.push(LAND[k]); return run.reverse(); })();
const ISLE = [[576, 742], [580, 722], [594, 712], [618, 714], [634, 726], [638, 742], [620, 750], [592, 750]]; // Bluestone Island

// How far down the water reaches that lies within d of the shore.
const reach = (d, step = 26) => { const edge = (x) => Math.max(...COAST.filter((p) => Math.abs(p[0] - x) < d).map((p) => p[1] + Math.sqrt(d * d - (p[0] - x) ** 2))); return times(Math.ceil(1480 / step) + 1, (i) => { const x = -40 + i * step; return [x, times(7, (k) => edge(Math.max(-55, Math.min(1455, x + (k - 3) * step * 0.4)))).reduce((a, b) => a + b, 0) / 7]; }); };

// ---- the lie of the land ----
// The colour of the ground from north to south: snow, dry grass, downs, meadow, sand, ash.
const TINTS = [[-20, "#f1f6f5"], [120, "#e6efef"], [186, "#d3dfdd"], [236, "#cfc79c"], [300, "#bda269"], [372, "#a78a57"], [440, "#a8a27a"], [520, "#93a65c"], [610, "#7fa24f"], [760, "#8fb159"], [880, "#a3bd63"], [964, "#c3c06c"], [1022, "#e4c17a"], [1078, "#d79f58"], [1118, "#b0653d"], [1160, "#743429"], [1206, "#5f2c2a"], [1262, "#8a4a37"], [1330, "#a9694a"], [1420, "#b67a55"]];
const tintAt = (x) => { const i = Math.max(1, TINTS.findIndex(([u]) => u >= x)), [a, b] = x >= TINTS.at(-1)[0] ? [TINTS.at(-1), TINTS.at(-1)] : [TINTS[i - 1], TINTS[i]]; return mix(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1)))); };
// Low hills, one row before the other, so that the land rolls from the mountains to the sea. The
// plain of the giants and the sands lie flatter.
const FLAT = (x) => (x < 330 ? 0.5 + 0.3 * (Math.max(0, x) / 330) : 1);
function land() {
  const rnd = dice(5), rows = [], ROWS = 8;
  for (let r = 0; r < ROWS; r++) {
    const y = 208 + r * 64, h = 22 + r * 1.8, row = [];
    for (let x = -110 + rnd(-60, 0); x < 1420;) { const w = rnd(230, 380); row.push([x, w, y + rnd(-9, 9)]); x += w * rnd(0.6, 0.72); }
    // Every second hill lies behind its neighbours.
    for (const [k, w, y] of [...row.filter((_, i) => i % 2), ...row.filter((_, i) => !(i % 2))]) {
      const m = k + w / 2, far = Math.max(0, 0.2 - r * 0.05), tint = mix(shade(tintAt(m + rnd(-22, 22)), rnd(0.93, 1.04)), "#dfe3d2", far), top = y - h * rnd(0.8, 1.3) * FLAT(m), c = rnd(-0.12, 0.12) * w, at = (t, u) => [k + w * t + c * (1 - Math.abs(2 * t - 1)), top + (y + 22 - top) * u];
      rows.push(soft([[k - 26, y + 84], at(0, 0.86), at(0.17, 0.32), at(0.44, 0), at(0.72, 0.16), at(1, 0.86), [k + w + 26, y + 84]], tint));
    }
  }
  return group([[-10, 330], [330, 560], [560, 960], [960, 1090], [1090, 1410]].map(([a, b]) => flat([[a, 204], [b, 204], [b, 790], [a, 790]], tintAt((a + b) / 2))), rows);
}

// ---- rivers ----
const RIVERS = {
  irring: { points: [[752, 200], [772, 246], [748, 300], [766, 356], [738, 412], [752, 468], [722, 520], [724, 566], [690, 600], [664, 648], [660, 668]], w: [2, 10] },
  griffin: { points: [[506, 484], [528, 516], [560, 522], [588, 548], [630, 548], [660, 578], [692, 598]], w: [3, 6] },
  wulfkil: { points: [[566, 372], [586, 402], [628, 418], [640, 452], [622, 492], [634, 524], [630, 548]], w: [1.6, 4] },
  small: { points: [[356, 392], [322, 420], [286, 482], [240, 520], [214, 574], [176, 600], [158, 640]], w: [1.6, 6] },
  greenflood: { points: [[1330, 176], [1302, 214], [1318, 262], [1280, 312], [1296, 372], [1262, 424], [1282, 486], [1252, 536], [1266, 590], [1240, 632], [1246, 664]], w: [5, 16] },
};
const river = (id) => { const { points, w } = RIVERS[id], line = points, green = id === "greenflood", cold = id === "small", tint = green ? "#2f8f6b" : cold ? "#9fc3cf" : "#5f9bb8"; return group(soft(K.ribbon(line, w[0] + 2.4, w[1] + 3), green ? "#143f35" : cold ? "#6a8790" : "#2c5468"), soft(K.ribbon(line, w[0], w[1]), tint), soft(K.ribbon(line.map(([x, y]) => [x - 0.8, y - 0.4]), w[0] * 0.2, w[1] * 0.26), green ? "#8fd6a8" : "#cfe6ea")); };

// ---- the sea ----
const SEA = ["#a9cfd0", "#7fb0c4", "#5f93b8", "#4b7dab"];
function sea() {
  const rnd = dice(21), waves = [], shore = reach(14, 30);
  const deep = [[15, SEA[1]], [54, SEA[2]], [120, SEA[3]]].map(([d, tint]) => soft([...reach(d, 58), [1460, 1010], [-60, 1010]], tint));
  for (let y = 704; y < 950; y += 21) for (let x = 6 + rnd(0, 60); x < 1396; x += rnd(130, 270)) if (y > at(shore, x) + 12) waves.push([x, y + rnd(-6, 6)]);
  const crest = ([x, y]) => [[x - 10, y], [x, y - 3], [x + 10, y]];
  // Red cliffs under the road in the south (II ch. 38), and loose ice off the shelf in the north.
  const edge = M.simplify(COAST.filter(([x]) => x > 1252), 1.6), foot = edge.map(([x, y], i) => [x + (i % 3) - 1, y + (x < 1262 ? 3 : 24 + (i % 2) * 5)]), cracks = edge.filter((_, i) => i % 2 && i < edge.length - 1).map(([x, y]) => [[x - 2, y], [x + 5, y], [x + 3, y + 26], [x, y + 20]]);
  const ice = [[26, 716, 17], [70, 742, 12], [122, 712, 20], [172, 738, 13], [206, 706, 11], [38, 764, 9]], floe = (h) => ([x, y, w]) => [[x - w, y + h], [x - w * 0.6, y - w * 0.34 + h], [x + w * 0.3, y - w * 0.4 + h], [x + w, y - w * 0.1 + h], [x + w * 0.7, y + w * 0.3 + h], [x - w * 0.3, y + w * 0.36 + h]];
  return group(bound([...M.simplify(COAST, 1.5), [1460, 1000], [-60, 1000]], SEA[0]), deep, bound(between(edge, foot), "#b34a30"), many(cracks, "#7a2a22"), many(ice.map(floe(4)), "#8fb4c4"), many(ice.map(floe(0)), "#f1f6f5"), many(waves.map(crest), "#d7e8ea"));
}

// The sun goes down at the foot of the sheet, where the west is, and lays its road on the water.
const DUSK = ["#5b7bb0", "#8480ab", "#c98a94"];
function sunset(x = 744, y = 956) {
  const rnd = dice(8), half = (w, h, n = 13) => times(n, (i) => { const a = Math.PI * (1 + i / (n - 1)); return [x + w * Math.cos(a), y + h * Math.sin(a)]; });
  const road = times(17, (i) => { const up = 46 + i * 6.4, w = 46 - i * 1.7 + rnd(-6, 6), m = x + rnd(-1, 1) * (18 + i * 1.5); return [[m - w, y - up], [m, y - up - 2.2], [m + w, y - up], [m, y - up + 2.2]]; });
  return group(DUSK.map((t, i) => soft(half(330 - i * 88, 118 - i * 26), t)), soft(half(46, 46), OPAL.crimson), soft(half(36, 36), OPAL.orange), soft(half(24, 24), OPAL.gold), many(road, "#ffd08a"));
}
// Between the sun and the shore lies the Isle of Glas: tall trees over sand as red as blood, and
// a line that is not closed, for nobody finds it twice in one place (I ch. 31).
function glas(x, y) {
  const trunks = [[-22, 30], [-9, 42], [5, 36], [19, 46], [31, 28]], shore = [[-50, 2], [-36, -7], [-10, -11], [20, -10], [40, -5], [54, 2], [30, 7], [-24, 7]].map(([a, b]) => [x + a, y + b]);
  const line = K.smooth([...shore, shore[0]], 6), n = 15;
  return group(soft(shore, "#c4545a"), many(trunks.flatMap(([a, h]) => [[[x + a - 1.6, y - 5], [x + a - 0.8, y - h], [x + a + 0.8, y - h], [x + a + 1.6, y - 5]]]), "#6d5a78"), many(trunks.map(([a, h]) => P.ellipse(x + a, y - h, 9, 11, 7)), "#8fc3ae"), many(times(n, (i) => { const p = P.along(line, (i + 0.1) / n).at, q = P.along(line, (i + 0.65) / n).at, [u, v] = [q[0] - p[0], q[1] - p[1]], d = Math.hypot(u, v) || 1, s = [(-v / d) * 0.9, (u / d) * 0.9]; return [[p[0] + s[0], p[1] + s[1]], [q[0] + s[0], q[1] + s[1]], [q[0] - s[0], q[1] - s[1]], [p[0] - s[0], p[1] - s[1]]]; }), VELLUM.white));
}

module.exports = { mix, whole, many, lighter, flat, soft, bound, between, at, SHORE, LAND, COAST, ISLE, RIVERS, tintAt, reach, land, river, sea, sunset, glas };
