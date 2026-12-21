#!/usr/bin/env node
// node tools/generators/malazan-malaz-city.js [outDir]
// Deterministic urban harbor-city survey generator for Malaz City & the Deadhouse Precinct
// across Deadhouse Landing, Gardens of the Moon, Night of Knives, and The Bonehunters.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  round, dice, shape, line, group, box, ring, smooth, rough,
} = require("../kit/shapes");
const { ship, boat } = require("../kit/figures");
const { writeSheet } = require("../kit/write");

const REPO = path.resolve(__dirname, "../..");
const DEFAULT_OUT = path.join(REPO, "data", "malazan-malaz-city");

// Track B printed citations (zero web URLs, zero weak domains).
const CITE = {
  dl1: "Ian C. Esslemont, Deadhouse Landing (Tor, 2017), Prologue & Ch. 1–4",
  dl2: "Ian C. Esslemont, Deadhouse Landing (Tor, 2017), Ch. 5–12",
  dl3: "Ian C. Esslemont, Deadhouse Landing (Tor, 2017), Ch. 13–17",
  dl4: "Ian C. Esslemont, Deadhouse Landing (Tor, 2017), Ch. 18–19 & Epilogue",
  gotm0: "Steven Erikson, Gardens of the Moon (Tor, 2004), Prologue",
  gotm1: "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 4 & Ch. 9",
  gotm2: "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 24",
  nok1: "Ian C. Esslemont, Night of Knives (Tor, 2009), Prologue & Ch. 1",
  nok2: "Ian C. Esslemont, Night of Knives (Tor, 2009), Ch. 2",
  nok3: "Ian C. Esslemont, Night of Knives (Tor, 2009), Ch. 3",
  nok4: "Ian C. Esslemont, Night of Knives (Tor, 2009), Ch. 4",
  nok5: "Ian C. Esslemont, Night of Knives (Tor, 2009), Ch. 5–6 & Epilogue",
  bh1: "Steven Erikson, The Bonehunters (Tor, 2007), Ch. 22",
  bh2: "Steven Erikson, The Bonehunters (Tor, 2007), Ch. 23",
  bh3: "Steven Erikson, The Bonehunters (Tor, 2007), Ch. 24 & Epilogue",
};

// ============================================================================
// GEOMETRY HELPERS (curvilinear urban ward meshes & organic open/closed shores)
// ============================================================================
const rPt = ([x, y]) => [round(x), round(y)];

// Deterministic organic wobble for OPEN shoreline polylines (never closes back to [0]!).
function organicOpen(pts, { amp = 3.0, seed = 11, step = 12 } = {}) {
  const sm = smooth(pts, step, false);
  const rnd = dice(seed);
  return sm.map((p, i) => {
    if (i === 0 || i === sm.length - 1) return rPt(p);
    const prev = sm[i - 1], next = sm[i + 1];
    const tx = next[0] - prev[0], ty = next[1] - prev[1];
    const d = Math.hypot(tx, ty) || 1;
    const nx = -ty / d, ny = tx / d;
    const w = (rnd() - 0.5) * 2 * amp;
    return [round(p[0] + nx * w), round(p[1] + ny * w)];
  });
}

// Generate an organic smoothed closed blob (for rocky islands, woods, marshes, parks).
function organicBlob(pts, { amp = 4.5, seed = 11, step = 14 } = {}) {
  const sm = smooth(pts, step, true);
  return rough(sm, { amp, seed }).map(rPt);
}

// Inset a convex quad inward by gutter margin `m` toward its centroid.
function insetQuad(quad, m = 4.6) {
  const cx = (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4;
  const cy = (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4;
  return quad.map(([x, y]) => {
    const dx = cx - x, dy = cy - y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(m, d * 0.34);
    return [round(x + (dx / d) * step), round(y + (dy / d) * step)];
  });
}

// Bilinear point inside a quad [p0, p1, p2, p3] for local coordinates (s, t) in [0, 1]^2.
function bilerp(quad, s, t) {
  const [p0, p1, p2, p3] = quad;
  const x = (1 - t) * ((1 - s) * p0[0] + s * p1[0]) + t * ((1 - s) * p3[0] + s * p2[0]);
  const y = (1 - t) * ((1 - s) * p0[1] + s * p1[1]) + t * ((1 - s) * p3[1] + s * p2[1]);
  return [round(x), round(y)];
}

// Transform a quad cell into varied irregular multi-vertex tenements, L-shaped compounds,
// U-shaped courtyards, and crooked interior lanes (breaking any sterile 4-corner suburban grid!).
function buildTenementCell(quad, st, rnd, gutter = 4.2) {
  const outBlocks = [];
  const outRoads = [];
  const q = insetQuad(quad, gutter);
  const mode = rnd();
  const altHatch = st.hatch === "diagonal" ? "horizontal" : "diagonal";

  if (mode < 0.28) {
    // 6-vertex L-shaped tenement wrapping a notched corner courtyard + small opposite alley shed
    const notchCorner = Math.floor(rnd() * 4);
    const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
    const rq = rot(q, notchCorner);
    const sx = 0.48 + rnd() * 0.14, sy = 0.46 + rnd() * 0.14;
    const lShape = [
      rq[0], rq[1], bilerp(rq, 1, sy), bilerp(rq, sx, sy), bilerp(rq, sx, 1), rq[3],
    ];
    outBlocks.push({ ...st, points: lShape });
    // Small outbuilding / tenement shack tucked inside the notched courtyard across a narrow alley
    const shed = [
      bilerp(rq, sx + 0.14, sy + 0.14), bilerp(rq, 0.96, sy + 0.12),
      bilerp(rq, 0.94, 0.96), bilerp(rq, sx + 0.16, 0.94),
    ];
    outBlocks.push({ ...st, hatch: altHatch, points: shed });
    outRoads.push({ kind: "lane", minZoom: 1.35, points: [bilerp(rq, sx + 0.07, 0.98), bilerp(rq, sx + 0.07, sy + 0.07), bilerp(rq, 0.98, sy + 0.07)] });
  } else if (mode < 0.56) {
    // 8-vertex U-shaped courtyard tenement opening onto a narrow side alley
    const openSide = Math.floor(rnd() * 4);
    const rot = (arr, k) => arr.map((_, i) => arr[(i + k) % arr.length]);
    const rq = rot(q, openSide);
    const uShape = [
      rq[0], rq[1], rq[2], bilerp(rq, 0.72, 1),
      bilerp(rq, 0.70, 0.44), bilerp(rq, 0.30, 0.46),
      bilerp(rq, 0.28, 1), rq[3],
    ];
    outBlocks.push({ ...st, points: uShape });
  } else if (mode < 0.82) {
    // Crooked dogleg alley splitting cell into two unequal 5-vertex chamfered tenements
    const horiz = rnd() < 0.5;
    const t1 = 0.38 + rnd() * 0.24;
    const t2 = 0.38 + rnd() * 0.24;
    const k = 0.07;
    if (horiz) {
      const mL = bilerp(q, 0, t1), mC = bilerp(q, 0.52, (t1 + t2) * 0.5 + (rnd() - 0.5) * 0.08), mR = bilerp(q, 1, t2);
      const topB = [q[0], q[1], bilerp(q, 1, Math.max(0.18, t2 - k)), bilerp(q, 0.52, Math.max(0.18, (t1 + t2) * 0.5 - k)), bilerp(q, 0, Math.max(0.18, t1 - k))];
      const botB = [bilerp(q, 0, Math.min(0.84, t1 + k)), bilerp(q, 0.52, Math.min(0.84, (t1 + t2) * 0.5 + k)), bilerp(q, 1, Math.min(0.84, t2 + k)), q[2], q[3]];
      outBlocks.push({ ...st, points: topB });
      outBlocks.push({ ...st, hatch: altHatch, points: botB });
      outRoads.push({ kind: "lane", minZoom: 1.3, points: [mL, mC, mR] });
    } else {
      const mT = bilerp(q, t1, 0), mC = bilerp(q, (t1 + t2) * 0.5 + (rnd() - 0.5) * 0.08, 0.50), mB = bilerp(q, t2, 1);
      const leftB = [q[0], bilerp(q, Math.max(0.18, t1 - k), 0), bilerp(q, Math.max(0.18, (t1 + t2) * 0.5 - k), 0.50), bilerp(q, Math.max(0.18, t2 - k), 1), q[3]];
      const rightB = [bilerp(q, Math.min(0.84, t1 + k), 0), q[1], q[2], bilerp(q, Math.min(0.84, t2 + k), 1), bilerp(q, Math.min(0.84, (t1 + t2) * 0.5 + k), 0.50)];
      outBlocks.push({ ...st, points: leftB });
      outBlocks.push({ ...st, hatch: altHatch, points: rightB });
      outRoads.push({ kind: "lane", minZoom: 1.3, points: [mT, mC, mB] });
    }
  } else {
    // 5-vertex chamfered corner tenement with clipped triangular alley-pocket
    const bevel = [
      q[0], bilerp(q, 0.78, 0), bilerp(q, 1, 0.24), q[2], bilerp(q, 0.16, 1), bilerp(q, 0, 0.82),
    ];
    outBlocks.push({ ...st, points: bevel });
  }
  return { blocks: outBlocks, roads: outRoads };
}

// Build a curvilinear street mesh (`rows x cols`) where streets strictly run along
// mesh edges and urban blocks fill interior cells with zero roads slicing blocks.
function buildWardMesh({
  xRange, yTopFn, yBotFn, cols, rows, warpFn,
  skipCell = () => false,
  cellStyle = () => ({ kind: "district", hatch: "diagonal", minZoom: 1.0 }),
  gutter = 4.8,
  splitSeed = 42,
  splitRate = 0.0,
  tenementMode = false,
  streetKind = "street",
  laneKind = "lane",
  outerStreetMinZoom = 1.0,
  innerLaneMinZoom = 1.35,
}) {
  const rnd = dice(splitSeed);
  const grid = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const rowPts = [];
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const baseX = xRange[0] + (xRange[1] - xRange[0]) * u;
      const y0 = yTopFn(baseX, u);
      const y1 = yBotFn(baseX, u);
      const baseY = y0 + (y1 - y0) * v;
      const [wx, wy] = warpFn ? warpFn(baseX, baseY, u, v, r, c) : [baseX, baseY];
      rowPts.push([round(wx), round(wy)]);
    }
    grid.push(rowPts);
  }

  const wardBlocks = [];
  const wardRoads = [];

  // Horizontal mesh edges -> streets / lanes
  for (let r = 0; r <= rows; r++) {
    let seg = [];
    for (let c = 0; c < cols; c++) {
      const active =
        (r > 0 && !skipCell(r - 1, c)) ||
        (r < rows && !skipCell(r, c));
      if (active) {
        if (!seg.length) seg.push(grid[r][c]);
        seg.push(grid[r][c + 1]);
      } else if (seg.length >= 2) {
        const isEdge = r === 0 || r === rows || r % 2 === 0;
        wardRoads.push({ kind: isEdge ? streetKind : laneKind, minZoom: isEdge ? outerStreetMinZoom : innerLaneMinZoom, points: seg });
        seg = [];
      } else {
        seg = [];
      }
    }
    if (seg.length >= 2) {
      const isEdge = r === 0 || r === rows || r % 2 === 0;
      wardRoads.push({ kind: isEdge ? streetKind : laneKind, minZoom: isEdge ? outerStreetMinZoom : innerLaneMinZoom, points: seg });
    }
  }

  // Vertical mesh edges -> streets / lanes
  for (let c = 0; c <= cols; c++) {
    let seg = [];
    for (let r = 0; r < rows; r++) {
      const active =
        (c > 0 && !skipCell(r, c - 1)) ||
        (c < cols && !skipCell(r, c));
      if (active) {
        if (!seg.length) seg.push(grid[r][c]);
        seg.push(grid[r + 1][c]);
      } else if (seg.length >= 2) {
        const isEdge = c === 0 || c === cols || c % 2 === 0;
        wardRoads.push({ kind: isEdge ? streetKind : laneKind, minZoom: isEdge ? outerStreetMinZoom : innerLaneMinZoom, points: seg });
        seg = [];
      } else {
        seg = [];
      }
    }
    if (seg.length >= 2) {
      const isEdge = c === 0 || c === cols || c % 2 === 0;
      wardRoads.push({ kind: isEdge ? streetKind : laneKind, minZoom: isEdge ? outerStreetMinZoom : innerLaneMinZoom, points: seg });
    }
  }

  // Cell polygons -> irregular urban footprints (multi-vertex tenements/courtyards or split lots)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (skipCell(r, c)) continue;
      const quad = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]];
      const st = cellStyle(r, c, quad);
      if (tenementMode && st.kind === "district") {
        const built = buildTenementCell(quad, st, rnd, gutter);
        wardBlocks.push(...built.blocks);
        wardRoads.push(...built.roads);
      } else if (splitRate > 0 && st.kind === "district" && rnd() < splitRate) {
        const t = 0.42 + rnd() * 0.16;
        const topM = [quad[0][0] + (quad[1][0] - quad[0][0]) * t, quad[0][1] + (quad[1][1] - quad[0][1]) * t];
        const botM = [quad[3][0] + (quad[2][0] - quad[3][0]) * t, quad[3][1] + (quad[2][1] - quad[3][1]) * t];
        wardBlocks.push({ ...st, points: insetQuad([quad[0], topM, botM, quad[3]], gutter * 0.85) });
        wardBlocks.push({
          ...st,
          hatch: st.hatch === "diagonal" ? "horizontal" : "diagonal",
          points: insetQuad([topM, quad[1], quad[2], botM], gutter * 0.85),
        });
        wardRoads.push({ kind: "lane", minZoom: 1.45, points: [rPt(topM), rPt(botM)] });
      } else {
        wardBlocks.push({ ...st, points: insetQuad(quad, gutter) });
      }
    }
  }

  return { grid, blocks: wardBlocks, roads: wardRoads };
}

// ============================================================================
// 1. LANDMASS, ORGANIC HEADLANDS, CRISP HARBOUR PIERS, CURVED RIVER & WARDS
// ============================================================================
function riverCenterY(x) {
  return (
    514
    + 24 * Math.exp(-Math.pow((x - 60) / 170, 2))
    - 21 * Math.exp(-Math.pow((x - 455) / 155, 2))
    + 6 * Math.sin((x - 520) / 145)
  );
}

// Smooth S-curve width profile of Malaz River from upstream stream (x=40) to broad estuary (x=896)
function riverHalfWidth(x) {
  const t = Math.max(0, Math.min(1, (x - 40) / 260));
  const smoothT = t * t * (3 - 2 * t); // C1-continuous cubic Hermite taper (zero kink west of 4th Bridge!)
  const baseW = 0.8 + smoothT * 7.4;
  const estT = Math.max(0, (x - 620) / 276);
  return baseW + estT * estT * 10.5;
}

function cliffRimY(x) {
  return (
    222
    - 15 * Math.exp(-Math.pow((x - 430) / 160, 2))
    + 6 * Math.sin((x - 200) / 190)
    - 18 * Math.exp(-Math.pow((x - 1060) / 150, 2))
  );
}

