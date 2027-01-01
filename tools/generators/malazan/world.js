// Reference-only planetary world atlas (standard: 3, Tier 2) for `malazan` — The Malazan World (Wu).
// At rest renders strictly timeless planetary geography: richly articulated organic coastlines across
// all eight major Wu landmasses (Quon Tali & Malaz Island, Seven Cities, Genabackis, Lether & Kolanse,
// Korel & Fist, Jacuruku, Assail & Bael, Stratem & Free Lands), major mountain chains, rivers, lakes,
// organic forests, deserts, marshes, permanent imperial roads & sea lanes, compass rose, and engraved
// archival title plaque. ZERO baked character paths, event callouts, battle figures, or story captions
// at rest. Five toggleable campaign & threshold overlays (defaultOn: false) and unbroken solo character
// journeys + character_groups across all 29 covered volumes load strictly from sources/malazan/ via
// tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const T = require("../../kit/terrain");
const base = require("../../../atlas/render/base");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet, entityTag, outBase } = require("../../kit/source");
const {
  getGroup,
  showEstimates,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  climbTo,
  curly,
} = require("./common");

const { group, round, dist, smooth, box } = K;
const { facet, pen, shadow } = P;
const SHEET_ID = "malazan";

const PAPER = "#f6ebd0";
const INK = "#2e2217";
const GILT = "#b58a3c";

// Framed NW museum title plaque over open NW ocean (strictly clear of corner filigree & all coasts)
const TITLE_BOX = [48, 32, 314, 128];

// ── 1. Geometry Helpers & Topology Guards ────────────────────────────────────

function cross2(a, b, c) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segHit(a, b, c, d) {
  const d1 = cross2(c, d, a), d2 = cross2(c, d, b);
  const d3 = cross2(a, b, c), d4 = cross2(a, b, d);
  if (!(((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))) return null;
  const denom = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
  if (Math.abs(denom) < 1e-9) return null;
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / denom;
  return [round(a[0] + t * (b[0] - a[0])), round(a[1] + t * (b[1] - a[1]))];
}

function assertNoRiverRidgeCrossings(rivers, ridges) {
  for (let ri = 0; ri < rivers.length; ri++) {
    const rv = rivers[ri];
    for (let gi = 0; gi < ridges.length; gi++) {
      const rg = ridges[gi];
      for (let i = 0; i < rv.length - 1; i++) {
        for (let j = 0; j < rg.length - 1; j++) {
          const hit = segHit(rv[i], rv[i + 1], rg[j], rg[j + 1]);
          if (hit) throw Error(`malazan geometry: river[${ri}] crosses ridge[${gi}] at ${JSON.stringify(hit)}`);
        }
      }
    }
  }
}

function sculptCoast(ctrl, { seed, rough = 0.72, torn = 3, reach = 1.6, capes = [], firths = [] }) {
  const raw = T.coastline(ctrl, { seed, rough, torn, capes, firths });
  return M.simplify(raw, reach).map((p) => p.map(round));
}

function organicPatch(ctrl, seed, rough = 0.65, reach = 1.8) {
  return M.simplify(T.coastline(ctrl, { seed, rough, torn: 0 }), reach).map((p) => p.map(round));
}

function organicForest(ctrl, seed, rough = 0.85, reach = 1.35) {
  return M.simplify(T.coastline(ctrl, { seed, rough, torn: 2 }), reach).map((p) => p.map(round));
}

// Smooth organic meandering river generator (endpoints fixed cleanly so mouths always reach water)
function meanderRiver(ctrl, seed, amp = 4.6) {
  const basePts = smooth(ctrl, 11);
  const n = basePts.length;
  if (n <= 2) return basePts.map((p) => p.map(round));
  const out = [basePts[0].map(round)];
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 0xffffffff; };
  const phase1 = rnd() * Math.PI * 2;
  const phase2 = rnd() * Math.PI * 2;
  for (let i = 1; i < n - 1; i++) {
    const t = i / (n - 1);
    const prev = basePts[i - 1], next = basePts[i + 1];
    const dx = next[0] - prev[0], dy = next[1] - prev[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const env = Math.sin(Math.PI * t);
    const wave =
      Math.sin(t * Math.PI * 3.1 + phase1) * 0.68 +
      Math.sin(t * Math.PI * 6.3 + phase2) * 0.32;
    const off = wave * amp * env;
    out.push([round(basePts[i][0] + nx * off), round(basePts[i][1] + ny * off)]);
  }
  out.push(basePts[n - 1].map(round));
  return out;
}

// Engraved archival museum title plaque (double-ruled border, drop shadow, gilt divider rule)
function buildTitlePlaque() {
  const [x, y, w, h] = TITLE_BOX;
  const rule = (d, weight, tint = INK) =>
    pen([...box(x - d, y - d, w + 2 * d, h + 2 * d), [x - d, y - d]], weight, { tint, press: [1, 1], curved: false });
  return group(
    shadow(box(x + 4, y + 5, w, h), false),
    facet(box(x, y, w, h), PAPER, false),
    rule(0, 0.75),
    rule(3.2, 1.8),
    pen([[x + 28, y + 76], [x + w - 28, y + 76]], 0.75, { tint: GILT, press: [1, 1], curved: false }),
  );
}

// Clipped horizontal copperplate water-hatching strokes inside every inland lake (crisp ripples in Ink, Parchment & Relief!)
function buildLakeHatching(lakes) {
  const parts = [];
  for (const poly of lakes) {
    let minY = Infinity, maxY = -Infinity;
    for (const [, y] of poly) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
    const pad = 2.6;
    for (let y = minY + 3.2; y <= maxY - 2.8; y += 3.3) {
      const xs = [];
      for (let i = 0; i < poly.length; i++) {
        const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y)) {
          xs.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const a = xs[k] + pad, b = xs[k + 1] - pad;
        if (b - a < 5.5) continue;
        parts.push(
          pen([[round(a), round(y)], [round((a + b) / 2), round(y)], [round(b), round(y)]], 0.58, {
            tint: "#446574",
            press: [0.85, 0.85],
            curved: false,
          }),
        );
      }
    }
  }
  return parts.length ? group(...parts) : { structures: [], lines: [] };
}

// ── 2. Planetary Coastlines, Lakes, Rivers, Ridges, Hills, Biomes & Roads ───

