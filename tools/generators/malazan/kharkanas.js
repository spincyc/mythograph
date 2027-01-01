// Canonical standard-3 Tier 2 Elder-epoch reference realm map (`kharkanas`):
// Kurald Galain & Ancient Tiste Lands (Forge of Darkness & Fall of Light).
// Strictly reference-only resting plate (< 48 KiB SVG, zero baked character paths,
// zero story captions, zero route owners) with rich HD shaded relief terrain,
// authentic east-west southern Sea of Vitr coastline, refined Kharkanas citadel precinct,
// progressive multi-zoom LOD, 2 toggleable world-phenomena overlays (defaultOn: false),
// road-exact passages, unbroken solo character itineraries mapped via climbTo(),
// and canonical character_groups.
// All literary facts, places, visits, entities, and captions load strictly from
// sources/malazan/ via ./common (tools/kit/source.js).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const base = require("../../../atlas/render/base");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  getGroup,
  showEstimates,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  outBase,
  curly,
  shortLabel,
  shortNote,
  climbTo,
} = require("./common");

const { round, dist, smooth, ring } = K;
const SHEET_ID = "kharkanas";
const MAX_PLATE_BYTES = 48 * 1024;

// ── 1. Geometry Helpers & Strict Topology Guards ───────────────────────────

function cross2(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segHit(a, b, c, d) {
  const d1 = cross2(c, d, a);
  const d2 = cross2(c, d, b);
  const d3 = cross2(a, b, c);
  const d4 = cross2(a, b, d);
  if (!(((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))) return null;
  const denom = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / denom;
  return [round(a[0] + t * (b[0] - a[0])), round(a[1] + t * (b[1] - a[1]))];
}

function insidePoly(p, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function lineDist(p, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
    const d = Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
    if (d < best) best = d;
  }
  return best;
}

function assertNoPolylineCrossings(listA, listB, nameA, nameB) {
  for (let ai = 0; ai < listA.length; ai++) {
    const a = listA[ai];
    for (let bi = 0; bi < listB.length; bi++) {
      const b = listB[bi];
      for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < b.length - 1; j++) {
          const hit = segHit(a[i], a[i + 1], b[j], b[j + 1]);
          if (hit) {
            throw Error(`${SHEET_ID}: ${nameA}[${ai}] crosses ${nameB}[${bi}] at ${JSON.stringify(hit)}`);
          }
        }
      }
    }
  }
}

function organicPatch(ctrl, seed, rough = 0.65, tol = 1.6) {
  return M.simplify(T.coastline(ctrl, { seed, rough, torn: 0 }), tol).map((p) => p.map(round));
}

// Locate the exact east-west southern shoreline of the Sea of Vitr at xTarget (water strictly NORTH, dry land SOUTH)
function findVitrSouthShoreAtX(coastPoly, xTarget, insetSouth = 12) {
  let bestY = null;
  for (let i = 0; i < coastPoly.length; i++) {
    const a = coastPoly[i];
    const b = coastPoly[(i + 1) % coastPoly.length];
    if ((a[0] <= xTarget && b[0] >= xTarget) || (b[0] <= xTarget && a[0] >= xTarget)) {
      if (Math.abs(b[0] - a[0]) < 1e-6) continue;
      const t = (xTarget - a[0]) / (b[0] - a[0]);
      const y = a[1] + (b[1] - a[1]) * t;
      if (y > 80 && y < 340 && (bestY === null || y > bestY)) bestY = y;
    }
  }
  if (bestY === null) throw Error(`${SHEET_ID}: could not locate east-west Sea of Vitr south shore at x=${xTarget}`);
  return [xTarget, round(bestY + insetSouth)];
}

// Clean consistent Title Case for canonical map toponyms (preserves exact words & case-folded match to sources)
const SMALL_WORDS = new Set(["of", "the", "at", "in", "on", "to", "and", "by", "for", "from"]);
function titleCasePlace(raw) {
  const words = curly(raw).split(" ");
  return words
    .map((w, idx) => {
      const low = w.toLowerCase();
      if (idx > 0 && SMALL_WORDS.has(low)) return low;
      return w.replace(/^([a-z])/, (_, ch) => ch.toUpperCase());
    })
    .join(" ");
}

// ── 2. Sculpted Coastline & Meandering Rivers ──────────────────────────────

// Sea of Vitr forms a wide northern gulf across the NE quadrant with an authentic EAST-WEST southern shoreline
// (water strictly NORTH, land strictly SOUTH!) and a soft rounded cove at the eastern river mouth.
const MAINLAND_CTRL = [
  [-40, -40], [928, -40],
  [934, 22], [924, 62], [948, 96], [944, 128], [976, 156], [1008, 174],
  // Authentic east-west southern shoreline of the Sea of Vitr (x = 1008..1445)
  [1054, 182], [1096, 196], [1142, 194], [1186, 198], [1234, 194],
  [1278, 202], [1322, 196], [1360, 210], [1394, 198], [1426, 202], [1445, 208],
  [1445, 1005], [-40, 1005],
];

const MAINLAND_POLY = M.simplify(
  T.coastline(MAINLAND_CTRL, { seed: 19, rough: 0.72, torn: 3 }),
  2.0,
).map((p) => p.map(round));

// Pin The South Shore of the Vitr squarely on the east-west southern coastline facing NORTH into the Sea of Vitr
const VITR_SHORE_AT = findVitrSouthShoreAtX(MAINLAND_POLY, 1152, 13);

// Dorssan Ryl flows NW -> SE with gentle bends east of Great House of Enes, Andarist's Estate, Hust Forge, and Kharkanas
const DORSSAN_RYL_CTRL = [
  [652, -24], [662, 30], [646, 80], [668, 128], [662, 176], [686, 222],
  [704, 266], [724, 304], [740, 342], [746, 382], [752, 420], [766, 456],
  [776, 488], [796, 518], [812, 556], [842, 582], [866, 610], [898, 636],
  [922, 658], [966, 680], [1014, 704], [1072, 718], [1128, 738],
  [1198, 750], [1286, 756], [1424, 754],
];

// Herelech River with natural wide meanders down through the central & southern marches
const HERELECH_CTRL = [
  [418, 152], [434, 198], [432, 222], [446, 272], [456, 334], [464, 400],
  [478, 466], [466, 534], [500, 598], [526, 666], [516, 736], [550, 804],
  [572, 874], [558, 936], [584, 985],
];

// ── 3. Canonical Place Coordinates & Multi-Zoom LOD Hierarchy ──────────────
// Resting 1x:
//   - Sovereign Capital: KHARKANAS (commanding 20u tracked all-caps title + engraved citadel precinct & capital bastion)
//   - 17 resting holds, cities, estates, camps & thresholds (ALL major: true -> crisp 14.8u 1x legibility!)
// Zoom 1.6x–2.8x: estates, monasteries, Legion camps, Citadel halls, and crisp dark-ink zoom details.