function buildLand() {
  // Organic rocky northern headland & southern shoreline (open curves — zero self-closure!)
  const northHeadland = organicOpen([
    [1008, -40], [1020, 8], [1048, 34], [1072, 62], [1064, 88],
    [1106, 112], [1148, 138], [1154, 168], [1122, 196], [1078, 210], [1032, 224],
  ], { amp: 2.6, seed: 7, step: 14 });

  const southShore = organicOpen([
    [942, 770], [922, 804], [898, 832], [906, 860], [884, 890],
    [858, 920], [866, 952], [844, 980], [836, 1000],
  ], { amp: 3.0, seed: 19, step: 14 });

  const mainCoast = [
    [-40, -40],
    ...northHeadland,
    // Military Wharf beneath Mock’s Hold cliffs (crisp stone slips & piers)
    [1010, 232], [1008, 248], [1056, 248], [1056, 258], [1008, 258],
    [1004, 274], [1048, 276], [1048, 286], [996, 286], [984, 306],
    // Centre Docks stepped cargo jetties & CONNECTED recessed wet-dock harbour slip (no floating inland box!)
    [972, 326], [1018, 326], [1018, 336], [970, 336],
    [968, 356], [1034, 358], [1034, 368], [966, 368],
    // Recessed wet-dock slip cut cleanly into the Centre Docks waterfront (y = 370..392)
    [956, 370], [924, 370], [922, 390], [956, 392],
    [964, 394], [1044, 396], [1044, 408], [964, 408],
    [962, 432], [1028, 434], [1028, 444], [960, 444],
    [956, 464], [996, 466], [996, 474], [942, 476],
    // Malaz River tidal mouth & curved estuary
    [912, 492], [876, 504], [876, 534], [916, 546], [948, 560],
    // Old Quarter waterfront pilings & Smiley’s quay
    [954, 582], [990, 584], [990, 594], [954, 594],
    [956, 618], [998, 620], [998, 630], [958, 630],
    [962, 654],
    // Mouse Docks working piers
    [1024, 658], [1024, 668], [964, 668],
    [966, 694], [1034, 698], [1034, 708], [964, 708],
    [960, 734], [1010, 738], [1010, 748], [954, 748],
    ...southShore,
    [-40, 1000],
  ];

  // Organic rocky islands & curved stone harbour breakwaters with rounded pier-heads (NO stiff rectangles!)
  const lookoutIsle = organicBlob([
    [1184, 308], [1210, 290], [1246, 296], [1274, 322],
    [1268, 356], [1244, 380], [1206, 384], [1180, 362], [1174, 334],
  ], { amp: 4.2, seed: 31, step: 11 });

  const mudIsle = organicBlob([
    [990, 512], [1016, 496], [1052, 502], [1072, 520],
    [1056, 542], [1022, 548], [990, 536],
  ], { amp: 3.6, seed: 47, step: 10 });

  const wormIsle = organicBlob([
    [1112, 592], [1136, 578], [1162, 590], [1156, 614], [1124, 614],
  ], { amp: 3.0, seed: 63, step: 9 });

  const shoalRock = organicBlob([
    [1128, 62], [1154, 54], [1172, 68], [1152, 82], [1126, 76],
  ], { amp: 2.6, seed: 77, step: 8 });

  // Curved masonry rubble-mound harbour moles with rounded beacon heads
  const breakwaterNorth = [
    [1092, 248], [1102, 246], [1114, 258], [1124, 278], [1128, 294],
    [1124, 304], [1114, 306], [1106, 300], [1108, 288], [1100, 268], [1090, 256],
  ];
  const breakwaterSouth = [
    [1062, 728], [1070, 732], [1072, 742], [1062, 762], [1050, 778],
    [1040, 780], [1034, 772], [1042, 758], [1054, 740], [1056, 730],
  ];

  // Curved Malaz River tidal channel — smooth cubic taper from x=40 all the way across 4th Bridge to estuary mouth!
  const riverNorthBank = [];
  const riverSouthBank = [];
  for (let x = 40; x <= 896; x += 14) {
    const cy = riverCenterY(x);
    const halfW = riverHalfWidth(x);
    riverNorthBank.push([round(x), round(cy - halfW)]);
    riverSouthBank.unshift([round(x), round(cy + halfW)]);
  }
  const malazRiverChannel = [...riverNorthBank, ...riverSouthBank];

  // Rivers & marsh drainage streams (upstream head joins smoothly into tapered channel at x=44!)
  const rivers = [
    [[-40, 560], [-4, 550], [22, 544], [46, round(riverCenterY(46))]],
    [[42, 220], [92, 286], [140, 368], [164, 448], [176, round(riverCenterY(176) - 4)]],
    [[-30, 774], [64, 744], [146, 704], [198, 636], [218, 578], [224, round(riverCenterY(224) + 5)]],
    [[218, 824], [344, 836], [492, 834], [644, 822], [794, 796], [894, 768], [946, 746]],
  ];

  // Limestone ridges & inland island hills (flanking Mock’s Hold cleanly so the citadel label sits unobstructed!)
  const ridges = [
    [[792, 108], [858, 98]],
    [[1036, 104], [1072, 118]],
    [[424, 146], [516, 148], [608, 152], [696, 148]],
    [[30, 82], [106, 108], [174, 148], [234, 174]],
  ];

  const hills = [
    [[48, 284], [112, 266], [164, 296]],
    [[36, 412], [102, 392], [156, 424]],
    [[36, 622], [102, 604], [156, 642]],
    [[48, 846], [142, 828], [234, 862]],
    [[308, 902], [422, 886], [534, 904]],
    [[602, 892], [698, 880], [774, 900]],
    [[268, 76], [362, 62], [452, 82]],
    [[556, 64], [654, 52], [744, 72]],
  ];

  // Organic parks, gardens, barrow woods, and the Deadhouse overgrown enclosure
  const forests = [
    organicBlob([
      [414, 344], [468, 334], [520, 346], [534, 386],
      [518, 428], [466, 438], [412, 426], [400, 386],
    ], { amp: 2.2, seed: 91, step: 12 }),
    // The Deadhouse overgrown Azath grounds inside ancient canted walls
    [[752, 578], [818, 572], [824, 634], [758, 640]],
    organicBlob([[532, 258], [608, 254], [614, 290], [536, 294]], { amp: 2.0, seed: 103, step: 12 }),
    organicBlob([[768, 266], [824, 264], [824, 292], [768, 292]], { amp: 1.8, seed: 109, step: 12 }),
    organicBlob([[106, 174], [202, 160], [238, 202], [192, 238], [116, 224]], { amp: 4.0, seed: 113, step: 13 }),
    organicBlob([[38, 678], [126, 662], [150, 712], [88, 744], [32, 722]], { amp: 4.2, seed: 127, step: 13 }),
    organicBlob([[658, 830], [748, 822], [778, 852], [728, 880], [652, 864]], { amp: 3.4, seed: 131, step: 13 }),
  ];

  // Organic salt-marsh delta & western Mouse boggy wetlands
  const marshes = [
    organicBlob([[864, 480], [932, 474], [956, 496], [912, 510], [864, 504]], { amp: 3.0, seed: 149, step: 11 }),
    organicBlob([[876, 530], [946, 536], [964, 562], [908, 566], [870, 550]], { amp: 3.0, seed: 157, step: 11 }),
    organicBlob([[998, 504], [1058, 506], [1062, 536], [1002, 538]], { amp: 2.6, seed: 163, step: 10 }),
    organicBlob([[156, 686], [224, 672], [244, 716], [204, 756], [152, 738]], { amp: 3.6, seed: 173, step: 11 }),
    organicBlob([[120, 484], [186, 476], [202, 504], [128, 508]], { amp: 2.8, seed: 181, step: 10 }),
  ];

  // -------------------------------------------------------------------------
  // CURVILINEAR URBAN WARDS (zero streets cutting through blocks!)
  // -------------------------------------------------------------------------
  const blocks = [];
  const roads = [];
  const addRoad = (kind, points, minZoom = 1.0, name = undefined) => {
    const rec = { kind, minZoom, points: points.map(rPt) };
    if (name) rec.name = name;
    roads.push(rec);
  };
  const addPolyBlock = (points, kind = "district", hatch = "diagonal", minZoom = 1.0) => {
    blocks.push({ kind, hatch, minZoom, points: points.map(rPt) });
  };

  // Ward 1: Old Upper (northwest hillside terraced ward)
  const oldUpper = buildWardMesh({
    xRange: [206, 388],
    yTopFn: (x) => cliffRimY(x) + 34,
    yBotFn: (x) => riverCenterY(x) - 24,
    cols: 3,
    rows: 4,
    warpFn: (x, y, u, v) => [
      x + Math.sin(v * Math.PI) * 9 - u * 4,
      y + Math.sin(u * Math.PI) * 7,
    ],
    skipCell: (r, c) => r === 0 && c === 0,
    cellStyle: (r, c) =>
      r === 0 && c === 1
        ? { kind: "civic", hatch: "cross", minZoom: 1.0 }
        : { kind: "district", hatch: (r + c) % 2 === 0 ? "diagonal" : "horizontal", minZoom: 1.0 },
    gutter: 4.8,
    splitSeed: 201,
    splitRate: 0.35,
  });
  blocks.push(...oldUpper.blocks);
  roads.push(...oldUpper.roads);

  // Ward 2: Centre District & Market Quarter (curved radial merchant blocks east of Raven Hill)
  const centre = buildWardMesh({
    xRange: [548, 882],
    yTopFn: (x) => 338 + 8 * Math.sin((x - 550) / 110),
    yBotFn: (x) => riverCenterY(x) - 20,
    cols: 5,
    rows: 3,
    warpFn: (x, y, u, v) => [
      x + Math.sin(v * Math.PI) * 10 - Math.sin(u * Math.PI * 2) * 5,
      y + Math.cos(u * Math.PI) * 6,
    ],
    skipCell: (r, c) => r === 0 && c === 1, // Jakani Square!
    cellStyle: (r, c) => {
      if (r === 1 && c === 2) return { kind: "civic", hatch: "horizontal", minZoom: 1.0 };
      if (r === 1 && c === 0) return { kind: "civic", hatch: "diagonal", minZoom: 1.0 };
      return { kind: "district", hatch: (r + c) % 2 === 0 ? "diagonal" : "horizontal", minZoom: 1.0 };
    },
    gutter: 4.6,
    splitSeed: 307,
    splitRate: 0.42,
  });
  blocks.push(...centre.blocks);
  roads.push(...centre.roads);

  // Ward 3: The Lightings / Upper Estates (stately curved manor compounds beneath cliff, leaving open avenue at y=312..334)
  const lightings = buildWardMesh({
    xRange: [634, 844],
    yTopFn: (x) => cliffRimY(x) + 32,
    yBotFn: (x) => 310 + 5 * Math.sin((x - 640) / 90),
    cols: 3,
    rows: 2,
    warpFn: (x, y, u, v) => [x + v * 6, y - Math.sin(u * Math.PI) * 5],
    skipCell: (r, c) => (r === 0 && c === 2) || (r === 1 && c === 1),
    cellStyle: (r, c) => ({ kind: "district", hatch: (r + c) % 2 === 0 ? "horizontal" : "diagonal", minZoom: 1.0 }),
    gutter: 5.5,
    splitSeed: 409,
    splitRate: 0.0,
  });
  blocks.push(...lightings.blocks);
  roads.push(...lightings.roads);

  // Ward 4: Front Way Warehouses & Golden Gyrfalcon (harbourfront sheds hugging Centre Docks & recessed slip!)
  addPolyBlock([[896, 326], [954, 326], [952, 362], [894, 362]], "civic", "horizontal", 1.0);
  addPolyBlock([[894, 398], [950, 398], [948, 434], [892, 432]], "civic", "diagonal", 1.0);
  addPolyBlock([[892, 444], [942, 446], [936, 474], [890, 472]], "civic", "cross", 1.0);
  addPolyBlock([[912, 258], [978, 256], [978, 292], [912, 294]], "civic", "cross", 1.0);

  // Ward 5: The Mouse Quarter (varied irregular L-shaped & courtyard slum tenements, crooked hillside lanes — ZERO sterile grid!)
  const mouse = buildWardMesh({
    xRange: [232, 582],
    yTopFn: (x) => riverCenterY(x) + 20,
    yBotFn: (x) => 788 + 22 * Math.sin((x - 240) / 150),
    cols: 5,
    rows: 4,
    warpFn: (x, y, u, v, r, c) => [
      x - Math.sin(v * Math.PI) * 16 + Math.cos(u * Math.PI * 1.7 + r) * 8,
      y + Math.sin(u * Math.PI * 1.9 + c * 0.7) * 11,
    ],
    skipCell: (r, c) => (r === 3 && c === 0) || (r === 2 && c === 0),
    cellStyle: (r, c) =>
      r === 2 && c === 2
        ? { kind: "civic", hatch: "horizontal", minZoom: 1.0 }
        : { kind: "district", hatch: (r + c) % 2 === 0 ? "horizontal" : "diagonal", minZoom: 1.0 },
    gutter: 4.0,
    splitSeed: 521,
    tenementMode: true,
  });
  blocks.push(...mouse.blocks);
  roads.push(...mouse.roads);

  // Ward 6: Lower District & Obo’s Tower (irregular multi-vertex tenements between Mouse & Old Quarter)
  const lower = buildWardMesh({
    xRange: [590, 732],
    yTopFn: (x) => riverCenterY(x) + 22,
    yBotFn: (x) => 784 - (x - 590) * 0.08,
    cols: 2,
    rows: 4,
    warpFn: (x, y, u, v) => [x + Math.sin(v * Math.PI) * 8, y + Math.sin(u * Math.PI) * 6],
    skipCell: (r, c) => r === 2 && c === 0,
    cellStyle: (r, c) => ({ kind: "district", hatch: (r + c) % 2 === 0 ? "diagonal" : "horizontal", minZoom: 1.0 }),
    gutter: 4.2,
    splitSeed: 617,
    tenementMode: true,
  });
  blocks.push(...lower.blocks);
  roads.push(...lower.roads);
  addPolyBlock([[624, 650], [668, 650], [670, 692], [622, 694]], "civic", "cross", 1.0);

  // Ward 7: The Deadhouse Precinct & Old Quarter (varied L-shaped, U-shaped, & chamfered waterfront tenements + crooked lanes!)
  addPolyBlock([[750, 576], [820, 570], [826, 636], [756, 642]], "cemetery", "diagonal", 1.0);
  addPolyBlock([[774, 594], [802, 592], [804, 616], [776, 618]], "civic", "cross", 1.0);
  // Coop's Hanged Man Inn (notched L-shaped sunken limestone tavern!)
  addPolyBlock([[818, 648], [854, 646], [856, 672], [834, 674], [834, 664], [819, 666]], "civic", "cross", 1.0);
  // Seal's Residence & crooked alley tenements
  addPolyBlock([[856, 602], [882, 600], [884, 618], [872, 626], [858, 626]], "district", "horizontal", 1.0);
  // Smiley's Tavern (chamfered waterfront corner tavern!)
  addPolyBlock([[896, 604], [932, 606], [934, 626], [924, 634], [894, 632]], "civic", "cross", 1.0);
  // North strip kept compact (y=534..550) so "The Deadhouse" label has clean plaza room above the Azath wall!
  addPolyBlock([[746, 534], [780, 535], [782, 550], [746, 550]], "district", "horizontal", 1.0);
  addPolyBlock([[790, 536], [826, 538], [824, 551], [790, 550]], "district", "diagonal", 1.0);
  // Waterfront irregular L-shaped & courtyard tenement blocks along Old Quarter & Mouse Docks
  addPolyBlock([[846, 554], [896, 560], [892, 586], [872, 586], [870, 572], [844, 574]], "district", "diagonal", 1.0);
  addPolyBlock([[908, 568], [944, 572], [942, 596], [922, 596], [920, 584], [906, 584]], "district", "horizontal", 1.0);
  // Courtyard tenement south-west of Deadhouse
  addPolyBlock([[746, 650], [808, 648], [808, 686], [784, 687], [784, 666], [766, 666], [766, 688], [744, 688]], "district", "diagonal", 1.0);
  // Split irregular waterfront tenements between Smiley's & Mouse Docks
  addPolyBlock([[864, 644], [904, 644], [902, 664], [890, 682], [866, 682]], "district", "horizontal", 1.0);
  addPolyBlock([[910, 646], [938, 646], [940, 680], [908, 682], [912, 664]], "district", "diagonal", 1.0);
  // L-shaped & notched southern Old Quarter tenements
  addPolyBlock([[746, 698], [810, 696], [812, 720], [782, 722], [780, 742], [744, 744]], "district", "horizontal", 1.0);
  addPolyBlock([[788, 728], [812, 726], [812, 742], [788, 742]], "district", "diagonal", 1.0);
  addPolyBlock([[824, 696], [882, 694], [884, 738], [858, 738], [856, 714], [836, 716], [836, 740], [824, 740]], "district", "diagonal", 1.0);
  addPolyBlock([[892, 692], [948, 694], [944, 724], [928, 736], [890, 736]], "civic", "diagonal", 1.0);
  addPolyBlock([[748, 754], [790, 752], [788, 774], [820, 772], [818, 784], [746, 788]], "district", "diagonal", 1.0);
  addPolyBlock([[834, 748], [902, 744], [894, 766], [866, 774], [832, 776]], "district", "horizontal", 1.0);

  // Ward 8: Mock’s Hold Citadel, Well of Plenty & Southern Shore shacks
  addPolyBlock([[884, 128], [950, 124], [954, 166], [888, 170]], "civic", "cross", 1.0);
  addPolyBlock([[966, 126], [1024, 130], [1022, 172], [964, 168]], "civic", "diagonal", 1.0);
  addPolyBlock([[836, 146], [874, 142], [876, 178], [838, 182]], "civic", "horizontal", 1.0);
  addPolyBlock([[1032, 140], [1068, 146], [1064, 176], [1030, 172]], "civic", "cross", 1.0);
  addPolyBlock([[566, 184], [624, 182], [626, 214], [568, 216]], "civic", "diagonal", 1.0);
  addPolyBlock([[814, 856], [840, 858], [838, 876], [812, 874]], "district", "diagonal", 1.2);
  addPolyBlock([[846, 864], [868, 862], [870, 878], [848, 880]], "district", "horizontal", 1.2);

  // -------------------------------------------------------------------------
  // FORTIFICATION WALLS, RAMPART WAY, MAJOR ARTERIALS (STRICTLY ON CORRIDORS!)
  // -------------------------------------------------------------------------
  addRoad("wall", [[824, 134], [890, 114], [976, 112], [1058, 124], [1092, 154], [1072, 186], [998, 194], [916, 192], [876, 188], [826, 186], [824, 134]], 1.0, "Mock’s Hold Curtain Wall");
  addRoad("wall", [[880, 120], [880, 186]], 1.0, "Inner Bailey Wall");
  addRoad("wall", [[906, 244], [998, 242], [998, 298], [906, 300], [906, 244]], 1.0, "Military Wharf Wall");
  addRoad("wall", [[634, 256], [564, 252], [496, 264], [462, 296]], 1.0, "Old Orchard Wall");
  addRoad("wall", [[538, 314], [542, 368], [540, 424], [528, 462], [492, 480]], 1.0, "Old City Wall");
  addRoad("wall", [...forests[0], forests[0][0]], 1.0, "Raven Hill Park Wall");
  addRoad("wall", [[748, 574], [822, 568], [826, 622]], 1.0, "Deadhouse Wall (North & East)");
  addRoad("wall", [[808, 638], [754, 644], [748, 574]], 1.0, "Deadhouse Wall (South & West)");
  addRoad("wall", [[638, 260], [708, 256], [710, 298], [640, 300], [638, 260]], 1.2, "Oleg Vikat’s Estate Wall");
  addRoad("wall", [[560, 180], [632, 178], [632, 218], [560, 218], [560, 180]], 1.1, "Well of Plenty Wall");
  addRoad("wall", [[620, 646], [672, 646], [674, 696], [618, 698], [620, 646]], 1.1, "Obo’s Tower Enclosure");
  addRoad("wall", [[964, 322], [960, 366]], 1.2, "Centre Docks Seawall North");
  addRoad("wall", [[958, 396], [954, 474]], 1.2, "Centre Docks Seawall South");
  addRoad("wall", [[952, 566], [960, 746]], 1.2, "Mouse Docks Seawall");

  // Four-switchback Rampart Way carved cleanly through the limestone cliff amphitheater!
  addRoad("avenue", [
    [886, 188], [842, 204], [890, 218], [836, 234], [886, 248], [836, 264], [850, 288],
  ], 1.0, "Rampart Way");
  addRoad("avenue", [[886, 188], [916, 168], [962, 148], [1032, 162]], 1.0, "Mock’s Hold Bailey");
  addRoad("road", [[204, 214], [344, 192], [478, 186], [596, 198], [714, 184], [824, 168]], 1.0, "Cliff Rim Track");

  // Major avenues routed STRICTLY along mesh corridors (Front Way wraps around the recessed wet-dock slip!)
  addRoad("avenue", [[634, 322], [748, 322], [850, 288], [908, 284], [1004, 268]], 1.0, "Grinner’s March & Cliff Concourse");
  addRoad("avenue", [[850, 288], [884, 336], [884, 412], [882, 476], [840, round(riverCenterY(840))]], 1.0, "Cormorant Road");
  addRoad("avenue", [[968, 294], [958, 346], [956, 366], [914, 368], [912, 394], [952, 398], [946, 466], [892, 488], [840, round(riverCenterY(840))]], 1.0, "Front Way");
  addRoad("avenue", [[462, 296], [402, 338], [392, 396], [406, 456], [466, round(riverCenterY(466))]], 1.0, "Raven Hill Road");
  addRoad("avenue", [[540, 314], [546, 396], [534, 462], [466, round(riverCenterY(466))]], 1.0, "Old City Wall Way");
  addRoad("avenue", [[668, 484], [662, round(riverCenterY(662))], [666, 536]], 1.0, "Stonemason’s Bridge Crossing");
  addRoad("avenue", [[244, 478], [248, round(riverCenterY(248))], [244, 542]], 1.0, "Fourth Bridge Crossing");
  // Old Quarter Way follows exact street borders around Deadhouse & Coop’s -> Lower Quay Street -> Mouse Docks!
  addRoad("avenue", [[840, round(riverCenterY(840))], [838, 566], [838, 646], [860, 644], [860, 688], [956, 690], [962, 704]], 1.0, "Old Quarter Way");
  addRoad("avenue", [[840, round(riverCenterY(840))], [874, 540], [922, 558], [948, 576], [948, 636], [954, 690], [962, 704]], 1.0, "South Harbourfront Street");
  // Mouse High Street follows the exact mesh column 3 spine of Mouse Quarter down to the southern rim road!
  const mouseSpine = mouse.grid.map((row) => row[3]);
  addRoad("avenue", [[466, round(riverCenterY(466))], ...mouseSpine, [590, 796], [734, 794], [892, 782], [952, 744], [962, 704]], 1.0, "Mouse High Street");

  // Old Quarter named streets, alleys, and waterfront connectors
  addRoad("street", [[740, 568], [838, 566], [838, 646], [740, 646], [740, 568]], 1.0, "Deadhouse Square");
  addRoad("street", [[838, 646], [860, 634], [888, 634], [894, 604]], 1.0, "Smiley’s Alley");
  addRoad("street", [[838, 646], [854, 616], [844, 564], [840, round(riverCenterY(840))]], 1.0, "Back Street");
  addRoad("street", [[740, 692], [952, 690]], 1.0, "Lower Quay Street");
  addRoad("street", [[740, 746], [906, 742]], 1.0, "South Old Quarter Street");
  addRoad("street", [[818, 646], [818, 788]], 1.0, "Coop’s Lane");
  addRoad("street", [[888, 598], [888, 744]], 1.0, "Smiley’s Lane");
  addRoad("street", [[740, 536], [740, 792]], 1.0, "East Lower Street");
  addRoad("street", [[884, 366], [954, 366]], 1.0, "Warehouse Slip North");
  addRoad("street", [[884, 438], [952, 438]], 1.0, "Reach Lane Harbour End");

  // Crooked waterfront alleys & fine Old Quarter lanes (tactile old harbour quarter texture!)
  const extraLanes = [
    [[740, 612], [750, 612]],
    [[784, 534], [786, 554]],
    [[842, 578], [866, 578], [872, 594]],
    [[904, 588], [922, 588], [932, 602]],
    [[886, 616], [896, 616]],
    [[906, 646], [902, 666], [906, 686]],
    [[774, 668], [774, 690]],
    [[784, 724], [812, 722]],
    [[846, 716], [846, 742]],
    [[918, 692], [918, 736]],
    [[792, 752], [790, 770], [820, 770]],
    [[866, 746], [866, 774]],
    [[922, 326], [922, 362]],
    [[920, 398], [920, 434]],
    [[946, 256], [946, 294]],
    [[674, 260], [674, 300]],
    [[468, 258], [468, 296]],
  ];
  for (const pts of extraLanes) addRoad("lane", pts, 1.35);

  // Crisp boardwalks along every harbor pier
  const pierWalks = [
    [[1004, 253], [1052, 253]], [[1000, 281], [1044, 281]],
    [[968, 331], [1014, 331]], [[966, 363], [1030, 363]],
    [[962, 402], [1040, 402]], [[958, 439], [1024, 439]],
    [[952, 470], [992, 470]], [[950, 589], [986, 589]],
    [[952, 625], [994, 625]], [[960, 663], [1020, 663]],
    [[962, 703], [1030, 703]], [[950, 743], [1006, 743]],
  ];
  for (const pts of pierWalks) addRoad("street", pts, 1.0);

  // Country roads & tracks off the western and southern edges
  addRoad("road", [[-40, 266], [68, 258], [164, 264], [216, 266]], 1.0, "Inland Barrows Road");
  addRoad("road", [[-40, 464], [88, 456], [176, 466], [238, 474]], 1.0, "West Valley Road");
  addRoad("road", [[-40, 692], [92, 682], [184, 668], [236, 654]], 1.0, "Mouse Outskirts Track");
  addRoad("road", [[364, 796], [298, 876], [224, 962]], 1.0, "South-West Moor Track");
  addRoad("road", [[962, 704], [912, 774], [866, 828], [838, 868], [784, 916], [712, 956]], 1.0, "Southern Shore Track");
  addRoad("road", [[604, 788], [662, 818], [748, 846], [838, 868]], 1.0, "Lower Bluff Path");
  addRoad("track", [[174, 148], [268, 122], [398, 114], [526, 130], [656, 122], [792, 108]], 1.0, "Barrow Plain Track");
  addRoad("lane", [[876, 266], [898, 248], [912, 232], [896, 208], [886, 188]], 1.35, "Cliff Ledge Path");
  addRoad("lane", [[596, 198], [580, 232], [564, 252]], 1.35, "Well of Plenty Descent");

  // Harbour sea lanes (clear of all islands, breakwaters, and labels)
  addRoad("sealane", [[1380, 208], [1262, 246], [1160, 286], [1132, 412], [1062, 408], [1038, 404]], 1.0, "Strait Approach");
  addRoad("sealane", [[1380, 418], [1288, 416], [1192, 414], [1132, 412], [1082, 366], [1034, 364]], 1.0, "Lookout Channel");
  addRoad("sealane", [[1132, 412], [1124, 336], [1082, 294], [1052, 268]], 1.0, "Military Skiff Channel");
  addRoad("sealane", [[1036, 702], [1098, 676], [1182, 632], [1274, 562], [1380, 508]], 1.0, "Mouse Docks Departure");
  addRoad("sealane", [[1380, 116], [1248, 118], [1166, 108], [1114, 84]], 1.0, "Headland Shoals Track");
  addRoad("sealane", [[878, 886], [936, 916], [1004, 944]], 1.0, "Sea of Storms Track");

  return {
    coast: [mainCoast, lookoutIsle, mudIsle, wormIsle, breakwaterNorth, breakwaterSouth, shoalRock],
    lakes: [malazRiverChannel],
    rivers,
    ridges,
    hills,
    forests,
    deserts: [],
    marshes,
    roads,
    blocks,
  };
}

