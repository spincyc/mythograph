// Outer cosmos, sculpted crescent Blue & Green, seamless cratered asteroid rock hull,
// chiaroscuro cylindrical atmosphere, inverted overhead Skylands, incandescent axial
// Long Sun & rotating shade, and tucked Darkday tour overlay for solar-whorl (standard: 3).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, place, smooth, rough, ribbon, ring, arc, times, dice, shade, shape, line } = K;
const { facet, shadow, glow, pen, strokes, joined, diamond } = P;

// Six cohesive dark-ground chiaroscuro pigment families harmonized across
// Folio (parchment), Blueprint (relief), and Ink (crisp luminance hierarchy).
const PAL = {
  // 1. Deep Cosmic Void & Nocturnal Cylinder Sky (rich indigo-slate so ivory type reads everywhere!)
  voidAbyss: "#080d18",
  voidMid: "#0f1729",
  voidGlow: "#18253e",
  skyNight: "#121d30",
  skyMid: "#1c2e48",
  skyWarm: "#284060",
  skyHaze: "#365170",
  cloudLit: "#d8d1be",
  cloudShd: "#485d75",

  // 2. Axial Long Sun & Rotating Shade
  sunWhite: "#fffce8",
  sunCore: "#fde38b",
  sunGold: "#e9ae40",
  sunAmber: "#c47120",
  shadeInk: "#090e17",

  // 3. Shiprock Limestone, Viron Ochre & Red-Clay Roofs
  stoneLit: "#ebd9b7",
  stoneMid: "#c7b089",
  stoneShd: "#8c785f",
  stoneDk: "#54483d",
  tileRoof: "#b65735",
  tileDk: "#76331e",
  hallGlow: "#f9e7b6",
  ochreWarm: "#dfa852",

  // 4. Lake Limna, Watershed Foliage & Colony Worlds Blue/Green
  lakeAbyss: "#102d3d",
  lakeDk: "#1b485e",
  lakeMid: "#2c6f86",
  lakeLt: "#5ca6ba",
  leafDk: "#213a28",
  leafMd: "#395c3e",
  leafLt: "#6a8e56",
  barkDk: "#322218",
  barkMd: "#523927",

  // 5. Subterranean Asteroid Rock, Mainframe Emerald & Hull Iron
  rockCrust: "#44362c",
  rockDeep: "#2c221c",
  rockAbyss: "#191411",
  tunnelBright: "#96d898",
  tunnelLit: "#5fa06e",
  tunnelDim: "#2e4d3c",
  tunnelDk: "#182820",
  ironLit: "#9aa8b6",
  ironMid: "#647484",
  ironDk: "#34414e",

  // 6. Sacred Window Cyan & Crimson Accents
  crimson: "#c23b2e",
  crimsonDk: "#7a1f19",
  windowGlow: "#8ce0e8",
  windowMid: "#4a94a6",
};

const SUN_Y = 262;
const DARKDAY_STOPS = ["whorl-ss3/darkday", "whorl-ss3/viron", "whorl-ss3/westpole"];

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

// Smooth asteroid rock capsule with gently sloped polar curves (zero vertical cuts!)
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

// Soft layered glow pool (unique starting phase & vertex count per call so light diffuses
// naturally and every pool has its own outline).
let _poolSeq = 0;
function softPool(x, y, rx, ry, tint, layers = 3, seed = 1) {
  const id = ++_poolSeq;
  const nBase = 11 + ((seed + id) % 5);
  return group(
    times(layers, (i) => {
      const k = 1 - (i * 0.28);
      const phase = ((id * 29 + seed * 13 + i * 17) % 340) + 5;
      const pts = arc(x + ((seed + i) % 3) - 1, y, rx * k, ry * k, phase, phase + 360, nBase + i).slice(0, nBase + i);
      return glow(pts, tint);
    }),
  );
}

// Soft translucent mist bank (no hard flat white bar!).
function mistWisp(x, y, w, h, tint = PAL.cloudLit, seed = 7) {
  const rnd = dice(seed);
  const pts = times(7, (i) => {
    const t = i / 6;
    return [x + w * t, y - Math.sin(t * Math.PI) * h * rnd(0.7, 1.15)];
  });
  const s = smooth(pts, 18);
  const widths = s.map((_, i) => Math.max(1.2, h * 0.9 * Math.sin((Math.PI * i) / (s.length - 1)) ** 0.7));
  return group(
    glow(P.limb(s, widths), tint),
    glow(P.limb(s.map(([px, py]) => [px, py - h * 0.16]), widths.map((v) => v * 0.56)), tint),
  );
}

