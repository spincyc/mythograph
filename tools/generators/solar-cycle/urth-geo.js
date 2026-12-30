// Pure sculpted cartographic geometry, organic river-hugging Nessus urban footprint,
// polyline topology validator, and reference-only framed inset / ornament chrome for `urth`.
// Holds ZERO literary prose or un-sourced facts; every text label is supplied by urth.js
// from sources/solar-cycle/.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const T = require("../../kit/terrain");

const { group, round, dist, times, ring, box, smooth } = K;
const { facet, glow, pen, strokes, shadow } = P;

const PAPER = "#f6ebd0";
const INK = "#2e2217";
const GILT = "#b58a3c";
const CRIMSON = "#8f2c24";
const SEA_DARK = "#244c5c";
const VOID_BANDS = ["#dce5ee", "#cfdce8", "#c2d2e1"];
const VOID_LINE = "#5a6e86";
const USHAS_SEA = "#bcd2ce";
const USHAS_SHOAL = "#d4e5e1";
const USHAS_LAND = "#eddcb2";
const USHAS_WOOD = "#b2c188";
const USHAS_WOOD_DARK = "#8ea367";

// Framed left-column layout (aligned right edge x = 382, clear of NW/SW corner filigree).
const TITLE_BOX = [56, 28, 326, 148];
const INSET_YESOD = [34, 194, 348, 274];
const INSET_USHAS = [34, 486, 348, 274];
const COMPASS_AT = [102, 856];
const COMPASS_R = 34;
const KEY_BOX = [168, 804, 214, 108];

// ── 1. Geometry Helpers, Polyline Cleaner & Strict Topology Validators ───────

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

function turnDeg(a, b, c) {
  const ux = b[0] - a[0], uy = b[1] - a[1];
  const vx = c[0] - b[0], vy = c[1] - b[1];
  const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy);
  if (lu < 1e-6 || lv < 1e-6) return 180;
  return (Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (lu * lv)))) * 180) / Math.PI;
}

function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

function insidePoly(p, poly) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function polyDepth(p, poly) {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ux = b[0] - a[0], uy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
    const d = Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
    if (d < best) best = d;
  }
  return insidePoly(p, poly) ? best : -best;
}

function lineDist(p, line) {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const ux = b[0] - a[0], uy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy || 1)));
    const d = Math.hypot(p[0] - a[0] - ux * t, p[1] - a[1] - uy * t);
    if (d < best) best = d;
  }
  return best;
}

function cleanPolyline(raw, { maxTurn = 124, minStep = 1.0, loopTol = 1.8 } = {}) {
  let pts = raw.map((p) => [p[0], p[1]]);
  for (let pass = 0; pass < 40; pass++) {
    let changed = false;
    const dedup = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const keep = i === pts.length - 1 || dist(pts[i], dedup.at(-1)) >= minStep;
      if (keep) {
        if (i === pts.length - 1 && dedup.length > 1 && dist(pts[i], dedup.at(-1)) < 0.25) dedup[dedup.length - 1] = pts[i];
        else dedup.push(pts[i]);
      } else {
        changed = true;
      }
    }
    pts = dedup;
    if (pts.length < 3) break;

    let cutLoop = false;
    for (let i = 0; i < pts.length - 2 && !cutLoop; i++) {
      for (let j = pts.length - 1; j >= i + 2; j--) {
        if (dist(pts[i], pts[j]) < loopTol && j - i < pts.length * 0.7) {
          pts = [...pts.slice(0, i + 1), ...pts.slice(j + 1)];
          cutLoop = true;
          changed = true;
          break;
        }
      }
    }
    if (cutLoop) continue;

    let bestHit = null;
    for (let i = 0; i < pts.length - 2; i++) {
      for (let j = i + 2; j < pts.length - 1; j++) {
        const hit = segHit(pts[i], pts[i + 1], pts[j], pts[j + 1]);
        if (hit && (!bestHit || j - i < bestHit.j - bestHit.i)) bestHit = { i, j, hit };
      }
    }
    if (bestHit) {
      pts = [...pts.slice(0, bestHit.i + 1), bestHit.hit, ...pts.slice(bestHit.j + 1)];
      changed = true;
      continue;
    }

    let worst = -1, worstAng = maxTurn;
    for (let i = 1; i < pts.length - 1; i++) {
      const ang = turnDeg(pts[i - 1], pts[i], pts[i + 1]);
      if (ang > worstAng) {
        worstAng = ang;
        worst = i;
      }
    }
    if (worst > 0) {
      pts.splice(worst, 1);
      changed = true;
      continue;
    }
    if (!changed) break;
  }
  return pts.map((p) => [round(p[0]), round(p[1])]);
}

function assertCleanPolyline(label, pts, maxTurn = 136) {
  for (let i = 0; i < pts.length - 2; i++) {
    for (let j = i + 2; j < pts.length - 1; j++) {
      if (segHit(pts[i], pts[i + 1], pts[j], pts[j + 1])) {
        throw Error(`urth geometry: self-intersection on ${label} between seg ${i} and ${j}`);
      }
    }
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const ang = turnDeg(pts[i - 1], pts[i], pts[i + 1]);
    if (ang > maxTurn) {
      throw Error(`urth geometry: sharp reversal (${round(ang)} deg) on ${label} at vertex ${i} ${JSON.stringify(pts[i])}`);
    }
  }
}

function assertNoRiverRidgeCrossings(rivers, ridges) {
  for (let ri = 0; ri < rivers.length; ri++) {
    const rv = rivers[ri];
    for (let gi = 0; gi < ridges.length; gi++) {
      const rg = ridges[gi];
      for (let i = 0; i < rv.length - 1; i++) {
        for (let j = 0; j < rg.length - 1; j++) {
          const hit = segHit(rv[i], rv[i + 1], rg[j], rg[j + 1]);
          if (hit) {
            throw Error(`urth geometry: river[${ri}] crosses ridge[${gi}] at ${JSON.stringify(hit)}`);
          }
        }
      }
    }
  }
}

// ── 2. Sculpted Southern-Hemisphere Continent, Islands & Lake Diuturna ───────