const SETTLEMENT_LAYOUT = {
  // Major Noble Holds & Great Cities (major: true -> 14.8u)
  "dracons-hold": { at: [692, 268], offset: [14, -4], major: true, kind: "fortress" },
  "tulla-hold": { at: [598, 522], offset: [-14, 4], major: true, kind: "fortress" },
  "neret-sorr": { at: [1184, 468], offset: [14, 4], major: true, kind: "city" },
  "abara-delack": { at: [462, 396], offset: [14, 4], major: true, kind: "city" },
  "riven-keep": { at: [436, 258], offset: [-14, 4], major: true, kind: "fortress" },
  "sedis-hold": { at: [548, 122], offset: [0, -16], major: true, kind: "fortress" },
  "omtose-phellack-4": { at: [152, 356], offset: [14, 3], major: true, kind: "ruin" },

  // Secondary Resting Estates, Forges, Monasteries, Camps, Towers & Coastal Shore (ALL major: true -> crisp 14.8u!)
  "andarists-estate": { at: [756, 462], offset: [-14, 4], major: true, kind: "fortress" },
  "hust-forge": { at: [802, 560], offset: [-14, 4], major: true, kind: "fortress" },
  "yedan-2": { at: [988, 536], offset: [14, 4], major: true, kind: "temple" },
  "valley-of-tarns": { at: [1068, 628], offset: [14, 8], major: true, kind: "battlefield" },
  "hust-encampment": { at: [754, 798], offset: [14, 4], major: true, kind: "camp" },
  "bareth-solitude": { at: [348, 466], offset: [0, 18], major: true, kind: "pass" },
  "hauts-tower": { at: [198, 204], offset: [-14, 4], major: true, kind: "fortress" },
  "hoods-camp": { at: [196, 690], offset: [14, 4], major: true, kind: "camp" },
  "winter-fort-of-the-wardens": { at: [1062, 308], offset: [-14, -6], major: true, kind: "fortress" },
  "south-shore-of-the-vitr": { at: VITR_SHORE_AT, offset: [12, 14], major: true, kind: "port" },

  // Progressive multi-zoom LOD stops (minZoom: 1.6..2.6, cleanly separated on BOTH desktop & phone!)
  "palace-in-kharkanas": { at: [918, 616], offset: [12, -8], minZoom: 1.8, kind: "fortress" },
  "hall-of-the-terondai": { at: [934, 624], offset: [12, -6], minZoom: 2.6, kind: "temple" },
  "yannis-monastery": { at: [1062, 504], offset: [10, -8], minZoom: 1.8, kind: "temple" },
  "vanut-hold": { at: [854, 602], offset: [-10, -8], minZoom: 1.8, kind: "fortress" },
  // Cleanly on the WEST bank of Dorssan Ryl (x=714 vs river x=740) with wide open parchment left on BOTH desktop & phone!
  "great-house-of-enes": { at: [714, 338], offset: [-12, 4], minZoom: 1.8, kind: "fortress" },
  "azathanai-village": { at: [252, 418], offset: [10, -10], minZoom: 1.6, kind: "city" },
  "drukorlas-estate": { at: [494, 424], offset: [10, 6], minZoom: 1.9, kind: "fortress" },
  "estate-of-hish-tulla": { at: [684, 520], offset: [0, -14], minZoom: 1.9, kind: "fortress" },
  "calats-seasonal-headquarters": { at: [1104, 260], offset: [-12, 8], minZoom: 1.8, kind: "fortress" },
  "legion-camp": { at: [1216, 502], offset: [10, 6], minZoom: 1.8, kind: "camp" },
  "hust-legion-encampment": { at: [760, 742], offset: [-10, 4], minZoom: 1.8, kind: "camp" },
  "kagamandras-family-estate": { at: [994, 344], offset: [10, 4], minZoom: 2.0, kind: "fortress" },
  "deniers-camp": { at: [798, 416], offset: [10, 4], minZoom: 2.0, kind: "camp" },
  "varandass-tower": { at: [218, 314], offset: [10, 4], minZoom: 2.0, kind: "fortress" },
  "manaleth-keep": { at: [952, 510], offset: [10, 4], minZoom: 2.0, kind: "fortress" },
};

// Sovereign Capital + Geographic feature stops (rendered with authoritative/terrain typography, zero duplicate dots!)
const KHARKANAS_AT = [902, 646];
const FEATURE_STOPS = {
  kharkanas: { at: KHARKANAS_AT, title: { at: [818, 654], size: 20, kind: "polity" } },
  "deniers-forest": { at: [876, 376], title: { at: [876, 376], size: 15.2, kind: "forest" } },
  "youth-forest": { at: [896, 444], title: { at: [896, 444], size: 15.2, kind: "forest" } },
  "old-forest": { at: [722, 616], title: { at: [676, 634], size: 15.2, kind: "forest" } },
  "glimmer-fate": { at: [960, 250], title: { at: [960, 250], size: 16.5, kind: "plain" } },
  "forulkan-border": { at: [786, 908], title: { at: [786, 908], size: 16.5, kind: "region" } },
};

// Crisp dark-ink zoom-gated canonical details (all kind: "fort"/"town" -> 10.2u upright dark ink, zero collisions!)
const DETAIL_LAYOUT = {
  "hall-of-portraits": { at: [884, 614], minZoom: 2.8, kind: "town", offset: [-8, -4] },
  "suruth-common": { at: [902, 696], minZoom: 2.0, kind: "town", offset: [8, 3] },
  "pearl-bright-tower-korya-sees": { at: [112, 514], minZoom: 1.9, kind: "fort", offset: [8, 3] },
  "hust-mines": { at: [806, 692], minZoom: 1.9, kind: "town", offset: [8, 3] },
  // Toras Keep & House Durav widely separated with clean air from Herelech River, roads, and Andarist's Estate!
  "toras-keep": { at: [538, 456], minZoom: 2.0, kind: "fort", offset: [8, 3] },
  "misharn-plain": { at: [1038, 796], minZoom: 2.0, kind: "town", offset: [8, 3] },
  "home-of-house-durav": { at: [634, 468], minZoom: 2.1, kind: "fort", offset: [8, 3] },
  // Positioned cleanly NW of Omtose Phellack, well clear of both river & vertical track on phone zoom!
  "azath-house-3": { at: [86, 314], minZoom: 2.0, kind: "fort", offset: [8, 3], captionKey: "det-azath" },
  "fallen-tower": { at: [232, 722], minZoom: 2.0, kind: "fort", offset: [8, 3], captionKey: "det-fallen" },
};

// Extra parent containment for sub-locations without a direct within_id chain to a plotted place
const ALIAS_PARENT = {
  "abandoned-city-of-the-jaghut": "omtose-phellack-4",
  "lands-of-house-dracons": "dracons-hold",
  "great-house-at-hust-forge": "hust-forge",
  "sea-of-vitr": "south-shore-of-the-vitr",
  "high-bank-above-the-vitr": "south-shore-of-the-vitr",
  "shore-at-the-honing-boulder": "south-shore-of-the-vitr",
  "legion-camp-3": "legion-camp",
  "ground-at-the-stand-at-the-mines": "hust-legion-encampment",
  "campsite-below-tulla": "tulla-hold",
  "fork-below-tulla-hold": "tulla-hold",
  "village-below-riven-keep": "riven-keep",
  "flat-ground-on-the-approach-to-riven": "riven-keep",
  "basins-before-riven-keep": "riven-keep",
  "cobbled-track-to-riven-keep": "riven-keep",
  "keep-kellaras-hesitates-to-leave": "estate-of-hish-tulla",
};

// Title plaque & compass balanced symmetrically across lower SW & SE ground
const TITLE_BOX = [112, 796, 316, 128];
const COMPASS_AT = [1288, 844];

// ── 4. Sculpted Kurald Galain Terrain, Organic Woodlands & Kharkanas Precinct ─

function buildKharkanasPrecinct() {
  // Subtle, understated engraved masonry precinct around the Citadel bluff & riverfront
  // (low-opacity diagonal-hatched district quarters + crisp focal capital medallion right at [902, 646])
  // Harmonizes effortlessly with Parchment, Relief, and Ink without oversized opaque slabs or road clashes!
  const blocks = [
    { kind: "district", hatch: "cross", minZoom: 1, points: [[908, 610], [924, 608], [926, 621], [910, 622]] },
    { kind: "district", hatch: "diagonal", minZoom: 1, points: [[926, 615], [938, 620], [935, 631], [924, 627]] },
    { kind: "district", hatch: "diagonal", minZoom: 1, points: [[894, 616], [906, 614], [908, 625], [896, 626]] },
    { kind: "district", hatch: "cross", minZoom: 1, points: [[896, 653], [912, 654], [913, 664], [897, 663]] },
  ];

  // Crisp engraved focal capital bastion medallion right at KHARKANAS_AT [902, 646]
  // (double star-ring plinth + gilt citadel heart so Kharkanas stands as an unmistakable sovereign focal anchor!)
  const [kx, ky] = KHARKANAS_AT;
  const starPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 2 === 0 ? 9.6 : 6.8;
    starPts.push([round(kx + Math.cos(a) * r), round(ky + Math.sin(a) * r)]);
  }
  const capitalStructures = [
    { kind: "facet", tint: "#f5ebd2", points: starPts },
    { kind: "facet", tint: "#b07d34", points: ring(kx, ky, 5.4, 5.4, 12).map((p) => p.map(round)) },
    { kind: "facet", tint: "#2f251c", points: ring(kx, ky, 2.4, 2.4, 10).map((p) => p.map(round)) },
  ];

  return { blocks, capitalStructures };
}

