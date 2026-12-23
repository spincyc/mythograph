// Pure visual cartographic renderer for Sheet 1: coldfire (land chart).
// Holds ONLY coastline/terrain geometry, visual coordinates, route tints, passage bends,
// zoom thresholds, and plate chrome. All literary prose, places metadata, connections,
// itineraries, visits, and citations load exclusively from sources/coldfire/ via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { faults, weigh } = require("../../kit/write");
const {
  loadColdfireSheet,
  buildSourceIndex,
  validateCrossLinks,
  writeCompactJSON,
  writeStage,
  resolveSheetDir,
  sheetBooks,
  placeTier,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");

const SHEET_ID = "coldfire";

// ── 1. Sculpted Three-Continent Coastlines, Relief, Rivers & Biomes ──────────
const WEST_NORTH_COAST = [
  [572, -40], [130, -40], [108, 22], [76, 64], [98, 110], [60, 152], [76, 198],
  [48, 246], [74, 296], [68, 346], [106, 386], [156, 412], [204, 444], [236, 424],
  [264, 412], [304, 420], [348, 434], [392, 424], [442, 436], [488, 420], [536, 412],
  [578, 424], [606, 400], [620, 366], [594, 330], [614, 288], [586, 246], [618, 202],
  [592, 160], [568, 118], [594, 72], [554, 28],
];

const WEST_SOUTH_COAST = [
  [56, 516], [110, 496], [168, 516], [224, 494], [268, 514], [312, 510], [336, 526],
  [358, 508], [390, 516], [434, 492], [478, 506], [510, 490], [546, 494], [598, 474],
  [646, 498], [664, 544], [642, 588], [668, 636], [646, 684], [658, 734], [628, 782],
  [594, 818], [554, 840], [512, 818], [474, 842], [436, 804], [396, 824], [364, 868],
  [318, 842], [276, 884], [226, 864], [176, 890], [122, 856], [76, 814], [52, 764],
  [74, 718], [48, 668], [74, 622], [50, 574],
];

const MORGOT_COAST = [
  [256, 456], [262, 444], [276, 440], [290, 446], [294, 458],
  [286, 468], [276, 464], [272, 456], [268, 466], [258, 466],
];

const NOVATLANTIS_NORTH = [
  [728, 468], [738, 452], [752, 456], [762, 446], [766, 466], [756, 478], [744, 472], [734, 480],
];
const NOVATLANTIS_MID = [
  [756, 526], [766, 512], [784, 518], [790, 532], [776, 542], [766, 534], [754, 540],
];
const FIRE_ISLANDS_COAST = [
  [742, 668], [752, 650], [768, 654], [782, 646], [788, 668], [776, 684], [762, 676], [750, 686],
];

const EAST_CONTINENT_COAST = [
  [1440, -40], [920, -40], [914, 24], [894, 76], [918, 128], [898, 178], [916, 214],
  [964, 218], [1014, 198], [1078, 192], [1124, 206], [1146, 232], [1134, 256], [1088, 268],
  [1024, 274], [966, 264], [924, 254], [892, 286], [912, 324], [898, 366], [928, 404],
  [962, 442], [986, 478], [1040, 504], [1096, 526], [1138, 512], [1166, 524], [1198, 508],
  [1246, 526], [1298, 514], [1354, 534], [1404, 518], [1440, 524],
];

const SOUTH_EAST_COAST = [
  [1440, 616], [1382, 628], [1326, 612], [1268, 634], [1212, 618], [1164, 628], [1132, 616],
  [1088, 634], [1042, 658], [1004, 686], [968, 722], [946, 764], [962, 812], [934, 862],
  [954, 912], [986, 954], [1016, 990], [1440, 990],
];

const TERRAIN_GEOMETRY = {
  coast: [
    WEST_NORTH_COAST,
    WEST_SOUTH_COAST,
    MORGOT_COAST,
    NOVATLANTIS_NORTH,
    NOVATLANTIS_MID,
    FIRE_ISLANDS_COAST,
    EAST_CONTINENT_COAST,
    SOUTH_EAST_COAST,
  ],
  lakes: [
    [[1184, 414], [1192, 400], [1208, 398], [1222, 408], [1224, 424], [1212, 438], [1194, 438], [1182, 428]],
    [[1124, 858], [1132, 846], [1150, 846], [1162, 858], [1158, 872], [1142, 878], [1126, 870]],
  ],
  ridges: [
    [[218, 194], [258, 186], [298, 188], [334, 184]],
    [[372, 184], [406, 180], [446, 182]],
    [[492, 184], [534, 192], [572, 206]],
    [[324, 114], [356, 94], [390, 112]],
    [[272, 266], [306, 272], [342, 264]],
    [[102, 96], [142, 128], [188, 146]],
    [[188, 524], [196, 566], [192, 608]],
    [[190, 668], [194, 742], [184, 818]],
    [[462, 524], [472, 598], [464, 676], [474, 748], [462, 804]],
    [[612, 514], [632, 572], [636, 628], [616, 686], [592, 742]],
    [[1170, 126], [1196, 166], [1222, 206], [1272, 228]],
    [[1106, 286], [1098, 354], [1114, 422], [1102, 476]],
    [[1268, 324], [1284, 396], [1276, 466]],
    [[1054, 684], [1042, 748], [1066, 818], [1052, 892]],
    [[1354, 678], [1368, 756], [1352, 838], [1366, 908]],
  ],
  hills: [
    [[448, 62], [496, 52], [544, 70]],
    [[104, 314], [152, 326], [192, 314]],
    [[406, 396], [454, 386], [502, 392]],
    [[218, 588], [254, 574], [282, 590]],
    [[244, 796], [304, 782], [362, 794]],
    [[534, 536], [574, 548], [602, 534]],
    [[968, 96], [1036, 86], [1102, 102]],
    [[1284, 286], [1342, 272], [1388, 292]],
    [[1128, 488], [1178, 476], [1234, 488]],
    [[1104, 672], [1168, 664], [1238, 674]],
  ],
  rivers: [
    [[204, 158], [182, 206], [164, 262], [144, 316], [124, 376]],
    [[314, 278], [354, 316], [394, 332], [442, 356], [492, 382], [534, 412]],
    [[328, 796], [354, 718], [368, 646], [352, 566], [338, 520]],
    [[542, 668], [528, 606], [516, 554], [510, 492]],
    [[1366, 94], [1294, 134], [1218, 174], [1148, 204], [1118, 212]],
    [[1198, 294], [1214, 354], [1204, 400]],
    [[1206, 438], [1222, 482], [1244, 522]],
    [[1246, 792], [1184, 804], [1144, 846], [1102, 814], [1056, 774], [1012, 742], [972, 722]],
  ],
  forests: [
    [[226, 248], [256, 222], [298, 232], [342, 214], [384, 234], [404, 268], [384, 296], [398, 336], [368, 366], [334, 386], [294, 376], [258, 392], [228, 368], [216, 332], [232, 294]],
    [[114, 172], [146, 152], [184, 158], [208, 182], [192, 204], [158, 198], [136, 216], [110, 206]],
    [[104, 254], [134, 248], [148, 274], [132, 296], [102, 286], [96, 268]],
    [[234, 568], [272, 548], [308, 564], [324, 594], [296, 622], [264, 610], [236, 626], [222, 594]],
    [[942, 304], [996, 290], [1054, 304], [1082, 338], [1062, 374], [1082, 418], [1048, 448], [1014, 426], [992, 386], [934, 358]],
    [[1138, 344], [1178, 332], [1224, 346], [1258, 372], [1246, 414], [1260, 456], [1224, 476], [1184, 462], [1146, 472], [1132, 434], [1148, 392]],
    [[1304, 358], [1346, 344], [1382, 372], [1368, 414], [1384, 452], [1342, 466], [1302, 444], [1316, 402]],
    [[1084, 642], [1138, 630], [1196, 642], [1226, 664], [1186, 678], [1136, 668], [1092, 676], [1070, 658]],
  ],
  deserts: [
    [[252, 96], [306, 68], [362, 82], [424, 74], [478, 114], [446, 158], [394, 146], [342, 162], [288, 148], [244, 134]],
    [[1092, 712], [1148, 688], [1214, 712], [1282, 688], [1336, 724], [1308, 764], [1334, 806], [1274, 824], [1212, 796], [1150, 822], [1096, 788], [1078, 746]],
    [[1108, 842], [1174, 818], [1238, 842], [1308, 820], [1336, 864], [1296, 908], [1234, 892], [1172, 912], [1112, 896], [1090, 866]],
  ],
  marshes: [
    [[478, 782], [522, 764], [572, 774], [594, 802], [562, 826], [514, 810], [474, 818]],
    [[1078, 198], [1118, 186], [1164, 198], [1156, 222], [1114, 218], [1074, 214]],
  ],
};

const ROAD_GEOM = [
  { roadId: "road-autarchy", kind: "highway", points: [[78, 622], [138, 642], [192, 656], [228, 668], [270, 678], [312, 688], [348, 738], [378, 784], [394, 818]] },
  { roadId: "road-kale", kind: "road", points: [[312, 688], [306, 646], [302, 608], [304, 560], [308, 514]] },
  { kind: "road", points: [[312, 688], [344, 668], [368, 648], [382, 584], [390, 518]] },
  { roadId: "road-raksha", kind: "road", points: [[264, 408], [318, 374], [378, 326], [426, 304], [484, 344], [536, 404]] },
  { kind: "sealane", points: [[394, 818], [484, 864], [614, 796], [704, 638], [748, 502], [814, 404], [854, 318], [912, 236], [1032, 242], [1134, 242]] },
  { kind: "sealane", points: [[1134, 242], [1008, 250], [886, 258], [856, 464], [822, 594], [762, 668], [646, 756], [518, 836], [394, 818]] },
  { kind: "sealane", points: [[1166, 514], [1152, 574], [1134, 634]] },
  { kind: "sealane", points: [[974, 724], [918, 624], [944, 504], [996, 434], [916, 362], [892, 274], [986, 244], [1134, 242]] },
];

const CANOPY_BOUNDARY = [
  [454, 808], [460, 684], [456, 534], [496, 480], [562, 468],
  [636, 480], [674, 548], [676, 654], [654, 756], [596, 834],
];

// ── 2. Visual Coordinates & Zoom Tiers Keyed Strictly by Semantic IDs ────────
const SETTLEMENT_LAYOUT = {
  "colony-camp": { at: [154, 234], offset: [-10, 4] },
  "landing-module": { at: [186, 214], offset: [10, 4], minZoom: 1.8 },
  palisade: { at: [124, 224], offset: [-10, -6], minZoom: 2.0 },
  "southwest-forest": { at: [126, 266], offset: [-10, 6], minZoom: 2.0 },
  "northern-woods": { at: [154, 182], offset: [-10, -4], minZoom: 2.0 },
  "ians-clearing": { at: [190, 174], offset: [10, -4], minZoom: 2.0 },
  "southern-gate": { at: [156, 268], offset: [10, 8], minZoom: 2.0 },
  "mount-shaitan": { at: [356, 102], offset: [12, 4] },
  "black-ridge-pass": { at: [352, 184], offset: [-8, -16] },
  "hunters-keep": { at: [304, 294], offset: [-12, 4] },
  "rural-farmhouse": { at: [196, 344], offset: [-10, 4], minZoom: 2.0 },
  "forest-borderlands": { at: [234, 356], offset: [-10, 10], minZoom: 2.0 },
  "moonlit-clearing": { at: [262, 322], offset: [-10, -6], minZoom: 2.0 },
  "stream-bed": { at: [288, 352], offset: [10, 8], minZoom: 2.0 },
  "deep-forest": { at: [328, 248], offset: [10, -4], minZoom: 2.0 },
  "river-lethe": { at: [378, 326], offset: [-10, 16] },
  sheva: { at: [426, 304], offset: [10, -4] },
  "raksha-valley": { at: [484, 344], offset: [10, 4] },
  sattin: { at: [536, 404], offset: [10, -4] },
  mordreth: { at: [264, 408], offset: [-10, -4] },
  morgot: { at: [274, 456], offset: [-12, 4] },
  "ganji-on-the-cliffs": { at: [78, 628], offset: [12, 4] },
  merentha: { at: [228, 668], offset: [10, -8] },
  jaggonath: { at: [312, 688], offset: [12, 6] },
  briand: { at: [302, 608], offset: [-10, 4] },
  lasta: { at: [368, 648], offset: [10, 4] },
  kale: { at: [308, 514], offset: [-12, 12] },
  seth: { at: [390, 518], offset: [10, 10] },
  faraday: { at: [394, 818], offset: [-12, 6] },
  "rakhland-shore": { at: [546, 494], offset: [10, 4], minZoom: 1.5 },
  "achron-river": { at: [514, 544], offset: [10, 4] },
  "hesseths-camp": { at: [546, 654], offset: [-10, 12] },
  "citadel-of-lema": { at: [616, 606], offset: [-12, -12] },
  "fire-islands": { at: [762, 668], offset: [12, 4] },
  mercia: { at: [1134, 242], offset: [12, 6] },
  "guardian-mountain": { at: [1196, 184], offset: [10, -4], minZoom: 1.6 },
  penitencia: { at: [966, 348], offset: [10, 4] },
  "kierstaad-keep": { at: [1014, 418], offset: [-12, 6] },
  "terata-island": { at: [1202, 418], offset: [12, 4] },
  esperanova: { at: [1166, 514], offset: [12, 6] },
  hellsport: { at: [1134, 634], offset: [12, 4] },
  "the-wasting": { at: [1192, 742], offset: [10, 4] },
  freeshore: { at: [974, 724], offset: [-12, 4] },
  "citadel-undying-prince": { at: [1144, 862], offset: [14, 6] },
};

const ESTIMATE_AT = {
  "erna-orbit": [76, 128],
  "tarrants-hell": [234, 774],
  "the-shelf": [484, 864],
  novatlantis: [748, 502],
  "eastern-gate": [854, 318],
  "sea-of-dreams": [1152, 574],
};

const DETAIL_LAYOUT = {
  "det-naigra-falls": [350, 566, 1.4, "landmark"],
  "det-gastine-pass": [472, 182, 1.4, "pass"],
  "det-sansha-crater": [596, 696, 1.5, "landmark"],
  "det-southern-pass": [466, 706, 1.6, "pass"],
  "det-hade": [392, 424, 1.6, "port"],
  "det-asmody": [448, 434, 1.6, "port"],
  "det-jaggonath-cathedral": [320, 680, 2.0, "fort"],
  "det-fae-shoppe": [302, 694, 2.1, "town"],
  "det-temple-of-pleasure": [292, 672, 2.0, "ruin"],
  "det-greshams-shop": [324, 698, 2.2, "town"],
  "det-senzeis-house": [306, 706, 2.2, "town"],
  "det-almarand": [944, 314, 1.5, "port"],
  "det-lural-protectorate": [1054, 344, 1.6, "town"],
  "det-especia": [1006, 464, 1.7, "port"],
  "det-tranquila": [1034, 488, 1.7, "port"],
  "det-shalona": [1068, 508, 1.7, "port"],
  "det-inland-sea-gate": [918, 236, 1.5, "port"],
  "det-black-lands-canyon": [1178, 796, 1.6, "pass"],
};

const FEATURE_TITLE_LAYOUT = {
  "feat-west-matriarchy": [122, 774, 0, 10, "polity"],
  "feat-east-autarchy": [290, 748, 0, 15, "polity"],
  "feat-rakhlands": [562, 728, 0, 14, "polity"],
  "feat-east-continent": [1262, 66, 0, 18, "polity"],
  "feat-south-continent": [1266, 926, 0, 16, "polity"],
  "feat-novatlantic": [746, 366, -12, 21, "sea"],
  "feat-serpent-straits": [440, 464, -8, 12, "sea"],
  "feat-inland-sea": [1016, 236, -4, 13, "sea"],
  "feat-sea-of-dreams": [1268, 576, 2, 14, "sea"],
  "feat-forbidden-forest": [288, 222, -4, 14, "forest"],
  "feat-divider-mtns": [174, 566, -86, 11, "range"],
  "feat-worldsend-mtns": [448, 634, -86, 11, "range"],
  "feat-black-ridge": [448, 162, 2, 13, "range"],
  "feat-the-canopy": [676, 548, 84, 11, "warning"],
  "feat-stekkis-river": [372, 594, -76, 11, "river"],
  "feat-plain-sheva": [468, 266, -3, 11, "plain"],
  "feat-novatlantis-range": [754, 564, -8, 12, "range"],
  "feat-black-lands": [1262, 816, 0, 13, "desert"],
  "feat-black-lands-river": [1100, 796, 30, 10, "river"],
};

const REGION_BOX = {
  "reg-colony-plateau": [56, 112, 210, 200],
  "reg-forest-shaitan": [178, 56, 424, 396],
  "reg-eastern-autarchy": [64, 486, 392, 386],
  "reg-rakhlands-lema": [444, 460, 244, 388],
  "reg-mercia-terata": [872, 148, 434, 404],
  "reg-wasting-black-lands": [920, 526, 456, 404],
};

const PASSAGE_VIA = {
  "conn-001": [[174, 654], [254, 676]], "conn-002": [[264, 678]], "conn-003": [[306, 646]],
  "conn-004": [[304, 560]], "conn-005": [[284, 608], [292, 558]], "conn-006": [[342, 668]],
  "conn-007": [[382, 584]], "conn-008": [[296, 484]], "conn-009": [[270, 432]],
  "conn-010": [[294, 462]], "conn-011": [[272, 392], [286, 344]], "conn-012": [[282, 356]],
  "conn-013": [[364, 294]], "conn-014": [[394, 336], [472, 376]], "conn-015": [[482, 356]],
  "conn-016": [[422, 464], [454, 404]], "conn-017": [[442, 248], [394, 208]], "conn-018": [[354, 144]],
  "conn-019": [[344, 310]], "conn-020": [[366, 256]], "conn-021": [[322, 456], [268, 568]],
  "conn-022": [[274, 346], [238, 514]], "conn-023": [[428, 608], [368, 412]], "conn-024": [[356, 754]],
  "conn-025": [[332, 434]], "conn-026": [[542, 452]], "conn-027": [[524, 524]],
  "conn-028": [[530, 598]], "conn-029": [[468, 538], [392, 544]], "conn-030": [[442, 466], [428, 636]],
  "conn-031": [[292, 558], [284, 468]], "conn-032": [[402, 474], [496, 488]], "conn-033": [[588, 622]],
  "conn-035": [[482, 742], [434, 796]], "conn-036": [[462, 464], [386, 362]], "conn-042": [[440, 844]],
  "conn-043": [[614, 788], [704, 636]], "conn-044": [[558, 766], [678, 616]], "conn-045": [[812, 406]],
  "conn-046": [[912, 236], [1032, 242]], "conn-047": [[904, 344]], "conn-048": [[1094, 266]],
  "conn-049": [[1166, 212]], "conn-050": [[686, 434], [954, 246]], "conn-051": [[918, 248], [848, 496]],
  "conn-052": [[638, 762], [516, 838]], "conn-053": [[1072, 318], [1046, 368]], "conn-054": [[1112, 416]],
  "conn-055": [[1214, 304]], "conn-056": [[1186, 466]], "conn-057": [[1158, 544]],
  "conn-058": [[1142, 604]], "conn-059": [[1164, 686]], "conn-060": [[1184, 798]],
  "conn-061": [[1248, 634]], "conn-063": [[918, 604], [946, 488]], "conn-064": [[908, 566], [898, 326], [998, 246]],
  "conn-065": [[128, 166]], "conn-066": [[96, 198]], "conn-067": [[168, 224]],
  "conn-068": [[138, 248]], "conn-069": [[124, 244]], "conn-070": [[118, 212]],
  "conn-071": [[156, 240]], "conn-072": [[138, 228]], "conn-073": [[136, 200]],
  "conn-074": [[154, 206]], "conn-075": [[172, 178]], "conn-076": [[172, 202]],
  "conn-077": [[188, 194]], "conn-078": [[138, 250]], "conn-079": [[154, 250]],
  "conn-080": [[174, 224]], "conn-081": [[214, 350]], "conn-082": [[246, 338]],
  "conn-083": [[260, 356]], "conn-084": [[276, 338]], "conn-085": [[312, 304]],
  "conn-086": [[294, 282]],
};

const ROUTE_TINT = {
  "leon-case": "#285884",
  "when-true-night-falls::leon-case": "#4c6d75",
  "ian-casca": "#5c2734",
  "angela-carmelo": "#7a5388",
  "annalise-perez": "#2e7a62",
  "pravida-rakhi": "#b06a2b",
  "gerald-tarrant": "#5c2734",
  amoril: "#6d757a",
  faith: "#b88a2e",
  "damien-vryce": "#285884",
  "ciani-faraday": "#2e7a62",
  "senzei-reese": "#b06a2b",
  hesseth: "#7a5388",
  "narilka-lessing": "#a8446c",
  "jenseny-kierstaad": "#3e8b9c",
  karril: "#b88a2e",
  "crown-of-shadows::karril": "#4f7c58",
  "andir-toshida": "#8e4d3a",
  katassah: "#607340",
  "andrys-tarrant": "#8e4d3a",
  "patriarch-jaxom": "#b88a2e",
};

function buildLandSpec() {
  const { group, sheet, buildSourceIndex: makeIndex } = loadColdfireSheet(SHEET_ID);
  const geoSrc = makeIndex(sheet.sources);

  const { road } = sheetWords(group, SHEET_ID);
  const roads = ROAD_GEOM.map((rg) => ({
    ...(rg.roadId ? { name: road(rg.roadId) } : {}),
    kind: rg.kind,
    points: rg.points,
  }));

  const land = { ...TERRAIN_GEOMETRY, roads };

  const settlements = {};
  const estimates = {};
  const details = {};
  for (const p of group.geography.places) {
    const tier = placeTier(sheet, p.id);
    if (tier === "settlement") {
      const lay = SETTLEMENT_LAYOUT[p.id];
      if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for place "${p.id}"`);
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(lay.minZoom !== undefined ? { minZoom: lay.minZoom } : {}),
        ...(p.major ? { major: true } : {}),
        kind: p.kind,
      };
    } else if (tier === "estimate") {
      const at = ESTIMATE_AT[p.id];
      if (!at) throw new Error(`Missing ESTIMATE_AT for place "${p.id}"`);
      estimates[p.name] = at;
    } else if (tier === "detail") {
      const d = DETAIL_LAYOUT[p.id];
      if (!d) throw new Error(`Missing DETAIL_LAYOUT for place "${p.id}"`);
      details[p.name] = d;
    }
  }

  const titles = {};
  for (const f of group.geography.named_features || []) {
    const t = FEATURE_TITLE_LAYOUT[f.id];
    if (!t) throw new Error(`Missing FEATURE_TITLE_LAYOUT for feature "${f.id}"`);
    titles[f.name] = t;
  }

  const regions = {};
  for (const reg of group.geography.regions || []) {
    const box = REGION_BOX[reg.id];
    if (!box) throw new Error(`Missing REGION_BOX for region "${reg.id}"`);
    regions[reg.name] = box;
  }

  const places = { settlements, estimates, details, titles, regions };

  const passages = group.geography.connections.map((c) => {
    if (c.break) {
      return { from: c.from, to: c.to, directed: true, break: c.break };
    }
    const via = PASSAGE_VIA[c.id];
    if (!via) throw new Error(`Missing PASSAGE_VIA for connection "${c.id}"`);
    return {
      from: c.from,
      to: c.to,
      ...(c.directed ? { directed: true } : {}),
      mode: c.mode,
      via,
    };
  });

  const books = sheetBooks(group, SHEET_ID).map((bk) => {
    const bSrc = buildSourceIndex(group);
    const routes = bk.routes.map((r) => {
      const visits = r.visits.map((v) => {
        const links = validateCrossLinks(group, v.links);
        return {
          id: v.id,
          place: v.place,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
          ...(links ? { links } : {}),
        };
      });
      const tint = ROUTE_TINT[`${bk.work_id}::${r.key}`] || ROUTE_TINT[r.key];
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
      unit: bk.unit || "book",
      limits: bk.limits,
      sources: bSrc.list,
      routes,
    };
  });

  const geography = {
    chart: "land",
    allEstimated: Boolean(sheet.all_estimated),
    climate: "north",
    symbolScale: 0.96,
    compass: [736, 845],
    cartouche: [745, 72],
    ships: [
      [518, 892, 0.84],
      [852, 774, 0.82],
    ],
    boundaries: [CANOPY_BOUNDARY],
    note: sheet.note,
    sources: geoSrc.list,
  };

  return {
    group,
    sheet,
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [44, 34, 1312, 892],
    note: sheet.note,
    sources: geoSrc.list,
    geography,
    land,
    places,
    passages,
    books,
  };
}

function validateInternalInvariants(sheet) {
  const { group } = sheet;
  const expectedBooks = group.manifest.volumes.map((v) => v.title);
  const allPlaces = new Set([
    ...Object.keys(sheet.places.settlements),
    ...Object.keys(sheet.places.estimates),
  ]);
  const visited = new Set();
  const walkedLegs = new Set();
  const visitIds = new Set();
  const citedSources = new Set();
  const seenNotes = new Map();
  const forbidden =
    /\b(verified|unverified|high confidence|low confidence|medium confidence|canonical|matrix|epistemic|ledger|dataset|metadata|ontology|ontological|taxonomy|provenance|telemetry|topological|topology|heuristic|paradigm|dialectic|dichotomy|dossier|substrate|trajectory|typology|vector|apparatus|archetype|archetypal|archival|audit|analytical|evidenced|interlocking|invariant|liminal|regime|schema|tapestry)\b/i;

  const errs = [];
  const fail = (msg) => errs.push(msg);

  const checkProse = (text, ctx, maxWords) => {
    if (!text) return;
    if (text.includes("!")) fail(`Exclamation mark in ${ctx}: ${text}`);
    const m = forbidden.exec(text);
    if (m) fail(`Forbidden jargon "${m[0]}" in ${ctx}: ${text}`);
    const wc = text.trim().split(/\s+/).length;
    if (wc > maxWords) fail(`Word count ${wc} > ${maxWords} in ${ctx}`);
  };

  checkProse(sheet.geography.note, "geography.note", 140);

  for (const book of sheet.books) {
    checkProse(book.limits, `${book.title}.limits`, 140);
    const usedRefs = new Set();
    for (const route of book.routes) {
      checkProse(route.note, `${route.name}.note`, 42);
      if (route.stops.length < 2) fail(`Single-stop route in ${book.title}: ${route.name}`);
      for (const r of route.refs) usedRefs.add(r);
      for (let i = 0; i < route.visits.length; i++) {
        const v = route.visits[i];
        if (visitIds.has(v.id)) fail(`Duplicate visit id: ${v.id}`);
        visitIds.add(v.id);
        visited.add(v.place);
        checkProse(v.note, `${v.id}.note`, 42);
        const capWords = v.label.trim().split(/\s+/).length;
        if (capWords > 7) fail(`Caption > 7 words (${capWords}) in ${v.id}: ${v.label}`);
        const normNote = v.note.trim().toLowerCase();
        if (seenNotes.has(normNote)) {
          fail(`Duplicate visit note across ${seenNotes.get(normNote)} and ${v.id}`);
        }
        seenNotes.set(normNote, v.id);
        for (const r of v.refs) {
          usedRefs.add(r);
          citedSources.add(book.sources[r]);
        }
        if (i > 0) walkedLegs.add(`${route.stops[i - 1]} -> ${route.stops[i]}`);
      }
    }
    for (let i = 0; i < book.sources.length; i++) {
      if (!usedRefs.has(i)) fail(`Unused source ${i} in ${book.title}: ${book.sources[i]}`);
    }
  }

  const actualTitles = sheet.books.map((b) => b.title);
  if (JSON.stringify(actualTitles) !== JSON.stringify(expectedBooks)) {
    fail(`Book order mismatch: expected ${expectedBooks.join(", ")}, got ${actualTitles.join(", ")}`);
  }

  const missingUnits = [];
  for (const [key, citeStr] of Object.entries(group.citations.sources)) {
    if (!citedSources.has(citeStr)) missingUnits.push(`${key} (${citeStr})`);
  }
  if (missingUnits.length) {
    fail(`Missing unit coverage (${missingUnits.length}/${Object.keys(group.citations.sources).length}): ` + missingUnits.join(", "));
  }

  for (const p of allPlaces) {
    if (!visited.has(p)) fail(`Unvisited place on land map: ${p}`);
  }

  const covered = new Set();
  for (const p of sheet.passages) {
    const fwd = `${p.from} -> ${p.to}`;
    const rev = `${p.to} -> ${p.from}`;
    if (covered.has(fwd)) fail(`Duplicate passage direction: ${fwd}`);
    covered.add(fwd);
    if (!p.directed) {
      if (covered.has(rev)) fail(`Duplicate reverse passage: ${rev}`);
      covered.add(rev);
    }
  }
  for (const leg of walkedLegs) {
    if (!covered.has(leg)) fail(`Walked route leg missing explicit passage: ${leg}`);
  }
  if (errs.length) throw new Error("Internal invariant errors:\n  " + errs.join("\n  "));
}

function buildLand(outBase) {
  const sheet = buildLandSpec();
  validateInternalInvariants(sheet);
  const wrong = faults({ ...sheet, geography: sheet.geography });
  if (wrong.length) throw new Error("coldfire land faults:\n  " + wrong.join("\n  "));
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const bookFiles = sheet.sheet.books.map((b) => b.file);
  const mapDoc = {
    version: 1,
    id: sheet.id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    lead: Boolean(sheet.sheet.lead),
    layout: sheet.layout,
    preview: sheet.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };
  fs.rmSync(path.join(dir, "books"), { recursive: true, force: true });
  tagSheet(sheet.group, SHEET_ID, sheet);
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), sheet.geography);
  writeCompactJSON(path.join(dir, "land.json"), sheet.land);
  writeCompactJSON(path.join(dir, "places.json"), sheet.places);
  writeCompactJSON(path.join(dir, "passages.json"), sheet.passages);
  sheet.books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")) };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = buildLand(outBase);
  console.log(
    `${SHEET_ID} built -> ${res.dir} (${(res.bytes / 1024).toFixed(1)} KiB / ${(res.limit / 1024).toFixed(0)} KiB)`,
  );
}

module.exports = { buildLand };