const MAINLAND_CTRL = [
  [1440, -40], [496, -40], [496, 18], [520, 62], [492, 114], [478, 174],
  [504, 224], [470, 282], [462, 344], [486, 404], [462, 468], [494, 530],
  [468, 594], [500, 654], [474, 718], [478, 780], [508, 824], [556, 822],
  [584, 788], [622, 764], [658, 760], [688, 796], [674, 838], [710, 854],
  [762, 838], [824, 840], [884, 816], [944, 822], [1002, 804], [1054, 818],
  [1108, 780], [1166, 768], [1214, 722], [1252, 666], [1274, 604], [1256, 546],
  [1296, 486], [1338, 428], [1322, 366], [1360, 304], [1344, 240], [1378, 176],
  [1358, 112], [1388, 56], [1424, 12], [1440, -18],
];

// Three-sided alluvial delta islets in the wide Mouth of Gyoll (Citadel Ch. 32)
const DELTA_ISLE_LITI = [
  [624, 784], [648, 776], [662, 794], [652, 814], [630, 812], [618, 798],
];
const DELTA_ISLE_WEST = [
  [582, 794], [600, 786], [610, 802], [596, 814], [578, 806],
];
const DELTA_ISLE_SOUTH = [
  [614, 824], [636, 820], [644, 836], [622, 842], [606, 832],
];

// Subpolar southern fjord archipelago (Glacies farthest east), crisp open sounds between isles
const GLACIES_WEST_CTRL = [
  [780, 892], [810, 870], [840, 882], [862, 874], [870, 896], [844, 916], [818, 902], [796, 922], [772, 908],
];
const GLACIES_MID_CTRL = [
  [896, 894], [932, 872], [964, 882], [992, 872], [1012, 896], [986, 922], [956, 906], [928, 932], [898, 918], [888, 902],
];
const GLACIES_EAST_CTRL = [
  [1068, 884], [1108, 858], [1146, 868], [1182, 856], [1220, 870], [1248, 896],
  [1220, 926], [1184, 910], [1150, 936], [1106, 922], [1064, 904],
];

// Far-overseas Xanthic outer isles (craggy indented archipelagic shapes)
const XANTHIC_NORTH_CTRL = [
  [1284, 686], [1312, 660], [1338, 672], [1362, 662], [1378, 694],
  [1352, 720], [1328, 706], [1302, 726], [1274, 704],
];
const XANTHIC_SOUTH_CTRL = [
  [1282, 812], [1316, 786], [1346, 800], [1372, 796], [1380, 836],
  [1350, 862], [1322, 842], [1292, 858], [1274, 832],
];
const XANTHIC_SKERRY = [
  [1262, 730], [1274, 724], [1282, 734], [1272, 742], [1260, 738],
];

// High brackish Lake Diuturna (lake water north of [652, 208] south shore!)
const LAKE_DIUTURNA_CTRL = [
  [596, 174], [614, 150], [640, 144], [658, 154], [674, 148],
  [686, 166], [680, 190], [658, 200], [626, 200], [602, 196], [592, 184],
];

function buildCoast() {
  const mainland = M.simplify(
    T.coastline(MAINLAND_CTRL, {
      seed: 19,
      rough: 0.94,
      torn: 9,
      capes: [
        { path: [[478, 780], [456, 804], [472, 832]], width: 22 },
        { path: [[1252, 666], [1278, 642]], width: 16 },
      ],
      firths: [
        { path: [[1054, 818], [1034, 792]], width: 18 },
      ],
    }),
    1.15,
  ).map((p) => p.map(round));

  const island = (ctrl, seed, rough = 0.95, torn = 3, reach = 0.95) =>
    M.simplify(T.coastline(ctrl, { seed, rough, torn }), reach).map((p) => p.map(round));

  const coast = [
    mainland,
    island(DELTA_ISLE_LITI, 31, 0.55, 0, 0.85),
    island(DELTA_ISLE_WEST, 37, 0.5, 0, 0.85),
    island(DELTA_ISLE_SOUTH, 41, 0.5, 0, 0.85),
    island(GLACIES_WEST_CTRL, 47, 1.0, 2, 1.0),
    island(GLACIES_MID_CTRL, 53, 1.05, 3, 1.0),
    island(GLACIES_EAST_CTRL, 59, 1.05, 4, 1.0),
    island(XANTHIC_NORTH_CTRL, 67, 1.0, 3, 1.0),
    island(XANTHIC_SOUTH_CTRL, 71, 1.0, 3, 1.0),
    island(XANTHIC_SKERRY, 73, 0.45, 0, 0.8),
  ];

  const lakes = [
    M.simplify(T.coastline(LAKE_DIUTURNA_CTRL, { seed: 83, rough: 0.55, torn: 0 }), 0.9).map((p) => p.map(round)),
  ];
  return { coast, lakes };
}

// ── 3. Rivers (Strict Source -> Mouth, SW Commonwealth Drainage, NE Ascian River) ─
// Per NS4 Ch. 27 ¶4 every Commonwealth stream flows south or southwest into SW-flowing Gyoll,
// while only the equatorial northern jungle river flows northeast; per NS5 Ch. 33 ¶24–25
// upper Gyoll runs straight SSW below Thrax through Os toward Saltus and Nessus.

const GYOLL_PTS = [
  [956, 152], [932, 184], [924, 218], [906, 250], [900, 286], [892, 320], [876, 356],
  [864, 384], [854, 412], [836, 444], [818, 474], [804, 498], [782, 536], [798, 566],
  [814, 594], [812, 628], [794, 658], [762, 686], [726, 714], [682, 736], [652, 756],
  [626, 774], [614, 782],
];

