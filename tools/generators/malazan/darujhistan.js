#!/usr/bin/env node
// Pure visual cartographic renderer for Tier 2 canonical urban survey:
// `malazan-darujhistan` (Darujhistan · The City of Blue Fire, standard 3).
// Resting plate renders ONLY the timeless engraved reference civic survey
// (unified Lake Azur, Brownrun Bay & Maiten River water body, four rising
// stepped terrace tiers with scarp hachures, outer & tier walls with bastioned
// gatehouses at every street crossing, road-carved organic urban blocks,
// monochrome-Ink-faithful engraved parks & Azath grounds, Majesty Hill &
// Despot's Barbican acropolis, K'rul's Bar & Belfry, Phoenix Inn, Baruk's
// estate & tower, Simtal Estate, Finnest House, Temple of Shadow, Gadrobi &
// Lakefront harbours, Worrytown, Gadrobi Hills, compass, title plaque & key).
// Three toggleable overlays (`geography.overlays[]`, defaultOn: false) and
// unbroken solo routes + character_groups across Gardens of the Moon, Toll the
// Hounds, and Orb Sceptre Throne layer dynamically from sources/malazan/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const base = require("../../../atlas/render/base");
const { tidy, weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames, outBase } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  shortNote,
  descendantPlaces,
  climbTo,
} = require("./common");

const { round, rad, dist, dice, smooth, ring, box, ribbon, shape, line, group } = K;

const SHEET_ID = "malazan-darujhistan";

// Monochrome-clean architectural polygon (facet auto-converts to grayscale in Ink mode)
function plateShape(pts, tint, { hatch, stroke = true, weight = 0.8 } = {}) {
  const closed = pts.length > 2 ? [...pts, pts[0]] : pts;
  return group(shape(pts, "facet", tint, hatch), stroke ? line(closed, weight, "wall") : null);
}

// ── 1. Palette & Chrome Boxes (1400 × 960, North-Up) ─────────────────────────
const PAL = {
  outerWall: "#5b5349",
  tierWall: "#6e6457",
  towerCap: "#3c362f",
  stone: "#b9a78b",
  stoneLight: "#e0d3ba",
  marble: "#ede5d2",
  courtyard: "#efe6cf",
  parkGreen: "#a4bc8b",
  azathGround: "#8ea880",
  azathStone: "#78726a",
  templeRoof: "#5c6c60",
  shadowRoof: "#545258",
  foundryRoof: "#7a5e4d",
  barrowStone: "#b2a38a",
  quay: "#9b8c74",
  quarterBlock: "#d7c39d",
};

const TITLE_BOX = [40, 26, 316, 114];
const KEY_BOX = [1124, 24, 232, 144];
const COMPASS_AT = [1310, 868];

// ── 2. Verified Coordinates for All Drawn Canonical Places ───────────────────
const SPOT = {
  // Core 14 from sheet.scope.place_ids
  darujhistan: [626, 488],
  "darujhistans-harbour": [636, 200],
  "kruls-bar": [996, 476],
  "baruks-estate": [934, 272],
  "baruks-tower": [974, 262],
  "majesty-hill": [948, 366],
  "great-hall-of-darujhistan": [942, 384],
  "finnest-house": [1006, 610],
  "phoenix-inn": [596, 536],
  "vidikas-estate": [876, 676],
  "darujhistan-temple-of-shadow": [498, 546],
  "duelling-school": [664, 496],
  "torvalds-home": [670, 694],
  "barathols-row-house": [356, 594],

  // Major districts, harbours, estates & walls
  "lake-azur": [536, 150],
  harbor: [352, 222],
  quayside: [398, 224],
  "gadrobi-district": [352, 354],
  lakefront: [612, 308],
  "daru-district": [640, 616],
  "estate-district-of-darujhistan": [846, 452],
  "simtal-estate": [918, 566],
  "majesty-hall": [926, 356],
  "despots-barbican": [874, 368],
  "way-of-justice": [916, 420],
  "seguleh-quarters": [964, 352],
  "kruls-belfry": [1008, 456],
  "darle-estate": [1020, 414],
  "orr-estate": [1022, 536],
  "lim-estate": [880, 604],
  "hinters-tower": [988, 668],
  "white-golds-round": [948, 674],
  "estate-near-hinters-tower": [1054, 642],
  "quips-bar": [556, 402],
  "charms-of-anise-street": [712, 286],
  "mallets-tenement": [618, 458],
  "cobbled-street-of-the-white-hounds": [718, 616],
  "warden-barracks": [442, 624],
  "gaol-holding-antsy": [468, 678],
  "barathols-smithy-2": [398, 558],
  "darujhistan-temple-of-burn": [520, 668],

  // Gates & tier walls
  "two-ox-gate": [240, 504],
  "marsh-gate": [364, 774],
  "cutter-gate": [608, 782],
  "gate-by-worrytown": [1104, 476],
  "estates-gate": [812, 368],
  "sickle-gate": [812, 574],

  // Architectural detail landmarks (minZoom 1.95..2.35)
  "gas-caverns": [736, 722],
  "daru-high-market": [612, 672],

  // Immediate environs outside the city walls
  maiten: [148, 540],
  "maiten-river": [184, 514],
  "eldra-iron-mongers-2": [206, 384],
  worrytown: [1188, 480],
  "gadrobi-hills": [1274, 354],
  "jaghut-barrow": [1288, 406],
  "pauper-pits": [474, 838],
  "cutter-lake-road": [618, 876],
};

// Gatehouses & architectural anchors
const CLOVE_GATE = [810, 488];
const OSSERCS_GATE = [816, 666];
const NORTH_ESTATES_GATE = [828, 254];
const LAKEFRONT_QUAY_GATE = [476, 224];
const GADROBI_WALL_GATE = [474, 346];
const RAVEN_GATE = [780, 774];
const FOSS_GATE = [972, 752];
const URS_GATE = [1042, 264];
const TIER2_WEST_GATE = [516, 428];
const TIER2_MID_GATE = [608, 424];
const TIER2_EAST_GATE = [730, 420];
const RAKE_BARROW_AT = [92, 344];
const FOUR_TORCH_AT = [1258, 718];
const WEST_SHORE_BASTION = [244, 232];
const LAKEFRONT_SHORE_BASTION = [476, 212];
const TIER3_SHORE_BASTION = [838, 202];
const EAST_SHORE_BASTION = [972, 194];

// Resting engraved titles (>= 15u at rest -> 19 primary landmarks/districts at minZoom 1,
// every single title tucked strictly clear of walls, piers, shorelines, buildings, and roads!)
const REST_TITLES = {
  // Primary districts (>= 16.5u so region 0.92x scale stays >= 15.1u)
  "gadrobi-district": { at: [298, 348], size: 16.5, kind: "region", wrap: 10 },
  lakefront: { at: [544, 294], size: 16.5, kind: "region" },
  "daru-district": { at: [656, 628], size: 16.5, kind: "region", wrap: 10 },
  "estate-district-of-darujhistan": { at: [926, 452], size: 16.5, kind: "region", wrap: 14 },

  // Major named landmarks (>= 15u, cleanly beside their landmarks & off roads/walls/shorelines!)
  "darujhistans-harbour": { at: [640, 140], size: 15.5, kind: "plain" },
  harbor: { at: [426, 152], size: 15, kind: "plain", wrap: 16 },
  "majesty-hill": { at: [948, 312], size: 16, kind: "polity" },
  "baruks-estate": { at: [920, 218], size: 15.5, kind: "plain" },
  "kruls-bar": { at: [964, 514], size: 15.5, kind: "plain" },
  "phoenix-inn": { at: [552, 574], size: 16, kind: "plain" },
  "darujhistan-temple-of-shadow": { at: [488, 514], size: 15, kind: "plain", wrap: 18 },
  "simtal-estate": { at: [900, 538], size: 15.5, kind: "plain" },
  "finnest-house": { at: [1038, 584], size: 15.5, kind: "plain" },
  "vidikas-estate": { at: [876, 718], size: 15.5, kind: "plain" },
  "hinters-tower": { at: [994, 706], size: 15, kind: "plain" },
  "two-ox-gate": { at: [314, 486], size: 15.5, kind: "plain" },
  "gate-by-worrytown": { at: [1152, 432], size: 15, kind: "plain", wrap: 14 },
  worrytown: { at: [1214, 516], size: 16, kind: "polity" },
  "jaghut-barrow": { at: [1288, 440], size: 15, kind: "plain" },
};

// Landform/city-root settlements already titled at rest (no duplicate zoomed dots)
const REST_SUPPRESS_DOT = new Set(["darujhistan", "lake-azur", "maiten-river", "gadrobi-hills"]);

// Secondary streets, taverns, estates & gates revealed cleanly on zoom (minZoom 1.85..2.85),
// with verified non-overlapping offsets clear of ALL walls, buildings & neighbors!
const DETAIL_ZOOM = {
  "great-hall-of-darujhistan": [2.2, "capital", [0, 12]],
  "majesty-hall": [2.15, "capital", [0, -11]],
  "despots-barbican": [2.85, "fortress", [-10, -16]],
  "way-of-justice": [2.4, "landmark", [0, 10]],
  "seguleh-quarters": [2.85, "fortress", [8, 4]],
  "baruks-tower": [1.95, "fortress", [0, 17]],
  "kruls-belfry": [2.35, "fortress", [8, 4]],
  "duelling-school": [1.85, "landmark", [12, 16]],
  "torvalds-home": [1.9, "landmark", [-12, 10]],
  "barathols-row-house": [1.85, "landmark", [-12, 10]],
  "barathols-smithy-2": [2.05, "landmark", [-14, -10]],
  "darle-estate": [1.95, "landmark", [8, 4]],
  "orr-estate": [2.05, "landmark", [10, 12]],
  "lim-estate": [2.1, "landmark", [12, 6]],
  "white-golds-round": [2.25, "landmark", [0, -18]],
  "estate-near-hinters-tower": [2.85, "landmark", [-4, 18]],
  "quips-bar": [1.85, "landmark", [-12, -8]],
  quayside: [1.95, "port", [0, 14]],
  "charms-of-anise-street": [2.1, "landmark", [-10, -8]],
  "mallets-tenement": [2.0, "landmark", [12, -6]],
  "cobbled-street-of-the-white-hounds": [1.85, "battlefield", [-12, -16]],
  "warden-barracks": [1.95, "fortress", [-12, 8]],
  "gaol-holding-antsy": [2.15, "ruin", [-12, 10]],
  "darujhistan-temple-of-burn": [1.95, "temple", [0, -14]],
  "marsh-gate": [1.9, "fortress", [-12, 14]],
  "sickle-gate": [2.0, "fortress", [-12, -8]],
  "estates-gate": [1.95, "fortress", [-14, 14]],
  maiten: [1.85, "town", [-12, 10]],
  "eldra-iron-mongers-2": [1.95, "fortress", [-12, -8]],
  "pauper-pits": [2.0, "ruin", [12, 8]],
  "cutter-lake-road": [1.95, "landmark", [12, 6]],
  // Architectural landmarks promoted to full-size crisp upright `settlements` on zoom!
  "gas-caverns": [2.15, "fortress", [-14, 12]],
  "daru-high-market": [1.95, "landmark", [10, 4]],
  "cutter-gate": [2.15, "fortress", [14, 22]],
};

// ── 3. Plane Geometry Helpers for Road-Carved Urban Block Subdivision ────────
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
function segIntersection(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const denom = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(denom) < 1e-9) return null;
  const qp = [c[0] - a[0], c[1] - a[1]];
  const t = (qp[0] * s[1] - qp[1] * s[0]) / denom;
  const u = (qp[0] * r[1] - qp[1] * r[0]) / denom;
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [a[0] + t * r[0], a[1] + t * r[1]];
  return null;
}
function polyCrossesLine(poly, linePts, minGap = 4.5) {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (distToLine(a, linePts) < minGap) return true;
    if (distToLine(lerp(a, b, 0.5), linePts) < minGap) return true;
    for (let j = 0; j < linePts.length - 1; j++) {
      if (segCross(a, b, linePts[j], linePts[j + 1])) return true;
    }
  }
  return distToLine(centroid(poly), linePts) < minGap + 2;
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

function subdivideQuarter(outline, { goal = 1150, gap = 3.2, bend = 0.65, seed = 7, skip = 0, hatch = "diagonal", kind = "district" } = {}) {
  const rnd = dice(seed);
  const out = [];
  function split(poly, depth) {
    const area = Math.abs(signed(poly));
    const f = orientedFrame(poly);
    if (!f || area < 95 || f.short < 9.5) return;
    if (area < goal * rnd(0.72, 1.48) || f.long < 22 || depth > 7) {
      if (skip > 0 && rnd() < skip) return;
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 70) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
      return;
    }
    const shift = f.long * rnd(-0.16, 0.16);
    const ang = rad(rnd(-16, 16) * bend);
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
      if (shrunk && Math.abs(signed(shrunk)) > 70) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
    }
  }
  split(facing(outline), 0);
  return out;
}

// ── 4. Unified Lake Azur + Brownrun Bay + Maiten River Water Body ───────────
const LAKE_SHORE_EAST = smooth(
  [
    [1424, 166], [1292, 172], [1166, 180], [1048, 188], [972, 194],
    [876, 202], [798, 202], [716, 200], [636, 194], [576, 200],
    [504, 210], [428, 220], [352, 214], [298, 222], [244, 232], [214, 240],
  ],
  12,
);