function buildLandGeometry() {
  // 1. Seven Cities mainland (broad arid northern continent with western Perish/Nemil/Shal-Morzinn
  //    peninsulas, northern Olphara headland, broad central Raraku heartland, eastern Hissar cape, Aren bay)
  const sevenCitiesCoast = sculptCoast(
    [
      [548, 120], [580, 122], [596, 146], [622, 160], [652, 148], [684, 138],
      [718, 132], [750, 136], [774, 158], [788, 192], [790, 228], [766, 240],
      [738, 232], [728, 254], [728, 278], [704, 294], [674, 296], [648, 306],
      [602, 314], [552, 318], [504, 312], [462, 336], [428, 368], [398, 404],
      [376, 402], [362, 368], [358, 412], [344, 444], [326, 434], [332, 390],
      [310, 366], [290, 334], [268, 316], [254, 278], [256, 234], [274, 212],
      [304, 244], [324, 286], [344, 306], [332, 260], [312, 220], [322, 198],
      [352, 226], [386, 232], [424, 242], [466, 234], [516, 224], [544, 196],
      [548, 162], [544, 136],
    ],
    {
      seed: 101,
      rough: 0.64,
      torn: 4,
      reach: 1.7,
      capes: [
        { path: [[788, 192], [800, 200]], width: 14 },
        { path: [[576, 124], [582, 120]], width: 8 },
      ],
      firths: [
        { path: [[704, 294], [696, 280]], width: 12 },
        { path: [[462, 336], [472, 318]], width: 12 },
      ],
    },
  );

  // 2. Otataral Island (articulated coastline cleanly separated from mainland Seven Cities)
  const otataralCoast = sculptCoast(
    [
      [790, 106], [808, 86], [834, 88], [856, 106], [876, 136], [874, 168],
      [858, 192], [836, 194], [818, 184], [824, 162], [810, 146], [790, 140],
      [784, 122],
    ],
    {
      seed: 107,
      rough: 0.72,
      torn: 2,
      reach: 1.25,
      capes: [{ path: [[876, 136], [888, 130]], width: 10 }],
      firths: [{ path: [[818, 184], [828, 174]], width: 9 }],
    },
  );

  // 3. Sepik Island (shifted west with trimmed eastern harbor shore x<=501 so Sepik's port label floats cleanly in pure open sea!)
  const sepikCoast = sculptCoast(
    [
      [464, 154], [472, 140], [484, 136], [495, 144], [500, 154], [494, 166],
      [486, 174], [478, 169], [468, 174], [460, 166], [460, 158],
    ],
    {
      seed: 113, rough: 0.82, torn: 1, reach: 0.65,
      capes: [{ path: [[484, 136], [489, 129]], width: 6 }],
      firths: [{ path: [[478, 169], [480, 161]], width: 5 }],
    },
  );

  // 4. Genabackis mainland (northern tip eased south & east shore eased slightly west so Genostel tucks cleanly out of dark corner!)
  const genabackisCoast = sculptCoast(
    [
      [978, 120], [1016, 124], [1054, 118], [1082, 124], [1074, 144], [1092, 162],
      [1102, 186], [1078, 206], [1074, 236], [1094, 268], [1098, 304], [1090, 336],
      [1088, 348], [1114, 366], [1152, 364], [1182, 356], [1202, 370], [1174, 398],
      [1140, 424], [1098, 432], [1048, 436], [1004, 424], [978, 404], [964, 364],
      [944, 338], [948, 296], [938, 250], [952, 204], [964, 162], [972, 134],
    ],
    {
      seed: 127,
      rough: 0.65,
      torn: 4,
      reach: 1.7,
      capes: [
        { path: [[1202, 370], [1216, 362]], width: 14 },
        { path: [[1082, 124], [1094, 118]], width: 10 },
      ],
      firths: [
        { path: [[1088, 348], [1072, 346]], width: 12 },
        { path: [[978, 404], [992, 390]], width: 12 },
      ],
    },
  );

  // 5. Seguleh Island (craggy sculpted headland & cove — zero almond silhouette!)
  const segulehCoast = sculptCoast(
    [
      [936, 404], [944, 392], [954, 398], [966, 394], [974, 406], [966, 414],
      [970, 424], [956, 430], [946, 420], [936, 426], [926, 414], [932, 408],
    ],
    {
      seed: 131, rough: 0.9, torn: 2, reach: 0.72,
      capes: [{ path: [[974, 406], [984, 402]], width: 5 }],
      firths: [{ path: [[946, 420], [948, 412]], width: 5 }],
    },
  );

  // 6. Spawns Island (sculpted jagged isle with clean open blue water between Genabackis & Assail!)
  const spawnsCoast = sculptCoast(
    [
      [1116, 434], [1130, 426], [1146, 430], [1152, 438], [1142, 446], [1128, 448],
      [1118, 444], [1112, 438],
    ],
    { seed: 137, rough: 0.78, torn: 1, reach: 0.85 },
  );

  // 7. Genostel (tucked slightly SW with fuller open lowland valley so warm parchment matches central continents!)
  const genostelCoast = sculptCoast(
    [
      [1128, 206], [1154, 190], [1186, 188], [1214, 200], [1228, 222], [1218, 238],
      [1226, 264], [1224, 290], [1204, 312], [1206, 326], [1182, 334],
      [1156, 322], [1138, 332], [1120, 316], [1124, 292], [1110, 268], [1114, 242],
      [1116, 220],
    ],
    {
      seed: 139,
      rough: 0.78,
      torn: 4,
      reach: 1.35,
      capes: [
        { path: [[1228, 222], [1238, 214]], width: 11 },
        { path: [[1182, 334], [1188, 344]], width: 10 },
      ],
      firths: [
        { path: [[1218, 238], [1204, 238]], width: 9 },
        { path: [[1124, 292], [1138, 288]], width: 10 },
      ],
    },
  );

  // 8. Quon Tali mainland (imperial heartland with sculpted bays & headlands)
  const quonTaliCoast = sculptCoast(
    [
      [622, 408], [656, 404], [690, 412], [728, 422], [768, 418], [786, 434],
      [788, 460], [776, 482], [752, 498], [728, 512], [700, 520], [674, 534],
      [640, 538], [610, 528], [596, 502], [600, 474], [610, 444], [614, 422],
    ],
    {
      seed: 149,
      rough: 0.64,
      torn: 3,
      reach: 1.4,
      capes: [{ path: [[786, 434], [796, 428]], width: 10 }],
      firths: [{ path: [[776, 482], [764, 474]], width: 11 }],
    },
  );

  // 9. Falar Archipelago (5 richly sculpted jagged islands — ZERO smooth ovals!)
  const falarWest = sculptCoast(
    [
      [630, 358], [644, 344], [666, 344], [678, 358], [672, 374], [658, 384],
      [644, 376], [634, 382], [624, 368],
    ],
    { seed: 151, rough: 0.82, torn: 2, reach: 0.95, capes: [{ path: [[666, 344], [674, 336]], width: 8 }] },
  );
  const falarSkerry = sculptCoast(
    [
      [682, 334], [688, 320], [696, 326], [704, 322], [706, 334], [698, 344],
      [690, 336], [684, 344], [680, 338],
    ],
    {
      seed: 154, rough: 0.9, torn: 2, reach: 0.7,
      capes: [{ path: [[704, 322], [710, 316]], width: 4 }],
    },
  );
  const falarMid = sculptCoast(
    [
      [708, 344], [722, 334], [738, 336], [748, 350], [738, 364], [724, 368],
      [714, 358], [704, 354],
    ],
    { seed: 157, rough: 0.84, torn: 2, reach: 0.82, firths: [{ path: [[738, 364], [730, 354]], width: 7 }] },
  );
  const falarSouth = sculptCoast(
    [
      [700, 398], [712, 384], [724, 388], [736, 378], [750, 384], [760, 394],
      [748, 402], [752, 412], [736, 412], [724, 402], [710, 412], [698, 404],
    ],
    {
      seed: 163, rough: 0.9, torn: 2, reach: 0.72,
      capes: [{ path: [[760, 394], [768, 390]], width: 5 }],
      firths: [{ path: [[724, 402], [726, 394]], width: 5 }],
    },
  );
  const falarEast = sculptCoast(
    [
      [756, 372], [766, 358], [778, 364], [790, 358], [802, 372], [792, 380],
      [796, 390], [780, 394], [770, 382], [758, 388], [750, 378],
    ],
    {
      seed: 167, rough: 0.9, torn: 2, reach: 0.72,
      capes: [{ path: [[802, 372], [810, 366]], width: 5 }],
      firths: [{ path: [[770, 382], [772, 374]], width: 5 }],
    },
  );

  // 10. Kartool, Nap, Malaz Island & Drift Avalii (craggy sculpted islands — zero almond pebbles!)
  const kartoolCoast = sculptCoast(
    [
      [810, 480], [818, 468], [830, 472], [838, 466], [846, 478], [840, 488],
      [842, 498], [830, 506], [822, 496], [810, 502], [802, 490],
    ],
    {
      seed: 173, rough: 0.9, torn: 2, reach: 0.72,
      capes: [{ path: [[838, 466], [844, 458]], width: 5 }],
      firths: [{ path: [[822, 496], [824, 488]], width: 5 }],
    },
  );
  const napCoast = sculptCoast(
    [
      [714, 520], [728, 513], [742, 518], [744, 528], [732, 534], [718, 533],
      [710, 528],
    ],
    { seed: 179, rough: 0.8, torn: 1, reach: 0.85 },
  );
  // Broadened sculpted Malaz Island so Mock's Hold, Malaz City & Deadhouse all anchor cleanly ON the island!
  const malazCoast = sculptCoast(
    [
      [758, 532], [770, 520], [790, 520], [808, 528], [812, 540], [800, 552],
      [782, 554], [766, 548], [756, 540],
    ],
    {
      seed: 181, rough: 0.8, torn: 2, reach: 0.95,
      capes: [{ path: [[808, 528], [816, 524]], width: 7 }],
      firths: [{ path: [[766, 548], [774, 540]], width: 7 }],
    },
  );
  const driftAvaliiCoast = sculptCoast(
    [
      [552, 556], [566, 548], [580, 554], [584, 566], [574, 574], [560, 574],
      [550, 568], [546, 562],
    ],
    { seed: 191, rough: 0.82, torn: 2, reach: 0.9 },
  );

  // 11. Lether & Kolanse mainland (western shore eased inward +34u E / -14u N out of SW vignette corner for even warm parchment!)
  const letherCoast = sculptCoast(
    [
      [126, 618], [134, 598], [132, 576], [150, 554], [176, 542], [196, 516],
      [226, 542], [262, 552], [274, 580], [246, 614], [226, 636], [258, 638],
      [300, 624], [350, 620], [404, 622], [452, 620], [496, 642], [504, 680],
      [494, 714], [506, 752], [498, 794], [472, 818], [448, 810], [460, 784],
      [430, 784], [420, 812], [386, 788], [338, 772], [296, 790], [264, 808],
      [250, 784], [228, 748], [188, 766], [180, 738], [204, 714], [168, 750],
      [138, 756], [124, 734], [146, 726], [178, 714], [168, 694], [138, 698],
      [128, 664],
    ],
    {
      seed: 193,
      rough: 0.65,
      torn: 5,
      reach: 1.75,
      capes: [
        { path: [[196, 516], [204, 504]], width: 13 },
        { path: [[506, 752], [516, 760]], width: 12 },
      ],
      firths: [
        { path: [[226, 636], [236, 652]], width: 12 },
        { path: [[494, 714], [480, 710]], width: 12 },
      ],
    },
  );

  // 12. Second Maiden Fort Island (craggy sculpted islet cleanly SW in open Dracons Sea — south shore strictly <= y=766 so [0, 19] label floats cleanly in open sea!)
  const maidenFortCoast = sculptCoast(
    [
      [90, 746], [98, 738], [108, 740], [116, 747], [112, 754], [102, 756],
      [94, 752], [88, 754], [86, 749],
    ],
    {
      seed: 197, rough: 0.82, torn: 0, reach: 0.52,
      capes: [{ path: [[108, 740], [114, 734]], width: 4 }],
    },
  );

  // 13. Jacuruku mainland (articulated tropical continent with deep bays & peninsulas)
  const jacurukuCoast = sculptCoast(
    [
      [536, 676], [554, 640], [596, 624], [638, 646], [666, 690], [664, 740],
      [642, 784], [602, 790], [562, 774], [540, 740], [532, 704],
    ],
    {
      seed: 199,
      rough: 0.66,
      torn: 3,
      reach: 1.45,
      capes: [{ path: [[596, 624], [600, 614]], width: 10 }],
      firths: [{ path: [[536, 676], [554, 684]], width: 12 }],
    },
  );

  // 14. Korel Mainland (substantial continental northern arc + broad Theft eastern peninsula, crisp strait from Stratem!)
  const korelNorthCoast = sculptCoast(
    [
      [718, 638], [734, 608], [762, 586], [794, 570], [828, 558], [866, 552],
      [896, 568], [894, 594], [868, 608], [842, 612], [818, 620], [796, 632],
      [776, 646], [748, 650], [724, 648],
    ],
    {
      seed: 211,
      rough: 0.68,
      torn: 3,
      reach: 1.35,
      capes: [
        { path: [[896, 568], [902, 564]], width: 10 },
        { path: [[718, 638], [710, 644]], width: 10 },
      ],
      firths: [{ path: [[842, 612], [836, 602]], width: 10 }],
    },
  );

  // 15. Tower Sea Crater Rims & Central Sky Tower Islet (Korel)
  const remnantIsleCoast = sculptCoast(
    [[804, 624], [816, 618], [832, 620], [828, 628], [812, 630], [802, 628]],
    { seed: 223, rough: 0.58, torn: 0, reach: 1.0 },
  );
  const skyTowerCoast = sculptCoast(
    [[823, 638], [828, 634], [834, 638], [833, 644], [827, 646], [822, 642]],
    { seed: 227, rough: 0.45, torn: 0, reach: 0.95 },
  );
  const protectorIsleCoast = sculptCoast(
    [[820, 658], [830, 650], [842, 654], [854, 650], [860, 658], [850, 666], [838, 662], [826, 666], [818, 662]],
    { seed: 229, rough: 0.88, torn: 2, reach: 0.72, capes: [{ path: [[860, 658], [866, 656]], width: 4 }] },
  );

  // 16. Island of Fist (clean southern rim so Paliss sits inside & Banith sits cleanly in open sea SE!)
  const fistCoast = sculptCoast(
    [
      [908, 544], [936, 530], [970, 532], [992, 550], [994, 578], [982, 608],
      [964, 620], [930, 618], [906, 600], [902, 568],
    ],
    {
      seed: 233,
      rough: 0.68,
      torn: 2,
      reach: 1.3,
      capes: [{ path: [[992, 550], [1002, 546]], width: 10 }],
      firths: [{ path: [[964, 620], [956, 608]], width: 9 }],
    },
  );

  // 17. Jourilan, Stratem & Free Lands (clean open strait south of Korel!)
  const stratemCoast = sculptCoast(
    [
      [738, 678], [774, 670], [802, 682], [836, 682], [876, 660], [912, 638],
      [938, 654], [946, 688], [978, 722], [972, 756], [946, 782], [912, 796],
      [940, 816], [924, 844], [880, 858], [828, 862], [786, 844], [730, 814],
      [726, 772], [742, 738], [734, 704],
    ],
    {
      seed: 239,
      rough: 0.66,
      torn: 4,
      reach: 1.7,
      capes: [
        { path: [[912, 638], [924, 624]], width: 12 },
        { path: [[978, 722], [992, 728]], width: 12 },
      ],
      firths: [
        { path: [[912, 796], [892, 784]], width: 14 },
        { path: [[742, 738], [758, 742]], width: 12 },
      ],
    },
  );

  // 18. Assail & Bael (central neck widened east & west so Village of Mist has generous interior margins at all zooms!)
  const assailCoast = sculptCoast(
    [
      [1056, 488], [1096, 466], [1148, 460], [1202, 472], [1224, 500], [1204, 534],
      [1178, 544], [1200, 572], [1238, 576], [1228, 614], [1202, 632], [1218, 654],
      [1206, 690], [1214, 716], [1196, 742], [1174, 752], [1180, 776], [1152, 790],
      [1128, 786], [1116, 772], [1098, 790], [1068, 774], [1054, 740], [1066, 714],
      [1052, 686], [1080, 656], [1104, 628], [1114, 594], [1116, 556], [1092, 528],
      [1052, 504],
    ],
    {
      seed: 241,
      rough: 0.72,
      torn: 5,
      reach: 1.55,
      capes: [
        { path: [[1238, 576], [1252, 570]], width: 14 },
        { path: [[1214, 716], [1226, 724]], width: 12 },
        { path: [[1098, 790], [1090, 800]], width: 11 },
      ],
      firths: [
        { path: [[1178, 544], [1162, 534]], width: 11 },
        { path: [[1174, 752], [1154, 748]], width: 12 },
        { path: [[1066, 714], [1082, 716]], width: 11 },
      ],
    },
  );

  const coast = [
    sevenCitiesCoast, otataralCoast, sepikCoast, genabackisCoast, segulehCoast,
    spawnsCoast, genostelCoast, quonTaliCoast, falarWest, falarSkerry, falarMid,
    falarSouth, falarEast, kartoolCoast, napCoast, malazCoast, driftAvaliiCoast,
    letherCoast, maidenFortCoast, jacurukuCoast, korelNorthCoast, remnantIsleCoast,
    skyTowerCoast, protectorIsleCoast, fistCoast, stratemCoast, assailCoast,
  ];

  // Articulated Inland Lakes: Lake Azur (Genabackis), Sinker Lake (Otataral Island), Fist Sea (Fist)
  const lakes = [
    sculptCoast(
      [[994, 248], [1010, 238], [1028, 242], [1036, 254], [1028, 266], [1010, 270], [994, 262], [990, 254]],
      { seed: 307, rough: 0.65, torn: 1, reach: 1.1 },
    ),
    sculptCoast(
      [[842, 160], [852, 156], [858, 166], [852, 174], [840, 172], [838, 164]],
      { seed: 311, rough: 0.55, torn: 0, reach: 1.0 },
    ),
    sculptCoast(
      [[938, 560], [952, 554], [962, 564], [956, 576], [942, 576], [934, 568]],
      { seed: 313, rough: 0.58, torn: 0, reach: 1.0 },
    ),
  ];

  // Natural Meandering Rivers + Tributaries (rich organic S-curves, strict source -> mouth, ZERO ridge crossings!)
  const rawRivers = [
    // Seven Cities: River Vathar (meanders east of Raraku to Aren Bay) + tributary
    { pts: [[696, 224], [702, 242], [692, 264], [698, 296]], seed: 501, amp: 5.2 },
    { pts: [[674, 244], [686, 250], [696, 258]], seed: 503, amp: 2.6 },
    // Seven Cities: Sekala River (meanders east to Hissar Bay)
    { pts: [[732, 206], [750, 212], [762, 226], [776, 238]], seed: 509, amp: 4.0 },
    // Seven Cities: Jhag Odhan western river (well east of SEVEN CITIES title!)
    { pts: [[568, 248], [556, 270], [562, 294], [546, 320]], seed: 511, amp: 5.4 },
    // Genabackis: Lake Azur west outflow -> Seeker's Deep
    { pts: [[992, 258], [972, 268], [954, 274], [936, 282]], seed: 521, amp: 4.0 },
    // Genabackis: Catlin River (south of Capustan to the east coast) + tributary
    { pts: [[1042, 320], [1060, 326], [1078, 324], [1096, 316]], seed: 523, amp: 4.0 },
    { pts: [[1058, 350], [1067, 338], [1078, 324]], seed: 527, amp: 2.0 },
    // Genabackis: Northern Silver Lake river + eastern highland tributary (eased south with northern shore!)
    { pts: [[1052, 166], [1034, 154], [1024, 138], [1006, 120]], seed: 531, amp: 5.0 },
    { pts: [[1064, 148], [1044, 144], [1028, 140]], seed: 532, amp: 2.6 },
    // Genabackis: Southern meandering river + western tributary (clear of GENABACKIS title!)
    { pts: [[1028, 344], [1040, 368], [1032, 398], [1048, 440]], seed: 533, amp: 6.5 },
    { pts: [[1016, 372], [1028, 376], [1036, 384]], seed: 535, amp: 2.4 },
    // Quon Tali: Unta main river (cleanly below QUON TALI & above City of Cawn!) + western branch bent well WEST of Li Heng!
    { pts: [[644, 464], [686, 460], [728, 458], [762, 472], [784, 482]], seed: 541, amp: 3.0 },
    { pts: [[632, 468], [622, 496], [620, 518], [628, 536]], seed: 547, amp: 2.4 },
    // Lether & Kolanse: Lether River, Bolkando River (starts SW south of Bluerose & Kalse Rooted, flows west of Saphinand!), Kolanse River
    { pts: [[202, 624], [180, 636], [160, 652], [142, 674], [126, 682]], seed: 557, amp: 4.6 },
    { pts: [[238, 704], [244, 722], [264, 748], [268, 774], [260, 804]], seed: 563, amp: 4.0 },
    { pts: [[206, 708], [224, 722], [244, 730]], seed: 569, amp: 2.4 },
    { pts: [[448, 688], [464, 696], [480, 700], [496, 712]], seed: 571, amp: 3.8 },
    { pts: [[460, 678], [466, 688], [472, 696]], seed: 573, amp: 1.8 },
    // Jacuruku: meandering central river + northern tributary (strictly clear of Jakal Viharn & JACURUKU!)
    { pts: [[584, 696], [608, 704], [628, 732], [648, 742], [666, 756]], seed: 577, amp: 6.2 },
    { pts: [[624, 670], [620, 694], [620, 718]], seed: 579, amp: 3.2 },
    // Stratem: western river & meandering southern river + eastern tributary (west of STRATEM title!)
    { pts: [[806, 706], [780, 702], [756, 714], [732, 718]], seed: 587, amp: 4.5 },
    { pts: [[830, 774], [818, 804], [830, 834], [820, 864]], seed: 593, amp: 6.4 },
    { pts: [[856, 792], [840, 802], [824, 814]], seed: 595, amp: 2.8 },
    // Assail & Bael: northern river & meandering Bael river (bent cleanly WEST of Kurzan, east of BAEL!)
    { pts: [[1116, 512], [1140, 514], [1162, 524], [1176, 540]], seed: 599, amp: 3.8 },
    { pts: [[1134, 662], [1140, 694], [1136, 730], [1148, 760], [1140, 790]], seed: 601, amp: 5.4 },
    { pts: [[1112, 690], [1124, 700], [1138, 710]], seed: 603, amp: 2.4 },
  ];
  const rivers = rawRivers.map((r) => meanderRiver(r.pts, r.seed, r.amp));

  // Mountain Ridges (positioned strictly clear of ALL resting & zoomed labels and rivers!)
  const rawRidges = [
    // Seven Cities: NW ridge, far-west ridge (west of Nemil!), north central rim
    [[448, 240], [482, 232], [514, 232]],
    [[322, 248], [342, 266], [358, 286]],
    [[642, 162], [666, 154], [688, 154]],
    // Otataral Island spine
    [[820, 118], [838, 132], [852, 146]],
    // Genabackis: eastern highlands, western Pale hills, southern chain, SE spur
    [[1052, 194], [1062, 214], [1058, 236]],
    [[964, 224], [974, 236], [974, 248]],
    [[998, 326], [1004, 354], [998, 384]],
    [[1094, 370], [1120, 366], [1142, 364]],
    // Genostel: northern & southern highlands with generous open central parchment valley!
    [[1148, 212], [1172, 214], [1192, 220]],
    [[1146, 300], [1170, 304], [1190, 300]],
    // Quon Tali: northern highlands cleanly north of QUON TALI & south of Purage!
    [[668, 424], [692, 424], [716, 426]],
    [[734, 426], [756, 428]],
    // Lether & Kolanse: Hiroth range, Lether gap, Wastelands (west of Icarias!), eastern ridge (west/north of Estobanse & North Keep!)
    [[158, 586], [186, 578], [216, 582]],
    [[198, 632], [214, 634], [230, 638]],
    [[302, 634], [326, 630], [344, 632]],
    [[406, 630], [424, 630], [438, 632]],
    // Jacuruku: SW spine (strictly clear of Jakal Viharn, Anditi Pura & northern tributary!)
    [[556, 704], [570, 718], [582, 734]],
    // Korel: subtle central ridge (strictly clear of Stormwall, Kor, Lamentable Moll & KOREL!)
    [[806, 598], [824, 594]],
    // Stratem: western-central mountain chain ending well WEST of Toll's City!
    [[776, 738], [818, 732], [858, 734]],
    // Assail & Bael: NE Assail ridge (clear of Mantle Town!) & central Bael divide (north of Kurzan!)
    [[1190, 492], [1206, 502], [1214, 514]],
    [[1098, 634], [1132, 630], [1166, 634], [1194, 640]],
  ];
  const ridges = rawRidges.map((pts) => smooth(pts, 14).map((p) => p.map(round)));
  assertNoRiverRidgeCrossings(rivers, ridges);

  const rawHills = [
    [[586, 268], [612, 274], [634, 270]],
    [[984, 158], [1004, 152], [1024, 158]],
    [[292, 710], [320, 716], [346, 710]],
    [[796, 818], [818, 814], [840, 818]],
    [[1080, 764], [1100, 770], [1120, 764]],
  ];
  const hills = rawHills.map((pts) => smooth(pts, 14).map((p) => p.map(round)));

  // Multi-lobed organic woodland polygons (Li Heng & Hiroth Village stand in wide open clearings!)
  const forests = [
    organicForest([[618, 250], [632, 240], [648, 244], [658, 256], [650, 270], [634, 272], [622, 266], [612, 258]], 401),
    organicForest([[966, 174], [982, 160], [1006, 160], [1028, 168], [1036, 182], [1024, 196], [1006, 200], [988, 194], [972, 198], [960, 184]], 409),
    // Quon Tali: SW woodland trimmed west of x=634 so Li Heng sits on 100% open meadow with zero trees or river!
    organicForest([[606, 506], [618, 498], [628, 504], [632, 516], [628, 526], [616, 530], [606, 522], [602, 514]], 419),
    // Lether: eastern Hiroth woodland (shifted +34u E / -14u N with Lether, cleanly east of Hiroth Village!)
    organicForest([[198, 550], [210, 536], [230, 544], [248, 556], [254, 572], [236, 584], [216, 580], [200, 570], [194, 560]], 421),
    // Jacuruku: Himatan jungle cleanly SE of Jakal Viharn
    organicForest([[614, 710], [632, 702], [650, 714], [654, 736], [642, 754], [622, 754], [608, 738], [606, 722]], 431),
    // Stratem: NE coastal forest
    organicForest([[878, 678], [898, 658], [918, 648], [934, 666], [936, 692], [920, 708], [898, 706], [882, 694]], 433),
  ];

  // Authentic Desert Basins: vast central RARAKU in Seven Cities, western Odhan dryland, GLASS DESERT in Kolanse, Great Dry in Stratem
  const deserts = [
    // Central Seven Cities: RARAKU (grand central desert basin!)
    sculptCoast(
      [[626, 200], [646, 184], [678, 182], [704, 194], [710, 216], [696, 238], [666, 244], [636, 236], [620, 218]],
      { seed: 439, rough: 0.72, torn: 1, reach: 1.5 },
    ),
    // Western Seven Cities: dry Jhag Odhan steppes
    sculptCoast(
      [[454, 256], [504, 246], [548, 256], [556, 286], [516, 298], [468, 290], [446, 274]],
      { seed: 443, rough: 0.72, torn: 1, reach: 1.6 },
    ),
    // Central Kolanse: GLASS DESERT (shifted cleanly with Lether & Kolanse!)
    sculptCoast(
      [[340, 664], [372, 652], [408, 656], [426, 682], [420, 720], [390, 738], [352, 730], [332, 700]],
      { seed: 449, rough: 0.72, torn: 1, reach: 1.55 },
    ),
    // Stratem: Great Dry
    sculptCoast(
      [[844, 750], [884, 740], [922, 754], [916, 778], [876, 786], [838, 772]],
      { seed: 457, rough: 0.7, torn: 1, reach: 1.5 },
    ),
  ];

  const marshes = [
    organicPatch([[426, 636], [452, 634], [462, 648], [446, 658], [422, 650]], 461, 0.56),
    organicPatch([[958, 198], [978, 192], [988, 208], [974, 222], [954, 214]], 463, 0.58),
  ];

  // Permanent overland imperial roads + FULLY CONNECTED end-to-end maritime sea lanes (NO floating ocean ends!)
  const roads = [
    // Seven Cities: Aren -> River Vathar -> Ubaryd -> G'danisban -> Ehrlitan
    { kind: "highway", minZoom: 1, points: [[690, 276], [684, 254], [696, 236], [716, 226], [728, 198], [726, 172], [722, 146]] },
    // Seven Cities: Y'Ghatan -> Ugarat -> Raraku north skirt -> G'danisban -> Karashimesh -> Hissar
    { kind: "road", minZoom: 1, points: [[584, 168], [596, 206], [634, 192], [682, 184], [728, 198], [752, 204], [776, 224]] },
    // Genabackis: Genabaris -> Pale -> (west & south of Lake Azur) -> Darujhistan -> Bastion -> Morn
    { kind: "highway", minZoom: 1, points: [[982, 146], [990, 170], [994, 194], [996, 214], [978, 252], [984, 274], [1002, 274], [1014, 298], [1022, 326], [1014, 364], [1004, 404]] },
    // Genabackis: Darujhistan -> SE INLAND Capustan -> Coral (generous separation from Lake Azur & Darujhistan!)
    { kind: "road", minZoom: 1, points: [[1002, 274], [1028, 290], [1054, 304], [1062, 324], [1070, 344]] },
    // Quon Tali: City of Quon -> Li Heng -> Itko Kan -> (dense collinear segments!) -> Cawn -> Unta
    { kind: "highway", minZoom: 1, points: [[614, 474], [652, 480], [690, 492], [700, 516], [716, 500], [732, 484], [753, 475], [774, 466]] },
    // Lether & Kolanse: Trate -> Letheras -> Bluerose -> Drene -> Kalse Rooted -> south Glass Desert skirt -> Kolanse
    { kind: "highway", minZoom: 1, points: [[138, 606], [148, 630], [160, 652], [190, 666], [218, 682], [240, 666], [262, 650], [292, 664], [324, 686], [356, 714], [394, 718], [434, 715], [470, 712]] },
    // Lether south: Letheras -> Truce -> Bolkando (clean SE label wedge for Letheras!)
    { kind: "road", minZoom: 1, points: [[160, 652], [158, 688], [218, 728], [246, 738], [272, 748]] },
    // Stratem: Ring City -> Farrog -> Iron Citadel & Farrog -> Great Dry -> Toll's City
    { kind: "road", minZoom: 1, points: [[776, 686], [794, 734], [812, 782], [832, 814], [852, 842]] },
    { kind: "track", minZoom: 1.5, points: [[812, 782], [848, 768], [882, 756], [918, 770], [952, 742]] },
    // Primary imperial sea lanes (100% open water, EVERY lane anchored port-to-port — ZERO mid-ocean dead ends!)
    { kind: "sealane", minZoom: 1, points: [[790, 466], [846, 434], [888, 344], [912, 224], [948, 152], [978, 146]] },
    { kind: "sealane", minZoom: 1, points: [[790, 466], [834, 404], [826, 314], [758, 296], [704, 286]] },
    { kind: "sealane", minZoom: 1, points: [[786, 548], [748, 568], [676, 578], [588, 586], [516, 594], [430, 598], [332, 594], [268, 568], [222, 512], [164, 520], [104, 576], [98, 636], [128, 656]] },
    { kind: "sealane", minZoom: 1, points: [[588, 586], [570, 616], [564, 646]] },
  ];

  return { coast, lakes, rivers, ridges, hills, forests, deserts, marshes, roads };
}