function buildLand() {
  const coast = [MAINLAND_POLY];

  // Four dramatically varied, organic irregular glacial lake silhouettes inside the Valley of Tarns cirque
  // (elongated pinched finger tarn, jagged northern cirque tarn, bilobed crescent tarn, and meltwater outlet basin)
  const tarnCtrls = [
    // 1. Great Western Finger Tarn (elongated curved fjord-basin with indented bay)
    [
      [996, 580], [1008, 570], [1022, 574], [1036, 566], [1050, 572], [1052, 581],
      [1040, 586], [1030, 582], [1018, 591], [1004, 592], [994, 586],
    ],
    // 2. High Northern Cirque Tarn (small angular alpine basin tucked north)
    [
      [1060, 554], [1072, 548], [1086, 552], [1090, 560], [1078, 564], [1066, 560], [1056, 562],
    ],
    // 3. Eastern Bilobed Crescent Tarn (indented promontory on west shore)
    [
      [1086, 576], [1100, 568], [1116, 574], [1124, 584], [1116, 596],
      [1102, 598], [1094, 590], [1098, 584], [1084, 584],
    ],
    // 4. Lower Meltwater Outlet Tarn (lobed basin tapering south into the Valley of Tarns stream!)
    [
      [1044, 594], [1058, 588], [1074, 592], [1078, 600], [1068, 606],
      [1060, 612], [1052, 606], [1040, 602],
    ],
  ];
  const lakes = tarnCtrls.map((ctrl, idx) => organicPatch(ctrl, 31 + idx * 7, 0.42, 0.8));

  // Six non-crossing meandering rivers with natural highland headwaters (ZERO ruler-straight stretches, seamless confluences!)
  const dorssan = M.simplify(smooth(DORSSAN_RYL_CTRL, 12), 1.4).map((p) => p.map(round));
  const herelech = M.simplify(smooth(HERELECH_CTRL, 12), 1.4).map((p) => p.map(round));

  // Snap tributary confluence cleanly onto the exact smoothed Herelech River centerline (zero white gap in Parchment/Ink!)
  const herelechAtY = (yWant) => {
    for (let i = 1; i < herelech.length; i++) {
      const a = herelech[i - 1], b = herelech[i];
      if ((a[1] <= yWant && b[1] >= yWant) || (b[1] <= yWant && a[1] >= yWant)) {
        const t = Math.abs(b[1] - a[1]) > 1e-6 ? (yWant - a[1]) / (b[1] - a[1]) : 0;
        return [round(a[0] + (b[0] - a[0]) * t), round(yWant)];
      }
    }
    return [436, round(yWant)];
  };
  const tribJoin = herelechAtY(224);

  const rawOtherRivers = [
    // 2. Western Herelech tributary — natural meandering S-curve north of Riven Keep joining Herelech seamlessly!
    [[318, 184], [344, 202], [374, 198], [402, 214], [422, 214], [round(tribJoin[0] + 1), tribJoin[1]]],
    // 3. Western Jaghut river — curves cleanly NORTH-WEST of Omtose Phellack label before heading SW (zero letter crossing!)
    [[274, 144], [254, 178], [262, 218], [234, 256], [194, 286], [166, 304], [152, 328], [152, 356], [108, 390], [54, 408], [-24, 444]],
    // 4. Eastern Vitr river (organic meanders from eastern piedmont hills seamlessly into the rounded Sea of Vitr cove!)
    [[1134, 398], [1174, 372], [1226, 354], [1262, 316], [1308, 282], [1338, 240], [1362, 198]],
    // 5. Valley of Tarns glacial outlet (issues cleanly from southern tip of lower outlet tarn -> Dorssan Ryl)
    [[1060, 611], [1054, 650], [1040, 688], [1018, 704]],
  ];
  const rivers = [
    dorssan,
    herelech,
    ...rawOtherRivers.map((r) => M.simplify(smooth(r, 12), 1.4).map((p) => p.map(round))),
  ];
  // Guarantee exact confluence endpoint on Herelech centerline after simplification
  rivers[2][rivers[2].length - 1] = [round(tribJoin[0] + 1), tribJoin[1]];

  // Compute Herelech River label curve offset cleanly 20u parallel to the WEST bank of the smoothed river centerline!
  const herelechLabelAlong = [560, 586, 612, 638, 664].map((y) => {
    const p = herelechAtY(y);
    const p0 = herelechAtY(y - 12);
    const p1 = herelechAtY(y + 12);
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy) || 1;
    // West-southwest normal (-dy/len, +dx/len) shifts baseline 20u west so ascenders stay ~9u clear of blue river ink!
    return [round(p[0] - (dy / len) * 20), round(p[1] + (dx / len) * 20)];
  });

  // Alpine ridges driving HD Swiss shaded relief — broken cleanly at EVERY river valley, pass, and settlement label!
  const rawRidges = [
    // Arudine Hills (NW Jaghut glacial rim — feeds river[3] cleanly from southern slope!)
    [[58, 122], [148, 110], [238, 116], [316, 128]],
    [[94, 142], [184, 134], [242, 138]],
    // Northern Jheleck marches (broken cleanly around Herelech headwater, Sedis Pass, and Dorssan Ryl!)
    [[298, 176], [336, 170], [364, 178]],
    [[374, 144], [422, 134], [468, 146]],
    [[486, 152], [516, 148]],
    [[718, 134], [782, 130], [848, 148]],
    // Bareth Solitude eastern rim escarpment (well clear of Riven Keep & Bareth track!)
    [[268, 294], [326, 280], [374, 306], [392, 350], [356, 384]],
    // Granite Hills of House Dracons — SPLIT cleanly into Upper & Lower ridges to open the Dracons Pass (y=295..348)
    [[542, 196], [596, 192], [634, 224], [648, 272]],
    [[638, 366], [652, 396], [662, 414]],
    // Tulla Hills escarpment (cleanly south of Tulla Hold & Estate of Hish Tulla, west of Old Forest!)
    [[544, 578], [600, 582], [652, 594]],
    // Hust mining ridge (cleanly west of Hust Mines road & Hust Mines!)
    [[620, 656], [672, 684], [716, 720]],
    // Forulkan Border ridges — split cleanly around the central southern pass (x=748..804)
    [[624, 874], [684, 864], [734, 876]],
    [[818, 880], [886, 872], [948, 880]],
    // Valley of Tarns eastern gorges — pushed cleanly EAST of Valley of Tarns->Neret Sorr road and NORTH of Dorssan Ryl label!
    [[1160, 568], [1222, 566], [1262, 608], [1224, 658], [1182, 684]],
    // Northern Neret ridge — pushed cleanly EAST of Neret Sorr & Wardens->Neret Sorr road & south of river[4]!
    [[1236, 404], [1292, 416], [1346, 440]],
    // Western & Southwestern Jaghut highland spurs (grounding SW without touching ODHAN OF THE JAGHUT!)
    [[54, 286], [110, 268], [164, 276]],
    [[52, 634], [94, 612], [134, 616]],
    [[56, 744], [118, 732], [164, 748]],
  ];
  const ridges = rawRidges.map((r) => M.simplify(smooth(r, 14), 1.5).map((p) => p.map(round)));
  assertNoPolylineCrossings(rivers, ridges, "river", "ridge");

  // Rolling hills — split strictly clear of EVERY river, road, and label (ZERO hills crossing Herelech River!)
  const hills = [
    // Piedmont hills strictly EAST of Herelech River & road (x >= 496; western valley framed by Bareth rim!)
    [[496, 330], [538, 334], [574, 322]],
    [[968, 422], [1038, 414], [1104, 426]],
    // SW-central Jaghut steppe hills well EAST of The Encampment of Hood's Army label!
    [[392, 650], [434, 668], [472, 686]],
    // Gentle southern downs west of Herelech River (grounding SW margin clear of title plaque & river!)
    [[454, 764], [492, 778], [514, 796]],
    [[936, 700], [1002, 718], [1062, 740]],
    [[828, 224], [878, 232], [918, 222]],
    [[1078, 822], [1146, 814], [1202, 826]],
  ].map((h) => M.simplify(smooth(h, 12), 1.5).map((p) => p.map(round)));
  assertNoPolylineCrossings(rivers, hills, "river", "hill");

  // Irregular multi-lobed organic woodlands (deep natural bays/glades cradle Deniers' Forest & Youth Forest cleanly!)
  const forests = [
    // 1. Deniers' Forest — asymmetric multi-lobed canopy (starts cleanly east at x >= 834 so Great House of Enes has wide air!)
    organicPatch([
      [834, 358], [840, 324], [860, 312], [882, 326], [906, 310], [936, 322],
      [956, 346], [948, 370], [960, 394], [938, 404], [928, 386], [930, 358],
      [902, 352], [868, 356], [842, 356], [836, 376], [824, 372],
    ], 53, 0.45, 1.5),
    // 2. Youth Forest — separate irregular southern-eastern woodland cradling open glade [854..938, 430..455]
    organicPatch([
      [836, 448], [852, 460], [886, 458], [924, 458], [942, 444], [942, 424],
      [964, 422], [976, 446], [962, 468], [968, 486], [938, 494], [910, 484],
      [880, 494], [850, 482], [830, 466],
    ], 57, 0.45, 1.5),
    // 3. Old Forest — bilobed forked ancient wood with clean SW bay for Old Forest title
    organicPatch([
      [688, 594], [712, 578], [734, 588], [754, 582], [766, 604], [752, 622],
      [760, 642], [734, 650], [716, 634], [702, 622], [684, 616],
    ], 59, 0.52, 1.5),
    // 4. Suruth Common southern crescent wood (cleanly south of Kharkanas precinct!)
    organicPatch([
      [858, 692], [882, 682], [912, 688], [938, 686], [946, 704], [922, 716],
      [894, 708], [866, 716], [850, 704],
    ], 61, 0.52, 1.5),
    // 5. Dracons western highland copse (strictly north of Dracons Pass road!)
    organicPatch([
      [602, 250], [622, 236], [644, 246], [654, 268], [642, 288], [620, 282], [600, 290], [592, 268],
    ], 67, 0.52, 1.5),
    // 6. Eastern Tarns border wood — broad deeply indented woodland + natural outlier
    organicPatch([
      [1234, 638], [1264, 618], [1294, 632], [1328, 624], [1348, 656], [1330, 682],
      [1342, 712], [1312, 734], [1282, 718], [1258, 728], [1232, 704], [1246, 676], [1224, 662],
    ], 71, 0.58, 1.6),
    organicPatch([
      [1262, 566], [1284, 558], [1298, 576], [1282, 594], [1260, 586],
    ], 75, 0.5, 1.5),
    // 7. Abara western crescent grove (cleanly south of Drukorlas Estate & Toras Keep!)
    organicPatch([
      [486, 468], [512, 462], [534, 472], [542, 496], [520, 506], [504, 492], [482, 492],
    ], 73, 0.52, 1.5),
    // 8. NW Arudine meadow copse (cleanly clear of peaks, river, and Haut's Tower label!)
    organicPatch([
      [68, 222], [94, 212], [116, 222], [120, 242], [98, 252], [78, 242], [62, 240],
    ], 77, 0.52, 1.5),
  ];

  // Verify open parchment glades around Deniers' Forest and Youth Forest titles (zero trees over letters!)
  const gladeChecks = [
    ["Deniers' Forest", [840, 376], [876, 376], [918, 376]],
    ["Youth Forest", [862, 444], [896, 444], [930, 444]],
  ];
  for (const [label, ...pts] of gladeChecks) {
    for (const pt of pts) {
      for (let fi = 0; fi < forests.length; fi++) {
        if (insidePoly(pt, forests[fi])) {
          throw Error(`${SHEET_ID}: ${label} clearing point ${JSON.stringify(pt)} falls inside forest[${fi}]`);
        }
      }
    }
  }

  // Organic arid limestone wastes (Bareth Solitude & Glimmer Fate cleanly SOUTH of the Sea of Vitr south shore!)
  const deserts = [
    organicPatch([
      [292, 330], [332, 318], [348, 356], [404, 374], [420, 412],
      [388, 446], [412, 500], [382, 548], [332, 570], [310, 530],
      [276, 512], [258, 466], [290, 434], [266, 386], [278, 348],
    ], 79, 0.65, 2.2),
    organicPatch([
      [898, 216], [954, 198], [1018, 210], [1078, 214], [1124, 226],
      [1138, 266], [1114, 308], [1136, 344], [1084, 352], [1038, 326],
      [996, 346], [946, 326], [956, 286], [908, 268], [888, 240],
    ], 83, 0.68, 2.4),
  ];

  // Floodplain wetlands (Jaghut floodplain, SW steppe fen grounding SW plains, and Lower Dorssan Ryl marshes)
  const marshes = [
    organicPatch([[168, 404], [216, 396], [240, 424], [224, 456], [178, 454], [160, 428]], 89, 0.55, 2.0),
    organicPatch([[274, 718], [318, 708], [342, 730], [318, 754], [278, 748], [264, 732]], 93, 0.55, 2.0),
    organicPatch([[1122, 760], [1180, 754], [1214, 778], [1196, 808], [1140, 806], [1114, 782]], 97, 0.55, 2.0),
  ];

  const precinct = buildKharkanasPrecinct();
  return {
    landTerrain: { coast, lakes, rivers, ridges, hills, forests, deserts, marshes, blocks: precinct.blocks },
    capitalStructures: precinct.capitalStructures,
    herelechLabelAlong,
  };
}

