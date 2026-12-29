// Standard-3 museum-grade reference base map for Sheet 2: coldfire — The West of Erna.
// Renders Erna's Western Continent, Serpent Straits, Morgot Crater Island, Forbidden Forest,
// Black Ridge, Worldsend Mountains, Eastern Range, Stekkis/Lethe/Achron rivers, and trade roads
// in Mythograph's unified archival cartographic style (Parchment / Relief / Ink), matching
// urth and solar-blue-green.
//
// World phenomena layer dynamically via toggleable geography.overlays[]:
//   1. Earth-Fae currents (northward currents spiraling into the Forbidden Forest + broken rakhland arcs)
//   2. The Canopy (living fae barrier wall enclosing the rakhlands)
//   3. Tectonic rifts (three geological faults converging beneath the House of Storms in Lema)
//
// ZERO night-mode overrides, ZERO bespoke painted scenery, ZERO baked character paths or event captions.
// Every solo character journey, guided reading tour, and character_groups overlay layers dynamically
// from books[].routes and passages.json. All facts and words come strictly from sources/coldfire/.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  loadColdfireGroup,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  resolveSheetDir,
  writeCompactJSON: writeText,
  writeStage,
} = require("./common");
const G = require("./land-ground");
const F = require("./land-fae");
const C = require("./land-canopy");
const Y = require("./land-way");

const { group, round, times } = K;
const ID = "coldfire";

// All 48 canonical Western Continent places from sources/coldfire/sheets/coldfire.json.
// Format: [x, y, dx, dy, minZoom?]
const SPOT = {
  "ganji-on-the-cliffs": [66, 744, 10, -18, 2],
  "the-dividers": [130, 800, -12, 16, 1.5],
  merentha: [230, 748, 0, 20],
  "merentha-town": [172, 704, -10, -14, 1.6],
  jaggonath: [392, 806, -14, 12],
  briand: [428, 744, 14, 4, 2],
  "trade-road-daes": [412, 688, -14, -2, 2.2],
  "stekkis-river": [502, 890, 26, -4],
  lasta: [478, 808, 14, 10, 2.4],
  "det-naigra-falls": [474, 702, -12, 4, 1.6],
  seth: [494, 590, 14, 4],
  kale: [386, 594, -14, 6],
  "serpent-straits": [576, 516, 16, -6],
  morgot: [348, 512, -16, 6],
  mordreth: [404, 438, 14, -6],
  "forest-camp-of-the-church": [424, 404, 12, 0, 3.6],
  "forbidden-forest": [382, 328, 0, 0],
  "hunters-keep": [338, 268, 14, 14],
  "hunters-mountain": [370, 290, 10, 4, 4.4],
  yamas: [612, 218, 12, 6, 1.8],
  "rural-farmhouse": [118, 298, 12, -4, 2.2],
  "forest-borderlands": [196, 412, -12, 12, 2.4],
  sheva: [566, 262, 12, 14],
  "raksha-valley": [742, 342, 14, 8, 1.6],
  "river-lethe": [476, 264, 0, 0],
  sattin: [904, 426, 14, -10],
  "det-hade": [704, 460, 0, -14, 1.6],
  "det-asmody": [540, 462, 0, -14, 1.6],
  "landing-between-hade-and-asmody": [626, 458, 0, -12, 3.6],
  "black-ridge": [592, 106, 216, 66],
  "black-ridge-pass": [600, 134, 14, 8, 1.8],
  "det-gastine-pass": [796, 134, 0, -14, 1.6],
  "shaitans-valley": [646, 100, 12, 6, 4.4],
  "mount-shaitan": [664, 66, -14, -6],
  "tunnel-under-tarrants-keep": [476, 128, 10, 4, 4.4],
  "worldsend-mountains": [646, 740, 62, -12],
  canopy: [908, 506, 0, -24],
  rakhlands: [1004, 712, 0, 14],
  "rakhland-shore": [892, 552, 12, 12, 2.8],
  "achron-river": [806, 584, 22, 190],
  "hesseths-camp": [866, 692, 12, -10, 2.0],
  "rakhland-plains": [852, 754, 0, 14, 2.2],
  "lowland-pass-of-the-east": [1124, 804, -14, 12, 2.2],
  "eastern-range": [1142, 762, -14, -10, 2.0],
  "forest-camp-in-the-east": [1186, 786, 14, 10, 4.2],
  lema: [1236, 726, 12, 6, 2.2],
  "citadel-of-lema": [1190, 632, -14, -10],
  faraday: [1282, 366, -14, -12],
};

