// Canonical standard-3 museum-print architectural section & fortified knoll survey of
// Captain Flint’s Stockade & Block House (treasure-island-stockade, Tier 2 atlas elevation).
// Renders cleanly across Mythograph’s shared Folio (Parchment), Blueprint (Relief), and
// monochrome Ink styles:
//   - horizon: 960 (unified light-ground museum-print engraving, never dark-ground sky)
//   - strictly reference-only base plate at rest (sOf = 0, tOf = 0, zero cartoon figures,
//     zero baked battle silhouettes, zero resting story captions)
//   - upper register: title plaque, reference-only architectural key & estimate disclosure,
//     and North-Up Fortified Knoll Survey Plan honoring Stevenson’s exact 11 loopholes
//     (5 north, 2 east, 2 west, 2 south flanking the porch & sunken iron-kettle spring)
//   - lower register: full-width North–South Architectural Cross-Section A–A slicing through
//     northern fir woods, six-foot gate-less pine palisade, stump-strewn sandy knoll, raised
//     pine-trunk Block House with roof smoke hole, firewood musket tables, corner fir flagstaff,
//     cutaway iron-kettle spring & aquifer vein, south palisade, live-oak strip, and tidal shore
//   - 2 toggleable geography.overlays[] (defaultOn: false) + unbroken solo routes (routes[0]
//     Jim Hawkins + 11 solo defenders/mutineers) + 2 character_groups + 2 curated tours
//   - 100% of facts, labels, notes, and citations read from sources/treasure-island/
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, lean, faults, weigh, writeJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  sheetTours,
  tagSheet,
  tellNames,
  toldOf,
  outBase,
} = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");

const { group, smooth, box, ring, arc, dice, shape, line } = K;
const { facet, pen, strokes, shadow, joined, diamond } = P;

const GROUP = "treasure-island";
const SHEET = "treasure-island-stockade";
const ROOT = path.resolve(__dirname, "../../..");

// Restrained non-text Folio accent pigments (automatically adapted by elevation.js toned()
// in Blueprint & Ink; NEVER placed behind resting labels).
const ACC = {
  pine: "#b48854",
  pineLt: "#cca572",
  pineDk: "#7c5630",
  firLt: "#869e76",
  firMd: "#65805b",
  firDk: "#4b6446",
  oakMd: "#788d64",
  oakDk: "#576c48",
  moss: "#739460",
  water: "#79aab8",
  iron: "#5c5f63",
  brass: "#cfa349",
  flagRed: "#a8332b",
  flagBlue: "#25486e",
};

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(ROOT, "data", sheetId);
}

// ── Geometry primitives ─────────────────────────────────────────────────────

function chamferRect(x, y, w, h, c = 7) {
  return [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
}

function plaqueBox(x, y, w, h, dividerY = null) {
  const outer = chamferRect(x, y, w, h, 8);
  const inner = chamferRect(x + 4, y + 4, w - 8, h - 8, 6);
  const rivets = [
    [x + 8, y + 8], [x + w - 8, y + 8], [x + w - 8, y + h - 8], [x + 8, y + h - 8],
  ].map(([px, py]) => diamond(px, py, 2.1, 2.1));
  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.35, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(rivets), ACC.brass, false),
    dividerY != null && pen([[x + 28, dividerY], [x + w - 28, dividerY]], 0.65, { press: [0.85, 0.85], curved: false }),
  );
}

// Scallop a polyline into rounded billowing tree-crown domes (authentic 18th-century copperplate woods!).
function scallopRing(pts, { amp = 6.5, step = 22, seed = 17 } = {}) {
  const rnd = dice(seed);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1) continue;
    const nx = dy / len, ny = -dx / len;
    const n = Math.max(1, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const h = amp * rnd(0.65, 1.25);
      // 4 points per rounded crown dome: cusp -> left shoulder -> crown crest -> right shoulder
      const prof = [[0, 0], [0.22, h * 0.72], [0.5, h], [0.78, h * 0.72]];
      for (const [u, off] of prof) {
        const t = (k + u) / n;
        out.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
      }
    }
  }
  return out;
}

// Scatter engraved 18th-century copperplate conifer stars or live-oak canopy rings inside a polygon.
function woodTufts(poly, { seed = 7, firs = true, count = 24, avoid = [] } = {}) {
  const rnd = dice(seed);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of poly) {
    if (x < minX) minX = x; if (x > maxX) maxX = x;
    if (y < minY) minY = y; if (y > maxY) maxY = y;
  }
  const inside = (px, py) => {
    let on = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[i], [c, d] = poly[j];
      if ((b > py) !== (d > py) && px < ((c - a) * (py - b)) / (d - b) + a) on = !on;
    }
    return on;
  };
  const clear = (px, py) => avoid.every(([x0, y0, x1, y1]) => px < x0 || px > x1 || py < y0 || py > y1);
  const segs = [];
  let placed = 0;
  for (let tries = 0; tries < count * 18 && placed < count; tries++) {
    const cx = rnd(minX + 10, maxX - 10);
    const cy = rnd(minY + 10, maxY - 10);
    if (!inside(cx, cy) || !clear(cx, cy)) continue;
    const r = rnd(4.8, 8.4);
    if (firs) {
      const rot = rnd(0, Math.PI / 3);
      for (let k = 0; k < 6; k++) {
        const a = rot + (k * Math.PI) / 3;
        segs.push([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]]);
      }
    } else {
      const a0 = rnd(-0.5, 0.5);
      const ptsArc = arc(cx, cy, r, r * 0.84, a0, a0 + Math.PI * 1.35, 7);
      for (let k = 1; k < ptsArc.length; k++) segs.push([ptsArc[k - 1], ptsArc[k]]);
      segs.push([[cx - r * 0.25, cy + r * 0.2], [cx + r * 0.35, cy + r * 0.3]]);
    }
    placed++;
  }
  return segs.length ? strokes(segs, 0.52) : null;
}

// Continuous irregular woodland canopy mass for key swatch & plan woods (uses crisp shape outline, zero pen self-fill!).
function planWoodBlob(pts, { tone = ACC.firMd, seed = 7, firs = true, tuftCount = 12, amp = 5.5, step = 18, avoid = [] } = {}) {
  const outline = scallopRing(pts, { amp, step, seed });
  return group(
    shape(outline, "masonry", tone, null),
    woodTufts(outline, { seed: seed + 13, firs, count: tuftCount, avoid }),
  );
}

// Authentic 18th-century copperplate feathered-bough fir silhouette for elevation view
// (tiered drooping pine boughs stepping down each tapering spire, zero angular sawtooth triangles!).
function elevTieredFirs(trees, seed, tone = ACC.firMd) {
  const rnd = dice(seed);
  const parts = [];
  for (const [bx, by, w, h] of trees) {
    const tiers = 5;
    const leftPts = [];
    const rightPts = [];
    const tipX = bx + rnd(-2, 2);
    const tipY = by - h;
    // Build feathered pine-bough tiers stepping outward from spire tip down to trunk base
    for (let t = 1; t <= tiers; t++) {
      const f = t / tiers;
      const tierY = tipY + h * (0.14 + f * 0.72);
      const halfW = w * (0.18 + f * 0.42) * rnd(0.9, 1.08);
      const insetW = halfW * 0.54;
      leftPts.push([bx - halfW, tierY + rnd(-1.5, 2.5)]);
      if (t < tiers) leftPts.push([bx - insetW, tierY - h * 0.045]);
      rightPts.push([bx + halfW, tierY + rnd(-1.5, 2.5)]);
      if (t < tiers) rightPts.push([bx + insetW, tierY - h * 0.045]);
    }
    const baseY = by - h * 0.12;
    const poly = [
      [tipX, tipY],
      ...rightPts,
      [bx + w * 0.24, baseY],
      [bx - w * 0.24, baseY],
      ...leftPts.reverse(),
    ];
    // Visible lower fir trunk anchored into the northern hillside
    parts.push(
      shape(box(bx - 3.2, baseY - 2, 6.4, by - baseY + 5), "masonry", ACC.pineDk, null),
      shape(poly, "masonry", tone, null),
      // Delicate interior bough grain & vertical center trunk spine
      strokes([
        [[tipX, tipY + h * 0.18], [bx, baseY]],
        [[bx - w * 0.18, tipY + h * 0.42], [bx + w * 0.16, tipY + h * 0.46]],
        [[bx - w * 0.28, tipY + h * 0.64], [bx + w * 0.24, tipY + h * 0.68]],
      ], 0.55),
    );
  }
  return group(parts);
}

// Twisted low-spreading coastal live-oak cluster for southern shoreward elevation (contrasts visibly with northern firs!).
function elevLiveOakMass(trees, seed) {
  const rnd = dice(seed);
  const parts = [];
  for (const [bx, by, w, h, tone] of trees) {
    const lean = rnd(-6, 6);
    const tx = bx + lean;
    const ty = by - h * 0.52;
    const trunkPts = [
      [bx - 4.8, by + 3], [bx - 2.4, by - h * 0.28], [tx - 2.6, ty],
      [tx + 2.6, ty], [bx + 2.4, by - h * 0.28], [bx + 4.8, by + 3],
    ];
    parts.push(
      shape(trunkPts, "masonry", ACC.pineDk, null),
      strokes([
        [[bx, by - 2], [tx, ty], [tx - w * 0.25, ty - h * 0.18]],
        [[tx, ty], [tx + w * 0.26, ty - h * 0.16]],
      ], 1.25),
    );
    // Broad wind-sheared scalloped evergreen oak canopy (uses shape() — ZERO closed pen() self-fill!)
    const crownAnchors = [];
    const n = 9;
    for (let k = 0; k < n; k++) {
      const a = Math.PI + (k / (n - 1)) * Math.PI * 1.12 - 0.06;
      const rx = w * 0.5 * rnd(0.9, 1.08);
      const ry = h * 0.44 * rnd(0.88, 1.1);
      crownAnchors.push([tx + Math.cos(a) * rx, ty - h * 0.08 + Math.sin(a) * ry]);
    }
    crownAnchors.push([tx + w * 0.42, ty + 3], [tx + w * 0.14, ty + 1], [tx - w * 0.16, ty + 4], [tx - w * 0.42, ty + 2]);
    const canopy = scallopRing(crownAnchors, { amp: 3.4, step: 14, seed: seed + Math.round(bx) });
    // Subtle foliage texture arcs inside the oak crown
    const foliageArcs = [
      arc(tx - w * 0.14, ty - h * 0.18, w * 0.14, h * 0.1, Math.PI * 1.1, Math.PI * 1.9, 6),
      arc(tx + w * 0.16, ty - h * 0.14, w * 0.14, h * 0.1, Math.PI * 1.05, Math.PI * 1.85, 6),
    ];
    const arcSegs = foliageArcs.flatMap((pts) => pts.slice(1).map((p, i) => [pts[i], p]));
    parts.push(
      shape(canopy, "masonry", tone || ACC.oakMd, null),
      strokes(arcSegs, 0.55),
    );
  }
  return group(parts);
}

