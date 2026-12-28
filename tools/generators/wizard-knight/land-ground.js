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
const reach = (d, step = 26, span = 3) => { const edge = (x) => { const near = COAST.filter((p) => Math.abs(p[0] - x) < d); return near.length ? Math.max(...near.map((p) => p[1] + Math.sqrt(d * d - (p[0] - x) ** 2))) : at(COAST, x) + d; }; const n = span * 2 + 1; return times(Math.ceil(1480 / step) + 1, (i) => { const x = -40 + i * step; return [x, times(n, (k) => edge(Math.max(-55, Math.min(1455, x + (k - span) * step * 0.4)))).reduce((a, b) => a + b, 0) / n]; }); };

// ---- the lie of the land ----
// The colour of the ground from north to south: snow, dry grass, downs, meadow, sand, ash.
const TINTS = [[-20, "#f1f6f5"], [120, "#e6efef"], [186, "#d3dfdd"], [236, "#cfc79c"], [300, "#bda269"], [372, "#a78a57"], [440, "#a8a27a"], [520, "#93a65c"], [610, "#7fa24f"], [760, "#8fb159"], [880, "#a3bd63"], [964, "#c3c06c"], [1022, "#e4c17a"], [1078, "#d79f58"], [1118, "#b0653d"], [1160, "#743429"], [1206, "#5f2c2a"], [1262, "#8a4a37"], [1330, "#a9694a"], [1420, "#b67a55"]];
const tintAt = (x) => { const i = Math.max(1, TINTS.findIndex(([u]) => u >= x)), [a, b] = x >= TINTS.at(-1)[0] ? [TINTS.at(-1), TINTS.at(-1)] : [TINTS[i - 1], TINTS[i]]; return mix(a[1], b[1], Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1)))); };
// Translucent biome washes over the engine's parchment/relief ground using organic, undulating
// boundaries (never straight vertical stripes). Using kind:"glow" (20% tint wash) lets the 190 KiB
// Swiss shaded relief shine cleanly through in Relief style while tinting Parchment like watercolor
// over vellum and keeping Ink crisp monochrome woodcut.
const wash = (pts, tint) => P.glow(pts, tint);
const curvedSide = (xBase, y0, y1, sway, seed) => {
  const rnd = dice(seed), n = 7;
  return times(n, (i) => {
    const t = i / (n - 1), y = y0 + (y1 - y0) * t;
    return [xBase + Math.sin(t * Math.PI * 1.4 + seed) * sway + rnd(-8, 8), y];
  });
};
const biomePoly = (leftPts, rightPts) => {
  const lx = leftPts.at(-1)[0], rx = rightPts.at(-1)[0];
  const seg = M.simplify(COAST.filter(([x]) => x >= lx - 14 && x <= rx + 14), 5);
  const shore = seg.map(([x, y]) => [Math.max(lx, Math.min(rx, x)), y]).reverse();
  return [...leftPts, ...shore.slice().reverse().slice(0, 0), ...rightPts.slice().reverse(), ...leftPts.slice(0, 0)];
};
const coastStrip = (x0, x1, sway0, sway1, seed, topY = 212) => {
  const y0 = at(COAST, Math.max(-55, Math.min(1455, x0)));
  const y1 = at(COAST, Math.max(-55, Math.min(1455, x1)));
  const L = x0 <= -10 ? [[x0, topY], [x0, y0]] : curvedSide(x0, topY, y0, sway0, seed);
  const R = x1 >= 1410 ? [[x1, topY], [x1, y1]] : curvedSide(x1, topY, y1, sway1, seed + 17);
  const lx = L.at(-1)[0], rx = R.at(-1)[0];
  const seg = M.simplify(COAST.filter(([x]) => x >= lx - 10 && x <= rx + 10), 5).map(([x, y]) => [Math.max(lx, Math.min(rx, x)), y]);
  return [...L, ...seg, ...R.slice().reverse()];
};
function land() {
  const washes = [
    // Glacial snow & frost of northern Jotunland tapering organically into brown downs
    wash(coastStrip(-20, 268, 0, 26, 3, 210), "#f3f9fc"),
    wash(coastStrip(-20, 212, 0, 22, 7, 210), "#eef6fb"),
    wash(coastStrip(-20, 156, 0, 18, 11, 210), "#f7fbfd"),
    // Dry ochre-brown downs of southern Jotunland up to the Mice divide
    wash(coastStrip(215, 438, 22, 24, 13, 214), "#b58d4e"),
    // Verdant meadow & forest greens of Celidon
    wash(coastStrip(432, 956, 24, 28, 19, 214), "#6ea242"),
    wash(coastStrip(495, 912, 22, 24, 23, 224), "#7eb24e"),
    // Golden desert south of Kingsdoom curving smoothly into volcanic foothills
    wash(coastStrip(918, 1088, 26, 22, 29, 216), "#e2b558"),
    // Scorched russet & dark volcanic ash apron radiating around the Mountain of Fire and Greenflood
    wash(coastStrip(1062, 1420, 24, 0, 31, 212), "#8c442d"),
    wash(coastStrip(1090, 1348, 20, 26, 37, 218), "#6e2e24"),
    wash(coastStrip(1105, 1246, 18, 22, 41, 226), "#4e2320"),
  ];
  return group(washes);
}