// ============================================================================
// 2. ARCHITECTURAL ENGRAVED ACCENTS (structures & lines — crisp, <128 KiB!)
//    Refined tapered limestone escarpment slope hachures (NO harsh black comb!),
//    Mock’s Hold bastions, 4 arched stone bridges, Deadhouse Azath shrine,
//    Obo’s Tower, curved breakwater beacon-heads, top-down barrow tumuli,
//    and 4 period sailing vessels.
// ============================================================================
function buildScene() {
  const parts = [];

  // A. Refined Tapered Limestone Cliff Escarpment (delicate engraved slope hachures along curved brow —
  //    explicit minZoom: 1 keeps fine hairline strokes visible at 1x without heavy black comb bars!)
  const addBrokenRim = (x0, x1, segLen, gapLen, w) => {
    for (let x = x0; x < x1; x += segLen + gapLen) {
      const seg = [];
      const end = Math.min(x1, x + segLen);
      for (let t = x; t <= end; t += 10) seg.push([round(t), round(cliffRimY(t))]);
      if (seg.length >= 2) parts.push(line(seg, w, "wall", 1));
    }
  };
  addBrokenRim(214, 822, 42, 8, 0.65);
  addBrokenRim(902, 1086, 38, 6, 0.78);

  // Delicate graduated limestone slope hachures (fine solid hairlines 0.35..0.52, clustered organically along escarpment!)
  const addSlopeHachures = (x0, x1, step, longLen, shortLen) => {
    let idx = 0;
    for (let x = x0; x <= x1; x += step) {
      const ty = cliffRimY(x);
      const dy = cliffRimY(x + 8) - cliffRimY(x - 8);
      const nx = -dy * 0.16;
      const cluster = 0.72 + 0.34 * Math.sin(idx * 1.15);
      const isLong = idx % 3 === 0;
      const isMed = idx % 3 === 2;
      const len = (isLong ? longLen : isMed ? (longLen + shortLen) * 0.48 : shortLen) * cluster;
      const startOff = isLong ? 0.5 : isMed ? 1.8 : 3.0;
      const w = isLong ? 0.52 : isMed ? 0.40 : 0.32;
      parts.push(line([
        [round(x), round(ty + startOff)],
        [round(x + nx * 0.55), round(ty + startOff + len * 0.52)],
        [round(x + nx), round(ty + startOff + len)],
      ], w, "wall", 1));
      idx++;
    }
  };
  addSlopeHachures(216, 548, 7.2, 11.5, 4.8);
  addSlopeHachures(554, 820, 6.2, 14.5, 6.2);
  addSlopeHachures(904, 1084, 5.4, 19.5, 8.8);

  // B. Mock’s Hold Citadel Architectural Plan (bastion towers, citadel roofs, Mock’s Vane)
  const towerCircles = [
    [826, 136, 7], [890, 114, 7], [976, 112, 7.5], [1058, 124, 8],
    [1090, 154, 7.5], [1070, 186, 7], [826, 184, 7], [886, 188, 6.5],
  ];
  for (const [cx, cy, r] of towerCircles) {
    parts.push(shape(ring(cx, cy, r, r, 10), "masonry", "#b9ad97", "cross"));
  }
  parts.push(shape(box(906, 134, 34, 24), "roof", "#8d6d53", "diagonal"));
  parts.push(shape(box(972, 136, 44, 28), "roof", "#9a7c60", "horizontal"));
  // Mock’s Vane iron demon weathervane on seaward battlement
  parts.push(line([[1032, 162], [1032, 144]], 1.3, "wall"));
  parts.push(shape([[1032, 144], [1044, 140], [1040, 148], [1032, 150]], "metal", "#5a493e"));

  // C. Four Arched Stone Bridges fitted cleanly to the smoothly tapering curved Malaz River banks
  const bridgeSpecs = [
    { x: 248, w: 11 }, // Fourth Bridge
    { x: 466, w: 14 }, // Admiral Bridge
    { x: 662, w: 13 }, // Stonemason’s Bridge
    { x: 840, w: 15 }, // Old Stone Bridge (First Bridge)
  ];
  for (const b of bridgeSpecs) {
    const cy = riverCenterY(b.x);
    const halfH = riverHalfWidth(b.x) + 3.2;
    const hw = b.w / 2;
    parts.push(shape(box(round(b.x - hw), round(cy - halfH), b.w, round(halfH * 2)), "masonry", "#c7baa2"));
    parts.push(line([[round(b.x - hw), round(cy - halfH - 2)], [round(b.x - hw), round(cy + halfH + 2)]], 1.7, "wall"));
    parts.push(line([[round(b.x + hw), round(cy - halfH - 2)], [round(b.x + hw), round(cy + halfH + 2)]], 1.7, "wall"));
  }

  // D. The Deadhouse Precinct (ancient canted Azath House, slate walk, iron gate, gnarled black trees)
  parts.push(shape([[774, 594], [802, 592], [804, 616], [776, 618]], "roof", "#6f5d52", "cross"));
  parts.push(line([[790, 617], [792, 632], [818, 630]], 1.4, "deck"));
  parts.push(line([[826, 622], [816, 638]], 1.8, "wall"));
  const gnarledTrees = [[764, 588], [810, 584], [766, 628], [806, 616]];
  for (const [tx, ty] of gnarledTrees) {
    parts.push(line([
      [tx, ty + 4], [tx, ty - 4], [tx - 5, ty - 8], [tx - 2, ty - 5],
      [tx, ty - 9], [tx + 1, ty - 4], [tx + 5, ty - 7],
    ], 0.85, "wall"));
  }

  // E. Obo’s Tower, Old Lookout Island stone beacon, and curved harbour breakwater pier-head beacons
  parts.push(shape(ring(646, 672, 11, 11, 12), "masonry", "#9a8976", "cross"));
  parts.push(shape(ring(646, 672, 6, 6, 10), "roof", "#6e5c4e"));
  parts.push(shape(ring(1224, 336, 6.5, 6.5, 10), "masonry", "#9a8976", "cross"));
  parts.push(line([...ring(1224, 336, 26, 24, 16), ring(1224, 336, 26, 24, 16)[0]], 0.55, "guide"));
  // Stone masonry beacons capping the rounded harbour breakwater pier-heads
  parts.push(shape(ring(1117, 297, 5.2, 5.2, 10), "masonry", "#b3a58e", "cross"));
  parts.push(shape(ring(1062, 737, 4.8, 4.8, 10), "masonry", "#b3a58e", "cross"));

  // F. Classic Ordnance-Survey Radial-Hachure Barrow Tumuli for the Inland Barrows!
  const tumuli = [
    [224, 152, 14, 9.5, 11],
    [262, 140, 17, 11, 23],
    [304, 149, 13, 8.5, 37],
    [340, 141, 11, 7.5, 53],
    [276, 162, 10, 6.5, 71],
  ];
  for (const [tx, ty, rx, ry, sd] of tumuli) {
    const outer = organicBlob(ring(tx, ty, rx, ry, 14), { amp: 1.3, seed: sd, step: 6 });
    const inner = organicBlob(ring(tx, ty, rx * 0.40, ry * 0.40, 10), { amp: 0.6, seed: sd + 5, step: 5 });
    // Soft dashed earth-ditch perimeter + delicate inner crest ring + 14 fine radiating slope hachures (minZoom: 1)!
    parts.push(line([...outer, outer[0]], 0.52, "guide", 1));
    parts.push(line([...inner, inner[0]], 0.55, "wall", 1));
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const r0 = k % 2 === 0 ? 0.42 : 0.52;
      const r1 = k % 2 === 0 ? 0.96 : 0.84;
      parts.push(line([
        [round(tx + Math.cos(a) * rx * r0), round(ty + Math.sin(a) * ry * r0)],
        [round(tx + Math.cos(a) * rx * r1), round(ty + Math.sin(a) * ry * r1)],
      ], k % 2 === 0 ? 0.44 : 0.34, "wall", 1));
    }
  }

  // G. Four Period Sailing Vessels in Open Water Channels (zero overlap with labels/islands/breakwaters!)
  parts.push(ship(1152, 236, { scale: 0.42, flip: true, sails: true, tint: "#303a48", canvas: "#c9d2dc", flag: "#8f3229" }));
  parts.push(ship(1134, 474, { scale: 0.46, flip: true, sails: true, tint: "#6e4e32", canvas: "#efe3c6", flag: "#9e4334" }));
  parts.push(ship(1272, 518, { scale: 0.36, sails: true, tint: "#5a3d2b", canvas: "#e6d8b8", flag: "#7c3b30" }));
  parts.push(boat(954, 922, { scale: 0.64, crew: 1, tint: "#6a4c34" }));

  return group(...parts);
}

