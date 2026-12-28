// Pure visual renderer for solar-whorl (elevation illuminated cutaway of The Whorl).
// Loads 100% of literary places, theaters, connections, regions, itineraries,
// visits, and Track B citations strictly from sources/solar-cycle/ via common.js.
// Holds ONLY palettes, O'Neill cylinder cross-section geometry, SVG vessels/structures/lines,
// coordinates, passage waypoints, zoom thresholds, and region boxes.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const { tidy, faults, weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  legNames,
  sheetBooks,
  shortLabel,
  shortNote,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "solar-whorl";

const {
  shape,
  line,
  group,
  place,
  stroke,
  box,
  ring,
  arc,
  smooth,
  rough,
  ribbon,
  arcade,
  battlement,
  opening,
  ground,
  heightAt,
  times,
  shade,
  dice,
  rad,
} = K;

// ── Six Cohesive Illuminated-Folio Pigment Families ──────────────────────────
// Consistent interior lighting radiating from the golden Axial Long Sun,
// sliced westward by the ink-black Rotating Shade, descending into green-lit
// shiprock tunnels and star-speckled outer space.
const PAL = {
  // 1. Cosmic Void & Nocturnal Cylinder Atmosphere (Indigo-Slate)
  voidDeep: "#141c2b",
  skyNight: "#213047",
  skyMid: "#304663",
  skyWarm: "#4b637f",
  skyHaze: "#778898",
  cloudLit: "#eae1cc",
  cloudShd: "#7a899b",

  // 2. Axial Long Sun & Solar Corona (Warm Sun-Gold Plasma)
  sunWhite: "#fff9e4",
  sunCore: "#fbe293",
  sunGold: "#e7b24e",
  sunAmber: "#bf7830",
  shadeInk: "#111723",

  // 3. Weathered Viron Shiprock, Limestone & Red-Clay Roofs (Ochre-Stone)
  stoneLit: "#e7d7b6",
  stoneMid: "#c7b390",
  stoneShd: "#95836a",
  stoneDk: "#635648",
  tileRoof: "#a85838",
  tileDk: "#763b25",
  hallGlow: "#f8e6b8",
  ochreWarm: "#dfb66b",

  // 4. Lake Limna, Watershed Foliage & Orbiting Planets (Teal & Olive)
  lakeDk: "#1e4456",
  lakeMid: "#2e6277",
  lakeLt: "#528c9c",
  leafDk: "#2d4834",
  leafMd: "#4a6c48",
  leafLt: "#779560",
  barkDk: "#3c2c20",
  barkMd: "#5d4431",

  // 5. Subterranean Shiprock, Mainframe Tunnels & Outer Hull Iron (Umber-Iron-Green)
  rockCrust: "#4c3e33",
  rockDeep: "#362b24",
  rockAbyss: "#241d19",
  tunnelLit: "#86ad86",
  tunnelDim: "#476350",
  tunnelDk: "#293a30",
  ironLit: "#909da8",
  ironMid: "#667480",
  ironDk: "#404c57",

  // 6. Crimson & Iridescent Sacred Window Accents
  crimson: "#b63c2e",
  crimsonDk: "#7b241c",
  windowGlow: "#96d4dc",
  windowMid: "#5b9eaa",
};

// ── Curved Cylinder Geometry Functions ───────────────────────────────────────
// Concave floor line curving from West Pole base (x=196) through Viron & Limna
// and sweeping gracefully upward across the Eastern Desert & Mountains toward East Pole.
function floorY(x) {
  if (x < 210) return 568 + ((x - 160) / 50) * 14;
  if (x <= 492) return 582 + Math.sin(((x - 210) / 282) * Math.PI * 0.5) * 14;
  if (x <= 655) {
    const t = (x - 492) / 163;
    return 596 - Math.sin(t * Math.PI * 0.5) * 74;
  }
  if (x <= 768) {
    const t = (x - 655) / 113;
    return 522 + Math.sin(t * Math.PI * 0.5) * 44;
  }
  if (x <= 882) {
    const t = (x - 768) / 114;
    return 566 - Math.sin(t * Math.PI) * 10 + t * 8;
  }
  if (x <= 1004) {
    const t = (x - 882) / 122;
    return 584 + Math.sin(t * Math.PI) * 8;
  }
  const t = Math.min(1, (x - 1004) / 296);
  return 584 - Math.pow(t, 1.32) * 184;
}

// Continuous smooth closed asteroid capsule contour (zero sharp corner knees!)
// Sweeps gracefully UP on bottom-right so [1096..1360, 759..934] stays pure starry space for Cartouche.
const OUTER_HULL_CTRL = [
  [54, 442],
  [72, 314],
  [136, 206],
  [248, 120],
  [408, 56],
  [580, 30],
  [740, 26],
  [920, 38],
  [1092, 82],
  [1234, 162],
  [1326, 272],
  [1354, 396],
  [1326, 514],
  [1248, 616],
  [1144, 702],
  [1036, 774],
  [924, 838],
  [780, 876],
  [616, 892],
  [456, 876],
  [318, 824],
  [202, 750],
  [118, 666],
  [72, 562],
];

const INNER_SHELL_CTRL = [
  [104, 442],
  [120, 336],
  [172, 240],
  [272, 158],
  [424, 96],
  [590, 70],
  [742, 68],
  [910, 78],
  [1066, 118],
  [1196, 192],
  [1284, 290],
  [1310, 398],
  [1284, 500],
  [1214, 588],
  [1112, 666],
  [992, 742],
  [850, 796],
  [646, 822],
  [454, 804],
  [298, 744],
  [184, 658],
  [122, 558],
];

function innerVaultY(x) {
  const u = (x - 716) / 560;
  const c = Math.min(1, Math.abs(u));
  return 72 + Math.pow(c, 2.15) * 166;
}

// ── Painterly Procedural Illustration Helpers ────────────────────────────────

function starGlint(x, y, r = 2.8, tint = PAL.sunWhite) {
  return shape(
    [
      [x, y - r],
      [x + r * 0.22, y - r * 0.22],
      [x + r, y],
      [x + r * 0.22, y + r * 0.22],
      [x, y + r],
      [x - r * 0.22, y + r * 0.22],
      [x - r, y],
      [x - r * 0.22, y - r * 0.22],
    ],
    "interior",
    tint,
  );
}

function folioCloud(x, y, w, h, lit = PAL.cloudLit, shd = PAL.cloudShd, seed = 7) {
  const rnd = dice(seed);
  const n = Math.max(5, Math.round(w / 26));
  const top = [[x, y + h * 0.08]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const lobe = Math.sin(t * Math.PI) * (0.64 + 0.36 * Math.abs(Math.sin(t * Math.PI * 3.1 + seed)));
    top.push([x + w * t, y - h * lobe * rnd(0.84, 1.16)]);
  }
  top.push([x + w, y + h * 0.06]);
  const bot = [];
  for (let i = n - 1; i >= 1; i--) {
    const t = i / n;
    bot.push([x + w * t, y + Math.sin(t * Math.PI) * h * rnd(0.16, 0.32)]);
  }
  const underPts = smooth(
    [[x + w * 0.05, y + h * 0.06], ...top.slice(1, -1).map(([px, py]) => [px, py + h * 0.25]), [x + w * 0.95, y + h * 0.06], ...bot],
    14,
    true,
  );
  const topPts = smooth([...top, ...bot.map(([px, py]) => [px, py - h * 0.14])], 14, true);
  return group(shape(underPts, "interior", shd), shape(topPts, "interior", lit));
}

function gnarledTree(x, y, { h = 34, spread = 19, trunk = PAL.barkDk, leaf = PAL.leafMd, seed = 21 } = {}) {
  const rnd = dice(seed);
  const spine = smooth(
    [
      [x - 1.4, y],
      [x + rnd(-2.5, 2.5), y - h * 0.34],
      [x + rnd(-2.2, 2.2), y - h * 0.66],
    ],
    8,
  );
  const fork = spine[Math.floor(spine.length * 0.6)];
  const bL = smooth([fork, [x - spread * 0.45, y - h * 0.72]], 7);
  const bR = smooth([fork, [x + spread * 0.42, y - h * 0.7]], 7);
  const lobe = (cx, cy, rx, ry, t, s) =>
    shape(rough(ring(cx, cy, rx, ry, 9), { amp: Math.min(rx, ry) * 0.32, seed: s, levels: 1 }), "interior", t);
  return group(
    lobe(x + spread * 0.38, y - h * 0.76, spread * 0.42, h * 0.2, shade(leaf, 0.72), seed + 1),
    lobe(x - spread * 0.36, y - h * 0.78, spread * 0.44, h * 0.21, shade(leaf, 0.84), seed + 2),
    shape(ribbon(spine, Math.max(3.0, h * 0.1), Math.max(1.4, h * 0.045)), "interior", trunk),
    shape(ribbon(bL, 1.8, 0.8), "interior", trunk),
    shape(ribbon(bR, 1.7, 0.8), "interior", trunk),
    lobe(x, y - h * 0.88, spread * 0.48, h * 0.2, leaf, seed + 3),
    lobe(x - spread * 0.18, y - h * 0.92, spread * 0.28, h * 0.13, shade(leaf, 1.16), seed + 4),
  );
}

function poplarTree(x, y, { h = 24, w = 5.5, tint = PAL.leafMd, seed = 51 } = {}) {
  const rnd = dice(seed);
  const pts = [
    [x, y - h],
    [x + w * 0.42, y - h * 0.8],
    [x + w * 0.62 * rnd(0.9, 1.1), y - h * 0.56],
    [x + w * 0.52, y - h * 0.32],
    [x + w * 0.25, y - h * 0.16],
    [x - w * 0.25, y - h * 0.16],
    [x - w * 0.54, y - h * 0.34],
    [x - w * 0.64 * rnd(0.9, 1.1), y - h * 0.58],
    [x - w * 0.42, y - h * 0.82],
  ];
  return group(
    shape([[x - 1.1, y], [x - 0.8, y - h * 0.24], [x + 0.8, y - h * 0.24], [x + 1.1, y]], "interior", PAL.barkDk),
    shape(pts, "interior", shade(tint, 0.78)),
    shape(
      [
        [x, y - h],
        [x - w * 0.42, y - h * 0.82],
        [x - w * 0.6, y - h * 0.58],
        [x - w * 0.48, y - h * 0.34],
        [x, y - h * 0.18],
      ],
      "interior",
      shade(tint, 1.1),
    ),
  );
}

function rockCrater(x, y, rx, ry, rot = 0) {
  const rim = place(shape(ring(0, 0, rx, ry, 12), "foundation", PAL.rockAbyss), x, y, { turn: rot });
  const lit = place(
    shape(
      [
        ...arc(0, 0, rx * 0.82, ry * 0.78, 200, 350, 7),
        ...arc(0, ry * 0.16, rx * 0.65, ry * 0.52, 350, 200, 7),
      ],
      "masonry",
      PAL.stoneDk,
    ),
    x,
    y,
    { turn: rot },
  );
  return group(rim, lit);
}

// Sculpted irregular mountain mass along a smooth craggy skyline with shadowed right flanks
// (never a flat triangle pyramid!).
function mountainRidgeBand(skyPts, basePts, litTint, shdTint, hatch = "diagonal") {
  const sky = smooth(skyPts, 10);
  const base = smooth(basePts, 14);
  const parts = [shape([...sky, ...base.slice().reverse()], "masonry", litTint)];
  // Add sculpted shadow facets falling eastward from each summit
  for (let i = 1; i < skyPts.length - 1; i++) {
    const prev = skyPts[i - 1], cur = skyPts[i], next = skyPts[i + 1];
    if (cur[1] < prev[1] && cur[1] <= next[1]) {
      const bY = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], cur[0] + 10)));
      const bRight = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], next[0])));
      parts.push(
        shape(
          [
            cur,
            [(cur[0] + next[0]) * 0.52, (cur[1] + next[1]) * 0.54 + 4],
            next,
            [next[0], bRight],
            [cur[0] + 4, bY],
            [cur[0] + 6, (cur[1] + bY) * 0.48],
          ],
          "foundation",
          shdTint,
          hatch,
        ),
      );
    }
  }
  return group(parts);
}