// Maiten River flows organically from south into Brownrun Bay, narrowing to 12.5u at Maiten Bridge [184, 514]
const MAITEN_CENTER = smooth(
  [
    [176, 240], [178, 304], [176, 372], [181, 444], [184, 514],
    [176, 596], [162, 682], [144, 768], [128, 862], [116, 984],
  ],
  12,
);
function variableRibbon(pts, widthFn) {
  const left = [], right = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    const t = i / (pts.length - 1);
    const hw = widthFn(t, pts[i]) / 2;
    left.push([round(pts[i][0] + nx * hw), round(pts[i][1] + ny * hw)]);
    right.push([round(pts[i][0] - nx * hw), round(pts[i][1] - ny * hw)]);
  }
  return { left, right };
}
// Narrow gently to 9.8u right between Maiten Bridge stone abutments (y=514), flare softly into Brownrun Bay (y=240)
const MAITEN_RIB = variableRibbon(MAITEN_CENTER, (t, [, y]) => {
  const flare = Math.exp(-((y - 236) ** 2) / 1400) * 18;
  const narrows = Math.exp(-((y - 514) ** 2) / 1800) * 11.4;
  return Math.max(9.8, 22 - t * 3 + flare - narrows);
});

const LAKE_SHORE_WEST = smooth(
  [
    [140, 236], [102, 214], [54, 186], [-24, 174],
  ],
  8,
);

// Single seamless water polygon: Lake Azur -> Brownrun Bay -> Maiten River (east bank right, west bank left — ZERO mouth seam!)
const LAKE_AND_MAITEN_POLY = [
  [-24, -24],
  [1424, -24],
  ...LAKE_SHORE_EAST,
  ...MAITEN_RIB.right.slice(1),
  ...MAITEN_RIB.left.slice(1).reverse(),
  ...LAKE_SHORE_WEST,
].map((p) => p.map(round));

// Southern city shoreline points for quay wall & wave ripples
const LAKE_SHORE_CITY = [...LAKE_SHORE_EAST].reverse();

// ── 5. Outer City Walls, Internal Tier Walls & Acropolis Curtain Wall ───────
// Outer Curtain Wall (anchored firmly at Lake Azur shore bastions on both West and East!)
const OUTER_WALL_CORNERS = [
  WEST_SHORE_BASTION, [238, 368], SPOT["two-ox-gate"], [248, 646], [268, 764],
  SPOT["marsh-gate"], [486, 780], SPOT["cutter-gate"], RAVEN_GATE, FOSS_GATE,
  [1080, 694], [1100, 592], SPOT["gate-by-worrytown"], [1084, 364], URS_GATE, EAST_SHORE_BASTION,
];

function subdivideWall(corners, step = 44) {
  const out = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const a = corners[i], b = corners[i + 1];
    const n = Math.max(1, Math.round(dist(a, b) / step));
    for (let k = 0; k < n; k++) out.push(lerp(a, b, k / n).map(round));
  }
  out.push(corners.at(-1).map(round));
  return out;
}
const OUTER_WALL_PTS = subdivideWall(OUTER_WALL_CORNERS, 44);

// Internal stepped terrace tier walls (ALL anchored cleanly to Lake Azur shore bastions!)
const SECOND_TIER_WALL = [
  [474, 434], TIER2_WEST_GATE, [562, 426], TIER2_MID_GATE, [668, 422], TIER2_EAST_GATE, [810, 424],
];
const THIRD_TIER_WALL = [
  TIER3_SHORE_BASTION, NORTH_ESTATES_GATE, SPOT["estates-gate"], [810, 424],
  CLOVE_GATE, SPOT["sickle-gate"], OSSERCS_GATE, [814, 770],
];
// Lakefront western tier wall anchored all the way to Lake Azur shore bastion [476, 212] with Lakefront Quay Gate + Gadrobi Wall Gate!
const GADROBI_WALL_FULL = [LAKEFRONT_SHORE_BASTION, LAKEFRONT_QUAY_GATE, GADROBI_WALL_GATE, [474, 434]];

// Continuous closed Majesty Hill Acropolis Castle Wall integrating Despot's Barbican [874, 368]!
const MAJESTY_WALL_LOOP = smooth([
  [874, 360], [882, 330], [916, 318], [976, 318], [1008, 338],
  [1018, 366], [1006, 396], [974, 410], [918, 412], [882, 400], [874, 376],
], 10);

// Engraved limestone terrace scarp dividing Tier 2 Gadrobi from Tier 3 Daru (open stepped stairs at road crossings)
const GADROBI_DARU_SCARP = [[474, 434], [436, 472], [432, 548], [468, 594], [482, 646], [494, 674], [486, 780]];

// Stepped elevation terrace polygons for ALL FOUR RISING TIERS (Parchment, Relief, AND Ink!)
const TIER1_LAKEFRONT_POLY = [
  LAKEFRONT_SHORE_BASTION, [576, 200], [636, 194], [716, 200], TIER3_SHORE_BASTION,
  SPOT["estates-gate"], [810, 424], [608, 424], [474, 434],
];
const TIER2_GADROBI_POLY = [
  WEST_SHORE_BASTION, [352, 214], LAKEFRONT_SHORE_BASTION, ...GADROBI_DARU_SCARP,
  SPOT["marsh-gate"], [268, 764], [248, 646], SPOT["two-ox-gate"], [238, 368],
];
const TIER2_DARU_POLY = [
  ...GADROBI_DARU_SCARP, [608, 782], [814, 770], [810, 424], [608, 424],
];
const TIER3_ESTATES_POLY = [
  TIER3_SHORE_BASTION, EAST_SHORE_BASTION, URS_GATE, [1084, 364], SPOT["gate-by-worrytown"],
  [1100, 592], [1080, 694], FOSS_GATE, [814, 770], [810, 424], SPOT["estates-gate"],
];

// ── 6. Monochrome-Ink-Faithful Engraved Parks & Azath Grounds Polygons ──────
// Rendered via `plateShape(..., PAL.parkGreen, { hatch: "horizontal", weight: 0.65 })`
// so ONLY actual parks & Azath grounds carry the green oval style (Gadrobi Hills uses topographic hachures!).
const PARKS = {
  despotsPark: smooth([
    [878, 332], [914, 314], [976, 314], [1010, 334], [1020, 366],
    [1008, 400], [970, 414], [914, 414], [876, 394],
  ], 8, true).map((p) => p.map(round)),
  borthenPark: smooth([
    [734, 342], [752, 322], [778, 324], [794, 348],
    [790, 380], [766, 394], [742, 386], [730, 364],
  ], 8, true).map((p) => p.map(round)),
  simtalAzathGrounds: smooth([
    [944, 586], [984, 574], [1024, 584], [1042, 612],
    [1026, 640], [978, 642], [938, 622],
  ], 8, true).map((p) => p.map(round)),
  barukGarden: smooth([
    [888, 252], [928, 242], [980, 246], [1002, 274],
    [982, 300], [926, 302], [886, 284],
  ], 8, true).map((p) => p.map(round)),
  vidikasGarden: smooth([
    [842, 654], [878, 644], [912, 658], [914, 692], [878, 704], [842, 690],
  ], 8, true).map((p) => p.map(round)),
};
const ALL_PARK_POLYS = Object.values(PARKS);

// ── 7. Bespoke Architectural Engraving Primitives ────────────────────────────
function drawFacetedWall(corners, subPts, thickness, gates = [], tint = PAL.outerWall) {
  const parts = [];
  parts.push(shape(ribbon(subPts.map(([x, y]) => [x + 2.4, y + 3.4]), thickness + 2.2), "shade"));
  parts.push(shape(ribbon(subPts, thickness), "metal", tint, "cross"));
  const rib = ribbon(subPts, thickness * 0.56);
  const half = subPts.length;
  parts.push(line(rib.slice(0, half), 0.6, "wall"), line(rib.slice(half).reverse(), 0.6, "wall"));
  for (let i = 1; i < corners.length - 1; i++) {
    const p = corners[i];
    if (gates.some((g) => dist(p, g) < 34)) continue;
    parts.push(plateShape(ring(p[0], p[1], 6.4, 6.4, 6), tint));
    parts.push(shape(ring(p[0], p[1], 2.8, 2.8, 6), "roof", PAL.towerCap));
  }
  return group(...parts);
}

// Engraved terrace escarpment hachures + downhill shadow ribbon articulating the four rising tiers cleanly!
function drawTierScarp(pts, side = -1, len = 10, step = 12, gates = [], addBand = false, gateClear = 15, weight = 0.72, drawCrest = false) {
  const parts = [];
  if (addBand && pts.length >= 2) {
    // Subtle translucent terrace drop-shadow ribbon strictly along the downhill foot
    const shifted = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const d = dist(a, b) || 1;
      const nx = (-(b[1] - a[1]) / d) * side, ny = ((b[0] - a[0]) / d) * side;
      shifted.push([round(pts[i][0] + nx * 8.5), round(pts[i][1] + ny * 8.5)]);
    }
    parts.push(shape(ribbon(shifted, 8.5), "shade"));
  }
  if (drawCrest && pts.length >= 2) {
    parts.push(line(pts, 1.05, "wall"));
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const d = dist(a, b);
    const ux = (b[0] - a[0]) / (d || 1), uy = (b[1] - a[1]) / (d || 1);
    const nx = -uy * side, ny = ux * side;
    const count = Math.max(2, Math.floor(d / step));
    const offset = drawCrest ? 0.5 : 4.2;
    for (let k = 1; k < count; k++) {
      const p = lerp(a, b, k / count);
      if (gates.some((g) => dist(p, g) < gateClear)) continue;
      const tickLen = k % 2 === 0 ? len : len * 0.65;
      const start = [round(p[0] + nx * offset), round(p[1] + ny * offset)];
      const end = [round(p[0] + nx * (offset + tickLen)), round(p[1] + ny * (offset + tickLen))];
      parts.push(line([start, end], weight, "wall"));
    }
  }
  return group(...parts);
}

// Radial topographic slope hachures + concentric contour rings (Majesty Hill Tier 4 & Gadrobi Hills!)
function drawRadialScarp([cx, cy], rx, ry, tickLen = 8.5, count = 30, skipWestGate = false) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    if (skipWestGate && Math.cos(ang) < -0.82 && Math.abs(Math.sin(ang)) < 0.45) continue;
    const px = cx + Math.cos(ang) * rx;
    const py = cy + Math.sin(ang) * ry;
    const nx = Math.cos(ang) / rx, ny = Math.sin(ang) / ry;
    const nl = Math.hypot(nx, ny) || 1;
    const len = i % 2 === 0 ? tickLen : tickLen * 0.64;
    parts.push(line([[round(px), round(py)], [round(px + (nx / nl) * len), round(py + (ny / nl) * len)]], 0.68, "wall"));
  }
  return group(...parts);
}

function drawTopographicHill([cx, cy], rx = 56, ry = 30) {
  const outer = ring(cx, cy, rx, ry, 24);
  const mid = ring(cx - 2, cy - 2, rx * 0.66, ry * 0.62, 18);
  const crown = ring(cx - 4, cy - 3, rx * 0.34, ry * 0.32, 14);
  return group(
    line([...outer, outer[0]], 0.52, "wall"),
    line([...mid, mid[0]], 0.55, "wall"),
    line([...crown, crown[0]], 0.6, "wall"),
    drawRadialScarp([cx, cy], rx, ry, 7.5, 26, false),
    drawRadialScarp([cx - 2, cy - 2], rx * 0.66, ry * 0.62, 5.5, 18, false),
  );
}

function drawGatehouse([cx, cy], angleDeg, w = 28, h = 20, tint = PAL.outerWall) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const leftW = [pt(-w / 2, -h / 2), pt(-5, -h / 2), pt(-5, h / 2), pt(-w / 2, h / 2)];
  const rightW = [pt(5, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(5, h / 2)];
  const gap = [pt(-5, -h * 0.58), pt(5, -h * 0.58), pt(5, h * 0.58), pt(-5, h * 0.58)];
  return group(
    plateShape(gap, PAL.stoneLight, { stroke: false }),
    plateShape(leftW, tint, { hatch: "cross" }),
    plateShape(rightW, tint, { hatch: "cross" }),
    shape(ring(...pt(-w * 0.42, -h * 0.44), 4.2, 4.2, 8), "roof", PAL.towerCap),
    shape(ring(...pt(w * 0.42, -h * 0.44), 4.2, 4.2, 8), "roof", PAL.towerCap),
    line([pt(-5, -h * 0.58), pt(-5, h * 0.58)], 1.15, "wall"),
    line([pt(5, -h * 0.58), pt(5, h * 0.58)], 1.15, "wall"),
  );
}

function drawStairFlight([cx, cy], angleDeg, len = 22, w = 9) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const parts = [
    plateShape([pt(-len / 2, -w / 2), pt(len / 2, -w / 2), pt(len / 2, w / 2), pt(-len / 2, w / 2)], PAL.stoneLight, { weight: 0.75 }),
  ];
  for (let u = -len / 2 + 4; u <= len / 2 - 4; u += 4.5) {
    parts.push(line([pt(u, -w / 2 + 0.8), pt(u, w / 2 - 0.8)], 0.6, "wall"));
  }
  return group(...parts);
}

