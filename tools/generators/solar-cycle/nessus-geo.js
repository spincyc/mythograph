// Architectural & urban-survey geometry for `solar-nessus` (Nessus & the Citadel, standard 3).
// Holds ONLY coordinates, road-carved organic urban blocks, River Gyoll's channel & bridges,
// topographic relief, bespoke Citadel starship-hull towers, the Botanic Gardens faceted crystal
// tholus, the angular faceted black-metal Wall of Nessus, and reference cartographic furniture.
// Every tinted structure uses standard-3 monochrome-aware kinds (`metal`, `roof`, `glass`,
// `water`, `facet`, `shade`) so Parchment, Relief, and Ink render with crisp, pure craft.
"use strict";

const K = require("../../kit/shapes");
const M = require("../../kit/map");
const { tidy } = require("../../kit/write");

const { round, rad, dist, dice, times, smooth, ring, box, ribbon, shape, line, group } = K;

// Monochrome-clean architectural polygon: uses `facet` (auto-converts tint to pure grayscale in Ink!)
// plus crisp copperplate outline stroke, eliminating any yellow-parchment fallback bleed in Ink mode.
function plateShape(pts, tint, { hatch, stroke = true, weight = 0.8 } = {}) {
  const closed = pts.length > 2 ? [...pts, pts[0]] : pts;
  return group(shape(pts, "facet", tint, hatch), stroke ? line(closed, weight, "wall") : null);
}

// Fit the whole plan once, including streets and rooms revealed at zoom.
const { loadGround, onPlan } = require("../../kit/ground");
const { getGroup } = require("./common");
const sheet = getGroup().sheets["solar-nessus"];
const SPOT = onPlan(loadGround(sheet.group).urth.at, {
  axes: sheet.axes,
  ids: sheet.scope.place_ids,
  box: [224, 134, 968, 762],
});
const shift = ([x, y], dx, dy) => [x + dx, y + dy];
const beside = (at, offsets) => offsets.map(([dx, dy]) => shift(at, dx, dy));

// Key architectural gate & crossing anchors
const WEST_POSTERN = [46, 608];
const EAST_POSTERN = [1342, 376];
const GATE_SORROWING = shift(SPOT["gates-of-sorrowing-and-praise"], -60, -2);
const GATE_PRAISE = shift(SPOT["gates-of-sorrowing-and-praise"], 60, 2);
const GYOLL_WATER_GATE = [1014, 152];
const BOTANIC_BRIDGE = shift(SPOT["botanic-gardens"], -54, 20);
const UPPER_LANDING = [742, 341];
const NORTH_BRIDGE = [880, 304];
const SOUTH_BRIDGE = [578, 670];

// Cohesive architectural palette (auto-converts to pure grayscale in Ink!)
const PAL = {
  blackWall: "#484540",       // Unsmeltable black-metal Wall of Nessus
  hullDark: "#534f49",        // Grounded starship-lander metal hull
  hullMid: "#706a61",         // Stepped rocket deck / bastion metal
  hullCap: "#36332f",         // Tower nose cone / gate bastion cap
  stone: "#b6a488",           // Dressed ashlar masonry (cathedral, barracks, bridges)
  stoneLight: "#ded0b4",      // Sunlit bridge decks, paved plazas, ruins
  courtyard: "#efe5cc",       // Clean flagged courts, atrium sundial floor
  islandGreen: "#a2ba89",     // Bright Botanic Gardens island lawn
  meadowClear: "#c8d4a6",     // Open grassy Sanguinary Field dueling glade
  glass: "#cce4e7",           // Faceted conservatory glass tholus
  glassBright: "#e3f2f4",     // Upper glass lantern crown
  quay: "#9b8b72",            // River levee stone embankments
  ruinWall: "#7d715f",        // Crumbled mossy ruin masonry
  quarterBlock: "#d7c39d",    // Survey Key swatch matching estimated urban blocks
};

// Cartographic chrome boxes (all 3 tucked cleanly OUTSIDE the faceted Wall!)
const TITLE_BOX = [44, 34, 326, 122];
const KEY_BOX = [1130, 34, 224, 124];
const COMPASS_AT = [1310, 868];

