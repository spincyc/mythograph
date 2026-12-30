// Archival museum-print cutaway shell for solar-whorl (standard: 3):
// engraved orbital reference spheres (Blue & Green), sculpted asteroid rock hull
// with diagonal section hatching, riveted steel pressure ring, clean vaulted interior
// cavity (adapting natively to Folio, Blueprint, and Ink), inverted Skylands vault,
// and measured Axial Long Sun structural conduit with section ticks & Rotating Shade baffle.
// Strictly reference-only: ZERO dark-ground backdrop boxes, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, place, smooth, rough, ring, arc, box, times, shade, shape, line } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained museum-print archival pigment families (all high-to-mid luma so
// Folio parchment, Blueprint navy, and monochrome Ink all stay crisp and legible!).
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

const SUN_Y = 262;

// Concave lower cylinder terrain sweeping from West Pole across Viron, Palatine,
// Blood's Villa, Lake Limna, Endroad, and rising steeply toward East Pole Mainframe.
function floorY(x) {
  if (x < 210) return 572 + ((x - 160) / 50) * 14;
  if (x <= 492) return 586 + Math.sin(((x - 210) / 282) * Math.PI * 0.5) * 12;
  if (x <= 655) {
    const t = (x - 492) / 163;
    return 598 - Math.sin(t * Math.PI * 0.5) * 76;
  }
  if (x <= 768) {
    const t = (x - 655) / 113;
    return 522 + Math.sin(t * Math.PI * 0.5) * 46;
  }
  if (x <= 882) {
    const t = (x - 768) / 114;
    return 568 - Math.sin(t * Math.PI) * 10 + t * 8;
  }
  if (x <= 1004) {
    const t = (x - 882) / 122;
    return 584 + Math.sin(t * Math.PI) * 8;
  }
  const t = Math.min(1, (x - 1004) / 292);
  return 584 - Math.pow(t, 1.32) * 182;
}

// Sculpted asteroid rock shell capsule with gently sloped polar curves
const OUTER_HULL_CTRL = [
  [58, 434],
  [76, 314],
  [140, 204],
  [252, 118],
  [410, 56],
  [580, 30],
  [740, 26],
  [920, 38],
  [1092, 82],
  [1234, 162],
  [1324, 272],
  [1350, 396],
  [1322, 514],
  [1246, 616],
  [1140, 694],
  [1032, 760],
  [920, 814],
  [778, 842],
  [614, 846],
  [456, 836],
  [324, 794],
  [214, 728],
  [126, 646],
  [82, 554],
];

const INNER_SHELL_CTRL = [
  [106, 444],
  [124, 336],
  [176, 240],
  [276, 158],
  [426, 96],
  [590, 70],
  [742, 68],
  [910, 78],
  [1066, 118],
  [1196, 192],
  [1282, 290],
  [1308, 398],
  [1282, 500],
  [1212, 586],
  [1110, 660],
  [990, 730],
  [848, 774],
  [646, 794],
  [454, 778],
  [302, 724],
  [192, 644],
  [128, 550],
];

function innerVaultY(x) {
  const u = (x - 716) / 560;
  const c = Math.min(1, Math.abs(u));
  return 72 + Math.pow(c, 2.15) * 166;
}

// Finely engraved exterior rock crater contour (adapts cleanly to Folio, Blueprint, and Ink)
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

