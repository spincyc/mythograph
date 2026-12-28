// Pure visual cartographic renderer for Sheet 1: urth (land chart).
// Holds ONLY coastline/terrain geometry, visual coordinates, route tints, passage curves,
// zoom thresholds, astronomical/cartographic chrome, and region boxes.
// All literary prose, place metadata, connections, itineraries, visits, and citations
// load strictly from sources/solar-cycle/ via tools/generators/solar-cycle/common.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { weigh, tidy } = require("../../kit/write");
const { shape, line, group } = require("../../kit/shapes");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  sheetBooks,
  shortLabel,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "urth";
const { say } = sheetWords(getGroup(), SHEET_ID);

// ── 1. Sculpted Southern-Hemisphere Coastlines, Lakes, Relief, Rivers & Biomes ─
// South-America-echoing deep-future continent (climate: "south"):
// icy subpolar Glacies & southern fiords at bottom, equatorial jungle & Ascia at top,
// sweeping western ocean & wide Gyoll estuary on the left, Andean-echoing eastern cordillera on the right.
const URTH_MAINLAND = [
  [1440, -40], [492, -40], [498, 12], [526, 46], [568, 72], [552, 108], [508, 134],
  [482, 174], [508, 212], [478, 252], [456, 296], [474, 344], [452, 392], [478, 434],
  [512, 462], [488, 504], [462, 550], [486, 594], [520, 628], [496, 672], [462, 718],
  [446, 766], [462, 812], [492, 842], [526, 824], [522, 776], [546, 744], [596, 742],
  [626, 764], [622, 804], [596, 836], [574, 864], [618, 854], [660, 880], [708, 892],
  [754, 868], [794, 884], [834, 856], [866, 822], [908, 828], [944, 796], [984, 774],
  [1036, 788], [1082, 760], [1114, 722], [1166, 734], [1208, 700], [1234, 654],
  [1274, 624], [1252, 582], [1286, 540], [1328, 512], [1306, 466], [1346, 422],
  [1368, 374], [1332, 334], [1364, 290], [1342, 244], [1376, 196], [1348, 152],
  [1378, 104], [1362, 54], [1406, 16], [1440, -10],
];

// Sculpted alluvial island in the wide Gyoll delta estuary (clear water channel on every side)
const DELTA_ISLET_LITI = [
  [562, 778], [580, 770], [596, 782], [592, 802], [574, 810], [556, 798], [552, 786],
];

// Subpolar southern archipelago with carved fiords (Glacies lies farthest east)
const GLACIES_WEST = [
  [844, 894], [864, 874], [894, 878], [916, 892], [902, 912], [876, 906],
  [860, 922], [838, 912],
];
const GLACIES_MID = [
  [952, 882], [984, 862], [1024, 868], [1052, 886], [1038, 910], [1006, 900],
  [986, 924], [954, 914], [942, 896],
];
const GLACIES_EAST = [
  [1088, 876], [1128, 852], [1174, 856], [1216, 870], [1244, 892], [1222, 920],
  [1184, 908], [1152, 930], [1112, 918], [1082, 896],
];

// Far-overseas Xanthic outer isles along the southeastern margin
const XANTHIC_NORTH = [
  [1294, 666], [1324, 648], [1358, 656], [1376, 680], [1360, 706], [1330, 696],
  [1306, 710], [1286, 690],
];
const XANTHIC_SOUTH = [
  [1298, 808], [1334, 788], [1370, 802], [1380, 834], [1356, 856], [1326, 844],
  [1296, 854], [1284, 830],
];

// Newly uplifted green crescent coast of reborn Ushas in the southwestern oceanic frame
const USHAS_STRAND = [
  [60, 742], [84, 704], [124, 696], [160, 710], [148, 732], [166, 750],
  [184, 774], [168, 808], [134, 822], [94, 814], [66, 822], [50, 792], [64, 764],
];

// Sanctuary island of Yesod in the upper-left higher-universe sea (cleanly below celestial arc)
const YESOD_ISLE = [
  [74, 354], [96, 332], [128, 334], [148, 354], [140, 378], [150, 394],
  [126, 408], [98, 398], [74, 402], [64, 378],
];

