// Pure visual cartographic geometry for solar-blue-green (Blue & Green, standard: 3).
// Builds surveyed multi-scale coastlines, islands, skerries, mountain ranges, meandering
// rivers, organic woodlands, marshes, permanent roads/sea lanes, engraved map furniture,
// and compact bordered threshold insets for the Whorl and Urth.
// Holds ZERO literary prose or facts — all names, notes, and routes load in ./blue-green.js.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const labels = require("../../../atlas/render/labels");

const { group, round, dist, times, ring, smooth } = K;
const { facet, pen, strokes, shadow } = P;

const PANEL_X = 956;
const PAPER = "#f7ecd0";
const INK = "#2e2217";
const TRIM = "#6a4722";
const SEA_MARK = "#245061";

// Reference furniture & framed threshold inset boxes (strictly clear of [12..56] corner filigree
// and PANEL_X = 956).
const TITLE_BOX = [62, 34, 304, 126];
const COMPASS_AT = [100, 862];
const KEY_BOX = [160, 804, 212, 118];
const WHORL_BOX = [978, 34, 364, 152];
const URTH_BOX = [978, 204, 364, 118];

// ── Polyline sanitizer (prevents 180-degree spikes or tiny self-backtracks) ──
function cleanPolyline(pts, { minStep = 1.2, maxTurn = 132 } = {}) {
  if (!pts || pts.length < 2) return pts || [];
  let cur = pts.map((p) => [round(p[0]), round(p[1])]);
  const dedup = [cur[0]];
  for (let i = 1; i < cur.length; i++) {
    if (dist(dedup[dedup.length - 1], cur[i]) >= minStep || i === cur.length - 1) {
      dedup.push(cur[i]);
    }
  }
  cur = dedup;
  for (let pass = 0; pass < 4 && cur.length > 2; pass++) {
    const next = [cur[0]];
    let dropped = false;
    for (let i = 1; i < cur.length - 1; i++) {
      const a = next[next.length - 1], b = cur[i], c = cur[i + 1];
      const v1x = b[0] - a[0], v1y = b[1] - a[1], l1 = Math.hypot(v1x, v1y);
      const v2x = c[0] - b[0], v2y = c[1] - b[1], l2 = Math.hypot(v2x, v2y);
      if (l1 < 0.5 || l2 < 0.5) { dropped = true; continue; }
      const cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (l1 * l2)));
      const turnDeg = (Math.acos(cos) * 180) / Math.PI;
      if (turnDeg > maxTurn) { dropped = true; continue; }
      next.push(b);
    }
    next.push(cur[cur.length - 1]);
    cur = next;
    if (!dropped) break;
  }
  return cur;
}

const rPts = (pts) => pts.map(([x, y]) => [round(x), round(y)]);

// ── 1. Surveyed Coastlines, Islands & Skerries ───────────────────────────────
const shift = ([x, y], dx, dy) => [x + dx, y + dy];