// Engraved 8-point North-Up military engineering compass rose.
function drawCompassRose(cx, cy, r) {
  const parts = [];
  const outer = ring(cx, cy, r, r, 28);
  const inner = ring(cx, cy, r * 0.78, r * 0.78, 24);
  parts.push(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.0, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.55, { press: [0.8, 0.8], curved: false }),
  );
  // Secondary intercardinal star points
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const tip = [cx + Math.cos(a) * (r * 0.62), cy + Math.sin(a) * (r * 0.62)];
    const l = [cx + Math.cos(a - 0.36) * (r * 0.18), cy + Math.sin(a - 0.36) * (r * 0.18)];
    const rt = [cx + Math.cos(a + 0.36) * (r * 0.18), cy + Math.sin(a + 0.36) * (r * 0.18)];
    parts.push(
      shape([[cx, cy], l, tip, rt], "masonry", null, null),
      facet([[cx, cy], tip, rt], ACC.pineDk, false),
    );
  }
  // Primary cardinal points (North elongated & bold!)
  const dirs = [
    [-Math.PI / 2, r * 1.05, ACC.brass],
    [0, r * 0.84, ACC.pineDk],
    [Math.PI / 2, r * 0.84, ACC.pineDk],
    [Math.PI, r * 0.84, ACC.pineDk],
  ];
  for (const [a, len, darkTone] of dirs) {
    const tip = [cx + Math.cos(a) * len, cy + Math.sin(a) * len];
    const l = [cx + Math.cos(a - 0.34) * (r * 0.22), cy + Math.sin(a - 0.34) * (r * 0.22)];
    const rt = [cx + Math.cos(a + 0.34) * (r * 0.22), cy + Math.sin(a + 0.34) * (r * 0.22)];
    parts.push(
      shape([[cx, cy], l, tip], "cutaway", null, null),
      facet([[cx, cy], tip, rt], darkTone, false),
      pen([l, tip, rt], 0.85, { press: [0.95, 0.95], curved: false }),
    );
  }
  parts.push(shape(ring(cx, cy, 3.2, 3.2, 10), "metal", ACC.brass, null));
  return group(parts);
}

// ── Register 1 Left: Title Plaque + Reference-Only Architectural Key ─────────

function drawTitleAndKey() {
  const parts = [];
  // 1. Museum title plaque (x=28..392, y=28..146)
  parts.push(plaqueBox(28, 28, 364, 118, 86));

  // 2. Reference-only architectural key & estimate panel (x=28..392, y=160..476)
  parts.push(plaqueBox(28, 160, 364, 316, 198));
  // Estimate section divider at y=402
  parts.push(pen([[48, 402], [372, 402]], 0.65, { press: [0.85, 0.85], curved: false }));

  // Swatch 1 (y=222): Pine-log wall with flared white loophole embrasure
  parts.push(
    shape(box(48, 210, 48, 16), "masonry", ACC.pine, "horizontal"),
    shape([[67, 210], [77, 210], [74, 226], [70, 226]], "cutaway", null, null),
    pen([[48, 210], [96, 210], [96, 226], [48, 226], [48, 210]], 0.85, { press: [0.9, 0.9], curved: false }),
    pen([[67, 210], [70, 226]], 0.8, { press: [0.9, 0.9], curved: false }),
    pen([[77, 210], [74, 226]], 0.8, { press: [0.9, 0.9], curved: false }),
  );

  // Swatch 2 (y=260): Six-foot gate-less timber paling (pointed stakes with open air gaps + binder)
  const stakeSegs = [];
  for (let i = 0; i < 6; i++) {
    const sx = 50 + i * 8.4;
    parts.push(shape([[sx, 267], [sx, 251], [sx + 2.5, 246], [sx + 5, 251], [sx + 5, 267]], "masonry", ACC.pineDk, null));
  }
  stakeSegs.push([[48, 254], [97, 254]], [[48, 263], [97, 263]]);
  parts.push(strokes(stakeSegs, 1.0));

  // Swatch 3 (y=298): Sunken iron-kettle spring & mossy runnel
  parts.push(
    shape(ring(72, 294, 11, 11, 16), "metal", ACC.iron, null),
    shape(ring(72, 294, 7.6, 7.6, 14), "water", ACC.water, null),
    pen(smooth([[82, 296], [90, 299], [97, 296]], 4), 1.1, { press: [0.9, 0.9] }),
    facet(smooth([[52, 298], [58, 292], [63, 298], [57, 303]], 4, true), ACC.moss, false),
  );

  // Swatch 4 (y=336): Firewood musket tables (stacked cordwood billet pile)
  parts.push(
    shape(box(50, 326, 44, 15), "masonry", ACC.pineLt, null),
    strokes([
      [[50, 331], [94, 331]], [[50, 336], [94, 336]],
      [[61, 326], [61, 331]], [[75, 326], [75, 331]], [[85, 326], [85, 331]],
      [[56, 331], [56, 336]], [[69, 331], [69, 336]], [[81, 331], [81, 336]],
      [[63, 336], [63, 341]], [[77, 336], [77, 341]],
    ], 0.72),
  );

  // Swatch 5 (y=374): Encircling fir & live-oak woods
  parts.push(
    planWoodBlob(
      [[50, 378], [55, 366], [66, 362], [78, 365], [90, 363], [96, 372], [93, 381], [78, 383], [60, 382]],
      { tone: ACC.firMd, seed: 41, firs: true, tuftCount: 4, amp: 2.5, step: 11 },
    ),
  );

  return group(parts);
}

// ── Register 1 Right: North-Up Fortified Knoll Survey Plan (x=412..1372, y=28..476) ──