// Geographic features routed as stops but rendered as cartographic area/water/range titles rather than settlement dots.
const FEATURE_STOPS = new Set([
  "serpent-straits",
  "forbidden-forest",
  "stekkis-river",
  "river-lethe",
  "achron-river",
  "black-ridge",
  "worldsend-mountains",
  "rakhlands",
  "canopy",
]);

const SETTLEMENT_KIND = {
  jaggonath: "capital",
  merentha: "fortress",
  "merentha-town": "city",
  kale: "port",
  seth: "port",
  morgot: "port",
  mordreth: "port",
  "hunters-keep": "fortress",
  sheva: "town",
  sattin: "port",
  faraday: "port",
  "citadel-of-lema": "fortress",
  "mount-shaitan": "landmark",
  "ganji-on-the-cliffs": "town",
  briand: "town",
  lasta: "town",
  yamas: "ruin",
  "hesseths-camp": "camp",
  "forest-camp-of-the-church": "camp",
  "forest-camp-in-the-east": "camp",
  "black-ridge-pass": "pass",
  "lowland-pass-of-the-east": "pass",
  "the-dividers": "pass",
  "eastern-range": "landmark",
  "raksha-valley": "landmark",
  "rakhland-shore": "port",
  "rakhland-plains": "landmark",
  "trade-road-daes": "landmark",
  "rural-farmhouse": "village",
  "forest-borderlands": "landmark",
  lema: "ruin",
  "hunters-mountain": "landmark",
  "shaitans-valley": "landmark",
  "tunnel-under-tarrants-keep": "pass",
  "landing-between-hade-and-asmody": "port",
};

const DETAIL_KIND = {
  "det-hade": "port",
  "det-asmody": "port",
  "det-naigra-falls": "landmark",
  "det-gastine-pass": "pass",
};

// Fallback map-stop resolution for sub-places whose itinerary visits stand beside a mapped site.
const BESIDE = {
  "stream-camp": "eastern-range",
  "parting-point": "lowland-pass-of-the-east",
  "winter-camps-in-the-east": "forest-camp-in-the-east",
  "hunting-pit": "lema",
  "lost-ones-caverns": "lema",
  "granite-ridge-in-lema": "lema",
  "dark-ones-warren": "citadel-of-lema",
  "cave-of-recovery": "lema",
  "lema-escape-tunnel": "citadel-of-lema",
  "det-southern-pass": "worldsend-mountains",
  "underground-shelter-by-the-stekkis": "lasta",
  "raksha-hills": "raksha-valley",
  "gods-mercy": "faraday",
};

const STOP = { "round/kale": "kale" };

// Archival museum route palette legible across Parchment, Relief, and Ink.
const TINT = {
  "damien-vryce": "#8d261e",
  "gerald-tarrant": "#694585",
  "ciani-faraday": "#1f6a73",
  "senzei-reese": "#9c6a22",
  hesseth: "#2a7556",
  "narilka-lessing": "#86386c",
  amoril: "#4f5d78",
  faith: "#3f754d",
  "andrys-tarrant": "#b46c1c",
  "the-churchs-army": "#5e2932",
  "west-round": "#8d261e",
  "west-first": "#694585",
  "west-mountain": "#9c3b24",
  "west-army": "#2b5b7a",
};

const GROUP_TINT = {
  "cf-bsr-quest": "#8d261e",
  "cf-dom-keep": "#694585",
  "cf-cos-campaign": "#2b5b7a",
};