function buildTerrain(at) {
  const around = (id, profile) => profile.map(([dx, dy]) => shift(at[id], dx, dy));

  // Western continent SHADELOW: rocky outer headlands, wide drowned Great River estuary,
  // southern bay backing The Land of Fires.
  const shadelow = T.coastline(
    [
      [-32, 206], [42, 206], [108, 212], [164, 218], [218, 232], [244, 266],
      [226, 298], [254, 326], [290, 354], [298, 384], [272, 404], [286, 424],
      [310, 444], [294, 476], [258, 498], [248, 514], [256, 534], [272, 544],
      [250, 558], [216, 552], [192, 562], [148, 554], [96, 576], [38, 590], [-32, 594],
    ],
    {
      seed: 17,
      rough: 0.92,
      torn: 5,
      firths: [{ path: [[284, 408], [258, 412]], width: 15 }],
      capes: [{ path: [[256, 538], [275, 540]], width: 10 }],
    },
  );

  // Eastern continent MAIN: runs north-south from Dorp's northern bight past Beled,
  // New Viron's sheltered bay, Blanko's river estuary, and the Nadi River mouth.
  const main = T.coastline(
    [
      [476, -32], [978, -32], [978, 992], [648, 992], [652, 944], [666, 902],
      [656, 868], [676, 836], [654, 796], [634, 754], [646, 712], [618, 672],
      [594, 634], [574, 594], [588, 564], [568, 534], [562, 494], [578, 462],
      [564, 442], [552, 416], [562, 382], [546, 344], [536, 304], [526, 264],
      [518, 224], [496, 186], [488, 152], [478, 114], [488, 72], [472, 24],
    ],
    {
      seed: 29,
      rough: 0.88,
      torn: 6,
    },
  );

  // Cut the three harbours into Main’s western coast *after* the broad
  // coastline is roughed out. Each quay stands just landward of its bay.
  function harbour(id, south, north, profile) {
    const [x, y] = at[id];
    const start = main.findIndex(([px, py]) => px < x + 60 && py < y + south && py > y);
    const end = main.findIndex(([, py], i) => i > start && py < y - north);
    if (start < 0 || end < 0) throw new Error(`No west coast at ${id}`);
    main.splice(start, end - start, ...around(id, profile));
  }
  harbour("dorp", 15, 14, [[0, 11], [-7, 7], [-9, 3], [-2, 1], [-3, -2], [-10, -7], [-8, -11]]);
  harbour("beled", 21, 21, [[3, 17], [0, 12], [-5, 9], [-6, 4], [-2, 1], [-3, -4], [2, -8], [2, -15]]);
  harbour("new-viron", 49, 14, [[-1, 43], [0, 36], [4, 29], [6, 22], [4, 16], [-3, 10],
    [-10, 6], [-5, 3], [-2, 1], [-3, -2], [-9, -4], [-12, -8]]);

  // Lizard Island: lizard-shaped silhouette north of New Viron, head looking north,
  // West Foot jutting west, Tail curving south-east to enclose Tail Bay.
  const lizard = [
    ...around("lizard-island", [[-6, -32], [6, -28], [12, -16], [22, -10], [28, 0],
      [16, 4], [9, 9], [20, 22], [12, 30], [6, 28]]),
    ...around("tail-bay", [[8, -3], [16, 6], [4, 12], [-11, 9], [-17, 3], [-8, 5], [2, 3], [-3, -9]]),
    ...around("horns-paper-mill", [[3, 8], [-1, 2], [-18, 0], [-16, -10]]),
    ...around("lizard-island", [[-12, 6], [-12, -4], [-24, -18], [-14, -24]]),
  ];

  // Mucor's Rock: sheer jagged dark sea-crag SSW of New Viron with a tiny southeast landing cleft.
  const mucor = around("mucors-rock", [
    [-6, -12], [4, -18], [14, -12], [18, -2], [13, 3],
    [5, 2], [12, 9], [2, 12], [-8, 6], [-12, -4],
  ]);

  // The Island: wooded mountainous island omitted from Wijzer's charts, with rocky coves.
  const theIsland = T.coastline(
    around("the-island", [
      [-32, -30], [-12, -34], [10, -24], [22, -6], [14, 18],
      [-6, 34], [-32, 30], [-52, 16], [-58, -6], [-48, -22],
    ]),
    { seed: 41, rough: 0.9, torn: 2 },
  );
  // Shelter the northern landfall between the two headlands. Leave
  // the cave on dry ground on the west side of the cove.
  const [ix, iy] = at["the-island"];
  const north = theIsland.findIndex(([x, y]) => x > ix - 24 && y < iy - 23);
  const east = theIsland.findIndex(([x, y], i) => i > north && x > ix + 11);
  if (north < 0 || east < 0) throw new Error("The island needs a northern cove");
  theIsland.splice(north, east - north, ...around("the-island", [
    [-25, -29], [-23, -16], [-19, -14], [-16, -24], [-13, -32], [-9, -28], [-5, -29],
    [-6, -20], [-3, -15], [3, -14], [8, -21], [6, -27], [10, -24],
  ]));
  const islandStacks = [
    around("the-island", [[-74, -16], [-66, -21], [-63, -13], [-69, -7], [-76, -10]]),
    around("the-island", [[30, -22], [38, -26], [40, -18], [33, -14], [28, -17]]),
  ];

  // Two drifting mats. The eastern one cups the Salt Tarn.
  const mats = [
    around("floating-green-plain", [[-42, -22], [-26, -36], [-6, -30], [5, -19], [-2, -10], [7, 1],
      [-1, 14], [5, 26], [-16, 25], [-40, 30], [-52, 16], [-46, -2], [-54, -14]]),
    around("salt-tarn-green-plain", [[-28, -28], [-14, -34], [8, -36], [26, -22], [34, -4], [26, 16],
      [10, 32], [-10, 28], [-28, 20], [-33, 8], [-25, -6], [-35, -17]]),
  ];

  // Sister World GREEN (right panel, y: 344..990): deeply indented jungle coast & southern cliffs.
  const green = T.coastline(
    [
      [1432, 356], [1356, 362], [1284, 356], [1216, 368], [1152, 364], [1102, 384],
      [1066, 414], [1078, 446], [1048, 478], [1028, 514], [1044, 548], [1014, 582],
      [996, 616], [1020, 642], [1002, 676], [1026, 712], [1012, 750], [1042, 786],
      [1028, 824], [1054, 860], [1042, 902], [1068, 944], [1058, 992], [1432, 992],
    ],
    {
      seed: 73,
      rough: 0.95,
      torn: 5,
      firths: [{ path: [[1006, 622], [1032, 620]], width: 14 }],
    },
  );

  // Skerries off Shadelow, Main, and Green (kept clear of panel seam, title box, and insets).
  const keepSkerry = (poly) => {
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
    const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    if (Math.abs(cx - PANEL_X) < 16) return false;
    if (cx < 380 && cy < 190) return false;
    if (cx < 395 && cy > 805) return false;
    if (cx > PANEL_X && cy < 346) return false;
    return true;
  };
  const skerries = [
    ...T.skerries(shadelow, { n: 7, seed: 19 }),
    ...T.skerries(main, { n: 9, seed: 31 }),
    ...T.skerries(green, { n: 7, seed: 79 }),
  ].filter(keepSkerry);

  const coast = [
    shadelow,
    main,
    lizard,
    mucor,
    theIsland,
    ...islandStacks,
    ...mats,
    green,
    ...skerries,
  ];

  // The flat plan of the Whorl is a separate patch of solid ground.
  // Its double rule covers the margin, as on a paper paste-in.
  coast.push(K.box(WHORL_BOX[0] + 6, WHORL_BOX[1] + 6, WHORL_BOX[2] - 12, WHORL_BOX[3] - 12));

  // Salt Tarn on the Floating Green Plain.
  const lakes = [
    around("salt-tarn-green-plain", [[-8, -4], [1, -8], [9, -2], [7, 7], [-3, 10], [-10, 3]]),
    around("stagnant-jungle-pool", [[-7, 3], [-5, -4], [2, -6], [9, -2], [5, 5], [-2, 4]]),
  ];

  // ── Mountain Ranges & Foothills (using terrain.range with passes so NO river crosses a ridge) ──
  const shadelowNorthRange = T.range([[34, 248], [60, 294], [52, 344]], { seed: 11, spurs: 0.7, breadth: 0.75 });
  const shadelowSouthRange = T.range([[42, 466], [76, 512], [96, 546]], { seed: 13, spurs: 0.65, breadth: 0.75 });
  const mainNorthWestRange = T.range([[544, 52], [616, 44], [692, 56]], { seed: 21, spurs: 0.6, breadth: 0.8 });
  const mainNorthEastRange = T.range([[774, 62], [848, 52], [928, 66]], { seed: 23, spurs: 0.65, breadth: 0.85 });
  const howlingRange = T.range([[630, 446], [646, 486], [640, 522]], { seed: 27, spurs: 0.5, breadth: 0.65 });
  const highHillsRange = T.range([[706, 308], [768, 300], [834, 308], [912, 296]], {
    seed: 33,
    passes: [[756, 304, 26], [802, 304, 22]],
    spurs: 0.75,
    breadth: 0.8,
  });
  const snowyHillsRange = T.range([[818, 384], [872, 396], [928, 412]], { seed: 37, spurs: 0.7, breadth: 0.8 });
  const eastSpurRange = T.range([[886, 488], [922, 542], [932, 608]], { seed: 39, spurs: 0.6, breadth: 0.7 });
  const hanRange = T.range([[790, 916], [858, 904], [928, 916]], { seed: 43, spurs: 0.7, breadth: 0.85 });
  const greenCliffRange = T.range([[1112, 912], [1188, 900], [1264, 912], [1348, 902]], { seed: 71, spurs: 0.7, breadth: 0.85 });
  const greenEastSpur = T.range([[1342, 728], [1358, 788], [1346, 846]], { seed: 75, spurs: 0.5, breadth: 0.7 });

  const ridges = [
    ...shadelowNorthRange.ridges,
    ...shadelowSouthRange.ridges,
    ...mainNorthWestRange.ridges,
    ...mainNorthEastRange.ridges,
    ...howlingRange.ridges,
    ...highHillsRange.ridges,
    ...snowyHillsRange.ridges,
    ...eastSpurRange.ridges,
    ...hanRange.ridges,
    ...greenCliffRange.ridges,
    ...greenEastSpur.ridges,
    around("the-tor", [[-4, -12], [2, 10]]),
    around("dry-cave-island", [[-18, 10], [8, 4]]),
  ];

  const hills = [
    ...shadelowNorthRange.hills,
    ...shadelowSouthRange.hills,
    ...mainNorthWestRange.hills,
    ...mainNorthEastRange.hills,
    ...howlingRange.hills,
    ...highHillsRange.hills,
    ...snowyHillsRange.hills,
    ...eastSpurRange.hills,
    ...hanRange.hills,
    ...greenCliffRange.hills,
    ...greenEastSpur.hills,
    [[554, 114], [608, 108], [656, 120]],
    [[688, 178], [744, 168], [798, 184]],
    [[804, 140], [864, 130], [918, 144]],
    [[792, 502], [836, 494], [872, 510]],
    [[856, 666], [902, 654], [936, 670]],
    [[1268, 430], [1322, 420], [1366, 436]],
  ];

  const on = T.ground({ coast, lakes, ridges, hills });

  // ── Natural Meandering Rivers ──────────────────────────────────────────────
  // From Wichote the sloop keeps right at the lower fork and left at the
  // upper one. The main line runs downstream from Pajarocu in reverse order.
  const lowerFork = [187, 409], upperFork = [140, 378];
  const shadelowMain = T.river(
    [[96, 392], shift(at.pajarocu, 0, -3), [126, 390], upperFork, at["great-river-shadelow"],
      lowerFork, shift(at.wichote, 0, -13), [256, 415], [292, 410]],
    { on, seed: 101, swing: 0.63 },
  );
  const shadelowSouthFork = T.river(
    [[76, 464], [106, 442], [134, 447], [164, 438], [179, 423], lowerFork],
    { on, into: shadelowMain, seed: 103, swing: 0.65 },
  );
  const shadelowUpperBranch = T.river(
    [[74, 332], [114, 344], [127, 356], upperFork],
    { on, into: shadelowMain, seed: 105, swing: 0.45 },
  );
  const fireCreek = T.river(
    [[122, 520], [156, 532], [182, 519], [219, 507], [254, 521]],
    { on, seed: 109, swing: 1.1 },
  );
  const northStream = T.river(
    [[702, 188], [674, 224], [652, 264], [612, 274], [566, 272], [528, 264]],
    { on, seed: 113, swing: 0.85 },
  );
  const threeRivers = T.river(
    [[654, 366], [628, 388], [616, 414], [590, 424], shift(at["new-viron"], -3, 0)],
    { on, seed: 117, swing: 1.05 },
  );
  const blankoRiver = T.river(
    [[788, 356], [758, 384], [732, 408], [728, 456], [724, 502], [682, 536], [628, 554], [580, 566]],
    { on, seed: 121, swing: 0.6 },
  );
  // The Nadi and its side channel enclose the wooded island. Join at
  // named points so the boat can follow the engraved course exactly.
  // From the southern highlands the Nadi bends around the east side of
  // Gaon, then runs back down from the northern farms through the city.
  const upperNadi = T.river(
    [shift(at["highlands-of-han"], 40, 0), [866, 868], at.han, [864, 808], [884, 772],
      [882, 704], [856, 652], shift(at["gaon-front-line"], 3, 0), [840, 690], at.gaon],
    { seed: 125, swing: 0.55 },
  );
  const reach = T.river([at.gaon, [790, 750], at["nadi-river"]], { seed: 126, swing: 0.6 });
  const isle = at["nadi-river-isle"];
  const arm = T.river([at["nadi-river"], shift(isle, -6, -6), shift(isle, -9, 6)], { seed: 127, swing: 0.4 });
  const otherArm = T.river([at["nadi-river"], shift(isle, 7, 4), arm.at(-1)], { seed: 128, swing: 0.4 });
  const lowerNadi = T.river([arm.at(-1), [688, 844], [656, 870]], { on, seed: 129, swing: 0.7 });
  const nadiRiver = [...upperNadi, ...reach.slice(1), ...arm.slice(1), ...lowerNadi.slice(1)];
  const greenRiver = T.river(
    [at["obsidian-sewer-green"], [1118, 508], at["greens-jungle-river"], [1046, 588], [1004, 620]],
    { on, seed: 131, swing: 0.7 },
  );

  const rivers = [
    shadelowMain,
    shadelowSouthFork,
    shadelowUpperBranch,
    fireCreek,
    northStream,
    threeRivers,
    blankoRiver,
    nadiRiver,
    otherArm,
    greenRiver,
  ];

  // ── Organic Woodlands & Marshes ────────────────────────────────────────────
  const forests = [
    ...T.cover([[66, 286], [122, 278], [184, 288], [208, 320], [186, 356], [134, 366], [82, 344]], { seed: 201, ragged: 0.85, patches: 2, size: 7 }),
    ...T.cover([[96, 452], [156, 438], [218, 456], [234, 492], [198, 522], [134, 514], [94, 488]], { seed: 207, ragged: 0.85, patches: 2, size: 7 }),
    ...T.cover([[556, 132], [608, 122], [652, 144], [644, 186], [596, 198], [552, 174]], { seed: 211, ragged: 0.85, patches: 2, size: 7 }),
    ...T.cover([[610, 444], [652, 434], [678, 468], [668, 518], [626, 534], [598, 494]], { seed: 217, ragged: 0.8, patches: 1, size: 6 }),
    ...T.cover([[654, 586], [712, 566], [768, 584], [794, 636], [776, 698], [726, 724], [670, 704], [642, 646]], { seed: 223, ragged: 0.9, patches: 3, size: 8 }),
    ...T.cover([[698, 782], [752, 768], [790, 798], [778, 858], [728, 882], [686, 846]], { seed: 229, ragged: 0.85, patches: 2, size: 7 }),
    // Green's equatorial liana-jungle canopy (northern & southern liana belts with clearings around ruins & river).
    ...T.cover(
      [
        [1086, 408], [1152, 386], [1226, 398], [1292, 394], [1338, 434],
        [1346, 502], [1356, 578], [1334, 654], [1322, 726], [1282, 786],
        [1214, 816], [1132, 822], [1072, 796], [1052, 728], [1082, 668],
        [1066, 608], [1114, 562], [1072, 514], [1088, 456],
      ],
      { seed: 233, ragged: 0.92, patches: 3, size: 8 },
    ),
  ];

  const marshes = [
    // The same marine-herb texture on both mats.
    around("floating-green-plain", [
      [-38, -18], [-20, -28], [0, -22], [18, -16], [46, -20], [64, -8],
      [68, 12], [56, 30], [32, 28], [10, 22], [-16, 22], [-38, 20],
      [-44, 2], [-46, -10],
    ]),
    // Frozen Marsh northwest of Blanko along the overland route to Dorp.
    ...T.cover([[612, 248], [658, 238], [692, 260], [682, 294], [634, 300], [598, 278]], { seed: 251, ragged: 0.7, patches: 0 }),
    // Marshy forest on the western flank of the front.
    ...T.cover(around("gaon-front-line", [[-48, -12], [-14, -20], [-2, 0], [-20, 24], [-54, 12]]),
      { seed: 257, ragged: 0.65, patches: 0 }),
    // Green's mangrove estuary & flooded Qarya rice paddies.
    ...T.cover([[1006, 604], [1048, 596], [1068, 624], [1048, 648], [1014, 638]], { seed: 263, ragged: 0.65, patches: 0 }),
    ...T.cover([[1184, 744], [1232, 732], [1266, 756], [1248, 782], [1198, 780]], { seed: 269, ragged: 0.65, patches: 0 }),
  ];

  const gFaults = T.groundFaults({ coast, lakes, rivers, ridges, hills, marshes });
  if (gFaults.length) {
    throw new Error(`blue-green-geo groundFaults:\n  ${gFaults.join("\n  ")}`);
  }

  return { coast, lakes, rivers, ridges, hills, forests, marshes, on, shadelowMain, nadiRiver, greenRiver };
}

