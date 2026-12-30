#!/usr/bin/env node
// Pure visual cartographic renderer for Tier 2 canonical canal-city survey:
// `malazan-letheras` (Letheras · Canals & Eternal Domicile, standard 3).
// Resting plate renders ONLY the timeless reference urban survey (Lether River,
// interlocking Main/Quillas/Creeper/Narrow/Trench/Drownings canals, bridges,
// Eternal Domicile, Old Palace & Cedance, Azath & Three Jaghut Towers, Imperial Arena,
// Patriotist & Challengers' compounds, The College, Malazan Barracks, Tehol's rooftop
// quarter, Scale House, Tolls Repository, Hivanar & Gerun estates, Letheras Harbour,
// River Vaults, walls & all four outer gates, title plaque, reference survey key,
// and wind compass).
// Two toggleable geography.overlays[] (defaultOn: false) and all 3-volume solo routes
// + character_groups layer dynamically. All facts load strictly from sources/malazan/.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const base = require("../../../atlas/render/base");
const { tidy, weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames } = require("../../kit/source");
const {
  getGroup,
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

const SHEET_ID = "malazan-letheras";

// Monochrome-clean architectural polygon: uses `facet` (auto-converts tint to pure grayscale in Ink!)
// paired with a crisp copperplate outline stroke.
function plateShape(pts, tint, { hatch, stroke = true, weight = 0.8 } = {}) {
  const closed = pts.length > 2 ? [...pts, pts[0]] : pts;
  return group(shape(pts, "facet", tint, hatch), stroke ? line(closed, weight, "wall") : null);
}

// ── 1. Canonical Architectural Palette (high-contrast Ink conversion) ───────
const PAL = {
  wallStone: "#554e44",     // Fortified outer city walls & bastions
  wallMid: "#776d5f",       // Compound walls & intermediate masonry
  roofDark: "#3a332c",      // Imperial dome crowns, gate towers, Azath stone
  jaghutDark: "#434a52",    // Ancient Jaghut towers beside the Azath
  domeMid: "#7c786f",       // Eternal Domicile & College stepped stone domes
  stone: "#b5a388",         // Dressed civic masonry (palaces, arena, barracks)
  stoneLight: "#ded0b4",    // Bridge decks, paved plazas, quays
  courtyard: "#efe5cc",     // Flagged squares & palace courtyards
  azathLawn: "#e6ebd7",     // Bright sunlit hatched parkland (high luminance + hatch contrast vs water in Ink!)
  estateLawn: "#d4dfc2",    // Hivanar Estate walled riverfront garden
  cemeteryMoss: "#d2dabf",  // Old Tarthenal & champions' cemetery turf
  quarterBlock: "#d7c39d",  // Survey Key swatch matching estimated urban blocks
  waterFill: "#82adb8",     // Seamless canal & river surface (distinct darker tone vs Azath park in Ink!)
  waterEdge: "#474139",     // Crisp copperplate shoreline bank
  quayRim: "#e5d9be",       // Stone quay embankment flanking canals & river
};

// Cartographic furniture frames (cleanly clear of NW/NE city wall curtains & corner flourishes!)
const TITLE_BOX = [38, 30, 294, 112];
const KEY_BOX = [1132, 32, 224, 122];
const COMPASS_AT = [1310, 868];

// ── 2. Verified Spatial Coordinates (1400 × 960, North-Up) ──────────────────
// Every visited land stop sits strictly on dry land along the connected street/quay network
// (never inside open water, unroaded palace roofs, or phantom generic city blocks).
const SPOT = {
  // Heart of Letheras — Eternal Domicile, Old Palace & Central Concourse
  "eternal-domicile": [784, 520],        // Royal Colonnade forecourt facing Palace Concourse!
  "throne-room-3": [784, 556],           // Central imperial dome Throne Room (spur from forecourt)
  "fifth-wing": [748, 642],              // Shoreside sinking wing on the river quay
  "domiciles-annexe": [848, 558],        // Detached east palace annexe pavilion facing Narrow Canal
  "burned-public-building": [640, 594],  // Gutted public hall west across Main Canal
  "old-palace": [784, 488],              // Old Palace south forecourt facing Palace Concourse!
  cedance: [746, 446],                   // Circular glowing-tile Cedance inside Old Palace west wing
  "feather-witchs-chamber": [822, 446],  // Cracked-dome Errant shrine on Old Palace east wing

  // Azath Precinct, Three Jaghut Towers & Champions' Cemetery (East of Palaces on River Bank)
  "azath-grounds": [952, 616],
  "azath-3": [966, 596],
  "azath-doorway": [952, 606],
  "three-jaghut-towers": [1002, 628],
  "champions-cemetery": [926, 534],      // Subtle walled memorial yard cleanly NW of Azath grounds & clear of Azath Bridge

  // Interlocking Canals, Bridges & Basins (stops placed strictly on paved quays / bridge decks!)
  "lether-river": [556, 694],
  "main-canal": [666, 326],              // West quay beside Main Canal north of Tehol's House
  "principal-bridge": [686, 506],        // Grand Principal Bridge spanning Main Canal
  "quillas-canal": [512, 566],           // East quay beside Quillas Canal
  "bridge-across-quillas-canal": [506, 434],
  "creeper-canal": [618, 240],           // North quay beside Creeper Canal (in-channel italic water label!)
  "narrow-canal": [892, 416],            // East quay beside Narrow Canal
  "soulan-bridge": [876, 506],           // Soulan Bridge spanning Narrow Canal
  "trench-canal": [1052, 472],           // West quay beside Trench Canal right on the Huldo's -> Trench South avenue!
  "canal-of-the-drownings": [948, 766],  // Low Walk inside the Canal of the Drownings loop
  "bridge-by-the-night-market": [948, 806],
  "settle-lake": [790, 232],             // Mouldy south walkway beside Settle Lake
  "chambers-under-the-river-at-letheras": [560, 654], // North-bank vault descent to sub-river chambers!

  // Tehol's Rooftop Quarter, Markets, Rat Catchers & Financial District
  "tehols-house": [612, 396],
  "crypt-shurq-enters": [556, 428],
  "burl-square": [584, 488],
  "downs-market": [556, 550],
  "cul-street": [526, 514],
  "adventure-alley": [480, 344],
  "scale-house": [956, 368],
  "ruckets-burial-crypt": [918, 326],
  "pursers-district": [924, 412],
  "tolls-repository": [988, 468],
  huldos: [1038, 422],
  "trampled-peacock": [1014, 316],
  "stinking-house": [1058, 360],
  "geruns-estate": [1166, 366],
  "temple-brothel": [1156, 486],
  "ruined-temple": [1164, 574],

  // West Wall, Patriotists, Challengers, Arena, Estates & Fourteenth Army
  "gate-keneb-plans-to-seize": [140, 474],
  "recessed-door": [148, 392],
  "tunnel-4": [142, 636],
  "patriotist-compound": [240, 506],
  "patriotists-headquarters": [264, 520],
  "compound-7": [252, 360],
  arena: [372, 304],
  "imperial-barracks": [244, 232],
  "college-building": [356, 424],
  "malazan-barracks": [234, 610],
  "tavern-where-fiddler-hides": [416, 496],
  "hivanar-estate": [380, 648],          // North bank directly overlooking Main Piers!
  "rautoss-inn": [396, 566],
  "deadsmells-inn": [246, 672],          // Cleanly west of Hivanar Estate near West Harbour Bridge!
  "serens-house": [468, 210],
  "creeper-district": [602, 198],

  // South Bank — Letheras Harbour, Piers, Shanties, Cemetery & Outer Gates
  "letheras-harbour": [474, 774],
  "main-piers": [420, 756],
  "old-tarthenal-cemetery": [228, 804],
  "east-side-shanties": [1160, 760],
  "north-gate-4": [618, 120],
  "main-gate-of-letheras": [762, 892],
  "fishers-gate": [1198, 834],
};

// Monument drawing centers (where architectural center sits adjacent to forecourt stop)
const DRAW_CENTER = {
  "eternal-domicile": [784, 556],
  "old-palace": [784, 446],
  "settle-lake": [790, 202],
  "river-vault-chamber": [560, 690],
};

// ── 3. Plane Geometry & Organic Quarter Subdivision Helpers ─────────────────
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
function polyCrossesLine(poly, linePts, minGap = 4.4) {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (distToLine(a, linePts) < minGap) return true;
    if (distToLine(lerp(a, b, 0.5), linePts) < minGap) return true;
    for (let j = 0; j < linePts.length - 1; j++) {
      if (segCross(a, b, linePts[j], linePts[j + 1])) return true;
    }
  }
  if (distToLine(centroid(poly), linePts) < minGap + 2) return true;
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
  return cur.length >= 3 && Math.abs(signed(cur)) > 16 ? cur : null;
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

function subdivideQuarter(outline, { goal = 1000, gap = 3.0, bend = 0.6, seed = 7, skip = 0, hatch = "diagonal", kind = "district" } = {}) {
  const rnd = dice(seed);
  const out = [];
  function split(poly, depth) {
    const area = Math.abs(signed(poly));
    const f = orientedFrame(poly);
    if (!f || area < 90 || f.short < 9) return;
    if (area < goal * rnd(0.74, 1.42) || f.long < 22 || depth > 7) {
      if (skip > 0 && rnd() < skip) return;
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 68) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
      return;
    }
    const shift = f.long * rnd(-0.15, 0.15);
    const ang = rad(rnd(-14, 14) * bend);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const n = [f.u[0] * ca - f.u[1] * sa, f.u[0] * sa + f.u[1] * ca];
    const origin = [f.c[0] + f.u[0] * shift, f.c[1] + f.u[1] * shift];
    const left = clipHalfPlane(poly, [origin[0] - n[0] * (gap * 0.35), origin[1] - n[1] * (gap * 0.35)], [-n[0], -n[1]]);
    const right = clipHalfPlane(poly, [origin[0] + n[0] * (gap * 0.35), origin[1] + n[1] * (gap * 0.35)], n);
    if (left.length >= 3 && right.length >= 3 && Math.abs(signed(left)) > 82 && Math.abs(signed(right)) > 82) {
      split(left, depth + 1);
      split(right, depth + 1);
    } else {
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 68) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
    }
  }
  split(facing(outline), 0);
  return out;
}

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
  return { left, right, poly: [...left, ...[...right].reverse()] };
}

// ── 4. Coherent Interlocking Waterways (ZERO blunt canal stubs!) & Walls ────
const RIVER_CENTER = smooth(
  [
    [1416, 650], [1276, 660], [1114, 672], [978, 684], [876, 680],
    [784, 678], [686, 680], [612, 686], [492, 700], [376, 712],
    [312, 718], [220, 726], [136, 730], [-16, 742],
  ],
  18,
);
const RIVER_RIB = variableRibbon(RIVER_CENTER, (t) => 46 + t * 20);
const RIVER_POLY = RIVER_RIB.poly;

// Continuous mitered outer canal loop (Quillas -> Creeper -> Trench) + interior canals (ZERO notched elbows or blunt stubs!)
const OUTER_CANAL_CENTER = [
  ...smooth([[492, 700], [494, 608], [496, 550], [506, 434], [524, 336], [542, 272]], 12),
  [546, 258],
  ...smooth([[560, 258], [618, 258], [688, 258], [788, 266], [874, 274], [984, 282], [1078, 292]], 14),
  [1092, 294],
  ...smooth([[1091, 308], [1088, 376], [1080, 496], [1066, 582], [1042, 680]], 12),
];
const OUTER_CANAL_WIDTH = (t) => (t < 0.28 ? 17 : t < 0.72 ? 14 : 12.5);

const CANALS = [
  {
    id: "main-canal",
    width: 20,
    center: smooth([[686, 680], [686, 602], [686, 506], [688, 366], [688, 258], [692, 200], [696, 120], [702, -16]], 14),
  },
  {
    id: "outer-canal-ring",
    widthFn: OUTER_CANAL_WIDTH,
    width: 14,
    center: OUTER_CANAL_CENTER,
  },
  {
    id: "narrow-canal",
    width: 13,
    center: smooth([[876, 680], [876, 594], [876, 506], [876, 368], [874, 274]], 12),
  },
  {
    id: "canal-of-the-drownings",
    width: 15,
    center: smooth([[822, 682], [842, 756], [892, 796], [948, 806], [1014, 794], [1052, 758], [1074, 678]], 12),
  },
];
const CANAL_POLYS = CANALS.map((c) => ({
  ...c,
  poly: c.widthFn ? variableRibbon(c.center, c.widthFn).poly : ribbon(c.center, c.width),
}));

const SETTLE_LAKE_POLY = smooth(
  [
    [762, 194], [774, 184], [802, 184], [818, 194],
    [820, 210], [804, 220], [774, 218], [758, 208],
  ],
  6,
  true,
);

