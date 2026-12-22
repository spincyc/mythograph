// Pure visual renderer for war-worlds-sheen (elevation illuminated-folio cutaway
// of the Ruined House at Sheen and the Fifth Cylinder Crater, H. G. Wells, 1898).
// Loads 100% of places, connections, regions, itineraries, visits, locators, and
// citations strictly from sources/war-worlds/ via ./common.js.
// Holds ONLY palettes, cross-section geometry, SVG structures/lines, layout coordinates,
// passage waypoints, zoom thresholds, and region boxes.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const { tidy, faults, weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "war-worlds-sheen";
const BOOK_FILE = "books/sheen-siege.json";

const {
  shape,
  line,
  group,
  stroke,
  box,
  ring,
  smooth,
  ribbon,
  times,
  dice,
  shade,
} = K;

// ── Canvas & Single-Source Architectural Constants (1400 × 960, horizon: 958) ─
const W = 1400;
const H = 960;

// Surface horizon & Fifth Cylinder Crater rim
const LEFT_RIM_Y = 376;
const PIT_LIP_L = 246;
const PIT_LIP_R = 626;
const PIT_FLOOR_Y = 782;

// Solid crater-facing sheared Victorian brick retaining wall (descends straight to FOOT_BOT!)
const WALL_L = 626;
const WALL_R = 674;
const PEEP_CX = 650;
const PEEP_Y = 446;

// Right-half Victorian house cutaway — aligned shared structural datums, zero cantilevers!
const KITCH_L = WALL_R;
const KITCH_R = 904;
const KITCH_TOP = 368;
const MAIN_FLR = 568; // Shared floor line across Kitchen & Scullery

const SCULL_L = 916;
const SCULL_R = 1158;
const SCULL_TOP = 396;

// Continuous floor-joist slab (y: 568..610, 42px tall) opened cleanly for stairwell (974..1074)
const BASE_TOP = 610;
const BASE_FLR = 754; // Shared lower basement floor across Coal Cellar, Stairhall & Rear Pantry
const FOOT_BOT = 772; // Continuous brick foundation footing from WALL_L (626) to PANTRY_R+10 (1236)

// Coal Cellar runs right up against the solid brick crater retaining wall (ZERO dangling pier gap!)
const CELLAR_L = WALL_R;
const CELLAR_R = 956;

const STAIR_L = 956;
const STAIR_R = 1074;
const STAIR_OPEN_L = 974;
const STAIR_OPEN_R = 1074;

const PANTRY_L = 1074;
const PANTRY_R = 1226;

// Far-right walled garden & Mortlake Road bend
const GARDEN_L = 1158;
const GARDEN_Y = 480;
const GARDEN_WALL_X = 1268;
const GARDEN_WALL_W = 18;
const GARDEN_WALL_TOP = 418;
const ROAD_Y = 472;

// ── Cohesive Late-Afternoon Amber-Copper Twilight Palette (ALL 6-digit hex) ───
const PAL = {
  // 1. Late-afternoon sunlit amber-copper Victorian sky & cool slate zenith
  skyZenith: "#4a5c70",
  skyUpper: "#657180",
  skyMid: "#8f7f7c",
  skyAmber: "#c89972",
  skyHorizon: "#e6c695",
  cloudBody: "#7e706c",
  cloudMid: "#9c8576",
  cloudRim: "#efd3a7",
  smokeDk: "#545258",
  smokeMid: "#706b6c",
  smokeLt: "#938881",
  smokeRim: "#cbb79e",
  mistFar: "#7a6964",
  mistNear: "#635450",

  // 2. Faceted Surrey clay, ochre sand, gravel & coursed Victorian brickwork
  earthAbyss: "#2c221b",
  earthDeep: "#3d3025",
  clayDeep: "#45372a",
  clayMid: "#5b4737",
  clayWarm: "#725943",
  gravelMid: "#896c50",
  sandOchre: "#a68663",
  sandLt: "#c2a57f",
  facetLt: "#967758",
  facetDk: "#4e3e30",
  crackInk: "#281e17",
  brickAbyss: "#5b3026",
  brickDk: "#824536",
  brickMid: "#9f5946",
  brickLt: "#ba735c",
  mortarWarm: "#c89d86",

  // 3. Incandescent pale-jade / sage-gold Martian alchemy & steel machines
  pitWallDk: "#302d29",
  pitGlowOuter: "#36463f",
  pitGlowDeep: "#324f46",
  pitGlowDk: "#3e6457",
  pitGlowMid: "#528271",
  pitGlowLt: "#73a893",
  pitGlowGold: "#9ec4a6",
  flameOuter: "#94cfb3",
  flameCore: "#cdeee0",
  flameTip: "#f3fcf6",
  clinkerDk: "#3a544e",
  clinkerMid: "#51756b",
  clinkerLt: "#749e90",
  steelAbyss: "#252f37",
  steelDk: "#3d4c58",
  steelMid: "#5e717e",
  steelLt: "#8fa2ad",
  steelBright: "#cdd9df",
  ingotWhite: "#f0f4f5",

  // 4. Fleshy madder-crimson Martian Red Weed
  weedAbyss: "#4a1419",
  weedDk: "#731e25",
  weedMid: "#a12f36",
  weedLt: "#c85253",
  weedTip: "#e38179",

  // 5. Chiaroscuro Victorian domestic interiors & warm golden peep-hole sunbeam
  beamOuter: "#a6895e",
  beamMid: "#c7aa76",
  beamLt: "#e5cb94",
  beamBright: "#faf0cc",
  beamWarm: "#f0dca3",
  stuccoAbyss: "#645a4e",
  stuccoDk: "#847766",
  stuccoMid: "#aba08e",
  stuccoLt: "#d9cfbe",
  // Room-to-room chiaroscuro contrast:
  // Kitchen brightest/warmest, Scullery cool mid-shadow, Pantry dim amber, Cellar deep cavern!
  kitchWall: "#7d6850",
  kitchWallLit: "#9e8564",
  scullWall: "#504e4b",
  scullWallLit: "#615d57",
  pantryWall: "#5d4b39",
  pantryGlow: "#7d6448",
  cellarWall: "#2c2623",
  cellarMid: "#362f2a",
  cellarGlow: "#5c4a39",
  stairWall: "#483f38",
  slabFace: "#8a7a67",
  slabTrim: "#57493d",
  dresserAbyss: "#27362d",
  dresserDk: "#435d4d",
  dresserMid: "#61836c",
  dresserDrawer: "#4f6d59",
  dresserLt: "#89ad95",
  tileBlueDim: "#3a5464",
  tileWhiteDim: "#9ca3a0",
  tileBlueLit: "#547e96",
  tileWhiteLit: "#e0e3de",
  copperDk: "#784526",
  copperMid: "#a66238",
  copperLt: "#d89a65",
  brassGold: "#d2ab69",
  timberDk: "#38271c",
  timberMid: "#5c422f",
  timberLt: "#856145",
  coalAbyss: "#161a20",
  coalDk: "#20252e",
  coalMid: "#303845",
  coalLt: "#465060",
  coalSpec: "#6b778a",
  slateDk: "#393e4a",
  slateMid: "#515766",
  slateLt: "#6e7586",
  burgundyDk: "#6d242c",
  burgundyLt: "#b4484d",
  bottleGreen: "#396648",
  amberJar: "#b88240",
  crockCream: "#d2c5ad",
  laurelDk: "#334330",
  laurelMid: "#4a5f42",
  laurelLt: "#6a7f5d",
};

// ── Route Tints ──────────────────────────────────────────────────────────────
const ROUTE_TINT = {
  "Narrator in the Ruined House": "#b52332",
  "The Curate in the Ruined House": "#5b3a8c",
  "Martian Handling-Machine Pit & Probe": "#0d7c5c",
};

// ── Placement Tables (All 11 Scoped Places = All Visited, Clean Room Names!) ──
// Diamond pins (◊) carefully offset clear of railings, vines, debris, stove & smelter!
const SETTLEMENT_LAYOUT = {
  "sheen-crater-floor": { at: [428, 796], offset: [0, 30] },
  "sheen-peep-hole": { at: [PEEP_CX, 404], offset: [-30, 6] },
  "sheen-wash-up-kitchen": { at: [792, 581], offset: [0, 21] },
  "sheen-scullery-pump": { at: [1038, 424], offset: [0, 22] },
  "sheen-coal-cellar": { at: [816, 782], offset: [0, 24] },
  "sheen-rear-pantry": { at: [1152, 782], offset: [0, 24] },
  "sheen-walled-garden": { at: [1252, 384], offset: [0, -24] },
  // Section tier (1.35+)
  "sheen-first-villa": { at: [86, 376], offset: [14, -18], minZoom: 1.35, kind: "ruin" },
  "sheen-pit-rim": { at: [222, 344], offset: [8, -14], minZoom: 1.35 },
  "sheen-rubble-slope": { at: [834, 286], offset: [8, -24], minZoom: 1.35, kind: "ruin" },
  "sheen-mortlake-road": { at: [1346, 468], offset: [-12, -26], minZoom: 1.35 },
};

// Zoom-gated prop micro-labels aligned precisely to redrawn props
const DETAIL_LAYOUT = {
  "Fifth Cylinder": { at: [298, 694], minZoom: 1.35, offset: [-10, -28] },
  "Smelter": { at: [428, 742], minZoom: 1.35, offset: [0, -28] },
  "Aluminium Bars": { at: [531, 752], minZoom: 1.7, offset: [10, -22] },
  "Clinker Mound": { at: [338, 770], minZoom: 1.9, offset: [-10, -18] },
  "Handling-Machine": { at: [496, 608], minZoom: 1.4, offset: [24, -14] },
  "Deserted Tripod": { at: [166, 174], minZoom: 1.45, offset: [44, -18] },
  "Pale-Green Dresser": { at: [832, 488], minZoom: 1.65, offset: [8, -34] },
  "Meat-Chopper": { at: [770, 454], minZoom: 1.85, offset: [0, -18] },
  "Oven Handle": { at: [720, 524], minZoom: 1.9, offset: [-14, -22] },
  "Washing Copper": { at: [946, 524], minZoom: 1.65, offset: [0, -28] },
  "Rain-Water Pump": { at: [1106, 504], minZoom: 1.8, offset: [10, -26] },
  "Two-Foot Dig": { at: [1144, 548], minZoom: 1.35, offset: [-12, -32] },
  "Cellar Stairs": { at: [1018, 650], minZoom: 1.5, offset: [10, -14] },
  "Cellar Latch": { at: [924, 698], minZoom: 1.7, offset: [-16, -14] },
  "Coal Heap": { at: [770, 720], minZoom: 1.35, offset: [-14, -28] },
  "Six-Foot Wall": { at: [1277, 434], minZoom: 1.55, offset: [12, -18] },
  "Larder Shelves": { at: [1152, 646], minZoom: 1.75, offset: [8, -18] },
};

// All 4 canonical regions from sources/war-worlds/geography.json
const REGION_BOX = {
  "reg-sheen-crater": [20, 74, 610, 860],
  "reg-sheen-kitchen-line": [600, 340, 340, 290],
  "reg-sheen-lower-refuge": [674, 396, 560, 440],
  "reg-sheen-escape-crest": [690, 150, 690, 390],
};

// Diegetic uppercase macro region headers positioned cleanly in open bands
const EXTRA_TITLES = {
  "Fifth Cylinder Crater": [424, 110, 0, 13.5, "region"],
  "Ruined White House": [848, 122, 0, 13.5, "region"],
  "Cellar & Pantry": [998, 846, 0, 11.5, "region"],
  "Escape Crest": [1258, 286, 0, 11.5, "region"],
};

// ── Geometry, Brickwork & Organic Drawing Helpers ────────────────────────────
function band(topPts, botPts, kind, tint, hatch) {
  return shape([...topPts, ...botPts.slice().reverse()], kind, tint, hatch);
}

function closedSmooth(pts, step, kind, tint, hatch) {
  return shape(smooth(pts, step, true), kind, tint, hatch);
}

// Visible running-bond Victorian brickwork across ALL 3 styles (crisp on parchment too!)
// Uses occasional subtly shifted individual bricks (accepts custom shifts so dark cellar stays soot-dark!)
function brickFace(x, y, w, h, baseTint, seed, options = {}) {
  const rnd = dice(seed);
  const courseH = options.courseH || 8;
  const brickW = options.brickW || 16;
  const density = options.density ?? 0.28;
  const out = [shape(box(x, y, w, h), "masonry", baseTint, "brick")];
  const rows = Math.floor(h / courseH);
  const shifts = options.shifts || [
    shade(baseTint, 0.88),
    shade(baseTint, 1.12),
    shade(baseTint, 0.94),
    shade(baseTint, 1.06),
  ];
  for (let r = 0; r < rows; r++) {
    const ry = y + r * courseH;
    const stag = (r % 2) * (brickW * 0.5);
    for (let bx = x - stag; bx < x + w; bx += brickW) {
      const lx = Math.max(x, bx);
      const rx = Math.min(x + w, bx + brickW);
      if (rx - lx < 4) continue;
      if (rnd() < density) {
        out.push(
          shape(
            box(lx + 0.7, ry + 0.7, rx - lx - 1.4, courseH - 1.4),
            "masonry",
            shifts[Math.floor(rnd(0, shifts.length))],
          ),
        );
      }
    }
  }
  return group(...out);
}