// ── 2. Permanent Reference Roads & Maritime Sea Lanes ────────────────────────
// Only canonical trunk highways linking 1x-visible Main anchors (zero dangling stubs,
// and ZERO invented roads across Green's trackless liana jungle — IGJ Ch. 4, 8).
function buildRoads(AT, { shadelowMain }, courses, spit) {
  const mk = (kind, pts, name) => ({
    ...(name ? { name } : {}),
    kind,
    points: cleanPolyline(pts, { minStep: 2, maxTurn: 125 }),
  });

  const shadelowMouth = shadelowMain.at(-1);

  return [
    mk("road", [AT["endroad-whorl"], AT["bloods-villa-whorl"], AT["old-viron-whorl"]]),
    mk("highway", [
      AT["dorp"], [534, 176], AT["roadside-inn-dorp"], [612, 236], AT["frozen-marsh-cave"],
      [682, 316], [712, 364], AT["blanko-battlefield"], AT["blanko-earthworks"], AT["blanko"],
    ]),
    mk("highway", [
      AT["blanko-battlefield"], [740, 366], AT["high-hills-camp"], [774, 294],
      [808, 260], AT["soldo"],
    ]),
    mk("highway", [
      AT["gaon"], [798, 704], AT["orphans-forest-hovel"], [752, 638],
      AT["cuginos-forest-village"], [730, 554], AT["blanko"],
    ]),
    // Sea lanes share their bends and harbour entrances with the reader.
    ...Object.entries(courses).map(([key, { via }]) => {
      const [a, b] = key.split("||");
      return mk("sealane", [AT[a], ...via, AT[b]]);
    }),
    mk("sealane", [AT["land-of-fires"], ...spit, shadelowMouth]),
    mk("sealane", [AT["dorp"], [364, 184], [320, 274], [312, 350], shadelowMouth]),
  ];
}