function buildRivers() {
  const raw = [
    // 1. Main River Gyoll: rises near Orithyia, flows past Thrax and straight SSW through Os,
    //    Cephissus confluence, Quiesco, SE of Saltus, through Nessus west of Citadel, into estuary.
    ["Gyoll", GYOLL_PTS],
    // 2. Acis branch: descends Thrax canyon escarpment south into upper Gyoll just below Thrax.
    [
      "Acis",
      [[872, 268], [878, 306], [876, 336], [876, 356]],
    ],
    // 3. Fluminis tributary (NS5 Ch. 28–30): short stream flowing SW from eastern foothills
    //    through Vici and Gurgustii directly into upper Gyoll at Os.
    [
      "Fluminis",
      [[982, 338], [944, 362], [900, 388], [854, 412]],
    ],
    // 4. Cephissus River: meanders east cleanly north of House Absolute into upper Gyoll below Os.
    [
      "Cephissus",
      [[546, 434], [592, 418], [642, 420], [694, 408], [748, 416], [796, 432], [836, 444]],
    ],
    // 5. Stone Town ravine stream: runs west from Stone Town highland spur to Western Ocean.
    [
      "Stone Town Ravine",
      [[702, 296], [670, 304], [628, 316], [582, 318], [534, 336], [468, 344]],
    ],
    // 6. Lake Diuturna alpine inlet & western outlet to Ocean.
    [
      "Diuturna Inlet",
      [[732, 128], [702, 146], [672, 158]],
    ],
    [
      "Diuturna Outlet",
      [[596, 186], [552, 210], [502, 224]],
    ],
    // 7. Northern Equatorial Jungle River (NS4 Ch. 27 ¶4): ONLY river flowing NE past Ziggurat!
    [
      "Equatorial Jungle River",
      [[1056, 118], [1096, 94], [1142, 86], [1188, 72], [1246, 74], [1308, 62], [1378, 62]],
    ],
    // 8. Southern Commonwealth Uplands Creek: gentle floodplain meanders draining SSW into southern bay.
    [
      "Southern Uplands Creek",
      [[1036, 668], [1010, 688], [1014, 714], [988, 738], [964, 756], [966, 782], [948, 798], [936, 818]],
    ],
    // 9. Southeastern Highland River: winds organically SW off the Cordillera foothills into southern bay.
    [
      "SE Highland River",
      [[1178, 624], [1154, 646], [1128, 664], [1126, 692], [1102, 714], [1076, 738], [1078, 764], [1054, 788], [1042, 814]],
    ],
  ];

  return raw.map(([name, pts]) => {
    const s = cleanPolyline(smooth(pts, 12), { maxTurn: 120, minStep: 2.0, loopTol: 2.5 });
    assertCleanPolyline(`river ${name}`, s, 130);
    return s;
  });
}

// ── 4. Majestic Andean Cordillera, Carved Northern Mountains & Foothills ─────
// Broken cleanly at river valleys and well clear of forests & Thrax label.

function buildRidges() {
  const raw = [
    // Eastern Andean-echoing Cordillera (continuous continental spine + stepped western spurs)
    [[1254, 154], [1278, 212], [1268, 274], [1292, 336], [1298, 392], [1270, 456], [1240, 520], [1206, 586]],
    [[1218, 194], [1234, 252], [1226, 308]],
    [[1236, 434], [1214, 492], [1188, 548]],
    [[1192, 650], [1156, 704], [1110, 756]],
    // Mount Typhon massif & northern carved peaks (strictly clear of Forest #2 east of x=992!)
    [[996, 186], [1036, 178], [1074, 190], [1112, 206]],
    [[1106, 248], [1146, 236], [1182, 250]],
    [[914, 246], [938, 236], [960, 242]],
    // Thrax western canyon escarpment (west of "Thrax" label at x=825..866!)
    [[782, 266], [802, 258], [820, 266]],
    [[774, 318], [794, 326], [812, 318]],
    // Central-northern carved range between Stone Town and Lake Diuturna
    [[522, 268], [566, 252], [612, 260], [658, 244]],
    [[716, 224], [766, 212], [818, 220], [858, 208]],
    // Frozen NW alpine cliff south-west of The Last House
    [[542, 96], [592, 84], [642, 92], [680, 86]],
    // Orithyia northern frontier crest
    [[842, 46], [898, 36], [954, 46], [1008, 38]],
  ];
  return raw.map((line) => smooth(line, 16).map((p) => p.map(round)));
}

function buildHills() {
  const raw = [
    // Western coastal & pampa rolling hills
    [[530, 504], [576, 488], [624, 500]],
    [[524, 620], [574, 608], [620, 622]],
    [[566, 376], [614, 366], [654, 378]],
    // Central-eastern Commonwealth rolling uplands (clear of Vici/Os/COMMONWEALTH)
    [[978, 306], [1018, 298], [1054, 310]],
    [[1074, 558], [1118, 546], [1158, 560]],
    [[866, 736], [912, 724], [946, 738]],
    [[744, 780], [794, 770], [842, 784]],
    // Subpolar Glacies highland spine
    [[1102, 892], [1148, 884], [1188, 898]],
  ];
  return raw.map((line) => smooth(line, 16).map((p) => p.map(round)));
}

// ── 5. Organic Multi-Lobed Biomes (Zero Forest-Mountain or Forest-Label Collisions) ─

function organicPatch(ctrl, seed, rough = 0.72, reach = 1.6) {
  return M.simplify(T.coastline(ctrl, { seed, rough, torn: 0 }), reach).map((p) => p.map(round));
}

function buildForests() {
  return [
    // 1. Equatorial Northern Rainforest (carved glades around Ziggurat & War Camp)
    organicPatch([
      [1054, 88], [1092, 62], [1132, 70], [1174, 54], [1228, 62], [1278, 72],
      [1318, 92], [1312, 126], [1268, 120], [1234, 138], [1182, 122], [1136, 140], [1082, 124], [1046, 110],
    ], 101, 0.62),
    // 2. Montane Jungle Saddle (organic multi-lobed highland woods south of Mount Typhon)
    organicPatch([
      [992, 234], [1022, 218], [1052, 232], [1082, 222], [1102, 240],
      [1086, 260], [1058, 256], [1042, 278], [1014, 272], [1002, 256], [986, 248],
    ], 107, 0.78),
    // 3. Vodalus's Wood & Cephissus Border (tucked south of House Absolute label y >= 478!)
    organicPatch([
      [630, 492], [674, 476], [716, 488], [734, 514], [712, 546],
      [678, 532], [644, 546], [620, 518],
    ], 113, 0.62),
    // 4. Cordillera Foothill Woodlands (organic crescent woodland with indented glades east of Vici)
    organicPatch([
      [1084, 336], [1118, 316], [1152, 334], [1188, 322], [1214, 348],
      [1200, 380], [1216, 412], [1186, 428], [1156, 402], [1128, 422],
      [1098, 404], [1112, 376], [1076, 366],
    ], 127, 0.8),
    // 5. Southern Commonwealth Uplands Forest (irregular elongated woodland cleanly east of Citadel of Nessus)
    organicPatch([
      [1018, 608], [1046, 586], [1078, 598], [1102, 592], [1104, 624],
      [1084, 640], [1088, 666], [1056, 672], [1038, 650], [1016, 652], [1012, 628],
    ], 131, 0.78),
    // 6. Orithyia Frontier Camp Woods
    organicPatch([
      [754, 78], [798, 60], [852, 70], [872, 100], [842, 130],
      [800, 114], [762, 126], [742, 100],
    ], 137, 0.58),
  ];
}

