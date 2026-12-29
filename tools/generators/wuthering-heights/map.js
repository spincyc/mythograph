// "Gimmerton and the Moors" (wuthering-heights-map): dedicated reference-only geographic base map
// of Emily Brontë's West Yorkshire parish (chart: "land", standard: 3, north-up, 4-mile scale bar).
// Resting plate shows strictly timeless engraved moorland topography, beck, marsh, walls, roads,
// tracks, settlements, title plaque, compass rose, and 4-mile scale bar — ZERO baked story paths,
// ZERO story captions, ZERO route-owned geometry. Every solo character journey and household group
// layers dynamically in the reader from sources/wuthering-heights/.
"use strict";

const path = require("node:path");
const base = require("../../../atlas/render/base");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const { weigh, writeJSON: writeText } = require("../../kit/write");
const { sheetWords, sheetBooks, tagSheet, toldOf } = require("../../kit/source");
const {
  getGroup,
  scopeFilter,
  resolveSheetDir,
  buildSourceIndex,
  writeStage,
  curly,
} = require("./common");
const A = require("./map-art");

const { group, round, dist, times, smooth } = K;
const SHEET = "wuthering-heights-map";

// Exact Brontë spatial scale: 104 units = 1 mile (4 miles = 416 units).
// Bearings honor Ch. 11 ¶3 guide-post (W. H. North, G. East, T. G. South-West),
// Ch. 3 ¶66 (4 miles WH-Grange, 2 miles inside Thrushcross Park), and Ch. 18 (1.5 miles WH-Crags).
const MILE = 104;

const SPOT = {
  "penistone-crags": [584, 152],
  "fairy-cave": [536, 174],
  "wuthering-heights": [670, 288],
  "the-nab": [594, 344],
  "limed-stones-road": [686, 376],
  "sand-pillar-guidepost": [688, 456],
  "gimmerton-high-road": [832, 464],
  "gimmerton-village": [1068, 450],
  "gimmerton-dissenting-chapel": [1054, 412],
  "gimmerton-kirk": [930, 548],
  "three-headstones": [964, 594],
  "gimmerden-sough-swamp": [892, 514],
  "gimmerton-beck": [852, 586],
  "blackhorse-marsh": [376, 464],
  "thrushcross-park": [628, 506],
  "thrushcross-grange": [474, 646],
  "roadside-public-house": [1296, 636],
  liverpool: [104, 342],
  "london-and-south": [646, 874],
};

// Reference furniture in clear open margins (well inside frame, clear of all stops & roads).
const TITLE_BOX = [902, 712, 460, 210];
const COMPASS_AT = [1274, 146];

// Distinct, rich heritage inks for dynamic solo character paths & household groups.
const TINT = {
  heathcliff: "#6d2938",
  "catherine-earnshaw": "#a63d2f",
  "mr-lockwood": "#255d7c",
  "nelly-dean": "#2f6e49",
  "cathy-linton": "#b06d1d",
  "isabella-linton": "#7a3b7d",
  "hareton-earnshaw": "#7d4e24",
  "linton-heathcliff": "#4e6d8a",
  "edgar-linton": "#2c4c7e",
  joseph: "#5b5347",
  "dr-kenneth": "#1f6a63",
  "old-mr-earnshaw": "#5f3b28",
};
const GROUP_TINT = {
  "wh-heights-household": "#6d2938",
  "wh-grange-household": "#2c4c7e",
};
// Household group anchor places (using each place's own canonical note/locator/refs from geography.json
// so household group cards have rich stop context with zero duplicate solo visit prose).
const GROUP_PLACES = {
  "wh-heights-household": ["penistone-crags", "wuthering-heights", "the-nab", "gimmerton-kirk"],
  "wh-grange-household": ["thrushcross-grange", "thrushcross-park", "sand-pillar-guidepost", "gimmerton-village"],
};

