// node tools/generators/wizard-knight.js
// Emits all five sheets of Gene Wolfe’s The Wizard Knight (The Knight & The Wizard, Tor Books, 2004):
//   wizard-knight-worlds      elevation      Seven-world vertical cutaway (Elysion to Niflheim + America & Dream)
//   wizard-knight-mythgarthr  land           Organic Mythgarthr campaign map (canon-aligned bearings & relief)
//   wizard-knight-genealogy   genealogy      50-person planar family tree (0 crossings, 0 z1 orphans, 100% epithets)
//   wizard-knight-timeline    timeline:warp  Dual-clock dilation chart (5 calibrated funnels + Mimir’s Spring loop)
//   wizard-knight-oaths       diagram:board  Oaths, Fealty & the Provenance of Eterne (with Six Fates & Restraint tests)
// All citations are Track B primary-text Tor Books (2004) chapter citations (zero web URLs).
// Deterministic & idempotent: rerunning writes identical bytes.
const fs = require("node:fs");
const path = require("node:path");
const { writeJSON, faults, weigh } = require("../kit/write");
const K = require("../kit/shapes");
const M = require("../kit/map");
const { tree, bands, regions } = require("../kit/tree");
const { round } = require("../kit/shapes");

const ROOT = path.resolve(__dirname, "../..");
const DATA = path.join(ROOT, "data");
const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

const TITLE = "The Wizard Knight";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Fantasy";
const BRIEF = "docs/briefs/memory.md#wizard-knight";

// ---- Track B Primary-Text Print Citations (Tor Books, 2004; ZERO web URLs) ----
const PK = (loc) => `Gene Wolfe, The Knight (Tor Books, 2004), ${loc}`;
const PW = (loc) => `Gene Wolfe, The Wizard (Tor Books, 2004), ${loc}`;

const C = {
  // The Knight (69 chapters + Glossary)
  K1: PK("Chs. 1–3, “Dear Ben”–“Spiny Orange”"),
  K2: PK("Chs. 4–9, “Sir Ravd”–“A Wizard Knight”"),
  K3: PK("Chs. 10–14, “Frost”–“The Broken Sword”"),
  K4: PK("Chs. 15–21, “Pouk”–“Seeing Them”"),
  K5: PK("Chs. 22–27, “Garsecg”–“Kulili”"),
  K6: PK("Chs. 28–31, “Three Years”–“Back to Sea”"),
  K7: PK("Chs. 32–42, “The Marshal’s Tower”–“I Am a Hero”"),
  K8: PK("Chs. 43–48, “The War Way”–“Too Much Honor”"),
  K9: PK("Chs. 49–58, “The Sons of the Angrborn”–“Back to the Ashes”"),
  K10: PK("Chs. 59–67, “In Jotunland”–“You Lose Track”"),
  K11: PK("Chs. 68–69, “In the Grotto of the Griffin”–“Grengarm”"),
  KG: PK("Chs. 1–69 & Significant Names Glossary"),
  // The Wizard (40 chapters + Glossary)
  W1: PW("Chs. 1–5, “I’m a Knight”–“Confidences”"),
  W2: PW("Chs. 6–14, “Utgard!”–“Utgard and the Plain”"),
  W3: PW("Chs. 15–21, “Giant’s Blood!”–“A Bargain with Thiazi”"),
  W4: PW("Ch. 22, “Lost Loves”"),
  W5: PW("Chs. 23–26, “The Battle of Utgard”–“Sea Dragons”"),
  W6: PW("Chs. 27–32, “Redhall”–“Trial by Arms”"),
  W7: PW("Chs. 33–35, “Under Thortower”–“Down”"),
  W8: PW("Chs. 36–37, “The Fight Before the Gate”–“Five Fates and Three Wishes”"),
  W9: PW("Chs. 38–39, “Dragon Soldiers”–“It Thirsts”"),
  W10: PW("Ch. 40, “The River Battle”"),
  WG: PW("Chs. 1–40 & Significant Names Glossary"),
};

// Map any chapter locator string to the matching Track B Tor Books (2004) chapter citation.
function chapterCitation(locator, volume) {
  const txt = String(locator || "");
  const isW = /The Wizard/i.test(txt) || (volume === 2 && !/The Knight/i.test(txt));
  const m = /\bCh(?:apters?|s)?\.?\s*(\d+)/i.exec(txt);
  const ch = m ? Number(m[1]) : null;
  if (!isW) {
    if (ch === null) return C.KG;
    if (ch <= 3) return C.K1;
    if (ch <= 9) return C.K2;
    if (ch <= 14) return C.K3;
    if (ch <= 21) return C.K4;
    if (ch <= 27) return C.K5;
    if (ch <= 31) return C.K6;
    if (ch <= 42) return C.K7;
    if (ch <= 48) return C.K8;
    if (ch <= 58) return C.K9;
    if (ch <= 67) return C.K10;
    return C.K11;
  }
  if (ch === null) return C.WG;
  if (ch <= 5) return C.W1;
  if (ch <= 14) return C.W2;
  if (ch <= 21) return C.W3;
  if (ch === 22) return C.W4;
  if (ch <= 26) return C.W5;
  if (ch <= 32) return C.W6;
  if (ch <= 35) return C.W7;
  if (ch <= 37) return C.W8;
  if (ch <= 39) return C.W9;
  return C.W10;
}

// Re-index a book's sources purely to cited Track B print citations (zero web URLs, zero unused sources).
function assignTrackBSources(book, volume) {
  const list = [];
  const idx = (s) => {
    let i = list.indexOf(s);
    if (i < 0) {
      i = list.length;
      list.push(s);
    }
    return i;
  };
  for (const rt of book.routes || []) {
    const rtSet = new Set();
    for (const v of rt.visits || []) {
      const cit = chapterCitation(v.locator || rt.time || rt.note, volume);
      const ci = idx(cit);
      v.refs = [ci];
      rtSet.add(ci);
    }
    if (!rtSet.size) {
      rtSet.add(idx(chapterCitation(rt.time || rt.note, volume)));
    }
    rt.refs = [...rtSet].sort((a, b) => a - b);
  }
  book.sources = list;
  return book;
}

const curly = (s) =>
  String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