// ── 3. World Gazetteer (100% Grounded in sources/malazan/geography.json) ─────

const WORLD_PLACES = {
  // ── Seven Cities & Otataral Island
  yghatan:          { at: [584, 168], offset: [10, -4],  major: true, kind: "ruin" },
  gdanisban:        { at: [728, 198], offset: [0, -11],  major: true, kind: "city" },
  ehrlitan:         { at: [722, 146], offset: [-10, -10], major: true, kind: "port" },
  hissar:           { at: [776, 224], offset: [12, 4],   major: true, kind: "port" },
  aren:             { at: [690, 276], offset: [-12, -8], major: true, kind: "fortress" },
  ugarat:           { at: [596, 206], offset: [-10, 8],  minZoom: 1.85, kind: "city" },
  ubaryd:           { at: [716, 226], offset: [10, 8],   minZoom: 1.85, kind: "city" },
  karashimesh:      { at: [752, 204], offset: [10, -6],  minZoom: 2.05, kind: "city" },
  panpotsun:        { at: [750, 166], offset: [-10, -6], minZoom: 2.0,  kind: "city" },
  "river-vathar":   { at: [696, 236], offset: [-10, 6],  minZoom: 1.9,  kind: "landmark" },
  "sekala-river":   { at: [750, 224], offset: [0, -10],  minZoom: 2.15, kind: "landmark" },
  "dryj-spring":    { at: [764, 232], offset: [10, 8],   minZoom: 2.3,  kind: "camp" },
  "gelor-ridge":    { at: [728, 214], offset: [10, -4],  minZoom: 2.25, kind: "landmark" },
  "aren-way":       { at: [686, 260], offset: [-10, -4], minZoom: 2.3,  kind: "landmark" },
  tremorlor:        { at: [682, 204], offset: [10, -6],  minZoom: 2.15, kind: "ruin" },
  "jhag-odhan":     { at: [476, 256], offset: [0, 12],   minZoom: 1.8,  kind: "landmark" },
  "gila-outpost":   { at: [594, 246], offset: [10, 4],   minZoom: 2.05, kind: "fortress" },
  karakarang:       { at: [818, 98],  offset: [10, -6],  minZoom: 1.8,  kind: "port" },
  "rutu-jelba":     { at: [802, 130], offset: [10, 4],   minZoom: 1.85, kind: "port" },
  skullcup:         { at: [826, 168], offset: [-15, 4],  minZoom: 1.85, kind: "camp" },
  "dosin-pali":     { at: [852, 184], offset: [10, 6],   minZoom: 1.95, kind: "port" },
  "olphara-peninsula": { at: [556, 124], offset: [0, -19], minZoom: 2.0, kind: "landmark" },
  "anibar-forest":  { at: [562, 232], offset: [0, 12],   minZoom: 1.9,  kind: "landmark", displayName: "Anibar Forest" },
  sepik:            { at: [498, 154], offset: [14, 0],   minZoom: 1.9,  kind: "port" },
  nemil:            { at: [388, 256], offset: [-10, -6], minZoom: 1.85, kind: "city" },
  "shal-morzinn":   { at: [344, 344], offset: [10, 4],   minZoom: 1.85, kind: "city" },
  cabal:            { at: [316, 330], offset: [-10, 4],  minZoom: 2.05, kind: "landmark" },

  // ── Genabackis & Genostel (Genabaris lifted slightly NW clear of incoming sea route; Town of Silver Lake in open sea north!)
  genabaris:        { at: [982, 146], offset: [-14, -6], major: true, kind: "port" },
  pale:             { at: [996, 214], offset: [-10, -4], major: true, kind: "fortress" },
  darujhistan:      { at: [1002, 274], offset: [0, 16],  major: true, kind: "capital" },
  capustan:         { at: [1054, 304], offset: [0, -13], major: true, kind: "city" },
  "city-of-coral":  { at: [1070, 344], offset: [-12, 2],  major: true, kind: "port" },
  "silver-lake-town": { at: [1032, 130], offset: [0, -18], minZoom: 1.75, kind: "city" },
  culvern:          { at: [1038, 154], offset: [10, 4],  minZoom: 1.85, kind: "city" },
  nathilog:         { at: [966, 168], offset: [-10, 4],  minZoom: 1.9,  kind: "port" },
  mott:             { at: [1006, 170], offset: [10, 6],  minZoom: 1.95, kind: "city" },
  blued:            { at: [1050, 168], offset: [10, 4],  minZoom: 2.0,  kind: "city" },
  saltoan:          { at: [1042, 250], offset: [10, -8], minZoom: 2.1,  kind: "city" },
  "catlin-river":   { at: [1060, 326], offset: [10, -6], minZoom: 2.2,  kind: "landmark" },
  bastion:          { at: [1022, 326], offset: [-10, 4], minZoom: 1.85, kind: "city" },
  callows:          { at: [978, 352], offset: [-10, 4],  minZoom: 1.9,  kind: "city" },
  morn:             { at: [1004, 404], offset: [-10, 6], minZoom: 1.85, kind: "ruin" },
  elingarth:        { at: [1132, 406], offset: [10, 6],  minZoom: 1.75, kind: "city" },
  "forgotten-holding": { at: [1108, 416], offset: [-10, 6], minZoom: 2.1, kind: "landmark" },
  "seguleh-island": { at: [938, 412], offset: [-17, 0],  minZoom: 1.85, kind: "landmark", displayName: "Seguleh Island" },
  spawns:           { at: [1132, 436], offset: [10, 4],  minZoom: 2.0,  kind: "landmark" },
  maiten:           { at: [966, 292], offset: [-10, 4], minZoom: 2.05, kind: "city" },

  // ── Quon Tali, Falar & Malaz Island (Li Heng clear of river/forest/route, City of Cawn NW clear of route & coast, Dariyal clear of Nap coast!)
  unta:             { at: [774, 466], offset: [-10, -10], major: true, kind: "capital" },
  "li-heng":        { at: [690, 492], offset: [-10, 10], major: true, kind: "city" },
  "malaz-city":     { at: [802, 538], offset: [16, 2],   major: true, kind: "port" },
  "western-quon":   { at: [614, 474], offset: [-16, 0],  major: true, kind: "city" },
  tali:             { at: [622, 434], offset: [-10, -4], minZoom: 1.9,  kind: "city" },
  "itko-kan":       { at: [700, 516], offset: [-12, 12], minZoom: 1.8,  kind: "port" },
  cawn:             { at: [732, 484], offset: [-6, -12], minZoom: 2.05, kind: "city" },
  gris:             { at: [772, 440], offset: [10, -6],  minZoom: 1.95, kind: "city" },
  purage:           { at: [648, 418], offset: [10, -6],  minZoom: 2.0,  kind: "city" },
  "kartool-2":      { at: [834, 486], offset: [18, 4],   minZoom: 1.8,  kind: "port" },
  dariyal:          { at: [726, 526], offset: [0, 18],   minZoom: 1.85, kind: "port" },
  deadhouse:        { at: [788, 544], offset: [10, 8],   minZoom: 4.6,  kind: "landmark" },
  "mocks-hold":     { at: [778, 528], offset: [0, -12],  minZoom: 2.35, kind: "fortress" },
  "drift-avalii":   { at: [566, 562], offset: [-10, 4],  minZoom: 1.75, kind: "fortress" },
  falar:            { at: [636, 364], offset: [-17, 2],  minZoom: 1.8,  kind: "port" },
  delanss:          { at: [714, 396], offset: [-14, 0],  minZoom: 1.85, kind: "port" },
  strike:           { at: [792, 372], offset: [17, 4],   minZoom: 1.95, kind: "port" },
  "curaca-2":       { at: [728, 342], offset: [6, -19],  minZoom: 2.0,  kind: "port", displayName: "Curaca Island" },
  "seti-plains":    { at: [646, 462], offset: [0, -10],  minZoom: 2.15, kind: "landmark" },

  // ── Lether & Kolanse (wide clear spacing for Bluerose/Drene/Kalse Rooted/Saphinand, zero river slash, crisp mark pairing!)
  letheras:         { at: [160, 652], offset: [11, 4],   major: true, kind: "capital" },
  trate:            { at: [138, 606], offset: [-15, -2], major: true, kind: "port" },
  bolkando:         { at: [272, 748], offset: [10, 4],   major: true, kind: "city" },
  kolanse:          { at: [470, 712], offset: [0, 16],   major: true, kind: "city" },
  "hiroth-village": { at: [166, 554], offset: [-12, -10], minZoom: 1.8, kind: "city", displayName: "Hiroth Village" },
  "second-maiden-fort": { at: [104, 758], offset: [0, 19], minZoom: 2.35, kind: "fortress" },
  "bluerose-2":     { at: [218, 682], offset: [-10, 10], minZoom: 1.85, kind: "city" },
  drene:            { at: [262, 650], offset: [0, -11],  minZoom: 1.8,  kind: "city" },
  truce:            { at: [218, 728], offset: [10, 4],   minZoom: 1.9,  kind: "city" },
  saphinand:        { at: [294, 718], offset: [10, 4],   minZoom: 1.9,  kind: "city" },
  awldan:           { at: [292, 664], offset: [0, -11],  minZoom: 3.1,  kind: "landmark" },
  "kalse-rooted":   { at: [324, 686], offset: [-10, 4],  minZoom: 2.0,  kind: "fortress" },
  "wastelands-3":   { at: [358, 746], offset: [0, 12],   minZoom: 2.5,  kind: "landmark" },
  icarias:          { at: [358, 652], offset: [0, -10],  minZoom: 1.95, kind: "ruin" },
  estobanse:        { at: [422, 678], offset: [0, 14],   minZoom: 2.0,  kind: "city" },
  "strongest-fortress-in-estobanse": { at: [464, 668], offset: [-10, -10], minZoom: 2.5, kind: "fortress" },
  spire:            { at: [488, 700], offset: [14, 4],   minZoom: 2.5,  kind: "ruin" },

  // ── Jacuruku
  "anditi-pura":    { at: [564, 650], offset: [-14, -6], major: true, kind: "city" },
  "jakal-viharn":   { at: [578, 682], offset: [10, 4],   major: true, kind: "ruin" },
  "chanar-keep":    { at: [592, 720], offset: [0, 12],   minZoom: 2.1,  kind: "fortress" },
  himatan:          { at: [634, 718], offset: [0, 12],   minZoom: 2.2,  kind: "landmark" },
  "thaumaturg-territory": { at: [598, 738], offset: [0, 8], minZoom: 2.6, kind: "landmark", displayName: "Thaumaturg Territory" },

  // ── Korel & Fist (Kor NW coast & Lamentable Moll E headland clearly paired with own anchors; all coastal labels off shores!)
  stormwall:        { at: [770, 594], offset: [-14, -8], major: true, kind: "fortress" },
  paliss:           { at: [936, 582], offset: [0, 14],   major: true, kind: "capital" },
  skytower:         { at: [828, 640], offset: [17, 6],   minZoom: 1.75, kind: "fortress", displayName: "Sky Tower" },
  "remnant-isle":   { at: [826, 624], offset: [16, -2],  minZoom: 2.15, kind: "landmark" },
  storm:            { at: [738, 634], offset: [8, -6],   minZoom: 1.9,  kind: "city" },
  shelter:          { at: [768, 616], offset: [10, 4],   minZoom: 2.5,  kind: "fortress" },
  kor:              { at: [792, 578], offset: [-10, -14], minZoom: 1.9, kind: "port" },
  "lamentable-moll": { at: [854, 572], offset: [0, 13],  minZoom: 1.95, kind: "port" },
  "theft-2":        { at: [850, 606], offset: [8, 2],    minZoom: 2.45, kind: "landmark" },
  banith:           { at: [938, 612], offset: [8, 16],   minZoom: 1.9,  kind: "port" },
  aamil:            { at: [982, 572], offset: [10, 4],   minZoom: 1.9,  kind: "port" },
  thol:             { at: [972, 546], offset: [10, -4],  minZoom: 2.35, kind: "temple" },
  "fortress-of-the-three-sisters": { at: [968, 588], offset: [10, 6], minZoom: 2.2, kind: "fortress" },

  // ── Stratem & Free Lands (Jour cleanly inland!)
  "ring-3":         { at: [776, 686], offset: [10, 4],   major: true, kind: "city", displayName: "Ring City" },
  "tolls-city":     { at: [952, 742], offset: [-10, 6],  major: true, kind: "port" },
  farrog:           { at: [812, 782], offset: [-10, 4],  major: true, kind: "city" },
  "iron-citadel":   { at: [852, 842], offset: [-10, 6],  minZoom: 2.0,  kind: "fortress" },
  jour:             { at: [758, 682], offset: [10, 2],   minZoom: 1.9,  kind: "city" },
  jourilan:         { at: [782, 718], offset: [10, 4],   minZoom: 2.0,  kind: "landmark" },
  "tolls-landing":  { at: [966, 728], offset: [10, -4],  minZoom: 2.1,  kind: "port" },
  quaint:           { at: [918, 770], offset: [10, 6],   minZoom: 1.85, kind: "city" },
  "great-dry":      { at: [882, 756], offset: [-10, -4], minZoom: 1.9,  kind: "landmark" },
  "crackd-pot-trail": { at: [898, 766], offset: [10, -4], minZoom: 2.2, kind: "landmark" },

  // ── Assail & Bael (Village of Mist centered inside widened neck; Kurzan cleanly east of Bael river!)
  "mantle-2":       { at: [1146, 496], offset: [0, -12],  major: true, kind: "port", displayName: "Mantle Town" },
  mist:             { at: [1168, 584], offset: [0, 13],   major: true, kind: "city" },
  kurzan:           { at: [1174, 680], offset: [0, 14],   major: true, kind: "city" },
  "exile-keep":     { at: [1136, 594], offset: [10, 4],   minZoom: 2.0,  kind: "fortress" },
  "iceblood-holdings": { at: [1082, 488], offset: [-15, -8], minZoom: 1.85, kind: "landmark" },
  "bone-peninsula": { at: [1170, 566], offset: [10, 4],   minZoom: 2.05, kind: "landmark" },
  "weeping-plains": { at: [1116, 702], offset: [-10, 4],  minZoom: 1.95, kind: "landmark" },
};