// ---- native terrain layers (Parchment, Relief, Ink) ----
function buildTerrain() {
  // 1. Gimmerton Beck + marsh drain tributary (Ch. 10 ¶22) + West Moor Burn + East Fell Sike.
  //    Gimmerton Beck sweeps cleanly OUTSIDE the southeastern stone wall of Thrushcross Park.
  const beckRaw = [
    [1264, 58], [1192, 142], [1124, 248], [1054, 344], [1004, 418],
    [942, 466], [886, 526], [852, 586], [794, 646], [728, 706],
    [664, 756], [588, 804], [492, 846], [404, 898], [354, 958],
  ];
  const beck = T.river(beckRaw, { seed: 11, swing: 0.62 });
  beck[beck.length - 1] = [354, 958];

  const soughDrain = T.river([[896, 514], [882, 542], [862, 572]], { into: beck, seed: 17, swing: 0.35 });
  const westBurn = T.river(
    [[264, 128], [296, 232], [336, 342], [358, 444], [352, 526], [312, 650], [344, 774], [430, 876]],
    { into: beck, seed: 23, swing: 0.62 },
  );
  const eastSike = T.river(
    [[1348, 296], [1262, 344], [1174, 334], [1088, 384], [1028, 396]],
    { into: beck, seed: 31, swing: 0.85 },
  );

  // 2. Penistone Crags gritstone escarpment ridges (compact, north of moor, clear of all rivers).
  const ridges = [
    [[472, 134], [536, 120], [596, 118], [662, 132]],
    [[518, 92], [584, 84], [642, 94]],
  ];

  // 3. Rolling Yorkshire moorland swells & valley slopes across the 7x5 sheet (clear of all rivers & major titles).
  const hills = [
    // NW high moors
    [[84, 108], [164, 98], [224, 122]],
    [[118, 224], [192, 212], [254, 232]],
    [[64, 434], [148, 422], [228, 446]],
    [[96, 578], [176, 566], [248, 588]],
    // North & NE high fells (clear of WUTHERING HEIGHTS title corridor)
    [[744, 114], [818, 102], [892, 124]],
    [[946, 94], [1024, 86], [1096, 112]],
    [[1014, 184], [1082, 168], [1144, 184]],
    [[826, 224], [894, 212], [954, 232]],
    // Hilltop crown behind Wuthering Heights & western moor flank
    [[618, 234], [674, 224], [734, 236]],
    [[448, 272], [516, 260], [574, 282]],
    // Two flanking hills enclosing Gimmerton Kirk hollow (Ch. 3 ¶22), shifted clear of GIMMERTON KIRK text
    [[778, 496], [824, 488], [862, 502]],
    [[1114, 558], [1166, 548], [1206, 564]],
    // Eastern fells around Gimmerton & off-sheet inn road
    [[1174, 276], [1248, 266], [1316, 286]],
    [[1226, 412], [1288, 404], [1346, 422]],
    [[1236, 520], [1292, 512], [1346, 528]],
    [[1106, 668], [1164, 658], [1214, 676]],
    // Southern valley slopes & fells
    [[82, 742], [156, 730], [224, 752]],
    [[148, 866], [224, 854], [292, 876]],
    [[754, 774], [824, 762], [876, 784]],
    [[486, 878], [548, 868], [596, 888]],
  ];

  // 4. Organic Thrushcross Park woodlands & sheltered valley copses (high moors stay bleak & treeless).
  //    Leaves a clean central & southern parkland clearing for Thrushcross Grange and its region heading.
  const parkWoodWest = T.cover(
    [[372, 626], [422, 570], [492, 560], [502, 602], [430, 624], [396, 668], [392, 718], [372, 712]],
    { seed: 41, ragged: 0.62, patches: 2, size: 7 },
  );
  const parkWoodEast = T.cover(
    [[546, 564], [614, 538], [634, 576], [612, 638], [568, 676], [534, 664], [544, 616]],
    { seed: 43, ragged: 0.58, patches: 1, size: 6 },
  );
  const valleyWoodSouth = T.cover(
    [[194, 748], [268, 732], [302, 778], [270, 822], [198, 808]],
    { seed: 49, ragged: 0.7, patches: 2, size: 7 },
  );
  const beckCopse = T.cover(
    [[536, 828], [592, 814], [622, 842], [584, 866], [542, 856]],
    { seed: 53, ragged: 0.55, patches: 1, size: 5 },
  );
  const forests = [...parkWoodWest, ...parkWoodEast, ...valleyWoodSouth, ...beckCopse];

  // 5. Organic peat marshes: Blackhorse Marsh (west moor, estimated) & Gimmerden Sough Swamp (by the kirk).
  const blackhorse = T.cover(
    [[318, 456], [356, 428], [418, 434], [438, 468], [412, 500], [350, 502], [316, 482]],
    { seed: 61, ragged: 0.85, patches: 3, size: 7 },
  );
  const sough = T.cover(
    [[868, 508], [894, 496], [918, 506], [914, 526], [886, 532], [866, 522]],
    { seed: 67, ragged: 0.65, patches: 1, size: 5 },
  );
  const marshes = [...blackhorse, ...sough];

  // 6. Connected Yorkshire parish road, track, carriage drive & Thrushcross Park dry-stone boundary wall.
  const norm = (pts) => M.simplify(smooth(pts, 10), 0.7).map((p) => p.map(round));

  const highRoad = norm([
    [1386, 636], SPOT["roadside-public-house"], [1214, 608], [1152, 548], [1104, 496],
    SPOT["gimmerton-village"], [1006, 464], [942, 466], [832, 464], [752, 458],
    SPOT["sand-pillar-guidepost"], SPOT["thrushcross-park"], [654, 572], [642, 658],
    [608, 738], [628, 788], [636, 826], SPOT["london-and-south"], [656, 954],
  ]);

  const whiteStonesTrack = norm([
    SPOT["sand-pillar-guidepost"], [690, 418], SPOT["limed-stones-road"], [680, 334], SPOT["wuthering-heights"],
  ]);

  const cragsTrack = norm([
    SPOT["wuthering-heights"], [644, 232], [616, 188], SPOT["penistone-crags"],
  ]);
  const caveSpur = norm([SPOT["penistone-crags"], [560, 166], SPOT["fairy-cave"]]);

  const nabTrack = norm([
    SPOT["wuthering-heights"], [632, 316], SPOT["the-nab"], [646, 366], SPOT["limed-stones-road"],
  ]);

  const marshShortcut = norm([
    SPOT["the-nab"], [526, 384], [452, 424], SPOT["blackhorse-marsh"],
    [418, 524], [462, 572], [526, 566], [580, 536], SPOT["thrushcross-park"],
  ]);
  const marshGrangeSpur = norm([
    [462, 572], [466, 610], SPOT["thrushcross-grange"],
  ]);

  const parkDrive = norm([
    SPOT["thrushcross-park"], [578, 548], [534, 588], [504, 622],
    SPOT["thrushcross-grange"], [534, 666], [574, 708], [608, 738],
  ]);

  const kirkLane = norm([
    [1006, 464], [976, 504], SPOT["gimmerton-kirk"], SPOT["three-headstones"],
    [906, 588], SPOT["gimmerton-beck"], [772, 614], [704, 620], [642, 658],
  ]);

  const liverpoolRoad = norm([
    SPOT["wuthering-heights"], [578, 302], [472, 316], [344, 332], [218, 338], SPOT["liverpool"], [14, 344],
  ]);

  // Faceted dry-stone boundary wall enclosing Thrushcross Park — strictly NW of Gimmerton Beck.
  const parkWall = [
    SPOT["thrushcross-park"], [542, 524], [454, 548], [382, 594], [352, 668],
    [358, 750], [426, 782], [526, 774], [588, 732], [634, 654], [648, 574], SPOT["thrushcross-park"],
  ];

  // Programmatic geometric guard: Gimmerton Beck must stay cleanly outside Thrushcross Park's stone wall.
  for (const pt of beck) {
    if (base.contains(parkWall, pt[0], pt[1])) {
      throw Error(`${SHEET}: Gimmerton Beck cuts inside Thrushcross Park wall at ${pt}`);
    }
  }

  // Note: land.roads[0] intentionally omits `name` because "The High-Road" is placed once cleanly in places.titles.
  const roads = [
    { kind: "highway", points: highRoad },
    { kind: "road", points: parkDrive },
    { kind: "road", points: kirkLane },
    { kind: "road", points: liverpoolRoad },
    { kind: "track", points: whiteStonesTrack },
    { kind: "track", points: cragsTrack },
    { kind: "track", points: caveSpur },
    { kind: "track", points: nabTrack },
    { kind: "track", points: marshShortcut },
    { kind: "track", points: marshGrangeSpur },
    { kind: "wall", points: parkWall },
  ];

  const network = [
    highRoad, parkDrive, kirkLane, liverpoolRoad,
    whiteStonesTrack, cragsTrack, caveSpur, nabTrack, marshShortcut, marshGrangeSpur,
  ];

  const land = {
    coast: [],
    rivers: [beck, soughDrain, westBurn, eastSike],
    ridges,
    hills,
    forests,
    marshes,
    roads,
  };

  const faults = T.groundFaults(land);
  if (faults.length) throw Error(`${SHEET} terrain faults:\n${faults.join("\n")}`);

  return { land, network, whiteStonesTrack, parkWall };
}