function drawBridge([cx, cy], angleDeg, len, w) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = len / 2, W = w / 2;
  const deck = [pt(-L, -W), pt(L, -W), pt(L, W), pt(-L, W)];
  return group(
    shape(deck.map(([x, y]) => [x + 1.8, y + 2.5]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([pt(-L, -W), pt(L, -W)], 1.15, "wall"),
    line([pt(-L, W), pt(L, W)], 1.15, "wall"),
    plateShape([pt(-4, -W - 4), pt(4, -W - 4), pt(0, -W - 8.5)], PAL.stone, { weight: 0.65 }),
    plateShape([pt(-4, W + 4), pt(4, W + 4), pt(0, W + 8.5)], PAL.stone, { weight: 0.65 }),
  );
}

function drawMajestyAcropolis() {
  const [cx, cy] = SPOT["majesty-hill"];
  const plinth = ring(cx, cy, 56, 35, 16);
  const innerPlinth = ring(cx, cy, 46, 28, 14);
  const hall = box(910, 347, 28, 18);
  const greatHall = box(934, 371, 28, 18);
  // Seguleh wing strictly INSIDE the elliptical plinth!
  const segulehWing = box(954, 345, 20, 14);
  const outerContour = ring(cx, cy, 74, 48, 28);
  return group(
    // Tier 4 crowning hill-slope radial hachures & outer contour ring
    line([...outerContour, outerContour[0]], 0.48, "wall"),
    drawRadialScarp([cx, cy], 70, 44, 7.5, 28, true),
    // Old Castle closed acropolis curtain wall integrating Despot's Barbican cleanly!
    shape(ribbon(MAJESTY_WALL_LOOP, 4.6), "metal", PAL.tierWall, "cross"),
    shape(ring(cx + 3, cy + 3, 58, 37, 16), "shade"),
    plateShape(plinth, PAL.stoneLight, { weight: 0.9 }),
    plateShape(innerPlinth, PAL.marble, { weight: 0.6 }),
    plateShape(hall, PAL.stone, { hatch: "cross", weight: 0.9 }),
    plateShape(greatHall, PAL.marble, { hatch: "horizontal", weight: 1.0 }),
    plateShape(segulehWing, PAL.stone, { hatch: "diagonal", weight: 0.8 }),
    shape(ring(924, 356, 4.8, 4.8, 10), "roof", PAL.towerCap),
    drawGatehouse(SPOT["despots-barbican"], 90, 22, 14, PAL.tierWall),
  );
}

function drawCourtyardEstate([cx, cy], w, h, { towerAt = null, roofTint = PAL.stone, hatch = "diagonal" } = {}) {
  const outer = box(cx - w / 2, cy - h / 2, w, h);
  const court = box(cx - w * 0.28, cy - h * 0.26, w * 0.56, h * 0.52);
  const parts = [
    shape(outer.map(([x, y]) => [x + 2, y + 2.5]), "shade"),
    plateShape(outer, roofTint, { hatch, weight: 0.85 }),
    plateShape(court, PAL.courtyard, { weight: 0.55 }),
  ];
  if (towerAt) {
    parts.push(
      shape(ring(towerAt[0] + 1.5, towerAt[1] + 2, 11.5, 11.5, 8), "shade"),
      shape(ring(towerAt[0], towerAt[1], 10.5, 10.5, 8), "metal", PAL.outerWall, "cross"),
      shape(ring(towerAt[0], towerAt[1], 4.8, 4.8, 8), "roof", PAL.towerCap),
    );
  }
  return group(...parts);
}

function drawKrulsBarAndBelfry() {
  const [kx, ky] = SPOT["kruls-bar"];
  const [bx, by] = SPOT["kruls-belfry"];
  const temple = box(kx - 16, ky - 11, 32, 22);
  const belfry = box(bx - 8.5, by - 8.5, 17, 17);
  return group(
    shape(temple.map(([x, y]) => [x + 2, y + 2.4]), "shade"),
    plateShape(temple, PAL.templeRoof, { hatch: "cross", weight: 0.9 }),
    plateShape(box(kx - 9, ky - 5, 18, 10), PAL.courtyard, { weight: 0.55 }),
    shape(belfry.map(([x, y]) => [x + 1.8, y + 2.2]), "shade"),
    plateShape(belfry, PAL.marble, { hatch: "diagonal", weight: 0.9 }),
    shape(ring(bx, by, 4, 4, 8), "roof", PAL.towerCap),
  );
}

function drawFinnestHouse([cx, cy]) {
  const clearing = smooth(
    [
      [cx - 26, cy - 16], [cx + 4, cy - 22], [cx + 28, cy - 10],
      [cx + 24, cy + 16], [cx - 4, cy + 22], [cx - 28, cy + 8],
    ],
    6,
    true,
  );
  const house = ring(cx, cy, 13.5, 12, 6);
  return group(
    plateShape(clearing, PAL.azathGround, { hatch: "cross", weight: 0.65 }),
    shape(ring(cx + 1.8, cy + 2.4, 14, 12.5, 6), "shade"),
    shape(house, "metal", PAL.azathStone, "cross"),
    shape(ring(cx, cy, 5.2, 5.2, 6), "roof", PAL.towerCap),
  );
}

function drawTemple([cx, cy], tint = PAL.shadowRoof, w = 28, h = 18) {
  const body = box(cx - w / 2, cy - h / 2, w, h);
  return group(
    shape(body.map(([x, y]) => [x + 1.8, y + 2.2]), "shade"),
    plateShape(body, tint, { hatch: "cross", weight: 0.85 }),
    plateShape(box(cx - w * 0.25, cy - h * 0.24, w * 0.5, h * 0.48), PAL.courtyard, { weight: 0.5 }),
  );
}

function drawRoundTower([cx, cy], r = 11, ruined = false) {
  return group(
    shape(ring(cx + 1.6, cy + 2.2, r * 1.05, r * 1.05, 12), "shade"),
    shape(ring(cx, cy, r, r, 12), "metal", ruined ? PAL.azathStone : PAL.outerWall, "diagonal"),
    plateShape(ring(cx, cy, r * 0.52, r * 0.52, 10), PAL.stoneLight, { weight: 0.6 }),
  );
}

function drawBarrow([cx, cy], rx = 18, ry = 13) {
  return group(
    plateShape(ring(cx, cy, rx, ry, 14), PAL.barrowStone, { hatch: "horizontal", weight: 0.8 }),
    plateShape(ring(cx, cy, rx * 0.52, ry * 0.52, 10), PAL.stoneLight, { weight: 0.6 }),
    shape(box(cx - 4.5, cy - 3.5, 9, 7), "roof", PAL.towerCap),
  );
}

function drawHarbours() {
  const parts = [];
  // Subtle engraved shoreline ripples in Lake Azur clipped cleanly OUTSIDE all filled harbour piers!
  const openSpans = [
    [252, 294], [318, 336], [360, 394], [468, 588], [628, 648], [672, 1060],
  ];
  for (const off of [10, 20]) {
    for (const [x0, x1] of openSpans) {
      const seg = LAKE_SHORE_CITY.filter(([x]) => x >= x0 && x <= x1).map(([x, y]) => [round(x), round(y - off)]);
      if (seg.length >= 2) parts.push(line(seg, off === 10 ? 0.52 : 0.38, "canal"));
    }
  }
  const mainQuay = LAKE_SHORE_CITY.filter(([x]) => x >= 244 && x <= 972);
  if (mainQuay.length > 2) parts.push(line(mainQuay, 2.3, "wall"));
  // Gadrobi curved breakwater Mole + Lowstone Pier + West Quay (drawn cleanly over open water!)
  const mole = [[452, 214], [462, 178], [412, 168], [398, 176], [448, 185], [440, 216]];
  const lowstone = [[342, 214], [342, 174], [354, 174], [354, 214]];
  const westQuay = [[300, 222], [300, 192], [312, 192], [312, 220]];
  // Central Darujhistan harbour jetties (tips end cleanly at y=166, 26u below title!)
  const pierA = [[612, 198], [612, 168], [622, 168], [622, 196]];
  const pierB = [[654, 196], [654, 166], [666, 166], [666, 197]];
  const basinArm = [[594, 198], [594, 180], [602, 180], [602, 198]];
  for (const poly of [mole, lowstone, westQuay, pierA, pierB, basinArm]) {
    parts.push(plateShape(poly, PAL.quay, { hatch: "brick", weight: 0.85 }));
  }
  // Lakeshore bastion towers anchoring ALL FOUR N-S walls firmly to Lake Azur!
  for (const [bPt, r] of [
    [WEST_SHORE_BASTION, 7.8], [LAKEFRONT_SHORE_BASTION, 6.2],
    [TIER3_SHORE_BASTION, 6.8], [EAST_SHORE_BASTION, 7.8],
  ]) {
    parts.push(
      plateShape(ring(bPt[0], bPt[1], r, r, 8), PAL.outerWall, { hatch: "cross" }),
      shape(ring(bPt[0], bPt[1], r * 0.44, r * 0.44, 8), "roof", PAL.towerCap),
    );
  }
  return group(...parts);
}

function drawMaitenFlowLines() {
  const parts = [];
  for (const [k, y0, y1] of [[0.32, 268, 492], [-0.32, 538, 910]]) {
    const pts = [];
    for (let i = 0; i < MAITEN_CENTER.length; i++) {
      const p = MAITEN_CENTER[i];
      if (p[1] < y0 || p[1] > y1) continue;
      const bank = k > 0 ? MAITEN_RIB.left[i] : MAITEN_RIB.right[i];
      pts.push(lerp(p, bank, Math.abs(k)).map(round));
    }
    if (pts.length > 2) parts.push(line(pts, 0.42, "canal"));
  }
  return group(...parts);
}

function drawMarshDistrictCanals() {
  return group(...MARSH_TUFTS.map((pts) => line(pts, 0.58, "canal")));
}

function drawFourTorchCrossroads([cx, cy]) {
  const pts = [
    [cx - 12, cy - 10], [cx + 12, cy - 10], [cx + 12, cy + 10], [cx - 12, cy + 10],
  ];
  return group(
    plateShape(ring(cx, cy, 13, 11, 12), PAL.courtyard, { weight: 0.6 }),
    ...pts.map(([x, y]) => shape(box(x - 2.5, y - 2.5, 5, 5), "roof", PAL.foundryRoof)),
  );
}

function northGlyph([cx, cy], r) {
  const y = cy - r - 11, h = 9.5, w = 6.8;
  return group(
    line([[cx - w / 2, y + h / 2], [cx - w / 2, y - h / 2]], 1.45, "wall"),
    line([[cx - w / 2, y - h / 2], [cx + w / 2, y + h / 2]], 1.55, "wall"),
    line([[cx + w / 2, y + h / 2], [cx + w / 2, y - h / 2]], 1.45, "wall"),
  );
}

function buildFurniture() {
  const [tx, ty, tw, th] = TITLE_BOX;
  const [kx, ky, kw, kh] = KEY_BOX;
  return group(
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    // Row 1: Outer and tier walls
    shape(box(kx + 16, ky + 38, 24, 6.2), "metal", PAL.outerWall, "cross"),
    // Row 2: Tiered scarp and stairs (bold hachure crest + mini stair flight matching plate!)
    line([[kx + 14, ky + 59], [kx + 27, ky + 59]], 1.1, "wall"),
    line([[kx + 16, ky + 59], [kx + 16, ky + 67]], 0.9, "wall"),
    line([[kx + 20, ky + 59], [kx + 20, ky + 66]], 0.9, "wall"),
    line([[kx + 24, ky + 59], [kx + 24, ky + 67]], 0.9, "wall"),
    drawStairFlight([kx + 35, ky + 62], 0, 12, 6.5),
    // Row 3: Majesty Hall and estates
    plateShape(box(kx + 18, ky + 77, 20, 11), PAL.stone, { hatch: "cross", weight: 0.7 }),
    // Row 4: Parks and Azath grounds (1-to-1 match in Parchment, Relief, AND Ink!)
    plateShape(ring(kx + 28, ky + 104, 9, 5.8, 12), PAL.parkGreen, { hatch: "horizontal", weight: 0.65 }),
    // Row 5: Estimated city blocks
    plateShape(
      [[kx + 15, ky + 120], [kx + 26, ky + 119], [kx + 25, ky + 130], [kx + 15, ky + 129]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    plateShape(
      [[kx + 29, ky + 120], [kx + 40, ky + 122], [kx + 39, ky + 130], [kx + 28, ky + 129]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 34, { kind: "wind" }),
    northGlyph(COMPASS_AT, 34),
  );
}

// ── 8. Terrain, Wall-Safe Street Network & Park-Safe Urban Blocks ────────────
function buildLand() {
  const hills = [
    // Layered engraved limestone ridges of Gadrobi Hills (cohesive cartographic hill hachures — no bullseye or park oval!)
    [[1184, 240], [1246, 224], [1322, 236]],
    [[1214, 266], [1278, 252], [1346, 266]],
    [[1178, 294], [1248, 280], [1334, 296]],
    [[1204, 368], [1268, 354], [1338, 372]],
    [[1214, 542], [1278, 526], [1338, 544]],
    [[1196, 608], [1262, 594], [1324, 616]],
    [[64, 296], [108, 286], [148, 298]],
  ];

  // Gate-respecting, bridge-respecting, park-respecting street & highway network!
  // All primary routed city thoroughfares use crisp visible `avenue` or `highway` with generous block clearance.
  // Every single wall crossing occurs strictly at a drawn gatehouse;
  // every single Maiten River crossing occurs strictly at Maiten River Bridge [184, 514].
  const roads = [
    // 0. Main East-West Arterial (explicit collinear waypoints through Sickle Gate [812, 574]!)
    {
      kind: "highway",
      points: [
        ...smooth([[46, 548], [148, 540], [184, 514], [240, 504], [362, 518], [498, 562], [596, 536], [704, 558], [786, 574]], 10),
        [798, 574], SPOT["sickle-gate"], [828, 574], [846, 574],
        ...smooth([[846, 574], [918, 566], [996, 504], [996, 476], [1104, 476], [1188, 480], [1274, 466], [1368, 456]], 10).slice(1),
      ],
    },
    // 1. Lakefront & Harbour Boulevard (strictly through Lakefront Quay Gate, North Estates Gate & Urs Gate!)
    {
      kind: "avenue",
      points: smooth([
        [352, 222], SPOT.quayside, LAKEFRONT_QUAY_GATE, [526, 224], [636, 200], [734, 232],
        NORTH_ESTATES_GATE, SPOT["baruks-estate"], URS_GATE, [1148, 244], [1274, 214], [1372, 204],
      ], 14),
    },
    // 2. Central North-South Spine: Darujhistan Harbour -> Lakefront -> Second Tier Mid Gate -> Mallet's Tenement -> Darujhistan Center -> Phoenix Inn -> Daru High Market -> Cutter Gate -> Cutter Lake Road
    {
      kind: "highway",
      points: smooth([
        [636, 200], [612, 308], TIER2_MID_GATE, [618, 458], [626, 488],
        [596, 536], [612, 616], [612, 672], [608, 782], [618, 876], [636, 962],
      ], 14),
    },
    // 3. Gadrobi Trade Corridor (shifted gently east around y=484 for TWO-OX GATE title clearance!)
    {
      kind: "avenue",
      points: smooth([
        [352, 222], [352, 354], [398, 456], [398, 558], [356, 594],
        [364, 692], [364, 774], [474, 838], [618, 876],
      ], 14),
    },
    // 4. Lakefront-to-Majesty Avenue (strictly through Gadrobi Wall Gate, north of Borthen Park, through Estates Gate -> Despot's Barbican junction!)
    {
      kind: "avenue",
      points: smooth([
        [352, 354], GADROBI_WALL_GATE, [556, 402], [612, 308], [712, 286],
        [774, 308], [800, 344], SPOT["estates-gate"], [846, 368],
      ], 14),
    },
    // 4b. Majesty Hill Royal Approach & Way of Justice Ceremonial Ascent
    {
      kind: "avenue",
      points: [[846, 368], SPOT["despots-barbican"], SPOT["majesty-hill"], SPOT["great-hall-of-darujhistan"]],
    },
    {
      kind: "street",
      points: [[846, 368], [866, 412], SPOT["way-of-justice"]],
    },
    // 5. West-Daru Terrace Street: Two-Ox Gate -> Barathol's Smithy -> Warden Barracks -> Gaol -> Temple of Burn -> Daru High Market
    {
      kind: "avenue",
      points: smooth([
        [240, 504], [398, 558], [442, 624], [468, 678], [520, 668], [612, 672],
      ], 12),
    },
    // 6. Upper Lakefront Cross-Link: Quip's Bar -> Tier2 West Gate -> Temple of Shadow east forecourt (leaves Temple of Shadow title 100% road-free!)
    {
      kind: "avenue",
      points: smooth([[556, 402], TIER2_WEST_GATE, [560, 486], [556, 546], [498, 562]], 10),
    },
    // 7. Daru East & Duelling School Avenue (curves cleanly WEST of Borthen Park!)
    {
      kind: "avenue",
      points: smooth([
        [712, 286], [704, 356], [712, 392], TIER2_EAST_GATE, [664, 496], [718, 616], [670, 694], RAVEN_GATE,
      ], 12),
    },
    // 8. Higher Estates Western Spine (runs cleanly STRAIGHT down x=846 past Clove Gate & Sickle Gate, NEVER slicing Simtal Estate!)
    {
      kind: "avenue",
      points: [
        ...smooth([SPOT["baruks-estate"], [858, 286], [846, 368]], 8),
        [846, 452], [846, 488], [846, 574],
        ...smooth([[846, 574], [880, 604], [876, 676], [924, 722], FOSS_GATE], 10).slice(1),
      ],
    },
    // 9. Higher Estates Eastern Avenue (skirts cleanly EAST of Majesty Hill, K'rul's Belfry, AND Finnest House park oval!)
    {
      kind: "avenue",
      points: smooth([
        SPOT["baruks-estate"], SPOT["baruks-tower"], [1042, 324], SPOT["darle-estate"], [1068, 444], [1066, 476],
        [996, 476], [1022, 536], [1058, 588], [1062, 622], SPOT["estate-near-hinters-tower"],
        SPOT["hinters-tower"], SPOT["white-golds-round"], FOSS_GATE,
      ], 12),
    },
    // 10. Clove Gate & Higher Estates Central Avenue (crisp `avenue` Duelling School -> Clove Gate -> K'rul's Bar, cleanly BELOW HIGHER ESTATES DISTRICT!)
    {
      kind: "avenue",
      points: [[664, 496], [736, 492], [790, 488], CLOVE_GATE, [846, 488], [924, 482], [996, 476]],
    },
    {
      kind: "avenue",
      points: [[670, 694], [718, 616], [776, 650], OSSERCS_GATE, [876, 676]],
    },
    // 11. Finnest House Eastern Garden Drive (enters Finnest House cleanly from Eastern Avenue — ZERO park transit cut!) & local spurs
    { kind: "avenue", points: [[1058, 608], SPOT["finnest-house"]] },
    { kind: "lane", points: [SPOT["majesty-hall"], SPOT["majesty-hill"], SPOT["great-hall-of-darujhistan"], SPOT["seguleh-quarters"]] },
    { kind: "lane", points: [[996, 476], SPOT["kruls-belfry"]] },
    { kind: "lane", points: [[670, 694], [736, 722]] },
    // 12. Phoenix Inn -> Duelling School -> Daru Center Avenue (crisp `avenue`, zero block overlap!)
    { kind: "avenue", points: [[596, 536], [630, 516], [664, 496], [626, 488]] },
    // 13. Worrytown -> Gadrobi Hills -> Jaghut Barrow & Four-Torch Crossroads
    {
      kind: "track",
      points: smooth([[1188, 480], [1238, 426], [1288, 406], [1274, 354]], 10),
    },
    {
      kind: "track",
      points: smooth([[1188, 480], [1226, 594], [1258, 718], [1166, 786], FOSS_GATE], 12),
    },
    // 14. Western Environs (strictly bank-honest — ZERO unbridged river crossings!)
    {
      kind: "track",
      points: smooth([[184, 514], [208, 452], [206, 384]], 8),
    },
    {
      kind: "track",
      points: smooth([[148, 540], [126, 444], [92, 344]], 8),
    },
    // 15. Southern Wall Exterior Track (runs cleanly south of southern curtain wall, with gate spurs)
    {
      kind: "track",
      points: smooth([[474, 838], [612, 814], [782, 806], [982, 784], FOSS_GATE], 12),
    },
    { kind: "track", points: [[782, 806], RAVEN_GATE] },
  ];

  // Stepped urban block hierarchy matching the Four Rising Tiers:
  // Tier 1 (Waterfront Gadrobi/Lakefront): airy unhatched blocks
  // Tier 2 (Daru & Lower Gadrobi Terrace): diagonally hatched blocks
  // Tier 3 (Higher Estates Terrace): deeper civic horizontally hatched estate blocks
  const quarters = [
    { poly: [[252, 248], [464, 242], [464, 426], [250, 434]], goal: 780, seed: 13, hatch: "none" },
    { poly: [[254, 458], [464, 452], [468, 668], [262, 682]], goal: 860, seed: 19, hatch: "diagonal", skip: 0.1 },
    // Sparse Marsh District irregular blocks (SW inside wall)
    { poly: [[266, 686], [452, 684], [456, 760], [278, 756]], goal: 1120, seed: 23, hatch: "none", skip: 0.45 },
    { poly: [[488, 234], [794, 226], [794, 408], [488, 412]], goal: 820, seed: 29, hatch: "none" },
    { poly: [[482, 442], [604, 442], [600, 756], [476, 756]], goal: 760, seed: 37, hatch: "diagonal" },
    { poly: [[614, 442], [796, 438], [798, 756], [614, 760]], goal: 780, seed: 43, hatch: "diagonal" },
    { poly: [[834, 236], [1054, 264], [1076, 452], [826, 452]], goal: 1280, seed: 53, hatch: "horizontal", kind: "civic", skip: 0.28 },
    { poly: [[828, 468], [1082, 472], [1062, 720], [828, 742]], goal: 1220, seed: 61, hatch: "horizontal", kind: "civic", skip: 0.25 },
    { poly: [[1122, 434], [1234, 442], [1228, 574], [1120, 566]], goal: 920, seed: 71, hatch: "none", skip: 0.32 },
    { poly: [[96, 492], [164, 496], [158, 594], [92, 588]], goal: 820, seed: 79, hatch: "none", skip: 0.35 },
  ];

  const keepOuts = [
    [SPOT["majesty-hill"], 84],
    [SPOT["baruks-estate"], 48],
    [SPOT["simtal-estate"], 42],
    [SPOT["finnest-house"], 42],
    [SPOT["vidikas-estate"], 40],
    [SPOT["kruls-bar"], 34],
    [SPOT["kruls-belfry"], 22],
    [SPOT["darle-estate"], 24],
    [SPOT["phoenix-inn"], 28],
    [SPOT["darujhistan-temple-of-shadow"], 30],
    [SPOT["darujhistan-temple-of-burn"], 26],
    [SPOT["hinters-tower"], 28],
    [SPOT["estate-near-hinters-tower"], 28],
    [[664, 476], 24],
    [SPOT["duelling-school"], 20],
    [[586, 669], 24],
    [SPOT["daru-high-market"], 20],
    [SPOT["two-ox-gate"], 24],
    [SPOT["gate-by-worrytown"], 26],
    [SPOT["estates-gate"], 22],
    [SPOT["sickle-gate"], 22],
    [CLOVE_GATE, 20],
    [OSSERCS_GATE, 20],
    [NORTH_ESTATES_GATE, 22],
    [LAKEFRONT_QUAY_GATE, 18],
    [GADROBI_WALL_GATE, 20],
  ];

  const blocks = [];
  for (const q of quarters) {
    for (const b of subdivideQuarter(q.poly, q)) {
      const c = centroid(b.points);
      if (insidePoly(LAKE_AND_MAITEN_POLY, c) || b.points.some((p) => insidePoly(LAKE_AND_MAITEN_POLY, p))) continue;
      if (distToLine(c, LAKE_SHORE_CITY) < 16 || distToLine(c, MAITEN_CENTER) < 18) continue;
      if (distToLine(c, OUTER_WALL_PTS) < 14) continue;
      if (distToLine(c, SECOND_TIER_WALL) < 13) continue;
      if (distToLine(c, THIRD_TIER_WALL) < 16) continue;
      if (distToLine(c, GADROBI_WALL_FULL) < 12) continue;
      if (distToLine(c, GADROBI_DARU_SCARP) < 12) continue;
      // Strict park exclusion: ZERO hatched blocks protrude into ANY park!
      if (ALL_PARK_POLYS.some((pk) => insidePoly(pk, c) || b.points.some((p) => insidePoly(pk, p)) || distToLine(c, pk, true) < 8)) continue;
      if (keepOuts.some(([pt, r]) => dist(c, pt) < r)) continue;
      // Wide road corridor clearance (9.5u on highways/avenues) so ZERO route splines clip any city block!
      if (roads.some((r) => polyCrossesLine(b.points, r.points, r.kind === "highway" || r.kind === "avenue" ? 9.5 : 5.2))) continue;
      blocks.push(b);
    }
  }

  return {
    coast: [],
    lakes: [LAKE_AND_MAITEN_POLY],
    rivers: [],
    ridges: [],
    hills,
    forests: [],
    deserts: [],
    marshes: [],
    blocks,
    roads,
  };
}

function buildScene() {
  const parts = [];

  // 0. Four unmistakably stepped elevation terraces across Parchment, Relief, AND monochrome Ink!
  // Order trick: in Ink, "glow" (#ffffff) before "shade" leaves full 20% grey while "glow" after "shade" lightens smoothly:
  //   Tier 1 Lakefront (0% white / coastal ivory) -> Tier 2 Gadrobi (6% pearl / warm buff)
  //   -> Tier 3 Daru (13% limestone grey / warm sand) -> Tier 4 Higher Estates (20% slate grey / rich ochre) -> Majesty Hill crown!
  parts.push(
    shape(TIER1_LAKEFRONT_POLY, "glow", "#fffef4"),
    shape(TIER1_LAKEFRONT_POLY, "glow", "#fffef4"),
    shape(TIER2_GADROBI_POLY, "shade"),
    shape(TIER2_GADROBI_POLY, "glow", "#fce4a8"),
    shape(TIER2_GADROBI_POLY, "glow", "#fce4a8"),
    shape(TIER2_GADROBI_POLY, "glow", "#fce4a8"),
    shape(TIER2_DARU_POLY, "shade"),
    shape(TIER2_DARU_POLY, "glow", "#f4c268"),
    shape(TIER3_ESTATES_POLY, "glow", "#cf8c32"),
    shape(TIER3_ESTATES_POLY, "glow", "#cf8c32"),
    shape(TIER3_ESTATES_POLY, "shade"),
  );

  // 1. Monochrome-Ink-Faithful Parks & Estate Grounds (drawn under walls & buildings!)
  for (const pk of ALL_PARK_POLYS) {
    parts.push(plateShape(pk, PAL.parkGreen, { hatch: "horizontal", weight: 0.65 }));
  }

  // 2. Maiten River flow lines, stone Maiten Bridge & Lake Azur harbours (zero unkeyed marsh dashes!)
  parts.push(
    drawMaitenFlowLines(),
    drawBridge(SPOT["maiten-river"], -6, 32, 10),
    drawHarbours(),
  );

  // 3. Outer City Curtain Wall, Stepped Tier Walls, Terrace Scarp Hachures & Gatehouses at EVERY Crossing
  const outerGates = [
    SPOT["two-ox-gate"], SPOT["marsh-gate"], SPOT["cutter-gate"],
    RAVEN_GATE, FOSS_GATE, SPOT["gate-by-worrytown"], URS_GATE,
  ];
  const tier3Gates = [NORTH_ESTATES_GATE, SPOT["estates-gate"], CLOVE_GATE, SPOT["sickle-gate"], OSSERCS_GATE];
  const tier2Gates = [TIER2_WEST_GATE, TIER2_MID_GATE, TIER2_EAST_GATE];
  const gadrobiGates = [LAKEFRONT_QUAY_GATE, GADROBI_WALL_GATE];

  const gadrobiDaruStairs = [[432, 546], [494, 672]];

  parts.push(
    // Continuous downhill stepped escarpment shadow bands & bold engraved scarp hachures on ALL FOUR tier drops!
    drawTierScarp([TIER3_SHORE_BASTION, SPOT["estates-gate"], [810, 424], SPOT["sickle-gate"], [814, 770]], 1, 12, 10, tier3Gates, true, 15, 0.75, false),
    drawTierScarp([[474, 434], [608, 424], [810, 424]], -1, 11, 10, tier2Gates, true, 14, 0.74, false),
    drawTierScarp([LAKEFRONT_SHORE_BASTION, [474, 434]], -1, 9.5, 11, gadrobiGates, true, 14, 0.7, false),
    drawTierScarp(GADROBI_DARU_SCARP, 1, 10, 10, gadrobiDaruStairs, true, 14, 0.72, true),
    // Stepped stone stair ramps carrying streets across Gadrobi-Daru terrace scarp & Lakefront-Gadrobi gate!
    drawStairFlight([432, 546], 12, 16, 7.5),
    drawStairFlight([494, 672], -6, 16, 7.5),
    drawStairFlight([485, 346], 0, 14, 7.5),
    // Outer wall & internal tier walls (ALL anchored firmly to Lake Azur shore bastions!)
    drawFacetedWall(OUTER_WALL_CORNERS, OUTER_WALL_PTS, 10.5, outerGates, PAL.outerWall),
    drawFacetedWall(THIRD_TIER_WALL, THIRD_TIER_WALL, 7.6, tier3Gates, PAL.tierWall),
    drawFacetedWall(SECOND_TIER_WALL, SECOND_TIER_WALL, 6.8, tier2Gates, PAL.tierWall),
    drawFacetedWall(GADROBI_WALL_FULL, GADROBI_WALL_FULL, 5.4, gadrobiGates, PAL.tierWall),
    // Lakefront Quay Gate & Gadrobi Wall Gatehouse
    drawGatehouse(LAKEFRONT_QUAY_GATE, 90, 18, 12, PAL.tierWall),
    drawGatehouse(GADROBI_WALL_GATE, 90, 20, 14, PAL.tierWall),
    // Outer gatehouses
    drawGatehouse(SPOT["two-ox-gate"], 90, 28, 19),
    drawGatehouse(SPOT["marsh-gate"], 2, 26, 18),
    drawGatehouse(SPOT["cutter-gate"], 0, 26, 18),
    drawGatehouse(RAVEN_GATE, -4, 24, 17),
    drawGatehouse(FOSS_GATE, -12, 24, 17),
    drawGatehouse(SPOT["gate-by-worrytown"], 90, 28, 19),
    drawGatehouse(URS_GATE, 52, 24, 17),
    // Third Tier gates & stepped stone stair flights
    drawGatehouse(NORTH_ESTATES_GATE, 82, 22, 14, PAL.tierWall),
    drawGatehouse(SPOT["estates-gate"], 90, 22, 14, PAL.tierWall),
    drawGatehouse(CLOVE_GATE, 90, 20, 14, PAL.tierWall),
    drawGatehouse(SPOT["sickle-gate"], 90, 22, 14, PAL.tierWall),
    drawGatehouse(OSSERCS_GATE, 90, 20, 14, PAL.tierWall),
    drawStairFlight([792, 368], 0, 18, 8),
    drawStairFlight([792, 488], 0, 18, 8),
    drawStairFlight([792, 574], 0, 18, 8),
    drawStairFlight([798, 666], 0, 18, 8),
    // Second Tier stepped gates + central stair flight rising from Lakefront to Daru!
    drawGatehouse(TIER2_WEST_GATE, -4, 18, 12, PAL.tierWall),
    drawGatehouse(TIER2_MID_GATE, -2, 20, 13, PAL.tierWall),
    drawGatehouse(TIER2_EAST_GATE, -2, 18, 12, PAL.tierWall),
    drawStairFlight([608, 408], 90, 16, 8),
  );

  // 4. Higher Estates & Majesty Hill Landmarks
  parts.push(
    drawMajestyAcropolis(),
    drawCourtyardEstate(SPOT["baruks-estate"], 44, 28, { towerAt: SPOT["baruks-tower"], roofTint: PAL.stone, hatch: "cross" }),
    drawKrulsBarAndBelfry(),
    drawCourtyardEstate(SPOT["simtal-estate"], 42, 26, { roofTint: PAL.stone, hatch: "horizontal" }),
    drawFinnestHouse(SPOT["finnest-house"]),
    drawCourtyardEstate(SPOT["vidikas-estate"], 38, 26, { roofTint: PAL.stone, hatch: "diagonal" }),
    drawCourtyardEstate(SPOT["darle-estate"], 28, 20, { roofTint: PAL.stoneLight }),
    drawCourtyardEstate(SPOT["orr-estate"], 26, 18, { roofTint: PAL.stoneLight }),
    drawCourtyardEstate(SPOT["lim-estate"], 26, 18, { roofTint: PAL.stoneLight }),
    drawCourtyardEstate(SPOT["estate-near-hinters-tower"], 28, 20, { roofTint: PAL.stone, hatch: "cross" }),
    plateShape(ring(SPOT["white-golds-round"][0], SPOT["white-golds-round"][1], 14, 12, 14), PAL.courtyard, { weight: 0.7 }),
    drawRoundTower(SPOT["hinters-tower"], 11, true),
  );

  // 5. Daru, Lakefront & Gadrobi Landmarks (Duelling School & High Market tucked cleanly OFF avenue centerlines!)
  parts.push(
    drawCourtyardEstate(SPOT["phoenix-inn"], 32, 22, { roofTint: PAL.foundryRoof, hatch: "diagonal" }),
    drawCourtyardEstate([664, 476], 28, 18, { roofTint: PAL.stone, hatch: "diagonal" }),
    plateShape(box(572, 658, 28, 22), PAL.stoneLight, { hatch: "cross", weight: 0.7 }),
    drawTemple(SPOT["darujhistan-temple-of-shadow"], PAL.shadowRoof, 28, 18),
    drawTemple(SPOT["darujhistan-temple-of-burn"], PAL.templeRoof, 24, 16),
    drawCourtyardEstate(SPOT["warden-barracks"], 26, 18, { roofTint: PAL.tierWall, hatch: "cross" }),
    plateShape(box(SPOT["gaol-holding-antsy"][0] - 10, SPOT["gaol-holding-antsy"][1] - 7, 20, 14), PAL.azathStone, { hatch: "cross" }),
    plateShape(box(SPOT["quips-bar"][0] - 10, SPOT["quips-bar"][1] - 6, 20, 12), PAL.stone),
    plateShape(box(SPOT["barathols-smithy-2"][0] - 10, SPOT["barathols-smithy-2"][1] - 7, 20, 14), PAL.foundryRoof),
    plateShape(box(SPOT["barathols-row-house"][0] - 9, SPOT["barathols-row-house"][1] - 6, 18, 12), PAL.stoneLight),
    drawRoundTower(SPOT["gas-caverns"], 10, false),
  );

  // 6. Immediate Environs Landmarks (Gadrobi Hills rendered purely via layered engraved `land.hills` ridges!)
  parts.push(
    drawCourtyardEstate(SPOT["eldra-iron-mongers-2"], 32, 22, { roofTint: PAL.foundryRoof, hatch: "brick" }),
    drawBarrow(RAKE_BARROW_AT, 19, 14),
    drawBarrow(SPOT["jaghut-barrow"], 18, 13),
    drawFourTorchCrossroads(FOUR_TORCH_AT),
  );

  // 7. Reference-Only Cartographic Furniture
  parts.push(buildFurniture());

  return tidy(group(...parts));
}

// ── 9. Strict Wall-Safe, Gate-Respecting Road Router + Invariant Audit ───────
const WALL_SEGS = [];
for (const pts of [OUTER_WALL_CORNERS, SECOND_TIER_WALL, THIRD_TIER_WALL, GADROBI_WALL_FULL]) {
  for (let i = 0; i < pts.length - 1; i++) WALL_SEGS.push([pts[i], pts[i + 1]]);
}
const ALL_GATES = [
  SPOT["two-ox-gate"], SPOT["marsh-gate"], SPOT["cutter-gate"],
  RAVEN_GATE, FOSS_GATE, SPOT["gate-by-worrytown"], URS_GATE,
  NORTH_ESTATES_GATE, SPOT["estates-gate"], CLOVE_GATE, SPOT["sickle-gate"], OSSERCS_GATE,
  TIER2_WEST_GATE, TIER2_MID_GATE, TIER2_EAST_GATE, LAKEFRONT_QUAY_GATE, GADROBI_WALL_GATE,
];

function crossesIntactWall(a, b) {
  for (const [w1, w2] of WALL_SEGS) {
    const hit = segIntersection(a, b, w1, w2);
    if (hit && !ALL_GATES.some((g) => dist(hit, g) < 16)) return true;
  }
  return false;
}

// Mathematical invariant verifier: zero gateless wall crossings, zero unbridged Maiten crossings!
function verifyRoadGeometry(land) {
  land.roads.forEach((r, ri) => {
    for (let i = 1; i < r.points.length; i++) {
      const a = r.points[i - 1], b = r.points[i];
      for (const [w1, w2] of WALL_SEGS) {
        const hit = segIntersection(a, b, w1, w2);
        if (hit && !ALL_GATES.some((g) => dist(hit, g) < 16)) {
          throw new Error(`${SHEET_ID}: road ${ri} crosses intact wall at ${hit.map(round).join(",")}`);
        }
      }
      for (let j = 1; j < MAITEN_CENTER.length; j++) {
        const hit = segIntersection(a, b, MAITEN_CENTER[j - 1], MAITEN_CENTER[j]);
        if (hit && dist(hit, SPOT["maiten-river"]) > 16) {
          throw new Error(`${SHEET_ID}: road ${ri} crosses Maiten River without bridge at ${hit.map(round).join(",")}`);
        }
      }
    }
  });
}

function densify(pts, maxStep = 28) {
  if (pts.length < 2) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], d = dist(a, b);
    const n = Math.max(1, Math.ceil(d / maxStep));
    for (let k = 1; k <= n; k++) out.push(lerp(a, b, k / n).map(round));
  }
  return out;
}

function buildRouter(land) {
  const nodes = [];
  const links = [];
  const addLink = (a, b, w) => {
    links[a].push([b, w]);
    links[b].push([a, w]);
  };
  land.roads.forEach((r, lineId) => {
    const pts = r.points;
    pts.forEach((q, i) => {
      const steps = i ? Math.max(1, Math.ceil(dist(pts[i - 1], q) / 12)) : 1;
      for (let k = 0; k < steps; k++) {
        const at = i ? lerp(pts[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, lineId });
        links.push([]);
        if (i || k) addLink(nodes.length - 2, nodes.length - 1, dist(nodes[nodes.length - 2].at, at));
      }
    });
  });
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineId === nodes[j].lineId) continue;
      const d = dist(nodes[i].at, nodes[j].at);
      if (d < 14 && !crossesIntactWall(nodes[i].at, nodes[j].at)) addLink(i, j, d);
    }
  }
  const nearest = (p) => {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD && !crossesIntactWall(p, nodes[i].at)) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };
  const polyLen = (pts) => pts.reduce((s, p, i) => s + (i ? dist(pts[i - 1], p) : 0), 0);

  function walk(a, b) {
    // Check if one continuous drawn road joins both endpoints directly
    for (const r of land.roads) {
      const pts = r.points;
      if (distToLine(a, pts) > 9.5 || distToLine(b, pts) > 9.5) continue;
      let ia = 0, ib = 0, da = Infinity, db = Infinity;
      pts.forEach((p, idx) => {
        const d1 = dist(p, a), d2 = dist(p, b);
        if (d1 < da) { da = d1; ia = idx; }
        if (d2 < db) { db = d2; ib = idx; }
      });
      const slice = ia <= ib ? pts.slice(ia, ib + 1) : pts.slice(ib, ia + 1).reverse();
      if (slice.length >= 2 && polyLen(slice) <= 1.72 * dist(a, b)) {
        const tight = densify(M.simplify(slice, 1.3), 26).filter((p) => dist(p, a) > 8 && dist(p, b) > 8);
        return (tight.length ? tight : [lerp(a, b, 0.5)]).map((p) => p.map(round));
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
      return [[round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)]];
    }
    const raw = [];
    for (let i = goal; i >= 0; i = back[i]) raw.unshift(nodes[i].at);
    const tight = densify(M.simplify(raw, 1.4), 28).filter((p) => dist(p, a) > 8 && dist(p, b) > 8);
    return (tight.length ? tight : [lerp(a, b, 0.5)]).map((p) => p.map(round));
  }

  // Multi-stop street-hugging polyline for overlays (tight 0.8u tolerance so lines NEVER cut across blocks!)
  function chain(pts) {
    const out = [pts[0].map(round)];
    for (let i = 1; i < pts.length; i++) {
      const via = walk(pts[i - 1], pts[i]);
      for (const p of via) {
        if (dist(out.at(-1), p) > 3) out.push(p);
      }
      if (dist(out.at(-1), pts[i]) > 3) out.push(pts[i].map(round));
    }
    return M.simplify(out, 0.8).map((p) => p.map(round));
  }

  function waterWay(a, b) {
    const midY = Math.min(168, Math.min(a[1], b[1]) - 18);
    return [[round((a[0] + b[0]) / 2), round(midY)]];
  }

  return { walk, chain, waterWay };
}

