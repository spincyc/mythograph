// Sheet 1: sorcerers-house (1300 Riverpath Road — Cutaway Elevation & Portal Realms)
// Cold-room elevation sheet derived strictly from Gene Wolfe, The Sorcerer’s House (Tor Books, 2010).
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const B = require("../../kit/buildings");
const { tidy, faults, weigh } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const { shape, line, group, place, stroke, box, ring, arc, smooth, rough, ribbon, comb, serpent, times, shade } = K;

// ── Architectural arithmetic constants on the 1400 × 960 grid ────────────────
const HOUSE_L = 300;
const HOUSE_R = 948;
const HOUSE_MID = (HOUSE_L + HOUSE_R) / 2; // 624
const WALL_T = 8;
const IN_L = HOUSE_L + WALL_T; // 308
const IN_R = HOUSE_R - WALL_T; // 940

const ROOF_PEAK = 128;
const ATTIC_TOP = 205;
const ATTIC_FLOOR = 325;
const F2_FLOOR = 468;
const F1_FLOOR = 640;
const CELLAR_MID = 768;
const CAVERN_FLOOR = 912;

const PORTAL_L = 984;
const PORTAL_R = 1368;
const PORTAL_W = PORTAL_R - PORTAL_L; // 384

// ── Bespoke multi-vertex illustrations (avoiding 4-vertex micro-rects) ───────

// Six-wheeled, three-axle antique limousine (AQ1313) with strapped rear trunk.
function antiqueLimousine(x, y) {
  const body = shape(
    [
      [x - 36, y - 8],
      [x - 36, y - 24],
      [x - 28, y - 26],
      [x - 24, y - 34],
      [x + 6, y - 34],
      [x + 12, y - 25],
      [x + 30, y - 23],
      [x + 34, y - 16],
      [x + 34, y - 8],
    ],
    "metal",
    "#2f3840",
  );
  const leatherTop = shape(
    [
      [x - 26, y - 34],
      [x - 24, y - 39],
      [x + 7, y - 39],
      [x + 10, y - 34],
      [x + 6, y - 34],
      [x - 24, y - 34],
    ],
    "roof",
    "#46372c",
  );
  const windows = [
    shape(K.opening(x - 22, y - 32, 8, 8, "round"), "glass", "#d7c9a6"),
    shape(K.opening(x - 12, y - 32, 8, 8, "round"), "glass", "#d7c9a6"),
    shape(K.opening(x - 2, y - 32, 8, 8, "round"), "glass", "#d7c9a6"),
  ];
  const headlamp = shape(ring(x + 34, y - 17, 3.2, 3.8, 10), "metal", "#e2b755");
  const fender = shape(
    [
      [x - 35, y - 8],
      [x - 28, y - 14],
      [x - 10, y - 14],
      [x - 4, y - 8],
      [x + 18, y - 8],
      [x + 23, y - 14],
      [x + 33, y - 14],
      [x + 36, y - 8],
    ],
    "metal",
    "#22282d",
  );
  // Massive four-man luggage trunk strapped onto the rear rack.
  const trunk = [
    shape(
      [
        [x - 48, y - 11],
        [x - 49, y - 25],
        [x - 46, y - 28],
        [x - 36, y - 28],
        [x - 35, y - 11],
      ],
      "roof",
      "#5a3e28",
    ),
    line([[x - 45, y - 28], [x - 45, y - 11]], 1.1),
    line([[x - 39, y - 28], [x - 39, y - 11]], 1.1),
    shape(ring(x - 42, y - 19, 1.8, 1.8, 8), "metal", "#c99a3c"),
  ];
  const wheels = [F.wheel(x - 24, y - 6.8, 6.8, 8), F.wheel(x - 8, y - 6.8, 6.8, 8), F.wheel(x + 25, y - 6.8, 6.8, 8)];
  return group(body, leatherTop, windows, headlamp, fender, trunk, wheels);
}

// Oriental silk folding screen painted with mountains & sinuous golden dragon.
function dragonScreen(x, y, h = 64) {
  const leaf = (ox, w, tint) =>
    shape(
      [
        [x + ox, y],
        [x + ox, y - h + 3],
        [x + ox + w * 0.5, y - h],
        [x + ox + w, y - h + 3],
        [x + ox + w, y],
      ],
      "interior",
      tint,
    );
  const mist = shape(
    smooth(
      [
        [x - 16, y - 14],
        [x - 8, y - 26],
        [x, y - 20],
        [x + 9, y - 32],
        [x + 17, y - 18],
        [x + 17, y - 4],
        [x - 16, y - 4],
      ],
      6,
    ),
    "interior",
    "#c9ae7a",
  );
  const dragon = shape(
    ribbon(
      smooth(
        [
          [x - 12, y - 18],
          [x - 6, y - 34],
          [x + 4, y - 28],
          [x + 9, y - 46],
          [x - 2, y - 52],
          [x + 12, y - 56],
        ],
        5,
      ),
      3.4,
      1.8,
    ),
    "metal",
    "#b8432e",
  );
  return group(
    leaf(-17, 11, "#dfcb9a"),
    leaf(-6, 12, "#e8d7ad"),
    leaf(6, 12, "#d8c290"),
    mist,
    dragon,
    line([[x - 6, y], [x - 6, y - h + 2]], 0.9),
    line([[x + 6, y], [x + 6, y - h + 2]], 0.9),
  );
}

// Giant cavern spider (saucer-sized, hairy silhouette).
function giantSpider(x, y, s = 1) {
  const leg = (sx, sy, mx, my, ex, ey) =>
    line([[x, y], [x + sx * mx * s, y + sy * my * s], [x + sx * ex * s, y + sy * ey * s]], 0.9);
  return group(
    shape(ring(x, y, 5.5 * s, 4.2 * s, 10), "metal", "#3a3029"),
    shape(ring(x + 5 * s, y + 1 * s, 3.2 * s, 2.8 * s, 8), "metal", "#2a221c"),
    leg(-1, -1, 6, 8, 12, 4),
    leg(-1, -1, 4, 10, 10, 11),
    leg(-1, 1, 6, 7, 12, 9),
    leg(1, -1, 6, 8, 13, 3),
    leg(1, 1, 6, 7, 12, 8),
  );
}

// Head-sized cellar rat.
function cellarRat(x, y, s = 1) {
  return group(
    shape(
      smooth(
        [
          [x - 9 * s, y],
          [x - 8 * s, y - 6 * s],
          [x - 1 * s, y - 9 * s],
          [x + 7 * s, y - 6 * s],
          [x + 11 * s, y - 2 * s],
          [x + 7 * s, y + 1 * s],
          [x - 6 * s, y + 1 * s],
        ],
        5,
        true,
      ),
      "metal",
      "#594e45",
    ),
    line(
      smooth(
        [
          [x - 9 * s, y - 2 * s],
          [x - 16 * s, y - 5 * s],
          [x - 21 * s, y - 1 * s],
        ],
        5,
      ),
      1.1,
    ),
  );
}

// Delicate pale white deer in the Primeval Faerie Forest.
function whiteDeer(x, y, s = 1) {
  const body = shape(
    [
      [x - 14 * s, y - 15 * s],
      [x - 10 * s, y - 21 * s],
      [x + 6 * s, y - 21 * s],
      [x + 12 * s, y - 31 * s],
      [x + 17 * s, y - 33 * s],
      [x + 19 * s, y - 30 * s],
      [x + 14 * s, y - 26 * s],
      [x + 12 * s, y - 15 * s],
      [x + 10 * s, y - 11 * s],
      [x - 10 * s, y - 11 * s],
    ],
    "interior",
    "#f8f4e8",
  );
  const legs = [
    line([[x - 10 * s, y - 12 * s], [x - 12 * s, y]], 1.3),
    line([[x - 6 * s, y - 12 * s], [x - 6 * s, y]], 1.2),
    line([[x + 7 * s, y - 12 * s], [x + 8 * s, y]], 1.3),
    line([[x + 10 * s, y - 12 * s], [x + 13 * s, y]], 1.1),
  ];
  const antlers = line(
    [
      [x + 13 * s, y - 32 * s],
      [x + 11 * s, y - 40 * s],
      [x + 8 * s, y - 43 * s],
      [x + 11 * s, y - 40 * s],
      [x + 15 * s, y - 42 * s],
    ],
    0.85,
  );
  return group(body, legs, antlers);
}

// Human-faced bear silhouette on the far glade edge.
function faerieBear(x, y, s = 1) {
  return group(
    shape(
      smooth(
        [
          [x - 14 * s, y],
          [x - 15 * s, y - 15 * s],
          [x - 10 * s, y - 24 * s],
          [x + 4 * s, y - 26 * s],
          [x + 14 * s, y - 20 * s],
          [x + 16 * s, y - 11 * s],
          [x + 13 * s, y],
          [x + 6 * s, y],
          [x + 5 * s, y - 9 * s],
          [x - 5 * s, y - 9 * s],
          [x - 7 * s, y],
        ],
        6,
        true,
      ),
      "roof",
      "#5b4739",
    ),
    shape(ring(x - 11 * s, y - 19 * s, 4.2 * s, 4.6 * s, 10), "interior", "#e4caa4"),
  );
}

// Japanese torii gate & shrine pavilion for Manjushri.
function shrinePavilion(x, y) {
  const torii = [
    shape(
      [
        [x - 42, y],
        [x - 40, y - 34],
        [x - 36, y - 34],
        [x - 34, y],
      ],
      "roof",
      "#9d3a2c",
    ),
    shape(
      [
        [x - 20, y],
        [x - 18, y - 34],
        [x - 14, y - 34],
        [x - 12, y],
      ],
      "roof",
      "#9d3a2c",
    ),
    shape(
      [
        [x - 48, y - 38],
        [x - 27, y - 35],
        [x - 6, y - 38],
        [x - 8, y - 32],
        [x - 46, y - 32],
      ],
      "roof",
      "#8c3024",
    ),
    line([[x - 42, y - 26], [x - 12, y - 26]], 1.8),
  ];
  const hall = [
    shape(
      [
        [x - 2, y],
        [x - 2, y - 26],
        [x + 46, y - 26],
        [x + 46, y],
      ],
      "masonry",
      "#dfd0b0",
    ),
    shape(
      [
        [x - 10, y - 24],
        [x + 6, y - 39],
        [x + 38, y - 39],
        [x + 54, y - 24],
        [x + 46, y - 26],
        [x - 2, y - 26],
      ],
      "roof",
      "#4f4448",
    ),
    shape(K.opening(x + 15, y - 20, 14, 20, "flat"), "interior", "#44362c"),
  ];
  return group(torii, hall);
}

// Mushroom cap (curved 7-vertex arc cap + stalk) for the Back Lawn Fairy Ring.
function mushroom(x, y, s = 1) {
  return group(
    shape(
      [
        [x - 1.5 * s, y],
        [x - 1.2 * s, y - 4 * s],
        [x + 1.2 * s, y - 4 * s],
        [x + 1.5 * s, y],
      ],
      "interior",
      "#e8dec6",
    ),
    shape(
      [
        [x - 5 * s, y - 3.6 * s],
        ...arc(x, y - 3.6 * s, 5 * s, 4.2 * s, 180, 360, 7),
      ],
      "interior",
      "#c98e62",
    ),
  );
}

// Continuous helical staircase shaft from Butler's Pantry (y=640) up into Attic (y=298).
function helicalStairShaft(left, right, topY, botY) {
  const midX = (left + right) / 2;
  const w = right - left;
  const steps = [];
  const n = 22;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const sy = botY - 8 - t * (botY - topY - 16);
    const phase = Math.sin(i * 0.72);
    const x0 = phase >= 0 ? midX : left + 4;
    const x1 = phase >= 0 ? right - 4 : midX;
    steps.push(
      shape(
        [
          [x0, sy],
          [(x0 + x1) / 2, sy - 2.6],
          [x1, sy],
          [x1, sy + 5.2],
          [x0, sy + 5.2],
        ],
        "masonry",
        phase >= 0 ? "#c8b796" : "#a89778",
      ),
    );
  }
  const rail = smooth(
    times(15, (i) => {
      const t = i / 14;
      const sy = botY - 10 - t * (botY - topY - 20);
      return [midX + Math.sin(t * Math.PI * 4.5) * (w * 0.36), sy];
    }),
    6,
  );
  return group(
    shape(box(left, topY, w, botY - topY), "cutaway", "#c7b89c"),
    shape(box(midX - 2.6, topY + 2, 5.2, botY - topY - 4), "roof", "#5c4632"),
    steps,
    line(rail, 1.3, "shaft"),
  );
}