// ============================================================================
// 3. PLACES: 31 SETTLEMENTS, 22 PROGRESSIVE DETAILS, 13 TITLES, 6 REGIONS
// ============================================================================
function buildPlaces() {
  const settlements = {
    // Northern Cliff & Promontory
    "Mock’s Hold": { at: [962, 148], offset: [0, -50], major: true, kind: "fortress" },
    "Mock’s Vane": { at: [1032, 162], offset: [16, -8], major: false, minZoom: 1.4, kind: "landmark" },
    "Rampart Way": { at: [866, 224], offset: [-26, -8], major: false, minZoom: 1.0, kind: "pass" },
    "Kiska’s Cliff Cavern": { at: [912, 232], offset: [12, -8], major: false, minZoom: 1.45, kind: "landmark" },
    "Well of Plenty": { at: [596, 198], offset: [0, -16], major: false, minZoom: 1.15, kind: "ruin" },
    "Military Wharf": { at: [1014, 264], offset: [6, -32], major: false, minZoom: 1.0, kind: "port" },

    // Upper City & North Bank
    "The Lightings": { at: [754, 304], offset: [0, 18], major: true, kind: "city" },
    "Oleg Vikat’s Estate": { at: [676, 278], offset: [-12, -10], major: false, minZoom: 1.45, kind: "landmark" },
    "Old Upper": { at: [302, 286], offset: [0, -14], major: false, minZoom: 1.0, kind: "temple" },
    "Raven Hill Park": { at: [468, 388], offset: [0, -14], major: true, kind: "landmark" },
    "Tak’s Workshop": { at: [576, 404], offset: [10, -8], major: false, minZoom: 1.45, kind: "landmark" },
    "Jakani Square": { at: [648, 366], offset: [-10, -10], major: false, minZoom: 1.15, kind: "landmark" },
    "Market Quarter": { at: [722, 418], offset: [0, -12], major: false, minZoom: 1.0, kind: "city" },
    "Agayla’s Shop": { at: [816, 424], offset: [0, -12], major: false, minZoom: 1.0, kind: "landmark" },
    "Front Way Warehouses": { at: [922, 344], offset: [-14, -10], major: false, minZoom: 1.35, kind: "port" },
    "Golden Gyrfalcon": { at: [914, 458], offset: [-14, 12], major: false, minZoom: 1.3, kind: "landmark" },

    // Harbour, River Bridges & Outer Bay
    "Centre Docks": { at: [984, 402], offset: [66, 12], major: true, kind: "port" },
    "Old Stone Bridge": { at: [840, round(riverCenterY(840))], offset: [-18, -22], major: false, minZoom: 1.0, kind: "landmark" },
    "Stonemason’s Bridge": { at: [662, round(riverCenterY(662))], offset: [0, -16], major: false, minZoom: 1.1, kind: "landmark" },
    "Admiral Bridge": { at: [466, round(riverCenterY(466))], offset: [0, -24], major: true, kind: "landmark" },
    "Malaz River Mouth": { at: [948, 520], offset: [56, -34], major: false, minZoom: 1.0, kind: "landmark" },
    "Malaz Bay": { at: [1132, 394], offset: [0, -14], major: true, kind: "port" },

    // South Bank: The Deadhouse Precinct, Old Quarter, Lower & Mouse Quarter
    "The Deadhouse": { at: [788, 606], offset: [0, -44], major: true, kind: "capital" },
    "Coop’s Hanged Man Inn": { at: [836, 658], offset: [-6, 22], major: true, kind: "landmark" },
    "Seal’s Residence": { at: [870, 614], offset: [-10, -10], major: false, minZoom: 1.5, kind: "landmark" },
    "Smiley’s Tavern": { at: [900, 618], offset: [0, -26], major: true, kind: "landmark" },
    "Obo’s Tower": { at: [646, 672], offset: [-16, 12], major: false, minZoom: 1.0, kind: "ruin" },
    "Braven Tooth’s House": { at: [604, 728], offset: [-12, 10], major: false, minZoom: 1.45, kind: "landmark" },
    "The Mouse Quarter": { at: [414, 658], offset: [0, -16], major: true, kind: "city" },
    "Mouse Docks": { at: [962, 704], offset: [78, 2], major: true, kind: "port" },
    "Southern Shore": { at: [838, 868], offset: [-14, 10], major: false, minZoom: 1.0, kind: "port" },
  };

  const within = {
    "Mock’s Vane": "Mock’s Hold",
    "Oleg Vikat’s Estate": "The Lightings",
  };

  const details = {
    "Mock’s Tower": { at: [924, 146], minZoom: 1.8, kind: "fort", offset: [8, -8] },
    "Old Keep Stables": { at: [994, 150], minZoom: 2.0, kind: "fort", offset: [8, 8] },
    "Rampart Gate": { at: [886, 188], minZoom: 1.8, kind: "fort", offset: [-10, -8] },
    "Garrison Barracks": { at: [856, 162], minZoom: 2.2, kind: "fort", offset: [-8, 8] },
    "Old Orchard Wall": { at: [564, 252], minZoom: 1.9, kind: "landmark", offset: [0, -8] },
    "Temple of Hood": { at: [302, 286], minZoom: 2.0, kind: "landmark", offset: [10, 8] },
    "Fourth Bridge": { at: [248, round(riverCenterY(248))], minZoom: 1.8, kind: "bridge", offset: [-10, -10] },
    "Old City Wall": { at: [540, 444], minZoom: 2.0, kind: "fort", offset: [10, 4] },
    "Broken Fountain of Poliel": { at: [694, 460], minZoom: 2.2, kind: "ruin", offset: [8, 8] },
    "Reach Lane": { at: [848, 424], minZoom: 2.0, kind: "landmark", offset: [0, 10] },
    "Grinner’s March": { at: [792, 326], minZoom: 2.1, kind: "landmark", offset: [8, -6] },
    "Cormorant Road": { at: [884, 366], minZoom: 2.2, kind: "landmark", offset: [8, 4] },
    "Back Street": { at: [854, 576], minZoom: 2.1, kind: "landmark", offset: [10, -4] },
    "Coral Way": { at: [748, 488], minZoom: 2.3, kind: "landmark", offset: [-8, -6] },
    "Azath Wrought-Iron Gate": { at: [818, 632], minZoom: 2.2, kind: "landmark", offset: [10, -4] },
    "Froth Wolf Berth": { at: [1028, 402], minZoom: 1.9, kind: "port", offset: [10, -8] },
    "The Twisted Pier": { at: [1018, 363], minZoom: 2.2, kind: "port", offset: [10, -6] },
    "Harbour Breakwater": { at: [1098, 272], minZoom: 1.8, kind: "port", offset: [10, 4] },
    "Old Lookout Island": { at: [1224, 336], minZoom: 1.8, kind: "port", offset: [0, 26] },
    "Mud Island": { at: [1028, 520], minZoom: 1.8, kind: "landmark", offset: [0, 22] },
    "Worm Island": { at: [1136, 598], minZoom: 2.0, kind: "landmark", offset: [10, 6] },
    "Mouse Abattoirs": { at: [406, 714], minZoom: 2.1, kind: "landmark", offset: [0, 12] },
  };

  const titles = {
    "MALAZ BAY": { at: [1248, 578], angle: 0, size: 17, kind: "sea" },
    "MALAZ STRAIT": { at: [1274, 248], angle: -14, size: 15, kind: "sea" },
    "SEA OF STORMS": { at: [956, 864], angle: -24, size: 14, kind: "sea" },
    "Old Lookout Isle": { at: [1226, 402], angle: 0, size: 12, kind: "sea" },
    "Mud Island": { at: [1028, 560], angle: 0, size: 11, kind: "marsh" },
    "Malaz River": { at: [344, round(riverCenterY(344) - 2)], angle: -7, size: 12, kind: "river" },
    "THE PINNACLE": { at: [954, 72], angle: 0, size: 13, kind: "range" },
    "Inland Barrows": { at: [276, 114], angle: -5, size: 13, kind: "plain" },
    "HEADLAND SHOALS": { at: [1152, 92], angle: 12, size: 11, kind: "sea" },
    "CENTRE DISTRICT": { at: [722, 366], angle: 0, size: 12, kind: "region" },
    "OLD QUARTER": { at: [782, 728], angle: 0, size: 12, kind: "region" },
    "LOWER": { at: [646, 616], angle: 0, size: 11, kind: "region" },
    "Western Hills": { at: [106, 356], angle: -12, size: 13, kind: "range" },
  };

  const regions = {
    "Mock’s Hold & Cliff Terrace": [540, 56, 630, 275],
    "Malaz Harbour & Quays": [845, 210, 480, 575],
    "The Deadhouse & Old Quarter": [610, 480, 420, 320],
    "Centre District & Raven Hill": [270, 245, 725, 290],
    "The Mouse Quarter & Bridges": [175, 455, 580, 405],
    "Southern Shore & Outer Bay": [685, 535, 650, 410],
  };

  return { settlements, estimates: {}, within, details, titles, regions };
}