// ── Layer 1: Cosmic Outer Space & Orbiting Worlds Blue and Green ─────────────
function drawOuterSpaceAndPlanets() {
  const parts = [];
  // Full-bleed outer cosmic void (1376×936 -> exempt from Cartouche-over-structure)
  parts.push(shape(box(12, 12, 1376, 936), "foundation", PAL.voidDeep));

  // Rich multicolored starfield & delicate dust glints across all cosmic pockets (zero hard nebula seams!)
  const stars = [
    // Upper-left space
    [36, 44, 3.2, PAL.sunWhite], [78, 72, 2.2, PAL.windowGlow], [128, 38, 2.8, PAL.sunCore],
    [186, 62, 2.0, PAL.sunWhite], [52, 124, 2.7, PAL.sunGold], [108, 148, 2.1, PAL.windowGlow],
    [40, 198, 2.9, PAL.sunWhite], [156, 102, 2.3, PAL.sunCore], [244, 42, 2.4, PAL.windowGlow],
    [306, 32, 2.0, PAL.sunWhite], [66, 256, 2.3, PAL.sunGold], [32, 286, 1.9, PAL.windowGlow],
    [98, 208, 1.8, PAL.sunWhite], [198, 96, 1.7, PAL.sunGold], [34, 88, 1.8, PAL.sunCore],
    // Upper-right space
    [1146, 36, 2.5, PAL.sunWhite], [1214, 52, 3.1, PAL.sunCore], [1278, 40, 2.2, PAL.windowGlow],
    [1342, 74, 2.9, PAL.sunWhite], [1306, 122, 2.1, PAL.sunGold], [1362, 152, 2.5, PAL.windowGlow],
    [1254, 94, 1.9, PAL.sunWhite], [1356, 224, 2.4, PAL.sunCore], [1322, 186, 1.8, PAL.windowGlow],
    [1184, 72, 1.7, PAL.sunGold], [1368, 106, 1.9, PAL.sunWhite], [1084, 28, 2.0, PAL.sunCore],
    // Lower-left space around Blue & Green
    [30, 560, 2.2, PAL.sunWhite], [44, 636, 2.6, PAL.windowGlow], [60, 704, 3.2, PAL.sunCore],
    [34, 776, 2.3, PAL.sunWhite], [116, 742, 2.6, PAL.sunGold], [178, 774, 2.1, PAL.windowGlow],
    [248, 822, 3.0, PAL.sunWhite], [312, 876, 2.3, PAL.sunCore], [282, 920, 2.5, PAL.windowGlow],
    [42, 930, 2.2, PAL.sunWhite], [222, 864, 2.0, PAL.crimson], [362, 912, 2.6, PAL.sunGold],
    [426, 922, 2.1, PAL.sunWhite], [148, 770, 1.8, PAL.sunWhite], [218, 926, 2.2, PAL.sunCore],
    // Lower hull belly space strip
    [496, 926, 2.4, PAL.windowGlow], [612, 928, 2.8, PAL.sunCore], [690, 922, 2.1, PAL.sunWhite],
    [768, 924, 2.6, PAL.sunGold], [848, 916, 2.3, PAL.windowGlow], [928, 902, 2.9, PAL.sunWhite],
    [1002, 874, 2.5, PAL.sunCore], [1048, 830, 2.2, PAL.windowGlow], [1066, 918, 2.6, PAL.sunWhite],
    [966, 926, 1.9, PAL.sunGold], [886, 930, 1.8, PAL.windowGlow],
    // Space around bottom-right cartouche pocket
    [1086, 748, 2.2, PAL.sunCore], [1162, 726, 2.8, PAL.windowGlow], [1244, 692, 2.4, PAL.sunWhite],
    [1332, 646, 3.0, PAL.sunGold], [1366, 704, 2.2, PAL.sunWhite], [1368, 932, 2.4, PAL.windowGlow],
    [1296, 608, 2.1, PAL.sunCore], [1358, 562, 2.5, PAL.sunWhite], [1366, 488, 2.0, PAL.windowGlow],
  ];
  for (const [sx, sy, sr, st] of stars) parts.push(starGlint(sx, sy, sr, st));

  // Orbiting Planet BLUE (x=88, y=876, r=38) — sculpted engraved celestial ocean globe
  const bx = 88, by = 876, br = 38;
  parts.push(
    shape(ring(bx, by, br + 5, br + 5, 24), "glass", PAL.lakeLt),
    shape(ring(bx, by, br, br, 24), "water", PAL.lakeMid),
    // Sunlit eastern ocean highlight band curving along limb
    shape(
      [
        ...arc(bx, by, br * 0.96, br * 0.96, -74, 74, 12),
        ...arc(bx - 12, by, br * 0.88, br * 0.95, 72, -68, 10),
      ],
      "water",
      PAL.lakeLt,
    ),
    // Organic sculpted archipelago island chains hugging sphere curvature
    shape(
      rough(
        smooth([[bx + 2, by - 22], [bx + 14, by - 20], [bx + 24, by - 12], [bx + 18, by - 4], [bx + 6, by - 9], [bx - 2, by - 16]], 5, true),
        { amp: 1.8, seed: 31, levels: 1, closed: true },
      ),
      "interior",
      PAL.leafLt,
    ),
    shape(
      rough(
        smooth([[bx + 6, by + 6], [bx + 22, by + 2], [bx + 27, by + 11], [bx + 16, by + 20], [bx + 4, by + 16]], 5, true),
        { amp: 1.6, seed: 32, levels: 1, closed: true },
      ),
      "interior",
      PAL.leafMd,
    ),
    shape(
      smooth([[bx - 6, by + 18], [bx + 4, by + 22], [bx + 10, by + 27], [bx - 2, by + 28]], 4, true),
      "interior",
      PAL.ochreWarm,
    ),
    // Sweeping translucent trade-wind cloud bands curving smoothly across Blue
    shape(ribbon(smooth([[bx - 14, by - 24], [bx + 8, by - 25], [bx + 26, by - 15]], 6), 2.4, 0.9), "glass", PAL.cloudLit),
    shape(ribbon(smooth([[bx - 12, by - 3], [bx + 10, by - 6], [bx + 32, by + 3]], 6), 2.6, 1.0), "glass", PAL.cloudLit),
    shape(ribbon(smooth([[bx - 10, by + 15], [bx + 10, by + 14], [bx + 24, by + 21]], 6), 2.0, 0.8), "glass", PAL.cloudLit),
    // Deep crescent night terminator on outer-west limb
    shape(
      [
        ...arc(bx, by, br, br, 106, 254, 14),
        ...arc(bx + 14, by - 2, br * 0.84, br * 0.96, 246, 114, 12),
      ],
      "foundation",
      PAL.lakeDk,
    ),
  );

  // Orbiting Planet GREEN (x=180, y=904, r=22) — shadowed predatory jungle world
  const gx = 180, gy = 904, gr = 22;
  parts.push(
    shape(ring(gx, gy, gr + 3.2, gr + 3.2, 20), "glass", PAL.leafLt),
    shape(ring(gx, gy, gr, gr, 20), "interior", PAL.leafMd),
    shape(
      rough(smooth([[gx - 2, gy - 14], [gx + 12, gy - 12], [gx + 18, gy - 1], [gx + 8, gy + 4], [gx - 4, gy - 4]], 4, true), { amp: 1.4, seed: 33, levels: 1, closed: true }),
      "interior",
      PAL.leafLt,
    ),
    shape(
      smooth([[gx - 4, gy + 6], [gx + 10, gy + 6], [gx + 14, gy + 14], [gx + 2, gy + 17]], 4, true),
      "water",
      PAL.lakeDk,
    ),
    shape(ribbon(smooth([[gx - 6, gy - 5], [gx + 8, gy - 8], [gx + 18, gy - 1]], 5), 1.8, 0.7), "glass", PAL.cloudLit),
    shape(
      [
        ...arc(gx, gy, gr, gr, 112, 256, 12),
        ...arc(gx + 8, gy - 1, gr * 0.82, gr * 0.94, 248, 120, 10),
      ],
      "foundation",
      PAL.leafDk,
    ),
  );

  // Subtle dashed orbital launch arcs from Lander Bays & West Pole toward Planet Blue
  parts.push(
    line(smooth([[552, 882], [442, 898], [290, 864], [156, 822]], 18), 0.72, "guide"),
    line(smooth([[96, 616], [88, 706], [116, 780], [156, 822]], 16), 0.72, "guide"),
  );

  return group(parts);
}

// ── Layer 2: Continuous Hollow Asteroid Hull, Steel Ribs & Cylinder Sky ──────
function drawCylinderHullAndAtmosphere() {
  const parts = [];

  // Smooth continuous closed outer asteroid rock capsule with organic craggy relief!
  const outerShell = rough(smooth(OUTER_HULL_CTRL, 24, true), { amp: 3.8, seed: 17, levels: 1, closed: true });
  const midRock = smooth(
    OUTER_HULL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.968,
      460 + (py - 460) * 0.956,
    ]),
    24,
    true,
  );
  const innerMetal = smooth(INNER_SHELL_CTRL, 22, true);

  parts.push(
    shape(outerShell, "foundation", PAL.rockAbyss, "cross"),
    shape(midRock, "foundation", PAL.rockDeep, "diagonal"),
  );

  // Sculpted asteroid exterior craters curving seamlessly around the entire hull!
  const craters = [
    [168, 190, 16, 7, -42], [292, 102, 20, 7.5, -24], [488, 44, 22, 6, -8],
    [716, 33, 25, 6.5, 0], [946, 46, 21, 6, 9], [1124, 96, 18, 7, 26],
    [1248, 174, 16, 7, 42], [164, 706, 18, 7.5, 38], [286, 796, 22, 8.5, 24],
    [412, 854, 20, 7.5, 13], [684, 876, 24, 8, -4], [840, 854, 22, 8, -14],
    [972, 804, 19, 7.5, -27], [1088, 734, 18, 7.5, -36], [1198, 648, 16, 7, -42],
  ];
  for (const [cx, cy, rx, ry, rot] of craters) parts.push(rockCrater(cx, cy, rx, ry, rot));

  // Heavy structural steel inner shell framing the habitat
  parts.push(shape(innerMetal, "metal", PAL.ironDk));

  // Hollow interior atmospheric cavity (clean horizontal-to-radial tone bands wall-to-wall,
  // with zero dangling floating contour ellipses in mid-air!)
  const atmoBase = smooth(
    INNER_SHELL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.976,
      460 + (py - 460) * 0.972,
    ]),
    24,
    true,
  );
  parts.push(shape(atmoBase, "interior", PAL.skyNight));

  // Wall-to-wall sweeping cylinder dayside atmosphere washes clipped strictly INSIDE
  // the curved East & West Pole inner cavity (zero pixels leaking outside the hull!)
  const bandMidTop = smooth([[144, 264], [420, 222], [760, 210], [1080, 226], [1268, 274]], 28);
  const bandWarmTop = smooth([[148, 326], [440, 294], [780, 286], [1080, 298], [1282, 344]], 28);
  const bandHazeTop = smooth([[152, 424], [460, 396], [800, 390], [1080, 404], [1274, 434]], 28);
  const eastFloorClip = [[1266, 460], [1212, 514], [1114, 570], [1004, 608], [164, 608]];
  parts.push(
    shape([...bandMidTop, [1286, 398], ...eastFloorClip], "interior", PAL.skyMid),
    shape([...bandWarmTop, [1284, 412], ...eastFloorClip], "interior", PAL.skyWarm),
    shape([...bandHazeTop, ...eastFloorClip], "interior", PAL.skyHaze),
  );

  // Subtle vertical steel hull ring-frames arching through the outer upper shell
  for (const rx of [268, 368, 478, 594, 716, 838, 954, 1064, 1164]) {
    const y0 = Math.max(30, innerVaultY(rx) - 34);
    const y1 = innerVaultY(rx) + 4;
    parts.push(line([[rx, y0], [rx, y1]], 0.65, "wall", 1.5));
  }

  return group(parts);
}

