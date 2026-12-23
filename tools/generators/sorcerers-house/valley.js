// Sheet 2: sorcerers-house-medicine-man (Pure Visual River-Valley Land Renderer)
// Loads all valley settlements, estimates, details, regions, topological road & break passages,
// 9 single-character routes, 85 visits, headings, and Track B citations strictly from
// sources/sorcerers-house/ via tools/kit/source.js.
// Holds ONLY hydrology, Brompton Lake, organic multi-lobed woodlands/marshes, roads, blocks,
// landmark drawings, coordinates, zoom thresholds, and passage bends.
"use strict";

const path = require("node:path");
const { round, smooth, group, shape, line } = require("../../kit/shapes");
const { house, bridge } = require("../../kit/buildings");
const { faults, weigh, tidy } = require("../../kit/write");
const { loadSourceGroup, loadSheetSource, sheetWords, buildSourceIndex, resolveCitations, scopeFilter, sheetBooks, placeTier, legNames, tagSheet } = require("../../kit/source");
const { GROUP_ID, writeJSON, writeStage, resolveSheetDir } = require("./common");

const SHEET_ID = "sorcerers-house-medicine-man";

const PLACE_LAYOUT = {
  // Medicine Man town core (12 settlements)
  "mm-trelawny-office":   { at: [252, 294], offset: [11, -9] },
  "mm-police-hq":         { at: [332, 314], offset: [9, -4],  minZoom: 1.35 },
  "mm-library-courthouse": { at: [286, 336], offset: [9, 5],  minZoom: 1.45 },
  "mm-broad-street":      { at: [196, 344], offset: [10, -7] },
  "mm-country-hill":      { at: [236, 378], offset: [-10, 6], minZoom: 1.45 },
  "mm-hilton":            { at: [328, 372], offset: [9, 6],   minZoom: 1.35 },
  "mm-diner":             { at: [158, 386], offset: [-10, 5], minZoom: 1.45 },
  "mm-garden-happiness":  { at: [274, 418], offset: [9, 5],   minZoom: 1.45 },
  "mm-hospital":          { at: [364, 436], offset: [9, 5] },
  "mm-finn-house":        { at: [226, 466], offset: [9, 5] },
  "mm-aaaa-autos":        { at: [132, 496], offset: [9, 5],   minZoom: 1.35 },
  "mm-airport":           { at: [114, 598], offset: [10, 4] },
  // South-bank Riverpath Road, Inland & North-bank hubs (9 settlements)
  "mm-riverman-inn":       { at: [432, 382], offset: [0, -14] },
  "mm-black-house":        { at: [514, 398], offset: [12, 4] },
  "mm-mrs-nabers":         { at: [548, 444], offset: [10, 6] },
  "mm-two-miles-downriver": { at: [664, 456], offset: [10, 6] },
  "mm-martha-star":        { at: [666, 682], offset: [10, 4] },
  "mm-gun-range":          { at: [878, 728], offset: [10, 4] },
  "mm-port-saint-jude":    { at: [1168, 502], offset: [-12, 16] },
  "mm-lakeshore-inn":      { at: [392, 742], offset: [12, -6] },
  "mm-skotos-strip":       { at: [818, 372], offset: [10, -9] },
  // 5 estimates
  "mm-building-19":       { at: [62, 434] },
  "mm-kiki-woods":        { at: [242, 654] },
  "mm-ruined-church":     { at: [194, 838] },
  "mm-wolf-pack-road":    { at: [518, 842] },
  "mm-george-millie-home": { at: [1146, 224] },
  // 10 zoom-gated minor details
  "mm-det-all-sports":    { at: [176, 428], offset: [-8, 5],  minZoom: 1.7 },
  "mm-det-walmart":       { at: [148, 542], offset: [8, 4],   minZoom: 1.7 },
  "mm-det-high-school":   { at: [302, 476], offset: [8, 4],   minZoom: 1.8 },
  "mm-det-post-office":   { at: [222, 314], offset: [-8, -5], minZoom: 1.8 },
  "mm-det-greenwood-road": { at: [688, 286], offset: [-8, -6], minZoom: 1.5 },
  "mm-det-old-willow":    { at: [936, 312], offset: [8, -6],  minZoom: 1.5 },
  "mm-det-psj-bridge":    { at: [1162, 468], offset: [10, -8], minZoom: 1.5 },
  "mm-det-riverscene":    { at: [776, 318], offset: [8, -5],  minZoom: 1.6 },
  "mm-det-big-woods":     { at: [548, 122], offset: [8, 4],   minZoom: 1.5 },
  "mm-det-little-wood":   { at: [524, 356], offset: [8, -4],  minZoom: 1.6 },
};