// ── 5. Permanent Valley-Routed Road Network & Curve-Exact Dijkstra Router ──
// Every drawn road uses exact stop coordinates + smooth Catmull-Rom curves, and EVERY
// walked leg in passages.json samples its `via` points directly from the EXACT drawn road
// curve so character routes follow every curve and pass pixel-for-pixel (zero chords!).

const ALL_POS = Object.fromEntries([
  ...Object.entries(SETTLEMENT_LAYOUT).map(([id, v]) => [id, v.at]),
  ...Object.entries(FEATURE_STOPS).map(([id, v]) => [id, v.at]),
]);

// Canonical drawn road chains: each edge is [nodeA, nodeB, intermediateControlPts[]]
const DRAWN_ROAD_DEFS = [
  {
    // 0. Dorssan Ryl Way (N -> SE axial spine, clear of ridges & hills!)
    kind: "highway",
    minZoom: 1,
    edges: [
      ["sedis-hold", "dracons-hold", [[602, 158], [652, 212]]],
      ["dracons-hold", "great-house-of-enes", [[702, 304]]],
      ["great-house-of-enes", "andarists-estate", [[734, 400]]],
      ["andarists-estate", "hust-forge", [[780, 512]]],
      ["hust-forge", "vanut-hold", [[828, 580]]],
      ["vanut-hold", "kharkanas", [[878, 624]]],
    ],
  },
  {
    // 1. Dracons Pass Road (explicitly drawn through the open pass between Upper & Lower Dracons Ridges!)
    kind: "road",
    minZoom: 1,
    edges: [
      ["dracons-hold", "abara-delack", [[646, 314], [584, 336], [522, 364]]],
    ],
  },
  {
    // 2. Western Hold Way (Riven -> Abara -> Tulla -> Estate of Hish Tulla -> Hust Forge)
    kind: "highway",
    minZoom: 1,
    edges: [
      ["riven-keep", "abara-delack", [[450, 326]]],
      ["abara-delack", "tulla-hold", [[520, 450], [562, 488]]],
      ["tulla-hold", "estate-of-hish-tulla", [[640, 520]]],
      ["estate-of-hish-tulla", "hust-forge", [[744, 538]]],
    ],
  },
  {
    // 3. Monastic Watch Road (Kharkanas -> Yedan -> Yannis -> Neret Sorr)
    kind: "road",
    minZoom: 1,
    edges: [
      ["kharkanas", "yedan-2", [[946, 592]]],
      ["yedan-2", "yannis-monastery", [[1024, 518]]],
      ["yannis-monastery", "neret-sorr", [[1124, 484]]],
    ],
  },
  {
    // 4. Valley of Tarns Military Way (south of tarns, cleanly west of eastern gorge ridge!)
    kind: "highway",
    minZoom: 1,
    edges: [
      ["kharkanas", "valley-of-tarns", [[984, 642], [1032, 636]]],
      ["valley-of-tarns", "neret-sorr", [[1124, 592], [1150, 532]]],
    ],
  },
  {
    // 5. Wardens & Sea of Vitr Coastal Way (Neret Sorr -> Wardens -> Calat's HQ -> north onto authentic east-west Vitr south shore!)
    kind: "highway",
    minZoom: 1,
    edges: [
      ["neret-sorr", "winter-fort-of-the-wardens", [[1136, 404], [1098, 352]]],
      ["winter-fort-of-the-wardens", "calats-seasonal-headquarters", []],
      ["calats-seasonal-headquarters", "south-shore-of-the-vitr", [[1128, 234]]],
    ],
  },
  {
    // 6. Hust Mines & Southern Legion Road (strictly clear of Hust ridge & KHARKANAS title!)
    kind: "road",
    minZoom: 1,
    edges: [
      ["hust-forge", "old-forest", [[764, 588]]],
      ["old-forest", "hust-legion-encampment", [[748, 678]]],
      ["hust-legion-encampment", "hust-encampment", []],
      ["hust-encampment", "kharkanas", [[842, 742], [892, 686]]],
    ],
  },
  {
    // 7. Bareth Solitude & Jaghut Western Track (Abara -> Bareth Solitude -> Azathanai Village -> Omtose Phellack)
    kind: "track",
    minZoom: 1,
    edges: [
      ["abara-delack", "bareth-solitude", [[408, 434]]],
      ["bareth-solitude", "azathanai-village", [[298, 446]]],
      ["azathanai-village", "omtose-phellack-4", [[200, 392]]],
    ],
  },
  {
    // 8. Jaghut Glacial Trail (natural curved steppe trail: Haut's Tower -> Omtose Phellack -> Hood's Army!)
    kind: "track",
    minZoom: 1,
    edges: [
      ["hauts-tower", "omtose-phellack-4", [[186, 246], [154, 298]]],
      ["omtose-phellack-4", "hoods-camp", [[138, 434], [152, 514], [146, 594], [174, 646]]],
    ],
  },
  {
    // 9. Deniers' & Youth Forest interior track (curves cleanly north/east of Deniers' Camp!)
    kind: "track",
    minZoom: 1.5,
    edges: [
      ["dracons-hold", "deniers-forest", [[786, 316]]],
      ["deniers-forest", "youth-forest", [[896, 412]]],
      ["youth-forest", "yannis-monastery", [[984, 474]]],
    ],
  },
];