// ============================================================================
// 4. PASSAGES (63 street-, stair-, bridge-, river-, and harbor-following routes!)
// ============================================================================
function buildPassages() {
  const rb = (x) => round(riverCenterY(x));
  return [
    { from: "Mock’s Hold", to: "Mock’s Vane", via: [[1002, 152]], mode: "land" },
    { from: "Mock’s Hold", to: "Rampart Way", via: [[916, 168], [886, 188], [858, 206]], mode: "land" },
    { from: "Mock’s Hold", to: "Well of Plenty", via: [[856, 164], [734, 180], [656, 192]], mode: "land" },
    { from: "Mock’s Hold", to: "Kiska’s Cliff Cavern", via: [[886, 188], [898, 212]], mode: "land" },
    { from: "Mock’s Hold", to: "Old Upper", via: [[824, 168], [678, 182], [492, 186], [344, 216]], mode: "land" },
    { from: "Mock’s Hold", to: "The Deadhouse", via: [[886, 188], [850, 288], [884, 396], [840, rb(840)], [824, 568]], mode: "land" },
    { from: "Mock’s Hold", to: "Market Quarter", via: [[886, 188], [850, 288], [786, 336], [748, 392]], mode: "land" },
    { from: "Mock’s Hold", to: "Southern Shore", via: [[886, 188], [850, 288], [884, 412], [840, rb(840)], [888, 692], [864, 814]], mode: "land" },
    { from: "Mock’s Hold", to: "Malaz Bay", via: [[1036, 188], [1072, 266], [1114, 344]], mode: "sea" },

    { from: "Rampart Way", to: "The Lightings", via: [[846, 264], [802, 288]], mode: "land" },
    { from: "Rampart Way", to: "Front Way Warehouses", via: [[850, 288], [888, 316]], mode: "land" },
    { from: "Rampart Way", to: "Centre Docks", via: [[850, 288], [912, 324], [954, 372]], mode: "land" },
    { from: "Rampart Way", to: "Jakani Square", via: [[850, 288], [786, 334], [714, 342]], mode: "land" },
    { from: "Rampart Way", to: "Military Wharf", via: [[850, 288], [916, 284], [974, 274]], mode: "land" },
    { from: "Rampart Way", to: "Smiley’s Tavern", via: [[850, 288], [884, 396], [840, rb(840)], [898, 566]], mode: "land" },
    { from: "Rampart Way", to: "The Deadhouse", via: [[850, 288], [884, 396], [840, rb(840)], [826, 566]], mode: "land" },
    { from: "Rampart Way", to: "Coop’s Hanged Man Inn", via: [[850, 288], [884, 412], [840, rb(840)], [836, 592]], mode: "land" },

    { from: "Well of Plenty", to: "Raven Hill Park", via: [[576, 244], [526, 260], [468, 294], [468, 344]], mode: "land" },
    { from: "Kiska’s Cliff Cavern", to: "Agayla’s Shop", via: [[876, 266], [884, 348], [856, 408]], mode: "land" },

    { from: "The Lightings", to: "Mock’s Hold", via: [[806, 294], [850, 288], [866, 224], [886, 188], [916, 168]], mode: "land" },
    { from: "The Lightings", to: "Raven Hill Park", via: [[638, 308], [548, 322], [514, 362]], mode: "land" },
    { from: "The Lightings", to: "Admiral Bridge", via: [[638, 324], [544, 366], [534, 462]], mode: "land" },
    { from: "The Lightings", to: "The Deadhouse", via: [[788, 336], [882, 446], [840, rb(840)], [822, 568]], mode: "land" },
    { from: "Oleg Vikat’s Estate", to: "Market Quarter", via: [[676, 336], [696, 386]], mode: "land" },
    { from: "Oleg Vikat’s Estate", to: "Old Stone Bridge", via: [[718, 342], [776, 434], [818, 488]], mode: "land" },
    { from: "Raven Hill Park", to: "Admiral Bridge", via: [[528, 444], [504, 476]], mode: "land" },
    { from: "Centre Docks", to: "Kiska’s Cliff Cavern", via: [[956, 356], [908, 294], [888, 256]], mode: "land" },
    { from: "Centre Docks", to: "Tak’s Workshop", via: [[904, 396], [760, 396], [642, 396]], mode: "land" },
    { from: "Centre Docks", to: "Market Quarter", via: [[912, 414], [818, 424]], mode: "land" },
    { from: "Centre Docks", to: "Military Wharf", via: [[956, 346], [968, 294]], mode: "land" },
    { from: "Centre Docks", to: "Golden Gyrfalcon", via: [[952, 438]], mode: "land" },
    { from: "Centre Docks", to: "Old Stone Bridge", via: [[946, 466], [892, 488]], mode: "land" },
    { from: "Centre Docks", to: "The Deadhouse", via: [[946, 466], [892, 488], [840, rb(840)], [824, 568]], mode: "land" },
    { from: "Centre Docks", to: "Smiley’s Tavern", via: [[946, 466], [892, 488], [840, rb(840)], [898, 566]], mode: "land" },
    { from: "Centre Docks", to: "Mouse Docks", via: [[946, 466], [892, 488], [840, rb(840)], [898, 566], [946, 666]], mode: "land" },
    { from: "Front Way Warehouses", to: "Coop’s Hanged Man Inn", via: [[952, 408], [946, 466], [840, rb(840)], [836, 588]], mode: "land" },
    { from: "Golden Gyrfalcon", to: "Market Quarter", via: [[836, 442], [768, 438]], mode: "land" },
    { from: "Market Quarter", to: "Agayla’s Shop", via: [[772, 422]], mode: "land" },
    { from: "Market Quarter", to: "The Mouse Quarter", via: [[642, 456], [534, 470], [466, rb(466)], [456, 578]], mode: "land" },
    { from: "Agayla’s Shop", to: "Obo’s Tower", via: [[756, 458], [662, rb(662)], [666, 594]], mode: "land" },
    { from: "Agayla’s Shop", to: "Smiley’s Tavern", via: [[858, 468], [840, rb(840)], [898, 566]], mode: "land" },
    { from: "Agayla’s Shop", to: "Coop’s Hanged Man Inn", via: [[856, 472], [840, rb(840)], [836, 588]], mode: "land" },
    { from: "Old Stone Bridge", to: "Jakani Square", via: [[754, 486], [686, 442]], mode: "land" },
    { from: "Old Stone Bridge", to: "Obo’s Tower", via: [[772, 548], [696, 594], [678, 646]], mode: "land" },
    { from: "Old Stone Bridge", to: "The Deadhouse", via: [[836, 566], [812, 572]], mode: "land" },
    { from: "Old Stone Bridge", to: "Seal’s Residence", via: [[854, 562]], mode: "land" },

    { from: "The Deadhouse", to: "Coop’s Hanged Man Inn", via: [[818, 636]], mode: "land" },
    { from: "The Deadhouse", to: "Smiley’s Tavern", via: [[826, 634], [868, 632]], mode: "land" },
    { from: "The Deadhouse", to: "The Mouse Quarter", via: [[714, 636], [596, 646], [496, 654]], mode: "land" },
    { from: "The Deadhouse", to: "Malaz River Mouth", via: [[836, 564], [892, 542]], mode: "land" },
    { from: "Coop’s Hanged Man Inn", to: "Mock’s Hold", via: [[838, 592], [840, rb(840)], [884, 412], [850, 288], [866, 224], [886, 188], [916, 168]], mode: "land" },
    { from: "Coop’s Hanged Man Inn", to: "Seal’s Residence", via: [[856, 638]], mode: "land" },
    { from: "Coop’s Hanged Man Inn", to: "Smiley’s Tavern", via: [[868, 636]], mode: "land" },
    { from: "Coop’s Hanged Man Inn", to: "Mouse Docks", via: [[892, 686]], mode: "land" },
    { from: "Smiley’s Tavern", to: "Stonemason’s Bridge", via: [[864, 566], [762, 544], [674, 536]], mode: "land" },
    { from: "Smiley’s Tavern", to: "Old Upper", via: [[840, rb(840)], [748, 486], [598, 396], [462, 296]], mode: "land" },
    { from: "Smiley’s Tavern", to: "Braven Tooth’s House", via: [[868, 668], [764, 692], [666, 708]], mode: "land" },
    { from: "Tak’s Workshop", to: "Braven Tooth’s House", via: [[602, 456], [662, rb(662)], [668, 598], [626, 692]], mode: "land" },
    { from: "Admiral Bridge", to: "The Mouse Quarter", via: [[456, 578]], mode: "land" },
    { from: "Admiral Bridge", to: "Mouse Docks", via: [[546, rb(546)], [662, rb(662)], [766, rb(766)], [866, 534], [932, 622]], mode: "river" },
    { from: "Obo’s Tower", to: "The Deadhouse", via: [[696, 644], [748, 638]], mode: "land" },
    { from: "Obo’s Tower", to: "Southern Shore", via: [[664, 756], [734, 824], [794, 854]], mode: "land" },

    { from: "Malaz Bay", to: "Centre Docks", via: [[1082, 404], [1042, 402]], mode: "sea" },
    { from: "Malaz Bay", to: "Military Wharf", via: [[1122, 336], [1082, 294], [1048, 272]], mode: "sea" },
    { from: "Malaz Bay", to: "Mouse Docks", via: [[1126, 536], [1084, 654], [1038, 698]], mode: "sea" },
    { from: "Malaz Bay", to: "Southern Shore", via: [[1142, 594], [1072, 764], [954, 886]], mode: "sea" },
  ];
}