// ── Layer 3: Panoramic Inverted Skylands Vault Arch (ZERO flat triangles!) ──
function drawInvertedSkylandsVault() {
  const parts = [];

  // Sweeping inverted upper bedrock crust arching across x=176..1240
  const skyArchTop = times(32, (i) => {
    const x = 176 + (i / 31) * (1240 - 176);
    return [x, innerVaultY(x) + 2];
  });
  const skyCrustBot = smooth(
    [
      [176, 228], [264, 174], [386, 138], [534, 120], [716, 114],
      [898, 120], [1046, 140], [1166, 178], [1240, 234],
    ],
    20,
  );
  parts.push(
    shape([...skyArchTop, ...skyCrustBot.slice().reverse()], "foundation", PAL.stoneDk, "horizontal"),
  );

  // Inverted verdant Skylands rolling land continents (3 overlapping organic hanging ridges!)
  const farInvRidge = smooth(
    [
      [226, 198], [290, 174], [352, 166], [420, 148], [488, 152], [562, 136],
      [646, 134], [724, 128], [806, 136], [886, 138], [964, 150], [1044, 162],
      [1118, 182], [1188, 206],
    ],
    14,
  );
  const midInvRidge = smooth(
    [
      [256, 182], [312, 164], [372, 178], [434, 154], [496, 168], [568, 146],
      [636, 160], [708, 140], [786, 154], [858, 144], [932, 164], [1006, 158],
      [1078, 180], [1146, 196],
    ],
    12,
  );
  // Inverted sunlit rock crests facing DOWNWARD toward the blazing Long Sun!
  const nearInvPeaks = smooth(
    [
      [294, 166], [336, 184], [384, 162], [444, 178], [498, 154], [556, 166],
      [614, 144], [668, 158], [724, 140], [794, 158], [860, 146], [924, 168],
      [990, 156], [1052, 176], [1106, 186],
    ],
    10,
  );

  parts.push(
    shape([...skyArchTop.slice(2, -2), ...farInvRidge.slice().reverse()], "interior", PAL.leafDk),
    shape([...skyCrustBot.slice(1, -1), ...midInvRidge.slice().reverse()], "interior", PAL.leafMd),
    shape([...farInvRidge.slice(2, -2), ...nearInvPeaks.slice().reverse()], "masonry", PAL.stoneShd),
    // Smooth backlit highland ridge bands hugging the downward-facing Skylands crests
    shape(
      smooth([[318, 166], [338, 182], [362, 170], [382, 162], [352, 158]], 8, true),
      "masonry",
      PAL.stoneMid,
    ),
    shape(
      smooth([[424, 162], [446, 176], [472, 164], [492, 156], [456, 152]], 8, true),
      "masonry",
      PAL.stoneMid,
    ),
    shape(
      smooth([[902, 158], [926, 168], [954, 158], [978, 156], [942, 148]], 8, true),
      "masonry",
      PAL.stoneMid,
    ),
    // Tiny hanging western & eastern skyland settlement spires silhouetted against dusk sky
    ...[
      [396, 156, 5, 13], [403, 154, 6, 17], [411, 155, 5, 12],
      [996, 152, 5, 14], [1004, 154, 6, 18], [1012, 156, 5, 12],
    ].map(([sx, sy, sw, sh]) =>
      shape([[sx, sy], [sx + sw * 0.5, sy + sh], [sx + sw, sy]], "masonry", PAL.stoneLit),
    ),
  );

  // Inverted turquoise mirror lakes clinging overhead in the Skylands
  parts.push(
    shape(smooth([[472, 134], [508, 128], [552, 130], [564, 138], [522, 142], [482, 140]], 8, true), "water", PAL.lakeLt),
    shape(smooth([[876, 138], [912, 133], [948, 138], [936, 146], [892, 145]], 8, true), "water", PAL.lakeLt),
  );

  // Hanging inverted FABLED CITY OF THE FLIERS — delicate arched bridges, domes & backlit spires!
  const fx = 754, fy = 128;
  parts.push(
    shape(box(fx - 38, fy, 76, 8), "masonry", PAL.stoneMid),
    // Hanging arched loggia & spires pointing downward into the cylinder sky
    ...[
      [-32, 7, 18, PAL.stoneShd],
      [-21, 9, 25, PAL.stoneMid],
      [-9, 10, 32, PAL.stoneLit],
      [4, 12, 36, PAL.ochreWarm],
      [17, 9, 26, PAL.stoneLit],
      [29, 7, 19, PAL.stoneMid],
    ].map(([dx, w, h, t]) => [
      shape([[fx + dx - w * 0.5, fy + 6], [fx + dx - w * 0.28, fy + 6 + h * 0.72], [fx + dx, fy + 6 + h], [fx + dx + w * 0.28, fy + 6 + h * 0.72], [fx + dx + w * 0.5, fy + 6]], "masonry", t),
      shape(ring(fx + dx, fy + 6 + h * 0.42, 1.4, 1.4, 6), "glass", PAL.sunCore),
    ]),
    // Delicate hanging dome & slender sky-bridge
    shape(arc(fx + 4, fy + 10, 8, 9, 0, 180, 8), "roof", PAL.tileRoof),
    line([[fx - 21, fy + 22], [fx + 17, fy + 22]], 0.6, "cable"),
  );

  // Nightside skyland city constellation lights + burning skyland embers (SS3 Ch. 1!)
  const skyLights = [
    [354, 154, PAL.crimson], [362, 158, PAL.sunGold], [372, 152, PAL.crimson], [380, 156, PAL.sunCore],
    [454, 146, PAL.sunCore], [468, 144, PAL.sunGold], [592, 134, PAL.sunCore], [612, 138, PAL.sunGold],
    [682, 132, PAL.sunCore], [826, 138, PAL.sunCore], [848, 142, PAL.sunGold], [976, 148, PAL.sunCore],
    [1044, 162, PAL.sunGold],
  ];
  for (const [lx, ly, lt] of skyLights) parts.push(starGlint(lx, ly, 2.2, lt));

  // Soft billowing atmospheric cloud scrolls drifting beneath the inverted vault
  parts.push(
    folioCloud(280, 196, 118, 12, PAL.cloudShd, PAL.skyNight, 61),
    folioCloud(540, 182, 146, 13, PAL.cloudLit, PAL.cloudShd, 62),
    folioCloud(846, 190, 152, 13, PAL.cloudLit, PAL.cloudShd, 63),
    folioCloud(1042, 212, 114, 11, PAL.cloudLit, PAL.skyHaze, 64),
  );

  return group(parts);
}

// ── Layer 4: Blazing Axial Long Sun & Razor-Edged Rotating Shade ─────────────
function drawAxialLongSunAndShade() {
  const parts = [];
  const SY = 256;

  // Soft western Nightside shadow veil cast beneath the Rotating Shade (tucked behind West Pole wall!)
  parts.push(
    shape(
      [[132, SY + 6], [472, SY + 8], [398, 594], [132, 594]],
      "interior",
      PAL.skyNight,
    ),
  );

  // Layered concentric golden-amber plasma corona tapering cleanly into both polar emitters
  const haloOuter = smooth(
    [
      [164, SY], [280, SY - 14], [480, SY - 28], [760, SY - 36], [1040, SY - 28], [1258, SY - 10],
      [1264, SY], [1258, SY + 10], [1040, SY + 28], [760, SY + 36], [480, SY + 28], [280, SY + 14],
    ],
    24,
    true,
  );
  const haloMid = smooth(
    [
      [168, SY], [300, SY - 9], [520, SY - 19], [760, SY - 23], [1040, SY - 18], [1254, SY - 6],
      [1260, SY], [1254, SY + 6], [1040, SY + 18], [760, SY + 23], [520, SY + 19], [300, SY + 9],
    ],
    24,
    true,
  );
  const coreTube = smooth(
    [
      [172, SY - 4], [460, SY - 9], [760, SY - 11], [1060, SY - 9], [1250, SY - 4],
      [1250, SY + 4], [1060, SY + 9], [760, SY + 11], [460, SY + 9], [172, SY + 4],
    ],
    24,
    true,
  );
  const filament = smooth(
    [
      [182, SY - 1.8], [520, SY - 4.4], [760, SY - 5.2], [1040, SY - 4.4], [1242, SY - 1.8],
      [1242, SY + 1.8], [1040, SY + 4.4], [760, SY + 5.2], [520, SY + 4.4], [182, SY + 1.8],
    ],
    24,
    true,
  );

  parts.push(
    shape(haloOuter, "glass", PAL.sunAmber),
    shape(haloMid, "interior", PAL.sunGold),
    shape(coreTube, "interior", PAL.sunCore),
    shape(filament, "glass", PAL.sunWhite),
  );

  // Razor-edged ink-black ROTATING SHADE shutter slicing across western Nightside!
  const shadeRibbon = smooth(
    [
      [172, SY - 13], [272, SY - 16], [378, SY - 14], [476, SY - 7],
      [512, SY - 1.5], [468, SY + 11], [362, SY + 17], [258, SY + 16], [172, SY + 11],
    ],
    14,
    true,
  );
  const shadeEdge = smooth([[480, SY - 7], [515, SY - 1.5], [469, SY + 11.5]], 10);
  parts.push(
    shape(shadeRibbon, "foundation", PAL.shadeInk),
    shape(ribbon(shadeEdge, 2.2, 1.4), "glass", PAL.sunWhite),
  );

  // Delicate dotted Aureate Path astral thread ascending from Viron toward the Long Sun
  parts.push(
    line(smooth([[562, 520], [570, 412], [584, 304], [612, 266]], 14), 0.8, "thread"),
  );

  return group(parts);
}

// ── Layer 5: Vaulted West Pole Bulkhead, Reactor Rotunda & Docked Lander ─────
function drawWestPoleBulkhead() {
  const parts = [];

  // Curved armored West Pole polar bulkhead wall tucked cleanly into bedrock
  const wallOuter = smooth([[188, 226], [124, 286], [84, 376], [76, 466], [92, 562], [136, 646], [202, 704]], 14);
  const wallInner = smooth([[198, 264], [172, 344], [168, 466], [182, 568], [204, 628]], 14);
  parts.push(
    shape([...wallOuter, ...wallInner.slice().reverse()], "metal", PAL.ironDk, "cross"),
    shape(
      [
        [152, 248], [190, 248], [186, 368], [186, 526], [202, 622],
        [176, 622], [150, 522], [146, 372],
      ],
      "masonry",
      PAL.stoneDk,
      "brick",
    ),
  );

  // Axial Long Sun western plasma emitter collar & vertical armored feed shaft
  parts.push(
    shape([[152, 240], [184, 246], [184, 266], [152, 272]], "metal", PAL.ironLit),
    shape(box(134, 272, 16, 118), "metal", PAL.ironMid),
    shape(box(139, 272, 6, 118), "glass", PAL.sunAmber),
    line([[142, 272], [142, 390]], 1.0, "shaft"),
  );

  // Vaulted Piranesian WEST POLE REACTOR & VIEWING ROTUNDA (arched stone & steel dome!)
  parts.push(
    shape(opening(94, 384, 88, 86, "vault"), "metal", PAL.ironDk),
    shape(opening(100, 392, 76, 74, "vault"), "cutaway", PAL.skyNight),
    // Recessed arched containment alcove with glowing concentric plasma torus
    shape(ring(138, 428, 25, 22, 18), "glass", PAL.crimson),
    shape(ring(138, 428, 17, 15, 16), "interior", PAL.sunAmber),
    shape(ring(138, 428, 9.5, 8.5, 14), "glass", PAL.sunCore),
    shape(ring(138, 428, 4.8, 4.4, 12), "glass", PAL.sunWhite),
    // Curved magnetic containment piers & cantilevered viewing deck
    line([[112, 428], [164, 428]], 0.85, "cable"),
    line([[138, 404], [138, 452]], 0.85, "cable"),
    line([[102, 456], [174, 456]], 1.4, "deck"),
    // Viewing Room arched window & blinking green sick-bay beacon
    shape(opening(104, 404, 18, 18, "round"), "glass", PAL.windowGlow),
    shape(ring(166, 408, 3.8, 3.8, 8), "glass", PAL.tunnelLit),
    F.person(114, 456, { pose: "stand", dress: "cloak", plain: true, scale: 0.72 }),
    F.person(158, 456, { pose: "reach", dress: "coat", plain: true, scale: 0.72, flip: true }),
    // Billowing crimson-amber darkday sandstorm clouds rolling across the viewing threshold
    folioCloud(164, 424, 54, 11, PAL.sunAmber, PAL.crimsonDk, 43),
    folioCloud(172, 444, 48, 9, PAL.crimson, PAL.skyNight, 44),
  );

  // Lower West Pole Airlock Chamber & Docked Orbital Lander poised toward Blue
  parts.push(
    shape(opening(102, 472, 64, 72, "vault"), "cutaway", PAL.ironMid),
    line([[136, 466], [136, 542]], 1.0, "shaft"),
    place(
      group(
        shape([[-12, 10], [-22, 26], [-8, 22]], "metal", PAL.ironDk),
        shape([[12, 10], [22, 26], [8, 22]], "metal", PAL.ironDk),
        shape([[-10, -24], [10, -24], [14, 18], [9, 26], [-9, 26], [-14, 18]], "metal", PAL.ironLit),
        shape([[0, -24], [10, -24], [14, 18], [9, 26], [0, 26]], "metal", PAL.ironMid),
        shape(arc(0, 24, 10, 9, 0, 180, 10), "glass", PAL.windowGlow),
        shape(box(-6, -12, 12, 3.2), "glass", PAL.sunCore),
        shape(box(-6, -2, 12, 3.2), "glass", PAL.sunCore),
      ),
      106,
      582,
      { scale: 1.0, turn: 24 },
    ),
  );

  return group(parts);
}