// Short open-ground local spurs for zoom-gated estates/camps/sub-places (ZERO mountain-crossing shortcuts!)
const LOCAL_SPUR_EDGES = [
  ["abara-delack", "drukorlas-estate", []],
  ["estate-of-hish-tulla", "andarists-estate", [[720, 490]]],
  ["neret-sorr", "legion-camp", []],
  ["winter-fort-of-the-wardens", "glimmer-fate", [[1022, 278]]],
  ["glimmer-fate", "south-shore-of-the-vitr", [[1078, 226]]],
  ["glimmer-fate", "kagamandras-family-estate", [[982, 298]]],
  ["kagamandras-family-estate", "winter-fort-of-the-wardens", []],
  ["kagamandras-family-estate", "neret-sorr", [[1092, 406]]],
  ["hust-encampment", "forulkan-border", [[772, 854]]],
  ["omtose-phellack-4", "varandass-tower", []],
  ["varandass-tower", "hauts-tower", [[206, 258]]],
  ["deniers-forest", "deniers-camp", []],
  ["deniers-camp", "andarists-estate", []],
  ["youth-forest", "manaleth-keep", []],
  ["manaleth-keep", "yedan-2", []],
  ["manaleth-keep", "valley-of-tarns", [[984, 564], [996, 616], [1032, 634]]],
  ["kharkanas", "palace-in-kharkanas", []],
  ["palace-in-kharkanas", "hall-of-the-terondai", []],
];

// Sample intermediate waypoints along Catmull-Rom cubic segments [c0..c1) so passage curves match drawn roads pixel-for-pixel.
function sampleCubicSpan(cubics, startIdx, endIdx, targetStep = 32) {
  const dense = [];
  for (let i = startIdx; i < endIdx; i++) {
    const seg = base.sampleCubics([cubics[i]], 10);
    for (let j = i === startIdx ? 0 : 1; j < seg.length; j++) dense.push([seg[j].x, seg[j].y]);
  }
  if (dense.length <= 2) return dense.map((p) => [round(p[0]), round(p[1])]);
  let total = 0;
  const run = [0];
  for (let i = 1; i < dense.length; i++) {
    total += dist(dense[i - 1], dense[i]);
    run.push(total);
  }
  const count = Math.max(2, Math.round(total / targetStep));
  const out = [dense[0]];
  let k = 1;
  for (let s = 1; s < count; s++) {
    const want = (total * s) / count;
    while (k < run.length - 1 && run[k] < want) k++;
    const segLen = run[k] - run[k - 1] || 1;
    const t = (want - run[k - 1]) / segLen;
    out.push([
      dense[k - 1][0] + (dense[k][0] - dense[k - 1][0]) * t,
      dense[k - 1][1] + (dense[k][1] - dense[k - 1][1]) * t,
    ]);
  }
  out.push(dense.at(-1));
  return out.map((p) => [round(p[0]), round(p[1])]);
}

function buildRoadsAndRouter(ridges, hills) {
  const roads = [];
  const adj = new Map();
  const addEdge = (a, b, pts, penalty = 1) => {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
    if (!adj.has(a)) adj.set(a, []);
    adj.get(a).push({ to: b, cost: len * penalty, pts });
  };

  for (const def of DRAWN_ROAD_DEFS) {
    const ctrl = [];
    const nodeIdx = [];
    for (let ei = 0; ei < def.edges.length; ei++) {
      const [a, b, mid] = def.edges[ei];
      if (ei === 0) {
        nodeIdx.push(ctrl.length);
        ctrl.push(ALL_POS[a]);
      }
      for (const m of mid) ctrl.push(m);
      nodeIdx.push(ctrl.length);
      ctrl.push(ALL_POS[b]);
    }
    const cleanCtrl = ctrl.map((p) => [round(p[0]), round(p[1])]);
    roads.push({ kind: def.kind, minZoom: def.minZoom, points: cleanCtrl });

    const cubics = base.catmullRomCubics(cleanCtrl, false, 0.5);
    for (let ei = 0; ei < def.edges.length; ei++) {
      const [a, b] = def.edges[ei];
      const exactPts = sampleCubicSpan(cubics, nodeIdx[ei], nodeIdx[ei + 1], 32);
      exactPts[0] = ALL_POS[a];
      exactPts[exactPts.length - 1] = ALL_POS[b];
      addEdge(a, b, exactPts, 1.0);
      addEdge(b, a, [...exactPts].reverse(), 1.0);
    }
  }

  for (const [a, b, mid] of LOCAL_SPUR_EDGES) {
    const pts = [ALL_POS[a], ...mid, ALL_POS[b]].map((p) => [round(p[0]), round(p[1])]);
    addEdge(a, b, pts, 1.06);
    addEdge(b, a, [...pts].reverse(), 1.06);
  }

  const roadLines = roads.map((r) => r.points);
  assertNoPolylineCrossings(roadLines, ridges, "road", "ridge");
  assertNoPolylineCrossings(roadLines, hills, "road", "hill");

  const routeVia = (fromId, toId) => {
    if (fromId === toId) return [];
    const best = new Map([[fromId, 0]]);
    const prev = new Map();
    const queue = [[0, fromId]];
    while (queue.length) {
      queue.sort((a, b) => a[0] - b[0]);
      const [d, u] = queue.shift();
      if (d > best.get(u)) continue;
      if (u === toId) break;
      for (const edge of adj.get(u) || []) {
        const nd = d + edge.cost;
        if (nd < (best.get(edge.to) ?? Infinity)) {
          best.set(edge.to, nd);
          prev.set(edge.to, { from: u, pts: edge.pts });
          queue.push([nd, edge.to]);
        }
      }
    }
    if (!prev.has(toId)) {
      const a = ALL_POS[fromId];
      const b = ALL_POS[toId];
      return [[round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)]];
    }
    const chain = [];
    let cur = toId;
    while (cur !== fromId) {
      const step = prev.get(cur);
      chain.push(step.pts);
      cur = step.from;
    }
    chain.reverse();
    const full = [];
    for (let i = 0; i < chain.length; i++) {
      const seg = chain[i];
      for (let j = i === 0 ? 0 : 1; j < seg.length; j++) full.push(seg[j]);
    }
    const bends = full.slice(1, -1).map((p) => [round(p[0]), round(p[1])]);
    if (bends.length) return bends;
    const a = ALL_POS[fromId];
    const b = ALL_POS[toId];
    return [[round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)]];
  };

  return { roads, routeVia };
}

// ── 6. Canonical Solo Route Roster, Palette & Character Groups ─────────────

const ROUTE_TINT = {
  "anomander-rake": "#7a2420",
  arathan: "#215a8c",
  draconus: "#4b3869",
  "silchas-ruin": "#5d6c7a",
  andarist: "#3e4e68",
  "sandalath-drukorlat": "#86386c",
  urusander: "#a87018",
  "hunn-raal": "#9c3224",
  syntara: "#b8841e",
  "korya-delath": "#246e73",
  "lord-of-death": "#3a5060",
  kadaspala: "#7b4c24",
  "calat-hustain": "#2c6b4f",
  "queen-of-dreams": "#8a4876",
  "faror-hend": "#4f6b3a",
  "hish-tulla": "#6b4a34",
  kellaras: "#3f5d4d",
  "galar-baras": "#6e5536",
  "hust-henarald": "#845022",
  haut: "#2a5d75",
  "spinnock-durav": "#336860",
  "finarra-stone": "#5e4664",
  "sharenas-ankhadu": "#964632",
  "kagamandra-tulas": "#75482e",
  "endest-silann": "#554b70",
  renarr: "#8c5c32",
  scabandari: "#66403a",
  "orfantal-2": "#346478",
  osserc: "#a47a24",
  rint: "#546240",
  enesdia: "#8c4a64",
  "toras-redone": "#764628",
  "caladan-brood": "#5a5232",
  "warlock-resh": "#2e6478",
  narad: "#645044",
  "sergeant-threadbare": "#4f5b42",
  // Character groups
  "grp-purake": "#7a2420",
  "grp-legion": "#a87018",
  "grp-hust": "#2c6b4f",
  "grp-jaghut": "#2a5d75",
  "grp-dracons": "#4b3869",
};

