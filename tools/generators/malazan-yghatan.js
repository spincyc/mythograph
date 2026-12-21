#!/usr/bin/env node
// Deterministic generator for the urban siege & under-city survey of Y’Ghatan
// (The Bonehunters & Night of Knives): data/malazan-yghatan/
// Usage: node tools/generators/malazan-yghatan.js [outputDir]
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { round, ring, dice, smooth, rough } = require("../kit/shapes");
const { writeSheet } = require("../kit/write");

const REPO = path.resolve(__dirname, "../..");
const OUT_DIR = process.argv[2] ? path.resolve(process.argv[2]) : path.join(REPO, "data/malazan-yghatan");

// ── Geometry helpers ────────────────────────────────────────────────────────
const r1 = (n) => round(n);
const pt = (x, y) => [r1(x), r1(y)];
const rectPoly = (x, y, w, h) => [pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)];

function octagon(cx, cy, r, rotDeg = 22.5) {
  const out = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i * 45 + rotDeg) * Math.PI) / 180;
    out.push(pt(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  return out;
}

function circlePoly(cx, cy, rx, ry = rx, n = 16) {
  return ring(cx, cy, rx, ry, n).map(([x, y]) => pt(x, y));
}

function rotatedPoly(cx, cy, w, h, angleDeg, rand, j = 2.4, fiveSided = false) {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  const hw = w * 0.5, hh = h * 0.5;
  const base = fiveSided
    ? [[-hw, -hh], [hw * 0.35, -hh], [hw, -hh * 0.15], [hw, hh], [-hw, hh]]
    : [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
  return base.map(([lx, ly]) => {
    const jx = (rand() - 0.5) * 2 * j;
    const jy = (rand() - 0.5) * 2 * j;
    const rx = lx * cos - ly * sin + cx + jx;
    const ry = lx * sin + ly * cos + cy + jy;
    return pt(rx, ry);
  });
}

function dogleg(a, b, rand, segs = 3, amp = 6) {
  const pts = [pt(a[0], a[1])];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const sway = (rand() - 0.5) * 2 * amp;
    pts.push(pt(a[0] + dx * t + nx * sway, a[1] + dy * t + ny * sway));
  }
  pts.push(pt(b[0], b[1]));
  return pts;
}

function pointInBox(p, [x0, y0, x1, y1]) {
  return p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
}

function pointInCircle(p, cx, cy, r) {
  return Math.hypot(p[0] - cx, p[1] - cy) <= r;
}

function archBand(cx, yBot, rx, ry, thick, n = 10) {
  const outer = [], inner = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (Math.PI * i) / n;
    outer.push(pt(cx + Math.cos(a) * rx, yBot + Math.sin(a) * ry));
  }
  for (let i = n; i >= 0; i--) {
    const a = Math.PI + (Math.PI * i) / n;
    inner.push(pt(cx + Math.cos(a) * (rx - thick), yBot + Math.sin(a) * (ry - thick)));
  }
  return [...outer, ...inner];
}

function organicContour(pts, amp = 3.2, seed = 101, step = 10) {
  const sm = smooth(pts, step, true);
  return rough(sm, { amp, seed }).map(([x, y]) => pt(x, y));
}

// Inset a convex/near-convex polygon inward by margin `m` along each corner bisector
function insetPoly(poly, m = 4.5) {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length;
  const cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  return poly.map(([x, y]) => {
    const dx = cx - x, dy = cy - y;
    const d = Math.hypot(dx, dy) || 1;
    const step = Math.min(m, d * 0.36);
    return pt(x + (dx / d) * step, y + (dy / d) * step);
  });
}

// Build a crooked Seven Cities quarter mesh: every street runs strictly along shared bent edges
// and every irregular 4-to-6-vertex adobe block sits strictly inset inside its cell (ZERO road/block crossings!).
function buildOrganicQuarter({
  x0, x1, y0, y1, cols, rows, rand,
  jitterX = 8.5, jitterY = 7.5,
  gutter = 4.6,
  skipCell = () => false,
  civicCell = () => false,
  splitRate = 0.28,
}) {
  const grid = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    const row = [];
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      let px = x0 + (x1 - x0) * u;
      let py = y0 + (y1 - y0) * v;
      // Organic Seven Cities labyrinth bend — no street straight for > 30 paces
      const innerX = c > 0 && c < cols;
      const innerY = r > 0 && r < rows;
      if (innerX) px += Math.sin(v * Math.PI * 1.6 + c) * 6.5 + (rand() - 0.5) * 2 * jitterX;
      if (innerY) py += Math.cos(u * Math.PI * 1.5 + r) * 5.5 + (rand() - 0.5) * 2 * jitterY;
      row.push(pt(px, py));
    }
    grid.push(row);
  }

  // Shared edge midpoints so adjacent blocks and streets conform identically without crossings
  const hMid = [];
  for (let r = 0; r <= rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) {
      const a = grid[r][c], b = grid[r][c + 1];
      const sway = (r > 0 && r < rows) ? (rand() - 0.5) * 4.4 : (rand() - 0.5) * 1.6;
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      row.push(pt((a[0] + b[0]) * 0.5 + (-dy / len) * sway, (a[1] + b[1]) * 0.5 + (dx / len) * sway));
    }
    hMid.push(row);
  }
  const vMid = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c <= cols; c++) {
      const a = grid[r][c], b = grid[r + 1][c];
      const sway = (c > 0 && c < cols) ? (rand() - 0.5) * 4.4 : (rand() - 0.5) * 1.6;
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      row.push(pt((a[0] + b[0]) * 0.5 + (-dy / len) * sway, (a[1] + b[1]) * 0.5 + (dx / len) * sway));
    }
    vMid.push(row);
  }

  const qRoads = [];
  const qBlocks = [];
  const centers = [];

  // Horizontal street segments along mesh edges
  for (let r = 0; r <= rows; r++) {
    let seg = [];
    for (let c = 0; c < cols; c++) {
      const active = (r > 0 && !skipCell(r - 1, c)) || (r < rows && !skipCell(r, c));
      if (active) {
        if (!seg.length) seg.push(grid[r][c]);
        seg.push(hMid[r][c], grid[r][c + 1]);
      } else if (seg.length >= 2) {
        qRoads.push({ kind: r === 0 || r === rows ? "avenue" : "street", points: seg, minZoom: 1 });
        seg = [];
      } else seg = [];
    }
    if (seg.length >= 2) qRoads.push({ kind: r === 0 || r === rows ? "avenue" : "street", points: seg, minZoom: 1 });
  }

  // Vertical street segments along mesh edges
  for (let c = 0; c <= cols; c++) {
    let seg = [];
    for (let r = 0; r < rows; r++) {
      const active = (c > 0 && !skipCell(r, c - 1)) || (c < cols && !skipCell(r, c));
      if (active) {
        if (!seg.length) seg.push(grid[r][c]);
        seg.push(vMid[r][c], grid[r + 1][c]);
      } else if (seg.length >= 2) {
        qRoads.push({ kind: c === 0 || c === cols ? "avenue" : "street", points: seg, minZoom: 1 });
        seg = [];
      } else seg = [];
    }
    if (seg.length >= 2) qRoads.push({ kind: c === 0 || c === cols ? "avenue" : "street", points: seg, minZoom: 1 });
  }

  // Irregular chamfered/split adobe blocks strictly inside each bounded cell
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (skipCell(r, c)) continue;
      const p0 = grid[r][c], p1 = grid[r][c + 1], p2 = grid[r + 1][c + 1], p3 = grid[r + 1][c];
      const mt = hMid[r][c], mb = hMid[r + 1][c], ml = vMid[r][c], mr = vMid[r][c + 1];
      const isCivic = civicCell(r, c);
      const cellCenter = pt((p0[0] + p1[0] + p2[0] + p3[0]) * 0.25, (p0[1] + p1[1] + p2[1] + p3[1]) * 0.25);
      centers.push({ r, c, pt: cellCenter });

      if (!isCivic && rand() < splitRate) {
        // Split cell into two organic compounds separated by an interior crooked alley (never crossing blocks!)
        const horiz = rand() < 0.5;
        if (horiz) {
          const midA = pt((ml[0] + mr[0]) * 0.5, (ml[1] + mr[1]) * 0.5 + (rand() - 0.5) * 3.0);
          qBlocks.push({ kind: "district", hatch: "diagonal", points: insetPoly([p0, mt, p1, mr, midA, ml], gutter), minZoom: 1 });
          qBlocks.push({ kind: "district", hatch: "horizontal", points: insetPoly([ml, midA, mr, p2, mb, p3], gutter), minZoom: 1 });
          qRoads.push({ kind: "lane", points: [ml, midA, mr], minZoom: 1 });
        } else {
          const midA = pt((mt[0] + mb[0]) * 0.5 + (rand() - 0.5) * 3.0, (mt[1] + mb[1]) * 0.5);
          qBlocks.push({ kind: "district", hatch: "horizontal", points: insetPoly([p0, mt, midA, mb, p3, ml], gutter), minZoom: 1 });
          qBlocks.push({ kind: "district", hatch: "diagonal", points: insetPoly([mt, p1, mr, p2, mb, midA], gutter), minZoom: 1 });
          qRoads.push({ kind: "lane", points: [mt, midA, mb], minZoom: 1 });
        }
      } else {
        // Chamfered 5-to-6 vertex organic Seven Cities compound inset cleanly from all 4 bent edges
        const poly = insetPoly([p0, mt, p1, mr, p2, mb, p3, ml], isCivic ? gutter + 0.6 : gutter);
        // Optional subtle corner bevel for architectural variety
        const pts = isCivic
          ? [poly[0], poly[2], poly[4], poly[6]]
          : [poly[0], poly[1], poly[2], poly[3], poly[4], poly[5], poly[6], poly[7]];
        qBlocks.push({
          kind: isCivic ? "civic" : "district",
          hatch: isCivic ? "cross" : (r + c) % 2 === 0 ? "diagonal" : "horizontal",
          points: pts,
          minZoom: 1,
        });
      }
    }
  }

  return { roads: qRoads, blocks: qBlocks, grid, centers };
}

// Tapered ancient First Empire amphora with narrow neck, curved twin handles, and domed Jaghut iron lid
function honeyAmphora(cx, yBase, scale = 1, tint = "#7ca7bc") {
  const s = scale;
  const body = [
    pt(cx - 2.6 * s, yBase),
    pt(cx - 5.2 * s, yBase - 6.5 * s),
    pt(cx - 5.6 * s, yBase - 13.5 * s),
    pt(cx - 4.4 * s, yBase - 18.2 * s),
    pt(cx - 2.2 * s, yBase - 20.6 * s),
    pt(cx - 2.1 * s, yBase - 24.4 * s),
    pt(cx - 2.8 * s, yBase - 25.4 * s),
    pt(cx + 2.8 * s, yBase - 25.4 * s),
    pt(cx + 2.1 * s, yBase - 24.4 * s),
    pt(cx + 2.2 * s, yBase - 20.6 * s),
    pt(cx + 4.4 * s, yBase - 18.2 * s),
    pt(cx + 5.6 * s, yBase - 13.5 * s),
    pt(cx + 5.2 * s, yBase - 6.5 * s),
    pt(cx + 2.6 * s, yBase),
  ];
  // Domed Jaghut iron glyph-lid sealed over the narrow lip
  const lid = [
    pt(cx - 3.2 * s, yBase - 25.2 * s),
    pt(cx - 2.5 * s, yBase - 27.6 * s),
    pt(cx, yBase - 28.4 * s),
    pt(cx + 2.5 * s, yBase - 27.6 * s),
    pt(cx + 3.2 * s, yBase - 25.2 * s),
  ];
  const structs = [
    { points: body, kind: "glass", hatch: "none", tint },
    { points: lid, kind: "metal", hatch: "none", tint: "#5d656b" },
  ];
  const lns = [
    // Twin graceful curved amphora loop handles from narrow neck to rounded shoulder
    { kind: "wall", weight: 0.72, points: [pt(cx - 2.2 * s, yBase - 23.6 * s), pt(cx - 5.8 * s, yBase - 21.8 * s), pt(cx - 6.2 * s, yBase - 18.2 * s), pt(cx - 4.8 * s, yBase - 15.8 * s)] },
    { kind: "wall", weight: 0.72, points: [pt(cx + 2.2 * s, yBase - 23.6 * s), pt(cx + 5.8 * s, yBase - 21.8 * s), pt(cx + 6.2 * s, yBase - 18.2 * s), pt(cx + 4.8 * s, yBase - 15.8 * s)] },
    // Subtle neck collar band
    { kind: "wall", weight: 0.48, points: [pt(cx - 2.3 * s, yBase - 20.8 * s), pt(cx + 2.3 * s, yBase - 20.8 * s)] },
  ];
  return { structs, lns };
}

// ── Panel geometry constants ────────────────────────────────────────────────
const PANEL_X = 950;