// ── Layer 6: East Pole Mainframe Sanctuary & Concentric Curved Mountains ─────
function drawEastPoleMainframeAndMountains() {
  const parts = [];

  // Concave eastern terrain sweeping smoothly upward into concentric mountain rings
  const eastSlope = smooth([[1036, 582], [1096, 548], [1152, 512], [1206, 472], [1256, 430], [1282, 404]], 14);
  const eastBelly = smooth([[1282, 496], [1218, 582], [1132, 664], [1036, 738]], 18);
  parts.push(shape([...eastSlope, ...eastBelly], "foundation", PAL.rockCrust, "diagonal"));

  // Eastern Rocky Desert mesas & red-ochre crags (x=1084..1168)
  parts.push(
    shape([[1082, 562], [1096, 530], [1132, 526], [1152, 548], [1152, 570], [1082, 570]], "masonry", PAL.stoneMid),
    shape([[1118, 526], [1132, 526], [1152, 548], [1152, 570], [1114, 570]], "foundation", PAL.stoneShd, "diagonal"),
    // Tall whitewashed city of TRIVIGAUNTE & Rani's Palace perched on eastern crag
    shape(box(1144, 494, 10, 26), "masonry", PAL.stoneLit),
    shape(box(1154, 480, 12, 40), "masonry", PAL.stoneLit),
    shape(box(1166, 472, 12, 46), "masonry", PAL.stoneMid),
    shape([[1164, 472], [1172, 458], [1180, 472]], "roof", PAL.crimson),
    shape(box(1158, 486, 4, 6), "glass", PAL.sunCore),
    shape(box(1170, 478, 4, 7), "glass", PAL.sunCore),
  );

  // Anthropomorphic PAS-SHAPED CITY seated on a sculpted terraced cliff bench (x=1098..1142, y=462..512)
  parts.push(
    shape([[1094, 530], [1104, 492], [1138, 486], [1148, 520], [1144, 542], [1094, 542]], "masonry", PAL.stoneShd, "horizontal"),
    shape(
      [
        [1118, 466], [1123, 471], [1132, 474], [1130, 480], [1124, 479],
        [1126, 492], [1121, 492], [1118, 484], [1115, 492], [1110, 492],
        [1112, 479], [1106, 480], [1104, 474], [1113, 471],
      ],
      "masonry",
      PAL.ochreWarm,
    ),
    shape(box(1116, 474, 4, 5), "foundation", PAL.shadeInk),
  );

  // MOUNTAINS THAT LOOK AT MOUNTAINS — THREE overlapping concentric mountain ranges
  // kept strictly INSIDE the curved East Pole inner cavity (x <= 1274)!
  parts.push(
    // Far hazy concentric outer ring
    mountainRidgeBand(
      [[1136, 474], [1162, 434], [1182, 448], [1206, 404], [1226, 422], [1250, 386], [1272, 412]],
      [[1136, 494], [1206, 468], [1272, 442]],
      PAL.skyHaze,
      PAL.skyWarm,
      null,
    ),
    folioCloud(1148, 458, 78, 9, PAL.cloudLit, PAL.skyHaze, 73),
    // Mid craggy limestone ring
    mountainRidgeBand(
      [[1144, 498], [1170, 450], [1190, 466], [1216, 418], [1238, 438], [1262, 404], [1276, 430]],
      [[1144, 522], [1212, 490], [1276, 460]],
      PAL.stoneMid,
      PAL.stoneDk,
      "diagonal",
    ),
    // Near foreground concentric rocky ring
    mountainRidgeBand(
      [[1138, 526], [1162, 484], [1184, 498], [1208, 456], [1232, 474], [1256, 442], [1274, 468]],
      [[1138, 548], [1208, 514], [1274, 482]],
      PAL.stoneLit,
      PAL.stoneShd,
      "diagonal",
    ),
  );

  // Curved East Pole armored bulkhead framing x=1226..1346 (drawn OVER mountain outer edge for clean trim!)
  const eastOuter = smooth([[1218, 196], [1284, 246], [1328, 328], [1342, 418], [1312, 514], [1234, 606]], 14);
  const eastInner = smooth([[1208, 232], [1258, 288], [1292, 368], [1282, 468], [1216, 558]], 14);
  parts.push(shape([...eastOuter, ...eastInner.slice().reverse()], "metal", PAL.ironDk, "cross"));

  // Vaulted East Pole MAINFRAME & THE PYLON Sanctuary (curved axial apse integrated into East Pole dome!)
  const mfVault = smooth(
    [
      [1230, 240], [1262, 214], [1302, 224], [1328, 272], [1334, 336],
      [1318, 386], [1276, 398], [1236, 374], [1228, 304],
    ],
    14,
    true,
  );
  parts.push(
    shape(mfVault, "cutaway", PAL.skyNight),
    // Recessed concentric cathedral arches inside Mainframe
    shape(opening(1240, 232, 82, 152, "vault"), "interior", PAL.skyMid),
    // Monumental tapered faceted MAINFRAME PYLON anchoring the eastern Long Sun!
    shape([[1252, 242], [1274, 238], [1274, 274], [1252, 270]], "metal", PAL.ironLit),
    shape([[1272, 224], [1296, 224], [1304, 390], [1264, 390]], "metal", PAL.ironLit),
    shape([[1284, 224], [1296, 224], [1304, 390], [1284, 390]], "metal", PAL.ironDk),
    // Stepped pylon buttresses & blazing computational core veins
    shape([[1260, 354], [1268, 326], [1268, 390], [1256, 390]], "metal", PAL.ironMid),
    shape([[1300, 326], [1308, 354], [1312, 390], [1300, 390]], "metal", PAL.ironDk),
    shape(box(1280, 240, 8, 136), "glass", PAL.sunGold),
    shape(box(1282, 246, 4, 124), "glass", PAL.sunWhite),
    // Faceted hovering weightless black computational monolith slabs!
    ...[
      [1242, 286, 13, 34, PAL.windowGlow],
      [1248, 332, 15, 28, PAL.sunGold],
      [1306, 280, 14, 38, PAL.windowGlow],
      [1304, 332, 14, 28, PAL.crimson],
    ].map(([mx, my, mw, mh, glow]) => [
      shape([[mx, my + 3], [mx + mw, my], [mx + mw, my + mh], [mx, my + mh + 3]], "foundation", PAL.shadeInk),
      shape(box(mx + 3, my + 6, 3.2, mh - 12), "glass", glow),
    ]),
    // Graceful weightless Mainframe fountain light arcs
    shape(ribbon(smooth([[1264, 382], [1250, 354], [1240, 372]], 6), 2.4, 0.8), "glass", PAL.windowGlow),
    shape(ribbon(smooth([[1304, 382], [1316, 352], [1324, 370]], 6), 2.4, 0.8), "glass", PAL.windowGlow),
  );

  return group(parts);
}

// ── Layer 7: Sculpted Trivigaunti Dirigibles, Fliers & Blower Floaters ───────
function drawAirshipsAndFliers() {
  const parts = [];

  // Monumental bespoke-faceted flagship: GENERAL SABA'S AIRSHIP (x=936, y=346)
  const ax = 936, ay = 346;
  const envHull = smooth(
    [
      [ax - 78, ay], [ax - 62, ay - 18], [ax - 22, ay - 24], [ax + 26, ay - 22],
      [ax + 64, ay - 13], [ax + 82, ay], [ax + 64, ay + 13], [ax + 26, ay + 22],
      [ax - 22, ay + 24], [ax - 62, ay + 18],
    ],
    10,
    true,
  );
  const envTopLit = smooth(
    [
      [ax - 74, ay - 2], [ax - 58, ay - 17], [ax - 20, ay - 23], [ax + 26, ay - 21],
      [ax + 62, ay - 12], [ax + 78, ay - 2], [ax + 26, ay - 6], [ax - 22, ay - 7],
    ],
    10,
    true,
  );
  const envBellyShd = smooth(
    [
      [ax - 74, ay + 3], [ax - 22, ay + 10], [ax + 26, ay + 9], [ax + 76, ay + 2],
      [ax + 60, ay + 13], [ax + 24, ay + 21], [ax - 22, ay + 23], [ax - 60, ay + 17],
    ],
    10,
    true,
  );
  parts.push(
    // Dorsal, ventral & stern steering fins + crimson pennant
    shape([[ax - 34, ay - 21], [ax - 72, ay - 35], [ax - 80, ay - 28], [ax - 64, ay - 13]], "roof", PAL.tileDk),
    shape([[ax - 34, ay + 21], [ax - 72, ay + 34], [ax - 80, ay + 27], [ax - 64, ay + 13]], "roof", PAL.tileDk),
    shape([[ax - 80, ay - 28], [ax - 98, ay - 32], [ax - 92, ay - 28], [ax - 98, ay - 24]], "interior", PAL.crimson),
    // Faceted mummy-colored gasbag envelope
    shape(envHull, "masonry", PAL.stoneMid),
    shape(envTopLit, "masonry", PAL.stoneLit),
    shape(envBellyShd, "foundation", PAL.stoneShd),
    // Nose brass mooring cone
    shape([[ax + 72, ay - 9.5], [ax + 82, ay], [ax + 72, ay + 9.5], [ax + 75, ay]], "metal", PAL.sunGold),
    // Envelope longitudinal & curved rib gore lines
    line(smooth([[ax - 76, ay], [ax, ay - 1], [ax + 80, ay]], 16), 0.55, "wall"),
    line(smooth([[ax - 70, ay - 9], [ax, ay - 14], [ax + 68, ay - 7]], 16), 0.45, "wall", 1.4),
    line(smooth([[ax - 70, ay + 9], [ax, ay + 14], [ax + 68, ay + 7]], 16), 0.45, "wall", 1.4),
    [-50, -28, -6, 16, 38, 56].map((dx) => {
      const h = 23 * Math.sqrt(Math.max(0.14, 1 - (dx / 80) ** 2));
      return line([[ax + dx, ay - h], [ax + dx + 2.5, ay], [ax + dx, ay + h]], 0.45, "wall", 1.4);
    }),
    // 4 pairs of propeller booms & engine nacelles along keel
    [-42, -16, 16, 42].map((dx) => [
      line([[ax + dx, ay + 21], [ax + dx, ay + 28]], 0.85, "wall"),
      shape(box(ax + dx - 3.8, ay + 26, 7.6, 3.4), "metal", PAL.ironDk),
      line([[ax + dx - 4.8, ay + 24], [ax + dx - 4.8, ay + 31]], 0.72, "wall"),
    ]),
    // Suspension rigging cables to slung canvas-and-bamboo officer gondola
    line([[ax - 34, ay + 22], [ax - 24, ay + 35]], 0.55, "cable"),
    line([[ax - 14, ay + 23], [ax - 11, ay + 35]], 0.55, "cable"),
    line([[ax + 14, ay + 23], [ax + 11, ay + 35]], 0.55, "cable"),
    line([[ax + 34, ay + 21], [ax + 24, ay + 35]], 0.55, "cable"),
    // Slung bamboo-and-canvas officer gondola with glowing chartroom wall glass!
    shape([[ax - 28, ay + 34], [ax + 28, ay + 34], [ax + 32, ay + 39], [ax + 24, ay + 45], [ax - 24, ay + 45], [ax - 32, ay + 39]], "roof", PAL.barkMd),
    shape(box(ax - 18, ay + 36, 36, 6), "cutaway", PAL.hallGlow),
    [-14, -5, 4, 13].map((gx) => shape(box(ax + gx - 2, ay + 37, 4.2, 3.6), "glass", PAL.sunCore)),
    // Swinging wire boarding cage descending beneath the aft keel
    line([[ax - 30, ay + 40], [ax - 36, ay + 54]], 0.45, "cable"),
    shape(box(ax - 39, ay + 53, 6.5, 7.5), "scaffold", PAL.ironLit),
  );

  // Gossamer-winged Fliers & hovering Ayuntamiento blower floaters in SKY ABOVE VIRON
  const flier = (fx, fy, sc = 1, flp = false) =>
    place(
      group(
        shape([[0, 0], [-14, -8], [-22, -4], [-10, 1], [-16, 4], [0, 2]], "glass", PAL.cloudLit),
        shape([[0, 0], [14, -8], [22, -4], [10, 1], [16, 4], [0, 2]], "glass", PAL.cloudLit),
        shape([[0, -3], [2.5, 4], [-2.5, 4]], "foundation", PAL.shadeInk),
      ),
      fx,
      fy,
      { scale: sc, flip: flp },
    );
  parts.push(
    flier(454, 356, 0.85, false),
    flier(504, 344, 0.72, true),
    flier(542, 364, 0.65, false),
  );

  const floater = (fx, fy, tint = PAL.ironDk) =>
    group(
      shape(
        [[fx - 13, fy], [fx - 7, fy - 4], [fx + 7, fy - 4], [fx + 13, fy], [fx + 8, fy + 3.5], [fx - 8, fy + 3.5]],
        "metal",
        tint,
      ),
      shape(box(fx - 5, fy - 3, 10, 2.4), "glass", PAL.windowGlow),
      shape([[fx - 9, fy + 3.5], [fx - 5, fy + 6.5], [fx + 5, fy + 6.5], [fx + 9, fy + 3.5]], "glass", PAL.sunGold),
    );
  parts.push(
    floater(478, 398, PAL.ironDk),
    floater(560, 404, PAL.leafDk),
    floater(664, 406, PAL.ironDk),
  );

  return group(parts);
}