const TERRAIN_GEOMETRY = {
  coast: [
    URTH_MAINLAND,
    DELTA_ISLET_LITI,
    GLACIES_WEST,
    GLACIES_MID,
    GLACIES_EAST,
    XANTHIC_NORTH,
    XANTHIC_SOUTH,
    USHAS_STRAND,
    YESOD_ISLE,
  ],
  lakes: [
    // High brackish Lake Diuturna with rocky northern promontory for Baldanders's Castle
    [
      [960, 148], [976, 128], [1006, 122], [1028, 134], [1046, 126], [1062, 142],
      [1058, 166], [1036, 180], [1004, 178], [978, 184], [958, 168],
    ],
  ],
  ridges: [
    // Eastern Andean-echoing Cordillera (north-to-south mountain backbone)
    [[1240, 154], [1258, 208], [1246, 266], [1266, 326]],
    [[1272, 382], [1256, 442], [1228, 500], [1196, 558]],
    [[1184, 582], [1144, 636], [1088, 688], [1026, 730]],
    // Carved northern peaks: Mount Typhon, Montane Saddle & Casdoe's fault cliffs (leaving clear valley air for labels)
    [[1082, 224], [1114, 206], [1142, 214]],
    [[972, 246], [1018, 232], [1062, 240]],
    [[892, 256], [926, 238], [958, 236]],
    // Thrax gorge & Acis canyon walls
    [[816, 266], [842, 256], [872, 262]],
    [[820, 306], [852, 316], [886, 304]],
    // Northwestern carved peaks framing Stone Town & Last House canyon
    [[518, 246], [568, 232], [624, 242], [676, 226]],
    [[648, 186], [686, 168], [728, 176]],
    // Orithyia northern frontier ridge
    [[856, 48], [908, 38], [962, 50], [1012, 42]],
    // Ushas inland three-shrine ridge (tucked into southern arc of island, clear of beach label)
    [[84, 786], [116, 794], [148, 788]],
  ],
  hills: [
    [[694, 476], [732, 464], [764, 482]],
    [[896, 462], [946, 452], [992, 468]],
    [[1068, 344], [1124, 330], [1174, 346]],
    [[1036, 540], [1088, 528], [1138, 544]],
    [[836, 622], [888, 610], [938, 626]],
    [[792, 742], [846, 730], [898, 746]],
    [[554, 424], [606, 412], [652, 426]],
    [[768, 214], [812, 202], [856, 216]],
    [[1134, 882], [1174, 874], [1206, 888]],
  ],
  rivers: [
    // Main Gyoll River: rises in northern/eastern mountains, runs south past Os, Quiesco, Saltus, Nessus to wide Ocean estuary
    [
      [1152, 268], [1106, 326], [1058, 376], [1014, 418], [944, 444], [872, 456],
      [836, 472], [798, 512], [758, 558], [726, 604], [696, 646], [678, 686],
      [646, 722], [608, 742], [568, 756], [546, 764],
    ],
    // Acis & Upper Gyoll branch descending from Thrax gorge past House Absolute to join Gyoll near Quiesco
    [
      [852, 258], [848, 288], [856, 326], [868, 368], [856, 412], [842, 456], [836, 472],
    ],
    // Fluminis woodland stream flowing from eastern cordillera past Vici & Gurgustii into Gyoll at Os
    [
      [1284, 352], [1238, 368], [1182, 386], [1132, 398], [1072, 408], [1014, 418],
    ],
    // Cephissus River flowing east from pampa border woods into Upper Gyoll north of House Absolute
    [
      [684, 392], [724, 378], [768, 370], [818, 370], [868, 370],
    ],
    // Stone Town stream ravine running west toward the Ocean
    [
      [614, 294], [564, 314], [514, 326], [468, 342],
    ],
    // Last House mountain canyon & Orithyia river feeding Lake Diuturna
    [
      [662, 174], [724, 166], [798, 156], [876, 154], [958, 156],
    ],
    // Slow green equatorial river flowing northeastward past Northern Jungle Ziggurat cleanly below ASCIA
    [
      [1054, 108], [1104, 78], [1172, 66], [1246, 56], [1322, 50], [1368, 50],
    ],
    // Meandering southeastern highland river draining cleanly into the southern bay
    [
      [1156, 616], [1110, 642], [1072, 682], [1024, 706], [986, 744], [948, 774], [918, 822],
    ],
  ],
  forests: [
    // 1. Equatorial Northern Rainforest (sculpted clearing around Ziggurat & Ascian Camp for crisp contrast)
    [
      [1048, 82], [1082, 68], [1118, 80], [1164, 62], [1214, 58], [1270, 68],
      [1296, 88], [1268, 114], [1232, 96], [1186, 126], [1132, 112], [1082, 122], [1042, 102],
    ],
    // 2. Montane Jungle Saddle & Highland Woods (tucked neatly between Casdoe and Typhon)
    [
      [948, 214], [988, 198], [1034, 206], [1066, 226], [1048, 254], [1014, 246],
      [982, 268], [948, 254], [932, 234],
    ],
    // 3. Vodalus's Wood & Cephissus Forested Border (colossal ancient trees north of Saltus)
    [
      [714, 424], [744, 396], [786, 404], [822, 388], [848, 412], [826, 444],
      [838, 474], [802, 488], [768, 472], [732, 484], [708, 456],
    ],
    // 4. Fluminis Woodlands (forest-edge clearings left open for Vici and Gurgustii labels)
    [
      [1096, 352], [1142, 328], [1192, 336], [1226, 354], [1214, 384], [1184, 396],
      [1146, 388], [1112, 404], [1088, 378],
    ],
    // 5. Southern Commonwealth Uplands Forest (shifted cleanly east & below COMMONWEALTH so Citadel label breathes)
    [
      [874, 616], [924, 598], [976, 612], [1006, 644], [982, 682], [944, 670],
      [912, 694], [872, 678], [858, 646],
    ],
    // 6. Orithyia Camp Woods (framing Lazaret & Eighteenth Bacele)
    [
      [764, 82], [804, 62], [852, 70], [878, 98], [854, 124], [818, 112],
      [778, 126], [754, 104],
    ],
    // 7. Ushas Reborn Green Hills (tucked cleanly into southern island interior below coastal village)
    [
      [78, 756], [108, 748], [142, 756], [164, 774], [146, 804], [112, 796],
      [82, 804], [68, 778],
    ],
  ],
  deserts: [
    // 1. Southern Abandoned Stone Wastes & Cold Patagonian Steppe
    [
      [738, 756], [788, 734], [842, 748], [896, 736], [934, 764], [912, 804],
      [866, 796], [824, 824], [776, 814], [734, 792],
    ],
    // 2. Western Pampa Arid Escarpment
    [
      [518, 424], [566, 404], [618, 418], [656, 444], [642, 482], [602, 474],
      [564, 496], [524, 482], [504, 452],
    ],
    // 3. Eastern Rain-Shadow Steppe
    [
      [1018, 530], [1072, 508], [1128, 522], [1166, 554], [1144, 594], [1096, 584],
      [1054, 608], [1014, 588], [998, 558],
    ],
  ],
  marshes: [
    // 1. Gyoll Delta Salt Marshes & Sunken Reed Flats
    [
      [554, 718], [596, 704], [634, 718], [644, 742], [608, 756], [568, 746], [542, 736],
    ],
    // 2. Lake Diuturna Brackish Floating-Reed Margins
    [
      [924, 144], [954, 126], [984, 134], [966, 166], [986, 192], [948, 196], [918, 176],
    ],
    // 3. Northern Equatorial River Fens
    [
      [1132, 34], [1178, 22], [1226, 32], [1244, 52], [1204, 64], [1156, 56], [1124, 48],
    ],
  ],
};

