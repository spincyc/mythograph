#!/usr/bin/env node
// Deterministic generator for Steven Erikson’s Kharkanas sheets (Malazan collection):
//   kharkanas             land           Kurald Galain & Western Jaghut Borderlands
//   kharkanas-genealogy   genealogy      51-node Tiste, Azathanai & Jaghut tree (0 crossings)
//   kharkanas-schism      diagram:board  Tapered 1-to-3 diverging schism plate (Light · Darkness · Shadow)
// Run from spincyc/mythograph: node tools/generators/kharkanas.js
const fs = require("node:fs");
const path = require("node:path");
const K = require("../kit/shapes");
const { tree, bands, regions } = require("../kit/tree");
const { writeJSON, weigh } = require("../kit/write");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");

const COLLECTION = "Malazan";
const SERIES = "The Kharkanas Trilogy";
const AUTHOR = "Steven Erikson";
const CATEGORY = "Fantasy";

const fod = (loc) => `Steven Erikson, Forge of Darkness (Tor, 2012), ${loc}`;
const fol = (loc) => `Steven Erikson, Fall of Light (Tor, 2016), ${loc}`;

// Chapter-grouped Track B print citations (zero web URLs, zero weak domains)
const FOD_SOURCES = [
  fod("Ch. 1–3"),
  fod("Ch. 4–6"),
  fod("Ch. 7–9"),
  fod("Ch. 10–12"),
  fod("Ch. 13–15"),
  fod("Ch. 16–18"),
  fod("Ch. 19–20"),
];
const FOL_SOURCES = [
  fol("Ch. 1–3"),
  fol("Ch. 4–6"),
  fol("Ch. 7–10"),
  fol("Ch. 11–14"),
  fol("Ch. 15–18"),
  fol("Ch. 19–22"),
  fol("Ch. 23–26"),
];
const ALL_SOURCES = [...FOD_SOURCES, ...FOL_SOURCES];

function writeStageLive(dir) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), "live\n");
}

function makeVisits(routeSlug, stops, items) {
  if (items.length !== stops.length) {
    throw Error(`Visit count mismatch for ${routeSlug}: ${items.length} vs ${stops.length}`);
  }
  return items.map((v, i) => ({
    id: `${routeSlug}/v${i + 1}`,
    place: stops[i],
    label: v.label,
    locator: v.locator,
    note: v.note,
    refs: v.refs,
  }));
}

