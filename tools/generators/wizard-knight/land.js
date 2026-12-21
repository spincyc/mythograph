// Stage 4 Cold-Room Sheet 1 Generator: wizard-knight-mythgarthr (land chart)
// "Mythgarthr & the Western Sea" — Celidon, Jotunland, Osterland & Western Sea
// Built exclusively from the cold-room 113-unit primary extraction and common.js.
"use strict";

const path = require("path");
const { faults, weigh } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.land;
const SHEET_NAME = "Mythgarthr";

const TIMELINE_LINK = (label, eventId) => {
  if (!IDS.events.includes(eventId)) throw new Error(`Unknown timeline event ID: ${eventId}`);
  return { label: curly(label), hash: `#${IDS.sheets.timeline}?event=${eventId}` };
};

const OATH_LINK = (label, itemId) => {
  if (!IDS.oathItems.includes(itemId)) throw new Error(`Unknown oath item ID: ${itemId}`);
  return { label: curly(label), hash: `#${IDS.sheets.oaths}?item=${itemId}` };
};

// Build a book document with per-book Track B citation table and strict visit integrity.
function buildBook({ title, limits, rawRoutes }) {
  const src = sourceTable();
  const routes = rawRoutes.map((r) => {
    const visits = r.visits.map((v) => ({
      id: v.id,
      place: v.place,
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
    CITE.K_GLOSS,
    CITE.K01,
    CITE.K02,
    CITE.K04,
    CITE.K16,
    CITE.K22,
    CITE.K28,
    CITE.K31,
    CITE.K43,
    CITE.K49,
    CITE.K56,
    CITE.K62,
    CITE.K68,
    CITE.W_GLOSS,
    CITE.W16,
    CITE.W26,
    CITE.W27,
    CITE.W35,
    CITE.W37,
    CITE.W38,
    CITE.W39,
    CITE.W40,
  ]);

  // Continental western-seaboard mainland anchored flush to top (y=-40), right (x=1440),
  // and bottom-right (y=990), forming Celidon's southward-jutting peninsula (K:ch16).
  const mainlandCoast = [
    [1440, -40],
    [474, -40],
    [476, 18],
    [492, 54],
    [472, 86],
    [484, 114],
    [514, 134],
    [492, 168],
    [478, 198],
    [504, 224],
    [496, 256],
    [518, 282],
    [536, 294],
    [516, 306],
    [496, 332],
    [512, 356],
    [556, 372],
    [572, 396],
    [564, 422],
    [522, 434],
    [508, 452],
    [544, 474],
    [540, 504],
    [568, 524],
    [588, 542],
    [566, 566],
    [578, 592],
    [548, 616],
    [564, 646],
    [552, 676],
    [568, 704],
    [536, 734],
    [578, 744],
    [544, 758],
    [518, 788],
    [532, 822],
    [560, 858],
    [608, 888],
    [666, 912],
    [736, 918],
    [806, 902],
    [876, 896],
    [952, 906],
    [1036, 892],
    [1106, 912],
    [1168, 946],
    [1222, 990],
    [1440, 990],
  ];

  // Bluestone Island (~1/4 mile off Irringsmouth; steeper west cliffs by Parka's Cave).
  const bluestoneCoast = [
    [432, 292],
    [438, 282],
    [450, 278],
    [464, 284],
    [468, 294],
    [462, 306],
    [450, 314],
    [436, 312],
    [429, 302],
  ];

  const land = {
    coast: [mainlandCoast, bluestoneCoast],
    ridges: [
      // Mountains of the Mice (west spine from coastal bluffs past Grotto to High Pass)
      [
        [528, 212],
        [588, 204],
        [652, 202],
        [724, 198],
        [794, 204],
      ],
      // Mountains of the Mice (east spine from High Pass to Mountains of the Sun)
      [
        [876, 202],
        [948, 194],
        [1026, 198],
        [1108, 210],
        [1182, 224],
      ],
      // Mountains of the Sun (north spine separating Celidon from Osterland)
      [
        [1212, 128],
        [1198, 216],
        [1188, 308],
        [1174, 404],
        [1164, 468],
      ],
      // Mountains of the Sun (south spine past Forest Fight to Greenflood headwaters)
      [
        [1162, 502],
        [1176, 582],
        [1196, 658],
        [1224, 734],
      ],
      // Mountain of Fire volcanic cape massif
      [
        [558, 804],
        [594, 822],
        [634, 842],
        [664, 826],
      ],
      // Southeastern Osterland frontier spur
      [
        [1276, 782],
        [1332, 838],
        [1378, 902],
      ],
      // Northern Mountains of the Sun eastern shoulder (toward Jotunhome)
      [
        [1236, 98],
        [1288, 124],
        [1346, 116],
        [1396, 146],
      ],
    ],
    hills: [
      // Jotunland rolling brown hills (west)
      [
        [562, 162],
        [626, 154],
        [692, 164],
      ],
      // Jotunland rolling brown hills (east, millet grassfire uplands)
      [
        [902, 148],
        [976, 134],
        [1054, 148],
      ],
      // Far northern Jotunhome uplands
      [
        [954, 58],
        [1036, 48],
        [1128, 58],
        [1222, 78],
      ],
      // The Downs (northern Celidon uplands south of the Mice)
      [
        [548, 244],
        [602, 236],
        [676, 232],
      ],
      // Broken lands east of Kingsdoom
      [
        [694, 542],
        [738, 560],
        [776, 594],
      ],
      // Southern desert escarpment near Sandhill
      [
        [814, 844],
        [892, 868],
        [986, 864],
        [1078, 840],
      ],
      // Eastern Osterland uplands (north and south of Khazneh plains)
      [
        [1246, 266],
        [1308, 254],
        [1368, 272],
      ],
      [
        [1248, 686],
        [1314, 672],
        [1374, 694],
      ],
    ],
    rivers: [
      // The Irring flowing east-to-west to Irringsmouth
      [
        [1172, 294],
        [1078, 306],
        [974, 314],
        [868, 316],
        [764, 318],
        [664, 314],
        [594, 306],
        [526, 294],
      ],
      // The Griffin issuing from Grotto gorge into the Irring
      [
        [652, 212],
        [648, 246],
        [656, 282],
        [648, 312],
      ],
      // Wulfkil creek feeding the Griffin from Glennidam woods
      [
        [736, 268],
        [702, 282],
        [656, 284],
      ],
      // Northern Jotunland stream (shallow ford north of Bymir's Farm)
      [
        [948, 102],
        [868, 112],
        [776, 104],
        [664, 104],
        [550, 102],
        [484, 102],
      ],
      // The Greenflood flowing east-to-west across southern arid plain to its estuary
      [
        [1208, 678],
        [1124, 698],
        [1036, 712],
        [964, 720],
        [914, 728],
        [858, 738],
        [758, 746],
        [652, 748],
        [554, 744],
      ],
      // Eastern Osterland river running out from the Mountains of the Sun past Khazneh
      [
        [1184, 412],
        [1248, 434],
        [1326, 422],
        [1416, 408],
      ],
    ],
    // Irregular multi-lobed concave forests (14-20 vertices each, zero rectangles)
    forests: [
      // Primeval Forest of Northern Celidon (deeply lobed around Griffin, Glennidam, Outlaws' Cave)
      [
        [598, 258],
        [634, 232],
        [674, 246],
        [726, 230],
        [784, 252],
        [826, 268],
        [876, 238],
        [934, 244],
        [994, 232],
        [1054, 248],
        [1098, 236],
        [1126, 268],
        [1086, 294],
        [1028, 284],
        [964, 308],
        [898, 292],
        [846, 306],
        [778, 292],
        [712, 308],
        [626, 294],
      ],
      // War Way & Michael's Pool woodland (curved clearings around Sheerwall and Huld's)
      [
        [684, 344],
        [726, 330],
        [768, 344],
        [802, 338],
        [814, 366],
        [784, 384],
        [796, 410],
        [756, 426],
        [724, 402],
        [694, 392],
        [672, 368],
      ],
      // Mountains of the Sun & Forest Fight eastern crescent woodland
      [
        [1046, 468],
        [1096, 454],
        [1140, 478],
        [1152, 526],
        [1132, 566],
        [1156, 612],
        [1112, 636],
        [1066, 608],
        [1024, 624],
        [992, 584],
        [1032, 548],
        [1008, 504],
      ],
      // Ringwood copse southeast of Redhall (separated by open Celidon vale)
      [
        [894, 536],
        [938, 524],
        [968, 548],
        [952, 586],
        [914, 598],
        [876, 582],
        [882, 556],
      ],
    ],
    // Irregular wind-carved arid plains north and south of Greenflood (zero rectangles)
    deserts: [
      // Southern arid plain north of Greenflood
      [
        [626, 646],
        [684, 632],
        [746, 650],
        [818, 636],
        [886, 652],
        [962, 638],
        [1038, 656],
        [1108, 648],
        [1132, 682],
        [1064, 696],
        [988, 704],
        [908, 712],
        [826, 722],
        [734, 728],
        [656, 722],
        [614, 688],
      ],
      // Burning Mountain & Sandhill southern wastes
      [
        [654, 774],
        [724, 762],
        [802, 774],
        [884, 760],
        [968, 774],
        [1054, 762],
        [1112, 788],
        [1084, 832],
        [1018, 846],
        [956, 834],
        [882, 852],
        [804, 834],
        [738, 848],
        [676, 824],
      ],
    ],
    roads: [
      // The War Way: Kingsdoom -> Sheerwall -> Michael's Pool -> Huld's Cottage -> High Pass -> Utgard
      {
        name: "The War Way",
        kind: "highway",
        points: [
          [588, 548],
          [622, 496],
          [668, 446],
          [684, 424],
          [736, 376],
          [808, 328],
          [832, 266],
          [836, 204],
          [856, 144],
          [846, 102],
          [836, 66],
        ],
      },
      // River Road along north bank of the Irring
      {
        name: "River Road",
        kind: "road",
        points: [
          [526, 294],
          [576, 284],
          [622, 262],
          [682, 272],
          [748, 268],
          [842, 274],
          [948, 276],
        ],
      },
      // Forcetti to Sheerwall patrolled road via Nukara's Farm
      {
        name: "Forcetti Road",
        kind: "road",
        points: [
          [562, 404],
          [590, 438],
          [614, 456],
          [654, 444],
          [684, 424],
        ],
      },
      // Road from Kingsdoom north via Redhall & Goldenlawn to the War Way
      {
        name: "Kingsdoom Road",
        kind: "road",
        points: [
          [588, 548],
          [606, 562],
          [728, 546],
          [816, 514],
          [872, 498],
          [868, 438],
          [840, 366],
          [808, 328],
        ],
      },
      // Southern coastal & desert road: Thortower -> Mountain of Fire -> Coastal Cliff Road -> Sandhill -> Greenflood
      {
        name: "Southern Coast Road",
        kind: "road",
        points: [
          [606, 562],
          [608, 648],
          [604, 718],
          [592, 822],
          [658, 804],
          [728, 788],
          [702, 892],
          [836, 876],
          [956, 846],
          [934, 786],
          [914, 728],
        ],
      },
      // Western Sea merchant lane (Western Trader route — unlabeled to stay clear of ships)
      {
        kind: "sealane",
        points: [
          [526, 294],
          [444, 326],
          [374, 356],
          [332, 468],
          [326, 616],
          [364, 774],
          [468, 826],
          [592, 822],
        ],
      },
      // Coastal trading lane north from Mountain of Fire to Bay of Forcetti
      {
        kind: "sealane",
        points: [
          [592, 822],
          [494, 788],
          [488, 672],
          [498, 546],
          [476, 446],
          [562, 404],
        ],
      },
    ],
  };

  const places = {
    settlements: {
      "Bluestone Island": { at: [448, 294], offset: [-10, 4], kind: "ruin" },
      Irringsmouth: { at: [526, 294], offset: [10, 12], major: true, kind: "port" },
      "Bold Berthold’s Hut": { at: [620, 260], offset: [-8, -10], kind: "camp" },
      Glennidam: { at: [748, 268], offset: [10, 4], kind: "city" },
      "Outlaws’ Cave": { at: [948, 276], offset: [10, 4], kind: "landmark" },
      Forcetti: { at: [562, 404], offset: [10, 4], kind: "port" },
      Sheerwall: { at: [684, 424], offset: [10, 6], major: true, kind: "fortress" },
      "Nukara’s Farm": { at: [614, 456], offset: [-10, 8], kind: "landmark" },
      "Michael’s Pool": { at: [736, 376], offset: [10, 4], kind: "landmark" },
      "Huld’s Cottage": { at: [808, 328], offset: [10, 4], kind: "ruin" },
      "High Pass": { at: [836, 204], offset: [10, 4], kind: "pass" },
      "Plain of Jotunland": { at: [712, 134], offset: [-10, 4], kind: "landmark" },
      "Bymir’s Farm": { at: [856, 144], offset: [10, 4], kind: "camp" },
      "Grotto of the Griffin": { at: [652, 212], offset: [-10, -8], kind: "landmark" },
      Utgard: { at: [836, 66], offset: [10, 4], major: true, kind: "fortress" },
      Goldenlawn: { at: [868, 438], offset: [10, 4], kind: "fortress" },
      Redhall: { at: [872, 498], offset: [-10, 4], major: true, kind: "fortress" },
      Kingsdoom: { at: [588, 548], offset: [-10, -4], kind: "capital" },
      Thortower: { at: [606, 562], offset: [10, 10], major: true, kind: "fortress" },
      "Mountain of Fire": { at: [592, 822], offset: [-10, 4], major: true, kind: "fortress" },
      "Burning Mountain Camp": { at: [728, 788], offset: [10, 4], kind: "camp" },
      "Coastal Cliff Road": { at: [702, 892], offset: [10, 4], kind: "pass" },
      Sandhill: { at: [956, 846], offset: [10, 4], kind: "fortress" },
      Greenflood: { at: [914, 728], offset: [-10, -10], major: true, kind: "battlefield" },
    },
    within: {
      Thortower: "Kingsdoom",
    },
    estimates: {
      "Isle of Glas": [242, 474],
      "Western Sea Battle": [374, 356],
      "Open Sea Return": [364, 774],
      "Jotunhome (Vollerland)": [1066, 92],
      "Osterland & Khazneh": [1254, 464],
    },
    details: {
      "Parka’s Cave": [434, 314, 1.9, "landmark"],
      Griffinsford: [658, 288, 1.8, "ruin"],
      Wulfkil: [702, 282, 2.0, "landmark"],
      "Disiri’s Cave": [686, 236, 2.1, "landmark"],
      "The Dollop and Scallop": [578, 384, 2.2, "town"],
      Yens: [556, 488, 1.8, "port"],
      Seagirt: [554, 620, 1.8, "fort"],
      Needam: [562, 680, 1.8, "port"],
      Finefield: [762, 488, 2.0, "town"],
      "Round Tower": [642, 800, 2.1, "fort"],
      "Secret Cliff Tunnel": [702, 558, 2.2, "pass"],
      "Forest Fight": [1138, 514, 1.9, "battlefield"],
      "West Ford": [854, 738, 2.0, "bridge"],
      "East Ford": [986, 718, 2.0, "bridge"],
    },
    titles: {
      "THE WESTERN SEA": [186, 336, -6, 22, "sea"],
      "Bay of Forcetti": [454, 410, -14, 13, "sea"],
      CELIDON: [1040, 404, 0, 27, "polity"],
      JOTUNLAND: [638, 66, 0, 23, "polity"],
      OSTERLAND: [1292, 588, 0, 22, "polity"],
      "Mountains of the Mice": [1048, 178, -3, 14, "range"],
      "Mountains of the Sun": [1154, 368, 82, 14, "range"],
      "The Irring": [1054, 326, -6, 13, "river"],
      "The Greenflood": [718, 738, -2, 13, "river"],
      "The Downs": [556, 234, -4, 11, "plain"],
    },
    regions: {
      "Northern Celidon & Irring": [412, 192, 590, 178],
      "Forcetti, Sheerwall & War Way": [456, 308, 412, 212],
      "Mountains of the Mice & Pass": [596, 128, 498, 176],
      "Jotunland & Utgard": [556, 18, 608, 222],
      "Kingsdoom, Redhall & Thortower": [528, 404, 448, 240],
      "Mountain of Fire & Greenflood": [512, 648, 566, 298],
    },
  };

  // 56 distinct passages: curved roads, rivers, sea lanes rounding headlands, sky-flights,
  // and explicit directed breaks for every inter-world leap or offstage narrative cut.
  const passages = [
    // Northern Celidon & Western Sea (Vol. 1)
    { from: "Bluestone Island", to: "Irringsmouth", mode: "sea", via: [[486, 298]] },
    { from: "Irringsmouth", to: "Bold Berthold’s Hut", mode: "land", via: [[574, 282]] },
    { from: "Bold Berthold’s Hut", to: "Glennidam", mode: "land", via: [[684, 274]] },
    { from: "Glennidam", to: "Outlaws’ Cave", mode: "land", via: [[846, 274]] },
    { from: "Outlaws’ Cave", to: "Irringsmouth", mode: "land", via: [[824, 302], [656, 304], [574, 298]] },
    { from: "Irringsmouth", to: "Western Sea Battle", mode: "sea", via: [[454, 328]] },

    // Inter-world, captivity & Aelfrice time-dilation breaks (Vol. 1)
    {
      from: "Western Sea Battle",
      to: "Isle of Glas",
      directed: true,
      break: curly("Able leaps overboard with three Kelpies into Aelfrice, swimming with Garsecg to the fire-opal stair of Setr’s Tower of Glas."),
    },
    {
      from: "Isle of Glas",
      to: "Open Sea Return",
      directed: true,
      break: curly("Diving Glas’s hidden valley pool into Kulili’s abyss, Able resurfaces in Mythgarthr’s sea three years later beside weathered Western Trader."),
    },
    {
      from: "Western Sea Battle",
      to: "Open Sea Return",
      directed: true,
      break: curly("Three years elapse aboard Western Trader off Needam while Able lingers in Aelfrice and Pouk sails as topman under Captain Kerl."),
    },
    {
      from: "Western Sea Battle",
      to: "Nukara’s Farm",
      directed: true,
      break: curly("Leaping overboard into Aelfrice, Gylf endures Garsecg’s iron tether across four Mythgarthr years before snapping the chain and bursting out near Nukara’s Farm."),
    },
    {
      from: "Bold Berthold’s Hut",
      to: "Grotto of the Griffin",
      directed: true,
      break: curly("Kept unaged and mute inside Aelfrice by Queen Disiri across four Mythgarthr years, young Toug rides double with Able through mountain gorges to the Griffin’s headwaters."),
    },
    {
      from: "Bold Berthold’s Hut",
      to: "Plain of Jotunland",
      directed: true,
      break: curly("Vanishing when frost giant Bymir enters Celidon’s autumn woods, Bold Berthold is carried north into Jotunland slavery and blinded across four offstage years."),
    },

    // Southern voyage, Mountain of Fire & Forcetti / Sheerwall
    { from: "Open Sea Return", to: "Mountain of Fire", mode: "sea", via: [[466, 824], [534, 838]] },
    { from: "Mountain of Fire", to: "Forcetti", mode: "sea", via: [[494, 782], [486, 662], [496, 542], [478, 444]] },
    { from: "Forcetti", to: "Sheerwall", mode: "land", via: [[618, 404]] },
    { from: "Sheerwall", to: "Nukara’s Farm", mode: "land", via: [[652, 438]] },
    { from: "Nukara’s Farm", to: "Forcetti", mode: "land", via: [[586, 434]] },

    // War Way north into Jotunland
    { from: "Sheerwall", to: "Michael’s Pool", mode: "land", via: [[706, 396]] },
    { from: "Michael’s Pool", to: "Huld’s Cottage", mode: "land", via: [[774, 352]] },
    { from: "Huld’s Cottage", to: "High Pass", mode: "land", via: [[830, 268]] },
    { from: "High Pass", to: "Plain of Jotunland", mode: "land", via: [[778, 166]] },
    { from: "Plain of Jotunland", to: "Bymir’s Farm", mode: "land", via: [[786, 128]] },

    // Bymir -> Grotto (Aelfrice slip) & Grotto -> Bymir (20-year Skai return!)
    {
      from: "Bymir’s Farm",
      to: "Grotto of the Griffin",
      directed: true,
      break: curly("Able slips from Bymir’s woods into Aelfrice, finds unaged mute Toug, and rides double through mountain gorges to the Griffin’s headwaters."),
    },
    {
      from: "Grotto of the Griffin",
      to: "Bymir’s Farm",
      directed: true,
      break: curly("Alvit lifts Able from dying Grengarm to Skai, where twenty years pass in under two Mythgarthr months before he drops back at Bymir’s Farm."),
    },

    // Beel's embassy & Gylf/Pouk northern trails
    { from: "Kingsdoom", to: "Redhall", mode: "land", via: [[718, 534], [806, 514]] },
    { from: "Redhall", to: "Goldenlawn", mode: "land", via: [[874, 464]] },
    { from: "Goldenlawn", to: "Huld’s Cottage", mode: "land", via: [[842, 376]] },
    { from: "Sheerwall", to: "High Pass", mode: "land", via: [[748, 352], [818, 286]] },
    { from: "High Pass", to: "Utgard", mode: "land", via: [[868, 146], [858, 104]] },
    { from: "Utgard", to: "Bymir’s Farm", mode: "land", via: [[850, 106]] },

    // Vol. 2: Pass defense, Utgard, aerial Glennidam flight, fog break to Glas
    { from: "Bymir’s Farm", to: "High Pass", mode: "land", via: [[848, 174]] },
    { from: "Plain of Jotunland", to: "Utgard", mode: "land", via: [[772, 92]] },
    { from: "Utgard", to: "Glennidam", mode: "air", via: [[756, 152], [744, 212]] },
    { from: "Glennidam", to: "Plain of Jotunland", mode: "air", via: [[726, 202]] },
    {
      from: "Plain of Jotunland",
      to: "Isle of Glas",
      directed: true,
      break: curly("Freezing fog splits the retreating column; Toug’s party is carried to Aelfrice’s shore while Able follows Gylf’s baying down wooded cliffs facing the Tower of Glas."),
    },
    {
      from: "Isle of Glas",
      to: "High Pass",
      directed: true,
      break: curly("After Setr falls on Aelfrice’s shingle beach, Uri guides Able, Svon, Toug, Etela, Lynnet, and Vil back onto Mythgarthr’s War Way."),
    },

    // Vol. 2: Return south, Redhall, Kingsdoom, Thortower & Niflheim time skip
    { from: "High Pass", to: "Goldenlawn", mode: "air", via: [[876, 304], [880, 368]] },
    { from: "Kingsdoom", to: "Thortower", directed: true, mode: "land", via: [[597, 555]] },
    {
      from: "Thortower",
      to: "Kingsdoom",
      directed: true,
      break: curly("Driving Escan down Thortower’s twelfth dungeon floor through lower worlds (Aelfrice, Muspel, and Niflheim) vaults half a day from spring shoots into high-summer sacked Kingsdoom."),
    },

    // Redhall siege relief & southern coastal war march
    { from: "Redhall", to: "Irringsmouth", mode: "land", via: [[818, 416], [744, 342], [612, 306]] },
    { from: "Irringsmouth", to: "Forcetti", mode: "land", via: [[528, 350]] },
    { from: "Forcetti", to: "Thortower", mode: "land", via: [[568, 476], [608, 536]] },
    { from: "Thortower", to: "Mountain of Fire", mode: "land", via: [[606, 654], [602, 738]] },
    { from: "Mountain of Fire", to: "Burning Mountain Camp", mode: "land", via: [[656, 804]] },
    { from: "Burning Mountain Camp", to: "Coastal Cliff Road", mode: "land", via: [[718, 844]] },
    { from: "Coastal Cliff Road", to: "Greenflood", mode: "land", via: [[816, 876], [898, 834], [924, 782]] },

    // Toug, Svon, Idnn, Marder & Arnthor campaign legs
    { from: "Grotto of the Griffin", to: "Plain of Jotunland", mode: "land", via: [[738, 224], [822, 204], [768, 162]] },
    { from: "Redhall", to: "Greenflood", mode: "land", via: [[812, 542], [732, 604], [784, 682], [862, 716]] },
    {
      from: "Plain of Jotunland",
      to: "Jotunhome (Vollerland)",
      directed: true,
      break: curly("Daughters of Angr rally out of hidden Jotunhome to Queen Idnn’s standard; Able never sets foot inside Vollerland itself."),
    },
    {
      from: "Jotunhome (Vollerland)",
      to: "Utgard",
      directed: true,
      break: curly("Queen Idnn’s Daughters of Angr rally across the frozen northern marches to converge with her assault on Utgard’s Great Gate."),
    },
    { from: "High Pass", to: "Redhall", mode: "land", via: [[860, 344], [892, 432]] },
    {
      from: "Redhall",
      to: "Mountain of Fire",
      directed: true,
      break: curly("After marching south from Jotunland, Duke Marder fights beside King Arnthor through the eastern disaster before storming Burning Mountain."),
    },
    { from: "Mountain of Fire", to: "Greenflood", mode: "land", via: [[732, 766], [834, 750]] },
    { from: "Thortower", to: "Osterland & Khazneh", mode: "land", via: [[846, 568], [1054, 526], [1166, 488]] },
    { from: "Coastal Cliff Road", to: "Sandhill", mode: "land", via: [[834, 882]] },
    { from: "Sandhill", to: "Greenflood", mode: "land", via: [[936, 788]] },
  ];

  // Volume 1: The Knight (9 single-character routes, 78 visits)
  const book01 = buildBook({
    title: "The Knight",
    limits:
      "Covers all Mythgarthr sea voyages, forest paths, and northern marches in Volume 1. Crossings into Aelfrice, Muspel, and Skai appear as breaks and continue on the Seven Worlds cutaway.",
    rawRoutes: [
      {
        name: "Sir Able of the High Heart",
        major: true,
        tint: "#2b5c8a",
        time: "Ch. 1–69 · Spring, Year 1 to autumn, Year 5",
        note: "Boy-Able emerges on Bluestone Island, wins Disiri’s knighthood, loses four years across Glas and Muspel, serves Duke Marder, claims Eterne in the Griffin’s grotto, and slays Grengarm aloft.",
        visits: [
          {
            id: "k-able/bluestone",
            place: "Bluestone Island",
            label: "Parka’s cave and Bluestone ruins",
            locator: "The Knight · Ch. 1–2",
            note: "Barefoot after Parka’s cliff cave, Able climbs to Bluestone Castle, waters a spiny-orange seed, and glimpses a dragon-crested knight watching from across the ruined yard.",
            cites: [CITE.K01, CITE.K02],
            links: [
              TIMELINE_LINK("Bluestone apparition & seed", "wk-k-bluestone"),
              OATH_LINK("Parka’s singing bowstring", "relic-bowstring"),
            ],
          },
          {
            id: "k-able/irringsmouth-ferry",
            place: "Irringsmouth",
            label: "Ferry to burned Irringsmouth",
            locator: "The Knight · Ch. 2",
            note: "Fisherman Scaur rows Able across the quarter-mile strait to ruined Irringsmouth, feeding him before Able sets out east along the River Road.",
            cites: [CITE.K02],
          },
          {
            id: "k-able/berthold-hut",
            place: "Bold Berthold’s Hut",
            label: "Outlaw refuge and Griffinsford",
            locator: "The Knight · Ch. 2–3",
            note: "Bold Berthold shelters Able in his forest hideaway, mistaking him for his lost brother, and walks him back to overgrown Griffinsford along the Griffin.",
            cites: [CITE.K02, CITE.K03],
            links: [TIMELINE_LINK("Bold Berthold’s hearth", "wk-k-berthold")],
          },
          {
            id: "k-able/glennidam-ravd",
            place: "Glennidam",
            label: "Guiding Sir Ravd past Wulfkil",
            locator: "The Knight · Ch. 4–6",
            note: "Leading Sir Ravd and Squire Svon past Wulfkil creek into Glennidam, Able watches Ravd question villagers while Brega mimics pigeon-toed spy Seaxneat.",
            cites: [CITE.K04, CITE.K05, CITE.K06],
            links: [TIMELINE_LINK("Ravd’s inquiry at Glennidam", "wk-k-ravd-glennidam")],
          },
          {
            id: "k-able/disiri-manhood",
            place: "Bold Berthold’s Hut",
            label: "Disiri’s cave, accolade and ashes",
            locator: "The Knight · Ch. 7–10",
            note: "Wading the Griffin to Disiri’s cave, Able wakes grown, kneels for knighthood in Aelfrice as Disiri keeps young Toug, and returns to smoking hut ashes and murdered Disira.",
            cites: [CITE.K07, CITE.K08, CITE.K09, CITE.K10],
            links: [
              TIMELINE_LINK("Disiri grants manhood", "wk-k-disiri-manhood"),
              TIMELINE_LINK("Queen Disiri’s accolade", "wk-k-accolade"),
              OATH_LINK("Disiri’s blood drop & vow", "oath-disiri"),
            ],
          },
          {
            id: "k-able/glennidam-gylf",
            place: "Glennidam",
            label: "Trading Ossar for Gylf",
            locator: "The Knight · Ch. 11–12",
            note: "After exchanging infant Ossar with Bodachan for storm-found hound Gylf, Able returns to Glennidam and persuades Old Man Toug to march against Jer’s Free Company.",
            cites: [CITE.K11, CITE.K12],
            links: [TIMELINE_LINK("Bodachan trade for Gylf", "wk-k-gylf-trade")],
          },
          {
            id: "k-able/outlaws-cave",
            place: "Outlaws’ Cave",
            label: "Routing Jer’s Free Company",
            locator: "The Knight · Ch. 13–14",
            note: "Pausing prose at the forest ridge, Able stalks ahead of Old Man Toug, Gylf, and Ulfa, scatters the outlaws, and pulls Sir Ravd’s broken Battlemaid from their cave.",
            cites: [CITE.K13, CITE.K14],
            links: [
              TIMELINE_LINK("Caesura & Outlaws’ Cave", "wk-k-caesura-cave"),
              OATH_LINK("Broken Battlemaid", "relic-battlemaid"),
            ],
          },
          {
            id: "k-able/irringsmouth-trader",
            place: "Irringsmouth",
            label: "Mori’s mace and Western Trader",
            locator: "The Knight · Ch. 15–18",
            note: "Selling outlaw plunder in Irringsmouth, Able buys Mori’s Lothuring mace Sword Breaker, hires Pouk Badeye, and bullies Western Trader’s captain out of the sterncastle cabin.",
            cites: [CITE.K15, CITE.K16, CITE.K17, CITE.K18],
            links: [
              TIMELINE_LINK("Boarding Western Trader", "wk-k-pouk-trader"),
              OATH_LINK("Sword Breaker custody", "relic-swordbreaker"),
            ],
          },
          {
            id: "k-able/western-sea-battle",
            place: "Western Sea Battle",
            label: "Osterling galley and sea leap",
            locator: "The Knight · Ch. 19–21",
            note: "Three days out, Able shatters an Osterling pirate’s blade, slays the plotting captain to promote Kerl, sights the Moonrider aloft, and plunges overboard with blue-glass Garsecg.",
            cites: [CITE.K19, CITE.K20, CITE.K21],
            links: [
              TIMELINE_LINK("Pirate fight & captain’s death", "wk-k-pirate-mace"),
              TIMELINE_LINK("Leap into Aelfrice", "wk-k-leap-aelfrice"),
            ],
          },
          {
            id: "k-able/isle-of-glas",
            place: "Isle of Glas",
            label: "Fire-opal stair and Kulili’s pool",
            locator: "The Knight · Ch. 22–27",
            note: "Scaling Setr’s tower with captive Khimairae Uri and Baki, Able walks the roof-island, leaves an unread scroll by bones under a lime tree, unmasks Setr, and dives to Kulili.",
            cites: [CITE.K22, CITE.K23, CITE.K24, CITE.K25, CITE.K26, CITE.K27],
            links: [
              TIMELINE_LINK("Fire-opal stair & Khimairae", "wk-k-glas-stair"),
              TIMELINE_LINK("Kulili in the abyss", "wk-k-kulili-abyss"),
              OATH_LINK("Kulili’s oath & Garsecg duality", "hyp-garsecg-setr"),
            ],
          },
          {
            id: "k-able/open-sea-return",
            place: "Open Sea Return",
            label: "Surfacing after three years",
            locator: "The Knight · Ch. 28",
            note: "Rising breathless out of Kulili’s black abyss into sunlit Mythgarthr water, Able intercepts weathered Western Trader and discovers three mortal years have vanished.",
            cites: [CITE.K28],
            links: [TIMELINE_LINK("Three years elapsed at sea", "wk-k-three-years")],
          },
          {
            id: "k-able/mountain-of-fire",
            place: "Mountain of Fire",
            label: "Crater tower and Muspel descent",
            locator: "The Knight · Ch. 28–31",
            note: "Chained wrist-to-wrist with Lord Thunrolf, Able climbs down the volcano’s smoking crater into Muspel to haul broken-legged Pouk back up, emerging exactly one year later.",
            cites: [CITE.K28, CITE.K29, CITE.K30, CITE.K31],
            links: [
              TIMELINE_LINK("Crater descent to Muspel", "wk-k-muspel"),
              TIMELINE_LINK("One year to the day", "wk-k-one-year"),
            ],
          },
          {
            id: "k-able/forcetti-port",
            place: "Forcetti",
            label: "Sailing north past Kingsdoom",
            locator: "The Knight · Ch. 31",
            note: "Coasting north with Captain Kerl past Seagirt, Kingsdoom, and Yens toward Bay of Forcetti, Able briefly spies the crimson sands of Glas through Kerl’s telescope.",
            cites: [CITE.K31],
          },
          {
            id: "k-able/sheerwall-blood",
            place: "Sheerwall",
            label: "Marshal’s Tower and Baki’s blood",
            locator: "The Knight · Ch. 32–34",
            note: "Battered in Sheerwall’s lists, Able drinks Fire Aelf Baki’s blood to heal overnight, swears fealty to Duke Marder, and accepts a northern pass guard until harbor ice forms.",
            cites: [CITE.K32, CITE.K33, CITE.K34],
            links: [
              TIMELINE_LINK("Baki’s blood in Marshal’s Tower", "wk-k-sheerwall-blood"),
              TIMELINE_LINK("Fealty to Duke Marder", "wk-k-marder-fealty"),
              OATH_LINK("Baki heals Able", "blood-baki-able"),
              OATH_LINK("Marder’s pass vigil oath", "oath-marder"),
            ],
          },
          {
            id: "k-able/nukara-cider",
            place: "Nukara’s Farm",
            label: "Midday halt on Forcetti road",
            locator: "The Knight · Ch. 35",
            note: "Descending Sheerwall’s hill on borrowed mounts, Able and Pouk drink cellar cider at Nukara’s whitewashed kitchen and hear rumors of ogres abroad.",
            cites: [CITE.K35],
          },
          {
            id: "k-able/forcetti-nyttir",
            place: "Forcetti",
            label: "The Dollop and Scallop bout",
            locator: "The Knight · Ch. 36–37",
            note: "Unhorsing swaggering Sir Nytir outside The Dollop and Scallop, Able orders plain green knightly armor at the Hammer and Tongs three streets uphill.",
            cites: [CITE.K36, CITE.K37],
            links: [TIMELINE_LINK("Defeating Sir Nytir", "wk-k-nytir-green")],
          },
          {
            id: "k-able/nukara-org",
            place: "Nukara’s Farm",
            label: "Broken-chained Gylf and cellar Org",
            locator: "The Knight · Ch. 38–41",
            note: "Sheltering from a western gale, Able regains Gylf in the dripping woods beyond Nukara’s barley fields and accepts crippled Uns’s hidden cellar ogre Org.",
            cites: [CITE.K38, CITE.K39, CITE.K40, CITE.K41],
            links: [
              TIMELINE_LINK("Gylf’s return & Org’s cellar", "wk-k-org-uns"),
              OATH_LINK("Org beneath the helm", "helm-org"),
            ],
          },
          {
            id: "k-able/sheerwall-warway",
            place: "Sheerwall",
            label: "Great Hall reckoning and War Way",
            locator: "The Knight · Ch. 41–43",
            note: "Stowing Org below Sheerwall and shaming Master Caspar in the Great Hall, Able parts from Svon and rides north up the War Way toward mountain passes six weeks away.",
            cites: [CITE.K41, CITE.K42, CITE.K43],
            links: [TIMELINE_LINK("North along the War Way", "wk-k-war-way")],
          },
          {
            id: "k-able/michael-pool",
            place: "Michael’s Pool",
            label: "Kleos exile and Valfather kneeling",
            locator: "The Knight · Ch. 44–45",
            note: "Beside a sunlit forest pool, exiled Kleos knight Michael forces Valfather to kneel, probes Bluestone’s riddle, and sinks into Aelfrice; Able burns a bull elk on a stone altar.",
            cites: [CITE.K44, CITE.K45],
            links: [TIMELINE_LINK("Michael’s pool & Valfather", "wk-k-michael-pool")],
          },
          {
            id: "k-able/huld-cottage",
            place: "Huld’s Cottage",
            label: "Dead witch Huld and talking Mani",
            locator: "The Knight · Ch. 45–46",
            note: "Straying west of the War Way in heavy rain, Able encounters walking dead Huld in her stone ruin and adopts her sharp-tongued black tomcat Mani.",
            cites: [CITE.K45, CITE.K46],
            links: [TIMELINE_LINK("Huld’s ruin & Mani", "wk-k-mani")],
          },
          {
            id: "k-able/high-pass",
            place: "High Pass",
            label: "Mice ambush, cliff shot and boon",
            locator: "The Knight · Ch. 47–56",
            note: "Scouting for Lord Beel, Able battles half-giant Mice, splits a cliff with Parka’s bowstring, concedes Idnn’s courtship to Garvaon’s boon, and crosses the snowy border pass.",
            cites: [CITE.K47, CITE.K48, CITE.K49, CITE.K50, CITE.K51, CITE.K52, CITE.K53, CITE.K54, CITE.K55, CITE.K56],
            links: [
              TIMELINE_LINK("Mice ambush in the cleft", "wk-k-beel-mice"),
              TIMELINE_LINK("Parka’s bowstring cliff-shot", "wk-k-archery-cliff"),
              TIMELINE_LINK("Idnn & Garvaon’s boon", "wk-k-idnn-boon"),
              OATH_LINK("Garvaon’s marriage-bar boon", "oath-garvaon"),
            ],
          },
          {
            id: "k-able/plain-jotunland",
            place: "Plain of Jotunland",
            label: "Night raid and monstrous Gylf",
            locator: "The Knight · Ch. 57–63",
            note: "After Angrborn scatter Beel’s mules below the pass, Able regains crippled Uns, locates Gylf in the brown hills, routs the giant camp, and rides giant-form Gylf northward.",
            cites: [CITE.K57, CITE.K58, CITE.K59, CITE.K60, CITE.K61, CITE.K62, CITE.K63],
            links: [
              TIMELINE_LINK("Angrborn pass raid", "wk-k-pass-raid"),
              TIMELINE_LINK("Pursuit across Jotunland", "wk-k-jotunland-chase"),
            ],
          },
          {
            id: "k-able/bymir-farm",
            place: "Bymir’s Farm",
            label: "Gerda, blinded Berthold and Bymir",
            locator: "The Knight · Ch. 64–67",
            note: "Escorting chained Gerda across the shallow ford to blinded Bold Berthold beneath the hilltop pine, Able kills Frost Giant Bymir inside his storm-lit kitchen.",
            cites: [CITE.K64, CITE.K65, CITE.K66, CITE.K67],
            links: [TIMELINE_LINK("Gerda, Berthold & Bymir", "wk-k-gerda-berthold")],
          },
          {
            id: "k-able/grotto-griffin",
            place: "Grotto of the Griffin",
            label: "Eterne, Grengarm and lift to Skai",
            locator: "The Knight · Ch. 67–69",
            note: "Slipping through Aelfrice with unaged Toug to the Griffin’s carved mouth, Able dives the well for Eterne, frees Morcaine, gifts Toug Sword Breaker, slays Grengarm midair, and rises with Alvit.",
            cites: [CITE.K67, CITE.K68, CITE.K69],
            links: [
              TIMELINE_LINK("Diving the well for Eterne", "wk-k-eterne-grotto"),
              TIMELINE_LINK("Grengarm & ascent to Skai", "wk-k-grengarm-skai"),
              OATH_LINK("Eterne custody record", "relic-eterne"),
              OATH_LINK("Alvit’s battle oath", "oath-alvit"),
            ],
          },
        ],
      },
      {
        name: "Gylf",
        tint: "#b87628",
        time: "Ch. 11–66 · Years 1–5",
        note: "Valfather’s stray Skai hound joins Able beside the Griffin, breaks Garsecg’s Aelfrice chain, leads Able to Michael’s Pool, and ranges across Jotunland scouting captives.",
        visits: [
          {
            id: "k-gylf/berthold-bank",
            place: "Bold Berthold’s Hut",
            label: "Bodachan hand over Gylf",
            locator: "The Knight · Ch. 11",
            note: "Beside the misty Griffin near Berthold’s burned hut, two Bodachan deliver storm-found brown hound Gylf in trade for infant Ossar until Valfather whistles him home.",
            cites: [CITE.K11],
            links: [TIMELINE_LINK("Bodachan trade for Gylf", "wk-k-gylf-trade")],
          },
          {
            id: "k-gylf/glennidam",
            place: "Glennidam",
            label: "Trotting beside Old Man Toug",
            locator: "The Knight · Ch. 12–13",
            note: "At Able’s heel in Glennidam, the big brown hound watches Old Man Toug muster arms and ranges ahead across northern timber toward the outlaws’ ridge.",
            cites: [CITE.K12, CITE.K13],
          },
          {
            id: "k-gylf/outlaws-cave",
            place: "Outlaws’ Cave",
            label: "Flushing Jer’s outlaw camp",
            locator: "The Knight · Ch. 13–14",
            note: "Scenting Jer’s Free Company through deep forest brush, Gylf springs into the skirmish beside Able and Ulfa before padding west toward the coast.",
            cites: [CITE.K13, CITE.K14],
          },
          {
            id: "k-gylf/irringsmouth",
            place: "Irringsmouth",
            label: "Swimming out to Western Trader",
            locator: "The Knight · Ch. 15, 17–18",
            note: "Left behind ashore when Western Trader weighs anchor, Gylf swims Irringsmouth’s dark harbor at night and scrambles dripping aboard the merchantman’s rail.",
            cites: [CITE.K15, CITE.K17, CITE.K18],
          },
          {
            id: "k-gylf/sea-battle",
            place: "Western Sea Battle",
            label: "Hold watch and plunge overboard",
            locator: "The Knight · Ch. 19, 21, 39",
            note: "Prowling the dark cable tier over fevered Able during the pirate fight, Gylf leaps overboard after his master and ends tethered on Garsecg’s chain in Aelfrice.",
            cites: [CITE.K19, CITE.K21, CITE.K39],
          },
          {
            id: "k-gylf/nukara",
            place: "Nukara’s Farm",
            label: "Snapping Garsecg’s iron chain",
            locator: "The Knight · Ch. 38–40",
            note: "Bounding out of storm-soaked timber beyond Nukara’s barley fields trailing broken iron links, Gylf tracks down Able after four years apart.",
            cites: [CITE.K38, CITE.K39, CITE.K40],
            links: [OATH_LINK("Gylf’s golden true form", "helm-gylf")],
          },
          {
            id: "k-gylf/sheerwall",
            place: "Sheerwall",
            label: "Following Able up the War Way",
            locator: "The Knight · Ch. 41, 43",
            note: "Waiting outside Sheerwall’s walls during Able’s Great Hall reckoning, Gylf trots beside his master as they leave Duke Marder’s fortress bound north.",
            cites: [CITE.K41, CITE.K43],
          },
          {
            id: "k-gylf/michael-pool",
            place: "Michael’s Pool",
            label: "Leading Able to Valfather’s glade",
            locator: "The Knight · Ch. 44",
            note: "Guiding Able off the War Way to a sunlit forest basin, Gylf cowers as his one-eyed Skai master Valfather kneels before four-winged Sir Michael.",
            cites: [CITE.K44],
            links: [TIMELINE_LINK("Michael’s pool & Valfather", "wk-k-michael-pool")],
          },
          {
            id: "k-gylf/huld-cottage",
            place: "Huld’s Cottage",
            label: "Fleeing Hern’s nocturnal pack",
            locator: "The Knight · Ch. 45–47",
            note: "Whimpering at the distant baying of Hern’s nocturnal pack near Huld’s ruined hut, Gylf slips past dead timber with Able and sharp-tongued cat Mani.",
            cites: [CITE.K45, CITE.K46, CITE.K47],
          },
          {
            id: "k-gylf/high-pass",
            place: "High Pass",
            label: "Scouting Beel’s mountain climb",
            locator: "The Knight · Ch. 48–49, 56",
            note: "Running point for Lord Beel’s pack mules across the Mice cleft, Gylf scents ambushing half-giants and crosses the snowy ridge into Jotunland.",
            cites: [CITE.K48, CITE.K49, CITE.K56],
          },
          {
            id: "k-gylf/plain-jotunland",
            place: "Plain of Jotunland",
            label: "Swelling into monstrous Skai beast",
            locator: "The Knight · Ch. 59, 62–63",
            note: "Vanishing into the brown hills after the mule raid, Gylf swells into a colossal black wolf-hound bearing Able to stampede the Angrborn camp.",
            cites: [CITE.K59, CITE.K62, CITE.K63],
            links: [TIMELINE_LINK("Pursuit across Jotunland", "wk-k-jotunland-chase")],
          },
          {
            id: "k-gylf/utgard",
            place: "Utgard",
            label: "Scenting Pouk and Ulfa alive",
            locator: "The Knight · Ch. 62–63",
            note: "Running far north with bloodied paws to Utgard’s giant town, Gylf confirms Pouk and Ulfa survive in Angrborn bondage and races back south with word.",
            cites: [CITE.K62, CITE.K63],
          },
          {
            id: "k-gylf/bymir",
            place: "Bymir’s Farm",
            label: "Pinning Gerda and guarding yard",
            locator: "The Knight · Ch. 64–66",
            note: "Pinning runaway Gerda in the moonlit hedge without drawing blood, Gylf scouts across the shallow ford to blinded Berthold and stands watch by Bymir’s barn.",
            cites: [CITE.K64, CITE.K65, CITE.K66],
          },
        ],
      },
      {
        name: "Pouk Badeye",
        tint: "#5f6e78",
        time: "Ch. 15–63 · Years 1–5",
        note: "One-eyed Irringsmouth sailor Pouk serves three years aboard Western Trader, survives Muspel’s smoking crater, seconds Able in Forcetti, and rides north into Utgard captivity.",
        visits: [
          {
            id: "k-pouk/irringsmouth",
            place: "Irringsmouth",
            label: "Guided to Mori and hired aboard",
            locator: "The Knight · Ch. 15–18",
            note: "Dockside guide Pouk Badeye steers Able to armorer Mori for Sword Breaker, negotiates berths aboard Western Trader, and signs on as Able’s servingman.",
            cites: [CITE.K15, CITE.K16, CITE.K17, CITE.K18],
            links: [TIMELINE_LINK("Boarding Western Trader", "wk-k-pouk-trader")],
          },
          {
            id: "k-pouk/sea-battle",
            place: "Western Sea Battle",
            label: "Tending Able in the cable tier",
            locator: "The Knight · Ch. 19–21",
            note: "Hiding fever-struck Able amid coiled hemp during the Osterling raid, Pouk watches Able slay the mutinous master and plunge overboard into the night swell.",
            cites: [CITE.K19, CITE.K20, CITE.K21],
          },
          {
            id: "k-pouk/open-sea",
            place: "Open Sea Return",
            label: "Three years sailing under Kerl",
            locator: "The Knight · Ch. 28",
            note: "Grown bearded through three mortal years as Captain Kerl’s topman off Needam, Pouk spots Able swimming up from the depths and hauls him back aboard.",
            cites: [CITE.K28],
            links: [TIMELINE_LINK("Three years elapsed at sea", "wk-k-three-years")],
          },
          {
            id: "k-pouk/mountain-fire",
            place: "Mountain of Fire",
            label: "Hurled chained into Muspel",
            locator: "The Knight · Ch. 29–31",
            note: "Tricked into owning Able’s service at Lord Thunrolf’s table, Pouk is cast boulder-chained over the smoking crater rim, breaking a leg before Able hauls him out.",
            cites: [CITE.K29, CITE.K30, CITE.K31],
            links: [TIMELINE_LINK("Crater descent to Muspel", "wk-k-muspel")],
          },
          {
            id: "k-pouk/forcetti-arrive",
            place: "Forcetti",
            label: "Landing at Bay of Forcetti",
            locator: "The Knight · Ch. 31, 33",
            note: "Mending his splintered leg aboard Kerl’s coaster, Pouk steps ashore at Forcetti’s harbor and secures quarters at The Dollop and Scallop while Able tests Sheerwall.",
            cites: [CITE.K31, CITE.K33],
          },
          {
            id: "k-pouk/sheerwall-lists",
            place: "Sheerwall",
            label: "Attending Duke Marder’s vassal",
            locator: "The Knight · Ch. 32, 34",
            note: "Climbing the fortress hill as Able’s servant, Pouk witnesses Able’s swift overnight recovery in the Marshal’s Tower and his fealty oath to Duke Marder.",
            cites: [CITE.K32, CITE.K34],
          },
          {
            id: "k-pouk/nukara-cider",
            place: "Nukara’s Farm",
            label: "Cider stop down Forcetti road",
            locator: "The Knight · Ch. 35",
            note: "Riding down Sheerwall’s slope beside Able, Pouk shares cellar cider in Nukara’s kitchen and listens closely to farmfolk gossip about ogres nearby.",
            cites: [CITE.K35],
          },
          {
            id: "k-pouk/forcetti-duel",
            place: "Forcetti",
            label: "Seconding the street duel",
            locator: "The Knight · Ch. 36–37",
            note: "Holding horses outside The Dollop and Scallop, Pouk seconds Able as he unhorses boasting Sir Nytir and accompanies him uphill to order plain green armor.",
            cites: [CITE.K36, CITE.K37],
          },
          {
            id: "k-pouk/nukara-storm",
            place: "Nukara’s Farm",
            label: "Storm shelter and Gylf’s return",
            locator: "The Knight · Ch. 38–40",
            note: "Huddling inside Nukara’s barn through the western gale, Pouk greets broken-chained Gylf and helps pack provisions before Able wins cellar ogre Org.",
            cites: [CITE.K38, CITE.K39, CITE.K40],
          },
          {
            id: "k-pouk/sheerwall-depart",
            place: "Sheerwall",
            label: "Pressing north ahead of Able",
            locator: "The Knight · Ch. 41, 43, 45",
            note: "Leaving Sheerwall along the War Way with pack gear, Pouk rides two days ahead toward the northern passes while Able lingers on solitary woodland detours.",
            cites: [CITE.K41, CITE.K43, CITE.K45],
          },
          {
            id: "k-pouk/high-pass",
            place: "High Pass",
            label: "Two rings of cold ashes",
            locator: "The Knight · Ch. 53, 56, 59",
            note: "Waiting vainly beside two cold campfires on the windswept mountain ridge, Pouk pushes down the northern War Way into giant country.",
            cites: [CITE.K53, CITE.K56, CITE.K59],
          },
          {
            id: "k-pouk/utgard",
            place: "Utgard",
            label: "Angrborn slavery beside Ulfa",
            locator: "The Knight · Ch. 59, 62–63",
            note: "Seized beyond the border by Angrborn raiders, Pouk is marched north to Utgard’s giant town where Gylf’s scouting confirms he lives enslaved beside Ulfa.",
            cites: [CITE.K59, CITE.K62, CITE.K63],
          },
        ],
      },
      {
        name: "Lord Beel",
        tint: "#7b4c8e",
        time: "Ch. 47–62 · Late summer, Year 5",
        note: "King Arnthor’s adept cousin Lord Beel leads the royal tribute embassy north from Kingsdoom, hires Able as road scout, scries the pass ambush, and pushes into Jotunland.",
        visits: [
          {
            id: "k-beel/kingsdoom",
            place: "Kingsdoom",
            label: "Royal commission and pack train",
            locator: "The Knight · Ch. 48, 54, 61",
            note: "Former Exchequer Lord Beel outfits his diplomatic column in Kingsdoom, accepting King Arnthor’s charge to treat with King Gilling and restore royal ties.",
            cites: [CITE.K48, CITE.K54, CITE.K61],
          },
          {
            id: "k-beel/redhall",
            place: "Redhall",
            label: "Northbound past central manors",
            locator: "The Knight · Ch. 48, 54",
            note: "Beel’s baggage mules and mounted retainers follow the Kingsdoom road northward past Celidon’s rural estates toward the northern woods.",
            cites: [CITE.K48, CITE.K54],
          },
          {
            id: "k-beel/goldenlawn",
            place: "Goldenlawn",
            label: "Turning onto the War Way",
            locator: "The Knight · Ch. 47–48",
            note: "Beyond Goldenlawn’s meadows, Baron Beel directs his royal convoy onto the shadowed timber track climbing toward the border peaks.",
            cites: [CITE.K47, CITE.K48],
          },
          {
            id: "k-beel/huld-warway",
            place: "Huld’s Cottage",
            label: "Master Crol recruits scout Able",
            locator: "The Knight · Ch. 47–48",
            note: "Along the woodland War Way near Huld’s ruined hut, steward Master Crol hires ragged Able as scout while Beel lends him white stallion Laemphalt.",
            cites: [CITE.K47, CITE.K48],
            links: [TIMELINE_LINK("Joining Beel’s embassy", "wk-k-beel-mice")],
          },
          {
            id: "k-beel/high-pass-climb",
            place: "High Pass",
            label: "Mice ledge fight and rockfall",
            locator: "The Knight · Ch. 49–52, 56",
            note: "After half-giant Mice strike the moonlit mountain ledge, adept Beel studies Able’s cliff-shattering arrow shot and brings his embassy over the snowy crest.",
            cites: [CITE.K49, CITE.K50, CITE.K51, CITE.K52, CITE.K56],
            links: [TIMELINE_LINK("Cliff-shot in the Mice", "wk-k-archery-cliff")],
          },
          {
            id: "k-beel/valley-camp",
            place: "Plain of Jotunland",
            label: "Silk pavilion and mule raid",
            locator: "The Knight · Ch. 56–59",
            note: "Pitching his silk pavilion in the first gorge beyond the border, Beel suffers a sudden night raid by Angrborn warriors who stampede his sumpter mules.",
            cites: [CITE.K56, CITE.K57, CITE.K58, CITE.K59],
            links: [TIMELINE_LINK("Night raid below the pass", "wk-k-pass-raid")],
          },
          {
            id: "k-beel/pass-rill",
            place: "High Pass",
            label: "Silver-bowl scrying beside rill",
            locator: "The Knight · Ch. 59–61",
            note: "Falling back to the icy rill in the pass, Beel scries the ambush in his silver bowl, silences talk of retreating south, and rallies his household.",
            cites: [CITE.K59, CITE.K60, CITE.K61],
          },
          {
            id: "k-beel/jotunland-march",
            place: "Plain of Jotunland",
            label: "Foot march into brown hills",
            locator: "The Knight · Ch. 61–62",
            note: "Without pack animals, stubborn Lord Beel leads his retainers downhill on foot behind Able’s track across the yellow-brown hills toward Utgard.",
            cites: [CITE.K61, CITE.K62],
          },
        ],
      },
      {
        name: "Lady Idnn",
        tint: "#9a4c6e",
        time: "Ch. 48–62 · Late summer, Year 5",
        note: "Lord Beel’s daughter rides north from Kingsdoom as secret bride-tribute for Utgard’s giant king, confides her fate to Able above the pass, and marches onto Jotunland’s hills.",
        visits: [
          {
            id: "k-idnn/kingsdoom",
            place: "Kingsdoom",
            label: "Pledged as Utgard’s tribute bride",
            locator: "The Knight · Ch. 54",
            note: "Great-granddaughter of King Pholsung, Lady Idnn departs Kingsdoom bearing the concealed royal pledge that binds her to wed Utgard’s Angrborn sovereign.",
            cites: [CITE.K54],
          },
          {
            id: "k-idnn/redhall",
            place: "Redhall",
            label: "Traveling north in father’s train",
            locator: "The Knight · Ch. 48, 54",
            note: "Escorted by her widowed father’s mounted guard, Idnn leaves Celidon’s settled estates behind along the northern royal highway.",
            cites: [CITE.K48, CITE.K54],
          },
          {
            id: "k-idnn/goldenlawn",
            place: "Goldenlawn",
            label: "Entering the timbered border road",
            locator: "The Knight · Ch. 48, 50",
            note: "Past Goldenlawn’s open vales, Lady Idnn rides beneath darkening forest canopy where Celidon’s road narrows toward the Mountains of the Mice.",
            cites: [CITE.K48, CITE.K50],
          },
          {
            id: "k-idnn/huld-cottage",
            place: "Huld’s Cottage",
            label: "First sight of ragged Able",
            locator: "The Knight · Ch. 48, 50",
            note: "Near Huld’s abandoned woodland hut, Idnn notices the towering ragged stranger hired as scout and begins probing his origins with quiet curiosity.",
            cites: [CITE.K48, CITE.K50],
          },
          {
            id: "k-idnn/high-pass",
            place: "High Pass",
            label: "Confiding marriage to King Gilling",
            locator: "The Knight · Ch. 51, 53–56",
            note: "Awed by Able’s bowshot in the pass, Idnn confides to him that she goes north to marry giant King Gilling as they cross the snowy frontier.",
            cites: [CITE.K51, CITE.K53, CITE.K54, CITE.K56],
            links: [TIMELINE_LINK("Idnn’s bride-tribute", "wk-k-idnn-boon")],
          },
          {
            id: "k-idnn/plain-jotunland",
            place: "Plain of Jotunland",
            label: "Surviving raid and marching north",
            locator: "The Knight · Ch. 57, 59, 61–62",
            note: "After Angrborn strike the valley pavilion and Garvaon bars Able’s suit, Idnn walks unflinching beside her father across Jotunland’s brown hills toward Utgard.",
            cites: [CITE.K57, CITE.K59, CITE.K61, CITE.K62],
          },
        ],
      },
      {
        name: "Sir Garvaon",
        tint: "#4d6b53",
        time: "Ch. 47–62 · Late summer, Year 5",
        note: "Finefield knight Sir Garvaon commands Lord Beel’s escort from Kingsdoom, wins an archery boon barring Able from courting Idnn, and guards the embassy across Jotunland.",
        visits: [
          {
            id: "k-garvaon/kingsdoom",
            place: "Kingsdoom",
            label: "Finefield knight sworn to Beel",
            locator: "The Knight · Ch. 47–48",
            note: "Widowed Finefield knight Sir Garvaon takes command of Baron Beel’s diplomatic escort at Kingsdoom, swearing to stand by Beel despite misgivings over his sorcery.",
            cites: [CITE.K47, CITE.K48],
          },
          {
            id: "k-garvaon/redhall",
            place: "Redhall",
            label: "Commanding the northbound escort",
            locator: "The Knight · Ch. 48",
            note: "Riding past Finefield and Redhall at the head of Beel’s lances, Garvaon keeps strict watch over Lady Idnn and the royal baggage train.",
            cites: [CITE.K48],
          },
          {
            id: "k-garvaon/high-pass",
            place: "High Pass",
            label: "Archery wager and Mice fight",
            locator: "The Knight · Ch. 49, 51, 53",
            note: "Fighting half-giant Mice beside Able in the narrow cleft, Garvaon wins a reserved archery wager before the embassy crosses the snowy crest.",
            cites: [CITE.K49, CITE.K51, CITE.K53],
          },
          {
            id: "k-garvaon/valley-boon",
            place: "Plain of Jotunland",
            label: "Claiming boon to bar Able",
            locator: "The Knight · Ch. 57–58",
            note: "Beyond the pass, Garvaon spends his sworn boon to forbid Able from courting Lady Idnn—betraying his own unspoken devotion to Beel’s daughter.",
            cites: [CITE.K57, CITE.K58],
            links: [OATH_LINK("Garvaon’s marriage-bar boon", "oath-garvaon")],
          },
          {
            id: "k-garvaon/pass-rill",
            place: "High Pass",
            label: "Holding rear guard by rill",
            locator: "The Knight · Ch. 59–61",
            note: "When night raiders scatter the mules, Garvaon covers the withdrawal to the pass rill and steadies Beel’s frightened men-at-arms beside the cold water.",
            cites: [CITE.K59, CITE.K60, CITE.K61],
          },
          {
            id: "k-garvaon/jotunland-foot",
            place: "Plain of Jotunland",
            label: "Escorting Beel across brown hills",
            locator: "The Knight · Ch. 61–62",
            note: "Advancing on foot through empty hills after Beel’s scrying, Garvaon guards Idnn down into Jotunland toward Utgard’s giant court.",
            cites: [CITE.K61, CITE.K62],
          },
        ],
      },
      {
        name: "Old Man Toug",
        tint: "#7a5b32",
        time: "Ch. 12–14 · Autumn, Year 1",
        note: "Glennidam elder Old Man Toug—father and namesake of vanished young Toug—warns Able of Aelfrice’s lost years and guides the woodland assault on Jer’s Free Company.",
        visits: [
          {
            id: "k-old-toug/glennidam-warn",
            place: "Glennidam",
            label: "Warning Able of Aelfrice’s years",
            locator: "The Knight · Ch. 12",
            note: "Mourning his vanished son and namesake young Toug, Glennidam woodsman Old Man Toug warns Able of Aelfrice’s twenty-year snare and agrees to guide him east.",
            cites: [CITE.K12],
          },
          {
            id: "k-old-toug/outlaws-cave",
            place: "Outlaws’ Cave",
            label: "Guiding raid on Jer’s outlaws",
            locator: "The Knight · Ch. 13–14",
            note: "Leading Able, Gylf, and his elder daughter Ulfa through primeval timber to the outlaw ridge, Old Man Toug helps scatter Jer’s Free Company.",
            cites: [CITE.K13, CITE.K14],
            links: [TIMELINE_LINK("Caesura & Outlaws’ Cave", "wk-k-caesura-cave")],
          },
          {
            id: "k-old-toug/glennidam-return",
            place: "Glennidam",
            label: "Returning home with daughter Ulfa",
            locator: "The Knight · Ch. 14",
            note: "After Ulfa recovers Sir Ravd’s broken sword Battlemaid among the cave plunder, Old Man Toug heads back home to Glennidam while Able departs for Irringsmouth.",
            cites: [CITE.K14],
          },
        ],
      },
      {
        name: "Sir Toug",
        tint: "#3d7a5c",
        time: "Ch. 8–9, 67–69 · Years 1–5",
        note: "Old Man Toug’s young son hunts beside newly grown Able, stays unaged and mute inside Aelfrice across four mortal years, regains speech at the Grotto, and inherits Sword Breaker.",
        visits: [
          {
            id: "k-toug/glennidam",
            place: "Glennidam",
            label: "Hunting woods beside Ulfa",
            locator: "The Knight · Ch. 8",
            note: "Youngest son of Old Man Toug, boy Toug leaves Glennidam to hunt northern timber alongside sister Ulfa and newly grown Able.",
            cites: [CITE.K08],
          },
          {
            id: "k-toug/berthold-hut",
            place: "Bold Berthold’s Hut",
            label: "Claimed by Disiri in Aelfrice",
            locator: "The Knight · Ch. 8–9",
            note: "Following Able past the Griffin woods into Aelfrice for his accolade, young Toug is kept behind by Queen Disiri while four mortal years pass above.",
            cites: [CITE.K08, CITE.K09],
            links: [TIMELINE_LINK("Queen Disiri’s accolade", "wk-k-accolade")],
          },
          {
            id: "k-toug/grotto-griffin",
            place: "Grotto of the Griffin",
            label: "Voice restored and mace gifted",
            locator: "The Knight · Ch. 67–69",
            note: "Found unaged and silenced in Aelfrice, Toug rides double to the carved gorge, regains speech when Able draws Eterne, and receives Sword Breaker before Able’s ascent.",
            cites: [CITE.K67, CITE.K68, CITE.K69],
            links: [
              TIMELINE_LINK("Diving the well for Eterne", "wk-k-eterne-grotto"),
              OATH_LINK("Sword Breaker custody", "relic-swordbreaker"),
            ],
          },
        ],
      },
      {
        name: "Bold Berthold",
        tint: "#8a4b38",
        time: "Ch. 2–3, 10, 64–67 · Years 1–5",
        note: "Griffinsford outlaw Bold Berthold shelters boy-Able as his lost brother, vanishes when frost giant Bymir enters Celidon’s autumn woods, and endures blinded slavery until freed with Gerda.",
        visits: [
          {
            id: "k-berthold/hut",
            place: "Bold Berthold’s Hut",
            label: "Woodland hearth and giant raid",
            locator: "The Knight · Ch. 2–3, 10",
            note: "Mistaking barefoot boy-Able for his abducted brother, Bold Berthold walks him to ruined Griffinsford, then vanishes when frost giant Bymir strikes and his hut burns.",
            cites: [CITE.K02, CITE.K03, CITE.K10],
            links: [TIMELINE_LINK("Bold Berthold’s hearth", "wk-k-berthold")],
          },
          {
            id: "k-berthold/jotunland",
            place: "Plain of Jotunland",
            label: "Carried north into giant bondage",
            locator: "The Knight · Ch. 10, 64–65",
            note: "Hauled across the northern border during Able’s four missing years in Glas and Muspel, Berthold loses his sight under Angrborn captivity in Jotunland.",
            cites: [CITE.K10, CITE.K64, CITE.K65],
          },
          {
            id: "k-berthold/bymir-farm",
            place: "Bymir’s Farm",
            label: "Blinded beneath pine and freed",
            locator: "The Knight · Ch. 64–67",
            note: "Huddling blind beneath a hilltop pine across the shallow ford, Bold Berthold reunites with runaway betrothed Gerda and gains freedom when Able slays Bymir.",
            cites: [CITE.K64, CITE.K65, CITE.K66, CITE.K67],
            links: [TIMELINE_LINK("Gerda, Berthold & Bymir", "wk-k-gerda-berthold")],
          },
        ],
      },
    ],
  });

  // Volume 2: The Wizard (8 single-character routes, 76 visits)
  const book02 = buildBook({
    title: "The Wizard",
    limits:
      "Covers all Mythgarthr campaigns, sky-flights, and southern river warfare in Volume 2. Skai’s twenty-year arc, the Room of Lost Love, Aelfrice beaches, and Niflheim appear as breaks.",
    rawRoutes: [
      {
        name: "Sir Able of the High Heart",
        major: true,
        tint: "#2b5c8a",
        time: "Ch. 3–40 · Late autumn, Year 5 to high summer, Year 6",
        note: "Returning from twenty years in Skai astride Cloud, Able holds the High Pass, relieves Utgard, rescues Toug below Glas, descends Thortower to Niflheim, and wins on Greenflood.",
        visits: [
          {
            id: "w-able/grotto-departure",
            place: "Grotto of the Griffin",
            label: "Ascent after Grengarm’s fall",
            locator: "The Knight · Ch. 69 / The Wizard · Ch. 3",
            note: "Borne upward from the Griffin sky into Skai by Alvit, Able serves Valfather twenty subjective years before swearing away Skai power to seek Disiri below.",
            cites: [CITE.K69, CITE.W03],
            links: [TIMELINE_LINK("Twenty years in Skai", "wk-w-20yr-skai")],
          },
          {
            id: "w-able/bymir-return",
            place: "Bymir’s Farm",
            label: "Grassfire return and Toug’s miracle",
            locator: "The Wizard · Ch. 3–5",
            note: "Dropping back in green-and-gold panoply on Cloud, Able fires the millet field to rout Angrborn, guides Toug’s blood-healing of Baki, and enters Dream before dubbing Sir Svon.",
            cites: [CITE.W03, CITE.W04, CITE.W05],
            links: [
              TIMELINE_LINK("Able returns from Skai", "wk-w-able-returns"),
              TIMELINE_LINK("Toug heals Baki with blood", "wk-w-toug-miracle"),
              OATH_LINK("Cloud, Valfather’s flying steed", "relic-cloud"),
              OATH_LINK("Toug’s blood covenant", "blood-toug-baki"),
            ],
          },
          {
            id: "w-able/high-pass-knights",
            place: "High Pass",
            label: "Three knights in snowy pass",
            locator: "The Wizard · Ch. 7, 9, 11, 13–14",
            note: "Sheltering half-giants Hela and Heimir, Able unhorses Sir Leort, heals Sir Woddet by horse sacrifice, and meets Black Knight Marder who releases his winter vow.",
            cites: [CITE.W07, CITE.W09, CITE.W11, CITE.W13, CITE.W14],
            links: [
              TIMELINE_LINK("Sir Leort & Sir Woddet", "wk-w-leort-woddet"),
              TIMELINE_LINK("Duke Marder releases the pass", "wk-w-marder-pass"),
              OATH_LINK("Pass vigil released", "oath-marder"),
            ],
          },
          {
            id: "w-able/jotunland-idnn",
            place: "Plain of Jotunland",
            label: "Jotunhome’s sovereign on the plain",
            locator: "The Wizard · Ch. 14, 16",
            note: "Riding north with fleeing Queen Idnn, Marder, Woddet, and Leort, Able learns Idnn holds secret sovereignty over the Daughters of Angr and Vollerland.",
            cites: [CITE.W14, CITE.W16],
            links: [TIMELINE_LINK("Jotunhome sovereignty revealed", "wk-w-jotunhome-logi")],
          },
          {
            id: "w-able/utgard-night",
            place: "Utgard",
            label: "Midnight sky descent to Utgard",
            locator: "The Wizard · Ch. 17–18",
            note: "Galloping Cloud down from freezing darkness into Utgard’s bailey, Able secures Toug and Etela after Logi’s slaying and parleys with wounded King Gilling.",
            cites: [CITE.W17, CITE.W18],
          },
          {
            id: "w-able/glennidam-flight",
            place: "Glennidam",
            label: "Storm-sky flight with Ulfa",
            locator: "The Wizard · Ch. 18",
            note: "Carrying Ulfa home to Glennidam across the winter sky on Cloud, Able glimpses Disiri emerging from mossy woods beside the reaped barley stubble before lifting off again.",
            cites: [CITE.W18],
            links: [TIMELINE_LINK("Aerial flight to Glennidam", "wk-w-glennidam-flight")],
          },
          {
            id: "w-able/jotunland-camp",
            place: "Plain of Jotunland",
            label: "Riverside camp and march north",
            locator: "The Wizard · Ch. 18–20",
            note: "Descending above the storm to Idnn’s cold riverside camp where Uns washes shirts, Able scouts a bowshot ahead as Marder’s column advances toward Utgard.",
            cites: [CITE.W18, CITE.W19, CITE.W20],
          },
          {
            id: "w-able/utgard-battle",
            place: "Utgard",
            label: "Room of Lost Love and Utgard",
            locator: "The Wizard · Ch. 20–23",
            note: "After Gilling’s noon murder, Able enters Thiazi’s Room of Lost Love to read Mag’s testament on Glas, then breaks Schildstarr’s ambush in the defile south of Utgard.",
            cites: [CITE.W20, CITE.W21, CITE.W22, CITE.W23],
            links: [
              TIMELINE_LINK("King Gilling’s death", "wk-w-gilling-dies"),
              TIMELINE_LINK("Room of Lost Love & Mag’s scroll", "wk-w-lost-love"),
              TIMELINE_LINK("Battle of Utgard", "wk-w-battle-utgard"),
              OATH_LINK("Who stabbed King Gilling", "hyp-gilling-murder"),
            ],
          },
          {
            id: "w-able/jotunland-fog",
            place: "Plain of Jotunland",
            label: "Freezing fog splits the host",
            locator: "The Wizard · Ch. 23–25",
            note: "Retreating down the muddy War Way as Idnn confesses her pledge to the Wanderer, Able’s party is severed in blank gray fog when Toug’s group wanders off-road.",
            cites: [CITE.W23, CITE.W24, CITE.W25],
          },
          {
            id: "w-able/glas-dragons",
            place: "Isle of Glas",
            label: "Phantom longships and Setr’s end",
            locator: "The Wizard · Ch. 26",
            note: "Tracing Gylf’s baying down Aelfrice’s cliffs facing the Tower of Glas, Able raises Eterne’s ghost ships to save Toug while Vil and Etela strangle Setr; Alvit lifts Garvaon.",
            cites: [CITE.W26],
            links: [
              TIMELINE_LINK("Sea dragons & Setr’s death", "wk-w-sea-dragons"),
              OATH_LINK("Parka’s bowstring strangles Setr", "relic-bowstring"),
            ],
          },
          {
            id: "w-able/pass-cairn",
            place: "High Pass",
            label: "Garvaon’s cairn and sky inversion",
            locator: "The Wizard · Ch. 26–27",
            note: "Led out of Aelfrice by Uri with Sir Garvaon’s corpse, Able rides south over the War Way before soaring on Cloud toward Skai’s inverted border.",
            cites: [CITE.W26, CITE.W27],
          },
          {
            id: "w-able/goldenlawn",
            place: "Goldenlawn",
            label: "Past Lynnet’s empty manor",
            locator: "The Wizard · Ch. 27",
            note: "Galloping through dusk past Goldenlawn’s oak colonnade and marigold moat, Able follows Gylf’s scent one and a half leagues south to his new estate.",
            cites: [CITE.W27],
          },
          {
            id: "w-able/redhall-helm",
            place: "Redhall",
            label: "Setr’s Old Helm and Disiri’s parting",
            locator: "The Wizard · Ch. 27–28",
            note: "Taking possession of Sir Ravd’s Redhall, Able receives Borda’s truth-showing Setr’s Old Helm, parts sorrowfully from Disiri across three snowy meadows, and rebuffs Princess Morcaine.",
            cites: [CITE.W27, CITE.W28],
            links: [
              TIMELINE_LINK("Redhall & Setr’s Old Helm", "wk-w-redhall-helm"),
              OATH_LINK("Setr’s Old Helm visions", "relic-helm"),
              OATH_LINK("Uri & Baki under the helm", "helm-uri-baki"),
            ],
          },
          {
            id: "w-able/kingsdoom-inn",
            place: "Kingsdoom",
            label: "Harbor quay and royal lodging",
            locator: "The Wizard · Ch. 28, 30",
            note: "After a week’s leisurely ride south with Wistan, Pouk, Uns, and Gylf, Able lodges at an inn near unwalled Kingsdoom’s broad thoroughfares and quays.",
            cites: [CITE.W28, CITE.W30],
            links: [TIMELINE_LINK("Escan & Morcaine at court", "wk-w-escan-morcaine")],
          },
          {
            id: "w-able/thortower-niflheim",
            place: "Thortower",
            label: "Trial by arms, cell and Niflheim",
            locator: "The Wizard · Ch. 29–35",
            note: "Slaying Morcaine’s undead Sir Loth in trial by arms, Able is jailed where Uri steals the Sixth Fate blade, then drives Escan down level twelve into Aelfrice, Muspel, and Niflheim.",
            cites: [CITE.W29, CITE.W30, CITE.W31, CITE.W32, CITE.W33, CITE.W34, CITE.W35],
            links: [
              TIMELINE_LINK("Trial by Arms against Loth", "wk-w-trial-arms"),
              TIMELINE_LINK("Uri steals the Sixth Fate sword", "wk-w-dungeon-sword"),
              TIMELINE_LINK("Descent to Niflheim (World 7)", "wk-w-down-niflheim"),
              OATH_LINK("Sixth Fate blade chain", "relic-sixth-fate"),
              OATH_LINK("Lord Escan’s Aelfrice double", "claim-escan-double"),
            ],
          },
          {
            id: "w-able/kingsdoom-sacked",
            place: "Kingsdoom",
            label: "High-summer ruin and cliff tunnel",
            locator: "The Wizard · Ch. 36",
            note: "Surfacing from half a day below straight into high summer, Able finds Kingsdoom burned by Osterlings and infiltrates Thortower through Escan’s cliff door for the stolen sword.",
            cites: [CITE.W36],
          },
          {
            id: "w-able/redhall-siege",
            place: "Redhall",
            label: "Storm sally before Redhall’s gate",
            locator: "The Wizard · Ch. 36",
            note: "Breaking his Valfather weather-oath to call snow out of summer sky, Able joins Idnn’s Skjaldmeyjar, Prince Svon, and Sir Toug to smash two hundred Osterling besiegers.",
            cites: [CITE.W36],
            links: [
              TIMELINE_LINK("Victory before Redhall’s gate", "wk-w-redhall-gate"),
              OATH_LINK("Breaking Valfather’s oath", "oath-valfather"),
            ],
          },
          {
            id: "w-able/irringsmouth-muster",
            place: "Irringsmouth",
            label: "Shipless port and peasant muster",
            locator: "The Wizard · Ch. 37",
            note: "Finding Irringsmouth gutted and empty of ships, Able buys spare horses, arms vengeful countrymen and fighting women, and turns south down rough coastal tracks.",
            cites: [CITE.W37],
          },
          {
            id: "w-able/forcetti-skirmish",
            place: "Forcetti",
            label: "Ambush of two hundred Osterlings",
            locator: "The Wizard · Ch. 37",
            note: "Near Forcetti, Able’s hundred recruits ambush and scatter twice their number of Osterlings, seizing bows and mail as bereaved Duns joins the march.",
            cites: [CITE.W37],
          },
          {
            id: "w-able/thortower-org",
            place: "Thortower",
            label: "Storming Rooks’ Tower for Org",
            locator: "The Wizard · Ch. 37",
            note: "Filling Thortower’s moat past the burned drawbridge, Able’s column clears cannibal Osterling guards from Rooks’ Tower and brings hugely grown Org out of the cellar.",
            cites: [CITE.W37],
          },
          {
            id: "w-able/burning-mountain",
            place: "Mountain of Fire",
            label: "Arnthor’s camp and Six Fates",
            locator: "The Wizard · Ch. 37",
            note: "After two weeks of desert night fights backed by Khimairae and Fire Aelf, Able reaches wounded King Arnthor and hears Marder tell the Six Fates prophecy.",
            cites: [CITE.W37],
            links: [TIMELINE_LINK("Six Fates & Lothur’s three wishes", "wk-w-five-fates")],
          },
          {
            id: "w-able/burning-camp",
            place: "Burning Mountain Camp",
            label: "Greenflood bridge and Lothur’s curtain",
            locator: "The Wizard · Ch. 37–38",
            note: "Covering the six-day bridging of Greenflood, Able halts beneath the volcano’s red glow, refuses Morcaine’s crown offer, and buys food, troops, and Cloud from fire-crowned Lothur.",
            cites: [CITE.W37, CITE.W38],
            links: [TIMELINE_LINK("Six Fates & Lothur’s three wishes", "wk-w-five-fates")],
          },
          {
            id: "w-able/coastal-cliff-road",
            place: "Coastal Cliff Road",
            label: "Ironmouth’s duel and Smiler aloft",
            locator: "The Wizard · Ch. 38",
            note: "Ten days south along sea cliffs, Ironmouth hurls Able over the edge onto massive white Cloud; Able swoops back to kidnap Smiler skyward, forcing the Dragon Soldiers’ alliance.",
            cites: [CITE.W38],
            links: [TIMELINE_LINK("Dragon Soldiers on the cliff road", "wk-w-dragon-soldiers")],
          },
          {
            id: "w-able/greenflood-battle",
            place: "Greenflood",
            label: "Greenflood battle, healings and Aelfrice",
            locator: "The Wizard · Ch. 39–40",
            note: "Swapping the thirsting sword for Eterne, Able wades East Ford summoning 2,000 Aelf, heals eight companions, feeds Disiri his blood, drops Setr’s helm in the dawn stream, and enters Aelfrice.",
            cites: [CITE.W39, CITE.W40],
            links: [
              TIMELINE_LINK("Sword swap before battle", "wk-w-sword-swap"),
              TIMELINE_LINK("The River Battle on Greenflood", "wk-w-river-battle"),
              TIMELINE_LINK("Art signs the letter from Aelfrice", "wk-letter"),
              OATH_LINK("Art embodies Disiri with blood", "blood-art-disiri"),
              OATH_LINK("Ben & Berthold under Setr’s helm", "helm-berthold-ben"),
            ],
          },
        ],
      },
      {
        name: "Sir Toug",
        tint: "#3d7a5c",
        time: "Ch. 1–27, 36–40 · Autumn, Year 5 to high summer, Year 6",
        note: "Armed with Sword Breaker, Toug humbles Svon, heals Baki with his own blood, slays giant smith Logi inside Utgard, wins knighthood at Redhall, and charges Greenflood’s rear.",
        visits: [
          {
            id: "w-toug/grotto-start",
            place: "Grotto of the Griffin",
            label: "Carrying Able’s mace north",
            locator: "The Knight · Ch. 69 / The Wizard · Ch. 1",
            note: "Left with Able’s Lothuring mace and lame stallion Laemphalt after Able ascends into Skai, young Toug rides north over the mountains seeking Lord Beel’s train.",
            cites: [CITE.K69, CITE.W01],
            links: [OATH_LINK("Sword Breaker passes to Toug", "relic-swordbreaker")],
          },
          {
            id: "w-toug/jotunland-duel",
            place: "Plain of Jotunland",
            label: "Breaking Squire Svon’s nose",
            locator: "The Wizard · Ch. 1–2",
            note: "Borne off the War Way by bolting Laemphalt onto rolling brown grass, Toug unhorses and humbles Svon before spying Angrborn raiders around Bymir’s farmhouse.",
            cites: [CITE.W01, CITE.W02],
            links: [TIMELINE_LINK("Toug humbles Squire Svon", "wk-w-toug-svon")],
          },
          {
            id: "w-toug/bymir-miracle",
            place: "Bymir’s Farm",
            label: "Loft blood-healing of Baki",
            locator: "The Wizard · Ch. 3–5",
            note: "Charging beside returned Able through burning millet, Toug cups his own human blood for dying Fire Aelf Baki in the barn loft and takes Able’s white-griffin shield.",
            cites: [CITE.W03, CITE.W04, CITE.W05],
            links: [
              TIMELINE_LINK("Toug’s miracle in the loft", "wk-w-toug-miracle"),
              OATH_LINK("Toug heals Baki", "blood-toug-baki"),
            ],
          },
          {
            id: "w-toug/utgard-forge",
            place: "Utgard",
            label: "Ivy climb, Logi’s forge and boon",
            locator: "The Wizard · Ch. 6, 8, 10, 15–17, 19–20, 23",
            note: "Scaling Utgard’s icy ivy tower beside Baki, Toug swears Baki’s Skai oath with Ulfa, slays giant smith Logi to free Etela, and wins Thiazi’s alternating slave boon.",
            cites: [CITE.W06, CITE.W08, CITE.W10, CITE.W15, CITE.W16, CITE.W17, CITE.W19, CITE.W20, CITE.W23],
            links: [
              TIMELINE_LINK("Toug’s alternating slave boon", "wk-w-tougs-boon"),
              OATH_LINK("Thiazi’s alternating boon", "oath-thiazi"),
            ],
          },
          {
            id: "w-toug/jotunland-fog",
            place: "Plain of Jotunland",
            label: "Straying off-road in gray fog",
            locator: "The Wizard · Ch. 23–25",
            note: "Guiding Etela, Lady Lynnet, and blind Vil south from Utgard’s defile, Toug loses Able’s campfire in freezing fog and drifts unknowingly down into Aelfrice.",
            cites: [CITE.W23, CITE.W24, CITE.W25],
          },
          {
            id: "w-toug/glas-rescue",
            place: "Isle of Glas",
            label: "Evacuated below Setr’s tower",
            locator: "The Wizard · Ch. 26",
            note: "Wounded guarding his freed companions beneath the Tower of Glas, Toug is lifted aboard Eterne’s phantom longship while Vil and Etela strangle Setr ashore.",
            cites: [CITE.W26],
            links: [TIMELINE_LINK("Rescue at the Tower of Glas", "wk-w-sea-dragons")],
          },
          {
            id: "w-toug/high-pass",
            place: "High Pass",
            label: "Escorting freed captives south",
            locator: "The Wizard · Ch. 27",
            note: "Leading Etela, blind Vil, and Lady Lynnet down the War Way out of Jotunland, Toug helps carry Sir Garvaon’s corpse past the border pass.",
            cites: [CITE.W27],
          },
          {
            id: "w-toug/redhall-knighting",
            place: "Redhall",
            label: "Dubbed Sir Toug before siege",
            locator: "The Wizard · Ch. 36",
            note: "Formally dubbed Sir Toug by Prince Svon under white-griffin arms, Toug fights at Redhall’s gate as Able’s summer snow-squall breaks the Osterling ring.",
            cites: [CITE.W36],
            links: [TIMELINE_LINK("Fight before Redhall’s gate", "wk-w-redhall-gate")],
          },
          {
            id: "w-toug/greenflood-charge",
            place: "Greenflood",
            label: "Enveloping the Osterling rear",
            locator: "The Wizard · Ch. 36–37, 40",
            note: "Marching south from Redhall beside Able, Sir Toug rides with Sir Rober to smash the Osterling rear across Greenflood and pledges marriage to Etela.",
            cites: [CITE.W36, CITE.W37, CITE.W40],
            links: [TIMELINE_LINK("The River Battle on Greenflood", "wk-w-river-battle")],
          },
        ],
      },
      {
        name: "Prince Svon",
        tint: "#3b6d8c",
        time: "Ch. 1–27, 36 · Autumn, Year 5 to summer, Year 6",
        note: "Humbled by Toug on Jotunland’s plain, Svon is knighted with Eterne, drinks Baki’s blood in Utgard’s dark melee, weds Queen Idnn, and defends Redhall’s gate against Osterlings.",
        visits: [
          {
            id: "w-svon/jotunland-start",
            place: "Plain of Jotunland",
            label: "Unhorsed before Lord Beel’s camp",
            locator: "The Wizard · Ch. 1–2",
            note: "Having joined kin Lord Beel’s embassy after leaving Able at Sheerwall, proud Squire Svon suffers a bloody nose when young Toug unhorses him on brown hills.",
            cites: [CITE.W01, CITE.W02],
            links: [TIMELINE_LINK("Toug humbles Squire Svon", "wk-w-toug-svon")],
          },
          {
            id: "w-svon/bymir-knighting",
            place: "Bymir’s Farm",
            label: "Knighted Sir Svon with Eterne",
            locator: "The Wizard · Ch. 3, 5",
            note: "Watching returned Able rout Angrborn raiders through burning millet, humbled Svon kneels at Bymir’s Farm to receive knighthood directly from Able’s sword Eterne.",
            cites: [CITE.W03, CITE.W05],
            links: [TIMELINE_LINK("Embassy enters Utgard", "wk-w-utgard-split")],
          },
          {
            id: "w-svon/utgard-wine",
            place: "Utgard",
            label: "Baki’s blood-wine in dark melee",
            locator: "The Wizard · Ch. 6, 12, 19–20, 23",
            note: "Entering Utgard with Beel’s train, bruised Sir Svon drains the wine cup Toug shares—secretly spiked with Baki’s Fire Aelf blood—gaining golden strength through the breakout.",
            cites: [CITE.W06, CITE.W12, CITE.W19, CITE.W20, CITE.W23],
            links: [
              TIMELINE_LINK("Utgard banquet combat", "wk-w-utgard-combat"),
              OATH_LINK("Baki doses Sir Svon", "blood-baki-svon"),
            ],
          },
          {
            id: "w-svon/jotunland-fog",
            place: "Plain of Jotunland",
            label: "Riding beside Garvaon in fog",
            locator: "The Wizard · Ch. 23–25",
            note: "When blinding winter mist swallows the muddy War Way south of Utgard, Sir Svon keeps saddle beside Sir Garvaon searching for Able and Toug.",
            cites: [CITE.W23, CITE.W24, CITE.W25],
          },
          {
            id: "w-svon/glas-shore",
            place: "Isle of Glas",
            label: "Shingle arrival and Garvaon’s death",
            locator: "The Wizard · Ch. 26",
            note: "Emerging onto Aelfrice’s pebble beach beside Sir Garvaon, Svon witnesses dragon Setr slay Garvaon moments before blind Vil and Etela strangle the monster.",
            cites: [CITE.W26],
            links: [TIMELINE_LINK("Sea dragons & Setr’s death", "wk-w-sea-dragons")],
          },
          {
            id: "w-svon/high-pass",
            place: "High Pass",
            label: "Bearing Garvaon over the ridge",
            locator: "The Wizard · Ch. 27",
            note: "Guided back onto Mythgarthr’s War Way by Uri, Sir Svon helps carry fallen Sir Garvaon’s corpse southward through the mountain pass into Celidon.",
            cites: [CITE.W27],
          },
          {
            id: "w-svon/redhall-prince",
            place: "Redhall",
            label: "Prince consort holding Redhall’s gate",
            locator: "The Wizard · Ch. 36",
            note: "Newly wed to Queen Idnn as Prince Svon, he knights Sir Toug, leads the gate sally through Able’s snow-squall, and then escorts Idnn north toward cooler hills.",
            cites: [CITE.W36],
            links: [TIMELINE_LINK("Victory before Redhall’s gate", "wk-w-redhall-gate")],
          },
        ],
      },
      {
        name: "Queen Idnn",
        tint: "#9a4c6e",
        time: "Ch. 1–27, 36 · Autumn, Year 5 to summer, Year 6",
        note: "Wed unconsummated to King Gilling in Utgard, Queen Idnn flees south, rallies the hidden Daughters of Angr from Vollerland, breaks Schildstarr’s blockade, and defends Redhall beside Svon.",
        visits: [
          {
            id: "w-idnn/jotunland-embassy",
            place: "Plain of Jotunland",
            label: "Receiving young Toug on plain",
            locator: "The Wizard · Ch. 1–2",
            note: "Advancing on Utgard with her father’s foot-weary embassy, Lady Idnn welcomes young Toug after his duel with Svon before crossing into the giant capital.",
            cites: [CITE.W01, CITE.W02],
          },
          {
            id: "w-idnn/utgard-wedding",
            place: "Utgard",
            label: "Unconsummated crown in Utgard",
            locator: "The Wizard · Ch. 6, 10, 12–13",
            note: "Wed unconsummated to Angrborn King Gilling inside Utgard’s hall, newly crowned Queen Idnn escapes south with Sir Leort after chaos erupts in the dark banquet.",
            cites: [CITE.W06, CITE.W10, CITE.W12, CITE.W13],
            links: [TIMELINE_LINK("Embassy enters Utgard", "wk-w-utgard-split")],
          },
          {
            id: "w-idnn/high-pass-flight",
            place: "High Pass",
            label: "Three-night flight to the pass",
            locator: "The Wizard · Ch. 13–14",
            note: "Sleeping three straight nights in the saddle fleeing Utgard beside Sir Leort, Queen Idnn rides into the snowy pass just as Black Knight Marder frees Able’s oath.",
            cites: [CITE.W13, CITE.W14],
            links: [TIMELINE_LINK("Black Knight releases pass", "wk-w-marder-pass")],
          },
          {
            id: "w-idnn/jotunland-standard",
            place: "Plain of Jotunland",
            label: "Queen Idnn’s winter standard",
            locator: "The Wizard · Ch. 14, 16, 19",
            note: "Turning north again onto the frozen plain beside Able and Marder, Idnn reveals that marrying Gilling made her sovereign over the hidden wise women of Jotunhome.",
            cites: [CITE.W14, CITE.W16, CITE.W19],
            links: [TIMELINE_LINK("Idnn’s Jotunhome authority", "wk-w-jotunhome-logi")],
          },
          {
            id: "w-idnn/jotunhome-rally",
            place: "Jotunhome (Vollerland)",
            label: "Daughters of Angr muster",
            locator: "The Wizard · Glossary, Ch. 16, 24",
            note: "Out of hidden Vollerland—unseen by Able—armed Daughters of Angr answer Queen Idnn’s royal call, swelling her northern Skjaldmeyjar guard.",
            cites: [CITE.W_GLOSS, CITE.W16, CITE.W24],
          },
          {
            id: "w-idnn/utgard-gate",
            place: "Utgard",
            label: "Dropping over Utgard’s Great Gate",
            locator: "The Wizard · Ch. 20, 23",
            note: "Descending over Utgard’s Great Gate astride Cloud, Queen Idnn rallies Beel’s trapped household and brings her shield-maidens out through the defile victory over Schildstarr.",
            cites: [CITE.W20, CITE.W23],
            links: [TIMELINE_LINK("Battle of Utgard", "wk-w-battle-utgard")],
          },
          {
            id: "w-idnn/jotunland-retreat",
            place: "Plain of Jotunland",
            label: "Wanderer’s pledge and fog march",
            locator: "The Wizard · Ch. 24–25",
            note: "Retreating through slush and mud along the War Way, Idnn confides her secret pledge to the cloaked Wanderer before freezing fog scatters the host.",
            cites: [CITE.W24, CITE.W25],
          },
          {
            id: "w-idnn/high-pass-return",
            place: "High Pass",
            label: "Leading shield-maidens into Celidon",
            locator: "The Wizard · Ch. 27",
            note: "Escorted by her father Beel and armed Daughters of Angr, Queen Idnn leads her northern column southward over the border ridge past Garvaon’s cairn.",
            cites: [CITE.W27],
          },
          {
            id: "w-idnn/redhall-stand",
            place: "Redhall",
            label: "Skjaldmeyjar hold Redhall’s walls",
            locator: "The Wizard · Ch. 36",
            note: "Wed to Prince Svon and naming clerk Payn Baron of Jotunhome, Idnn holds Redhall with twenty-eight Daughters of Angr until Able’s snow-squall breaks the siege.",
            cites: [CITE.W36],
            links: [TIMELINE_LINK("Redhall gate victory", "wk-w-redhall-gate")],
          },
        ],
      },
      {
        name: "Duke Marder",
        tint: "#445e4b",
        time: "Ch. 13–27, 35–40 · Winter, Year 5 to high summer, Year 6",
        note: "Disguised as the Black Knight, Duke Marder tests Able’s pass vigil, relieves Utgard, joins King Arnthor’s southern war as deputy, and conceals the slain king’s pyre at Greenflood.",
        visits: [
          {
            id: "w-marder/sheerwall",
            place: "Sheerwall",
            label: "Riding north as Black Knight",
            locator: "The Wizard · Ch. 13",
            note: "Clad in plain black harness with a single herald, Duke Marder departs Sheerwall in midwinter to test whether vassal Able keeps his sworn mountain vigil.",
            cites: [CITE.W13],
          },
          {
            id: "w-marder/high-pass-test",
            place: "High Pass",
            label: "Testing Able and freeing oath",
            locator: "The Wizard · Ch. 13–14",
            note: "After Able refuses bribery and stands ready to joust, Duke Marder raises his visor, releases Able’s winter oath, and joins fleeing Queen Idnn’s relief column.",
            cites: [CITE.W13, CITE.W14],
            links: [
              TIMELINE_LINK("Duke Marder releases the pass", "wk-w-marder-pass"),
              OATH_LINK("Pass vigil released", "oath-marder"),
            ],
          },
          {
            id: "w-marder/jotunland-advance",
            place: "Plain of Jotunland",
            label: "Commanding Celidon’s winter march",
            locator: "The Wizard · Ch. 14, 16, 19–20",
            note: "Marshaling Sir Woddet, Sir Leort, Hela, and Heimir across frozen hills, Duke Marder leads Celidon’s cavalry north toward Utgard’s besieged embassy.",
            cites: [CITE.W14, CITE.W16, CITE.W19, CITE.W20],
          },
          {
            id: "w-marder/utgard-defile",
            place: "Utgard",
            label: "Smashing Schildstarr in the defile",
            locator: "The Wizard · Ch. 23",
            note: "One league south of Utgard’s walls, Duke Marder’s knights and half-giant allies shatter King Schildstarr’s Angrborn blockade to open Beel’s escape road.",
            cites: [CITE.W23],
            links: [TIMELINE_LINK("Battle of Utgard", "wk-w-battle-utgard")],
          },
          {
            id: "w-marder/jotunland-thaw",
            place: "Plain of Jotunland",
            label: "Withdrawing through thaw and mist",
            locator: "The Wizard · Ch. 24–25",
            note: "Guiding the main Celidon column south through slush and unseasonable thaw, Marder keeps order when freezing fog divides the retreating army.",
            cites: [CITE.W24, CITE.W25],
          },
          {
            id: "w-marder/high-pass-south",
            place: "High Pass",
            label: "Allied crossing past Garvaon’s cairn",
            locator: "The Wizard · Ch. 27",
            note: "Leading reunited Celidon knights south past Garvaon’s cairn as beaten Sons of Angr scatter, Duke Marder brings his northern force safely home.",
            cites: [CITE.W27],
          },
          {
            id: "w-marder/redhall-return",
            place: "Redhall",
            label: "Returning south for eastern war",
            locator: "The Wizard · Ch. 27",
            note: "Descending through central Celidon past Redhall—the manor he granted Able—Marder hastens to answer King Arnthor’s summons against the Osterling invasion.",
            cites: [CITE.W27],
          },
          {
            id: "w-marder/burning-mountain",
            place: "Mountain of Fire",
            label: "Royal deputy and Six Fates",
            locator: "The Wizard · Ch. 35–37",
            note: "White-bearded Marder fights beside Arnthor through the eastern disaster, receives the wounded king’s sword as deputy at Burning Mountain, and recounts the Six Fates prophecy.",
            cites: [CITE.W35, CITE.W36, CITE.W37],
            links: [TIMELINE_LINK("Marder tells the Six Fates", "wk-w-five-fates")],
          },
          {
            id: "w-marder/greenflood-pyre",
            place: "Greenflood",
            label: "Hiding Arnthor’s pyre and Wistan",
            locator: "The Wizard · Ch. 39–40",
            note: "Leading Celidon’s main line across Greenflood, Marder hides slain King Arnthor’s body from all eyes to burn it on broken weapons and later knights Wistan.",
            cites: [CITE.W39, CITE.W40],
            links: [TIMELINE_LINK("The River Battle on Greenflood", "wk-w-river-battle")],
          },
        ],
      },
      {
        name: "King Arnthor",
        tint: "#8c5f20",
        time: "Ch. 11, 32–40 · Autumn, Year 5 to high summer, Year 6",
        note: "Aelfrice-born King Arnthor campaigns across the Mountains of the Sun, breaks Able’s irons, storms Burning Mountain, seals Smiler’s pact, and dies slaying the Black Caan at Greenflood.",
        visits: [
          {
            id: "w-arnthor/thortower-court",
            place: "Thortower",
            label: "Trial by arms and banquet arrest",
            locator: "The Wizard · Ch. 32–33",
            note: "Back from his autumn raid on Osterland, King Arnthor presides over Able’s victory against Sir Loth, receives Disiri’s warning in hall, and locks Able below ground.",
            cites: [CITE.W32, CITE.W33],
            links: [TIMELINE_LINK("Trial by Arms at Thortower", "wk-w-trial-arms")],
          },
          {
            id: "w-arnthor/osterland-war",
            place: "Osterland & Khazneh",
            label: "Eastern passes and Forest Fight",
            locator: "The Wizard · Ch. 11, 35, 38–39",
            note: "Where Celidon once broke five Caans and looted Khazneh, Arnthor loses the eastern passes and Eterne, then retakes Eterne burning the Black Caan’s camp in the Forest Fight.",
            cites: [CITE.W11, CITE.W35, CITE.W38, CITE.W39],
            links: [TIMELINE_LINK("Six Fates prophecy of Osterland", "wk-w-five-fates")],
          },
          {
            id: "w-arnthor/thortower-release",
            place: "Thortower",
            label: "Breaking Able’s chains by magic",
            locator: "The Wizard · Ch. 35",
            note: "Returning briefly from eastern defeat before the Black Caan sacks Kingsdoom, Arnthor descends to Thortower’s twelfth dungeon floor and snaps Able’s iron links by hidden sorcery.",
            cites: [CITE.W35],
            links: [TIMELINE_LINK("Thortower level twelve & Niflheim", "wk-w-down-niflheim")],
          },
          {
            id: "w-arnthor/burning-mountain",
            place: "Mountain of Fire",
            label: "Volcano retaken and Setr owned",
            locator: "The Wizard · Ch. 37",
            note: "Storming Burning Mountain on foot at heavy cost, wounded Arnthor claims Aelfrice kinship with Setr, Morcaine, and Able, bars Setr’s helm from his sight, and elevates Marder.",
            cites: [CITE.W37],
            links: [TIMELINE_LINK("Arnthor’s camp at Burning Mountain", "wk-w-five-fates")],
          },
          {
            id: "w-arnthor/burning-camp",
            place: "Burning Mountain Camp",
            label: "Blocked north and six-day bridge",
            locator: "The Wizard · Ch. 37",
            note: "Yielding the volcano on Able’s counsel, Arnthor is forced down the shore by the Black Caan, bridges Greenflood across six grueling days, and camps under crimson smoke.",
            cites: [CITE.W37],
          },
          {
            id: "w-arnthor/coastal-cliff",
            place: "Coastal Cliff Road",
            label: "Swearing alliance with Smiler",
            locator: "The Wizard · Ch. 38",
            note: "Ten days south along the cliff shore, Able’s midair abduction of He-who-smiles binds King Arnthor in sworn alliance with five hundred provisioned Dragon Soldiers.",
            cites: [CITE.W38],
            links: [TIMELINE_LINK("Dragon Soldiers join Celidon", "wk-w-dragon-soldiers")],
          },
          {
            id: "w-arnthor/sandhill",
            place: "Sandhill",
            label: "Inland march and Sir Leort’s arrival",
            locator: "The Wizard · Ch. 38",
            note: "Turning inland north and east from stripped coasts toward upper Greenflood, Arnthor’s recovering host welcomes Sir Leort riding out from siege-tested Sandhill two days below the river.",
            cites: [CITE.W38],
          },
          {
            id: "w-arnthor/greenflood-death",
            place: "Greenflood",
            label: "Sixth Fate sword and mutual slaying",
            locator: "The Wizard · Ch. 39–40",
            note: "Restoring Eterne for the gray-gleaming Sixth Fate blade, Arnthor turns the Osterlings’ Muspel dragons at West Ford, kills the Black Caan at water’s edge, and dies in victory.",
            cites: [CITE.W39, CITE.W40],
            links: [
              TIMELINE_LINK("Arnthor swaps for thirsting blade", "wk-w-sword-swap"),
              TIMELINE_LINK("Arnthor slays the Black Caan", "wk-w-river-battle"),
              OATH_LINK("Sixth Fate blade fulfilled", "relic-sixth-fate"),
            ],
          },
        ],
      },
      {
        name: "Lord Escan",
        tint: "#525a82",
        time: "Ch. 29–40 · Winter to high summer, Year 6",
        note: "Earl Marshal Lord Escan parleys at Kingsdoom, descends Thortower to Niflheim leaving an Aelfrice double behind, names Payn heir at Redhall, and rides south toward Greenflood.",
        visits: [
          {
            id: "w-escan/kingsdoom-lists",
            place: "Kingsdoom",
            label: "Yeartide lists and supper parley",
            locator: "The Wizard · Ch. 29, 31",
            note: "Probing Able’s lineage at Kingsdoom’s winter lists, Earl Marshal Lord Escan shares supper, warns of Osterling war, and conceals his devotion to World 7.",
            cites: [CITE.W29, CITE.W31],
            links: [TIMELINE_LINK("Escan & Morcaine at court", "wk-w-escan-morcaine")],
          },
          {
            id: "w-escan/thortower-stair",
            place: "Thortower",
            label: "Driven down Thortower’s twelfth stair",
            locator: "The Wizard · Ch. 32–33, 35",
            note: "Overseeing Thortower’s subterranean cells after Able’s arrest, Escan is forced at swordpoint down level twelve through Aelfrice and Muspel to kneel in Niflheim.",
            cites: [CITE.W32, CITE.W33, CITE.W35],
            links: [
              TIMELINE_LINK("Descent to Niflheim (World 7)", "wk-w-down-niflheim"),
              OATH_LINK("Lord Escan’s Aelfrice double", "claim-escan-double"),
            ],
          },
          {
            id: "w-escan/kingsdoom-tunnel",
            place: "Kingsdoom",
            label: "Sacked capital and cliff door",
            locator: "The Wizard · Ch. 35–36",
            note: "Having left a rapturous seated twin beside Aelfrice’s waves, shaken Escan climbs into high-summer burned Kingsdoom and opens his secret cliff tunnel to recover Able’s sword.",
            cites: [CITE.W35, CITE.W36],
          },
          {
            id: "w-escan/redhall-heir",
            place: "Redhall",
            label: "Gate sally and naming Payn heir",
            locator: "The Wizard · Ch. 36",
            note: "Riding beside Able to shatter the Osterling siege at Redhall’s gate, Escan owns confidential clerk Payn as his son by Wiliga and names him heir to Sevengates.",
            cites: [CITE.W36],
            links: [TIMELINE_LINK("Victory before Redhall’s gate", "wk-w-redhall-gate")],
          },
          {
            id: "w-escan/greenflood-march",
            place: "Greenflood",
            label: "Delivering sword chain south",
            locator: "The Wizard · Ch. 36–37, 39–40",
            note: "Marshaling loyal riders south from Redhall toward King Arnthor’s campaign, Lord Escan helps carry the stolen Ice-Aelf sword chain toward the river showdown on Greenflood.",
            cites: [CITE.W36, CITE.W37, CITE.W39, CITE.W40],
            links: [OATH_LINK("Sixth Fate blade chain", "relic-sixth-fate")],
          },
        ],
      },
      {
        name: "Princess Morcaine",
        tint: "#7a3b5c",
        time: "Ch. 28–38 · Winter to summer, Year 6",
        note: "Dragon-blooded Duchess of Ringwood confronts Able at Redhall, fields undead Sir Loth in Thortower’s lists, follows Arnthor to Burning Mountain, and hosts Lothur behind her curtain.",
        visits: [
          {
            id: "w-morcaine/redhall",
            place: "Redhall",
            label: "Duchess of Ringwood tests Able",
            locator: "The Wizard · Ch. 28",
            note: "Riding from Ringwood to Able’s new manor, Aelfrice-born Princess Morcaine reveals herself as the captive freed from Grengarm’s altar and summons Able southward.",
            cites: [CITE.W28],
            links: [TIMELINE_LINK("Redhall & Setr’s Old Helm", "wk-w-redhall-helm")],
          },
          {
            id: "w-morcaine/kingsdoom",
            place: "Kingsdoom",
            label: "Summoning Able to city apartments",
            locator: "The Wizard · Ch. 30",
            note: "Holding princely quarters in Kingsdoom during the Yeartide tourney, Morcaine sends her summons to Able while pressing her claim as Daughter of King Uthor.",
            cites: [CITE.W30],
            links: [TIMELINE_LINK("Escan & Morcaine at court", "wk-w-escan-morcaine")],
          },
          {
            id: "w-morcaine/thortower",
            place: "Thortower",
            label: "Fielding undead Sir Loth",
            locator: "The Wizard · Ch. 32",
            note: "Beneath Thortower’s banners displaying her Muspel water-dragon lineage, Princess Morcaine enters reanimated corpse Sir Loth against Able in trial by arms.",
            cites: [CITE.W32],
            links: [TIMELINE_LINK("Trial by Arms against Loth", "wk-w-trial-arms")],
          },
          {
            id: "w-morcaine/mountain-fire",
            place: "Mountain of Fire",
            label: "Retreating south with Arnthor’s host",
            locator: "The Wizard · Ch. 37",
            note: "After the Black Caan sacks Kingsdoom, Morcaine accompanies her wounded dragon-eyed brother Arnthor to Burning Mountain, where Arnthor acknowledges their shared blood with Setr.",
            cites: [CITE.W37],
          },
          {
            id: "w-morcaine/burning-camp",
            place: "Burning Mountain Camp",
            label: "Crown offer and Lothur’s curtain",
            locator: "The Wizard · Ch. 37–38",
            note: "Beneath the volcano’s crimson smoke, Morcaine offers Able marriage and Celidon’s crown, then parts her pavilion curtain so Skai Overcyn Lothur can barter three wishes.",
            cites: [CITE.W37, CITE.W38],
            links: [TIMELINE_LINK("Six Fates & Lothur’s three wishes", "wk-w-five-fates")],
          },
        ],
      },
    ],
  });

  const sheetNote = curly(
    "Mythgarthr’s geography is invented and every position here is estimated from compass bearings, sailings, and overland marches across both volumes. Eastern Osterlings round Celidon’s southward peninsula to raid Irringsmouth; Bluestone Island lies a quarter-mile offshore; the Griffin and Wulfkil feed the Irring; and the War Way climbs through the Mountains of the Mice into Jotunland. East of Celidon stand the Mountains of the Sun and Osterland; southward lie Thortower, the desert river Greenflood, Sandhill, and the volcanic Mountain of Fire. Broken legs mark crossings into Aelfrice, Muspel, Skai, and Niflheim.",
  );

  const geography = {
    chart: "land",
    brief: BRIEF,
    allEstimated: true,
    climate: "north",
    symbolScale: 1.05,
    compass: [170, 742],
    cartouche: [205, 118],
    ships: [
      [218, 582, 0.92],
      [352, 882, 0.84],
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
    preview: [76, 42, 1272, 868],
    note: sheetNote,
    sources: geoSrc.list,
    geography,
    land,
    places,
    passages,
    books: [book01, book02],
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
  const forbidden = /\b(verified|high confidence|canonical|matrix)\b/i;

  const checkProse = (text, ctx, maxWords) => {
    if (!text) return;
    if (text.includes("!")) throw new Error(`Exclamation mark in ${ctx}: ${text}`);
    if (forbidden.test(text)) throw new Error(`Forbidden jargon in ${ctx}: ${text}`);
    const wc = text.trim().split(/\s+/).length;
    if (wc > maxWords) throw new Error(`Word count ${wc} > ${maxWords} in ${ctx}`);
  };

  checkProse(sheet.geography.note, "geography.note", 140);

  for (const book of sheet.books) {
    checkProse(book.limits, `${book.title}.limits`, 140);
    const usedRefs = new Set();
    for (const route of book.routes) {
      checkProse(route.note, `${route.name}.note`, 42);
      for (const r of route.refs) usedRefs.add(r);
      for (let i = 0; i < route.visits.length; i++) {
        const v = route.visits[i];
        if (visitIds.has(v.id)) throw new Error(`Duplicate visit id: ${v.id}`);
        visitIds.add(v.id);
        visited.add(v.place);
        checkProse(v.note, `${v.id}.note`, 42);
        for (const r of v.refs) usedRefs.add(r);
        if (i > 0) walkedLegs.add(`${route.stops[i - 1]} -> ${route.stops[i]}`);
      }
    }
    for (let i = 0; i < book.sources.length; i++) {
      if (!usedRefs.has(i)) throw new Error(`Unused source ${i} in ${book.title}: ${book.sources[i]}`);
    }
  }

  for (const p of allPlaces) {
    if (!visited.has(p)) throw new Error(`Unvisited place on land map: ${p}`);
  }

  const covered = new Set();
  for (const p of sheet.passages) {
    const fwd = `${p.from} -> ${p.to}`;
    const rev = `${p.to} -> ${p.from}`;
    if (covered.has(fwd)) throw new Error(`Duplicate passage direction: ${fwd}`);
    covered.add(fwd);
    if (!p.directed) {
      if (covered.has(rev)) throw new Error(`Duplicate reverse passage: ${rev}`);
      covered.add(rev);
    }
  }
  for (const leg of walkedLegs) {
    if (!covered.has(leg)) throw new Error(`Walked route leg missing explicit passage: ${leg}`);
  }
}

function buildLand(outBase) {
  const sheet = buildLandSpec();
  validateInternalInvariants(sheet);
  const wrong = faults({ ...sheet, geography: sheet.geography });
  if (wrong.length) throw new Error("wizard-knight-mythgarthr faults:\n  " + wrong.join("\n  "));
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const mapDoc = {
    version: 1,
    id: sheet.id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: sheet.layout,
    preview: sheet.preview,
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), sheet.geography);
  writeCompactJSON(path.join(dir, "land.json"), sheet.land);
  writeCompactJSON(path.join(dir, "places.json"), sheet.places);
  writeCompactJSON(path.join(dir, "passages.json"), sheet.passages);
  writeCompactJSON(path.join(dir, "books/wk-01.json"), sheet.books[0]);
  writeCompactJSON(path.join(dir, "books/wk-02.json"), sheet.books[1]);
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