const HEADING_LAYOUT = {
  "mm-title-1": [636, 336, 10, 14],
  "mm-title-2": [356, 804, -5, 15],
  "mm-title-3": [804, 266, 6,  11],
  "mm-title-4": [918, 456, 8,  12],
  "mm-title-5": [182, 232, 0,  15.5],
  "mm-title-6": [1214, 438, 0, 14],
  "mm-title-7": [1038, 306, 16, 11],
};

const REGION_BOX = {
  "reg-mm-town-core":       [92,   224, 324, 326],
  "reg-mm-riverpath":       [396,  304, 356, 232],
  "reg-mm-skotos-strip":    [644,  214, 376, 226],
  "reg-mm-port-saint-jude": [1036, 366, 310, 240],
  "reg-mm-brompton-lake":   [134,  566, 496, 344],
};

const ROUTE_TINT = {
  "sorcerers-house/bax_dunn": "#9e3b2e",
  "sorcerers-house/doris_griffin": "#2e6b72",
  "sorcerers-house/george_dunn": "#48598a",
  "sorcerers-house/zwart_black": "#7a5328",
  "sorcerers-house/lupine": "#6d3b66",
  "sorcerers-house/kate_finn": "#3e7850",
  "sorcerers-house/cathy_ruth": "#2e7b7e",
  "sorcerers-house/orizia_pogach": "#946b2d",
  "sorcerers-house/nicholas_butler": "#584b6e",
};

const PASSAGE_VIA = {
  "conn-mm-08": [[472, 390]],
  "conn-mm-09": [[532, 422]],
  "conn-mm-10": [[438, 404], [308, 372]],
  "conn-mm-11": [[348, 488], [526, 588]],
  "conn-mm-12": [[544, 718], [462, 738]],
  "conn-mm-13": [[418, 636], [468, 504]],
  "conn-mm-14": [[494, 486], [568, 612]],
  "conn-mm-15": [[404, 386], [312, 378]],
  "conn-mm-16": [[442, 412], [682, 466], [964, 522]],
  "conn-mm-17": [[1162, 468], [1124, 376], [968, 318], [866, 304]],
  "conn-mm-18": [[948, 316], [1142, 394], [1162, 468], [948, 524], [662, 464]],
  "conn-mm-19": [[386, 428], [248, 476]],
  "conn-mm-20": [[154, 408], [202, 336]],
  "conn-mm-21": [[262, 424], [306, 536], [268, 594]],
  "conn-mm-22": [[294, 712]],
  "conn-mm-23": [[296, 738], [228, 768]],
  "conn-mm-24": [[304, 882], [418, 878]],
  "conn-mm-25": [[482, 728], [386, 588], [286, 502]],
  "conn-mm-26": [[252, 444]],
  "conn-mm-27": [[396, 404]],
  "conn-mm-28": [[414, 376], [344, 352]],
  "conn-mm-29": [[398, 386], [486, 422]],
  "conn-mm-30": [[558, 542], [612, 624]],
  "conn-mm-31": [[774, 714]],
  "conn-mm-32": [[644, 654], [438, 514], [268, 434]],
  "conn-mm-33": [[448, 404], [786, 496], [1162, 468], [1084, 352], [924, 306]],
  "conn-mm-34": [[274, 488], [362, 616]],
  "conn-mm-35": [[376, 614], [348, 486]],
  "conn-mm-36": [[516, 428], [848, 516]],
  "conn-mm-37": [[946, 316], [1162, 468], [864, 518], [464, 398], [336, 336]],
  "conn-mm-38": [[462, 796]],
  "conn-mm-39": [[446, 668], [358, 526]],
  "conn-mm-40": [[438, 422]],
  "conn-mm-41": [[302, 408]],
  "conn-mm-42": [[422, 386]],
  "conn-mm-43": [[398, 354], [312, 318]],
  "conn-mm-44": [[294, 304]],
  "conn-mm-45": [[330, 344]],
  "conn-mm-46": [[434, 362]],
  "conn-mm-47": [[558, 536], [712, 684]],
  "conn-mm-48": [[1022, 644], [1162, 468], [1062, 346], [916, 306]],
  "conn-mm-49": [[528, 594], [552, 728]],
  "conn-mm-50": [[756, 718], [1024, 622], [1162, 468], [1056, 344], [912, 306]],
  "conn-mm-51": [[306, 398], [268, 444]],
  "conn-mm-52": [[192, 428]],
  "conn-mm-53": [[292, 394], [418, 392]],
  "conn-mm-54": [[246, 474], [344, 594]],
  "conn-mm-55": [[176, 514], [264, 434]],
  "conn-mm-56": [[588, 448]],
};

