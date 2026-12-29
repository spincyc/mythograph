// Geographic geometry, street network, organic city blocks, relief topography,
// and street-graph route walker for solar-viron (Viron & Lake Limna, standard: 3).
// Holds ONLY spatial coordinates, shorelines, relief hills, organic green precincts,
// street geometry, organically grown urban blocks, and graph routing — zero literary prose.
"use strict";

const K = require("../../kit/shapes");
const M = require("../../kit/map");
const { city } = require("../../kit/city");

const { round, dist, smooth, dice } = K;

// ── 1. Canonical North-Up Coordinates (55 scoped places, compass-verified) ───
const AT = {
  // Northern countryside & hillside estates
  endroad: [195, 92],
  "godlings-bridge": [272, 130],
  "bloods-villa": [555, 100],
  "scyllas-fountain": [555, 128],
  "hyacinths-suite": [542, 94],
  "mucors-room-conservatory": [596, 98],
  "old-cemetery": [898, 144],

  // Palatine Hill crown & upper slopes
  "the-palatine": [602, 272],
  "grand-manteion": [566, 230],
  "prolocutors-palace": [484, 274],
  "oratorium-abolitus": [478, 296],
  "caldes-palace": [656, 254],
  "quadrifons-iron-door": [698, 262],
  "olivines-workshop": [666, 238],
  ermines: [654, 326],
  "ermines-glasshouse-pool": [690, 336],
  "lyrichord-room": [642, 338],
  "the-fisc": [752, 240],
  schola: [798, 302],

  // Western Palatine foot & revolutionary thoroughfares
  "the-juzgado": [368, 332],
  "the-alameda": [290, 412],
  "cage-street": [428, 418],
  "the-alambrera": [476, 468],

  // Central civic & market heart
  viron: [642, 422],
  "gold-street": [692, 376],
  "master-xiphias-house": [590, 468],
  "viron-market": [736, 418],
  "viron-corn-exchange": [702, 452],

  // Sun Street Quarter — broad east-west slash crossing Pas's 45-deg streets
  "sun-street": [855, 484],
  "sun-street-manse": [798, 480],
  "manteion-garden-arbor": [834, 474],
  "sun-street-cenoby": [820, 444],
  "sun-street-manteion": [868, 476],
  "sacred-window-sanctum": [868, 453],
  "ball-court": [902, 476],
  "sun-street-palaestra": [936, 476],
  "teasels-tenement": [774, 516],
  "sun-street-eating-house": [858, 514],
  "trade-street": [756, 466],
  "wine-street-viron": [944, 440],

  // Lamp Street, Orchid's, The Orilla, Burned Quarter & NE outskirts
  "orchids-yellow-house": [976, 518],
  "orchids-abandoned-manteion": [1002, 508],
  "the-orilla": [968, 586],
  "the-cock-tavern": [946, 604],
  "auks-bolthole": [1006, 598],
  "burned-quarter": [1072, 550],
  "brick-street-manteion": [1052, 442],
  "viron-talus-foundry": [1134, 354],
  // Quiet estimated meadow NORTHEAST of Viron (Exodus Ch. 14) — zero baked wartime tents!
  "trivigaunti-camp": [1228, 148],

  // Southern tier: Limna horseshoe port, Pilgrims' Way, Scylla's promontory, western cliff inlet & Lake Limna
  limna: [668, 696],
  "the-rusty-lantern": [714, 710],
  "pilgrims-way": [526, 744],
  "shrine-of-scylla": [500, 858],
  // Western lake cliff cavern (Caldé Ch. 1: >1 day & 2 nights' sail west of Limna!)
  "scyllas-cliff-cavern": [274, 766],
  "lake-limna": [708, 782],
};

// Title plaque cleanly inside SE Lake Limna water (well clear of SE frame corner filigree);
// compass rose in SW Lake Limna water.
const TITLE_BOX = [974, 728, 364, 190];
const COMPASS_AT = [118, 824];

