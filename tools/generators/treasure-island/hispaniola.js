// Canonical standard-3 museum-print naval architectural cutaway for treasure-island-hispaniola
// ("The Hispaniola", Tier 2 atlas elevation).
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and monochrome Ink:
//   - horizon: 960 (unified light-ground museum print; ZERO dark painted chiaroscuro)
//   - strictly reference-only architectural cutaway at rest (sOf = 0, tOf = 0, zero baked figures or story captions)
//   - two-masted 18th-century Bristol schooner (200 tons) drawn Stern-Left to Bow-Right with every
//     text-named compartment, structural deck beams, hanging knees, bulkheads, unbroken raked masts,
//     mizzen cross-trees, bowsprit/jib-boom, brass nine-pounder swivel gun, waist apple barrel,
//     clinker waterline small craft, and estimated draughtsman's scale bar
//   - 2 toggleable canonical geography.overlays[] (defaultOn: false)
//   - unbroken solo routes (routes[0] Jim Hawkins + Silver, Hands, Smollett, Livesey, Trelawney, Gray,
//     Redruth, O'Brien), 2 curated reading tours, and 2 canonical character_groups
//   - 100% of facts, citations, labels, and notes loaded from sources/treasure-island/ via tools/kit/source.js
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, lean, faults, weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  sheetTours,
  tagSheet,
  tellNames,
  outBase,
} = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");

const { shape, line, group, box, ring, smooth, times, opening } = K;
const { pen, facet, strokes, joined, diamond } = P;

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "treasure-island";
const SHEET_ID = "treasure-island-hispaniola";

// Restrained archival mineral accents strictly on small non-text fixtures, spars, brasswork & timber trim.
// ALL text-bearing cutaway interiors, water, seabed, and title plaque fills keep style-native tint: null
// so Folio stays warm cream parchment, Blueprint turns authentic Prussian navy with crisp white type,
// and Ink prints lossless monochrome copperplate engraving!
const PAL = {
  oakDk: "#6d4d2f",
  oakMd: "#9a7449",
  oakLt: "#be9a68",
  brass: "#c89d46",
  brassDk: "#9b7428",
  ironDk: "#4d5b66",
  ironMd: "#71808c",
  canvas: "#e4d8bd",
  copper: "#b36442",
  hide: "#8d7456",
};

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