function buildDeserts() {
  return [
    // 1. Cold Southern Steppe & Abandoned Stone Wastes
    organicPatch([
      [718, 756], [768, 738], [826, 748], [878, 768], [866, 804],
      [818, 796], [774, 818], [724, 804], [704, 780],
    ], 149, 0.62),
    // 2. Western Pampa Arid Escarpment
    organicPatch([
      [502, 476], [546, 454], [596, 466], [614, 502], [588, 542],
      [554, 526], [516, 546], [492, 514],
    ], 151, 0.62),
    // 3. Eastern Rain-Shadow Steppe (lee valley along Cordillera, cleanly east of Southern Uplands Forest)
    organicPatch([
      [1116, 586], [1152, 568], [1192, 580], [1202, 614], [1172, 648],
      [1146, 636], [1122, 656], [1108, 628], [1116, 608],
    ], 157, 0.68),
  ];
}

function buildMarshes() {
  return [
    // 1. Gyoll Delta Reed Flats & Tidal Salt Marshes
    organicPatch([
      [600, 728], [646, 712], [688, 726], [692, 756], [652, 764], [610, 754], [588, 740],
    ], 163, 0.5),
    // 2. Lake Diuturna Brackish Reed Margins
    organicPatch([
      [672, 168], [702, 158], [726, 174], [716, 200], [684, 204], [666, 190],
    ], 167, 0.5),
    // 3. Equatorial Northern Fens
    organicPatch([
      [1136, 42], [1186, 32], [1238, 42], [1248, 62], [1206, 70], [1156, 64], [1128, 54],
    ], 173, 0.5),
  ];
}

// ── 6. Organic River-Hugging Nessus Footprint, SDF Blocks & Engraved Rampart ─
// Modeled on war-worlds's London: a single contiguous organic metropolitan footprint
// embracing both banks of River Gyoll, carved by SDF contours so ZERO blocks ever
// overlap each other, ZERO blocks are crossed by Gyoll, and ZERO detached tiles float
// outside the ancient bastion perimeter.

const NESSUS_PERIMETER = [
  [770, 586], [790, 568], [822, 558], [854, 568], [868, 594], [866, 622],
  [862, 650], [842, 672], [812, 686], [786, 702], [752, 714], [736, 702],
  [756, 678], [766, 652], [764, 622], [766, 598],
];

function clamp01(v, lo = 0, hi = 1) {
  return Math.max(lo, Math.min(hi, v));
}

function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise2(x, y, seed) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2(x, y, seed, oct = 2) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * valueNoise2(x * freq, y * freq, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / (norm || 1);
}

function marchingContours(f, w, h, level) {
  const next = new Map();
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : f[y * w + x]);
  const W = w + 2;
  const id = (x, y, v) => ((y + 1) * W + x + 1) * 2 + v;
  for (let y = -1; y < h; y++) {
    for (let x = -1; x < w; x++) {
      const a = at(x, y) > level, b = at(x + 1, y) > level, c = at(x + 1, y + 1) > level, d = at(x, y + 1) > level;
      const k = a * 8 + b * 4 + c * 2 + d;
      if (k === 0 || k === 15) continue;
      const top = id(x, y, 0), right = id(x + 1, y, 1), bot = id(x, y + 1, 0), left = id(x, y, 1);
      const go = (p, q) => next.set(p, q);
      if (k === 1) go(bot, left); else if (k === 2) go(right, bot); else if (k === 3) go(right, left);
      else if (k === 4) go(top, right); else if (k === 5) { go(top, left); go(bot, right); }
      else if (k === 6) go(top, bot); else if (k === 7) go(top, left); else if (k === 8) go(left, top);
      else if (k === 9) go(bot, top); else if (k === 10) { go(left, bot); go(right, top); }
      else if (k === 11) go(right, top); else if (k === 12) go(left, right); else if (k === 13) go(bot, right);
      else go(left, bot);
    }
  }
  const pt = (e) => {
    const v = e % 2, g = (e - v) / 2, x = (g % W) - 1, y = Math.floor(g / W) - 1;
    const p = at(x, y), q = v ? at(x, y + 1) : at(x + 1, y);
    const t = clamp01((level - p) / (q - p || 1), 0.02, 0.98);
    return v ? [x, y + t] : [x + t, y];
  };
  const rings = [];
  for (const start of [...next.keys()]) {
    if (!next.has(start)) continue;
    const out = [];
    let e = start;
    while (next.has(e)) {
      const q = next.get(e);
      next.delete(e);
      out.push(pt(e));
      e = q;
    }
    if (out.length > 3) rings.push(out);
  }
  return rings;
}

function buildBlocks() {
  const gyollSmooth = smooth(GYOLL_PTS, 10);
  // Radial & riverside avenues carving Nessus into distinct historic quarters
  const AVENUES = [
    [[764, 608], [812, 608], [868, 604]],
    [[762, 636], [810, 638], [864, 636]],
    [[784, 568], [784, 624], [782, 676]],
    [[836, 564], [836, 622], [834, 674]],
    [[752, 674], [794, 662], [848, 664]],
    [[780, 586], [824, 584], [864, 584]],
  ];

  const xs = NESSUS_PERIMETER.map((p) => p[0]);
  const ys = NESSUS_PERIMETER.map((p) => p[1]);
  const bx0 = Math.floor(Math.min(...xs) - 8);
  const by0 = Math.floor(Math.min(...ys) - 8);
  const bw = Math.ceil(Math.max(...xs) - bx0 + 8);
  const bh = Math.ceil(Math.max(...ys) - by0 + 8);
  const cell = 1.6;
  const w = Math.round(bw / cell) + 1;
  const h = Math.round(bh / cell) + 1;
  const field = new Float32Array(w * h);

  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const x = bx0 + i * cell, y = by0 + j * cell;
      let d = polyDepth([x, y], NESSUS_PERIMETER) - 3.0 + (fbm2(x / 18, y / 18, 41, 2) - 0.5) * 2.2;
      if (d <= 0) {
        field[j * w + i] = -3;
        continue;
      }
      // Wide open river corridor along Gyoll: ZERO blocks ever touch the river!
      const dg = lineDist([x, y], gyollSmooth);
      if (dg < 7.4) d = Math.min(d, dg - 7.4);
      for (const av of AVENUES) {
        const da = lineDist([x, y], av);
        if (da < 2.2) d = Math.min(d, da - 2.2);
      }
      field[j * w + i] = d;
    }
  }

  const citadelCenter = [848, 620];
  const blocks = [];
  for (const r of marchingContours(field, w, h, 0)) {
    const pts = r.map(([x, y]) => [round(bx0 + x * cell), round(by0 + y * cell)]);
    const area = Math.abs(signedArea(pts));
    if (area < 58) continue;
    const simp = M.simplify([...pts, pts[0]], 1.1).slice(0, -1).map((p) => p.map(round));
    if (simp.length < 4) continue;
    const cx = simp.reduce((s, p) => s + p[0], 0) / simp.length;
    const cy = simp.reduce((s, p) => s + p[1], 0) / simp.length;
    const isCitadel = cx > 824 && dist([cx, cy], citadelCenter) < 34;
    blocks.push({
      points: M.ensureMinVertices(simp, 4, 1),
      kind: isCitadel ? "civic" : "district",
      hatch: isCitadel ? "cross" : "diagonal",
    });
  }
  return blocks;
}