function taperedBeam(p0, p1, w0, w1, tintLit, tintDk, tintHi) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const full = [
    [p0[0] + nx * w0, p0[1] + ny * w0],
    [p1[0] + nx * w1, p1[1] + ny * w1],
    [p1[0] - nx * w1, p1[1] - ny * w1],
    [p0[0] - nx * w0, p0[1] - ny * w0],
  ];
  const dkSide = [
    [p0[0], p0[1]],
    [p1[0], p1[1]],
    [p1[0] - nx * w1, p1[1] - ny * w1],
    [p0[0] - nx * w0, p0[1] - ny * w0],
  ];
  return group(
    shape(full, "metal", tintLit),
    shape(dkSide, "metal", tintDk),
    stroke(
      [
        [p0[0] + nx * w0 * 0.62, p0[1] + ny * w0 * 0.62],
        [p1[0] + nx * w1 * 0.62, p1[1] + ny * w1 * 0.62],
      ],
      "metal",
      tintHi || PAL.steelBright,
    ),
  );
}

// Asymmetric natural Victorian twilight stratus cloud bank (non-lens silhouette!)
function cloudWisps(pts, bodyTint, rimTint, hatch) {
  return group(
    closedSmooth(pts, 10, "interior", bodyTint, hatch),
    stroke(smooth(pts.slice(1, Math.max(3, pts.length - 2)), 8, false), "interior", rimTint),
  );
}

// Fleshy scalloped botanical frond blade for Martian Red Weed
// Uses kind: "metal" so relief renders distinct gold-rimmed crimson tendrils over white roof wireframes!
function weedLeaf(x, y, ang, len, wid, fillTint, veinTint) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const rot = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const pts = [
    rot(0, 0),
    rot(len * 0.25, -wid * 0.96),
    rot(len * 0.62, -wid * 0.78),
    rot(len, 0),
    rot(len * 0.62, wid * 0.78),
    rot(len * 0.25, wid * 0.96),
  ];
  return group(
    closedSmooth(pts, 3.5, "metal", fillTint),
    stroke([rot(len * 0.1, 0), rot(len * 0.78, 0)], "metal", veinTint),
  );
}

// Continuous lush creeping Martian Red Weed tendril (zero straight diagonal sticks!)
function redWeedTendril(ctrlPts, w0, w1, seed, leaves = true) {
  const rnd = dice(seed);
  const curve = smooth(ctrlPts, 7, false);
  const main = ribbon(curve, w0, w1);
  const sh = ribbon(
    curve.map((p) => [p[0] + 1.0, p[1] + 1.5]),
    Math.max(0.9, w0 * 0.5),
    Math.max(0.5, w1 * 0.45),
  );
  const parts = [
    shape(sh, "metal", PAL.weedAbyss),
    shape(main, "metal", PAL.weedDk),
  ];
  if (leaves && curve.length >= 4) {
    for (let i = 1; i < curve.length - 1; i += 2) {
      const p = curve[i];
      const baseAng = Math.atan2(curve[i][1] - curve[i - 1][1], curve[i][0] - curve[i - 1][0]);
      const side = (i % 4 === 1 ? 1 : -1) * (rnd() < 0.18 ? -1 : 1);
      const ang = baseAng + side * (0.52 + rnd() * 0.52);
      const len = 9 + rnd() * 11;
      const wid = 3.8 + rnd() * 2.8;
      parts.push(
        weedLeaf(
          p[0],
          p[1],
          ang,
          len,
          wid,
          rnd() < 0.52 ? PAL.weedMid : PAL.weedLt,
          PAL.weedTip,
        ),
      );
    }
    // Terminal fleshy curled frond
    const tip = curve.at(-1);
    const prev = curve.at(-2);
    const tipAng = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
    parts.push(weedLeaf(tip[0], tip[1], tipAng, 10, 4.0, PAL.weedLt, PAL.weedTip));
  }
  const spineEnd = Math.max(2, Math.floor(curve.length * 0.78));
  parts.push(
    stroke(
      curve.slice(0, spineEnd).map((p) => [p[0] - 0.6, p[1] - 0.7]),
      "metal",
      PAL.weedLt,
    ),
  );
  return group(...parts);
}

// Organic layered shrub clump (laurel foliage clinging to crater rim)
function foliageClump(cx, cy, rx, ry, seed, dk, mid, lt) {
  const rnd = dice(seed);
  const pts = [];
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rad = 0.74 + rnd() * 0.36;
    pts.push([cx + Math.cos(a) * rx * rad, cy + Math.sin(a) * ry * rad]);
  }
  const hiPts = pts
    .slice(5, 12)
    .map((p) => [cx + (p[0] - cx) * 0.72 - 2, cy + (p[1] - cy) * 0.62 - ry * 0.14]);
  return group(
    closedSmooth(pts, 6, "foundation", dk),
    closedSmooth(
      hiPts.length >= 4
        ? hiPts
        : pts.map((p) => [cx + (p[0] - cx) * 0.68, cy + (p[1] - cy) * 0.62 - 2]),
      5,
      "foundation",
      mid,
    ),
    stroke(
      times(4, (i) => [cx - rx * 0.42 + i * rx * 0.28, cy - ry * 0.22 + (rnd() - 0.5) * ry * 0.28]),
      "foundation",
      lt,
    ),
  );
}

// Chiseled faceted rock/clay plane (Beowulf-inspired earth craft!)
function earthFacet(pts, tint, hiPts) {
  const out = [shape(pts, "foundation", tint)];
  if (hiPts) out.push(stroke(hiPts, "foundation", shade(tint, 1.24)));
  return group(...out);
}

// ── 1. Amber-Copper Late-Afternoon Sky, Wispy Clouds & Distant Skyline ───────
function drawSkyAndClouds() {
  const parts = [
    shape(box(0, 0, W, 520), "interior", PAL.skyZenith, "horizontal"),
    closedSmooth(
      [[-20, 148], [260, 142], [580, 156], [920, 146], [1420, 108], [1420, 520], [-20, 520]],
      20,
      "interior",
      PAL.skyUpper,
    ),
    closedSmooth(
      [[-20, 210], [240, 186], [540, 222], [860, 194], [1160, 212], [1420, 192], [1420, 520], [-20, 520]],
      20,
      "interior",
      PAL.skyMid,
      "horizontal",
    ),
    closedSmooth(
      [[-20, 272], [300, 246], [640, 276], [990, 248], [1420, 270], [1420, 520], [-20, 520]],
      18,
      "interior",
      PAL.skyAmber,
    ),
    closedSmooth(
      [[-20, 330], [340, 306], [610, 326], [1040, 314], [1420, 340], [1420, 520], [-20, 520]],
      18,
      "interior",
      PAL.skyHorizon,
    ),
  ];

  // Sweeping calm evening stratus cloud drifts (kept clear of tripod hood & non-stacked!)
  parts.push(
    cloudWisps(
      [[248, 78], [308, 62], [386, 66], [452, 56], [522, 68], [568, 80], [472, 82], [336, 84]],
      PAL.cloudBody,
      PAL.cloudRim,
      "horizontal",
    ),
    cloudWisps(
      [[592, 92], [654, 74], [738, 78], [798, 66], [878, 78], [928, 92], [818, 96], [662, 96]],
      PAL.cloudMid,
      PAL.cloudRim,
      "horizontal",
    ),
    cloudWisps(
      [[952, 240], [1018, 224], [1106, 228], [1174, 216], [1258, 232], [1310, 244], [1152, 248]],
      PAL.cloudMid,
      PAL.cloudRim,
    ),
    // Single serene drifting dusk smoke ribbon above west crater rim
    cloudWisps(
      [[276, 316], [336, 286], [412, 290], [486, 266], [564, 276], [612, 304], [504, 316], [356, 320]],
      PAL.smokeMid,
      PAL.smokeRim,
      "diagonal",
    ),
  );

  // Distant gentle Surrey hills & pitched suburban roofline silhouette in warm amber haze
  const farWest = [
    [244, 424], [252, 384], [286, 372], [322, 382], [356, 362], [378, 352],
    [402, 366], [438, 378], [472, 368], [502, 356], [532, 370], [568, 386],
    [598, 380], [626, 390], [626, 424],
  ];
  const farEast = [
    [1158, 480], [1166, 442], [1192, 428], [1218, 442], [1248, 438], [1268, 426],
    [1292, 438], [1316, 428], [1344, 442], [1376, 430], [1400, 438], [1400, 480],
  ];
  parts.push(
    shape(farWest, "foundation", PAL.mistFar),
    shape(farEast, "foundation", PAL.mistNear),
  );
  // Subtle stray V-twig branch at far-right border deliberately REMOVED!

  return group(...parts);
}

// ── 2. Faceted Surrey Clay Strata, Retaining Foundation & Concave Crater Bowl ─
function drawSubsoilAndCraterCutaway() {
  const parts = [];

  // Full-bleed geological earth cutaway down to canvas bottom (y = 960)
  // Garden surface runs smoothly at GARDEN_Y (480) from scullery east wall (1158) across to Mortlake Road (1406)!
  const earthTop = [
    [-6, LEFT_RIM_Y],
    [140, LEFT_RIM_Y],
    [PIT_LIP_L, LEFT_RIM_Y],
    [270, 438],
    [320, 560],
    [432, 620],
    [540, 616],
    [626, 568],
    [674, 568],
    [1158, 568],
    [GARDEN_L, GARDEN_Y],
    [GARDEN_WALL_X, GARDEN_Y],
    [1406, ROAD_Y],
  ];
  parts.push(shape([...earthTop, [1406, H + 4], [-6, H + 4]], "foundation", PAL.earthAbyss));

  // Continuous interlocking stepped Surrey clay & gravel strata (NO floating pentagons/hexagons!)
  const bedWave = (yBase, amp, freq, phase) =>
    times(21, (i) => {
      const x = -6 + (i / 20) * (W + 12);
      return [x, yBase + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 2.1 + phase * 0.7) * (amp * 0.32)];
    });

  const bed1 = bedWave(436, 10, 0.0086, 0.5);
  const bed2 = bedWave(512, 12, 0.0076, 1.8);
  const bed3 = bedWave(598, 12, 0.0068, 2.7);
  const bed4 = bedWave(692, 11, 0.0064, 4.0);
  const bed5 = bedWave(784, 7, 0.0068, 2.2);
  const bed6 = bedWave(866, 8, 0.0076, 5.1);
  const bed7 = bedWave(914, 9, 0.0088, 0.9);

  parts.push(
    band(earthTop, bed1, "foundation", PAL.clayWarm),
    band(bed1, bed2, "foundation", PAL.gravelMid, "diagonal"),
    band(bed2, bed3, "foundation", PAL.clayMid),
    band(bed3, bed4, "foundation", PAL.clayDeep, "horizontal"),
    band(bed4, bed5, "foundation", PAL.facetLt),
    band(bed5, bed6, "foundation", PAL.sandOchre),
    band(bed6, bed7, "foundation", PAL.clayDeep, "diagonal"),
    band(bed7, [[-6, H + 4], [W + 6, H + 4]], "foundation", PAL.earthAbyss, "cross"),
  );

  // Subtle carved geological bedding ledges & diagonal clay strata veins edge-to-edge (clean in all 3 styles!)
  parts.push(
    stroke(smooth([[0, 474], [84, 466], [164, 480], [244, 468]], 10), "foundation", PAL.earthAbyss),
    stroke(smooth([[0, 558], [108, 548], [192, 566], [246, 558]], 10), "foundation", PAL.clayWarm),
    stroke(smooth([[0, 650], [92, 640], [186, 658], [242, 648]], 10), "foundation", PAL.facetLt),
    stroke(smooth([[0, 742], [116, 736], [218, 746]], 10), "foundation", PAL.earthDeep),
    stroke(smooth([[1236, 528], [1320, 522], [1402, 534]], 10), "foundation", PAL.earthAbyss),
    stroke(smooth([[1236, 642], [1316, 636], [1402, 648]], 10), "foundation", PAL.clayWarm),
    stroke(smooth([[1236, 736], [1324, 730], [1402, 740]], 10), "foundation", PAL.earthDeep),
    stroke(smooth([[12, 892], [196, 882], [388, 898], [584, 886], [798, 902], [1048, 888], [1262, 898], [1392, 886]], 16), "foundation", PAL.clayWarm),
    // Subtle small geological pebbles nestled naturally inside deep gravel/sand beds
    shape(ring(88, 546, 7, 3.8), "foundation", PAL.sandLt),
    shape(ring(146, 668, 9, 4.2), "foundation", PAL.gravelMid),
    shape(ring(108, 756, 7, 3.6), "foundation", PAL.sandLt),
    shape(ring(1324, 654, 8, 3.8), "foundation", PAL.sandLt),
    shape(ring(1346, 766, 7, 3.5), "foundation", PAL.clayWarm),
  );

  // ── Continuous solid brick foundation footing directly beneath ENTIRE house (618..1236, 754..772) ──
  // Connects seamlessly to the left exterior crater retaining wall (WALL_L=626..WALL_R=674) — ZERO dangling pier!
  parts.push(
    brickFace(WALL_L - 8, BASE_FLR, PANTRY_R + 10 - (WALL_L - 8), FOOT_BOT - BASE_FLR, PAL.slabTrim, 301, {
      courseH: 6,
      brickW: 14,
      density: 0.25,
      shifts: ["#4a3e34", "#665647", "#504338"],
    }),
    // Deep stepped masonry sub-footing seated into sand bed
    shape(box(WALL_L - 12, FOOT_BOT, PANTRY_R + 14 - (WALL_L - 12), 6), "foundation", PAL.earthAbyss),
  );

  // ── Concave Sculpted Bowl of the Fifth Cylinder Crater (246..626) ──
  const backRim = [
    [PIT_LIP_L, LEFT_RIM_Y],
    [304, 358],
    [388, 376],
    [474, 424],
    [556, 434],
    [PIT_LIP_R, 428],
  ];
  parts.push(
    // Concave shadowed clay crater wall sloping down toward floor
    band(
      backRim,
      [[246, 586], [270, 686], [296, 778], [596, 778], [620, 672], [626, 568]],
      "foundation",
      PAL.pitWallDk,
      "diagonal",
    ),
    // Upper shadowed gravel crater bench
    band(
      [[250, 432], [336, 444], [430, 466], [534, 470], [622, 460]],
      [[258, 536], [358, 548], [468, 542], [570, 538], [624, 548]],
      "foundation",
      PAL.clayMid,
    ),
    // Lower darkened clay bowl absorbing soft radial jade-gold furnace glow
    band(
      [[258, 536], [358, 548], [468, 542], [570, 538], [624, 548]],
      [[258, 778], [432, 782], [622, 778]],
      "foundation",
      PAL.pitGlowOuter,
      "diagonal",
    ),
    // Curved west & east crater wall shadow flanks for convincing pit bowl depth
    shape([[246, 376], [282, 468], [286, 622], [264, 776], [246, 776]], "foundation", PAL.earthAbyss),
    shape([[588, 470], [626, 462], [626, 776], [592, 776], [600, 616]], "foundation", PAL.earthDeep),
    // Calm restrained radial jade-gold atmospheric bounce glow (just 2 soft glass washes — ZERO rainbow onion rings!)
    closedSmooth(
      [[288, 776], [286, 646], [352, 566], [434, 550], [528, 578], [584, 658], [574, 776]],
      14,
      "glass",
      PAL.pitGlowDeep,
    ),
    closedSmooth(
      [[346, 776], [348, 692], [388, 626], [430, 616], [478, 636], [506, 700], [496, 776]],
      12,
      "glass",
      PAL.pitGlowMid,
    ),
    // Subtle crater floor horizon crease tying cleanly into the sand bed
    stroke([[246, 782], [626, 782]], "foundation", PAL.crackInk),
    // Exposed roots clinging beneath west crater rim
    stroke([[242, 384], [258, 412], [254, 434]], "foundation", PAL.timberDk),
    stroke([[248, 396], [268, 422]], "foundation", PAL.timberMid),
  );

  return group(...parts);
}

