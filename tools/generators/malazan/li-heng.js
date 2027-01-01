#!/usr/bin/env node
// Pure visual cartographic renderer for Tier 2 canonical city survey: `malazan-li-heng`
// (Li Heng · The Concentric Rounds, standard: 3, tier: "atlas", chart: "land", survey: true).
// Resting plate renders ONLY the timeless reference concentric urban survey:
// four nested walled rounds (Palace Circle, Inner Round, Central Round, Outer & South Rounds),
// River Idryn with iron-grilled river gates and stone bridges terminating walls cleanly at piers,
// cardinal & radial gatehouses at every wall crossing, temples, organic concentric urban blocks,
// subterranean vault markers, compass rose, title plaque & key.
// Two toggleable geography.overlays[] (defaultOn: false) and all solo journeys + character_groups
// across Dancer's Lament, Kellanved's Reach, and Return of the Crimson Guard layer dynamically.
// All literary facts load strictly from sources/malazan/ via tools/kit/source.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const { tidy, weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames, entityTag } = require("../../kit/source");
const {
  getGroup,
  showEstimates,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  descendantPlaces,
  climbTo,
  outBase,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  shortNote,
} = require("./common");

const { round, rad, dist, dice, smooth, ring, box, ribbon, shape, line, group } = K;

const SHEET_ID = "malazan-li-heng";

// Cohesive archival urban-survey palette (auto-converts to crisp grayscale in Ink!)
const PAL = {
  outerWall: "#4c463d",
  innerWall: "#5e564a",
  wallMid: "#776e60",
  wallCap: "#38332c",
  stone: "#b7a588",
  stoneLight: "#ded1b6",
  marble: "#ede3cb",
  courtyard: "#f0e6ce",
  garden: "#9fb786",
  templeRoof: "#6f5143",
  vaultDark: "#38332c",
  vaultLight: "#efe5cc",
  timber: "#8c6e4f",
  quarterBlock: "#d7c39d",
};

// Cartographic chrome boxes (clear of corner flourishes and outside the Outer Wall!)
const TITLE_BOX = [46, 36, 294, 128];
const KEY_BOX = [1094, 36, 260, 128];
const COMPASS_AT = [1296, 862];

// Monochrome-clean architectural polygon with copperplate outline
function plateShape(pts, tint, { hatch, stroke = true, weight = 0.78 } = {}) {
  const closed = pts.length > 2 ? [...pts, pts[0]] : pts;
  return group(shape(pts, "facet", tint, hatch), stroke ? line(closed, weight, "wall") : null);
}

// ── 1. Exact River Idryn Banks & Flush Ring-to-Bridge Intersections ─────────
const IDRYN_CENTER = smooth(
  [
    [-20, 640], [96, 630], [194, 622], [274, 614], [364, 608], [462, 604],
    [556, 602], [628, 602], [700, 604], [790, 608], [868, 612], [938, 616],
    [1036, 622], [1118, 628], [1226, 642], [1328, 660], [1420, 680],
  ],
  14,
);

function variableRibbon(pts, widthFn) {
  const south = [], north = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    // In SVG (+x right, +y down), normal (-dy, +dx) points SOUTH; (+dy, -dx) points NORTH.
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const t = i / (pts.length - 1);
    const hw = widthFn(t, pts[i]) / 2;
    south.push([round(pts[i][0] + nx * hw), round(pts[i][1] + ny * hw)]);
    north.push([round(pts[i][0] - nx * hw), round(pts[i][1] - ny * hw)]);
  }
  return { north, south, poly: [...south, ...[...north].reverse()] };
}

const IDRYN_RIB = variableRibbon(IDRYN_CENTER, (t, [x]) => {
  const baseW = 38 + t * 12;
  const harborBump = Math.exp(-((x - 700) ** 2) / 140000) * 10;
  return baseW + harborBump;
});
const IDRYN_POLY = IDRYN_RIB.poly;

function bankYAt(bank, x) {
  for (let i = 1; i < bank.length; i++) {
    const [x0, y0] = bank[i - 1], [x1, y1] = bank[i];
    if ((x0 <= x && x <= x1) || (x1 <= x && x <= x0)) {
      return y0 + ((x - x0) / (x1 - x0 || 1)) * (y1 - y0);
    }
  }
  return 604;
}

function ellipsePoint(cx, cy, rx, ry, deg) {
  const a = rad(deg);
  return [round(cx + Math.cos(a) * rx), round(cy + Math.sin(a) * ry)];
}
function ellipseTangentDeg(rx, ry, deg) {
  const a = rad(deg);
  return (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
}
function ellipseRing(cx, cy, rx, ry, n = 36) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([round(cx + Math.cos(a) * rx), round(cy + Math.sin(a) * ry)]);
  }
  return pts;
}
function ellipseArc(cx, cy, rx, ry, degStart, degEnd, steps = 20) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = rad(degStart + ((degEnd - degStart) * i) / steps);
    pts.push([round(cx + Math.cos(a) * rx), round(cy + Math.sin(a) * ry)]);
  }
  return pts;
}

// Exact bank-crossing pier anchors (every dry-land wall arc starts/ends DEAD-CENTER inside these piers!)
const OUTER_W_N = ellipsePoint(700, 466, 472, 352, 158.73); // [260.2, 593.7]
const OUTER_W_S = ellipsePoint(700, 466, 472, 352, 151.34); // [285.8, 634.8]
const OUTER_E_N = ellipsePoint(700, 466, 472, 352, 23.15);  // [1134.0, 604.4]
const OUTER_E_S = ellipsePoint(700, 466, 472, 352, 31.85);  // [1101.0, 651.7]

const CENTRAL_W_N = ellipsePoint(700, 442, 330, 242, 144.88); // [430.1, 581.2]
const CENTRAL_W_S = [458, round(bankYAt(IDRYN_RIB.south, 458))]; // [458, 628.4]
const CENTRAL_E_N = ellipsePoint(700, 442, 330, 242, 38.01);  // [960.0, 591.0]
const CENTRAL_E_S = [936, round(bankYAt(IDRYN_RIB.south, 936))]; // [936, 642.3]

const MID_PT = (a, b) => [round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)];
const OUTER_W_BRIDGE = MID_PT(OUTER_W_N, OUTER_W_S);     // [273, 614.3]
const OUTER_E_BRIDGE = MID_PT(OUTER_E_N, OUTER_E_S);     // [1117.5, 628.1]
const CENTRAL_W_BRIDGE = MID_PT(CENTRAL_W_N, CENTRAL_W_S); // [444.1, 604.8]
const CENTRAL_E_BRIDGE = MID_PT(CENTRAL_E_N, CENTRAL_E_S); // [948, 616.7]
const CENTRAL_BRIDGE = [700, 604];

// Four concentric wall rings (Palace expanded slightly to rx=104, ry=80 for airy center courtyard!)
const RING_PALACE = ellipseRing(700, 396, 104, 80, 32);
const RING_INNER = ellipseRing(700, 412, 204, 152, 36);
const RING_CENTRAL = ellipseRing(700, 442, 330, 242, 40);
const RING_OUTER = ellipseRing(700, 466, 472, 352, 48);

// Open dry-land wall arcs terminating flush inside bridgehead piers (ZERO overshoot, ZERO deck clipping!)
const OUTER_ARC_NORTH = ellipseArc(700, 466, 472, 352, 158.73, 383.15, 36);
const OUTER_ARC_SOUTH = ellipseArc(700, 466, 472, 352, 31.85, 151.34, 20);
const CENTRAL_ARC_NORTH = ellipseArc(700, 442, 330, 242, 144.88, 398.01, 32);

// Smooth dry-land Central South arc connecting CENTRAL_E_S -> [700, 688] -> CENTRAL_W_S (100% south of river!)
const CENTRAL_ARC_SOUTH = (() => {
  const pts = [];
  const steps = 16;
  const cx = (CENTRAL_E_S[0] + CENTRAL_W_S[0]) / 2;
  const rx = (CENTRAL_E_S[0] - CENTRAL_W_S[0]) / 2;
  const midBaseY = (CENTRAL_E_S[1] + CENTRAL_W_S[1]) / 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * Math.PI;
    const x = cx + Math.cos(a) * rx;
    const baseY = CENTRAL_E_S[1] * (1 - t) + CENTRAL_W_S[1] * t;
    const y = baseY + (688 - midBaseY) * Math.sin(a);
    pts.push([round(x), round(y)]);
  }
  return pts;
})();

// Exact NW & waterfront quay gate coordinates sitting squarely on Inner & Central rings
const G_INN_NW = ellipsePoint(700, 412, 204, 152, 210); // [523.3, 336]
const G_INN_W = ellipsePoint(700, 412, 204, 152, 174);  // [497.1, 427.9]
const G_CEN_NW = ellipsePoint(700, 442, 330, 242, 204); // [398.5, 343.6]
const G_CEN_SW_QUAY = ellipsePoint(700, 442, 330, 242, 148.07); // [419.9, 570.0]
const G_CEN_SE_QUAY = ellipsePoint(700, 442, 330, 242, 32.49);  // [978.4, 572.0]

// ── 2. Verified Spatial Coordinates for All 56 Canonical Li Heng Places (1400 × 960, North-Up) ──
const SPOT = {
  // City & River root anchors (minZoom: 16 — neutral non-Palace coordinates!)
  "li-heng": [468, 464],
  idryn: [636, 572],

  // Core — Palace Circle / Inner Precinct (Ring 0, centered [700, 396], rx=104, ry=80)
  "palace-circle": [700, 398],
  "palace-of-the-protectress": [696, 356],
  "audience-chamber-of-li-heng": [712, 344],
  "sisters-quarters": [644, 358],
  "palace-grounds-2": [700, 444],
  "palace-gardens-at-heng": [644, 434],
  "hengs-city-temple": [758, 434],
  "shalmanats-sanctum": [766, 444],
  "high-tower-of-li-heng": [762, 356],

  // Ring 1 — Inner Round (centered [700, 412], rx=204, ry=152)
  "inner-round": [786, 494],
  "inner-round-gate": [700, 260],
  "inner-round-wall": [614, 274],
  "covered-gatehouse-heng": G_INN_NW,
  "street-of-the-gods": [556, 396],
  mausoleum: [540, 442],
  "main-temple-of-burn": [576, 340],
  "hall-of-prudence-and-conscientious-guidance": [818, 342],
  "main-temple-of-fener": [846, 448],
  "inner-round-river-gate": G_CEN_SE_QUAY,

  // Ring 2 — Central Round (centered [700, 442], rx=330, ry=242)
  "central-round": [936, 496],
  "gang-headquarters": [446, 356],
  "thieves-street-in-heng": [462, 476],
  "trans-leather-works": [492, 526],

  // Ring 3 — Outer Round & Cardinal / River Gates (centered [700, 466], rx=472, ry=352)
  "outer-round": [1060, 352],
  "gate-of-the-plains": [700, 114],
  "gate-of-the-dawn": [1172, 466],
  "gate-of-the-dusk": [228, 466],
  "gate-of-the-mountains": [700, 818],
  "west-river-gate": OUTER_W_N,
  "river-gate-bridge": OUTER_W_BRIDGE,
  "outer-river-gate": OUTER_E_N,
  "bridge-at-the-outer-river-gate": OUTER_E_BRIDGE,
  "north-wall-4": [572, 130],
  "westernmost-tower-of-the-north-wall": [438, 174],
  "caravanserai-district": [306, 446],
  "ullaras-family-barn": [316, 398],
  "ullaras-garret": [328, 382],
  "rafalls-headquarters": [338, 510],
  "pungs-compound": [764, 184],
  "warehouse-2": [862, 200],

  // Waterfront & North Bank of the Idryn
  "waterfront-3": [548, 570],
  "north-bank-of-the-idryn": [784, 572],
  "riverside-wharf": [492, 570],
  "waterfront-warehouse": [344, 548],
  "easternmost-dock-of-heng": [1038, 586],

  // South Rounds & South Wall (south of River Idryn)
  "south-rounds": [500, 712],
  "rod-and-sceptre": [786, 746],
  "south-wall-3": [562, 804],
  "besieged-tower-at-heng": [812, 804],

  // Subterranean Catacombs, Sewers & Secret Vaults
  "catacombs-3": [924, 240],
  "dal-hon-mages-cell": [886, 224],
  "hos-precincts": [570, 244],
  "sewer-tunnel-at-li-heng": [628, 572],
  "limestone-chamber-by-the-jackal": [642, 516],
  "tunnel-to-the-river-in-heng": [742, 518],
};

// Shortened archival display names sourced strictly from wording.captions in sources/malazan/sheets/malazan-li-heng.json
const PLACE_CAPTION = {
  "north-wall-4": "pl-north-wall",
  "pungs-compound": "pl-pungs-compound",
  "caravanserai-district": "pl-caravanserai",
  "main-temple-of-burn": "pl-temple-burn",
  "catacombs-3": "pl-catacombs",
  "hos-precincts": "pl-hos-precincts",
  "waterfront-3": "pl-waterfront",
  "palace-grounds-2": "pl-palace-grounds",
  "palace-gardens-at-heng": "pl-palace-gardens",
  "hengs-city-temple": "pl-city-temple",
  "shalmanats-sanctum": "pl-shalmanat-sanctum",
  "high-tower-of-li-heng": "pl-high-tower",
  "audience-chamber-of-li-heng": "pl-audience-chamber",
  "sisters-quarters": "pl-sisters-quarters",
  "inner-round-wall": "pl-inner-wall",
  "covered-gatehouse-heng": "pl-covered-gatehouse",
  mausoleum: "pl-mausoleum",
  "hall-of-prudence-and-conscientious-guidance": "pl-hall-prudence",
  "main-temple-of-fener": "pl-temple-fener",
  "inner-round-river-gate": "pl-inner-river-gate",
  "gang-headquarters": "pl-gang-hq",
  "thieves-street-in-heng": "pl-thieves-street",
  "trans-leather-works": "pl-trans-leather",
  "ullaras-family-barn": "pl-ullara-barn",
  "ullaras-garret": "pl-ullara-garret",
  "rafalls-headquarters": "pl-rafall-hq",
  "warehouse-2": "pl-pungs-warehouse",
  "dal-hon-mages-cell": "pl-dal-hon-cell",
  "north-bank-of-the-idryn": "pl-north-bank",
  "riverside-wharf": "pl-riverside-wharf",
  "waterfront-warehouse": "pl-waterfront-warehouse",
  "easternmost-dock-of-heng": "pl-east-dock",
  "bridge-at-the-outer-river-gate": "pl-outer-river-bridge",
  "river-gate-bridge": "pl-west-river-bridge",
  "westernmost-tower-of-the-north-wall": "pl-nw-wall-tower",
  "south-wall-3": "pl-south-wall",
  "besieged-tower-at-heng": "pl-south-wall-tower",
  "sewer-tunnel-at-li-heng": "pl-sewer-tunnel",
  "limestone-chamber-by-the-jackal": "pl-limestone-chamber",
  "tunnel-to-the-river-in-heng": "pl-river-tunnel",
};

