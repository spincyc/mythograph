// Pure visual renderer for Sheet 1: wizard-knight-mythgarthr (land chart).
// Loads all literary places, descriptions, connections, itineraries, visits,
// cross-links, and Track B citations from sources/wizard-knight/.
// Holds ONLY coastlines, relief, hydrography, biomes, coordinates, passage
// control points, route tints, and zoom thresholds.
"use strict";

const path = require("path");
const { faults, weigh } = require("../../kit/write");
const {
  loadWKSheet,
  briefPath,
  writeCompactJSON,
  writeStage,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = "wizard-knight-mythgarthr";

// ── PURE CARTOGRAPHIC GEOMETRY ───────────────────────────────────────────────

const MAINLAND_COAST = [
  [1440, -40], [474, -40], [476, 18], [492, 54], [472, 86], [484, 114], [514, 134],
  [492, 168], [478, 198], [504, 224], [496, 256], [518, 282], [536, 294], [516, 306],
  [496, 332], [512, 356], [556, 372], [572, 396], [564, 422], [522, 434], [508, 452],
  [544, 474], [540, 504], [568, 524], [588, 542], [566, 566], [578, 592], [548, 616],
  [564, 646], [552, 676], [568, 704], [536, 734], [578, 744], [544, 758], [518, 788],
  [532, 822], [560, 858], [608, 888], [666, 912], [736, 918], [806, 902], [876, 896],
  [952, 906], [1036, 892], [1106, 912], [1168, 946], [1222, 990], [1440, 990],
];

const BLUESTONE_COAST = [
  [432, 292], [438, 282], [450, 278], [464, 284], [468, 294], [462, 306],
  [450, 314], [436, 312], [429, 302],
];

const RIDGES = [
  [[528, 212], [588, 204], [652, 202], [724, 198], [794, 204]],
  [[876, 202], [948, 194], [1026, 198], [1108, 210], [1182, 224]],
  [[1212, 128], [1198, 216], [1188, 308], [1174, 404], [1164, 468]],
  [[1162, 502], [1176, 582], [1196, 658], [1224, 734]],
  [[558, 804], [594, 822], [634, 842], [664, 826]],
  [[1276, 782], [1332, 838], [1378, 902]],
  [[1236, 98], [1288, 124], [1346, 116], [1396, 146]],
];

const HILLS = [
  [[562, 162], [626, 154], [692, 164]],
  [[902, 148], [976, 134], [1054, 148]],
  [[954, 58], [1036, 48], [1128, 58], [1222, 78]],
  [[548, 244], [602, 236], [676, 232]],
  [[694, 542], [738, 560], [776, 594]],
  [[814, 844], [892, 868], [986, 864], [1078, 840]],
  [[1246, 266], [1308, 254], [1368, 272]],
  [[1248, 686], [1314, 672], [1374, 694]],
];

const RIVERS = [
  [[1172, 294], [1078, 306], [974, 314], [868, 316], [764, 318], [664, 314], [594, 306], [526, 294]],
  [[652, 212], [648, 246], [656, 282], [648, 312]],
  [[736, 268], [702, 282], [656, 284]],
  [[948, 102], [868, 112], [776, 104], [664, 104], [550, 102], [484, 102]],
  [[1208, 678], [1124, 698], [1036, 712], [964, 720], [914, 728], [858, 738], [758, 746], [652, 748], [554, 744]],
  [[1184, 412], [1248, 434], [1326, 422], [1416, 408]],
];

const FORESTS = [
  [
    [598, 258], [634, 232], [674, 246], [726, 230], [784, 252], [826, 268], [876, 238],
    [934, 244], [994, 232], [1054, 248], [1098, 236], [1126, 268], [1086, 294], [1028, 284],
    [964, 308], [898, 292], [846, 306], [778, 292], [712, 308], [626, 294],
  ],
  [
    [684, 344], [726, 330], [768, 344], [802, 338], [814, 366], [784, 384],
    [796, 410], [756, 426], [724, 402], [694, 392], [672, 368],
  ],
  [
    [1046, 468], [1096, 454], [1140, 478], [1152, 526], [1132, 566], [1156, 612],
    [1112, 636], [1066, 608], [1024, 624], [992, 584], [1032, 548], [1008, 504],
  ],
  [[894, 536], [938, 524], [968, 548], [952, 586], [914, 598], [876, 582], [882, 556]],
];

const DESERTS = [
  [
    [626, 646], [684, 632], [746, 650], [818, 636], [886, 652], [962, 638], [1038, 656],
    [1108, 648], [1132, 682], [1064, 696], [988, 704], [908, 712], [826, 722], [734, 728],
    [656, 722], [614, 688],
  ],
  [
    [654, 774], [724, 762], [802, 774], [884, 760], [968, 774], [1054, 762], [1112, 788],
    [1084, 832], [1018, 846], [956, 834], [882, 852], [804, 834], [738, 848], [676, 824],
  ],
];

const ROAD_GEOM = [
  { nameIndex: 0, kind: "highway", points: [[588, 548], [622, 496], [668, 446], [684, 424], [736, 376], [808, 328], [832, 266], [836, 204], [856, 144], [846, 102], [836, 66]] },
  { nameIndex: 1, kind: "road", points: [[526, 294], [576, 284], [622, 262], [682, 272], [748, 268], [842, 274], [948, 276]] },
  { nameIndex: 2, kind: "road", points: [[562, 404], [590, 438], [614, 456], [654, 444], [684, 424]] },
  { nameIndex: 3, kind: "road", points: [[588, 548], [606, 562], [728, 546], [816, 514], [872, 498], [868, 438], [840, 366], [808, 328]] },
  { nameIndex: 4, kind: "road", points: [[606, 562], [608, 648], [604, 718], [592, 822], [658, 804], [728, 788], [702, 892], [836, 876], [956, 846], [934, 786], [914, 728]] },
  { kind: "sealane", points: [[526, 294], [444, 326], [374, 356], [332, 468], [326, 616], [364, 774], [468, 826], [592, 822]] },
  { kind: "sealane", points: [[592, 822], [494, 788], [488, 672], [498, 546], [476, 446], [562, 404]] },
];

const SETTLEMENT_LAYOUT = {
  "bluestone-island": { at: [448, 294], offset: [-10, 4] },
  "irringsmouth": { at: [526, 294], offset: [10, 12] },
  "bold-bertholds-hut": { at: [620, 260], offset: [-8, -10] },
  "glennidam": { at: [748, 268], offset: [10, 4] },
  "outlaws-cave": { at: [948, 276], offset: [10, 4] },
  "forcetti": { at: [562, 404], offset: [10, 4] },
  "sheerwall": { at: [684, 424], offset: [10, 6] },
  "nukaras-farm": { at: [614, 456], offset: [-10, 8] },
  "michaels-pool": { at: [736, 376], offset: [10, 4] },
  "hulds-cottage": { at: [808, 328], offset: [10, 4] },
  "high-pass": { at: [836, 204], offset: [10, 4] },
  "plain-of-jotunland": { at: [712, 134], offset: [-10, 4] },
  "bymirs-farm": { at: [856, 144], offset: [10, 4] },
  "grotto-of-the-griffin": { at: [652, 212], offset: [-10, -8], major: false },
  "utgard": { at: [836, 66], offset: [10, 4] },
  "goldenlawn": { at: [868, 438], offset: [10, 4] },
  "redhall": { at: [872, 498], offset: [-10, 4] },
  "kingsdoom": { at: [588, 548], offset: [-10, -4] },
  "thortower": { at: [606, 562], offset: [10, 10] },
  "mountain-of-fire": { at: [592, 822], offset: [-10, 4] },
  "burning-mountain-camp": { at: [728, 788], offset: [10, 4] },
  "coastal-cliff-road": { at: [702, 892], offset: [10, 4] },
  "sandhill": { at: [956, 846], offset: [10, 4] },
  "greenflood": { at: [914, 728], offset: [-10, -10] },
};

const ESTIMATE_AT = {
  "isle-of-glas": [242, 474],
  "western-sea-battle": [374, 356],
  "open-sea-return": [364, 774],
  "jotunhome-vollerland": [1066, 92],
  "osterland-khazneh": [1254, 464],
};

const DETAIL_LAYOUT = {
  "parkas-cave": [434, 314, 1.9],
  "griffinsford": [658, 288, 1.8],
  "wulfkil": [702, 282, 2.0],
  "disiris-cave": [686, 236, 2.1],
  "dollop-and-scallop": [578, 384, 2.2],
  "yens": [556, 488, 1.8],
  "seagirt": [554, 620, 1.8],
  "needam": [562, 680, 1.8],
  "finefield": [762, 488, 2.0],
  "round-tower": [642, 800, 2.1],
  "secret-cliff-tunnel": [702, 558, 2.2],
  "forest-fight": [1138, 514, 1.9],
  "west-ford": [854, 738, 2.0],
  "east-ford": [986, 718, 2.0],
};

const TITLE_LAYOUT = [
  [186, 336, -6, 22, "sea"],
  [454, 410, -14, 13, "sea"],
  [1040, 404, 0, 27, "polity"],
  [638, 66, 0, 23, "polity"],
  [1292, 588, 0, 22, "polity"],
  [1048, 178, -3, 14, "range"],
  [1154, 368, 82, 14, "range"],
  [1054, 326, -6, 13, "river"],
  [718, 738, -2, 13, "river"],
  [556, 234, -4, 11, "plain"],
];

const REGION_BOX = {
  "reg-myth-north-celidon": [412, 192, 590, 178],
  "reg-myth-forcetti-warway": [456, 308, 412, 212],
  "reg-myth-mice-pass": [596, 128, 498, 176],
  "reg-myth-jotunland-utgard": [556, 18, 608, 222],
  "reg-myth-kingsdoom-redhall": [528, 404, 448, 240],
  "reg-myth-fire-greenflood": [512, 648, 566, 298],
};

const PASSAGE_VIA = {
  "myth-conn-01": [[486, 298]],
  "myth-conn-02": [[574, 282]],
  "myth-conn-03": [[684, 274]],
  "myth-conn-04": [[846, 274]],
  "myth-conn-05": [[824, 302], [656, 304], [574, 298]],
  "myth-conn-06": [[454, 328]],
  "myth-conn-13": [[466, 824], [534, 838]],
  "myth-conn-14": [[494, 782], [486, 662], [496, 542], [478, 444]],
  "myth-conn-15": [[618, 404]],
  "myth-conn-16": [[652, 438]],
  "myth-conn-17": [[586, 434]],
  "myth-conn-18": [[706, 396]],
  "myth-conn-19": [[774, 352]],
  "myth-conn-20": [[830, 268]],
  "myth-conn-21": [[778, 166]],
  "myth-conn-22": [[786, 128]],
  "myth-conn-25": [[718, 534], [806, 514]],
  "myth-conn-26": [[874, 464]],
  "myth-conn-27": [[842, 376]],
  "myth-conn-28": [[748, 352], [818, 286]],
  "myth-conn-29": [[868, 146], [858, 104]],
  "myth-conn-30": [[850, 106]],
  "myth-conn-31": [[848, 174]],
  "myth-conn-32": [[772, 92]],
  "myth-conn-33": [[756, 152], [744, 212]],
  "myth-conn-34": [[726, 202]],
  "myth-conn-37": [[876, 304], [880, 368]],
  "myth-conn-38": [[597, 555]],
  "myth-conn-40": [[818, 416], [744, 342], [612, 306]],
  "myth-conn-41": [[528, 350]],
  "myth-conn-42": [[568, 476], [608, 536]],
  "myth-conn-43": [[606, 654], [602, 738]],
  "myth-conn-44": [[656, 804]],
  "myth-conn-45": [[718, 844]],
  "myth-conn-46": [[816, 876], [898, 834], [924, 782]],
  "myth-conn-47": [[738, 224], [822, 204], [768, 162]],
  "myth-conn-48": [[812, 542], [732, 604], [784, 682], [862, 716]],
  "myth-conn-51": [[860, 344], [892, 432]],
  "myth-conn-53": [[732, 766], [834, 750]],
  "myth-conn-54": [[846, 568], [1054, 526], [1166, 488]],
  "myth-conn-55": [[834, 882]],
  "myth-conn-56": [[936, 788]],
};

const ROUTE_TINT = {
  "mythgarthr-v1-sir-able-of-the-high-heart": "#2b5c8a",
  "mythgarthr-v1-gylf": "#b87628",
  "mythgarthr-v1-pouk-badeye": "#5f6e78",
  "mythgarthr-v1-lord-beel": "#7b4c8e",
  "mythgarthr-v1-lady-idnn": "#9a4c6e",
  "mythgarthr-v1-sir-garvaon": "#4d6b53",
  "mythgarthr-v1-old-man-toug": "#7a5b32",
  "mythgarthr-v1-sir-toug": "#3d7a5c",
  "mythgarthr-v1-bold-berthold": "#8a4b38",
  "mythgarthr-v2-sir-able-of-the-high-heart": "#2b5c8a",
  "mythgarthr-v2-sir-toug": "#3d7a5c",
  "mythgarthr-v2-prince-svon": "#3b6d8c",
  "mythgarthr-v2-queen-idnn": "#9a4c6e",
  "mythgarthr-v2-duke-marder": "#445e4b",
  "mythgarthr-v2-king-arnthor": "#8c5f20",
  "mythgarthr-v2-lord-escan": "#525a82",
  "mythgarthr-v2-princess-morcaine": "#7a3b5c",
};

function renderBook(buildSourceIndex, bookSpec) {
  const src = buildSourceIndex();
  const routes = bookSpec.routes.map((r) => {
    const visits = r.visits.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: src.refs(v.refs),
      ...(v.cross_links && v.cross_links.length ? { links: v.cross_links } : {}),
    }));
    const allCiteIds = r.visits.flatMap((v) => v.refs);
    return {
      name: r.name,
      ...(r.major ? { major: true } : {}),
      ...(ROUTE_TINT[r.id] ? { tint: ROUTE_TINT[r.id] } : {}),
      time: r.time,
      note: r.note,
      refs: src.refs(allCiteIds),
      stops: visits.map((v) => v.place),
      visits,
    };
  });
  return {
    title: bookSpec.title,
    unit: bookSpec.unit,
    limits: bookSpec.limits,
    sources: src.list,
    routes,
  };
}