// ============================================================================
// 5. FOUR BOOKS, 20 SUBSTANTIVE ROUTES, 124 INDIVIDUALLY AUTHORED VISITS
// ============================================================================
function buildBooks() {
  const visit = (id, place, label, locator, note, refs) => ({ id, place, label, locator, note, refs });

  const book1 = {
    title: "Deadhouse Landing",
    series: "Path to Ascendancy",
    limits: "Pre-Empire Malaz City (~1058 BS): Wu and Dancer claim Smiley’s Tavern, probe the Deadhouse, withstand Geffen and the Napan raid across the river bridges, and seize Mock’s Hold.",
    sources: [CITE.dl1, CITE.dl2, CITE.dl3, CITE.dl4],
    routes: [
      {
        name: "Wu & Dancer — Seizing Malaz",
        major: true,
        time: "Pre-Empire (~1058 BS)",
        tint: "#2b5b84",
        stops: [
          "Smiley’s Tavern", "The Deadhouse", "Centre Docks",
          "The Deadhouse", "Smiley’s Tavern", "Rampart Way", "Mock’s Hold",
        ],
        note: "Wu and Dancer turn Smiley’s into their base, walk the Deadhouse yard despite its guardians, acquire the ship Twisted at the wharf, and climb Rampart Way to oust Mock’s captains.",
        refs: [0, 1, 2, 3],
        visits: [
          visit("dl-wu/smileys-base", "Smiley’s Tavern", "Buying the waterfront bar", "Ch. 1–2",
            "Wu refuses to change the bar’s ridiculous name while Dancer circles the alleys to shake pursuit and Urko cooks in back.", [0]),
          visit("dl-wu/deadhouse-probe", "The Deadhouse", "Walking the haunted yard", "Ch. 3–4",
            "Word spreads along the quays that the odd Dal Honese mage has walked straight into the Deadhouse grounds unharmed.", [0]),
          visit("dl-wu/twisted-wharf", "Centre Docks", "Acquiring the Twisted", "Ch. 4",
            "Wu strolls to the lonely far end of the pier with Cartheron trailing behind and points his walking stick at the shunned ship Twisted.", [0]),
          visit("dl-wu/deadhouse-passage", "The Deadhouse", "Bringing Tayschrenn through", "Ch. 17–18",
            "Kellanved pulls exhausted Tayschrenn out through the Azath House so pursuing priests believe him entombed, pushing past scowling Faro and Trenech.", [2, 3]),
          visit("dl-wu/smileys-muster", "Smiley’s Tavern", "Muster before the climb", "Ch. 19",
            "With Geffen dead and half Lee’s crew allied to them, Kellanved leaves wounded Cartheron under guard at Smiley’s and gathers fifty fighters.", [3]),
          visit("dl-wu/rampart-climb", "Rampart Way", "Puffing up the switchbacks", "Ch. 19",
            "Kellanved, Dancer, Dassem, Tayschrenn, Surly, and Lee wind up the cliff staircase while Lubben yields the arched gate tunnel above.", [3]),
          visit("dl-wu/mocks-hall", "Mock’s Hold", "Claiming command of Malaz", "Ch. 19 & Epilogue",
            "Claiming captain’s rank through ownership of the Twisted, Kellanved names himself admiral; Lee slays Guran in the hall and the crew packs out of Smiley’s.", [3]),
        ],
      },
      {
        name: "Sureth & the Napan Crew",
        major: true,
        time: "Pre-Empire (~1058 BS)",
        tint: "#8b3a3a",
        stops: [
          "Malaz Bay", "Centre Docks", "Smiley’s Tavern",
          "Coop’s Hanged Man Inn", "Rampart Way", "Mock’s Hold",
        ],
        note: "Exiled Napans Sureth, Cartheron, Urko, and Hawl land in Malaz Harbour, turn Smiley’s into an underworld rival to Geffen, recruit Nedurian at Coop’s, and ascend to Mock’s Hold.",
        refs: [0, 1, 2, 3],
        visits: [
          visit("dl-surly/bay-arrival", "Malaz Bay", "Honest Avarice enters harbour", "Ch. 4",
            "After surviving an ambush at sea, Cartheron drops anchor in Malaz Harbour and scans the depleted privateer fleet.", [0]),
          visit("dl-surly/docks-watch", "Centre Docks", "Pier toughs and repairs", "Ch. 4 & Ch. 15",
            "Cartheron carries his kitbag up the pier past Geffen’s lounging street toughs, and later heats pitch beside the Twisted as Surly marches out with guards.", [0, 2]),
          visit("dl-surly/smileys-stand", "Smiley’s Tavern", "Holding the boarded-up bar", "Ch. 4, 13 & 17",
            "Surly keeps watch behind Smiley’s windows beside Urko and Nedurian, refusing to flee when Napan raiders storm the town.", [0, 2]),
          visit("dl-surly/coops-parley", "Coop’s Hanged Man Inn", "Meeting Nedurian at Coop’s", "Ch. 12",
            "Urko and a scarred serving-girl slip into Coop’s low-ceilinged booth, where retired mage Nedurian offers his services to Smiley’s faction.", [1]),
          visit("dl-surly/rampart-ascent", "Rampart Way", "Marching up in force", "Ch. 19",
            "Surly climbs Rampart Way alongside Kellanved, Dancer, and Lee after breaking Geffen’s grip on the waterfront black market.", [3]),
          visit("dl-surly/hold-council", "Mock’s Hold", "Watching Lee’s duel", "Ch. 19",
            "Inside Mock’s great hall Surly nods silent consent for Lee to answer Captain Guran’s knife challenge on Kellanved’s behalf.", [3]),
        ],
      },
      {
        name: "Dassem Ultor at the Bridges",
        major: true,
        time: "Pre-Empire (~1058 BS)",
        tint: "#6d5232",
        stops: [
          "Smiley’s Tavern", "Stonemason’s Bridge", "Smiley’s Tavern",
          "Rampart Way", "Mock’s Hold",
        ],
        note: "Choosing the narrowest river span, Dassem Ultor holds Stonemason’s Bridge single-handedly through the storm against Napan columns before leading the final march up Rampart Way.",
        refs: [2, 3],
        visits: [
          visit("dl-dassem/war-council", "Smiley’s Tavern", "Picking the narrowest span", "Ch. 17",
            "As wind-devils lash the streets and Jack marks three south-channel bridges as choke points, Dassem asks which arch is narrowest.", [2]),
          visit("dl-dassem/bridge-stand", "Stonemason’s Bridge", "Solo vigil on the arch", "Ch. 17–18",
            "Standing alone a quarter way up the wet stone arch while Lee’s gang watches from an alley, Dassem turns back two Napan columns until pink dawn.", [2, 3]),
          visit("dl-dassem/return-smileys", "Smiley’s Tavern", "Winning Lee’s defection", "Ch. 18",
            "Blood-crusted yet unbroken after dawn, Dassem walks back to the shattered common room of Smiley’s with Lee’s crew swearing to his side.", [3]),
          visit("dl-dassem/rampart-lead", "Rampart Way", "Vanguard on the cliff stairs", "Ch. 19",
            "Dassem leads the main party up the rain-slick switchbacks of Rampart Way ahead of wounded Dancer and puffing Kellanved.", [3]),
          visit("dl-dassem/hold-challenge", "Mock’s Hold", "Offering to fight Guran", "Ch. 19",
            "When Captain Guran selects Lee as Kellanved’s champion in the great hall, Dassem steps forward to take her place until she insists on fighting.", [3]),
        ],
      },
      {
        name: "Tattersail & Mock’s Fall",
        major: false,
        time: "Pre-Empire (~1058 BS)",
        tint: "#7a4d7b",
        stops: [
          "Mock’s Hold", "Rampart Way", "The Deadhouse",
          "The Lightings", "Mock’s Hold",
        ],
        note: "After Agayla hangs a dark woven banner in Mock’s hall, Tattersail flees Mock’s banquet down Rampart Way, meets Agayla by the Deadhouse square, and returns at dawn to leave him.",
        refs: [0, 1, 2],
        visits: [
          visit("dl-sail/east-battlements", "Mock’s Hold", "Parley on the east wall", "Ch. 2 & Ch. 5",
            "Tattersail joins pirate admiral Mock on the east battlements above the harbour and later recoils from Agayla’s ominous woven hall-hanging.", [0, 1]),
          visit("dl-sail/rampart-flight", "Rampart Way", "Tearing her gown in flight", "Ch. 15",
            "Sensing a storm of power below, Tattersail bolts from Mock’s dinner table, rips the hem off her dress, and races down Rampart Way.", [2]),
          visit("dl-sail/deadhouse-square", "The Deadhouse", "Watching the Azath gate", "Ch. 15",
            "Beside Agayla in the small square facing the Deadhouse, Tattersail watches Wu speak with short guardian Faro before a shockwave knocks her out.", [2]),
          visit("dl-sail/manor-return", "The Lightings", "Predawn walk through the manors", "Ch. 15",
            "Waking sodden with dew in the silent street, Tattersail nurses a splitting headache through the Manor House district toward the cliff.", [2]),
          visit("dl-sail/hold-parting", "Mock’s Hold", "Ending ties with Mock", "Ch. 15",
            "Slipping past sleepy predawn guards to the top floor, Tattersail discards the ruined gown and tells a shaken Mock they are finished.", [2]),
        ],
      },
      {
        name: "Nedurian, Geffen & the Mages",
        major: false,
        time: "Pre-Empire (~1058 BS)",
        tint: "#4f6d4a",
        stops: [
          "Centre Docks", "Golden Gyrfalcon", "Market Quarter",
          "Agayla’s Shop", "Obo’s Tower",
        ],
        note: "Retired mage Nedurian fishes at the high wharf until Geffen’s thugs drag him to the Golden Gyrfalcon; later Agayla fetches him from the Market Quarter to meet fearsome Obo.",
        refs: [0, 1, 2],
        visits: [
          visit("dl-ned/wharf-line", "Centre Docks", "Fishing off the high wharf", "Prologue & Ch. 3",
            "Nedurian drops a fishing line from the harbour wharf and senses Mock’s Vane shiver far above before Geffen’s brawlers corner him.", [0]),
          visit("dl-ned/gyrfalcon", "Golden Gyrfalcon", "Reading a haunted dagger", "Ch. 3",
            "Escorted upstairs past seven guards at Geffen’s coarse waterfront gambling hall, Nedurian examines a strange dagger that terrifies the crime boss.", [0]),
          visit("dl-ned/market-bench", "Market Quarter", "Apple on the market bench", "Ch. 5",
            "Sitting in the sunny square of the Market Quarter listening to old gossips, Nedurian spots Agayla glaring from up the cobbled street.", [1]),
          visit("dl-ned/reach-lane", "Agayla’s Shop", "Watching the darkening bay", "Ch. 17",
            "Before Agayla’s shop on the east-west cobbled lane down to the waterfront, Nedurian sees a blur of Warren fury skimming in from northeast.", [2]),
          visit("dl-ned/obo-meeting", "Obo’s Tower", "Summoned before Obo", "Ch. 5",
            "Pacing briskly beside Agayla, Nedurian meets the bald, bony scarecrow Obo—a name spoken only in whispers among mainland mages.", [1]),
        ],
      },
      {
        name: "Tayschrenn & the Overland Flank",
        major: false,
        time: "Pre-Empire (~1058 BS)",
        tint: "#445d6e",
        stops: [
          "Malaz River Mouth", "The Deadhouse", "Smiley’s Tavern",
          "Old Upper", "Mock’s Hold",
        ],
        note: "As a wounded rival crawls out of the salt-marsh delta at dawn, Kellanved leads Tayschrenn from the Deadhouse to Smiley’s while Dujek and Jack circle overland behind Mock’s Hold.",
        refs: [3],
        visits: [
          visit("dl-flank/salt-marsh", "Malaz River Mouth", "Dawn stir in the salt marsh", "Ch. 18",
            "Seabirds burst over the swampy river delta as a mud-caked, throat-wounded combatant hauls himself onto a sandbar and vanishes into darkness.", [3]),
          visit("dl-flank/azath-exit", "The Deadhouse", "Stepping out into sunlight", "Ch. 18",
            "Tayschrenn wakes leaning against the gritty Deadhouse wall beside Kellanved, who hustles him past the halberd-bearing guardian at the gate.", [3]),
          visit("dl-flank/smileys-plan", "Smiley’s Tavern", "Dividing the assault force", "Ch. 19",
            "At Smiley’s Kellanved sends Jack and Tocaras with twenty fighters and Dujek and Choss with twenty more to flank the citadel from inland.", [3]),
          visit("dl-flank/old-upper", "Old Upper", "Overland march behind the city", "Ch. 19",
            "Setting out before nightfall, Dujek and Jack lead their flanking companies overland past the western terraces to climb behind Mock’s Hold.", [3]),
          visit("dl-flank/hold-rear", "Mock’s Hold", "Closing the rear approaches", "Ch. 19",
            "Securing the landward rim above the Hold, the flanking columns seal off escape as Kellanved’s main party walks into the hall.", [3]),
        ],
      },
    ],
  };

  const book2 = {
    title: "Gardens of the Moon",
    series: "Malazan Book of the Fallen",
    limits: "1154 BS, the last year of Kellanved’s reign: Ganoes Paran watches the Mouse Quarter burn beside Mock’s Vane as Whiskeyjack, Fiddler, and Surly clash atop Mock’s Hold.",
    sources: [CITE.gotm0, CITE.gotm1, CITE.gotm2],
    routes: [
      {
        name: "Ganoes Paran at Mock’s Vane",
        major: true,
        time: "1154 BS · Prologue",
        tint: "#b0652d",
        stops: [
          "Malaz Bay", "Centre Docks", "Rampart Way", "Mock’s Hold", "Mock’s Vane",
        ],
        note: "Twelve-year-old Ganoes Paran arrives with his merchant father, climbs the limestone cliff switchbacks to Mock’s Hold, and leans beside the iron demon weathervane watching smoke rise over the Mouse.",
        refs: [0],
        visits: [
          visit("gotm-paran/bay", "Malaz Bay", "Merchant crossing to Malaz Isle", "Prologue",
            "On his third visit in three years, young Ganoes Paran crosses the strait from Unta while Korel campaign transports crowd the vital port.", [0]),
          visit("gotm-paran/docks", "Centre Docks", "Harbour export tithe negotiations", "Prologue",
            "While harbour officials confer with his wine-merchant father over island export tithes, fish-stink and harbour gusts drift up toward the cliff.", [0]),
          visit("gotm-paran/rampart", "Rampart Way", "Climbing eighty armspans of limestone", "Prologue",
            "The switch-back staircase carved into the sheer limestone cliff lifts visitors eighty armspans from the tattered lower city onto the Pinnacle.", [0]),
          visit("gotm-paran/hold", "Mock’s Hold", "Exploring courtyard and Old Keep", "Prologue",
            "Bored by the heaved flagstones and pigeon-haunted Old Keep stables, Ganoes steps past the citadel chambers to the outer battlements.", [0]),
          visit("gotm-paran/vane", "Mock’s Vane", "Talking with Whiskeyjack and Fiddler", "Prologue",
            "Beside the squealing, rust-stained iron demon bolted to a pike, Ganoes asks Commander Whiskeyjack if Dassem Ultor is dead and declares he will be a soldier.", [0]),
        ],
      },
      {
        name: "Whiskeyjack, Fiddler & Dujek’s Wing",
        major: true,
        time: "1154 BS · Prologue",
        tint: "#4a5d73",
        stops: [
          "Mock’s Hold", "Rampart Way", "The Lightings", "Admiral Bridge", "The Mouse Quarter",
        ],
        note: "After confronting Surly—now calling herself Laseen—on the battlements of Mock’s Hold, Bridgeburner commander Whiskeyjack sends Fiddler to dispatch Dujek’s wing and sappers down into the burning Mouse.",
        refs: [0, 1],
        visits: [
          visit("gotm-wj/hold", "Mock’s Hold", "Defying Surly on the parapet", "Prologue",
            "Whiskeyjack warns young Ganoes to live quietly, learns from Fiddler that Surly has taken the Napan name Laseen, and refuses to yield to her Claws.", [0]),
          visit("gotm-wj/rampart", "Rampart Way", "Marching down the cliff stairs", "Prologue",
            "Leaving Laseen’s cold smile behind on the battlements, Fiddler marches off to rouse Dujek and a wing of sappers down Rampart Way.", [0]),
          visit("gotm-wj/lightings", "The Lightings", "Cutting through the upper city", "Prologue",
            "Beneath the shadow of the Pinnacle, troops push south through smoke-choked streets as hot ash blows from the inland rim toward the bay.", [0]),
          visit("gotm-wj/bridge", "Admiral Bridge", "Crossing the silt-heavy river", "Prologue",
            "Dujek’s relief wing crosses the sluggish, silt-heavy river that halves the Mouse Quarter on its slow crawl toward Malaz Harbour.", [0]),
          visit("gotm-wj/mouse", "The Mouse Quarter", "Containing the abattoir fires", "Prologue & Ch. 4",
            "Sappers fight to break the spreading blaze as an abattoir catches fire—an act that saves crippled craftsmen like Tak while bitter ash rains over the hovels.", [0, 1]),
        ],
      },
      {
        name: "Tattersail’s Cadre & the Purge",
        major: false,
        time: "1154 BS · Prologue & Recollections",
        tint: "#8e4a62",
        stops: [
          "Mock’s Hold", "Market Quarter", "The Mouse Quarter", "The Deadhouse",
        ],
        note: "Enforcing Laseen’s new edict against unsanctioned sorcery, an untested mage cadre sweeps through the Mouse Quarter in panic, leaving trauma that haunts Tattersail and Lorn years later.",
        refs: [0, 1, 2],
        visits: [
          visit("gotm-purge/orders", "Mock’s Hold", "Laseen’s prohibition edict", "Prologue & Ch. 9",
            "Acting in the Emperor’s absence, the Mistress of the Claw dispatches raw mage recruits awaiting command to crush unlicensed hedge-magic.", [0, 1]),
          visit("gotm-purge/market", "Market Quarter", "Sweeping past the trading lanes", "Prologue",
            "Rumours of wax-witches selling coraval-shoal charms race across the central quarters as the untested cadre advances inland.", [0]),
          visit("gotm-purge/mouse", "The Mouse Quarter", "Sorcerous panic and arson", "Prologue & Ch. 9",
            "Flashes and concussions darken midday skies as panicked mages lose control; a week later the survivors are cleared and the quarter burned.", [0, 1]),
          visit("gotm-purge/deadhouse", "The Deadhouse", "Memory of the Azath House", "Ch. 24",
            "Far off in Darujhistan, elders later recall Malaz City’s Deadhouse as the Azath that chose two founders—Kellanved and Dancer.", [2]),
        ],
      },
    ],
  };

  const book3 = {
    title: "Night of Knives",
    series: "Novels of the Malazan Empire",
    limits: "Shadow Moon of 1154 BS: Kiska and Temper cross a fog-bound Malaz City as Surly’s Claws, Shadow cultists, Hounds, and Stormriders converge on Mock’s Hold and the Deadhouse.",
    sources: [CITE.nok1, CITE.nok2, CITE.nok3, CITE.nok4, CITE.nok5],
    routes: [
      {
        name: "Temper — Shadow Moon Vigil",
        major: true,
        time: "1154 BS · Shadow Moon",
        tint: "#2e6b5e",
        stops: [
          "Mock’s Hold", "Rampart Way", "Front Way Warehouses", "Coop’s Hanged Man Inn",
          "Seal’s Residence", "Old Stone Bridge", "Jakani Square", "Rampart Way",
          "Mock’s Hold", "The Deadhouse",
        ],
        note: "Ex-Sword veteran Temper leaves watch by Mock’s Vane, defends Coop’s against Ash’s squad and Hounds, climbs Rampart Way to rescue Corinn from Dancer, and stands at the Deadhouse gate.",
        refs: [0, 1, 2, 3, 4],
        visits: [
          visit("nok-temp/watch", "Mock’s Hold", "Bell from Mock’s Tower", "Ch. 1",
            "Temper leans his spear beside Mock’s Vane, watching a carmine-sailed message cutter skirt Old Lookout Isle as the iron demon hums in calm air.", [0]),
          visit("nok-temp/descent", "Rampart Way", "Four switchbacks in cold rain", "Ch. 1",
            "After Lubben unlocks the thieves’ door, Temper descends Rampart Way’s four cliff switchbacks beneath the Hold’s springalds as storm clouds mass.", [0]),
          visit("nok-temp/frontway", "Front Way Warehouses", "Watching the Inexorable skiffs", "Ch. 1",
            "Earlier that week Temper strolled from Coop’s down to Front Way between sagging warehouses to watch hooded Claws disembark at the military wharf.", [0]),
          visit("nok-temp/coops", "Coop’s Hanged Man Inn", "Corinn’s warning and ambush", "Ch. 1–3",
            "Inside the sunken limestone tavern opposite the Deadhouse, Bridgeburner mage Corinn warns Temper before Ash’s squad and a Hound strike.", [0, 1, 2]),
          visit("nok-temp/seals", "Seal’s Residence", "Carrying wounded Coop down the alley", "Ch. 3",
            "Temper hoists heavy Coop onto his back, gripping Sallil’s kitchen knife, and staggers through the muddy alley to army healer Seal’s door.", [2]),
          visit("nok-temp/stone-bridge", "Old Stone Bridge", "Running toward the river mouth", "Ch. 3",
            "Leaving Seal’s door, Temper runs up Back Street toward Old Stone Bridge by the swampy river mouth and finds fresh slaughter on the cobbles.", [2]),
          visit("nok-temp/jakani", "Jakani Square", "Mist and Poliel’s broken fountain", "Ch. 3",
            "After dousing his head at Poliel’s broken fountain and losing Stone Lane in the gloom, Temper emerges through a cleft into mist-filled Jakani Square.", [2]),
          visit("nok-temp/grinner-climb", "Rampart Way", "Turning north off Grinner’s March", "Ch. 4",
            "Escorted by silent Shadow cultists up Grinner’s March, Temper lays a hand on Rampart Way’s cold granite and climbs back into freezing mist.", [3]),
          visit("nok-temp/bailey-dancer", "Mock’s Hold", "Bargaining with Dancer for Corinn", "Ch. 4",
            "Past Lubben’s door in the silent bailey, Temper confronts shimmering Dancer on the stairs, lifts cold Corinn over his shoulder, and leaves her with Lubben.", [3]),
          visit("nok-temp/deadhouse", "The Deadhouse", "Standing before the Jaghut guardian", "Ch. 5–6",
            "Led up the cobbled rise by Pralt past Faro and halberd-wielding Trenech, Temper enters the heaving Deadhouse grounds and survives Jhenna’s wrath.", [4]),
        ],
      },
      {
        name: "Kiska — Into the Shadow Moon",
        major: true,
        time: "1154 BS · Shadow Moon",
        tint: "#b84a39",
        stops: [
          "Military Wharf", "Centre Docks", "Market Quarter", "Oleg Vikat’s Estate",
          "Old Stone Bridge", "Obo’s Tower", "Agayla’s Shop", "Kiska’s Cliff Cavern",
          "Mock’s Hold", "The Deadhouse",
        ],
        note: "Determined to prove herself to Imperial intelligence, Kiska spies on the cutter crew, witnesses Oleg Vikat’s murder, flees a Hound into Obo’s tower, meets Artan in her cliff cave, and reaches the Deadhouse.",
        refs: [0, 1, 2, 3, 4],
        visits: [
          visit("nok-kiska/wharf", "Military Wharf", "Spying on the hooded Claws", "Ch. 1",
            "Days earlier Kiska climbs the stone wharf walls to watch seven hooded figures land from the Inexorable and marvels when a Claw vanishes off a roof.", [0]),
          visit("nok-kiska/cutter", "Centre Docks", "Watching the silent cutter crew", "Ch. 1",
            "Lying flat on an adjacent ship’s wet deck, Kiska studies a silent Seti plainsman and his employer disembark from a wind-driven message cutter.", [0]),
          visit("nok-kiska/market", "Market Quarter", "Trailing north through the arcades", "Ch. 2",
            "Kiska shadows the cutter party up the gentle grade across shuttered market lanes and cloth-merchant arcades heading straight north.", [1]),
          visit("nok-kiska/oleg", "Oleg Vikat’s Estate", "Edgewalker and Oleg’s dying warning", "Ch. 2",
            "Slipping through ivy-choked alleys to a Lightings postern gate, Kiska hears dying scholar Oleg warn of Kellanved’s return and faces spectral Edgewalker.", [1]),
          visit("nok-kiska/bridge", "Old Stone Bridge", "Shadows flickering on the riverfront", "Ch. 3",
            "Pausing on Stone Bridge in hanging vapour, Kiska sees soot-like shadows flicker along the riverfront and hears the baying of a Hound.", [2]),
          visit("nok-kiska/obo", "Obo’s Tower", "Shelter beyond the shattered illusion", "Ch. 3",
            "Fleeing the thunderous Hound howl, Kiska crosses the wall of Obo’s jagged-looking tower and briefly sees it whole beneath a moonless ancient sky.", [2]),
          visit("nok-kiska/agayla", "Agayla’s Shop", "Second bell on narrow Reach Lane", "Ch. 3 & Ch. 6",
            "Beneath the touching balconies of Reach Lane, Aunt Agayla dries Kiska’s hair, hears of Oleg’s murder, and later bids her farewell in quiet sunlight.", [2, 4]),
          visit("nok-kiska/cavern", "Kiska’s Cliff Cavern", "Captured by Hattar and Artan", "Ch. 3",
            "Climbing slick thorned granite ledges beneath Rampart Way into her secret cavern, Kiska is seized by Hattar and questioned by High Mage Artan.", [2]),
          visit("nok-kiska/hold", "Mock’s Hold", "Slipping through the thieves’ door", "Ch. 4–5",
            "Finding the iron-studded gates dark and a dead mercenary wedged in the thieves’ door, Kiska sits beside Tayschrenn as dread pressure sweeps the keep.", [3, 4]),
          visit("nok-kiska/deadhouse", "The Deadhouse", "Aftermath in the old town", "Ch. 5–6",
            "Circling the silent front of the Deadhouse after the Warren storm subsides, Kiska guides survivors through the old town and wakes under Coop’s quilt.", [4]),
        ],
      },
      {
        name: "Surly, Kellanved & the Inexorable",
        major: true,
        time: "1154 BS · Shadow Moon",
        tint: "#5c3d7a",
        stops: [
          "Malaz Bay", "Military Wharf", "Rampart Way", "Mock’s Hold", "The Deadhouse",
        ],
        note: "The tarred warship Inexorable brings Regent Surly and her Claws into Malaz Bay; on Shadow Moon, Kellanved and Dancer return to Mock’s Hold and pass through the Deadhouse to claim Shadow.",
        refs: [0, 3, 4],
        visits: [
          visit("nok-surly/bay", "Malaz Bay", "Blue-black sails at first light", "Ch. 1",
            "Dawn reveals the dark-tarred hull and blue-black sails of the Imperial man-of-war Inexorable anchored inside Malaz Bay.", [0]),
          visit("nok-surly/wharf", "Military Wharf", "Claw skiffs at the floating docks", "Ch. 1",
            "Long sweeps drive skiffs from the Inexorable to the fortified military wharf beneath the cliff, landing hooded Claws and the veiled Regent.", [0]),
          visit("nok-surly/rampart", "Rampart Way", "Clearing the citadel approaches", "Ch. 1 & Ch. 4",
            "Garrison soldiers pull double shifts along the switchbacks as non-essential townsfolk are swept out of Mock’s Hold ahead of the Shadow Moon.", [0, 3]),
          visit("nok-surly/hold", "Mock’s Hold", "Bloodshed in the citadel", "Ch. 4–5",
            "As Surly’s Claws spring their trap in Mock’s Hold, Kellanved and Dancer slip through blood and shadow, leaving the throne behind for a higher realm.", [3, 4]),
          visit("nok-surly/deadhouse", "The Deadhouse", "Crossing the Azath threshold", "Ch. 5",
            "Using the Shadow Moon convergence, Kellanved and Dancer pass through the Deadhouse precinct to claim the throne of Shadow while Surly takes the Empire.", [4]),
        ],
      },
      {
        name: "Tayschrenn on the Shadow Moon",
        major: false,
        time: "1154 BS · Shadow Moon",
        tint: "#446c8a",
        stops: [
          "Malaz Bay", "Centre Docks", "Kiska’s Cliff Cavern", "Mock’s Hold", "Southern Shore",
        ],
        note: "Arriving covertly as Artan aboard a wind-driven message cutter, High Mage Tayschrenn interrogates Kiska in her cliff cave, waits out the Hold ambush, and joins Agayla and Obo against the Stormriders.",
        refs: [0, 2, 3, 4],
        visits: [
          visit("nok-tay/bay", "Malaz Bay", "Wind-driven run past Lookout reefs", "Ch. 1",
            "Driven by wind-talent, Tayschrenn’s carmine-sailed message cutter swoops dangerously windward of Old Lookout Isle’s reefs at dusk.", [0]),
          visit("nok-tay/docks", "Centre Docks", "Disembarking under Seti guard", "Ch. 1",
            "Wrapped in a plain dark cloak behind Hattar and four armed crewmen, Tayschrenn steps quietly onto the wet harbour planking.", [0]),
          visit("nok-tay/cavern", "Kiska’s Cliff Cavern", "Receiving Oleg’s cryptic message", "Ch. 3",
            "In the damp granite cliff hollow under Rampart Way, Artan burns a token to ash and listens carefully to Oleg Vikat’s dying warning.", [2]),
          visit("nok-tay/hold", "Mock’s Hold", "Waiting in a candlelit chamber", "Ch. 5",
            "Separated by dressed stone from the clash upstairs, Tayschrenn sits calmly at a candlelit table beside Hattar and Kiska, keeping his neutrality.", [4]),
          visit("nok-tay/shore", "Southern Shore", "Standing beside Agayla and Obo", "Ch. 5",
            "Out on the southern rocks facing the storm-front, Tayschrenn realizes the alien Riders of Ice may be drawn straight toward the Deadhouse.", [4]),
        ],
      },
      {
        name: "Agayla, Obo & the Fisherman",
        major: false,
        time: "1154 BS · Shadow Moon",
        tint: "#2d7d8a",
        stops: [
          "Agayla’s Shop", "Obo’s Tower", "Southern Shore", "Malaz Bay", "Southern Shore",
        ],
        note: "While the Fisherman rows his lone skiff off the barren southern shingle into hail and ice-light to stem the Stormriders, Agayla and Obo unite on the wave-pounded southern rocks.",
        refs: [1, 3, 4],
        visits: [
          visit("nok-mage/agayla", "Agayla’s Shop", "Weaving against the coming dark", "Ch. 3",
            "From her cramped spice shop on Reach Lane, Agayla sends Kiska out with unguents and reads the gathering sorcery across the island.", [2]),
          visit("nok-mage/obo", "Obo’s Tower", "Reluctant call from the tower", "Ch. 4",
            "Obo grumbles that he could shut his ancient tower against the storm, yet Agayla shames him into leaving its walls to save the island.", [3]),
          visit("nok-mage/shore-launch", "Southern Shore", "Brazier on the barren shingle", "Ch. 2",
            "Beneath the newly risen moon, the grey-haired Fisherman carries his glowing brazier past the southern shacks and shoves his skiff off the shingle.", [1]),
          visit("nok-mage/sea-stand", "Malaz Bay", "Facing the Riders of Ice", "Ch. 2",
            "With Malaz reduced to a dark northern line, the Fisherman holds his skiff bow-south through emerald lightning and lashing hail against the Riders.", [1]),
          visit("nok-mage/shore-hold", "Southern Shore", "Three mages against the storm", "Ch. 4–5",
            "Picking her way over slick rocks with shawl pulled tight, Agayla rallies Obo and Tayschrenn on the southern headland to turn the wall of ice.", [3, 4]),
        ],
      },
    ],
  };

  const book4 = {
    title: "The Bonehunters",
    series: "Malazan Book of the Fallen",
    limits: "Return of the Fourteenth Army (~1164 BS, Ch. 22–24 & Epilogue): Tavore confronts Laseen in Mock’s Hold while Kalam, T’amber, Apsalar, Fiddler, and Hellian fight through mob-filled streets to Mouse Docks.",
    sources: [CITE.bh1, CITE.bh2, CITE.bh3],
    routes: [
      {
        name: "Tavore & T’amber — Flight to the Ships",
        major: true,
        time: "~1164 BS · Ch. 22–23",
        tint: "#9c2f2f",
        stops: [
          "Malaz Bay", "Centre Docks", "Rampart Way", "Mock’s Hold",
          "Well of Plenty", "Raven Hill Park", "Admiral Bridge", "Mouse Docks", "Malaz Bay",
        ],
        note: "After refusing Empress Laseen’s demand to surrender the Wickans, Adjunct Tavore and dying T’amber descend Mock’s secret Well of Plenty, race past Raven Hill, wade the foul river, and break out at Mouse Docks.",
        refs: [0, 1, 2],
        visits: [
          visit("bh-tav/bay", "Malaz Bay", "Fourteenth fleet enters harbour", "Ch. 22",
            "As Malaz Harbour looms ahead, Tavore places Fist Keneb in command and orders every transport save the Froth Wolf to hold anchor in the bay.", [0]),
          visit("bh-tav/docks", "Centre Docks", "Froth Wolf moors at the jetty", "Ch. 22",
            "Twisted rope fenders compress against the stone jetty as the Froth Wolf ties up and Tavore, T’amber, and Kalam step ashore into rising riot.", [0]),
          visit("bh-tav/rampart", "Rampart Way", "Silent climb in woodsmoke mist", "Ch. 23",
            "Climbing rows of blood-stained steps above the Upper Estates, Tavore passes through bitter mist while the sickly moon lights Old Lookout and Mud Island.", [1]),
          visit("bh-tav/hold", "Mock’s Hold", "Defying Laseen and Mallick Rel", "Ch. 23",
            "Inside the citadel hall, Empress Laseen and Jhistal priest Mallick Rel demand the Wickans’ heads; Tavore refuses and walks out carrying her otataral sword.", [1]),
          visit("bh-tav/well", "Well of Plenty", "Secret shaft in Mock’s old estate", "Ch. 23",
            "Bypassing Claw ambushes on Rampart Way, Kalam leads Tavore and T’amber west along the cliff to an abandoned Mock estate with a hidden descent.", [1]),
          visit("bh-tav/raven-hill", "Raven Hill Park", "Detouring around Claw Hands", "Ch. 23",
            "Following the old orchard wall to Raven Hill Road, T’amber veers left into a narrow alley beside the low park wall to dodge ambushers.", [1]),
          visit("bh-tav/admiral", "Admiral Bridge", "Dropping into the dark river trench", "Ch. 23",
            "Past the shadowed arch of Admiral Bridge, T’amber climbs down the sagging stone retaining wall and pulls Tavore into the shallow, befouled river.", [1]),
          visit("bh-tav/mouse-docks", "Mouse Docks", "T’amber’s last stand at the pier", "Ch. 23",
            "Hauling Tavore up the gravel bank onto the concourse, T’amber cuts down swarming attackers until swords pierce her, buying time for the Froth Wolf.", [1]),
          visit("bh-tav/escape", "Malaz Bay", "Drawing out into dark water", "Ch. 23 & Epilogue",
            "Safe aboard the Froth Wolf beside Keneb and the Wickan leaders Nil, Nether, and Temul, Tavore leads the outlawed Fourteenth out into the unlit bay.", [1, 2]),
        ],
      },
      {
        name: "Kalam Mekhar — The Last Run",
        major: true,
        time: "~1164 BS · Ch. 23",
        tint: "#263b52",
        stops: [
          "Centre Docks", "Rampart Way", "Mock’s Hold", "Well of Plenty",
          "Raven Hill Park", "Admiral Bridge", "The Mouse Quarter", "The Deadhouse",
        ],
        note: "Spurning Laseen’s offer to rule the Claw, Kalam guides Tavore down the Well of Plenty, carves through elite Hands around Raven Hill and the Mouse rooftops, and is dragged across the Deadhouse threshold.",
        refs: [1, 2],
        visits: [
          visit("bh-kal/docks", "Centre Docks", "Sensing the mob closing in", "Ch. 23",
            "Looking back from the harbour approaches, Kalam notes furtive torch-bearing crowds surging toward Centre Docks under invisible Mockra sorcery.", [1]),
          visit("bh-kal/rampart", "Rampart Way", "Blood-stained steps up the cliff", "Ch. 23",
            "Kalam climbs beside Tavore past the Upper Estates, wary of the twin Claws standing in place of the regular garrison at Lubben’s gate.", [1]),
          visit("bh-kal/hold", "Mock’s Hold", "Refusing command of the Claw", "Ch. 23",
            "Sweating against a citadel wall after Laseen offers him the Clawmaster’s mantle, Kalam rejects her bargain and vows to bring Tavore to the ships.", [1]),
          visit("bh-kal/well", "Well of Plenty", "Descending the pirate hoard shaft", "Ch. 23",
            "Leading the party west where the cliff drops sheer, Kalam lowers them through the abandoned Mock family estate known as the Well of Plenty.", [1]),
          visit("bh-kal/raven-hill", "Raven Hill Park", "Close-in slaughter by the park wall", "Ch. 23",
            "Dodging crossbow bolts along the orchard and park walls, Kalam cuts through two Claw Hands in twelve brutal heartbeats before pushing south.", [1]),
          visit("bh-kal/admiral", "Admiral Bridge", "Warmth of the Azath acorn", "Ch. 23",
            "Halfway across Admiral Bridge, Kalam feels the smooth acorn tucked inside his sash grow warm and impatient while he parts from Tavore.", [1]),
          visit("bh-kal/mouse", "The Mouse Quarter", "Rooftop battle and paralt poison", "Ch. 23",
            "Sprinting up an estate wall onto Mouse rooftops, Kalam cuts down Pearl’s finest Hands with thrown long-knives until Pearl’s poisoned quarrel drops him.", [1]),
          visit("bh-kal/deadhouse", "The Deadhouse", "Dragged across the Azath threshold", "Ch. 23 & Epilogue",
            "Collapsed on the cobbles as Kartoolian paralt burns through his veins, Kalam is lifted by the Deadhouse guardian and dragged inside to live.", [1, 2]),
        ],
      },
      {
        name: "Pearl & Apsalar — The Shadow Dance",
        major: true,
        time: "~1164 BS · Ch. 22–23",
        tint: "#6e3b6e",
        stops: [
          "Mock’s Hold", "Rampart Way", "The Lightings",
          "Raven Hill Park", "Admiral Bridge", "The Mouse Quarter",
        ],
        note: "Clawmaster Pearl deploys elite Hands from Mock’s Hold to trap Kalam south of Admiral Bridge, while Apsalar sweeps south from Rampart Way in a deadly Shadow Dance and avenges Kalam in the Mouse.",
        refs: [0, 1],
        visits: [
          visit("bh-pa/hold", "Mock’s Hold", "Watching the fleet from the parapet", "Ch. 22",
            "As Mock’s Vane squeals in still air, Pearl watches the Fourteenth’s transports round into Malaz Bay and accepts Mallick Rel’s order to kill Banaschar.", [0]),
          visit("bh-pa/rampart", "Rampart Way", "Postern door and Rampart Gate", "Ch. 22–23",
            "Pearl slips down the postern path to dispatch a Hand at the Gate; hours later Apsalar strikes five Claws dead at the foot of Rampart Way.", [0, 1]),
          visit("bh-pa/lightings", "The Lightings", "Corpses among silent estates", "Ch. 23",
            "Walking down from the concourse, Lostara Yil passes unlit estates turned into a necropolis of slain assassins left in Apsalar’s wake.", [1]),
          visit("bh-pa/raven-hill", "Raven Hill Park", "A street filled with dead Claws", "Ch. 23",
            "Heading south beside Raven Hill Park, Apsalar dances through more than a hundred imperial assassins before Shadowthrone praises her craft.", [1]),
          visit("bh-pa/admiral", "Admiral Bridge", "Two elite Hands south of the span", "Ch. 23",
            "Pearl positions his two strongest non-mage Hands just south of Admiral Bridge at the edge of the Mouse to match Kalam’s brawn.", [1]),
          visit("bh-pa/mouse", "The Mouse Quarter", "Pearl’s death by otataral and paralt", "Ch. 23",
            "Carrying Kalam’s otataral knives that block his Warren, Pearl is crippled by Apsalar, stabbed with his own poisoned bolt, and left dying in an alley.", [1]),
        ],
      },
      {
        name: "Fiddler, Gesler & Stormy",
        major: true,
        time: "~1164 BS · Ch. 22–23",
        tint: "#b8762c",
        stops: [
          "Centre Docks", "Tak’s Workshop", "Braven Tooth’s House",
          "Smiley’s Tavern", "Centre Docks", "Mouse Docks", "Malaz Bay",
        ],
        note: "Fiddler splits west to Tak’s burning-mouse shop for a cusser-crossbow while Gesler and Stormy cross the first bridge to Braven Tooth’s; joined by Legana Breed, they pass Smiley’s and fight to the fleet.",
        refs: [0, 1],
        visits: [
          visit("bh-fid/docks-split", "Centre Docks", "Parting ways off the jetty", "Ch. 22",
            "Watching a drunken sergeant foil an alley murder near the wharf, Gesler and Stormy head south over the first bridge while Fiddler strikes west.", [0]),
          visit("bh-fid/taks", "Tak’s Workshop", "Burning mouse sign and new fiddle", "Ch. 22",
            "On the bay side of Raven Hill Park, crippled craftsman Tak hands Fiddler a shoulder-braced grenado crossbow, clay sharper cradles, and a four-copper fiddle.", [0]),
          visit("bh-fid/braven", "Braven Tooth’s House", "Reunion with T’lan Imass Legana Breed", "Ch. 22–23",
            "Down in Lower near Obo’s Tower, Fiddler rejoins Gesler, Stormy, and Master Sergeant Braven Tooth when undead warrior Legana Breed smashes in the door.", [0, 1]),
          visit("bh-fid/smileys", "Smiley’s Tavern", "Warning off the demon’s ale", "Ch. 23",
            "Marching north on the street parallel to the harbourfront south of the bridge, Fiddler steers Hellian past Smiley’s, muttering the demon pours no plain ale.", [1]),
          visit("bh-fid/centre-fight", "Centre Docks", "Blasting the mob with cussers", "Ch. 23",
            "Hearing Perish allies pushed back to the jetty, Fiddler, Gesler, and Stormy loose sharper and cusser quarrels to shatter the frenzied crowd.", [1]),
          visit("bh-fid/mouse-docks", "Mouse Docks", "Turning south to the escape pier", "Ch. 23",
            "With Centre Docks choked by a thousand corpses, the survivors divert south to Mouse Docks as the Froth Wolf and Silanda edge off the pilings.", [1]),
          visit("bh-fid/bay-sail", "Malaz Bay", "Climbing aboard the departing fleet", "Ch. 23",
            "Regaining the ships alongside Bottle, Lostara, and Grub, Fiddler and the veterans pull clear of Malaz Harbour into the open bay.", [1]),
        ],
      },
      {
        name: "Hellian, Banaschar & Bottle",
        major: false,
        time: "~1164 BS · Ch. 22–23",
        tint: "#497d5b",
        stops: [
          "Centre Docks", "Old Stone Bridge", "The Deadhouse",
          "Smiley’s Tavern", "Agayla’s Shop", "Coop’s Hanged Man Inn", "Mouse Docks",
        ],
        note: "Hellian saves ex-priest Banaschar from Claws near the bridge and steers him past the Deadhouse into Smiley’s, while Bottle meets Agayla, ducks into Coop’s, and leads stragglers to Mouse Docks.",
        refs: [0, 1],
        visits: [
          visit("bh-hb/docks", "Centre Docks", "Slipping ashore from the Froth Wolf", "Ch. 22",
            "Cursing the rattle of anchor chains and Mockra-maddened crowds, Sergeant Hellian and mage Bottle each slip ashore off Centre Docks.", [0]),
          visit("bh-hb/bridge", "Old Stone Bridge", "Declaring the bridge a trap", "Ch. 22",
            "Dragging her rattled captive Banaschar out of an alley onto a wider street, Hellian spots the bridge to her left and abruptly turns right.", [0]),
          visit("bh-hb/deadhouse", "The Deadhouse", "Skirting the brooding low wall", "Ch. 22",
            "Banaschar curses softly at the dark building behind the low wall they pass, recognizing the Deadhouse as Hellian rejects Coop’s as a Claw trap.", [0]),
          visit("bh-hb/smileys", "Smiley’s Tavern", "Hiding where rats go to die", "Ch. 22",
            "Threading a crooked alley beside the Deadhouse, Hellian marches Banaschar into Smiley’s despite his dread of ale brewed on Azath runoff.", [0]),
          visit("bh-hb/agayla", "Agayla’s Shop", "Agayla inspects Bottle’s wax doll", "Ch. 23",
            "Halfway to Raven Hill Park through roiling Mockra sorcery, Bottle runs into fierce island witch Agayla, who snatches the doll from his cloak.", [1]),
          visit("bh-hb/coops", "Coop’s Hanged Man Inn", "Sheltering down Coop’s steep steps", "Ch. 23",
            "Following fleeing shadows toward the docks, Bottle descends the steep stairwell into the murky common room of Coop’s Hanged Man Inn.", [1]),
          visit("bh-hb/mouse-docks", "Mouse Docks", "Delivering survivors to the fleet", "Ch. 23",
            "Grub, Lostara Yil, Bottle, Hellian, and Banaschar converge at Mouse Docks, crowding aboard the Froth Wolf before it pulls out to sea.", [1]),
        ],
      },
      {
        name: "Shadowthrone, Oponn & Tayschrenn",
        major: false,
        time: "~1164 BS · Ch. 22–23 & Epilogue",
        tint: "#4a436b",
        stops: [
          "Obo’s Tower", "The Deadhouse", "Coop’s Hanged Man Inn",
          "Mock’s Hold", "Malaz Bay",
        ],
        note: "Twin gods Oponn watch from Obo’s Tower until Shadowthrone prompts Obo to blast them off; at dawn Temper steps outside Coop’s by the Deadhouse while Shadowthrone taunts Tayschrenn atop Mock’s Hold.",
        refs: [0, 1, 2],
        visits: [
          visit("bh-st/obo", "Obo’s Tower", "Obo blasts Oponn from his roof", "Ch. 22–23",
            "Twin gods Oponn perch atop Obo’s illusion-ruined tower south of the river until Shadowthrone tips off Obo, who erupts the roof in a fireball.", [0, 1]),
          visit("bh-st/deadhouse", "The Deadhouse", "Claiming Kalam from the street", "Ch. 23 & Epilogue",
            "Shadowthrone’s long scheme leaves poisoned Kalam inside the Deadhouse’s protection as dawn drains the streets of sorcery.", [1, 2]),
          visit("bh-st/coops", "Coop’s Hanged Man Inn", "Temper, Braven Tooth, and Fist Aragan", "Ch. 23 & Epilogue",
            "Before dawn Temper steps out of Coop’s eyeing the Deadhouse, greets Braven Tooth, and returns inside where Fist Aragan sits in the darkest booth.", [1, 2]),
          visit("bh-st/hold", "Mock’s Hold", "Parley beside the tower fissure", "Epilogue",
            "High Mage Tayschrenn stands beside a year-old crack canting Mock’s highest tower as Shadowthrone whispers in the cold dawn wind.", [2]),
          visit("bh-st/bay", "Malaz Bay", "Watching Tavore’s fleet depart", "Epilogue",
            "From Mock’s highest tower Tayschrenn watches the Adjunct’s ships draw silently away from Malaz Harbour into the dark outer bay.", [2]),
        ],
      },
    ],
  };

  return [book1, book2, book3, book4];
}