// ── 2. Lake Limna Shoreline (land.coast) ─────────────────────────────────────
const LAND_COAST = [
  [
    [-30, -30],
    [1430, -30],
    [1430, 676],
    [1362, 682],
    [1284, 678],
    [1212, 686],
    [1144, 684],
    [1082, 692],
    [1014, 698],
    [954, 714],
    [892, 724],
    [838, 738],
    [792, 740],
    [758, 730],
    [722, 722],
    [682, 716],
    [640, 718],
    [600, 730],
    [568, 746],
    [548, 768],
    [546, 794],
    [558, 818],
    [564, 844],
    [552, 868],
    [526, 886],
    [492, 892],
    [456, 882],
    [426, 860],
    [402, 830],
    [378, 804],
    [346, 782],
    [312, 768],
    [288, 756],
    [274, 764],
    [258, 758],
    [244, 744],
    [194, 734],
    [132, 726],
    [64, 722],
    [-30, 724],
  ],
];

// ── 3. Relief Topography (Palatine Hill, Blood's Ridge, Sandy Hills, Scylla Cliff) ─
// Kept outside dense urban buildings so Parchment & Ink stay crisp while Relief
// synthesizes rich shaded-relief topography on Palatine, Blood's hillside, and Scylla's cliffs!
const HILLS = [
  // Northern hillside flanking Blood's Villa & Endroad (clear of ENDROAD and BLOOD'S VILLA labels!)
  [[338, 66], [412, 58], [472, 64]],
  [[644, 66], [716, 72], [786, 84]],
  [[118, 28], [204, 24], [292, 36]],
  [[968, 92], [1052, 84], [1142, 98], [1234, 90]],
  // Palatine Hill north-west & north-east unbuilt shoulder ridges (elevates Palatine in Relief!)
  [[456, 208], [524, 196], [596, 194], [672, 198], [730, 212]],
  // Western sandy slopes between Alameda and Pilgrims' Way
  [[96, 578], [176, 568], [254, 582], [332, 576]],
  // Low sandy hills between Viron's old shore (The Orilla) and horseshoe Limna
  [[368, 632], [446, 620], [524, 632]],
  [[582, 634], [656, 624], [734, 636]],
  [[792, 646], [866, 638], [936, 650]],
  [[1040, 646], [1124, 636], [1214, 648], [1306, 638]],
  // Rugged rocky cliff headland of Pilgrims' Way & Shrine of Scylla
  [[372, 768], [434, 796], [488, 828]],
  [[432, 842], [478, 868]],
];

const RIDGES = [
  // Northern escarpment behind Blood's Villa (drives dramatic Relief lighting, clear above BLOOD'S VILLA!)
  [[456, 28], [534, 22], [622, 26], [696, 34]],
  // Scylla promontory cliff spine overlooking Lake Limna
  [[416, 814], [458, 844], [492, 864]],
];

// Quiet northern brook gully spanned by Great Pas's Godling Bridge (flows to western frame edge)
const RIVERS = [
  [[348, -10], [326, 48], [296, 98], [272, 130], [234, 178], [174, 224], [96, 258], [-20, 276]],
];

// Helper for scalloped organic green precincts (never 4-corner rectangles!)
function organicGrove(ctrl, amp = 3.5, seed = 7) {
  const rnd = dice(seed);
  const s = smooth(ctrl, 12, true);
  return s.map(([x, y], i) => {
    const prev = s[(i - 1 + s.length) % s.length];
    const next = s[(i + 1) % s.length];
    const dx = next[0] - prev[0], dy = next[1] - prev[1], l = Math.hypot(dx, dy) || 1;
    const j = rnd(-amp, amp);
    return [round(x - (dy / l) * j), round(y + (dx / l) * j)];
  });
}