// Monumental, organically fortified curtain wall encircling Nessus across both banks of Gyoll
const WALL_OF_NESSUS_RING = [
  [654, 594], [686, 580], [724, 574], [758, 584], [778, 616], [780, 654],
  [768, 694], [744, 720], [706, 730], [666, 722], [634, 700], [618, 666],
  [626, 626], [654, 594],
];

const LAND_ROADS = [
  // Colossal Wall of Nessus
  { kind: "wall", points: WALL_OF_NESSUS_RING },
  // Great Northward Commonwealth Highway: Nessus -> Piteous Gate -> Saltus -> Forbidden Road -> House Absolute -> Thrax
  {
    kind: "highway",
    points: [
      [694, 650], [712, 614], [736, 572], [750, 536], [762, 504],
      [798, 464], [828, 422], [866, 378], [858, 330], [848, 288],
    ],
  },
  // Pampa Cattle Road: House Absolute -> Cephissus -> Herdsman's Sod House -> Stone Town
  {
    kind: "road",
    points: [[866, 378], [808, 374], [756, 374], [700, 356], [646, 338], [600, 326], [554, 314]],
  },
  // Upper Fluminis Road: Vici -> Gurgustii -> Os -> mid-Gyoll junction
  {
    kind: "road",
    points: [[1236, 368], [1182, 386], [1132, 398], [1072, 410], [1014, 420], [932, 446], [852, 466], [762, 504]],
  },
  // Orithyia Military Campaign Highway: Lake Diuturna -> Orithyia Glade -> Lazaret -> Eighteenth Bacele -> Battle Valley
  {
    kind: "highway",
    points: [[962, 162], [898, 166], [848, 146], [802, 122], [834, 88], [880, 76], [928, 68]],
  },
  // Mannea's Cliff Trail to The Last House
  { kind: "track", points: [[802, 122], [740, 150], [678, 174]] },
  // Mountain flight track: Thrax -> Casdoe -> Sorcerers' Tree Village -> Mount Typhon -> Lake Diuturna
  {
    kind: "track",
    points: [[848, 288], [888, 276], [926, 268], [974, 240], [1018, 216], [1072, 212], [1124, 212], [1074, 184], [1028, 168]],
  },
  // Southern Ocean & Ushas sea lanes
  { kind: "sealane", points: [[138, 728], [234, 696], [348, 756], [462, 818], [540, 764]] },
  { kind: "sealane", points: [[540, 764], [638, 898], [794, 916], [948, 862], [1128, 846], [1298, 824]] },
  { kind: "sealane", points: [[182, 646], [260, 578], [328, 504]] },
];

// Soft dashed horizon separating the cosmic/Yesod/Ushas western frame from Briah's Commonwealth
const COSMIC_BOUNDARY = [
  [392, 226], [412, 312], [404, 412], [414, 514], [394, 614], [338, 696], [242, 768],
];