function writeCompactJSON(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  writeKitJSON(filePath, curlyTree(data));
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

// ══════════════════════════════════════════════════════════════════════════════
// MASTER NAVAL ARCHITECTURE COORDINATES (1400 × 960 Plate, Stern Left → Bow Right)
// ══════════════════════════════════════════════════════════════════════════════
const WATER_Y = 668;
const DECK_FLOOR_Y = 662;  // 'Tween-deck living quarters floor
const HOLD_TOP_Y = 670;    // Lower hold ceiling beam underside
const KEELSON_Y = 776;     // Hold floor / keelson top
const KEEL_BOT_Y = 794;    // Bottom of solid oak keel

// Gentle 18th-century schooner deck sheer curve (highest at stern & bow, lowest amidships)
function deckY(x) {
  const u = (x - 640) / 454; // -1 at stern (186), 0 amidships (640), +1 at bow (1094)
  return 534 - 12 * u * u;
}
function railY(x) {
  return deckY(x) - 21;
}

// Raked mast axis interpolation (aft rake ~5.5° for authentic Bristol schooner profile)
function mastX(xKeel, yKeel, xTruck, yTruck, y) {
  const t = (y - yKeel) / (yTruck - yKeel);
  return xKeel + (xTruck - xKeel) * t;
}

const MAIN_MAST = { xKeel: 594, yKeel: KEELSON_Y, xTruck: 526, yTruck: 76, yCross: 196 };
const FORE_MAST = { xKeel: 898, yKeel: KEELSON_Y, xTruck: 836, yTruck: 96, yCross: 212 };

const mainX = (y) => mastX(MAIN_MAST.xKeel, MAIN_MAST.yKeel, MAIN_MAST.xTruck, MAIN_MAST.yTruck, y);
const foreX = (y) => mastX(FORE_MAST.xKeel, FORE_MAST.yKeel, FORE_MAST.xTruck, FORE_MAST.yTruck, y);

// Dashed architectural leader with neat open chevron (renders cleanly in SVG & Canvas2D)
function dashedLeader(x1, y1, x2, y2, dashLen = 6.5, gapLen = 4.5, w = 1.1) {
  const dx = x2 - x1, dy = y2 - y1;
  const total = Math.hypot(dx, dy);
  if (total < 6) return null;
  const ux = dx / total, uy = dy / total;
  const segs = [];
  for (let s = 0; s < total - 3; s += dashLen + gapLen) {
    const e = Math.min(total, s + dashLen);
    segs.push([[x1 + ux * s, y1 + uy * s], [x1 + ux * e, y1 + uy * e]]);
  }
  const nx = -uy, ny = ux;
  const tip = [x2, y2];
  segs.push(
    [[x2 - ux * 6.0 + nx * 3.0, y2 - uy * 6.0 + ny * 3.0], tip],
    [[x2 - ux * 6.0 - nx * 3.0, y2 - uy * 6.0 - ny * 3.0], tip],
  );
  return strokes(segs, w, null);
}

// Solid timber doorway frame seated flush on a floor deck (never cuts across mast trunks!)
function shipDoorway(x, yFloor, w, h) {
  const y = yFloor - h;
  const out = [[x, yFloor], [x, y + 5], [x + 4, y], [x + w - 4, y], [x + w, y + 5], [x + w, yFloor]];
  return group(
    shape(out, "cutaway", null, null),
    pen(out, 1.0, { press: [0.9, 0.9], curved: false }),
  );
}

// Structural oak hanging knee bracketing a bulkhead-to-deck-beam corner (authentic naval carpentry!)
function hangingKnee(x, y, side = 1, w = 13, h = 15) {
  const pts = [
    [x, y], [x + side * w, y], [x + side * w * 0.62, y + h * 0.34],
    [x + side * w * 0.28, y + h * 0.68], [x, y + h],
  ];
  return shape(pts, "masonry", PAL.oakDk, null);
}

// Steep wooden ship's companionway ladder (parallel stringers + wooden treads)
function shipLadder(xTop, yTop, xBot, yBot, rungs = 8) {
  const dx = xBot - xTop, dy = yBot - yTop;
  const len = Math.hypot(dx, dy);
  const nx = (-dy / len) * 5.2, ny = (dx / len) * 5.2;
  const segs = [
    [[xTop + nx, yTop + ny], [xBot + nx, yBot + ny]],
    [[xTop - nx, yTop - ny], [xBot - nx, yBot - ny]],
  ];
  for (let i = 1; i < rungs; i++) {
    const t = i / rungs;
    const rx = xTop + dx * t, ry = yTop + dy * t;
    segs.push([[rx - nx, ry - ny], [rx + nx, ry + ny]]);
  }
  return strokes(segs, 1.05, PAL.oakDk);
}

// Hooped wooden ship's cask/keg/barrel in architectural elevation
function woodBarrel(cx, yBot, w, h, { tint = PAL.oakMd, broached = false } = {}) {
  const hw = w * 0.5, bulge = w * 0.11;
  const yTop = yBot - h;
  const pts = [
    [cx - hw + 2, yTop], [cx + hw - 2, yTop],
    [cx + hw + bulge, yTop + h * 0.34], [cx + hw + bulge, yTop + h * 0.66],
    [cx + hw - 1.5, yBot], [cx - hw + 1.5, yBot],
    [cx - hw - bulge, yTop + h * 0.66], [cx - hw - bulge, yTop + h * 0.34],
  ];
  const hoops = [
    [[cx - hw - bulge * 0.5, yTop + h * 0.2], [cx + hw + bulge * 0.5, yTop + h * 0.2]],
    [[cx - hw - bulge * 0.9, yTop + h * 0.5], [cx + hw + bulge * 0.9, yTop + h * 0.5]],
    [[cx - hw - bulge * 0.5, yTop + h * 0.8], [cx + hw + bulge * 0.5, yTop + h * 0.8]],
    [[cx - hw * 0.35, yTop + 1], [cx - hw * 0.38, yBot - 1]],
    [[cx + hw * 0.35, yTop + 1], [cx + hw * 0.38, yBot - 1]],
  ];
  return group(
    shape(pts, "masonry", tint, null),
    strokes(hoops, 0.72, PAL.ironDk),
    broached && shape(ring(cx, yTop + 1, hw - 1.5, 2.8, 10), "interior", PAL.oakDk, null),
  );
}

// Slung canvas shipboard hammock suspended cleanly between deck beams
function slungHammock(x0, x1, yHang, sag = 15) {
  const xm = (x0 + x1) * 0.5;
  const topEdge = smooth([[x0 + 8, yHang + sag * 0.45], [xm, yHang + sag * 0.82], [x1 - 8, yHang + sag * 0.45]], 8, false);
  const botEdge = smooth([[x1 - 8, yHang + sag * 0.52], [xm, yHang + sag * 1.25], [x0 + 8, yHang + sag * 0.52]], 8, false);
  return group(
    shape([...topEdge, ...botEdge], "cutaway", PAL.canvas, null),
    strokes([
      [[x0, yHang], [x0 + 9, yHang + sag * 0.48]],
      [[x1, yHang], [x1 - 9, yHang + sag * 0.48]],
    ], 0.72, null),
  );
}

// Tapered wooden spar polygon between two endpoints
function sparPoly(x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  return [
    [x1 + nx * r1, y1 + ny * r1],
    [x2 + nx * r2, y2 + ny * r2],
    [x2 - nx * r2, y2 - ny * r2],
    [x1 - nx * r1, y1 - ny * r1],
  ];
}

// Wooden rigging block / pulley detail at yardarms & gaff peaks
function riggingBlock(cx, cy, r = 2.6) {
  return group(
    shape(ring(cx, cy, r, r * 1.3, 8), "masonry", PAL.oakDk, null),
    shape(ring(cx, cy, r * 0.38, r * 0.38, 6), "metal", PAL.brass, null),
  );
}

// ── Layer 0: Sculpted Anchorage Sea Waterline & Bright Sandy Seabed ──
function drawSeaAndSeabed() {
  const parts = [];

  // Smoothly undulating sea waterline (x = 14..1386, y ≈ 668) over sculpted sandy anchorage floor
  const seaSurface = times(42, (i) => {
    const x = 14 + (i / 41) * (1386 - 14);
    const wave = Math.sin(i * 1.15) * 1.5 + Math.cos(i * 0.55) * 0.7;
    return [x, WATER_Y + wave];
  });
  const seaBed = smooth([
    [14, 880], [160, 888], [340, 892], [540, 894], [740, 892], [960, 888], [1180, 882], [1386, 876],
  ], 18);
  const subSand = smooth([
    [14, 916], [260, 922], [540, 924], [840, 922], [1140, 916], [1386, 912],
  ], 18);

  // Style-native tint: null on water & seabed so Folio, Blueprint, and Ink all render authentically!
  parts.push(
    shape([...seaSurface, ...seaBed.slice().reverse()], "water", null, "wave"),
    pen(seaSurface, 1.4, { press: [1, 1], curved: false }),
    // Subtle depth wash beneath keel + sculpted sandy seabed strata
    shape([...seaBed, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shape([...subSand, [1386, 946], [14, 946]], "foundation", null, "cross"),
    pen(seaBed, 1.25, { press: [1, 1], curved: false }),
    pen(subSand, 0.85, { press: [0.85, 0.85], curved: false }),
  );

  // Delicate underwater sand-ripple engravings & submerged small cobbles on the shallow bay floor
  const ripples = [
    [[64, 898], [148, 896]], [[224, 904], [312, 902]], [[412, 906], [496, 904]],
    [[618, 906], [716, 904]], [[842, 902], [936, 900]], [[1064, 896], [1166, 894]], [[1248, 892], [1342, 890]],
  ];
  parts.push(
    strokes(ripples, 0.65, null),
    ...[
      [112, 905, 4.2, 2.0], [362, 910, 5.0, 2.2], [556, 912, 3.8, 1.8],
      [784, 908, 4.6, 2.0], [1018, 904, 4.0, 1.9], [1298, 898, 4.4, 2.1],
    ].map(([px, py, rx, ry]) => shape(ring(px, py, rx, ry, 7), "foundation", null, null)),
  );

  return group(parts);
}

// ── Layer 1: Commanding Two-Masted 18th-Century Topsail Schooner Rigging & Spars ──
function drawMastsAndRigging() {
  const parts = [];

  // ── A. MAIN / "MIZZEN" MAST (Aft Mast, stepped x=594 -> cross-trees x=538,y=196 -> truck x=526,y=76) ──
  const mHoundX = mainX(MAIN_MAST.yCross);
  const mCapX = mainX(176);

  // Standing shrouds & horizontal ratlines straddling the main/mizzen mast symmetrically (center x=569)
  const mainShroudXs = [545, 561, 577, 593];
  const mainShroudSegs = [];
  for (const sx of mainShroudXs) {
    mainShroudSegs.push([[mHoundX + (sx - 569) * 0.14, MAIN_MAST.yCross + 6], [sx, 518]]);
  }
  for (let r = 1; r <= 16; r++) {
    const t = r / 17;
    const ly = (MAIN_MAST.yCross + 8) + t * (516 - (MAIN_MAST.yCross + 8));
    const lx0 = (mHoundX + (mainShroudXs[0] - 569) * 0.14) * (1 - t) + mainShroudXs[0] * t;
    const lx1 = (mHoundX + (mainShroudXs[3] - 569) * 0.14) * (1 - t) + mainShroudXs[3] * t;
    mainShroudSegs.push([[lx0, ly], [lx1, ly]]);
  }
  parts.push(strokes(mainShroudSegs, 0.72, null));

  // Bulwark chainplate channel & paired deadeyes centered symmetrically on main/mizzen mast
  parts.push(shape(box(541, 518, 56, 4.5), "masonry", PAL.oakDk, null));
  for (const sx of mainShroudXs) {
    parts.push(
      shape(ring(sx, 514, 2.7, 2.7, 8), "masonry", PAL.oakDk, null),
      shape(ring(sx, 522, 2.3, 2.3, 8), "metal", PAL.ironDk, null),
    );
  }

  // Main-gaff (x=544,y=256 aft to peak x=346,y=188) + neatly furled gaff-sail & halyards
  const gaffStart = [mainX(256) - 4, 256];
  const gaffPeak = [346, 188];
  parts.push(
    shape(sparPoly(gaffStart[0], gaffStart[1], 3.4, gaffPeak[0], gaffPeak[1], 2.1), "masonry", PAL.oakLt, null),
    shape(smooth([
      [gaffStart[0] - 2, gaffStart[1] + 3], [468, 238], [404, 216], [gaffPeak[0] + 6, gaffPeak[1] + 4],
      [406, 224], [472, 248], [gaffStart[0] - 4, gaffStart[1] + 12],
    ], 10, true), "cutaway", PAL.canvas, null),
    // Gaff sail reef bands
    strokes([
      [[386, 206], [383, 214]], [[426, 220], [423, 229]], [[466, 234], [463, 244]], [[506, 248], [503, 258]],
    ], 0.65, PAL.oakDk),
    riggingBlock(gaffPeak[0] + 8, gaffPeak[1] + 4, 2.5),
    riggingBlock(428, 216, 2.3),
    line([[gaffPeak[0] + 8, gaffPeak[1] + 3], [mCapX, 170]], 0.9, "cable"),
    line([[428, 216], [mCapX, 182]], 0.85, "cable"),
    line([[gaffStart[0], gaffStart[1]], [mHoundX, 200]], 0.85, "cable"),
  );

  // Main-boom raised cleanly clear of Companion roof (x=558,y=454 to x=204,y=442) + furled mainsail & boom sheet
  const boomStart = [mainX(454) - 5, 454];
  const boomEnd = [204, 442];
  parts.push(
    shape(sparPoly(boomStart[0], boomStart[1], 4.0, boomEnd[0], boomEnd[1], 2.5), "masonry", PAL.oakLt, null),
    shape(smooth([
      [boomEnd[0] + 8, boomEnd[1] - 2], [308, 442], [430, 447], [boomStart[0] - 4, boomStart[1] - 3],
      [430, 455], [308, 450], [boomEnd[0] + 8, boomEnd[1] + 3],
    ], 10, true), "cutaway", PAL.canvas, null),
    // Furled mainsail gaskets along main-boom
    strokes(times(7, (i) => {
      const gx = 248 + i * 44;
      const gy = 442 + (gx - 204) / (558 - 204) * 12;
      return [[gx, gy - 4], [gx, gy + 5]];
    }), 0.65, PAL.oakDk),
    riggingBlock(220, 447, 2.5),
    line([[284, 445], [mCapX, 176]], 0.85, "cable"),
    line([[220, 447], [220, 502]], 0.9, "cable"),
  );

  // Lower main/mizzen mast + doubling + topmast + iron hoops + prominent MIZZEN CROSS-TREES + truck
  parts.push(
    shape(sparPoly(MAIN_MAST.xKeel, MAIN_MAST.yKeel, 7.2, mCapX, 176, 4.6), "masonry", PAL.oakLt, null),
    shape(sparPoly(mHoundX + 3.2, 206, 3.8, MAIN_MAST.xTruck, MAIN_MAST.yTruck, 2.0), "masonry", PAL.oakLt, null),
    shape(box(mCapX - 7, 173, 16, 6), "masonry", PAL.oakDk, null),
    // Prominent MIZZEN CROSS-TREES & trestle-trees platform at y=196 with structural brackets
    shape(box(mHoundX - 25, MAIN_MAST.yCross - 3.5, 50, 7), "masonry", PAL.oakDk, null),
    shape(box(mHoundX - 18, MAIN_MAST.yCross + 3.5, 36, 4.5), "masonry", PAL.oakMd, null),
    shape(box(mHoundX - 11, MAIN_MAST.yCross + 8, 22, 4), "masonry", PAL.oakDk, null),
    strokes([
      [[mHoundX - 20, MAIN_MAST.yCross - 3.5], [mHoundX - 20, MAIN_MAST.yCross + 8]],
      [[mHoundX + 20, MAIN_MAST.yCross - 3.5], [mHoundX + 20, MAIN_MAST.yCross + 8]],
      [[mHoundX - 12, MAIN_MAST.yCross - 3.5], [mHoundX - 12, MAIN_MAST.yCross + 12]],
      [[mHoundX + 12, MAIN_MAST.yCross - 3.5], [mHoundX + 12, MAIN_MAST.yCross + 12]],
    ], 1.1, PAL.ironDk),
    // Topmast shrouds rising from cross-trees ends up to topmast hounds (y=124)
    strokes([
      [[mHoundX - 22, MAIN_MAST.yCross - 3], [mainX(124), 124]],
      [[mHoundX + 22, MAIN_MAST.yCross - 3], [mainX(124), 124]],
    ], 0.72, null),
    // Masthead truck ball & neutral reference swallowtail burgee (NOT Jolly Roger at rest!)
    shape(ring(MAIN_MAST.xTruck, MAIN_MAST.yTruck - 2, 3.2, 2.2, 8), "metal", PAL.brass, null),
    shape([
      [MAIN_MAST.xTruck - 2, MAIN_MAST.yTruck + 1], [MAIN_MAST.xTruck - 38, MAIN_MAST.yTruck + 4],
      [MAIN_MAST.xTruck - 28, MAIN_MAST.yTruck + 8], [MAIN_MAST.xTruck - 38, MAIN_MAST.yTruck + 12],
      [MAIN_MAST.xTruck - 2, MAIN_MAST.yTruck + 11],
    ], "cutaway", PAL.canvas, null),
    strokes(times(7, (i) => {
      const hy = 278 + i * 32;
      const hx = mainX(hy);
      return [[hx - 6.2, hy], [hx + 6.2, hy]];
    }), 1.0, PAL.ironDk),
    // Aft backstay to stern quarter-channel (strictly right of Companion!)
    line([[mainX(124), 124], [430, 514]], 0.9, "cable"),
  );

  // ── B. FOREMAST (Stepped x=898 -> cross-trees x=846,y=212 -> truck x=836,y=96) ──
  const fHoundX = foreX(FORE_MAST.yCross);
  const fCapX = foreX(192);

  // Fore shrouds & ratlines straddling the foremast symmetrically (center x=873)
  const foreShroudXs = [849, 865, 881, 897];
  const foreShroudSegs = [];
  for (const sx of foreShroudXs) {
    foreShroudSegs.push([[fHoundX + (sx - 873) * 0.14, FORE_MAST.yCross + 6], [sx, 516]]);
  }
  for (let r = 1; r <= 15; r++) {
    const t = r / 16;
    const ly = (FORE_MAST.yCross + 8) + t * (514 - (FORE_MAST.yCross + 8));
    const lx0 = (fHoundX + (foreShroudXs[0] - 873) * 0.14) * (1 - t) + foreShroudXs[0] * t;
    const lx1 = (fHoundX + (foreShroudXs[3] - 873) * 0.14) * (1 - t) + foreShroudXs[3] * t;
    foreShroudSegs.push([[lx0, ly], [lx1, ly]]);
  }
  parts.push(strokes(foreShroudSegs, 0.72, null));
  parts.push(shape(box(845, 516, 56, 4.5), "masonry", PAL.oakDk, null));
  for (const sx of foreShroudXs) {
    parts.push(
      shape(ring(sx, 512, 2.7, 2.7, 8), "masonry", PAL.oakDk, null),
      shape(ring(sx, 520, 2.3, 2.3, 8), "metal", PAL.ironDk, null),
    );
  }

  // Square topsail yard & lower fore-yard + fore-gaff
  const fYardHi = 248, fYardLo = 338;
  const fYardHiX = foreX(fYardHi), fYardLoX = foreX(fYardLo);
  const fgStart = [foreX(302) - 4, 302];
  const fgPeak = [696, 248];
  parts.push(
    shape(sparPoly(fgStart[0], fgStart[1], 3.0, fgPeak[0], fgPeak[1], 1.9), "masonry", PAL.oakLt, null),
    shape(smooth([
      [fgStart[0] - 2, fgStart[1] + 3], [776, 282], [fgPeak[0] + 6, fgPeak[1] + 4],
      [776, 290], [fgStart[0] - 3, fgStart[1] + 10],
    ], 10, true), "cutaway", PAL.canvas, null),
    riggingBlock(fgPeak[0] + 8, fgPeak[1] + 4, 2.3),
    line([[fgPeak[0] + 8, fgPeak[1] + 3], [fCapX, 186]], 0.85, "cable"),
    // Fore topsail yard & lower fore-yard with furled square canvas & yard blocks
    shape(sparPoly(fYardHiX - 44, fYardHi, 2.2, fYardHiX + 44, fYardHi, 2.2), "masonry", PAL.oakLt, null),
    shape(smooth([
      [fYardHiX - 38, fYardHi + 1], [fYardHiX, fYardHi + 8], [fYardHiX + 38, fYardHi + 1],
      [fYardHiX, fYardHi + 2],
    ], 8, true), "cutaway", PAL.canvas, null),
    riggingBlock(fYardHiX - 42, fYardHi + 2, 2.0),
    riggingBlock(fYardHiX + 42, fYardHi + 2, 2.0),
    shape(sparPoly(fYardLoX - 58, fYardLo, 2.6, fYardLoX + 58, fYardLo, 2.6), "masonry", PAL.oakLt, null),
    shape(smooth([
      [fYardLoX - 50, fYardLo + 2], [fYardLoX, fYardLo + 10], [fYardLoX + 50, fYardLo + 2],
      [fYardLoX, fYardLo + 3],
    ], 8, true), "cutaway", PAL.canvas, null),
    riggingBlock(fYardLoX - 54, fYardLo + 2, 2.2),
    riggingBlock(fYardLoX + 54, fYardLo + 2, 2.2),
    line([[fYardHiX - 42, fYardHi], [foreX(148), 148]], 0.75, "cable"),
    line([[fYardHiX + 42, fYardHi], [foreX(148), 148]], 0.75, "cable"),
    line([[fYardLoX - 54, fYardLo], [fCapX, 196]], 0.75, "cable"),
    line([[fYardLoX + 54, fYardLo], [fCapX, 196]], 0.75, "cable"),
  );

  // Lower foremast + topmast + fore cross-trees + truck + ONE clean inter-mast spring stay + topmast triatic stay
  parts.push(
    shape(sparPoly(FORE_MAST.xKeel, FORE_MAST.yKeel, 7.0, fCapX, 192, 4.4), "masonry", PAL.oakLt, null),
    shape(sparPoly(fHoundX + 3.0, 222, 3.6, FORE_MAST.xTruck, FORE_MAST.yTruck, 1.9), "masonry", PAL.oakLt, null),
    shape(box(fCapX - 7, 189, 15, 6), "masonry", PAL.oakDk, null),
    shape(box(fHoundX - 22, FORE_MAST.yCross - 3, 44, 6.5), "masonry", PAL.oakDk, null),
    shape(box(fHoundX - 15, FORE_MAST.yCross + 3.5, 30, 4), "masonry", PAL.oakMd, null),
    shape(box(fHoundX - 9, FORE_MAST.yCross + 7.5, 18, 3.5), "masonry", PAL.oakDk, null),
    strokes([
      [[fHoundX - 18, FORE_MAST.yCross - 3], [foreX(142), 142]],
      [[fHoundX + 18, FORE_MAST.yCross - 3], [foreX(142), 142]],
    ], 0.72, null),
    shape(ring(FORE_MAST.xTruck, FORE_MAST.yTruck - 2, 2.8, 2.0, 8), "metal", PAL.brass, null),
    strokes(times(6, (i) => {
      const hy = 310 + i * 32;
      const hx = foreX(hy);
      return [[hx - 6.0, hy], [hx + 6.0, hy]];
    }), 1.0, PAL.ironDk),
    // Single crisp horizontal spring stay + high topmast triatic stay framing "Mizzen cross-trees" cleanly!
    line([[mHoundX + 14, MAIN_MAST.yCross], [fHoundX - 12, FORE_MAST.yCross]], 1.05, "cable"),
    line([[mainX(94) + 3, 94], [foreX(112) - 3, 112]], 0.8, "cable"),
  );

  // ── C. BOWSPRIT, JIB-BOOM, DOLPHIN-STRIKER & HEADSTAYS (x=1042,y=524 → x=1328,y=418) ──
  const bowBase = [1042, 524];
  const bowCap = [1192, 468];
  const jibTip = [1328, 418];
  parts.push(
    shape(sparPoly(bowBase[0], bowBase[1], 6.4, bowCap[0], bowCap[1], 4.2), "masonry", PAL.oakLt, null),
    shape(sparPoly(1152, 480, 3.6, jibTip[0], jibTip[1], 1.8), "masonry", PAL.oakLt, null),
    shape(box(1186, 462, 10, 14), "masonry", PAL.oakDk, null),
    strokes([
      [[1088, 502], [1093, 515]], [[1096, 499], [1101, 512]], [[1104, 496], [1109, 509]],
    ], 1.15, PAL.ironDk),
    // Vertical martingale / dolphin-striker under bowsprit cap + bobstays to cutwater
    shape(sparPoly(1191, 474, 2.2, 1188, 522, 1.4), "masonry", PAL.oakDk, null),
    line([[1188, 520], [1082, 594]], 1.05, "cable"),
    line([[1188, 520], [jibTip[0] - 4, jibTip[1] + 2]], 0.9, "cable"),
    line([[1152, 486], [1084, 574]], 1.0, "cable"),
    // Fore-stay, jib stay & flying-jib stay sweeping cleanly to bowsprit & jib-boom
    line([[fHoundX + 4, FORE_MAST.yCross + 2], [1136, 488]], 1.15, "cable"),
    line([[foreX(176) + 3, 176], [1238, 452]], 1.0, "cable"),
    line([[foreX(136) + 3, 136], [jibTip[0] - 4, jibTip[1] + 1]], 0.95, "cable"),
    // Furled jib canvas tucked neatly along outer bowsprit/jib-boom
    shape(smooth([
      [1146, 482], [1218, 454], [1292, 428], [1222, 464], [1152, 490],
    ], 8, true), "cutaway", PAL.canvas, null),
    // Taut anchor hawser sweeping cleanly from bow hawse-hole (1082,566) BETWEEN the two Gigs & Coracle to seabed!
    pen(smooth([[1082, 566], [1188, 600], [1244, 668], [1260, 768], [1274, 880]], 14, false), 1.45, { press: [1, 1], curved: false }),
  );

  // Clean dashed architectural leaders keeping clear of rigging stays & main-boom!
  parts.push(
    dashedLeader(620, 152, mHoundX + 26, MAIN_MAST.yCross - 2), // Mizzen cross-trees -> cross-trees
    dashedLeader(938, 128, foreX(128) + 8, 128),                // Foremast -> fore-topmast above flying-jib stay!
    dashedLeader(1316, 366, 1326, 412),                         // Bowsprit & jib-boom -> jib-boom tip above all stays!
    dashedLeader(170, 482, 280, 482),                           // Companion -> deckhouse (clear of boom, tiller & stays!)
    dashedLeader(658, 412, 658, 494),                           // Brass nine-pounder swivel gun -> gun
    dashedLeader(724, 466, 724, 498),                           // Apple Barrel -> barrel (clear of flue!)
    dashedLeader(1238, 822, 1264, 822),                         // Anchor hawser -> taut bow cable
    dashedLeader(1314, 704, 1300, 682),                         // Ben Gunn's Coracle -> coracle
  );

  return group(parts);
}

// ── Layer 2: Outer Timber Schooner Hull, Transom Stern, Cutwater, Keel, Rudder & Anchor ──
function drawOuterHullAndStructure() {
  const parts = [];

  // Sweeping outer 18th-century schooner hull silhouette (Stern Left x=184 -> Bow Right x=1098)
  const sheerPts = times(19, (i) => {
    const x = 184 + (i / 18) * (1098 - 184);
    return [x, railY(x)];
  });
  const bowCurve = smooth([
    [1098, railY(1098)],
    [1094, 542], [1086, 594], [1074, 650], [1058, 706], [1036, 756], [1006, KEEL_BOT_Y],
  ], 10, false);
  const sternCurve = smooth([
    [224, KEEL_BOT_Y], [218, 748], [210, 694], [198, 646], [186, 616], [180, 562], [184, railY(184)],
  ], 10, false);
  const outerHull = [...sheerPts, ...bowCurve.slice(1), ...sternCurve];

  // Outer timber planking shell (style-native masonry + horizontal strake hatch)
  parts.push(
    shape(outerHull, "masonry", null, "horizontal"),
    // Solid oak keel timber & stem/stern deadwood shoe along bottom
    shape([
      [224, KEELSON_Y], [1004, KEELSON_Y], [1006, KEEL_BOT_Y], [224, KEEL_BOT_Y],
    ], "masonry", PAL.oakDk, null),
    // Keel timber scarf & bolt ticks along oak keel
    strokes(times(11, (i) => {
      const kx = 264 + i * 70;
      return [[kx, KEELSON_Y + 3], [kx, KEEL_BOT_Y - 3]];
    }), 0.85, PAL.ironDk),
    // Curved bow cutwater knee & oak trailboards under bowsprit
    shape([
      [1086, 514], [1116, 504], [1108, 540], [1090, 588], [1078, 622], [1086, 560],
    ], "masonry", PAL.oakMd, null),
    // Carved trailboard brass rail molding on bow knee
    pen([[1090, 524], [1112, 514]], 1.15, { press: [0.9, 0.9], curved: false }),
    // Upper bulwark planked band & sheer caprail molding
    shape([
      ...sheerPts,
      ...times(19, (i) => {
        const x = 1098 - (i / 18) * (1098 - 184);
        return [x, deckY(x)];
      }),
    ], "masonry", PAL.oakMd, "horizontal"),
    // Crisp curved: false outlines so bow forefoot corner [1006, 794] NEVER overshoots!
    pen(sheerPts, 1.65, { press: [1, 1], curved: false }),
    pen(bowCurve, 1.5, { press: [1, 1], curved: false }),
    pen([[1006, KEEL_BOT_Y], [224, KEEL_BOT_Y]], 1.6, { press: [1, 1], curved: false }),
    pen(sternCurve, 1.5, { press: [1, 1], curved: false }),
  );

  // Hinged oak RUDDER blade & iron pintle straps on sternpost (x=166..220, y=640..792)
  const rudderPoly = [
    [206, 640], [218, 640], [224, 790], [182, 792], [168, 766], [176, 694], [194, 650],
  ];
  parts.push(
    shape(rudderPoly, "masonry", PAL.oakDk, "horizontal"),
    pen([...rudderPoly, rudderPoly[0]], 1.25, { press: [1, 1], curved: false }),
    strokes([
      [[192, 668], [222, 668]],
      [[182, 704], [222, 704]],
      [[176, 740], [222, 740]],
      [[180, 774], [224, 774]],
    ], 1.75, PAL.ironDk),
    // Rudder post rising cleanly through stern counter up to deck tiller head!
    shape([[198, 502], [208, 502], [214, 642], [204, 642]], "masonry", PAL.oakDk, null),
  );

  // Waterline reference draught marks cleanly outside stern & bow ends
  parts.push(
    strokes([
      [[174, WATER_Y], [208, WATER_Y]],
      [[1068, WATER_Y], [1096, WATER_Y]],
    ], 1.15, PAL.brassDk),
  );

  // Curved overhanging stern gallery windows & stern-port carved into transom (x=180..208, y=548..602)
  parts.push(
    shape([[178, 546], [208, 546], [212, 604], [184, 604]], "masonry", PAL.oakDk, null),
    shape([[181, 550], [205, 550], [209, 600], [186, 600]], "glass", null, null),
    pen([[181, 550], [205, 550], [209, 600], [186, 600], [181, 550]], 1.05, { press: [1, 1], curved: false }),
    strokes([
      [[193, 550], [198, 600]],
      [[182, 566], [206, 566]],
      [[184, 584], [208, 584]],
    ], 0.72, PAL.oakDk),
  );

  // Bow hawse-hole iron rim & projecting cathead timber + hanging bow anchor cleanly clear of hawser!
  parts.push(
    shape(ring(1082, 566, 4.5, 3.6, 10), "metal", PAL.ironDk, null),
    // Projecting cathead beam & iron-fluked anchor stowed high & clearly outside the bow cheek
    shape(box(1078, 494, 32, 6.5), "masonry", PAL.oakDk, null),
    shape(ring(1107, 504, 3.0, 3.0, 8), "metal", PAL.ironDk, null),
    shape(box(1099, 508, 16, 4.0), "masonry", PAL.oakDk, null),
    strokes([[[1107, 507], [1107, 540]]], 1.8, PAL.ironDk),
    pen([[1097, 531], [1107, 542], [1117, 531]], 1.7, { press: [1, 1], curved: false }),
  );

  return group(parts);
}

// ── Layer 3: All Eight Cutaway Compartments, Deck Beams, Knees, Bulkheads & Unbroken Masts ──
function drawInteriorCutaway() {
  const parts = [];

  // ── 1. LOWER HOLD COMPARTMENTS (y = 670..776) ──
  // Hold A: POWDER SPACE UNDER THE CABIN (x = 230..430, y = 670..768)
  const powderPoly = [
    [230, HOLD_TOP_Y], [430, HOLD_TOP_Y], [430, 768], [244, 768], [234, 728],
  ];
  parts.push(
    shape(powderPoly, "cutaway", null, null),
    hangingKnee(232, HOLD_TOP_Y, 1, 12, 14),
    hangingKnee(430, HOLD_TOP_Y, -1, 12, 14),
    // Stacked iron-hooped powder kegs (relocated by Smollett from the fore-hold!)
    woodBarrel(304, 768, 18, 22, { tint: PAL.oakDk }),
    woodBarrel(326, 768, 18, 22, { tint: PAL.oakMd }),
    woodBarrel(315, 746, 17, 20, { tint: PAL.oakMd }),
    // Wall arms rack with upright muskets (wooden stocks + steel barrels) & cutlasses
    shape(box(350, 728, 46, 40), "interior", null, null),
    shape(box(350, 728, 46, 4), "masonry", PAL.oakDk, null),
    shape(box(350, 754, 46, 4), "masonry", PAL.oakDk, null),
    ...times(4, (i) => {
      const mx = 357 + i * 10;
      return group(
        shape(box(mx - 1.4, 754, 3.2, 13), "masonry", PAL.oakMd, null),
        strokes([[[mx, 732], [mx, 755]]], 1.3, PAL.ironDk),
      );
    }),
    // Cellar wine & brandy casks stowed aft
    woodBarrel(412, 768, 20, 24, { tint: PAL.copper }),
  );

  // Hold Bulkhead A (x=430..440)
  parts.push(shape(box(430, HOLD_TOP_Y, 10, 106), "masonry", null, "diagonal"));

  // Hold B: MAIN HOLD & BALLAST (x = 440..744, y = 670..776)
  parts.push(
    shape(box(440, HOLD_TOP_Y, 304, 106), "interior", null, null),
    hangingKnee(440, HOLD_TOP_Y, 1, 13, 15),
    hangingKnee(744, HOLD_TOP_Y, -1, 13, 15),
    // Structural internal oak hull ribs along rear inner ceiling
    strokes(times(9, (i) => {
      const rx = 462 + i * 32;
      return [[rx, HOLD_TOP_Y + 4], [rx, 756]];
    }), 0.65, null),
    // Dressed individual stone ballast courses laid cleanly along the bilge keelson (y=758..776)
    shape(box(442, 758, 134, 18), "foundation", null, "brick"),
    shape(box(612, 758, 130, 18), "foundation", null, "brick"),
    ...times(5, (i) => shape(box(444 + i * 26, 760, 24, 14), "masonry", null, "horizontal")),
    ...times(5, (i) => shape(box(614 + i * 25.5, 760, 23.5, 14), "masonry", null, "horizontal")),
    // Heavy stepped oak main-mast step block on keelson + unbroken mainmast lower trunk
    shape(box(576, 762, 36, 14), "masonry", PAL.oakDk, null),
    shape(sparPoly(MAIN_MAST.xKeel, 764, 7.2, mainX(HOLD_TOP_Y), HOLD_TOP_Y, 6.8), "masonry", PAL.oakLt, null),
    // Stowed ship's provision casks (pork & biscuit) & cargo crates cleanly clear of hold ladder
    woodBarrel(464, 758, 20, 24, { tint: PAL.oakMd }),
    woodBarrel(488, 758, 20, 24, { tint: PAL.oakDk }),
    woodBarrel(658, 758, 20, 24, { tint: PAL.oakMd }),
    woodBarrel(682, 758, 20, 24, { tint: PAL.oakDk }),
    woodBarrel(670, 734, 19, 21, { tint: PAL.oakLt }),
    shape(box(702, 738, 36, 20), "masonry", PAL.oakLt, "cross"),
    shape(box(708, 722, 24, 16), "masonry", PAL.oakMd, null),
  );

  // Hold Bulkhead B (x=744..754)
  parts.push(shape(box(744, HOLD_TOP_Y, 10, 106), "masonry", null, "diagonal"));

  // Hold C: HISPANIOLA FORE HOLD (x = 754..1026, y = 670..772)
  const foreHoldPoly = [
    [754, HOLD_TOP_Y], [1028, HOLD_TOP_Y], [1014, 726], [992, 772], [754, 772],
  ];
  parts.push(
    shape(foreHoldPoly, "cutaway", null, null),
    hangingKnee(754, HOLD_TOP_Y, 1, 13, 15),
    hangingKnee(1022, HOLD_TOP_Y, -1, 12, 14),
    // Foremast lower trunk & stepped oak mast-step block
    shape(box(880, 760, 34, 12), "masonry", PAL.oakDk, null),
    shape(sparPoly(FORE_MAST.xKeel, 762, 6.8, foreX(HOLD_TOP_Y), HOLD_TOP_Y, 6.4), "masonry", PAL.oakLt, null),
    // Original timber arms/powder stowage crib (now cleared by Smollett!) + ship's crates
    shape(box(768, 744, 54, 28), "interior", null, "cross"),
    pen([[768, 744], [822, 744], [822, 772], [768, 772], [768, 744]], 0.9, { press: [0.9, 0.9], curved: false }),
    shape(box(832, 748, 38, 24), "masonry", PAL.oakMd, null),
    pen([[832, 748], [870, 772]], 0.6, { press: [0.8, 0.8], curved: false }),
    ...times(4, (i) => shape(box(918, 764 - i * 6.5, 36, 5.5), "masonry", PAL.oakLt, "horizontal")),
  );

  // ── 2. 'TWEEN DECK LIVING & WORKING COMPARTMENTS (y = 532..662, 5 spaces Stern → Bow) ──

  // Room 1: HISPANIOLA CABIN (x = 204..404, y = 532..662)
  const cabinPoly = [
    [204, 532], [404, 536], [404, DECK_FLOOR_Y], [216, DECK_FLOOR_Y], [206, 608],
  ];
  parts.push(
    shape(cabinPoly, "cutaway", null, null),
    hangingKnee(206, 534, 1, 14, 16),
    hangingKnee(404, 536, -1, 14, 16),
    // Wainscot dado panel rail strictly BELOW the title zone (y=600) + framed chart plaque on rear wall
    pen([[212, 602], [358, 602]], 0.65, { press: [0.8, 0.8], curved: false }),
    // Stern window locker bench beneath stern windows
    shape(box(208, 604, 16, 44), "masonry", PAL.oakDk, null),
    // Chart & ship's medical book cabinet on left rear bulkhead
    shape(box(228, 600, 28, 48), "masonry", PAL.oakMd, null),
    strokes([[[230, 614], [254, 614]], [[230, 628], [254, 628]], [[230, 642], [254, 642]]], 0.7, PAL.oakDk),
    // Council table with ship's ledger & decanter + two captain/doctor chairs (recessed above y=648 walkway!)
    shape(box(294, 626, 48, 6), "masonry", PAL.oakDk, null),
    shape(box(300, 632, 5, 16), "masonry", PAL.oakDk, null),
    shape(box(331, 632, 5, 16), "masonry", PAL.oakDk, null),
    shape(box(308, 622, 16, 4), "cutaway", PAL.canvas, null),
    shape(box(329, 618, 4, 8), "glass", PAL.copper, null),
    shape(box(278, 616, 4, 32), "masonry", PAL.oakMd, null),
    shape(box(278, 632, 13, 4), "masonry", PAL.oakMd, null),
    shape(box(288, 636, 3, 12), "masonry", PAL.oakMd, null),
    shape(box(348, 616, 4, 32), "masonry", PAL.oakMd, null),
    shape(box(339, 632, 13, 4), "masonry", PAL.oakMd, null),
    shape(box(339, 636, 3, 12), "masonry", PAL.oakMd, null),
    // Hanging brass cabin lantern clear of title (x=236)
    pen([[236, 534], [236, 566]], 0.7, { press: [0.9, 0.9], curved: false }),
    shape(box(231, 566, 10, 12), "glass", PAL.brass, null),
    // Steep companionway ladder descending cleanly through open deck hatch from Hispaniola Companion!
    shipLadder(364, 520, 378, DECK_FLOOR_Y, 8),
    shape(box(216, DECK_FLOOR_Y - 12, 188, 12), "interior", null, "horizontal"),
    // Open cabin doorway forward into Six Stern Berths
    shipDoorway(396, DECK_FLOOR_Y, 22, 48),
  );

  // Bulkhead 1 (x = 404..414, split cleanly at doorway)
  parts.push(shape(box(404, 536, 10, 78), "masonry", null, "diagonal"));

  // Room 2: THE SIX STERN BERTHS (x = 414..574, y = 536..662)
  parts.push(
    shape(box(414, 536, 160, DECK_FLOOR_Y - 536), "interior", null, null),
    hangingKnee(414, 536, 1, 13, 15),
    hangingKnee(572, 536, -1, 13, 15),
    // Six architectural ship's berths (3 vertical bays × 2 stacked timber bunks = 6 berths!)
    ...times(3, (col) => {
      const bx = 422 + col * 47;
      return group(
        shape(box(bx, 602, 41, 22), "cutaway", null, null),
        shape(box(bx, 626, 41, 22), "cutaway", null, null),
        shape(box(bx + 2, 617, 37, 6), "masonry", PAL.oakMd, null),
        shape(box(bx + 2, 641, 37, 6), "masonry", PAL.oakMd, null),
        shape(box(bx + 3, 613, 9, 4), "cutaway", PAL.canvas, null),
        shape(box(bx + 3, 637, 9, 4), "cutaway", PAL.canvas, null),
        shape(ring(bx + 20.5, 609, 3.0, 3.0, 8), "glass", null, null),
      );
    }),
    shape(box(414, DECK_FLOOR_Y - 12, 160, 12), "cutaway", null, "horizontal"),
  );

  // Bulkhead 2 & UNBROKEN Main/Mizzen Mast Trunk (doorway opens cleanly BESIDE mast, mast drawn ON TOP!)
  parts.push(
    shape(box(572, 538, 20, 76), "masonry", null, "cross"),
    shipDoorway(560, DECK_FLOOR_Y, 18, 48),
    shipDoorway(586, DECK_FLOOR_Y, 14, 48),
    shape(sparPoly(mainX(DECK_FLOOR_Y), DECK_FLOOR_Y, 6.8, mainX(534), 534, 6.4), "masonry", PAL.oakLt, null),
  );

  // Room 3: SPARRED GALLERY (x = 592..724, y = 538..662)
  parts.push(
    shape(box(592, 538, 132, DECK_FLOOR_Y - 538), "cutaway", null, null),
    hangingKnee(594, 538, 1, 12, 14),
    hangingKnee(724, 538, -1, 12, 14),
    // Sparred timber lattice partition cleanly forward of the main-hold floor hatch (x=636..718)
    shape(box(636, 608, 82, 4.2), "masonry", PAL.oakDk, null),
    shape(box(636, 628, 82, 3.4), "masonry", PAL.oakMd, null),
    shape(box(636, 646, 82, 4.2), "masonry", PAL.oakDk, null),
    ...times(8, (i) => shape(box(640 + i * 10.2, 610, 3.2, 38), "masonry", PAL.oakMd, null)),
    shape(box(592, DECK_FLOOR_Y - 12, 132, 12), "interior", null, "horizontal"),
    shipDoorway(718, DECK_FLOOR_Y, 22, 48),
  );

  // Bulkhead 3 (x = 724..734)
  parts.push(shape(box(724, 538, 10, 76), "masonry", null, "diagonal"));

  // Room 4: HISPANIOLA GALLEY (x = 734..878, y = 536..662)
  parts.push(
    shape(box(734, 536, 144, DECK_FLOOR_Y - 536), "interior", null, null),
    hangingKnee(734, 536, 1, 12, 14),
    hangingKnee(876, 536, -1, 12, 14),
    // Cast-iron galley hearth & stove + rising vertical flue pipe through upper deck to Charley Noble cowl!
    shape(box(748, 610, 38, 38), "metal", PAL.ironDk, null),
    shape(box(744, 606, 46, 5), "metal", PAL.ironMd, null),
    shape(opening(756, 622, 22, 20, "round"), "roof", PAL.copper, null),
    shape(box(762, 496, 10, 110), "metal", PAL.ironDk, null),
    // Burnished hanging dishes & pewter/copper pans rack along spotless rear bulkhead
    shape(box(798, 602, 44, 4), "masonry", PAL.oakDk, null),
    ...times(4, (i) => shape(ring(804.5 + i * 10.2, 614, 4.0, 4.0, 10), "metal", i % 2 ? PAL.brass : PAL.copper, null)),
    shape(box(798, 628, 44, 6), "masonry", PAL.oakMd, null),
    shape(box(802, 634, 4, 14), "masonry", PAL.oakDk, null),
    shape(box(834, 634, 4, 14), "masonry", PAL.oakDk, null),
    // Cap'n Flint's brass birdcage suspended cleanly in forward corner (reference fixture, zero cartoon bird!)
    pen([[858, 578], [858, 594]], 0.75, { press: [0.9, 0.9], curved: false }),
    shape(opening(849, 594, 18, 24, "round"), "glass", PAL.brass, null),
    strokes([
      [[854, 597], [854, 618]], [[858, 595], [858, 618]], [[862, 597], [862, 618]],
      [[849, 608], [867, 608]], [[849, 618], [867, 618]],
    ], 0.65, PAL.brassDk),
    shape(box(734, DECK_FLOOR_Y - 12, 144, 12), "cutaway", null, "horizontal"),
  );

  // Bulkhead 4 & UNBROKEN Foremast Trunk (doorway opens cleanly BESIDE mast, mast drawn ON TOP!)
  parts.push(
    shape(box(876, 534, 20, 80), "masonry", null, "cross"),
    shipDoorway(866, DECK_FLOOR_Y, 16, 48),
    shipDoorway(892, DECK_FLOOR_Y, 14, 48),
    shape(sparPoly(foreX(DECK_FLOOR_Y), DECK_FLOOR_Y, 6.6, foreX(528), 528, 6.2), "masonry", PAL.oakLt, null),
  );

  // Room 5: HISPANIOLA FORECASTLE (x = 896..1072, y = 528..662)
  const focPoly = [
    [896, 532], [1072, 526], [1062, 592], [1048, DECK_FLOOR_Y], [896, DECK_FLOOR_Y],
  ];
  parts.push(
    shape(focPoly, "cutaway", null, null),
    hangingKnee(898, 532, 1, 13, 15),
    hangingKnee(1066, 528, -1, 13, 15),
    // Forecastle ladder rising cleanly straight through open Fore Companion deck hatch!
    shipLadder(926, 520, 916, DECK_FLOOR_Y, 8),
    slungHammock(956, 1004, 600, 14),
    slungHammock(1006, 1054, 598, 14),
    // Crew sea chests with brass lock-plates along forward floor
    shape(box(994, 636, 26, 14), "masonry", PAL.oakMd, null),
    shape(box(1005, 639, 4, 4), "metal", PAL.brass, null),
    shape(box(1024, 638, 22, 12), "masonry", PAL.oakDk, null),
    shape(box(1033, 641, 4, 3.5), "metal", PAL.brass, null),
    shape(box(896, DECK_FLOOR_Y - 12, 152, 12), "interior", null, "horizontal"),
  );

  // ── 3. STRUCTURAL DECK BEAMS & SEAMLESS OPEN HATCH COAMINGS (ZERO bars crossing ladders!) ──
  const upperDeckPts = (x0, x1) => times(9, (i) => {
    const x = x0 + (i / 8) * (x1 - x0);
    return [x, deckY(x)];
  });
  parts.push(
    // Seamless borderless cutaway masks through floor beams + crisp left/right timber coaming cheeks ONLY
    facet(box(256, DECK_FLOOR_Y - 4, 24, 14), null, false),
    facet(box(608, DECK_FLOOR_Y - 4, 24, 14), null, false),
    facet(box(966, DECK_FLOOR_Y - 4, 24, 14), null, false),
    strokes([
      [[256, DECK_FLOOR_Y - 4], [256, DECK_FLOOR_Y + 10]],
      [[280, DECK_FLOOR_Y - 4], [280, DECK_FLOOR_Y + 10]],
      [[608, DECK_FLOOR_Y - 4], [608, DECK_FLOOR_Y + 10]],
      [[632, DECK_FLOOR_Y - 4], [632, DECK_FLOOR_Y + 10]],
      [[966, DECK_FLOOR_Y - 4], [966, DECK_FLOOR_Y + 10]],
      [[990, DECK_FLOOR_Y - 4], [990, DECK_FLOOR_Y + 10]],
    ], 1.25, PAL.oakDk),
    // Draw all three hold ladders cleanly over their open hatchways so every hold is accessible
    shipLadder(268, DECK_FLOOR_Y - 2, 268, 768, 7),
    shipLadder(620, DECK_FLOOR_Y - 2, 620, 758, 6),
    shipLadder(978, DECK_FLOOR_Y - 2, 978, 770, 8),
    // Upper weather deck beams broken cleanly at After Companion (352..382), Main Hatch (606..634) & Fore Companion (912..940)
    line(upperDeckPts(186, 352), 2.5, "deck"),
    line(upperDeckPts(382, 606), 2.5, "deck"),
    line(upperDeckPts(634, 912), 2.5, "deck"),
    line(upperDeckPts(940, 1094), 2.5, "deck"),
    // Lower 'tween-deck beams broken cleanly at Powder Hatch (256..280), Main Hold Hatch (608..632) & Fore Hold Hatch (966..990)
    line([[216, DECK_FLOOR_Y], [256, DECK_FLOOR_Y]], 2.4, "deck"),
    line([[280, DECK_FLOOR_Y], [608, DECK_FLOOR_Y]], 2.4, "deck"),
    line([[632, DECK_FLOOR_Y], [966, DECK_FLOOR_Y]], 2.4, "deck"),
    line([[990, DECK_FLOOR_Y], [1048, DECK_FLOOR_Y]], 2.4, "deck"),
  );

  return group(parts);
}

// ── Layer 4: Upper Weather Deck Fixtures (Helm, Companion, Brass 9-Pounder, Apple Barrel, Capstan) ──
function drawUpperDeckFixtures() {
  const parts = [];

  // 1. BRASS-MOUNTED OAK TILLER & TIMBER BINNACLE COMPASS BOX (stern deck x=198..276, NO steering wheel!)
  parts.push(
    shape(box(197, 500, 12, 8), "metal", PAL.brass, null),
    shape(sparPoly(204, 504, 3.0, 258, 498, 2.2), "masonry", PAL.oakDk, null),
    shape(sparPoly(245, 499.5, 2.4, 259, 498, 2.2), "metal", PAL.brass, null),
    shape(box(262, 508, 14, 18), "masonry", PAL.oakMd, null),
    shape([[262, 508], [269, 502], [276, 508]], "metal", PAL.brass, null),
  );

  // 2. COMPANION (enlarged low deckhouse / round-house on deck, x=286..414, y=470..528 — solid planked roof, NO skylight!)
  const compY = deckY(350);
  parts.push(
    shape(box(286, 480, 128, compY - 480), "masonry", PAL.oakMd, "horizontal"),
    shape(box(294, 486, 112, compY - 484), "cutaway", null, null),
    // Seamless borderless hatch opening descending cleanly into After-Cabin companionway ladder (x=352..382)!
    facet(box(352, compY - 4, 30, 12), null, false),
    strokes([
      [[352, compY - 4], [352, compY + 8]],
      [[382, compY - 4], [382, compY + 8]],
    ], 1.25, PAL.oakDk),
    shape([[282, 480], [302, 470], [398, 470], [418, 480]], "roof", PAL.oakDk, "horizontal"),
    shape(box(306, 472, 88, 3.5), "masonry", PAL.oakMd, null),
    strokes([
      [[308, 468], [392, 468]],
      [[314, 468], [314, 471]],
      [[350, 468], [350, 471]],
      [[386, 468], [386, 471]],
    ], 0.9, PAL.brassDk),
    slungHammock(296, 344, 490, 12),
    slungHammock(354, 404, 490, 12),
  );

  // 2b. MAIN-DECK CARGO HATCH COAMING & WOODEN GRATING (above Main Hold ladder, x=604..636)
  const mhY = deckY(620);
  parts.push(
    shape(box(604, mhY - 9, 32, 9), "masonry", PAL.oakDk, null),
    shape(box(607, mhY - 12, 26, 4), "masonry", PAL.oakMd, null),
    strokes(times(5, (i) => {
      const gx = 610 + i * 5;
      return [[gx, mhY - 12], [gx, mhY - 8]];
    }), 0.75, PAL.oakDk),
  );

  // 3. LONG BRASS NINE-POUNDER SWIVEL GUN ("Long Nine", amidships x=622..696)
  const gunY = deckY(658);
  parts.push(
    shape(box(642, gunY - 4, 34, 4), "metal", PAL.ironDk, null),
    shape(box(654, gunY - 22, 10, 18), "masonry", PAL.oakDk, null),
    shape(box(652, gunY - 28, 14, 7), "metal", PAL.ironDk, null),
    shape([
      [624, gunY - 30], [694, gunY - 28], [694, gunY - 20], [624, gunY - 18],
    ], "metal", PAL.brass, null),
    shape(ring(621, gunY - 24, 3.6, 3.6, 8), "metal", PAL.brassDk, null),
    shape(box(692, gunY - 29.5, 4, 11), "metal", PAL.brassDk, null),
    strokes([
      [[640, gunY - 30], [640, gunY - 18]],
      [[660, gunY - 29], [660, gunY - 19]],
      [[678, gunY - 28.5], [678, gunY - 19.5]],
    ], 1.1, PAL.brassDk),
    shape(ring(682, gunY - 3, 2.8, 2.8, 8), "metal", PAL.ironDk, null),
    shape(ring(688, gunY - 3, 2.8, 2.8, 8), "metal", PAL.ironDk, null),
    shape(ring(685, gunY - 7.5, 2.8, 2.8, 8), "metal", PAL.ironDk, null),
  );

  // 4. THE APPLE BARREL (broached oak barrel standing cleanly in the waist at x=724, clear of chimney at 766!)
  parts.push(
    woodBarrel(724, deckY(724), 26, 30, { tint: PAL.oakMd, broached: true }),
    shape(ring(720, deckY(724) - 29, 2.2, 2.2, 6), "roof", PAL.copper, null),
    shape(ring(727, deckY(724) - 29, 2.2, 2.2, 6), "roof", PAL.copper, null),
  );

  // 5. GALLEY CHIMNEY COWL ("Charley Noble", x=760..778)
  parts.push(
    shape([[760, 496], [774, 496], [778, 486], [766, 486]], "metal", PAL.ironDk, null),
    shape(box(758, 486, 12, 6), "metal", PAL.ironMd, null),
  );

  // 6. FORE COMPANIONWAY HOOD & SEAMLESS OPEN HATCH (above forecastle ladder, x=904..948)
  const fcY = deckY(926);
  parts.push(
    shape(box(904, fcY - 22, 44, 22), "masonry", PAL.oakMd, "horizontal"),
    shape([[900, fcY - 22], [912, fcY - 28], [946, fcY - 28], [950, fcY - 22]], "roof", PAL.oakDk, null),
    facet(box(912, fcY - 18, 28, 26), null, false),
    strokes([
      [[912, fcY - 18], [912, fcY + 8]],
      [[940, fcY - 18], [940, fcY + 8]],
      [[912, fcY - 18], [940, fcY - 18]],
    ], 1.2, PAL.oakDk),
  );

  // 7. DRUMHEAD CAPSTAN WITH CAPSTAN-BARS (foredeck x=986..1026)
  const capY = deckY(1006);
  parts.push(
    shape([[996, capY], [999, capY - 22], [1013, capY - 22], [1016, capY]], "masonry", PAL.oakDk, null),
    shape(box(992, capY - 27, 28, 7), "masonry", PAL.oakMd, null),
    shape(box(996, capY - 29, 20, 3), "metal", PAL.brass, null),
    strokes([
      [[974, capY - 23.5], [1038, capY - 23.5]],
      [[994, capY - 12], [1018, capY - 12]],
    ], 1.6, PAL.oakLt),
  );

  // 8. QUARTERDECK & WAIST BULWARK STANCHIONS / BELAYING PINS
  parts.push(
    strokes(times(14, (i) => {
      const sx = 228 + i * 62;
      if ((sx > 280 && sx < 420) || (sx > 560 && sx < 590) || (sx > 868 && sx < 952)) return null;
      return [[sx, railY(sx)], [sx, deckY(sx)]];
    }).filter(Boolean), 0.75, PAL.oakDk),
  );

  return group(parts);
}

// ── Layer 5: Waterline Clinker Small Craft (Jolly-Boat, Hispaniola's Gigs, Ben Gunn's Coracle) ──
function drawSmallCraft() {
  const parts = [];
  const wy = WATER_Y;

  // 1. THE JOLLY-BOAT (clinker ship's boat moored astern beneath stern windows/counter, x=46..160)
  const jbHull = [
    [48, wy - 14], [102, wy - 11], [156, wy - 16],
    [150, wy + 2], [136, wy + 12], [68, wy + 12], [54, wy + 3],
  ];
  parts.push(
    shape(jbHull, "masonry", PAL.oakMd, "horizontal"),
    pen([...jbHull, jbHull[0]], 1.25, { press: [1, 1], curved: false }),
    // Clinker strake sheer line, wooden thwarts, shipped oar & water contact ripples
    pen([[53, wy - 4], [102, wy - 2], [151, wy - 5]], 0.75, { press: [0.85, 0.85], curved: false }),
    line([[52, wy - 12], [152, wy - 14]], 1.25, "rail"),
    strokes([
      [[74, wy - 12], [74, wy - 4]], [[102, wy - 11], [102, wy - 4]], [[130, wy - 13], [130, wy - 5]],
      [[64, wy - 15], [140, wy - 19]],
      [[44, wy + 14], [160, wy + 14]], [[58, wy + 18], [144, wy + 18]],
    ], 0.9, PAL.oakDk),
    pen(smooth([[154, wy - 15], [174, wy - 28], [194, 598]], 10, false), 0.95, { press: [0.9, 0.9], curved: false }),
  );

  // 2. HISPANIOLA'S GIGS — TWO harmonized double-ended clinker ship's gigs floating in tandem off bow-quarter (left of hawser x=1244!)
  const drawGig = (x0, x1, tint) => {
    const xm = (x0 + x1) * 0.5;
    const hull = [
      [x0, wy - 12], [xm, wy - 9], [x1, wy - 12],
      [x1 - 8, wy + 5], [x1 - 20, wy + 10], [x0 + 20, wy + 10], [x0 + 8, wy + 5],
    ];
    return group(
      shape(hull, "masonry", tint, "horizontal"),
      pen([...hull, hull[0]], 1.15, { press: [1, 1], curved: false }),
      pen([[x0 + 5, wy - 3], [xm, wy - 1], [x1 - 5, wy - 3]], 0.7, { press: [0.85, 0.85], curved: false }),
      line([[x0 + 4, wy - 10], [x1 - 4, wy - 10]], 1.15, "rail"),
      strokes([
        [[x0 + 18, wy - 10], [x0 + 18, wy - 3]],
        [[xm, wy - 9], [xm, wy - 3]],
        [[x1 - 18, wy - 10], [x1 - 18, wy - 3]],
        [[x0 + 10, wy - 12], [x1 - 10, wy - 15]],
        [[x0 + 2, wy + 13], [x1 - 2, wy + 13]],
        [[x0 + 12, wy + 17], [x1 - 12, wy + 17]],
      ], 0.82, PAL.oakDk),
    );
  };
  parts.push(
    drawGig(1078, 1148, PAL.oakLt),
    drawGig(1156, 1226, PAL.oakMd),
    // Bow tow-painter to first gig & linking painter between the two gigs
    pen(smooth([[1080, wy - 11], [1074, 622], [1072, 596]], 8, false), 0.85, { press: [0.85, 0.85], curved: false }),
    pen(smooth([[1147, wy - 11], [1152, wy - 6], [1157, wy - 11]], 6, false), 0.8, { press: [0.85, 0.85], curved: false }),
  );

  // 3. BEN GUNN'S CORACLE (tiny lop-sided goat-skin coracle off bow under jib-boom, x=1272..1324)
  const corHull = smooth([
    [1272, wy - 8], [1298, wy - 11], [1324, wy - 7],
    [1318, wy + 6], [1298, wy + 10], [1278, wy + 6],
  ], 8, true);
  parts.push(
    shape(corHull, "masonry", PAL.hide, null),
    pen([...corHull, corHull[0]], 1.15, { press: [1, 1], curved: false }),
    strokes([
      [[1286, wy - 8], [1286, wy + 7]],
      [[1298, wy - 10], [1298, wy + 9]],
      [[1310, wy - 8], [1310, wy + 7]],
      [[1268, wy - 11], [1328, wy - 15]],
      [[1270, wy + 13], [1326, wy + 13]],
    ], 0.9, PAL.oakDk),
  );

  return group(parts);
}

// ── Layer 6: Archival Museum Title Plaque & Below-Keel Draughtsman's Estimated Scale Bar ──
function drawPlaqueAndScaleBar() {
  const x = 34, y = 28, w = 342, h = 114, c = 9, d = 4.5;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.3, 2.3));

  const sx = 490, sy = 852, sw = 360, sh = 7, segs = 6;
  const segW = sw / segs;
  const scaleCells = times(segs, (i) =>
    shape(box(sx + i * segW, sy, segW, sh), i % 2 === 0 ? "roof" : "cutaway", i % 2 === 0 ? PAL.oakDk : null, null),
  );
  // Major draughtsman reference ticks at every division + finer quarter-subdivisions in the first bay
  const scaleTicks = [
    ...times(segs + 1, (i) => {
      const major = i === 0 || i === segs || i === segs / 2;
      return [[sx + i * segW, sy - (major ? 6.5 : 4)], [sx + i * segW, sy + sh + (major ? 5.5 : 3.5)]];
    }),
    ...times(3, (i) => {
      const tx = sx + ((i + 1) / 4) * segW;
      return [[tx, sy - 3], [tx, sy + sh + 2.5]];
    }),
  ];

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.45, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.72, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brass, false),
    pen([[x + 36, y + 54], [x + w - 36, y + 54]], 0.78, { press: [0.88, 0.88], curved: false }),
    ...scaleCells,
    pen([[sx, sy], [sx + sw, sy], [sx + sw, sy + sh], [sx, sy + sh], [sx, sy]], 0.95, { press: [1, 1], curved: false }),
    strokes(scaleTicks, 0.9, null),
  );
}