// Organic green courtyards, parks, villa grounds, Alameda poplar verges & cypress cemetery
const FORESTS = [
  // Blood's Villa wooded estate park (strictly inset inside the straight stone perimeter wall!)
  organicGrove([[488, 77], [540, 75], [626, 77], [629, 108], [626, 138], [536, 139], [488, 137]], 0.7, 3),
  // Old Cemetery cypress enclosure (strictly inset inside the cemetery wall!)
  organicGrove([[861, 125], [934, 124], [937, 161], [862, 162]], 0.7, 5),
  // Caldé's Palace rear oak garden (beside Quadrifons' Iron Door)
  organicGrove([[678, 234], [712, 238], [714, 274], [682, 276]], 1.8, 7),
  // Ermine's Glasshouse & garden sanctuary
  organicGrove([[676, 322], [706, 324], [708, 350], [678, 348]], 1.6, 11),
  // Sun Street Manteion walled garden & grapevine arbor
  organicGrove([[816, 464], [852, 464], [852, 482], [816, 482]], 1.2, 13),
  // Alameda sculpted parkland verges
  organicGrove([[224, 346], [276, 314], [300, 336], [250, 376]], 3.2, 17),
  organicGrove([[178, 424], [234, 384], [258, 408], [204, 448]], 3.2, 19),
  // Headland spinney west of Pilgrims' Way (clearly separate from the white-stone pilgrimage path!)
  organicGrove([[346, 750], [392, 746], [426, 772], [412, 796], [370, 788], [338, 768]], 3.2, 23),
  // Endroad northern hedgerow copse
  organicGrove([[122, 68], [164, 54], [192, 72], [176, 98], [134, 92]], 3.0, 29),
  // Small northern hillside grove east of Blood's Villa
  organicGrove([[722, 112], [766, 102], [794, 126], [762, 144], [724, 134]], 3.4, 31),
];

// ── 4. Permanent Civic Street, Avenue, Road & Wall Network ───────────────────
const STREET_LINES = {
  // Primary named avenues
  sunStreet: [[642, 484], [702, 484], [736, 484], [778, 484], [802, 484], [855, 484], [868, 484], [900, 484], [932, 484], [988, 484], [1052, 484], [1124, 484]],
  goldStreet: [[736, 418], [714, 396], [692, 376], [672, 352], [654, 326]],
  manteionStreet: [[736, 418], [698, 392], [642, 366], [612, 326], [602, 272], [630, 260], [656, 254]],
  cageStreet: [[368, 332], [396, 374], [428, 418], [464, 456], [516, 496], [574, 514], [642, 484]],
  alameda: [[148, 518], [222, 464], [290, 412], [336, 372], [368, 332], [412, 294], [454, 268]],

  // Palatine Hill summit ring & approach roads (NEVER slicing through Grand Manteion or north cliff!)
  palatineCrest: [[454, 274], [484, 274], [526, 258], [566, 254], [612, 254], [656, 254], [684, 286], [654, 326], [590, 340], [528, 322], [484, 274]],
  palatineWestSlope: [[368, 332], [426, 306], [484, 274]],
  palatineEastSkirt: [[656, 254], [706, 250], [752, 240], [798, 302], [772, 364], [736, 418]],

  // Wolfe's NE-SW & SE-NW diagonal streets across Viron (non-uniform spacing!)
  silverStreet: [[736, 418], [768, 444], [798, 480], [824, 456], [868, 412], [918, 364], [976, 314]],
  tradeStreet: [[696, 536], [732, 500], [756, 466], [806, 426], [858, 374], [908, 322]],
  wineStreet: [[868, 520], [904, 478], [944, 440], [984, 398], [1036, 348]],
  lampStreet: [[936, 484], [956, 502], [976, 518], [974, 552], [968, 586], [956, 602]],
  brickStreet: [[988, 484], [1024, 462], [1052, 442], [1092, 400], [1134, 354]],
  orillaQuayRoad: [[894, 578], [946, 604], [968, 586], [1006, 598], [1052, 574], [1072, 550], [1114, 534]],
  marketWestCross: [[476, 468], [534, 468], [590, 468], [642, 422], [690, 420], [736, 418]],
  xiphiasDiagonal: [[530, 528], [590, 468], [642, 422], [692, 376], [758, 304]],
  westDiag1: [[318, 502], [386, 448], [428, 418], [480, 372], [530, 322]],
  westDiag2: [[404, 544], [476, 468], [534, 412], [590, 356]],
  southDiag1: [[590, 566], [642, 516], [696, 466], [736, 418], [786, 368], [842, 314]],
  eastDiag1: [[856, 584], [906, 534], [954, 484], [1004, 434], [1052, 386]],
  seDiag1: [[504, 344], [566, 404], [628, 464], [690, 524], [752, 582]],
  seDiag2: [[692, 322], [754, 382], [818, 444], [882, 506], [948, 568]],
  seDiag3: [[798, 302], [862, 364], [926, 426], [992, 490], [1054, 550]],

  // Country roads outward from Viron (skirting Palatine cleanly on east & west — NEVER through Grand Manteion!)
  endroadNorth: [[54, 24], [128, 60], [195, 92], [272, 130], [362, 144], [456, 146], [555, 144]],
  bloodsWestApproach: [[456, 146], [412, 186], [386, 250], [368, 332]],
  bloodsToViron: [[555, 144], [648, 148], [748, 174], [794, 236], [798, 302]],
  oldCemeteryRoad: [[842, 314], [870, 258], [890, 200], [898, 144]],
  // Quiet NE meadow track toward northeast rolling country (Exodus Ch. 14 northeast bearing)
  neMeadowTrack: [[1134, 354], [1168, 282], [1198, 212], [1228, 148]],
  cemeteryToMeadowTrack: [[898, 144], [998, 148], [1114, 150], [1228, 148]],
  tunnelEastTrack: [[1114, 534], [1212, 522], [1316, 510]],

  // Winding dun road south through sandy hills from Viron to horseshoe Limna
  limnaRoad: [[696, 536], [712, 574], [692, 616], [678, 654], [668, 696]],
  orillaToLimnaLane: [[894, 578], [834, 618], [776, 656], [714, 688], [668, 696]],

  // Horseshoe town of Limna: Shore Street (outer), Water Street (middle), Dock Street (inner)
  limnaShoreStreet: [[576, 728], [608, 704], [656, 684], [712, 684], [764, 702], [802, 724]],
  limnaWaterStreet: [[584, 734], [622, 710], [668, 696], [714, 702], [758, 716], [788, 732]],
  limnaDockStreet: [[598, 736], [634, 718], [676, 710], [722, 714], [762, 726]],

  // Pilgrims' Way: west around the bay from Shore Street, then south up cliff steps to Scylla's Shrine
  pilgrimsWay: [[576, 728], [546, 736], [526, 744], [504, 766], [492, 798], [494, 830], [500, 858]],
};