// Crisp, lightweight engraved astronomical & starship vignettes (cleanly below cartouche)
function buildEngravedVignettes() {
  const parts = [];

  // Tzadkiel's seven-sided silver light-sail starship centered right at [264, 412]
  const sx = 264;
  const sy = 412;
  parts.push(
    shape([[sx, sy - 28], [sx + 19, sy - 11], [sx + 14, sy + 15], [sx, sy + 5]], "glass", "#dde3ec"),
    shape([[sx, sy - 28], [sx - 19, sy - 11], [sx - 14, sy + 15], [sx, sy + 5]], "glass", "#c6d0de"),
    shape([[sx, sy - 14], [sx + 10, sy - 4], [sx + 7, sy + 10], [sx - 7, sy + 10], [sx - 10, sy - 4]], "glass", "#edf1f7"),
    shape([[sx - 5, sy + 4], [sx + 5, sy + 4], [sx + 3.5, sy + 22], [sx - 3.5, sy + 22]], "metal", "#8591a2"),
    line([[sx, sy - 32], [sx, sy + 26]], 1.2, "shaft"),
    line([[sx - 21, sy - 11], [sx + 21, sy - 11]], 0.9, "cable"),
    line([[sx - 15, sy + 15], [sx, sy - 28], [sx + 15, sy + 15]], 0.8, "cable"),
  );

  // Clean orbital arc sweeping below the cartouche through Lune [116, 268] and Verthandi [312, 262]
  parts.push(
    line([[64, 294], [116, 268], [182, 256], [248, 254], [312, 262], [364, 280]], 0.85, "guide"),
  );

  // Emerald irrigated moon Lune at [116, 268]
  const moonPts = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    moonPts.push([116 + Math.cos(a) * 8.5, 268 + Math.sin(a) * 8.5]);
  }
  parts.push(shape(moonPts, "interior", "#6fa37e"));

  // Ringed outer planet Verthandi at [312, 262]
  const outerPts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    outerPts.push([312 + Math.cos(a) * 5.5, 262 + Math.sin(a) * 5.5]);
  }
  parts.push(
    shape(outerPts, "metal", "#96a3b5"),
    line([[298, 265], [312, 262], [326, 259]], 0.85, "guide"),
  );

  return tidy(group(...parts));
}

// ── 2. Visual Coordinates, Offsets & Zoom Tiers Keyed Strictly by Semantic IDs ─
// Every visited place from sources/solar-cycle/geography.json (54 total) sits in
// SETTLEMENT_LAYOUT or ESTIMATE_LAYOUT. Every unvisited place (36 total) sits in
// TITLE_LAYOUT (7 macro realms/seas/orbits) or DETAIL_LAYOUT (29 zoom-gated landmarks).