// 20 Major Landmarks visible at rest (size 15.0..17.0u, strictly clear of ALL walls, icons & roads!)
const REST_TITLES = {
  // Concentric Rounds & Districts (>= 16.0u)
  "palace-circle": { at: [700, 398], size: 16.0, kind: "polity" },
  "inner-round": { at: [786, 494], size: 16.2, kind: "region" },
  "central-round": { at: [936, 496], size: 16.2, kind: "region", wrap: 8 },
  "outer-round": { at: [1060, 352], size: 16.5, kind: "region", wrap: 8 },
  "south-rounds": { at: [500, 712], size: 16.5, kind: "region" },

  // Cardinal & River Gates (>= 15.8u)
  "gate-of-the-plains": { at: [700, 74], size: 16.2, kind: "polity" },
  "gate-of-the-dawn": { at: [1278, 434], size: 16.2, kind: "polity", wrap: 14 },
  "gate-of-the-dusk": { at: [122, 434], size: 16.2, kind: "polity", wrap: 14 },
  "gate-of-the-mountains": { at: [700, 864], size: 16.2, kind: "polity" },
  "outer-river-gate": { at: [1246, 594], size: 15.8, kind: "polity", wrap: 14 },
  "west-river-gate": { at: [152, 588], size: 15.8, kind: "polity", wrap: 14 },

  // Iconic Quarters, Walls, Temples & Underworld Landmarks (>= 15.0u)
  "north-wall-4": { at: [460, 122], size: 15.4, kind: "plain" },
  "pungs-compound": { at: [818, 178], size: 15.2, kind: "plain", wrap: 10 },
  "caravanserai-district": { at: [338, 336], size: 15.2, kind: "plain", wrap: 13 },
  "street-of-the-gods": { at: [592, 474], size: 15.2, kind: "plain", wrap: 12 },
  "main-temple-of-burn": { at: [626, 312], size: 15.0, kind: "plain", wrap: 9 },
  "catacombs-3": { at: [978, 254], size: 15.2, kind: "plain" },
  "hos-precincts": { at: [552, 200], size: 15.2, kind: "plain" },
  "waterfront-3": { at: [548, 550], size: 15.2, kind: "plain" },
  "rod-and-sceptre": { at: [786, 720], size: 15.2, kind: "plain" },
};

// 35 Secondary Landmarks staged across crisp zoom tiers (Tier 2A: 2.00..2.40 for phone/desktop; Tier 2B: 2.78..3.25 for deep zoom)
const DETAIL_ZOOM = {
  // Tier 2A (clean, well-spaced at 2.45-2.68x phone zoom with zero wall slices or stacks!)
  "palace-of-the-protectress": [2.20, "capital", [0, 15]],
  "hengs-city-temple": [2.25, "temple", [10, 6]],
  "inner-round-gate": [2.00, "fortress", [12, -10]],
  mausoleum: [2.15, "temple", [10, 4]],
  "hall-of-prudence-and-conscientious-guidance": [2.10, "landmark", [12, -8]],
  "main-temple-of-fener": [2.20, "temple", [12, 8]],
  "gang-headquarters": [2.30, "ruin", [0, 15]],
  "thieves-street-in-heng": [2.30, "town", [-10, 0]],
  "ullaras-family-barn": [2.15, "village", [-10, 4]],
  "rafalls-headquarters": [2.25, "fortress", [-18, 6]],
  "warehouse-2": [2.15, "fortress", [12, -8]],
  "waterfront-warehouse": [2.75, "fortress", [0, -13]],
  "north-bank-of-the-idryn": [2.30, "port", [10, -10]],
  "river-gate-bridge": [2.20, "landmark", [10, 14]],
  "bridge-at-the-outer-river-gate": [2.20, "landmark", [10, 14]],
  "westernmost-tower-of-the-north-wall": [2.35, "fortress", [-10, -12]],
  "south-wall-3": [2.20, "fortress", [-10, 14]],

  // Tier 2B (deep zoom > 2.75x — keeps phone 2.45-2.68x super clean!)
  "trans-leather-works": [2.78, "town", [10, 4]],
  "limestone-chamber-by-the-jackal": [2.80, "ruin", [10, 4]],
  "sewer-tunnel-at-li-heng": [2.85, "pass", [10, 14]],
  "tunnel-to-the-river-in-heng": [2.95, "pass", [10, 6]],
  "riverside-wharf": [2.80, "port", [0, -12]],
  "covered-gatehouse-heng": [2.90, "fortress", [10, 12]],
  "inner-round-wall": [2.85, "fortress", [-10, -12]],
  "high-tower-of-li-heng": [2.80, "fortress", [10, -10]],
  "palace-gardens-at-heng": [2.85, "landmark", [0, 16]],
  "palace-grounds-2": [3.05, "landmark", [0, 12]],
  "audience-chamber-of-li-heng": [3.20, "landmark", [10, -10]],
  "sisters-quarters": [3.15, "landmark", [-10, -10]],
  "shalmanats-sanctum": [3.15, "temple", [10, 10]],
  "ullaras-garret": [3.20, "landmark", [-10, -8]],
  "dal-hon-mages-cell": [3.00, "ruin", [10, 10]],
  "inner-round-river-gate": [2.80, "fortress", [12, -10]],
  "easternmost-dock-of-heng": [2.80, "port", [10, -12]],
  "besieged-tower-at-heng": [2.80, "fortress", [10, 14]],
};

// Complete sub-place projection map so micro-locations stay in their true precinct
// instead of jumping generically to `li-heng`, east `outer-round`, or mid-river `idryn`!
const SUBPLACE_PARENT = {
  "brick-archway": "sewer-tunnel-at-li-heng",
  "jackal-entrance": "limestone-chamber-by-the-jackal",
  "raised-walk": "limestone-chamber-by-the-jackal",
  "chamber-in-silks-vision": "limestone-chamber-by-the-jackal",
  "ryllandarass-sarcophagus": "limestone-chamber-by-the-jackal",
  "street-by-the-breach-v9": "inner-round-gate",
  "stair-tower-v9": "inner-round-gate",
  "east-arch-v9": "inner-round-gate",
  "rubble-mound-v9": "inner-round-gate",
  "guardhouse-near-the-breach-v9": "inner-round-gate",
  "left-jamb-v9": "inner-round-gate",
  "main-thoroughfare-inner-round": "inner-round-gate",
  "north-central-round-wall": "inner-round-gate",
  "trench-below-hurl": "inner-round-gate",
  "cobbled-street-v9": "inner-round-gate",
  "north-wall-walkway": "north-wall-4",
  "hengs-north-wall": "north-wall-4",
  "north-curtain-wall": "north-wall-4",
  "hidden-tunnel": "north-wall-4",
  "easternmost-gate-on-the-north-wall": "north-wall-4",
  "northern-ramparts-v9": "north-wall-4",
  "north-outer-round": "north-wall-4",
  "closed-shop-near-the-north-wall": "north-wall-4",
  "outer-wall-of-heng": "north-wall-4",
  "merlon-where-dorin-stands": "north-wall-4",
  "wall-at-the-northern-gate": "gate-of-the-plains",
  "main-way-to-the-north-gate": "gate-of-the-plains",
  "plains-bourse": "gate-of-the-plains",
  "gate-brick-pile": "gate-of-the-dawn",
  "storos-awning": "gate-of-the-dawn",
  "road-by-the-dawn-gate": "gate-of-the-dawn",
  "foot-of-the-city-wall": "gate-of-the-dawn",
  "southern-tower-v9": "gate-of-the-mountains",
  "west-wall-of-heng": "gate-of-the-dusk",
  "street-under-hengs-west-wall": "gate-of-the-dusk",
  "main-avenue-to-the-western-gate": "gate-of-the-dusk",
  "wharf-where-rheena-boards": "waterfront-3",
  "northern-waterfront": "waterfront-3",
  "wharves-2": "waterfront-3",
  "riverfront-wharves": "waterfront-3",
  "streets-by-the-river": "waterfront-3",
  "worst-fires-on-the-idryn": "waterfront-3",
  "riverside-public-bath": "waterfront-3",
  "streets-near-the-river": "waterfront-3",
  "low-lying-quarters": "waterfront-3",
  "rebbens-river-dock": "waterfront-3",
  "hidden-river-grating": "waterfront-3",
  "riverside-access-tunnel": "waterfront-3",
  "walls-dancer-fears": "waterfront-3",
  "dockside-cover": "waterfront-3",
  "rooftops-by-the-idryn": "waterfront-3",
  "landing-by-the-river-grating": "waterfront-3",
  "riverfront-barricade": "waterfront-3",
  "muddy-shore-at-heng": "riverside-wharf",
  "muddy-shore": "riverside-wharf",
  "bruneths-barge": "riverside-wharf",
  "old-rowboat": "north-bank-of-the-idryn",
  "leaky-punt": "north-bank-of-the-idryn",
  "eastward-bend": "easternmost-dock-of-heng",
  "south-shore-outside-heng": "outer-river-gate",
  "shore-where-the-king-watches": "outer-river-gate",
  "warehouse-roof-v9": "waterfront-warehouse",
  "childrens-tunnels": "catacombs-3",
  "diggers-tunnels": "catacombs-3",
  "tunnel-below-pungs-quarters": "catacombs-3",
  "side-street-at-the-double-doors": "pungs-compound",
  "avenue-by-the-tunnel": "hos-precincts",
  "roofed-gates-to-the-inner-round": "inner-round",
  "roof-above-the-inner-round": "inner-round",
  "three-storey-brick-building": "inner-round",
  "tall-building-beside-the-inner": "inner-round",
  "inner-gate-in-smokeys-report": "inner-round",
  "contested-thoroughfare": "inner-round",
  "north-wall-5": "inner-round",
  "southern-inner-round-gate": "inner-round",
  "greater-intermediate-round": "inner-round",
  "building-with-the-slitted-door": "inner-round",
  "training-grounds-2": "inner-round",
  "avenue-of-maras-advance": "inner-round",
  "heap-near-the-ruined-gate": "inner-round-river-gate",
  "lesser-intermediate": "central-round",
  "hide-merchants-bourse": "central-round",
  "alley-between-shrines": "street-of-the-gods",
  "small-altar-to-the-sleeping-goddess": "street-of-the-gods",
  "temple-precincts": "street-of-the-gods",
  "grand-temple-in-heng": "street-of-the-gods",
  "abandoned-temple-in-heng": "street-of-the-gods",
  "back-streets-near-the-temples": "street-of-the-gods",
  "streets-on-the-palace-approach": "palace-circle",
  "city-centre-2": "palace-circle",
  "governing-quarters-in-heng": "palace-circle",
  "central-precincts": "palace-circle",
  "inner-focus-of-li-heng": "palace-circle",
  "inner-focus-gate": "palace-circle",
  "inner-precinct-wall": "palace-circle",
  "court-gathering-place": "hall-of-prudence-and-conscientious-guidance",
  "back-alleys-near-trans-territory": "trans-leather-works",
  "night-market-in-heng": "thieves-street-in-heng",
  "market-streets-2": "thieves-street-in-heng",
  "drinking-basement": "thieves-street-in-heng",
  "alley-dorin-remembers": "thieves-street-in-heng",
  "side-alley-at-the-parting": "thieves-street-in-heng",
  "cobbled-alley-in-heng": "thieves-street-in-heng",
  "narrow-brick-alleys": "thieves-street-in-heng",
  "empty-streets-under-curfew": "thieves-street-in-heng",
  "empty-street-in-heng": "thieves-street-in-heng",
  "city-streets-of-heng": "thieves-street-in-heng",
  "main-streets-of-heng": "thieves-street-in-heng",
  "wayside-bar": "thieves-street-in-heng",
  "tailors-shop": "thieves-street-in-heng",
  "brothel-entrance-hall": "thieves-street-in-heng",
  "merchant-daughters-room": "thieves-street-in-heng",
  "city-back-alleys": "gang-headquarters",
  "contested-block": "gang-headquarters",
  "open-cellar-in-the-disputed-streets": "gang-headquarters",
  "flat-rooftop-2": "gang-headquarters",
  "appointed-rooftop": "gang-headquarters",
  "brick-chimney": "gang-headquarters",
  "other-watchers-roof": "gang-headquarters",
  "rooftop-where-nightchill-leaves-dorin": "gang-headquarters",
  "brick-ledge-of-the-lower-roof": "gang-headquarters",
  "lower-roof-opposite": "gang-headquarters",
  "alley-beneath-the-roof": "gang-headquarters",
  "dirt-cellar-of-the-ruin": "gang-headquarters",
  "beasts-roof": "gang-headquarters",
  "window-before-the-visit": "rafalls-headquarters",
  "street-outside-the-alley": "ullaras-family-barn",
  "dorins-last-rented-room": "caravanserai-district",
  "dorins-rented-room": "caravanserai-district",
  "dorins-rented-safe-room": "caravanserai-district",
  "roof-over-dorins-room": "caravanserai-district",
  "market-ullara-visits": "caravanserai-district",
  "amulet-stall": "caravanserai-district",
  "curved-boulevard": "caravanserai-district",
  "outer-round-rooftops": "caravanserai-district",
  "main-street-of-the-outer-round": "caravanserai-district",
  "alley-corner-in-the-outer-round": "caravanserai-district",
  "avenue-of-the-procession": "caravanserai-district",
  "opposite-corner": "rod-and-sceptre",
  "street-by-the-rod-and-sceptre": "rod-and-sceptre",
  "inn-housing-storo": "rod-and-sceptre",
  "stone-stairs-from-the-ice": "south-wall-3",
  "well-3": "hengs-city-temple",
  "river-gates": "outer-river-gate",
};