const ESTIMATE_PLACES = {
  "seven-cities":       { at: [642, 206], minZoom: 2.1 },
  raraku:               { at: [666, 214], minZoom: 2.1 },
  "glass-desert":       { at: [384, 694], minZoom: 2.1 },
  genabackis:           { at: [1032, 198], minZoom: 2.1 },
  "quon-tali":          { at: [700, 466], minZoom: 2.1 },
  malaz:                { at: [780, 540], minZoom: 2.2 },
  lether:               { at: [172, 680], minZoom: 2.1 },
  korel:                { at: [792, 616], minZoom: 2.1 },
  "fist-6":             { at: [950, 550], minZoom: 2.1 },
  jacuruku:             { at: [592, 742], minZoom: 2.1 },
  stratem:              { at: [862, 810], minZoom: 2.0 },
  assail:               { at: [1108, 524], minZoom: 2.1 },
  "bael-lands":         { at: [1132, 742], minZoom: 2.1 },
  "sea-south-of-malaz": { at: [764, 574], minZoom: 2.1 },
  suncurl:              { at: [948, 646], minZoom: 2.1 },
  "laughters-end":      { at: [998, 668], minZoom: 2.1 },
};

const LANDMASS_OF = {
  yghatan: "seven-cities", gdanisban: "seven-cities", ehrlitan: "seven-cities", hissar: "seven-cities",
  aren: "seven-cities", raraku: "seven-cities", ugarat: "seven-cities", ubaryd: "seven-cities",
  karashimesh: "seven-cities", panpotsun: "seven-cities", "river-vathar": "seven-cities",
  "sekala-river": "seven-cities", "dryj-spring": "seven-cities", "gelor-ridge": "seven-cities",
  "aren-way": "seven-cities", tremorlor: "seven-cities", "jhag-odhan": "seven-cities",
  "gila-outpost": "seven-cities", "olphara-peninsula": "seven-cities", "anibar-forest": "seven-cities",
  nemil: "seven-cities", "shal-morzinn": "seven-cities", cabal: "seven-cities", "seven-cities": "seven-cities",
  karakarang: "otataral", "rutu-jelba": "otataral", skullcup: "otataral", "dosin-pali": "otataral",
  sepik: "sepik",
  genabaris: "genabackis", pale: "genabackis", darujhistan: "genabackis", capustan: "genabackis",
  "city-of-coral": "genabackis", "silver-lake-town": "genabackis", culvern: "genabackis",
  nathilog: "genabackis", mott: "genabackis", blued: "genabackis", saltoan: "genabackis",
  "catlin-river": "genabackis", bastion: "genabackis", callows: "genabackis", morn: "genabackis",
  elingarth: "genabackis", "forgotten-holding": "genabackis", maiten: "genabackis", genabackis: "genabackis",
  "seguleh-island": "seguleh", spawns: "spawns",
  unta: "quon-tali", "li-heng": "quon-tali", "western-quon": "quon-tali", tali: "quon-tali",
  "itko-kan": "quon-tali", cawn: "quon-tali", gris: "quon-tali", purage: "quon-tali",
  "seti-plains": "quon-tali", "quon-tali": "quon-tali",
  "malaz-city": "malaz", deadhouse: "malaz", "mocks-hold": "malaz", malaz: "malaz",
  "kartool-2": "kartool", dariyal: "nap", "drift-avalii": "drift-avalii",
  falar: "falar-w", "curaca-2": "falar-m", delanss: "falar-s", strike: "falar-e",
  letheras: "lether", trate: "lether", bolkando: "lether", kolanse: "lether",
  "hiroth-village": "lether", "bluerose-2": "lether", drene: "lether", truce: "lether",
  saphinand: "lether", awldan: "lether", "kalse-rooted": "lether", "wastelands-3": "lether",
  "glass-desert": "lether", icarias: "lether", estobanse: "lether",
  "strongest-fortress-in-estobanse": "lether", spire: "lether", lether: "lether",
  "second-maiden-fort": "maiden-fort",
  "anditi-pura": "jacuruku", "jakal-viharn": "jacuruku", "chanar-keep": "jacuruku",
  himatan: "jacuruku", "thaumaturg-territory": "jacuruku", jacuruku: "jacuruku",
  stormwall: "korel", storm: "korel", shelter: "korel", kor: "korel",
  "lamentable-moll": "korel", "theft-2": "korel", korel: "korel",
  skytower: "skytower", "remnant-isle": "remnant-isle",
  paliss: "fist", banith: "fist", aamil: "fist", thol: "fist",
  "fortress-of-the-three-sisters": "fist", "fist-6": "fist",
  "ring-3": "stratem", "tolls-city": "stratem", "iron-citadel": "stratem", jour: "stratem",
  jourilan: "stratem", "tolls-landing": "stratem", quaint: "stratem", "great-dry": "stratem",
  "crackd-pot-trail": "stratem", farrog: "stratem", stratem: "stratem",
  "mantle-2": "assail", "exile-keep": "assail", kurzan: "assail", "iceblood-holdings": "assail",
  mist: "assail", "bone-peninsula": "assail", "weeping-plains": "assail",
  assail: "assail", "bael-lands": "assail",
  "sea-south-of-malaz": "sea", suncurl: "sea", "laughters-end": "sea",
};

const REGIONS = {
  "Seven Cities": [235, 68, 660, 345],
  "Genabackis": [918, 64, 464, 396],
  "Quon Tali": [535, 322, 315, 260],
  "Lether & Kolanse": [30, 508, 492, 354],
  "Korel & Fist": [712, 520, 288, 160],
  "Jacuruku": [520, 614, 166, 186],
  "Assail & Bael": [1048, 460, 290, 382],
  "Stratem & Free Lands": [704, 648, 302, 240],
};