// Engraved double-lined antique bastion rampart enclosing Nessus (replaces railroad-track kind:"wall").
function buildNessusRampart() {
  const closed = [...NESSUS_PERIMETER, NESSUS_PERIMETER[0]];
  const inner = K.offset(NESSUS_PERIMETER, -2.4);
  const innerClosed = [...inner, inner[0]];
  const parts = [
    pen(closed, 1.35, { tint: "#4a3524", press: [1, 1], curved: false }),
    pen(innerClosed, 0.55, { tint: "#7a5e44", press: [1, 1], curved: false }),
  ];
  // Delicate corner bastion diamonds on key perimeter salients
  for (const idx of [0, 2, 4, 6, 8, 13]) {
    const [bx, by] = NESSUS_PERIMETER[idx];
    parts.push(facet(P.diamond(bx, by, 2.6, 2.6), "#5d432d", false));
  }
  return group(...parts);
}

// ── 7. Permanent Imperial Highways, Roads, Mountain Tracks & Sea Lanes ───────

function buildRoads() {
  const raw = [
    // Great Northward Commonwealth Highway: Nessus -> Piteous Gate -> Saltus -> Forbidden Road -> House Absolute -> Thrax
    {
      kind: "highway",
      minZoom: 1,
      points: [
        [784, 616], [802, 588], [822, 558], [790, 546], [752, 532],
        [770, 500], [786, 468], [758, 452], [734, 444], [788, 412],
        [832, 368], [860, 336], [880, 308],
      ],
    },
    // Pampa Cattle Road: House Absolute -> Cephissus -> Herdsman's Sod House -> Stone Town -> Thrax
    {
      kind: "road",
      minZoom: 1,
      points: [
        [734, 444], [712, 426], [688, 408], [704, 384], [712, 364],
        [692, 332], [674, 302], [746, 300], [818, 304], [880, 308],
      ],
    },
    // Fluminis Footpath & Upper Gyoll River Road: Vici -> Gurgustii -> Os -> Quiesco -> Saltus
    {
      kind: "road",
      minZoom: 1,
      points: [
        [944, 362], [900, 388], [854, 412], [836, 444], [804, 498], [752, 532],
      ],
    },
    // Mountain Flight Track: Thrax -> Casdoe -> Sorcerers' Tree Village -> Mount Typhon -> Lake Diuturna south shore
    {
      kind: "track",
      minZoom: 1,
      points: [
        [880, 308], [918, 294], [954, 282], [990, 270], [1022, 256],
        [1032, 220], [1032, 186], [966, 178], [894, 182], [814, 192], [734, 202], [652, 208],
      ],
    },
    // Orithyia Northern Military Highway: Baldanders's Castle -> Orithyia Glade -> Lazaret -> Eighteenth Bacele -> Battle Valley -> Ziggurat -> Ascian Camp
    {
      kind: "highway",
      minZoom: 1,
      points: [
        [646, 134], [718, 146], [794, 152], [804, 118], [810, 86],
        [854, 90], [896, 94], [932, 118], [960, 146], [1048, 114], [1134, 82], [1206, 94], [1276, 110],
      ],
    },
    // Mannea's High Cliff Trail: Pelerines' Lazaret -> The Last House
    {
      kind: "track",
      minZoom: 1,
      points: [[810, 86], [756, 72], [704, 60]],
    },
    // Southern Ocean & Xanthic sea lanes (strictly over open water!)
    {
      kind: "sealane",
      minZoom: 1,
      points: [[510, 806], [562, 796], [614, 774]],
    },
    {
      kind: "sealane",
      minZoom: 1,
      points: [[614, 774], [690, 888], [826, 926], [984, 858], [1156, 842], [1286, 766]],
    },
  ];

  return raw.map((r, idx) => {
    const pts = cleanPolyline(r.points, { maxTurn: 128, minStep: 1.5, loopTol: 2.0 });
    assertCleanPolyline(`road[${idx}] (${r.kind})`, pts, 136);
    return { ...r, points: pts };
  });
}

// ── 8. Reference-Only Vector Furniture (Title Plaque, Two Insets, Compass, Key, Polar Frost) ─

// Broken dashed ring marking visibly estimated sites (modeled on pirate-freedom).
function vague([x, y], r = 7.5) {
  return facet(
    P.joined(
      times(8, (i) => {
        const on = (q, a) => [
          round(x + q * Math.cos(K.rad(i * 45 + a))),
          round(y + q * Math.sin(K.rad(i * 45 + a))),
        ];
        return [on(r + 0.75, 6), on(r + 0.8, 21), on(r + 0.75, 36), on(r - 0.75, 36), on(r - 0.65, 21), on(r - 0.75, 6)];
      }),
    ),
    "#5a3a22",
    false,
  );
}

// Engraved double-ruled inset frame with drop shadow and clean title strip.
function insetFrame([x, y, w, h], bodyParts) {
  const rule = (d, weight) =>
    pen([...box(x - d, y - d, w + 2 * d, h + 2 * d), [x - d, y - d]], weight, { press: [1, 1], curved: false });
  return group(
    shadow(box(x + 4, y + 5, w, h), false),
    bodyParts,
    facet(box(x, y, w, 28), PAPER, false),
    pen([[x, y + 28], [x + w, y + 28]], 0.9, { press: [1, 1], curved: false }),
    rule(0, 0.75),
    rule(3.5, 1.85),
  );
}