// Canonical registry of EVERY drawn bridge (used BOTH for rendering AND for bridge-clamped street routing & water validation!)
const BRIDGES = [
  // Main Canal bridges
  { id: "principal-bridge", at: [686, 506], angle: 0, len: 36, width: 13, grand: true },
  { id: "third-height-bridge", at: [688, 366], angle: 0, len: 32, width: 9.5 },
  { id: "lower-main-bridge", at: [686, 602], angle: 0, len: 32, width: 9.5 },
  { id: "north-main-bridge", at: [692, 200], angle: 0, len: 30, width: 8.5 },
  // Lether River bridges (West Harbour Bridge sits cleanly west of all piers!)
  { id: "west-harbour-bridge", at: [312, 718], angle: 86, len: 74, width: 11 },
  { id: "central-river-bridge", at: [612, 686], angle: 84, len: 68, width: 11.5 },
  { id: "east-river-bridge", at: [792, 678], angle: 88, len: 64, width: 10.5 },
  { id: "shanty-river-bridge", at: [1114, 672], angle: 84, len: 62, width: 10 },
  // Quillas Canal bridges
  { id: "quillas-bridge", at: [506, 434], angle: -10, len: 28, width: 9.5 },
  { id: "south-quillas-bridge", at: [494, 608], angle: -4, len: 28, width: 9 },
  { id: "north-quillas-bridge", at: [524, 336], angle: -12, len: 28, width: 8.5 },
  // Creeper Canal bridges
  { id: "central-creeper-bridge", at: [618, 258], angle: 88, len: 24, width: 8.5 },
  { id: "east-creeper-bridge", at: [814, 269], angle: 84, len: 24, width: 8 },
  { id: "northeast-creeper-bridge", at: [984, 282], angle: 84, len: 24, width: 8 },
  // Narrow Canal bridges
  { id: "soulan-bridge", at: [876, 506], angle: 0, len: 24, width: 9.5 },
  { id: "north-narrow-bridge", at: [876, 368], angle: 0, len: 24, width: 8.5 },
  { id: "azath-bridge", at: [876, 594], angle: 0, len: 24, width: 8.5 },
  // Canal of the Drownings bridges
  { id: "night-market-bridge", at: [948, 806], angle: 88, len: 28, width: 9.5 },
  { id: "west-drownings-bridge", at: [842, 756], angle: 16, len: 26, width: 8.5 },
  { id: "east-drownings-bridge", at: [1052, 758], angle: -16, len: 26, width: 8.5 },
  // Trench Canal bridges
  { id: "trench-south-bridge", at: [1080, 496], angle: -10, len: 24, width: 8.5 },
  { id: "trench-north-bridge", at: [1088, 376], angle: -8, len: 24, width: 8.5 },
  { id: "trench-azath-bridge", at: [1066, 582], angle: -14, len: 24, width: 8.5 },
];
const BRIDGE_BY_ID = new Map(BRIDGES.map((b) => [b.id, b]));

// Exact 3-point collinear bridge approach [entry, center, exit] so Catmull-Rom routes ALWAYS cross dead-center!
function bridgeSpan(id, reverse = false) {
  const b = BRIDGE_BY_ID.get(id);
  const c = Math.cos(rad(b.angle)), s = Math.sin(rad(b.angle));
  const half = b.len * 0.62;
  const p0 = [round(b.at[0] - c * half), round(b.at[1] - s * half)];
  const p1 = [round(b.at[0]), round(b.at[1])];
  const p2 = [round(b.at[0] + c * half), round(b.at[1] + s * half)];
  return reverse ? [p2, p1, p0] : [p0, p1, p2];
}

function pointOnBridge(pt, pad = 3.5) {
  for (const b of BRIDGES) {
    const c = Math.cos(rad(b.angle)), s = Math.sin(rad(b.angle));
    const dx = pt[0] - b.at[0], dy = pt[1] - b.at[1];
    const u = dx * c + dy * s;
    const v = -dx * s + dy * c;
    if (Math.abs(u) <= b.len * 0.62 + pad && Math.abs(v) <= b.width * 0.5 + pad) return true;
  }
  return false;
}

function pointInOpenWater(pt) {
  if (pointOnBridge(pt, 3.0)) return false;
  if (insidePoly(RIVER_POLY, pt)) return true;
  if (insidePoly(SETTLE_LAKE_POLY, pt)) return true;
  return CANAL_POLYS.some((c) => insidePoly(c.poly, pt));
}

function segmentCrossesOpenWater(a, b) {
  const n = Math.max(4, Math.ceil(dist(a, b) / 3));
  for (let i = 1; i < n; i++) {
    if (pointInOpenWater(lerp(a, b, i / n))) return true;
  }
  return false;
}

// Faceted bastioned outer city walls (cleanly 34u+ clear of NW Title Cartouche & NE Survey Key!)
const WEST_RIVER_GATE = [136, 730];
const EAST_RIVER_GATE = [1276, 660];
const NORTH_CANAL_GATE = [696, 120];
const WALL_CORNERS = [
  [136, 730], [134, 588], [140, 474], [148, 392], [178, 226], [326, 180],
  [466, 146], [618, 120], [696, 120], [908, 134], [1082, 178], [1192, 246],
  [1258, 356], [1282, 502], [1276, 660], [1258, 768], [1198, 834], [1024, 876],
  [762, 892], [516, 888], [302, 868], [164, 822], [136, 730],
];

function subdivideWall(corners, step = 46) {
  const out = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const a = corners[i], b = corners[i + 1];
    const n = Math.max(1, Math.round(dist(a, b) / step));
    for (let k = 0; k < n; k++) out.push(lerp(a, b, k / n).map(round));
  }
  out.push(corners.at(-1).map(round));
  return out;
}
const WALL_RING = subdivideWall(WALL_CORNERS, 46);

// ── 5. Bespoke Engraved Architecture of Letheras ────────────────────────────
function drawCityWall(corners, pts, thickness, gates) {
  const parts = [];
  parts.push(shape(ribbon(pts.map(([x, y]) => [x + 2.8, y + 3.8]), thickness + 3), "shade"));
  parts.push(shape(ribbon(pts, thickness), "metal", PAL.wallStone, "cross"));
  const inner = ribbon(pts, thickness * 0.54);
  const half = pts.length;
  parts.push(line(inner.slice(0, half), 0.6, "wall"), line(inner.slice(half).reverse(), 0.6, "wall"));
  for (let i = 0; i < corners.length - 1; i++) {
    const p = corners[i];
    if (gates.some((g) => dist(p, g) < 38)) continue;
    parts.push(plateShape(ring(p[0], p[1], 6.8, 6.8, 6), PAL.wallStone));
    parts.push(shape(ring(p[0], p[1], 3.0, 3.0, 6), "roof", PAL.roofDark));
  }
  return group(...parts);
}

function drawGatehouse([cx, cy], angleDeg, w = 32, h = 22) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  return group(
    plateShape([pt(-5.5, -h * 0.58), pt(5.5, -h * 0.58), pt(5.5, h * 0.58), pt(-5.5, h * 0.58)], PAL.stoneLight, { stroke: false }),
    plateShape([pt(-w / 2, -h / 2), pt(-5.5, -h / 2), pt(-5.5, h / 2), pt(-w / 2, h / 2)], PAL.wallStone, { hatch: "cross" }),
    plateShape([pt(5.5, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(5.5, h / 2)], PAL.wallStone, { hatch: "cross" }),
    shape(ring(...pt(-w * 0.42, -h * 0.4), 4.4, 4.4, 8), "roof", PAL.roofDark),
    shape(ring(...pt(w * 0.42, -h * 0.4), 4.4, 4.4, 8), "roof", PAL.roofDark),
    line([pt(-5.5, -h * 0.58), pt(-5.5, h * 0.58)], 1.2, "wall"),
    line([pt(5.5, -h * 0.58), pt(5.5, h * 0.58)], 1.2, "wall"),
  );
}

function drawWaterGate([cx, cy], angleDeg, span = 52, depth = 15) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = span / 2, D = depth / 2;
  return group(
    plateShape([pt(-L - 7, -D), pt(-L + 7, -D), pt(-L + 7, D), pt(-L - 7, D)], PAL.wallStone, { hatch: "cross" }),
    plateShape([pt(L - 7, -D), pt(L + 7, -D), pt(L + 7, D), pt(L - 7, D)], PAL.wallStone, { hatch: "cross" }),
    line([pt(-L + 5, -D * 0.5), pt(L - 5, -D * 0.5)], 1.45, "wall"),
    line([pt(-L + 5, D * 0.5), pt(L - 5, D * 0.5)], 1.45, "wall"),
    line([pt(-L * 0.35, -D * 0.5), pt(-L * 0.35, D * 0.5)], 1.0, "wall"),
    line([pt(L * 0.35, -D * 0.5), pt(L * 0.35, D * 0.5)], 1.0, "wall"),
  );
}

function drawBridge({ at: [cx, cy], angle: angleDeg, len: length, width, grand = false }) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = length / 2, W = width / 2;
  const deck = [pt(-L, -W), pt(L, -W), pt(L, W), pt(-L, W)];
  const parts = [
    shape(deck.map(([x, y]) => [x + 1.6, y + 2.4]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([pt(-L, -W), pt(L, -W)], 1.15, "wall"),
    line([pt(-L, W), pt(L, W)], 1.15, "wall"),
  ];
  const piers = grand ? [-L * 0.55, 0, L * 0.55] : length > 42 ? [-L * 0.38, L * 0.38] : [0];
  for (const u of piers) {
    parts.push(
      plateShape([pt(u - 3.2, -W - 3.4), pt(u + 3.2, -W - 3.4), pt(u, -W - 7.5)], PAL.stone, { weight: 0.65 }),
      plateShape([pt(u - 3.2, W + 3.4), pt(u + 3.2, W + 3.4), pt(u, W + 7.5)], PAL.stone, { weight: 0.65 }),
    );
  }
  if (grand) {
    for (const u of [-L * 0.64, L * 0.64]) {
      parts.push(
        shape(ring(...pt(u, -W - 2.2), 4.2, 4.2, 8), "roof", PAL.roofDark),
        shape(ring(...pt(u, W + 2.2), 4.2, 4.2, 8), "roof", PAL.roofDark),
      );
    }
  }
  return group(...parts);
}

// Seamless 3-layer engraved waterways (quay rim -> dark bank shoreline -> unified stroke-free water fill!)
// Flow strokes are strictly clipped outside Lether River so ZERO dark spikes ever poke into the river at canal mouths!
function drawSeamlessWaterways() {
  const canalRibbon = (c, extra) =>
    c.widthFn ? variableRibbon(c.center, (t) => c.widthFn(t) + extra).poly : ribbon(c.center, c.width + extra);
  const quayPolys = [
    variableRibbon(RIVER_CENTER, (t) => 52 + t * 20).poly,
    ...CANALS.map((c) => canalRibbon(c, 5.0)),
  ];
  const edgePolys = [
    variableRibbon(RIVER_CENTER, (t) => 48.4 + t * 20).poly,
    ...CANALS.map((c) => canalRibbon(c, 2.2)),
  ];
  const fillPolys = [
    RIVER_POLY,
    ...CANAL_POLYS.map((c) => c.poly),
  ];

  const flows = [];
  const offRiver = (side, k, i0, i1) => {
    const out = [];
    for (let i = i0; i <= i1 && i < RIVER_CENTER.length; i++) {
      const p = RIVER_CENTER[i];
      const bank = side < 0 ? RIVER_RIB.left[i] : RIVER_RIB.right[i];
      out.push(lerp(p, bank, k).map(round));
    }
    return out;
  };
  for (const [s, k, a, b] of [
    [-1, 0.56, 2, 18], [1, 0.56, 2, 18],
    [-1, 0.58, 22, 42], [1, 0.58, 22, 42],
    [-1, 0.56, 46, 68], [1, 0.56, 46, 68],
    [-1, 0.54, 72, 92], [1, 0.54, 72, 92],
  ]) {
    const pts = offRiver(s, k, a, b);
    if (pts.length > 2) flows.push(line(pts, 0.45, "canal"));
  }
  // Clip every canal centerline flow stroke strictly outside Lether River banks (distToLine > 38) and bridge decks!
  for (const c of CANALS) {
    let run = [];
    for (const pt of c.center) {
      if (distToLine(pt, RIVER_CENTER) > 38 && !pointOnBridge(pt, 2.5)) {
        run.push(pt.map(round));
      } else {
        if (run.length > 3) flows.push(line(run.slice(1, -1), 0.36, "canal"));
        run = [];
      }
    }
    if (run.length > 3) flows.push(line(run.slice(1, -1), 0.36, "canal"));
  }

  return group(
    ...quayPolys.map((p) => shape(p, "facet", PAL.quayRim)),
    ...edgePolys.map((p) => shape(p, "facet", PAL.waterEdge)),
    ...fillPolys.map((p) => shape(p, "facet", PAL.waterFill)),
    plateShape(SETTLE_LAKE_POLY, PAL.stoneLight, { weight: 1.25 }),
    shape(insetPoly(SETTLE_LAKE_POLY, 2.2) || SETTLE_LAKE_POLY, "facet", PAL.waterEdge),
    shape(insetPoly(SETTLE_LAKE_POLY, 3.3) || SETTLE_LAKE_POLY, "facet", PAL.waterFill),
    ...flows,
  );
}

// Grand Domed Eternal Domicile (Royal Colonnade, central ribbed imperial dome, Fifth Wing & detached East Annexe)
function drawEternalDomicile([cx, cy]) {
  const parts = [];
  const podium = box(cx - 46, cy - 28, 92, 56);
  const westWing = box(cx - 46, cy - 21, 20, 42);
  const eastWing = box(cx + 26, cy - 21, 20, 42);
  const northColonnade = box(cx - 28, cy - 28, 56, 11);
  const fifthWing = box(SPOT["fifth-wing"][0] - 16, SPOT["fifth-wing"][1] - 9, 32, 18);
  const annexe = box(SPOT["domiciles-annexe"][0] - 8, SPOT["domiciles-annexe"][1] - 9, 16, 18);
  parts.push(
    shape(podium.map(([x, y]) => [x + 2.6, y + 3.2]), "shade"),
    plateShape(podium, PAL.courtyard, { weight: 0.95 }),
    plateShape(westWing, PAL.stone, { hatch: "cross" }),
    plateShape(eastWing, PAL.stone, { hatch: "cross" }),
    plateShape(northColonnade, PAL.stone, { hatch: "brick" }),
    plateShape(fifthWing, PAL.stone, { hatch: "diagonal", weight: 0.85 }),
    plateShape(annexe, PAL.stoneLight, { hatch: "diagonal", weight: 0.8 }),
    shape(ring(cx + 2, cy + 2.5, 24, 24, 16), "shade"),
    plateShape(ring(cx, cy, 23, 23, 16), PAL.domeMid, { weight: 0.95 }),
    plateShape(ring(cx, cy, 14.5, 14.5, 16), PAL.stoneLight, { weight: 0.65 }),
    shape(ring(cx, cy, 6.0, 6.0, 12), "roof", PAL.roofDark),
  );
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45);
    parts.push(line([[round(cx + Math.cos(a) * 6.4), round(cy + Math.sin(a) * 6.4)], [round(cx + Math.cos(a) * 22.5), round(cy + Math.sin(a) * 22.5)]], 0.5, "wall"));
  }
  return group(...parts);
}