// Title plaque box in the bare NE plateau (clear of coasts, mountains, rivers, and every settlement).
const TITLE_BOX = [1042, 30, 272, 118];
// Stock compass rose in the open NW ocean corner.
const COMPASS_AT = [108, 108];

const spot = (id) => SPOT[id].slice(0, 2);

function resolveTargetDir(outBase) {
  if (!outBase) return resolveSheetDir(ID);
  const abs = path.resolve(outBase);
  return path.basename(abs) === ID ? abs : path.join(abs, ID);
}

// Offset river curve slightly to one bank for crisp curved river lettering.
const beside = (river, d) => {
  const line = K.smooth(river, 6);
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [round(p[0] - ((b[1] - a[1]) / l) * d), round(p[1] + ((b[0] - a[0]) / l) * d)];
  });
};

// Organic volcanic caldera crescent island for Morgot (Black Sun Rising, Ch. 21).
function buildMorgotIsland() {
  const [cx, cy] = G.MORGOT;
  const ctrl = [
    [cx - 19, cy - 4], [cx - 15, cy - 15], [cx - 3, cy - 20], [cx + 11, cy - 16],
    [cx + 19, cy - 7], [cx + 14, cy - 1], [cx + 8, cy - 5], [cx + 11, cy + 4],
    [cx + 18, cy + 9], [cx + 10, cy + 17], [cx - 4, cy + 19], [cx - 16, cy + 13],
    [cx - 21, cy + 4],
  ];
  return M.simplify(T.coastline(ctrl, { seed: 23, rough: 0.48, torn: 0 }), 1.2).map((p) => p.map(round));
}

// Irregular organic woodland polygons (never 4-corner rectangles, never smooth ovals).
function organicPatch(ctrl, seed, tol = 2.2) {
  return M.simplify(T.coastline(ctrl, { seed, rough: 0.68, torn: 0 }), tol).map((p) => p.map(round));
}