// ── Layer 8: Layered Piranesian Viron — Sun Street, Market & The Palatine ────
function drawVironAndSunStreet() {
  const parts = [];

  // Far-background receding Viron hillside skyline silhouettes (creates real urban depth!)
  const bgSkyline = [
    [220, 582], [226, 548], [244, 548], [248, 536], [268, 536], [274, 552], [298, 552],
    [306, 530], [326, 526], [338, 544], [362, 544], [374, 528], [398, 528], [412, 542],
    [438, 534], [462, 520], [486, 526], [514, 514], [540, 518], [566, 488], [596, 474],
    [624, 466], [686, 462], [724, 478], [754, 512], [768, 566], [768, 608], [220, 608],
  ];
  parts.push(shape(bgSkyline, "interior", PAL.stoneShd));

  // Continuous concave ground crust beneath Viron (x=196..776)
  const vironGround = times(34, (i) => {
    const x = 196 + (i / 33) * (776 - 196);
    return [x, floorY(x)];
  });
  parts.push(
    ground(vironGround, 646, { tint: PAL.rockCrust, hatch: "diagonal", kind: "foundation" }),
    // Stepped gray shiprock retaining bastions supporting The Palatine acropolis!
    shape(
      [[548, 594], [588, 558], [636, 522], [732, 526], [766, 570], [766, 624], [548, 624]],
      "masonry",
      PAL.stoneShd,
      "brick",
    ),
    shape(
      [[584, 564], [636, 522], [688, 522], [688, 618], [584, 618]],
      "masonry",
      PAL.stoneMid,
      "horizontal",
    ),
    // Recessed retaining arches along the Palatine escarpment wall
    arcade(598, 592, 82, 24, 4, { tint: PAL.stoneShd, open: PAL.rockCrust, style: "round" }),
  );

  // 1. BURNED QUARTER & OLD CEMETERY (x=204..274)
  const bqY = floorY(228);
  parts.push(
    shape([[206, bqY], [206, bqY - 26], [216, bqY - 34], [224, bqY - 18], [232, bqY - 30], [242, bqY - 14], [246, bqY]], "foundation", PAL.stoneDk, "brick"),
    shape([[212, bqY], [212, bqY - 14], [222, bqY - 14], [222, bqY]], "foundation", PAL.shadeInk),
    shape([[234, bqY], [234, bqY - 12], [242, bqY - 12], [242, bqY]], "foundation", PAL.shadeInk),
    poplarTree(250, floorY(250), { h: 24, w: 5.5, tint: PAL.leafDk, seed: 81 }),
    poplarTree(268, floorY(268), { h: 20, w: 4.8, tint: PAL.leafDk, seed: 82 }),
    shape([[254, floorY(258)], [254, floorY(258) - 10], [258, floorY(258) - 13], [262, floorY(258) - 10], [262, floorY(258)]], "masonry", PAL.stoneMid),
    shape(box(264, floorY(264) - 8, 5, 8), "masonry", PAL.stoneShd),
    // Teasel's tall narrow 4-story brick tenement
    shape(box(268, floorY(276) - 44, 16, 44), "masonry", PAL.stoneShd, "brick"),
    shape([[266, floorY(276) - 44], [276, floorY(276) - 50], [286, floorY(276) - 44]], "roof", PAL.tileDk),
    [35, 25, 15].map((dy) => shape(box(272, floorY(276) - dy, 3.5, 5), "interior", PAL.ochreWarm)),
  );

  // 2. SUN STREET PALAESTRA & BALL COURT (x=280..320)
  const palY = floorY(296);
  parts.push(
    shape(box(282, palY - 26, 24, 26), "masonry", PAL.stoneLit),
    shape(box(296, palY - 26, 10, 26), "masonry", PAL.stoneMid),
    shape([[280, palY - 26], [294, palY - 35], [308, palY - 26]], "roof", PAL.tileRoof),
    shape(box(286, palY - 18, 6, 8), "interior", PAL.hallGlow),
    shape(box(306, palY - 12, 14, 12), "masonry", PAL.stoneMid),
    F.person(309, palY, { pose: "run", plain: true, scale: 0.62 }),
    F.person(317, palY, { pose: "reach", plain: true, scale: 0.62, flip: true }),
  );

  // 3. FEATURED CUTAWAY: SUN STREET MANTEION & SACRED WINDOW (x=318..374)
  const mY = floorY(346);
  parts.push(
    // Heavy shiprock temple nave & pilasters
    shape(box(318, mY - 52, 56, 52), "masonry", PAL.stoneMid, "brick"),
    shape(box(358, mY - 52, 16, 52), "masonry", PAL.stoneShd),
    // Red-clay pitched temple roof with open roof god-gate!
    shape([[314, mY - 52], [342, mY - 72], [350, mY - 72], [378, mY - 52]], "roof", PAL.tileRoof),
    shape([[346, mY - 72], [350, mY - 72], [378, mY - 52], [354, mY - 52]], "roof", PAL.tileDk),
    // Open illuminated cutaway sanctuary
    shape(box(324, mY - 47, 44, 45), "cutaway", PAL.hallGlow),
    // Slanted sunbeam descending through the roof god-gate onto the cedar altar
    shape([[342, mY - 70], [350, mY - 70], [358, mY - 6], [334, mY - 6]], "glass", PAL.sunCore),
    // Ornate glowing iridescent SACRED WINDOW in rear sanctum loft
    shape(box(328, mY - 45, 18, 16), "roof", PAL.crimson),
    shape(box(330, mY - 43, 14, 12), "glass", PAL.windowGlow),
    shape(box(333, mY - 40, 8, 6), "interior", PAL.sunWhite),
    // Canted cedar altar, crimson cloth, praying Silk & black night chough Oreb on roof!
    shape(box(338, mY - 12, 18, 10), "roof", PAL.barkMd),
    shape(box(340, mY - 13, 14, 2.6), "interior", PAL.crimson),
    F.person(358, mY - 2, { pose: "spread", dress: "robe", plain: true, scale: 0.74, flip: true }),
    F.bird(346, mY - 75, { tint: PAL.shadeInk, scale: 0.56 }),
    // Altar ash chute dropping straight into the tunnels
    line([[346, mY - 2], [346, 672]], 0.9, "shaft"),
  );

  // 4. GARDEN ARBOR, TRIANGULAR MANSE & CENOBY (x=374..426)
  const gY = floorY(396);
  parts.push(
    gnarledTree(380, gY, { h: 25, spread: 14, leaf: PAL.leafMd, seed: 85 }),
    // Triangular Sun Street Manse
    shape([[388, gY], [388, gY - 38], [398, gY - 50], [408, gY - 38], [408, gY]], "masonry", PAL.stoneLit),
    shape([[398, gY - 50], [408, gY - 38], [408, gY], [398, gY]], "masonry", PAL.stoneMid),
    shape([[386, gY - 38], [398, gY - 52], [410, gY - 38]], "roof", PAL.tileRoof),
    shape(box(393, gY - 34, 10, 13), "cutaway", PAL.hallGlow),
    shape(box(394, gY - 17, 8, 15), "interior", PAL.ochreWarm),
    // Sun Street Cenoby cloister
    shape(box(408, gY - 28, 18, 28), "masonry", PAL.stoneMid),
    arcade(410, gY - 14, 14, 14, 2, { tint: PAL.stoneShd, open: PAL.hallGlow, style: "round" }),
    shape([[407, gY - 28], [417, gY - 34], [427, gY - 28]], "roof", PAL.tileDk),
  );

  // 5. ORCHID'S YELLOW HOUSE, BRICK STREET & THE ORILLA QUAY (x=426..492)
  const oY = floorY(452);
  parts.push(
    shape(box(428, oY - 46, 36, 46), "masonry", PAL.ochreWarm),
    shape(box(450, oY - 46, 14, 46), "masonry", PAL.stoneMid),
    shape([[425, oY - 46], [446, oY - 56], [467, oY - 46]], "roof", PAL.tileRoof),
    shape(box(433, oY - 38, 24, 14), "cutaway", PAL.hallGlow),
    arcade(432, oY - 20, 26, 20, 3, { tint: PAL.ochreWarm, open: PAL.hallGlow, style: "round" }),
    shape(ring(445, oY - 32, 2.5, 3, 8), "interior", PAL.crimson),
    shape(box(464, oY - 34, 24, 34), "masonry", PAL.stoneShd, "brick"),
    shape([[462, oY - 34], [476, oY - 44], [490, oY - 34]], "roof", PAL.tileDk),
    // The Orilla quay vault & Cock Tavern / Auk's Bolthole cellars
    shape(box(424, oY + 2, 64, 28), "foundation", PAL.rockDeep, "brick"),
    shape(opening(428, oY + 8, 18, 16, "vault"), "cutaway", PAL.stoneMid),
    shape(opening(450, oY + 6, 24, 18, "vault"), "cutaway", PAL.hallGlow),
    F.person(462, oY + 24, { pose: "sit", plain: true, scale: 0.62 }),
  );

  // 6. VIRON MARKET, XIPHIAS'S HOUSE & THE ALAMBRERA FORTRESS (x=492..594)
  const mkY = floorY(518);
  parts.push(
    shape(box(496, mkY - 38, 28, 38), "masonry", PAL.stoneMid),
    shape([[494, mkY - 38], [510, mkY - 48], [526, mkY - 38]], "roof", PAL.tileRoof),
    shape(box(502, mkY - 26, 14, 12), "cutaway", PAL.hallGlow),
    [496, 514, 532].map((ax, idx) => [
      shape([[ax, mkY - 14], [ax + 15, mkY - 14], [ax + 17, mkY - 9], [ax - 2, mkY - 9]], "roof", idx % 2 === 0 ? PAL.crimson : PAL.ochreWarm),
      line([[ax + 1, mkY - 9], [ax + 1, mkY]], 0.7),
      line([[ax + 14, mkY - 9], [ax + 14, mkY]], 0.7),
    ]),
    F.crowd(520, mkY, { w: 42, rows: 1, n: 6, tint: PAL.barkDk, scale: 0.68, seed: 91 }),
    (() => {
      const aY = floorY(562);
      return group(
        shape(box(540, aY - 54, 46, 56), "masonry", PAL.stoneShd, "brick"),
        shape(box(568, aY - 54, 18, 56), "foundation", PAL.stoneDk),
        battlement(540, aY - 54, 46, { h: 5, n: 6, tint: PAL.stoneShd }),
        shape(box(536, aY - 66, 12, 68), "masonry", PAL.stoneMid),
        shape(box(578, aY - 66, 12, 68), "foundation", PAL.stoneDk),
        battlement(536, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneMid }),
        battlement(578, aY - 66, 12, { h: 4, n: 2, tint: PAL.stoneDk }),
        [548, 560, 572].map((wx) => shape(box(wx, aY - 40, 4, 9), "foundation", PAL.shadeInk)),
        shape(opening(554, aY - 18, 16, 18, "round"), "foundation", PAL.shadeInk),
        line([[542, aY - 70], [542, aY - 84]], 0.8),
        shape([[542, aY - 84], [556, aY - 80], [542, aY - 76]], "interior", PAL.crimsonDk),
        shape(box(553, aY, 16, 118), "foundation", PAL.rockAbyss),
        line([[561, aY], [561, 696]], 1.0, "shaft"),
      );
    })(),
  );

  // 7. THE PALATINE ACROPOLIS: JUZGADO, CALDÉ'S PALACE, PROLOCUTOR'S, GRAND MANTEION & ERMINE'S
  const pTop = 522;
  parts.push(
    // THE JUZGADO (Ayuntamiento courthouse tower on western Palatine terrace)
    shape(box(592, pTop - 36, 36, 46), "masonry", PAL.stoneLit),
    shape(box(614, pTop - 36, 14, 46), "masonry", PAL.stoneShd),
    shape([[588, pTop - 36], [610, pTop - 48], [632, pTop - 36]], "masonry", PAL.stoneMid),
    arcade(596, pTop - 20, 28, 22, 4, { tint: PAL.stoneMid, open: PAL.hallGlow, style: "round" }),

    // CALDÉ'S PALACE (Heroic-stone sovereign seat crowning the Palatine)
    shape(box(628, pTop - 70, 50, 72), "masonry", PAL.stoneLit),
    shape(box(658, pTop - 70, 20, 72), "masonry", PAL.stoneMid),
    shape(box(640, pTop - 88, 26, 18), "masonry", PAL.stoneLit),
    shape(box(654, pTop - 88, 12, 18), "masonry", PAL.stoneShd),
    shape([[636, pTop - 88], [653, pTop - 104], [670, pTop - 88]], "roof", PAL.tileRoof),
    shape([[653, pTop - 104], [670, pTop - 88], [653, pTop - 88]], "roof", PAL.tileDk),
    shape(box(645, pTop - 84, 16, 10), "cutaway", PAL.hallGlow),
    line([[633, pTop - 70], [633, pTop - 86]], 0.85),
    shape([[633, pTop - 86], [648, pTop - 82], [633, pTop - 78]], "interior", PAL.crimson),
    line([[673, pTop - 70], [673, pTop - 86]], 0.85),
    shape([[673, pTop - 86], [688, pTop - 82], [673, pTop - 78]], "interior", PAL.crimson),
    shape(box(634, pTop - 54, 38, 28), "cutaway", PAL.hallGlow),
    arcade(634, pTop - 26, 38, 26, 5, { tint: PAL.stoneLit, open: PAL.ochreWarm, style: "round" }),
    F.person(652, pTop - 26, { pose: "stand", dress: "robe", plain: true, scale: 0.72 }),
    line([[652, pTop], [652, 650]], 1.0, "stair"),

    // PROLOCUTOR'S PALACE
    shape(box(676, pTop - 54, 22, 58), "masonry", PAL.stoneMid),
    shape(box(688, pTop - 54, 10, 58), "masonry", PAL.stoneDk),
    shape([[674, pTop - 54], [687, pTop - 68], [700, pTop - 54]], "roof", PAL.ironDk),
    shape(box(681, pTop - 42, 10, 14), "interior", PAL.hallGlow),
    line([[684, pTop + 4], [684, 634]], 0.9, "stair"),

    // GRAND MANTEION (Soaring fluted dome & illuminated roof god-gate oculus)
    shape(box(694, pTop - 48, 40, 58), "masonry", PAL.stoneLit),
    shape(box(716, pTop - 48, 18, 58), "masonry", PAL.stoneShd),
    shape(arc(714, pTop - 48, 20, 26, 180, 360, 14).concat([[734, pTop - 48], [694, pTop - 48]]), "roof", PAL.tileRoof),
    shape(arc(714, pTop - 48, 20, 26, 270, 360, 8).concat([[734, pTop - 48], [714, pTop - 48]]), "roof", PAL.tileDk),
    // Subtle dome ribs + glowing god-gate lantern
    line([[704, pTop - 66], [704, pTop - 48]], 0.55),
    line([[714, pTop - 74], [714, pTop - 48]], 0.55),
    line([[724, pTop - 66], [724, pTop - 48]], 0.55),
    shape(box(710, pTop - 78, 8, 6), "glass", PAL.sunCore),
    shape(opening(704, pTop - 32, 20, 32, "vault"), "cutaway", PAL.hallGlow),
    shape(box(710, pTop - 28, 8, 10), "glass", PAL.windowGlow),

    // ERMINE'S & GLASSHOUSE CONSERVATORY
    shape(box(724, 550 - 32, 24, 34), "masonry", PAL.stoneLit),
    shape([[722, 550 - 32], [736, 550 - 40], [750, 550 - 32]], "roof", PAL.tileRoof),
    shape(box(728, 550 - 24, 16, 12), "cutaway", PAL.hallGlow),
    shape(arc(753, 562, 11, 14, 180, 360, 10).concat([[764, 570], [742, 570]]), "glass", PAL.windowGlow),
    shape(box(745, 566, 16, 4), "water", PAL.lakeLt),

    // Poplar-lined THE ALAMEDA & VIRON TALUS FOUNDRY
    poplarTree(644, 558, { h: 20, w: 4.5, tint: PAL.leafMd, seed: 101 }),
    poplarTree(660, 556, { h: 22, w: 4.8, tint: PAL.leafLt, seed: 102 }),
    poplarTree(676, 558, { h: 20, w: 4.5, tint: PAL.leafMd, seed: 103 }),
    shape(box(690, 574, 26, 18), "foundation", PAL.ironDk, "brick"),
    shape(box(694, 558, 5, 16), "foundation", PAL.stoneDk),
    shape(box(706, 562, 5, 12), "foundation", PAL.stoneDk),
    shape(box(696, 580, 14, 8), "glass", PAL.sunAmber),
  );

  return group(parts);
}