// Old Palace of Letheras with circular Cedance hall and cracked-dome Feather Witch shrine
function drawOldPalace([cx, cy]) {
  const outer = box(cx - 46, cy - 22, 92, 44);
  const court = box(cx - 22, cy - 11, 44, 22);
  const ced = SPOT.cedance;
  const fw = SPOT["feather-witchs-chamber"];
  return group(
    shape(outer.map(([x, y]) => [x + 2.2, y + 2.8]), "shade"),
    plateShape(outer, PAL.stone, { hatch: "brick", weight: 0.9 }),
    plateShape(court, PAL.courtyard, { weight: 0.65 }),
    plateShape(ring(ced[0], ced[1], 11.2, 11.2, 14), PAL.stoneLight, { weight: 0.85 }),
    shape(ring(ced[0], ced[1], 5.0, 5.0, 10), "roof", PAL.domeMid),
    plateShape(ring(fw[0], fw[1], 9.0, 9.0, 12), PAL.domeMid, { weight: 0.75 }),
  );
}

// Walled Azath Barrow Grounds (stippled high-contrast parkland distinct from water in monochrome Ink!)
function drawAzathPrecinct() {
  const yard = smooth(
    [[918, 578], [972, 572], [1024, 586], [1034, 636], [988, 656], [928, 650], [912, 616]],
    6,
    true,
  );
  const innerYard = insetPoly(yard, 4.2) || yard;
  const az = SPOT["azath-3"];
  const jg = SPOT["three-jaghut-towers"];
  const barrows = [[934, 598], [936, 628], [966, 640], [990, 598]];
  const treeCrowns = [[926, 614], [948, 644], [984, 646], [1018, 606], [1010, 588], [948, 584]];
  const jaghutOffsets = [[-10, -4], [4, -10], [8, 7]];
  return group(
    // Double-walled bright hatched park ground (high brightness + diagonal hatch -> unmistakable vs smooth water in Ink!)
    plateShape(yard, PAL.azathLawn, { hatch: "diagonal", weight: 1.2 }),
    line([...innerYard, innerYard[0]], 0.55, "wall"),
    // Engraved turf barrow mounds with concentric ridge line
    ...barrows.map(([bx, by]) => group(
      plateShape(ring(bx, by, 7.6, 4.8, 10), PAL.courtyard, { hatch: "diagonal", weight: 0.6 }),
      line([[bx - 4.5, by], [bx + 4.5, by]], 0.45, "wall"),
    )),
    // Engraved park tree-crown rings
    ...treeCrowns.map(([tx, ty]) => plateShape(ring(tx, ty, 3.6, 3.6, 8), PAL.cemeteryMoss, { weight: 0.5 })),
    // Square Azath Tower
    shape(box(az[0] - 8, az[1] - 8, 19, 19), "shade"),
    plateShape(box(az[0] - 9, az[1] - 9, 18, 18), PAL.roofDark, { hatch: "cross", weight: 1.0 }),
    plateShape(box(az[0] - 4.5, az[1] - 4.5, 9, 9), PAL.wallMid, { weight: 0.6 }),
    // Three Jaghut Towers rising beside the Azath
    ...jaghutOffsets.map(([dx, dy]) => group(
      shape(ring(jg[0] + dx + 1.4, jg[1] + dy + 1.8, 6.2, 6.2, 6), "shade"),
      plateShape(ring(jg[0] + dx, jg[1] + dy, 6.0, 6.0, 6), PAL.jaghutDark, { weight: 0.85 }),
      shape(ring(jg[0] + dx, jg[1] + dy, 2.4, 2.4, 6), "roof", PAL.roofDark),
    )),
  );
}

// Oval Imperial Arena of Letheras
function drawImperialArena([cx, cy]) {
  const outer = ring(cx, cy, 34, 23, 22);
  const mid = ring(cx, cy, 26, 17, 20);
  const sand = ring(cx, cy, 17, 11, 16);
  const parts = [
    shape(ring(cx + 2.2, cy + 2.8, 35, 24, 22), "shade"),
    plateShape(outer, PAL.stone, { hatch: "cross", weight: 1.0 }),
    plateShape(mid, PAL.stoneLight, { weight: 0.65 }),
    plateShape(sand, PAL.courtyard, { weight: 0.8 }),
  ];
  for (let i = 0; i < 12; i++) {
    const a = rad(i * 30);
    parts.push(line([[round(cx + Math.cos(a) * 17), round(cy + Math.sin(a) * 11)], [round(cx + Math.cos(a) * 33.5), round(cy + Math.sin(a) * 22.5)]], 0.45, "wall"));
  }
  return group(...parts);
}

function drawCompound([cx, cy], w, h, { turrets = true, hatch = "brick", tint = PAL.stone } = {}) {
  const outer = box(cx - w / 2, cy - h / 2, w, h);
  const court = box(cx - w * 0.28, cy - h * 0.25, w * 0.56, h * 0.5);
  const parts = [
    shape(outer.map(([x, y]) => [x + 2, y + 2.5]), "shade"),
    plateShape(outer, tint, { hatch, weight: 0.95 }),
    plateShape(court, PAL.courtyard, { weight: 0.65 }),
  ];
  if (turrets) {
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      parts.push(shape(ring(cx + sx * (w / 2), cy + sy * (h / 2), 4.0, 4.0, 8), "roof", PAL.roofDark));
    }
  }
  return group(...parts);
}

function drawCollege([cx, cy]) {
  const outer = box(cx - 28, cy - 20, 56, 40);
  const court = box(cx - 16, cy - 10, 32, 20);
  return group(
    shape(outer.map(([x, y]) => [x + 2, y + 2.5]), "shade"),
    plateShape(outer, PAL.stone, { hatch: "cross", weight: 0.9 }),
    plateShape(court, PAL.courtyard, { weight: 0.6 }),
    plateShape(ring(cx, cy, 8.5, 8.5, 12), PAL.domeMid, { weight: 0.8 }),
    shape(ring(cx, cy, 3.4, 3.4, 8), "roof", PAL.roofDark),
  );
}

function drawBarracks([cx, cy], w = 44, h = 32) {
  const yard = box(cx - w / 2, cy - h / 2, w, h);
  const b1 = box(cx - w * 0.44, cy - h * 0.42, w * 0.88, h * 0.22);
  const b2 = box(cx - w * 0.44, cy - h * 0.10, w * 0.88, h * 0.20);
  const b3 = box(cx - w * 0.44, cy + h * 0.20, w * 0.88, h * 0.22);
  return group(
    plateShape(yard, PAL.courtyard, { weight: 0.75 }),
    plateShape(b1, PAL.stone, { hatch: "diagonal", weight: 0.8 }),
    plateShape(b2, PAL.stone, { hatch: "diagonal", weight: 0.8 }),
    plateShape(b3, PAL.stone, { hatch: "diagonal", weight: 0.8 }),
  );
}

function drawHivanarEstate([cx, cy]) {
  const grounds = [[cx - 32, cy - 22], [cx + 32, cy - 22], [cx + 34, cy + 38], [cx - 34, cy + 42]];
  const manor = box(cx - 22, cy - 15, 44, 24);
  const court = box(cx - 10, cy - 8, 20, 10);
  return group(
    plateShape(grounds, PAL.estateLawn, { hatch: "horizontal", weight: 1.0 }),
    shape(manor.map(([x, y]) => [x + 2, y + 2.4]), "shade"),
    plateShape(manor, PAL.stone, { hatch: "brick", weight: 0.9 }),
    plateShape(court, PAL.courtyard, { weight: 0.6 }),
  );
}

// South-bank Letheras Harbour Quays & 5 Main Piers (neatly grouped east of West Harbour Bridge!)
function drawHarbourAndPiers() {
  const piers = [
    [[374, 748], [370, 722]],
    [[402, 746], [398, 720]],
    [[430, 744], [426, 718]],
    [[458, 740], [454, 714]],
    [[486, 738], [482, 712]],
  ];
  const warehouses = [
    box(378, 750, 40, 15),
    box(436, 748, 44, 16),
    box(498, 744, 38, 15),
  ];
  return group(
    ...piers.map(([a, b]) => plateShape(ribbon([a, b], 7.2), PAL.stone, { weight: 0.85 })),
    ...warehouses.map((w) => plateShape(w, PAL.stoneLight, { hatch: "diagonal", weight: 0.8 })),
  );
}

function drawTarthenalTombs([cx, cy]) {
  const tombs = [
    [cx - 24, cy - 2, 12, 7], [cx - 4, cy - 5, 14, 8], [cx + 16, cy + 1, 11, 7],
    [cx - 14, cy + 11, 13, 8], [cx + 8, cy + 13, 12, 7],
  ];
  return group(...tombs.map(([x, y, w, h]) => plateShape(box(x, y, w, h), PAL.stoneLight, { weight: 0.6 })));
}

// Subtle walled Champions' Cemetery memorial yard (stone-toned so it blends calmly at 1x & labels cleanly at 167%!)
function drawChampionsYard([cx, cy]) {
  const yard = box(cx - 13, cy - 9, 26, 18);
  const stones = [
    [cx - 8, cy - 4, 5, 3.5], [cx + 2, cy - 3, 5, 3.5], [cx - 3, cy + 2.5, 6, 3.5],
  ];
  return group(
    plateShape(yard, PAL.courtyard, { hatch: "diagonal", weight: 0.7 }),
    ...stones.map(([x, y, w, h]) => plateShape(box(x, y, w, h), PAL.stone, { weight: 0.45 })),
  );
}

