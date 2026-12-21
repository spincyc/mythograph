// Sheet 2: sorcerers-house-medicine-man (Medicine Man & the River Valley)
// Cold-room Stage 4 land sheet derived strictly from the 46-unit primary-text extraction.
"use strict";

const path = require("path");
const { round, smooth, group, shape, line } = require("../../kit/shapes");
const { house, bridge } = require("../../kit/buildings");
const { faults, weigh, tidy } = require("../../kit/write");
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

const SHEET_ID = IDS.sheets.valley;
const SHEET_NAME = "Medicine Man & the River Valley";
const TL = (id) => {
  if (!IDS.events.includes(id)) throw new Error(`Unknown timeline event ID: ${id}`);
  return `#${IDS.sheets.timeline}?event=${id}`;
};
const LT = (id) => {
  if (!IDS.letterItems.includes(id)) throw new Error(`Unknown letter board item ID: ${id}`);
  return `#${IDS.sheets.letters}?item=${id}`;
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
  const roads = [
    // Riverpath Road (south bank: Medicine Man -> Riverman -> Black House -> 2 mi downriver -> Port Saint Jude)
    {
      name: "Riverpath Road",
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
      name: "State Route 37",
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
      name: "Eastern State Highway",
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
      name: "Greenwood Road",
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
      name: "Old Willow Road",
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
      name: "Broad Street",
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
      name: "Wilson Street",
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
      name: "Railway Road",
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
      name: "Walnut Street",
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
      name: "Western Highway",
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
      name: "Airport Road",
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
      name: "Brompton County Road",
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
      name: "Narrowing Unmapped Road",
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
      name: "Brompton South Track",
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
      name: "Inland Country Road",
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

  // ---- 8. PLACES: 21 Settlements, 5 Estimates, 10 Details, 7 Titles, 5 Regions ----
  // Town core addresses are thoughtfully spaced and tiered with minZoom so zoom-1 reads cleanly with zero collisions.
  const settlements = {
    // Medicine Man town core
    "Urban Trelawny (271 Wilson)": { at: [252, 294], offset: [11, -9], kind: "landmark" },
    "Police HQ & Jail": { at: [332, 314], offset: [9, -4], minZoom: 1.35, kind: "landmark" },
    "Public Library & Courthouse": { at: [286, 336], offset: [9, 5], minZoom: 1.45, kind: "landmark" },
    "Broad Street (Pawnshop & Jewelers)": { at: [196, 344], offset: [10, -7], kind: "city" },
    "Country Hill Real Estate": { at: [236, 378], offset: [-10, 6], minZoom: 1.45, kind: "landmark" },
    "Medicine Man Hilton": { at: [328, 372], offset: [9, 6], minZoom: 1.35, kind: "city" },
    "Medicine Man Diner": { at: [158, 386], offset: [-10, 5], minZoom: 1.45, kind: "landmark" },
    "Garden of Happiness": { at: [274, 418], offset: [9, 5], minZoom: 1.45, kind: "landmark" },
    "Hospital Parking Lot": { at: [364, 436], offset: [9, 5], kind: "landmark" },
    "Eight Eleven Walnut (Finn House)": { at: [226, 466], offset: [9, 5], kind: "landmark" },
    "AAAA Autos of the World": { at: [132, 496], offset: [9, 5], minZoom: 1.35, kind: "landmark" },
    "Medicine Man Airport": { at: [114, 598], offset: [10, 4], kind: "landmark" },

    // South-bank Riverpath Road, Inland & North-bank hubs
    "Riverman Inn (15 Riverpath)": { at: [432, 382], offset: [0, -14], kind: "illustrated" },
    "The Black House (1300 Riverpath)": { at: [514, 398], offset: [12, 4], major: true, kind: "illustrated" },
    "Old Mrs. Naber’s": { at: [548, 444], offset: [10, 6], kind: "landmark" },
    "House Two Miles Downriver": { at: [664, 456], offset: [10, 6], kind: "landmark" },
    "Martha Murrey’s & Star Paxton’s": { at: [666, 682], offset: [10, 4], kind: "landmark" },
    "Gun Range Outside Town": { at: [878, 728], offset: [10, 4], kind: "battlefield" },
    "Port Saint Jude (116 Main)": { at: [1168, 502], offset: [-12, 16], major: true, kind: "port" },
    "Lakeshore Inn (Brompton Lake)": { at: [392, 742], offset: [12, -6], major: true, kind: "illustrated" },
    "Skotos Strip Riverbank": { at: [818, 372], offset: [10, -9], major: true, kind: "battlefield" },
  };

  // Warped-road, approximate, and off-sheet approach stops (all visited by routes)
  const estimates = {
    "Building 19 (Prison Approach)": [62, 434],
    "Narrowing Woods & Kiki’s Path": [242, 654],
    "Ruinous Church & Cemetery": [194, 838],
    "Wolf-Pack Road": [518, 842],
    "George & Millie’s City & Lake Home": [1146, 224],
  };

  // Zoom-gated minor landmarks (progressive disclosure at zoom >= 1.5)
  const details = {
    "All Sports": { at: [176, 428], offset: [-8, 5], minZoom: 1.7, kind: "landmark" },
    "Wal-Mart": { at: [148, 542], offset: [8, 4], minZoom: 1.7, kind: "landmark" },
    "Medicine Man High School": { at: [302, 476], offset: [8, 4], minZoom: 1.8, kind: "landmark" },
    "Post Office": { at: [222, 314], offset: [-8, -5], minZoom: 1.8, kind: "station" },
    "Greenwood Road": { at: [688, 286], offset: [-8, -6], minZoom: 1.5, kind: "pass" },
    "Old Willow": { at: [936, 312], offset: [8, -6], minZoom: 1.5, kind: "village" },
    "Port Saint Jude Bridge": { at: [1162, 468], offset: [10, -8], minZoom: 1.5, kind: "bridge" },
    "Riverscene (Future Suburb)": { at: [776, 318], offset: [8, -5], minZoom: 1.6, kind: "town" },
    "The Big Woods (Duel Site)": { at: [548, 122], offset: [8, 4], minZoom: 1.5, kind: "battlefield" },
    "Little Wood & 50-ft Slope": { at: [524, 356], offset: [8, -4], minZoom: 1.6, kind: "landmark" },
  };

  // Topographic & political headings: tuple [x, y, angle, size, kind]
  const titles = {
    "The River": [636, 336, 10, 14, "river"],
    "Brompton Lake": [356, 804, -5, 15, "sea"],
    "Skotos Strip Oak Woods": [804, 266, 6, 11, "forest"],
    "South-Bank Floodplain": [918, 456, 8, 12, "marsh"],
    "Medicine Man": [182, 232, 0, 15.5, "polity"],
    "Port Saint Jude": [1214, 438, 0, 14, "polity"],
    "Route 37 · North Bank": [1038, 306, 16, 11, "plain"],
  };

  const regions = {
    "Medicine Man Town Core": [92, 224, 324, 326],
    "Riverpath Road & Black House": [396, 304, 356, 232],
    "The Skotos Strip (Riverscene)": [644, 214, 376, 226],
    "Port Saint Jude Crossing": [1036, 366, 310, 240],
    "Brompton Lake & Warped Road": [134, 566, 496, 344],
  };

  // ---- 9. GEOGRAPHY METADATA ----
  const geoSources = [
    CITE.L01, CITE.L02, CITE.L04, CITE.L05, CITE.L08, CITE.L11,
    CITE.L14, CITE.L18, CITE.L20, CITE.L22, CITE.L23, CITE.L25,
    CITE.L26, CITE.L28, CITE.L31, CITE.L34, CITE.L35, CITE.L37,
    CITE.L38, CITE.L41, CITE.L42, CITE.L44, CITE.COMPILER,
  ];

  const geography = {
    chart: "land",
    brief: BRIEF,
    allEstimated: true,
    climate: "north",
    symbolScale: 0.72,
    compass: [1292, 118],
    cartouche: [184, 78],
    scale: { label: "3 mi", units: "mi", width: 170 },
    structures: scene.structures,
    lines: scene.lines,
    note: curly(
      "Maps the Midwestern river valley of The Sorcerer’s House using pinned textual distances: fifteen miles from Medicine Man downriver to Port Saint Jude, half a mile from Riverman Inn to the Black House, roughly seven miles to Martha Murrey’s, and the three-by-half-mile Skotos Strip along Route 37 on the rural north bank. Warped country tracks near Brompton Lake and off-sheet approaches appear as estimates, while dashed breaks mark unexplained or supernatural crossings."
    ),
    sources: geoSources,
  };

  // ---- 10. PASSAGES (one undirected record per physical pair + directed breaks for jumps) ----
  const passages = [
    // Directed breaks for unnarrated / supernatural / off-map leaps
    {
      from: "Building 19 (Prison Approach)",
      to: "Riverman Inn (15 Riverpath)",
      directed: true,
      break: curly("Bax’s parole transit from Building 19 to Room 12 at the Riverman Inn goes unnarrated before Letter 1."),
    },
    {
      from: "Skotos Strip Riverbank",
      to: "George & Millie’s City & Lake Home",
      directed: true,
      names: ["Baxter Dunn"],
      break: curly("Between Letter 41 and Letter 44, Bax reportedly vanishes into faerie after an unnarrated non-duel while the Fox Sword later disappears from the lake home."),
    },
    {
      from: "George & Millie’s City & Lake Home",
      to: "The Black House (1300 Riverpath)",
      directed: true,
      names: ["George J. Dunn"],
      break: curly("George flies in from home off-map to confront Bax and arrives at the Black House, where Old Nick redirects him to Trelawny’s office."),
    },
    {
      from: "Public Library & Courthouse",
      to: "George & Millie’s City & Lake Home",
      directed: true,
      names: ["George J. Dunn"],
      break: curly("After thirty days reading in the library and resigning his corporate post, the Letter 44 writer returns home before vanishing two years prior to the Compiler’s Note."),
    },
    {
      from: "The Black House (1300 Riverpath)",
      to: "Skotos Strip Riverbank",
      directed: true,
      names: ["Zwart Black (Skotos / Old Nick)"],
      break: curly("Minutes after helping lock Nicholas into the limousine trunk at the Black House, Old Nick walks onto the Skotos Strip riverbank miles away with no narrated travel."),
    },
    {
      from: "Martha Murrey’s & Star Paxton’s",
      to: "The Black House (1300 Riverpath)",
      directed: true,
      names: ["Lupine (Hound of Horror)"],
      break: curly("After tearing off Star Paxton’s leg next door to Martha’s house seven miles away, Lupine deposits the limb on Bax’s porch by unnarrated transit."),
    },
    {
      from: "Hospital Parking Lot",
      to: "The Black House (1300 Riverpath)",
      directed: true,
      names: ["Lupine (Hound of Horror)"],
      break: curly("Following the hospital parking-lot killing, a severed woman’s head appears beside the Black House electrical box without any witnessed crossing."),
    },

    // Undirected physical road & country passages (strictly one per unique unordered pair)
    { from: "Riverman Inn (15 Riverpath)", to: "The Black House (1300 Riverpath)", mode: "land", via: [[472, 390]] },
    { from: "The Black House (1300 Riverpath)", to: "Old Mrs. Naber’s", mode: "land", via: [[532, 422]] },
    { from: "Old Mrs. Naber’s", to: "Broad Street (Pawnshop & Jewelers)", mode: "land", via: [[438, 404], [308, 372]] },
    { from: "Broad Street (Pawnshop & Jewelers)", to: "Martha Murrey’s & Star Paxton’s", mode: "land", via: [[348, 488], [526, 588]] },
    { from: "Martha Murrey’s & Star Paxton’s", to: "Lakeshore Inn (Brompton Lake)", mode: "land", via: [[544, 718], [462, 738]] },
    { from: "Lakeshore Inn (Brompton Lake)", to: "The Black House (1300 Riverpath)", mode: "land", via: [[418, 636], [468, 504]] },
    { from: "The Black House (1300 Riverpath)", to: "Martha Murrey’s & Star Paxton’s", mode: "land", via: [[494, 486], [568, 612]] },
    { from: "The Black House (1300 Riverpath)", to: "Country Hill Real Estate", mode: "land", via: [[404, 386], [312, 378]] },
    { from: "Country Hill Real Estate", to: "Port Saint Jude (116 Main)", mode: "land", via: [[442, 412], [682, 466], [964, 522]] },
    { from: "Port Saint Jude (116 Main)", to: "Skotos Strip Riverbank", mode: "land", via: [[1162, 468], [1124, 376], [968, 318], [866, 304]] },
    { from: "Skotos Strip Riverbank", to: "The Black House (1300 Riverpath)", mode: "land", via: [[948, 316], [1142, 394], [1162, 468], [948, 524], [662, 464]] },
    { from: "The Black House (1300 Riverpath)", to: "AAAA Autos of the World", mode: "land", via: [[386, 428], [248, 476]] },
    { from: "AAAA Autos of the World", to: "Urban Trelawny (271 Wilson)", mode: "land", via: [[154, 408], [202, 336]] },
    { from: "Urban Trelawny (271 Wilson)", to: "Narrowing Woods & Kiki’s Path", mode: "land", via: [[262, 424], [306, 536], [268, 594]] },
    { from: "Narrowing Woods & Kiki’s Path", to: "Lakeshore Inn (Brompton Lake)", mode: "land", via: [[294, 712]] },
    { from: "Lakeshore Inn (Brompton Lake)", to: "Ruinous Church & Cemetery", mode: "land", via: [[296, 738], [228, 768]] },
    { from: "Ruinous Church & Cemetery", to: "Wolf-Pack Road", mode: "land", via: [[304, 882], [418, 878]] },
    { from: "Wolf-Pack Road", to: "Eight Eleven Walnut (Finn House)", mode: "land", via: [[482, 728], [386, 588], [286, 502]] },
    { from: "Eight Eleven Walnut (Finn House)", to: "Garden of Happiness", mode: "land", via: [[252, 444]] },
    { from: "Garden of Happiness", to: "The Black House (1300 Riverpath)", mode: "land", via: [[396, 404]] },
    { from: "The Black House (1300 Riverpath)", to: "Public Library & Courthouse", mode: "land", via: [[414, 376], [344, 352]] },
    { from: "Public Library & Courthouse", to: "Old Mrs. Naber’s", mode: "land", via: [[398, 386], [486, 422]] },
    { from: "Old Mrs. Naber’s", to: "Martha Murrey’s & Star Paxton’s", mode: "land", via: [[558, 542], [612, 624]] },
    { from: "Martha Murrey’s & Star Paxton’s", to: "Gun Range Outside Town", mode: "land", via: [[774, 714]] },
    { from: "Gun Range Outside Town", to: "Medicine Man Diner", mode: "land", via: [[644, 654], [438, 514], [268, 434]] },
    { from: "Medicine Man Diner", to: "Skotos Strip Riverbank", mode: "land", via: [[448, 404], [786, 496], [1162, 468], [1084, 352], [924, 306]] },

    // Doris Rose Griffin additional road legs
    { from: "Country Hill Real Estate", to: "Lakeshore Inn (Brompton Lake)", mode: "land", via: [[274, 488], [362, 616]] },
    { from: "Lakeshore Inn (Brompton Lake)", to: "Medicine Man Hilton", mode: "land", via: [[376, 614], [348, 486]] },
    { from: "Medicine Man Hilton", to: "Port Saint Jude (116 Main)", mode: "land", via: [[516, 428], [848, 516]] },
    { from: "Skotos Strip Riverbank", to: "Urban Trelawny (271 Wilson)", mode: "land", via: [[946, 316], [1162, 468], [864, 518], [464, 398], [336, 336]] },
    { from: "Lakeshore Inn (Brompton Lake)", to: "Wolf-Pack Road", mode: "land", via: [[462, 796]] },
    { from: "Wolf-Pack Road", to: "Garden of Happiness", mode: "land", via: [[446, 668], [358, 526]] },
    { from: "The Black House (1300 Riverpath)", to: "Hospital Parking Lot", mode: "land", via: [[438, 422]] },
    { from: "Hospital Parking Lot", to: "Country Hill Real Estate", mode: "land", via: [[302, 408]] },
    { from: "Country Hill Real Estate", to: "Medicine Man Hilton", mode: "land", via: [[284, 374]] },
    { from: "Medicine Man Hilton", to: "The Black House (1300 Riverpath)", mode: "land", via: [[422, 386]] },

    // George J. Dunn additional legs
    { from: "The Black House (1300 Riverpath)", to: "Urban Trelawny (271 Wilson)", mode: "land", via: [[398, 354], [312, 318]] },
    { from: "Urban Trelawny (271 Wilson)", to: "Police HQ & Jail", mode: "land", via: [[294, 304]] },
    { from: "Police HQ & Jail", to: "Medicine Man Hilton", mode: "land", via: [[330, 344]] },
    { from: "The Black House (1300 Riverpath)", to: "Police HQ & Jail", mode: "land", via: [[434, 362]] },
    { from: "Police HQ & Jail", to: "Public Library & Courthouse", mode: "land", via: [[310, 326]] },

    // Zwart Black additional legs
    { from: "The Black House (1300 Riverpath)", to: "Gun Range Outside Town", mode: "land", via: [[558, 536], [712, 684]] },
    { from: "Gun Range Outside Town", to: "Skotos Strip Riverbank", mode: "land", via: [[1022, 644], [1162, 468], [1062, 346], [916, 306]] },

    // Lupine additional legs
    { from: "The Black House (1300 Riverpath)", to: "Wolf-Pack Road", mode: "land", via: [[528, 594], [552, 728]] },
    { from: "Wolf-Pack Road", to: "Skotos Strip Riverbank", mode: "land", via: [[756, 718], [1024, 622], [1162, 468], [1056, 344], [912, 306]] },

    // Kate Finn & Cathy Ruth additional legs
    { from: "Police HQ & Jail", to: "Eight Eleven Walnut (Finn House)", mode: "land", via: [[306, 398], [268, 444]] },
    { from: "Eight Eleven Walnut (Finn House)", to: "Medicine Man Diner", mode: "land", via: [[192, 428]] },
    { from: "Medicine Man Diner", to: "The Black House (1300 Riverpath)", mode: "land", via: [[292, 394], [418, 392]] },
    { from: "Broad Street (Pawnshop & Jewelers)", to: "Lakeshore Inn (Brompton Lake)", mode: "land", via: [[246, 474], [344, 594]] },

    // Orizia Pogach & Nicholas additional legs
    { from: "Medicine Man Airport", to: "Medicine Man Hilton", mode: "land", via: [[176, 514], [264, 434]] },
    { from: "House Two Miles Downriver", to: "The Black House (1300 Riverpath)", mode: "land", via: [[588, 448]] },
  ];

  // ---- 11. SEVEN MULTI-CHAPTER ROUTES WITH ORIGINAL AUTHORED VISIT NOTES ----
  const st = sourceTable();
  const makeRoute = ({ name, major, time, tint, note, visits }) => {
    const outVisits = visits.map((v) => ({
      id: v.id,
      place: curly(v.place),
      label: curly(v.label),
      locator: curly(v.locator),
      note: curly(v.note),
      refs: st.refs(v.sources),
      ...(v.links ? { links: v.links.map((lk) => ({ label: curly(lk.label), hash: lk.hash })) } : {}),
    }));
    const refs = [...new Set(outVisits.flatMap((v) => v.refs))];
    return {
      name: curly(name),
      ...(major ? { major: true } : {}),
      time: curly(time),
      ...(tint ? { tint } : {}),
      note: curly(note),
      refs,
      stops: outVisits.map((v) => v.place),
      visits: outVisits,
    };
  };

  const routes = [
    // Route 1: Baxter Dunn (major, 25 stops across the entire novel)
    makeRoute({
      name: "Baxter Dunn",
      major: true,
      time: "January through summer · Letters 1–44",
      tint: "#9e3b2e",
      note: "Traces Bax from Building 19 parole to Room 12 at the Riverman Inn, his takeover of the Black House, town errands, warped Brompton Lake excursions, the north-bank Skotos Strip battle, and his contested Letter 44 disappearance.",
      visits: [
        {
          id: "bax/prison",
          place: "Building 19 (Prison Approach)",
          label: "Release · prison fraud term",
          locator: "Letters 1 & 23 · Post-prison arrival",
          note: "Having served over three years for fraud alongside cellmate Sheldon Hawes, Bax heads west-to-east toward his adopted hometown with a scholar’s double persona.",
          sources: [CITE.L01, CITE.L23],
          links: [
            { label: "Timeline · prison term", hash: TL("sh-bax-prison") },
            { label: "Letter 1 · old cellmate", hash: LT("l01") },
          ],
        },
        {
          id: "bax/riverman",
          place: "Riverman Inn (15 Riverpath)",
          label: "Lodging · room twelve",
          locator: "Letters 1 & 2 · Fifteen Riverpath Road",
          note: "Bax checks into Room 12 under desk clerk Mutazz, shops at Wal-Mart, and scouts the vacant Black place half a mile down Riverpath Road.",
          sources: [CITE.L01, CITE.L02],
          links: [
            { label: "Timeline · Riverman arrival", hash: TL("sh-riverman-arrival") },
            { label: "Letter 1 · ex-con voice", hash: LT("l01") },
          ],
        },
        {
          id: "bax/squat",
          place: "The Black House (1300 Riverpath)",
          label: "Squatting · expanding rooms",
          locator: "Letters 2–5 · Taking possession",
          note: "Bax breaks in through the side door, recovers a dropped triannulus, pulls an opal ring from a river catfish, and frees the talking fox Winkle from an attic cage.",
          sources: [CITE.L02, CITE.L03, CITE.L04, CITE.L05],
          links: [
            { label: "Timeline · squatting & deed", hash: TL("sh-squat-deed") },
            { label: "Timeline · triannulus & fish", hash: TL("sh-triannulus-fish") },
          ],
        },
        {
          id: "bax/naber-mower",
          place: "Old Mrs. Naber’s",
          label: "Neighbor · mower & wheelbarrow",
          locator: "Letters 2 & 5 · Next door on Riverpath",
          note: "Bax borrows a lawn mower and later a wheelbarrow from his nearly ninety-year-old neighbor, unaware she is Martha Murrey’s mortal twin sister.",
          sources: [CITE.L02, CITE.L05],
          links: [{ label: "Letter 2 · brother’s reply", hash: LT("l02") }],
        },
        {
          id: "bax/broad-street",
          place: "Broad Street (Pawnshop & Jewelers)",
          label: "Appraisal · shifting opal & coin",
          locator: "Letters 4, 5, 7 & 9 · Downtown errands",
          note: "Bax pawns his laptop, watches a jeweler see brass then fire opal in the catfish ring, resists pawning Ted’s wedding band, and pawns a Corinthian gold coin.",
          sources: [CITE.L04, CITE.L05, CITE.L07, CITE.L09],
          links: [
            { label: "Split testimony · laptop lie", hash: LT("split-laptop") },
            { label: "Timeline · helical stair & coins", hash: TL("sh-helical-coins") },
          ],
        },
        {
          id: "bax/martha-deed",
          place: "Martha Murrey’s & Star Paxton’s",
          label: "Deed · breakfast & Star’s death",
          locator: "Letters 2, 8 & 11 · Seven miles inland",
          note: "Martha hands Bax the Black House deed, treats his bruises after Ieuan’s beating, and hosts dinner the night Lupine kills neighbor Star Paxton outside.",
          sources: [CITE.L02, CITE.L08, CITE.L11],
          links: [
            { label: "Timeline · Star Paxton killing", hash: TL("sh-star-paxton") },
            { label: "Letter 11 · various women", hash: LT("l11") },
          ],
        },
        {
          id: "bax/lakeshore-lunch",
          place: "Lakeshore Inn (Brompton Lake)",
          label: "Lunch · Ted’s ring & GEAS",
          locator: "Letter 5 · First country drive",
          note: "Doris drives Bax south to Brompton Lake, identifies GEAS Inc. on the deed, and slips her late husband Ted’s wedding ring onto Bax’s finger.",
          sources: [CITE.L05],
          links: [
            { label: "Timeline · Lakeshore lunch", hash: TL("sh-lakeshore-winkle") },
            { label: "Letter 5 · shades of black", hash: LT("l05") },
          ],
        },
        {
          id: "bax/porch-garage",
          place: "The Black House (1300 Riverpath)",
          label: "Porch · leg, lover & garage",
          locator: "Letters 11–14 · Escalating wonders",
          note: "Bax dumps Star’s severed leg down the wooded river slope, hosts his shapeshifting lover over a cash-stuffed mattress, and watches Les torch open the three-bay garage.",
          sources: [CITE.L11, CITE.L12, CITE.L14],
          links: [
            { label: "Timeline · garage & limousine", hash: TL("sh-garage-limousine") },
            { label: "Letter 14 · ghost legend", hash: LT("l14") },
          ],
        },
        {
          id: "bax/country-hill",
          place: "Country Hill Real Estate",
          label: "Heir · Skotos tract disclosed",
          locator: "Letters 12 & 14 · Agency meetings",
          note: "Doris and broker Jim Hardaway reveal that Alexander Skotos left his three-by-half-mile river tract and cased antique pistols to a missing heir named Baxter Dunn.",
          sources: [CITE.L12, CITE.L14],
          links: [
            { label: "Timeline · Cathy & Hardaway", hash: TL("sh-cathy-hardaway") },
            { label: "Letter 12 · deal in prospect", hash: LT("l12") },
          ],
        },
        {
          id: "bax/port-saint-jude",
          place: "Port Saint Jude (116 Main)",
          label: "Coin shop · eleven miles downriver",
          locator: "Letter 18 · South-bank drive",
          note: "After paying Old Nick to sink a severed head, Bax rides eleven to twelve miles downriver with Doris to 116 Main, where the dealer rejects an uncanny gold coin.",
          sources: [CITE.L18],
          links: [{ label: "Letter 18 · Lupine", hash: LT("l18") }],
        },
        {
          id: "bax/strip-dilation",
          place: "Skotos Strip Riverbank",
          label: "North bank · dilated descent",
          locator: "Letter 18 · Route 37 pull-off",
          note: "Crossing the bridge upriver onto Route 37, Bax descends the half-mile oak slope through hours of stretched time, glimpsing Ted’s apparition and Lupine by the clear water.",
          sources: [CITE.L18],
          links: [
            { label: "Timeline · Strip & Lupine", hash: TL("sh-strip-lupine") },
            { label: "Letter 18 · faerie dilation", hash: LT("l18") },
          ],
        },
        {
          id: "bax/forest-window",
          place: "The Black House (1300 Riverpath)",
          label: "Portal · bedroom window forest",
          locator: "Letters 17 & 20 · Nick & Winker",
          note: "After evicting limping tramp Nick and finding Quorn chained upstairs, Bax wakes to Nick’s cooking and steps through his bedroom window into a primeval forest with Winker.",
          sources: [CITE.L17, CITE.L20],
          links: [
            { label: "Timeline · evicting Nick", hash: TL("sh-evict-nick") },
            { label: "Timeline · primeval forest portal", hash: TL("sh-forest-portal") },
          ],
        },
        {
          id: "bax/aaaa-autos",
          place: "AAAA Autos of the World",
          label: "Limousine · ten-mile lesson",
          locator: "Letter 20 · Restored AQ1313",
          note: "Mechanic Joe finishes restoring Zwart’s six-wheeled antique limousine under plate AQ1313 and coaches Bax through a ten-mile practice loop while its locked rear trunk rattles.",
          sources: [CITE.L20],
          links: [{ label: "Letter 20 · strange house", hash: LT("l20") }],
        },
        {
          id: "bax/trelawny",
          place: "Urban Trelawny (271 Wilson)",
          label: "Will reading · three proofs",
          locator: "Letters 21–23 · Wilson & Railway",
          note: "Bax drives AQ1313 solo to prove two doctorates and ambidexterity; George bursts in at the instant of Proof Three, strikes Kate Finn, and lands in jail.",
          sources: [CITE.L21, CITE.L22, CITE.L23],
          links: [
            { label: "Timeline · will & arrest", hash: TL("sh-will-arrest") },
            { label: "Split testimony · arrest accounts", hash: LT("split-arrest") },
          ],
        },
        {
          id: "bax/kiki-woods",
          place: "Narrowing Woods & Kiki’s Path",
          label: "Detour · horse, Kiki & double",
          locator: "Letter 23 · Signless country road",
          note: "Driving south from Trelawny’s with cased pistols, Bax encounters a white horse across warped distance, Kiki’s warning of t’other, and an armed roadside double of himself and Doris.",
          sources: [CITE.L23],
          links: [
            { label: "Timeline · warped Lakeshore drive", hash: TL("sh-warped-lakeshore") },
            { label: "Letter 23 · silver bullets", hash: LT("l23") },
          ],
        },
        {
          id: "bax/lakeshore-silver",
          place: "Lakeshore Inn (Brompton Lake)",
          label: "Booth · silver bullets & Quist",
          locator: "Letter 23 · Ten o’clock dinner",
          note: "Cathy Ruth extracts an exclusive and has jeweler Dick Quist confirm coin-silver bullets; Quist flees at Skotos’s name while Bax loads both flintlocks in the booth.",
          sources: [CITE.L23],
          links: [{ label: "Split testimony · Lakeshore night", hash: LT("split-lakeshore") }],
        },
        {
          id: "bax/ruined-church",
          place: "Ruinous Church & Cemetery",
          label: "Return one · Mary King",
          locator: "Letter 25 · Account to Orizia",
          note: "Writing exclusively to Madame Orizia, Bax claims the return road stalled opposite a ruinous church and graveyard where hitchhiker Mary King vanished into the weeds.",
          sources: [CITE.L25],
          links: [
            { label: "Timeline · split return accounts", hash: TL("sh-return-splits") },
            { label: "Letter 25 · hitchhiker tale", hash: LT("l25") },
          ],
        },
        {
          id: "bax/wolf-pack",
          place: "Wolf-Pack Road",
          label: "Return two · giant wolves",
          locator: "Letters 26, 27 & 36 · Account to Millie",
          note: "Writing to Millie and later George, Bax reports six giant wolves besieging AQ1313 on a narrow rutted track until a silver shot reverts one beast into a naked man.",
          sources: [CITE.L26, CITE.L27, CITE.L36],
          links: [
            { label: "Split testimony · four versions", hash: LT("split-lakeshore") },
            { label: "Letter 26 · Bax investigates", hash: LT("l26") },
          ],
        },
        {
          id: "bax/finn-lunch",
          place: "Eight Eleven Walnut (Finn House)",
          label: "Lunch · black powder clue",
          locator: "Letter 26 · Finn bungalow",
          note: "Over noon lunch with Kate and Biddy Finn, Bax learns Biddy once spotted Mr. Black buying black powder at All Sports alongside a stylish brunette.",
          sources: [CITE.L26],
          links: [{ label: "Letter 26 · Finn lunch", hash: LT("l26") }],
        },
        {
          id: "bax/garden-happiness",
          place: "Garden of Happiness",
          label: "Dinner · Zwart & Skotos linked",
          locator: "Letter 28 · With Doris & Jake",
          note: "Veteran realtor Jake Jacobs matches Zwart Black’s build, hair, and V-topped stick to Skotos’s closed-casket funeral before Toby and Winker phone with news of missing guests.",
          sources: [CITE.L28],
          links: [
            { label: "Timeline · Garden of Happiness", hash: TL("sh-garden-zwart") },
            { label: "Letter 28 · mourner inquiry", hash: LT("l28") },
          ],
        },
        {
          id: "bax/cellar-sword",
          place: "The Black House (1300 Riverpath)",
          label: "Cellar · Quorn & Fox Sword",
          locator: "Letter 31 · Midnight cavern rescue",
          note: "Bax descends through the laundry cavern, banishes dwarf Quorn by house-ownership command, receives Winker’s Fox Sword, and nearly draws it as George frees Nicholas outside.",
          sources: [CITE.L31],
          links: [
            { label: "Timeline · cellar & Nicholas", hash: TL("sh-cellar-nicholas") },
            { label: "Letter 31 · cellar escape", hash: LT("l31") },
          ],
        },
        {
          id: "bax/library-geas",
          place: "Public Library & Courthouse",
          label: "Records · GEAS officers",
          locator: "Letter 34 · Morning inquiry",
          note: "Before Millie’s delayed reply even arrives, Bax searches library databases and finds Martha Murrey, Z. Black, and Alexander Skotos listed as officers of GEAS Inc.",
          sources: [CITE.L34],
          links: [
            { label: "Timeline · GEAS & motherhood", hash: TL("sh-geas-motherhood") },
            { label: "Letter 34 · fox and wolf", hash: LT("l34") },
          ],
        },
        {
          id: "bax/naber-twin",
          place: "Old Mrs. Naber’s",
          label: "Kinship · Thelma Murray Naber",
          locator: "Letter 34 · Aged twin revealed",
          note: "Visiting Mrs. Naber by taxi, Bax learns her maiden name was Murray and that her identical twin sister Martha eloped decades ago without growing old.",
          sources: [CITE.L34],
          links: [{ label: "Timeline · Murray twins", hash: TL("sh-murray-twins") }],
        },
        {
          id: "bax/martha-mother",
          place: "Martha Murrey’s & Star Paxton’s",
          label: "Confession · biological mother",
          locator: "Letter 34 · Confrontation at agency",
          note: "Martha admits forging Mr. Black’s instructions, confirms Zwart Black was Skotos, and reveals she left infant twins Bax and George at an orphanage before bearing Emlyn and Ieuan.",
          sources: [CITE.L34],
          links: [
            { label: "Timeline · orphanage twins", hash: TL("sh-orphanage-twins") },
            { label: "Letter 34 · Martha’s confession", hash: LT("l34") },
          ],
        },
        {
          id: "bax/gun-range",
          place: "Gun Range Outside Town",
          label: "Practice · flintlock drills",
          locator: "Letters 35 & 39 · Preparing to duel",
          note: "Clearing clogged touchholes after shooting river bottles, Bax schedules practice at the rural firing range and asks Shell for close-quarters flintlock combat rules.",
          sources: [CITE.L35, CITE.L39],
          links: [
            { label: "Timeline · duel preparation", hash: TL("sh-duel-prep") },
            { label: "Letter 35 · pistol practice", hash: LT("l35") },
          ],
        },
        {
          id: "bax/diner-kate",
          place: "Medicine Man Diner",
          label: "Oracle · hiring Kate Finn",
          locator: "Letter 38 · After Moonless Japan",
          note: "Emerging near noon from Manjushri’s oracle behind the dragon screen, Bax hires off-duty Officer Kate Finn at the diner to join forces against George’s duel threat.",
          sources: [CITE.L38],
          links: [
            { label: "Timeline · Manjushri & Spire", hash: TL("sh-manjushri-spire") },
            { label: "Letter 38 · Manjushri", hash: LT("l38") },
          ],
        },
        {
          id: "bax/strip-battle",
          place: "Skotos Strip Riverbank",
          label: "Battle · Rivermen & unmasking",
          locator: "Letter 41 · North-bank showdown",
          note: "Driving Martha, Winkle, and Toby to the riverbank, Bax blazes the Fox Sword to summon three giant Rivermen against Lupine’s pack before Old Nick unmasks as Zwart Black.",
          sources: [CITE.L41],
          links: [
            { label: "Timeline · Riverman battle", hash: TL("sh-riverman-battle") },
            { label: "Letter 41 · the Riverman", hash: LT("l41") },
          ],
        },
        {
          id: "bax/vanished",
          place: "George & Millie’s City & Lake Home",
          label: "Vanished · contested Letter 44",
          locator: "Letters 44 & Compiler’s Note · Decade aftermath",
          note: "Letter 44 claims Bax remained in faerie, leaving him legally dead seven years later, yet the Fox Sword later vanishes from the locked lake-home cabinet alongside contested swap clues.",
          sources: [CITE.L44, CITE.COMPILER],
          links: [
            { label: "Timeline · Bax declared dead", hash: TL("sh-bax-dead") },
            { label: "Board · locker clue", hash: LT("swap-locker") },
          ],
        },
      ],
    }),

    // Route 2: Doris Rose Griffin (major, 13 stops)
    makeRoute({
      name: "Doris Rose Griffin",
      major: true,
      time: "Spring through summer · Letters 5–42",
      tint: "#2e6b72",
      note: "Follows real-estate broker and widow Doris Rose Griffin from Country Hill through Lakeshore Inn, the Skotos Strip, the warped road, her Minneapolis breakup, and her return after Ted’s apparition.",
      visits: [
        {
          id: "doris/country-hill",
          place: "Country Hill Real Estate",
          label: "Prospect · lunch note & tract",
          locator: "Letters 5 & 12 · Real-estate office",
          note: "Doris invites Bax to lunch to pry into the Black House deed, later uncovering his status as Alexander Skotos’s missing heir to the river tract.",
          sources: [CITE.L05, CITE.L12],
          links: [{ label: "Letter 5 · shades of black", hash: LT("l05") }],
        },
        {
          id: "doris/lakeshore-first",
          place: "Lakeshore Inn (Brompton Lake)",
          label: "Ring · giving Ted’s band",
          locator: "Letter 5 · First lake lunch",
          note: "Over a Lakeshore Hat Trick sandwich, Doris sees a cat’s-eye opal in Bax’s catfish ring and lends him her late husband Ted’s wedding ring.",
          sources: [CITE.L05],
          links: [{ label: "Timeline · Lakeshore & Winkle", hash: TL("sh-lakeshore-winkle") }],
        },
        {
          id: "doris/hilton-steak",
          place: "Medicine Man Hilton",
          label: "Dinner · nurse killing & legend",
          locator: "Letter 14 · Steak dinner with Bax",
          note: "After Hardaway briefs Bax on the Skotos Strip, Doris dines at the Hilton, where talk turns to the hospital nurse’s murder and Nicholas the Butler’s Halloween legend.",
          sources: [CITE.L14],
          links: [{ label: "Timeline · garage & limousine", hash: TL("sh-garage-limousine") }],
        },
        {
          id: "doris/port-saint-jude",
          place: "Port Saint Jude (116 Main)",
          label: "Drive · coin shop rejection",
          locator: "Letter 18 · Downriver errand",
          note: "Doris drives Bax along the marshy south bank to Port Saint Jude’s coin shop before crossing the river bridge onto Route 37.",
          sources: [CITE.L18],
          links: [{ label: "Letter 18 · Lupine", hash: LT("l18") }],
        },
        {
          id: "doris/strip-pulloff",
          place: "Skotos Strip Riverbank",
          label: "Impostor · Lupine takes her seat",
          locator: "Letter 18 · Route 37 pull-off",
          note: "Waiting in her parked car along Route 37, Doris is impersonated by shapeshifted Lupine before the real Doris later confirms Ted’s photo matches Bax’s apparition.",
          sources: [CITE.L18],
          links: [{ label: "Timeline · Strip & Lupine", hash: TL("sh-strip-lupine") }],
        },
        {
          id: "doris/trelawny-will",
          place: "Urban Trelawny (271 Wilson)",
          label: "Witness · George’s arrest",
          locator: "Letters 22 & 23 · Third-floor office",
          note: "Doris accompanies Bax at Trelawny’s office, fetches ice for bruised Kate Finn after George’s arrest, and sits in for the will reading.",
          sources: [CITE.L22, CITE.L23],
          links: [{ label: "Timeline · will & arrest", hash: TL("sh-will-arrest") }],
        },
        {
          id: "doris/kiki-road",
          place: "Narrowing Woods & Kiki’s Path",
          label: "Double · silent dread on road",
          locator: "Letter 23 · Narrowing track",
          note: "Riding in AQ1313 down the signless woods road, Doris stays frozen beside Bax as Kiki warns them and an armed double stares back from the trees.",
          sources: [CITE.L23],
          links: [{ label: "Timeline · warped Lakeshore", hash: TL("sh-warped-lakeshore") }],
        },
        {
          id: "doris/lakeshore-night",
          place: "Lakeshore Inn (Brompton Lake)",
          label: "Booth · Quist’s silver test",
          locator: "Letter 23 · Late supper",
          note: "At Lakeshore Inn, Doris watches Dick Quist bolt at Skotos’s name and silently disapproves when Bax offers to protect the arresting officers against George.",
          sources: [CITE.L23],
          links: [{ label: "Letter 23 · silver bullets", hash: LT("l23") }],
        },
        {
          id: "doris/wolf-road",
          place: "Wolf-Pack Road",
          label: "Ambush · wolves in headlights",
          locator: "Letter 26 · Rutted return",
          note: "On the dark return from Brompton Lake, Doris shares the antique cab as six huge wolves block the track and Bax fires a coin-silver load.",
          sources: [CITE.L26],
          links: [{ label: "Split testimony · Lakeshore night", hash: LT("split-lakeshore") }],
        },
        {
          id: "doris/garden",
          place: "Garden of Happiness",
          label: "Clue · folded mourner name",
          locator: "Letters 28 & 34 · Dinner with Jake",
          note: "Dining with Bax and Jake Jacobs, Doris receives Bax’s folded guess of Skotos’s female mourner and confirms Martha Murrey’s presence the next morning.",
          sources: [CITE.L28, CITE.L34],
          links: [{ label: "Timeline · Garden of Happiness", hash: TL("sh-garden-zwart") }],
        },
        {
          id: "doris/black-house-rescue",
          place: "The Black House (1300 Riverpath)",
          label: "Lawn · rushing Cathy out",
          locator: "Letter 31 · Post-cellar flight",
          note: "Arriving after the cellar ordeal, Doris drives injured Cathy Ruth straight across the dark front lawn while George unstraps the limousine trunk.",
          sources: [CITE.L31],
          links: [{ label: "Timeline · cellar & Nicholas", hash: TL("sh-cellar-nicholas") }],
        },
        {
          id: "doris/hospital-er",
          place: "Hospital Parking Lot",
          label: "Emergency · delivering Cathy",
          locator: "Letter 31 · Late-night ward",
          note: "Doris delivers Cathy Ruth to the hospital emergency room after Quorn’s assault, leaving Bax alone on the driveway with his brother.",
          sources: [CITE.L31],
          links: [{ label: "Letter 31 · cellar escape", hash: LT("l31") }],
        },
        {
          id: "doris/country-hill-quit",
          place: "Country Hill Real Estate",
          label: "Breakup · Minneapolis plan",
          locator: "Letters 40 & 42 · Dear John reversed",
          note: "Doris quits Country Hill to move to Minneapolis in a blunt breakup letter, then reverses course when Ted’s weeping apparition leaves a damp monogrammed handkerchief.",
          sources: [CITE.L40, CITE.L42],
          links: [{ label: "Letter 40 · breakup note", hash: LT("l40") }],
        },
        {
          id: "doris/black-house-hunt",
          place: "The Black House (1300 Riverpath)",
          label: "Hunt · trapping Nicholas",
          locator: "Letters 41 & 42 · Simultaneous capture",
          note: "Armed by the butler, Doris joins George and Orizia to corner Nicholas indoors and lends Nicholas her phone to call Bax during the riverbank battle.",
          sources: [CITE.L41, CITE.L42],
          links: [
            { label: "Timeline · Nicholas capture", hash: TL("sh-nicholas-capture") },
            { label: "Split testimony · vampire hunt", hash: LT("split-vampire") },
          ],
        },
        {
          id: "doris/hilton-supper",
          place: "Medicine Man Hilton",
          label: "Postscript · hotel dinner",
          locator: "Letter 42 · Evening with Orizia",
          note: "After the trunk is locked shut, Doris dines with Orizia at the Hilton and adds the postscript proving Orizia did not subdue Nicholas alone.",
          sources: [CITE.L42],
          links: [{ label: "Letter 42 · terrible mistake", hash: LT("l42") }],
        },
      ],
    }),

    // Route 3: George J. Dunn (major, 10 stops)
    makeRoute({
      name: "George J. Dunn",
      major: true,
      time: "Summer through decade aftermath · Letters 16–45",
      tint: "#48598a",
      note: "Charts twin brother George from shredding Bax’s letters at home to his arrest at 271 Wilson, releasing Nicholas, challenging Bax to a duel, helping trap the vampire, and the disputed Letter 44 return.",
      visits: [
        {
          id: "george/home-shred",
          place: "George & Millie’s City & Lake Home",
          label: "Departure · shredded letters",
          locator: "Letters 16 & 22 · Planned intervention",
          note: "After shredding Bax’s letters into garbage that Millie secretly tapes together, George flies to Medicine Man intending to commit or jail his twin.",
          sources: [CITE.L16, CITE.L22],
          links: [
            { label: "Timeline · Millie’s taped letters", hash: TL("sh-millie-tapes") },
            { label: "Board · Millie donor archive", hash: LT("donor-millie") },
          ],
        },
        {
          id: "george/black-house-nick",
          place: "The Black House (1300 Riverpath)",
          label: "Redirect · Old Nick’s timing",
          locator: "Letter 22 · Engineered arrival",
          note: "Reaching 1300 Riverpath Road while Bax is out, George is deliberately sent to Trelawny’s office by Old Nick at the exact instant of Proof Three.",
          sources: [CITE.L22],
          links: [{ label: "Letter 22 · will standoff", hash: LT("l22") }],
        },
        {
          id: "george/trelawny-arrest",
          place: "Urban Trelawny (271 Wilson)",
          label: "Assault · striking Officer Finn",
          locator: "Letters 21 & 22 · Proof Three",
          note: "Bursting into Trelawny’s office as identical-twin proof, George is bluffed with a flintless pistol, strikes Officer Kate Finn, and is arrested on the spot.",
          sources: [CITE.L21, CITE.L22],
          links: [
            { label: "Timeline · will & arrest", hash: TL("sh-will-arrest") },
            { label: "Split testimony · arrest clash", hash: LT("split-arrest") },
          ],
        },
        {
          id: "george/jail-first",
          place: "Police HQ & Jail",
          label: "Custody · local lockup",
          locator: "Letters 22, 23 & 30 · First incarceration",
          note: "Booked for assaulting an officer, George sits in the Medicine Man jail until Millie arranges bail confining him to town limits.",
          sources: [CITE.L22, CITE.L23, CITE.L30],
          links: [{ label: "Letter 30 · Freedom", hash: LT("l30") }],
        },
        {
          id: "george/hilton-bail",
          place: "Medicine Man Hilton",
          label: "Bail · mistaken in lobby",
          locator: "Letters 30 & 33 · Town confinement",
          note: "Confined on bail at the Hilton, angry George is mistaken for Bax in the lobby by Orizia Pogach before he slips out toward Riverpath Road.",
          sources: [CITE.L30, CITE.L33],
          links: [
            { label: "Timeline · Millie’s photo & call", hash: TL("sh-millie-photo") },
            { label: "Letter 33 · home front", hash: LT("l33") },
          ],
        },
        {
          id: "george/trunk-release",
          place: "The Black House (1300 Riverpath)",
          label: "Trunk · freeing Nicholas & duel",
          locator: "Letters 31, 36 & 37 · Vanishing indoors",
          note: "George unstraps AQ1313’s trunk, chases freed skeletal Nicholas inside, visits an ageless gold realm with an unnamed girl, and leaves a mutual-will duel challenge.",
          sources: [CITE.L31, CITE.L36, CITE.L37],
          links: [
            { label: "Timeline · cellar & Nicholas", hash: TL("sh-cellar-nicholas") },
            { label: "Timeline · George’s challenge", hash: TL("sh-george-challenge") },
          ],
        },
        {
          id: "george/jail-rearrest",
          place: "Police HQ & Jail",
          label: "Bail jump · street rearrest",
          locator: "Letter 38 · Sergeant Eastman",
          note: "After Kate Finn verifies that George skipped Tuesday bail, Sergeant Eastman arrests him on a town street and returns him to jail.",
          sources: [CITE.L38],
          links: [{ label: "Timeline · Manjushri & Spire", hash: TL("sh-manjushri-spire") }],
        },
        {
          id: "george/trap-nicholas",
          place: "The Black House (1300 Riverpath)",
          label: "Capture · strapping the trunk",
          locator: "Letters 41 & 42 · Vampire hunt",
          note: "Released again, George helps Zwart, Doris, and Orizia corner Nicholas inside the Black House and straps the trunk shut while Bax battles Lupine miles away.",
          sources: [CITE.L41, CITE.L42],
          links: [
            { label: "Timeline · Nicholas capture", hash: TL("sh-nicholas-capture") },
            { label: "Split testimony · vampire hunt", hash: LT("split-vampire") },
          ],
        },
        {
          id: "george/courthouse-library",
          place: "Public Library & Courthouse",
          label: "Plea · thirty days reading",
          locator: "Letter 44 · Contested scholar voice",
          note: "Pleading guilty with Officer Finn’s mercy plea, the Letter 44 writer spends thirty days reading Dickens, Grimm, and Mopsa while holding Bax’s power of attorney.",
          sources: [CITE.L44],
          links: [
            { label: "Timeline · Letter 44 home", hash: TL("sh-letter44-home") },
            { label: "Board · literary voice clue", hash: LT("swap-voice") },
          ],
        },
        {
          id: "george/lake-vanish",
          place: "George & Millie’s City & Lake Home",
          label: "Aftermath · vanished two years prior",
          locator: "Letters 44 & Compiler’s Note · Empty locker",
          note: "Resigning his corporate post, the writer keeps Winkle and the Fox Sword at the summer lake home before vanishing two years prior to the Compiler’s Note.",
          sources: [CITE.L44, CITE.COMPILER],
          links: [
            { label: "Timeline · George vanished", hash: TL("sh-george-vanished") },
            { label: "Board · resignation clue", hash: LT("swap-resign") },
          ],
        },
      ],
    }),

    // Route 4: Zwart Black (Skotos / Old Nick) (major, 5 stops)
    makeRoute({
      name: "Zwart Black (Skotos / Old Nick)",
      major: true,
      time: "Fifteen years prior through Letter 41",
      tint: "#7a5328",
      note: "Unifies the master sorcerer’s three Valley masks: Zwart Black of the Black House, Alexander Skotos assembling the north-bank Strip, and limping butler Old Nick unmasked beside the river.",
      visits: [
        {
          id: "zwart/black-house-origin",
          place: "The Black House (1300 Riverpath)",
          label: "Builder · house & homunculus",
          locator: "Letters 28, 34 & 36 · Older than town",
          note: "Zwart Black occupies the growing house older than Medicine Man, elopes to faerie with Martha Murrey, and grows the butler homunculus Nicholas in his trough.",
          sources: [CITE.L28, CITE.L34, CITE.L36],
          links: [
            { label: "Timeline · Martha elopes", hash: TL("sh-martha-elopes") },
            { label: "Timeline · GEAS officers", hash: TL("sh-geas-motherhood") },
          ],
        },
        {
          id: "zwart/gun-range",
          place: "Gun Range Outside Town",
          label: "Skotos · meeting Jim Hardaway",
          locator: "Letters 14 & 28 · Fifteen years prior",
          note: "Using the alias Alexander Skotos with a V-topped shooting stick, Zwart befriends broker Jim Hardaway at the rural range and buys black powder at All Sports.",
          sources: [CITE.L14, CITE.L26, CITE.L28],
          links: [{ label: "Timeline · Skotos Strip assembled", hash: TL("sh-skotos-strip-assembled") }],
        },
        {
          id: "zwart/strip-assemble",
          place: "Skotos Strip Riverbank",
          label: "Estate · nine hundred sixty acres",
          locator: "Letters 14, 28 & 36 · Ten-year disguise",
          note: "Living over a decade in town as Skotos, Zwart assembles the three-by-half-mile oak tract, stages a closed-casket death overseas, and attends his own funeral as Zwart Black.",
          sources: [CITE.L14, CITE.L28, CITE.L36],
          links: [{ label: "Timeline · Skotos funeral", hash: TL("sh-skotos-funeral") }],
        },
        {
          id: "zwart/old-nick-infiltrate",
          place: "The Black House (1300 Riverpath)",
          label: "Old Nick · crutch & false cover",
          locator: "Letters 17, 18, 20, 36 & 42 · Limping butler",
          note: "Disguised on a rag-padded crutch, Zwart refurnishes the house, tells Bax a false trough-origin cover story, engineers Proof Three, and locks Nicholas back into the trunk.",
          sources: [CITE.L17, CITE.L18, CITE.L20, CITE.L36, CITE.L42],
          links: [
            { label: "Timeline · evicting Nick", hash: TL("sh-evict-nick") },
            { label: "Timeline · Nicholas capture", hash: TL("sh-nicholas-capture") },
          ],
        },
        {
          id: "zwart/strip-unmasked",
          place: "Skotos Strip Riverbank",
          label: "Unmasked · gold-headed staff",
          locator: "Letter 41 · Reunion with Martha",
          note: "Striding up without a limp beside his gold-headed staff, Old Nick drops his disguise as Zwart Black, reunites with Martha, and urges Bax to remain in town awhile.",
          sources: [CITE.L41],
          links: [
            { label: "Timeline · Riverman battle", hash: TL("sh-riverman-battle") },
            { label: "Board · Martha’s plea", hash: LT("swap-martha") },
          ],
        },
      ],
    }),

    // Route 5: Lupine (Hound of Horror) (8 stops)
    makeRoute({
      name: "Lupine (Hound of Horror)",
      time: "Summer killings through riverbank defeat · Letters 11–41",
      tint: "#6d3b66",
      note: "Maps the female werewolf accidentally summoned by Emlyn’s triannulus across her killings at Star Paxton’s and the hospital, her disguise on Route 37, the Brompton pack raid, and her defeat.",
      visits: [
        {
          id: "lupine/star-paxton",
          place: "Martha Murrey’s & Star Paxton’s",
          label: "First kill · Star Paxton’s lawn",
          locator: "Letters 11 & 12 · Next door to Martha",
          note: "Summoned when Emlyn mistakes wolf for fox on the triannulus, the werewolf tears Star Paxton’s leg off next door while Bax dines inside Martha’s house.",
          sources: [CITE.L11, CITE.L12, CITE.L22],
          links: [{ label: "Timeline · Star Paxton killing", hash: TL("sh-star-paxton") }],
        },
        {
          id: "lupine/porch-leg",
          place: "The Black House (1300 Riverpath)",
          label: "Trophy · severed leg on porch",
          locator: "Letter 11 · Midnight delivery",
          note: "Seconds after Officer Finn drops Bax off, Star Paxton’s severed leg lies on the front porch, forcing Bax to haul it down the whispering slope into the river.",
          sources: [CITE.L11],
          links: [{ label: "Letter 11 · various women", hash: LT("l11") }],
        },
        {
          id: "lupine/hospital-lot",
          place: "Hospital Parking Lot",
          label: "Second kill · hospital nurse",
          locator: "Letter 14 · Hound of Horror",
          note: "Local papers report the Hound of Horror’s second victim, a nurse killed in the hospital parking lot before the third victim’s head reaches Riverpath Road.",
          sources: [CITE.L14, CITE.L18],
          links: [{ label: "Letter 14 · ghost legend", hash: LT("l14") }],
        },
        {
          id: "lupine/edison-box",
          place: "The Black House (1300 Riverpath)",
          label: "Trophy · head by power box",
          locator: "Letter 18 · Broken Conjoined Edison lock",
          note: "A severed woman’s head is found near the broken rear electrical box, which Bax pays Old Nick forty dollars to weight and sink in the river.",
          sources: [CITE.L18],
          links: [{ label: "Letter 18 · Lupine", hash: LT("l18") }],
        },
        {
          id: "lupine/strip-disguise",
          place: "Skotos Strip Riverbank",
          label: "Glamour · riding as Doris",
          locator: "Letter 18 · North-bank ambush",
          note: "Bax finds Lupine beside a crawling leg on the riverbank; she then masquerades as Doris inside the parked car on Route 37 before vanishing on the highway.",
          sources: [CITE.L18],
          links: [{ label: "Timeline · Strip & Lupine", hash: TL("sh-strip-lupine") }],
        },
        {
          id: "lupine/black-house-visit",
          place: "The Black House (1300 Riverpath)",
          label: "Parley · brought by Emlyn",
          locator: "Letter 26 · Morning living room",
          note: "The morning after the Brompton Lake wolf attack, Emlyn leads Lupine indoors to introduce her, though Bax later downplays her as a mere psychotic to Millie.",
          sources: [CITE.L26],
          links: [{ label: "Letter 26 · Bax investigates", hash: LT("l26") }],
        },
        {
          id: "lupine/wolf-pack-raid",
          place: "Wolf-Pack Road",
          label: "Pack · surrounding AQ1313",
          locator: "Letters 26 & 36 · Six giant wolves",
          note: "Lupine’s pack blocks the narrow rutted road south of Brompton Lake, losing one beast that reverts to a writhing naked man when shot with coin silver.",
          sources: [CITE.L26, CITE.L36],
          links: [{ label: "Timeline · split return accounts", hash: TL("sh-return-splits") }],
        },
        {
          id: "lupine/strip-defeat",
          place: "Skotos Strip Riverbank",
          label: "Defeat · burned wolf-skin",
          locator: "Letter 41 · Soul-quest pledge",
          note: "Ambushed by the Rivermen and judo-thrown by Winker, Lupine loses her burned wolf-skin with a broken arm, prompting Emlyn and Ieuan to seek her pledged soul.",
          sources: [CITE.L41],
          links: [{ label: "Timeline · Riverman battle", hash: TL("sh-riverman-battle") }],
        },
      ],
    }),

    // Route 6: Officer Kate Finn (7 stops)
    makeRoute({
      name: "Officer Kate Finn",
      time: "Summer patrol & off-duty alliance · Letters 11–38",
      tint: "#3e7850",
      note: "Follows twenty-four-year-old Medicine Man police officer Kate Finn from Star Paxton’s homicide and George’s arrest at 271 Wilson to Biddy’s testimony and her off-duty attic tour.",
      visits: [
        {
          id: "kate/star-scene",
          place: "Martha Murrey’s & Star Paxton’s",
          label: "Patrol · Star Paxton homicide",
          locator: "Letter 11 · First encounter",
          note: "Responding to the mangled murder scene next door to Martha’s house, Officer Kate Finn questions Bax and offers him a cruiser ride home.",
          sources: [CITE.L11],
          links: [{ label: "Timeline · Star Paxton killing", hash: TL("sh-star-paxton") }],
        },
        {
          id: "kate/black-house-dropoff",
          place: "The Black House (1300 Riverpath)",
          label: "Drop-off · lights snap dark",
          locator: "Letter 11 · Driveway arrival",
          note: "As Kate pulls up to 1300 Riverpath Road, the house lights blink out simultaneously, seconds before Bax finds Star’s leg on his porch.",
          sources: [CITE.L11],
          links: [{ label: "Letter 11 · various women", hash: LT("l11") }],
        },
        {
          id: "kate/trelawny-struck",
          place: "Urban Trelawny (271 Wilson)",
          label: "Arrest · struck by George",
          locator: "Letter 22 · With Dominick Perrotta",
          note: "Dispatched to 271 Wilson with partner Dominick Perrotta, Kate takes a blow from George Dunn and arrests him while spotting a days-old bruise on his cheek.",
          sources: [CITE.L22],
          links: [{ label: "Timeline · will & arrest", hash: TL("sh-will-arrest") }],
        },
        {
          id: "kate/police-hq",
          place: "Police HQ & Jail",
          label: "Booking · bail jump logged",
          locator: "Letters 22 & 38 · Precinct desk",
          note: "Kate books George at police headquarters and weeks later checks the warrant roster to find he jumped Tuesday bail, triggering his rearrest.",
          sources: [CITE.L22, CITE.L38],
          links: [{ label: "Letter 22 · will standoff", hash: LT("l22") }],
        },
        {
          id: "kate/eight-eleven-walnut",
          place: "Eight Eleven Walnut (Finn House)",
          label: "Home · Biddy’s testimony",
          locator: "Letter 26 · Noon lunch",
          note: "Kate hosts Bax at her mother Biddy’s bungalow, where Biddy recalls Mr. Black buying black powder at All Sports with a well-dressed brunette.",
          sources: [CITE.L26],
          links: [{ label: "Letter 26 · Bax investigates", hash: LT("l26") }],
        },
        {
          id: "kate/diner-alliance",
          place: "Medicine Man Diner",
          label: "Alliance · hired off-duty",
          locator: "Letter 38 · Two-hundred-dollar fee",
          note: "Sought out by Bax on Manjushri’s counsel, Kate accepts two hundred dollars off-duty to guard him and checks George’s jumped-bail warrant.",
          sources: [CITE.L38],
          links: [{ label: "Timeline · Manjushri & Spire", hash: TL("sh-manjushri-spire") }],
        },
        {
          id: "kate/black-house-tour",
          place: "The Black House (1300 Riverpath)",
          label: "Attic tour · Goldwurm’s Spire",
          locator: "Letter 38 · Forty impossible rooms",
          note: "Walking through forty sunlit interior chambers that should not fit the footprint, Kate peers through the attic dormer and spots distant Goldwurm’s Spire.",
          sources: [CITE.L38],
          links: [{ label: "Letter 38 · Manjushri", hash: LT("l38") }],
        },
      ],
    }),

    // Route 7: Cathy Ruth (4 stops)
    makeRoute({
      name: "Cathy Ruth (Sentinel)",
      time: "Press beat to cellar rescue · Letters 12–31",
      tint: "#2e7b7e",
      note: "Traces Medicine Man Sentinel reporter Cathy Ruth from Bax’s downtown coercion through her Lakeshore extortion, Dick Quist’s silver-bullet test, and Quorn’s candlelit cellar.",
      visits: [
        {
          id: "cathy/broad-street-beat",
          place: "Broad Street (Pawnshop & Jewelers)",
          label: "Press beat · coerced story",
          locator: "Letter 12 · Sentinel interview",
          note: "Cornering Bax about the Star Paxton leg rumors, Sentinel reporter Cathy Ruth is intimidated into printing Bax’s crafted version before regrouping for a scoop.",
          sources: [CITE.L12],
          links: [{ label: "Letter 12 · big deal in prospect", hash: LT("l12") }],
        },
        {
          id: "cathy/lakeshore-note",
          place: "Lakeshore Inn (Brompton Lake)",
          label: "Scoop · unsigned Skotos note",
          locator: "Letter 23 · Dining-room extortion",
          note: "Cathy confronts Bax at Lakeshore Inn for an exclusive, pulls an unsigned note from the pistol case, and brings Dick Quist to confirm the coin-silver bullets.",
          sources: [CITE.L23],
          links: [{ label: "Timeline · warped Lakeshore", hash: TL("sh-warped-lakeshore") }],
        },
        {
          id: "cathy/black-house-cellar",
          place: "The Black House (1300 Riverpath)",
          label: "Cellar · assaulted by Quorn",
          locator: "Letters 26, 28 & 31 · Midnight tour",
          note: "Returning Skotos’s note for a midnight tour of 1300 Riverpath, Cathy vanishes downstairs and suffers an assault by Quorn before Bax expels the dwarf.",
          sources: [CITE.L26, CITE.L28, CITE.L31],
          links: [{ label: "Timeline · cellar & Nicholas", hash: TL("sh-cellar-nicholas") }],
        },
        {
          id: "cathy/hospital-ward",
          place: "Hospital Parking Lot",
          label: "Treatment · emergency ward",
          locator: "Letter 31 · Driven by Doris",
          note: "Shaken and battered after the candlelit cavern rescue, Cathy is driven across the front lawn by Doris straight to the Medicine Man emergency room.",
          sources: [CITE.L31],
          links: [{ label: "Letter 31 · cellar escape", hash: LT("l31") }],
        },
      ],
    }),

    // Route 8: Madame Orizia Pogach (6 stops)
    makeRoute({
      name: "Madame Orizia Pogach",
      time: "Late summer consultancy · Letters 19–43",
      tint: "#946b2d",
      note: "Traces psychic Mrs. O. Pogach’s paid visit from over a hundred miles away, mixing genuine trance sight with Quorn’s cellar terror and a padded $4,387.76 solo-credit bill.",
      visits: [
        {
          id: "orizia/airport",
          place: "Medicine Man Airport",
          label: "Flight · over one hundred miles",
          locator: "Letters 19 & 29 · Arriving in town",
          note: "After diagnosing the Black House as an occult node and visiting Bax astrally in the primeval forest, Mrs. O. Pogach flies in for a hefty travel fee.",
          sources: [CITE.L19, CITE.L20, CITE.L29],
          links: [{ label: "Letter 29 · help on the way", hash: LT("l29") }],
        },
        {
          id: "orizia/hilton-lobby",
          place: "Medicine Man Hilton",
          label: "Lobby · twin sighting",
          locator: "Letters 29 & 33 · Genuine trance sight",
          note: "Checked into the Hilton, Orizia encounters angry George in the lobby and mistakes him for Bax, corroborating her genuine sight despite her padded fees.",
          sources: [CITE.L29, CITE.L33],
          links: [
            { label: "Timeline · Millie’s photo & call", hash: TL("sh-millie-photo") },
            { label: "Board · Orizia donor archive", hash: LT("donor-orizia") },
          ],
        },
        {
          id: "orizia/black-house-cellar",
          place: "The Black House (1300 Riverpath)",
          label: "Cavern · rescued from Quorn",
          locator: "Letter 31 · Midnight descent",
          note: "Venturing into the subterranean cavern alongside Cathy Ruth, Orizia is rescued when Bax invokes house ownership to banish Quorn.",
          sources: [CITE.L31],
          links: [{ label: "Timeline · cellar & Nicholas", hash: TL("sh-cellar-nicholas") }],
        },
        {
          id: "orizia/hilton-warning",
          place: "Medicine Man Hilton",
          label: "Call · urging Bax to flee",
          locator: "Letter 33 · Midday phone report",
          note: "Back in her hotel room, Orizia phones Millie to describe the hostile twin in the lobby and begs her to warn Bax away from the house.",
          sources: [CITE.L33],
          links: [{ label: "Letter 33 · home front", hash: LT("l33") }],
        },
        {
          id: "orizia/black-house-capture",
          place: "The Black House (1300 Riverpath)",
          label: "Joint hunt · vampire re-locked",
          locator: "Letters 42 & 43 · Refuted boast",
          note: "Alongside Nick, George, and Doris, Orizia helps corner Nicholas back inside the trunk, yet later bills Bax claiming solo credit and denying all house magic.",
          sources: [CITE.L42, CITE.L43],
          links: [{ label: "Split testimony · vampire hunt", hash: LT("split-vampire") }],
        },
        {
          id: "orizia/hilton-bill",
          place: "Medicine Man Hilton",
          label: "Departure · four-thousand-dollar bill",
          locator: "Letters 42 & 43 · Final report",
          note: "After dining with Doris at the hotel, Orizia flies home advising a museum shipment for the creature and sending a bill for 4,387.76 dollars.",
          sources: [CITE.L42, CITE.L43],
          links: [{ label: "Letter 43 · final report", hash: LT("l43") }],
        },
      ],
    }),

    // Route 9: Nicholas the Butler (3 stops)
    makeRoute({
      name: "Nicholas the Butler",
      time: "Freed from trunk & recaptured · Letters 31–42",
      tint: "#584b6e",
      note: "Keeps the trough-grown vampire homunculus strictly separate from Zwart Black (Old Nick), tracking his escape from the limousine trunk, downriver raid, and recapture.",
      visits: [
        {
          id: "nicholas/trunk-escape",
          place: "The Black House (1300 Riverpath)",
          label: "Escape · unstrapped by George",
          locator: "Letter 31 · Driveway limousine",
          note: "Freed when angry George unstraps the scratching rear luggage trunk on the antique limousine, skeletal Nicholas bolts indoors and eludes pursuit.",
          sources: [CITE.L31],
          links: [{ label: "Letter 31 · got out", hash: LT("l31") }],
        },
        {
          id: "nicholas/downriver-raid",
          place: "House Two Miles Downriver",
          label: "Raid · two poor families",
          locator: "Letter 41 · Sentinel report",
          note: "Distinct from Old Nick, the freed butler homunculus raids two poor families living two miles downriver along the marshy south-bank corridor.",
          sources: [CITE.L41],
          links: [{ label: "Letter 41 · the Riverman", hash: LT("l41") }],
        },
        {
          id: "nicholas/black-house-trunk",
          place: "The Black House (1300 Riverpath)",
          label: "Recaptured · mid-battle call",
          locator: "Letters 41–42 · Locked again",
          note: "Cornered by Zwart, George, Doris, and Orizia, Nicholas surrenders for a cell phone and dials Bax from the strapped trunk during the riverbank battle.",
          sources: [CITE.L41, CITE.L42],
          links: [{ label: "Timeline · Nicholas capture", hash: TL("sh-nicholas-capture") }],
        },
      ],
    }),
  ];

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
    title: TITLE,
    series: TITLE,
    limits: curly(
      "Follows all regional itineraries across the forty-four letters and Compiler’s Note. Textual distances anchor Medicine Man, the Black House, Martha Murrey’s, Port Saint Jude, and the north-bank Skotos Strip; warped Brompton tracks and off-map approaches appear as estimates, with breaks marking unexplained crossings."
    ),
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
    name: SHEET_NAME,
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
    name: SHEET_NAME,
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    layout: "dense",
    preview: [75, 195, 1245, 710],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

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