// ── 3. Reference Furniture & Compact Bordered Threshold Insets ───────────────
// Broken ring emblem for estimated / uncertain landmarks (with optional clean inner dot for kind: "illustrated").
function vagueRing([x, y], r = 6.5, withDot = false) {
  const dashed = facet(
    P.joined(
      times(8, (i) => {
        const on = (q, a) => [x + q * Math.cos(K.rad(i * 45 + a)), y + q * Math.sin(K.rad(i * 45 + a))];
        return [on(r + 0.7, 6), on(r + 0.8, 21), on(r + 0.7, 36), on(r - 0.7, 36), on(r - 0.6, 21), on(r - 0.7, 6)];
      }),
    ),
    "#5a3a22",
    false,
  );
  if (!withDot) return dashed;
  return group(
    dashed,
    facet(ring(x, y, 3.2, 3.2, 10), PAPER),
    facet(ring(x, y, 2.0, 2.0, 10), INK),
  );
}

// Clean white-rimmed town/station dot for illustrated inset anchors (like Old Viron inside Whorl).
function insetDot([x, y]) {
  return group(
    facet(ring(x, y, 4.4, 4.4, 12), PAPER),
    facet(ring(x, y, 3.0, 3.0, 12), INK),
    facet(ring(x, y, 1.3, 1.3, 8), PAPER),
  );
}