// ---- connected road-network pathfinder so every journey leg follows the drawn roads/tracks ----
function makeWalker(lines) {
  const nodes = [];
  const links = [];
  const link = (a, b) => {
    const d = dist(nodes[a].at, nodes[b].at);
    links[a].push([b, d]);
    links[b].push([a, d]);
  };
  lines.forEach((line, n) => {
    line.forEach((q, i) => {
      const steps = i ? Math.max(1, Math.ceil(dist(line[i - 1], q) / 8)) : 1;
      times(steps, (k) => {
        const at = i ? P.lerp(line[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, n });
        links.push([]);
        if (i || k > 0) link(nodes.length - 2, nodes.length - 1);
      });
    });
  });
  nodes.forEach((a, i) => {
    nodes.forEach((b, j) => {
      if (j > i && a.n !== b.n && dist(a.at, b.at) < 9) link(i, j);
    });
  });
  const near = (p) => nodes.reduce((best, q, i) => (dist(p, q.at) < dist(p, nodes[best].at) ? i : best), 0);
  return (from, to) => {
    const a = near(from), b = near(to);
    const far = nodes.map(() => Infinity), back = [], open = new Set([a]);
    far[a] = 0;
    while (open.size) {
      let i = -1;
      for (const k of open) if (i < 0 || far[k] < far[i]) i = k;
      if (i === b) break;
      open.delete(i);
      for (const [j, d] of links[i]) {
        if (far[i] + d < far[j]) {
          far[j] = far[i] + d;
          back[j] = i;
          open.add(j);
        }
      }
    }
    if (far[b] === Infinity) throw Error(`${SHEET}: no road path from ${from} to ${to}`);
    const way = [];
    for (let i = b; i !== undefined; i = back[i]) way.unshift(nodes[i].at);
    const bends = M.simplify(way, 1.5).filter((p) => dist(p, from) > 6 && dist(p, to) > 6);
    return (bends.length ? bends : [P.lerp(from, to, 0.5)]).map((p) => p.map(round));
  };
}