const SETTLEMENT_LAYOUT = {
  // ── Nessus & Citadel of Nessus (zoom-1 shows Nessus & Citadel cleanly; sub-sites reveal progressively)
  nessus: { at: [688, 650], offset: [-14, -8], major: true },
  "citadel-of-nessus": { at: [726, 678], offset: [12, 4], major: true },
  "gyoll-river": { at: [648, 688], offset: [-12, 8], minZoom: 1.5 },
  "matachin-tower": { at: [718, 666], offset: [-10, -4], minZoom: 1.8 },
  "bear-tower": { at: [706, 678], offset: [-10, 6], minZoom: 2.0 },
  "witches-keep": { at: [736, 656], offset: [10, -6], minZoom: 2.0 },
  "atrium-of-time": { at: [754, 676], offset: [10, 4], minZoom: 1.9 },
  "citadel-library": { at: [762, 658], offset: [10, -6], minZoom: 2.2 },
  "citadel-necropolis": { at: [702, 696], offset: [-10, 10], minZoom: 1.8 },
  "house-azure": { at: [734, 712], offset: [10, 8], minZoom: 1.9 },
  "western-nessus-inn": { at: [670, 664], offset: [-10, 4], minZoom: 1.9 },
  "rag-shop": { at: [660, 646], offset: [-10, -4], minZoom: 2.1 },
  "cathedral-of-the-pelerines": { at: [650, 632], offset: [-10, -6], minZoom: 2.0 },
  "botanic-gardens": { at: [686, 620], offset: [10, -4], minZoom: 1.7 },
  "inn-of-lost-loves": { at: [638, 612], offset: [-10, -4], minZoom: 1.8 },
  "sanguinary-field": { at: [664, 598], offset: [-10, -6], minZoom: 1.8 },
  "wall-of-nessus": { at: [706, 584], offset: [-10, -6], minZoom: 1.6 },
  "beech-copse-camp": { at: [726, 576], offset: [10, 4], minZoom: 2.0 },
  "piteous-gate": { at: [744, 566], offset: [12, 4], minZoom: 1.6 },
  "southern-ruins-of-nessus": { at: [614, 734], offset: [10, 10], minZoom: 1.5 },
  "mouth-of-gyoll": { at: [540, 764], offset: [-14, -8] },

  // ── Mid-Gyoll Valley, Saltus, House Absolute, Pampa, Stone Town & Upper Fluminis
  saltus: { at: [762, 504], offset: [-14, 4], major: true },
  "mine-of-the-man-apes": { at: [824, 488], offset: [10, 8], minZoom: 1.5 },
  "vodalus-wood": { at: [768, 456], offset: [-12, -4] },
  "forbidden-road-of-gyoll": { at: [834, 422], offset: [10, 6], minZoom: 1.5 },
  "house-absolute": { at: [868, 376], offset: [14, -4], major: true },
  "cephissus-river": { at: [762, 370], offset: [-10, -10] },
  "herdsman-pampa": { at: [646, 338], offset: [-10, 16] },
  "stone-town": { at: [554, 314], offset: [-14, -8], major: true },
  vici: { at: [1238, 368], offset: [12, 4] },
  gurgustii: { at: [1134, 404], offset: [-12, 12] },
  os: { at: [1014, 420], offset: [10, 10] },

  // ── Thrax Canyon, Carved Mountains & Mount Typhon
  thrax: { at: [848, 288], offset: [-14, 4], major: true },
  vincula: { at: [832, 276], offset: [-10, -4], minZoom: 1.8 },
  "archons-palace": { at: [868, 274], offset: [10, -6], minZoom: 1.8 },
  "ducks-nest": { at: [866, 298], offset: [10, 8], minZoom: 1.8 },
  "casdoes-cabin": { at: [926, 268], offset: [10, 10] },
  "sorcerers-tree-village": { at: [1018, 214], offset: [-12, -8] },
  "mount-typhon": { at: [1114, 206], offset: [14, -14], major: true },

  // ── Lake Diuturna, Orithyia War Front & Ascian Equatorial Jungle
  "lake-diuturna": { at: [1002, 174], offset: [-10, 12], major: true, kindOverride: "illustrated" },
  "baldanders-castle": { at: [1048, 128], offset: [-12, -2] },
  "orithyia-glade": { at: [894, 174], offset: [-12, 12] },
  "pelerines-lazaret": { at: [802, 122], offset: [-12, -8] },
  "the-last-house": { at: [678, 174], offset: [-14, -10] },
  "camp-of-eighteenth-bacele": { at: [834, 88], offset: [-12, -8], minZoom: 1.5 },
  "orithyia-battle-valley": { at: [928, 68], offset: [12, -2] },
  "ancient-ziggurat": { at: [1104, 70], offset: [12, -12] },
  "ascian-war-camp": { at: [1236, 94], offset: [12, 12] },

  // ── Western Ocean, Starship, Yesod & Reborn Ushas
  "tzadkiels-starship": { at: [264, 412], offset: [22, 4], major: true, kindOverride: "illustrated" },
  "isle-of-yesod": { at: [110, 368], offset: [14, 4], major: true },
  "brook-madregot": { at: [328, 504], offset: [12, 4] },
  "flooded-ushas-sea": { at: [182, 646], offset: [0, 4], kindOverride: "illustrated" },
  "ushas-coastal-village": { at: [134, 722], offset: [14, -8] },
};

// Approximate coastal site rendered with dashed estimate badge on journeys
const ESTIMATE_LAYOUT = {
  "western-ocean-beach": [466, 814],
};

// 29 unvisited places gated cleanly into progressive zoom details
const DETAIL_LAYOUT = {
  // Citadel interior details (spaced >= 10 units apart inside the Citadel precinct for clean zoom)
  "great-keep": [736, 668, 2.3, "fort"],
  "old-yard": [718, 686, 2.4, "landmark"],
  "grand-court": [740, 688, 2.5, "landmark"],
  barbican: [758, 692, 2.4, "fort"],
  "broken-court": [750, 664, 2.5, "ruin"],
  "matachin-oubliette": [718, 654, 2.5, "ruin"],
  "corpse-door": [702, 668, 2.4, "pass"],
  // Nessus & Gyoll details
  "water-way": [694, 684, 2.2, "port"],
  "illuminated-bridge": [686, 664, 2.1, "bridge"],
  "adamnian-steps": [666, 628, 2.3, "pass"],
  "jungle-garden": [694, 614, 2.4, "landmark"],
  "garden-of-endless-sleep": [676, 612, 2.4, "landmark"],
  "blue-dimarchi-fortress": [654, 592, 2.2, "fort"],
  "algedonic-quarter": [742, 700, 2.2, "town"],
  "cathedral-of-nessus": [712, 646, 2.1, "landmark"],
  "gates-of-sorrowing-and-praise": [694, 728, 1.9, "fort"],
  "ctesiphons-cross": [702, 628, 2.3, "landmark"],
  // Outer Gyoll ports
  quiesco: [834, 456, 1.6, "port"],
  liti: [574, 790, 1.5, "port"],
  // House Absolute subterranean chambers
  "antechamber-of-house-absolute": [876, 384, 2.0, "landmark"],
  "chamber-of-mirrors": [888, 392, 2.2, "landmark"],
  "secret-house": [858, 386, 2.2, "landmark"],
  "hypogeum-amaranthine": [870, 398, 2.1, "ruin"],
  "well-of-orchids": [882, 368, 2.2, "landmark"],
  // Thrax canyon strongholds
  "acies-castle": [854, 260, 2.0, "fort"],
  capulus: [848, 308, 2.0, "fort"],
  // Mountain & Cosmic interior details
  "cranial-chamber": [1136, 200, 1.9, "ruin"],
  "vivarium-and-cargo-holds": [276, 428, 1.9, "station"],
  "examination-chamber": [124, 354, 1.9, "landmark"],
};