// ============================================================================
// SHEET 1: wizard-knight-worlds (Seven-World Vertical Architectural Cutaway)
// ============================================================================
function buildWorlds() {
  const dir = path.join(DATA, "wizard-knight-worlds");
  const base = readJSON(path.join(__dirname, "wizard-knight-worlds-base.json"));

  // Shift lower subterranean strata past the left architectural axis margin (x=148) so
  // 5 · Aelfrice, 6 · Muspel, and 7 · Niflheim read with razor-sharp contrast on bright parchment.
  const strata = base.strata.map((s, idx) => (idx >= 4 ? { ...s, left: 148 } : { ...s }));

  // Drop the hard dark Old Night rectangle (idx 0) and the 6 flat blank subterranean slabs
  // (idx 32, 33, 73, 74, 79, 80) and replace them with feathered storm-cloud banks, organic
  // subterranean rock/root/magma/ice geology, and a bright left-axis drafting margin panel.
  const dropStructIdx = new Set([0, 32, 33, 73, 74, 79, 80]);
  const keptStructures = base.structures.filter((_, idx) => !dropStructIdx.has(idx));

  // Softly feathered storm-cloud / winter-mist canopy for Old Night & Winter Giants (eastern Skai)
  const oldNightMist = [
    {
      points: [
        [912, 360], [908, 344], [922, 330], [916, 310], [934, 294], [932, 274],
        [952, 258], [964, 238], [992, 224], [1024, 218], [1058, 224], [1092, 216],
        [1132, 222], [1174, 214], [1218, 220], [1262, 214], [1306, 220], [1346, 218],
        [1376, 232], [1380, 360],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#93a3b5",
    },
    {
      points: [
        [944, 358], [944, 338], [964, 322], [960, 298], [982, 280], [986, 258],
        [1014, 240], [1052, 228], [1096, 234], [1144, 226], [1196, 232], [1248, 224],
        [1302, 230], [1352, 236], [1376, 254], [1376, 358],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#78889c",
    },
    {
      points: [
        [980, 356], [984, 332], [1006, 314], [1008, 290], [1034, 272], [1064, 252],
        [1104, 244], [1154, 248], [1208, 242], [1264, 246], [1322, 244], [1368, 260],
        [1372, 356],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#606f83",
    },
  ];

  // Clean light-parchment left drafting margin behind Worlds axis ruler (boosts 5..7 tick contrast)
  const axisMargin = [
    {
      points: [[16, 535], [148, 535], [148, 940], [16, 940]],
      kind: "interior",
      hatch: "none",
      tint: "#f2ebd9",
    },
  ];

  // Organic subterranean geology replacing the 6 flat rectangular slabs (all >=6 vertices, large area)
  const lowerGeology = [
    // Aelfrice left flank: layered mossy loam strata + descending tree-root vault beside Moss-Wood Glade
    {
      points: [
        [154, 535], [244, 535], [238, 558], [218, 578], [194, 598], [184, 628],
        [182, 666], [186, 698], [154, 698],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#7a8c7a",
    },
    {
      points: [
        [154, 588], [198, 578], [220, 562], [232, 576], [202, 604], [186, 636],
        [184, 668], [154, 664],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#657a67",
    },
    {
      points: [
        [154, 650], [174, 646], [186, 666], [186, 698], [154, 698],
      ],
      kind: "foundation",
      hatch: "cross",
      tint: "#556b5b",
    },
    // Aelfrice right flank: undulating shale & root-vaulted subterranean galleries (x=1142..1382, y=535..698)
    {
      points: [
        [1146, 535], [1382, 535], [1382, 698], [1144, 698], [1152, 664],
        [1160, 626], [1150, 584],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#768a7b",
    },
    {
      points: [
        [1156, 596], [1198, 584], [1248, 594], [1304, 582], [1352, 592], [1382, 586],
        [1382, 648], [1338, 638], [1282, 648], [1224, 636], [1174, 644], [1154, 634],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#617869",
    },
    {
      points: [
        [1184, 696], [1188, 664], [1214, 646], [1248, 642], [1278, 654], [1292, 676],
        [1296, 696],
      ],
      kind: "cutaway",
      hatch: "none",
      tint: "#b7cebe",
    },
    {
      points: [
        [1310, 696], [1316, 666], [1338, 650], [1362, 656], [1372, 678], [1372, 696],
      ],
      kind: "cutaway",
      hatch: "none",
      tint: "#a8c4b4",
    },
    // Descending world-root boughs curving down from Mythgarthr into eastern Aelfrice
    {
      points: [
        [1178, 535], [1202, 535], [1216, 566], [1240, 592], [1222, 594],
        [1198, 570], [1184, 554],
      ],
      kind: "foundation",
      hatch: "none",
      tint: "#586858",
    },
    {
      points: [
        [1306, 535], [1332, 535], [1324, 564], [1346, 590], [1330, 596],
        [1306, 572], [1302, 552],
      ],
      kind: "foundation",
      hatch: "none",
      tint: "#586858",
    },

    // Muspel left flank: stepped volcanic basalt beds + glowing magma fissures (x=154..460, y=698..828)
    {
      points: [
        [154, 698], [460, 698], [462, 728], [448, 762], [456, 796], [460, 828],
        [154, 828],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#6d3a2b",
    },
    {
      points: [
        [154, 738], [218, 726], [286, 736], [358, 722], [424, 734], [454, 726],
        [448, 774], [392, 764], [326, 778], [254, 768], [192, 780], [154, 770],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#7d4330",
    },
    {
      points: [
        [154, 786], [224, 776], [298, 790], [378, 778], [446, 792], [456, 828],
        [154, 828],
      ],
      kind: "foundation",
      hatch: "cross",
      tint: "#582c21",
    },
    // Glowing branching magma fissure veins across Muspel left bedrock
    {
      points: [
        [182, 828], [202, 804], [244, 792], [288, 802], [336, 788], [386, 798],
        [424, 816], [412, 828], [372, 810], [328, 802], [282, 816], [238, 806], [204, 828],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#d96a2e",
    },
    {
      points: [
        [208, 728], [246, 712], [302, 718], [356, 708], [386, 718], [344, 726],
        [292, 728], [244, 722],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#cc5d2a",
    },

    // Muspel right flank: basalt ledges & ember chimney veins (x=1170..1382, y=698..828)
    {
      points: [
        [1170, 698], [1382, 698], [1382, 828], [1172, 828], [1166, 784], [1176, 738],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#6d3a2b",
    },
    {
      points: [
        [1174, 742], [1226, 728], [1284, 740], [1338, 726], [1382, 736],
        [1382, 782], [1328, 770], [1268, 784], [1214, 772], [1168, 782],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#824532",
    },
    {
      points: [
        [1198, 828], [1224, 798], [1274, 786], [1324, 798], [1362, 782],
        [1370, 796], [1326, 812], [1276, 802], [1234, 816], [1220, 828],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#de7032",
    },
    {
      points: [
        [1246, 828], [1260, 808], [1298, 802], [1336, 812], [1352, 828],
      ],
      kind: "cutaway",
      hatch: "none",
      tint: "#c76838",
    },

    // Niflheim left flank: layered glacial strata, ice shelves & frost crevasses (x=154..464, y=828..940)
    {
      points: [
        [154, 828], [464, 828], [460, 864], [452, 902], [462, 940], [154, 940],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#2f4a68",
    },
    {
      points: [
        [154, 864], [214, 854], [278, 866], [348, 852], [414, 864], [458, 856],
        [452, 904], [392, 892], [322, 906], [250, 894], [192, 904], [154, 896],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#3e5c7c",
    },
    // Translucent overhanging Niflheim ice shelves (left)
    {
      points: [
        [164, 828], [248, 828], [234, 850], [212, 842], [196, 856], [176, 844],
      ],
      kind: "glass",
      hatch: "none",
      tint: "#8fb0ca",
    },
    {
      points: [
        [334, 828], [446, 828], [430, 852], [404, 842], [384, 858], [358, 844],
      ],
      kind: "glass",
      hatch: "none",
      tint: "#87a9c4",
    },
    {
      points: [
        [188, 940], [212, 914], [264, 906], [322, 916], [378, 904], [428, 918],
        [442, 940],
      ],
      kind: "glass",
      hatch: "cross",
      tint: "#587898",
    },

    // Niflheim right flank: glacial ice vaults, crystalline shelves & crevasses (x=936..1382, y=828..940)
    {
      points: [
        [936, 828], [1382, 828], [1382, 940], [938, 940], [946, 898], [940, 862],
      ],
      kind: "foundation",
      hatch: "diagonal",
      tint: "#2f4a68",
    },
    {
      points: [
        [942, 866], [1008, 854], [1082, 868], [1162, 852], [1246, 866], [1324, 854],
        [1382, 864], [1382, 906], [1312, 894], [1232, 908], [1148, 894], [1064, 908],
        [992, 896], [944, 904],
      ],
      kind: "interior",
      hatch: "horizontal",
      tint: "#3e5c7c",
    },
    // Crystalline ice shelves & frozen grotto vault (right)
    {
      points: [
        [968, 828], [1102, 828], [1084, 854], [1054, 842], [1030, 860], [1002, 844], [980, 852],
      ],
      kind: "glass",
      hatch: "none",
      tint: "#8eb0ca",
    },
    {
      points: [
        [1218, 828], [1364, 828], [1348, 854], [1318, 842], [1292, 858], [1262, 842], [1234, 852],
      ],
      kind: "glass",
      hatch: "none",
      tint: "#87a9c4",
    },
    {
      points: [
        [1024, 940], [1048, 904], [1096, 888], [1156, 886], [1214, 898], [1248, 916],
        [1262, 940],
      ],
      kind: "cutaway",
      hatch: "cross",
      tint: "#64829e",
    },
    {
      points: [
        [1284, 940], [1298, 914], [1334, 906], [1368, 918], [1376, 940],
      ],
      kind: "glass",
      hatch: "none",
      tint: "#6d8fae",
    },
  ];

  // Assemble structures in strict painter's order:
  // 1. Feathered Old Night mist + left axis margin (background)
  // 2. Lower subterranean organic geology (behind cutaways/caverns)
  // 3. All canonical architectural structures, cutaways, towers, shafts & caverns on top!
  const structures = [...oldNightMist, ...axisMargin, ...lowerGeology, ...keptStructures];

  // Remove the hard vertical divider line[53] ([[930, 210], [930, 368]]) that boxed Old Night
  const lines = base.lines.filter((_, idx) => idx !== 53);

  // Add subtle feathering clouds along the Old Night western mist edge & base
  const clouds = [
    ...base.clouds,
    [926, 304, 0.88],
    [948, 254, 0.82],
    [972, 354, 0.86],
    [1336, 244, 0.74],
  ];

  const geoSources = [
    C.K1,
    C.K2,
    C.K5,
    C.K6,
    C.K8,
    C.K11,
    C.W1,
    C.W4,
    C.W7,
    C.W8,
    C.W10,
    C.WG,
  ];

  const geography = {
    chart: "elevation",
    allEstimated: true,
    brief: BRIEF,
    horizon: 535,
    cartouche: [1244, 72],
    scale: { label: "Seven worlds stacked · time slows going down" },
    note: "Vertical cross-section of Gene Wolfe’s seven stacked worlds ordered from Elysion down to Niflheim (The Wizard, Glossary), flanked on the fourth plane by America and Dream. Time runs far faster above Mythgarthr and slower below: continuous shafts mark Parka’s fate-thread into Bluestone’s sea cave, the Isle and Tower of Glas rising from Kulili’s sea, Thortower’s deep dungeon stairs into Aelfrice, and the Mountain of Fire plunging directly into Muspel.",
    sources: geoSources,
    axis: {
      x: 50,
      top: 40,
      bottom: 926,
      label: "Worlds",
      ticks: [
        { y: 60, label: "1 · Elysion" },
        { y: 158, label: "2 · Kleos" },
        { y: 288, label: "3 · Skai" },
        { y: 452, label: "4 · Mythgarthr" },
        { y: 616, label: "5 · Aelfrice" },
        { y: 760, label: "6 · Muspel" },
        { y: 884, label: "7 · Niflheim" },
      ],
    },
    strata,
    structures,
    lines,
    clouds,
    objects: base.objects,
  };

  // Resolved all label-over-architecture collisions & aligned portals:
  //   Tower of Glas (x=376) WEST of Bluestone Island & Parka’s Cave (x=456),
  //   Kingsdoom & Thortower shifted cleanly left of Utgard’s dark peak,
  //   Parka’s Cave shifted cleanly right of Bluestone’s cave arch stroke.
  const settlements = {
    "Court of Michael": { at: [705, 168], offset: [86, -8], major: true, kind: "fortress" },
    "Parka’s Presence": { at: [456, 166], offset: [-70, -10], major: false, kind: "landmark" },
    "Valfather’s Castle": { at: [705, 298], offset: [0, -48], major: true, kind: "fortress" },
    "Skai Marches": { at: [1054, 326], offset: [0, 18], major: false, kind: "landmark" },
    "America (Cabin & Downs)": { at: [242, 504], offset: [0, -42], major: true, kind: "city" },
    "Bluestone Island": { at: [456, 486], offset: [18, -28], major: false, kind: "ruin" },
    "Parka’s Cave": { at: [456, 514], offset: [28, 14], major: false, kind: "landmark" },
    "Irringsmouth & Celidon": { at: [574, 504], offset: [0, -52], major: true, kind: "port" },
    "Glennidam": { at: [636, 516], offset: [-16, 14], major: false, kind: "city" },
    "Grotto of the Griffin": { at: [706, 456], offset: [0, -24], major: false, kind: "landmark" },
    "Kingsdoom & Thortower": { at: [792, 504], offset: [0, -54], major: true, kind: "capital" },
    "Utgard (Jotunland)": { at: [918, 434], offset: [0, -24], major: true, kind: "fortress" },
    "Mountain of Fire (Burning Mountain)": { at: [1032, 456], offset: [26, -44], major: true, kind: "landmark" },
    "Greenflood": { at: [1126, 514], offset: [0, -24], major: false, kind: "landmark" },
    "Dream": { at: [1276, 488], offset: [0, -28], major: false, kind: "landmark" },
    "Moss-Wood Glade": { at: [262, 636], offset: [0, -24], major: true, kind: "landmark" },
    "Tower of Glas": { at: [376, 594], offset: [24, -4], major: true, kind: "fortress" },
    "Kulili’s Deep": { at: [466, 676], offset: [14, 10], major: false, kind: "landmark" },
    "Well of Eterne (Aelfrice Well)": { at: [706, 654], offset: [0, -20], major: false, kind: "landmark" },
    "Thortower Deep Stairs": { at: [844, 646], offset: [20, -48], major: false, kind: "landmark" },
    "Setr’s Fire-Cavern": { at: [962, 772], offset: [0, -24], major: true, kind: "landmark" },
    "Threshold of the Most Low God": { at: [700, 892], offset: [0, 22], major: true, kind: "landmark" },
  };

  const places = {
    settlements,
    estimates: {
      "Elysion (Inner Heaven)": [680, 70],
    },
    titles: {
      "Elysion · Inner heaven": [376, 64, 0, 11.2, "tier"],
      "Most High God": [680, 32, 0, 9.2, "chamber"],
      "World of fair report": [986, 150, 0, 9.8, "chamber"],
      "Realm of the Overcyns": [372, 232, 0, 10.5, "tier"],
      "Old Night & Winter Giants": [1162, 238, 0, 10.0, "chamber"],
      "America": [238, 386, 0, 10.8, "region"],
      "Mythgarthr · Middle world": [736, 386, 0, 11.4, "tier"],
      "Dream": [1276, 386, 0, 10.8, "region"],
      "Western Sea": [348, 526, 0, 8.4, "sea"],
      "Aelfrice · Subterranean Realm": [1268, 566, 0, 9.4, "tier"],
      "Well of Eterne": [723, 562, -90, 8.4, "chamber"],
      "Magma Chimney": [1058, 614, -90, 8.4, "chamber"],
      "Weland’s Forge": [916, 674, 0, 7.6, "chamber"],
      "Grengarm’s Wyrm-Den": [562, 774, 0, 8.6, "chamber"],
      "Muspel · Realm of Dragons": [306, 756, 0, 10.0, "tier"],
      "Niflheim · Frozen Lowest World": [304, 884, 0, 9.8, "tier"],
    },
    details: {
      "Skai Cloud-Stair": { at: [468, 336], minZoom: 1.6, kind: "bridge", offset: [0, -8] },
      "Parka’s Loom Thread": { at: [456, 320], minZoom: 1.5, kind: "landmark", offset: [12, 0] },
      "Isle of Glas Summit": { at: [376, 428], minZoom: 1.4, kind: "landmark", offset: [12, 2] },
      "Queen Disiri’s Hollow": { at: [262, 666], minZoom: 1.7, kind: "landmark", offset: [0, 10] },
      "Ice Aelf & Sulfur Crevice": { at: [992, 650], minZoom: 1.5, kind: "pass", offset: [10, -10] },
      "Niflheim Ice Throne": { at: [700, 874], minZoom: 1.6, kind: "landmark", offset: [14, -6] },
    },
    regions: {
      "Heavenly Realms (Elysion & Kleos)": [120, 16, 1260, 200],
      "Skai (Realm of Overcyns & Old Night)": [120, 208, 1260, 166],
      "Mythgarthr (Middle World, America & Dream)": [120, 366, 1260, 178],
      "Aelfrice (Realm of the Aelf)": [120, 534, 1260, 172],
      "The Lower Depths (Muspel & Niflheim)": [120, 696, 1260, 248],
    },
  };

  const mapStopName = (s) => {
    if (s === "Parka’s Loom") return "Parka’s Presence";
    if (s === "Minnesota Cabin (America)") return "America (Cabin & Downs)";
    if (s === "Well of Eterne (Sea Aelf Grotto)") return "Well of Eterne (Aelfrice Well)";
    if (s === "Burning Mountain") return "Mountain of Fire (Burning Mountain)";
    return s;
  };

  const scrubWorldsText = (s) =>
    curly(s)
      .replace(/Parka’s Loom/g, "Parka’s Presence")
      .replace(/Minnesota Cabin \(America\)/g, "America (Cabin & Downs)")
      .replace(/Minnesota cabin/gi, "American cabin")
      .replace(/Well of Eterne \(Sea Aelf Grotto\)/g, "Well of Eterne (Aelfrice Well)")
      .replace(/Baron Thunrolf’s island volcano/g, "Baron Thunrolf’s coastal volcano")
      .replace(/Burning Mountain(?!\))/g, "Mountain of Fire (Burning Mountain)");

  const rawPassages = readJSON(path.join(dir, "passages.json")).map((p) => ({
    ...p,
    from: mapStopName(p.from),
    to: mapStopName(p.to),
  }));
  const dropKeys = new Set([
    "Bluestone Island|Irringsmouth & Celidon",
    "Tower of Glas|Mountain of Fire (Burning Mountain)",
    "Setr’s Fire-Cavern|Irringsmouth & Celidon",
    "Moss-Wood Glade|Grotto of the Griffin",
    "Dream|Kingsdoom & Thortower",
    "Parka’s Presence|Parka’s Cave",
    "Parka’s Presence|Moss-Wood Glade",
    "Moss-Wood Glade|Bluestone Island",
    "Parka’s Cave|Bluestone Island",
    "Moss-Wood Glade|Parka’s Cave",
    "Kingsdoom & Thortower|Moss-Wood Glade",
    "Moss-Wood Glade|Threshold of the Most Low God",
    "Kingsdoom & Thortower|Thortower Deep Stairs",
    "Thortower Deep Stairs|Setr’s Fire-Cavern",
    "Thortower Deep Stairs|Threshold of the Most Low God",
    "Setr’s Fire-Cavern|Threshold of the Most Low God",
    "Mountain of Fire (Burning Mountain)|Setr’s Fire-Cavern",
    "Threshold of the Most Low God|Kingsdoom & Thortower",
  ]);
  const passages = rawPassages.filter((p) => !dropKeys.has(`${p.from}|${p.to}`));
  passages.push(
    { from: "Parka’s Presence", to: "Parka’s Cave", mode: "portal", via: [[456, 336]] },
    { from: "Moss-Wood Glade", to: "Parka’s Cave", mode: "portal", via: [[386, 574]] },
    { from: "Parka’s Cave", to: "Bluestone Island", mode: "land", via: [[456, 500]] },
    { from: "Bluestone Island", to: "Irringsmouth & Celidon", mode: "sea", via: [[516, 510]] },
    { from: "Tower of Glas", to: "Mountain of Fire (Burning Mountain)", mode: "portal", via: [[612, 560], [872, 514]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Setr’s Fire-Cavern", mode: "portal", via: [[1032, 608]] },
    { from: "Setr’s Fire-Cavern", to: "Irringsmouth & Celidon", mode: "portal", via: [[834, 718], [634, 588]] },
    { from: "Moss-Wood Glade", to: "Grotto of the Griffin", mode: "portal", via: [[456, 566], [622, 488]] },
    { from: "Dream", to: "Kingsdoom & Thortower", mode: "portal", via: [[1146, 486], [964, 496]] },
    { from: "Kingsdoom & Thortower", to: "Thortower Deep Stairs", mode: "land", via: [[844, 572]] },
    { from: "Thortower Deep Stairs", to: "Setr’s Fire-Cavern", mode: "portal", via: [[948, 666], [984, 716]] },
    { from: "Setr’s Fire-Cavern", to: "Threshold of the Most Low God", mode: "portal", via: [[872, 834]] },
    { from: "Threshold of the Most Low God", to: "Kingsdoom & Thortower", mode: "portal", via: [[762, 796], [834, 622]] },
  );

  const rewriteBook = (file, vol) => {
    const b = readJSON(path.join(dir, file));
    b.limits =
      "Time slows progressively descending the seven worlds: twenty years in Skai pass as days in Mythgarthr (The Wizard, Ch. 3), Aelfrice costs three years (The Knight, Ch. 28), Muspel costs a year (The Knight, Ch. 31), and half a day to Niflheim spans winter to high summer (The Wizard, Ch. 36).";
    for (const rt of b.routes) {
      rt.stops = rt.stops.map(mapStopName);
      if (rt.note) rt.note = scrubWorldsText(rt.note);
      for (const v of rt.visits || []) {
        v.place = mapStopName(v.place);
        if (v.label) v.label = scrubWorldsText(v.label);
        if (v.note) v.note = scrubWorldsText(v.note);
      }
      // Splice Parka’s Cave into Book 1 Able & Parka routes cleanly (idempotent!)
      if (vol === 1 && rt.name === "Sir Able of the High Heart" && !rt.stops.includes("Parka’s Cave")) {
        const bi = rt.stops.indexOf("Bluestone Island");
        if (bi > 0) {
          rt.stops.splice(bi, 0, "Parka’s Cave");
          const bvi = (rt.visits || []).findIndex((v) => v.place === "Bluestone Island");
          if (bvi >= 0) {
            rt.visits.splice(bvi, 0, {
              id: "k1-able/parka-cave",
              place: "Parka’s Cave",
              label: "Parka’s sea cave",
              locator: "The Knight · Ch. 1",
              note: "Inside the sea cliff threshold between Aelfrice and Mythgarthr, Parka renames Art as Able of the High Heart and bites off a fate-spun bowstring.",
              refs: [0],
            });
          }
        }
      }
      if (vol === 1 && rt.name === "Parka of Kleos") {
        rt.stops = ["Parka’s Presence", "Parka’s Cave", "Moss-Wood Glade"];
        const hasCave = (rt.visits || []).some((v) => v.place === "Parka’s Cave");
        if (!hasCave) {
          rt.visits.splice(1, 0, {
            id: "k1-parka/threshold",
            place: "Parka’s Cave",
            label: "Sea-cliff threshold",
            locator: "The Knight · Ch. 1",
            note: "Parka manifests in the sea cave beneath Bluestone Island, spinning Able’s bowstring and sending him into Mythgarthr.",
            refs: [0],
          });
        } else {
          // Ensure visits strictly align with stops order [Presence, Cave, Glade]
          const byP = new Map(rt.visits.map((v) => [v.place, v]));
          rt.visits = rt.stops.map((p) => byP.get(p));
        }
      }
      if (vol === 1 && rt.name === "Pouk Badeye") {
        const mv = (rt.visits || []).find((v) => v.place === "Setr’s Fire-Cavern");
        if (mv) {
          mv.note =
            "Chained in Muspel as Setr’s sacrifice, Pouk is rescued by Able and Lord Thunrolf before they emerge a Mythgarthr year later.";
        }
      }
      if (vol === 1 && rt.name === "Sir Able of the High Heart") {
        const mv = (rt.visits || []).find((v) => v.place === "Setr’s Fire-Cavern");
        if (mv) {
          mv.note =
            "Able and Lord Thunrolf descend the Mountain of Fire straight into Muspel to rescue chained Pouk; Setr spares him to preserve Able’s Kulili oath, costing a year above.";
        }
      }
      // Splice Thortower Deep Stairs into Book 2 Able, Escan, and Descent routes cleanly (idempotent!)
      if (vol === 2 && ["Sir Able of the High Heart", "Lord Escan", "Descent into Aelfrice"].includes(rt.name)) {
        if (!rt.stops.includes("Thortower Deep Stairs")) {
          const ni = rt.stops.indexOf("Threshold of the Most Low God");
          if (ni > 0) {
            // Replace Moss-Wood Glade before Niflheim with Thortower Deep Stairs -> Setr’s Fire-Cavern
            if (rt.stops[ni - 1] === "Moss-Wood Glade") {
              rt.stops.splice(ni - 1, 1, "Thortower Deep Stairs", "Setr’s Fire-Cavern");
              const mvi = (rt.visits || []).findIndex(
                (v, vi) => v.place === "Moss-Wood Glade" && vi < (rt.visits || []).findIndex((x) => x.place === "Threshold of the Most Low God"),
              );
              if (mvi >= 0) {
                rt.visits.splice(
                  mvi,
                  1,
                  {
                    id: `${rt.visits[mvi].id}-stairs`,
                    place: "Thortower Deep Stairs",
                    label: "Below Thortower’s 12th level",
                    locator: "The Wizard · Ch. 35",
                    note: "Descending past Thortower’s twelfth dungeon level, Able leads Lord Escan into Aelfrice and downward toward the sulfur crevice.",
                    refs: [0],
                  },
                  {
                    id: `${rt.visits[mvi].id}-muspel`,
                    place: "Setr’s Fire-Cavern",
                    label: "Crossing sixth-world Muspel",
                    locator: "The Wizard · Ch. 35",
                    note: "Through the sulfurous border they cross fiery Muspel and follow an inescapable downward slope into Niflheim.",
                    refs: [0],
                  },
                );
              }
            }
          }
        }
        const nv = (rt.visits || []).find((v) => v.place === "Threshold of the Most Low God");
        if (nv) {
          nv.note =
            "At the frozen seventh world of Niflheim, Able and Lord Escan confront the Most Low God on his ice throne; their half-day trip spans winter to high summer above.";
        }
        if (rt.name === "Descent into Aelfrice") {
          rt.note =
            "Able and Lord Escan descend Thortower’s deepest stairs through Aelfrice and Muspel to confront the Most Low God in Niflheim, emerging half a year later into fallen Kingsdoom.";
        }
      }
    }
    return assignTrackBSources(b, vol);
  };

  const wk01 = rewriteBook("books/wk-01.json", 1);
  const wk02 = rewriteBook("books/wk-02.json", 2);

  const wrong = faults({
    id: "wizard-knight-worlds",
    name: "The Seven Worlds",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [wk01, wk02],
  });
  if (wrong.length) throw new Error("wizard-knight-worlds faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "wizard-knight-worlds",
    name: "The Seven Worlds",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), {});
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "books/wk-01.json"), wk01);
  writeJSON(path.join(dir, "books/wk-02.json"), wk02);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 2: wizard-knight-mythgarthr (Canon-Aligned Organic Mythgarthr Atlas)
// Full hand-crafted cartography: articulated fjords/estuaries/bays/islands,
// dendritic meandering drainage basins, curved broken mountain chains, multi-lobed
// forests & finger lakes, and collision-free typography across Parchment & Ink.
// ============================================================================
function buildMythgarthr() {
  const dir = path.join(DATA, "wizard-knight-mythgarthr");

  // Hand-crafted articulated mainland coast (~146 authentic geographic vertices, Q < 0.50, S < 0.87):
  // bold NW Jotunland peninsula & sea-lochs, Irringsmouth estuary, deep Bay of Forcetti,
  // Forcetti Ness, Yens Bight, recessed Kingsdoom Sound, Greenflood estuary,
  // Mountain of Fire volcanic peninsula, deep indented Southern Gulf, and Osterland River estuary.
  const mainland = [
    [332, -10], [1412, -10], [1412, 898],
    // Eastern Sea headland & outer cape
    [1392, 894], [1372, 882], [1356, 868], [1344, 848], [1334, 826], [1322, 806],
    // Deep Osterland River Estuary (osterMain empties cleanly at [1292, 774])
    [1310, 796], [1302, 776], [1292, 758], [1282, 776], [1274, 798], [1260, 810],
    // Sweeping indented Southern Gulf cutting north along Osterland & southern Celidon
    [1238, 814], [1216, 804], [1196, 788], [1174, 774], [1150, 766], [1124, 774],
    [1100, 788], [1076, 778], [1054, 768], [1030, 778], [1008, 796], [988, 810],
    [964, 804], [944, 792], [924, 808], [906, 828], [888, 846], [866, 858],
    [844, 852], [824, 838], [802, 834], [782, 852], [760, 866], [736, 860],
    [714, 848], [694, 864], [674, 882], [654, 896],
    // Rugged Mountain of Fire (Burning Mountain) Volcanic Peninsula
    [634, 904], [612, 898], [592, 906], [570, 898], [548, 886], [526, 878],
    [504, 868], [494, 852], [508, 838], [534, 834], [564, 830],
    // Deep Greenflood Tidal Estuary (greenflood empties cleanly at [570, 818])
    [594, 822], [582, 810], [552, 808], [526, 798], [508, 784], [496, 766],
    // Recessed Kingsdoom Gulf & Harbor Sound (Kingsdoom sheltered at [540, 694])
    [486, 748], [482, 730], [500, 718], [526, 712], [550, 704], [558, 692],
    [544, 678], [518, 670], [492, 660], [468, 646], [444, 638],
    // Yens Bight & Headland (Yens at [438, 588])
    [420, 632], [404, 616], [412, 602], [434, 594], [446, 584], [436, 570],
    [412, 560], [386, 552], [358, 542], [340, 528], [356, 514], [386, 510],
    // Deep Bay of Forcetti (Forcetti at [448, 492])
    [420, 506], [450, 502], [472, 492], [464, 474], [434, 470], [402, 462],
    [380, 446], [364, 432], [360, 416], [378, 404], [398, 394], [378, 382],
    // Irringsmouth Cape & Funnel Estuary (Irringsmouth at [428, 356])
    [376, 370], [398, 364], [426, 360], [452, 354], [456, 342], [430, 336],
    [402, 328], [380, 316], [368, 300], [374, 284], [402, 274], [434, 266],
    // Deep Jotunland Western Fjords & Bold NW Peninsula
    [458, 254], [468, 240], [442, 228], [410, 222], [378, 212], [358, 196],
    [376, 182], [412, 176], [448, 166], [474, 152], [458, 138], [422, 134],
    [386, 126], [348, 118], [312, 106], [292, 90], [302, 70], [336, 62],
    [376, 58], [412, 46], [400, 30], [370, 18], [348, 6], [332, -10],
  ];

  // 5 articulated asymmetrical Hebridean/Nordic offshore islands (each >= 26 authentic vertices, Q < 0.62, S < 0.85)
  // Real sheltered harbors, rocky cliff headlands, and tapering spits — ZERO convex pebbles or symmetrical starfish!
  const bluestone = [
    [340, 322], [350, 320], [360, 326], [368, 334], [374, 342], [366, 346],
    [356, 348], [354, 354], [364, 358], [372, 364], [368, 372], [358, 374],
    [350, 368], [344, 372], [338, 378], [332, 376], [328, 368], [332, 360],
    [326, 354], [320, 346], [324, 338], [330, 334], [328, 326], [334, 322],
    [338, 326], [340, 322],
  ];
  const glas = [
    [206, 514], [214, 520], [218, 530], [224, 538], [234, 544], [236, 550],
    [224, 552], [216, 556], [220, 562], [230, 566], [228, 574], [220, 580],
    [212, 576], [204, 584], [196, 588], [190, 582], [192, 572], [184, 568],
    [178, 560], [182, 550], [188, 544], [184, 536], [190, 528], [196, 526],
    [200, 518], [206, 514],
  ];
  const lothurling1 = [
    [98, 374], [112, 370], [126, 374], [138, 382], [148, 392], [146, 400],
    [134, 402], [122, 408], [130, 414], [144, 418], [146, 428], [136, 434],
    [126, 428], [116, 434], [110, 444], [100, 446], [92, 438], [94, 428],
    [84, 430], [74, 422], [72, 410], [80, 402], [74, 392], [78, 382],
    [88, 380], [92, 374], [98, 374],
  ];
  const lothurling2 = [
    [132, 448], [144, 446], [156, 450], [168, 452], [178, 456], [178, 464],
    [168, 466], [158, 464], [154, 470], [162, 476], [156, 482], [146, 482],
    [138, 476], [130, 482], [120, 480], [116, 472], [122, 466], [114, 460],
    [112, 452], [120, 448], [128, 454], [136, 456], [142, 452], [136, 448],
    [132, 448],
  ];
  const needam = [
    [452, 892], [466, 886], [480, 890], [492, 896], [504, 890], [518, 888],
    [532, 892], [544, 896], [542, 904], [528, 908], [518, 916], [506, 922],
    [494, 926], [482, 922], [472, 928], [460, 926], [452, 918], [442, 920],
    [436, 912], [442, 904], [436, 898], [442, 892], [450, 896], [454, 894],
    [452, 892],
  ];

  // 14 dendritic meandering rivers — ALL connected to real sea estuaries or trunk rivers (ZERO dry-land dead ends!):
  //   Index 3 MUST remain Greenflood River (east-to-west across southern Celidon) per test contract!
  const irring = K.smooth(
    [[884, 336], [826, 332], [774, 350], [716, 344], [662, 362], [608, 356], [564, 370], [512, 360], [468, 366], [442, 352]],
    11,
  );
  const griffin = K.smooth(
    [[618, 290], [604, 310], [610, 330], [588, 344], [574, 356], [564, 370]],
    9,
  );
  const wulfkil = K.smooth(
    [[514, 314], [536, 326], [552, 342], [576, 354]],
    9,
  );
  // river[3]: Greenflood River — sinuous east-to-west trunk river into the Greenflood tidal estuary!
  const greenflood = K.smooth(
    [[936, 782], [892, 796], [848, 790], [802, 810], [758, 822], [708, 814], [660, 826], [614, 816], [572, 818]],
    11,
  );
  const greenfloodNorth = K.smooth(
    [[912, 712], [892, 738], [872, 756], [858, 778], [834, 796]],
    10,
  );
  const forcettiStream = K.smooth(
    [[566, 464], [532, 474], [500, 468], [472, 484], [452, 492]],
    9,
  );
  const kingsdoomRun = K.smooth(
    [[688, 666], [652, 676], [618, 670], [584, 686], [546, 694]],
    9,
  );
  const yensBrook = K.smooth(
    [[546, 566], [512, 578], [482, 572], [454, 584], [438, 586]],
    9,
  );
  // Jotunland western trunk river draining into the deep Jotunland Fjord ([458, 152])
  const jotunWest = K.smooth(
    [[648, 114], [602, 126], [554, 120], [510, 142], [478, 144], [458, 152]],
    10,
  );
  // Utgard glacial meltwater: descends from northern peaks past Utgard & finger lake,
  // skirts Fog Labyrinth, and swings west past Hymir’s Farm into jotunWest (complete watershed!)
  const utgardMelt = K.smooth(
    [[856, 74], [838, 102], [824, 134], [798, 152], [762, 142], [728, 148], [692, 166], [648, 158], [602, 146], [554, 132]],
    10,
  );
  // Eastern Jotunland glacier stream: flows past Jotunhome & Bymir’s Farm, winds through the
  // eastern mountain gap (x~1218), and feeds osterNorth -> osterMain -> Southern Gulf!
  const jotunEast = K.smooth(
    [[1088, 70], [1072, 104], [1052, 136], [1028, 168], [1056, 198], [1114, 214], [1174, 234], [1214, 268], [1192, 312]],
    11,
  );
  // river[11]: Osterland main trunk river — meanders southeast ALL THE WAY into Osterland Estuary ([1292, 766])!
  const osterMain = K.smooth(
    [[1030, 412], [1072, 434], [1106, 476], [1144, 502], [1178, 552], [1212, 594], [1234, 650], [1262, 696], [1284, 738], [1292, 770]],
    11,
  );
  const osterNorth = K.smooth(
    [[1192, 312], [1176, 354], [1152, 386], [1156, 430], [1132, 466], [1124, 492]],
    10,
  );
  const osterEast = K.smooth(
    [[1364, 526], [1334, 558], [1296, 574], [1266, 610], [1234, 646]],
    10,
  );

  // Organic curving & broken mountain chains (ZERO straight horizontal/vertical ruler bars!):
  // Two staggered curved northern crest chains stopping cleanly WEST of LAND OF THE ANGRBORN
  const highNorthWest = M.range(
    [[478, 76], [568, 56], [666, 68], [764, 50], [848, 62]],
    { rows: 1, gap: 15, length: 28, seed: 19 },
  );
  const highNorthEast = M.range(
    [[918, 68], [998, 52], [1078, 66], [1132, 54]],
    { rows: 1, gap: 15, length: 26, seed: 25 },
  );
  // Sweeping northern Celidon barrier with recessed glen for Grotto of the Griffin & Northern Pass gap
  const northWestMtns = M.range(
    [[448, 266], [516, 246], [576, 262], [634, 256], [696, 274]],
    { rows: 2, gap: 15, length: 24, seed: 7 },
  );
  const northEastMtns = M.range(
    [[792, 282], [866, 264], [944, 276], [1028, 254], [1114, 266], [1178, 250]],
    { rows: 2, gap: 16, length: 25, seed: 11 },
  );
  const angrbornEastMassif = M.range(
    [[1254, 256], [1310, 246], [1356, 266]],
    { rows: 1, gap: 15, length: 24, seed: 37 },
  );
  // Sweeping S-curved Mountains of the Sun broken into two echelon chains + foothill spur
  const sunMtnsNorth = M.range(
    [[940, 334], [978, 390], [1002, 456], [984, 526]],
    { rows: 2, gap: 16, length: 25, seed: 13 },
  );
  const sunMtnsSouth = M.range(
    [[968, 558], [984, 624], [972, 692], [942, 758]],
    { rows: 2, gap: 16, length: 25, seed: 17 },
  );
  const sunSpur = M.range(
    [[1008, 488], [1054, 524], [1082, 566]],
    { rows: 1, gap: 14, length: 24, seed: 23 },
  );
  const sheerwallCrags = M.range(
    [[518, 422], [542, 430]],
    { rows: 1, gap: 12, length: 20, seed: 31 },
  );
  const volcanoCone = [
    [[594, 868], [612, 844], [630, 868]],
    [[586, 876], [602, 858], [618, 874]],
    [[608, 876], [624, 858], [640, 874]],
  ];

  // 11 organic multi-lobed, terrain-following forests (ALL rectFill < 0.72, S < 0.88, ZERO oval puffs!)
  // celidonMainWood has carved clearings around BOTH Glennidam AND the Forest of Celidon label!
  const celidonMainWood = M.wood(
    [
      [536, 392], [574, 376], [622, 384], [652, 370], [696, 376], [734, 394],
      [746, 424], [720, 442], [738, 472], [708, 496], [666, 482], [634, 502],
      [594, 492], [584, 466], [552, 456], [534, 434], [552, 414],
    ],
    [[654, 404, 24, 16], [626, 446, 52, 13]],
  );
  const deepWoods = [
    [474, 520], [510, 526], [538, 542], [522, 566], [554, 588], [544, 616],
    [508, 626], [492, 602], [462, 608], [452, 586], [474, 568], [458, 544],
  ];
  const sevengatesWood = M.wood(
    [
      [756, 616], [802, 606], [848, 620], [882, 614], [898, 650], [876, 678],
      [888, 718], [848, 736], [812, 720], [774, 730], [742, 706], [750, 676],
      [734, 650],
    ],
    [[798, 678, 28, 18]],
  );
  const redhallCopse = [
    [682, 564], [718, 552], [754, 568], [742, 594], [768, 614], [742, 638],
    [712, 620], [684, 634], [674, 604], [696, 588],
  ];
  const northernPines = [
    [788, 314], [834, 304], [878, 314], [912, 342], [892, 368], [906, 396],
    [864, 404], [838, 380], [802, 394], [778, 368], [798, 346],
  ];
  const sheerwallWood = [
    [410, 382], [444, 374], [474, 388], [488, 412], [466, 424], [442, 410],
    [424, 430], [400, 418], [412, 400],
  ];
  const kingsdoomChase = [
    [588, 620], [626, 614], [658, 632], [642, 654], [666, 676], [634, 694],
    [608, 672], [582, 680], [576, 652], [598, 640],
  ];
  const sandhillScrub = [
    [568, 732], [608, 724], [644, 740], [626, 760], [646, 782], [612, 796],
    [590, 774], [562, 780], [558, 754], [580, 746],
  ];
  const jotunTimber = [
    [474, 174], [516, 162], [540, 184], [576, 174], [606, 198], [586, 224],
    [554, 212], [532, 238], [492, 232], [480, 208], [458, 198],
  ];
  const osterDarkwoodN = [
    [1192, 410], [1246, 396], [1302, 412], [1346, 444], [1318, 472], [1336, 502],
    [1284, 514], [1252, 488], [1206, 502], [1176, 472], [1200, 446],
  ];
  const osterDarkwoodS = [
    [1066, 636], [1124, 624], [1182, 640], [1214, 674], [1186, 698], [1198, 728],
    [1152, 742], [1122, 716], [1076, 728], [1052, 696], [1078, 670],
  ];

  // 6 organic concave marshes (Fog Labyrinth recessed around its label for clean legibility)
  const fogLabyrinth = [
    [762, 222], [798, 214], [818, 228], [848, 216], [882, 226], [872, 250],
    [838, 258], [814, 246], [782, 256], [756, 240],
  ];
  const greenfloodFens = [
    [802, 816], [846, 810], [872, 822], [904, 814], [916, 834], [886, 846],
    [852, 838], [820, 844], [798, 832],
  ];
  const irringMarsh = [
    [438, 330], [468, 324], [486, 336], [472, 348], [450, 342], [430, 346],
  ];
  const southSaltMarsh = [
    [668, 838], [704, 832], [738, 842], [728, 858], [696, 850], [666, 856],
  ];
  const jotunBog = [
    [972, 148], [1012, 140], [1042, 152], [1032, 174], [998, 164], [970, 172],
  ];
  const osterMire = [
    [1218, 718], [1262, 712], [1298, 726], [1288, 750], [1252, 740], [1214, 746],
  ];

  // 6 individually shaped glacial & valley lakes (distinct natural outlines, ALL rectFill < 0.65, S < 0.84!)
  const lakes = [
    // Utgard elongated glacial finger lake (fed by utgardMelt; concave bay keeps S < 0.85)
    [[710, 140], [726, 124], [744, 130], [760, 118], [786, 114], [784, 126], [762, 134], [750, 152], [732, 150], [728, 138], [712, 148]],
    // Eastern Jotunland crescent mountain tarn
    [[934, 118], [948, 104], [968, 102], [990, 110], [992, 120], [974, 118], [958, 122], [948, 134], [936, 130], [938, 122]],
    // Celidon sinuous oxbow lake
    [[876, 466], [892, 450], [912, 444], [930, 450], [926, 462], [912, 458], [900, 466], [892, 480], [880, 476], [882, 468]],
    // Redhall forked woodland pond
    [[782, 548], [796, 536], [808, 544], [826, 534], [834, 544], [818, 554], [808, 566], [794, 562], [796, 552], [780, 554]],
    // Osterland wide multi-bay broadwater lake
    [[1096, 366], [1114, 350], [1132, 356], [1150, 348], [1166, 358], [1156, 372], [1140, 374], [1128, 392], [1112, 388], [1114, 374]],
    // Southern Osterland marsh-pool crescent
    [[1012, 728], [1026, 712], [1046, 708], [1066, 716], [1064, 728], [1048, 724], [1036, 732], [1028, 744], [1016, 740], [1018, 732]],
  ];

  // 20 organic hills across Jotunland, Celidon & Osterland
  const hills = [
    K.smooth([[498, 118], [568, 108], [634, 116]], 14),
    K.smooth([[678, 152], [736, 144], [788, 154]], 14),
    K.smooth([[962, 168], [1028, 158], [1096, 168]], 14),
    K.smooth([[1144, 146], [1222, 136], [1298, 148]], 14),
    K.smooth([[1158, 208], [1238, 198], [1312, 210]], 14),
    K.smooth([[466, 224], [526, 214], [584, 222]], 14),
    K.smooth([[626, 226], [684, 218], [738, 226]], 14),
    K.smooth([[862, 226], [916, 218], [972, 226]], 14),
    K.smooth([[774, 428], [826, 418], [876, 428]], 14),
    K.smooth([[812, 488], [866, 478], [914, 488]], 14),
    K.smooth([[578, 536], [622, 526], [662, 534]], 14),
    K.smooth([[772, 578], [826, 568], [878, 578]], 14),
    K.smooth([[678, 694], [728, 686], [770, 694]], 14),
    K.smooth([[738, 756], [802, 746], [862, 756]], 14),
    K.smooth([[1042, 344], [1114, 334], [1182, 344]], 14),
    K.smooth([[1238, 348], [1306, 338], [1362, 348]], 14),
    K.smooth([[1048, 434], [1106, 424], [1162, 434]], 14),
    K.smooth([[1248, 564], [1312, 554], [1366, 564]], 14),
    K.smooth([[1232, 654], [1294, 644], [1352, 654]], 14),
    K.smooth([[1022, 610], [1084, 600], [1142, 610]], 14),
  ];

  // 22 organic roads & tracks linking every settlement cleanly
  const roads = [
    { kind: "road", points: K.smooth([[826, 146], [806, 212], [750, 286], [728, 378], [700, 474], [666, 542], [662, 602], [612, 658], [540, 694]], 14) }, // War Way
    { kind: "road", points: K.smooth([[426, 356], [492, 362], [564, 370], [654, 360], [740, 344]], 14) }, // River Road
    { kind: "road", points: K.smooth([[446, 492], [498, 450], [552, 464], [614, 498], [666, 542]], 14) }, // Forcetti-Goldenlawn road
    { kind: "road", points: K.smooth([[540, 694], [610, 728], [666, 756], [758, 822], [684, 846], [612, 864]], 14) }, // Southern Campaign Road
    { kind: "road", points: K.smooth([[558, 682], [680, 682], [798, 678]], 14) }, // Kingsdoom-Sevengates
    { kind: "track", points: K.smooth([[426, 356], [452, 424], [446, 492]], 14) },
    { kind: "track", points: K.smooth([[446, 492], [442, 542], [438, 588], [492, 644], [540, 694]], 14) },
    { kind: "track", points: K.smooth([[498, 450], [516, 486], [534, 514], [598, 560], [662, 602]], 14) },
    { kind: "track", points: K.smooth([[564, 370], [608, 386], [654, 404], [688, 358]], 14) },
    { kind: "track", points: K.smooth([[552, 464], [616, 434], [654, 404]], 14) },
    { kind: "track", points: K.smooth([[688, 358], [654, 322], [612, 294]], 14) },
    { kind: "track", points: K.smooth([[612, 294], [686, 288], [750, 286]], 14) },
    { kind: "track", points: K.smooth([[750, 286], [706, 236], [658, 194], [742, 168], [826, 146]], 14) },
    { kind: "track", points: K.smooth([[750, 286], [852, 248], [944, 206], [888, 174], [826, 146]], 14) },
    { kind: "track", points: K.smooth([[826, 146], [948, 138], [1066, 134]], 14) },
    { kind: "track", points: K.smooth([[1066, 134], [1006, 176], [944, 206]], 14) },
    { kind: "track", points: K.smooth([[494, 418], [528, 392], [564, 370]], 14) },
    { kind: "track", points: K.smooth([[494, 418], [496, 434], [498, 450]], 14) },
    { kind: "track", points: K.smooth([[798, 678], [734, 720], [666, 756]], 14) },
    { kind: "track", points: K.smooth([[798, 678], [884, 650], [978, 608], [1086, 582], [1188, 566]], 14) },
    { kind: "track", points: K.smooth([[662, 602], [732, 642], [798, 678]], 14) },
    { kind: "track", points: K.smooth([[666, 756], [642, 812], [612, 864]], 14) },
  ];

  const land = {
    coast: [mainland, bluestone, glas, lothurling1, lothurling2, needam],
    lakes,
    rivers: [
      irring, griffin, wulfkil, greenflood, greenfloodNorth,
      forcettiStream, kingsdoomRun, yensBrook, jotunWest, utgardMelt,
      jotunEast, osterMain, osterNorth, osterEast,
    ],
    ridges: [
      ...northWestMtns, ...northEastMtns, ...angrbornEastMassif, ...highNorthWest, ...highNorthEast,
      ...sunMtnsNorth, ...sunMtnsSouth, ...sunSpur, ...sheerwallCrags, ...volcanoCone,
    ],
    hills,
    forests: [
      celidonMainWood, deepWoods, sevengatesWood, redhallCopse, northernPines,
      sheerwallWood, kingsdoomChase, sandhillScrub, jotunTimber, osterDarkwoodN, osterDarkwoodS,
    ],
    marshes: [fogLabyrinth, greenfloodFens, irringMarsh, southSaltMarsh, jotunBog, osterMire],
    roads,
  };

  const geography = {
    chart: "land",
    allEstimated: true,
    brief: BRIEF,
    climate: "north",
    symbolScale: 0.84,
    cartouche: [158, 92],
    ships: [
      [272, 456, 0.54],
      [294, 660, 0.56],
      [346, 822, 0.52],
      [1264, 888, 0.50],
    ],
    boundaries: [
      K.smooth([[448, 266], [584, 260], [750, 286], [948, 272], [1148, 256], [1346, 264]], 18),
      K.smooth([[940, 334], [992, 464], [978, 616], [944, 758]], 18),
    ],
    note: "Estimated campaign geography of Mythgarthr reconstructed directly from compass bearings, sea voyages, and riding times in The Knight and The Wizard (no fixed map scale exists in the text). Celidon runs north to south along the Western Sea from Bluestone and Irringsmouth past Forcetti, Sheerwall, Yens, collocated Kingsdoom and Thortower, Sandhill, the east-to-west Greenflood, and the unified coastal Mountain of Fire (Burning Mountain) above Needam.",
    sources: [
      C.K1, C.K2, C.K4, C.K5, C.K6, C.K7, C.K8, C.K10, C.K11, C.KG,
      C.W1, C.W2, C.W5, C.W6, C.W7, C.W8, C.W9, C.W10, C.WG,
    ],
  };

  const settlements = {
    "Utgard": { at: [826, 146], offset: [0, -16], major: true, kind: "fortress" },
    "Jotunhome (Vollerland)": { at: [1066, 134], offset: [0, -14], major: false, kind: "fortress" },
    "Hymir’s Farm": { at: [658, 194], offset: [-12, -10], major: false, kind: "camp" },
    "Bymir’s Farm": { at: [944, 206], offset: [12, 10], major: false, kind: "camp" },
    "Grotto of the Griffin": { at: [612, 294], offset: [14, 12], major: true, kind: "landmark" },
    "The Northern Pass": { at: [750, 286], offset: [14, 14], major: false, kind: "pass" },
    "Bluestone Island": { at: [346, 348], offset: [-26, -16], major: false, kind: "ruin" },
    "Irringsmouth": { at: [428, 356], offset: [8, -18], major: true, kind: "port" },
    "Griffinsford": { at: [564, 370], offset: [-10, 14], major: false, kind: "city" },
    "Cottage in the Forest": { at: [688, 358], offset: [12, -8], major: false, kind: "landmark" },
    "Glennidam": { at: [654, 404], offset: [12, 10], major: false, kind: "camp" },
    "Forcetti": { at: [446, 492], offset: [14, 2], major: true, kind: "port" },
    "Sheerwall Castle": { at: [498, 450], offset: [-12, -8], major: true, kind: "fortress" },
    "East Hall": { at: [554, 468], offset: [-12, 2], major: false, kind: "fortress" },
    "Finefield": { at: [534, 514], offset: [-12, 12], major: false, kind: "fortress" },
    "Yens": { at: [438, 588], offset: [-18, 4], major: false, kind: "port" },
    "Goldenlawn": { at: [666, 542], offset: [12, -8], major: false, kind: "fortress" },
    "Redhall": { at: [662, 602], offset: [-12, 10], major: true, kind: "fortress" },
    "Kingsdoom": { at: [540, 694], offset: [-18, 12], major: true, kind: "capital" },
    "Thortower": { at: [558, 682], offset: [14, -10], major: false, kind: "fortress" },
    "Sevengates": { at: [798, 678], offset: [14, -8], major: false, kind: "fortress" },
    "Sandhill Castle": { at: [666, 756], offset: [14, -8], major: false, kind: "fortress" },
    "Greenflood": { at: [758, 822], offset: [14, 10], major: true, kind: "battlefield" },
    "Mountain of Fire (Burning Mountain)": { at: [612, 864], offset: [16, 14], major: true, kind: "fortress" },
    "Needam": { at: [484, 908], offset: [-52, 6], major: false, kind: "port" },
    "Isle of Glas": { at: [208, 558], offset: [0, 44], major: true, kind: "landmark" },
    "Lothurling Isles": { at: [108, 412], offset: [0, -52], major: false, kind: "port" },
  };

  const places = {
    settlements,
    within: {
      "Thortower": "Kingsdoom",
    },
    estimates: {
      "Fog Labyrinth": [818, 232],
      "Free Companies’ Camp": [494, 418],
      "Osterland (Unnamed Seat of the Caans)": [1188, 566],
    },
    titles: {
      "Western Sea": [172, 692, 0, 22, "sea"],
      "Bay of Forcetti": [376, 488, 0, 10.2, "sea"],
      "Southern Gulf": [864, 916, 0, 16, "sea"],
      "Eastern Sea": [1312, 916, 0, 14, "sea"],
      "Jotunland": [626, 100, 0, 24, "polity"],
      "Land of the Angrborn": [1238, 92, 0, 11.2, "region"],
      "Fog Labyrinth": [818, 206, 0, 11.2, "region"],
      "Mountains of the North": [1088, 222, -4, 11, "range"],
      "Celidon": [826, 514, 0, 26, "polity"],
      "Mountains of the Sun": [940, 520, 82, 11.2, "range"],
      "Osterland": [1238, 372, 0, 23, "polity"],
      "Irring River": [492, 344, 2, 10.2, "river"],
      "Greenflood River": [858, 780, -7, 10.2, "river"],
      "Forest of Celidon": [626, 446, 0, 11.4, "region"],
      "Greenflood Fens": [862, 836, 0, 10.2, "marsh"],
      "War Way": [706, 496, -72, 9.8, "region"],
    },
    details: {
      "Bluestone Castle Ruins": { at: [350, 338], minZoom: 1.6, kind: "ruin", offset: [10, 2] },
      "Tower of Glas": { at: [208, 548], minZoom: 1.4, kind: "landmark", offset: [10, -4] },
      "Dollop & Scallop Inn": { at: [430, 494], minZoom: 1.6, kind: "town", offset: [10, 4] },
      "King Gilling’s Hall": { at: [838, 142], minZoom: 1.6, kind: "fort", offset: [10, -4] },
      "Well of Eterne": { at: [622, 286], minZoom: 1.5, kind: "landmark", offset: [10, 6] },
      "Manticore Gate": { at: [676, 546], minZoom: 1.7, kind: "fort", offset: [10, 4] },
      "Lord Escan’s Library": { at: [806, 686], minZoom: 1.7, kind: "town", offset: [10, 4] },
      "Thortower Dungeons": { at: [570, 688], minZoom: 1.5, kind: "fort", offset: [10, 6] },
      "Round Tower & Fruit Port": { at: [604, 856], minZoom: 1.4, kind: "fort", offset: [-14, -8] },
      "River Battle Ford": { at: [758, 834], minZoom: 1.5, kind: "battlefield", offset: [10, 4] },
    },
    regions: {
      "Jotunland (Land of the Angrborn)": [378, 16, 940, 286],
      "Northern Celidon & Irring Valley": [320, 260, 560, 260],
      "Western Sea & Threshold Isles": [44, 290, 376, 480],
      "Southern Celidon & Kingsdoom": [376, 496, 560, 424],
      "Eastern Front & Osterland": [920, 280, 464, 590],
    },
  };

  // Canon-aligned passages covering every pair across all 40 routes
  const passages = [
    { from: "Bluestone Island", to: "Irringsmouth", mode: "sea", via: [[384, 352]] },
    { from: "Bluestone Island", to: "Glennidam", mode: "portal", via: [[484, 378], [588, 392]] },
    { from: "Irringsmouth", to: "Griffinsford", mode: "river", via: [[492, 364]] },
    { from: "Griffinsford", to: "Glennidam", mode: "land", via: [[610, 386]] },
    { from: "Glennidam", to: "Free Companies’ Camp", mode: "land", via: [[574, 412]] },
    { from: "Free Companies’ Camp", to: "Irringsmouth", mode: "land", via: [[452, 388]] },
    { from: "Irringsmouth", to: "Glennidam", mode: "land", via: [[534, 384]] },
    { from: "Irringsmouth", to: "Forcetti", mode: "sea", via: [[364, 422]] },
    { from: "Forcetti", to: "Yens", mode: "sea", via: [[378, 540]] },
    { from: "Yens", to: "Isle of Glas", mode: "sea", via: [[324, 574]] },
    { from: "Irringsmouth", to: "Isle of Glas", mode: "sea", via: [[322, 462], [258, 520]] },
    {
      from: "Isle of Glas",
      to: "Mountain of Fire (Burning Mountain)",
      directed: true,
      break: "Able descends the Tower of Glas into Aelfrice, honors his Kulili oath, and surfaces off southern Celidon three years later.",
    },
    { from: "Mountain of Fire (Burning Mountain)", to: "Forcetti", mode: "sea", via: [[458, 796], [358, 656], [358, 536]] },
    { from: "Forcetti", to: "Sheerwall Castle", mode: "land", via: [[448, 474]] },
    { from: "Sheerwall Castle", to: "East Hall", mode: "land", via: [[514, 462]] },
    { from: "Sheerwall Castle", to: "Finefield", mode: "land", via: [[504, 490]] },
    { from: "Finefield", to: "Cottage in the Forest", mode: "land", via: [[612, 434]] },
    { from: "East Hall", to: "Cottage in the Forest", mode: "land", via: [[624, 412]] },
    { from: "Sheerwall Castle", to: "Cottage in the Forest", mode: "land", via: [[584, 412]] },
    { from: "Cottage in the Forest", to: "Grotto of the Griffin", mode: "land", via: [[650, 320]] },
    { from: "Cottage in the Forest", to: "Utgard", mode: "land", via: [[742, 266], [792, 204]] },
    { from: "Grotto of the Griffin", to: "Utgard", mode: "land", via: [[706, 224], [776, 178]] },
    { from: "The Northern Pass", to: "Utgard", mode: "land", via: [[794, 214]] },
    { from: "The Northern Pass", to: "Hymir’s Farm", mode: "land", via: [[706, 240]] },
    { from: "Hymir’s Farm", to: "Utgard", mode: "land", via: [[742, 168]] },
    { from: "The Northern Pass", to: "Bymir’s Farm", mode: "land", via: [[850, 244]] },
    { from: "Bymir’s Farm", to: "Utgard", mode: "land", via: [[888, 174]] },
    { from: "Utgard", to: "Jotunhome (Vollerland)", mode: "land", via: [[948, 138]] },
    { from: "Jotunhome (Vollerland)", to: "The Northern Pass", mode: "land", via: [[968, 222], [860, 268]] },
    { from: "Sheerwall Castle", to: "Utgard", mode: "land", via: [[642, 344], [750, 244]] },
    { from: "Utgard", to: "Fog Labyrinth", mode: "land", via: [[822, 190]] },
    { from: "Fog Labyrinth", to: "Kingsdoom", mode: "land", via: [[724, 392], [658, 536], [602, 636]] },
    { from: "Fog Labyrinth", to: "Goldenlawn", mode: "land", via: [[732, 386]] },
    { from: "Goldenlawn", to: "Kingsdoom", mode: "land", via: [[606, 616]] },
    { from: "Utgard", to: "Kingsdoom", mode: "land", via: [[746, 368], [674, 524], [606, 636]] },
    { from: "Isle of Glas", to: "Utgard", mode: "portal", via: [[348, 326], [624, 218]] },
    { from: "Kingsdoom", to: "Sheerwall Castle", mode: "land", via: [[520, 586]] },
    { from: "Kingsdoom", to: "Grotto of the Griffin", mode: "land", via: [[644, 504], [634, 384]] },
    { from: "Kingsdoom", to: "Thortower", mode: "land", via: [[553, 687]], directed: true },
    {
      from: "Thortower",
      to: "Kingsdoom",
      directed: true,
      break: "Descent into the lower worlds (Aelfrice, Muspel, and Niflheim) — see The Seven Worlds and Timeline (wk-niflheim)",
    },
    { from: "Kingsdoom", to: "Redhall", mode: "land", via: [[606, 646]] },
    { from: "Kingsdoom", to: "Sevengates", mode: "land", via: [[676, 682]] },
    { from: "Sevengates", to: "Redhall", mode: "land", via: [[732, 640]] },
    { from: "Redhall", to: "Sandhill Castle", mode: "land", via: [[664, 680]] },
    { from: "Sandhill Castle", to: "Mountain of Fire (Burning Mountain)", mode: "land", via: [[640, 810]] },
    { from: "Kingsdoom", to: "Mountain of Fire (Burning Mountain)", mode: "land", via: [[584, 778]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Redhall", mode: "land", via: [[644, 736]] },
    { from: "Mountain of Fire (Burning Mountain)", to: "Greenflood", mode: "land", via: [[690, 844]] },
    { from: "Redhall", to: "Greenflood", mode: "land", via: [[712, 716]] },
    { from: "Utgard", to: "Redhall", mode: "land", via: [[746, 372], [684, 498]] },
    { from: "Redhall", to: "Irringsmouth", mode: "land", via: [[534, 480]] },
    { from: "Osterland (Unnamed Seat of the Caans)", to: "Sevengates", mode: "land", via: [[1022, 608], [906, 650]] },
    { from: "Lothurling Isles", to: "Needam", mode: "sea", via: [[204, 676], [344, 846]] },
    { from: "Needam", to: "Greenflood", mode: "sea", via: [[592, 888], [692, 868]] },
  ];

  const mapMythStop = (s) => {
    if (s === "Mountain of Fire (Island)" || s === "Burning Mountain") return "Mountain of Fire (Burning Mountain)";
    if (s === "Southern Mountain Pass") return "The Northern Pass";
    if (s === "Osterland" || s === "Eastern Border") return "Osterland (Unnamed Seat of the Caans)";
    return s;
  };

  const scrubMythText = (s) =>
    curly(s)
      .replace(/Offshore from Mythgarthr, Able and Pouk descend Baron Thunrolf’s volcanic island into Muspel and lose another year aboard Western Trader — distinct from inland Burning Mountain in Book 2\./g,
        "At southern Celidon’s coastal volcano, Able and Lord Thunrolf climb down into Muspel to rescue Pouk from Setr, losing a full Mythgarthr year—the same Burning Mountain garrisoned at Round Tower in Book 2.")
      .replace(/After descending from Thortower into the lower worlds \(Aelfrice — see The Seven Worlds and Timeline wk-niflheim\), Able and Escan emerge into an Osterling-occupied Kingsdoom before riding for inland Burning Mountain\./g,
        "After descending from Thortower through Aelfrice, Muspel, and frozen Niflheim to confront the Most Low God, Able and Escan emerge half a year later into an Osterling-occupied Kingsdoom.")
      .replace(/inland Burning Mountain/g, "Mountain of Fire (Burning Mountain)")
      .replace(/Marder’s southern pass/g, "Marder’s Northern Pass")
      .replace(/Southern Mountain Pass/g, "The Northern Pass");

  // Update Book 1 (The Knight) — preserve all 20 routes & upgrade with Yens, Finefield, Hymir’s/Bymir’s Farm, unified Mountain of Fire!
  const wk01 = readJSON(path.join(dir, "books/wk-01.json"));
  wk01.limits =
    "All positions are estimated from textual compass bearings, sea voyages, and riding times in The Knight. Irringsmouth lies north of Forcetti and Sheerwall; the Mountain of Fire is southern Celidon’s coastal volcano (the same Burning Mountain of Book 2).";
  for (const rt of wk01.routes) {
    rt.stops = rt.stops.map(mapMythStop);
    if (rt.note) rt.note = scrubMythText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapMythStop(v.place);
      if (v.label) v.label = scrubMythText(v.label).replace(/Mountain of Fire island \(Muspel raid\)/g, "Mountain of Fire (Muspel rescue)");
      if (v.note) v.note = scrubMythText(v.note);
    }
    // Insert Yens before Isle of Glas on Able's Western Trader voyage (idempotent!)
    if (rt.name === "Sir Able of the High Heart" && !rt.stops.includes("Yens")) {
      const gi = rt.stops.indexOf("Isle of Glas");
      if (gi > 0) {
        rt.stops.splice(gi, 0, "Forcetti", "Yens");
        const gvi = (rt.visits || []).findIndex((v) => v.place === "Isle of Glas");
        if (gvi >= 0) {
          rt.visits.splice(
            gvi,
            0,
            {
              id: "m1-able/forcetti-sail",
              place: "Forcetti",
              label: "Sailing south past Forcetti",
              locator: "The Knight · Ch. 17–19",
              note: "Aboard Western Trader, Able sails south from ruined Irringsmouth past Forcetti toward the southern ports.",
              refs: [0],
            },
            {
              id: "m1-able/yens",
              place: "Yens",
              label: "Coastal port of Yens",
              locator: "The Knight · Ch. 20",
              note: "The merchant ship puts in along Celidon’s western coast at Yens before Osterling raiders strike at sea.",
              refs: [0],
            },
          );
        }
      }
    }
    // Add Finefield to Sir Garvaon (Garvaon’s manor!) and Bymir’s Farm / Hymir’s Farm to Bold Berthold (idempotent!)
    if (rt.name === "Sir Garvaon" && !rt.stops.includes("Finefield")) {
      const si = rt.stops.indexOf("Sheerwall Castle");
      if (si >= 0) {
        rt.stops.splice(si + 1, 0, "Finefield");
        const svi = (rt.visits || []).findIndex((v) => v.place === "Sheerwall Castle");
        if (svi >= 0) {
          rt.visits.splice(svi + 1, 0, {
            id: "m1-garvaon/finefield",
            place: "Finefield",
            label: "Manor of Finefield",
            locator: "The Knight · Ch. 51–57",
            note: "Garvaon holds Finefield near Forcetti before riding north with Beel’s embassy into Jotunland.",
            refs: [0],
          });
        }
      }
    }
    if (rt.name === "Bold Berthold" && !rt.stops.includes("Bymir’s Farm")) {
      const ui = rt.stops.indexOf("Utgard");
      if (ui > 0) {
        rt.stops.splice(ui, 0, "The Northern Pass", "Bymir’s Farm");
        const uvi = (rt.visits || []).findIndex((v) => v.place === "Utgard");
        if (uvi >= 0) {
          rt.visits.splice(
            uvi,
            0,
            {
              id: "m1-berthold/pass",
              place: "The Northern Pass",
              label: "Crossing the War Way",
              locator: "The Knight · Ch. 59",
              note: "Berthold rides north through the snowy Mountains of the North into Jotunland.",
              refs: [0],
            },
            {
              id: "m1-berthold/bymir",
              place: "Bymir’s Farm",
              label: "Angrborn farm in Jotunland",
              locator: "The Knight · Ch. 61–63",
              note: "Across Jotunland’s plain stand Angrborn slave farms like Bymir’s and Hymir’s on the approach to Utgard.",
              refs: [0],
            },
          );
        }
      }
    }
  }
  assignTrackBSources(wk01, 1);

  // Update Book 2 (The Wizard) — preserve all 18 routes + add Queen Idnn’s Jotunhome progress & Smiler’s Dragon Fleet
  // and splice Hymir’s Farm, Goldenlawn, Sevengates, Sandhill Castle cleanly!
  const wk02 = readJSON(path.join(dir, "books/wk-02.json"));
  wk02.limits =
    "All positions are estimated from textual bearings in The Wizard. Kingsdoom surrounds Thortower on every side (Ch. 28); Greenflood flows east to west across southern Celidon north of the coastal Mountain of Fire (Burning Mountain).";
  for (const rt of wk02.routes) {
    delete rt.breakBefore;
    for (const v of rt.visits || []) delete v.breakBefore;
    rt.stops = rt.stops.map(mapMythStop);
    if (rt.note) rt.note = scrubMythText(rt.note);
    for (const v of rt.visits || []) {
      v.place = mapMythStop(v.place);
      if (v.place === "Osterland (Unnamed Seat of the Caans)") {
        v.label = "Osterling host marches from Osterland";
      }
      if (v.label) v.label = scrubMythText(v.label);
      if (v.note) v.note = scrubMythText(v.note);
    }
    if (rt.name === "Sir Able of the High Heart") {
      if (!rt.stops.includes("Hymir’s Farm")) {
        const pi = rt.stops.indexOf("The Northern Pass");
        if (pi > 0) {
          rt.stops.splice(pi, 0, "Hymir’s Farm");
          const pvi = (rt.visits || []).findIndex((v) => v.place === "The Northern Pass");
          if (pvi >= 0) {
            rt.visits.splice(pvi, 0, {
              id: "m2-able/hymir",
              place: "Hymir’s Farm",
              label: "Hymir’s farm in Jotunland",
              locator: "The Wizard · Ch. 7–10",
              note: "Rescuing Gerda and her half-Angrborn Mice Heimir and Hela, Able crosses western Jotunland toward Marder’s pass.",
              refs: [0],
            });
          }
        }
      }
      if (!rt.stops.includes("Goldenlawn")) {
        const fi = rt.stops.indexOf("Fog Labyrinth");
        if (fi >= 0 && rt.stops[fi + 1] === "Kingsdoom") {
          rt.stops.splice(fi + 1, 0, "Goldenlawn");
          const fvi = (rt.visits || []).findIndex((v) => v.place === "Fog Labyrinth");
          if (fvi >= 0) {
            rt.visits.splice(fvi + 1, 0, {
              id: "m2-able/goldenlawn",
              place: "Goldenlawn",
              label: "Goldenlawn (1½ leagues north of Redhall)",
              locator: "The Wizard · Ch. 27",
              note: "Riding south on Cloud down the War Way, Able passes Lord Leifr’s manticore-gated manor Goldenlawn on his way to Redhall and Kingsdoom.",
              refs: [0],
            });
          }
        }
      }
      if (!rt.stops.includes("Sandhill Castle")) {
        const ri = rt.stops.indexOf("Redhall");
        if (ri >= 0 && rt.stops[ri + 1] === "Mountain of Fire (Burning Mountain)") {
          rt.stops.splice(ri + 1, 0, "Sandhill Castle");
          const rvi = (rt.visits || []).findIndex((v) => v.place === "Redhall");
          if (rvi >= 0) {
            rt.visits.splice(rvi + 1, 0, {
              id: "m2-able/sandhill",
              place: "Sandhill Castle",
              label: "Sandhill on the southern border",
              locator: "The Wizard · Ch. 37–38",
              note: "Marching south from relieved Redhall past Sir Leort’s family seat at Sandhill, Able rejoins King Arnthor’s host near Burning Mountain.",
              refs: [0],
            });
          }
        }
      }
    }
    if (rt.name === "Lord Escan" && !rt.stops.includes("Sevengates")) {
      const ri = rt.stops.indexOf("Redhall");
      if (ri > 0) {
        rt.stops.splice(ri, 0, "Sevengates");
        const rvi = (rt.visits || []).findIndex((v) => v.place === "Redhall");
        if (rvi >= 0) {
          rt.visits.splice(rvi, 0, {
            id: "m2-escan/sevengates",
            place: "Sevengates",
            label: "Earl Marshal’s castle of Sevengates",
            locator: "The Wizard · Ch. 36",
            note: "Fleeing fallen Kingsdoom, Earl Marshal Escan heads east toward his stronghold Sevengates before turning with Able to relieve Redhall.",
            refs: [0],
          });
        }
      }
    }
    if (rt.name === "Lady Idnn" && !rt.stops.includes("Jotunhome (Vollerland)")) {
      rt.stops.splice(1, 0, "Jotunhome (Vollerland)", "The Northern Pass");
      const uvi = (rt.visits || []).findIndex((v) => v.place === "Utgard");
      if (uvi >= 0) {
        rt.visits.splice(
          uvi + 1,
          0,
          {
            id: "m2-idnn/jotunhome",
            place: "Jotunhome (Vollerland)",
            label: "Queen of Jotunhome",
            locator: "The Wizard · Ch. 16 & 23–27",
            note: "After King Gilling’s death, Queen Idnn rules the Skjaldmeyjar in hidden Jotunhome before marching south to aid Celidon.",
            refs: [0],
          },
          {
            id: "m2-idnn/pass",
            place: "The Northern Pass",
            label: "Giantesses march south",
            locator: "The Wizard · Ch. 27",
            note: "Leading her Daughters of Angr down the War Way, Idnn crosses the Mountains of the North into Celidon.",
            refs: [0],
          },
        );
      }
    }
    if (rt.name === "The Black Caan (Osterlings)" && !rt.stops.includes("Sevengates")) {
      rt.stops.splice(1, 0, "Sevengates");
      rt.visits.splice(1, 0, {
        id: "m2-caan/sevengates",
        place: "Sevengates",
        label: "Overrunning eastern Celidon",
        locator: "The Wizard · Ch. 35–36",
        note: "Sweeping west across the Mountains of the Sun while Able is below in Niflheim, the Black Caan’s armies threaten Sevengates and sack Kingsdoom.",
        refs: [0],
      });
    }
  }
  // Add Smiler’s Dragon Fleet route (idempotent!) so Lothurling Isles & Needam are richly visited!
  if (!wk02.routes.some((r) => r.name === "Smiler’s Dragon Fleet")) {
    wk02.routes.push({
      name: "Smiler’s Dragon Fleet",
      stops: ["Lothurling Isles", "Needam", "Greenflood"],
      note: "Smiler, dragon-born son of Grengarm, sails from the western Lothurling Isles past southern Needam to join Celidon’s coalition at the River Battle.",
      refs: [0],
      visits: [
        {
          id: "m2-smiler/isles",
          place: "Lothurling Isles",
          label: "Lothurling home isles",
          locator: "The Wizard · Ch. 38 & Glossary",
          note: "West across the sea dwell the Lothurlings, whose dragon-blooded prince Smiler commands the Dragon Soldiers.",
          refs: [0],
        },
        {
          id: "m2-smiler/needam",
          place: "Needam",
          label: "Past southern Needam",
          locator: "The Wizard · Ch. 38",
          note: "Sailing south past the island of Needam off Celidon’s southern tip, Smiler’s Dragon Soldiers make landfall for the campaign.",
          refs: [0],
        },
        {
          id: "m2-smiler/greenflood",
          place: "Greenflood",
          label: "Dragon Soldiers at Greenflood",
          locator: "The Wizard · Ch. 38–40",
          note: "After dueling Able, Smiler pledges his Lothurling warriors to Celidon’s line at the River Battle.",
          refs: [0],
        },
      ],
    });
  }
  assignTrackBSources(wk02, 2);

  const wrong = faults({
    id: "wizard-knight-mythgarthr",
    name: "Mythgarthr",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [wk01, wk02],
  });
  if (wrong.length) throw new Error("wizard-knight-mythgarthr faults:\n  " + wrong.join("\n  "));

  const map = {
    version: 1,
    id: "wizard-knight-mythgarthr",
    name: "Mythgarthr",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [76, 42, 1272, 868],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "land.json"), land);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "books/wk-01.json"), wk01);
  writeJSON(path.join(dir, "books/wk-02.json"), wk02);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 3: wizard-knight-genealogy (50-Person Planar Bloodlines & Switches)
// Retires the broken 103-node spreadsheet (49 z1 orphans, 622 hidden crossings, 0 epithets, Romanian PDF).
// Builds from Cold's 0-crossing pure-people backbone expanded to 50 individual real characters:
// 100% epithets, 0 zoom-1 orphans, 0 hidden edges, 0 crossings, live vignettes, rich routes + visits!
// ============================================================================
function buildGenealogy() {
  const dir = path.join(DATA, "wizard-knight-genealogy");

  const sources = [
    C.K1,  // 0: Dear Ben, Parka, Bluestone
    C.K2,  // 1: Ravd, Disiri, Toug, Eterne, Weland
    C.K3,  // 2: Gylf, Old Man Toug
    C.K5,  // 3: Garsecg/Setr, Kulili, Uri, Baki
    C.K8,  // 4: Pholsung, Beel, Svon, Obr
    C.K9,  // 5: Garvaon, Marder, Idnn
    C.K10, // 6: Gilling, Hymir, Gerda, Heimir, Hela
    C.K11, // 7: Grengarm, Eterne well
    C.W1,  // 8: Valfather, Frigg, Lothur, Angr, Ymir, Bergelmir
    C.W4,  // 9: Lost Loves, Mag, Lynnet, Original Able
    C.W6,  // 10: Leifr, Lis, Morcaine, Gaynor, Arnthor, Uthor, Margygr
    C.W7,  // 11: Uthor, water dragon, Thortower
    C.W8,  // 12: Escan, Wiliga, Payn, Idnn barony, Vil & Lynnet
    C.W9,  // 13: Smiler son of Grengarm, Mag in Lynnet
    C.W10, // 14: River Battle, Bold Berthold = Ben helm, Disiri blood
  ];

  const ROWS = [170, 326, 488, 650, 810];
  const t = tree({ rows: ROWS, left: 24, right: 1376, gap: 8, couple: 18 });
  const { person, marry, link } = t;

  const ROW = bands(
    ROWS,
    [
      "Primordial powers and royal founders",
      "Overcyns, dragon parents, Aelf, and mortal elders",
      "Queens, kings, dragons, knights, and changelings",
      "Marshals, vassals, wyrms, and households",
      "Heirs, Mice, and Glennidam youth",
    ],
    { left: 18, right: 1382, half: 50 },
  );

  const cite = (refs, locator, note) => ({ refs, locator, note });

  // Row 0 — Primordial Powers & Founders (6)
  // Frigg placed left of Valfather so Frigg+Valfather -> Lothur and Valfather -> Gylf are strictly planar!
  person("ymir", 0, "Ymir", "Frost Giant", {
    house: "jotun", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4", "Primordial giant of Skai whose body became Mythgarthr; his surviving remnant Bergelmir endures."),
  });
  person("frigg", 0, "Queen Frigg", "Queen of Skai", {
    house: "skai", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4", "Consort of the Valfather in Castle Skai; mother of Thunor, the Lady of Folkvanger, and Lothur."),
  });
  person("valfather", 0, "The Valfather", "King of Skai", {
    house: "skai", kind: "god", major: true, eraOrder: 1,
    forms: [
      { name: "Wanderer", kind: "disguise", context: "Mortal traveler guise in Mythgarthr", refs: [8, 14] },
      { name: "Hern the Hunter", kind: "title", context: "Master of the black hound Gylf", refs: [2, 8] },
    ],
    ...cite([8, 14], "The Wizard, Ch. 4–5, 40", "Ruler of Skai who binds Able to an oath of restraint and descends to the campfire when Able heals his friends."),
  });
  person("pholsung", 0, "King Pholsung", "Royal Ancestor", {
    house: "celidon", eraOrder: 1,
    ...cite([4, 11], "The Knight, Ch. 48", "Ancient king of Celidon, grandfather of both Baron Beel and King Arnthor."),
  });
  person("weland", 0, "King Weland", "Smith of Eterne", {
    house: "aelf", eraOrder: 1,
    ...cite([1], "The Knight, Ch. 9, 37", "Mortal smith who became King of the Fire Aelf and forged six broken blades before hammering Eterne."),
  });
  person("kulili", 0, "Kulili", "Mother of Aelf", {
    house: "aelf", kind: "composite", eraOrder: 1,
    ...cite([3], "The Knight, Ch. 24–27", "Collective sea-dwelling mother who shaped Moss, Fire, Sea, Earth, and Ice Aelf from spirits and earth."),
  });

  // Row 1 — Overcyns, Dragon Parents, Fire Aelf & Mortal Parents (13)
  // Lothur+Angr placed left of Gylf & Baron Beel so Lothur+Angr -> Gilling sits cleanly left of Beel -> Idnn (0 crossings!)
  person("bergelmir", 1, "Bergelmir", "Ymir’s Remnant", {
    house: "jotun", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4 & Glossary", "Surviving part of slain Ymir from whom the royal Angrborn line of King Gilling descends."),
  });
  person("lothur", 1, "Lothur", "Trickster", {
    house: "skai", kind: "god", eraOrder: 1,
    forms: [{ name: "Giver of Three Wishes", kind: "alias", context: "Tempts Able to break his oath", refs: [12] }],
    ...cite([8, 12], "The Wizard, Ch. 4, 37", "Youngest son of Skai who fathered the Angrborn with Angr and tempts Able with three wishes before Greenflood."),
  });
  person("angr", 1, "Angr", "Angrborn Mother", {
    house: "jotun", kind: "god", eraOrder: 1,
    ...cite([8], "The Wizard, Ch. 4 & Glossary", "Giantess mother of the Angrborn, banished with her children from Skai to cold Jotunland."),
  });
  person("gylf", 1, "Gylf", "Hern’s Hound", {
    house: "skai", kind: "animal", eraOrder: 2,
    ...cite([2, 12], "The Knight, Ch. 11; The Wizard, Ch. 36", "Great black hound of Hern the Hunter who joins Able in Celidon and grows bull-tall in the storm at Redhall."),
  });
  person("beel", 1, "Baron Beel", "Royal Kin", {
    house: "celidon", eraOrder: 2,
    ...cite([4], "The Knight, Ch. 48", "Grandson of King Pholsung, first cousin to Arnthor, envoy to Utgard, and father of Queen Idnn."),
  });
  person("uthor", 1, "King Uthor", "Celidon King", {
    house: "celidon", eraOrder: 1,
    ...cite([10, 11], "The Wizard, Ch. 32–34", "Son of King Pholsung who fathered Setr, Morcaine, and Arnthor with a water dragon of Muspel."),
  });
  person("margygr", 1, "Water Dragon", "Margygr", {
    house: "muspel", kind: "animal", eraOrder: 1,
    ...cite([10, 11], "The Wizard, Ch. 32–34", "Shapechanging Muspel sea dragon who bore Setr, Princess Morcaine, and King Arnthor in Aelfrice."),
  });
  person("uri", 1, "Uri", "Fire Aelf", {
    house: "aelf", eraOrder: 2,
    ...cite([3, 11], "The Knight, Ch. 23; The Wizard, Ch. 34", "Fire Aelf shaped by Kulili who steals the thirsting Sixth-Fate sword from its seven-chained chest."),
  });
  person("baki", 1, "Baki", "Fire Aelf", {
    house: "aelf", eraOrder: 2,
    ...cite([3, 8], "The Knight, Ch. 23; The Wizard, Ch. 10", "Fire Aelf healed by Toug who renounces Setr and swears a cross-world oath by mortals."),
  });
  person("berthold-sr", 1, "Berthold Sr.", "Griffinsford", {
    house: "mortal", eraOrder: 1,
    ...cite([0, 9], "The Knight, Ch. 3; The Wizard, Ch. 22", "Berthold the Black of Griffinsford; husband of Mag and father of Bold Berthold and original Able."),
  });
  person("mag", 1, "Mag", "Able’s Mother", {
    house: "mortal", major: true, eraOrder: 1,
    forms: [
      { name: "Voice inside Lady Lynnet", kind: "incarnation", context: "Speaks as Mag and recalls America", certainty: "inferred", refs: [9, 13] },
    ],
    ...cite([3, 9, 13], "The Knight, Ch. 27; The Wizard, Ch. 22, 38", "Abducted by Setr to the Isle of Glas where she took poison, yet speaks again through Lady Lynnet."),
  });
  person("leifr", 1, "Lord Leifr", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 10], "The Wizard, Ch. 22, 27–28", "Noble master of manticore-gated Goldenlawn; husband of Lady Lis and father of Lady Lynnet."),
  });
  person("lis", 1, "Lady Lis", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([10], "The Wizard, Ch. 27–28", "Lady of Goldenlawn, wife of Lord Leifr and mother of Lynnet, Kirsten, and Leesha."),
  });

  // Row 2 — Queens, Kings, Dragons, Aelf & Knights (12; Morcaine directly under Uthor + Margygr beside Arnthor & Setr!)
  person("gilling", 2, "King Gilling", "Utgard King", {
    house: "jotun", major: true, eraOrder: 3,
    ...cite([6, 8], "The Knight, Ch. 62; The Wizard, Ch. 6, 20", "Angrborn king of Utgard descended from Bergelmir; marries Lady Idnn and is slain by Sir Garvaon."),
  });
  person("idnn", 2, "Queen Idnn", "Jotunhome", {
    house: "celidon", major: true, eraOrder: 3,
    ...cite([4, 12], "The Knight, Ch. 48; The Wizard, Ch. 14–36", "Daughter of Baron Beel who weds Gilling, commands Jotunhome, weds Sir Svon, and makes Payn Baron."),
  });
  person("svon", 2, "Sir Svon", "Obr’s Son", {
    house: "celidon", eraOrder: 3,
    ...cite([4, 8, 12], "The Wizard, Ch. 5, 29, 36", "Younger son of Baron Obr knighted by Able with Eterne; weds Queen Idnn and knights Toug."),
  });
  person("gaynor", 2, "Queen Gaynor", "Arnthor’s Queen", {
    house: "celidon", eraOrder: 4,
    ...cite([10, 11], "The Wizard, Ch. 30–35", "Queen of Celidon married to King Arnthor; grants Able her favor in the lists and fears Arnthor’s wrath."),
  });
  person("arnthor", 2, "King Arnthor", "High King", {
    house: "celidon", major: true, eraOrder: 4,
    forms: [{ name: "Sea Aelf Fosterling", kind: "identity", context: "Born and reared in Aelfrice", refs: [11] }],
    ...cite([11, 13, 14], "The Wizard, Ch. 33–40", "Dragon-born High King of Celidon who trades Eterne for the Sixth-Fate blade and slays the Black Caan."),
  });
  person("morcaine", 2, "Duchess Morcaine", "Of Ringwood", {
    house: "celidon", eraOrder: 4,
    ...cite([10, 11], "The Wizard, Ch. 28, 32–34", "Dragon-born full sister of King Arnthor and Setr, born in Aelfrice and reared by Sea Aelf."),
  });
  person("setr", 2, "Setr / Garsecg", "Dragon-Prince", {
    house: "muspel", major: true, eraOrder: 2,
    forms: [
      { name: "Garsecg", kind: "disguise", context: "Sea Aelf guise ruling Fire Aelf", refs: [3] },
      { name: "Setr the Dragon", kind: "transformation", context: "Muspel dragon strangled by Vil", refs: [3, 13] },
    ],
    ...cite([3, 11], "The Knight, Ch. 22–30; The Wizard, Ch. 26", "Firstborn of King Uthor and the water dragon; full brother of Arnthor and Morcaine, strangled by Vil."),
  });
  person("disiri", 2, "Queen Disiri", "Moss Aelf", {
    house: "aelf", major: true, eraOrder: 2,
    forms: [{ name: "Mortal-Flesh Queen", kind: "transformation", context: "Made human by Able’s gift of blood", refs: [14] }],
    ...cite([0, 1, 14], "The Knight, Ch. 1, 9; The Wizard, Ch. 40", "Moss Aelf queen who switched Art for original Able, knights him, and becomes human through his blood."),
  });
  person("able", 2, "Sir Able (Art)", "Arthur Ormsby", {
    house: "america", major: true, eraOrder: 2,
    forms: [
      { name: "Art", kind: "name", context: "American boy who crossed the downs", refs: [0, 14] },
      { name: "King Able", kind: "title", context: "Ruler of Utgard and Overcyn", refs: [12, 14] },
    ],
    ...cite([0, 1, 14], "The Knight, Ch. 1; The Wizard, Ch. 40", "American boy Arthur Ormsby switched into Mythgarthr, grown into a giant knight and Overcyn."),
  });
  person("bold-berthold", 2, "Bold Berthold", "Squire & Knight", {
    house: "mortal", major: true, eraOrder: 2,
    forms: [
      { name: "Ben (Truth Helm)", kind: "identity", context: "Seen as Art’s brother at River Battle", certainty: "inferred", refs: [14] },
    ],
    ...cite([0, 14], "The Knight, Ch. 3; The Wizard, Ch. 40", "Son of Berthold and Mag; weds Gerda, fosters Heimir and Hela, and appears as Ben through the old helm."),
  });
  person("lynnet", 2, "Lady Lynnet", "Goldenlawn", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 10, 12, 13], "The Wizard, Ch. 22, 27, 36, 38", "Daughter of Lord Leifr and Lady Lis, wed to blind conjurer Vil; inhabited by Mag’s returning voice."),
  });
  person("vil", 2, "Vil", "Blind Conjurer", {
    house: "mortal", eraOrder: 3,
    ...cite([12, 13], "The Wizard, Ch. 26, 36", "Blind conjurer who strangles Setr with Parka’s bowstring, marries Lady Lynnet, and fathers Etela."),
  });

  // Row 3 — Marshals, Vassals, Wyrm, Counterparts & Households (11)
  person("wiliga", 3, "Wiliga", "Payn’s Mother", {
    house: "mortal", eraOrder: 1,
    ...cite([12], "The Wizard, Ch. 36 & Glossary", "Lord Escan’s former lover who died bearing Payn; foresters Hrolfr and Amabel saved and raised the child."),
  });
  person("escan", 3, "Lord Escan", "Earl Marshal", {
    house: "celidon", major: true, eraOrder: 4,
    ...cite([11, 12], "The Wizard, Ch. 29–36", "Earl Marshal of Sevengates who descends with Able to Niflheim and acknowledges Lord Payn as his heir."),
  });
  person("marder", 3, "Duke Marder", "Sheerwall", {
    house: "celidon", eraOrder: 2,
    ...cite([5, 8], "The Knight, Ch. 34, 43; The Wizard, Ch. 14", "Northern duke of Sheerwall who binds Able to hold the pass before freeing him as the Black Knight."),
  });
  person("ravd", 3, "Sir Ravd", "Of Redhall", {
    house: "celidon", eraOrder: 2,
    ...cite([1], "The Knight, Ch. 4–6; The Wizard, Ch. 27", "Knight of Redhall who first shelters young Able, teaches him knightly manners, and leaves him Redhall."),
  });
  person("grengarm", 3, "Grengarm", "Muspel Wyrm", {
    house: "muspel", kind: "animal", eraOrder: 2,
    ...cite([7, 13], "The Knight, Ch. 68–69; The Wizard, Ch. 38", "Wyrm of Muspel who hoarded Eterne beneath the Grotto of the Griffin, fell to Able, and fathered Smiler."),
  });
  person("orig-able", 3, "Original Able", "Swapped Boy", {
    house: "mortal", status: "inferred", eraOrder: 2,
    ...cite([9], "The Wizard, Ch. 22 & Glossary", "Natural younger son of Berthold the Black and Mag, swapped by Disiri when she brought Art across."),
  });
  person("ben", 3, "Ben Ormsby", "Brother", {
    house: "america", eraOrder: 2,
    ...cite([0, 14], "The Knight, Ch. 1; The Wizard, Ch. 40", "Art’s brother in America to whom both books are addressed as a letter entrusted to Michael."),
  });
  person("gerda", 3, "Gerda", "Former Thrall", {
    house: "mortal", eraOrder: 2,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 40", "Former thrall of Angrborn Hymir and mother of Mice Heimir and Hela; freed and wed by Bold Berthold."),
  });
  person("hymir", 3, "Hymir", "Angrborn", {
    house: "jotun", eraOrder: 2,
    ...cite([6], "The Knight, Ch. 64", "Angrborn farmer of Jotunland who held Gerda as thrall and fathered half-giant Mice Heimir and Hela."),
  });
  person("etela", 3, "Etela", "Lynnet’s Child", {
    house: "mortal", eraOrder: 3,
    ...cite([9, 12], "The Wizard, Ch. 22, 27, 36", "Daughter of Lady Lynnet and blind conjurer Vil; serves Able at Utgard and is betrothed to Sir Toug."),
  });
  person("old-toug", 3, "Old Man Toug", "Glennidam", {
    house: "mortal", eraOrder: 2,
    ...cite([2], "The Knight, Ch. 12", "Elder villager of Glennidam (distinct from young Sir Toug); father of Ulfa and Sir Toug."),
  });

  // Row 4 — Heirs, Vassals, Mice & Glennidam Youth (8)
  person("payn", 4, "Lord Payn", "Jotunhome Baron", {
    house: "celidon", eraOrder: 4,
    ...cite([12], "The Wizard, Ch. 36", "Natural son of Lord Escan and Wiliga, raised by Hrolfr and Amabel, created Baron of Jotunhome by Queen Idnn."),
  });
  person("garvaon", 4, "Sir Garvaon", "Finefield", {
    house: "celidon", eraOrder: 2,
    ...cite([5], "The Knight, Ch. 51–58; The Wizard, Ch. 26", "Vassal knight of Finefield, widower of Volla; binds Able by archery boon, slays Gilling, and falls fighting Setr."),
  });
  person("smiler", 4, "Smiler", "Dragon Prince", {
    house: "muspel", eraOrder: 4,
    ...cite([13], "The Wizard, Ch. 38 & Glossary", "Dragon-born son of Grengarm who commands the Lothurling Dragon Soldiers and joins Able before Greenflood."),
  });
  person("heimir", 4, "Heimir", "Half-Angrborn", {
    house: "jotun", eraOrder: 3,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 7, 40", "Half-Angrborn son of Hymir and Gerda, fostered by Bold Berthold after escaping Jotunland."),
  });
  person("hela", 4, "Hela", "Half-Angrborn", {
    house: "jotun", eraOrder: 3,
    ...cite([6, 14], "The Knight, Ch. 64; The Wizard, Ch. 7, 40", "Half-Angrborn daughter of Hymir and Gerda, rescued from Jotunland and fostered by Bold Berthold."),
  });
  person("toug", 4, "Sir Toug", "Able’s Squire", {
    house: "mortal", eraOrder: 2,
    ...cite([1, 12], "The Knight, Ch. 8–9; The Wizard, Ch. 36", "Younger Toug of Glennidam, squire to Able and Svon, knighted by Prince Svon and betrothed to Etela."),
  });
  person("ulfa", 4, "Ulfa", "Toug’s Sister", {
    house: "mortal", eraOrder: 2,
    ...cite([1, 8], "The Knight, Ch. 8; The Wizard, Ch. 10", "Daughter of Old Man Toug who weds Pouk Badeye and swears the cross-world oath with Fire Aelf Baki."),
  });
  person("pouk", 4, "Pouk Badeye", "Able’s Squire", {
    house: "mortal", eraOrder: 2,
    ...cite([3, 14], "The Knight, Ch. 15, 30; The Wizard, Ch. 40", "One-eyed mariner rescued from Muspel by Able and Thunrolf; weds Ulfa and fights at Greenflood."),
  });

  // 12 Clean Adjacent Unions (0 crossings!)
  marry("frigg", "valfather", ["lothur"], { note: "Rulers of Skai; parents of Thunor, the Lady of Folkvanger, and Lothur." });
  marry("lothur", "angr", ["gilling"], { label: "Angrborn line", note: "Lothur and Angr sire the Angrborn banished to Jotunland." });
  marry("gilling", "idnn", [], { label: "First marriage", note: "King Gilling weds Lady Idnn in Utgard." });
  marry("idnn", "svon", [], { label: "Second marriage", note: "After Gilling’s death, Queen Idnn marries Prince Svon." });
  marry("uthor", "margygr", ["arnthor", "morcaine", "setr"], { label: "Born in Aelfrice", note: "King Uthor and the Muspel water dragon sire Setr, Morcaine, and Arnthor." });
  marry("gaynor", "arnthor", [], { label: "Royal consort", note: "Queen Gaynor marries High King Arnthor of Celidon." });
  marry("berthold-sr", "mag", ["bold-berthold"], { note: "Griffinsford household of Berthold the Black and Mag." });
  marry("leifr", "lis", ["lynnet"], { note: "Noble parents of Goldenlawn." });
  marry("lynnet", "vil", ["etela"], { note: "Lady Lynnet and blind conjurer Vil wed and raise Etela." });
  marry("wiliga", "escan", ["payn"], { kind: "liaison", label: "Raised by Hrolfr", note: "Wiliga dies bearing Escan’s son Payn, raised by Hrolfr and Amabel." });
  marry("gerda", "hymir", ["heimir", "hela"], { kind: "liaison", label: "Half-Angrborn Mice", note: "Angrborn Hymir fathers Mice Heimir and Hela on thrall Gerda." });
  marry("ulfa", "pouk", [], { label: "Wed at Utgard", note: "Ulfa marries Pouk Badeye." });

  // 25 Clean Zoom-1 Edges (0 hidden edges, 0 orphans, genuine 0 crossings!)
  link("ymir", "bergelmir", "parent", { label: "Surviving remnant" });
  link("bergelmir", "gilling", "ancestor", { label: "Royal line" });
  link("valfather", "gylf", "oath", { label: "Hern’s hound" });
  link("pholsung", "beel", "ancestor", { label: "Grandson" });
  link("pholsung", "uthor", "parent", { label: "Son" });
  link("beel", "idnn", "parent", { label: "Daughter" });
  link("arnthor", "escan", "oath", { label: "Earl Marshal" });
  link("arnthor", "marder", "oath", { label: "Northern Duke" });
  link("arnthor", "ravd", "oath", { label: "Celidon knight" });
  link("marder", "garvaon", "oath", { label: "Finefield vassal" });
  link("setr", "grengarm", "counterpart", { label: "Muspel wyrms" });
  link("weland", "uri", "patronage", { label: "Fire Aelf king" });
  link("kulili", "uri", "creation", { label: "Shaped Aelf" });
  link("kulili", "baki", "creation", { label: "Shaped Aelf" });
  link("kulili", "disiri", "creation", { label: "Shaped Aelf" });
  link("disiri", "able", "blood-imprint", { label: "Blood gift" });
  link("able", "orig-able", "substitution", { label: "Changeling swap" });
  link("able", "ben", "kin", { label: "Brothers" });
  link("bold-berthold", "ben", "substitution", { label: "Helm of truth", certainty: "inferred" });
  link("bold-berthold", "gerda", "marriage", { label: "Weds Gerda" });
  link("mag", "lynnet", "possession", { label: "Spirit return", certainty: "inferred" });
  link("grengarm", "smiler", "parent", { label: "Dragon Prince" });
  link("etela", "toug", "oath", { label: "Betrothed" });
  link("old-toug", "toug", "parent", { label: "Son" });
  link("old-toug", "ulfa", "parent", { label: "Daughter" });

  // Compute planar layout and route edges cleanly without any crossing or smudge:
  //   1. kulili -> disiri routed cleanly between uri and baki (leaving gap above disiri<->able open!)
  //   2. disiri -> able arched gracefully above Row 2 with legend-backed blood-imprint diamond (ZERO 6px smudge!)
  //   3. etela -> toug and old-toug -> toug offset cleanly onto left & right halves of Sir Toug’s top edge!
  let drawn = t.layout();
  const uriB = drawn.box("uri");
  const bakiB = drawn.box("baki");
  const disB = drawn.box("disiri");
  const ableB = drawn.box("able");
  const etelaB = drawn.box("etela");
  const oldTougB = drawn.box("old-toug");
  const tougB = drawn.box("toug");

  const kuliliCorridorX = Math.round(((uriB[0] + uriB[2]) + bakiB[0]) / 2);
  drawn.edges.find((e) => e.from === "kulili" && e.to === "disiri").via = [
    [kuliliCorridorX, 270],
    [kuliliCorridorX, 410],
    [Math.round(disB[0] + disB[2] * 0.34), 410],
  ];
  const disAbleMidX = Math.round((disB[0] + disB[2] * 0.68 + ableB[0] + ableB[2] * 0.32) / 2);
  drawn.edges.find((e) => e.from === "disiri" && e.to === "able").via = [
    [disAbleMidX, Math.round(disB[1] - 32)],
  ];
  // Offset etela -> toug (enters Sir Toug’s top-left) cleanly apart from old-toug -> toug (enters top-right)!
  // Step old-toug -> toug horizontally at y=716 (ABOVE old-toug -> ulfa’s bus at y=730) -> GENUINE 0 crossings!
  const tougLeftX = Math.round(tougB[0] + tougB[2] * 0.28);
  const tougRightX = Math.round(tougB[0] + tougB[2] * 0.72);
  drawn.edges.find((e) => e.from === "etela" && e.to === "toug").via = [
    [Math.round(etelaB[0] + etelaB[2] * 0.38), 734],
    [tougLeftX, 734],
  ];
  drawn.edges.find((e) => e.from === "old-toug" && e.to === "toug").via = [
    [Math.round(oldTougB[0] + oldTougB[2] * 0.32), 716],
    [tougRightX, 716],
  ];

  drawn = t.layout();
  if (drawn.crossings.length) {
    throw new Error("wizard-knight-genealogy crossings:\n  " + drawn.crossings.join("\n  "));
  }

  // Trim Row 0 band right edge cleanly to frame the top-right Changeling Switch annotation card!
  const row0MaxX = Math.max(...drawn.nodes.filter((n) => n.generation === 0).map((n) => drawn.box(n.id)[0] + drawn.box(n.id)[2]));
  ROW[0].right = Math.min(920, Math.round(row0MaxX + 28));

  // Preserve Live's tasteful top-margin symbolic vignettes (flanking centered cartouche at [700, 56])!
  const vignettes = [
    {
      name: "Letter to Ben",
      note: "Art (Arthur Ormsby) writes both volumes from Aelfrice to his brother Ben through Michael of Kleos.",
      locator: "The Knight, Ch. 1; The Wizard, Ch. 40",
      refs: [0, 14],
      marks: [
        { path: "M 72 34 L 102 34 L 102 54 L 72 54 Z M 72 34 L 87 46 L 102 34", stroke: "#8c3b38", weight: 1.3 },
        { text: "Dear Ben · letter from Aelfrice", at: [218, 48], size: 11, italic: true, fill: "#6e4e3a" },
      ],
    },
    {
      name: "Eterne and Seven Worlds",
      note: "Weland’s seventh sword binds Skai steel, Fire Aelf craft, and Celidon’s dragon-blooded crown.",
      locator: "The Knight, Ch. 9, 68; The Wizard, Ch. 39",
      refs: [1, 7],
      marks: [
        { path: "M 1320 28 L 1320 58 M 1308 38 L 1332 38", stroke: "#5f4c7a", weight: 1.4 },
        { text: "Eterne · seven-world bloodlines", at: [1186, 48], size: 11, italic: true, fill: "#5f4c7a" },
      ],
    },
  ];

  const geography = {
    chart: "genealogy",
    brief: BRIEF,
    cartouche: [700, 54],
    subtitle: "Kinship, dragon blood, and changeling switches",
    note: "Fifty individual figures linked across Skai, Jotunland, Celidon, Aelfrice, Muspel, and America with zero hidden edges and zero line crossings. Solid lines record stated blood, marriage, and fealty; dashed marks trace the changeling switch, the helm of truth, and Mag’s returning voice inside Lady Lynnet.",
    sources,
    keyLabels: {
      substitution: "Changeling switch / helm of truth",
      possession: "Spirit return (Mag in Lynnet)",
      "blood-imprint": "Blood gift (Disiri → Able)",
    },
    houses: [
      { id: "skai", name: "Overcyns & Skai", color: "#3f5f7a" },
      { id: "jotun", name: "Ymir & Angrborn", color: "#5c6d7a" },
      { id: "celidon", name: "House of Pholsung", color: "#8a3b2e" },
      { id: "muspel", name: "Dragons of Muspel", color: "#a35028" },
      { id: "aelf", name: "Kulili & Aelf", color: "#2f6b56" },
      { id: "mortal", name: "Celidon Households", color: "#7c6336" },
      { id: "america", name: "Ormsby (America)", color: "#5e4a78" },
    ],
    bands: ROW,
    nodes: drawn.nodes,
    unions: drawn.unions,
    edges: drawn.edges,
    vignettes,
    annotations: [
      {
        at: [ROW[0].right + 18, ROW[0].top + 6],
        width: 1382 - (ROW[0].right + 18),
        kind: "note",
        title: "The changeling switch",
        text: "Disiri brought American boy Art across the downs in place of Mag’s younger son Able. Through the old helm at the River Battle, Bold Berthold appears as Ben himself, while Mag’s voice returns inside Lady Lynnet.",
      },
    ],
    dynamic: {
      lenses: ["all", "blood", "political", "ontological"],
      eras: [
        { id: "mythic-roots", label: "Mythic Roots & Founders", shortLabel: "Mythic Roots", order: 1, dates: "Before The Knight",
          note: "Primordial Ymir and Bergelmir, Valfather and Frigg in Skai, ancient King Pholsung of Celidon, smith Weland, and sea-mother Kulili." },
        { id: "the-knight", label: "The Knight · Aelfrice & Celidon", shortLabel: "The Knight", order: 2, dates: "The Knight, Chs. 1–69",
          note: "Art’s changeling switch with Original Able, Queen Disiri’s accolade, Garsecg/Setr and Fire Aelf Uri and Baki, Celidon’s lords, and Grengarm’s fall." },
        { id: "skai-utgard", label: "The Wizard · Skai & Utgard", shortLabel: "Skai & Utgard", order: 3, dates: "The Wizard, Chs. 1–26",
          note: "King Gilling and Queen Idnn at Utgard, Sir Svon’s knighting, Goldenlawn’s Lord Leifr, Lady Lis, Lady Lynnet, Vil, and Mice Heimir and Hela." },
        { id: "kingsdoom-greenflood", label: "Kingsdoom & River Battle", shortLabel: "Greenflood", order: 4, dates: "The Wizard, Chs. 27–40",
          note: "High King Arnthor, Queen Gaynor, Duchess Morcaine, Earl Marshal Escan, Baron Payn, and Grengarm’s Dragon Prince Smiler at Greenflood." },
      ],
      presets: [
        { id: "able-changeling-cone", label: "Able’s changeling web", mode: "cone", focusId: "able", direction: "both", depth: 2, showForms: true,
          note: "Traces Art/Sir Able’s links to Queen Disiri, Original Able, Ben Ormsby, Bold Berthold, and Mag’s Griffinsford household." },
        { id: "dragon-blood-cone", label: "Dragon blood of Celidon", mode: "cone", focusId: "arnthor", direction: "both", depth: 2, showForms: true,
          note: "Shows King Uthor and the Muspel water dragon as parents of High King Arnthor, Duchess Morcaine, and Setr / Garsecg." },
        { id: "queens-kings-panel", label: "Queens, kings & changelings", mode: "panel", panelId: "row-2", showForms: true,
          note: "Expands the central generation across the full plate: Gilling, Idnn, Svon, Arnthor, Morcaine, Setr, Disiri, Able, Berthold, Lynnet, and Vil." },
        { id: "greenflood-era", label: "Era · Kingsdoom & Greenflood", mode: "era", eraIndex: 3, eraMode: "cumulative", showForms: true,
          note: "Advances the era rail through The Wizard’s final act—bringing Arnthor, Escan, Payn, and Smiler into the seven-world network." },
        { id: "ontological-masks", label: "Switches, masks & spirit return", mode: "atlas", edgeLens: "ontological", showForms: true,
          note: "Isolates changeling switches, Bold Berthold’s truth-helm likeness to Ben, Mag’s voice inside Lynnet, and Kulili’s Aelf creations." },
        { id: "oaths-and-fealty", label: "Oaths, vassals & crowns", mode: "atlas", edgeLens: "political",
          note: "Highlights sworn fealty across Celidon’s lords, royal marriages, and Earl Marshal Escan’s baronial line." },
      ],
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: regions(ROW),
  };

  // Rich lineage routes with full visits across both volumes!
  const book1 = {
    title: "The Knight",
    sources: [C.K1, C.K2, C.K5, C.K8, C.K11],
    routes: [
      {
        name: "Dragon Blood of Celidon",
        stops: ["King Pholsung", "King Uthor", "Water Dragon", "Setr / Garsecg", "King Arnthor", "Duchess Morcaine"],
        refs: [2, 3],
        note: "King Uthor’s union with a Muspel water dragon makes Celidon’s High King Arnthor full brother to Setr and Duchess Morcaine.",
        visits: [
          { id: "g1-dragon/phol", place: "King Pholsung", label: "Royal forefather", locator: "The Knight, Ch. 48", note: "Ancient monarch from whom both King Arnthor and Baron Beel descend.", refs: [3] },
          { id: "g1-dragon/uthor", place: "King Uthor", label: "Pholsung’s son", locator: "The Wizard, Ch. 33", note: "Uthor sires three dragon-blooded children in Aelfrice.", refs: [3] },
          { id: "g1-dragon/margygr", place: "Water Dragon", label: "Margygr mother", locator: "The Wizard, Ch. 32", note: "Shapechanging Muspel dragon who bears Uthor’s three children.", refs: [2] },
          { id: "g1-dragon/setr", place: "Setr / Garsecg", label: "Firstborn dragon", locator: "The Knight, Ch. 22–30", note: "Rules Fire Aelf in Sea Aelf guise as Garsecg.", refs: [2] },
          { id: "g1-dragon/arnthor", place: "King Arnthor", label: "High King of Celidon", locator: "The Knight, Ch. 48", note: "Reared by Sea Aelf before ascending Celidon’s throne.", refs: [3] },
          { id: "g1-dragon/morcaine", place: "Duchess Morcaine", label: "Sister of king and wyrm", locator: "The Knight, Ch. 48", note: "Duchess of Ringwood, full sister to Setr and Arnthor.", refs: [3] },
        ],
      },
      {
        name: "The Griffinsford Switch",
        stops: ["Berthold Sr.", "Mag", "Bold Berthold", "Sir Able (Art)", "Original Able", "Ben Ormsby"],
        refs: [0, 1],
        note: "Queen Disiri switches American Art Ormsby into Mag’s household while Bold Berthold becomes his devoted squire and brother in arms.",
        visits: [
          { id: "g1-switch/ber-sr", place: "Berthold Sr.", label: "Griffinsford farmer", locator: "The Knight, Ch. 3", note: "Berthold the Black leaves two sons in Griffinsford.", refs: [0] },
          { id: "g1-switch/mag", place: "Mag", label: "Lost mother", locator: "The Knight, Ch. 27", note: "Abducted by Setr to the Isle of Glas where she writes her poison-scroll.", refs: [0] },
          { id: "g1-switch/bold", place: "Bold Berthold", label: "Elder brother", locator: "The Knight, Ch. 3", note: "Welcomes young Able as his own brother and follows him north.", refs: [0] },
          { id: "g1-switch/able", place: "Sir Able (Art)", label: "American changeling", locator: "The Knight, Ch. 1–9", note: "Renamed Able by Parka and knighted by Disiri.", refs: [0, 1] },
          { id: "g1-switch/orig", place: "Original Able", label: "Swapped child", locator: "The Wizard, Ch. 22", note: "Mag’s natural younger son traded across the threshold.", refs: [0] },
          { id: "g1-switch/ben", place: "Ben Ormsby", label: "Addressee in America", locator: "The Knight, Ch. 1", note: "Art addresses his entire two-volume chronicle to Ben.", refs: [0] },
        ],
      },
      {
        name: "Aelf & Fire-Smith Kinship",
        stops: ["Kulili", "King Weland", "Uri", "Baki", "Queen Disiri", "Grengarm"],
        refs: [1, 2, 4],
        note: "Kulili shapes the Aelf tribes while Weland forges Eterne for Fire Aelf and mortal heroes before Grengarm hoards her.",
        visits: [
          { id: "g1-aelf/kulili", place: "Kulili", label: "Mother beneath the sea", locator: "The Knight, Ch. 24–27", note: "Collective Aelf mother who grants mercy when Able honors his oath.", refs: [2] },
          { id: "g1-aelf/weland", place: "King Weland", label: "Smith of Eterne", locator: "The Knight, Ch. 9", note: "Mortal smith turned Fire Aelf king who hammers seven swords.", refs: [1] },
          { id: "g1-aelf/uri", place: "Uri", label: "Fire Aelf trickster", locator: "The Knight, Ch. 23", note: "Assigned to Able on the stair of the Tower of Glas.", refs: [2] },
          { id: "g1-aelf/baki", place: "Baki", label: "Sworn Fire Aelf", locator: "The Knight, Ch. 23", note: "Serves Able and later renounces Setr by cross-world oath.", refs: [2] },
          { id: "g1-aelf/disiri", place: "Queen Disiri", label: "Queen of Moss Aelf", locator: "The Knight, Ch. 7–9", note: "Transforms Art into a towering knight and promises Eterne.", refs: [1] },
          { id: "g1-aelf/grengarm", place: "Grengarm", label: "Wyrm of the well", locator: "The Knight, Ch. 68–69", note: "Hoards Eterne beneath the Grotto of the Griffin until Able slays him.", refs: [4] },
        ],
      },
    ],
  };

  const book2 = {
    title: "The Wizard",
    sources: [C.W1, C.W4, C.W6, C.W8, C.W9, C.W10],
    routes: [
      {
        name: "Crown of Jotunland & Earl Marshal’s Line",
        stops: ["The Valfather", "Lothur", "King Gilling", "Queen Idnn", "Sir Svon", "Lord Escan", "Lord Payn"],
        refs: [0, 3],
        note: "From Skai’s banished Angrborn to Queen Idnn’s rule of Jotunhome and her ennoblement of Earl Marshal Escan’s son Payn.",
        visits: [
          { id: "g2-crown/valf", place: "The Valfather", label: "King of Skai", locator: "The Wizard, Ch. 4–5", note: "Father of Lothur and lord of Able’s twenty-year service in Skai.", refs: [0] },
          { id: "g2-crown/lothur", place: "Lothur", label: "Sire of the Angrborn", locator: "The Wizard, Ch. 4", note: "Fathers the Angrborn on Angr before their exile to Jotunland.", refs: [0] },
          { id: "g2-crown/gilling", place: "King Gilling", label: "Utgard monarch", locator: "The Wizard, Ch. 6", note: "Weds Beel’s daughter Idnn at Utgard before falling to Garvaon.", refs: [0] },
          { id: "g2-crown/idnn", place: "Queen Idnn", label: "Queen of Jotunhome", locator: "The Wizard, Ch. 16, 36", note: "Commands the Daughters of Angr and raises Payn to the barony.", refs: [3] },
          { id: "g2-crown/svon", place: "Sir Svon", label: "Prince consort", locator: "The Wizard, Ch. 5, 36", note: "Knighted with Eterne by Able and married to Queen Idnn.", refs: [0, 3] },
          { id: "g2-crown/escan", place: "Lord Escan", label: "Earl Marshal", locator: "The Wizard, Ch. 36", note: "Acknowledges Payn as his son by Wiliga and names him heir.", refs: [3] },
          { id: "g2-crown/payn", place: "Lord Payn", label: "Baron of Jotunhome", locator: "The Wizard, Ch. 36", note: "Created Baron of Jotunhome by Queen Idnn at Redhall.", refs: [3] },
        ],
      },
      {
        name: "Mag’s Return, Goldenlawn & Glennidam",
        stops: ["Mag", "Lord Leifr", "Lady Lis", "Lady Lynnet", "Vil", "Etela", "Sir Toug", "Ulfa", "Pouk Badeye"],
        refs: [1, 2, 3, 4],
        note: "Mag’s spirit resurfaces inside Lady Lynnet of Goldenlawn, whose daughter Etela links Goldenlawn to Glennidam’s Sir Toug and Ulfa.",
        visits: [
          { id: "g2-home/mag", place: "Mag", label: "Poison-scroll on Glas", locator: "The Wizard, Ch. 22", note: "Able reads Mag’s final scroll in the Room of Lost Love.", refs: [1] },
          { id: "g2-home/leifr", place: "Lord Leifr", label: "Master of Goldenlawn", locator: "The Wizard, Ch. 22, 27", note: "Defends Goldenlawn alongside Lady Lis.", refs: [1, 2] },
          { id: "g2-home/lis", place: "Lady Lis", label: "Lady of Goldenlawn", locator: "The Wizard, Ch. 27", note: "Mother of Lynnet, Kirsten, and Leesha.", refs: [2] },
          { id: "g2-home/lynnet", place: "Lady Lynnet", label: "Voice of Mag", locator: "The Wizard, Ch. 27, 38", note: "Speaks of America and Mag’s death on Glas beside Bold Berthold.", refs: [2, 4] },
          { id: "g2-home/vil", place: "Vil", label: "Slayer of Setr", locator: "The Wizard, Ch. 26, 36", note: "Blind conjurer who strangles Setr with Parka’s cord and weds Lynnet.", refs: [3] },
          { id: "g2-home/etela", place: "Etela", label: "Betrothed to Toug", locator: "The Wizard, Ch. 36", note: "Daughter of Lynnet and Vil promised to Sir Toug.", refs: [3] },
          { id: "g2-home/toug", place: "Sir Toug", label: "Knight of Glennidam", locator: "The Wizard, Ch. 36", note: "Knighted by Prince Svon after leading Glennidam against raiders.", refs: [3] },
          { id: "g2-home/ulfa", place: "Ulfa", label: "Toug’s sister", locator: "The Wizard, Ch. 36", note: "Stands beside her husband Pouk on the march south.", refs: [3] },
          { id: "g2-home/pouk", place: "Pouk Badeye", label: "Loyal squire", locator: "The Wizard, Ch. 36, 40", note: "Healed by Able after the River Battle.", refs: [3] },
        ],
      },
      {
        name: "Berthold’s Mice & Dragon Soldiers",
        stops: ["Hymir", "Gerda", "Heimir", "Hela", "Bold Berthold", "Smiler"],
        refs: [4, 5],
        note: "Bold Berthold marries freed thrall Gerda, fosters Hymir’s half-giant Mice, and stands beside Grengarm’s son Smiler at Greenflood.",
        visits: [
          { id: "g2-mice/hymir", place: "Hymir", label: "Jotunland master", locator: "The Knight, Ch. 64", note: "Angrborn father of Gerda’s half-giant children.", refs: [4] },
          { id: "g2-mice/gerda", place: "Gerda", label: "Freed from thralldom", locator: "The Wizard, Ch. 36, 40", note: "Returned by Queen Idnn to wed Bold Berthold.", refs: [5] },
          { id: "g2-mice/heimir", place: "Heimir", label: "Foster son", locator: "The Wizard, Ch. 40", note: "Half-Angrborn boy adopted into Berthold’s household.", refs: [5] },
          { id: "g2-mice/hela", place: "Hela", label: "Foster daughter", locator: "The Wizard, Ch. 40", note: "Half-Angrborn sister sheltered alongside Heimir.", refs: [5] },
          { id: "g2-mice/berthold", place: "Bold Berthold", label: "Seen as Ben", locator: "The Wizard, Ch. 40", note: "Through the old helm of truth, Able sees his brother Ben in Berthold’s place.", refs: [5] },
          { id: "g2-mice/smiler", place: "Smiler", label: "Son of Grengarm", locator: "The Wizard, Ch. 38", note: "Prince of the Lothurling Dragon Soldiers who fights for Celidon at Greenflood.", refs: [4] },
        ],
      },
    ],
  };

  const map = {
    version: 1,
    id: "wizard-knight-genealogy",
    name: "Bloodlines, Switches & Masks",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book1);
  writeJSON(path.join(dir, "book-02.json"), book2);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 4: wizard-knight-timeline (Dual-Clock Warp with 5 Calibrated Funnels + Mimir Loop)
// Keeps 75 multi-scale beats, 5 presets, wk-letter, 16 multi-stop routes (ZERO 1-stop stubs),
// 0% cross-route verbatim duplicates, 0% event-note clones, collision-free arrows & pills!
// ============================================================================
function buildTimeline() {
  const dir = path.join(DATA, "wizard-knight-timeline");
  const oldGeo = readJSON(path.join(dir, "geography.json"));

  // 100% Track B Tor Books (2004) chapter-grouped sources (ZERO web URLs!)
  const sources = [
    C.K1,  // 0
    C.K2,  // 1
    C.K3,  // 2
    C.K4,  // 3
    C.K5,  // 4
    C.K6,  // 5
    C.K7,  // 6
    C.K8,  // 7
    C.K9,  // 8
    C.K10, // 9
    C.K11, // 10
    C.W1,  // 11
    C.W2,  // 12
    C.W3,  // 13
    C.W4,  // 14
    C.W5,  // 15
    C.W6,  // 16
    C.W7,  // 17
    C.W8,  // 18
    C.W9,  // 19
    C.W10, // 20
  ];

  const tracks = [
    { id: "higher-worlds", label: "Skai & Kleos", sublabel: "Valfather and Michael", kind: "world", tint: "#9c3543", axisId: "A" },
    { id: "earth-dream", label: "America & Dream", sublabel: "Cabin, Goldenlawn & Letter", kind: "world", tint: "#b57d18", axisId: "A" },
    { id: "aelfrice-niflheim", label: "Lower worlds", sublabel: "Aelfrice · Muspel · Niflheim", kind: "world", tint: "#2b7a57", axisId: "A" },
    { id: "mythgarthr", label: "Mythgarthr", sublabel: "Celidon · Utgard · Kingsdoom", kind: "world", tint: "#286d8a", axisId: "B" },
  ];

  // Calibrated dual-axis segment weights so lower-world stays FAN OUT downward while Skai PINCHES INWARD downward!
  const warp = {
    mode: "dilation",
    axisA: {
      id: "A",
      label: "Other Worlds · Skai, America, Aelfrice, Muspel, Niflheim",
      yTop: 76,
      yBottom: 446,
      scale: {
        unit: "era",
        xLeft: 168,
        xRight: 1368,
        breakGap: 18,
        segments: [
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.78, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 1.02, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 1.50, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 1.08, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.22, mode: "linear" },
        ],
      },
      ticks: [
        { t: 16, segment: "crossing-aelfrice", major: true, label: "Cabin & downs" },
        { t: 148, segment: "celidon-quest", major: true, label: "Aelfrice & Muspel" },
        { t: 248, segment: "skai-war", major: true, label: "~20 yrs in Skai" },
        { t: 356, segment: "utgard-kingsdoom", major: true, label: "Lost love & Niflheim" },
        { t: 484, segment: "greenflood-kleos", major: true, label: "Aelfrice & Letter" },
      ],
    },
    axisB: {
      id: "B",
      label: "Mythgarthr · Celidon, Utgard & Kingsdoom",
      yTop: 590,
      yBottom: 920,
      scale: {
        unit: "era",
        xLeft: 168,
        xRight: 1368,
        breakGap: 18,
        segments: [
          { id: "crossing-aelfrice", t0: 0, t1: 100, weight: 0.92, mode: "linear", breakAfter: true },
          { id: "celidon-quest", t0: 100, t1: 200, weight: 2.20, mode: "linear", breakAfter: true },
          { id: "skai-war", t0: 200, t1: 300, weight: 0.72, mode: "linear", breakAfter: true },
          { id: "utgard-kingsdoom", t0: 300, t1: 400, weight: 1.92, mode: "linear" },
          { id: "greenflood-kleos", t0: 400, t1: 500, weight: 1.34, mode: "linear" },
        ],
      },
      // Axis B ticks placed cleanly in clear air away from all world-hop arrow crossings!
      ticks: [
        { t: 14, segment: "crossing-aelfrice", major: true, label: "Bluestone" },
        { t: 174, segment: "celidon-quest", major: true, label: "+3 yrs & +1 yr" },
        { t: 240, segment: "skai-war", major: true, label: "Days below" },
        { t: 330, segment: "utgard-kingsdoom", major: true, label: "Utgard & Kingsdoom" },
        { t: 446, segment: "greenflood-kleos", major: true, label: "Greenflood & Seasons" },
      ],
    },
    // 5 calibrated non-overlapping dilation funnels (ALL 5 connected to active world-hop crossings!):
    correspondences: [
      { id: "dil-garsecg", spanA: [100, 108], spanB: [100, 114], kind: "dilation-band", ratioLabel: "Aelfrice · weeks = 3 yrs" },
      { id: "dil-muspel", spanA: [164, 172], spanB: [164, 178], kind: "dilation-band", ratioLabel: "Muspel · days = +1 yr" },
      { id: "dil-2", spanA: [212, 286], spanB: [236, 260], kind: "dilation-band", ratioLabel: "Skai · ~20 yrs = days" },
      { id: "dil-escan", spanA: [396, 405], spanB: [398, 417], kind: "dilation-band", ratioLabel: "Niflheim · ½ day = 6 mos" },
      { id: "dil-letter", spanA: [458, 470], spanB: [456, 474], kind: "dilation-band", ratioLabel: "Aelfrice letter · seasons pass" },
    ],
  };

  // Read canonical Beat Manifest (read-only!) and apply all 5 primary-text fixes, Track B refs, & collision-free spacing!
  const manifest = readJSON(path.join(ROOT, "research", "manifests", "wizard-knight.json"));
  const oldById = new Map(oldGeo.events.map((ev) => [ev.id, ev]));

  const refForLocator = (loc, books) => {
    const vol = (books || []).includes("The Wizard") && !(books || []).includes("The Knight") ? 2 : 1;
    const cit = chapterCitation(loc, vol);
    const i = sources.indexOf(cit);
    return i >= 0 ? [i] : [0];
  };

  const events = manifest.events.map((entry) => {
    const prev = oldById.get(entry.id) || {};
    const ev = { ...prev, ...entry };
    delete ev.offset;

    // 1. Purge "Minnesota" everywhere (including event ID wk-minnesota -> wk-cabin-walk!)
    if (ev.id === "wk-minnesota") {
      ev.id = "wk-cabin-walk";
      ev.t = 18;
      ev.name = "The Walk from the Cabin";
      ev.properLabel = "Art in America · cabin & downs";
      ev.worldLabel = "America · Ben leaves for a day";
      ev.locator = "The Knight · Ch. 1, cabin & downs";
      ev.note =
        "Ben leaves younger brother Art at the cabin; walking out across the autumn downs with a spiny orange branch, Art follows a cloud castle down into Aelfrice.";
      ev.refs = [0];
      return ev;
    }

    // Spread early Celidon/Aelfrice/Muspel beats so every Axis A label clears downward arrows
    // and every Axis B arrival label flips cleanly BELOW its dot!
    if (ev.id === "wk-voyage") {
      ev.t = 113;
      ev.minZoom = 1;
      ev.major = true;
      ev.refs = [3];
      return ev;
    }
    if (ev.id === "wk-garsecg-sea") {
      ev.t = 120;
      ev.major = false;
      ev.refs = [4];
      return ev;
    }
    if (ev.id === "wk-setr-ring") {
      ev.name = "Garsecg’s Kulili Oath";
      ev.t = 128;
      ev.locator = "The Knight · Ch. 23–27, Kulili oath";
      ev.note =
        "Garsecg binds Able by oath to descend into Aelfrice and confront Kulili, granting Fire Aelf Uri and Baki as his sworn followers.";
      ev.refs = [4];
      return ev;
    }
    if (ev.id === "wk-western-trader") {
      ev.t = 124;
      ev.major = false;
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-island-volcano") {
      ev.name = "Mountain of Fire Landing";
      ev.t = 136;
      ev.locator = "The Knight · Ch. 29, Mountain of Fire";
      ev.note =
        "At southern Celidon’s fortified coastal volcano—the same Burning Mountain garrisoned at Round Tower in The Wizard—Able prepares to descend with Lord Thunrolf.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-muspel-fire") {
      ev.name = "Rescue of Pouk in Muspel";
      ev.t = 168;
      ev.major = false;
      ev.date = "One year lost below";
      ev.locator = "The Knight · Ch. 30, Mountain of Fire";
      ev.properLabel = "Days in Muspel · rescues Pouk";
      ev.worldLabel = "Mythgarthr · +1 year elapsed";
      ev.note =
        "Able and Lord Thunrolf climb down the Mountain of Fire into Muspel to rescue chained Pouk Badeye; Setr spares Pouk to keep Able’s Kulili oath alive.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-muspel-return") {
      ev.t = 152;
      ev.major = false;
      ev.locator = "The Knight · Ch. 31, Back to Sea";
      ev.note =
        "Returning from the coastal Mountain of Fire after days in Muspel, Able, Thunrolf, and Pouk learn another full year passed in Mythgarthr before sailing north to Forcetti.";
      ev.refs = [5];
      return ev;
    }
    if (ev.id === "wk-sheerwall") {
      ev.t = 172;
      ev.major = true;
      ev.refs = [6];
      return ev;
    }
    if (ev.id === "wk-marder-commission") { ev.t = 160; ev.refs = [6]; return ev; }
    if (ev.id === "wk-pouk") { ev.t = 165; ev.refs = [6]; return ev; }
    if (ev.id === "wk-morcaine-redhall") { ev.t = 176; ev.refs = [6]; return ev; }
    if (ev.id === "wk-dollop-inn") { ev.t = 179; ev.refs = [6]; return ev; }
    if (ev.id === "wk-mani") { ev.t = 182; ev.refs = [7]; return ev; }
    if (ev.id === "wk-beel") { ev.t = 185; ev.refs = [7, 8]; return ev; }
    if (ev.id === "wk-fog-labyrinth") { ev.t = 188; ev.refs = [8, 9]; return ev; }
    if (ev.id === "wk-well-eterne") { ev.t = 188; ev.major = false; ev.refs = [10]; return ev; }
    if (ev.id === "wk-griffin-grotto") { ev.t = 190; ev.refs = [10]; return ev; }
    if (ev.id === "wk-grengarm") { ev.t = 193; ev.refs = [10]; return ev; }
    if (ev.id === "wk-griffin-ascent") { ev.t = 196; ev.major = false; ev.refs = [10]; return ev; }
    if (ev.id === "wk-dream-crossing") { ev.t = 294; ev.refs = [11]; return ev; }
    if (ev.id === "wk-pass") { ev.t = 314; ev.refs = [12]; return ev; }

    // Promote Idnn Fetches Able cleanly left of Utgard Besieged so Utgard Besieged flips cleanly BELOW!
    if (ev.id === "wk-idnn") {
      ev.t = 337;
      ev.minZoom = 1;
      ev.major = true;
      ev.refs = [12, 13];
      return ev;
    }
    if (ev.id === "wk-siege") {
      ev.t = 351;
      ev.major = false;
      ev.refs = [13];
      return ev;
    }
    if (ev.id === "wk-retreat") {
      ev.t = 365;
      ev.minZoom = 1.45;
      ev.major = false;
      ev.refs = [15];
      return ev;
    }
    if (ev.id === "wk-duel-loth") {
      ev.t = 381;
      ev.major = false;
      ev.refs = [16];
      return ev;
    }

    // 4. Fix Room of Lost Love (include BOTH Goldenlawn & Parka’s Cave/Isle of Glas/Mag halves of Ch. 22!)
    if (ev.id === "wk-dream-visit") {
      ev.name = "The Room of Lost Love";
      ev.t = 356;
      ev.locator = "The Wizard · Ch. 22, Lost Loves";
      ev.properLabel = "Goldenlawn, Parka’s Cave & Glas";
      ev.worldLabel = "Utgard · scarcely moments pass";
      ev.note =
        "Inside Thiazi’s timeless Room of Lost Love, Able visits intact Goldenlawn with Lord Leifr, then enters Parka’s cave, swims to the Isle of Glas, reads Mag’s scroll, and recovers his childhood with Disiri.";
      ev.refs = [14];
      return ev;
    }

    // 5. Fix wk-niflheim (TRUE descent through Aelfrice & Muspel to Niflheim & Most Low God!)
    if (ev.id === "wk-niflheim") {
      ev.name = "Descent to Niflheim";
      ev.t = 400;
      ev.date = "Aelfrice · Muspel · Niflheim";
      ev.locator = "The Wizard · Ch. 35–36, Down";
      ev.properLabel = "Half a day · Aelfrice → Muspel → Niflheim";
      ev.worldLabel = "Mythgarthr · winter to high summer";
      ev.note =
        "Able guides Lord Escan down Thortower’s stairs through Aelfrice and Muspel to confront the Most Low God on Niflheim’s ice throne; half a day below spans winter to high summer above.";
      ev.refs = [17, 18];
      return ev;
    }
    if (ev.id === "wk-escan-secret") {
      ev.t = 406;
      ev.locator = "The Wizard · Ch. 35, ice throne";
      ev.note =
        "On Niflheim’s groaning ice floor, Able confronts the toad-and-dragon Most Low God who falsely claims Elysion and Niflheim are one.";
      ev.refs = [17];
      return ev;
    }
    if (ev.id === "wk-kingsdoom") {
      ev.t = 413;
      ev.major = false;
      ev.note =
        "Climbing back up in high summer, Able and Escan learn half a year passed while the Black Caan sacked Kingsdoom.";
      ev.refs = [18];
      return ev;
    }

    // 6. Place Mountain of Fire Rally cleanly RIGHT of Changed Kingsdoom’s incoming arrow so it grabs ABOVE & flips Kingsdoom BELOW!
    if (ev.id === "wk-burning-mtn") {
      ev.name = "Mountain of Fire Rally";
      ev.t = 434;
      ev.major = true;
      ev.locator = "The Wizard · Ch. 37, Five Fates";
      ev.note =
        "Rejoining King Arnthor’s host near the coastal Burning Mountain, Able hears the Six Fates prophecy and refuses Lothur’s three wishes.";
      ev.refs = [18];
      return ev;
    }
    if (ev.id === "wk-setr-pact") {
      ev.id = "wk-dragon-soldiers";
      ev.name = "Smiler’s Dragon Soldiers";
      ev.track = "mythgarthr";
      ev.t = 440;
      ev.date = "Ch. 38 · Lothurlings";
      ev.locator = "The Wizard · Ch. 38, Dragon Soldiers";
      ev.actors = ["able"];
      ev.note =
        "With Setr dead since Ch. 26, Smiler—dragon-born son of Grengarm—brings his Lothurling Dragon Soldiers from west of the sea to join Able’s coalition.";
      ev.refs = [19];
      return ev;
    }
    if (ev.id === "wk-smiler") {
      ev.actors = ["able"];
      ev.note =
        "After dueling Able, Prince Smiler pledges his Lothurling Dragon Soldiers to Celidon while Lynnet speaks as Mag beside Bold Berthold.";
      ev.refs = [19];
      return ev;
    }

    // Connect the 5th far-right Aelfrice letter funnel via A Life with Disiri (Axis A) & Farewell to Toug & Gylf (Axis B)
    if (ev.id === "wk-disiri") {
      ev.t = 478;
      ev.minZoom = 1;
      ev.major = false;
      ev.refs = [20];
      return ev;
    }
    if (ev.id === "wk-toug-gylf-farewell") {
      ev.t = 488;
      ev.minZoom = 1;
      ev.major = false;
      ev.refs = [20];
      return ev;
    }

    // 7. Fix wk-letter (preserve exact ID wk-letter for data/comparisons.json!)
    if (ev.id === "wk-letter") {
      ev.locator = "The Wizard · Ch. 40 (framing letter; The Knight, Ch. 1)";
      ev.properLabel = "Art Ormsby writes from Aelfrice";
      ev.worldLabel = "America · entrusted to Michael";
      ev.note =
        "Living in slow Aelfrice with mortal Disiri and puppy Farvan, Art (Arthur Ormsby) signs his letter to Ben and entrusts it to Michael of Kleos; delivery to Ben remains unconfirmed within the text.";
      ev.refs = [0, 20];
      return ev;
    }

    // Reassign clean Track B refs on all other events
    ev.refs = refForLocator(ev.locator, ev.books);
    return ev;
  });

  // Add Mimir’s Spring Self-Visitation loop anchored at t=68 (well clear of The Walk from the Cabin at t=18!)
  events.push({
    id: "wk-mimir-loop",
    name: "Mimir’s Spring Loop",
    track: "earth-dream",
    t: 68,
    order: 41.5,
    minZoom: 1,
    kind: "paradox",
    major: false,
    date: "Looking back to Bluestone",
    books: ["The Wizard"],
    locator: "The Wizard · Ch. 5, Mimir’s spring",
    actors: ["able"],
    note:
      "After drinking from Mimir’s spring in Skai, older Able looks back across time to watch his younger boy self drink water at ruined Bluestone Castle.",
    refs: [11],
  });

  const spans = [
    { id: "sp-1", label: "Sea Aelf", track: "aelfrice-niflheim", t0: 100, t1: 108, kind: "dilation", books: ["The Knight"], note: "Able’s stay beneath the sea with Garsecg and Kulili spans three years in Mythgarthr.", actors: ["able", "garsecg"] },
    { id: "sp-muspel", label: "Muspel rescue", track: "aelfrice-niflheim", t0: 162, t1: 170, kind: "dilation", books: ["The Knight"], note: "Rescuing Pouk from Setr beneath the Mountain of Fire costs another full year above.", actors: ["able", "pouk", "garsecg"] },
    { id: "sp-2", label: "Twenty years in Skai", track: "higher-worlds", t0: 214, t1: 282, kind: "dilation", books: ["The Wizard"], note: "Roughly twenty years of war in Skai and Folkvanger fit inside days for Beel’s embassy below.", actors: ["able"] },
    { id: "sp-3", label: "The embassy", track: "mythgarthr", t0: 308, t1: 364, kind: "quest", books: ["The Wizard"], note: "Beel’s embassy negotiates at Utgard, endures Schildstarr’s siege, and retreats south.", actors: ["able", "beel", "toug", "gylf"] },
    { id: "sp-4", label: "Niflheim descent", track: "aelfrice-niflheim", t0: 396, t1: 405, kind: "dilation", books: ["The Wizard"], note: "Half a day descending to the Most Low God spans winter to high summer as Kingsdoom falls.", actors: ["able", "escan"] },
  ];

  // Calibrated curve bows keep EVERY arrow cleanly beside dilation pills, ruler ticks & event sublabels!
  const links = [
    { from: "wk-garsecg-sea", to: "wk-western-trader", kind: "world-hop", curve: -38, label: "Three years", shortLabel: "Three years", books: ["The Knight"], certainty: "canonical", note: "Three Mythgarthr years pass aboard Western Trader while Able stays in Aelfrice with Garsecg and Kulili.", refs: [4, 5], locator: "The Knight · Chs. 22–28" },
    { from: "wk-muspel-fire", to: "wk-muspel-return", kind: "world-hop", curve: 80, label: "+1 year", shortLabel: "+1 year", books: ["The Knight"], certainty: "canonical", note: "Rescuing Pouk beneath the coastal Mountain of Fire costs another full Mythgarthr year before sailing north to Forcetti.", refs: [5], locator: "The Knight · Chs. 30–31" },
    { from: "wk-griffin-ascent", to: "wk-skai-battles", kind: "world-hop", curve: -68, label: "To Skai", shortLabel: "To Skai", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Alvit catches the falling knight and lifts him inverted to Castle Skai.", refs: [10, 11], locator: "The Knight · Ch. 69 → The Wizard · Ch. 3" },
    { from: "wk-skai-battles", to: "wk-cloud-utgard", kind: "world-hop", curve: -64, label: "On Cloud", shortLabel: "On Cloud", books: ["The Wizard"], certainty: "canonical", note: "After roughly twenty years in Skai, Able descends on Cloud to Beel’s embassy.", refs: [11], locator: "The Wizard · Ch. 3–5" },
    { from: "wk-skai-battles", to: "wk-mimir-loop", kind: "time-loop", curve: -46, label: "Mimir’s spring", shortLabel: "Mimir’s spring", books: ["The Wizard"], certainty: "canonical", note: "From Skai, older Able looks back in time to watch his boy self drink water at Bluestone Castle.", refs: [0, 11], locator: "The Wizard · Ch. 5 → The Knight · Ch. 2" },
    { from: "wk-toug-report", to: "wk-cloud-utgard", kind: "time-jump", label: "Only days", shortLabel: "Only days", books: ["The Wizard"], certainty: "canonical", note: "Only days pass below for Toug and Beel between Able’s fall and return.", refs: [11], locator: "The Wizard · Ch. 1 → Ch. 3" },
    { from: "wk-sheerwall", to: "wk-pass", kind: "causal", label: "Commission", shortLabel: "Commission", books: ["The Knight", "The Wizard"], certainty: "canonical", note: "Able keeps his pass-holding oath sworn to Duke Marder at Sheerwall.", refs: [6, 12], locator: "The Knight · Ch. 34 → The Wizard · Chs. 9–14" },
    { from: "wk-siege", to: "wk-dream-visit", kind: "world-hop", curve: 52, label: "Lost Love", shortLabel: "Lost Love", books: ["The Wizard"], certainty: "canonical", note: "Thiazi opens the Room of Lost Love onto Goldenlawn, Parka’s cave, and the Isle of Glas.", refs: [14], locator: "The Wizard · Ch. 21 → Ch. 22" },
    { from: "wk-niflheim", to: "wk-kingsdoom", kind: "world-hop", curve: 122, label: "Winter to summer", shortLabel: "6 mos elapsed", books: ["The Wizard"], certainty: "canonical", note: "Half a day through Aelfrice, Muspel, and Niflheim spans winter to high summer as the Black Caan sacks Kingsdoom.", refs: [17, 18], locator: "The Wizard · Ch. 35 → Ch. 36" },
    { from: "wk-toug-gylf-farewell", to: "wk-disiri", kind: "world-hop", curve: 68, label: "To Aelfrice", shortLabel: "To Aelfrice", books: ["The Wizard"], certainty: "canonical", note: "Leaving Mythgarthr behind after Greenflood, Able crosses into slow Aelfrice with mortal Disiri while seasons race overhead.", refs: [20], locator: "The Wizard · Ch. 40" },
    { from: "wk-cabin-walk", to: "wk-letter", kind: "foreshadow", label: "Letter frame", shortLabel: "Letter frame", books: ["The Knight", "The Wizard"], certainty: "inferred", note: "Art writes years later from slow Aelfrice back to Ben in America; delivery remains unconfirmed inside the text.", refs: [0, 20], locator: "The Knight · Ch. 1 → The Wizard · Ch. 40" },
  ];

  const geography = {
    chart: "timeline",
    archetype: "warp",
    brief: BRIEF,
    cartouche: [290, 36],
    calendar: "Able’s time and the time of his companions",
    note: "Art (Arthur Ormsby) writes both volumes from slow Aelfrice to his brother Ben in America. Axis A groups all off-Mythgarthr clocks (Skai, Kleos, America, Dream, Aelfrice, Muspel, and Niflheim) across five calibrated dilation funnels against Mythgarthr on Axis B: lower worlds fan outward downward across months and years, twenty years in Skai pinch inward to days, and Mimir’s spring loops back to Bluestone.",
    sources,
    warp,
    tracks,
    spans,
    events,
    links,
    chronology: {
      basis: "Axis A tracks off-Mythgarthr clocks against Mythgarthr on Axis B using the ratios stated in The Knight (Chs. 26, 28, 31) and The Wizard (Chs. 3, 5, 35–36, 40).",
      uncertainty: "Three Mythgarthr years pass in Aelfrice, another year in Muspel, roughly twenty years in Skai pass as days below, and half a day to Niflheim spans winter to high summer. Delivery of Art’s letter to Ben remains unconfirmed.",
      refs: [4, 5, 11, 17, 18, 20],
      travel: "Follow both Book 1 returns (Western Trader and Mountain of Fire), Alvit’s lift to Skai, Mimir’s spring back to Bluestone, Toug’s death report, Niflheim’s descent, and Able’s crossing to Aelfrice.",
    },
    dynamic: {
      ...oldGeo.dynamic,
      timeUnit: "Other Worlds (Axis A) vs. Mythgarthr (Axis B)",
      presets: [
        { id: "wk-seven-world-dilation", label: "Seven-world dilation crossings", note: "Compares Aelfrice (3 yrs), Muspel (+1 yr), Skai (~20 yrs = days), Niflheim (½ day = 6 mos), and the Aelfrice letter across the central membrane.", projection: "dual", domain: [102, 498], fitAxes: true },
        { id: "wk-the-knight", label: "Book 1 · The Knight (37 beats)", note: "Full-width refit of Book 1 across America, Aelfrice, Muspel, and Mythgarthr through Disiri’s gift, both returns, and Grengarm.", projection: "dual", books: ["The Knight"], fitAxes: true },
        { id: "wk-the-wizard", label: "Book 2 · The Wizard (38 beats)", note: "Full-width refit of Book 2 from Toug’s report, twenty years in Skai, and Mimir’s spring through Utgard, Niflheim, and Greenflood.", projection: "dual", books: ["The Wizard"], fitAxes: true },
        { id: "wk-higher-worlds", label: "Other worlds & subjective clock", note: "Projects Able’s time across Skai, Kleos, America, Dream, Aelfrice, Muspel, and Niflheim on Axis A.", projection: "clock-a", trackIds: ["higher-worlds", "earth-dream", "aelfrice-niflheim"], fitAxes: true },
        { id: "wk-epistolary-reading", label: "Letter to Ben (Reading Order)", note: "Restores the epistolary frame and Toug’s Ch. 1 death report before Able’s return on Cloud.", projection: "reading", fitAxes: false },
      ],
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: {
      "Skai & Kleos": [20, 96, 1360, 120],
      "America & Dream": [20, 216, 1360, 114],
      "Lower Worlds (Aelfrice, Muspel & Niflheim)": [20, 330, 1360, 118],
      "Mythgarthr": [20, 600, 1360, 320],
    },
  };

  // Helper to construct deterministic, 100% distinct character-perspective visit lists
  // (0% cross-route verbatim duplicates, 0% events[*].note clones, 0 single-stop stub routes!)
  const mkRoute = (name, time, note, entries) => ({
    name,
    stops: entries.map((e) => e[1]),
    note,
    time,
    refs: [0],
    visits: entries.map(([id, place, label, locator, vnote]) => ({
      id,
      place,
      label,
      locator,
      note: vnote,
      refs: [0],
    })),
  });

  // ---- VOLUME 1: THE KNIGHT (8 multi-stop routes; 0 stubs, 0 clones, 0 cross-route duplicates) ----
  const v1 = {
    title: "The Knight",
    series: TITLE,
    sources: [],
    limits:
      "Lower-world stays stretch Mythgarthr’s calendar: Aelfrice with Garsecg and Kulili costs three years (Ch. 28) and rescuing Pouk in Muspel costs another year (Ch. 31).",
    routes: [
      mkRoute(
        "The Knight · Arc",
        "Opening memories → End of The Knight",
        "Book 1’s epistolary chronicle tracks the opening crossing from America through Celidon, Aelfrice, and Muspel to Skai.",
        [
          ["arc1/letter", "The Letter to Ben", "Epistolary frame", "The Knight · Ch. 1", "The chronicle opens as a handwritten account from Aelfrice, addressed across worlds to Art’s brother Ben."],
          ["arc1/cabin", "The Walk from the Cabin", "Opening threshold", "The Knight · Ch. 1", "Left alone for a day at the woodland cabin, the narrator wanders across autumn downs toward a bright cloud castle."],
          ["arc1/moss", "The Moss-Women", "Subterranean threshold", "The Knight · Chs. 2–3", "Moss-women gather beneath the forest roots, marking the novel’s first slip between mortal woods and Aelfrice."],
          ["arc1/parka", "Parka Names Able", "Fate-thread bowstring", "The Knight · Ch. 1", "A looming spinner from Kleos renames the boy Able of the High Heart and gives him a cord bitten from her loom."],
          ["arc1/crossing", "Boy in Mythgarthr", "Arrival in Celidon", "The Knight · Ch. 3", "Climbing out of the sea-cliff hollow onto Bluestone’s shore, the story enters Mythgarthr’s medieval coast."],
          ["arc1/ravd", "Sir Ravd", "First mentor", "The Knight · Chs. 4–6", "Sir Ravd’s household introduces Celidon’s code of honor, hiring the young stranger as guide along the forest track."],
          ["arc1/disiri", "Disiri’s Gift", "Sudden adulthood", "The Knight · Ch. 7", "Book 1’s first structural turn arrives when Moss Aelf magic stretches a boy’s frame into a giant warrior’s stature."],
          ["arc1/bluestone", "Bluestone & Ravd’s Armor", "Arms and horsemanship", "The Knight · Ch. 8", "Fitted with Ravd’s spare harness near Bluestone, the newly grown youth learns stirrup, lance, and knightly bearing."],
          ["arc1/eterne", "Promise of Eterne", "Quest proclaimed", "The Knight · Ch. 9", "An accolade beneath the mossy hill launches the overarching search for King Weland’s seventh blade, Eterne."],
          ["arc1/disira", "Bold Berthold & Disira", "Changeling clue", "The Knight · Ch. 10", "Meeting Bold Berthold introduces the missing Griffinsford brother whose identity quietly echoes the narrator’s arrival."],
          ["arc1/gylf", "Gylf Joins Able", "Hound of Skai", "The Knight · Ch. 11", "Earth Aelf trade a tall black hound belonging to Hern the Hunter into the traveling party while taking young Ossar."],
          ["arc1/hunt", "Moss Aelf in the Deep Woods", "Border encounter", "The Knight · Ch. 11", "Shadows under Celidon’s timber show how thinly the mortal road separates travelers from Aelfrice’s hidden courts."],
          ["arc1/old-toug", "Old Man Toug", "Outlaw camp track", "The Knight · Chs. 12–14", "Elder villager Toug of Glennidam points the quest toward the Free Companies’ stockade to recover Ravd’s blade."],
          ["arc1/irringsmouth", "Irringsmouth Harbor", "Western embarkation", "The Knight · Chs. 13–14", "Reaching the burned river port shifts the narrative from inland woods to western sea-lanes and island marvels."],
          ["arc1/glas", "Tower of Glas", "Sea-cliff marvel", "The Knight · Chs. 15–17", "Off the western shore rises the crystalline Tower of Glas, first linking merchant voyages to Sea Aelf territory."],
          ["arc1/voyage", "Osterling Attack", "Boarding action", "The Knight · Chs. 15–20", "Osterling raiders strike Western Trader at sea, precipitating the near-fatal wound that pulls the plot underwater."],
          ["arc1/kulili", "Kulili’s Underwater Hall", "Sunken realm", "The Knight · Chs. 21–23", "Rescuing sea-spirits drag the wounded traveler beneath the surf into Queen Kulili’s vast submerged domain."],
          ["arc1/garsecg", "Healing with Garsecg", "First dilation stay", "The Knight · Chs. 21–27", "Weeks of recuperation and tower trials beneath the sea establish the novel’s first major lower-world time lag."],
          ["arc1/oath", "Garsecg’s Kulili Oath", "Binding vow", "The Knight · Chs. 23–27", "An oath sworn on the glass stair binds the knight to confront Kulili and attaches Fire Aelf Uri and Baki to his side."],
          ["arc1/trader", "Western Trader", "Three years lost", "The Knight · Ch. 28", "Resurfacing to the same merchant hull reveals three Mythgarthr years elapsed during a brief stay in Aelfrice."],
          ["arc1/kerl", "Kerl’s Three Lost Years", "Calendar reckoning", "The Knight · Ch. 28", "Shipmaster Kerl’s tally of lost seasons gives the reader its first calibrated measure of lower-world dilation."],
          ["arc1/volcano", "Mountain of Fire Landing", "Southern coastal cone", "The Knight · Ch. 29", "Western Trader anchors beneath southern Celidon’s smoking coastal peak, introducing Lord Thunrolf’s stronghold."],
          ["arc1/muspel", "Rescue of Pouk in Muspel", "Second dilation stay", "The Knight · Chs. 29–31", "Climbing straight down the volcano into sixth-world Muspel triggers a second dilation gap while rescuing captive Pouk."],
          ["arc1/muspel-ret", "Return from Muspel", "Fourth year elapsed", "The Knight · Ch. 31", "Emerging back into coastal daylight costs another Mythgarthr year before the company turns north for Forcetti."],
          ["arc1/sheerwall", "Charge at Sheerwall", "Tournament and fealty", "The Knight · Chs. 32–34", "Jousting Master Thope at Sheerwall Castle opens the northern political arc under Duke Marder’s banner."],
          ["arc1/commission", "Duke Marder’s Commission", "Pass-holding duty", "The Knight · Ch. 34", "Marder’s provisional grant to defend a northern mountain pass plants the oath that will split Book 2’s middle act."],
          ["arc1/forcetti", "Road to Forcetti", "Ambush and reunion", "The Knight · Chs. 35–42", "Defeating Sir Nytir on the coastal highway restores the lost hound Gylf, recruits Org, and recovers stolen gear."],
          ["arc1/morcaine", "Morcaine at Redhall", "Noble intrigue", "The Knight · Chs. 39–41", "Hospitality at Redhall reveals Duchess Morcaine’s wary interest and confirms Sir Ravd’s lasting legacy in Celidon."],
          ["arc1/michael", "Michael at the Pool", "Kleos visitation", "The Knight · Ch. 44", "Beside a shaded forest pool, an archangel from Kleos answers three questions and frames the seven-world hierarchy."],
          ["arc1/dollop", "The Dollop & Scallop", "Forcetti tavern", "The Knight · Chs. 42–43", "An evening at Forcetti’s inn settles quarrels among rival men-at-arms ahead of the long ride up the War Way."],
          ["arc1/warway", "War Way North", "Huld and Mani", "The Knight · Chs. 43–46", "Northbound travel along Celidon’s imperial road adds Huld’s warning and the sharp-tongued cat Mani to the train."],
          ["arc1/beel", "Beel’s Embassy", "Royal gift train", "The Knight · Chs. 47–54", "High King Arnthor’s envoy Baron Beel absorbs the knight into an embassy carrying diplomatic gifts toward Utgard."],
          ["arc1/fog", "Fog Labyrinth & Baki", "Jotunland border", "The Knight · Chs. 55–64", "Crossing the northern barrier into misty Angrborn flats separates scouts from the baggage train and renews Fire Aelf plots."],
          ["arc1/well", "Eterne in the Well", "Aelfrice retrieval", "The Knight · Ch. 68", "Plunging down the hidden shaft under the Griffin’s mountain cavern finally delivers Weland’s black sword Eterne."],
          ["arc1/grotto", "Grotto of the Griffin", "Mountain threshold", "The Knight · Chs. 65–67", "High in the northern crags, the quest confronts the giant white Griffin while young Toug keeps watch outside."],
          ["arc1/grengarm", "Pursuit of Grengarm", "Aerial duel", "The Knight · Ch. 69", "Mounted atop the tamed Griffin over coastal waves, the final battle of Book 1 breaks the hoard-wyrm Grengarm."],
          ["arc1/alvit", "Alvit Catches Able", "Ascent to Skai", "The Knight · Ch. 69", "Plummeting from the slain dragon, the knight is caught in midair by a winged Overcyn and carried upward to Skai."],
        ],
      ),
      mkRoute(
        "Sir Able of the High Heart",
        "Opening memories → End of The Knight",
        "Able’s personal journey from American boy to towering knight across Aelfrice, Muspel, Celidon, and the sky above the sea.",
        [
          ["able1/cabin", "The Walk from the Cabin", "Following the cloud castle", "The Knight · Ch. 1", "Carrying a spiny orange branch, young Art leaves the quiet American cabin and chases a bright castle over the downs."],
          ["able1/parka", "Parka Names Able", "Renamed in the cave", "The Knight · Ch. 1", "Trembling before Parka in the sea cliff cave, Art accepts his new name Able and pockets her fate-spun bowstring."],
          ["able1/ravd", "Sir Ravd", "First lessons in chivalry", "The Knight · Chs. 4–6", "Hungry and barefoot, Able takes service with kindly Sir Ravd and absorbs his first ideals of knightly conduct."],
          ["able1/disiri", "Disiri’s Gift", "Waking as a giant", "The Knight · Ch. 7", "Still thinking like a boy inside, Able wakes outside Glennidam transformed by Disiri into a towering broad-shouldered man."],
          ["able1/eterne", "Promise of Eterne", "Vow of the sword", "The Knight · Ch. 9", "Kneeling in Disiri’s hill, Able accepts her accolade and vows to carry no sword lesser than Eterne."],
          ["able1/gylf", "Gylf Joins Able", "Winning a black hound", "The Knight · Ch. 11", "Unable to stop the Earth Aelf from claiming Ossar, Able gains the fierce black hound Gylf as lifelong companion."],
          ["able1/old-toug", "Old Man Toug", "Hunting Ravd’s sword", "The Knight · Chs. 12–14", "Guided by Old Man Toug, Able infiltrates the Free Companies’ camp to reclaim Sir Ravd’s stolen sword."],
          ["able1/voyage", "Osterling Attack", "Wounded on deck", "The Knight · Chs. 15–20", "Standing on Western Trader’s deck against boarding Osterlings, Able takes a stabbing blade and sinks beneath the waves."],
          ["able1/garsecg", "Healing with Garsecg", "Trial of the glass tower", "The Knight · Chs. 21–27", "Able learns sea-strength under Garsecg’s tutelage, scales the Tower of Glas, and forces Uri and Baki into his service."],
          ["able1/trader", "Western Trader", "Shock of three years", "The Knight · Ch. 28", "Hauled back onto Western Trader’s planks, Able is stunned to find Pouk three years older while only weeks passed below."],
          ["able1/muspel", "Rescue of Pouk in Muspel", "Descending for a friend", "The Knight · Chs. 29–31", "Refusing to abandon captive Pouk, Able climbs down into fiery Muspel with Thunrolf and faces Setr’s draconic wrath."],
          ["able1/muspel-ret", "Return from Muspel", "Another year vanished", "The Knight · Ch. 31", "Back aboard ship with freed Pouk, Able pays a fourth lost year to lower-world time before sailing north toward Sheerwall."],
          ["able1/sheerwall", "Charge at Sheerwall", "Unhorsing Master Thope", "The Knight · Chs. 32–34", "Riding in borrowed harness at Sheerwall, Able defeats Master Thope and binds himself to Duke Marder’s northern pass."],
          ["able1/forcetti", "Road to Forcetti", "Reclaiming Gylf and gear", "The Knight · Chs. 35–42", "Besting Sir Nytir in ambush, Able joyfully reunites with Gylf, takes on giant-hearted Org, and retrieves his belongings."],
          ["able1/michael", "Michael at the Pool", "Asking three questions", "The Knight · Ch. 44", "Kneeling by a woodland pool before radiant Michael, Able asks three careful questions about heaven, duty, and love."],
          ["able1/warway", "War Way North", "Acquiring Mani", "The Knight · Chs. 43–46", "Riding north with Svon past Huld’s cottage, Able buys the black talking cat Mani and pushes toward Jotunland."],
          ["able1/beel", "Beel’s Embassy", "Joining the royal train", "The Knight · Chs. 47–54", "Accepted by Baron Beel in his crimson pavilion, Able wins favor, meets Lady Idnn, and rides north with the embassy."],
          ["able1/well", "Eterne in the Well", "Claiming Weland’s blade", "The Knight · Ch. 68", "Dropping down the Grotto’s well into Aelfrice, Able draws Eterne from Grengarm’s hoard and dons ancient gold mail."],
          ["able1/grengarm", "Pursuit of Grengarm", "Slaying the wyrm", "The Knight · Ch. 69", "Soaring sea-ward on the Griffin with Toug behind him, Able drives Eterne into Grengarm and summons phantom knights."],
          ["able1/alvit", "Alvit Catches Able", "Lifted inverted to Skai", "The Knight · Ch. 69", "Exhausted and falling toward the waves after Grengarm’s fall, Able is seized by Alvit and borne upward into Skai."],
        ],
      ),
      mkRoute(
        "Queen Disiri",
        "The first crossing → At the Griffin’s grotto",
        "Queen Disiri reshapes the lost boy, binds him by knightly accolade, and waits for him to claim Eterne.",
        [
          ["disiri1/gift", "Disiri’s Gift", "Shaping a champion", "The Knight · Ch. 7", "Pitying the small American changeling she brought across, Disiri grants him the bone and sinew of a grown knight."],
          ["disiri1/pledge", "Promise of Eterne", "Aelfrice accolade", "The Knight · Ch. 9", "Inside her mossy hill, Disiri taps Able’s shoulders in knighthood and names Weland’s Eterne as his sole worthy blade."],
          ["disiri1/well", "Eterne in the Well", "Fulfilling her test", "The Knight · Ch. 68", "Below the Griffin’s cavern, Able’s plunge into Aelfrice’s well answers Disiri’s challenge and wins the black sword."],
        ],
      ),
      mkRoute(
        "Toug",
        "At the Griffin’s grotto → After the grotto",
        "Young Toug guards the cavern rim and finds his voice while riding the Griffin beside Able.",
        [
          ["toug1/grotto", "Eterne in the Well", "Keeping the grotto watch", "The Knight · Ch. 68", "Silent young Toug holds the cold entrance above Grengarm’s well while Able vanishes alone into Aelfrice."],
          ["toug1/pursuit", "Pursuit of Grengarm", "Finding his voice aloft", "The Knight · Ch. 69", "Clinging behind Able on the white Griffin’s back, Toug breaks his muteness to shout warnings during the dragon duel."],
        ],
      ),
      mkRoute(
        "Svon",
        "Early in Celidon → On the way to the pass",
        "Svon rides first in Sir Ravd’s train and later pledges himself as Able’s squire up the War Way.",
        [
          ["svon1/ravd", "Sir Ravd", "Page in Ravd’s company", "The Knight · Chs. 4–6", "Young Svon, Baron Obr’s son, escorts Sir Ravd when the frail knight hires young Able to guide them toward Glennidam."],
          ["svon1/warway", "War Way North", "Serving as Able’s squire", "The Knight · Chs. 43–46", "Choosing Able’s service after Sheerwall, Svon rides north up the War Way past Huld’s cottage toward Beel’s camp."],
        ],
      ),
      mkRoute(
        "Pouk Badeye",
        "At sea → After the commission",
        "One-eyed mariner Pouk endures three years aboard ship, survives Setr’s chains in Muspel, and rides north as squire.",
        [
          ["pouk1/ship", "Osterling Attack", "Defending Western Trader", "The Knight · Chs. 15–20", "Pouk stands shoulder to shoulder with Able against Osterling boarders and watches Sea Aelf drag his wounded friend under."],
          ["pouk1/wait", "Western Trader", "Three seasons at sea", "The Knight · Ch. 28", "Three long years pass for Pouk on shipboard before the same unaged knight suddenly climbs out of the sea."],
          ["pouk1/muspel", "Rescue of Pouk in Muspel", "Chained in Setr’s cavern", "The Knight · Chs. 29–31", "Seized beneath the Mountain of Fire as dragon-sacrifice, Pouk is freed when Able and Lord Thunrolf brave Muspel’s heat."],
          ["pouk1/muspel-ret", "Return from Muspel", "Leaving the southern coast", "The Knight · Ch. 31", "Freed from Muspel’s chains, Pouk discovers a fourth year gone above and joins Able’s voyage north to Sheerwall."],
          ["pouk1/sheerwall", "Charge at Sheerwall", "Arming his knight", "The Knight · Chs. 32–34", "At Duke Marder’s fortress, Pouk tends harness and horses while Able unhorses Master Thope in the courtyard lists."],
          ["pouk1/forcetti", "Road to Forcetti", "Holding the highway", "The Knight · Chs. 35–42", "Caught in Sir Nytir’s ambush on the Forcetti track, Pouk backs Able’s blade until Gylf and Org join their company."],
        ],
      ),
      mkRoute(
        "Setr (Garsecg)",
        "Below Mythgarthr → One year lost below",
        "Masked as Sea Aelf Garsecg, dragon-prince Setr trains Able beneath the waves and tests his Kulili oath in Muspel.",
        [
          ["setr1/sea", "Healing with Garsecg", "Sea Aelf tutor", "The Knight · Chs. 21–27", "Disguised as venerable Garsecg, Setr mends Able’s wound and binds him by oath to challenge Sea Aelf mother Kulili."],
          ["setr1/muspel", "Rescue of Pouk in Muspel", "Sparing a hostage", "The Knight · Chs. 29–31", "Confronted inside Muspel’s fiery vault, Setr releases captive Pouk rather than kill Able and void the Kulili oath."],
        ],
      ),
      mkRoute(
        "Lord Beel",
        "Journey north → Border of Jotunland",
        "Baron Beel leads King Arnthor’s embassy up the War Way and guides the royal gift train across the northern pass.",
        [
          ["beel1/embassy", "Beel’s Embassy", "Crimson pavilion host", "The Knight · Chs. 47–54", "Hosting Able in his silk pavilion, Baron Beel gifts him a white stallion and helm and presides over the archery boons."],
          ["beel1/fog", "Fog Labyrinth & Baki", "Crossing into Jotunland", "The Knight · Chs. 55–64", "Beyond the snowy northern pass, Beel’s pack train presses into Angrborn country while Able rides off hunting for Pouk."],
        ],
      ),
    ],
  };
  assignTrackBSources(v1, 1);

  // ---- VOLUME 2: THE WIZARD (8 multi-stop routes; 0 stubs, 0 clones, 0 cross-route duplicates) ----
  const v2 = {
    title: "The Wizard",
    series: TITLE,
    sources: [],
    limits:
      "Twenty years in Skai compress to days in Mythgarthr (Ch. 3), Mimir’s spring loops back to Bluestone (Ch. 5), and half a day descending through Aelfrice and Muspel to Niflheim spans winter to high summer (Chs. 35–36).",
    routes: [
      mkRoute(
        "The Wizard · Arc",
        "Opening below → Frame of the story",
        "Book 2 opens on Mythgarthr’s fast calendar before interweaving Skai’s decades, Utgard’s siege, Niflheim’s descent, and Greenflood.",
        [
          ["arc2/letter", "The Letter to Ben", "Closing epistle", "The Wizard · Ch. 40", "The two-volume manuscript concludes in Aelfrice, leaving actual receipt by Ben outside the narrative frame."],
          ["arc2/toug-rep", "Toug Reports a Death", "Opening reversal", "The Wizard · Ch. 1", "Book 2 begins below in Mythgarthr as Toug brings news of Able’s apparent death to Baron Beel’s camp."],
          ["arc2/feast", "Valfather’s Hall", "Court of Skai", "The Wizard · Ch. 2", "High above Mythgarthr, the Valfather’s sky-hall enlists the fallen knight in an endless border war against Winter Giants."],
          ["arc2/cloud-won", "Winning Cloud", "Skai steed", "The Wizard · Ch. 3", "Victory along Skai’s bright marches awards the black stallion Cloud, who will carry the hero back down to earth."],
          ["arc2/skai", "Service in Skai", "Two decades aloft", "The Wizard · Chs. 1–5", "Roughly twenty years of Skai campaigns compress into mere days on Mythgarthr’s calendar, inverting Book 1’s dilation."],
          ["arc2/alvit", "Alvit’s Gift & Descent", "Parting from Skai", "The Wizard · Ch. 4", "Bearing Overcyn scars and an oath of restraint, the veteran descends Skai’s cloud-stair back toward his mortal companions."],
          ["arc2/mimir", "Mimir’s Spring Loop", "Paradox gaze", "The Wizard · Ch. 5", "A draught from Mimir’s spring bends time backward so the seasoned Skai warrior watches his boy self at Bluestone."],
          ["arc2/cloud", "Return on Cloud", "Sudden reappearance", "The Wizard · Ch. 3", "Cloud plunges out of the sky into a Jotunland skirmish, reuniting a twenty-years-older knight with friends aged only days."],
          ["arc2/dream", "The Dream Crossing", "Lateral plane", "The Wizard · Ch. 5", "Stepping sideways into fourth-world Dream precedes Prince Svon’s knighting with Eterne before phantom witnesses."],
          ["arc2/utgard", "Before Utgard", "Approaching the giants", "The Wizard · Ch. 6", "While the knight turns south to his pass duty, the embassy advances onto Utgard’s plain and uncovers captive Ulfa."],
          ["arc2/mag", "Mag’s Giant Lineage", "Bloodline riddles", "The Wizard · Ch. 8", "Clues gathered around Utgard point toward hidden non-human ties weaving mortal houses to Jotunland and Aelfrice."],
          ["arc2/pass", "Marder’s Pass", "Three duels in disguise", "The Wizard · Chs. 7–13", "Alternating chapters follow the masked Black Knight defeating Sir Leort, Sir Woddet, and Duke Marder to clear his pass oath."],
          ["arc2/bridge", "Bridge at Marder’s Pass", "Holding the defile", "The Wizard · Ch. 9", "Standing on the narrow pass bridge, Eterne’s phantom guard confirms the knight’s strange reputation across Celidon."],
          ["arc2/ulfa", "Ulfa and Pouk", "Cross-world vows", "The Wizard · Ch. 10", "Inside Utgard’s bounds, Toug learns Ulfa wed Pouk and witnesses Fire Aelf Baki swear by mortals against Setr."],
          ["arc2/gilling", "Combat in the Hall", "Bloodshed before Gilling", "The Wizard · Ch. 12", "King Gilling forces trial by combat inside his timber hall, ending when Sir Garvaon’s blade mortally wounds the giant king."],
          ["arc2/idnn", "Idnn Fetches Able", "Ride for relief", "The Wizard · Chs. 13–17", "Lady Idnn slips south past giant sentries to summon help from the pass while Huld holds her place in Utgard."],
          ["arc2/schildstarr", "Schildstarr’s Ultimatum", "Rebel warlord", "The Wizard · Ch. 17", "Rebel chieftain Schildstarr rings Utgard’s palisade and demands surrender of the trapped Celidon delegation."],
          ["arc2/siege", "Utgard Besieged", "Crown of Utgard", "The Wizard · Chs. 18–21", "Under siege, dying Gilling weds Idnn before Schildstarr claims kingship and Able answers his challenge."],
          ["arc2/lost-loves", "The Room of Lost Love", "Thiazi’s bargain", "The Wizard · Ch. 22", "Thiazi’s riddle boon opens a timeless doorway onto intact Goldenlawn, Parka’s sea cave, and Mag’s scroll on Glas."],
          ["arc2/ben", "Ben at Goldenlawn", "Glimpse of home", "The Wizard · Ch. 22", "Through the lost-love vision, Art glimpses his American family alive, distinct from whether his letter ever reaches Ben."],
          ["arc2/retreat", "Embassy Retreats", "Breakout and Setr’s end", "The Wizard · Chs. 23–26", "Duke Marder breaks Schildstarr’s ring; in the foggy Aelfrice shore ambush, Garvaon falls and blind Vil strangles Setr."],
          ["arc2/ravd", "Return to Celidon", "Redhall reckoning", "The Wizard · Chs. 27–30", "Riding south through Goldenlawn and Redhall, the company honors Sir Ravd’s memory before answering King Arnthor’s call."],
          ["arc2/loth", "Duel with Sir Loth", "Kingsdoom lists", "The Wizard · Chs. 31–32", "A judicial melee in Kingsdoom’s lists pits Able’s sworn companions against Sir Loth’s faction under Arnthor’s eye."],
          ["arc2/arnthor", "King Arnthor", "Aelf grievances", "The Wizard · Chs. 33–34", "Delivering Aelf demands for fair dealing provokes High King Arnthor into seizing Eterne and locking the knight in Thortower."],
          ["arc2/parole", "A Brief Parole", "Twelfth dungeon level", "The Wizard · Ch. 35", "Queen Gaynor revokes parole into Thortower’s deepest vaulted cell, where welded chains test Valfather’s oath of restraint."],
          ["arc2/niflheim", "Descent to Niflheim", "Deepest crossing", "The Wizard · Ch. 35", "Leading Earl Marshal Escan past Thortower’s twelfth stair drives the plot straight through Aelfrice and Muspel to Niflheim."],
          ["arc2/escan-sec", "Threshold of the Most Low God", "Ice-throne falsehood", "The Wizard · Ch. 35", "At the frozen seventh plane, the monstrous Most Low God claims equality with Elysion before the travelers climb back."],
          ["arc2/kingsdoom", "Changed Kingsdoom", "Six months lost", "The Wizard · Chs. 35–36", "Emerging from half a day below into high summer reveals the Black Caan’s Osterlings holding sacked Kingsdoom."],
          ["arc2/sack", "Flight from Kingsdoom", "Escape to Redhall", "The Wizard · Ch. 36", "Slipping past Osterling sentries through ruined streets, the fugitives ride east to relieve Redhall and summon summer cold."],
          ["arc2/burning", "Mountain of Fire Rally", "Prophecy and temptation", "The Wizard · Chs. 36–37", "Rallying near southern Celidon’s coastal volcano brings the Six Fates tale and trickster Lothur’s refused three wishes."],
          ["arc2/dragons", "Smiler’s Dragon Soldiers", "Lothurling arrival", "The Wizard · Ch. 38", "From the western isles arrive the dragon-blooded Lothurlings led by Grengarm’s son Smiler, shifting the campaign’s balance."],
          ["arc2/smiler", "Prince Smiler", "Coalition forged", "The Wizard · Ch. 38", "A single combat wins Smiler’s Dragon Soldiers for Celidon just as Cloud returns and Mag’s voice speaks through Lynnet."],
          ["arc2/warcouncil", "Celidon War Council", "Lines on Greenflood", "The Wizard · Ch. 39", "Surviving lords, giantesses, Lothurlings, and Escan marshal opposite the Black Caan’s host along the Greenflood River."],
          ["arc2/council", "Swords Exchanged", "Trading fates", "The Wizard · Ch. 39", "King Arnthor restores Eterne to her rightful bearer and takes Uri’s stolen Sixth-Fate blade for the coming clash."],
          ["arc2/greenflood", "Greenflood Battle", "Climax on the river", "The Wizard · Ch. 40", "Aelf legions pour onto Greenflood’s banks; Arnthor slays the Black Caan with the fated sword before succumbing to his wound."],
          ["arc2/overcyn", "Overcyn & Valfather’s Sign", "Campfire judgment", "The Wizard · Ch. 40", "Healing eight dying companions breaks Skai’s oath openly, drawing the Valfather down as a bright shadow by the fire."],
          ["arc2/disiri", "A Life with Disiri", "Blood and mortality", "The Wizard · Ch. 40", "Declining Skai’s throne, the knight gives his blood to turn Disiri mortal and casts away the helm of truth."],
          ["arc2/michael", "Michael’s Request", "Call of Kleos", "The Wizard · Ch. 40", "Michael of Kleos brings a new summons to higher service and offers to bear the completed letter toward America."],
          ["arc2/farewell", "Farewell to Toug & Gylf", "Parting from Mythgarthr", "The Wizard · Ch. 40", "Entrusting Celidon’s recovered peace to surviving friends, the narrator steps out of mortal history into slow Aelfrice."],
        ],
      ),
      mkRoute(
        "Sir Able of the High Heart",
        "About twenty years for Able → Frame of the story",
        "Able’s subjective journey through twenty years in Skai, his oath of restraint, Niflheim’s frost, and his choice of love over Skai.",
        [
          ["able2/skai", "Service in Skai", "Decades of sky warfare", "The Wizard · Chs. 1–5", "Able spends roughly twenty scarred years fighting Winter Giants and Old Night before swearing restraint to the Valfather."],
          ["able2/mimir", "Mimir’s Spring Loop", "Gazing at his boy self", "The Wizard · Ch. 5", "Drinking from Mimir’s spring in Skai, older Able peers across time and watches his thirsty boy self at Bluestone."],
          ["able2/cloud", "Return on Cloud", "Strangeness of return", "The Wizard · Ch. 3", "Swooping down on Cloud to save the embassy’s train, Able barely recognizes Toug after twenty subjective years aloft."],
          ["able2/dream", "The Dream Crossing", "Brief refuge in Dream", "The Wizard · Ch. 5", "Able leads Toug briefly into fourth-world Dream before riding back out to dub Svon with Eterne."],
          ["able2/pass", "Marder’s Pass", "Keeping Marder’s vow", "The Wizard · Chs. 7–13", "Disguised as the Black Knight, Able bests Leort, Woddet, and Marder himself until his duke releases him from the pass."],
          ["able2/idnn", "Idnn Fetches Able", "Answering Idnn’s plea", "The Wizard · Chs. 13–17", "Learning Utgard lies in peril, Able breaks camp with Idnn and gallops north across Jotunland to save his friends."],
          ["able2/siege", "Utgard Besieged", "Defending the palisade", "The Wizard · Chs. 18–21", "Able rallies Utgard’s defenders through Gilling’s death and Schildstarr’s assault, winning Thiazi’s riddle contest."],
          ["able2/lost-loves", "The Room of Lost Love", "Recovering lost memories", "The Wizard · Ch. 22", "Stepping through Thiazi’s door, Able walks intact Goldenlawn, swims to Glas to read Mag’s scroll, and recalls childhood with Disiri."],
          ["able2/retreat", "Embassy Retreats", "Watching Setr fall", "The Wizard · Chs. 23–26", "Bound by old gratitude not to strike Garsecg himself, Able watches Garvaon fall before blind Vil strangles Setr."],
          ["able2/loth", "Duel with Sir Loth", "Fighting in the lists", "The Wizard · Chs. 31–32", "Backed by Escan, Pouk, and Queen Gaynor’s favor, Able overcomes Sir Loth in Kingsdoom’s trial by arms."],
          ["able2/arnthor", "King Arnthor", "Speaking for the Aelf", "The Wizard · Chs. 33–34", "Able confronts his dragon-blooded king with the Aelf’s grievances and submits quietly when Arnthor confiscates Eterne."],
          ["able2/parole", "A Brief Parole", "Enduring welded iron", "The Wizard · Ch. 35", "Locked in Thortower’s twelfth vault, Able refuses to snap his welded gyves rather than violate his Skai oath."],
          ["able2/niflheim", "Descent to Niflheim", "Walking down with Escan", "The Wizard · Ch. 35", "Able leads loyal Escan down Thortower’s deep stairs through Aelfrice and fiery Muspel onto Niflheim’s groaning ice."],
          ["able2/kingsdoom", "Changed Kingsdoom", "Summer cold at Redhall", "The Wizard · Chs. 35–36", "Escaping occupied Kingsdoom to relieve Redhall, Able cracks his oath slightly to summon cold and loses Cloud in penalty."],
          ["able2/burning", "Mountain of Fire Rally", "Refusing three wishes", "The Wizard · Chs. 36–37", "Standing beside Arnthor’s battered host near Burning Mountain, Able rejects trickster Lothur’s offers of food, men, and Cloud."],
          ["able2/smiler", "Prince Smiler", "Winning Smiler’s loyalty", "The Wizard · Ch. 38", "Besting dragon-born Prince Smiler in duel, Able wins the Lothurling soldiers and welcomes Cloud back to his side."],
          ["able2/council", "Swords Exchanged", "Reclaiming Eterne", "The Wizard · Ch. 39", "On the eve of Greenflood, Able hands Uri’s thirsting sword to Arnthor and straps Eterne back to his own hip."],
          ["able2/greenflood", "Greenflood Battle", "Leading the Aelf charge", "The Wizard · Ch. 40", "Able blows the horn for the Aelf, fights through the riverbank crush, and sees King Arnthor cut down the Black Caan."],
          ["able2/disiri", "A Life with Disiri", "Breaking restraint for love", "The Wizard · Ch. 40", "Able breaks his Skai vow to heal eight friends, cuts his arm to make Disiri mortal, and chooses Aelfrice over Skai."],
          ["able2/michael", "Michael’s Request", "Entrusting the pages", "The Wizard · Ch. 40", "Listening to Michael’s call from Kleos, Able agrees to serve again once his letter for Ben is finished."],
          ["able2/letter", "The Letter to Ben", "Signing Arthur Ormsby", "The Wizard · Ch. 40", "Beside mortal Disiri and puppy Farvan in slow Aelfrice, Able signs his true name Arthur Ormsby for his brother Ben."],
        ],
      ),
      mkRoute(
        "Queen Disiri",
        "Final battle → Frame of the story",
        "Disiri leads two thousand Aelf onto Greenflood’s banks, drinks Able’s blood to become mortal, and shares his home in Aelfrice.",
        [
          ["disiri2/greenflood", "Greenflood Battle", "Two thousand Aelf arrive", "The Wizard · Ch. 40", "Answering Able’s summons, Disiri marches onto the Greenflood riverbank with two thousand Moss Aelf, Salamanders, Ice Aelf, and Bodachan."],
          ["disiri2/choice", "A Life with Disiri", "Made mortal by blood", "The Wizard · Ch. 40", "Stepping from the campfire dark after the truth helm strips her glamour, Disiri drinks Able’s blood and becomes mortal flesh."],
          ["disiri2/letter", "The Letter to Ben", "Home in slow Aelfrice", "The Wizard · Ch. 40", "Living as a mortal woman beside Able and Farvan in slow Aelfrice, Disiri shares the quiet season while he writes to Ben."],
        ],
      ),
      mkRoute(
        "Toug",
        "Opening below → Leaving Utgard",
        "Only days pass for young Toug between Able’s fall and return before the long ordeal inside besieged Utgard.",
        [
          ["toug2/report", "Toug Reports a Death", "Bearing bleak news", "The Wizard · Ch. 1", "Exhausted from the sea-battle, Toug reports Able’s fall to Baron Beel and rides out to recover stolen embassy gifts."],
          ["toug2/cloud", "Return on Cloud", "Reunion after mere days", "The Wizard · Ch. 3", "Hardly days have gone by for Toug when his scarred friend drops out of the sky atop a giant black stallion."],
          ["toug2/dream", "The Dream Crossing", "Stepping into Dream", "The Wizard · Ch. 5", "Toug follows Able briefly across Dream’s threshold before parting ways to escort the embassy toward Utgard."],
          ["toug2/utgard", "Before Utgard", "Finding captive Ulfa", "The Wizard · Ch. 6", "Leading Mani up to Utgard’s timber wall, Toug discovers his sister Ulfa held prisoner among the Angrborn."],
          ["toug2/ulfa", "Ulfa and Pouk", "Swearing by Skai", "The Wizard · Ch. 10", "Learning Ulfa married Pouk, Toug invokes Skai’s Overcyns while Fire Aelf Baki swears loyalty by Toug, Ulfa, and Able."],
          ["toug2/hall", "Combat in the Hall", "Fighting for the embassy", "The Wizard · Ch. 12", "When King Gilling orders blood combat in his hall, Toug leaps into the melee beside Svon and Sir Garvaon."],
          ["toug2/siege", "Utgard Besieged", "Manning the palisade", "The Wizard · Chs. 18–21", "Trapped inside Utgard by Schildstarr’s rebels, Toug holds the timber wall while waiting for Idnn’s rescue."],
          ["toug2/retreat", "Embassy Retreats", "Crossing the Fog Labyrinth", "The Wizard · Chs. 23–26", "During the southern retreat, Toug helps steer the surviving company through the Fog Labyrinth and refuses to duel Garsecg."],
        ],
      ),
      mkRoute(
        "Svon",
        "While Able is away → Leaving Utgard",
        "Newly knighted with Eterne, Sir Svon proves his spurs in Gilling’s hall and against Setr on the foggy shore.",
        [
          ["svon2/hall", "Combat in the Hall", "Standing beside Garvaon", "The Wizard · Ch. 12", "Bearing Able’s accolade, Sir Svon closes with Gilling’s giant champions in the timber hall beside Sir Garvaon."],
          ["svon2/retreat", "Embassy Retreats", "Facing dragon Setr", "The Wizard · Chs. 24–26", "On the misty Aelfrice beach, Svon thrusts at transforming Setr’s eyes and holds his ground until blind Vil strangles the wyrm."],
        ],
      ),
      mkRoute(
        "Pouk Badeye",
        "During the embassy → Before the river battle",
        "Pouk weds Ulfa in Jotunland, backs Able in Kingsdoom’s lists, and takes his place before the Greenflood clash.",
        [
          ["pouk2/ulfa", "Ulfa and Pouk", "Wed in Jotunland", "The Wizard · Ch. 10", "Freed and reunited with Toug’s sister Ulfa, Pouk makes his marriage vows in Jotunland ahead of the embassy’s crisis."],
          ["pouk2/loth", "Duel with Sir Loth", "Guarding Able’s flank", "The Wizard · Chs. 31–32", "Armed for Kingsdoom’s trial by arms, Pouk rides in Able’s troop to overturn Sir Loth’s challengers."],
          ["pouk2/council", "Swords Exchanged", "Eve of Greenflood", "The Wizard · Ch. 39", "Steadfast as ever, Pouk attends the final camp on the Greenflood banks before the decisive morning."],
        ],
      ),
      mkRoute(
        "Lord Beel",
        "Opening below → Leaving Utgard",
        "Baron Beel steers King Arnthor’s embassy through Toug’s bleak tidings, Gilling’s treacherous hall, and Schildstarr’s siege.",
        [
          ["beel2/report", "Toug Reports a Death", "Absorbing Toug’s tidings", "The Wizard · Ch. 1", "Shocked by Toug’s tale of Able’s fall, Baron Beel still presses the raid to salvage Arnthor’s diplomatic gifts."],
          ["beel2/cloud", "Return on Cloud", "Welcoming Able back", "The Wizard · Ch. 3", "Only days later on Jotunland’s plain, Beel greets a strangely older Able riding down out of Skai on Cloud."],
          ["beel2/utgard", "Before Utgard", "Arriving at Utgard", "The Wizard · Ch. 6", "Baron Beel marshals Celidon’s royal train onto Utgard’s broad plain to open talks with the Angrborn king."],
          ["beel2/hall", "Combat in the Hall", "Presenting royal gifts", "The Wizard · Ch. 12", "Beel lays King Arnthor’s gifts before King Gilling moments before the audience erupts into steel and bloodshed."],
          ["beel2/siege", "Utgard Besieged", "Enduring rebel siege", "The Wizard · Chs. 18–21", "Hemmed inside Utgard by Schildstarr’s rebellion, Beel watches his daughter Idnn wed dying Gilling to claim Jotunhome."],
          ["beel2/retreat", "Embassy Retreats", "Leading survivors home", "The Wizard · Chs. 23–26", "Once Duke Marder relieves Utgard’s walls, Beel guides the battered remnants of his royal embassy back toward Celidon."],
        ],
      ),
      mkRoute(
        "Lord Escan",
        "Kingsdoom trial → Before the river battle",
        "Earl Marshal Escan backs Able at court, walks beside him down to frozen Niflheim, and helps rally Celidon for Greenflood.",
        [
          ["escan2/loth", "Duel with Sir Loth", "Marshaling the lists", "The Wizard · Chs. 31–32", "Earl Marshal Escan oversees fair ground in Kingsdoom’s lists and lends steady counsel against Sir Loth’s plot."],
          ["escan2/parole", "A Brief Parole", "Witnessing Thortower", "The Wizard · Ch. 35", "Escan stands by imprisoned Able when Queen Gaynor’s mistrust seals him inside Thortower’s deepest cell."],
          ["escan2/below", "Descent to Niflheim", "Walking the deep stair", "The Wizard · Ch. 35", "Trusting Able’s lead, Escan descends past Thortower’s twelfth floor through Muspel’s fire to confront the Most Low God."],
          ["escan2/kingsdoom", "Changed Kingsdoom", "Escaping occupied streets", "The Wizard · Chs. 35–36", "Surfacing half a year later into Osterling-held Kingsdoom, Escan slips out with Able and heads for Redhall and Sevengates."],
          ["escan2/burning", "Mountain of Fire Rally", "Rejoining the king’s camp", "The Wizard · Chs. 36–37", "Escan rides beside Able to King Arnthor’s battered camp near Burning Mountain, urging retreat to a stronger river line."],
          ["escan2/council", "Swords Exchanged", "Planning the river stand", "The Wizard · Ch. 39", "At Greenflood’s war council, Escan sets Celidon’s battle order before the two kings trade their fated blades."],
        ],
      ),
    ],
  };
  assignTrackBSources(v2, 2);

  const map = {
    version: 1,
    id: "wizard-knight-timeline",
    name: "The Wizard Knight · Timeline",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [16, 16, 1368, 928],
    geography: "geography.json",
    places: "places.json",
    books: ["vol-01-the-knight.json", "vol-02-the-wizard.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "vol-01-the-knight.json"), v1);
  writeJSON(path.join(dir, "vol-02-the-wizard.json"), v2);

  return weigh(path.join(dir, "map.json"));
}

// ============================================================================
// SHEET 5: wizard-knight-oaths (NEW diagram:board Analytical Sheet)
// Oaths, Fealty & the Provenance of Eterne:
//   - Fixes all 3 mis-wired Cold lower-band arrows with explicit Tests & Cracks of Valfather’s Restraint
//     (Redhall storm cracks oath; Thortower welded chains & Lothur’s 3 wishes kept/resisted -> Valfather’s oath!)
//   - > 60 marks (clears spec >= 50 & dirBytes >= 24 KiB), 7-world tier badges, sword/chain ornaments,
//     11 Track B Tor Books (2004) chapter citations, and 4 rich book routes with full visits!
// ============================================================================
function buildOaths() {
  const dir = path.join(DATA, "wizard-knight-oaths");

  const sources = [
    C.K1,  // 0: Parka bowstring
    C.K2,  // 1: Disiri accolade, Weland & Eterne
    C.K5,  // 2: Garsecg Kulili oath
    C.K6,  // 3: Pouk spared to keep Kulili oath
    C.K7,  // 4: Marder provisional fealty
    C.K8,  // 5: Zio tongs, War Way pass oath
    C.K9,  // 6: Garvaon archery boon
    C.K11, // 7: Skoll, Grengarm, drawing Eterne
    C.W1,  // 8: Seven-world hierarchy, Valfather restraint, Svon knighted
    C.W2,  // 9: Leort returns Eterne, Toug/Ulfa/Baki cross-world oath, Marder frees pass
    C.W3,  // 10: Thiazi riddles & Lost Love bargain
    C.W5,  // 11: Idnn royal boons, Setr strangled by Vil with Parka’s cord
    C.W7,  // 12: Arnthor seizes Eterne, Uri steals chest blade, Thortower welded chains
    C.W8,  // 13: Redhall storm cracks oath, Idnn makes Payn Baron, Six Fates, Lothur 3 wishes
    C.W9,  // 14: Arnthor exchanges Eterne for Sixth-Fate blade
    C.W10, // 15: River Battle, oath openly broken to heal eight friends, Disiri blood gift
  ];

  // World-tier badge helper: colored diamond perched cleanly above top-right corner of a card
  const tierDot = (x, y, tint, lens) => ({
    mark: "dot",
    at: [x, y - 9],
    r: 4,
    shape: "diamond",
    tint,
    ...(lens ? { lens } : {}),
  });

  const spec = [
    // Header flanking framing blocks (tight height -> zero sparse-card warning!)
    {
      mark: "key",
      at: [44, 42],
      width: 398,
      size: 11,
      title: "Key to blades, vows, and restraint",
      items: [
        { text: "Passage of Eterne (Mother of Swords)", line: "solid", tint: "gold", arrow: true },
        { text: "Sixth-Fate blade and broken restraint", line: "dashed", tint: "red", arrow: true },
        { text: "Binding oaths, fealty, and boons", line: "solid", tint: "blue", arrow: true },
        { text: "Tests of Valfather’s restraint (kept)", line: "dotted", tint: "violet", arrow: true },
      ],
    },
    {
      mark: "card",
      id: "law-of-oaths",
      box: [956, 48, 404, 98],
      tint: "ink",
      shape: "page",
      align: "left",
      size: 11,
      title: "The vertical law of oaths",
      text: "In Wolfe’s seven worlds, each realm swears by the world above it: mortals swear by Skai while Fire Aelf swear by mortals. Higher vows outrank mortal fealty until Able breaks restraint to heal his friends.",
      locator: "The Wizard, Chs. 4, 10 & 40",
      refs: [8, 9, 15],
      lens: ["restraint", "fealty"],
      note: "Mortals invoke the Overcyns of Skai while Fire Aelf Baki swears by Toug, Ulfa, and Able; this seven-world ladder governs every vow Able keeps or breaks.",
    },

    // Compact 7-World Vertical Rank Strip (y=194, clear of cartouche [700, 102] and band-eterne at 214!)
    { mark: "dot", at: [72, 194], r: 4.5, shape: "diamond", tint: "gold", label: "1 · Elysion", side: "right", size: 11 },
    { mark: "dot", at: [252, 194], r: 4.5, shape: "diamond", tint: "violet", label: "2 · Kleos", side: "right", size: 11 },
    { mark: "dot", at: [422, 194], r: 4.5, shape: "diamond", tint: "blue", label: "3 · Skai", side: "right", size: 11 },
    { mark: "dot", at: [586, 194], r: 4.5, shape: "diamond", tint: "ink", label: "4 · Mythgarthr", side: "right", size: 11 },
    { mark: "dot", at: [816, 194], r: 4.5, shape: "diamond", tint: "green", label: "5 · Aelfrice", side: "right", size: 11 },
    { mark: "dot", at: [1006, 194], r: 4.5, shape: "diamond", tint: "orange", label: "6 · Muspel", side: "right", size: 11 },
    { mark: "dot", at: [1192, 194], r: 4.5, shape: "diamond", tint: "red", label: "7 · Niflheim", side: "right", size: 11 },

    // Background register bands (declared BEFORE marks that stand inside them!)
    {
      mark: "band",
      id: "band-eterne",
      box: [38, 214, 1324, 260],
      tint: "gold",
      line: "solid",
      label: "Provenance of Eterne and the exchange",
      size: 13,
      locator: "The Knight, Chs. 9, 68; The Wizard, Chs. 9, 34, 39–40",
      refs: [1, 7, 9, 12, 14, 15],
      lens: ["eterne", "sixth-fate"],
      note: "Two rival blades converge at Greenflood: indestructible Eterne forged from Skai steel, and the Old Caan’s thirsting sword stolen from a seven-chained chest.",
    },
    {
      mark: "band",
      id: "band-oaths",
      box: [38, 488, 1324, 444],
      tint: "blue",
      line: "solid",
      label: "Competing oaths across seven worlds",
      size: 13,
      locator: "The Knight, Chs. 9–58; The Wizard, Chs. 5–40",
      refs: [1, 2, 4, 6, 8, 12, 13, 15],
      lens: ["restraint", "fealty"],
      note: "Aelf covenants, mortal fealty, royal boons, and three severe tests of the Valfather’s restraint converge on Sir Able until love breaks his Skai oath.",
    },

    // --- UPPER REGISTER: Row 1 (Eterne’s 7-station chain, y=256..330) ---
    {
      mark: "card", id: "zio", box: [56, 256, 152, 74], tint: "blue", size: 11,
      title: "Zio of Skai", text: "Casts white-hot steel and tongs to earth.",
      locator: "The Knight, Chs. 9 & 44", refs: [1, 5], lens: ["eterne"],
      note: "The Skai Overcyn of war and craft sends celestial steel and tongs down to Mythgarthr, giving Weland the metal for Eterne.",
    },
    {
      mark: "card", id: "weland", box: [242, 256, 156, 74], tint: "orange", size: 11,
      title: "King Weland", text: "Forges six broken swords and seventh Eterne.",
      locator: "The Knight, Chs. 9 & 37", refs: [1, 4], lens: ["eterne"],
      note: "Mortal smith who became King of the Fire Aelf; after six swords break, he hammers Eterne, haunted by unworthy bearers.",
    },
    {
      mark: "card", id: "skoll", box: [432, 256, 156, 74], tint: "ink", size: 11,
      title: "Sir Skoll and wyrm", text: "Grengarm kills Skoll; hoards Eterne in well.",
      locator: "The Knight, Ch. 68", refs: [7], lens: ["eterne"],
      note: "Sir Skoll carries Eterne until Grengarm slays him and sinks the blade and gold mail into the Aelfrice well beneath the Grotto of the Griffin.",
    },
    {
      mark: "card", id: "able-eterne", box: [622, 256, 160, 74], tint: "gold", size: 11,
      title: "Sir Able draws her", text: "Slays Grengarm; bears her 20 yrs in Skai.",
      locator: "The Knight, Chs. 68–69; The Wizard, Ch. 5", refs: [7, 8], lens: ["eterne"],
      note: "Able recovers Eterne from the well, summons her phantom knights against Grengarm, carries her in Skai, and knights Svon with her.",
    },
    {
      mark: "card", id: "leort", box: [816, 256, 152, 74], tint: "green", size: 11,
      title: "Sir Leort", text: "Draws Eterne at pass; kneels, returns her.",
      locator: "The Wizard, Ch. 9", refs: [9], lens: ["eterne"],
      note: "When Able tries to yield the pass fight, the Knight of the Leopards draws Eterne before the phantoms, recognizes Able’s right, and returns her.",
    },
    {
      mark: "card", id: "arnthor-hold", box: [1002, 256, 154, 74], tint: "red", size: 11,
      title: "King Arnthor", text: "Seizes Eterne in tower; cannot draw her.",
      locator: "The Wizard, Chs. 33 & 39", refs: [12, 14], lens: ["eterne", "sixth-fate"],
      note: "Imprisoning Able, Arnthor takes Eterne, loses and recovers her in the Forest Fight, yet her scabbard refuses to let him draw the blade.",
    },
    {
      mark: "card", id: "river-exchange", box: [1190, 256, 154, 74], tint: "gold", size: 11,
      title: "River Battle", text: "Arnthor restores Eterne; Able wins the field.",
      locator: "The Wizard, Chs. 39–40", refs: [14, 15], lens: ["eterne", "sixth-fate"],
      note: "On the eve of Greenflood, dying Arnthor returns Eterne to her rightful knight so Able can lead Celidon’s coalition to victory.",
    },

    // World-tier diamond pips perched cleanly above upper register cards
    tierDot(196, 256, "blue", ["eterne"]),
    tierDot(386, 256, "orange", ["eterne"]),
    tierDot(576, 256, "ink", ["eterne"]),
    tierDot(770, 256, "gold", ["eterne"]),
    tierDot(956, 256, "ink", ["eterne"]),
    tierDot(1144, 256, "ink", ["eterne", "sixth-fate"]),
    tierDot(1332, 256, "gold", ["eterne", "sixth-fate"]),

    // --- UPPER REGISTER: Row 2 (Six Fates + Rival Foil Blade + Sword Motif, y=384..458) ---
    {
      mark: "card", id: "six-fates", box: [56, 384, 214, 74], tint: "ink", shape: "round", size: 11,
      title: "The Six Fates", text: "Old Caan’s six sons: five fall; the sixth awaits the blade.",
      locator: "The Wizard, Ch. 37", refs: [13], lens: ["sixth-fate"],
      note: "Duke Marder recounts how five Tijanamirs met foretold deaths while the Black Caan, Sixth Tijanamir, fears only the chained sword.",
    },
    {
      mark: "card", id: "old-caan-chest", box: [314, 384, 242, 74], tint: "rose", size: 11,
      title: "Seven-chained chest", text: "Old Caan locks the blade fated to kill the Sixth.",
      locator: "The Wizard, Chs. 34 & 37", refs: [12, 13], lens: ["sixth-fate"],
      note: "Prophesied to end the Sixth Tijanamir, the thirsting sword is sealed by the Old Caan inside an iron chest bound with seven chains.",
    },
    {
      mark: "card", id: "uri-theft", box: [600, 384, 260, 74], tint: "orange", size: 11,
      title: "Uri’s stolen blade", text: "Fire Aelf steals the thirsting sword as a trap.",
      locator: "The Wizard, Chs. 34 & 39", refs: [12, 14], lens: ["sixth-fate"],
      note: "Fire Aelf Uri breaks the seven-chained chest and passes the blood-hungry blade to Able in Thortower’s dungeon.",
    },
    {
      mark: "card", id: "arnthor-sixth", box: [904, 384, 252, 74], tint: "red", size: 11,
      title: "Exchange and sixth fate", text: "Arnthor takes thirsting blade; kills Black Caan.",
      locator: "The Wizard, Chs. 39–40", refs: [14, 15], lens: ["sixth-fate"],
      note: "Trading Eterne back to Able, Arnthor accepts the Old Caan’s sword and slays the Black Caan at Greenflood before dying of his wound.",
    },
    // Engraved sword ornament beside Exchange (y=414..422, right corner of upper band!)
    { mark: "rule", points: [[1196, 412], [1338, 412]], tint: "gold", weight: 2.2, lens: ["eterne"] },
    { mark: "rule", points: [[1216, 400], [1216, 424]], tint: "gold", weight: 2.2, lens: ["eterne"] },
    { mark: "rule", points: [[1328, 408], [1342, 412], [1328, 416]], tint: "gold", weight: 1.6, lens: ["eterne"] },
    {
      mark: "text",
      at: [1268, 444],
      style: "caption",
      anchor: "middle",
      width: 150,
      text: "Eterne · Mother of Swords",
      lens: ["eterne"],
    },

    // Upper Register Links (strictly orthogonal, 0 crossings!)
    { mark: "link", from: "zio", to: "weland", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "weland", to: "skoll", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "skoll", to: "able-eterne", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "able-eterne", to: "leort", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "leort", to: "arnthor-hold", tint: "gold", arrow: "end", weight: 2, lens: ["eterne"] },
    { mark: "link", from: "arnthor-hold", to: "river-exchange", tint: "gold", arrow: "end", weight: 2, lens: ["eterne", "sixth-fate"] },
    { mark: "link", from: "six-fates", to: "old-caan-chest", tint: "ink", line: "dotted", arrow: "end", weight: 1.5, lens: ["sixth-fate"] },
    { mark: "link", from: "old-caan-chest", to: "uri-theft", tint: "red", line: "dashed", arrow: "end", weight: 1.8, lens: ["sixth-fate"] },
    { mark: "link", from: "uri-theft", to: "arnthor-sixth", tint: "red", line: "dashed", arrow: "end", weight: 1.8, lens: ["sixth-fate"] },
    {
      mark: "link",
      id: "sword-swap",
      name: "The exchange of swords",
      from: "arnthor-hold",
      to: "arnthor-sixth",
      tint: "red",
      line: "dashed",
      arrow: "end",
      weight: 1.8,
      label: "sword swap",
      side: "right",
      locator: "The Wizard, Ch. 39",
      refs: [14],
      lens: ["eterne", "sixth-fate"],
      note: "Each king receives the sword forged for his fate: Able regains Eterne while Arnthor takes the cursed blade made for the Black Caan.",
    },

    // --- LOWER REGISTER: Left Column (World-Tier Covenants, x=56..334) ---
    {
      mark: "card", id: "oath-disiri", box: [56, 526, 278, 72], tint: "green", size: 11,
      title: "Disiri’s accolade and vow", text: "Swears obedience to Disiri; refuses lesser steel.",
      locator: "The Knight, Chs. 9 & 15", refs: [1], lens: ["fealty", "eterne"],
      note: "Knighted in Aelfrice by Queen Disiri, Able pledges obedience and refuses every lesser sword until he wins Eterne.",
    },
    {
      mark: "card", id: "oath-kulili", box: [56, 616, 278, 72], tint: "teal", size: 11,
      title: "Garsecg’s Kulili oath", text: "Swears to fight Kulili; honors word unarmed.",
      locator: "The Knight, Chs. 23, 27 & 30", refs: [2, 3], lens: ["fealty"],
      note: "Bound to Setr in Sea Aelf guise, Able faces Kulili unarmed and honors his vow without murdering the Aelf mother; Setr spares Pouk to keep it alive.",
    },
    {
      mark: "card", id: "oath-parka", box: [56, 706, 278, 72], tint: "violet", size: 11,
      title: "Parka’s cord and Thiazi’s boons", text: "Kleos bowstring slays Setr; riddles heal Lynnet.",
      locator: "The Knight, Ch. 1; The Wizard, Chs. 21–26", refs: [0, 10, 11], lens: ["fealty"],
      note: "Parka’s Kleos cord enables blind Vil to strangle Setr in Aelfrice, while Thiazi’s three-question boon heals Lynnet and opens Lost Love.",
    },
    {
      mark: "card", id: "oath-baki", box: [56, 826, 278, 72], tint: "orange", size: 11,
      title: "Toug, Ulfa, and Baki’s vow", text: "Humans swear by Skai; Fire Aelf swears by mortals.",
      locator: "The Wizard, Ch. 10", refs: [9], lens: ["fealty", "restraint"],
      note: "Toug and Ulfa invoke the Overcyns of Skai while Fire Aelf Baki swears by mortals, renouncing Setr and proving the vertical oath law.",
    },

    // --- LOWER REGISTER: Center Spine (Able -> Valfather’s Restraint -> 3 Restraint Tests -> Campfire Breach) ---
    {
      mark: "card", id: "able-hub", box: [506, 522, 388, 70], tint: "gold", shape: "round", size: 11.5,
      title: "Sir Able of the High Heart", text: "Boy, giant knight, Utgard king, and Overcyn bound across seven worlds.",
      locator: "The Knight, Ch. 9; The Wizard, Chs. 5 & 40", refs: [1, 8, 15], lens: ["restraint", "fealty"],
      note: "Every crisis turns on honoring overlapping vows across seven worlds without abandoning mortal love.",
    },
    {
      mark: "card", id: "oath-valfather", box: [474, 616, 452, 72], tint: "blue", line: "double", size: 11.5,
      title: "Valfather’s oath of restraint", text: "Swears never to spend Overcyn power in Mythgarthr; tested in chains, winter storm, and Lothur’s wishes.",
      locator: "The Wizard, Chs. 5, 35–37", refs: [8, 12, 13], lens: ["restraint"],
      note: "Returning from twenty years in Skai, Able binds himself never to use Overcyn power below—the tragic hinge of The Wizard.",
    },
    // Explicit Tests & Cracks of Valfather’s Restraint (48px gap above for crisp vertical labels!)
    {
      mark: "card", id: "oath-thortower", box: [454, 736, 154, 70], tint: "ink", size: 11,
      title: "Thortower chains", text: "Endures welded iron; keeps oath.",
      locator: "The Wizard, Ch. 35", refs: [12], lens: ["restraint"],
      note: "Strong enough to snap welded dungeon gyves, Able starves in silence rather than break his word until Arnthor releases him.",
    },
    {
      mark: "card", id: "test-redhall", box: [622, 736, 156, 70], tint: "rose", size: 11,
      title: "Redhall storm", text: "Summer cold cracks oath; loses Cloud.",
      locator: "The Wizard, Ch. 36", refs: [13], lens: ["restraint"],
      note: "At besieged Redhall, Able cracks his Skai oath slightly to summon cold for Idnn’s Skjaldmeyjar; as mild justice, Cloud leaves him.",
    },
    {
      mark: "card", id: "test-lothur", box: [792, 736, 154, 70], tint: "violet", size: 11,
      title: "Lothur’s 3 wishes", text: "Refuses food, troops, and Cloud.",
      locator: "The Wizard, Ch. 37", refs: [13], lens: ["restraint"],
      note: "Before Greenflood, trickster Lothur offers provisions, five hundred men, and Cloud to tempt Able into an open breach; Able refuses.",
    },
    {
      mark: "card", id: "campfire-break", box: [474, 842, 452, 74], tint: "red", size: 11.5,
      title: "Oath broken for love and blood", text: "Heals eight friends after River Battle; Valfather descends; Able’s blood makes Disiri mortal.",
      locator: "The Wizard, Ch. 40", refs: [15], lens: ["restraint"],
      note: "Able openly spends Overcyn power to heal Berthold, Gerda, Lynnet, Gylf, Uns, Wistan, Vil, and Pouk, answering to the Valfather by the campfire.",
    },

    // --- LOWER REGISTER: Right Column (Mortal Fealty & Royal Boons, x=1066..1344) ---
    {
      mark: "card", id: "oath-marder", box: [1066, 526, 278, 72], tint: "ink", size: 11,
      title: "Marder’s fealty and pass", text: "Swears to hold the pass; fights Leort, Woddet, Marder.",
      locator: "The Knight, Chs. 34, 43; The Wizard, Chs. 9–14", refs: [4, 5, 9], lens: ["fealty"],
      note: "Provisional fealty unto death binds Able to hold the northern pass until Duke Marder finally frees him as the Black Knight.",
    },
    {
      mark: "card", id: "oath-garvaon", box: [1066, 616, 278, 72], tint: "rose", size: 11,
      title: "Garvaon’s archery boon", text: "Bars Able from wooing Idnn until she refuses him.",
      locator: "The Knight, Chs. 51–58; The Wizard, Ch. 26", refs: [6, 11], lens: ["fealty"],
      note: "Garvaon’s archery boon bars Able’s courtship, leaving Idnn free to wed King Gilling and Sir Svon; Garvaon falls fighting Setr.",
    },
    {
      mark: "card", id: "oath-idnn", box: [1066, 706, 278, 72], tint: "gold", size: 11,
      title: "Queen Idnn’s royal boons", text: "Frees party; returns Berthold; makes Payn Baron.",
      locator: "The Wizard, Chs. 23–27 & 36", refs: [11, 13], lens: ["fealty"],
      note: "Idnn wields royal boons as statecraft—securing departure from Schildstarr, returning Berthold and Gerda, and ennobling Lord Escan’s son Payn.",
    },
    {
      mark: "card", id: "oath-svon-toug", box: [1066, 826, 278, 72], tint: "blue", size: 11,
      title: "Knighting of Svon and Toug", text: "Able dubs Svon with Eterne; Toug serves as squire.",
      locator: "The Wizard, Chs. 5 & 36", refs: [8, 13], lens: ["fealty", "eterne"],
      note: "Able knights Svon with Eterne before phantom witnesses; Prince Svon marries Queen Idnn and later knights young Sir Toug.",
    },

    // World-tier diamond pips perched cleanly above lower register cards
    tierDot(322, 526, "green", ["fealty", "eterne"]),
    tierDot(322, 616, "teal", ["fealty"]),
    tierDot(322, 706, "violet", ["fealty"]),
    tierDot(322, 826, "orange", ["fealty", "restraint"]),
    tierDot(1332, 526, "ink", ["fealty"]),
    tierDot(1332, 616, "ink", ["fealty"]),
    tierDot(1332, 706, "ink", ["fealty"]),
    tierDot(1332, 826, "ink", ["fealty", "eterne"]),

    // Lower Register Links (ALL strictly orthogonal/elbow in open gutters x=334..454 and x=946..1066; 0 crossings!)
    { mark: "link", from: "oath-disiri", to: "able-hub", tint: "green", arrow: "end", label: "obedience", side: "above", weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-kulili", to: "able-hub", via: [[422, 652], [422, 574]], bend: "elbow", tint: "teal", arrow: "end", label: "mercy", side: "left", labelAt: 0.42, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-parka", to: "able-hub", via: [[376, 742], [376, 586]], bend: "elbow", tint: "violet", arrow: "end", label: "boons", side: "left", labelAt: 0.56, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-baki", to: "oath-valfather", via: [[438, 862], [438, 668]], bend: "elbow", tint: "orange", arrow: "end", label: "hierarchy", side: "above", labelAt: 0.24, weight: 1.6, lens: ["fealty", "restraint"] },

    { mark: "link", from: "oath-marder", to: "able-hub", tint: "ink", arrow: "end", label: "fealty", side: "above", weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-garvaon", to: "able-hub", via: [[978, 652], [978, 574]], bend: "elbow", tint: "rose", arrow: "end", label: "bar", side: "right", labelAt: 0.42, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-idnn", to: "able-hub", via: [[1024, 742], [1024, 586]], bend: "elbow", tint: "gold", arrow: "end", label: "boons", side: "right", labelAt: 0.56, weight: 1.6, lens: ["fealty"] },
    { mark: "link", from: "oath-svon-toug", to: "oath-idnn", tint: "blue", arrow: "end", label: "consort", side: "right", weight: 1.6, lens: ["fealty"] },

    // Center Spine & Restraint Tests (crisp vertical links directly into Valfather’s card -> zero stroke graze!)
    { mark: "link", from: "able-hub", to: "oath-valfather", tint: "blue", arrow: "end", weight: 2.2, lens: ["restraint"] },
    { mark: "link", from: "oath-thortower", to: "oath-valfather", via: [[531, 712], [531, 688]], tint: "violet", line: "dotted", arrow: "end", label: "kept", side: "left", labelAt: 0.5, weight: 1.7, lens: ["restraint"] },
    { mark: "link", from: "test-lothur", to: "oath-valfather", via: [[869, 712], [869, 688]], tint: "violet", line: "dotted", arrow: "end", label: "resisted", side: "right", labelAt: 0.5, weight: 1.7, lens: ["restraint"] },
    { mark: "link", from: "oath-valfather", to: "test-redhall", tint: "red", line: "dashed", arrow: "end", weight: 2.0, lens: ["restraint"] },
    { mark: "link", from: "test-redhall", to: "campfire-break", tint: "red", line: "dashed", arrow: "end", weight: 2.2, lens: ["restraint"] },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    subtitle: "Binding vows and the Mother of Swords",
    cartouche: [700, 102],
    sources,
    note: "Traces the twin engines of The Wizard Knight: the hand-to-hand provenance of Eterne against the Old Caan’s Sixth-Fate sword (upper register), and the competing seven-world oaths, boons, and restraint tests converging on Sir Able until love breaks his Skai vow (lower register).",
    spec,
    dynamic: {
      defaultMode: "all",
      modes: [{ id: "all", label: "Full board" }],
      lenses: [
        { id: "all", label: "All swords & oaths" },
        { id: "eterne", label: "Provenance of Eterne", note: "Zio’s celestial steel and King Weland’s seventh sword passing through Skoll, Able, Leort, Arnthor, and Greenflood." },
        { id: "sixth-fate", label: "Sixth-Fate blade & swap", note: "The Old Caan’s seven-chained chest, Uri’s dungeon theft, and Arnthor exchanging Eterne for the thirsting blade." },
        { id: "restraint", label: "Valfather’s restraint & breach", note: "Able’s Skai vow tested by Thortower’s chains, Lothur’s three wishes, Redhall’s crack, and the campfire healing." },
        { id: "fealty", label: "Aelf vows, fealty & boons", note: "Seven-world covenants (Disiri, Kulili, Parka, Baki) alongside mortal fealty and royal boons (Marder, Garvaon, Idnn, Svon)." },
      ],
      presets: [
        { id: "all-oaths", label: "Sir Able & seven-world vows", lens: "all", focusId: "able-hub",
          note: "Opens on Sir Able of the High Heart at the center of Eterne’s provenance above and seven-world vows below." },
        { id: "eterne-provenance", label: "Provenance of Eterne", lens: "eterne",
          note: "Follows the Mother of Swords from Zio of Skai and King Weland through Skoll, Able, Sir Leort, Arnthor, and the River Battle." },
        { id: "sixth-fate-swap", label: "Sixth-Fate blade & sword swap", lens: "sixth-fate",
          note: "Isolates the Old Caan’s seven-chained chest, Fire Aelf Uri’s theft, and Arnthor trading Eterne to slay the Black Caan." },
        { id: "valfather-restraint", label: "Tests & breach of restraint", lens: "restraint",
          note: "Traces Valfather’s Skai restraint across welded dungeon chains, Lothur’s three wishes, Redhall’s summer cold, and the campfire breach." },
        { id: "fealty-and-boons", label: "Aelf vows, fealty & royal boons", lens: "fealty",
          note: "Contrasts Aelfrice and Kleos covenants (Disiri, Kulili, Parka, Baki) with Celidon fealty and royal boons (Marder, Garvaon, Idnn, Svon)." },
      ],
      clickAction: "trace",
    },
  };

  const book1 = {
    title: "The Knight",
    sources: [C.K1, C.K2, C.K5, C.K6, C.K7, C.K9, C.K11],
    routes: [
      {
        name: "Forging & Quest for Eterne",
        stops: ["Zio of Skai", "King Weland", "Sir Skoll and wyrm", "Disiri’s accolade and vow", "Sir Able draws her"],
        refs: [1, 6],
        note: "From celestial steel cast out of Skai and hammered by Weland to Disiri’s vow and Able drawing Eterne from Grengarm’s well.",
        visits: [
          { id: "o1-et/zio", place: "Zio of Skai", label: "Steel from Skai", locator: "The Knight, Chs. 9 & 44", note: "Zio casts white-hot steel and the first tongs down to Mythgarthr.", refs: [1] },
          { id: "o1-et/weland", place: "King Weland", label: "Seventh blade forged", locator: "The Knight, Ch. 9", note: "Six blades shatter before Weland completes indestructible Eterne.", refs: [1] },
          { id: "o1-et/skoll", place: "Sir Skoll and wyrm", label: "Lost beneath the well", locator: "The Knight, Ch. 68", note: "Grengarm slays Sir Skoll and hoards Eterne under the Grotto of the Griffin.", refs: [6] },
          { id: "o1-et/disiri", place: "Disiri’s accolade and vow", label: "Refuses lesser steel", locator: "The Knight, Ch. 9", note: "Knighted by Disiri, Able pledges to wield no sword lesser than Eterne.", refs: [1] },
          { id: "o1-et/able", place: "Sir Able draws her", label: "Wins Eterne", locator: "The Knight, Chs. 68–69", note: "Able retrieves Eterne from the Aelfrice well and slays Grengarm in midair.", refs: [6] },
        ],
      },
      {
        name: "Oaths of Aelfrice & Sheerwall",
        stops: ["Parka’s cord and Thiazi’s boons", "Garsecg’s Kulili oath", "Marder’s fealty and pass", "Garvaon’s archery boon", "Sir Able of the High Heart"],
        refs: [0, 2, 3, 4, 5],
        note: "Before ascending to Skai, Able accumulates binding promises to Parka, Garsecg, Duke Marder, and Sir Garvaon.",
        visits: [
          { id: "o1-oa/parka", place: "Parka’s cord and Thiazi’s boons", label: "Parka’s fate-cord", locator: "The Knight, Ch. 1", note: "Parka bites off a bowstring in the sea cave that will later strangle Setr.", refs: [0] },
          { id: "o1-oa/kulili", place: "Garsecg’s Kulili oath", label: "Word given on the stair", locator: "The Knight, Chs. 23 & 30", note: "Able swears to face Kulili; Setr spares Pouk in Muspel to preserve that oath.", refs: [2, 3] },
          { id: "o1-oa/marder", place: "Marder’s fealty and pass", label: "Pass-holding oath", locator: "The Knight, Chs. 34 & 43", note: "Provisional fealty binds Able to hold a northern pass until ice closes Forcetti.", refs: [4] },
          { id: "o1-oa/garvaon", place: "Garvaon’s archery boon", label: "Courtship bar", locator: "The Knight, Ch. 57", note: "Garvaon’s boon bars Able from wooing Idnn until she rejects Garvaon.", refs: [5] },
          { id: "o1-oa/able", place: "Sir Able of the High Heart", label: "Bound knight", locator: "The Knight, Ch. 69", note: "Bearing every pledge intact, Able rides inverted with Alvit to Skai.", refs: [5] },
        ],
      },
    ],
  };

  const book2 = {
    title: "The Wizard",
    sources: [C.W1, C.W2, C.W7, C.W8, C.W9, C.W10],
    routes: [
      {
        name: "Tests & Breach of Valfather’s Restraint",
        stops: [
          "Valfather’s oath of restraint",
          "Toug, Ulfa, and Baki’s vow",
          "Thortower chains",
          "Redhall storm",
          "Lothur’s 3 wishes",
          "Oath broken for love and blood",
        ],
        refs: [0, 1, 2, 3, 5],
        note: "Able endures welded chains and rejects Lothur’s wishes, cracks his Skai oath slightly at Redhall, and finally breaks it openly to heal eight friends.",
        visits: [
          { id: "o2-re/valf", place: "Valfather’s oath of restraint", label: "Skai covenant", locator: "The Wizard, Ch. 5", note: "Returning from Skai, Able swears never to spend Overcyn power in Mythgarthr.", refs: [0] },
          { id: "o2-re/baki", place: "Toug, Ulfa, and Baki’s vow", label: "Seven-world ladder", locator: "The Wizard, Ch. 10", note: "Humans swear by Skai while Fire Aelf Baki swears by mortals.", refs: [1] },
          { id: "o2-re/chains", place: "Thortower chains", label: "Starvation test kept", locator: "The Wizard, Ch. 35", note: "Chained on Thortower’s twelfth level, Able refuses to snap iron and keeps his oath.", refs: [2] },
          { id: "o2-re/redhall", place: "Redhall storm", label: "First crack costs Cloud", locator: "The Wizard, Ch. 36", note: "Summoning summer cold for Idnn’s giantesses breaks restraint slightly and costs Cloud.", refs: [3] },
          { id: "o2-re/lothur", place: "Lothur’s 3 wishes", label: "Temptation refused", locator: "The Wizard, Ch. 37", note: "Able refuses Lothur’s offers of food, five hundred men, and Cloud.", refs: [3] },
          { id: "o2-re/break", place: "Oath broken for love and blood", label: "Campfire healing", locator: "The Wizard, Ch. 40", note: "Able openly breaks restraint to heal eight companions and answers to the Valfather.", refs: [5] },
        ],
      },
      {
        name: "The Exchange of Swords & Sixth Fate",
        stops: [
          "Sir Leort",
          "King Arnthor",
          "The Six Fates",
          "Seven-chained chest",
          "Uri’s stolen blade",
          "Exchange and sixth fate",
          "River Battle",
        ],
        refs: [1, 2, 3, 4, 5],
        note: "Leort returns Eterne, Arnthor cannot draw her, and swapping Eterne for Uri’s stolen Sixth-Fate blade seals victory at Greenflood.",
        visits: [
          { id: "o2-ex/leort", place: "Sir Leort", label: "Returns Eterne at pass", locator: "The Wizard, Ch. 9", note: "Sir Leort draws Eterne before the phantoms and kneels to return her to Able.", refs: [1] },
          { id: "o2-ex/arnthor", place: "King Arnthor", label: "Seizes Eterne", locator: "The Wizard, Ch. 33", note: "Arnthor confiscates Eterne upon arresting Able, yet cannot pull her from the scabbard.", refs: [2] },
          { id: "o2-ex/fates", place: "The Six Fates", label: "Prophecy of six sons", locator: "The Wizard, Ch. 37", note: "Five Tijanamirs have fallen; only the sixth fears the chained sword.", refs: [3] },
          { id: "o2-ex/chest", place: "Seven-chained chest", label: "Locked blade", locator: "The Wizard, Ch. 34", note: "Old Caan seals the thirsting blade beneath seven iron chains.", refs: [2] },
          { id: "o2-ex/uri", place: "Uri’s stolen blade", label: "Stolen in Thortower", locator: "The Wizard, Ch. 34", note: "Uri breaks the chest and hands the blood-hungry sword to imprisoned Able.", refs: [2] },
          { id: "o2-ex/swap", place: "Exchange and sixth fate", label: "Kings trade blades", locator: "The Wizard, Ch. 39", note: "Arnthor returns Eterne and takes the Sixth-Fate blade to slay the Black Caan.", refs: [4] },
          { id: "o2-ex/battle", place: "River Battle", label: "Victory on Greenflood", locator: "The Wizard, Ch. 40", note: "Wielding Eterne, Able leads Celidon’s coalition and summoned Aelf to victory.", refs: [5] },
        ],
      },
    ],
  };

  const map = {
    version: 1,
    id: "wizard-knight-oaths",
    name: "Oaths, Fealty & the Provenance of Eterne",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), {});
  writeJSON(path.join(dir, "book-01.json"), book1);
  writeJSON(path.join(dir, "book-02.json"), book2);

  return weigh(path.join(dir, "map.json"));
}

function main() {
  const results = [
    ["wizard-knight-worlds", buildWorlds()],
    ["wizard-knight-mythgarthr", buildMythgarthr()],
    ["wizard-knight-genealogy", buildGenealogy()],
    ["wizard-knight-timeline", buildTimeline()],
    ["wizard-knight-oaths", buildOaths()],
  ];
  for (const [id, r] of results) {
    console.log(`${id}: ${r.bytes} / ${r.limit} bytes (${Math.round((r.bytes / r.limit) * 100)}%)`);
  }
}

if (require.main === module) main();
module.exports = { buildWorlds, buildMythgarthr, buildGenealogy, buildTimeline, buildOaths };