// ============================================================================
// 6. SHEET ASSEMBLY & WRITE
// ============================================================================
function buildSheet() {
  const land = buildLand();
  const scene = buildScene();
  const places = buildPlaces();
  const passages = buildPassages();
  const books = buildBooks();

  const visited = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const held = new Set(Object.values(places.within));
  const missing = Object.keys(places.settlements).filter((s) => !visited.has(s) && !held.has(s));
  if (missing.length) throw new Error("Unvisited settlements: " + missing.join(", "));

  const sources = [
    CITE.dl1, CITE.dl2, CITE.dl3, CITE.dl4,
    CITE.gotm0, CITE.gotm1, CITE.gotm2,
    CITE.nok1, CITE.nok2, CITE.nok3, CITE.nok4, CITE.nok5,
    CITE.bh1, CITE.bh2, CITE.bh3,
  ];
  const note = "Schematic urban harbour survey of Malaz City and the Deadhouse Precinct across a century of Malazan history (~1058–1164 BS). North-up layout derived from primary descriptions in Deadhouse Landing, Gardens of the Moon, Night of Knives, and The Bonehunters: the eighty-armspan limestone cliff crowning Mock’s Hold and the four-switchback Rampart Way along the northern border; Malaz Bay, Old Lookout Island, Military Wharf, Centre Docks, and Mouse Docks along the eastern waterfront; the silt-heavy Malaz River and its four stone bridges dividing Raven Hill, the Lightings, and Centre District from the Mouse Quarter, Obo’s Tower, and the Old Quarter cluster of the Deadhouse, Coop’s Hanged Man Inn, and Smiley’s Tavern. Exact block widths and minor alley geometry are schematic estimates.";

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "none",
    symbolScale: 0.48,
    compass: [1288, 128],
    cartouche: [1192, 822],
    scale: {
      label: "1 MILE · MALAZ CITY SURVEY",
      units: "mi",
      width: 164,
    },
    sources,
    note,
  };

  return {
    id: "malazan-malaz-city",
    title: "Malazan",
    name: "Malaz City & the Deadhouse Precinct",
    author: "Steven Erikson & Ian C. Esslemont",
    category: "Fantasy",
    layout: "urban",
    preview: [20, 20, 1360, 920],
    note,
    sources,
    geography,
    scene,
    land,
    places,
    passages,
    books,
  };
}

function main() {
  const outDir = path.resolve(process.argv[2] || DEFAULT_OUT);
  const sheet = buildSheet();
  const res = writeSheet(outDir, sheet);
  const stageFile = path.join(outDir, "STAGE");
  if (!fs.existsSync(stageFile)) {
    fs.writeFileSync(stageFile, "live\n");
  }
  const kb = (res.bytes / 1024).toFixed(1);
  const limKb = (res.limit / 1024).toFixed(0);
  console.log(`Wrote ${res.spec}`);
  console.log(`Plate SVG: ${kb} KiB / ${limKb} KiB limit`);
}

if (require.main === module) main();
module.exports = { buildSheet, CITE };