function buildHispaniolaScene() {
  return group(
    drawSeaAndSeabed(),
    drawMastsAndRigging(),
    drawOuterHullAndStructure(),
    drawInteriorCutaway(),
    drawUpperDeckFixtures(),
    drawSmallCraft(),
    drawPlaqueAndScaleBar(),
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PLACE ANCHORS, RESTING ENGRAVED TITLES, SOLO ROUTES, TOURS & PASSAGES
// ══════════════════════════════════════════════════════════════════════════════

// Every resting title has raw size >= 16.2u -> >= 14.58u even in Blueprint (titleScale: 0.90),
// clearing BOTH the 11u floor AND the 14.5u laptop readability bar!
const PLACE_SPEC = {
  // Root vessel anchor (hidden at rest via minZoom: 16; enables side-by-side timeline highlight of `hispaniola`!)
  hispaniola: {
    at: [640, 528],
    minZoom: 16,
    isDetailOnly: true,
  },
  // Upper Deck & Rigging Stations
  companion: {
    at: [350, 514],
    titleAt: [112, 482],
    size: 16.6,
    lblKey: "lbl-companion",
  },
  "apple-barrel": {
    at: [724, 522],
    titleAt: [724, 444],
    size: 16.4,
    wrap: 11,
    lblKey: "lbl-apple-barrel",
  },
  "hispaniola-deck": {
    at: [658, 528],
    titleAt: [966, 466],
    size: 16.8,
    lblKey: "lbl-main-deck",
  },
  // 'Tween Deck Living & Working Compartments (all route anchors sit on open foreground floor y=654!)
  "hispaniola-cabin": {
    at: [308, 654],
    titleAt: [304, 572],
    size: 16.8,
    lblKey: "lbl-after-cabin",
  },
  "six-stern-berths": {
    at: [494, 654],
    titleAt: [492, 572],
    size: 16.4,
    wrap: 12,
    lblKey: "lbl-stern-berths",
  },
  "hispaniola-sparred-gallery": {
    at: [658, 654],
    titleAt: [658, 572],
    size: 16.4,
    wrap: 11,
    lblKey: "lbl-sparred-gallery",
  },
  "hispaniola-galley": {
    at: [806, 654],
    titleAt: [818, 572],
    size: 16.8,
    lblKey: "lbl-galley",
  },
  "hispaniola-forecastle": {
    at: [974, 654],
    titleAt: [984, 570],
    size: 16.6,
    lblKey: "lbl-forecastle",
  },
  // Lower Hold Compartments (below waterline)
  "space-under-the-cabin": {
    at: [340, 748],
    titleAt: [340, 704],
    size: 16.6,
    lblKey: "lbl-powder-space",
  },
  "fore-hold": {
    at: [856, 748],
    titleAt: [820, 704],
    size: 16.6,
    lblKey: "lbl-fore-hold",
  },
  // Waterline Small Craft
  "jolly-boat": {
    at: [104, WATER_Y],
    titleAt: [102, 738],
    size: 16.6,
  },
  "hispaniolas-gigs": {
    at: [1152, WATER_Y],
    titleAt: [1152, 738],
    size: 16.6,
    wrap: 12,
  },
  "ben-gunns-handmade-boat": {
    at: [1298, WATER_Y],
    titleAt: [1320, 738],
    size: 16.4,
    wrap: 11,
  },
};

const CROSS_TREES_KEY = "lbl-cross-trees";
const CROSS_TREES_AT = [538, 196];

// Curated solo character routes matching sheet.books[0].routes (routes[0] = Jim Hawkins, unbroken protagonist!)
// Every single label, note, time, locator, and citation derives strictly from sources/treasure-island/!
const SOLO_ROUTES = [
  {
    itinerary_id: "treasure-island/jim-hawkins",
    major: true,
    tint: "#9c2f24",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-jim-1-lbl", noteKey: "v-jim-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-2-lbl", noteKey: "v-jim-2-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-galley", lblKey: "v-jim-3-lbl", noteKey: "v-jim-3-note", refs: ["ti-u0011"] },
      { pid: "apple-barrel", lblKey: "v-jim-4-lbl", noteKey: "v-jim-4-note", refs: ["ti-u0011", "ti-u0012"] },
      { pid: "hispaniola-cabin", lblKey: "v-jim-5-lbl", noteKey: "v-jim-5-note", refs: ["ti-u0013", "ti-u0014"] },
      { pid: "hispaniolas-gigs", lblKey: "v-jim-6-lbl", noteKey: "v-jim-6-note", refs: ["ti-u0014"] },
      { pid: "ben-gunns-handmade-boat", lblKey: "v-jim-7-lbl", noteKey: "v-jim-7-note", refs: ["ti-u0024", "ti-u0025"] },
      { pid: "hispaniola-forecastle", lblKey: "v-jim-8-lbl", noteKey: "v-jim-8-note", refs: ["ti-u0025", "ti-u0026"] },
      { pid: "hispaniola-cabin", lblKey: "v-jim-9-lbl", noteKey: "v-jim-9-note", refs: ["ti-u0026"] },
      { pid: "hispaniola-sparred-gallery", lblKey: "v-jim-10-lbl", noteKey: "v-jim-10-note", refs: ["ti-u0027"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-11-lbl", noteKey: "v-jim-11-note", refs: ["ti-u0027"] },
      { pid: "__cross_trees__", lblKey: "v-jim-12-lbl", noteKey: "v-jim-12-note", refs: ["ti-u0027", "ti-u0028"] },
      { pid: "hispaniola-deck", lblKey: "v-jim-13-lbl", noteKey: "v-jim-13-note", refs: ["ti-u0028"] },
    ],
  },
  {
    itinerary_id: "treasure-island/long-john-silver",
    major: true,
    tint: "#1f5c6e",
    stops: [
      { pid: "hispaniola-deck", lblKey: "v-silver-1-lbl", noteKey: "v-silver-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-galley", lblKey: "v-silver-2-lbl", noteKey: "v-silver-2-note", refs: ["ti-u0011"] },
      { pid: "apple-barrel", lblKey: "v-silver-3-lbl", noteKey: "v-silver-3-note", refs: ["ti-u0011", "ti-u0012"] },
      { pid: "hispaniola-deck", lblKey: "v-silver-4-lbl", noteKey: "v-silver-4-note", refs: ["ti-u0013"] },
      { pid: "hispaniolas-gigs", lblKey: "v-silver-5-lbl", noteKey: "v-silver-5-note", refs: ["ti-u0014", "ti-u0023"] },
    ],
  },
  {
    itinerary_id: "treasure-island/israel-hands",
    major: true,
    tint: "#8f5418",
    stops: [
      { pid: "apple-barrel", lblKey: "v-hands-1-lbl", noteKey: "v-hands-1-note", refs: ["ti-u0012"] },
      { pid: "hispaniola-forecastle", lblKey: "v-hands-2-lbl", noteKey: "v-hands-2-note", refs: ["ti-u0017"] },
      { pid: "hispaniola-deck", lblKey: "v-hands-3-lbl", noteKey: "v-hands-3-note", refs: ["ti-u0018"] },
      { pid: "hispaniola-cabin", lblKey: "v-hands-4-lbl", noteKey: "v-hands-4-note", refs: ["ti-u0024"] },
      { pid: "hispaniola-deck", lblKey: "v-hands-5-lbl", noteKey: "v-hands-5-note", refs: ["ti-u0026", "ti-u0027"] },
      { pid: "__cross_trees__", lblKey: "v-hands-6-lbl", noteKey: "v-hands-6-note", refs: ["ti-u0027"] },
    ],
  },
  {
    itinerary_id: "treasure-island/captain-smollett",
    major: false,
    tint: "#2a6644",
    timeKey: "rt-smollett-time",
    noteKey: "rt-smollett-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-smollett-1-lbl", noteKey: "v-smollett-1-note", refs: ["ti-u0010"] },
      { pid: "fore-hold", lblKey: "v-smollett-2-lbl", noteKey: "v-smollett-2-note", refs: ["ti-u0010"] },
      { pid: "space-under-the-cabin", lblKey: "v-smollett-3-lbl", noteKey: "v-smollett-3-note", refs: ["ti-u0010"] },
      { pid: "companion", lblKey: "v-smollett-4-lbl", noteKey: "v-smollett-4-note", refs: ["ti-u0010", "ti-u0011"] },
      { pid: "hispaniola-deck", lblKey: "v-smollett-5-lbl", noteKey: "v-smollett-5-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-smollett-6-lbl", noteKey: "v-smollett-6-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/dr-livesey",
    major: false,
    tint: "#4e4280",
    timeKey: "rt-livesey-time",
    noteKey: "rt-livesey-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-livesey-1-lbl", noteKey: "v-livesey-1-note", refs: ["ti-u0010", "ti-u0013"] },
      { pid: "six-stern-berths", lblKey: "v-livesey-2-lbl", noteKey: "v-livesey-2-note", refs: ["ti-u0010", "ti-u0017"] },
      { pid: "space-under-the-cabin", lblKey: "v-livesey-3-lbl", noteKey: "v-livesey-3-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-livesey-4-lbl", noteKey: "v-livesey-4-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/squire-trelawney",
    major: false,
    tint: "#7a3358",
    timeKey: "rt-trelawney-time",
    noteKey: "rt-trelawney-note",
    stops: [
      { pid: "hispaniola-cabin", lblKey: "v-trelawney-1-lbl", noteKey: "v-trelawney-1-note", refs: ["ti-u0010", "ti-u0013"] },
      { pid: "six-stern-berths", lblKey: "v-trelawney-2-lbl", noteKey: "v-trelawney-2-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-deck", lblKey: "v-trelawney-3-lbl", noteKey: "v-trelawney-3-note", refs: ["ti-u0011", "ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-trelawney-4-lbl", noteKey: "v-trelawney-4-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/abraham-gray",
    major: false,
    tint: "#2b6782",
    timeKey: "rt-gray-time",
    noteKey: "rt-gray-note",
    stops: [
      { pid: "hispaniola-forecastle", lblKey: "v-gray-1-lbl", noteKey: "v-gray-1-note", refs: ["ti-u0017"] },
      { pid: "hispaniola-deck", lblKey: "v-gray-2-lbl", noteKey: "v-gray-2-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-gray-3-lbl", noteKey: "v-gray-3-note", refs: ["ti-u0017", "ti-u0018"] },
      { pid: "hispaniola-cabin", lblKey: "v-gray-4-lbl", noteKey: "v-gray-4-note", refs: ["ti-u0034", "ti-u0035"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-redruth",
    major: false,
    tint: "#6c5b22",
    timeKey: "rt-redruth-time",
    noteKey: "rt-redruth-note",
    stops: [
      { pid: "six-stern-berths", lblKey: "v-redruth-1-lbl", noteKey: "v-redruth-1-note", refs: ["ti-u0010"] },
      { pid: "hispaniola-sparred-gallery", lblKey: "v-redruth-2-lbl", noteKey: "v-redruth-2-note", refs: ["ti-u0017"] },
      { pid: "jolly-boat", lblKey: "v-redruth-3-lbl", noteKey: "v-redruth-3-note", refs: ["ti-u0017", "ti-u0018"] },
    ],
  },
  {
    itinerary_id: "treasure-island/obrien",
    major: false,
    tint: "#a43b2a",
    timeKey: "rt-obrien-time",
    noteKey: "rt-obrien-note",
    stops: [
      { pid: "hispaniola-deck", lblKey: "v-obrien-1-lbl", noteKey: "v-obrien-1-note", refs: ["ti-u0023"] },
      { pid: "hispaniola-cabin", lblKey: "v-obrien-2-lbl", noteKey: "v-obrien-2-note", refs: ["ti-u0024"] },
      { pid: "hispaniola-deck", lblKey: "v-obrien-3-lbl", noteKey: "v-obrien-3-note", refs: ["ti-u0026"] },
    ],
  },
];

// Curated reading tours wired from sheet.tours (sentence-case labels strictly from wording.captions!)
const TOUR_STOP_SPEC = {
  "hisp-mutiny/smollett-inspects": { pid: "hispaniola-cabin", lbl: "t1-s1-lbl" },
  "hisp-mutiny/shift-powder": { pid: "space-under-the-cabin", lbl: "t1-s2-lbl" },
  "hisp-mutiny/apple-barrel": { pid: "apple-barrel", lbl: "t1-s3-lbl" },
  "hisp-mutiny/cabin-council": { pid: "hispaniola-cabin", lbl: "t1-s4-lbl" },
  "hisp-mutiny/gray-rallies": { pid: "hispaniola-sparred-gallery", lbl: "t1-s5-lbl" },
  "hisp-duel/cut-hawser": { pid: "ben-gunns-handmade-boat", lbl: "t2-s1-lbl" },
  "hisp-duel/board-jib": { pid: "hispaniola-forecastle", lbl: "t2-s2-lbl" },
  "hisp-duel/strike-flag": { pid: "hispaniola-deck", lbl: "t2-s3-lbl" },
  "hisp-duel/hidden-dirk": { pid: "hispaniola-sparred-gallery", lbl: "t2-s4-lbl" },
  "hisp-duel/cross-trees": { pid: "__cross_trees__", lbl: "t2-s5-lbl" },
};

const TOUR_TINT = {
  "hisp-mutiny-blueprint": "#8a3c1f",
  "hisp-hands-duel": "#1e5470",
};

const GROUP_TINT = {
  "hispaniola-afterguard": "#2a5d7c",
  "hispaniola-mutineers": "#9c3224",
};

const GROUP_STOPS = {
  "hispaniola-afterguard": [
    "hispaniola-cabin",
    "six-stern-berths",
    "hispaniola-sparred-gallery",
    "hispaniola-galley",
    "hispaniola-forecastle",
    "fore-hold",
    "space-under-the-cabin",
    "companion",
    "hispaniola-deck",
    "apple-barrel",
    "jolly-boat",
  ],
  "hispaniola-mutineers": [
    "hispaniolas-gigs",
    "hispaniola-deck",
    "hispaniola-galley",
    "apple-barrel",
    "hispaniola-forecastle",
    "hispaniola-cabin",
    "hispaniola-deck",
    "__cross_trees__",
  ],
};

// Architecturally faithful shipboard passages threading STRICTLY through real hatches, companionway
// ladders, open bulkhead doorways, the sparred gallery, the jib-boom/bowsprit, the stern-port painter,
// and the mizzen shrouds — ZERO bulkheads or closed decks pierced!
const DIRECTED_LEG = {
  "hispaniola-cabin||hispaniola-deck": {
    via: [[376, 654], [364, 524], [486, 528]],
  },
  "hispaniola-deck||hispaniola-cabin": {
    via: [[486, 522], [366, 518], [374, 650]],
  },
  "hispaniola-deck||hispaniola-galley": {
    via: [[796, 528], [924, 524], [916, 654], [886, 654]],
  },
  "hispaniola-galley||apple-barrel": {
    via: [[886, 650], [920, 650], [928, 522], [826, 524]],
  },
  "apple-barrel||hispaniola-cabin": {
    via: [[596, 528], [446, 524], [364, 520], [376, 654]],
  },
  "apple-barrel||hispaniola-deck": {
    via: [[692, 520]],
  },
  "apple-barrel||companion": {
    via: [[584, 522], [446, 518]],
  },
  "apple-barrel||hispaniola-forecastle": {
    via: [[846, 526], [926, 524], [918, 654]],
  },
  "hispaniola-cabin||hispaniolas-gigs": {
    via: [[374, 650], [364, 518], [620, 522], [944, 520], [1072, 526], [1116, 598]],
  },
  "hispaniola-deck||hispaniolas-gigs": {
    via: [[836, 522], [1036, 520], [1074, 536], [1122, 608]],
  },
  "companion||hispaniolas-gigs": {
    via: [[548, 516], [856, 518], [1068, 524], [1118, 600]],
  },
  "hispaniolas-gigs||ben-gunns-handmade-boat": {
    breakKey: "brk-jim-ashore",
  },
  "ben-gunns-handmade-boat||hispaniola-forecastle": {
    via: [[1290, 548], [1258, 446], [1188, 468], [1082, 510], [926, 522], [918, 654]],
  },
  "hispaniola-forecastle||hispaniola-cabin": {
    via: [[886, 654], [728, 654], [582, 654], [406, 654]],
  },
  "hispaniola-forecastle||hispaniola-deck": {
    via: [[916, 650], [926, 524], [798, 528]],
  },
  "hispaniola-cabin||hispaniola-sparred-gallery": {
    via: [[406, 650], [494, 650], [582, 650]],
  },
  "hispaniola-sparred-gallery||hispaniola-deck": {
    via: [[728, 650], [886, 650], [920, 650], [928, 520], [802, 522]],
  },
  "hispaniola-deck||__cross_trees__": {
    via: [[584, 522], [568, 412], [552, 304]],
  },
  "__cross_trees__||hispaniola-deck": {
    via: [[534, 304], [546, 412], [558, 522]],
  },
  "hispaniola-cabin||fore-hold": {
    via: [[406, 654], [582, 654], [728, 654], [886, 654], [978, 654], [978, 748]],
  },
  "fore-hold||space-under-the-cabin": {
    via: [[978, 746], [978, 650], [926, 524], [658, 528], [364, 522], [374, 652], [268, 652], [268, 748]],
  },
  "space-under-the-cabin||companion": {
    via: [[268, 746], [268, 652], [374, 652], [364, 522]],
  },
  "companion||hispaniola-deck": {
    via: [[504, 526]],
  },
  "hispaniola-deck||jolly-boat": {
    via: [[462, 524], [248, 518], [186, 528], [154, 604]],
  },
  "hispaniola-cabin||six-stern-berths": {
    via: [[406, 654]],
  },
  "six-stern-berths||space-under-the-cabin": {
    via: [[406, 650], [268, 650], [268, 748]],
  },
  "space-under-the-cabin||jolly-boat": {
    via: [[268, 746], [268, 652], [206, 594], [166, 622]],
  },
  "six-stern-berths||hispaniola-deck": {
    via: [[406, 652], [374, 652], [364, 522], [516, 526]],
  },
  "six-stern-berths||hispaniola-sparred-gallery": {
    via: [[582, 654]],
  },
  "hispaniola-sparred-gallery||jolly-boat": {
    via: [[582, 652], [406, 652], [206, 596], [164, 624]],
  },
  "jolly-boat||hispaniola-cabin": {
    breakKey: "brk-gray-return",
  },
  "hispaniola-cabin||space-under-the-cabin": {
    via: [[268, 654], [268, 748]],
  },
  "space-under-the-cabin||apple-barrel": {
    via: [[268, 746], [268, 652], [374, 652], [364, 522], [560, 526]],
  },
  "hispaniola-deck||hispaniola-sparred-gallery": {
    via: [[486, 522], [366, 518], [374, 650], [406, 650], [582, 650]],
  },
  "hispaniola-sparred-gallery||__cross_trees__": {
    via: [[728, 650], [886, 650], [920, 650], [928, 520], [748, 524], [574, 524], [562, 412], [550, 304]],
  },
  "hispaniola-sparred-gallery||hispaniola-galley": {
    via: [[728, 654]],
  },
  "hispaniola-galley||hispaniola-forecastle": {
    via: [[886, 654]],
  },
  "hispaniola-forecastle||fore-hold": {
    via: [[978, 654], [978, 748]],
  },
  "hispaniola-deck||apple-barrel": {
    via: [[692, 526]],
  },
  "apple-barrel||jolly-boat": {
    via: [[568, 524], [248, 518], [186, 528], [154, 604]],
  },
  "hispaniolas-gigs||hispaniola-deck": {
    via: [[1108, 594], [1068, 526], [858, 526]],
  },
};

function generate(outBaseDir) {
  const groupData = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(groupData, SHEET_ID);
  const dir = outBaseDir ? path.join(path.resolve(outBaseDir), SHEET_ID) : path.join(DATA, SHEET_ID);
  const cap = (sheet.wording && sheet.wording.captions) || {};
  const say = (key) => {
    if (!(key in cap)) throw new Error(`${SHEET_ID}: missing wording.captions["${key}"]`);
    return curly(cap[key]);
  };
  const locatorOf = (refIds) =>
    [...new Set((refIds || []).map((id) => groupData.unitOf.get(id)?.label).filter(Boolean))].join("; ");

  const placeName = (pid) => {
    if (pid === "__cross_trees__") return say(CROSS_TREES_KEY);
    const cfg = PLACE_SPEC[pid];
    if (cfg && cfg.lblKey) return say(cfg.lblKey);
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET_ID}: unknown place_id "${pid}"`);
    return curly(p.name);
  };

  // 1. Build canonical solo character routes + 2 reading tours in book-01.json
  const bookSpec = (sheet.books && sheet.books[0]) || {};
  const routeSpecById = new Map((bookSpec.routes || []).map((r) => [r.itinerary_id, r]));
  const src = buildSourceIndex(groupData, [], { autoAdd: true });
  const legPairs = [];
  const routes = [];

  for (const sr of SOLO_ROUTES) {
    const it = groupData.byId.itineraries.get(sr.itinerary_id);
    if (!it) throw new Error(`${SHEET_ID}: unknown itinerary "${sr.itinerary_id}"`);
    const spec = routeSpecById.get(sr.itinerary_id) || {};
    const slug = sr.itinerary_id.split("/")[1];
    const visits = sr.stops.map((st, idx) => ({
      id: `${slug}/hisp-${String(idx + 1).padStart(2, "0")}`,
      place: placeName(st.pid),
      label: say(st.lblKey),
      locator: locatorOf(st.refs),
      note: say(st.noteKey),
      refs: src.refs(st.refs),
    }));
    for (let i = 1; i < sr.stops.length; i++) {
      legPairs.push([sr.stops[i - 1].pid, sr.stops[i].pid]);
    }
    const routeRefs = [...new Set([...(spec.refs || []), ...sr.stops.flatMap((s) => s.refs)])];
    routes.push({
      name: curly(it.name),
      ...(sr.major ? { major: true } : {}),
      tint: sr.tint,
      time: spec.time ? curly(spec.time) : say(sr.timeKey),
      note: spec.note ? curly(spec.note) : say(sr.noteKey),
      refs: src.refs(routeRefs).sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  // Append the 2 curated reading tours from sheet.tours
  const tours = sheetTours(groupData, SHEET_ID);
  for (const tour of tours) {
    const stopPids = [];
    const visits = tour.stops.map((st) => {
      const tspec = TOUR_STOP_SPEC[st.id];
      if (!tspec) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
      stopPids.push(tspec.pid);
      const ev = st.event_id ? groupData.byId.events.get(st.event_id) : null;
      const refIds = st.refs || ev?.refs || [];
      return {
        id: st.id,
        place: placeName(tspec.pid),
        label: say(tspec.lbl),
        locator: st.locator || ev?.locator || locatorOf(refIds),
        note: curly(st.note || ev?.note),
        refs: src.refs(refIds),
      };
    });
    for (let i = 1; i < stopPids.length; i++) {
      legPairs.push([stopPids[i - 1], stopPids[i]]);
    }
    routes.push({
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#8a3c1f",
      note: curly(tour.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const VALID_UNITS = new Set(["book", "part", "season", "overview"]);
  const bookDoc = {
    title: curly(bookSpec.title || sheet.title),
    ...(VALID_UNITS.has(bookSpec.unit) ? { unit: bookSpec.unit } : {}),
    series: curly(bookSpec.series || sheet.title),
    limits: curly(bookSpec.limits || ""),
    sources: src.list,
    routes,
  };
  const books = [bookDoc];

  // 2. Build places: visited spaces -> settlements (kind: "illustrated", minZoom: 16); root ship -> details
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};
  const titles = {};
  const ids = {};

  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET_ID}: unknown place "${pid}"`);
    const pname = placeName(pid);
    if (!cfg.isDetailOnly && visitedNames.has(pname)) {
      settlements[pname] = {
        at: cfg.at,
        offset: [0, -14],
        ...(p.major ? { major: true } : {}),
        kind: "illustrated",
        minZoom: 16,
      };
    } else {
      details[pname] = {
        at: cfg.at,
        offset: [0, -14],
        kind: "landmark",
        minZoom: cfg.minZoom ?? 16,
      };
    }
    if (cfg.titleAt) {
      titles[pname] = {
        at: cfg.titleAt,
        size: cfg.size,
        kind: "plain",
        ...(cfg.wrap ? { wrap: cfg.wrap } : {}),
      };
    }
    ids[pname] = pid;
  }

  // Register Mizzen cross-trees settlement & resting title
  const crossName = say(CROSS_TREES_KEY);
  settlements[crossName] = {
    at: CROSS_TREES_AT,
    offset: [0, -14],
    major: true,
    kind: "illustrated",
    minZoom: 16,
  };
  titles[crossName] = { at: [690, 148], size: 16.6, kind: "plain" };

  // Additional reference-only naval architectural labels (ALL >= 16.2u, ALL from wording.captions!)
  titles[say("lbl-foremast")] = { at: [984, 128], size: 16.4, kind: "plain" };
  titles[say("lbl-bowsprit")] = { at: [1292, 344], size: 16.6, kind: "plain", wrap: 12 };
  titles[say("lbl-hawser")] = { at: [1174, 822], size: 16.2, kind: "plain" };
  titles[say("lbl-swivel-gun")] = { at: [658, 386], size: 16.4, kind: "plain", wrap: 16 };
  titles[say("lbl-main-hold")] = { at: [512, 706], size: 16.4, kind: "plain", wrap: 12 };
  titles[say("lbl-scale")] = { at: [670, 834], size: 16.4, kind: "plain" };

  // Top-left archival museum title plaque (ALL >= 16.2u!)
  titles[curly(sheet.name)] = { at: [205, 62], size: 24.0, kind: "tier" };
  titles[curly(sheet.title)] = { at: [205, 100], size: 16.6, kind: "plain" };
  titles[curly(sheet.author)] = { at: [205, 122], size: 16.2, kind: "plain" };

  // Zoomable architectural regions for reader inspection
  const regions = {
    [placeName("hispaniola-cabin")]: [172, 466, 260, 324],
    [placeName("hispaniola-sparred-gallery")]: [408, 526, 330, 148],
    [placeName("hispaniola-galley")]: [726, 522, 356, 266],
    [placeName("hispaniola-deck")]: [268, 366, 824, 174],
    [crossName]: [434, 66, 340, 460],
  };

  const places = { settlements, titles, details, regions, ids };

  // 3. Assemble strictly reference-only naval cutaway scene (sOf = 0, tOf = 0, zero baked figures!)
  const rawScene = buildHispaniolaScene();
  const scene = tidy(lean(rawScene, { off: 0.22, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // 4. Two toggleable canonical overlays (defaultOn: false), worded strictly from wording.captions
  const overlays = [
    {
      id: "smollett-security-refit",
      label: say("ov-smollett-refit-label"),
      note: say("ov-smollett-refit-note"),
      defaultOn: false,
      kind: "zone",
      color: "#1f5c6e",
      polygons: [
        // Fortified stern citadel envelope (Companion, After-Cabin, Six Stern Berths, Powder Space)
        {
          points: [
            [202, 530], [284, 530], [284, 474], [416, 474], [416, 534],
            [576, 536], [576, 664], [434, 664], [434, 770], [240, 770], [216, 664],
          ],
          opacity: 0.14,
          hatch: "diag",
        },
        // Barricaded port sparred gallery chokepoint defended by Tom Redruth
        {
          points: [[592, 538], [724, 538], [724, 662], [592, 662]],
          opacity: 0.18,
          hatch: "cross",
        },
        // Cleared Fore Hold (original powder & weapons stowage)
        {
          points: [[756, 670], [1024, 670], [992, 772], [756, 772]],
          opacity: 0.11,
          hatch: "horiz",
        },
      ],
      lines: [
        // Relocation sweep moving powder & muskets aft from Fore Hold across Deck down to Stern Powder Space
        {
          points: [[856, 742], [978, 742], [978, 652], [926, 520], [660, 522], [364, 518], [374, 652], [268, 652], [268, 742], [336, 742]],
          width: 2.4,
          dash: [7, 3.5],
        },
        // Redruth's mattress barricade line guarding the forward end of the sparred gallery
        {
          points: [[714, 594], [714, 662]],
          width: 3.0,
        },
      ],
      markers: [
        { at: [856, 742], r: 4.8, kind: "diamond" },
        { at: [336, 742], r: 5.0, kind: "ring" },
        { at: [714, 628], r: 4.8, kind: "square" },
        { at: [494, 622], r: 4.4, kind: "ring" },
      ],
    },
    {
      id: "sea-adventure-combat-stations",
      label: say("ov-deck-stations-label"),
      note: say("ov-deck-stations-note"),
      defaultOn: false,
      kind: "front",
      color: "#a83226",
      polygons: [
        // Stern brass-mounted tiller helm station (Ch. XXIV-XXVI)
        {
          points: [[194, 490], [278, 490], [278, 526], [194, 526]],
          opacity: 0.16,
          hatch: "diag",
        },
        // Waist swivel-gun & apple-barrel combat zone
        {
          points: [[614, 492], [748, 492], [748, 536], [614, 536]],
          opacity: 0.15,
          hatch: "diag",
        },
        // Vertical mizzen shrouds pursuit & cross-trees standoff corridor
        {
          points: [[522, 190], [556, 190], [600, 522], [538, 522]],
          opacity: 0.14,
          hatch: "horiz",
        },
      ],
      lines: [
        // Stern brass-mounted tiller bar highlight
        {
          points: [[204, 504], [258, 498]],
          width: 2.8,
        },
        // Severed bowsprit anchor hawser highlight & coracle-to-jib-boom boarding arc
        {
          points: [[1082, 566], [1188, 600], [1244, 668]],
          width: 2.4,
          dash: [6, 3.5],
          smooth: true,
        },
        {
          points: [[1298, 666], [1282, 538], [1258, 446], [1188, 468], [1082, 512]],
          width: 2.3,
          smooth: true,
        },
        // Vertical chase up the mizzen shrouds to the cross-trees
        {
          points: [[584, 522], [568, 412], [552, 304], [538, 196]],
          width: 2.5,
        },
      ],
      markers: [
        { at: [234, 501], r: 5.0, kind: "ring" },
        { at: [724, 516], r: 4.8, kind: "ring" },
        { at: [658, 510], r: 5.0, kind: "diamond" },
        { at: [1188, 468], r: 4.6, kind: "diamond" },
        { at: [538, 196], r: 5.2, kind: "triangle" },
      ],
    },
  ];

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, sheet.sources),
  };

  // 5. Tag solo routes, tours, places.ids, places.about, places.told BEFORE attaching character_groups
  tagSheet(groupData, SHEET_ID, { geography, places, books });
  for (const [name, pid] of Object.entries(ids)) {
    (places.ids ||= {})[name] ??= pid;
  }

  // Attach the 2 canonical character_groups dynamically as expandable members-backed routes
  const itinById = new Map((groupData.itineraries.itineraries || []).map((it) => [it.id, it]));
  for (const cg of sheet.character_groups || []) {
    const memberNames = [];
    const refSet = new Set();
    for (const iid of cg.itinerary_ids || []) {
      const it = itinById.get(iid);
      if (!it) continue;
      const matchRoute = bookDoc.routes.find((r) => curly(r.name) === curly(it.name));
      if (!matchRoute) continue;
      if (!memberNames.includes(matchRoute.name)) memberNames.push(matchRoute.name);
      for (const ri of matchRoute.refs || []) refSet.add(ri);
    }
    const groupPids = GROUP_STOPS[cg.id] || [];
    if (memberNames.length && groupPids.length >= 2) {
      for (let i = 1; i < groupPids.length; i++) {
        legPairs.push([groupPids[i - 1], groupPids[i]]);
      }
      bookDoc.routes.push({
        name: curly(cg.label),
        entity_id: cg.entity_id,
        tint: GROUP_TINT[cg.id] || "#2a5d7c",
        note: curly(cg.note),
        refs: [...refSet].sort((a, b) => a - b),
        stops: groupPids.map(placeName),
        members: memberNames,
      });
    }
  }

  // Build architecturally routed passages for all walked legs (solo, tours, and character groups)
  const seenLegs = new Set();
  const passages = [];
  for (const [fromPid, toPid] of legPairs) {
    if (fromPid === toPid) continue;
    const dk = `${fromPid}||${toPid}`;
    if (seenLegs.has(dk)) continue;
    seenLegs.add(dk);
    const spec = DIRECTED_LEG[dk];
    if (!spec) {
      throw new Error(`${SHEET_ID}: missing architectural passage spec for "${dk}"`);
    }
    if (spec.breakKey) {
      passages.push({
        from: placeName(fromPid),
        to: placeName(toPid),
        directed: true,
        break: say(spec.breakKey),
      });
    } else {
      const seaLeg = ["jolly-boat", "hispaniolas-gigs", "ben-gunns-handmade-boat"].includes(fromPid) ||
        ["jolly-boat", "hispaniolas-gigs", "ben-gunns-handmade-boat"].includes(toPid);
      passages.push({
        from: placeName(fromPid),
        to: placeName(toPid),
        directed: true,
        via: spec.via,
        mode: seaLeg ? "sea" : "land",
      });
    }
  }

  tellNames(groupData, SHEET_ID, places, books);

  // Give Bowsprit & jib-boom its own faithful Ch. XXIV–XXV note (separate from Anchor hawser!)
  const bowspritLbl = say("lbl-bowsprit");
  (places.about ||= {})[bowspritLbl] = {
    note: say("about-bowsprit"),
    locator: locatorOf(["ti-u0025", "ti-u0026"]),
    told: { from: "treasure-island/u0025", through: "treasure-island/u0026" },
  };
  (places.told ||= {})[bowspritLbl] = "treasure-island/u0025";

  // 6. Validate kit faults & cutaway misdrawn rules before writing
  const errs = faults({
    id: SHEET_ID,
    name: curly(sheet.name),
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [32, 26, 346, 118],     // Title plaque
    [164, 466, 940, 334],   // Schooner hull, cutaway compartments & ballast hold
    [486, 846, 368, 22],    // Draughtsman's scale bar
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "book-01.json"), bookDoc);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  const totalStops = bookDoc.routes.reduce((n, r) => n + r.stops.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} routes=${bookDoc.routes.length} stops=${totalStops} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, SHEET: SHEET_ID };