// Inset 1: Higher Universe & Solar Orbit (archival celestial plate — high-contrast across Parchment, Relief & Ink).
function buildYesodInset(spot) {
  const [x, y, w, h] = INSET_YESOD;
  const rnd = K.dice(29);
  const frame = [x, y, x + w, y + h];
  const cut = (pts) => M.clip(pts, frame);
  const parts = [facet(box(x, y, w, h), VOID_BANDS[0], false)];

  // Soft archival celestial latitude bands (pale enough in Ink so LUNE/VERTHANDI keep crisp dark-ink contrast!)
  for (const [k, frac] of [[1, 0.44], [2, 0.74]]) {
    const wave = smooth(
      times(7, (i) => [x + (i * w) / 6, y + h * frac + Math.sin(i * 1.1 + k) * 7]),
      12,
    );
    parts.push(facet(cut([[x, y + h], ...wave, [x + w, y + h]]), VOID_BANDS[k], false));
  }

  // Delicate engraved celestial meridian & ecliptic graticule arcs
  parts.push(
    pen(smooth([[x + 12, y + 148], [x + 174, y + 128], [x + w - 12, y + 148]], 12), 0.45, { tint: VOID_LINE, press: [1, 1], curved: false }),
    pen(smooth([[x + 174, y + 32], [x + 174, y + h - 8]], 12), 0.4, { tint: VOID_LINE, press: [1, 1], curved: false }),
  );

  // Fine engraved celestial stars (clear of labels, crisp in Parchment and monochrome Ink!)
  for (let i = 0; i < 28; i++) {
    const sx = rnd(x + 14, x + w - 14);
    const sy = rnd(y + 38, y + h - 12);
    if (sy < y + 88 && (Math.abs(sx - spot.lune[0]) < 48 || Math.abs(sx - spot.verthandi[0]) < 62)) continue;
    const r = rnd(0.9, 1.8);
    parts.push(facet(P.star(sx, sy, r * 1.5, r * 0.4, 4), VOID_LINE, false));
  }

  // Engraved orbital arc sweeping across Lune & Verthandi with fine degree ticks
  const arcPts = [[x + 24, y + 92], [x + 88, y + 74], [x + 174, y + 66], [x + 260, y + 74], [x + 324, y + 92]];
  const arcLine = smooth(arcPts, 10);
  parts.push(pen(arcLine, 0.9, { tint: INK, press: [1, 1], curved: false }));
  const tickPairs = [0.18, 0.35, 0.5, 0.65, 0.82].map((u) => {
    const idx = Math.min(arcLine.length - 2, Math.max(1, Math.round(u * (arcLine.length - 1))));
    const p = arcLine[idx];
    return [[p[0], p[1] - 2.6], [p[0], p[1] + 2.6]];
  });
  parts.push(strokes(tickPairs, 0.55, VOID_LINE));

  // Lune (emerald irrigated moon with engraved crescent shading)
  const [lx, ly] = spot.lune;
  parts.push(
    facet(ring(lx, ly, 9.2, 9.2, 16), "#6ea37d", false),
    facet(ring(lx - 2.0, ly - 1.6, 5.4, 5.4, 12), "#9ac4a2", false),
    pen([...ring(lx, ly, 9.2, 9.2, 16), [lx + 9.2, ly]], 0.95, { tint: INK, press: [1, 1], curved: false }),
  );

  // Red Verthandi with two pale gray moons (NS5 Ch. 4 ¶38, Ch. 6 ¶12 — Mars, NO Saturn ring!)
  const [vx, vy] = spot.verthandi;
  parts.push(
    facet(ring(vx, vy, 7.8, 7.8, 16), "#b85842", false),
    facet(ring(vx - 1.8, vy - 1.4, 4.4, 4.4, 12), "#d67f66", false),
    pen([...ring(vx, vy, 7.8, 7.8, 16), [vx + 7.8, vy]], 0.95, { tint: INK, press: [1, 1], curved: false }),
    facet(ring(vx - 14.5, vy - 2.5, 2.2, 2.2, 10), "#dce1e8", false),
    pen([...ring(vx - 14.5, vy - 2.5, 2.2, 2.2, 10), [vx - 12.3, vy - 2.5]], 0.65, { tint: INK, press: [1, 1], curved: false }),
    facet(ring(vx + 15.2, vy + 3.0, 1.8, 1.8, 10), "#d0d6de", false),
    pen([...ring(vx + 15.2, vy + 3.0, 1.8, 1.8, 10), [vx + 17.0, vy + 3.0]], 0.65, { tint: INK, press: [1, 1], curved: false }),
  );

  // Sculpted sanctuary Isle of Yesod: indented headland cove, shoal contour, terraced marble summit & central pavilion
  const [yx, yy] = spot["isle-of-yesod"];
  const ic = yy - 24;
  const yesodCtrl = [
    [yx - 28, ic - 2], [yx - 22, ic - 15], [yx - 6, ic - 20], [yx + 10, ic - 17],
    [yx + 26, ic - 10], [yx + 30, ic + 2], [yx + 20, ic + 12], [yx + 12, ic + 17],
    [yx + 2, ic + 11], [yx - 8, ic + 17], [yx - 24, ic + 12], [yx - 30, ic + 5],
  ];
  const yesodPoly = M.simplify(T.coastline(yesodCtrl, { seed: 91, rough: 0.78, torn: 1 }), 0.85);
  const yesodShoal = K.offset(yesodPoly, 4.5);
  const yesodInner = K.offset(yesodPoly, -3.2);
  parts.push(
    facet(yesodShoal, "#e8f0f4", false),
    pen([...yesodShoal, yesodShoal[0]], 0.45, { tint: VOID_LINE, press: [1, 1], curved: false }),
    facet(yesodPoly, USHAS_LAND, false),
    pen([...yesodInner, yesodInner[0]], 0.5, { tint: "#8c7758", press: [1, 1], curved: false }),
    // Stepped concentric sanctuary terraces & central marble pinnacle
    facet(ring(yx, ic - 1, 11.5, 7.6, 14), "#dfd0a6", false),
    pen([...ring(yx, ic - 1, 11.5, 7.6, 14), [yx + 11.5, ic - 1]], 0.65, { tint: INK, press: [1, 1], curved: false }),
    facet(ring(yx, ic - 2, 5.8, 3.8, 12), "#f8f0dc", false),
    pen([...ring(yx, ic - 2, 5.8, 3.8, 12), [yx + 5.8, ic - 2]], 0.65, { tint: INK, press: [1, 1], curved: false }),
    facet([[yx - 2.6, ic - 2], [yx, ic - 10.5], [yx + 2.6, ic - 2]], "#fbf5e6", false),
    pen([[yx - 2.6, ic - 2], [yx, ic - 10.5], [yx + 2.6, ic - 2]], 0.75, { tint: INK, press: [1, 1], curved: false }),
    pen([...yesodPoly, yesodPoly[0]], 1.2, { tint: INK, press: [1, 1], curved: false }),
  );

  // Museum-print engraved solar light-sail vessel for Tzadkiel's Starship (strictly above its y=424 label!)
  const [sx, sy] = spot["tzadkiels-starship"];
  const sc = sy - 30;
  const upperRightSail = smooth([[sx + 2, sc - 22], [sx + 16, sc - 13], [sx + 24, sc - 4], [sx + 12, sc - 2], [sx + 2, sc - 5]], 6);
  const upperLeftSail = smooth([[sx - 2, sc - 22], [sx - 16, sc - 13], [sx - 24, sc - 4], [sx - 12, sc - 2], [sx - 2, sc - 5]], 6);
  const lowerRightSail = smooth([[sx + 2, sc - 2], [sx + 18, sc + 2], [sx + 14, sc + 12], [sx + 3, sc + 7]], 6);
  const lowerLeftSail = smooth([[sx - 2, sc - 2], [sx - 18, sc + 2], [sx - 14, sc + 12], [sx - 3, sc + 7]], 6);
  parts.push(
    // Four swept gossamer silver sails with crisp engraved rigging outlines
    facet(upperRightSail, "#f4f7fb", false),
    facet(upperLeftSail, "#dfe6f0", false),
    facet(lowerRightSail, "#eef2f8", false),
    facet(lowerLeftSail, "#d4dde9", false),
    pen([...upperRightSail, upperRightSail[0]], 0.8, { tint: INK, press: [1, 1], curved: false }),
    pen([...upperLeftSail, upperLeftSail[0]], 0.8, { tint: INK, press: [1, 1], curved: false }),
    pen([...lowerRightSail, lowerRightSail[0]], 0.75, { tint: INK, press: [1, 1], curved: false }),
    pen([...lowerLeftSail, lowerLeftSail[0]], 0.75, { tint: INK, press: [1, 1], curved: false }),
    // Fine sail batten & rigging stay lines
    strokes(
      [
        [[sx + 2, sc - 14], [sx + 18, sc - 7]],
        [[sx - 2, sc - 14], [sx - 18, sc - 7]],
        [[sx - 24, sc - 4], [sx + 24, sc - 4]],
        [[sx - 16, sc + 4], [sx + 16, sc + 4]],
      ],
      0.55,
      VOID_LINE,
    ),
    // Tapered central spindle hull & stern keel fin
    facet([[sx, sc - 25], [sx + 3.2, sc - 6], [sx + 2.4, sc + 14], [sx, sc + 18], [sx - 2.4, sc + 14], [sx - 3.2, sc - 6]], "#b6c2d2", false),
    facet([[sx, sc - 25], [sx + 3.2, sc - 6], [sx + 2.4, sc + 14], [sx, sc + 18]], "#e6ecf4", false),
    pen([[sx, sc - 25], [sx + 3.2, sc - 6], [sx + 2.4, sc + 14], [sx, sc + 18], [sx - 2.4, sc + 14], [sx - 3.2, sc - 6], [sx, sc - 25]], 0.95, { tint: INK, press: [1, 1], curved: false }),
    pen([[sx, sc - 26], [sx, sc + 19]], 0.85, { tint: INK, press: [1, 1], curved: false }),
  );

  return insetFrame(INSET_YESOD, parts);
}