// Lake Limna boat track (sailing from Limna around Scylla's promontory to the western cliff cavern!)
const LAKE_SEALANES = [
  [[674, 722], [698, 766], [708, 796], [624, 882], [500, 916], [374, 876], [306, 812], [274, 766]],
];

function buildRoads() {
  const mk = (points, kind, minZoom = 1, name) => ({
    ...(name ? { name } : {}),
    kind,
    points: points.map((p) => p.map(round)),
    ...(minZoom > 1 ? { minZoom } : {}),
  });
  return [
    // Major civic avenues (cased broad strokes; bold engraved titles sit in REST_PLACE_TITLES)
    mk(STREET_LINES.sunStreet, "avenue", 1),
    mk(STREET_LINES.goldStreet, "avenue", 1),
    mk(STREET_LINES.manteionStreet, "avenue", 1),
    mk(STREET_LINES.cageStreet, "avenue", 1),
    mk(STREET_LINES.alameda, "avenue", 1),

    // Primary named & diagonal urban streets (every single one carved cleanly into city blocks!)
    mk(STREET_LINES.palatineCrest, "street", 1),
    mk(STREET_LINES.palatineWestSlope, "street", 1),
    mk(STREET_LINES.palatineEastSkirt, "street", 1),
    mk(STREET_LINES.silverStreet, "street", 1),
    mk(STREET_LINES.tradeStreet, "street", 1),
    mk(STREET_LINES.wineStreet, "street", 1),
    mk(STREET_LINES.lampStreet, "street", 1),
    mk(STREET_LINES.brickStreet, "street", 1),
    mk(STREET_LINES.orillaQuayRoad, "street", 1),
    mk(STREET_LINES.marketWestCross, "street", 1),
    mk(STREET_LINES.xiphiasDiagonal, "street", 1),
    mk(STREET_LINES.westDiag1, "street", 1),
    mk(STREET_LINES.westDiag2, "street", 1),
    mk(STREET_LINES.southDiag1, "street", 1),
    mk(STREET_LINES.eastDiag1, "street", 1),
    mk(STREET_LINES.seDiag1, "lane", 1),
    mk(STREET_LINES.seDiag2, "lane", 1),
    mk(STREET_LINES.seDiag3, "lane", 1),

    // Country & regional roads
    mk(STREET_LINES.endroadNorth, "road", 1),
    mk(STREET_LINES.bloodsWestApproach, "road", 1),
    mk(STREET_LINES.bloodsToViron, "road", 1),
    mk(STREET_LINES.oldCemeteryRoad, "road", 1),
    mk(STREET_LINES.neMeadowTrack, "track", 1),
    mk(STREET_LINES.cemeteryToMeadowTrack, "track", 1),
    mk(STREET_LINES.tunnelEastTrack, "track", 1),
    mk(STREET_LINES.limnaRoad, "road", 1),
    mk(STREET_LINES.orillaToLimnaLane, "track", 1),

    // Limna horseshoe streets & Pilgrims' Way
    mk(STREET_LINES.limnaShoreStreet, "street", 1),
    mk(STREET_LINES.limnaWaterStreet, "street", 1),
    mk(STREET_LINES.limnaDockStreet, "lane", 1),
    mk(STREET_LINES.pilgrimsWay, "track", 1),

    // Lake Limna boat track
    ...LAKE_SEALANES.map((pts) => mk(pts, "sealane", 1)),
  ];
}