// Draconus leads Forge of Darkness (6 distinct stops spanning Dracons Hold -> Bareth Solitude -> Azathanai Village
// -> Omtose Phellack of the Jaghut -> Citadel of Kharkanas -> Great Hall of the Citadel: west-to-east across the whole realm!)
const FD_ROSTER = [
  { id: "forge-of-darkness/draconus", major: true, noteKey: "rt-fd-draconus" },
  { id: "forge-of-darkness/queen-of-dreams", major: true, noteKey: "rt-fd-triss" },
  { id: "forge-of-darkness/anomander-rake", major: true, noteKey: "rt-fd-anomander" },
  { id: "forge-of-darkness/arathan", major: true, noteKey: "rt-fd-arathan" },
  { id: "forge-of-darkness/silchas-ruin", major: true, noteKey: "rt-fd-silchas" },
  { id: "forge-of-darkness/andarist", major: true, noteKey: "rt-fd-andarist" },
  { id: "forge-of-darkness/sandalath-drukorlat", major: true, noteKey: "rt-fd-sandalath" },
  { id: "forge-of-darkness/urusander", major: true, noteKey: "rt-fd-urusander" },
  { id: "forge-of-darkness/hunn-raal", major: true, noteKey: "rt-fd-hunn-raal" },
  { id: "forge-of-darkness/syntara", noteKey: "rt-fd-syntara" },
  { id: "forge-of-darkness/korya-delath", major: true, noteKey: "rt-fd-korya" },
  { id: "forge-of-darkness/kadaspala", noteKey: "rt-fd-kadaspala" },
  { id: "forge-of-darkness/calat-hustain", noteKey: "rt-fd-calat" },
  { id: "forge-of-darkness/faror-hend", noteKey: "rt-fd-faror" },
  { id: "forge-of-darkness/hish-tulla", noteKey: "rt-fd-hish-tulla" },
  { id: "forge-of-darkness/kellaras", noteKey: "rt-fd-kellaras" },
  { id: "forge-of-darkness/galar-baras", noteKey: "rt-fd-galar" },
  { id: "forge-of-darkness/hust-henarald", noteKey: "rt-fd-henarald" },
  { id: "forge-of-darkness/haut", noteKey: "rt-fd-haut" },
  { id: "forge-of-darkness/spinnock-durav", noteKey: "rt-fd-spinnock" },
  { id: "forge-of-darkness/finarra-stone", noteKey: "rt-fd-finarra" },
  { id: "forge-of-darkness/sharenas-ankhadu", noteKey: "rt-fd-sharenas" },
  { id: "forge-of-darkness/kagamandra-tulas", noteKey: "rt-fd-kagamandra" },
  { id: "forge-of-darkness/endest-silann", noteKey: "rt-fd-endest" },
  { id: "forge-of-darkness/renarr", noteKey: "rt-fd-renarr" },
  { id: "forge-of-darkness/scabandari", noteKey: "rt-fd-scara" },
  { id: "forge-of-darkness/orfantal-2", noteKey: "rt-fd-orfantal" },
  { id: "forge-of-darkness/osserc", noteKey: "rt-fd-osserc" },
  { id: "forge-of-darkness/rint", noteKey: "rt-fd-rint" },
  { id: "forge-of-darkness/enesdia", noteKey: "rt-fd-enesdia" },
  { id: "forge-of-darkness/toras-redone", noteKey: "rt-fd-toras" },
];

const FL_ROSTER = [
  { id: "fall-of-light/anomander-rake", major: true, noteKey: "rt-fl-anomander" },
  { id: "fall-of-light/urusander", major: true, noteKey: "rt-fl-urusander" },
  { id: "fall-of-light/hunn-raal", major: true, noteKey: "rt-fl-hunn-raal" },
  { id: "fall-of-light/draconus", major: true, noteKey: "rt-fl-draconus" },
  { id: "fall-of-light/arathan", major: true, noteKey: "rt-fl-arathan" },
  { id: "fall-of-light/silchas-ruin", major: true, noteKey: "rt-fl-silchas" },
  { id: "fall-of-light/andarist", noteKey: "rt-fl-andarist" },
  { id: "fall-of-light/sandalath-drukorlat", major: true, noteKey: "rt-fl-sandalath" },
  { id: "fall-of-light/syntara", noteKey: "rt-fl-syntara" },
  { id: "fall-of-light/korya-delath", major: true, noteKey: "rt-fl-korya" },
  { id: "fall-of-light/lord-of-death", major: true, noteKey: "rt-fl-hood" },
  { id: "fall-of-light/calat-hustain", noteKey: "rt-fl-calat" },
  { id: "fall-of-light/kellaras", major: true, noteKey: "rt-fl-kellaras" },
  { id: "fall-of-light/hish-tulla", noteKey: "rt-fl-hish-tulla" },
  { id: "fall-of-light/galar-baras", noteKey: "rt-fl-galar" },
  { id: "fall-of-light/faror-hend", noteKey: "rt-fl-faror" },
  { id: "fall-of-light/toras-redone", noteKey: "rt-fl-toras" },
  { id: "fall-of-light/finarra-stone", noteKey: "rt-fl-finarra" },
  { id: "fall-of-light/warlock-resh", noteKey: "rt-fl-resh" },
  { id: "fall-of-light/endest-silann", noteKey: "rt-fl-endest" },
  { id: "fall-of-light/renarr", noteKey: "rt-fl-renarr" },
  { id: "fall-of-light/haut", noteKey: "rt-fl-haut" },
  { id: "fall-of-light/caladan-brood", noteKey: "rt-fl-brood" },
  { id: "fall-of-light/queen-of-dreams", noteKey: "rt-fl-triss" },
  { id: "fall-of-light/sharenas-ankhadu", noteKey: "rt-fl-sharenas" },
  { id: "fall-of-light/kagamandra-tulas", noteKey: "rt-fl-kagamandra" },
  { id: "fall-of-light/spinnock-durav", noteKey: "rt-fl-spinnock" },
  { id: "fall-of-light/narad", noteKey: "rt-fl-narad" },
  { id: "fall-of-light/sergeant-threadbare", noteKey: "rt-fl-threadbare" },
];

const CHARACTER_GROUPS = [
  {
    id: "grp-purake",
    labelKey: "grp-purake-label",
    noteKey: "grp-purake-note",
    entity_id: "house-purake",
    memberKeys: ["anomander-rake", "silchas-ruin", "andarist", "caladan-brood", "endest-silann"],
  },
  {
    id: "grp-legion",
    labelKey: "grp-legion-label",
    noteKey: "grp-legion-note",
    entity_id: "urusanders-legion",
    memberKeys: ["urusander", "hunn-raal", "syntara", "sharenas-ankhadu", "kagamandra-tulas", "renarr"],
  },
  {
    id: "grp-hust",
    labelKey: "grp-hust-label",
    noteKey: "grp-hust-note",
    entity_id: "hust-legion",
    memberKeys: ["calat-hustain", "hust-henarald", "kellaras", "galar-baras", "toras-redone", "faror-hend", "finarra-stone", "spinnock-durav"],
  },
  {
    id: "grp-jaghut",
    labelKey: "grp-jaghut-label",
    noteKey: "grp-jaghut-note",
    entity_id: "jaghut-army",
    memberKeys: ["lord-of-death", "haut", "korya-delath", "arathan"],
  },
  {
    id: "grp-dracons",
    labelKey: "grp-dracons-label",
    noteKey: "grp-dracons-note",
    entity_id: "house-dracons",
    memberKeys: ["draconus", "arathan", "sandalath-drukorlat"],
  },
];

// ── 7. Two Toggleable World Overlays (defaultOn: false) ────────────────────