// Inset 2: Flooded Waters of Ushas, Engraved Reborn Coastline & Connected Brook Madregot.
function buildUshasInset(spot) {
  const [x, y, w, h] = INSET_USHAS;
  const parts = [facet(box(x, y, w, h), USHAS_SEA, false)];

  // Subtle concentric submerged bathymetry rings in the flooded Ushas ocean
  const [fx, fy] = spot["flooded-ushas-sea"];
  parts.push(
    facet(ring(fx, fy, 74, 40, 20), "#b2cac7", false),
    facet(ring(fx, fy, 46, 25, 16), "#a6c1be", false),
  );

  // Delicate sea wave strokes inside Inset 2 (away from text)
  const rnd = K.dice(43);
  const wavePairs = [];
  for (let i = 0; i < 12; i++) {
    const wx = rnd(x + 170, x + w - 22);
    const wy = rnd(y + 188, y + h - 18);
    wavePairs.push([[wx - 7, wy], [wx + 7, wy]]);
  }
  parts.push(strokes(wavePairs, 0.65, "#6b9196"));

  // Curved Corridors-of-Time meadow nook for visibly estimated Brook Madregot
  const [mx, my] = spot["brook-madregot"];
  const nookEdge = smooth([[x + 118, y + 28], [x + 124, y + 72], [x + 158, y + 96], [x + 250, y + 102], [x + w, y + 102]], 10);
  const nook = [...nookEdge, [x + w, y + 28]];
  const brookLine = smooth(
    [[x + w, y + 36], [x + 322, y + 54], [mx, my], [x + 244, y + 84], [x + 216, y + 95], [x + 196, y + 100]],
    10,
  );
  parts.push(
    facet(nook, "#e5ecd8", false),
    pen(nookEdge, 0.9, { tint: "#4a5c44", press: [1, 1], curved: false }),
    pen(brookLine, 1.6, { tint: SEA_DARK, press: [0.55, 1], curved: false }),
    vague([mx, my], 8),
  );

  // Newly uplifted headland-and-bay coast of reborn Ushas (SW quadrant of Inset 2)
  const ushasCtrl = [
    [x + 18, y + 164], [x + 36, y + 138], [x + 64, y + 128], [x + 92, y + 136],
    [x + 110, y + 154], [x + 96, y + 170], [x + 104, y + 188], [x + 122, y + 204],
    [x + 118, y + 228], [x + 102, y + 252], [x + 74, y + 258], [x + 46, y + 248],
    [x + 22, y + 238], [x + 12, y + 212], [x + 14, y + 186],
  ];
  const ushasPoly = M.simplify(T.coastline(ushasCtrl, { seed: 79, rough: 0.84, torn: 1 }), 0.85);
  const ushasShoal = K.offset(ushasPoly, 6.2);
  const ushasShoal2 = K.offset(ushasPoly, 3.0);
  const ushasInnerCoast = K.offset(ushasPoly, -4.0);
  const ushasWood = M.simplify(
    T.coastline(
      [
        [x + 32, y + 176], [x + 54, y + 156], [x + 80, y + 166], [x + 92, y + 186],
        [x + 78, y + 204], [x + 88, y + 220], [x + 68, y + 232], [x + 44, y + 222],
        [x + 28, y + 204], [x + 38, y + 190],
      ],
      { seed: 89, rough: 0.78, torn: 0 },
    ),
    0.95,
  );
  parts.push(
    facet(ushasShoal, USHAS_SHOAL, false),
    pen([...ushasShoal2, ushasShoal2[0]], 0.45, { tint: "#6b9196", press: [1, 1], curved: false }),
    facet(ushasPoly, USHAS_LAND, false),
    pen([...ushasInnerCoast, ushasInnerCoast[0]], 0.5, { tint: "#a89268", press: [1, 1], curved: false }),
    facet(ushasWood, USHAS_WOOD, false),
    pen([...ushasPoly, ushasPoly[0]], 1.3, { tint: INK, press: [1, 1], curved: false }),
  );
  // Crisp copperplate pen-engraved woodland canopy clusters (organic twin-lobed crowns, crisp in Ink!)
  const treeArcs = [
    [x + 52, y + 172, 4.6], [x + 67, y + 176, 4.2], [x + 42, y + 186, 4.4], [x + 59, y + 188, 4.8],
    [x + 74, y + 185, 4.0], [x + 48, y + 202, 4.6], [x + 66, y + 201, 4.4], [x + 39, y + 212, 4.2],
    [x + 57, y + 214, 4.6], [x + 73, y + 216, 4.0],
  ];
  for (const [tx, ty, tr] of treeArcs) {
    const crown = smooth(
      [
        [tx - tr, ty + 1.0],
        [tx - tr * 0.85, ty - tr * 0.55],
        [tx - tr * 0.3, ty - tr * 0.92],
        [tx + tr * 0.25, ty - tr * 0.98],
        [tx + tr * 0.82, ty - tr * 0.52],
        [tx + tr, ty + 1.0],
      ],
      4,
    );
    parts.push(
      facet(crown, "#9ab072", false),
      pen(crown, 0.72, { tint: "#3e4f2f", press: [0.55, 0.55], curved: false }),
      pen([[tx, ty + 1.0], [tx, ty + 2.6]], 0.6, { tint: "#4a3826", press: [1, 1], curved: false }),
    );
  }
  // Finely hachured rolling coastal hills along the southern upland ridge of reborn Ushas
  for (const [hx, hy, rw, rh] of [[x + 40, y + 236, 11.5, 6.8], [x + 62, y + 242, 14.5, 8.4], [x + 84, y + 236, 11.5, 6.8]]) {
    const arc = smooth([[hx - rw, hy], [hx - rw * 0.45, hy - rh * 0.85], [hx, hy - rh], [hx + rw * 0.45, hy - rh * 0.85], [hx + rw, hy]], 6);
    const shade = [[hx, hy - rh], ...arc.slice(Math.floor(arc.length / 2)), [hx + 1, hy]];
    parts.push(
      facet(arc, "#dfd0a6", false),
      facet(shade, "#bfa882", false),
      pen(arc, 0.9, { tint: INK, press: [0.55, 0.55], curved: false }),
      strokes(
        [
          [[hx + 1.5, hy - rh * 0.65], [hx + rw * 0.35, hy - 0.8]],
          [[hx + rw * 0.3, hy - rh * 0.52], [hx + rw * 0.62, hy - 0.6]],
        ],
        0.5,
        INK,
      ),
    );
  }

  return insetFrame(INSET_USHAS, parts);
}

