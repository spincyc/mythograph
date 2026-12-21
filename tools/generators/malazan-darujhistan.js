#!/usr/bin/env node
// node tools/generators/malazan-darujhistan.js [outDir]
// Deterministic urban-survey generator for Darujhistan · The City of Blue Fire
// (Gardens of the Moon, Toll the Hounds, Orb Sceptre Throne).
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { round, ring, box, arc, smooth, rough, group, shape, line } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");

const REPO = path.resolve(__dirname, "../..");
const DEFAULT_OUT = path.join(REPO, "data", "malazan-darujhistan");

// Deterministic seeded PRNG for subtle historic parcel irregularity
function makeRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const rand = makeRand(91423);
const R = (n) => round(n, 1);
const pt = (x, y) => [R(x), R(y)];

function lerp(a, b, t) {
  return a + (b - a) * t;
}
function lerpPt(p, q, t) {
  return [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
}

// Bilinear interpolation inside a curved quad [tl, tr, br, bl] -> exact street-bounded parcel!
function bilerp(tl, tr, br, bl, u, v) {
  const top = lerpPt(tl, tr, u);
  const bot = lerpPt(bl, br, u);
  return pt(lerp(top[0], bot[0], v), lerp(top[1], bot[1], v));
}

// Inset a convex 4-corner mesh cell cleanly by gutter fractions so streets NEVER slice blocks
function insetCell(tl, tr, br, bl, padU0, padU1, padV0, padV1) {
  return [
    bilerp(tl, tr, br, bl, padU0, padV0),
    bilerp(tl, tr, br, bl, 1 - padU1, padV0),
    bilerp(tl, tr, br, bl, 1 - padU1, 1 - padV1),
    bilerp(tl, tr, br, bl, padU0, 1 - padV1),
  ];
}

// Evaluate a piecewise-linear curve x(y) or y(x) cleanly
function evalCurve(pts, tNorm) {
  const n = pts.length - 1;
  const s = Math.max(0, Math.min(1, tNorm)) * n;
  const i = Math.min(n - 1, Math.floor(s));
  return lerpPt(pts[i], pts[i + 1], s - i);
}

function polyAt(cx, cy, rx, ry, sides, rotDeg = 0, jitter = 0) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = ((rotDeg + (360 * i) / sides) * Math.PI) / 180;
    const f = jitter ? 1 + (rand() - 0.5) * jitter : 1;
    pts.push(pt(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f));
  }
  return pts;
}

// Organic multi-lobed biome polygon (smooth + rough with scalloped indentations so rectFill stays < 0.72)
function organicBiome(rawPts, amp = 4.2, seed = 1, step = 12) {
  const sm = smooth(rawPts, step, true);
  return rough(sm, { amp, seed, closed: true }).map(([x, y]) => pt(x, y));
}

// Carve an irregular historic Darujhistan parcel strictly inside its bounding street cell [tl, tr, br, bl]
// Breaks up uniform checkerboard grids with L-courtyards, U-courts, chamfered plazas & angled alleys!
function historicParcel(tl, tr, br, bl, p0, p1, style, cornerIdx = 0) {
  const b = (u, v) => bilerp(tl, tr, br, bl, u, v);
  const u0 = p0, u1 = 1 - p1, v0 = p0, v1 = 1 - p1;
  const um = lerp(u0, u1, 0.54 + (rand() - 0.5) * 0.14);
  const vm = lerp(v0, v1, 0.52 + (rand() - 0.5) * 0.14);
  if (style === "L") {
    // 6-vertex L-shaped courtyard block (recessed garden court on one corner)
    if (cornerIdx % 4 === 0) return [b(u0, v0), b(um, v0), b(um, vm), b(u1, vm), b(u1, v1), b(u0, v1)];
    if (cornerIdx % 4 === 1) return [b(um, v0), b(u1, v0), b(u1, v1), b(u0, v1), b(u0, vm), b(um, vm)];
    if (cornerIdx % 4 === 2) return [b(u0, v0), b(u1, v0), b(u1, vm), b(um, vm), b(um, v1), b(u0, v1)];
    return [b(u0, v0), b(u1, v0), b(u1, v1), b(um, v1), b(um, vm), b(u0, vm)];
  }
  if (style === "U") {
    // 8-vertex U-shaped courtyard block wrapping a central street-facing court
    const cu0 = lerp(u0, u1, 0.30), cu1 = lerp(u0, u1, 0.70);
    const cv = lerp(v0, v1, 0.44);
    if (cornerIdx % 2 === 0) {
      return [b(u0, v0), b(cu0, v0), b(cu0, cv), b(cu1, cv), b(cu1, v0), b(u1, v0), b(u1, v1), b(u0, v1)];
    }
    const cv2 = lerp(v0, v1, 0.56);
    return [b(u0, v0), b(u1, v0), b(u1, v1), b(cu1, v1), b(cu1, cv2), b(cu0, cv2), b(cu0, v1), b(u0, v1)];
  }
  if (style === "chamfer") {
    // 5- or 6-vertex chamfered corner plot opening onto a crossroads plaza
    const cU = (u1 - u0) * 0.24, cV = (v1 - v0) * 0.24;
    if (cornerIdx % 2 === 0) {
      return [b(u0 + cU, v0), b(u1, v0), b(u1, v1 - cV), b(u1 - cU, v1), b(u0, v1), b(u0, v0 + cV)];
    }
    return [b(u0, v0), b(u1 - cU, v0), b(u1, v0 + cV), b(u1, v1), b(u0 + cU, v1), b(u0, v1 - cV)];
  }
  if (style === "step") {
    // 6-vertex stepped facade setback along a hillside terrace street
    const sU = lerp(u0, u1, 0.36 + (rand() - 0.5) * 0.12);
    const inset = (v1 - v0) * 0.16;
    return [b(u0, v0 + inset), b(sU, v0 + inset), b(sU, v0), b(u1, v0), b(u1, v1), b(u0, v1)];
  }
  return insetCell(tl, tr, br, bl, p0, p1, p0, p1);
}