// ── 2. Plane Geometry Helpers for Organic Urban Block Subdivision & Corridor Carving ──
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
function polyCrossesLine(poly, linePts, minGap = 4.6) {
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

// Organic irregular urban block subdivision (no mechanical stamped grids!)
function subdivideQuarter(outline, { goal = 1150, gap = 3.2, bend = 0.7, seed = 7, skip = 0, hatch = "diagonal", kind = "district" } = {}) {
  const rnd = dice(seed);
  const out = [];
  function split(poly, depth) {
    const area = Math.abs(signed(poly));
    const f = orientedFrame(poly);
    if (!f || area < 90 || f.short < 9) return;
    if (area < goal * rnd(0.72, 1.48) || f.long < 22 || depth > 7) {
      if (skip > 0 && rnd() < skip) return;
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 65) {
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
    if (left.length >= 3 && right.length >= 3 && Math.abs(signed(left)) > 80 && Math.abs(signed(right)) > 80) {
      split(left, depth + 1);
      split(right, depth + 1);
    } else {
      const shrunk = insetPoly(poly, gap * 0.5);
      if (shrunk && Math.abs(signed(shrunk)) > 65) {
        out.push({ points: shrunk.map((q) => q.map(round)), kind, hatch });
      }
    }
  }
  split(facing(outline), 0);
  return out;
}

// ── 3. River Gyoll, Faceted Ancient Wall of Nessus & Citadel Curtain Wall ─────
const GYOLL_CENTER = smooth(
  [
    [1114, -16], [1054, 72], GYOLL_WATER_GATE, [956, 232], NORTH_BRIDGE,
    [794, 368], SPOT["botanic-gardens"], [678, 486], SPOT["illuminated-bridge"],
    shift(SPOT["gyoll-river"], -35, 0), [622, 610],
    SOUTH_BRIDGE, shift(SPOT["ancient-pier-southern-nessus"], 22, -2), [404, 784], [298, 844], [188, 908], [108, 976],
  ],
  18,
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
  return { left, right, poly: [...left, ...[...right].reverse()] };
}

const GYOLL_RIB = variableRibbon(GYOLL_CENTER, (t, [, y]) => {
  const baseW = 46 + t * 38;
  const around = (id) => Math.exp(-((y - SPOT[id][1]) ** 2) / 2200);
  // Broaden the channel around the gardens, narrow it at the landing.
  return baseW + 48 * around("botanic-gardens") - 8 * around("gyoll-river");
});
const GYOLL_POLY = GYOLL_RIB.poly;

// Monumental angular, faceted bastioned Wall of Nessus (straight fortified curtains + salient corner bastions,
// opening the NW corner gracefully for the Title Plaque and sweeping down cleanly to the lower frame on both flanks).
const WALL_CORNERS = [
  [50, 972], [46, 804], WEST_POSTERN, [66, 408], [120, 286], [220, 214], [346, 192], SPOT["wall-of-nessus"],
  [532, 158], [678, 148], SPOT["piteous-gate"], [932, 142], GYOLL_WATER_GATE, [1152, 198], [1284, 284],
  EAST_POSTERN, [1366, 514], [1352, 680], [1268, 798], [1144, 872], [936, 908],
  GATE_PRAISE, GATE_SORROWING, [384, 906], [268, 972],
];

// Subdivide straight faceted curtains cleanly so bastions space crisply without rounding into an oval
function subdivideFacetedWall(corners, step = 42) {
  const out = [];
  for (let i = 0; i < corners.length - 1; i++) {
    const a = corners[i], b = corners[i + 1];
    const n = Math.max(1, Math.round(dist(a, b) / step));
    for (let k = 0; k < n; k++) out.push(lerp(a, b, k / n).map(round));
  }
  out.push(corners.at(-1).map(round));
  return out;
}
const WALL_RING_PTS = subdivideFacetedWall(WALL_CORNERS, 44);

// Leave the western breach open. Carry the eastern curtain around the library.
const CITADEL_WALL_MAIN = [
  [854, 608], SPOT["corpse-door"], [906, 544], SPOT.barbican, [1014, 540], SPOT["bitter-gate"],
  [1130, 588], [1162, 632], [1196, 646], [1198, 700], [1140, 718], [1082, 742], [974, 750],
  [886, 738], [844, 694], [846, 646],
];

// Sculpted organic Botanic Gardens Island nestled inside Gyoll near the west bank
const BOTANIC_ISLAND = smooth(
  beside(SPOT["botanic-gardens"], [
    [-24, -42], [6, -50], [30, -36], [42, -8], [40, 22],
    [16, 44], [-18, 46], [-40, 24], [-42, -10], [-36, -30],
  ]),
  8,
  true,
);

// ── 4. Bespoke Wolfean Architectural Parts (Monochrome-Clean in Ink, Rich in Color!) ──
function starshipTower([cx, cy], r, { fins = 4, turn = 18, tilt = 0 } = {}) {
  const parts = [];
  parts.push(shape(ring(cx + 2.4, cy + 3.0, r * 1.06, r * 1.06, 16), "shade"));
  for (let i = 0; i < fins; i++) {
    const a = rad(turn + (i * 360) / fins);
    const ca = Math.cos(a), sa = Math.sin(a), na = -sa, nb = ca;
    const fin = [
      [cx + ca * r * 0.48 + na * r * 0.22, cy + sa * r * 0.48 + nb * r * 0.22],
      [cx + ca * r * 1.46 + na * r * 0.08, cy + sa * r * 1.46 + nb * r * 0.08],
      [cx + ca * r * 1.46 - na * r * 0.08, cy + sa * r * 1.46 - nb * r * 0.08],
      [cx + ca * r * 0.48 - na * r * 0.22, cy + sa * r * 0.48 - nb * r * 0.22],
    ];
    parts.push(shape(fin, "metal", PAL.hullDark));
  }
  parts.push(
    shape(ring(cx, cy, r, r, 16), "metal", PAL.hullDark, "cross"),
    plateShape(ring(cx + tilt, cy - tilt * 0.5, r * 0.62, r * 0.62, 12), PAL.hullMid),
    shape(ring(cx + tilt * 1.4, cy - tilt * 0.8, r * 0.28, r * 0.28, 10), "roof", PAL.hullCap),
  );
  return group(...parts);
}

function drawFacetedWall(corners, subPts, thickness, gates = []) {
  const parts = [];
  const sh = ribbon(subPts.map(([x, y]) => [x + 3.2, y + 4.8]), thickness + 3.4);
  parts.push(shape(sh, "shade"));
  parts.push(shape(ribbon(subPts, thickness), "metal", PAL.blackWall, "cross"));
  const rib = ribbon(subPts, thickness * 0.56);
  const half = subPts.length;
  parts.push(
    line(rib.slice(0, half), 0.65, "wall"),
    line(rib.slice(half).reverse(), 0.65, "wall"),
  );
  // Heavy angular salient corner bastions at every major wall facet corner
  for (let i = 1; i < corners.length - 1; i++) {
    const p = corners[i];
    if (gates.some((g) => dist(p, g) < 42)) continue;
    parts.push(plateShape(ring(p[0], p[1], 7.4, 7.4, 6), PAL.hullDark));
    parts.push(shape(ring(p[0], p[1], 3.4, 3.4, 6), "roof", PAL.hullCap));
  }
  // Intermediate curtain pandour bastions along long straight facets
  for (let i = 2; i < subPts.length - 2; i += 2) {
    const p = subPts[i];
    if (gates.some((g) => dist(p, g) < 40)) continue;
    if (corners.some((c) => dist(p, c) < 28)) continue;
    const prev = subPts[i - 1], next = subPts[i + 1];
    const len = dist(prev, next) || 1;
    const nx = -(next[1] - prev[1]) / len, ny = (next[0] - prev[0]) / len;
    const bx = p[0] + nx * (thickness * 0.52), by = p[1] + ny * (thickness * 0.52);
    parts.push(plateShape(ring(bx, by, 4.8, 4.8, 6), PAL.hullMid));
  }
  return group(...parts);
}

function drawGatehouse([cx, cy], angleDeg, w = 32, h = 24, { dark = true } = {}) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const leftWing = [pt(-w / 2, -h / 2), pt(-5.5, -h / 2), pt(-5.5, h / 2), pt(-w / 2, h / 2)];
  const rightWing = [pt(5.5, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(5.5, h / 2)];
  const tunnel = [pt(-5.5, -h * 0.58), pt(5.5, -h * 0.58), pt(5.5, h * 0.58), pt(-5.5, h * 0.58)];
  const wingTint = dark ? PAL.hullDark : PAL.stone;
  return group(
    plateShape(tunnel, PAL.stoneLight, { stroke: false }),
    plateShape(leftWing, wingTint, { hatch: "cross" }),
    plateShape(rightWing, wingTint, { hatch: "cross" }),
    shape(ring(...pt(-w * 0.44, -h * 0.46), 4.8, 4.8, 8), "roof", PAL.hullCap),
    shape(ring(...pt(w * 0.44, -h * 0.46), 4.8, 4.8, 8), "roof", PAL.hullCap),
    line([pt(-5.5, -h * 0.58), pt(-5.5, h * 0.58)], 1.25, "wall"),
    line([pt(5.5, -h * 0.58), pt(5.5, h * 0.58)], 1.25, "wall"),
  );
}

// Distinct river water-gate portcullis arch (visibly spanning water, clearly distinct from land gates!)
function drawWaterGate([cx, cy], angleDeg, span = 56, depth = 16) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = span / 2, D = depth / 2;
  const leftPier = [pt(-L - 8, -D), pt(-L + 8, -D), pt(-L + 8, D), pt(-L - 8, D)];
  const rightPier = [pt(L - 8, -D), pt(L + 8, -D), pt(L + 8, D), pt(L - 8, D)];
  return group(
    plateShape(leftPier, PAL.hullDark, { hatch: "cross" }),
    plateShape(rightPier, PAL.hullDark, { hatch: "cross" }),
    line([pt(-L + 6, -D * 0.55), pt(L - 6, -D * 0.55)], 1.6, "wall"),
    line([pt(-L + 6, D * 0.55), pt(L - 6, D * 0.55)], 1.6, "wall"),
    line([pt(-L * 0.4, -D * 0.55), pt(-L * 0.4, D * 0.55)], 1.1, "wall"),
    line([pt(0, -D * 0.55), pt(0, D * 0.55)], 1.1, "wall"),
    line([pt(L * 0.4, -D * 0.55), pt(L * 0.4, D * 0.55)], 1.1, "wall"),
  );
}

function drawBridge([cx, cy], angleDeg, length, width, { bartizans = false } = {}) {
  const c = Math.cos(rad(angleDeg)), s = Math.sin(rad(angleDeg));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = length / 2, W = width / 2;
  const deck = [pt(-L, -W), pt(L, -W), pt(L, W), pt(-L, W)];
  const parts = [
    shape(deck.map(([x, y]) => [x + 2, y + 3]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    line([pt(-L, -W), pt(L, -W)], 1.2, "wall"),
    line([pt(-L, W), pt(L, W)], 1.2, "wall"),
  ];
  const piers = bartizans ? [-L * 0.55, 0, L * 0.55] : [-L * 0.4, L * 0.4];
  for (const u of piers) {
    parts.push(
      plateShape([pt(u - 3.6, -W - 4.5), pt(u + 3.6, -W - 4.5), pt(u, -W - 9.5)], PAL.stone, { weight: 0.7 }),
      plateShape([pt(u - 3.6, W + 4.5), pt(u + 3.6, W + 4.5), pt(u, W + 9.5)], PAL.stone, { weight: 0.7 }),
    );
  }
  if (bartizans) {
    for (const u of [-L * 0.62, L * 0.62]) {
      parts.push(
        shape(ring(...pt(u, -W - 2.4), 4.8, 4.8, 8), "roof", PAL.hullCap),
        shape(ring(...pt(u, W + 2.4), 4.8, 4.8, 8), "roof", PAL.hullCap),
      );
    }
  }
  return group(...parts);
}

// Arched masonry footbridge linking the west-bank Adamnian landing onto Botanic Gardens island!
function drawBotanicFootbridge([cx, cy]) {
  const c = Math.cos(rad(-22)), s = Math.sin(rad(-22));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const L = 24, W = 5.2;
  const deck = [pt(-L, -W), pt(L, -W), pt(L, W), pt(-L, W)];
  return group(
    shape(deck.map(([x, y]) => [x + 1.5, y + 2.2]), "shade"),
    plateShape(deck, PAL.stoneLight, { stroke: false }),
    plateShape([pt(-L - 4, -W - 2.5), pt(-L + 4, -W - 2.5), pt(-L + 4, W + 2.5), pt(-L - 4, W + 2.5)], PAL.stone, { weight: 0.7 }),
    plateShape([pt(L - 4, -W - 2.5), pt(L + 4, -W - 2.5), pt(L + 4, W + 2.5), pt(L - 4, W + 2.5)], PAL.stone, { weight: 0.7 }),
    line([pt(-L, -W), pt(L, -W)], 1.15, "wall"),
    line([pt(-L, W), pt(L, W)], 1.15, "wall"),
  );
}

// Unified single soaring 16-sided faceted crystal glass tholus (NS1 Ch. 19 — ZERO mouse-ear side domes!)
function drawBotanicGlassTholus([cx, cy]) {
  const outer = ring(cx, cy, 26, 22, 16);
  const mid = ring(cx, cy, 16, 13.5, 16);
  const lantern = ring(cx, cy, 6.8, 5.8, 8);
  // Subtle glazed western entrance portico facing the footbridge
  const portico = [
    [cx - 32, cy + 1], [cx - 22, cy - 3], [cx - 20, cy + 7], [cx - 30, cy + 11],
  ];
  const parts = [
    shape(ring(cx + 2.2, cy + 2.8, 27, 23, 16), "shade"),
    plateShape(portico, PAL.glass, { weight: 0.75 }),
    shape(outer, "glass", PAL.glass),
    shape(mid, "glass", PAL.glassBright),
    shape(lantern, "glass", PAL.glass),
  ];
  for (let i = 0; i < 16; i++) {
    const a = rad(i * 22.5);
    parts.push(
      line(
        [
          [round(cx + Math.cos(a) * 6.8), round(cy + Math.sin(a) * 5.8)],
          [round(cx + Math.cos(a) * 26), round(cy + Math.sin(a) * 22)],
        ],
        i % 2 === 0 ? 0.55 : 0.38,
        "wall",
      ),
    );
  }
  parts.push(
    line([...outer, outer[0]], 0.95, "wall"),
    line([...mid, mid[0]], 0.55, "wall"),
    line([...lantern, lantern[0]], 0.7, "wall"),
  );
  return group(...parts);
}

function drawAtriumSundial([cx, cy]) {
  const w = 36, h = 28;
  const parts = [
    plateShape(box(cx - w / 2, cy - h / 2, w, h), PAL.courtyard, { weight: 0.85 }),
    plateShape(ring(cx, cy, 8.8, 8.8, 12), PAL.stoneLight, { weight: 0.65 }),
  ];
  for (let i = 0; i < 8; i++) {
    const a = rad(i * 45);
    parts.push(line([[cx, cy], [round(cx + Math.cos(a) * 8.2), round(cy + Math.sin(a) * 8.2)]], 0.48, "guide"));
  }
  return group(...parts);
}

function drawCruciformCathedral([cx, cy], turn = -16) {
  const c = Math.cos(rad(turn)), s = Math.sin(rad(turn));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const nave = [pt(-26, -8.5), pt(26, -8.5), pt(26, 8.5), pt(-26, 8.5)];
  const transept = [pt(-6, -21), pt(10, -21), pt(10, 21), pt(-6, 21)];
  return group(
    shape(nave.map(([x, y]) => [x + 2, y + 2.5]), "shade"),
    plateShape(nave, PAL.stone, { hatch: "cross" }),
    plateShape(transept, PAL.stone, { hatch: "cross" }),
    shape(ring(...pt(2, 0), 7.8, 7.8, 12), "roof", PAL.hullCap),
    line([pt(-24, 0), pt(24, 0)], 0.65, "wall"),
    line([pt(2, -19), pt(2, 19)], 0.65, "wall"),
  );
}

function drawBlueDimarchi([cx, cy]) {
  const outer = box(cx - 29, cy - 17, 58, 34);
  return group(
    shape(outer.map(([x, y]) => [x + 2.5, y + 3]), "shade"),
    plateShape(outer, PAL.stone, { hatch: "brick", weight: 1 }),
    plateShape(box(cx - 18, cy - 8, 36, 16), PAL.courtyard, { weight: 0.65 }),
    ...outer.map(([x, y]) => plateShape(box(x - 3, y - 3, 6, 6), PAL.hullMid)),
    plateShape(box(cx + 18, cy - 3, 11, 6), PAL.stoneLight, { weight: 0.5 }),
  );
}

// Open green Sanguinary Field dueling meadow clearing (NO anomalous dashed 2×2 urban grid!)
function drawSanguinaryGlade([cx, cy]) {
  const glade = smooth(
    [
      [cx - 38, cy - 12], [cx - 16, cy - 24], [cx + 22, cy - 20],
      [cx + 42, cy - 4], [cx + 30, cy + 18], [cx - 8, cy + 24], [cx - 36, cy + 12],
    ],
    6,
    true,
  );
  return plateShape(glade, PAL.meadowClear, { weight: 0.55 });
}

// Crisp architectural stepped stone terraces for the Adamnian Steps (ZERO jagged stair scribble!)
function drawAdamnianSteps([cx, cy]) {
  const c = Math.cos(rad(14)), s = Math.sin(rad(14));
  const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
  const parts = [];
  // Stepped stone stair casing with clean parallel risers descending toward Gyoll's west bank
  const flight = [pt(-24, -7), pt(24, -7), pt(24, 7), pt(-24, 7)];
  parts.push(
    shape(flight.map(([x, y]) => [x + 1.5, y + 2]), "shade"),
    plateShape(flight, PAL.stoneLight, { weight: 0.9 }),
  );
  // 8 crisp architectural stair treads + intermediate terrace landing
  for (const u of [-18, -13, -8, -3, 5, 10, 15, 20]) {
    parts.push(line([pt(u, -6.5), pt(u, 6.5)], 0.72, "wall"));
  }
  return group(...parts);
}

function drawPelerinesTent([cx, cy]) {
  const pts = times(16, (i) => {
    const a = rad(i * 22.5);
    const r = i % 2 === 0 ? 18 : 13.5;
    return [round(cx + Math.cos(a) * r), round(cy + Math.sin(a) * r * 0.78)];
  });
  return group(
    shape(pts.map(([x, y]) => [x + 1.8, y + 2.2]), "shade"),
    plateShape(pts, PAL.courtyard),
    shape(ring(cx, cy, 4.5, 4.5, 8), "roof", PAL.hullCap),
  );
}

function drawInnOfLostLoves([cx, cy]) {
  return group(
    plateShape(ring(cx, cy, 12.5, 10.5, 12), PAL.courtyard, { stroke: false }),
    line([...ring(cx, cy, 12.5, 10.5, 12), ring(cx, cy, 12.5, 10.5, 12)[0]], 0.85, "guide"),
    plateShape(ring(cx, cy, 4.2, 4.2, 8), PAL.stone),
  );
}

function drawHouseAzure([cx, cy]) {
  const outer = box(cx - 18, cy - 13, 36, 26);
  const court = box(cx - 8, cy - 5, 16, 10);
  return group(
    shape(outer.map(([x, y]) => [x + 1.8, y + 2.2]), "shade"),
    plateShape(outer, PAL.stone, { hatch: "diagonal", weight: 0.9 }),
    plateShape(court, PAL.courtyard, { weight: 0.6 }),
  );
}

function drawCtesiphonsCross([cx, cy]) {
  return group(
    plateShape(ring(cx, cy, 12, 12, 12), PAL.courtyard),
    line([[cx - 7, cy], [cx + 7, cy]], 1.2, "wall"),
    line([[cx, cy - 7], [cx, cy + 7]], 1.2, "wall"),
  );
}

function drawAncientPier() {
  const pier = beside(SPOT["ancient-pier-southern-nessus"], [[-36, -22], [12, 2], [6, 12], [-42, -12]]);
  return plateShape(pier, PAL.stone, { weight: 0.9 });
}

function drawRiverQuays() {
  const parts = [];
  // Quays stop at the bridge decks and at the steps down to the river.
  for (const [bank, spans] of [
    [GYOLL_RIB.left, [[356, 422], [452, 516], [548, 638]]],
    [GYOLL_RIB.right, [[338, 528], [580, 680]]],
  ]) {
    for (const [start, end] of spans) {
      const reach = bank.filter(([, y]) => y > start && y < end);
      if (reach.length > 1) parts.push(line(reach, 2.2, "wall"));
    }
  }
  return group(...parts);
}

function drawNecropolisTombs() {
  const tombs = [
    [-30, 0, 10, 7], [-12, -10, 12, 8], [12, -18, 14, 9],
    [30, -12, 10, 7], [0, 10, 11, 8], [26, 4, 12, 8],
  ];
  return group(
    ...tombs.map(([x, y, w, h]) => plateShape(box(...shift(SPOT["citadel-necropolis"], x, y), w, h), PAL.stoneLight, { weight: 0.65 })),
  );
}

function drawBrokenRuinsArchitecture() {
  const parts = [];
  const ruins = [
    [146, 718, 36, 22, -24, "court"],
    [206, 692, 42, 16, -18, "colonnade"],
    [276, 706, 30, 24, -12, "court"],
    [348, 730, 38, 20, -28, "wharf"],
    [408, 720, 28, 18, -32, "court"],
    [110, 762, 34, 22, -26, "colonnade"],
    [504, 796, 38, 22, -22, "court"],
    [568, 762, 34, 18, -34, "wharf"],
    [622, 810, 32, 24, -10, "court"],
    [532, 842, 36, 16, -8, "colonnade"],
    [418, 846, 30, 20, -20, "court"],
  ];
  for (const [cx, cy, w, h, deg, kind] of ruins) {
    if (insidePoly(GYOLL_POLY, [cx, cy]) || distToLine([cx, cy], GYOLL_CENTER) < 46) continue;
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg));
    const pt = (u, v) => [round(cx + u * c - v * s), round(cy + u * s + v * c)];
    const hw = w / 2, hh = h / 2;
    if (kind === "colonnade") {
      parts.push(
        line([pt(-hw, -hh), pt(hw * 0.85, -hh)], 1.05, "wall"),
        line([pt(-hw, -hh), pt(-hw, hh)], 1.05, "wall"),
        line([pt(-hw, hh), pt(hw * 0.35, hh)], 0.9, "wall"),
      );
      for (const u of [-hw * 0.55, -hw * 0.1, hw * 0.35, hw * 0.78]) {
        parts.push(plateShape(ring(...pt(u, hh * 0.35), 2.4, 2.4, 6), PAL.ruinWall, { weight: 0.5 }));
      }
    } else if (kind === "wharf") {
      parts.push(
        plateShape([pt(-hw, -hh), pt(hw * 0.4, -hh), pt(hw * 0.4, hh * 0.2), pt(-hw, hh * 0.2)], PAL.ruinWall, { weight: 0.65 }),
        line([pt(-hw * 0.6, hh), pt(hw, hh), pt(hw, -hh * 0.4)], 1.0, "wall"),
      );
    } else {
      parts.push(
        line([pt(-hw, hh * 0.5), pt(-hw, -hh), pt(hw, -hh), pt(hw, hh * 0.2)], 1.0, "wall"),
        line([pt(-hw * 0.4, hh), pt(hw * 0.7, hh)], 0.85, "wall"),
        plateShape([pt(-hw * 0.65, -hh * 0.65), pt(0, -hh * 0.65), pt(0, 0), pt(-hw * 0.65, 0)], PAL.stone, { weight: 0.55 }),
      );
    }
  }
  return group(...parts);
}

// Delicate engraved current-flow lines inside River Gyoll (kept strictly off Botanic Island & bridges!)
function drawRiverFlowLines() {
  const parts = [];
  const offPts = (side, k, yMin, yMax) => {
    const out = [];
    for (let i = 0; i < GYOLL_CENTER.length; i++) {
      const p = GYOLL_CENTER[i];
      if (p[1] < yMin || p[1] > yMax) continue;
      const bank = side < 0 ? GYOLL_RIB.left[i] : GYOLL_RIB.right[i];
      const q = lerp(p, bank, k).map(round);
      if (insidePoly(GYOLL_POLY, q)) out.push(q);
    }
    return out;
  };
  for (const [side, k, yMin, yMax] of [
    [-1, 0.58, 174, 278], [1, 0.58, 178, 282],
    [-1, 0.62, 474, 524], [1, 0.62, 474, 524],
    [-1, 0.60, 566, 650], [1, 0.60, 566, 650],
    [-1, 0.66, 692, 868], [1, 0.66, 696, 868],
    [-1, 0.34, 834, 930], [1, 0.34, 704, 772],
  ]) {
    const pts = offPts(side, k, yMin, yMax);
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

// ── 5. Reference-Only Cartographic Furniture (Title Plaque, Honest Survey Key, Compass Rose) ──
function buildFurniture() {
  const [tx, ty, tw, th] = TITLE_BOX;
  const [kx, ky, kw, kh] = KEY_BOX;
  return group(
    M.plaque(tx, ty, tw, th, { kind: "plate" }),
    M.plaque(kx, ky, kw, kh, { kind: "plate" }),
    // Row 1: Black Wall & Gates
    shape(box(kx + 16, ky + 36, 24, 7), "metal", PAL.blackWall, "cross"),
    // Row 2: Citadel Hull-Towers
    shape(ring(kx + 28, ky + 60, 6.2, 6.2, 12), "metal", PAL.hullDark, "cross"),
    shape(ring(kx + 28, ky + 60, 2.5, 2.5, 8), "roof", PAL.hullCap),
    // Row 3: Botanic Glass Tholus
    shape(ring(kx + 28, ky + 81, 6.8, 5.6, 12), "glass", PAL.glass),
    line([...ring(kx + 28, ky + 81, 6.8, 5.6, 12), ring(kx + 28, ky + 81, 6.8, 5.6, 12)[0]], 0.7, "wall"),
    // Row 4: Estimated Quarters — matches the ACTUAL hatched irregular city-block polygons!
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
    // Engraved wind compass rose in open SE corner outside Wall
    M.rose(COMPASS_AT[0], COMPASS_AT[1], 36, { kind: "wind" }),
    northGlyph(COMPASS_AT, 36),
  );
}

// ── 6. Full Terrain, Road-Carved Urban Fabric & Wall-Safe Street Network ─────
function buildLand() {
  const hills = [
    // Citadel Hill outer escarpment (kept strictly clear of Atrium, Library & CITADEL OF NESSUS title!)
    [[1098, 548], [1140, 568], [1166, 588]],
    [[848, 728], [886, 744], [916, 750]],
    // Western bluff / Adamnian Steps escarpment overlooking Gyoll
    [[540, 474], [574, 456], [596, 444]],
    [[510, 480], [548, 466], [584, 450]],
    // Gentle northern hills & meadows around Beech Copse Camp, Blue Dimarchi & NW Armiger enclave
    [[648, 212], [716, 194], [786, 200]],
    [[476, 220], [534, 211], [586, 204]],
    // Far outer countryside hills beyond the northern Wall toward Saltus
    [[410, 58], [540, 44], [670, 54]],
    [[975, 58], [1045, 48], [1102, 62]],
  ];

  // Organic multi-lobed woodlands, parks, cypress groves & bosquets
  const forests = [
    // Citadel Necropolis cypress & pine groves
    [
      [768, 520], [786, 496], [812, 480], [842, 472], [872, 482], [892, 500],
      [896, 522], [880, 542], [850, 550], [818, 544], [788, 550], [764, 536],
    ],
    // Botanic Gardens Island bright emerald lawn
    BOTANIC_ISLAND,
    // Poplar grove framing the ground-level Inn of Lost Loves
    [
      [436, 352], [450, 336], [474, 332], [498, 344], [508, 362],
      [496, 382], [472, 388], [446, 384], [430, 368],
    ],
    // Beech Copse Camp bosquets & northern meadows inside the Wall
    [
      [714, 190], [730, 170], [760, 160], [794, 166], [828, 176], [842, 198],
      [826, 218], [796, 226], [762, 218], [732, 224], [712, 208],
    ],
    // Sculpted NW Armiger Parkland framing Sanguinary Field dueling meadow on its west/north side
    [
      [208, 290], [242, 278], [300, 268], [340, 264], [362, 258], [382, 260],
      [356, 276], [304, 292], [290, 306], [272, 316], [232, 306],
    ],
    // Overgrown mossy ruin groves heaving through the Southern Ruins
    [
      [148, 742], [176, 706], [218, 696], [258, 710], [286, 704], [302, 734],
      [284, 764], [252, 774], [218, 796], [174, 784], [146, 764],
    ],
    [
      [318, 834], [348, 808], [386, 798], [422, 812], [438, 836],
      [414, 864], [372, 868], [334, 858],
    ],
  ];

  // Silt-choked marshy river flats along the drowned Southern Ruins meander
  const marshes = [
    [
      [82, 862], [128, 828], [184, 812], [236, 826], [278, 846],
      [292, 886], [244, 922], [176, 932], [112, 918], [74, 892],
    ],
    [
      [442, 768], [482, 744], [526, 742], [564, 764], [556, 802],
      [512, 818], [464, 810], [434, 788],
    ],
  ];

  // Use the named places as junctions so a change of ground moves both
  // the streets and the itineraries that follow them.
  const roads = [
    {
      kind: "highway",
      points: smooth([
        SPOT["ctesiphons-cross"], [584, 336], [622, 266], [686, 240], [752, 258], [810, 238],
      ], 14),
    },
    {
      kind: "highway",
      points: [[810, 238], [817, 197], SPOT["piteous-gate"], [838, 58], [852, -12]],
    },
    {
      kind: "lane",
      points: smooth([
        [686, 240], [716, 198], SPOT["beech-copse-camp"], [817, 197],
      ], 14),
    },
    // The road below the Wall meets the highway inside the northern gate.
    {
      kind: "street",
      points: smooth([
        SPOT["wall-of-nessus"], [486, 202], [548, 189], [622, 179],
        [674, 186], [716, 198],
      ], 14),
    },
    // 1. Illuminated Bridge Grand Avenue: Water Way -> Illuminated Bridge -> Western Inn -> Rag Shop -> Argosy St -> West Wall Postern!
    {
      kind: "avenue",
      points: smooth([
        SPOT["water-way"], [702, 548], SPOT["illuminated-bridge"], [614, 532],
        SPOT["western-nessus-inn"], [472, 498], SPOT["rag-shop"], [362, 532],
        SPOT["argosy-street"], [186, 594], WEST_POSTERN,
      ], 14),
    },
    // 2. Water Way (East Bank riverfront thoroughfare from Southern Wall/Gate of Praise past Algedonic & Bridge to Northern Bridge)
    {
      kind: "avenue",
      points: smooth([
        GATE_PRAISE, [768, 868], [824, 774], [802, 672], SPOT["water-way"], [756, 488], [798, 426], [876, 370], [920, 325],
      ], 14),
    },
    // 3. Iubar Street (Processional east-bank avenue: Bitter Gate -> Cathedral of Nessus -> East Wall Postern!)
    {
      kind: "avenue",
      points: smooth([
        SPOT["bitter-gate"], [1116, 498], [1156, 452], SPOT["cathedral-of-nessus"], [1266, 392], EAST_POSTERN,
      ], 14),
    },
    // 4. Northern Bridge Avenue meets the highway below Piteous Gate.
    {
      kind: "avenue",
      points: smooth([
        SPOT["cathedral-of-nessus"], [1082, 354], [974, 338], [920, 325], NORTH_BRIDGE, [840, 283], [810, 238],
      ], 14),
    },
    // 5. Botanic Gardens Causeway & Adamnian Approach: Ctesiphon's Cross -> Adamnian Steps -> Footbridge -> Botanic Tholus!
    {
      kind: "street",
      points: [
        SPOT["ctesiphons-cross"], [574, 424], SPOT["adamnian-steps"], [630, 441], BOTANIC_BRIDGE, [674, 423], SPOT["botanic-gardens"],
      ],
    },
    // 6. Western Avenue: Ctesiphon's Cross -> Cathedral of Pelerines -> Rag Shop -> Argosy St
    {
      kind: "street",
      points: smooth([
        SPOT["ctesiphons-cross"], [434, 414], SPOT["cathedral-of-the-pelerines"], [364, 468], SPOT["rag-shop"],
      ], 12),
    },
    // A westward approach to the field and a separate highway link.
    {
      kind: "street",
      points: smooth([
        SPOT["ctesiphons-cross"], SPOT["inn-of-lost-loves"], [390, 334], SPOT["sanguinary-field"],
      ], 12),
    },
    {
      kind: "street",
      points: smooth([SPOT["sanguinary-field"], [436, 278], [534, 294], [622, 266]], 12),
    },
    // The track enters the fortress court. The lane passes its east side
    // and joins the road along the northern curtain.
    {
      kind: "track",
      points: [[442, 230], SPOT["blue-dimarchi-fortress"]],
    },
    {
      kind: "lane",
      points: [[436, 278], [442, 230], [452, 207], SPOT["wall-of-nessus"]],
    },
    // A short lane to the western bank above the island.
    {
      kind: "lane",
      points: [SPOT["inn-of-lost-loves"], [554, 340], [654, 320], [724, 332], UPPER_LANDING],
    },
    { kind: "lane", points: [[702, 548], [695, 566], SPOT["gyoll-river"]] },
    // 9. Sanguinary Field West Parkland Link -> Cathedral of the Pelerines
    {
      kind: "lane",
      points: [SPOT["sanguinary-field"], [320, 358], SPOT["cathedral-of-the-pelerines"]],
    },
    // 10. Exterior Citadel North & East Ring Road: Water Way -> Necropolis -> Barbican -> Bitter Gate -> East Escarpment -> House Azure -> Algedonic -> Gate of Praise!
    {
      kind: "street",
      points: smooth([
        SPOT["water-way"], [802, 536], SPOT["citadel-necropolis"], [898, 522], SPOT.barbican, [1014, 526], SPOT["bitter-gate"],
        [1168, 578], [1224, 668], [1182, 766], SPOT["house-azure"], SPOT["algedonic-quarter"], [912, 858], [768, 868], GATE_PRAISE,
      ], 14),
    },
    // 11. Exterior Citadel West-Breach Approach: Water Way -> West Flank outside Breach -> Algedonic Quarter!
    {
      kind: "street",
      points: smooth([
        SPOT["water-way"], [786, 616], [818, 634], [816, 718], [866, 796], SPOT["algedonic-quarter"],
      ], 12),
    },
    // 12. Citadel Interior — Western Breach Entry ([818, 634] -> [850, 626]) into Matachin, Bear, Grand Court & Citadel Center!
    {
      kind: "lane",
      points: [[818, 634], [850, 626], [876, 634], SPOT["matachin-tower"]],
    },
    // From the Corpse Door, skirt the east side of the tower to the Old Yard.
    {
      kind: "lane",
      points: [SPOT["citadel-necropolis"], SPOT["corpse-door"], [898, 578], [934, 580],
        [940, 618], SPOT["old-yard"], SPOT["citadel-of-nessus"]],
    },
    {
      kind: "lane",
      points: [SPOT["matachin-tower"], SPOT["old-yard"]],
    },
    // 14. Barbican and northern corridor between the two keeps.
    {
      kind: "lane",
      points: [SPOT.barbican, [944, 564], [934, 580], [984, 598], SPOT["broken-court"], SPOT["atrium-of-time"]],
    },
    // 15. Citadel Interior — Bitter Gate Entry -> Broken Court -> Citadel Library Gallery!
    {
      kind: "lane",
      points: [SPOT["bitter-gate"], SPOT["broken-court"], SPOT["atrium-of-time"], [1126, 670], SPOT["citadel-library"]],
    },
    // 16. Citadel Interior — Southern Courtyard Loop (Matachin -> Bear -> Grand Court -> Citadel Center -> Broken Court, zero tower collisions!)
    {
      kind: "lane",
      points: [[876, 634], SPOT["bear-tower"], SPOT["grand-court"], [986, 680], SPOT["citadel-of-nessus"], [984, 598]],
    },
    // 17. Citadel Interior — Short spurs to Witches' Keep, Great Keep, Bell Keep & Matachin cells
    { kind: "lane", points: [[944, 564], SPOT["witches-keep"]] },
    { kind: "lane", points: [SPOT["citadel-of-nessus"], SPOT["great-keep"]] },
    { kind: "lane", points: [SPOT["grand-court"], SPOT["bell-keep"]] },
    // Keep the towpath on the west bank. The road to the southern gate
    // branches from the east end of the southern bridge.
    {
      kind: "track",
      points: smooth([
        SPOT["western-nessus-inn"], [546, 548], [526, 626], [484, 662], [438, 716], [358, 730], SPOT["southern-ruins-of-nessus"],
      ], 14),
    },
    { kind: "lane", points: [[438, 716], SPOT["ancient-pier-southern-nessus"]] },
    {
      kind: "track",
      points: smooth([[658, 716], [620, 766], [562, 830], GATE_SORROWING, [544, 976]], 14),
    },
    // 19. Gate of Praise Southern Exit -> south beyond the Wall
    {
      kind: "track",
      points: [GATE_PRAISE, [672, 976]],
    },
    // 20. Western Nessus Inn -> Nessus Center -> Ctesiphon's Cross (clean north-south west-bank corridor!)
    {
      kind: "lane",
      points: [SPOT["western-nessus-inn"], SPOT.nessus, SPOT["ctesiphons-cross"]],
    },
    // 21. East Bank Secondary Link: Citadel Library East Flank -> Cathedral of Nessus
    {
      kind: "lane",
      points: [[1224, 668], [1268, 566], [1246, 474], SPOT["cathedral-of-nessus"]],
    },
    // 22. Southern Bridge Crossing connecting Southern Ruins Towpath cleanly to East Bank Water Way!
    {
      kind: "street",
      points: [[484, 662], [516, 635], SOUTH_BRIDGE, [640, 705], [658, 716], [746, 738], [824, 774]],
    },
  ];

  // Organic irregular city-block fabric subdivided per quarter (every block is carved strictly CLEAR of all roads!)
  const quarters = [
    // 1. Western Nessus Inn & Riverfront Tenements
    { poly: [[512, 568], [612, 556], [584, 638], [520, 666], [480, 620]], goal: 720, seed: 11, hatch: "diagonal" },
    // 2. Rag Shop & Central-West Artisan Quarter
    { poly: [[336, 496], [412, 472], [490, 490], [486, 562], [374, 594], [318, 554]], goal: 840, seed: 17, hatch: "diagonal" },
    // 3. Argosy Street & Outer West Tenements (split north & south of Argosy St cleanly!)
    { poly: [[96, 434], [296, 432], [310, 548], [190, 578], [88, 588], [82, 502]], goal: 1100, seed: 23, hatch: "diagonal", skip: 0.12 },
    { poly: [[92, 620], [298, 584], [344, 646], [238, 672], [112, 666]], goal: 1160, seed: 25, hatch: "diagonal", skip: 0.18 },
    // 4. Upper West Bank (between Rag Shop, Ctesiphon's Cross & Adamnian bluff)
    { poly: [[386, 396], [514, 394], [576, 444], [556, 520], [472, 486], [392, 456]], goal: 900, seed: 29, hatch: "horizontal" },
    // 5. Mid-West Noble Enclave (between Ctesiphon's Cross & Northern Highway)
    { poly: [[558, 326], [682, 294], [728, 354], [634, 412], [554, 394]], goal: 1080, seed: 31, hatch: "horizontal" },
    // 6. NW Armiger Villas & Estates (balances NW quadrant gracefully around Sanguinary Field & Pelerines!)
    { poly: [[112, 304], [218, 286], [286, 344], [272, 418], [108, 416]], goal: 1450, seed: 33, hatch: "horizontal", skip: 0.34 },
    // 7. Algedonic Quarter (dense narrow-laned southeastern district below Citadel)
    { poly: [[844, 756], [1018, 756], [1148, 774], [1114, 872], [936, 882], [834, 834]], goal: 740, seed: 37, hatch: "diagonal" },
    // 8. Outer Southeast Wards (east of Citadel Library & Algedonic Quarter)
    { poly: [[1196, 536], [1328, 504], [1334, 684], [1234, 796], [1186, 742], [1214, 642]], goal: 1120, seed: 43, hatch: "diagonal", skip: 0.12 },
    // 9. East Bank Noble & Cathedral Quarter (along Iubar Street)
    { poly: [[898, 342], [1148, 326], [1306, 386], [1282, 514], [1072, 526], [934, 496], [858, 436]], goal: 1060, seed: 47, hatch: "horizontal", skip: 0.08 },
    // 10. Upper Northeast Suburbs inside Wall (east of Gyoll)
    { poly: [[994, 212], [1152, 206], [1288, 286], [1274, 356], [1096, 336], [954, 286]], goal: 1240, seed: 53, hatch: "horizontal", skip: 0.14 },
    // 11. Lower East Bank Tenements (south of Water Way toward Southern Wall)
    { poly: [[642, 688], [766, 666], [824, 764], [818, 862], [656, 864], [588, 796]], goal: 1020, seed: 59, hatch: "diagonal", skip: 0.22 },
    // 12. Decaying Southern Ruins (sparse hollow ruin blocks fading into marsh & trees)
    { poly: [[242, 656], [462, 636], [486, 720], [362, 774], [224, 778], [164, 724]], goal: 1320, seed: 67, hatch: "none", skip: 0.42 },
  ];

  const keepOuts = [
    [SPOT["citadel-of-nessus"], 148],
    [SPOT["citadel-library"], 54],
    [SPOT["citadel-necropolis"], 52],
    [SPOT["botanic-gardens"], 58],
    [SPOT["sanguinary-field"], 56],
    [SPOT["blue-dimarchi-fortress"], 52],
    [SPOT["cathedral-of-nessus"], 40],
    [SPOT["cathedral-of-the-pelerines"], 34],
    [SPOT["inn-of-lost-loves"], 30],
    [SPOT["house-azure"], 30],
    [SPOT["ctesiphons-cross"], 24],
    [SPOT["beech-copse-camp"], 42],
    [SPOT["western-nessus-inn"], 24],
    [SPOT["rag-shop"], 24],
    [SPOT["nessus"], 26],
    [SPOT["adamnian-steps"], 32],
    [WEST_POSTERN, 24],
    [EAST_POSTERN, 24],
  ];

  const blocks = [];
  for (const q of quarters) {
    const made = subdivideQuarter(q.poly, q);
    for (const b of made) {
      const c = centroid(b.points);
      if (insidePoly(GYOLL_POLY, c) || distToLine(c, GYOLL_CENTER) < 40) continue;
      if (distToLine(c, WALL_RING_PTS) < 22) continue;
      if (keepOuts.some(([pt, r]) => dist(c, pt) < r)) continue;
      if (b.points.some((p) => insidePoly(GYOLL_POLY, p))) continue;
      // Carve road corridors cleanly — ZERO roads or tracks slice through solid urban blocks!
      if (roads.some((r) => polyCrossesLine(b.points, r.points, r.kind === "highway" || r.kind === "avenue" ? 5.6 : 4.2))) continue;
      blocks.push(b);
    }
  }

  // Distinct Necropolis cemetery block & cleanly separated Citadel civic courtyards (ZERO fin overlap!)
  blocks.push(
    {
      points: smooth(beside(SPOT["citadel-necropolis"], [[-48, -12], [4, -30], [44, -2], [22, 32], [-32, 26]]), 10, true).map((p) => p.map(round)),
      kind: "cemetery",
      hatch: "cross",
    },
    // The Old Yard lies by the main door, south of the Great Keep.
    { points: box(...shift(SPOT["old-yard"], -15, -11), 30, 22).map((p) => p.map(round)), kind: "civic", hatch: "none" },
    // Grand Court (cleanly between Bear Tower and Bell Keep!)
    { points: box(...shift(SPOT["grand-court"], -26, -16), 52, 32).map((p) => p.map(round)), kind: "civic", hatch: "none" },
    // Citadel Library & Pinakotheken forecourt
    { points: box(...shift(SPOT["citadel-library"], -30, -24), 52, 42).map((p) => p.map(round)), kind: "civic", hatch: "cross" },
  );

  return { coast: [], lakes: [], rivers: [], ridges: [], hills, forests, deserts: [], marshes, blocks, roads };
}

// Open the channel between the two piers of the water gate.
function wallReaches() {
  const i = WALL_CORNERS.indexOf(GYOLL_WATER_GATE);
  const pier = (p) => lerp(GYOLL_WATER_GATE, p, 26 / dist(GYOLL_WATER_GATE, p));
  return [
    [...WALL_CORNERS.slice(0, i), pier(WALL_CORNERS[i - 1])],
    [pier(WALL_CORNERS[i + 1]), ...WALL_CORNERS.slice(i + 1)],
  ];
}

function buildScene() {
  const parts = [];

  // 1. River Gyoll dark curving channel, engraved current lines & stone quay embankments
  parts.push(drawRiverQuays(), shape(GYOLL_POLY, "water"), drawRiverFlowLines());

  // 2. Botanic Gardens Island, west-bank footbridge & single soaring faceted crystal tholus (NS1 Ch. 19!)
  parts.push(
    shape(BOTANIC_ISLAND.map(([x, y]) => [x + 2, y + 2.5]), "shade"),
    plateShape(BOTANIC_ISLAND, PAL.islandGreen, { weight: 0.9 }),
    drawBotanicFootbridge(BOTANIC_BRIDGE),
    drawBotanicGlassTholus(SPOT["botanic-gardens"]),
  );

  // 3. Three proud Gyoll bridges (Illuminated Bridge with guardroom bartizans + Northern & Southern crossings)
  parts.push(
    drawBridge(SPOT["illuminated-bridge"], 10.3, 90, 14, { bartizans: true }),
    drawBridge(NORTH_BRIDGE, 27.7, 80, 10),
    drawBridge(SOUTH_BRIDGE, 29.4, 104, 9.5),
  );

  // 4. Faceted Ancient Black-Metal Wall of Nessus, Separated Piteous Gate, Gyoll Water-Gate,
  //    Twin Southern Gates (Sorrowing & Praise), and West/East Postern Gates!
  const allGates = [SPOT["piteous-gate"], GYOLL_WATER_GATE, GATE_SORROWING, GATE_PRAISE, WEST_POSTERN, EAST_POSTERN];
  parts.push(
    ...wallReaches().map((corners) => drawFacetedWall(corners, subdivideFacetedWall(corners, 44), 14.5, allGates)),
    drawGatehouse(SPOT["piteous-gate"], -4, 38, 26),
    drawWaterGate(GYOLL_WATER_GATE, 16, 54, 16),
    drawGatehouse(GATE_SORROWING, 2, 32, 22),
    drawGatehouse(GATE_PRAISE, 2, 32, 22),
    drawGatehouse(WEST_POSTERN, 88, 26, 18),
    drawGatehouse(EAST_POSTERN, 76, 26, 18),
  );

  // 5. Keep the two courts separate. Reach Grand Court from either side.
  parts.push(
    drawNecropolisTombs(),
    shape(box(...shift(SPOT["grand-court"], -27, -20), 54, 3), "metal", PAL.hullMid),
    shape(ribbon(CITADEL_WALL_MAIN, 6.4), "metal", PAL.blackWall, "cross"),
    line(CITADEL_WALL_MAIN, 0.9, "wall"),
    // Fallen slabs of unsmeltable grey metal in the Western curtain-wall breach
    shape(box(846, 610, 10, 6), "metal", PAL.hullDark),
    shape(box(844, 636, 10, 6), "metal", PAL.hullDark),
    drawGatehouse(SPOT.barbican, -2, 24, 16),
    drawGatehouse(SPOT["bitter-gate"], 18, 18, 13),
    drawGatehouse(SPOT["corpse-door"], -42, 14, 10),
    drawAtriumSundial(SPOT["atrium-of-time"]),
    starshipTower(SPOT["great-keep"], 16, { fins: 4, turn: 22 }),
    starshipTower(SPOT["matachin-tower"], 14.5, { fins: 4, turn: 38 }),
    starshipTower(SPOT["bear-tower"], 11.5, { fins: 3, turn: 42 }),
    starshipTower(SPOT["witches-keep"], 11, { fins: 3, turn: -15, tilt: 1.8 }),
    starshipTower(SPOT["bell-keep"], 10, { fins: 4, turn: 45 }),
    // Twin wings of the library, with the gallery between them.
    plateShape(box(...shift(SPOT["citadel-library"], -30, -24), 52, 16), PAL.stone, { hatch: "cross" }),
    plateShape(box(...shift(SPOT["citadel-library"], -30, 2), 52, 16), PAL.stone, { hatch: "cross" }),
  );

  // 6. Iconic Landmarks Across Nessus & Broken Southern Ruins Masonry
  parts.push(
    drawAdamnianSteps(SPOT["adamnian-steps"]),
    drawInnOfLostLoves(SPOT["inn-of-lost-loves"]),
    drawSanguinaryGlade(SPOT["sanguinary-field"]),
    drawBlueDimarchi(SPOT["blue-dimarchi-fortress"]),
    drawCruciformCathedral(SPOT["cathedral-of-nessus"], -16),
    drawPelerinesTent(SPOT["cathedral-of-the-pelerines"]),
    drawHouseAzure(SPOT["house-azure"]),
    drawCtesiphonsCross(SPOT["ctesiphons-cross"]),
    drawAncientPier(),
    plateShape(box(SPOT["western-nessus-inn"][0] - 11, SPOT["western-nessus-inn"][1] - 8, 22, 16), PAL.stoneLight),
    plateShape(box(SPOT["rag-shop"][0] - 10, SPOT["rag-shop"][1] - 7, 20, 14), PAL.stoneLight),
    drawBrokenRuinsArchitecture(),
  );

  // 7. Reference-Only Cartographic Furniture (Title Plaque, Honest Survey Key, Compass Rose)
  parts.push(buildFurniture());

  return tidy(group(...parts));
}

// ── 7. Wall-Safe, Gate-Respecting Road Router (Zero wall-punching, Zero "Journey off its road"!) ──
// Intact Citadel wall segments that NO cross-road jump may cross!
const INTACT_CITADEL_SEGS = [];
for (let i = 0; i < CITADEL_WALL_MAIN.length - 1; i++) {
  const a = CITADEL_WALL_MAIN[i], b = CITADEL_WALL_MAIN[i + 1];
  INTACT_CITADEL_SEGS.push([a, b]);
}
const CITADEL_GATES = [SPOT["corpse-door"], SPOT.barbican, SPOT["bitter-gate"], [850, 626]];
function crossesIntactWall(a, b) {
  const mid = lerp(a, b, 0.5);
  if (CITADEL_GATES.some((g) => dist(mid, g) < 16 || dist(a, g) < 12 || dist(b, g) < 12)) return false;
  return INTACT_CITADEL_SEGS.some(([w1, w2]) => segCross(a, b, w1, w2));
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
      const steps = i ? Math.max(1, Math.ceil(dist(pts[i - 1], q) / 12)) : 1;
      for (let k = 0; k < steps; k++) {
        const at = i ? lerp(pts[i - 1], q, (k + 1) / steps) : q;
        nodes.push({ at, lineId });
        links.push([]);
        if (i || k) addLink(nodes.length - 2, nodes.length - 1, dist(nodes[nodes.length - 2].at, at));
      }
    });
  });
  // Tight 13u cross-road snap with strict intact-wall barrier check!
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].lineId === nodes[j].lineId) continue;
      const d = dist(nodes[i].at, nodes[j].at);
      if (d < 13 && !crossesIntactWall(nodes[i].at, nodes[j].at)) addLink(i, j, d);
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
    if (dist(a, b) < 34 && !crossesIntactWall(a, b)) {
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [[round(mx - (dy / l) * 5), round(my + (dx / l) * 5)]];
    }
    // First honor any single continuous road polyline that joins both endpoints directly!
    for (const r of land.roads) {
      if (["wall", "sealane", "canal"].includes(r.kind)) continue;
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
        const simp = M.simplify(slice, 3.8).filter((p) => dist(p, a) > 10 && dist(p, b) > 10);
        return (simp.length ? simp : [lerp(a, b, 0.5)]).map((p) => p.map(round));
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
      throw Error(`No street between ${a} and ${b}`);
    }
    const raw = [];
    for (let i = goal; i >= 0; i = back[i]) raw.unshift(nodes[i].at);
    const simp = M.simplify(raw, 2.4).filter((p) => dist(p, a) > 10 && dist(p, b) > 10);
    return (simp.length ? simp : [lerp(a, b, 0.5)]).map((p) => p.map(round));
  }
  function riverWay(a, b) {
    // Follow the channel below the island, then pass the dome on its east.
    // Include the walk to each landing at the ends of the boat trip.
    const pier = SPOT["ancient-pier-southern-nessus"];
    const ruins = SPOT["southern-ruins-of-nessus"];
    const inn = SPOT["inn-of-lost-loves"];
    const quay = SPOT["gyoll-river"];
    const lower = M.simplify(GYOLL_CENTER.filter(([, y]) => y >= quay[1] && y <= pier[1]), 2.5).reverse();
    const upper = [
      SPOT["illuminated-bridge"], [678, 486],
      ...beside(SPOT["botanic-gardens"], [[-6, 56], [26, 44], [53, 17], [60, -17], [92, -48]]),
      UPPER_LANDING,
    ];
    const point = (p) => p === ruins ? [p, ...walk(p, pier), pier] : [p];
    const upstream = a[1] > b[1];
    const [from, to] = upstream ? [a, b] : [b, a];
    if (![pier, ruins, quay].includes(from) || ![quay, inn].includes(to)) {
      throw Error(`No landing for the river passage between ${a} and ${b}`);
    }
    const via = [
      ...point(from),
      ...(from === quay ? [] : lower),
      ...(to === quay ? [quay] : [...upper, ...walk(UPPER_LANDING, inn), inn]),
    ];
    if (!upstream) via.reverse();
    return via.slice(1, -1).map((p) => p.map(round));
  }
  return { walk, riverWay };
}

module.exports = {
  SPOT,
  PAL,
  TITLE_BOX,
  KEY_BOX,
  COMPASS_AT,
  GYOLL_CENTER,
  WALL_RING_PTS,
  CITADEL_WALL_MAIN,
  buildLand,
  buildScene,
  buildRouter,
};