// Engraved arched vault entrance on north bank + submerged chambers beneath Lether River
function drawSubRiverChambers([cx, cy], [ex, ey]) {
  return group(
    plateShape(box(ex - 9, ey - 7, 18, 14), PAL.stone, { hatch: "cross", weight: 0.85 }),
    line([[ex, ey + 7], [cx, cy - 9]], 0.75, "wall"),
    line(box(cx - 22, cy - 8.5, 44, 17), 0.75, "wall"),
    line([[cx - 8, cy - 8.5], [cx - 8, cy + 8.5]], 0.55, "wall"),
    line([[cx + 8, cy - 8.5], [cx + 8, cy + 8.5]], 0.55, "wall"),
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
    shape(box(kx + 16, ky + 36, 24, 7), "metal", PAL.wallStone, "cross"),
    plateShape(ring(kx + 28, ky + 60, 6.4, 6.4, 12), PAL.domeMid, { weight: 0.7 }),
    shape(ring(kx + 28, ky + 60, 2.5, 2.5, 8), "roof", PAL.roofDark),
    shape(box(kx + 15.5, ky + 76.5, 25, 8.5), "facet", PAL.waterEdge),
    shape(box(kx + 16.5, ky + 77.5, 23, 6.5), "facet", PAL.waterFill),
    plateShape(box(kx + 24, ky + 75.5, 8, 10.5), PAL.stoneLight, { weight: 0.65 }),
    plateShape(
      [[kx + 15, ky + 97], [kx + 27, ky + 96], [kx + 26, ky + 108], [kx + 15, ky + 107]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    plateShape(
      [[kx + 30, ky + 97], [kx + 41, ky + 99], [kx + 40, ky + 108], [kx + 29, ky + 107]],
      PAL.quarterBlock,
      { hatch: "diagonal", weight: 0.65 },
    ),
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 34, { kind: "wind" }),
    northGlyph(COMPASS_AT, 34),
  );
}

// ── 6. Bridge-Clamped Street Network, Organic Relief & Carved Canal Blocks ──
function buildLand() {
  // Varied, organic undulating countryside hills (horizontal/shallow diagonal ridges — ZERO vertically stacked crescents!)
  const hills = [
    [[378, 56], [462, 46], [546, 56]],
    [[792, 50], [888, 42], [992, 54]],
    [[968, 76], [1048, 70], [1110, 84]],
    [[36, 212], [86, 198], [134, 210]],
    [[40, 564], [78, 554], [108, 562]],
    [[44, 650], [82, 642], [112, 650]],
    [[1294, 236], [1338, 226], [1370, 238]],
    [[1306, 424], [1342, 416], [1372, 426]],
    [[1302, 586], [1344, 578], [1374, 588]],
    [[98, 886], [202, 902], [312, 916]],
    [[904, 922], [1018, 916], [1124, 904]],
  ];

  // Parklands strictly grounded to real named city features (NO floating unlabelled outer ovals!)
  const forests = [
    smooth([[172, 782], [220, 766], [278, 778], [292, 816], [258, 842], [198, 836], [164, 810]], 6, true),
    smooth([[744, 174], [794, 164], [842, 180], [844, 220], [796, 236], [748, 222]], 6, true),
  ];

  const marshes = [
    smooth([[152, 748], [216, 744], [240, 768], [198, 784], [148, 770]], 5, true),
    smooth([[750, 184], [822, 182], [832, 222], [756, 224]], 5, true),
  ];

  // Bridge-clamped, palace-skirting, 100% water-safe street network!
  // Every bridge approach uses `...bridgeSpan(id)` (3 collinear center points) and `minZoom: 1.0`
  // so NO bridge ever floats without visible connecting roads on both banks!
  const roads = [
    // 0. Great Western Imperial Avenue -> West Gate -> Patriotists -> Fiddler's Tavern -> Quillas Bridge -> Burl Square -> Principal Bridge -> Palace Concourse -> Soulan Bridge -> straight east past Tolls Repository -> Trench South Bridge -> Temple Brothel!
    {
      kind: "highway",
      minZoom: 1.0,
      points: [
        [-14, 474], [72, 474], [140, 474], [240, 506], [336, 498], [416, 496],
        [458, 464], ...bridgeSpan("quillas-bridge"), [546, 462], [584, 488], [622, 506],
        ...bridgeSpan("principal-bridge"), [742, 506], [784, 506], [830, 506],
        ...bridgeSpan("soulan-bridge"), [954, 500], [988, 498],
        ...bridgeSpan("trench-south-bridge"), [1124, 492], [1156, 486], [1164, 574],
      ],
    },
    // 1. North Imperial Road -> North Gate -> Creeper District -> Central Creeper Bridge -> Tehol's House -> Warehouse Crypt -> Burl Square -> Burned Hall -> Central River Bridge -> Main Gate -> south!
    {
      kind: "highway",
      minZoom: 1.0,
      points: [
        [618, -12], [618, 62], [618, 120], [602, 198], [618, 224],
        ...bridgeSpan("central-creeper-bridge"), [616, 322], [612, 396], [608, 424],
        [584, 488], [584, 544], [614, 588], [640, 594], [614, 626],
        ...bridgeSpan("central-river-bridge"), [622, 748], [682, 824], [762, 892], [776, 974],
      ],
    },
    // 2. North-Bank Riverfront & Azath Boulevard (skirting south of Eternal Domicile dome via Lower Main Bridge -> Fifth Wing -> Azath Bridge -> Azath Grounds -> Trench Azath Bridge -> Ruined Temple -> Shanty River Bridge -> East Side Shanties -> Fishers' Gate!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [234, 610], [246, 672], [312, 668], [380, 620], [440, 614],
        ...bridgeSpan("south-quillas-bridge"), [554, 608], [614, 602], [640, 594],
        ...bridgeSpan("lower-main-bridge"), [714, 638], [748, 642], [834, 640], [848, 600],
        ...bridgeSpan("azath-bridge"), [904, 596], [932, 614], [952, 616], [1008, 610],
        ...bridgeSpan("trench-azath-bridge"), [1116, 578], [1164, 574], [1136, 618],
        ...bridgeSpan("shanty-river-bridge"), [1132, 728], [1160, 760], [1198, 834], [1252, 912],
      ],
    },
    // 3. Third Height & Rat Catchers' Cross-Town Avenue (West Postern -> Challengers -> Arena -> North Quillas Bridge -> Tehol's House -> Third Height Bridge -> North Narrow Bridge -> Scale House -> Huldo's -> Trench North Bridge -> Gerun's Estate!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [148, 392], [252, 360], [318, 330], [372, 304], [438, 330], [480, 344],
        ...bridgeSpan("north-quillas-bridge"), [568, 366], [612, 396], [646, 376],
        ...bridgeSpan("third-height-bridge"), [742, 368], [826, 368],
        ...bridgeSpan("north-narrow-bridge"), [918, 368], [956, 368], [1004, 398], [1038, 422],
        [1056, 390], ...bridgeSpan("trench-north-bridge"), [1128, 372], [1166, 366],
      ],
    },
    // 4. Northern Ring Road (Imperial Barracks -> Seren's House -> Creeper District -> North Main Bridge -> Settle Lake -> East Creeper Bridge -> Rucket's Crypt -> Trampled Peacock -> Northeast Creeper Bridge -> Gerun's Estate)
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [244, 232], [356, 224], [468, 210], [540, 202], [602, 198], [654, 200],
        ...bridgeSpan("north-main-bridge"), [748, 214], [790, 232],
        ...bridgeSpan("east-creeper-bridge"), [818, 314], [826, 368],
      ],
    },
    // 4b. North-East Creeper-to-Rat Catchers Link (Settle Lake -> Northeast Creeper Bridge -> Trampled Peacock -> Stinking House -> Trench North Bridge)
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [790, 232], [892, 236], [984, 248], ...bridgeSpan("northeast-creeper-bridge"),
        [1014, 316], [1058, 360], [1056, 390],
      ],
    },
    // 5. Western Inner Wall Avenue (Imperial Barracks -> Challengers -> College -> Patriotists -> Wall Tunnel -> Malazan Barracks -> Deadsmell's Inn!)
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [244, 232], [194, 240], [192, 286], [196, 360], [252, 360], [306, 394], [356, 424], [298, 468],
        [240, 506], [202, 548], [234, 610], [142, 636], [246, 672],
      ],
    },
    // 6. West Harbour Bridge Arterial (College -> Rautos's Inn -> Deadsmell's Inn -> West Harbour Bridge -> Tarthenal Cemetery & Harbour Front!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [356, 424], [416, 496], [396, 566], [380, 620], [312, 668],
        ...bridgeSpan("west-harbour-bridge"), [312, 766], [228, 804],
      ],
    },
    // 7. South Bank Harbour & Drownings Boulevard (West Harbour Bridge -> Main Piers -> Letheras Harbour -> Central River Bridge -> West Drownings Bridge -> Low Walk -> East Drownings Bridge -> East Side Shanties!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [312, 766], [374, 762], [420, 756], [474, 774], [552, 758], [622, 748],
        [734, 754], ...bridgeSpan("west-drownings-bridge"), [898, 764], [948, 766],
        [1002, 764], ...bridgeSpan("east-drownings-bridge"), [1106, 758], [1160, 760],
      ],
    },
    // 8. Night Market Bridge & South Wall Ring Road (Drownings Low Walk -> Night Market Bridge -> South Wall Road linking Main Gate to Fishers' Gate!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [948, 766], ...bridgeSpan("night-market-bridge"), [948, 858],
      ],
    },
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [762, 892], [858, 872], [948, 858], [1072, 846], [1198, 834],
      ],
    },
    // 9. East River Bridge Corridor (Fifth Wing -> East River Bridge -> South Bank Boulevard west of Drownings!)
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [748, 642], [792, 638], ...bridgeSpan("east-river-bridge"), [792, 754], [734, 754],
      ],
    },
    // 10. Pursers' District, Rat Catchers & Tolls Repository North-South Avenue (all visible double-cased avenues!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [918, 326], [956, 368], [924, 412], [954, 500], [988, 498], [988, 468],
      ],
    },
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [988, 498], [998, 560], [952, 616],
      ],
    },
    // 10b. Scale House -> Rucket's Crypt -> Trampled Peacock (visible avenue!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [[918, 326], [968, 320], [1014, 316]],
    },
    // 11. Quillas East Quay, Cul Street & Down Markets Loop (snaps directly onto South Quillas Bridge east abutment!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [
        [524, 434], [520, 496], [526, 514], [512, 566], [512, 598], bridgeSpan("south-quillas-bridge")[2],
      ],
    },
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [[584, 488], [526, 514]],
    },
    {
      kind: "street",
      minZoom: 1.0,
      points: [[584, 544], [556, 550]],
    },
    {
      kind: "street",
      minZoom: 1.0,
      points: [[556, 428], [608, 424]],
    },
    // 11b. River Vaults North-Bank Approach (visible avenue staying south at y=654 cleanly BELOW River Vaults north-bank label!)
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [[614, 626], [596, 654], [560, 654]],
    },
    // 12. Main Canal West Quay (cleanly on dry west bank of Main Canal!)
    {
      kind: "street",
      minZoom: 1.0,
      points: [
        [666, 274], [666, 326], [666, 366], [666, 412], [666, 506], [664, 598], [640, 594],
      ],
    },
    // 13. Narrow Canal East Quay, Champions' Cemetery & Trench West Quay Avenue (Huldo's -> Trench Canal -> Trench South Bridge!)
    {
      kind: "street",
      minZoom: 1.0,
      points: [[892, 368], [892, 416], [892, 506], [892, 534], [926, 534]],
    },
    {
      kind: "avenue",
      minZoom: 1.0,
      points: [[1038, 422], [1052, 472], [1058, 496]],
    },
    {
      kind: "street",
      minZoom: 1.0,
      points: [[1058, 496], [1048, 580], [1008, 610]],
    },
    // 14. Palace Entrance Spurs (skirt cleanly OUTSIDE Eternal Domicile wings — NEVER cut through palace masonry!)
    { kind: "street", minZoom: 1.0, points: [[784, 506], [784, 520], [784, 556]] },
    { kind: "street", minZoom: 1.0, points: [[784, 506], [784, 488], [746, 446]] },
    { kind: "street", minZoom: 1.0, points: [[784, 488], [822, 446]] },
    { kind: "street", minZoom: 1.0, points: [[784, 520], [848, 520], [848, 558]] },
    // 15. Eastern Temple & Estate Avenue (Gerun's Estate -> Temple Brothel -> Ruined Temple!) + West & Azath links
    { kind: "avenue", minZoom: 1.0, points: [[1166, 366], [1156, 486], [1164, 574]] },
    { kind: "street", minZoom: 1.0, points: [[240, 506], [264, 520], [356, 424], [430, 428], [488, 434]] },
    { kind: "street", minZoom: 1.0, points: [[952, 616], [952, 606], [966, 596], [1002, 628]] },
    { kind: "street", minZoom: 1.0, points: [[372, 304], [420, 260], [468, 210]] },
    { kind: "street", minZoom: 1.0, points: [[380, 620], [380, 648]] },
    { kind: "street", minZoom: 1.0, points: [[618, 224], [618, 240]] },
  ];

  // Rich organic canal-city urban quarters (carved cleanly clear of all canals, roads, walls & monuments!)
  const quarters = [
    { poly: [[176, 228], [354, 180], [442, 240], [326, 336], [164, 344]], goal: 960, seed: 11, hatch: "horizontal", skip: 0.08 },
    { poly: [[154, 366], [336, 368], [478, 424], [470, 540], [152, 560]], goal: 880, seed: 17, hatch: "diagonal", skip: 0.08 },
    { poly: [[156, 578], [466, 568], [462, 678], [154, 698]], goal: 920, seed: 23, hatch: "diagonal", skip: 0.10 },
    { poly: [[454, 152], [674, 134], [674, 244], [464, 240]], goal: 940, seed: 29, hatch: "horizontal", skip: 0.08 },
    { poly: [[712, 138], [1072, 184], [1142, 266], [890, 266], [712, 244]], goal: 1000, seed: 31, hatch: "horizontal", skip: 0.10 },
    { poly: [[524, 272], [662, 272], [662, 468], [520, 464]], goal: 780, seed: 37, hatch: "diagonal", skip: 0.05 },
    { poly: [[516, 478], [662, 478], [662, 656], [510, 668]], goal: 820, seed: 41, hatch: "diagonal", skip: 0.06 },
    { poly: [[894, 286], [1072, 294], [1064, 476], [894, 472]], goal: 860, seed: 47, hatch: "diagonal", skip: 0.06 },
    { poly: [[896, 514], [1054, 514], [1034, 648], [896, 648]], goal: 900, seed: 53, hatch: "diagonal", skip: 0.08 },
    { poly: [[1112, 268], [1246, 354], [1266, 514], [1254, 636], [1074, 640], [1100, 412]], goal: 940, seed: 59, hatch: "horizontal", skip: 0.08 },
    { poly: [[272, 754], [596, 728], [734, 868], [326, 856]], goal: 940, seed: 67, hatch: "diagonal", skip: 0.12 },
    { poly: [[632, 716], [826, 712], [848, 868], [734, 872]], goal: 900, seed: 71, hatch: "diagonal", skip: 0.10 },
    { poly: [[872, 712], [1028, 712], [1018, 784], [876, 784]], goal: 820, seed: 73, hatch: "diagonal", skip: 0.12 },
    { poly: [[1076, 698], [1238, 688], [1226, 816], [1048, 852], [1058, 766]], goal: 760, seed: 79, hatch: "diagonal", skip: 0.06 },
  ];

  const keepOuts = [
    [DRAW_CENTER["eternal-domicile"], 62],
    [DRAW_CENTER["old-palace"], 52],
    [SPOT["azath-grounds"], 62],
    [SPOT["azath-3"], 46],
    [SPOT["three-jaghut-towers"], 34],
    [SPOT["champions-cemetery"], 26],
    [SPOT["chambers-under-the-river-at-letheras"], 32],
    [[556, 632], 24],
    [SPOT.arena, 44],
    [SPOT["patriotist-compound"], 42],
    [SPOT["compound-7"], 40],
    [SPOT["college-building"], 38],
    [SPOT["malazan-barracks"], 36],
    [SPOT["imperial-barracks"], 32],
    [SPOT["hivanar-estate"], 44],
    [SPOT["geruns-estate"], 40],
    [SPOT["tolls-repository"], 36],
    [[984, 444], 24],
    [SPOT["scale-house"], 26],
    [SPOT["burl-square"], 28],
    [SPOT["tehols-house"], 22],
    [SPOT["crypt-shurq-enters"], 24],
    [DRAW_CENTER["settle-lake"], 42],
    [SPOT["letheras-harbour"], 46],
    [SPOT["main-piers"], 42],
    [SPOT["old-tarthenal-cemetery"], 44],
    [SPOT["deadsmells-inn"], 22],
    [SPOT["serens-house"], 22],
    [SPOT["principal-bridge"], 26],
    [SPOT["gate-keneb-plans-to-seize"], 30],
    [SPOT["north-gate-4"], 26],
    [SPOT["main-gate-of-letheras"], 26],
    [SPOT["fishers-gate"], 28],
  ];

  const isWetPoint = (pt) => {
    if (insidePoly(RIVER_POLY, pt) || distToLine(pt, RIVER_CENTER) < 34) return true;
    if (insidePoly(SETTLE_LAKE_POLY, pt) || dist(pt, DRAW_CENTER["settle-lake"]) < 34) return true;
    return CANAL_POLYS.some((c) => insidePoly(c.poly, pt) || distToLine(pt, c.center) < c.width * 0.65 + 6);
  };

  const blocks = [];
  for (const q of quarters) {
    const made = subdivideQuarter(q.poly, q);
    for (const b of made) {
      const c = centroid(b.points);
      if (isWetPoint(c) || b.points.some((p) => insidePoly(RIVER_POLY, p) || CANAL_POLYS.some((cn) => insidePoly(cn.poly, p)))) continue;
      if (distToLine(c, WALL_RING, true) < 19) continue;
      if (keepOuts.some(([pt, r]) => dist(c, pt) < r)) continue;
      if (roads.some((r) => polyCrossesLine(b.points, r.points, r.kind === "highway" || r.kind === "avenue" ? 9.0 : 6.5))) continue;
      blocks.push(b);
    }
  }

  blocks.push(
    { points: box(SPOT["burl-square"][0] - 17, SPOT["burl-square"][1] - 12, 34, 24).map((p) => p.map(round)), kind: "civic", hatch: "none" },
    { points: smooth([[188, 788], [260, 784], [266, 822], [194, 826]], 6, true).map((p) => p.map(round)), kind: "cemetery", hatch: "cross" },
  );

  return { coast: [], lakes: [], rivers: [], ridges: [], hills, forests, deserts: [], marshes, blocks, roads };
}

