#!/usr/bin/env node
// Pure visual cartographic renderer for Tier 2 canonical urban survey:
// `malazan-malaz-city` (Malaz City & the Deadhouse Precinct, standard: 3, survey: true).
// Resting plate renders ONLY the timeless engraved harbour-to-promontory civic survey:
// sculpted Malaz Island shoreline, articulated timber & stone harbour piers/slipways,
// Old Lookout / Mud / Worm Islands, seamlessly flared Malaz River estuary & five stone
// bridges, tapered limestone cliff escarpment, four-switchback Rampart Way, Mock’s Hold
// fortress complex, walled Deadhouse Azath precinct, ink-safe engraved parks, road-carved
// organic urban quarters, compass rose, title plaque, and quiet survey key.
// ZERO baked character paths, story captions, or route owners at rest.
// 2 toggleable overlays (`geography.overlays[]`, defaultOn: false), 4 volumes of unbroken
// solo character routes extracted via climbTo(), and 3 character_groups layer dynamically.
// All literary facts load strictly from sources/malazan/ via tools/generators/malazan/common.js.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const M = require("../../kit/map");
const { tidy, weigh } = require("../../kit/write");
const { sheetWords, tagSheet, tellNames, entityTag } = require("../../kit/source");
const labels = require("../../../atlas/render/labels");
const baseRender = require("../../../atlas/render/base");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  outBase,
  writeCompactJSON,
  writeStage,
  curly,
  shortLabel,
  shortNote,
  descendantPlaces,
  climbTo,
} = require("./common");

const { round, rad, dist, dice, smooth, ring, box, ribbon, shape, line, group } = K;

const SHEET_ID = "malazan-malaz-city";

// ── 1. Palette (Monochrome-Clean via `facet`, `metal`, `roof`, `water`, `shade`) ──
const PAL = {
  cliffStone: "#9e9078",
  fortWall: "#4c453c",
  fortDark: "#36312b",
  fortRoof: "#7a5e48",
  azathRoof: "#6f5d52",
  azathWall: "#8b7e6b",
  masonry: "#c2b093",
  stoneLight: "#e3d6bc",
  pierTimber: "#cfb994",
  courtyard: "#efe5cc",
  riverWater: "#b0c5c0",
  parkGreen: "#b5c79b",
  canopyDark: "#7e9669",
  ruinWall: "#7c705e",
  quarterBlock: "#d6c29d",
  fieldTint: "#dfd2b4",
};

// ── 2. Cartographic Chrome Boxes (strictly clear of frame >=16u, coast & landmarks) ──
const TITLE_BOX = [42, 34, 336, 122];
const KEY_BOX = [1106, 774, 248, 136];
const COMPASS_AT = [1302, 108];

// ── 3. Verified Coordinates for All Mapped Malaz Places (1400 x 960, North-Up) ──
const SPOT = {
  // Promontory & Mock's Hold fortress complex (generous interior spacing for 268% zoom!)
  "mocks-hold": [952, 148],
  "keep-at-mocks-hold": [890, 148],
  "wall-of-the-hold": [1054, 122],
  "mocks-tower": [950, 138],
  "old-keep": [988, 158],
  "rampart-gate": [876, 188],
  "rampart-way": [862, 232],
  "concourse-below-rampart-way": [826, 272],
  "cleft-below-rampart-way": [918, 236],
  "military-wharf": [996, 256],

  // Inland uplands north of the cliff & western heights (clear of NW Title Plaque!)
  "burial-field-on-malaz": [458, 166],
  "old-upper": [348, 286],

  // Upper slopes & central districts north of Malaz River
  lightings: [736, 298],
  "ekarial-family-manor": [666, 286],
  "well-of-plenty": [582, 260],
  "raven-hill-park": [464, 390],
  "old-city-wall": [536, 404],
  "centre-district": [644, 384],
  "jakani-square": [662, 338],
  "taks-shop": [590, 412],
  "fountain-square": [710, 444],
  "agaylas-shop": [798, 428],

  // Central waterfront, warehouses & articulated harbour piers
  "malaz-waterfront": [910, 348],
  "waterfront-warehouses": [924, 308],
  "golden-gyrfalcon": [892, 444],
  "twisted-pier": [990, 354],
  "centre-docks": [960, 404],
  "jetty-froth-wolf-approaches": [978, 450],

  // Five Malaz River stone & timber crossings (generous 88u spacing between eastern bridges!)
  "fourth-bridge": [268, 502],
  "admiral-bridge": [464, 496],
  "stonemasons-bridge": [648, 506],
  "old-stone-bridge": [798, 512],
  "bridge-to-centre-docks": [886, 512],

  // South of Malaz River: Deadhouse precinct, Old Quarter, Lower & Mouse Quarter
  deadhouse: [764, 604],
  "deadhouse-yard": [772, 636],
  "wrought-iron-gate": [810, 612],
  smileys: [900, 594],
  "kellanveds-office": [914, 560],
  coops: [848, 672],
  "private-dwelling": [874, 632],
  "oar-and-anchor": [944, 656],
  "obos-tower": [642, 658],
  "braven-tooths-house": [606, 720],
  "mossy-tors-commons": [536, 582],
  "southern-crescent": [584, 620],
  "mouse-quarter": [376, 648],
  "mouse-docks": [946, 718],
  // Placed directly ON the sculpted southern shoreline!
  "south-coast-2": [860, 856],

  // Harbour waters & outer islands
  "malaz-harbour": [1092, 412],
  "malaz-bay": [1160, 496],
  "mud-island": [1054, 524],
  "worm-island": [1144, 612],
  "old-lookout-isle": [1238, 330],
};

// Concise display labels from sheet wording.captions for 5 zoomed landmarks (fit 390px phone cleanly!)
const SHORT_PLACE_KEY = {
  "cleft-below-rampart-way": "place-cleft-short",
  "concourse-below-rampart-way": "place-concourse-short",
  "waterfront-warehouses": "place-warehouses-short",
  "kellanveds-office": "place-office-short",
  "wrought-iron-gate": "place-iron-gate-short",
};

// Key Tier-1 resting landmarks (minZoom: 1, major: true -> 14.8u; ALL clear of walls, quays, hachures & streets!)
const REST_SETTLEMENTS = {
  "rampart-way": { offset: [-16, 10], kind: "pass" },
  "military-wharf": { offset: [18, -12], kind: "port" },
  lightings: { offset: [12, 12], kind: "city" },
  "old-upper": { offset: [14, 4], kind: "temple" },
  "raven-hill-park": { offset: [0, -14], kind: "landmark" },
  "centre-district": { offset: [14, -10], kind: "city" },
  "agaylas-shop": { offset: [-14, -8], kind: "landmark" },
  "malaz-waterfront": { offset: [-16, -4], kind: "port" },
  "centre-docks": { offset: [-14, 4], kind: "port" },
  "admiral-bridge": { offset: [0, -21], kind: "landmark" },
  "stonemasons-bridge": { offset: [0, -21], kind: "landmark" },
  "old-stone-bridge": { offset: [0, -21], kind: "landmark" },
  smileys: { offset: [-16, -8], kind: "landmark" },
  coops: { offset: [-16, 12], kind: "landmark" },
  "obos-tower": { offset: [-16, 6], kind: "ruin" },
  "mouse-quarter": { offset: [0, -16], kind: "city" },
  "mouse-docks": { offset: [-16, 6], kind: "port" },
  "south-coast-2": { offset: [-14, 4], kind: "port" },
};

// Focal architectural complexes & sea anchorages titled boldly in places.titles (no duplicate pin label)
const TITLED_SETTLEMENTS = new Set(["mocks-hold", "deadhouse", "malaz-harbour", "malaz-bay"]);

// Secondary visited landmarks revealed cleanly at 268%-413% zoom (clear of walls, piers & shorelines!)
const ZOOM_SETTLEMENTS = {
  "keep-at-mocks-hold": { minZoom: 1.85, kind: "fortress", offset: [0, 21] },
  "wall-of-the-hold": { minZoom: 1.9, kind: "fortress", offset: [-12, 2] },
  "concourse-below-rampart-way": { minZoom: 2.0, kind: "landmark", offset: [0, 16] },
  "cleft-below-rampart-way": { minZoom: 2.15, kind: "pass", offset: [0, 12] },
  "well-of-plenty": { minZoom: 1.85, kind: "ruin", offset: [-14, -6] },
  "ekarial-family-manor": { minZoom: 2.1, kind: "landmark", offset: [-14, -8] },
  "burial-field-on-malaz": { minZoom: 1.8, kind: "ruin", offset: [14, 4] },
  "jakani-square": { minZoom: 1.95, kind: "landmark", offset: [14, -6] },
  "taks-shop": { minZoom: 2.15, kind: "landmark", offset: [-14, 6] },
  "fountain-square": { minZoom: 2.1, kind: "landmark", offset: [12, 8] },
  "golden-gyrfalcon": { minZoom: 1.9, kind: "landmark", offset: [-16, 4] },
  "waterfront-warehouses": { minZoom: 2.05, kind: "port", offset: [-12, 4] },
  "twisted-pier": { minZoom: 1.95, kind: "port", offset: [8, 16] },
  "jetty-froth-wolf-approaches": { minZoom: 1.85, kind: "port", offset: [10, 16] },
  "bridge-to-centre-docks": { minZoom: 1.9, kind: "landmark", offset: [8, 4] },
  "deadhouse-yard": { minZoom: 1.85, kind: "landmark", offset: [0, 9] },
  "kellanveds-office": { minZoom: 2.3, kind: "landmark", offset: [-10, -4] },
  "private-dwelling": { minZoom: 2.15, kind: "landmark", offset: [10, -4] },
  "braven-tooths-house": { minZoom: 2.0, kind: "landmark", offset: [-14, 8] },
  "mossy-tors-commons": { minZoom: 1.85, kind: "ruin", offset: [-14, -6] },
  "southern-crescent": { minZoom: 2.2, kind: "landmark", offset: [14, 6] },
  "oar-and-anchor": { minZoom: 2.15, kind: "landmark", offset: [18, 2] },
};

// Unvisited architectural zoom details (minZoom: 1.9..2.4, clear of walls & shorelines!)
const DETAIL_PLACES = {
  "mocks-tower": { minZoom: 2.0, kind: "fort", offset: [12, 4] },
  "old-keep": { minZoom: 2.35, kind: "fort", offset: [0, 20] },
  "rampart-gate": { minZoom: 1.9, kind: "fort", offset: [-14, 15] },
  "fourth-bridge": { minZoom: 1.9, kind: "bridge", offset: [-12, -16] },
  "old-city-wall": { minZoom: 2.0, kind: "fort", offset: [12, 4] },
  "wrought-iron-gate": { minZoom: 1.95, kind: "fort", offset: [8, -10] },
  "mud-island": { minZoom: 1.95, kind: "landmark", offset: [0, 44] },
  "worm-island": { minZoom: 2.15, kind: "landmark", offset: [0, 40] },
};

// Route-accessible anchor set used by climbTo()
const ANCHOR_SET = new Set([
  ...Object.keys(REST_SETTLEMENTS),
  ...TITLED_SETTLEMENTS,
  ...Object.keys(ZOOM_SETTLEMENTS),
]);