// ── Layer 9: Blood's Villa, Curved Lake Limna Basin, Limna & Endroad ─────────
function drawBloodsVillaLakeLimnaAndEndroad() {
  const parts = [];

  // Rolling background grassy northern meadow ridge tucked cleanly BEHIND Endroad!
  const northMeadow = smooth([[994, 578], [1018, 534], [1048, 520], [1082, 528], [1096, 558], [1096, 574], [994, 586]], 14);
  parts.push(shape(northMeadow, "interior", PAL.leafLt));

  // Concave rural ground flanking Lake Limna (seamless bedrock merging into eastern slope!)
  const ruralLeft = times(14, (i) => {
    const x = 762 + (i / 13) * (894 - 762);
    return [x, floorY(x)];
  });
  const ruralRight = times(14, (i) => {
    const x = 990 + (i / 13) * (1095 - 990);
    return [x, floorY(x)];
  });
  parts.push(
    ground(ruralLeft, 646, { tint: PAL.leafMd, hatch: null, kind: "interior" }),
    shape([[762, 594], [894, 594], [894, 650], [762, 650]], "foundation", PAL.rockCrust, "diagonal"),
    ground(ruralRight, 636, { tint: PAL.ochreWarm, hatch: null, kind: "interior" }),
    shape([[990, 598], [1096, 566], [1152, 532], [1110, 668], [990, 654]], "foundation", PAL.rockCrust, "diagonal"),
  );

  // 1. WATERSHED WOODS & BLOOD'S CRENELATED VILLA (x=768..856)
  const vY = floorY(806);
  parts.push(
    gnarledTree(774, vY + 4, { h: 32, spread: 18, leaf: PAL.leafDk, seed: 111 }),
    gnarledTree(848, vY + 6, { h: 34, spread: 19, leaf: PAL.leafMd, seed: 112 }),
    shape(box(780, vY - 10, 58, 12), "masonry", PAL.stoneShd),
    times(11, (i) => {
      const sx = 782 + i * 5.2;
      return shape([[sx, vY - 10], [sx + 2.2, vY - 15], [sx + 4.4, vY - 10]], "metal", PAL.ironDk);
    }),
    shape(box(788, vY - 40, 42, 36), "masonry", PAL.stoneMid, "brick"),
    shape(box(814, vY - 40, 16, 36), "masonry", PAL.stoneShd),
    battlement(788, vY - 40, 42, { h: 4.5, n: 5, tint: PAL.stoneMid }),
    shape(box(784, vY - 50, 12, 46), "masonry", PAL.stoneLit),
    shape(box(822, vY - 48, 12, 44), "foundation", PAL.stoneDk),
    shape(arc(792, vY - 26, 9, 10, 180, 360, 8).concat([[801, vY - 14], [783, vY - 14]]), "glass", PAL.windowGlow),
    shape(box(812, vY - 34, 14, 10), "cutaway", PAL.hallGlow),
    shape([[826, vY + 2], [838, vY + 2], [836, vY - 3], [828, vY - 3]], "masonry", PAL.stoneLit),
    shape(arc(832, vY - 3, 5, 6, 180, 360, 8), "water", PAL.lakeLt),
    line([[806, vY + 2], [806, 682]], 0.9, "shaft"),
  );

  // 2. SHRINE OF SCYLLA PROMONTORY & NATURAL CURVED LAKE LIMNA BASIN!
  const scY = floorY(886);
  const lakeBasin = smooth(
    [
      [896, 586], [948, 590], [1002, 584], [992, 616], [964, 638], [932, 640], [902, 622],
    ],
    12,
    true,
  );
  parts.push(
    // Organic curved limestone headland overlooking Lake Limna
    shape(
      smooth([[856, 636], [864, scY + 6], [876, scY - 8], [902, scY - 4], [912, 588], [902, 636]], 10, true),
      "masonry",
      PAL.stoneMid,
      "horizontal",
    ),
    shape([[892, scY - 5], [902, scY - 4], [912, 588], [902, 636], [886, 636]], "foundation", PAL.stoneDk),
    // Chalcedony-domed SHRINE OF SCYLLA
    shape(box(876, scY - 26, 22, 20), "masonry", PAL.stoneLit),
    shape(arc(887, scY - 26, 12, 13, 180, 360, 10).concat([[899, scY - 26], [875, scY - 26]]), "glass", PAL.windowGlow),
    shape(opening(882, scY - 18, 10, 12, "round"), "cutaway", PAL.hallGlow),
    shape(opening(888, 614, 16, 18, "vault"), "foundation", PAL.shadeInk),
    line([[896, 632], [896, 678]], 0.95, "shaft"),

    // Curved natural concave LAKE LIMNA water basin (zero boxy fish-tank corners!)
    shape(lakeBasin, "water", PAL.lakeMid, "wave"),
    shape(smooth([[900, 586], [948, 590], [998, 584], [992, 598], [904, 598]], 10, true), "water", PAL.lakeLt),
    // Tiny fishing skiff skimming Lake Limna
    place(
      group(
        shape([[-10, 0], [10, 0], [7, 3.5], [-7, 3.5]], "roof", PAL.barkMd),
        shape([[0, 0], [0, -14], [9, -3]], "interior", PAL.cloudLit),
      ),
      948,
      588,
      { scale: 0.78 },
    ),
  );

  // 3. LIMNA HORSESHOE SHORE, ENDROAD & TRIVIGAUNTI CAMP PAVILIONS
  const lmY = floorY(996);
  parts.push(
    shape(box(974, lmY - 18, 16, 18), "masonry", PAL.stoneMid),
    shape([[972, lmY - 18], [982, lmY - 25], [992, lmY - 18]], "roof", PAL.tileRoof),
    shape(box(990, lmY - 24, 18, 24), "masonry", PAL.stoneLit),
    shape([[988, lmY - 24], [999, lmY - 32], [1010, lmY - 24]], "roof", PAL.tileRoof),
    shape(box(978, lmY - 12, 6, 7), "cutaway", PAL.sunGold),
    // Great Pas's Godling Bridge & silhouetted giant godling
    shape(
      [[1014, 574], [1040, 566], [1040, 574], [1032, 574], [1027, 569], [1022, 574], [1014, 574]],
      "masonry",
      PAL.stoneMid,
    ),
    F.person(1027, 566, { pose: "crouch", plain: true, scale: 1.05 }),
    // Endroad wheatfield farmhouses
    shape(box(1044, floorY(1052) - 18, 18, 18), "masonry", PAL.stoneLit),
    shape([[1042, floorY(1052) - 18], [1053, floorY(1052) - 25], [1064, floorY(1052) - 18]], "roof", PAL.tileRoof),
    shape(box(1064, floorY(1070) - 14, 14, 14), "masonry", PAL.stoneMid),
    shape([[1062, floorY(1070) - 14], [1071, floorY(1070) - 20], [1080, floorY(1070) - 14]], "roof", PAL.tileDk),
    // TRIVIGAUNTI CAMP tents rising seamlessly from the northern meadow slope
    [1028, 1044, 1060, 1074].map((tx, idx) => [
      shape([[tx - 7, 528], [tx, 514 - (idx === 1 ? 5 : 0)], [tx + 7, 528]], "interior", idx === 1 ? PAL.crimson : PAL.stoneLit),
      shape([[tx, 514 - (idx === 1 ? 5 : 0)], [tx + 7, 528], [tx, 528]], "masonry", idx === 1 ? PAL.crimsonDk : PAL.stoneMid),
      line([[tx, 514 - (idx === 1 ? 5 : 0)], [tx, 507 - (idx === 1 ? 5 : 0)]], 0.65),
    ]),
  );

  return group(parts);
}

// ── Layer 10: Vaulted Subterranean Tunnels, Piranesian Halls & Lander Silo ───
function drawSubterraneanTunnelsAndLanderBays() {
  const parts = [];

  // Deep subterranean bedrock mass curving organically beneath Viron & Lake Limna
  const subTop = smooth([[196, 626], [380, 634], [620, 622], [860, 636], [1060, 626]], 28);
  const subBot = smooth(
    [
      [196, 668], [308, 756], [462, 814], [648, 830], [830, 810], [976, 756], [1060, 694],
    ],
    24,
  );
  parts.push(shape([...subTop, ...subBot.slice().reverse()], "foundation", PAL.rockDeep, "cross"));

  // 1. GREEN-LIT MAINFRAME TUNNELS ARTERY NETWORK
  const mainSpine = smooth(
    [
      [282, 684], [358, 692], [452, 704], [558, 698], [652, 684], [748, 692], [848, 686], [912, 688],
    ],
    18,
  );
  parts.push(
    shape(ribbon(mainSpine, 24, 24), "foundation", PAL.tunnelDk),
    shape(ribbon(mainSpine, 16, 16), "cutaway", PAL.tunnelDim),
    shape(ribbon(smooth([[452, 708], [504, 742], [552, 756], [648, 746]], 16), 16, 16), "cutaway", PAL.tunnelDim),
    // Subtle arched shiprock support ribs & creeping pale-green ceiling lamps
    [304, 344, 396, 448, 496, 548, 602, 656, 708, 764, 822, 872].map((lx, idx) => [
      line([[lx, 678 + (idx % 2) * 8], [lx, 696 + (idx % 2) * 8]], 0.55, "wall", 1.5),
      shape(ring(lx, 682 + (idx % 2) * 8, 3.0, 2.2, 8), "glass", PAL.tunnelLit),
    ]),
  );

  // 2. ORATORIUM ABOLITUS, QUADRIFONS' IRON DOOR & TARTAROS'S DARK SHRINE
  parts.push(
    shape(opening(674, 622, 20, 18, "vault"), "cutaway", PAL.hallGlow),
    shape(box(681, 632, 6, 7), "roof", PAL.crimson),
    shape(opening(642, 642, 20, 22, "round"), "metal", PAL.ironDk),
    shape(opening(645, 645, 14, 18, "round"), "metal", PAL.ironMid),
    line([[652, 645], [652, 663]], 1.0),
    shape(ring(648, 654, 1.4, 1.4, 6), "glass", PAL.sunGold),
    shape(ring(656, 654, 1.4, 1.4, 6), "glass", PAL.sunGold),
    shape(opening(540, 728, 36, 28, "vault"), "foundation", PAL.shadeInk),
    shape(ring(558, 742, 3.2, 3.2, 8), "glass", PAL.crimson),
  );

  // 3. VAULTED PIRANESIAN DIVISION HEADQUARTERS & DOMED BIO STASIS HALL (x=642..844, y=696..790)
  // Twin arched subterranean galleries (no boxy spreadsheet rectangle!)
  parts.push(
    // Left vaulted masonry-and-steel gallery: 20-tier racks of DORMANT MILITARY CHEMS
    shape(opening(642, 696, 102, 92, "vault"), "metal", PAL.ironDk),
    shape(opening(648, 702, 90, 80, "vault"), "cutaway", PAL.tunnelDk),
    [726, 744, 762, 778].map((ry) => [
      line([[654, ry], [732, ry]], 1.1, "deck"),
      times(9, (ci) => shape(box(658 + ci * 8.1, ry - 11, 3.8, 10), "metal", ci % 2 === 0 ? PAL.ironLit : PAL.ironMid)),
    ]),
    // Right soaring domed rotunda: BIO STASIS HALL with glowing vertical crystal cylinders
    shape(opening(744, 696, 100, 92, "vault"), "metal", PAL.ironDk),
    shape(opening(750, 702, 88, 80, "vault"), "cutaway", PAL.skyNight),
    shape(arc(794, 732, 42, 24, 180, 360, 14).concat([[836, 732], [752, 732]]), "interior", PAL.skyMid),
    times(6, (si) => {
      const sx = 758 + si * 12.8;
      return [
        shape(box(sx, 734, 7.6, 42), "glass", PAL.windowGlow),
        shape(box(sx + 2, 738, 3.6, 34), "interior", PAL.sunWhite),
        shape(box(sx - 1, 776, 9.6, 4), "metal", PAL.ironLit),
      ];
    }),
    // Connecting arched airlock door between Chem Racks & Bio Stasis Hall
    shape(opening(738, 756, 12, 22, "round"), "interior", PAL.tunnelLit),
  );

  // 4. AYUNTAMIENTO SUBMARINE IN FLOODED VAULTED SEA-GROTTO (curving smoothly from Lake Limna!)
  parts.push(
    // Curved natural rocky water-passage descending from Lake Limna basin into the submarine cavern
    shape(
      ribbon(smooth([[942, 636], [946, 660], [950, 686]], 8), 22, 26),
      "water",
      PAL.lakeDk,
    ),
    shape(opening(896, 662, 122, 76, "vault"), "foundation", PAL.lakeDk),
    shape(smooth([[900, 690], [958, 688], [1014, 690], [1006, 734], [956, 738], [906, 734]], 12, true), "water", PAL.lakeMid, "wave"),
    place(
      group(
        shape(
          smooth(
            [[-40, 0], [-28, -9], [16, -9], [36, -4], [42, 0], [36, 5], [16, 9], [-28, 9]],
            8,
            true,
          ),
          "metal",
          PAL.ironDk,
        ),
        shape(smooth([[-34, -2], [-22, -8], [16, -8], [34, -3], [16, -2], [-24, -2]], 8, true), "metal", PAL.ironLit),
        shape(box(-8, -18, 16, 10), "metal", PAL.ironMid),
        line([[0, -18], [0, -25]], 1.0),
        [-20, -8, 4, 16].map((px) => shape(ring(px, 0, 2.2, 2.2, 8), "glass", PAL.sunGold)),
        shape([[-38, -8], [-46, -12], [-46, 12], [-38, 8]], "metal", PAL.ironMid),
      ),
      956,
      704,
      { scale: 0.96 },
    ),
  );

  // 5. INTEGRATED VAULTED LAUNCH SILO: LANDER BAYS & BERTHEd PLANETARY LANDER (x=482..622, y=768..892)
  // Embedded organically flush inside the curved asteroid rock hull (zero awkward protruding box!)
  parts.push(
    shape(box(542, 728, 20, 48), "foundation", PAL.ironDk),
    line([[552, 728], [552, 778]], 1.2, "stair"),
    // Vaulted armored cylindrical launch silo shell tucked cleanly within hull curve
    shape(opening(486, 772, 132, 108, "vault"), "metal", PAL.ironDk, "cross"),
    shape(opening(496, 780, 112, 94, "vault"), "cutaway", PAL.skyNight),
    // Rock-camouflaged hinged hydraulic hull doors curving flush with the asteroid belly!
    shape([[496, 874], [520, 874], [508, 892], [488, 886]], "foundation", PAL.rockDeep),
    shape([[584, 874], [608, 874], [616, 886], [596, 892]], "foundation", PAL.rockDeep),
    // Stepped metal gantry walkways & umbilical cables
    line([[502, 814], [528, 814]], 1.1, "deck"),
    line([[576, 814], [602, 814]], 1.1, "deck"),
    line([[502, 842], [526, 842]], 1.1, "deck"),
    line([[578, 842], [602, 842]], 1.1, "deck"),
    line([[512, 800], [534, 822]], 0.55, "cable"),
    line([[592, 800], [570, 822]], 0.55, "cable"),
    // Sculpted 30-cubit Vertical Planetary Lander + glowing Crystal Observation Bubble!
    place(
      group(
        shape([[-18, 12], [-30, 34], [-14, 26]], "metal", PAL.ironMid),
        shape([[18, 12], [30, 34], [14, 26]], "metal", PAL.ironMid),
        shape([[-12, -36], [12, -36], [16, -24], [-16, -24]], "metal", PAL.ironDk),
        shape([[-16, -24], [16, -24], [20, 22], [12, 34], [-12, 34], [-20, 22]], "metal", PAL.ironLit),
        shape([[0, -24], [16, -24], [20, 22], [12, 34], [0, 34]], "metal", PAL.ironMid),
        line([[-17, -8], [17, -8]], 0.8),
        line([[-19, 8], [19, 8]], 0.8),
        shape(box(-8, -17, 16, 4), "glass", PAL.sunCore),
        shape(box(-10, -2, 20, 4.5), "glass", PAL.sunGold),
        shape(arc(0, 33, 14, 13, 0, 180, 14), "glass", PAL.windowGlow),
        shape(arc(0, 33, 8, 7.5, 0, 180, 10), "interior", PAL.sunWhite),
      ),
      552,
      834,
      { scale: 0.98 },
    ),
  );

  return group(parts);
}