// Build the complete architectural cutaway scene.
function buildScene() {
  // 1. Sky, twilight horizon bands, clouds, moon, birds, and distant Medicine Man hillside
  const skyBands = [
    shape(box(0, 0, 1400, 260), "interior", "#9aa6b4"),
    shape(
      [
        [0, 220],
        ...smooth([[0, 224], [280, 206], [620, 228], [970, 204], [1400, 220]], 35),
        [1400, 470],
        [0, 470],
      ],
      "interior",
      "#c5beae",
    ),
    shape(
      [
        [0, 420],
        ...smooth([[0, 424], [260, 408], [620, 434], [970, 412], [1400, 426]], 35),
        [1400, 650],
        [0, 650],
      ],
      "interior",
      "#d7ceb9",
    ),
    K.moon(764, 76, 17, 0.35, "#f8efd2"),
    K.cloud(482, 92, 118, 12, "#e5dfcf"),
    K.cloud(642, 74, 108, 11, "#dfd9ca"),
    K.cloud(834, 118, 96, 10, "#e2dccd"),
    K.cloud(52, 204, 110, 11, "#ded8c8"),
    F.flock(522, 112, { n: 5, w: 90, h: 22, seed: 11 }),
    F.bird(886, 98, { scale: 1.0, flip: true }),
    F.bird(356, 162, { scale: 0.9 }),
  ];

  // 2. Far-left grounds: Riverpath Road ridge, Mrs. Naber's distant house, Back Lawn Fairy Ring,
  //    Three-Bay Garage, Wooded Slope (50+ ft), and The River.
  const farHill = smooth([[0, 388], [76, 368], [156, 376], [238, 366], [308, 386]], 18);
  const midLawn = smooth([[0, 474], [84, 466], [174, 444], [248, 436], [306, 456]], 18);
  const garagePad = smooth([[0, 642], [298, 642]], 25);
  const slopeTop = smooth([[26, 846], [88, 804], [152, 746], [218, 692], [282, 644], [304, 642]], 16);

  const farGrounds = [
    K.ground(farHill, 490, { tint: "#a8ac88", hatch: null, kind: "interior" }),
    B.house(104, 376, { w: 38, floors: 2, floor: 16, scale: 0.9, tint: "#d8ccb2", roofTint: "#69584d", lit: true }),
    F.tree(44, 384, { kind: "oak", scale: 0.95, tint: "#7a895a", seed: 2 }),
    F.tree(162, 376, { kind: "pine", scale: 1.0, tint: "#5f7455", seed: 5 }),
    F.tree(252, 374, { kind: "oak", scale: 1.05, tint: "#778758", seed: 8 }),
    K.ground(midLawn, 646, { tint: "#b7b98f", hatch: null, kind: "interior" }),
    // Gravel driveway ribbon curving from Riverpath Road mailbox down toward the garage apron.
    shape(
      ribbon(
        smooth([[18, 492], [72, 488], [114, 514], [126, 558], [148, 640]], 12),
        14,
        24,
      ),
      "interior",
      "#d9ccb0",
    ),
    // Roadside rusty mailbox on wooden post.
    shape(
      [
        [84, 482],
        [84, 466],
        [88, 466],
        [88, 482],
      ],
      "roof",
      "#6b4f34",
    ),
    shape(K.opening(80, 456, 13, 10, "round"), "metal", "#7d7973"),
    shape(
      [
        [92, 460],
        [92, 452],
        [97, 452],
        [97, 455],
        [94, 455],
        [94, 460],
      ],
      "interior",
      "#b54032",
    ),
    // Back Lawn Fairy Ring: turf oval ringed with 9 curved mushrooms + faint twilight trees.
    shape(ring(222, 444, 46, 14, 18), "interior", "#9aa974"),
    shape(ring(222, 444, 32, 9, 16), "interior", "#b0bb87"),
    times(8, (i) => {
      const a = (i / 8) * Math.PI * 2;
      return mushroom(222 + Math.cos(a) * 35, 444 + Math.sin(a) * 10, 0.85);
    }),
    F.tree(278, 450, { kind: "oak", scale: 0.72, tint: "#6f8052", seed: 13 }),
    F.tree(182, 428, { kind: "bush", scale: 0.9, tint: "#7f8f5f", seed: 19 }),
  ];

  // Three-Bay Garage cutaway (x=42..246, floor y=640).
  const garage = [
    K.roof(38, 560, 212, 32, { style: "hip", tint: "#575b63", over: 4 }),
    K.wall(42, 560, 204, 80, { stuff: "plain", tint: "#ebe4d4" }),
    // Bay 1: garden tools (x=48..102)
    shape(box(48, 568, 54, 72), "cutaway", "#d9cca9"),
    F.wheel(64, 632, 7.5, 6),
    line([[64, 632], [82, 608]], 1.2),
    line([[84, 638], [86, 584], [96, 588]], 1.1),
    F.barrel(92, 638, { scale: 1.5 }),
    // Bay 2: antique furniture & framed pictures (x=106..158)
    shape(box(106, 568, 52, 72), "cutaway", "#d2c39f"),
    F.chest(124, 638, { scale: 1.6, w: 16, tint: "#6f4e2d" }),
    F.chair(144, 638, { scale: 1.6, tint: "#573d25" }),
    shape(K.opening(114, 578, 16, 22, "flat"), "interior", "#b7996b"),
    shape(K.opening(134, 582, 16, 18, "flat"), "interior", "#9e845c"),
    // Bay 3: Six-Wheeled Antique Limousine AQ1313 + Strapped Trunk (x=162..242)
    shape(box(162, 568, 80, 72), "cutaway", "#cbbba0"),
    antiqueLimousine(206, 639),
    // Timber garage piers & floor line
    line([[42, 640], [248, 640]], 1.8),
  ];

  // Conjoined Edison Box on left wall of house + sloping exterior cellar doors.
  const yardFixtures = [
    // Utility conduit pipe & steel meter box with broken shackle
    line([[294, 480], [294, 572]], 1.6),
    shape(K.opening(280, 536, 16, 24, "flat"), "metal", "#6a747b"),
    shape(ring(288, 546, 4.2, 4.2, 10), "glass", "#cbd7d4"),
    line([[286, 560], [288, 567], [291, 562]], 1.1),
    // Exterior rear sloping cellar bulkhead doors standing open at base of wall
    shape(
      [
        [264, 640],
        [284, 622],
        [302, 622],
        [302, 642],
      ],
      "roof",
      "#5f4936",
    ),
    shape(
      [
        [266, 638],
        [274, 608],
        [282, 610],
        [274, 638],
      ],
      "roof",
      "#7c6047",
    ),
  ];

  // Wooded Slope & The River (bottom-left x=0..304, y=640..960).
  const riverSlope = [
    K.ground(garagePad, 960, { tint: "#8c7b63", hatch: "diagonal" }),
    K.strata([[0, 684], [304, 684]], 960, [0, 72, 154], { tints: ["#7c6e58", "#6b5f4b", "#5c5242"], seed: 9 }),
    K.ground(slopeTop, 858, { tint: "#7a865b", hatch: null, kind: "interior" }),
    K.hachures(slopeTop, { length: 16, gap: 10, weight: 0.45, seed: 12 }),
    F.tree(246, 686, { kind: "oak", scale: 1.05, tint: "#5a6b48", seed: 21 }),
    F.tree(206, 718, { kind: "pine", scale: 1.1, tint: "#485d44", seed: 24 }),
    F.tree(162, 756, { kind: "oak", scale: 1.08, tint: "#526542", seed: 27 }),
    F.tree(108, 796, { kind: "pine", scale: 1.05, tint: "#445740", seed: 31 }),
    F.tree(64, 830, { kind: "oak", scale: 0.95, tint: "#556845", seed: 35 }),
    F.tree(274, 742, { kind: "bare", scale: 0.85, seed: 41 }),
    // Whispering eyes glinting deep in the dark riverbank wood
    ...[
      [182, 742],
      [188, 742],
      [118, 784],
      [124, 784],
    ].map(([ex, ey]) => shape(ring(ex, ey, 1.4, 1.1, 6), "glass", "#f0cb68")),
    // The River at bottom-left
    K.water(0, 848, 302, 112, { tint: "#75959c", swell: 1.8, waves: 6, seed: 14 }),
    F.rock(44, 856, { w: 24, h: 14, tint: "#847c6d", seed: 3 }),
    F.rock(268, 862, { w: 28, h: 16, tint: "#7c7567", seed: 7 }),
    F.fish(186, 898, { scale: 1.55, tint: "#5b6e74" }),
  ];

  // 3. Subterranean foundation earth under the house (x=298..960, y=640..960)
  const cellarEarth = [
    K.ground([[298, 640], [964, 640]], 960, { tint: "#7d6d56", hatch: "diagonal" }),
    K.strata([[298, 686], [964, 686]], 960, [0, 84, 170], { tints: ["#70614c", "#615442", "#514637"], seed: 17 }),
  ];

  // 4. Center Cutaway House — 1300 Riverpath Road (white-painted masonry, steep slate gable roof)
  const houseShell = [
    // Brick chimney stack piercing the left roof slope cleanly
    shape(
      [
        [418, 114],
        [446, 114],
        [446, 250],
        [418, 250],
      ],
      "masonry",
      "#9d5c48",
      "brick",
    ),
    shape(box(414, 108, 36, 7), "masonry", "#864c3b"),
    // Steep pitched slate gable roof spanning cleanly down to the attic floor eaves (y=327)
    K.roof(HOUSE_L - 8, ATTIC_FLOOR + 2, HOUSE_R - HOUSE_L + 16, ATTIC_FLOOR + 2 - ROOF_PEAK, {
      style: "gable",
      tint: "#4f5560",
      over: 10,
      courses: true,
    }),
    // Left facade decorative gable dormer resting cleanly on the left roof slope
    K.roof(348, 266, 44, 24, { style: "gable", tint: "#5d6470", over: 3, courses: false }),
    K.window(360, 264, 20, 24, { style: "round", tint: "#cad5d2" }),
    // Right roof crank-operated dormer projection framing the Goldwurm's Spire sightline
    K.roof(822, 252, 62, 26, { style: "gable", tint: "#5d6470", over: 3, courses: false }),
    shape(box(828, 252, 50, 56), "masonry", "#eee7d7"),
    // Outer white-painted masonry body (2nd & Ground Floors, below roof eaves y=325)
    K.wall(HOUSE_L, ATTIC_FLOOR, HOUSE_R - HOUSE_L, F1_FLOOR - ATTIC_FLOOR, { stuff: "plain", tint: "#efe8d8" }),
    // Stone cellar foundation shell
    shape(box(HOUSE_L, F1_FLOOR, HOUSE_R - HOUSE_L, CELLAR_MID - F1_FLOOR + 12), "foundation", "#8a8e89", "brick"),
  ];

  // 4A. Attic Interior (y=154..325, vaulted gable cavity inside the pitched slate roof)
  const atticCavity = [
    shape(
      [
        [334, ATTIC_FLOOR],
        [HOUSE_MID, ROOF_PEAK + 24],
        [914, ATTIC_FLOOR],
      ],
      "cutaway",
      "#dacaa8",
    ),
    // Exposed angled dark timber rafters
    line([[424, 274], [824, 274]], 1.4),
    line([[484, 236], [764, 236]], 1.2),
    line([[550, 196], [698, 196]], 1.0),
    // Heavy antique black four-poster bed + lumpy cash mattress
    F.bed(428, ATTIC_FLOOR, { scale: 1.55, w: 32, tint: "#2a2422", blanket: "#8f6544", canopy: true }),
    // Winkle's empty steel-wire cage (arched dome + open wire door)
    shape(K.opening(496, ATTIC_FLOOR - 22, 22, 22, "round"), "glass", "#d9dfd8"),
    line(comb([498, ATTIC_FLOOR - 20], [516, ATTIC_FLOOR - 20], 5, [0, 20]), 0.65),
    line([[518, ATTIC_FLOOR - 14], [526, ATTIC_FLOOR - 10]], 0.9),
    // Narrow closet trapdoor hatch & oak-rod ladder drop to Side-Door Stairs
    shape(box(464, ATTIC_FLOOR - 3, 22, 6), "roof", "#5c422c"),
    K.ladder([475, ATTIC_FLOOR + 2], [475, F2_FLOOR - 6]),
    // Massive black antique dresser
    F.shelf(556, ATTIC_FLOOR, { scale: 1.35, w: 24, h: 30, rows: 3, of: "books", tint: "#2d2622", seed: 3 }),
    // Antique escritoire + 3 Greek gold coins clearly visible right of the helical stair landing
    F.table(718, ATTIC_FLOOR, { scale: 1.55, w: 28, tint: "#3b2c20", laid: "papers" }),
    shape(ring(710, ATTIC_FLOOR - 17, 2.3, 2.3, 8), "metal", "#e6b83f"),
    shape(ring(717, ATTIC_FLOOR - 17, 2.6, 2.6, 8), "metal", "#e6b83f"),
    shape(ring(724, ATTIC_FLOOR - 17, 2.0, 2.0, 8), "metal", "#e6b83f"),
    // Bax & Emlyn beside the attic crank-operated dormer window
    F.person(774, ATTIC_FLOOR, { scale: 1.65, pose: "point", tint: "#5a6772", hat: "hair" }),
    F.person(812, ATTIC_FLOOR, { scale: 1.55, pose: "stand", tint: "#dcd6c4", hose: "#3e352d", hat: "hair", flip: true }),
    // Crank-operated dormer window on right roof slope opening toward Goldwurm's Spire
    shape(K.opening(834, 256, 38, 46, "pointed"), "glass", "#8ba5a8"),
    K.window(834, 256, 38, 46, { style: "pointed", tint: "#9bb7b4", bars: true }),
    line([[872, 260], [890, 252], [890, 298], [872, 302]], 1.2),
  ];

  // 4B. Second Floor Interior (y=325..468, 6 architectural chambers)
  const F2_BAYS = [
    { name: "Closed-Window Room", l: 308, r: 430, hue: "#dbd9c7" },
    { name: "Side-Door Stairs", l: 430, r: 514, hue: "#d6cab0" },
    { name: "Nick’s Upstairs Room", l: 514, r: 622, hue: "#e1d3b5" },
    { name: "Hidden Helical Stair", l: 622, r: 686, hue: "#c7b89c" },
    { name: "Ieuan’s Bedroom", l: 686, r: 842, hue: "#d2bfb0" },
    { name: "Expanding Wing", l: 842, r: 940, hue: "#d4d8cf" },
  ];
  const f2Rooms = [
    ...F2_BAYS.map((b) => shape(box(b.l, ATTIC_FLOOR + 5, b.r - b.l, F2_FLOOR - ATTIC_FLOOR - 5), "cutaway", b.hue)),
    // Partition walls with arched interior doorways (height 64)
    ...[430, 514, 622, 686, 842].map((px) => [
      shape(box(px - 3, ATTIC_FLOOR + 5, 6, F2_FLOOR - ATTIC_FLOOR - 69), "masonry", "#b7aa92"),
      shape(box(px - 3, F2_FLOOR - 64, 6, 64), "interior", "#6a5946"),
    ]),
    // Closed-Window Room: closed left window + Emlyn in crisp white shirt
    K.window(312, 366, 22, 54, { style: "flat", tint: "#b7c9cc", bars: true }),
    F.curtains(324, 362, { w: 34, h: 64, tint: "#6f7d6a", swags: 2 }),
    F.person(366, F2_FLOOR, { scale: 1.65, pose: "reach", tint: "#ece7da", hose: "#3b3228", hat: "hair", flip: true }),
    F.chair(404, F2_FLOOR, { scale: 1.65, tint: "#7a5837" }),
    // Side-Door Stairs: wooden stair flight + closet oak-rod ladder rising to attic trapdoor
    K.stairs(436, F2_FLOOR, 66, 72, 8, { tint: "#b7986d", flip: false }),
    K.ladder([474, ATTIC_FLOOR + 4], [474, F2_FLOOR - 10]),
    // Nick's Upstairs Room: hearth, old Nick with crutch-staff & little terrier Toby
    F.hearth(596, F2_FLOOR, { scale: 1.7, w: 18, h: 28, tint: "#a88f76", lit: false }),
    F.person(554, F2_FLOOR, { scale: 1.65, pose: "hold", hold: "staff", tint: "#62584d", hat: "hair" }),
    F.dog(532, F2_FLOOR, { scale: 1.55, tint: "#7a6149", gait: "stand" }),
    F.sack(608, F2_FLOOR, { scale: 1.6 }),
    // Ieuan's Bedroom: central four-poster ringed by crowded chests/tables, dead fox, chained Quorn
    F.bed(774, F2_FLOOR, { scale: 1.55, w: 30, tint: "#3b2c22", blanket: "#7c4239", canopy: true }),
    F.chest(728, F2_FLOOR, { scale: 1.5, w: 16, tint: "#66492c" }),
    F.table(818, F2_FLOOR, { scale: 1.5, w: 20, tint: "#5a3f26" }),
    // Iron staple driven into door jamb + chain + crouched Quorn
    shape(ring(691, F2_FLOOR - 34, 2.6, 2.6, 8), "metal", "#3b3e42"),
    line(smooth([[691, F2_FLOOR - 34], [700, F2_FLOOR - 22], [708, F2_FLOOR - 20]], 5), 1.1),
    F.person(712, F2_FLOOR, { scale: 1.35, pose: "crouch", tint: "#8c6d56", hat: "none", flip: true }),
    // Expanding Wing (Kate Finn's impossible rooms: laboratory jars & conservatory glass)
    F.shelf(872, F2_FLOOR, { scale: 1.55, w: 22, h: 28, rows: 3, of: "jars", tint: "#6a4c30", seed: 7 }),
    K.window(904, 360, 28, 62, { style: "pointed", tint: "#b8d2c6", bars: true }),
    F.table(912, F2_FLOOR, { scale: 1.5, w: 22, tint: "#6f5338", laid: "papers" }),
  ];

  // 4C. Ground Floor Interior (y=468..640, 6 chambers matching novel room order)
  const F1_BAYS = [
    { name: "Front Porch & Reception", l: 308, r: 392, hue: "#e6d9be" },
    { name: "Living Room", l: 392, r: 526, hue: "#eddfb9" },
    { name: "Dining Room", l: 526, r: 618, hue: "#e5d5b1" },
    { name: "Butler’s Pantry", l: 618, r: 690, hue: "#d8c8a6" },
    { name: "Kitchen", l: 690, r: 786, hue: "#e7dab9" },
    { name: "Master Bedroom", l: 786, r: 940, hue: "#e3cca6" },
  ];
  const f1Rooms = [
    ...F1_BAYS.map((b) => shape(box(b.l, F2_FLOOR + 6, b.r - b.l, F1_FLOOR - F2_FLOOR - 6), "cutaway", b.hue)),
    // Interior partition walls with arched doorways
    ...[392, 526, 618, 690, 786].map((px) => [
      shape(box(px - 3, F2_FLOOR + 6, 6, F1_FLOOR - F2_FLOOR - 76), "masonry", "#b7aa92"),
      shape(box(px - 3, F1_FLOOR - 70, 6, 70), "interior", "#6b5a47"),
    ]),
    // Front Porch & Reception: exterior porch steps, front door, front stairs rising to 2nd floor
    K.stairs(282, F1_FLOOR, 24, 14, 3, { tint: "#c5b9a2", flip: false }),
    K.door(314, F1_FLOOR - 52, 20, 52, { style: "round", tint: "#5b3e28" }),
    K.stairs(346, F1_FLOOR, 42, 84, 9, { tint: "#c4a77d", flip: false }),
    F.chandelier(352, F2_FLOOR + 8, { scale: 1.25 }),
    // Living Room: grand lit fireplace, salvaged curbside recliner, Oriental rug, coat closet w/ triannulus on hat shelf
    F.hearth(436, F1_FLOOR, { scale: 2.1, w: 22, h: 32, tint: "#b08f72", lit: true }),
    F.chair(472, F1_FLOOR, { scale: 1.85, tint: "#7a4434", back: 16 }),
    F.person(478, F1_FLOOR, { scale: 1.65, pose: "sit", tint: "#5a6875", hat: "hair", flip: true }),
    shape(box(410, F1_FLOOR - 4, 78, 4), "interior", "#8f3c33"),
    // Coat closet recess on right partition with high hat shelf & glinting brass triannulus
    shape(box(500, F1_FLOOR - 76, 22, 76), "interior", "#b7a280"),
    line([[500, F1_FLOOR - 56], [522, F1_FLOOR - 56]], 1.4),
    shape(ring(511, F1_FLOOR - 60, 4.2, 2.4, 10), "metal", "#d9a93c"),
    K.window(402, 502, 22, 46, { style: "flat", tint: "#bfd2cc", bars: true }),
    // Dining Room: dining table, chairs, chandelier, two dead wall switches
    F.table(570, F1_FLOOR, { scale: 1.75, w: 30, tint: "#6b4729", cloth: "#d9cdb2", laid: "meal" }),
    F.chair(540, F1_FLOOR, { scale: 1.7, tint: "#5f3e24" }),
    F.chair(600, F1_FLOOR, { scale: 1.7, tint: "#5f3e24", flip: true }),
    F.chandelier(570, F2_FLOOR + 8, { scale: 1.3 }),
    shape(ring(534, 560, 2.2, 3.2, 8), "metal", "#9a9488"),
    shape(ring(542, 560, 2.2, 3.2, 8), "metal", "#9a9488"),
    // Butler's Pantry: bottle shelves, secret helical stair door above, unbroken cellar exit below
    F.shelf(636, F1_FLOOR, { scale: 1.65, w: 18, h: 30, rows: 3, of: "bottles", tint: "#6e4e30", seed: 11 }),
    K.door(662, F1_FLOOR - 48, 20, 48, { style: "round", tint: "#4a3320", open: true }),
    // Kitchen: high longlight cabinet, coffee mill & rapid-brew stainless coffeemaker, Nick brewing coffee
    F.shelf(718, F2_FLOOR + 52, { scale: 1.5, w: 22, h: 20, rows: 2, of: "jars", tint: "#7a5838", seed: 19 }),
    F.table(742, F1_FLOOR, { scale: 1.7, w: 28, tint: "#785739", laid: "papers" }),
    shape(K.opening(736, F1_FLOOR - 24, 9, 10, "round"), "metal", "#b6bfc2"),
    shape(K.opening(749, F1_FLOOR - 22, 6, 8, "flat"), "metal", "#5a4534"),
    F.person(766, F1_FLOOR, { scale: 1.65, pose: "stand", tint: "#5e5449", hat: "hair", flip: true }),
    // Master Bedroom: black four-poster, bathroom window exit, concealed washstand hearth,
    // Primeval Forest Window (upper right), and Oriental Dragon Screen Portal (lower right)!
    F.bed(834, F1_FLOOR, { scale: 1.75, w: 32, tint: "#241e1c", blanket: "#8a3630", canopy: true }),
    F.hearth(878, F1_FLOOR, { scale: 1.65, w: 16, h: 26, tint: "#a88f76", lit: true }),
    // Bathroom open window (footprintless exit, L11)
    K.window(804, 492, 22, 34, { style: "flat", tint: "#c8d7d6", bars: true }),
    // Tall Primeval Forest Window on right wall (y=490..552)
    K.window(916, 490, 24, 62, { style: "pointed", tint: "#7da888", bars: true }),
    F.curtains(924, 486, { w: 32, h: 68, tint: "#6f4739", swags: 2 }),
    // Oriental Silk Dragon Screen concealing second fireplace portal on right wall (y=574..640)
    dragonScreen(918, F1_FLOOR, 64),
    // Winker Inari in silk robe standing beside the dragon screen
    F.person(890, F1_FLOOR, { scale: 1.65, dress: "gown", tint: "#b84438", hair: "#211c1b", hat: "long", pose: "reach", flip: false }),
  ];

  // Continuous Hidden Helical Stair drawn cleanly over the shaft bay (x=624..684, y=296..638)
  const helicalShaft = helicalStairShaft(624, 684, 296, F1_FLOOR);

  // Heavy structural floor beams across all three stories
  const floorSlabs = [
    shape(box(HOUSE_L, ATTIC_FLOOR, HOUSE_R - HOUSE_L, 6), "roof", "#5c4532"),
    shape(box(HOUSE_L, F2_FLOOR, HOUSE_R - HOUSE_L, 6), "roof", "#5c4532"),
    shape(box(HOUSE_L, F1_FLOOR, HOUSE_R - HOUSE_L, 8), "roof", "#4f3b2b"),
  ];

  // 4D. Cellar & Subterranean Cavern (y=648..914)
  const cellar = [
    // Laundry Room (left cellar vault x=312..446, y=656..766)
    shape(K.opening(312, 656, 134, 110, "vault"), "cutaway", "#cfc3ab"),
    K.stairs(314, 766, 56, 84, 9, { tint: "#9c8364", flip: true }),
    // Unheated cast-iron coal furnace + stovepipe
    shape(K.opening(374, 718, 24, 48, "round"), "metal", "#45484c"),
    line([[386, 718], [386, 668], [406, 668]], 2.2),
    // Nick's credit-bought electric washer & dryer
    shape(box(406, 736, 16, 30), "interior", "#f3efe2"),
    shape(ring(414, 750, 5, 5, 10), "glass", "#9cb2b5"),
    shape(box(424, 736, 16, 30), "interior", "#ebe6d8"),
    shape(ring(432, 750, 5, 5, 10), "glass", "#9cb2b5"),
    // Vast Subterranean Cavern sweeping below cellar foundation (x=428..864, y=774..914)
    F.cave(646, CAVERN_FLOOR, { w: 432, h: 132, tint: "#b7a588", rim: "#5b4f41", seed: 19 }),
    F.table(502, CAVERN_FLOOR, { scale: 1.5, w: 26, tint: "#5b442d" }),
    F.shelf(556, CAVERN_FLOOR, { scale: 1.45, w: 24, h: 28, rows: 3, of: "bottles", tint: "#5a422b", seed: 23 }),
    F.crate(614, CAVERN_FLOOR, { scale: 1.8, w: 12, h: 10 }),
    F.barrel(638, CAVERN_FLOOR, { scale: 1.7 }),
    // Cobweb filaments, saucer-sized hairy spiders, giant rat, Bax & Doris exploring with flashlights
    line([[456, 804], [486, 824], [462, 838], [502, 816]], 0.45),
    line([[712, 796], [744, 820], [724, 838]], 0.45),
    giantSpider(476, 820, 1.1),
    giantSpider(730, 814, 1.0),
    cellarRat(680, CAVERN_FLOOR - 2, 1.3),
    F.person(584, CAVERN_FLOOR, { scale: 1.6, pose: "hold", hold: "lantern", tint: "#4f606b", hat: "hair" }),
    F.person(662, CAVERN_FLOOR, { scale: 1.55, pose: "reach", tint: "#7a5846", hat: "hair", flip: true }),
    // Steep uneven second wooden stairs climbing right from cavern to Locked Candlelit Room
    K.stairs(798, CAVERN_FLOOR - 6, 74, 146, 11, { tint: "#8c6d48", flip: false, solid: false }),
    // Locked Candlelit Room (x=646..856, y=656..766) directly under Butler's Pantry & Kitchen
    shape(K.opening(646, 656, 210, 110, "vault"), "cutaway", "#dfc696"),
    // Vaulted vertical stair passage cutting cleanly up into Butler's Pantry
    shape(box(650, 646, 30, 68), "cutaway", "#d9c090"),
    K.stairs(652, 716, 26, 68, 7, { tint: "#a88b63", flip: true }),
    K.door(666, 718, 18, 48, { style: "round", tint: "#4a3320", open: true }),
    // Splintered locked door on right wall (blasted by Bax's flintlock)
    K.door(834, 718, 18, 48, { style: "flat", tint: "#5a3c24", open: true }),
    // Three tall candles illuminating the rescue & Fox Sword ceremony
    F.candle(696, 766, { scale: 2.0, h: 12 }),
    F.candle(756, 766, { scale: 2.0, h: 14 }),
    F.candle(812, 766, { scale: 2.0, h: 12 }),
    // Scarlet silk pillow bearing the ancient straight Fox Sword (ken)
    shape(smooth([[712, 766], [714, 756], [734, 756], [736, 766]], 4, true), "interior", "#a82e28"),
    shape(
      [
        [706, 755],
        [740, 751],
        [744, 753],
        [740, 755],
        [706, 757],
      ],
      "metal",
      "#d9e1e2",
    ),
    // Winker kneeling in bestowal, rescued Cathy & Orizia, and Quorn retreating
    F.person(700, 766, { scale: 1.55, pose: "kneel", dress: "gown", tint: "#b84438", hair: "#211c1b", hat: "long" }),
    F.person(774, 766, { scale: 1.55, pose: "stand", dress: "gown", tint: "#7a5e82", hat: "bun", flip: true }),
    F.person(818, 766, { scale: 1.35, pose: "run", tint: "#8c6d56", hat: "none" }),
  ];

  // 5. Far-Right Portal Realms (3 stacked threshold vignettes + dashed portal beams!)
  const vignetteFrame = (top, h, bgTint) => [
    shape(box(PORTAL_L - 4, top - 4, PORTAL_W + 8, h + 8), "masonry", "#bcae93"),
    shape(box(PORTAL_L, top, PORTAL_W, h), "interior", bgTint),
  ];

  // 5A. Upper Right: Endless Treetops & Goldwurm's Spire (y=46..314)
  const spireVignette = [
    vignetteFrame(46, 268, "#93a3b0"),
    K.cloud(1022, 92, 92, 10, "#d7d4c8"),
    K.cloud(1248, 104, 88, 10, "#d7d4c8"),
    F.flock(1086, 128, { n: 5, w: 80, h: 22, seed: 29 }),
    // Rolling sea of endless distant treetops
    shape(
      [
        [PORTAL_L, 214],
        ...smooth(
          [
            [PORTAL_L, 218],
            [1052, 194],
            [1132, 208],
            [1204, 184],
            [1288, 206],
            [PORTAL_R, 196],
          ],
          18,
        ),
        [PORTAL_R, 314],
        [PORTAL_L, 314],
      ],
      "interior",
      "#6f8362",
    ),
    shape(
      [
        [PORTAL_L, 248],
        ...smooth(
          [
            [PORTAL_L, 250],
            [1066, 232],
            [1146, 244],
            [1204, 216],
            [1276, 242],
            [PORTAL_R, 236],
          ],
          18,
        ),
        [PORTAL_R, 314],
        [PORTAL_L, 314],
      ],
      "interior",
      "#596d4e",
    ),
    // Needle-like hilltop tower: Goldwurm's Spire
    B.tower(1204, 234, {
      w: 22,
      h: 118,
      top: "cone",
      stuff: "stone",
      tint: "#7d7775",
      roofTint: "#3f3b46",
      windows: 3,
      gate: false,
      lit: true,
    }),
    // Dense foreground forest canopy crowns
    ...[1012, 1054, 1098, 1142, 1258, 1304, 1344].map((tx, i) =>
      F.tree(tx, 306, { kind: i % 2 ? "pine" : "oak", scale: 1.05, tint: i % 2 ? "#4a6144" : "#61764f", seed: 50 + i }),
    ),
    // Dashed sightline beam from Attic Dormer across gutter into Goldwurm's vista
    line([[886, 276], [984, 246]], 1.4, "cable"),
  ];

  // 5B. Middle Right: Primeval Faerie Forest (y=338..600)
  const forestVignette = [
    vignetteFrame(338, 262, "#90a496"),
    shape(
      [
        [PORTAL_L, 474],
        ...smooth(
          [
            [PORTAL_L, 478],
            [1078, 456],
            [1180, 470],
            [1284, 454],
            [PORTAL_R, 472],
          ],
          20,
        ),
        [PORTAL_R, 600],
        [PORTAL_L, 600],
      ],
      "interior",
      "#6f825b",
    ),
    // Hidden mossy glade & organic curved spring pool
    shape(ring(1164, 568, 108, 22, 20), "interior", "#8ea06e"),
    shape(ring(1204, 576, 46, 9, 18), "water", "#7aa4a6"),
    line(smooth([[1174, 575], [1192, 573], [1210, 577], [1230, 575]], 6), 0.6),
    // Towering ancient moss-draped trunks & fern-like pines
    F.tree(1018, 558, { kind: "oak", scale: 1.7, tint: "#4b6240", seed: 61 }),
    F.tree(1078, 540, { kind: "pine", scale: 1.65, tint: "#3e553b", seed: 64 }),
    F.tree(1284, 546, { kind: "oak", scale: 1.75, tint: "#485e3e", seed: 67 }),
    F.tree(1338, 562, { kind: "pine", scale: 1.6, tint: "#3c5239", seed: 71 }),
    F.tree(1042, 588, { kind: "bush", scale: 1.0, tint: "#5b7348", seed: 75 }),
    F.tree(1258, 590, { kind: "bush", scale: 0.95, tint: "#546b43", seed: 77 }),
    // White deer, human-faced bear, astral Orizia & Winker Inari standing cleanly beside the spring
    whiteDeer(1224, 550, 1.15),
    faerieBear(1312, 580, 1.05),
    F.person(1076, 576, { scale: 1.65, dress: "gown", tint: "#8c7296", hat: "bun", pose: "reach" }),
    F.person(1124, 576, { scale: 1.6, dress: "gown", tint: "#b84438", hair: "#211c1b", hat: "long", pose: "stand", flip: true }),
    // Dashed portal beam from Master Bedroom Primeval Forest Window
    line([[942, 518], [984, 516]], 1.4, "cable"),
  ];

  // 5C. Lower Right: Moonless Japan -> Musashi's Ridge -> Manjushri's Shrine & Crimson Sea (y=624..916)
  const japanVignette = [
    vignetteFrame(624, 292, "#3a4254"),
    // Layered twilight-to-crimson-dawn horizon bands (smooth organic sky gradient)
    shape(
      [
        [PORTAL_L, 710],
        ...smooth([[PORTAL_L, 728], [1086, 712], [1186, 686], [1282, 660], [PORTAL_R, 646]], 24),
        [PORTAL_R, 846],
        [PORTAL_L, 846],
      ],
      "interior",
      "#55495c",
    ),
    shape(
      [
        [1080, 780],
        ...smooth([[1080, 784], [1166, 750], [1246, 718], [1316, 704], [PORTAL_R, 698]], 22),
        [PORTAL_R, 846],
        [1080, 846],
      ],
      "interior",
      "#7d5459",
    ),
    shape(
      [
        [1180, 804],
        ...smooth([[1180, 804], [1252, 774], [1318, 762], [PORTAL_R, 756]], 20),
        [PORTAL_R, 846],
        [1180, 846],
      ],
      "interior",
      "#9d5c55",
    ),
    K.cloud(1018, 694, 86, 9, "#51586b"),
    K.cloud(1248, 706, 92, 9, "#966563"),
    K.sun(1322, 822, 18, "#d8563c"),
    // Crimson Sea at far bottom-right
    K.water(1234, 836, 134, 80, { tint: "#8c575c", swell: 1.5, waves: 4, seed: 44 }),
    // Flooded moonless grain fields on left -> climbing rugged ridge -> Manjushri's shrine terrace
    shape(
      [
        [PORTAL_L, 844],
        ...smooth(
          [
            [PORTAL_L, 844],
            [1066, 840],
            [1116, 782],
            [1168, 768],
            [1238, 796],
            [1262, 842],
          ],
          16,
        ),
        [1240, 916],
        [PORTAL_L, 916],
      ],
      "interior",
      "#6a6b58",
    ),
    K.water(988, 868, 120, 44, { tint: "#51616c", swell: 0.7, waves: 2, seed: 48 }),
    // Wind-twisted pines along Musashi's Ridge
    F.tree(1092, 814, { kind: "pine", scale: 1.05, tint: "#3c4f41", seed: 81 }),
    F.tree(1152, 774, { kind: "pine", scale: 1.1, tint: "#3c4f41", seed: 84 }),
    // Old woman with glowing paper lantern, three faint swordsmen, Musashi, & lion-headed Manjushri
    F.person(1016, 844, { scale: 1.45, dress: "robe", tint: "#5a5652", hold: "lantern", pose: "hold" }),
    F.person(1056, 842, { scale: 1.2, dress: "robe", tint: "#3a3e48", hold: "sword", pose: "stand", flip: true }),
    F.person(1124, 782, { scale: 1.55, dress: "robe", tint: "#434852", hold: "sword", pose: "stand", flip: true }),
    shrinePavilion(1224, 792),
    F.person(1214, 792, { scale: 1.55, dress: "robe", tint: "#d2a246", hold: "sword", pose: "spread", hat: "horns" }),
    // Dashed portal beam from Master Bedroom Oriental Dragon Screen
    line([[942, 608], [984, 672]], 1.4, "cable"),
  ];

  return group(
    skyBands,
    farGrounds,
    garage,
    yardFixtures,
    riverSlope,
    cellarEarth,
    houseShell,
    atticCavity,
    f2Rooms,
    f1Rooms,
    helicalShaft,
    floorSlabs,
    cellar,
    spireVignette,
    forestVignette,
    japanVignette,
  );
}