// ── 10. Three Canonical Toggleable Overlays (defaultOn: false) ───────────────
function buildOverlays(say, router, land) {
  // Slice the ENTIRE smooth grand northern Lakefront arch directly from land.roads[4]
  // (Estates Gate -> northern arch -> Lakefront) so Rake's walk hugs the drawn street pixel-for-pixel with ZERO 90° turns!
  const lakefrontArch = (() => {
    const pts = land.roads[4].points;
    let i0 = 0, i1 = 0, d0 = Infinity, d1 = Infinity;
    pts.forEach((p, idx) => {
      const a = dist(p, SPOT["estates-gate"]);
      const b = dist(p, SPOT.lakefront);
      if (a < d0) { d0 = a; i0 = idx; }
      if (b < d1) { d1 = b; i1 = idx; }
    });
    const slice = i0 <= i1 ? pts.slice(i0, i1 + 1) : pts.slice(i1, i0 + 1).reverse();
    return slice.map((p) => p.map(round));
  })();

  return [
    {
      id: "blue-fire-gas-mains",
      label: curly(say("ov-gas-label")),
      note: curly(say("ov-gas-note")),
      defaultOn: false,
      kind: "current",
      color: "#144d66",
      polygons: [
        // Organic ward boundaries tracing the ACTUAL city walls, shoreline, tier walls & Gadrobi-Daru scarp!
        {
          points: [
            [248, 240], [352, 224], [468, 234], [468, 346], [468, 434],
            [430, 474], [426, 548], [460, 594], [474, 646], [486, 674],
            [480, 768], [364, 768], [272, 758], [252, 646], [244, 504], [242, 368],
          ],
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
        },
        {
          points: [
            [482, 224], [576, 208], [636, 202], [728, 210], [826, 218],
            [818, 292], [806, 368], [804, 416], [730, 414], [608, 418],
            [516, 422], [480, 426], [480, 346],
          ],
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
        },
        {
          points: [
            [480, 440], [562, 432], [668, 428], [804, 430], [804, 574],
            [808, 666], [806, 766], [724, 770], [608, 774], [492, 772],
            [500, 674], [488, 644], [474, 592], [440, 548], [444, 476],
          ],
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
        },
        {
          points: [
            [842, 218], [970, 212], [1038, 268], [1078, 364], [1096, 476],
            [1092, 592], [1074, 690], [972, 744], [822, 762], [822, 666],
            [818, 574], [818, 424], [826, 300],
          ],
          opacity: 0.09,
          hatch: "dots",
          smooth: true,
        },
      ],
      lines: [
        {
          points: router.chain([SPOT["gas-caverns"], SPOT["torvalds-home"], SPOT["daru-high-market"], SPOT["phoenix-inn"], SPOT.lakefront, SPOT["darujhistans-harbour"]]),
          width: 2.3,
          smooth: false,
        },
        {
          points: router.chain([SPOT["gas-caverns"], SPOT["cobbled-street-of-the-white-hounds"], SPOT["vidikas-estate"], SPOT["simtal-estate"], SPOT["baruks-estate"]]),
          width: 2.0,
          smooth: false,
        },
        {
          points: router.chain([SPOT["phoenix-inn"], SPOT["darujhistan-temple-of-shadow"], SPOT["barathols-smithy-2"], SPOT["gadrobi-district"], SPOT.harbor]),
          width: 1.9,
          dash: [7, 3],
          smooth: false,
        },
      ],
      markers: [
        { at: SPOT["gas-caverns"], r: 7, kind: "ring" },
        { at: [744, 756], r: 2.0, kind: "ring", label: curly(say("ov-gas-cavern")) },
        { at: [346, 654], r: 2.2, kind: "ring", label: curly(say("ov-gas-ward-gadrobi")) },
        { at: [678, 254], r: 2.2, kind: "ring", label: curly(say("ov-gas-ward-lakefront")) },
        { at: [728, 534], r: 2.2, kind: "ring", label: curly(say("ov-gas-ward-daru")) },
        { at: [900, 496], r: 2.2, kind: "ring", label: curly(say("ov-gas-ward-estates")) },
        { at: [548, 616], r: 2.2, kind: "ring", label: curly(say("ov-gas-trunk")) },
        { at: SPOT["barathols-smithy-2"], r: 4.5, kind: "beacon" },
        { at: SPOT["phoenix-inn"], r: 4.5, kind: "beacon" },
        { at: SPOT["majesty-hill"], r: 5, kind: "beacon" },
      ],
    },
    {
      id: "tyrant-hounds-convergence",
      label: curly(say("ov-conv-label")),
      note: curly(say("ov-conv-note")),
      defaultOn: false,
      kind: "fault",
      color: "#7c1d18",
      polygons: [
        {
          points: ring(SPOT["finnest-house"][0] - 18, SPOT["finnest-house"][1] - 4, 68, 46, 14),
          opacity: 0.14,
          hatch: "cross",
          smooth: true,
        },
        {
          points: ring(SPOT["majesty-hill"][0], SPOT["majesty-hill"][1], 76, 48, 14),
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
          label: curly(say("ov-conv-orb")),
        },
        // Actual Daru District duel convergence zone centered around Cobbled street of the duel!
        {
          points: ring(738, 616, 48, 28, 14),
          opacity: 0.15,
          hatch: "cross",
          smooth: true,
        },
      ],
      lines: [
        // Raest's march: strictly along Worrytown Highway -> Worry Gate -> K'rul's Bar -> Eastern Avenue -> Finnest Garden Drive!
        {
          points: router.chain([SPOT["jaghut-barrow"], SPOT.worrytown]),
          width: 2.3,
          dash: [9, 3, 2, 3],
          smooth: false,
          label: curly(say("ov-conv-barrow")),
        },
        {
          points: router.chain([SPOT.worrytown, SPOT["gate-by-worrytown"], SPOT["kruls-bar"], SPOT["orr-estate"], [1058, 608], SPOT["finnest-house"]]),
          width: 2.2,
          dash: [9, 3, 2, 3],
          smooth: false,
        },
        // Rake's final walk: Worry Gate -> K'rul's Bar -> Western Spine -> Estates Gate -> ENTIRE smooth northern Lakefront arch -> Lakefront -> Mallet's -> Phoenix Inn -> Duelling School -> Cobbled street of the duel!
        // ZERO 90° Lakefront turns, ZERO figure-8 self-crossing, 100% pixel-exact on drawn avenues & gates!
        {
          points: router.chain([
            SPOT["gate-by-worrytown"], SPOT["kruls-bar"], [846, 488], [846, 368], SPOT["estates-gate"],
          ]),
          width: 2.1,
          smooth: false,
        },
        {
          points: lakefrontArch,
          width: 2.1,
          smooth: false,
        },
        {
          points: router.chain([
            SPOT.lakefront, TIER2_MID_GATE, SPOT["mallets-tenement"],
            SPOT["phoenix-inn"], SPOT["duelling-school"], SPOT["cobbled-street-of-the-white-hounds"],
          ]),
          width: 2.1,
          smooth: false,
        },
      ],
      markers: [
        { at: SPOT["jaghut-barrow"], r: 6.5, kind: "diamond" },
        { at: SPOT["finnest-house"], r: 6.5, kind: "star" },
        { at: [996, 646], r: 2.0, kind: "ring", label: curly(say("ov-conv-finnest")) },
        { at: [664, 286], r: 2.0, kind: "ring", label: curly(say("ov-conv-walk")) },
        { at: SPOT["cobbled-street-of-the-white-hounds"], r: 7, kind: "diamond" },
        { at: [726, 664], r: 2.0, kind: "ring", label: curly(say("ov-conv-duel")) },
        { at: SPOT["majesty-hill"], r: 6.5, kind: "ring" },
      ],
    },
    {
      id: "seguleh-baruk-quarters",
      label: curly(say("ov-seg-label")),
      note: curly(say("ov-seg-note")),
      defaultOn: false,
      kind: "zone",
      color: "#3b2a66",
      polygons: [
        {
          points: ring(SPOT["baruks-estate"][0] + 12, SPOT["baruks-estate"][1] + 2, 58, 36, 12),
          opacity: 0.14,
          hatch: "horiz",
          smooth: true,
        },
        {
          points: ring(SPOT["majesty-hill"][0], SPOT["majesty-hill"][1], 56, 34, 12),
          opacity: 0.14,
          hatch: "vert",
          smooth: true,
        },
        {
          points: ring(SPOT["estate-near-hinters-tower"][0] - 8, SPOT["estate-near-hinters-tower"][1] + 14, 42, 28, 12),
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        // Seguleh entry & royal ascent: Worry Gate -> K'rul's Bar -> Clove-K'rul Avenue -> Western Spine -> Despot's Barbican -> Majesty Hill!
        // ZERO solid oval-wall crossings, ZERO un-streeted 90° detours!
        {
          points: router.chain([
            SPOT["gate-by-worrytown"], SPOT["kruls-bar"], [846, 488], [846, 368],
            SPOT["despots-barbican"], SPOT["majesty-hill"], SPOT["seguleh-quarters"],
          ]),
          width: 2.0,
          dash: [6, 3],
          smooth: false,
        },
        // Cabal & Bronze garden circuit: Baruk's tower -> Western Spine -> Clove-K'rul Avenue -> K'rul's Bar -> Eastern Avenue OUTSIDE Finnest park -> Bronze garden!
        {
          points: router.chain([
            SPOT["baruks-tower"], SPOT["baruks-estate"], [846, 368], [846, 488],
            SPOT["kruls-bar"], SPOT["orr-estate"], [1058, 588], SPOT["estate-near-hinters-tower"],
          ]),
          width: 1.7,
          dash: [4, 3],
          smooth: false,
        },
      ],
      markers: [
        { at: SPOT["baruks-tower"], r: 5.5, kind: "square" },
        { at: [948, 254], r: 2.0, kind: "ring", label: curly(say("ov-seg-cabal")) },
        { at: [956, 380], r: 2.0, kind: "ring", label: curly(say("ov-seg-hall")) },
        { at: [878, 514], r: 2.0, kind: "ring", label: curly(say("ov-seg-march")) },
        { at: [1030, 692], r: 2.0, kind: "ring", label: curly(say("ov-seg-garden")) },
        { at: SPOT["seguleh-quarters"], r: 5.5, kind: "square" },
        { at: SPOT["estate-near-hinters-tower"], r: 5.5, kind: "ring" },
        { at: SPOT["kruls-bar"], r: 5, kind: "square" },
      ],
    },
  ];
}

// ── 11. Canonical Route Extraction & Character Groups Across 3 Books ─────────
const ROUTE_TINT = {
  crokus: "#8c1d18",
  kruppe: "#9a5d14",
  "rallick-nom": "#3d4c68",
  murillio: "#8a366b",
  "ganoes-paran": "#245c73",
  sorry: "#5e365c",
  kalam: "#4a4337",
  "quick-ben": "#4f3a78",
  whiskeyjack: "#6b231e",
  "anomander-rake": "#2b2d3b",
  baruk: "#1e6e68",
  derudan: "#3a6e5c",
  mammot: "#66583e",
  "circle-breaker": "#3b5978",
  lorn: "#7a2c3a",
  coll: "#8c5930",
  "turban-orr": "#754c24",
  vorcan: "#4a2a4d",
  raest: "#5c6e3d",
  antsy: "#8f3224",
  picker: "#265d75",
  blend: "#4a5e44",
  "torvald-nom": "#a66418",
  barathol: "#734224",
  scillara: "#9c4764",
  chillbais: "#4c5c6b",
  challice: "#a8526e",
  "iskaral-pust": "#6b5a2e",
  "sordiko-qualm": "#4a3e63",
  "dassem-ultor": "#2d4c70",
  "karsa-orlong": "#7d2c1f",
  "samar-dev": "#2d6e5c",
  mappo: "#63523a",
  gruntle: "#8a4b24",
  "lord-of-death": "#3d4a54",
  spindle: "#8c241e",
  duiker: "#524c38",
  jan: "#2d5c78",
  "palla-2": "#486e56",
  seguleh: "#3b4c63",
  legate: "#7a3b4c",
  ebbin: "#6e4e2a",
  taya: "#6b365e",
  aman: "#5c3d32",
  kiska: "#2e6b6b",
  "fisher-kel-tath": "#5a426e",
  "grp-phoenix": "#9c3224",
  "grp-bridgeburners": "#225c6e",
  "grp-cabal": "#1e665c",
  "grp-seguleh": "#473b6e",
};

const BOOK_CONFIG = [
  {
    work_id: "gardens-of-the-moon",
    file: "book-01.json",
    limitsKey: "limits-gotm",
    routes: [
      { id: "gardens-of-the-moon/crokus", major: true },
      { id: "gardens-of-the-moon/kruppe", major: true },
      { id: "gardens-of-the-moon/rallick-nom", major: true },
      { id: "gardens-of-the-moon/murillio" },
      { id: "gardens-of-the-moon/ganoes-paran", major: true },
      { id: "gardens-of-the-moon/sorry" },
      { id: "gardens-of-the-moon/kalam" },
      { id: "gardens-of-the-moon/quick-ben" },
      { id: "gardens-of-the-moon/whiskeyjack" },
      { id: "gardens-of-the-moon/anomander-rake", major: true },
      { id: "gardens-of-the-moon/baruk", major: true },
      { id: "gardens-of-the-moon/derudan" },
      { id: "gardens-of-the-moon/mammot" },
      { id: "gardens-of-the-moon/circle-breaker" },
      { id: "gardens-of-the-moon/lorn" },
      { id: "gardens-of-the-moon/coll" },
      { id: "gardens-of-the-moon/turban-orr" },
      { id: "gardens-of-the-moon/vorcan" },
      { id: "gardens-of-the-moon/raest" },
    ],
    groups: [
      {
        key: "grp-phoenix",
        labelKey: "grp-phoenix-label",
        noteKey: "grp-phoenix-gotm",
        entity_id: "phoenix-inn-regulars",
        memberKeys: ["crokus", "kruppe", "murillio", "coll", "rallick-nom"],
        stops: ["phoenix-inn", "mallets-tenement", "daru-district", "simtal-estate", "baruks-estate"],
      },
      {
        key: "grp-bridgeburners",
        labelKey: "grp-bridgeburners-label",
        noteKey: "grp-bridgeburners-gotm",
        entity_id: "bridgeburners",
        memberKeys: ["ganoes-paran", "whiskeyjack", "kalam", "quick-ben", "sorry"],
        stops: ["harbor", "lakefront", "quips-bar", "phoenix-inn", "simtal-estate"],
      },
      {
        key: "grp-cabal",
        labelKey: "grp-cabal-label",
        noteKey: "grp-cabal-gotm",
        entity_id: "torrud-cabal",
        memberKeys: ["baruk", "derudan", "mammot"],
        stops: ["baruks-estate", "jaghut-barrow", "baruks-estate", "simtal-estate"],
      },
    ],
  },
  {
    work_id: "toll-the-hounds",
    file: "book-02.json",
    limitsKey: "limits-tth",
    routes: [
      { id: "toll-the-hounds/crokus", major: true },
      { id: "toll-the-hounds/antsy", major: true },
      { id: "toll-the-hounds/picker", major: true },
      { id: "toll-the-hounds/blend" },
      { id: "toll-the-hounds/torvald-nom", major: true },
      { id: "toll-the-hounds/barathol" },
      { id: "toll-the-hounds/scillara" },
      { id: "toll-the-hounds/kruppe", major: true },
      { id: "toll-the-hounds/rallick-nom" },
      { id: "toll-the-hounds/murillio" },
      { id: "toll-the-hounds/baruk" },
      { id: "toll-the-hounds/chillbais" },
      { id: "toll-the-hounds/challice" },
      { id: "toll-the-hounds/iskaral-pust" },
      { id: "toll-the-hounds/sordiko-qualm" },
      { id: "toll-the-hounds/anomander-rake", major: true },
      { id: "toll-the-hounds/dassem-ultor", major: true },
      { id: "toll-the-hounds/karsa-orlong" },
      { id: "toll-the-hounds/samar-dev" },
      { id: "toll-the-hounds/mappo" },
      { id: "toll-the-hounds/gruntle" },
      { id: "toll-the-hounds/lord-of-death" },
    ],
    groups: [
      {
        key: "grp-phoenix",
        labelKey: "grp-phoenix-label",
        noteKey: "grp-phoenix-tth",
        entity_id: "phoenix-inn-regulars",
        memberKeys: ["crokus", "kruppe", "murillio", "rallick-nom"],
        stops: ["finnest-house", "phoenix-inn", "duelling-school", "baruks-estate", "cobbled-street-of-the-white-hounds"],
      },
      {
        key: "grp-bridgeburners",
        labelKey: "grp-bridgeburners-label",
        noteKey: "grp-bridgeburners-tth",
        entity_id: "bridgeburners",
        memberKeys: ["antsy", "picker", "blend", "barathol"],
        stops: ["kruls-bar", "simtal-estate", "finnest-house", "warden-barracks", "gaol-holding-antsy", "cobbled-street-of-the-white-hounds"],
      },
      {
        key: "grp-cabal",
        labelKey: "grp-cabal-label",
        noteKey: "grp-cabal-tth",
        entity_id: "torrud-cabal",
        memberKeys: ["baruk", "chillbais"],
        stops: ["baruks-estate", "finnest-house", "hinters-tower", "darujhistan-temple-of-shadow", "gate-by-worrytown"],
      },
    ],
  },
  {
    work_id: "orb-sceptre-throne",
    file: "book-03.json",
    limitsKey: "limits-ost",
    routes: [
      { id: "orb-sceptre-throne/spindle", major: true },
      { id: "orb-sceptre-throne/rallick-nom", major: true },
      { id: "orb-sceptre-throne/picker", major: true },
      { id: "orb-sceptre-throne/blend" },
      { id: "orb-sceptre-throne/torvald-nom", major: true },
      { id: "orb-sceptre-throne/barathol" },
      { id: "orb-sceptre-throne/duiker" },
      { id: "orb-sceptre-throne/coll" },
      { id: "orb-sceptre-throne/baruk", major: true },
      { id: "orb-sceptre-throne/chillbais" },
      { id: "orb-sceptre-throne/kruppe" },
      { id: "orb-sceptre-throne/antsy" },
      { id: "orb-sceptre-throne/jan", major: true },
      { id: "orb-sceptre-throne/palla-2" },
      { id: "orb-sceptre-throne/seguleh" },
      { id: "orb-sceptre-throne/dassem-ultor", major: true },
      { id: "orb-sceptre-throne/legate" },
      { id: "orb-sceptre-throne/ebbin" },
      { id: "orb-sceptre-throne/taya" },
      { id: "orb-sceptre-throne/aman" },
      { id: "orb-sceptre-throne/kiska" },
      { id: "orb-sceptre-throne/fisher-kel-tath" },
    ],
    groups: [
      {
        key: "grp-phoenix",
        labelKey: "grp-phoenix-label",
        noteKey: "grp-phoenix-ost",
        entity_id: "phoenix-inn-regulars",
        memberKeys: ["rallick-nom", "kruppe", "coll", "torvald-nom"],
        stops: ["phoenix-inn", "baruks-estate", "simtal-estate", "majesty-hall", "great-hall-of-darujhistan"],
      },
      {
        key: "grp-bridgeburners",
        labelKey: "grp-bridgeburners-label",
        noteKey: "grp-bridgeburners-ost",
        entity_id: "bridgeburners",
        memberKeys: ["spindle", "picker", "blend", "duiker", "antsy"],
        stops: ["kruls-bar", "lakefront", "baruks-estate", "baruks-tower", "majesty-hill", "kruls-bar"],
      },
      {
        key: "grp-cabal",
        labelKey: "grp-cabal-label",
        noteKey: "grp-cabal-ost",
        entity_id: "torrud-cabal",
        memberKeys: ["baruk", "chillbais"],
        stops: ["baruks-estate", "baruks-tower", "hinters-tower", "majesty-hall", "great-hall-of-darujhistan"],
      },
      {
        key: "grp-seguleh",
        labelKey: "grp-seguleh-label",
        noteKey: "grp-seguleh-ost",
        entity_id: "seguleh",
        memberKeys: ["jan", "palla-2", "seguleh", "dassem-ultor"],
        stops: ["way-of-justice", "majesty-hall", "great-hall-of-darujhistan", "seguleh-quarters", "majesty-hill"],
      },
    ],
  },
];

const ADJACENT_TO_VENUE = {
  "street-outside-kruls-bar": "kruls-bar",
  "back-alley-of-kruls-bar": "kruls-bar",
  "rear-alley-at-kruls": "kruls-bar",
  "street-outside-the-phoenix-inn": "phoenix-inn",
  "phoenix-inn-back-alley": "phoenix-inn",
  "alley-by-the-phoenix-inn": "phoenix-inn",
  "street-outside-the-estate": "simtal-estate",
  "street-by-baruks-estate": "baruks-estate",
  "humming-banquet-hall": "simtal-estate",
  "paving-stones-to-finnest-house": "finnest-house",
  "streets-outside-shadows-temple": "darujhistan-temple-of-shadow",
  "street-near-colls-estate": "simtal-estate",
  "eastern-portal": "gate-by-worrytown",
  "wide-street-2": "gate-by-worrytown",
  "broad-avenue": "gate-by-worrytown",
  "street-where-spite-waits": "estate-near-hinters-tower",
  "alley-behind-the-gaol": "gaol-holding-antsy",
  "streets-of-darujhistan": "darujhistan",
};

function cleanVisitLabel(raw) {
  let text = shortLabel(curly(raw), 7);
  if (text === "Harbour of Gadrobi District") text = "Harbour of Gadrobi";
  return text;
}

function buildRouteNote(visits, usedNotes) {
  const first = visits[0]?.note || "";
  const last = visits.at(-1)?.note || "";
  let cand = first;
  if (last && last !== first) {
    const joined = `${first} ${last}`.trim();
    if (joined.split(/\s+/).length <= 44) cand = joined;
  }
  const keyOf = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  if (usedNotes.has(keyOf(cand)) && visits.length > 2) {
    const mid = visits[Math.floor(visits.length / 2)]?.note || "";
    const alt = `${first} ${mid}`.trim();
    if (mid && alt.split(/\s+/).length <= 44 && !usedNotes.has(keyOf(alt))) cand = alt;
  }
  usedNotes.add(keyOf(cand));
  return shortNote(cand, 44);
}

function buildDarujhistanSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const allPlaceIds = Object.keys(SPOT);
  // Keep kruls-belfry as an engraved detail landmark so temple-stairwell hops stay cleanly on kruls-bar (zero knot!)
  const specificSet = new Set(allPlaceIds.filter((id) => id !== "darujhistan" && id !== "kruls-belfry"));
  // Genuine Darujhistan + Lake Azur + environs universe so in-city unnamed alleys/estates NEVER trigger false breaks!
  const inCityUniverse = descendantPlaces(groupData, [
    "darujhistan", "lake-azur", "worrytown", "gadrobi-hills", "maiten",
    "maiten-river", "eldra-iron-mongers-2", "pauper-pits", "cutter-lake-road", "jaghut-barrow",
    "lady-varadas-compound", "barathols-work-tent", "worry-crossroads", "road-to-catlin-bridge",
    "traders-road-2", "barrow-west-of-darujhistan", "broods-tent-by-the-barrow",
    "antsys-hired-oxcart", "ox-cart", "back-corner-where-torvald-listens", "vidikas-carriage",
  ]);
  for (const id of allPlaceIds) inCityUniverse.add(id);

  const placeById = new Map();
  for (const id of allPlaceIds) {
    const rec = groupData.byId.places.get(id);
    if (!rec) throw new Error(`${SHEET_ID}: unknown place id ${id}`);
    placeById.set(id, rec);
  }
  const SHORT_PLACE_CAPTION = {
    "great-hall-of-darujhistan": "lbl-great-hall",
    quayside: "lbl-lowstone-pier",
    "kruls-belfry": "lbl-kruls-belfry",
    "seguleh-quarters": "lbl-seguleh-quarters",
    "estate-near-hinters-tower": "lbl-estate-near-hinters-tower",
  };
  const nameOf = (pid) =>
    SHORT_PLACE_CAPTION[pid] ? curly(say(SHORT_PLACE_CAPTION[pid])) : curly(placeById.get(pid).name);

  const projectPlace = (pid) => {
    if (ADJACENT_TO_VENUE[pid] && SPOT[ADJACENT_TO_VENUE[pid]]) return ADJACENT_TO_VENUE[pid];
    const hit = climbTo(groupData, pid, specificSet);
    if (hit) return hit;
    if (pid === "darujhistan") return "darujhistan";
    return null;
  };

  const visitedIds = new Set();
  const usedVisitIds = new Set();
  const usedRouteNotes = new Set();
  const breakByRouteLeg = new Map();
  const groupRoutesPerBook = [];

  const BOOK_TAG = {
    "gardens-of-the-moon": "gm",
    "toll-the-hounds": "th",
    "orb-sceptre-throne": "ost",
  };

  const books = BOOK_CONFIG.map((cfg, bIdx) => {
    const vol = groupData.byId.volumes.get(cfg.work_id);
    if (!vol) throw new Error(`${SHEET_ID}: unknown volume ${cfg.work_id}`);
    const bSrc = buildSourceIndex(groupData);
    const routes = [];
    const nameByKey = new Map();

    for (const rSpec of cfg.routes) {
      const it = groupData.byId.itineraries.get(rSpec.id);
      if (!it) throw new Error(`${SHEET_ID}: unknown itinerary ${rSpec.id}`);
      const rKey = rSpec.id.split("/")[1];
      const mapped = [];
      let hadOutGap = false;

      for (const v of it.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) {
          // Only trigger an off-city break when the traveller genuinely leaves Darujhistan/environs!
          if (mapped.length && !inCityUniverse.has(v.place_id)) hadOutGap = true;
          continue;
        }
        mapped.push({
          ...v,
          pid,
          place: nameOf(pid),
          afterGap: hadOutGap,
        });
        hadOutGap = false;
      }

      const dedup = [];
      let carriedGap = false;
      for (const v of mapped) {
        if (dedup.length && dedup.at(-1).pid === v.pid) {
          if (v.afterGap) carriedGap = true;
          continue;
        }
        dedup.push(carriedGap ? { ...v, afterGap: true } : v);
        carriedGap = false;
      }
      if (dedup.length < 2 || new Set(dedup.map((v) => v.pid)).size < 2) continue;

      const visits = dedup.map((v) => {
        visitedIds.add(v.pid);
        const baseId = `${BOOK_TAG[cfg.work_id]}-${v.id.replaceAll("_", "-")}`;
        let vid = baseId;
        let k = 2;
        while (usedVisitIds.has(vid)) vid = `${baseId}-${k++}`;
        usedVisitIds.add(vid);
        return {
          id: vid,
          place: v.place,
          label: cleanVisitLabel(v.label || v.place),
          locator: v.locator,
          note: shortNote(curly(v.note), 44),
          refs: bSrc.refs(v.refs),
        };
      });

      const rName = curly(it.name);
      nameByKey.set(rKey, rName);

      for (let i = 1; i < dedup.length; i++) {
        if (dedup[i].afterGap) {
          const prev = dedup[i - 1], cur = dedup[i];
          breakByRouteLeg.set(`${bIdx}|${rName}|${prev.place}->${cur.place}`, curly(say("break-off-city")));
        }
      }

      const routeRefs = [...new Set([...bSrc.refs(it.refs || []), ...visits.flatMap((v) => v.refs)])];
      const entityId = it.traveler_ids.length === 1 ? it.traveler_ids[0] : [...it.traveler_ids];
      routes.push({
        name: rName,
        entity_id: entityId,
        ...(rSpec.major ? { major: true } : {}),
        tint: ROUTE_TINT[rKey] || "#2c5a7a",
        note: buildRouteNote(visits, usedRouteNotes),
        refs: routeRefs,
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const grpRoutes = [];
    for (const grp of cfg.groups) {
      const members = grp.memberKeys.map((k) => nameByKey.get(k)).filter(Boolean);
      if (members.length < 2) continue;
      const stops = grp.stops.map((pid) => {
        visitedIds.add(pid);
        return nameOf(pid);
      });
      const memberRoutes = routes.filter((r) => members.includes(r.name));
      const refs = [...new Set(memberRoutes.flatMap((r) => r.refs))];
      const gNote = curly(say(grp.noteKey));
      usedRouteNotes.add(gNote.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim());
      grpRoutes.push({
        name: curly(say(grp.labelKey)),
        entity_id: grp.entity_id,
        tint: ROUTE_TINT[grp.key] || "#5a4638",
        note: gNote,
        refs: refs.length ? refs : [0],
        stops,
        members,
      });
    }
    groupRoutesPerBook.push(grpRoutes);

    return {
      work_id: cfg.work_id,
      title: vol.title,
      unit: "book",
      limits: curly(say(cfg.limitsKey)),
      sources: bSrc.list,
      routes,
    };
  });

  const settlements = {};
  const details = {};
  const titles = {};
  const within = {};
  const coordByName = new Map();

  // Promote key architectural zoom landmarks to full-size crisp upright `settlements` typography!
  const FULL_SIZE_LANDMARKS = new Set(["kruls-belfry", "gas-caverns", "daru-high-market", "cutter-gate"]);
  for (const pid of allPlaceIds) {
    const at = SPOT[pid];
    const pname = nameOf(pid);
    const isRestTitled = Object.hasOwn(REST_TITLES, pid);
    const suppressDot = isRestTitled || REST_SUPPRESS_DOT.has(pid);
    const isVisited = visitedIds.has(pid) || FULL_SIZE_LANDMARKS.has(pid);
    const det = DETAIL_ZOOM[pid];
    coordByName.set(pname, at);

    if (!isVisited) {
      const [mz, dKind, off] = det || [2.2, "landmark", [10, 6]];
      details[pname] = { at, minZoom: suppressDot ? 16 : mz, kind: dKind, offset: off };
    } else {
      const validKind = new Set([
        "capital", "city", "town", "village", "fortress", "port",
        "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated",
      ]);
      const rawKind = det?.[1] || placeById.get(pid).kind || "landmark";
      const k = suppressDot ? "illustrated" : validKind.has(rawKind) ? rawKind : "landmark";
      settlements[pname] = {
        at,
        offset: det?.[2] || [12, 6],
        minZoom: suppressDot ? 16 : det?.[0] ?? 1.9,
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

  // Geographic water & landform resting titles
  titles[nameOf("lake-azur")] = { at: [724, 82], size: 23, kind: "sea" };
  titles[curly(groupData.byId.places.get("brownrun-bay").name)] = { at: [164, 198], size: 15, kind: "sea" };
  titles[nameOf("maiten-river")] = {
    at: [142, 728],
    size: 15.5,
    kind: "river",
    along: [[134, 832], [142, 764], [154, 692], [164, 628]],
  };
  titles[nameOf("gadrobi-hills")] = { at: [1274, 322], size: 17, kind: "range", angle: -8 };
  titles[curly(say("plain-dwelling"))] = { at: [834, 864], size: 16.5, kind: "plain" };

  // Title Plaque (open NW Lake Azur)
  const [tx, ty, tw] = TITLE_BOX;
  const tm = Math.round(tx + tw / 2);
  titles[curly(say("title-main"))] = { at: [tm, ty + 36], size: 23, kind: "polity" };
  titles[curly(say("title-sub"))] = { at: [tm, ty + 66], size: 15.5, kind: "plain" };
  titles[curly(say("scale-note"))] = { at: [tm, ty + 94], size: 15, kind: "plain" };

  // Reference-Only Honest Survey Key (open NE Lake Azur, 5 rows keying EVERY plate symbol!)
  const [kx, ky, kw] = KEY_BOX;
  const kMid = Math.round(kx + kw / 2);
  titles[curly(say("key-heading"))] = { at: [kMid, ky + 23], size: 15.5, kind: "polity" };
  titles[curly(say("key-wall"))] = { at: [kx + 134, ky + 45], size: 15, kind: "plain" };
  titles[curly(say("key-scarp"))] = { at: [kx + 134, ky + 66], size: 15, kind: "plain" };
  titles[curly(say("key-tower"))] = { at: [kx + 134, ky + 87], size: 15, kind: "plain" };
  titles[curly(say("key-garden"))] = { at: [kx + 134, ky + 109], size: 15, kind: "plain" };
  titles[curly(say("key-est"))] = { at: [kx + 134, ky + 131], size: 15, kind: "plain" };

  const regions = {
    [curly(say("reg-whole"))]: [20, 16, 1360, 928],
    [curly(say("reg-estates"))]: [790, 210, 345, 555],
    [curly(say("reg-daru"))]: [455, 420, 385, 375],
    [curly(say("reg-lakefront"))]: [300, 135, 520, 305],
    [curly(say("reg-gadrobi"))]: [60, 200, 440, 590],
    [curly(say("reg-worrytown"))]: [1030, 220, 350, 560],
  };

  const land = buildLand();
  verifyRoadGeometry(land);
  const scene = buildScene();
  const router = buildRouter(land);
  const overlays = buildOverlays(say, router, land);

  const passages = [];
  const coveredDefault = new Set();
  const coveredNamed = new Set();
  const allRoutesWithBook = [];
  books.forEach((bk, bIdx) => {
    for (const r of bk.routes) allRoutesWithBook.push([bIdx, r]);
    for (const r of groupRoutesPerBook[bIdx]) allRoutesWithBook.push([bIdx, r]);
  });

  const breakMap = new Map();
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

  const LAKE_NAME = nameOf("lake-azur");
  for (const [, r] of allRoutesWithBook) {
    for (let i = 1; i < r.stops.length; i++) {
      const from = r.stops[i - 1], to = r.stops[i];
      if (from === to) continue;
      if (coveredNamed.has(`${r.name}|${from}->${to}`)) continue;
      const fwd = `${from}->${to}`, rev = `${to}->${from}`;
      if (coveredDefault.has(fwd)) continue;
      const isWater = from === LAKE_NAME || to === LAKE_NAME;
      const a = coordByName.get(from), b = coordByName.get(to);
      const via = isWater ? router.waterWay(a, b) : router.walk(a, b);
      passages.push({ from, to, mode: isWater ? "sea" : "land", via });
      coveredDefault.add(fwd);
      coveredDefault.add(rev);
    }
  }

  // Strict programmatic geometric guard:
  // 1) ZERO city block cuts by Crokus Younghand OR ANY overlay line
  // 2) ZERO intact wall crossings (including Majesty Hill's closed oval wall!) by ANY overlay line
  // 3) ZERO transit cuts through Borthen Park or Finnest House park by ANY overlay line
  const OVERLAY_WALL_SEGS = [...WALL_SEGS];
  for (let i = 1; i < MAJESTY_WALL_LOOP.length; i++) {
    OVERLAY_WALL_SEGS.push([MAJESTY_WALL_LOOP[i - 1], MAJESTY_WALL_LOOP[i]]);
  }
  const OVERLAY_GATES = [...ALL_GATES, SPOT["despots-barbican"]];

  const verifySamplesOffBlocks = (pts, smoothMode, tag, strictOverlay = false) => {
    const sampled = smoothMode && pts.length > 2
      ? base.sampleCubics(base.catmullRomCubics(pts, false, 0.5), 3.5).map((s) => [s.x, s.y])
      : densify(pts, 4);
    for (let si = 0; si < sampled.length; si++) {
      const pt = sampled[si];
      for (let bi = 0; bi < land.blocks.length; bi++) {
        if (base.contains(land.blocks[bi].points, pt[0], pt[1])) {
          throw new Error(`${SHEET_ID}: ${tag} cuts city block ${bi} at ${pt.map(round).join(",")}`);
        }
      }
      if (strictOverlay) {
        if (si > 0) {
          const prev = sampled[si - 1];
          for (const [w1, w2] of OVERLAY_WALL_SEGS) {
            const hit = segIntersection(prev, pt, w1, w2);
            if (hit && !OVERLAY_GATES.some((g) => dist(hit, g) < 16)) {
              throw new Error(`${SHEET_ID}: ${tag} pierces solid wall at ${hit.map(round).join(",")}`);
            }
          }
        }
        if (base.contains(PARKS.borthenPark, pt[0], pt[1])) {
          throw new Error(`${SHEET_ID}: ${tag} cuts Borthen Park at ${pt.map(round).join(",")}`);
        }
        // Only allow entering Finnest House grounds on the short eastern garden drive directly to Finnest House!
        if (base.contains(PARKS.simtalAzathGrounds, pt[0], pt[1]) && dist(pts.at(-1), SPOT["finnest-house"]) > 12) {
          throw new Error(`${SHEET_ID}: ${tag} cuts Finnest House park at ${pt.map(round).join(",")}`);
        }
      }
    }
  };
  for (const ov of overlays) {
    (ov.lines || []).forEach((ln, li) => verifySamplesOffBlocks(ln.points, !!ln.smooth, `overlay ${ov.id}[${li}]`, true));
  }
  const gotmCrokus = books[0]?.routes.find((r) => r.name === "Crokus Younghand");
  if (gotmCrokus) {
    for (let i = 1; i < gotmCrokus.stops.length; i++) {
      const a = gotmCrokus.stops[i - 1], b = gotmCrokus.stops[i];
      if (a === b) continue;
      if (coveredNamed.has(`${gotmCrokus.name}|${a}->${b}`)) continue;
      const leg = passages.find((p) => !p.break && ((p.from === a && p.to === b) || (!p.directed && p.from === b && p.to === a)));
      if (!leg?.via) continue;
      const via = leg.from === a ? leg.via : [...leg.via].reverse();
      verifySamplesOffBlocks([coordByName.get(a), ...via, coordByName.get(b)], true, `Crokus leg ${i} (${a}->${b})`);
    }
  }

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "none",
    symbolScale: 0.72,
    note: sheet.note,
    sources: geoSrc.list,
    structures: scene.structures,
    lines: scene.lines,
    overlays,
  };

  const places = { settlements, details, titles, within, regions };
  const cleanBooks = books.map(({ work_id, ...rest }) => rest);

  tagSheet(groupData, SHEET_ID, { geography, places, books: cleanBooks });
  places.ids ||= {};
  for (const pid of allPlaceIds) {
    places.ids[nameOf(pid)] = pid;
  }
  places.ids[curly(groupData.byId.places.get("brownrun-bay").name)] = "brownrun-bay";
  tellNames(groupData, SHEET_ID, places, cleanBooks);

  cleanBooks.forEach((bk, bIdx) => {
    bk.routes.push(...groupRoutesPerBook[bIdx]);
  });

  const bookFiles = BOOK_CONFIG.map((c) => c.file);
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
  const built = buildDarujhistanSpec();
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

module.exports = { generate, buildDarujhistanSpec };