function rockCrater(x, y, rx, ry, rot = 0, seed = 1) {
  const n = 9 + (seed % 3);
  return group(
    place(facet(rough(ring(0, 0, rx, ry, n), { amp: 0.9, seed, levels: 1 }), PAL.rockAbyss, true), x, y, { turn: rot }),
    place(
      facet(
        [
          ...arc(0, 0, rx * 0.8, ry * 0.76, 195, 345, 5),
          ...arc(0, ry * 0.16, rx * 0.6, ry * 0.46, 345, 195, 5),
        ],
        PAL.stoneDk,
        false,
      ),
      x,
      y,
      { turn: rot },
    ),
  );
}

// Layer 1: Deep cosmic void, sculpted luminous crescent Blue & shadowed Green.
function drawOuterSpaceAndPlanets() {
  _poolSeq = 0;
  const parts = [];
  const rnd = dice(42);

  // Full-bleed nocturnal obsidian cosmos
  parts.push(
    facet(K.box(0, 0, 1400, 960), PAL.voidAbyss, false),
    glow(smooth([[0, 0], [520, 0], [340, 260], [0, 420]], 44, true), PAL.voidGlow),
    glow(smooth([[940, 960], [1400, 560], [1400, 960]], 44, true), PAL.voidGlow),
    glow(smooth([[0, 620], [320, 740], [420, 960], [0, 960]], 44, true), PAL.voidGlow),
  );

  // Batched multicolored starfield (white, sun-gold, pale cyan)
  const wStars = [], gStars = [], cStars = [];
  const scatter = [
    [34, 42, 2.8, "w"], [76, 70, 2.0, "c"], [126, 36, 2.5, "g"], [184, 62, 1.9, "w"],
    [48, 122, 2.4, "g"], [104, 146, 2.0, "c"], [38, 196, 2.7, "w"], [156, 100, 2.1, "g"],
    [244, 40, 2.2, "c"], [308, 30, 1.9, "w"], [64, 254, 2.2, "g"], [30, 290, 1.7, "c"],
    [94, 208, 1.6, "w"], [196, 94, 1.6, "g"], [32, 86, 1.7, "w"],
    [1148, 36, 2.3, "w"], [1216, 52, 2.9, "g"], [1278, 38, 2.1, "c"], [1344, 72, 2.7, "w"],
    [1308, 122, 2.0, "g"], [1362, 152, 2.3, "c"], [1256, 92, 1.8, "w"], [1358, 224, 2.2, "g"],
    [1324, 186, 1.7, "c"], [1186, 70, 1.6, "g"], [1370, 106, 1.8, "w"], [1086, 28, 1.9, "g"],
    [28, 560, 2.0, "w"], [42, 634, 2.5, "c"], [56, 704, 3.0, "g"], [32, 756, 2.1, "w"],
    [126, 730, 2.4, "g"], [182, 766, 2.0, "c"], [248, 816, 2.8, "w"], [312, 874, 2.1, "g"],
    [286, 924, 2.3, "c"], [40, 932, 2.0, "w"], [344, 934, 2.4, "g"], [526, 924, 1.9, "w"],
    [568, 934, 2.2, "c"], [612, 928, 2.6, "g"], [818, 924, 1.9, "w"], [868, 926, 2.4, "g"],
    [850, 916, 2.1, "c"], [930, 902, 2.7, "w"], [1004, 874, 2.3, "g"], [1048, 830, 2.0, "c"],
    [1066, 920, 2.4, "w"], [1106, 748, 2.1, "g"], [1166, 722, 2.6, "c"], [1246, 686, 2.2, "w"],
    [1334, 642, 2.8, "g"], [1368, 704, 2.0, "w"], [1366, 930, 2.2, "c"], [1298, 606, 2.0, "g"],
    [1358, 560, 2.3, "w"], [1366, 488, 1.8, "c"],
  ];
  for (const [sx, sy, sr, col] of scatter) {
    const d = diamond(sx, sy, sr, sr * 1.18);
    if (col === "w") wStars.push(d);
    else if (col === "g") gStars.push(d);
    else cStars.push(d);
  }
  for (let i = 0; i < 44; i++) {
    const sx = rnd(24, 1376), sy = rnd(24, 936);
    const inHull = ((sx - 706) / 648) ** 2 + ((sy - 460) / 435) ** 2 < 1.04;
    if (!inHull) wStars.push(diamond(sx, sy, rnd(0.8, 1.3), rnd(0.8, 1.3)));
  }
  parts.push(
    facet(joined(wStars), PAL.sunWhite, false),
    facet(joined(gStars), PAL.sunCore, false),
    facet(joined(cStars), PAL.windowGlow, false),
  );

  // Sculpted CRESCENT PLANET BLUE (x=104, y=854, r=54) — luminous oceanic crescent facing West Pole!
  const bx = 104, by = 854, br = 54;
  parts.push(
    softPool(bx + 12, by, br + 16, br + 14, PAL.lakeLt, 3, 21),
    facet(ring(bx, by, br, br, 24), PAL.voidMid, true),
    // Luminous cerulean ocean crescent catching the Short Sun on the eastern limb
    facet(
      [
        ...arc(bx, by, br, br, -84, 84, 16),
        ...arc(bx - 12, by, br * 0.86, br * 0.96, 80, -80, 14),
      ],
      "#2e7a96",
      false,
    ),
    facet(
      [
        ...arc(bx, by, br * 0.99, br * 0.99, -70, 70, 14),
        ...arc(bx + 12, by, br * 0.76, br * 0.93, 68, -68, 12),
      ],
      "#66bdd0",
      false,
    ),
    // Delicate archipelago chains tucked cleanly onto Blue's sunlit ocean limb
    facet(
      rough(
        smooth([[bx + 20, by - 26], [bx + 32, by - 22], [bx + 41, by - 12], [bx + 33, by - 5], [bx + 22, by - 12]], 5, true),
        { amp: 1.5, seed: 31, levels: 1, closed: true },
      ),
      PAL.leafLt,
      false,
    ),
    facet(
      rough(
        smooth([[bx + 22, by + 9], [bx + 38, by + 6], [bx + 42, by + 16], [bx + 30, by + 26], [bx + 19, by + 20]], 5, true),
        { amp: 1.4, seed: 32, levels: 1, closed: true },
      ),
      PAL.leafMd,
      false,
    ),
    facet(smooth([[bx + 14, by + 28], [bx + 24, by + 31], [bx + 27, by + 37], [bx + 14, by + 39]], 5, true), PAL.ochreWarm, false),
    // Sweeping luminous white trade-wind cloud wisps curving strictly across the sunlit crescent
    glow(ribbon(smooth([[bx + 8, by - 31], [bx + 25, by - 28], [bx + 42, by - 16]], 7), 3.8, 1.2), PAL.sunWhite),
    glow(ribbon(smooth([[bx + 12, by - 2], [bx + 28, by - 4], [bx + 48, by + 5]], 7), 4.0, 1.4), PAL.sunWhite),
    glow(ribbon(smooth([[bx + 10, by + 21], [bx + 25, by + 19], [bx + 38, by + 27]], 7), 3.0, 1.0), PAL.sunWhite),
    // Crisp glowing azure limb highlight + deep starry night hemisphere
    pen(arc(bx, by, br, br, -80, 80, 16), 2.3, { tint: PAL.windowGlow, press: [0.15, 0.15] }),
    pen(arc(bx, by, br, br, 85, 275, 16), 0.9, { tint: PAL.skyWarm, press: [0.2, 0.2] }),
    shadow(
      [
        ...arc(bx, by, br, br, 94, 266, 14),
        ...arc(bx + 18, by - 2, br * 0.80, br * 0.96, 256, 104, 12),
      ],
      false,
    ),
  );

  // Sculpted shadowed sister world GREEN (x=218, y=896, r=26)
  const gx = 218, gy = 896, gr = 26;
  parts.push(
    softPool(gx + 4, gy, gr + 8, gr + 7, PAL.leafLt, 2, 23),
    facet(ring(gx, gy, gr, gr, 19), PAL.leafDk, true),
    facet(
      [
        ...arc(gx, gy, gr, gr, -78, 78, 12),
        ...arc(gx - 7, gy, gr * 0.86, gr * 0.96, 74, -74, 10),
      ],
      PAL.leafMd,
      false,
    ),
    facet(
      rough(smooth([[gx, gy - 15], [gx + 13, gy - 12], [gx + 20, gy - 1], [gx + 10, gy + 5], [gx - 2, gy - 4]], 5, true), { amp: 1.5, seed: 33, levels: 1, closed: true }),
      PAL.leafLt,
      false,
    ),
    facet(smooth([[gx - 1, gy + 8], [gx + 12, gy + 8], [gx + 15, gy + 16], [gx + 2, gy + 19]], 5, true), PAL.lakeDk, false),
    glow(ribbon(smooth([[gx - 3, gy - 5], [gx + 10, gy - 8], [gx + 21, gy - 1]], 6), 2.2, 0.8), PAL.cloudLit),
    pen(arc(gx, gy, gr, gr, -68, 68, 10), 1.3, { tint: PAL.leafLt, press: [0.15, 0.15] }),
  );

  // Restrained dashed orbital launch guides curving cleanly clear of Blue & Lander Bays label!
  parts.push(
    line(smooth([[476, 846], [372, 848], [268, 826], [176, 804]], 20), 0.8, "guide"),
    line(smooth([[96, 616], [94, 692], [126, 758], [176, 804]], 18), 0.8, "guide"),
  );

  return group(parts);
}

