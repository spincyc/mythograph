// Stage 4 Clean-Slate Sheet 1 Generator: coldfire (land chart)
// "Erna" — Three-Continent Erna Atlas & Five-Volume Journey Compendium
// Built strictly from Stage 2/3 cold-room 170-unit primary extraction and coldfire/common.js.
"use strict";

const fs = require("fs");
const path = require("path");
const { faults, weigh } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  EXPECTED_BOOKS,
  CITE,
  IDS,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.land;
const SHEET_NAME = "Erna";

const TIMELINE_LINK = (label, eventId) => {
  if (!IDS.events.includes(eventId)) throw new Error(`Unknown timeline event ID: ${eventId}`);
  return { label: curly(label), hash: `#${IDS.sheets.timeline}?event=${eventId}` };
};

const PHASE_LINK = (label, cardId) => {
  if (!IDS.phaseCards.includes(cardId)) throw new Error(`Unknown phase card ID: ${cardId}`);
  return { label: curly(label), hash: `#${IDS.sheets.phase}?item=${cardId}` };
};

// Build a volume book document with per-book Track B citation table and strict visit integrity.
function buildBook({ title, limits, rawRoutes }) {
  const src = sourceTable();
  const routes = rawRoutes.map((r) => {
    const visits = r.visits.map((v) => ({
      id: v.id,
      place: curly(v.place),
      label: curly(v.label),
      locator: curly(v.locator),
      note: curly(v.note),
      refs: src.refs(v.cites),
      ...(v.links && v.links.length ? { links: v.links } : {}),
    }));
    const allCites = r.cites && r.cites.length ? r.cites : r.visits.flatMap((v) => v.cites);
    return {
      name: curly(r.name),
      ...(r.major ? { major: true } : {}),
      ...(r.tint ? { tint: r.tint } : {}),
      time: curly(r.time),
      note: curly(r.note),
      refs: src.refs(allCites),
      stops: visits.map((v) => v.place),
      visits,
    };
  });
  return {
    title: curly(title),
    unit: "book",
    limits: curly(limits),
    sources: src.list,
    routes,
  };
}

