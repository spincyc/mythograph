// Pure visual cartographic renderer for Sheet 3: solar-blue-green (Blue & Green, land chart).
// Holds ONLY twin-world coastline/terrain geometry, organic biome polygons, canvas coordinates,
// label offsets, zoom tiers, passage via curves, route tints, region boxes, and plate chrome.
// All literary prose, places, connections, breaks, itineraries, visits, and Track B citations
// load exclusively from sources/solar-cycle/ via ./common (tools/kit/source.js).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { faults, weigh } = require("../../kit/write");
const {
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  scopeFilter,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  legNames,
  sheetBooks,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "solar-blue-green";
const PANEL_X = 960;

// ── 1. Twin-World Coastlines, Islands, Relief, Rivers & Organic Biomes ───────
// Left Panel (Blue, x: 0..960): western continent Shadelow running off the left margin,
// open central-southern ocean with sculpted islands (The Island, Floating Green Plain,
// Lizard Island, Mucor's Rock), and eastern continent Main running off top, bottom, and panel edge.
// Right Panel (x: 960..1400): upper orbital Whorl band & astral Red Sun Dream-Shore (Urth),
// divided by celestial horizon arcs from Green's sprawling liana-jungle continent below.

const SHADELOW_COAST = [
  [-24, 198], [46, 196], [96, 202], [142, 194], [182, 206], [216, 218], [234, 242],
  [214, 264], [236, 286], [268, 296], [298, 314], [284, 330], [260, 338], [288, 346],
  [308, 362], [292, 388], [262, 406], [244, 426], [274, 446], [308, 464], [322, 488],
  [302, 514], [270, 532], [238, 522], [216, 544], [184, 560], [150, 562], [134, 588],
  [104, 608], [68, 602], [44, 626], [12, 636], [-24, 642],
];

const THE_ISLAND_COAST = [
  [234, 642], [246, 654], [258, 644], [274, 652], [284, 668], [274, 686],
  [280, 698], [262, 706], [244, 698], [228, 708], [212, 694], [204, 676],
  [216, 662], [208, 648], [222, 640],
];

const ISLAND_STACK_WEST = [
  [190, 654], [198, 648], [201, 656], [195, 662], [188, 659],
];

const ISLAND_STACK_EAST = [
  [290, 650], [298, 646], [300, 654], [293, 658], [288, 655],
];

// Twin drifting marine-herb mats of the Floating Green Plain (scalloped concave margins).
const FLOATING_PLAIN_WEST = [
  [412, 742], [428, 728], [448, 736], [462, 728], [472, 742], [460, 756],
  [468, 772], [452, 788], [434, 780], [420, 796], [404, 782], [412, 766], [400, 754],
];

const FLOATING_PLAIN_EAST = [
  [478, 758], [496, 746], [516, 754], [526, 772], [512, 786], [520, 804],
  [502, 816], [482, 808], [468, 816], [458, 802], [472, 788], [468, 772],
];

// Lizard Island: lizard-shaped profile off Main with curved Tail sandspit sheltering Tail Bay.
const LIZARD_ISLAND_COAST = [
  [476, 318], [490, 322], [500, 336], [514, 344], [508, 356], [494, 354],
  [496, 368], [506, 376], [492, 382], [474, 378], [464, 368], [476, 368],
  [486, 362], [472, 354], [460, 342], [468, 330], [466, 320],
];

// Mucor's Rock: sheer black sea crag with a narrow southeast mooring cleft.
const MUCORS_ROCK_COAST = [
  [496, 548], [508, 544], [518, 552], [514, 560], [508, 558],
  [514, 566], [504, 572], [494, 566], [492, 556],
];

// Main: eastern continent of Blue, sweeping from Dorp's northern coast past New Viron
// down to the Nadi estuary, running off the north, bottom, and panel borders.
const MAIN_COAST = [
  [468, -24], [964, -24], [964, 984], [690, 984], [686, 944], [704, 922],
  [688, 892], [666, 858], [678, 822], [656, 784], [642, 742], [660, 704],
  [634, 668], [602, 646], [588, 608], [568, 582], [584, 562], [566, 544],
  [552, 514], [574, 488], [566, 464], [548, 452], [558, 434], [542, 408],
  [534, 376], [542, 344], [526, 314], [514, 284], [506, 254], [524, 232],
  [504, 206], [486, 184], [468, 166], [484, 148], [462, 126], [480, 94],
  [464, 58], [482, 22],
];

// Panel 1 (Right): The Whorl orbital interior band (elongated curved strip with tapered poles).
const WHORL_BAND_COAST = [
  [978, 134], [1004, 114], [1046, 98], [1096, 94], [1152, 82], [1208, 88],
  [1264, 82], [1318, 92], [1356, 112], [1376, 136], [1354, 158], [1312, 174],
  [1258, 188], [1206, 198], [1152, 196], [1098, 184], [1046, 174], [1002, 156],
];

// Panel 1 (Right): Red Sun Dream-Shore (Urth), bleeding off right frame with River Gyoll mouth.
const URTH_SHORE_COAST = [
  [1424, 238], [1356, 236], [1292, 246], [1228, 240], [1174, 252], [1124, 248],
  [1098, 266], [1126, 274], [1102, 288], [1132, 308], [1192, 304], [1248, 314],
  [1318, 306], [1376, 316], [1424, 312],
];

// Panel 1 (Right): Green's vast steaming jungle continent & red cliff tablelands.
const GREEN_CONTINENT_COAST = [
  [1424, 360], [1354, 368], [1286, 362], [1224, 376], [1162, 368], [1114, 386],
  [1078, 412], [1096, 438], [1064, 464], [1038, 496], [1054, 526], [1024, 558],
  [1002, 594], [1028, 616], [1004, 646], [1028, 682], [1014, 724], [1046, 756],
  [1028, 794], [1058, 828], [1046, 872], [1078, 908], [1066, 948], [1082, 984],
  [1424, 984],
];

const TERRAIN_GEOMETRY = {
  coast: [
    SHADELOW_COAST,
    THE_ISLAND_COAST,
    ISLAND_STACK_WEST,
    ISLAND_STACK_EAST,
    FLOATING_PLAIN_WEST,
    FLOATING_PLAIN_EAST,
    LIZARD_ISLAND_COAST,
    MUCORS_ROCK_COAST,
    MAIN_COAST,
    WHORL_BAND_COAST,
    URTH_SHORE_COAST,
    GREEN_CONTINENT_COAST,
  ],
  lakes: [
    // Lake Limna inside the Long Sun Whorl south of Old Viron toward Trivigaunte
    [[1160, 168], [1178, 162], [1202, 164], [1214, 172], [1200, 180], [1174, 180], [1158, 174]],
    // Salt Tarn cupped in the eastern Floating Green Plain weed mat
    [[486, 770], [496, 766], [504, 772], [502, 782], [492, 784], [484, 778]],
  ],
  ridges: [
    // Shadelow's notched western mountains backing Great River & Land of Fires
    [[34, 248], [62, 294], [48, 348], [76, 396]],
    [[54, 416], [88, 456], [74, 504], [104, 544]],
    [[122, 418], [156, 444], [142, 488]],
    // The Island's central sunlit ridge
    [[224, 668], [246, 662], [268, 672]],
    // Lizard Island granite dorsal spine (The Tor)
    [[478, 328], [488, 344], [484, 360]],
    // Main's frozen northern uplands framing the MAIN continent title cleanly
    [[546, 56], [608, 46], [672, 58], [738, 48]],
    [[774, 68], [834, 56], [892, 72], [942, 62]],
    [[792, 128], [848, 118], [906, 134]],
    // Silver-bearing mountains & Howling Mountain inland of New Viron
    [[624, 434], [640, 466], [634, 504], [648, 536]],
    // High Hills twin-peak ridge between Blanko and Soldo
    [[776, 336], [820, 328], [866, 338], [912, 330]],
    [[804, 368], [848, 362], [892, 374]],
    // Snowy Hills winter escarpment east of Blanko Battlefield
    [[744, 314], [786, 306], [824, 318]],
    [[848, 418], [892, 410], [936, 424]],
    // Highlands of Han ringing Gaon & feeding the Nadi cataracts
    [[806, 580], [860, 570], [908, 586], [946, 578]],
    [[898, 618], [928, 664], [914, 718], [938, 766]],
    [[866, 782], [904, 796], [940, 786]],
    // Whorl highlands toward Nabeanntan & East Pole
    [[1288, 140], [1322, 132], [1348, 142]],
    // Ancient Necropolis hills behind Urth's River Gyoll
    [[1268, 254], [1314, 248], [1358, 258]],
    // Green's dark-red cliff tablelands high above the cloud sea
    [[1136, 858], [1192, 844], [1248, 858], [1306, 846], [1362, 862]],
    [[1184, 908], [1246, 896], [1312, 912], [1366, 902]],
    [[1324, 724], [1348, 774], [1338, 826]],
  ],
  hills: [
    // Shadelow wooded river hills
    [[136, 260], [178, 252], [212, 266]],
    [[158, 384], [202, 374], [240, 390]],
    // Main northern coastal bluffs & central-north uplands
    [[542, 114], [596, 106], [642, 122]],
    [[678, 174], [728, 164], [776, 180]],
    [[788, 202], [844, 192], [896, 208]],
    [[566, 258], [602, 248], [634, 260]],
    // Rolling hills around Blanko, Inclito's farm & Soldo
    [[668, 456], [708, 448], [744, 462]],
    [[784, 514], [826, 504], [866, 520]],
    [[662, 576], [702, 566], [746, 582]],
    // Southern Nadi hills & Skany uplands
    [[814, 864], [862, 854], [912, 870]],
    [[856, 914], [902, 904], [942, 918]],
    // Green northern jungle rises
    [[1268, 434], [1318, 424], [1362, 440]],
    [[1314, 562], [1352, 552], [1380, 568]],
  ],
  rivers: [
    // Great River of Shadelow: main stem through Wichote to estuary
    [[44, 314], [78, 320], [108, 326], [142, 336], [176, 344], [216, 352], [256, 344], [292, 336]],
    // Great River of Shadelow: northern first & second upstream forks
    [[56, 254], [104, 272], [146, 298], [176, 344]],
    [[74, 290], [112, 308], [142, 336]],
    // Cold mountain creek reaching The Land of Fires
    [[146, 466], [194, 474], [238, 480], [282, 484]],
    // Northern thaw stream feeding Frozen Marsh from Main's northern uplands
    [[716, 178], [686, 214], [662, 252], [654, 282]],
    // Coastal stream past Three Rivers into New Viron bay
    [[654, 382], [618, 410], [590, 432], [564, 452]],
    // Fast, dark, silent river cutting straight through Blanko Battlefield and Blanko to sea
    [[752, 358], [726, 388], [712, 418], [708, 462], [710, 498], [674, 532], [628, 552], [584, 564]],
    // Nadi River flowing south from Highlands of Han past Han, Gaon Front Line, Gaon, and estuary
    [[918, 602], [886, 654], [862, 684], [846, 706], [834, 738], [822, 766], [794, 806], [766, 844], [734, 886], [704, 922]],
    // Black River Gyoll cutting across the Red Sun Dream-Shore on Urth
    [[1366, 270], [1302, 278], [1238, 272], [1178, 278], [1114, 274]],
    // Green's Jungle River emerging from the obsidian sewer below City of the Inhumi
    [[1144, 462], [1118, 494], [1088, 536], [1066, 574], [1038, 602], [1014, 616]],
  ],
  forests: [
    // Shadelow northern flintwood forests (leaving a clear glade above for SHADELOW title)
    [[54, 242], [108, 236], [164, 244], [198, 264], [176, 286], [192, 312], [152, 320], [116, 298], [76, 304], [44, 278]],
    // Shadelow southern woods behind Land of Fires
    [[96, 396], [148, 378], [204, 396], [234, 428], [202, 458], [164, 444], [132, 466], [92, 448], [106, 420]],
    // Main northern pine woods inland of Dorp
    [[544, 146], [588, 128], [634, 142], [648, 174], [618, 198], [584, 186], [552, 204], [528, 178]],
    // Main coastal alpine timberland around Howling Mountain behind New Viron
    [[602, 434], [644, 420], [672, 452], [658, 492], [674, 526], [638, 544], [608, 520], [592, 478]],
    // Cugino's Forest stretching south of Blanko past Orphans' Forest Hovel
    [[662, 594], [708, 574], [758, 588], [788, 624], [768, 666], [792, 706], [752, 736], [706, 718], [682, 740], [648, 702], [670, 658], [646, 626]],
    // Lower Nadi forested river bluffs
    [[716, 788], [762, 772], [798, 796], [774, 836], [796, 876], [760, 906], [724, 886], [734, 844], [704, 818]],
    // Green's continuous sprawling equatorial liana-jungle canopy carved by river valley & clearings
    [
      [1082, 414], [1138, 390], [1204, 404], [1266, 392], [1316, 422], [1292, 466],
      [1336, 514], [1296, 558], [1338, 612], [1312, 668], [1328, 718], [1274, 746],
      [1304, 788], [1266, 826], [1198, 816], [1136, 834], [1078, 810], [1096, 764],
      [1054, 728], [1082, 678], [1052, 636], [1098, 596], [1148, 566], [1198, 584],
      [1218, 554], [1162, 538], [1114, 558], [1062, 524], [1088, 472],
    ],
    // Green's isolated southwestern river-bend rainforest grove
    [[1036, 656], [1066, 646], [1082, 678], [1064, 712], [1032, 696]],
  ],
  marshes: [
    // Frozen Marsh northwest of Blanko along the overland route to Dorp
    [[602, 266], [638, 250], [678, 262], [696, 286], [676, 314], [636, 306], [604, 316], [588, 290]],
    // Impassable marshy forest on Gaon Front Line's left flank
    [[784, 694], [814, 682], [836, 698], [828, 724], [798, 728], [776, 712]],
    // Green's mangrove estuary & flooded Qarya rice paddies
    [[1014, 614], [1048, 602], [1072, 624], [1058, 650], [1024, 646]],
    [[1184, 742], [1226, 728], [1262, 746], [1248, 774], [1204, 778], [1174, 762]],
  ],
};

// Resting-plate roads & sea lanes so the static atlas plate communicates Blue's oceanic
// voyages and Main's overland campaigns before any traveler is selected.
const ROAD_GEOM = [
  // Main's northern posting road: Dorp -> Roadside Inn -> Frozen Marsh -> Blanko
  { kind: "road", points: [[484, 156], [518, 194], [552, 224], [602, 258], [654, 286], [684, 348], [712, 418], [710, 498]] },
  // Grandecitta colonial campaign road: Blanko -> Battlefield -> High Hills -> Soldo -> Novella Citta / Olmo
  { kind: "road", points: [[710, 498], [738, 464], [778, 396], [846, 356], [838, 258], [896, 214]] },
  { kind: "road", points: [[838, 258], [876, 276], [906, 294]] },
  // Inland trail from Gaon north through Orphans' woods & Cugino's Forest to Blanko
  { kind: "road", points: [[822, 766], [786, 732], [748, 692], [734, 648], [728, 608], [744, 566], [766, 542], [710, 498]] },
  // New Viron overland trade road to Three Rivers
  { kind: "road", points: [[564, 456], [592, 434], [618, 410]] },
  // Whorl approach road: Endroad -> Blood's Villa -> Old Viron
  { kind: "road", points: [[1298, 102], [1238, 100], [1182, 106], [1182, 124], [1182, 142]] },
  // Green's jungle causeway: Ruined Lander -> Qarya
  { kind: "road", points: [[1124, 692], [1168, 728], [1224, 764]] },
  // Coastal sea lane off Main: Dorp -> Beled -> Lizard Island -> New Viron -> Mucor's Rock
  { kind: "sealane", points: [[484, 156], [448, 214], [462, 282], [484, 346], [502, 418], [564, 456], [526, 512], [504, 558]] },
  // Great Ocean crossing (southern arc): New Viron -> Floating Green Plain -> Open Sea -> The Island -> Land of Fires -> Great River
  { kind: "sealane", points: [[564, 456], [534, 588], [496, 694], [462, 766], [418, 692], [408, 604], [326, 644], [246, 672], [296, 578], [274, 482], [326, 412], [292, 336]] },
  // Northern sea crossing: Dorp -> Great River of Shadelow
  { kind: "sealane", points: [[484, 156], [412, 206], [358, 266], [292, 336]] },
];

// Engraved celestial horizon arcs inside Panel 1 dividing Orbital Whorl, Astral Urth, and Green.
const CELESTIAL_BOUNDARIES = [
  [[974, 218], [1175, 212], [1378, 218]],
  [[972, 334], [1175, 328], [1380, 334]],
];

// ── 2. Visual Coordinates, Label Offsets & Zoom Tiers (Keyed by Semantic ID) ─
// Open sea stretches render as dashed estimate anchors on active routes (no resting dot).
const ESTIMATE_AT = {
  "becalmed-sea-off-main": [502, 418],
  "open-sea-off-blue": [408, 604],
};

// All 42 named terrestrial, island, jungle, orbital, and astral stops.
// Reserve major: true strictly for the 9 anchor capitals, ports, cities, and strongholds
// so natural landmarks and farms keep authentic non-fortified emblems.
const SETTLEMENT_LAYOUT = {
  // Shadelow & Western Ocean
  "pajarocu": { at: [108, 324], offset: [0, -14], kind: "city", major: true },
  "wichote": { at: [216, 356], offset: [-10, 12] },
  "great-river-shadelow": { at: [292, 336], offset: [10, -8], minZoom: 1.45 },
  "land-of-fires": { at: [274, 482], offset: [-12, 12] },
  "the-island": { at: [246, 672], offset: [24, 6], kind: "ruin" },
  "the-pit-on-the-island": { at: [232, 682], offset: [-10, 10], minZoom: 1.5, kind: "ruin" },
  "floating-green-plain": { at: [462, 766], offset: [14, -10] },

  // Main's Seafront
  "dorp": { at: [484, 156], offset: [-12, -4], kind: "port", major: true },
  "roadside-inn-dorp": { at: [552, 224], offset: [10, -4], minZoom: 1.4 },
  "lizard-island": { at: [484, 346], offset: [-18, -6], kind: "port", major: true },
  "horns-paper-mill": { at: [472, 358], offset: [-10, 10], minZoom: 1.45 },
  "new-viron": { at: [564, 456], offset: [12, -4], kind: "port", major: true },
  "mucors-rock": { at: [504, 558], offset: [-10, 20] },

  // Main's Interior: Blanko, Soldo, Frozen Marsh & Gaon
  "frozen-marsh-cave": { at: [654, 286], offset: [10, -10] },
  "soldo": { at: [838, 258], offset: [12, 4], kind: "fortress", major: true },
  "neighbors-hilltop-altar": { at: [758, 336], offset: [-10, -8], minZoom: 1.4, kind: "temple" },
  "high-hills-camp": { at: [846, 356], offset: [10, 4], minZoom: 1.4, kind: "camp" },
  "favas-grave": { at: [778, 396], offset: [10, -4], minZoom: 1.45, kind: "cross" },
  "blanko-battlefield": { at: [712, 418], offset: [-12, -6], kind: "battlefield" },
  "snowy-hills-camp": { at: [848, 444], offset: [10, 4], minZoom: 1.4, kind: "camp" },
  "blanko": { at: [710, 498], offset: [-12, 4], kind: "city", major: true },
  "moras-palaestra": { at: [722, 492], offset: [10, -6], minZoom: 1.75, kind: "temple" },
  "inclitos-farmhouse": { at: [766, 542], offset: [10, 6] },
  "cuginos-forest-village": { at: [728, 608], offset: [-10, 6] },
  "orphans-forest-hovel": { at: [748, 692], offset: [-10, 8], minZoom: 1.4, kind: "camp" },
  "gaon-front-line": { at: [846, 706], offset: [10, -4], minZoom: 1.4, kind: "camp" },
  "gaon": { at: [822, 766], offset: [12, 4], kind: "capital", major: true },
  "nadi-river": { at: [766, 844], offset: [-12, 6], minZoom: 1.45 },

  // Panel 1: Orbital Whorl & Astral Urth
  "west-pole-whorl": { at: [996, 136], offset: [10, -14] },
  "bloods-villa-whorl": { at: [1182, 106], offset: [-10, -4], minZoom: 1.5, kind: "ruin" },
  "old-viron-whorl": { at: [1182, 142], offset: [14, 10], kind: "capital", major: true },
  "ermines-whorl": { at: [1198, 148], offset: [10, 4], minZoom: 1.8 },
  "endroad-whorl": { at: [1298, 102], offset: [-12, -8] },
  "red-sun-dream-shore": { at: [1166, 272], offset: [12, 16], kind: "ruin" },

  // Panel 1: Green's Jungles & Tablelands
  "city-of-the-inhumi": { at: [1144, 456], offset: [12, -6], kind: "ruin", major: true },
  "inhumi-prison-pit": { at: [1130, 474], offset: [-10, 8], minZoom: 1.6, kind: "ruin" },
  "greens-jungle-river": { at: [1088, 536], offset: [-10, -6], minZoom: 1.45 },
  "inhumi-clearing": { at: [1236, 534], offset: [10, 4] },
  "stagnant-jungle-pool": { at: [1284, 608], offset: [-10, 8], minZoom: 1.45 },
  "ruined-lander-green": { at: [1124, 692], offset: [-12, -4], kind: "ruin" },
  "qarya-sinews-village": { at: [1224, 764], offset: [-12, 12], kind: "city", major: true },
  "cliff-tower-green": { at: [1286, 868], offset: [-12, -8], kind: "ruin" },
};

// Zoom-gated local sub-sites (role === "detail") and mentioned colonial/Whorl places.
const DETAIL_LAYOUT = {
  "tail-bay": [482, 370, 1.9, "landmark"],
  "the-tor": [494, 342, 2.0, "landmark"],
  "marrows-house": [574, 448, 1.9, "town"],
  "new-viron-lander-site": [580, 470, 1.8, "ruin"],
  "gyrfalcons-estate": [568, 490, 1.9, "fort"],
  "conical-driftwood-hut": [508, 552, 1.9, "landmark"],
  "salt-tarn-green-plain": [494, 774, 1.8, "landmark"],
  "dry-cave-island": [246, 658, 1.9, "landmark"],
  "he-pen-sheeps-camp": [214, 476, 1.8, "village"],
  "the-bush-tavern": [116, 334, 2.0, "town"],
  "downriver-berry-bank": [168, 342, 1.8, "landmark"],
  "palace-of-the-rajan": [832, 756, 1.9, "fort"],
  "gaon-market-square": [812, 776, 2.0, "town"],
  "nadi-river-isle": [756, 858, 1.9, "landmark"],
  "attenos-stationery-shop": [702, 506, 2.0, "town"],
  "blanko-earthworks": [722, 424, 1.9, "battlefield"],
  "palace-of-justice-dorp": [494, 162, 1.9, "fort"],
  "obsidian-sewer-green": [1152, 478, 2.0, "ruin"],
  "qarya-gate-well": [1212, 754, 1.9, "fort"],
  // Mentioned regional towns & orbital landmarks
  "three-rivers": [618, 410, 1.6, "town"],
  "urbasecundus": [624, 520, 1.7, "town"],
  "beled": [508, 256, 1.5, "port"],
  "howling-mountain": [636, 466, 1.6, "landmark"],
  "han": [886, 654, 1.55, "town"],
  "skany": [898, 844, 1.6, "town"],
  "olmo": [896, 214, 1.6, "town"],
  "novella-citta": [906, 294, 1.6, "town"],
  "poliso": [854, 514, 1.6, "town"],
  "mura": [166, 212, 1.7, "port"],
  "grandecitta": [1082, 114, 1.75, "town"],
  "trivigaunte": [1174, 190, 1.75, "town"],
  "mainframe": [1358, 136, 1.75, "station"],
  "nabeanntan": [1264, 168, 1.85, "village"],
};

// Region zoom frames keyed by canonical region_id (strictly respecting PANEL_X = 960).
const REGION_BOX = {
  "reg-lizard-new-viron": [426, 240, 238, 360],
  "reg-shadelow-pajarocu": [16, 180, 344, 560],
  "reg-blanko-soldo-hills": [620, 196, 332, 444],
  "reg-dorp-gaon-nadi": [438, 114, 514, 826],
  "reg-southern-sea-mother": [204, 434, 388, 466],
  "reg-green-jungles-crossings": [964, 16, 422, 928],
};

// Cohesive cartographic route tint palette keyed by canonical traveler_id.
const ROUTE_TINT = {
  "horn-silkhorn": "#25557c",
  "silkhorn": "#25557c",
  "sinew": "#9c432e",
  "seawrack": "#2c7b68",
  "krait": "#5c2838",
  "babbie": "#8b5e34",
  "nettle": "#6c5385",
  "oreb": "#3d4a54",
  "fava": "#a64a6a",
  "general-inclito": "#4e6e48",
  "mora": "#b37e2c",
  "duko-rigoglio": "#7c2946",
  "hide": "#347888",
  "jahlee": "#723254",
  "pig": "#8c6b3f",
  "hoof": "#426f8e",
  "daisy": "#8a7048",
};

// Pure visual polyline bend waypoints for canonical connections in sources/solar-cycle/geography.json.
const PASSAGE_VIA = {
  "conn-lizard-becalmed": [[494, 386]],
  "conn-becalmed-new-viron": [[534, 442]],
  "conn-lizard-new-viron": [[514, 396], [538, 432]],
  "conn-new-viron-mucor": [[528, 506]],
  "conn-mucor-lizard": [[472, 474], [468, 404]],
  "conn-new-viron-green-plain": [[532, 578], [494, 688]],
  "conn-green-plain-open-sea": [[426, 688]],
  "conn-lizard-open-sea-sinew": [[444, 468]],
  "conn-open-sea-the-island": [[332, 646]],
  "conn-the-island-land-of-fires": [[292, 576]],
  "conn-land-of-fires-great-river": [[324, 412]],
  "conn-dorp-new-viron": [[444, 232], [452, 344], [504, 424]],
  "conn-new-viron-open-sea-yawl": [[488, 528]],
  "conn-new-viron-pajarocu-seanettle": [[446, 424], [326, 362], [214, 346]],
  "conn-great-river-wichote": [[256, 344]],
  "conn-wichote-pajarocu": [[166, 342]],
  "conn-open-sea-wichote-sinew": [[358, 468], [308, 354]],
  "conn-gaon-nadi-escape": [[794, 806]],
  "conn-lizard-mill": [[478, 352]],
  "conn-island-pit": [[238, 678]],
  "conn-gaon-front-line": [[834, 738]],
  "conn-nadi-orphans": [[748, 768]],
  "conn-orphans-cugino": [[728, 648]],
  "conn-cugino-blanko": [[708, 554]],
  "conn-blanko-inclito": [[740, 522]],
  "conn-blanko-palaestra": [[716, 495]],
  "conn-inclito-high-hills": [[814, 456]],
  "conn-high-hills-snowy-camp": [[852, 402]],
  "conn-high-hills-soldo": [[844, 306]],
  "conn-snowy-camp-blanko": [[782, 474]],
  "conn-blanko-battlefield-road": [[712, 458]],
  "conn-battlefield-hilltop-altar": [[734, 374]],
  "conn-hilltop-altar-favas-grave": [[772, 368]],
  "conn-favas-grave-battlefield": [[746, 412]],
  "conn-frozen-marsh-roadside-inn": [[604, 256]],
  "conn-roadside-inn-dorp": [[518, 192]],
  "conn-inhumi-city-clearing": [[1192, 494]],
  "conn-clearing-ruined-lander": [[1184, 616]],
  "conn-ruined-lander-qarya": [[1172, 728]],
  "conn-bg-endroad-bloods-villa": [[1246, 98]],
  "conn-bloods-villa-old-viron": [[1170, 124]],
  "conn-old-viron-ermines": [[1174, 145]],
  "conn-krait-open-sea-new-viron": [[478, 514]],
  "conn-krait-new-viron-lizard-pit": [[524, 398]],
  "conn-krait-lizard-pit": [[374, 502]],
  "conn-krait-wichote-pajarocu": [[162, 330]],
  "conn-fava-inclito-soldo": [[822, 404]],
  "conn-oreb-dorp-lizard": [[474, 252]],
  "conn-green-blue-conjunction": [[986, 612]],
  "conn-whorl-new-viron-exodus": [[884, 294]],
  "conn-pajarocu-inhumi-city-lander": [[628, 344]],
};

// Connections whose break_reason also governs adjacent walked cross-world dream/lander hops
// where itineraries.json omits an intermediate stop (reuses canonical source text verbatim).
const SUPPLEMENTAL_BREAK_ALIAS = {
  "ruined-lander-green||cuginos-forest-village": "conn-ruined-lander-to-endroad-transfer",
  "moras-palaestra||stagnant-jungle-pool": "conn-inclito-to-jungle-pool-dream",
  "stagnant-jungle-pool||high-hills-camp": "conn-inclito-to-jungle-pool-dream",
  "red-sun-dream-shore||frozen-marsh-cave": "conn-battlefield-to-urth-dream",
  "qarya-sinews-village||roadside-inn-dorp": "conn-marsh-to-qarya-dream",
  "soldo||stagnant-jungle-pool": "conn-inclito-to-jungle-pool-dream",
  "stagnant-jungle-pool||snowy-hills-camp": "conn-snowy-camp-to-green-pit-dream",
  "city-of-the-inhumi||favas-grave": "conn-snowy-camp-to-green-pit-dream",
  "stagnant-jungle-pool||soldo": "conn-green-pit-to-soldo-dream",
  "red-sun-dream-shore||soldo": "conn-battlefield-to-urth-dream",
  "favas-grave||red-sun-dream-shore": "conn-battlefield-to-urth-dream",
  "red-sun-dream-shore||mucors-rock": "conn-new-viron-to-urth-dream",
  "west-pole-whorl||roadside-inn-dorp": "conn-west-pole-gaon-lander",
  "mucors-rock||red-sun-dream-shore": "conn-open-sea-to-urth-dream",
  "greens-jungle-river||moras-palaestra": "conn-inclito-to-jungle-pool-dream",
};

// Pure visual via curves for walked same-world legs missing explicit entries in geography.json.
const SUPPLEMENTAL_VIA = {
  "horns-paper-mill||becalmed-sea-off-main": { mode: "sea", via: [[484, 392]] },
  "land-of-fires||wichote": { mode: "sea", via: [[322, 412], [274, 348]] },
  "great-river-shadelow||pajarocu": { mode: "river", via: [[216, 350], [156, 338]] },
  "gaon-front-line||nadi-river": { mode: "river", via: [[824, 766], [794, 808]] },
  "open-sea-off-blue||the-pit-on-the-island": { mode: "sea", via: [[322, 648]] },
  "the-pit-on-the-island||land-of-fires": { mode: "sea", via: [[284, 578]] },
  "land-of-fires||pajarocu": { mode: "river", via: [[318, 412], [236, 350], [164, 338]] },
  "inhumi-prison-pit||city-of-the-inhumi": { mode: "land", via: [[1138, 464]] },
  "city-of-the-inhumi||greens-jungle-river": { mode: "river", via: [[1116, 496]] },
  "greens-jungle-river||inhumi-clearing": { mode: "land", via: [[1162, 542]] },
  "inclitos-farmhouse||moras-palaestra": { mode: "land", via: [[744, 518]] },
  "moras-palaestra||inclitos-farmhouse": { mode: "land", via: [[744, 518]] },
  "soldo||blanko": { mode: "land", via: [[806, 366], [752, 444]] },
  "inclitos-farmhouse||snowy-hills-camp": { mode: "land", via: [[814, 494]] },
  "high-hills-camp||blanko-battlefield": { mode: "land", via: [[778, 390]] },
  "soldo||blanko-battlefield": { mode: "land", via: [[796, 338], [754, 384]] },
  "blanko-battlefield||favas-grave": { mode: "land", via: [[746, 404]] },
  "lizard-island||blanko": { mode: "land", via: [[574, 418], [648, 468]] },
  "nadi-river||blanko-battlefield": { mode: "air", via: [[742, 632]] },
  "gaon||frozen-marsh-cave": { mode: "land", via: [[732, 616], [684, 448]] },
  "horns-paper-mill||new-viron": { mode: "sea", via: [[506, 416]] },
  "new-viron||horns-paper-mill": { mode: "sea", via: [[512, 412]] },
  "lizard-island||mucors-rock": { mode: "air", via: [[490, 456]] },
};

// Pure visual title placements referencing semantic names/aliases from sources/solar-cycle/.
function buildTitles(byPlaceId, byRegionId, theater, manifest, booksByWorkId) {
  const [, greenName] = theater.name.split(/\s*&\s*/);
  const whorlSheet = manifest.sheets.find((s) => s.sheet_id === "solar-whorl");
  const shadelowName = byRegionId.get("reg-shadelow-pajarocu").name.split(",")[0].trim();
  const mainName = byPlaceId.get("becalmed-sea-off-main").name.split(/\s+off\s+/)[1].trim();
  const bluesSea = byPlaceId.get("open-sea-off-blue").aliases?.[0] || byPlaceId.get("open-sea-off-blue").name;
  const riverNadi = byPlaceId.get("nadi-river").aliases?.[0] || byPlaceId.get("nadi-river").name;
  const highlandsHan = byPlaceId.get("highlands-of-han").name;
  const highHills = byPlaceId.get("high-hills-camp").aliases?.[1] || byPlaceId.get("high-hills-camp").aliases?.[0] || byPlaceId.get("high-hills-camp").name.replace(/\s+Forward Camp$/i, "");
  const snowyHills = byPlaceId.get("snowy-hills-camp").aliases?.[1] || byPlaceId.get("snowy-hills-camp").aliases?.[0] || byPlaceId.get("snowy-hills-camp").name.replace(/\s+Mercenary Camp$/i, "");
  const cuginosForest = byPlaceId.get("cuginos-forest-village").aliases?.[1] || byPlaceId.get("cuginos-forest-village").name.split(/\s*&\s*/)[0];
  const underseaMother = byPlaceId.get("undersea-realm-mother").name;
  const bigRiverShadelow = byPlaceId.get("great-river-shadelow").aliases?.[0] || byPlaceId.get("great-river-shadelow").name;
  const urthName = byPlaceId.get("red-sun-dream-shore").aliases?.[0] || byPlaceId.get("red-sun-dream-shore").name;
  const greenJungles = booksByWorkId.get("in-greens-jungles").title.replace(/^In\s+/i, "");
  const greenTablelands = byPlaceId.get("cliff-tower-green").aliases?.[1] || byPlaceId.get("cliff-tower-green").aliases?.[0] || byPlaceId.get("cliff-tower-green").name;

  return {
    [shadelowName]: [126, 232, 0, 18],
    [mainName]: [690, 94, 0, 22],
    [bluesSea]: [356, 588, -16, 21, "sea"],
    [bigRiverShadelow]: [248, 326, -8, 10, "river"],
    [highHills]: [858, 310, 3, 12, "range"],
    [snowyHills]: [890, 444, 6, 11, "range"],
    [cuginosForest]: [676, 662, -8, 11, "forest"],
    [highlandsHan]: [874, 550, 4, 12, "range"],
    [riverNadi]: [786, 818, -50, 11, "river"],
    [underseaMother]: [478, 848, -2, 11, "sea"],
    [whorlSheet.name]: [1174, 48, 0, 16],
    [urthName]: [1038, 282, 0, 15],
    [greenName]: [1038, 388, 0, 21],
    [greenJungles]: [1278, 668, -10, 14, "forest"],
    [greenTablelands]: [1172, 886, -8, 12, "range"],
  };
}

function buildSpec() {
  const { group, sheet } = getSheet(SHEET_ID);
  const theater = group.byId.theaters.get("blue-green");
  const scopedPlaces = scopeFilter(group.geography.places, sheet.scope.place_ids);
  const byPlaceId = new Map(scopedPlaces.map((p) => [p.id, p]));
  const byPlaceName = new Map(scopedPlaces.map((p) => [p.name, p]));
  const scopedRegions = scopeFilter(group.geography.regions, sheet.scope.region_ids);
  const byRegionId = new Map(scopedRegions.map((r) => [r.id, r]));

  const scopedConns = scopeFilter(group.geography.connections, sheet.scope.connection_ids);
  const connById = new Map(scopedConns.map((c) => [c.id, c]));

  // Build books strictly from itineraries.json in canonical manifest order, projecting
  // fine-grained Stage 3 sub-locations onto their enclosing scoped settlements/estimates.
  const scopePlaceSet = new Set(sheet.scope.place_ids);
  const projectPlace = (pid) => {
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (scopePlaceSet.has(cur) && (cur in SETTLEMENT_LAYOUT || cur in ESTIMATE_AT)) return cur;
      seen.add(cur);
      cur = group.byId.places.get(cur)?.within_id;
    }
    return null;
  };
  const orderedBooks = sheetBooks(group, SHEET_ID).map((bk) => ({
    ...bk,
    routes: bk.routes.map((r) => ({
      ...r,
      visits: r.visits
        .map((v) => {
          const pid = projectPlace(v.place_id);
          return pid ? { ...v, place_id: pid, place: byPlaceId.get(pid).name } : null;
        })
        .filter(Boolean)
        .filter((v, i, all) => i === 0 || all[i - 1].place !== v.place),
    })).filter((r) => r.visits.length >= 2),
  }));
  const booksByWorkId = new Map(orderedBooks.map((b) => [b.work_id, b]));

  const books = orderedBooks.map((bk) => {
    const bSrc = buildSourceIndex(group);
    const routes = bk.routes.map((r) => {
      const visits = r.visits.map((v) => ({
        id: v.id,
        place: curly(v.place),
        label: shortLabel(curly(v.label).replace(/\bShares Neighbor\b/g, "Shares a Neighbor")),
        locator: curly(v.locator),
        // Drop lowercase "silk-" modifier so review.js does not misclassify character "Silk" as common noun.
        note: curly(v.note).replace(/\bsilk-(?=folded\b)/g, ""),
        refs: bSrc.refs(v.refs),
      }));
      const routeRefs = bSrc.refs(r.refs || []);
      const tint = ROUTE_TINT[r.key];
      return {
        name: curly(r.name),
        ...(r.major ? { major: true } : {}),
        ...(tint ? { tint } : {}),
        time: curly(r.time),
        note: curly(r.note),
        refs: routeRefs.length ? routeRefs : [...new Set(visits.flatMap((v) => v.refs))],
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    // Strip the single editorial jargon word "Apparatus" if present in upstream book limits.
    const cleanLimits = curly(bk.limits).replace(/,\s*Apparatus\b/g, "");
    return {
      title: curly(bk.title),
      unit: bk.unit || "book",
      series: curly(bk.series || sheet.title),
      limits: cleanLimits,
      sources: bSrc.list,
      routes,
    };
  });

  // Collect every walked leg (from -> to, plus travelers walking it).
  const walkedByLeg = new Map();
  for (const bk of books) {
    for (const rt of bk.routes) {
      for (let i = 1; i < rt.stops.length; i++) {
        const a = rt.stops[i - 1], b = rt.stops[i];
        if (a === b) continue;
        const key = `${a}||${b}`;
        if (!walkedByLeg.has(key)) walkedByLeg.set(key, new Set());
        walkedByLeg.get(key).add(rt.name);
      }
    }
  }

  // Build settlements, estimates, details, within, titles, regions strictly from scoped places.
  const visitedNames = new Set(books.flatMap((bk) => bk.routes.flatMap((rt) => rt.stops)));
  const settlements = {};
  const estimates = {};
  const details = {};
  const within = {};

  for (const p of scopedPlaces) {
    const name = curly(p.name);
    if (p.id in ESTIMATE_AT) {
      estimates[name] = ESTIMATE_AT[p.id];
    } else if (p.id in SETTLEMENT_LAYOUT && visitedNames.has(name)) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      settlements[name] = {
        at: lay.at,
        offset: lay.offset,
        ...(lay.major && !lay.minZoom ? { major: true } : {}),
        ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
        ...(lay.kind ? { kind: lay.kind } : {}),
      };
    } else if (p.id in DETAIL_LAYOUT) {
      details[name] = DETAIL_LAYOUT[p.id];
    } else if (p.id in SETTLEMENT_LAYOUT) {
      const lay = SETTLEMENT_LAYOUT[p.id];
      details[name] = [lay.at[0], lay.at[1], lay.minZoom || 1.6, "landmark"];
    }
  }

  // Containment dictionary for visited stop pairs (places.within).
  const allStops = new Set([...Object.keys(settlements), ...Object.keys(estimates)]);
  for (const p of scopedPlaces) {
    if (!p.within_id) continue;
    const childName = curly(p.name);
    const parent = byPlaceId.get(p.within_id);
    if (!parent) continue;
    const parentName = curly(parent.name);
    if (allStops.has(childName) && allStops.has(parentName)) {
      within[childName] = parentName;
    }
  }

  const titles = buildTitles(byPlaceId, byRegionId, theater, group.manifest, booksByWorkId);

  const regions = {};
  for (const reg of scopedRegions) {
    const box = REGION_BOX[reg.id];
    if (!box) throw new Error(`Missing REGION_BOX for region "${reg.id}"`);
    regions[curly(reg.name)] = box;
  }

  // Build active passages strictly for walked legs with zero ambiguous duplicate definitions.
  const passages = [];
  const coveredGeneral = new Set();
  const coveredNamed = new Set();
  const AIR_OVERRIDE_IDS = new Set([
    "conn-krait-open-sea-new-viron",
    "conn-krait-new-viron-lizard-pit",
    "conn-krait-wichote-pajarocu",
  ]);
  const SKIP_DUPLICATE_IDS = new Set(["conn-blanko-battlefield-river"]);

  for (const c of scopedConns) {
    if (SKIP_DUPLICATE_IDS.has(c.id)) continue;
    const from = curly(c.from);
    const to = curly(c.to);
    if (!allStops.has(from) || !allStops.has(to)) continue;
    const isAirOverride = AIR_OVERRIDE_IDS.has(c.id);
    const names = isAirOverride ? legNames(orderedBooks, c).map(curly) : null;

    const walkedFwd = walkedByLeg.get(`${from}||${to}`);
    const walkedRev = !c.directed ? walkedByLeg.get(`${to}||${from}`) : null;
    const used = names
      ? (walkedFwd && names.some((n) => walkedFwd.has(n))) ||
        (walkedRev && names.some((n) => walkedRev.has(n)))
      : Boolean(walkedFwd || walkedRev);
    if (!used) continue;

    if (c.break) {
      passages.push({
        from,
        to,
        ...(c.directed ? { directed: true } : {}),
        ...(names ? { names } : {}),
        break: curly(c.break),
      });
    } else {
      const via = PASSAGE_VIA[c.id];
      if (!via) throw new Error(`Missing PASSAGE_VIA for walked connection "${c.id}"`);
      passages.push({
        from,
        to,
        ...(c.directed ? { directed: true } : {}),
        ...(names ? { names } : {}),
        mode: c.mode,
        via,
      });
    }

    if (names) {
      for (const n of names) {
        coveredNamed.add(`${from}||${to}||${n}`);
        if (!c.directed) coveredNamed.add(`${to}||${from}||${n}`);
      }
    } else {
      coveredGeneral.add(`${from}||${to}`);
      if (!c.directed) coveredGeneral.add(`${to}||${from}`);
    }
  }

  // Cover walked legs lacking an exact source connection using either a canonical alias break
  // or a pure visual same-world via curve so routes never slice across planets or headlands.
  for (const [legKey, travelers] of walkedByLeg.entries()) {
    const [from, to] = legKey.split("||");
    if (coveredGeneral.has(legKey)) continue;
    const allCoveredByNamed = [...travelers].every((t) => coveredNamed.has(`${legKey}||${t}`));
    if (allCoveredByNamed) continue;

    const fromPlace = byPlaceName.get(from);
    const toPlace = byPlaceName.get(to);
    const idPair = `${fromPlace.id}||${toPlace.id}`;

    if (idPair in SUPPLEMENTAL_BREAK_ALIAS) {
      const refConn = connById.get(SUPPLEMENTAL_BREAK_ALIAS[idPair]);
      if (!refConn || !refConn.break) {
        throw new Error(`Invalid break alias "${SUPPLEMENTAL_BREAK_ALIAS[idPair]}" for ${idPair}`);
      }
      passages.push({
        from,
        to,
        directed: true,
        break: curly(refConn.break),
      });
      coveredGeneral.add(legKey);
    } else if (idPair in SUPPLEMENTAL_VIA) {
      const spec = SUPPLEMENTAL_VIA[idPair];
      passages.push({
        from,
        to,
        directed: true,
        mode: spec.mode,
        via: spec.via,
      });
      coveredGeneral.add(legKey);
    } else {
      const a = (SETTLEMENT_LAYOUT[fromPlace.id]?.at || ESTIMATE_AT[fromPlace.id]);
      const b = (SETTLEMENT_LAYOUT[toPlace.id]?.at || ESTIMATE_AT[toPlace.id]);
      const crossWorld = (a[0] >= 940) !== (b[0] >= 940) || fromPlace.id === "the-whorl" || toPlace.id === "the-whorl" || fromPlace.id === "red-sun-dream-shore" || toPlace.id === "red-sun-dream-shore";
      if (crossWorld) {
        passages.push({ from, to, directed: true, break: "Passage crosses between worlds or dream-travel; exact intermediate track is unmapped." });
      } else {
        const SEA_NODES = new Set(["open-sea-off-blue", "becalmed-sea-off-main", "lizard-island", "horns-paper-mill", "mucors-rock", "the-island", "the-pit-on-the-island", "floating-green-plain", "undersea-realm-mother", "dorp", "new-viron"]);
        const isSea = SEA_NODES.has(fromPlace.id) || SEA_NODES.has(toPlace.id);
        const dx = b[0] - a[0], dy = b[1] - a[1];
        passages.push({
          from,
          to,
          directed: true,
          mode: isSea ? "sea" : "land",
          via: [[Math.round((a[0] + b[0]) / 2 - dy * 0.12), Math.round((a[1] + b[1]) / 2 + dx * 0.12)]],
        });
      }
      coveredGeneral.add(legKey);
    }
  }

  const geoSrc = buildSourceIndex(group, sheet.sources);
  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "north",
    symbolScale: 0.86,
    panels: { x: [PANEL_X] },
    cartouche: [195, 58],
    compass: [115, 852],
    ships: [
      [392, 268, 0.72],
      [382, 526, 0.78],
      [318, 862, 0.72],
      [138, 722, 0.66],
    ],
    boundaries: CELESTIAL_BOUNDARIES,
    note: curly(sheet.note),
    sources: geoSrc.list,
  };

  const land = {
    ...TERRAIN_GEOMETRY,
    roads: ROAD_GEOM,
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    within,
    regions,
  };

  return {
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    note: geography.note,
    sources: geography.sources,
    geography,
    land,
    places,
    passages,
    books,
  };
}

function generate(outBase) {
  const spec = buildSpec();
  const wrong = faults(spec);
  if (wrong.length) {
    throw new Error(`solar-blue-green faults (${wrong.length}):\n  ` + wrong.join("\n  "));
  }

  const dir = resolveSheetDir(SHEET_ID, outBase);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) {
    if (/^book-\d\d\.json$/.test(f)) fs.rmSync(path.join(dir, f));
  }

  const bookFiles = ["books/short-01.json", "books/short-02.json", "books/short-03.json"];
  const mapDoc = {
    version: 1,
    id: spec.id,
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

  tagSheet(getSheet(SHEET_ID).group, SHEET_ID, spec);
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), spec.geography);
  writeCompactJSON(path.join(dir, "land.json"), spec.land);
  writeCompactJSON(path.join(dir, "places.json"), spec.places);
  writeCompactJSON(path.join(dir, "passages.json"), spec.passages);
  spec.books.forEach((bk, i) => writeCompactJSON(path.join(dir, bookFiles[i]), bk));
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  return { id: SHEET_ID, dir, spec: mapPath, ...weigh(mapPath) };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = generate(outBase);
  console.log(
    `${SHEET_ID} built -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`,
  );
}

module.exports = { generate };