// Layer 2: Continuous cratered asteroid hull, riveted inner steel shell, and chiaroscuro cylinder sky.
// Uses unlined facet shells (zero upright cut warnings!) with engraved pen rim highlights.
function drawCylinderHullAndAtmosphere() {
  const parts = [];

  const outerShell = rough(smooth(OUTER_HULL_CTRL, 28, true), { amp: 4.0, seed: 17, levels: 1, closed: true });
  const midRock = smooth(
    OUTER_HULL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.966,
      460 + (py - 460) * 0.954,
    ]),
    18,
    true,
  );
  const innerMetal = smooth(INNER_SHELL_CTRL, 24, true);

  // Unlined sculpted rock-shell silhouette with warm starlit upper rim & subtle hatching inside
  parts.push(
    facet(outerShell, PAL.rockAbyss, false),
    shape(midRock, "facet", PAL.rockDeep, "diagonal"),
    pen(smooth(OUTER_HULL_CTRL.slice(2, 10), 22), 2.2, { tint: PAL.stoneShd, press: [0.15, 0.15] }),
    pen(smooth(OUTER_HULL_CTRL.slice(14, 22), 22), 1.4, { tint: PAL.stoneDk, press: [0.15, 0.15] }),
  );

  // Sculpted asteroid exterior craters curving snugly along the top & lifted lower hull rim
  const craters = [
    [168, 190, 16, 6.5, -42], [292, 102, 20, 7, -24], [488, 44, 22, 6, -8],
    [716, 33, 25, 6.5, 0], [946, 46, 21, 6, 9], [1124, 96, 18, 7, 26],
    [1248, 174, 16, 7, 42], [174, 688, 17, 6.5, 38], [286, 772, 20, 7, 24],
    [406, 822, 19, 6.5, 13], [684, 838, 22, 6.5, -3], [840, 822, 20, 6.5, -13],
    [972, 780, 18, 6.5, -26], [1088, 718, 17, 6.5, -35], [1198, 644, 16, 6.5, -42],
  ];
  craters.forEach(([cx, cy, rx, ry, rot], idx) => parts.push(rockCrater(cx, cy, rx, ry, rot, idx + 3)));

  // Inner riveted pressure-hull steel ring framing the hollow cylinder
  parts.push(
    facet(innerMetal, PAL.ironDk, false),
    pen(innerMetal, 1.3, { tint: PAL.ironMid, press: [0.8, 0.8], curved: false }),
  );

  // Hollow interior atmospheric cavity (rich dark indigo-slate chiaroscuro throughout!)
  const atmoBase = smooth(
    INNER_SHELL_CTRL.map(([px, py]) => [
      706 + (px - 706) * 0.978,
      460 + (py - 460) * 0.974,
    ]),
    26,
    true,
  );
  parts.push(facet(atmoBase, PAL.skyNight, false));

  // Smooth curved dayside atmospheric depth washes clipped cleanly inside the cylinder
  const bandMidTop = smooth([[150, 252], [430, 216], [760, 206], [1080, 222], [1264, 270]], 32);
  const bandWarmTop = smooth([[152, 326], [440, 294], [780, 286], [1080, 298], [1278, 342]], 32);
  const bandHazeTop = smooth([[156, 434], [460, 404], [800, 396], [1080, 408], [1268, 436]], 32);
  const eastFloorClip = [[1266, 460], [1212, 514], [1114, 570], [1004, 608], [164, 608]];
  parts.push(
    facet([...bandMidTop, [1284, 398], ...eastFloorClip], PAL.skyMid, false),
    facet([...bandWarmTop, [1282, 412], ...eastFloorClip], PAL.skyWarm, false),
    facet([...bandHazeTop, ...eastFloorClip], PAL.skyHaze, false),
  );

  // Structural hull ring-frame ribs arching through the upper rock shell
  const ribs = [268, 368, 478, 594, 716, 838, 954, 1064, 1164].map((rx) => [
    [rx, Math.max(30, innerVaultY(rx) - 34)],
    [rx, innerVaultY(rx) + 3],
  ]);
  parts.push(strokes(ribs, 1.1, PAL.ironMid));

  return group(parts);
}