function buildLandSpec() {
  const geoSrc = sourceTable();
  geoSrc.refs([
    CITE.NB_01,
    CITE.NB_02,
    CITE.NB_04,
    CITE.DOM,
    CITE.B1_PRO,
    CITE.B1_01,
    CITE.B1_12,
    CITE.B1_19,
    CITE.B1_21,
    CITE.B1_28,
    CITE.B1_30,
    CITE.B1_34,
    CITE.B2_01,
    CITE.B2_06,
    CITE.B2_16,
    CITE.B2_23,
    CITE.B2_34,
    CITE.B2_37,
    CITE.B2_49,
    CITE.B3_01,
    CITE.B3_29,
    CITE.B3_31,
    CITE.B3_33,
    CITE.B3_36,
    CITE.B3_42,
  ]);

  // ── 1. Sculpted Three-Continent Coastlines ───────────────────────────────────
  // Western Continent — Northern Lobe (north of Serpent Straits; flush to y=-40).
  const westNorthCoast = [
    [572, -40],
    [130, -40],
    [108, 22],
    [76, 64],
    [98, 110],
    [60, 152],
    [76, 198],
    [48, 246],
    [74, 296],
    [68, 346],
    [106, 386],
    [156, 412],
    [204, 444],
    [236, 424],
    [264, 412],
    [304, 420],
    [348, 434],
    [392, 424],
    [442, 436],
    [488, 420],
    [536, 412],
    [578, 424],
    [606, 400],
    [620, 366],
    [594, 330],
    [614, 288],
    [586, 246],
    [618, 202],
    [592, 160],
    [568, 118],
    [594, 72],
    [554, 28],
  ];

  // Western Continent — Southern Lobe (Western Matriarchy, Eastern Autarchy & Rakhlands).
  // Deeply indented western cliffs, Serpent Straits north shore, Faraday bight, Rakhland basalt cliffs.
  const westSouthCoast = [
    [56, 516],
    [110, 496],
    [168, 516],
    [224, 494],
    [268, 514],
    [312, 510],
    [336, 526],
    [358, 508],
    [390, 516],
    [434, 492],
    [478, 506],
    [510, 490],
    [546, 494],
    [598, 474],
    [646, 498],
    [664, 544],
    [642, 588],
    [668, 636],
    [646, 684],
    [658, 734],
    [628, 782],
    [594, 818],
    [554, 840],
    [512, 818],
    [474, 842],
    [436, 804],
    [396, 824],
    [364, 868],
    [318, 842],
    [276, 884],
    [226, 864],
    [176, 890],
    [122, 856],
    [76, 814],
    [52, 764],
    [74, 718],
    [48, 668],
    [74, 622],
    [50, 574],
  ];

  // Morgot — dormant volcanic caldera island in the Serpent Straits with south crater-mouth bay.
  const morgotCoast = [
    [256, 456],
    [262, 444],
    [276, 440],
    [290, 446],
    [294, 458],
    [286, 468],
    [276, 464],
    [272, 456],
    [268, 466],
    [258, 466],
  ];

  // Novatlantis & Fire Islands — three jagged mid-ocean volcanic islands (zero pebble ovals).
  const novatlantisNorth = [
    [728, 468],
    [738, 452],
    [752, 456],
    [762, 446],
    [766, 466],
    [756, 478],
    [744, 472],
    [734, 480],
  ];
  const novatlantisMid = [
    [756, 526],
    [766, 512],
    [784, 518],
    [790, 532],
    [776, 542],
    [766, 534],
    [754, 540],
  ];
  const fireIslandsCoast = [
    [742, 668],
    [752, 650],
    [768, 654],
    [782, 646],
    [788, 668],
    [776, 684],
    [762, 676],
    [750, 686],
  ];

  // Eastern Continent — flush to top (y=-40) and right (x=1440), sculpted around the Great Inland Sea & Mercia's Bay.
  const eastContinentCoast = [
    [1440, -40],
    [920, -40],
    [914, 24],
    [894, 76],
    [918, 128],
    [898, 178],
    [916, 214],
    [964, 218],
    [1014, 198],
    [1078, 192],
    [1124, 206],
    [1146, 232],
    [1134, 256],
    [1088, 268],
    [1024, 274],
    [966, 264],
    [924, 254],
    [892, 286],
    [912, 324],
    [898, 366],
    [928, 404],
    [962, 442],
    [986, 478],
    [1040, 504],
    [1096, 526],
    [1138, 512],
    [1166, 524],
    [1198, 508],
    [1246, 526],
    [1298, 514],
    [1354, 534],
    [1404, 518],
    [1440, 524],
  ];

  // Southern Continent — flush to right (x=1440) and bottom (y=990), Hellsport cape & Freeshore mouth.
  const southEastCoast = [
    [1440, 616],
    [1382, 628],
    [1326, 612],
    [1268, 634],
    [1212, 618],
    [1164, 628],
    [1132, 616],
    [1088, 634],
    [1042, 658],
    [1004, 686],
    [968, 722],
    [946, 764],
    [962, 812],
    [934, 862],
    [954, 912],
    [986, 954],
    [1016, 990],
    [1440, 990],
  ];

  // ── 2. Terrain Relief, Rivers, Lakes, Biomes & Networks ──────────────────────
  const land = {
    coast: [
      westNorthCoast,
      westSouthCoast,
      morgotCoast,
      novatlantisNorth,
      novatlantisMid,
      fireIslandsCoast,
      eastContinentCoast,
      southEastCoast,
    ],
    lakes: [
      // Terata Valley Lake enclosing Terata Island
      [
        [1184, 414],
        [1192, 400],
        [1208, 398],
        [1222, 408],
        [1224, 424],
        [1212, 438],
        [1194, 438],
        [1182, 428],
      ],
      // Starlit black crystal lake cradling the Citadel of the Undying Prince
      [
        [1124, 858],
        [1132, 846],
        [1150, 846],
        [1162, 858],
        [1158, 872],
        [1142, 878],
        [1126, 870],
      ],
    ],
    ridges: [
      // Black Ridge — western spine (stops cleanly at Black Ridge Pass)
      [
        [218, 194],
        [258, 186],
        [298, 188],
        [334, 184],
      ],
      // Black Ridge — central spine between Black Ridge Pass and Gastine Pass
      [
        [372, 184],
        [406, 180],
        [446, 182],
      ],
      // Black Ridge — eastern spur beyond Gastine Pass
      [
        [492, 184],
        [534, 192],
        [572, 206],
      ],
      // Mount Shaitan volcanic peak massif north of Black Ridge
      [
        [324, 114],
        [356, 94],
        [390, 112],
      ],
      // Northern Forest Peaks ringing The Hunter's Keep
      [
        [272, 266],
        [306, 272],
        [342, 264],
      ],
      // Northwestern Colony frontier peaks
      [
        [102, 96],
        [142, 128],
        [188, 146],
      ],
      // Divider Mountains — north spine & south spine flanking Divider Pass
      [
        [188, 524],
        [196, 566],
        [192, 608],
      ],
      [
        [190, 668],
        [194, 742],
        [184, 818],
      ],
      // Worldsend Mountains bordering the Rakhlands
      [
        [462, 524],
        [472, 598],
        [464, 676],
        [474, 748],
        [462, 804],
      ],
      // Eastern Rakhland triple-fault range around Citadel of Lema
      [
        [612, 514],
        [632, 572],
        [636, 628],
        [616, 686],
        [592, 742],
      ],
      // Guardian Mountain & Northern Eastern-Continent range above Mercia
      [
        [1170, 126],
        [1196, 166],
        [1222, 206],
        [1272, 228],
      ],
      // Protectorate / Terata dividing granite range
      [
        [1106, 286],
        [1098, 354],
        [1114, 422],
        [1102, 476],
      ],
      // Eastern coastal granite cliffs walling Terata Valley
      [
        [1268, 324],
        [1284, 396],
        [1276, 466],
      ],
      // Western mountains flanking the Wasting toward Freeshore
      [
        [1054, 684],
        [1042, 748],
        [1066, 818],
        [1052, 892],
      ],
      // Eastern mountains flanking the Wasting & Black Lands
      [
        [1354, 678],
        [1368, 756],
        [1352, 838],
        [1366, 908],
      ],
    ],
    hills: [
      // Far northern volcanic hills east of Shaitan
      [
        [448, 62],
        [496, 52],
        [544, 70],
      ],
      // Colony southern grasslands escarpment
      [
        [104, 314],
        [152, 326],
        [192, 314],
      ],
      // Raksha Valley southern hills overlooking the Serpent
      [
        [406, 396],
        [454, 386],
        [502, 392],
      ],
      // Merentha & Eastern Autarchy midland downs
      [
        [218, 588],
        [254, 574],
        [282, 590],
      ],
      // Southern Autarchy uplands toward Faraday
      [
        [244, 796],
        [304, 782],
        [362, 794],
      ],
      // Rakhlands northern plateau rim
      [
        [534, 536],
        [574, 548],
        [602, 534],
      ],
      // Eastern Continent northern upland plateau
      [
        [968, 96],
        [1036, 86],
        [1102, 102],
      ],
      // Eastern Continent far-eastern uplands east of Mercia
      [
        [1284, 286],
        [1342, 272],
        [1388, 292],
      ],
      // Esperanova granite plateau overlooking southern harbor
      [
        [1128, 488],
        [1178, 476],
        [1234, 488],
      ],
      // Hellsport northern foothills overlooking the Wasting
      [
        [1104, 672],
        [1168, 664],
        [1238, 674],
      ],
    ],
    rivers: [
      // Colony plateau river draining south toward western Serpent mouth
      [
        [204, 158],
        [182, 206],
        [164, 262],
        [144, 316],
        [124, 376],
      ],
      // River Lethe winding out of the Forest across Raksha Valley to Sattin
      [
        [314, 278],
        [354, 316],
        [394, 332],
        [442, 356],
        [492, 382],
        [534, 412],
      ],
      // Stekkis River flowing northward past Lasta & Naigra Falls into the Serpent
      [
        [328, 796],
        [354, 718],
        [368, 646],
        [352, 566],
        [338, 520],
      ],
      // Achron River coursing northward through basalt canyon into Serpent Straits
      [
        [542, 668],
        [528, 606],
        [516, 554],
        [510, 492],
      ],
      // Mercia great delta river feeding the Inland Sea
      [
        [1366, 94],
        [1294, 134],
        [1218, 174],
        [1148, 204],
        [1118, 212],
      ],
      // Terata Valley river feeding Terata Lake and draining south
      [
        [1198, 294],
        [1214, 354],
        [1204, 400],
      ],
      [
        [1206, 438],
        [1222, 482],
        [1244, 522],
      ],
      // Black Lands River cutting westward from desert canyon through mountains to Freeshore
      [
        [1246, 792],
        [1184, 804],
        [1144, 846],
        [1102, 814],
        [1056, 774],
        [1012, 742],
        [972, 722],
      ],
    ],
    // Multi-lobed organic concave woodlands (12–18 vertices each, zero rectangles)
    forests: [
      // The Forbidden Forest (Jahanna) — dense dark canopy north of Mordreth
      [
        [226, 248],
        [256, 222],
        [298, 232],
        [342, 214],
        [384, 234],
        [404, 268],
        [384, 296],
        [398, 336],
        [368, 366],
        [334, 386],
        [294, 376],
        [258, 392],
        [228, 368],
        [216, 332],
        [232, 294],
      ],
      // Year 1 Colony northern & southwestern woods
      [
        [114, 172],
        [146, 152],
        [184, 158],
        [208, 182],
        [192, 204],
        [158, 198],
        [136, 216],
        [110, 206],
      ],
      [
        [104, 254],
        [134, 248],
        [148, 274],
        [132, 296],
        [102, 286],
        [96, 268],
      ],
      // Briand & Eastern Autarchy trade woodlands
      [
        [234, 568],
        [272, 548],
        [308, 564],
        [324, 594],
        [296, 622],
        [264, 610],
        [236, 626],
        [222, 594],
      ],
      // Protectorates coastal woods south of Mercia's Inland Sea
      [
        [942, 304],
        [996, 290],
        [1054, 304],
        [1082, 338],
        [1062, 374],
        [1082, 418],
        [1048, 448],
        [1014, 426],
        [992, 386],
        [934, 358],
      ],
      // Terata Valley mist-shrouded blighted forest
      [
        [1138, 344],
        [1178, 332],
        [1224, 346],
        [1258, 372],
        [1246, 414],
        [1260, 456],
        [1224, 476],
        [1184, 462],
        [1146, 472],
        [1132, 434],
        [1148, 392],
      ],
      // Far-eastern coastal woodlands east of Terata ridge
      [
        [1304, 358],
        [1346, 344],
        [1382, 372],
        [1368, 414],
        [1384, 452],
        [1342, 466],
        [1302, 444],
        [1316, 402],
      ],
      // Hellsport coastal rain woods north of the Wasting
      [
        [1084, 642],
        [1138, 630],
        [1196, 642],
        [1226, 664],
        [1186, 678],
        [1136, 668],
        [1092, 676],
        [1070, 658],
      ],
    ],
    // Multi-lobed concave volcanic & basalt wastes (zero rectangles)
    deserts: [
      // Shaitan's Valley volcanic ash plain north of Black Ridge
      [
        [252, 96],
        [306, 68],
        [362, 82],
        [424, 74],
        [478, 114],
        [446, 158],
        [394, 146],
        [342, 162],
        [288, 148],
        [244, 134],
      ],
      // The Wasting — black basalt plain & white carnivorous trees
      [
        [1092, 712],
        [1148, 688],
        [1214, 712],
        [1282, 688],
        [1336, 724],
        [1308, 764],
        [1334, 806],
        [1274, 824],
        [1212, 796],
        [1150, 822],
        [1096, 788],
        [1078, 746],
      ],
      // Black Lands — volcanic crystal basin south of the Wasting
      [
        [1108, 842],
        [1174, 818],
        [1238, 842],
        [1308, 820],
        [1336, 864],
        [1296, 908],
        [1234, 892],
        [1172, 912],
        [1112, 896],
        [1090, 866],
      ],
    ],
    marshes: [
      // Southern Rakhland barrier swamps
      [
        [478, 782],
        [522, 764],
        [572, 774],
        [594, 802],
        [562, 826],
        [514, 810],
        [474, 818],
      ],
      // Mercia reedy delta marshes blunting Inland Sea tsunamis
      [
        [1078, 198],
        [1118, 186],
        [1164, 198],
        [1156, 222],
        [1114, 218],
        [1074, 214],
      ],
    ],
    roads: [
      // West-to-East Autarchy Highway (Ganji -> Divider Pass -> Merentha -> Jaggonath -> Faraday)
      {
        name: "Autarchy Road",
        kind: "highway",
        points: [
          [78, 622],
          [138, 642],
          [192, 656],
          [228, 668],
          [270, 678],
          [312, 688],
          [348, 738],
          [378, 784],
          [394, 818],
        ],
      },
      // West-Bank Road to Kale via Briand
      {
        name: "Kale Road",
        kind: "road",
        points: [
          [312, 688],
          [306, 646],
          [302, 608],
          [304, 560],
          [308, 514],
        ],
      },
      // East-Bank Stekkis track via Lasta to Seth
      {
        kind: "road",
        points: [
          [312, 688],
          [344, 668],
          [368, 648],
          [382, 584],
          [390, 518],
        ],
      },
      // Forest & Raksha Valley road (Mordreth -> Sheva -> Sattin)
      {
        name: "Raksha Road",
        kind: "road",
        points: [
          [264, 408],
          [318, 374],
          [378, 326],
          [426, 304],
          [484, 344],
          [536, 404],
        ],
      },
      // Novatlantic eastward ocean crossing (Golden Glory)
      {
        kind: "sealane",
        points: [
          [394, 818],
          [484, 864],
          [614, 796],
          [704, 638],
          [748, 502],
          [814, 404],
          [854, 318],
          [912, 236],
          [1032, 242],
          [1134, 242],
        ],
      },
      // Southern westbound return lane via Fire Islands (God's Mercy)
      {
        kind: "sealane",
        points: [
          [1134, 242],
          [1008, 250],
          [886, 258],
          [856, 464],
          [822, 594],
          [762, 668],
          [646, 756],
          [518, 836],
          [394, 818],
        ],
      },
      // Sea of Dreams smuggler crossing (Desert Queen)
      {
        kind: "sealane",
        points: [
          [1166, 514],
          [1152, 574],
          [1134, 634],
        ],
      },
      // Coastal eastern lane north from Freeshore (Silver Siren)
      {
        kind: "sealane",
        points: [
          [974, 724],
          [918, 624],
          [944, 504],
          [996, 434],
          [916, 362],
          [892, 274],
          [986, 244],
          [1134, 242],
        ],
      },
    ],
  };

  // ── 3. Settlements, Estimates, Progressive Zoom Details, Titles & Regions ────
  const places = {
    settlements: {
      // Western Continent — North of Serpent Straits
      "Colony Camp": { at: [154, 234], offset: [-10, 4], kind: "camp" },
      "Landing Module": { at: [186, 214], offset: [10, 4], minZoom: 1.8, kind: "ruin" },
      Palisade: { at: [124, 224], offset: [-10, -6], minZoom: 2.0, kind: "fortress" },
      "Southwest Forest": { at: [126, 266], offset: [-10, 6], minZoom: 2.0, kind: "landmark" },
      "Northern Woods": { at: [154, 182], offset: [-10, -4], minZoom: 2.0, kind: "landmark" },
      "Ian’s Clearing": { at: [190, 174], offset: [10, -4], minZoom: 2.0, kind: "landmark" },
      "Southern Gate": { at: [156, 268], offset: [10, 8], minZoom: 2.0, kind: "landmark" },
      "Mount Shaitan": { at: [356, 102], offset: [12, 4], major: true, kind: "landmark" },
      "Black Ridge Pass": { at: [352, 184], offset: [-8, -16], major: true, kind: "pass" },
      "The Hunter’s Keep": { at: [304, 294], offset: [-12, 4], major: true, kind: "fortress" },
      "Rural Farmhouse": { at: [196, 344], offset: [-10, 4], minZoom: 2.0, kind: "camp" },
      "Forest Borderlands": { at: [234, 356], offset: [-10, 10], minZoom: 2.0, kind: "battlefield" },
      "Moonlit Clearing": { at: [262, 322], offset: [-10, -6], minZoom: 2.0, kind: "landmark" },
      "Stream Bed": { at: [288, 352], offset: [10, 8], minZoom: 2.0, kind: "landmark" },
      "Deep Forest": { at: [328, 248], offset: [10, -4], minZoom: 2.0, kind: "landmark" },
      "River Lethe": { at: [378, 326], offset: [-10, 16], kind: "landmark" },
      Sheva: { at: [426, 304], offset: [10, -4], kind: "city" },
      "Raksha Valley": { at: [484, 344], offset: [10, 4], kind: "landmark" },
      Sattin: { at: [536, 404], offset: [10, -4], kind: "port" },
      Mordreth: { at: [264, 408], offset: [-10, -4], kind: "port" },

      // Serpent Straits
      Morgot: { at: [274, 456], offset: [-12, 4], kind: "port" },

      // Western Continent — South of Serpent Straits & Rakhlands
      "Ganji-on-the-Cliffs": { at: [78, 628], offset: [12, 4], major: true, kind: "capital" },
      Merentha: { at: [228, 668], offset: [10, -8], major: true, kind: "fortress" },
      Jaggonath: { at: [312, 688], offset: [12, 6], major: true, kind: "capital" },
      Briand: { at: [302, 608], offset: [-10, 4], kind: "fortress" },
      Lasta: { at: [368, 648], offset: [10, 4], kind: "port" },
      Kale: { at: [308, 514], offset: [-12, 12], major: true, kind: "port" },
      Seth: { at: [390, 518], offset: [10, 10], kind: "port" },
      Faraday: { at: [394, 818], offset: [-12, 6], major: true, kind: "port" },
      "Rakhland Shore": { at: [546, 494], offset: [10, 4], minZoom: 1.5, kind: "camp" },
      "Achron River": { at: [514, 544], offset: [10, 4], kind: "landmark" },
      "Hesseth’s Camp": { at: [546, 654], offset: [-10, 12], major: true, kind: "camp" },
      "Citadel of Lema": { at: [616, 606], offset: [-12, -12], major: true, kind: "fortress" },

      // Novatlantic Ocean
      "Fire Islands": { at: [762, 668], offset: [12, 4], kind: "landmark" },

      // Eastern Continent & Southern Continent
      Mercia: { at: [1134, 242], offset: [12, 6], major: true, kind: "capital" },
      "Guardian Mountain": { at: [1196, 184], offset: [10, -4], minZoom: 1.6, kind: "landmark" },
      Penitencia: { at: [966, 348], offset: [10, 4], kind: "city" },
      "Kierstaad Keep": { at: [1014, 418], offset: [-12, 6], major: true, kind: "fortress" },
      "Terata Island": { at: [1202, 418], offset: [12, 4], major: true, kind: "ruin" },
      Esperanova: { at: [1166, 514], offset: [12, 6], major: true, kind: "port" },
      Hellsport: { at: [1134, 634], offset: [12, 4], major: true, kind: "port" },
      "The Wasting": { at: [1192, 742], offset: [10, 4], kind: "landmark" },
      Freeshore: { at: [974, 724], offset: [-12, 4], major: true, kind: "port" },
      "Citadel of the Undying Prince": { at: [1144, 862], offset: [14, 6], major: true, kind: "fortress" },
    },
    estimates: {
      "Erna Orbit": [76, 128],
      "Tarrant’s Hell": [234, 774],
      "The Shelf": [484, 864],
      Novatlantis: [748, 502],
      "Eastern Gate": [854, 318],
      "Sea of Dreams": [1152, 574],
    },
    details: {
      "Naigra Falls": [350, 566, 1.4, "landmark"],
      "Gastine Pass": [472, 182, 1.4, "pass"],
      "Sansha Crater": [596, 696, 1.5, "landmark"],
      "Southern Pass": [466, 706, 1.6, "pass"],
      Hade: [392, 424, 1.6, "port"],
      Asmody: [448, 434, 1.6, "port"],
      "Jaggonath Cathedral": [320, 680, 2.0, "fort"],
      "Fae Shoppe": [302, 694, 2.1, "town"],
      "Temple of Pleasure": [292, 672, 2.0, "ruin"],
      "Gresham’s Shop": [324, 698, 2.2, "town"],
      "Senzei’s House": [306, 706, 2.2, "town"],
      Almarand: [944, 314, 1.5, "port"],
      "Lural Protectorate": [1054, 344, 1.6, "town"],
      Especia: [1006, 464, 1.7, "port"],
      Tranquila: [1034, 488, 1.7, "port"],
      Shalona: [1068, 508, 1.7, "port"],
      "Inland Sea Gate": [918, 236, 1.5, "port"],
      "Black Lands Canyon": [1178, 796, 1.6, "pass"],
    },
    titles: {
      "WESTERN MATRIARCHY": [122, 774, 0, 10, "polity"],
      "EASTERN AUTARCHY": [290, 748, 0, 15, "polity"],
      "THE RAKHLANDS": [562, 728, 0, 14, "polity"],
      "EASTERN CONTINENT": [1262, 66, 0, 18, "polity"],
      "SOUTHERN CONTINENT": [1266, 926, 0, 16, "polity"],
      "NOVATLANTIC OCEAN": [746, 366, -12, 21, "sea"],
      "Serpent Straits": [440, 464, -8, 12, "sea"],
      "Inland Sea": [1016, 236, -4, 13, "sea"],
      "Sea of Dreams": [1268, 576, 2, 14, "sea"],
      "Forbidden Forest": [288, 222, -4, 14, "forest"],
      "Divider Mountains": [174, 566, -86, 11, "range"],
      "Worldsend Mountains": [448, 634, -86, 11, "range"],
      "Black Ridge": [448, 162, 2, 13, "range"],
      "The Canopy": [676, 548, 84, 11, "warning"],
      "Stekkis River": [372, 594, -76, 11, "river"],
      "Plain of Sheva": [468, 266, -3, 11, "plain"],
      Novatlantis: [754, 564, -8, 12, "range"],
      "Black Lands": [1262, 816, 0, 13, "desert"],
      "Black Lands River": [1100, 796, 30, 10, "river"],
    },
    regions: {
      "Year 1 Colony Plateau": [56, 112, 210, 200],
      "Forbidden Forest & Shaitan": [178, 56, 424, 396],
      "Eastern Autarchy & Stekkis": [64, 486, 392, 386],
      "The Rakhlands & Lema": [444, 460, 244, 388],
      "Mercia, Protectorates & Terata": [872, 148, 434, 404],
      "Wasting & Black Lands": [920, 526, 456, 404],
    },
  };

  // ── 4. Passages (Strictly Undirected Where Walked Both Ways; Explicit Breaks for Jumps) ──
  const passages = [
    // Western Continent — Human Realms & Forest (B1, B3)
    { from: "Ganji-on-the-Cliffs", to: "Jaggonath", mode: "land", via: [[174, 654], [254, 676]] },
    { from: "Merentha", to: "Jaggonath", mode: "land", via: [[264, 678]] },
    { from: "Jaggonath", to: "Briand", mode: "land", via: [[306, 646]] },
    { from: "Briand", to: "Kale", mode: "land", via: [[304, 560]] },
    { from: "Jaggonath", to: "Kale", mode: "land", via: [[284, 608], [292, 558]] },
    { from: "Jaggonath", to: "Lasta", mode: "land", via: [[342, 668]] },
    { from: "Lasta", to: "Seth", mode: "land", via: [[382, 584]] },
    { from: "Kale", to: "Morgot", mode: "sea", via: [[296, 484]] },
    { from: "Morgot", to: "Mordreth", mode: "sea", via: [[270, 432]] },
    { from: "Kale", to: "Mordreth", mode: "sea", via: [[294, 462]] },
    { from: "Morgot", to: "The Hunter’s Keep", mode: "land", via: [[272, 392], [286, 344]] },
    { from: "Mordreth", to: "The Hunter’s Keep", mode: "land", via: [[282, 356]] },
    { from: "The Hunter’s Keep", to: "Sheva", mode: "land", via: [[364, 294]] },
    { from: "The Hunter’s Keep", to: "Sattin", mode: "land", via: [[394, 336], [472, 376]] },
    { from: "Sheva", to: "Sattin", mode: "land", via: [[482, 356]] },
    { from: "Seth", to: "Raksha Valley", mode: "sea", via: [[422, 464], [454, 404]] },
    { from: "Raksha Valley", to: "Black Ridge Pass", mode: "land", via: [[442, 248], [394, 208]] },
    { from: "Black Ridge Pass", to: "Mount Shaitan", mode: "land", via: [[354, 144]] },
    { from: "The Hunter’s Keep", to: "River Lethe", mode: "land", via: [[344, 310]] },
    { from: "River Lethe", to: "Black Ridge Pass", mode: "land", via: [[366, 256]] },
    { from: "River Lethe", to: "Merentha", mode: "land", via: [[322, 456], [268, 568]] },
    { from: "Mount Shaitan", to: "Merentha", mode: "air", via: [[274, 346], [238, 514]] },
    { from: "Faraday", to: "The Hunter’s Keep", mode: "air", via: [[428, 608], [368, 412]] },
    { from: "Faraday", to: "Jaggonath", mode: "land", via: [[356, 754]] },
    { from: "Jaggonath", to: "Black Ridge Pass", mode: "air", via: [[332, 434]] },

    // Rakhlands & Canopy (B1)
    { from: "Sattin", to: "Rakhland Shore", mode: "sea", via: [[542, 452]] },
    { from: "Rakhland Shore", to: "Achron River", mode: "land", via: [[524, 524]] },
    { from: "Achron River", to: "Hesseth’s Camp", mode: "land", via: [[530, 598]] },
    { from: "Rakhland Shore", to: "Kale", mode: "land", via: [[468, 538], [392, 544]] },
    { from: "Sattin", to: "Faraday", mode: "land", via: [[442, 466], [428, 636]] },
    { from: "Jaggonath", to: "Mordreth", mode: "land", via: [[292, 558], [284, 468]] },
    { from: "Morgot", to: "Achron River", mode: "sea", via: [[402, 474], [496, 488]] },
    { from: "Hesseth’s Camp", to: "Citadel of Lema", directed: true, mode: "land", via: [[588, 622]] },
    {
      from: "Citadel of Lema",
      to: "Hesseth’s Camp",
      directed: true,
      break: curly("After Tarrant’s coldfire crater collapses the eastern range, the text jumps nearly two hundred wintry miles back across the plains to Hesseth’s camp."),
    },
    { from: "Hesseth’s Camp", to: "Faraday", mode: "land", via: [[482, 742], [434, 796]] },
    { from: "Hesseth’s Camp", to: "The Hunter’s Keep", mode: "air", via: [[462, 464], [386, 362]] },

    // Off-page abductions, Hell & secret tunnel breaks (B1, B3)
    {
      from: "Jaggonath",
      to: "The Hunter’s Keep",
      directed: true,
      break: curly("Calesta abducts Narilka Lessing out of Jaggonath and looses her inside Tarrant’s Forest as living bait."),
    },
    {
      from: "The Hunter’s Keep",
      to: "Jaggonath",
      directed: true,
      break: curly("Spared by Tarrant with his golden medallion, Narilka makes her way south from the Forest back to Jaggonath."),
    },
    {
      from: "Jaggonath",
      to: "Tarrant’s Hell",
      directed: true,
      break: curly("On true night Karril opens the Iezu perception plane from Tarrant’s boarded basement onto the volcanic wastes of the Unnamed’s realm."),
    },
    {
      from: "Tarrant’s Hell",
      to: "Jaggonath",
      directed: true,
      break: curly("Winning a one-longmonth reprieve from the Unnamed, Karril leads Damien and scarred Gerald Tarrant directly back to her temple cellar in Jaggonath."),
    },
    {
      from: "Mount Shaitan",
      to: "The Hunter’s Keep",
      directed: true,
      break: curly("After Damien heals mortal Tarrant on Black Ridge’s slope, the narrative skips into Tarrant’s secret subterranean tunnel emerging beneath his Forest keep."),
    },

    // Novatlantic Ocean & Three-Continent Sea Lanes (B2, B3)
    { from: "Faraday", to: "The Shelf", mode: "sea", via: [[440, 844]] },
    { from: "The Shelf", to: "Novatlantis", mode: "sea", via: [[614, 788], [704, 636]] },
    { from: "Faraday", to: "Novatlantis", mode: "sea", via: [[558, 766], [678, 616]] },
    { from: "Novatlantis", to: "Eastern Gate", mode: "sea", via: [[812, 406]] },
    { from: "Eastern Gate", to: "Mercia", mode: "sea", via: [[912, 236], [1032, 242]] },
    { from: "Eastern Gate", to: "Penitencia", mode: "sea", via: [[904, 344]] },
    { from: "Penitencia", to: "Guardian Mountain", mode: "air", via: [[1094, 266]] },
    { from: "Guardian Mountain", to: "Mercia", mode: "air", via: [[1166, 212]] },
    { from: "Jaggonath", to: "Guardian Mountain", mode: "air", via: [[686, 434], [954, 246]] },
    { from: "Mercia", to: "Fire Islands", mode: "sea", via: [[918, 248], [848, 496]] },
    { from: "Fire Islands", to: "Faraday", mode: "sea", via: [[638, 762], [516, 838]] },

    // Eastern Continent & Southern Continent (B2)
    { from: "Mercia", to: "Kierstaad Keep", mode: "land", via: [[1072, 318], [1046, 368]] },
    { from: "Kierstaad Keep", to: "Terata Island", mode: "land", via: [[1112, 416]] },
    { from: "Guardian Mountain", to: "Terata Island", mode: "air", via: [[1214, 304]] },
    { from: "Terata Island", to: "Esperanova", mode: "land", via: [[1186, 466]] },
    { from: "Esperanova", to: "Sea of Dreams", mode: "sea", via: [[1158, 544]] },
    { from: "Sea of Dreams", to: "Hellsport", mode: "sea", via: [[1142, 604]] },
    { from: "Hellsport", to: "The Wasting", mode: "land", via: [[1164, 686]] },
    { from: "The Wasting", to: "Citadel of the Undying Prince", mode: "river", via: [[1184, 798]] },
    { from: "Terata Island", to: "Citadel of the Undying Prince", mode: "air", via: [[1248, 634]] },
    {
      from: "Citadel of the Undying Prince",
      to: "Freeshore",
      directed: true,
      break: curly("Following Jenseny’s binding of Iso Rashi, the narrative cuts directly across the western mountains from the crystal citadel to Freeshore harbor."),
    },
    { from: "Freeshore", to: "Kierstaad Keep", mode: "sea", via: [[918, 604], [946, 488]] },
    { from: "Freeshore", to: "Mercia", mode: "sea", via: [[908, 566], [898, 326], [998, 246]] },

    // Year 1 Colony Plateau (NB & B2 Prologue)
    { from: "Erna Orbit", to: "Landing Module", mode: "air", via: [[128, 166]] },
    { from: "Erna Orbit", to: "Southwest Forest", mode: "air", via: [[96, 198]] },
    { from: "Landing Module", to: "Colony Camp", mode: "land", via: [[168, 224]] },
    { from: "Colony Camp", to: "Southwest Forest", mode: "land", via: [[138, 248]] },
    { from: "Southwest Forest", to: "Palisade", mode: "land", via: [[124, 244]] },
    { from: "Southwest Forest", to: "Northern Woods", mode: "land", via: [[118, 212]] },
    { from: "Southwest Forest", to: "Landing Module", mode: "land", via: [[156, 240]] },
    { from: "Colony Camp", to: "Palisade", mode: "land", via: [[138, 228]] },
    { from: "Palisade", to: "Northern Woods", mode: "land", via: [[136, 200]] },
    { from: "Colony Camp", to: "Northern Woods", mode: "land", via: [[154, 206]] },
    { from: "Northern Woods", to: "Ian’s Clearing", mode: "land", via: [[172, 178]] },
    { from: "Colony Camp", to: "Ian’s Clearing", mode: "land", via: [[172, 202]] },
    { from: "Landing Module", to: "Ian’s Clearing", mode: "land", via: [[188, 194]] },
    { from: "Palisade", to: "Southern Gate", mode: "land", via: [[138, 250]] },
    { from: "Colony Camp", to: "Southern Gate", mode: "land", via: [[154, 250]] },
    { from: "Ian’s Clearing", to: "Southern Gate", mode: "land", via: [[174, 224]] },

    // Dominion Year 613 Forest Theater (DOM)
    { from: "Rural Farmhouse", to: "Forest Borderlands", mode: "land", via: [[214, 350]] },
    { from: "Forest Borderlands", to: "Moonlit Clearing", mode: "land", via: [[246, 338]] },
    { from: "Forest Borderlands", to: "Stream Bed", mode: "land", via: [[260, 356]] },
    { from: "Moonlit Clearing", to: "Stream Bed", mode: "land", via: [[276, 338]] },
    { from: "Stream Bed", to: "Deep Forest", mode: "land", via: [[312, 304]] },
    { from: "Moonlit Clearing", to: "Deep Forest", mode: "land", via: [[294, 282]] },
  ];

  // ── 5. Five Volume Books (100% Unit Coverage: 170 / 170 Primary Units) ───────

  // BOOK 1: Black Sun Rising (48/48 units: B1_PRO, B1_01..B1_46, B1_EPI)
  const book01 = buildBook({
    title: "Black Sun Rising",
    limits:
      "Covers all 48 chapters, prologue, and epilogue of Black Sun Rising across the Western Continent, Serpent Straits, Forbidden Forest, and Rakhlands. Every character travels solo on their own track; Damien Vryce leads as the unbroken major route.",
    rawRoutes: [
      {
        name: "Damien Vryce",
        major: true,
        tint: "#285884",
        time: "Oct 1246 – Mar 1247 A.S. · Ch. 1–46 & Epilogue",
        note: "Warrior-priest Damien Vryce crosses the Divider Mountains to Jaggonath, tracks Ciani’s memory-thieves north through the Hunter’s Keep and across the Canopy into the Rakhlands, shatters the Citadel of Lema, and sails east from Faraday.",
        visits: [
          {
            id: "bsr-damien/ganji",
            place: "Ganji-on-the-Cliffs",
            label: "Commission from the western Matriarch",
            locator: "Black Sun Rising · Ch. 1–2",
            note: "Bearing the western Matriarch’s sealed commission and a gold-flame sword hilt, Damien rides out of Ganji-on-the-Cliffs across the storm-haunted Divider Mountains toward the Eastern Autarchy.",
            cites: [CITE.B1_01, CITE.B1_02],
          },
          {
            id: "bsr-damien/jaggonath",
            place: "Jaggonath",
            label: "Fae Shoppe blast and relic Fire",
            locator: "Black Sun Rising · Ch. 1–14",
            note: "Damien meets loremaster Ciani, survives an urban quake, uncovers Senzei’s sacrifice of the Fae Shoppe after raiders steal Ciani’s Sight, studies 41–131 A.S. rakh sketches, and receives Solar-fae Fire from Patriarch Jaxom IV.",
            cites: [
              CITE.B1_01,
              CITE.B1_02,
              CITE.B1_05,
              CITE.B1_07,
              CITE.B1_08,
              CITE.B1_10,
              CITE.B1_12,
              CITE.B1_13,
              CITE.B1_14,
            ],
            links: [
              TIMELINE_LINK("Damien arrives in Jaggonath", "cf-bsr-jaggonath"),
              TIMELINE_LINK("Fae Shoppe sacrificial block", "cf-bsr-shoppe"),
              PHASE_LINK("Fae Shoppe block working", "work-shoppe-block"),
            ],
          },
          {
            id: "bsr-damien/briand",
            place: "Briand",
            label: "First encounter with Gerald Tarrant",
            locator: "Black Sun Rising · Ch. 15–17",
            note: "Inside Briand’s warded stockade dae, Damien meets pale Gerald Tarrant diagnosing a blackout-stricken boy and grows suspicious when Senzei’s morning Shared Sight reveals Tarrant’s footprints ending in sun-drinking black scars.",
            cites: [CITE.B1_15, CITE.B1_17],
          },
          {
            id: "bsr-damien/kale",
            place: "Kale",
            label: "Anti-Sun roof battle and harbor pact",
            locator: "Black Sun Rising · Ch. 19–21",
            note: "After slaying newborn demonlings summoned by the Forest’s Anti-Sun pull atop Kale’s cliffside inn, Damien meets Tarrant on the nocturnal piers and accepts his passage aboard a steam-sail craft bound for Morgot.",
            cites: [CITE.B1_19, CITE.B1_21],
          },
          {
            id: "bsr-damien/morgot",
            place: "Morgot",
            label: "Caldera rim ambush and betrayal",
            locator: "Black Sun Rising · Ch. 21–22",
            note: "When rakh ambushers strike outside Morgot’s rim inn and a veiled woman’s tidal wave paralyzes the clearing, Damien catches Tarrant feeding on Ciani before the adept vanishes northward with her.",
            cites: [CITE.B1_21, CITE.B1_22],
          },
          {
            id: "bsr-damien/mordreth",
            place: "Mordreth",
            label: "Fire-dipped bolts across the ferry",
            locator: "Black Sun Rising · Ch. 22",
            note: "Dripping precious Church Fire onto split crossbow bolts aboard the Mordreth ferry, Damien spurs past the bleak mining town and trappers’ camp into the Forbidden Forest despite feverish Senzei’s wounds.",
            cites: [CITE.B1_22],
          },
          {
            id: "bsr-damien/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Unmasking the Founding Prophet",
            locator: "Black Sun Rising · Ch. 24–28",
            note: "Escorted through shadow-beast ambushes by an albino servant to a black glass keep, Damien learns Tarrant is both the Forest Hunter and the Church’s Founding Prophet, sees Senzei healed, and joins his eastern trek.",
            cites: [CITE.B1_24, CITE.B1_25, CITE.B1_28],
            links: [TIMELINE_LINK("Prophet unmasked in the keep", "cf-bsr-forest-keep")],
          },
          {
            id: "bsr-damien/sheva",
            place: "Sheva",
            label: "Decoy trap outside the treeline",
            locator: "Black Sun Rising · Ch. 26–28",
            note: "While six rakhlands ambushers slaughter Tarrant’s three human decoys on the road south, Damien exits the Forest’s eastern border at dawn and rests in whitewashed Sheva before crossing Raksha Valley.",
            cites: [CITE.B1_26, CITE.B1_28],
          },
          {
            id: "bsr-damien/sattin",
            place: "Sattin",
            label: "Chartering passage across the Serpent",
            locator: "Black Sun Rising · Ch. 28",
            note: "Following River Lethe southeast through Raksha Valley to tourist-packed Sattin, Damien rides aboard a shallow-draft paddlewheel vessel on the syzygy tide toward the dark mirage of the Canopy.",
            cites: [CITE.B1_28],
          },
          {
            id: "bsr-damien/rakhland-shore",
            place: "Rakhland Shore",
            label: "Fear-link forged beneath the Canopy",
            locator: "Black Sun Rising · Ch. 28–30",
            note: "Landing east of the Achron over submerged ledges, Damien allows the collapsed Hunter to feed through a psychic link on his nightmares so Tarrant can survive, then studies his 1,200-year Earth-ship survey map.",
            cites: [CITE.B1_28, CITE.B1_30],
          },
          {
            id: "bsr-damien/achron",
            place: "Achron River",
            label: "Canyon earthquake and rakh capture",
            locator: "Black Sun Rising · Ch. 30–32",
            note: "Trekking upstream along cliff ledges above Achron’s roaring waterfall, Damien is thrown into freezing rapids when an earthquake collapses the gorge wall, forcing surrender to spear-bearing rakh led by the Morgot woman.",
            cites: [CITE.B1_30, CITE.B1_32],
            links: [TIMELINE_LINK("Achron canyon quake and capture", "cf-bsr-achron-camp")],
          },
          {
            id: "bsr-damien/hesseth-camp",
            place: "Hesseth’s Camp",
            label: "Khrast truce and eastern outfitting",
            locator: "Black Sun Rising · Ch. 32–33",
            note: "Inside the tent village on black-soiled prairie, khrast elders hear a Lema refugee’s terror-cleared account and equip the four humans with horned xandu and guide Hesseth sa-Restrath for the eastern push.",
            cites: [CITE.B1_32, CITE.B1_33],
          },
          {
            id: "bsr-damien/lema",
            place: "Citadel of Lema",
            label: "Senzei’s death and Lema’s collapse",
            locator: "Black Sun Rising · Ch. 34–45",
            note: "After Senzei dies drinking Fire in the eastern pass, Damien follows the pierced Lost One beneath Lema, rescues burned Tarrant from eternal fissure flame, stalls the Master while quake-wards break, and escapes the sunlit crater.",
            cites: [
              CITE.B1_34,
              CITE.B1_36,
              CITE.B1_38,
              CITE.B1_40,
              CITE.B1_41,
              CITE.B1_43,
              CITE.B1_44,
              CITE.B1_45,
            ],
            links: [
              TIMELINE_LINK("Senzei’s death in eastern pass", "cf-senzei"),
              TIMELINE_LINK("Fall of the Citadel of Lema", "cf-bsr-lema-fall"),
            ],
          },
          {
            id: "bsr-damien/hesseth-return",
            place: "Hesseth’s Camp",
            label: "Ciani’s new calling and parting oath",
            locator: "Black Sun Rising · Ch. 46",
            note: "Returning nearly two hundred snowy miles from the shattered range, Damien watches restored Ciani choose life as a rakhlands loremaster while scarred Tarrant refuses to risk the earth-fae-dead eastern ocean.",
            cites: [CITE.B1_46],
          },
          {
            id: "bsr-damien/faraday",
            place: "Faraday",
            label: "Embarkation aboard Golden Glory",
            locator: "Black Sun Rising · Epilogue",
            note: "Waiting on the rubble shelf above Faraday’s piers as Golden Glory prepares to clear the Shelf on a double ebb tide, Damien is joined at the last hour by a healed Tarrant hunting Calesta.",
            cites: [CITE.B1_EPI],
            links: [TIMELINE_LINK("Golden Glory sails from Faraday", "cf-bsr-faraday-sail")],
          },
        ],
      },
      {
        name: "Gerald Tarrant",
        tint: "#5c2734",
        time: "~347 A.S. & Oct 1246 – Mar 1247 A.S. · Prologue – Epilogue",
        note: "First Neocount of Merentha seals a nine-century dark compact, hunts Ciani’s assailants across the Rakhlands, shatters the Master of Lema’s fault wards, and sails east after Calesta’s Forest treachery.",
        visits: [
          {
            id: "bsr-tarrant/merentha",
            place: "Merentha",
            label: "Sacrifice beneath Merentha Castle",
            locator: "Black Sun Rising · Prologue",
            note: "Facing Church condemnation and imminent death in his ivory keep’s subterranean cavern, Neocount Gerald Tarrant sacrifices wife Almea and children Tory and Alix to bind a nine-century compact with the Unnamed.",
            cites: [CITE.B1_PRO],
            links: [
              TIMELINE_LINK("Tarrant’s Sacrifice at Merentha", "cf-merentha-sacrifice"),
              PHASE_LINK("Merentha blood compact", "work-merentha-pact"),
            ],
          },
          {
            id: "bsr-tarrant/jaggonath",
            place: "Jaggonath",
            label: "Escorting Narilka and swearing to Karril",
            locator: "Black Sun Rising · Ch. 3, 5, 11",
            note: "Walking young silversmith Narilka safely home through dusk dark-fae, Tarrant diagnoses seismic stress in the Forest and Rakhlands before swearing to Iezu Karril at the Temple of Pleasure never to harm Ciani.",
            cites: [CITE.B1_03, CITE.B1_05, CITE.B1_11],
          },
          {
            id: "bsr-tarrant/briand",
            place: "Briand",
            label: "Testing blood in Briand’s dae",
            locator: "Black Sun Rising · Ch. 15",
            note: "Entering Briand’s hostelry after curfew, Tarrant tastes a comatose boy’s blood to diagnose blackout addiction and strips away the boy’s hollow husk, leaving sun-drinking footsteps down the northern road.",
            cites: [CITE.B1_15],
          },
          {
            id: "bsr-tarrant/kale",
            place: "Kale",
            label: "Flashing the Hunter’s gold medallion",
            locator: "Black Sun Rising · Ch. 19, 21",
            note: "Stepping onto Kale’s midnight piers, Tarrant flashes his Forest medallion to bend a frightened captain to his terms and boards with Damien, Senzei, and Ciani across the earth-fae-dead Serpent.",
            cites: [CITE.B1_19, CITE.B1_21],
          },
          {
            id: "bsr-tarrant/morgot",
            place: "Morgot",
            label: "Tidal hunger on the caldera rim",
            locator: "Black Sun Rising · Ch. 21",
            note: "Overwhelmed when Hesseth’s rainbow tidal wave snaps his restraint during the rim-inn ambush, Tarrant bites Ciani’s throat and carries her north across the channel toward his Forest sanctuary.",
            cites: [CITE.B1_21],
          },
          {
            id: "bsr-tarrant/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Healing Senzei and launching decoys",
            locator: "Black Sun Rising · Ch. 25, 27–28",
            note: "In his black Revivalist keep replicating Merentha, Tarrant purges Senzei’s infection with dark-fae worms, launches three human decoys toward Sheva to dupe rakh watchers, and leaves Amoril guarding the Forest.",
            cites: [CITE.B1_25, CITE.B1_27, CITE.B1_28],
          },
          {
            id: "bsr-tarrant/sattin",
            place: "Sattin",
            label: "Facing the Canopy’s void",
            locator: "Black Sun Rising · Ch. 28",
            note: "Staring southward from a rocky hill above Sattin at the Canopy’s wall of nonexistence, Tarrant bricks himself inside a boat cabin while crossing the Serpent to endure the severance of his Forest bond.",
            cites: [CITE.B1_28],
          },
          {
            id: "bsr-tarrant/rakhland-shore",
            place: "Rakhland Shore",
            label: "Surviving through Damien’s fear",
            locator: "Black Sun Rising · Ch. 28, 30",
            note: "Collapsed behind a coastal boulder after crossing the Canopy, Tarrant recovers by feeding on Damien’s battlefield nightmare and unrolls his preserved 1,200-year Earth-ship tectonic chart.",
            cites: [CITE.B1_28, CITE.B1_30],
          },
          {
            id: "bsr-tarrant/achron",
            place: "Achron River",
            label: "Sword lost in the canyon quake",
            locator: "Black Sun Rising · Ch. 30, 32",
            note: "Swept into the Achron rapids without his coldfire sword, Tarrant submits to rakh spears before bursting into white-winged predator form over the autumn plateau rim.",
            cites: [CITE.B1_30, CITE.B1_32],
          },
          {
            id: "bsr-tarrant/hesseth-camp",
            place: "Hesseth’s Camp",
            label: "Drawing truth from Lema’s refugee",
            locator: "Black Sun Rising · Ch. 32–33",
            note: "Holding off armed khrast guards with coldfire eyes until sunrise, Tarrant steadies a traumatized Lema refugee through terror-linked speech to expose the eastern stronghold’s fault-line mystery.",
            cites: [CITE.B1_32, CITE.B1_33],
          },
          {
            id: "bsr-tarrant/lema",
            place: "Citadel of Lema",
            label: "Fire torture and sunlit crater blast",
            locator: "Black Sun Rising · Ch. 34–35, 37, 41–45",
            note: "Snared in Lost Ones’ caverns by an illusion of murdered Almea and chained over eternal fissure flame, Tarrant recovers after Damien’s rescue, shatters Lema’s triple-fault quake-wards, and blasts open a sunlit escape crater.",
            cites: [CITE.B1_34, CITE.B1_35, CITE.B1_37, CITE.B1_41, CITE.B1_42, CITE.B1_43, CITE.B1_45],
          },
          {
            id: "bsr-tarrant/hesseth-return",
            place: "Hesseth’s Camp",
            label: "Scorched refusal on snowy plains",
            locator: "Black Sun Rising · Ch. 46",
            note: "Emerging from moonlight two hundred miles west of the collapsed peaks, Tarrant lifts his cloak to show an arm flayed to bone by sunlight and swears he will never cross the earth-fae-dead Novatlantic.",
            cites: [CITE.B1_46],
          },
          {
            id: "bsr-tarrant/keep-epilogue",
            place: "The Hunter’s Keep",
            label: "Calesta’s bait and broken restraint",
            locator: "Black Sun Rising · Epilogue",
            note: "Healed upon his Merentha-replica worktable, Tarrant tracks a captive woman Calesta released in his woods—only to recognize Narilka from Jaggonath, spare her with his gold medallion, and vow vengeance on Calesta.",
            cites: [CITE.B1_EPI],
          },
          {
            id: "bsr-tarrant/faraday",
            place: "Faraday",
            label: "Joining the eastern ship at dusk",
            locator: "Black Sun Rising · Epilogue",
            note: "Descending the overlook trail above Faraday’s harbor with one hour before Golden Glory clears the Shelf, Tarrant reverses his refusal and joins Damien’s hunt across the ocean.",
            cites: [CITE.B1_EPI],
          },
        ],
      },
      {
        name: "Ciani of Faraday",
        tint: "#2e7a62",
        time: "Oct 1246 – Mar 1247 A.S. · Ch. 1–46",
        note: "Neutral adept Ciani of Faraday loses her Sight and memories in Jaggonath, crosses the Forest and Canopy with Damien and Tarrant, reclaims her stolen lore at Lema, and stays among the rakh.",
        visits: [
          {
            id: "bsr-ciani/jaggonath",
            place: "Jaggonath",
            label: "Fae-map lore and stolen Sight",
            locator: "Black Sun Rising · Ch. 1, 5, 8–10, 12",
            note: "Unrolling her vellum fae-map for Damien at the Fae Shoppe, Ciani survives a true-night assault by three rakhlands raiders when Senzei detonates the shop, leaving her hollow and stripped of adept Vision.",
            cites: [CITE.B1_01, CITE.B1_05, CITE.B1_08, CITE.B1_09, CITE.B1_10, CITE.B1_12],
          },
          {
            id: "bsr-ciani/briand",
            place: "Briand",
            label: "Unrecognized ward and black trail",
            locator: "Black Sun Rising · Ch. 15, 17",
            note: "Staring blankly at her own intricate ward above Briand’s door, Ciani boldly greets Tarrant in the common room and helps Senzei probe his sun-drinking tracks from a northbound clearing.",
            cites: [CITE.B1_15, CITE.B1_17],
          },
          {
            id: "bsr-ciani/kale",
            place: "Kale",
            label: "Waters of an older escape",
            locator: "Black Sun Rising · Ch. 10, 19, 21",
            note: "Returning to the northern port where fishermen hauled her half-drowned from the straits six years after she crossed the Worldsend Southern Pass, Ciani boards Tarrant’s hired boat for Morgot.",
            cites: [CITE.B1_10, CITE.B1_19, CITE.B1_21],
          },
          {
            id: "bsr-ciani/morgot",
            place: "Morgot",
            label: "Compelled into the rim ambush",
            locator: "Black Sun Rising · Ch. 21",
            note: "Drawn out of Morgot’s rim inn by an unseen compulsion, Ciani is injured in the rakh melee and carried northward by a blood-frenzied Tarrant.",
            cites: [CITE.B1_21],
          },
          {
            id: "bsr-ciani/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Returning memories on the tower roof",
            locator: "Black Sun Rising · Ch. 25, 28",
            note: "Waking in Tarrant’s guest chamber with her Jaggonath memories revived, Ciani joins Damien on the mist-ringed observatory roof to gauge why the assailants wanted her alive.",
            cites: [CITE.B1_25, CITE.B1_28],
          },
          {
            id: "bsr-ciani/sheva",
            place: "Sheva",
            label: "Daylight rest east of the Forest",
            locator: "Black Sun Rising · Ch. 28",
            note: "Riding out of the eastern treeline on Tarrant’s recreated black mounts, Ciani shelters through daylight in brick-walled Sheva before pushing across Raksha Valley.",
            cites: [CITE.B1_28],
          },
          {
            id: "bsr-ciani/sattin",
            place: "Sattin",
            label: "Quiet vigil overlooking the Canopy",
            locator: "Black Sun Rising · Ch. 28",
            note: "Climbing an isolated hill above Sattin, Ciani finds Tarrant staring south at the Canopy and later keeps Damien from breaking Tarrant’s seclusion aboard the crossing boat.",
            cites: [CITE.B1_28],
          },
          {
            id: "bsr-ciani/rakhland-shore",
            place: "Rakhland Shore",
            label: "Shattered mount and shared adept kinship",
            locator: "Black Sun Rising · Ch. 28, 30",
            note: "Losing her black horse on submerged coastal ledges, Ciani walks west to the Achron cliffs and begins exchanging guarded confidences with Tarrant inside a canyon crevice.",
            cites: [CITE.B1_28, CITE.B1_30],
          },
          {
            id: "bsr-ciani/achron",
            place: "Achron River",
            label: "Hairpin climb out of the gorge",
            locator: "Black Sun Rising · Ch. 30, 32",
            note: "Surviving the seismic ledge collapse above the Achron rapids, Ciani shares a horse with Senzei up the rubble switchbacks under rakh spear-escort.",
            cites: [CITE.B1_30, CITE.B1_32],
          },
          {
            id: "bsr-ciani/hesseth-camp",
            place: "Hesseth’s Camp",
            label: "Scholarly eye among the khrast",
            locator: "Black Sun Rising · Ch. 32–33",
            note: "Cutting off Tarrant’s confrontation with khrast elders, Ciani revives her loremaster’s discipline studying rakhene gestures and oiling a springbolt for the eastern march.",
            cites: [CITE.B1_32, CITE.B1_33],
          },
          {
            id: "bsr-ciani/lema",
            place: "Citadel of Lema",
            label: "Reclaiming her stolen mind in the crater",
            locator: "Black Sun Rising · Ch. 36, 38, 40–41, 43, 45",
            note: "Firing Fire-laden bolts inside the demon caverns and confessing she Shared Tarrant’s human memories, Ciani recovers her stolen lore and adept Vision as her dying Jaggonath thief collapses inside the sunlit crater.",
            cites: [CITE.B1_36, CITE.B1_38, CITE.B1_40, CITE.B1_41, CITE.B1_43, CITE.B1_45],
          },
          {
            id: "bsr-ciani/hesseth-return",
            place: "Hesseth’s Camp",
            label: "Loremaster between two species",
            locator: "Black Sun Rising · Ch. 46",
            note: "Dancing beside the torchlit bonfire among visiting rakh tribes after the winter trek back, restored Ciani chooses to stay in the Rakhlands as a permanent cultural bridge.",
            cites: [CITE.B1_46],
          },
        ],
      },
      {
        name: "Senzei Reese",
        tint: "#b06a2b",
        time: "Oct – Dec 1246 A.S. · Ch. 1–34",
        note: "Non-adept sorcerer Senzei Reese sacrifices his Fae Shoppe to save Ciani, endures grave wounds from Morgot to the Hunter’s Keep, leads along the Achron cliffs, and falls to an illusion in Lema’s eastern pass.",
        visits: [
          {
            id: "bsr-senzei/jaggonath",
            place: "Jaggonath",
            label: "Shop sacrifice and broken engagement",
            locator: "Black Sun Rising · Ch. 1, 5, 8, 10, 12, 14",
            note: "Sacrificing his treasured Fae Shoppe to block the Hunter on true night, Senzei shelters broken Ciani, parts painfully from fiancée Allesha Huyding, and packs a four-page supply checklist.",
            cites: [CITE.B1_01, CITE.B1_05, CITE.B1_08, CITE.B1_10, CITE.B1_12, CITE.B1_14],
          },
          {
            id: "bsr-senzei/briand",
            place: "Briand",
            label: "Shared Sight down the road",
            locator: "Black Sun Rising · Ch. 15, 17",
            note: "Wrestling with quiet grief over Ciani’s hollow stare at Briand, Senzei stretches an aerial Sight southward against the Forest’s pull to uncover Tarrant’s abrupt, sun-absorbing trail.",
            cites: [CITE.B1_15, CITE.B1_17],
          },
          {
            id: "bsr-senzei/kale",
            place: "Kale",
            label: "Staring into the Forest’s Anti-Sun",
            locator: "Black Sun Rising · Ch. 19",
            note: "Casting a rooftop Seeing atop Kale’s cliffside inn under Domina, Senzei locks onto the light-devouring Anti-Sun across the Serpent and collapses amid a dozen freshly spawned demonlings.",
            cites: [CITE.B1_19],
          },
          {
            id: "bsr-senzei/morgot",
            place: "Morgot",
            label: "Wounded unarmed on the crater rim",
            locator: "Black Sun Rising · Ch. 21–22",
            note: "Rushing unarmed after compelled Ciani outside Morgot’s rim inn, Senzei takes a deep side wound from the rakh ambushers yet insists on pressing north without delay.",
            cites: [CITE.B1_21, CITE.B1_22],
          },
          {
            id: "bsr-senzei/mordreth",
            place: "Mordreth",
            label: "Fevered ride past gray Mordreth",
            locator: "Black Sun Rising · Ch. 22",
            note: "Riding hard across frozen flatlands past Mordreth’s dismal streets, Senzei grits through spreading side numbness and enters the Forest border trail beside Damien.",
            cites: [CITE.B1_22],
          },
          {
            id: "bsr-senzei/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Dark-fae worm purge and recovery",
            locator: "Black Sun Rising · Ch. 24–25",
            note: "Collapsing from gangrenous fever in the Hunter’s vaulted hall, Senzei survives when Tarrant’s microscopic purple worms eat out the infection and Damien’s amplified Healing closes the wound.",
            cites: [CITE.B1_24, CITE.B1_25],
          },
          {
            id: "bsr-senzei/sattin",
            place: "Sattin",
            label: "Reading shoals across the Serpent",
            locator: "Black Sun Rising · Ch. 28",
            note: "Riding southeast along River Lethe to Sattin, Senzei puts his painstaking earth-fae Sight to work guiding the chartered paddlewheel craft safely onto the diagonal coastal ledge.",
            cites: [CITE.B1_28],
          },
          {
            id: "bsr-senzei/rakhland-shore",
            place: "Rakhland Shore",
            label: "Stepping out of Ciani’s shadow",
            locator: "Black Sun Rising · Ch. 28, 30",
            note: "Exulting as his earth-fae Sight alone guides the party past tidal pits and surf boulders westward along the rocky shore, Senzei leads the climb toward Achron’s mouth.",
            cites: [CITE.B1_28, CITE.B1_30],
          },
          {
            id: "bsr-senzei/achron",
            place: "Achron River",
            label: "Slick waterfall incline and capture",
            locator: "Black Sun Rising · Ch. 30, 32",
            note: "Guiding the mounts onto eroded rock ledges ten yards above Achron’s thunderous cataract, Senzei survives the canyon quake and marches onto the plateau with captured companions.",
            cites: [CITE.B1_30, CITE.B1_32],
          },
          {
            id: "bsr-senzei/hesseth-camp",
            place: "Hesseth’s Camp",
            label: "Sharpening steel for the eastern divide",
            locator: "Black Sun Rising · Ch. 32–33",
            note: "Inside the hospitality camp, Senzei cleans his returned blade and mounts a horned xandu at sunset beside Ciani for the march toward Lema’s eastern mountains.",
            cites: [CITE.B1_32, CITE.B1_33],
          },
          {
            id: "bsr-senzei/lema",
            place: "Citadel of Lema",
            label: "Tempted by Fire in the eastern pass",
            locator: "Black Sun Rising · Ch. 34",
            note: "Deceived by a cold likeness of Ciani promising adept Sight, Senzei slips a mile east of the mountain pass camp, drinks Damien’s silver flask of Church Fire, and dies in a browning clearing.",
            cites: [CITE.B1_34],
            links: [TIMELINE_LINK("Senzei’s death in eastern pass", "cf-senzei")],
          },
        ],
      },
      {
        name: "Hesseth sa-Restrath",
        tint: "#7a5388",
        time: "Oct 1246 – Mar 1247 A.S. · Ch. 4–46 & Epilogue",
        note: "Khrast shaman Hesseth sa-Restrath senses western sorcery from the Worldsend foothills, crosses the Serpent to Morgot, captures and guides the travelers to Lema’s collapse, and joins Damien’s ocean voyage.",
        visits: [
          {
            id: "bsr-hesseth/rakhland-shore",
            place: "Rakhland Shore",
            label: "Shore hunters and foothills Converging",
            locator: "Black Sun Rising · Ch. 4, 6, 14, 16",
            note: "While inhuman shore hunters lure Neoqueen Matilla off the jagged Rakhland cliffs, solitary Hesseth feels Senzei’s western Converging from Worldsend slopes and bonds a hungry young xandu.",
            cites: [CITE.B1_04, CITE.B1_06, CITE.B1_14, CITE.B1_16],
          },
          {
            id: "bsr-hesseth/kale",
            place: "Kale",
            label: "Trading a xandu on Tobi’s pier",
            locator: "Black Sun Rising · Ch. 18",
            note: "Cloaked head to toe at dusk on Tobi Zendel’s Serpent pier, Hesseth offers her pearl-gray, rainbow-horned xandu in silent exchange for passage upstraits to Morgot.",
            cites: [CITE.B1_18],
          },
          {
            id: "bsr-hesseth/morgot",
            place: "Morgot",
            label: "Rainbow tidal wave at the rim inn",
            locator: "Black Sun Rising · Ch. 20–21, 23",
            note: "Disembarking at a quiet Morgot pier after her xandu kills a cabin guard, Hesseth unleashes a sorrow-soaked tidal wave at the rim clearing to scatter the rakh ambushers before slipping back toward the Canopy.",
            cites: [CITE.B1_20, CITE.B1_21, CITE.B1_23],
          },
          {
            id: "bsr-hesseth/achron",
            place: "Achron River",
            label: "Capturing shipwrecked humans in the gorge",
            locator: "Black Sun Rising · Ch. 32",
            note: "Returning home to command spear-bearing warriors along the Achron canyon, Hesseth surrounds the quake-battered travelers knee-deep in freezing rapids and escorts them up onto the plateau.",
            cites: [CITE.B1_32],
          },
          {
            id: "bsr-hesseth/hesseth-camp",
            place: "Hesseth’s Camp",
            label: "Khrast council and eastern commission",
            locator: "Black Sun Rising · Ch. 32–33",
            note: "Speaking English preserved across khrast generations, Hesseth sits before the mourners and elders, accepts the task of guiding four humans east, and leads them out across the plains.",
            cites: [CITE.B1_32, CITE.B1_33],
          },
          {
            id: "bsr-hesseth/lema",
            place: "Citadel of Lema",
            label: "Tidal masking and fire-fissure plug",
            locator: "Black Sun Rising · Ch. 29, 31, 34, 36, 38–41, 43, 45",
            note: "While Calesta and the Master watch eastern Lema’s storm-swept simulacra, Hesseth masks the trio in tidal fae, translates the pierced Lost One’s speech, plugs the fire cavern’s jet momentarily, and escapes the crater.",
            cites: [
              CITE.B1_29,
              CITE.B1_31,
              CITE.B1_34,
              CITE.B1_36,
              CITE.B1_38,
              CITE.B1_39,
              CITE.B1_40,
              CITE.B1_41,
              CITE.B1_43,
              CITE.B1_45,
            ],
          },
          {
            id: "bsr-hesseth/hesseth-return",
            place: "Hesseth’s Camp",
            label: "Pledge to cross the eastern sea",
            locator: "Black Sun Rising · Ch. 46",
            note: "Back on the winter plains after the two-hundred-mile trek from Lema’s rubble, Hesseth agrees to accompany Damien eastward across the ocean to hunt the surviving demon.",
            cites: [CITE.B1_46],
          },
          {
            id: "bsr-hesseth/faraday",
            place: "Faraday",
            label: "Boarding Golden Glory in secret",
            locator: "Black Sun Rising · Epilogue",
            note: "Concealed aboard the ocean-going vessel Golden Glory at Faraday harbor, Hesseth leaves the Western Continent behind to track Calesta across Novatlantis.",
            cites: [CITE.B1_EPI],
          },
        ],
      },
      {
        name: "Narilka Lessing",
        tint: "#a8446c",
        time: "Oct 1246 & Feb 1247 A.S. · Ch. 3 & Epilogue",
        note: "Silversmith apprentice Narilka Lessing is walked home by a silver-eyed stranger in Jaggonath, later abducted into the Forbidden Forest by Calesta, and spared because of that earlier oath.",
        visits: [
          {
            id: "bsr-narilka/jaggonath",
            place: "Jaggonath",
            label: "Midnight escort past Gresham’s shop",
            locator: "Black Sun Rising · Ch. 3",
            note: "Hurrying along Jaggonath’s muddy western district road after dusk, Narilka is escorted home by a tall stranger who opens his eyes to reveal velvet-purple dark fae and vows she has nothing to fear from him.",
            cites: [CITE.B1_03],
          },
          {
            id: "bsr-narilka/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Spared in a moonlit Forest clearing",
            locator: "Black Sun Rising · Epilogue",
            note: "Abducted and hunted for days through the Hunter’s Forest as Calesta’s trap, Narilka refuses to flee when she recognizes her Jaggonath escort, receiving his gold medallion for safe passage out.",
            cites: [CITE.B1_EPI],
          },
        ],
      },
    ],
  });

  // BOOK 2: When True Night Falls (51/51 units: B2_PRO, B2_01..B2_49, B2_EPI)
  const book02 = buildBook({
    title: "When True Night Falls",
    limits:
      "Covers all 49 chapters, Year 1 prologue, and epilogue of When True Night Falls across Novatlantis, the Eastern Continent, Sea of Dreams, Wasting, and Black Lands. Unbroken Damien Vryce route leads solo companion, antagonist, and prologue tracks.",
    rawRoutes: [
      {
        name: "Damien Vryce",
        major: true,
        tint: "#285884",
        time: "Mar – late 1247 A.S. · Ch. 1–49",
        note: "Damien Vryce sails five midmonths aboard Golden Glory to Mercia, flees disguised Matrias through Protectorates and Terata Island, crosses the Sea of Dreams and Wasting to the Undying Prince’s Citadel, and sails homeward north.",
        visits: [
          {
            id: "wtnf-damien/sattin",
            place: "Sattin",
            label: "March 5 report to the Patriarch",
            locator: "When True Night Falls · Ch. 1",
            note: "Writing from Sattin on March 5, 1247, Damien dispatches a carefully edited account of the Rakhlands campaign and Lema’s destruction to Patriarch Jaxom IV before heading south to embark.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-damien/faraday",
            place: "Faraday",
            label: "Sailing east aboard Golden Glory",
            locator: "When True Night Falls · Ch. 1",
            note: "Boarding Captain Lio Rozca’s alteroak vessel Golden Glory at Faraday harbor alongside disguised Hesseth and concealed Tarrant, Damien leaves western shores behind.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-damien/shelf",
            place: "The Shelf",
            label: "Clearing coastal waters into deep sea",
            locator: "When True Night Falls · Ch. 1",
            note: "Out past Faraday’s continental Shelf, familiar coastal earth-fae fades beneath the keel, leaving shipboard farseers useless and throwing Damien’s psychic channel wide open to Tarrant.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-damien/novatlantis",
            place: "Novatlantis",
            label: "Five midmonths through volcanic seas",
            locator: "When True Night Falls · Ch. 1, 6",
            note: "Enduring five midmonths of manufactured nightmares so Tarrant can survive the six-hundred-mile boiling volcanic passage, Damien sights the faint glow of an eastern continental shelf below the prow.",
            cites: [CITE.B2_01, CITE.B2_06],
          },
          {
            id: "wtnf-damien/eastern-gate",
            place: "Eastern Gate",
            label: "Cannon warship and inland sea gateway",
            locator: "When True Night Falls · Ch. 2, 4, 6",
            note: "After sighting carved cliff footholds and witnessing Tarrant reshape Hesseth in the hold, Damien parleys aboard Lord Regent Toshida’s cannon-armed warship before escorted entry through the inland sea gate.",
            cites: [CITE.B2_02, CITE.B2_04, CITE.B2_06],
          },
          {
            id: "wtnf-damien/mercia",
            place: "Mercia",
            label: "Five Cities sermon and wall escape",
            locator: "When True Night Falls · Ch. 6, 8, 10–12",
            note: "Anchoring past delta marshes in Mercia’s bay, Damien preaches in the faith-tamed cathedral, receives Tarrant’s midnight warnings in Regent’s Manor, and scales the city wall with Hesseth when the Matria’s elite move to arrest them.",
            cites: [CITE.B2_06, CITE.B2_08, CITE.B2_10, CITE.B2_11, CITE.B2_12],
            links: [TIMELINE_LINK("Arrival and escape from Mercia", "cf-wtnf-mercia")],
          },
          {
            id: "wtnf-damien/kierstaad",
            place: "Kierstaad Keep",
            label: "Massacred village and crevasse ambush",
            locator: "When True Night Falls · Ch. 14, 16, 18, 20–21",
            note: "Riding south through the coastal Protectorates past a vivisected village bearing rakhene claws, Damien escapes gunmen in a fault-fractured mountain gap as Tarrant collapses the cliff wall behind them.",
            cites: [CITE.B2_14, CITE.B2_16, CITE.B2_18, CITE.B2_20, CITE.B2_21],
          },
          {
            id: "wtnf-damien/terata",
            place: "Terata Island",
            label: "Child-warriors and Holy Fire vision",
            locator: "When True Night Falls · Ch. 22–23, 25, 27–28",
            note: "Captured by masked Terata youths in a blighted misty valley and jailed inside a muddy island cave, Damien shares his Holy Fire vial with young Jenseny Kierstaad until Tarrant shatters Calesta’s obsidian statue.",
            cites: [CITE.B2_22, CITE.B2_23, CITE.B2_25, CITE.B2_27, CITE.B2_28],
            links: [TIMELINE_LINK("Rescue from Terata Island", "cf-wtnf-terata")],
          },
          {
            id: "wtnf-damien/esperanova",
            place: "Esperanova",
            label: "Slum church faith and dusk harbor flight",
            locator: "When True Night Falls · Ch. 29–33",
            note: "Descending to Esperanova, Damien is startled to find pure faith inside a slum church, trails Tarrant to coastal boulders after Jenseny reveals tidal power, and slips through factory shifts aboard Desert Queen.",
            cites: [CITE.B2_29, CITE.B2_30, CITE.B2_31, CITE.B2_32, CITE.B2_33],
            links: [TIMELINE_LINK("Esperanova flight aboard Desert Queen", "cf-wtnf-esperanova")],
          },
          {
            id: "wtnf-damien/sea-of-dreams",
            place: "Sea of Dreams",
            label: "Marine cascade and mercury sirens",
            locator: "When True Night Falls · Ch. 34",
            note: "Threading a two-mile ocean waterfall and mist-veiled granite islets aboard Ran Moskovan’s smuggler boat, Damien resists siren illusions of Ciani while Jenseny’s dream warns them off Freeshore.",
            cites: [CITE.B2_34],
          },
          {
            id: "wtnf-damien/hellsport",
            place: "Hellsport",
            label: "Gale landing and woodland cabin dispute",
            locator: "When True Night Falls · Ch. 34–35",
            note: "Driven by a sudden squall into Hellsport’s cliffside harbor, Damien shelters in a flooded woodland cabin where he rejects Tarrant’s scheme to spark a doomed decoy rebellion among southern rakh.",
            cites: [CITE.B2_34, CITE.B2_35],
          },
          {
            id: "wtnf-damien/wasting",
            place: "The Wasting",
            label: "White-tree roots and chasm loss",
            locator: "When True Night Falls · Ch. 37–39, 41",
            note: "Trekking across black basalt past carnivorous white trees that root into Jenseny, Damien loses Hesseth defending a crystal chasm bridge and is clubbed into the canyon river by the Prince’s troops.",
            cites: [CITE.B2_37, CITE.B2_38, CITE.B2_39, CITE.B2_41],
            links: [TIMELINE_LINK("Crossing the Wasting and Hesseth’s fall", "cf-hesseth")],
          },
          {
            id: "wtnf-damien/prince-citadel",
            place: "Citadel of the Undying Prince",
            label: "Coldfire dagger and shattered arches",
            locator: "When True Night Falls · Ch. 42, 44–46, 48",
            note: "Drugged and chained deep beneath mirrored crystal spires, Damien snaps his frozen irons with Tarrant’s obscured knife to stab Iso Rashi, survives Jenseny’s sacrifice, and smashes Tarrant’s sunlit tower cage.",
            cites: [CITE.B2_42, CITE.B2_44, CITE.B2_45, CITE.B2_46, CITE.B2_48],
            links: [
              TIMELINE_LINK("Undying Prince bound in soft tide", "cf-wtnf-prince-bound"),
              PHASE_LINK("Soft-tide tidal binding", "work-soft-tide"),
            ],
          },
          {
            id: "wtnf-damien/freeshore",
            place: "Freeshore",
            label: "Northward passage on Silver Siren",
            locator: "When True Night Falls · Ch. 49",
            note: "Funded by Katassah’s royal gold after the narrative leaps west to the coastal capital, Damien boards the bribed merchant ship Silver Siren with Tarrant and Sisa to sail north.",
            cites: [CITE.B2_49],
          },
          {
            id: "wtnf-damien/kierstaad-burial",
            place: "Kierstaad Keep",
            label: "Burying Jenseny on the wooded shore",
            locator: "When True Night Falls · Ch. 49",
            note: "Coasting past scorched Protectorates torn by anti-rakh pogroms after the Prince’s wards collapse, Damien goes ashore a mile from Kierstaad Keep to bury Jenseny beside her homeland.",
            cites: [CITE.B2_49],
          },
          {
            id: "wtnf-damien/mercia-return",
            place: "Mercia",
            label: "Burning Matria and broken compact",
            locator: "When True Night Falls · Ch. 49",
            note: "Reaching Mercia as fifty thousand hail Patriarch Toshida over the burning Matria, Damien learns of Golden Glory’s wreck and Rasya’s murder, then watches Tarrant forfeit his nine-century compact to save the East.",
            cites: [CITE.B2_49],
            links: [TIMELINE_LINK("Toshida’s elevation and compact broken", "cf-wtnf-toshida-compact")],
          },
        ],
      },
      {
        name: "Gerald Tarrant",
        tint: "#5c2734",
        time: "Mar – late 1247 A.S. · Ch. 1–49 & Epilogue",
        note: "Gerald Tarrant endures the ocean crossing in Golden Glory’s hold, hunts outside Penitencia, calls Karril atop Guardian Mountain, bargains his way into the Prince’s Citadel, and breaks his ancient compact in Mercia.",
        visits: [
          {
            id: "wtnf-tarrant/faraday",
            place: "Faraday",
            label: "Sealed inside the dark cargo hold",
            locator: "When True Night Falls · Ch. 1",
            note: "Boarding Golden Glory at Faraday, Tarrant wards a lightless sanctuary belowdecks to endure five months cut off from both his Forest and planetary earth-fae.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-tarrant/novatlantis",
            place: "Novatlantis",
            label: "Draining coldfire sword over deep sea",
            locator: "When True Night Falls · Ch. 1",
            note: "Pallid and starving across Novatlantis’s lifeless deep, Tarrant siphons dwindling reserves from his coldfire blade and intensifies Damien’s nightmares until the eastern shelf glows below.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-tarrant/eastern-gate",
            place: "Eastern Gate",
            label: "Reshaping Hesseth and rowing ashore",
            locator: "When True Night Falls · Ch. 2",
            note: "Using lethal dark-fae surgery inside the hold to give Hesseth a human face, Tarrant admits Calesta violated his Forest and has pilot Rasya row him east to shore under full Domina.",
            cites: [CITE.B2_02],
          },
          {
            id: "wtnf-tarrant/penitencia",
            place: "Penitencia",
            label: "Chained offering outside eastern walls",
            locator: "When True Night Falls · Ch. 3, 10",
            note: "Swooping as a ruby-taloned black bird onto a forest boulder outside Penitencia, Tarrant silences eastern hunters and drinks the lifelong terror of chained girl Sara to rebuild his strength.",
            cites: [CITE.B2_03, CITE.B2_10],
          },
          {
            id: "wtnf-tarrant/guardian-mtn",
            place: "Guardian Mountain",
            label: "Summoning Karril across Novatlantis",
            locator: "When True Night Falls · Ch. 9",
            note: "Atop barren Guardian Mountain overlooking Mercia’s night lights, Tarrant summons Karril across the ocean and learns Calesta’s name alongside the Iezu code forbidding mutual interference.",
            cites: [CITE.B2_09],
          },
          {
            id: "wtnf-tarrant/mercia",
            place: "Mercia",
            label: "Midnight charts and intercepted birds",
            locator: "When True Night Falls · Ch. 10, 14",
            note: "Spreading stolen street maps across Regent’s Manor, Tarrant exposes Mercia’s corruption to Damien, then dives on dark wings outside the city to kill two carrier birds bearing execution orders.",
            cites: [CITE.B2_10, CITE.B2_14],
          },
          {
            id: "wtnf-tarrant/kierstaad",
            place: "Kierstaad Keep",
            label: "Sealing the mountain crevasse",
            locator: "When True Night Falls · Ch. 16, 18, 20–21",
            note: "Wedging his coldfire sword into a granite fault to bury Protectorate gunmen inside the pass, Tarrant recovers in a muddy pit and flies north for four days to hunt trackers.",
            cites: [CITE.B2_16, CITE.B2_18, CITE.B2_20, CITE.B2_21],
          },
          {
            id: "wtnf-tarrant/terata",
            place: "Terata Island",
            label: "Shattering Calesta’s statue in daylight",
            locator: "When True Night Falls · Ch. 22, 24, 27–28",
            note: "Unable to pierce the valley’s Iezu veil alone, Tarrant bargains with Karril, dives smoking through foggy daylight to freeze Terata warriors, and later confesses designing the Church nine centuries ago.",
            cites: [CITE.B2_22, CITE.B2_24, CITE.B2_27, CITE.B2_28],
          },
          {
            id: "wtnf-tarrant/esperanova",
            place: "Esperanova",
            label: "Freeing horses and misleading guards",
            locator: "When True Night Falls · Ch. 29, 31, 33",
            note: "Restoring his stallion’s fertility above Esperanova’s falls to seed western mounts in the East, Tarrant charters Desert Queen and casts an illusion diverting wharf riflemen onto innocent bystanders.",
            cites: [CITE.B2_29, CITE.B2_31, CITE.B2_33],
          },
          {
            id: "wtnf-tarrant/sea-of-dreams",
            place: "Sea of Dreams",
            label: "Coldfire against aquatic sirens",
            locator: "When True Night Falls · Ch. 34",
            note: "Drawing coldfire steel to drive mercury-skinned sirens away from Desert Queen’s hull, Tarrant refuses to turn aside the rising gale so the ship must run into Hellsport.",
            cites: [CITE.B2_34],
          },
          {
            id: "wtnf-tarrant/hellsport",
            place: "Hellsport",
            label: "Mapping the southern rebellion gambit",
            locator: "When True Night Falls · Ch. 34–35",
            note: "Walking through stormy Hellsport beneath cliffside cables, Tarrant argues inside the cabin for provoking a southern rakh revolt as bait to expose Calesta’s mortal host.",
            cites: [CITE.B2_34, CITE.B2_35],
          },
          {
            id: "wtnf-tarrant/wasting",
            place: "The Wasting",
            label: "Staged betrayal inside the river canyon",
            locator: "When True Night Falls · Ch. 37–38, 41",
            note: "Cutting live white-tree roots from Jenseny’s lungs on a granite island, Tarrant vanishes westward to cut a deceptive bargain with Iso Rashi’s canyon patrol, letting Damien think himself sold out.",
            cites: [CITE.B2_37, CITE.B2_38, CITE.B2_41],
          },
          {
            id: "wtnf-tarrant/prince-citadel",
            place: "Citadel of the Undying Prince",
            label: "Obscured blade and crystal tower trap",
            locator: "When True Night Falls · Ch. 43–46, 48",
            note: "Negotiating with Iso Rashi while sparing terrified Sisa, Tarrant shelters beside a lava vent, slips a coldfire knife in Damien’s food napkin, and endures sunlit crystal chains until Damien breaks him free.",
            cites: [CITE.B2_43, CITE.B2_44, CITE.B2_45, CITE.B2_46, CITE.B2_48],
          },
          {
            id: "wtnf-tarrant/freeshore",
            place: "Freeshore",
            label: "Confession on Silver Siren’s deck",
            locator: "When True Night Falls · Ch. 49",
            note: "Sailing north out of Freeshore aboard Silver Siren, Tarrant apologizes for concealing his capture gambit and admits he rejected Iso Rashi’s offer of soulless immortality.",
            cites: [CITE.B2_49],
          },
          {
            id: "wtnf-tarrant/mercia-return",
            place: "Mercia",
            label: "Divining that breaks a nine-century pact",
            locator: "When True Night Falls · Ch. 49 & Epilogue",
            note: "Appalled by Toshida’s warped zealotry, Tarrant drags Regent and priest into a shared Divining that rescues Eastern civilization—violating his compact just as Calesta denounces him before the Unnamed.",
            cites: [CITE.B2_49, CITE.B2_EPI],
          },
        ],
      },
      {
        name: "Hesseth sa-Restrath",
        tint: "#7a5388",
        time: "Mar – Oct 1247 A.S. · Ch. 1–39",
        note: "Veiled as a Sanctified sister aboard Golden Glory, Hesseth copies Mercia’s charts, guards Jenseny from Terata Island across the Sea of Dreams, and gives her life on the Wasting’s crystal chasm.",
        visits: [
          {
            id: "wtnf-hesseth/faraday",
            place: "Faraday",
            label: "Sailing west-to-east beneath a coif",
            locator: "When True Night Falls · Ch. 1",
            note: "Departing Faraday aboard Golden Glory, Hesseth endures months cooped belowdecks while keeping her rakhene nature hidden from western merchants and crew.",
            cites: [CITE.B2_01],
          },
          {
            id: "wtnf-hesseth/novatlantis",
            place: "Novatlantis",
            label: "Questioning human faith at sea",
            locator: "When True Night Falls · Ch. 1, 6",
            note: "Haunted by Novatlantis’s sulfur clouds and boiling shoals, Hesseth stands by the rail probing why humanity requires militant religion where rakh share instinctive harmony.",
            cites: [CITE.B2_01, CITE.B2_06],
          },
          {
            id: "wtnf-hesseth/eastern-gate",
            place: "Eastern Gate",
            label: "Dark-fae disguise in the cargo hold",
            locator: "When True Night Falls · Ch. 2, 4",
            note: "Bound at the wrists in Tarrant’s lightless hold, Hesseth endures painful dark-fae surgery stripping her fur and reshaping her face so she can pass Toshida’s deck inspection.",
            cites: [CITE.B2_02, CITE.B2_04],
          },
          {
            id: "wtnf-hesseth/mercia",
            place: "Mercia",
            label: "Library charts and southward flight",
            locator: "When True Night Falls · Ch. 8, 10, 12",
            note: "Copying Mercian histories of burned western expeditions, Hesseth flees Regent’s Manor at dawn, scales the city wall, and sheds her veiled robes to claim the Lesters’ mounts.",
            cites: [CITE.B2_08, CITE.B2_10, CITE.B2_12],
          },
          {
            id: "wtnf-hesseth/kierstaad",
            place: "Kierstaad Keep",
            label: "Torn eastern claw in a dead village",
            locator: "When True Night Falls · Ch. 14, 16, 18, 20–21",
            note: "Recoiling when she finds an eastern rakh claw amid a tortured Protectorate village, Hesseth guides the two surviving mounts safely past the collapsed mountain gap.",
            cites: [CITE.B2_14, CITE.B2_16, CITE.B2_18, CITE.B2_20, CITE.B2_21],
          },
          {
            id: "wtnf-hesseth/terata",
            place: "Terata Island",
            label: "Chewing ropes and comforting Jenseny",
            locator: "When True Night Falls · Ch. 22–23, 27–28",
            note: "Smelling the circling Terata warriors too late on the valley riverbank, Hesseth gnaws through Damien’s cords in the muddy cave prison and combs traumatized Jenseny’s hair after their escape.",
            cites: [CITE.B2_22, CITE.B2_23, CITE.B2_27, CITE.B2_28],
          },
          {
            id: "wtnf-hesseth/esperanova",
            place: "Esperanova",
            label: "Naming Jenseny’s rare tidal gift",
            locator: "When True Night Falls · Ch. 29, 31, 33",
            note: "Soothing Jenseny’s panic through Esperanova’s crowded streets, Hesseth identifies the girl’s raw power as human-wielded tidal fae before slipping onto Desert Queen at dusk.",
            cites: [CITE.B2_29, CITE.B2_31, CITE.B2_33],
          },
          {
            id: "wtnf-hesseth/sea-of-dreams",
            place: "Sea of Dreams",
            label: "Rakh children’s warning belowdecks",
            locator: "When True Night Falls · Ch. 34",
            note: "Hearing Jenseny’s terror-dream echo voices of southern rakh children during the storm run, Hesseth agrees despite clan taboos to train the girl’s tidal gift.",
            cites: [CITE.B2_34],
          },
          {
            id: "wtnf-hesseth/hellsport",
            place: "Hellsport",
            label: "Weighing a hundred thousand southern rakh",
            locator: "When True Night Falls · Ch. 34–35",
            note: "Warming beside the cabin hearth south of Hellsport, Hesseth contrasts Lema’s tiny band against a southern rakh nation numbering a hundred thousand souls.",
            cites: [CITE.B2_34, CITE.B2_35],
          },
          {
            id: "wtnf-hesseth/wasting",
            place: "The Wasting",
            label: "Last stand at the crystal chasm",
            locator: "When True Night Falls · Ch. 37–39",
            note: "Warning against the leafless white trees of the lava plain, Hesseth helps fell a trunk across a twelve-foot black-crystal abyss and plunges to her death holding off obsidian pack-hunters.",
            cites: [CITE.B2_37, CITE.B2_38, CITE.B2_39],
            links: [TIMELINE_LINK("Crossing the Wasting and Hesseth’s fall", "cf-hesseth")],
          },
        ],
      },
      {
        name: "Jenseny Kierstaad",
        tint: "#3e8b9c",
        time: "Spring – autumn 1247 A.S. · Ch. 5–48",
        note: "Hidden tidal-fae adept Jenseny Kierstaad flees her murdered father’s usurped keep, endures Terata captivity, guides Damien and Tarrant past Freeshore and the Wasting, and sacrifices her life to bind the Undying Prince.",
        visits: [
          {
            id: "wtnf-jenseny/kierstaad",
            place: "Kierstaad Keep",
            label: "Fleeing her father’s shapeshifted killer",
            locator: "When True Night Falls · Ch. 5, 13, 15, 17, 19",
            note: "Hidden from Church purges for sensing the Light, Jenseny detects the monster impersonating murdered Protector Leman Kierstaad—who later slays neighbor Istram Iseldas—and flees south into forested peaks.",
            cites: [CITE.B2_05, CITE.B2_13, CITE.B2_15, CITE.B2_17, CITE.B2_19],
          },
          {
            id: "wtnf-jenseny/terata",
            place: "Terata Island",
            label: "Wild children and crusade Fire vision",
            locator: "When True Night Falls · Ch. 13, 23, 25, 27–28",
            note: "Welcomed and trapped by twelve war-painted Terata children on a boulder lake island, Jenseny cradles Damien’s Holy Fire vial to see an ancient Forest crusade before Tarrant breaks them free.",
            cites: [CITE.B2_13, CITE.B2_23, CITE.B2_25, CITE.B2_27, CITE.B2_28],
          },
          {
            id: "wtnf-jenseny/esperanova",
            place: "Esperanova",
            label: "Red-stone ring and tidal apparition",
            locator: "When True Night Falls · Ch. 29, 31, 33",
            note: "Overwhelmed by suffering etched into Esperanova’s brick walls, Jenseny seizes her father’s red-stone ring from Tarrant’s gems and summons a floating tidal-fae figure proving her rare gift.",
            cites: [CITE.B2_29, CITE.B2_31, CITE.B2_33],
          },
          {
            id: "wtnf-jenseny/sea-of-dreams",
            place: "Sea of Dreams",
            label: "Freeshore pier nightmare aboard ship",
            locator: "When True Night Falls · Ch. 34",
            note: "Dreaming with agonizing clarity inside Desert Queen’s galley that Freeshore’s rain-slick docks conceal a lethal trap, Jenseny convinces Damien to steer for Hellsport instead.",
            cites: [CITE.B2_34],
          },
          {
            id: "wtnf-jenseny/hellsport",
            place: "Hellsport",
            label: "Tabletop visions of crystal spires",
            locator: "When True Night Falls · Ch. 34–35",
            note: "Carried up Hellsport’s gale-swept stairs to a damp cabin, Jenseny projects tabletop tidal illusions of black lava waves and recalls her father’s mention of rakh captain Katassah.",
            cites: [CITE.B2_34, CITE.B2_35],
          },
          {
            id: "wtnf-jenseny/wasting",
            place: "The Wasting",
            label: "Tree-root invasion and canyon capture",
            locator: "When True Night Falls · Ch. 37–39, 41",
            note: "Saved when Tarrant cuts predatory white roots out of her lungs, Jenseny weeps rainbow tidal mist over fallen Hesseth before soldiers ambush her and Damien on the canyon bank.",
            cites: [CITE.B2_37, CITE.B2_38, CITE.B2_39, CITE.B2_41],
          },
          {
            id: "wtnf-jenseny/prince-citadel",
            place: "Citadel of the Undying Prince",
            label: "Soft-tide binding of Iso Rashi",
            locator: "When True Night Falls · Ch. 42, 44, 46–48",
            note: "Offering herself as host to spare beaten Damien in the throne room, Jenseny invites Iso Rashi into her mind, weaves a transcendent soft-tide cocoon around both spirits, and dies peacefully defeating him.",
            cites: [CITE.B2_42, CITE.B2_44, CITE.B2_46, CITE.B2_47, CITE.B2_48],
            links: [
              TIMELINE_LINK("Undying Prince bound in soft tide", "cf-wtnf-prince-bound"),
              PHASE_LINK("Soft-tide tidal binding", "work-soft-tide"),
            ],
          },
        ],
      },
      {
        name: "Karril",
        tint: "#b88a2e",
        time: "Spring – autumn 1247 A.S. · Ch. 9, 24, 26–28, 48",
        note: "Iezu of Pleasure Karril answers Tarrant’s trans-oceanic summons across Novatlantis, confronts brother Calesta inside the Undying Prince’s hall, and exposes Calesta’s grand cruelty plot after Iso Rashi falls.",
        visits: [
          {
            id: "wtnf-karril/jaggonath",
            place: "Jaggonath",
            label: "Summoned eastward across Novatlantis",
            locator: "When True Night Falls · Ch. 9",
            note: "Feeling his nine-century acquaintance pull from across the sea, Karril leaves the Western Continent and rides Novatlantis’s violent volcanic currents for five grueling nights.",
            cites: [CITE.B2_09],
          },
          {
            id: "wtnf-karril/guardian-mtn",
            place: "Guardian Mountain",
            label: "Naming Calesta on the granite crest",
            locator: "When True Night Falls · Ch. 9",
            note: "Manifesting atop Guardian Mountain without decorative illusions, Karril turns bone-white at Calesta’s name and warns Tarrant that Iezu never obeyed human sorcery.",
            cites: [CITE.B2_09],
          },
          {
            id: "wtnf-karril/terata",
            place: "Terata Island",
            label: "Valley peak parley and star-image",
            locator: "When True Night Falls · Ch. 24, 27–28",
            note: "Refusing to pierce a sibling’s veil directly on a barren ridge above Terata valley, Karril pleads with Calesta and returns to give Tarrant a pulsing light-star revealing Iso Rashi.",
            cites: [CITE.B2_24, CITE.B2_27, CITE.B2_28],
          },
          {
            id: "wtnf-karril/prince-citadel",
            place: "Citadel of the Undying Prince",
            label: "Confronting Calesta and revealing the plot",
            locator: "When True Night Falls · Ch. 26, 48",
            note: "Challenging Calesta in Iso Rashi’s lava throne room over Tarrant’s nine-century bond, Karril returns after Jenseny’s death to dim the burning crystal walls and warn Damien of Calesta’s centuries-long cruelty design.",
            cites: [CITE.B2_26, CITE.B2_48],
          },
        ],
      },
      {
        name: "Andir Toshida",
        tint: "#8e4d3a",
        time: "Summer – late 1247 A.S. · Ch. 4, 7, 10, 12, 49",
        note: "Lord Regent Andir Toshida boards Golden Glory off the Eastern Gate, clashes covertly with Mercia’s disguised Matria, seizes the Patriarchate amid her burning, and is pulled back from Calesta’s abyss by Tarrant.",
        visits: [
          {
            id: "wtnf-toshida/eastern-gate",
            place: "Eastern Gate",
            label: "Five blank cannon shots and deck search",
            locator: "When True Night Falls · Ch. 4",
            note: "Commanding a towering steam-and-sail warship forty miles off the inland sea mouth, Toshida demonstrates faith-stabilized gunpowder and forces Golden Glory’s western passengers into bright sunlight.",
            cites: [CITE.B2_04],
          },
          {
            id: "wtnf-toshida/mercia",
            place: "Mercia",
            label: "Matria’s pyre and shared Divining",
            locator: "When True Night Falls · Ch. 7, 10, 12, 49",
            note: "Resenting the rakh Matria’s covert grip on Mercia, Toshida burns her before fifty thousand cheering citizens to become Patriarch until Tarrant’s violent Divining exposes Calesta’s trap and turns him toward reform.",
            cites: [CITE.B2_07, CITE.B2_10, CITE.B2_12, CITE.B2_49],
            links: [TIMELINE_LINK("Toshida’s elevation and compact broken", "cf-wtnf-toshida-compact")],
          },
        ],
      },
      {
        name: "Katassah",
        tint: "#607340",
        time: "Autumn 1247 A.S. · Ch. 36, 40–42, 44, 46, 48–49",
        note: "Rakh Guard Captain Katassah ambushes Damien and Jenseny inside the Wasting’s canyon, survives brief possession by Iso Rashi, frees Damien to rescue Tarrant, and impersonates the dead Prince to charter Silver Siren.",
        visits: [
          {
            id: "wtnf-katassah/prince-citadel-out",
            place: "Citadel of the Undying Prince",
            label: "Orders beneath crimson skies",
            locator: "When True Night Falls · Ch. 36",
            note: "Delivering Moskovan’s late Freeshore report inside the humming black-crystal hall, Katassah receives the Undying Prince’s orders to intercept the overland fugitives before they cross the desert.",
            cites: [CITE.B2_36],
          },
          {
            id: "wtnf-katassah/wasting",
            place: "The Wasting",
            label: "Three oared boats at the canyon bend",
            locator: "When True Night Falls · Ch. 40–41",
            note: "Hauling three silent boats onto a concealed canyon promontory, Katassah captures Damien and Jenseny alive, forces anti-Working powder down Damien’s throat, and steers downstream toward the crystal lake.",
            cites: [CITE.B2_40, CITE.B2_41],
          },
          {
            id: "wtnf-katassah/prince-citadel-back",
            place: "Citadel of the Undying Prince",
            label: "Possession survived and dungeon release",
            locator: "When True Night Falls · Ch. 42, 44, 46, 48",
            note: "Briefly trapped inside his own body when dying Iso Rashi leaps into him, freed Katassah unlocks Damien’s dungeon bars, guides him past radiant stairs to free Tarrant, and mourns Jenseny.",
            cites: [CITE.B2_42, CITE.B2_44, CITE.B2_46, CITE.B2_48],
          },
          {
            id: "wtnf-katassah/freeshore",
            place: "Freeshore",
            label: "Impersonating the Prince for royal gold",
            locator: "When True Night Falls · Ch. 49",
            note: "Donning the dead Prince’s crown and robes to prevent southern collapse, Katassah dispatches royal gold to Freeshore funding Damien and Tarrant’s swift northward passage aboard Silver Siren.",
            cites: [CITE.B2_49],
          },
        ],
      },
      {
        name: "Leonid Case (Year 1 Prologue)",
        tint: "#4c6d75",
        time: "Year 1 A.S. · Prologue",
        note: "Flashback prologue recounting Commander Leonid Case and Dr. Lise Perez stalking botanist Ian Casca five miles west of the landing site as the capsule explodes (preserving the 3,000+ survivor census seam).",
        visits: [
          {
            id: "wtnf-case/colony",
            place: "Colony Camp",
            label: "Thirty-six deaths and failing tech",
            locator: "When True Night Falls · Prologue",
            note: "Recalling ninety orbital survey years and over three thousand coldsleep survivors beset by myth-shaped horrors, Commander Leonid Case slips past makeshift cabins with Lise Perez to trail Ian Casca.",
            cites: [CITE.B2_PRO],
            links: [PHASE_LINK("Census seam across editions", "seam-census")],
          },
          {
            id: "wtnf-case/clearing",
            place: "Ian’s Clearing",
            label: "Sacrifice of the ceramic landing capsule",
            locator: "When True Night Falls · Prologue",
            note: "Hidden in a mossy woodland trench five miles west of the landing site, Case confronts Casca at gunpoint moments before an explosion incinerates the landing capsule and seals humanity’s bond to Erna.",
            cites: [CITE.B2_PRO],
            links: [TIMELINE_LINK("Ian Casca’s Landing Module sacrifice", "cf-casca-sacrifice")],
          },
        ],
      },
    ],
  });

  // BOOK 3: Crown of Shadows (46/46 units: B3_PRO, B3_01..B3_45)
  const book03 = buildBook({
    title: "Crown of Shadows",
    limits:
      "Covers all 45 chapters and prologue of Crown of Shadows across the westbound ocean return, Jaggonath, Stekkis River, Black Ridge Pass, Mount Shaitan, Forbidden Forest, River Lethe, and Merentha. Damien Vryce leads as the unbroken protagonist track.",
    rawRoutes: [
      {
        name: "Damien Vryce",
        major: true,
        tint: "#285884",
        time: "1248 A.S. · Ch. 1–45",
        note: "Damien Vryce returns across erupting Fire Islands to wrecked Faraday, rescues Tarrant from Hell in Jaggonath, flees north via Lasta, Seth, and Black Ridge Pass to Mount Shaitan, witnesses River Lethe’s sacrifice, and meets an unnamed stranger.",
        visits: [
          {
            id: "cos-damien/mercia",
            place: "Mercia",
            label: "Leaving the east aboard God’s Mercy",
            locator: "Crown of Shadows · Ch. 1",
            note: "Embarking westward on Captain Rozca’s vessel God’s Mercy (also called God’s Glory in text), Damien drafts his report to the Patriarch while mourning Mes’s moonlit leap overboard.",
            cites: [CITE.B3_01],
          },
          {
            id: "cos-damien/fire-islands",
            place: "Fire Islands",
            label: "Eruption along the southern return lane",
            locator: "Crown of Shadows · Ch. 1",
            note: "Blocked from the Eastern Gate by eastbound currents and guardian volcanoes, Rozca steers past the erupting Fire Islands as Damien resumes feeding Tarrant through his nightmares.",
            cites: [CITE.B3_01],
          },
          {
            id: "cos-damien/faraday",
            place: "Faraday",
            label: "Tsunami-battered sea wall after eleven months",
            locator: "Crown of Shadows · Ch. 1",
            note: "Reaching Faraday after eleven months at sea, Damien finds thirty-foot sea walls breached and harbor piers choked with wreckage from a bore whose watchers Calesta likely blinded.",
            cites: [CITE.B3_01],
            links: [TIMELINE_LINK("Return to tsunami-wrecked Faraday", "cf-cos-faraday-return")],
          },
          {
            id: "cos-damien/jaggonath-out",
            place: "Jaggonath",
            label: "Probation and boarded basement trail",
            locator: "Crown of Shadows · Ch. 6, 8, 15, 17",
            note: "Placed on probation by an unconsciously fae-wielding Patriarch, Damien breaks into Tarrant’s cold basement after the adept vanishes and enters Karril’s Temple of Pleasure seeking help.",
            cites: [CITE.B3_06, CITE.B3_08, CITE.B3_15, CITE.B3_17],
          },
          {
            id: "cos-damien/hell",
            place: "Tarrant’s Hell",
            label: "Winning one longmonth from the Unnamed",
            locator: "Crown of Shadows · Ch. 17, 19",
            note: "Crossing volcanic glass and a boundless plain of victims beside exhausting Karril, Damien confronts the Unnamed’s chorus around crucified Tarrant and secures a one-longmonth reprieve.",
            cites: [CITE.B3_17, CITE.B3_19],
            links: [TIMELINE_LINK("Descent into Tarrant’s Hell", "cf-cos-tarrant-hell")],
          },
          {
            id: "cos-damien/jaggonath-back",
            place: "Jaggonath",
            label: "Senzei’s scrapbook and priestly resignation",
            locator: "Crown of Shadows · Ch. 21–22, 25–26",
            note: "Waking scarred Tarrant in Karril’s cellar, Damien retrieves Senzei’s earthquake-surge scrapbook from Allesha’s attic, learns altruism counters sadism, and slips his priestly resignation into Cathedral offerings.",
            cites: [CITE.B3_21, CITE.B3_22, CITE.B3_25, CITE.B3_26],
          },
          {
            id: "cos-damien/lasta",
            place: "Lasta",
            label: "Night ferry across the Stekkis",
            locator: "Crown of Shadows · Ch. 29",
            note: "Bypassing the Church crusade’s west-bank highway, Damien rides two hours from Jaggonath to Lasta and crosses the shallow Stekkis wooden ferry amid swarming demonlings.",
            cites: [CITE.B3_29],
            links: [TIMELINE_LINK("Flight north via Lasta and Seth", "cf-cos-flight-north")],
          },
          {
            id: "cos-damien/seth",
            place: "Seth",
            label: "Mob ambush and stolen steam-sail craft",
            locator: "Crown of Shadows · Ch. 29",
            note: "Riding three days north into Seth past midnight, Damien and Tarrant slash through an alerted townsfolk ambush using phantom double-horses and steal a two-masted boat down the harbor switchback.",
            cites: [CITE.B3_29],
          },
          {
            id: "cos-damien/raksha-valley",
            place: "Raksha Valley",
            label: "Wrecked landing and Gastine feint",
            locator: "Crown of Shadows · Ch. 31, 33",
            note: "Driving their stolen craft onto rocks between Hade and Asmody, Damien rides north past black stone monuments into Raksha Valley, unwittingly feeding Calesta’s spies a feint toward Gastine Pass.",
            cites: [CITE.B3_31, CITE.B3_33],
          },
          {
            id: "cos-damien/black-ridge-out",
            place: "Black Ridge Pass",
            label: "Hundred-mile gallop and icy saddle",
            locator: "Crown of Shadows · Ch. 33",
            note: "Turning sharply west over a hundred miles to Black Ridge Pass, Damien climbs eight hundred frigid feet as both mounts collapse, then ducks into a cavern with Karril as dawn mist warps sight.",
            cites: [CITE.B3_33],
          },
          {
            id: "cos-damien/shaitan",
            place: "Mount Shaitan",
            label: "Self-sacrifice Binding and mortal Healing",
            locator: "Crown of Shadows · Ch. 36, 38",
            note: "Guided past acid canyons by Almea’s shadow to Shaitan’s crater, Damien watches Tarrant’s selfless sacrifice defeat Calesta before the alien Iezu Mother, then risks his own life healing mortal Tarrant’s heart.",
            cites: [CITE.B3_36, CITE.B3_38],
            links: [
              TIMELINE_LINK("Mount Shaitan self-sacrifice Binding", "cf-mount-shaitan"),
              PHASE_LINK("Mount Shaitan binding working", "work-shaitan-binding"),
            ],
          },
          {
            id: "cos-damien/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Library reckoning and sunlit demolition",
            locator: "Crown of Shadows · Ch. 40–41",
            note: "Emerging through Tarrant’s secret tunnel into a ravaged library, Damien withdraws as armored Andrys confronts his ancestor, watches Andrys lift a severed head outside, and witnesses the keep implode at noon.",
            cites: [CITE.B3_40, CITE.B3_41],
            links: [TIMELINE_LINK("Fall of the Hunter’s Keep", "cf-cos-keep-fall")],
          },
          {
            id: "cos-damien/lethe",
            place: "River Lethe",
            label: "Patriarch’s arterial seal in icy water",
            locator: "Crown of Shadows · Ch. 42",
            note: "Wading knee-deep into glacial River Lethe beside sunlit Forest clearings, Damien arrives as Patriarch Jaxom IV slices his forearm artery, sealing Erna’s new Self-Sacrifice Pattern.",
            cites: [CITE.B3_42],
            links: [
              TIMELINE_LINK("Patriarch’s River Lethe sacrifice", "cf-cos-lethe-seal"),
              PHASE_LINK("River Lethe arterial seal", "work-lethe-seal"),
            ],
          },
          {
            id: "cos-damien/black-ridge-end",
            place: "Black Ridge Pass",
            label: "Burning woods and unnamed stranger",
            locator: "Crown of Shadows · Ch. 44–45",
            note: "While pale Riven Forrest toasts the Hunter’s portrait in Jaggonath, Damien stands on Black Ridge’s new tourist deck watching the Forest burn beside an olive-skinned stranger whose gloved ash-flick echoes Tarrant.",
            cites: [CITE.B3_44, CITE.B3_45],
            links: [
              TIMELINE_LINK("Riven Forrest in Jaggonath", "cf-riven-born"),
              TIMELINE_LINK("Burning woods and unnamed stranger", "cf-cos-black-ridge-dawn"),
              PHASE_LINK("Identity-suicide loophole", "work-identity-loophole"),
            ],
          },
        ],
      },
      {
        name: "Gerald Tarrant",
        tint: "#5c2734",
        time: "1248 A.S. · Ch. 1, 3, 8, 10, 15, 19, 21, 25, 29, 31, 33, 36, 38, 40",
        note: "Returning home under threat of the Unnamed’s vengeance, Gerald Tarrant survives Hell’s torture, lures Calesta’s forces to Gastine, shatters the Sacrifice Pattern on Mount Shaitan, and enters his keep mortal and fae-blind.",
        visits: [
          {
            id: "cos-tarrant/mercia",
            place: "Mercia",
            label: "Refusing rescue for suicidal Mes",
            locator: "Crown of Shadows · Ch. 1",
            note: "Holding a Faraday sailor back by vocal compulsion when fear-donor Mes slips over God’s Mercy’s rail, Tarrant prepares for a punishing eleven-month westbound crossing.",
            cites: [CITE.B3_01],
          },
          {
            id: "cos-tarrant/fire-islands",
            place: "Fire Islands",
            label: "Surviving through Damien’s nightmares",
            locator: "Crown of Shadows · Ch. 1",
            note: "Sailing around volcanic blasts in the Fire Islands, Tarrant accepts Damien’s reluctant offer to reopen their nightmare bond for the final month to landfall.",
            cites: [CITE.B3_01],
          },
          {
            id: "cos-tarrant/faraday",
            place: "Faraday",
            label: "Reading a tsunami bore at sunset",
            locator: "Crown of Shadows · Ch. 1",
            note: "Braving painful fading light on deck inside wrecked Faraday harbor, Tarrant samples shallow coastal fae and diagnoses a Calesta-blinded tsunami strike.",
            cites: [CITE.B3_01],
          },
          {
            id: "cos-tarrant/hunters-keep-home",
            place: "The Hunter’s Keep",
            label: "Winged homecoming up River Lethe",
            locator: "Crown of Shadows · Ch. 3",
            note: "Flying west up River Lethe over Sattin and Sheva to his obsidian observatory, Tarrant probes Amoril for taint and feeds on a captive woman’s terror in his five-century library.",
            cites: [CITE.B3_03],
          },
          {
            id: "cos-tarrant/jaggonath-out",
            place: "Jaggonath",
            label: "Blue crystal on the Patriarch’s altar",
            locator: "Crown of Shadows · Ch. 8, 10, 15",
            note: "Slipping past Cathedral guards to place a cobalt ward-crystal before the Patriarch, Tarrant is seized from his boarded basement when Amoril opens a blood-channel to the Unnamed.",
            cites: [CITE.B3_08, CITE.B3_10, CITE.B3_15],
          },
          {
            id: "cos-tarrant/hell",
            place: "Tarrant’s Hell",
            label: "Acid serpents in the dark abyss",
            locator: "Crown of Shadows · Ch. 19",
            note: "Held cruciform by burrowing acid-serpents while the Unnamed indicts him for saving Mercia, Tarrant emerges scarred from eye to jaw with thirty days to live.",
            cites: [CITE.B3_19],
          },
          {
            id: "cos-tarrant/jaggonath-back",
            place: "Jaggonath",
            label: "Altruism chosen over nine centuries of night",
            locator: "Crown of Shadows · Ch. 21, 25",
            note: "Studying Senzei’s earthquake scrapbook in Allesha’s attic, Tarrant deduces that genuine self-sacrifice can kill sadistic Calesta and outlive its caster on Shaitan’s surge.",
            cites: [CITE.B3_21, CITE.B3_25],
          },
          {
            id: "cos-tarrant/lasta",
            place: "Lasta",
            label: "Foreseeing the Church march",
            locator: "Crown of Shadows · Ch. 29",
            note: "Crossing the Stekkis at Lasta and sheltering beside Damien in a foothill cave, Tarrant reads approaching futures showing Church troops marching straight for his keep.",
            cites: [CITE.B3_29],
          },
          {
            id: "cos-tarrant/seth",
            place: "Seth",
            label: "Silenced hooves and stolen helm",
            locator: "Crown of Shadows · Ch. 29",
            note: "Masking hoofbeats and conjuring phantom double-horses through Seth’s ambush, Tarrant stokes a stolen boat’s furnace and quietly kills a storm from the dark hold.",
            cites: [CITE.B3_29],
          },
          {
            id: "cos-tarrant/raksha-valley",
            place: "Raksha Valley",
            label: "Erasing tracks and deceiving Calesta",
            locator: "Crown of Shadows · Ch. 31, 33",
            note: "Scrubbing hoofprints across the northern monument plateau, Tarrant misleads Damien toward Gastine Pass so Calesta commits forty-eight ambushers to the wrong divide.",
            cites: [CITE.B3_31, CITE.B3_33],
          },
          {
            id: "cos-tarrant/black-ridge",
            place: "Black Ridge Pass",
            label: "Coldfire mercy atop the snow divide",
            locator: "Crown of Shadows · Ch. 33",
            note: "Igniting his coldfire blade to end his dying horses’ agony atop Black Ridge’s saddle, Tarrant suffers dawn burns masked by Calesta’s mist before Karril drags him underground.",
            cites: [CITE.B3_33],
          },
          {
            id: "cos-tarrant/shaitan",
            place: "Mount Shaitan",
            label: "Sunlight on a mortal face",
            locator: "Crown of Shadows · Ch. 36, 38",
            note: "Luring Calesta onto Shaitan’s crater rim with selfless love to shatter his enemy and shift Erna’s Pattern, Tarrant wakes human, sunlit, and wholly fae-blind after the alien Mother restarts his failing heart.",
            cites: [CITE.B3_36, CITE.B3_38],
            links: [PHASE_LINK("Phase III self-sacrifice shift", "phase-3-self-sacrifice")],
          },
          {
            id: "cos-tarrant/hunters-keep-end",
            place: "The Hunter’s Keep",
            label: "Final reckoning inside the ruined library",
            locator: "Crown of Shadows · Ch. 40",
            note: "Crawling days through his secret subterranean passage into Amoril’s befouled library, mortal Gerald Tarrant signals Damien to leave him alone with vengeful descendant Andrys.",
            cites: [CITE.B3_40],
          },
        ],
      },
      {
        name: "Andrys Tarrant",
        tint: "#8e4d3a",
        time: "~1242 & 1248 A.S. · Prologue, Ch. 2, 5, 9, 11, 18, 20, 24, 32, 37, 39–40, 42–43",
        note: "Eighth Survivor Andrys Tarrant accepts Calesta’s vengeance pact at Merentha, commissions ancestral armor in Jaggonath, leads the Church crusade into the Forest, claims his ancestor’s execution, and weds Narilka.",
        visits: [
          {
            id: "cos-andrys/merentha-out",
            place: "Merentha",
            label: "Eighth family purge and Calesta’s bargain",
            locator: "Crown of Shadows · Prologue",
            note: "Weeping beneath seven earlier Survivors’ portraits as he relives Samiel’s massacre five years earlier, drunken Andrys Tarrant accepts faceted-eyed Calesta’s intoxicating promise of vengeance.",
            cites: [CITE.B3_PRO],
            links: [TIMELINE_LINK("Eighth Tarrant Purge at Merentha", "cf-merentha-massacre")],
          },
          {
            id: "cos-andrys/jaggonath",
            place: "Jaggonath",
            label: "Golden-sun armor and Patriarch’s summons",
            locator: "Crown of Shadows · Ch. 2, 5, 9, 11, 20, 24",
            note: "Ordering a silver coronet and golden-sun breastplate from Gresham and Narilka, Andrys falls for the silversmith while obeying Calesta’s cathedral vigils until the Patriarch recruits him to impersonate the Hunter.",
            cites: [CITE.B3_02, CITE.B3_05, CITE.B3_09, CITE.B3_11, CITE.B3_20, CITE.B3_24],
            links: [TIMELINE_LINK("Andrys in Jaggonath and street riots", "cf-cos-andrys-riots")],
          },
          {
            id: "cos-andrys/kale",
            place: "Kale",
            label: "Five-day ride with eighty-seven warriors",
            locator: "Crown of Shadows · Ch. 32",
            note: "Hiding pill addiction and grief behind forged valor during five days along the west-bank highway, Andrys enters Kale beside the Patriarch’s crusade force.",
            cites: [CITE.B3_32],
          },
          {
            id: "cos-andrys/mordreth",
            place: "Mordreth",
            label: "Fealty oaths in Prophet’s armor",
            locator: "Crown of Shadows · Ch. 32",
            note: "Crossing the choppy Serpent to deserted Mordreth, Andrys dons replica Revivalist armor on a Forest-edge rise to receive fealty oaths from all eighty-seven Church soldiers.",
            cites: [CITE.B3_32],
          },
          {
            id: "cos-andrys/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Parapet rescue and library duel",
            locator: "Crown of Shadows · Ch. 37, 39–40",
            note: "Feeling Calesta vanish amid Shaitan’s shockwave, Andrys pulls back from undead darkness through Narilka’s tears, confronts mortal Gerald inside the library, and carries out a severed head.",
            cites: [CITE.B3_37, CITE.B3_39, CITE.B3_40],
          },
          {
            id: "cos-andrys/lethe",
            place: "River Lethe",
            label: "Blessing beside the dying Patriarch",
            locator: "Crown of Shadows · Ch. 42",
            note: "Standing with Narilka on River Lethe’s sunlit bank, Andrys witnesses the Patriarch accept sole spiritual blame for the crusade’s blood and seal the new Pattern.",
            cites: [CITE.B3_42],
          },
          {
            id: "cos-andrys/merentha-wed",
            place: "Merentha",
            label: "Wedding beneath Merentha’s great wall",
            locator: "Crown of Shadows · Ch. 43",
            note: "Wearing Earth-traditional white inside Merentha’s restored courtyard, Neocount Andrys weds Narilka beneath a silk canopy while unseen Iezu guests steady skeptical local lords.",
            cites: [CITE.B3_43],
            links: [TIMELINE_LINK("Andrys and Narilka wed at Merentha", "cf-cos-merentha-wedding")],
          },
        ],
      },
      {
        name: "Narilka Lessing",
        tint: "#a8446c",
        time: "1248 A.S. · Ch. 2, 5, 7, 9, 14, 20, 28, 30, 35, 39–40, 42–43",
        note: "Silversmith Narilka Lessing escapes the Forest, receives Saris’s immunity against Calesta, tracks Andrys alone into Amoril’s plague-rotted woods, pulls Andrys from darkness at the keep, and weds him at Merentha.",
        visits: [
          {
            id: "cos-narilka/hunters-keep-out",
            place: "The Hunter’s Keep",
            label: "Halting white wolves with Tarrant’s amulet",
            locator: "Crown of Shadows · Ch. 7",
            note: "Fleeing three nights through the herding Forest after Tarrant spares her, Narilka thrusts his bloodied golden medallion at Amoril and his deformed wolves to win escort to the treeline.",
            cites: [CITE.B3_07],
          },
          {
            id: "cos-narilka/jaggonath",
            place: "Jaggonath",
            label: "Silver coronet and Saris’s communion",
            locator: "Crown of Shadows · Ch. 2, 5, 9, 14, 20, 28, 30",
            note: "Forging Andrys’s sterling coronet and recognizing Tarrant’s slashed portrait, Narilka walks five miles to Saris’s temple for illusion-immunity, is refused crusade leave by the Patriarch, and resolves to follow anyway.",
            cites: [CITE.B3_02, CITE.B3_05, CITE.B3_09, CITE.B3_14, CITE.B3_20, CITE.B3_28, CITE.B3_30],
          },
          {
            id: "cos-narilka/mordreth",
            place: "Mordreth",
            label: "Slipping past guards in Andrys’s cape",
            locator: "Crown of Shadows · Ch. 35",
            note: "Unable to circle the trackless woods from Mordreth, Narilka charms camp guards into sheltering her inside Andrys’s vacant tent and walks past the rainy perimeter in his soldier’s cape.",
            cites: [CITE.B3_35],
          },
          {
            id: "cos-narilka/hunters-keep-back",
            place: "The Hunter’s Keep",
            label: "Hostage on the black parapet",
            locator: "Crown of Shadows · Ch. 35, 39–40",
            note: "Captured on the muddy Church trail by plague-rotted Amoril and locked in a flooded pit, Narilka refuses despair and cries out on the parapet to pull Andrys back from undead transformation.",
            cites: [CITE.B3_35, CITE.B3_39, CITE.B3_40],
          },
          {
            id: "cos-narilka/lethe",
            place: "River Lethe",
            label: "Standing beside Andrys at the river",
            locator: "Crown of Shadows · Ch. 42",
            note: "Emerging from the shattered mountain forest with the surviving column, Narilka watches the dying Patriarch bless her marriage across a thousand-year barrier of Church custom.",
            cites: [CITE.B3_42],
          },
          {
            id: "cos-narilka/merentha",
            place: "Merentha",
            label: "Filigree silver crowns in courtyard",
            locator: "Crown of Shadows · Ch. 43",
            note: "Wearing delicate silver crowns of her own crafting under Merentha’s bridal canopy, Narilka marries Andrys while slipping through the main gate away from jealous past rivals.",
            cites: [CITE.B3_43],
          },
        ],
      },
      {
        name: "Patriarch Jaxom IV",
        tint: "#b88a2e",
        time: "1248 A.S. · Ch. 4, 10, 16, 18, 22–24, 28, 32, 37, 39, 41–42",
        note: "Patriarch Jaxom IV quells anti-pagan riots in Jaggonath, shatters Tarrant’s crystal exposing his repressed adept power, marches an eighty-seven-strong crusade to demolish the Hunter’s Keep, and sacrifices his life in River Lethe.",
        visits: [
          {
            id: "cos-patriarch/jaggonath",
            place: "Jaggonath",
            label: "Davarti riot and cobalt ward-crystal",
            locator: "Crown of Shadows · Ch. 4, 10, 16, 18, 22–24, 28",
            note: "Halting Church arsonists at Davarti’s temple amid dispatches of Yamas hangings, Patriarch Jaxom IV breaks Tarrant’s blue crystal, awakens repressed adept sight in the relic vault, and raises an anti-Forest crusade.",
            cites: [
              CITE.B3_04,
              CITE.B3_10,
              CITE.B3_16,
              CITE.B3_18,
              CITE.B3_22,
              CITE.B3_23,
              CITE.B3_24,
              CITE.B3_28,
            ],
          },
          {
            id: "cos-patriarch/kale",
            place: "Kale",
            label: "Inaugural square sermon before thousands",
            locator: "Crown of Shadows · Ch. 32",
            note: "Making the first Patriarchal visit to Kale, Jaxom IV steps into the packed city square and channels collective devotion to steady the nervous border port.",
            cites: [CITE.B3_32],
          },
          {
            id: "cos-patriarch/mordreth",
            place: "Mordreth",
            label: "Casting pills into the Serpent",
            locator: "Crown of Shadows · Ch. 32",
            note: "Praying over shuttered Mordreth after fresh Forest killings, the Patriarch tosses Andrys’s secret drug cache into the strait and binds the warriors in fealty at the Forest border.",
            cites: [CITE.B3_32],
          },
          {
            id: "cos-patriarch/hunters-keep",
            place: "The Hunter’s Keep",
            label: "Withholding power and noon implosion",
            locator: "Crown of Shadows · Ch. 37, 39, 41",
            note: "Marching on foot past fallen horses up the Hunter’s slopes, the Patriarch restrains his own sorcery to spare Narilka and triggers Old Earth charges collapsing the keep at solar noon.",
            cites: [CITE.B3_37, CITE.B3_39, CITE.B3_41],
          },
          {
            id: "cos-patriarch/lethe",
            place: "River Lethe",
            label: "Arterial sacrifice locking Erna’s Pattern",
            locator: "Crown of Shadows · Ch. 42",
            note: "Wading to an icy midstream boulder, seventy-two-year-old Jaxom IV drives a sleeve-knife deep between forearm bones—echoing Leon Case’s colonial sacrifice to seal Erna’s Self-Sacrifice Pattern permanently.",
            cites: [CITE.B3_42],
            links: [
              TIMELINE_LINK("Patriarch’s River Lethe sacrifice", "cf-cos-lethe-seal"),
              PHASE_LINK("River Lethe arterial seal", "work-lethe-seal"),
            ],
          },
        ],
      },
      {
        name: "Amoril",
        tint: "#6d757a",
        time: "1248 A.S. · Ch. 3, 7, 12, 18, 34–35, 39–40",
        note: "Six-century albino lieutenant Amoril pours oath-tainted blue blood onto Tarrant’s torture slab for the Unnamed, triggers border slaughters at Mordreth, captures Narilka, and dies on the keep’s parapet.",
        visits: [
          {
            id: "cos-amoril/hunters-keep-out",
            place: "The Hunter’s Keep",
            label: "Blue blood treason on the pact slab",
            locator: "Crown of Shadows · Ch. 3, 7, 12",
            note: "After escorting spared Narilka to the border and reporting timber prospectors impaled, Amoril unlocks Tarrant’s torture chamber and slashes his palm to sell his master’s blood-channel to the Unnamed.",
            cites: [CITE.B3_03, CITE.B3_07, CITE.B3_12],
          },
          {
            id: "cos-amoril/mordreth",
            place: "Mordreth",
            label: "White-pack massacres breaking the truce",
            locator: "Crown of Shadows · Ch. 18",
            note: "Driven feral by the Unnamed’s brain-warping hunger, Amoril unleashes hand-pawed white beasts on Jahanna campers and Mordreth bedrooms, shattering five centuries of Forest deterrence.",
            cites: [CITE.B3_18],
          },
          {
            id: "cos-amoril/hunters-keep-end",
            place: "The Hunter’s Keep",
            label: "Keep slaughter and courtyard pyre",
            locator: "Crown of Shadows · Ch. 34–35, 39–40",
            note: "Butchering Tarrant’s staff and trapping Narilka inside a flooded stone pit, rotting Amoril holds a knife to her throat on the parapet until Andrys breaks free and soldiers burn his corpse.",
            cites: [CITE.B3_34, CITE.B3_35, CITE.B3_39, CITE.B3_40],
          },
        ],
      },
      {
        name: "Karril",
        tint: "#4f7c58",
        time: "1248 A.S. · Ch. 13, 15, 17, 19, 21, 27, 33, 36, 38, 43",
        note: "Iezu Karril guides Damien across the perception plane into Tarrant’s Hell, intercepts them atop Black Ridge, compels Calesta to drop his mist veil before their alien Mother on Shaitan, and attends Merentha’s wedding.",
        visits: [
          {
            id: "cos-karril/jaggonath-out",
            place: "Jaggonath",
            label: "Opening the Iezu perception plane",
            locator: "Crown of Shadows · Ch. 15, 17",
            note: "Initially refusing to risk counter-aspect agony inside Tarrant’s nightmares at the Temple of Pleasure, Karril meets Damien on true night and walks his projected spirit down to Tarrant’s basement.",
            cites: [CITE.B3_15, CITE.B3_17],
          },
          {
            id: "cos-karril/hell",
            place: "Tarrant’s Hell",
            label: "Transmuting cold terror into survival",
            locator: "Crown of Shadows · Ch. 19",
            note: "Weakening with every burn Damien endures on volcanic glass, Karril transmutes the victim plain’s chill dread into erotic heat to carry Damien to the Unnamed’s dark chamber.",
            cites: [CITE.B3_19],
          },
          {
            id: "cos-karril/jaggonath-back",
            place: "Jaggonath",
            label: "Counter-aspect slip in temple cellar",
            locator: "Crown of Shadows · Ch. 21",
            note: "Feeding scarred Tarrant blood inside her locked temple cellar, Karril inadvertently lets Damien deduce that an emotion antithetical to a Iezu’s aspect can destroy it.",
            cites: [CITE.B3_21],
          },
          {
            id: "cos-karril/black-ridge",
            place: "Black Ridge Pass",
            label: "Pulling travelers from dawn distortion",
            locator: "Crown of Shadows · Ch. 33",
            note: "Intercepting Damien and Tarrant on Black Ridge’s northern slope as Shaitan’s mists warp dawn light, Karril drags them into a deep mountainside cavern and warns that sibling Iezu are gathering.",
            cites: [CITE.B3_33],
          },
          {
            id: "cos-karril/shaitan",
            place: "Mount Shaitan",
            label: "Before the stranded Mother of the Iezu",
            locator: "Crown of Shadows · Ch. 13, 27, 36, 38",
            note: "As their stranded living-starship Mother watches a millennium of Iezu law fracture, Karril honors her protective oath on Shaitan’s flank, drops Calesta’s veil, and later dampens Damien’s Healing of mortal Tarrant.",
            cites: [CITE.B3_13, CITE.B3_27, CITE.B3_36, CITE.B3_38],
          },
          {
            id: "cos-karril/merentha",
            place: "Merentha",
            label: "Toasting a new Iezu future",
            locator: "Crown of Shadows · Ch. 43",
            note: "Mingling with ten disguised siblings beneath a Merentha shade tree during Andrys and Narilka’s banquet, Karril argues their Mother intended the Iezu to become a reproducing species and propositions Saris.",
            cites: [CITE.B3_43],
          },
        ],
      },
    ],
  });

  // BOOK 4: Nightborn: Coldfire Rising (24/24 units: NB_01..NB_23, NB_EPI)
  const book04 = buildBook({
    title: "Nightborn: Coldfire Rising",
    limits:
      "Covers all 23 chapters and Year 2 epilogue of Nightborn: Coldfire Rising from seedship orbit to the Year 1 Colony Plateau. Zoom into the northwestern plateau to trace every drop-pod camp, forest clearing, and palisade gate leg.",
    rawRoutes: [
      {
        name: "Leon Case",
        major: true,
        tint: "#285884",
        time: "Year 1 A.S. · Days 1–17 · Ch. 1–22",
        note: "First Colony Commander Leon Case wakes a secret specialist cohort after ninety orbital survey years, investigates Erna’s first Nightborn killings, executes Ian Casca after the module blast, and gives his arterial blood at the Southern Gate.",
        visits: [
          {
            id: "nb-leo/orbit",
            place: "Erna Orbit",
            label: "Halos III rejected and ninety-year stall",
            locator: "Nightborn · Ch. 1–2",
            note: "Bypassing Halos III and stalling ninety years in orbit over a three-mooned planet forty thousand light-years from Earth, Leon Case revives nine specialists before ordering 184 survivors down in drop pods.",
            cites: [CITE.NB_01, CITE.NB_02],
            links: [TIMELINE_LINK("Halos III rejected and orbit stall", "cf-halos")],
          },
          {
            id: "nb-leo/module",
            place: "Landing Module",
            label: "Landing quake and Tia’s hidden autopsy",
            locator: "Nightborn · Ch. 2, 4",
            note: "Watching the supply module survive a landing tremor on a granite plateau a mile from camp, Leo later stands inside its lab as Lise confirms something neatly tore Tia Reyes’s heart out.",
            cites: [CITE.NB_02, CITE.NB_04],
            links: [TIMELINE_LINK("Landing Day 1 on Erna", "cf-landing")],
          },
          {
            id: "nb-leo/camp-early",
            place: "Colony Camp",
            label: "Christening Erna and Faux-Julian attack",
            locator: "Nightborn · Ch. 3–8, 10–13, 15–16",
            note: "Naming Erna on Day 1, Leo logs Wayne’s boneless death, adopts Ian’s word fae, nearly dies embracing a Fae construct of his dead son Julian in Pod 4, and orders wards after a mess-tent chimera kills Tom Bennet.",
            cites: [
              CITE.NB_03,
              CITE.NB_04,
              CITE.NB_05,
              CITE.NB_06,
              CITE.NB_07,
              CITE.NB_08,
              CITE.NB_10,
              CITE.NB_11,
              CITE.NB_12,
              CITE.NB_13,
              CITE.NB_15,
              CITE.NB_16,
            ],
            links: [
              TIMELINE_LINK("First true night on Day 5", "cf-true-night"),
              TIMELINE_LINK("Council adopts the word fae", "cf-fae-named"),
            ],
          },
          {
            id: "nb-leo/sw-forest",
            place: "Southwest Forest",
            label: "Tia Reyes beneath the treeline",
            locator: "Nightborn · Ch. 4",
            note: "Leading foot searchers half a mile southwest across open grassland after drone sweeps, Leo discovers Tia Reyes dead beneath the trees with a single mangled chest wound and no drag marks.",
            cites: [CITE.NB_04],
          },
          {
            id: "nb-leo/palisade",
            place: "Palisade",
            label: "Backhoe blast and steel longhouse",
            locator: "Nightborn · Ch. 9–10, 13",
            note: "Rushing from Pod 4 as the colony’s largest backhoe explodes at the palisade trench, Leo oversees three linked cargo pods built into the eastern wall and authorizes Dani’s chapel tent.",
            cites: [CITE.NB_09, CITE.NB_10, CITE.NB_13],
          },
          {
            id: "nb-leo/north-woods",
            place: "Northern Woods",
            label: "Opened clasp on Sky’s snare",
            locator: "Nightborn · Ch. 14",
            note: "Following Team Paleo leader Sky through the north gate along orange-ribboned trails, Leo inspects a cleanly unfastened steel parachute clasp holding orange fur—first sign of native intelligence.",
            cites: [CITE.NB_14],
          },
          {
            id: "nb-leo/ians-clearing",
            place: "Ian’s Clearing",
            label: "Day 13 blast and fatal shot",
            locator: "Nightborn · Ch. 16–17",
            note: "Waiting with Lise in a damp gully as true night falls on Day 13, Leo frees two bound module guards moments before Ian detonates the Landing Module, then empties his pistol into Ian beneath falling ash.",
            cites: [CITE.NB_16, CITE.NB_17],
            links: [
              TIMELINE_LINK("Ian Casca’s Landing Module sacrifice", "cf-casca-sacrifice"),
              PHASE_LINK("Landing Module blast sacrifice", "work-landing-blast"),
            ],
          },
          {
            id: "nb-leo/camp-late",
            place: "Colony Camp",
            label: "Chapel confession and handwritten logs",
            locator: "Nightborn · Ch. 18–21",
            note: "Confessing Ian’s killing bloodstained in Dani’s chapel, Leo orders hand-transcribed survey maps from Speaker’s Rock, writes his first paper log on Day 15, and buckles in despair when Faren Whitehawk is drained bloodless.",
            cites: [CITE.NB_18, CITE.NB_19, CITE.NB_20, CITE.NB_21],
          },
          {
            id: "nb-leo/south-gate",
            place: "Southern Gate",
            label: "Day 17 arterial blood sacrifice",
            locator: "Nightborn · Ch. 22",
            note: "Summoning all 176 colonists to the Southern Gate on Day 17, Leon Case steps onto a sloped tarp beside Angie’s weathered talisman and drives a spearhead into his neck artery to empower Erna’s wards.",
            cites: [CITE.NB_22],
            links: [
              TIMELINE_LINK("Leon Case’s Day 17 gate sacrifice", "cf-leo-sacrifice"),
              PHASE_LINK("Day 17 Southern Gate blood-ward", "work-gate-blood"),
            ],
          },
        ],
      },
      {
        name: "Ian Casca",
        tint: "#5c2734",
        time: "Year 1 A.S. · Days 1–13 · Ch. 1, 4, 7–10, 12–13, 17–18",
        note: "Chief Botanist Ian Casca detects Erna’s uniform tree rings, first sees the blue fae tide during true night, studies Angela’s sigils in secret, and vaporizes the Landing Module to bind humanity to the planet.",
        visits: [
          {
            id: "nb-ian/orbit",
            place: "Erna Orbit",
            label: "Early revival in Leo’s inner circle",
            locator: "Nightborn · Ch. 1",
            note: "Woken ahead of general stasis revival by Annalise Perez, botanist Ian Casca joins Leo’s Observation briefing tasked with studying Erna’s mysterious ninety-year survey delay.",
            cites: [CITE.NB_01],
          },
          {
            id: "nb-ian/sw-forest",
            place: "Southwest Forest",
            label: "Uniform tree rings and Tia’s search",
            locator: "Nightborn · Ch. 4",
            note: "Right after presenting wood cores showing unnaturally uniform annual growth rings despite volcanism, Ian joins the foot search locating Tia Reyes at the southwest treeline.",
            cites: [CITE.NB_04],
          },
          {
            id: "nb-ian/north-woods",
            place: "Northern Woods",
            label: "Unarmed meditation by a forest stream",
            locator: "Nightborn · Ch. 7",
            note: "Sneaking alone past camp noise to a flowering stream glade, Ian lays his gun on moss and pleads as an unarmed supplicant for Erna’s mycorrhizal-like network to reveal itself.",
            cites: [CITE.NB_07],
          },
          {
            id: "nb-ian/camp",
            place: "Colony Camp",
            label: "Blue waves on true night",
            locator: "Nightborn · Ch. 8–10, 13",
            note: "Seeing blue waves and violet tendrils rise by the boundary fence on Day 5 true night, Ian coins the term fae and secretly seeks symbology training from Angie Carmelo.",
            cites: [CITE.NB_08, CITE.NB_09, CITE.NB_10, CITE.NB_13],
            links: [PHASE_LINK("Phase I responsive Fae", "phase-1-responsive")],
          },
          {
            id: "nb-ian/clearing-1",
            place: "Ian’s Clearing",
            label: "Bark mandala and stolen ambition",
            locator: "Nightborn · Ch. 12",
            note: "Slipping past northern palisade crews to burn Angie’s bark diagram in a dirt circle, Ian unlocks vivid blue fae-sight, shapes a childhood bully’s face, and resolves to conceal his discovery.",
            cites: [CITE.NB_12],
          },
          {
            id: "nb-ian/module",
            place: "Landing Module",
            label: "Rigging Earth’s legacy to burn",
            locator: "Nightborn · Ch. 17",
            note: "Binding guards Eric Fielder and Liz Breslav into sacks to spare their lives, Ian rigs explosives inside the Landing Module to offer Earth’s database, laboratories, and DNA.",
            cites: [CITE.NB_17],
          },
          {
            id: "nb-ian/clearing-2",
            place: "Ian’s Clearing",
            label: "Sacrifice Pattern forged in ash",
            locator: "Nightborn · Ch. 17–18",
            note: "Chanting in a scarlet stole beside his stone altar as the Landing Module explodes into day-bright ash, Ian welcomes Leo’s gunfire having permanently locked Erna into the Sacrifice Pattern.",
            cites: [CITE.NB_17, CITE.NB_18],
            links: [PHASE_LINK("Phase II Sacrifice Pattern", "phase-2-sacrifice")],
          },
        ],
      },
      {
        name: "Dr. Angela Carmelo",
        tint: "#7a5388",
        time: "Year 1–2 A.S. · Ch. 10–11, 13–16, 19, 21–23 & Epilogue",
        note: "Applied symbologist Dr. Angela Carmelo diagnoses Erna’s mnemonic fingerprints, unlocks blue fae-sight to blood-ward the Southern Gate, guides Leo’s Day 17 sacrifice, bans blood magic as Second Commander, and joins Year 2 exploration.",
        visits: [
          {
            id: "nb-angie/camp-1",
            place: "Colony Camp",
            label: "Mnemonic fingerprints and chimera crisis",
            locator: "Nightborn · Ch. 10–11, 13, 15, 19",
            note: "Recalling her ruined Terran tenure, Angie joins Leo’s advisory circle, explains how the fae scans dormant episodic memories, and wins authorization for wards after the mess-tent chimera.",
            cites: [CITE.NB_10, CITE.NB_11, CITE.NB_13, CITE.NB_15, CITE.NB_19],
          },
          {
            id: "nb-angie/palisade",
            place: "Palisade",
            label: "Ancestral plaques at four cardinal gates",
            locator: "Nightborn · Ch. 14, 16, 19",
            note: "Initially rebuffed by Leo outside the tech canopy, Angie hangs rustic printed symbol plaques at the palisade’s four points so colonists can anchor shared protective focus.",
            cites: [CITE.NB_14, CITE.NB_16, CITE.NB_19],
          },
          {
            id: "nb-angie/south-gate",
            place: "Southern Gate",
            label: "Blood-traced ward and Leo’s tarp",
            locator: "Nightborn · Ch. 19, 21–22",
            note: "Dropping Submission from her mandala to gain blue fae-sight, Angie paints the south gate plaque in her own blood on Day 14 and later harvests Leo’s Day 17 blood for the perimeter wards.",
            cites: [CITE.NB_19, CITE.NB_21, CITE.NB_22],
            links: [TIMELINE_LINK("Angie paints first blood-ward", "cf-angie-ward")],
          },
          {
            id: "nb-angie/camp-2",
            place: "Colony Camp",
            label: "Second Commander and plastic-eating fungus",
            locator: "Nightborn · Ch. 23 & Epilogue",
            note: "Elected Second Commander on Day 20 while banning future blood sacrifice, Angie discovers plastic-digesting fungus beneath her cabin bench in Year 2 as Anton Sky Rachkovsky wins the first free vote.",
            cites: [CITE.NB_23, CITE.NB_EPI],
            links: [TIMELINE_LINK("Year 2 election and proto-rakh watcher", "cf-proto-rakh")],
          },
        ],
      },
      {
        name: "Annalise Perez",
        tint: "#2e7a62",
        time: "Year 1 A.S. · Days 1–18 · Ch. 1–2, 4, 6, 8–9, 11, 13, 15–18, 20–22",
        note: "Chief medical officer Annalise Perez revives Leo’s specialists, shoots Faux-Julian in Pod 4, salvages Penicillium spores from the blasted module, tracks Ian to his forest altar, and stands beside Leo’s cremation pyre.",
        visits: [
          {
            id: "nb-lise/orbit",
            place: "Erna Orbit",
            label: "Sixteen lost in prolonged stasis",
            locator: "Nightborn · Ch. 1–2",
            note: "Pressing Leo to admit his ten-person contingency plan aboard the stalled seedship, Lise oversees full revival and grieves sixteen stasis degradations before landing with the advance team.",
            cites: [CITE.NB_01, CITE.NB_02],
          },
          {
            id: "nb-lise/sw-forest",
            place: "Southwest Forest",
            label: "Forensic check under the trees",
            locator: "Nightborn · Ch. 4",
            note: "Inspecting Tia Reyes’s stiff corpse beneath southwest foliage, Lise backs Wayne Reinhart’s alien-organism caution and arranges a windbreaker litter to the module laboratory.",
            cites: [CITE.NB_04],
          },
          {
            id: "nb-lise/module",
            place: "Landing Module",
            label: "Autopsies and Penicillium vats",
            locator: "Nightborn · Ch. 4, 9, 11",
            note: "Confirming Tia’s heart extraction and Wayne’s vanished skeleton inside her module lab, Lise cultures Penicillium mold in fermentation tanks and stabilizes Leo after the Pod 4 attack.",
            cites: [CITE.NB_04, CITE.NB_09, CITE.NB_11],
          },
          {
            id: "nb-lise/camp",
            place: "Colony Camp",
            label: "Shooting Faux-Julian and salvaging spores",
            locator: "Nightborn · Ch. 6, 8, 11, 13, 15, 18, 20–21",
            note: "Emptying her pistol into a blue-eyed Faux-Julian latched onto Leo, Lise finds Jeff Hodges’s overdose, salvages a charred Penicillium cylinder sleeve after Day 13, and examines bloodless Faren Whitehawk.",
            cites: [
              CITE.NB_06,
              CITE.NB_08,
              CITE.NB_11,
              CITE.NB_13,
              CITE.NB_15,
              CITE.NB_18,
              CITE.NB_20,
              CITE.NB_21,
            ],
          },
          {
            id: "nb-lise/ians-clearing",
            place: "Ian’s Clearing",
            label: "Uncovering Ian’s bone-ringed altar",
            locator: "Nightborn · Ch. 16–17",
            note: "Trailing Ian along Sky’s path to a stained flat rock and buried knife-cut animal bones, Lise returns on Day 13 true night to cut free the two bound module guards.",
            cites: [CITE.NB_16, CITE.NB_17],
          },
          {
            id: "nb-lise/south-gate",
            place: "Southern Gate",
            label: "White parachute shroud on the pyre",
            locator: "Nightborn · Ch. 22",
            note: "Fainting as Leo cuts his own throat at the Southern Gate, Lise reads his goodbye letter and stands unmoving beside his wind-scattered cremation bier in the southern field.",
            cites: [CITE.NB_22],
          },
        ],
      },
      {
        name: "Pravida Rakhi",
        tint: "#b06a2b",
        time: "Year 1–2 A.S. · Ch. 1, 4, 7, 9, 11, 16 & Epilogue",
        note: "Xenobiologist Pravida Rakhi examines Erna’s planetary biology from orbit, reframes the Fae as an indifferent medium rather than a hostile immune system, and steps into Year 2 woods to study the first proto-rakh watcher.",
        visits: [
          {
            id: "nb-pravida/orbit",
            place: "Erna Orbit",
            label: "Early xenobiology briefing in stasis",
            locator: "Nightborn · Ch. 1",
            note: "Revived ahead of the main roster by Annalise Perez, Pravida enters Observation to investigate why the seedship surveyed Erna for ninety years.",
            cites: [CITE.NB_01],
          },
          {
            id: "nb-pravida/module",
            place: "Landing Module",
            label: "Unprecedented predation in the lab",
            locator: "Nightborn · Ch. 4",
            note: "Reviewing Tia Reyes’s missing heart inside the Landing Module database, Pravida confirms no human exocolony ever documented such surgical organ removal.",
            cites: [CITE.NB_04],
          },
          {
            id: "nb-pravida/camp",
            place: "Colony Camp",
            label: "From immune response to neutral Fae",
            locator: "Nightborn · Ch. 7, 9, 11, 16 & Epilogue",
            note: "Initially warning the council that Erna rejects humans like an infection, Pravida revises her theory over frozen Sally Chang—viewing the Fae as indifferent—and celebrates Year 2 with floral Ernan wine.",
            cites: [CITE.NB_07, CITE.NB_09, CITE.NB_11, CITE.NB_16, CITE.NB_EPI],
          },
          {
            id: "nb-pravida/north-woods",
            place: "Northern Woods",
            label: "Claiming Sky’s slot for the proto-rakh",
            locator: "Nightborn · Epilogue (Year 2)",
            note: "Hearing reports of an intelligent watcher shifting between four limbs and upright posture at the treeline, Pravida joins Angie’s dawn expedition—foreshadowing her 41 A.S. rakh declaration.",
            cites: [CITE.NB_EPI],
            links: [TIMELINE_LINK("Pravida Rakhi’s 41 A.S. rakh thesis", "cf-pravida-41")],
          },
        ],
      },
    ],
  });

  // BOOK 5 (Chronological #2): Dominion (1/1 unit: DOM — Year 613 A.S., 12 scenes)
  const book05 = buildBook({
    title: "Dominion",
    limits:
      "Originally published in 2012 and revised for Nightborn: Coldfire Rising in 2023, Dominion is set in Year 613 A.S. Covers all twelve scenes across the western approach and interior of the Forbidden Forest; zoom in to trace Gerald Tarrant, Amoril, and Knight Faith.",
    rawRoutes: [
      {
        name: "Gerald Tarrant",
        major: true,
        tint: "#5c2734",
        time: "Year 613 A.S. · Dominion",
        note: "Drawn across the Serpent Straits by the Forbidden Forest’s psychic pull, Gerald Tarrant binds albino sorcerer Amoril in a moonlit clearing, masters the living fae maelstrom, spares Knight Faith as a challenge to his Church, and claims the woods.",
        visits: [
          {
            id: "dom-tarrant/farmhouse",
            place: "Rural Farmhouse",
            label: "Root cellar awakening and stolen unhorse",
            locator: "Dominion · Year 613, Scene 1",
            note: "Waking at sunset in a rural cellar twelve miles west of the Forest, Tarrant feeds safely from a Bound farmer’s daughter, rewrites memory, and commandeers a passing unhorse eastward.",
            cites: [CITE.DOM],
            links: [TIMELINE_LINK("Tarrant binds Amoril in Year 613", "cf-dominion-amoril")],
          },
          {
            id: "dom-tarrant/borderlands",
            place: "Forest Borderlands",
            label: "Northern peaks and aurora earth-fae",
            locator: "Dominion · Year 613, Scene 5",
            note: "Watching violet-streaked blue earth-fae ripple like northern auroras beneath jagged peaks, Tarrant conserves his sword’s stored power, releases his balking mount, and walks alone into the whirlpool.",
            cites: [CITE.DOM],
          },
          {
            id: "dom-tarrant/clearing",
            place: "Moonlit Clearing",
            label: "Restoring Amoril under blood oath",
            locator: "Dominion · Year 613, Scenes 7–8",
            note: "Following a human-resonant howl to mutant wolves around a bleeding white alpha, Tarrant cold-cauterizes its flank, extracts a lifelong oath, restores albino sorcerer Amoril, and marks his brow in undead blood.",
            cites: [CITE.DOM],
            links: [PHASE_LINK("Dominion Forest symbiosis", "work-dominion-canopy")],
          },
          {
            id: "dom-tarrant/stream-bed",
            place: "Stream Bed",
            label: "Conquering the maelstrom and sparing Faith",
            locator: "Dominion · Year 613, Scenes 9, 11",
            note: "Mastering the surging Forest maelstrom through iron will, Tarrant emerges beside vine-trapped Knight Faith, overcomes raging bloodlust without feeding, shatters the vines in frost, and sends her south to warn the Church.",
            cites: [CITE.DOM],
            links: [TIMELINE_LINK("Tarrant spares Knight Faith in Year 613", "cf-dominion-faith")],
          },
          {
            id: "dom-tarrant/deep-forest",
            place: "Deep Forest",
            label: "From bloodthirst to fear-feeding dominion",
            locator: "Dominion · Year 613, Scene 12",
            note: "Rejoined by loyal Amoril beneath the moonlit northern peaks, Tarrant feels centuries of blood-hunger give way to direct fear-feeding and leads his new servant deeper into the woods to weave a twilight canopy.",
            cites: [CITE.DOM],
          },
        ],
      },
      {
        name: "Amoril",
        tint: "#6d757a",
        time: "Year 613 A.S. · Dominion",
        note: "Warped years earlier into a gaunt white wolf leading mutant beasts, amnesiac sorcerer Amoril is impaled by Faith’s blessed blade, restored to human form under Tarrant’s blood oath, and begins six centuries of Forest service.",
        visits: [
          {
            id: "dom-amoril/stream-bed",
            place: "Stream Bed",
            label: "White wolf impaled by blessed steel",
            locator: "Dominion · Year 613, Scene 6",
            note: "Encircling a lost Church knight with two dozen hand-pawed mutant wolves along a moonlit algae-slick gully, the gaunt white leader takes a deep flank thrust from Faith’s sword.",
            cites: [CITE.DOM],
          },
          {
            id: "dom-amoril/clearing",
            place: "Moonlit Clearing",
            label: "Agonizing restoration and blood mark",
            locator: "Dominion · Year 613, Scenes 7–8",
            note: "Swearing absolute lifelong servitude in human speech as Tarrant scatters his pack, Amoril endures cellular coldfire Transforming back into an albino man wearing his master’s cloak and blood-marked brow.",
            cites: [CITE.DOM],
          },
          {
            id: "dom-amoril/deep-forest",
            place: "Deep Forest",
            label: "Choosing to follow deeper under canopy",
            locator: "Dominion · Year 613, Scene 12",
            note: "Defying Tarrant’s instruction to wait beside the river, Amoril trails his new master silently through the subdued Forest and commits to reshaping the domain at his side.",
            cites: [CITE.DOM],
          },
        ],
      },
      {
        name: "Faith",
        tint: "#b88a2e",
        time: "Year 613 A.S. · Dominion",
        note: "Fae-immune Church knight Faith survives a borderland cult ambush, fights mutant wolves along an interior stream bed using Earth’s blessing, defies Tarrant in living vines, and limps south carrying his warning.",
        visits: [
          {
            id: "dom-faith/borderlands-in",
            place: "Forest Borderlands",
            label: "Cult mob ambush of twelve knights",
            locator: "Dominion · Year 613, Scenes 2–3",
            note: "Guarding fallen comrade Niklause against a borderland demon until a cultist mob buries her twelve-knight band, Faith wakes deep inside the Forest stripped of every weapon except her blessed sword.",
            cites: [CITE.DOM],
          },
          {
            id: "dom-faith/stream-bed",
            place: "Stream Bed",
            label: "Wolf fight and living black vines",
            locator: "Dominion · Year 613, Scenes 4, 6, 10–11",
            note: "Relying on rare fae-immune Earth’s blessing, Faith follows a dry gully to wound the white wolf leader, tracks downstream water with a floating leaf, and defies Tarrant while snared in living vines.",
            cites: [CITE.DOM],
          },
          {
            id: "dom-faith/borderlands-out",
            place: "Forest Borderlands",
            label: "Carrying the Prophet’s challenge southward",
            locator: "Dominion · Year 613, Scenes 11–12",
            note: "Released when Tarrant shatters the vines in frost and points south, wounded Faith trusts his bearing and limps unmolested out toward the southern border to warn the Church.",
            cites: [CITE.DOM],
          },
        ],
      },
    ],
  });

  const sheetNote = curly(
    "Erna’s three continents are drawn from compass bearings, sea voyages, tectonic clues, and overland marches across all five volumes, so every coastal position is estimated. The Serpent Straits splits the Western Continent between the Forbidden Forest, Raksha Valley, and volcanic Mount Shaitan to the north, and Ganji-on-the-Cliffs, the Divider Mountains, Eastern Autarchy, Worldsend Mountains, and Canopy-walled Rakhlands to the south; the Year 1 Colony Plateau lies in the northwestern interior. Across volcanic Novatlantis and the Fire Islands rise the Eastern Continent’s Inland Sea, Mercia, Protectorates, Terata Island, and Esperanova, separated by the Sea of Dreams from Hellsport, Freeshore, the Wasting, and the Black Lands. Broken legs mark off-page cuts, tunnels, or metaphysical crossings.",
  );

  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "north",
    symbolScale: 0.96,
    compass: [736, 845],
    cartouche: [745, 72],
    ships: [
      [518, 892, 0.84],
      [852, 774, 0.82],
    ],
    boundaries: [
      // The Canopy — shifting living barrier walling off the Rakhlands
      [
        [454, 808],
        [460, 684],
        [456, 534],
        [496, 480],
        [562, 468],
        [636, 480],
        [674, 548],
        [676, 654],
        [654, 756],
        [596, 834],
      ],
    ],
    note: sheetNote,
    sources: geoSrc.list,
  };

  return {
    id: SHEET_ID,
    name: SHEET_NAME,
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [44, 34, 1312, 892],
    note: sheetNote,
    sources: geoSrc.list,
    geography,
    land,
    places,
    passages,
    books: [book04, book05, book01, book02, book03],
  };
}