// ── 5. Organic Irregular Urban Blocks Grown with tools/kit/city.js ───────────
// NO artificial stamped grid! We lay down Viron's diagonal primary streets and broad
// east-west Sun Street first, then let kit/city.js organically subdivide irregular
// blocks around them with distinct quarter grain, naturally fraying at the outer fringe!
function polyArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

// Orilla ancient shoreline bluff y-limit for x in [870..1150]: ensures ZERO blocks ever
// straddle across the Orilla cliff hachures!
function orillaRimY(x) {
  const rim = [[882, 608], [944, 616], [1006, 614], [1068, 602], [1128, 586]];
  if (x <= rim[0][0]) return 614;
  if (x >= rim[rim.length - 1][0]) return 584;
  for (let i = 1; i < rim.length; i++) {
    if (x <= rim[i][0]) {
      const t = (x - rim[i - 1][0]) / (rim[i][0] - rim[i - 1][0]);
      return rim[i - 1][1] + (rim[i][1] - rim[i - 1][1]) * t;
    }
  }
  return 602;
}

function buildBlocks() {
  // Organic irregular open-town perimeter protruding naturally along major outgoing avenues
  // while staying strictly NORTH of the Orilla paleo-shoreline cliff rim!
  const vironBounds = smooth([
    [352, 268], [454, 206], [584, 198], [730, 212], [866, 256],
    [972, 294], [1074, 344], [1118, 412], [1142, 468], [1124, 534],
    [1066, 576], [984, 594], [858, 596], [728, 602], [612, 586],
    [486, 562], [356, 526], [242, 464], [254, 384], [308, 316],
  ], 18, true);

  const plan = city({
    seed: 23,
    style: "hill",
    fabric: { block: 1050, bend: 0.44, lane: 2.3, street: 5.2, depth: 7.4, fade: 0.85 },
    bounds: vironBounds,
    heart: [715, 434],
    // Include EVERY drawn urban street so kit/city.js carves clean corridors and ZERO
    // hairline streets slice across solid hatched blocks or Palatine terraces!
    streets: [
      { id: "s-sun", line: STREET_LINES.sunStreet, width: 9.4 },
      { id: "s-gold", line: STREET_LINES.goldStreet, width: 7.4 },
      { id: "s-manteion", line: STREET_LINES.manteionStreet, width: 7.0 },
      { id: "s-cage", line: STREET_LINES.cageStreet, width: 7.4 },
      { id: "s-alameda", line: STREET_LINES.alameda, width: 9.6 },
      { id: "s-pal-crest", line: STREET_LINES.palatineCrest, width: 6.2 },
      { id: "s-pal-west", line: STREET_LINES.palatineWestSlope, width: 6.2 },
      { id: "s-pal-east", line: STREET_LINES.palatineEastSkirt, width: 6.0 },
      { id: "s-orilla", line: STREET_LINES.orillaQuayRoad, width: 5.8 },
      { id: "s-silver", line: STREET_LINES.silverStreet, width: 6.0 },
      { id: "s-trade", line: STREET_LINES.tradeStreet, width: 5.6 },
      { id: "s-wine", line: STREET_LINES.wineStreet, width: 5.4 },
      { id: "s-lamp", line: STREET_LINES.lampStreet, width: 6.0 },
      { id: "s-brick", line: STREET_LINES.brickStreet, width: 5.6 },
      { id: "s-market-w", line: STREET_LINES.marketWestCross, width: 5.8 },
      { id: "s-xiphias", line: STREET_LINES.xiphiasDiagonal, width: 5.6 },
      { id: "s-w1", line: STREET_LINES.westDiag1, width: 5.2 },
      { id: "s-w2", line: STREET_LINES.westDiag2, width: 5.2 },
      { id: "s-s1", line: STREET_LINES.southDiag1, width: 5.4 },
      { id: "s-e1", line: STREET_LINES.eastDiag1, width: 5.2 },
      { id: "s-se1", line: STREET_LINES.seDiag1, width: 5.0 },
      { id: "s-se2", line: STREET_LINES.seDiag2, width: 5.0 },
      { id: "s-se3", line: STREET_LINES.seDiag3, width: 5.0 },
    ],
    squares: [
      { id: "sq-market", at: [736, 418], size: [64, 44], turn: 0, kind: "market" },
      { id: "sq-palatine", at: [558, 286], size: [86, 52], turn: -6, kind: "parade" },
      { id: "sq-juzgado", at: [368, 332], size: [54, 40], turn: -18, kind: "bare" },
      { id: "sq-alambrera", at: [476, 468], size: [58, 50], turn: 0, kind: "bare" },
      { id: "sq-sun-chapter", at: [868, 468], size: [158, 54], turn: 0, kind: "bare" },
      { id: "sq-calde", at: [662, 254], size: [94, 56], turn: 0, kind: "bare" },
      { id: "sq-grand", at: [566, 230], size: [54, 50], turn: 0, kind: "bare" },
      { id: "sq-proloc", at: [484, 274], size: [60, 48], turn: 0, kind: "bare" },
      { id: "sq-ermine", at: [670, 330], size: [76, 46], turn: 0, kind: "bare" },
      { id: "sq-orchid", at: [986, 514], size: [52, 38], turn: 0, kind: "bare" },
      { id: "sq-xiphias", at: [590, 468], size: [40, 32], turn: 0, kind: "bare" },
    ],
    quarters: [
      { id: "q-palatine", at: [598, 270], kind: "estate", r: 128, grain: 1.9, density: 0.62 },
      { id: "q-sun", at: [856, 486], kind: "tenement", r: 118, grain: 0.72, density: 0.96 },
      { id: "q-market", at: [702, 428], kind: "craft", r: 110, grain: 0.88, density: 0.88 },
      { id: "q-orilla", at: [970, 580], kind: "ruin", r: 74, grain: 1.05, density: 0.62 },
      { id: "q-burned", at: [1072, 550], kind: "burnt", r: 58, grain: 1.05, density: 0.72 },
      { id: "q-west", at: [386, 412], kind: "mixed", r: 130, grain: 1.25, density: 0.68 },
    ],
  });

  const rnd = dice(41);
  const out = [];
  for (const b of plan.blocks) {
    const area = polyArea(b.pts);
    if (area < 130 || b.pts.length < 3) continue;
    const [cx, cy] = b.c;
    if (cy > 610 || cy < 200) continue;
    // Strictly clip all SE blocks inside the Orilla cliff hachures!
    if (b.pts.some(([px, py]) => px >= 875 && py > orillaRimY(px) - 7)) continue;
    // Trim stray sharp wedge protruding outside NE Palatine escarpment beneath Caldé's Palace label
    if (cx > 685 && cx < 805 && cy < 238) continue;
    // Naturally fray/thin the outermost suburban periphery so Viron never has a cookie-cutter edge!
    const distFromHeart = Math.hypot((cx - 700) / 410, (cy - 418) / 210);
    if (distFromHeart > 0.88 && rnd() < (distFromHeart - 0.85) * 1.4) continue;

    const qid = b.q?.id || "";
    const inPalatineCore = ((cx - 594) / 122) ** 2 + ((cy - 278) / 68) ** 2 < 0.88;
    // Burned Quarter uses ordinary estimated urban blocks (NEVER civic cross-hatch!)
    const kind =
      qid === "q-palatine" && inPalatineCore && area > 900 ? "civic" :
      "district";
    const hatch =
      qid === "q-orilla" ? "horizontal" :
      qid === "q-palatine" ? "none" :
      "diagonal";
    const simplified = M.simplify([...b.pts, b.pts[0]], 0.9).slice(0, -1);
    if (simplified.length < 3) continue;
    out.push({
      points: simplified.map((p) => p.map(round)),
      kind,
      hatch,
      ...(area < 340 ? { minZoom: 1.45 } : {}),
    });
  }

  // Curving horseshoe town blocks of lakeside Limna between Shore, Water & Dock Streets
  const limnaArcs = [
    [[576, 732], [602, 712], [610, 720], [586, 738]],
    [[584, 726], [610, 706], [620, 714], [596, 732]],
    [[616, 702], [650, 688], [656, 699], [624, 710]],
    [[658, 686], [696, 686], [696, 698], [660, 698]],
    [[704, 687], [740, 696], [735, 707], [702, 699]],
    [[746, 699], [778, 713], [771, 724], [740, 710]],
    [[782, 716], [802, 728], [794, 736], [774, 725]],
    [[626, 713], [656, 703], [660, 711], [632, 720]],
    [[666, 702], [700, 703], [700, 712], [666, 711]],
    [[708, 705], [742, 714], [736, 723], [706, 714]],
    [[750, 717], [776, 728], [770, 736], [744, 725]],
  ];
  for (const pts of limnaArcs) {
    out.push({ points: pts, kind: "district", hatch: "diagonal" });
  }

  return out;
}