// Engraved notched museum title plaque (8 chamfered corners so it never triggers slab rules
// and matches Folio, Blueprint, and Ink natively via cutaway fill + style-native pen borders).
function drawTitlePlaque() {
  const x = 532, y = 856, w = 336, h = 84, c = 8;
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

// Layer 1: Clean engraved orbital reference indicators for sister worlds Blue & Green
// (NO full-bleed dark space box — lets the shared Folio/Blueprint/Ink sheet shine!).
function drawOuterSpaceAndPlanets() {
  const parts = [];

  // Engraved orbital reference globe: BLUE (x=104, y=854, r=46)
  const bx = 104, by = 854, br = 46;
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

  // Engraved sister globe: GREEN (x=218, y=896, r=23)
  const gx = 218, gy = 896, gr = 23;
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

  // Dashed architectural orbital transfer guides from Lander Bays & West Pole toward Blue orbit
  parts.push(
    line(smooth([[476, 846], [372, 848], [268, 826], [176, 804]], 20), 0.85, "guide"),
    line(smooth([[96, 616], [94, 692], [126, 758], [176, 804]], 18), 0.85, "guide"),
    drawTitlePlaque(),
  );

  return group(parts);
}

// Layer 2: Sculpted asteroid rock cross-section, riveted steel pressure hull,
// clean style-native cutaway interior cavity, and structural ring-frame ribs.
function drawCylinderHullAndAtmosphere() {
  const parts = [];

  const outerShell = rough(smooth(OUTER_HULL_CTRL, 28, true), { amp: 3.6, seed: 17, levels: 1, closed: true });
  const midRock = smooth(
    OUTER_HULL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.966,
      460 + (py - 460) * 0.954,
    ]),
    18,
    true,
  );
  const innerMetal = smooth(INNER_SHELL_CTRL, 24, true);

  // Outer asteroid rock hull with diagonal geological section hatching + crisp outer pen contour
  parts.push(
    shape(outerShell, "foundation", null, "diagonal"),
    shape(midRock, "foundation", PAL.rockOuter, "cross"),
    pen([...outerShell, outerShell[0]], 1.45, { press: [1, 1], curved: false }),
  );

  // Finely engraved exterior asteroid craters along top & bottom hull rim
  const craters = [
    [168, 190, 15, 6, -42], [292, 102, 19, 6.5, -24], [488, 44, 21, 5.5, -8],
    [716, 33, 24, 6, 0], [946, 46, 20, 5.5, 9], [1124, 96, 17, 6.5, 26],
    [1248, 174, 15, 6.5, 42], [174, 688, 16, 6, 38], [286, 772, 19, 6.5, 24],
    [406, 822, 18, 6, 13], [684, 838, 21, 6, -3], [840, 822, 19, 6, -13],
    [972, 780, 17, 6, -26], [1088, 718, 16, 6, -35], [1198, 644, 15, 6, -42],
  ];
  craters.forEach(([cx, cy, rx, ry, rot], idx) => parts.push(rockCrater(cx, cy, rx, ry, rot, idx + 3)));

  // Inner riveted pressure-hull steel ring framing the hollow rotating cylinder
  parts.push(
    shape(innerMetal, "metal", null, "cross"),
    pen([...innerMetal, innerMetal[0]], 1.25, { press: [1, 1], curved: false }),
  );

  // Clean architectural cutaway interior cavity (adapts natively: cream in Folio, navy in Blueprint, pure white in Ink!)
  const atmoBase = smooth(
    INNER_SHELL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.978,
      460 + (py - 460) * 0.974,
    ]),
    26,
    true,
  );
  parts.push(shape(atmoBase, "cutaway", null, null));

  // Structural hull ring-frame bulkhead ribs sandwiched strictly inside the upper rock shell
  const ribs = [368, 478, 594, 716, 838, 954, 1064].map((rx) => [
    [rx, Math.max(32, innerVaultY(rx) - 34)],
    [rx, innerVaultY(rx) - 6],
  ]);
  for (const seg of ribs) {
    parts.push(line(seg, 0.95, "wall"));
  }

  return group(parts);
}

// Layer 3: Sculpted Inverted Overhead Skylands Vault & drafted Fabled City of the Fliers.
function drawInvertedSkylandsVault() {
  const parts = [];

  const skyArchTop = times(28, (i) => {
    const x = 228 + (i / 27) * (1188 - 228);
    return [x, innerVaultY(x) + 3];
  });
  const skyCrustBot = smooth(
    [
      [228, innerVaultY(228) + 8], [296, 168], [404, 138], [540, 120], [716, 114],
      [894, 120], [1036, 140], [1138, 174], [1188, innerVaultY(1188) + 8],
    ],
    22,
  );
  parts.push(shape([...skyArchTop, ...skyCrustBot.slice().reverse()], "foundation", null, "horizontal"));

  const farInvRidge = smooth(
    [
      [246, innerVaultY(246) + 12], [296, 174], [352, 166], [420, 148], [488, 152], [562, 136],
      [646, 134], [724, 128], [806, 136], [886, 138], [964, 150], [1044, 162],
      [1118, 180], [1174, innerVaultY(1174) + 12],
    ],
    18,
  );
  const midInvRidge = smooth(
    [
      [268, 182], [316, 164], [372, 178], [434, 154], [496, 168], [568, 146],
      [636, 160], [708, 140], [786, 154], [858, 144], [932, 164], [1006, 158],
      [1078, 180], [1142, 194],
    ],
    16,
  );
  const nearInvPeaks = smooth(
    [
      [294, 168], [336, 184], [384, 162], [444, 178], [498, 154], [556, 166],
      [614, 144], [668, 158], [724, 140], [794, 158], [860, 146], [924, 168],
      [990, 156], [1052, 176], [1106, 186],
    ],
    14,
  );

  parts.push(
    facet([...skyArchTop.slice(1, -1), ...farInvRidge.slice().reverse()], PAL.leafMd, false),
    facet([...skyCrustBot.slice(1, -1), ...midInvRidge.slice().reverse()], PAL.leafLt, false),
    shape([...farInvRidge.slice(2, -2), ...nearInvPeaks.slice().reverse()], "masonry", PAL.stoneMid, "diagonal"),
    pen(nearInvPeaks, 0.85, { press: [0.8, 0.8] }),
    // Inverted mirror lakes clinging overhead (wave-hatched native water)
    shape(smooth([[472, 134], [508, 128], [552, 130], [564, 138], [522, 142], [482, 140]], 10, true), "water", null, "wave"),
    shape(smooth([[876, 138], [912, 133], [948, 138], [936, 146], [892, 145]], 10, true), "water", null, "wave"),
  );

  // Drafted inverted FABLED CITY OF THE FLIERS — hanging tapered spires, central dome & sky-bridges
  const fx = 748, fy = 124;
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

  // Fine architectural marker dots for distant unseen Skyland towns
  const townDots = [[454, 146], [468, 144], [592, 134], [612, 138], [682, 132], [826, 138], [848, 142], [976, 148], [1044, 162]]
    .map(([x, y]) => diamond(x, y, 2.0, 2.0));
  parts.push(facet(joined(townDots), PAL.tileRoof, false));

  return group(parts);
}