// Build a curved street-and-block quarter from a (cols+1) x (rows+1) node mesh.
// Guarantees EVERY block sits strictly between its bounding streets (0 street-through-block cuts!)
// while introducing varied L/U-courtyards, chamfered plazas, and diagonal medieval alleys.
function buildCurvedQuarter(mesh, opts = {}) {
  const {
    skip = new Set(),
    civic = new Map(),
    custom = new Map(),
    skipCols = new Set(),
    skipRows = new Set(),
    streetKind = "street",
    avenueRows = new Set(),
    avenueCols = new Set(),
    pad = 0.11,
    minZoomStreet = 1.0,
    subdivide = new Map(), // "c,r" -> "v" | "h" | "dv" | "dh" | "tri" (includes angled diagonal alleys!)
    shapes = new Map(),    // "c,r" -> "L" | "U" | "chamfer" | "step"
  } = opts;
  const rows = mesh.length - 1;
  const cols = mesh[0].length - 1;
  const blocks = [];
  const roads = [];

  // Emit horizontal street polylines along mesh rows
  for (let r = 0; r <= rows; r++) {
    if (skipRows.has(r)) continue;
    const isAv = avenueRows.has(r);
    const kind = isAv ? "avenue" : streetKind;
    let seg = [];
    for (let c = 0; c <= cols; c++) {
      seg.push(mesh[r][c]);
    }
    if (seg.length >= 2) roads.push({ kind, points: seg, minZoom: isAv ? 1.0 : minZoomStreet });
  }

  // Emit vertical street polylines along mesh cols
  for (let c = 0; c <= cols; c++) {
    if (skipCols.has(c)) continue;
    const isAv = avenueCols.has(c);
    const kind = isAv ? "avenue" : streetKind;
    let seg = [];
    for (let r = 0; r <= rows; r++) {
      seg.push(mesh[r][c]);
    }
    if (seg.length >= 2) roads.push({ kind, points: seg, minZoom: isAv ? 1.0 : minZoomStreet });
  }

  // Carve varied historic blocks strictly inside each unskipped mesh cell
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${c},${r}`;
      if (skip.has(key)) continue;
      const tl = mesh[r][c];
      const tr = mesh[r][c + 1];
      const br = mesh[r + 1][c + 1];
      const bl = mesh[r + 1][c];
      if (custom.has(key)) {
        blocks.push(custom.get(key)(tl, tr, br, bl));
        continue;
      }
      const isCivic = civic.has(key);
      const kind = isCivic ? civic.get(key) : "district";
      const hatch = kind === "civic" || kind === "cemetery" ? "cross" : (c + r) % 2 === 0 ? "diagonal" : "horizontal";
      const split = subdivide.get(key);
      const p0 = pad * (0.88 + rand() * 0.24);
      const p1 = pad * (0.88 + rand() * 0.24);
      const b = (u, v) => bilerp(tl, tr, br, bl, u, v);
      if (split === "v") {
        const mid = 0.44 + rand() * 0.16;
        const g = 0.055;
        // Pair an L-block with a regular or chamfered parcel for organic rhythm
        const sLeft = (c + r) % 2 === 0 ? historicParcel(tl, b(mid - g, 0), b(mid - g, 1), bl, p0, 0.06, "L", c + r) : insetCell(tl, tr, br, bl, p0, 1 - mid + g, p0, p1);
        blocks.push({ kind, hatch: "diagonal", points: sLeft });
        blocks.push({ kind, hatch: "horizontal", points: insetCell(tl, tr, br, bl, mid + g, p1, p0, p1) });
        roads.push({ kind: "lane", points: [b(mid, p0 * 0.3), b(mid, 1 - p1 * 0.3)], minZoom: 1.5 });
      } else if (split === "h") {
        const mid = 0.43 + rand() * 0.16;
        const g = 0.055;
        blocks.push({ kind, hatch: "horizontal", points: insetCell(tl, tr, br, bl, p0, p1, p0, 1 - mid + g) });
        const sBot = (c + r) % 2 === 1 ? historicParcel(b(0, mid + g), b(1, mid + g), br, bl, p0, p1, "step", c) : insetCell(tl, tr, br, bl, p0, p1, mid + g, p1);
        blocks.push({ kind, hatch: "diagonal", points: sBot });
        roads.push({ kind: "lane", points: [b(p0 * 0.3, mid), b(1 - p1 * 0.3, mid)], minZoom: 1.5 });
      } else if (split === "dv") {
        // Diagonal cut-through alley dividing cell into two asymmetric trapezoidal medieval plots!
        const uTop = 0.36 + (rand() - 0.5) * 0.08;
        const uBot = 0.64 + (rand() - 0.5) * 0.08;
        const g = 0.062;
        blocks.push({ kind, hatch: "diagonal", points: [b(p0, p0), b(uTop - g, p0), b(uBot - g, 1 - p1), b(p0, 1 - p1)] });
        blocks.push({ kind, hatch: "horizontal", points: [b(uTop + g, p0), b(1 - p1, p0), b(1 - p1, 1 - p1), b(uBot + g, 1 - p1)] });
        roads.push({ kind: "lane", points: [b(uTop, p0 * 0.3), b(uBot, 1 - p1 * 0.3)], minZoom: 1.35 });
      } else if (split === "dh") {
        // Slanted east-west alley creating stepped hillside wedges!
        const vLeft = 0.62 + (rand() - 0.5) * 0.08;
        const vRight = 0.38 + (rand() - 0.5) * 0.08;
        const g = 0.062;
        blocks.push({ kind, hatch: "horizontal", points: [b(p0, p0), b(1 - p1, p0), b(1 - p1, vRight - g), b(p0, vLeft - g)] });
        blocks.push({ kind, hatch: "diagonal", points: [b(p0, vLeft + g), b(1 - p1, vRight + g), b(1 - p1, 1 - p1), b(p0, 1 - p1)] });
        roads.push({ kind: "lane", points: [b(p0 * 0.3, vLeft), b(1 - p1 * 0.3, vRight)], minZoom: 1.35 });
      } else if (split === "tri") {
        // Asymmetric 3-plot cluster with T-alley (classic medieval Daru tenement block)
        const uM = 0.54 + (rand() - 0.5) * 0.08;
        const vM = 0.50 + (rand() - 0.5) * 0.08;
        const g = 0.055;
        blocks.push({ kind, hatch: "diagonal", points: [b(p0, p0), b(uM - g, p0), b(uM - g, 1 - p1), b(p0, 1 - p1)] });
        blocks.push({ kind, hatch: "horizontal", points: [b(uM + g, p0), b(1 - p1, p0), b(1 - p1, vM - g), b(uM + g, vM - g)] });
        blocks.push({ kind, hatch: "diagonal", points: [b(uM + g, vM + g), b(1 - p1, vM + g), b(1 - p1, 1 - p1), b(uM + g, 1 - p1)] });
        roads.push({ kind: "lane", points: [b(uM, p0 * 0.3), b(uM, 1 - p1 * 0.3)], minZoom: 1.45 });
        roads.push({ kind: "lane", points: [b(uM, vM), b(1 - p1 * 0.3, vM)], minZoom: 1.5 });
      } else {
        const sh = shapes.get(key) || (isCivic ? "chamfer" : ["L", "U", "step", "chamfer", "L"][(c * 3 + r * 5) % 5]);
        blocks.push({ kind, hatch, points: historicParcel(tl, tr, br, bl, p0, p1, sh, c * 2 + r) });
      }
    }
  }

  return { blocks, roads };
}

// ---------------------------------------------------------------------------
// 1. LAND: LAKE AZUR SHORE, MEANDERING RIVERS, FOUR CURVED HILLSIDE TIERS
// ---------------------------------------------------------------------------
function buildLand() {
  // Mainland along the curved south shore of Lake Azur:
  // NW headland (Rake's Barrow) -> Brownrun Bay (Maiten mouth) -> Gadrobi Harbor
  // (Lowstone Pier, recessed Gadrobi careening slip & The Mole) -> Lakefront Quays
  // (recessed Lakefront harbor basin & stone piers) -> Eastern Cliffs under cartouche.
  const mainCoast = [
    [-40, 224], [30, 218], [94, 224], [136, 236],
    // Brownrun Bay indentation (TtH Ch. 3, 7, 9) — curves cleanly east so Rake's Barrow label never touches water
    [170, 256], [190, 282], [212, 294], [228, 282], [240, 260], [254, 238], [270, 228],
    // West Gadrobi fish wharf (low stone jetty)
    [286, 224], [286, 206], [300, 206], [302, 222],
    [328, 218],
    // Lowstone Pier (TtH Ch. 3)
    [346, 214], [344, 164], [360, 164], [364, 214],
    // Recessed Gadrobi Harbor careening basin connected directly to Lake Azur!
    [376, 212], [378, 232], [384, 236], [414, 234], [418, 228], [419, 208],
    [428, 208],
    // The Mole — curving L-shaped stone breakwater pier (OST Ch. 17, 19)
    [440, 206], [436, 160], [478, 150], [482, 163], [455, 171], [459, 206],
    // Lakefront Quays, merchant stone piers & recessed Lakefront harbor slip (GotM Ch. 7)
    [496, 204], [528, 202], [528, 176], [544, 176], [546, 202],
    [560, 200], [562, 220], [567, 224], [594, 224], [598, 220], [600, 200],
    [612, 200], [612, 174], [628, 174], [630, 200],
    [664, 200], [696, 202], [696, 176], [712, 176], [714, 202],
    [748, 206], [782, 208], [784, 184], [800, 184], [802, 210],
    [840, 214], [882, 220],
    // Eastern Lakefront headland & cliffs (clean Lake Azur water beneath NE cartouche!)
    [936, 230], [992, 240], [1054, 248], [1124, 254], [1198, 250], [1274, 242], [1352, 236], [1440, 232],
    [1440, 1000], [-40, 1000],
  ];

  // Organic rocky shoals/islets in Lake Azur: Mole's Reef (GotM Ch. 11) & Eastern Lake Shoal
  const molesReef = [
    [494, 138], [504, 130], [516, 124], [528, 129], [539, 128], [548, 136],
    [542, 144], [530, 142], [518, 148], [506, 145], [496, 143],
  ];
  const eastShoal = [
    [814, 165], [822, 157], [834, 152], [844, 158], [856, 156], [862, 164],
    [852, 171], [842, 167], [832, 174], [821, 171],
  ];
  const coast = [mainCoast, molesReef, eastShoal];

  // Recessed harbor basins are now carved directly into mainCoast -> zero floating swimming-pool lakes!
  const lakes = [];

  // Smooth meandering rivers (using smooth() since survey: true preserves exact polyline vertices!)
  const maitenRaw = [
    [154, 982], [168, 910], [162, 836], [178, 762], [174, 686],
    [188, 610], [198, 540], [198, 474], [206, 412], [214, 352], [212, 290],
  ];
  const maitenRiver = smooth(maitenRaw, 18, false).map(([x, y]) => pt(x, y));

  // Subterranean foundry outflow stream from Eldra Iron Mongers into Maiten River (TtH Ch. 3)
  const eldraStream = smooth([[276, 408], [252, 396], [230, 384], [210, 370]], 14, false).map(([x, y]) => pt(x, y));

  // Continuous Gadrobi Hills stream winding south-southwest off the lower edge (never stops mid-air!)
  const gadrobiBrook = smooth(
    [[1416, 546], [1356, 578], [1292, 608], [1232, 646], [1186, 696], [1166, 768], [1152, 846], [1132, 920], [1112, 984]],
    22,
    false,
  ).map(([x, y]) => pt(x, y));

  const rivers = [maitenRiver, eldraStream, gadrobiBrook];

  // Rolling hills: rich staggered Gadrobi Hills east, Western Barrow & Mines ridges, southern plain swells
  const hills = [
    // Gadrobi Hills (east of Darujhistan)
    [[1178, 278], [1226, 272], [1274, 280], [1326, 274], [1374, 288]],
    [[1168, 336], [1214, 342], [1262, 334], [1316, 344], [1368, 356]],
    [[1204, 434], [1254, 442], [1306, 434], [1362, 446]],
    [[1196, 498], [1248, 506], [1302, 496], [1358, 510]],
    [[1218, 566], [1272, 574], [1328, 564], [1374, 576]],
    [[1236, 636], [1292, 644], [1348, 634]],
    [[1296, 696], [1344, 704], [1378, 714]],
    [[1222, 816], [1278, 826], [1334, 814], [1374, 826]],
    [[1268, 886], [1322, 894], [1368, 884]],
    // Eastern cliff terrace beside Urs Gate
    [[1068, 278], [1114, 284], [1154, 276]],
    // Western coastal hills beyond Two-Ox Gate (Rake's Barrow hill & Eldra Mines ridge)
    [[38, 266], [84, 260], [126, 272]],
    [[34, 382], [80, 390], [124, 378]],
    [[34, 698], [84, 710], [128, 700]],
    [[38, 778], [92, 788], [136, 776]],
    [[44, 862], [96, 872], [136, 862]],
    // Southern Dwelling Plain subtle wind-scoured rises (replaces boxy desert tints!)
    [[244, 866], [302, 876], [358, 864]],
    [[518, 856], [566, 864], [602, 854]],
    [[694, 898], [758, 906], [818, 896]],
    [[968, 892], [1032, 902], [1088, 890]],
  ];

  // Organic multi-lobed city parks, estate gardens & western vineyards (ALL 9 strictly rectFill < 0.72!)
  const forests = [
    // 1. Despot's Park — organic asymmetric hillside crescent parkland around Majesty Hill (GotM Ch. 6)
    organicBiome([
      [870, 344], [898, 314], [932, 336], [972, 318], [992, 356], [964, 378],
      [984, 412], [944, 424], [918, 404], [882, 428], [866, 392], [896, 366],
    ], 3.4, 601, 12),
    // 2. Borthen Park — organic kidney-shaped wooded park near Estates Gate (TtH Ch. 1, 3)
    organicBiome([
      [726, 348], [748, 334], [776, 338], [786, 360], [770, 374], [782, 392],
      [756, 398], [734, 386], [740, 366],
    ], 2.8, 602, 10),
    // 3. Lady Simtal's deep forested rear garden cradling Finnest House (GotM Ch. 20, 22)
    organicBiome([
      [940, 560], [974, 540], [1006, 562], [1044, 550], [1068, 590], [1052, 624],
      [1054, 660], [1018, 672], [990, 646], [952, 666], [936, 622], [960, 594],
    ], 3.6, 603, 12),
    // 4. Baruk's Estate terraced garden & curved orchard groves
    organicBiome([
      [882, 250], [916, 236], [944, 266], [982, 246], [990, 282], [968, 314],
      [940, 286], [904, 312], [880, 286], [904, 268],
    ], 3.0, 604, 10),
    // 5. K'rul's Hill & D'Arle wooded copse (crescent slope grove)
    organicBiome([
      [978, 396], [1014, 384], [1052, 400], [1062, 434], [1036, 452],
      [1018, 422], [984, 444], [974, 420], [994, 412],
    ], 2.8, 605, 10),
    // 6. Western Vineyard Plantations beyond Maiten River (GotM Ch. 5)
    organicBiome([
      [26, 490], [64, 466], [94, 484], [116, 474], [122, 514], [104, 542],
      [112, 578], [76, 594], [52, 572], [28, 582], [22, 540], [42, 516],
    ], 3.8, 606, 12),
    // 7. Coastal grove south of Rake's Barrow
    organicBiome([
      [34, 420], [62, 400], [92, 412], [114, 406], [118, 438], [96, 462],
      [68, 452], [42, 466], [28, 444],
    ], 3.2, 607, 10),
    // 8. Nom Manor garden court (crescent courtyard grove)
    organicBiome([
      [820, 512], [852, 494], [888, 508], [892, 542], [866, 558],
      [854, 530], [820, 552], [818, 532], [838, 524],
    ], 2.6, 608, 9),
    // 9. Vidikas Estate garden court (indented L-garden grove)
    organicBiome([
      [826, 632], [862, 612], [902, 626], [906, 664], [876, 680],
      [862, 648], [824, 672], [822, 650], [846, 644],
    ], 2.8, 609, 9),
  ];

  // Organic multi-lobed Marsh District wetlands & Brownrun sewage flats (ALL 2 strictly rectFill < 0.72!)
  const marshes = [
    organicBiome([
      [262, 668], [298, 636], [336, 670], [398, 636], [456, 664], [466, 706],
      [438, 756], [394, 722], [352, 764], [308, 742], [318, 712], [268, 714],
    ], 4.2, 610, 12),
    organicBiome([
      [134, 272], [158, 260], [184, 278], [204, 294], [198, 332], [176, 338],
      [158, 314], [134, 320], [144, 296],
    ], 2.8, 611, 10),
  ];

  // Omit boxy deserts on survey: true (use organic ancient buried canal traces & hills on Dwelling Plain instead!)
  const deserts = [];

  // -------------------------------------------------------------------------
  // CURVILINEAR FOUR-TIER CITY BLOCKS & STREETS (ZERO STREETS THROUGH BLOCKS!)
  // -------------------------------------------------------------------------
  const blocks = [];
  const roads = [];
  const addRoad = (kind, points, name, minZoom) => {
    const r = { kind, points: points.map(([x, y]) => pt(x, y)) };
    if (name) r.name = name;
    if (minZoom) r.minZoom = minZoom;
    roads.push(r);
  };

  // Helper to construct a smooth curved (N+1) x (M+1) mesh between left & right boundary curves
  // and top & bottom profiles so blocks curve organically along the hillside amphitheater!
  function curvedMesh(leftCurve, rightCurve, colFracs, rowFracs, bowY = 0) {
    const mesh = [];
    for (let r = 0; r < rowFracs.length; r++) {
      const v = rowFracs[r];
      const L = evalCurve(leftCurve, v);
      const Rpt = evalCurve(rightCurve, v);
      const row = [];
      for (let c = 0; c < colFracs.length; c++) {
        const u = colFracs[c];
        const x = lerp(L[0], Rpt[0], u);
        // Gentle amphitheater arch upward in the middle
        const arch = Math.sin(u * Math.PI) * bowY * (1 - Math.abs(v - 0.5) * 0.6);
        const y = lerp(L[1], Rpt[1], u) + arch;
        row.push(pt(x, y));
      }
      mesh.push(row);
    }
    return mesh;
  }

  // --- TIER 1: GADROBI DISTRICT (NW & W) + MARSH DISTRICT (SW) ---
  // Left boundary hugs the curved Western Outer Wall; right boundary hugs the curved Gadrobi Wall!
  const t1Left = [[260, 242], [256, 358], [256, 480], [262, 608], [292, 720], [344, 756]];
  const t1Right = [[466, 232], [462, 348], [458, 466], [462, 594], [472, 756]];
  const t1Mesh = curvedMesh(
    t1Left,
    t1Right,
    [0, 0.34, 0.68, 1.0],
    [0, 0.12, 0.24, 0.37, 0.49, 0.62, 0.74, 0.87, 1.0],
    -5,
  );
  const t1 = buildCurvedQuarter(t1Mesh, {
    skip: new Set(["2,0", "1,4"]), // Open space for recessed Gadrobi harbor basin & Gadrobi Crossroads plaza!
    civic: new Map([
      ["0,2", "civic"], // Eldra Iron Mongers north wing
      ["0,3", "civic"], // Eldra Iron Mongers foundry yard
      ["1,2", "civic"], // Blue Ball Tavern tenement block
      ["1,5", "civic"], // Barathol's Forge / Whitesmiths' block
    ]),
    subdivide: new Map([
      ["0,0", "dv"],
      ["1,1", "tri"],
      ["2,1", "dh"],
      ["2,2", "h"],
      ["2,3", "dv"],
      ["0,4", "dh"],
      ["0,5", "tri"],
      ["2,5", "dv"],
    ]),
    shapes: new Map([
      ["1,0", "L"],
      ["0,1", "U"],
      ["2,4", "chamfer"],
      ["0,6", "L"],
      ["1,6", "step"],
      ["2,6", "L"],
      ["0,7", "chamfer"],
      ["1,7", "L"],
      ["2,7", "step"],
    ]),
    avenueRows: new Set([1, 2, 4, 5, 6]), // The Five Trade Streets climbing east!
    avenueCols: new Set([1]),
    skipCols: new Set([0, 3]), // Outer Wall & Gadrobi Wall bound edges cleanly
    skipRows: new Set([0, 7, 8]), // Row 7 carries the blue Marsh Canal cleanly between Marsh blocks!
    pad: 0.11,
  });
  blocks.push(...t1.blocks);
  roads.push(...t1.roads);

  // --- CANALS (Marsh District drainage canals running cleanly BETWEEN the curved Marsh blocks!) ---
  addRoad("canal", [t1Mesh[7][0], t1Mesh[7][1], t1Mesh[7][2], t1Mesh[7][3]], "Marsh Canal", 1.0);
  addRoad("canal", [t1Mesh[8][0], t1Mesh[8][1], t1Mesh[8][2], t1Mesh[8][3]], "South Marsh Ditch", 1.0);
  addRoad("canal", [t1Mesh[6][1], t1Mesh[7][1], t1Mesh[8][1]], "Marsh Cross-Canal", 1.0);
  addRoad("canal", [t1Mesh[6][2], t1Mesh[7][2], t1Mesh[8][2]], "East Marsh Ditch", 1.0);

  // --- TIER 2: LAKEFRONT DISTRICT (North-Central, between Gadrobi Wall & Third Tier Wall, north of Second Tier Wall) ---
  const t2Left = [[478, 228], [474, 320], [472, 422]];
  const t2Right = [[806, 228], [794, 316], [788, 396]];
  const t2Mesh = curvedMesh(
    t2Left,
    t2Right,
    [0, 0.22, 0.45, 0.68, 0.86, 1.0],
    [0, 0.28, 0.58, 0.86, 1.0],
    -7,
  );
  const t2 = buildCurvedQuarter(t2Mesh, {
    skip: new Set(["1,0", "3,2", "4,2", "3,3", "4,3", "0,3", "1,3", "2,3"]), // Recessed Lakefront basin, Borthen Park, and Salt Walk esplanade!
    civic: new Map([
      ["3,1", "civic"], // Spice Quarter hall
    ]),
    subdivide: new Map([
      ["0,0", "dv"],
      ["2,0", "tri"],
      ["4,0", "dh"],
      ["0,1", "v"],
      ["2,1", "dh"],
      ["1,2", "dv"],
    ]),
    shapes: new Map([
      ["3,0", "L"],
      ["1,1", "U"],
      ["4,1", "L"],
      ["0,2", "step"],
      ["2,2", "chamfer"],
    ]),
    avenueRows: new Set([0, 3]), // Lakefront Street & Salt Walk!
    avenueCols: new Set([2]), // Great Avenue descending to Lakefront Quays
    skipCols: new Set([0, 5]),
    skipRows: new Set([4]),
    pad: 0.11,
  });
  blocks.push(...t2.blocks);
  roads.push(...t2.roads);

  // Quip's Bar leaning sandstone structure right against Second Tier Wall (GotM Ch. 11, TtH Ch. 3)
  blocks.push({ kind: "civic", hatch: "cross", points: [[546, 404], [580, 402], [580, 420], [546, 422]] });

  // --- TIER 3: DARU DISTRICT (Central & South-Central, between Second Tier Wall & Third Tier Wall) ---
  const t3Left = [[476, 444], [476, 548], [482, 654], [492, 762]];
  const t3Right = [[788, 418], [790, 526], [796, 636], [804, 750]];
  const t3Mesh = curvedMesh(
    t3Left,
    t3Right,
    [0, 0.24, 0.49, 0.74, 1.0],
    [0, 0.20, 0.40, 0.60, 0.80, 1.0],
    -7,
  );
  const t3 = buildCurvedQuarter(t3Mesh, {
    skip: new Set(["3,2"]), // Carved open for The Round octagonal plaza!
    civic: new Map([
      ["0,1", "civic"], // Temple of Shadow
      ["1,1", "civic"], // Phoenix Inn block
      ["0,3", "civic"], // Temple of Burn
      ["1,3", "civic"], // Daru High Market square
    ]),
    subdivide: new Map([
      ["2,0", "dv"],
      ["3,0", "dh"],
      ["2,1", "tri"],
      ["3,1", "h"],
      ["2,2", "dh"],
      ["2,3", "dv"],
      ["0,4", "v"],
      ["1,4", "tri"],
      ["2,4", "dh"],
    ]),
    shapes: new Map([
      ["0,0", "L"],
      ["1,0", "U"],
      ["0,2", "step"],
      ["1,2", "L"],
      ["3,3", "U"],
      ["3,4", "L"],
    ]),
    avenueRows: new Set([0, 2, 3]), // Front Street, Morul's Street of Jewels, Fifth Trade Street!
    avenueCols: new Set([1, 3]), // Great Avenue & Purse Street / Third Tier approach!
    skipCols: new Set([0, 4]),
    skipRows: new Set([5]),
    pad: 0.11,
  });
  blocks.push(...t3.blocks);
  roads.push(...t3.roads);

  // The Round — octagonal commercial plaza in eastern Daru District off Third Tier Road (GotM Ch. 7)
  blocks.push({ kind: "civic", hatch: "cross", points: polyAt(744, 608, 25, 23, 8, 22.5) });

  // --- TIER 4: HIGHER ESTATES / ESTATE DISTRICT (East High Escarpment — Grand Aristocratic Precincts) ---
  // Organic hill-terraced compounds (L-shaped manor wings & courtyard villas) between curved estate boulevards!
  const estateBlocks = [
    // NW Estates (L-shaped manor) & Baruk's Estate
    { kind: "district", hatch: "diagonal", points: [[828, 240], [882, 244], [880, 270], [852, 268], [850, 290], [824, 288]] },
    { kind: "civic", hatch: "cross", points: [[904, 260], [964, 264], [964, 298], [938, 298], [938, 286], [922, 286], [922, 296], [904, 296]] }, // Baruk's Estate U-manor
    { kind: "district", hatch: "horizontal", points: [[982, 268], [1034, 284], [1042, 326], [1006, 322], [1002, 302], [984, 300]] },
    { kind: "district", hatch: "horizontal", points: [[818, 304], [872, 308], [868, 354], [838, 354], [838, 334], [814, 334]] },
    // Majesty Hall octagonal citadel block on Majesty Hill (centered inside Despot's Park)
    { kind: "civic", hatch: "cross", points: polyAt(928, 372, 30, 24, 8, 22.5) },
    // D'Arle Estate third from summit of Old K'rul's Avenue (GotM Ch. 5)
    { kind: "civic", hatch: "cross", points: [[988, 396], [1040, 404], [1038, 434], [1014, 432], [1014, 418], [986, 416]] },
    // K'rul's Belfry / Temple / Bar atop K'rul's Hill near Worry Gate
    { kind: "civic", hatch: "cross", points: polyAt(1030, 472, 22, 20, 8, 0) },
    // High Gallows Hill & High Markets of the Estates District
    { kind: "civic", hatch: "cross", points: [[834, 444], [888, 444], [888, 480], [834, 482]] },
    { kind: "district", hatch: "diagonal", points: [[904, 438], [966, 442], [966, 476], [940, 476], [940, 460], [922, 460], [922, 476], [904, 476]] },
    // Nom Manor (Varada House) & Orr Estate
    { kind: "civic", hatch: "cross", points: [[832, 512], [878, 510], [880, 546], [854, 546], [854, 532], [832, 534]] },
    { kind: "district", hatch: "horizontal", points: [[980, 504], [1044, 508], [1042, 544], [1012, 542], [1012, 526], [978, 524]] },
    // Lady Simtal's Estate (L-wing mansion west of its deep forested rear garden!)
    { kind: "civic", hatch: "cross", points: [[892, 540], [938, 542], [938, 586], [912, 586], [912, 568], [892, 568]] },
    // Finnest House (Azath) inside Simtal's wooded rear garden
    { kind: "civic", hatch: "cross", points: polyAt(992, 616, 20, 18, 6, 30) },
    // Vidikas Estate & southern Old Estate District
    { kind: "civic", hatch: "cross", points: [[838, 630], [892, 628], [894, 668], [866, 668], [866, 652], [838, 654]] },
    { kind: "district", hatch: "diagonal", points: [[828, 686], [892, 686], [894, 730], [858, 732], [856, 712], [830, 714]] },
    { kind: "district", hatch: "horizontal", points: [[906, 676], [956, 676], [954, 720], [928, 722], [928, 704], [906, 706]] },
    // Hinter's Tower ruined compound on Hinter's Tower Hill
    { kind: "civic", hatch: "cross", points: polyAt(994, 692, 18, 18, 8, 22.5) },
  ];
  blocks.push(...estateBlocks);

  // --- EXTRAMURAL SHANTIES & PAUPER PITS (organic skewed clusters cleanly outside roads!) ---
  blocks.push(
    // Maiten Shanty Town west of Two-Ox Gate (skewed timber shanty clusters hugging Maiten Road)
    { kind: "district", hatch: "horizontal", points: [[124, 494], [164, 486], [168, 514], [144, 518], [142, 506], [126, 510]] },
    { kind: "district", hatch: "diagonal", points: [[138, 568], [174, 560], [178, 590], [142, 598]] },
    { kind: "district", hatch: "horizontal", points: [[202, 534], [236, 528], [238, 558], [218, 562], [216, 550], [202, 552]] },
    { kind: "district", hatch: "diagonal", points: [[144, 610], [176, 604], [180, 634], [146, 638]] },
    // Worrytown & South Worrytown outside Worry Gate (organic L- and skewed shanties)
    { kind: "district", hatch: "horizontal", points: [[1112, 434], [1166, 430], [1168, 458], [1142, 460], [1142, 448], [1114, 452]] },
    { kind: "district", hatch: "diagonal", points: [[1158, 488], [1206, 480], [1208, 512], [1162, 518]] },
    { kind: "district", hatch: "horizontal", points: [[1098, 516], [1136, 518], [1132, 554], [1112, 552], [1114, 536], [1096, 534]] },
    { kind: "district", hatch: "diagonal", points: [[1090, 582], [1132, 588], [1126, 624], [1086, 618]] },
    { kind: "district", hatch: "horizontal", points: [[1156, 586], [1194, 594], [1188, 628], [1152, 620]] },
    // Pauper Pits outside the southern walls between Marsh Gate and Cutter Road Gate (TtH Ch. 15)
    { kind: "cemetery", hatch: "cross", points: [[428, 798], [472, 794], [514, 800], [510, 830], [468, 834], [426, 828]] },
  );

  // -------------------------------------------------------------------------
  // FORTIFIED WALLS, ESCARPMENT TIER WALLS, ESTATE AVENUES, CANALS & HIGHWAYS
  // -------------------------------------------------------------------------

  // --- OUTER CITY WALL CIRCUIT (continuous curved amphitheater fortress; all 7 outer gates tightly bastioned!) ---
  addRoad("wall", [[254, 232], [246, 354], [244, 492]], "Western Outer Wall", 1.0);
  addRoad("wall", [[244, 518], [250, 634], [286, 738], [340, 764]], "Marsh Outer Wall", 1.0);
  addRoad("wall", [[368, 770], [482, 774], [584, 774]], "South Outer Wall", 1.0);
  addRoad("wall", [[612, 774], [702, 770], [758, 763]], "Cutter Outer Wall", 1.0);
  addRoad("wall", [[778, 761], [872, 748], [934, 739]], "Raven Outer Wall", 1.0);
  // East Estate Wall wraps cleanly OUTSIDE both Simtal/Finnest Garden AND Hinter's Tower!
  addRoad("wall", [[954, 737], [1032, 718], [1066, 646], [1080, 558], [1086, 488]], "East Estate Wall", 1.0);
  addRoad("wall", [[1086, 464], [1076, 376], [1054, 308], [1032, 281]], "K’rul Outer Wall", 1.0);
  addRoad("wall", [[1016, 267], [954, 240], [882, 220]], "North Cliff Wall", 1.0);

  // --- FIRST TIER / GADROBI WALL (curved broken historic wall pierced by Five Trade Streets) ---
  addRoad("wall", [[470, 214], [468, 272]], "Gadrobi Wall", 1.1);
  addRoad("wall", [[467, 294], [465, 344]], "Gadrobi Wall", 1.1);
  addRoad("wall", [[464, 366], [462, 412]], "Gadrobi Wall", 1.1);
  addRoad("wall", [[462, 476], [464, 528]], "Gadrobi Wall", 1.1);
  addRoad("wall", [[465, 556], [468, 632]], "Gadrobi Wall", 1.1);
  addRoad("wall", [[470, 662], [476, 756]], "Gadrobi Wall", 1.1);

  // --- SECOND TIER WALL (graceful curving terrace wall separating Lakefront from Daru!) ---
  addRoad("wall", [[472, 434], [540, 428]], "Second Tier Wall", 1.0);
  addRoad("wall", [[560, 426], [622, 420]], "Second Tier Wall", 1.0);
  addRoad("wall", [[642, 418], [706, 410]], "Second Tier Wall", 1.0);
  addRoad("wall", [[726, 408], [788, 398]], "Second Tier Wall", 1.0);

  // --- THIRD TIER WALL (grand curved escarpment wall guarding Higher Estates!) ---
  addRoad("wall", [[814, 218], [804, 314]], "Third Tier Wall", 1.0);
  addRoad("wall", [[802, 336], [798, 362]], "Third Tier Wall", 1.0);
  addRoad("wall", [[798, 390], [800, 472]], "Third Tier Wall", 1.0);
  addRoad("wall", [[800, 504], [802, 554]], "Third Tier Wall", 1.0);
  addRoad("wall", [[804, 586], [806, 638]], "Third Tier Wall", 1.0);
  addRoad("wall", [[808, 670], [812, 754]], "Third Tier Wall", 1.0);

  // --- HIGHER ESTATES AVENUES & STREETS (routed cleanly BETWEEN every estate block!) ---
  addRoad("avenue", [[798, 376], [858, 376], [886, 374]], "Old King’s Walk West", 1.0);
  addRoad("avenue", [[964, 374], [1024, 378], [1072, 384]], "Old King’s Walk East", 1.0);
  // Ring boulevard encircling Despot's Park & Majesty Hill
  addRoad("avenue", [[872, 326], [928, 314], [982, 326], [992, 374], [978, 424], [928, 432], [876, 422], [866, 376]], "Majesty Ring Walk", 1.0);
  // View Street climbing N-S along Tier 4 between estates
  addRoad("avenue", [[896, 236], [896, 314]], "View Street North", 1.0);
  addRoad("avenue", [[896, 432], [896, 496], [886, 560], [898, 624], [900, 738]], "View Street South", 1.0);
  // Old K'rul's Avenue connecting Majesty Ring -> D'Arle -> K'rul's Belfry -> Worry Gate
  addRoad("avenue", [[978, 424], [1006, 444], [1030, 450]], "Old K’rul’s Avenue", 1.0);
  addRoad("avenue", [[1052, 472], [1086, 476]], "Worry Gate Ramp", 1.0);
  // Osserc Narrow & Traitor's Track climbing through Clove Gate past High Gallows Hill
  addRoad("avenue", [[790, 494], [834, 494], [896, 496], [972, 494], [1012, 488]], "Osserc Narrow · Traitor’s Track", 1.0);
  // Charms of Anise Street winding cleanly along actual street corridors from Despot's Barbican through Spice Quarter to Lakefront Quays!
  addRoad("avenue", [[858, 376], [798, 376], [786, 342], [752, 332], [692, 330], [696, 272], [622, 270], [620, 210]], "Charms of Anise Street", 1.0);
  // Third Tier Road skirting inside Third Tier Wall & linking The Round to Sickle/Osserc Gates
  addRoad("avenue", [[792, 224], [786, 342], [784, 488], [790, 612], [798, 744]], "Third Tier Road", 1.0);
  // Estate cross-streets strictly in the gaps between blocks
  addRoad("street", [[808, 300], [896, 304], [976, 312], [1048, 336]], "Baruk Lane", 1.0);
  addRoad("street", [[804, 434], [896, 432], [978, 434], [1052, 442]], "Gallows Terrace", 1.0);
  addRoad("street", [[804, 562], [886, 560]], "Simtal Approach", 1.0);
  addRoad("street", [[806, 616], [898, 616], [944, 616]], "Vidikas Cross", 1.0);
  addRoad("street", [[810, 678], [900, 678], [968, 676], [982, 682]], "Hinter’s Walk", 1.0);
  addRoad("street", [[818, 738], [900, 738], [944, 738]], "South Estate Way", 1.1);
  addRoad("street", [[818, 232], [818, 376], [818, 494], [822, 616], [824, 738]], "Inner Escarpment Way", 1.0);
  addRoad("street", [[974, 248], [976, 316]], "North Estate Lane", 1.2);
  addRoad("street", [[972, 494], [970, 554]], "Orr Terrace", 1.2);
  addRoad("street", [[1050, 326], [1060, 444], [1062, 554], [1036, 672], [1012, 692]], "East Wall Perimeter", 1.1);
  // Sand-strewn garden paths inside Despot's Park & Simtal/Finnest garden (GotM Ch. 6, 22)
  addRoad("lane", [[882, 356], [904, 344], [948, 344], [972, 358]], "Acacia Walk North", 1.4);
  addRoad("lane", [[884, 392], [912, 404], [948, 402], [970, 390]], "Acacia Walk South", 1.4);
  addRoad("lane", [[938, 574], [964, 594], [976, 608]], "Simtal Garden Path", 1.4);
  addRoad("lane", [[1012, 616], [1046, 618]], "Finnest Back Gate Path", 1.5);

  // Connecting arteries across the Tier Walls (cleanly through gate openings!)
  addRoad("avenue", [[462, 282], [478, 282]], "Trade Gate I", 1.0);
  addRoad("avenue", [[460, 354], [476, 354]], "Trade Gate II", 1.0);
  addRoad("avenue", [[458, 456], [476, 456]], "Trade Gate III", 1.0);
  addRoad("avenue", [[462, 542], [478, 542]], "Trade Gate IV", 1.0);
  addRoad("avenue", [[468, 646], [484, 646]], "Trade Gate V", 1.0);
  addRoad("avenue", [[550, 420], [552, 442]], "Second Tier West Gate", 1.0);
  addRoad("avenue", [[632, 412], [634, 438]], "Great Avenue Gate", 1.0);
  addRoad("avenue", [[716, 404], [718, 430]], "Second Tier East Gate", 1.0);
  addRoad("avenue", [[786, 376], [818, 376]], "Estates Gate Passage", 1.0);
  addRoad("avenue", [[786, 492], [818, 494]], "Clove Gate Passage", 1.0);
  addRoad("avenue", [[788, 566], [820, 566]], "Sickle Gate Passage", 1.0);
  addRoad("avenue", [[792, 654], [822, 654]], "Osserc’s Gate Passage", 1.0);
  // Radial connectors around The Round octagonal plaza
  addRoad("street", [[718, 608], [696, 608]], "Round West", 1.1);
  addRoad("street", [[768, 608], [790, 610]], "Round East", 1.1);
  addRoad("street", [[744, 584], [744, 566]], "Round North", 1.1);
  addRoad("street", [[744, 632], [746, 658]], "Round South", 1.1);

  // --- ANCIENT BURIED TYRANNY-ERA CANALS ON THE DWELLING PLAIN (OST Ch. 12, 18) ---
  addRoad("track", [[174, 832], [286, 842], [386, 848], [496, 846]], "Ancient Irrigation Cut", 1.4);
  addRoad("track", [[206, 902], [312, 910], [418, 916]], "Buried Plain Channel", 1.5);
  addRoad("track", [[678, 842], [796, 850], [912, 846], [1028, 856]], "Dry Plain Channel", 1.4);
  addRoad("track", [[842, 896], [954, 906], [1062, 898]], "Old Tyrant Ditch", 1.5);

  // --- EXTRAMURAL APPROACH HIGHWAYS & ROADS ---
  // West Road through Two-Ox Gate -> Maiten Bridge -> Eldra Iron Mines & vineyards
  addRoad("highway", [[254, 505], [192, 514], [156, 542], [118, 588], [74, 654], [22, 718], [-20, 756]], "Eldra Mines Road", 1.0);
  // Barrow Road north from Maiten Bridge along west shore of Brownrun Bay to Anomander Rake's Barrow
  addRoad("road", [[192, 514], [162, 464], [134, 404], [102, 336], [72, 266]], "Barrow Coastal Track", 1.0);
  // West highway past vineyards toward Dhavran / Pale
  addRoad("road", [[156, 542], [108, 526], [48, 508], [-20, 496]], "Western Vineyard Road", 1.1);
  // South Road from Marsh Gate
  addRoad("highway", [[354, 768], [374, 834], [414, 898], [448, 976]], "South Road", 1.0);
  // Cutter Lake Road from Cutter Road Gate across Dwelling Plain
  addRoad("highway", [[598, 774], [612, 828], [626, 876], [642, 976]], "Cutter Lake Road", 1.0);
  // Link between South Road and Cutter Lake Road past Pauper Pits
  addRoad("road", [[374, 834], [492, 854], [612, 828]], "Pauper Pits Track", 1.2);
  // Raven Road & Foss Road
  addRoad("road", [[768, 764], [798, 822], [828, 868], [866, 976]], "Raven Road", 1.0);
  addRoad("road", [[944, 738], [988, 816], [1036, 888], [1082, 976]], "Foss Road", 1.0);
  // Jatem's / Jammit's Worry Road east from Worry Gate through Worrytown into Gadrobi Hills
  addRoad("highway", [[1086, 476], [1154, 476], [1228, 456], [1306, 444], [1420, 428]], "Jatem’s Worry Road", 1.0);
  // Branch north to Jaghut Barrow in Gadrobi Hills
  addRoad("track", [[1228, 456], [1258, 426], [1288, 396], [1328, 366]], "Jaghut Barrow Trail", 1.0);
  // Branch south through South Worrytown to Four-Torch Crossroads
  addRoad("highway", [[1154, 476], [1142, 548], [1142, 616], [1188, 678], [1258, 728], [1348, 786], [1420, 828]], "Gadrobi South Track", 1.0);
  // Crossroads trader road from Dwelling Plain to Four-Torch Crossroads (Kallor's approach)
  addRoad("road", [[828, 868], [988, 816], [1124, 774], [1258, 728], [1342, 686], [1420, 654]], "Cinnamon Wastes Track", 1.0);
  // Cliff path from Urs Gate east overlooking Lake Azur
  addRoad("track", [[1024, 274], [1084, 272], [1148, 276]], "Cliffside Track", 1.3);

  // --- LAKE AZUR SHIPPING & FERRY LANES ---
  addRoad("sealane", [[148, 42], [244, 96], [354, 164]], "North Lake Route", 1.0);
  addRoad("sealane", [[494, 34], [556, 114], [620, 174]], "Callows & Pale Lane", 1.0);
  addRoad("sealane", [[882, 34], [812, 118], [704, 176]], "Eastern Lake Lane", 1.0);
  addRoad("sealane", [[360, 164], [424, 138], [506, 150], [612, 170]], "Harbor Ferry Track", 1.1);

  return { coast, lakes, rivers, ridges: [], hills, forests, deserts, marshes, roads, blocks };
}

// ---------------------------------------------------------------------------
// 2. STYLE-NATIVE ARCHITECTURAL ENGRAVINGS (geography.structures & lines)
// Uses "metal", "roof", "interior", and "glass" kinds whose renderer rules
// automatically drop custom tint in Ink & Dark styles -> 100% pure monochrome
// copperplate in Ink mode AND rich archival + blue-gas accents in Parchment!
// ---------------------------------------------------------------------------
function buildScene() {
  const parts = [];

  // Hand-engraved Lake Azur wooden sailing bark (warm wood/cream in Parchment; pure B&W in Ink!)
  function sailingBark(x, y, s = 1, flip = false) {
    const dir = flip ? -1 : 1;
    const hull = [
      pt(x - 13 * s * dir, y),
      pt(x - 8 * s * dir, y + 4.5 * s),
      pt(x + 9 * s * dir, y + 4.5 * s),
      pt(x + 15 * s * dir, y - 1 * s),
      pt(x + 8 * s * dir, y + 0.6 * s),
      pt(x - 9 * s * dir, y + 0.6 * s),
    ];
    const sail = [
      pt(x - 1 * s * dir, y - 15 * s),
      pt(x + 10 * s * dir, y - 5 * s),
      pt(x + 6 * s * dir, y - 1 * s),
      pt(x - 6 * s * dir, y - 2 * s),
    ];
    const mast = [pt(x - 1 * s * dir, y + 0.5 * s), pt(x - 1 * s * dir, y - 16.5 * s)];
    const wake = [pt(x - 18 * s * dir, y + 5.5 * s), pt(x + 17 * s * dir, y + 5.5 * s)];
    return group(
      shape(hull, "roof", "#6c4e36", "none"),
      shape(sail, "interior", undefined, "none"),
      line(mast, 0.9, "wall"),
      line(wake, 0.45, "guide"),
    );
  }

  parts.push(
    sailingBark(268, 126, 0.92, false),
    sailingBark(746, 112, 0.96, true),
    sailingBark(924, 146, 0.85, false),
  );

  // Subtle Darujhistan Blue-Gas Lantern Braziers ("The City of Blue Fire", GotM Ch. 5, 11)
  // Soft sapphire glow in Parchment via kind:"glass", pure monochrome diamond in Ink!
  for (const [lx, ly] of [
    [592, 536], [620, 198], [388, 476], [858, 376], [928, 372],
    [1030, 472], [744, 608], [604, 662], [562, 412], [915, 562],
  ]) {
    parts.push(shape(polyAt(lx, ly, 7.2, 7.2, 8, 22.5), "glass", "#4ea8d8", "none"));
  }

  // Majesty Hall & Great Hall — octagonal domed council citadel atop Majesty Hill
  parts.push(
    shape(polyAt(928, 372, 24, 19, 8, 22.5), "metal", "#cab796", "cross"),
    shape(polyAt(928, 372, 12, 9.5, 8, 22.5), "roof", "#7d6852", "none"),
    // Great Hall wing east of Majesty Hall rotunda (OST Ch. 9, 19)
    shape([[946, 362], [966, 364], [966, 380], [946, 382]], "metal", "#bda885", "horizontal"),
    // Excavation trench arc around Majesty Hill (OST Ch. 9)
    line(arc(928, 372, 34, 28, -40, 140, 12), 0.85, "guide", 1.4),
  );

  // Despot's Barbican — twin-tower rough-hewn stone arch (GotM Ch. 6, OST Ch. 2-3)
  parts.push(
    shape(box(851, 367, 6, 7), "roof", "#8d7962", "none"),
    shape(box(860, 367, 6, 7), "roof", "#8d7962", "none"),
    shape(box(851, 378, 6, 7), "roof", "#8d7962", "none"),
    shape(box(860, 378, 6, 7), "roof", "#8d7962", "none"),
    line([[854, 371], [863, 371]], 1.2, "wall"),
    line([[854, 381], [863, 381]], 1.2, "wall"),
  );

  // Crisp stair-tread escarpment ramps ascending Third Tier Wall & High Gallows Hill (53 Winding Steps!)
  parts.push(
    line([[786, 376], [818, 376]], 1.0, "stair"), // Estates Gate ramp
    line([[786, 492], [818, 494]], 1.0, "stair"), // Clove Gate / Osserc Narrow ramp
    line([[788, 566], [820, 566]], 1.0, "stair"), // Sickle Gate ramp
    line([[792, 654], [822, 654]], 1.0, "stair"), // Osserc's Gate ramp
    line([[844, 464], [878, 464]], 0.9, "stair"), // High Gallows 53 Winding Steps
    line([[550, 420], [552, 442]], 0.9, "stair"), // Second Tier West ramp
    line([[632, 412], [634, 438]], 0.9, "stair"), // Great Avenue ramp
  );

  // K'rul's Belfry / Bar — square green-bronze tower inside circular dolmen court (GotM Ch. 5, 17, 22)
  parts.push(
    line(ring(1030, 472, 17, 15, 16), 0.75, "wall"),
    shape(box(1022, 464, 16, 16), "roof", "#5c7a66", "diagonal"),
    shape(box(1026, 468, 8, 8), "interior", undefined, "none"),
  );

  // Finnest House (Azath) — stone manor encircled by Azath root-rings in Simtal's wooded garden
  parts.push(
    line(ring(992, 616, 17, 15, 14), 0.7, "guide"),
    shape(polyAt(992, 616, 11, 10, 6, 30), "metal", "#928475", "cross"),
    line([[982, 608], [974, 600]], 0.6, "guide"),
    line([[1002, 608], [1010, 600]], 0.6, "guide"),
    line([[982, 624], [974, 632]], 0.6, "guide"),
    line([[1002, 624], [1010, 632]], 0.6, "guide"),
  );

  // Hinter's Tower — broken circular sorcerer's ruin
  parts.push(
    shape(polyAt(994, 692, 10, 10, 10, 0), "metal", "#9e8e78", "diagonal"),
    line(arc(994, 692, 14, 14, 25, 290, 10), 0.85, "wall"),
  );

  // Great Barrow of Anomander Rake — ringed capstone tumulus overlooking Lake Azur
  parts.push(
    shape(polyAt(94, 344, 18, 15, 14, 0), "metal", "#beb094", "horizontal"),
    line(ring(94, 344, 22, 18, 16), 0.85, "wall"),
    shape(box(88, 340, 12, 8), "roof", "#7d7265", "none"),
    line([[94, 359], [94, 368]], 1.0, "wall"),
  );

  // Jaghut Barrow (Raest's Barrow in eastern Gadrobi Hills) — ancient mound + standing stone
  parts.push(
    shape(polyAt(1288, 396, 16, 13, 12, 0), "metal", "#baa88b", "diagonal"),
    line(ring(1288, 396, 20, 16, 14), 0.75, "guide"),
    shape([[1285, 391], [1291, 391], [1290, 400], [1286, 400]], "roof", "#6f6356", "none"),
  );

  // Four-Torch Crossroads (TtH Ch. 22-23) — four torch posts framing Spinnock vs Kallor's stand
  for (const [dx, dy] of [[-12, -10], [12, -10], [12, 10], [-12, 10]]) {
    parts.push(shape(polyAt(1258 + dx, 728 + dy, 3.0, 3.0, 4, 45), "roof", "#b25e2e", "none"));
  }
  parts.push(line([[1246, 718], [1270, 718], [1270, 738], [1246, 738], [1246, 718]], 0.55, "guide"));

  // All 7 Outer Gatehouse Bastions (Two-Ox, Worry, Cutter Road, Marsh, Raven, Foss, Urs) + Shore Corner Bastions!
  for (const [gx, gy, mode] of [
    [244, 505, "v"],   // Two-Ox Gate
    [1086, 476, "v"],  // Worry Gate
    [598, 774, "h"],   // Cutter Road Gate
    [354, 768, "h"],   // Marsh Gate
    [768, 762, "h"],   // Raven Gate
    [944, 738, "h"],   // Foss Gate
    [1024, 274, "d"],  // Urs Gate (angled NE cliff gate)
  ]) {
    if (mode === "v") {
      parts.push(
        shape(box(gx - 5, gy - 14, 10, 6), "roof", "#8d7962", "none"),
        shape(box(gx - 5, gy + 8, 10, 6), "roof", "#8d7962", "none"),
      );
    } else if (mode === "h") {
      parts.push(
        shape(box(gx - 13, gy - 5, 6, 10), "roof", "#8d7962", "none"),
        shape(box(gx + 7, gy - 5, 6, 10), "roof", "#8d7962", "none"),
      );
    } else {
      parts.push(
        shape(box(gx - 12, gy - 11, 7, 7), "roof", "#8d7962", "none"),
        shape(box(gx + 5, gy + 4, 7, 7), "roof", "#8d7962", "none"),
      );
    }
  }
  // Lakeside wall anchor bastions at NW & NE shore terminations
  parts.push(
    shape(polyAt(254, 232, 4.5, 4.5, 6, 30), "roof", "#8d7962", "none"),
    shape(polyAt(882, 220, 4.5, 4.5, 6, 30), "roof", "#8d7962", "none"),
  );

  // Dressed ashlar masonry pier heads on The Mole, Lowstone Pier & recessed harbor slip headwalls
  parts.push(
    shape([[440, 161], [477, 152], [479, 161], [451, 168]], "metal", "#b9a78e", "brick"),
    shape(box(346, 165, 13, 10), "metal", "#b9a78e", "brick"),
    // Dressed masonry coping framing the two recessed harbor basins (readable in both Parchment & Ink!)
    line([[376, 212], [378, 232], [384, 236], [414, 234], [418, 228], [419, 208]], 1.3, "wall"),
    line([[560, 200], [562, 220], [567, 224], [594, 224], [598, 220], [600, 200]], 1.3, "wall"),
  );

  // Maiten River Bridge outside Two-Ox Gate (GotM Ch. 5) & two stone bridges over Gadrobi Brook
  parts.push(
    shape([[184, 509], [208, 509], [208, 519], [184, 519]], "metal", "#bda98b", "none"),
    line([[184, 509], [208, 509]], 1.1, "wall"),
    line([[184, 519], [208, 519]], 1.1, "wall"),
    // Gadrobi Brook stone track crossings
    shape([[1192, 674], [1208, 684], [1204, 691], [1188, 681]], "metal", "#bda98b", "none"),
    shape([[1158, 756], [1174, 751], [1177, 759], [1161, 764]], "metal", "#bda98b", "none"),
  );

  return group(...parts);
}

// ---------------------------------------------------------------------------
// 3. PLACES: SETTLEMENTS, DETAILS, TITLES, REGIONS, CONTAINMENT
// Every settlement is visited by >= 1 route! Zero duplicate names!
// ---------------------------------------------------------------------------
function buildPlaces() {
  const settlements = {
    // --- Tier 4: Higher Estates (East High Escarpment) ---
    "Majesty Hill": { at: [928, 372], offset: [0, -24], major: true, kind: "capital" },
    "Baruk’s Estate": { at: [934, 280], offset: [0, 32], major: true, kind: "fortress" },
    "Despot’s Barbican": { at: [858, 376], offset: [0, 24], kind: "fortress" },
    "D’Arle Estate": { at: [1012, 414], offset: [0, -20], minZoom: 1.2, kind: "landmark" },
    "K’rul’s Belfry": { at: [1030, 472], offset: [-14, -18], major: true, kind: "temple" },
    "High Gallows Hill": { at: [862, 464], offset: [12, 4], minZoom: 1.5, kind: "landmark" },
    "Nom Manor": { at: [856, 528], offset: [0, -24], minZoom: 1.2, kind: "fortress" },
    "Simtal Estate": { at: [915, 562], offset: [12, -12], major: true, kind: "fortress" },
    "Finnest House": { at: [992, 616], offset: [0, -24], major: true, kind: "temple" },
    "Vidikas Estate": { at: [866, 648], offset: [0, 28], kind: "landmark" },
    "Hinter’s Tower": { at: [994, 692], offset: [-18, 12], kind: "ruin" },
    "Worry Gate": { at: [1086, 476], offset: [0, 24], kind: "fortress" },

    // --- Tier 3: Daru District (Central & South-Central) ---
    "Phoenix Inn": { at: [592, 536], offset: [12, -12], major: true, kind: "landmark" },
    "Temple of Shadow": { at: [516, 532], offset: [0, -26], kind: "temple" },
    "Temple of Burn": { at: [524, 668], offset: [0, -26], kind: "temple" },
    "Daru High Market": { at: [604, 662], offset: [12, 12], kind: "city" },
    "The Round": { at: [744, 608], offset: [12, -12], kind: "landmark" },
    "Cutter Road Gate": { at: [598, 774], offset: [12, 12], kind: "fortress" },

    // --- Tier 2: Lakefront District (North-Central) ---
    "Lakefront Quays": { at: [620, 198], offset: [0, -34], major: true, kind: "port" },
    "Quip’s Bar": { at: [562, 412], offset: [-12, -10], kind: "landmark" },
    "Salt Walk": { at: [656, 398], offset: [10, -10], minZoom: 1.5, kind: "landmark" },
    "Spice Quarter": { at: [718, 294], offset: [-12, -12], kind: "city" },
    "Borthen Park": { at: [758, 366], offset: [-12, 12], minZoom: 1.5, kind: "landmark" },

    // --- Tier 1: Gadrobi & Marsh Districts (West & NW) ---
    "Gadrobi Harbor": { at: [348, 224], offset: [-16, -34], major: true, kind: "port" },
    "Lowstone Pier": { at: [352, 166], offset: [0, -18], minZoom: 1.2, kind: "port" },
    "The Mole": { at: [462, 174], offset: [-28, -22], kind: "port" },
    "Blue Ball Tavern": { at: [362, 394], offset: [12, -18], kind: "landmark" },
    "Eldra Iron Mongers": { at: [294, 412], offset: [12, 24], kind: "fortress" },
    "Gadrobi Crossroads": { at: [388, 476], offset: [12, -12], major: true, kind: "battlefield" },
    "Two-Ox Gate": { at: [244, 505], offset: [-14, -16], major: true, kind: "fortress" },
    "Barathol’s Forge": { at: [366, 594], offset: [12, 10], kind: "landmark" },
    "Marsh Gate": { at: [354, 768], offset: [-12, 12], kind: "fortress" },

    // --- Extramural Approaches, Barrows & Hills ---
    "Great Barrow of Anomander Rake": { at: [94, 344], offset: [0, -28], kind: "landmark" },
    "Maiten Shanty Town": { at: [152, 542], offset: [-12, 14], kind: "city" },
    "Eldra Iron Mines Road": { at: [74, 654], offset: [12, 14], kind: "landmark" },
    "Worrytown": { at: [1154, 476], offset: [12, -12], major: true, kind: "city" },
    "Jaghut Barrow": { at: [1288, 396], offset: [0, -24], major: true, kind: "ruin" },
    "Gadrobi Ridge": { at: [1274, 540], offset: [12, 4], kind: "landmark" },
    "Four-Torch Crossroads": { at: [1258, 728], offset: [0, 28], major: true, kind: "battlefield" },
    "Cutter Lake Road": { at: [626, 876], offset: [12, 4], minZoom: 1.5, kind: "landmark" },
    "Lamatath Road": { at: [828, 868], offset: [12, -10], kind: "landmark" },
  };

  // Progressive zoom-gated civic, gate & street landmarks (bloom at 1.6x–2.3x!)
  const details = {
    "Mole’s Reef": { at: [518, 136], minZoom: 1.6, kind: "landmark", offset: [10, -8] },
    "Maiten River Bridge": { at: [192, 514], minZoom: 1.7, kind: "bridge", offset: [-10, -10] },
    "Five Trade Streets": { at: [446, 350], minZoom: 1.8, kind: "landmark", offset: [8, -8] },
    "Low Gallows": { at: [354, 628], minZoom: 1.8, kind: "landmark", offset: [10, -8] },
    "Charms of Anise Street": { at: [704, 274], minZoom: 1.9, kind: "landmark", offset: [-10, -8] },
    "Estates Gate": { at: [802, 376], minZoom: 1.8, kind: "fort", offset: [-10, -10] },
    "Clove Gate": { at: [800, 492], minZoom: 1.8, kind: "fort", offset: [-10, -8] },
    "Sickle Gate": { at: [802, 566], minZoom: 1.7, kind: "fort", offset: [-10, -8] },
    "Osserc’s Gate": { at: [806, 654], minZoom: 1.8, kind: "fort", offset: [-10, -8] },
    "Raven Gate": { at: [768, 762], minZoom: 1.7, kind: "fort", offset: [10, 10] },
    "Foss Gate": { at: [944, 738], minZoom: 1.7, kind: "fort", offset: [10, 10] },
    "Urs Gate": { at: [1024, 274], minZoom: 1.7, kind: "fort", offset: [10, -8] },
    "Despot’s Park": { at: [928, 332], minZoom: 1.9, kind: "landmark", offset: [10, -8] },
    "Great Hall": { at: [956, 372], minZoom: 2.0, kind: "landmark", offset: [10, 8] },
    "Orr Estate": { at: [1012, 524], minZoom: 1.9, kind: "landmark", offset: [10, -8] },
    "South Worrytown": { at: [1142, 608], minZoom: 1.6, kind: "village", offset: [10, 8] },
    "Pauper Pits": { at: [472, 814], minZoom: 1.6, kind: "ruin", offset: [10, 10] },
    "Chains Temple": { at: [528, 604], minZoom: 2.0, kind: "landmark", offset: [-10, -8] },
    "Gajjet’s Bar": { at: [678, 534], minZoom: 2.0, kind: "landmark", offset: [10, -8] },
    "Twisty Alley": { at: [696, 656], minZoom: 2.1, kind: "landmark", offset: [10, 8] },
    "Morul’s Street of Jewels": { at: [696, 566], minZoom: 1.9, kind: "landmark", offset: [0, -10] },
    "Trallit’s Walk": { at: [574, 608], minZoom: 2.0, kind: "landmark", offset: [10, 4] },
    "Brownrun Flats": { at: [154, 294], minZoom: 1.8, kind: "landmark", offset: [-10, 8] },
    "Foss Road": { at: [1014, 856], minZoom: 1.7, kind: "landmark", offset: [10, 4] },
  };

  // District, water & exterior topographic titles (positioned cleanly in open ground!)
  const titles = {
    "Lake Azur": { at: [614, 72], angle: 0, size: 24, kind: "sea" },
    "Brownrun Bay": { at: [204, 234], angle: 0, size: 12, kind: "sea" },
    "Maiten River": { at: [152, 774], angle: -84, size: 12, kind: "river" },
    "Gadrobi Brook": { at: [1132, 864], angle: -75, size: 11.5, kind: "river" },
    "Gadrobi District": { at: [362, 278], angle: 0, size: 12, kind: "region" },
    "Marsh District": { at: [374, 704], angle: 0, size: 11.5, kind: "region" },
    "Lakefront District": { at: [604, 294], angle: 0, size: 12.5, kind: "region" },
    "Daru District": { at: [648, 594], angle: 0, size: 13.5, kind: "region" },
    "Higher Estates": { at: [948, 492], angle: 0, size: 13, kind: "region" },
    "Gadrobi Hills": { at: [1290, 306], angle: -10, size: 16, kind: "range" },
    "Dwelling Plain": { at: [480, 888], angle: 0, size: 16, kind: "plain" },
    "To Rhivi Plain & Pale": { at: [1282, 464], angle: -8, size: 10.5, kind: "plain" },
    "To Lamatath & Black Coral": { at: [754, 918], angle: 0, size: 10.5, kind: "plain" },
  };

  const regions = {
    "Whole City & Environs": [20, 16, 1360, 928],
    "Higher Estates & Majesty Hill": [785, 210, 340, 540],
    "Phoenix Inn & Daru District": [465, 420, 365, 370],
    "Lakefront Quays & Spice Quarter": [450, 140, 410, 310],
    "Gadrobi Harbor & Crossroads": [190, 150, 320, 480],
    "Finnest House & Simtal Garden": [810, 500, 290, 250],
    "Gadrobi Hills & Worrytown": [990, 240, 390, 560],
    "Maiten & Rake’s Barrow": [20, 210, 310, 550],
  };

  const within = {
    "Finnest House": "Simtal Estate",
  };

  return { settlements, details, titles, regions, within };
}

// ---------------------------------------------------------------------------
// 4. STREET-FOLLOWING PASSAGES (curving along actual avenues, gates & piers!)
// ---------------------------------------------------------------------------
function buildPassages() {
  return [
    // Higher Estates <-> Daru & Lakefront (through Third Tier gates!)
    { from: "D’Arle Estate", to: "Phoenix Inn", via: [[928, 432], [800, 492], [718, 512], [634, 526]], mode: "land" },
    { from: "Phoenix Inn", to: "Lakefront Quays", via: [[618, 434], [622, 318], [620, 236]], mode: "land" },
    { from: "Lakefront Quays", to: "High Gallows Hill", via: [[686, 260], [742, 304], [798, 376], [800, 492]], mode: "land" },
    { from: "High Gallows Hill", to: "Worrytown", via: [[926, 486], [1030, 472], [1086, 476]], mode: "land" },
    { from: "Worrytown", to: "Jaghut Barrow", via: [[1228, 456], [1258, 426]], mode: "land" },
    { from: "Jaghut Barrow", to: "Phoenix Inn", via: [[1228, 456], [1154, 476], [1086, 476], [964, 494], [802, 566], [696, 562]], mode: "land" },
    { from: "Phoenix Inn", to: "Simtal Estate", via: [[686, 562], [802, 566], [866, 562]], mode: "land" },
    { from: "Simtal Estate", to: "Finnest House", via: [[956, 588]], mode: "land" },
    { from: "Finnest House", to: "Baruk’s Estate", via: [[944, 542], [906, 438], [896, 316]], mode: "land" },
    { from: "Baruk’s Estate", to: "Gadrobi Harbor", via: [[842, 296], [786, 280], [620, 214], [470, 218]], mode: "land" },

    // Rallick Nom's paths across Daru, Sickle Gate, K'rul's Belfry & Worry Gate
    { from: "Phoenix Inn", to: "Daru High Market", via: [[598, 598]], mode: "land" },
    { from: "Daru High Market", to: "Baruk’s Estate", via: [[738, 574], [802, 566], [818, 468], [824, 344]], mode: "land" },
    { from: "Baruk’s Estate", to: "K’rul’s Belfry", via: [[980, 348], [1006, 434]], mode: "land" },
    { from: "K’rul’s Belfry", to: "Worry Gate", via: [[1058, 474]], mode: "land" },
    { from: "Worry Gate", to: "Simtal Estate", via: [[1052, 532], [978, 554]], mode: "land" },

    // Kruppe's dream roads & city circuit
    { from: "Two-Ox Gate", to: "Phoenix Inn", via: [[336, 524], [472, 542], [546, 546]], mode: "land" },
    { from: "Phoenix Inn", to: "Marsh Gate", via: [[548, 606], [476, 646], [386, 704]], mode: "land" },
    { from: "Marsh Gate", to: "Baruk’s Estate", via: [[476, 646], [588, 632], [744, 608], [802, 566], [824, 434], [886, 312]], mode: "land" },
    { from: "Baruk’s Estate", to: "Worrytown", via: [[988, 348], [1048, 424], [1086, 476]], mode: "land" },
    { from: "Jaghut Barrow", to: "Simtal Estate", via: [[1228, 456], [1154, 476], [1086, 476], [1048, 542], [978, 554]], mode: "land" },

    // Anomander Rake & Baruk
    { from: "Baruk’s Estate", to: "Simtal Estate", via: [[896, 348], [896, 474]], mode: "land" },
    { from: "Simtal Estate", to: "K’rul’s Belfry", via: [[972, 526], [1014, 496]], mode: "land" },
    { from: "K’rul’s Belfry", to: "Majesty Hill", via: [[986, 424]], mode: "land" },
    { from: "Majesty Hill", to: "Baruk’s Estate", via: [[928, 322]], mode: "land" },

    // Bridgeburners along Second Tier Wall, Daru & Majesty Hill
    { from: "Quip’s Bar", to: "Salt Walk", via: [[608, 404]], mode: "land" },
    { from: "Salt Walk", to: "Phoenix Inn", via: [[634, 432], [614, 488]], mode: "land" },
    { from: "Simtal Estate", to: "Majesty Hill", via: [[896, 468]], mode: "land" },
    { from: "Majesty Hill", to: "Gadrobi Harbor", via: [[858, 376], [742, 304], [612, 224], [468, 222]], mode: "land" },

    // Adjunct Lorn & Tool
    { from: "Worrytown", to: "Simtal Estate", via: [[1086, 476], [1052, 542], [976, 554]], mode: "land" },

    // Circle Breaker
    { from: "Despot’s Barbican", to: "Spice Quarter", via: [[802, 344]], mode: "land" },
    { from: "Spice Quarter", to: "Lakefront Quays", via: [[676, 250]], mode: "land" },
    { from: "Lakefront Quays", to: "Simtal Estate", via: [[732, 294], [802, 376], [824, 494], [878, 554]], mode: "land" },
    { from: "Simtal Estate", to: "Gadrobi Harbor", via: [[802, 566], [656, 498], [552, 426], [466, 286]], mode: "land" },

    // Murillio & Coll
    { from: "Phoenix Inn", to: "The Round", via: [[658, 574], [708, 600]], mode: "land" },
    { from: "The Round", to: "Hinter’s Tower", via: [[806, 654], [898, 678], [954, 682]], mode: "land" },
    { from: "Hinter’s Tower", to: "Worrytown", via: [[1042, 636], [1070, 544], [1086, 476]], mode: "land" },

    // Toll the Hounds: Rake, Hood, Traveller, Karsa, Spinnock, Kallor
    { from: "Gadrobi Ridge", to: "Worrytown", via: [[1214, 502]], mode: "air" },
    { from: "Worrytown", to: "Worry Gate", via: [[1118, 476]], mode: "land" },
    { from: "Worry Gate", to: "Gadrobi Crossroads", via: [[1030, 472], [896, 496], [800, 492], [686, 444], [552, 448], [466, 456]], mode: "land" },
    { from: "Gadrobi Crossroads", to: "Two-Ox Gate", via: [[322, 488]], mode: "land" },
    { from: "Two-Ox Gate", to: "Great Barrow of Anomander Rake", via: [[192, 514], [162, 464], [134, 404]], mode: "land" },
    { from: "Lamatath Road", to: "Cutter Road Gate", via: [[732, 842], [626, 826]], mode: "land" },
    { from: "Cutter Road Gate", to: "Gadrobi Crossroads", via: [[552, 704], [472, 646], [404, 558]], mode: "land" },
    { from: "Gadrobi Crossroads", to: "Finnest House", via: [[472, 542], [592, 536], [738, 566], [802, 566], [924, 608]], mode: "land" },
    { from: "Finnest House", to: "Worrytown", via: [[1056, 578], [1086, 476]], mode: "land" },
    { from: "Lamatath Road", to: "Four-Torch Crossroads", via: [[988, 816], [1124, 774]], mode: "land" },
    { from: "Four-Torch Crossroads", to: "Gadrobi Ridge", via: [[1272, 636]], mode: "land" },

    // Cutter, Challice, Vidikas, Murillio, Harllo
    { from: "Daru High Market", to: "Vidikas Estate", via: [[738, 654], [806, 654]], mode: "land" },
    { from: "Vidikas Estate", to: "Gadrobi Crossroads", via: [[806, 654], [686, 566], [546, 548], [466, 502]], mode: "land" },
    { from: "Two-Ox Gate", to: "Maiten Shanty Town", via: [[192, 514]], mode: "land" },
    { from: "Maiten Shanty Town", to: "Eldra Iron Mines Road", via: [[118, 588]], mode: "land" },
    { from: "Eldra Iron Mines Road", to: "Two-Ox Gate", via: [[132, 574], [192, 514]], mode: "land" },

    // Barathol, Scillara, Picker, Blend, Antsy, Mappo, Pust, Gaz
    { from: "Lowstone Pier", to: "Phoenix Inn", via: [[354, 226], [466, 286], [546, 368], [582, 466]], mode: "land" },
    { from: "Phoenix Inn", to: "Barathol’s Forge", via: [[518, 548], [442, 554]], mode: "land" },
    { from: "Barathol’s Forge", to: "Finnest House", via: [[416, 604], [588, 632], [744, 608], [806, 654], [928, 626]], mode: "land" },
    { from: "Lakefront Quays", to: "Borthen Park", via: [[686, 266], [732, 326]], mode: "land" },
    { from: "Borthen Park", to: "K’rul’s Belfry", via: [[802, 376], [858, 376], [928, 432], [992, 448]], mode: "land" },
    { from: "K’rul’s Belfry", to: "Finnest House", via: [[1028, 546]], mode: "land" },
    { from: "Blue Ball Tavern", to: "Temple of Shadow", via: [[412, 412], [466, 456], [496, 502]], mode: "land" },
    { from: "Temple of Shadow", to: "Temple of Burn", via: [[520, 602]], mode: "land" },
    { from: "Temple of Burn", to: "Lakefront Quays", via: [[568, 558], [596, 432], [612, 318]], mode: "land" },
    { from: "Lakefront Quays", to: "Eldra Iron Mongers", via: [[552, 412], [462, 408], [364, 406]], mode: "land" },

    // Orb Sceptre Throne: Torvald, Moranth quorls, Seguleh, Humble Measure, Kruppe, Brood
    { from: "Nom Manor", to: "Gadrobi Harbor", via: [[800, 492], [686, 434], [552, 336], [442, 254]], mode: "land" },
    { from: "Gadrobi Harbor", to: "The Mole", via: [[408, 166]], mode: "sea" },
    { from: "The Mole", to: "Majesty Hill", via: [[578, 228], [748, 280], [858, 334]], mode: "air" },
    { from: "Lamatath Road", to: "Cutter Lake Road", via: [[726, 874]], mode: "land" },
    { from: "Cutter Lake Road", to: "Cutter Road Gate", via: [[612, 826]], mode: "land" },
    { from: "Cutter Road Gate", to: "Salt Walk", via: [[602, 658], [616, 536], [634, 432]], mode: "land" },
    { from: "Salt Walk", to: "Majesty Hill", via: [[742, 398], [802, 376], [858, 376]], mode: "land" },
    { from: "Eldra Iron Mongers", to: "Despot’s Barbican", via: [[364, 406], [462, 408], [656, 398], [802, 376]], mode: "land" },
    { from: "Despot’s Barbican", to: "Hinter’s Tower", via: [[824, 494], [834, 616], [928, 680]], mode: "land" },
    { from: "Hinter’s Tower", to: "Majesty Hill", via: [[946, 608], [912, 474]], mode: "land" },
    { from: "Phoenix Inn", to: "The Mole", via: [[568, 432], [516, 316], [468, 218]], mode: "land" },
    { from: "The Mole", to: "K’rul’s Belfry", via: [[558, 274], [696, 334], [802, 376], [928, 432]], mode: "land" },
    { from: "Maiten Shanty Town", to: "Great Barrow of Anomander Rake", via: [[134, 444]], mode: "land" },
  ];
}

// ---------------------------------------------------------------------------
// 5. BOOKS: 3 NOVELS, 22 SUBSTANTIVE ROUTES, AUTHORED CHAPTER-CITED VISITS
// ---------------------------------------------------------------------------
function buildBooks() {
  const gotm = {
    title: "Gardens of the Moon",
    series: "Malazan Book of the Fallen",
    limits: "Tracks the Darujhistan crisis from Book Two through the Epilogue. Events at Pale and on the northern Rhivi Plain lie beyond the city survey.",
    sources: [
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 5–6",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 7",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 11–13",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 14–16",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 17–19",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 20–21",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 22–24",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Epilogue",
    ],
    routes: [
      {
        name: "Crokus Younghand",
        major: true,
        tint: "#2e6d9e",
        time: "Book Two – Epilogue · Coin Bearer’s flight",
        refs: [0, 1, 3, 4, 5, 6, 7],
        note: "Oponn’s coin draws young thief Crokus from a rooftop burglary at D’Arle Estate across all four tiers, out to the Gadrobi Hills, and into the battle for Baruk’s house.",
        stops: [
          "D’Arle Estate",
          "Phoenix Inn",
          "Lakefront Quays",
          "High Gallows Hill",
          "Worrytown",
          "Jaghut Barrow",
          "Phoenix Inn",
          "Simtal Estate",
          "Finnest House",
          "Baruk’s Estate",
          "Gadrobi Harbor",
        ],
        visits: [
          {
            id: "crokus/darle-rooftops",
            place: "D’Arle Estate",
            label: "Burglary along Old K’rul’s Avenue",
            locator: "Ch. 5",
            note: "Crokus burgles the D’Arle mansion, gazes upon sleeping Challice, and drops into an ambush of Tiste Andii hunters while fleeing across the rooftops.",
            refs: [0],
          },
          {
            id: "crokus/phoenix-refuge",
            place: "Phoenix Inn",
            label: "Refuge among Kruppe’s regulars",
            locator: "Ch. 5–6",
            note: "Wounded and clutching Oponn’s spinning coin, Crokus stumbles into the Phoenix Inn where Serrat halts her hunters to let the witness live.",
            refs: [0],
          },
          {
            id: "crokus/lakefront-walk",
            place: "Lakefront Quays",
            label: "Mid-morning walk up from Lakefront",
            locator: "Ch. 7",
            note: "Crokus threads through silk merchants along Lakefront Street toward Third Tier Wall, eyeing the green-bronze roof of K’rul’s Belfry ahead.",
            refs: [1],
          },
          {
            id: "crokus/high-gallows",
            place: "High Gallows Hill",
            label: "Turban Orr’s carriage on Traitor’s Track",
            locator: "Ch. 7",
            note: "After passing through Clove Gate and Osserc Narrow, Crokus dodges Turban Orr’s plunging carriage beneath the flowered steps of High Gallows Hill.",
            refs: [1],
          },
          {
            id: "crokus/worrytown-exit",
            place: "Worrytown",
            label: "Out East Gate into Jatem’s Worry",
            locator: "Ch. 7 & 14",
            note: "Crokus slips past refugees from Pale through East Gate into sagging Worrytown, later riding out again with Kruppe, Murillio, and Coll.",
            refs: [1, 3],
          },
          {
            id: "crokus/hills-flight",
            place: "Jaghut Barrow",
            label: "Escaping the hills with Apsalar",
            locator: "Ch. 15–16",
            note: "Amid sorcerous chaos near the eastern barrow, Crokus rescues freed fisherman’s daughter Apsalar and leads her back toward Lake Azur’s southern shore.",
            refs: [3],
          },
          {
            id: "crokus/phoenix-attic",
            place: "Phoenix Inn",
            label: "Hiding Apsalar in the attic",
            locator: "Ch. 18",
            note: "Back inside the Daru District, Crokus shelters Apsalar in the Phoenix Inn’s narrow, sun-baked attic while assassins and Malazans close in.",
            refs: [4],
          },
          {
            id: "crokus/simtal-fete",
            place: "Simtal Estate",
            label: "Sneaking into Lady Simtal’s fête",
            locator: "Ch. 21",
            note: "Leaving Apsalar at the rear garden wall, Crokus enters the masked Gedderone Fête hoping to see Challice D’Arle one last time.",
            refs: [5],
          },
          {
            id: "crokus/finnest-garden",
            place: "Finnest House",
            label: "Witnessing the newborn Azath",
            locator: "Ch. 22",
            note: "Hiding in Simtal’s dark wooded garden, Crokus watches Kalam and Paran strike a contract with Vorcan beside the growing house of roots.",
            refs: [6],
          },
          {
            id: "crokus/baruk-bricks",
            place: "Baruk’s Estate",
            label: "Felling Vorcan with two bricks",
            locator: "Ch. 24",
            note: "Racing to warn his uncle’s allies, Crokus scales Baruk’s back wall and knocks out High Mage Vorcan with two thrown bricks.",
            refs: [6],
          },
          {
            id: "crokus/lake-departure",
            place: "Gadrobi Harbor",
            label: "Sailing across Lake Azur",
            locator: "Epilogue",
            note: "Having cast off Oponn’s coin, Crokus boards a vessel at the harbor with Apsalar, Fiddler, and Kalam to escort her home.",
            refs: [7],
          },
        ],
      },
      {
        name: "Rallick Nom",
        major: true,
        tint: "#8e2d2d",
        time: "Book Two – Book Seven · Guild vendetta & Azath",
        refs: [0, 1, 4, 5, 6],
        note: "Guild assassin Rallick Nom conducts a slow campaign to ruin Lady Simtal for Coll’s sake, kills Ocelot atop K’rul’s Belfry, duels Turban Orr, and enters the Azath with Vorcan.",
        stops: [
          "Simtal Estate",
          "Phoenix Inn",
          "Daru High Market",
          "Baruk’s Estate",
          "K’rul’s Belfry",
          "Worry Gate",
          "Simtal Estate",
          "Finnest House",
        ],
        visits: [
          {
            id: "rallick/lim-balcony",
            place: "Simtal Estate",
            label: "Councilman Lim’s assassination",
            locator: "Ch. 6",
            note: "Crouched beneath Simtal’s garden cornice, Rallick slays Councilman Lim on the balcony and walks calmly down through Osserc’s Gate into Daru.",
            refs: [0],
          },
          {
            id: "rallick/phoenix-pact",
            place: "Phoenix Inn",
            label: "Dawn cards with Coll and Murillio",
            locator: "Ch. 6",
            note: "At dawn inside the Phoenix Inn, Rallick plays cards beside drunken Coll while he and Murillio plot to strip Simtal of her stolen estate.",
            refs: [0],
          },
          {
            id: "rallick/sickle-gate",
            place: "Daru High Market",
            label: "Crossing Morul’s Street to Sickle Gate",
            locator: "Ch. 7",
            note: "Walking openly down Morul’s Street of Jewels past Sickle Gate’s guards, Rallick signals his dangerous quarry under Ocelot’s scrutiny.",
            refs: [1],
          },
          {
            id: "rallick/otataral-dust",
            place: "Baruk’s Estate",
            label: "Receiving Baruk’s red powder",
            locator: "Ch. 17",
            note: "Baruk supplies Rallick with magic-deadening Otataral dust and warns him never to let the reddish powder touch his bare skin.",
            refs: [4],
          },
          {
            id: "rallick/ocelot-belfry",
            place: "K’rul’s Belfry",
            label: "Ambushed by Ocelot in the belfry",
            locator: "Ch. 17–18",
            note: "Rubbed in Otataral dust, Rallick scales the dome north toward K’rul’s Belfry and slays Guildmaster Ocelot before his crossbow can kill Coll.",
            refs: [4],
          },
          {
            id: "rallick/worry-watch",
            place: "Worry Gate",
            label: "Watching Coll return from Worrytown",
            locator: "Ch. 18",
            note: "From K’rul’s Hill above the eastern wall, Rallick ensures Coll passes safely inside Worry Gate off Jatem’s Worry Road.",
            refs: [4],
          },
          {
            id: "rallick/orr-duel",
            place: "Simtal Estate",
            label: "Duelling Turban Orr at the fête",
            locator: "Ch. 21",
            note: "With Anomander Rake stepping forward as his second, Rallick challenges Councilman Turban Orr on the terrace and kills him cleanly.",
            refs: [5],
          },
          {
            id: "rallick/azath-sanctuary",
            place: "Finnest House",
            label: "Carrying wounded Vorcan into the Azath",
            locator: "Ch. 22–24",
            note: "Ordered to stall the newborn Azath with his Otataral aura, Rallick later lifts bleeding Vorcan over his shoulder and steps through its door.",
            refs: [6],
          },
        ],
      },
      {
        name: "Kruppe",
        major: true,
        tint: "#b87a24",
        time: "Book Two – Book Seven · The Eel’s web",
        refs: [0, 1, 2, 3, 5, 6, 7],
        note: "Master spy and dreamer Kruppe threads between Two-Ox Gate, Marsh Gate, Baruk’s study, the Gadrobi Hills, and Lady Simtal’s Fête, orchestrating Coll’s restoration.",
        stops: ["Two-Ox Gate", "Phoenix Inn", "Marsh Gate", "Baruk’s Estate", "Worrytown", "Jaghut Barrow", "Simtal Estate", "Phoenix Inn"],
        visits: [
          {
            id: "kruppe/two-ox-dream",
            place: "Two-Ox Gate",
            label: "Fleeing westward in a dream",
            locator: "Ch. 5",
            note: "Coat tails flapping toward the sunset, Kruppe dreams himself hurrying through Two-Ox Gate onto a road where Elder God K’rul summons him to a hilltop inn.",
            refs: [0],
          },
          {
            id: "kruppe/phoenix-court",
            place: "Phoenix Inn",
            label: "Presiding over pastries and secrets",
            locator: "Ch. 5–6",
            note: "Holding court with Murillio, Coll, and Rallick at his favourite table, the plump raconteur watches Oponn’s spinning coin bring bleeding Crokus straight through the doors.",
            refs: [0],
          },
          {
            id: "kruppe/marsh-gate-dream",
            place: "Marsh Gate",
            label: "Dream-walk onto Cutter Lake Road",
            locator: "Ch. 7",
            note: "Beneath swirling silver-green dream skies, Kruppe hurries past Marsh Gate and turns down Cutter Lake Road as he senses great powers converging upon Darujhistan.",
            refs: [1],
          },
          {
            id: "kruppe/baruk-study",
            place: "Baruk’s Estate",
            label: "Warning Baruk in his study",
            locator: "Ch. 7 & 11",
            note: "Letting his cherubic mask slip for a heartbeat in Baruk’s study, Kruppe shares intelligence of Malazan sappers tearing up street cobbles outside the estate gates.",
            refs: [1, 2],
          },
          {
            id: "kruppe/worrytown-departure",
            place: "Worrytown",
            label: "Mule-ride past Worry Crossroads",
            locator: "Ch. 14",
            note: "Leading Crokus, Murillio, and armoured Coll out of the city on stubborn mules, Kruppe steers the mismatched quartet past Worrytown’s crossroads toward the eastern hills.",
            refs: [3],
          },
          {
            id: "kruppe/gadrobi-hills",
            place: "Jaghut Barrow",
            label: "Sensing the awakened Tyrant",
            locator: "Ch. 15–16",
            note: "Out in the dusty Gadrobi Hills while Raest stirs beneath Lorn’s hand, Kruppe turns Murillio back toward Darujhistan to warn Baruk of the gathering storm.",
            refs: [3],
          },
          {
            id: "kruppe/simtal-fete-unmasking",
            place: "Simtal Estate",
            label: "Introduced to Rake as the Eel",
            locator: "Ch. 20–21",
            note: "After gifting carved masks for the fête, Kruppe arrives at Simtal’s salon where Baruk quietly introduces him to Anomander Rake as Darujhistan’s elusive Eel.",
            refs: [5],
          },
          {
            id: "kruppe/phoenix-aftermath",
            place: "Phoenix Inn",
            label: "Toasting survival at the old table",
            locator: "Ch. 24 & Epilogue",
            note: "With Coll restored, the Tyrant caged, and Darujhistan still free, Kruppe settles back into the Phoenix Inn to mourn fallen friends and savour sweet pastries.",
            refs: [6, 7],
          },
        ],
      },
      {
        name: "Anomander Rake",
        major: true,
        tint: "#3e3a6e",
        time: "Book Two – Book Seven · Lord of Moon’s Spawn",
        refs: [0, 2, 5, 6, 7],
        note: "Anomander Rake bargains with Baruk, attends Lady Simtal’s Fête in a dragon mask, seconds Rallick Nom, and intercepts the unleashed Galayn Demon Lord above Majesty Hill.",
        stops: ["Baruk’s Estate", "Simtal Estate", "K’rul’s Belfry", "Majesty Hill", "Baruk’s Estate"],
        visits: [
          {
            id: "rake/baruk-compact",
            place: "Baruk’s Estate",
            label: "Negotiating Darujhistan’s defence",
            locator: "Ch. 6 & 11",
            note: "Entering Baruk’s quiet study beside Great Raven Crone, the Son of Darkness weighs his alliance with the T’orrud Cabal against Malazan schemes and Oponn’s meddling.",
            refs: [0, 2],
          },
          {
            id: "rake/simtal-second",
            place: "Simtal Estate",
            label: "Seconding Rallick Nom at the fête",
            locator: "Ch. 21",
            note: "Escorted by Baruk into Lady Simtal’s masked ball, Rake cuts short council debate by stepping forward as Rallick Nom’s second in the fatal duel with Turban Orr.",
            refs: [5],
          },
          {
            id: "rake/belfry-vigil",
            place: "K’rul’s Belfry",
            label: "Atop the square tower near Worry Gate",
            locator: "Ch. 22–23",
            note: "Guided by Baruk’s choice of high vantage, Rake perches upon K’rul’s Belfry while Silanah banks overhead, waiting for Adjunct Lorn to loose her final weapon.",
            refs: [6],
          },
          {
            id: "rake/galayn-clash",
            place: "Majesty Hill",
            label: "Cutting down the Galayn Demon Lord",
            locator: "Ch. 23",
            note: "When Lorn frees a Soletaken Galayn Lord onto the upper streets, Rake confronts the wing-spreading dragon with Dragnipur before it can tear the terraced city apart.",
            refs: [6],
          },
          {
            id: "rake/baruk-farewell",
            place: "Baruk’s Estate",
            label: "Counsel after the long night",
            locator: "Ch. 24 & Epilogue",
            note: "Returning to the alchemist’s battered house once the Tyrant and Galayn Lord fall, Rake measures the cost of victory and prepares Moon’s Spawn for new horizons.",
            refs: [6, 7],
          },
        ],
      },
      {
        name: "Bridgeburners (Whiskeyjack, Quick Ben & Kalam)",
        major: true,
        tint: "#7a3b2e",
        time: "Book Four – Epilogue · Covert sapper operation",
        refs: [2, 5, 6, 7],
        note: "Disguised as pavers, Whiskeyjack’s squad scouts Quip’s Bar, mines blue-gas intersections along Salt Walk, negotiates with Vorcan at Simtal’s garden, and refuses to detonate the city.",
        stops: ["Quip’s Bar", "Salt Walk", "Phoenix Inn", "Simtal Estate", "Majesty Hill", "Gadrobi Harbor"],
        visits: [
          {
            id: "bb/quips-scout",
            place: "Quip’s Bar",
            label: "Scouting Lakefront beneath Second Tier",
            locator: "Ch. 11",
            note: "Kalam emerges from leaning sandstone Quip’s Bar as Grayfaces light the blue gaslamps, hunting whispers of Darujhistan’s shadowy Eel.",
            refs: [2],
          },
          {
            id: "bb/salt-walk-mines",
            place: "Salt Walk",
            label: "Mining blue-gas street intersections",
            locator: "Ch. 11",
            note: "Posed as street menders beneath Second Tier Wall, Whiskeyjack and his sappers lay Moranth munitions over Darujhistan’s underground gas mains.",
            refs: [2],
          },
          {
            id: "bb/phoenix-contact",
            place: "Phoenix Inn",
            label: "Tracking guild killers in Daru",
            locator: "Ch. 12 & 21",
            note: "Sorry locates an assassin at the Phoenix Inn, and Kalam later pressures the terrified innkeeper for word of the Guild Master.",
            refs: [2, 5],
          },
          {
            id: "bb/simtal-guard",
            place: "Simtal Estate",
            label: "Contracting Vorcan in the garden",
            locator: "Ch. 21–22",
            note: "While Whiskeyjack’s men stand disguised as house guards, Kalam and Paran offer Vorcan nine hundred thousand jakatas to eliminate the Cabal.",
            refs: [5, 6],
          },
          {
            id: "bb/majesty-demon",
            place: "Majesty Hill",
            label: "Fiddler and Hedge flee the demon",
            locator: "Ch. 23",
            note: "Beneath Majesty Hill, Fiddler and Hedge sprint past mined gas intersections as Quick Ben’s wards and Rake’s blade shatter the Galayn Lord.",
            refs: [6],
          },
          {
            id: "bb/harbor-sailing",
            place: "Gadrobi Harbor",
            label: "Kalam and Fiddler set sail",
            locator: "Epilogue",
            note: "With Adjunct Lorn dead and the city spared, Kalam and Fiddler slip out of Gadrobi Harbor with Crokus and Apsalar.",
            refs: [7],
          },
        ],
      },
      {
        name: "Adjunct Lorn & Tool",
        major: true,
        tint: "#586844",
        time: "Book Five – Book Seven · Awakening the Tyrant",
        refs: [3, 4, 5, 6],
        note: "Adjunct Lorn and T’lan Imass Onos Tool unearth Jaghut Tyrant Raest in the Gadrobi Hills, carry his Finnest acorn into Simtal’s garden, and die or fall defending the infant Azath.",
        stops: ["Jaghut Barrow", "Worrytown", "Simtal Estate", "Finnest House"],
        visits: [
          {
            id: "lorn/jaghut-barrow",
            place: "Jaghut Barrow",
            label: "Claiming Raest’s Finnest acorn",
            locator: "Ch. 14, 18–19",
            note: "Following Tool to the scarred hilltop standing stone, Adjunct Lorn unseals the Jaghut Tyrant’s barrow and claims the acorn housing Raest’s Omtose Phellack power before parting from the Imass.",
            refs: [3, 4],
          },
          {
            id: "lorn/worrytown-infiltration",
            place: "Worrytown",
            label: "Slipping unremarked through Worry Gate",
            locator: "Ch. 20",
            note: "Mingling with festival crowds outside the eastern wall as a shrieking priestess bolts past her, Lorn enters Darujhistan unrecognized with the Finnest concealed on her person.",
            refs: [5],
          },
          {
            id: "lorn/simtal-planting",
            place: "Simtal Estate",
            label: "Burying the acorn and loosing the demon",
            locator: "Ch. 21 & 23",
            note: "Kneeling in Simtal’s shadowed rear undergrowth, Lorn plants the Tyrant’s acorn before waiting in a facing alley to unleash the Galayn Lord and fall to Meese and Irilta’s blades.",
            refs: [5, 6],
          },
          {
            id: "lorn/tool-azath-vigil",
            place: "Finnest House",
            label: "Tool guards the sprouting Azath",
            locator: "Ch. 22",
            note: "Having shattered Raest’s body with his flint sword, Onos T’oolan tracks the buried Finnest into the wooded garden and stands battered beside the young house of roots.",
            refs: [6],
          },
        ],
      },
      {
        name: "Circle Breaker",
        tint: "#446c72",
        time: "Book Two – Book Seven · Watch at Despot’s Barbican",
        refs: [0, 1, 4, 5, 6],
        note: "The lone guard stationed at Despot’s Barbican spies on Turban Orr’s midnight meetings, walks Charms of Anise Street at dawn, and earns safe passage out through Gadrobi Harbor.",
        stops: ["Despot’s Barbican", "Spice Quarter", "Lakefront Quays", "Simtal Estate", "Gadrobi Harbor"],
        visits: [
          {
            id: "cb/barbican-watch",
            place: "Despot’s Barbican",
            label: "Six years spying under the lintel",
            locator: "Ch. 6",
            note: "Leaning in City Watch mail beneath the cracked stone lintel, Circle Breaker eavesdrops on Turban Orr’s midnight walks with Councilman Feder and dispatches coded notes to Baruk.",
            refs: [0],
          },
          {
            id: "cb/anise-dawn",
            place: "Spice Quarter",
            label: "Relieved at dawn down Charms of Anise",
            locator: "Ch. 7",
            note: "Dismissed an hour before sunrise when no conspirators appear, the lone watchman descends through the fragrant Spice Quarter lanes as distant mountain lightning flickers north.",
            refs: [1],
          },
          {
            id: "cb/lakefront-dead-drop",
            place: "Lakefront Quays",
            label: "Scraping a bronze scabbard toward Lakefront",
            locator: "Ch. 17",
            note: "Feeling Orr’s hunters closing in, Circle Breaker signals an Eel courier across the street, scrapes his bronze scabbard tip along stone walls, and slips down toward the quays.",
            refs: [4],
          },
          {
            id: "cb/simtal-retirement",
            place: "Simtal Estate",
            label: "Receiving the Eel’s retirement scroll",
            locator: "Ch. 21",
            note: "Leaning beside a marble pillar inside Lady Simtal’s fête as guests crowd Orr’s corpse, Circle Breaker unrolls the silk-tied scroll releasing him from secret service.",
            refs: [5],
          },
          {
            id: "cb/enskalader-escape",
            place: "Gadrobi Harbor",
            label: "Boarding the longboat Enskalader",
            locator: "Ch. 21–24",
            note: "Following the Eel’s final instruction to the waterfront piers that very night, the retired agent flashes his sigil to board the river longboat Enskalader toward freedom.",
            refs: [5, 6],
          },
        ],
      },
      {
        name: "High Alchemist Baruk & Vorcan",
        tint: "#6e4472",
        time: "Book Two – Book Seven · Cabal & Guild clash",
        refs: [0, 2, 5, 6],
        note: "Baruk guards Darujhistan’s independence from the T’orrud Cabal’s tower until High Mage Vorcan takes Laseen’s contract, cuts through the mages, and is carried into the Azath.",
        stops: ["Baruk’s Estate", "Majesty Hill", "Simtal Estate", "Finnest House", "Baruk’s Estate", "Finnest House"],
        visits: [
          {
            id: "baruk/estate-orr-visit",
            place: "Baruk’s Estate",
            label: "Refusing Turban Orr’s neutrality gambit",
            locator: "Ch. 6 & 11",
            note: "With Crone masked as a black hound before his hearth, Baruk rebuffs Councilman Orr’s plea to yield Darujhistan to Malazan annexation and rallies his fellow alchemists.",
            refs: [0, 2],
          },
          {
            id: "baruk/majesty-cabal",
            place: "Majesty Hill",
            label: "Countering Council intrigue on the hill",
            locator: "Ch. 6 & 21",
            note: "From behind Darujhistan’s ruling halls, Baruk and the T’orrud Cabal back Coll’s quiet return to council power so Orr’s pro-Imperial faction cannot deliver the city.",
            refs: [0, 5],
          },
          {
            id: "baruk/vorcan-simtal-arrival",
            place: "Simtal Estate",
            label: "Vorcan confronts Rallick after Orr’s duel",
            locator: "Ch. 22",
            note: "Stepping onto Simtal’s shadowed garden edge while Baruk departs the ball, Assassins’ Guild Master Vorcan questions Rallick about Orr’s failed wards and the pulse in the trees.",
            refs: [6],
          },
          {
            id: "baruk/vorcan-contract",
            place: "Finnest House",
            label: "Accepting the Malazan Cabal contract",
            locator: "Ch. 22",
            note: "Beside the wooden house sprouting in Simtal’s rear thicket, High Mage Vorcan accepts Kalam’s vast bounty to slay the T’orrud Cabal and orders Rallick to hold the Azath back.",
            refs: [6],
          },
          {
            id: "baruk/ash-circle-assault",
            place: "Baruk’s Estate",
            label: "Derudan’s ash circle and Crokus’s bricks",
            locator: "Ch. 23–24",
            note: "After slaying Mammot and Travale, Vorcan bursts into Baruk’s chamber where witch Derudan has traced a Tennes ash circle, only to be stunned on the back wall by Crokus’s thrown bricks.",
            refs: [6],
          },
          {
            id: "baruk/vorcan-azath-slumber",
            place: "Finnest House",
            label: "Carried unconscious into the Azath",
            locator: "Ch. 24",
            note: "Too gravely injured to survive healing on the street, the fallen Guild Master is borne back into Simtal’s dark garden on Rallick Nom’s shoulder to enter the Finnest House.",
            refs: [6],
          },
        ],
      },
      {
        name: "Murillio & Coll",
        tint: "#a86438",
        time: "Book Two – Book Seven · Reclaiming Simtal’s estate",
        refs: [0, 1, 3, 4, 5, 6],
        note: "Murillio uses Hinter’s Tower’s haunted tunnels off The Round, guards Coll on the Gadrobi road back through Worry Gate, and sees Coll restored to Simtal’s estate.",
        stops: ["Phoenix Inn", "The Round", "Hinter’s Tower", "Worrytown", "Simtal Estate"],
        visits: [
          {
            id: "murillio/phoenix-vow",
            place: "Phoenix Inn",
            label: "Plotting Coll’s restoration at dawn",
            locator: "Ch. 6",
            note: "Watching drunken, impoverished former councilman Coll slump over cards in the Phoenix Inn, Murillio joins Rallick Nom in a quiet oath to break Lady Simtal’s hold on his stolen estate.",
            refs: [0],
          },
          {
            id: "murillio/the-round-cloak",
            place: "The Round",
            label: "Entering the goldsmiths’ plaza in blue",
            locator: "Ch. 7",
            note: "Striding off Third Tier Road into the octagonal commercial plaza in a shimmering blue cloak, Murillio browses goldsmith shops while slipping past merchant eyes toward Krute’s back door.",
            refs: [1],
          },
          {
            id: "murillio/hinters-tunnel",
            place: "Hinter’s Tower",
            label: "Secret rendezvous in the haunted grounds",
            locator: "Ch. 7",
            note: "Crawling through a damp trapdoor from The Round into the overgrown yard of Hinter’s ruined sorcerer tower, Murillio meets Rallick beside the pond to coordinate their scheme.",
            refs: [1],
          },
          {
            id: "murillio/worry-road-rescue",
            place: "Worrytown",
            label: "Bleeding Coll brought to Worry Gate",
            locator: "Ch. 14 & 18",
            note: "After riding out past Worry Crossroads with Kruppe and being slashed on Jatem’s Worry by guild killers, half-conscious Coll is carried back through Worrytown by Captain Paran for Mallet to heal.",
            refs: [3, 4],
          },
          {
            id: "murillio/simtal-reclaimed",
            place: "Simtal Estate",
            label: "Lady Simtal’s fall and Coll’s return",
            locator: "Ch. 21 & 24",
            note: "Wearing Kruppe’s peacock mask at the fête, Murillio watches Turban Orr’s death shatter Lady Simtal’s defences before standing outside the estate gates after Coll reclaims his title and seat.",
            refs: [5, 6],
          },
        ],
      },
    ],
  };

  const tth = {
    title: "Toll the Hounds",
    series: "Malazan Book of the Fallen",
    limits: "Focuses on the Darujhistan threads culminating in the final night of the Gedderone Fête. Black Coral, Bastion, and the far Lamatath Plain lie outside this urban survey.",
    sources: [
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 1–3",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 5–7",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 9–13",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 15–17",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 19–21",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 22–24",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Epilogue",
    ],
    routes: [
      {
        name: "Anomander Rake & Hood",
        major: true,
        tint: "#282c58",
        time: "Book Four · Convergence of Night and Death",
        refs: [4, 5, 6],
        note: "Rake glides over Gadrobi Ridge to Worry Gate, slays manifest Hood in a Gadrobi intersection, and yields his own life to Traveller so Brood raises his barrow west of Two-Ox Gate.",
        stops: ["Gadrobi Ridge", "Worrytown", "Worry Gate", "Gadrobi Crossroads", "Two-Ox Gate", "Great Barrow of Anomander Rake"],
        visits: [
          {
            id: "rake/hills-flight",
            place: "Gadrobi Ridge",
            label: "Silent dragon over the eastern hills",
            locator: "Ch. 21",
            note: "Beneath a moonless, smoke-wreathed sky, Anomander Rake soars westward in draconic shape over the Gadrobi Hills toward the trader road.",
            refs: [4],
          },
          {
            id: "rake/worrytown-walk",
            place: "Worrytown",
            label: "Walking between darkened shanties",
            locator: "Ch. 21",
            note: "Returning to human form on the gravel road, the Son of Darkness strides calmly between Worrytown’s leaning huts toward the barred walls.",
            refs: [4],
          },
          {
            id: "rake/worry-gate",
            place: "Worry Gate",
            label: "Passing the silent eastern gate",
            locator: "Ch. 21–22",
            note: "Finding no guards along the eastern battlements, Rake passes through Worry Gate and descends into the frightened lower tiers.",
            refs: [4, 5],
          },
          {
            id: "rake/gadrobi-sacrifice",
            place: "Gadrobi Crossroads",
            label: "Slaying Hood and facing Traveller",
            locator: "Ch. 21–23",
            note: "At an unremarkable Gadrobi intersection, Rake beheads Hood into Dragnipur and intentionally falls to Traveller’s blade to open Mother Dark’s return.",
            refs: [4, 5],
          },
          {
            id: "rake/two-ox-procession",
            place: "Two-Ox Gate",
            label: "Tens of thousands follow the ox cart",
            locator: "Ch. 24",
            note: "To the ringing of city bells and cries of Great Ravens, Caladan Brood guides the ox cart bearing Rake out through Two-Ox Gate.",
            refs: [5],
          },
          {
            id: "rake/great-barrow",
            place: "Great Barrow of Anomander Rake",
            label: "Brood raises the lakeside capstone barrow",
            locator: "Ch. 24 & Epilogue",
            note: "Beyond Two-Ox Gate near Lake Azur, Brood wakes Tennes to shape a burial hill and split the earth with a vast capstone.",
            refs: [5, 6],
          },
        ],
      },
      {
        name: "Traveller, Karsa Orlong & Samar Dev",
        major: true,
        tint: "#9c3b24",
        time: "Book Four · Vengeance at the crossroads",
        refs: [5],
        note: "Approaching along Lamatath Road under Darujhistan’s crimson glow, Traveller enters the city to confront Anomander Rake while Karsa slays a Hound of Light and Samar Dev guards the Azath.",
        stops: ["Lamatath Road", "Cutter Road Gate", "Gadrobi Crossroads", "Finnest House", "Worrytown"],
        visits: [
          {
            id: "traveller/plain-march",
            place: "Lamatath Road",
            label: "Marching north under crimson skies",
            locator: "Ch. 22",
            note: "With Darujhistan’s blue glow turned pulsing crimson to the north, Traveller marches relentlessly across the Dwelling Plain ahead of Karsa and Samar Dev.",
            refs: [5],
          },
          {
            id: "traveller/south-gate",
            place: "Cutter Road Gate",
            label: "Pushing past fleeing refugees",
            locator: "Ch. 22",
            note: "Turning aside from a shattered southern portal, Traveller and Karsa press through panicked crowds into the burning lower streets.",
            refs: [5],
          },
          {
            id: "traveller/rake-duel",
            place: "Gadrobi Crossroads",
            label: "Dragnipur against Vengeance",
            locator: "Ch. 23",
            note: "In a blinding clash watched by five Hounds of Shadow, Traveller kills Anomander Rake and weeps upon realizing the Lord’s chosen sacrifice.",
            refs: [5],
          },
          {
            id: "traveller/finnest-aftermath",
            place: "Finnest House",
            label: "Samar Dev and Karsa near the Azath",
            locator: "Ch. 23",
            note: "After Karsa beheads a marauding Hound of Light, Samar Dev tends the stunned survivors as the Finnest House anchors the night.",
            refs: [5],
          },
          {
            id: "traveller/hills-departure",
            place: "Worrytown",
            label: "Leaving alone into the Gadrobi Hills",
            locator: "Ch. 24",
            note: "Past Worrytown’s shanties, Dassem Ultor climbs the first ridge of the Gadrobi Hills alone while Darujhistan’s funeral bells toll behind him.",
            refs: [5],
          },
        ],
      },
      {
        name: "Spinnock Durav & High King Kallor",
        major: true,
        tint: "#4c5f3e",
        time: "Book Four · Stand at the four torches",
        refs: [4, 5],
        note: "Sighting Darujhistan northwest from Lamatath Road, Kallor is barred all night by Spinnock Durav at the Four-Torch Crossroads before retiring bitterly to a Worrytown tavern.",
        stops: ["Lamatath Road", "Four-Torch Crossroads", "Gadrobi Ridge", "Worrytown"],
        visits: [
          {
            id: "spinnock/kallor-lamatath",
            place: "Lamatath Road",
            label: "Sighting the Gadrobi Hills from the plain",
            locator: "Ch. 20",
            note: "Halting at the northern edge of the grassy plain, High King Kallor studies the worn ridges of the Gadrobi Hills ahead and turns northwest toward Darujhistan’s distant glow.",
            refs: [4],
          },
          {
            id: "spinnock/four-torch-duel",
            place: "Four-Torch Crossroads",
            label: "Holding the High King until Rake’s hour",
            locator: "Ch. 22–23",
            note: "Beneath four iron torches framing the country junction, Tiste Andii champion Spinnock Durav trades shattering blows all night against Kallor’s notched greatsword until he feels Anomander Rake fall.",
            refs: [5],
          },
          {
            id: "spinnock/orfantal-ridge",
            place: "Gadrobi Ridge",
            label: "Kallor slays the dragon Orfantal",
            locator: "Ch. 23",
            note: "Snatched skyward in dragon talons above the Gadrobi Hills after breaking past Spinnock, bleeding Kallor wrenches his sword free and thrusts deep into Orfantal’s throat.",
            refs: [5],
          },
          {
            id: "spinnock/worrytown-tavern",
            place: "Worrytown",
            label: "Drinking alone as funeral bells toll",
            locator: "Ch. 24",
            note: "Refusing to watch the grieving procession inside Darujhistan, mail-clad Kallor broods alone inside a dingy Worrytown tavern over the hollow cost of his survival.",
            refs: [5],
          },
        ],
      },
      {
        name: "Cutter, Challice & Gorlas Vidikas",
        tint: "#7a5182",
        time: "Book One – Book Four · Return, fire & reckoning",
        refs: [1, 2, 3, 4, 5],
        note: "Returning to the Phoenix Inn, Cutter visits the headstone yard near Challice’s High Markets, kills Gorlas Vidikas after Murillio’s murder, and reaches the Finnest House as Vidikas Estate burns.",
        stops: ["Phoenix Inn", "Daru High Market", "Vidikas Estate", "Gadrobi Crossroads", "Finnest House"],
        visits: [
          {
            id: "cutter/phoenix-return",
            place: "Phoenix Inn",
            label: "Haunted homecoming and Rallick’s wound",
            locator: "Ch. 5 & 13",
            note: "Returning to Darujhistan no longer the innocent thief Crokus, Cutter half-carries bleeding Rallick Nom back through the Phoenix Inn doorway and later collapses upstairs in exhaustion.",
            refs: [1, 2],
          },
          {
            id: "cutter/headstone-market",
            place: "Daru High Market",
            label: "Headstone yard six streets from Challice",
            locator: "Ch. 11",
            note: "While restless Lady Challice saunters through the nearby High Markets below the gallows, Cutter stands six streets away staring at carved stone gods in a mason’s monument yard.",
            refs: [2],
          },
          {
            id: "cutter/vidikas-reckoning",
            place: "Vidikas Estate",
            label: "Affair, Gorlas’s death and tower flames",
            locator: "Ch. 15, 21 & 23",
            note: "After a bitter liaison with Challice and avenging Murillio by cutting down Gorlas Vidikas on the western ridge, Cutter rides toward Vidikas Estate as Challice climbs its burning tower.",
            refs: [3, 4, 5],
          },
          {
            id: "cutter/gadrobi-hounds",
            place: "Gadrobi Crossroads",
            label: "Losing the lance amid Hounds of Light",
            locator: "Ch. 23–24",
            note: "Dismounting amidst panic in the lower streets where Great Ravens wheel over Rake’s fall, Cutter loses his lance to the undead Seguleh Second and draws knives against charging Hounds of Light.",
            refs: [5],
          },
          {
            id: "cutter/finnest-survival",
            place: "Finnest House",
            label: "Dragged clear into the Azath’s refuge",
            locator: "Ch. 24",
            note: "Pulled back from a Hound’s lunge by Antsy while Barathol’s war-axe meets the beast, Cutter survives the convergence and rejoins Scillara beside the sheltering Azath grounds.",
            refs: [5],
          },
        ],
      },
      {
        name: "Murillio & Harllo",
        tint: "#b87a24",
        time: "Book Two – Book Four · The western mines",
        refs: [1, 2, 3, 4, 5],
        note: "After young Harllo runs out through Two-Ox Gate past Maiten to the western Eldra iron mines, Murillio follows to free him and falls in Gorlas Vidikas’s rigged duel before Harllo escapes home.",
        stops: ["Phoenix Inn", "Two-Ox Gate", "Maiten Shanty Town", "Eldra Iron Mines Road", "Two-Ox Gate"],
        visits: [
          {
            id: "harllo/phoenix-promise",
            place: "Phoenix Inn",
            label: "Murillio vows to find Stonny’s son",
            locator: "Ch. 9",
            note: "Stepping between Stonny and an angry caller at the inn, aging swordsman Murillio learns young Harllo has vanished and quietly consults Kruppe before riding out to search.",
            refs: [2],
          },
          {
            id: "harllo/two-ox-flight",
            place: "Two-Ox Gate",
            label: "Fleeing Snell out the western portal",
            locator: "Ch. 7 & 9",
            note: "Sprinting out through Two-Ox Gate onto the raised western cobbles, little Harllo is pursued down the hillside track by his vicious foster-brother Snell and left for slavers.",
            refs: [1, 2],
          },
          {
            id: "harllo/maiten-road-search",
            place: "Maiten Shanty Town",
            label: "Following slaver tracks past Maiten",
            locator: "Ch. 7 & 15",
            note: "Past the crooked timber huts beyond the Maiten bridge, captive Harllo is hauled west in a mine cart while Murillio scours the pauper pits and western roads for word of the boy.",
            refs: [1, 3],
          },
          {
            id: "harllo/eldra-mines-duel",
            place: "Eldra Iron Mines Road",
            label: "Chuffs tunnels and Murillio’s fatal duel",
            locator: "Ch. 9, 13 & 17",
            note: "Befriended by overseer Bainisk in the subterranean Eldra workings of Chuffs, Harllo waits as Murillio arrives to ransom him and falls to Gorlas Vidikas’s rigged rapier duel on the ridge.",
            refs: [2, 3],
          },
          {
            id: "harllo/two-ox-homecoming",
            place: "Two-Ox Gate",
            label: "Returning through the funeral crowd",
            locator: "Ch. 24",
            note: "Slipping back through Two-Ox Gate against tens of thousands following Rake’s ox cart, Harllo reaches Stonny’s doorstep and finally wins his mother’s tearful gaze.",
            refs: [5],
          },
        ],
      },
      {
        name: "Barathol Mekhar, Scillara & Chaur",
        tint: "#3e7068",
        time: "Book One – Book Four · Harbor, forge & Hounds",
        refs: [0, 1, 2, 3, 5],
        note: "Landing at Lowstone Pier, Barathol sets up his smithy in Gadrobi District while Scillara guides Duiker to the Phoenix Inn; on the final night they battle Hounds of Light toward Finnest House.",
        stops: ["Lowstone Pier", "Phoenix Inn", "Barathol’s Forge", "Finnest House"],
        visits: [
          {
            id: "barathol/lowstone-arrival",
            place: "Lowstone Pier",
            label: "Disembarking from Spite’s vessel",
            locator: "Ch. 3",
            note: "Crowds along Lowstone Pier hush as Sister Spite’s strange foreign ship eases to the pilings, setting Barathol, Scillara, gentle Chaur, and Cutter ashore in festival-lit Darujhistan.",
            refs: [0],
          },
          {
            id: "barathol/phoenix-duiker",
            place: "Phoenix Inn",
            label: "Scillara brings the historian to the inn",
            locator: "Ch. 5 & 9",
            note: "Leaving Barathol to hunt for an honest trade, Scillara walks Imperial historian Duiker to the Phoenix Inn and learns why K’rul’s old marines stare at Barathol as if seeing Kalam’s ghost.",
            refs: [1, 2],
          },
          {
            id: "barathol/gadrobi-smithy",
            place: "Barathol’s Forge",
            label: "Anvil, arrest and Chaur’s stone",
            locator: "Ch. 15, 17 & 23",
            note: "Having opened a whitesmith’s forge in Gadrobi and been briefly jailed by city order, Barathol is freed by rampaging Hounds while Chaur retrieves his master’s war-axe and hurls a stone at Pallid.",
            refs: [3, 5],
          },
          {
            id: "barathol/finnest-defence",
            place: "Finnest House",
            label: "Sweeping axe before the Azath thicket",
            locator: "Ch. 23–24",
            note: "Guiding an uneasy ox along Coll’s garden lane into the primordial thicket behind Finnest House, Barathol later charges a white Hound with his broad axe to avenge Chaur’s wound.",
            refs: [5],
          },
        ],
      },
      {
        name: "Picker, Blend & Antsy (K’rul’s Bar)",
        tint: "#8a4a3a",
        time: "Book One – Book Three · Cellar secrets",
        refs: [0, 2, 3],
        note: "Stalked through the alley south of Borthen Park on her run from the Lakefront market, Picker returns to K’rul’s Bar, uncovers twelve pickled Seguleh, and questions Raest at Finnest House.",
        stops: ["Lakefront Quays", "Borthen Park", "K’rul’s Belfry", "Finnest House"],
        visits: [
          {
            id: "picker/lakefront-flatbread",
            place: "Lakefront Quays",
            label: "Pushing through festival crowds for flatbread",
            locator: "Ch. 1",
            note: "Cursing her bar’s shortage of Rhivi flatbread on a raucous fête night, retired marine Picker elbows through drunken Lakefront stalls while Assassin Dester Thrin picks up her trail.",
            refs: [0],
          },
          {
            id: "picker/borthen-ambush",
            place: "Borthen Park",
            label: "Cutting down Dester Thrin in the alley",
            locator: "Ch. 1",
            note: "Cutting past Borthen Park into the narrow dark passage beside Third Tier Wall Armoury, Picker turns the tables on her black-cloaked stalker and leaves him bleeding on the cobbles.",
            refs: [0],
          },
          {
            id: "picker/kruls-cellar-seguleh",
            place: "K’rul’s Belfry",
            label: "Sharpers in the taproom and pickled Seguleh",
            locator: "Ch. 11, 13 & 15",
            note: "After Antsy hurls Moranth sharpers into attacking Guild killers and the survivors bury comrades beneath the dirt floor, Picker and Duiker examine a preserved Seguleh warrior pulled from cellar casks.",
            refs: [2, 3],
          },
          {
            id: "picker/raest-parley",
            place: "Finnest House",
            label: "Calling upon Lord Raest behind Coll’s estate",
            locator: "Ch. 15",
            note: "Walking through Coll’s rear grounds to seek Ganoes Paran’s counsel, Picker and nervous Sergeant Antsy are admitted indoors by the gaunt, dry-humoured Jaghut lich Raest.",
            refs: [3],
          },
        ],
      },
      {
        name: "Mappo Runt, Iskaral Pust & Gaz",
        tint: "#5c4d3c",
        time: "Book One – Book Four · Temples, alleys & contracts",
        refs: [0, 1, 2, 3, 4],
        note: "While Gaz prowls alleys around the Blue Ball Tavern for Hood’s altar, Pust invades Sordiko Qualm’s Temple of Shadow, Mappo visits the Temple of Burn, and Humble Measure schemes at Eldra.",
        stops: ["Blue Ball Tavern", "Temple of Shadow", "Temple of Burn", "Lakefront Quays", "Eldra Iron Mongers"],
        visits: [
          {
            id: "mappo/gaz-blue-ball",
            place: "Blue Ball Tavern",
            label: "Gaz stalks back alleys above the docks",
            locator: "Ch. 5",
            note: "Storming away from his wife Thordy toward the reeking tenements around the Blue Ball Tavern, grim killer Gaz hunts lone victims down Gadrobi lanes to feed Hood’s hidden altar.",
            refs: [1],
          },
          {
            id: "mappo/pust-shadow-temple",
            place: "Temple of Shadow",
            label: "Pust claims Sordiko Qualm’s octagonal shrine",
            locator: "Ch. 5",
            note: "Fleeing snarling shadows down an alley, High Priest Iskaral Pust bangs upon the niche-carved octagonal Temple of Shadow and demands seniority over startled priestess Sordiko Qualm.",
            refs: [1],
          },
          {
            id: "mappo/burn-temple-warning",
            place: "Temple of Burn",
            label: "Descending rainwater stairs to Burn’s Gate",
            locator: "Ch. 5 & 7",
            note: "Led past graffiti-scrawled limestone walls down flooded steps, Trell warrior Mappo Runt hears the sorrowful High Priest warn of poison, cold, and Ardatha’s web on his quest for Icarium.",
            refs: [1],
          },
          {
            id: "mappo/lakefront-escort",
            place: "Lakefront Quays",
            label: "Skirting the terrace wall toward Lakefront",
            locator: "Ch. 7",
            note: "Guided away from the temple quarter by Burn’s dolorous priest, Mappo descends into Lakefront District beneath Second Tier Wall before turning west toward the Gadrobi docks.",
            refs: [1],
          },
          {
            id: "mappo/humble-measure-eldra",
            place: "Eldra Iron Mongers",
            label: "Vault records and iron-trade schemes",
            locator: "Ch. 3 & 17",
            note: "Inside the walled forge compound north of Two-Ox Gate, half-Rhivi iron magnate Humble Measure consults six-century crypt records and plots with ambitious council factions to bend Darujhistan.",
            refs: [0, 3],
          },
        ],
      },
    ],
  };

  const ost = {
    title: "Orb Sceptre Throne",
    series: "Novels of the Malazan Empire",
    limits: "Charts the Darujhistan crisis of the Tyrant’s return, Seguleh march, and Moranth bombardment. Campaigns at Moon’s Spawn’s wreckage and the southern Lamatath lie beyond the city frame.",
    sources: [
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 1–3",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 5–9",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 10–14",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 15–18",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 19–21 & Epilogue",
    ],
    routes: [
      {
        name: "Torvald Nom & Moranth Quorls",
        major: true,
        tint: "#2e6d9e",
        time: "Book I – Book III · Flight over the tiers",
        refs: [0, 1, 2, 4],
        note: "Serving as Captain of Vorcan’s Guard at Nom Manor, Torvald sails out across Lake Azur and returns on Galene’s Moranth quorl to bombard the Tyrant’s pale Orb atop Majesty Hill.",
        stops: ["Nom Manor", "Gadrobi Harbor", "The Mole", "Majesty Hill"],
        visits: [
          {
            id: "torvald/nom-manor",
            place: "Nom Manor",
            label: "Guard captain in a hushed city",
            locator: "Ch. 5",
            note: "Walking through unnaturally quiet streets from Nom Manor toward the Second Tier Way, Torvald hears the unfamiliar tramp of marching soldiers.",
            refs: [1],
          },
          {
            id: "torvald/lake-crossing",
            place: "Gadrobi Harbor",
            label: "Watching the stepped tiers at dawn",
            locator: "Ch. 10",
            note: "Aboard a crowded cargo deck crossing Lake Azur, Torvald watches Darujhistan’s terraced cliffs glow pink and gold up to Majesty Hill.",
            refs: [2],
          },
          {
            id: "torvald/mole-skimming",
            place: "The Mole",
            label: "Quorl chevron skimming harbor masts",
            locator: "Ch. 19",
            note: "Strapped behind Galene’s quorl saddle with four cussers, Torvald skims just above coastal bark masts and vaults over Second Tier Wall.",
            refs: [4],
          },
          {
            id: "torvald/orb-bombardment",
            place: "Majesty Hill",
            label: "Bombarding the Tyrant’s pale Orb",
            locator: "Ch. 19",
            note: "Tilting sideways above Majesty Hill’s wooded park, Torvald hurls Moranth cussers onto the shimmering dome shielding Majesty Hall.",
            refs: [4],
          },
        ],
      },
      {
        name: "The Seguleh Army (Jan & the Second)",
        major: true,
        tint: "#8e2d2d",
        time: "Book II – Book III · March up Cutter Lake Road",
        refs: [2, 3, 4],
        note: "Crossing the ruined canals of Lamatath Road and the Dwelling Plain, the Seguleh stride through Cutter Road Gate along Second Tier Way to seize Majesty Hall.",
        stops: ["Lamatath Road", "Cutter Lake Road", "Cutter Road Gate", "Salt Walk", "Majesty Hill"],
        visits: [
          {
            id: "seguleh/lamatath-plain",
            place: "Lamatath Road",
            label: "Old songs across the ruined plain",
            locator: "Ch. 12",
            note: "Striding north across dry ancient canal-beds from the plains of Lamatath, Jan measures the sun-baked flats against Seguleh lays that still remembered irrigated orchards.",
            refs: [2],
          },
          {
            id: "seguleh/cutter-turnip-dust",
            place: "Cutter Lake Road",
            label: "Sweeping past Grisp Falaunt’s shack",
            locator: "Ch. 12",
            note: "Raising clouds of yellow ochre dust outside the southern shanties, masked ranks jog past impoverished turnip-farmer Grisp Falaunt along Cutter Lake Road without breaking stride.",
            refs: [2],
          },
          {
            id: "seguleh/cutter-gate-alarm",
            place: "Cutter Road Gate",
            label: "Watchtower alarm at the rebuilt gate",
            locator: "Ch. 12",
            note: "As watchtower horns blare above newly rebuilt Cutter Road Gate, startled guards drop a Lamatath wood-dealer’s robes and watch silent ranks pour straight into the city.",
            refs: [2],
          },
          {
            id: "seguleh/second-tier-scrolls",
            place: "Salt Walk",
            label: "Clerk’s scrolls scattered over Second Tier",
            locator: "Ch. 12",
            note: "Bounding effortlessly along the broad Second Tier Way beside Salt Walk, the army sends a startled clerk’s trampled scrolls fluttering over the terrace wall toward Lake Azur.",
            refs: [2],
          },
          {
            id: "seguleh/majesty-garrison",
            place: "Majesty Hill",
            label: "Occupying the Great Hall at sunset",
            locator: "Ch. 12, 18–19",
            note: "Brushing past stunned citizens into sunset-lit Majesty Hall, Jan faces golden-masked courtiers and later withdraws his surviving warriors onto the hill until the Second dismisses them.",
            refs: [2, 3, 4],
          },
        ],
      },
      {
        name: "Humble Measure & the Tyrant’s Excavation",
        tint: "#6e4472",
        time: "Book I – Book III · Eldra foundry to Great Hall",
        refs: [0, 1, 2, 4],
        note: "Bankrolled from Eldra Iron Mongers, Scholar Ebbin is dragged to Despot’s Barbican beside Hinter’s ghost as torchlit trenches encircle Majesty Hall for the Legate’s usurpation.",
        stops: ["Eldra Iron Mongers", "Despot’s Barbican", "Hinter’s Tower", "Majesty Hill"],
        visits: [
          {
            id: "excavation/eldra-commission",
            place: "Eldra Iron Mongers",
            label: "Scholar Ebbin meets the iron magnate",
            locator: "Ch. 2",
            note: "Crossing soot-smeared mule rails and spark-showered forge hangars, Scholar Ebbin climbs polished stairs to receive Humble Measure’s guarded commission near Cutter Town Gate.",
            refs: [0],
          },
          {
            id: "excavation/barbican-summons",
            place: "Despot’s Barbican",
            label: "Aman drags Ebbin to the ruined arch",
            locator: "Ch. 2–3",
            note: "After evening guard Arfan walks his quiet post around the cracked ruin, hunched mage Aman hauls terrified Ebbin atop Despot’s Barbican to await the awakening master.",
            refs: [0],
          },
          {
            id: "excavation/hinters-shade",
            place: "Hinter’s Tower",
            label: "The sorcerer’s wraith stirs in the archway",
            locator: "Ch. 2–3",
            note: "Among the abandoned ruins on Hinter’s Tower Hill, the hollow-eyed ghost of the dead sorcerer manifests within the broken archway and greets Aman as the Tyrant draws near.",
            refs: [0],
          },
          {
            id: "excavation/majesty-trench",
            place: "Majesty Hill",
            label: "Scarred grounds and the Legate’s audience",
            locator: "Ch. 9–10 & 19",
            note: "Broad back-filled excavation trenches slash across Majesty Hill’s gravel paths and hedges as the usurping Legate abandons council debate to hold court inside the Great Hall.",
            refs: [1, 2, 4],
          },
        ],
      },
      {
        name: "Kruppe, Rallick Nom & the Bridgeburners",
        tint: "#b87a24",
        time: "Book I – Epilogue · Siege of K’rul’s & Great Hall",
        refs: [0, 1, 2, 3, 4],
        note: "Spindle checks the abandoned stonework by the Mole and helps barricade K’rul’s Bar while Kruppe outdances the Legate in the Great Hall and Rallick greets sunrise on Majesty Hill.",
        stops: ["Phoenix Inn", "The Mole", "K’rul’s Belfry", "Majesty Hill"],
        visits: [
          {
            id: "ost-bb/phoenix-gas-trap",
            place: "Phoenix Inn",
            label: "Kruppe’s corner table and Rallick’s warning",
            locator: "Ch. 1, 7 & 21",
            note: "While Kruppe banters with Jess over dried fruit, Rallick overhears rumours of Majesty Hill diggings at his table before Krute shouts warning of a gas-leak trap—and Kruppe returns at journey’s end.",
            refs: [0, 1, 4],
          },
          {
            id: "ost-bb/mole-wreckage",
            place: "The Mole",
            label: "Spindle surveys abandoned harbor stonework",
            locator: "Ch. 17",
            note: "Walking to the paved waterfront green where The Mole begins, Bridgeburner mage Spindle inspects the collapsed Tyrant construction works now occupied by shanty squatters.",
            refs: [3],
          },
          {
            id: "ost-bb/kruls-bar-siege",
            place: "K’rul’s Belfry",
            label: "Barricaded windows against Aman’s Seguleh",
            locator: "Ch. 8, 13–14",
            note: "Hammering timber slats across K’rul’s Bar windows, Blend and Spindle loose crossbow bolts at Aman’s advancing Seguleh until K’rul’s own undead Seguleh emerge to break the siege.",
            refs: [1, 2],
          },
          {
            id: "ost-bb/great-hall-dance",
            place: "Majesty Hill",
            label: "Kruppe’s dance and Rallick’s dawn bench",
            locator: "Ch. 19–21",
            note: "While Rallick watches from a high window above the Great Hall, waving-handkerchief Kruppe dances past the bolt-riddled Legate’s claws until the tyrant collapses; next morning Rallick shares sunrise on a hilltop bench.",
            refs: [4],
          },
        ],
      },
      {
        name: "Caladan Brood & Ambassador Aragan",
        tint: "#4c5f3e",
        time: "Book II – Book III · Vigil west of the Maiten",
        refs: [3, 4],
        note: "While Aragan and Fist K’ess entrench west of the Maiten River watching Darujhistan’s blue glow dim, Caladan Brood keeps quiet vigil beside Rake’s Barrow near Maiten.",
        stops: ["Eldra Iron Mines Road", "Maiten Shanty Town", "Great Barrow of Anomander Rake"],
        visits: [
          {
            id: "brood/west-foothills-rally",
            place: "Eldra Iron Mines Road",
            label: "Aragan joins Fist K’ess’s shield wall",
            locator: "Ch. 17",
            note: "Leading horses ashore toward the misty western foothills past Rhivi outriders, Ambassador Aragan gallops to Fist K’ess’s ridge-line regulars as they endure devastating Seguleh charges.",
            refs: [3],
          },
          {
            id: "brood/maiten-trenches",
            place: "Maiten Shanty Town",
            label: "Entrenching west of the Maiten River",
            locator: "Ch. 18–19",
            note: "Halting his battered column west of the Maiten, Aragan orders Fist K’ess to dig defensive lines and watches quorls stoop overhead as explosions flash across Darujhistan’s dimmed blue haze.",
            refs: [3, 4],
          },
          {
            id: "brood/rake-barrow-vigil",
            place: "Great Barrow of Anomander Rake",
            label: "Warlord’s tent beside the lakeside barrow",
            locator: "Ch. 18",
            note: "Just inland from Lake Azur beside the great mound he raised for Anomander Rake, Caladan Brood parts his tent flap into the darkening dusk to watch the city’s silent crisis.",
            refs: [3],
          },
        ],
      },
    ],
  };

  return [gotm, tth, ost];
}

// ---------------------------------------------------------------------------
// 6. SHEET ASSEMBLY & DETERMINISTIC WRITE
// ---------------------------------------------------------------------------
function buildSheet() {
  return {
    id: "malazan-darujhistan",
    title: "Malazan",
    name: "Darujhistan · The City of Blue Fire",
    author: "Steven Erikson & Ian C. Esslemont",
    category: "Fantasy",
    layout: "urban",
    preview: [20, 16, 1360, 928],
    geography: {
      chart: "land",
      survey: true,
      allEstimated: true,
      climate: "none",
      symbolScale: 0.48,
      compass: [102, 112],
      cartouche: [1192, 74],
      scale: {
        label: "DARUJHISTAN · SCHEMATIC",
        units: "mi",
        width: 140,
      },
    },
    note: "North-up schematic urban survey of Darujhistan on the southern shore of Lake Azur across Gardens of the Moon, Toll the Hounds, and Orb Sceptre Throne. Four stepped terrace tiers climb eastward from Gadrobi Harbor and Marsh District through Lakefront and Daru Districts to Higher Estates, crowned by Majesty Hill, Despot’s Barbican, K’rul’s Belfry, and the Azath Finnest House in Simtal’s rear garden. West of Two-Ox Gate lie the Maiten River, Maiten Shanty Town, and Anomander Rake’s Barrow; east of Worry Gate rise Worrytown, the Gadrobi Hills, Raest’s Jaghut Barrow, and the Four-Torch Crossroads; south stretches the Dwelling Plain. Exact street courses and lot outlines are schematic.",
    sources: [
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 5–7",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 11–18",
      "Steven Erikson, Gardens of the Moon (Tor, 2004), Ch. 20–24 & Epilogue",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 1–7",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 9–17",
      "Steven Erikson, Toll the Hounds (Tor, 2008), Ch. 19–24 & Epilogue",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 1–9",
      "Ian C. Esslemont, Orb Sceptre Throne (Tor, 2012), Ch. 10–21 & Epilogue",
    ],
    scene: buildScene(),
    land: buildLand(),
    places: buildPlaces(),
    passages: buildPassages(),
    books: buildBooks(),
  };
}

function main() {
  const outDir = path.resolve(process.argv[2] || DEFAULT_OUT);
  const sheet = buildSheet();
  const res = writeSheet(outDir, sheet);
  fs.writeFileSync(path.join(outDir, "STAGE"), "live\n");
  let dirBytes = 0;
  for (const f of fs.readdirSync(outDir)) {
    if (f.endsWith(".json")) dirBytes += fs.statSync(path.join(outDir, f)).size;
  }
  const routes = sheet.books.reduce((n, b) => n + b.routes.length, 0);
  const stops = sheet.books.reduce((n, b) => n + b.routes.reduce((m, r) => m + r.stops.length, 0), 0);
  console.log(
    `Wrote ${res.spec}\n` +
      `  dirBytes : ${dirBytes.toLocaleString("en")} B\n` +
      `  plateSVG : ${res.bytes.toLocaleString("en")} B / ${res.limit.toLocaleString("en")} B (${Math.round((res.bytes / res.limit) * 100)}%)\n` +
      `  blocks   : ${sheet.land.blocks.length}, roads: ${sheet.land.roads.length}\n` +
      `  places   : ${Object.keys(sheet.places.settlements).length} settlements, ${Object.keys(sheet.places.details).length} details\n` +
      `  journeys : ${routes} routes, ${stops} stops, ${sheet.passages.length} passages`,
  );
}

if (require.main === module) main();
module.exports = { buildSheet };