// ── 3. Fifth Cylinder Hulk (Embedded!), Jade Smelter & Ingot Stack ───────────
function drawCraterFloorAndSmelter() {
  const parts = [];

  // Grounded pit floor bench apron (flush with vertical crater walls 246..626, zero side wings!)
  parts.push(
    shape(
      [[246, 766], [312, 762], [412, 764], [520, 762], [626, 766], [626, 782], [246, 782]],
      "foundation",
      "#302a25",
    ),
  );

  // ── Tilted Open Fifth Cylinder Hulk — embedded CLEANLY inside west crater cliff earth (`x >= 246`)! ──
  // Clipped flush at x=246 so zero hull or clay tab sticks left into exterior strata!
  parts.push(
    shape([[246, 664], [316, 688], [298, 752], [246, 734]], "metal", PAL.steelAbyss),
    shape([[246, 682], [312, 708], [304, 738], [246, 716]], "metal", PAL.steelDk),
    // Highlighted metallic hull ribs catching pale-jade furnace bounce
    stroke([[246, 664], [318, 688]], "metal", PAL.flameOuter),
    stroke([[246, 678], [314, 702]], "metal", PAL.steelLt),
    stroke([[260, 669], [248, 734]], "metal", PAL.steelAbyss),
    stroke([[282, 677], [268, 742]], "metal", PAL.steelMid),
    stroke([[302, 685], [288, 748]], "metal", PAL.steelAbyss),
    // Glowing hollow mouth with soft translucent aura (ZERO comic black spark ticks!)
    shape(ring(310, 720, 22, 42), "glass", PAL.pitGlowMid),
    shape(ring(306, 720, 15, 34), "metal", PAL.steelMid),
    shape(ring(306, 720, 11, 27), "interior", PAL.pitGlowDk),
    shape(ring(308, 720, 7.5, 19), "interior", PAL.pitGlowLt),
    shape(ring(310, 721, 4.0, 10), "metal", PAL.flameCore),
    // Flush west crater wall bank overlapping buried rear shoulder cleanly above floor level!
    shape(
      [[246, 568], [254, 622], [260, 668], [262, 716], [258, 756], [268, 776], [246, 776]],
      "foundation",
      PAL.earthAbyss,
    ),
    stroke([[254, 622], [260, 668], [262, 716], [258, 756], [268, 776]], "foundation", PAL.clayWarm),
    // Unscrewed iron hatch lying askew in foreground sand
    shape(ring(282, 768, 17, 7.5), "metal", PAL.steelDk),
    shape(ring(282, 766, 12.5, 5), "metal", PAL.steelMid),
    stroke(ring(282, 765, 8.5, 3.2), "metal", PAL.steelAbyss),
  );

  // ── Blue-Green Clinker Dust Mound (cleanly between cylinder & Leg 1 at x: 318..352) ──
  parts.push(
    closedSmooth(
      [[318, 780], [326, 760], [338, 750], [348, 762], [354, 780]],
      6,
      "foundation",
      PAL.clinkerDk,
    ),
    closedSmooth(
      [[324, 779], [332, 758], [342, 758], [348, 779]],
      5,
      "foundation",
      PAL.clinkerMid,
    ),
    stroke([[329, 768], [337, 760], [344, 768]], "interior", PAL.clinkerLt),
  );

  // ── Milk-Can Aluminium Smelter Furnace (fx = 428 — clears Leg 1 at 368 & Leg 2 at 464!) ──
  const fx = 428;
  const fy = 774;

  parts.push(
    // Soft radial jade-gold furnace glow halo (replaces comic black spark ticks!)
    shape(ring(fx, fy - 76, 36, 46), "glass", PAL.pitGlowGold),
    // Soft glowing ground apron beneath crucible
    closedSmooth(
      [[fx - 30, fy + 2], [fx, fy - 6], [fx + 30, fy + 2], [fx + 20, fy + 7], [fx - 20, fy + 7]],
      7,
      "interior",
      PAL.pitGlowDk,
    ),
    // Grounded tripod legs holding milk-can furnace
    taperedBeam([fx - 20, fy + 2], [fx - 13, fy - 36], 3.0, 2.0, PAL.steelMid, PAL.steelAbyss, PAL.steelLt),
    taperedBeam([fx + 20, fy + 2], [fx + 13, fy - 36], 3.0, 2.0, PAL.steelLt, PAL.steelAbyss, PAL.steelBright),
    // Faceted cylindrical crucible ("milk-can")
    shape(
      [[fx - 19, fy - 20], [fx - 17, fy - 56], [fx - 11, fy - 66], [fx + 11, fy - 66], [fx + 17, fy - 56], [fx + 19, fy - 20]],
      "metal",
      PAL.steelDk,
    ),
    shape(
      [[fx - 5, fy - 66], [fx + 11, fy - 66], [fx + 17, fy - 56], [fx + 19, fy - 20], [fx + 4, fy - 20]],
      "metal",
      PAL.steelMid,
    ),
    // Molten jade fire slit band
    shape(box(fx - 11, fy - 42, 22, 10), "interior", PAL.flameOuter),
    shape(box(fx - 7, fy - 40, 14, 6), "metal", PAL.flameCore),
    // Incandescent pale-jade / blue-white Martian flame tongues
    closedSmooth(
      [[fx - 14, fy - 65], [fx - 11, fy - 86], [fx - 1, fy - 106], [fx + 7, fy - 84], [fx + 14, fy - 96], [fx + 13, fy - 65]],
      6,
      "interior",
      PAL.pitGlowLt,
    ),
    closedSmooth(
      [[fx - 9, fy - 66], [fx - 5, fy - 84], [fx + 1, fy - 99], [fx + 8, fy - 81], [fx + 9, fy - 66]],
      5,
      "interior",
      PAL.flameCore,
    ),
    closedSmooth(
      [[fx - 4, fy - 67], [fx, fy - 86], [fx + 4, fy - 67]],
      4,
      "metal",
      PAL.flameTip,
    ),
  );

  // ── Stacked Untarnished White Aluminium Ingots (x: 504..558, clear of Legs 3 & 4!) ──
  const ingotRow = (x0, y0, n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const ix = x0 + i * 18;
      out.push(
        shape(box(ix, y0, 16, 6.5), "metal", PAL.steelMid),
        shape([[ix, y0], [ix + 3, y0 - 3], [ix + 19, y0 - 3], [ix + 16, y0]], "metal", PAL.ingotWhite),
        shape([[ix + 16, y0], [ix + 19, y0 - 3], [ix + 19, y0 + 3.5], [ix + 16, y0 + 6.5]], "metal", PAL.steelLt),
      );
    }
    return group(...out);
  };
  parts.push(
    ingotRow(504, 772, 3),
    ingotRow(513, 763, 2),
    ingotRow(522, 754, 1),
    // Subtle bone fragments along floor shadow edge
    stroke([[470, 776], [482, 773], [492, 776]], "interior", PAL.stuccoLt),
  );

  return group(...parts);
}