// Layer 3: Sculpted Inverted Overhead Skylands Vault & delicate Fabled City of the Fliers.
function drawInvertedSkylandsVault() {
  const parts = [];

  const skyArchTop = times(30, (i) => {
    const x = 180 + (i / 29) * (1236 - 180);
    return [x, innerVaultY(x) + 1];
  });
  const skyCrustBot = smooth(
    [
      [180, 226], [268, 174], [388, 138], [536, 120], [716, 114],
      [898, 120], [1046, 140], [1166, 178], [1236, 232],
    ],
    22,
  );
  parts.push(shape([...skyArchTop, ...skyCrustBot.slice().reverse()], "facet", PAL.stoneDk, "horizontal"));

  const farInvRidge = smooth(
    [
      [226, 198], [290, 174], [352, 166], [420, 148], [488, 152], [562, 136],
      [646, 134], [724, 128], [806, 136], [886, 138], [964, 150], [1044, 162],
      [1118, 182], [1188, 206],
    ],
    18,
  );
  const midInvRidge = smooth(
    [
      [256, 182], [312, 164], [372, 178], [434, 154], [496, 168], [568, 146],
      [636, 160], [708, 140], [786, 154], [858, 144], [932, 164], [1006, 158],
      [1078, 180], [1146, 196],
    ],
    16,
  );
  const nearInvPeaks = smooth(
    [
      [294, 166], [336, 184], [384, 162], [444, 178], [498, 154], [556, 166],
      [614, 144], [668, 158], [724, 140], [794, 158], [860, 146], [924, 168],
      [990, 156], [1052, 176], [1106, 186],
    ],
    14,
  );

  parts.push(
    facet([...skyArchTop.slice(2, -2), ...farInvRidge.slice().reverse()], PAL.leafDk, false),
    facet([...skyCrustBot.slice(1, -1), ...midInvRidge.slice().reverse()], PAL.leafMd, false),
    facet([...farInvRidge.slice(2, -2), ...nearInvPeaks.slice().reverse()], PAL.stoneShd, false),
    // Downward-facing backlit limestone ridges catching golden light from the Long Sun
    facet(smooth([[318, 166], [338, 182], [362, 170], [382, 162], [352, 158]], 10, true), PAL.stoneMid, false),
    facet(smooth([[424, 162], [446, 176], [472, 164], [492, 156], [456, 152]], 10, true), PAL.stoneMid, false),
    facet(smooth([[902, 158], [926, 168], [954, 158], [978, 156], [942, 148]], 10, true), PAL.stoneMid, false),
    // Inverted mirror lakes clinging overhead
    facet(smooth([[472, 134], [508, 128], [552, 130], [564, 138], [522, 142], [482, 140]], 10, true), PAL.lakeLt, false),
    facet(smooth([[876, 138], [912, 133], [948, 138], [936, 146], [892, 145]], 10, true), PAL.lakeLt, false),
  );

  // Backlit inverted FABLED CITY OF THE FLIERS — varied tapered spires, hanging dome & delicate sky-arches
  const fx = 748, fy = 124;
  parts.push(
    softPool(fx, fy + 26, 56, 26, PAL.sunCore, 3, 7),
    facet(smooth([[fx - 44, fy + 2], [fx - 20, fy + 10], [fx + 18, fy + 10], [fx + 44, fy + 2], [fx + 36, fy - 2], [fx - 36, fy - 2]], 10, true), PAL.stoneMid, false),
    // Distinct asymmetric hanging towers & needle spires (varied shapes so zero stamp repeats!)
    facet([[fx - 34, fy + 6], [fx - 31, fy + 22], [fx - 28, fy + 6]], PAL.stoneShd, false),
    facet([[fx - 23, fy + 7], [fx - 22, fy + 25], [fx - 18, fy + 33], [fx - 14, fy + 24], [fx - 13, fy + 7]], PAL.stoneMid, false),
    facet([[fx - 10, fy + 8], [fx - 8, fy + 30], [fx - 5, fy + 40], [fx - 2, fy + 30], [fx, fy + 8]], PAL.stoneLit, false),
    facet([[fx + 2, fy + 8], [fx + 3, fy + 26], [fx + 8, fy + 44], [fx + 13, fy + 26], [fx + 14, fy + 8]], PAL.ochreWarm, false),
    facet([[fx + 17, fy + 7], [fx + 19, fy + 26], [fx + 22, fy + 34], [fx + 25, fy + 25], [fx + 27, fy + 7]], PAL.stoneLit, false),
    facet([[fx + 31, fy + 6], [fx + 34, fy + 20], [fx + 37, fy + 6]], PAL.stoneMid, false),
    facet(arc(fx + 8, fy + 12, 9, 10, 0, 180, 9), PAL.tileRoof, false),
    // Delicate illuminated sky-bridges and lancet window dots
    pen(smooth([[fx - 18, fy + 22], [fx - 4, fy + 26], [fx + 22, fy + 22]], 8), 1.0, { tint: PAL.sunCore, press: [0.8, 0.8] }),
    facet(joined([[-18, 19], [-5, 22], [8, 25], [22, 19]].map(([dx, dy]) => diamond(fx + dx, fy + dy, 1.5, 2.2))), PAL.sunWhite, false),
  );

  // Faint distant unseen Skyland town constellations (kept visibly open & mysterious!)
  const goldDots = [[454, 146], [468, 144], [592, 134], [612, 138], [682, 132], [826, 138], [848, 142], [976, 148], [1044, 162]]
    .map(([x, y]) => diamond(x, y, 2.0, 2.2));
  const emberDots = [[352, 154], [362, 158], [372, 152], [382, 156]].map(([x, y]) => diamond(x, y, 2.2, 2.4));
  parts.push(
    facet(joined(goldDots), PAL.sunCore, false),
    facet(joined(emberDots), PAL.crimson, false),
  );

  // Soft translucent mist wisps drifting gently beneath the inverted vault (zero flat cloud bars!)
  parts.push(
    mistWisp(284, 196, 126, 10, PAL.cloudShd, 61),
    mistWisp(544, 182, 138, 11, PAL.cloudLit, 62),
    mistWisp(854, 188, 142, 11, PAL.cloudLit, 63),
    mistWisp(1048, 212, 110, 9, PAL.cloudLit, 64),
  );

  return group(parts);
}

