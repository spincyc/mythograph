// Axial section of the hull, with the exterior worlds in a separate frame.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, place, smooth, rough, ring, arc, box, times, shape, line } = K;
const { facet, pen, joined, diamond } = P;

const PAL = {
  // 1. Asteroid Shiprock & Cutaway Masonry (warm archival buff & umber-stone)
  rockOuter: "#cfc0a4",
  rockCrust: "#d8cbb2",
  rockDeep: "#c6b596",
  stoneLit: "#f0e4ca",
  stoneMid: "#dfd0b0",
  stoneShd: "#c4b08c",
  stoneDk: "#a28d6b",

  // 2. Architectural Roofs, Terracotta & Warm Accents
  tileRoof: "#bf6f4e",
  tileDk: "#9c563a",
  ochreWarm: "#e6c47a",
  hallLit: "#f8f0dc",
  crimson: "#b44a3c",
  crimsonDk: "#8f372c",

  // 3. Axial Long Sun Conduit & Rotating Shade Baffle
  sunWhite: "#fffdf0",
  sunCore: "#f8e296",
  sunGold: "#e2b24e",
  shadeSlate: "#9aa6b2",
  shadeEdge: "#6e7d8c",

  // 4. Skylands Foliage, Meadow Turf & Colony Worlds Blue/Green
  leafDk: "#8da682",
  leafMd: "#a6bd96",
  leafLt: "#c2d2ad",
  barkDk: "#7a634c",
  barkMd: "#9a7f62",
  oceanLit: "#9ec4cc",
  oceanMid: "#7ba7b4",

  // 5. Subterranean Tunnels, Pressure Hull Iron & Glass
  tunnelWall: "#d4e2d6",
  tunnelHall: "#edf4ec",
  tunnelAccent: "#76a888",
  ironLit: "#c4ced6",
  ironMid: "#9eacb8",
  ironDk: "#7e8e9c",
  glassTint: "#d6eaee",
};

function rockCrater(x, y, rx, ry, rot = 0, seed = 1) {
  const n = 10 + (seed % 3);
  const rim = rough(ring(0, 0, rx, ry, n), { amp: 0.75, seed, levels: 1 });
  return group(
    place(facet(rim, PAL.stoneShd, false), x, y, { turn: rot }),
    place(pen([...rim, rim[0]], 0.7, { press: [0.8, 0.8], curved: false }), x, y, { turn: rot }),
    place(
      pen(arc(0, ry * 0.12, rx * 0.65, ry * 0.48, 200, 340, 6), 0.55, { press: [0.6, 0.6] }),
      x,
      y,
      { turn: rot },
    ),
  );
}