// ── 4. Deserted 100-ft Tripod (Rounded Cowl + Sinuous Limbs!) & 5-Legged Spider ─
function drawTripodAndHandlingMachine() {
  const parts = [];

  // ── Towering Deserted Fighting-Machine (100-ft Tripod) solidly grounded on rim earth! ──
  const tx = 166;
  const ty = 136;
  const tripodLegs = [
    { hip: [tx - 16, ty + 20], knee: [tx - 48, 250], foot: [84, LEFT_RIM_Y], lit: PAL.steelDk, dk: PAL.steelAbyss, hi: PAL.steelMid, w: 6.2 },
    { hip: [tx - 6, ty + 24], knee: [tx - 24, 258], foot: [150, LEFT_RIM_Y], lit: PAL.steelMid, dk: PAL.steelAbyss, hi: PAL.steelBright, w: 6.8 },
    { hip: [tx + 18, ty + 22], knee: [tx + 62, 238], foot: [218, LEFT_RIM_Y], lit: PAL.steelLt, dk: PAL.steelDk, hi: PAL.steelBright, w: 7.2 },
  ];
  for (const leg of tripodLegs) {
    parts.push(
      taperedBeam(leg.hip, leg.knee, leg.w, leg.w * 0.68, leg.lit, leg.dk, leg.hi),
      taperedBeam(leg.knee, leg.foot, leg.w * 0.66, 3.0, leg.lit, leg.dk, leg.hi),
      shape(ring(leg.knee[0], leg.knee[1], leg.w * 0.92, leg.w * 0.88), "metal", leg.dk),
      shape(ring(leg.knee[0] + 1.2, leg.knee[1] - 1.2, leg.w * 0.45, leg.w * 0.42), "metal", PAL.steelBright),
      // Wide splayed footing pad embedded smoothly with clay collar
      shape(box(leg.foot[0] - 10, leg.foot[1] - 4, 20, 6), "metal", leg.dk),
      shape(box(leg.foot[0] - 13, leg.foot[1] + 1, 26, 3), "foundation", PAL.clayWarm),
    );
  }

  // Rear empty woven metallic cage/basket slung behind cowl
  parts.push(
    shape([[tx - 33, ty + 6], [tx - 10, ty + 14], [tx - 14, ty + 48], [tx - 39, ty + 41]], "metal", PAL.steelDk),
    stroke([[tx - 31, ty + 16], [tx - 12, ty + 22]], "metal", PAL.steelMid),
    stroke([[tx - 34, ty + 28], [tx - 13, ty + 34]], "metal", PAL.steelMid),
    stroke([[tx - 24, ty + 10], [tx - 26, ty + 45]], "metal", PAL.steelAbyss),
  );

  // Gleaming Rounded Wellsian Hooded Cowl Carapace (NO boxy snout!)
  const tentA = smooth([[tx + 4, ty + 24], [tx + 14, ty + 46], [tx + 4, ty + 72], [tx + 14, ty + 96], [tx + 8, ty + 108]], 5, false);
  const tentB = smooth([[tx - 8, ty + 26], [tx - 16, ty + 52], [tx - 6, ty + 78], [tx - 12, ty + 98]], 5, false);
  parts.push(
    // Thicker sinuous articulated whip tentacles draping beneath hood
    shape(ribbon(tentA, 4.6, 1.3), "metal", PAL.steelAbyss),
    shape(ribbon(tentA.map((p) => [p[0] - 0.8, p[1] - 0.8]), 2.0, 0.5), "metal", PAL.steelLt),
    shape(ribbon(tentB, 4.2, 1.2), "metal", PAL.steelDk),
    shape(ribbon(tentB.map((p) => [p[0] - 0.7, p[1] - 0.7]), 1.8, 0.4), "metal", PAL.steelMid),
    // Outer sweeping rounded metallic dome/cowl shell
    closedSmooth(
      [
        [tx - 30, ty + 22],
        [tx - 34, ty - 10],
        [tx - 14, ty - 34],
        [tx + 18, ty - 32],
        [tx + 38, ty - 12],
        [tx + 40, ty + 12],
        [tx + 24, ty + 30],
        [tx - 2, ty + 32],
      ],
      7,
      "metal",
      PAL.steelDk,
    ),
    // Burnished sunlit upper dome highlight panel
    closedSmooth(
      [
        [tx - 8, ty - 30],
        [tx + 18, ty - 28],
        [tx + 35, ty - 10],
        [tx + 34, ty + 10],
        [tx + 18, ty + 20],
        [tx + 8, ty - 2],
      ],
      6,
      "metal",
      PAL.steelLt,
    ),
    stroke([[tx + 6, ty - 26], [tx + 28, ty - 12], [tx + 32, ty + 10]], "metal", PAL.steelBright),
    // Recessed oval optical visor & pale-jade bounce glint
    closedSmooth([[tx + 8, ty - 14], [tx + 28, ty - 10], [tx + 29, ty + 4], [tx + 10, ty + 6]], 5, "interior", "#182026"),
    shape(ring(tx + 20, ty - 3, 3.6, 2.5), "metal", PAL.flameOuter),
    shape(ring(tx + 21, ty - 4, 1.4, 1.0), "metal", PAL.flameTip),
    // Sleek angled Heat-Ray projector lens housing tucked flush beneath cowl cheek
    closedSmooth([[tx + 16, ty + 10], [tx + 34, ty + 14], [tx + 38, ty + 22], [tx + 20, ty + 22]], 4, "metal", PAL.steelAbyss),
    shape(ring(tx + 35, ty + 18, 3.0, 4.2), "glass", PAL.steelBright),
  );

  // ── Hero Five-Legged Spider Handling-Machine (ALL 5 feet have clear, unobstructed rectangular footpads!) ──
  const sx = 496;
  const sy = 626;
  const spiderLegs = [
    // 1. Far-left leg grounded cleanly in open crater earth at x=368 (38px LEFT of smelter stand at 406!)
    { hip: [sx - 24, sy + 6], knee: [394, 606], foot: [368, 774], lit: PAL.steelMid, dk: PAL.steelAbyss, hi: PAL.steelBright },
    // 2. Inner-left leg cleanly right of smelter stand (450 -> 464)
    { hip: [sx - 14, sy + 12], knee: [456, 688], foot: [464, 776], lit: PAL.steelDk, dk: PAL.steelAbyss, hi: PAL.steelLt },
    // 3. Center-front leg in open lane between Leg 2 & ingots (504)
    { hip: [sx, sy + 14], knee: [482, 704], foot: [488, 778], lit: PAL.steelLt, dk: PAL.steelDk, hi: PAL.steelBright },
    // 4. Inner-right leg cleanly right of ingots (558 -> 572)
    { hip: [sx + 16, sy + 10], knee: [554, 672], foot: [572, 776], lit: PAL.steelLt, dk: PAL.steelDk, hi: PAL.steelBright },
    // 5. Far-right outer leg cleanly on crater floor (28px left of retaining wall 626)
    { hip: [sx + 24, sy + 2], knee: [574, 616], foot: [598, 774], lit: PAL.steelBright, dk: PAL.steelDk, hi: PAL.ingotWhite },
  ];
  for (const leg of spiderLegs) {
    parts.push(
      taperedBeam(leg.hip, leg.knee, 4.4, 2.9, leg.lit, leg.dk, leg.hi),
      taperedBeam(leg.knee, leg.foot, 2.8, 1.8, leg.lit, leg.dk, leg.hi),
      shape(ring(leg.knee[0], leg.knee[1], 4.2, 4.2), "metal", leg.dk),
      shape(ring(leg.knee[0] + 0.8, leg.knee[1] - 0.8, 1.9, 1.9), "metal", PAL.steelBright),
      // Matching wide splayed rectangular footpad clearly visible on crater floor!
      shape(box(leg.foot[0] - 6, leg.foot[1] - 2.5, 12, 4.5), "metal", leg.dk),
      shape(box(leg.foot[0] - 5, leg.foot[1] - 2.5, 10, 1.8), "metal", PAL.steelLt),
    );
  }

  // Articulated tapered metallic gripping pincer arm (replaces thin Y-wire!)
  const grabPts = smooth([[sx + 10, sy + 10], [520, 674], [528, 718]], 5, false);
  parts.push(
    shape(ribbon(grabPts, 3.8, 1.9), "metal", PAL.steelAbyss),
    shape(ribbon(grabPts.map((p) => [p[0] - 0.7, p[1] - 0.7]), 1.7, 0.7), "metal", PAL.steelLt),
    shape(ribbon([[528, 718], [520, 732]], 2.1, 0.8), "metal", PAL.ingotWhite),
    shape(ribbon([[528, 718], [537, 731]], 2.1, 0.8), "metal", PAL.ingotWhite),
  );

  // Squat faceted metallic spider carapace + curved glass Martian driver dome
  parts.push(
    closedSmooth(
      [[sx - 28, sy + 4], [sx - 22, sy - 18], [sx + 2, sy - 24], [sx + 24, sy - 16], [sx + 28, sy + 4], [sx + 14, sy + 16], [sx - 14, sy + 16]],
      6,
      "metal",
      PAL.steelDk,
    ),
    closedSmooth(
      [[sx - 22, sy + 8], [sx - 16, sy + 2], [sx + 18, sy + 2], [sx + 22, sy + 8], [sx + 12, sy + 15], [sx - 12, sy + 15]],
      5,
      "metal",
      PAL.steelAbyss,
    ),
    stroke([[sx - 18, sy + 11], [sx, sy + 13], [sx + 18, sy + 11]], "metal", PAL.steelMid),
    // Sleek shadowed armored cowl housing with menacing metallic lens slit
    closedSmooth([[sx - 13, sy - 16], [sx + 14, sy - 16], [sx + 17, sy - 7], [sx - 13, sy - 7]], 4, "metal", "#1b232a"),
    shape([[sx - 9, sy - 13], [sx + 11, sy - 13], [sx + 12, sy - 9.5], [sx - 9, sy - 9.5]], "interior", "#223b37"),
    shape([[sx - 5, sy - 12], [sx + 8, sy - 12], [sx + 9, sy - 10.2], [sx - 5, sy - 10.2]], "glass", PAL.flameOuter),
    shape(box(sx + 1, sy - 11.7, 4.5, 1.3), "metal", PAL.flameTip),
    stroke([[sx - 10, sy - 15], [sx + 11, sy - 15]], "metal", PAL.steelLt),
  );

  // Iconic LONG SINUOUS PROBE TENTACLE arcing cleanly up into the Triangular Peep-Hole Slit!
  const probePts = smooth(
    [
      [sx + 20, sy - 12],
      [sx + 62, sy - 64],
      [sx + 94, sy - 116],
      [sx + 114, sy - 164],
      [PEEP_CX - 14, PEEP_Y + 6],
      [PEEP_CX + 14, PEEP_Y + 2],
      [PEEP_CX + 34, PEEP_Y + 12],
    ],
    6,
    false,
  );
  parts.push(
    shape(ribbon(probePts, 4.2, 1.3), "metal", PAL.steelAbyss),
    shape(ribbon(probePts.map((p) => [p[0] - 0.8, p[1] - 0.9]), 2.1, 0.5), "metal", PAL.steelLt),
    shape(ribbon([[PEEP_CX + 34, PEEP_Y + 12], [PEEP_CX + 44, PEEP_Y + 7]], 1.8, 0.6), "metal", PAL.steelBright),
    shape(ribbon([[PEEP_CX + 34, PEEP_Y + 12], [PEEP_CX + 42, PEEP_Y + 20]], 1.8, 0.6), "metal", PAL.steelBright),
  );

  return group(...parts);
}

// ── 5. genuinely Shattered First Villa & Grounded Pit Rim Laurel Shrubbery ───
function drawShatteredFirstVillaAndRim() {
  return group(
    // Jagged collapsed red-brick gable wall (ZERO intact lit shed, ZERO stray diagonal crease!)
    shape(
      [
        [14, LEFT_RIM_Y],
        [14, 266],
        [34, 248],
        [52, 262],
        [68, 250],
        [86, 272],
        [102, 286],
        [116, 314],
        [134, 336],
        [146, 356],
        [142, LEFT_RIM_Y],
      ],
      "masonry",
      PAL.brickDk,
      "brick",
    ),
    // Highlighted stepped brick variation across shattered facade (muted terracotta shifts!)
    shape(box(20, 278, 16, 8), "masonry", PAL.brickMid),
    shape(box(38, 294, 15, 8), "masonry", shade(PAL.brickDk, 1.12)),
    shape(box(22, 314, 17, 8), "masonry", PAL.brickMid),
    shape(box(90, 322, 16, 8), "masonry", shade(PAL.brickDk, 1.14)),
    shape(box(106, 340, 14, 8), "masonry", PAL.brickAbyss),
    stroke([[14, 266], [34, 248], [52, 262], [68, 250], [86, 272], [102, 286], [116, 314], [134, 336], [146, 356]], "masonry", PAL.brickLt),
    // Dark gutted unlit interior cavity & shattered roof rafters sticking into dusk sky
    shape([[30, 278], [78, 278], [108, 328], [116, 368], [30, 368]], "interior", "#221b18"),
    // Splintered broken rafters dangling into ruined interior
    stroke([[28, 256], [76, 298]], "masonry", PAL.timberDk),
    stroke([[60, 258], [104, 318]], "masonry", PAL.timberMid),
    stroke([[36, 310], [88, 304]], "masonry", PAL.timberDk),
    // Broken dark unlit ground-floor doorway & smashed window frame
    shape(box(38, 322, 22, 46), "interior", "#181311"),
    shape(box(72, 292, 22, 26), "interior", "#181311"),
    stroke([[72, 306], [94, 306]], "masonry", PAL.stuccoDk),
    stroke([[82, 292], [82, 312]], "masonry", PAL.timberMid),
    // Collapsed fallen brickwork rubble mound heaped cleanly against shattered wall base
    closedSmooth([[18, 368], [46, 344], [84, 338], [122, 348], [146, 368]], 6, "foundation", PAL.brickAbyss),
    shape([[56, 354], [72, 346], [84, 356], [68, 364]], "masonry", PAL.brickMid),
    shape([[88, 350], [102, 344], [112, 354], [98, 362]], "masonry", PAL.stuccoDk),
    // Solid intact earth shelf beneath tripod feet
    shape([[14, 368], [244, 368], [248, 384], [14, 384]], "foundation", PAL.clayWarm),
    // Crushed Laurel Shrubbery clinging behind/beside crater brink
    foliageClump(176, 362, 30, 16, 701, PAL.laurelDk, PAL.laurelMid, PAL.laurelLt),
    foliageClump(212, 356, 32, 18, 702, PAL.laurelDk, PAL.laurelMid, PAL.laurelLt),
    foliageClump(242, 364, 22, 13, 703, PAL.laurelDk, PAL.laurelMid, PAL.laurelLt),
  );
}