// ── Stops, Titles, Progressive Details & Zoomable Regions ────────────────────
function buildPlaces() {
  const settlements = {
    // Far Left Grounds (6)
    "Roadside Mailbox & Driveway": { at: [108, 482], offset: [0, 22] },
    "Back Lawn Fairy Ring": { at: [222, 434], offset: [0, -24] },
    "Three-Bay Garage": { at: [152, 622], offset: [0, 34], major: true },
    "Conjoined Edison Box": { at: [286, 548], offset: [-16, -28] },
    "Wooded Slope": { at: [148, 762], offset: [10, 4] },
    "The River": { at: [142, 892], offset: [10, 4] },

    // Attic (1)
    "Attic": { at: [624, 286], offset: [0, -24], major: true },

    // Second Floor (5)
    "Closed-Window Room": { at: [368, 438], offset: [0, -64] },
    "Side-Door Stairs": { at: [474, 438], offset: [0, 20] },
    "Nick’s Upstairs Room": { at: [568, 438], offset: [0, -64] },
    "Hidden Helical Stair": { at: [654, 424], offset: [0, -18] },
    "Ieuan’s Bedroom": { at: [764, 438], offset: [0, -64], major: true },

    // Ground Floor (6)
    "Front Porch & Reception": { at: [352, 612], offset: [0, -88] },
    "Living Room": { at: [458, 610], offset: [0, -34], major: true },
    "Dining Room": { at: [570, 610], offset: [0, 22] },
    "Butler’s Pantry": { at: [654, 610], offset: [0, -38], major: true },
    "Kitchen": { at: [740, 610], offset: [0, 22] },
    "Master Bedroom": { at: [864, 610], offset: [0, -36], major: true },

    // Cellar (2)
    "Laundry Room": { at: [378, 738], offset: [0, -42] },
    "Locked Candlelit Room": { at: [754, 742], offset: [0, -34], major: true },
  };

  // 4 non-Euclidean / otherworldly / subterranean estimated spaces
  const estimates = {
    "Vast Subterranean Cavern": [620, 874],
    "Goldwurm’s Spire": [1204, 224],
    "Primeval Faerie Forest": [1176, 514],
    "Manjushri’s Shrine": [1214, 788],
  };

  // Resting architectural titles for strata & threshold vignettes
  const titles = {
    "1300 RIVERPATH ROAD": { at: [624, 134], size: 11.5, kind: "chamber" },
    "VAST SUBTERRANEAN CAVERN": { at: [618, 844], size: 10.5, kind: "chamber" },
    "ENDLESS TREETOPS & GOLDWURM’S SPIRE": { at: [1176, 68], size: 10.5, kind: "region" },
    "PRIMEVAL FAERIE FOREST": { at: [1176, 360], size: 10.5, kind: "forest" },
    "MOONLESS JAPAN & CRIMSON SEA": { at: [1176, 646], size: 10.5, kind: "region" },
  };

  // Progressive zoom-gated details (minZoom 1.8–2.4)
  const details = {
    "Triannulus on hat shelf": { at: [511, 580], minZoom: 1.8, kind: "landmark", offset: [-10, -14] },
    "Catfish opal ring": { at: [186, 898], minZoom: 1.9, kind: "landmark", offset: [10, 12] },
    "Forged instructions": { at: [446, 578], minZoom: 2.1, kind: "landmark", offset: [10, -10] },
    "Fox Sword pillow": { at: [724, 756], minZoom: 1.8, kind: "landmark", offset: [-10, -16] },
    "Locked trunk (AQ1313)": { at: [164, 616], minZoom: 1.8, kind: "landmark", offset: [-8, -18] },
    "Oriental dragon screen": { at: [918, 598], minZoom: 1.8, kind: "landmark", offset: [-12, -14] },
    "Goldwurm’s needle spire": { at: [1204, 146], minZoom: 1.8, kind: "landmark", offset: [12, 0] },
    "Attic escritoire coins": { at: [718, 306], minZoom: 2.0, kind: "landmark", offset: [10, -10] },
    "Winkle’s wire cage": { at: [507, 308], minZoom: 2.0, kind: "landmark", offset: [-10, -14] },
    "Chained dwarf staple": { at: [691, 434], minZoom: 2.0, kind: "landmark", offset: [10, -10] },
    "Front stairs": { at: [370, 566], minZoom: 2.0, kind: "landmark", offset: [10, -8] },
    "Musashi’s ridge": { at: [1124, 782], minZoom: 1.8, kind: "landmark", offset: [-10, -16] },
    "Crimson sea sunrise": { at: [1322, 822], minZoom: 2.0, kind: "landmark", offset: [-12, -14] },
    "Impossible laboratory": { at: [894, 430], minZoom: 2.1, kind: "landmark", offset: [0, -18] },
  };

  // 4 zoomable elevation strata regions
  const regions = {
    "Attic & Goldwurm’s Spire": [280, 36, 1100, 304],
    "Second Floor & Helical Stair": [270, 304, 710, 200],
    "Ground Floor & Bedroom Portals": [270, 446, 1110, 224],
    "Cellar Cavern & Three-Bay Garage": [24, 510, 948, 434],
  };

  return { settlements, estimates, titles, details, regions, within: {} };
}