// ── Land layer (Left Urban Survey Panel: x 14..944, y 14..946) ──────────────
function buildLand() {
  const rand = dice(116407);

  // Outer arid desert ground across the left urban panel
  const deserts = [
    [[14, 14], [944, 14], [944, 946], [14, 946]],
  ];

  // Organic multi-vertex olive groves ("City of the Olive Groves") outside the tell walls
  const forests = [
    organicContour([[54, 466], [96, 452], [144, 462], [158, 502], [148, 548], [108, 568], [62, 554], [46, 512]], 4.2, 111, 12),
    organicContour([[66, 594], [106, 582], [148, 592], [154, 628], [134, 654], [88, 658], [56, 634]], 3.8, 127, 11),
    organicContour([[798, 254], [846, 242], [898, 254], [916, 294], [896, 334], [844, 344], [796, 318], [790, 282]], 4.4, 139, 12),
    organicContour([[802, 468], [852, 458], [904, 472], [918, 512], [894, 544], [844, 550], [800, 524], [794, 492]], 4.0, 151, 12),
  ];

  // Topographic relief: Northern Ridge, tell escarpment slopes, western odhan,
  // eastern wadis, and Old Cemetery guldindha hill
  const hills = [
    // Northern ridge where Faradan Sort and Sinn keep watch
    [[188, 92], [312, 74], [462, 66], [624, 74], [768, 96]],
    [[254, 124], [388, 108], [534, 104], [678, 114], [786, 134]],
    // Steep tell escarpment flanks around the ancient six-layer mound
    [[244, 184], [492, 174], [736, 186]],
    [[174, 258], [164, 434], [180, 620]],
    [[786, 254], [796, 430], [788, 616]],
    [[232, 686], [316, 690]],
    [[556, 686], [738, 678]],
    // Western odhan ridges & dry slopes
    [[44, 166], [96, 214], [132, 242]],
    [[36, 376], [92, 396], [126, 430]],
    [[42, 704], [108, 728], [148, 756]],
    [[46, 846], [128, 868], [192, 888]],
    // Eastern stony spurs & dry wadis
    [[828, 152], [894, 186], [926, 224]],
    [[846, 368], [902, 390], [928, 424]],
    [[848, 574], [896, 614], [924, 664]],
    [[836, 694], [894, 720], [926, 758]],
    // Old Cemetery hill north of the southern approach road
    [[744, 754], [794, 742], [848, 758]],
    [[738, 838], [824, 864], [902, 886]],
  ];

  const roads = [];
  const blocks = [];

  // ── 1. Faceted Malazan-built sloping outer walls (with South Wall Breach) ──
  const wallSegs = [
    // North wall (faceted ancient tell edge; sealed North Gate at x=492)
    [[250, 228], [326, 218], [404, 214], [478, 212]],
    [[506, 212], [588, 214], [664, 220], [728, 228]],
    // East wall (sealed East Gate at y=426)
    [[746, 242], [756, 326], [760, 412]],
    [[760, 440], [762, 532], [752, 620]],
    // West wall (sealed Lothal / West Gate at y=434)
    [[220, 248], [206, 338], [200, 420]],
    [[200, 448], [206, 542], [216, 630]],
    // South wall — west stub up to Crump’s Breach (50 paces east of SW Bastion)
    [[230, 644], [278, 648], [320, 650]],
    // South wall — east side from shattered South Gate to SE Bastion
    [[536, 648], [642, 644], [740, 636]],
    // Inner keep compound wall of Falah’d’s Palace
    [[434, 466], [562, 466], [562, 548], [508, 548]],
    [[476, 548], [434, 548], [434, 466]],
    // Fortified outer wall around the Temple of the Queen of Dreams (south wall raised cleanly to y=358!)
    [[432, 254], [552, 254], [566, 294], [556, 352], [510, 358]],
    [[476, 358], [428, 352], [418, 294], [432, 254]],
  ];
  for (const pts of wallSegs) roads.push({ kind: "wall", points: pts, minZoom: 1 });

  // ── 2. Oil-mined siege trench ringing the base of the tel (2 paces wide) ──
  const trenchSegs = [
    [[218, 196], [358, 188], [492, 184], [634, 188], [766, 196]],
    [[778, 212], [786, 426], [778, 654]],
    [[192, 214], [180, 434], [190, 666]],
    [[204, 676], [328, 680], [434, 682], [546, 678], [764, 668]],
  ];
  for (const pts of trenchSegs) roads.push({ kind: "track", points: pts, minZoom: 1 });

  // ── 3. External highways & siege roads ──
  roads.push(
    // West Road to Lothal (evacuation exodus & Temul’s Wickan watch)
    { kind: "highway", name: "West Road to Lothal", points: [[200, 434], [156, 404], [134, 344], [94, 286], [54, 212], [22, 152]], minZoom: 1 },
    // South Approach Road (Malazan camp & road to Ugarat ford)
    { kind: "highway", name: "South Approach Road", points: [[522, 652], [496, 712], [442, 766], [354, 796], [284, 838], [218, 888], [154, 938]], minZoom: 1 },
    // Eastern caravan track through olive groves
    { kind: "road", points: [[762, 426], [818, 430], [858, 434], [936, 464]], minZoom: 1 },
    // Northern track skirting the ridge
    { kind: "track", points: [[94, 286], [194, 168], [346, 134], [534, 118], [728, 146], [848, 224], [858, 434]], minZoom: 1 },
    // Camp tracks linking command tent, marine camp, hospital, and barrows
    { kind: "road", points: [[354, 796], [492, 792], [624, 784], [792, 768]], minZoom: 1 },
    { kind: "road", points: [[354, 796], [268, 800], [194, 804]], minZoom: 1 },
    { kind: "road", points: [[476, 712], [608, 728], [624, 784]], minZoom: 1 },
    { kind: "road", points: [[476, 712], [356, 744], [354, 796]], minZoom: 1 },
    { kind: "road", points: [[624, 784], [718, 744], [808, 636], [858, 434]], minZoom: 1 },
    { kind: "track", points: [[354, 796], [406, 846], [452, 888]], minZoom: 1 },
    // Subterranean crawl surface projection line (Temple north to North Tell Cliff)
    { kind: "track", points: [[492, 304], [504, 266], [516, 222], [526, 178], [534, 142]], minZoom: 1 },
  );

  // ── 4. Crooked Seven Cities Quarters: streets run STRICTLY between inset adobe blocks! ──
  const nwQ = buildOrganicQuarter({
    x0: 218, x1: 410, y0: 234, y1: 424, cols: 4, rows: 4, rand,
    jitterX: 7.5, jitterY: 6.5, gutter: 4.5, splitRate: 0.25,
    skipCell: (r, c) => (r === 0 && c === 0), // Fourth Bastion ruins
    civicCell: (r, c) => (r === 1 && c === 2),
  });
  const swQ = buildOrganicQuarter({
    x0: 218, x1: 422, y0: 444, y1: 626, cols: 4, rows: 4, rand,
    jitterX: 7.5, jitterY: 6.5, gutter: 4.5, splitRate: 0.30,
    skipCell: (r, c) => (r === 3 && c >= 2) || (r === 2 && c === 2), // Breach crater & Ambush Plaza
    civicCell: (r, c) => (r === 0 && c === 2),
  });
  const neQ = buildOrganicQuarter({
    x0: 574, x1: 744, y0: 234, y1: 418, cols: 3, rows: 4, rand,
    jitterX: 7.5, jitterY: 6.5, gutter: 4.6, splitRate: 0.28,
    civicCell: (r, c) => (r === 1 && c === 0),
  });
  const midEQ = buildOrganicQuarter({
    x0: 574, x1: 746, y0: 438, y1: 528, cols: 3, rows: 2, rand,
    jitterX: 6.5, jitterY: 5.5, gutter: 4.5, splitRate: 0.20,
    civicCell: (r, c) => (r === 0 && c === 0) || (r === 1 && c === 1),
  });

  roads.push(...nwQ.roads, ...swQ.roads, ...neQ.roads, ...midEQ.roads);
  blocks.push(...nwQ.blocks, ...swQ.blocks, ...neQ.blocks, ...midEQ.blocks);

  // ── 5. Central Monument Connectors & Six-Way Oil Alley Radial Quarter (ZERO block crossings!) ──
  // Central avenues wrapping cleanly around Temple, Market Plaza, Palace, and Gate approaches (ZERO block crossings!)
  const centralAvenues = [
    [[210, 434], [312, 434], [416, 434], [452, 424], [494, 418]],
    [[750, 426], [662, 428], [574, 428], [536, 422], [494, 418]],
    [[492, 220], [492, 254]],
    [[494, 358], [494, 394]],
    [[494, 449], [492, 466]],
    [[422, 434], [426, 496], [426, 554], [492, 554]],
    [[568, 428], [568, 496], [568, 554], [492, 554]],
    [[492, 554], [492, 594], [522, 646]],
    [[426, 554], [422, 586], [398, 608]],
  ];
  for (const pts of centralAvenues) roads.push({ kind: "avenue", points: pts, minZoom: 1 });

  // Six-Way Oil Alley hub [612, 572]: 6 crooked radiating spokes with 6 inset wedge blocks STRICTLY between spokes!
  const hub = [612, 572];
  const spokes = [
    [576, 544], // NW spoke to Palace corner
    [624, 532], // N spoke to mid-east quarter
    [680, 542], // NE spoke
    [676, 588], // SE spoke
    [618, 628], // S spoke
    [556, 608], // SW spoke toward South Gate
  ];
  // Outer perimeter ring joining the 6 spoke ends
  for (let i = 0; i < 6; i++) {
    const a = spokes[i], b = spokes[(i + 1) % 6];
    const midS = pt((hub[0] + a[0]) * 0.5 + (i % 2 ? 2.5 : -2.5), (hub[1] + a[1]) * 0.5 + (i % 2 ? -2.0 : 2.0));
    roads.push({ kind: "avenue", points: [hub, midS, a], minZoom: 1 });
    roads.push({ kind: "street", points: [a, b], minZoom: 1 });
    // Wedge block strictly inside triangle (hub, a, b), clipped clear of the open six-way intersection center!
    const hA = pt(hub[0] + (a[0] - hub[0]) * 0.34, hub[1] + (a[1] - hub[1]) * 0.34);
    const hB = pt(hub[0] + (b[0] - hub[0]) * 0.34, hub[1] + (b[1] - hub[1]) * 0.34);
    blocks.push({
      kind: i === 2 ? "civic" : "district",
      hatch: i % 2 === 0 ? "diagonal" : "horizontal",
      points: insetPoly([hA, a, b, hB], 4.8),
      minZoom: 1,
    });
  }
  // Eastern flank blocks between Six-Way Oil Alley and the East Wall (x: 682..744, y: 538..628)
  const seFlank = buildOrganicQuarter({
    x0: 684, x1: 744, y0: 536, y1: 626, cols: 1, rows: 2, rand,
    jitterX: 4.0, jitterY: 4.5, gutter: 4.4, splitRate: 0.0,
  });
  roads.push(...seFlank.roads);
  blocks.push(...seFlank.blocks);
  roads.push({ kind: "street", points: [[676, 588], [684, 582]], minZoom: 1 });
  roads.push({ kind: "street", points: [[618, 628], [684, 626]], minZoom: 1 });

  // Clean south-central & north-strip blocks strictly inside their avenue corridors
  blocks.push(
    { kind: "civic", hatch: "cross", points: insetPoly([[430, 558], [486, 558], [486, 594], [430, 594]], 4.0), minZoom: 1 },
    { kind: "district", hatch: "diagonal", points: insetPoly([[498, 558], [556, 558], [542, 602], [498, 596]], 4.2), minZoom: 1 },
    { kind: "district", hatch: "horizontal", points: insetPoly([[416, 222], [484, 220], [484, 248], [420, 248]], 3.8), minZoom: 1 },
    { kind: "district", hatch: "diagonal", points: insetPoly([[500, 220], [566, 222], [562, 248], [500, 248]], 3.8), minZoom: 1 },
  );

  // Dedicated civic footprints (Market Arcades, Gatehouses)
  blocks.push(
    { kind: "civic", hatch: "cross", points: rectPoly(456, 394, 74, 12), minZoom: 1 },
    { kind: "civic", hatch: "cross", points: rectPoly(458, 438, 70, 11), minZoom: 1 },
    { kind: "civic", hatch: "cross", points: rectPoly(480, 206, 24, 12), minZoom: 1 },
    { kind: "civic", hatch: "cross", points: rectPoly(194, 422, 14, 24), minZoom: 1 },
    { kind: "civic", hatch: "cross", points: rectPoly(752, 414, 14, 24), minZoom: 1 },
  );

  // Organic multi-vertex Olive Grove & Old Cemetery contours (visible in BOTH Parchment AND Ink!)
  for (const grovePoly of forests) {
    blocks.push({ kind: "cemetery", hatch: "none", points: grovePoly, minZoom: 1 });
  }
  const cemeteryContour = organicContour(
    [[748, 766], [768, 748], [804, 744], [836, 756], [848, 778], [826, 796], [782, 798], [750, 786]],
    3.6, 173, 10,
  );
  blocks.push({ kind: "cemetery", hatch: "diagonal", points: cemeteryContour, minZoom: 1 });

  return {
    coast: [],
    lakes: [],
    rivers: [],
    ridges: [],
    hills,
    forests,
    deserts,
    marshes: [],
    roads,
    blocks,
  };
}