function buildLandGeometry() {
  const northCoast = M.simplify([...G.NORTH, G.NORTH[0]], 2.2).slice(0, -1).map((p) => p.map(round));
  const southCoast = M.simplify([...G.SOUTH, G.SOUTH[0]], 2.2).slice(0, -1).map((p) => p.map(round));
  const morgotIsland = buildMorgotIsland();

  // Rivers (every river reaches water or edge, and none crosses a mountain ridge).
  const STEKKIS_DELTA = [
    [[458, 638], [444, 616], [435, 594]],
    [[458, 634], [466, 608], [468, 586]],
  ];
  const rivers = [
    G.RIVERS.stekkis,
    ...STEKKIS_DELTA,
    G.RIVERS.lethe,
    G.RIVERS.achron,
  ].map((r) => M.simplify(K.smooth(r, 6), 1.0).map((p) => p.map(round)));

  // Alpine mountain ranges with explicit gaps at named passes (Black Ridge Pass, Gastine Pass,
  // Dividers Pass, Lowland Pass of the East) and strictly clear of all rivers and the NE title plaque.
  const ridges = [
    // Northern massif behind the Forbidden Forest
    [[236, 174], [286, 160], [336, 152], [392, 154], [450, 168]],
    // Black Ridge west of Black Ridge Pass (x=600)
    [[496, 148], [540, 130], [574, 134]],
    // Black Ridge between Black Ridge Pass and Gastine Pass (x=796)
    [[624, 130], [684, 122], [732, 112], [770, 130]],
    // Black Ridge east of Gastine Pass (ends west of NE title plaque at x=1042)
    [[822, 128], [886, 112], [954, 110], [1006, 122]],
    // Mount Shaitan volcanic peak massif north of Shaitan's Valley
    [[624, 62], [664, 54], [706, 66]],
    // The Dividers (north & south of pass at [130, 800])
    [[134, 690], [136, 738], [136, 774]],
    [[126, 826], [124, 878], [134, 932]],
    // Worldsend Mountains (western granite wall of the rakhlands)
    [[636, 608], [632, 676], [646, 742], [640, 814], [652, 882], [664, 940]],
    [[678, 650], [684, 720], [680, 794]],
    // Eastern Range (north & south of Lowland Pass at [1124, 804])
    [[1152, 674], [1148, 724], [1142, 762]],
    [[1144, 836], [1160, 878], [1182, 916]],
  ].map((r) => M.simplify(K.smooth(r, 5), 1.2).map((p) => p.map(round)));

  // Rolling foothills & steppe ridges (kept clear of settlements and rivers).
  const hills = [
    [[566, 430], [636, 428], [712, 434], [778, 426]],
    [[978, 250], [1060, 258], [1142, 276]],
    [[212, 644], [272, 640]],
    [[522, 676], [568, 690]],
    [[900, 654], [982, 662]],
    [[944, 848], [1038, 856]],
  ].map((h) => K.smooth(h, 4).map((p) => p.map(round)));

  // Forbidden Forest (signature irregular canopy surrounding Hunter's Keep) + regional woodlands.
  const forbiddenForestCtrl = times(20, (i) => {
    const deg = i * 18;
    const rad = (deg * Math.PI) / 180;
    const wobble = 1 + 0.14 * Math.sin(rad * 3 + 0.7) + 0.08 * Math.cos(rad * 5 - 0.4);
    const rx = 104 * wobble;
    const ry = 92 * wobble;
    return [344 + rx * Math.cos(rad), 278 + ry * Math.sin(rad)];
  });
  const forests = [
    organicPatch(forbiddenForestCtrl, 11, 2.4),
    // Western forest borderlands
    organicPatch([[144, 332], [186, 326], [218, 354], [206, 388], [168, 404], [134, 374]], 19, 2.0),
    // Eastern Range foothill woods
    organicPatch([[1158, 738], [1202, 748], [1218, 784], [1196, 816], [1156, 804], [1148, 768]], 29, 2.0),
    // Achron canyon groves
    organicPatch([[738, 678], [776, 668], [790, 706], [774, 748], [740, 734], [728, 704]], 37, 2.0),
    // Woods north of Merentha
    organicPatch([[248, 636], [292, 626], [332, 646], [316, 674], [268, 670], [240, 654]], 41, 2.0),
  ];

  // Stekkis estuary delta marshes & bare high stony waste east of the House of Storms.
  const marshes = [
    organicPatch([[426, 608], [454, 598], [478, 616], [468, 644], [438, 640]], 53, 2.0),
  ];
  const deserts = [
    organicPatch([[1202, 586], [1246, 580], [1262, 622], [1248, 662], [1210, 660], [1196, 620]], 59, 2.0),
  ];

  // Permanent reference roads & strait crossings aligned cleanly with STRETCHES.
  const roads = [
    // Great Trade Road: Jaggonath -> Briand -> Daes -> Kale
    { kind: "highway", minZoom: 1, points: [[392, 806], [430, 776], [428, 744], [418, 714], [412, 688], [400, 650], [390, 622], [386, 594]] },
    // Western Mountain Road: Ganji -> Dividers -> Jaggonath & Merentha spur
    { kind: "road", minZoom: 1, points: [[66, 744], [92, 770], [130, 800], [172, 812], [232, 834], [296, 826], [392, 806]] },
    { kind: "road", minZoom: 1, points: [[230, 748], [250, 776], [300, 806], [392, 806]] },
    // Northern approach: Mordreth -> Forest Camp -> Forbidden Forest
    { kind: "road", minZoom: 1, points: [[404, 438], [428, 414], [430, 384], [418, 356]] },
    // Lethe Valley & East Coast Road: Sheva -> Raksha Valley -> Sattin -> Faraday
    { kind: "road", minZoom: 1, points: [[566, 262], [620, 262], [680, 322], [742, 342], [796, 372], [840, 408], [876, 418], [904, 426], [950, 416], [1030, 412], [1110, 380], [1200, 384], [1252, 374], [1282, 366]] },
    // East bank track: Jaggonath -> Lasta -> Seth
    { kind: "track", minZoom: 1.5, points: [[392, 806], [440, 822], [478, 808], [502, 780], [514, 706], [506, 640], [494, 590]] },
    // Serpent Straits shipping crossings
    { kind: "sealane", minZoom: 1.35, points: [[386, 594], [376, 556], [362, 536], [348, 512], [372, 484], [396, 466], [404, 438]] },
    { kind: "sealane", minZoom: 1.35, points: [[904, 426], [912, 464], [908, 506], [904, 526], [892, 552]] },
  ];

  return { coast: [northCoast, southCoast, morgotIsland], rivers, ridges, hills, forests, marshes, deserts, roads };
}