// ── 6. Ruined Victorian Slate Gable, Coursed Retaining Wall & Peep-Hole Slit ──
function drawWhiteHouseShellAndGable() {
  const parts = [
    // Ruined hipped Victorian slate roof (crisp slate planes, ZERO convex red arch!)
    shape(
      [
        [WALL_L + 4, 356],
        [676, 304],
        [746, 248],
        [818, 224],
        [892, 236],
        [972, 286],
        [1066, 344],
        [1168, 396],
        [1168, 412],
        [WALL_L + 4, 412],
      ],
      "roof",
      PAL.slateDk,
      "horizontal",
    ),
    // Sunlit upper slate facet & crisp Victorian slate courses
    shape([[746, 248], [818, 224], [892, 236], [928, 266], [768, 266]], "roof", PAL.slateMid, "horizontal"),
    shape([[676, 304], [746, 248], [768, 266], [708, 316]], "roof", PAL.slateLt),
    stroke([[762, 250], [912, 250]], "roof", PAL.slateLt),
    stroke([[722, 284], [952, 284]], "roof", PAL.slateLt),
    stroke([[696, 316], [1004, 316]], "roof", PAL.slateLt),
    stroke([[676, 344], [1062, 344]], "roof", PAL.slateMid),

    // Coursed Victorian brick chimney stack with visible running-bond masonry & pots!
    brickFace(894, 186, 34, 88, PAL.brickDk, 401, { courseH: 7, brickW: 12, density: 0.28 }),
    shape(box(890, 180, 42, 8), "masonry", PAL.stuccoMid),
    shape(box(899, 166, 9, 15), "masonry", PAL.brickLt),
    shape([[915, 166], [924, 168], [921, 181], [912, 180]], "masonry", PAL.brickLt),

    // Main outer stucco/brick carcass tightly enclosing Kitchen, Scullery, Stairhall, Cellar & Pantry
    // Bottom & left aligned STRICTLY to WALL_L..PANTRY_R+8, FOOT_BOT = 772 (ZERO cantilever gap!)
    shape(
      [
        [WALL_L, 284],
        [676, 296],
        [752, 268],
        [846, 264],
        [942, 296],
        [1044, 346],
        [1164, 396],
        [1164, 568],
        [PANTRY_R + 8, 568],
        [PANTRY_R + 8, FOOT_BOT],
        [WALL_L, FOOT_BOT],
      ],
      "masonry",
      PAL.stuccoDk,
    ),
    // Ruined pitched Victorian brick gable cutaway showing inner coursed masonry & attic truss!
    brickFace(674, 288, 224, 82, PAL.brickDk, 402, { courseH: 8, brickW: 16, density: 0.24 }),
    // Re-clip pitched gable silhouette cleanly with stepped broken slate eaves & attic darkness
    shape([[674, 286], [768, 250], [894, 262], [894, 290], [744, 290], [674, 336]], "roof", PAL.slateDk, "horizontal"),
    // Splintered Victorian timber gable rafters & ridge beam silhouetted under breached roof
    shape([[674, 344], [786, 272], [894, 288], [894, 300], [786, 284], [674, 356]], "masonry", PAL.timberDk),
    stroke([[746, 264], [798, 330]], "masonry", PAL.timberMid),
    stroke([[806, 266], [858, 336]], "masonry", PAL.timberDk),
    // Visible attic stovepipe flue chase angling cleanly into the brick chimney stack base!
    shape([[714, 368], [724, 368], [898, 264], [898, 252]], "metal", "#363a42"),
    stroke([[720, 368], [898, 260]], "metal", PAL.steelMid),
    // Grounded principal attic rafter anchored solidly from brick gable/chimney (894,274) into east wall plate (1164,396)
    shape([[894, 274], [1044, 345], [1164, 396], [1164, 405], [1041, 353], [894, 283]], "masonry", PAL.timberDk),
    stroke([[894, 275], [1043, 346], [1164, 397]], "masonry", PAL.timberLt),
    // Vertical queen-post timber struts seated solidly from rafter underside onto Scullery ceiling plate (y=396)
    shape(box(976, 321, 6, SCULL_TOP - 321), "masonry", PAL.timberDk),
    stroke([[977, 322], [977, SCULL_TOP]], "masonry", PAL.timberMid),
    shape(box(1062, 360, 6, SCULL_TOP - 360), "masonry", PAL.timberDk),
    stroke([[1063, 361], [1063, SCULL_TOP]], "masonry", PAL.timberMid),
    // Subtle aged-limewash weathered exterior render patches hugging the exterior gable eaves ("RUINED WHITE HOUSE")
    shape([[674, 290], [728, 290], [716, 304], [696, 310], [684, 326], [674, 328]], "masonry", "#cbbba4"),
    stroke([[728, 290], [716, 304], [696, 310], [684, 326]], "masonry", PAL.stuccoDk),
    shape([[858, 289], [894, 289], [894, 326], [876, 320], [866, 304]], "masonry", "#cbbba4"),
    stroke([[858, 289], [866, 304], [876, 320], [894, 326]], "masonry", PAL.stuccoDk),

    // ── Continuous SOLID left crater-facing brick retaining wall (WALL_L=626..WALL_R=674, y: 284..772!) ──
    // Descends straight and solidly into the continuous basement footing — ZERO dangling pier!
    brickFace(WALL_L, 284, WALL_R - WALL_L, FOOT_BOT - 284, PAL.brickDk, 403, { courseH: 8, brickW: 16, density: 0.28 }),
    // Clean interior plaster facing along kitchen side of wall
    shape(box(WALL_R - 6, KITCH_TOP, 6, MAIN_FLR - KITCH_TOP), "masonry", PAL.stuccoMid),
    // Cohesive earth-retaining lower damp masonry along basement section of brick wall
    brickFace(WALL_L, BASE_TOP, WALL_R - WALL_L, FOOT_BOT - BASE_TOP, PAL.brickAbyss, 412, {
      courseH: 8,
      brickW: 16,
      density: 0.26,
      shifts: ["#4a251d", "#6a382c", "#512a22"],
    }),
    // Clean brick face highlight strip along sheared crater edge (NO orphaned horizontal beam bar sticking out!)
    stroke([[WALL_L + 1, 284], [WALL_L + 1, FOOT_BOT]], "masonry", PAL.brickLt),
    // Weathered peeling aged-limewash stucco render along exterior west wall (echoing "RUINED WHITE HOUSE")
    shape([[WALL_L + 1, 285], [662, 285], [658, 302], [644, 314], [636, 332], [WALL_L + 1, 334]], "masonry", "#cbbba4"),
    stroke([[662, 285], [658, 302], [644, 314], [636, 332]], "masonry", PAL.stuccoDk),
    shape([[WALL_L + 1, 356], [644, 358], [648, 372], [638, 386], [WALL_L + 1, 388]], "masonry", "#cbbba4"),
    stroke([[644, 358], [648, 372], [638, 386]], "masonry", PAL.stuccoDk),
    shape([[WALL_L + 1, 488], [638, 490], [642, 510], [632, 522], [WALL_L + 1, 520]], "masonry", "#cbbba4"),
    stroke([[638, 490], [642, 510], [632, 522]], "masonry", PAL.stuccoDk),

    // ── GENUINE NARROW TRIANGULAR PEEP-HOLE SLIT (no oversized white sticker!) ──
    // Timber lintel wedged strictly FLUSH inside the wall (626..674, ZERO left/right overhang!)
    shape(box(WALL_L + 1, 422, WALL_R - WALL_L - 2, 8), "masonry", PAL.timberDk),
    stroke([[WALL_L + 2, 424], [WALL_R - 2, 424]], "masonry", PAL.timberLt),
    // Dark jagged rubble surround framing the narrow triangular aperture
    shape([[WALL_L, 430], [WALL_R, 434], [WALL_R, 464], [WALL_L, 458]], "masonry", PAL.brickAbyss),
    // Crisp glowing narrow TRIANGULAR slit opening!
    shape([[WALL_L + 4, 454], [PEEP_CX + 6, 432], [WALL_R + 1, 456]], "interior", PAL.beamBright),
    shape([[WALL_L + 8, 453], [PEEP_CX + 5, 436], [WALL_R - 1, 454]], "interior", "#fff9e6"),
    stroke([[WALL_L + 4, 454], [PEEP_CX + 6, 432]], "interior", PAL.beamWarm),
    stroke([[PEEP_CX + 6, 432], [WALL_R + 1, 456]], "interior", PAL.beamWarm),
  ];
  return group(...parts);
}

// ── 7. Wash-up Kitchen (Warmest!), Sunbeam, Proportional Dresser & Rack ──────
function drawKitchenAndSunbeam() {
  const parts = [
    // Warm sunlit ochre-plaster walls (brightest room — Beowulf chiaroscuro!)
    shape(box(KITCH_L, KITCH_TOP, KITCH_R - KITCH_L, MAIN_FLR - KITCH_TOP), "cutaway", PAL.kitchWall),
    shape(box(KITCH_L, 460, KITCH_R - KITCH_L, MAIN_FLR - 460), "cutaway", PAL.kitchWallLit),
    // Subtle upper corner shadow depth under ceiling joists
    shape(box(KITCH_L, KITCH_TOP, KITCH_R - KITCH_L, 26), "interior", "#5c4a39"),

    // Soft translucent continuous peep-hole daylight beam crossing ENTIRE kitchen past stove onto floor & dresser!
    // Uses kind: "glass" so relief renders a delicate soft translucent light shaft (NOT harsh white cross-lines!)
    shape([[WALL_R, 432], [900, 558], [860, MAIN_FLR], [724, MAIN_FLR], [WALL_R, 456]], "glass", PAL.beamOuter),
    shape([[WALL_R, 435], [880, MAIN_FLR], [748, MAIN_FLR], [WALL_R, 454]], "glass", PAL.beamMid),
    shape([[WALL_R, 438], [848, MAIN_FLR], [768, MAIN_FLR], [WALL_R, 451]], "glass", PAL.beamLt),
    shape([[WALL_R, 441], [822, MAIN_FLR], [786, MAIN_FLR], [WALL_R, 448]], "interior", PAL.beamBright),

    // Victorian Delft blue-and-white glazed tile dado along back wall
    shape(box(KITCH_L + 4, 498, KITCH_R - KITCH_L - 8, 44), "interior", "#3b5666"),
  ];
  for (let tx = KITCH_L + 8; tx < KITCH_R - 14; tx += 16) {
    for (let ty = 500; ty < 540; ty += 14) {
      const lit = (Math.floor(tx / 16) + Math.floor(ty / 14)) % 2 === 0;
      const inBeam = tx >= 736 && tx <= 864;
      parts.push(
        shape(
          box(tx, ty, 13, 11),
          "interior",
          inBeam ? (lit ? PAL.tileBlueLit : PAL.tileWhiteLit) : (lit ? PAL.tileBlueDim : PAL.tileWhiteDim),
        ),
      );
    }
  }
  // Visible warm-oak ceiling joists across ALL 3 styles
  for (let rx = KITCH_L + 22; rx < KITCH_R - 12; rx += 34) {
    parts.push(
      shape(box(rx, KITCH_TOP, 9, 18), "masonry", PAL.timberMid),
      stroke([[rx + 1, KITCH_TOP + 17], [rx + 8, KITCH_TOP + 17]], "masonry", PAL.timberLt),
    );
  }
  parts.push(
    // Warm golden sunlit splash pool across floor & broken crockery
    shape(ring(806, MAIN_FLR - 5, 74, 7.0), "interior", PAL.beamWarm),
    shape(ring(806, MAIN_FLR - 5, 36, 4.0), "interior", PAL.beamBright),

    // Cast-iron Victorian range / hearth oven (scaled proportionally to 50px figures!)
    shape(box(696, 492, 48, 76), "metal", "#2e3239"),
    shape(box(703, 502, 34, 40), "metal", "#3f444d"),
    shape(box(709, 510, 22, 22), "interior", "#1e2024"),
    stroke([[712, 521], [728, 521]], "metal", PAL.brassGold),
    // Stovepipe runs cleanly straight UP into ceiling (connected to attic flue chase drawn in shell!)
    shape(box(714, KITCH_TOP, 10, 124), "metal", "#2a2e35"),
    stroke([[717, KITCH_TOP], [717, 492]], "metal", PAL.steelMid),
    // Cast-iron ceiling flue collar
    shape(box(711, KITCH_TOP, 16, 6), "metal", PAL.steelDk),

    // Burst mound of garden mould & shattered crockery hurled inward from crater
    closedSmooth([[KITCH_L, MAIN_FLR], [KITCH_L, 522], [698, 530], [728, 550], [748, MAIN_FLR]], 7, "foundation", PAL.clayWarm),
    closedSmooth([[KITCH_L, MAIN_FLR], [686, 540], [716, 554], [738, MAIN_FLR]], 6, "foundation", PAL.clayDeep),
    shape([[726, 560], [735, 558], [732, 565]], "interior", PAL.stuccoLt),
    shape([[740, 562], [748, 559], [750, 565]], "interior", PAL.tileWhiteLit),
  );

  // ── Pale-Green Stained Victorian Welsh Dresser (proportionally scaled plates!) ──
  const dx = 796;
  const dy = 446;
  const dw = 68;
  const dh = 122;
  parts.push(
    shape(box(dx + 3, dy + 3, dw, dh), "interior", PAL.dresserAbyss),
    shape(box(dx, dy, dw, 70), "masonry", PAL.dresserDk),
    shape(box(dx + 4, dy + 5, dw - 8, 60), "interior", "#33473a"),
    shape(box(dx + 3, dy + 24, dw - 6, 4.5), "masonry", PAL.dresserMid),
    shape(box(dx + 3, dy + 47, dw - 6, 4.5), "masonry", PAL.dresserMid),
    // Realistically scaled Delft plates (4.2px radius — clearly smaller than human head!)
    shape(ring(dx + 16, dy + 18, 4.2, 4.8), "interior", PAL.tileWhiteLit),
    shape(ring(dx + 30, dy + 18, 4.2, 4.8), "interior", PAL.tileBlueLit),
    shape(ring(dx + 44, dy + 18, 4.2, 4.8), "interior", PAL.tileWhiteLit),
    shape(ring(dx + 56, dy + 18, 4.0, 4.5), "interior", PAL.tileBlueLit),
    shape(ring(dx + 18, dy + 41, 4.5, 4.6), "interior", PAL.tileWhiteLit),
    shape(ring(dx + 34, dy + 40, 3.8, 5.2), "interior", PAL.stuccoLt),
    shape(ring(dx + 50, dy + 41, 4.2, 4.4), "interior", PAL.tileBlueLit),
    // Small copper saucepans resting cleanly on LOWER OPEN SHELF (strictly above drawers!)
    shape(ring(dx + 20, dy + 60, 4.8, 3.8), "metal", PAL.copperMid),
    shape(ring(dx + 19, dy + 59, 1.9, 1.4), "metal", PAL.copperLt),
    stroke([[dx + 25, dy + 59], [dx + 31, dy + 57]], "metal", PAL.copperLt),
    shape(ring(dx + 47, dy + 60, 5.2, 4.0), "metal", PAL.copperMid),
    shape(ring(dx + 46, dy + 59, 2.0, 1.5), "metal", PAL.copperLt),
    stroke([[dx + 52, dy + 59], [dx + 59, dy + 57]], "metal", PAL.copperLt),
    // Clean lower dresser drawers & brass knobs
    shape(box(dx - 2, dy + 70, dw + 4, 52), "masonry", PAL.dresserMid),
    shape(box(dx - 2, dy + 70, dw + 4, 5), "masonry", PAL.dresserLt),
    shape(box(dx + 4, dy + 80, 27, 14), "masonry", PAL.dresserDrawer),
    shape(box(dx + 37, dy + 80, 27, 14), "masonry", PAL.dresserDrawer),
    shape(box(dx + 4, dy + 100, 27, 15), "masonry", PAL.dresserDrawer),
    shape(box(dx + 37, dy + 100, 27, 15), "masonry", PAL.dresserDrawer),
    shape(ring(dx + 17.5, dy + 87, 1.8, 1.8), "metal", PAL.brassGold),
    shape(ring(dx + 50.5, dy + 87, 1.8, 1.8), "metal", PAL.brassGold),
    shape(ring(dx + 17.5, dy + 107.5, 1.8, 1.8), "metal", PAL.brassGold),
    shape(ring(dx + 50.5, dy + 107.5, 1.8, 1.8), "metal", PAL.brassGold),
  );

  // ── Proportionally Sized Meat-Chopper Cleaver Hanging on Mounted Wall Rack ──
  const mx = 770;
  const my = 454;
  parts.push(
    // Mounted timber utensil rail nailed firmly to back plaster wall with brass pins
    shape(box(mx - 20, my - 12, 40, 5), "masonry", PAL.timberDk),
    shape(ring(mx - 15, my - 9.5, 1.4, 1.4), "metal", PAL.brassGold),
    shape(ring(mx + 15, my - 9.5, 1.4, 1.4), "metal", PAL.brassGold),
    // Iron S-hook protruding clearly down from rack into cleaver handle ring
    shape(box(mx - 1.2, my - 8, 2.4, 6), "metal", PAL.steelAbyss),
    shape(ring(mx, my - 2, 2.0, 2.0), "metal", PAL.brassGold),
    // Compact realistic butcher's cleaver (~10×14px blade — NOT torso-sized!)
    shape(box(mx - 1.6, my - 2, 3.2, 10), "masonry", PAL.timberLt),
    shape([[mx - 2, my + 8], [mx + 8.5, my + 8], [mx + 9.5, my + 20], [mx - 2.5, my + 19]], "metal", PAL.steelBright),
    shape([[mx + 5, my + 8], [mx + 8.5, my + 8], [mx + 9.5, my + 20], [mx + 5.5, my + 19.6]], "metal", PAL.ingotWhite),
    shape(ring(mx + 6.5, my + 11, 1.0, 1.0), "interior", PAL.kitchWallLit),
  );

  // Interior coursed brick partition wall between Kitchen & Scullery with tall open doorway (y: 478..568)
  parts.push(
    brickFace(KITCH_R, KITCH_TOP, SCULL_L - KITCH_R, 110, PAL.brickDk, 404, { courseH: 8, brickW: 12, density: 0.35 }),
    shape(box(KITCH_R - 1, 474, SCULL_L - KITCH_R + 2, 5), "masonry", PAL.timberDk),
    shape(box(KITCH_R, 479, SCULL_L - KITCH_R, MAIN_FLR - 479), "interior", "#2e2624"),
    // Ajar plank kitchen-scullery door leaf
    shape([[918, 484], [924, 484], [920, MAIN_FLR - 2], [914, MAIN_FLR - 2]], "masonry", PAL.timberMid),
  );

  // Continuous clean solid floor-joist slab (y: 568..610) — OPEN stairwell gap at 974..1074!
  // Right slab extends cleanly flush to PANTRY_R + 8 (1234) directly crowning the Rear Pantry ceiling!
  parts.push(
    shape(box(WALL_R, MAIN_FLR, STAIR_OPEN_L - WALL_R, BASE_TOP - MAIN_FLR), "masonry", PAL.slabFace),
    shape(box(WALL_R, MAIN_FLR, STAIR_OPEN_L - WALL_R, 6), "masonry", PAL.timberDk),
    shape(box(WALL_R, BASE_TOP - 6, STAIR_OPEN_L - WALL_R, 6), "masonry", PAL.slabTrim),
    shape(box(STAIR_OPEN_R, MAIN_FLR, PANTRY_R + 8 - STAIR_OPEN_R, BASE_TOP - MAIN_FLR), "masonry", PAL.slabFace),
    shape(box(STAIR_OPEN_R, MAIN_FLR, PANTRY_R + 8 - STAIR_OPEN_R, 6), "masonry", PAL.timberDk),
    shape(box(STAIR_OPEN_R, BASE_TOP - 6, PANTRY_R + 8 - STAIR_OPEN_R, 6), "masonry", PAL.slabTrim),
  );

  return group(...parts);
}