// ── Bespoke Architectural Structures & Lines (Both Panels! Monochrome-Clean Ink!) ─
// NOTE: Using "interior" / "metal" / "roof" / "glass" with explicit Parchment tints ensures
// rich warm desert & fire tones in Parchment AND crisp pure grayscale copperplate in Ink!
function buildScene() {
  const structures = [];
  const lines = [];

  // ══════════════════════════════════════════════════════════════════════════
  // LEFT PANEL ARCHITECTURAL ENGRAVINGS (x < 944)
  // ══════════════════════════════════════════════════════════════════════════

  // 1. FOUR CORNER BASTIONS + 8 INTERMEDIATE BALLISTA WALL TOWERS (12 ballistae total!)
  const bastions = [
    { cx: 216, cy: 642, intact: true },  // SW Bastion
    { cx: 752, cy: 634, intact: true },  // SE Bastion
    { cx: 740, cy: 228, intact: true },  // NE Bastion
    { cx: 232, cy: 232, intact: false }, // NW Fourth Bastion (abandoned over ruins!)
  ];
  for (const b of bastions) {
    if (b.intact) {
      structures.push({ points: rectPoly(b.cx - 15, b.cy - 15, 30, 30), kind: "metal", hatch: "cross", tint: "#d6c3a1" });
      // Broken marble statue pedestal of Scalissara at center
      structures.push({ points: rectPoly(b.cx - 5, b.cy - 5, 10, 10), kind: "roof", hatch: "none", tint: "#b99d73" });
    } else {
      // Un-rebuilt ruined Fourth Bastion: jagged broken footings + hollow dark pit
      structures.push({
        points: [[216, 246], [218, 218], [248, 216], [246, 228], [234, 228], [232, 244]],
        kind: "roof",
        hatch: "diagonal",
        tint: "#b8a382",
      });
      structures.push({
        points: [[234, 232], [246, 232], [244, 244], [234, 242]],
        kind: "metal",
        hatch: "cross",
        tint: "#917d61",
      });
    }
  }
  // 8 intermediate flanking wall watchtowers along the four curtains (total 12 ballista positions)
  const wallTowers = [
    [364, 216], [624, 218],
    [206, 336], [206, 540],
    [756, 326], [760, 532],
    [276, 648], [642, 644],
  ];
  for (const [tx, ty] of wallTowers) {
    structures.push({ points: rectPoly(tx - 6.5, ty - 6.5, 13, 13), kind: "metal", hatch: "none", tint: "#d2be9a" });
  }

  // 2. ARCHITECTURAL RUBBLE BREACH CRATER, YELLOW-BIRD TILE FLOOR & CHARRED FIRE-TUNNEL MOUTH
  const craterOuter = rough(
    [[320, 648], [346, 626], [392, 622], [448, 622], [504, 628], [528, 648], [502, 666], [434, 670], [364, 666], [326, 660]],
    { amp: 4.0, seed: 707 },
  );
  const craterInner = rough(
    [[344, 648], [376, 632], [436, 632], [492, 640], [482, 658], [418, 662], [358, 656]],
    { amp: 2.6, seed: 709 },
  );
  structures.push(
    { points: craterOuter, kind: "roof", hatch: "cross", tint: "#cca273" },
    { points: craterInner, kind: "metal", hatch: "diagonal", tint: "#b98c5c" },
    // Exposed slanted ancient floor with painted yellow birds in flight
    { points: [[376, 632], [418, 628], [424, 648], [382, 652]], kind: "interior", hatch: "diagonal", tint: "#ebd18c" },
    // Broken sheared masonry wall stubs & tumbled tenement debris flanking Crump’s Breach
    { points: [[312, 630], [336, 624], [342, 644], [318, 648]], kind: "metal", hatch: "brick", tint: "#bfa27c" },
    { points: [[322, 650], [338, 646], [346, 658], [328, 662]], kind: "roof", hatch: "cross", tint: "#ab8e6a" },
    { points: [[506, 626], [532, 624], [538, 644], [512, 646]], kind: "metal", hatch: "brick", tint: "#bfa27c" },
    { points: [[494, 648], [514, 644], [518, 658], [498, 660]], kind: "roof", hatch: "cross", tint: "#ab8e6a" },
    // Sinn’s recessed charred tunnel mouth carved cleanly through the breach rubble (zero vertical baton!)
    {
      points: [[432, 626], [462, 626], [468, 642], [465, 664], [438, 664], [435, 642]],
      kind: "roof",
      hatch: "cross",
      tint: "#7e7164",
    },
    {
      points: [[438, 630], [456, 630], [460, 662], [442, 662]],
      kind: "interior",
      hatch: "none",
      tint: "#dcd2c2",
    },
    // Flared arched stone-rubble portal mouth facing south toward the pickets
    { points: archBand(451, 664, 13, 8, 3.8, 8), kind: "metal", hatch: "none", tint: "#6f6458" },
  );
  lines.push(
    { kind: "wall", weight: 1.25, points: [[438, 626], [440, 646], [442, 664]] },
    { kind: "wall", weight: 1.25, points: [[456, 626], [458, 646], [460, 664]] },
    // Subtle dotted corridor lines leading south from Sinn’s charred mouth across the trench toward Camp North Pickets
    { kind: "guide", weight: 0.9, points: [[445, 664], [454, 686], [466, 704]] },
    { kind: "guide", weight: 0.9, points: [[457, 664], [466, 684], [476, 702]] },
  );

  // 3. FALAH’D’S PALACE COMPOUND, THRONE ROOM, GRAND MAETH & COLLAPSED SOUTH TOWER
  structures.push(
    { points: rectPoly(436, 468, 124, 78), kind: "interior", hatch: "none", tint: "#efe3ca" },
    { points: rectPoly(448, 474, 82, 34), kind: "metal", hatch: "cross", tint: "#d2bc97" },
    { points: rectPoly(440, 512, 24, 28), kind: "metal", hatch: "diagonal", tint: "#d8c5a3" },
    { points: rectPoly(512, 512, 24, 28), kind: "metal", hatch: "diagonal", tint: "#d8c5a3" },
    // Collapsed South Tower (swayed & sheared when Crump blew the wall)
    { points: circlePoly(446, 536, 12, 12, 12), kind: "roof", hatch: "cross", tint: "#b78b63" },
    // Grand Maeth cylindrical olive-oil vat attached to the Palace east flank
    { points: circlePoly(552, 504, 16, 16, 16), kind: "metal", hatch: "cross", tint: "#d6a063" },
    { points: circlePoly(552, 504, 10, 10, 14), kind: "roof", hatch: "none", tint: "#c58447" },
  );
  lines.push(
    { kind: "wall", weight: 1.5, points: [[474, 548], [474, 558]] },
    { kind: "wall", weight: 1.5, points: [[510, 548], [510, 558]] },
  );

  // 4. TEMPLE OF THE QUEEN OF DREAMS (TEMPLE OF SCALISSARA) + 7 LESSER DOMED TEMPLES
  structures.push({
    points: [[434, 256], [550, 256], [564, 294], [554, 354], [430, 354], [420, 294]],
    kind: "interior",
    hatch: "none",
    tint: "#f1e6d2",
  });
  structures.push(
    { points: octagon(492, 304, 26, 22.5), kind: "metal", hatch: "cross", tint: "#cfb790" },
    { points: octagon(492, 304, 17, 22.5), kind: "roof", hatch: "none", tint: "#e3cfa6" },
    { points: circlePoly(492, 296, 6.2, 6.2, 12), kind: "water", hatch: "none" },
  );
  const sevenHolies = [
    [454, 336], [440, 302], [456, 270], [492, 262], [528, 272], [544, 304], [530, 336],
  ];
  for (const [hx, hy] of sevenHolies) {
    structures.push(
      { points: circlePoly(hx, hy, 9.5, 9.5, 12), kind: "metal", hatch: "diagonal", tint: "#d8c39f" },
      { points: circlePoly(hx, hy, 5.2, 5.2, 10), kind: "roof", hatch: "none", tint: "#c5ac84" },
    );
  }
  lines.push({
    kind: "guide",
    weight: 0.9,
    points: [[492, 366], [468, 352], [446, 322], [446, 286], [472, 268], [512, 270], [534, 296], [516, 322], [492, 328]],
  });

  // 5. TWELVE CYLINDRICAL MAETHGARA OLIVE-OIL STORAGE TOWERS (seated cleanly inside adobe compounds!)
  const maethgara = [
    [292, 304, 8.2], [386, 306, 8.0], [244, 354, 8.0], [344, 356, 8.8],
    [292, 398, 8.2], [386, 398, 8.0], [296, 472, 8.5], [348, 468, 8.8],
    [292, 560, 8.2], [608, 462, 8.5], [662, 464, 8.5], [648, 564, 8.2],
  ];
  for (const [mx, my, mr] of maethgara) {
    structures.push(
      { points: circlePoly(mx, my, mr, mr, 12), kind: "metal", hatch: "cross", tint: "#d8a468" },
      { points: circlePoly(mx, my, mr * 0.52, mr * 0.52, 10), kind: "roof", hatch: "none", tint: "#c48448" },
    );
  }

  // 6. MINIATURE OLIVE GROVE TREES & OLD CEMETERY GULDINDHA TREES + MIDDEN MOUND
  const oliveTrees = [
    [72, 486, 4.8], [96, 474, 4.0], [122, 480, 4.6], [140, 496, 3.8],
    [68, 524, 4.2], [92, 536, 5.0], [118, 544, 4.2], [136, 526, 3.6],
    [82, 608, 4.6], [108, 600, 4.0], [134, 612, 4.8], [94, 636, 4.2], [122, 638, 3.8],
    [814, 272, 4.6], [842, 264, 4.0], [872, 272, 4.8], [894, 296, 4.2],
    [822, 306, 4.4], [856, 318, 4.8], [882, 318, 3.8],
    [816, 488, 4.6], [848, 478, 4.2], [880, 488, 4.8], [896, 510, 3.8],
    [830, 522, 4.4], [864, 526, 4.6],
  ];
  for (const [ox, oy, or] of oliveTrees) {
    structures.push({ points: circlePoly(ox, oy, or, or * 0.92, 8), kind: "interior", hatch: "none", tint: "#b7bc92" });
  }
  const guldindha = [[764, 766, 4.4], [786, 756, 4.8], [812, 762, 4.2], [828, 776, 3.8], [776, 782, 4.0]];
  for (const [gx, gy, gr] of guldindha) {
    structures.push({ points: circlePoly(gx, gy, gr, gr, 7), kind: "roof", hatch: "none", tint: "#9ea37c" });
  }
  // Barrow-sized rubbish midden beside the Old Cemetery where Bottle finds Coltaine's potsherd
  structures.push({ points: organicContour([[800, 776], [818, 772], [826, 784], [812, 792], [798, 786]], 1.4, 211, 6), kind: "metal", hatch: "diagonal", tint: "#bca986" });

  // 7. SUBTERRANEAN ESCAPE LINE ON SURFACE PLAN & STONE-LINED SEWAGE TRENCHES
  lines.push(
    {
      kind: "thread",
      weight: 1.35,
      points: [[492, 304], [498, 274], [512, 240], [520, 198], [528, 160], [534, 130]],
    },
    // Subtle earthy stone-lined sewage trenches from Y’Ghatan to the Sixteen Barrows (NOT blue canals!)
    { kind: "guide", weight: 1.0, points: [[546, 662], [542, 728], [512, 796], [472, 858]] },
    { kind: "guide", weight: 1.0, points: [[558, 662], [554, 730], [522, 800], [484, 858]] },
  );

  // 8. MALAZAN SIEGE PICKETS, COMMAND PAVILIONS & HOSPITAL TENTS
  lines.push(
    { kind: "wall", weight: 1.4, points: [[262, 712], [312, 704], [362, 714], [412, 704], [442, 710]] },
    { kind: "wall", weight: 1.4, points: [[504, 712], [556, 704], [612, 714], [668, 704], [716, 710]] },
  );
  const tents = [
    [340, 788, 28, 16, true], [312, 796, 16, 10, false], [376, 796, 16, 10, false],
    [324, 814, 16, 10, false], [352, 816, 18, 10, false],
    [594, 774, 15, 10, false], [616, 774, 15, 10, false], [638, 774, 15, 10, false],
    [602, 792, 15, 10, false], [626, 792, 15, 10, false], [650, 792, 15, 10, false],
    [164, 794, 24, 14, true], [198, 794, 24, 14, true],
    [172, 816, 18, 11, false], [202, 816, 18, 11, false],
  ];
  for (const [tx, ty, tw, th, big] of tents) {
    structures.push({
      points: rectPoly(tx, ty, tw, th),
      kind: big ? "metal" : "interior",
      hatch: "none",
      tint: big ? "#e6d5b4" : "#f4ecdc",
    });
    // Crisp pitched tent roof ridge line
    lines.push({ kind: "wall", weight: 0.55, points: [[tx + 2, ty + th * 0.5], [tx + tw - 2, ty + th * 0.5]] });
  }

  // 9. SIXTEEN ORGANICALLY STAGGERED LIMESTONE BARROWS HALF A LEAGUE SOUTH (incl. Barrow of Dassem Ultor!)
  // Varied lengths, subtle hillside slope stagger, beveled 6-vertex limestone tumulus silhouettes & ridge spines
  const barrowSpecs = [
    // Upper slope row (8 barrows; index 3 is Dassem Ultor's central monumental cenotaph)
    [282, 868, 30, 10.5, -2.5, false],
    [328, 864, 28, 10.0, 1.8, false],
    [374, 867, 32, 10.5, -1.5, false],
    [426, 864, 38, 13.5, 0.5, true],   // Barrow of Dassem Ultor!
    [478, 867, 29, 10.2, 2.2, false],
    [522, 863, 33, 10.8, -2.0, false],
    [568, 868, 30, 10.0, 1.5, false],
    [614, 864, 31, 10.5, -3.0, false],
    // Lower slope row (8 staggered barrows following desert rise)
    [268, 892, 31, 10.5, 2.0, false],
    [314, 895, 29, 10.0, -2.2, false],
    [360, 891, 33, 10.8, 1.4, false],
    [408, 896, 30, 10.2, -1.6, false],
    [458, 893, 32, 10.6, 2.4, false],
    [506, 896, 28, 10.0, -2.5, false],
    [554, 892, 33, 10.5, 1.2, false],
    [602, 895, 30, 10.2, -1.8, false],
  ];
  for (const [cx, cy, bw, bh, deg, isDassem] of barrowSpecs) {
    const rad = (deg * Math.PI) / 180;
    const cos = Math.cos(rad), sin = Math.sin(rad);
    const hw = bw * 0.5, hh = bh * 0.5;
    const xf = (lx, ly) => pt(cx + lx * cos - ly * sin, cy + lx * sin + ly * cos);
    // Beveled 6-vertex limestone tumulus footprint
    const tumulus = [
      xf(-hw + 3.2, -hh), xf(hw - 3.2, -hh), xf(hw, 0),
      xf(hw - 3.2, hh), xf(-hw + 3.2, hh), xf(-hw, 0),
    ];
    structures.push({
      points: tumulus,
      kind: isDassem ? "roof" : "metal",
      hatch: "diagonal",
      tint: isDassem ? "#bda176" : "#d3c09e",
    });
    // Pitched stone roof crest + hip lines
    lines.push(
      { kind: "wall", weight: isDassem ? 0.72 : 0.52, points: [xf(-hw + 5, 0), xf(hw - 5, 0)] },
      { kind: "wall", weight: 0.38, points: [xf(-hw + 5, 0), xf(-hw + 3.2, -hh)] },
      { kind: "wall", weight: 0.38, points: [xf(hw - 5, 0), xf(hw - 3.2, hh)] },
    );
  }
  // Toppled statue pedestal & shattered stone fragments atop the Barrow of Dassem Ultor
  structures.push(
    { points: rectPoly(422, 861, 8, 6), kind: "interior", hatch: "cross", tint: "#9b8362" },
    { points: [[433, 863], [438, 861], [439, 866], [434, 867]], kind: "roof", hatch: "none", tint: "#a99270" },
  );

  // ══════════════════════════════════════════════════════════════════════════
  // RIGHT PANEL: SEVEN-STRATUM BURIED UNDER-CITY CUTAWAY (x 966..1370, y 208..922)
  // Uses "interior" / "metal" / "roof" / "glass" so Ink mode renders pure copperplate!
  // ══════════════════════════════════════════════════════════════════════════

  const strataBands = [
    // Age VII (present burning city rubble)
    { pts: [[966, 298], [1260, 298], [1272, 358], [966, 358]], tint: "#e6d6b8", hatch: "diagonal", kind: "interior" },
    // Age VI (tilted chamber & buried cobblestone avenue)
    { pts: [[966, 358], [1272, 358], [1284, 420], [966, 420]], tint: "#decba9", hatch: "horizontal", kind: "metal" },
    // Age V (brick-lined ancient sewer & upper frieze wall — raised cleanly so label clears stratum border!)
    { pts: [[966, 420], [1284, 420], [1298, 506], [966, 506]], tint: "#d4be98", hatch: "brick", kind: "interior" },
    // Age IV (monumental plastered frieze wall & rough rubble shaft)
    { pts: [[966, 506], [1298, 506], [1310, 604], [966, 604]], tint: "#c8b087", hatch: "diagonal", kind: "metal" },
    // Age III (First Empire Carelbarra Honey-Jar Vault bedrock level)
    { pts: [[966, 604], [1310, 604], [1320, 732], [966, 732]], tint: "#bca278", hatch: "cross", kind: "interior" },
    // Age II (sagged cornerstone & mined looter’s tunnel)
    { pts: [[966, 732], [1320, 732], [1344, 844], [966, 844]], tint: "#ae9369", hatch: "diagonal", kind: "metal" },
    // Age I (deepest ancient tell foundations & ash scree)
    { pts: [[966, 844], [1344, 844], [1366, 882], [1366, 918], [966, 918]], tint: "#9e835c", hatch: "horizontal", kind: "roof" },
  ];
  for (const s of strataBands) {
    structures.push({ points: s.pts, kind: s.kind, hatch: s.hatch, tint: s.tint });
  }

  // Ghosted buried ruins of the six older Y’Ghatans embedded in the left strata (x: 978..1222)
  structures.push(
    // Crushed ancient archway in Age V (x: 988..1056, y: 454..504)
    { points: archBand(1024, 504, 28, 34, 8, 8), kind: "metal", hatch: "brick", tint: "#c5ad85" },
    { points: rectPoly(996, 496, 56, 8), kind: "roof", hatch: "none", tint: "#b79e76" },
    // Buried cistern vault & tilted pillars in Age IV (shifted left for clean shaft-label breathing room)
    { points: rectPoly(974, 536, 78, 54), kind: "interior", hatch: "cross", tint: "#c3aa80" },
    { points: rectPoly(986, 544, 9, 42), kind: "roof", hatch: "none", tint: "#b0966c" },
    { points: rectPoly(1009, 544, 9, 42), kind: "roof", hatch: "none", tint: "#b0966c" },
    { points: rectPoly(1032, 544, 9, 42), kind: "roof", hatch: "none", tint: "#b0966c" },
    // Collapsed buried dome silhouette in Age IV right of columns
    { points: archBand(1152, 602, 34, 30, 7, 8), kind: "interior", hatch: "diagonal", tint: "#bfa67c" },
    // Ancient masonry foundation blocks in Age I–II (tucked low-left for clean Sagged Cornerstone label clearance!)
    { points: rectPoly(976, 804, 34, 34), kind: "roof", hatch: "brick", tint: "#9e845c" },
    { points: rectPoly(988, 862, 74, 36), kind: "metal", hatch: "cross", tint: "#8f754f" },
    { points: rectPoly(1080, 874, 58, 28), kind: "metal", hatch: "brick", tint: "#917852" },
  );

  // Curved organic White Ash Scree & melted metal veins outside the North Tell Cliff (clears frame ornament!)
  structures.push({
    points: smooth([[1318, 814], [1338, 840], [1356, 868], [1364, 898], [1362, 916], [1306, 916], [1310, 876], [1314, 838]], 8, true),
    kind: "interior",
    hatch: "none",
    tint: "#f1ece0",
  });

  // Engraved Burning Temple of the Queen of Dreams on top of the tell (x: 1004..1204, y: 226..298)
  // Sharp jagged woodcut/copperplate engraved flame tongues (NO smooth cartoon lumps!)
  const leftFlameOuter = [
    [994, 298], [992, 272], [986, 256], [997, 263], [1002, 238], [1012, 255],
    [1024, 228], [1029, 250], [1044, 232], [1048, 256], [1034, 278], [1018, 298],
  ];
  const leftFlameInner = [
    [999, 298], [1000, 274], [1007, 254], [1014, 268], [1024, 246], [1030, 266], [1018, 298],
  ];
  const rightFlameOuter = [
    [1168, 264], [1178, 234], [1187, 252], [1199, 226], [1206, 250],
    [1219, 236], [1222, 260], [1232, 252], [1228, 274], [1224, 298], [1194, 298], [1174, 276],
  ];
  const rightFlameInner = [
    [1184, 298], [1186, 266], [1197, 245], [1204, 266], [1214, 252], [1218, 276], [1212, 298],
  ];
  structures.push(
    { points: leftFlameOuter, kind: "roof", hatch: "diagonal", tint: "#c95f34" },
    { points: leftFlameInner, kind: "glass", hatch: "none", tint: "#e39b42" },
    { points: rightFlameOuter, kind: "roof", hatch: "diagonal", tint: "#c95f34" },
    { points: rightFlameInner, kind: "glass", hatch: "none", tint: "#e39b42" },
    // Fortified stone drum & outer temple walls
    { points: rectPoly(1012, 260, 184, 38), kind: "metal", hatch: "brick", tint: "#d5be96" },
    // Stepped octagonal ribbed dome cupola
    { points: smooth([[1032, 260], [1044, 244], [1072, 234], [1104, 231], [1136, 234], [1164, 244], [1176, 260]], 6, true), kind: "roof", hatch: "none", tint: "#d6a462" },
    // Cutaway interior nave chamber with flanking columns & side alcove for the 16 children
    { points: rectPoly(1024, 266, 160, 30), kind: "interior", hatch: "none", tint: "#f7efe0" },
    { points: rectPoly(1046, 266, 6, 30), kind: "metal", hatch: "none", tint: "#cbb48d" },
    { points: rectPoly(1168, 266, 6, 30), kind: "metal", hatch: "none", tint: "#cbb48d" },
    // Steaming circular water pool & purple-veined marble altar
    { points: rectPoly(1124, 286, 38, 10), kind: "water", hatch: "none" },
    { points: rectPoly(1098, 282, 16, 14), kind: "roof", hatch: "none", tint: "#c5aec2" },
    // Scorching copper cover panel dragged over Cuttle’s floor pit by Corabb & Strings
    { points: rectPoly(1068, 295, 34, 4.5), kind: "metal", hatch: "none", tint: "#b87444" },
  );
  // Crisp engraved dome ribs & sharp licking fire-whorl linework (clears subtitle above!)
  lines.push(
    { kind: "wall", weight: 0.7, points: [[1104, 231], [1104, 260]] },
    { kind: "wall", weight: 0.65, points: [[1072, 234], [1068, 260]] },
    { kind: "wall", weight: 0.65, points: [[1136, 234], [1140, 260]] },
    { kind: "wall", weight: 0.6, points: [[1002, 240], [1006, 231], [1012, 229]] },
    { kind: "wall", weight: 0.6, points: [[1199, 230], [1206, 228], [1212, 232]] },
  );

  // Carved Cutaway Subterranean Passages & Vaults (bright crisp interiors!)
  structures.push(
    // 1. Temple Floor Pit & Crevasse
    { points: [[1074, 300], [1098, 300], [1108, 348], [1072, 350]], kind: "interior", hatch: "none", tint: "#f7f0e2" },
    // 2. Tilted Chamber & Buried Cobblestone Avenue (shifted cleanly inside Age VI y=358..420!)
    { points: [[1076, 348], [1132, 358], [1222, 392], [1216, 416], [1114, 386], [1068, 366]], kind: "interior", hatch: "none", tint: "#f7f0e2" },
    // 3. Brick-Lined Sewer
    { points: [[1214, 400], [1284, 428], [1282, 462], [1212, 428]], kind: "interior", hatch: "none", tint: "#f2e8d4" },
    // 4. Vertical Shaft & Glowing Spider Wall
    {
      points: [
        [1246, 460], [1288, 460], [1292, 502], [1284, 538], [1288, 576], [1278, 626],
        [1254, 626], [1250, 572], [1248, 516],
      ],
      kind: "interior",
      hatch: "none",
      tint: "#f5ecdb",
    },
    // Sheer cut-stone plastered frieze wall backing the left side of the shaft
    { points: rectPoly(1234, 460, 12, 166), kind: "metal", hatch: "brick", tint: "#d9c6a3" },
    // 5. Archway + Carelbarra Honey-Jar Vault
    { points: [[1254, 624], [1254, 652], [1232, 652], [1232, 630]], kind: "interior", hatch: "none", tint: "#f7f0e2" },
    { points: [[1096, 636], [1236, 636], [1236, 712], [1096, 712]], kind: "interior", hatch: "none", tint: "#faf3e4" },
    // Sunken Flagstone Chamber (where Bottle & Cuttle fall)
    { points: [[1006, 672], [1096, 672], [1096, 734], [1006, 734]], kind: "interior", hatch: "none", tint: "#f2e7d0" },
    // 6. Down-sloping crawlway to Sagged Cut Cornerstone
    { points: [[1036, 734], [1072, 734], [1166, 774], [1160, 804], [1052, 764]], kind: "interior", hatch: "none", tint: "#f7f0e2" },
    // Sagged Cut Foundation Cornerstone bisecting the passage
    { points: [[1112, 754], [1148, 764], [1140, 796], [1106, 784]], kind: "roof", hatch: "cross", tint: "#9e8868" },
    // 7. Sunlit Chimney Crack ascending to North Cliff face
    { points: [[1162, 778], [1264, 776], [1316, 754], [1322, 772], [1270, 804], [1162, 806]], kind: "interior", hatch: "none", tint: "#fdf8ea" },
    // 8. Mined Looter’s Pit & Angled Looter’s Tunnel out to the White Ash Scree
    { points: [[1162, 804], [1202, 804], [1214, 854], [1324, 862], [1330, 884], [1192, 878], [1174, 832]], kind: "interior", hatch: "none", tint: "#f6eee0" },
  );

  // Subtle glowing amber spider spots along the rough right wall of the Vertical Shaft
  const spiders = [[1285, 508], [1281, 526], [1284, 550], [1281, 574]];
  for (const [sx, sy] of spiders) {
    structures.push({ points: circlePoly(sx, sy, 2.3, 2.3, 6), kind: "roof", hatch: "none", tint: "#dfa340" });
  }

  // Twelve Tapered First Empire Carelbarra Honey Amphorae with narrow necks, twin handles & domed Jaghut iron lids
  const backRowX = [1114, 1136, 1158, 1180, 1202, 1222];
  for (let i = 0; i < backRowX.length; i++) {
    const a = honeyAmphora(backRowX[i], 674, 0.94, i % 2 === 0 ? "#85afc2" : "#96b8c4");
    structures.push(...a.structs);
    lines.push(...a.lns);
  }
  const frontRowX = [1108, 1130, 1152, 1174, 1196, 1218];
  for (let i = 0; i < frontRowX.length; i++) {
    const a = honeyAmphora(frontRowX[i], 708, 1.0, i % 2 === 0 ? "#78a4b8" : "#c6926c");
    structures.push(...a.structs);
    lines.push(...a.lns);
  }

  // Right Panel Architectural Lines: Surface horizon, cliff edge, wedged scabbards, rope, crawl thread
  lines.push(
    { kind: "deck", weight: 2.0, points: [[966, 298], [1260, 298], [1272, 358], [1284, 420], [1298, 506], [1310, 604], [1320, 732], [1344, 844], [1364, 882]] },
    // Three wedged sword scabbards across the vertical shaft top
    { kind: "wall", weight: 1.8, points: [[1244, 472], [1290, 472]] },
    { kind: "wall", weight: 1.2, points: [[1245, 477], [1289, 477]] },
    // Makeshift belt-and-strap climbing rope descending the vertical shaft
    { kind: "shaft", weight: 1.2, points: [[1267, 476], [1267, 620]] },
    // Shaft of daylight streaming through the kicked cornerstone & cliff chimney
    { kind: "cable", weight: 1.0, points: [[1322, 756], [1262, 788], [1164, 792]] },
    // Continuous dotted subterranean crawl path
    {
      kind: "thread",
      weight: 1.5,
      points: [
        [1086, 294], [1086, 332], [1094, 362], [1156, 396], [1258, 448],
        [1267, 482], [1267, 620], [1244, 644], [1168, 678], [1054, 706],
        [1078, 754], [1128, 780], [1186, 792], [1268, 788], [1322, 764],
      ],
    },
    // Branching dotted thread for Smiles & sixteen children through the Looter’s Tunnel
    {
      kind: "thread",
      weight: 1.2,
      points: [[1186, 792], [1198, 858], [1294, 872], [1336, 878]],
    },
  );

  return { structures, lines };
}