// Explicit canonical mapping for micro-places whose within_id points directly to malaz-city or malaz
const MICRO_PLACE_MAP = {
  // Deadhouse & Azath precinct
  "house-grounds": "deadhouse-yard",
  "front-of-the-house": "deadhouse-yard",
  "wall-at-kiskas-fall": "deadhouse-yard",
  "rear-mounds": "deadhouse-yard",
  "servants-entrance": "deadhouse-yard",
  "slate-walk": "deadhouse-yard",
  "street-outside-the-azath": "deadhouse-yard",
  "slope-below-the-gate": "deadhouse-yard",
  "wall-of-fog": "deadhouse-yard",
  "wrought-iron-gate": "deadhouse-yard",

  // Smiley's & Old Quarter waterfront
  "street-outside-smileys": "smileys",
  "intersection-at-smileys": "smileys",
  "nearest-shop-to-smileys": "smileys",
  "street-corners-near-smileys": "smileys",
  "alley-behind-smileys": "smileys",
  "alley-of-the-ambush-2": "smileys",

  // Coop's Hanged Man Inn & Seal's
  "street-outside-the-hanged-man": "coops",
  "street-outside-coops": "coops",
  "alley-behind-the-kitchen": "private-dwelling",
  "banaschars-room": "coops",
  "banaschars-cot": "coops",
  "door-to-banaschars-room": "coops",
  "back-street": "coops",
  "old-town": "coops",
  "way-of-the-eel": "coops",

  // Mock's Hold interior splits
  "harbour-parapet": "wall-of-the-hold",
  "east-wall-battlements": "wall-of-the-hold",
  "battlements-of-the-hold": "wall-of-the-hold",
  "parapet-in-the-captains-account": "wall-of-the-hold",
  "tribunal-chamber": "keep-at-mocks-hold",
  "antechamber-of-the-tribunal": "keep-at-mocks-hold",
  "main-keep": "keep-at-mocks-hold",
  "main-reception-hall": "keep-at-mocks-hold",
  "kellanveds-chambers": "keep-at-mocks-hold",
  "private-dining-room": "keep-at-mocks-hold",
  "upstairs-chamber": "keep-at-mocks-hold",

  // Rampart Way & cliff approaches
  "grinners-march": "rampart-way",
  "wet-steps": "rampart-way",
  "switchback-2": "rampart-way",
  "cormorant-road": "rampart-way",
  "cliff-stairs": "rampart-way",
  "waterfront-by-the-cliffs": "military-wharf",
  "goat-track": "cleft-below-rampart-way",
  "overlook-2": "military-wharf",

  // Lightings, Mock's family estate & Raven Hill
  "manor-house-district": "lightings",
  "abandoned-estate-courtyard": "well-of-plenty",
  "natural-cistern": "well-of-plenty",
  "abandoned-orchard": "well-of-plenty",
  "tambers-detour": "raven-hill-park",
  "raven-hill-park-wall": "raven-hill-park",
  "west-street-at-raven-hill": "raven-hill-park",
  "corpse-filled-street": "raven-hill-park",
  "kalams-pursuit-street": "raven-hill-park",
  "ambush-alley": "raven-hill-park",
  "street-by-raven-hill-park": "raven-hill-park",

  // Centre District, Reach Lane & Agayla's
  "reach-lane": "agaylas-shop",
  "streets-to-agaylas": "agaylas-shop",
  "coral-way": "agaylas-shop",
  "town-centre-v6": "centre-district",
  "market-esplanade": "centre-district",
  "malaz-market-square": "centre-district",
  "malaz-market-quarter": "centre-district",
  "street-by-the-open-shop": "centre-district",
  "stairs-to-jakani-square": "jakani-square",
  "toc-way": "centre-district",
  "unfamiliar-lanes": "centre-district",
  "fountain-of-poliel": "fountain-square",
  "tiny-misty-square": "fountain-square",
  "street-of-the-tinsmith": "fountain-square",
  "tinsmiths-shop-malaz": "fountain-square",
  "nerrus-public-shrine": "centre-district",

  // Waterfront, warehouses & docks
  "warehouse-district": "waterfront-warehouses",
  "foggy-warehouse-streets": "waterfront-warehouses",
  "government-warehouse-v6": "waterfront-warehouses",
  "front-way": "malaz-waterfront",
  "harbour-wall-v6": "malaz-waterfront",
  "street-leading-to-the-waterfront": "malaz-waterfront",
  "street-beyond-the-brawl": "malaz-waterfront",
  "wider-street-2": "malaz-waterfront",
  "alley-hellian-takes": "malaz-waterfront",
  "dead-end-alley": "malaz-waterfront",
  "sewer-ramp": "malaz-waterfront",
  "street-of-the-crushed-body": "malaz-waterfront",
  "narrow-lane-of-the-halberd-bearers": "malaz-waterfront",
  wharves: "centre-docks",
  "docks-of-malaz-city": "centre-docks",
  "escorts-route-through-the-crowd": "centre-docks",
  "road-to-malaz-docks": "centre-docks",
  "cobbled-way-from-the-pier": "centre-docks",
  "sea-walk": "centre-docks",
  "wharf-stairs": "centre-docks",
  "wharf-of-the-twisted": "twisted-pier",
  "pier-4": "twisted-pier",
  "public-pier": "centre-docks",
  "pier-of-the-latest-arrival": "centre-docks",
  "avarice-landing-pier": "centre-docks",

  // Bridges & Riverwalk
  "wooden-bridge-under-cartheron": "old-stone-bridge",
  "barricade-on-cartherons-bridge": "old-stone-bridge",
  "street-on-the-defenders-side": "old-stone-bridge",
  "alley-cartheron-takes": "old-stone-bridge",
  "urkos-bridge": "old-stone-bridge",
  "first-bridge": "old-stone-bridge",
  "stone-bridge-4": "old-stone-bridge",
  "stone-bridge-6": "stonemasons-bridge",
  "bridge-on-nedurians-walk": "old-stone-bridge",
  "grubs-first-bridge": "stonemasons-bridge",
  "wider-street": "old-stone-bridge",
  "alley-overlooking-stonemason-bridge": "stonemasons-bridge",
  "stone-channel-side": "stonemasons-bridge",
  "muddy-channel-where-dancer-falls": "stonemasons-bridge",
  "stone-lip-of-the-channel": "stonemasons-bridge",
  "road-by-the-channel": "stonemasons-bridge",
  riverwalk: "old-stone-bridge",
  "malaz-river": "admiral-bridge",
  "sunken-bank": "old-stone-bridge",

  // Mouse Quarter, Lower, Obo's, Mossy Tors, Old Upper & Outer Hills
  "poorest-quarters-v6": "mouse-quarter",
  "first-muddy-lane": "mouse-quarter",
  "riot-rooftops-v6": "mouse-quarter",
  "alley-during-the-riot": "mouse-quarter",
  "bottles-mouse-alley": "mouse-quarter",
  "bottles-street-to-the-docks": "mouse-docks",
  "bridge-near-apsalar": "admiral-bridge",
  "kalams-corner": "obos-tower",
  "kalams-angled-roof": "obos-tower",
  "kalams-tenement-roof": "obos-tower",
  "legana-breeds-street": "braven-tooths-house",
  "alley-of-shingle-stone-buildings": "obos-tower",
  "alley-behind-the-burning-inn": "southern-crescent",
  "third-storey-gable": "mossy-tors-commons",
  "alleys-of-the-hound-attack": "mossy-tors-commons",
  "rise-above-the-east-quarter": "mossy-tors-commons",
  "lane-of-the-serpent-attack": "mossy-tors-commons",
  "old-fieldstone-shack": "old-upper",
  "altar-quarter": "old-upper",
  "temple-walkway-v6": "old-upper",
  "roof-opposite-the-temple": "old-upper",
  "chimney-roof": "old-upper",
  "tents-of-hoods-followers": "burial-field-on-malaz",
  "black-tomb-on-malaz": "burial-field-on-malaz",
  "inland-hill-with-standing-stones": "burial-field-on-malaz",
  "hill-outside-malaz": "burial-field-on-malaz",
  "thorny-hillside-path": "burial-field-on-malaz",
  "hills-outside-malaz": "burial-field-on-malaz",
  "hills-beyond-the-grain-fields-of-malaz": "burial-field-on-malaz",
  "main-road-across-the-isle": "burial-field-on-malaz",
  "barren-southern-shore": "south-coast-2",
  "driftwood-cottage": "south-coast-2",
  "high-point-of-rock": "south-coast-2",
  "bare-hillside": "south-coast-2",
  "wet-beach-on-malaz": "south-coast-2",
  "south-where-nightchill-has-gone": "south-coast-2",
};

// Water anchorages & harbour-edge piers that legitimately embark directly onto open water
const WATER_PLACES = new Set(["malaz-harbour", "malaz-bay"]);
const SHORE_PIERS = new Set(["centre-docks", "jetty-froth-wolf-approaches", "twisted-pier", "military-wharf", "mouse-docks"]);

// ── 4. Plane Geometry Helpers for Organic Road-Carved Urban Blocks & Wall Barriers ──
function plateShape(pts, tint, { hatch, stroke = true, weight = 0.78 } = {}) {
  const closed = pts.length > 2 ? [...pts, pts[0]] : pts;
  return group(shape(pts, "facet", tint, hatch), stroke ? line(closed, weight, "wall") : null);
}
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
function polyCrossesLine(poly, linePts, minGap = 6.2) {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    if (distToLine(a, linePts) < minGap) return true;
    if (distToLine(lerp(a, b, 0.5), linePts) < minGap) return true;
    for (let j = 0; j < linePts.length - 1; j++) {
      if (segCross(a, b, linePts[j], linePts[j + 1])) return true;
    }
  }
  return distToLine(centroid(poly), linePts) < minGap + 2.5;
}
function clipHalfPlane(poly, origin, normal) {
  if (poly.length < 3) return [];
  const side = (p) => (p[0] - origin[0]) * normal[0] + (p[1] - origin[1]) * normal[1];
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) out.push(lerp(a, b, sa / (sa - sb || 1e-9)));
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
      const c = [((u0 + u1) * u[0] + (v0 + v1) * v[0]) / 2, ((u0 + u1) * u[1] + (v0 + v1) * v[1]) / 2];
      best = { area: w * h, c, ...(w >= h ? { u, v, long: w, short: h } : { u: v, v: u, long: h, short: w }) };
    }
  }
  return best;
}

function subdivideQuarter(outline, { goal = 960, gap = 3.4, bend = 0.72, seed = 7, skip = 0, hatch = "diagonal", kind = "district" } = {}) {
  const rnd = dice(seed);
  const out = [];
  function split(poly, depth) {
    const area = Math.abs(signed(poly));
    const f = orientedFrame(poly);
    if (!f || area < 95 || f.short < 9) return;
    if (area < goal * rnd(0.72, 1.44) || f.long < 22 || depth > 7) {
      if (skip > 0 && rnd() < skip) return;
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 72) {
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
      if (shrunk && Math.abs(signed(shrunk)) > 72) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
    }
  }
  split(facing(outline), 0);
  return out;
}

// ── 5. Natural Sculpted Coastline, Open Tidal Malaz River Channel & Seamless Estuary ──
// Silt-laden Malaz River carved directly as an open tidal water channel separating
// NORTH_MAINLAND_COAST and SOUTH_MAINLAND_COAST -> ZERO vertical seam or color mismatch in
// Parchment, Relief, OR monochrome Ink! Gently pinched to 12.2u at the 5 stone bridgeheads
// (so vertical bridge spans cross cleanly within strict.js) and flared wide at the harbour mouth.
const BRIDGE_XS = [268, 464, 648, 798, 886];
const RIVER_CENTER = smooth(
  [
    [-30, 534], [86, 524], [182, 512], [268, 502], [366, 496],
    [464, 496], [556, 502], [648, 506], [728, 510], [798, 512], [886, 512], [912, 513],
  ],
  10,
);
function variableRibbon(pts, widthFn) {
  const north = [], south = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    let nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const t = i / (pts.length - 1);
    const hw = widthFn(t, pts[i]) / 2;
    north.push([round(pts[i][0] + nx * hw), round(pts[i][1] + ny * hw)]);
    south.push([round(pts[i][0] - nx * hw), round(pts[i][1] - ny * hw)]);
  }
  return { north, south, poly: [...north, ...[...south].reverse()] };
}
const RIVER_RIB = variableRibbon(RIVER_CENTER, (t, [x]) => {
  const baseW = 16.5 + t * 5.5 + (x > 892 ? (x - 892) * 0.9 : 0);
  // Subtle stone bridgehead abutment pinch directly beneath each bridge deck (~9.4u span)
  let pinch = 1;
  for (const bx of BRIDGE_XS) {
    const dx = Math.abs(x - bx);
    if (dx < 20) {
      const k = Math.cos((dx / 20) * (Math.PI / 2));
      pinch = Math.min(pinch, 1 - 0.58 * k * k);
    }
  }
  return Math.max(9.2, baseW * pinch);
});
// Internal river water mask used ONLY for router barrier checks & urban-block keepout!
const RIVER_POLY = [
  ...RIVER_RIB.north,
  [934, 488],
  [948, 474],
  [954, 514],
  [948, 560],
  [934, 540],
  ...[...RIVER_RIB.south].reverse(),
];