function buildScene() {
  const parts = [];

  // 1. Seamless waterways + sub-river chambers & vault entrance
  parts.push(
    drawSeamlessWaterways(),
    drawSubRiverChambers(DRAW_CENTER["river-vault-chamber"], SPOT["chambers-under-the-river-at-letheras"]),
  );

  // 2. All 23 River & Canal Bridges
  parts.push(...BRIDGES.map(drawBridge));

  // 3. Faceted Bastioned Outer Walls, All 4 Land Gatehouses & 3 Water-Gates
  const allGates = [
    SPOT["gate-keneb-plans-to-seize"], SPOT["north-gate-4"], SPOT["main-gate-of-letheras"],
    SPOT["fishers-gate"], WEST_RIVER_GATE, EAST_RIVER_GATE, NORTH_CANAL_GATE,
    SPOT["recessed-door"], SPOT["tunnel-4"],
  ];
  parts.push(
    drawCityWall(WALL_CORNERS, WALL_RING, 13.5, allGates),
    drawGatehouse(SPOT["gate-keneb-plans-to-seize"], 86, 36, 24),
    drawGatehouse(SPOT["north-gate-4"], -6, 32, 22),
    drawGatehouse(SPOT["main-gate-of-letheras"], 2, 34, 22),
    drawGatehouse(SPOT["fishers-gate"], -32, 30, 20),
    drawWaterGate(WEST_RIVER_GATE, 86, 66, 15),
    drawWaterGate(EAST_RIVER_GATE, 84, 54, 15),
    drawWaterGate(NORTH_CANAL_GATE, 2, 32, 14),
    plateShape(box(SPOT["recessed-door"][0] - 6, SPOT["recessed-door"][1] - 5, 12, 10), PAL.stoneLight, { weight: 0.85 }),
    plateShape(box(SPOT["tunnel-4"][0] - 7, SPOT["tunnel-4"][1] - 5, 14, 10), PAL.stoneLight, { weight: 0.85 }),
  );

  // 4. Iconic Letheras Monuments & Civic Architecture
  parts.push(
    drawEternalDomicile(DRAW_CENTER["eternal-domicile"]),
    drawOldPalace(DRAW_CENTER["old-palace"]),
    drawAzathPrecinct(),
    drawChampionsYard(SPOT["champions-cemetery"]),
    drawImperialArena(SPOT.arena),
    drawCompound(SPOT["patriotist-compound"], 64, 48, { turrets: true, hatch: "cross", tint: PAL.wallMid }),
    drawCompound(SPOT["compound-7"], 62, 46, { turrets: true, hatch: "brick", tint: PAL.stone }),
    drawCollege(SPOT["college-building"]),
    drawBarracks(SPOT["malazan-barracks"], 46, 34),
    drawBarracks(SPOT["imperial-barracks"], 42, 28),
    drawHivanarEstate(SPOT["hivanar-estate"]),
    drawCompound(SPOT["geruns-estate"], 56, 42, { turrets: true, hatch: "diagonal", tint: PAL.stone }),
    drawHarbourAndPiers(),
    drawTarthenalTombs(SPOT["old-tarthenal-cemetery"]),
    drawCompound(SPOT["tolls-repository"], 36, 24, { turrets: false, hatch: "cross", tint: PAL.wallMid }),
    plateShape(box(SPOT["scale-house"][0] - 11, SPOT["scale-house"][1] - 16, 22, 32), PAL.stone, { hatch: "brick", weight: 0.95 }),
    plateShape(box(SPOT["tehols-house"][0] - 12, SPOT["tehols-house"][1] - 9, 24, 18), PAL.stoneLight, { hatch: "diagonal", weight: 0.9 }),
    plateShape(box(SPOT["crypt-shurq-enters"][0] - 10, SPOT["crypt-shurq-enters"][1] - 6, 20, 12), PAL.stoneLight, { hatch: "none", weight: 0.75 }),
    // Secondary inns/temples drawn with refined lighter urban tone (clear hierarchy vs major monuments!)
    plateShape(box(SPOT["temple-brothel"][0] - 14, SPOT["temple-brothel"][1] - 10, 28, 20), PAL.stoneLight, { hatch: "diagonal", weight: 0.75 }),
    plateShape(box(SPOT["ruined-temple"][0] - 13, SPOT["ruined-temple"][1] - 9, 26, 18), PAL.stone, { hatch: "none", weight: 0.75 }),
    plateShape(box(SPOT["serens-house"][0] - 12, SPOT["serens-house"][1] - 9, 24, 18), PAL.stoneLight, { weight: 0.85 }),
    plateShape(box(SPOT["rautoss-inn"][0] - 11, SPOT["rautoss-inn"][1] - 8, 22, 16), PAL.stoneLight, { hatch: "diagonal", weight: 0.7 }),
    plateShape(box(SPOT["deadsmells-inn"][0] - 11, SPOT["deadsmells-inn"][1] - 8, 22, 16), PAL.stoneLight, { hatch: "diagonal", weight: 0.75 }),
    plateShape(box(SPOT["burned-public-building"][0] - 12, SPOT["burned-public-building"][1] - 8, 24, 16), PAL.stone, { hatch: "cross", weight: 0.75 }),
    plateShape(box(SPOT.huldos[0] - 10, SPOT.huldos[1] - 7, 20, 14), PAL.courtyard, { weight: 0.7 }),
    plateShape(box(SPOT["trampled-peacock"][0] - 10, SPOT["trampled-peacock"][1] - 7, 20, 14), PAL.courtyard, { weight: 0.7 }),
  );

  // 5. Reference-Only Cartographic Furniture
  parts.push(buildFurniture());

  return tidy(group(...parts));
}

// ── 7. Water-Safe, Bridge-Clamped Street Router + Mathematical Proof ────────
function buildRouter(land) {
  const landLines = land.roads.map((r) => r.points);
  const nodes = [];
  const links = [];
  const addLink = (a, b, w) => {
    links[a].push([b, w]);
    links[b].push([a, w]);
  };
  landLines.forEach((pts, lineId) => {
    pts.forEach((q, i) => {
      const steps = i ? Math.max(1, Math.ceil(dist(pts[i - 1], q) / 10)) : 1;
      for (let k = 0; k < steps; k++) {
        const at = i ? lerp(pts[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, lineId });
        links.push([]);
        if (i || k) addLink(nodes.length - 2, nodes.length - 1, dist(nodes[nodes.length - 2].at, at));
      }
    });
  });
  // Cross-road links strictly FORBIDDEN from jumping over open water; penalize non-exact hops so turns snap onto exact street intersections!
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineId === nodes[j].lineId) continue;
      const d = dist(nodes[i].at, nodes[j].at);
      if (d < 14 && !segmentCrossesOpenWater(nodes[i].at, nodes[j].at)) {
        addLink(i, j, d < 2 ? d : d * 2.4);
      }
    }
  }
  const nearest = (p) => {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD && !segmentCrossesOpenWater(p, nodes[i].at)) {
        bestD = d;
        best = i;
      }
    }
    if (best < 0) throw new Error(`${SHEET_ID}: point ${p} has no water-free street access`);
    return best;
  };

  // Densify corners & bridge decks so Catmull-Rom splines NEVER bow into water or across urban blocks!
  function clampSpline(raw, a, b) {
    const clean = [a];
    for (const p of raw) {
      if (dist(clean.at(-1), p) > 4) clean.push(p);
    }
    if (dist(clean.at(-1), b) > 4) clean.push(b);
    else clean[clean.length - 1] = b;

    const dense = [clean[0]];
    for (let i = 1; i < clean.length; i++) {
      const p = clean[i - 1], q = clean[i], d = dist(p, q);
      const step = (pointOnBridge(p, 16) || pointOnBridge(q, 16)) ? 8 : 14;
      const n = Math.max(1, Math.ceil(d / step));
      for (let k = 1; k <= n; k++) dense.push(lerp(p, q, k / n));
    }
    const inner = dense.slice(1, -1).map((p) => p.map(round));
    return inner.length ? inner : [lerp(a, b, 0.5).map(round)];
  }

  function walk(a, b) {
    if (dist(a, b) < 24 && !segmentCrossesOpenWater(a, b)) {
      return [lerp(a, b, 0.5).map(round)];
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
    if (far[goal] === Infinity) throw new Error(`${SHEET_ID}: no street path between ${a} and ${b}`);
    const raw = [];
    for (let i = goal; i >= 0; i = back[i]) raw.unshift(nodes[i].at);
    const simp = M.simplify(raw, 0.9);
    return clampSpline(simp, a, b);
  }

  function riverWay(a, b) {
    const idxOf = (p) => {
      let best = 0, bd = Infinity;
      RIVER_CENTER.forEach((q, i) => {
        const d = dist(p, q);
        if (d < bd) { bd = d; best = i; }
      });
      return best;
    };
    const ia = idxOf(a), ib = idxOf(b);
    const slice = ia <= ib ? RIVER_CENTER.slice(ia, ib + 1) : RIVER_CENTER.slice(ib, ia + 1).reverse();
    const simp = M.simplify(slice, 5.0).filter((p) => dist(p, a) > 14 && dist(p, b) > 14);
    return (simp.length ? simp : [lerp(a, b, 0.5)]).map((p) => p.map(round));
  }

  return { walk, riverWay };
}

// Self-verifying spline audit: guarantees ZERO land passages bow off a bridge into open water!
function assertWaterSafePassages(passages, coordByName) {
  const leaks = [];
  for (const p of passages) {
    if (p.break || p.mode !== "land") continue;
    const a = coordByName.get(p.from), b = coordByName.get(p.to);
    if (!a || !b) continue;
    const pts = [a, ...(p.via || []), b];
    const sampled = pts.length > 2
      ? base.sampleCubics(base.catmullRomCubics(pts, false, 0.5), 2.5).map((s) => [s.x, s.y])
      : pts;
    for (const q of sampled) {
      if (pointInOpenWater(q)) {
        leaks.push(`${p.from} -> ${p.to} hits open water at ${round(q[0])},${round(q[1])}`);
        break;
      }
    }
  }
  if (leaks.length) {
    throw new Error(`${SHEET_ID}: ${leaks.length} land passages cross open water off-bridge:\n  - ${leaks.slice(0, 12).join("\n  - ")}`);
  }
}