function validateInternalInvariants(sheet) {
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

  // Enforce canonical chronological book ordering and Dominion pre-Keep invariant.
  const actualTitles = sheet.books.map((b) => b.title);
  if (JSON.stringify(actualTitles) !== JSON.stringify(EXPECTED_BOOKS)) {
    fail(`Book order mismatch: expected ${EXPECTED_BOOKS.join(", ")}, got ${actualTitles.join(", ")}`);
  }
  const domBook = sheet.books.find((b) => b.title === "Dominion");
  if (domBook) {
    if (!/2012.*revised.*2023/.test(domBook.limits) || !/Year 613 A\.S\./.test(domBook.limits)) {
      fail("Dominion limits must cite 2012 original, 2023 revision, and Year 613 A.S.");
    }
    for (const r of domBook.routes) {
      for (const s of r.stops) {
        if (s === "Black Keep" || s === "The Hunter’s Keep") {
          fail(`Dominion route ${r.name} must not stop at pre-built ${s}`);
        }
      }
    }
  }

  // Enforce 100% unit coverage across all 170 primary-text CITE keys.
  const missingUnits = [];
  for (const [key, citeStr] of Object.entries(CITE)) {
    if (!citedSources.has(citeStr)) missingUnits.push(`${key} (${citeStr})`);
  }
  if (missingUnits.length) {
    fail(`Missing unit coverage (${missingUnits.length}/170): ` + missingUnits.join(", "));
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
  const bookFiles = [
    "prequel-01.json",
    "prequel-02.json",
    "coldfire-01.json",
    "coldfire-02.json",
    "coldfire-03.json",
  ];
  const mapDoc = {
    version: 1,
    id: sheet.id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    lead: true,
    layout: sheet.layout,
    preview: sheet.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };
  fs.rmSync(path.join(dir, "books"), { recursive: true, force: true });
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