// Subtle cool polar glacial wash on Glacies & Southern Isles (distinguishes subpolar south from warm equatorial Ascia).
function buildGlaciesFrost(coast) {
  const glacies = coast.slice(4, 7);
  const parts = [];
  for (const poly of glacies) {
    const inset1 = K.offset(poly, -2.6);
    if (inset1.length >= 4) {
      parts.push(glow(inset1, "#c4dff0"), glow(inset1, "#e6f4fb"));
    }
  }
  return group(...parts);
}

// Vector "N" (top) and bold southern-hemisphere "S" (bottom) on the wind compass rose.
function compassLetters([cx, cy], r) {
  const ny = cy - r - 10, nh = 8.5, nw = 6.2;
  const sy = cy + r + 11;
  const sPts = [
    [cx + 3.2, sy - 3.6], [cx + 1.2, sy - 4.6], [cx - 1.8, sy - 4.2], [cx - 3.0, sy - 2.2],
    [cx - 1.8, sy - 0.2], [cx + 1.8, sy + 0.6], [cx + 3.2, sy + 2.4], [cx + 1.6, sy + 4.4],
    [cx - 1.8, sy + 4.4], [cx - 3.2, sy + 3.2],
  ];
  return group(
    pen([[cx - nw / 2, ny + nh / 2], [cx - nw / 2, ny - nh / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx - nw / 2, ny - nh / 2], [cx + nw / 2, ny + nh / 2]], 1.45, { tint: INK, press: [1, 1], curved: false }),
    pen([[cx + nw / 2, ny + nh / 2], [cx + nw / 2, ny - nh / 2]], 1.4, { tint: INK, press: [1, 1], curved: false }),
    pen(sPts, 1.55, { tint: CRIMSON, press: [1, 1], curved: false }),
  );
}

function buildScene(spot, coast) {
  const [tx, ty, tw, th] = TITLE_BOX;
  const tm = round(tx + tw / 2);
  const scaleWidth = 108;
  const barX = round(tm - scaleWidth / 2);
  const barY = ty + 96;

  const [kx, ky, kw, kh] = KEY_BOX;

  return group(
    buildGlaciesFrost(coast),
    buildNessusRampart(),
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.bar(barX, barY, scaleWidth, 4),
    buildYesodInset(spot),
    buildUshasInset(spot),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], COMPASS_R, { kind: "wind", tint: CRIMSON }),
    compassLetters(COMPASS_AT, COMPASS_R),
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    vague([kx + 32, ky + 32], 6.8),
    pen([[kx + 18, ky + 56], [kx + kw - 18, ky + 56]], 0.75, { tint: GILT, press: [1, 1], curved: false }),
  );
}

module.exports = {
  TITLE_BOX,
  INSET_YESOD,
  INSET_USHAS,
  COMPASS_AT,
  COMPASS_R,
  KEY_BOX,
  cleanPolyline,
  assertCleanPolyline,
  assertNoRiverRidgeCrossings,
  buildCoast,
  buildRivers,
  buildRidges,
  buildHills,
  buildForests,
  buildDeserts,
  buildMarshes,
  buildBlocks,
  buildRoads,
  buildScene,
};