// Build an organic multi-lobed polygon from explicit control lobes/indentations
// (produces irregular natural woodlands, marshes, and glacial lakes — never ovals or rectangles).
function organicLobePoly(cx, cy, rx, ry, lobes, seed = 11, n = 30) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    let mod = 1;
    for (const [freq, amp, phase] of lobes) {
      mod += amp * Math.sin(a * freq + phase + seed * 0.13);
    }
    const x = cx + Math.cos(a) * rx * mod;
    const y = cy + Math.sin(a) * ry * mod;
    pts.push([round(x), round(y)]);
  }
  return pts;
}

// Smooth a hand-placed irregular control polygon (with coves, bays, and peninsulas)
// while keeping natural curvature and rounding cleanly.
function smoothPoly(controlPts, step = 28) {
  return smooth(controlPts, step, true).map(([x, y]) => [round(x), round(y)]);
}

function smoothLine(controlPts, step = 22) {
  return smooth(controlPts, step, false).map(([x, y]) => [round(x), round(y)]);
}

function buildValley(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);

  // ---- 1. HYDROLOGY: Sweeping main river + 5 watershed creeks ----
  // Main River runs west/upriver (Medicine Man) to east/downriver (Port Saint Jude): ~15 miles across ~860 grid units.
  const mainRiver = smoothLine(
    [
      [-35, 224],
      [62, 244],
      [165, 266],
      [272, 274],
      [372, 298],
      [446, 326],
      [524, 342],
      [615, 340],
      [705, 362],
      [792, 384],
      [882, 382],
      [968, 404],
      [1055, 434],
      [1156, 468],
      [1248, 492],
      [1336, 524],
      [1435, 558],
    ],
    26
  );

  // Short natural tributary creeks rising in the valley uplands (preserving the main River as sole dominant artery)
  const westBigWoodsCreek = smoothLine(
    [
      [422, 118],
      [414, 186],
      [428, 252],
      [418, 314],
    ],
    22
  );

  const greenwoodCreek = smoothLine(
    [
      [662, 74],
      [656, 144],
      [678, 218],
      [688, 286],
      [698, 360],
    ],
    24
  );

  const oldWillowCreek = smoothLine(
    [
      [1036, 92],
      [1042, 162],
      [1014, 234],
      [982, 304],
      [966, 402],
    ],
    24
  );

  const bromptonFeederCreek = smoothLine(
    [
      [58, 886],
      [118, 854],
      [178, 838],
      [234, 816],
      [268, 792],
    ],
    22
  );

  const bromptonOutletCreek = smoothLine(
    [
      [464, 774],
      [524, 788],
      [576, 822],
      [626, 874],
      [664, 968],
    ],
    24
  );

  const southEastBrook = smoothLine(
    [
      [1178, 868],
      [1218, 782],
      [1264, 676],
      [1292, 578],
      [1268, 498],
    ],
    24
  );

  // ---- 2. BROMPTON LAKE: Indented organic Midwestern glacial lake (non-oval, ~34 vertices) ----
  const bromptonLake = smoothPoly(
    [
      [268, 762],
      [304, 742],
      [338, 754],
      [376, 738],
      [414, 746],
      [444, 738],
      [474, 762],
      [464, 784],
      [434, 796],
      [452, 824],
      [426, 852],
      [386, 844],
      [352, 868],
      [310, 856],
      [286, 830],
      [254, 828],
      [246, 798],
    ],
    26
  );

  // ---- 3. ORGANIC MULTI-LOBED FORESTS (non-rectangular, irregular coves & ridges) ----
  // 3a. The Big Woods (north-central timber belt; duel ground named in Letter 37)
  const bigWoodsWest = smoothPoly(
    [
      [428, 44],
      [482, 26],
      [544, 54],
      [602, 24],
      [656, 48],
      [648, 102],
      [672, 148],
      [632, 186],
      [576, 166],
      [536, 206],
      [476, 188],
      [452, 142],
      [416, 114],
    ],
    34
  );

  // 3b. Northeast Upland Woods (between Greenwood Creek, Old Willow, and north edge)
  const bigWoodsEast = smoothPoly(
    [
      [718, 46],
      [786, 28],
      [854, 62],
      [924, 34],
      [996, 56],
      [1014, 118],
      [964, 158],
      [992, 214],
      [922, 232],
      [866, 186],
      [804, 216],
      [742, 178],
      [704, 126],
    ],
    36
  );

  // 3c. Skotos Strip Oak Slope (3 x 0.5 mi north-bank woodland between Greenwood Rd & Old Willow)
  const skotosStripWoods = smoothPoly(
    [
      [698, 294],
      [746, 284],
      [796, 298],
      [848, 292],
      [898, 308],
      [936, 326],
      [922, 368],
      [884, 376],
      [838, 362],
      [794, 378],
      [746, 364],
      [704, 352],
      [688, 322],
    ],
    28
  );

  // 3d. Little Wood (50+ ft whispering slope between Black House and the south riverbank)
  const littleWood = organicLobePoly(
    522,
    362,
    46,
    24,
    [
      [2, 0.22, 0.4],
      [3, 0.19, 1.9],
      [5, 0.12, 0.8],
    ],
    19,
    24
  );

  // 3e. Brompton & Kiki Woods (dense wooded tract shrouding the narrowing road & Kiki's shack)
  const bromptonKikiWoods = smoothPoly(
    [
      [154, 548],
      [216, 532],
      [272, 566],
      [338, 562],
      [368, 608],
      [322, 642],
      [334, 694],
      [278, 722],
      [226, 702],
      [194, 756],
      [134, 742],
      [112, 686],
      [152, 646],
      [126, 594],
    ],
    34
  );

  // 3f. South-West & South-East Timber Groves (framing rural valley approaches)
  const southWestWoods = smoothPoly(
    [
      [62, 796],
      [114, 774],
      [164, 804],
      [178, 862],
      [134, 906],
      [74, 892],
      [44, 846],
    ],
    28
  );

  const southEastWoods = smoothPoly(
    [
      [1018, 668],
      [1092, 636],
      [1156, 664],
      [1216, 638],
      [1254, 688],
      [1214, 742],
      [1246, 808],
      [1184, 856],
      [1112, 834],
      [1078, 886],
      [1008, 862],
      [982, 796],
      [1034, 744],
    ],
    38
  );

  const northEastBluffWoods = smoothPoly(
    [
      [1216, 248],
      [1272, 232],
      [1326, 258],
      [1352, 304],
      [1318, 344],
      [1264, 336],
      [1224, 362],
      [1186, 326],
      [1198, 282],
    ],
    28
  );

  const inlandCopse = organicLobePoly(
    592,
    572,
    44,
    28,
    [
      [2, 0.24, 0.7],
      [3, 0.19, 2.1],
      [5, 0.12, 1.3],
    ],
    43,
    24
  );

  // ---- 4. WETLANDS / FLOODPLAIN MARSHES (poor south-bank corridor & Brompton fen) ----
  const southBankMarshWest = smoothPoly(
    [
      [632, 372],
      [698, 376],
      [756, 404],
      [798, 434],
      [754, 464],
      [696, 452],
      [656, 424],
      [614, 402],
    ],
    26
  );

  const southBankMarshEast = smoothPoly(
    [
      [836, 412],
      [904, 404],
      [974, 426],
      [1044, 458],
      [1018, 496],
      [956, 488],
      [896, 506],
      [838, 482],
      [818, 444],
    ],
    28
  );

  const bromptonFen = organicLobePoly(
    522,
    792,
    56,
    30,
    [
      [2, 0.24, 1.1],
      [3, 0.18, 2.4],
      [5, 0.11, 0.3],
    ],
    31,
    24
  );

  // ---- 5. TOPOGRAPHY: Sculpted Midwestern river-valley bluffs & glacial moraines (no alpine peaks) ----
  const hills = [
    // North-bank Skotos Strip stepped bluff escarpments rising above Route 37 & oak slopes
    smoothLine([[432, 224], [508, 210], [586, 224], [652, 214]], 22),
    smoothLine([[468, 244], [546, 232], [628, 246]], 22),
    smoothLine([[714, 244], [792, 230], [872, 246], [952, 236]], 22),
    smoothLine([[742, 266], [824, 254], [906, 268]], 22),
    smoothLine([[1012, 264], [1088, 250], [1164, 268]], 22),
    smoothLine([[1042, 294], [1104, 282], [1156, 298]], 20),
    // Big Woods & northern upland glacial swells
    smoothLine([[468, 108], [542, 94], [616, 110]], 22),
    smoothLine([[504, 152], [568, 140], [632, 154]], 22),
    smoothLine([[752, 112], [834, 96], [918, 116]], 22),
    smoothLine([[786, 162], [866, 148], [944, 166]], 22),
    smoothLine([[1076, 98], [1146, 84], [1214, 104]], 22),
    smoothLine([[1104, 148], [1174, 134], [1238, 152]], 22),
    // South-bank Riverpath escarpment & inland valley terrace steps
    smoothLine([[412, 488], [486, 474], [564, 490], [636, 480]], 22),
    smoothLine([[426, 542], [502, 526], [578, 546]], 22),
    smoothLine([[694, 548], [776, 534], [858, 550], [936, 538]], 22),
    smoothLine([[736, 616], [818, 600], [902, 620], [972, 606]], 22),
    smoothLine([[762, 672], [842, 658], [924, 676]], 22),
    smoothLine([[728, 822], [816, 804], [906, 824], [974, 810]], 22),
    smoothLine([[588, 878], [676, 862], [762, 882]], 22),
    // Brompton Lake glacial moraine rim & western valley swells
    smoothLine([[44, 298], [96, 286], [148, 302]], 20),
    smoothLine([[42, 518], [88, 506], [134, 522]], 20),
    smoothLine([[46, 694], [96, 678], [138, 696]], 20),
    smoothLine([[206, 906], [284, 892], [364, 910], [438, 898]], 22),
    smoothLine([[498, 722], [566, 708], [632, 726]], 22),
    // Port Saint Jude eastern valley bluffs
    smoothLine([[1238, 386], [1302, 372], [1362, 388]], 22),
    smoothLine([[1268, 636], [1328, 622], [1374, 638]], 22),
    smoothLine([[1258, 838], [1322, 822], [1370, 840]], 22),
  ];

  // Omit jagged alpine mountain ridges so the relief stays authentically Midwestern river-bluff terrain
  const ridges = [];

  // ---- 6. ROADS & CIVIC GRID ----
  const { road } = sheetWords(loadSourceGroup(GROUP_ID), SHEET_ID);
  const roads = [
    // Riverpath Road (south bank: Medicine Man -> Riverman -> Black House -> 2 mi downriver -> Port Saint Jude)
    {
      name: road("road-riverpath"),
      kind: "road",
      points: smoothLine(
        [
          [326, 372],
          [388, 378],
          [432, 382],
          [514, 398],
          [548, 444],
          [608, 452],
          [664, 456],
          [756, 488],
          [862, 522],
          [978, 526],
          [1082, 514],
          [1168, 502],
          [1284, 534],
          [1425, 578],
        ],
        24
      ),
    },
    // State Route 37 (crosses river north at Port Saint Jude bridge, runs upriver past Skotos Strip)
    {
      name: road("road-state-route-37"),
      kind: "highway",
      points: smoothLine(
        [
          [1168, 502],
          [1162, 468],
          [1152, 404],
          [1086, 352],
          [996, 326],
          [936, 312],
          [842, 286],
          [746, 276],
          [688, 284],
          [584, 268],
          [482, 248],
          [416, 212],
          [398, 126],
          [392, -20],
        ],
        24
      ),
    },
    // Eastern Regional Highway (Port Saint Jude north bank toward George & Millie's City & Lake Home)
    {
      name: road("road-eastern-state-highway"),
      kind: "highway",
      points: smoothLine(
        [
          [1152, 404],
          [1184, 344],
          [1164, 278],
          [1146, 224],
          [1224, 198],
          [1425, 168],
        ],
        24
      ),
    },
    // Greenwood Road (west edge of Skotos Strip)
    {
      name: road("road-greenwood"),
      kind: "road",
      points: smoothLine(
        [
          [664, 92],
          [676, 192],
          [688, 284],
          [694, 356],
        ],
        20
      ),
    },
    // Old Willow Road (east edge of Skotos Strip)
    {
      name: road("road-old-willow"),
      kind: "road",
      points: smoothLine(
        [
          [1068, 134],
          [996, 224],
          [936, 312],
          [922, 382],
        ],
        20
      ),
    },
    // Broad Street (Medicine Man downtown spine)
    {
      name: road("road-broad"),
      kind: "avenue",
      points: smoothLine(
        [
          [134, 368],
          [196, 346],
          [246, 356],
          [326, 372],
        ],
        18
      ),
    },
    // Wilson Street (north-south across downtown past 271 Wilson)
    {
      name: road("road-wilson"),
      kind: "street",
      points: smoothLine(
        [
          [252, 274],
          [252, 336],
          [252, 412],
          [252, 476],
        ],
        18
      ),
    },
    // Railway Road (rail spur from western edge past 271 Wilson & south town)
    {
      name: road("road-railway"),
      kind: "rail",
      points: smoothLine(
        [
          [-25, 326],
          [92, 316],
          [184, 304],
          [252, 294],
          [332, 314],
          [378, 352],
          [364, 434],
          [318, 498],
        ],
        22
      ),
    },
    // Walnut Street (south residential street passing 811 Walnut)
    {
      name: road("road-walnut"),
      kind: "street",
      points: smoothLine(
        [
          [148, 466],
          [226, 466],
          [318, 466],
          [364, 434],
        ],
        18
      ),
    },
    // Western Approach & Airport Highway (Building 19 -> Medicine Man -> AAAA Autos -> Airport)
    {
      name: road("road-western-highway"),
      kind: "highway",
      points: smoothLine(
        [
          [-25, 438],
          [62, 434],
          [132, 436],
          [158, 386],
        ],
        20
      ),
    },
    {
      name: road("road-airport"),
      kind: "road",
      points: smoothLine(
        [
          [158, 386],
          [132, 496],
          [114, 598],
          [96, 704],
        ],
        22
      ),
    },
    // Country Highway South to Brompton Lake (daytime paved route to Lakeshore Inn)
    {
      name: road("road-brompton-county"),
      kind: "road",
      points: smoothLine(
        [
          [252, 476],
          [316, 536],
          [382, 622],
          [402, 692],
          [392, 742],
        ],
        22
      ),
    },
    // Narrowing Unmapped Road & Warped Return Track (Kiki's path -> Lakeshore -> Ruined Church -> Wolf-Pack Road)
    {
      name: road("road-narrowing-unmapped"),
      kind: "track",
      points: smoothLine(
        [
          [316, 536],
          [268, 594],
          [242, 654],
          [294, 712],
          [392, 742],
        ],
        20
      ),
    },
    {
      name: road("road-brompton-south-track"),
      kind: "track",
      points: smoothLine(
        [
          [392, 742],
          [292, 738],
          [224, 768],
          [194, 838],
          [294, 886],
          [416, 878],
          [518, 842],
          [604, 764],
          [666, 682],
        ],
        22
      ),
    },
    // Inland Country Road (Black House -> Martha Murrey's [~7 mi] -> Gun Range -> Port Saint Jude)
    {
      name: road("road-inland-country"),
      kind: "road",
      points: smoothLine(
        [
          [514, 398],
          [488, 474],
          [528, 566],
          [594, 634],
          [666, 682],
          [774, 714],
          [878, 728],
          [988, 672],
          [1092, 578],
          [1168, 502],
        ],
        24
      ),
    },
  ];

  // Organic historic Midwestern river-town block clusters following Broad, Wilson, Walnut & Main Streets
  // (replaces mechanical identical square waffle with varied storefront, civic-square, and riverfront parcels).
  const blockPoly = (pts, kind = "district", hatch) => ({
    points: pts.map(([x, y]) => [round(x), round(y)]),
    kind,
    ...(hatch ? { hatch } : {}),
  });
  const blocks = [
    // Medicine Man — northern civic & railfront tier (Wilson St, Courthouse/Library, Police HQ)
    blockPoly([[212, 314], [244, 308], [245, 332], [212, 336]], "district"),
    blockPoly([[262, 308], [304, 314], [302, 344], [262, 342]], "civic", "horizontal"), // Courthouse & Library Square
    blockPoly([[312, 316], [348, 326], [344, 350], [310, 346]], "civic", "horizontal"), // Police HQ & Jail parcel
    // Medicine Man — Broad Street commercial spine (varied narrow & deep downtown blocks)
    blockPoly([[158, 358], [190, 348], [194, 372], [162, 380]], "district"),
    blockPoly([[202, 346], [244, 348], [244, 370], [202, 368]], "district"),
    blockPoly([[260, 352], [300, 356], [298, 382], [260, 380]], "civic", "horizontal"), // Downtown commercial square
    blockPoly([[308, 358], [344, 364], [340, 392], [306, 386]], "district"), // Hilton & east Broad frontage
    // Medicine Man — south-central residential & Country Hill / Garden of Happiness tier
    blockPoly([[174, 390], [210, 384], [214, 412], [178, 416]], "district"),
    blockPoly([[220, 382], [246, 384], [246, 416], [220, 414]], "district"), // Country Hill Real Estate block
    blockPoly([[262, 392], [304, 396], [302, 424], [262, 422]], "district"), // Garden of Happiness block
    blockPoly([[312, 400], [344, 404], [340, 434], [310, 430]], "district"),
    // Medicine Man — Walnut Street southern neighborhood parcels
    blockPoly([[178, 436], [214, 436], [214, 456], [178, 456]], "district"),
    blockPoly([[224, 438], [264, 440], [264, 458], [224, 458]], "district"),
    // Port Saint Jude — riverfront bridgehead & 116 Main Street wharf parcels
    blockPoly([[1126, 486], [1154, 494], [1150, 514], [1122, 506]], "district"),
    blockPoly([[1162, 496], [1196, 506], [1190, 526], [1156, 516]], "civic", "horizontal"), // 116 Main civic & coin-shop block
    blockPoly([[1204, 508], [1234, 518], [1228, 536], [1198, 528]], "district"),
    blockPoly([[1152, 524], [1186, 534], [1180, 550], [1146, 540]], "district"),
    blockPoly([[1194, 536], [1224, 546], [1218, 560], [1188, 550]], "district"),
  ];

  const land = {
    coast: [], // Full-sheet inland Midwestern river valley — zero floating oval blobs!
    lakes: [bromptonLake],
    rivers: [
      mainRiver,
      westBigWoodsCreek,
      greenwoodCreek,
      oldWillowCreek,
      bromptonFeederCreek,
      bromptonOutletCreek,
      southEastBrook,
    ],
    forests: [
      bigWoodsWest,
      bigWoodsEast,
      skotosStripWoods,
      littleWood,
      bromptonKikiWoods,
      southWestWoods,
      southEastWoods,
      northEastBluffWoods,
      inlandCopse,
    ],
    marshes: [southBankMarshWest, southBankMarshEast, bromptonFen],
    hills,
    ridges,
    roads,
    blocks,
  };

  // ---- 7. ARCHITECTURAL LANDMARKS (Port Saint Jude bridge, white clapboard Black House, Riverman & Lakeshore Inns) ----
  const scene = tidy(
    group(
      // Port Saint Jude stone-arch river bridge spanning north & south banks
      bridge(1160, 470, { w: 84, h: 16, arches: 3, hump: 4.5, scale: 0.66, turn: 16 }),
      // Riverman Inn low roadside motel wing at 15 Riverpath
      house(432, 386, { w: 26, floors: 1, floor: 10, roofs: "hip", tint: "#d8c49e", roofTint: "#6e543f", lit: true, scale: 0.42 }),
      // The Black House (1300 Riverpath): canonical white-painted masonry with steep dark slate gable roof
      house(514, 404, { w: 30, floors: 2, floor: 13, roofs: "gable", tint: "#efe8d8", roofTint: "#4a515c", lit: true, scale: 0.52 }),
      // Lakeshore Inn & tiny timber pier jutting onto Brompton Lake
      house(392, 744, { w: 34, floors: 1, floor: 13, roofs: "hip", tint: "#dcc9a4", roofTint: "#6b4b32", lit: true, scale: 0.48 }),
      line([[392, 744], [392, 756]], 1.4, "deck"),
      line([[387, 754], [397, 754]], 1.1, "deck")
    )
  );

  // ---- 8. SEMANTIC PLACES, TITLES & REGIONS FROM sources/sorcerers-house/ ----
  const { group: srcGroup, sheet } = loadSheetSource(GROUP_ID, SHEET_ID);
  const settlements = {};
  const estimates = {};
  const details = {};

  for (const p of scopeFilter(srcGroup.geography.places, sheet.scope.place_ids)) {
    const tier = placeTier(sheet, p.id);
    const lay = PLACE_LAYOUT[p.id];
    if (!lay) throw new Error(`Missing PLACE_LAYOUT for ${p.id}`);
    if (tier === "settlement") {
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(lay.minZoom ? { minZoom: lay.minZoom } : {}),
        ...(p.major ? { major: true } : {}),
        kind: p.kind,
      };
    } else if (tier === "estimate") {
      estimates[p.name] = lay.at;
    } else if (tier === "detail") {
      details[p.name] = {
        at: lay.at,
        offset: lay.offset,
        minZoom: lay.minZoom,
        kind: p.kind,
      };
    }
  }

  const titles = {};
  for (const h of sheet.headings) {
    titles[h.text] = [...HEADING_LAYOUT[h.id], h.kind];
  }

  const regions = {};
  for (const reg of scopeFilter(srcGroup.geography.regions, sheet.scope.region_ids)) {
    regions[reg.name] = REGION_BOX[reg.id];
  }

  // ---- 9. GEOGRAPHY METADATA ----
  const geoSources = resolveCitations(srcGroup, sheet.sources);
  const geography = {
    chart: "land",
    brief: sheet.brief,
    allEstimated: true,
    climate: "north",
    symbolScale: 0.72,
    compass: [1292, 118],
    cartouche: [184, 78],
    scale: { label: sheet.scale_label, units: sheet.scale_units, width: 170 },
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: geoSources,
  };

  // ---- 10. PASSAGES (topological records from geography.connections + visual bends) ----
  const [bookSrc] = sheetBooks(srcGroup, SHEET_ID);
  const passages = scopeFilter(srcGroup.geography.connections, sheet.scope.connection_ids).map((c) => {
    if (c.break) {
      return {
        from: c.from,
        to: c.to,
        directed: true,
        ...(c.traveler_ids ? { names: legNames([bookSrc], c) } : {}),
        break: c.break,
      };
    }
    return {
      from: c.from,
      to: c.to,
      mode: c.mode || "land",
      via: PASSAGE_VIA[c.id],
    };
  });

  // ---- 11. NINE SINGLE-CHARACTER ROUTES FROM itineraries.json ----
  const validEvents = new Set(srcGroup.chronology.events.map((e) => e.id));
  const validItems = new Set(srcGroup.structures.items.map((i) => i.id));
  const st = buildSourceIndex(srcGroup);

  const routes = bookSrc.routes.map((rt) => {
    const outVisits = rt.visits.map((v) => {
      for (const lk of v.links || []) {
        const ev = String(lk.hash || "").match(/^#sorcerers-house-timeline\?event=(.+)$/);
        const it = String(lk.hash || "").match(/^#sorcerers-house-letters\?item=(.+)$/);
        if (ev && !validEvents.has(ev[1])) throw new Error(`Unknown timeline event ID: ${ev[1]}`);
        if (it && !validItems.has(it[1])) throw new Error(`Unknown letters item ID: ${it[1]}`);
      }
      return {
        id: v.id,
        place: v.place,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: st.refs(v.refs),
        ...(v.links && v.links.length ? { links: v.links } : {}),
      };
    });
    const refs = [...new Set(outVisits.flatMap((v) => v.refs))];
    return {
      name: rt.name,
      ...(rt.major ? { major: true } : {}),
      time: rt.time,
      ...(ROUTE_TINT[rt.id] ? { tint: ROUTE_TINT[rt.id] } : {}),
      note: rt.note,
      refs,
      stops: outVisits.map((v) => v.place),
      visits: outVisits,
    };
  });

  // ---- 12. PASSAGE AUDIT: filter strictly to active legs & assert 100% leg coverage ----
  const usedLegs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      usedLegs.add(rt.stops[i - 1] + "||" + rt.stops[i]);
    }
  }
  const activePassages = passages.filter((p) =>
    p.directed
      ? usedLegs.has(p.from + "||" + p.to)
      : usedLegs.has(p.from + "||" + p.to) || usedLegs.has(p.to + "||" + p.from)
  );

  const missingLegs = [];
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1];
      const b = rt.stops[i];
      if (a === b) throw new Error(`Consecutive identical stop in ${rt.name}: ${a}`);
      const ok = activePassages.some(
        (p) =>
          (p.from === a && p.to === b && (!p.names || p.names.includes(rt.name))) ||
          (!p.directed && p.from === b && p.to === a)
      );
      if (!ok) missingLegs.push(`${rt.name}: ${a} -> ${b}`);
    }
  }
  if (missingLegs.length) {
    throw new Error(`${SHEET_ID} missing passages:\n  ` + missingLegs.join("\n  "));
  }

  // ---- 13. BOOK, PLACES, MAP MANIFEST & WRITE ----
  const book = {
    title: bookSrc.title,
    series: bookSrc.series,
    limits: bookSrc.limits,
    sources: st.list,
    routes,
  };

  const places = {
    settlements,
    estimates,
    details,
    regions,
    titles,
    within: {},
  };

  const wrong = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: activePassages,
    books: [book],
  });
  if (wrong.length) throw new Error(`${SHEET_ID} faults:\n  ` + wrong.join("\n  "));

  const map = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: sheet.companion,
    layout: "dense",
    preview: [75, 195, 1245, 710],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  tagSheet(srcGroup, SHEET_ID, { geography, places, books: [book] });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), activePassages);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  const weight = weigh(path.join(dir, "map.json"));
  return {
    dir,
    spec: path.join(dir, "map.json"),
    ...weight,
    counts: {
      settlements: Object.keys(settlements).length,
      estimates: Object.keys(estimates).length,
      details: Object.keys(details).length,
      titles: Object.keys(titles).length,
      regions: Object.keys(regions).length,
      routes: routes.length,
      visits: routes.reduce((acc, r) => acc + r.visits.length, 0),
      passages: activePassages.length,
      breaks: activePassages.filter((p) => p.break).length,
    },
  };
}

module.exports = { buildValley };

if (require.main === module) {
  const res = buildValley(process.argv[2]);
  console.log(
    `${res.spec} · ${(res.bytes / 1024).toFixed(1)} KiB / ${res.limit / 1024} KiB · ` +
      JSON.stringify(res.counts)
  );
}