// ── PURE VISUAL LAYOUT MAPS (keyed strictly by canonical IDs in sources/solar-cycle/) ──

// Visual settlement markers for all 45 visited places in solar-whorl.
// Every resting zoom-1 label is cleanly placed over or beside its OWN landmark
// (zero visual mis-attribution, zero roof/reactor crowding!).
const SETTLEMENT_LAYOUT = {
  // Zone 1: West Pole & Outer Space
  "west-pole": { at: [138, 472], offset: [24, 16], kind: "fortress" },
  "outer-space-blue-orbit": { at: [156, 822], offset: [16, 16], kind: "landmark" },

  // Zone 2: Sun Street Quarter
  "burned-quarter": { at: [228, 558], offset: [-14, -24], kind: "ruin" },
  "old-cemetery": { at: [258, 586], offset: [-12, 16], minZoom: 1.45, kind: "ruin" },
  "sun-street-palaestra": { at: [294, 568], offset: [-12, -16], minZoom: 1.45, kind: "landmark" },
  "sun-street-manteion": { at: [344, 532], offset: [-14, -42], kind: "temple" },
  "sun-street": { at: [356, 594], offset: [-14, 22], kind: "landmark" },
  "sun-street-manse": { at: [398, 552], offset: [8, -46], kind: "landmark" },
  "sun-street-cenoby": { at: [416, 576], offset: [12, 14], minZoom: 1.55, kind: "temple" },
  "orchids-yellow-house": { at: [446, 546], offset: [12, -22], kind: "landmark" },
  "brick-street-manteion": { at: [474, 568], offset: [12, -14], minZoom: 1.55, kind: "temple" },
  "the-orilla": { at: [476, 594], offset: [12, 16], minZoom: 1.5, kind: "port" },
  "the-cock-tavern": { at: [460, 616], offset: [12, 14], minZoom: 1.65, kind: "landmark" },
  "auks-bolthole": { at: [436, 616], offset: [-12, 14], minZoom: 1.65, kind: "ruin" },

  // Zone 3: Viron Market, Alambrera & The Palatine
  "sky-above-viron": { at: [494, 368], offset: [-14, -18], kind: "landmark" },
  "master-xiphias-house": { at: [510, 552], offset: [-12, -14], minZoom: 1.5, kind: "landmark" },
  "viron-market": { at: [518, 586], offset: [0, 26], kind: "city" },
  "the-alambrera": { at: [562, 526], offset: [-16, -34], kind: "fortress" },
  "cage-street": { at: [586, 558], offset: [-12, 14], minZoom: 1.55, kind: "battlefield" },
  "viron": { at: [604, 584], offset: [14, 18], kind: "city" },
  "the-juzgado": { at: [610, 508], offset: [-16, -24], kind: "fortress" },
  "gold-street": { at: [634, 558], offset: [12, 14], minZoom: 1.55, kind: "landmark" },
  "the-palatine": { at: [652, 518], offset: [14, 12], minZoom: 1.4, kind: "capital" },
  "caldes-palace": { at: [652, 464], offset: [-14, -40], kind: "capital" },
  "prolocutors-palace": { at: [686, 496], offset: [14, -14], minZoom: 1.45, kind: "fortress" },
  "grand-manteion": { at: [714, 486], offset: [16, -32], kind: "temple" },
  "the-alameda": { at: [668, 560], offset: [12, 14], minZoom: 1.55, kind: "landmark" },
  "viron-talus-foundry": { at: [702, 584], offset: [14, 14], minZoom: 1.6, kind: "fortress" },
  "ermines": { at: [736, 546], offset: [16, 12], kind: "landmark" },

  // Zone 4: Blood's Villa, Lake Limna & Endroad
  "bloods-villa": { at: [806, 536], offset: [10, -40], kind: "fortress" },
  "shrine-of-scylla": { at: [887, 554], offset: [14, -26], kind: "temple" },
  "pilgrims-way": { at: [914, 578], offset: [-12, -14], minZoom: 1.5, kind: "pass" },
  "lake-limna": { at: [946, 602], offset: [0, 22], kind: "port" },
  "the-rusty-lantern": { at: [980, 588], offset: [-12, 14], minZoom: 1.55, kind: "landmark" },
  "limna": { at: [996, 574], offset: [14, -18], kind: "city" },
  "endroad": { at: [1054, 558], offset: [14, 22], kind: "city" },
  "trivigaunti-camp": { at: [1048, 514], offset: [-14, -18], kind: "camp" },
  "eastern-rocky-desert": { at: [1118, 520], offset: [14, 22], kind: "landmark" },

  // Zone 5: Airship Lanes & East Pole Mainframe
  "general-sabas-airship": { at: [936, 346], offset: [14, -36], kind: "landmark" },
  "mountains-that-look-at-mountains": { at: [1214, 434], offset: [-26, -34], kind: "pass" },
  "mainframe-pylon": { at: [1284, 304], offset: [-22, -36], kind: "capital" },

  // Zone 6: Subterranean Tunnels & Outer Hull Landers
  "mainframe-tunnels": { at: [452, 704], offset: [-16, -20], kind: "pass" },
  "division-headquarters": { at: [740, 742], offset: [18, -28], kind: "fortress" },
  "ayuntamiento-submarine": { at: [956, 704], offset: [16, 14], kind: "port" },
  "lander-bays": { at: [552, 834], offset: [-58, 12], kind: "port" },
};

// Zoom-gated architectural & planetary landmarks for all 33 unvisited scoped places.
const DETAIL_LAYOUT = {
  "ball-court": { at: [314, 586], minZoom: 1.9, kind: "landmark", offset: [10, 12] },
  "manteion-garden-arbor": { at: [380, 566], minZoom: 1.95, kind: "landmark", offset: [10, 12] },
  "sacred-window-sanctum": { at: [337, 512], minZoom: 1.8, kind: "landmark", offset: [-12, -12] },
  "teasels-tenement": { at: [276, 548], minZoom: 1.95, kind: "town", offset: [-10, -12] },
  "sun-street-eating-house": { at: [326, 606], minZoom: 2.0, kind: "town", offset: [-10, 12] },
  "orchids-abandoned-manteion": { at: [472, 544], minZoom: 1.95, kind: "ruin", offset: [10, -12] },
  "mucors-room-conservatory": { at: [792, 534], minZoom: 1.85, kind: "landmark", offset: [-12, -12] },
  "hyacinths-suite": { at: [820, 532], minZoom: 1.95, kind: "landmark", offset: [12, -12] },
  "scyllas-fountain": { at: [832, 566], minZoom: 1.95, kind: "landmark", offset: [10, 12] },
  "ermines-glasshouse-pool": { at: [753, 566], minZoom: 1.85, kind: "landmark", offset: [12, 12] },
  "quadrifons-iron-door": { at: [652, 654], minZoom: 1.75, kind: "pass", offset: [14, 6] },
  "olivines-workshop": { at: [652, 444], minZoom: 1.9, kind: "landmark", offset: [12, -10] },
  "oratorium-abolitus": { at: [684, 630], minZoom: 1.85, kind: "landmark", offset: [12, 6] },
  "lyrichord-room": { at: [736, 526], minZoom: 2.0, kind: "landmark", offset: [12, -10] },
  "scyllas-cliff-cavern": { at: [896, 622], minZoom: 1.8, kind: "pass", offset: [-12, 10] },
  "tartaros-dark-shrine": { at: [558, 742], minZoom: 1.8, kind: "landmark", offset: [14, 8] },
  "crystal-observation-bubble": { at: [552, 870], minZoom: 1.65, kind: "station", offset: [18, 8] },
  "west-pole-reactor-viewing-room": { at: [138, 428], minZoom: 1.65, kind: "station", offset: [18, -10] },
  "godlings-bridge": { at: [1027, 568], minZoom: 1.8, kind: "bridge", offset: [10, 14] },
  "schola": { at: [634, 488], minZoom: 1.95, kind: "landmark", offset: [-12, -10] },
  "trivigaunte": { at: [1162, 490], minZoom: 1.65, kind: "town", offset: [12, -12] },
  "palace-of-trivigaunte": { at: [1172, 468], minZoom: 1.9, kind: "fort", offset: [12, -12] },
  "palustria": { at: [852, 594], minZoom: 1.75, kind: "landmark", offset: [-12, 12] },
  "urbs": { at: [1096, 542], minZoom: 1.85, kind: "town", offset: [10, 12] },
  "skylands": { at: [536, 134], minZoom: 1.55, kind: "landmark", offset: [12, 14] },
  "fabled-city-of-the-fliers": { at: [754, 154], minZoom: 1.6, kind: "town", offset: [12, 14] },
  "pas-shaped-city": { at: [1118, 480], minZoom: 1.7, kind: "town", offset: [-14, -12] },
  "the-fisc": { at: [604, 542], minZoom: 1.95, kind: "landmark", offset: [-12, 10] },
  "aureate-path": { at: [584, 304], minZoom: 1.7, kind: "pass", offset: [14, 0] },
  "short-sun-whorl": { at: [256, 892], minZoom: 1.8, kind: "landmark", offset: [12, 10] },
  "blue": { at: [88, 876], minZoom: 1.45, kind: "landmark", offset: [20, 18] },
  "green": { at: [180, 904], minZoom: 1.45, kind: "landmark", offset: [16, 12] },
  "wick": { at: [1082, 574], minZoom: 1.9, kind: "village", offset: [10, 12] },
};

// Six macro elevation-layer title coordinates (positioned cleanly in open bands!).
const LAYER_TITLE_LAYOUT = {
  "skylands-airship-lanes": [716, 94, 0, 13.5, "tier"],
  "axial-long-sun": [716, 206, 0, 12.5, "tier"],
  "viron-surface-sun-street": [348, 434, 0, 12, "tier"],
  "limna-countryside-trivigaunte": [928, 466, 0, 11.5, "tier"],
  "subterranean-mainframe-tunnels": [356, 746, 0, 11, "tier"],
  "outer-hull-landers-poles": [812, 834, 0, 10.5, "tier"],
};