// North & South mainland coastal polygons opening seamlessly into Malaz Harbour!
const NORTH_MAINLAND_COAST = [
  [-30, -30], [1004, -30], [1012, 4], [1028, 24], [1048, 44], [1062, 64],
  [1056, 88], [1082, 102], [1114, 118], [1144, 138], [1150, 166], [1132, 192],
  [1098, 208], [1052, 218], [1006, 228], [998, 246],
  // Dressed-stone north harbourfront seawall -> curved north estuary headland
  [992, 274], [982, 304], [968, 342], [962, 378], [958, 412], [954, 448], [944, 474],
  [930, 490],
  ...[...RIVER_RIB.north].reverse(),
];
const SOUTH_MAINLAND_COAST = [
  ...RIVER_RIB.south,
  [930, 536], [944, 554],
  // South waterfront seawall (Smiley's -> Oar & Anchor -> Mouse Docks)
  [950, 578], [952, 606], [954, 642], [954, 678], [950, 718], [942, 756],
  // Rocky southern shore curving SW directly through South coast of Malaz [860, 856]!
  [924, 788], [900, 818], [878, 840], [860, 856], [840, 876], [818, 906], [798, 940], [780, 990],
  [-30, 990],
];
const isOnMainland = (pt) => insidePoly(NORTH_MAINLAND_COAST, pt) || insidePoly(SOUTH_MAINLAND_COAST, pt);

// Sculpted organic rocky islands & harbour breakwaters (shifted NE breakwater clear of Military wharf!)
const OLD_LOOKOUT_ISLE = [
  [1190, 312], [1198, 298], [1214, 290], [1232, 294], [1248, 288], [1266, 298], [1278, 314],
  [1284, 330], [1278, 344], [1282, 356], [1266, 366], [1248, 374], [1230, 368], [1212, 372],
  [1196, 360], [1184, 346], [1188, 330],
];
const MUD_ISLAND = [
  [1018, 514], [1028, 504], [1044, 498], [1062, 502], [1078, 498], [1090, 510], [1092, 524],
  [1082, 536], [1068, 544], [1050, 542], [1034, 546], [1020, 538], [1014, 526],
];
const WORM_ISLAND = [
  [1118, 602], [1128, 590], [1146, 586], [1162, 594], [1174, 606], [1168, 620],
  [1156, 628], [1138, 626], [1124, 630], [1114, 616],
];
const NORTH_BREAKWATER = [
  [1126, 250], [1140, 248], [1156, 270], [1164, 300], [1154, 310], [1142, 302], [1136, 276],
];
const SOUTH_BREAKWATER = [
  [1054, 728], [1066, 734], [1064, 752], [1048, 774], [1034, 772], [1044, 748],
];
const HEADLAND_SHOAL = [
  [1132, 66], [1146, 54], [1164, 56], [1178, 66], [1172, 78], [1154, 84], [1138, 80],
];

// Northern limestone cliff rim (wide open gap x=798..902 so Rampart Way label & stair breathe!)
const CLIFF_WEST = smooth([[196, 224], [336, 214], [480, 218], [622, 222], [734, 218], [796, 212]], 10);
const CLIFF_EAST = smooth([[902, 210], [974, 202], [1042, 198], [1110, 194]], 8);

// Explicit solid barrier segments for Mock's Hold & Deadhouse Yard walls (enforced in router!)
const MOCKS_CURTAIN = [
  [824, 130], [892, 100], [978, 98], [1064, 110], [1082, 152], [1066, 186],
  [892, 188], // stops right of Rampart Gate [876, 188]
];
const MOCKS_CURTAIN_WEST = [
  [860, 186], // starts left of Rampart Gate [876, 188]
  [822, 178],
  [824, 130],
];
const DEADHOUSE_WALLS = [
  [[734, 576], [810, 576]], // North wall
  [[734, 576], [734, 652]], // West wall
  [[734, 652], [810, 652]], // South wall
  [[810, 576], [810, 604]], // East wall north of Iron gate
  [[810, 622], [810, 652]], // East wall south of Iron gate
];

// ── 6. Bespoke Architectural Engravings (Mock's Hold, Deadhouse, Bridges, Articulated Piers, Parks) ──
function drawBridge([cx, cy], height, width, { piers = true } = {}) {
  const hw = width / 2, hh = height / 2;
  const deck = box(cx - hw, cy - hh, width, height);
  const parts = [
    shape(deck.map(([x, y]) => [x + 1.8, y + 2.4]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([[cx - hw, cy - hh], [cx - hw, cy + hh]], 1.4, "wall"),
    line([[cx + hw, cy - hh], [cx + hw, cy + hh]], 1.4, "wall"),
  ];
  if (piers) {
    parts.push(
      plateShape([[cx - hw - 4.5, cy - 3], [cx - hw, cy - 5], [cx - hw, cy + 5], [cx - hw - 4.5, cy + 3]], PAL.masonry, { weight: 0.65 }),
      plateShape([[cx + hw + 4.5, cy - 3], [cx + hw, cy - 5], [cx + hw, cy + 5], [cx + hw + 4.5, cy + 3]], PAL.masonry, { weight: 0.65 }),
    );
  }
  return group(...parts);
}

// Articulated timber/stone harbour piers & slipways projecting cleanly over open water
function drawArticulatedPier([x0, y], length, width, { stone = false, lHead = 0, slipway = false } = {}) {
  const hw = width / 2;
  const x1 = x0 + length;
  const deck = box(x0, y - hw, length, width);
  const parts = [
    shape(deck.map(([x, py]) => [x + 2.2, py + 2.8]), "shade"),
    // Dressed-stone shore abutment block
    plateShape(box(x0 - 5, y - hw - 2, 10, width + 4), PAL.masonry, { weight: 0.85 }),
    // Articulated pier deck
    plateShape(deck, stone ? PAL.stoneLight : PAL.pierTimber, { weight: 0.85 }),
  ];
  // Cross-planking & piling ticks along pier length
  const step = stone ? 12 : 8;
  for (let px = x0 + 9; px < x1 - 4; px += step) {
    parts.push(line([[px, y - hw + 0.8], [px, y + hw - 0.8]], 0.45, "wall"));
  }
  if (lHead > 0) {
    const head = box(x1 - 11, y - hw - lHead, 11, width + lHead * 2);
    parts.push(plateShape(head, stone ? PAL.stoneLight : PAL.pierTimber, { weight: 0.85 }));
  }
  if (slipway) {
    // Sloped stone boat slipway beside pier
    const ramp = [[x0 - 2, y + hw + 3], [x0 + 24, y + hw + 5], [x0 + 24, y + hw + 13], [x0 - 2, y + hw + 14]];
    parts.push(
      plateShape(ramp, PAL.masonry, { weight: 0.7 }),
      line([[x0 + 6, y + hw + 4], [x0 + 6, y + hw + 13]], 0.45, "wall"),
      line([[x0 + 14, y + hw + 5], [x0 + 14, y + hw + 13]], 0.45, "wall"),
    );
  }
  return group(...parts);
}

// Organic ink-safe wooded park / grove (multi-lobed boundary + subtle diagonal hatch + clustered tree canopies!)
function drawEngravedPark(outline, trees, { walled = false, ruins = [] } = {}) {
  const parts = [
    plateShape(outline, PAL.parkGreen, { hatch: "diagonal", stroke: true, weight: walled ? 1.0 : 0.62 }),
  ];
  for (const [tx, ty, r] of trees) {
    // Clustered overlapping botanical tree-crown puffs (reads unmistakably as woodland in Ink & Parchment!)
    const lobes = [[0, 0, r * 0.88], [r * 0.45, -r * 0.25, r * 0.68], [-r * 0.42, r * 0.28, r * 0.64]];
    for (const [dx, dy, lr] of lobes) {
      parts.push(shape(ring(tx + dx + 1.1, ty + dy + 1.4, lr, lr * 0.92, 7), "shade"));
    }
    for (const [dx, dy, lr] of lobes) {
      parts.push(plateShape(ring(tx + dx, ty + dy, lr, lr * 0.92, 7), PAL.canopyDark, { weight: 0.55 }));
    }
  }
  for (const [rx, ry, rw, rh] of ruins) {
    parts.push(plateShape(box(rx, ry, rw, rh), PAL.ruinWall, { weight: 0.65 }));
  }
  return group(...parts);
}

// Copperplate limestone cliff escarpment + explicit 4-switchback Rampart Way stair
function drawCliffEscarpment() {
  const rnd = dice(103);
  const parts = [];
  const addSlope = (pts, baseLen) => {
    const foot = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const len = dist(a, b) || 1;
      let nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      if (ny < 0) { nx = -nx; ny = -ny; }
      return [round(p[0] + nx * (baseLen * 0.78)), round(p[1] + ny * (baseLen * 0.78))];
    });
    parts.push(shape([...pts, ...foot.reverse()], "shade"));
    parts.push(line(pts, 1.45, "wall"));
    const brow2 = pts.map(([x, y], i) => [x, round(y + 3.2 + (i % 3) * 0.5)]);
    parts.push(line(brow2, 0.55, "wall"));
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i + 1], p = pts[i];
      const len = dist(a, b) || 1;
      let nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      if (ny < 0) { nx = -nx; ny = -ny; }
      const d = baseLen * rnd(0.55, 1.22);
      const skew = rnd(-0.18, 0.18);
      const sx = nx + skew * ny, sy = ny - skew * nx;
      parts.push(line([p, [round(p[0] + sx * d), round(p[1] + sy * d)]], d > baseLen * 0.9 ? 0.68 : 0.45, "wall"));
    }
  };
  addSlope(CLIFF_WEST, 12.5);
  addSlope(CLIFF_EAST, 15.5);

  // Explicit four-switchback masonry stair carved into the cliff face for Rampart Way
  const stair = [[826, 272], [872, 254], [848, 240], [862, 232], [886, 214], [864, 200], [876, 188]];
  parts.push(
    shape(ribbon(stair, 6.4), "facet", PAL.stoneLight),
    line(stair, 1.15, "wall"),
  );
  for (let i = 0; i < stair.length - 1; i++) {
    const a = stair[i], b = stair[i + 1];
    const len = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    for (const t of [0.32, 0.66]) {
      const q = lerp(a, b, t);
      parts.push(line([[round(q[0] - nx * 2.8), round(q[1] - ny * 2.8)], [round(q[0] + nx * 2.8), round(q[1] + ny * 2.8)]], 0.55, "wall"));
    }
  }
  return group(...parts);
}

function drawMocksHold() {
  const fullPoly = [
    [824, 130], [892, 100], [978, 98], [1064, 110], [1082, 152], [1066, 186], [876, 188], [822, 178],
  ];
  const bastions = [
    [824, 130, 7.5], [892, 100, 7.8], [978, 98, 8.0], [1064, 110, 8.2],
    [1082, 152, 7.6], [1066, 186, 7.5], [822, 178, 7.2],
  ];
  const parts = [
    shape(fullPoly.map(([x, y]) => [x + 2.5, y + 3.5]), "shade"),
    plateShape(fullPoly, PAL.courtyard, { weight: 1.2 }),
    shape(ribbon(MOCKS_CURTAIN, 5.4), "metal", PAL.fortWall, "cross"),
    shape(ribbon(MOCKS_CURTAIN_WEST, 5.4), "metal", PAL.fortWall, "cross"),
  ];
  for (const [bx, by, r] of bastions) {
    parts.push(
      plateShape(ring(bx, by, r, r, 8), PAL.fortWall, { hatch: "cross" }),
      shape(ring(bx, by, r * 0.45, r * 0.45, 8), "roof", PAL.fortDark),
    );
  }
  // Rampart Gate twin barbican towers opening directly onto Rampart Way
  parts.push(
    plateShape(box(864, 181, 24, 14), PAL.fortWall, { hatch: "cross" }),
    plateShape(box(872, 181, 8, 14), PAL.stoneLight, { stroke: false }),
  );
  // Keep at Mock's Hold (rounded grey stone keep)
  parts.push(
    shape(ring(892, 150, 20, 15, 12), "shade"),
    plateShape(ring(890, 148, 19, 14, 12), PAL.masonry, { hatch: "cross", weight: 1.0 }),
    shape(ring(890, 148, 10.5, 8, 10), "roof", PAL.fortRoof, "diagonal"),
    // Mock's Tower (tall bell tower)
    plateShape(ring(950, 138, 10, 10, 10), PAL.fortWall, { hatch: "cross" }),
    shape(ring(950, 138, 5.0, 5.0, 8), "roof", PAL.fortDark),
    // Old Keep stables wing (cleanly spaced so Old Keep label sits well above south wall!)
    plateShape(box(970, 150, 36, 15), PAL.masonry, { hatch: "horizontal" }),
    // Wall of Mock's Hold harbour parapet & Mock's Vane iron finial
    line([[1058, 162], [1058, 144]], 1.4, "wall"),
    shape([[1058, 144], [1071, 141], [1067, 148], [1058, 150]], "metal", PAL.fortDark),
  );
  return group(...parts);
}