// ── 6. Street-Following Graph Walker + Exact Single-Road Slicer ──────────────
// Guarantees 0 "Land journey over water" AND 0 "Journey off its road":
//   1. If any single dry road polyline passes within 9.5u of BOTH endpoints (and its
//      segment length is <= 1.7x straight distance), slice directly along that road!
//   2. Otherwise route via Dijkstra strictly over Viron's actual dry streets & door spurs.
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  const t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2)) : 0;
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t);
}

function distToPolyline(p, pts) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const d = segDist(p, pts[i - 1], pts[i]);
    if (d < best) best = d;
  }
  return best;
}

function polyLen(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
}

function directRoadSlice(fromPt, toPt, roadList) {
  const straight = dist(fromPt, toPt);
  if (straight < 24) return null;
  for (const pts of roadList) {
    if (distToPolyline(fromPt, pts) > 9.5 || distToPolyline(toPt, pts) > 9.5) continue;
    let i0 = 0, i1 = 0, d0 = Infinity, d1 = Infinity;
    pts.forEach((p, idx) => {
      const a = dist(p, fromPt), b = dist(p, toPt);
      if (a < d0) { d0 = a; i0 = idx; }
      if (b < d1) { d1 = b; i1 = idx; }
    });
    const lo = Math.min(i0, i1), hi = Math.max(i0, i1);
    const slice = pts.slice(lo, hi + 1);
    if (polyLen([fromPt, ...slice, toPt]) > 1.72 * straight) continue;
    const ordered = i0 <= i1 ? slice : [...slice].reverse();
    const bends = ordered.filter((p) => dist(p, fromPt) > 6 && dist(p, toPt) > 6);
    if (bends.length) return bends.map((p) => p.map(round));
    return [[round((fromPt[0] + toPt[0]) / 2), round((fromPt[1] + toPt[1]) / 2)]];
  }
  return null;
}