// First-class toggleable world overlays (Earth-Fae currents, The Canopy, Tectonic Rifts)
// adapted automatically by AtlasOverlays across Parchment, Relief, and Ink.
function buildOverlays(say) {
  // 1. Earth-Fae Currents: 9 main converging streams from land-fae.js (simplified cleanly & clipped to frame)
  //    plus 4 broken dashed streams east of the Canopy pulling toward the House of Storms.
  const mainCurrents = F.lines.slice(0, 8).map((line, idx) => {
    const clipped = line.filter(([x, y]) => x >= 18 && x <= 1382 && y >= 18 && y <= 944);
    const simp = M.simplify(clipped, 2.2).map((p) => p.map(round));
    return {
      points: simp,
      width: 1.55,
      smooth: true,
      opacity: 0.64,
      ...(idx === 0 ? { label: say("ov-earth-fae-label") } : {}),
    };
  }).filter((l) => l.points.length >= 2);

  const brokenCurrents = F.FAULTS.map((line) => ({
    points: line.map((p) => p.map(round)),
    width: 1.35,
    smooth: true,
    dash: [5.5, 4.5],
    opacity: 0.56,
  }));

  // 2. The Canopy: living wall of fae enclosing the rakhlands from land-canopy.js ROUND.
  //    Rotate the closed perimeter wall so its midpoint label lands cleanly along the northern
  //    sea-curtain at (~1055, 511), clear of Sattin, the sea lane, and the Rakhlands title.
  const canopyPoly = C.ROUND.map((p) => p.map(round));
  const canopyWall = [...canopyPoly.slice(15), ...canopyPoly.slice(0, 15)];

  // 3. Tectonic Rifts: three geological faults converging beneath the House of Storms in Lema
  //    (Black Sun Rising, Chs. 30, 34, and 43).
  const TECTONIC_RIFTS = [
    [[1186, 902], [1174, 864], [1194, 824], [1180, 784], [1206, 740], [1192, 696], [1204, 664], [1192, 634]],
    [[884, 646], [936, 662], [984, 648], [1046, 672], [1096, 664], [1150, 670], [1192, 634]],
    [[1262, 640], [1246, 626], [1230, 638], [1208, 626], [1192, 634]],
  ];
  const riftLines = TECTONIC_RIFTS.map((line, idx) => ({
    points: line.map((p) => p.map(round)),
    width: 2.0,
    opacity: 0.84,
    ...(idx === 1 ? { label: say("ov-rifts-label") } : {}),
  }));

  return [
    {
      id: "earth-fae",
      label: say("ov-earth-fae-label"),
      note: say("ov-earth-fae-note"),
      defaultOn: false,
      kind: "current",
      color: "#2b6782",
      lines: [...mainCurrents, ...brokenCurrents],
    },
    {
      id: "canopy",
      label: say("ov-canopy-label"),
      note: say("ov-canopy-note"),
      defaultOn: false,
      kind: "barrier",
      color: "#685d8a",
      polygons: [
        {
          points: canopyPoly,
          fill: "#685d8a",
          stroke: "#685d8a",
          width: 1.0,
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          points: canopyWall,
          closed: true,
          smooth: true,
          width: 2.0,
          dash: [7, 3.5],
          opacity: 0.82,
          label: say("ov-canopy-label"),
        },
      ],
    },
    {
      id: "tectonic-rifts",
      label: say("ov-rifts-label"),
      note: say("ov-rifts-note"),
      defaultOn: false,
      kind: "fault",
      color: "#9c3224",
      lines: riftLines,
    },
  ];
}