function drawDeadhousePrecinct() {
  const yard = [[734, 576], [810, 576], [810, 652], [734, 652]];
  const house = [[750, 590], [778, 590], [778, 618], [750, 618]];
  const slateWalk = [[826, 612], [810, 612], [788, 613], [778, 604]];
  const parts = [
    plateShape(yard, PAL.parkGreen, { hatch: "diagonal", stroke: false }),
    // Solid north, west, south, and split-east Deadhouse perimeter stone walls (ONLY Iron gate opens east!)
    ...DEADHOUSE_WALLS.map((seg) => line(seg, 1.85, "wall")),
    // Arched Iron Gate piers flanking [810, 612]
    plateShape(box(807, 601, 6, 5), PAL.fortWall, { weight: 0.7 }),
    plateShape(box(807, 620, 6, 5), PAL.fortWall, { weight: 0.7 }),
    // Pure monochrome-safe flagstone slate walk (NO `deck` brown tint in Ink!)
    shape(ribbon(slateWalk, 3.0), "facet", PAL.stoneLight),
    line(slateWalk, 0.72, "wall"),
    // The Deadhouse Azath building (warm masonry with dark pitched roof)
    shape(house.map(([x, y]) => [x + 2, y + 2.6]), "shade"),
    plateShape(house, PAL.azathRoof, { hatch: "cross", weight: 1.0 }),
    // Overgrown mounds & dark yard trees tucked cleanly into yard corners (leaving central-south lawn clear for Deadhouse yard label!)
    plateShape(ring(745, 640, 5.2, 4.2, 8), PAL.azathWall, { weight: 0.55 }),
    plateShape(ring(798, 640, 5.0, 4.0, 8), PAL.azathWall, { weight: 0.55 }),
    plateShape(ring(794, 588, 5.8, 4.8, 8), PAL.canopyDark, { weight: 0.55 }),
  ];
  return group(...parts);
}