// ---- map any primary-text visit cleanly onto our outdoor parish stops ----
const STOPS = new Set([
  "penistone-crags",
  "wuthering-heights",
  "the-nab",
  "limed-stones-road",
  "sand-pillar-guidepost",
  "gimmerton-village",
  "gimmerton-kirk",
  "three-headstones",
  "blackhorse-marsh",
  "thrushcross-park",
  "thrushcross-grange",
  "roadside-public-house",
  "liverpool",
  "london-and-south",
]);

// Ch. 22 park-wall ambush visits occur directly outside Thrushcross Park's cemented wall (matching Nelly's stop).
const PARK_WALL_VISITS = new Set(["heathcliff/park-wall-ambush", "cathy/park-wall-rose-hips"]);

function mapVisitPlace(source, visit) {
  if (PARK_WALL_VISITS.has(visit.id) || visit.scene_id === "scn-wh-park-wall-heathcliff-ambush") {
    return "thrushcross-park";
  }
  const pid = visit.place_id;
  if (pid === "gimmerton-kirkyard") return "three-headstones";
  if (pid === "gimmerton-high-road") return "sand-pillar-guidepost";
  if (pid === "the-moors" || pid === "yorkshire-hills") return null;
  for (let p = source.byId.places.get(pid); p; p = source.byId.places.get(p.within_id)) {
    if (STOPS.has(p.id)) return p.id;
  }
  return null;
}