// ============================================================================
// 1. LAND MAP: kharkanas (Hybrid Frontispiece Kurald Galain + Western Jaghut + NE Vitr)
// ============================================================================
function buildKharkanasMap() {
  // Single inland parchment landmass extending off West, South, and NW edges,
  // opening ONLY in the NE corner to the caustic Sea of Vitr bordering Glimmer Fate.
  // Articulated organic coastline (>= 65 vertices) with rocky headlands, eroded coves,
  // a sheltered bay near Vitr Shore, and a coastal inlet receiving the NE tributary.
  const vitrShore = K.rough([
    [1184, -35], [1182, -12], [1189, 8], [1178, 28], [1174, 46], [1186, 64],
    [1198, 78], [1192, 98], [1206, 114], [1222, 126], [1214, 144], [1224, 162],
    [1238, 174], [1232, 194], [1246, 212], [1262, 224], [1252, 242], [1258, 260],
    [1274, 274], [1268, 290], [1284, 304], [1302, 314], [1298, 330], [1318, 342],
    [1338, 346], [1328, 360], [1348, 372], [1368, 380], [1364, 394], [1386, 404],
    [1408, 412], [1426, 424], [1445, 435],
  ], { amp: 4.5, step: 11, seed: 29, closed: false });
  const coastPoly = [
    [-40, -35],
    ...vitrShore,
    [1445, 1005],
    [-40, 1005],
  ];

  // Canonical frontispiece rivers + western Herelech River
  // Natural valley meanders along Dorssan Ryl from northern source past Kharkanas to SE border
  const dorssanRyl = K.smooth([
    [694, -20], [716, 32], [696, 84], [722, 134], [712, 182],
    [742, 222], [768, 266], [758, 304], [786, 338], [800, 374],
    [792, 412], [818, 448], [824, 482], [856, 514], [872, 554],
    [908, 582], [928, 616], [964, 636], [984, 664], [1028, 678],
    [1062, 704], [1114, 714], [1156, 744], [1220, 762], [1284, 798],
    [1350, 826], [1416, 876],
  ], 14);

  const westernRiver = K.smooth([
    [458, 162], [478, 224], [476, 278], [504, 336], [516, 408],
    [516, 498], [546, 594], [588, 692], [616, 795], [648, 912], [656, 985],
  ], 18);

  const rivenFork = K.smooth([[406, 174], [442, 232], [476, 278]], 18);

  const herelechRiver = K.smooth([
    [322, 198], [268, 258], [202, 318], [132, 376], [52, 426], [-20, 452],
  ], 18);

  // Connected NE tributary rising from the foothills north of Neret Sorr to the Sea of Vitr inlet
  const eastTributary = K.smooth([
    [1106, 444], [1142, 424], [1182, 418], [1218, 396], [1262, 384], [1298, 360], [1338, 346],
  ], 14);

  // Mountain ridges (Arudine Hills NW, Riven West Marches with Sedis pass, Dorssan ridge, Mines/Forgings south, Eastern hills)
  const ridges = [
    K.smooth([[64, 124], [148, 108], [238, 114], [326, 128]], 22),
    K.smooth([[92, 148], [182, 134], [278, 142]], 22),
    K.smooth([[368, 198], [452, 166], [528, 150], [574, 152]], 22),
    K.smooth([[646, 148], [716, 136], [798, 128], [886, 152]], 22),
    K.smooth([[292, 274], [374, 260], [442, 294], [456, 344], [398, 376]], 22),
    K.smooth([[594, 196], [656, 186], [704, 218], [728, 274], [744, 342], [768, 418], [792, 488], [848, 548]], 22),
    K.smooth([[678, 566], [732, 588], [786, 616], [842, 608]], 20),
    K.smooth([[684, 636], [752, 668], [812, 718], [898, 744], [976, 782], [1048, 824]], 22),
    K.smooth([[1098, 558], [1166, 568], [1238, 558], [1282, 596], [1234, 656], [1194, 686], [1258, 738]], 22),
    K.smooth([[1152, 456], [1218, 472], [1286, 486], [1328, 532]], 20),
    K.smooth([[58, 286], [116, 268], [184, 278]], 20),
    K.smooth([[48, 652], [96, 618], [156, 614]], 20),
    K.smooth([[672, 876], [758, 864], [856, 882], [952, 876]], 22),
  ];

  const hills = [
    K.smooth([[444, 326], [534, 338], [618, 326]], 20),
    K.smooth([[626, 446], [702, 466], [752, 496]], 20),
    K.smooth([[964, 444], [1052, 434], [1142, 452]], 20),
    K.smooth([[252, 568], [326, 594], [392, 636]], 22),
    K.smooth([[1012, 684], [1096, 706], [1174, 728]], 20),
    K.smooth([[884, 242], [958, 254], [1028, 240]], 22),
  ];

  // Forests carefully shaped so settlement labels sit cleanly on clear parchment
  const forests = [
    // Youth Forest (east of Purake/Enes, north of Kharkanas, with western bank clear for hold labels)
    K.rough([
      [856, 342], [916, 322], [964, 366], [984, 436],
      [974, 514], [946, 548], [898, 518], [852, 448], [842, 386],
    ], { amp: 5, step: 22, seed: 3 }),
    // Old Forest (northwest of Kharkanas, immediately beside Hust Hold per FoD Ch. 3 & frontispiece)
    K.rough([
      [866, 580], [908, 582], [924, 608], [906, 626], [872, 616], [858, 598],
    ], { amp: 4, step: 18, seed: 7 }),
    // Suruth Common (southwest of Kharkanas)
    K.rough([
      [918, 668], [968, 664], [984, 688], [956, 704], [914, 694],
    ], { amp: 4, step: 18, seed: 11 }),
    // Dracons wood (west of Dracons Hold)
    K.rough([
      [718, 276], [744, 274], [748, 314], [724, 322], [712, 298],
    ], { amp: 3, step: 16, seed: 13 }),
    // Abara woods
    K.rough([
      [536, 428], [568, 424], [576, 456], [546, 466], [528, 448],
    ], { amp: 3, step: 16, seed: 17 }),
    // Eastern wood SE of Neret Sorr
    K.rough([
      [1262, 646], [1334, 634], [1358, 694], [1316, 738], [1258, 708],
    ], { amp: 5, step: 22, seed: 23 }),
  ];

  // Four tarns in Valley of Tarns (canonical lakes between Kharkanas and Neret Sorr)
  const lakes = [
    K.rough([[1062, 604], [1076, 602], [1078, 614], [1064, 616]], { amp: 2, step: 6, seed: 31 }),
    K.rough([[1094, 612], [1112, 610], [1114, 622], [1096, 624]], { amp: 2, step: 6, seed: 37 }),
    K.rough([[1072, 626], [1088, 624], [1090, 634], [1074, 636]], { amp: 2, step: 6, seed: 41 }),
    K.rough([[1124, 602], [1138, 600], [1140, 610], [1126, 612]], { amp: 2, step: 6, seed: 43 }),
  ];

  // Bareth Solitude (dry limestone seabed) & Glimmer Fate (acid-swept plain)
  // Sculpted as organic multi-lobed basins (rectFill < 0.65) rather than rectangular blocks.
  const deserts = [
    K.rough([
      [318, 326], [356, 316], [374, 354], [434, 372], [456, 412], [420, 444],
      [448, 498], [416, 548], [364, 574], [344, 532], [306, 514], [282, 466],
      [318, 432], [292, 384], [304, 344],
    ], { amp: 5, step: 22, seed: 53 }),
    K.rough([
      [924, 152], [978, 124], [1038, 138], [1096, 106], [1154, 120], [1140, 168],
      [1192, 196], [1214, 248], [1178, 294], [1212, 336], [1146, 348], [1092, 310],
      [1050, 340], [998, 314], [1022, 266], [962, 248], [916, 212],
    ], { amp: 5, step: 22, seed: 59 }),
  ];

  const roads = [
    { name: "Dorssan Ryl Way", kind: "highway", points: K.smooth([[604, 134], [692, 206], [768, 286], [792, 342], [806, 396], [812, 448], [838, 496], [878, 566], [926, 616], [982, 658], [1045, 702], [1128, 728], [1094, 798]], 18) },
    { name: "Riven Western Way", kind: "highway", points: K.smooth([[476, 266], [502, 338], [518, 398], [568, 434], [615, 468], [680, 526], [776, 548], [878, 566], [926, 616], [982, 658]], 18) },
    { name: "Neret Sorr Road", kind: "road", points: K.smooth([[982, 658], [1018, 612], [1028, 568], [1102, 534], [1166, 510], [1224, 488]], 18) },
    { name: "Valley of Tarns Road", kind: "road", points: K.smooth([[982, 658], [1042, 642], [1092, 622], [1162, 558], [1224, 488]], 18) },
    { name: "Hust Mines Road", kind: "road", points: K.smooth([[878, 566], [832, 632], [785, 688], [802, 744], [822, 795]], 18) },
    { name: "Glimmer Fate Track", kind: "track", points: K.smooth([[1224, 488], [1164, 392], [1086, 294], [1156, 282], [1225, 272], [1182, 198], [1142, 128]], 18) },
    { name: "Bareth Solitude Trail", kind: "track", points: K.smooth([[518, 398], [452, 428], [385, 450], [326, 436], [275, 422], [206, 386], [142, 355]], 18) },
    { name: "Jaghut Odhan Track", kind: "track", points: K.smooth([[205, 198], [174, 276], [142, 355], [140, 428], [138, 502], [166, 556], [195, 610], [168, 668], [145, 725]], 18) },
    { name: "Youth Forest Path", kind: "track", minZoom: 1.8, points: K.smooth([[768, 286], [848, 344], [922, 412], [975, 502], [1028, 568]], 18) },
  ];

  // 30 zoom-1 settlements — ALL visited by multi-stop routes (0 unvisited!)
  // Preserving frontispiece Kurald Galain bearings + zoom-1 Western Jaghut + NE Vitr!
  const settlements = {
    // Western Jaghut & Azathanai Borderlands (zoom-1 balanced!)
    "Haut’s Keep":      { at: [205, 198], offset: [11, 4], major: true, kind: "fortress" },
    "Omtose Phellack":  { at: [142, 355], offset: [11, -6], major: true, kind: "ruin" },
    "Azathanai Village":{ at: [275, 422], offset: [0, -14], kind: "landmark" },
    "Bareth Solitude":  { at: [385, 450], offset: [0, 20], kind: "landmark" },
    "Tower of Hate":    { at: [138, 502], offset: [11, 4], major: true, kind: "fortress" },
    "Spar of Andii":    { at: [195, 610], offset: [11, 4], kind: "landmark" },
    "Hood’s Camp":      { at: [145, 725], offset: [11, 4], major: true, kind: "camp" },

    // Central Kurald Galain (printed frontispiece map bearings preserved!)
    "Sedis":            { at: [604, 134], offset: [0, -17], kind: "fortress" },
    "Riven":            { at: [476, 266], offset: [11, 4], major: true, kind: "city" },
    "Abara Delack":     { at: [518, 398], offset: [11, 4], major: true, kind: "city" },
    "Toras":            { at: [615, 468], offset: [0, 15], kind: "landmark" },
    "Bahann":           { at: [676, 344], offset: [-11, 4], kind: "landmark" },
    "Esthala":          { at: [692, 398], offset: [-11, 4], kind: "landmark" },
    "Tulla Hold":       { at: [680, 526], offset: [-11, 4], major: true, kind: "fortress" },
    "Dracons Hold":     { at: [768, 286], offset: [11, -8], major: true, kind: "fortress" },
    "Enes Hold":        { at: [792, 342], offset: [11, 4], kind: "fortress" },
    "Durav":            { at: [806, 396], offset: [-11, 4], kind: "landmark" },
    "Andarist’s House": { at: [812, 448], offset: [-11, 4], kind: "landmark" },
    "Purake Hold":      { at: [838, 496], offset: [-11, 10], major: true, kind: "fortress" },
    "Hust Hold":        { at: [878, 566], offset: [-11, 0], major: true, kind: "fortress" },
    "Vanut Hold":       { at: [926, 616], offset: [10, -8], kind: "fortress" },
    "Kharkanas":        { at: [982, 658], offset: [12, 2], major: true, kind: "capital" },
    "The Mines":        { at: [785, 688], offset: [-11, 4], kind: "landmark" },
    "Hust Legion Camp": { at: [822, 795], offset: [11, 4], major: true, kind: "camp" },
    "Lorat":            { at: [1045, 702], offset: [11, 4], kind: "landmark" },
    "Menand":           { at: [986, 756], offset: [-11, 4], kind: "landmark" },
    "Haran":            { at: [1128, 728], offset: [11, 4], kind: "landmark" },
    "Misharn":          { at: [1094, 798], offset: [11, 4], kind: "landmark" },

    // Eastern Reach, Light & Sea of Vitr
    "Youth Forest":     { at: [922, 412], offset: [56, -24], kind: "camp" },
    "Manaleth":         { at: [975, 502], offset: [11, 4], kind: "landmark" },
    "Yedan":            { at: [1028, 568], offset: [-11, -8], kind: "temple" },
    "Yannis":           { at: [1102, 534], offset: [11, -8], kind: "temple" },
    "Valley of Tarns":  { at: [1092, 622], offset: [16, 18], major: true, kind: "battlefield" },
    "Neret Sorr":       { at: [1224, 488], offset: [11, 4], major: true, kind: "city" },
    "Wardens’ Fort":    { at: [1086, 294], offset: [-11, -8], major: true, kind: "fortress" },
    "Vitr Shore":       { at: [1225, 272], offset: [-11, 14], major: true, kind: "landmark" },
    "Ruined Temple":    { at: [1142, 128], offset: [-11, 4], major: true, kind: "ruin" },
  };

  const titles = {
    "Arudine Hills":                 { at: [196, 74], angle: 2, size: 14.5, kind: "range" },
    "Herelech River":                { at: [255, 290], angle: -36, size: 11.5, kind: "river" },
    "Jaghut Odhan":                  { at: [262, 692], angle: 0, size: 15, kind: "region" },
    "Riven West Marches":            { at: [440, 138], angle: -14, size: 14.5, kind: "range" },
    "Dorssan Ryl":                   { at: [754, 212], angle: 66, size: 13, kind: "river" },
    "Old Forest":                    { at: [850, 632], angle: 2, size: 11.0, kind: "forest" },
    "The Forgings":                  { at: [816, 662], angle: 16, size: 12.0, kind: "plain" },
    "Suruth Common":                 { at: [936, 718], angle: 4, size: 11, kind: "forest" },
    "Glimmer Fate":                  { at: [1006, 206], angle: 8, size: 16, kind: "plain" },
    "Sea of Vitr":                   { at: [1328, 174], angle: 0, size: 19, kind: "sea" },
    "Kurald Galain":                 { at: [918, 294], angle: 0, size: 17, kind: "polity" },
    // Margin directional pointers (no invented western/southern coastlines!)
    "← Western Sea · Ilnap Strand":  { at: [145, 892], angle: 0, size: 11.5, kind: "sea" },
    "↑ Grey Shore":                  { at: [1106, 44], angle: 0, size: 12, kind: "region" },
    "↓ Forulkan Border":             { at: [815, 916], angle: 0, size: 12.5, kind: "region" },
  };

  const details = {
    "Citadel of Darkness": { at: [974, 646], minZoom: 2.0, kind: "fort", offset: [-10, -8] },
    "Grand Bridge":        { at: [966, 666], minZoom: 1.9, kind: "bridge", offset: [-10, 12] },
    "Azathanai Bridge":    { at: [762, 304], minZoom: 1.9, kind: "bridge", offset: [-10, 10] },
    "Hust Foundry":        { at: [866, 580], minZoom: 2.0, kind: "fort", offset: [-10, 10] },
    "Purake Gate":         { at: [832, 482], minZoom: 2.2, kind: "fort", offset: [-8, -6] },
    "Tulla Crossing":      { at: [672, 508], minZoom: 2.2, kind: "bridge", offset: [-8, -6] },
    "Minehead":            { at: [776, 704], minZoom: 2.1, kind: "landmark", offset: [-8, 10] },
    "Dreth (frontispiece)":{ at: [858, 528], minZoom: 2.4, kind: "landmark", offset: [8, 4] },
    "Drukorlas Estate":    { at: [532, 418], minZoom: 2.0, kind: "fort", offset: [8, 10] },
    "Riven Keep":          { at: [464, 250], minZoom: 2.0, kind: "fort", offset: [-8, -6] },
    "Bareth Rim":          { at: [342, 404], minZoom: 2.1, kind: "pass", offset: [8, -6] },
    "Tarn Overlook":       { at: [1114, 596], minZoom: 2.2, kind: "pass", offset: [8, -6] },
    "Jaghut Cairn":        { at: [152, 326], minZoom: 2.2, kind: "ruin", offset: [8, -6] },
    "Misharn Watch":       { at: [1124, 796], minZoom: 2.3, kind: "fort", offset: [8, 4] },
    "Outer Reach Post":    { at: [1148, 256], minZoom: 2.0, kind: "fort", offset: [8, -6] },
    "Delack Ford":         { at: [516, 376], minZoom: 2.2, kind: "bridge", offset: [8, -6] },
  };

  const mapRegions = {
    "Kharkanas & Dorssan Ryl": [640, 240, 440, 560],
    "Western Jaghut Lands": [36, 76, 460, 720],
    "Riven West Marches": [350, 80, 380, 390],
    "Eastern Light & Vitr": [890, 60, 480, 620],
    "Hust Mines & South": [640, 560, 560, 360],
  };

  // Passages covering every leg cleanly (no straight-line jumps across mountains!)
  const passages = [
    { from: "Dracons Hold", to: "Bareth Solitude", via: [[654, 336], [534, 384], [452, 428]], mode: "land" },
    { from: "Bareth Solitude", to: "Azathanai Village", via: [[326, 436]], mode: "land" },
    { from: "Azathanai Village", to: "Omtose Phellack", via: [[206, 386]], mode: "land" },
    { from: "Omtose Phellack", to: "Tower of Hate", via: [[140, 428]], mode: "land" },
    { from: "Omtose Phellack", to: "Kharkanas", via: [[312, 464], [520, 492], [728, 564], [872, 622]], mode: "land" },
    { from: "Tower of Hate", to: "Kharkanas", via: [[318, 526], [568, 558], [802, 616]], mode: "land" },
    { from: "Azathanai Village", to: "Riven", via: [[328, 356], [404, 304]], mode: "land" },
    { from: "Riven", to: "Dracons Hold", via: [[558, 224], [668, 228], [732, 256]], mode: "land" },
    { from: "Dracons Hold", to: "Abara Delack", via: [[644, 316], [568, 362]], mode: "land" },
    { from: "Abara Delack", to: "Riven", via: [[502, 338]], mode: "land" },
    { from: "Haut’s Keep", to: "Spar of Andii", via: [[172, 344], [174, 496]], mode: "land" },
    { from: "Spar of Andii", to: "Omtose Phellack", via: [[164, 482]], mode: "land" },
    { from: "Omtose Phellack", to: "Hood’s Camp", via: [[144, 536]], mode: "land" },
    { from: "Tower of Hate", to: "Hood’s Camp", via: [[142, 616]], mode: "land" },
    { from: "Haut’s Keep", to: "Omtose Phellack", via: [[174, 276]], mode: "land" },
    { from: "Abara Delack", to: "Toras", via: [[568, 434]], mode: "land" },
    { from: "Toras", to: "Tulla Hold", via: [[648, 496]], mode: "land" },
    { from: "Tulla Hold", to: "Kharkanas", via: [[786, 564], [888, 616]], mode: "land" },
    { from: "Kharkanas", to: "Andarist’s House", via: [[912, 594], [858, 524]], mode: "land" },
    { from: "Tulla Hold", to: "Riven", via: [[598, 424], [526, 338]], mode: "land" },
    { from: "Enes Hold", to: "Andarist’s House", via: [[806, 396]], mode: "land" },
    { from: "Durav", to: "Enes Hold", via: [[798, 368]], mode: "land" },
    { from: "Purake Hold", to: "Andarist’s House", via: [[824, 472]], mode: "land" },
    { from: "Purake Hold", to: "Kharkanas", via: [[884, 558], [936, 618]], mode: "land" },
    { from: "Neret Sorr", to: "Andarist’s House", via: [[1096, 464], [954, 456]], mode: "land" },
    { from: "Kharkanas", to: "Vanut Hold", via: [[954, 636]], mode: "land" },
    { from: "Vanut Hold", to: "Hust Hold", via: [[902, 592]], mode: "land" },
    { from: "Hust Hold", to: "Kharkanas", via: [[926, 616]], mode: "land" },
    { from: "Hust Hold", to: "The Mines", via: [[832, 632]], mode: "land" },
    { from: "The Mines", to: "Hust Legion Camp", via: [[802, 744]], mode: "land" },
    { from: "Kharkanas", to: "Hust Legion Camp", via: [[912, 728]], mode: "land" },
    { from: "Hust Legion Camp", to: "Valley of Tarns", via: [[954, 748], [1038, 686]], mode: "land" },
    { from: "Hust Legion Camp", to: "Misharn", via: [[958, 796]], mode: "land" },
    { from: "Misharn", to: "Haran", via: [[1112, 764]], mode: "land" },
    { from: "Haran", to: "Lorat", via: [[1086, 714]], mode: "land" },
    { from: "Lorat", to: "Kharkanas", via: [[1014, 680]], mode: "land" },
    { from: "Menand", to: "Kharkanas", via: [[984, 706]], mode: "land" },
    { from: "Menand", to: "Lorat", via: [[1016, 730]], mode: "land" },
    { from: "Lorat", to: "Neret Sorr", via: [[1142, 626], [1192, 558]], mode: "land" },
    { from: "Vitr Shore", to: "Wardens’ Fort", via: [[1156, 282]], mode: "land" },
    { from: "Wardens’ Fort", to: "Yannis", via: [[1126, 412]], mode: "land" },
    { from: "Yannis", to: "Yedan", via: [[1064, 552]], mode: "land" },
    { from: "Yedan", to: "Kharkanas", via: [[1006, 614]], mode: "land" },
    { from: "Yannis", to: "Neret Sorr", via: [[1164, 512]], mode: "land" },
    { from: "Neret Sorr", to: "Wardens’ Fort", via: [[1164, 392]], mode: "land" },
    { from: "Neret Sorr", to: "Valley of Tarns", via: [[1162, 558]], mode: "land" },
    { from: "Valley of Tarns", to: "Kharkanas", via: [[1042, 642]], mode: "land" },
    { from: "Neret Sorr", to: "Kharkanas", via: [[1142, 566], [1052, 624]], mode: "land" },
    { from: "Neret Sorr", to: "Tulla Hold", via: [[1042, 516], [858, 524]], mode: "land" },
    { from: "Bahann", to: "Esthala", via: [[684, 372]], mode: "land" },
    { from: "Esthala", to: "Kharkanas", via: [[768, 496], [886, 594]], mode: "land" },
    { from: "Bahann", to: "Neret Sorr", via: [[868, 372], [1068, 434]], mode: "land" },
    { from: "Durav", to: "Wardens’ Fort", via: [[942, 344]], mode: "land" },
    { from: "Sedis", to: "Dracons Hold", via: [[692, 206]], mode: "land" },
    { from: "Sedis", to: "Vitr Shore", via: [[892, 184], [1096, 226]], mode: "land" },
    { from: "Vitr Shore", to: "Ruined Temple", via: [[1182, 198]], mode: "land" },
    { from: "Youth Forest", to: "Manaleth", via: [[948, 456]], mode: "land" },
    { from: "Manaleth", to: "Yedan", via: [[1002, 536]], mode: "land" },
    { from: "Andarist’s House", to: "Youth Forest", via: [[868, 428]], mode: "land" },
    { from: "Youth Forest", to: "Dracons Hold", via: [[848, 344]], mode: "land" },
    { from: "Dracons Hold", to: "Kharkanas", via: [[828, 468], [912, 586]], mode: "land" },
    { from: "Hust Hold", to: "Valley of Tarns", via: [[984, 594]], mode: "land" },
  ];

  // Book 1: Forge of Darkness — NOTE canon-oracles.test.js preserves:
  //   routes[1]  = Draconus, stops[4] === "Kharkanas"
  //   routes[16] = Orfantal, stops[3] === "Kharkanas"
  // ALL routes have >= 2 stops and rich visits!
  const fodRoutes = [
    // [0] Arathan
    {
      name: "Arathan",
      major: true,
      tint: "#6a4a7a",
      time: "Ch. 1, 5, 8, 11, 16, 20",
      refs: [0, 1, 2, 3, 5, 6],
      stops: ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Omtose Phellack", "Tower of Hate"],
      note: "Draconus takes his bastard son west across Bareth Solitude, past Olar Ethil’s wrath, and leaves him in Gothos’s keeping.",
      visits: makeVisits("fod-arathan", ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Omtose Phellack", "Tower of Hate"], [
        { label: "Departure from Dracons Hold", locator: "Ch. 1", note: "Arathan rides out of his father’s northern keep beside Sagander and Raskan’s escort.", refs: [0] },
        { label: "Crossing Bareth Solitude", locator: "Ch. 5", note: "The column crosses the cobble beach ridges of the ancient dry seabed.", refs: [1] },
        { label: "Encounter with Olar Ethil", locator: "Ch. 8–11", note: "Olar Ethil confronts father and son and denies any maternal claim on Arathan.", refs: [2, 3] },
        { label: "The Empty City", locator: "Ch. 16", note: "Draconus leads Arathan into ruined Omtose Phellack to free Hood from ice.", refs: [5] },
        { label: "Ward of Gothos", locator: "Ch. 16–20", note: "Arathan remains at the white Tower of Hate to serve Gothos.", refs: [5, 6] },
      ]),
    },
    // [1] Draconus — MUST keep stops[4] === "Kharkanas" for canon-oracles.test.js!
    {
      name: "Draconus",
      major: true,
      tint: "#5c3b5e",
      time: "Ch. 1, 5, 8, 16, 20",
      refs: [0, 1, 2, 5, 6],
      stops: ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Omtose Phellack", "Kharkanas"],
      note: "Leaving Arathan in Jaghut lands after confronting Errastas and Kilmandaros, Draconus returns to Mother Dark with the Terondai.",
      visits: makeVisits("fod-draconus", ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Omtose Phellack", "Kharkanas"], [
        { label: "Consort leaves Dracons", locator: "Ch. 1", note: "Srela’s adopted heir rides west across the Azathanai bridge to settle Elder accounts.", refs: [0] },
        { label: "West across the Solitude", locator: "Ch. 5", note: "Draconus presses onward with Raskan, Rint, and Feren after Sagander’s injury.", refs: [1] },
        { label: "Reckoning over Karish", locator: "Ch. 8, 16", note: "Draconus faces Olar Ethil and warns Kilmandaros of her son’s murder of Karish.", refs: [2, 5] },
        { label: "Omtose Phellack pact", locator: "Ch. 16", note: "He leaves Arathan with Gothos in the Empty City.", refs: [5] },
        { label: "Return to the Citadel", locator: "Ch. 20", note: "Draconus returns to Mother Dark in Kharkanas to carve the Gate of Darkness.", refs: [6] },
      ]),
    },
    // [2] Raskan
    {
      name: "Raskan",
      tint: "#7a5c44",
      time: "Ch. 1, 5, 8",
      refs: [0, 1, 2],
      stops: ["Dracons Hold", "Bareth Solitude", "Azathanai Village"],
      note: "The Bordersword sergeant escorts Draconus across Bareth Solitude and dies after facing Olar Ethil in the western ruins.",
      visits: makeVisits("fod-raskan", ["Dracons Hold", "Bareth Solitude", "Azathanai Village"], [
        { label: "Escort musters", locator: "Ch. 1", note: "Sergeant Raskan commands the Borderswords detailed to ride west.", refs: [0] },
        { label: "Dry seabed march", locator: "Ch. 5", note: "Raskan guides the party across Bareth Solitude after sending Sagander back.", refs: [1] },
        { label: "Raskan’s end", locator: "Ch. 8", note: "He falls after the Azathanai encounter west of the Solitude.", refs: [2] },
      ]),
    },
    // [3] Rint & Feren
    {
      name: "Rint & Feren",
      tint: "#8a523c",
      time: "Ch. 1, 8, 17–19",
      refs: [0, 2, 5, 6],
      stops: ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Riven", "Dracons Hold"],
      note: "Surviving the western escort, Rint and Feren return to find Riven massacred and ride with Borderswords against Dracons Hold.",
      visits: makeVisits("fod-rint-feren", ["Dracons Hold", "Bareth Solitude", "Azathanai Village", "Riven", "Dracons Hold"], [
        { label: "Riding out with Draconus", locator: "Ch. 1", note: "Rint and Feren leave Dracons Hold under Sergeant Raskan.", refs: [0] },
        { label: "Across Bareth Solitude", locator: "Ch. 5", note: "They push into the barren western flats with Arathan.", refs: [1] },
        { label: "Olar Ethil’s omen", locator: "Ch. 8", note: "Olar Ethil reveals Feren’s pregnancy before the pair turn east.", refs: [2] },
        { label: "Massacre at Riven", locator: "Ch. 17–18", note: "They find Riven slaughtered by raiders disguised as Dracons Houseblades.", refs: [5] },
        { label: "Bordersword assault", locator: "Ch. 19", note: "Rint and Feren ride with angry Borderswords upon Dracons Hold.", refs: [6] },
      ]),
    },
    // [4] Galak & Ville
    {
      name: "Galak & Ville",
      tint: "#70564a",
      time: "Ch. 5, 17–19",
      refs: [1, 5, 6],
      stops: ["Dracons Hold", "Abara Delack", "Riven", "Dracons Hold"],
      note: "Detailed to carry injured tutor Sagander to Abara Delack, the two Borderswords rejoin their troop at ruined Riven.",
      visits: makeVisits("fod-galak-ville", ["Dracons Hold", "Abara Delack", "Riven", "Dracons Hold"], [
        { label: "Detached from escort", locator: "Ch. 1, 5", note: "Galak and Ville ride west with Draconus until Sagander’s accident.", refs: [0, 1] },
        { label: "Monks of Abara Delack", locator: "Ch. 5", note: "They deliver the wounded tutor to the healers at Abara Delack.", refs: [1] },
        { label: "Ruins of Riven", locator: "Ch. 17", note: "They meet the returning escort amid Riven’s dead.", refs: [5] },
        { label: "March on Dracons", locator: "Ch. 19", note: "Convinced of Draconus’s guilt, they join the raid on his keep.", refs: [6] },
      ]),
    },
    // [5] Sagander
    {
      name: "Sagander",
      tint: "#7d6844",
      time: "Ch. 1, 5, 18",
      refs: [0, 1, 5],
      stops: ["Dracons Hold", "Abara Delack"],
      note: "Arathan’s pompous tutor loses a leg on the road west and is left with the monks of Abara Delack.",
      visits: makeVisits("fod-sagander", ["Dracons Hold", "Abara Delack"], [
        { label: "Tutor at Dracons Hold", locator: "Ch. 1", note: "Sagander rides out lecturing young Arathan.", refs: [0] },
        { label: "Left at Abara Delack", locator: "Ch. 5", note: "Galak and Ville carry him maimed to the monks of Abara Delack.", refs: [1] },
      ]),
    },
    // [6] Haut & Korya Delath
    {
      name: "Haut & Korya Delath",
      major: true,
      tint: "#4c6278",
      time: "Ch. 3, 8, 16",
      refs: [0, 2, 5],
      stops: ["Haut’s Keep", "Spar of Andii", "Omtose Phellack"],
      note: "The northern Jaghut lord rides with his Tiste hostage Korya from the Arudine Hills to the Spar and Omtose Phellack.",
      visits: makeVisits("fod-haut-korya", ["Haut’s Keep", "Spar of Andii", "Omtose Phellack"], [
        { label: "Beneath the Arudine Hills", locator: "Ch. 3", note: "Haut tutors Korya Delath in his northernmost keep beside the Herelech.", refs: [0] },
        { label: "Karish at the Spar", locator: "Ch. 8", note: "Korya discovers murdered Karish after Errastas and Sechul strike.", refs: [2] },
        { label: "Counsel in Omtose Phellack", locator: "Ch. 16", note: "Haut explains K’rul’s free blood-warrens on the road to the Empty City.", refs: [5] },
      ]),
    },
    // [7] Hood
    {
      name: "Hood",
      tint: "#4f4169",
      time: "Ch. 16, 20",
      refs: [5, 6],
      stops: ["Omtose Phellack", "Hood’s Camp"],
      note: "After Karish’s murder, Hood leaves Omtose Phellack to gather Jaghut and mortal allies for his war against Death.",
      visits: makeVisits("fod-hood", ["Omtose Phellack", "Hood’s Camp"], [
        { label: "Roused in the Empty City", locator: "Ch. 16", note: "Draconus confronts the mourning Jaghut lord in Omtose Phellack.", refs: [5] },
        { label: "Muster on the Odhan", locator: "Ch. 16–20", note: "Hood begins assembling his vast host across the western Jaghut Odhan.", refs: [5, 6] },
      ]),
    },
    // [8] T’riss & Faror Hend
    {
      name: "T’riss & Faror Hend",
      major: true,
      tint: "#2e6b6b",
      time: "Ch. 4, 7, 9, 12",
      refs: [1, 2, 3],
      stops: ["Vitr Shore", "Wardens’ Fort", "Yannis", "Yedan", "Kharkanas"],
      note: "Walking out of the caustic Sea of Vitr, T’riss crosses the Outer Reach, wakes the Shake river god, and confronts Mother Dark.",
      visits: makeVisits("fod-triss", ["Vitr Shore", "Wardens’ Fort", "Yannis", "Yedan", "Kharkanas"], [
        { label: "Emergence from the Vitr", locator: "Ch. 4", note: "T’riss steps unharmed from the silver caustic waves onto the shore.", refs: [1] },
        { label: "Wardens of Glimmer Fate", locator: "Ch. 4", note: "Faror Hend escorts the strange Azathanai past the Outer Reach post.", refs: [1] },
        { label: "Sons of Yannis", locator: "Ch. 7, 9", note: "She rides south-west from Yannis past the Shake monastery.", refs: [2] },
        { label: "River god awakened", locator: "Ch. 9", note: "East of Yedan near Youth Forest, T’riss stirs the dead river god.", refs: [2] },
        { label: "Flood in Kharkanas", locator: "Ch. 9, 12", note: "T’riss enters Kharkanas as water surges through the Citadel avenues.", refs: [2, 3] },
      ]),
    },
    // [9] Anomander Rake
    {
      name: "Anomander Rake",
      major: true,
      tint: "#354b72",
      time: "Ch. 2–3, 9, 14–15, 20",
      refs: [0, 2, 4, 6],
      stops: ["Purake Hold", "Andarist’s House", "Kharkanas", "Andarist’s House", "Kharkanas"],
      note: "Eldest Purake son who receives T’riss in Kharkanas, names Henarald’s silent blade Vengeance over Enesdia’s body, and breaks with Andarist.",
      visits: makeVisits("fod-anomander", ["Purake Hold", "Andarist’s House", "Kharkanas", "Andarist’s House", "Kharkanas"], [
        { label: "Purake lands yielded", locator: "Ch. 2–3", note: "Lord Nimander relinquishes Purake Hold to Mother Dark for his three sons.", refs: [0] },
        { label: "Hearthstone laid", locator: "Ch. 2", note: "Anomander meets Caladan Brood at Andarist’s new wedding house.", refs: [0] },
        { label: "Citadel court", locator: "Ch. 9, 12", note: "He defends Mother Dark’s court as T’riss floods Kharkanas.", refs: [2, 3] },
        { label: "Naming of Vengeance", locator: "Ch. 15", note: "Over murdered Enesdia, Anomander names his sword Vengeance against Andarist’s Grief.", refs: [4] },
        { label: "Return to Kharkanas", locator: "Ch. 20", note: "Estranged from Andarist, Anomander returns to the capital on war’s eve.", refs: [6] },
      ]),
    },
    // [10] Andarist
    {
      name: "Andarist",
      tint: "#445c82",
      time: "Ch. 2, 9, 14–15",
      refs: [0, 2, 4],
      stops: ["Purake Hold", "Andarist’s House", "Kharkanas", "Andarist’s House"],
      note: "Second son of Nimander who lays his wedding hearth, attends the Citadel, and returns to find Enesdia and Lord Jaen murdered.",
      visits: makeVisits("fod-andarist", ["Purake Hold", "Andarist’s House", "Kharkanas", "Andarist’s House"], [
        { label: "House Purake", locator: "Ch. 2–3", note: "Andarist prepares to leave his father’s hold for his bride.", refs: [0] },
        { label: "New wedding house", locator: "Ch. 2", note: "Brood sets the hearthstone for Andarist and Enesdia.", refs: [0] },
        { label: "Summoned to Kharkanas", locator: "Ch. 9", note: "He stands beside his brothers at the Citadel.", refs: [2] },
        { label: "Wedding slaughter", locator: "Ch. 15", note: "Finding Enesdia slain, Andarist pleads for Grief and turns from Anomander.", refs: [4] },
      ]),
    },
    // [11] Silchas Ruin
    {
      name: "Silchas Ruin",
      tint: "#586d8a",
      time: "Ch. 3, 15, 20",
      refs: [0, 4, 6],
      stops: ["Purake Hold", "Kharkanas", "Andarist’s House", "Kharkanas"],
      note: "Alabaster-skinned Purake brother who rides to the wedding slaughter and returns to Kharkanas to face coming civil war.",
      visits: makeVisits("fod-silchas", ["Purake Hold", "Kharkanas", "Andarist’s House", "Kharkanas"], [
        { label: "Andii adoption", locator: "Ch. 3", note: "Silchas takes Mother Dark’s blessing alongside Anomander and Andarist.", refs: [0] },
        { label: "Citadel counsel", locator: "Ch. 9", note: "He gauges rising unrest among the noble Houses.", refs: [2] },
        { label: "Aftermath of Enesdia’s murder", locator: "Ch. 15", note: "Silchas rides north to find House Enes butchered.", refs: [4] },
        { label: "Capital garrison", locator: "Ch. 20", note: "He returns to Kharkanas as news of the Hust poisoning breaks.", refs: [6] },
      ]),
    },
    // [12] House Enes Bridal Party (Enesdia, Jaen Enes, Cryl Durav)
    {
      name: "Enesdia & Jaen Enes",
      tint: "#4a7359",
      time: "Ch. 2, 14–15",
      refs: [0, 4],
      stops: ["Durav", "Enes Hold", "Andarist’s House"],
      note: "With House Durav hostage Cryl, Lord Jaen escorts Enesdia to her wedding house, where Hunn Raal’s hired killers strike.",
      visits: makeVisits("fod-enesdia", ["Durav", "Enes Hold", "Andarist’s House"], [
        { label: "Hostage from Durav", locator: "Ch. 2", note: "Cryl Durav’s long fostersage links House Durav to House Enes.", refs: [0] },
        { label: "Procession from Enes Hold", locator: "Ch. 14", note: "Jaen Enes and Enesdia depart their estate in the bridal carriage.", refs: [4] },
        { label: "Murder at the hearth", locator: "Ch. 14–15", note: "Raal’s assassins kill Enesdia, Lord Jaen, and maid Ephalla before the ceremony.", refs: [4] },
      ]),
    },
    // [13] Kadaspala
    {
      name: "Kadaspala",
      tint: "#6e4e6e",
      time: "Ch. 6, 15",
      refs: [1, 4],
      stops: ["Neret Sorr", "Andarist’s House"],
      note: "The painter finishes Vatha Urusander’s portrait in Neret Sorr, then arrives at Andarist’s house and blinds himself in grief.",
      visits: makeVisits("fod-kadaspala", ["Neret Sorr", "Andarist’s House"], [
        { label: "Portrait of Urusander", locator: "Ch. 6", note: "Kadaspala paints the general’s likeness at Neret Sorr.", refs: [1] },
        { label: "Blinded by madness", locator: "Ch. 15", note: "Confronted with his sister’s corpse, Kadaspala puts out his own eyes.", refs: [4] },
      ]),
    },
    // [14] Hust Henarald & Kellaras
    {
      name: "Hust Henarald & Kellaras",
      major: true,
      tint: "#8c5230",
      time: "Ch. 3, 6, 15",
      refs: [0, 1, 4],
      stops: ["Kharkanas", "Vanut Hold", "Hust Hold", "Kharkanas"],
      note: "Kellaras rides through Old Forest past Vanut Hold to Hust Forge, where scarred master smith Henarald forges Anomander’s silent blade.",
      visits: makeVisits("fod-henarald", ["Kharkanas", "Vanut Hold", "Hust Hold", "Kharkanas"], [
        { label: "Anomander’s commission", locator: "Ch. 3", note: "Captain Kellaras rides north-west from Kharkanas carrying Purake’s request.", refs: [0] },
        { label: "Road past Vanut Hold", locator: "Ch. 3", note: "The road follows Dorssan Ryl past Vanut Hold into Old Forest.", refs: [0] },
        { label: "Hust Forge", locator: "Ch. 3, 6", note: "Henarald shapes screaming Hust iron and crafts one silent sword.", refs: [0, 1] },
        { label: "Delivery to the Citadel", locator: "Ch. 15", note: "Henarald brings the finished sword to Kharkanas.", refs: [4] },
      ]),
    },
    // [15] Galar Baras & Toras Redone
    {
      name: "Galar Baras & Toras Redone",
      tint: "#995c34",
      time: "Ch. 3, 15, 19–20",
      refs: [0, 4, 6],
      stops: ["Hust Hold", "Kharkanas", "The Mines", "Hust Legion Camp"],
      note: "From Hust Forge and the Citadel, Galar Baras rides south to the iron mines and discovers three thousand Hust soldiers poisoned.",
      visits: makeVisits("fod-galar-toras", ["Hust Hold", "Kharkanas", "The Mines", "Hust Legion Camp"], [
        { label: "Hust Great House", locator: "Ch. 3", note: "Galar Baras welcomes Kellaras at Hust Hold north-west of Kharkanas.", refs: [0] },
        { label: "Citadel court", locator: "Ch. 15", note: "Baras accompanies Henarald before riding south.", refs: [4] },
        { label: "Iron mines of the south", locator: "Ch. 15, 19", note: "The mines lie leagues south of Kharkanas, guarded by Toras Redone’s Legion.", refs: [4, 6] },
        { label: "Three thousand poisoned", locator: "Ch. 19–20", note: "Laced wine slaughters the Hust Legion; Toras Redone survives.", refs: [6] },
      ]),
    },
    // [16] Orfantal — MUST keep stops[3] === "Kharkanas" for canon-oracles.test.js!
    {
      name: "Orfantal",
      major: true,
      tint: "#8a5a3c",
      time: "Ch. 3, 6, 9, 13",
      refs: [0, 1, 2, 4],
      stops: ["Abara Delack", "Toras", "Tulla Hold", "Kharkanas"],
      note: "Sandalath’s young son rides east from Abara Delack past Toras and cliffside Tulla Hold, surviving an ambush to reach Kharkanas.",
      visits: makeVisits("fod-orfantal", ["Abara Delack", "Toras", "Tulla Hold", "Kharkanas"], [
        { label: "Leaving Drukorlas estate", locator: "Ch. 3", note: "Nerys Drukorlat dispatches Orfantal east to keep his birth quiet.", refs: [0] },
        { label: "Caravan camp at Toras", locator: "Ch. 6", note: "Orfantal’s caravan camps near Toras under Haral and Gripp Galas.", refs: [1] },
        { label: "Ambush below Tulla Hold", locator: "Ch. 9", note: "Sukul Ankhadu visits the camp; Haral dies holding off Risp’s raiders.", refs: [2] },
        { label: "Refuge with Hish Tulla", locator: "Ch. 13", note: "Gripp Galas delivers Orfantal safely to Hish in Kharkanas.", refs: [4] },
      ]),
    },
    // [17] Sandalath Drukorlat
    {
      name: "Sandalath Drukorlat",
      tint: "#78495c",
      time: "Ch. 3, 6, 13",
      refs: [0, 1, 4],
      stops: ["Abara Delack", "Dracons Hold"],
      note: "Dispatched by her mother Nerys from Abara Delack, Sandalath enters Dracons Hold as noble hostage and meets Ivis and the triplets.",
      visits: makeVisits("fod-sandalath", ["Abara Delack", "Dracons Hold"], [
        { label: "Sent from Abara Delack", locator: "Ch. 3", note: "Nerys Drukorlat sends her daughter north to bind House Dracons.", refs: [0] },
        { label: "Hostage at Dracons Hold", locator: "Ch. 6, 13", note: "Captain Ivis receives Sandalath inside Draconus’s haunted keep.", refs: [1, 4] },
      ]),
    },
    // [18] Gripp Galas & Hish Tulla
    {
      name: "Gripp Galas & Hish Tulla",
      tint: "#47695c",
      time: "Ch. 6, 9, 15, 20",
      refs: [1, 2, 4, 6],
      stops: ["Tulla Hold", "Kharkanas", "Andarist’s House", "Kharkanas"],
      note: "Gripp saves Orfantal near Tulla Hold, delivers him to Hish in Kharkanas, and rides with her to comfort grieving Andarist.",
      visits: makeVisits("fod-gripp-hish", ["Tulla Hold", "Kharkanas", "Andarist’s House", "Kharkanas"], [
        { label: "Escape from the ravine", locator: "Ch. 9", note: "Gripp eludes Risp’s killers below Tulla Hold.", refs: [2] },
        { label: "Hish Tulla’s household", locator: "Ch. 9", note: "Hish takes Orfantal into her care in Kharkanas.", refs: [2] },
        { label: "Mourning at the wedding house", locator: "Ch. 15", note: "Hish comforts Andarist after the slaughter of House Enes.", refs: [4] },
        { label: "Return to capital", locator: "Ch. 20", note: "Both return to Kharkanas as civil war erupts.", refs: [6] },
      ]),
    },
    // [19] Risp & Riven Raiders
    {
      name: "Risp & Riven Raiders",
      tint: "#8f3b32",
      time: "Ch. 9, 17",
      refs: [2, 5],
      stops: ["Tulla Hold", "Riven"],
      note: "Raal’s kinswoman Risp hunts Gripp below Tulla Hold before leading false-flag killers disguised as Dracons Houseblades at Riven.",
      visits: makeVisits("fod-risp", ["Tulla Hold", "Riven"], [
        { label: "Caravan slaughter near Tulla", locator: "Ch. 9", note: "Risp searches the ravine for survivors of Orfantal’s escort.", refs: [2] },
        { label: "False-flag massacre at Riven", locator: "Ch. 17", note: "Wearing Dracons emblems, the raiders butcher Riven to frame Draconus.", refs: [5] },
      ]),
    },
    // [20] Spinnock Durav & Wardens
    {
      name: "Spinnock Durav & Wardens",
      tint: "#3e646e",
      time: "Ch. 4, 18",
      refs: [1, 5],
      stops: ["Durav", "Wardens’ Fort", "Vitr Shore"],
      note: "From House Durav, Spinnock rides east with Calat Hustain and Finarra Stone to guard Glimmer Fate against the Sea of Vitr.",
      visits: makeVisits("fod-spinnock", ["Durav", "Wardens’ Fort", "Vitr Shore"], [
        { label: "Son of House Durav", locator: "Ch. 4", note: "Spinnock Durav takes service with the Outer Reach Wardens.", refs: [1] },
        { label: "Outer Reach garrison", locator: "Ch. 4, 18", note: "Calat Hustain’s Wardens hold their fort on barren Glimmer Fate.", refs: [1, 5] },
        { label: "Patrol along the Vitr", locator: "Ch. 4", note: "Spinnock tests his blade against the caustic shore.", refs: [1] },
      ]),
    },
    // [21] Legion Captains (Hallyd Bahann, Tathe Lorat, Infayen Menand)
    {
      name: "Urusander’s Legion Captains",
      tint: "#a67521",
      time: "Ch. 2, 7, 12, 19",
      refs: [0, 2, 3, 6],
      stops: ["Bahann", "Esthala", "Menand", "Lorat", "Neret Sorr"],
      note: "Disbanded veteran officers from Houses Bahann, Esthala, Menand, and Lorat rally to Neret Sorr as Syntara proclaims Father Light.",
      visits: makeVisits("fod-captains", ["Bahann", "Esthala", "Menand", "Lorat", "Neret Sorr"], [
        { label: "House Bahann", locator: "Ch. 2", note: "Hallyd Bahann leaves his western hold to rejoin veteran comrades.", refs: [0] },
        { label: "House Esthala", locator: "Ch. 2", note: "Lesser House officers chafe at highborn privilege along Dorssan Ryl.", refs: [0] },
        { label: "House Menand", locator: "Ch. 7", note: "Infayen Menand marches from the southern holds toward the Legion.", refs: [2] },
        { label: "House Lorat", locator: "Ch. 12", note: "Tathe Lorat joins the veteran factions gathering east of Kharkanas.", refs: [3] },
        { label: "Neret Sorr muster", locator: "Ch. 9, 19", note: "Syntara elevates reluctant Vatha Urusander to Father Light in Neret Sorr.", refs: [2, 6] },
      ]),
    },
  ];

  // Book 2: Fall of Light — includes FoL Ch. 26 Citadel marriage + Renarr killing Urusander!
  const folRoutes = [
    // [0] Vatha Urusander
    {
      name: "Vatha Urusander",
      major: true,
      tint: "#a67521",
      time: "Ch. 1, 7, 11, 24–26",
      refs: [0, 2, 3, 6],
      stops: ["Neret Sorr", "Wardens’ Fort", "Neret Sorr", "Valley of Tarns", "Kharkanas"],
      note: "Father Light crushes the Wardens, breaks the Andii at Tarns, weds Mother Dark in the Citadel, and dies beneath Renarr’s dagger.",
      visits: makeVisits("fol-urusander", ["Neret Sorr", "Wardens’ Fort", "Neret Sorr", "Valley of Tarns", "Kharkanas"], [
        { label: "Reluctant commander", locator: "Ch. 1, 7", note: "At Neret Sorr, Urusander accepts responsibility for his radicalized Legion.", refs: [0, 2] },
        { label: "Breaking of the Wardens", locator: "Ch. 1", note: "Urusander’s force shatters the Outer Reach Wardens in winter.", refs: [0] },
        { label: "Return to Neret Sorr", locator: "Ch. 11", note: "Syntara and Hunn Raal build a militant court around him.", refs: [3] },
        { label: "Victory at Tarns", locator: "Ch. 24–26", note: "Urusander’s Legion overwhelms the Houseblades and rebuilt Hust Legion.", refs: [6] },
        { label: "Hollow wedding & assassination", locator: "Ch. 26", note: "After clasping Mother Dark’s hand in the Throne Room, Urusander is stabbed beneath his shoulder blade by Renarr.", refs: [6] },
      ]),
    },
    // [1] Renarr
    {
      name: "Renarr",
      major: true,
      tint: "#9c3832",
      time: "Ch. 1, 11, 24, 26",
      refs: [0, 3, 6],
      stops: ["Neret Sorr", "Valley of Tarns", "Kharkanas"],
      note: "Adopted daughter of Father Light who follows him from Neret Sorr to the Citadel and kills him with a dagger for justice.",
      visits: makeVisits("fol-renarr", ["Neret Sorr", "Valley of Tarns", "Kharkanas"], [
        { label: "Counter-chronicle in Neret Sorr", locator: "Ch. 1, 11", note: "Renarr watches Syntara’s court and doubts Urusander’s search for justice.", refs: [0, 3] },
        { label: "March after Tarns", locator: "Ch. 24–26", note: "She enters the fallen capital a step behind Father Light.", refs: [6] },
        { label: "Dagger in the Citadel", locator: "Ch. 26", note: "After the hollow marriage, Renarr sinks her knife beneath Urusander’s left shoulder blade in his quarters.", refs: [6] },
      ]),
    },
    // [2] Hunn Raal
    {
      name: "Hunn Raal",
      major: true,
      tint: "#b87a24",
      time: "Ch. 1, 7, 11, 17, 24–26",
      refs: [0, 2, 3, 4, 6],
      stops: ["Neret Sorr", "Yannis", "Neret Sorr", "Valley of Tarns", "Kharkanas"],
      note: "Self-proclaimed Mortal Sword of Light who strikes the Shake, marches to Tarns, and is forced by Mother Dark to yield his sceptre.",
      visits: makeVisits("fol-hunn-raal", ["Neret Sorr", "Yannis", "Neret Sorr", "Valley of Tarns", "Kharkanas"], [
        { label: "Mortal Sword of Light", locator: "Ch. 1, 11", note: "Hunn Raal claims Elemental Light sorcery and dominates the Legion.", refs: [0, 3] },
        { label: "Raid on the Shake", locator: "Ch. 17", note: "Legion raiders murder the Shake elders at Yannis Monastery.", refs: [4] },
        { label: "Host assembled", locator: "Ch. 19", note: "Raal marshals the captains at Neret Sorr for the western push.", refs: [5] },
        { label: "Battle of Tarns", locator: "Ch. 24–26", note: "He rides in triumph as Light breaks the highborn ranks.", refs: [6] },
        { label: "Sceptre surrendered", locator: "Ch. 26", note: "Under Mother Dark’s cold gaze in the Throne Room, Raal yields the sceptre of Light to Urusander.", refs: [6] },
      ]),
    },
    // [3] Anomander & Caladan Brood
    {
      name: "Anomander & Caladan Brood",
      major: true,
      tint: "#354b72",
      time: "Ch. 2, 4, 9, 16, 24–26",
      refs: [0, 1, 2, 4, 6],
      stops: ["Andarist’s House", "Youth Forest", "Dracons Hold", "Kharkanas", "Valley of Tarns"],
      note: "Seeking estranged Andarist, Anomander and Brood cross Youth Forest, witness Dracons Hold burn, and lower the Andii standard at Tarns.",
      visits: makeVisits("fol-anomander-brood", ["Andarist’s House", "Youth Forest", "Dracons Hold", "Kharkanas", "Valley of Tarns"], [
        { label: "Trail of Andarist", locator: "Ch. 2", note: "Anomander and Caladan Brood search north from the deserted wedding house.", refs: [0] },
        { label: "Denier winter woods", locator: "Ch. 4", note: "They cross snowbound Youth Forest amid Denier pogroms.", refs: [1] },
        { label: "Burning of Dracons Hold", locator: "Ch. 9, 16", note: "Olar Ethil entombs Envy and Spite as Sandalath flees with newborn Korlat.", refs: [2, 4] },
        { label: "Regrouping outside Kharkanas", locator: "Ch. 24", note: "Anomander, Brood, and Ivis’s Houseblades camp before the capital.", refs: [6] },
        { label: "Standard lowered", locator: "Ch. 26", note: "After Ivis falls and Draconus vanishes, Anomander lowers his banner to yield Vengeance to Andarist.", refs: [6] },
      ]),
    },
    // [4] Silchas Ruin, Emral Lanear & Rise Herat
    {
      name: "Silchas Ruin & Citadel Council",
      tint: "#4f5e80",
      time: "Ch. 2, 18, 24–26",
      refs: [0, 4, 6],
      stops: ["Kharkanas", "Valley of Tarns", "Kharkanas", "Valley of Tarns"],
      note: "Silchas surveys the Valley of Tarns with Rise Herat and Emral Lanear before leading the rebuilt Hust Legion into battle.",
      visits: makeVisits("fol-silchas-council", ["Kharkanas", "Valley of Tarns", "Kharkanas", "Valley of Tarns"], [
        { label: "Citadel intrigue", locator: "Ch. 2", note: "Emral Lanear and Rise Herat plot to sacrifice Draconus as Mother Dark retreats.", refs: [0] },
        { label: "Survey of the valley", locator: "Ch. 24", note: "Silchas inspects the basin where Urusander first mustered his Legion.", refs: [6] },
        { label: "Final muster at Kharkanas", locator: "Ch. 24", note: "Silchas rides back to coordinate the capital’s defence.", refs: [6] },
        { label: "Line breaks at Tarns", locator: "Ch. 26", note: "Silchas fights alongside the Hust until the Andii field collapses.", refs: [6] },
      ]),
    },
    // [5] Draconus & Endest Silann
    {
      name: "Draconus & Endest Silann",
      tint: "#5c3b5e",
      time: "Ch. 2, 18, 26",
      refs: [0, 4, 6],
      stops: ["Kharkanas", "Valley of Tarns"],
      note: "Leaving Mother Dark beside his unfinished wagon and chains, Draconus rides with priest Endest Silann to fight at Tarns and vanishes.",
      visits: makeVisits("fol-draconus-endest", ["Kharkanas", "Valley of Tarns"], [
        { label: "Chamber of Night & wagon", locator: "Ch. 2, 18", note: "Mother Dark sees through Endest’s bleeding palms and embraces Draconus by his chained wagon.", refs: [0, 4] },
        { label: "Charge at Tarns", locator: "Ch. 26", note: "Draconus leads his Houseblades beside dying Ivis, then disappears from the field.", refs: [6] },
      ]),
    },
    // [6] Rebuilt Hust Legion (Toras Redone, Galar Baras, Prazek & Dathenar)
    {
      name: "Rebuilt Hust Legion",
      major: true,
      tint: "#8c5230",
      time: "Ch. 3, 21, 24–26",
      refs: [0, 5, 6],
      stops: ["Hust Hold", "The Mines", "Hust Legion Camp", "Misharn", "Haran", "Lorat", "Valley of Tarns"],
      note: "Toras Redone, Galar Baras, Prazek Goul, and Dathenar march convict-conscripted Hust soldiers north-east past Misharn and Haran to Tarns.",
      visits: makeVisits("fol-hust-legion", ["Hust Hold", "The Mines", "Hust Legion Camp", "Misharn", "Haran", "Lorat", "Valley of Tarns"], [
        { label: "Toras Redone’s recovery", locator: "Ch. 21", note: "Galar Baras rides from Hust Hold with Toras Redone to resume command.", refs: [5] },
        { label: "Mine convicts armed", locator: "Ch. 3, 8", note: "Convicts drawn from the Hust mines fill the poisoned Legion’s ranks.", refs: [0, 2] },
        { label: "Hust camp drilled", locator: "Ch. 21", note: "Sergeants Prazek and Dathenar drill the raw soldiers south of Kharkanas.", refs: [5] },
        { label: "March across Misharn", locator: "Ch. 24", note: "The column skirts the southern plain of Misharn.", refs: [6] },
        { label: "Past Haran", locator: "Ch. 24", note: "The Hust Legion swings east of Haran along the lower Dorssan Ryl.", refs: [6] },
        { label: "Past Lorat", locator: "Ch. 24", note: "Faror Hend brings capital orders directing the Legion north toward Tarns.", refs: [6] },
        { label: "Stand at Valley of Tarns", locator: "Ch. 26", note: "The convict Hust hold until Urusander’s veterans break the field.", refs: [6] },
      ]),
    },
    // [7] Kellaras, Hish Tulla, Gripp & Pelk
    {
      name: "Kellaras, Hish Tulla & Gripp",
      tint: "#47695c",
      time: "Ch. 8, 18, 24–26",
      refs: [2, 4, 6],
      stops: ["Tulla Hold", "Kharkanas", "Valley of Tarns"],
      note: "From cliffside Tulla Hold, Kellaras, Hish, Gripp Galas, and Pelk reach Kharkanas before Kellaras rides out to Tarns.",
      visits: makeVisits("fol-kellaras-hish", ["Tulla Hold", "Kharkanas", "Valley of Tarns"], [
        { label: "Departure from Tulla", locator: "Ch. 8", note: "Hish Tulla leaves her estate after hosting disillusioned Sharenas Ankhadu.", refs: [2] },
        { label: "Defence of Kharkanas", locator: "Ch. 18, 24", note: "Gripp and Pelk find Hish preparing for war in the capital.", refs: [4, 6] },
        { label: "Riding out to Tarns", locator: "Ch. 24–26", note: "Kellaras rides beside Silchas Ruin into the Valley of Tarns.", refs: [6] },
      ]),
    },
    // [8] Sharenas Ankhadu
    {
      name: "Sharenas Ankhadu",
      tint: "#9c6b3b",
      time: "Ch. 4, 7–8",
      refs: [1, 2],
      stops: ["Neret Sorr", "Tulla Hold"],
      note: "Disgusted by cousin Hunn Raal’s crimes, Sharenas kills Serap and visits Hish Tulla where sister Sukul is held hostage.",
      visits: makeVisits("fol-sharenas", ["Neret Sorr", "Tulla Hold"], [
        { label: "Break with Hunn Raal", locator: "Ch. 4, 7", note: "Sharenas slays Serap in revulsion at Raal’s treacheries in Neret Sorr.", refs: [1, 2] },
        { label: "Hosted at Tulla Hold", locator: "Ch. 8", note: "Hish Tulla receives Sharenas near her hostage sister Sukul.", refs: [2] },
      ]),
    },
    // [9] Finarra Stone, Resh & Caplo Dreem
    {
      name: "Finarra Stone, Resh & Caplo",
      tint: "#3e706a",
      time: "Ch. 4, 14, 18, 25",
      refs: [1, 3, 4, 6],
      stops: ["Wardens’ Fort", "Yannis", "Yedan", "Kharkanas"],
      note: "Wielding Henarald’s silent sword, Finarra rides from the Wardens to the Shake monasteries and follows warlock Resh into the Terondai.",
      visits: makeVisits("fol-finarra-resh", ["Wardens’ Fort", "Yannis", "Yedan", "Kharkanas"], [
        { label: "Wardens scattered", locator: "Ch. 4", note: "After the Outer Reach defeat, Finarra rides south-west.", refs: [1] },
        { label: "Monks of Yannis", locator: "Ch. 14", note: "She witnesses the Shake priesthood under Legion pressure.", refs: [3] },
        { label: "Joining Resh & Caplo", locator: "Ch. 14, 18", note: "Finarra joins warlock Resh and assassin Caplo Dreem leaving Yedan.", refs: [3, 4] },
        { label: "Entering the Terondai", locator: "Ch. 25", note: "While Caplo hunts Draconus, Finarra follows Resh through the Gate of Darkness.", refs: [6] },
      ]),
    },
    // [10] Yedan Narad & Glyph
    {
      name: "Yedan Narad & Glyph",
      tint: "#2b6e65",
      time: "Ch. 4, 17",
      refs: [1, 4],
      stops: ["Youth Forest", "Manaleth", "Yedan"],
      note: "Amid Denier pogroms in Youth Forest, hunter Glyph names deserter Narad the Watch and speaks the shoreline’s old name: Emurlahn.",
      visits: makeVisits("fol-narad-glyph", ["Youth Forest", "Manaleth", "Yedan"], [
        { label: "Denier camp in Youth Forest", locator: "Ch. 4", note: "Glyph names Narad Yedan and teaches the word Emurlahn for a narrow shore.", refs: [1] },
        { label: "Past Manaleth", locator: "Ch. 17", note: "Denier survivors skirt the eastern edge of the woods.", refs: [4] },
        { label: "Shadow on the Shake road", locator: "Ch. 17", note: "Their flight nears Yedan as Legion raids shatter the Shake elders.", refs: [4] },
      ]),
    },
    // [11] Scabandari & K’rul
    {
      name: "Scabandari & K’rul",
      major: true,
      tint: "#476a4b",
      time: "Ch. 22",
      refs: [5],
      stops: ["Sedis", "Vitr Shore", "Ruined Temple"],
      note: "Deserter Scabandari tracks Osserc north past the acidic Vitr, joins K’rul and Skillen Droe at the ruined temple, and faces the Grey Shore.",
      visits: makeVisits("fol-scabandari-krul", ["Sedis", "Vitr Shore", "Ruined Temple"], [
        { label: "Desertion from Sedis", locator: "Ch. 22", note: "Scabandari leaves the northern frontier in pursuit of Osserc.", refs: [5] },
        { label: "Along the caustic Vitr", locator: "Ch. 22", note: "Eleint pour through Starvald Demelain above the silver sea.", refs: [5] },
        { label: "Pact at the ruined temple", locator: "Ch. 22", note: "K’rul and Skillen Droe meet Scabandari; rescuing Osserc from Ardata, he turns toward the Grey Shore.", refs: [5] },
      ]),
    },
    // [12] Arathan, Gethol & Hood’s War
    {
      name: "Arathan, Gethol & Hood",
      major: true,
      tint: "#6a4a7a",
      time: "Ch. 6, 13, 23",
      refs: [1, 3, 6],
      stops: ["Tower of Hate", "Omtose Phellack", "Tower of Hate", "Hood’s Camp"],
      note: "From Gothos’s tower Arathan greets freed Gethol after five centuries underground and marches to Hood’s vast army against Death.",
      visits: makeVisits("fol-arathan-hood", ["Tower of Hate", "Omtose Phellack", "Tower of Hate", "Hood’s Camp"], [
        { label: "Gothos’s keeper", locator: "Ch. 6", note: "Arathan serves Gothos while Thel Akai, Dog-Runners, and Ilnap gather westward.", refs: [1] },
        { label: "Empty City omens", locator: "Ch. 13", note: "Arathan and Korya’s party pass through Omtose Phellack.", refs: [3] },
        { label: "Return of Gethol", locator: "Ch. 23", note: "Gothos’s brother Gethol emerges after five centuries beneath the earth.", refs: [6] },
        { label: "Hood’s war on Death", locator: "Ch. 6, 23", note: "Arathan joins the polyglot army mustering under Hood’s banner.", refs: [1, 6] },
      ]),
    },
    // [13] Sandalath, Korlat & Orfantal
    {
      name: "Sandalath & Newborn Korlat",
      tint: "#78495c",
      time: "Ch. 16, 20, 25–26",
      refs: [4, 5, 6],
      stops: ["Dracons Hold", "Kharkanas"],
      note: "Impregnated by Draconus’s poisoned Finnest as Dracons Hold burns, Sandalath escapes with rapidly growing Korlat to Orfantal in Kharkanas.",
      visits: makeVisits("fol-sandalath-korlat", ["Dracons Hold", "Kharkanas"], [
        { label: "Birth in burning Dracons", locator: "Ch. 16", note: "Sandalath walks out of the blazing keep carrying Eleint-touched infant Korlat.", refs: [4] },
        { label: "Orfantal’s care in Kharkanas", locator: "Ch. 25–26", note: "Brother Orfantal receives newborn Korlat at the Citadel.", refs: [6] },
      ]),
    },
  ];

  const dir = path.join(DATA, "kharkanas");
  writeStageLive(dir);
  writeJSON(path.join(dir, "map.json"), {
    version: 1,
    id: "kharkanas",
    name: "Kurald Galain",
    title: COLLECTION,
    author: AUTHOR,
    category: CATEGORY,
    preview: [110, 80, 1220, 810],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["kharkanas-01.json", "kharkanas-02.json"],
  });
  writeJSON(path.join(dir, "geography.json"), {
    chart: "land",
    allEstimated: true,
    sources: ALL_SOURCES,
    note: "Central holds along Dorssan Ryl keep the regional bearings of the printed Kharkanas map, with Hust Hold beside Old Forest north-west of Kharkanas and the iron mines and Hust Legion south. Western Jaghut lands and the north-eastern Sea of Vitr shore are placed schematically from compass bearings and riding times in Forge of Darkness and Fall of Light.",
    compass: [1286, 848],
    cartouche: [452, 796],
    symbolScale: 0.9,
    scale: { label: "Estimated bearings only", width: 132 },
  });
  writeJSON(path.join(dir, "land.json"), {
    coast: [coastPoly],
    rivers: [dorssanRyl, westernRiver, rivenFork, herelechRiver, eastTributary],
    ridges,
    hills,
    forests,
    lakes,
    deserts,
    roads,
  });
  writeJSON(path.join(dir, "places.json"), {
    settlements,
    titles,
    details,
    regions: mapRegions,
    estimates: {},
    within: {},
  });
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "kharkanas-01.json"), {
    title: "Forge of Darkness",
    series: SERIES,
    sources: FOD_SOURCES,
    limits: "Bearings follow prose rides and the regional frontispiece map; southern Forulkan lands and the western Ilnap sea strand lie off-sheet.",
    routes: fodRoutes,
  });
  writeJSON(path.join(dir, "kharkanas-02.json"), {
    title: "Fall of Light",
    series: SERIES,
    sources: FOL_SOURCES,
    limits: "Tracks the civil war through the Valley of Tarns and Citadel climax, Scabandari’s Vitr march, and Hood’s western muster.",
    routes: folRoutes,
  });

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// 2. GENEALOGY: kharkanas-genealogy (51 nodes, 0 crossings, 1 component)
// ============================================================================
function buildKharkanasGenealogy() {
  const ROWS = [168, 336, 514, 694, 858];
  const t = tree({ rows: ROWS, left: 22, right: 1378, gap: 7, couple: 20 });
  const { person, marry, link } = t;

  // 10 chapter-granular Track B sources (indices 0..4 FoD, 5..9 FoL)
  const GEN_SOURCES = [
    fod("Ch. 1–3"),   // 0
    fod("Ch. 4–6"),   // 1
    fod("Ch. 8–9"),   // 2
    fod("Ch. 11–15"), // 3
    fod("Ch. 16–20"), // 4
    fol("Ch. 1–4"),   // 5
    fol("Ch. 6–10"),  // 6
    fol("Ch. 11–14"), // 7
    fol("Ch. 16–22"), // 8
    fol("Ch. 23–26"), // 9
  ];

  const meta = (locator, note, refs) => ({ locator, note, refs });

  // Row 0 (8): Elder Powers, Sovereign & Founders
  person("haut", 0, "Haut", "Jaghut lord", { house: "elder", ...meta("FoD Ch. 3, 16; FoL Ch. 6", "Jaghut keeper of the northernmost hold near the Arudine Hills who tutors hostage Korya Delath.", [0, 4, 6]) });
  person("hood", 0, "Hood", "Lord of Grief", { house: "elder", major: true, ...meta("FoD Ch. 16; FoL Ch. 6, 23", "Jaghut lord who raises an army to war against Death after his mate Karish is murdered.", [4, 6, 9]) });
  person("karish", 0, "Karish", "Slain mate", { house: "elder", ...meta("FoD Ch. 8, 11", "Jaghut mate of Hood, lured and murdered by Errastas and Sechul Lath to bind power in blood.", [2, 3]) });
  person("grizzin", 0, "Grizzin Farl", "The Protector", { house: "elder", kind: "god", ...meta("FoD Ch. 5, 8, 16; FoL Ch. 10", "Thel Akai halfblood Azathanai and father of both Errastas and half-brother Sechul Lath; mate to Kilmandaros.", [1, 2, 4, 6]) });
  person("kilmandaros", 0, "Kilmandaros", "Elder Azathanai", { house: "elder", kind: "god", ...meta("FoD Ch. 5, 8, 16", "Fierce Azathanai mate to Grizzin Farl and mother of Sechul Lath alone; mourns Errastas’s sway over her son.", [1, 2, 4]) });
  person("srela", 0, "Srela", "Dracons founder", { house: "dracons", ...meta("FoD Ch. 1", "Founder who raised House Dracons to Greater rank and adopted Draconus as her heir.", [0]) });
  person("mother-dark", 0, "Mother Dark", "Sovereign of Night", { house: "citadel", kind: "god", major: true, solid: true, ...meta("FoD Ch. 3, 9; FoL Ch. 2, 18, 26", "Ruler of Kurald Galain who adopts Nimander’s three sons as Andii and retreats inside the Chamber of Night.", [0, 2, 5, 8, 9]) });
  person("brood", 0, "Caladan Brood", "High Mason", { house: "elder", kind: "god", major: true, ...meta("FoD Ch. 2; FoL Ch. 2, 16, 26", "Azathanai master stone-carver who takes Anomander’s blood-vow and rides beside him through winter.", [0, 5, 8, 9]) });

  // Row 1 (11): Azathanai, Jaghut & Patriarchs
  person("korya", 1, "Korya Delath", "Haut’s hostage", { house: "noble", ...meta("FoD Ch. 3, 8, 16; FoL Ch. 6", "Noble Tiste girl fostered under Jaghut lord Haut; finds murdered Karish and studies doll sorcery.", [0, 2, 4, 6]) });
  person("triss", 1, "T’riss", "Born of Vitr", { house: "elder", kind: "god", ...meta("FoD Ch. 4, 9; FoL Ch. 25", "Azathanai who walks from the caustic Sea of Vitr, wakes the Shake river god, and challenges Mother Dark.", [1, 2, 9]) });
  person("krul", 1, "K’rul", "Maker of Warrens", { house: "elder", kind: "god", major: true, ...meta("FoD Ch. 16; FoL Ch. 5, 22", "Azathanai once called Keruli who bleeds free warrens into the world, opposing Errastas’s bound blood-sorcery.", [4, 5, 8]) });
  person("errastas", 1, "Errastas", "First progeny", { house: "elder", kind: "god", ...meta("FoD Ch. 8, 16", "Grizzin Farl’s first progeny by another mother; leads paternal half-brother Sechul Lath to slay Karish.", [2, 4]) });
  person("sechul", 1, "Sechul Lath", "Half-brother", { house: "elder", kind: "god", ...meta("FoD Ch. 8, 16", "Son of Grizzin Farl and Kilmandaros, paternal half-brother to Errastas; aids Karish’s murder.", [2, 4]) });
  person("olar", 1, "Olar Ethil", "Fire Azathanai", { house: "elder", kind: "god", ...meta("FoD Ch. 11; FoL Ch. 10, 16", "Azathanai of fire and mother of Draconus’s triplet daughters; denies motherhood of Arathan.", [3, 6, 8]) });
  person("draconus", 1, "Draconus", "Suzerain of Night", { house: "dracons", kind: "god", major: true, solid: true, ...meta("FoD Ch. 1, 16; FoL Ch. 2, 18, 26", "Azathanai Consort to Mother Dark and Srela’s adopted heir; carves the Terondai and builds a chained wagon.", [0, 4, 5, 8, 9]) });
  person("gothos", 1, "Gothos", "Lord of Hate", { house: "elder", major: true, ...meta("FoD Ch. 16; FoL Ch. 6, 23", "Solitary Jaghut scholar of the Tower of Hate who takes Draconus’s bastard Arathan into his keeping.", [4, 6, 9]) });
  person("gethol", 1, "Gethol", "Gothos’s brother", { house: "elder", ...meta("FoL Ch. 13, 23", "Brother of Gothos who returns to the Tower of Hate after five centuries buried beneath the earth.", [7, 9]) });
  person("nimander", 1, "Lord Nimander", "Purake patriarch", { house: "purake", ...meta("FoD Ch. 3, 18", "Father of Anomander, Silchas Ruin, and Andarist; relinquishes Purake lands to Mother Dark.", [0, 4]) });
  person("jaen", 1, "Jaen Enes", "Lord of Enes", { house: "noble", ...meta("FoD Ch. 2, 14–15", "Proud father of Enesdia and painter Kadaspala; murdered with his daughter at the wedding site.", [0, 3]) });

  // Row 2 (12): Lords, Purake Brothers, Citadel & Triplets
  person("nerys", 2, "Nerys Drukorlat", "Abara widow", { house: "noble", ...meta("FoD Ch. 3, 6", "War widow of Abara Delack who sends Sandalath to Dracons Hold and hides Orfantal’s birth.", [0, 1]) });
  person("envy", 2, "Envy", "Elder triplet", { house: "dracons", ...meta("FoD Ch. 1; FoL Ch. 9, 16", "Cruel triplet daughter of Draconus and Olar Ethil; helps kill Malice and is entombed by her mother.", [0, 6, 8]) });
  person("spite", 2, "Spite", "Envy’s twin", { house: "dracons", ...meta("FoD Ch. 1; FoL Ch. 9, 16", "Twin to Envy and daughter of Draconus and Olar Ethil; helps break Dracons Hold.", [0, 6, 8]) });
  person("malice", 2, "Malice", "Slain triplet", { house: "dracons", ...meta("FoD Ch. 1; FoL Ch. 9, 16", "Youngest of Draconus’s triplet daughters, slain by Envy and Spite and burned in a bread oven.", [0, 6, 8]) });
  person("arathan", 2, "Arathan", "Draconus’s son", { house: "dracons", major: true, ...meta("FoD Ch. 1, 5, 11; FoL Ch. 6, 23", "Bastard son of Draconus by an unknown mother; fostered by Gothos and joins Hood’s war.", [0, 1, 3, 6, 9]) });
  person("endest", 2, "Endest Silann", "Citadel priest", { house: "citadel", ...meta("FoD Ch. 9; FoL Ch. 2, 18, 26", "Citadel priest whose bleeding hands let Mother Dark watch Kharkanas; holds no Purake blood.", [2, 5, 8, 9]) });
  person("emral", 2, "Emral Lanear", "High Priestess", { house: "citadel", ...meta("FoL Ch. 2, 24, 26", "High Priestess of Mother Dark who plots with Rise Herat to sacrifice Draconus and appease Light.", [5, 9]) });
  person("anomander", 2, "Anomander", "First Son", { house: "purake", major: true, solid: true, ...meta("FoD Ch. 2, 15; FoL Ch. 24–26", "Eldest son of Nimander, adopted by Mother Dark; names Hust Henarald’s silent blade Vengeance.", [0, 3, 9]) });
  person("silchas", 2, "Silchas Ruin", "White brother", { house: "purake", major: true, ...meta("FoD Ch. 3, 20; FoL Ch. 2, 26", "Alabaster-skinned son of Nimander, adopted by Mother Dark; rebuilds the Hust Legion and fights at Tarns.", [0, 4, 5, 9]) });
  person("andarist", 2, "Andarist", "Purake brother", { house: "purake", major: true, ...meta("FoD Ch. 2, 15; FoL Ch. 26", "Second son of Nimander, adopted by Mother Dark and betrothed to Enesdia; breaks with Anomander over Vengeance.", [0, 3, 9]) });
  person("enesdia", 2, "Enesdia", "Slain bride", { house: "noble", ...meta("FoD Ch. 2, 14–15", "Daughter of Jaen Enes murdered in her wedding house by Hunn Raal’s killers before wedding Andarist.", [0, 3]) });
  person("kadaspala", 2, "Kadaspala", "Blinded painter", { house: "noble", ...meta("FoD Ch. 2, 6, 15; FoL Ch. 7, 9", "Portrait painter of House Enes who paints Urusander and blinds himself after Enesdia’s murder.", [0, 1, 3, 6]) });

  // Row 3 (11): Heirs, Hust & Light Leaders
  person("galdan", 3, "Galdan", "Exiled lover", { house: "noble", ...meta("FoD Ch. 3", "Lowborn lover of Sandalath exiled by Nerys Drukorlat into Jaghut lands; father of Orfantal.", [0]) });
  person("sandalath", 3, "Sandalath", "Dracons hostage", { house: "noble", ...meta("FoD Ch. 3, 13; FoL Ch. 16, 26", "Daughter of Nerys held at Dracons Hold; bears Orfantal to Galdan and Korlat via Draconus’s Finnest.", [0, 3, 8, 9]) });
  person("henarald", 3, "Hust Henarald", "Master smith", { house: "hust", major: true, ...meta("FoD Ch. 3, 15; FoL Ch. 15", "Scarred master smith of screaming Hust iron; father of Calat Hustain and Finarra Stone.", [0, 3, 8]) });
  person("ivis", 3, "Ivis", "Dracons captain", { house: "hust", ...meta("FoD Ch. 1; FoL Ch. 9, 26", "Master-at-arms of Dracons Hold carrying Hust blood on his father’s side; falls at Valley of Tarns.", [0, 6, 9]) });
  person("finarra", 3, "Finarra Stone", "Warden captain", { house: "hust", ...meta("FoD Ch. 4; FoL Ch. 4, 14, 25", "Daughter of Hust Henarald wielding his silent sword; follows warlock Resh into the Terondai.", [1, 5, 7, 9]) });
  person("calat", 3, "Calat Hustain", "Warden chief", { house: "hust", ...meta("FoD Ch. 3, 18; FoL Ch. 4", "Son of Hust Henarald commanding the Outer Reach Wardens; married to Toras Redone.", [0, 4, 5]) });
  person("toras", 3, "Toras Redone", "Hust commander", { house: "hust", ...meta("FoD Ch. 3, 19; FoL Ch. 21, 26", "Commander of the Hust Legion and wife of Calat Hustain; survives the poisoning of three thousand soldiers.", [0, 4, 8, 9]) });
  person("syntara", 3, "Syntara", "Priestess of Light", { house: "light", ...meta("FoD Ch. 9, 19; FoL Ch. 7, 11", "High Priestess who proclaims reluctant Vatha Urusander Father Light and directs Sagander’s chronicle.", [2, 4, 6, 7]) });
  person("urusander", 3, "Vatha Urusander", "Father Light", { house: "light", major: true, solid: true, ...meta("FoD Ch. 2, 12; FoL Ch. 1, 11, 26", "Forulkan War general crowned Father Light; weds Mother Dark in the Citadel and is slain by Renarr.", [0, 3, 5, 7, 9]) });
  person("hish", 3, "Hish Tulla", "Lady of Tulla", { house: "noble", ...meta("FoD Ch. 9, 15; FoL Ch. 8, 24", "Lady of cliffside Tulla Hold who keeps Sukul Ankhadu as hostage and shelters young Orfantal.", [2, 3, 6, 9]) });
  person("tathe", 3, "Tathe Lorat", "House Lorat", { house: "light", ...meta("FoD Ch. 12; FoL Ch. 11", "Legion captain wed to Hallyd Bahann and mother of Sheltatha Lore.", [3, 7]) });

  // Row 4 (9): Children & Light Circle
  person("orfantal", 4, "Orfantal", "Sandalath’s son", { house: "noble", ...meta("FoD Ch. 3, 9; FoL Ch. 10, 26", "Son of Sandalath and Galdan sent to serve the Citadel; takes newborn sister Korlat into his care.", [0, 2, 6, 9]) });
  person("korlat", 4, "Korlat", "Finnest daughter", { house: "dracons", ...meta("FoL Ch. 16, 20, 25–26", "Rapidly growing daughter borne by Sandalath after Draconus’s poisoned Finnest manifests in burning Dracons Hold.", [8, 9]) });
  person("osserc", 4, "Osserc", "Urusander’s son", { house: "light", ...meta("FoD Ch. 2, 12; FoL Ch. 22", "Natural son of Vatha Urusander, manipulated by Hunn Raal and later rescued from Ardata by Scabandari.", [0, 3, 8]) });
  person("renarr", 4, "Renarr", "Slays Urusander", { house: "light", ...meta("FoL Ch. 1, 11, 26", "Adopted daughter of Father Light who follows him into the Citadel and sinks a dagger beneath his shoulder blade.", [5, 7, 9]) });
  person("hunn-raal", 4, "Hunn Raal", "Mortal Sword", { house: "light", major: true, ...meta("FoD Ch. 2, 19; FoL Ch. 1, 11, 26", "Issgin-line officer who poisons the Hust Legion, proclaims himself Mortal Sword, and yields the sceptre to Urusander.", [0, 4, 5, 7, 9]) });
  person("serap", 4, "Serap", "Raal’s cousin", { house: "light", ...meta("FoD Ch. 4; FoL Ch. 1, 4", "Second cousin to Hunn Raal and Legion officer; killed by Sharenas Ankhadu in revulsion at Raal’s schemes.", [1, 5]) });
  person("sharenas", 4, "Sharenas Ankhadu", "Legion captain", { house: "light", ...meta("FoD Ch. 4, 9; FoL Ch. 4, 8", "Cousin to Hunn Raal and sister of Sukul; slays Serap and breaks with Light’s treacheries.", [1, 2, 5, 6]) });
  person("sukul", 4, "Sukul Ankhadu", "Tulla hostage", { house: "light", ...meta("FoD Ch. 9; FoL Ch. 10", "Younger sister of Captain Sharenas Ankhadu kept as noble hostage in cliffside Tulla Hold.", [2, 6]) });
  person("sheltatha", 4, "Sheltatha Lore", "Tathe’s daughter", { house: "light", ...meta("FoL Ch. 1, 11", "Daughter of Tathe Lorat tutored by Sagander before Infayen Menand claims her for the Temple of Light.", [5, 7]) });

  // Structural unions & kinship ties (FIXED Grizzin Farl x Kilmandaros canon; every edge & union carries sourced chapter citations in note!)
  link("haut", "hood", "kin", { label: "Jaghut", note: "Haut and Hood share solitary Jaghut kinship across the western Odhan (Forge of Darkness, Ch. 3 & 16; Fall of Light, Ch. 6)." });
  link("haut", "korya", "foster", { label: "Hostage", note: "Jaghut lord Haut tutors noble Tiste hostage Korya Delath in his northern keep (Forge of Darkness, Ch. 3 & 16)." });
  marry("hood", "karish", [], { label: "Mates", dates: "Forge of Darkness, Ch. 8 & 16", note: "Hood’s mate Karish is lured and murdered by Errastas and Sechul Lath, sparking Hood’s war on Death (Forge of Darkness, Ch. 8 & 16)." });
  link("errastas", "karish", "blood-imprint", { label: "Slays Karish", note: "Errastas and Sechul Lath slay Karish at the Spar of Andii to bind power in blood (Forge of Darkness, Ch. 8 & 16)." });
  link("triss", "krul", "kin", { label: "Azathanai", note: "T’riss and K’rul share elder Azathanai kinship as sorcery reshapes Kurald Galain (Forge of Darkness, Ch. 4, 9 & 16)." });
  link("krul", "errastas", "counterpart", { label: "Free vs. blood", note: "K’rul bleeds free warrens into the world to oppose Errastas’s bound blood-sorcery (Forge of Darkness, Ch. 16; Fall of Light, Ch. 5)." });
  // PROVEN CANON FIX (FoD Ch. 8 p. 383–387, Ch. 16 p. 415–428):
  // Errastas descends from Grizzin Farl alone; Sechul Lath descends from Grizzin Farl x Kilmandaros!
  link("grizzin", "errastas", "parent", { label: "First progeny", note: "Grizzin Farl acknowledges Errastas as his elder progeny by another mother apart from Kilmandaros (Forge of Darkness, Ch. 8 & 16)." });
  marry("grizzin", "kilmandaros", ["sechul"], { kind: "liaison", label: "Mates", dates: "Forge of Darkness, Ch. 8 & 16", note: "Grizzin Farl and Kilmandaros are parents of Sechul Lath alone; Errastas is Grizzin Farl’s older son by another mother (Forge of Darkness, Ch. 8 & 16)." });
  link("sechul", "olar", "kin", { label: "Azathanai", note: "Sechul Lath and Olar Ethil walk as elder Azathanai powers in the western lands (Forge of Darkness, Ch. 8 & 11)." });
  link("srela", "draconus", "adoptive", { label: "Adopted heir", note: "House founder Srela raised House Dracons to Greater rank and adopted Draconus as her heir (Forge of Darkness, Ch. 1)." });
  marry("draconus", "mother-dark", [], { kind: "liaison", label: "Consort", dates: "Forge of Darkness, Ch. 1–20; Fall of Light, Ch. 18", color: "#5e2b4b", weight: 3, note: "Draconus serves as Consort to Mother Dark, carves the Terondai, and embraces Night beside his chained wagon (Forge of Darkness, Ch. 1 & 20; Fall of Light, Ch. 18)." });
  link("gothos", "gethol", "kin", { label: "Brothers", note: "Gethol returns to his brother Gothos at the Tower of Hate after five centuries beneath the earth (Fall of Light, Ch. 13 & 23)." });
  marry("olar", "draconus", ["envy", "spite", "malice"], { kind: "liaison", label: "Triplets", dates: "Forge of Darkness, Ch. 11; Fall of Light, Ch. 16", note: "Olar Ethil claims Envy, Spite, and oven-slain Malice as her daughters by Draconus (Forge of Darkness, Ch. 1 & 11; Fall of Light, Ch. 16)." });
  link("draconus", "arathan", "secret-parent", { label: "Unknown mother", note: "Draconus fathers bastard Arathan by an unnamed mother whom Olar Ethil explicitly disowns (Forge of Darkness, Ch. 1 & 11)." });
  link("gothos", "arathan", "foster", { label: "Kept by Gothos", note: "Draconus leaves young Arathan in Gothos’s keeping at the white Tower of Hate (Forge of Darkness, Ch. 16; Fall of Light, Ch. 6)." });

  // Mother Dark -> Citadel & all 3 Purake sons adopted as Andii!
  link("mother-dark", "endest", "possession", { label: "Sees through", note: "Mother Dark gazes upon Kharkanas through the bleeding palms of acolyte Endest Silann (Fall of Light, Ch. 2 & 18)." });
  link("mother-dark", "emral", "oath", { label: "High Priestess", note: "Emral Lanear serves as High Priestess of Mother Dark while plotting to trade Draconus for peace (Fall of Light, Ch. 2 & 24)." });
  link("mother-dark", "anomander", "adoptive", { label: "Andii", note: "Mother Dark adopts Nimander’s eldest son Anomander as First Son of Darkness (Forge of Darkness, Ch. 3)." });
  link("mother-dark", "silchas", "adoptive", { note: "Mother Dark adopts alabaster-skinned Silchas Ruin among the Andii Children of Night (Forge of Darkness, Ch. 3)." });
  link("mother-dark", "andarist", "adoptive", { note: "Mother Dark adopts Nimander’s second son Andarist alongside his brothers (Forge of Darkness, Ch. 3)." });

  // Direct Lord Nimander parent ties to all 3 Purake brothers on Row 2!
  link("nimander", "anomander", "parent", { note: "Lord Nimander yields House Purake to Mother Dark for his eldest son Anomander (Forge of Darkness, Ch. 2–3)." });
  link("nimander", "silchas", "parent", { note: "Lord Nimander is natural father to Silchas Ruin (Forge of Darkness, Ch. 3)." });
  link("nimander", "andarist", "parent", { note: "Lord Nimander is natural father to Andarist before relinquishing Purake lands (Forge of Darkness, Ch. 2–3)." });
  link("brood", "anomander", "oath", { label: "Blood-vow", note: "High Mason Caladan Brood seals a blood-vow with Anomander and rides beside him through winter (Forge of Darkness, Ch. 2; Fall of Light, Ch. 2 & 26)." });

  // House Enes & betrothal on Row 2
  link("jaen", "enesdia", "parent", { note: "Lord Jaen Enes escorts his daughter Enesdia to her wedding house, where both are murdered (Forge of Darkness, Ch. 2 & 14–15)." });
  link("jaen", "kadaspala", "parent", { note: "Painter Kadaspala is the son of Lord Jaen Enes and blinds himself over his slain kin (Forge of Darkness, Ch. 2, 6 & 15)." });
  marry("andarist", "enesdia", [], { kind: "marriage", label: "Betrothed", dates: "Forge of Darkness, Ch. 2 & 14–15", note: "Enesdia is murdered by Hunn Raal’s hired killers in her wedding house before she can wed Andarist (Forge of Darkness, Ch. 14–15)." });

  // Drukorlat & Draconus Finnest birth
  link("nerys", "sandalath", "parent", { note: "Widow Nerys Drukorlat sends her daughter Sandalath north to Dracons Hold as a noble hostage (Forge of Darkness, Ch. 3 & 13)." });
  marry("galdan", "sandalath", ["orfantal"], { kind: "liaison", label: "Exiled lover", dates: "Forge of Darkness, Ch. 3 & 9", note: "Sandalath bears Orfantal to lowborn lover Galdan before Nerys Drukorlat exiles Galdan into Jaghut lands (Forge of Darkness, Ch. 3)." });
  link("sandalath", "korlat", "parent", { note: "Sandalath carries newborn Korlat out of burning Dracons Hold after many stillbirths (Fall of Light, Ch. 16 & 25–26)." });
  link("draconus", "korlat", "divine", { label: "Finnest birth", layer: "overlay", certainty: "canonical", note: "Draconus’s poisoned Finnest manifests in burning Dracons Hold, impregnating Sandalath with rapidly growing Korlat (Fall of Light, Ch. 16 & 20)." });

  // House Hust linked cleanly to Dracons via Ivis
  link("arathan", "ivis", "oath", { label: "Dracons ward", note: "Captain Ivis guards young Arathan and Dracons Hold as master-at-arms (Forge of Darkness, Ch. 1; Fall of Light, Ch. 9)." });
  link("henarald", "ivis", "ancestor", { label: "Hust blood", note: "Dracons captain Ivis carries House Hust blood on his father’s side (Forge of Darkness, Ch. 1; Fall of Light, Ch. 26)." });
  link("henarald", "finarra", "parent", { note: "Warden captain Finarra Stone is the daughter of master smith Hust Henarald and carries his silent sword (Forge of Darkness, Ch. 4; Fall of Light, Ch. 14)." });
  link("henarald", "calat", "parent", { note: "Outer Reach Warden commander Calat Hustain is the son of Hust Henarald (Forge of Darkness, Ch. 3 & 18)." });
  marry("calat", "toras", [], { label: "Married", dates: "Forge of Darkness, Ch. 3 & 19; Fall of Light, Ch. 4", note: "Warden commander Calat Hustain is married to Hust Legion commander Toras Redone (Forge of Darkness, Ch. 3 & 19; Fall of Light, Ch. 4)." });

  // House Light, Tulla & Lorat — zero floating micro-clusters!
  link("toras", "syntara", "counterpart", { label: "Civil war", note: "Hust commander Toras Redone opposes High Priestess Syntara’s militant Temple of Light in the civil war (Forge of Darkness, Ch. 19; Fall of Light, Ch. 11 & 26)." });
  link("syntara", "urusander", "patronage", { label: "Crowns", note: "High Priestess Syntara proclaims reluctant general Vatha Urusander Father Light at Neret Sorr (Forge of Darkness, Ch. 9 & 19; Fall of Light, Ch. 7)." });
  link("urusander", "osserc", "parent", { note: "Osserc is the natural son whom Vatha Urusander names as his heir (Forge of Darkness, Ch. 12; Fall of Light, Ch. 22 & 26)." });
  link("urusander", "renarr", "adoptive", { label: "Adopted", note: "Adopted daughter Renarr follows Father Light into Kharkanas and slays him with a dagger for justice (Fall of Light, Ch. 1, 11 & 26)." });
  link("urusander", "hunn-raal", "oath", { label: "Mortal Sword", note: "Hunn Raal proclaims himself Mortal Sword of Light before Mother Dark forces him to yield the sceptre to Urusander (Fall of Light, Ch. 1, 11 & 26)." });
  link("urusander", "tathe", "oath", { label: "Captain", note: "Veteran captain Tathe Lorat rallies to Urusander’s Legion at Neret Sorr (Forge of Darkness, Ch. 12; Fall of Light, Ch. 11)." });
  link("hunn-raal", "serap", "kin", { label: "Cousins", note: "Serap serves as Legion officer and second cousin to Hunn Raal before Sharenas slays him (Forge of Darkness, Ch. 4; Fall of Light, Ch. 1 & 4)." });
  link("serap", "sharenas", "kin", { label: "Cousins", note: "Disgusted by Raal’s treacheries, Captain Sharenas Ankhadu kills her cousin Serap and flees Neret Sorr (Fall of Light, Ch. 4)." });
  link("sharenas", "sukul", "kin", { label: "Sisters", note: "Sukul Ankhadu is the younger sister of Captain Sharenas Ankhadu, kept hostage at Tulla Hold (Forge of Darkness, Ch. 9; Fall of Light, Ch. 8 & 10)." });
  link("hish", "sukul", "patronage", { label: "Hostage", note: "Lady Hish Tulla keeps Sukul Ankhadu as noble hostage in cliffside Tulla Hold (Forge of Darkness, Ch. 9; Fall of Light, Ch. 8 & 10)." });
  link("tathe", "sheltatha", "parent", { note: "Tathe Lorat is the mother of Sheltatha Lore, whom Infayen Menand claims for the Temple of Light (Fall of Light, Ch. 1 & 11)." });

  const drawn = t.layout();

  // Assign eraOrder & eraSpan to every node for the 4-era Kharkanas chronology rail (without moving cards)
  const ELDER_START_IDS = new Set(["srela", "draconus", "nimander", "jaen"]);
  for (const n of drawn.nodes) {
    const refs = n.refs || [];
    const hasFoD = refs.some((r) => r <= 4);
    const hasFoLMid = refs.some((r) => r >= 5 && r <= 8);
    const hasFoLEnd = refs.some((r) => r === 9) || n.id === "krul" || n.id === "osserc";
    const minEra = (n.generation === 0 || n.house === "elder" || ELDER_START_IDS.has(n.id))
      ? 0
      : hasFoD ? 1 : hasFoLMid ? 2 : 3;
    const maxEra = hasFoLEnd ? 3 : hasFoLMid ? 2 : 1;
    n.eraOrder = minEra;
    n.eraSpan = [minEra, Math.max(minEra, maxEra)];
  }

  // Targeted horizontal spacing refinements (preserving 0 exact crossings & clean badge margins):
  // - Row 1: shift korya, triss, krul left by 22px (and haut by 14px) so K’rul ⇄ Errastas has 29px clearance!
  // - Row 2: shift left half left by 28px into open left margin for Mother Dark’s crossing-free alley.
  // - Row 3: widen Sandalath <-> Hust Henarald corridor to 27px for Draconus -> Korlat, AND widen
  //          Toras Redone <-> Syntara gap to 29px so the ⇄ badge sits cleanly between cards!
  const xShifts = new Map([
    ["haut", -14],
    ["korya", -22], ["triss", -22], ["krul", -22],
    ["nerys", -28], ["envy", -28], ["spite", -28], ["malice", -28], ["arathan", -28], ["endest", -28], ["emral", -28],
    ["galdan", -10], ["sandalath", -10],
    ["henarald", 10], ["ivis", 10], ["finarra", 10], ["calat", 10], ["toras", 10],
    ["syntara", 32], ["urusander", 32], ["hish", 32], ["tathe", 32],
    ["orfantal", -10],
  ]);
  for (const n of drawn.nodes) {
    const dx = xShifts.get(n.id) || 0;
    if (dx) n.at[0] += dx;
  }
  for (const u of drawn.unions) {
    const d0 = xShifts.get(u.partners[0]) || 0;
    const d1 = xShifts.get(u.partners[1]) || 0;
    if (d0 || d1) u.at[0] += Math.round((d0 + d1) / 2);
  }
  const origBox = drawn.box;
  const boxOf = (id) => {
    const b = origBox(id);
    const dx = xShifts.get(id) || 0;
    return [b[0] + dx, b[1], b[2], b[3]];
  };
  const nodeById = new Map(drawn.nodes.map((n) => [n.id, n]));
  const cx = (id) => nodeById.get(id).at[0];
  const lEdge = (id) => boxOf(id)[0];
  const rEdge = (id) => boxOf(id)[0] + boxOf(id)[2];
  const gapBetween = (a, b) => Math.round((rEdge(a) + lEdge(b)) / 2);

  const gMalAra = gapBetween("malice", "arathan");
  const gSanHen = gapBetween("sandalath", "henarald");
  const a0 = gapBetween("emral", "anomander");

  const setVia = (from, to, via) => {
    const e = drawn.edges.find((ed) => ed.from === from && ed.to === to);
    if (!e) throw Error(`Missing edge ${from} -> ${to}`);
    e.via = via.map((p) => [Math.round(p[0]), Math.round(p[1])]);
  };

  setVia("errastas", "karish", [[cx("errastas") - 18, 258], [cx("karish") + 14, 258]]);
  setVia("grizzin", "errastas", [[cx("grizzin") - 12, 240], [cx("errastas") + 12, 240]]);
  setVia("draconus", "arathan", [[cx("draconus") + 32, 434], [cx("arathan") - 4, 434]]);
  setVia("gothos", "arathan", [[cx("gothos") - 10, 448], [cx("arathan") + 16, 448]]);
  setVia("draconus", "korlat", [
    [cx("draconus") + 22, 438], [gMalAra, 438], [gMalAra, 594],
    [gSanHen, 594], [gSanHen, 782], [cx("korlat") + 14, 782],
  ]);
  setVia("sandalath", "korlat", [[cx("sandalath") + 10, 782], [cx("korlat") - 14, 782]]);

  setVia("mother-dark", "endest",    [[cx("mother-dark") - 24, 258], [a0 - 18, 258], [a0 - 18, 424], [cx("endest"), 424]]);
  setVia("mother-dark", "emral",     [[cx("mother-dark") - 12, 248], [a0 - 10, 248], [a0 - 10, 436], [cx("emral"), 436]]);
  setVia("mother-dark", "andarist",  [[cx("mother-dark"),      238], [a0 - 2,  238], [a0 - 2,  596], [cx("andarist"), 596]]);
  setVia("mother-dark", "silchas",   [[cx("mother-dark") + 12, 226], [a0 + 7,  226], [a0 + 7,  584], [cx("silchas"), 584]]);
  setVia("mother-dark", "anomander", [[cx("mother-dark") + 24, 214], [a0 + 16, 214], [a0 + 16, 572], [cx("anomander"), 572]]);

  setVia("brood", "anomander", [[cx("brood"), 446], [cx("anomander") - 16, 446]]);
  setVia("nimander", "anomander", [[cx("nimander") - 14, 424], [cx("anomander") + 14, 424]]);
  setVia("nimander", "silchas",   [[cx("nimander"), 434], [cx("silchas"), 434]]);
  setVia("nimander", "andarist",  [[cx("nimander") + 14, 444], [cx("andarist"), 444]]);

  setVia("jaen", "enesdia",   [[cx("jaen") - 10, 430], [cx("enesdia"), 430]]);
  setVia("jaen", "kadaspala", [[cx("jaen") + 10, 430], [cx("kadaspala"), 430]]);

  setVia("arathan", "ivis", [[cx("arathan") - 8, 608], [cx("ivis"), 608]]);
  setVia("henarald", "finarra", [[cx("henarald") + 12, 744], [cx("finarra"), 744]]);
  setVia("henarald", "calat",   [[cx("henarald") - 4, 756], [cx("calat"), 756]]);

  setVia("urusander", "osserc",    [[cx("urusander") - 22, 770], [cx("osserc"), 770]]);
  setVia("urusander", "renarr",    [[cx("urusander") - 10, 782], [cx("renarr"), 782]]);
  setVia("urusander", "hunn-raal", [[cx("urusander") + 2, 794], [cx("hunn-raal"), 794]]);
  setVia("urusander", "tathe",     [[cx("urusander") + 18, 646], [cx("tathe"), 646]]);

  setVia("hish", "sukul",      [[cx("hish"), 778], [cx("sukul"), 778]]);
  setVia("tathe", "sheltatha", [[cx("tathe"), 778], [cx("sheltatha"), 778]]);

  const ROW = bands(ROWS, [
    "Elder powers & founders",
    "Azathanai, Jaghut & patriarchs",
    "Purake brothers, Citadel & triplets",
    "Heirs, House Hust & Light",
    "Children & Light cousins",
  ], { half: 50 });

  // 12 rich lineage routes with full visits across FoD (6) & FoL (6)!
  const genFodRoutes = [
    {
      name: "House Dracons & Arathan’s keeping",
      major: true,
      refs: [0, 2, 3, 4],
      stops: ["Srela", "Draconus", "Olar Ethil", "Envy", "Spite", "Malice", "Arathan", "Gothos"],
      note: "Srela’s adopted heir fathers triplets with Olar Ethil and leaves bastard Arathan in Gothos’s keeping.",
      visits: makeVisits("gen-dracons", ["Srela", "Draconus", "Olar Ethil", "Envy", "Spite", "Malice", "Arathan", "Gothos"], [
        { label: "House Dracons founded", locator: "Ch. 1", note: "Srela elevates House Dracons and adopts Draconus.", refs: [0] },
        { label: "Consort of Darkness", locator: "Ch. 1", note: "Draconus stands beside Mother Dark as Suzerain of Night.", refs: [0] },
        { label: "Triplets’ mother", locator: "Ch. 11", note: "Olar Ethil claims the triplets while disowning Arathan.", refs: [3] },
        { label: "Envy at Dracons", locator: "Ch. 1", note: "Envy torments the household beside her twin.", refs: [0] },
        { label: "Spite’s malice", locator: "Ch. 1", note: "Spite mirrors her sister’s cruelty inside the keep.", refs: [0] },
        { label: "Youngest triplet", locator: "Ch. 1", note: "Malice shares the keep before her sisters’ betrayal.", refs: [0] },
        { label: "Arathan’s unnamed mother", locator: "Ch. 11", note: "Arathan learns Olar Ethil is not his mother.", refs: [3] },
        { label: "Tower of Hate", locator: "Ch. 16", note: "Gothos accepts Arathan as ward in Omtose Phellack.", refs: [4] },
      ]),
    },
    {
      name: "Paternal half-brothers & Karish",
      major: true,
      refs: [1, 2, 4],
      stops: ["Grizzin Farl", "Kilmandaros", "Sechul Lath", "Errastas", "Karish", "Hood"],
      note: "Grizzin Farl fathers both Errastas and Kilmandaros’s son Sechul Lath; the half-brothers murder Hood’s mate Karish.",
      visits: makeVisits("gen-karish", ["Grizzin Farl", "Kilmandaros", "Sechul Lath", "Errastas", "Karish", "Hood"], [
        { label: "Father of both sons", locator: "Ch. 8", note: "Grizzin Farl owns both Errastas and Sechul Lath as his progeny.", refs: [2] },
        { label: "Mother of Sechul Lath", locator: "Ch. 16", note: "Kilmandaros grieves for her son Sechul and his half-brother’s influence.", refs: [4] },
        { label: "Younger half-brother", locator: "Ch. 8, 16", note: "Sechul Lath follows Errastas into blood-murder.", refs: [2, 4] },
        { label: "Grizzin’s first progeny", locator: "Ch. 8", note: "Errastas lures Karish to bind Elder power in blood.", refs: [2] },
        { label: "Slaying of Karish", locator: "Ch. 8", note: "Karish dies at the Spar of Andii.", refs: [2] },
        { label: "Hood’s grief", locator: "Ch. 16", note: "Hood resolves to gather an army against Death itself.", refs: [4] },
      ]),
    },
    {
      name: "Purake adoption & Enesdia’s wedding",
      major: true,
      refs: [0, 3],
      stops: ["Lord Nimander", "Mother Dark", "Anomander", "Silchas Ruin", "Andarist", "Enesdia", "Jaen Enes", "Kadaspala"],
      note: "Nimander gives Purake lands to Mother Dark, who adopts all three sons; Enesdia’s murder breaks the brothers apart.",
      visits: makeVisits("gen-purake", ["Lord Nimander", "Mother Dark", "Anomander", "Silchas Ruin", "Andarist", "Enesdia", "Jaen Enes", "Kadaspala"], [
        { label: "Relinquished lands", locator: "Ch. 3", note: "Lord Nimander yields House Purake to Mother Dark.", refs: [0] },
        { label: "Children of Night", locator: "Ch. 3", note: "Mother Dark adopts all three Purake brothers as Andii.", refs: [0] },
        { label: "First Son of Darkness", locator: "Ch. 15", note: "Anomander names Henarald’s silent blade Vengeance.", refs: [3] },
        { label: "White-skinned brother", locator: "Ch. 3, 15", note: "Silchas witnesses the rift between his brothers.", refs: [0, 3] },
        { label: "Bereaved bridegroom", locator: "Ch. 15", note: "Andarist begs for the sword to be called Grief.", refs: [3] },
        { label: "Slain bride", locator: "Ch. 14–15", note: "Raal’s killers cut down Enesdia at her wedding house.", refs: [3] },
        { label: "Fall of House Enes", locator: "Ch. 14–15", note: "Lord Jaen dies beside his daughter.", refs: [3] },
        { label: "Blinded painter", locator: "Ch. 15", note: "Kadaspala puts out his eyes over their bodies.", refs: [3] },
      ]),
    },
    {
      name: "Azathanai & free blood-warrens",
      refs: [1, 2, 4],
      stops: ["T’riss", "K’rul", "Errastas", "Haut", "Korya Delath"],
      note: "While Errastas hoards blood-power, K’rul opens his veins for mortals and Haut explains the shift to Korya Delath.",
      visits: makeVisits("gen-warrens", ["T’riss", "K’rul", "Errastas", "Haut", "Korya Delath"], [
        { label: "Vitr-born Azathanai", locator: "Ch. 4, 9", note: "T’riss walks from the Sea of Vitr and shakes Kharkanas.", refs: [1, 2] },
        { label: "Keruli becomes K’rul", locator: "Ch. 16", note: "K’rul bleeds his own power freely into living pathways.", refs: [4] },
        { label: "Rival blood-mastery", locator: "Ch. 8, 16", note: "Errastas seeks control through sacrificial murder.", refs: [2, 4] },
        { label: "Jaghut historian", locator: "Ch. 3, 16", note: "Haut recounts the Azathanai struggle to his hostage.", refs: [0, 4] },
        { label: "Hostage pupil", locator: "Ch. 16", note: "Korya Delath learns how free warrens change the world.", refs: [4] },
      ]),
    },
    {
      name: "House Hust iron & kin",
      refs: [0, 1, 3, 4],
      stops: ["Hust Henarald", "Calat Hustain", "Toras Redone", "Finarra Stone", "Ivis"],
      note: "Henarald’s children command the Wardens and Hust Legion while Hust-blooded Ivis leads Dracons Houseblades.",
      visits: makeVisits("gen-hust-fod", ["Hust Henarald", "Calat Hustain", "Toras Redone", "Finarra Stone", "Ivis"], [
        { label: "Master of Hust Forge", locator: "Ch. 3, 15", note: "Henarald forges screaming iron and one silent sword.", refs: [0, 3] },
        { label: "Outer Reach commander", locator: "Ch. 3, 18", note: "Calat Hustain leads the Wardens beside Glimmer Fate.", refs: [0, 4] },
        { label: "Legion commander", locator: "Ch. 3, 19", note: "Toras Redone marries Calat and survives the wine poisoning.", refs: [0, 4] },
        { label: "Warden captain", locator: "Ch. 4", note: "Finarra Stone carries her father’s silent Hust sword.", refs: [1] },
        { label: "Hust blood at Dracons", locator: "Ch. 1", note: "Ivis inherits Hust blood on his father’s side.", refs: [0] },
      ]),
    },
    {
      name: "Drukorlat hostages & exile",
      refs: [0, 1, 2, 3],
      stops: ["Nerys Drukorlat", "Sandalath", "Galdan", "Orfantal", "Hish Tulla"],
      note: "Widow Nerys exiles Galdan, sends Sandalath north as hostage, and dispatches Orfantal to Hish Tulla in Kharkanas.",
      visits: makeVisits("gen-drukorlat-fod", ["Nerys Drukorlat", "Sandalath", "Galdan", "Orfantal", "Hish Tulla"], [
        { label: "Matriarch of Abara", locator: "Ch. 3", note: "Nerys guards House Drukorlat’s standing after the war.", refs: [0] },
        { label: "Sent to Dracons Hold", locator: "Ch. 3, 13", note: "Sandalath leaves home as a noble hostage.", refs: [0, 3] },
        { label: "Exiled father", locator: "Ch. 3", note: "Lowborn Galdan is cast out into Jaghut territory.", refs: [0] },
        { label: "Hidden birth", locator: "Ch. 3, 9", note: "Orfantal travels east away from whispers.", refs: [0, 2] },
        { label: "Shelter at court", locator: "Ch. 9", note: "Hish Tulla receives Orfantal in Kharkanas.", refs: [2] },
      ]),
    },
  ];

  const genFolRoutes = [
    {
      name: "Birth of Korlat & Dracons ruin",
      major: true,
      refs: [3, 4],
      stops: ["Olar Ethil", "Envy", "Spite", "Malice", "Draconus", "Sandalath", "Korlat", "Orfantal"],
      note: "Olar Ethil entombs Envy and Spite for killing Malice while Draconus’s poisoned Finnest gives Sandalath daughter Korlat.",
      visits: makeVisits("gen-korlat", ["Olar Ethil", "Envy", "Spite", "Malice", "Draconus", "Sandalath", "Korlat", "Orfantal"], [
        { label: "Wrath of Olar Ethil", locator: "Ch. 16", note: "Olar Ethil collapses Dracons Hold onto her surviving daughters.", refs: [3] },
        { label: "Envy entombed", locator: "Ch. 16", note: "Envy is buried beneath the shattered keep.", refs: [3] },
        { label: "Spite entombed", locator: "Ch. 16", note: "Spite shares her twin’s stone prison.", refs: [3] },
        { label: "Malice in the oven", locator: "Ch. 16", note: "Her sisters murder and burn Malice before Olar Ethil arrives.", refs: [3] },
        { label: "Poisoned Finnest", locator: "Ch. 16", note: "Draconus’s Finnest manifests in the burning keep.", refs: [3] },
        { label: "Sandalath’s escape", locator: "Ch. 16", note: "After many stillbirths, Sandalath carries one surviving daughter out.", refs: [3] },
        { label: "Eleint-touched infant", locator: "Ch. 16, 25", note: "Korlat grows with startling speed.", refs: [3, 4] },
        { label: "Orfantal’s charge", locator: "Ch. 26", note: "Older half-brother Orfantal takes newborn Korlat into his keeping.", refs: [4] },
      ]),
    },
    {
      name: "Father Light & Renarr’s dagger",
      major: true,
      refs: [0, 2, 4],
      stops: ["Syntara", "Vatha Urusander", "Osserc", "Hunn Raal", "Renarr"],
      note: "Syntara crowns Father Light and Raal yields the sceptre in Kharkanas, before adopted daughter Renarr kills Urusander.",
      visits: makeVisits("gen-light-fall", ["Syntara", "Vatha Urusander", "Osserc", "Hunn Raal", "Renarr"], [
        { label: "Temple of Light", locator: "Ch. 7, 11", note: "Syntara shapes the new faith around Urusander.", refs: [1, 2] },
        { label: "Hollow throne", locator: "Ch. 26", note: "Urusander sits beside Mother Dark after winning at Tarns.", refs: [4] },
        { label: "Natural son", locator: "Ch. 22, 26", note: "Urusander names Osserc his heir; Renarr says only his son is forgiven.", refs: [3, 4] },
        { label: "Sceptre yielded", locator: "Ch. 26", note: "Mother Dark compels Hunn Raal to hand over the sceptre of Light.", refs: [4] },
        { label: "Justice by dagger", locator: "Ch. 26", note: "Renarr sinks her blade beneath Urusander’s left shoulder blade.", refs: [4] },
      ]),
    },
    {
      name: "Ankhadu sisters, cousins & Lorat",
      major: true,
      refs: [0, 1, 2],
      stops: ["Hunn Raal", "Serap", "Sharenas Ankhadu", "Sukul Ankhadu", "Hish Tulla", "Tathe Lorat", "Sheltatha Lore"],
      note: "Sharenas slays cousin Serap in disgust at Raal while Tulla holds Sukul and the Temple claims Tathe’s daughter Sheltatha.",
      visits: makeVisits("gen-ankhadu-lorat", ["Hunn Raal", "Serap", "Sharenas Ankhadu", "Sukul Ankhadu", "Hish Tulla", "Tathe Lorat", "Sheltatha Lore"], [
        { label: "Issgin schemes", locator: "Ch. 1, 11", note: "Hunn Raal bends his kin and fellow captains toward war.", refs: [0, 2] },
        { label: "Death of Serap", locator: "Ch. 4", note: "Second cousin Serap falls to Sharenas Ankhadu’s blade.", refs: [0] },
        { label: "Captain’s break", locator: "Ch. 4, 8", note: "Sharenas rejects Raal’s treacheries and flees west.", refs: [0, 1] },
        { label: "Hostage at Tulla", locator: "Ch. 10", note: "Sukul Ankhadu waits in cliffside Tulla Hold.", refs: [1] },
        { label: "Lady of Tulla", locator: "Ch. 8", note: "Hish Tulla shelters both Sukul and visiting Sharenas.", refs: [1] },
        { label: "Tathe Lorat", locator: "Ch. 11", note: "Captain Tathe Lorat serves in Urusander’s camp.", refs: [2] },
        { label: "Sheltatha claimed", locator: "Ch. 11", note: "Infayen Menand removes Sheltatha Lore from Sagander for temple schooling.", refs: [2] },
      ]),
    },
    {
      name: "Citadel sight & priestly plot",
      refs: [0, 3, 4],
      stops: ["Mother Dark", "Endest Silann", "Emral Lanear", "Draconus", "Anomander"],
      note: "Mother Dark watches Kharkanas through Endest’s bleeding palms while Emral Lanear plots to trade Draconus for peace.",
      visits: makeVisits("gen-citadel", ["Mother Dark", "Endest Silann", "Emral Lanear", "Draconus", "Anomander"], [
        { label: "Chamber of Night", locator: "Ch. 2, 18", note: "Mother Dark withdraws behind the Terondai.", refs: [0, 3] },
        { label: "Bleeding palms", locator: "Ch. 2", note: "Endest Silann bears no Purake blood yet channels her sight.", refs: [0] },
        { label: "Emral’s conspiracy", locator: "Ch. 2, 26", note: "High Priestess Emral schemes with Rise Herat to sacrifice Draconus.", refs: [0, 4] },
        { label: "Wagon and chains", locator: "Ch. 18", note: "Draconus embraces Mother Dark beside his unfinished wagon.", refs: [3] },
        { label: "Andii banner lowered", locator: "Ch. 26", note: "Anomander ends the fight at Tarns and resolves to seek Andarist.", refs: [4] },
      ]),
    },
    {
      name: "Jaghut brothers & Hood’s war",
      refs: [1, 2, 4],
      stops: ["Gothos", "Gethol", "Arathan", "Hood", "Haut", "Korya Delath"],
      note: "Gothos’s buried brother Gethol returns after five centuries as Arathan and Korya’s circle converge on Hood’s war.",
      visits: makeVisits("gen-jaghut-fol", ["Gothos", "Gethol", "Arathan", "Hood", "Haut", "Korya Delath"], [
        { label: "Scholar of Hate", locator: "Ch. 6, 23", note: "Gothos keeps Arathan at the white tower.", refs: [1, 4] },
        { label: "Five centuries buried", locator: "Ch. 13, 23", note: "Gethol walks back to his brother’s tower from beneath the earth.", refs: [2, 4] },
        { label: "Joining the muster", locator: "Ch. 6, 23", note: "Arathan marches from the tower into Hood’s polyglot camp.", refs: [1, 4] },
        { label: "War on Death", locator: "Ch. 6, 23", note: "Hood rallies Thel Akai, Dog-Runners, Jheck, and Ilnap.", refs: [1, 4] },
        { label: "Northern Jaghut", locator: "Ch. 6", note: "Haut watches the realm’s collapse from his northern hold.", refs: [1] },
        { label: "Hostage’s road", locator: "Ch. 6, 13", note: "Korya Delath travels west through the Empty City.", refs: [1, 2] },
      ]),
    },
    {
      name: "Hust blood at Tarns & Terondai",
      refs: [0, 2, 3, 4],
      stops: ["Hust Henarald", "Ivis", "Finarra Stone", "Calat Hustain", "Toras Redone", "Silchas Ruin"],
      note: "Ivis falls at Tarns, Finarra enters the Terondai, and Toras Redone marches beside Silchas Ruin with the rebuilt Hust.",
      visits: makeVisits("gen-hust-fol", ["Hust Henarald", "Ivis", "Finarra Stone", "Calat Hustain", "Toras Redone", "Silchas Ruin"], [
        { label: "Broken House Hust", locator: "Ch. 15", note: "Henarald endures the slaughter of three thousand soldiers.", refs: [3] },
        { label: "Death of Ivis", locator: "Ch. 26", note: "Dracons’s Hust-blooded captain falls beside Draconus at Tarns.", refs: [4] },
        { label: "Through the Gate", locator: "Ch. 14, 25", note: "Finarra Stone follows Resh into the Terondai.", refs: [2, 4] },
        { label: "Winter quarters", locator: "Ch. 4", note: "Calat Hustain holds the surviving Wardens near Glimmer Fate.", refs: [0] },
        { label: "Return to command", locator: "Ch. 21, 26", note: "Toras Redone leads the convict-filled Legion to Tarns.", refs: [3, 4] },
        { label: "Andii ally", locator: "Ch. 2, 26", note: "Silchas Ruin helps rebuild the Hust Legion for the battle.", refs: [0, 4] },
      ]),
    },
  ];

  const dir = path.join(DATA, "kharkanas-genealogy");
  writeStageLive(dir);
  writeJSON(path.join(dir, "map.json"), {
    version: 1,
    id: "kharkanas-genealogy",
    name: "Kharkanas · Tiste Houses & Elder Bloodlines",
    title: COLLECTION,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["kharkanas-01.json", "kharkanas-02.json"],
  });
  writeJSON(path.join(dir, "geography.json"), {
    chart: "genealogy",
    cartouche: [700, 46],
    subtitle: "Tiste houses, Azathanai & Jaghut kin",
    sources: GEN_SOURCES,
    note: "Bloodlines, adoptions, oaths, and divine ties from Forge of Darkness and Fall of Light. Grizzin Farl fathers both Errastas (by another mother) and Sechul Lath (with Kilmandaros). Lord Nimander yields Purake lands to Mother Dark, who adopts all three sons; Endest Silann serves without Purake blood.",
    keyLabels: { possession: "sees through", "blood-imprint": "blood murder", counterpart: "rival powers" },
    houses: [
      { id: "elder", name: "Azathanai & Jaghut", color: "#5c4a78" },
      { id: "dracons", name: "House Dracons", color: "#733749" },
      { id: "citadel", name: "Mother Dark & Citadel", color: "#32424d" },
      { id: "purake", name: "House Purake", color: "#364f78" },
      { id: "noble", name: "Enes, Tulla & Drukorlat", color: "#3f6952" },
      { id: "hust", name: "House Hust", color: "#7f4a2a" },
      { id: "light", name: "Urusander & Light", color: "#9c7224" },
    ],
    bands: ROW,
    nodes: drawn.nodes,
    unions: drawn.unions,
    edges: drawn.edges,
    annotations: [
      {
        at: [1062, 126],
        width: 300,
        kind: "note",
        title: "The Andii adoption",
        text: "Lord Nimander yields all Purake lands to Mother Dark, who adopts Anomander, Silchas Ruin, and Andarist as Children of Night.",
      },
      {
        at: [32, 494],
        width: 264,
        kind: "note",
        title: "Paternal half-brothers",
        text: "Grizzin Farl is father to both Errastas and Sechul Lath; Kilmandaros is mother to Sechul Lath alone (Forge of Darkness, Ch. 8 & 16).",
      },
      {
        at: [32, 672],
        width: 214,
        kind: "note",
        title: "Arathan & Korlat",
        text: "Arathan’s mother is unknown and is not Olar Ethil. Korlat springs from Draconus’s poisoned Finnest in burning Dracons Hold.",
      },
      {
        at: [32, 834],
        width: 272,
        kind: "note",
        title: "Father Light’s end",
        text: "After the hollow Citadel wedding in Fall of Light, Ch. 26, Renarr kills her adoptive father Urusander with a dagger.",
      },
    ],
    dynamic: {
      eras: [
        {
          id: "elder-roots",
          label: "Elder Powers & Founders",
          shortLabel: "Elder Roots",
          order: 0,
          dates: "Before civil war",
          note: "Azathanai, Jaghut lords, Srela, Mother Dark, and House patriarchs before open strife.",
        },
        {
          id: "forge-of-darkness",
          label: "Forge of Darkness",
          shortLabel: "Forge",
          order: 1,
          dates: "Forge of Darkness, Ch. 1–20",
          note: "Andii adoption, Karish’s murder, Enesdia’s wedding slaughter, and the Hust wine poisoning.",
        },
        {
          id: "winter-campaign",
          label: "Winter War & Terondai",
          shortLabel: "Winter War",
          order: 2,
          dates: "Fall of Light, Ch. 1–18",
          note: "Mother Dark’s withdrawal, Dracons Hold burning, Korlat’s Finnest birth, and Hood’s muster.",
        },
        {
          id: "tarns-citadel",
          label: "Tarns & Citadel Climax",
          shortLabel: "Tarns & End",
          order: 3,
          dates: "Fall of Light, Ch. 22–26",
          note: "Battle of the Valley of Tarns, hollow Citadel wedding, Renarr’s dagger, and Grey Shore.",
        },
      ],
      lenses: ["all", "blood", "political", "ontological"],
      presets: [
        {
          id: "draconus-house-cone",
          label: "Draconus, Mother Dark & heirs",
          note: "Traces Srela, Mother Dark, Olar Ethil, Envy, Spite, Malice, Arathan, Gothos, and Finnest-born Korlat.",
          mode: "cone",
          focusId: "draconus",
          direction: "both",
          depth: 2,
          edgeLens: "all",
        },
        {
          id: "purake-adoption-panel",
          label: "Purake brothers, Citadel & triplets",
          note: "Expands the central generation row: Anomander, Silchas Ruin, Andarist, Enesdia, Endest Silann, Emral Lanear, Arathan, and the triplets.",
          mode: "panel",
          panelId: "row-2",
          edgeLens: "all",
        },
        {
          id: "father-light-cone",
          label: "Father Light & Urusander’s circle",
          note: "Traces Syntara, Vatha Urusander, Osserc, adoptive killer Renarr, Mortal Sword Hunn Raal, Tathe Lorat, and Sheltatha Lore.",
          mode: "cone",
          focusId: "urusander",
          direction: "both",
          depth: 2,
          edgeLens: "all",
        },
        {
          id: "tarns-citadel-era",
          label: "Tarns & Citadel Climax cohort",
          note: "Highlights the figures active during Fall of Light’s closing crisis at the Valley of Tarns and Kharkanas Citadel.",
          mode: "era",
          era: "tarns-citadel",
          eraMode: "cohort",
          edgeLens: "all",
        },
        {
          id: "elder-ontological-lens",
          label: "Elder sight, Finnest & blood-murder",
          note: "Isolates supernatural ties: Mother Dark seeing through Endest Silann, Draconus’s Finnest birth of Korlat, Karish’s blood-murder, and rival powers.",
          mode: "atlas",
          edgeLens: "ontological",
        },
      ],
    },
  });
  writeJSON(path.join(dir, "places.json"), {
    regions: regions(ROW),
    settlements: {},
    titles: {},
    estimates: {},
    details: {},
    within: {},
  });
  writeJSON(path.join(dir, "kharkanas-01.json"), {
    title: "Forge of Darkness",
    series: SERIES,
    sources: GEN_SOURCES.slice(0, 5),
    limits: "Bloodlines, fostersages, and Elder ties attested in Forge of Darkness; non-kin tutor Sagander is omitted from family cards.",
    routes: genFodRoutes,
  });
  writeJSON(path.join(dir, "kharkanas-02.json"), {
    title: "Fall of Light",
    series: SERIES,
    sources: GEN_SOURCES.slice(5, 10),
    limits: "Tracks civil-war lineages, the Finnest birth of Korlat, Gethol’s return, and Renarr’s assassination of Urusander.",
    routes: genFolRoutes,
  });

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// 3. ANALYTICAL BOARD: kharkanas-schism (Tapered 1-to-3 Diverging Schism Plate)
// ============================================================================
function buildKharkanasSchism() {
  // 10 chapter-granular Track B sources (0..4 FoD, 5..9 FoL)
  const SCH_SOURCES = [
    fod("Ch. 1–3"),   // 0
    fod("Ch. 4–9"),   // 1
    fod("Ch. 12–15"), // 2
    fod("Ch. 16–18"), // 3
    fod("Ch. 19–20"), // 4
    fol("Ch. 1–4"),   // 5
    fol("Ch. 6–11"),  // 6
    fol("Ch. 16–18"), // 7
    fol("Ch. 22–23"), // 8
    fol("Ch. 24–26"), // 9
  ];

  // Layout geometry:
  //   Top header + cartouche + key: y = 26..170
  //   Column headers: y = 188
  //   Unified Act I Trunk: x = 34..228, y = 204..918
  //   Tapered 1-to-3 diverging ribbons (shape polygons): x = 228..304
  //   Three parallel aspect bands: x = 304..1366
  //     Light band:    y = 204..416 (h=212)
  //     Gap 1 (pills): y = 416..456 (h=40)
  //     Darkness band: y = 456..668 (h=212)
  //     Gap 2 (pills): y = 668..708 (h=40)
  //     Shadow band:   y = 708..920 (h=212)
  //   Columns inside bands:
  //     Col II  (FoD):         x = 324..606 (w=282)
  //     Alley 1 (shocks):      x = 606..668
  //     Col III (FoL):         x = 668..950 (w=282)
  //     Alley 2 (shocks):      x = 950..1012
  //     Col IV  (Aftermath):   x = 1012..1350 (w=338; Light splits into Tarns + Citadel dagger!)

  const spec = [
    // --- Header intro, key & column headers ---
    {
      mark: "text",
      at: [34, 48],
      anchor: "start",
      width: 446,
      style: "caption",
      size: 13,
      text: "Victory over the Forulkan leaves one Tiste realm straining at every seam. Forged iron, poisoned wine, K’rul’s veins, and a hollow wedding split Kurald Galain into Light, Darkness, and Shadow.",
    },
    {
      mark: "key",
      at: [956, 36],
      columns: 2,
      width: 204,
      size: 11.2,
      items: [
        { text: "Light & Legion", tint: "gold" },
        { text: "Darkness & Hust", tint: "violet" },
        { text: "Shadow & Warrens", tint: "teal" },
        { text: "Direct escalation", line: "solid", arrow: true, tint: "ink" },
        { text: "Cross-faction shock", line: "dashed", arrow: true, tint: "red" },
        { text: "Key artifact or turning", shape: "diamond", tint: "ink" },
      ],
    },

    { mark: "text", at: [131, 194], style: "heading", size: 11.5, text: "I · UNIFIED REALM" },
    { mark: "text", at: [465, 194], style: "heading", size: 11.5, text: "II · FORGE OF DARKNESS" },
    { mark: "text", at: [809, 194], style: "heading", size: 11.5, text: "III · FALL OF LIGHT" },
    { mark: "text", at: [1181, 194], style: "heading", size: 11.5, text: "IV · TARNS, CITADEL & SHORES" },

    // --- Tapered 1-to-3 Diverging Schism Ribbons (listed before bands/cards so shapes never cover text!) ---
    {
      mark: "shape",
      points: [[228, 434], [304, 214], [304, 408], [228, 512]],
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 0.9,
      lens: ["light"],
    },
    {
      mark: "shape",
      points: [[228, 518], [304, 464], [304, 660], [228, 606]],
      fill: "violet",
      tint: "violet",
      line: "solid",
      weight: 0.9,
      lens: ["darkness"],
    },
    {
      mark: "shape",
      points: [[228, 612], [304, 716], [304, 912], [228, 690]],
      fill: "teal",
      tint: "teal",
      line: "solid",
      weight: 0.9,
      lens: ["shadow"],
    },

    // --- Background Bands ---
    {
      mark: "band",
      id: "trunk-realm",
      box: [34, 204, 194, 716],
      tint: "ink",
      line: "double",
      weight: 1.1,
      label: "One realm at peace",
      side: "top",
      anchor: "middle",
      size: 11.5,
      locator: "Forge of Darkness, Ch. 1–3",
      refs: [0],
      note: "After breaking the Forulkan, noble Holds hold armed Houseblades while disbanded Legion veterans nurse bitter grievances.",
    },
    {
      mark: "band",
      id: "track-light",
      box: [304, 204, 1062, 212],
      tint: "gold",
      line: "solid",
      weight: 1.0,
      label: "Light · Urusander’s Legion",
      side: "top",
      anchor: "start",
      size: 11.5,
      lens: ["light", "shocks", "climax"],
      locator: "Forge of Darkness, Ch. 2, 9; Fall of Light, Ch. 1, 11, 26",
      refs: [0, 1, 5, 6, 9],
      note: "Disbanded veterans, poisoned wine, and Syntara’s faith elevate reluctant Urusander to Father Light—ending beneath Renarr’s dagger.",
    },
    {
      mark: "band",
      id: "track-dark",
      box: [304, 456, 1062, 212],
      tint: "violet",
      line: "solid",
      weight: 1.0,
      label: "Darkness · Citadel & Hust",
      side: "top",
      anchor: "start",
      size: 11.5,
      lens: ["darkness", "shocks", "climax"],
      locator: "Forge of Darkness, Ch. 3, 15; Fall of Light, Ch. 2, 18, 26",
      refs: [0, 2, 5, 7, 9],
      note: "Draconus etches the Terondai and Mother Dark turns inward while Hust Henarald’s silent sword divides the Purake brothers.",
    },
    {
      mark: "band",
      id: "track-shadow",
      box: [304, 708, 1062, 212],
      tint: "teal",
      line: "solid",
      weight: 1.0,
      label: "Shadow · Emurlahn & Elder Blood",
      side: "top",
      anchor: "start",
      size: 11.5,
      lens: ["shadow", "shocks", "climax"],
      locator: "Forge of Darkness, Ch. 4, 16; Fall of Light, Ch. 4, 22–23",
      refs: [1, 3, 5, 8],
      note: "K’rul opens free blood-warrens, T’riss wakes the river god, Denier survivors name Emurlahn, and dragons breach Starvald Demelain.",
    },

    // --- Column I: Unified Trunk Cards + Compact Actor Medallions (6 cards) ---
    {
      mark: "card",
      id: "origin-legion",
      box: [48, 248, 166, 92],
      title: "Disbanded Legion",
      text: "Veterans sidelined while noble Holds keep armed blades",
      shape: "box",
      tint: "gold",
      size: 12.5,
      lens: ["light"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 2–3",
      refs: [0],
      note: "Urusander sends his victorious Legion into reserve while House Hust stays armed at the southern iron mines.",
    },
    {
      mark: "card",
      id: "chip-origin-light",
      box: [56, 354, 150, 34],
      title: "Neret Sorr reserve",
      shape: "round",
      tint: "gold",
      size: 11,
      lens: ["light"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 2, 7",
      refs: [0, 1],
      note: "Veteran captains gather at Neret Sorr nursing grievance against the highborn Houses.",
    },
    {
      mark: "card",
      id: "origin-consort",
      box: [48, 498, 166, 92],
      title: "Consort & Citadel",
      text: "Draconus stands beside Mother Dark; Holds resent him",
      shape: "box",
      tint: "violet",
      size: 12.5,
      lens: ["darkness"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 1–2",
      refs: [0],
      note: "Noble Houses resent Azathanai outsider Draconus claiming the title of Consort and demand a Tiste husband.",
    },
    {
      mark: "card",
      id: "chip-origin-dark",
      box: [56, 604, 150, 34],
      title: "Andii sons adopted",
      shape: "round",
      tint: "violet",
      size: 11,
      lens: ["darkness"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 3",
      refs: [0],
      note: "Lord Nimander yields House Purake to Mother Dark, who adopts Anomander, Silchas Ruin, and Andarist.",
    },
    {
      mark: "card",
      id: "origin-elders",
      box: [48, 748, 166, 92],
      title: "Stirring borders",
      text: "Caustic Vitr creeps; Azathanai & Jaghut stir westward",
      shape: "box",
      tint: "teal",
      size: 12.5,
      lens: ["shadow"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 3–5",
      refs: [0, 1],
      note: "The silver Sea of Vitr erodes Glimmer Fate while Errastas, K’rul, and the Jaghut stir past Bareth Solitude.",
    },
    {
      mark: "card",
      id: "chip-origin-shadow",
      box: [56, 854, 150, 34],
      title: "Outer Reach watch",
      shape: "round",
      tint: "teal",
      size: 11,
      lens: ["shadow"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 4",
      refs: [1],
      note: "Calat Hustain’s Wardens patrol Glimmer Fate along the acidic Vitr shore.",
    },

    // --- Band 1: LIGHT (Cards + Quantitative & Climax Medallions) ---
    {
      mark: "card",
      id: "light-raal",
      box: [324, 240, 282, 84],
      title: "Hunn Raal’s treacheries",
      text: "Bridal massacre sparks blood feud; Hust Legion crippled",
      shape: "box",
      tint: "gold",
      size: 13,
      lens: ["light", "shocks"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 15, 19",
      refs: [2, 4],
      note: "Hunn Raal unleashes killers on Andarist’s wedding and laces the Hust Legion’s wine to clear the path to civil war.",
    },
    {
      mark: "dot",
      id: "med-hust-poison",
      at: [340, 346],
      r: 6,
      shape: "diamond",
      tint: "red",
      label: "3,000 Hust poisoned · Ch. 19",
      side: "right",
      size: 11.2,
      lens: ["light", "shocks"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 19; Fall of Light, Ch. 3",
      refs: [4, 5],
      note: "Three thousand soldiers of Mother Dark’s strongest army die from poisoned wine at the southern mines.",
    },
    {
      mark: "dot",
      id: "med-wedding-slain",
      at: [340, 382],
      r: 6,
      shape: "diamond",
      tint: "gold",
      label: "Enesdia & Lord Jaen slain · Ch. 15",
      side: "right",
      size: 11.2,
      lens: ["light", "shocks"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 14–15",
      refs: [2],
      note: "The murder of Andarist’s bride blinds Kadaspala and drives the Purake brothers apart.",
    },

    {
      mark: "card",
      id: "light-father",
      box: [668, 240, 282, 84],
      title: "High House Light rises",
      text: "Syntara crowns Father Light; Raal claims Light sorcery",
      shape: "box",
      tint: "gold",
      size: 13,
      lens: ["light", "shocks"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 1, 7, 11",
      refs: [5, 6],
      note: "High Priestess Syntara proclaims reluctant Vatha Urusander Father Light while Hunn Raal names himself Mortal Sword.",
    },
    {
      mark: "dot",
      id: "med-wardens-broken",
      at: [684, 346],
      r: 6,
      shape: "diamond",
      tint: "gold",
      label: "Wardens shattered · Ch. 1",
      side: "right",
      size: 11.2,
      lens: ["light"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 1, 4",
      refs: [5],
      note: "Urusander’s Legion breaks Calat Hustain’s Outer Reach Wardens in winter fighting.",
    },
    {
      mark: "dot",
      id: "med-sceptre-forged",
      at: [684, 382],
      r: 6,
      shape: "diamond",
      tint: "gold",
      label: "Sceptre of Elemental Light · Ch. 11",
      side: "right",
      size: 11.2,
      lens: ["light"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 11, 26",
      refs: [6, 9],
      note: "Hunn Raal bears the sceptre of Elemental Light until Mother Dark compels him to hand it to Urusander.",
    },

    // Act IV Light splits cleanly into Battle of Tarns + FoL Ch. 26 Citadel Climax!
    {
      mark: "card",
      id: "light-tarns",
      box: [1012, 240, 152, 84],
      title: "Battle of Tarns",
      text: "Legion breaks highborn & Hust lines",
      shape: "box",
      tint: "gold",
      line: "double",
      size: 12.2,
      lens: ["light", "shocks", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 24–26",
      refs: [9],
      note: "In the basin where his Legion first mustered, Urusander overwhelms the Houseblades and convict-filled Hust.",
    },
    {
      mark: "card",
      id: "light-citadel",
      box: [1190, 240, 162, 84],
      title: "Citadel wedding",
      text: "Mother Dark takes throne; sceptre yielded",
      shape: "box",
      tint: "gold",
      line: "double",
      size: 12.2,
      lens: ["light", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 26",
      refs: [9],
      note: "In Kharkanas’s old Throne Room, Mother Dark makes Raal yield the sceptre and clasps Urusander’s hand in hollow union.",
    },
    {
      mark: "card",
      id: "climax-renarr-dagger",
      box: [1024, 344, 316, 48],
      title: "Renarr kills Father Light · Ch. 26",
      text: "Dagger beneath shoulder blade in Citadel quarters",
      shape: "round",
      tint: "red",
      line: "solid",
      weight: 1.4,
      size: 11.5,
      lens: ["light", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 26",
      refs: [9],
      note: "Speaking of justice after the hollow wedding, adopted daughter Renarr sinks her dagger beneath Vatha Urusander’s left shoulder blade.",
    },

    // --- Band 2: DARKNESS (Cards + Artifact Medallions) ---
    {
      mark: "card",
      id: "dark-terondai",
      box: [324, 492, 282, 84],
      title: "Terondai & Vengeance",
      text: "Gate of Darkness etched; silent Hust blade forged",
      shape: "box",
      tint: "violet",
      size: 13,
      lens: ["darkness"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 15; Fall of Light, Ch. 2",
      refs: [2, 5],
      note: "Draconus carves the blazing Terondai into Citadel stone while Anomander claims Henarald’s silent sword.",
    },
    {
      mark: "dot",
      id: "med-terondai",
      at: [340, 598],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Terondai · Gate of Darkness",
      side: "right",
      size: 11.2,
      lens: ["darkness"],
      books: ["Forge of Darkness", "Fall of Light"],
      locator: "Forge of Darkness, Ch. 20; Fall of Light, Ch. 2",
      refs: [4, 5],
      note: "Draconus’s gift seals Mother Dark behind a manifest threshold that Finarra Stone and Resh later cross.",
    },
    {
      mark: "dot",
      id: "med-vengeance-grief",
      at: [340, 634],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Vengeance / Grief · Ch. 15",
      side: "right",
      size: 11.2,
      lens: ["darkness"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 15",
      refs: [2],
      note: "Anomander names his silent Hust sword Vengeance over Enesdia’s body while Andarist pleads for Grief.",
    },

    {
      mark: "card",
      id: "dark-withdraws",
      box: [668, 492, 282, 84],
      title: "Chamber of Night",
      text: "Mother Dark turns inward; Citadel priests conspire",
      shape: "box",
      tint: "violet",
      size: 13,
      lens: ["darkness", "shocks"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 2, 10, 18",
      refs: [5, 6, 7],
      note: "Mother Dark watches Kharkanas through Endest Silann’s bleeding palms while Emral Lanear and Rise Herat plot against Draconus.",
    },
    {
      mark: "dot",
      id: "med-endest-hands",
      at: [684, 598],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Endest Silann bleeds sight · Ch. 2",
      side: "right",
      size: 11.2,
      lens: ["darkness"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 2",
      refs: [5],
      note: "Holding no Purake blood, acolyte Endest becomes Mother Dark’s living eyes in the city.",
    },
    {
      mark: "dot",
      id: "med-dracons-burns",
      at: [684, 634],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Dracons Hold burns; Korlat born · Ch. 16",
      side: "right",
      size: 11.2,
      lens: ["darkness"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 16",
      refs: [7],
      note: "Olar Ethil entombs Envy and Spite while Sandalath walks from the blaze with Eleint-touched Korlat.",
    },

    {
      mark: "card",
      id: "dark-wagon",
      box: [1012, 492, 340, 84],
      title: "Chained wagon & surrender",
      text: "Draconus vanishes at Tarns; Anomander yields banner",
      shape: "box",
      tint: "violet",
      line: "double",
      size: 13,
      lens: ["darkness", "shocks", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 18, 26",
      refs: [7, 9],
      note: "After embracing Night beside his unfinished wagon and chains, Draconus vanishes at Tarns and Anomander lowers the Andii standard.",
    },
    {
      mark: "dot",
      id: "med-wagon-chains",
      at: [1028, 598],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Unfinished wagon & chains · Ch. 18",
      side: "right",
      size: 11.2,
      lens: ["darkness", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 18",
      refs: [7],
      note: "In a clearing of standing stones, Draconus shapes the wagon and chains that foreshadow Dragnipur.",
    },
    {
      mark: "dot",
      id: "med-ivis-falls",
      at: [1028, 634],
      r: 6,
      shape: "diamond",
      tint: "violet",
      label: "Ivis falls; Vengeance yielded · Ch. 26",
      side: "right",
      size: 11.2,
      lens: ["darkness", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 26",
      refs: [9],
      note: "With Dracons captain Ivis dead on the field, Anomander resolves to surrender Vengeance to Andarist.",
    },

    // --- Band 3: SHADOW & ELDER BLOOD (Cards + Medallions) ---
    {
      mark: "card",
      id: "shadow-krul",
      box: [324, 744, 282, 84],
      title: "Blood-warrens & T’riss",
      text: "K’rul bleeds free sorcery; T’riss wakes river god",
      shape: "box",
      tint: "teal",
      size: 13,
      lens: ["shadow", "shocks"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 8–9, 16",
      refs: [1, 3],
      note: "Opposing Errastas’s bound blood-murder, K’rul gives warrens freely while Vitr-born T’riss floods Kharkanas’s streets.",
    },
    {
      mark: "dot",
      id: "med-karish-slain",
      at: [340, 850],
      r: 6,
      shape: "diamond",
      tint: "red",
      label: "Karish slain by half-brothers · Ch. 8",
      side: "right",
      size: 11.2,
      lens: ["shadow"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 8, 16",
      refs: [1, 3],
      note: "Errastas and Sechul Lath murder Hood’s mate Karish to forge power in blood.",
    },
    {
      mark: "dot",
      id: "med-krul-veins",
      at: [340, 886],
      r: 6,
      shape: "diamond",
      tint: "teal",
      label: "K’rul opens free warrens · Ch. 16",
      side: "right",
      size: 11.2,
      lens: ["shadow"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 16",
      refs: [3],
      note: "Keruli leaks his blood-power into living pathways open to mortal mages.",
    },

    {
      mark: "card",
      id: "shadow-emurlahn",
      box: [668, 744, 282, 84],
      title: "Emurlahn named",
      text: "Denier pogroms birth Watch; Shake elders slain",
      shape: "box",
      tint: "teal",
      size: 13,
      lens: ["shadow", "shocks"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 4, 17",
      refs: [5, 7],
      note: "Hunter Glyph names deserter Narad Yedan the Watch and speaks the shoreline’s old word—Emurlahn—as Legion raiders butcher Shake elders.",
    },
    {
      mark: "dot",
      id: "med-yedan-watch",
      at: [684, 850],
      r: 6,
      shape: "diamond",
      tint: "teal",
      label: "Yedan Narad & Emurlahn · Ch. 4",
      side: "right",
      size: 11.2,
      lens: ["shadow"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 4",
      refs: [5],
      note: "Emurlahn names the narrow shoreline—Menas, Shadow, in the speech of Eleint.",
    },
    {
      mark: "dot",
      id: "med-shake-slain",
      at: [684, 886],
      r: 6,
      shape: "diamond",
      tint: "teal",
      label: "Yannis elders murdered · Ch. 17",
      side: "right",
      size: 11.2,
      lens: ["shadow"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 17",
      refs: [7],
      note: "Sheccanto and Skelenal fall to Legion raiders, pushing the Shake into exile.",
    },

    {
      mark: "card",
      id: "shadow-shores",
      box: [1012, 744, 340, 84],
      title: "Grey Shore & Hood’s War",
      text: "Eleint breach Demelain; Scabandari & Hood march",
      shape: "box",
      tint: "teal",
      line: "double",
      size: 13,
      lens: ["shadow", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 6, 22–23",
      refs: [6, 8],
      note: "Dragons pour through Starvald Demelain toward Shadow’s throne as K’rul guides Scabandari north and Hood musters against Death.",
    },
    {
      mark: "dot",
      id: "med-starvald",
      at: [1028, 850],
      r: 6,
      shape: "diamond",
      tint: "teal",
      label: "Starvald Demelain opens · Ch. 22",
      side: "right",
      size: 11.2,
      lens: ["shadow", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 22",
      refs: [8],
      note: "Eleint descend above the Vitr seeking the Throne of Shadow at the Grey Shore.",
    },
    {
      mark: "dot",
      id: "med-hood-army",
      at: [1028, 886],
      r: 6,
      shape: "diamond",
      tint: "teal",
      label: "Hood’s war on Death · Ch. 6, 23",
      side: "right",
      size: 11.2,
      lens: ["shadow", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 6, 23",
      refs: [6, 8],
      note: "Arathan and freed Gethol join Hood’s western host of Jaghut, Thel Akai, Dog-Runners, and Ilnap.",
    },

    // --- Direct Aspect Escalation Links ---
    { mark: "link", id: "l-leg-raal", from: "origin-legion", to: "light-raal", arrow: "end", tint: "gold", weight: 2, lens: ["light"], locator: "Forge of Darkness, Ch. 2, 19", refs: [0, 4], note: "Disbanded veterans’ anger fuels Hunn Raal’s covert murders." },
    { mark: "link", id: "l-raal-father", from: "light-raal", to: "light-father", arrow: "end", tint: "gold", weight: 2, lens: ["light"], locator: "Forge of Darkness, Ch. 19; Fall of Light, Ch. 1", refs: [4, 5], note: "Clearing the Hust Legion opens the road for Syntara’s faith." },
    { mark: "link", id: "l-father-tarns", from: "light-father", to: "light-tarns", arrow: "end", tint: "gold", weight: 2, lens: ["light", "climax"], locator: "Fall of Light, Ch. 19, 24", refs: [9], note: "Urusander marches from Neret Sorr to break the highborn at Tarns." },
    { mark: "link", id: "l-tarns-citadel", from: "light-tarns", to: "light-citadel", arrow: "end", tint: "gold", weight: 2, lens: ["light", "climax"], locator: "Fall of Light, Ch. 26", refs: [9], note: "Victory at Tarns carries Father Light into Kharkanas’s old Throne Room." },
    { mark: "link", id: "l-citadel-dagger", name: "Renarr kills Father Light", from: "light-citadel", to: "climax-renarr-dagger", arrow: "end", tint: "red", weight: 1.8, lens: ["light", "climax"], locator: "Fall of Light, Ch. 26", refs: [9], note: "Immediately after the hollow wedding, Renarr kills Urusander in his quarters." },

    { mark: "link", id: "l-con-tero", from: "origin-consort", to: "dark-terondai", arrow: "end", tint: "violet", weight: 2, lens: ["darkness"], locator: "Forge of Darkness, Ch. 15", refs: [2], note: "Draconus carves the Terondai while Henarald arms Anomander." },
    { mark: "link", id: "l-tero-with", from: "dark-terondai", to: "dark-withdraws", arrow: "end", tint: "violet", weight: 2, lens: ["darkness"], locator: "Fall of Light, Ch. 2", refs: [5], note: "The Gate of Darkness deepens Mother Dark’s isolation inside the Citadel." },
    { mark: "link", id: "l-with-wag", from: "dark-withdraws", to: "dark-wagon", arrow: "end", tint: "violet", weight: 2, lens: ["darkness", "climax"], locator: "Fall of Light, Ch. 18, 26", refs: [7, 9], note: "Priestly intrigue sends Draconus to Tarns and breaks Andii resistance." },

    { mark: "link", id: "l-eld-krul", from: "origin-elders", to: "shadow-krul", arrow: "end", tint: "teal", weight: 2, lens: ["shadow"], locator: "Forge of Darkness, Ch. 8, 16", refs: [1, 3], note: "Free warrens and Vitr magic breach Kurald Galain’s old isolation." },
    { mark: "link", id: "l-krul-emur", from: "shadow-krul", to: "shadow-emurlahn", arrow: "end", tint: "teal", weight: 2, lens: ["shadow"], locator: "Fall of Light, Ch. 4, 17", refs: [5, 7], note: "Awakened shrines and Denier pogroms forge a third people on the shore." },
    { mark: "link", id: "l-emur-grey", from: "shadow-emurlahn", to: "shadow-shores", arrow: "end", tint: "teal", weight: 2, lens: ["shadow", "climax"], locator: "Fall of Light, Ch. 22–23", refs: [8], note: "Shadow’s narrow shore draws dragons and Scabandari northward." },

    // --- On-Plate Labeled Red Shock Pills (wired inline along each red shock arrow!) ---
    {
      mark: "card",
      id: "pill-shock-1",
      box: [396, 422, 238, 28],
      title: "Poison & wedding → Citadel plot",
      shape: "round",
      tint: "red",
      size: 11,
      lens: ["shocks"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 2, 10",
      refs: [5, 6],
      note: "The Hust poisoning and wedding slaughter push Emral Lanear to plot Draconus’s removal.",
    },
    {
      mark: "card",
      id: "pill-shock-2",
      box: [430, 674, 236, 28],
      title: "River god wakes → Legion recall",
      shape: "round",
      tint: "red",
      size: 11,
      lens: ["shocks"],
      books: ["Forge of Darkness"],
      locator: "Forge of Darkness, Ch. 12, 18",
      refs: [2, 3],
      note: "T’riss waking the Shake river god gives Hunn Raal his pretext to recall Urusander’s Legion.",
    },
    {
      mark: "card",
      id: "pill-shock-3",
      box: [740, 422, 244, 28],
      title: "Houseblades march → Tarns clash",
      shape: "round",
      tint: "red",
      size: 11,
      lens: ["shocks", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 24–26",
      refs: [9],
      note: "Silchas’s rebuilt Hust Legion and Dracons Houseblades march out to meet Father Light at Tarns.",
    },
    {
      mark: "card",
      id: "pill-shock-4",
      box: [766, 674, 242, 28],
      title: "Shake assassin → Chained wagon",
      shape: "round",
      tint: "red",
      size: 11,
      lens: ["shocks", "climax"],
      books: ["Fall of Light"],
      locator: "Fall of Light, Ch. 18, 25",
      refs: [7, 9],
      note: "Shake assassin Caplo Dreem hunts Draconus beside his unfinished wagon and chains.",
    },

    // --- Cross-Faction Red Dashed Shock Links (routed directly THROUGH each shock pill!) ---
    {
      mark: "link",
      id: "shock-raal-pill",
      name: "Hust poison sparks plot",
      from: "light-raal",
      to: "pill-shock-1",
      via: [[620, 304]],
      bend: "elbow",
      line: "dashed",
      tint: "red",
      weight: 1.7,
      lens: ["shocks"],
      locator: "Fall of Light, Ch. 2, 10",
      refs: [5, 6],
      note: "Hunn Raal’s murders and the Hust poisoning trigger the Citadel conspiracy.",
    },
    {
      mark: "link",
      id: "shock-raal-dark",
      name: "Plot reaches Citadel",
      from: "pill-shock-1",
      to: "dark-withdraws",
      via: [[620, 514]],
      bend: "elbow",
      line: "dashed",
      arrow: "end",
      tint: "red",
      weight: 1.7,
      lens: ["shocks"],
      locator: "Fall of Light, Ch. 2, 10",
      refs: [5, 6],
      note: "Emral Lanear and Rise Herat conspire inside the Citadel to trade Draconus for peace.",
    },
    {
      mark: "link",
      id: "shock-krul-pill",
      name: "River god wakes",
      from: "shadow-krul",
      to: "pill-shock-2",
      via: [[650, 766]],
      bend: "elbow",
      line: "dashed",
      tint: "red",
      weight: 1.7,
      lens: ["shocks"],
      locator: "Forge of Darkness, Ch. 12, 18",
      refs: [2, 3],
      note: "T’riss waking the Shake river god sends shockwaves out of Shadow’s shrines.",
    },
    {
      mark: "link",
      id: "shock-krul-light",
      name: "Pretext for Legion recall",
      from: "pill-shock-2",
      to: "light-father",
      via: [[650, 306]],
      bend: "elbow",
      line: "dashed",
      arrow: "end",
      tint: "red",
      weight: 1.7,
      lens: ["shocks"],
      locator: "Forge of Darkness, Ch. 12, 18",
      refs: [2, 3],
      note: "Hunn Raal seizes upon the flood as pretext to mobilize Urusander’s Legion.",
    },
    {
      mark: "link",
      id: "shock-dark-pill",
      name: "Houseblades march east",
      from: "dark-withdraws",
      to: "pill-shock-3",
      via: [[970, 514]],
      bend: "elbow",
      line: "dashed",
      tint: "red",
      weight: 1.7,
      lens: ["shocks", "climax"],
      locator: "Fall of Light, Ch. 24–26",
      refs: [9],
      note: "Andii Houseblades and the convict Hust Legion march east out of Kharkanas.",
    },
    {
      mark: "link",
      id: "shock-dark-tarns",
      name: "Clash at Tarns",
      from: "pill-shock-3",
      to: "light-tarns",
      via: [[970, 304]],
      bend: "elbow",
      line: "dashed",
      arrow: "end",
      tint: "red",
      weight: 1.7,
      lens: ["shocks", "climax"],
      locator: "Fall of Light, Ch. 24–26",
      refs: [9],
      note: "The highborn and Hust hosts collide with Father Light’s Legion at the Valley of Tarns.",
    },
    {
      mark: "link",
      id: "shock-emur-pill",
      name: "Caplo tracks Draconus",
      from: "shadow-emurlahn",
      to: "pill-shock-4",
      via: [[994, 766]],
      bend: "elbow",
      line: "dashed",
      tint: "red",
      weight: 1.7,
      lens: ["shocks", "climax"],
      locator: "Fall of Light, Ch. 18, 25",
      refs: [7, 9],
      note: "Shake assassin Caplo Dreem leaves the Yedan road hunting Draconus.",
    },
    {
      mark: "link",
      id: "shock-emur-wagon",
      name: "Hunt reaches chained wagon",
      from: "pill-shock-4",
      to: "dark-wagon",
      via: [[994, 554]],
      bend: "elbow",
      line: "dashed",
      arrow: "end",
      tint: "red",
      weight: 1.7,
      lens: ["shocks", "climax"],
      locator: "Fall of Light, Ch. 18, 25",
      refs: [7, 9],
      note: "Caplo Dreem tracks Draconus toward the Citadel and his unfinished chained wagon.",
    },
  ];

  // 6 analytical walkthrough routes (2 FoD, 4 FoL) referencing exact openable mark titles!
  const schFodRoutes = [
    {
      name: "Forging of Darkness & iron",
      major: true,
      refs: [0, 2, 4],
      stops: ["Consort & Citadel", "Andii sons adopted", "Terondai & Vengeance", "Vengeance / Grief · Ch. 15", "Terondai · Gate of Darkness"],
      note: "Traces how Draconus’s gifts and Henarald’s silent blade deepen Darkness while breaking Anomander from Andarist.",
      visits: makeVisits("sch-dark-fod", ["Consort & Citadel", "Andii sons adopted", "Terondai & Vengeance", "Vengeance / Grief · Ch. 15", "Terondai · Gate of Darkness"], [
        { label: "Draconus at court", locator: "Ch. 1–2", note: "Highborn Holds resent Mother Dark’s Azathanai Consort.", refs: [0] },
        { label: "Purake sons adopted", locator: "Ch. 3", note: "Mother Dark names Nimander’s three sons Children of Night.", refs: [0] },
        { label: "Iron and gate", locator: "Ch. 15", note: "Henarald finishes his silent blade as Draconus shapes his gift.", refs: [2] },
        { label: "Rift over Enesdia", locator: "Ch. 15", note: "Anomander names the sword Vengeance over Andarist’s plea for Grief.", refs: [2] },
        { label: "Threshold etched", locator: "Ch. 20", note: "Draconus returns from the west to carve the Terondai.", refs: [4] },
      ]),
    },
    {
      name: "Poisoned wine & blood-warrens",
      major: true,
      refs: [0, 1, 2, 3, 4],
      stops: ["Disbanded Legion", "Hunn Raal’s treacheries", "3,000 Hust poisoned · Ch. 19", "Stirring borders", "Blood-warrens & T’riss", "K’rul opens free warrens · Ch. 16"],
      note: "Follows Raal’s covert war against the Hust alongside K’rul’s free sorcery and T’riss’s arrival from the Vitr.",
      visits: makeVisits("sch-poison-fod", ["Disbanded Legion", "Hunn Raal’s treacheries", "3,000 Hust poisoned · Ch. 19", "Stirring borders", "Blood-warrens & T’riss", "K’rul opens free warrens · Ch. 16"], [
        { label: "Veterans sidelined", locator: "Ch. 2", note: "Urusander’s disbanded officers nurse grievance at Neret Sorr.", refs: [0] },
        { label: "Covert killings", locator: "Ch. 15, 19", note: "Hunn Raal engineers the wedding slaughter and Hust poisoning.", refs: [2, 4] },
        { label: "Hust Legion broken", locator: "Ch. 19", note: "Three thousand Hust soldiers die from laced wine.", refs: [4] },
        { label: "Elder powers wake", locator: "Ch. 3–5", note: "The Vitr creeps as Azathanai stir across Bareth Solitude.", refs: [0, 1] },
        { label: "T’riss & Karish", locator: "Ch. 8–9", note: "Karish is murdered as T’riss wakes the Shake river god.", refs: [1] },
        { label: "Free blood-warrens", locator: "Ch. 16", note: "K’rul bleeds sorcery freely to counter Errastas’s monopoly.", refs: [3] },
      ]),
    },
  ];

  const schFolRoutes = [
    {
      name: "From Father Light to Renarr’s dagger",
      major: true,
      refs: [0, 1, 4],
      stops: ["High House Light rises", "Wardens shattered · Ch. 1", "Battle of Tarns", "Citadel wedding", "Renarr kills Father Light · Ch. 26"],
      note: "Follows Urusander’s reluctant ascent from Neret Sorr through Tarns to his hollow wedding and assassination by Renarr.",
      visits: makeVisits("sch-light-fol", ["High House Light rises", "Wardens shattered · Ch. 1", "Battle of Tarns", "Citadel wedding", "Renarr kills Father Light · Ch. 26"], [
        { label: "Syntara’s proclamation", locator: "Ch. 1, 7", note: "High Priestess Syntara crowns Urusander Father Light.", refs: [0, 1] },
        { label: "Outer Reach crushed", locator: "Ch. 1", note: "Urusander’s Legion breaks Calat Hustain’s Wardens in winter.", refs: [0] },
        { label: "Field of Tarns", locator: "Ch. 24–26", note: "Light shatters the Houseblades and convict-filled Hust.", refs: [4] },
        { label: "Hollow throne room", locator: "Ch. 26", note: "Mother Dark makes Raal surrender the sceptre and clasps Urusander’s hand.", refs: [4] },
        { label: "Renarr’s justice", locator: "Ch. 26", note: "Renarr sinks her dagger beneath Urusander’s left shoulder blade.", refs: [4] },
      ]),
    },
    {
      name: "The withdrawal of Night",
      major: true,
      refs: [0, 2, 4],
      stops: ["Chamber of Night", "Endest Silann bleeds sight · Ch. 2", "Dracons Hold burns; Korlat born · Ch. 16", "Chained wagon & surrender", "Unfinished wagon & chains · Ch. 18", "Ivis falls; Vengeance yielded · Ch. 26"],
      note: "Traces Mother Dark’s retreat behind the Terondai, Draconus’s chained wagon, and Anomander lowering the Andii banner.",
      visits: makeVisits("sch-dark-fol", ["Chamber of Night", "Endest Silann bleeds sight · Ch. 2", "Dracons Hold burns; Korlat born · Ch. 16", "Chained wagon & surrender", "Unfinished wagon & chains · Ch. 18", "Ivis falls; Vengeance yielded · Ch. 26"], [
        { label: "Priestly intrigue", locator: "Ch. 2", note: "Emral Lanear and Rise Herat plot to trade Draconus for peace.", refs: [0] },
        { label: "Living vessel", locator: "Ch. 2", note: "Mother Dark sees Kharkanas through Endest Silann’s wounded palms.", refs: [0] },
        { label: "Dracons collapses", locator: "Ch. 16", note: "Olar Ethil buries Envy and Spite as Sandalath bears Korlat.", refs: [2] },
        { label: "Tarns & disappearance", locator: "Ch. 26", note: "Draconus vanishes during the rout at Tarns.", refs: [4] },
        { label: "Wagon of chains", locator: "Ch. 18", note: "Mother Dark embraces Draconus beside his unfinished wagon.", refs: [2] },
        { label: "Standard lowered", locator: "Ch. 26", note: "After Ivis falls, Anomander resolves to give Vengeance to Andarist.", refs: [4] },
      ]),
    },
    {
      name: "The naming of Emurlahn",
      refs: [0, 2, 3],
      stops: ["Emurlahn named", "Yedan Narad & Emurlahn · Ch. 4", "Yannis elders murdered · Ch. 17", "Grey Shore & Hood’s War", "Starvald Demelain opens · Ch. 22"],
      note: "Follows Denier pogroms and Shake exile into the naming of Shadow’s shoreline as dragons breach Starvald Demelain.",
      visits: makeVisits("sch-shadow-fol", ["Emurlahn named", "Yedan Narad & Emurlahn · Ch. 4", "Yannis elders murdered · Ch. 17", "Grey Shore & Hood’s War", "Starvald Demelain opens · Ch. 22"], [
        { label: "Third people born", locator: "Ch. 4", note: "Survivors caught between Light and Darkness gather in the woods.", refs: [0] },
        { label: "Old word for shore", locator: "Ch. 4", note: "Glyph names Narad the Watch and speaks the word Emurlahn.", refs: [0] },
        { label: "Shake shrine broken", locator: "Ch. 17", note: "Legion raiders slay Sheccanto and Skelenal at Yannis.", refs: [2] },
        { label: "March to the Grey Shore", locator: "Ch. 22", note: "K’rul guides Scabandari northward past the caustic Vitr.", refs: [3] },
        { label: "Dragons descend", locator: "Ch. 22", note: "Eleint pour through Starvald Demelain seeking Shadow’s throne.", refs: [3] },
      ]),
    },
    {
      name: "Cross-faction shocks",
      refs: [0, 1, 2, 4],
      stops: ["Poison & wedding → Citadel plot", "Houseblades march → Tarns clash", "Shake assassin → Chained wagon", "Hood’s war on Death · Ch. 6, 23"],
      note: "Links the four cross-stream shocks that prevent Light, Darkness, and Shadow from fracturing in isolation.",
      visits: makeVisits("sch-shocks-fol", ["Poison & wedding → Citadel plot", "Houseblades march → Tarns clash", "Shake assassin → Chained wagon", "Hood’s war on Death · Ch. 6, 23"], [
        { label: "Poison sparks Citadel plot", locator: "Ch. 2, 10", note: "The Hust massacre forces Emral Lanear to plot Draconus’s fall.", refs: [0, 1] },
        { label: "Houseblades take the field", locator: "Ch. 24–26", note: "Darkness’s remnant armies confront Father Light in the valley.", refs: [4] },
        { label: "Caplo Dreem’s hunt", locator: "Ch. 18, 25", note: "The Shake warlock tracks Draconus beside the chained wagon.", refs: [2, 4] },
        { label: "Hood’s western muster", locator: "Ch. 6, 23", note: "In the west, Hood gathers living peoples to wage war on Death.", refs: [1, 3] },
      ]),
    },
  ];

  const dir = path.join(DATA, "kharkanas-schism");
  writeStageLive(dir);
  writeJSON(path.join(dir, "map.json"), {
    version: 1,
    id: "kharkanas-schism",
    name: "The Fracturing of Kurald Galain",
    title: COLLECTION,
    author: AUTHOR,
    category: CATEGORY,
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    places: "places.json",
    books: ["kharkanas-01.json", "kharkanas-02.json"],
  });
  writeJSON(path.join(dir, "geography.json"), {
    chart: "diagram",
    archetype: "board",
    subtitle: "One realm splits: Light, Darkness & Shadow",
    cartouche: [700, 100],
    sources: SCH_SOURCES,
    note: "Shows how one post-war Tiste realm cleaves into Light, Darkness, and Shadow across Forge of Darkness and Fall of Light. Tapered ribbons split the unified Act I trunk into three aspect corridors, with red shock arrows marking cross-faction collisions and culminating in the Valley of Tarns and Renarr’s Citadel dagger.",
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [
        {
          id: "all",
          label: "Full Schism Plate",
          note: "Shows all three diverging aspects (Light, Darkness, Shadow) and cross-faction shocks.",
        },
      ],
      lenses: [
        { id: "all", label: "All three aspects" },
        {
          id: "light",
          label: "Light · Urusander’s Legion",
          note: "Disbanded veterans, Hunn Raal’s treacheries, High House Light, Tarns, and Renarr’s dagger.",
        },
        {
          id: "darkness",
          label: "Darkness · Citadel & Hust",
          note: "Draconus’s Terondai, Henarald’s silent sword, Mother Dark’s withdrawal, and the chained wagon.",
        },
        {
          id: "shadow",
          label: "Shadow · Emurlahn & Elder Blood",
          note: "K’rul’s free blood-warrens, Denier exile naming Emurlahn, Starvald Demelain, and Hood’s war.",
        },
        {
          id: "shocks",
          label: "Cross-faction shocks",
          note: "The four red shock arrows and turning pills where Light, Darkness, and Shadow collide.",
        },
        {
          id: "climax",
          label: "Tarns, Citadel & Grey Shore",
          note: "Act IV convergence: Battle of Tarns, hollow Citadel wedding, Renarr’s dagger, chained wagon, and Starvald Demelain.",
        },
      ],
      presets: [
        {
          id: "light-legion-rise",
          label: "Light · Legion to Renarr’s dagger",
          lens: "light",
          note: "Follows disbanded veterans from Neret Sorr through Hunn Raal’s poisonings, High House Light, the Valley of Tarns, and Renarr’s Citadel dagger.",
        },
        {
          id: "darkness-terondai-wagon",
          label: "Darkness · Terondai & chained wagon",
          lens: "darkness",
          note: "Isolates Draconus’s Terondai, Henarald’s silent sword, Mother Dark’s withdrawal through Endest’s sight, and the unfinished chained wagon.",
        },
        {
          id: "shadow-emurlahn-shores",
          label: "Shadow · K’rul, Emurlahn & Grey Shore",
          lens: "shadow",
          note: "Follows K’rul’s free blood-warrens, Denier survivors naming Emurlahn, Eleint breaching Starvald Demelain, and Hood’s western war on Death.",
        },
        {
          id: "cross-faction-shocks",
          label: "Cross-faction shocks (4 fractures)",
          lens: "shocks",
          note: "Spotlights the four cross-stream shocks connecting the Hust poisoning, awakened river god, marching Houseblades, and Caplo Dreem’s hunt.",
        },
        {
          id: "tarns-citadel-climax",
          label: "Citadel wedding & Renarr’s dagger",
          lens: "climax",
          focusId: "light-citadel",
          note: "Traces Fall of Light Ch. 26 from the Valley of Tarns to Mother Dark’s hollow throne room wedding and Renarr’s fatal dagger.",
        },
      ],
      clickAction: "trace",
    },
  });
  writeJSON(path.join(dir, "places.json"), {
    regions: {
      "I · Unified Realm": [30, 180, 210, 745],
      "Light · Urusander’s Legion": [300, 200, 1070, 220],
      "Darkness · Citadel & Hust": [300, 452, 1070, 220],
      "Shadow · Emurlahn & Elder Blood": [300, 704, 1070, 220],
      "IV · Tarns, Citadel & Shores": [1006, 180, 366, 745],
    },
    settlements: {},
    titles: {},
    estimates: {},
    details: {},
    within: {},
  });
  writeJSON(path.join(dir, "kharkanas-01.json"), {
    title: "Forge of Darkness",
    series: SERIES,
    sources: SCH_SOURCES.slice(0, 5),
    limits: "Traces the pre-war schism mechanisms from the disbanded Legion through the Hust poisoning and K’rul’s free warrens.",
    routes: schFodRoutes,
  });
  writeJSON(path.join(dir, "kharkanas-02.json"), {
    title: "Fall of Light",
    series: SERIES,
    sources: SCH_SOURCES.slice(5, 10),
    limits: "Traces the civil war from High House Light’s winter campaigns through Tarns, Renarr’s dagger, and the Grey Shore.",
    routes: schFolRoutes,
  });

  return weigh(path.join(dir, "map.json"));
}

function main() {
  const results = [
    ["kharkanas", buildKharkanasMap()],
    ["kharkanas-genealogy", buildKharkanasGenealogy()],
    ["kharkanas-schism", buildKharkanasSchism()],
  ];
  for (const [id, r] of results) {
    console.log(`[OK] ${id}: ${(r.bytes / 1024).toFixed(1)} KB / ${(r.limit / 1024).toFixed(0)} KB`);
  }
}

if (require.main === module) main();
module.exports = { buildKharkanasMap, buildKharkanasGenealogy, buildKharkanasSchism };