// ── Geography ───────────────────────────────────────────────────────────────
function buildGeography(scene) {
  return {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "none",
    symbolScale: 0.5,
    panels: { x: [PANEL_X] },
    compass: [856, 98],
    cartouche: [1170, 56],
    scale: {
      label: "SCHEMATIC · SCALES DIFFER",
      units: "paces",
      width: 120,
    },
    // Dashed firestorm ignition perimeter enclosing the burning quarters inside Y’Ghatan (curves cleanly above breach label!)
    boundaries: [
      [[242, 260], [398, 240], [588, 242], [732, 266], [740, 428], [734, 616], [536, 622], [496, 594], [344, 596], [312, 624], [234, 618], [224, 434], [242, 260]],
    ],
    structures: scene.structures,
    lines: scene.lines,
    sources: [
      "Steven Erikson, The Bonehunters (Tor), Ch. 3",
      "Steven Erikson, The Bonehunters (Tor), Ch. 4",
      "Steven Erikson, The Bonehunters (Tor), Ch. 5",
      "Steven Erikson, The Bonehunters (Tor), Ch. 6",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part I",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part II",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part III",
      "Steven Erikson, The Bonehunters (Tor), Ch. 8",
      "Steven Erikson, Deadhouse Gates (Tor), Ch. 2 & Ch. 7",
      "Steven Erikson, House of Chains (Tor), Ch. 10, Ch. 23 & Ch. 25–26",
      "Ian C. Esslemont, Night of Knives (Tor), Ch. 2 & Ch. 4",
    ],
    note:
      "Schematic two-panel siege and under-city survey of Y’Ghatan, the First Holy City of Seven Cities, drawn from Night of Knives and The Bonehunters. Scales differ between panels. Left: north-up plan of the walled tell above six buried ages, its unfinished Fourth Bastion, cylindrical maethgara oil towers, Falah’d’s Palace and Grand Maeth, the octagonal Temple of the Queen of Dreams ringed by seven domed shrines, Crump’s south-wall breach, the oil-mined trench, the Fourteenth Army’s southern camp and the Sixteen Barrows of Dassem Ultor. Right: south-to-north stratigraphic cutaway of the Bonehunters’ buried escape beneath the burning temple through the vertical shaft, Carelbarra Honey-Jar Vault and northern looter’s tunnel. Street courses and exact room bearings are estimated from the narrative.",
  };
}

// ── Places (26 Settlements + 4 Estimates + 20 Details + Titles + 7 Regions) ─
function buildPlaces() {
  const settlements = {
    // Left panel — Outer approaches, siege lines, camp & barrows
    "North Tell Cliff & Ridge": { at: [534, 118], offset: [12, -10], major: true, kind: "landmark" },
    "West Road to Lothal": { at: [94, 286], offset: [0, 18], major: true, kind: "pass" },
    "Fourth Bastion": { at: [232, 232], offset: [-14, -12], major: false, kind: "ruin" },
    "Eastern Siege Lines": { at: [856, 434], offset: [0, -14], major: false, kind: "camp" },
    "Camp North Pickets & Trenches": { at: [476, 712], offset: [14, 14], major: true, kind: "camp" },
    "Oil-Mined Trench": { at: [326, 678], offset: [-14, 14], major: false, kind: "battlefield" },
    "Adjunct’s Command Tent": { at: [354, 796], offset: [0, -18], major: true, kind: "camp" },
    "Marine & Sapper Camp": { at: [624, 784], offset: [0, 26], major: false, kind: "camp" },
    "Field Hospital & Rear Camp": { at: [194, 804], offset: [-10, -18], major: false, kind: "camp" },
    "Old Cemetery & Midden": { at: [792, 768], offset: [-10, -18], major: false, kind: "ruin" },
    "Sixteen Barrows": { at: [452, 888], offset: [0, 34], major: true, kind: "ruin" },

    // Left panel — Inside Y’Ghatan
    "Temple of the Queen of Dreams": { at: [492, 304], offset: [0, 72], major: true, kind: "temple" },
    "Market Plaza": { at: [494, 412], offset: [0, 14], major: true, kind: "landmark" },
    "Falah’d’s Palace": { at: [490, 502], offset: [-60, -14], major: true, kind: "fortress" },
    "Palace Gates": { at: [492, 550], offset: [14, 10], major: false, minZoom: 1.45, kind: "battlefield" },
    "Ambush Quarter": { at: [368, 578], offset: [-12, -10], major: false, kind: "battlefield" },
    "Six-Way Oil Alley": { at: [612, 572], offset: [12, 12], major: false, kind: "landmark" },
    "South Wall Breach": { at: [414, 646], offset: [0, -30], major: true, kind: "battlefield" },
    "South Gate": { at: [522, 648], offset: [18, -10], major: false, minZoom: 1.15, kind: "fortress" },

    // Right panel — Seven-Stratum Buried Under-City Escape Cutaway
    "Temple Floor Pit": { at: [1086, 332], offset: [-16, 12], major: true, kind: "ruin" },
    "Buried Cobblestone Avenue": { at: [1156, 396], offset: [-58, 2], major: false, kind: "ruin" },
    "Brick-Lined Sewer": { at: [1258, 448], offset: [-68, 4], major: false, kind: "ruin" },
    "Vertical Shaft & Spider Wall": { at: [1272, 546], offset: [-46, -4], major: true, kind: "pass" },
    "Carelbarra Honey-Jar Vault": { at: [1168, 678], offset: [-6, -48], major: true, kind: "temple" },
    "Sagged Cornerstone": { at: [1128, 780], offset: [-14, 28], major: false, kind: "pass" },
    "Sunlit Chimney & Looter’s Exit": { at: [1240, 788], offset: [0, -34], major: true, kind: "pass" },
  };

  const estimates = {
    "Surly’s Command Tent (First Siege)": [812, 618],
    "First Sword Battleground": [790, 526],
    "Olive-Oil Maethgara Quarter": [318, 436],
    "Eastern Plastered Tenements": [646, 376],
  };

  const details = {
    "Southwest Bastion": { at: [216, 642], minZoom: 1.8, kind: "fort", offset: [-10, 12] },
    "Southeast Bastion": { at: [752, 634], minZoom: 1.8, kind: "fort", offset: [10, 12] },
    "Northeast Bastion": { at: [740, 228], minZoom: 1.8, kind: "fort", offset: [10, -10] },
    "West Gate (Lothal Gate)": { at: [200, 434], minZoom: 1.8, kind: "fort", offset: [-10, -8] },
    "East Gate": { at: [760, 426], minZoom: 1.8, kind: "fort", offset: [10, -8] },
    "North Gate": { at: [492, 212], minZoom: 1.8, kind: "fort", offset: [10, -10] },
    "Collapsed South Tower": { at: [446, 536], minZoom: 1.9, kind: "ruin", offset: [-10, 10] },
    "Grand Maeth Oil Vat": { at: [552, 504], minZoom: 1.9, kind: "landmark", offset: [12, -8] },
    "Seven Lesser Temples": { at: [544, 304], minZoom: 1.9, kind: "landmark", offset: [12, 6] },
    "Yellow-Bird Tile Floor": { at: [404, 630], minZoom: 2.0, kind: "ruin", offset: [-10, -8] },
    "City Garrison Barracks": { at: [664, 506], minZoom: 2.0, kind: "fort", offset: [10, 8] },
    "Barrow of Dassem Ultor": { at: [434, 872], minZoom: 1.8, kind: "ruin", offset: [-10, -10] },
    "City Sewage Trenches": { at: [528, 766], minZoom: 2.2, kind: "landmark", offset: [10, 4] },
    "Sinn’s Dark Fire-Tunnel": { at: [448, 668], minZoom: 1.9, kind: "pass", offset: [10, 6] },
    "Melted Metal Veins": { at: [462, 174], minZoom: 2.0, kind: "ruin", offset: [-10, -6] },
    "Outlying Olive Groves": { at: [112, 512], minZoom: 1.9, kind: "landmark", offset: [10, 6] },
    "Steaming Pool & Copper Cover": { at: [1142, 290], minZoom: 1.9, kind: "landmark", offset: [10, -8] },
    "Three Wedged Sword Scabbards": { at: [1266, 474], minZoom: 1.9, kind: "landmark", offset: [-12, -8] },
    "Sunken Flagstone Chamber": { at: [1050, 706], minZoom: 2.0, kind: "ruin", offset: [-8, 12] },
    "Seventy-Pace Rockfall": { at: [1214, 858], minZoom: 2.0, kind: "ruin", offset: [-10, 12] },
  };

  const titles = {
    "NORTHERN RIDGE": { at: [468, 52], size: 13, angle: 0 },
    "TO LOTHAL": { at: [72, 140], size: 11, angle: -42, kind: "region" },
    "OUTLYING OLIVE GROVES": { at: [104, 514], size: 10.5, angle: 0, kind: "plain" },
    "MAETHGARA QUARTER": { at: [316, 344], size: 11, angle: 0, kind: "region" },
    "EASTERN TENEMENTS": { at: [672, 356], size: 10.5, angle: 0, kind: "region" },
    "FIRESTORM PERIMETER": { at: [660, 626], size: 10, angle: -4, kind: "warning" },
    "FOURTEENTH ARMY ENCAMPMENT": { at: [498, 838], size: 12, angle: 0, kind: "region" },
    "THE ODHAN APPROACH": { at: [130, 916], size: 10.5, angle: -24, kind: "desert" },
    "THE BURIED UNDER-CITY": { at: [1170, 210], size: 13.5, angle: 0 },
    "Seven buried ages · South to North": { at: [1170, 224], size: 9.5, angle: 0, kind: "plain" },
    "Burning Temple Dome": { at: [1104, 248], size: 9.5, angle: 0, kind: "warning" },
    "North Tell Cliff": { at: [1338, 636], size: 10, angle: 82, kind: "range" },
    "White Ash Scree": { at: [1334, 906], size: 9.0, angle: 0, kind: "plain" },
  };

  const regions = {
    "Whole Survey · Y’Ghatan & Under-City": [0, 0, 1400, 960],
    "Walled Tell & Firestorm": [150, 165, 670, 540],
    "Outer Ramparts & Siege Lines": [110, 585, 760, 360],
    "Falah’d’s Palace & Breach Streets": [275, 445, 430, 275],
    "Temple of the Queen of Dreams": [350, 215, 310, 235],
    "Buried Under-City & Honey Vault": [950, 172, 445, 780],
    "Lothal Road & Northern Ridge": [20, 36, 745, 355],
  };

  return { settlements, estimates, details, titles, regions };
}

// ── Curated Street- and Tunnel-Following Passages ───────────────────────────
function buildPassages() {
  return [
    // Cross-panel breaks (Surface <-> Under-City Cutaway)
    {
      from: "Temple of the Queen of Dreams",
      to: "Temple Floor Pit",
      directed: true,
      break: "Ch. 7 · Cuttle’s cracker blasts the temple floor; the survivors drop into the buried under-city shown in the right cutaway.",
    },
    {
      from: "Sunlit Chimney & Looter’s Exit",
      to: "North Tell Cliff & Ridge",
      directed: true,
      break: "Ch. 7–8 · Survivors emerge from the northern cliff crack and looter’s tunnel into the white ash on the left plan.",
    },

    // Historical First Siege (Night of Knives)
    { from: "Surly’s Command Tent (First Siege)", to: "First Sword Battleground", via: [[806, 574]] },
    { from: "First Sword Battleground", to: "Eastern Siege Lines", via: [[824, 482]] },
    { from: "First Sword Battleground", to: "Falah’d’s Palace", via: [[760, 486], [678, 492], [584, 496]] },
    { from: "Eastern Siege Lines", to: "Sixteen Barrows", via: [[828, 646], [716, 838], [568, 882]] },
    { from: "Falah’d’s Palace", to: "Eastern Siege Lines", via: [[584, 494], [678, 492], [760, 426], [816, 430]] },

    // Camp, Barrows & Outer Siege Approaches
    { from: "Sixteen Barrows", to: "Adjunct’s Command Tent", via: [[406, 846]] },
    { from: "Adjunct’s Command Tent", to: "Camp North Pickets & Trenches", via: [[396, 746], [444, 722]] },
    { from: "Adjunct’s Command Tent", to: "Field Hospital & Rear Camp", via: [[274, 800]] },
    { from: "Adjunct’s Command Tent", to: "West Road to Lothal", via: [[212, 738], [148, 564], [134, 386]] },
    { from: "Marine & Sapper Camp", to: "Old Cemetery & Midden", via: [[708, 776]] },
    { from: "Marine & Sapper Camp", to: "Camp North Pickets & Trenches", via: [[598, 736], [534, 718]] },
    { from: "Marine & Sapper Camp", to: "South Wall Breach", via: [[568, 730], [478, 688], [442, 662]] },
    { from: "Old Cemetery & Midden", to: "Camp North Pickets & Trenches", via: [[686, 732], [566, 718]] },
    { from: "Camp North Pickets & Trenches", to: "Field Hospital & Rear Camp", via: [[376, 746], [282, 778]] },
    { from: "Camp North Pickets & Trenches", to: "Oil-Mined Trench", via: [[404, 696]] },
    { from: "Camp North Pickets & Trenches", to: "South Wall Breach", via: [[454, 682]] },
    { from: "Camp North Pickets & Trenches", to: "South Gate", via: [[504, 680]] },
    { from: "Oil-Mined Trench", to: "South Wall Breach", via: [[378, 666]] },
    { from: "Field Hospital & Rear Camp", to: "North Tell Cliff & Ridge", via: [[102, 654], [76, 424], [156, 206], [338, 128]] },
    { from: "Eastern Siege Lines", to: "Fourth Bastion", via: [[834, 242], [728, 146], [488, 134], [288, 168]] },
    { from: "Fourth Bastion", to: "West Road to Lothal", via: [[172, 232], [136, 258]] },

    // Interior Winding Streets of Y’Ghatan
    { from: "South Gate", to: "Falah’d’s Palace", via: [[514, 616], [496, 588], [492, 548]] },
    { from: "South Wall Breach", to: "Ambush Quarter", via: [[402, 612]] },
    { from: "South Wall Breach", to: "Palace Gates", via: [[442, 612], [472, 582]] },
    { from: "South Wall Breach", to: "Six-Way Oil Alley", via: [[496, 618], [568, 608]] },
    { from: "South Wall Breach", to: "Eastern Plastered Tenements", via: [[512, 616], [584, 558], [634, 492], [646, 420]] },
    { from: "South Wall Breach", to: "Field Hospital & Rear Camp", via: [[444, 678], [336, 738], [254, 776]] },
    { from: "Ambush Quarter", to: "Palace Gates", via: [[412, 566], [458, 556]] },
    { from: "Ambush Quarter", to: "Field Hospital & Rear Camp", via: [[408, 622], [444, 676], [322, 748]] },
    { from: "Falah’d’s Palace", to: "Olive-Oil Maethgara Quarter", via: [[422, 488], [364, 456]] },
    { from: "Olive-Oil Maethgara Quarter", to: "Temple of the Queen of Dreams", via: [[352, 384], [418, 356], [462, 344]] },
    { from: "Falah’d’s Palace", to: "Temple of the Queen of Dreams", via: [[430, 444], [468, 418], [492, 366]] },
    { from: "Palace Gates", to: "Market Plaza", via: [[420, 542], [414, 496], [430, 444], [468, 420]] },
    { from: "Market Plaza", to: "Temple of the Queen of Dreams", via: [[492, 376]] },
    { from: "Six-Way Oil Alley", to: "Eastern Plastered Tenements", via: [[648, 534], [678, 492], [678, 424]] },
    { from: "Eastern Plastered Tenements", to: "Temple of the Queen of Dreams", via: [[602, 368], [562, 354], [526, 336]] },

    // Right Panel Under-City Cutaway Passages
    { from: "Temple Floor Pit", to: "Buried Cobblestone Avenue", via: [[1096, 364], [1128, 380]] },
    { from: "Temple Floor Pit", to: "Brick-Lined Sewer", via: [[1096, 364], [1156, 400], [1222, 424]] },
    { from: "Temple Floor Pit", to: "Vertical Shaft & Spider Wall", via: [[1102, 364], [1166, 402], [1258, 448], [1267, 492]] },
    { from: "Temple Floor Pit", to: "Carelbarra Honey-Jar Vault", via: [[1102, 364], [1172, 408], [1264, 454], [1267, 616], [1234, 650]] },
    { from: "Buried Cobblestone Avenue", to: "Brick-Lined Sewer", via: [[1216, 422]] },
    { from: "Buried Cobblestone Avenue", to: "Vertical Shaft & Spider Wall", via: [[1224, 426], [1266, 456], [1268, 502]] },
    { from: "Brick-Lined Sewer", to: "Vertical Shaft & Spider Wall", via: [[1267, 480]] },
    { from: "Vertical Shaft & Spider Wall", to: "Carelbarra Honey-Jar Vault", via: [[1267, 618], [1234, 652]] },
    { from: "Carelbarra Honey-Jar Vault", to: "Sagged Cornerstone", via: [[1064, 704], [1072, 750]] },
    { from: "Carelbarra Honey-Jar Vault", to: "Sunlit Chimney & Looter’s Exit", via: [[1064, 706], [1128, 782], [1192, 794]] },
    { from: "Sagged Cornerstone", to: "Sunlit Chimney & Looter’s Exit", via: [[1186, 792], [1226, 792]] },
  ];
}