// High-contrast dynamic route palette keyed by character / group
const ROUTE_TINT = {
  "dancers-lament/dancer": "#8f1f18",
  "dancers-lament/kellanved": "#35466d",
  "dancers-lament/silk": "#226c6f",
  "dancers-lament/shimmer": "#8c3368",
  "dancers-lament/rheena": "#b36a1a",
  "dancers-lament/ho": "#5a3c7c",
  "dancers-lament/smokey": "#4a5d3b",
  "dancers-lament/ullara": "#7a5b2e",
  "dancers-lament/dassem-ultor": "#3d3f4a",
  "dancers-lament/pung": "#6d3b27",
  "dancers-lament/hallens": "#733058",
  "dancers-lament/mara": "#2d5c46",
  "dancers-lament/shalmanat": "#6e4e7c",
  "kellanveds-reach/silk": "#226c6f",
  "kellanveds-reach/dancer": "#8f1f18",
  "kellanveds-reach/kellanved": "#35466d",
  "kellanveds-reach/heboric-2": "#9c5624",
  "kellanveds-reach/smokey": "#4a5d3b",
  "kellanveds-reach/laseen": "#2c4257",
  "kellanveds-reach/mara": "#2d5c46",
  "return-of-the-crimson-guard/hurl": "#96241d",
  "return-of-the-crimson-guard/storo": "#2c5b6e",
  "return-of-the-crimson-guard/sunny": "#b56a18",
  "return-of-the-crimson-guard/silk": "#1f6f73",
  "return-of-the-crimson-guard/rell": "#5c3b6f",
  "return-of-the-crimson-guard/jalor": "#426a48",
  "return-of-the-crimson-guard/engineer-toc-blames": "#7a4e2d",
  "return-of-the-crimson-guard/banath": "#4d4b5a",
  "return-of-the-crimson-guard/toc-the-elder": "#6e3832",
  "grp-dorin-wu": "#692521",
  "grp-sword-dancers": "#7a2e5c",
  "grp-dancer-kellanved": "#3a3860",
  "grp-storo-squad": "#2a4e68",
};

// ── 3. Plane Geometry Helpers for Concentric Organic Block Subdivision ──────
const signed = (p) =>
  p.reduce((s, [x, y], i) => {
    const [a, b] = p[(i + 1) % p.length];
    return s + x * b - a * y;
  }, 0) / 2;
const facing = (p) => (signed(p) < 0 ? [...p].reverse() : p);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const centroid = (p) => {
  const s = signed(p) * 6;
  if (Math.abs(s) < 1e-6) return p[0];
  return p.reduce(
    ([x, y], [a, b], i) => {
      const [c, d] = p[(i + 1) % p.length];
      const k = a * d - c * b;
      return [x + ((a + c) * k) / s, y + ((b + d) * k) / s];
    },
    [0, 0],
  );
};
function insidePoly(p, [x, y]) {
  let on = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, d] = p[j];
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on;
  }
  return on;
}
function distToSeg([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function distToLine(pt, linePts, closed = false) {
  let best = Infinity;
  const n = closed ? linePts.length : linePts.length - 1;
  for (let i = 0; i < n; i++) {
    const d = distToSeg(pt, linePts[i], linePts[(i + 1) % linePts.length]);
    if (d < best) best = d;
  }
  return best;
}
function segCross(a, b, c, d) {
  const ccw = (p, q, r) => (r[1] - p[1]) * (q[0] - p[0]) > (q[1] - p[1]) * (r[0] - p[0]);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}
function polyCrossesLine(poly, linePts, minGap = 4.2, closed = false) {
  const lim = closed ? linePts.length : linePts.length - 1;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (distToLine(a, linePts, closed) < minGap) return true;
    if (distToLine(lerp(a, b, 0.5), linePts, closed) < minGap) return true;
    for (let j = 0; j < lim; j++) {
      if (segCross(a, b, linePts[j], linePts[(j + 1) % linePts.length])) return true;
    }
  }
  if (distToLine(centroid(poly), linePts, closed) < minGap + 1.5) return true;
  return false;
}
function clipHalfPlane(poly, origin, normal) {
  if (poly.length < 3) return [];
  const side = (p) => (p[0] - origin[0]) * normal[0] + (p[1] - origin[1]) * normal[1];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb || 1e-9);
      out.push(lerp(a, b, t));
    }
  }
  return out;
}
function insetPoly(pts, margin) {
  const p = facing(pts);
  let cur = p;
  for (let i = 0; i < p.length && cur.length >= 3; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const len = dist(a, b) || 1;
    const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    cur = clipHalfPlane(cur, [a[0] + n[0] * margin, a[1] + n[1] * margin], n);
  }
  return cur.length >= 3 && Math.abs(signed(cur)) > 18 ? cur : null;
}
function orientedFrame(pts) {
  let best = null;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], len = dist(a, b);
    if (len < 1) continue;
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], v = [-u[1], u[0]];
    const proj = (d) => {
      let lo = Infinity, hi = -Infinity;
      for (const q of pts) {
        const val = q[0] * d[0] + q[1] * d[1];
        if (val < lo) lo = val;
        if (val > hi) hi = val;
      }
      return [lo, hi];
    };
    const [u0, u1] = proj(u), [v0, v1] = proj(v);
    const w = u1 - u0, h = v1 - v0;
    if (!best || w * h < best.area) {
      const c = [
        ((u0 + u1) * u[0] + (v0 + v1) * v[0]) / 2,
        ((u0 + u1) * u[1] + (v0 + v1) * v[1]) / 2,
      ];
      best = { area: w * h, c, ...(w >= h ? { u, v, long: w, short: h } : { u: v, v: u, long: h, short: w }) };
    }
  }
  return best;
}

function subdivideQuarter(outline, { goal = 780, gap = 2.6, bend = 0.55, seed = 7, skip = 0, hatch = "diagonal", kind = "district" } = {}) {
  const rnd = dice(seed);
  const out = [];
  function split(poly, depth) {
    const area = Math.abs(signed(poly));
    const f = orientedFrame(poly);
    if (!f || area < 90 || f.short < 9.5) return;
    if (area < goal * rnd(0.72, 1.42) || f.long < 22 || depth > 6) {
      if (skip > 0 && rnd() < skip) return;
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 75) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
      return;
    }
    const shift = f.long * rnd(-0.14, 0.14);
    const ang = rad(rnd(-11, 11) * bend);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const n = [f.u[0] * ca - f.u[1] * sa, f.u[0] * sa + f.u[1] * ca];
    const origin = [f.c[0] + f.u[0] * shift, f.c[1] + f.u[1] * shift];
    const left = clipHalfPlane(poly, [origin[0] - n[0] * (gap * 0.35), origin[1] - n[1] * (gap * 0.35)], [-n[0], -n[1]]);
    const right = clipHalfPlane(poly, [origin[0] + n[0] * (gap * 0.35), origin[1] + n[1] * (gap * 0.35)], n);
    if (left.length >= 3 && right.length >= 3 && Math.abs(signed(left)) > 85 && Math.abs(signed(right)) > 85) {
      split(left, depth + 1);
      split(right, depth + 1);
    } else {
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 75) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
    }
  }
  split(facing(outline), 0);
  return out;
}

// Organic multi-lobed woodland contour (zero geometric hexagons!)
function organicGrove([cx, cy], rx, ry, seed = 1) {
  const rnd = dice(seed);
  const raw = [];
  const lobes = 12;
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const mod = 0.78 + 0.32 * rnd() + 0.14 * Math.sin(a * 3 + seed);
    raw.push([cx + Math.cos(a) * rx * mod, cy + Math.sin(a) * ry * mod]);
  }
  return smooth(raw, 4, true).map((p) => p.map(round));
}

// All drawn gate & bridge coordinates across all 4 concentric rings
const PALACE_GATES = [[700, 316], [700, 476], [596, 396], [804, 396]];
const INNER_GATES = [SPOT["inner-round-gate"], G_INN_NW, G_INN_W, [904, 412], [700, 564]];
const CENTRAL_GATES = [[700, 200], G_CEN_NW, [370, 442], [1030, 442], [700, 688], G_CEN_SW_QUAY, G_CEN_SE_QUAY, CENTRAL_W_N, CENTRAL_W_S, CENTRAL_E_N, CENTRAL_E_S];
const OUTER_GATES = [
  SPOT["gate-of-the-plains"],
  SPOT["gate-of-the-dawn"],
  SPOT["gate-of-the-dusk"],
  SPOT["gate-of-the-mountains"],
  OUTER_W_N,
  OUTER_W_S,
  OUTER_E_N,
  OUTER_E_S,
];
const ALL_DRAWN_BRIDGES = [OUTER_W_BRIDGE, CENTRAL_W_BRIDGE, CENTRAL_BRIDGE, CENTRAL_E_BRIDGE, OUTER_E_BRIDGE];

// ── 4. Bespoke Engraved Civic & Architectural Parts ─────────────────────────
function drawWallRun(pts, thickness, { closed = false, tint = PAL.outerWall, bastions = true, bastionEvery = 2, gates = [], ditch = false, cx = 700, cy = 466 } = {}) {
  const run = closed ? [...pts, pts[0]] : pts;
  const parts = [];
  if (ditch) {
    const outerBerm = pts
      .slice(closed ? 0 : 1, closed ? pts.length : pts.length - 1)
      .map(([x, y]) => {
        const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
        return [round(x + (dx / l) * 14), round(y + (dy / l) * 14)];
      })
      .filter((p) => !insidePoly(IDRYN_POLY, p) && distToLine(p, IDRYN_CENTER) > 30);
    if (outerBerm.length > 2) parts.push(line(closed ? [...outerBerm, outerBerm[0]] : outerBerm, 0.55, "guide"));
  }
  const sh = ribbon(run.map(([x, y]) => [x + 2.2, y + 3.0]), thickness + 2.0);
  parts.push(shape(sh, "shade"));
  parts.push(shape(ribbon(run, thickness), "metal", tint, "cross"));
  parts.push(line(run, 0.72, "wall"));

  if (bastions) {
    const rOuter = thickness * 0.54;
    const rCap = Math.max(2.6, thickness * 0.28);
    const start = closed ? 0 : 1;
    const end = closed ? pts.length : pts.length - 1;
    for (let i = start; i < end; i += bastionEvery) {
      const p = pts[i];
      if (gates.some((g) => dist(p, g) < 34)) continue;
      if (insidePoly(IDRYN_POLY, p) || distToLine(p, IDRYN_CENTER) < 30) continue;
      parts.push(plateShape(ring(p[0], p[1], rOuter, rOuter, 6), PAL.wallMid, { weight: 0.65 }));
      parts.push(shape(ring(p[0], p[1], rCap, rCap, 6), "roof", PAL.wallCap));
    }
  }
  return group(...parts);
}

function drawGatehouse([cx, cy], angleDeg, w = 34, h = 22, { dark = true } = {}) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const gapW = Math.max(4.6, w * 0.16);
  const leftWing = [pt(-w / 2, -h / 2), pt(-gapW, -h / 2), pt(-gapW, h / 2), pt(-w / 2, h / 2)];
  const rightWing = [pt(gapW, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(gapW, h / 2)];
  const tunnel = [pt(-gapW, -h * 0.58), pt(gapW, -h * 0.58), pt(gapW, h * 0.58), pt(-gapW, h * 0.58)];
  const wingTint = dark ? PAL.outerWall : PAL.stone;
  return group(
    plateShape(tunnel, PAL.stoneLight, { stroke: false }),
    plateShape(leftWing, wingTint, { hatch: "cross", weight: 0.8 }),
    plateShape(rightWing, wingTint, { hatch: "cross", weight: 0.8 }),
    shape(ring(...pt(-w * 0.44, -h * 0.42), 4.2, 4.2, 8), "roof", PAL.wallCap),
    shape(ring(...pt(w * 0.44, -h * 0.42), 4.2, 4.2, 8), "roof", PAL.wallCap),
    line([pt(-gapW, -h * 0.58), pt(-gapW, h * 0.58)], 1.15, "wall"),
    line([pt(gapW, -h * 0.58), pt(gapW, h * 0.58)], 1.15, "wall"),
  );
}