function frame(x, y, w, h, c = 8) {
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.5;
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.4, 2.4));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.sunGold, false),
    pen([[x + 42, y + 40], [x + w - 42, y + 40]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

function outside(at) {
  const parts = [frame(34, 752, 248, 182), frame(980, 793, 380, 135)];
  const [bx, by] = at.blue, br = 46;
  const blueRim = ring(bx, by, br, br, 24);
  parts.push(
    shape(blueRim, "water", PAL.oceanLit, "wave"),
    // Subtle shaded western terminator crescent
    facet(
      [
        ...arc(bx, by, br, br, 92, 268, 14),
        ...arc(bx + 12, by, br * 0.84, br * 0.96, 262, 98, 12),
      ],
      PAL.oceanMid,
      false,
    ),
    // Engraved sunlit archipelagos on Blue's eastern ocean limb
    facet(
      rough(
        smooth([[bx + 14, by - 22], [bx + 26, by - 18], [bx + 34, by - 9], [bx + 26, by - 3], [bx + 16, by - 10]], 5, true),
        { amp: 1.2, seed: 31, levels: 1, closed: true },
      ),
      PAL.leafLt,
      false,
    ),
    facet(
      rough(
        smooth([[bx + 16, by + 8], [bx + 31, by + 6], [bx + 35, by + 15], [bx + 24, by + 23], [bx + 14, by + 17]], 5, true),
        { amp: 1.1, seed: 32, levels: 1, closed: true },
      ),
      PAL.leafMd,
      false,
    ),
    // Fine engraved celestial meridian & equator reference arcs + crisp outer rim
    pen(arc(bx, by, br * 0.98, br * 0.42, -16, 196, 12), 0.55, { press: [0.8, 0.8] }),
    pen(arc(bx, by, br * 0.42, br * 0.98, -82, 82, 12), 0.55, { press: [0.8, 0.8] }),
    pen([...blueRim, blueRim[0]], 1.25, { press: [1, 1], curved: false }),
    // Outer orbital ring hairline framing Blue
    line(arc(bx, by, br + 8, br + 8, -75, 250, 24), 0.75, "guide"),
  );

  const [gx, gy] = at.green, gr = 23;
  const greenRim = ring(gx, gy, gr, gr, 18);
  parts.push(
    facet(greenRim, PAL.leafMd, false),
    facet(
      [
        ...arc(gx, gy, gr, gr, 92, 268, 10),
        ...arc(gx + 6, gy, gr * 0.84, gr * 0.96, 262, 98, 9),
      ],
      PAL.leafDk,
      false,
    ),
    facet(
      rough(smooth([[gx + 1, gy - 12], [gx + 11, gy - 9], [gx + 16, gy - 1], [gx + 8, gy + 4], [gx - 1, gy - 3]], 5, true), { amp: 1.1, seed: 33, levels: 1, closed: true }),
      PAL.leafLt,
      false,
    ),
    pen([...greenRim, greenRim[0]], 1.15, { press: [1, 1], curved: false }),
  );

  const [x, y] = at["outer-space-blue-orbit"];
  parts.push(shape(ring(x, y, 3, 3, 8), "metal", PAL.sunGold),
    line([[x, y], [bx + 40, by - 35]], 0.85, "guide"));
  return group(parts);
}

function fliersCity(at) {
  const fx = 0, fy = 0;
  const parts = [];
  parts.push(
    shape(smooth([[fx - 44, fy + 2], [fx - 20, fy + 10], [fx + 18, fy + 10], [fx + 44, fy + 2], [fx + 36, fy - 2], [fx - 36, fy - 2]], 10, true), "masonry", PAL.stoneMid, null),
    shape([[fx - 34, fy + 6], [fx - 31, fy + 22], [fx - 28, fy + 6]], "masonry", PAL.stoneShd, null),
    shape([[fx - 23, fy + 7], [fx - 22, fy + 25], [fx - 18, fy + 33], [fx - 14, fy + 24], [fx - 13, fy + 7]], "masonry", PAL.stoneMid, null),
    shape([[fx - 10, fy + 8], [fx - 8, fy + 30], [fx - 5, fy + 40], [fx - 2, fy + 30], [fx, fy + 8]], "masonry", PAL.stoneLit, null),
    shape([[fx + 2, fy + 8], [fx + 3, fy + 26], [fx + 8, fy + 44], [fx + 13, fy + 26], [fx + 14, fy + 8]], "masonry", PAL.ochreWarm, null),
    shape([[fx + 17, fy + 7], [fx + 19, fy + 26], [fx + 22, fy + 34], [fx + 25, fy + 25], [fx + 27, fy + 7]], "masonry", PAL.stoneLit, null),
    shape([[fx + 31, fy + 6], [fx + 34, fy + 20], [fx + 37, fy + 6]], "masonry", PAL.stoneMid, null),
    shape(arc(fx + 8, fy + 12, 9, 10, 0, 180, 9), "roof", PAL.tileRoof, null),
    pen(smooth([[fx - 18, fy + 22], [fx - 4, fy + 26], [fx + 22, fy + 22]], 8), 0.9, { press: [0.8, 0.8] }),
  );

  return place(group(parts), ...at["fabled-city-of-the-fliers"], { scale: 0.74 });
}

function axialHull(at) {
  const [west] = at["west-pole"], [east] = at["mainframe-pylon"];
  const [, y] = at["aureate-path"];
  const capsule = (inset) => smooth([
    [west - 88 + inset, y], [west - 58 + inset, y - 78 + inset / 2],
    [west + 54, y - 121 + inset], [425, y - 134 + inset], [926, y - 134 + inset],
    [east - 67, y - 119 + inset], [east + 43 - inset, y - 74 + inset / 2],
    [east + 69 - inset, y], [east + 47 - inset, y + 77 - inset / 2],
    [east - 66, y + 120 - inset], [924, y + 135 - inset], [430, y + 135 - inset],
    [west + 55, y + 122 - inset], [west - 57 + inset, y + 78 - inset / 2],
  ], 22, true);
  const outer = rough(capsule(0), { amp: 2.5, seed: 17, levels: 1, closed: true });
  const pressure = capsule(15);
  const cavity = capsule(27);
  const [sx, sy] = at.skylands;
  const ledge = smooth([
    [west + 45, sy + 15], [west + 106, sy - 1], [380, sy - 13],
    [sx, sy - 27], [984, sy - 14], [1104, sy - 6], [east - 83, sy + 12],
    [1134, sy + 14], [1015, sy + 19], [966, sy + 6], [912, sy + 21],
    [807, sy + 8], [716, sy + 16], [592, sy + 9], [534, sy + 22],
    [429, sy + 7], [361, sy + 16], [252, sy + 9],
  ], 16, true);
  const [dx, dy] = at["eastern-rocky-desert"];
  const floor = smooth([
    [west + 32, y + 69], [272, y + 75], [327, y + 64], [412, y + 80], [542, y + 92], [725, y + 97],
    [859, y + 86], [dx, dy], [1109, dy - 6], [east - 21, y + 56],
    [1122, y + 105], [723, y + 111], [350, y + 109],
  ], 23, true);
  const mid = (east + west) / 2;
  const core = (r) => [[west, y - r / 2], [mid - 244, y - r], [mid + 244, y - r],
    [east, y - r / 2], [east, y + r / 2], [mid + 244, y + r], [mid - 244, y + r], [west, y + r / 2]];
  return group(
    shape(outer, "foundation", PAL.rockOuter, "diagonal"),
    ...[[266, 74, -4], [481, 66, -1], [932, 68, 3], [1162, 77, 6],
      [1184, 313, -8], [294, 319, 5], [638, 331, -2], [831, 328, 1]]
      .map(([x, cy, rot], i) => rockCrater(x, cy, 11 + i % 4, 3, rot, 55 + i)),
    shape(pressure, "metal", PAL.stoneMid, "cross"),
    shape(cavity, "cutaway"),
    shape(ledge, "masonry", PAL.leafLt),
    ...[[290, 112, 29], [480, 109, 39], [909, 117, 26], [1084, 113, 27]]
      .map(([x, cy, r]) => shape(ring(x, cy, r, 4, 12), "water", null, "wave")),
    shape(smooth([[321, 119], [353, 126], [379, 117], [401, 122],
      [437, 130], [474, 118], [504, 135], [539, 127], [567, 140],
      [603, 121], [644, 125], [685, 117], [635, 120], [542, 115],
      [502, 118], [419, 110], [359, 114]], 16, true), "masonry", PAL.stoneMid, "diagonal"),
    ...times(7, i => {
      const x = 360 + i * 108;
      return group(line([[x, 69], [x, 84]], 0.8, "wall"),
        line([[x, 304], [x, 323]], 0.8, "wall"));
    }),
    fliersCity(at),
    shape(floor, "foundation", PAL.stoneShd, "diagonal"),
    shape(smooth([[229, 272], [331, 252], [401, 262], [498, 287], [556, 292],
      [491, 293], [326, 282]], 19, true), "masonry", PAL.leafLt, "horizontal"),
    ...[[310, 258, 29], [445, 280, 18]].map(([x, y, w]) =>
      shape(ring(x, y, w, 3, 12), "water", null, "wave")),
    shape(core(9), "glass", PAL.sunCore),
    facet(core(4), PAL.sunWhite, false),
    line([[west, y], [east, y]], 0.65, "guide"),
    ...times(11, i => {
      const x = west + (east - west) * (i + 1) / 12;
      return group(...[-1, 1].map(s => pen([[x, y + s * 9], [x, y + s * 14]], 0.65)));
    }),
  );
}

// The moving shadow belongs solely to the switchable layer.
function sunlight(at) {
  const [w] = at["west-pole"], [e] = at["mainframe-pylon"];
  const [, y] = at["aureate-path"];
  const edge = [[448, y - 82], [485, y], [406, y + 98]];
  return {
    polygons: [
      { points: [...edge, [w + 54, y + 74], [w + 36, y], [w + 74, y - 76]], fill: PAL.shadeEdge, opacity: 0.42, hatch: "diag" },
      { points: [...edge, [e - 172, y + 81], [e - 32, y], [e - 105, y - 76]], opacity: 0.12 },
    ],
    lines: [
      { points: [[485, y], [e - 28, y]], width: 2.8 },
      { points: edge, width: 1.9, dash: [6, 3] },
    ],
  };
}

module.exports = { PAL, axialHull, sunlight, outside, rockCrater };