// Macro geographic plate titles (ALL >= 15u, strictly clear of coasts, roads, mountains, rivers & resting marks!)
function buildTitles(say, sheet) {
  const [tx, ty, tw] = TITLE_BOX;
  const tm = round(tx + tw / 2);
  return {
    // Framed NW Museum Title Plaque (all >= 15u, zero small-type warnings!)
    [curly(sheet.name)]: { at: [tm, ty + 34], size: 21, kind: "polity" },
    [say("plaque-sub")]: { at: [tm, ty + 62], size: 15, kind: "plain" },
    [say("plaque-author")]: { at: [tm, ty + 97], size: 15, kind: "plain" },
    "Positions are estimated": { at: [tm, ty + 117], size: 15, kind: "plain" },

    // Continental & regional titles (calm lowland plains/valleys — ZERO overlap with mountains, rivers, roads, or coasts!)
    "Seven Cities": [466, 286, 0, 20, "polity"],
    "Genabackis": [1092, 398, 0, 15, "polity"],
    "Quon Tali": [676, 446, 0, 16, "polity"],
    "Lether": [212, 608, 0, 17, "polity"],
    "Kolanse": [442, 758, 0, 17, "polity"],
    "Jacuruku": [596, 754, 0, 15, "polity"],
    "Korel": [804, 610, -18, 15, "polity"],
    [say("title-fist")]: [944, 546, 0, 15, "polity"],
    "Stratem": [886, 824, 0, 16, "polity"],
    "Assail": [1116, 524, 0, 15, "polity"],
    [say("title-bael")]: [1094, 734, 0, 17, "polity"],
    "Genostel": [1168, 260, 0, 15, "polity"],

    // Key resting geographic features (deserts, lakes, island chains — crisp & unmistakable at 1x!)
    "Raraku": [666, 214, 0, 15, "desert"],
    "Glass Desert": [376, 692, 0, 15, "desert"],
    "Lake Azur": [1024, 232, 0, 15, "sea"],
    "Otataral Island": [834, 68, 0, 15, "plain"],
    "Falari Isles": [658, 320, 0, 15, "plain"],

    // Ocean & sea titles (strictly over open water!)
    "Sea of Dryjina": [540, 62, 0, 16, "sea"],
    "Seeker’s Deep": [866, 294, -62, 16, "sea"],
    "Reacher’s Ocean": [936, 464, 0, 16, "sea"],
    "Rivan Sea": [1192, 434, 0, 15, "sea"],
    "Bloodmare Ocean": [1026, 684, 66, 16, "sea"],
    "Sea of Hate": [1322, 560, 0, 15, "sea"],
    "Sea of Storms": [636, 574, 0, 15, "sea"],
    "Cragg Ocean": [474, 444, -14, 16, "sea"],
    "White Spires Sea": [584, 882, 0, 16, "sea"],
    "Dracons Sea": [136, 846, 0, 15, "sea"],
    "Western Explorer’s Sea": [174, 432, 0, 16, "sea"],
    "Southern Rust Sea": [1186, 134, 0, 15, "sea"],
  };
}

// ── 4. Five Toggleable Dynamic Overlays (defaultOn: false) ───────────────────

function buildOverlays(say) {
  return [
    {
      id: "chain-of-dogs-whirlwind",
      label: say("ov-chain-label"),
      note: say("ov-chain-note"),
      defaultOn: false,
      kind: "front",
      color: "#9a3524",
      polygons: [
        {
          points: [[624, 178], [728, 172], [780, 198], [774, 238], [716, 256], [646, 256], [616, 218]],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[776, 224], [764, 232], [750, 218], [722, 214], [716, 226], [696, 236], [686, 260], [690, 276]],
          width: 2.2,
          smooth: true,
          label: say("ov-chain-line"),
        },
      ],
    },
    {
      id: "pannion-domin-coral",
      label: say("ov-pannion-label"),
      note: say("ov-pannion-note"),
      defaultOn: false,
      kind: "front",
      color: "#7c2638",
      polygons: [
        {
          points: [[974, 288], [1082, 266], [1098, 336], [1062, 392], [982, 384], [954, 336]],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[996, 214], [1022, 236], [1048, 250], [1066, 306], [1082, 346]],
          width: 2.2,
          smooth: true,
          label: say("ov-pannion-line"),
        },
      ],
    },
    {
      id: "edur-conquest-bonehunters",
      label: say("ov-edur-label"),
      note: say("ov-edur-note"),
      defaultOn: false,
      kind: "route",
      color: "#2b5e7c",
      polygons: [
        {
          points: [[110, 552], [250, 544], [266, 622], [216, 690], [132, 694], [108, 636]],
          opacity: 0.11,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        { points: [[166, 554], [148, 580], [138, 606], [160, 652]], width: 1.9, dash: [5, 3], smooth: true },
        {
          points: [[160, 652], [218, 682], [262, 650], [292, 664], [324, 686], [394, 718], [470, 712]],
          width: 2.2,
          smooth: true,
          label: say("ov-edur-line"),
        },
      ],
    },
    {
      id: "korel-stormwall-front",
      label: say("ov-korel-label"),
      note: say("ov-korel-note"),
      defaultOn: false,
      kind: "barrier",
      color: "#205a6c",
      polygons: [
        {
          points: [[720, 602], [794, 560], [876, 542], [898, 572], [840, 616], [742, 648]],
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[738, 634], [768, 616], [770, 594], [790, 584], [850, 572]],
          width: 2.4,
          smooth: true,
          label: say("ov-korel-line"),
        },
      ],
    },
    {
      id: "azath-warren-thresholds",
      label: say("ov-azath-label"),
      note: say("ov-azath-note"),
      defaultOn: false,
      kind: "current",
      color: "#5d3b78",
      lines: [
        { points: [[786, 546], [740, 356], [682, 204]], width: 1.7, dash: [6, 4], smooth: true },
        { points: [[682, 204], [852, 224], [1002, 274]], width: 1.7, dash: [6, 4], smooth: true },
        { points: [[788, 544], [484, 586], [160, 652]], width: 1.7, dash: [6, 4], smooth: true, label: say("ov-azath-line") },
      ],
      markers: [
        { at: [788, 544], r: 5.2, kind: "portal", label: "Deadhouse" },
        { at: [682, 204], r: 5.2, kind: "portal", label: "Tremorlor" },
        { at: [1002, 274], r: 5.2, kind: "portal", label: "Darujhistan" },
        { at: [160, 652], r: 5.2, kind: "portal", label: "Letheras" },
      ],
    },
  ];
}

// ── 5. 29-Volume Roster, Unbroken Solo Journeys & Character Groups ───────────

const ROUTE_PALETTE = [
  "#8e2820", "#1f6874", "#7e3c6b", "#a8661d", "#335886", "#2f704e",
  "#6e4585", "#994c2c", "#2d6d64", "#6b5432", "#475978", "#883a4a",
];

const BOOK_META = {
  "gardens-of-the-moon": {
    file: "fallen-01.json", seriesKey: "series-fallen", timeKey: "time-1161-1163",
    leads: ["ganoes-paran", "crokus", "kruppe", "lorn", "rallick-nom", "sorry", "quick-ben", "kalam", "whiskeyjack", "tattersail", "toc-the-younger"],
    groups: [{ key: "grp-bridgeburners", entity_id: "bridgeburners", members: ["ganoes-paran", "whiskeyjack", "quick-ben", "kalam", "sorry"] }],
  },
  "deadhouse-gates": {
    file: "fallen-02.json", seriesKey: "series-fallen", timeKey: "time-1164",
    leads: ["duiker", "coltaine", "fiddler", "felisin-paran", "kalam", "heboric-2", "crokus", "mappo", "icarium", "sorry", "kulp"],
    groups: [{ key: "grp-chain", entity_id: "coltaines-chain-of-dogs", members: ["duiker", "coltaine"] }],
  },
  "memories-of-ice": {
    file: "fallen-03.json", seriesKey: "series-fallen", timeKey: "time-1164",
    leads: ["ganoes-paran", "quick-ben", "whiskeyjack", "gruntle", "itkovian", "toc-the-younger", "picker", "korlat", "stonny-menackis", "lady-envy"],
    groups: [{ key: "grp-bridgeburners", entity_id: "bridgeburners", members: ["ganoes-paran", "whiskeyjack", "quick-ben", "picker"] }],
  },
  "house-of-chains": {
    file: "fallen-04.json", seriesKey: "series-fallen", timeKey: "time-1164",
    leads: ["karsa-orlong", "fiddler", "kalam", "trull-sengar", "onrack", "lostara-yil", "torvald-nom", "gamet", "leoman", "crokus"],
    groups: [{ key: "grp-bonehunters", entity_id: "bonehunters", members: ["fiddler", "kalam", "lostara-yil", "gamet"] }],
  },
  "midnight-tides": {
    file: "fallen-05.json", seriesKey: "series-fallen", timeKey: "time-1159-edur",
    leads: ["trull-sengar", "udinaas", "seren-pedac", "fear-sengar", "tehol-beddict", "brys-beddict", "mael", "rhulad", "shurq-elalle", "hull-beddict"],
    groups: [],
  },
  "night-of-knives": {
    file: "empire-01.json", seriesKey: "series-empire", timeKey: "time-1154",
    leads: ["temper", "kiska", "tayschrenn", "dassem-ultor", "ferrule", "hattar", "corinn"],
    groups: [],
  },
  "the-bonehunters": {
    file: "fallen-06.json", seriesKey: "series-fallen", timeKey: "time-1164-1165",
    leads: ["tavore", "fiddler", "bottle", "ganoes-paran", "kalam", "sorry", "karsa-orlong", "crokus", "gesler", "quick-ben", "mappo", "anibar", "tiste-edur"],
    groups: [{ key: "grp-bonehunters", entity_id: "bonehunters", members: ["tavore", "fiddler", "bottle", "gesler", "quick-ben", "kalam"] }],
  },
  "reapers-gale": {
    file: "fallen-07.json", seriesKey: "series-fallen", timeKey: "time-1165",
    leads: ["fiddler", "seren-pedac", "udinaas", "silchas-ruin", "tehol-beddict", "mael", "redmask", "quick-ben", "hedge", "bruthen-trana"],
    groups: [{ key: "grp-bonehunters", entity_id: "bonehunters", members: ["fiddler", "quick-ben", "hedge"] }],
  },
  "return-of-the-crimson-guard": {
    file: "empire-02.json", seriesKey: "series-empire", timeKey: "time-1165",
    leads: ["kyle", "dassem-ultor", "ereko", "hurl", "ghelel-rhik-tayliin", "nait", "stalker-2", "storo", "ho", "rillish"],
    groups: [{ key: "grp-crimson-guard", entity_id: "crimson-guardsmen", members: ["kyle", "stalker-2", "storo"] }],
  },
  "toll-the-hounds": {
    file: "fallen-08.json", seriesKey: "series-fallen", timeKey: "time-1167",
    leads: ["nimander", "gruntle", "dassem-ultor", "antsy", "picker", "skintick", "clip", "torvald-nom", "master-quell", "faint", "crokus"],
    groups: [
      { key: "grp-bridgeburners", entity_id: "bridgeburners", members: ["antsy", "picker"] },
      { key: "grp-trygalle", entity_id: "trygalle-trade-guild", members: ["gruntle", "master-quell", "faint"] },
    ],
  },
  stonewielder: {
    file: "empire-03.json", seriesKey: "series-empire", timeKey: "time-1166-1167", limitsKey: "limits-stonewielder",
    leads: ["greymane", "kyle", "suth", "rillish", "ivanr", "blues", "iron-bars", "shellarr", "fingers", "lazar", "bakune", "ussu", "kiska", "devaleth"],
    groups: [{ key: "grp-crimson-guard", entity_id: "crimson-guardsmen", members: ["blues", "iron-bars", "shellarr", "fingers", "lazar", "kyle"] }],
  },
  "dust-of-dreams": {
    file: "fallen-09.json", seriesKey: "series-fallen", timeKey: "time-1168",
    leads: ["fiddler", "bottle", "kalyth", "yan-tovis", "yedan-derryg", "setoc", "torrent", "onos-toolan", "stormy", "absi", "perish-grey-helms"],
    groups: [{ key: "grp-bonehunters", entity_id: "bonehunters", members: ["fiddler", "bottle", "stormy"] }],
  },
  "the-crippled-god": {
    file: "fallen-10.json", seriesKey: "series-fallen", timeKey: "time-1168",
    leads: ["tavore", "fiddler", "brys-beddict", "quick-ben", "kalam", "ganoes-paran", "silchas-ruin", "aranict", "banaschar", "lostara-yil", "gesler", "stormy", "mappo", "badalle"],
    groups: [{ key: "grp-bonehunters", entity_id: "bonehunters", members: ["tavore", "fiddler", "quick-ben", "kalam", "lostara-yil", "banaschar"] }],
  },
  "orb-sceptre-throne": {
    file: "empire-04.json", seriesKey: "series-empire", timeKey: "time-1167",
    leads: ["antsy", "kiska", "spindle", "orchid", "corien", "yusek", "torvald-nom", "rallick-nom", "picker", "barathol"],
    groups: [{ key: "grp-bridgeburners", entity_id: "bridgeburners", members: ["antsy", "spindle", "picker"] }],
  },
  "blood-and-bone": {
    file: "empire-05.json", seriesKey: "series-empire", timeKey: "time-1168",
    leads: ["shimmer", "kazz", "jatal", "saeng", "murk-2", "pon-lor", "skinner", "mara", "sour-hint"],
    groups: [{ key: "grp-crimson-guard", entity_id: "crimson-guardsmen", members: ["shimmer", "kazz", "skinner", "mara"] }],
  },
  assail: {
    file: "empire-06.json", seriesKey: "series-empire", timeKey: "time-1169",
    leads: ["kyle", "shimmer", "blues", "iron-bars", "silverfox", "kazz", "jute", "orman-2", "fisher-kel-tath", "jethiss", "keth"],
    groups: [{ key: "grp-crimson-guard", entity_id: "crimson-guardsmen", members: ["kyle", "shimmer", "blues", "iron-bars", "kazz"] }],
  },
  "blood-follows": {
    file: "necro-01.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["emancipor-reese", "bauchelain", "korbal-broach", "guld", "stul-ophan"],
    groups: [{ key: "grp-necromancers", members: ["emancipor-reese", "bauchelain", "korbal-broach"] }],
  },
  "lees-of-laughters-end": {
    file: "necro-02.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["emancipor-reese", "bauchelain", "korbal-broach", "birds-mottle", "captain-sater", "heck-urse"],
    groups: [{ key: "grp-necromancers", members: ["emancipor-reese", "bauchelain", "korbal-broach"] }],
  },
  "healthy-dead": {
    file: "necro-03.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["emancipor-reese", "bauchelain", "korbal-broach", "imid-factallo", "elas-sil", "ineb-cough"],
    groups: [{ key: "grp-necromancers", members: ["emancipor-reese", "bauchelain", "korbal-broach"] }],
  },
  "crackd-pot-trail": {
    file: "necro-04.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["avas-didion-flicker", "stranger-with-the-scimitar", "mister-must-ambertroshin", "tulgord-vise", "apto-canavalian"],
    groups: [],
  },
  "wurms-of-blearmouth": {
    file: "necro-05.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["bauchelain", "emancipor-reese", "korbal-broach", "heck-urse", "birds-mottle", "spilgit-purrble"],
    groups: [{ key: "grp-necromancers", members: ["bauchelain", "emancipor-reese", "korbal-broach"] }],
  },
  "fiends-of-nightmaria": {
    file: "necro-06.json", seriesKey: "series-necro", timeKey: "time-necro",
    leads: ["mortari", "le-groutt", "lurma-spilibus", "barunko", "apto-canavalian", "ophal-dneeth-flatroq"],
    groups: [],
  },
  "dancers-lament": {
    file: "path-01.json", seriesKey: "series-path", timeKey: "time-pre-empire",
    leads: ["dancer", "kellanved", "silk", "shimmer", "ho", "rheena", "mara"],
    groups: [{ key: "grp-ascendancy", members: ["dancer", "kellanved"] }],
  },
  "deadhouse-landing": {
    file: "path-02.json", seriesKey: "series-path", timeKey: "time-pre-proclamation",
    leads: ["dancer", "kellanved", "dassem-ultor", "cartheron", "laseen", "tayschrenn", "nedurian", "tattersail"],
    groups: [{ key: "grp-ascendancy", members: ["dancer", "kellanved"] }],
  },
  "kellanveds-reach": {
    file: "path-03.json", seriesKey: "series-path", timeKey: "time-founding",
    leads: ["dancer", "kellanved", "greymane", "tayschrenn", "blues", "heboric-2", "shimmer", "laseen"],
    groups: [{ key: "grp-ascendancy", members: ["dancer", "kellanved"] }],
  },
  "forge-of-the-high-mage": {
    file: "path-04.json", seriesKey: "series-path", timeKey: "time-after-proclamation",
    leads: ["tayschrenn", "dancer", "kellanved", "dassem-ultor", "gianna", "cartheron", "blues", "hessa"],
    groups: [{ key: "grp-ascendancy", members: ["dancer", "kellanved"] }],
  },
  "the-god-is-not-willing": {
    file: "witness-01.json", seriesKey: "series-witness", timeKey: "time-witness-1",
    leads: ["stillwater", "rant", "damisk", "oams", "spindle", "anyx-fro", "delas-fana", "balk"],
    groups: [{ key: "grp-witness", members: ["stillwater", "oams", "spindle", "anyx-fro"] }],
  },
  "no-life-forsaken": {
    file: "witness-02.json", seriesKey: "series-witness", timeKey: "time-witness-2",
    leads: ["bornu-blatt", "gilakas", "jalan-arenfall", "fedilap", "pulcrude", "inkaras-sollit", "vashaik"],
    groups: [{ key: "grp-witness", members: ["bornu-blatt", "gilakas", "jalan-arenfall"] }],
  },
  "legacies-of-betrayal": {
    file: "witness-03.json", seriesKey: "series-witness", timeKey: "time-witness-2",
    leads: ["hasten-thenu", "brage", "dunsparrow", "shiny-horribal", "vest-dyan", "yell-rubb", "dully-scape"],
    groups: [{ key: "grp-witness", members: ["hasten-thenu", "brage", "dunsparrow"] }],
  },
};