// Crisp vector "N" above the compass rose.
function northGlyph([cx, cy], r) {
  const y = cy - r - 11, h = 9, w = 6.5;
  return group(
    pen([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.5, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
  );
}

// Delicate engraved drifting marine-weed shoal tendrils along east and south edges only
// (strictly clear of "Floating Green Plain" label on the west).
function driftingWeedShoals([x, y]) {
  const arcs = [
    K.arc(x + 54, y + 6, 36, 26, -42, 48, 10),
    K.arc(x + 14, y + 42, 52, 14, 16, 162, 10),
  ];
  return group(
    ...arcs.map((pts) => pen(pts, 0.75, { tint: "#4c6e49", press: [0.5, 0.8], curved: false })),
  );
}

// Unroll the Whorl onto the same north-up plan as Viron. The road is
// engraved over the inset paper. The party’s path is a reader layer.
function whorlInset(at, say, tell, byPlaceId) {
  const [x, y, w, h] = WHORL_BOX;
  const headerH = 26;
  const rule = (points, weight = 0.9) => pen(points, weight, { tint: INK, press: [1, 1], curved: false });
  const parts = [
    shadow(K.box(x + 4, y + 5, w, h), false),
    facet(K.box(x, y, w, h), "#efe2c2", false),
    facet(K.box(x, y, w, headerH), PAPER, false),
    rule([[x, y + headerH], [x + w, y + headerH]]),
    rule([...K.box(x, y, w, h), [x, y]], 0.8),
    rule([...K.box(x - 3, y - 3, w + 6, h + 6), [x - 3, y - 3]], 1.7),
  ];
  const lake = [[-27, -3], [-18, -7], [-12, -5], [-8, -7], [5, -6], [11, -4],
    [17, -6], [24, -3], [29, 2], [21, 4], [16, 8], [5, 6], [-7, 8], [-14, 4], [-22, 5]]
    .map(([dx, dy]) => shift(at["lake-limna"], dx, dy));
  parts.push(facet(lake, "#9cb9b6", true), rule([...lake, lake[0]], 0.7));
  tell(say("title-limna"), { at: shift(at["lake-limna"], -74, 11), size: 16, kind: "river" });
  const road = [at["endroad-whorl"], at["bloods-villa-whorl"], at["old-viron-whorl"]];
  parts.push(rule(road, 1.3));
  for (const [id, key, dx, dy] of [
    ["endroad-whorl", "title-endroad", -44, 5],
    ["bloods-villa-whorl", "title-villa", 57, 5],
    ["old-viron-whorl", "title-old-viron", -49, 6],
    ["west-pole-whorl", "title-pole", 0, 22],
    ["mainframe", null, 0, 22],
    ["blue-green-trivigaunte", null, 56, 4],
  ]) {
    parts.push(byPlaceId.get(id).estimated ? vagueRing(at[id], 6, true) : insetDot(at[id]));
    tell(key ? say(key) : byPlaceId.get(id).name, { at: shift(at[id], dx, dy), size: 16, kind: "plain" });
  }
  return group(...parts);
}

// Compact Bordered Inset 2: URTH (Red Sun Dream-Shore).
// Stroke-free dusk sky, glowing concentric Red Sun, sculpted Matachin Tower & Citadel of Nessus
// silhouette over dark crimson-glinted River Gyoll.
function urthInset([shoreX, shoreY]) {
  const [x, y, w, h] = URTH_BOX;
  const headerH = 26;
  const horizonY = shoreY - 16;
  const parts = [
    shadow(K.box(x + 4, y + 5, w, h), false),
    facet(K.box(x, y, w, h), "#ccb99c", false),
    facet(K.box(x, y, w, 74), "#d7bcc0", false),
    facet(K.box(x, y, w, 58), "#c1a4ae", false),
    facet(K.box(x, y, w, 42), "#a68d9d", false),
  ];
  // Dim crimson Red Sun low above the western dream horizon (stroke-free smooth discs).
  const sunX = x + 64, sunY = y + 52;
  parts.push(
    facet(ring(sunX, sunY, 20, 20, 24), "#d6a49d", true),
    facet(ring(sunX, sunY, 12.5, 12.5, 20), "#b34d44", true),
    facet(ring(sunX, sunY, 7.2, 7.2, 16), "#d97d65", true),
  );
  // Distant ridge & near Necropolis shore bank (stroke-free facets enclosing the shore anchor).
  const farRidge = [
    [x, horizonY + 2], [x + 44, horizonY - 4], [x + 104, horizonY - 8], [x + 168, horizonY - 5],
    [x + 236, horizonY - 11], [x + 304, horizonY - 9], [x + w, horizonY - 3],
    [x + w, y + h], [x, y + h],
  ];
  const nearBank = [
    [x, horizonY + 5], [x + 76, horizonY + 1], [x + 166, horizonY + 3],
    [x + 258, horizonY - 2], [x + w, horizonY + 2], [x + w, y + h], [x, y + h],
  ];
  parts.push(
    facet(farRidge, "#b6a28d", false),
    facet(nearBank, "#ccb99c", false),
  );
  // Sculpted Citadel of Nessus curtain wall & conical rocket-spire Matachin Tower.
  const cx = shoreX + 52, cy = horizonY - 1;
  const citadelSilhouette = rPts([
    [cx - 34, cy + 3], [cx - 32, cy - 9], [cx - 26, cy - 9], [cx - 25, cy - 16],
    [cx - 21, cy - 19], [cx - 17, cy - 16], [cx - 16, cy - 8], [cx - 9, cy - 8],
    [cx - 7, cy - 23], [cx - 4, cy - 30], [cx, cy - 35], [cx + 4, cy - 30], [cx + 7, cy - 23],
    [cx + 9, cy - 9], [cx + 16, cy - 9], [cx + 18, cy - 20], [cx + 22, cy - 24],
    [cx + 26, cy - 20], [cx + 27, cy - 10], [cx + 36, cy - 10], [cx + 39, cy - 16],
    [cx + 44, cy - 16], [cx + 46, cy - 7], [cx + 54, cy - 6], [cx + 56, cy + 3],
  ]);
  const citadelHighlight = rPts([
    [cx - 4, cy - 30], [cx, cy - 35], [cx, cy - 10], [cx - 6, cy - 10],
  ]);
  parts.push(
    facet(citadelSilhouette, "#4e4048", false),
    facet(citadelHighlight, "#7b6469", false),
    pen(citadelSilhouette, 0.75, { tint: INK, press: [1, 1], curved: false }),
  );
  // Dark ribbon of River Gyoll with faint crimson sun reflection.
  const gyollPts = smooth([[x + 2, horizonY + 11], [x + 96, horizonY + 15], [shoreX, horizonY + 6], [x + 292, horizonY + 13], [x + w - 2, horizonY + 10]], 10);
  const gyollBand = [...gyollPts.map(([gx, gy]) => [gx, gy - 4.0]), ...gyollPts.slice().reverse().map(([gx, gy]) => [gx, gy + 4.4])];
  parts.push(
    facet(gyollBand, "#496678", false),
    facet(ring(sunX, horizonY + 13, 18, 2.2, 14), "#b77474", true),
    pen(gyollPts.map(([gx, gy]) => [gx, gy - 4.0]), 0.7, { tint: INK, press: [1, 1], curved: false }),
    pen(gyollPts.map(([gx, gy]) => [gx, gy + 4.4]), 0.7, { tint: INK, press: [1, 1], curved: false }),
    // Crisp parchment header strip & double-ruled border.
    facet(K.box(x, y, w, headerH), PAPER, false),
    pen([[x, y + headerH], [x + w, y + headerH]], 0.9, { tint: INK, press: [1, 1], curved: false }),
    pen([...K.box(x, y, w, h), [x, y]], 0.8, { tint: INK, press: [1, 1], curved: false }),
    pen([...K.box(x - 3, y - 3, w + 6, h + 6), [x - 3, y - 3]], 1.7, { tint: INK, press: [1, 1], curved: false }),
  );
  return group(...parts);
}

// Reference chrome: Title plaque, compact reference key, wind compass rose, drifting weed wisps,
// and the two compact bordered threshold insets (Whorl & Urth).
function buildReferenceScene({ say, tell, sheet, at, byPlaceId }) {
  const parts = [];

  // 1. Engraved Title Plaque (top-left open sea, clear of corner filigree).
  const [tx, ty, tw, th] = TITLE_BOX, tm = round(tx + tw / 2);
  parts.push(M.plaque(tx, ty, tw, th, { kind: "plate" }));
  parts.push(pen([[tx + 46, ty + 54], [tx + tw - 46, ty + 54]], 0.9, { tint: TRIM, press: [1, 1], curved: false }));
  tell(sheet.name, { at: [tm, ty + 40], size: 24, kind: "polity" });
  tell(`${sheet.title}, by ${sheet.author}`, { at: [tm, ty + 78], size: 15, kind: "plain" });
  tell(say("title-estimated"), { at: [tm, ty + 104], size: 14.8, kind: "plain" });

  // 2. Wind Compass Rose + crisp vector N (bottom-left open sea).
  parts.push(M.rose(COMPASS_AT[0], COMPASS_AT[1], 34, { kind: "wind" }), northGlyph(COMPASS_AT, 34));

  // 3. Compact Reference Key Plaque (bottom-left open sea, clearly distinguishing High road vs Sea lane).
  const [kx, ky, kw, kh] = KEY_BOX;
  parts.push(M.plaque(kx, ky, kw, kh, { kind: "plate" }));
  const estText = say("key-estimated"), roadText = say("key-road"), laneText = say("key-sealane"), scaleText = say("key-scales");
  const estW = labels.typeWidth(estText, 14.8, true);
  const roadW = labels.typeWidth(roadText, 14.8, true);
  const laneW = labels.typeWidth(laneText, 14.8, true);
  const r1y = ky + 22;
  parts.push(vagueRing([kx + 24, r1y], 5.6, true));
  tell(estText, { at: [round(kx + 42 + estW / 2), r1y + 4.5], size: 14.8, kind: "plain" });
  // High road swatch: bold warm-brown long dashes (matching land.json kind: "highway")
  const r2y = ky + 45;
  parts.push(
    strokes(
      [
        [[kx + 12, r2y], [kx + 21, r2y]],
        [[kx + 25, r2y], [kx + 34, r2y]],
        [[kx + 38, r2y], [kx + 45, r2y]],
      ],
      1.55,
      TRIM,
    ),
  );
  tell(roadText, { at: [round(kx + 52 + roadW / 2), r2y + 4.5], size: 14.8, kind: "plain" });
  // Sea lane swatch: delicate blue-slate short dots (matching land.json kind: "sealane")
  const r3y = ky + 68;
  parts.push(
    strokes(
      [
        [[kx + 13, r3y], [kx + 15.5, r3y]],
        [[kx + 21, r3y], [kx + 23.5, r3y]],
        [[kx + 29, r3y], [kx + 31.5, r3y]],
        [[kx + 37, r3y], [kx + 39.5, r3y]],
      ],
      0.95,
      SEA_MARK,
    ),
  );
  tell(laneText, { at: [round(kx + 52 + laneW / 2), r3y + 4.5], size: 14.8, kind: "plain" });
  // Delicate brass divider rule above the centered scale note.
  parts.push(pen([[kx + 24, ky + 85], [kx + kw - 24, ky + 85]], 0.75, { tint: TRIM, press: [1, 1], curved: false }));
  tell(scaleText, { at: [round(kx + kw / 2), ky + 104], size: 14.8, kind: "plain" });

  // 4. Drifting weed shoal wisps around Floating Green Plain.
  parts.push(driftingWeedShoals(at["floating-green-plain"]));

  // 5. Compact Bordered Threshold Insets (top right: The Whorl & Urth).
  parts.push(whorlInset(at, say, tell, byPlaceId), urthInset(at["red-sun-dream-shore"]));
  tell(say("title-whorl"), { at: [round(WHORL_BOX[0] + WHORL_BOX[2] / 2), WHORL_BOX[1] + 19], size: 16.5, kind: "polity" });
  tell(say("title-urth"), { at: [round(URTH_BOX[0] + URTH_BOX[2] / 2), URTH_BOX[1] + 19], size: 16.5, kind: "polity" });

  return group(...parts);
}

module.exports = {
  PANEL_X,
  TITLE_BOX,
  COMPASS_AT,
  KEY_BOX,
  WHORL_BOX,
  URTH_BOX,
  cleanPolyline,
  vagueRing,
  insetDot,
  buildTerrain,
  buildRoads,
  buildReferenceScene,
};