// ── Books & Substantive Individually Authored Routes (Zero Boilerplate!) ────
function buildBooks() {
  const book1 = {
    title: "Night of Knives",
    series: "Novels of the Malazan Empire",
    limits:
      "Earlier imperial siege of Y’Ghatan recalled by Temper in Night of Knives, with supporting references to Dassem Ultor’s cenotaph barrow and the city’s fall in Deadhouse Gates, House of Chains and The Bonehunters.",
    sources: [
      "Ian C. Esslemont, Night of Knives (Tor), Ch. 2",
      "Ian C. Esslemont, Night of Knives (Tor), Ch. 4",
      "Steven Erikson, Deadhouse Gates (Tor), Ch. 2 & Ch. 7",
      "Steven Erikson, House of Chains (Tor), Ch. 10 & Ch. 23",
      "Steven Erikson, The Bonehunters (Tor), Ch. 6",
    ],
    routes: [
      {
        name: "Dassem Ultor & the First Sword",
        time: "1154 BS · First Siege of Y’Ghatan",
        major: true,
        tint: "#8b2e2e",
        stops: [
          "Surly’s Command Tent (First Siege)",
          "First Sword Battleground",
          "Eastern Siege Lines",
          "Sixteen Barrows",
        ],
        note: "Dassem Ultor leads the First Sword out from Surly’s command lines to break Surgen Ress, falls in betrayal amid the choking dust, and receives an empty cenotaph barrow south of the walls.",
        refs: [0, 1, 4],
        visits: [
          {
            id: "nok-dassem/command-tent",
            place: "Surly’s Command Tent (First Siege)",
            label: "Orders from the command tent",
            locator: "Night of Knives, Ch. 4",
            note: "Sub-Fists and commanders emerge from Surly’s white pavilion while horns sound behind Y’Ghatan’s walls and enemy riders break off their harrying.",
            refs: [1],
          },
          {
            id: "nok-dassem/battleground",
            place: "First Sword Battleground",
            label: "Duel against Surgen Ress",
            locator: "Night of Knives, Ch. 4",
            note: "Dassem pushes Surgen Ress and twenty red-scarfed bodyguards backward through blinding dust until an unseen stroke pierces his chest.",
            refs: [1],
          },
          {
            id: "nok-dassem/eastern-lines",
            place: "Eastern Siege Lines",
            label: "The Sword broken",
            locator: "Night of Knives, Ch. 2 & Ch. 4",
            note: "Hilt supports the wounded First Sword as Malazan regulars struggle to reach them; official reports later blame a fanatical night raid.",
            refs: [0, 1],
          },
          {
            id: "nok-dassem/sixteen-barrows",
            place: "Sixteen Barrows",
            label: "Empty barrow of the First Sword",
            locator: "The Bonehunters, Ch. 6",
            note: "Sixteen limestone barrows rise half a league south for the fallen, though Dassem and his Sword lie in unmarked graves elsewhere.",
            refs: [4],
          },
        ],
      },
      {
        name: "Temper",
        time: "1154 BS · Night of Betrayal",
        tint: "#5a4636",
        stops: [
          "Surly’s Command Tent (First Siege)",
          "First Sword Battleground",
          "Surly’s Command Tent (First Siege)",
        ],
        note: "Temper watches Surly remain inside her pavilion, fights beside Hilt as Dassem falls in the dust, and confronts Surly after Shadow cultists pull him free of a Hound.",
        refs: [0, 1],
        visits: [
          {
            id: "nok-temper/tent-watch",
            place: "Surly’s Command Tent (First Siege)",
            label: "Watching Surly’s pavilion",
            locator: "Night of Knives, Ch. 4",
            note: "Temper and Point study the rippling white command tent while Y’Ghatan cavalry clash bronze-faced shields across the dusty lines.",
            refs: [1],
          },
          {
            id: "nok-temper/battle-dust",
            place: "First Sword Battleground",
            label: "Dassem thrust through",
            locator: "Night of Knives, Ch. 2 & Ch. 4",
            note: "Blinded by swirling cinnamon-scented dust, Temper glimpses Dassem clutching his chest beside Hilt before Y’Ghatan’s citizen-soldiers surge forward.",
            refs: [0, 1],
          },
          {
            id: "nok-temper/surly-verdict",
            place: "Surly’s Command Tent (First Siege)",
            label: "Surly explains the victory",
            locator: "Night of Knives, Ch. 4",
            note: "Healed by hooded Shadow cultists, Temper hears Surly declare Y’Ghatan beaten as Surgen dies and champions prove too costly.",
            refs: [1],
          },
        ],
      },
      {
        name: "Surgen Ress & Y’Ghatan’s Defenders",
        time: "1154 BS · Last Anointed Champion",
        tint: "#94652f",
        stops: [
          "Falah’d’s Palace",
          "Eastern Siege Lines",
          "First Sword Battleground",
          "Falah’d’s Palace",
        ],
        note: "Surgen Ress leads Gral, Debrahl and Tregyn defenders bearing facial hatch-lines outside the walls, holds the Malazan vanguard long enough to see Dassem fall, then succumbs to his wounds.",
        refs: [1, 2, 3],
        visits: [
          {
            id: "nok-surgen/palace-muster",
            place: "Falah’d’s Palace",
            label: "Muster of the eighth Holy City",
            locator: "Night of Knives, Ch. 4",
            note: "Veterans from seven shattered native armies rally under Surgen Ress, who embodies Y’Ghatan’s claim as the eldest hidden Holy City.",
            refs: [1],
          },
          {
            id: "nok-surgen/eastern-sortie",
            place: "Eastern Siege Lines",
            label: "Cavalry taunts and javelins",
            locator: "Night of Knives, Ch. 4",
            note: "Mounted Gral, Debrahl and Tregyn guards ride along the trenches throwing javelins before withdrawing behind the walls at the horns.",
            refs: [1],
          },
          {
            id: "nok-surgen/champion-duel",
            place: "First Sword Battleground",
            label: "Hatch-scarred bodyguard stands",
            locator: "Night of Knives, Ch. 4 · Deadhouse Gates, Ch. 2",
            note: "Twenty hand-picked guards in red headscarves and hatched facial scars meet Dassem in the dust; nearby battles reveal strange otataral effects.",
            refs: [1, 2, 3],
          },
          {
            id: "nok-surgen/city-falls",
            place: "Falah’d’s Palace",
            label: "Fall before a new Anointing",
            locator: "Night of Knives, Ch. 4 · Deadhouse Gates, Ch. 7",
            note: "With Surgen dying of his wounds and no time to anoint another champion, Y’Ghatan burns and falls, flushing Gryllen from the fire.",
            refs: [1, 2],
          },
        ],
      },
    ],
  };

  const book2 = {
    title: "The Bonehunters",
    series: "Malazan Book of the Fallen",
    limits:
      "Siege, olive-oil firestorm and subterranean under-city escape at Y’Ghatan across Chapters 3 to 8 of The Bonehunters. Earlier marches from Raraku and the later voyage from Sotka appear on the Seven Cities regional map.",
    sources: [
      "Steven Erikson, The Bonehunters (Tor), Ch. 3",
      "Steven Erikson, The Bonehunters (Tor), Ch. 4",
      "Steven Erikson, The Bonehunters (Tor), Ch. 5",
      "Steven Erikson, The Bonehunters (Tor), Ch. 6",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part I",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part II",
      "Steven Erikson, The Bonehunters (Tor), Ch. 7 · Part III",
      "Steven Erikson, The Bonehunters (Tor), Ch. 8",
    ],
    routes: [
      {
        name: "Fiddler (Strings)",
        aliases: ["Strings"],
        time: "1164 BS · Breach to White Ash",
        major: true,
        tint: "#b84a27",
        stops: [
          "Marine & Sapper Camp",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Ambush Quarter",
          "Palace Gates",
          "Market Plaza",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Brick-Lined Sewer",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Strings leads eighteen soldiers to the flaming palace, takes a spear through his leg on the market plaza, stays last with Corabb to seal the temple pit, and survives on Carelbarra honey until Gesler rescues them.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-fiddler/camp",
            place: "Marine & Sapper Camp",
            label: "Munitions crate and Keneb’s warning",
            locator: "Ch. 6",
            note: "Strings assembles his lobber crossbow beside a crate of Moranth munitions, greets Gesler, and hears Fist Keneb’s fears about Dujek’s Host.",
            refs: [3],
          },
          {
            id: "bh-fiddler/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Meeting drunk Sergeant Hellian",
            locator: "Ch. 7 · Part I",
            note: "Waiting beyond the pickets before the sapper blast, Strings encounters a swaying Hellian demanding a dungeon free of spiders.",
            refs: [4],
          },
          {
            id: "bh-fiddler/breach",
            place: "South Wall Breach",
            label: "Rope crossing over yellow-bird tiles",
            locator: "Ch. 7 · Part I",
            note: "Skirting Crump’s crater ahead of Borduke, Strings crosses a shifting buried floor painted with yellow birds hand over hand with twin munitions sacks.",
            refs: [4],
          },
          {
            id: "bh-fiddler/ambush",
            place: "Ambush Quarter",
            label: "Three skirmishes in the burning dark",
            locator: "Ch. 7 · Part I",
            note: "Strings rallies his Ninth Squad and survivors from Borduke and Cord through three bloody ambushes as flames close behind them.",
            refs: [4],
          },
          {
            id: "bh-fiddler/palace-gates",
            place: "Palace Gates",
            label: "Truth seizes the munitions",
            locator: "Ch. 7 · Part I",
            note: "Driven back from the palace mouth by furnace heat, Strings and Cuttle lose their bags to Truth and drag a shrieking Gesler clear.",
            refs: [4],
          },
          {
            id: "bh-fiddler/market-plaza",
            place: "Market Plaza",
            label: "Speared in the leg",
            locator: "Ch. 7 · Part II",
            note: "Flaming attackers hurl ignited spears across the open concourse, impaling Strings’s right leg before Koryk and Bottle drag him toward the temple wall.",
            refs: [5],
          },
          {
            id: "bh-fiddler/temple",
            place: "Temple of the Queen of Dreams",
            label: "Cool air beneath the tiles",
            locator: "Ch. 7 · Part II",
            note: "Leaning wounded against a nave pillar, Strings lays his palms on the floor and feels cool drafts rising from buried ruins below.",
            refs: [5],
          },
          {
            id: "bh-fiddler/pit",
            place: "Temple Floor Pit",
            label: "Sealing the pit with Corabb",
            locator: "Ch. 7 · Part II",
            note: "Insisting on going last, Strings teams with Corabb to drag a scorching copper pool cover over the blasted hole as the dome cracks.",
            refs: [5],
          },
          {
            id: "bh-fiddler/sewer",
            place: "Brick-Lined Sewer",
            label: "Pulled free beneath falling rubble",
            locator: "Ch. 7 · Part III",
            note: "When the temple collapses overhead, settling rubble half-buries Strings until Corabb tugs him free and pitches them both into the sewer.",
            refs: [6],
          },
          {
            id: "bh-fiddler/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Lowered unconscious on Corabb’s back",
            locator: "Ch. 7 · Part III",
            note: "Corabb binds the unconscious sergeant’s wrists and bleeding ankles to the strap-rope anchored on three sword scabbards and climbs down with him.",
            refs: [6],
          },
          {
            id: "bh-fiddler/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Salved with Carelbarra honey",
            locator: "Ch. 7 · Part III",
            note: "Corabb scoops narcotic Carelbarra honey from an opened urn into Strings’s spear wounds, halting fatal infection though leaving him weak from blood loss.",
            refs: [6],
          },
          {
            id: "bh-fiddler/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Gesler digs back seventy paces",
            locator: "Ch. 7 · Part III",
            note: "Trapped behind a rockfall where Strings admits his name is Fiddler when telling the truth, both men hear Gesler digging through to them.",
            refs: [6],
          },
          {
            id: "bh-fiddler/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Carried into the white ash",
            locator: "Ch. 8",
            note: "Corabb drags Fiddler out under the stars into the ash camp before collapsing; the honey-salved sergeant sleeps weakly but lives.",
            refs: [7],
          },
        ],
      },
      {
        name: "Bottle & Y’Ghatan the Rat",
        time: "1164 BS · The Rat-Led Escape",
        major: true,
        tint: "#2f6d5d",
        stops: [
          "Marine & Sapper Camp",
          "Old Cemetery & Midden",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Ambush Quarter",
          "Palace Gates",
          "Market Plaza",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Buried Cobblestone Avenue",
          "Brick-Lined Sewer",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sagged Cornerstone",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Bottle veils the sappers with Meanas, saves Cuttle from Crump’s blast, links his soul to a pregnant rat beneath the burning temple, unlocks Jaghut-capped honey urns, and hammers open the cliff crack where Sinn grips his hand.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-bottle/camp",
            place: "Marine & Sapper Camp",
            label: "Errands for Faradan Sort",
            locator: "Ch. 6",
            note: "Bottle delivers orders across the marine hearths, warns Strings about the open munitions crate, and heads out into the desert heat.",
            refs: [3],
          },
          {
            id: "bh-bottle/midden",
            place: "Old Cemetery & Midden",
            label: "Chain of Dogs potsherd",
            locator: "Ch. 6",
            note: "Climbing a barrow-sized rubbish heap near the guldindha hill, Bottle finds a painted ceramic shard depicting Coltaine’s crucifixion.",
            refs: [3],
          },
          {
            id: "bh-bottle/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Meanas veil and wasp nest",
            locator: "Ch. 7 · Part I",
            note: "Warned by Ebron about Crump, Bottle shrouds Cuttle’s sapper team in Meanas and calms a disturbed wasp nest beneath the wall.",
            refs: [4],
          },
          {
            id: "bh-bottle/breach",
            place: "South Wall Breach",
            label: "Dragging Cuttle behind limestone",
            locator: "Ch. 7 · Part I",
            note: "Running back for wasp-numbed Cuttle as Crump’s stack detonates, Bottle dives into rotted sebar husks behind a limestone shelf and survives.",
            refs: [4],
          },
          {
            id: "bh-bottle/ambush",
            place: "Ambush Quarter",
            label: "Open doors and maddened warriors",
            locator: "Ch. 7 · Part I",
            note: "Noticing shutterless windows and gaping doors too late to save Borduke, Bottle senses drugged frenzy inside a charging warrior’s mind.",
            refs: [4],
          },
          {
            id: "bh-bottle/palace-gates",
            place: "Palace Gates",
            label: "Tumbled by the palace blast",
            locator: "Ch. 7 · Part I",
            note: "Helping drag Gesler away from the flaming gates, Bottle tumbles through silent air as Truth’s blast splits the palace heart.",
            refs: [4],
          },
          {
            id: "bh-bottle/market-plaza",
            place: "Market Plaza",
            label: "Doubling Ebron’s argent smoke",
            locator: "Ch. 7 · Part II",
            note: "Bottle senses living refuge in the domed temple, then layers Meanas illusion over Ebron’s toxic smoke to shatter the charging fanatics.",
            refs: [5],
          },
          {
            id: "bh-bottle/temple",
            place: "Temple of the Queen of Dreams",
            label: "Binding the pregnant rat",
            locator: "Ch. 7 · Part II",
            note: "Kneeling near the steaming pool, Bottle touches fleeing rats in the ruins below and urges Cuttle to blast through the temple floor.",
            refs: [5],
          },
          {
            id: "bh-bottle/pit",
            place: "Temple Floor Pit",
            label: "First down into the crevasse",
            locator: "Ch. 7 · Part II",
            note: "Holding the rat’s calm soul in his mind, Bottle slithers first into the smoking fissure ahead of Cuttle and the sixteen children.",
            refs: [5],
          },
          {
            id: "bh-bottle/avenue",
            place: "Buried Cobblestone Avenue",
            label: "Scraping along an ancient street",
            locator: "Ch. 7 · Part II",
            note: "Bottle crawls over potsherds and buckled cobbles along a dead street compressed under centuries of packed Y’Ghatan rubble.",
            refs: [5],
          },
          {
            id: "bh-bottle/sewer",
            place: "Brick-Lined Sewer",
            label: "Clearing a cave-in",
            locator: "Ch. 7 · Part II",
            note: "Sliding past pale lizards and snapping webs in the brick-lined channel, Bottle clears fallen rubble where the rat slipped ahead.",
            refs: [5],
          },
          {
            id: "bh-bottle/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Fall among glowing amber spiders",
            locator: "Ch. 7 · Part III",
            note: "A rotted ledge collapses under Bottle, pitching him down between a sheer plastered frieze and rough stone until he calms luminous cave spiders.",
            refs: [6],
          },
          {
            id: "bh-bottle/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Jaghut iron lids and wildfire dreams",
            locator: "Ch. 7 · Part III",
            note: "Bottle twists widdershins on a glyph-carved iron cap, tastes flower-sweet honey, plunges into the next chamber, and dreams of charred grasslands.",
            refs: [6],
          },
          {
            id: "bh-bottle/cornerstone",
            place: "Sagged Cornerstone",
            label: "Warm sunlit air from a mined pit",
            locator: "Ch. 7 · Part III",
            note: "Blocked by a slipped cut stone, Bottle senses warm sunlit drafts rising from a looter-cut shaft just before Cuttle kicks the block free.",
            refs: [6],
          },
          {
            id: "bh-bottle/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Sinn’s hand through the stone crack",
            locator: "Ch. 7 · Part III",
            note: "Hammering jammed stones until his fingers bleed and death beckons, Bottle wakes to Sinn gripping his hand as Faradan Sort hacks them free.",
            refs: [6],
          },
          {
            id: "bh-bottle/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Soldiers touch Y’Ghatan the rat",
            locator: "Ch. 8",
            note: "Survivors crawl through white ash under the stars to touch the pregnant rat’s head, accepting her hungry bites as a quiet ritual.",
            refs: [7],
          },
        ],
      },
      {
        name: "Corabb Bhilan Thenu’alas",
        time: "1164 BS · Defection & Survival",
        major: true,
        tint: "#9c6f22",
        stops: [
          "South Gate",
          "Falah’d’s Palace",
          "Temple of the Queen of Dreams",
          "Falah’d’s Palace",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Buried Cobblestone Avenue",
          "Brick-Lined Sewer",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Corabb rides into Y’Ghatan at Leoman’s side, rejects the Queen’s portal to stay with sixteen forgotten children, seals the floor pit with Strings, lowers the wounded sergeant down the shaft, and salves his burns with Carelbarra honey.",
        refs: [0, 1, 3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-corabb/south-gate",
            place: "South Gate",
            label: "Beheading of Falah’d Vedor",
            locator: "Ch. 3 & Ch. 4",
            note: "After telling Leoman of seven buried Y’Ghatans, Corabb watches his commander slay Falah’d Vedor outside the gates and promote Malazan Captain Dunsparrow.",
            refs: [0, 1],
          },
          {
            id: "bh-corabb/palace-1",
            place: "Falah’d’s Palace",
            label: "Distrust of Third Dunsparrow",
            locator: "Ch. 6",
            note: "Brooding in the palace over Dunsparrow and Leoman’s secrecy, Corabb gazes across the cylindrical maethgara brimming with sealed olive oil.",
            refs: [3],
          },
          {
            id: "bh-corabb/temple-1",
            place: "Temple of the Queen of Dreams",
            label: "Heat-stroke through the spiral shrines",
            locator: "Ch. 6",
            note: "Sweating inside his oversized helm through the twisting alleys and seven domed shrines, Corabb learns Leoman means to bargain with the Queen herself.",
            refs: [3],
          },
          {
            id: "bh-corabb/palace-2",
            place: "Falah’d’s Palace",
            label: "Eleven fanatics and swaying tower",
            locator: "Ch. 7 · Part I",
            note: "After watching eleven drugged fanatics leave the throne room, Corabb climbs the South Tower, watches rooftop lanterns flash, and barely escapes its collapse.",
            refs: [4],
          },
          {
            id: "bh-corabb/temple-2",
            place: "Temple of the Queen of Dreams",
            label: "Refusing the portal; finding sixteen children",
            locator: "Ch. 7 · Part II",
            note: "Horrified by Leoman’s betrayal of his warriors, Corabb refuses the Queen’s gate, discovers sixteen huddled children behind a curtain, and surrenders to the Malazans.",
            refs: [5],
          },
          {
            id: "bh-corabb/pit",
            place: "Temple Floor Pit",
            label: "Blistered palms on copper",
            locator: "Ch. 7 · Part II",
            note: "Corabb offers the pool’s copper panels and stays behind with Strings to pull one scorching sheet over the pit, blistering both palms raw.",
            refs: [5],
          },
          {
            id: "bh-corabb/avenue",
            place: "Buried Cobblestone Avenue",
            label: "Crawling behind the collapse",
            locator: "Ch. 7 · Part III",
            note: "With thunder shaking the ceiling above the buried avenue, Corabb drags himself forward while listening for Strings’s ragged gasps behind him.",
            refs: [6],
          },
          {
            id: "bh-corabb/sewer",
            place: "Brick-Lined Sewer",
            label: "Rescuing buried Strings",
            locator: "Ch. 7 · Part III",
            note: "Reaching back into a hot wave of dust and settling brick, Corabb yanks Strings clear and pulls him headfirst into the sewer pit.",
            refs: [6],
          },
          {
            id: "bh-corabb/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Descending with Strings strapped on",
            locator: "Ch. 7 · Part III",
            note: "Wedging his feet between opposing stone walls, Corabb hauls up the knotted strap-rope, lashes unconscious Strings to his back, and climbs down alone.",
            refs: [6],
          },
          {
            id: "bh-corabb/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "God Bringer honey",
            locator: "Ch. 7 · Part III",
            note: "Recognizing Carelbarra honey among the clunking urns, Corabb packs Strings’s spear wounds and his own burnt hands before visions of a desert child take him.",
            refs: [6],
          },
          {
            id: "bh-corabb/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Lost in the narrowing dark",
            locator: "Ch. 7 · Part III",
            note: "Exhausted behind a rockfall and fearing they turned back, Corabb clings to Fiddler’s harness until Gesler breaks through seventy paces from the exit.",
            refs: [6],
          },
          {
            id: "bh-corabb/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Snores in the ash camp",
            locator: "Ch. 8",
            note: "Corabb hauls Fiddler out beneath the open night sky and immediately collapses into thunderous sleep among his former enemies.",
            refs: [7],
          },
        ],
      },
      {
        name: "Cuttle",
        time: "1164 BS · Cracker & Cornerstone",
        major: true,
        tint: "#7c4b2b",
        stops: [
          "Marine & Sapper Camp",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Palace Gates",
          "Market Plaza",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Buried Cobblestone Avenue",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sagged Cornerstone",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Stung by wasps before Crump’s wild wall blast, Cuttle uses Brethless’s copper cracker spike to open the temple floor, dreams of Treach in the honey vault, and kicks loose the sagged cornerstone to reveal daylight.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-cuttle/camp",
            place: "Marine & Sapper Camp",
            label: "Tossing a sharper one-handed",
            locator: "Ch. 6",
            note: "Watching Strings assemble his crossbow, Cuttle jests with Smiles while tossing a live sharper grenado and passing word of Kartool’s new sergeant.",
            refs: [3],
          },
          {
            id: "bh-cuttle/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Wasp stings beneath the wall",
            locator: "Ch. 7 · Part I",
            note: "Leading Bottle’s sappers up the rubble tiers, Cuttle steps into a sluggish wasp nest that numbs his right leg right as Crump stacks munitions.",
            refs: [4],
          },
          {
            id: "bh-cuttle/breach",
            place: "South Wall Breach",
            label: "Counting down Crump’s blast",
            locator: "Ch. 7 · Part I",
            note: "Screaming a warning as Crump lights a glittering vial, Cuttle hobbles clear with Bottle’s aid and counts down behind a limestone shelf.",
            refs: [4],
          },
          {
            id: "bh-cuttle/palace-gates",
            place: "Palace Gates",
            label: "Crab-walk toward the flames",
            locator: "Ch. 7 · Part I",
            note: "Cuttle refuses to leave Strings alone with the softening satchels, only for Truth to snatch their bags and vanish into the burning palace.",
            refs: [4],
          },
          {
            id: "bh-cuttle/market-plaza",
            place: "Market Plaza",
            label: "Flight across the fiery concourse",
            locator: "Ch. 7 · Part II",
            note: "Surviving the palace concussion, Cuttle follows Strings across the blistering market plaza toward the gold-streaked temple dome.",
            refs: [5],
          },
          {
            id: "bh-cuttle/temple",
            place: "Temple of the Queen of Dreams",
            label: "Setting Brethless’s cracker spike",
            locator: "Ch. 7 · Part II",
            note: "After slamming the scalding doors shut and confronting Jamber Bole, Cuttle wedges Brethless’s copper cracker into Tulip’s chopped tile hole.",
            refs: [5],
          },
          {
            id: "bh-cuttle/pit",
            place: "Temple Floor Pit",
            label: "Six and counting",
            locator: "Ch. 7 · Part II",
            note: "Cuttle detonates the cracker beneath the sagging dome, opening a gap into the dark void and following directly behind Bottle.",
            refs: [5],
          },
          {
            id: "bh-cuttle/avenue",
            place: "Buried Cobblestone Avenue",
            label: "Coughing in Bottle’s dust",
            locator: "Ch. 7 · Part II",
            note: "Crawling close behind Bottle through buckled streets and sewer grit, Cuttle steadies the line as gusting wind drives dust over them.",
            refs: [5],
          },
          {
            id: "bh-cuttle/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Roll call and strap-rope",
            locator: "Ch. 7 · Part III",
            note: "Hearing the temple fall behind them, Cuttle calls back for belts, straps and a headcount before climbing down the makeshift rope.",
            refs: [6],
          },
          {
            id: "bh-cuttle/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Dream of a tiger cut to pieces",
            locator: "Ch. 7 · Part III",
            note: "Tasting flower-sweet honey from First Empire urns, Cuttle falls onto Bottle in the next room and dreams of Treach dying to ascend.",
            refs: [6],
          },
          {
            id: "bh-cuttle/cornerstone",
            place: "Sagged Cornerstone",
            label: "Kicking the foundation stone loose",
            locator: "Ch. 7 · Part III",
            note: "Breaking Smiles’s knife point digging under the jammed block, Cuttle kicks the cornerstone loose, nearly crushing himself as sunlight streams down.",
            refs: [6],
          },
          {
            id: "bh-cuttle/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Passing rubble back and finding Smiles’s tunnel",
            locator: "Ch. 7 · Part III",
            note: "Cuttle passes down stones while Bottle hammers above, sends Smiles after a fallen urchin, and reports the angled looter’s tunnel to Faradan Sort.",
            refs: [6],
          },
          {
            id: "bh-cuttle/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Dawn talk with three sergeants",
            locator: "Ch. 8",
            note: "Below the western road slope at sunrise, Cuttle meets Gesler, Cord and Thom Tissy, worrying whether the army will believe their escape.",
            refs: [7],
          },
        ],
      },
      {
        name: "Gesler",
        time: "1164 BS · Fifth Squad & Return for Fiddler",
        major: true,
        tint: "#9b3b24",
        stops: [
          "Marine & Sapper Camp",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Ambush Quarter",
          "Palace Gates",
          "Market Plaza",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Carelbarra Honey-Jar Vault",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Entering Y’Ghatan without Stormy, Gesler loses Pella to an arrow and Truth to the palace blast, drags himself behind Tulip through the dark, dreams of hearth-fire, and crawls back seventy paces to save Corabb and Fiddler.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-gesler/camp",
            place: "Marine & Sapper Camp",
            label: "Without Stormy",
            locator: "Ch. 6",
            note: "Having left Stormy with Quick Ben and Kalam, Gesler tells Strings about his morning questions with Adjunct Tavore.",
            refs: [3],
          },
          {
            id: "bh-gesler/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Pairing Fifth and Sixth Squads",
            locator: "Ch. 7 · Part I",
            note: "Drinking hearth tea with Strings, Cuttle, Truth and Pella, Gesler arranges with Borduke to link their depleted squads past the breach.",
            refs: [4],
          },
          {
            id: "bh-gesler/breach",
            place: "South Wall Breach",
            label: "Advancing into silent streets",
            locator: "Ch. 7 · Part I",
            note: "Leading Truth, Pella and Sands through the smoking gap, Gesler smells ambush in the dark, unshuttered buildings ahead.",
            refs: [4],
          },
          {
            id: "bh-gesler/ambush",
            place: "Ambush Quarter",
            label: "Pella killed and Moak’s squad lost",
            locator: "Ch. 7 · Part I",
            note: "Finding Pella dead with an arrow in his forehead, Gesler shoots a flaming sapper before his pack wipes out Moak’s squad, then joins Thom Tissy.",
            refs: [4],
          },
          {
            id: "bh-gesler/palace-gates",
            place: "Palace Gates",
            label: "Losing Truth in the flames",
            locator: "Ch. 7 · Part I",
            note: "Helpless as Truth snatches the munitions and plunges into the fire, Gesler has to be dragged back by Strings, Cuttle and Bottle.",
            refs: [4],
          },
          {
            id: "bh-gesler/market-plaza",
            place: "Market Plaza",
            label: "Rallying the wounded to the wall",
            locator: "Ch. 7 · Part II",
            note: "As Ebron and Bottle break the spear-throwing fanatics, Gesler yells for the soldiers to haul Strings, Uru Hela and Tavos Pond to the temple wall.",
            refs: [5],
          },
          {
            id: "bh-gesler/temple",
            place: "Temple of the Queen of Dreams",
            label: "Pairing soldiers with the children",
            locator: "Ch. 7 · Part II",
            note: "Horrified when Crump shatters the altar, Gesler organizes every soldier to place one of the sixteen Y’Ghatan children safely between them.",
            refs: [5],
          },
          {
            id: "bh-gesler/pit",
            place: "Temple Floor Pit",
            label: "Unburned behind Tulip and Crump",
            locator: "Ch. 7 · Part III",
            note: "Crawling behind bleeding Tulip while Crump sings swamp rhymes, Gesler senses the dying fire godling outside and grieves for Truth.",
            refs: [6],
          },
          {
            id: "bh-gesler/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Becoming the hearth flame",
            locator: "Ch. 7 · Part III",
            note: "Waking soaked in sweat among clunking urns, Gesler recoils from a vision of shadowy dancers chanting around him as the flame itself.",
            refs: [6],
          },
          {
            id: "bh-gesler/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Crawling back past the rockfall",
            locator: "Ch. 7 · Part III",
            note: "Taking roll call outside and noticing Fiddler and Corabb missing, Gesler crawls back into the dark tunnel and digs through a rockfall to find them.",
            refs: [6],
          },
          {
            id: "bh-gesler/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Thanking Faradan Sort",
            locator: "Ch. 8",
            note: "Hairless and soot-blackened in the ash camp, Gesler thanks Faradan Sort for trusting Sinn and prepares the survivors for the long walk west.",
            refs: [7],
          },
        ],
      },
      {
        name: "Truth",
        time: "1164 BS · Sacrifice at the Palace Gates",
        tint: "#c45e1c",
        stops: [
          "Marine & Sapper Camp",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Ambush Quarter",
          "Palace Gates",
        ],
        note: "Young veteran of the Silanda with sun-gold skin, Truth advances beside Gesler and Pella, survives the street ambushes, then seizes every satchel of Moranth munitions and plunges into the burning Palace Gates to blow a corridor through the firestorm.",
        refs: [4],
        visits: [
          {
            id: "bh-truth/camp",
            place: "Marine & Sapper Camp",
            label: "Tea by the dying coals",
            locator: "Ch. 7 · Part I",
            note: "Truth shares quiet tea around the hearth with Gesler, Strings, Cuttle and Pella before the night assault begins.",
            refs: [4],
          },
          {
            id: "bh-truth/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Fifth Squad ready at the line",
            locator: "Ch. 7 · Part I",
            note: "Wide-eyed despite surviving the Silanda, Truth forms up on Gesler’s flank beside Pella as the sappers vanish into Meanas gloom.",
            refs: [4],
          },
          {
            id: "bh-truth/breach",
            place: "South Wall Breach",
            label: "Left flank beyond the rubble",
            locator: "Ch. 7 · Part I",
            note: "Truth moves quietly to the left-hand mudbrick walls past the breach, crossbow raised toward the dark upper windows.",
            refs: [4],
          },
          {
            id: "bh-truth/ambush",
            place: "Ambush Quarter",
            label: "Covering Thom Tissy and Gesler",
            locator: "Ch. 7 · Part I",
            note: "After Pella falls, Gesler orders Truth to hang back and cover their flank with his crossbow while fighting into the flanking house.",
            refs: [4],
          },
          {
            id: "bh-truth/palace-gates",
            place: "Palace Gates",
            label: "Into the mouth of fire",
            locator: "Ch. 7 · Part I",
            note: "Declaring they have walked through fire before, Truth takes Sands’s, Strings’s and Cuttle’s satchels and runs into the palace, splitting it wide open.",
            refs: [4],
          },
        ],
      },
      {
        name: "Leoman of the Flails & Dunsparrow",
        time: "1164 BS · The Fire Trap & Portal Escape",
        major: true,
        tint: "#4b3d7a",
        stops: [
          "South Gate",
          "Falah’d’s Palace",
          "Olive-Oil Maethgara Quarter",
          "Temple of the Queen of Dreams",
          "Falah’d’s Palace",
          "Temple of the Queen of Dreams",
        ],
        note: "Leoman executes Falah’d Vedor, promotes Malazan Captain Dunsparrow, traps Y’Ghatan’s olive oil in the maethgara and hollow walls, dispatches eleven fire-fanatics, and escapes through L’oric’s portal to the Queen of Dreams.",
        refs: [1, 3, 4, 5],
        visits: [
          {
            id: "bh-leoman/south-gate",
            place: "South Gate",
            label: "Usurping the Falah’d",
            locator: "Ch. 4",
            note: "Leoman slices Falah’d Vedor’s throat in the dust outside the gates, claims Y’Ghatan for Dryjhna, and names Captain Dunsparrow his Third.",
            refs: [1],
          },
          {
            id: "bh-leoman/palace-oil",
            place: "Falah’d’s Palace",
            label: "Grand Maeth and garrison purge",
            locator: "Ch. 6",
            note: "Leoman drowns seven protesting merchants in the Grand Maeth vat while Dunsparrow executes thirty corrupt garrison officers and evacuates civilians west.",
            refs: [3],
          },
          {
            id: "bh-leoman/maethgara",
            place: "Olive-Oil Maethgara Quarter",
            label: "Rigging the hollow walls",
            locator: "Ch. 6 & Ch. 7 · Part I",
            note: "Cylindrical maethgara and hollow clay-plugged mudbrick walls throughout the city are secretly packed with olive oil and buried urns.",
            refs: [3, 4],
          },
          {
            id: "bh-leoman/temple-pact",
            place: "Temple of the Queen of Dreams",
            label: "Bargain with the goddess",
            locator: "Ch. 6",
            note: "Walking the spiral approach past the seven lesser shrines with Dunsparrow and Corabb, Leoman enters the fortified octagon to bargain with the Queen.",
            refs: [3],
          },
          {
            id: "bh-leoman/south-tower",
            place: "Falah’d’s Palace",
            label: "Eleven fanatics and lantern signals",
            locator: "Ch. 7 · Part I",
            note: "After dismissing eleven oil-harnessed fanatics from the throne room, Leoman watches rooftop lanterns from the South Tower until Crump’s blast cracks it.",
            refs: [4],
          },
          {
            id: "bh-leoman/portal",
            place: "Temple of the Queen of Dreams",
            label: "Vanishing through the altar gate",
            locator: "Ch. 7 · Part II",
            note: "Abandoning his own warriors to the firestorm, Leoman takes Dunsparrow’s arm and steps through L’oric’s crumbling portal over the steaming pool.",
            refs: [5],
          },
        ],
      },
      {
        name: "High Mage L’oric",
        time: "1164 BS · Ride Through the Pickets",
        tint: "#694d8c",
        stops: [
          "Camp North Pickets & Trenches",
          "South Gate",
          "Falah’d’s Palace",
          "Temple of the Queen of Dreams",
        ],
        note: "Summoned by Leoman’s pact with the Queen of Dreams, L’oric leaps his white horse straight over the Malazan trenches under crossbow fire, survives the palace tower collapse, and opens the altar portal.",
        refs: [4, 5],
        visits: [
          {
            id: "bh-loric/pickets",
            place: "Camp North Pickets & Trenches",
            label: "White steed leaps the trenches",
            locator: "Ch. 7 · Part I",
            note: "Hooded in grey with a white-banded sword, L’oric gallops past Keneb and Baralta, vaulting his white horse over both picket lines as a quarrel glances off his back.",
            refs: [4],
          },
          {
            id: "bh-loric/south-gate",
            place: "South Gate",
            label: "Spurring into the silent city",
            locator: "Ch. 7 · Part I",
            note: "Bent low along his mount’s neck beyond the narrow inner trench, the lone rider races through the outer defences toward Y’Ghatan’s darkened walls.",
            refs: [4],
          },
          {
            id: "bh-loric/palace",
            place: "Falah’d’s Palace",
            label: "Tower watch and brick-strewn escape",
            locator: "Ch. 7 · Part I",
            note: "Standing with Leoman, Dunsparrow, and Corabb atop the swaying palace tower, L’oric survives Crump’s blast by slithering down cracking steps despite Corabb’s heel catching his jaw.",
            refs: [4],
          },
          {
            id: "bh-loric/temple",
            place: "Temple of the Queen of Dreams",
            label: "Holding open the Queen’s portal",
            locator: "Ch. 7 · Part II",
            note: "Facing the purple-veined marble altar while fire awakens outside, L’oric strains to hold open a wavering black gate and parleys briefly with the Queen before stepping through.",
            refs: [5],
          },
        ],
      },
      {
        name: "Captain Faradan Sort & Sinn",
        time: "1164 BS · Fire-Tunnel & Rescue on the Ridge",
        major: true,
        tint: "#275e7a",
        stops: [
          "Adjunct’s Command Tent",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Ambush Quarter",
          "South Wall Breach",
          "Field Hospital & Rear Camp",
          "North Tell Cliff & Ridge",
        ],
        note: "Faradan Sort finds Sinn walking unburned from the flames, guides Keneb’s 791 trapped troops back through Sinn’s cool fire-tunnel, then deserts the marching army with Sinn to circle the dead tell and dig the Bonehunters out.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-sort/command",
            place: "Adjunct’s Command Tent",
            label: "Orders for the night assault",
            locator: "Ch. 6",
            note: "Adjunct Tavore briefs Korelri veteran Faradan Sort directly on her squads’ assault role before dismissing the other officers.",
            refs: [3],
          },
          {
            id: "bh-sort/pickets",
            place: "Camp North Pickets & Trenches",
            label: "With Kindly and Pores",
            locator: "Ch. 7 · Part I",
            note: "Standing coolly beside Captain Kindly and Lieutenant Pores before the breach, Sort calls both men idiots and leads the heavies forward.",
            refs: [4],
          },
          {
            id: "bh-sort/breach-in",
            place: "South Wall Breach",
            label: "Sent forward by Keneb",
            locator: "Ch. 7 · Part I",
            note: "Fist Keneb dispatches Sort through the smoking breach to make contact with the marine squads pressing toward the palace.",
            refs: [4],
          },
          {
            id: "bh-sort/ambush-sinn",
            place: "Ambush Quarter",
            label: "Sinn steps from the flames",
            locator: "Ch. 7 · Part I",
            note: "After mercy-killing a burning soldier with her last quarrel, Sort watches flames recoil into a black stain as Sinn staggers out unburned.",
            refs: [4],
          },
          {
            id: "bh-sort/fire-tunnel",
            place: "South Wall Breach",
            label: "Pushing 791 survivors through",
            locator: "Ch. 7 · Part II",
            note: "Sort rouses asphyxiating Keneb while Sinn, aided by Nil, Nether and Khundryl warlocks outside, carves a cool dark tunnel through the burning breach.",
            refs: [5],
          },
          {
            id: "bh-sort/hospital",
            place: "Field Hospital & Rear Camp",
            label: "Cutting Sinn’s hair and deserting",
            locator: "Ch. 7 · Part III",
            note: "Finding the mute girl tended by Wickan women after Temul arrests her, Sort listens to her conviction that survivors live and slips away.",
            refs: [6],
          },
          {
            id: "bh-sort/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Breaking her sword to free Bottle",
            locator: "Ch. 7 · Part III & Ch. 8",
            note: "Circling the melted tell twice on one horse, Sort watches Sinn clutch Bottle’s hand through the cliff crack, breaks her Falari blade widening it, and shares hidden water casks.",
            refs: [6, 7],
          },
        ],
      },
      {
        name: "Adjunct Tavore & Fist Blistig",
        time: "1164 BS · Command Road & Retreat",
        tint: "#445a7c",
        stops: [
          "Adjunct’s Command Tent",
          "Camp North Pickets & Trenches",
          "Field Hospital & Rear Camp",
          "Adjunct’s Command Tent",
          "West Road to Lothal",
        ],
        note: "Tavore orders an immediate night assault from her map-table, directs Nil and Nether to aid Sinn’s fire-tunnel while Blistig pulls back the scorched camp and runs the hospitals, then marches west toward Sotka ahead of Poliel’s plague.",
        refs: [2, 3, 4, 5, 6],
        visits: [
          {
            id: "bh-tavore/command-1",
            place: "Adjunct’s Command Tent",
            label: "Charcoal lines on an old siege map",
            locator: "Ch. 6",
            note: "Rejecting Baralta’s plan against the fourth bastion while Blistig slouches in quiet mutiny, Tavore orders a night assault and confides Onearm’s Host’s ruin to Keneb alone.",
            refs: [3],
          },
          {
            id: "bh-tavore/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Pulling camp back from the storm",
            locator: "Ch. 7 · Part I–II",
            note: "From higher ground beside the road Tavore watches the firestorm tower skyward, yanks Blistig up by his cloak to pull camp back, and sends Nil, Nether, and Khundryl witches to aid Sinn.",
            refs: [4, 5],
          },
          {
            id: "bh-tavore/hospital",
            place: "Field Hospital & Rear Camp",
            label: "Marshaling healers for the burned",
            locator: "Ch. 7 · Part II–III",
            note: "Placed over the hastily erected hospital tents after confronting a red-eyed Pearl, Blistig drives Denul healers and witches through two sleepless days tending scalded, blistered troops.",
            refs: [5, 6],
          },
          {
            id: "bh-tavore/command-2",
            place: "Adjunct’s Command Tent",
            label: "Breaking camp ahead of Poliel",
            locator: "Ch. 7 · Part III",
            note: "Learning from Pearl that plague bars Nok’s transports east of Ashok and threatens Lothal, Tavore commands an exhausted Blistig to break camp for a night march toward Sotka.",
            refs: [6],
          },
          {
            id: "bh-tavore/west-road",
            place: "West Road to Lothal",
            label: "Leaving a melted city in dust",
            locator: "Ch. 7 · Part III",
            note: "With burned wounded loaded into smoke-stained wagons like funeral carts, Tavore leads the scarred Fourteenth Army west down the dusty road toward the Sotka fork.",
            refs: [6],
          },
        ],
      },
      {
        name: "Fist Keneb, Tene Baralta & Lostara Yil",
        time: "1164 BS · The Trapped Vanguard",
        tint: "#a84432",
        stops: [
          "Sixteen Barrows",
          "Adjunct’s Command Tent",
          "Camp North Pickets & Trenches",
          "Oil-Mined Trench",
          "South Wall Breach",
          "Ambush Quarter",
          "Field Hospital & Rear Camp",
        ],
        note: "Keneb scouts from Dassem’s barrow and musters with Baralta and Lostara Yil; sealed inside when the oil-mined trench erupts, Lostara endures rivers of burning oil and Baralta suffers grievous burns before Sinn’s tunnel saves 791 soldiers.",
        refs: [2, 3, 4, 5, 6],
        visits: [
          {
            id: "bh-keneb/barrows",
            place: "Sixteen Barrows",
            label: "Parley atop the desecrated barrow",
            locator: "Ch. 6",
            note: "Riding past sewage-filled trenches to the central barrow’s broken pedestal, Keneb gathers Temul’s and Gall’s siege scout reports while Bent guards snarling Roach.",
            refs: [3],
          },
          {
            id: "bh-keneb/command",
            place: "Adjunct’s Command Tent",
            label: "Baralta overruled; Dujek’s secret",
            locator: "Ch. 6",
            note: "After Tavore rejects Baralta’s fourth-bastion scheme, she keeps Keneb behind to confess that Dujek’s veteran Host was broken, leaving the Fourteenth alone.",
            refs: [3],
          },
          {
            id: "bh-keneb/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Swearing vengeance on the lone rider",
            locator: "Ch. 7 · Part I",
            note: "As Lostara Yil joins bronze-armoured Baralta at the pickets, both Fists dive aside from L’oric’s vaulting steed before Crump’s blast wave flattens the forward lines.",
            refs: [4],
          },
          {
            id: "bh-keneb/trench",
            place: "Oil-Mined Trench",
            label: "Buried oil urns seal the killing field",
            locator: "Ch. 7 · Part I",
            note: "Just as Keneb pushes heavy and medium squads inward, buried olive-oil urns erupt along the two-pace trench behind them, engulfing retreating wounded in burning spray.",
            refs: [4],
          },
          {
            id: "bh-keneb/breach",
            place: "South Wall Breach",
            label: "Signallers ordered to sound recall",
            locator: "Ch. 7 · Part I",
            note: "Watching shattered casks ignite across the rubble gap and flaming roofs seal the walls, Keneb sprints to his signallers demanding the recall even as escape closes.",
            refs: [4],
          },
          {
            id: "bh-keneb/ambush",
            place: "Ambush Quarter",
            label: "Lostara’s kethra and choking smoke",
            locator: "Ch. 7 · Part I–II",
            note: "Lostara Yil cuts through charging fanatics with sword and kethra knife while Baralta burns beside Kindly’s men, leaving nearly eight hundred troops gasping on collapsed stone until Sort and Sinn arrive.",
            refs: [4, 5],
          },
          {
            id: "bh-keneb/hospital",
            place: "Field Hospital & Rear Camp",
            label: "Funeral wagons and Baralta’s ordeal",
            locator: "Ch. 7 · Part III",
            note: "Tottering into morning light where Denul healers barely saved Baralta’s eyes after flames scarred his face, Keneb learns Faradan Sort and Sinn have slipped away.",
            refs: [6],
          },
        ],
      },
      {
        name: "Sergeant Balm, Deadsmell & Throatslitter",
        time: "1164 BS · Hollow Oil Walls to Honey Vault",
        tint: "#3e6e48",
        stops: [
          "Old Cemetery & Midden",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Six-Way Oil Alley",
          "Eastern Plastered Tenements",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Buried Cobblestone Avenue",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "After Balm paints himself near the old cemetery, Throatslitter uncovers oil-filled hollow walls at a six-way intersection, Widdershins senses a newborn fire elemental, and Balm terrorizes a child onward with crypt-lizard threats.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-balm/cemetery",
            place: "Old Cemetery & Midden",
            label: "Death-mask dance in a looter’s pit",
            locator: "Ch. 6",
            note: "While Deadsmell, Throatslitter, and Widdershins play Troughs in camp, Bottle catches Sergeant Balm dancing in a burial pit smeared in cemetery ash before he bolts in flapping gazelle skins.",
            refs: [3],
          },
          {
            id: "bh-balm/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Faking the Confusion to quit Troughs",
            locator: "Ch. 7 · Part I",
            note: "Losing badly to Sergeant Moak on an elongated Troughs board, Balm acts bewildered until Deadsmell leads the squad toward the pickets and praises his timely ruse.",
            refs: [4],
          },
          {
            id: "bh-balm/breach",
            place: "South Wall Breach",
            label: "Hollow oil-filled walls upstairs",
            locator: "Ch. 7 · Part I",
            note: "After carving cleanly through an early street ambush, Throatslitter and Widdershins uncover gourd funnels, massive oil casks, and fresh clay plugs sealing hollow attic walls.",
            refs: [4],
          },
          {
            id: "bh-balm/six-way",
            place: "Six-Way Oil Alley",
            label: "Widdershins’s fire elemental theory",
            locator: "Ch. 7 · Part I",
            note: "Herded into a dark six-way junction with smoke pouring from two lanes, Balm orders scorching armour stripped and cuffs Widdershins for predicting a newborn fire god.",
            refs: [4],
          },
          {
            id: "bh-balm/tenements",
            place: "Eastern Plastered Tenements",
            label: "Joining Hellian’s blistered troop",
            locator: "Ch. 7 · Part II",
            note: "Throatslitter spots half a score of lost Malazans crossing a blazing street, and mud-streaked Balm links his squad to Hellian’s survivors while warning Widdershins quiet.",
            refs: [5],
          },
          {
            id: "bh-balm/temple",
            place: "Temple of the Queen of Dreams",
            label: "Long-knives lowered before the children",
            locator: "Ch. 7 · Part II",
            note: "Reaching the temple threshold beside Hellian and Corporal Reem, Balm sends Throatslitter forward with twin knives until Corabb’s surrender and sixteen frightened children stay their blades.",
            refs: [5],
          },
          {
            id: "bh-balm/pit",
            place: "Temple Floor Pit",
            label: "Intact squad drops beneath the nave",
            locator: "Ch. 7 · Part II",
            note: "Filing into Cuttle’s blasted floor hole with Deadsmell, Galt, Lobe, Throatslitter, and Widdershins still together, Balm drops clear of the furnace into pitch-black rubble.",
            refs: [5],
          },
          {
            id: "bh-balm/avenue",
            place: "Buried Cobblestone Avenue",
            label: "Threatening a child with crypt lizards",
            locator: "Ch. 7 · Part II–III",
            note: "To keep a freezing child crawling past pale lizards and webs, Balm spins tales of flesh-eating crypt lizards until Deadsmell undercuts him from behind by calling them thumb-sized.",
            refs: [5, 6],
          },
          {
            id: "bh-balm/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Blaming Deadsmell for his own screams",
            locator: "Ch. 7 · Part III",
            note: "Prickling with crawling insects at the narrow drop, Balm thanks Hood the screaming ceased—until Deadsmell reminds him it was Balm yelling and that he tossed his knife back in the temple.",
            refs: [6],
          },
          {
            id: "bh-balm/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Witch Eater, Dung God, and vulture visions",
            locator: "Ch. 7 · Part III",
            note: "Drugged by Carelbarra honey, lapsed warlock Balm hallucinates Dal Honese savannah terrors—the serpentine Witch Eater, towering dung beetle Imparala Ar, and eleven-headed Brithan Troop.",
            refs: [6],
          },
          {
            id: "bh-balm/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Suspicion over Fiddler and the prisoner",
            locator: "Ch. 7 · Part III",
            note: "Crawling free behind the children and squadmates at the northern exit, Balm hisses that the rebel prisoner must have murdered Fiddler back inside the dark.",
            refs: [6],
          },
          {
            id: "bh-balm/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Mocking Deadsmell’s whispered prayers",
            locator: "Ch. 8",
            note: "Rubbing crusted mud off his cheeks in the ash camp, Balm needles Corporal Deadsmell for praying underground while grudgingly marveling that their entire squad survived.",
            refs: [7],
          },
        ],
      },
      {
        name: "Sergeant Hellian & Corporal Urb",
        time: "1164 BS · Unconscious Through the Dark",
        tint: "#8e4a6d",
        stops: [
          "Marine & Sapper Camp",
          "Camp North Pickets & Trenches",
          "South Wall Breach",
          "Eastern Plastered Tenements",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Swaying drunk at the pickets, Hellian marches her blistered troop past Bowl’s death to join Balm, supplies Brethless’s cracker in the temple, and refuses the pit until Urb knocks her cold and carries her down the shaft.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-hellian/camp",
            place: "Marine & Sapper Camp",
            label: "Trading a sword for local rot-gut",
            locator: "Ch. 6 & Ch. 7 · Part I",
            note: "Still bitter over her exile from spider-ridden Kartool, hungover Hellian clutches a jug of rot-gut, discovers she traded away her sword, and decides to borrow massive Corporal Urb’s.",
            refs: [3, 4],
          },
          {
            id: "bh-hellian/pickets",
            place: "Camp North Pickets & Trenches",
            label: "Vertigo beside the undermining line",
            locator: "Ch. 7 · Part I",
            note: "Swaying at the muster beside twins Touchy and Brethless, Hellian asks Strings what kind of siege lacks siege engines and insists Y’Ghatan is where Malazans die.",
            refs: [4],
          },
          {
            id: "bh-hellian/breach",
            place: "South Wall Breach",
            label: "Smokers into an ambush house",
            locator: "Ch. 7 · Part I",
            note: "Bouncing off Urb’s back beyond the breach, Hellian drafts stray heavy Hanno and commands Touchy and Brethless to pitch stolen smoker grenados before storming the ambush house fast.",
            refs: [4],
          },
          {
            id: "bh-hellian/tenements",
            place: "Eastern Plastered Tenements",
            label: "Bowl crushed beneath a sheared roof",
            locator: "Ch. 7 · Part I–II",
            note: "An entire upper storey shears onto sapper Bowl, leaving lobster-red, weaponless survivors trailing Hellian, Urb, and Corporal Reem down side alleys until Urb spots Balm’s squad.",
            refs: [4, 5],
          },
          {
            id: "bh-hellian/temple",
            place: "Temple of the Queen of Dreams",
            label: "Brethless’s hidden copper cracker",
            locator: "Ch. 7 · Part II",
            note: "Laughing off Leoman’s bargain with the Queen, Hellian cuffs Brethless into surrendering his stolen copper cracker spike to Cuttle so the sappers can split the nave tiles.",
            refs: [5],
          },
          {
            id: "bh-hellian/pit",
            place: "Temple Floor Pit",
            label: "Urb knocks his sergeant cold",
            locator: "Ch. 7 · Part II",
            note: "Refusing flatly to crawl into a dark hole full of spiders and begging to be killed instead, Hellian is swiftly punched unconscious by Urb so the squad can move her below.",
            refs: [5],
          },
          {
            id: "bh-hellian/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Carried down on Corporal Urb’s back",
            locator: "Ch. 7 · Part III",
            note: "After Urb threatens to carve stuck Balgrid out of the crevasse, the giant corporal lashes still-unconscious Hellian across his broad shoulders to descend the makeshift strap-rope.",
            refs: [6],
          },
          {
            id: "bh-hellian/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Out cold through the honey dreams",
            locator: "Ch. 7 · Part III",
            note: "Spared the spider-lined dark by Urb’s heavy fist and steady carry, Hellian remains mercifully senseless as her squad and the twins stumble through the vault of blue urns.",
            refs: [6],
          },
          {
            id: "bh-hellian/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Waking swollen-jawed in the ash",
            locator: "Ch. 7 · Part III",
            note: "Brought out through the northern exit with her jaw swollen in two places and one eye shut, Hellian begins stirring under Urb’s surprisingly gentle care as Gesler calls roll.",
            refs: [6],
          },
          {
            id: "bh-hellian/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Tied up and scheming for a bottle",
            locator: "Ch. 8",
            note: "Bound safely by her squadmates in the ash camp, furious Hellian plots to sweet-talk Captain Faradan Sort out of a bottle and trade half of it for a blade aimed at Urb.",
            refs: [7],
          },
        ],
      },
      {
        name: "Smiles, Koryk & Corporal Tarr",
        time: "1164 BS · Leading the Sixteen Children",
        tint: "#3f7d8c",
        stops: [
          "Marine & Sapper Camp",
          "South Wall Breach",
          "Palace Gates",
          "Market Plaza",
          "Temple of the Queen of Dreams",
          "Temple Floor Pit",
          "Buried Cobblestone Avenue",
          "Vertical Shaft & Spider Wall",
          "Carelbarra Honey-Jar Vault",
          "Sagged Cornerstone",
          "Sunlit Chimney & Looter’s Exit",
          "North Tell Cliff & Ridge",
        ],
        note: "Koryk vaults the yellow-bird fissure and chants the Seti Child Death Song in the dark, Tarr hauls fat Balgrid through the crevasse, and Smiles lends her knife at the cornerstone before guiding sixteen children out the looter’s tunnel.",
        refs: [3, 4, 5, 6, 7],
        visits: [
          {
            id: "bh-smiles/camp",
            place: "Marine & Sapper Camp",
            label: "Fetishes, throwing-knives, and banter",
            locator: "Ch. 6 & Ch. 7 · Part I",
            note: "After Koryk explains Faradan Sort’s Stormwall past and Bottle shares Smiles’s punishment pack, Koryk ties bone fetishes onto his armour while Smiles flips knives beside shielded Tarr.",
            refs: [3, 4],
          },
          {
            id: "bh-smiles/breach",
            place: "South Wall Breach",
            label: "Koryk leaps the yellow-bird crack",
            locator: "Ch. 7 · Part I",
            note: "Taking Smiles’s coiled rope, half-Seti Koryk clears the shifting fissure over painted yellow birds in one bound before the squad hauls heavily armoured Tarr across the sliding slab.",
            refs: [4],
          },
          {
            id: "bh-smiles/palace-gates",
            place: "Palace Gates",
            label: "Digging Tarr out under rooftop fire",
            locator: "Ch. 7 · Part I",
            note: "After Koryk’s longsword and Smiles’s twin knives cut down drugged ambushers, Bottle pulls swearing Tarr out from a collapsed wall while Smiles watches upper windows with quarrels.",
            refs: [4],
          },
          {
            id: "bh-smiles/market-plaza",
            place: "Market Plaza",
            label: "Binding Strings’s spear wound",
            locator: "Ch. 7 · Part II",
            note: "Across the fiery market concourse, Koryk packs cloth into Strings’s punctured thigh and teams with Bottle and Tarr to haul the bleeding sergeant inside the temple entrance.",
            refs: [5],
          },
          {
            id: "bh-smiles/temple",
            place: "Temple of the Queen of Dreams",
            label: "Shepherding the sixteen urchins",
            locator: "Ch. 7 · Part II",
            note: "Setting Strings by a nave pillar and dropping a smouldering cloak outside, Koryk, Tarr, and grim-faced Smiles take their assigned Y’Ghatan children into the line for the pit.",
            refs: [5],
          },
          {
            id: "bh-smiles/pit",
            place: "Temple Floor Pit",
            label: "Tarr hauls squealing Balgrid through",
            locator: "Ch. 7 · Part II–III",
            note: "While Smiles bites back pain as a trailing boy presses her blistered heels, Tarr drags stout squad mage Balgrid through the tight floor crevasse under Urb’s knife-threats.",
            refs: [5, 6],
          },
          {
            id: "bh-smiles/avenue",
            place: "Buried Cobblestone Avenue",
            label: "Chanting the Seti child-death song",
            locator: "Ch. 7 · Part III",
            note: "When the stalled crawl triggers panic and Shard begins gibbering, Koryk steadies himself with the Seti rite of burial alive while Tarr strips his own harness for the climbing rope.",
            refs: [6],
          },
          {
            id: "bh-smiles/shaft",
            place: "Vertical Shaft & Spider Wall",
            label: "Passing charred straps to the children",
            locator: "Ch. 7 · Part III",
            note: "Shoving a bundle of charred belts and harness leather ahead to the small boy behind bandaged Tavos Pond, Koryk, Tarr, and Smiles guide the children down the sheer drop.",
            refs: [6],
          },
          {
            id: "bh-smiles/honey-vault",
            place: "Carelbarra Honey-Jar Vault",
            label: "Tide-sacrifice terror and empty oblivion",
            locator: "Ch. 7 · Part III",
            note: "Beneath Carelbarra’s narcotic spell, Smiles relives being offered to Mael on wet tidal sands while Koryk—who trusts no gods—meets only calm, visitorless oblivion.",
            refs: [6],
          },
          {
            id: "bh-smiles/cornerstone",
            place: "Sagged Cornerstone",
            label: "Smiles’s throwing-knife snaps digging",
            locator: "Ch. 7 · Part III",
            note: "Passing one of her throwing-knives forward through the scrambling urchins, Smiles watches the children squeeze past the tipped block before Cuttle breaks her blade tip prying beneath it.",
            refs: [6],
          },
          {
            id: "bh-smiles/exit",
            place: "Sunlit Chimney & Looter’s Exit",
            label: "Leading sixteen children out the looter’s tunnel",
            locator: "Ch. 7 · Part III",
            note: "Sent down the mined pit after a dropped child, Smiles discovers an angled looter’s shaft climbing straight into open air and leads all sixteen urchins safely onto the ash scree.",
            refs: [6],
          },
          {
            id: "bh-smiles/ridge",
            place: "North Tell Cliff & Ridge",
            label: "Night sky, fetishes, and a warning knife",
            locator: "Ch. 7 · Part III & Ch. 8",
            note: "Surrounded by clinging children as Tarr staggers awake at the cliff, Smiles keeps staring up at the stars—then flicks a spare knife past Koryk’s leg when he claims his fetishes hide him from gods.",
            refs: [6, 7],
          },
        ],
      },
      {
        name: "Fist Temul & Warleader Gall",
        time: "1164 BS · Cavalry Encirclement",
        tint: "#6d5b2d",
        stops: [
          "Sixteen Barrows",
          "Eastern Siege Lines",
          "Fourth Bastion",
          "West Road to Lothal",
          "Adjunct’s Command Tent",
        ],
        note: "From Dassem’s barrow Temul recommends a night sapper breach; his Wickans, Seti and Gall’s Burned Tears ring Y’Ghatan to the Lothal road, watch the firestorm erase the walls, and later drag runaway Sinn back to Tavore.",
        refs: [3, 4, 5, 6],
        visits: [
          {
            id: "bh-temul/barrows",
            place: "Sixteen Barrows",
            label: "Coltaine’s shadow and the two-pace trench",
            locator: "Ch. 6",
            note: "Atop the central barrow pedestal, Temul reports Y’Ghatan’s sealed gates, twelve evenly spaced ballistae, and shallow outer trench while Gall warns Leoman intends to bleed them.",
            refs: [3],
          },
          {
            id: "bh-temul/eastern-lines",
            place: "Eastern Siege Lines",
            label: "Dividing Wickans, Seti, and Burned Tears",
            locator: "Ch. 6 & Ch. 7 · Part I",
            note: "While Gall waits beside Tavore on the southern road, Temul splits Wickan, Seti, and Khundryl horse-warriors into wide mobile rings patrolling the eastern and northern approaches.",
            refs: [3, 4],
          },
          {
            id: "bh-temul/fourth-bastion",
            place: "Fourth Bastion",
            label: "Sealing the northwest perimeter",
            locator: "Ch. 7 · Part I",
            note: "Riding past the un-rebuilt northwest corner as Crump’s blast shakes the night sky and flame-shot clouds billow upward, Temul’s riders confirm not a single rebel slips the cordon.",
            refs: [4],
          },
          {
            id: "bh-temul/west-road",
            place: "West Road to Lothal",
            label: "Watching Y’Ghatan burn from the slope",
            locator: "Ch. 7 · Part I–II",
            note: "Reining up on the slope of the Lothal road where refugees had fled days before, Temul stares in stunned silence as oil-fed gouts consume the bastions and walls.",
            refs: [4, 5],
          },
          {
            id: "bh-temul/command",
            place: "Adjunct’s Command Tent",
            label: "Dragging bloodied runaway Sinn inside",
            locator: "Ch. 7 · Part III",
            note: "Dust-caked with three fresh claw-slashes down his cheek, Temul hauls runaway Sinn into Tavore’s tent—and later rides in vain after Sort and the girl desert on the march.",
            refs: [6],
          },
        ],
      },
    ],
  };

  // Put The Bonehunters FIRST (book-01.json) and Night of Knives SECOND (book-02.json)!
  return [book2, book1];
}