// Self-verifying block-clearance audit: guarantees ZERO land passages ever slice through hatched urban blocks!
function assertBlockSafePassages(passages, blocks, coordByName) {
  const urban = blocks.filter((b) => b.kind !== "civic" && b.kind !== "cemetery");
  const hits = [];
  for (const p of passages) {
    if (p.break || p.mode !== "land") continue;
    const a = coordByName.get(p.from), b = coordByName.get(p.to);
    if (!a || !b) continue;
    const pts = [a, ...(p.via || []), b];
    const sampled = pts.length > 2
      ? base.sampleCubics(base.catmullRomCubics(pts, false, 0.5), 2.5).map((s) => [s.x, s.y])
      : pts;
    for (const q of sampled) {
      let hitBlock = false;
      for (const blk of urban) {
        if (insidePoly(blk.points, q) || distToLine(q, blk.points, true) < 4.0) {
          hits.push(`${p.from} -> ${p.to} cuts hatched block at ${round(q[0])},${round(q[1])}`);
          hitBlock = true;
          break;
        }
      }
      if (hitBlock) break;
    }
  }
  if (hits.length) {
    throw new Error(`${SHEET_ID}: ${hits.length} land passages cut hatched urban blocks:\n  - ${hits.slice(0, 12).join("\n  - ")}`);
  }
}

// ── 8. Crisp Archival Display Names (ZERO redundant 'of/in Letheras' suffixes!) ─
const DISPLAY_KEY = {
  "north-gate-4": "p-north-gate",
  "gate-keneb-plans-to-seize": "p-west-gate",
  "main-gate-of-letheras": "p-main-gate",
  "old-palace": "p-old-palace",
  "azath-3": "p-azath-tower",
  "azath-grounds": "p-azath-grounds",
  "azath-doorway": "p-azath-doorway",
  "compound-7": "p-challengers",
  arena: "p-arena",
  "college-building": "p-college",
  "malazan-barracks": "p-malazan-barracks",
  "east-side-shanties": "p-east-shanties",
  "principal-bridge": "p-principal-bridge",
  "bridge-across-quillas-canal": "p-quillas-bridge",
  "bridge-by-the-night-market": "p-night-market-bridge",
  "chambers-under-the-river-at-letheras": "p-river-vaults",
  "burned-public-building": "p-burned-hall",
  "tavern-where-fiddler-hides": "p-fiddlers-tavern",
  "recessed-door": "p-west-postern",
  "tunnel-4": "p-wall-tunnel",
  "throne-room-3": "p-throne-room",
  "ruined-temple": "p-ruined-temple",
  "main-piers": "p-main-piers",
  "old-tarthenal-cemetery": "p-tarthenal-cemetery",
  "champions-cemetery": "p-champions-cemetery",
  "three-jaghut-towers": "p-jaghut-towers",
  "crypt-shurq-enters": "p-warehouse-crypt",
  "tehols-house": "p-tehols-house",
  "serens-house": "p-serens-house",
  "hivanar-estate": "p-hivanar-estate",
  "geruns-estate": "p-geruns-estate",
  "patriotist-compound": "p-patriotist-compound",
  "patriotists-headquarters": "p-patriotists-hq",
  "rautoss-inn": "p-rautoss-inn",
  "deadsmells-inn": "p-deadsmells-inn",
  "feather-witchs-chamber": "p-feather-witch",
  "ruckets-burial-crypt": "p-ruckets-crypt",
  "letheras-harbour": "p-letheras-harbour",
};

// 30 crisp resting landmarks (>= 15.0u at rest, ZERO canal/wall/monument collisions, ZERO bloated suffixes!)
const REST_TITLES = {
  // Palace Island (Main Canal east bank x=696 to Narrow Canal west bank x=869 -> 173u wide!)
  "eternal-domicile": { at: [784, 616], size: 16.0, kind: "polity", wrap: 9 },
  "old-palace": { at: [784, 404], size: 16.4, kind: "polity" },
  "principal-bridge": { at: [634, 470], size: 15.0, kind: "plain", wrap: 10 },

  // Italic Engraved Waterway Labels flowing directly inside the canal channels!
  "main-canal": { at: [686, 434], angle: -90, size: 14.8, kind: "river" },
  "quillas-canal": { at: [500, 520], angle: -86, size: 14.8, kind: "river" },
  "creeper-canal": { at: [754, 263], angle: 4, size: 14.8, kind: "river" },

  // Central Canal & Market Quarters
  "tehols-house": { at: [604, 354], size: 15.8, kind: "plain" },
  "burl-square": { at: [550, 454], size: 15.4, kind: "plain" },
  "scale-house": { at: [986, 346], size: 15.4, kind: "plain" },
  "tolls-repository": { at: [984, 444], size: 15.4, kind: "plain" },
  "azath-3": { at: [970, 558], size: 15.8, kind: "plain" },
  "geruns-estate": { at: [1168, 314], size: 15.4, kind: "plain", wrap: 14 },

  // Western Quarter (including Imperial Barracks matching its drawn peer Malazan Barracks!)
  "imperial-barracks": { at: [248, 262], size: 15.2, kind: "plain" },
  "patriotist-compound": { at: [240, 458], size: 15.6, kind: "plain", wrap: 12 },
  "compound-7": { at: [252, 316], size: 15.4, kind: "plain", wrap: 14 },
  arena: { at: [372, 260], size: 15.8, kind: "plain" },
  "college-building": { at: [356, 386], size: 15.8, kind: "plain" },
  "malazan-barracks": { at: [234, 574], size: 15.4, kind: "plain" },
  "hivanar-estate": { at: [380, 610], size: 15.8, kind: "plain" },

  // Northern Quarter
  "serens-house": { at: [442, 188], size: 15.4, kind: "plain", wrap: 13 },
  "creeper-district": { at: [544, 174], size: 16.0, kind: "region", wrap: 10 },
  "settle-lake": { at: [838, 174], size: 15.6, kind: "plain" },

  // North-Bank River Vaults, South-Bank Harbour, Tarthenal Cemetery & All Four Outer City Gates
  "chambers-under-the-river-at-letheras": { at: [556, 632], size: 15.2, kind: "plain" },
  "old-tarthenal-cemetery": { at: [232, 776], size: 15.2, kind: "plain" },
  "letheras-harbour": { at: [484, 814], size: 16.6, kind: "polity" },
  "canal-of-the-drownings": { at: [948, 746], size: 15.4, kind: "plain", wrap: 14 },
  "east-side-shanties": { at: [1206, 724], size: 16.0, kind: "region", wrap: 10 },
  "gate-keneb-plans-to-seize": { at: [76, 444], size: 15.8, kind: "polity" },
  "north-gate-4": { at: [548, 92], size: 15.8, kind: "polity" },
  "main-gate-of-letheras": { at: [694, 922], size: 15.8, kind: "polity" },
  "fishers-gate": { at: [1182, 896], size: 15.8, kind: "polity", wrap: 10 },
};

// Secondary bridges, canals, estates, chambers, guilds, inns & postern gates
// Route-visited compounds show cleanly by 1.25–1.32× (visible at 167% desktop zoom!), finer rooms at 1.85–2.25×.
const DETAIL_ZOOM = {
  "throne-room-3": [2.05, "landmark", [14, -12]],
  "fifth-wing": [1.85, "landmark", [-14, 6]],
  "domiciles-annexe": [2.05, "landmark", [-10, -24]],
  "burned-public-building": [1.28, "ruin", [0, -18]],
  cedance: [1.95, "temple", [-12, -14]],
  "feather-witchs-chamber": [2.05, "temple", [12, -14]],
  "azath-grounds": [1.85, "landmark", [-14, 16]],
  "azath-doorway": [2.4, "pass", [-12, -12]],
  "three-jaghut-towers": [1.95, "fortress", [12, 14]],
  "champions-cemetery": [1.28, "ruin", [16, 4]],
  "main-canal": [16, "illustrated", [-12, 4]],
  "quillas-canal": [16, "illustrated", [12, 4]],
  "bridge-across-quillas-canal": [1.75, "landmark", [-14, -8]],
  "creeper-canal": [16, "illustrated", [0, -8]],
  "narrow-canal": [2.1, "landmark", [12, 4]],
  "soulan-bridge": [1.28, "landmark", [-18, -12]],
  "trench-canal": [2.05, "landmark", [-12, 6]],
  "bridge-by-the-night-market": [1.32, "landmark", [12, 14]],
  "crypt-shurq-enters": [1.95, "ruin", [0, -12]],
  "downs-market": [1.95, "town", [0, 14]],
  "cul-street": [2.25, "town", [10, 14]],
  "adventure-alley": [1.95, "town", [-8, 12]],
  "ruckets-burial-crypt": [1.9, "ruin", [-12, -12]],
  "pursers-district": [1.28, "town", [10, 4]],
  huldos: [1.25, "town", [12, -10]],
  "trampled-peacock": [1.25, "town", [12, -10]],
  "stinking-house": [2.1, "town", [12, 8]],
  "temple-brothel": [1.25, "temple", [12, -18]],
  "ruined-temple": [1.25, "ruin", [12, 12]],
  "patriotists-headquarters": [1.95, "fortress", [14, 14]],
  "imperial-barracks": [16, "illustrated", [0, 22]],
  "tavern-where-fiddler-hides": [1.95, "town", [-12, 12]],
  "rautoss-inn": [1.28, "town", [-12, -10]],
  "deadsmells-inn": [1.85, "town", [-12, -12]],
  "recessed-door": [1.95, "pass", [12, 4]],
  "tunnel-4": [1.9, "pass", [12, 4]],
  "main-piers": [1.32, "port", [0, 26]],
  "old-tarthenal-cemetery": [16, "illustrated", [0, 28]],
};

// ── 9. Two Toggleable Dynamic Overlays (defaultOn: false) ───────────────────
function buildOverlays(say) {
  return [
    {
      id: "edur-occupation-assault",
      label: curly(say("ov-edur-label")),
      note: curly(say("ov-edur-note")),
      defaultOn: false,
      kind: "front",
      color: "#8f2c22",
      polygons: [
        {
          points: [[696, 418], [866, 420], [866, 636], [712, 650], [696, 548]],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
        },
        {
          points: [[358, 708], [536, 696], [546, 780], [362, 788]],
          opacity: 0.14,
          hatch: "cross",
          smooth: true,
        },
        {
          points: [[118, 344], [284, 356], [286, 634], [122, 624]],
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[420, 756], [312, 718], [380, 620], [494, 608], [584, 488], [686, 506], [784, 520]],
          width: 2.3,
          opacity: 0.82,
          smooth: true,
          label: curly(say("ov-edur-line-1")),
        },
        {
          points: [[140, 474], [142, 636], [234, 610], [494, 608], [640, 594], [686, 602], [784, 520], [506, 434], [372, 304]],
          width: 2.1,
          dash: [7, 4],
          opacity: 0.82,
          smooth: true,
          label: curly(say("ov-edur-line-2")),
        },
      ],
      markers: [
        { at: SPOT["main-piers"], r: 5.2, kind: "front" },
        { at: SPOT["gate-keneb-plans-to-seize"], r: 5.4, kind: "front" },
        { at: SPOT["tunnel-4"], r: 4.8, kind: "diamond" },
        { at: SPOT["principal-bridge"], r: 5.4, kind: "ring" },
        { at: DRAW_CENTER["eternal-domicile"], r: 6.0, kind: "ring" },
        { at: SPOT.arena, r: 5.4, kind: "diamond" },
      ],
    },
    {
      id: "debt-crisis-canals",
      label: curly(say("ov-debt-label")),
      note: curly(say("ov-debt-note")),
      defaultOn: false,
      kind: "zone",
      color: "#225c70",
      polygons: [
        {
          points: [[530, 354], [674, 352], [674, 534], [546, 542]],
          opacity: 0.13,
          hatch: "dots",
          smooth: true,
        },
        {
          points: [[892, 314], [1066, 326], [1064, 556], [892, 548]],
          opacity: 0.13,
          hatch: "dots",
          smooth: true,
        },
        {
          points: [[816, 704], [1076, 698], [1068, 820], [826, 824]],
          opacity: 0.15,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[612, 396], [584, 488], [686, 506], [876, 506], [954, 474], [1014, 516], [956, 368]],
          width: 2.2,
          opacity: 0.82,
          smooth: true,
          label: curly(say("ov-debt-line-1")),
        },
        {
          points: [[380, 620], [494, 608], [660, 646], [842, 756], [948, 766], [948, 806]],
          width: 2.0,
          dash: [6, 3],
          opacity: 0.8,
          smooth: true,
          label: curly(say("ov-debt-line-2")),
        },
      ],
      markers: [
        { at: SPOT["tehols-house"], r: 5.4, kind: "ring" },
        { at: SPOT["scale-house"], r: 5.0, kind: "diamond" },
        { at: SPOT["tolls-repository"], r: 5.2, kind: "diamond" },
        { at: SPOT["patriotist-compound"], r: 5.4, kind: "cross" },
        { at: SPOT["hivanar-estate"], r: 5.0, kind: "ring" },
        { at: SPOT["canal-of-the-drownings"], r: 5.4, kind: "ring" },
      ],
    },
  ];
}