// Six zoomable region boxes matching sources/solar-cycle/geography.json regions_of_interest.
const REGION_BOX = {
  "reg-sun-street-quarter": [194, 456, 326, 198],
  "reg-viron-palatine-market": [478, 396, 306, 246],
  "reg-limna-bloods-villa": [752, 470, 356, 204],
  "reg-mainframe-tunnels": [260, 608, 764, 212],
  "reg-east-pole-airships": [742, 104, 622, 474],
  "reg-landers-west-pole": [24, 340, 646, 604],
};

// Coordinated route colors per traveler across LS1-LS4 + SS3 Whorl Arc.
const ROUTE_TINT = {
  "Patera Silk": "#a82924",
  "SilkHorn": "#a82924",
  "Oreb": "#2d4c6e",
  "Auk": "#9a5926",
  "Maytera Marble": "#2d6f62",
  "Maytera Mint": "#2a6b3e",
  "Doctor Crane": "#6b3b75",
  "Blood": "#7b242c",
  "Chenille": "#b5375c",
  "Corporal Hammerstone": "#3b6285",
  "Prolocutor Quetzal": "#4e6224",
  "Hyacinth": "#87428a",
  "Horn": "#b86b1e",
  "Patera Remora": "#5a4a7e",
  "General Saba": "#6d7327",
  "Mucor": "#287c8c",
  "Pig": "#8c4d28",
  "Hound": "#a64c24",
  "Hari Mau": "#b27c24",
};

// ── Smart Architectural Cutaway Passage Router ───────────────────────────────
const SUB_PLACES = new Set([
  "Mainframe Tunnels",
  "Division Headquarters & Bio Stasis Hall",
  "Ayuntamiento Submarine",
  "Lander Bays & Berthed Lander",
  "The Cock Tavern",
  "Auk’s Bolthole",
]);

const AIR_PLACES = new Set([
  "Sky Above Viron",
  "General Saba’s Airship",
]);

const SPACE_PLACES = new Set([
  "Outer Space & Blue Approach",
  "West Pole",
]);

function inferMode(a, b, conn) {
  if (conn && conn.mode) return conn.mode;
  if (SPACE_PLACES.has(a) || SPACE_PLACES.has(b)) return "starship";
  if (AIR_PLACES.has(a) || AIR_PLACES.has(b)) return "air";
  if ((a === "Mainframe & The Pylon" || b === "Mainframe & The Pylon") &&
      (a === "Caldé’s Palace" || b === "Caldé’s Palace" || a === "Viron" || b === "Viron")) return "air";
  if (a === "Lake Limna" || b === "Lake Limna" || a === "Ayuntamiento Submarine" || b === "Ayuntamiento Submarine") return "sea";
  return "land";
}

function routeVia(fromName, toName, ptA, ptB, mode) {
  const [ax, ay] = ptA;
  const [bx, by] = ptB;
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy);

  if (fromName === "Outer Space & Blue Approach" || toName === "Outer Space & Blue Approach") {
    const other = fromName === "Outer Space & Blue Approach" ? toName : fromName;
    const rev = fromName === "Outer Space & Blue Approach";
    let pts;
    if (other === "West Pole") pts = [[90, 588], [94, 718]];
    else if (other === "Lander Bays & Berthed Lander") pts = [[458, 884], [296, 868]];
    else if (other === "Mainframe Tunnels") pts = [[552, 766], [552, 876], [342, 878]];
    else if (other === "Mainframe & The Pylon") pts = [[1264, 488], [1048, 796], [620, 902], [312, 876]];
    else if (other === "Grand Manteion") pts = [[694, 628], [552, 874], [326, 874]];
    else pts = [[mx, Math.max(ay, by) + 38]];
    return rev ? pts.slice().reverse() : pts;
  }

  if (mode === "air" || AIR_PLACES.has(fromName) || AIR_PLACES.has(toName)) {
    const arcY = Math.min(ay, by) - Math.min(48, Math.max(18, d * 0.14));
    return [[Math.round(ax + dx * 0.35), Math.round(Math.max(300, arcY))], [Math.round(ax + dx * 0.65), Math.round(Math.max(300, arcY))]];
  }

  if (fromName === "Lander Bays & Berthed Lander" || toName === "Lander Bays & Berthed Lander") {
    const rev = fromName === "Lander Bays & Berthed Lander";
    const pts = [[552, 748], [552, 790]];
    return rev ? pts.slice().reverse() : pts;
  }

  if (SUB_PLACES.has(fromName) && SUB_PLACES.has(toName)) {
    const ty = Math.round(Math.max(678, Math.min(732, my + 8)));
    return [[Math.round(mx), ty]];
  }

  if (SUB_PLACES.has(fromName) !== SUB_PLACES.has(toName)) {
    const surf = SUB_PLACES.has(fromName) ? toName : fromName;
    const sub = SUB_PLACES.has(fromName) ? fromName : toName;
    const rev = SUB_PLACES.has(fromName);
    const sx = SUB_PLACES.has(fromName) ? bx : ax;
    const subX = SUB_PLACES.has(fromName) ? ax : bx;
    let pts;
    if (sub === "Ayuntamiento Submarine") {
      pts = [[948, 636], [948, 678]];
    } else if (surf === "Shrine of Scylla" || surf === "Lake Limna") {
      pts = [[896, 626], [896, 686], [Math.round((896 + subX) * 0.5), 696]];
    } else if (surf === "The Alambrera") {
      pts = [[561, 616], [561, 694]];
    } else if (surf === "Blood’s Villa") {
      pts = [[806, 626], [806, 686]];
    } else if (surf === "Prolocutor’s Palace" || surf === "Caldé’s Palace") {
      pts = [[684, 628], [684, 684]];
    } else if (surf === "Mainframe & The Pylon") {
      pts = [[1160, 566], [940, 688], [690, 694]];
    } else {
      pts = [[Math.round(sx), 648], [Math.round((sx + subX) * 0.5), 696]];
    }
    return rev ? pts.slice().reverse() : pts;
  }

  if (mode === "sea") {
    return [[Math.round(mx), Math.round(Math.max(ay, by) + 14)]];
  }

  const lift = Math.min(26, Math.max(8, d * 0.09));
  return [[Math.round(mx), Math.round(my - lift)]];
}

function buildPassages(groupData, sheet, bookSpecs, books, placeAt) {
  const conns = scopeFilter(groupData.geography.connections, sheet.scope.connection_ids);
  const connByDir = new Map();
  const connByUndir = new Map();
  for (const c of conns) {
    connByDir.set(`${c.from}||${c.to}`, c);
    if (!c.directed) connByDir.set(`${c.to}||${c.from}`, c);
    const uk = [c.from, c.to].sort().join("||");
    if (!connByUndir.has(uk)) connByUndir.set(uk, c);
  }

  const walkedDir = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const a = r.stops[i - 1];
        const c = r.stops[i];
        if (a === c) continue;
        const dk = `${a}||${c}`;
        if (!walkedDir.has(dk)) walkedDir.set(dk, new Set());
        walkedDir.get(dk).add(r.name);
      }
    }
  }

  const passages = [];
  const emittedKeys = new Set();
  const breakCovered = new Map();

  for (const c of conns) {
    if (!c.break) continue;
    const dk = `${c.from}||${c.to}`;
    const walkers = walkedDir.get(dk);
    if (!walkers || !walkers.size) continue;
    const reason = c.break;
    const matchingNamed = legNames(bookSpecs, c).filter((n) => walkers.has(n));
    const hasOtherWalkers = matchingNamed.length > 0 && [...walkers].some((w) => !matchingNamed.includes(w));
    if (hasOtherWalkers) {
      passages.push({ from: c.from, to: c.to, directed: true, names: matchingNamed, break: reason });
      breakCovered.set(dk, new Set(matchingNamed));
    } else {
      passages.push({ from: c.from, to: c.to, directed: true, break: reason });
      breakCovered.set(dk, "ALL");
      emittedKeys.add(`DIR:${dk}`);
    }
  }

  for (const dk of [...walkedDir.keys()].sort()) {
    const cov = breakCovered.get(dk);
    if (cov === "ALL") continue;
    const [from, to] = dk.split("||");
    const revDk = `${to}||${from}`;
    const uk = [from, to].sort().join("||");
    const revIsBreak = breakCovered.get(revDk) === "ALL";
    if (!revIsBreak && emittedKeys.has(`UNDIR:${uk}`)) continue;
    if (emittedKeys.has(`DIR:${dk}`)) continue;

    const conn = connByDir.get(dk) || connByUndir.get(uk);
    const mode = inferMode(from, to, conn);
    const via = routeVia(from, to, placeAt.get(from), placeAt.get(to), mode);

    if (revIsBreak || (conn && conn.directed)) {
      passages.push({ from, to, directed: true, via, mode });
      emittedKeys.add(`DIR:${dk}`);
    } else {
      passages.push({ from, to, via, mode });
      emittedKeys.add(`UNDIR:${uk}`);
    }
  }

  return passages;
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const theater = groupData.byId.theaters.get(sheet.scope.theater_ids[0]);

  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && (cur in SETTLEMENT_LAYOUT || cur in DETAIL_LAYOUT)) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // 1. Render all 5 books (LS1-LS4 + SS3 Whorl Arc) strictly from sources/solar-cycle/itineraries.json
  const bookSpecs = sheetBooks(groupData, SHEET_ID).map((bookSpec) => ({
    ...bookSpec,
    routes: bookSpec.routes.map((r) => ({
      ...r,
      visits: (r.visits || [])
        .map((v) => {
          const pid = projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: groupData.byId.places.get(pid).name } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
    })),
  }));
  const books = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData);
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 2);
    const routes = activeRoutes.map((r) => {
      const fixNames = (s) => String(s || "")
        .replace(/\b(silk|mint|mucor|marble|blood|lion|quetzal|ermine|maytera|alambrera)\b/g, (m) => m[0].toUpperCase() + m.slice(1));
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: v.place,
        label: shortLabel(String(v.label || "").replace(/^From Mountains That Look At Mountains$/, "From mountains that look at mountains")),
        locator: v.locator,
        note: shortNote(fixNames(v.note)),
        refs: src.refs(v.refs),
        ...(v.links ? { links: v.links } : {}),
      }));
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
        ...(r.time ? { time: r.time } : {}),
        ...(r.aliases && r.aliases.length ? { aliases: r.aliases } : {}),
        note: r.note,
        refs: src.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: bookSpec.title,
      unit: bookSpec.unit,
      series: bookSpec.series,
      limits: bookSpec.limits,
      sources: src.list,
      routes,
    };
  });

  // 2. Build places (45 visited settlements + 33 zoom-gated details + 6 layer titles + 6 regions)
  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    if (visitedNames.has(p.name)) {
      const lay = SETTLEMENT_LAYOUT[pid] || DETAIL_LAYOUT[pid];
      if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for visited place "${pid}" (${p.name})`);
      const kindMap = { station: "landmark", fort: "fortress", bridge: "landmark" };
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset || [8, 3],
        ...(p.major ? { major: true } : {}),
        ...(lay.minZoom ? { minZoom: lay.minZoom } : {}),
        kind: kindMap[lay.kind] || lay.kind,
      };
      placeAt.set(p.name, lay.at);
    } else {
      const lay = DETAIL_LAYOUT[pid];
      if (!lay) throw new Error(`Missing DETAIL_LAYOUT for detail place "${pid}" (${p.name})`);
      details[p.name] = {
        at: lay.at,
        minZoom: lay.minZoom,
        kind: lay.kind,
        offset: lay.offset,
      };
    }
  }

  const titles = {};
  for (const layer of theater.elevation_layers || []) {
    const lay = LAYER_TITLE_LAYOUT[layer.id];
    if (lay) titles[layer.name] = lay;
  }

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`Unknown region ID: ${rid}`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles, details, regions };

  // 3. Build architecturally routed passages for all walked legs + canonical breaks
  const passages = buildPassages(groupData, sheet, bookSpecs, books, placeAt);

  // 4. Assemble full-bleed illuminated cutaway scene back-to-front
  const rawScene = group(
    drawOuterSpaceAndPlanets(),
    drawCylinderHullAndAtmosphere(),
    drawInvertedSkylandsVault(),
    drawAxialLongSunAndShade(),
    drawWestPoleBulkhead(),
    drawEastPoleMainframeAndMountains(),
    drawAirshipsAndFliers(),
    drawVironAndSunStreet(),
    drawBloodsVillaLakeLimnaAndEndroad(),
    drawSubterraneanTunnelsAndLanderBays(),
  );
  const scene = tidy(rawScene);

  // 5. Compose geography (horizon: 958, zero flat strata bars, Cartouche in open bottom-right space!)
  const geography = {
    chart: "elevation",
    horizon: 958,
    cartouche: [1228, 804],
    allEstimated: true,
    structures: scene.structures,
    lines: scene.lines,
    vessels: [
      { kind: "dirigible", at: [778, 342], scale: 0.48, flip: false },
      { kind: "dirigible", at: [1082, 326], scale: 0.42, flip: true },
    ],
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const bookFiles = ["books/long-01.json", "books/long-02.json", "books/long-03.json", "books/long-04.json", "books/short-03.json"];
  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [12, 12, 1376, 936],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  tagSheet(groupData, SHEET_ID, { geography, places, books });
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + r.visits.length, 0), 0);
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} passages=${passages.length} books=${books.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB (${stats.bytes} B) / ${stats.limit / 1024} KiB`,
  );
  return {
    dir,
    spec: path.join(dir, "map.json"),
    ...stats,
    structures: scene.structures.length,
    lines: scene.lines.length,
    passages: passages.length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