// ── Cross-sheet link validator against canonical IDS ─────────────────────────
const VALID_EVENTS = new Set(IDS.events);
const VALID_ITEMS = new Set(IDS.letterItems);

function evLink(label, eventId) {
  if (!VALID_EVENTS.has(eventId)) throw new Error(`Unknown timeline event ID: ${eventId}`);
  return { label: curly(label), hash: `#${IDS.sheets.timeline}?event=${eventId}` };
}

function itemLink(label, itemId) {
  if (!VALID_ITEMS.has(itemId)) throw new Error(`Unknown letters item ID: ${itemId}`);
  return { label: curly(label), hash: `#${IDS.sheets.letters}?item=${itemId}` };
}

// ── Seven Multi-Chapter Indoor & Threshold Routes ────────────────────────────
function buildRoutes(st) {
  const ref = (...cites) => st.refs(cites);

  const visit = (id, placeName, label, locator, note, cites, links = []) => ({
    id,
    place: placeName,
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: ref(...cites),
    ...(links.length ? { links } : {}),
  });

  const makeRoute = ({ name, major, tint, time, note, cites, visits }) => ({
    name: curly(name),
    ...(major ? { major: true } : {}),
    tint,
    time: curly(time),
    note: curly(note),
    refs: ref(...cites),
    stops: visits.map((v) => v.place),
    visits,
  });

  return [
    makeRoute({
      name: "Baxter Dunn",
      major: true,
      tint: "#9d3b2d",
      time: "Letters 2 to 41 · Squatting to sorcerous mastery",
      note: "From squatting in five bare rooms to commanding an expanding house of forty chambers, Bax charts every stairwell, hidden shaft, cellar cavern, and outer threshold.",
      cites: [CITE.L02, CITE.L04, CITE.L05, CITE.L07, CITE.L09, CITE.L11, CITE.L14, CITE.L18, CITE.L20, CITE.L31, CITE.L35, CITE.L36, CITE.L38, CITE.L41],
      visits: [
        visit(
          "bax/squat",
          "Front Porch & Reception",
          "Squatting inside 1300 Riverpath",
          "Letters 2–3 · Deed and broken glass",
          "Bax sleeps in the vacant white house, repairs smashed panes, and receives the deed already bearing his name while declining Mr. Black’s papers.",
          [CITE.L02, CITE.L03],
          [evLink("Timeline · Squatting and deed", "sh-squat-deed"), itemLink("Letters · Letter 2", "l02")],
        ),
        visit(
          "bax/triannulus",
          "Living Room",
          "Aligning the brass triannulus",
          "Letters 4–5 · Three fish and recliner",
          "Recovering Emlyn’s dropped three-ring device, Bax lines up three fish, lights the longlight, and later hauls a salvaged curbside recliner beside the hearth.",
          [CITE.L04, CITE.L05],
          [evLink("Timeline · Triannulus and catfish", "sh-triannulus-fish"), itemLink("Letters · Letter 4", "l04")],
        ),
        visit(
          "bax/catfish-ring",
          "The River",
          "Catfish supper and opal ring",
          "Letter 4 · Fisherman’s luck",
          "After Bax fails to hook a bite along the dark south bank, a night neighbor brings a lamp and three fish hiding Ambrosius’s color-shifting ring.",
          [CITE.L04],
          [evLink("Timeline · Triannulus and catfish", "sh-triannulus-fish"), itemLink("Letters · Letter 4", "l04")],
        ),
        visit(
          "bax/trapdoor",
          "Side-Door Stairs",
          "Nailing side door and ladder climb",
          "Letters 3 & 5 · Growing upper rooms",
          "Having nailed the side door shut, Bax counts six or seven unfamiliar upstairs rooms and climbs a narrow oak-rod closet ladder through the trapdoor.",
          [CITE.L03, CITE.L05],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "bax/winkle-cage",
          "Attic",
          "Unsoiled cage and black antiques",
          "Letters 5 & 7 · Attic discovery",
          "Beneath the pitched roof, Bax frees a speaking fox from an unsoiled wire cage and marvels at massive black antique beds too wide for any trapdoor.",
          [CITE.L05, CITE.L07],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "bax/spire-sight",
          "Goldwurm’s Spire",
          "Endless treetops beyond the dormer",
          "Letters 7 & 9 · Warlock’s distant tower",
          "Cranking open the dusty attic dormer, Bax looks across miles of impossible green forest toward the needle tower where Goldwurm murdered Ambrosius.",
          [CITE.L07, CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/fairy-ring",
          "Back Lawn Fairy Ring",
          "Moonlit dancers and fresh mushrooms",
          "Letter 7 · Dream and morning ring",
          "Dreaming of crowned and grotesque figures dancing in moonlight behind the house, Bax wakes to three dead hearth birds and a fresh circle of lawn mushrooms.",
          [CITE.L07],
          [evLink("Timeline · Ieuan’s assault", "sh-ieuan-beating"), itemLink("Letters · Letter 7", "l07")],
        ),
        visit(
          "bax/beating",
          "Living Room",
          "Hat-shelf cache and ringed rescuer",
          "Letter 7 · Nighttime assault",
          "When Ieuan breaks in seeking the triannulus hidden high on the coat-closet shelf, a vanishing big man wearing Ted’s wedding band halts the beating.",
          [CITE.L07],
          [evLink("Timeline · Ieuan’s assault", "sh-ieuan-beating"), itemLink("Letters · Letter 7", "l07")],
        ),
        visit(
          "bax/helical-door",
          "Butler’s Pantry",
          "Overlooked back door to stairs",
          "Letter 9 · Hidden pantry passage",
          "Trailing Emlyn between dining room and kitchen, Bax discovers an overlooked pantry door—a room whose very existence later startles Martha Murrey.",
          [CITE.L09, CITE.L11],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/spiral-ascent",
          "Hidden Helical Stair",
          "Spiral ascent and mattress haul",
          "Letter 9 · Coins and lumpy mattress",
          "Bax climbs the steep corkscrew shaft past Ieuan’s door, pockets three Greek gold coins upstairs, and wrestles the cash-stuffed attic mattress down.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/whispering-wood",
          "Wooded Slope",
          "Whispering wood by midnight water",
          "Letter 11 · Disposing of evidence",
          "Finding Star Paxton’s severed leg two steps off the dark porch after Kate Finn drives away, Bax carries it past whispering eyes down to the river.",
          [CITE.L11],
          [evLink("Timeline · Star Paxton slain", "sh-star-paxton"), itemLink("Letters · Letter 11", "l11")],
        ),
        visit(
          "bax/dead-switches",
          "Dining Room",
          "Lifeless switches and stitched cash",
          "Letter 12 · Phantom house lights",
          "After phantom lights vanish at dusk, Bax flips two dead dining-room switches, sews bills back into the torn mattress, and fences verbally with Cathy Ruth.",
          [CITE.L12],
          [evLink("Timeline · Cathy and Hardaway", "sh-cathy-hardaway"), itemLink("Letters · Letter 12", "l12")],
        ),
        visit(
          "bax/limousine",
          "Three-Bay Garage",
          "Torching locks off limousine AQ1313",
          "Letter 14 · Three padlocked bays",
          "Locksmith Les Nilsen burns through rusted padlocks, exposing gardening gear, antique furniture, and a massive six-wheeled touring car bearing a heavy locked trunk.",
          [CITE.L14],
          [evLink("Timeline · Garage limousine opened", "sh-garage-limousine"), itemLink("Letters · Letter 14", "l14")],
        ),
        visit(
          "bax/evict-nick",
          "Nick’s Upstairs Room",
          "Evicting limping tramp Nick",
          "Letter 17 · Second-floor sweep",
          "Sweeping upstairs past a dwarf chained at Ieuan’s door, Bax bluffs calling police to march an old man on a crutch and his little terrier outside.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "bax/severed-head",
          "Conjoined Edison Box",
          "Broken meter lock at dawn",
          "Letter 18 · Head beside the utility box",
          "Returning at dawn, Nick uncovers a severed woman’s head beside the shattered Conjoined Edison lock; Bax pays forty dollars to sink it in deep water.",
          [CITE.L18],
          [evLink("Timeline · Skotos Strip and Lupine", "sh-strip-lupine"), itemLink("Letters · Letter 18", "l18")],
        ),
        visit(
          "bax/forest-window",
          "Master Bedroom",
          "Silk robe and altered window",
          "Letter 20 · Concealed bedroom hearths",
          "Bax hires Nick, counts the mattress hoard behind bolted doors, gifts a silk gown to his midnight visitor, and climbs out a window facing ancient woods.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "bax/faerie-trek",
          "Primeval Faerie Forest",
          "White deer and astral trance",
          "Letter 20 · Miles past moss-draped trees",
          "Taking blind astral Orizia’s arm, Bax answers Hardaway’s faint phone call and treks miles with Winker Inari past white deer and a human-faced bear.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "bax/cellar-descent",
          "Laundry Room",
          "Armed descent past coal furnace",
          "Letter 31 · Open rear cellar doors",
          "Strapping loaded flintlocks into his belt, Bax leads Doris down wide-open bulkhead stairs past the cold coal furnace and Nick’s credit-bought laundry machines.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/cavern-rat",
          "Vast Subterranean Cavern",
          "Giant spiders and rat attack",
          "Letter 31 · Impossibly vast cellar",
          "Beyond the laundry vault stretches a dusty cobwebbed abyss crawling with saucer-sized spiders; Bax clubs a head-sized rat off Doris’s hair before climbing uneven steps.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/fox-sword",
          "Locked Candlelit Room",
          "Expelling Quorn and Fox Sword",
          "Letter 31 · House-master command",
          "Blasting the locked door, Bax shouts Quorn into submission after his second flintlock misfires, frees Cathy and Orizia, and receives the ancient Fox Sword.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/river-practice",
          "The River",
          "Clearing touchholes at the bank",
          "Letter 35 · Riverbank bottle drills",
          "With George missing after bail, Bax clears clogged flintlock touchholes, practices shooting glass bottles along the riverbank slope, and writes Shell for gunfight tips.",
          [CITE.L35],
          [evLink("Timeline · Duel preparations", "sh-duel-prep"), itemLink("Letters · Letter 35", "l35")],
        ),
        visit(
          "bax/nick-coffee",
          "Kitchen",
          "Interrogating Nick over fresh coffee",
          "Letter 36 · Trough story and wolf confession",
          "Over beans ground in a stainless machine, Nick claims he was grown in Zwart’s trough while Bax admits shooting a wolf that reverted to a naked man.",
          [CITE.L36],
          [itemLink("Letters · Letter 36", "l36"), itemLink("Letters · Lakeshore night splits", "split-lakeshore")],
        ),
        visit(
          "bax/dragon-screen",
          "Master Bedroom",
          "Through the hinged dragon screen",
          "Letter 38 · Stepping into moonless dark",
          "Finding George’s lethal duel note, Bax girds on the Fox Sword and follows Winker through the hinged center leaf of the painted Oriental hearth screen.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "bax/manjushri",
          "Manjushri’s Shrine",
          "Musashi’s ridge and lion oracle",
          "Letter 38 · Dawn above the crimson sea",
          "When two-sworded Musashi yields the pine ridge, lion-headed Manjushri tells Bax to join forces with the woman George struck before they walk home at crimson sunrise.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "bax/trunk-call",
          "Roadside Mailbox & Driveway",
          "Scratching trunk and riverbank call",
          "Letters 28 & 41 · Driveway phone alerts",
          "Mail checks arrive at the rusty box, Toby phones as Les picks the odorous driveway trunk, and later trapped Nicholas calls Bax mid-battle from inside it.",
          [CITE.L28, CITE.L41],
          [evLink("Timeline · Riverman riverbank battle", "sh-riverman-battle"), itemLink("Letters · Letter 41", "l41")],
        ),
      ],
    }),

    makeRoute({
      name: "Winkle / Winker Inari",
      major: true,
      tint: "#c66c2b",
      time: "Letters 5 to 38 · Facefox familiar and guide",
      note: "One shapeshifting Japanese facefox moves fluidly between attic cage, kitchen cabinet, master bedroom hearths, cellar sanctuary, and both eastern threshold realms.",
      cites: [CITE.L05, CITE.L08, CITE.L09, CITE.L11, CITE.L20, CITE.L31, CITE.L36, CITE.L38],
      visits: [
        visit(
          "winkle/cage-release",
          "Attic",
          "Freed from unsoiled wire cage",
          "Letters 5 & 9 · Attic fox and mattress",
          "Kept captive by Ieuan inside a spotless steel-wire cage, Winkle earns freedom from Bax and later tugs out the heavy antique mattress stuffed with cash.",
          [CITE.L05, CITE.L09],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "winkle/wood-return",
          "Wooded Slope",
          "Released in the rear trees",
          "Letter 5 · Peeking back at the window",
          "Bax carries Winkle down toward the little wood above the river to set her wild, yet minutes later she pads back to peer through his window.",
          [CITE.L05],
          [itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "winkle/living-room-voice",
          "Living Room",
          "Speaking downstairs beside the hearth",
          "Letter 8 · Sibilant voice in the living room",
          "Pacing the living room carpet while Bax nurses his bruises from Ieuan, Winkle drops all pretense of being a mute animal and speaks plainly before Emlyn’s parley.",
          [CITE.L08],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "winkle/longlight-cabinet",
          "Kitchen",
          "Hiding Emlyn’s stolen longlight",
          "Letter 8 · High cabinet cache",
          "Slipping Emlyn’s sorcerous taper out of Bax’s pocket during the upstairs standoff, Winkle stashes it atop a tall kitchen cabinet before returning it with a grin.",
          [CITE.L08],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "winkle/bite-ieuan",
          "Hidden Helical Stair",
          "Unmasking impostor Ieuan",
          "Letter 9 · Biting the retreating twin",
          "When Bax traps Ieuan’s impersonation with George’s name at the attic stairhead, Winkle lunges down the helical treads snapping fiercely at Ieuan’s calf.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "winkle/midnight-visit",
          "Master Bedroom",
          "Midnight visit and bathroom exit",
          "Letters 11 & 20 · Facefox beside the hearth",
          "Visiting Bax overnight in human shape, she spills cash from the mattress, slips footprintless through the bathroom window, and later names Toby and herself familiars.",
          [CITE.L11, CITE.L20],
          [evLink("Timeline · Star Paxton slain", "sh-star-paxton"), itemLink("Letters · Letter 11", "l11")],
        ),
        visit(
          "winkle/inari-guide",
          "Primeval Faerie Forest",
          "Guiding Bax as Winker Inari",
          "Letter 20 · Silk gown and platform shoes",
          "Wearing Bax’s gifted silk robe, ivory hairpins, and high platform shoes, Winker Inari bows in the ancient wood and leads Bax back by scent.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "winkle/bestow-sword",
          "Locked Candlelit Room",
          "Bestowing the ancient Fox Sword",
          "Letter 31 · Scarlet silk pillow ceremony",
          "Throwing wide the unbroken cellar exit after Quorn flees, Winker kneels holding a scarlet silk pillow and places the straight Japanese Fox Sword into Bax’s belt.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "winkle/cellar-exit",
          "Butler’s Pantry",
          "Leading survivors up from cellar",
          "Letter 31 · Direct pantry shortcut",
          "Bypassing the spider-filled subterranean abyss entirely, Winker escorts Bax, Doris, injured Cathy, and Orizia straight out of the candlelit chamber into the pantry.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "winkle/fan-proof",
          "Master Bedroom",
          "Painted fan in barricaded room",
          "Letters 36 & 38 · Hinged screen threshold",
          "Leaving a painted folding fan inside Bax’s bolted bedroom as proof of her nightly passage, Winker swings open the silk dragon screen for a dawn journey.",
          [CITE.L36, CITE.L38],
          [itemLink("Letters · Letter 36", "l36"), evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire")],
        ),
        visit(
          "winkle/japan-guide",
          "Manjushri’s Shrine",
          "Lantern coins and three swordsmen",
          "Letter 38 · Guiding Bax across dark fields",
          "Paying an old guide in strung coins and tricking three belligerent young swordsmen into quarreling, Winker conducts Bax over Musashi’s pine ridge to Manjushri.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
      ],
    }),

    makeRoute({
      name: "Old Nick (Zwart Black)",
      major: true,
      tint: "#3d5c5c",
      time: "Letters 17 to 42 · Master sorcerer in disguise",
      note: "Disguised as a limping tramp on a forked crutch-staff, the house’s true builder quietly reclaims his rooms, installs appliances, swaps windows, and traps Nicholas.",
      cites: [CITE.L17, CITE.L18, CITE.L20, CITE.L36, CITE.L41, CITE.L42],
      visits: [
        visit(
          "nick/upstairs-camp",
          "Nick’s Upstairs Room",
          "Sheltering upstairs with terrier Toby",
          "Letter 17 · Crutch and sharp-eyed dog",
          "Playing with his familiar terrier in a dusty second-floor room near Ieuan’s quarters, Old Nick hides his true identity behind false teeth and a rag-padded crutch.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "nick/eviction",
          "Front Porch & Reception",
          "Marched out the front door",
          "Letter 17 · Feigned humble departure",
          "Threatened with police, the lame manservant hobbles obediently down the front stairs and onto the porch, volunteering only the clipped name Nick.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "nick/head-box",
          "Conjoined Edison Box",
          "Finding head by utility box",
          "Letter 18 · Dawn disposal bargain",
          "Returning next morning as the electrician repairs the broken utility box, Nick shows Bax a severed woman’s head and accepts forty dollars to weight it underwater.",
          [CITE.L18],
          [evLink("Timeline · Skotos Strip and Lupine", "sh-strip-lupine"), itemLink("Letters · Letter 18", "l18")],
        ),
        visit(
          "nick/appliances",
          "Laundry Room",
          "Electric washer bought on credit",
          "Letter 20 · Basement laundry installation",
          "While noting the antique coal furnace lacks fuel, Nick pledges Bax’s credit with payments deferred until July to install an electric washer and dryer below.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/refurnish",
          "Dining Room",
          "Refurnishing downstairs chambers",
          "Letter 20 · Rug, table, and escritoire",
          "Helped by Ieuan, Nick lays an Oriental rug, sets up a dining table, shifts the antique escritoire downstairs, and secures formal houseman wages.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/concealed-hearths",
          "Master Bedroom",
          "Exposing two hidden bedroom hearths",
          "Letter 20 · Washstand and silk screen",
          "Nick rolls back a castered washstand to reveal a laid wood fire, folds open the dragon screen where Winkle and Toby lounge, and offers Arabic cuisine.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/agile-swap",
          "Primeval Faerie Forest",
          "Nimble exit through second window",
          "Letter 20 · Swapping places for Orizia",
          "Shedding his crippled limp when Joe honks outside, Nick climbs smoothly out a side window to escort heavy Orizia—who promptly vanishes behind him.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/trough-cover",
          "Kitchen",
          "False trough-origin cover story",
          "Letter 36 · Coffee interrogation",
          "Brewing coffee in a stainless pot, Nick tells Bax he was grown in Zwart’s trough like Nicholas—a cover story exposed when he unmasks as Zwart Black.",
          [CITE.L36, CITE.L41],
          [itemLink("Letters · Letter 36", "l36"), evLink("Timeline · Riverman riverbank battle", "sh-riverman-battle")],
        ),
        visit(
          "nick/trap-nicholas",
          "Three-Bay Garage",
          "Cornering and locking Nicholas",
          "Letters 41–42 · Trunk lock turned",
          "Arming Doris with a pistol, the butler joins George and Orizia to drive vampire Nicholas back into the strapped limousine trunk and turn the key.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
      ],
    }),

    makeRoute({
      name: "Emlyn & Ieuan Black",
      tint: "#5b487a",
      time: "Letters 2 to 23 · Faerie-raised twin sons",
      note: "Zwart’s archaic faerie-raised twin sons claim the upper rooms, teach Bax triannulus numen, chain Quorn at Ieuan’s door, and expose the hidden spiral staircase.",
      cites: [CITE.L02, CITE.L07, CITE.L08, CITE.L09, CITE.L17, CITE.L22, CITE.L23],
      visits: [
        visit(
          "twins/closed-window",
          "Closed-Window Room",
          "Emlyn’s closed-window fifteen-foot leap",
          "Letters 2 & 8 · Breeches and smashed pane",
          "Caught prowling before dawn in wide sleeves and breeches, Emlyn drops the brass triannulus and escapes past a latched upper sash; Ieuan later shatters a pane.",
          [CITE.L02, CITE.L08],
          [evLink("Timeline · Squatting and deed", "sh-squat-deed"), itemLink("Letters · Letter 2", "l02")],
        ),
        visit(
          "twins/parley",
          "Living Room",
          "Triannulus lesson and carpet spit",
          "Letters 8, 9, 22 & 23 · Coal fire and warnings",
          "Emlyn lights the longlight from hearth coals to explain numen and later reports a male severed head; bitter Ieuan visits during a draft and spits on the rug.",
          [CITE.L08, CITE.L09, CITE.L22, CITE.L23],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 22", "l22")],
        ),
        visit(
          "twins/mail-flag",
          "Roadside Mailbox & Driveway",
          "Meeting the summer postman",
          "Letter 9 · Archaic clothes in daylight",
          "Stepping out into bright sunshine wearing archaic breeches beside Bax and Winkle, Emlyn watches the mail carrier drop the rusty mailbox flag and leave a check.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "twins/secret-pantry",
          "Butler’s Pantry",
          "Opening the overlooked stair door",
          "Letter 9 · Back of the butler’s pantry",
          "Tired of climbing closet ladders to hunt Winkle, Emlyn unlatches a concealed rear pantry door giving direct access to the house’s hidden spiral shaft.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "twins/impostor",
          "Hidden Helical Stair",
          "Ieuan’s imposture exposed",
          "Letter 9 · Failing the George Dunn test",
          "Posing as his gentle twin on the corkscrew landing, Ieuan slips by calling Winkle male and accepting the name George Dunn before fleeing past biting teeth.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "twins/ieuan-den",
          "Ieuan’s Bedroom",
          "Dead fox, rabbit, and chained Quorn",
          "Letters 9 & 17 · Crowded upper chamber",
          "Inside a cluttered room ringed by antiques, a dead fox and rabbit lie beside Ieuan’s bed; days later Bax finds an iron door staple chaining dwarf Quorn.",
          [CITE.L09, CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "twins/gold-alarm",
          "Attic",
          "Horror over three gold coins",
          "Letter 9 · Runaway money entanglement",
          "When Bax lifts three Greek gold coins from an antique escritoire drawer after prematurely snuffing the longlight, horrified Emlyn bolts from the attic.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "twins/spire-lore",
          "Goldwurm’s Spire",
          "Naming Ambrosius’s killer",
          "Letter 9 · Distant hilltop needle",
          "Pointing past the crank-opened dormer across endless green canopy, Emlyn tells Bax that warlock Goldwurm strangled Ambrosius yet still hunts his sorcerous weapon.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
      ],
    }),

    makeRoute({
      name: "Quorn & Nicholas the Butler",
      tint: "#6c4a3a",
      time: "Letters 14 to 42 · Chained dwarf and trapped homunculus",
      note: "Two distinct housebound perils—Ieuan’s collared captive Quorn and Zwart’s trough-grown vampire Nicholas—break loose inside 1300 Riverpath before defeat.",
      cites: [CITE.L14, CITE.L17, CITE.L28, CITE.L31, CITE.L36, CITE.L41, CITE.L42],
      visits: [
        visit(
          "perils/quorn-chained",
          "Ieuan’s Bedroom",
          "Dwarf chained at door staple",
          "Letter 17 · Steel collar and curses",
          "When Ieuan clears out his dead animals, he leaves ugly muscular Quorn tethered to an iron staple on the bedroom frame snatching angrily at Bax’s belt.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "perils/quorn-expelled",
          "Locked Candlelit Room",
          "Ironskin broken by owner’s word",
          "Letter 31 · Expelled from the cellar",
          "Wearing a snapped chain in a candlelit vault, Quorn laughs off a misfiring flintlock yet turns gray and flees the instant house-master Bax commands him out.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "perils/trunk-sealed",
          "Three-Bay Garage",
          "Rattling and scratching inside AQ1313",
          "Letters 14, 20 & 28 · Four-man luggage trunk",
          "Sealed inside the vintage limousine’s strapped rear trunk in Bay 3, Nicholas rattles during restoration and scratches loudly when locksmith Les picks the lock.",
          [CITE.L14, CITE.L28],
          [evLink("Timeline · Garage limousine opened", "sh-garage-limousine"), itemLink("Letters · Letter 14", "l14")],
        ),
        visit(
          "perils/trunk-opened",
          "Roadside Mailbox & Driveway",
          "Skeletal butler freed on driveway",
          "Letter 31 · Rusty clasps unbuckled",
          "Ignoring Bax’s shout after the cellar rescue, George throws back the limousine trunk straps, releasing a tall skeletal figure in rusty black with burning eyes.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "perils/butler-entry",
          "Front Porch & Reception",
          "Bowing as Nicholas the butler",
          "Letter 31 · Marching indoors",
          "Bowing stiffly in the headlights, the gaunt creature announces himself as Nicholas, the butler, and strides straight through the front entrance into the shadows.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "perils/house-prowl",
          "Living Room",
          "Vanishing into expanding rooms",
          "Letters 31 & 36 · Pursued indoors",
          "Pursued across the dark parlor by furious George, the blood-drinking homunculus melts into the house’s shifting corridors before raiding families two miles downriver.",
          [CITE.L31, CITE.L36],
          [itemLink("Letters · Letter 36", "l36"), itemLink("Letters · Vampire capture splits", "split-vampire")],
        ),
        visit(
          "perils/trunk-relocked",
          "Three-Bay Garage",
          "Cornered and locked back inside",
          "Letters 41–42 · Calling Bax from confinement",
          "Driven back into the trunk by Zwart, George, Doris, and Orizia, trapped Nicholas phones Bax on Doris’s handset moments before the butler turns the key.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
      ],
    }),

    makeRoute({
      name: "Doris, Cathy, Orizia & Kate",
      tint: "#3c6e7a",
      time: "Letters 5 to 38 · Four mortal witnesses",
      note: "Four outside witnesses—realtor Doris, reporter Cathy, psychic Orizia, and Officer Kate Finn—corroborate the cellar horrors, forest portal, and Goldwurm’s Spire.",
      cites: [CITE.L05, CITE.L12, CITE.L20, CITE.L26, CITE.L31, CITE.L38],
      visits: [
        visit(
          "women/doris-honks",
          "Roadside Mailbox & Driveway",
          "Sedan pickups and lawn escape",
          "Letters 5, 12 & 31 · Driveway departures",
          "Doris honks outside to drive Bax to Lakeshore and Country Hill, and later rams George’s bumper across the dark lawn rushing injured Cathy to emergency care.",
          [CITE.L05, CITE.L12, CITE.L31],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "women/cathy-visits",
          "Living Room",
          "Cathy Ruth accepts cellar tour",
          "Letters 12 & 26 · Returning Skotos’s note",
          "Sentinel reporter Cathy returns Skotos’s unsigned silver-bullet note after meeting Lupine in the parlor and rashly enters the house alone before midnight.",
          [CITE.L12, CITE.L26],
          [evLink("Timeline · Cathy and Hardaway", "sh-cathy-hardaway"), itemLink("Letters · Letter 26", "l26")],
        ),
        visit(
          "women/cellar-entry",
          "Laundry Room",
          "Doris descends in high heels",
          "Letter 31 · Borrowed trousers in cellar",
          "Dressed in Bax’s old shirt and trousers yet keeping her heels, worried Doris descends the open bulkhead steps past the new washer and dryer with a flashlight.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "women/rat-attack",
          "Vast Subterranean Cavern",
          "Giant rat tangles Doris’s hair",
          "Letter 31 · Weeping amid cobwebs",
          "When a monstrous rat latches onto Doris’s hair among saucer-sized spiders, she begs to turn back, pushing them up steep unfamiliar wooden stairs toward screams.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "women/rescued",
          "Locked Candlelit Room",
          "Orizia and Cathy freed from Quorn",
          "Letter 31 · Bound behind the dwarf",
          "Bax drives Quorn off half-naked Madame Orizia—who waives her fee in shock—and cuts away the cords binding assaulted reporter Cathy Ruth in the rear corner.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "women/pantry-escape",
          "Butler’s Pantry",
          "Escorted straight to ground floor",
          "Letter 31 · Out the unbroken door",
          "Winker leads Doris, shaken Cathy, and shivering Orizia straight out of the candlelit cellar through the butler’s pantry toward the dark front yard.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "women/orizia-trance",
          "Master Bedroom",
          "Astral threshold and impossible rooms",
          "Letters 20 & 38 · Two witnesses indoors",
          "Orizia’s spirit self crosses out past the bedroom sash; days later, hired Officer Kate Finn searches a bewildering suite of studios, conservatory, and laboratory.",
          [CITE.L20, CITE.L38],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "women/orizia-forest",
          "Primeval Faerie Forest",
          "Blind trance restored in glade",
          "Letter 20 · Naming Winker a fox",
          "Groping blindly in astral trance until Bax grips her arm, Orizia mistakes him for George, names Winker a fox spirit, and later vanishes behind Old Nick.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "women/kate-attic",
          "Attic",
          "Kate forces open painted dormer",
          "Letter 38 · Testing for trick glass",
          "Suspecting optical trickery when Bax brings her beneath the roof, off-duty Officer Kate Finn pries open the painted sash and feels real wind off the trees.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "women/kate-spire",
          "Goldwurm’s Spire",
          "Police silence over the needle tower",
          "Letter 38 · Sea-serpent vow",
          "Warning that townsfolk would torch the house if they saw Goldwurm’s hilltop tower, Kate compares the spire to unreported ship-log monsters and vows silence.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
      ],
    }),

    makeRoute({
      name: "George J. Dunn",
      tint: "#4e6c45",
      time: "Letters 31 to 44 & Compiler’s Note · Confrontation and aftermath",
      note: "Arriving skeptical after bail, George unstraps Nicholas’s trunk, inspects the flintlock pistol case, issues a woods duel, and leaves a contested legacy.",
      cites: [CITE.L31, CITE.L36, CITE.L37, CITE.L41, CITE.L42, CITE.COMPILER],
      visits: [
        visit(
          "george/driveway-clash",
          "Roadside Mailbox & Driveway",
          "Blocking Doris and unstrapping trunk",
          "Letter 31 · Defying Bax in headlights",
          "Out on bail from the Hilton, George blocks Doris’s car, spurns Bax’s embrace, and throws open the limousine’s rattling rear trunk despite loud warnings.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "george/chase-butler",
          "Front Porch & Reception",
          "Sprinting inside after Nicholas",
          "Letter 31 · Shoving Nick aside",
          "Dismissing the skeletal butler as Bax’s hired trick, George shoves the lame manservant aside and charges through the open front doorway into the dark house.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "george/pistol-case",
          "Living Room",
          "Viewing flintlocks and issuing duel",
          "Letters 36–37 · Mutual-will challenge",
          "After the butler shows him Skotos’s cased flintlock dueling pistols and loading kit, George leaves a letter demanding a lethal shootout with mutual wills.",
          [CITE.L36, CITE.L37],
          [evLink("Timeline · George’s duel challenge", "sh-george-challenge"), itemLink("Letters · Letter 37", "l37")],
        ),
        visit(
          "george/strap-trunk",
          "Three-Bay Garage",
          "Strapping Nicholas back into trunk",
          "Letters 41–42 · Joining Doris and Orizia",
          "During Bax’s riverbank battle, George helps Zwart, Doris, and Orizia corner Nicholas at the house and pulls the heavy leather trunk straps tight.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
        visit(
          "george/woods-challenge",
          "Wooded Slope",
          "Duel grounds and contested swap",
          "Letters 37 & 44 · Unnarrated non-duel",
          "George names the big woods for their shootout; Letter 44 later calls it an anticlimax leaving a disputed question of which twin emerged wearing George’s name.",
          [CITE.L37, CITE.L44],
          [evLink("Timeline · Letter 44 home", "sh-letter44-home"), itemLink("Letters · Letter 44", "l44")],
        ),
        visit(
          "george/estate-heirs",
          "Front Porch & Reception",
          "Private house a decade later",
          "Compiler’s Note · Both twins vanished",
          "A decade onward, property files confirm Bax held 1300 Riverpath before being declared dead, while George vanished two years ago and the house turned private.",
          [CITE.COMPILER],
          [evLink("Timeline · Decade-later archive", "sh-compiler-note"), itemLink("Letters · Compiler’s Note", "u45-compiler")],
        ),
      ],
    }),
  ];
}

// ── Explicit Architectural Passages (Doorways, Stairs, Shafts, Portals) ──────
function buildPassages(routes) {
  // Undirected architectural connectors keyed alphabetically by endpoints.
  const specs = [
    // Ground-floor doorways & yard paths
    ["Front Porch & Reception", "Living Room", "land", [[372, 610], [412, 610]]],
    ["Front Porch & Reception", "Roadside Mailbox & Driveway", "land", [[286, 614], [250, 560], [160, 504]]],
    ["Front Porch & Reception", "Conjoined Edison Box", "land", [[304, 608], [286, 582]]],
    ["Living Room", "Dining Room", "land", [[506, 610], [540, 610]]],
    ["Living Room", "Kitchen", "land", [[526, 614], [622, 614], [708, 610]]],
    ["Living Room", "Wooded Slope", "land", [[334, 634], [272, 668], [218, 706]]],
    ["Living Room", "The River", "land", [[334, 636], [268, 672], [206, 768], [168, 856]]],
    ["The River", "Side-Door Stairs", "land", [[186, 844], [254, 706], [316, 628], [462, 604], [474, 512]]],
    ["Living Room", "Side-Door Stairs", "land", [[474, 566], [474, 496]]],
    ["Living Room", "Back Lawn Fairy Ring", "land", [[330, 578], [272, 504], [248, 456]]],
    ["Living Room", "Butler’s Pantry", "land", [[526, 610], [598, 610]]],
    ["Living Room", "Roadside Mailbox & Driveway", "land", [[336, 608], [266, 558], [174, 502]]],
    ["Living Room", "Laundry Room", "land", [[318, 628], [284, 638], [336, 698]]],
    ["Living Room", "Three-Bay Garage", "land", [[334, 624], [252, 626]]],
    ["Dining Room", "Butler’s Pantry", "land", [[604, 610], [632, 610]]],
    ["Dining Room", "Three-Bay Garage", "land", [[448, 624], [308, 626], [228, 624]]],
    ["Dining Room", "Master Bedroom", "land", [[648, 616], [748, 616], [818, 612]]],
    ["Dining Room", "Laundry Room", "land", [[448, 628], [308, 638], [334, 698]]],
    ["Butler’s Pantry", "Kitchen", "land", [[678, 610], [708, 610]]],
    ["Butler’s Pantry", "Master Bedroom", "land", [[724, 614], [806, 612]]],
    ["Kitchen", "Master Bedroom", "land", [[776, 610], [814, 610]]],
    ["Kitchen", "The River", "land", [[540, 628], [304, 638], [234, 718], [174, 852]]],
    ["Kitchen", "Three-Bay Garage", "land", [[540, 626], [304, 626], [222, 624]]],
    ["Kitchen", "Wooded Slope", "land", [[516, 628], [294, 646], [218, 706]]],

    // Vertical stairs, closet trapdoor & continuous Hidden Helical Stair
    ["Side-Door Stairs", "Attic", "land", [[474, 378], [474, 318], [546, 294]]],
    ["Butler’s Pantry", "Hidden Helical Stair", "land", [[654, 548], [654, 468]]],
    ["Hidden Helical Stair", "Attic", "land", [[654, 344], [654, 296]]],
    ["Hidden Helical Stair", "Ieuan’s Bedroom", "land", [[688, 424], [728, 436]]],
    ["Hidden Helical Stair", "Kitchen", "land", [[654, 548], [682, 608]]],
    ["Hidden Helical Stair", "Master Bedroom", "land", [[654, 554], [708, 612], [808, 612]]],
    ["Ieuan’s Bedroom", "Attic", "land", [[664, 422], [654, 356], [648, 298]]],
    ["Ieuan’s Bedroom", "Locked Candlelit Room", "land", [[662, 434], [654, 578], [662, 686]]],
    ["Closed-Window Room", "Living Room", "land", [[396, 468], [388, 558], [418, 608]]],
    ["Nick’s Upstairs Room", "Front Porch & Reception", "land", [[456, 444], [386, 492], [358, 566]]],
    ["Nick’s Upstairs Room", "Three-Bay Garage", "land", [[448, 444], [374, 514], [322, 616], [234, 622]]],
    ["Nick’s Upstairs Room", "Conjoined Edison Box", "land", [[448, 448], [372, 520], [312, 594], [290, 566]]],

    // Grounds, garage, utility box & wooded slope
    ["Three-Bay Garage", "Conjoined Edison Box", "land", [[224, 606], [268, 574]]],
    ["Three-Bay Garage", "Roadside Mailbox & Driveway", "land", [[144, 574], [122, 514]]],
    ["Three-Bay Garage", "Wooded Slope", "land", [[154, 668], [152, 714]]],
    ["Conjoined Edison Box", "Master Bedroom", "land", [[304, 596], [486, 614], [728, 614], [818, 612]]],
    ["Conjoined Edison Box", "Laundry Room", "land", [[286, 598], [288, 636], [336, 704]]],
    ["Hidden Helical Stair", "Wooded Slope", "land", [[654, 572], [448, 626], [282, 646], [212, 710]]],
    ["Wooded Slope", "Dining Room", "land", [[226, 696], [296, 634], [438, 620]]],
    ["Wooded Slope", "Front Porch & Reception", "land", [[216, 702], [284, 640], [316, 622]]],
    ["Attic", "Wooded Slope", "land", [[474, 332], [468, 456], [308, 636], [218, 706]]],
    ["Back Lawn Fairy Ring", "Goldwurm’s Spire", "portal", [[276, 432], [474, 344], [624, 294], [866, 276], [1048, 238]]],

    // Cellar loop: exterior bulkhead -> Laundry -> Cavern -> steep 2nd stairs -> Locked Candlelit Room -> Butler's Pantry
    ["Laundry Room", "Vast Subterranean Cavern", "land", [[424, 766], [468, 834], [526, 864]]],
    ["Vast Subterranean Cavern", "Locked Candlelit Room", "land", [[788, 868], [848, 796], [834, 742]]],
    ["Locked Candlelit Room", "Butler’s Pantry", "land", [[668, 718], [662, 654]]],
    ["Locked Candlelit Room", "The River", "land", [[666, 714], [656, 626], [304, 636], [222, 728], [174, 854]]],
    ["Locked Candlelit Room", "Three-Bay Garage", "land", [[666, 714], [654, 626], [308, 626], [224, 624]]],

    // Three Otherworld Portal Thresholds (mode: "portal")
    ["Attic", "Goldwurm’s Spire", "portal", [[834, 282], [964, 250], [1082, 230]]],
    ["Master Bedroom", "Primeval Faerie Forest", "portal", [[938, 520], [980, 516], [1072, 514]]],
    ["Master Bedroom", "Manjushri’s Shrine", "portal", [[936, 608], [980, 670], [1084, 804], [1152, 774]]],
    ["Primeval Faerie Forest", "Laundry Room", "portal", [[980, 518], [928, 530], [728, 624], [302, 638], [338, 704]]],
    ["Primeval Faerie Forest", "Locked Candlelit Room", "portal", [[978, 524], [912, 558], [768, 624], [666, 658], [682, 718]]],
    ["Primeval Faerie Forest", "Kitchen", "portal", [[980, 518], [912, 542], [812, 610]]],
    ["Primeval Faerie Forest", "Attic", "portal", [[980, 514], [912, 530], [660, 588], [654, 386]]],
    ["Manjushri’s Shrine", "Roadside Mailbox & Driveway", "portal", [[1084, 804], [980, 670], [926, 608], [326, 616], [166, 514]]],
    ["Roadside Mailbox & Driveway", "Butler’s Pantry", "land", [[168, 514], [282, 594], [462, 614], [612, 612]]],
  ];

  // Filter strictly to legs actually traversed by the 7 routes, verifying 100% coverage!
  const usedPairs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1];
      const b = rt.stops[i];
      if (a === b) continue;
      usedPairs.add([a, b].sort().join("||"));
    }
  }

  const byPair = new Map();
  const active = [];
  for (const [from, to, mode, via] of specs) {
    const key = [from, to].sort().join("||");
    if (!usedPairs.has(key) || byPair.has(key)) continue;
    byPair.set(key, true);
    active.push({ from, to, via, mode });
  }

  const missing = [...usedPairs].filter((k) => !byPair.has(k));
  if (missing.length) {
    throw new Error("sorcerers-house missing passages:\n  " + missing.join("\n  "));
  }

  return active;
}

// ── Main Builder ─────────────────────────────────────────────────────────────
function buildHouse(outBase) {
  const dir = resolveSheetDir("sorcerers-house", outBase);
  const st = sourceTable();
  const routes = buildRoutes(st);
  const passages = buildPassages(routes);
  const places = buildPlaces();

  const drawn = tidy(buildScene());

  const geoSources = [
    CITE.L02,
    CITE.L03,
    CITE.L04,
    CITE.L05,
    CITE.L07,
    CITE.L08,
    CITE.L09,
    CITE.L11,
    CITE.L12,
    CITE.L14,
    CITE.L17,
    CITE.L18,
    CITE.L20,
    CITE.L22,
    CITE.L23,
    CITE.L26,
    CITE.L28,
    CITE.L31,
    CITE.L35,
    CITE.L36,
    CITE.L37,
    CITE.L38,
    CITE.L41,
    CITE.L42,
    CITE.L44,
    CITE.COMPILER,
  ];

  const geography = {
    chart: "elevation",
    brief: BRIEF,
    horizon: F1_FLOOR,
    cartouche: [184, 80],
    scale: { label: "1300 Riverpath · 4 strata & 3 portals" },
    note: curly(
      "Cutaway elevation of 1300 Riverpath Road (the Black House), whose interior swells from five bare rooms to forty or more chambers when inhabited. Ground-floor room order, the butler’s pantry helical shaft, the cellar cavern loop, the three-bay garage with six-wheeled limousine AQ1313, and the three eastern portal thresholds follow the letters closely; exact room proportions and exterior grounds are drawn schematically to show vertical alignments.",
    ),
    sources: geoSources,
    structures: drawn.structures,
    lines: drawn.lines,
  };

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly(
      "Covers every indoor, yard, garage, cellar, and portal episode at 1300 Riverpath Road across Letters 2 through 44 and the decade-later Compiler’s Note. External Medicine Man valley journeys appear on the regional sheet.",
    ),
    sources: st.list,
    routes,
  };

  const sheetCheck = faults({
    id: "sorcerers-house",
    name: "The Black House",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (sheetCheck.length) {
    throw new Error("sorcerers-house faults:\n  " + sheetCheck.join("\n  "));
  }

  const map = {
    version: 1,
    id: "sorcerers-house",
    name: "The Black House",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    lead: true,
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  console.log(
    `[sorcerers-house] wrote ${dir} | structures=${drawn.structures.length} lines=${drawn.lines.length} passages=${passages.length} | plate=${Math.round(stats.bytes / 1024)} KiB (${stats.bytes} B) / ${stats.limit / 1024} KiB`,
  );
  return { dir, ...stats, structures: drawn.structures.length, lines: drawn.lines.length };
}

if (require.main === module) {
  buildHouse(process.argv[2]);
}

module.exports = { buildHouse };