function buildOverlays(say) {
  return [
    {
      id: "civil-war-fronts",
      label: say("ov-war-label"),
      note: say("ov-war-note"),
      defaultOn: false,
      kind: "front",
      color: "#8f3428",
      polygons: [
        {
          // Urusander's Legion eastern staging zone around Neret Sorr
          points: [
            [1124, 412], [1202, 404], [1274, 434], [1280, 510],
            [1224, 548], [1152, 538], [1114, 482],
          ],
          opacity: 0.11,
          hatch: "diag",
          smooth: true,
        },
        {
          // Kharkanas & House Purake heartland defense zone
          points: [
            [736, 444], [836, 442], [906, 514], [960, 602], [954, 686],
            [874, 698], [780, 644], [734, 554],
          ],
          fill: "#3a4d6b",
          stroke: "#3a4d6b",
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
          label: say("ov-war-citadel"),
        },
      ],
      lines: [
        {
          // Urusander's Legion advance: Neret Sorr -> Valley of Tarns -> Kharkanas
          points: [[1184, 468], [1150, 532], [1124, 592], [1068, 628], [984, 642], [902, 646]],
          width: 2.2,
          smooth: true,
          label: say("ov-war-legion"),
        },
        {
          // Reformed Hust Legion southern front
          points: [[802, 560], [760, 742], [754, 798], [866, 750], [976, 682], [1068, 628]],
          width: 1.85,
          dash: [6, 3],
          smooth: true,
          label: say("ov-war-hust"),
        },
        {
          // Shake monastic watch line
          points: [[1062, 504], [988, 536], [946, 592], [902, 646]],
          width: 1.65,
          dash: [4, 2.5],
          smooth: true,
          label: say("ov-war-shake"),
        },
      ],
      markers: [
        { at: [1068, 628], kind: "front", r: 5.5 },
        { at: [918, 616], kind: "fort", r: 5.0 },
      ],
    },
    {
      id: "azathanai-vitr-margin",
      label: say("ov-vitr-label"),
      note: say("ov-vitr-note"),
      defaultOn: false,
      kind: "barrier",
      color: "#2b6782",
      polygons: [
        {
          // Boiling northern Sea of Vitr coastal margin & Glimmer Fate verge along the east-west south shore
          points: [
            [918, 128], [1048, 162], [1192, 178], [1368, 182], [1382, 248],
            [1246, 266], [1096, 276], [948, 256], [898, 198],
          ],
          opacity: 0.12,
          hatch: "dots",
          smooth: true,
        },
        {
          // Omtose Phellack glacial border across the western Jaghut Odhan
          points: [
            [42, 108], [262, 128], [278, 294], [240, 466], [236, 668],
            [196, 764], [46, 748], [34, 434],
          ],
          fill: "#5b6f7c",
          stroke: "#5b6f7c",
          opacity: 0.1,
          hatch: "vert",
          smooth: true,
        },
      ],
      lines: [
        {
          // Vitr sea boundary along authentic east-west southern coastline
          points: [
            [934, 52], [954, 126], [1028, 180], [1114, 196],
            [VITR_SHORE_AT[0], VITR_SHORE_AT[1] - 12], [1282, 200], [1388, 200],
          ],
          width: 2.1,
          smooth: true,
          label: say("ov-vitr-sea"),
        },
        {
          // Omtose Phellack glacial border
          points: [
            [292, 126], [278, 224], [248, 332], [230, 444], [228, 574], [218, 728],
          ],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
          label: say("ov-vitr-omtose"),
        },
        {
          // Azathanai & Starvald crossings
          points: [[252, 418], [348, 466], [564, 344], [886, 268], VITR_SHORE_AT],
          width: 1.6,
          dash: [3, 3.5],
          smooth: true,
          label: say("ov-vitr-crossing"),
        },
      ],
      markers: [
        { at: [252, 418], kind: "portal", r: 5.0 },
        { at: [86, 314], kind: "portal", r: 4.8 },
        { at: VITR_SHORE_AT, kind: "portal", r: 5.2 },
      ],
    },
  ];
}

// ── 8. Main Spec Builder & Deterministic Generator ─────────────────────────

function buildKharkanasSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const mappedSet = new Set([...Object.keys(SETTLEMENT_LAYOUT), ...Object.keys(FEATURE_STOPS)]);
  const placeNameOf = (pid) => {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: missing canonical place "${pid}"`);
    return titleCasePlace(rec.name);
  };

  // Resolve any sub-place ID onto our mapped Kurald Galain stops via climbTo() + ALIAS_PARENT
  const projectPlace = (pid) => {
    const direct = climbTo(groupData, pid, mappedSet);
    if (direct) return direct;
    const visited = new Set();
    let cur = pid;
    while (cur && !visited.has(cur)) {
      if (ALIAS_PARENT[cur]) return ALIAS_PARENT[cur];
      visited.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  const { landTerrain, capitalStructures, herelechLabelAlong } = buildLand();
  const { roads, routeVia } = buildRoadsAndRouter(landTerrain.ridges, landTerrain.hills);

  // Guard: verify The South Shore of the Vitr sits squarely on dry land DUE SOUTH of the east-west Sea of Vitr coastline
  if (!insidePoly(VITR_SHORE_AT, MAINLAND_POLY)) {
    throw Error(`${SHEET_ID}: south-shore-of-the-vitr ${JSON.stringify(VITR_SHORE_AT)} fell outside mainland`);
  }
  if (insidePoly([VITR_SHORE_AT[0], VITR_SHORE_AT[1] - 28], MAINLAND_POLY)) {
    throw Error(`${SHEET_ID}: Sea of Vitr water must lie directly NORTH of south-shore-of-the-vitr`);
  }
  const coastDist = lineDist(VITR_SHORE_AT, [...MAINLAND_POLY, MAINLAND_POLY[0]]);
  if (coastDist < 8 || coastDist > 18) {
    throw Error(`${SHEET_ID}: south-shore-of-the-vitr is ${round(coastDist)}u from coastline (expected 8..18u)`);
  }

  // Build 2 volumes (Forge of Darkness, Fall of Light) with unbroken solo routes + character_groups
  const volumeDefs = [
    { workId: "forge-of-darkness", file: "kharkanas-01.json", prefix: "fd", limitsKey: "limits-fd", roster: FD_ROSTER },
    { workId: "fall-of-light", file: "kharkanas-02.json", prefix: "fl", limitsKey: "limits-fl", roster: FL_ROSTER },
  ];

  const booksMeta = [];
  const books = volumeDefs.map((vd) => {
    const vol = groupData.byId.volumes.get(vd.workId);
    const bSrc = buildSourceIndex(groupData);
    const soloByKey = new Map();
    const seenVisitIds = new Set();

    const routes = [];
    for (const entry of vd.roster) {
      const it = groupData.byId.itineraries.get(entry.id);
      if (!it) throw Error(`${SHEET_ID}: unknown itinerary "${entry.id}"`);
      const key = it.id.split("/")[1];
      const mapped = [];
      for (const v of it.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) continue;
        if (mapped.length && mapped.at(-1).place_id === pid) continue;
        const rawSlug = v.id.includes("/") ? v.id.split("/")[1] : v.id;
        let vid = `${vd.prefix}-${key}/${rawSlug}`.toLowerCase().replace(/[^a-z0-9/-]+/g, "-");
        let suffix = 2;
        while (seenVisitIds.has(vid)) {
          vid = `${vd.prefix}-${key}/${rawSlug}-${suffix++}`.toLowerCase().replace(/[^a-z0-9/-]+/g, "-");
        }
        seenVisitIds.add(vid);
        mapped.push({
          id: vid,
          place_id: pid,
          place: placeNameOf(pid),
          label: shortLabel(curly(v.label || placeNameOf(pid)), 7),
          locator: curly(v.locator),
          note: shortNote(curly(v.note), 42),
          refs: bSrc.refs(v.refs),
        });
      }
      if (mapped.length < 2) continue;

      const refs = [...new Set(mapped.flatMap((v) => v.refs))];
      const built = {
        name: curly(it.name),
        ...(entry.major ? { major: true } : {}),
        ...(ROUTE_TINT[key] ? { tint: ROUTE_TINT[key] } : {}),
        entity_id: it.traveler_ids.length === 1 ? it.traveler_ids[0] : [...it.traveler_ids],
        note: say(entry.noteKey),
        stops: mapped.map((v) => v.place),
        refs,
        visits: mapped.map(({ place_id, ...rest }) => rest),
      };
      routes.push(built);
      soloByKey.set(key, built);
    }

    booksMeta.push({ vd, soloByKey });
    return {
      title: curly(vol.title),
      unit: "book",
      limits: say(vd.limitsKey),
      sources: bSrc.list,
      routes,
    };
  });

  // Collect every walked leg across solo routes + cross-volume seams
  const nameToId = new Map([...mappedSet].map((pid) => [placeNameOf(pid), pid]));
  const walkedPairs = [];
  const walkedSet = new Set();
  const addWalked = (from, to) => {
    if (from === to) return;
    const k = `${from} -> ${to}`;
    if (!walkedSet.has(k)) {
      walkedSet.add(k);
      walkedPairs.push([from, to]);
    }
  };
  for (const bk of books) {
    for (const r of bk.routes) {
      for (let i = 1; i < r.stops.length; i++) addWalked(r.stops[i - 1], r.stops[i]);
    }
  }

  // Cross-volume seams (when one character finishes Volume 1 at A and resumes Volume 2 at B)
  const seamSet = new Set();
  const byTraveler = new Map();
  for (const bk of books) {
    for (const r of bk.routes) {
      const k = r.name;
      if (!byTraveler.has(k)) byTraveler.set(k, []);
      byTraveler.get(k).push(r);
    }
  }
  for (const apps of byTraveler.values()) {
    for (let i = 1; i < apps.length; i++) {
      const from = apps[i - 1].stops.at(-1);
      const to = apps[i].stops[0];
      if (from && to && from !== to) {
        const k = `${from} -> ${to}`;
        if (!walkedSet.has(k)) {
          addWalked(from, to);
          seamSet.add(k);
        }
      }
    }
  }

  // Build road-exact passages
  const passages = [];
  const covered = new Set();
  for (const [from, to] of walkedPairs) {
    const fwd = `${from} -> ${to}`;
    const rev = `${to} -> ${from}`;
    if (covered.has(fwd)) continue;
    if (seamSet.has(fwd)) {
      passages.push({ from, to, directed: true, break: say("break-volume") });
      covered.add(fwd);
      continue;
    }
    const fromId = nameToId.get(from);
    const toId = nameToId.get(to);
    const via = routeVia(fromId, toId);
    const revIsSeam = seamSet.has(rev);
    if (!revIsSeam && !covered.has(rev)) {
      passages.push({ from, to, mode: "land", via });
      covered.add(fwd);
      covered.add(rev);
    } else {
      passages.push({ from, to, directed: true, mode: "land", via });
      covered.add(fwd);
    }
  }

  // Build places: settlements, estimates, details, titles, within, regions
  const settlements = {};
  const estimates = {};
  const details = {};
  const titles = {};
  const within = {};
  const extraPlaceIds = {};

  for (const [pid, cfg] of Object.entries(SETTLEMENT_LAYOUT)) {
    const name = placeNameOf(pid);
    settlements[name] = {
      at: cfg.at,
      offset: cfg.offset,
      ...(cfg.major ? { major: true } : {}),
      ...(cfg.minZoom !== undefined ? { minZoom: cfg.minZoom } : {}),
      kind: cfg.kind,
    };
    extraPlaceIds[name] = pid;
  }

  for (const [pid, cfg] of Object.entries(FEATURE_STOPS)) {
    const name = placeNameOf(pid);
    estimates[name] = { at: cfg.at, minZoom: 16 };
    titles[name] = cfg.title;
    extraPlaceIds[name] = pid;
  }

  for (const [pid, spec] of Object.entries(DETAIL_LAYOUT)) {
    const name = spec.captionKey ? say(spec.captionKey) : placeNameOf(pid);
    const { captionKey, ...rest } = spec;
    details[name] = rest;
    extraPlaceIds[name] = pid;
  }

  // Canonical containment among plotted stops
  within[placeNameOf("palace-in-kharkanas")] = placeNameOf("kharkanas");
  within[placeNameOf("hall-of-the-terondai")] = placeNameOf("palace-in-kharkanas");
  within[placeNameOf("winter-fort-of-the-wardens")] = placeNameOf("glimmer-fate");
  within[placeNameOf("calats-seasonal-headquarters")] = placeNameOf("glimmer-fate");

  // Macro geographic plate titles (all >= 15u, consistent terrain styling, vertically separated baselines!)
  const tell = (text, spec, pid = null) => {
    if (titles[text]) throw Error(`${SHEET_ID}: duplicate title "${text}"`);
    titles[text] = spec;
    if (pid) extraPlaceIds[text] = pid;
  };

  const vitrRec = groupData.byId.places.get("sea-of-vitr");
  const vitrAlias = curly((vitrRec.aliases || []).find((a) => /Sea of Vitr/i.test(a)) || vitrRec.name);
  tell(vitrAlias, { at: [1192, 96], size: 21, kind: "sea" }, "sea-of-vitr");
  tell(placeNameOf("dorssan-ryl"), {
    at: [1192, 738],
    size: 15,
    kind: "river",
    along: [[1136, 730], [1192, 738], [1248, 744]],
  }, "dorssan-ryl");
  tell(placeNameOf("herelech-river"), {
    at: herelechLabelAlong[2],
    size: 15,
    kind: "river",
    along: herelechLabelAlong,
  }, "herelech-river");
  // Arudine Hills & THE LANDS OF THE JHELECK clearly separated vertically (y=88 vs y=56) and horizontally!
  tell(placeNameOf("arudine-hills"), { at: [178, 88], size: 15.5, kind: "range" }, "arudine-hills");
  tell(placeNameOf("lands-of-the-jheleck"), { at: [444, 56], size: 16.5, kind: "region" }, "lands-of-the-jheleck");
  tell(placeNameOf("hills-about-tulas-hold"), { at: [576, 622], size: 15, kind: "range" }, "hills-about-tulas-hold");
  tell(placeNameOf("odhan-of-the-jaghut"), { at: [284, 594], size: 16.5, kind: "region" }, "odhan-of-the-jaghut");
  tell(placeNameOf("purake-lands"), { at: [860, 514], size: 16.5, kind: "region" }, "purake-lands");

  // Archival museum title plaque anchoring the lower-SW quadrant cleanly clear of frame, river, and markers
  const [tx, ty, tw, th] = TITLE_BOX;
  const cx = round(tx + tw / 2);
  tell(say("plate-title"), { at: [cx, ty + 34], size: 23, kind: "polity" }, "kurald-galain");
  tell(say("plate-subtitle"), { at: [cx, ty + 59], size: 15.2, kind: "plain" });
  tell(say("plate-author"), { at: [cx, ty + 84], size: 14.8, kind: "plain" });
  tell(say("estimated-note"), { at: [cx, ty + 109], size: 14.8, kind: "plain" });
  const plaque = M.plaque(tx, ty, tw, th, { kind: "plate" });

  // Five zoomable regional camera boxes for the reader menu
  const regions = {
    [say("reg-heartland")]: [580, 224, 444, 520],
    [say("reg-jaghut")]: [32, 64, 428, 712],
    [say("reg-marches")]: [312, 76, 396, 420],
    [say("reg-east")]: [872, 64, 492, 624],
    [say("reg-south")]: [600, 540, 580, 396],
  };

  const land = { ...landTerrain, roads };
  const overlays = buildOverlays(say);

  const geography = {
    chart: "land",
    climate: "north",
    allEstimated: true,
    symbolScale: 0.72,
    forestDensity: 0.78,
    compass: COMPASS_AT,
    note: curly(sheet.note),
    sources: geoSrc.list,
    structures: [
      ...capitalStructures,
      ...plaque.structures
        .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
        .filter((s) => s.points.length > 2),
    ],
    overlays,
  };

  const places = { settlements, estimates, details, titles, within, regions };
  const spec = { geography, places, books };

  // Tag canonical source metadata (told, places.ids, places.about), then wire full place_id coverage
  tagSheet(groupData, SHEET_ID, spec);
  places.ids = { ...extraPlaceIds, ...(places.ids || {}) };
  showEstimates(sheet, places);
  tellNames(groupData, SHEET_ID, places, books);

  // Append canonical character_groups (`members`) to each volume
  for (let i = 0; i < books.length; i++) {
    const { soloByKey } = booksMeta[i];
    for (const cg of CHARACTER_GROUPS) {
      const matched = cg.memberKeys.map((k) => soloByKey.get(k)).filter(Boolean);
      if (matched.length < 2) continue;
      const lead = matched[0];
      const memberNames = [...new Set(matched.map((m) => m.name))];
      const refs = [...new Set(matched.flatMap((m) => m.refs))];
      books[i].routes.push({
        name: say(cg.labelKey),
        tint: ROUTE_TINT[cg.id] || lead.tint,
        entity_id: cg.entity_id,
        note: say(cg.noteKey),
        stops: lead.stops,
        refs,
        members: memberNames,
      });
    }
  }

  return {
    id: sheet.sheet_id,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography,
    land,
    places,
    passages,
    books,
    bookFiles: volumeDefs.map((v) => v.file),
  };
}

function generate(outDir) {
  const spec = buildKharkanasSpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);

  const mapDoc = {
    version: 1,
    standard: 3,
    id: spec.id,
    tier: "atlas",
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
    books: spec.bookFiles,
  };

  // Remove any stale generated book JSONs that aren't part of this spec
  const keepFiles = new Set(["map.json", "geography.json", "land.json", "places.json", "passages.json", ...spec.bookFiles]);
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith(".json") && !keepFiles.has(f)) fs.rmSync(path.join(dir, f));
    }
  }

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), spec.geography);
  writeCompactJSON(path.join(dir, "land.json"), spec.land);
  writeCompactJSON(path.join(dir, "places.json"), spec.places);
  writeCompactJSON(path.join(dir, "passages.json"), spec.passages);
  spec.books.forEach((bk, i) => writeCompactJSON(path.join(dir, spec.bookFiles[i]), bk));
  writeStage(dir, "live");

  const { bytes } = weigh(path.join(dir, "map.json"));
  const kib = (bytes / 1024).toFixed(1);
  if (bytes > MAX_PLATE_BYTES) {
    throw Error(`${SHEET_ID}: built plate is ${kib} KiB (> ${Math.round(MAX_PLATE_BYTES / 1024)} KiB budget)`);
  }
  if (!outDir) {
    console.log(`${SHEET_ID} built -> ${dir} (${kib} KiB / ${Math.round(MAX_PLATE_BYTES / 1024)} KiB)`);
  }
  return { dir, bytes };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, buildKharkanasSpec };