// 7 macro realms, seas, and orbital worlds rendered as engraved plate titles
const TITLE_LAYOUT = {
  commonwealth: [966, 562, 0, 22, "polity"],
  ascia: [1138, 30, 0, 21, "polity"],
  "world-river-uroboros": [254, 596, -20, 19, "sea"],
  "southern-isles-glacies": [1038, 838, -2, 13, "region"],
  "xanthic-lands": [1330, 748, 0, 12, "region"],
  lune: [116, 246, 0, 12, "region"],
  verthandi: [312, 242, 0, 11, "region"],
};

// 7 regions of interest matching sources/solar-cycle/geography.json regions_of_interest
const REGION_BOX = {
  "citadel-of-nessus": [694, 648, 82, 60],
  "nessus-and-gyoll": [454, 548, 350, 294],
  "house-absolute-and-saltus": [520, 294, 756, 246],
  "thrax-and-northern-mountains": [798, 178, 376, 162],
  "ascian-front-and-lake-diuturna": [644, 20, 646, 186],
  "tzadkiels-starship-and-ushas": [42, 234, 356, 598],
  "outer-commonwealth-and-seas": [46, 180, 1330, 760],
};

// Cohesive cartographic route palette keyed by semantic traveler_id
const ROUTE_TINT = {
  severian: "#7d2922",
  dorcas: "#2c6d73",
  agia: "#8a4270",
  "dr-talos": "#b37425",
  baldanders: "#48536a",
  thecla: "#6c4d82",
  valeria: "#4b7a54",
  jonas: "#2f628c",
  jolenta: "#b55d47",
  vodalus: "#5d3238",
  hethor: "#6e5f44",
  "little-severian": "#3d8361",
  "old-autarch": "#8c6c2b",
  miles: "#55738c",
  guasacht: "#8d5734",
  gunnie: "#2c7a72",
  burgundofara: "#7b5836",
  tzadkiel: "#9e7a22",
  odilo: "#5f6978",
};

// Explicit sculpted passage bends for major overland, river, mountain, sea, and starship arcs
const PASSAGE_VIA_BY_PAIR = {
  "Mouth of Gyoll -> Southern Ruins of Nessus": [[578, 752]],
  "Southern Ruins of Nessus -> Gyoll River": [[632, 714]],
  "Gyoll River -> Citadel of Nessus": [[692, 686]],
  "Western Ocean Beach -> Mouth of Gyoll": [[500, 790]],
  "Saltus -> Mine of the Man-Apes": [[796, 492]],
  "Saltus -> Vodalus’s Wood": [[762, 480]],
  "Vodalus’s Wood -> Forbidden Road of Gyoll": [[804, 438]],
  "Saltus -> Forbidden Road of Gyoll": [[802, 464]],
  "Forbidden Road of Gyoll -> House Absolute": [[852, 400]],
  "House Absolute -> Cephissus River": [[812, 374]],
  "Cephissus River -> Pampa & Herdsman’s Sod House": [[700, 356]],
  "Pampa & Herdsman’s Sod House -> Stone Town": [[600, 326]],
  "House Absolute -> Lake Diuturna": [[924, 294], [976, 218]],
  "Stone Town -> Vincula": [[674, 294], [764, 280]],
  "Vincula -> Casdoe’s Cabin": [[884, 272]],
  "Duck’s Nest -> Casdoe’s Cabin": [[900, 284]],
  "Casdoe’s Cabin -> Sorcerers’ Tree Village": [[974, 240]],
  "Sorcerers’ Tree Village -> Mount Typhon": [[1072, 212]],
  "Mount Typhon -> Lake Diuturna": [[1072, 186]],
  "Lake Diuturna -> Baldanders’s Castle": [[1034, 152]],
  "Orithyia Road & Glade -> Pelerines’ Lazaret": [[848, 146]],
  "Pelerines’ Lazaret -> The Last House": [[740, 150]],
  "Pelerines’ Lazaret -> Camp of the Eighteenth Bacele": [[816, 104]],
  "Camp of the Eighteenth Bacele -> Orithyia Battle Valley": [[880, 76]],
  "House Absolute -> Orithyia Battle Valley": [[898, 232], [916, 142]],
  "Orithyia Battle Valley -> Northern Jungle Ziggurat": [[1016, 68]],
  "Northern Jungle Ziggurat -> Ascian Jungle Camp": [[1172, 80]],
  "Tzadkiel’s Starship -> Isle of Yesod": [[186, 386]],
  "Tzadkiel’s Starship -> Vici": [[586, 356], [932, 344]],
  "Vici -> Gurgustii": [[1184, 386]],
  "Gurgustii -> Os": [[1072, 410]],
  "Os -> Gyoll River": [[916, 464], [798, 566], [712, 646]],
  "Gyoll River -> Saltus": [[708, 608], [744, 550]],
  "Saltus -> Nessus": [[734, 574]],
  "Saltus -> Matachin Tower": [[752, 586]],
  "Matachin Tower -> Mount Typhon": [[924, 444], [1044, 314]],
  "House Absolute -> Matachin Tower": [[816, 514], [766, 604]],
  "Citadel of Nessus -> House Absolute": [[802, 526], [848, 444]],
  "Flooded Waters of Ushas -> Citadel Necropolis": [[398, 688], [568, 700]],
  "Citadel of Nessus -> Stone Town": [[638, 496], [588, 398]],
  "Brook Madregot -> Ushas Coastal Village & Bowers": [[246, 598], [186, 672]],
  "Tzadkiel’s Starship -> Brook Madregot": [[304, 456]],
  "Flooded Waters of Ushas -> House Absolute": [[478, 542], [688, 446]],
};