// Layer 4: Measured Axial Long Sun Structural Conduit, Engineering Station Ticks
// & Drafted Rotating Shade Baffle (pure architectural reference — NO dark wedge, NO K.belongs!).
function drawAxialLongSunAndShade() {
  const parts = [];
  const SY = SUN_Y;

  // Longitudinal rotation-axis centerline datum extending cleanly across the cylinder
  parts.push(line([[190, SY], [1250, SY]], 0.75, "guide"));

  // Measured Axial Long Sun containment tube spanning West Pole collar (x=192) to East Pole Pylon (x=1248)
  const outerTube = [
    [192, SY - 7.5], [460, SY - 11.5], [760, SY - 12.5], [1060, SY - 11.5], [1248, SY - 7.5],
    [1248, SY + 7.5], [1060, SY + 11.5], [760, SY + 12.5], [460, SY + 11.5], [192, SY + 7.5],
  ];
  const innerCore = [
    [194, SY - 3.5], [480, SY - 5.5], [760, SY - 6.0], [1040, SY - 5.5], [1246, SY - 3.5],
    [1246, SY + 3.5], [1040, SY + 5.5], [760, SY + 6.0], [480, SY + 5.5], [194, SY + 3.5],
  ];
  parts.push(
    shape(smooth(outerTube, 22, true), "glass", PAL.sunCore, null),
    facet(smooth(innerCore, 22, true), PAL.sunWhite, false),
    pen(smooth([[192, SY - 7.5], [460, SY - 11.5], [760, SY - 12.5], [1060, SY - 11.5], [1248, SY - 7.5]], 22), 0.95, { press: [0.9, 0.9] }),
    pen(smooth([[192, SY + 7.5], [460, SY + 11.5], [760, SY + 12.5], [1060, SY + 11.5], [1248, SY + 7.5]], 22), 0.95, { press: [0.9, 0.9] }),
  );

  // Architectural longitudinal station/section ticks along the Axial Long Sun conduit
  const stationXs = [290, 385, 480, 575, 670, 765, 860, 955, 1050, 1145];
  const tickSegs = [];
  for (const sx of stationXs) {
    tickSegs.push([[sx, SY - 15], [sx, SY - 10.5]]);
    tickSegs.push([[sx, SY + 10.5], [sx, SY + 15]]);
  }
  parts.push(strokes(tickSegs, 0.75, PAL.shadeEdge));

  // Drafted mechanical ROTATING SHADE shutter sleeve along the western span (x=190..502)
  const shadeSleeve = smooth(
    [
      [190, SY - 12.5], [220, SY - 14.5], [310, SY - 16.0], [412, SY - 14.0], [486, SY - 7.0],
      [512, SY], [486, SY + 9.5], [404, SY + 15.0], [306, SY + 15.5], [220, SY + 14.0], [190, SY + 12.0],
    ],
    14,
    true,
  );
  parts.push(
    shape(shadeSleeve, "metal", PAL.shadeSlate, "diagonal"),
    pen(smooth([[486, SY - 7.0], [512, SY], [486, SY + 9.5]], 10), 1.35, { press: [0.8, 0.8] }),
  );

  return group(parts);
}

module.exports = {
  PAL,
  SUN_Y,
  OUTER_HULL_CTRL,
  INNER_SHELL_CTRL,
  floorY,
  innerVaultY,
  drawOuterSpaceAndPlanets,
  drawCylinderHullAndAtmosphere,
  drawInvertedSkylandsVault,
  drawAxialLongSunAndShade,
};