// ---- rivers ----
const RIVERS = {
  irring: { points: [[752, 200], [772, 246], [758, 300], [774, 356], [776, 412], [766, 468], [732, 520], [724, 566], [690, 600], [664, 648], [660, 668]], w: [2, 10] },
  griffin: { points: [[506, 484], [528, 516], [560, 522], [588, 548], [630, 548], [660, 578], [692, 598]], w: [3, 6] },
  wulfkil: { points: [[566, 372], [586, 402], [628, 418], [640, 452], [622, 492], [634, 524], [630, 548]], w: [1.6, 4] },
  small: { points: [[356, 392], [322, 420], [286, 482], [240, 520], [214, 574], [176, 600], [158, 640]], w: [1.6, 6] },
  greenflood: { points: [[1330, 176], [1302, 214], [1318, 262], [1280, 312], [1296, 372], [1262, 424], [1282, 486], [1252, 536], [1266, 590], [1240, 632], [1246, 664]], w: [5, 16] },
};
const river = (id) => { const { points, w } = RIVERS[id], line = points, green = id === "greenflood", cold = id === "small", tint = green ? "#2f8f6b" : cold ? "#9fc3cf" : "#5f9bb8"; return group(soft(K.ribbon(line, w[0] + 2.4, w[1] + 3), green ? "#143f35" : cold ? "#6a8790" : "#2c5468"), soft(K.ribbon(line, w[0], w[1]), tint), soft(K.ribbon(line.map(([x, y]) => [x - 0.8, y - 0.4]), w[0] * 0.2, w[1] * 0.26), green ? "#8fd6a8" : "#cfe6ea")); };

// ---- the sea ----
// Leaves the ocean open so the engine's native sea, coastal bathymetry shelves (Relief), and
// engraved shoreline ripples (Parchment/Ink) shine through cleanly; adds only the southern red
// coastal cliffs east of the Greenflood mouth (II ch. 38) and northern pack-ice floes off Jotunland.
function sea() {
  const edge = M.simplify(COAST.filter(([x]) => x >= 1260), 1.6), foot = edge.map(([x, y], i) => [x + (i % 3) - 1, y + (x < 1268 ? 5 : 22 + (i % 2) * 5)]), cracks = edge.filter((_, i) => i % 2 && i < edge.length - 1).map(([x, y]) => [[x - 2, y], [x + 5, y], [x + 3, y + 24], [x, y + 18]]);
  const ice = [[26, 716, 17], [70, 742, 12], [122, 712, 20], [172, 738, 13], [206, 706, 11], [38, 764, 9]], floe = (h) => ([x, y, w]) => [[x - w, y + h], [x - w * 0.6, y - w * 0.34 + h], [x + w * 0.3, y - w * 0.4 + h], [x + w, y - w * 0.1 + h], [x + w * 0.7, y + w * 0.3 + h], [x - w * 0.3, y + w * 0.36 + h]];
  return group(bound(between(edge, foot), "#b34a30"), many(cracks, "#7a2a22"), many(ice.map(floe(4)), "#8fb4c4"), many(ice.map(floe(0)), "#f1f6f5"));
}