// ── 8. Scullery, Grounded Stairs, Deep Coal Cellar & Open-Arch Rear Pantry ────
function drawSculleryPantryAndCellar() {
  const parts = [
    // Cooler mid-shadow Scullery walls (contrasting warm Kitchen & dark Cellar!)
    shape(box(SCULL_L, SCULL_TOP, SCULL_R - SCULL_L, MAIN_FLR - SCULL_TOP), "cutaway", PAL.scullWall),
    shape(box(SCULL_L + 4, 466, SCULL_R - SCULL_L - 8, MAIN_FLR - 466), "cutaway", PAL.scullWallLit),
    shape(box(SCULL_L, SCULL_TOP, SCULL_R - SCULL_L, 10), "masonry", PAL.timberMid),

    // Fanlight window tucked cleanly BELOW label band (y: 468..494)
    shape(box(982, 468, 48, 24), "interior", PAL.skyAmber),
    stroke([[1006, 468], [1006, 492]], "masonry", PAL.timberDk),
    stroke([[982, 480], [1030, 480]], "masonry", PAL.timberDk),

    // Brick Washing Copper Boiler resting flush on solid slab (x: 924..968) with iron flue pipe!
    brickFace(924, 514, 44, 54, PAL.brickMid, 405, { courseH: 7, brickW: 12, density: 0.36 }),
    shape(box(920, 510, 52, 6), "masonry", PAL.stuccoMid),
    closedSmooth([[928, 510], [946, 498], [964, 510]], 6, "metal", PAL.copperMid),
    stroke([[936, 504], [950, 501]], "metal", PAL.copperLt),
    shape(box(936, 542, 20, 22), "interior", "#1e1816"),
    // Copper boiler flue rising cleanly to scullery ceiling
    shape(box(958, SCULL_TOP + 10, 6, 100), "metal", "#30343a"),

    // Grounded timber safety rail framing the open stairwell head (x: 974..1074)
    shape(box(974, 540, 4, 28), "masonry", PAL.timberDk),
    shape(box(1066, 540, 4, 28), "masonry", PAL.timberDk),
    shape(box(974, 540, 96, 4), "masonry", PAL.timberLt),
    stroke([[998, 544], [998, MAIN_FLR]], "masonry", PAL.timberMid),
    stroke([[1022, 544], [1022, MAIN_FLR]], "masonry", PAL.timberMid),
    stroke([[1046, 544], [1046, MAIN_FLR]], "masonry", PAL.timberMid),

    // Deep Limestone Sink & Authentic Cast-Iron Victorian Pitcher Pump (flange, spout & fulcrum!)
    shape(box(1080, 528, 46, 15), "masonry", PAL.stuccoMid),
    shape(box(1084, 531, 38, 9), "interior", "#2e3c44"),
    shape(box(1085, 543, 6, 25), "masonry", PAL.stuccoDk),
    shape(box(1115, 543, 6, 25), "masonry", PAL.stuccoDk),
    // Cast-iron pump column mounted on flanged rim baseplate
    shape(box(1108, 523, 18, 5), "metal", PAL.steelAbyss),
    shape(box(1112, 492, 10, 31), "metal", PAL.steelDk),
    shape(box(1110, 476, 14, 17), "metal", PAL.steelMid),
    // Domed cap & cast fulcrum pivot lug
    shape(ring(1117, 475, 8.5, 4.5), "metal", PAL.steelLt),
    shape(box(1123, 472, 6, 7), "metal", PAL.steelAbyss),
    shape(ring(1126, 475, 2.0, 2.0), "metal", PAL.brassGold),
    // Curved overhanging cast-iron spout emptying into stone sink basin!
    closedSmooth([[1110, 488], [1096, 489], [1090, 499], [1094, 502], [1100, 495], [1110, 495]], 4, "metal", PAL.steelLt),
    shape(ring(1092, 508, 1.3, 2.1), "glass", PAL.tileBlueLit),
    // Sculpted pivoting lever handle with teardrop counterweight grip extending naturally from fulcrum pin!
    shape(ribbon([[1126, 475], [1135, 481], [1142, 497]], 3.6, 2.4), "metal", PAL.steelDk),
    shape(ring(1142, 498, 2.6, 3.6), "metal", PAL.steelLt),

    // Aborted Two-Foot Hatchet Escape Dig at east scullery wall (breached brick notch + clay + spoil + hatchet!)
    shape([[1128, MAIN_FLR], [1128, 534], [1135, 525], [1146, 522], [1152, 527], [1152, MAIN_FLR]], "masonry", PAL.brickDk),
    shape([[1132, MAIN_FLR], [1132, 537], [1138, 529], [1148, 528], [1152, 533], [1152, MAIN_FLR]], "foundation", PAL.clayDeep),
    shape([[1137, MAIN_FLR], [1138, 540], [1146, 534], [1152, 539], [1152, MAIN_FLR]], "foundation", "#261d19"),
    // Jagged broken half-bricks bordering the breached escape hole
    shape(box(1126, 534, 6, 5), "masonry", PAL.brickMid),
    shape(box(1131, 526, 7, 5), "masonry", PAL.brickLt),
    shape(box(1127, 547, 5, 5), "masonry", PAL.brickMid),
    // Pick-struck concentric earth strata marks inside dig cavity
    stroke([[1136, 542], [1144, 534], [1151, 538]], "foundation", PAL.sandOchre),
    stroke([[1139, 550], [1146, 543], [1151, 546]], "foundation", PAL.clayWarm),
    // Excavated spoil dirt & fallen brick shards heaped on scullery floor
    shape([[1120, MAIN_FLR], [1130, 556], [1142, 554], [1152, MAIN_FLR]], "foundation", PAL.sandOchre),
    shape(box(1126, 562, 6, 4), "masonry", PAL.brickMid),
    shape(box(1136, 560, 5, 4), "masonry", PAL.brickLt),
    // Small leaning iron hatchet resting against the breached hole
    stroke([[1127, MAIN_FLR - 1], [1136, 540]], "masonry", PAL.timberLt),
    shape([[1134, 538], [1141, 536], [1142, 543], [1135, 542]], "metal", PAL.steelLt),

    // ── COHERENT SHARED-FLOOR BASEMENT LEVEL (BASE_TOP = 610, BASE_FLR = 754) ──

    // 1. Deep Shadowy Coal Cellar (`x: 674..956`, `y: 610..754`) — genuinely darkest room!
    // Uses dark soot-brick shifts (NO bright pink bricks popping inside the dark cellar!)
    brickFace(CELLAR_L, BASE_TOP, CELLAR_R - CELLAR_L, BASE_FLR - BASE_TOP, PAL.cellarWall, 406, {
      courseH: 9,
      brickW: 18,
      density: 0.28,
      shifts: ["#221d1a", "#38302b", "#322a25", "#3f352f"],
    }),
    // Soft warm amber doorway bounce illuminating the kneeling Narrator & catching anthracite glints!
    shape([[CELLAR_R, 672], [CELLAR_R, BASE_FLR], [748, BASE_FLR], [842, 682]], "interior", PAL.cellarGlow),
    shape([[CELLAR_R, 684], [CELLAR_R, BASE_FLR], [802, BASE_FLR], [876, 694]], "interior", PAL.pantryWall),
    ...times(7, (i) => shape(box(CELLAR_L + 14 + i * 38, BASE_TOP, 10, 11), "masonry", PAL.timberMid)),

    // Brick partition wall separating Coal Cellar & Stairhall WITH open doorway (`y: 668..754`)!
    brickFace(CELLAR_R - 8, BASE_TOP, 12, 58, PAL.brickDk, 407, { courseH: 7, brickW: 12, density: 0.26 }),
    shape(box(CELLAR_R - 10, 664, 16, 6), "masonry", PAL.timberDk),

    // Heavy wooden Coal-Cellar Door hinged inside open doorway, FLUSH ON BASE_FLR = 754!
    shape(box(918, 670, 34, BASE_FLR - 670), "masonry", PAL.timberMid),
    stroke([[929, 670], [929, BASE_FLR]], "masonry", PAL.timberDk),
    stroke([[941, 670], [941, BASE_FLR]], "masonry", PAL.timberDk),
    stroke([[918, 688], [952, 688]], "masonry", PAL.timberLt),
    stroke([[918, 736], [952, 736]], "masonry", PAL.timberLt),
    shape(box(920, 704, 13, 4.5), "metal", PAL.steelLt),
    shape(ring(925, 706, 2.2, 2.2), "metal", PAL.steelBright),

    // Natural Crushed Anthracite Coal Heap (small overlapping rounded/faceted cobbles + cross-hatch!)
    closedSmooth(
      [[694, BASE_FLR], [706, 718], [732, 688], [768, 674], [808, 684], [840, 712], [860, BASE_FLR]],
      8,
      "foundation",
      PAL.coalAbyss,
      "cross",
    ),
    ...(() => {
      const rnd = dice(1409);
      const shades = ["#171c22", "#1e242d", "#262e39", "#2f3947", "#384454"];
      const cobbles = [];
      const rows = [
        { y: 681, x0: 754, x1: 794, step: 10, rx: 4.8, ry: 3.6 },
        { y: 689, x0: 738, x1: 810, step: 10.5, rx: 5.4, ry: 4.0 },
        { y: 699, x0: 724, x1: 826, step: 11.2, rx: 5.8, ry: 4.3 },
        { y: 711, x0: 714, x1: 838, step: 11.8, rx: 6.2, ry: 4.6 },
        { y: 723, x0: 706, x1: 845, step: 12.2, rx: 6.6, ry: 4.8 },
        { y: 735, x0: 701, x1: 850, step: 12.5, rx: 6.9, ry: 5.0 },
        { y: 746, x0: 699, x1: 852, step: 12.5, rx: 6.8, ry: 4.6 },
      ];
      for (const row of rows) {
        for (let cx = row.x0 + rnd(-2, 2); cx <= row.x1; cx += row.step) {
          const jitterX = cx + rnd(-2.0, 2.0);
          const jitterY = Math.min(BASE_FLR - 4, row.y + rnd(-2.0, 2.0));
          const t = (jitterX - 776) / 81;
          const yMin = BASE_FLR - Math.max(0, 1 - t * t) * 78 + 2.5;
          if (jitterY < yMin) continue;
          const rx = row.rx * rnd(0.76, 1.16);
          const ry = row.ry * rnd(0.76, 1.14);
          const sides = 6;
          const pts = [];
          for (let i = 0; i < sides; i++) {
            const ang = (i / sides) * Math.PI * 2 + rnd(-0.22, 0.22);
            const r = rnd(0.78, 1.12);
            pts.push([jitterX + Math.cos(ang) * rx * r, Math.min(BASE_FLR - 0.5, jitterY + Math.sin(ang) * ry * r)]);
          }
          // Slightly brighter facets along doorway-lit upper-right flank
          const litBias = jitterX > 768 && jitterY < 732 ? 1 : 0;
          const idx = Math.min(shades.length - 1, Math.floor(rnd(0, shades.length - 1)) + litBias);
          cobbles.push(shape(pts, "foundation", shades[idx]));
          if (rnd() < (litBias ? 0.42 : 0.16)) {
            cobbles.push(
              stroke(
                [pts[4], pts[5]],
                "foundation",
                litBias ? PAL.coalSpec : PAL.coalLt,
              ),
            );
          }
        }
      }
      return cobbles;
    })(),
    // Scattered small loose coal lumps resting flush on cellar floor beside heap
    shape([[862, 754], [864, 748], [869, 747], [872, 751], [873, 754]], "foundation", "#252c36"),
    shape([[875, 754], [877, 749], [881, 749], [883, 754]], "foundation", "#1d232c"),
    shape([[856, 754], [858, 750], [861, 754]], "foundation", "#2f3845"),

    // Neat kindling firewood stacked flush on floor between coal & door
    shape(box(886, 740, 28, 14), "masonry", PAL.timberDk),
    shape(box(889, 726, 22, 14), "masonry", PAL.timberMid),
    shape(box(893, 714, 14, 12), "masonry", PAL.timberLt),

    // 2. Open Brick Stairhall & Solid 9-Step Descent with Grounded Balustrade (`x: 956..1074`)
    shape(box(STAIR_L, MAIN_FLR, STAIR_R - STAIR_L, BASE_FLR - MAIN_FLR), "cutaway", PAL.stairWall),
    // Small plaster soffit beam right under scullery slab edge
    shape(box(STAIR_L, MAIN_FLR, 18, 42), "masonry", PAL.slabTrim),

    // Coursed brick under-stair spandrel wall enclosing the triangular space beneath the stairs!
    brickFace(992, 678, 82, 76, PAL.brickDk, 408, { courseH: 8, brickW: 14, density: 0.25 }),

    // Solid stepped 9-tread stone staircase descending cleanly down-left from (1074, 568) to (974, 754)
    shape(
      [
        [974, BASE_FLR],
        [974, 733], [985, 733],
        [985, 713], [996, 713],
        [996, 692], [1007, 692],
        [1007, 671], [1018, 671],
        [1018, 651], [1029, 651],
        [1029, 630], [1040, 630],
        [1040, 609], [1051, 609],
        [1051, 589], [1062, 589],
        [1062, MAIN_FLR], [1074, MAIN_FLR],
        [1074, 582],
        [988, BASE_FLR],
      ],
      "masonry",
      PAL.stuccoMid,
    ),
    // Grounded staircase balustrade: bottom newel post + top newel post + vertical balusters every step!
    shape(box(974, 696, 5, 58), "masonry", PAL.timberDk),
    shape(box(1062, 536, 5, 32), "masonry", PAL.timberDk),
    shape(box(987, 678, 3, 35), "masonry", PAL.timberMid),
    shape(box(998, 657, 3, 35), "masonry", PAL.timberMid),
    shape(box(1009, 637, 3, 34), "masonry", PAL.timberMid),
    shape(box(1020, 616, 3, 35), "masonry", PAL.timberMid),
    shape(box(1031, 595, 3, 35), "masonry", PAL.timberMid),
    shape(box(1042, 575, 3, 34), "masonry", PAL.timberMid),
    shape(box(1053, 554, 3, 35), "masonry", PAL.timberMid),
    // Continuous sloping handrail uniting both newel posts cleanly!
    shape(ribbon([[974, 697], [1066, 538]], 4.0, 4.0), "masonry", PAL.timberDk),
    stroke([[975, 696], [1065, 538]], "masonry", PAL.timberLt),

    // 3. Dim Amber Rear Pantry / Cold Larder (`x: 1074..1226`, `y: 610..754`)
    shape(box(PANTRY_L, BASE_TOP, PANTRY_R - PANTRY_L, BASE_FLR - BASE_TOP), "cutaway", PAL.pantryWall),
    // Warm cozy shelf recess glow illuminating provisions
    shape(box(PANTRY_L + 14, 622, PANTRY_R - PANTRY_L - 22, 128), "interior", PAL.pantryGlow),
    // Clean brick masonry wall stub ONLY above the doorway opening (610..670)
    brickFace(PANTRY_L - 4, BASE_TOP, 10, 60, PAL.brickDk, 409, { courseH: 7, brickW: 12, density: 0.25 }),

    // ── OPEN DARK RECESSED BRICK ARCHWAY CONNECTING STAIRHALL RIGHT INTO REAR PANTRY (`y: 670..754`) ──
    // Outer stone/brick arched doorway surround frame
    shape(
      [
        [1025, BASE_FLR],
        [1025, 696],
        [1032, 675],
        [1048, 665],
        [1070, 665],
        [1083, 675],
        [1088, 696],
        [1088, BASE_FLR],
      ],
      "masonry",
      PAL.brickDk,
    ),
    // Recessed open passage throat (deep shadowed interior depth, NOT a solid beige tombstone!)
    shape(
      [
        [1032, BASE_FLR],
        [1032, 697],
        [1038, 680],
        [1051, 672],
        [1067, 672],
        [1079, 680],
        [1083, 697],
        [1083, BASE_FLR],
      ],
      "interior",
      "#2d231b",
    ),
    // Faint warm amber light spilling THROUGH the open arch from the Rear Pantry!
    shape([[1054, 674], [1067, 674], [1079, 681], [1083, 697], [1083, BASE_FLR], [1054, BASE_FLR]], "interior", "#4d3c2c"),
    // Subtle recessed arch voussoir joint ticks along brick arch crown
    stroke([[1032, 675], [1038, 680]], "masonry", PAL.stuccoMid),
    stroke([[1044, 667], [1048, 674]], "masonry", PAL.stuccoMid),
    stroke([[1059, 665], [1059, 672]], "masonry", PAL.stuccoMid),
    stroke([[1073, 667], [1069, 674]], "masonry", PAL.stuccoMid),
    stroke([[1083, 675], [1079, 680]], "masonry", PAL.stuccoMid),
    // Clean timber threshold & faint floor continuation connecting straight into Rear Pantry
    shape(box(1032, BASE_FLR - 4, 51, 4), "masonry", PAL.stuccoMid),

    // Two full-height vertical timber shelf uprights + end brackets anchoring ALL 3 pantry shelves flush!
    shape(box(1090, 616, 6, BASE_FLR - 616), "masonry", PAL.timberDk),
    shape(box(1214, 616, 6, BASE_FLR - 616), "masonry", PAL.timberDk),
    // Three timber larder shelves spanning FLUSH upright-to-upright (1090..1220) with triangular wall brackets!
    shape(box(1090, 646, 130, 5), "masonry", PAL.timberMid),
    shape([[1096, 651], [1104, 651], [1096, 659]], "masonry", PAL.timberDk),
    shape([[1214, 651], [1206, 651], [1214, 659]], "masonry", PAL.timberDk),
    shape(box(1090, 682, 130, 5), "masonry", PAL.timberMid),
    shape([[1096, 687], [1104, 687], [1096, 695]], "masonry", PAL.timberDk),
    shape([[1214, 687], [1206, 687], [1214, 695]], "masonry", PAL.timberDk),
    shape(box(1090, 718, 130, 5), "masonry", PAL.timberMid),
    shape([[1096, 723], [1104, 723], [1096, 731]], "masonry", PAL.timberDk),
    shape([[1214, 723], [1206, 723], [1214, 731]], "masonry", PAL.timberDk),
    // Top shelf: stoneware crocks & biscuit tins
    shape(box(1100, 628, 20, 18), "masonry", PAL.crockCream),
    shape(box(1098, 624, 24, 4), "masonry", PAL.timberLt),
    shape(box(1128, 632, 14, 14), "metal", PAL.steelLt),
    shape(box(1148, 626, 18, 20), "masonry", PAL.crockCream),
    shape(box(1172, 630, 14, 16), "metal", PAL.amberJar),
    shape(box(1192, 628, 16, 18), "metal", PAL.steelMid),
    // Middle shelf: wine, cordial & preserve bottles
    shape(box(1102, 660, 8, 22), "metal", PAL.burgundyDk),
    shape(box(1104, 653, 4, 7), "metal", PAL.burgundyLt),
    shape(box(1118, 656, 9, 26), "metal", PAL.bottleGreen),
    shape(box(1120, 649, 5, 7), "metal", PAL.bottleGreen),
    shape(box(1136, 662, 11, 20), "metal", PAL.amberJar),
    shape(box(1156, 658, 8, 24), "metal", PAL.burgundyDk),
    shape(box(1158, 651, 4, 7), "metal", PAL.burgundyLt),
    shape(box(1174, 664, 12, 18), "masonry", PAL.crockCream),
    shape(box(1194, 657, 9, 25), "metal", PAL.bottleGreen),
    // Lower shelf: preserves, pewter dish & bread crock
    shape(box(1104, 700, 16, 18), "metal", PAL.steelMid),
    shape(box(1128, 696, 15, 22), "masonry", PAL.crockCream),
    shape(box(1152, 704, 22, 14), "metal", PAL.steelBright),
    shape(box(1184, 700, 18, 18), "masonry", PAL.amberJar),
    // Basement floor wooden cask & covered oval pewter dish
    shape(box(1114, 730, 24, 24), "masonry", PAL.timberDk),
    stroke([[1114, 736], [1138, 736]], "metal", PAL.steelMid),
    stroke([[1114, 748], [1138, 748]], "metal", PAL.steelMid),
    shape(ring(1178, 746, 18, 6), "metal", PAL.steelBright),
    closedSmooth([[1162, 746], [1178, 734], [1194, 746]], 5, "metal", PAL.steelLt),
  ];
  return group(...parts);
}