function buildWalker() {
  const primaryRoads = Object.values(STREET_LINES);
  // Only short doorstep spurs (ZERO cross-quarter shortcut spurs that bypass existing roads!)
  // Grand Manteion [566, 230] connects ONLY south to Palatine Grand Plaza [566, 254], NEVER through north cliff!
  const doorSpurs = [
    [[555, 144], AT["scyllas-fountain"], AT["bloods-villa"]],
    [AT["bloods-villa"], AT["hyacinths-suite"]],
    [AT["bloods-villa"], AT["mucors-room-conservatory"]],
    [[566, 254], AT["grand-manteion"]],
    [AT["prolocutors-palace"], AT["oratorium-abolitus"]],
    [AT["caldes-palace"], AT["olivines-workshop"]],
    [AT["caldes-palace"], AT["quadrifons-iron-door"]],
    [AT.ermines, AT["ermines-glasshouse-pool"]],
    [AT.ermines, AT["lyrichord-room"]],
    [AT["viron-market"], AT["viron-corn-exchange"]],
    [AT["viron-corn-exchange"], [702, 484]],
    [AT["sun-street-manse"], [798, 484]],
    [AT["manteion-garden-arbor"], [834, 484]],
    [AT["manteion-garden-arbor"], [824, 456], AT["sun-street-cenoby"]],
    [AT["manteion-garden-arbor"], AT["sun-street-manse"]],
    [AT["manteion-garden-arbor"], AT["sun-street-manteion"]],
    [AT["sun-street-manteion"], [868, 484]],
    [AT["sun-street-manteion"], AT["sacred-window-sanctum"]],
    [AT["sun-street-manteion"], AT["ball-court"], AT["sun-street-palaestra"]],
    [AT["sun-street-palaestra"], [936, 484]],
    [AT["teasels-tenement"], [774, 484]],
    [AT["sun-street-eating-house"], [858, 484]],
    [AT["orchids-yellow-house"], AT["orchids-abandoned-manteion"]],
    [AT["the-orilla"], AT["the-cock-tavern"]],
    [AT["the-orilla"], AT["auks-bolthole"]],
    [AT["the-cock-tavern"], AT["auks-bolthole"]],
    [AT["the-orilla"], AT["burned-quarter"]],
    [AT.limna, AT["the-rusty-lantern"]],
    [AT["the-rusty-lantern"], [722, 714]],
    [AT["the-alambrera"], [464, 456]],
  ];

  const allLines = [...primaryRoads, ...doorSpurs];
  const nodes = [];
  const adj = [];
  const addEdge = (a, b) => {
    const d = dist(nodes[a].at, nodes[b].at);
    adj[a].push([b, d]);
    adj[b].push([a, d]);
  };

  allLines.forEach((line, lineIdx) => {
    for (let i = 0; i < line.length; i++) {
      if (i === 0) {
        nodes.push({ at: line[0], lineIdx });
        adj.push([]);
      } else {
        const a = line[i - 1], b = line[i];
        const steps = Math.max(1, Math.ceil(dist(a, b) / 10));
        for (let k = 1; k <= steps; k++) {
          const t = k / steps;
          nodes.push({ at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], lineIdx });
          adj.push([]);
          addEdge(nodes.length - 2, nodes.length - 1);
        }
      }
    }
  });

  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineIdx !== nodes[j].lineIdx && dist(nodes[i].at, nodes[j].at) < 11) {
        addEdge(i, j);
      }
    }
  }

  const nearest = (p) => {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  return (fromPt, toPt) => {
    // Prefer exact slice of any drawn road joining both endpoints!
    const exact = directRoadSlice(fromPt, toPt, primaryRoads);
    if (exact) return exact;

    const s = nearest(fromPt), t = nearest(toPt);
    const best = new Float64Array(nodes.length).fill(Infinity);
    const prev = new Int32Array(nodes.length).fill(-1);
    const done = new Uint8Array(nodes.length);
    best[s] = 0;
    for (;;) {
      let u = -1, uCost = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        if (!done[i] && best[i] < uCost) { uCost = best[i]; u = i; }
      }
      if (u < 0 || u === t) break;
      done[u] = 1;
      for (const [v, w] of adj[u]) {
        if (!done[v] && uCost + w < best[v]) {
          best[v] = uCost + w;
          prev[v] = u;
        }
      }
    }
    if (best[t] === Infinity) return null;
    const raw = [];
    for (let cur = t; cur !== -1; cur = prev[cur]) raw.push(nodes[cur].at);
    raw.reverse();
    const simple = M.simplify(raw, 2.0).filter((p) => dist(p, fromPt) > 6 && dist(p, toPt) > 6);
    if (!simple.length) {
      return [[round((fromPt[0] + toPt[0]) / 2), round((fromPt[1] + toPt[1]) / 2)]];
    }
    return simple.map((p) => p.map(round));
  };
}

// ── 7. Region Zoom Boxes ─────────────────────────────────────────────────────
const REGION_BOX = {
  "reg-sun-street-quarter": [736, 404, 412, 236],
  "reg-viron-palatine-market": [248, 194, 624, 330],
  "reg-limna-bloods-villa": [146, 56, 860, 868],
};

module.exports = {
  AT,
  TITLE_BOX,
  COMPASS_AT,
  LAND_COAST,
  HILLS,
  RIDGES,
  RIVERS,
  FORESTS,
  STREET_LINES,
  REGION_BOX,
  buildRoads,
  buildBlocks,
  buildWalker,
};