// Iron-grilled River Gate & Stone Bridge anchored EXACTLY at northPt and southPt (capping wall terminations!)
function drawRiverGateSpan(northPt, southPt, width = 14) {
  const dx = southPt[0] - northPt[0], dy = southPt[1] - northPt[1];
  const span = Math.hypot(dx, dy) || 1;
  // Unit axis along bridge (v: north -> south) and perpendicular across deck (u)
  const vx = dx / span, vy = dy / span;
  const ux = -vy, uy = vx;
  const cx = (northPt[0] + southPt[0]) / 2, cy = (northPt[1] + southPt[1]) / 2;
  const L = span / 2, W = width / 2;
  const pt = (u, v) => [round(cx + u * ux + v * vx), round(cy + u * uy + v * vy)];

  const deck = [pt(-W, -L), pt(W, -L), pt(W, L), pt(-W, L)];
  // Heavy masonry abutment piers centered squarely over northPt (v=-L) and southPt (v=+L)
  const northPier = [pt(-W - 6, -L - 7), pt(W + 6, -L - 7), pt(W + 6, -L + 6), pt(-W - 6, -L + 6)];
  const southPier = [pt(-W - 6, L - 6), pt(W + 6, L - 6), pt(W + 6, L + 7), pt(-W - 6, L + 7)];
  const parts = [
    shape(deck.map(([x, y]) => [x + 1.8, y + 2.4]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([pt(-W, -L), pt(-W, L)], 1.2, "wall"),
    line([pt(W, -L), pt(W, L)], 1.2, "wall"),
    plateShape(northPier, PAL.outerWall, { hatch: "cross", weight: 0.9 }),
    plateShape(southPier, PAL.outerWall, { hatch: "cross", weight: 0.9 }),
  ];
  for (const v of [-L * 0.44, 0, L * 0.44]) {
    parts.push(line([pt(-W, v), pt(W, v)], 0.9, "wall"));
  }
  parts.push(
    shape(ring(...pt(0, -L - 0.5), 4.6, 4.6, 8), "roof", PAL.wallCap),
    shape(ring(...pt(0, L + 0.5), 4.6, 4.6, 8), "roof", PAL.wallCap),
  );
  return group(...parts);
}

function drawStoneBridge([cx, cy], angleDeg, span = 56, width = 12) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = span / 2, W = width / 2;
  const deck = [pt(-W, -L), pt(W, -L), pt(W, L), pt(-W, L)];
  return group(
    shape(deck.map(([x, y]) => [x + 1.6, y + 2.2]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([pt(-W, -L), pt(-W, L)], 1.15, "wall"),
    line([pt(W, -L), pt(W, L)], 1.15, "wall"),
    plateShape([pt(-W - 4, -L * 0.35), pt(-W, -L * 0.5), pt(-W, -L * 0.2)], PAL.stone, { weight: 0.65 }),
    plateShape([pt(W + 4, -L * 0.35), pt(W, -L * 0.5), pt(W, -L * 0.2)], PAL.stone, { weight: 0.65 }),
    plateShape([pt(-W - 4, L * 0.35), pt(-W, L * 0.5), pt(-W, L * 0.2)], PAL.stone, { weight: 0.65 }),
    plateShape([pt(W + 4, L * 0.35), pt(W, L * 0.5), pt(W, L * 0.2)], PAL.stone, { weight: 0.65 }),
  );
}

// Square architectural sanctuary / temple icon (distinct square plinth vs circular vault shafts!)
function drawSanctuaryTemple([cx, cy], r = 14) {
  const outer = box(cx - r, cy - r, r * 2, r * 2);
  const inner = [[cx, cy - r * 0.78], [cx + r * 0.78, cy], [cx, cy + r * 0.78], [cx - r * 0.78, cy]];
  const cap = box(cx - r * 0.3, cy - r * 0.3, r * 0.6, r * 0.6);
  return group(
    shape(outer.map(([x, y]) => [x + 1.6, y + 2.0]), "shade"),
    plateShape(outer, PAL.stone, { hatch: "cross", weight: 0.88 }),
    plateShape(inner, PAL.marble, { weight: 0.68 }),
    shape(cap, "roof", PAL.templeRoof),
  );
}

function drawPalaceComplex() {
  const parts = [];
  parts.push(plateShape(ring(700, 396, 94, 70, 28), PAL.courtyard, { stroke: false }));
  // Lush green Palace Gardens tucked cleanly in SW quadrant of Palace Circle (clear of center PALACE CIRCLE title!)
  const garden = [[620, 418], [672, 418], [674, 452], [646, 456], [622, 444]];
  parts.push(
    plateShape(garden, PAL.garden, { weight: 0.7 }),
    line([[628, 436], [668, 436]], 0.55, "guide"),
    line([[646, 422], [646, 452]], 0.55, "guide"),
  );
  // Palace of the Protectress in north half of Palace Circle (leaving central band y=384..414 100% open!)
  const mainHall = box(668, 336, 56, 32);
  const innerCourt = box(680, 344, 32, 16);
  const sistersWing = box(630, 348, 30, 18);
  parts.push(
    shape(mainHall.map(([x, y]) => [x + 2, y + 2.4]), "shade"),
    plateShape(mainHall, PAL.marble, { hatch: "cross", weight: 0.9 }),
    plateShape(innerCourt, PAL.courtyard, { weight: 0.65 }),
    plateShape(sistersWing, PAL.stoneLight, { hatch: "diagonal", weight: 0.75 }),
  );
  // Heng's City Temple & Shalmanat's Sanctum tucked cleanly into SE quadrant (zero overlap with PALACE CIRCLE!)
  parts.push(drawSanctuaryTemple(SPOT["hengs-city-temple"], 13));
  // High Tower of Li Heng in NE quadrant (square keep plinth with dark tower spire!)
  const [hx, hy] = SPOT["high-tower-of-li-heng"];
  parts.push(
    shape(box(hx - 9 + 1.8, hy - 9 + 2.2, 18, 18), "shade"),
    plateShape(box(hx - 9, hy - 9, 18, 18), PAL.innerWall, { hatch: "cross", weight: 0.85 }),
    plateShape(box(hx - 5, hy - 5, 10, 10), PAL.stoneLight, { weight: 0.65 }),
    shape(box(hx - 2.6, hy - 2.6, 5.2, 5.2), "roof", PAL.wallCap),
  );
  return group(...parts);
}

function drawCircularHall([cx, cy], r = 16) {
  const outer = box(cx - r, cy - r * 0.86, r * 2, r * 1.72);
  return group(
    shape(outer.map(([x, y]) => [x + 1.6, y + 2.0]), "shade"),
    plateShape(outer, PAL.stoneLight, { hatch: "diagonal", weight: 0.85 }),
    plateShape(ring(cx, cy, r * 0.56, r * 0.56, 12), PAL.courtyard, { weight: 0.6 }),
    shape(ring(cx, cy, r * 0.22, r * 0.22, 8), "roof", PAL.templeRoof),
  );
}

function drawCourtyardCompound([cx, cy], w, h, deg = 0, { roof = PAL.stone, hatch = "diagonal" } = {}) {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const outer = [pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)];
  const inner = [pt(-w * 0.26, -h * 0.24), pt(w * 0.26, -h * 0.24), pt(w * 0.26, h * 0.24), pt(-w * 0.26, h * 0.24)];
  return group(
    shape(outer.map(([x, y]) => [x + 1.6, y + 2]), "shade"),
    plateShape(outer, roof, { hatch, weight: 0.82 }),
    plateShape(inner, PAL.courtyard, { weight: 0.55 }),
  );
}

function drawBuilding([cx, cy], w, h, deg = 0, tint = PAL.stoneLight, hatch = "diagonal") {
  const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const pts = [pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)];
  return group(
    shape(pts.map(([x, y]) => [x + 1.4, y + 1.8]), "shade"),
    plateShape(pts, tint, { hatch, weight: 0.78 }),
    line([pt(-w * 0.44, 0), pt(w * 0.44, 0)], 0.55, "wall"),
  );
}

// High-contrast circular subterranean vault grate (dark ring + bright collar + bold diagonal X grate!)
// Visually unmistakable against square sanctuaries even in pure monochrome Ink!
function drawVaultEntry([cx, cy], r = 8.4) {
  const d = r * 0.54;
  return group(
    shape(ring(cx, cy, r, r, 16), "roof", PAL.vaultDark),
    plateShape(ring(cx, cy, r * 0.72, r * 0.72, 16), PAL.vaultLight, { weight: 0.85 }),
    line([[cx - d, cy - d], [cx + d, cy + d]], 1.4, "wall"),
    line([[cx - d, cy + d], [cx + d, cy - d]], 1.4, "wall"),
  );
}

function drawWaterfrontPiers() {
  const piers = [
    [[378, 580], [378, 594]],
    [[486, 580], [486, 594]],
    [[518, 578], [518, 592]],
    [[546, 578], [546, 594]],
    [[574, 578], [574, 592]],
    [[758, 580], [758, 594]],
    [[784, 581], [784, 596]],
    [[810, 582], [810, 595]],
    [[1024, 596], [1024, 610]],
    [[1044, 598], [1044, 612]],
  ];
  const parts = [];
  const northQuay = IDRYN_RIB.north.filter(([x]) => x > 266 && x < 1126);
  const southQuay = IDRYN_RIB.south.filter(([x]) => x > 292 && x < 1094);
  if (northQuay.length > 2) parts.push(line(northQuay, 2.0, "wall"));
  if (southQuay.length > 2) parts.push(line(southQuay, 1.8, "wall"));
  for (const [a, b] of piers) {
    parts.push(plateShape(ribbon([a, b], 4.6), PAL.timber, { weight: 0.65 }));
  }
  return group(...parts);
}

function drawRiverFlowLines() {
  const parts = [];
  const sampleFlow = (side, k, x0, x1) => {
    const out = [];
    for (let i = 0; i < IDRYN_CENTER.length; i++) {
      const p = IDRYN_CENTER[i];
      if (p[0] < x0 || p[0] > x1) continue;
      const bank = side < 0 ? IDRYN_RIB.north[i] : IDRYN_RIB.south[i];
      const q = lerp(p, bank, k).map(round);
      if (insidePoly(IDRYN_POLY, q)) out.push(q);
    }
    return out;
  };
  for (const [side, k, x0, x1] of [
    [-1, 0.56, 20, 246], [1, 0.56, 20, 246],
    [-1, 0.52, 304, 422], [1, 0.52, 304, 422],
    [-1, 0.55, 474, 676], [1, 0.55, 474, 676],
    [-1, 0.55, 728, 916], [1, 0.55, 728, 916],
    [-1, 0.54, 976, 1086], [1, 0.54, 976, 1086],
    [-1, 0.56, 1152, 1384], [1, 0.56, 1152, 1384],
  ]) {
    const pts = sampleFlow(side, k, x0, x1);
    if (pts.length > 2) parts.push(line(pts, 0.45, "canal"));
  }
  return group(...parts);
}

function northGlyph([cx, cy], r) {
  const y = cy - r - 11, h = 9.5, w = 6.8;
  return group(
    line([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.45, "wall"),
    line([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.55, "wall"),
    line([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.45, "wall"),
  );
}

// ── 5. Reference-Only Cartographic Furniture (Title Plaque, High-Contrast Survey Key, Compass Rose) ──
function buildFurniture() {
  const [tx, ty, tw, th] = TITLE_BOX;
  const [kx, ky, kw, kh] = KEY_BOX;
  return group(
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    // Key row 1: Concentric walls & gates (thick dark wall bar + bastion turret)
    shape(box(kx + 16, ky + 38, 24, 6.5), "metal", PAL.outerWall, "cross"),
    shape(ring(kx + 28, ky + 41.2, 3.2, 3.2, 6), "roof", PAL.wallCap),
    // Key row 2: Palace, tower & temples (crisp square sanctuary plinth + diamond sanctuary roof)
    drawSanctuaryTemple([kx + 28, ky + 62], 6.8),
    // Key row 3: Catacomb & sewer entries (high-contrast circular vault grate with bold X)
    drawVaultEntry([kx + 28, ky + 84], 6.6),
    // Key row 4: Estimated walled quarters (two light diagonal-hatched ward blocks)
    plateShape(
      [[kx + 16, ky + 100], [kx + 27, ky + 99], [kx + 26, ky + 111], [kx + 15, ky + 110]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    plateShape(
      [[kx + 30, ky + 100], [kx + 41, ky + 102], [kx + 40, ky + 111], [kx + 29, ky + 110]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    // Engraved wind compass rose in open SE corner
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 36, { kind: "wind" }),
    northGlyph(COMPASS_AT, 36),
  );
}

// ── 6. Terrain, Gate-Respecting Street Network & Organic Ring-Carved Urban Fabric ─
function buildLand() {
  const hills = [
    [[378, 52], [456, 38], [538, 48]],
    [[862, 46], [948, 36], [1028, 50]],
    [[48, 232], [116, 212], [186, 224]],
    [[44, 336], [108, 320], [166, 330]],
    [[1214, 224], [1286, 210], [1356, 228]],
    [[1230, 326], [1298, 314], [1358, 328]],
    [[86, 858], [176, 834], [274, 852]],
    [[346, 888], [446, 868], [546, 884]],
    [[864, 888], [968, 866], [1068, 884]],
    [[1096, 796], [1174, 782], [1246, 796]],
  ];

  // Uniform engraved exterior plains (hills only — zero Ink-dropout forest patches or smudges!)
  const forests = [];

  // Concentric ring boulevards & cardinal/radial streets — EVERY wall crossing passes DEAD-CENTER through a drawn gatehouse or bridge!
  const roads = [
    // 0. North Grand Axis (through Gate of the Plains -> Central N Gate -> Inner Round Gate -> Palace N Gate)
    {
      kind: "highway",
      points: [[700, -14], [700, 114], [700, 146], [700, 200], [700, 224], [700, 260], [700, 286], [700, 316], [700, 336]],
    },
    // 1. South Grand Axis (through Palace S Gate -> Inner S Gate -> Central Bridge -> Central S Gate -> Gate of the Mountains)
    {
      kind: "highway",
      points: [[700, 456], [700, 476], [700, 516], [700, 564], [700, 574], [700, 604], [700, 634], [700, 688], [700, 766], [700, 818], [700, 974]],
    },
    // 2. West Grand Axis (through Gate of the Dusk -> Central W Gate -> Inner W Gate -> Palace W Gate)
    {
      kind: "highway",
      points: [[-14, 466], [112, 466], [228, 466], [306, 456], [370, 442], [434, 435], G_INN_W, [550, 412], [596, 396], [614, 396]],
    },
    // 3. East Grand Axis (through Palace E Gate -> Inner E Gate -> Central E Gate -> Gate of the Dawn)
    {
      kind: "highway",
      points: [[786, 396], [804, 396], [854, 404], [904, 412], [966, 426], [1030, 442], [1102, 454], [1172, 466], [1292, 466], [1414, 466]],
    },
    // 4. Palace Circle Interior Ring Loop (connects all 4 Palace gates & sanctuaries cleanly around PALACE CIRCLE title!)
    {
      kind: "street",
      points: ellipseArc(700, 396, 86, 62, 0, 360, 28),
    },
    // 5. Inner Round Concentric Avenue (hugs inside Inner Wall at rx=190, ry=142 -> clears Temple of Burn, Street of the Gods & Inner Round!)
    {
      kind: "avenue",
      points: ellipseArc(700, 412, 190, 142, 0, 360, 40),
    },
    // 6. Central Round Concentric Avenue (hugs inside Central Wall at rx=310, ry=226 -> clears CENTRAL ROUND & Ho's Precincts!)
    {
      kind: "avenue",
      points: ellipseArc(700, 442, 310, 226, 149, 393, 36),
    },
    // 7. Outer Round Concentric Avenue (hugs inside Outer Wall at rx=446, ry=330 -> clears OUTER ROUND, Pung's, Catacombs & Caravanserai!)
    {
      kind: "avenue",
      points: ellipseArc(700, 466, 446, 330, 159, 383, 40),
    },
    // 8. Waterfront Quay Boulevard (Dry North Bank passing dead-center through BOTH open Central quay gatehouses north of the bridge piers!)
    {
      kind: "street",
      points: [
        [260, 582], [314, 574], [368, 570], G_CEN_SW_QUAY, [430, 570], [492, 570], [548, 570],
        [628, 570], [700, 572], [784, 572], [866, 572], [960, 572], G_CEN_SE_QUAY, [1038, 586], [1134, 592],
      ],
    },
    // 9. South Bank Embankment Road (Dry South Bank connecting all 5 bridges!)
    {
      kind: "street",
      points: [
        [286, 642], [372, 636], [458, 634], [580, 634], [700, 634],
        [820, 640], [936, 646], [1024, 652], [1101, 656],
      ],
    },
    // 10. South Rounds Inner Ring Avenue (cleanly INSIDE OUTER_ARC_SOUTH & south of SOUTH ROUNDS & Rod and Sceptre!)
    {
      kind: "street",
      points: smooth([
        [304, 642], [386, 712], [520, 760], [642, 772], [700, 772],
        [786, 764], [932, 736], [1038, 682], [1086, 656],
      ], 12),
    },
    // 11. NW Diagonal Avenue (Caravanserai -> Ullara's Barn -> NW Central Gate -> Gang HQ -> Covered Gatehouse -> Street of the Gods!)
    {
      kind: "street",
      points: [
        [306, 446], [316, 398], [358, 368], G_CEN_NW, [446, 356], [490, 342], G_INN_NW, [552, 366], [556, 396], [550, 412],
      ],
    },
    // 12. West River Gate Bridge Crossing (EXACT bridge centerline!)
    {
      kind: "street",
      points: [[260, 582], OUTER_W_N, OUTER_W_BRIDGE, OUTER_W_S, [286, 642]],
    },
    // 13. West Central Bridge Crossing (EXACT bridge centerline!)
    {
      kind: "street",
      points: [[430, 570], CENTRAL_W_N, CENTRAL_W_BRIDGE, CENTRAL_W_S, [458, 634]],
    },
    // 14. East Central Bridge Crossing (EXACT bridge centerline!)
    {
      kind: "street",
      points: [[960, 572], CENTRAL_E_N, CENTRAL_E_BRIDGE, CENTRAL_E_S, [936, 646]],
    },
    // 15. Outer River Gate Bridge Crossing (EXACT bridge centerline!)
    {
      kind: "street",
      points: [[1134, 592], OUTER_E_N, OUTER_E_BRIDGE, OUTER_E_S, [1101, 656]],
    },
    // 16. Pung's Compound & Warehouse Lane (cleanly south of Pung's Compound title inside Outer Round!)
    {
      kind: "lane",
      points: [[700, 176], [764, 194], [862, 206], [924, 240]],
    },
    // 17. SW Outer Link (Caravanserai -> Rafall's HQ from due north -> Waterfront Warehouse -> Quay)
    {
      kind: "lane",
      points: [[306, 456], [338, 480], [338, 510], [344, 548], [368, 570]],
    },
    // 18. SW Central Link (West Grand Axis -> Thieves' Street -> Tran's Leatherworks -> straight down to Quay, clearing "Waterfront" title!)
    {
      kind: "lane",
      points: [[434, 435], [462, 476], [492, 526], [492, 554], [492, 570]],
    },
    // 19. Outer Southwest Pilgrim Track (outside South Wall)
    {
      kind: "track",
      points: smooth([[60, 810], [260, 842], [492, 858], [700, 818]], 12),
    },
  ];

  // Dense, Authentic Concentric Annular Wedge Quarters across all 4 rings!
  function buildRingSectors(cx, cy, rx0, ry0, rx1, ry1, degRanges, opts) {
    const sectors = [];
    for (const [d0, d1] of degRanges) {
      const outerArc = ellipseArc(cx, cy, rx1, ry1, d0, d1, 6);
      const innerArc = ellipseArc(cx, cy, rx0, ry0, d1, d0, 6);
      sectors.push({ poly: [...outerArc, ...innerArc], ...opts });
    }
    return sectors;
  }

  const quarters = [
    // Inner Round dense residential & temple-precinct blocks
    ...buildRingSectors(
      700, 410, 114, 90, 192, 142,
      [[6, 44], [46, 84], [96, 134], [136, 174], [186, 224], [226, 264], [276, 314], [316, 354]],
      { goal: 640, seed: 13, hatch: "horizontal", skip: 0.08 },
    ),
    // Central Round dense merchant & tenement blocks (north of Idryn)
    ...buildRingSectors(
      700, 438, 214, 160, 318, 232,
      [[154, 178], [182, 208], [210, 238], [240, 266], [274, 300], [302, 330], [332, 358], [2, 26]],
      { goal: 740, seed: 29, hatch: "diagonal", skip: 0.06 },
    ),
    // Outer Round widest tenement & workshop quarters (north of Idryn — strictly non-overlapping angle wedges!)
    ...buildRingSectors(
      700, 460, 342, 252, 460, 340,
      [[162, 186], [188, 212], [214, 238], [240, 266], [274, 298], [300, 324], [326, 352], [354, 360], [2, 24]],
      { goal: 860, seed: 47, hatch: "diagonal", skip: 0.08 },
    ),
    // South Rounds & South Quarter blocks (south of River Idryn)
    ...buildRingSectors(
      700, 466, 286, 206, 456, 338,
      [[32, 54], [56, 76], [78, 88], [92, 108], [110, 130], [132, 150]],
      { goal: 880, seed: 71, hatch: "diagonal", skip: 0.12 },
    ),
  ];

  // Clear footprints around monumental palaces, temples, compounds, gates, vaults & title pockets
  const keepOuts = [
    [[700, 396], 106],
    [SPOT["main-temple-of-burn"], 24],
    [REST_TITLES["main-temple-of-burn"].at, 28],
    [REST_TITLES["pungs-compound"].at, 32],
    [REST_TITLES["catacombs-3"].at, 26],
    [REST_TITLES["central-round"].at, 30],
    [REST_TITLES["outer-round"].at, 28],
    [REST_TITLES["caravanserai-district"].at, 26],
    [REST_TITLES["hos-precincts"].at, 24],
    [REST_TITLES["waterfront-3"].at, 24],
    [SPOT.mausoleum, 22],
    [SPOT["hall-of-prudence-and-conscientious-guidance"], 26],
    [SPOT["main-temple-of-fener"], 26],
    [SPOT["pungs-compound"], 28],
    [SPOT["warehouse-2"], 26],
    [SPOT["caravanserai-district"], 32],
    [SPOT["ullaras-family-barn"], 22],
    [SPOT["gang-headquarters"], 22],
    [SPOT["rafalls-headquarters"], 22],
    [SPOT["trans-leather-works"], 22],
    [SPOT["waterfront-warehouse"], 24],
    [SPOT["rod-and-sceptre"], 22],
    [SPOT["catacombs-3"], 20],
    [SPOT["hos-precincts"], 20],
    [SPOT["dal-hon-mages-cell"], 16],
    [SPOT["limestone-chamber-by-the-jackal"], 20],
    [SPOT["tunnel-to-the-river-in-heng"], 18],
    ...OUTER_GATES.map((g) => [g, 28]),
    ...INNER_GATES.map((g) => [g, 20]),
    ...CENTRAL_GATES.map((g) => [g, 20]),
  ];

  const blocks = [];
  for (let qi = 0; qi < quarters.length; qi++) {
    const q = quarters[qi];
    const made = subdivideQuarter(q.poly, { ...q, seed: q.seed + qi * 11 });
    for (const b of made) {
      const c = centroid(b.points);
      if (insidePoly(IDRYN_POLY, c) || distToLine(c, IDRYN_CENTER) < 32) continue;
      if (b.points.some((p) => insidePoly(IDRYN_POLY, p) || distToLine(p, IDRYN_CENTER) < 23)) continue;
      if (distToLine(c, RING_OUTER, true) < 13) continue;
      if (distToLine(c, CENTRAL_ARC_NORTH, false) < 9.5) continue;
      if (distToLine(c, CENTRAL_ARC_SOUTH, false) < 9.5) continue;
      if (distToLine(c, RING_INNER, true) < 9.5) continue;
      if (keepOuts.some(([pt, r]) => dist(c, pt) < r)) continue;
      if (roads.some((r) => polyCrossesLine(b.points, r.points, r.kind === "highway" || r.kind === "avenue" ? 4.8 : 3.6))) continue;
      blocks.push(b);
    }
  }

  return { coast: [], lakes: [], rivers: [], ridges: [], hills, forests, deserts: [], marshes: [], blocks, roads };
}

function buildScene() {
  const parts = [];

  // 1. River Idryn channel, engraved flow lines, stone quays & projecting timber piers
  parts.push(
    shape(IDRYN_POLY, "water"),
    drawRiverFlowLines(),
    drawWaterfrontPiers(),
  );

  // 2. Four Concentric Walled Rounds (Outer & Central terminate cleanly into the bridge piers!)
  parts.push(
    drawWallRun(OUTER_ARC_NORTH, 12.5, { closed: false, tint: PAL.outerWall, bastions: true, bastionEvery: 2, gates: OUTER_GATES, ditch: true }),
    drawWallRun(OUTER_ARC_SOUTH, 12.5, { closed: false, tint: PAL.outerWall, bastions: true, bastionEvery: 2, gates: OUTER_GATES, ditch: true }),
    drawWallRun(CENTRAL_ARC_NORTH, 7.2, { closed: false, tint: PAL.wallMid, bastions: true, bastionEvery: 3, gates: CENTRAL_GATES }),
    drawWallRun(CENTRAL_ARC_SOUTH, 7.2, { closed: false, tint: PAL.wallMid, bastions: true, bastionEvery: 3, gates: CENTRAL_GATES }),
    drawWallRun(RING_INNER, 8.6, { closed: true, tint: PAL.innerWall, bastions: true, bastionEvery: 2, gates: INNER_GATES }),
    drawWallRun(RING_PALACE, 5.4, { closed: true, tint: PAL.innerWall, bastions: true, bastionEvery: 4, gates: PALACE_GATES }),
  );

  // 3. Fortified Gatehouses at EVERY road-wall crossing & Flush Iron-Grilled River Gate Bridges!
  parts.push(
    // Outer Round cardinal gates
    drawGatehouse(SPOT["gate-of-the-plains"], 0, 38, 24),
    drawGatehouse(SPOT["gate-of-the-mountains"], 0, 38, 24),
    drawGatehouse(SPOT["gate-of-the-dusk"], 90, 36, 22),
    drawGatehouse(SPOT["gate-of-the-dawn"], 90, 36, 22),
    // Five River Bridges (drawn AFTER walls so masonry flank piers cleanly cap wall ends!)
    drawRiverGateSpan(OUTER_W_N, OUTER_W_S, 15),
    drawRiverGateSpan(CENTRAL_W_N, CENTRAL_W_S, 12),
    drawStoneBridge(CENTRAL_BRIDGE, 0, 56, 12),
    drawRiverGateSpan(CENTRAL_E_N, CENTRAL_E_S, 12),
    drawRiverGateSpan(OUTER_E_N, OUTER_E_S, 15),
    // Central Round land gates (including NW Central Gate & BOTH Waterfront Quay Gatehouses north of the bridge piers!)
    drawGatehouse([700, 200], 0, 24, 15, { dark: false }),
    drawGatehouse(G_CEN_NW, ellipseTangentDeg(330, 242, 204), 22, 15, { dark: false }),
    drawGatehouse([370, 442], 90, 22, 15, { dark: false }),
    drawGatehouse([1030, 442], 90, 22, 15, { dark: false }),
    drawGatehouse([700, 688], 0, 22, 15, { dark: false }),
    drawGatehouse(G_CEN_SW_QUAY, ellipseTangentDeg(330, 242, 148.07), 20, 13, { dark: false }),
    drawGatehouse(G_CEN_SE_QUAY, ellipseTangentDeg(330, 242, 32.49), 20, 13, { dark: false }),
    // Inner Round gates (all 5 crossings!)
    drawGatehouse(SPOT["inner-round-gate"], 0, 28, 18),
    drawGatehouse(G_INN_NW, ellipseTangentDeg(204, 152, 210), 26, 16),
    drawGatehouse(G_INN_W, ellipseTangentDeg(204, 152, 174), 22, 15, { dark: false }),
    drawGatehouse([904, 412], 90, 22, 15, { dark: false }),
    drawGatehouse([700, 564], 0, 24, 16, { dark: false }),
    // Palace Circle gates (ALL FOUR cardinal gates — N, S, W, E!)
    drawGatehouse([700, 316], 0, 18, 12, { dark: false }),
    drawGatehouse([700, 476], 0, 18, 12, { dark: false }),
    drawGatehouse([596, 396], 90, 18, 12, { dark: false }),
    drawGatehouse([804, 396], 90, 18, 12, { dark: false }),
    // Prominent defensive wall towers
    shape(ring(...SPOT["westernmost-tower-of-the-north-wall"], 8.5, 8.5, 8), "metal", PAL.outerWall, "cross"),
    shape(ring(...SPOT["westernmost-tower-of-the-north-wall"], 4.2, 4.2, 8), "roof", PAL.wallCap),
    shape(ring(...SPOT["besieged-tower-at-heng"], 8.5, 8.5, 8), "metal", PAL.outerWall, "cross"),
    shape(ring(...SPOT["besieged-tower-at-heng"], 4.2, 4.2, 8), "roof", PAL.wallCap),
  );

  // 4. Core Palace Complex & Iconic Urban Landmarks (square sanctuaries vs circular vault grates!)
  parts.push(
    drawPalaceComplex(),
    drawSanctuaryTemple(SPOT["main-temple-of-burn"], 14),
    drawCircularHall(SPOT["hall-of-prudence-and-conscientious-guidance"], 16),
    drawCourtyardCompound(SPOT["main-temple-of-fener"], 30, 22, 12, { roof: PAL.stone, hatch: "cross" }),
    drawBuilding(SPOT.mausoleum, 22, 14, -72, PAL.stone, "cross"),
    drawCourtyardCompound(SPOT["pungs-compound"], 34, 22, 8, { roof: PAL.timber, hatch: "diagonal" }),
    drawBuilding(SPOT["warehouse-2"], 30, 17, 16, PAL.stone, "brick"),
    drawCourtyardCompound(SPOT["caravanserai-district"], 40, 24, -8, { roof: PAL.stoneLight, hatch: "diagonal" }),
    drawBuilding(SPOT["ullaras-family-barn"], 22, 13, -32, PAL.timber, "diagonal"),
    drawCourtyardCompound(SPOT["rafalls-headquarters"], 26, 18, 14, { roof: PAL.stone, hatch: "diagonal" }),
    drawCourtyardCompound(SPOT["gang-headquarters"], 24, 17, -24, { roof: PAL.wallMid, hatch: "cross" }),
    drawBuilding(SPOT["trans-leather-works"], 24, 14, 22, PAL.timber, "horizontal"),
    drawBuilding(SPOT["waterfront-warehouse"], 28, 15, -6, PAL.stone, "brick"),
    drawBuilding(SPOT["rod-and-sceptre"], 24, 15, -6, PAL.timber, "diagonal"),
    // Subterranean Catacomb, Sewer & Vault Entries (uniform high-contrast circular grate!)
    drawVaultEntry(SPOT["catacombs-3"], 8.6),
    drawVaultEntry(SPOT["hos-precincts"], 8.6),
    drawVaultEntry(SPOT["dal-hon-mages-cell"], 7.2),
    drawVaultEntry(SPOT["sewer-tunnel-at-li-heng"], 7.4),
    drawVaultEntry(SPOT["limestone-chamber-by-the-jackal"], 8.2),
    drawVaultEntry(SPOT["tunnel-to-the-river-in-heng"], 7.4),
  );

  // 5. Reference-Only Cartographic Furniture
  parts.push(buildFurniture());

  return tidy(group(...parts));
}

// ── 7. Strict Zero-Wall-Crossing Gate- & Bridge-Respecting Street Router ────
// Build exact solid wall segments across ALL FOUR rings, leaving ONLY narrow doorway openings at drawn gates!
function cutOpenings(pts, closed, holes, holeRadius) {
  const dense = [];
  const lim = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < lim; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const steps = Math.max(1, Math.ceil(dist(a, b) / 6));
    for (let k = 0; k < steps; k++) {
      const p0 = lerp(a, b, k / steps), p1 = lerp(a, b, (k + 1) / steps);
      const mid = lerp(p0, p1, 0.5);
      if (holes.some((h) => dist(mid, h) < holeRadius)) continue;
      dense.push([p0, p1]);
    }
  }
  return dense;
}

const ALL_GATE_DOORS = [...OUTER_GATES, ...CENTRAL_GATES, ...INNER_GATES, ...PALACE_GATES];
const SOLID_WALL_SEGS = [
  ...cutOpenings(OUTER_ARC_NORTH, false, OUTER_GATES, 11),
  ...cutOpenings(OUTER_ARC_SOUTH, false, OUTER_GATES, 11),
  ...cutOpenings(CENTRAL_ARC_NORTH, false, CENTRAL_GATES, 10),
  ...cutOpenings(CENTRAL_ARC_SOUTH, false, CENTRAL_GATES, 10),
  ...cutOpenings(RING_INNER, true, INNER_GATES, 10),
  ...cutOpenings(RING_PALACE, true, PALACE_GATES, 9),
];
const RIVER_BARRIER_SEGS = cutOpenings(IDRYN_CENTER, false, ALL_DRAWN_BRIDGES, 14);

function crossesSolidBarrier(a, b) {
  for (let i = 0; i < SOLID_WALL_SEGS.length; i++) {
    const [w1, w2] = SOLID_WALL_SEGS[i];
    if (segCross(a, b, w1, w2)) return true;
  }
  for (let i = 0; i < RIVER_BARRIER_SEGS.length; i++) {
    const [r1, r2] = RIVER_BARRIER_SEGS[i];
    if (segCross(a, b, r1, r2)) return true;
  }
  return false;
}

function buildRouter(land) {
  const landLines = land.roads.filter((r) => r.kind !== "track").map((r) => r.points);
  const nodes = [];
  const links = [];
  const addLink = (a, b, w) => {
    links[a].push([b, w]);
    links[b].push([a, w]);
  };
  landLines.forEach((pts, lineId) => {
    pts.forEach((q, i) => {
      const steps = i ? Math.max(1, Math.ceil(dist(pts[i - 1], q) / 11)) : 1;
      for (let k = 0; k < steps; k++) {
        const at = i ? lerp(pts[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, lineId });
        links.push([]);
        if (i || k) addLink(nodes.length - 2, nodes.length - 1, dist(nodes[nodes.length - 2].at, at));
      }
    });
  });

  // Connect intersecting / adjacent street nodes strictly WITHOUT crossing any solid wall or open river!
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineId === nodes[j].lineId) continue;
      const d = dist(nodes[i].at, nodes[j].at);
      if (d < 18 && !crossesSolidBarrier(nodes[i].at, nodes[j].at)) {
        addLink(i, j, d);
      }
    }
  }

  // Nearest unobstructed road node on the SAME side of every wall & riverbank!
  const nearest = (p) => {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD && !crossesSolidBarrier(p, nodes[i].at)) {
        bestD = d;
        best = i;
      }
    }
    if (best >= 0) return best;
    // Fallback if landmark sits right on a gate center (e.g. a gatehouse itself)
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  };

  // Barrier-safe simplification: never drop a waypoint if the resulting chord cuts a wall or river
  // or skips over a gate/bridge threshold (prevents Catmull-Rom bowing across walls!).
  function safeSimplify(fullPts) {
    if (fullPts.length <= 2) return fullPts;
    const pinned = new Set([0, fullPts.length - 1]);
    for (let i = 1; i < fullPts.length - 1; i++) {
      const p = fullPts[i];
      if (
        ALL_GATE_DOORS.some((g) => dist(p, g) < 22) ||
        ALL_DRAWN_BRIDGES.some((g) => dist(p, g) < 24)
      ) {
        pinned.add(i);
        if (i > 0) pinned.add(i - 1);
        if (i + 1 < fullPts.length) pinned.add(i + 1);
      }
    }
    const keep = [fullPts[0]];
    let i = 0;
    while (i < fullPts.length - 1) {
      let next = i + 1;
      for (let j = Math.min(fullPts.length - 1, i + 4); j > i + 1; j--) {
        let blocked = false;
        for (let k = i + 1; k < j; k++) {
          if (pinned.has(k)) { blocked = true; break; }
        }
        if (blocked) continue;
        if (dist(fullPts[i], fullPts[j]) > 34) continue;
        if (crossesSolidBarrier(fullPts[i], fullPts[j])) continue;
        // Ensure every skipped point is within 1.8u of the chord (keeps curves faithful along avenues!)
        let maxErr = 0;
        for (let k = i + 1; k < j; k++) {
          const e = distToSeg(fullPts[k], fullPts[i], fullPts[j]);
          if (e > maxErr) maxErr = e;
        }
        if (maxErr <= 1.8) { next = j; break; }
      }
      keep.push(fullPts[next]);
      i = next;
    }
    return keep;
  }

  const polyLen = (pts) => pts.reduce((s, p, i) => s + (i ? dist(pts[i - 1], p) : 0), 0);

  function walk(a, b) {
    // Only take direct short step if close AND strictly unobstructed by walls & river!
    if (dist(a, b) < 42 && !crossesSolidBarrier(a, b)) {
      const mid = lerp(a, b, 0.5);
      return [mid.map(round)];
    }
    // If a single drawn road directly joins both endpoints (without crossing any intact barrier), follow it!
    for (const r of land.roads) {
      if (r.kind === "track") continue;
      const pts = r.points;
      if (distToLine(a, pts) > 9 || distToLine(b, pts) > 9) continue;
      let ia = 0, ib = 0, da = Infinity, db = Infinity;
      pts.forEach((p, idx) => {
        const d1 = dist(p, a), d2 = dist(p, b);
        if (d1 < da) { da = d1; ia = idx; }
        if (d2 < db) { db = d2; ib = idx; }
      });
      const slice = ia <= ib ? pts.slice(ia, ib + 1) : pts.slice(ib, ia + 1).reverse();
      if (slice.length >= 2 && polyLen(slice) <= 1.65 * dist(a, b)) {
        const raw = [a, ...slice, b];
        const clean = safeSimplify(raw).slice(1, -1).filter((p) => dist(p, a) > 6 && dist(p, b) > 6);
        const full = [a, ...clean, b];
        let ok = true;
        for (let k = 1; k < full.length; k++) if (crossesSolidBarrier(full[k - 1], full[k])) { ok = false; break; }
        if (ok) return (clean.length ? clean : [lerp(a, b, 0.5)]).map((p) => p.map(round));
      }
    }
    const start = nearest(a), goal = nearest(b);
    const far = new Array(nodes.length).fill(Infinity);
    const back = new Array(nodes.length).fill(-1);
    const open = new Set([start]);
    far[start] = 0;
    while (open.size) {
      let cur = -1, best = Infinity;
      for (const k of open) if (far[k] < best) { best = far[k]; cur = k; }
      if (cur === goal) break;
      open.delete(cur);
      for (const [nxt, w] of links[cur]) {
        if (far[cur] + w < far[nxt]) {
          far[nxt] = far[cur] + w;
          back[nxt] = cur;
          open.add(nxt);
        }
      }
    }
    if (far[goal] === Infinity) {
      throw Error(`${SHEET_ID}: disconnected street router between [${a}] and [${b}]`);
    }
    const raw = [a];
    const pathNodes = [];
    for (let i = goal; i >= 0; i = back[i]) pathNodes.unshift(nodes[i].at);
    for (const q of pathNodes) raw.push(q);
    raw.push(b);

    const clean = safeSimplify(raw).slice(1, -1).filter((p) => dist(p, a) > 6 && dist(p, b) > 6);
    return (clean.length ? clean : [lerp(a, b, 0.5)]).map((p) => p.map(round));
  }

  function sewerWay(a, b) {
    const mid = lerp(a, b, 0.5);
    return [mid.map(round)];
  }

  return { walk, sewerWay };
}

// ── 8. Two Toggleable Dynamic Overlays (defaultOn: false) ───────────────────
function buildOverlays(say) {
  return [
    {
      id: "protectorate-wards",
      label: curly(say("ov-wards-label")),
      note: curly(say("ov-wards-note")),
      defaultOn: false,
      kind: "barrier",
      color: "#4d3c7a",
      polygons: [
        // Western Inner Round temple & shrine ward precinct — explicitly labeled with crisp pill!
        {
          points: [[512, 356], [582, 356], [584, 412], [510, 412]],
          opacity: 0.14,
          hatch: "dots",
          smooth: true,
          label: curly(say("ov-wards-temples")),
        },
        // NE Outer Round: Pung's Compound, Warehouse & Catacombs (top curve arches cleanly ABOVE "Pung's Compound" title!)
        {
          points: [[736, 144], [820, 142], [912, 174], [966, 238], [936, 276], [836, 238], [732, 206]],
          opacity: 0.13,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        // Mage ward ring around Palace Circle — starts at 118°..478° so 50% midpoint lands at 298° in wide-open NE Inner Round clear of Hall of Prudence!
        {
          points: ellipseArc(700, 396, 114, 88, 118, 478, 28),
          closed: true,
          smooth: true,
          width: 2.2,
          dash: [6, 3],
          opacity: 0.86,
          label: curly(say("ov-wards-palace")),
        },
        // Subterranean catacomb network — compact label centered at [760, 244] in open NNE Central Round (clear of walls!)
        {
          points: [SPOT["warehouse-2"], SPOT["dal-hon-mages-cell"], SPOT["catacombs-3"], [842, 246]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
        },
        {
          points: [[842, 246], [760, 244], [678, 242]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
          label: curly(say("ov-wards-tunnels")),
        },
        {
          points: [[678, 242], SPOT["hos-precincts"], SPOT["gang-headquarters"]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
        },
        // Sewer & jackal passage — compact label centered at [682, 524] inside open South Inner Round (clear of walls & INNER ROUND!)
        {
          points: [SPOT["sewer-tunnel-at-li-heng"], SPOT["limestone-chamber-by-the-jackal"]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
        },
        {
          points: [SPOT["limestone-chamber-by-the-jackal"], [682, 524], SPOT["tunnel-to-the-river-in-heng"]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
          label: curly(say("ov-wards-sewer")),
        },
        {
          points: [SPOT["tunnel-to-the-river-in-heng"], SPOT["hengs-city-temple"]],
          smooth: true,
          width: 2.0,
          dash: [5, 3],
          opacity: 0.84,
        },
      ],
      markers: [
        { at: SPOT["shalmanats-sanctum"], r: 5.2, kind: "star" },
        { at: SPOT.mausoleum, r: 4.8, kind: "diamond" },
        { at: SPOT["pungs-compound"], r: 5.0, kind: "square" },
        { at: SPOT["hos-precincts"], r: 5.0, kind: "diamond" },
        { at: SPOT["limestone-chamber-by-the-jackal"], r: 4.8, kind: "diamond" },
        { at: SPOT["gang-headquarters"], r: 4.8, kind: "square" },
      ],
    },
    {
      id: "crimson-guard-siege",
      label: curly(say("ov-siege-label")),
      note: curly(say("ov-siege-note")),
      defaultOn: false,
      kind: "front",
      color: "#8f2c24",
      polygons: [
        // Inner Round Gate breach — centered at [700, 232] cleanly north of the black Inner Round wall!
        {
          points: [[652, 214], [748, 214], [752, 250], [648, 250]],
          opacity: 0.16,
          hatch: "diag",
          smooth: true,
          label: curly(say("ov-siege-breach")),
        },
        // SW Outer Round Waterfront Warehouse breach — cleanly inside SW Outer Round, zero wall overlap!
        {
          points: [[306, 530], [382, 530], [386, 566], [302, 566]],
          opacity: 0.16,
          hatch: "diag",
          smooth: true,
          label: curly(say("ov-siege-warehouse")),
        },
        // SW West River Gate push staging zone — full 16u polygon pill matching all other Guard siege pills!
        {
          points: [[194, 704], [308, 704], [312, 742], [190, 742]],
          opacity: 0.11,
          hatch: "diag",
          smooth: true,
          label: curly(say("ov-siege-west")),
        },
        // SE Outer River Gate blockade zone — full 16u polygon pill matching all other Guard siege pills!
        {
          points: [[1132, 694], [1268, 694], [1272, 732], [1128, 732]],
          opacity: 0.11,
          hatch: "diag",
          smooth: true,
          label: curly(say("ov-siege-east")),
        },
      ],
      lines: [
        // NW outer siege line arched cleanly NORTH of resting "North Wall" title [460, 122] (zero strike-through!)
        {
          points: [[384, 152], [446, 90], [546, 84], [648, 88]],
          smooth: true,
          width: 2.3,
          opacity: 0.88,
        },
        // NE outer siege line — wide-open northern plain above NE Outer Wall (clear of every title & Survey Key!)
        {
          points: [[776, 86], [884, 106], [988, 148]],
          smooth: true,
          width: 2.3,
          opacity: 0.88,
          label: curly(say("ov-siege-north")),
        },
        // West River Gate siege front line flanking the SW push zone
        {
          points: [[202, 524], [216, 614], [242, 686], [288, 752], [344, 786]],
          smooth: true,
          width: 2.1,
          opacity: 0.86,
        },
        // Outer River Gate blockade line flanking the SE blockade zone
        {
          points: [[1162, 558], [1168, 628], [1160, 678], [1132, 744]],
          smooth: true,
          width: 2.1,
          opacity: 0.86,
        },
        // South Wall siege line
        {
          points: [[528, 828], [700, 842], [856, 826]],
          smooth: true,
          width: 2.0,
          opacity: 0.84,
        },
      ],
      markers: [
        { at: SPOT["north-wall-4"], r: 5.0, kind: "triangle" },
        { at: SPOT["westernmost-tower-of-the-north-wall"], r: 4.8, kind: "triangle" },
        { at: SPOT["inner-round-gate"], r: 5.4, kind: "cross" },
        { at: SPOT["waterfront-warehouse"], r: 5.0, kind: "cross" },
        { at: SPOT["west-river-gate"], r: 4.8, kind: "triangle" },
        { at: SPOT["outer-river-gate"], r: 4.8, kind: "triangle" },
      ],
    },
  ];
}

// ── 9. Volumes, Unbroken Solo Routes & Canonical Character Groups ───────────
const VOLUME_ROUTES = [
  {
    work_id: "dancers-lament",
    file: "book-01.json",
    limitsKey: "limits-dl",
    solo: [
      { id: "dancers-lament/dancer", major: true, noteKey: "route-dl-dancer", maxCorridorPass: 1 },
      { id: "dancers-lament/kellanved", major: true, noteKey: "route-dl-kellanved", maxCorridorPass: 2 },
      { id: "dancers-lament/silk", major: true, noteKey: "route-dl-silk", maxCorridorPass: 2 },
      { id: "dancers-lament/shimmer", noteKey: "route-dl-shimmer" },
      { id: "dancers-lament/rheena", noteKey: "route-dl-rheena" },
      { id: "dancers-lament/ho", noteKey: "route-dl-ho" },
      { id: "dancers-lament/smokey", noteKey: "route-dl-smokey" },
      { id: "dancers-lament/ullara", noteKey: "route-dl-ullara" },
      { id: "dancers-lament/dassem-ultor", noteKey: "route-dl-dassem" },
      { id: "dancers-lament/pung", noteKey: "route-dl-pung" },
      { id: "dancers-lament/hallens", noteKey: "route-dl-hallens" },
      { id: "dancers-lament/mara", noteKey: "route-dl-mara" },
      { id: "dancers-lament/shalmanat", noteKey: "route-dl-shalmanat" },
    ],
    groups: [
      {
        key: "grp-dorin-wu",
        labelKey: "grp-dorin-wu-label",
        noteKey: "grp-dorin-wu-note",
        members: ["Dorin Rav", "Wu"],
        stops: ["warehouse-2", "dal-hon-mages-cell", "catacombs-3", "gang-headquarters", "hos-precincts", "palace-grounds-2", "palace-of-the-protectress", "shalmanats-sanctum"],
      },
      {
        key: "grp-sword-dancers",
        entity_id: "kanese-sword-dancers",
        labelKey: "grp-sword-dancers-label",
        noteKey: "grp-sword-dancers-note",
        members: ["Iko", "Hallens"],
        stops: ["palace-grounds-2", "audience-chamber-of-li-heng", "sisters-quarters", "palace-gardens-at-heng", "inner-round", "south-wall-3"],
      },
    ],
  },
  {
    work_id: "kellanveds-reach",
    file: "book-02.json",
    limitsKey: "limits-kr",
    solo: [
      { id: "kellanveds-reach/silk", major: true, noteKey: "route-kr-silk" },
      { id: "kellanveds-reach/dancer", major: true, noteKey: "route-kr-dancer" },
      { id: "kellanveds-reach/kellanved", major: true, noteKey: "route-kr-kellanved" },
      { id: "kellanveds-reach/heboric-2", noteKey: "route-kr-heboric" },
      { id: "kellanveds-reach/smokey", noteKey: "route-kr-smokey" },
      { id: "kellanveds-reach/laseen", noteKey: "route-kr-surly" },
      { id: "kellanveds-reach/mara", noteKey: "route-kr-mara" },
    ],
    groups: [
      {
        key: "grp-dancer-kellanved",
        labelKey: "grp-dancer-kellanved-label",
        noteKey: "grp-dancer-kellanved-note",
        members: ["Dancer", "Kellanved"],
        stops: ["idryn", "outer-river-gate", "hos-precincts", "palace-circle", "palace-of-the-protectress", "audience-chamber-of-li-heng"],
      },
    ],
  },
  {
    work_id: "return-of-the-crimson-guard",
    file: "book-03.json",
    limitsKey: "limits-rcg",
    solo: [
      { id: "return-of-the-crimson-guard/hurl", major: true, noteKey: "route-rcg-hurl", maxCorridorPass: 2 },
      { id: "return-of-the-crimson-guard/storo", major: true, noteKey: "route-rcg-storo" },
      { id: "return-of-the-crimson-guard/sunny", noteKey: "route-rcg-sunny" },
      { id: "return-of-the-crimson-guard/silk", noteKey: "route-rcg-silk" },
      { id: "return-of-the-crimson-guard/rell", noteKey: "route-rcg-rell" },
      { id: "return-of-the-crimson-guard/jalor", noteKey: "route-rcg-jalor" },
      { id: "return-of-the-crimson-guard/engineer-toc-blames", noteKey: "route-rcg-shaky" },
      { id: "return-of-the-crimson-guard/banath", noteKey: "route-rcg-banath" },
      { id: "return-of-the-crimson-guard/toc-the-elder", noteKey: "route-rcg-toc" },
    ],
    groups: [
      {
        key: "grp-storo-squad",
        entity_id: "storo-matashs-squad",
        labelKey: "grp-storo-squad-label",
        noteKey: "grp-storo-squad-note",
        members: ["Hurl", "Storo", "Sunny", "Rell", "Jalor", "Shaky"],
        stops: [
          "rod-and-sceptre",
          "waterfront-warehouse",
          "riverside-wharf",
          "north-bank-of-the-idryn",
          "sewer-tunnel-at-li-heng",
          "limestone-chamber-by-the-jackal",
          "tunnel-to-the-river-in-heng",
          "hengs-city-temple",
          "inner-round-wall",
          "inner-round-gate",
        ],
      },
    ],
  },
];

// Clean visit label (<= 7 words, sentence-case safe, preserves exact source words!)
function cleanLabel(raw) {
  let s = curly(String(raw || "").trim()).replace(/\*([^*]+)\*/g, "$1");
  s = s.replace(/^North (Central|Outer) Round\b/, (_, w) => `North ${w.toLowerCase()} round`);
  return shortLabel(s, 7);
}

function cleanNote(raw) {
  const s = curly(String(raw || "").trim()).replace(/\*([^*]+)\*/g, "$1");
  return shortNote(s, 44);
}

// Consolidate excessive repeated intra-ward oscillations on long city itineraries so routes read cleanly
// without stacking 5-8 ribbons across the center, while keeping every distinct landmark & full narrative arc!
const GENERIC_RING_IDS = new Set(["li-heng", "outer-round", "central-round", "inner-round", "idryn"]);
function consolidateRoute(rawDedup, maxPass) {
  if (!maxPass || rawDedup.length <= 28) return rawDedup;
  // Pass 1: drop generic city/ring-wide filler when flanked by concrete wards
  const dropSet = maxPass === 1 ? GENERIC_RING_IDS : new Set(["li-heng"]);
  const concrete = rawDedup.filter((v, i) => !dropSet.has(v.pid) || i === 0 || i === rawDedup.length - 1);
  // Dedup consecutive repeats after removing generic filler
  const dedup = [];
  for (const v of concrete) {
    if (dedup.length && dedup.at(-1).pid === v.pid) continue;
    dedup.push(v);
  }
  if (dedup.length <= 28) return dedup;

  // Pass 2: always keep first stop, last stop, first visit to every distinct landmark, and post-gap re-entries;
  // suppress redundant intra-ward back-and-forth returns so corridors never stack into unreadable webs!
  const seenPlace = new Set();
  const seenEdge = new Map();
  const out = [];
  for (let i = 0; i < dedup.length; i++) {
    const v = dedup[i];
    const isEdgeEnd = i === 0 || i === dedup.length - 1;
    const isFirstAtPlace = !seenPlace.has(v.pid);
    const prev = out.at(-1);
    if (!prev) {
      out.push(v);
      seenPlace.add(v.pid);
      continue;
    }
    if (prev.pid === v.pid) continue;
    const edgeKey = [prev.pid, v.pid].sort().join("|");
    const passes = seenEdge.get(edgeKey) || 0;
    const isShortPingPong = out.length >= 2 && out.at(-2).pid === v.pid && dist(SPOT[prev.pid], SPOT[v.pid]) < 180;
    if (isEdgeEnd || isFirstAtPlace || v.afterGap) {
      out.push(v);
      seenPlace.add(v.pid);
      seenEdge.set(edgeKey, passes + 1);
    } else if (maxPass > 1 && !isShortPingPong && passes < maxPass && out.length < 34) {
      out.push(v);
      seenEdge.set(edgeKey, passes + 1);
    }
  }
  // Final consecutive dedup guard
  const finalOut = [];
  for (const v of out) {
    if (finalOut.length && finalOut.at(-1).pid === v.pid) continue;
    finalOut.push(v);
  }
  return finalOut;
}

function buildLiHengSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const drawnIds = Object.keys(SPOT);
  const drawnSet = new Set(drawnIds);
  const placeById = new Map(drawnIds.map((id) => {
    const rec = groupData.byId.places.get(id);
    if (!rec) throw Error(`${SHEET_ID}: unknown place id ${id}`);
    return [id, rec];
  }));
  const nameOf = (pid) => PLACE_CAPTION[pid] ? curly(say(PLACE_CAPTION[pid])) : curly(placeById.get(pid).name);

  const cityUniverse = descendantPlaces(groupData, [
    "li-heng",
    "inner-focus-of-li-heng",
    "palace-of-the-protectress",
    "hengs-city-temple",
    "idryn",
  ]);
  const OUTSIDE_IDRYN = new Set([
    "broke-earth-falls", "pool-at-idryn-falls", "pilgrim-bridge", "idryn-floodplain",
    "layered-cliffs", "bay-off-cawn", "nap-sea", "bay-of-nap", "hamlet-on-the-idryn",
    "muddy-waterfront", "north-shore-after-the-crossing", "wooded-bank",
  ]);
  for (const outId of OUTSIDE_IDRYN) {
    for (const d of descendantPlaces(groupData, outId)) cityUniverse.delete(d);
  }

  const projectPlace = (pid) => {
    if (!cityUniverse.has(pid)) return null;
    if (drawnSet.has(pid)) return pid;
    if (SUBPLACE_PARENT[pid] && drawnSet.has(SUBPLACE_PARENT[pid])) return SUBPLACE_PARENT[pid];
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      if (drawnSet.has(cur)) return cur;
      if (SUBPLACE_PARENT[cur] && drawnSet.has(SUBPLACE_PARENT[cur])) return SUBPLACE_PARENT[cur];
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return climbTo(groupData, pid, drawnSet);
  };

  const visitedIds = new Set();
  const seenVisitIds = new Set();
  const breakByRouteLeg = new Map();
  const groupRoutesPerBook = [];

  const books = VOLUME_ROUTES.map((volSpec, bIdx) => {
    const volMeta = groupData.byId.volumes.get(volSpec.work_id);
    const bSrc = buildSourceIndex(groupData);
    const routes = [];

    for (const rSpec of volSpec.solo) {
      const it = groupData.byId.itineraries.get(rSpec.id);
      if (!it) throw Error(`${SHEET_ID}: unknown itinerary ${rSpec.id}`);

      const mapped = [];
      let hadOutGap = false;
      for (const v of it.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) {
          if (mapped.length) hadOutGap = true;
          continue;
        }
        // Generic city-wide "li-heng" mention adds no spatial precision once inside Li Heng
        if (pid === "li-heng" && mapped.length) continue;
        mapped.push({ ...v, pid, place: nameOf(pid), afterGap: hadOutGap });
        hadOutGap = false;
      }

      const rawDedup = [];
      for (const v of mapped) {
        if (rawDedup.length && rawDedup.at(-1).pid === v.pid) continue;
        rawDedup.push(v);
      }
      const dedup = consolidateRoute(rawDedup, rSpec.maxCorridorPass || 0);
      if (dedup.length < 2) continue;

      const rName = curly(it.name);
      const visits = dedup.map((v, idx) => {
        visitedIds.add(v.pid);
        let vid = v.id.replaceAll("_", "-").toLowerCase().replace(/[^a-z0-9/-]/g, "-");
        if (!/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(vid)) {
          const baseWho = it.id.split("/")[1].replace(/[^a-z0-9-]/g, "-");
          vid = `${baseWho}/v${bIdx + 1}-${idx + 1}`;
        }
        if (seenVisitIds.has(vid)) {
          const [head, tail] = vid.split("/");
          vid = `${head}/b${bIdx + 1}-${tail}`;
        }
        let suffix = 2;
        while (seenVisitIds.has(vid)) {
          vid = `${vid}-${suffix++}`;
        }
        seenVisitIds.add(vid);

        return {
          id: vid,
          place: v.place,
          label: cleanLabel(v.label || v.place),
          locator: v.locator,
          note: cleanNote(v.note),
          refs: bSrc.refs(v.refs),
        };
      });

      for (let i = 1; i < dedup.length; i++) {
        const prev = dedup[i - 1], cur = dedup[i];
        const key = `${bIdx}|${rName}|${prev.place}->${cur.place}`;
        if (cur.afterGap) {
          breakByRouteLeg.set(key, curly(say("break-outside-city")));
        } else if (
          volSpec.work_id === "kellanveds-reach" &&
          prev.pid === "outer-river-gate" &&
          cur.pid === "hos-precincts"
        ) {
          breakByRouteLeg.set(key, curly(say("break-shadow-shift")));
        }
      }

      const routeRefs = [...new Set(visits.flatMap((v) => v.refs))];
      routes.push({
        name: rName,
        ...(rSpec.major ? { major: true } : {}),
        tint: ROUTE_TINT[rSpec.id] || "#2c5a7a",
        entity_id: entityTag(it.traveler_ids),
        note: curly(say(rSpec.noteKey)),
        refs: routeRefs,
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const gRoutes = [];
    for (const grp of volSpec.groups || []) {
      const memberSet = new Set(grp.members.map(curly));
      const memberRoutes = routes.filter((r) => memberSet.has(r.name));
      if (memberRoutes.length < 2) continue;
      const stops = grp.stops.map((pid) => {
        visitedIds.add(pid);
        return nameOf(pid);
      });
      const refs = [...new Set(memberRoutes.flatMap((r) => r.refs))];
      const gName = curly(say(grp.labelKey));
      if (volSpec.work_id === "kellanveds-reach" && grp.key === "grp-dancer-kellanved") {
        breakByRouteLeg.set(
          `${bIdx}|${gName}|${nameOf("outer-river-gate")}->${nameOf("hos-precincts")}`,
          curly(say("break-shadow-shift")),
        );
      }
      gRoutes.push({
        name: gName,
        ...(grp.entity_id ? { entity_id: grp.entity_id } : {}),
        tint: ROUTE_TINT[grp.key] || "#5a4638",
        note: curly(say(grp.noteKey)),
        refs: refs.length ? refs : [0],
        stops,
        members: grp.members.map(curly),
      });
    }
    groupRoutesPerBook.push(gRoutes);

    return {
      work_id: volSpec.work_id,
      file: volSpec.file,
      title: curly(volMeta.title),
      unit: "book",
      limits: curly(say(volSpec.limitsKey)),
      sources: bSrc.list,
      routes,
    };
  });

  const settlements = {};
  const details = {};
  const titles = {};
  const within = {};
  const coordByName = new Map();
  const validKind = new Set([
    "capital", "city", "town", "village", "fortress", "port", "ruin",
    "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated",
  ]);

  for (const pid of drawnIds) {
    const p = placeById.get(pid);
    const at = SPOT[pid];
    const pname = nameOf(pid);
    const isRestTitled = Object.hasOwn(REST_TITLES, pid);
    const isVisited = visitedIds.has(pid);
    const det = DETAIL_ZOOM[pid];

    coordByName.set(pname, at);

    if (!isVisited) {
      const [mz, dKind, off] = det || [16, "landmark", [10, 4]];
      details[pname] = {
        at,
        minZoom: isRestTitled || pid === "li-heng" || pid === "idryn" ? 16 : mz,
        kind: dKind,
        offset: off,
      };
    } else {
      const rawKind = det?.[1] || p.kind || "landmark";
      const k = isRestTitled || pid === "li-heng" || pid === "idryn"
        ? "illustrated"
        : (validKind.has(rawKind) ? rawKind : "landmark");
      settlements[pname] = {
        at,
        offset: det?.[2] || [10, 4],
        minZoom: isRestTitled || pid === "li-heng" || pid === "idryn" ? 16 : (det?.[0] ?? 2.2),
        kind: k,
      };
    }

    if (isRestTitled) {
      const spec = REST_TITLES[pid];
      titles[pname] = {
        at: spec.at,
        size: spec.size,
        kind: spec.kind,
        ...(spec.angle !== undefined ? { angle: spec.angle } : {}),
        ...(spec.wrap !== undefined ? { wrap: spec.wrap } : {}),
      };
    }
  }

  // Restrict `within` strictly to truly co-located same-building rooms (never separate compounds/precincts!)
  const COLOCATED_PARENTS = new Set([
    "palace-of-the-protectress", "palace-grounds-2", "hengs-city-temple", "ullaras-family-barn",
  ]);
  for (const pid of drawnIds) {
    const p = placeById.get(pid);
    if (!p.within_id || !COLOCATED_PARENTS.has(p.within_id) || !placeById.has(p.within_id)) continue;
    const cname = nameOf(pid), pname = nameOf(p.within_id);
    if (Object.hasOwn(settlements, cname) && Object.hasOwn(settlements, pname)) {
      within[cname] = pname;
    }
  }

  // Curved River Idryn label along open western river reach
  titles[curly(say("river-label"))] = {
    at: [118, 624],
    size: 16.5,
    kind: "river",
    along: [[42, 632], [116, 624], [190, 618]],
  };

  // NW Title Plaque (clear of corner flourishes!)
  const [tx, ty, tw] = TITLE_BOX;
  const tm = Math.round(tx + tw / 2);
  titles[curly(say("title-main"))] = { at: [tm, ty + 34], size: 22.0, kind: "polity" };
  titles[curly(say("title-sub"))] = { at: [tm, ty + 62], size: 15.8, kind: "plain" };
  titles[curly(say("title-series"))] = { at: [tm, ty + 88], size: 15.0, kind: "plain" };
  titles[curly(say("scale-note"))] = { at: [tm, ty + 114], size: 15.0, kind: "plain" };

  // NE Honest Reference Survey Key (clear of corner flourishes!)
  const [kx, ky, kw] = KEY_BOX;
  const kMid = Math.round(kx + kw / 2);
  titles[curly(say("key-heading"))] = { at: [kMid, ky + 24], size: 15.6, kind: "polity" };
  titles[curly(say("key-wall"))] = { at: [kx + 148, ky + 46], size: 15.0, kind: "plain" };
  titles[curly(say("key-temple"))] = { at: [kx + 148, ky + 67], size: 15.0, kind: "plain" };
  titles[curly(say("key-vault"))] = { at: [kx + 148, ky + 89], size: 15.0, kind: "plain" };
  titles[curly(say("key-block"))] = { at: [kx + 148, ky + 111], size: 15.0, kind: "plain" };

  const regions = {
    [curly(say("reg-palace"))]: [470, 234, 460, 356],
    [curly(say("reg-north"))]: [396, 86, 608, 250],
    [curly(say("reg-west"))]: [198, 290, 396, 360],
    [curly(say("reg-river"))]: [236, 514, 932, 180],
    [curly(say("reg-south"))]: [386, 616, 628, 240],
  };

  const land = buildLand();
  const scene = buildScene();
  const router = buildRouter(land);
  const overlays = buildOverlays(say);

  // Only the canonical Storo/Silk sewer passage between the two Inner-Round sewer vaults travels underground;
  // EVERY surface & waterfront journey leg strictly follows drawn streets, quays, gates & stone bridges!
  const SEWER_ONLY_PAIR = new Set([
    `${nameOf("sewer-tunnel-at-li-heng")}|${nameOf("limestone-chamber-by-the-jackal")}`,
    `${nameOf("limestone-chamber-by-the-jackal")}|${nameOf("tunnel-to-the-river-in-heng")}`,
  ]);

  const passages = [];
  const coveredDefault = new Set();
  const coveredNamed = new Set();
  const breakMap = new Map();

  const allRoutesWithBook = [];
  books.forEach((bk, bIdx) => {
    for (const r of bk.routes) allRoutesWithBook.push([bIdx, r]);
    for (const r of groupRoutesPerBook[bIdx]) allRoutesWithBook.push([bIdx, r]);
  });

  for (const [bIdx, r] of allRoutesWithBook) {
    for (let i = 1; i < r.stops.length; i++) {
      const from = r.stops[i - 1], to = r.stops[i];
      if (from === to) continue;
      const brk = breakByRouteLeg.get(`${bIdx}|${r.name}|${from}->${to}`);
      if (brk) {
        const k = `${from}->${to}||${brk}`;
        if (!breakMap.has(k)) breakMap.set(k, { from, to, brk, names: new Set() });
        breakMap.get(k).names.add(r.name);
        coveredNamed.add(`${r.name}|${from}->${to}`);
      }
    }
  }
  for (const { from, to, brk, names } of breakMap.values()) {
    passages.push({ from, to, directed: true, break: brk, names: [...names] });
  }

  // Simulate journeys.js `within`-absorption so EVERY plotted leg (both raw and absorbed!) has an airtight street passage!
  const isContained = (child, parent) => {
    let cur = child;
    for (let guard = 0; cur && within[cur] && guard < 8; guard++) {
      if (within[cur] === parent) return true;
      cur = within[cur];
    }
    return false;
  };
  const ensurePassage = (from, to, routeName) => {
    if (from === to) return;
    if (coveredNamed.has(`${routeName}|${from}->${to}`)) return;
    const fwd = `${from}->${to}`, rev = `${to}->${from}`;
    if (coveredDefault.has(fwd)) return;
    const a = coordByName.get(from), b = coordByName.get(to);
    const pairKey = [from, to].sort().join("|");
    const isDirectSewer = SEWER_ONLY_PAIR.has(pairKey);
    const via = isDirectSewer ? router.sewerWay(a, b) : router.walk(a, b);
    passages.push({ from, to, mode: "land", via });
    coveredDefault.add(fwd);
    coveredDefault.add(rev);
  };

  for (const [bIdx, r] of allRoutesWithBook) {
    // 1. Raw consecutive stops
    for (let i = 1; i < r.stops.length; i++) {
      ensurePassage(r.stops[i - 1], r.stops[i], r.name);
    }
    // 2. Plotted stops after `within`-absorption (exact mirror of atlas/journeys.js!)
    const stops = r.stops;
    const plotted = [];
    let run = 0;
    for (let i = 0; i < stops.length; i++) {
      if (i > 0 && breakByRouteLeg.has(`${bIdx}|${r.name}|${stops[i - 1]}->${stops[i]}`)) run++;
      const cur = stops[i];
      const absorbed =
        (i > 0 && !breakByRouteLeg.has(`${bIdx}|${r.name}|${stops[i - 1]}->${cur}`) && isContained(stops[i - 1], cur)) ||
        (i + 1 < stops.length && !breakByRouteLeg.has(`${bIdx}|${r.name}|${cur}->${stops[i + 1]}`) && isContained(stops[i + 1], cur));
      if (!absorbed) plotted.push({ name: cur, run });
    }
    for (let i = 1; i < plotted.length; i++) {
      if (plotted[i - 1].run !== plotted[i].run) continue;
      ensurePassage(plotted[i - 1].name, plotted[i].name, r.name);
    }
  }

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "south",
    symbolScale: 0.72,
    note: sheet.note,
    sources: geoSrc.list,
    structures: scene.structures,
    lines: scene.lines,
    overlays,
  };

  const places = { settlements, details, titles, within, regions };
  const bookFiles = books.map((b) => b.file);
  const cleanBooks = books.map(({ work_id, file, ...rest }) => rest);

  tagSheet(groupData, SHEET_ID, { geography, places, books: cleanBooks });
  places.ids ||= {};
  for (const pid of drawnIds) {
    places.ids[nameOf(pid)] = pid;
  }
  showEstimates(sheet, places);
  tellNames(groupData, SHEET_ID, places, cleanBooks);

  cleanBooks.forEach((bk, bIdx) => {
    bk.routes.push(...groupRoutesPerBook[bIdx]);
  });

  const map = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "urban",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  return { map, geography, land, places, passages, books: cleanBooks, bookFiles };
}

function generate(outDir) {
  const built = buildLiHengSpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);
  writeCompactJSON(path.join(dir, "map.json"), built.map);
  writeCompactJSON(path.join(dir, "geography.json"), built.geography);
  writeCompactJSON(path.join(dir, "land.json"), built.land);
  writeCompactJSON(path.join(dir, "places.json"), built.places);
  writeCompactJSON(path.join(dir, "passages.json"), built.passages);
  built.bookFiles.forEach((file, i) => {
    writeCompactJSON(path.join(dir, file), built.books[i]);
  });
  writeStage(dir, "live");
  return { dir, ...weigh(path.join(dir, "map.json")) };
}

if (require.main === module) {
  const res = generate(outBase());
  console.log(`${SHEET_ID}: ${(res.bytes / 1024).toFixed(1)} of ${(res.limit / 1024).toFixed(0)} KiB -> ${res.dir}`);
}

module.exports = { generate, buildLiHengSpec };