// ── 9. Walled Garden (Flush on Pantry Slab — NO Orphaned Vertical Slab!) & Road ─
function drawWalledGardenAndMortlakeRoad() {
  return group(
    // NO protruding dark box between Scullery & Garden wall — the continuous Surrey clay strata flow
    // seamlessly right across the garden earth bank directly atop the Rear Pantry roof slab (y = 568)!
    // East exterior brick gable wall enclosing Scullery right side flush down to slab (y = 568)
    brickFace(GARDEN_L - 6, 396, 12, MAIN_FLR - 396, PAL.brickDk, 410, { courseH: 8, brickW: 12, density: 0.28 }),
    // Stacked limestone rockwork mound inside garden wall
    closedSmooth([[1212, GARDEN_Y], [1224, 454], [1242, 434], [1268, 430], [1268, GARDEN_Y]], 6, "foundation", PAL.stuccoDk),
    shape([[1224, 460], [1242, 450], [1260, 456], [1254, 474], [1230, 474]], "masonry", PAL.stuccoMid),
    shape([[1238, 442], [1254, 436], [1266, 442], [1264, 454], [1242, 452]], "masonry", PAL.stuccoLt),
    // Six-Foot Red-Brick Garden Enclosure Wall (capped cleanly at y = 418!)
    brickFace(GARDEN_WALL_X, GARDEN_WALL_TOP, GARDEN_WALL_W, GARDEN_Y - GARDEN_WALL_TOP + 24, PAL.brickDk, 411, { courseH: 7, brickW: 12, density: 0.30 }),
    shape(box(GARDEN_WALL_X - 3, GARDEN_WALL_TOP - 5, GARDEN_WALL_W + 6, 6), "masonry", PAL.stuccoMid),
    // Mortlake Road Bend (`1286..1402`)
    shape([[1286, ROAD_Y - 10], [1346, ROAD_Y - 12], [1402, ROAD_Y - 4], [1402, 498], [1286, 494]], "foundation", PAL.stuccoDk),
    stroke([[1286, ROAD_Y], [1348, ROAD_Y + 2], [1400, ROAD_Y + 10]], "foundation", PAL.stuccoLt),
    // Victorian iron street-lamp kept cleanly inside margin (`x = 1344, y: 412..472`)
    stroke([[1344, ROAD_Y], [1346, 422]], "metal", PAL.steelAbyss),
    shape([[1342, 412], [1351, 412], [1349, 423], [1344, 423]], "interior", PAL.beamWarm),
    stroke([[1340, 411], [1353, 411]], "metal", PAL.steelMid),
  );
}