// A quiet atmospheric dusk wash along the western (bottom) horizon near the Isle of Glas, rendered
// via translucent glow polygons so it never competes with the eastern sunrise or obscures bathymetry.
const DUSK = [
  [300, 44, "#c9967a"],
  [210, 28, "#e6b87c"],
  [120, 16, "#f7dca0"],
];
function sunset(x = 760, y = 958) {
  const rnd = dice(8);
  const swell = (w, h, n = 13) => [
    [x - w, y + 6],
    ...times(n, (i) => {
      const t = i / (n - 1), u = 2 * t - 1;
      return [x + u * w, y - h * (1 - u * u) ** 1.4];
    }),
    [x + w, y + 6],
  ];
  const road = times(8, (i) => {
    const up = 16 + i * 8.4, w = 28 - i * 1.9 + rnd(-3, 3), m = x + 12 + rnd(-1, 1) * (10 + i * 1.4);
    return [[m - w, y - up], [m, y - up - 1.3], [m + w, y - up], [m, y - up + 1.3]];
  });
  return group(DUSK.map(([w, h, tint]) => P.glow(swell(w, h), tint)), road.map((r) => P.glow(r, "#fbe4aa")));
}
// Between the sun and the shore lies the Isle of Glas: a sculpted rocky-green islet with a soft
// rose-sand cove and pale coastal shoal, wind-swept trees, and no bright dashed oval (I ch. 31).
function glas(x, y) {
  const shoal = [[-56, 4], [-46, -6], [-24, -12], [4, -13], [30, -10], [50, -3], [58, 4], [38, 11], [6, 12], [-30, 11]].map(([a, b]) => [x + a, y + b]);
  const shore = [[-48, 3], [-38, -4], [-18, -9], [6, -10], [26, -7], [43, -2], [49, 3], [32, 7], [4, 8], [-26, 7]].map(([a, b]) => [x + a, y + b]);
  const beach = [[-40, 2], [-26, -3], [-6, -5], [14, -4], [30, -1], [20, 4], [-10, 5], [-32, 4]].map(([a, b]) => [x + a, y + b]);
  const rock = [[-34, 1], [-28, -11], [-13, -18], [8, -20], [27, -14], [38, -5], [40, 2], [18, 4], [-18, 4]].map(([a, b]) => [x + a, y + b]);
  const rockDark = [[4, -20], [27, -14], [38, -5], [40, 2], [18, 4], [9, 2], [11, -9]].map(([a, b]) => [x + a, y + b]);
  // Layered wind-swept tree canopy clusters with feathered boughs.
  const backWood = [[-32, -8], [-35, -20], [-25, -31], [-13, -29], [-4, -39], [10, -41], [22, -34], [33, -36], [38, -23], [33, -9], [8, -7], [-18, -7]].map(([a, b]) => [x + a, y + b]);
  const midWood = [[-26, -7], [-28, -18], [-18, -27], [-6, -24], [4, -34], [18, -32], [28, -22], [30, -10], [10, -8], [-14, -8]].map(([a, b]) => [x + a, y + b]);
  const litCrown = [[-28, -19], [-20, -30], [-10, -28], [-3, -37], [9, -39], [15, -30], [4, -25], [-8, -21], [-20, -17]].map(([a, b]) => [x + a, y + b]);
  return group(
    soft(shoal, "#7fa4ba"),
    soft(shore, "#b5746b"),
    soft(beach, "#cfa28c"),
    bound(rock, "#9a7464"),
    flat(rockDark, "#6f4e4c"),
    flat(backWood, "#356a56"),
    flat(midWood, "#4e8a6d"),
    flat(litCrown, "#86b893"),
  );
}

module.exports = { mix, whole, many, lighter, flat, soft, bound, between, at, SHORE, LAND, COAST, ISLE, RIVERS, tintAt, reach, land, river, sea, sunset, glas };