function autoArcVia(a, b, bend = 0.14) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const shift = Math.min(26, Math.max(4, len * bend));
  const nx = -dy / len;
  const ny = dx / len;
  return [[Math.round(mx + nx * shift), Math.round(my + ny * shift)]];
}

function buildUrthSpec() {
  const group = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const geoSrc = buildSourceIndex(group, sheet.sources);

  const scopedPlaces = scopeFilter(group.geography.places, sheet.scope.place_ids);
  const scopedConns = scopeFilter(group.geography.connections, sheet.scope.connection_ids);
  const scopedRegions = scopeFilter(group.geography.regions, sheet.scope.region_ids);
  const placeById = new Map(scopedPlaces.map((p) => [p.id, p]));

  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && (cur in SETTLEMENT_LAYOUT || cur in ESTIMATE_LAYOUT || cur in DETAIL_LAYOUT)) return cur;
      seen.add(cur);
      cur = group.byId.places.get(cur)?.within_id;
    }
    return null;
  };
  const scopedBooks = sheetBooks(group, SHEET_ID).map((bk) => ({
    ...bk,
    routes: bk.routes.map((r) => {
      const visits = r.visits
        .map((v) => {
          const pid = projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: placeById.get(pid).name } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place);
      return { ...r, visits };
    }).filter((r) => r.visits.length >= 2),
  }));

  const visitedNames = new Set();
  for (const bk of scopedBooks) {
    for (const r of bk.routes) {
      for (const v of r.visits) visitedNames.add(v.place);
    }
  }

  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const within = {};
  const coordByName = new Map();

  for (const p of scopedPlaces) {
    if (visitedNames.has(p.name)) {
      if (p.id in ESTIMATE_LAYOUT) {
        const at = ESTIMATE_LAYOUT[p.id];
        estimates[p.name] = at;
        coordByName.set(p.name, at);
      } else {
        const raw = SETTLEMENT_LAYOUT[p.id] || DETAIL_LAYOUT[p.id];
        if (!raw) throw new Error(`Missing SETTLEMENT_LAYOUT for visited place "${p.id}" (${p.name})`);
        const kindMap = { station: "landmark", fort: "fortress", bridge: "landmark" };
        const lay = Array.isArray(raw) ? { at: [raw[0], raw[1]], offset: [8, 3], minZoom: raw[2], kind: kindMap[raw[3]] || raw[3] } : raw;
        settlements[p.name] = {
          at: lay.at,
          offset: lay.offset || [8, 3],
          ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
          ...(lay.major || p.major ? { major: true } : {}),
          kind: kindMap[lay.kindOverride || lay.kind || p.kind] || lay.kindOverride || lay.kind || p.kind,
        };
        coordByName.set(p.name, lay.at);
      }
    } else if (p.id in TITLE_LAYOUT) {
      titles[p.name] = TITLE_LAYOUT[p.id];
    } else if (p.id in DETAIL_LAYOUT) {
      details[p.name] = DETAIL_LAYOUT[p.id];
    } else {
      throw new Error(`Unmapped urth place "${p.id}" (${p.name})`);
    }
  }

  for (const p of scopedPlaces) {
    if (!visitedNames.has(p.name) || !p.within_id) continue;
    const parent = placeById.get(p.within_id);
    if (parent && visitedNames.has(parent.name) && parent.name !== p.name) {
      within[p.name] = parent.name;
    }
  }

  const regions = {};
  for (const reg of scopedRegions) {
    const box = REGION_BOX[reg.id];
    if (!box) throw new Error(`Missing REGION_BOX for region "${reg.id}"`);
    regions[reg.name] = box;
  }

  const books = scopedBooks.map((bk) => {
    const bSrc = buildSourceIndex(group);
    const routes = bk.routes.map((r) => {
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: v.place,
        label: shortLabel(
          String(v.label || "")
            .replace(/^Antechamber of House Absolute$/, "The antechamber of House Absolute")
            .replace(/^Autarch['’]s chamber in the Second House$/, "The Autarch’s chamber at House Absolute"),
        ),
        locator: v.locator,
        note: String(v.note || "").replace(/\bdossiers\b/g, "files").replace(/\bdossier\b/g, "file"),
        refs: bSrc.refs(v.refs),
      }));
      const tint = ROUTE_TINT[r.key];
      return {
        name: r.name,
        ...(r.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        time: r.time,
        note: r.note,
        refs: bSrc.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: bk.title,
      ...(bk.series ? { series: bk.series } : {}),
      unit: bk.unit || "book",
      limits: bk.limits,
      sources: bSrc.list,
      routes,
    };
  });

  const walkedLegs = [];
  const walkedSet = new Set();
  for (const bk of books) {
    for (const r of bk.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const from = r.stops[i - 1];
        const to = r.stops[i];
        if (from === to) continue;
        const key = `${from} -> ${to}`;
        if (!walkedSet.has(key)) {
          walkedSet.add(key);
          walkedLegs.push([from, to]);
        }
      }
    }
  }

  const exactBreakByKey = new Map();
  const exactConnByKey = new Map();
  const undirConnByKey = new Map();
  for (const c of scopedConns) {
    const fwd = `${c.from} -> ${c.to}`;
    const rev = `${c.to} -> ${c.from}`;
    if (c.break) {
      if (!exactBreakByKey.has(fwd)) exactBreakByKey.set(fwd, c);
    } else {
      if (!exactConnByKey.has(fwd)) exactConnByKey.set(fwd, c);
      if (!c.directed && !undirConnByKey.has(rev)) undirConnByKey.set(rev, c);
    }
  }

  const passages = [];
  const covered = new Set();

  for (const [from, to] of walkedLegs) {
    const key = `${from} -> ${to}`;
    const brk = exactBreakByKey.get(key);
    if (brk && !covered.has(key)) {
      passages.push({
        from,
        to,
        directed: true,
        break: brk.break,
      });
      covered.add(key);
    }
  }

  for (const [from, to] of walkedLegs) {
    const fwd = `${from} -> ${to}`;
    const rev = `${to} -> ${from}`;
    if (covered.has(fwd)) continue;

    const conn = exactConnByKey.get(fwd) || undirConnByKey.get(fwd);
    const mode = conn?.mode || "land";
    const revIsBreak = exactBreakByKey.has(rev);
    const canBeUndirected = !revIsBreak && !covered.has(rev);

    const a = coordByName.get(from);
    const b = coordByName.get(to);
    const explicitVia =
      PASSAGE_VIA_BY_PAIR[fwd] ||
      (PASSAGE_VIA_BY_PAIR[rev] ? [...PASSAGE_VIA_BY_PAIR[rev]].reverse() : null);
    const via = explicitVia || autoArcVia(a, b);

    if (canBeUndirected) {
      passages.push({ from, to, mode, via });
      covered.add(fwd);
      covered.add(rev);
    } else {
      passages.push({ from, to, directed: true, mode, via });
      covered.add(fwd);
    }
  }

  const vignettes = buildEngravedVignettes();
  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "south",
    symbolScale: 0.94,
    compass: [284, 862],
    cartouche: [204, 86],
    scale: { label: say("100-leagues"), units: "leagues", width: 108 },
    ships: [
      [386, 746, 0.84],
      [1216, 756, 0.80],
    ],
    boundaries: [COSMIC_BOUNDARY],
    structures: vignettes.structures,
    lines: vignettes.lines,
    note: sheet.note,
    sources: geoSrc.list,
  };

  return {
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [40, 24, 1320, 912],
    geography,
    land: { ...TERRAIN_GEOMETRY, roads: LAND_ROADS },
    places: { settlements, estimates, details, titles, within, regions },
    passages,
    books,
  };
}

function generate(outBase) {
  const spec = buildUrthSpec();
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const bookFiles = ["new-01.json", "new-02.json", "new-03.json", "new-04.json", "coda-01.json"];

  const mapDoc = {
    version: 1,
    id: spec.id,
    lead: true,
    name: spec.name,
    title: spec.title,
    author: spec.author,
    category: spec.category,
    layout: spec.layout,
    preview: spec.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (/^book-\d\d\.json$/.test(f) && !bookFiles.includes(f)) {
        fs.rmSync(path.join(dir, f));
      }
    }
  }

  tagSheet(getSheet(SHEET_ID).group, SHEET_ID, spec);
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), spec.geography);
  writeCompactJSON(path.join(dir, "land.json"), spec.land);
  writeCompactJSON(path.join(dir, "places.json"), spec.places);
  writeCompactJSON(path.join(dir, "passages.json"), spec.passages);
  spec.books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const weight = weigh(mapPath);
  return {
    id: SHEET_ID,
    dir,
    spec: mapPath,
    ...weight,
    toString() {
      return dir;
    },
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = generate(outBase);
  console.log(
    `${SHEET_ID} built -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`,
  );
}

module.exports = { generate };