// ── 10. Proportional Human Figures (Standing vs. Kneeling Authentic Ratio!) ──
function drawStoryFigures() {
  return group(
    // Standing Narrator in Wash-up Kitchen (scale 3.65 ≈ 58px tall — clearly taller than kneeling Curate!)
    F.person(762, MAIN_FLR - 2, {
      scale: 3.65,
      pose: "reach",
      dress: "coat",
      tint: "#a88254",
      hat: "none",
    }),
    // Curate kneeling beside right edge of Welsh dresser (scale 2.75 ≈ 34px crouched — realistic ratio!)
    F.person(886, MAIN_FLR - 2, {
      scale: 2.75,
      flip: true,
      pose: "kneel",
      dress: "coat",
      tint: "#282c36",
      hat: "none",
    }),
    // Crisp white clerical collar glint on Curate
    shape(ring(885, 540, 3.2, 1.6), "interior", PAL.stuccoLt),
    // Hidden Narrator crouching inside the dark Coal Cellar (matched kneeling scale 2.85, illuminated by door glow!)
    F.person(872, BASE_FLR - 2, {
      scale: 2.85,
      flip: true,
      pose: "kneel",
      dress: "coat",
      tint: "#96734a",
      hat: "none",
    }),
    // Day-15 stray dog sniffing near west crater rim rubble
    F.dog(240, LEFT_RIM_Y - 1, { scale: 0.92, flip: true }),
  );
}

// ── 11. Continuous Lush Fleshy Martian Red Weed (ONE Rooted Living Overgrowth!) ─
function drawRedWeedOverlays() {
  return group(
    // Main unbroken crimson runner rooted deep in Mortlake Road verge -> curling over 6-ft wall ->
    // across garden rockwork -> snaking UP east eaves -> across broken gable -> wrapping chimney ->
    // cascading down sheared west roof edge -> framing peep-hole gap!
    redWeedTendril(
      [
        [1362, 482],
        [1318, 474],
        [1288, 444],
        [1264, 424],
        [1238, 456],
        [1202, 466],
        [1168, 454],
        [1152, 404],
        [1098, 372],
        [1042, 344],
        [982, 304],
        [928, 266],
        [908, 224],
        [890, 260],
        [824, 272],
        [756, 306],
        [688, 356],
        [650, 396],
        [626, 442],
        [634, 462],
        [668, 462],
      ],
      6.4,
      2.2,
      1101,
    ),
    // Secondary branching garden runners rooted firmly in garden earth
    redWeedTendril([[1162, 480], [1186, 446], [1222, 440], [1258, 424]], 5.8, 2.2, 1106),
    redWeedTendril([[1276, 434], [1302, 464], [1338, 480]], 4.8, 1.8, 1109),
    // Trailing lower tendril spilling down crater side of sheared brick wall
    redWeedTendril([[626, 446], [614, 468], [620, 496]], 4.2, 1.5, 1102),
    // Curling shoot twining higher up the brick chimney pot
    redWeedTendril([[908, 224], [916, 198], [924, 182]], 3.6, 1.3, 1112),
  );
}

// ── 12. Subtle Architectural Cutaway Framing Lines ───────────────────────────
function drawForegroundFramePolish() {
  return group(
    stroke([[0, 948], [W, 948]], "foundation", "#1f1814"),
    line([[WALL_L, 284], [WALL_L, FOOT_BOT]], 2.0, "wall"),
    line([[WALL_R, 294], [WALL_R, 428]], 1.8, "wall"),
    line([[WALL_R, 464], [WALL_R, FOOT_BOT]], 1.8, "wall"),
    // Main floor lines split cleanly across open stairwell mouth (974..1074)
    line([[KITCH_L, MAIN_FLR], [STAIR_OPEN_L, MAIN_FLR]], 2.0, "deck"),
    line([[STAIR_OPEN_R, MAIN_FLR], [PANTRY_R + 8, MAIN_FLR]], 2.0, "deck"),
    // Shared lower basement floor line (754) running unbroken across Cellar, Stairhall & Pantry!
    line([[CELLAR_L, BASE_FLR], [PANTRY_R, BASE_FLR]], 2.0, "deck"),
  );
}

// ── Passages (ONE Undirected Entry Per Unique Pair Across All 3 Routes) ──────
function buildPassages(books, placeAt) {
  const VIA_BY_PAIR = {
    "Mortlake Road Bend||Shattered First Villa": {
      break: "Approaches along the unburned street before impact",
    },
    "Shattered First Villa||Walled Garden & Red Weed": {
      break: "Crosses the dark street into the white house yard",
    },
    "Shattered First Villa||Wash-up Kitchen": {
      break: "Enters the house before the crater existed",
    },
    "Walled Garden & Red Weed||Wash-up Kitchen": [
      [1174, 464], [1110, 488], [1006, 512], [912, 534], [884, 534],
    ],
    "Scullery & Pump||Wash-up Kitchen": [
      [910, 536], [852, 540],
    ],
    "Scullery & Pump||Triangular Peep-Hole Slit": [
      [910, 536], [840, 532], [742, 508], [682, 460],
    ],
    "Rear Pantry||Scullery & Pump": [
      [1076, 704], [1016, 650], [1032, 580],
    ],
    "Rear Pantry||Wash-up Kitchen": [
      [1076, 704], [1016, 650], [1028, 568], [910, 536], [852, 540],
    ],
    "Coal Cellar||Wash-up Kitchen": [
      [956, 718], [998, 672], [1028, 568], [910, 536], [852, 540],
    ],
    "Coal Cellar||Triangular Peep-Hole Slit": [
      [956, 718], [998, 672], [1028, 568], [910, 536], [752, 516], [680, 460],
    ],
    "Collapsed Gable & Rubble Slope||Triangular Peep-Hole Slit": [
      [786, 336], [712, 384], [666, 418],
    ],
    "Collapsed Gable & Rubble Slope||Walled Garden & Red Weed": [
      [946, 326], [1068, 384], [1162, 434],
    ],
    "Triangular Peep-Hole Slit||Wash-up Kitchen": [
      [682, 460], [740, 506],
    ],
    "Rear Pantry||Triangular Peep-Hole Slit": [
      [1076, 704], [1016, 650], [1028, 568], [910, 536], [752, 516], [680, 460],
    ],
    "Crater Floor & Smelter Pit||Pit Rim Shrubbery": [
      [346, 678], [282, 544], [244, 414],
    ],
    "Pit Rim Shrubbery||Triangular Peep-Hole Slit": [
      [348, 376], [504, 414], [610, 444],
    ],
    "Coal Cellar||Scullery & Pump": [
      [956, 718], [998, 672], [1030, 578],
    ],
    "Coal Cellar||Rear Pantry": [
      [956, 718], [1016, 718], [1076, 718],
    ],
  };

  const emitted = new Set();
  const passages = [];
  for (const b of books) {
    for (const r of b.routes) {
      for (let i = 0; i < r.stops.length - 1; i++) {
        const a = r.stops[i];
        const c = r.stops[i + 1];
        if (a === c) continue;
        const sorted = [a, c].sort();
        const uk = sorted.join("||");
        if (emitted.has(uk)) continue;
        emitted.add(uk);
        const spec = VIA_BY_PAIR[uk];
        if (!spec) {
          throw new Error(`Missing passage routing entry for pair "${uk}"`);
        }
        if (Array.isArray(spec)) {
          const pa = placeAt.get(a);
          const pc = placeAt.get(c);
          const dNorm =
            Math.hypot(spec[0][0] - pa[0], spec[0][1] - pa[1]) +
            Math.hypot(spec[spec.length - 1][0] - pc[0], spec[spec.length - 1][1] - pc[1]);
          const dRev =
            Math.hypot(spec[spec.length - 1][0] - pa[0], spec[spec.length - 1][1] - pa[1]) +
            Math.hypot(spec[0][0] - pc[0], spec[0][1] - pc[1]);
          passages.push({ from: a, to: c, via: dRev < dNorm ? spec.slice().reverse() : spec.slice() });
        } else {
          passages.push({ from: a, to: c, break: spec.break });
        }
      }
    }
  }
  return passages;
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const bookSpecs = sheet.scope.book_ids.map((bid) => {
    const found = groupData.itineraries.books.find(
      (b) => b.id === bid && (b.sheet_id === SHEET_ID || (Array.isArray(b.sheet_ids) && b.sheet_ids.includes(SHEET_ID))),
    );
    if (!found) throw new Error(`Missing book ${bid} for ${SHEET_ID} in sources/war-worlds/itineraries.json`);
    return found;
  });

  const books = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData);
    const routes = bookSpec.routes
      .filter((r) => Array.isArray(r.visits) && r.visits.length >= 2)
      .map((r) => {
        const visits = r.visits.map((v) => ({
          id: v.id,
          place: v.place,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: src.refs(v.refs),
          ...(v.cross_links && v.cross_links.length ? { links: v.cross_links } : {}),
        }));
        return {
          name: r.name,
          ...(r.major ? { major: true } : {}),
          ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
          ...(r.time ? { time: r.time } : {}),
          ...(r.aliases && r.aliases.length ? { aliases: r.aliases } : {}),
          note: r.note,
          refs: src.refs(r.refs),
          stops: visits.map((v) => v.place),
          visits,
        };
      });
    return {
      title: sheet.title,
      unit: bookSpec.unit === "episode" ? "book" : bookSpec.unit,
      series: bookSpec.series,
      limits: bookSpec.limits,
      sources: src.list,
      routes,
    };
  });

  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    if (!visitedNames.has(p.name)) {
      throw new Error(`Unexpected unvisited place "${p.name}" (${pid}) in ${SHEET_ID}`);
    }
    const lay = SETTLEMENT_LAYOUT[pid];
    if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for "${pid}"`);
    settlements[p.name] = {
      at: lay.at,
      offset: lay.offset,
      ...(p.major ? { major: true } : {}),
      ...(lay.minZoom ? { minZoom: lay.minZoom } : {}),
      ...(lay.kind ? { kind: lay.kind } : {}),
    };
    placeAt.set(p.name, lay.at);
  }

  const details = {};
  for (const [label, lay] of Object.entries(DETAIL_LAYOUT)) {
    details[label] = {
      at: lay.at,
      minZoom: lay.minZoom,
      offset: lay.offset,
    };
  }

  const titles = { ...EXTRA_TITLES };

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`Unknown region ID: ${rid}`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles, details, regions };
  const passages = buildPassages(books, placeAt);

  const rawScene = group(
    drawSkyAndClouds(),
    drawSubsoilAndCraterCutaway(),
    drawCraterFloorAndSmelter(),
    drawShatteredFirstVillaAndRim(),
    drawTripodAndHandlingMachine(),
    drawWalledGardenAndMortlakeRoad(),
    drawWhiteHouseShellAndGable(),
    drawKitchenAndSunbeam(),
    drawSculleryPantryAndCellar(),
    drawStoryFigures(),
    drawRedWeedOverlays(),
    drawForegroundFramePolish(),
  );
  const scene = tidy(rawScene);

  const geography = {
    chart: "elevation",
    horizon: 958,
    cartouche: [1178, 108],
    allEstimated: true,
    ...(sheet.subtitle ? { scale: { label: sheet.subtitle.toUpperCase() } } : {}),
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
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

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: "war-worlds",
    layout: "dense",
    preview: [12, 12, 1376, 936],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: [BOOK_FILE],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, BOOK_FILE), books[0]);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + r.visits.length, 0), 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} passages=${passages.length} settlements=${Object.keys(settlements).length} details=${Object.keys(details).length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB (${stats.bytes} B) / ${stats.limit / 1024} KiB`,
  );
  return {
    dir,
    spec: path.join(dir, "map.json"),
    ...stats,
    structures: scene.structures.length,
    lines: scene.lines.length,
    passages: passages.length,
    settlements: Object.keys(settlements).length,
    details: Object.keys(details).length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