function buildLandSpec() {
  const { group, sheet, buildSourceIndex } = loadWKSheet(SHEET_ID);
  const geoSrc = buildSourceIndex(sheet.sources);

  const land = {
    coast: [MAINLAND_COAST, BLUESTONE_COAST],
    ridges: RIDGES,
    hills: HILLS,
    rivers: RIVERS,
    forests: FORESTS,
    deserts: DESERTS,
    roads: ROAD_GEOM.map((r) => ({
      ...(r.nameIndex !== undefined ? { name: sheet.route_corridor_names[r.nameIndex] } : {}),
      kind: r.kind,
      points: r.points,
    })),
  };

  const settlements = {};
  const within = {};
  for (const pid of sheet.scope.settlement_place_ids) {
    const place = group.byId.places.get(pid);
    const lay = SETTLEMENT_LAYOUT[pid];
    const isMajor = lay.major !== undefined ? lay.major : place.major;
    settlements[place.name] = {
      at: lay.at,
      offset: lay.offset,
      ...(isMajor ? { major: true } : {}),
      kind: place.kind,
    };
    if (place.within) within[place.name] = place.within;
  }

  const estimates = {};
  for (const pid of sheet.scope.estimate_place_ids) {
    const place = group.byId.places.get(pid);
    estimates[place.name] = ESTIMATE_AT[pid];
  }

  const details = {};
  for (const pid of sheet.scope.detail_place_ids) {
    const place = group.byId.places.get(pid);
    const [x, y, minZoom] = DETAIL_LAYOUT[pid];
    details[place.name] = [x, y, minZoom, place.kind];
  }

  const titles = {};
  sheet.feature_labels.forEach((label, idx) => {
    titles[label] = TITLE_LAYOUT[idx];
  });

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = group.byId.regions.get(rid);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, within, estimates, details, titles, regions };

  const passages = sheet.scope.connection_ids.map((cid) => {
    const conn = group.byId.connections.get(cid);
    const out = { from: conn.from, to: conn.to };
    if (conn.directed) out.directed = true;
    if (conn.mode) out.mode = conn.mode;
    if (PASSAGE_VIA[cid]) out.via = PASSAGE_VIA[cid];
    if (conn.break) out.break = conn.break;
    return out;
  });

  const bookSpecs = sheet.scope.book_ids.map((bid) =>
    group.itineraries.books.find((b) => b.id === bid),
  );
  const [book01, book02] = bookSpecs.map((b) => renderBook(buildSourceIndex, b));

  const geography = {
    chart: "land",
    brief: briefPath(group.manifest, sheet),
    allEstimated: true,
    climate: group.byId.theaters.get(sheet.scope.theater_ids[0]).climate,
    symbolScale: 1.05,
    compass: [170, 742],
    cartouche: [205, 118],
    ships: [
      [218, 582, 0.92],
      [352, 882, 0.84],
    ],
    note: sheet.note,
    sources: geoSrc.list,
  };

  return {
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [76, 42, 1272, 868],
    note: sheet.note,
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