function drawFortifiedPlan() {
  const parts = [];
  const PX = 412, PY = 28, PW = 960, PH = 448;

  // Framed architectural survey panel (width 960 < 0.7*1400 -> auto-recognized building container!)
  parts.push(
    shape(box(PX, PY, PW, PH), "cutaway", null, null),
    pen([[PX, PY], [PX + PW, PY], [PX + PW, PY + PH], [PX, PY + PH], [PX, PY]], 1.35, { press: [1, 1], curved: false }),
    pen([[PX + 4, PY + 4], [PX + PW - 4, PY + 4], [PX + PW - 4, PY + PH - 4], [PX + 4, PY + PH - 4], [PX + 4, PY + 4]], 0.6, { press: [0.85, 0.85], curved: false }),
  );

  // 1. Southern coastline & Stockade Tidal Shore (SE ebb-tide cove water + curved sandy beach)
  const coveWater = [
    ...smooth([[924, 472], [968, 454], [1028, 434], [1106, 424], [1192, 428], [1274, 422], [1366, 412]], 12),
    [1366, 472],
  ];
  const swWater = [
    ...smooth([[418, 452], [462, 456], [512, 464], [556, 472]], 10),
    [418, 472],
  ];
  const beachStrip = [
    ...smooth([[418, 414], [524, 422], [648, 430], [786, 432], [912, 428], [1048, 416], [1182, 412], [1366, 398]], 14),
    [1366, 472], [418, 472],
  ];
  parts.push(
    shape(beachStrip, "interior", null, "diagonal"),
    shape(coveWater, "water", ACC.water, "wave"),
    shape(swWater, "water", ACC.water, "wave"),
    pen(smooth([[924, 472], [968, 454], [1028, 434], [1106, 424], [1192, 428], [1274, 422], [1366, 412]], 12), 0.9, { press: [0.9, 0.9] }),
    // Low-tide ebb sandbar outline shifted cleanly left of "Stockade Tidal Shore" label!
    pen(smooth([[984, 456], [1034, 444], [1084, 450], [1054, 464], [998, 464]], 8, true), 0.65, { press: [0.8, 0.8] }),
  );

  // 2. UNIFIED ORGANIC ENCIRCLING WOODS (single seamless 360° scalloped forest canopy wrapping all 4 sides!
  //    Continuous darker outer canopy depth ring eliminates any abrupt east/west strip cutoffs;
  //    landward conifer tufts transition smoothly into seaward live-oak rings along The Strip of Wood!)
  const outerWoodPts = [
    [432, 92], [504, 78], [608, 72], [732, 66], [874, 62], [1018, 66], [1142, 72], [1248, 86],
    [1296, 134], [1352, 168], [1360, 246], [1354, 336], [1322, 386], [1246, 404],
    [1126, 414], [968, 424], [786, 424], [612, 418], [484, 406],
    [426, 376], [422, 286], [424, 184],
  ];
  const outerWoodRing = scallopRing(outerWoodPts, { amp: 7.5, step: 22, seed: 101 });
  // Seamless inner canopy highlight ring nested uniformly inside the 360° outer forest edge (zero sharp strip ends!)
  const innerWoodPts = [
    [466, 114], [556, 102], [712, 98], [874, 96], [1038, 98], [1188, 106], [1268, 132],
    [1318, 182], [1324, 252], [1318, 326], [1278, 368], [1188, 382],
    [1044, 388], [874, 392], [704, 390], [562, 382], [468, 364],
    [454, 304], [452, 224], [456, 152],
  ];
  const innerWoodRing = scallopRing(innerWoodPts, { amp: 5.5, step: 22, seed: 109 });
  // Soft seaward live-oak botanical mask along the lower southern skirt (used for oak-crown tuft scattering)
  const southOakMask = [
    [440, 364], [1320, 364], [1310, 424], [440, 424],
  ];
  // Label clearance boxes so copperplate tree tufts never clutter behind woodland titles
  const woodAvoid = [
    [774, 78, 974, 108],     // The Stockade Woods
    [438, 214, 566, 290],    // Wood Under the Union Jack
    [1184, 206, 1334, 270],  // Trees Outside the Stockade
    [664, 388, 824, 418],    // The Strip of Wood
    [578, 114, 1168, 368],   // Palisade clearing interior
  ];
  parts.push(
    shape(outerWoodRing, "masonry", ACC.firMd, null),
    facet(innerWoodRing, ACC.firLt, false),
    // Copperplate fir star tufts across northern/western/eastern landward woods + scalloped live-oak rings seaward!
    woodTufts(outerWoodRing, { seed: 131, firs: true, count: 68, avoid: [...woodAvoid, [430, 360, 1330, 430]] }),
    woodTufts(outerWoodRing, { seed: 139, firs: false, count: 34, avoid: [...woodAvoid, [410, 50, 1370, 360]] }),
  );
  void southOakMask;

  // 3. Cleared sandy knoll enclosure (organic scalloped inner wood-edge just outside the six-foot pine palisade!)
  const PAL_X0 = 594, PAL_X1 = 1154, PAL_Y0 = 124, PAL_Y1 = 358;
  const clearPts = [
    [PAL_X0 - 12, PAL_Y0 - 6], [740, PAL_Y0 - 8], [874, PAL_Y0 - 7], [1014, PAL_Y0 - 8], [PAL_X1 + 12, PAL_Y0 - 6],
    [PAL_X1 + 10, 200], [PAL_X1 + 12, 286], [PAL_X1 + 10, PAL_Y1 + 6],
    [1014, PAL_Y1 + 8], [874, PAL_Y1 + 7], [734, PAL_Y1 + 8], [PAL_X0 - 12, PAL_Y1 + 6],
    [PAL_X0 - 10, 286], [PAL_X0 - 12, 200],
  ];
  const palPoly = chamferRect(PAL_X0, PAL_Y0, PAL_X1 - PAL_X0, PAL_Y1 - PAL_Y0, 18);
  parts.push(
    shape(scallopRing(clearPts, { amp: 3.2, step: 22, seed: 149 }), "cutaway", null, null),
  );

  // Concentric smooth topographic knoll contours climbing from palisade to Block House summit
  const contours = [
    smooth([[624, 152], [750, 138], [874, 136], [1002, 138], [1124, 154], [1136, 240], [1120, 330], [998, 344], [874, 346], [748, 344], [626, 328], [612, 240]], 12, true),
    smooth([[664, 174], [774, 158], [874, 156], [976, 158], [1084, 176], [1096, 240], [1080, 308], [974, 326], [874, 328], [772, 326], [666, 306], [652, 240]], 12, true),
    smooth([[708, 186], [798, 172], [874, 170], [952, 172], [1040, 188], [1048, 240], [1036, 294], [950, 312], [874, 314], [798, 312], [712, 294], [700, 240]], 10, true),
  ];
  for (const c of contours) parts.push(line([...c, c[0]], 0.75, "guide"));

  // Green moss & fern spring streamlet running south-southeast from the iron-kettle spring down the sandy knoll
  const runnelPts = smooth([[874, 314], [886, 326], [906, 338], [928, 354]], 6);
  const mossBand = [
    [864, 316], [884, 314], [902, 326], [922, 338], [940, 354],
    [918, 356], [898, 344], [876, 332], [862, 322],
  ];
  parts.push(
    facet(smooth(mossBand, 6, true), ACC.moss, false),
    line(runnelPts, 1.8, "canal"),
  );

  // Scattered varied felled pine stumps across the cleared knoll (strictly clear of all resting labels!)
  const stumpRnd = dice(1783);
  const stumpCoords = [
    [624, 180], [664, 198], [634, 286], [696, 286], [724, 304], [748, 336],
    [796, 344], [618, 226], [642, 342], [752, 144], [992, 146],
    [1044, 152], [1106, 178], [1082, 196], [1120, 284], [1052, 292], [964, 342],
    [1094, 342], [1126, 226], [694, 178], [1048, 184], [762, 314], [952, 344],
  ];
  const stumpSegs = [];
  for (const [sx, sy] of stumpCoords) {
    const r = stumpRnd(2.8, 4.3);
    parts.push(shape(ring(sx, sy, r, r * 0.9, 8), "masonry", ACC.pineLt, null));
    const a0 = stumpRnd(0, Math.PI * 2);
    stumpSegs.push(
      [[sx + Math.cos(a0) * r, sy + Math.sin(a0) * r], [sx + Math.cos(a0) * (r + 2.5), sy + Math.sin(a0) * (r + 2.5)]],
      [[sx + Math.cos(a0 + 2.2) * r, sy + Math.sin(a0 + 2.2) * r], [sx + Math.cos(a0 + 2.2) * (r + 2.2), sy + Math.sin(a0 + 2.2) * (r + 2.2)]],
    );
  }
  parts.push(strokes(stumpSegs, 0.55));

  // 4. Continuous Six-Foot Gate-Less Pine Palisade (individual upright stakes all around — ZERO openings!)
  parts.push(
    pen([...palPoly, palPoly[0]], 1.2, { press: [1, 1], curved: false }),
    // Crisp leader tick linking "The Stockade" title directly up to the northern palisade fence
    pen([[672, 142], [672, 126]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(672, 126, 2.0, 2.0, 8), "metal", ACC.brass, null),
  );
  const stakeCircles = [];
  for (let i = 0; i < palPoly.length; i++) {
    const [ax, ay] = palPoly[i];
    const [bx, by] = palPoly[(i + 1) % palPoly.length];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(2, Math.round(len / 9.5));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const sx = ax + (bx - ax) * t;
      const sy = ay + (by - ay) * t;
      stakeCircles.push(ring(sx, sy, 2.3, 2.3, 6));
    }
  }
  parts.push(facet(joined(stakeCircles), ACC.pineDk, false));

  // 5. THE BLOCK HOUSE IN PLAN VIEW (x=746..1002, y=186..292 — exact 5 N, 2 E, 2 W, 2 S loopholes!)
  const BX0 = 746, BX1 = 1002, BY0 = 186, BY1 = 292, WT = 12;
  // Projecting saddle-notched pine log ends at all 4 corners
  const notches = [
    box(BX0 - 8, BY0 + 2, 8, 8), box(BX0 + 2, BY0 - 8, 8, 8),
    box(BX1, BY0 + 2, 8, 8), box(BX1 - 10, BY0 - 8, 8, 8),
    box(BX0 - 8, BY1 - 10, 8, 8), box(BX0 + 2, BY1, 8, 8),
    box(BX1, BY1 - 10, 8, 8), box(BX1 - 10, BY1, 8, 8),
  ];
  parts.push(
    facet(joined(notches), ACC.pineDk, false),
    // Outer pine-log wall shell + crisp interior floor
    shape(box(BX0, BY0, BX1 - BX0, BY1 - BY0), "masonry", ACC.pineDk, "horizontal"),
    shape(box(BX0 + WT, BY0 + WT, BX1 - BX0 - 2 * WT, BY1 - BY0 - 2 * WT), "interior", null, null),
  );
  // Subtle pine-log plank lines across interior floor
  const floorSegs = [];
  for (let fy = BY0 + WT + 10; fy < BY1 - WT; fy += 10) {
    floorSegs.push([[BX0 + WT + 1, fy], [BX1 - WT - 1, fy]]);
  }
  parts.push(strokes(floorSegs, 0.35));

  // EXACT 11 SPLAYED LOOPHOLE EMBRASURES (crisp white splayed firing slits + clean straight architectural ticks!)
  const northLoops = [784, 829, 874, 919, 964];
  const westLoops = [222, 258];
  const eastLoops = [222, 258];
  const southLoops = [796, 952];

  for (const lx of northLoops) {
    parts.push(
      shape([[lx - 5.5, BY0 - 0.5], [lx + 5.5, BY0 - 0.5], [lx + 2.6, BY0 + WT + 0.5], [lx - 2.6, BY0 + WT + 0.5]], "cutaway", null, null),
      pen([[lx, BY0 - 2], [lx, BY0 - 8]], 0.6, { press: [0.85, 0.85], curved: false }),
    );
  }
  for (const ly of westLoops) {
    parts.push(
      shape([[BX0 - 0.5, ly - 5.5], [BX0 + WT + 0.5, ly - 2.6], [BX0 + WT + 0.5, ly + 2.6], [BX0 - 0.5, ly + 5.5]], "cutaway", null, null),
      pen([[BX0 - 2, ly], [BX0 - 9, ly]], 0.6, { press: [0.85, 0.85], curved: false }),
    );
  }
  for (const ly of eastLoops) {
    parts.push(
      shape([[BX1 + 0.5, ly - 5.5], [BX1 - WT - 0.5, ly - 2.6], [BX1 - WT - 0.5, ly + 2.6], [BX1 + 0.5, ly + 5.5]], "cutaway", null, null),
      pen([[BX1 + 2, ly], [BX1 + 9, ly]], 0.6, { press: [0.85, 0.85], curved: false }),
    );
  }
  for (const lx of southLoops) {
    parts.push(
      shape([[lx - 2.6, BY1 - WT - 0.5], [lx + 2.6, BY1 - WT - 0.5], [lx + 5.5, BY1 + 0.5], [lx - 5.5, BY1 + 0.5]], "cutaway", null, null),
      pen([[lx, BY1 + 2], [lx, BY1 + 8]], 0.6, { press: [0.85, 0.85], curved: false }),
    );
  }

  // Central South Doorway + Sheltered Porch + Sunken Iron-Kettle Spring
  parts.push(
    shape(box(856, BY1 - WT - 1, 36, WT + 2), "cutaway", null, null),
    shape(box(840, BY1, 68, 28), "interior", null, null),
    pen([[840, BY1], [840, BY1 + 28], [908, BY1 + 28], [908, BY1]], 1.0, { press: [1, 1], curved: false }),
    facet(joined([box(840, BY1 + 23, 5, 5), box(903, BY1 + 23, 5, 5), box(840, BY1 + 1, 5, 5), box(903, BY1 + 1, 5, 5)]), ACC.pineDk, false),
    // Sunken Iron-Kettle Spring directly under the porch!
    shape(ring(874, 306, 10.5, 10.5, 16), "metal", ACC.iron, null),
    shape(ring(874, 306, 7.2, 7.2, 14), "water", ACC.water, null),
    // Clean leader from "South porch & spring" straight onto the porch & kettle spring edge
    pen([[968, 326], [890, 310]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(890, 310, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // Four Firewood Musket Tables ("one about the middle of each side") + SE Corner Hearth + Smoke Hole + Flagstaff
  // Exact orthographic match to North–South Section A–A (x=874 looking East):
  //   - North table (852..896) projects against North cut wall (x=492..542 in Section)
  //   - East table (976..988, y=224..256) projects centered on East back wall (x=616..698 in Section)
  //   - SE Corner Stone Hearth & Iron Fire-Basket (954..988, y=262..278) projects at South end (x=766..816 in Section)
  //   - West table (762..772) & South table west of doorway (804..848) sit in west half behind cut plane A–A
  parts.push(
    shape(box(852, 202, 44, 10), "masonry", ACC.pineLt, null),
    shape(box(762, 224, 10, 32), "masonry", ACC.pineLt, null),
    shape(box(976, 224, 10, 32), "masonry", ACC.pineLt, null),
    shape(box(804, 266, 42, 10), "masonry", ACC.pineLt, null),
    shape(box(954, 262, 34, 15), "masonry", null, "cross"),
    shape(ring(971, 269, 4.5, 4.5, 10), "metal", ACC.iron, null),
    line([[861, 227], [887, 227], [887, 253], [861, 253], [861, 227]], 1.0, "guide"),
    shape(ring(1004, 294, 4.6, 4.6, 10), "masonry", ACC.pineDk, null),
    shape(ring(1004, 294, 2.0, 2.0, 8), "metal", ACC.brass, null),
  );

  // 6. North–South Section Cut Line A—A (bold engraved architectural section arrows linking Plan to Cross-Section!)
  parts.push(
    line([[874, 108], [874, 154]], 1.25, "guide"),
    line([[874, 330], [874, 382]], 1.25, "guide"),
    pen([[862, 112], [874, 112]], 1.35, { press: [1, 1], curved: false }),
    facet([[874, 106], [890, 112], [874, 118]], ACC.pineDk, false),
    pen([[862, 378], [874, 378]], 1.35, { press: [1, 1], curved: false }),
    facet([[874, 372], [890, 378], [874, 384]], ACC.pineDk, false),
  );

  // 7. North-Up Compass Rose (top right of Plan panel)
  parts.push(drawCompassRose(1316, 92, 26));

  return group(parts);
}

// ── Register 2: Full-Width North–South Architectural Cross-Section A–A (x=14..1386, y=492..946) ──

function drawCrossSection() {
  const parts = [];

  // Clean horizontal register divider rule separating Plan (top) from Cross-Section (bottom)
  parts.push(
    pen([[14, 488], [1386, 488]], 1.4, { press: [1, 1], curved: false }),
    pen([[14, 492], [1386, 492]], 0.65, { press: [0.85, 0.85], curved: false }),
  );

  // Continuous organic sandy knoll skyline from far left (x=14, North) to far right (x=1386, South)
  const knollSky = smooth([
    [14, 842], [120, 834], [240, 826], [270, 824], [344, 804], [420, 784],
    [470, 778], [660, 776], [852, 778], [936, 784], [1020, 804], [1096, 824],
    [1176, 836], [1248, 848], [1302, 858], [1386, 864],
  ], 16);

  // Deep subterranean knoll bed following hill contour cleanly to inner neatline (x=14..1386, y=946)
  const deepBed = smooth([
    [14, 868], [140, 860], [280, 852], [440, 826], [660, 822], [876, 826],
    [1040, 846], [1184, 864], [1386, 882],
  ], 18);

  // 1. Subterranean sandy knoll cross-section + tidal cove shore water (far right)
  const seaPoly = [
    ...smooth([[1264, 852], [1308, 852], [1352, 851], [1386, 851]], 8),
    [1386, 874], [1338, 868], [1292, 860], [1264, 852],
  ];
  parts.push(
    // Tidal cove water resting naturally on the sloping beach (not a rectangle!)
    shape(seaPoly, "water", ACC.water, "wave"),
    // Upper drift-sand & topsoil stratum
    shape([...knollSky, [1386, 946], [14, 946]], "masonry", null, "diagonal"),
    // Deeper compacted sandy subsoil stratum (style-native foundation, tint: null so sub-ground labels pop!)
    shape([...deepBed, [1386, 946], [14, 946]], "foundation", null, "horizontal"),
    pen(knollSky, 1.4, { press: [1, 1], curved: false }),
  );

  // Subterranean spring aquifer vein rising cleanly up through the knoll into the sunken iron kettle!
  const aquiferVein = smooth([
    [822, 946], [848, 916], [872, 884], [886, 848], [890, 806],
  ], 8);
  const aquiferBand = [
    [814, 946], [842, 914], [866, 882], [880, 846], [884, 806],
    [896, 806], [894, 848], [880, 886], [856, 918], [834, 946],
  ];
  parts.push(
    shape(aquiferBand, "water", ACC.water, null),
    line(aquiferVein, 1.4, "canal"),
  );

  // 2. NORTHERN TALL FIR WOODS (Left, x=14..236 — copperplate feathered-bough conifers!)
  parts.push(
    elevTieredFirs(
      [
        [44, 840, 48, 178],
        [98, 836, 54, 198],
        [154, 832, 52, 188],
        [204, 829, 44, 158],
      ],
      211,
      ACC.firDk,
    ),
    elevTieredFirs(
      [
        [72, 838, 46, 152],
        [128, 834, 50, 166],
        [182, 830, 46, 146],
        [224, 827, 36, 118],
      ],
      223,
      ACC.firMd,
    ),
  );

  // 3. SIX-FOOT GATE-LESS PINE PALISADES (North at x=264, South at x=1094 — exact 60u = 6 ft height!)
  const drawElevPalisade = (px, groundY) => {
    const topY = groundY - 60; // exact 6-foot height at 10u/ft!
    const p = [
      // Faint buried underground footing below sand line
      line([[px - 5, groundY], [px - 5, groundY + 16], [px + 17, groundY + 16], [px + 17, groundY]], 0.75, "guide"),
      // Three stout sharpened vertical pine stakes with narrow daylight chinks
      shape([[px - 5, groundY + 4], [px - 5, topY + 7], [px - 1.5, topY], [px + 2, topY + 7], [px + 2, groundY + 4]], "masonry", ACC.pineDk, null),
      shape([[px + 3, groundY + 4], [px + 3, topY + 9], [px + 6.5, topY + 2], [px + 10, topY + 9], [px + 10, groundY + 4]], "masonry", ACC.pine, null),
      shape([[px + 11, groundY + 4], [px + 11, topY + 8], [px + 14.5, topY + 1], [px + 18, topY + 8], [px + 18, groundY + 4]], "masonry", ACC.pineDk, null),
      // Double horizontal timber binder rails
      shape(box(px - 7, topY + 16, 27, 4.5), "masonry", ACC.pineDk, null),
      shape(box(px - 7, topY + 42, 27, 4.5), "masonry", ACC.pineDk, null),
    ];
    return group(p);
  };
  parts.push(
    drawElevPalisade(264, 824),
    drawElevPalisade(1094, 824),
  );

  // Crisp 6-ft architectural height dimension brace right beside the North Palisade (x=248)
  parts.push(
    strokes([
      [[246, 764], [256, 764]],
      [[246, 824], [256, 824]],
      [[251, 764], [251, 824]],
      [[248, 769], [251, 764]], [[254, 769], [251, 764]],
      [[248, 819], [251, 824]], [[254, 819], [251, 824]],
    ], 0.85),
    // Crisp leader from "Six-foot paling" label down to North Palisade top
    pen([[332, 682], [272, 762]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(272, 762, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // 4. Stump-strewn sandy knoll slopes (varied axe-felled pine stumps with flared roots & bark lines)
  const elevStumps = [
    [312, 814, 15, 13], [362, 800, 17, 15], [414, 786, 14, 12],
    [966, 791, 15, 12], [1018, 803, 16, 14], [1062, 815, 13, 11],
  ];
  for (const [sx, sy, sw, sh] of elevStumps) {
    parts.push(
      shape([
        [sx - sw * 0.78, sy + 2], [sx - sw * 0.45, sy - 2], [sx - sw * 0.4, sy - sh],
        [sx + sw * 0.08, sy - sh + 2.2], [sx + sw * 0.42, sy - sh - 1.2],
        [sx + sw * 0.46, sy - 2], [sx + sw * 0.78, sy + 2],
      ], "masonry", ACC.pine, null),
      strokes([
        [[sx - sw * 0.16, sy - sh + 2], [sx - sw * 0.2, sy + 1]],
        [[sx + sw * 0.16, sy - sh + 2], [sx + sw * 0.2, sy + 1]],
      ], 0.5),
    );
  }

  // Green moss & ferns along south slope streamlet from iron kettle down toward south palisade
  parts.push(
    facet(smooth([[914, 784], [954, 789], [1002, 800], [1052, 814], [1086, 823], [1048, 818], [996, 805], [948, 794], [912, 789]], 8, true), ACC.moss, false),
    line(smooth([[914, 785], [964, 794], [1024, 808], [1084, 822]], 8), 1.5, "canal"),
  );

  // 5. CENTERPIECE: CUTAWAY PINE-LOG BLOCK HOUSE (x=468..846, South Porch x=846..934)
  const HX0 = 468, HX1 = 846, WALL = 20;
  const SAND_Y = 778, FLOOR_BOT = 764, FLOOR_TOP = 754, EAVES_Y = 668, RIDGE_Y = 600;
  const MID_X = (HX0 + HX1) / 2; // 657

  // Under-floor air & drift-sand cavity (Stevenson: floor stood 1 to 1.5 ft above the sand!)
  parts.push(
    shape(box(HX0 + 8, FLOOR_BOT, HX1 - HX0 - 16, SAND_Y - FLOOR_BOT), "cutaway", null, null),
    // Transverse round pine sleeper beams supporting the raised floor above the soft sand
    ...([496, 560, 624, 688, 752, 816].map((bx) =>
      shape(ring(bx, FLOOR_BOT + 6, 6.2, 6.2, 10), "masonry", ACC.pineDk, null),
    )),
    // Raised unsquared pine-trunk floor deck (y=754..764)
    shape(box(HX0, FLOOR_TOP, HX1 - HX0, FLOOR_BOT - FLOOR_TOP), "masonry", ACC.pine, "horizontal"),
    line([[HX0, FLOOR_TOP], [HX1, FLOOR_TOP]], 1.8, "deck"),
  );

  // Enclosing Block House masonry shell behind interior room (architectural frame & clean building bounds!)
  parts.push(
    shape(box(HX0, EAVES_Y, HX1 - HX0, FLOOR_TOP - EAVES_Y), "masonry", ACC.pine, null),
    shape(box(HX0 + WALL, EAVES_Y, HX1 - HX0 - 2 * WALL, FLOOR_TOP - EAVES_Y), "interior", null, null),
  );
  // Delicate horizontal pine trunk courses on interior back wall (breaking cleanly around "THE BLOCK HOUSE" title!)
  const wallCourses = [];
  for (let wy = EAVES_Y + 10; wy < FLOOR_TOP; wy += 10.5) {
    if (wy > 674 && wy < 696) {
      wallCourses.push([[HX0 + WALL + 1, wy], [556, wy]], [[758, wy], [HX1 - WALL - 1, wy]]);
    } else {
      wallCourses.push([[HX0 + WALL + 1, wy], [HX1 - WALL - 1, wy]]);
    }
  }
  parts.push(strokes(wallCourses, 0.42));

  // Two flanking loopholes visible in elevation on the back (short east/west) wall!
  for (const lx of [572, 742]) {
    parts.push(
      shape(box(lx - 11, 704, 22, 11), "masonry", ACC.pineDk, null),
      shape(box(lx - 8, 706.5, 16, 6), "cutaway", null, null),
    );
  }

  // Cut North Wall (left, x=468..488): stacked circular unsquared pine log ends + splayed North Loophole!
  parts.push(shape(box(HX0, EAVES_Y, WALL, FLOOR_TOP - EAVES_Y), "masonry", ACC.pine, null));
  for (let ly = EAVES_Y + 6; ly < FLOOR_TOP - 2; ly += 10.5) {
    if (ly > 700 && ly < 718) continue; // open splayed North Loophole gap!
    parts.push(shape(ring(HX0 + WALL * 0.5, ly, 8.6, 5.1, 10), "masonry", ACC.pineLt, null));
  }
  // Flared North Loophole cutout through the north pine logs
  parts.push(
    shape([[HX0 - 1, 700], [HX0 + WALL + 1, 704], [HX0 + WALL + 1, 714], [HX0 - 1, 718]], "cutaway", null, null),
    pen([[HX0, 700], [HX0 + WALL, 704]], 0.9, { press: [0.9, 0.9], curved: false }),
    pen([[HX0, 718], [HX0 + WALL, 714]], 0.9, { press: [0.9, 0.9], curved: false }),
  );

  // Cut South Wall (right, x=826..846): upper header logs above open South Doorway (y=684..754)!
  parts.push(
    shape(box(HX1 - WALL, EAVES_Y, WALL, 20), "masonry", ACC.pine, null),
    shape(ring(HX1 - WALL * 0.5, EAVES_Y + 6, 8.6, 5.1, 10), "masonry", ACC.pineLt, null),
    shape(ring(HX1 - WALL * 0.5, EAVES_Y + 15, 8.6, 5.1, 10), "masonry", ACC.pineLt, null),
    // Open South Doorway frame & threshold step
    shape(box(HX1 - WALL, EAVES_Y + 20, WALL, FLOOR_TOP - (EAVES_Y + 20)), "cutaway", null, null),
    pen([[HX1 - WALL, EAVES_Y + 20], [HX1 - WALL, FLOOR_TOP]], 1.2, { press: [1, 1], curved: false }),
    pen([[HX1, EAVES_Y + 20], [HX1, FLOOR_TOP]], 1.2, { press: [1, 1], curved: false }),
  );

  // Pitched Pine-Log Roof with Open Square Roof Smoke Hole at center ridge!
  // Left roof slope (x=450..632) & Right roof slope (x=682..864), leaving OPEN SMOKE HOLE (x=632..682)!
  parts.push(
    // Cutaway triangular gable attic interior behind roof slopes
    shape([[HX0 + WALL, EAVES_Y], [MID_X, RIDGE_Y + 10], [HX1 - WALL, EAVES_Y]], "interior", null, null),
    // Left pitched pine-log roof slope
    shape([[448, EAVES_Y + 4], [632, RIDGE_Y + 6], [632, RIDGE_Y + 20], [456, EAVES_Y + 14]], "roof", ACC.pineDk, "diagonal"),
    // Right pitched pine-log roof slope
    shape([[682, RIDGE_Y + 6], [866, EAVES_Y + 4], [858, EAVES_Y + 14], [682, RIDGE_Y + 20]], "roof", ACC.pineDk, "diagonal"),
    // Trimmed smoke-hole curb beams framing the open square chimney hole (x=632..682)
    shape(box(628, RIDGE_Y + 2, 7, 19), "masonry", ACC.pine, null),
    shape(box(679, RIDGE_Y + 2, 7, 19), "masonry", ACC.pine, null),
    // Subtle tie-beam & eaves collar
    line([[HX0, EAVES_Y], [HX1, EAVES_Y]], 1.8, "deck"),
    // Crisp leader from "Roof smoke hole" down to opening
    pen([[657, 574], [657, 606]], 0.8, { press: [0.85, 0.85], curved: false }),
    shape(ring(657, 606, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // Interior Text-Fixed Furnishings (100% orthographically matched to Plan East half looking East from A–A!):
  //   - Left (North wall, x=492..540): North firewood musket table cut cleanly beside North loophole wall
  //   - Center (East back wall, x=616..698): East firewood musket table centered between the 2 East wall loopholes
  //   - Right (SE corner, x=766..814): SE corner stone hearth slab & unlit wrought-iron fire-basket
  parts.push(
    // North firewood musket table beside the North cut wall
    shape(box(492, FLOOR_TOP - 20, 48, 20), "masonry", ACC.pineLt, null),
    strokes([
      [[492, FLOOR_TOP - 14], [540, FLOOR_TOP - 14]],
      [[492, FLOOR_TOP - 7], [540, FLOOR_TOP - 7]],
      [[508, FLOOR_TOP - 20], [508, FLOOR_TOP - 14]], [[524, FLOOR_TOP - 14], [524, FLOOR_TOP - 7]],
    ], 0.65),
    // Central East-wall stacked firewood musket table (centered cleanly between East loopholes x=572 & x=742!)
    shape(box(616, FLOOR_TOP - 22, 82, 22), "masonry", ACC.pineLt, null),
    strokes([
      [[616, FLOOR_TOP - 16], [698, FLOOR_TOP - 16]],
      [[616, FLOOR_TOP - 11], [698, FLOOR_TOP - 11]],
      [[616, FLOOR_TOP - 6], [698, FLOOR_TOP - 6]],
      [[634, FLOOR_TOP - 22], [634, FLOOR_TOP - 16]], [[662, FLOOR_TOP - 22], [662, FLOOR_TOP - 16]], [[680, FLOOR_TOP - 22], [680, FLOOR_TOP - 16]],
      [[646, FLOOR_TOP - 16], [646, FLOOR_TOP - 11]], [[674, FLOOR_TOP - 16], [674, FLOOR_TOP - 11]],
      [[632, FLOOR_TOP - 11], [632, FLOOR_TOP - 6]], [[658, FLOOR_TOP - 11], [658, FLOOR_TOP - 6]],
    ], 0.7),
    // SE corner stone hearth slab & unlit wrought-iron fire-basket (exact match to Plan SE corner [954, 262]!)
    shape(box(764, FLOOR_TOP - 6, 48, 6), "masonry", null, "cross"),
    shape([[776, FLOOR_TOP - 6], [772, FLOOR_TOP - 22], [802, FLOOR_TOP - 22], [798, FLOOR_TOP - 6]], "metal", ACC.iron, null),
    strokes([[[779, FLOOR_TOP - 22], [781, FLOOR_TOP - 6]], [[787, FLOOR_TOP - 22], [787, FLOOR_TOP - 6]], [[795, FLOOR_TOP - 22], [793, FLOOR_TOP - 6]]], 0.7),
    // Vertical leader from "Raised pine floor & tables" up to raised floor & sleeper beam
    pen([[657, 882], [657, 766]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(657, 766, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // Covered South Timber Porch (x=846..934) + Cutaway Sunken Iron-Kettle Spring!
  parts.push(
    // Sloped pine-pole porch roof & stout outer timber post
    shape([[844, EAVES_Y + 6], [938, EAVES_Y + 26], [936, EAVES_Y + 34], [844, EAVES_Y + 15]], "roof", ACC.pineDk, "diagonal"),
    shape(box(922, EAVES_Y + 30, 8, 86), "masonry", ACC.pine, null),
    // Porch threshold step down to sandy ground
    shape(box(846, FLOOR_TOP + 6, 16, 18), "masonry", ACC.pine, null),
    // CUTAWAY SUNKEN IRON-KETTLE SPRING ("great ship's kettle of iron, with the bottom knocked out, sunk to her bearings")!
    // Rounded cast-iron ship's cauldron walls with knocked-out bottom opening onto the rising aquifer vein!
    shape(smooth([[870, 773], [876, 773], [878, 792], [883, 806], [876, 808], [869, 794], [868, 780]], 4, true), "metal", ACC.iron, null),
    shape(smooth([[910, 773], [916, 773], [918, 780], [917, 794], [910, 808], [903, 806], [908, 792]], 4, true), "metal", ACC.iron, null),
    // Rolled iron rim lips & cauldron lugs at top of kettle
    shape(box(866, 771, 12, 4), "metal", ACC.iron, null),
    shape(box(908, 771, 12, 4), "metal", ACC.iron, null),
    // Clear spring water filling the iron kettle basin + bubbling sand grains at spring throat
    shape([[876, 780], [910, 780], [907, 806], [879, 806]], "water", ACC.water, "wave"),
    facet(joined([ring(888, 799, 1.3, 1.3, 6), ring(894, 795, 1.2, 1.2, 6), ring(898, 801, 1.3, 1.3, 6)]), ACC.pineLt, false),
    // Leader lines to South Porch and Iron-Kettle Spring
    pen([[996, 652], [928, 692]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(928, 692, 2.2, 2.2, 8), "metal", ACC.brass, null),
    pen([[920, 882], [894, 806]], 0.8, { press: [0.85, 0.85], curved: false }),
    shape(ring(894, 806, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // Corner Fir Flagstaff (stepped at SE crossed corner logs x=852, rising high to y=514!) + 18th-c. British Union Jack
  parts.push(
    shape([[848, EAVES_Y + 8], [850, 514], [854, 514], [856, EAVES_Y + 8]], "masonry", ACC.pineDk, null),
    shape(ring(852, 514, 3.0, 3.0, 8), "metal", ACC.brass, null),
    // Crisp engraved 1707 British King's Colours (Union Jack with white St. Andrew saltire & fimbriated St. George cross!)
    (() => {
      const flag = smooth([[854, 519], [872, 516], [892, 521], [908, 518], [908, 548], [892, 551], [872, 546], [854, 549]], 6, true);
      return group(
        shape(flag, "masonry", ACC.flagBlue, null),
        // White diagonal St. Andrew saltire & white fimbriation under the St. George cross
        pen([[856, 521], [906, 546]], 3.0, { tint: "#f7f0dc", press: [1, 1], curved: false }),
        pen([[856, 547], [906, 520]], 3.0, { tint: "#f7f0dc", press: [1, 1], curved: false }),
        pen([[855, 534], [907, 533]], 7.2, { tint: "#f7f0dc", press: [1, 1], curved: false }),
        pen([[881, 519], [881, 548]], 7.2, { tint: "#f7f0dc", press: [1, 1], curved: false }),
        // Crimson St. George cross
        pen([[855, 534], [907, 533]], 4.0, { tint: ACC.flagRed, press: [1, 1], curved: false }),
        pen([[881, 519], [881, 548]], 4.0, { tint: ACC.flagRed, press: [1, 1], curved: false }),
      );
    })(),
    // Leader from "Fir flagstaff" to pole/flag margin
    pen([[976, 540], [916, 540]], 0.75, { press: [0.85, 0.85], curved: false }),
    shape(ring(916, 540, 2.2, 2.2, 8), "metal", ACC.brass, null),
  );

  // 6. SOUTHERN SEAWARD LIVE-OAK STRIP OF WOOD (Right, x=1118..1258 — low-spreading gnarled evergreen oaks!)
  parts.push(
    elevLiveOakMass([
      [1140, 830, 62, 76, ACC.oakDk],
      [1184, 838, 70, 84, ACC.oakMd],
      [1230, 846, 58, 66, ACC.oakDk],
    ], 313),
  );

  return group(parts);
}

function buildStockadeScene() {
  return group(
    drawTitleAndKey(),
    drawFortifiedPlan(),
    drawCrossSection(),
  );
}

// ── Spatial Place Anchors (all 9 scoped places cleanly seated in the North-Up Plan) ──
// Positioned so compass.py verifies 0 contradictions (stockade <-> trees adjacent gap < 40% span).

const PLACE_SPEC = {
  "block-house": { at: [874, 240], major: true },
  "knoll": { at: [804, 326] },
  "stockade": { at: [920, 358], major: true },
  "stockade-woods": { at: [874, 108], major: true },
  "strip-of-wood": { at: [874, 396] },
  "trees": { at: [1166, 304] },
  "stockade-tidal-shore": { at: [1128, 446] },
  "beach-near-the-stockade": { at: [604, 446], detail: true },
  "wood-under-the-union-jack": { at: [488, 266], detail: true },
};

// Architecturally & compass-faithful passages across the North-Up Fortified Knoll Plan:
//   - EVERY entry/exit to The Block House threads through the open South Doorway flanks
//     ([862, 288] -> [852, 306] west OR [886, 288] -> [898, 308] east) — NEVER trampling the
//     sunken iron-kettle spring pool at [874, 306]!
//   - Eastern paling climbs hit the EAST palisade (x=1154); northern departures and storm
//     breaches cross the NORTH palisade (y=124); shoreward approaches hit the SOUTH paling (y=358).
const WAYS = [
  // Default undirected architectural passages (every doorway leg skirts AROUND the kettle spring!)
  { from: "block-house", to: "stockade", via: [[862, 288], [852, 306], [866, 336]] },
  { from: "block-house", to: "knoll", via: [[862, 288], [850, 306], [834, 322]] },
  { from: "knoll", to: "stockade", via: [[858, 344]] },
  { from: "stockade", to: "strip-of-wood", via: [[898, 378]] },
  { from: "strip-of-wood", to: "stockade-tidal-shore", via: [[986, 412], [1062, 434]] },
  { from: "stockade", to: "stockade-tidal-shore", via: [[988, 378], [1064, 416]] },
  { from: "stockade", to: "trees", via: [[1036, 356], [1154, 336]] },
  // East palisade crossings (hit x=1154 east paling & skirt kettle via east porch flank [898, 308]!)
  { from: "block-house", to: "trees", via: [[886, 288], [898, 308], [992, 318], [1114, 312], [1154, 306]] },
  // North palisade crossings (cross y=124 north paling, NEVER detouring via south fence!)
  { from: "block-house", to: "stockade-woods", via: [[886, 288], [902, 312], [1028, 294], [1038, 186], [962, 134], [896, 122]] },
  { from: "knoll", to: "stockade-woods", via: [[706, 290], [696, 210], [744, 144], [834, 122]] },
  // Outer-wood perimeter arcs between southern/eastern/northern approaches
  { from: "stockade", to: "stockade-woods", via: [[692, 368], [578, 318], [576, 170], [684, 110]] },
  { from: "strip-of-wood", to: "stockade-woods", via: [[640, 386], [568, 246], [620, 118], [760, 108]] },
  { from: "stockade-tidal-shore", to: "trees", via: [[1162, 398], [1174, 348]] },
  { from: "trees", to: "stockade-woods", via: [[1174, 186], [1124, 110], [996, 106]] },
  { from: "stockade-tidal-shore", to: "block-house", via: [[1024, 412], [946, 368], [900, 314], [886, 288]] },
  { from: "strip-of-wood", to: "block-house", via: [[868, 376], [852, 336], [852, 306], [862, 288]] },

  // Directed route-specific legs matching exact compass approaches in Treasure Island:
  // Jim Hawkins: skirts outside eastern woods from northern firs to shoreward south paling (Ch. XIX)
  { from: "stockade-woods", to: "stockade", directed: true, itinerary_ids: ["treasure-island/jim-hawkins"], via: [[1052, 108], [1168, 166], [1170, 292], [1126, 368], [1024, 366]] },
  // Jim Hawkins: south-door cutlass sortie sweeping east round the Block House corner (Ch. XXI)
  { from: "block-house", to: "stockade", directed: true, itinerary_ids: ["treasure-island/jim-hawkins"], via: [[886, 288], [902, 310], [984, 324], [1006, 342]] },
  // Jim Hawkins: sprints back under cover skirting east of the kettle (Ch. XXI)
  { from: "stockade", to: "block-house", directed: true, itinerary_ids: ["treasure-island/jim-hawkins"], via: [[912, 336], [896, 312], [886, 288]] },
  // Jim Hawkins: sneaks back at night over the shadowed east paling into Silver's dark ambush (Ch. XXVII)
  { from: "trees", to: "block-house", directed: true, itinerary_ids: ["treasure-island/jim-hawkins"], via: [[1154, 280], [1062, 288], [964, 314], [896, 308], [886, 288]] },
  // Dr. Livesey: returns at dawn from northern woods over north paling into cabin skirting west of kettle (Ch. XXX)
  { from: "stockade-woods", to: "block-house", directed: true, itinerary_ids: ["treasure-island/dr-livesey"], via: [[844, 122], [728, 154], [716, 266], [798, 326], [852, 308], [862, 288]] },
  // Job Anderson & Silver's Stormers: storm straight over NORTH palisade (y=124) onto the north loopholes & round west to door (Ch. XXI)
  { from: "stockade-woods", to: "block-house", directed: true, itinerary_ids: ["treasure-island/job-anderson"], group_ids: ["stockade-besiegers"], via: [[874, 124], [812, 148], [720, 184], [718, 274], [796, 324], [852, 308], [862, 288]] },
  // Tour 1 (Occupation, truce & the morning storm): northern breach sweeping around east corner counter-charge
  { from: "stockade-woods", to: "stockade", directed: true, tour_ids: ["stk-siege-assault"], via: [[954, 124], [1042, 182], [1038, 284], [978, 344]] },
];

// ── Curated Unbroken Solo Routes (lead protagonist routes[0] = Jim Hawkins + 11 solo actors) ──
// Every stop references real canonical visits/units from sources/treasure-island/itineraries.json
// with distinct, non-boilerplate perspective prose stored in wording.captions.

const SOLO_ROUTES = [
  {
    itinerary_id: "treasure-island/jim-hawkins",
    major: true,
    tint: "#b52822",
    stops: [
      { id: "jim-hawkins/u0020-stockade-woods", place_id: "stockade-woods", labelKey: "vl-woods-roundshot", noteKey: "v-jim-woods", refs: ["ti-u0020"] },
      { id: "jim-hawkins/u0020-stockade", place_id: "stockade", labelKey: "vl-climb-in", noteKey: "v-jim-climb", refs: ["ti-u0019", "ti-u0020"] },
      { id: "jim-hawkins/u0020-block-house", place_id: "block-house", labelKey: "vl-survey-house", noteKey: "v-jim-survey", refs: ["ti-u0020", "ti-u0021"] },
      { id: "jim-hawkins/u0022-stockade-2", place_id: "stockade", labelKey: "vl-sortie-open", noteKey: "v-jim-sortie", refs: ["ti-u0022"] },
      { id: "jim-hawkins/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-jim-cover", refs: ["ti-u0022"] },
      { id: "jim-hawkins/u0023-stockade", place_id: "trees", labelKey: "vl-slip-east", noteKey: "v-jim-slip", refs: ["ti-u0023"] },
      { id: "jim-hawkins/u0028-block-house", place_id: "block-house", labelKey: "vl-night-ambush", noteKey: "v-jim-ambush", refs: ["ti-u0028", "ti-u0029", "ti-u0030"] },
      { id: "jim-hawkins/u0031-stockade", place_id: "stockade", labelKey: "vl-parole-fence", noteKey: "v-jim-parole", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/dr-livesey",
    major: true,
    tint: "#1f5f7a",
    stops: [
      { id: "dr-livesey/u0017-stockade", place_id: "stockade", labelKey: "vl-scout-fort", noteKey: "v-liv-scout", refs: ["ti-u0017"] },
      { id: "dr-livesey/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-liv-strip", refs: ["ti-u0019"] },
      { id: "dr-livesey/u0019-block-house", place_id: "block-house", labelKey: "vl-guard-door", noteKey: "v-liv-house", refs: ["ti-u0019", "ti-u0020", "ti-u0022"] },
      { id: "dr-livesey/u0022-stockade-2", place_id: "stockade", labelKey: "vl-cutlass-charge", noteKey: "v-liv-sortie", refs: ["ti-u0022"] },
      { id: "dr-livesey/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-liv-back", refs: ["ti-u0022"] },
      { id: "dr-livesey/u0023-stockade-woods", place_id: "stockade-woods", labelKey: "vl-north-chart", noteKey: "v-liv-north", refs: ["ti-u0023"] },
      { id: "dr-livesey/u0031-block-house", place_id: "block-house", labelKey: "vl-dawn-medicine", noteKey: "v-liv-treat", refs: ["ti-u0029", "ti-u0031"] },
      { id: "dr-livesey/u0031-stockade", place_id: "stockade", labelKey: "vl-parole-call", noteKey: "v-liv-fence", refs: ["ti-u0031"] },
      { id: "dr-livesey/u0031-stockade-woods-2", place_id: "stockade-woods", labelKey: "vl-brisk-return", noteKey: "v-liv-depart", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/captain-smollett",
    major: true,
    tint: "#2b6944",
    stops: [
      { id: "captain-smollett/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-smo-strip", refs: ["ti-u0019"] },
      { id: "captain-smollett/u0019-stockade", place_id: "stockade", labelKey: "vl-volley-corner", noteKey: "v-smo-volley", refs: ["ti-u0019"] },
      { id: "captain-smollett/u0019-block-house", place_id: "block-house", labelKey: "vl-hoist-colours", noteKey: "v-smo-flag", refs: ["ti-u0019", "ti-u0021"] },
      { id: "captain-smollett/u0022-stockade", place_id: "stockade", labelKey: "vl-direct-sortie", noteKey: "v-smo-order", refs: ["ti-u0022"] },
      { id: "captain-smollett/u0022-block-house-2", place_id: "block-house", labelKey: "vl-tallies-odds", noteKey: "v-smo-log", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/long-john-silver",
    major: true,
    tint: "#8e4a18",
    stops: [
      { id: "long-john-silver/u0019-stockade-tidal-shore", place_id: "stockade-tidal-shore", labelKey: "vl-tide-salvage", noteKey: "v-sil-tide", refs: ["ti-u0019"] },
      { id: "long-john-silver/u0021-trees", place_id: "trees", labelKey: "vl-truce-trees", noteKey: "v-sil-truce", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-stockade-2", place_id: "stockade", labelKey: "vl-crutch-vault", noteKey: "v-sil-vault", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-block-house-2", place_id: "block-house", labelKey: "vl-porch-parley", noteKey: "v-sil-parley", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0021-trees-2", place_id: "trees", labelKey: "vl-stumbles-out", noteKey: "v-sil-retreat", refs: ["ti-u0021"] },
      { id: "long-john-silver/u0028-block-house", place_id: "block-house", labelKey: "vl-black-spot", noteKey: "v-sil-occupy", refs: ["ti-u0028", "ti-u0029", "ti-u0030"] },
      { id: "long-john-silver/u0031-stockade", place_id: "stockade", labelKey: "vl-slope-parole", noteKey: "v-sil-parole", refs: ["ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/abraham-gray",
    noteKey: "rt-gray",
    tint: "#446c84",
    stops: [
      { id: "abraham-gray/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-gra-strip", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0019-stockade-tidal-shore-2", place_id: "stockade-tidal-shore", labelKey: "vl-tide-scout", noteKey: "v-gra-tide", refs: ["ti-u0019"] },
      { id: "abraham-gray/u0022-block-house", place_id: "block-house", labelKey: "vl-north-ports", noteKey: "v-gra-north", refs: ["ti-u0020", "ti-u0022"] },
      { id: "abraham-gray/u0022-stockade-2", place_id: "stockade", labelKey: "vl-fells-anderson", noteKey: "v-gra-anderson", refs: ["ti-u0022"] },
      { id: "abraham-gray/u0022-block-house-3", place_id: "block-house", labelKey: "vl-return-cover", noteKey: "v-gra-back", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/squire-trelawney",
    noteKey: "rt-trelawney",
    tint: "#6a4180",
    stops: [
      { id: "squire-trelawney/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-tre-strip", refs: ["ti-u0019"] },
      { id: "squire-trelawney/u0019-block-house", place_id: "block-house", labelKey: "vl-north-ports", noteKey: "v-tre-watch", refs: ["ti-u0019", "ti-u0020"] },
      { id: "squire-trelawney/u0022-stockade", place_id: "stockade", labelKey: "vl-fire-basket", noteKey: "v-tre-fire", refs: ["ti-u0022"] },
      { id: "squire-trelawney/u0022-block-house", place_id: "block-house", labelKey: "vl-north-marksman", noteKey: "v-tre-north", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/job-anderson",
    noteKey: "rt-anderson",
    tint: "#9c2f44",
    stops: [
      { id: "job-anderson/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-sw-rush", noteKey: "v-and-strip", refs: ["ti-u0019"] },
      { id: "job-anderson/u0019-stockade-2", place_id: "stockade", labelKey: "vl-repulsed", noteKey: "v-and-repulse", refs: ["ti-u0019"] },
      { id: "job-anderson/u0022-stockade-woods", place_id: "stockade-woods", labelKey: "vl-north-rally", noteKey: "v-and-woods", refs: ["ti-u0022"] },
      { id: "job-anderson/u0022-block-house", place_id: "block-house", labelKey: "vl-mid-loophole", noteKey: "v-and-breach", refs: ["ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/george-merry",
    noteKey: "rt-merry",
    tint: "#7d5b1a",
    stops: [
      { id: "george-merry/u0029-block-house", place_id: "block-house", labelKey: "vl-dark-hold", noteKey: "v-mer-occupy", refs: ["ti-u0029"] },
      { id: "george-merry/u0030-stockade", place_id: "stockade", labelKey: "vl-slope-council", noteKey: "v-mer-council", refs: ["ti-u0030"] },
      { id: "george-merry/u0030-block-house", place_id: "block-house", labelKey: "vl-serves-spot", noteKey: "v-mer-spot", refs: ["ti-u0030", "ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-morgan",
    noteKey: "rt-morgan",
    tint: "#6e4e34",
    stops: [
      { id: "tom-morgan/u0029-block-house", place_id: "block-house", labelKey: "vl-draws-knife", noteKey: "v-mor-knife", refs: ["ti-u0029"] },
      { id: "tom-morgan/u0030-stockade", place_id: "stockade", labelKey: "vl-slope-council", noteKey: "v-mor-council", refs: ["ti-u0030"] },
      { id: "tom-morgan/u0030-block-house", place_id: "block-house", labelKey: "vl-morning-fire", noteKey: "v-mor-fire", refs: ["ti-u0030", "ti-u0031"] },
    ],
  },
  {
    itinerary_id: "treasure-island/richard-joyce",
    noteKey: "rt-joyce",
    tint: "#4c6a42",
    stops: [
      { id: "richard-joyce/u0017-stockade", place_id: "stockade", labelKey: "vl-first-cargo", noteKey: "v-joy-stores", refs: ["ti-u0017"] },
      { id: "richard-joyce/u0019-block-house", place_id: "block-house", labelKey: "vl-west-ports", noteKey: "v-joy-west", refs: ["ti-u0019", "ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/john-hunter",
    noteKey: "rt-hunter",
    tint: "#2e6d68",
    stops: [
      { id: "john-hunter/u0017-stockade-2", place_id: "stockade", labelKey: "vl-first-cargo", noteKey: "v-hun-stores", refs: ["ti-u0017"] },
      { id: "john-hunter/u0019-stockade-tidal-shore-2", place_id: "stockade-tidal-shore", labelKey: "vl-tide-scout", noteKey: "v-hun-tide", refs: ["ti-u0019"] },
      { id: "john-hunter/u0019-block-house", place_id: "block-house", labelKey: "vl-east-ports", noteKey: "v-hun-east", refs: ["ti-u0019", "ti-u0022"] },
    ],
  },
  {
    itinerary_id: "treasure-island/tom-redruth",
    noteKey: "rt-redruth",
    tint: "#6c5942",
    stops: [
      { id: "tom-redruth/u0019-strip-of-wood", place_id: "strip-of-wood", labelKey: "vl-shore-dash", noteKey: "v-red-strip", refs: ["ti-u0019"] },
      { id: "tom-redruth/u0019-stockade", place_id: "stockade", labelKey: "vl-falls-fence", noteKey: "v-red-shot", refs: ["ti-u0019"] },
      { id: "tom-redruth/u0019-block-house", place_id: "block-house", labelKey: "vl-dies-colours", noteKey: "v-red-dies", refs: ["ti-u0019"] },
    ],
  },
];

// Curated reading tour stop -> canonical place anchors & concise sentence-case labels
const TOUR_STOP_SPEC = {
  "stk-siege/redruth-flag": { place: "block-house", labelKey: "tl-redruth-flag" },
  "stk-siege/survey": { place: "stockade", labelKey: "tl-survey" },
  "stk-siege/parley": { place: "knoll", labelKey: "tl-parley" },
  "stk-siege/stations": { place: "block-house", labelKey: "tl-stations" },
  "stk-siege/breach": { place: "stockade-woods", labelKey: "tl-breach" },
  "stk-siege/sortie": { place: "stockade", labelKey: "tl-sortie" },
  "stk-camp/captured": { place: "block-house", labelKey: "tl-captured" },
  "stk-camp/morgans-knife": { place: "knoll", labelKey: "tl-knife" },
  "stk-camp/black-spot": { place: "block-house", labelKey: "tl-black-spot" },
  "stk-camp/dawn-parole": { place: "stockade", labelKey: "tl-parole" },
};

const TOUR_TINT = {
  "stk-siege-assault": "#a82d26",
  "stk-pirate-camp": "#205f7d",
};

const GROUP_STOPS = {
  "stockade-garrison": [
    { place_id: "strip-of-wood", labelKey: "gl-gar-strip", noteKey: "cg-gar-strip", refs: ["ti-u0019"] },
    { place_id: "stockade", labelKey: "gl-gar-palisade", noteKey: "cg-gar-palisade", refs: ["ti-u0019", "ti-u0022"] },
    { place_id: "block-house", labelKey: "gl-gar-house", noteKey: "cg-gar-house", refs: ["ti-u0019", "ti-u0020", "ti-u0022"] },
    { place_id: "knoll", labelKey: "gl-gar-knoll", noteKey: "cg-gar-knoll", refs: ["ti-u0020", "ti-u0021"] },
  ],
  "stockade-besiegers": [
    { place_id: "stockade-tidal-shore", labelKey: "gl-mut-tide", noteKey: "cg-mut-tide", refs: ["ti-u0019"] },
    { place_id: "trees", labelKey: "gl-mut-trees", noteKey: "cg-mut-trees", refs: ["ti-u0021"] },
    { place_id: "stockade", labelKey: "gl-mut-palisade", noteKey: "cg-mut-palisade", refs: ["ti-u0021", "ti-u0022"] },
    { place_id: "stockade-woods", labelKey: "gl-mut-woods", noteKey: "cg-mut-woods", refs: ["ti-u0022"] },
    { place_id: "block-house", labelKey: "gl-mut-house", noteKey: "cg-mut-house", refs: ["ti-u0022", "ti-u0028", "ti-u0029", "ti-u0030", "ti-u0031"] },
  ],
};

const GROUP_TINT = {
  "stockade-garrison": "#1f5f7a",
  "stockade-besiegers": "#9c3224",
};

// ── Toggleable Dynamic Overlays (strictly defaultOn: false) ──────────────────

function buildOverlays(cap) {
  return [
    {
      id: "loophole-firing-sectors",
      label: curly(cap["ov-firing-sectors-label"]),
      note: curly(cap["ov-firing-sectors-note"]),
      defaultOn: false,
      kind: "zone",
      color: "#226488",
      polygons: [
        // Plan: broad northern interlocking field of fire from all 5 north loopholes across clearing
        {
          points: [[784, 186], [964, 186], [1082, 114], [666, 114]],
          opacity: 0.16,
          hatch: "diag",
        },
        // Plan: western field of fire from 2 west loopholes
        {
          points: [[746, 222], [746, 258], [594, 304], [594, 176]],
          opacity: 0.14,
          hatch: "horiz",
        },
        // Plan: eastern field of fire from 2 east loopholes
        {
          points: [[1002, 222], [1002, 258], [1154, 304], [1154, 176]],
          opacity: 0.14,
          hatch: "horiz",
        },
        // Plan: southern field of fire from 2 south loopholes & central porch doorway
        {
          points: [[796, 292], [952, 292], [1044, 360], [704, 360]],
          opacity: 0.14,
          hatch: "diag",
        },
        // Cross-Section: northern loophole grazing fire wedge over the 6-ft north paling
        {
          points: [[468, 709], [244, 738], [244, 772], [468, 712]],
          opacity: 0.16,
          hatch: "diag",
        },
      ],
      lines: [
        // Plan: 5 northern loophole sightlines
        { points: [[784, 186], [716, 116]], width: 1.8, dash: [5, 3] },
        { points: [[829, 186], [802, 114]], width: 1.8, dash: [5, 3] },
        { points: [[874, 186], [874, 112]], width: 2.0, dash: [5, 3] },
        { points: [[919, 186], [946, 114]], width: 1.8, dash: [5, 3] },
        { points: [[964, 186], [1032, 116]], width: 1.8, dash: [5, 3] },
        // Plan: 2 west, 2 east, 2 south + doorway sightlines
        { points: [[746, 222], [600, 198]], width: 1.7, dash: [4, 3] },
        { points: [[746, 258], [600, 282]], width: 1.7, dash: [4, 3] },
        { points: [[1002, 222], [1148, 198]], width: 1.7, dash: [4, 3] },
        { points: [[1002, 258], [1148, 282]], width: 1.7, dash: [4, 3] },
        { points: [[796, 292], [736, 358]], width: 1.7, dash: [4, 3] },
        { points: [[874, 306], [874, 360]], width: 1.9, dash: [4, 3] },
        { points: [[952, 292], [1012, 358]], width: 1.7, dash: [4, 3] },
        // Cross-Section: grazing fire sightlines out North loophole and South porch doorway
        { points: [[468, 709], [238, 754]], width: 2.0, dash: [6, 3] },
        { points: [[846, 720], [1110, 760]], width: 1.9, dash: [6, 3] },
      ],
      markers: [
        // Plan: Captain Smollett's exact interior garrison battle posts
        { at: [834, 206], r: 4.4, kind: "square" },  // Trelawney (north)
        { at: [914, 206], r: 4.4, kind: "square" },  // Gray (north)
        { at: [770, 240], r: 4.2, kind: "square" },  // Joyce (west)
        { at: [978, 240], r: 4.2, kind: "square" },  // Hunter (east)
        { at: [874, 278], r: 4.5, kind: "ring" },    // Dr. Livesey (south door)
        { at: [874, 240], r: 4.6, kind: "diamond" }, // Smollett & Jim loading center
      ],
    },
    {
      id: "northern-breach-sortie",
      label: curly(cap["ov-assault-breach-label"]),
      note: curly(cap["ov-assault-breach-note"]),
      defaultOn: false,
      kind: "front",
      color: "#a8342e",
      polygons: [
        // Plan: northern assault breach sector between fir wood-line and north wall
        {
          points: [[760, 108], [988, 108], [976, 186], [772, 186]],
          opacity: 0.16,
          hatch: "diag",
        },
        // Cross-Section: northern assault slope zone
        {
          points: [[250, 742], [468, 706], [468, 778], [268, 824]],
          opacity: 0.14,
          hatch: "diag",
        },
      ],
      lines: [
        // Plan: 4 mutineer boarders leaping northern paling straight onto the north loopholes & round to door
        { points: [[792, 106], [798, 144], [794, 184]], width: 2.2, smooth: true },
        { points: [[868, 104], [872, 144], [874, 184]], width: 2.5, smooth: true },
        { points: [[956, 106], [964, 148], [998, 218]], width: 2.2, smooth: true },
        // Boarder looping around west end of house straight into south doorway
        { points: [[746, 112], [716, 162], [714, 258], [768, 314], [862, 304]], width: 2.0, smooth: true },
        // Defenders' decisive cutlass counter-charge out south doorway & east round the Block House!
        { points: [[874, 294], [874, 336], [858, 356]], width: 2.3, dash: [6, 3], smooth: true },
        { points: [[874, 294], [952, 318], [1028, 276], [1024, 198], [970, 162]], width: 2.4, dash: [6, 3], smooth: true },
        // Cross-Section: vaulting the 6-ft north paling + south-door sortie down the sandy slope
        { points: [[224, 796], [268, 742], [336, 782], [464, 712]], width: 2.3, smooth: true },
        { points: [[840, 738], [932, 756], [1024, 788]], width: 2.3, dash: [6, 3], smooth: true },
      ],
      markers: [
        { at: [874, 184], r: 5.0, kind: "diamond" },  // Job Anderson at middle loophole
        { at: [938, 124], r: 5.0, kind: "triangle" }, // O'Brien (red night-cap) astride north paling
        { at: [1026, 232], r: 4.6, kind: "ring" },    // Gray & Jim east counter-charge around corner
        { at: [874, 316], r: 4.6, kind: "ring" },     // Livesey south-door cutlass sortie
        { at: [268, 742], r: 4.8, kind: "triangle" }, // Elevation north palisade vault crest
      ],
    },
  ];
}

// ── Generator Entrypoint ─────────────────────────────────────────────────────

function generate(outDir) {
  const groupData = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(groupData, SHEET);
  const dir = resolveSheetDir(SHEET, outDir);
  const cap = (sheet.wording && sheet.wording.captions) || {};

  const placeName = (pid) => {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`${SHEET}: unknown place "${pid}"`);
    return curly(p.name);
  };

  const locatorFromRefs = (refIds) =>
    [...new Set((refIds || []).map((id) => groupData.unitOf.get(id)?.label).filter(Boolean))].join("; ");

  // 1. Build unbroken solo character routes (routes[0] = Jim Hawkins + 11 solo routes)
  const bookSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const sheetRouteMeta = new Map((sheet.books?.[0]?.routes || []).map((r) => [r.itinerary_id, r]));
  const soloByItId = new Map();
  const routes = [];

  for (const cfg of SOLO_ROUTES) {
    const it = groupData.byId.itineraries.get(cfg.itinerary_id);
    if (!it) throw new Error(`${SHEET}: unknown itinerary "${cfg.itinerary_id}"`);
    const meta = sheetRouteMeta.get(cfg.itinerary_id) || {};
    const visits = cfg.stops.map((st) => ({
      id: st.id,
      place: placeName(st.place_id),
      label: curly(cap[st.labelKey]),
      locator: locatorFromRefs(st.refs),
      note: curly(cap[st.noteKey]),
      refs: bookSrc.refs(st.refs),
    }));
    const note = curly(meta.note || cap[cfg.noteKey]);
    if (!note) throw new Error(`${SHEET}: missing route note for "${cfg.itinerary_id}"`);
    const routeObj = {
      name: curly(it.name),
      ...(cfg.major ? { major: true } : {}),
      tint: cfg.tint,
      ...(meta.time ? { time: curly(meta.time) } : {}),
      note,
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    };
    soloByItId.set(cfg.itinerary_id, routeObj);
    routes.push(routeObj);
  }

  // 2. Append the 2 curated architectural reading tours from sources/treasure-island/sheets/treasure-island-stockade.json
  const rawTours = sheetTours(groupData, SHEET);
  for (const t of rawTours) {
    const visits = t.stops.map((st) => {
      const spec = TOUR_STOP_SPEC[st.id];
      if (!spec) throw new Error(`${SHEET}: unmapped tour stop "${st.id}"`);
      const rec = groupData.byId.events.get(st.event_id) || {};
      return {
        id: st.id,
        place: placeName(spec.place),
        label: curly(cap[spec.labelKey] || st.label || placeName(spec.place)),
        locator: curly(st.locator || rec.locator),
        note: curly(st.note || rec.note),
        refs: bookSrc.refs(st.refs || rec.refs || []),
      };
    });
    routes.push({
      name: curly(t.name),
      ...(t.major ? { major: true } : {}),
      tint: TOUR_TINT[t.id] || "#205f7d",
      note: curly(t.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const volSpec = (sheet.books && sheet.books[0]) || {};
  const bookDoc = {
    title: curly(volSpec.title || sheet.title),
    series: curly(volSpec.series || sheet.title),
    limits: curly(volSpec.limits),
    sources: bookSrc.list,
    routes,
  };

  // 3. Build places (settlements for visited Plan anchors, details for unvisited Plan places, crisp resting titles >= 16.0u)
  const visitedNames = new Set(routes.flatMap((r) => r.stops));
  const settlements = {};
  const details = {};
  const ids = {};

  for (const [pid, cfg] of Object.entries(PLACE_SPEC)) {
    const pname = placeName(pid);
    if (!cfg.detail && visitedNames.has(pname)) {
      settlements[pname] = {
        at: cfg.at,
        offset: [10, 4],
        ...(cfg.major ? { major: true } : {}),
        kind: "illustrated",
        minZoom: 16,
      };
    } else {
      details[pname] = {
        at: cfg.at,
        offset: [10, 4],
        kind: "landmark",
        minZoom: 16,
      };
    }
    ids[pname] = pid;
  }

  // Resting architectural typography (ALL >= 16.0u raw -> >= 14.5u across Folio, Blueprint, and Ink!)
  const titles = {
    // Top-Left Title Plaque
    [curly(sheet.name)]: { at: [210, 66], size: 21.6, kind: "tier" },
    [curly(sheet.title)]: { at: [210, 108], size: 16.4, kind: "plain" },
    [curly(sheet.author)]: { at: [210, 130], size: 16.0, kind: "plain" },

    // Mid-Left Architectural Key & Estimate Disclosure
    [curly(cap["lbl-key"])]: { at: [210, 184], size: 17.8, kind: "tier" },
    [curly(cap["key-loophole"])]: { at: [106, 224], size: 16.2, kind: "chamber", align: "left" },
    [curly(cap["key-palisade"])]: { at: [106, 262], size: 16.2, kind: "chamber", align: "left" },
    [curly(cap["key-spring"])]: { at: [106, 300], size: 16.2, kind: "chamber", align: "left" },
    [curly(cap["key-tables"])]: { at: [106, 338], size: 16.2, kind: "chamber", align: "left" },
    [curly(cap["key-woods"])]: { at: [106, 376], size: 16.2, kind: "chamber", align: "left" },
    [curly(cap["scale-fixed"])]: { at: [210, 428], size: 16.2, kind: "plain" },
    [curly(cap["scale-est"])]: { at: [210, 456], size: 16.2, kind: "plain" },

    // Upper-Right North-Up Fortified Knoll Plan
    [curly(cap["lbl-plan"])]: { at: [558, 56], size: 18.2, kind: "tier" },
    [curly(cap["lbl-n"])]: { at: [1316, 52], size: 16.6, kind: "tier" },
    [placeName("stockade-woods")]: { at: [874, 92], size: 16.8, kind: "forest" },
    [curly(cap["call-five-north"])]: { at: [874, 166], size: 16.0, kind: "chamber" },
    [curly(cap["call-two-west"])]: { at: [676, 240], size: 16.0, kind: "chamber" },
    [curly(cap["call-two-east"])]: { at: [1072, 240], size: 16.0, kind: "chamber" },
    [placeName("stockade")]: { at: [672, 152], size: 16.2, kind: "chamber" },
    [placeName("knoll")]: { at: [674, 326], size: 16.2, kind: "plain" },
    [curly(cap["call-south-porch"])]: { at: [1048, 326], size: 16.0, kind: "chamber" },
    [placeName("wood-under-the-union-jack")]: { at: [502, 250], size: 16.0, kind: "forest", wrap: 13 },
    [placeName("trees")]: { at: [1258, 236], size: 16.0, kind: "forest", wrap: 14 },
    [placeName("strip-of-wood")]: { at: [744, 404], size: 16.2, kind: "forest" },
    [placeName("beach-near-the-stockade")]: { at: [572, 456], size: 16.0, kind: "plain" },
    [placeName("stockade-tidal-shore")]: { at: [1214, 454], size: 16.0, kind: "sea" },

    // Lower Register: Full-Width North–South Architectural Cross-Section A–A
    [curly(cap["lbl-section"])]: { at: [242, 520], size: 18.2, kind: "tier" },
    [curly(cap["lbl-north"])]: { at: [66, 558], size: 17.8, kind: "tier" },
    [curly(cap["lbl-south"])]: { at: [1328, 558], size: 17.8, kind: "tier" },
    [curly(cap["call-smoke-hole"])]: { at: [657, 560], size: 16.2, kind: "chamber" },
    [curly(cap["call-flagstaff"])]: { at: [1038, 542], size: 16.2, kind: "chamber" },
    [curly(cap["call-paling"])]: { at: [358, 668], size: 16.0, kind: "chamber" },
    [curly(cap["call-porch"])]: { at: [1052, 650], size: 16.0, kind: "chamber" },
    [curly(cap["call-live-oaks"])]: { at: [1204, 712], size: 16.0, kind: "forest" },
    [placeName("block-house")]: { at: [657, 688], size: 17.6, kind: "tier" },
    [curly(cap["call-fir-woods"])]: { at: [136, 902], size: 16.0, kind: "forest" },
    [curly(cap["call-knoll-slope"])]: { at: [388, 902], size: 16.0, kind: "plain" },
    [curly(cap["call-raised-floor"])]: { at: [657, 902], size: 16.0, kind: "chamber" },
    [curly(cap["call-kettle-spring"])]: { at: [934, 902], size: 16.2, kind: "sea" },
    [curly(cap["call-tidal-shore"])]: { at: [1282, 906], size: 16.0, kind: "sea" },
  };

  const regions = {
    [curly(cap["lbl-plan"])]: [412, 28, 960, 448],
    [curly(cap["lbl-section"])]: [14, 492, 1372, 454],
    [placeName("block-house")]: [726, 152, 300, 190],
  };

  const places = { settlements, details, titles, regions, ids };

  // 4. Build strictly reference-only architectural scene (sOf = 0, tOf = 0)
  const rawScene = buildStockadeScene();
  const builtScene = tidy(lean(rawScene, { off: 0.2, under: 42 }));
  if (builtScene.structures.some((s) => s.of) || builtScene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET}: reference elevation must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET}: reference elevation must keep tOf = 0`);
  }

  // 5. Assemble geography + dynamic overlays (strictly defaultOn: false)
  const overlays = buildOverlays(cap);
  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: builtScene.structures,
    lines: builtScene.lines,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, sheet.sources),
  };

  // 6. Tag places.ids, places.about, places.told, and route entity_id/told BEFORE appending character_groups
  tagSheet(groupData, SHEET, { geography, places, books: [bookDoc] });
  for (const [name, pid] of Object.entries(ids)) {
    (places.ids ||= {})[name] ??= pid;
  }
  tellNames(groupData, SHEET, places, [bookDoc]);

  // 7. Append canonical members-backed character_groups dynamically after tagSheet
  for (const cg of sheet.character_groups || []) {
    const matched = (cg.itinerary_ids || []).map((id) => soloByItId.get(id)).filter(Boolean);
    const stopSpecs = GROUP_STOPS[cg.id] || [];
    if (!matched.length || stopSpecs.length < 2) continue;
    const visits = stopSpecs.map((st) => {
      const p = groupData.byId.places.get(st.place_id);
      const told = toldOf(groupData, { refs: st.refs });
      return {
        id: `${cg.id}/${st.place_id}`,
        place: placeName(st.place_id),
        label: curly(cap[st.labelKey] || placeName(st.place_id)),
        locator: locatorFromRefs(st.refs),
        note: curly(cap[st.noteKey]),
        refs: bookSrc.refs(st.refs),
        ...(told ? { told } : {}),
        ...(p ? {} : {}),
      };
    });
    bookDoc.routes.push({
      name: curly(cg.label),
      tint: GROUP_TINT[cg.id] || matched[0].tint,
      ...(cg.entity_id ? { entity_id: cg.entity_id } : {}),
      note: curly(cg.note),
      refs: [...new Set([...matched.flatMap((m) => m.refs), ...visits.flatMap((v) => v.refs)])].sort((a, b) => a - b),
      members: [...new Set(matched.map((m) => m.name))],
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  // 8. Filter architecturally routed passages to walked legs across all solo routes, tours, and character_groups
  const groupLabelById = new Map((sheet.character_groups || []).map((cg) => [cg.id, curly(cg.label)]));
  const tourNameById = new Map((rawTours || []).map((t) => [t.id, curly(t.name)]));
  const resolveWayNames = (w) => {
    const out = [
      ...(w.itinerary_ids || []).map((id) => soloByItId.get(id)?.name),
      ...(w.group_ids || []).map((id) => groupLabelById.get(id)),
      ...(w.tour_ids || []).map((id) => tourNameById.get(id)),
    ].filter(Boolean);
    return out.length ? out : undefined;
  };
  const walkedDir = new Set(
    bookDoc.routes.flatMap((r) => r.stops.slice(1).map((s, i) => `${r.stops[i]}>${s}`)),
  );
  const walkedUndir = new Set(
    bookDoc.routes.flatMap((r) =>
      r.stops.slice(1).flatMap((s, i) => [`${r.stops[i]}>${s}`, `${s}>${r.stops[i]}`]),
    ),
  );
  const passages = WAYS.map((w) => {
    const names = resolveWayNames(w);
    return {
      from: placeName(w.from),
      to: placeName(w.to),
      ...(w.directed ? { directed: true } : {}),
      ...(names ? { names } : {}),
      via: w.via,
      mode: "land",
    };
  }).filter((p) => (p.directed ? walkedDir.has(`${p.from}>${p.to}`) : walkedUndir.has(`${p.from}>${p.to}`)));

  // 9. Fail-closed geometry & sheet validation
  const errs = faults({
    id: SHEET,
    name: curly(sheet.name),
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [bookDoc],
  });
  if (errs.length) throw new Error(`${SHEET} faults:\n  - ${errs.join("\n  - ")}`);

  const buildings = [
    [28, 28, 364, 118],
    [28, 160, 364, 316],
    [412, 28, 960, 448],
    [450, 598, 490, 210],
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle|upright cut/.test(m));
  if (bad.length) throw new Error(`${SHEET} misdrawn:\n  - ${bad.join("\n  - ")}`);

  // 10. Write canonical Standard-3 sheet directory
  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    kind: curly(sheet.kind),
    companion: sheet.companion,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), bookDoc);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  console.log(
    `[${SHEET}] structs=${builtScene.structures.length} lines=${builtScene.lines.length} overlays=${overlays.length} passages=${passages.length} routes=${bookDoc.routes.length} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

module.exports = { generate, SHEET };

if (require.main === module) generate(outBase());