function drawParksAndCivic() {
  const parts = [];

  // 1. All 4 engraved parks/groves (genuinely irregular multi-lobed silhouettes + clustered woodland canopies!)
  // Raven Hill Park (clear central clearing for label, perimeter woodland clusters, ZERO floating black wall!)
  const ravenPoly = smooth(
    [[418, 352], [448, 338], [472, 348], [504, 354], [520, 382], [508, 404], [496, 426], [462, 434], [430, 422], [408, 406], [404, 376]],
    6,
    true,
  );
  parts.push(
    drawEngravedPark(
      ravenPoly,
      [[426, 364, 6.8], [488, 360, 7.0], [500, 396, 7.2], [434, 408, 6.6], [472, 418, 6.4]],
      { walled: true },
    ),
  );
  // Mossy Tors Commons (irregular indented meadow + clustered birches + ruins)
  const mossyPoly = smooth(
    [[496, 560], [524, 544], [548, 552], [574, 558], [578, 584], [556, 606], [528, 610], [502, 598], [490, 578]],
    6,
    true,
  );
  parts.push(
    drawEngravedPark(
      mossyPoly,
      [[512, 576, 5.8], [556, 568, 6.0], [534, 596, 5.5]],
      { ruins: [[524, 562, 11, 7], [546, 584, 12, 7]] },
    ),
  );
  // Western upland grove above Old Upper (irregular indented woodland silhouette!)
  const westGrove = smooth(
    [[172, 260], [198, 240], [226, 248], [258, 244], [272, 268], [256, 294], [234, 308], [202, 298], [176, 292], [166, 276]],
    6,
    true,
  );
  parts.push(drawEngravedPark(westGrove, [[192, 268, 6.8], [226, 258, 7.2], [248, 278, 6.5], [212, 288, 6.2]]));
  // Southern coastal thicket behind Lower & South coast (irregular coastal woodland!)
  const southGrove = smooth(
    [[542, 804], [574, 788], [608, 796], [640, 794], [658, 818], [634, 844], [598, 850], [568, 838], [542, 830], [534, 816]],
    6,
    true,
  );
  parts.push(drawEngravedPark(southGrove, [[566, 814, 6.6], [602, 806, 7.0], [634, 820, 6.5], [588, 832, 6.2]]));

  // Organic western farmstead terraces & cottages (replaces stark boxes!)
  const westPlots = [
    [[108, 424], [134, 418], [138, 438], [112, 444]],
    [[144, 422], [174, 416], [178, 442], [148, 446]],
    [[122, 452], [156, 448], [158, 468], [124, 470]],
    [[124, 560], [152, 554], [156, 576], [128, 582]],
    [[160, 558], [186, 554], [190, 582], [164, 586]],
    [[128, 672], [158, 666], [162, 690], [132, 694]],
    [[166, 668], [190, 664], [194, 694], [168, 696]],
  ];
  for (const fp of westPlots) {
    parts.push(plateShape(fp, PAL.quarterBlock, { hatch: "diagonal", weight: 0.45 }));
  }

  // 2. Articulated Timber & Stone Harbour Piers and Slipways (replaces comb-tooth coast notches!)
  parts.push(
    drawArticulatedPier([998, 256], 46, 12, { stone: true }),                     // Military Wharf (flat top leaves clear sea above!)
    drawArticulatedPier([986, 286], 42, 10, { stone: true }),                     // Imperial Docks
    drawArticulatedPier([964, 354], 64, 11, { stone: false, slipway: true }),     // Pier of the Twisted
    drawArticulatedPier([958, 404], 64, 14, { stone: true, lHead: 5 }),           // Centre Docks Main Pier
    drawArticulatedPier([954, 450], 58, 11, { stone: false, lHead: 4 }),          // Froth Wolf's Jetty
    drawArticulatedPier([952, 592], 38, 10, { stone: false }),                    // Smiley's Quay
    drawArticulatedPier([954, 636], 42, 10, { stone: false }),                    // South Waterfront Pier
    drawArticulatedPier([952, 676], 48, 10, { stone: false }),                    // Lower Dock Pier
    drawArticulatedPier([948, 718], 66, 13, { stone: true, slipway: true }),      // Mouse Docks
  );

  // 3. Iconic Civic Landmarks
  // Smiley's Tavern waterfront corner complex & upper office wing
  parts.push(
    shape(box(890, 585, 24, 20), "shade"),
    plateShape(box(888, 583, 24, 20), PAL.masonry, { hatch: "diagonal", weight: 0.95 }),
    plateShape(box(906, 554, 15, 12), PAL.fortRoof, { weight: 0.75 }),
  );
  // Coop's Hanged Man Inn & Seal's House behind it
  parts.push(
    shape(box(836, 664, 26, 18), "shade"),
    plateShape(box(834, 662, 26, 18), PAL.masonry, { hatch: "diagonal", weight: 0.9 }),
    plateShape(box(866, 626, 16, 12), PAL.stoneLight, { weight: 0.75 }),
  );
  // Golden Gyrfalcon, Agayla's Shop & Oar and Anchor (waterfront quay tavern!)
  parts.push(
    plateShape(box(880, 436, 24, 16), PAL.masonry, { hatch: "horizontal", weight: 0.85 }),
    plateShape(box(790, 422, 16, 12), PAL.stoneLight, { weight: 0.8 }),
    plateShape(box(932, 650, 18, 12), PAL.stoneLight, { weight: 0.8 }),
  );
  // Obo's Tower (round stone tower)
  parts.push(
    shape(ring(644, 660, 11.5, 11.5, 12), "shade"),
    plateShape(ring(642, 658, 11, 11, 12), PAL.masonry, { hatch: "cross", weight: 0.95 }),
    shape(ring(642, 658, 5.5, 5.5, 10), "roof", PAL.fortRoof),
  );
  // Well of Plenty / Mock's Family Estate courtyard & E'Karial Family Manor
  parts.push(
    plateShape(box(564, 246, 36, 26), PAL.courtyard, { weight: 0.9 }),
    plateShape(ring(582, 260, 5.2, 5.2, 8), PAL.fortWall, { weight: 0.7 }),
    plateShape(box(650, 276, 32, 20), PAL.masonry, { hatch: "horizontal", weight: 0.85 }),
  );
  // Jakani Square & Fountain Square civic plazas
  parts.push(
    plateShape(ring(662, 338, 14, 11, 8), PAL.courtyard, { weight: 0.8 }),
    plateShape(ring(710, 444, 11, 11, 10), PAL.courtyard, { weight: 0.8 }),
    plateShape(ring(710, 444, 3.8, 3.8, 8), PAL.masonry, { weight: 0.6 }),
  );
  // Subtle low stepped ruin stones for Old City Wall (zoom-2.0 landmark, NO floating black bar!)
  parts.push(
    plateShape(box(530, 396, 12, 6), PAL.ruinWall, { weight: 0.6 }),
    plateShape(box(532, 408, 10, 6), PAL.ruinWall, { weight: 0.6 }),
  );
  // Abandoned Burial Field barrow mounds
  for (const [bx, by, rx, ry] of [[440, 160, 11, 7], [472, 158, 13, 8], [456, 176, 10, 6.5]]) {
    parts.push(plateShape(ring(bx, by, rx, ry, 10), PAL.cliffStone, { weight: 0.6 }));
  }
  // Old Lookout Isle watchtower, shoal reef rings & Harbour breakwater mole towers
  parts.push(
    plateShape(ring(1236, 330, 7.5, 7.5, 10), PAL.fortWall, { hatch: "cross" }),
    shape(ring(1236, 330, 3.2, 3.2, 8), "roof", PAL.fortDark),
    line([...ring(1236, 330, 58, 52, 18), ring(1236, 330, 58, 52, 18)[0]], 0.48, "canal"),
    line([...ring(1054, 522, 42, 26, 16), ring(1054, 522, 42, 26, 16)[0]], 0.45, "canal"),
    line([...ring(1144, 608, 36, 25, 14), ring(1144, 608, 36, 25, 14)[0]], 0.45, "canal"),
    plateShape(ring(1154, 302, 5.2, 5.2, 8), PAL.masonry, { hatch: "cross" }),
    plateShape(ring(1058, 738, 5.0, 5.0, 8), PAL.masonry, { hatch: "cross" }),
  );
  // Waterfront warehouse rows tucked strictly EAST of Front Way along inner harbourfront seawall (ZERO road/route overlap!)
  for (const [wx, wy, ww, wh] of [[942, 286, 26, 11], [938, 303, 26, 11], [934, 322, 24, 11], [930, 366, 22, 14]]) {
    parts.push(plateShape(box(wx, wy, ww, wh), PAL.masonry, { hatch: "horizontal", weight: 0.72 }));
  }
  // Delicate mid-channel current ticks inside the open tidal Malaz River channel (banks come seamlessly from land.coast!)
  for (const [x0, x1, k] of [[70, 238, 0.25], [298, 434, -0.25], [496, 618, 0.25], [678, 768, -0.25], [826, 858, 0.2]]) {
    const seg = [];
    for (let i = 0; i < RIVER_CENTER.length; i++) {
      const p = RIVER_CENTER[i];
      if (p[0] < x0 || p[0] > x1) continue;
      const b = k > 0 ? RIVER_RIB.north[i] : RIVER_RIB.south[i];
      seg.push(lerp(p, b, Math.abs(k)).map(round));
    }
    if (seg.length > 1) parts.push(line(seg, 0.42, "canal"));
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

function buildFurniture() {
  const [tx, ty, tw, th] = TITLE_BOX;
  const [kx, ky, kw, kh] = KEY_BOX;
  return group(
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    // Row 1: Cliff hold & rampart — dark fortified curtain wall with twin corner bastions!
    shape(box(kx + 18, ky + 45, 24, 5.5), "metal", PAL.fortWall, "cross"),
    plateShape(ring(kx + 19, ky + 47.8, 4.4, 4.4, 8), PAL.fortWall, { hatch: "cross" }),
    plateShape(ring(kx + 41, ky + 47.8, 4.4, 4.4, 8), PAL.fortWall, { hatch: "cross" }),
    shape(ring(kx + 19, ky + 47.8, 2.0, 2.0, 6), "roof", PAL.fortDark),
    shape(ring(kx + 41, ky + 47.8, 2.0, 2.0, 6), "roof", PAL.fortDark),
    // Row 2: Azath & civic masonry — light/medium warm stone civic building with courtyard inset (distinct in Ink!)
    plateShape(box(kx + 18, ky + 63, 24, 13), PAL.masonry, { hatch: "horizontal", weight: 0.85 }),
    plateShape(box(kx + 24, ky + 66.5, 12, 6), PAL.courtyard, { weight: 0.6 }),
    // Row 3: Quays, piers & bridges — articulated timber/stone pier deck with cross-plank ticks!
    plateShape(box(kx + 18, ky + 87, 24, 9), PAL.pierTimber, { weight: 0.9 }),
    line([[kx + 18, ky + 87], [kx + 42, ky + 87]], 1.2, "wall"),
    line([[kx + 18, ky + 96], [kx + 42, ky + 96]], 1.2, "wall"),
    line([[kx + 23, ky + 87.6], [kx + 23, ky + 95.4]], 0.5, "wall"),
    line([[kx + 29, ky + 87.6], [kx + 29, ky + 95.4]], 0.5, "wall"),
    line([[kx + 35, ky + 87.6], [kx + 35, ky + 95.4]], 0.5, "wall"),
    // Row 4: Estimated urban quarters — irregular hatched urban block pair
    plateShape([[kx + 17, ky + 108], [kx + 28, ky + 107], [kx + 27, ky + 119], [kx + 17, ky + 118]], PAL.quarterBlock, { hatch: "diagonal", weight: 0.65 }),
    plateShape([[kx + 31, ky + 108], [kx + 42, ky + 110], [kx + 41, ky + 119], [kx + 30, ky + 118]], PAL.quarterBlock, { hatch: "diagonal", weight: 0.65 }),
    // Engraved wind compass rose in open NE bay
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 34, { kind: "wind" }),
    northGlyph(COMPASS_AT, 34),
  );
}

// ── 7. Terrain, Barrier-Safe Street Network & Organic Road-Carved Urban Quarters ──
function buildLand() {
  const coast = [
    NORTH_MAINLAND_COAST,
    SOUTH_MAINLAND_COAST,
    OLD_LOOKOUT_ISLE,
    MUD_ISLAND,
    WORM_ISLAND,
    NORTH_BREAKWATER,
    SOUTH_BREAKWATER,
    HEADLAND_SHOAL,
  ];

  const hills = [
    [[54, 248], [116, 232], [174, 254]],
    [[48, 378], [110, 360], [166, 388]],
    [[52, 578], [114, 560], [170, 590]],
    [[58, 742], [140, 724], [218, 756]],
    [[96, 858], [196, 842], [292, 868]],
    [[346, 874], [456, 858], [558, 878]],
    [[430, 82], [528, 70], [622, 86]],
    [[648, 80], [736, 68], [804, 84]],
  ];

  const marshes = [
    [[1024, 514], [1062, 506], [1084, 522], [1066, 538], [1030, 534]],
    [[716, 534], [760, 530], [782, 540], [768, 552], [724, 548]],
  ];

  // Strictly barrier-respecting street & bridge network:
  // - ZERO roads cross solid Deadhouse walls (single entry strictly through Iron Gate [810, 612]!)
  // - ZERO roads cross solid Mock's Hold curtain wall (single entry strictly through Rampart Gate [876, 188]!)
  // - ZERO roads cross Malaz River except the 5 exact straight north-south bridge spans!
  // - ZERO roads bisect Raven Hill Park's wooded canopy (skirting cleanly around its stone park wall!)
  const roads = [
    // 0. Rampart Way four-switchback cliff stair -> Rampart Gate -> Hold Interior
    {
      kind: "highway",
      points: [
        [826, 272], [872, 254], [848, 240], [862, 232], [886, 214], [864, 200], [876, 188],
        [884, 166], [890, 148], [952, 148], [1018, 134], [1054, 122],
      ],
    },
    // 1. Cliff-top Flint Road west from Rampart Gate terrace (outside west curtain!) -> Burial Field -> Old Upper -> west countryside
    {
      kind: "road",
      points: [
        [864, 204], [806, 204], [696, 174], [574, 166], [458, 166], [378, 214], [348, 286],
        [244, 326], [138, 344], [54, 356],
      ],
    },
    // 2. Lightings & Upper Terrace Avenue (Old Upper -> Well of Plenty -> E'Karial -> Lightings -> Concourse -> Military Wharf)
    {
      kind: "avenue",
      points: [
        [348, 286], [462, 272], [582, 260], [666, 286], [736, 298], [826, 272],
        [914, 258], [964, 256], [996, 256],
      ],
    },
    // 3. Cleft Spur below Rampart Way
    { kind: "track", points: [[862, 232], [890, 234], [918, 236], [964, 256]] },
    // 4. Front Way / Central Waterfront Boulevard (curves cleanly WEST of all 4 warehouse footprints — ZERO overlap!)
    {
      kind: "avenue",
      points: [
        [996, 256], [960, 272], [930, 282], [924, 308], [910, 348], [918, 384], [960, 404],
        [926, 428], [892, 444], [886, 484],
      ],
    },
    // 5. Articulated Pier Approaches (Twisted Pier & Froth Wolf's Jetty, strictly inside seawall until stepping onto pier!)
    { kind: "street", points: [[910, 348], [954, 354], [990, 354]] },
    { kind: "street", points: [[892, 444], [946, 450], [978, 450]] },
    { kind: "street", points: [[960, 404], [946, 428], [946, 450]] },
    // 6. Central East-West Market & Reach Lane Avenue (skirts SOUTH edge of Raven Hill Park, never cutting canopy!)
    {
      kind: "avenue",
      points: [
        [348, 286], [380, 366], [404, 434], [464, 446], [536, 434], [590, 412],
        [644, 384], [724, 406], [798, 428], [852, 438], [892, 444],
      ],
    },
    // 6b. Raven Hill Park pedestrian spur from south gate [464, 446] to park heart [464, 390]
    { kind: "lane", points: [[464, 446], [464, 390]] },
    // 7. Jakani Square & Grinner's March North-South Spine (Lightings -> Jakani -> Centre District -> Fountain Square -> North bank Stonemason's)
    {
      kind: "avenue",
      points: [
        [736, 298], [698, 318], [662, 338], [644, 384], [680, 418], [710, 444], [684, 474], [648, 482],
      ],
    },
    // 8. Concourse -> Cormorant Road -> Agayla's -> North bank Old Stone Bridge
    {
      kind: "street",
      points: [[826, 272], [824, 344], [810, 390], [798, 428], [798, 486]],
    },
    // 9. North Riverwalk strictly on the NORTH bank (well above river water, joining all 5 north bridgeheads!)
    {
      kind: "street",
      points: [[268, 482], [368, 474], [464, 474], [556, 476], [648, 482], [726, 484], [798, 486], [886, 484]],
    },
    // 10. Five exact straight North-South Bridge Spans crossing Malaz River strictly on bridge decks!
    { kind: "street", points: [[268, 482], [268, 502], [268, 524]] },
    { kind: "avenue", points: [[464, 446], [464, 474], [464, 496], [464, 520]] },
    { kind: "avenue", points: [[648, 482], [648, 506], [648, 532]] },
    { kind: "avenue", points: [[798, 486], [798, 512], [798, 540]] },
    { kind: "avenue", points: [[886, 484], [886, 512], [886, 544]] },
    // 11. South Riverwalk strictly on the SOUTH bank (joining all 5 south bridgeheads clear of river water!)
    {
      kind: "street",
      points: [[268, 524], [366, 520], [464, 520], [556, 528], [648, 532], [728, 540], [798, 540], [886, 544]],
    },
    // 12. South Bridgehead of Bridge-to-Centre-Docks -> Smiley's -> Oar & Anchor -> Mouse Docks -> South Coast [860, 856]!
    {
      kind: "avenue",
      points: [
        [886, 544], [892, 572], [900, 594], [924, 628], [944, 656], [946, 688],
        [946, 718], [932, 766], [904, 810], [860, 856],
      ],
    },
    // 13. Smiley's -> Wu's Office spur
    { kind: "lane", points: [[900, 594], [914, 560]] },
    // 14. Old Quarter Street OUTSIDE the east, south & west Deadhouse walls (runs cleanly east at x=858 so Iron Gate breathes!)
    {
      kind: "street",
      points: [
        [798, 540], [852, 550], [858, 612], [854, 658], [848, 672],
        [818, 668], [726, 666], [642, 658],
      ],
    },
    // 14b. SOLE Deadhouse entry spur passing strictly through Iron Gate [810, 612] -> Deadhouse [764, 604] & Yard [772, 636]!
    { kind: "lane", points: [[858, 612], [810, 612], [786, 616], [764, 604]] },
    { kind: "lane", points: [[786, 616], [772, 636]] },
    // 15. Smiley's -> Seal's House -> Coop's Hanged Man Inn -> Oar & Anchor / Mouse Docks
    { kind: "street", points: [[900, 594], [886, 612], [874, 632], [848, 672]] },
    { kind: "street", points: [[848, 672], [904, 674], [944, 656]] },
    { kind: "street", points: [[848, 672], [898, 696], [946, 718]] },
    // 16. Stonemason's South -> Mossy Tors -> Southern Crescent -> Obo's Tower -> Braven Tooth's -> South Coast [860, 856]
    {
      kind: "avenue",
      points: [
        [648, 532], [596, 554], [536, 582], [584, 620], [642, 658],
        [606, 720], [684, 782], [776, 824], [860, 856],
      ],
    },
    // 17. Admiral Bridge South -> Mouse Quarter -> Braven Tooth's -> Coop's
    { kind: "avenue", points: [[464, 520], [430, 588], [376, 648]] },
    { kind: "street", points: [[464, 520], [500, 554], [536, 582]] },
    { kind: "street", points: [[376, 648], [492, 686], [606, 720], [732, 704], [848, 672]] },
    // 18. Old Upper -> Fourth Bridge -> Mouse Quarter -> West countryside & South Coast
    { kind: "road", points: [[348, 286], [286, 392], [268, 482]] },
    { kind: "road", points: [[268, 524], [276, 594], [376, 648], [488, 744], [644, 826], [768, 862], [860, 856]] },
    { kind: "track", points: [[376, 648], [246, 658], [136, 650], [58, 636]] },
    // 19. Well of Plenty -> North Raven Hill -> Centre District & Jakani Square links
    { kind: "street", points: [[582, 260], [532, 326], [536, 434]] },
    { kind: "street", points: [[666, 286], [664, 314], [662, 338]] },
    // 20. Concourse -> Waterfront Warehouses (joins Front Way north of warehouse row so west label pocket stays road-free!)
    { kind: "street", points: [[826, 272], [878, 278], [930, 282]] },
    { kind: "lane", points: [[710, 444], [754, 438], [798, 428]] },
  ];

  // Organic urban district block fabrics carved strictly clear of roads (generous 7.2u clearance so routes never clip corners!)
  const quarters = [
    // Lightings hillside villas
    { poly: [[596, 248], [812, 244], [816, 328], [696, 330], [594, 302]], goal: 1020, seed: 11, hatch: "horizontal", skip: 0.1 },
    // Old Upper estates (expanded slightly west for balance!)
    { poly: [[252, 246], [448, 242], [438, 340], [268, 346]], goal: 1080, seed: 17, hatch: "horizontal", skip: 0.14 },
    // Centre District & Market blocks
    { poly: [[548, 320], [812, 328], [816, 472], [548, 470]], goal: 720, seed: 23, hatch: "diagonal", skip: 0.05 },
    // Waterfront district north of river
    { poly: [[834, 314], [948, 322], [942, 470], [826, 474]], goal: 680, seed: 29, hatch: "diagonal", skip: 0.08 },
    // Western Central blocks beside Raven Hill Park
    { poly: [[232, 356], [404, 352], [442, 464], [224, 470]], goal: 860, seed: 31, hatch: "diagonal", skip: 0.1 },
    // Old Quarter dense blocks around Smiley's & Coop's
    { poly: [[828, 548], [942, 550], [940, 728], [802, 742], [758, 672]], goal: 640, seed: 37, hatch: "diagonal", skip: 0.05 },
    // Lower district around Obo's Tower & Braven Tooth's
    { poly: [[564, 616], [728, 616], [754, 754], [552, 766]], goal: 740, seed: 43, hatch: "diagonal", skip: 0.08 },
    // Mouse Quarter dense narrow-lane tenements (extended slightly west for balanced massing!)
    { poly: [[210, 536], [504, 534], [534, 748], [244, 742], [196, 646]], goal: 680, seed: 53, hatch: "diagonal", skip: 0.07 },
  ];

  const keepOuts = [
    [SPOT["mocks-hold"], 114],
    [SPOT["rampart-way"], 40],
    [SPOT["concourse-below-rampart-way"], 28],
    [SPOT["raven-hill-park"], 64],
    [SPOT.deadhouse, 54],
    [SPOT["deadhouse-yard"], 44],
    [SPOT["mossy-tors-commons"], 44],
    [SPOT["well-of-plenty"], 32],
    [SPOT["ekarial-family-manor"], 28],
    [SPOT.lightings, 28],
    [SPOT["centre-district"], 26],
    [[694, 374], 34], // clear pocket for resting "Centre District" label!
    [[774, 310], 28], // clear pocket for resting "Lightings" label!
    [SPOT["jakani-square"], 24],
    [SPOT["fountain-square"], 22],
    [SPOT["obos-tower"], 24],
    [SPOT.smileys, 24],
    [SPOT.coops, 24],
    [SPOT["golden-gyrfalcon"], 22],
    [SPOT["agaylas-shop"], 18],
    [SPOT["waterfront-warehouses"], 34],
    [SPOT["centre-docks"], 28],
    [SPOT["mouse-docks"], 28],
    [SPOT["military-wharf"], 28],
  ];

  const blocks = [];
  for (const q of quarters) {
    for (const b of subdivideQuarter(q.poly, q)) {
      const c = centroid(b.points);
      if (!isOnMainland(c)) continue;
      if (b.points.some((p) => !isOnMainland(p))) continue;
      if (insidePoly(RIVER_POLY, c) || distToLine(c, RIVER_CENTER) < 30) continue;
      if (distToLine(c, CLIFF_WEST) < 22 || distToLine(c, CLIFF_EAST) < 22) continue;
      if (keepOuts.some(([pt, r]) => dist(c, pt) < r)) continue;
      if (roads.some((r) => polyCrossesLine(b.points, r.points, r.kind === "avenue" || r.kind === "highway" ? 7.4 : 6.0))) continue;
      blocks.push(b);
    }
  }

  // Distinct Burial Field cemetery enclosure & Concourse civic square
  blocks.push(
    { points: box(424, 146, 68, 40).map((p) => p.map(round)), kind: "cemetery", hatch: "cross" },
    { points: box(812, 260, 28, 22).map((p) => p.map(round)), kind: "civic", hatch: "none" },
  );

  // `forests: []` because all 4 parks render as crisp ink-safe engraved parks in geography.structures!
  return { coast, lakes: [], rivers: [], ridges: [], hills, forests: [], deserts: [], marshes, blocks, roads };
}

function buildScene() {
  return tidy(
    group(
      drawCliffEscarpment(),
      drawMocksHold(),
      drawDeadhousePrecinct(),
      drawBridge(SPOT["fourth-bridge"], 18, 12, { piers: false }),
      drawBridge(SPOT["admiral-bridge"], 20, 14, { piers: true }),
      drawBridge(SPOT["stonemasons-bridge"], 20, 14, { piers: true }),
      drawBridge(SPOT["old-stone-bridge"], 20, 14, { piers: true }),
      drawBridge(SPOT["bridge-to-centre-docks"], 18, 12, { piers: false }),
      drawParksAndCivic(),
      buildFurniture(),
    ),
  );
}

// ── 8. Strict Barrier-Checked Street & Bridge Router (ZERO wall/water/block cutting!) ──
const INTACT_WALL_SEGS = [...DEADHOUSE_WALLS];
for (let i = 0; i < MOCKS_CURTAIN.length - 1; i++) INTACT_WALL_SEGS.push([MOCKS_CURTAIN[i], MOCKS_CURTAIN[i + 1]]);
for (let i = 0; i < MOCKS_CURTAIN_WEST.length - 1; i++) INTACT_WALL_SEGS.push([MOCKS_CURTAIN_WEST[i], MOCKS_CURTAIN_WEST[i + 1]]);

function crossesWallOrWater(a, b) {
  for (const [w1, w2] of INTACT_WALL_SEGS) {
    if (segCross(a, b, w1, w2)) return true;
  }
  // Check river crossing: allowed ONLY vertically along one of the 5 bridge decks!
  const steps = Math.max(2, Math.ceil(dist(a, b) / 4));
  for (let k = 1; k < steps; k++) {
    const p = lerp(a, b, k / steps);
    if (insidePoly(RIVER_POLY, p)) {
      const onBridge = BRIDGE_XS.some((bx) => Math.abs(p[0] - bx) <= 8);
      if (!onBridge) return true;
    }
  }
  return false;
}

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
      const steps = i ? Math.max(1, Math.ceil(dist(pts[i - 1], q) / 8)) : 1;
      for (let k = 0; k < steps; k++) {
        const at = i ? lerp(pts[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, lineId });
        links.push([]);
        if (i || k) addLink(nodes.length - 2, nodes.length - 1, dist(nodes[nodes.length - 2].at, at));
      }
    });
  });
  // Tight 11u cross-road snap strictly guarded by barrier check (ZERO wall/river jumping!)
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineId === nodes[j].lineId) continue;
      const d = dist(nodes[i].at, nodes[j].at);
      if (d < 11 && !crossesWallOrWater(nodes[i].at, nodes[j].at)) addLink(i, j, d);
    }
  }
  const nearest = (p) => {
    let best = 0, bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = dist(p, nodes[i].at);
      if (d < bestD && !crossesWallOrWater(p, nodes[i].at)) {
        bestD = d;
        best = i;
      }
    }
    return best;
  };
  const polyLen = (pts) => pts.reduce((s, p, i) => s + (i ? dist(pts[i - 1], p) : 0), 0);

  function walk(a, b) {
    // First honor any single continuous barrier-safe road polyline joining both endpoints directly
    for (const r of land.roads) {
      if (["wall", "sealane", "canal"].includes(r.kind)) continue;
      const pts = r.points;
      if (distToLine(a, pts) > 9 || distToLine(b, pts) > 9) continue;
      let ia = 0, ib = 0, da = Infinity, db = Infinity;
      pts.forEach((p, idx) => {
        const d1 = dist(p, a), d2 = dist(p, b);
        if (d1 < da) { da = d1; ia = idx; }
        if (d2 < db) { db = d2; ib = idx; }
      });
      const slice = ia <= ib ? pts.slice(ia, ib + 1) : pts.slice(ib, ia + 1).reverse();
      if (slice.length >= 2 && polyLen(slice) <= 1.72 * dist(a, b)) {
        const full = [a, ...slice, b];
        let safe = true;
        for (let i = 1; i < full.length; i++) if (crossesWallOrWater(full[i - 1], full[i])) safe = false;
        if (safe) {
          const simp = M.simplify(slice, 1.5).filter((p) => dist(p, a) > 5 && dist(p, b) > 5);
          return (simp.length ? simp : [lerp(a, b, 0.5)]).map((p) => p.map(round));
        }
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
    if (far[goal] === Infinity) throw new Error(`${SHEET_ID}: no barrier-safe street path from ${a} to ${b}`);
    const raw = [];
    for (let i = goal; i >= 0; i = back[i]) raw.unshift(nodes[i].at);
    // Keep simplification tight (1.2u), pinch sharp turns (so Catmull-Rom never bows across walls/water/blocks!),
    // and densify long runs (>34u).
    const simp = M.simplify(raw, 1.2);
    const densified = [];
    for (let i = 0; i < simp.length; i++) {
      const cur = simp[i];
      if (i > 0) {
        const prev = simp[i - 1], d = dist(prev, cur);
        if (d > 34) {
          const segs = Math.ceil(d / 28);
          for (let k = 1; k < segs; k++) densified.push(lerp(prev, cur, k / segs));
        }
      }
      // Pinch sharp corners (>= 40 deg) with flanking control points 9u before & after!
      if (i > 0 && i < simp.length - 1) {
        const p0 = simp[i - 1], p2 = simp[i + 1];
        const d1 = dist(p0, cur), d2 = dist(cur, p2);
        if (d1 > 16 && d2 > 16) {
          const u1 = [(cur[0] - p0[0]) / d1, (cur[1] - p0[1]) / d1];
          const u2 = [(p2[0] - cur[0]) / d2, (p2[1] - cur[1]) / d2];
          if (u1[0] * u2[0] + u1[1] * u2[1] < 0.76) {
            const pinchIn = Math.min(9, d1 * 0.35);
            const pinchOut = Math.min(9, d2 * 0.35);
            densified.push([cur[0] - u1[0] * pinchIn, cur[1] - u1[1] * pinchIn]);
            densified.push(cur);
            densified.push([cur[0] + u2[0] * pinchOut, cur[1] + u2[1] * pinchOut]);
            continue;
          }
        }
      }
      densified.push(cur);
    }
    const filtered = densified.filter((p) => dist(p, a) > 5 && dist(p, b) > 5);
    return (filtered.length ? filtered : [lerp(a, b, 0.5)]).map((p) => p.map(round));
  }

  function seaWay(fid, tid, a, b) {
    const slipExit = {
      "centre-docks": [1028, 404],
      "jetty-froth-wolf-approaches": [1020, 450],
      "twisted-pier": [1034, 354],
      "military-wharf": [1052, 256],
      "mouse-docks": [1020, 718],
    };
    const pts = [];
    if (slipExit[fid]) pts.push(slipExit[fid]);
    const mid = [round(Math.max(1078, (a[0] + b[0]) / 2 + 18)), round((a[1] + b[1]) / 2)];
    if (dist(mid, SPOT["mud-island"]) < 48) mid[0] = 1108;
    pts.push(mid);
    if (slipExit[tid]) pts.push(slipExit[tid]);
    return pts;
  }

  return { walk, seaWay };
}

// ── 9. Two Toggleable Dynamic Overlays (`defaultOn: false`) ──
function buildOverlays(say) {
  return [
    {
      id: "shadow-moon-convergence",
      label: say("overlay-shadow-moon-label"),
      note: say("overlay-shadow-moon-note"),
      defaultOn: false,
      kind: "zone",
      color: "#5b4075",
      polygons: [
        {
          points: [[724, 562], [824, 562], [824, 660], [724, 660]],
          opacity: 0.16,
          hatch: "cross",
          dash: [5, 3],
          smooth: true,
          label: say("overlay-shadow-moon-deadhouse"),
        },
        {
          points: [[486, 540], [586, 538], [608, 610], [538, 624], [482, 586]],
          opacity: 0.12,
          hatch: "diag",
          smooth: true,
        },
        {
          points: [[812, 96], [1092, 100], [1098, 198], [808, 194]],
          opacity: 0.11,
          hatch: "diag",
          smooth: true,
        },
      ],
      lines: [
        {
          points: [[1220, 444], [1110, 392], [1024, 294], [952, 174]],
          width: 2.0,
          dash: [6, 3],
          smooth: true,
          label: say("overlay-shadow-moon-mossy"),
        },
        {
          points: [[1196, 636], [1062, 616], [946, 614], [824, 612]],
          width: 1.9,
          dash: [6, 3],
          smooth: true,
        },
        {
          points: [[558, 582], [666, 588], [750, 604]],
          width: 1.7,
          dash: [5, 3],
          smooth: true,
        },
      ],
      markers: [
        { at: SPOT["mocks-hold"], r: 5.5, kind: "star" },
        { at: SPOT.deadhouse, r: 5.5, kind: "ring" },
        { at: SPOT["mossy-tors-commons"], r: 4.5, kind: "diamond" },
      ],
    },
    {
      id: "mouse-quarter-harbour-flight",
      label: say("overlay-harbour-flight-label"),
      note: say("overlay-harbour-flight-note"),
      defaultOn: false,
      kind: "front",
      color: "#9a3525",
      polygons: [
        {
          points: [[200, 534], [516, 528], [548, 746], [244, 752], [188, 646]],
          opacity: 0.14,
          hatch: "diag",
          smooth: true,
          label: say("overlay-harbour-flight-mouse"),
        },
      ],
      lines: [
        {
          points: [[952, 152], [862, 232], [736, 298], [582, 260], [464, 446], [464, 496], [648, 532], [886, 514], [946, 450], [978, 450]],
          width: 2.2,
          smooth: true,
          label: say("overlay-harbour-flight-corridor"),
        },
        {
          points: [[606, 720], [732, 704], [848, 672], [900, 594], [886, 514], [946, 450], [978, 450]],
          width: 1.9,
          dash: [5, 2.5],
          smooth: true,
        },
        {
          points: [[898, 274], [884, 366], [868, 464], [864, 558], [884, 658], [918, 744]],
          width: 1.65,
          dash: [7, 3],
          smooth: true,
          label: say("overlay-harbour-flight-cordon"),
        },
      ],
      markers: [
        { at: SPOT["jetty-froth-wolf-approaches"], r: 5.5, kind: "ring" },
        { at: SPOT["admiral-bridge"], r: 4.5, kind: "diamond" },
        { at: SPOT["mouse-docks"], r: 4.5, kind: "triangle" },
      ],
    },
  ];
}

// ── 10. Curated Four-Volume Unbroken Solo Routes & Character Groups ──
const ROUTE_TINT = {
  dancer: "#7c231c",
  kellanved: "#4a306e",
  laseen: "#204e73",
  cartheron: "#22665e",
  urko: "#8f4e1c",
  nedurian: "#4e6330",
  "lee-2": "#7b345c",
  "dassem-ultor": "#9a2a24",
  tattersail: "#664082",
  nightchill: "#335d80",
  agayla: "#2f6e52",
  tayschrenn: "#3f466e",
  "admiral-mock": "#6e522c",
  kiska: "#9c2620",
  temper: "#1f5e78",
  hattar: "#7d491c",
  corinn: "#6a346e",
  coop: "#5e4c36",
  lubben: "#445a6e",
  oleg: "#7d353b",
  kalam: "#8c1d18",
  tavore: "#1c5775",
  fiddler: "#a65e14",
  banaschar: "#6c4228",
  hellian: "#9c3658",
  "lostara-yil": "#2c6b4e",
  "pearl-2": "#54346c",
  tamber: "#346a75",
  gesler: "#7a4c20",
  stormy: "#5c4a32",
  bottle: "#3d6e42",
  sorry: "#4a345c",
  "braven-tooth": "#6e5538",
  grub: "#2e5c6b",
};

const VOLUME_SPECS = [
  {
    work_id: "deadhouse-landing",
    file: "book-01.json",
    limitsKey: "limits-dl",
    itineraries: [
      { id: "deadhouse-landing/dancer", major: true },
      { id: "deadhouse-landing/kellanved", major: true },
      { id: "deadhouse-landing/laseen", major: true },
      { id: "deadhouse-landing/cartheron" },
      { id: "deadhouse-landing/urko" },
      { id: "deadhouse-landing/nedurian" },
      { id: "deadhouse-landing/lee-2" },
      { id: "deadhouse-landing/dassem-ultor" },
      { id: "deadhouse-landing/tattersail" },
      { id: "deadhouse-landing/nightchill" },
      { id: "deadhouse-landing/agayla" },
      { id: "deadhouse-landing/tayschrenn" },
      { id: "deadhouse-landing/admiral-mock" },
    ],
    groups: [
      {
        labelKey: "group-old-guard-label",
        noteKey: "group-old-guard-dl-note",
        entity_id: "old-guard",
        tint: "#6b231e",
        memberKeys: ["dancer", "kellanved", "laseen", "cartheron", "urko", "dassem-ultor", "tayschrenn"],
        stopIds: ["smileys", "twisted-pier", "deadhouse-yard", "deadhouse", "stonemasons-bridge", "rampart-way", "mocks-hold"],
      },
    ],
  },
  {
    work_id: "kellanveds-reach",
    file: "book-02.json",
    limitsKey: "limits-kr",
    itineraries: [
      { id: "kellanveds-reach/tayschrenn", major: true },
      { id: "kellanveds-reach/dancer", major: true },
      { id: "kellanveds-reach/nedurian", major: true },
      { id: "kellanveds-reach/laseen" },
      { id: "kellanveds-reach/dassem-ultor" },
      { id: "kellanveds-reach/kellanved" },
      { id: "kellanveds-reach/nightchill" },
      { id: "kellanveds-reach/cartheron" },
    ],
    groups: [
      {
        labelKey: "group-old-guard-label",
        noteKey: "group-old-guard-kr-note",
        entity_id: "old-guard",
        tint: "#6b231e",
        memberKeys: ["tayschrenn", "dancer", "laseen", "dassem-ultor", "kellanved", "cartheron"],
        stopIds: ["burial-field-on-malaz", "keep-at-mocks-hold", "rampart-way", "smileys", "kellanveds-office"],
      },
    ],
  },
  {
    work_id: "night-of-knives",
    file: "book-03.json",
    limitsKey: "limits-nk",
    itineraries: [
      { id: "night-of-knives/kiska", major: true },
      { id: "night-of-knives/temper", major: true },
      { id: "night-of-knives/tayschrenn", major: true },
      { id: "night-of-knives/hattar" },
      { id: "night-of-knives/corinn" },
      { id: "night-of-knives/agayla" },
      { id: "night-of-knives/coop" },
      { id: "night-of-knives/lubben" },
      { id: "night-of-knives/oleg" },
      { id: "night-of-knives/dancer" },
      { id: "night-of-knives/kellanved" },
      { id: "night-of-knives/laseen" },
    ],
    groups: [
      {
        labelKey: "group-old-guard-label",
        noteKey: "group-old-guard-nk-note",
        entity_id: "old-guard",
        tint: "#6b231e",
        memberKeys: ["tayschrenn", "dancer", "kellanved", "temper"],
        stopIds: ["coops", "mossy-tors-commons", "rampart-way", "keep-at-mocks-hold", "deadhouse-yard", "deadhouse"],
      },
      {
        labelKey: "group-claw-court-label",
        noteKey: "group-claw-court-nk-note",
        entity_id: "malazan-court",
        tint: "#284c6b",
        memberKeys: ["laseen", "hattar", "oleg", "lubben"],
        stopIds: ["military-wharf", "lightings", "keep-at-mocks-hold", "deadhouse-yard"],
      },
    ],
  },
  {
    work_id: "the-bonehunters",
    file: "book-04.json",
    limitsKey: "limits-bh",
    itineraries: [
      { id: "the-bonehunters/kalam", major: true },
      { id: "the-bonehunters/tavore", major: true },
      { id: "the-bonehunters/fiddler", major: true },
      { id: "the-bonehunters/banaschar" },
      { id: "the-bonehunters/hellian" },
      { id: "the-bonehunters/lostara-yil" },
      { id: "the-bonehunters/pearl-2" },
      { id: "the-bonehunters/tamber" },
      { id: "the-bonehunters/kellanved" },
      { id: "the-bonehunters/gesler" },
      { id: "the-bonehunters/stormy" },
      { id: "the-bonehunters/bottle" },
      { id: "the-bonehunters/sorry" },
      { id: "the-bonehunters/laseen" },
      { id: "the-bonehunters/braven-tooth" },
      { id: "the-bonehunters/grub" },
    ],
    groups: [
      {
        labelKey: "group-bonehunters-label",
        noteKey: "group-bonehunters-note",
        entity_id: "bonehunters",
        tint: "#8c261c",
        memberKeys: ["tavore", "kalam", "fiddler", "tamber", "hellian", "lostara-yil", "gesler", "stormy", "bottle", "banaschar"],
        stopIds: [
          "jetty-froth-wolf-approaches", "rampart-way", "keep-at-mocks-hold", "lightings", "well-of-plenty",
          "raven-hill-park", "admiral-bridge", "obos-tower", "braven-tooths-house", "smileys", "bridge-to-centre-docks", "centre-docks",
        ],
      },
      {
        labelKey: "group-claw-court-label",
        noteKey: "group-claw-court-bh-note",
        entity_id: "malazan-court",
        tint: "#284c6b",
        memberKeys: ["laseen", "pearl-2"],
        stopIds: ["wall-of-the-hold", "mocks-hold", "keep-at-mocks-hold", "obos-tower", "malaz-waterfront"],
      },
    ],
  },
];

// Clean visit label & note strictly from sources/malazan/ (sentence-case common nouns, zero invented words!)
function cleanLabel(raw, fallback) {
  let s = shortLabel(curly(String(raw || fallback || "").trim()), 7);
  if (s === "Docks of Malaz City") s = "Docks of Malaz";
  s = s.replace(/\b(Lane|Street|Bridge|House|Park)\b/g, (m, w, off) =>
    off > 0 && /^(?:Reach|Back|Stone|Manor|Wall of Raven Hill) /.test(s) ? w.toLowerCase() : m,
  );
  return s || curly(fallback);
}

function cleanNote(raw, maxWords = 42) {
  return shortNote(curly(String(raw || "").trim()), maxWords);
}

// Derive a unique, text-grounded <=42-word route note from its own visits (100% in sources!)
function buildRouteNote(visits, usedNotes) {
  const first = visits[0]?.note || "";
  const last = visits.length > 1 ? visits[visits.length - 1]?.note || "" : "";
  const firstSentence = (s) => String(s).split(/(?<=[.!?])\s+/)[0] || s;
  const s1 = firstSentence(first);
  const s2 = last && last !== first ? firstSentence(last) : "";
  const combined = s2 && `${s1} ${s2}`.split(/\s+/).length <= 42 ? `${s1} ${s2}` : s1;
  if (combined && !usedNotes.has(combined.toLowerCase())) {
    usedNotes.add(combined.toLowerCase());
    return combined;
  }
  for (const v of visits) {
    const cand = shortNote(v.note, 42);
    if (cand && !usedNotes.has(cand.toLowerCase())) {
      usedNotes.add(cand.toLowerCase());
      return cand;
    }
  }
  return combined || first;
}

function buildMalazCitySpec() {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const geoSrc = buildSourceIndex(groupData, sheet.sources);

  const cityDesc = descendantPlaces(groupData, ["malaz", "malaz-city", "old-lookout-isle"]);
  const placeRec = (pid) => {
    const r = groupData.byId.places.get(pid);
    if (!r) throw new Error(`${SHEET_ID}: unknown place id "${pid}"`);
    return r;
  };
  const nameOf = (pid) => (SHORT_PLACE_KEY[pid] ? curly(say(SHORT_PLACE_KEY[pid])) : curly(placeRec(pid).name));

  // Project any Malaz place_id cleanly to our charted landmark anchors via climbTo() + micro map
  const projectPlace = (pid) => {
    if (!cityDesc.has(pid)) return null;
    if (MICRO_PLACE_MAP[pid]) return MICRO_PLACE_MAP[pid];
    const climbed = climbTo(groupData, pid, ANCHOR_SET);
    if (climbed) return climbed;
    const seen = new Set();
    let cur = pid;
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      if (MICRO_PLACE_MAP[cur]) return MICRO_PLACE_MAP[cur];
      cur = groupData.byId.places.get(cur)?.within_id;
    }
    return null;
  };

  // Build 4 volumes of unbroken solo character routes + character_groups
  const seenVisitIds = new Set();
  const normVisitId = (rawId, prefix) => {
    const clean = String(rawId || "").toLowerCase().replace(/[^a-z0-9/-]+/g, "-").replace(/^-+|-+$/g, "");
    const parts = clean.split("/").filter(Boolean);
    const head = (parts.length > 1 ? parts[0] : prefix).replace(/^[^a-z]+/, "r");
    const tail = (parts.at(-1) || "stop").replace(/^[^a-z]+/, "s");
    let cand = `${head}/${tail}`;
    let k = 2;
    while (seenVisitIds.has(cand)) cand = `${prefix}-${head}/${tail}-${k++}`;
    seenVisitIds.add(cand);
    return cand;
  };

  const visitedIds = new Set();
  const usedRouteNotes = new Set();
  const builtBooks = [];

  for (let bIdx = 0; bIdx < VOLUME_SPECS.length; bIdx++) {
    const vSpec = VOLUME_SPECS[bIdx];
    const vol = groupData.byId.volumes.get(vSpec.work_id);
    if (!vol) throw new Error(`${SHEET_ID}: unknown volume "${vSpec.work_id}"`);
    const bSrc = buildSourceIndex(groupData, [], { autoAdd: true });
    const routes = [];
    const routeNameByKey = new Map();

    for (const entry of vSpec.itineraries) {
      const it = groupData.byId.itineraries.get(entry.id);
      if (!it) throw new Error(`${SHEET_ID}: unknown itinerary "${entry.id}"`);
      const key = it.id.split("/")[1];

      const projected = [];
      for (const v of it.visits) {
        const pid = projectPlace(v.place_id);
        if (!pid) continue;
        if (projected.length && projected.at(-1).pid === pid) {
          if ((v.note || "").length > (projected.at(-1).note || "").length && !v.note.startsWith("He ") && !v.note.startsWith("She ")) {
            projected[projected.length - 1] = { ...v, pid };
          }
          continue;
        }
        projected.push({ ...v, pid });
      }
      const distinctStops = new Set(projected.map((v) => v.pid));
      if (projected.length < 2 || distinctStops.size < 2) continue;

      const visits = projected.map((v) => {
        visitedIds.add(v.pid);
        return {
          id: normVisitId(v.id, `b${bIdx + 1}-${key}`),
          place: nameOf(v.pid),
          label: cleanLabel(v.label, nameOf(v.pid)),
          locator: curly(v.locator),
          note: cleanNote(v.note, 42),
          refs: bSrc.refs(v.refs),
        };
      });

      const rName = curly(it.name);
      const rRefs = [...new Set([...bSrc.refs(it.refs || []), ...visits.flatMap((v) => v.refs)])];
      routes.push({
        name: rName,
        entity_id: entityTag(it.traveler_ids),
        ...(entry.major ? { major: true } : {}),
        tint: ROUTE_TINT[key] || "#3a546b",
        note: buildRouteNote(visits, usedRouteNotes),
        refs: rRefs,
        stops: visits.map((v) => v.place),
        visits,
      });
      routeNameByKey.set(key, rName);
    }

    const groupRoutes = [];
    for (const grp of vSpec.groups) {
      const members = grp.memberKeys.map((k) => routeNameByKey.get(k)).filter(Boolean);
      if (members.length < 2) continue;
      const memberSet = new Set(members);
      const refs = [...new Set(routes.filter((r) => memberSet.has(r.name)).flatMap((r) => r.refs))];
      const stops = grp.stopIds.map((pid) => {
        visitedIds.add(pid);
        return nameOf(pid);
      });
      const gNote = curly(say(grp.noteKey));
      usedRouteNotes.add(gNote.toLowerCase());
      groupRoutes.push({
        name: curly(say(grp.labelKey)),
        entity_id: grp.entity_id,
        tint: grp.tint,
        note: gNote,
        refs: refs.length ? refs : [0],
        stops,
        members,
      });
    }

    builtBooks.push({
      work_id: vSpec.work_id,
      file: vSpec.file,
      doc: {
        title: curly(vol.title),
        unit: "book",
        limits: curly(say(vSpec.limitsKey)),
        sources: bSrc.list,
        routes,
      },
      groupRoutes,
    });
  }

  // Build places: settlements, details, within, titles, regions
  const settlements = {};
  const details = {};
  const titles = {};
  const within = {};
  const idByName = new Map();
  const coordByName = new Map();

  const registerPlace = (pid, isSettlement, cfg) => {
    const at = SPOT[pid];
    if (!at) throw new Error(`${SHEET_ID}: missing SPOT for "${pid}"`);
    const pname = nameOf(pid);
    idByName.set(pname, pid);
    coordByName.set(pname, at);
    if (isSettlement) settlements[pname] = { at, ...cfg };
    else details[pname] = { at, ...cfg };
  };

  for (const [pid, cfg] of Object.entries(REST_SETTLEMENTS)) {
    if (visitedIds.has(pid)) {
      registerPlace(pid, true, { offset: cfg.offset, major: true, minZoom: 1, kind: cfg.kind });
    } else {
      registerPlace(pid, false, { minZoom: 1.9, kind: "landmark", offset: cfg.offset });
    }
  }
  for (const pid of TITLED_SETTLEMENTS) {
    if (visitedIds.has(pid)) {
      registerPlace(pid, true, { offset: [10, 4], major: true, minZoom: 16, kind: "illustrated" });
    }
  }
  for (const [pid, cfg] of Object.entries(ZOOM_SETTLEMENTS)) {
    if (visitedIds.has(pid)) {
      registerPlace(pid, true, { offset: cfg.offset, minZoom: cfg.minZoom, kind: cfg.kind });
    } else {
      registerPlace(pid, false, { minZoom: cfg.minZoom, kind: "landmark", offset: cfg.offset });
    }
  }
  for (const [pid, cfg] of Object.entries(DETAIL_PLACES)) {
    if (settlements[nameOf(pid)]) continue;
    registerPlace(pid, false, cfg);
  }

  // Record colocated parent-child containment
  for (const [childId, parentId] of [
    ["keep-at-mocks-hold", "mocks-hold"],
    ["wall-of-the-hold", "mocks-hold"],
    ["ekarial-family-manor", "lightings"],
    ["taks-shop", "centre-district"],
    ["jetty-froth-wolf-approaches", "centre-docks"],
    ["deadhouse-yard", "deadhouse"],
    ["kellanveds-office", "smileys"],
  ]) {
    const cn = nameOf(childId), pn = nameOf(parentId);
    if (settlements[cn] && settlements[pn]) within[cn] = pn;
  }

  // Engraved resting titles (all >= 14.8u; strictly clear of coasts, roads & marks!)
  titles[nameOf("mocks-hold")] = { at: [952, 80], size: 19, kind: "polity" };
  titles[nameOf("deadhouse")] = { at: [754, 566], size: 17.5, kind: "polity" };

  // Macro waters, islands, districts & terrain
  titles[nameOf("malaz-bay")] = { at: [1222, 456], size: 20, kind: "sea" };
  titles[nameOf("malaz-harbour")] = { at: [1106, 326], size: 16, kind: "sea" };
  titles[nameOf("sea-south-of-malaz")] = { at: [1174, 704], size: 18, kind: "sea", angle: -18 };
  titles[nameOf("malaz-river")] = { at: [148, 492], size: 16, kind: "river", angle: -8 };
  titles[nameOf("flint-plain")] = { at: [532, 114], size: 16.5, kind: "plain" };
  titles[nameOf("pinnacle")] = { at: [954, 56], size: 15.5, kind: "range" };
  titles[nameOf("old-town")] = { at: [834, 756], size: 16.5, kind: "region" };
  titles[nameOf("lower")] = { at: [604, 774], size: 16.5, kind: "region" };
  titles[nameOf("old-lookout-isle")] = { at: [1238, 396], size: 15, kind: "plain" };
  titles[curly(say("western-hills"))] = { at: [128, 326], size: 16, kind: "range", angle: -10 };

  // Title Plaque text (tucked cleanly in open NW corner)
  const [tx, ty, tw] = TITLE_BOX;
  const tMid = Math.round(tx + tw / 2);
  titles[curly(say("title-main"))] = { at: [tMid, ty + 32], size: 17.5, kind: "polity", wrap: 22 };
  titles[curly(say("title-author"))] = { at: [tMid, ty + 80], size: 15, kind: "plain" };
  titles[curly(say("scale-note"))] = { at: [tMid, ty + 104], size: 14.8, kind: "plain" };

  // Quiet Reference Survey Key text (tucked cleanly in open SE Malaz Bay)
  const [kx, ky, kw] = KEY_BOX;
  const kMid = Math.round(kx + kw / 2);
  const keyTextX = (txt, size) => Math.round(kx + 54 + (labels.typeWidth(txt, size, true) * 1.08) / 2);
  titles[curly(say("key-heading"))] = { at: [kMid, ky + 26], size: 15.5, kind: "polity" };
  for (const [key, y] of [
    ["key-fort", ky + 52],
    ["key-civic", ky + 74],
    ["key-harbour", ky + 96],
    ["key-quarters", ky + 118],
  ]) {
    const txt = curly(say(key));
    titles[txt] = { at: [keyTextX(txt, 14.8), y], size: 14.8, kind: "plain" };
  }

  // Regions
  const regions = {
    [curly(say("region-hold"))]: [536, 48, 616, 266],
    [curly(say("region-harbour"))]: [854, 214, 476, 560],
    [curly(say("region-deadhouse"))]: [610, 486, 412, 316],
    [curly(say("region-centre"))]: [270, 240, 720, 290],
    [curly(say("region-mouse"))]: [172, 468, 560, 380],
    [curly(say("region-south"))]: [670, 520, 680, 416],
  };

  const land = buildLand();
  const scene = buildScene();
  const router = buildRouter(land);
  const overlays = buildOverlays(say);

  const geography = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "none",
    symbolScale: 0.56,
    note: curly(sheet.note),
    sources: geoSrc.list,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
  };

  const places = { settlements, estimates: {}, details, titles, within, regions };
  const cleanBooks = builtBooks.map((b) => b.doc);

  // Tag solo routes, places.ids & places.about, then enrich places.ids for all charted Malaz places
  tagSheet(groupData, SHEET_ID, { geography, places, books: cleanBooks });
  places.ids ||= {};
  for (const [pname, pid] of idByName) places.ids[pname] = pid;
  for (const pid of ["sea-south-of-malaz", "flint-plain", "pinnacle", "old-town", "lower", "old-lookout-isle", "malaz-river", "malaz-bay", "malaz-harbour"]) {
    const pn = nameOf(pid);
    if (titles[pn] && !places.ids[pn]) places.ids[pn] = pid;
  }
  tellNames(groupData, SHEET_ID, places, cleanBooks);

  // Attach character_groups after tagSheet
  builtBooks.forEach((b, i) => {
    cleanBooks[i].routes.push(...b.groupRoutes);
  });

  // Build strict barrier-safe street & sea passages for EVERY consecutive & plotted leg
  const isContainedIn = (childName, parentName) => {
    let cur = childName;
    for (let hops = 0; hops < 6 && Object.hasOwn(within, cur); hops++) {
      cur = within[cur];
      if (cur === parentName) return true;
    }
    return false;
  };
  const plottedStopsOf = (stops) => {
    const L = stops.length;
    const prevDiff = new Array(L);
    let last = null;
    for (let i = 0; i < L; i++) {
      if (i > 0 && stops[i] !== stops[i - 1]) last = stops[i - 1];
      prevDiff[i] = last;
    }
    const absorbed = new Array(L).fill(false);
    let next = null;
    for (let i = L - 1; i >= 0; i--) {
      if (i < L - 1 && stops[i] !== stops[i + 1]) next = stops[i + 1];
      if ((prevDiff[i] && isContainedIn(prevDiff[i], stops[i])) || (next && isContainedIn(next, stops[i]))) {
        absorbed[i] = true;
      }
    }
    const out = [];
    for (let i = 0; i < L; i++) {
      if (!absorbed[i] && (!out.length || out.at(-1) !== stops[i])) out.push(stops[i]);
    }
    return out;
  };

  const passages = [];
  const seenLeg = new Set();
  const addLeg = (from, to) => {
    if (from === to) return;
    const fid = idByName.get(from), tid = idByName.get(to);
    if (!fid || !tid) return;
    const pairKey = fid < tid ? `${fid}|${tid}` : `${tid}|${fid}`;
    if (seenLeg.has(pairKey)) return;
    seenLeg.add(pairKey);

    const a = coordByName.get(from), b = coordByName.get(to);
    if (WATER_PLACES.has(fid) || WATER_PLACES.has(tid)) {
      const bothWaterOrPier = (WATER_PLACES.has(fid) || SHORE_PIERS.has(fid)) && (WATER_PLACES.has(tid) || SHORE_PIERS.has(tid));
      if (bothWaterOrPier) {
        passages.push({ from, to, mode: "sea", via: router.seaWay(fid, tid, a, b) });
      } else {
        passages.push({ from, to, break: curly(say("break-offstage")) });
      }
      return;
    }
    const via = router.walk(a, b);
    // Strict post-route assertion on BOTH raw chords AND actual rendered Catmull-Rom spline!
    const poly = [a, ...via, b];
    const sampled = poly.length > 2
      ? baseRender.sampleCubics(baseRender.catmullRomCubics(poly, false, 0.5), 4).map((s) => [s.x, s.y])
      : poly;
    for (let i = 1; i < sampled.length; i++) {
      if (crossesWallOrWater(sampled[i - 1], sampled[i])) {
        throw new Error(`${SHEET_ID}: barrier breach in rendered spline ${from} -> ${to} at ${sampled[i - 1]} -> ${sampled[i]}`);
      }
    }
    passages.push({ from, to, mode: "land", via });
  };

  for (const bk of cleanBooks) {
    for (const r of bk.routes) {
      for (let i = 1; i < r.stops.length; i++) addLeg(r.stops[i - 1], r.stops[i]);
      const plotted = plottedStopsOf(r.stops);
      for (let i = 1; i < plotted.length; i++) addLeg(plotted[i - 1], plotted[i]);
    }
  }

  const bookFiles = builtBooks.map((b) => b.file);
  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: curly(sheet.category),
    layout: "urban",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  return { mapDoc, geography, land, places, passages, books: cleanBooks, bookFiles };
}

function generate(outDir) {
  const built = buildMalazCitySpec();
  const dir = resolveSheetDir(SHEET_ID, outDir);
  writeCompactJSON(path.join(dir, "map.json"), built.mapDoc);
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

module.exports = { generate, buildMalazCitySpec };