// ── 10. Canonical 3-Volume Solo Route Roster & Character Groups ─────────────
const ROUTE_TINT = {
  "tehol-beddict": "#8c1d18",
  mael: "#1e6775",
  "brys-beddict": "#2c5385",
  "shurq-elalle": "#7a2f63",
  "kuru-qan": "#5b487d",
  kettle: "#557347",
  "gerun-eberict": "#6b472c",
  "ublala-pung": "#a85c23",
  "seren-pedac": "#2b7367",
  "trull-sengar": "#3c4b6e",
  "fear-sengar": "#5c5370",
  rhulad: "#9e2b25",
  udinaas: "#6b5d44",
  "hannan-mosag": "#47355c",
  "iron-bars": "#703628",
  "moroch-nevath": "#3b667d",
  "hull-beddict": "#87562e",
  rucket: "#6e4e2a",
  errant: "#4a433d",
  "karsa-orlong": "#8c2c1b",
  "samar-dev": "#2d6e5e",
  fiddler: "#9c281c",
  "quick-ben": "#393e6b",
  keneb: "#5c4a33",
  tavore: "#2e4663",
  cuttle: "#7d5432",
  "tanal-yathvanar": "#733737",
  "karos-invictad": "#592323",
  "rautos-hivanar": "#7c6026",
  icarium: "#4c6343",
  janath: "#8c3f60",
  "feather-witch": "#6b2b4a",
  "bruthen-trana": "#3b5978",
  "varat-taun": "#5c6470",
  ormly: "#615838",
  bottle: "#346e4c",
  "lostara-yil": "#82384c",
  sinn: "#a33c1f",
  grub: "#3d6b80",
  stormy: "#8f491f",
  gesler: "#783f22",
  deadsmell: "#4b5e4b",
  hedge: "#8c5124",
  "grp-tehol": "#7d2a20",
  "grp-sengar": "#47395e",
  "grp-14th": "#264e6b",
};

const BOOK_ROSTER = {
  "midnight-tides": [
    { key: "tehol-beddict", major: true },
    { key: "mael", displayName: "Bugg", aliases: ["Mael"], major: true },
    { key: "brys-beddict", major: true },
    { key: "shurq-elalle", major: true },
    { key: "kuru-qan" },
    { key: "kettle" },
    { key: "gerun-eberict" },
    { key: "ublala-pung" },
    { key: "seren-pedac" },
    { key: "trull-sengar", major: true },
    { key: "fear-sengar" },
    { key: "rhulad", major: true },
    { key: "udinaas" },
    { key: "hannan-mosag" },
    { key: "iron-bars" },
    { key: "moroch-nevath" },
    { key: "hull-beddict" },
    { key: "rucket" },
    { key: "errant" },
  ],
  "reapers-gale": [
    { key: "tehol-beddict", major: true },
    { key: "mael", displayName: "Bugg", aliases: ["Mael"], major: true },
    { key: "karsa-orlong", major: true },
    { key: "samar-dev", major: true },
    { key: "fiddler", major: true },
    { key: "quick-ben" },
    { key: "keneb" },
    { key: "tavore" },
    { key: "cuttle" },
    { key: "trull-sengar" },
    { key: "rhulad", major: true },
    { key: "hannan-mosag" },
    { key: "tanal-yathvanar" },
    { key: "karos-invictad" },
    { key: "rautos-hivanar" },
    { key: "icarium" },
    { key: "janath" },
    { key: "ublala-pung" },
    { key: "feather-witch" },
    { key: "bruthen-trana" },
    { key: "seren-pedac" },
    { key: "brys-beddict" },
    { key: "varat-taun" },
    { key: "rucket" },
    { key: "ormly" },
    { key: "errant" },
  ],
  "dust-of-dreams": [
    { key: "fiddler", major: true },
    { key: "bottle", major: true },
    { key: "mael", displayName: "Bugg", aliases: ["Mael"], major: true },
    { key: "tehol-beddict", major: true },
    { key: "brys-beddict" },
    { key: "tavore", major: true },
    { key: "quick-ben" },
    { key: "lostara-yil" },
    { key: "sinn" },
    { key: "grub" },
    { key: "stormy" },
    { key: "gesler" },
    { key: "deadsmell" },
    { key: "hedge" },
    { key: "janath" },
    { key: "shurq-elalle" },
    { key: "ublala-pung" },
    { key: "errant" },
  ],
};

const LANDMARK_CLIMB = {
  "tehols-roof": "tehols-house",
  "alley-below-tehols-roof": "tehols-house",
  "alley-outside-tehols-room": "tehols-house",
  "narrow-aisle": "tehols-house",
  "warehouse-opposite-tehol": "tehols-house",
  "street-outside-the-warehouse-opposite-tehol": "tehols-house",
  "alley-near-tehols-home": "tehols-house",
  "passage-between-warehouses-near-tehols-house": "tehols-house",
  "other-roof-across-from-tehol": "tehols-house",
  "warehouse-hiding-place": "tehols-house",
  "canal-below-the-roof": "tehols-house",
  "street-by-the-principal-bridge": "principal-bridge",
  "street-before-the-azath-tower": "azath-grounds",
  "alley-by-the-azath-tower-in-letheras": "azath-grounds",
  "alley-in-sight-of-the-tower": "azath-grounds",
  "ground-behind-the-old-palace": "azath-grounds",
  "street-by-the-ruined-temple": "ruined-temple",
  "street-leading-to-hq": "college-building",
  "street-outside-the-tavern-2": "tavern-where-fiddler-hides",
  "street-by-serens-house": "serens-house",
  "alley-opposite-the-yard": "serens-house",
  "street-outside-the-hivanar-estate": "hivanar-estate",
  "narrow-avenue-outside-the-hivanar-estate": "hivanar-estate",
  "wall-near-the-hivanar-estate": "hivanar-estate",
  "concourse-5": "eternal-domicile",
  "streets-near-the-eternal-domicile": "eternal-domicile",
  "last-usable-alley": "eternal-domicile",
  "street-approaching-the-old-palace-of-letheras": "old-palace",
  "back-streets-behind-the-old-palace": "old-palace",
  "wall-near-the-old-palace": "old-palace",
  "alley-facing-geruns-postern": "geruns-estate",
  "postern-street-at-geruns-estate": "geruns-estate",
  "slate-roof-opposite-geruns-estate": "geruns-estate",
  "street-near-the-compound": "compound-7",
  "street-by-the-compound": "malazan-barracks",
  "fiddlers-alley": "malazan-barracks",
  "city-gates-3": "gate-keneb-plans-to-seize",
  "raised-road-3": "gate-keneb-plans-to-seize",
  "littered-streets-from-fishers-gate": "fishers-gate",
  "bank-of-settle-lake": "settle-lake",
  "cavern-below-the-lake": "settle-lake",
  "last-street-before-the-alley": "settle-lake",
  "crypt-2": "chambers-under-the-river-at-letheras",
  "vaults-under-the-river": "chambers-under-the-river-at-letheras",
  "opposite-bank-2": "canal-of-the-drownings",
  drownings: "canal-of-the-drownings",
  "low-walk": "canal-of-the-drownings",
  "near-launch": "canal-of-the-drownings",
  "far-launch": "canal-of-the-drownings",
  "alley-near-the-tolls-repository": "tolls-repository",
  "crypt-tunnel-used-by-shurq": "crypt-shurq-enters",
  "sarcophagus-holding-harlest": "crypt-shurq-enters",
  "market-street-2": "quillas-canal",
  "market-stalls-opposite-quillas-canal": "quillas-canal",
  "street-towards-quillas-canal": "quillas-canal",
  "lesser-bridge": "bridge-across-quillas-canal",
  "canal-bridge": "bridge-by-the-night-market",
  "canal-footbridge": "trench-canal",
  "red-lane": "huldos",
  "beehive-tomb-under-adventure-alley": "adventure-alley",
  "cobble-path": "champions-cemetery",
  "karsas-landing-in-letheras": "letheras-harbour",
  "central-imperial-dock-of-letheras": "letheras-harbour",
  "docks-2": "letheras-harbour",
  "lesser-berths": "letheras-harbour",
  "main-docks": "letheras-harbour",
  "street-in-front-of-the-temple": "temple-brothel",
  "canal-building": "quillas-canal",
  "carpenters-workshop": "quillas-canal",
  "meeting-warehouse": "burl-square",
  "warehouse-storage-area-beyond-burl-square": "burl-square",
  "courtyard-restaurant": "quillas-canal",
  "courtyard-restaurant-2": "burl-square",
  "canal-high-street": "quillas-canal",
  "former-mews": "tehols-house",
  "street-outside-selushs-house": "stinking-house",
  "canal-walkway-2": "quillas-canal",
  "sherps-last-lane": "tehols-house",
  "warehouse-with-the-hidden-office-ladder": "crypt-shurq-enters",
  "fired-tunnel-under-the-warehouse-2": "crypt-shurq-enters",
  "restaurant-courtyard": "burl-square",
  "depression-at-the-door": "recessed-door",
  "open-blockhouse": "tunnel-4",
  "long-chamber": "adventure-alley",
  "cellar-under-the-dormitories": "college-building",
  "nearest-canal-bridge-to-the-river": "principal-bridge",
  "sinking-cemetery": "old-tarthenal-cemetery",
  "trading-round": "downs-market",
  "main-avenue-7": "principal-bridge",
  "street-beyond-the-practice-yard": "compound-7",
  "roof-where-quick-ben-watches": "malazan-barracks",
};

const GROUP_SPECS = [
  {
    id: "grp-tehol",
    labelKey: "grp-tehol-label",
    tint: ROUTE_TINT["grp-tehol"],
    byWork: {
      "midnight-tides": {
        noteKey: "grp-tehol-mt",
        members: ["Tehol Beddict", "Bugg", "Ublala Pung", "Shurq Elalle"],
        stops: ["tehols-house", "burl-square", "canal-of-the-drownings", "scale-house", "crypt-shurq-enters", "tolls-repository", "geruns-estate"],
      },
      "reapers-gale": {
        noteKey: "grp-tehol-rg",
        members: ["Tehol Beddict", "Bugg", "Janath Anar", "Ublala Pung"],
        stops: ["tehols-house", "adventure-alley", "hivanar-estate", "chambers-under-the-river-at-letheras", "patriotists-headquarters", "old-tarthenal-cemetery", "eternal-domicile"],
      },
      "dust-of-dreams": {
        noteKey: "grp-tehol-dod",
        members: ["Tehol Beddict", "Bugg", "Janath Anar", "Brys Beddict"],
        stops: ["eternal-domicile", "throne-room-3", "old-palace", "college-building", "eternal-domicile"],
      },
    },
  },
  {
    id: "grp-sengar",
    labelKey: "grp-sengar-label",
    tint: ROUTE_TINT["grp-sengar"],
    byWork: {
      "midnight-tides": {
        noteKey: "grp-sengar-mt",
        members: ["Trull Sengar", "Fear Sengar", "Rhulad", "Udinaas", "Hannan Mosag"],
        stops: ["gate-keneb-plans-to-seize", "principal-bridge", "eternal-domicile", "throne-room-3", "azath-grounds", "serens-house"],
      },
      "reapers-gale": {
        noteKey: "grp-sengar-rg",
        members: ["Rhulad", "Trull Sengar", "Hannan Mosag", "Bruthen Trana"],
        stops: ["throne-room-3", "eternal-domicile", "champions-cemetery", "azath-3", "serens-house", "arena"],
      },
    },
  },
  {
    id: "grp-14th",
    labelKey: "grp-14th-label",
    tint: ROUTE_TINT["grp-14th"],
    byWork: {
      "reapers-gale": {
        noteKey: "grp-14th-rg",
        members: ["Fiddler", "Quick Ben", "Keneb", "Tavore", "Cuttle"],
        stops: ["recessed-door", "tunnel-4", "gate-keneb-plans-to-seize", "malazan-barracks", "burned-public-building", "eternal-domicile", "arena"],
      },
      "dust-of-dreams": {
        noteKey: "grp-14th-dod",
        members: ["Fiddler", "Bottle", "Tavore", "Quick Ben", "Lostara Yil", "Stormy", "Gesler", "Deadsmell", "Hedge"],
        stops: ["malazan-barracks", "tavern-where-fiddler-hides", "bridge-by-the-night-market", "deadsmells-inn", "azath-grounds", "college-building", "eternal-domicile"],
      },
    },
  },
];

function cleanVisitLabel(rawLabel, fallbackPlace) {
  const txt = curly(String(rawLabel || fallbackPlace || "").trim());
  const words = txt.split(/\s+/).filter(Boolean);
  if (words.length <= 7) return txt;
  return curly(fallbackPlace || shortLabel(txt, 7));
}

function buildRouteNote(visits) {
  if (!visits.length) return "";
  const first = String(visits[0].note || "").trim();
  const last = String(visits.at(-1).note || "").trim();
  if (!last || last === first) return first;
  const combined = `${first} ${last}`;
  if (combined.split(/\s+/).length <= 44) return combined;
  return first;
}