function generate(out) {
  const dir = resolveSheetDir(SHEET, out);
  const source = getGroup();
  const sheet = source.sheets[SHEET];
  const { say } = sheetWords(source, SHEET);
  const { byId } = source;
  const nameOf = (id) => byId.places.get(id).name;

  // Build native terrain + road graph walker.
  const { land, network, whiteStonesTrack } = buildTerrain();
  const walk = makeWalker(network);

  // ---- settlements (minZoom: 16 illustrated anchors), estimates, details, and crisp resting titles ----
  const SETTLEMENT_IDS = [
    "penistone-crags",
    "wuthering-heights",
    "the-nab",
    "limed-stones-road",
    "sand-pillar-guidepost",
    "gimmerton-village",
    "gimmerton-kirk",
    "three-headstones",
    "thrushcross-park",
    "thrushcross-grange",
  ];
  const MAJOR_IDS = new Set([
    "penistone-crags",
    "wuthering-heights",
    "gimmerton-village",
    "gimmerton-kirk",
    "thrushcross-grange",
  ]);
  const settlements = {};
  for (const id of SETTLEMENT_IDS) {
    settlements[nameOf(id)] = {
      at: SPOT[id],
      minZoom: 16,
      kind: "illustrated",
      ...(MAJOR_IDS.has(id) && { major: true }),
    };
  }

  // Off-sheet margin markers already carry crisp resting directional titles ("To Liverpool, sixty miles", etc.);
  // setting minZoom: 16 on their estimate auto-label avoids duplicate overlapping text on zoomed routes.
  const estimates = {
    [nameOf("blackhorse-marsh")]: SPOT["blackhorse-marsh"],
    [nameOf("roadside-public-house")]: { at: SPOT["roadside-public-house"], minZoom: 16 },
    [nameOf("liverpool")]: { at: SPOT["liverpool"], minZoom: 16 },
    [nameOf("london-and-south")]: { at: SPOT["london-and-south"], minZoom: 16 },
  };

  const details = {
    [nameOf("fairy-cave")]: { at: SPOT["fairy-cave"], minZoom: 1.75, kind: "landmark", offset: [-12, 6] },
    [nameOf("gimmerden-sough-swamp")]: { at: SPOT["gimmerden-sough-swamp"], minZoom: 1.9, kind: "landmark", offset: [-14, -8] },
    [nameOf("gimmerton-dissenting-chapel")]: { at: SPOT["gimmerton-dissenting-chapel"], minZoom: 2.1, kind: "landmark", offset: [10, -8] },
  };

  const titles = {};
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${SHEET}: duplicate title "${text}"`);
    titles[text] = spec;
  };

  // Resting geographic place names (crisp >= 14.8u typography, zero dotted leader lines, zero overlaps).
  tell(nameOf("penistone-crags"), { at: [584, 62], size: 17.5, kind: "polity" });
  tell(nameOf("wuthering-heights"), { at: [812, 286], size: 17.5, kind: "polity" });
  tell(nameOf("the-nab"), { at: [534, 348], size: 15.2, kind: "plain" });
  tell(nameOf("limed-stones-road"), { at: [806, 378], size: 15.0, kind: "plain" });
  tell(nameOf("sand-pillar-guidepost"), { at: [766, 440], size: 15.2, kind: "plain" });
  tell(nameOf("gimmerton-village"), { at: [1154, 446], size: 17.0, kind: "polity" });
  tell(nameOf("gimmerton-kirk"), { at: [1034, 540], size: 16.5, kind: "polity" });
  tell(nameOf("three-headstones"), { at: [1052, 602], size: 15.0, kind: "plain" });
  tell(nameOf("thrushcross-park"), { at: [570, 502], size: 15.2, kind: "plain" });
  tell(nameOf("thrushcross-grange"), { at: [474, 686], size: 16.8, kind: "polity", wrap: 12 });

  // Pure geographic region, road, water, marsh, compass-face, and off-sheet directional labels (ZERO story text).
  // Every region heading sits directly on the terrain it names.
  tell(byId.regions.get("reg-crags-moor").name, { at: [158, 174], size: 18.0, kind: "region" });
  tell(byId.regions.get("reg-gimmerton-slope").name, { at: [966, 672], size: 16.0, kind: "region" });
  tell(byId.regions.get("reg-thrushcross-valley").name, { at: [472, 740], size: 16.0, kind: "region", wrap: 14 });
  tell(nameOf("gimmerton-high-road"), { at: [824, 482], size: 14.8, kind: "plain" });
  tell(nameOf("gimmerton-beck"), { at: [774, 702], angle: -37, size: 15.0, kind: "river" });
  tell(nameOf("blackhorse-marsh"), { at: [376, 408], size: 15.2, kind: "marsh" });

  // Guide-post carved letters (Ch. 11 ¶3: W. H. north, G. east, T. G. south-west), offset clear of active route ribbons.
  const [gpx, gpy] = SPOT["sand-pillar-guidepost"];
  tell(say("north"), { at: [gpx - 28, gpy - 22], size: 14.8, kind: "plain" });
  tell(say("east"), { at: [gpx + 32, gpy + 18], size: 14.8, kind: "plain" });
  tell(say("south"), { at: [gpx - 8, gpy + 40], size: 14.8, kind: "plain" });

  // Off-sheet directional labels (all three off-moor approaches clearly marked as estimated with distances).
  tell(say("liverpool"), { at: [164, 308], size: 15.0, kind: "plain" });
  tell(say("london"), { at: [656, 916], size: 15.0, kind: "plain" });
  tell(say("inn"), { at: [1258, 588], size: 14.8, kind: "plain", wrap: 22 });

  // Reference furniture ONLY: title plaque, true 4-mile scale bar (416u), estimated-site key, and compass rose.
  const [tx, ty, tw, th] = TITLE_BOX;
  const tm = round(tx + tw / 2);
  const scaleWidth = 4 * MILE;
  const barX = round(tm - scaleWidth / 2);
  const barY = ty + 116;
  const keyY = ty + 178;

  tell(sheet.name, { at: [tm, ty + 38], size: 22.5, kind: "polity" });
  tell(sheet.subtitle, { at: [tm, ty + 66], size: 15.0, kind: "plain" });
  tell(`${sheet.title}, by ${sheet.author}`, { at: [tm, ty + 90], size: 15.0, kind: "plain" });
  tell(sheet.scale_label, { at: [tm, barY + 26], size: 15.0, kind: "plain" });
  tell(say("key-estimate"), { at: [tm + 18, keyY + 5], size: 14.8, kind: "plain" });

  // ---- dynamic solo character journeys (100% grounded in sources/wuthering-heights/itineraries.json) ----
  const bookSrc = buildSourceIndex(source, [], { autoAdd: true });
  const [volume] = sheetBooks(source, SHEET);
  const passagesMap = new Map();
  const soloByItId = new Map();

  const breaks = sheet.wording?.breaks || {};
  const ensureLeg = (a, b) => {
    if (a === b) return;
    // Lockwood's off-sheet September 1802 northern sporting detour from London to the roadside inn breaks off-map.
    if (a === "london-and-south" && b === "roadside-public-house") {
      const key = `${a}>${b}>break`;
      if (!passagesMap.has(key)) {
        passagesMap.set(key, {
          from: nameOf(a),
          to: nameOf(b),
          directed: true,
          break: breaks["scn-wh-lockwood-september-return"],
        });
      }
      return;
    }
    // Ch. 32 ¶6: Lockwood leaves his servant at Gimmerton and rides down the valley past Gimmerton Kirk and the graves to the Grange.
    if (a === "roadside-public-house" && b === "thrushcross-grange") {
      const key = `${a}>${b}>kirk`;
      if (!passagesMap.has(key)) {
        const rawVia = [
          ...walk(SPOT[a], SPOT["gimmerton-kirk"]),
          SPOT["gimmerton-kirk"],
          ...walk(SPOT["gimmerton-kirk"], SPOT["three-headstones"]),
          SPOT["three-headstones"],
          ...walk(SPOT["three-headstones"], SPOT[b]),
        ];
        const via = rawVia.filter((p, i, arr) => !i || dist(p, arr[i - 1]) > 2);
        passagesMap.set(key, {
          from: nameOf(a),
          to: nameOf(b),
          mode: "land",
          directed: true,
          via,
        });
      }
      return;
    }
    const key = [a, b].sort().join(">");
    if (!passagesMap.has(key)) {
      passagesMap.set(key, {
        from: nameOf(a),
        to: nameOf(b),
        mode: "land",
        via: walk(SPOT[a], SPOT[b]),
      });
    }
  };

  const soloRoutes = volume.routes.map((rt) => {
    const raw = [];
    for (const v of rt.visits) {
      const at = mapVisitPlace(source, v);
      if (!at) continue;
      const links = (v.links || []).filter((l) => /\?(visit|event|item)=/.test(l.hash));
      raw.push({
        at,
        rawPlace: v.place_id,
        id: v.id,
        place: nameOf(at),
        label: curly(v.label),
        locator: curly(v.locator),
        note: curly(v.note),
        refs: bookSrc.refs(v.refs),
        ...(links.length ? { links } : {}),
      });
    }
    const dedup = [];
    for (const v of raw) {
      const prev = dedup.at(-1);
      if (prev && prev.at === v.at) {
        prev.refs = [...new Set([...prev.refs, ...v.refs])];
        if (v.links?.length) {
          const seenH = new Set((prev.links || []).map((l) => l.hash));
          prev.links = [...(prev.links || []), ...v.links.filter((l) => !seenH.has(l.hash))];
        }
        if (prev.rawPlace !== prev.at && v.rawPlace === v.at) {
          Object.assign(prev, { rawPlace: v.rawPlace, id: v.id, label: v.label, locator: v.locator, note: v.note });
        }
        continue;
      }
      dedup.push(v);
    }

    dedup.slice(1).forEach((v, i) => ensureLeg(dedup[i].at, v.at));

    const built = {
      name: curly(rt.name),
      tint: TINT[rt.traveler_ids[0]] || "#3b4c5e",
      ...(rt.major && { major: true }),
      ...(rt.time && { time: curly(rt.time) }),
      ...(rt.aliases?.length && { aliases: rt.aliases.map(curly) }),
      note: curly(rt.note),
      stops: dedup.map((v) => v.place),
      refs: [...new Set(dedup.flatMap((v) => v.refs))],
      visits: dedup.map(({ at, rawPlace, ...v }) => v),
    };
    soloByItId.set(rt.id, built);
    return built;
  });

  const routes = [...soloRoutes];

  // ---- assemble strictly reference-only engraved structures & lines (ZERO K.belongs) ----
  const drawn = group(
    A.contours(TITLE_BOX, COMPASS_AT),
    A.quarryPits(),
    A.limedStones(whiteStonesTrack),
    A.landmarks(SPOT),
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.bar(barX, barY, scaleWidth, 4),
    A.scaleTicks(barX, barY, scaleWidth, 4),
    A.brokenRing(tm - 78, keyY, 13, 7, { on: 5, off: 3.5, w: 1.0, steps: 22 }),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 42, { kind: "wind" }),
    A.northGlyph(COMPASS_AT, 42),
  );

  const geoSrc = buildSourceIndex(source, sheet.sources);
  const regionBox = (r) => {
    const pts = r.place_ids.filter((id) => SPOT[id]).map((id) => SPOT[id]);
    if (!pts.length) return [60, 60, 260, 180];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.max(20, Math.min(...xs) - 70), y0 = Math.max(20, Math.min(...ys) - 60);
    const x1 = Math.min(1380, Math.max(...xs) + 70), y1 = Math.min(940, Math.max(...ys) + 60);
    return [round(x0), round(y0), round(x1 - x0), round(y1 - y0)];
  };

  const geography = {
    chart: "land",
    climate: "none",
    symbolScale: 0.64,
    forestDensity: 0.68,
    note: curly(sheet.note),
    sources: geoSrc.list,
    structures: drawn.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(drawn.lines.length ? { lines: drawn.lines } : {}),
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    regions: Object.fromEntries(
      scopeFilter(source.geography.regions, sheet.scope.region_ids).map((r) => [r.name, regionBox(r)]),
    ),
  };

  const book = {
    title: volume.title,
    unit: volume.unit,
    series: volume.series,
    limits: curly(volume.limits),
    sources: bookSrc.list,
    routes,
  };

  tagSheet(source, SHEET, { geography, places, books: [book] });

  // Append household character_groups after tagSheet, with distinct place-based stop cards
  // drawn directly from sources/wuthering-heights/geography.json (zero duplicate visit prose).
  for (const cg of sheet.character_groups || []) {
    const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
    if (!matched.length) continue;
    const placeIds = GROUP_PLACES[cg.id] || [];
    const visits = placeIds.map((pid) => {
      const p = byId.places.get(pid);
      return {
        id: `${cg.id}/${pid}`,
        place: p.name,
        label: p.name,
        locator: curly(p.locator),
        note: curly(p.note),
        refs: bookSrc.refs(p.refs),
        ...(toldOf(source, p) ? { told: toldOf(source, p) } : {}),
      };
    });
    placeIds.slice(1).forEach((pid, i) => ensureLeg(placeIds[i], pid));
    book.routes.push({
      name: curly(cg.label),
      tint: GROUP_TINT[cg.id] || matched[0].tint,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: curly(cg.note),
      stops: visits.map((v) => v.place),
      refs: [...new Set([...matched.flatMap((m) => m.refs), ...visits.flatMap((v) => v.refs)])],
      members: [...new Set(matched.map((m) => m.name))],
      visits,
    });
  }

  // Strict reference-only base map invariant check: zero baked route/stop ownership.
  if (geography.owners?.length || places.titleOwners) {
    throw Error(`${SHEET}: base map must stay strictly reference-only (no owners or titleOwners)`);
  }

  const map = {
    version: 1,
    standard: 3,
    id: SHEET,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.kind && { kind: sheet.kind }),
    layout: "dense",
    companion: sheet.companion,
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  const passages = [...passagesMap.values()];
  for (const [file, doc] of Object.entries({ map, geography, land, places, passages, "book-01": book })) {
    writeText(path.join(dir, `${file}.json`), doc);
  }
  writeStage(dir, "live");
  return dir;
}

module.exports = { generate };
if (require.main === module) {
  const { bytes, limit } = weigh(path.join(generate(process.argv[2]), "map.json"));
  console.log(`${SHEET}: ${(bytes / 1024).toFixed(1)} KiB of ${(limit / 1024).toFixed(0)}`);
}