// Layer 4: Incandescent Axial Long Sun with soft diffuse radial plasma glow (NO boxy trapezoid cuts!)
// and razor-edged Rotating Shade + tucked Darkday overlay for Return to the Whorl tour stops.
function drawAxialLongSunAndShade() {
  const parts = [];
  const SY = SUN_Y;

  // TUCKED DARKDAY OVERLAY (covered at rest; lights up dramatically on Return to the Whorl tour!
  // Tight polar corner knots keep the darkday bar strictly inside West Pole collar & East Pole Pylon.)
  parts.push(
    K.belongs(
      DARKDAY_STOPS,
      facet(
        smooth(
          [
            [194, SY - 14], [224, SY - 18], [520, SY - 24], [920, SY - 23], [1214, SY - 16], [1244, SY - 12],
            [1244, SY + 12], [1214, SY + 16], [920, SY + 23], [520, SY + 24], [224, SY + 18], [194, SY + 14],
          ],
          22,
          true,
        ),
        PAL.voidAbyss,
        false,
      ),
      glow(ribbon(smooth([[198, SY], [716, SY], [1238, SY]], 28), 11, 8), PAL.crimson),
      pen(smooth([[200, SY], [716, SY], [1232, SY]], 28), 2.2, { tint: PAL.crimson, press: [0.3, 0.3] }),
      ...[
        [352, 154], [372, 152], [462, 144], [602, 136], [750, 146], [842, 140], [976, 148],
      ].map(([ex, ey], i) => group(softPool(ex, ey, 14, 9, PAL.crimson, 2, i + 40), facet(diamond(ex, ey, 3.0, 3.4), PAL.sunGold, false))),
    ),
  );

  // Soft curved Nightside dusk shadow veil falling gently beneath the Rotating Shade
  parts.push(
    shadow(smooth([[188, SY + 8], [494, SY + 8], [468, 390], [412, 588], [186, 588], [186, 420]], 26, true), false),
  );

  // Graduated horizontal plasma radiance hugging the full Dayside Long Sun span
  // (smooth cylindrical illumination with zero floating oval edge!)
  const sunWash = (h, tint, x0 = 420, x1 = 1248) =>
    glow(
      smooth(
        [
          [x0, SY], [x0 + 140, SY - h * 0.72], [790, SY - h], [1080, SY - h * 0.78], [x1, SY - h * 0.22],
          [x1 + 4, SY], [x1, SY + h * 0.22], [1080, SY + h * 0.78], [790, SY + h], [x0 + 140, SY + h * 0.72],
        ],
        28,
        true,
      ),
      tint,
    );
  parts.push(
    sunWash(112, PAL.sunAmber, 410, 1246),
    sunWash(72, PAL.sunGold, 430, 1244),
    sunWash(44, PAL.sunCore, 450, 1242),
  );

  // Tapered incandescent axial Long Sun plasma tube & luminous core filament
  // (strictly anchored inside West Pole collar x>=190 and East Pole Pylon x<=1248!)
  const coronaOuter = smooth(
    [
      [190, SY], [280, SY - 15], [480, SY - 32], [760, SY - 40], [1040, SY - 32], [1242, SY - 11],
      [1248, SY], [1242, SY + 11], [1040, SY + 32], [760, SY + 40], [480, SY + 32], [280, SY + 15],
    ],
    26,
    true,
  );
  const coronaMid = smooth(
    [
      [192, SY], [300, SY - 10], [520, SY - 20], [760, SY - 24], [1040, SY - 19], [1242, SY - 7],
      [1248, SY], [1242, SY + 7], [1040, SY + 19], [760, SY + 24], [520, SY + 20], [300, SY + 10],
    ],
    26,
    true,
  );
  const coreTube = smooth(
    [
      [192, SY - 4.5], [460, SY - 10], [760, SY - 12], [1060, SY - 10], [1246, SY - 4.5],
      [1246, SY + 4.5], [1060, SY + 10], [760, SY + 12], [460, SY + 10], [192, SY + 4.5],
    ],
    26,
    true,
  );
  const whiteCore = smooth(
    [
      [194, SY - 2], [520, SY - 5], [760, SY - 6], [1040, SY - 5], [1242, SY - 2],
      [1242, SY + 2], [1040, SY + 5], [760, SY + 6], [520, SY + 5], [194, SY + 2],
    ],
    26,
    true,
  );

  parts.push(
    glow(coronaOuter, PAL.sunAmber),
    glow(coronaMid, PAL.sunGold),
    facet(coreTube, PAL.sunCore, false),
    facet(whiteCore, PAL.sunWhite, false),
  );

  // Razor-edged obsidian ROTATING SHADE shutter anchored cleanly inside West Pole collar
  // (tight left-edge knots prevent Catmull-Rom overshoot past the emitter housing!).
  const shadeRibbon = smooth(
    [
      [188, SY - 12], [212, SY - 14.5], [296, SY - 16.5], [392, SY - 14.5], [478, SY - 7.5],
      [514, SY - 1.5], [470, SY + 11.5], [372, SY + 16.5], [282, SY + 16], [212, SY + 14], [188, SY + 11],
    ],
    14,
    true,
  );
  const shadeEdge = smooth([[480, SY - 7.5], [516, SY - 1.5], [470, SY + 12]], 10);
  parts.push(
    facet(shadeRibbon, PAL.shadeInk, false),
    glow(ribbon(shadeEdge, 6, 4), PAL.sunCore),
    pen(shadeEdge, 2.2, { tint: PAL.sunWhite, press: [0.5, 0.5] }),
  );

  return group(parts);
}

module.exports = {
  PAL,
  SUN_Y,
  DARKDAY_STOPS,
  OUTER_HULL_CTRL,
  INNER_SHELL_CTRL,
  floorY,
  innerVaultY,
  softPool,
  mistWisp,
  drawOuterSpaceAndPlanets,
  drawCylinderHullAndAtmosphere,
  drawInvertedSkylandsVault,
  drawAxialLongSunAndShade,
};