// ── Assemble & Write Sheet ──────────────────────────────────────────────────
function buildSheet() {
  const land = buildLand();
  const scene = buildScene();
  const geography = buildGeography(scene);
  const places = buildPlaces();
  const passages = buildPassages();
  const books = buildBooks();

  return {
    id: "malazan-yghatan",
    title: "Malazan",
    name: "Y’Ghatan · The Firestorm & Under-City",
    author: "Steven Erikson & Ian C. Esslemont",
    category: "Fantasy",
    layout: "urban",
    preview: [14, 14, 1372, 932],
    note: geography.note,
    sources: geography.sources,
    geography,
    land,
    places,
    passages,
    books,
  };
}

function main() {
  const outDir = process.argv[2] ? path.resolve(process.argv[2]) : OUT_DIR;
  const sheet = buildSheet();
  const res = writeSheet(outDir, sheet);
  fs.writeFileSync(path.join(outDir, "STAGE"), "live\n", "utf8");

  const { books, land, geography: { structures, lines }, places, passages } = sheet;
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  const stopCount = books.reduce((n, b) => n + b.routes.reduce((s, r) => s + r.stops.length, 0), 0);
  const visitCount = books.reduce((n, b) => n + b.routes.reduce((s, r) => s + (r.visits?.length || 0), 0), 0);
  console.log(
    `Wrote ${res.spec}\n` +
      `  plate SVG: ${res.bytes.toLocaleString("en")} B / ${res.limit.toLocaleString("en")} B (${Math.round((res.bytes / res.limit) * 100)}%)\n` +
      `  blocks: ${land.blocks.length}, roads: ${land.roads.length}, structures: ${structures.length}, lines: ${lines.length}\n` +
      `  settlements: ${Object.keys(places.settlements).length}, estimates: ${Object.keys(places.estimates).length}, details: ${Object.keys(places.details).length}\n` +
      `  books: ${books.length}, routes: ${routeCount}, stops: ${stopCount}, visits: ${visitCount}, passages: ${passages.length}`,
  );
}

if (require.main === module) main();
module.exports = { buildSheet };