// Strictly theater-scoped pattern fallbacks so a Seven Cities place can never match an Assail or Korel name!
const PATTERNS_BY_THEATER = {
  "th-seven-cities": [
    [/\bkarakarang\b/i, "karakarang"],
    [/\brutu jelba\b/i, "rutu-jelba"],
    [/\bskullcup\b/i, "skullcup"],
    [/\bdosin pali\b/i, "dosin-pali"],
    [/\behrlitan\b/i, "ehrlitan"],
    [/\bhissar\b|\bsialk\b/i, "hissar"],
    [/\bdryj\b/i, "dryj-spring"],
    [/\bsekala\b/i, "sekala-river"],
    [/\bgelor\b|\bsamon\b|\bp[’']atha\b/i, "gelor-ridge"],
    [/\bvathar\b/i, "river-vathar"],
    [/\baren way\b/i, "aren-way"],
    [/\baren\b|\bsanimon\b|\bgeleen\b|\btathimon\b/i, "aren"],
    [/\by[’']ghatan\b|\bthalas\b/i, "yghatan"],
    [/\bg[’']danisban\b|\bcullar\b/i, "gdanisban"],
    [/\bugarat\b/i, "ugarat"],
    [/\bubaryd\b/i, "ubaryd"],
    [/\bkarashimesh\b/i, "karashimesh"],
    [/\bpan[’']potsun\b/i, "panpotsun"],
    [/\btremorlor\b/i, "tremorlor"],
    [/\braraku\b|\bhanar ara\b|\bsha[’']ik\b/i, "raraku"],
    [/\bgila\b/i, "gila-outpost"],
    [/\bjhag odhan\b/i, "jhag-odhan"],
    [/\bolphara\b/i, "olphara-peninsula"],
    [/\banibar plains\b/i, "jhag-odhan"],
    [/\banibar\b/i, "anibar-forest"],
    [/\bsepik\b/i, "sepik"],
  ],
  "th-genabackis": [
    [/\bpale\b|\brhivi\b/i, "pale"],
    [/\bdarujhistan\b|\bmajesty\b|\bk[’']rul[’']s bar\b|\bphoenix inn\b|\bbaruk\b|\bgadrobi\b/i, "darujhistan"],
    [/\bcapustan\b|\bthrall\b/i, "capustan"],
    [/\bcoral\b|\bortnal\b/i, "city-of-coral"],
    [/\bcatlin\b/i, "catlin-river"],
    [/\bsaltoan\b/i, "saltoan"],
    [/\bbastion\b/i, "bastion"],
    [/\bcallows\b|\blamatath\b/i, "callows"],
    [/\bmorn\b/i, "morn"],
    [/\bsilver lake\b|\bteblor\b|\blaederon\b/i, "silver-lake-town"],
    [/\bculvern\b/i, "culvern"],
    [/\bgenabaris\b/i, "genabaris"],
    [/\bnathilog\b|\bnathii\b/i, "nathilog"],
    [/\bmott\b/i, "mott"],
    [/\bblued\b/i, "blued"],
    [/\belingarth\b|\bblearmouth\b|\bspendrugle\b/i, "elingarth"],
    [/\bforgotten holding\b/i, "forgotten-holding"],
    [/\bseguleh\b/i, "seguleh-island"],
    [/\bspawns\b/i, "spawns"],
  ],
  "th-quon-tali": [
    [/\bdeadhouse\b/i, "deadhouse"],
    [/\bmock[’']s hold\b/i, "mocks-hold"],
    [/\bmalaz\b|\bsmiley[’']s\b/i, "malaz-city"],
    [/\bunta\b/i, "unta"],
    [/\bli heng\b|\bheng\b|\bprotectress\b|\bidryn\b/i, "li-heng"],
    [/\bitko kan\b|\bkanese\b/i, "itko-kan"],
    [/\bcawn\b/i, "cawn"],
    [/\bkartool\b/i, "kartool-2"],
    [/\bdariyal\b|\bnap\b/i, "dariyal"],
    [/\bquon\b/i, "western-quon"],
    [/\btali\b/i, "tali"],
    [/\bgris\b/i, "gris"],
    [/\bpurage\b|\bnom purge\b/i, "purage"],
    [/\bseti\b/i, "seti-plains"],
    [/\bdelanss\b/i, "delanss"],
    [/\bcuraca\b/i, "curaca-2"],
    [/\bfalar\b|\bcabil\b|\bwar isle\b|\bictor\b|\bbelade\b/i, "falar"],
  ],
  "th-lether": [
    [/\bletheras\b|\beternal domicile\b|\btehol\b|\bpatriotist\b/i, "letheras"],
    [/\btrate\b|\bkatter\b/i, "trate"],
    [/\bmaiden fort\b/i, "second-maiden-fort"],
    [/\bhiroth\b|\btrull\b|\bedur\b/i, "hiroth-village"],
    [/\bbluerose\b|\bandara\b/i, "bluerose-2"],
    [/\bdrene\b/i, "drene"],
    [/\btruce\b/i, "truce"],
    [/\bbolkando\b/i, "bolkando"],
    [/\bsaphinand\b/i, "saphinand"],
    [/\bawl[’']dan\b/i, "awldan"],
    [/\bkalse\b|\bampelas\b/i, "kalse-rooted"],
    [/\bwastelands\b|\bnah[’']ruk\b|\bbarghast\b/i, "wastelands-3"],
    [/\bglass desert\b/i, "glass-desert"],
    [/\bicarias\b/i, "icarias"],
    [/\bestobanse\b/i, "estobanse"],
    [/\bnorth keep\b|\bnorth citadel\b/i, "strongest-fortress-in-estobanse"],
    [/\bspire\b/i, "spire"],
    [/\bkolanse\b|\belan plain\b/i, "kolanse"],
  ],
  "th-korel": [
    [/\bskytower\b|\bsky tower\b/i, "skytower"],
    [/\bstormwall\b|\bice tower\b|\btower of stars\b|\bwind tower\b|\bgreat tower\b/i, "stormwall"],
    [/\bshelter\b/i, "shelter"],
    [/\bremnant isle\b/i, "remnant-isle"],
    [/\blamentable moll\b/i, "lamentable-moll"],
    [/\btheft\b|\bmoll\b/i, "theft-2"],
    [/\bpaliss\b/i, "paliss"],
    [/\bbanith\b/i, "banith"],
    [/\baamil\b/i, "aamil"],
    [/\bthree sisters\b|\bancy\b/i, "fortress-of-the-three-sisters"],
    [/\bthol\b/i, "thol"],
    [/\bkor\b/i, "kor"],
    [/\bfist\b|\brool\b|\bskolati\b/i, "fist-6"],
    [/\bjourilan\b|\bplains of blight\b|\bblight plains\b/i, "jourilan"],
    [/\bring\b/i, "ring-3"],
    [/\bstratem\b|\bicebacks\b|\bgreat northern agal\b|\bgreat ice wastes\b/i, "stratem"],
  ],
  "th-jacuruku": [
    [/\banditi pura\b|\bthaumaturg\b/i, "anditi-pura"],
    [/\bjakal viharn\b/i, "jakal-viharn"],
    [/\bchanar\b|\bgangrek\b/i, "chanar-keep"],
    [/\bhimatan\b/i, "himatan"],
    [/\bjacuruku\b|\badwami\b/i, "jacuruku"],
  ],
  "th-assail": [
    [/\bmantle\b/i, "mantle-2"],
    [/\biceblood\b|\bjoggenhome\b|\bsalt peaks\b/i, "iceblood-holdings"],
    [/\bexile keep\b/i, "exile-keep"],
    [/\bheadland of mist\b|\bvillage of mist\b|\bfortress mist\b|\banguish\b/i, "mist"],
    [/\bbone peninsula\b/i, "bone-peninsula"],
    [/\bkurzan\b/i, "kurzan"],
    [/\bweeping plains\b|\bbael\b/i, "weeping-plains"],
  ],
  "th-lands": [
    [/\btoll[’']s landing\b/i, "tolls-landing"],
    [/\btoll[’']s city\b/i, "tolls-city"],
    [/\bquaint\b|\bpeninsula of city-states\b/i, "quaint"],
    [/\bcrack[’']d pot\b/i, "crackd-pot-trail"],
    [/\bgreat dry\b/i, "great-dry"],
    [/\bfarrog\b|\bnightmaria\b/i, "farrog"],
    [/\bstratem\b/i, "stratem"],
  ],
  "th-sea": [
    [/\bdrift avalii\b/i, "drift-avalii"],
    [/\bsuncurl\b/i, "suncurl"],
    [/\blaughter[’']s end\b/i, "laughters-end"],
    [/\bsea of storms\b/i, "sea-south-of-malaz"],
    [/\bfalar\b|\bcabil\b|\bwar isle\b|\bictor\b|\bbelade\b/i, "falar"],
    [/\bdelanss\b/i, "delanss"],
    [/\bcuraca\b/i, "curaca-2"],
    [/\bseguleh\b/i, "seguleh-island"],
    [/\bkarakarang\b/i, "karakarang"],
    [/\brutu jelba\b/i, "rutu-jelba"],
    [/\bmalaz\b/i, "malaz-city"],
    [/\bkartool\b/i, "kartool-2"],
    [/\bsepik\b/i, "sepik"],
  ],
};

const THEATER_FALLBACK = {
  "th-seven-cities": "seven-cities",
  "th-genabackis": "genabackis",
  "th-quon-tali": "quon-tali",
  "th-lether": "lether",
  "th-korel": "korel",
  "th-jacuruku": "jacuruku",
  "th-assail": "assail",
  "th-lands": "stratem",
};

const JARGON_RE = /\b(?:analytical|apparatus|archetyp\w*|archival|audit\w*|canonical|dataset\w*|dialectic|dichotom\w*|dossier\w*|epistemic|evidenced|heuristic|interlocking|invariant|ledger\w*|liminal|matrix|metadata|nexus|ontolog\w*|paradigm|provenance|regime|schema|substrate|taxonom\w*|tapestr\w*|telemetr\w*|topolog\w*|trajector\w*|typolog\w*|vector\w*)\b/i;

function shortCaption(text, fallback, maxWords = 6) {
  const raw = String(text || "").trim();
  if (!raw || JARGON_RE.test(raw)) return curly(fallback);
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return curly(raw);
  return curly(words.slice(0, maxWords).join(" ").replace(/[,;:\s—–-]+$/, ""));
}

function safeNote(text, maxWords = 44) {
  const clean = curly(String(text || "").trim());
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return clean;
  const sents = clean.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const s of sents) {
    const cand = out ? `${out} ${s}` : s;
    if (cand.split(/\s+/).length <= maxWords) out = cand;
    else break;
  }
  return out || words.slice(0, maxWords).join(" ").replace(/[,;:\s—–-]+$/, "");
}

function buildRouteNote(visits, usedNotes) {
  const uniqueNotes = [];
  const seen = new Set();
  for (const v of visits) {
    const n = safeNote(v.note, 42);
    if (n && !JARGON_RE.test(n) && !seen.has(n.toLowerCase())) {
      seen.add(n.toLowerCase());
      uniqueNotes.push(n);
    }
  }
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  if (uniqueNotes.length >= 2) {
    for (let j = uniqueNotes.length - 1; j >= 1; j--) {
      const cand = `${uniqueNotes[0]} ${uniqueNotes[j]}`;
      if (cand.split(/\s+/).length <= 44 && !usedNotes.has(norm(cand))) {
        usedNotes.add(norm(cand));
        return cand;
      }
    }
  }
  for (const n of uniqueNotes) {
    if (!usedNotes.has(norm(n))) {
      usedNotes.add(norm(n));
      return n;
    }
  }
  return uniqueNotes[0] || "";
}

// ── 6. Land-Faithful & Sea-Faithful Passage Router ──────────────────────────

const LANDMASS_CENTROID = {
  "seven-cities": [654, 210],
  otataral: [824, 140],
  genabackis: [1018, 286],
  "quon-tali": [696, 474],
  lether: [262, 696],
  jacuruku: [598, 704],
  korel: [798, 598],
  fist: [936, 574],
  stratem: [850, 760],
  assail: [1162, 610],
};

// Open-water maritime hubs (strictly verified over water!) for clean curved voyages clear of islands & labels
const SEA_HUBS = [
  [850, 326],  // Seeker's Deep north
  [892, 456],  // Reacher's Ocean central
  [834, 456],  // East of Quon Tali / north of Kartool
  [850, 502],  // East of Kartool & Malaz
  [750, 514],  // Malaz Strait north (Quon Tali <-> Malaz)
  [754, 558],  // South of Malaz Island (cleanly clear of western Malaz & Nap!)
  [724, 554],  // South of Nap Island / Dariyal (clean open Sea of Storms!)
  [696, 538],  // Itko Kan outer bay (clean open water!)
  [746, 578],  // Sea of Storms (Malaz <-> Korel)
  [798, 636],  // West Tower Sea channel
  [858, 634],  // East Tower Sea channel (north of Protector Isle)
  [884, 622],  // East Korel / Fist channel
  [652, 574],  // South of Li Heng / west of Malaz
  [582, 514],  // West of Quon Tali
  [596, 392],  // NW of Quon Tali / west of Falar
  [514, 594],  // Kolanse-Jacuruku north channel
  [526, 840],  // White Spires south channel
  [712, 858],  // South Stratem sea
  [1028, 678], // Bloodmare Ocean
  [1044, 468], // Rivan Sea west
  [908, 404],  // SW of Genabackis / Seguleh approach
  [914, 214],  // West of Genabackis / Seeker's Deep (well west of Nathilog!)
  [944, 142],  // Genabaris outer approach (well west of Nathilog!)
  [860, 224],  // Sahul Sea
  [750, 316],  // Woad / Falar channel
  [480, 444],  // Cragg Ocean
];

function arcMid(a, b, bend = 0.12) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const shift = Math.min(48, Math.max(4, len * Math.abs(bend))) * Math.sign(bend || 1);
  return [round(mx - (dy / len) * shift), round(my + (dx / len) * shift)];
}

function samplePassageCurve(bends) {
  if (bends.length > 2) {
    return base.sampleCubics(base.catmullRomCubics(bends, false, 0.5), 4).map((s) => [s.x, s.y]);
  }
  const out = [];
  for (let i = 1; i < bends.length; i++) {
    const p = bends[i - 1], q = bends[i];
    const n = Math.max(1, Math.ceil(dist(p, q) / 4));
    for (let k = 0; k <= n; k++) out.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]);
  }
  return out;
}

function curveLength(line) {
  let total = 0;
  for (let i = 1; i < line.length; i++) total += dist(line[i - 1], line[i]);
  return total;
}

function landRunDry(pts, on) {
  const a = pts[0], z = pts[pts.length - 1];
  const line = samplePassageCurve(pts);
  let wetRun = 0;
  for (let i = 1; i < line.length; i++) {
    const pt = line[i];
    if (Math.min(dist(pt, a), dist(pt, z)) <= 15 || on.dry(pt[0], pt[1])) {
      wetRun = 0;
    } else {
      wetRun += dist(line[i - 1], pt);
      if (wetRun > 11) return false;
    }
  }
  return true;
}

function seaWorstLand(pts, on, endGrace = 11) {
  const a = pts[0], z = pts[pts.length - 1];
  const line = samplePassageCurve(pts);
  let dryRun = 0, worst = 0;
  for (let i = 1; i < line.length; i++) {
    const pt = line[i];
    if (Math.min(dist(pt, a), dist(pt, z)) <= endGrace || !on.dry(pt[0], pt[1])) {
      dryRun = 0;
    } else {
      dryRun += dist(line[i - 1], pt);
      if (dryRun > worst) worst = dryRun;
    }
  }
  return { worst, len: curveLength(line) };
}

function routeSea(a, b, on) {
  const candidates = [];
  const consider = (via) => {
    const strict = seaWorstLand([a, ...via, b], on, 11);
    const review = seaWorstLand([a, ...via, b], on, 15);
    if (review.worst <= 22) candidates.push({ via, strictWorst: strict.worst, worst: review.worst, len: strict.len });
  };

  for (const bend of [0.04, -0.04, 0.10, -0.10, 0.18, -0.18, 0.28, -0.28, 0.38, -0.38]) {
    const mid = arcMid(a, b, bend);
    if (mid[0] > 24 && mid[0] < 1376 && mid[1] > 24 && mid[1] < 936) consider([mid]);
  }
  for (const h of SEA_HUBS) consider([h]);
  const pureWaterDirect = candidates.filter((c) => c.strictWorst <= 4);
  if (pureWaterDirect.length) {
    pureWaterDirect.sort((x, y) => x.len - y.len);
    return { mode: "sea", via: pureWaterDirect[0].via };
  }
  for (const h1 of SEA_HUBS) {
    for (const h2 of SEA_HUBS) {
      if (h1 === h2) continue;
      consider([h1, h2]);
    }
  }
  const pureWater = candidates.filter((c) => c.strictWorst <= 6);
  if (pureWater.length) {
    pureWater.sort((x, y) => x.len - y.len);
    return { mode: "sea", via: pureWater[0].via };
  }
  const veryClean = candidates.filter((c) => c.worst <= 10);
  if (veryClean.length) {
    veryClean.sort((x, y) => x.len - y.len);
    return { mode: "sea", via: veryClean[0].via };
  }
  if (candidates.length) {
    candidates.sort((x, y) => (x.worst * 14 + x.len) - (y.worst * 14 + y.len));
    return { mode: "sea", via: candidates[0].via };
  }
  return { mode: "portal", via: [arcMid(a, b, 0.14)] };
}

function routePassage(fromId, toId, coordById, on, landRoads) {
  const a = coordById.get(fromId);
  const b = coordById.get(toId);
  const lmA = LANDMASS_OF[fromId];
  const lmB = LANDMASS_OF[toId];

  // Hand-tuned open-water harbor approaches for iconic Malaz <-> Itko Kan & Unta <-> Genabaris voyages
  // Mock's Hold -> Itko Kan departs cleanly west-southwest clear of Deadhouse (SE Malaz) and south of Nap (Dariyal)!
  if (fromId === "mocks-hold" && toId === "itko-kan") {
    return { mode: "sea", via: [[754, 554], [730, 568], [690, 558], [684, 534]] };
  }
  if (fromId === "itko-kan" && toId === "mocks-hold") {
    return { mode: "sea", via: [[684, 534], [690, 558], [730, 568], [754, 554]] };
  }
  if (fromId === "unta" && toId === "genabaris") {
    return { mode: "sea", via: [[806, 448], [866, 366], [912, 216], [954, 176]] };
  }
  if (fromId === "genabaris" && toId === "unta") {
    return { mode: "sea", via: [[954, 176], [912, 216], [866, 366], [806, 448]] };
  }

  // Canonical warren/portal passages
  if (
    (fromId === "stormwall" && toId === "skytower") ||
    (fromId === "skytower" && toId === "stormwall") ||
    (fromId === "tremorlor" && lmB === "malaz") ||
    (lmA === "malaz" && toId === "tremorlor") ||
    (fromId === "deadhouse" && lmB !== "malaz" && lmB !== "quon-tali") ||
    (toId === "deadhouse" && lmA !== "malaz" && lmA !== "quon-tali") ||
    (fromId === "drift-avalii" && lmB === "quon-tali") ||
    (lmA === "quon-tali" && toId === "drift-avalii")
  ) {
    return { mode: "portal", via: [arcMid(a, b, 0.14)] };
  }

  // Same landmass -> follow shared highway/road first, then gentle dry-land bends
  if (lmA && lmA === lmB && lmA !== "sea") {
    for (const rd of landRoads) {
      if (rd.kind === "sealane") continue;
      let iA = -1, dA = 10, iB = -1, dB = 10;
      rd.points.forEach((p, i) => {
        const da = dist(p, a), db = dist(p, b);
        if (da < dA) { dA = da; iA = i; }
        if (db < dB) { dB = db; iB = i; }
      });
      if (iA >= 0 && iB >= 0 && iA !== iB) {
        const slice = iA < iB ? rd.points.slice(iA + 1, iB) : rd.points.slice(iB + 1, iA).reverse();
        const via = slice.length ? slice.map((p) => p.map(round)) : [arcMid(a, b, 0.04)];
        if (landRunDry([a, ...via, b], on)) return { mode: "land", via };
      }
    }
    for (const bend of [0.05, -0.05, 0.12, -0.12, 0.2, -0.2, 0.3, -0.3, 0.42, -0.42]) {
      const mid = arcMid(a, b, bend);
      if (landRunDry([a, mid, b], on)) return { mode: "land", via: [mid] };
    }
    const centroid = LANDMASS_CENTROID[lmA];
    if (centroid) {
      const p1 = [round((a[0] + centroid[0]) / 2), round((a[1] + centroid[1]) / 2)];
      const p2 = [round((b[0] + centroid[0]) / 2), round((b[1] + centroid[1]) / 2)];
      if (landRunDry([a, p1, centroid, p2, b], on)) return { mode: "land", via: [p1, centroid, p2] };
      if (landRunDry([a, centroid, b], on)) return { mode: "land", via: [centroid] };
    }
    return routeSea(a, b, on);
  }

  return routeSea(a, b, on);
}

// ── 7. Main Spec Builder ─────────────────────────────────────────────────────

function buildWorldSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const land = buildLandGeometry();
  const on = T.ground(land);

  // Verify every plotted settlement stands solidly on dry land & build lookup maps
  const coordById = new Map();
  const nameById = new Map();
  const idByName = new Map();
  const plottedSet = new Set();

  const wetList = [];
  for (const [pid, cfg] of Object.entries(WORLD_PLACES)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: unknown place_id "${pid}" in WORLD_PLACES`);
    const name = curly(cfg.displayName || rec.name);
    if (!on.dry(cfg.at[0], cfg.at[1])) {
      wetList.push(`${pid} (${name}) at ${JSON.stringify(cfg.at)}`);
    }
    coordById.set(pid, cfg.at);
    nameById.set(pid, name);
    idByName.set(name, pid);
    plottedSet.add(pid);
  }
  if (wetList.length) {
    throw Error(`${SHEET_ID}: ${wetList.length} wet settlements:\n  ` + wetList.join("\n  "));
  }

  for (const [pid, cfg] of Object.entries(ESTIMATE_PLACES)) {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw Error(`${SHEET_ID}: unknown place_id "${pid}" in ESTIMATE_PLACES`);
    const name = curly(rec.name);
    if (idByName.has(name)) throw Error(`${SHEET_ID}: duplicate place name "${name}"`);
    coordById.set(pid, cfg.at);
    nameById.set(pid, name);
    idByName.set(name, pid);
    plottedSet.add(pid);
  }

  // Strictly theater-scoped projection from any source place_id to { pid, coarse }
  const COARSE_CONTINENT_IDS = new Set([
    "seven-cities", "genabackis", "quon-tali", "malaz", "lether",
    "korel", "fist-6", "jacuruku", "stratem", "assail", "bael-lands",
  ]);
  const projectionCache = new Map();
  function projectPlace(pid) {
    if (projectionCache.has(pid)) return projectionCache.get(pid);
    let hit = climbTo(groupData, pid, plottedSet);
    let coarse = Boolean(hit && COARSE_CONTINENT_IDS.has(hit));
    if (!hit) {
      const rec = groupData.byId.places.get(pid);
      if (rec) {
        const th = rec.theater_id;
        if (th !== "th-realms" && th !== "th-kharkanas") {
          const pats = PATTERNS_BY_THEATER[th] || [];
          let cur = rec;
          const seen = new Set();
          while (cur && !seen.has(cur.id) && !hit) {
            seen.add(cur.id);
            for (const [re, targetId] of pats) {
              if (re.test(cur.name)) { hit = targetId; break; }
            }
            cur = cur.within_id ? groupData.byId.places.get(cur.within_id) : null;
          }
          if (hit) {
            coarse = COARSE_CONTINENT_IDS.has(hit);
          } else if (th in THEATER_FALLBACK) {
            hit = THEATER_FALLBACK[th];
            coarse = true;
          }
        }
      }
    }
    const res = hit ? { pid: hit, coarse } : null;
    projectionCache.set(pid, res);
    return res;
  }

  // Group source itineraries by work_id
  const itByWork = new Map();
  for (const it of groupData.itineraries.itineraries) {
    if (!itByWork.has(it.work_id)) itByWork.set(it.work_id, []);
    itByWork.get(it.work_id).push(it);
  }

  // Build all 29 books with unbroken solo routes + character_groups
  const books = [];
  const bookFiles = [];
  const usedRouteNotes = new Set();
  const visitedNames = new Set();

  // Retrospective memory/flashback filter so journeys open and flow in crisp present-tense action
  const FLASHBACK_RE = /\b(?:remembers|remembered|recalls|recalled|earlier visit|already knows|had once|growing up|childhood|used to|flashback)\b/i;

  function projectItinerary(it, workId, bSrc) {
    const projectVisitList = (visitList) => {
      const firstPass = [];
      for (const v of visitList) {
        const proj = projectPlace(v.place_id);
        if (!proj) continue;
        let { pid, coarse } = proj;
        if (it.id === "deadhouse-gates/fiddler" && firstPass.length === 0 && pid === "genabackis") continue;
        if (it.id === "stonewielder/blues") {
          if (pid === "jourilan" || pid === "korel") continue;
          if (pid === "shelter") { pid = "stormwall"; coarse = false; }
          if (pid === "remnant-isle") { pid = "skytower"; coarse = false; }
        }
        firstPass.push({ v, pid, coarse, place: nameById.get(pid) });
      }

      // Drop coarse continental-centroid fallback bounces on any theater/landmass where this traveler
      // already visits specific plotted settlements (prevents ping-ponging to continent midpoints!).
      const specificLandmasses = new Set(
        firstPass.filter((x) => !x.coarse).map((x) => LANDMASS_OF[x.pid]).filter(Boolean),
      );
      if (specificLandmasses.has("otataral")) specificLandmasses.add("seven-cities");

      const rawProjected = firstPass.filter((x) => {
        if (!x.coarse) return true;
        const lm = LANDMASS_OF[x.pid];
        return !lm || !specificLandmasses.has(lm);
      });

      const collapsed = [];
      for (const item of rawProjected) {
        const prev = collapsed.at(-1);
        if (prev && prev.place === item.place) {
          const prevFlash = FLASHBACK_RE.test(prev.v.note || "");
          const itemFlash = FLASHBACK_RE.test(item.v.note || "");
          const better =
            prev.v.id !== "blues/ch12-skytower" &&
            ((prevFlash && !itemFlash) ||
              (prevFlash === itemFlash && (item.v.note || "").length > (prev.v.note || "").length));
          if (better) prev.v = item.v;
          continue;
        }
        collapsed.push({ ...item });
      }
      return collapsed;
    };

    // Prefer active present-tense visits (dropping retrospective memory flashbacks when >= 2 real stops remain!)
    const activeOnly = it.id === "stonewielder/blues" ? it.visits : it.visits.filter((v) => !FLASHBACK_RE.test(v.note || ""));
    let collapsed = projectVisitList(activeOnly);
    if (collapsed.length < 2 || new Set(collapsed.map((c) => c.place)).size < 2) {
      collapsed = projectVisitList(it.visits);
    }

    if (it.id === "stonewielder/blues") {
      const byStop = new Map();
      for (const c of collapsed) if (!byStop.has(c.place)) byStop.set(c.place, c);
      const seq = ["Stratem", "Stormwall", "Sky Tower"].map((p) => byStop.get(p)).filter(Boolean);
      if (seq.length === 3) {
        collapsed.length = 0;
        collapsed.push(...seq);
      }
    }

    if (collapsed.length < 2 || new Set(collapsed.map((c) => c.place)).size < 2) return null;

    let chosen = collapsed;
    if (chosen.length > 16) {
      const step = (chosen.length - 1) / 15;
      const picked = [];
      for (let k = 0; k < 16; k++) {
        const idx = Math.min(chosen.length - 1, Math.round(k * step));
        const item = chosen[idx];
        if (!picked.length || picked.at(-1).place !== item.place) picked.push(item);
      }
      if (picked.at(-1).place !== chosen.at(-1).place) picked.push(chosen.at(-1));
      chosen = picked;
    }
    if (chosen.length < 2) return null;

    const bookPrefix = BOOK_META[workId].file.replace(/\.json$/, "");
    const visits = chosen.map((c, idx) => {
      const slugPart = it.id.split("/")[1].replace(/^[^a-z]+/, "r-");
      const vid =
        it.id === "stonewielder/blues" && c.place === "Sky Tower"
          ? "empire-03-blues/sky-tower"
          : `${bookPrefix}-${slugPart}/s${idx + 1}-${c.pid.replace(/^[^a-z]+/, "p-")}`;
      visitedNames.add(c.place);
      return {
        id: vid,
        place: c.place,
        label: shortCaption(c.v.label, c.place, 6),
        locator: curly(c.v.locator),
        note: safeNote(c.v.note, 44),
        refs: bSrc.refs(c.v.refs || it.refs || []),
      };
    });

    const refs = [...new Set(visits.flatMap((v) => v.refs))];
    return {
      itId: it.id,
      slug: it.id.split("/")[1],
      name: curly(it.name),
      entity_id: entityTag(it.traveler_ids || []),
      stops: visits.map((v) => v.place),
      visits,
      refs,
    };
  }

  let colorIdx = 0;
  for (const bk of sheet.books) {
    const meta = BOOK_META[bk.work_id];
    if (!meta) throw Error(`${SHEET_ID}: missing BOOK_META for "${bk.work_id}"`);
    const vol = groupData.byId.volumes.get(bk.work_id);
    const bSrc = buildSourceIndex(groupData);
    const allIts = itByWork.get(bk.work_id) || [];
    const bySlug = new Map(allIts.map((it) => [it.id.split("/")[1], it]));

    const builtSolos = [];
    const usedSlugs = new Set();
    const usedNames = new Set();

    const tryAdd = (it, isLead = false) => {
      if (!it || usedSlugs.has(it.id.split("/")[1])) return;
      const nm = curly(it.name);
      if (usedNames.has(nm)) return;
      const proj = projectItinerary(it, bk.work_id, bSrc);
      if (!proj) return;
      usedSlugs.add(proj.slug);
      usedNames.add(nm);
      const note = buildRouteNote(proj.visits, usedRouteNotes);
      builtSolos.push({
        slug: proj.slug,
        route: {
          name: nm,
          ...(isLead || builtSolos.length === 0 ? { major: true } : {}),
          tint: ROUTE_PALETTE[colorIdx++ % ROUTE_PALETTE.length],
          entity_id: proj.entity_id,
          time: say(meta.timeKey),
          note,
          refs: proj.refs,
          stops: proj.stops,
          visits: proj.visits,
        },
      });
    };

    for (let i = 0; i < meta.leads.length; i++) tryAdd(bySlug.get(meta.leads[i]), i === 0);

    if (builtSolos.length < 4) {
      const rest = allIts
        .filter((it) => (it.traveler_ids || []).length === 1)
        .sort((a, b) => b.visits.length - a.visits.length);
      for (const it of rest) {
        if (builtSolos.length >= 6) break;
        tryAdd(it, false);
      }
    }

    if (!builtSolos.length) throw Error(`${SHEET_ID}: volume "${bk.work_id}" produced 0 multi-stop routes!`);

    const soloBySlug = new Map(builtSolos.map((s) => [s.slug, s.route]));
    const routes = builtSolos.map((s) => s.route);

    for (const grp of meta.groups || []) {
      const matched = grp.members.map((sl) => soloBySlug.get(sl)).filter(Boolean);
      if (matched.length < 2) continue;
      const lead = matched[0];
      const memberNames = [...new Set(matched.map((m) => m.name))];
      const refs = [...new Set(matched.flatMap((m) => m.refs))];
      routes.push({
        name: say(grp.key),
        tint: lead.tint,
        ...(grp.entity_id ? { entity_id: grp.entity_id } : {}),
        time: say(meta.timeKey),
        note: say(`${grp.key}-note`),
        stops: lead.stops,
        refs,
        members: memberNames,
      });
    }

    books.push({
      title: curly(bk.title || vol.title),
      series: say(meta.seriesKey),
      unit: "book",
      limits: say(meta.limitsKey || "limits-world"),
      sources: bSrc.list,
      routes,
    });
    bookFiles.push(meta.file);
  }

  // Classify WORLD_PLACES: visited (or resting major anchors) -> settlements; unvisited zoomed -> details!
  const settlements = {};
  const details = {};
  const estimates = {};
  const detailKindMap = { city: "town", port: "port", fortress: "fort", ruin: "ruin", temple: "landmark", camp: "village", capital: "town", landmark: "landmark" };

  for (const [pid, cfg] of Object.entries(WORLD_PLACES)) {
    const rec = groupData.byId.places.get(pid);
    const name = nameById.get(pid);
    if (visitedNames.has(name) || cfg.major) {
      settlements[name] = {
        at: cfg.at,
        offset: cfg.offset || [10, 4],
        ...(cfg.major ? { major: true } : {}),
        ...(cfg.minZoom ? { minZoom: cfg.minZoom } : {}),
        kind: cfg.kind || rec.kind || "city",
      };
    } else {
      details[name] = [cfg.at[0], cfg.at[1], Math.max(2.0, cfg.minZoom || 2.0), detailKindMap[cfg.kind] || "landmark"];
    }
  }

  for (const [pid, cfg] of Object.entries(ESTIMATE_PLACES)) {
    const name = nameById.get(pid);
    if (visitedNames.has(name)) {
      estimates[name] = cfg.minZoom ? { at: cfg.at, minZoom: cfg.minZoom } : cfg.at;
    }
  }

  // Build hierarchical `within` map (only for stops present in settlements or estimates)
  const stopNames = new Set([...Object.keys(settlements), ...Object.keys(estimates)]);
  const within = {};
  for (const pid of plottedSet) {
    const childName = nameById.get(pid);
    if (!stopNames.has(childName)) continue;
    const rec = groupData.byId.places.get(pid);
    if (!rec || !rec.within_id) continue;
    const parentId = climbTo(groupData, rec.within_id, plottedSet);
    const parentName = parentId ? nameById.get(parentId) : null;
    if (parentId && parentId !== pid && stopNames.has(parentName)) within[childName] = parentName;
  }
  for (const [childId, parentId] of [
    ["karakarang", "seven-cities"], ["rutu-jelba", "seven-cities"], ["skullcup", "seven-cities"],
    ["dosin-pali", "seven-cities"], ["hissar", "seven-cities"], ["ehrlitan", "seven-cities"],
    ["gdanisban", "seven-cities"], ["ugarat", "seven-cities"], ["ubaryd", "seven-cities"],
    ["capustan", "genabackis"], ["city-of-coral", "genabackis"], ["silver-lake-town", "genabackis"],
    ["culvern", "genabackis"], ["bastion", "genabackis"], ["morn", "genabackis"], ["elingarth", "genabackis"],
    ["letheras", "lether"], ["trate", "lether"], ["drene", "lether"], ["bolkando", "lether"],
    ["glass-desert", "lether"], ["icarias", "lether"], ["kolanse", "lether"],
    ["stormwall", "korel"], ["skytower", "korel"], ["paliss", "fist-6"], ["banith", "fist-6"],
    ["ring-3", "stratem"], ["iron-citadel", "stratem"], ["quaint", "stratem"], ["farrog", "stratem"],
  ]) {
    const cName = nameById.get(childId), pName = nameById.get(parentId);
    if (cName && pName && stopNames.has(cName) && stopNames.has(pName) && !within[cName]) {
      within[cName] = pName;
    }
  }

  // ── 8. Build Land/Sea/Portal Passages & Explicit Breaks ────────────────────

  const walkedPairs = new Map();
  for (const bk of books) {
    for (const r of bk.routes) {
      if (r.members) continue;
      for (let i = 1; i < r.stops.length; i++) {
        const from = r.stops[i - 1], to = r.stops[i];
        if (from === to) continue;
        const key = `${from} -> ${to}`;
        if (!walkedPairs.has(key)) walkedPairs.set(key, [from, to]);
      }
    }
  }

  const passages = [];
  const covered = new Set();

  if (walkedPairs.has("Stratem -> Stormwall")) {
    passages.push({ from: "Stratem", to: "Stormwall", directed: true, break: say("break-stratem-stormwall") });
    covered.add("Stratem -> Stormwall");
  }

  for (const [key, [from, to]] of walkedPairs.entries()) {
    if (covered.has(key)) continue;
    const rev = `${to} -> ${from}`;
    const routed = routePassage(idByName.get(from), idByName.get(to), coordById, on, land.roads);
    const revIsBreak = rev === "Stratem -> Stormwall";
    if (!revIsBreak && !covered.has(rev)) {
      passages.push({ from, to, mode: routed.mode, via: routed.via });
      covered.add(key);
      covered.add(rev);
    } else {
      passages.push({ from, to, directed: true, mode: routed.mode, via: routed.via });
      covered.add(key);
    }
  }

  // ── 9. Assemble Geography, Places & Tag Metadata ───────────────────────────

  const plaque = buildTitlePlaque();
  const lakeHatch = buildLakeHatching(land.lakes);
  const titles = buildTitles(say, sheet);
  const overlays = buildOverlays(say);

  const geography = {
    chart: "land",
    allEstimated: true,
    climate: "south",
    symbolScale: 0.62,
    forestDensity: 0.72,
    compass: [1310, 390],
    note: curly(sheet.note),
    sources: geoSrc.list,
    overlays,
    structures: [...plaque.structures, ...lakeHatch.structures]
      .map((s) => ({ ...s, points: s.points.map((p) => p.map(round)) }))
      .filter((s) => s.points.length > 2),
    ...(plaque.lines.length ? { lines: plaque.lines } : {}),
  };

  const places = {
    settlements,
    estimates,
    ...(Object.keys(details).length ? { details } : {}),
    titles,
    within,
    regions: REGIONS,
  };

  const spec = { geography, places, books };
  tagSheet(groupData, SHEET_ID, spec);

  const knownPlaceNames = new Set([
    ...Object.keys(settlements),
    ...Object.keys(estimates),
    ...Object.keys(details),
    ...Object.keys(titles),
  ]);
  const fullIds = { ...(places.ids || {}) };
  for (const [pid, name] of nameById.entries()) {
    if (knownPlaceNames.has(name) && !fullIds[name]) fullIds[name] = pid;
  }
  places.ids = fullIds;
  showEstimates(sheet, places);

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
    bookFiles,
  };
}

function generate(outDir) {
  const spec = buildWorldSpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);

  const mapDoc = {
    version: 1,
    standard: 3,
    id: spec.id,
    tier: "atlas",
    lead: true,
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

  const expectedFiles = new Set([
    "map.json", "geography.json", "land.json", "places.json", "passages.json", ...spec.bookFiles,
  ]);
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (f.endsWith(".json") && !expectedFiles.has(f)) {
        fs.rmSync(path.join(dir, f), { force: true });
      }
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
  const strictLimit = 48 * 1024;
  const kib = (bytes / 1024).toFixed(1);
  if (bytes >= strictLimit) {
    throw Error(`${SHEET_ID}: built plate is ${kib} KiB (>= 48 KiB strict land plate budget)`);
  }
  if (!outDir) {
    const routesTotal = spec.books.reduce((n, b) => n + b.routes.length, 0);
    console.log(
      `${SHEET_ID} built -> ${dir} (${kib} KiB / 48 KiB, ` +
      `${Object.keys(spec.places.settlements).length} settlements, ` +
      `${Object.keys(spec.places.estimates).length} estimates, ` +
      `${Object.keys(spec.places.details || {}).length} details, ` +
      `${spec.books.length} books, ${routesTotal} routes, ${spec.passages.length} passages)`,
    );
  }
  return { dir, bytes, limit: strictLimit };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, buildWorldSpec };