// ── 11. Main Spec Assembly ──────────────────────────────────────────────────
function buildLetherasSpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const plottedIds = Object.keys(SPOT);
  const targetSet = new Set(plottedIds);
  const letherasDesc = descendantPlaces(groupData, ["letheras", "lether-river"]);
  const placeById = new Map(plottedIds.map((id) => {
    const rec = groupData.byId.places.get(id);
    if (!rec) throw new Error(`${SHEET_ID}: unknown place id "${id}"`);
    return [id, rec];
  }));
  // Crisp cartographic display names via wording.captions (stripped of redundant 'of/in Letheras' suffixes!)
  const nameOf = (pid) => curly(DISPLAY_KEY[pid] ? say(DISPLAY_KEY[pid]) : placeById.get(pid).name);

  const projectPlace = (pid) => {
    if (!letherasDesc.has(pid) || pid === "letheras") return null;
    if (LANDMARK_CLIMB[pid]) return LANDMARK_CLIMB[pid];
    let cur = pid;
    const seen = new Set();
    while (cur && !seen.has(cur)) {
      if (LANDMARK_CLIMB[cur]) return LANDMARK_CLIMB[cur];
      if (targetSet.has(cur)) return cur;
      seen.add(cur);
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  const visitedIds = new Set();
  const seenVisitIds = new Set();
  const breakByRouteLeg = new Map();
  const bookLimits = {
    "midnight-tides": curly(say("limits-mt")),
    "reapers-gale": curly(say("limits-rg")),
    "dust-of-dreams": curly(say("limits-dod")),
  };
  const outBreakText = curly(say("break-out-of-city"));

  const books = (sheet.books || []).map((bk, bIdx) => {
    const bSrc = buildSourceIndex(groupData);
    const routes = [];
    const roster = BOOK_ROSTER[bk.work_id] || [];
    const usedRouteNotes = new Set();

    for (const spec of roster) {
      const itId = `${bk.work_id}/${spec.key}`;
      const it = groupData.byId.itineraries.get(itId);
      if (!it) throw new Error(`${SHEET_ID}: missing itinerary "${itId}"`);

      const mapped = [];
      let hadOutGap = false;
      for (const v of it.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) {
          if (mapped.length) hadOutGap = true;
          continue;
        }
        mapped.push({ ...v, pid, place: nameOf(pid), afterGap: hadOutGap });
        hadOutGap = false;
      }

      const pruned = mapped.filter((v, idx) => {
        if (v.pid !== "letheras" || v.place_id === "letheras") return true;
        const prev = mapped[idx - 1], next = mapped[idx + 1];
        return !(prev && prev.pid !== "letheras" && next && next.pid !== "letheras");
      });

      const dedup = [];
      for (const v of pruned) {
        if (dedup.length && dedup.at(-1).pid === v.pid) continue;
        dedup.push(v);
      }
      if (new Set(dedup.map((v) => v.pid)).size < 2) continue;

      const visits = dedup.map((v) => {
        visitedIds.add(v.pid);
        let vid = v.id.replaceAll("_", "-");
        if (seenVisitIds.has(vid)) vid = `${bk.work_id}-${vid}`;
        while (seenVisitIds.has(vid)) vid = `${vid}-b`;
        seenVisitIds.add(vid);
        return {
          id: vid,
          place: v.place,
          label: cleanVisitLabel(v.label, v.place),
          locator: v.locator,
          note: shortNote(curly(v.note), 44),
          refs: bSrc.refs(v.refs),
        };
      });

      const rName = curly(spec.displayName || it.name);
      for (let i = 1; i < dedup.length; i++) {
        if (dedup[i].afterGap) {
          breakByRouteLeg.set(`${bIdx}|${rName}|${dedup[i - 1].place}->${dedup[i].place}`, outBreakText);
        }
      }

      let rNote = buildRouteNote(visits);
      if (usedRouteNotes.has(rNote.toLowerCase()) && visits.length >= 3) {
        rNote = `${visits[0].note} ${visits[1].note}`;
      }
      usedRouteNotes.add(rNote.toLowerCase());

      const routeRefs = [...new Set(visits.flatMap((v) => v.refs))];
      const entityId = it.traveler_ids.length === 1 ? it.traveler_ids[0] : [...it.traveler_ids];
      routes.push({
        name: rName,
        entity_id: entityId,
        ...(spec.aliases ? { aliases: spec.aliases.map(curly) } : {}),
        ...(spec.major ? { major: true } : {}),
        tint: ROUTE_TINT[spec.key] || "#2e5c78",
        note: rNote,
        refs: routeRefs,
        stops: visits.map((v) => v.place),
        visits,
      });
    }

    const routeByName = new Map(routes.map((r) => [r.name, r]));
    const groupRoutes = [];
    for (const grp of GROUP_SPECS) {
      const cfg = grp.byWork[bk.work_id];
      if (!cfg) continue;
      const members = cfg.members.map(curly).filter((m) => routeByName.has(m));
      if (members.length < 2) continue;
      const stops = cfg.stops.map((pid) => {
        visitedIds.add(pid);
        return nameOf(pid);
      });
      const refs = [...new Set(members.flatMap((m) => routeByName.get(m).refs))];
      groupRoutes.push({
        name: curly(say(grp.labelKey)),
        tint: grp.tint,
        note: curly(say(cfg.noteKey)),
        refs: refs.length ? refs : [0],
        stops,
        members,
      });
    }

    return {
      work_id: bk.work_id,
      title: bk.title,
      unit: "book",
      limits: bookLimits[bk.work_id] || "",
      sources: bSrc.list,
      routes,
      _groupRoutes: groupRoutes,
    };
  });

  // ── Build settlements, details, titles, within, regions, and ids ──
  const settlements = {};
  const details = {};
  const titles = {};
  const within = {};
  const coordByName = new Map();
  const DETAIL_KINDS = new Set(["town", "village", "fort", "ruin", "port", "bridge", "pass", "landmark", "station", "battlefield"]);
  const SETTLE_KINDS = new Set(["capital", "city", "town", "village", "fortress", "port", "ruin", "temple", "camp", "pass", "battlefield", "landmark", "cross", "illustrated"]);

  for (const pid of plottedIds) {
    const at = SPOT[pid];
    const pname = nameOf(pid);
    const isRestTitled = Object.hasOwn(REST_TITLES, pid);
    const isVisited = visitedIds.has(pid);
    const det = DETAIL_ZOOM[pid];

    if (pid === "lether-river") {
      if (isVisited) {
        settlements[pname] = { at, minZoom: 16, kind: "illustrated", offset: [10, 4] };
        coordByName.set(pname, at);
      }
      continue;
    }

    const rawKind = det?.[1] || "landmark";
    if (isVisited) {
      const sKind = rawKind === "fort" ? "fortress" : rawKind === "bridge" ? "landmark" : (SETTLE_KINDS.has(rawKind) ? rawKind : "landmark");
      settlements[pname] = {
        at,
        offset: det?.[2] || [10, 4],
        minZoom: isRestTitled ? 16 : (det?.[0] ?? 1.95),
        kind: isRestTitled ? "illustrated" : sKind,
      };
      coordByName.set(pname, at);
    } else {
      const dKind = rawKind === "fortress" ? "fort" : rawKind === "city" ? "town" : (DETAIL_KINDS.has(rawKind) ? rawKind : "landmark");
      details[pname] = {
        at,
        offset: det?.[2] || [10, 4],
        minZoom: isRestTitled ? 16 : (det?.[0] ?? 2.0),
        kind: dKind,
      };
      coordByName.set(pname, at);
    }

    if (isRestTitled) {
      const spec = REST_TITLES[pid];
      titles[pname] = {
        at: spec.at,
        size: spec.size,
        kind: spec.kind,
        ...(spec.angle !== undefined ? { angle: spec.angle } : {}),
        ...(spec.along !== undefined ? { along: spec.along } : {}),
        ...(spec.wrap !== undefined ? { wrap: spec.wrap } : {}),
      };
    }
  }

  const COLOCATED = [
    ["throne-room-3", "eternal-domicile"],
    ["fifth-wing", "eternal-domicile"],
    ["cedance", "old-palace"],
    ["feather-witchs-chamber", "old-palace"],
    ["patriotists-headquarters", "patriotist-compound"],
    ["azath-doorway", "azath-3"],
  ];
  for (const [cid, pid] of COLOCATED) {
    const cn = nameOf(cid), pn = nameOf(pid);
    if (Object.hasOwn(settlements, cn) && Object.hasOwn(settlements, pn)) {
      within[cn] = pn;
    }
  }

  // Curved Lether River engraved title along open western river stretch (clear of West Harbour Bridge!)
  titles[nameOf("lether-river")] = {
    at: [224, 726],
    size: 17.5,
    kind: "river",
    along: [[154, 730], [218, 726], [282, 720]],
  };

  // NW Title Plaque (compact, 34u+ clear of NW city wall!)
  const [tx, ty, tw] = TITLE_BOX;
  const tm = Math.round(tx + tw / 2);
  titles[curly(say("title-main"))] = { at: [tm, ty + 34], size: 22.0, kind: "polity" };
  titles[curly(say("title-sub"))] = { at: [tm, ty + 62], size: 15.2, kind: "plain" };
  titles[curly(say("scale-note"))] = { at: [tm, ty + 90], size: 15.0, kind: "plain" };

  // NE Reference-Only Honest Survey Key (>= 15u!)
  const [kx, ky, kw] = KEY_BOX;
  const kMid = Math.round(kx + kw / 2);
  titles[curly(say("key-heading"))] = { at: [kMid, ky + 23], size: 15.5, kind: "polity" };
  titles[curly(say("key-wall"))] = { at: [kx + 132, ky + 44], size: 15.0, kind: "plain" };
  titles[curly(say("key-palace"))] = { at: [kx + 132, ky + 65], size: 15.0, kind: "plain" };
  titles[curly(say("key-canal"))] = { at: [kx + 132, ky + 86], size: 15.0, kind: "plain" };
  titles[curly(say("key-quarter"))] = { at: [kx + 132, ky + 107], size: 15.0, kind: "plain" };

  const regions = {
    [curly(say("reg-palace"))]: [630, 400, 250, 260],
    [curly(say("reg-west"))]: [96, 200, 396, 496],
    [curly(say("reg-canals"))]: [456, 150, 424, 480],
    [curly(say("reg-azath"))]: [856, 270, 410, 404],
    [curly(say("reg-harbour"))]: [166, 654, 1086, 260],
  };

  const land = buildLand();
  const scene = buildScene();
  const router = buildRouter(land);
  const overlays = buildOverlays(say);

  // ── Build bridge-clamped, water-safe passages ──
  const passages = [];
  const coveredDefault = new Set();
  const coveredNamed = new Set();
  const allRoutesWithBook = [];
  books.forEach((bk, bIdx) => {
    for (const r of bk.routes) allRoutesWithBook.push([bIdx, r]);
    for (const r of bk._groupRoutes) allRoutesWithBook.push([bIdx, r]);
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

  const RIVER_PLACES = new Set([nameOf("lether-river"), nameOf("letheras-harbour"), nameOf("main-piers")]);
  for (const [, r] of allRoutesWithBook) {
    for (let i = 1; i < r.stops.length; i++) {
      const from = r.stops[i - 1], to = r.stops[i];
      if (from === to) continue;
      if (coveredNamed.has(`${r.name}|${from}->${to}`)) continue;
      const fwd = `${from}->${to}`, rev = `${to}->${from}`;
      if (coveredDefault.has(fwd)) continue;
      const a = coordByName.get(from), b = coordByName.get(to);
      if (!a || !b) continue;
      const isRiver = RIVER_PLACES.has(from) && RIVER_PLACES.has(to);
      const via = isRiver ? router.riverWay(a, b) : router.walk(a, b);
      passages.push({ from, to, mode: isRiver ? "river" : "land", via });
      coveredDefault.add(fwd);
      coveredDefault.add(rev);
    }
  }

  // MATHEMATICAL PROOFS: assert ZERO land passages ever cross open water off-bridge OR cut hatched urban blocks!
  assertWaterSafePassages(passages, coordByName);
  assertBlockSafePassages(passages, land.blocks, coordByName);

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    symbolScale: 0.72,
    note: sheet.note,
    sources: geoSrc.list,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
  };

  const places = { settlements, details, titles, within, regions };
  const cleanBooks = books.map(({ work_id, _groupRoutes, ...rest }) => rest);
  tagSheet(groupData, SHEET_ID, { geography, places, books: cleanBooks });

  // Map every crisp archival display name back to its canonical source place_id!
  places.ids ||= {};
  for (const pid of plottedIds) {
    const pname = nameOf(pid);
    if (
      Object.hasOwn(settlements, pname) ||
      Object.hasOwn(details, pname) ||
      Object.hasOwn(titles, pname)
    ) {
      places.ids[pname] = pid;
    }
  }
  tellNames(groupData, SHEET_ID, places, cleanBooks);

  cleanBooks.forEach((bk, bIdx) => {
    bk.routes.push(...books[bIdx]._groupRoutes);
  });

  const bookFiles = ["book-01.json", "book-02.json", "book-03.json"];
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
  const built = buildLetherasSpec();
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

module.exports = { generate, buildLetherasSpec };