function buildLand(outBase) {
  const dir = resolveTargetDir(outBase);
  const g = loadColdfireGroup();
  const sheet = g.sheets[ID];
  const { say } = sheetWords(g, ID);
  const here = new Set(sheet.scope.place_ids);
  const scoped = scopeFilter(g.geography.places, sheet.scope.place_ids);
  const nameOf = new Map(scoped.map((p) => [p.id, p.name]));

  const strayed = [
    ...scoped.filter((p) => !SPOT[p.id]).map((p) => p.id),
    ...Object.keys(SPOT).filter((id) => !here.has(id)),
  ];
  if (strayed.length) throw Error(`${ID}: the view and the plate differ on ${strayed.join(", ")}`);

  // Journeys, tours, and route network passages.
  const walk = Y.network(spot);
  const legs = new Map();
  const tours = sheetTours(g, ID);
  const tunnelBreak = g.byId.itineraries.get("crown-of-shadows/damien-vryce").visits.at(-1).note;
  const volumeBreak = `${tours.find((t) => t.id === "west-first").note.split(". ")[0]}.`;

  const home = (id) => {
    if (BESIDE[id]) return BESIDE[id];
    for (let p = g.byId.places.get(id); p; p = g.byId.places.get(p.within_id)) {
      if (here.has(p.id)) return p.id;
    }
    return null;
  };

  const route = (index, name, tint, visits, more) => {
    visits.slice(1).forEach((v, i) => {
      const a = visits[i].at;
      const b = v.at;
      const key = `${a}>${b}`;
      if (a !== b && !legs.has(key)) {
        if (a === "tunnel-under-tarrants-keep" && b === "black-ridge-pass") {
          legs.set(key, { from: nameOf.get(a), to: nameOf.get(b), directed: true, break: tunnelBreak });
        } else {
          const step = walk(a, b);
          legs.set(
            key,
            step.crossStrait
              ? { from: nameOf.get(a), to: nameOf.get(b), directed: true, break: say("break-straits") }
              : { from: nameOf.get(a), to: nameOf.get(b), directed: true, ...step },
          );
        }
      }
    });
    return {
      name,
      ...(tint && { tint }),
      ...(more.major && { major: true }),
      ...(more.time && { time: more.time }),
      note: more.note,
      stops: visits.map((v) => nameOf.get(v.at)),
      refs: [...new Set(visits.flatMap((v) => index.refs(v.refs)))],
      visits: visits.map((v) => ({
        id: v.id.replaceAll("_", "-"),
        place: nameOf.get(v.at),
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: index.refs(v.refs),
        ...(v.links && { links: v.links }),
      })),
    };
  };

  // Avoid detouring short strait crossings out to the mid-strait centroid and back.
  const direct = (list) =>
    list.map((v, i) => {
      if (v.at !== "serpent-straits") return v;
      const prev = list[i - 1]?.at;
      const next = list[i + 1]?.at;
      if (prev === "kale" && next === "morgot") return { ...v, at: "morgot" };
      if (prev === "morgot" && next === "mordreth") return { ...v, at: "mordreth" };
      if (prev === "sattin" && next === "rakhland-shore") return { ...v, at: "canopy" };
      return v;
    });

  const booksMeta = [];
  const books = sheetBooks(g, ID).map((volume) => {
    const index = buildSourceIndex(g);
    const soloByItId = new Map();
    const soloRoutes = volume.routes.map((r) => {
      const visits = direct(
        g.byId.itineraries.get(r.id).visits.flatMap((v) => {
          const at = home(v.place_id);
          return at ? [{ ...v, at }] : [];
        }),
      );
      const built = route(index, r.name, TINT[r.key], visits, r);
      soloByItId.set(r.id, built);
      return built;
    });
    const routes = [
      ...soloRoutes,
      ...tours
        .filter((t) => t.work_id === volume.work_id)
        .map((t) =>
          route(
            index,
            t.name,
            TINT[t.id],
            direct(
              t.stops.map((s) => {
                const e = g.byId.events.get(s.event_id);
                return {
                  ...e,
                  id: s.id,
                  label: e.name,
                  ...(s.note && { note: s.note }),
                  ...(s.refs && { refs: s.refs }),
                  ...(s.locator && { locator: s.locator }),
                  at: STOP[s.id] || home(e.place_id),
                };
              }),
            ),
            t,
          ),
        ),
    ];
    booksMeta.push({ soloByItId });
    return {
      title: volume.title,
      unit: volume.unit,
      series: volume.series,
      limits: volume.limits,
      sources: index.list,
      routes,
    };
  });

  // Break merged multi-volume character routes whenever a character resumes in a different place across volumes.
  const lastStop = new Map();
  for (const b of books) {
    for (const r of b.routes) {
      const first = r.stops[0];
      const last = r.stops.at(-1);
      const prev = lastStop.get(r.name);
      if (prev && first && prev !== first) {
        const pair = `${prev}>${first}`;
        if (!legs.has(pair)) legs.set(pair, { from: prev, to: first, directed: true, break: volumeBreak });
      }
      if (last) lastStop.set(r.name, last);
    }
  }

  const passages = [...legs.values()];
  const visited = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));

  // Native cartographic place hierarchy: primary resting settlements (major: true) + zoom details + feature titles.
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const tell = (text, spec) => {
    if (titles[text]) throw Error(`${ID}: "${text}" would stand twice`);
    titles[text] = spec;
  };

  const FEATURE_TITLES = {
    "serpent-straits": { at: [576, 512], kind: "sea", size: 19, wrap: 11 },
    "worldsend-mountains": { at: [706, 742], kind: "range", size: 16, angle: -86 },
    rakhlands: { at: [1004, 718], kind: "polity", size: 21 },
    "black-ridge": { at: [834, 88], kind: "range", size: 17 },
    "stekkis-river": { at: [518, 864], kind: "river", size: 15, along: beside(G.RIVERS.stekkis.slice(0, 5), 14) },
    "river-lethe": { at: [724, 326], kind: "river", size: 15, along: K.smooth([[666, 308], [724, 326], [788, 358]], 6).map((p) => p.map(round)) },
    "achron-river": { at: [828, 788], kind: "river", size: 15, along: K.smooth([[822, 834], [832, 788], [824, 740]], 6).map((p) => p.map(round)) },
    "forbidden-forest": { at: [322, 358], kind: "forest", size: 17.5 },
  };

  for (const { id, name } of scoped) {
    const [x, y, dx, dy, zoom] = SPOT[id];
    if (id === "canopy") {
      // Keep "The Canopy" strictly inside the toggleable canopy overlay rather than baked onto
      // the base map, while retaining its estimated route-stop coordinate & place_id binding.
      estimates[name] = { at: [x, y], minZoom: 16 };
    } else if (FEATURE_STOPS.has(id)) {
      estimates[name] = [x, y];
      tell(name, FEATURE_TITLES[id]);
    } else if (!visited.has(name) && zoom) {
      details[name] = { at: [x, y], minZoom: zoom, kind: DETAIL_KIND[id] || "landmark", offset: [dx, dy] };
    } else if (zoom) {
      settlements[name] = { at: [x, y], offset: [dx, dy], kind: SETTLEMENT_KIND[id] || "town", minZoom: zoom };
    } else {
      settlements[name] = { at: [x, y], offset: [dx, dy], major: true, kind: SETTLEMENT_KIND[id] || "city" };
    }
  }

  // Archival museum title plaque in the bare NE plateau (matching urth & dracula-map standard-3 frame).
  const [tx, ty, tw, th] = TITLE_BOX;
  const cx = round(tx + tw / 2);
  tell(sheet.name, { at: [cx, ty + 34], size: 22.5, kind: "polity" });
  tell(`${sheet.title}, by ${sheet.author.replaceAll(" ", "\u00a0")}`, { at: [cx, ty + 66], size: 14.5, kind: "plain", wrap: 24 });
  tell(say("estimated-note"), { at: [cx, ty + 104], size: 12.8, kind: "plain" });
  const plaque = M.plaque(tx, ty, tw, th, { kind: "plate" });

  const land = buildLandGeometry();
  const overlays = buildOverlays(say);

  const index = buildSourceIndex(g, sheet.sources);
  const box = (r) => {
    const pts = [...new Set(r.place_ids.map(home).filter(Boolean))].map(spot);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.max(16, Math.min(...xs) - 70);
    const y0 = Math.max(16, Math.min(...ys) - 80);
    return [round(x0), round(y0), round(Math.min(1384, Math.max(...xs) + 70) - x0), round(Math.min(944, Math.max(...ys) + 40) - y0)];
  };

  // Canonical containment among plotted stops derived directly from sources/coldfire/geography.json.
  const stopNames = new Set([...Object.keys(settlements), ...Object.keys(estimates)]);
  const within = {};
  for (const p of scoped) {
    if (p.within_id && nameOf.has(p.within_id)) {
      const child = p.name;
      const parent = nameOf.get(p.within_id);
      if (stopNames.has(child) && stopNames.has(parent) && child !== parent) {
        within[child] = parent;
      }
    }
  }

  const geography = {
    chart: "land",
    climate: "north",
    allEstimated: true,
    symbolScale: 0.68,
    forestDensity: 0.78,
    compass: COMPASS_AT,
    note: sheet.note,
    sources: index.list,
    structures: plaque.structures
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    overlays,
  };

  const places = {
    settlements,
    estimates,
    details,
    titles,
    ...(Object.keys(within).length ? { within } : {}),
    regions: Object.fromEntries(scopeFilter(g.geography.regions, sheet.scope.region_ids).map((r) => [r.name, box(r)])),
  };

  tagSheet(g, ID, { geography, places, books });

  // Attach dynamic character_groups per volume after tagSheet so solo itineraries stay cleanly tagged.
  for (let i = 0; i < books.length; i++) {
    const { soloByItId } = booksMeta[i];
    for (const cg of sheet.character_groups || []) {
      const matched = cg.itinerary_ids.map((id) => soloByItId.get(id)).filter(Boolean);
      if (!matched.length) continue;
      const lead = matched[0];
      books[i].routes.push({
        name: cg.label,
        ...(GROUP_TINT[cg.id] || lead.tint ? { tint: GROUP_TINT[cg.id] || lead.tint } : {}),
        ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
        note: cg.note,
        stops: lead.stops,
        refs: [...new Set(matched.flatMap((m) => m.refs))],
        members: [...new Set(matched.map((m) => m.name))],
      });
    }
  }

  const files = books.map((_, i) => `coldfire-0${i + 1}.json`);
  const map = {
    version: 1,
    standard: 3,
    id: ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    tier: sheet.tier || "atlas",
    ...(sheet.kind && { kind: sheet.kind }),
    ...(sheet.former && { former: sheet.former }),
    layout: "dense",
    ...(sheet.companion !== ID && { companion: sheet.companion }),
    ...(sheet.lead && { lead: true }),
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: files,
  };

  fs.mkdirSync(dir, { recursive: true });
  for (const [file, doc] of Object.entries({
    "map.json": map,
    "geography.json": geography,
    "land.json": land,
    "places.json": places,
    "passages.json": passages,
    ...Object.fromEntries(files.map((f, i) => [f, books[i]])),
  })) {
    writeText(path.join(dir, file), doc);
  }
  const keepFiles = new Set(["map.json", "geography.json", "land.json", "places.json", "passages.json", ...files]);
  for (const f of fs.readdirSync(dir)) {
    if (/\.json$/.test(f) && !keepFiles.has(f)) fs.rmSync(path.join(dir, f));
  }
  writeStage(dir, "live");
  return { dir, spec: path.join(dir, "map.json"), ...weigh(path.join(dir, "map.json")) };
}

module.exports = { buildLand, SPOT };

if (require.main === module) {
  const arg = process.argv[2] === "--out" ? process.argv[3] : process.argv[2];
  const { bytes, limit } = buildLand(arg);
  console.log(`${ID}: ${(bytes / 1024).toFixed(1)} of ${limit / 1024} KiB`);
}
