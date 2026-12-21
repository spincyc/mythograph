#!/usr/bin/env node
// node tools/generators/malazan-capustan.js
// Deterministic, byte-idempotent urban siege survey generator for:
//   malazan-capustan · Capustan · Siege of the Three Walls (Memories of Ice)
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { smooth, rough, ring } = require("../kit/shapes");
const { writeJSON } = require("../kit/write");

const REPO = path.resolve(__dirname, "../..");
const OUT_DIR = path.join(REPO, "data", "malazan-capustan");

const MOI = "Steven Erikson, Memories of Ice (Tor)";
const SOURCES = [
  `${MOI}, Ch. 3`,
  `${MOI}, Ch. 6`,
  `${MOI}, Ch. 7`,
  `${MOI}, Ch. 10`,
  `${MOI}, Ch. 14`,
  `${MOI}, Ch. 16`,
  `${MOI}, Ch. 17`,
  `${MOI}, Ch. 18`,
  `${MOI}, Ch. 19`,
  `${MOI}, Ch. 20`,
  `${MOI}, Ch. 21`,
];

const r1 = (n) => Math.round(n * 10) / 10;
const pt = (x, y) => [r1(x), r1(y)];
const pts = (arr) => arr.map(([x, y]) => pt(x, y));

// Deterministic PRNG for organic urban & natural variation (zero Math.random)
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Natural organic polygon (smooth + rough) so woods and salt marshes never look cut with scissors
function naturalPoly(rawPts, amp = 5.5, seed = 1, step = 16) {
  const sm = smooth(rawPts, step, true);
  return rough(sm, { amp, seed, closed: true }).map(([x, y]) => pt(x, y));
}

// Natural organic open curve (smooth + gentle rough) for streams and coastal banks
function naturalLine(rawPts, amp = 2.6, seed = 1, step = 16) {
  const sm = smooth(rawPts, step, false);
  return rough(sm, { amp, seed, closed: false }).map(([x, y]) => pt(x, y));
}

// Build a circular self-contained Capan Camp: curved residential wedge blocks
// encircling an open tribal hub, ringed by a high circular masonry Camp wall
// with narrow ramped gate gaps.
function addCircularCamp(blocks, roads, structures, cfg) {
  const { name, cx, cy, rOuter, rInner, wedges = 6, gapAngles = [Math.PI / 2], seed = 1 } = cfg;
  const rnd = mulberry32(seed);
  const step = (Math.PI * 2) / wedges;
  const padAng = 0.082;

  for (let i = 0; i < wedges; i++) {
    const a0 = i * step + padAng;
    const a1 = (i + 1) * step - padAng;
    const am = (a0 + a1) * 0.5;
    const ro0 = rOuter - 2.4 + (rnd() - 0.5) * 1.6;
    const ro1 = rOuter - 2.4 + (rnd() - 0.5) * 1.6;
    const ri0 = rInner + (rnd() - 0.5) * 1.3;
    const ri1 = rInner + (rnd() - 0.5) * 1.3;
    const poly = [
      pt(cx + Math.cos(a0) * ro0, cy + Math.sin(a0) * ro0),
      pt(cx + Math.cos(am) * (rOuter - 1.9), cy + Math.sin(am) * (rOuter - 1.9)),
      pt(cx + Math.cos(a1) * ro1, cy + Math.sin(a1) * ro1),
      pt(cx + Math.cos(a1) * ri1, cy + Math.sin(a1) * ri1),
      pt(cx + Math.cos(am) * (rInner - 0.5), cy + Math.sin(am) * (rInner - 0.5)),
      pt(cx + Math.cos(a0) * ri0, cy + Math.sin(a0) * ri0),
    ];
    blocks.push({
      points: poly,
      kind: "district",
      hatch: i % 3 === 0 ? "horizontal" : "diagonal",
      minZoom: 1.0,
    });
  }

  // Circular Camp wall split cleanly at gateway gaps
  const sortedGaps = gapAngles
    .map((a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2))
    .sort((a, b) => a - b);
  const gapHalf = 0.16;
  const spans = [];
  if (sortedGaps.length === 1) {
    spans.push([sortedGaps[0] + gapHalf, sortedGaps[0] + Math.PI * 2 - gapHalf]);
  } else {
    for (let i = 0; i < sortedGaps.length; i++) {
      const start = sortedGaps[i] + gapHalf;
      const end = (i + 1 < sortedGaps.length ? sortedGaps[i + 1] : sortedGaps[0] + Math.PI * 2) - gapHalf;
      if (end > start + 0.15) spans.push([start, end]);
    }
  }
  for (const [s, e] of spans) {
    const segs = Math.max(8, Math.round(((e - s) / (Math.PI * 2)) * 22));
    const arcPts = [];
    for (let k = 0; k <= segs; k++) {
      const a = s + ((e - s) * k) / segs;
      arcPts.push(pt(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter));
    }
    roads.push({ name: `${name} Rampart`, kind: "wall", minZoom: 1.0, points: arcPts });
  }

  // Internal lane ringing the private central open ground
  const hubPts = [];
  for (let k = 0; k <= 12; k++) {
    const a = (Math.PI * 2 * k) / 12;
    hubPts.push(pt(cx + Math.cos(a) * (rInner - 2.8), cy + Math.sin(a) * (rInner - 2.8)));
  }
  roads.push({ name: `${name} Courtyard`, kind: "lane", minZoom: 1.5, points: hubPts });

  // Ramped entry stair / gate cheeks at each gap
  for (const ga of sortedGaps) {
    const gx = cx + Math.cos(ga) * (rOuter + 1.8);
    const gy = cy + Math.sin(ga) * (rOuter + 1.8);
    const tx = -Math.sin(ga) * 4.2;
    const ty = Math.cos(ga) * 4.2;
    const nx = Math.cos(ga) * 3.8;
    const ny = Math.sin(ga) * 3.8;
    structures.push({
      points: [
        pt(gx - tx - nx * 0.5, gy - ty - ny * 0.5),
        pt(gx - tx + nx * 0.5, gy - ty + ny * 0.5),
        pt(gx - tx * 0.55 + nx * 0.5, gy - ty * 0.55 + ny * 0.5),
        pt(gx - tx * 0.55 - nx * 0.5, gy - ty * 0.55 - ny * 0.5),
      ],
      kind: "metal",
      tint: "#c5b393",
      hatch: "none",
    });
    structures.push({
      points: [
        pt(gx + tx * 0.55 - nx * 0.5, gy + ty * 0.55 - ny * 0.5),
        pt(gx + tx * 0.55 + nx * 0.5, gy + ty * 0.55 + ny * 0.5),
        pt(gx + tx + nx * 0.5, gy + ty + ny * 0.5),
        pt(gx + tx - nx * 0.5, gy + ty - ny * 0.5),
      ],
      kind: "metal",
      tint: "#c5b393",
      hatch: "none",
    });
  }
}

// Helper for crisp polygonal bastion tower in geography.structures (Ink-safe metal kind)
function addTower(structures, cx, cy, r = 6.2, sides = 6) {
  const poly = [];
  for (let i = 0; i < sides; i++) {
    const a = (Math.PI * 2 * i) / sides + Math.PI / sides;
    poly.push(pt(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
  structures.push({ points: poly, kind: "metal", tint: "#c5b393", hatch: "none" });
}

// Helper for twin gatehouse bastion towers straddling a gate opening
function addGatehouse(structures, cx, cy, angleDeg, sep = 11.5, r = 5.6) {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * sep;
  const dy = Math.sin(rad) * sep;
  addTower(structures, cx - dx, cy - dy, r, 6);
  addTower(structures, cx + dx, cy + dy, r, 6);
}

// Helper for engraved Pannion flat-bottomed transport barge on Catlin River
function addBarge(structures, lines, cx, cy, angleDeg, len = 24, wid = 7.5) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad), uy = Math.sin(rad);
  const vx = -uy, vy = ux;
  const hl = len * 0.5, hw = wid * 0.5;
  const poly = [
    pt(cx - ux * hl, cy - uy * hl),
    pt(cx - ux * hl * 0.72 + vx * hw, cy - uy * hl * 0.72 + vy * hw),
    pt(cx + ux * hl * 0.72 + vx * hw, cy + uy * hl * 0.72 + vy * hw),
    pt(cx + ux * hl, cy + uy * hl),
    pt(cx + ux * hl * 0.72 - vx * hw, cy + uy * hl * 0.72 - vy * hw),
    pt(cx - ux * hl * 0.72 - vx * hw, cy - uy * hl * 0.72 - vy * hw),
  ];
  structures.push({ points: poly, kind: "roof", hatch: "none", tint: "#9e7c56" });
  lines.push({
    points: [pt(cx - ux * hl * 0.55, cy - uy * hl * 0.55), pt(cx + ux * hl * 0.55, cy + uy * hl * 0.55)],
    kind: "wall",
    weight: 0.7,
  });
}

// Helper for engraved Pannion floating pontoon bridge spanning water (drawn in structures/lines so it crosses coast!)
function addPontoonBridge(structures, lines, x0, y0, x1, y1, pontoons = 5) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const vx = -uy, vy = ux;
  // Twin plank rails
  lines.push({ points: [pt(x0 + vx * 3.4, y0 + vy * 3.4), pt(x1 + vx * 3.4, y1 + vy * 3.4)], kind: "wall", weight: 1.25 });
  lines.push({ points: [pt(x0 - vx * 3.4, y0 - vy * 3.4), pt(x1 - vx * 3.4, y1 - vy * 3.4)], kind: "wall", weight: 1.25 });
  // Timber roadway fill
  structures.push({
    points: [
      pt(x0 + vx * 3.2, y0 + vy * 3.2),
      pt(x1 + vx * 3.2, y1 + vy * 3.2),
      pt(x1 - vx * 3.2, y1 - vy * 3.2),
      pt(x0 - vx * 3.2, y0 - vy * 3.2),
    ],
    kind: "roof",
    hatch: "none",
    tint: "#bfa37a",
  });
  // Floating pontoon boats moored perpendicular beneath the planking
  for (let i = 1; i <= pontoons; i++) {
    const t = i / (pontoons + 1);
    const px = x0 + dx * t, py = y0 + dy * t;
    structures.push({
      points: [
        pt(px - vx * 9 - ux * 2.2, py - vy * 9 - uy * 2.2),
        pt(px + vx * 9 - ux * 2.2, py + vy * 9 - uy * 2.2),
        pt(px + vx * 9 + ux * 2.2, py + vy * 9 + uy * 2.2),
        pt(px - vx * 9 + ux * 2.2, py - vy * 9 + uy * 2.2),
      ],
      kind: "roof",
      hatch: "none",
      tint: "#8e6d4a",
    });
  }
}

// Helper for plan-view timber siege-catapult battery behind an earthen fascine berm (Ch. 14)
function addSiegeBattery(structures, lines, cx, cy, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.cos(rad), uy = Math.sin(rad);
  const vx = -uy, vy = ux;
  // Protective earthen fascine berm arc facing the walls
  const berm = [
    pt(cx + ux * 4.5 - vx * 9.5, cy + uy * 4.5 - vy * 9.5),
    pt(cx + ux * 8.0 - vx * 5.0, cy + uy * 8.0 - vy * 5.0),
    pt(cx + ux * 8.0 + vx * 5.0, cy + uy * 8.0 + vy * 5.0),
    pt(cx + ux * 4.5 + vx * 9.5, cy + uy * 4.5 + vy * 9.5),
    pt(cx + ux * 2.2 + vx * 7.8, cy + uy * 2.2 + vy * 7.8),
    pt(cx + ux * 5.2 + vx * 3.8, cy + uy * 5.2 + vy * 3.8),
    pt(cx + ux * 5.2 - vx * 3.8, cy + uy * 5.2 - vy * 3.8),
    pt(cx + ux * 2.2 - vx * 7.8, cy + uy * 2.2 - vy * 7.8),
  ];
  structures.push({ points: berm, kind: "metal", tint: "#a99374", hatch: "none" });
  // Rectangular timber catapult deck frame behind the berm
  const frame = [
    pt(cx - ux * 6.5 - vx * 4.2, cy - uy * 6.5 - vy * 4.2),
    pt(cx + ux * 2.5 - vx * 4.2, cy + uy * 2.5 - vy * 4.2),
    pt(cx + ux * 2.5 + vx * 4.2, cy + uy * 2.5 + vy * 4.2),
    pt(cx - ux * 6.5 + vx * 4.2, cy - uy * 6.5 + vy * 4.2),
  ];
  structures.push({ points: frame, kind: "roof", tint: "#8c6b47", hatch: "none" });
  // Internal timber catapult arm & crossbar strictly inside the deck footprint
  lines.push({
    points: [pt(cx - ux * 5.0, cy - uy * 5.0), pt(cx + ux * 1.6, cy + uy * 1.6)],
    kind: "wall",
    weight: 0.9,
  });
  lines.push({
    points: [pt(cx - ux * 1.0 - vx * 3.2, cy - uy * 1.0 - vy * 3.2), pt(cx - ux * 1.0 + vx * 3.2, cy - uy * 1.0 + vy * 3.2)],
    kind: "wall",
    weight: 0.75,
  });
}

// Helper for engraved copperplate marsh water-dashes & reed tufts (renders cleanly in BOTH Parchment & Ink!)
function addMarshEngraving(lines, poly, seed = 1, stepX = 18, stepY = 12, skipBox = null) {
  const rnd = mulberry32(seed);
  // Subtle dashed marsh perimeter outline
  lines.push({ points: [...poly, poly[0]], kind: "guide", weight: 0.7 });
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  const inside = (px, py) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  for (let y = y0 + 8; y < y1 - 6; y += stepY) {
    for (let x = x0 + 10; x < x1 - 10; x += stepX) {
      const mx = x + (rnd() - 0.5) * stepX * 0.55;
      const my = y + (rnd() - 0.5) * stepY * 0.45;
      if (skipBox && mx >= skipBox[0] && mx <= skipBox[2] && my >= skipBox[1] && my <= skipBox[3]) continue;
      if (!inside(mx, my) || !inside(mx - 6, my) || !inside(mx + 6, my)) continue;
      const hw = 4.2 + rnd() * 3.8;
      // Classic horizontal marsh waterline dash
      lines.push({ points: [pt(mx - hw, my), pt(mx + hw, my)], kind: "wall", weight: 0.5 });
      if (rnd() < 0.55) {
        // Tiny engraved vertical reed tufts rising off the waterline
        lines.push({ points: [pt(mx - 1.4, my), pt(mx - 2.3, my - 3.6)], kind: "wall", weight: 0.45 });
        lines.push({ points: [pt(mx + 0.6, my), pt(mx + 1.0, my - 4.2)], kind: "wall", weight: 0.45 });
        lines.push({ points: [pt(mx + 2.4, my), pt(mx + 3.4, my - 3.1)], kind: "wall", weight: 0.45 });
      }
    }
  }
}

// Helper for subtle Ink-safe woodland edge contours & canopy scallops
function addWoodlandContour(lines, poly, seed = 1) {
  const rnd = mulberry32(seed);
  lines.push({ points: [...poly, poly[0]], kind: "guide", weight: 0.72 });
  // Scattered tiny canopy crown arcs inside the wood for crisp Ink legibility
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of poly) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  const inside = (px, py) => {
    let hit = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  for (let y = y0 + 14; y < y1 - 10; y += 18) {
    for (let x = x0 + 14; x < x1 - 14; x += 22) {
      const tx = x + (rnd() - 0.5) * 10;
      const ty = y + (rnd() - 0.5) * 7;
      if (!inside(tx, ty) || !inside(tx - 6, ty) || !inside(tx + 6, ty) || !inside(tx, ty - 5)) continue;
      if (rnd() < 0.65) {
        lines.push({
          points: [pt(tx - 4.5, ty + 0.8), pt(tx - 2.2, ty - 2.4), pt(tx + 0.6, ty - 2.8), pt(tx + 3.6, ty - 1.6), pt(tx + 4.8, ty + 0.8)],
          kind: "wall",
          weight: 0.45,
        });
      }
    }
  }
}

// Helper for subtle engraved campaign/siege directional chevron arrow in geography.lines
function addCampaignArrow(lines, curvePts, headLen = 9.5) {
  lines.push({ points: pts(curvePts), kind: "guide", weight: 1.4 });
  const n = curvePts.length;
  const [x1, y1] = curvePts[n - 2];
  const [x2, y2] = curvePts[n - 1];
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const a1 = ang + Math.PI * 0.78;
  const a2 = ang - Math.PI * 0.78;
  lines.push({
    points: [
      pt(x2 + Math.cos(a1) * headLen, y2 + Math.sin(a1) * headLen),
      pt(x2, y2),
      pt(x2 + Math.cos(a2) * headLen, y2 + Math.sin(a2) * headLen),
    ],
    kind: "guide",
    weight: 1.55,
  });
}

// Helper for engraved pavilion tent cluster in siege/relief camps
function addCampCluster(structures, cx, cy, count, radius, seed) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (rnd() - 0.5) * 0.35;
    const d = radius * (0.42 + rnd() * 0.62);
    const tx = cx + Math.cos(a) * d;
    const ty = cy + Math.sin(a) * d;
    const w = 6.2 + rnd() * 4.8;
    const h = 4.6 + rnd() * 3.4;
    structures.push({
      points: [pt(tx - w / 2, ty - h / 2), pt(tx + w / 2, ty - h / 2), pt(tx + w / 2, ty + h / 2), pt(tx - w / 2, ty + h / 2)],
      kind: "roof",
      hatch: "none",
      tint: "#b89f7d",
    });
  }
}

function buildCapustan() {
  // ── 1. COAST, SINUOUS CATLIN RIVER ESTUARY, MARSHES, HILLS & WOODS ────────
  // Smooth organic East Coast curving west into a gently meandering Catlin River north bank,
  // opening wide into the Eastern Sea so the SE cartouche sits cleanly over open bay water.
  const eastCoastAndNorthBank = naturalLine(
    [
      [1156, -40],
      [1146, 36],
      [1132, 114],
      [1112, 198],
      [1092, 286],
      [1082, 376],
      [1078, 464],
      [1070, 548],
      [1054, 622],
      [1024, 684],
      [978, 734],
      [918, 764],
      [838, 774],
      [744, 772],
      [642, 780],
      [534, 796],
      [422, 804],
      [308, 798],
      [192, 802],
      [76, 814],
      [-40, 818],
    ],
    2.4,
    301,
    24,
  );
  const northMainland = [pt(-40, -40), ...eastCoastAndNorthBank, pt(-40, -40)];
  northMainland.pop(); // coast polygons close automatically

  // Sinuous Catlin River South Bank, curving south-southwest of the SE cartouche box (x > 1018 clear!)
  const southBankCurve = naturalLine(
    [
      [-40, 882],
      [76, 878],
      [194, 868],
      [312, 862],
      [428, 868],
      [540, 860],
      [646, 846],
      [748, 838],
      [838, 842],
      [912, 856],
      [964, 884],
      [992, 926],
      [1004, 1000],
    ],
    2.2,
    302,
    24,
  );
  const southMainland = [...southBankCurve, pt(-40, 1000)];

  const rivers = [
    // Seasonal stream winding down from the northern wooded hills past North Gate, then curving east into Coastal Salt Marsh & Eastern Sea (Ch. 17)
    naturalLine(
      [
        [524, -30],
        [542, 26],
        [562, 78],
        [558, 126],
        [584, 158],
        [652, 158],
        [744, 162],
        [846, 174],
        [934, 172],
        [1004, 162],
        [1054, 154],
        [1132, 148],
      ],
      2.6,
      305,
      16,
    ),
    // Organic western stream meandering across the Western Plain into the Catlin River
    naturalLine(
      [
        [46, 336],
        [72, 412],
        [62, 492],
        [86, 566],
        [108, 636],
        [102, 718],
        [136, 784],
        [152, 810],
      ],
      3.5,
      306,
      16,
    ),
  ];

  // Organic marshes (hand-drawn coastal salt marsh & riverbank reeds — zero hexagon shapes!)
  const marshes = [
    // Northeast Coastal Salt Marsh where fleeing Betrullid cavalry mire (Ch. 17)
    naturalPoly(
      [
        [1008, 22], [1114, 24], [1116, 88], [1098, 154], [1072, 212],
        [1028, 226], [984, 198], [978, 134], [986, 68],
      ],
      6.5,
      401,
      16,
    ),
    // Catlin River north-bank reed flats (west)
    naturalPoly(
      [
        [164, 766], [244, 756], [336, 768], [362, 796], [288, 804], [184, 806],
      ],
      4.5,
      402,
      14,
    ),
    // Catlin River south-bank marsh flats (east)
    naturalPoly(
      [
        [784, 846], [866, 848], [942, 868], [928, 908], [842, 912], [774, 886],
      ],
      4.5,
      403,
      14,
    ),
  ];

  // Organic multi-lobed woodlands on northern hills, western slopes, and south bank
  const forests = [
    naturalPoly([[408, 22], [462, 14], [514, 24], [556, 46], [542, 82], [496, 78], [464, 104], [412, 92], [386, 58]], 7.5, 501, 13),
    naturalPoly([[608, 16], [678, 14], [744, 26], [794, 18], [824, 52], [798, 92], [742, 84], [696, 102], [634, 86], [596, 52]], 7.2, 502, 13),
    naturalPoly([[844, 38], [898, 34], [948, 56], [964, 102], [936, 142], [886, 132], [848, 146], [818, 106], [826, 68]], 6.8, 503, 13),
    // Western wooded knolls above Coalition Parley Hill & northwest plain
    naturalPoly([[42, 106], [102, 94], [156, 114], [176, 152], [140, 184], [96, 172], [58, 188], [32, 148]], 7.2, 504, 13),
    naturalPoly([[242, 118], [296, 108], [356, 126], [370, 162], [326, 184], [282, 168], [244, 178], [224, 146]], 6.5, 505, 13),
    // South-shore timber along the Catlin south bank
    naturalPoly([[362, 888], [428, 878], [496, 886], [536, 916], [494, 942], [434, 932], [382, 940], [346, 914]], 6.5, 506, 13),
    // Gardened temple courts inside the Temple District (crisp architectural squares, Ch. 10)
    pts([[738, 322], [772, 320], [774, 344], [740, 346]]),
    pts([[676, 360], [708, 358], [710, 382], [678, 384]]),
  ];

  const hills = [
    // Northern wooded hills staggered ridgelines (Ch. 14 dust clouds beyond the ridge; Ch. 17 Barghast descent)
    pts([[198, 68], [312, 58], [412, 70]]),
    pts([[54, 134], [116, 128], [164, 142]]),
    pts([[246, 144], [306, 138], [356, 150]]),
    pts([[414, 52], [474, 46], [532, 58]]),
    pts([[558, 46], [622, 40]]),
    pts([[786, 62], [872, 82], [938, 122]]),
    // Coalition Parley Hill summit (Ch. 20)
    pts([[112, 224], [172, 198], [234, 214]]),
    // Low brick-strewn hill of East Watch redoubt (Ch. 7)
    pts([[988, 442], [1018, 456], [1024, 496]]),
    // Western Plain rolling swells (Ch. 6 & Ch. 18)
    pts([[44, 578], [132, 592], [226, 616]]),
    pts([[74, 704], [176, 718], [272, 708]]),
    pts([[32, 286], [106, 298], [164, 288]]),
    // South-bank bluffs overlooking the Catlin crossing
    pts([[48, 918], [174, 912], [292, 926]]),
    pts([[684, 914], [778, 906], [858, 918]]),
  ];

  // ── 2. URBAN BLOCKS, THREE-TIER FORTIFICATIONS, STREETS & STRUCTURES ──────
  const blocks = [];
  const roads = [];
  const structures = [];
  const lines = [];

  // ---- TIER 1: OUTER MORTARLESS CITY WALL (Bastioned Angular Medieval Trace!) ----
  // Straighter eastern coast-facing curtain wall from Jelarkan’s Palace past East Gate
  // to Grey Swords Barracks; bold angular salients at Lestari House, NW, SW/Jehbar, and Port Gate.
  const outerWallSegments = [
    {
      name: "Northwest City Wall",
      points: [
        [368, 452], [364, 382], [378, 314], [412, 256], [468, 218], [546, 206], [610, 208],
      ],
    },
    {
      name: "Northeast City Wall",
      points: [
        [638, 208], [720, 210], [802, 220], [876, 240], [924, 288], [926, 356], [926, 420],
      ],
    },
    {
      name: "East Coast Wall",
      points: [
        [926, 448], [924, 518], [920, 582], [898, 618], [882, 632],
      ],
    },
    {
      name: "Southeast City Wall",
      points: [
        [860, 646], [804, 662], [748, 668], [702, 668],
      ],
    },
    {
      name: "Southwest City Wall",
      points: [
        [674, 668], [596, 672], [516, 668], [442, 650], [398, 608], [382, 554], [370, 508], [368, 480],
      ],
    },
  ];
  for (const seg of outerWallSegments) {
    roads.push({ name: seg.name, kind: "wall", minZoom: 1.0, points: pts(seg.points) });
  }

  // Gatehouse twin bastion towers on all 5 outer gates
  addGatehouse(structures, 624, 208, 0, 12, 5.8);   // North Gate
  addGatehouse(structures, 926, 434, 90, 12, 5.8);  // East Gate
  addGatehouse(structures, 872, 636, -34, 11, 5.2); // Port Road Gate
  addGatehouse(structures, 688, 668, 0, 12, 5.8);   // Main Gate
  addGatehouse(structures, 368, 466, 90, 12, 5.8);  // West Gate

  // Outer wall angle bastions & named interior defence towers
  addTower(structures, 412, 256, 6.2, 6);  // NW salient bastion
  addTower(structures, 876, 240, 6.2, 6);  // NE bastion
  addTower(structures, 924, 288, 6.4, 6);  // North-Palace coast bastion
  addTower(structures, 920, 582, 7.2, 6);  // Barracks SE Corner Parapet (Ch. 7)
  addTower(structures, 398, 608, 6.2, 6);  // SW salient bastion
  addTower(structures, 884, 412, 5.8, 6);  // East Inside Tower (Ch. 14)
  addTower(structures, 882, 474, 5.8, 6);  // Ne’rok Tower (Ch. 14)
  addTower(structures, 398, 424, 5.6, 6);  // West Inside Tower (Ch. 14)
  addTower(structures, 406, 558, 6.6, 6);  // Jehbar Tower (Ch. 14)

  // East Watch Redoubt on its low brick-strewn seaside hill (Ch. 7, 14, 17, 21)
  roads.push({
    name: "East Watch Redoubt Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[996, 452], [1024, 454], [1026, 480], [996, 482], [996, 452]]),
  });
  blocks.push({
    points: pts([[1000, 456], [1020, 458], [1022, 476], [1000, 478]]),
    kind: "civic",
    hatch: "cross",
    minZoom: 1.0,
  });
  addTower(structures, 1022, 456, 4.4, 6);
  addTower(structures, 1022, 478, 4.4, 6);

  // ---- TIER 2: CIRCULAR SELF-CONTAINED CAPAN CAMPS (Capustan's Unmistakable Signature!) ----
  const circularCamps = [
    { name: "Nildar Camp", cx: 538, cy: 270, rOuter: 32, rInner: 14.5, wedges: 6, gapAngles: [0.25, 2.35], seed: 101 },
    { name: "Tular Camp", cx: 448, cy: 368, rOuter: 39, rInner: 18, wedges: 6, gapAngles: [0.3, 4.4], seed: 102 },
    { name: "Senar Camp", cx: 468, cy: 562, rOuter: 38, rInner: 17, wedges: 6, gapAngles: [-0.35, 1.85], seed: 103 },
    { name: "Uldan Camp", cx: 568, cy: 576, rOuter: 38, rInner: 17, wedges: 6, gapAngles: [-1.1, 2.45], seed: 104 },
    { name: "West-North Camp", cx: 452, cy: 290, rOuter: 26, rInner: 11.5, wedges: 5, gapAngles: [0.6], seed: 105 },
    { name: "Mid-West Camp", cx: 528, cy: 468, rOuter: 31, rInner: 14, wedges: 5, gapAngles: [-0.45, 2.6], seed: 106 },
    { name: "South-Inner Camp", cx: 632, cy: 626, rOuter: 26, rInner: 11, wedges: 5, gapAngles: [-0.95], seed: 107 },
  ];
  for (const camp of circularCamps) {
    addCircularCamp(blocks, roads, structures, camp);
  }

  // ---- TIER 3: INNER CITADEL STRONGHOLDS (The Thrall, Jelarkan’s Palace, Grey Swords Keep) ----
  // 3A. THE THRALL (Old Daru Keep — Central Mask Council Citadel + Barghast Canoe Pit)
  roads.push({
    name: "Thrall Outer Enclosure",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[598, 404], [636, 392], [674, 404], [678, 444], [656, 464]]),
  });
  roads.push({
    name: "Thrall West Enclosure",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[634, 464], [598, 448], [598, 404]]),
  });
  addGatehouse(structures, 645, 464, 0, 9.5, 4.6); // Thrall Main Gatehouse facing Thrall Plaza
  blocks.push({
    points: pts([[606, 410], [636, 400], [668, 410], [670, 442], [636, 454], [606, 442]]),
    kind: "civic",
    hatch: "cross",
    minZoom: 1.0,
  });
  // Central granite pillar with millstone cap & buried Barghast dugout canoe pit inside The Thrall (Ch. 10)
  structures.push({ points: ring(636, 424, 14, 10, 14), kind: "interior", hatch: "none", tint: "#d6c8ad" });
  structures.push({ points: ring(636, 424, 3.6, 3.6, 8), kind: "metal", tint: "#8e887f", hatch: "none" });
  for (const [ox, oy, ang] of [[-7, -3, 22], [6, -4, -18], [-5, 5, -12], [7, 4, 28]]) {
    const r = (ang * Math.PI) / 180;
    lines.push({
      points: [pt(636 + ox - Math.cos(r) * 4.2, 424 + oy - Math.sin(r) * 4.2), pt(636 + ox + Math.cos(r) * 4.2, 424 + oy + Math.sin(r) * 4.2)],
      kind: "wall",
      weight: 0.7,
    });
  }

  // 3B. PRINCE JELARKAN’S PALACE (Brooding angular cliff-keep above East Coast Wall, Ch. 7, 16, 17)
  roads.push({
    name: "Jelarkan’s Palace Ramparts",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[860, 310], [912, 304], [918, 376], [866, 376], [858, 350]]),
  });
  roads.push({
    name: "Jelarkan’s Palace North Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[858, 332], [860, 310]]),
  });
  blocks.push({
    points: pts([[866, 314], [908, 310], [914, 372], [870, 372]]),
    kind: "civic",
    hatch: "cross",
    minZoom: 1.0,
  });
  structures.push({
    points: pts([[876, 320], [904, 318], [908, 350], [894, 364], [876, 358]]),
    kind: "metal",
    hatch: "none",
    tint: "#8e887f",
  });
  addTower(structures, 892, 338, 7.4, 8); // 339-step copper-roofed spear tower (Ch. 17)

  // 3C. GREY SWORDS BARRACKS (Ancient Keep & Barracks Wall, 500 paces south of Palace, Ch. 7, 14, 16)
  roads.push({
    name: "Grey Swords Barracks Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[842, 514], [914, 514], [912, 586], [842, 584], [842, 558]]),
  });
  roads.push({
    name: "Grey Swords Barracks West Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[842, 540], [842, 514]]),
  });
  blocks.push({
    points: pts([[850, 520], [906, 520], [904, 578], [850, 576]]),
    kind: "civic",
    hatch: "cross",
    minZoom: 1.0,
  });
  structures.push({
    points: pts([[864, 534], [892, 534], [892, 562], [864, 562]]),
    kind: "interior",
    hatch: "none",
    tint: "#e5dcc9",
  });

  // 3D. BAUCHELAIN & KORBAL BROACH’S WALLED ESTATE ON KILSBAN WAY (4 corner towers, Ch. 14, 16, 18)
  roads.push({
    name: "Bauchelain’s Estate Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[756, 250], [812, 252], [812, 294], [790, 294]]),
  });
  roads.push({
    name: "Bauchelain’s Estate West Wall",
    kind: "wall",
    minZoom: 1.0,
    points: pts([[774, 294], [756, 294], [756, 250]]),
  });
  blocks.push({
    points: pts([[764, 258], [804, 260], [804, 284], [764, 284]]),
    kind: "civic",
    hatch: "cross",
    minZoom: 1.0,
  });
  addTower(structures, 756, 250, 4.0, 4);
  addTower(structures, 812, 252, 4.0, 4);
  addTower(structures, 812, 294, 4.0, 4);
  addTower(structures, 756, 294, 4.0, 4);

  // 3E. OTHER CIVIC FORTIFIED BUILDINGS, TEMPLES & BARRACKS
  const civicBlocks = [
    // Lestari House abutting North Wall (Ch. 14)
    { points: [[462, 222], [508, 214], [512, 238], [466, 244]], hatch: "cross" },
    // Gruntle’s Tenement (black-stone foundations off Old Daru Street, Ch. 14, 16, 17)
    { points: [[622, 284], [652, 284], [654, 306], [622, 306]], hatch: "cross" },
    // Capanthall West Barracks beside West Gate (burned by pitch, Ch. 14)
    { points: [[384, 488], [422, 490], [422, 520], [386, 518]], hatch: "cross" },
    // Temple of Fener (North Temple District, Ch. 7)
    { points: [[676, 330], [712, 330], [714, 356], [676, 356]], hatch: "none" },
    // Temple of Shadow (left/south of Shadows Street, Ch. 14)
    { points: [[694, 384], [722, 382], [724, 404], [696, 406]], hatch: "none" },
    // Temple of the Queen of Dreams (right/north of Shadows Street, Ch. 14)
    { points: [[716, 356], [744, 354], [746, 376], [718, 378]], hatch: "none" },
    // Temple of Hood (Temple District, Ch. 21)
    { points: [[752, 334], [778, 334], [780, 356], [752, 356]], hatch: "none" },
    // Keruli’s House (eastern edge of Temple District off Tura’l Concourse, Ch. 10)
    { points: [[772, 396], [800, 396], [802, 420], [772, 420]], hatch: "none" },
    // Daru House (civic tax hall, Ch. 14)
    { points: [[708, 260], [738, 260], [740, 284], [708, 284]], hatch: "none" },
    // Old Daru Corner Inn (southeast corner of Old Daru Street, Ch. 14)
    { points: [[668, 308], [694, 308], [694, 326], [668, 326]], hatch: "none" },
    // Lektar House (north of Uldan Camp, Ch. 14)
    { points: [[510, 498], [538, 496], [540, 516], [512, 518]], hatch: "none" },
    // Karnadas’s Triage House (near Pillar Cemetery & Barracks, Ch. 16)
    { points: [[812, 578], [836, 578], [836, 598], [812, 598]], hatch: "none" },
    // Tura’l Concourse Great Arch plinth (Ch. 14)
    { points: [[738, 438], [756, 438], [756, 450], [738, 450]], hatch: "none" },
  ];
  for (const cb of civicBlocks) {
    blocks.push({ points: pts(cb.points), kind: "civic", hatch: cb.hatch, minZoom: 1.0 });
  }

  // ---- CEMETERIES (Capan Pillar Cemetery & Daru Necropolis, Ch. 7, 10, 16) ----
  blocks.push({
    points: pts([[788, 516], [834, 514], [834, 560], [788, 560]]),
    kind: "cemetery",
    hatch: "cross",
    minZoom: 1.0,
  });
  blocks.push({
    points: pts([[750, 480], [790, 478], [790, 510], [750, 510]]),
    kind: "cemetery",
    hatch: "cross",
    minZoom: 1.0,
  });
  // Engraved Capan sun-fired upright mud-coffin pillars inside the Pillar Cemetery (Ch. 7 & 16)
  const pilRnd = mulberry32(707);
  for (let i = 0; i < 14; i++) {
    const px = 794 + (i % 5) * 8 + (pilRnd() - 0.5) * 2.4;
    const py = 522 + Math.floor(i / 5) * 12 + (pilRnd() - 0.5) * 2.4;
    structures.push({ points: ring(px, py, 1.5, 1.5, 6), kind: "metal", tint: "#9e9078", hatch: "none" });
  }

  // ---- IRREGULAR MEDIEVAL URBAN BLOCKS (Old Daru, Temple District, Markets, Gadrobi) ----
  const districtBlocks = [
    [[578, 222], [612, 220], [614, 256], [580, 260]],
    [[644, 220], [696, 222], [694, 256], [644, 254]],
    [[580, 272], [614, 272], [614, 306], [578, 308]],
    [[662, 266], [700, 266], [700, 298], [662, 298]],
    [[584, 320], [630, 318], [632, 352], [582, 350]],
    [[644, 318], [668, 318], [670, 354], [644, 354]],
    [[546, 326], [574, 324], [576, 362], [542, 360]],
    [[522, 368], [574, 366], [576, 396], [520, 394]],
    [[712, 222], [756, 224], [754, 252], [712, 252]],
    [[822, 246], [872, 252], [898, 288], [822, 288]],
    [[792, 308], [848, 308], [850, 344], [792, 344]],
    [[792, 354], [846, 354], [848, 386], [794, 388]],
    [[814, 396], [850, 394], [850, 422], [814, 422]],
    [[812, 448], [846, 448], [846, 480], [810, 482]],
    [[856, 476], [898, 476], [898, 504], [856, 504]],
    [[804, 488], [834, 488], [834, 508], [804, 508]],
    [[846, 594], [888, 594], [880, 620], [844, 622]],
    [[784, 608], [828, 606], [828, 632], [784, 634]],
    [[788, 642], [844, 638], [838, 654], [788, 656]],
    [[578, 466], [620, 468], [622, 512], [578, 514]],
    [[694, 466], [732, 468], [734, 506], [696, 508]],
    [[624, 526], [678, 526], [682, 566], [622, 566]],
    [[700, 526], [748, 524], [750, 566], [700, 566]],
    [[758, 568], [804, 568], [804, 598], [758, 598]],
    [[384, 330], [404, 330], [404, 398], [382, 398]],
    [[386, 426], [418, 426], [420, 448], [386, 448]],
    [[430, 424], [486, 424], [486, 448], [430, 448]],
    [[432, 474], [486, 474], [486, 510], [432, 510]],
    [[466, 614], [526, 620], [524, 656], [464, 644]],
    [[536, 624], [588, 626], [586, 660], [536, 658]],
    [[660, 636], [680, 636], [680, 658], [660, 658]],
    [[718, 634], [768, 632], [768, 656], [718, 658]],
  ];
  districtBlocks.forEach((poly, i) => {
    blocks.push({
      points: pts(poly),
      kind: "district",
      hatch: i % 4 === 0 ? "horizontal" : "diagonal",
      minZoom: 1.0,
    });
  });

  // ---- EXTERIOR SIEGE & RELIEF CAMP BLOCKS + ENGRAVED PAVILION TENTS ----
  const campBlocks = [
    [[636, 54], [682, 52], [684, 78], [636, 80]],
    [[698, 56], [748, 58], [746, 86], [698, 84]],
    [[798, 694], [842, 692], [844, 720], [798, 722]],
    [[852, 696], [894, 694], [896, 722], [852, 724]],
    [[212, 326], [268, 324], [270, 356], [212, 358]],
    [[594, 868], [654, 866], [656, 898], [594, 900]],
  ];
  for (const cb of campBlocks) {
    blocks.push({ points: pts(cb), kind: "district", hatch: "horizontal", minZoom: 1.0 });
  }
  addCampCluster(structures, 690, 94, 7, 28, 201);  // White Face Barghast tipis & wicker lodges
  addCampCluster(structures, 848, 712, 6, 22, 202); // Kulpath’s supply tents
  addCampCluster(structures, 514, 744, 8, 34, 203); // Tenescowri Southern Ring bivouacs
  addCampCluster(structures, 242, 356, 6, 24, 204); // Tenescowri western camp
  addCampCluster(structures, 640, 888, 6, 26, 205); // Catlin South Shore Malazan camp
  // Coalition Parley Hill sun-tarp pavilion (Ch. 20)
  structures.push({
    points: pts([[154, 206], [178, 206], [178, 222], [154, 222]]),
    kind: "roof",
    hatch: "none",
    tint: "#c7b28a",
  });

  // ---- PLAN-VIEW SIEGE CATAPULT BATTERIES BEHIND EARTHEN BERMS ALONG PANNION CORDON (Ch. 14) ----
  addSiegeBattery(structures, lines, 728, 700, -104); // Facing Main Gate (east)
  addSiegeBattery(structures, lines, 636, 704, -76);  // Facing Main Gate (west)
  addSiegeBattery(structures, lines, 954, 390, 176);  // Facing East Gate / Palace
  addSiegeBattery(structures, lines, 954, 472, -168); // Facing East Gate / Barracks
  addSiegeBattery(structures, lines, 336, 412, 12);   // Facing West Gate / West Barracks
  addSiegeBattery(structures, lines, 338, 514, -14);  // Facing West Gate / Jehbar Tower

  // ---- INK-SAFE ENGRAVED MARSH HATCHING & WOODED-HILL CONTOURS ----
  // Keeps Coastal Salt Marsh and Northern Wooded Hills unmistakably textured in monochrome --style ink!
  addMarshEngraving(lines, marshes[0], 811, 18, 12, [994, 102, 1102, 128]); // Coastal Salt Marsh (leave label halo clean)
  addMarshEngraving(lines, marshes[1], 812, 18, 11);                        // Catlin north-bank reed flats
  addMarshEngraving(lines, marshes[2], 813, 18, 11);                        // Catlin south-bank marsh flats
  // Subtle woodland contour lines + crown arcs for the 6 exterior hill woodlands
  for (let fi = 0; fi < 6; fi++) {
    addWoodlandContour(lines, forests[fi], 820 + fi);
  }
  // Small timber footbridge where North Gate Relief Approach crosses the northern seasonal stream
  structures.push({
    points: pts([[618, 155], [630, 155], [630, 163], [618, 163]]),
    kind: "roof",
    hatch: "none",
    tint: "#bfa37a",
  });

  // ---- PANNION FLOATING PONTOON BRIDGE & RIVER BARGES ACROSS CATLIN RIVER ----
  // Drawn in geography.structures/lines so the floating bridge cleanly spans blue water!
  addPontoonBridge(structures, lines, 882, 770, 886, 850, 5);
  addBarge(structures, lines, 934, 788, -14, 25, 7.5);
  addBarge(structures, lines, 922, 814, -8, 24, 7.2);
  addBarge(structures, lines, 842, 796, -4, 22, 7.0);
  addBarge(structures, lines, 968, 796, -18, 23, 7.0);
  addBarge(structures, lines, 742, 804, -3, 24, 7.2); // Brood’s crossing barge (Ch. 21)
  addBarge(structures, lines, 678, 812, -2, 24, 7.2); // Itkovian & Gruntle’s final barge (Ch. 21)

  // ---- CAPUSTAN MAJOR AVENUES, CONCOURSES, STREETS & LANES ----
  const avenues = [
    { name: "Daru Spear", points: [[624, 208], [630, 268], [636, 316], [638, 368], [642, 396]] },
    { name: "Old Daru Street", points: [[528, 314], [580, 314], [636, 314], [696, 314], [748, 310]] },
    { name: "Kilsban Way", points: [[748, 310], [786, 300], [834, 294], [876, 296]] },
    { name: "Shadows Street", points: [[642, 380], [692, 378], [744, 398], [748, 466]] },
    { name: "Tura’l Concourse", points: [[676, 462], [744, 466], [808, 444], [858, 434]] },
    { name: "Jelarkan’s Concourse", points: [[660, 488], [692, 536], [728, 594], [698, 642], [688, 668]] },
    { name: "Barracks Avenue", points: [[842, 548], [780, 564], [728, 594], [698, 622]] },
    { name: "Inside Port Street", points: [[872, 636], [834, 636], [780, 638], [716, 634], [688, 646]] },
    { name: "East Gate Avenue", points: [[926, 434], [886, 434], [858, 434], [810, 434]] },
    { name: "West Gate Avenue", points: [[368, 466], [424, 468], [492, 468], [568, 474], [646, 486]] },
    { name: "Tular Concourse", points: [[420, 412], [488, 414], [552, 412], [596, 416]] },
    { name: "North Wall Way", points: [[466, 246], [520, 230], [576, 218], [624, 216], [698, 220], [768, 234]] },
    { name: "Palace Approach", points: [[858, 434], [856, 384], [856, 340]] },
    { name: "South Wall Concourse", points: [[432, 614], [508, 620], [588, 622], [656, 628], [696, 638]] },
    { name: "Thrall Plaza Ring", points: [[630, 468], [678, 468], [686, 512], [634, 512], [630, 468]] },
  ];
  for (const av of avenues) {
    roads.push({ name: av.name, kind: "avenue", minZoom: 1.0, points: pts(av.points) });
  }

  const streets = [
    [[576, 218], [576, 314], [578, 366], [580, 414]],
    [[698, 220], [702, 266], [702, 314], [704, 358]],
    [[748, 226], [750, 268], [748, 310], [748, 354], [748, 398]],
    [[788, 298], [788, 352], [786, 394], [784, 444]],
    [[852, 294], [854, 350], [854, 394], [852, 434]],
    [[636, 262], [702, 262], [750, 258]],
    [[638, 358], [692, 358], [748, 354], [790, 352], [852, 350]],
    [[672, 394], [744, 394], [808, 392], [856, 390]],
    [[810, 394], [808, 444], [804, 486], [792, 514]],
    [[748, 466], [750, 516], [754, 566], [758, 604]],
    [[792, 482], [842, 484], [904, 484]],
    [[840, 446], [842, 486], [840, 514], [840, 586], [836, 636]],
    [[754, 566], [810, 568], [840, 574]],
    [[778, 602], [838, 600], [892, 594]],
    [[876, 434], [880, 474], [886, 514]],
    [[576, 468], [576, 520], [608, 558], [616, 598]],
    [[622, 516], [684, 518], [748, 516]],
    [[620, 568], [686, 570], [728, 592]],
    [[500, 414], [500, 468], [496, 520], [516, 566], [534, 616]],
    [[424, 318], [424, 368], [424, 422], [424, 468], [426, 520], [422, 574]],
    [[486, 248], [492, 306], [498, 358], [500, 414]],
    [[406, 316], [452, 326], [500, 336], [546, 322]],
    [[424, 516], [496, 518], [568, 522], [622, 516]],
    [[406, 558], [430, 566], [468, 614]],
    [[526, 622], [526, 662]],
    [[592, 622], [592, 666]],
    [[656, 628], [656, 664]],
    [[716, 634], [716, 664]],
    [[774, 636], [774, 662]],
    [[886, 412], [922, 414]],
    [[882, 474], [920, 474]],
    [[374, 424], [424, 424]],
    [[376, 520], [426, 520]],
    [[388, 562], [422, 562]],
    [[514, 214], [514, 260], [510, 314]],
    [[544, 314], [544, 366], [518, 412]],
    [[662, 220], [662, 264], [664, 314]],
    [[726, 222], [726, 260]],
    [[818, 232], [818, 294]],
    [[876, 264], [876, 308]],
    [[814, 348], [854, 348]],
    [[724, 404], [724, 466]],
    [[674, 404], [696, 404], [696, 466]],
    [[600, 448], [600, 472]],
    [[556, 414], [556, 470]],
    [[462, 422], [462, 468]],
    [[462, 470], [462, 516]],
    [[494, 574], [530, 574]],
    [[596, 520], [596, 558]],
    [[660, 568], [660, 624]],
    [[740, 568], [740, 634]],
    [[804, 566], [804, 606]],
  ];
  streets.forEach((s, i) => {
    roads.push({ name: `City Street ${i + 1}`, kind: "street", minZoom: 1.3, points: pts(s) });
  });

  const lanes = [
    [[598, 222], [598, 260]], [[678, 222], [678, 256]], [[596, 272], [596, 306]],
    [[682, 266], [682, 298]], [[608, 320], [608, 352]], [[558, 326], [558, 360]],
    [[548, 370], [548, 406]], [[734, 224], [734, 252]], [[846, 252], [846, 288]],
    [[820, 308], [820, 344]], [[820, 354], [820, 386]], [[832, 396], [832, 422]],
    [[828, 448], [828, 480]], [[876, 476], [876, 504]], [[866, 594], [866, 620]],
    [[806, 608], [806, 632]], [[816, 640], [816, 654]], [[598, 468], [598, 512]],
    [[714, 468], [714, 506]], [[652, 526], [652, 566]], [[724, 526], [724, 566]],
    [[782, 568], [782, 598]], [[458, 424], [458, 462]], [[458, 474], [458, 510]],
    [[498, 620], [498, 652]], [[564, 626], [564, 658]], [[742, 634], [742, 656]],
    // Demolished Western Shanty Ruins foundations outside West Gate (Ch. 14)
    [[268, 452], [354, 452]], [[268, 484], [354, 484]], [[292, 438], [292, 500]], [[324, 438], [324, 500]],
    // Market stall narrow alleys behind Inside Port Street (Ch. 14)
    [[852, 622], [852, 636]], [[866, 622], [866, 636]], [[838, 622], [838, 636]],
    // Barghast northern camp pathways (Ch. 18)
    [[648, 80], [726, 86]], [[666, 52], [666, 114]], [[718, 56], [718, 116]],
    // Kulpath supply camp camp lanes
    [[836, 732], [924, 736]], [[878, 700], [878, 756]],
  ];
  lanes.forEach((l, i) => {
    roads.push({ name: `Lane ${i + 1}`, kind: "lane", minZoom: 1.5, points: pts(l) });
  });

  // ---- EXTERNAL CAMPAIGN, CARAVAN & SIEGE ROADS ----
  roads.push({
    name: "Saltoan Western Highway",
    kind: "highway",
    minZoom: 1.0,
    points: pts([[-30, 496], [66, 494], [134, 492], [218, 482], [302, 468], [368, 466]]),
  });
  roads.push({
    name: "South Caravan Road",
    kind: "highway",
    minZoom: 1.0,
    points: pts([[688, 668], [696, 720], [726, 774]]),
  });
  roads.push({
    name: "South Bank Road to Lest",
    kind: "highway",
    minZoom: 1.0,
    points: pts([[730, 840], [708, 902], [694, 976]]),
  });
  roads.push({
    name: "South Bank Road to Setta",
    kind: "road",
    minZoom: 1.0,
    points: pts([[730, 840], [640, 884], [516, 912], [362, 924], [190, 936], [-20, 942]]),
  });
  roads.push({
    name: "Port Road to Catlin Landings",
    kind: "road",
    minZoom: 1.0,
    points: pts([[872, 636], [902, 682], [934, 732], [942, 754]]),
  });
  roads.push({
    name: "East Watch Sortie Road",
    kind: "road",
    minZoom: 1.0,
    points: pts([[926, 434], [968, 452], [996, 466]]),
  });
  roads.push({
    name: "Northern Cart Track (Pannion Pickets)",
    kind: "track",
    minZoom: 1.0,
    points: pts([[426, 174], [526, 158], [624, 152], [732, 162], [848, 184], [934, 214]]),
  });
  roads.push({
    name: "North Gate Relief Approach",
    kind: "road",
    minZoom: 1.0,
    points: pts([[690, 78], [662, 118], [624, 152], [624, 208]]),
  });
  roads.push({
    name: "Barghast Eastern Flank Track",
    kind: "track",
    minZoom: 1.0,
    points: pts([[690, 78], [798, 126], [902, 184], [962, 286], [968, 412], [958, 566], [936, 682], [942, 754]]),
  });
  roads.push({
    name: "Coalition Parley Track",
    kind: "track",
    minZoom: 1.0,
    points: pts([[368, 466], [288, 404], [242, 342], [202, 274], [166, 214], [84, 172], [-20, 148]]),
  });
  roads.push({
    name: "Western Plain Patrol Track",
    kind: "track",
    minZoom: 1.0,
    points: pts([[688, 668], [588, 722], [442, 718], [308, 666], [198, 586], [134, 492]]),
  });

  // ---- TACTICAL SIEGE & RELIEF DIRECTIONAL ARROWS ----
  addCampaignArrow(lines, [[664, 96], [642, 134], [628, 184]], 9);
  addCampaignArrow(lines, [[738, 96], [836, 146], [928, 224]], 9);
  addCampaignArrow(lines, [[958, 540], [954, 640], [944, 726]], 9);
  addCampaignArrow(lines, [[884, 696], [898, 662]], 8);
  addCampaignArrow(lines, [[708, 742], [694, 688]], 8);
  addCampaignArrow(lines, [[484, 728], [412, 654]], 8);
  addCampaignArrow(lines, [[276, 488], [348, 472]], 8);
  addCampaignArrow(lines, [[966, 488], [942, 452]], 8);
  addCampaignArrow(lines, [[58, 494], [116, 492]], 9);

  // ---- DEFENSIVE BARRICADE & PANNION ENCIRCLEMENT BOUNDARIES ----
  const boundaries = [
    pts([[418, 188], [520, 174], [624, 172], [734, 182], [848, 204], [932, 246], [960, 344], [964, 448], [954, 566], [916, 658]]),
    pts([[848, 694], [744, 718], [628, 728], [508, 722], [408, 688], [340, 616], [312, 514], [318, 402], [352, 294], [418, 188]]),
    pts([[854, 422], [858, 444], [854, 466]]),
    pts([[814, 622], [816, 648]]),
    pts([[684, 588], [716, 594], [742, 600]]),
    pts([[590, 402], [636, 384], [682, 402], [684, 450], [636, 472], [590, 450], [590, 402]]),
  ];

  // ── 3. PLACES: REFINED ZERO-OVERLAP LABEL OFFSETS & TIERS ─────────────────
  const settlements = {
    // 11 Major Core Landmarks (minZoom: 1.0) — every label sits cleanly inside walls or clear of siege ring
    "The Thrall": { at: [636, 434], offset: [0, -56], major: true, kind: "fortress" },
    "Jelarkan’s Palace": { at: [896, 338], offset: [-44, -8], major: true, kind: "capital" },
    "Grey Swords Barracks": { at: [876, 548], offset: [-4, -44], major: true, kind: "fortress" },
    "Gruntle’s Tenement": { at: [636, 294], offset: [0, -24], major: true, kind: "fortress" },
    "North Gate": { at: [624, 208], offset: [18, -14], major: true, kind: "fortress" },
    "East Gate": { at: [926, 434], offset: [-18, 14], major: true, kind: "fortress" },
    "Main Gate": { at: [688, 668], offset: [-22, 18], major: true, kind: "fortress" },
    "West Gate": { at: [368, 466], offset: [18, -6], major: true, kind: "fortress" },
    "East Watch": { at: [1012, 466], offset: [24, 6], major: true, kind: "fortress" },
    "Catlin River Landings": { at: [942, 756], offset: [12, -16], major: true, kind: "port" },
    "White Face Barghast Camp": { at: [690, 78], offset: [18, -14], major: true, kind: "camp" },

    // 13 Secondary Siege Districts & Battlegrounds (minZoom: 1.0, carefully cleared from walls & siege ring)
    "Thrall Plaza": { at: [660, 488], offset: [-14, 16], major: false, minZoom: 1.0, kind: "battlefield" },
    "Jelarkan’s Concourse": { at: [728, 594], offset: [0, 20], major: false, minZoom: 1.0, kind: "battlefield" },
    "Capan Pillar Cemetery": { at: [810, 536], offset: [-18, 28], major: false, minZoom: 1.0, kind: "battlefield" },
    "Temple of Fener": { at: [694, 344], offset: [-14, 2], major: false, minZoom: 1.0, kind: "temple" },
    "Bauchelain’s Estate": { at: [782, 272], offset: [0, -28], major: false, minZoom: 1.0, kind: "landmark" },
    "Lestari House": { at: [484, 224], offset: [10, -22], major: false, minZoom: 1.0, kind: "fortress" },
    "Port Road Gate": { at: [872, 636], offset: [-10, 28], major: false, minZoom: 1.0, kind: "fortress" },
    "Tular Camp": { at: [448, 368], offset: [0, 50], major: false, minZoom: 1.0, kind: "city" },
    "Senar Camp": { at: [468, 562], offset: [0, 48], major: false, minZoom: 1.0, kind: "city" },
    "Kulpath’s Supply Camp": { at: [848, 708], offset: [0, 32], major: false, minZoom: 1.0, kind: "camp" },
    "Western Plain Battle": { at: [134, 492], offset: [12, 18], major: false, minZoom: 1.0, kind: "battlefield" },
    "Coalition Parley Hill": { at: [166, 214], offset: [18, -12], major: false, minZoom: 1.0, kind: "camp" },
    "Catlin South Shore": { at: [640, 884], offset: [18, 10], major: false, minZoom: 1.0, kind: "camp" },

    // 5 Progressive Zoom-In Siege Landmarks (minZoom: 1.35–1.5)
    "New East Market": { at: [858, 434], offset: [-12, -12], major: false, minZoom: 1.35, kind: "city" },
    "Keruli’s House": { at: [784, 408], offset: [12, -10], major: false, minZoom: 1.35, kind: "temple" },
    "Uldan Camp": { at: [568, 576], offset: [-12, 16], major: false, minZoom: 1.35, kind: "city" },
    "Jehbar Tower": { at: [406, 558], offset: [-14, 8], major: false, minZoom: 1.4, kind: "fortress" },
    "Pannion North Pickets": { at: [624, 152], offset: [-14, -10], major: false, minZoom: 1.35, kind: "camp" },
  };

  const estimates = {
    "Tura’l Concourse": [744, 466],
    "Nildar Camp": [544, 270],
    "Western Shanty Ruins": [302, 468],
    "Tenescowri Camp": [242, 342],
    "Tenescowri Southern Ring": [514, 744],
  };

  const within = {};

  // 22 Zoom-Gated Architectural & Siege Details (minZoom: 1.8–2.5)
  const details = {
    "East Inside Tower": { at: [884, 412], minZoom: 1.9, kind: "fort", offset: [10, -8] },
    "Ne’rok Tower": { at: [882, 474], minZoom: 1.9, kind: "fort", offset: [10, 8] },
    "Ninth Barricade": { at: [856, 448], minZoom: 2.1, kind: "battlefield", offset: [-10, 10] },
    "West Inside Tower": { at: [398, 424], minZoom: 1.9, kind: "fort", offset: [10, -8] },
    "Capanthall West Barracks": { at: [402, 502], minZoom: 1.8, kind: "ruin", offset: [10, 8] },
    "Inside Port Street": { at: [828, 636], minZoom: 1.9, kind: "battlefield", offset: [-10, -10] },
    "Temple of Shadow": { at: [706, 394], minZoom: 2.0, kind: "landmark", offset: [-10, 10] },
    "Temple of the Queen of Dreams": { at: [730, 366], minZoom: 2.1, kind: "landmark", offset: [10, -8] },
    "Temple of Hood": { at: [764, 344], minZoom: 2.0, kind: "landmark", offset: [10, -8] },
    "Old Daru Corner Inn": { at: [680, 316], minZoom: 2.0, kind: "landmark", offset: [10, -6] },
    "Daru House": { at: [722, 272], minZoom: 2.1, kind: "landmark", offset: [-10, -8] },
    "Kilsban Way": { at: [826, 298], minZoom: 2.2, kind: "landmark", offset: [10, 8] },
    "Daru Necropolis": { at: [770, 494], minZoom: 1.9, kind: "ruin", offset: [-10, -8] },
    "Karnadas’s Triage House": { at: [824, 588], minZoom: 2.0, kind: "landmark", offset: [-10, 10] },
    "Barracks Southeast Parapet": { at: [920, 582], minZoom: 2.2, kind: "fort", offset: [10, 8] },
    "Lektar House": { at: [524, 506], minZoom: 2.1, kind: "landmark", offset: [10, -6] },
    "Calmanark Alley": { at: [598, 548], minZoom: 2.2, kind: "landmark", offset: [10, -6] },
    "Tura’l Arch": { at: [746, 444], minZoom: 1.9, kind: "ruin", offset: [10, -8] },
    "Barghast Canoe Pit": { at: [636, 424], minZoom: 2.1, kind: "ruin", offset: [-10, 12] },
    "Northern Burial Pits": { at: [482, 134], minZoom: 1.8, kind: "battlefield", offset: [-10, -8] },
    "Pannion Floating Bridge": { at: [884, 810], minZoom: 1.8, kind: "bridge", offset: [-12, 8] },
    "Gadrobi Quarter": { at: [506, 638], minZoom: 1.9, kind: "town", offset: [-10, 8] },
  };

  // Cartographic Titles (clean hierarchy, well clear of cartouche, coast & walls)
  const titles = {
    "Catlin River": { at: [344, 834], angle: -2, size: 18, kind: "river" },
    "Catlin River Mouth": { at: [956, 832], angle: -10, size: 13, kind: "river" },
    "Eastern Sea": { at: [1252, 430], angle: 0, size: 22, kind: "sea" },
    "Coastal Salt Marsh": { at: [1048, 114], angle: 0, size: 12, kind: "marsh" },
    "Seaside Killing Ground": { at: [1034, 286], angle: 78, size: 11, kind: "plain" },
    "Northern Wooded Hills": { at: [316, 86], angle: -4, size: 15, kind: "range" },
    "Western Plain": { at: [164, 654], angle: 0, size: 16, kind: "plain" },
    "South Bank Plain": { at: [248, 916], angle: -2, size: 14, kind: "plain" },
    "Saltoan Road": { at: [204, 456], angle: -5, size: 11, kind: "plain" },
    "Tenescowri Encampment": { at: [242, 312], angle: 0, size: 11, kind: "plain" },
    "Temple District": { at: [778, 376], angle: 0, size: 11, kind: "region" },
    "Capan Camps": { at: [530, 409], angle: 0, size: 10, kind: "region" },
  };

  // 7 Tactical Zoom Regions
  const regions = {
    "Walled City of Capustan": [320, 175, 650, 525],
    "The Thrall & Brukhalian’s Stand": [545, 345, 290, 225],
    "Jelarkan’s Palace & Grey Swords": [745, 290, 315, 385],
    "Gruntle’s Tenement & North Breach": [430, 115, 415, 270],
    "West Gate, Camps & Jehbar Tower": [250, 310, 375, 355],
    "Catlin River Landings & Siege Camp": [470, 620, 590, 320],
    "Barghast Relief & Coalition Parley": [45, 25, 800, 540],
  };

  // ── 4. STREET- & GATE-FOLLOWING PASSAGES (Deduplicated Undirected Pairs) ─
  const rawPassages = [
    { from: "Grey Swords Barracks", to: "Jelarkan’s Concourse", via: [[828, 558], [768, 578]], mode: "land" },
    { from: "Jelarkan’s Concourse", to: "Main Gate", via: [[706, 636]], mode: "land" },
    { from: "Main Gate", to: "The Thrall", via: [[708, 624], [696, 552], [666, 488]], mode: "land" },
    { from: "The Thrall", to: "Grey Swords Barracks", via: [[686, 464], [748, 466], [804, 496], [840, 526]], mode: "land" },
    { from: "Grey Swords Barracks", to: "Capan Pillar Cemetery", via: [[840, 544]], mode: "land" },
    { from: "Capan Pillar Cemetery", to: "Jelarkan’s Palace", via: [[824, 492], [852, 434], [856, 376]], mode: "land" },
    { from: "Jelarkan’s Palace", to: "Gruntle’s Tenement", via: [[856, 344], [790, 348], [702, 314], [662, 304]], mode: "land" },
    { from: "Gruntle’s Tenement", to: "Thrall Plaza", via: [[636, 344], [642, 394], [676, 444]], mode: "land" },
    { from: "Thrall Plaza", to: "Coalition Parley Hill", via: [[584, 476], [492, 468], [368, 466], [288, 404], [216, 296]], mode: "land" },
    { from: "Coalition Parley Hill", to: "Catlin South Shore", via: [[204, 342], [296, 512], [442, 704], [648, 764], [726, 774], [730, 840]], mode: "land" },
    { from: "Jelarkan’s Palace", to: "Grey Swords Barracks", via: [[856, 384], [852, 434], [848, 492]], mode: "land" },
    { from: "The Thrall", to: "Jelarkan’s Concourse", via: [[660, 488], [692, 544]], mode: "land" },
    { from: "Jelarkan’s Concourse", to: "Capan Pillar Cemetery", via: [[762, 578], [796, 558]], mode: "land" },
    { from: "Capan Pillar Cemetery", to: "Thrall Plaza", via: [[766, 504], [708, 494]], mode: "land" },
    { from: "Grey Swords Barracks", to: "Tura’l Concourse", via: [[834, 512], [792, 482]], mode: "land" },
    { from: "Tura’l Concourse", to: "The Thrall", via: [[732, 402], [686, 382], [644, 388]], mode: "land" },
    { from: "Western Plain Battle", to: "Keruli’s House", via: [[246, 476], [368, 466], [492, 468], [662, 472], [748, 466]], mode: "land" },
    { from: "Keruli’s House", to: "Uldan Camp", via: [[748, 466], [686, 518], [608, 558]], mode: "land" },
    { from: "Uldan Camp", to: "Port Road Gate", via: [[618, 594], [696, 636], [784, 638], [842, 636]], mode: "land" },
    { from: "Port Road Gate", to: "Gruntle’s Tenement", via: [[842, 616], [844, 514], [852, 434], [848, 350], [748, 310], [678, 310]], mode: "land" },
    { from: "Gruntle’s Tenement", to: "North Gate", via: [[630, 254]], mode: "land" },
    { from: "North Gate", to: "Lestari House", via: [[568, 216], [520, 222]], mode: "land" },
    { from: "Lestari House", to: "Senar Camp", via: [[442, 246], [424, 336], [424, 468], [434, 536]], mode: "land" },
    { from: "Senar Camp", to: "Tular Camp", via: [[442, 512], [428, 444]], mode: "land" },
    { from: "Tular Camp", to: "Jehbar Tower", via: [[424, 424], [424, 502]], mode: "land" },
    { from: "Jehbar Tower", to: "Western Shanty Ruins", via: [[396, 514], [368, 466]], mode: "land" },
    { from: "Western Shanty Ruins", to: "Gruntle’s Tenement", via: [[368, 466], [424, 412], [516, 366], [580, 314]], mode: "land" },
    { from: "Keruli’s House", to: "Port Road Gate", via: [[808, 444], [842, 514], [842, 598]], mode: "land" },
    { from: "Western Plain Battle", to: "Gruntle’s Tenement", via: [[246, 476], [368, 466], [468, 414], [576, 314]], mode: "land" },
    { from: "Gruntle’s Tenement", to: "Uldan Camp", via: [[580, 314], [576, 414], [576, 516]], mode: "land" },
    { from: "Uldan Camp", to: "Bauchelain’s Estate", via: [[618, 548], [678, 466], [748, 398], [750, 310]], mode: "land" },
    { from: "Bauchelain’s Estate", to: "East Gate", via: [[856, 304], [898, 368]], mode: "air" },
    { from: "East Gate", to: "Gruntle’s Tenement", via: [[828, 356], [728, 322]], mode: "air" },
    { from: "Temple of Fener", to: "Jelarkan’s Palace", via: [[752, 352], [836, 350]], mode: "land" },
    { from: "Jelarkan’s Palace", to: "The Thrall", via: [[854, 384], [776, 394], [692, 396]], mode: "land" },
    { from: "The Thrall", to: "Thrall Plaza", via: [[646, 466]], mode: "land" },
    { from: "Keruli’s House", to: "The Thrall", via: [[744, 404], [692, 414]], mode: "land" },
    { from: "Western Plain Battle", to: "Bauchelain’s Estate", via: [[246, 476], [368, 466], [492, 414], [636, 314], [748, 306]], mode: "land" },
    { from: "Catlin South Shore", to: "Catlin River Landings", via: [[748, 858], [886, 850], [882, 770]], mode: "river" },
    { from: "Catlin River Landings", to: "Kulpath’s Supply Camp", via: [[912, 738]], mode: "land" },
    { from: "Kulpath’s Supply Camp", to: "East Watch", via: [[934, 656], [964, 558]], mode: "land" },
    { from: "East Watch", to: "East Gate", via: [[968, 452]], mode: "land" },
    { from: "East Gate", to: "New East Market", via: [[892, 434]], mode: "land" },
    { from: "New East Market", to: "Main Gate", via: [[842, 496], [836, 616], [758, 646]], mode: "land" },
    { from: "Main Gate", to: "West Gate", via: [[574, 668], [442, 636], [392, 554]], mode: "land" },
    { from: "West Gate", to: "Thrall Plaza", via: [[442, 468], [558, 474]], mode: "land" },
    { from: "Thrall Plaza", to: "Western Plain Battle", via: [[558, 474], [442, 468], [368, 466], [246, 476]], mode: "land" },
    { from: "Catlin River Landings", to: "Tenescowri Southern Ring", via: [[826, 744], [678, 744]], mode: "land" },
    { from: "Tenescowri Southern Ring", to: "Nildar Camp", via: [[396, 686], [332, 548], [344, 344], [434, 212], [624, 208], [588, 246]], mode: "land" },
    { from: "Nildar Camp", to: "Capan Pillar Cemetery", via: [[602, 314], [696, 382], [750, 466]], mode: "land" },
    { from: "Jelarkan’s Palace", to: "Tenescowri Camp", via: [[856, 316], [748, 308], [624, 208], [492, 186], [344, 256]], mode: "land" },
    { from: "Tenescowri Camp", to: "Western Plain Battle", via: [[196, 412]], mode: "land" },
    { from: "White Face Barghast Camp", to: "Kulpath’s Supply Camp", via: [[798, 126], [902, 184], [964, 316], [968, 488], [946, 648]], mode: "land" },
    { from: "Catlin River Landings", to: "North Gate", via: [[962, 654], [968, 444], [942, 232], [818, 172], [694, 174]], mode: "land" },
    { from: "North Gate", to: "Jelarkan’s Concourse", via: [[630, 286], [642, 388], [682, 492], [708, 558]], mode: "land" },
    { from: "Jelarkan’s Concourse", to: "Thrall Plaza", via: [[692, 544]], mode: "land" },
    { from: "White Face Barghast Camp", to: "Pannion North Pickets", via: [[662, 118]], mode: "land" },
    { from: "Pannion North Pickets", to: "North Gate", via: [[624, 182]], mode: "land" },
    { from: "Western Plain Battle", to: "White Face Barghast Camp", via: [[166, 286], [268, 152], [456, 108]], mode: "land" },
    { from: "White Face Barghast Camp", to: "Bauchelain’s Estate", via: [[746, 134], [798, 198]], mode: "land" },
    { from: "Bauchelain’s Estate", to: "The Thrall", via: [[750, 310], [748, 394], [686, 412]], mode: "land" },
    { from: "The Thrall", to: "Coalition Parley Hill", via: [[576, 412], [442, 414], [368, 466], [268, 378], [202, 274]], mode: "land" },
  ];
  const seenPairs = new Set();
  const passages = rawPassages.filter((p) => {
    const key = [p.from, p.to].sort().join(" || ");
    if (seenPairs.has(key)) return false;
    seenPairs.add(key);
    return true;
  });

  // ── 5. ROUTES & BESPOKE CHAPTER-CITED VISITS (14 Routes, 104 Stops) ───────
  function makeRoute(cfg) {
    const slug = cfg.slug;
    const seen = new Map();
    const stops = [];
    const visits = [];
    for (const step of cfg.steps) {
      stops.push(step.place);
      const base = step.id || step.place.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const n = (seen.get(base) || 0) + 1;
      seen.set(base, n);
      const vid = n > 1 ? `${base}-${n}` : base;
      visits.push({
        id: `${slug}/${vid}`,
        place: step.place,
        label: step.label,
        locator: step.locator,
        note: step.note,
        refs: step.refs,
      });
    }
    const allRefs = [...new Set(cfg.steps.flatMap((s) => s.refs))].sort((a, b) => a - b);
    return {
      name: cfg.name,
      time: cfg.time,
      ...(cfg.major ? { major: true } : {}),
      ...(cfg.tint ? { tint: cfg.tint } : {}),
      stops,
      note: cfg.note,
      refs: allRefs,
      visits,
    };
  }

  const routes = [
    makeRoute({
      slug: "itkovian",
      name: "Itkovian, Shield Anvil",
      time: "Ch. 7–21 · Defence & Embrace",
      major: true,
      tint: "#7a3b1e",
      note: "Fener’s Shield Anvil plans Capustan’s layered street defence, survives the Pillar Cemetery encirclement, reclaims Prince Jelarkan’s hall, and bears Rath’Fener’s betrayal on Thrall Plaza.",
      steps: [
        {
          place: "Grey Swords Barracks",
          label: "Grey Swords ride out",
          locator: "Ch. 7",
          note: "Itkovian reviews the tribal pillar cemetery opposite the ancient keep and leads two wings of horsemen toward the southern concourse.",
          refs: [2],
        },
        {
          place: "Jelarkan’s Concourse",
          label: "Cobbled march south",
          locator: "Ch. 7",
          note: "Riding between Capustan’s circular Camps, the Shield Anvil studies how the wide concourses can serve as defensive killing grounds.",
          refs: [2],
        },
        {
          place: "Main Gate",
          label: "Scout beyond the south wall",
          locator: "Ch. 7",
          note: "Itkovian leads his cavalry out through the crowded south-facing Main Gate onto the caravan road and swings west onto open plains.",
          refs: [2],
        },
        {
          place: "The Thrall",
          label: "Canoes beneath the Council floor",
          locator: "Ch. 10",
          note: "Inside the gutted Council Chamber, Itkovian examines the ancient carved Barghast dugout canoes beside Cafal and Hetan.",
          refs: [3],
        },
        {
          place: "Grey Swords Barracks",
          label: "Command from the barracks wall",
          locator: "Ch. 14",
          note: "From the highest barracks tower, Itkovian shifts Wings between barricades and orders Karnadas to open civilian shelter tunnels before dawn.",
          refs: [4],
        },
        {
          place: "Capan Pillar Cemetery",
          label: "Shield square among toppled coffins",
          locator: "Ch. 16",
          note: "Cut off with three Manes amid shattered clay pillars, Itkovian fights buried in Tenescowri until Brukhalian and Karnadas haul him clear.",
          refs: [5],
        },
        {
          place: "Jelarkan’s Palace",
          label: "Reclaiming the prince’s hall",
          locator: "Ch. 16–17",
          note: "Hobbling on a splinted knee, Itkovian leads 137 survivors into the palace, confronts Anaster over Jelarkan’s corpse, and holds the hall.",
          refs: [5, 6],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Past the corpse-walled tenement",
          locator: "Ch. 17",
          note: "Escorted by White Face Barghast through ruined Daru streets, Itkovian stares in grief at Gruntle’s building packed solid with dead.",
          refs: [6],
        },
        {
          place: "Thrall Plaza",
          label: "The Reve and Rath’Fener’s embrace",
          locator: "Ch. 17",
          note: "After Captain Norul pins the traitorous priest to the flagstones, Itkovian severs both hands and cauterizes the stumps; when an alien power claims them and boils Rath’Fener from within, the Shield Anvil embraces him to assume his pain and free his soul to Hood.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Council beneath the sun-tarp",
          locator: "Ch. 20",
          note: "Itkovian meets Caladan Brood on the windswept hilltop and pledges the surviving Grey Swords to march south with the coalition.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Crossing on the final barge",
          locator: "Ch. 21",
          note: "Beneath spearpoint stars, Itkovian ferries across the Catlin River beside Gruntle, Stonny, and Rhivi elders to face Black Coral.",
          refs: [10],
        },
      ],
    }),

    makeRoute({
      slug: "brukhalian",
      name: "Brukhalian, Mortal Sword",
      time: "Ch. 7–16 · The Eighth Command",
      major: true,
      tint: "#9c2f24",
      note: "Fener’s Mortal Sword fortifies Capustan despite Mask Council obstruction, pulls Itkovian from the Pillar Cemetery, and marches knowingly into Rath’Fener’s fatal ambush before The Thrall.",
      steps: [
        {
          place: "Jelarkan’s Palace",
          label: "Wrangling with prince and Council",
          locator: "Ch. 7",
          note: "Brukhalian endures nightly marathons with Prince Jelarkan and the masked priests while quietly implementing his siege preparations behind their backs.",
          refs: [2],
        },
        {
          place: "Grey Swords Barracks",
          label: "Scrying parley with Quick Ben",
          locator: "Ch. 7",
          note: "Inside the chill barracks keep, Brukhalian and Karnadas speak through a reflective orb with the Malazan wizard marching east.",
          refs: [2],
        },
        {
          place: "The Thrall",
          label: "Watch over the Barghast pit",
          locator: "Ch. 10",
          note: "Brukhalian warns Itkovian of Fener’s fear and faces Rath’Trake’s challenge as Hetan uncovers the Barghast Founding Spirits.",
          refs: [3],
        },
        {
          place: "Jelarkan’s Concourse",
          label: "Counterattack with six hundred recruits",
          locator: "Ch. 14",
          note: "After Main Gate collapses under catapult stones, Brukhalian leads six hundred reserve recruits into the concourse to check the Beklite surge.",
          refs: [4],
        },
        {
          place: "Capan Pillar Cemetery",
          label: "Rescuing the Shield Anvil",
          locator: "Ch. 16",
          note: "Astride his black destrier with Fener’s sword bared, Brukhalian cuts open the Tenescowri press so Karnadas’s cutters can pull Itkovian free.",
          refs: [5],
        },
        {
          place: "Thrall Plaza",
          label: "Last stand before The Thrall",
          locator: "Ch. 16",
          note: "Answering Rath’Fener’s treacherous Eighth Command with four hundred Grey Swords, Brukhalian falls to five thousand Pannions as Hood arrives in person.",
          refs: [5],
        },
      ],
    }),

    makeRoute({
      slug: "karnadas",
      name: "Karnadas, Destriant of Fener",
      time: "Ch. 7–16 · High Denul’s Price",
      tint: "#8c5a2b",
      note: "Fener’s hidden Destriant keeps his rank veiled from Rath’Fener, opens Capustan’s underground shelter tunnels, and spends his life healing Itkovian after the Pillar Cemetery stand.",
      steps: [
        {
          place: "Grey Swords Barracks",
          label: "Storm watch on southeast parapet",
          locator: "Ch. 7",
          note: "Standing in sea-blown rain on the barracks corner tower, Karnadas stares north toward Jelarkan’s Palace and broods on Rath’Fener’s secular ambition.",
          refs: [2],
        },
        {
          place: "Tura’l Concourse",
          label: "Canter past the burning arch",
          locator: "Ch. 14",
          note: "Karnadas rides across Tura’l Concourse just as a catapult stone shatters the great arch’s pedestal and showers nearby tenements in burning pitch.",
          refs: [4],
        },
        {
          place: "The Thrall",
          label: "Ride up Shadows Street",
          locator: "Ch. 14",
          note: "Passing the temples of Shadow and the Queen of Dreams onto Daru Spear, Karnadas rejoins Brukhalian at the dark stones of The Thrall.",
          refs: [4],
        },
        {
          place: "Grey Swords Barracks",
          label: "Opening the citizen shelter tunnels",
          locator: "Ch. 14",
          note: "Summoned back as East Watch falls and Tenescowri advance, Karnadas leads Manes to herd twenty thousand citizens into secret tunnels.",
          refs: [4],
        },
        {
          place: "Capan Pillar Cemetery",
          label: "Final healing in the triage house",
          locator: "Ch. 16",
          note: "Drawing past mortal limits on High Denul to mend Itkovian’s shattered body near the cemetery, Karnadas collapses beside the cot and dies.",
          refs: [5],
        },
      ],
    }),

    makeRoute({
      slug: "gruntle",
      name: "Gruntle, Mortal Sword of Trake",
      time: "Ch. 6–21 · The Child’s Standard",
      major: true,
      tint: "#b85c1b",
      note: "Reluctant Daru caravan captain who rallies Capustan’s militia behind a slain child’s blood-barred tunic, holds an Old Daru tenement floor by floor, and awakens as Trake’s Mortal Sword.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "K’ell Hunter ambush on the plain",
          locator: "Ch. 6",
          note: "Five undead K’Chain Che’Malle shatter Gruntle’s cutlasses; Harllo dies defending him before Keruli pulls Gruntle’s soul into his warren.",
          refs: [1],
        },
        {
          place: "Keruli’s House",
          label: "Terse apology to Elder Keruli",
          locator: "Ch. 10",
          note: "Dragged by Stonny past the cemeteries to the eastern Temple District, Gruntle grudgingly thanks Keruli for saving his life.",
          refs: [3],
        },
        {
          place: "Uldan Camp",
          label: "Fire-pitch strikes the curved wall",
          locator: "Ch. 14",
          note: "Gruntle meets Buke down Calmanark Alley inside Uldan Camp’s circular courtyard moments before a burning missile blasts through the wall.",
          refs: [4],
        },
        {
          place: "Port Road Gate",
          label: "Finding Stonny on Inside Port Street",
          locator: "Ch. 14",
          note: "Pushing through smoking market stalls behind the breached gate, Gruntle finds blood-smeared Stonny retreating from a Seerdomin assault.",
          refs: [4],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Shelter near the north wall",
          locator: "Ch. 14",
          note: "Gruntle carries Stonny to a quiet upper room with black-stone foundations off Old Daru Street before stepping back into the burning streets.",
          refs: [4],
        },
        {
          place: "North Gate",
          label: "Rallying sixty battered defenders",
          locator: "Ch. 14",
          note: "After Urdomen and Seerdomin overrun Nildar Camp, Gruntle rallies sixty Capanthall, civilians, and a Lestari sergeant to drive them back.",
          refs: [4],
        },
        {
          place: "Lestari House",
          label: "Relieving Kalan D’Arle’s stone house",
          locator: "Ch. 14",
          note: "Marching west along the north wall, Gruntle’s surviving dozen cut down Scalandi scalded by boiling water poured from the demon-carved pediment.",
          refs: [4],
        },
        {
          place: "Senar Camp",
          label: "Raising the Child’s Standard",
          locator: "Ch. 14",
          note: "Discovering Pannions feeding upon a slain child of Senar Camp, Gruntle hoists the blood-streaked yellow tunic as a battle standard.",
          refs: [4],
        },
        {
          place: "Tular Camp",
          label: "Four hundred Capanthall join",
          locator: "Ch. 14",
          note: "Roused by the terrible standard, four to five hundred armed men and women of Tular Camp pour out to join Gruntle’s militia.",
          refs: [4],
        },
        {
          place: "Jehbar Tower",
          label: "Breaking the tower encirclement",
          locator: "Ch. 14",
          note: "Behind the Child’s Standard, Gruntle’s growing militia cuts through Pannion besiegers and rescues twenty Capanthall from ruined Jehbar Tower.",
          refs: [4],
        },
        {
          place: "Western Shanty Ruins",
          label: "Crushing Beklites beyond West Gate",
          locator: "Ch. 14",
          note: "Forty paces outside shattered West Gate amid razed shanties, Gruntle destroys a Beklite company before withdrawing to sharpen blades.",
          refs: [4],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Floor-by-floor rooftop fortress",
          locator: "Ch. 16–17",
          note: "Retreating upward over corpse-choked stairs as Trake’s stripes bloom across his skin, Gruntle receives Treach’s torcs from Picker on the roof.",
          refs: [5, 6],
        },
        {
          place: "Thrall Plaza",
          label: "Defying Rath’Trake before Paran",
          locator: "Ch. 17",
          note: "With Stonny healed by Mallet, Gruntle refuses to kneel to Rath’Trake while Captain Paran laughs at the reluctant Mortal Sword.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Witnessing K’rul on the hilltop",
          locator: "Ch. 20",
          note: "Gruntle stands beside Itkovian and Humbrall Taur at Brood’s hilltop parley and learns his old employer Keruli is an Elder God.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Barge crossing with barbed followers",
          locator: "Ch. 21",
          note: "Gruntle and his score of tiger-marked fighters cross the Catlin River on the last flat barge to join the march south.",
          refs: [10],
        },
      ],
    }),

    makeRoute({
      slug: "stonny",
      name: "Stonny Menackis",
      time: "Ch. 6–21 · Blade & Stairwell",
      tint: "#7e467a",
      note: "Daru swordswoman and caravan guard who survives the K’ell Hunter ambush, endures a brutal Seerdomin assault at Port Road Gate, and holds Gruntle’s rear stairwell.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "Guarded by a ghost wolf",
          locator: "Ch. 6, 10",
          note: "Thrown aside by a K’Chain Che’Malle on the plain, Stonny wakes inside Keruli’s dream realm watched over by a massive ghost wolf.",
          refs: [1, 3],
        },
        {
          place: "Keruli’s House",
          label: "Receiving Keruli’s quiet instructions",
          locator: "Ch. 10",
          note: "After marching Gruntle past the cemeteries to Keruli’s firepit, Stonny stays behind to hear the merchant’s private counsel.",
          refs: [3],
        },
        {
          place: "Port Road Gate",
          label: "Room-to-room fight on east wall",
          locator: "Ch. 14",
          note: "Volunteering with Capanthall defenders, Stonny survives a Seerdomin’s assault inside a gate tower before stumbling onto Inside Port Street.",
          refs: [4],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Holding the rear stairwell",
          locator: "Ch. 14–17",
          note: "Taking blade in hand beside the wiry Lestari sergeant, Stonny guards the tenement’s back stairs through the siege until Bridgeburners arrive.",
          refs: [4, 5, 6],
        },
        {
          place: "Thrall Plaza",
          label: "Mocking Rath’Trake in the plaza",
          locator: "Ch. 17",
          note: "Watching Itkovian’s judgement and learning Buke lives overhead as a hawk, Stonny glares at Keruli and bruises Rath’Trake’s shoulder.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Beside Gruntle at Brood’s tarp",
          locator: "Ch. 20",
          note: "Stonny rides with Capustan’s surviving champions to the hilltop parley where the coalition aligns for the campaign against Coral.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Landing through the south reeds",
          locator: "Ch. 21",
          note: "Trading sharp banter with Gruntle on the settling last barge, Stonny leads her horse across the wicker gangway onto the southern shore.",
          refs: [10],
        },
      ],
    }),

    makeRoute({
      slug: "buke",
      name: "Buke’s Watch & Hawk Flight",
      time: "Ch. 6–17 · Kilsban Way & Wings",
      tint: "#4a5d6e",
      note: "Grief-worn caravan guard spying on Korbal Broach inside Capustan’s Camps who accepts Keruli’s Soletaken gift and watches the burning siege from sparrowhawk wings.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "Guarding the necromancers’ carriage",
          locator: "Ch. 6",
          note: "Serving Bauchelain and Korbal Broach across the eastern plain, Buke warns Gruntle of the monsters inside their carriage before K’ell Hunters strike.",
          refs: [1],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Pulling Gruntle out of drink",
          locator: "Ch. 10",
          note: "Finding Gruntle collapsed in his squalid Old Daru room after Harllo’s death, Buke drags his friend sober into the sunlit streets.",
          refs: [3],
        },
        {
          place: "Uldan Camp",
          label: "Alerting the Capan Camps",
          locator: "Ch. 14",
          note: "Working with Camp elders to starve Korbal Broach of victims, Buke pulls an unconscious woman clear after burning pitch strikes Uldan Camp.",
          refs: [4],
        },
        {
          place: "Bauchelain’s Estate",
          label: "Soletaken ascent above Kilsban Way",
          locator: "Ch. 14",
          note: "Facing Korbal Broach’s animated Urdomen guards, Buke takes Keruli’s elixir and spirals upward as a sparrowhawk after two giant rooks.",
          refs: [4],
        },
        {
          place: "East Gate",
          label: "Sorcery clash above the east ring",
          locator: "Ch. 14",
          note: "High past smoking East Gate, Buke watches the two rooks strike Anaster on horseback and reel back scorched from grey-streaming sorcery.",
          refs: [4],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Wheeling over the corpse mausoleum",
          locator: "Ch. 16",
          note: "Soaring westward along Daru District in driving rain, hawk-formed Buke beholds Gruntle’s tenement buried solid in bodies and swerves away.",
          refs: [5],
        },
        {
          place: "Thrall Plaza",
          label: "Silent vigil over the Barghast",
          locator: "Ch. 17",
          note: "Circling high on the evening wind, the sparrowhawk watches Humbrall Taur’s clans file across Thrall Plaza while burial pits open north of Capustan.",
          refs: [6],
        },
      ],
    }),

    makeRoute({
      slug: "mask-council",
      name: "Rath’Fener & the Mask Council",
      time: "Ch. 7–20 · Politics & Betrayal",
      tint: "#6d3b47",
      note: "Capustan’s priestly Mask Council hampers the Grey Swords from behind stone walls until Rath’Fener sells Brukhalian to Septarch Kulpath and faces Itkovian’s judgement.",
      steps: [
        {
          place: "Temple of Fener",
          label: "Ambition for the Destriant cloak",
          locator: "Ch. 7",
          note: "A priest of Sceptred Rank within Fener’s Capustan sanctuary, Rath’Fener schemes for secular power unaware Karnadas already holds the Destriant mantle.",
          refs: [2],
        },
        {
          place: "Jelarkan’s Palace",
          label: "Obstructing the prince’s defences",
          locator: "Ch. 7",
          note: "Masked council delegates invoke ancient laws inside Prince Jelarkan’s palace to bar Grey Swords from contesting the river crossing.",
          refs: [2],
        },
        {
          place: "The Thrall",
          label: "Barghast pit beneath the Council",
          locator: "Ch. 10",
          note: "Leaning over the gutted floor of the Council Chamber, the priests watch Gidrath picks expose the Barghast Founders’ ancient canoes.",
          refs: [3],
        },
        {
          place: "The Thrall",
          label: "Sending the false Eighth Command",
          locator: "Ch. 16",
          note: "Under cover of the Thrall’s glowing defensive ward, Rath’Fener slips an acolyte out to summon Brukhalian into Septarch Kulpath’s ambush.",
          refs: [5],
        },
        {
          place: "Thrall Plaza",
          label: "Delivered to the Shield Anvil",
          locator: "Ch. 17",
          note: "Dragged from The Thrall by the Council and pinned under the Reve, Rath’Fener loses both hands to Itkovian’s blade before an alien claimant burns his flesh and the Shield Anvil embraces him to release his soul to Hood.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Claiming Capustan’s reparation",
          locator: "Ch. 20",
          note: "With Prince Jelarkan slain, three masked survivors ride in carriage beside Keruli to demand reparation terms from Caladan Brood.",
          refs: [9],
        },
      ],
    }),

    makeRoute({
      slug: "keruli",
      name: "Keruli (Elder God K’rul)",
      time: "Ch. 6–21 · Hidden Patron",
      tint: "#2e6b5e",
      note: "The Elder God of Warrens walks Capustan as a mild Daru merchant, sheltering Gruntle’s soul, gifting Buke wings, and unveiling himself to the coalition on Parley Hill.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "Plucking souls into the warren",
          locator: "Ch. 6, 10",
          note: "As five K’ell Hunters overwhelm the caravan on the plain, Keruli draws Gruntle’s and Stonny’s spirits into his Elder warren to spare them.",
          refs: [1, 3],
        },
        {
          place: "Keruli’s House",
          label: "Blood-sanctified hearth and oven",
          locator: "Ch. 10",
          note: "Settled in a suicide-sanctified house on the Temple District’s eastern edge, Keruli bakes bread, releases Gruntle’s debt, and instructs Stonny.",
          refs: [3],
        },
        {
          place: "The Thrall",
          label: "Counsel inside the warded citadel",
          locator: "Ch. 16–17",
          note: "Standing quietly among the masked priests behind the Thrall’s sorcerous dome, Keruli oversees Rath’Fener’s exposure as the Barghast break the siege.",
          refs: [5, 6],
        },
        {
          place: "Thrall Plaza",
          label: "Quiet witness behind Rath’Trake",
          locator: "Ch. 17",
          note: "Hands tucked in sleeves at the plaza’s edge, Keruli watches Itkovian carry out the Reve and assume Rath’Fener’s torment, enduring Stonny’s fierce glare in silence.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Elder God revealed beneath the tarp",
          locator: "Ch. 20",
          note: "On the windswept western hilltop, Keruli speaks openly as K’rul before Brood, Dujek, and Kruppe to expose the Crippled God’s warren poison.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Parting from Capustan’s factions",
          locator: "Ch. 21",
          note: "Leaving Capustan’s fractious priests behind, K’rul’s influence shifts southward with the allied host toward the Pannion heartland.",
          refs: [10],
        },
      ],
    }),

    makeRoute({
      slug: "bauchelain",
      name: "Bauchelain & Korbal Broach",
      time: "Ch. 6–18 · Kilsban Way Holdout",
      tint: "#3e2f5b",
      note: "The wandering necromancers fortify a hilltop manor on Kilsban Way with animated Urdomen, test Anaster in rook form, and suffer seven bound warrens from Quick Ben.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "Black chain and sorcerous blades",
          locator: "Ch. 6",
          note: "After their demon menagerie is shredded on the Saltoan track, Bauchelain and Korbal Broach wade into K’ell Hunters with smoking longswords.",
          refs: [1],
        },
        {
          place: "Bauchelain’s Estate",
          label: "Undead sentinels on Kilsban Way",
          locator: "Ch. 14, 16",
          note: "Korbal Broach animates slain Urdomen to guard the four mock corner towers while Bauchelain’s black sorcery flays hundreds of breaching Tenescowri.",
          refs: [4, 5],
        },
        {
          place: "East Gate",
          label: "Rooks repelled by Anaster",
          locator: "Ch. 14",
          note: "Taking wing from the estate’s third-floor shutter as giant rooks, both sorcerers strike Anaster past East Gate and flee back smoking.",
          refs: [4],
        },
        {
          place: "Bauchelain’s Estate",
          label: "Quick Ben’s seven-warren visit",
          locator: "Ch. 18",
          note: "Serving Emancipor Reese’s wine to an uninvited Malazan guest, Korbal Broach is blasted through a plaster wall and Bauchelain across his divan.",
          refs: [7],
        },
      ],
    }),

    makeRoute({
      slug: "kulpath",
      name: "Septarch Kulpath’s Siege",
      time: "Ch. 3–18 · The Pannion Assault",
      major: true,
      tint: "#85211c",
      note: "The Seer’s ablest general crosses the Catlin with fifty thousand regulars, storms every gate of Capustan, springs Rath’Fener’s trap on Brukhalian, and breaks on the western plain.",
      steps: [
        {
          place: "Catlin South Shore",
          label: "Staging south of the Catlin",
          locator: "Ch. 3",
          note: "After taking Maurik, Setta, and Lest, Septarch Kulpath masses fifty thousand Beklites, Betaklites, Scalandi, and Urdomen on the southern bank.",
          refs: [0],
        },
        {
          place: "Catlin River Landings",
          label: "Thirty barges and floating bridges",
          locator: "Ch. 10, 14",
          note: "Uncontested due to Mask Council edicts, Pannion regular divisions and siege engines cross the Catlin River on thirty barges and pontoons.",
          refs: [3, 4],
        },
        {
          place: "Kulpath’s Supply Camp",
          label: "Main siege camp before the walls",
          locator: "Ch. 14",
          note: "Stalled five days after Kron T’lan Imass destroy his K’ell Hunters, Kulpath fortifies his supply camp between river landings and city.",
          refs: [4],
        },
        {
          place: "East Watch",
          label: "Storming the seaside hill redoubt",
          locator: "Ch. 14",
          note: "Pannion regiments grind down the isolated East Watch redoubt across the seaside killing ground after Gidrath defenders mount three sorties.",
          refs: [4],
        },
        {
          place: "East Gate",
          label: "Ladders over the eastern wall",
          locator: "Ch. 14",
          note: "Thousands of Beklites and Scalandi raise ladders under arrow storms, seize East Gate, and spill down the vaulted passageway.",
          refs: [4],
        },
        {
          place: "New East Market",
          label: "Pressing barricades toward the palace",
          locator: "Ch. 14",
          note: "Scalandi assault teams hammer the Ninth Barricade and stone redoubts ringing New East Market to force a path toward Jelarkan’s Palace.",
          refs: [4],
        },
        {
          place: "Main Gate",
          label: "Catapult breach into the concourse",
          locator: "Ch. 14",
          note: "Concentrated catapult fire collapses the south-facing Main Gate, loosing a Betaklite legion straight into Jelarkan’s Concourse.",
          refs: [4],
        },
        {
          place: "West Gate",
          label: "Fire destroys the western barracks",
          locator: "Ch. 14",
          note: "Burning pitch turns West Barracks into a crimson torch while West Gate crumbles to rubble and assault columns surround Jehbar Tower.",
          refs: [4],
        },
        {
          place: "Thrall Plaza",
          label: "Springing Rath’Fener’s ambush",
          locator: "Ch. 16",
          note: "Kulpath rings Thrall Plaza with five thousand crack troops and fifteen hundred archers, cutting down Brukhalian’s last four hundred Grey Swords.",
          refs: [5],
        },
        {
          place: "Western Plain Battle",
          label: "Routed into Onearm’s Host",
          locator: "Ch. 18",
          note: "Driven westward out of Capustan by White Face Barghast, Kulpath’s tattered divisions collide with Whiskeyjack’s heavy infantry and Dujek’s cavalry.",
          refs: [7],
        },
      ],
    }),

    makeRoute({
      slug: "anaster",
      name: "Anaster & the Tenescowri Flood",
      time: "Ch. 14–19 · First Child of the Dead Seed",
      tint: "#a63829",
      note: "Over three hundred thousand starving peasant zealots pour across the Catlin, drown Capustan’s streets in bodies, feast in Jelarkan’s Palace, and lose Anaster to Anomander Rake.",
      steps: [
        {
          place: "Catlin River Landings",
          label: "Endless peasant barges crossing",
          locator: "Ch. 14",
          note: "Day after day, barges ferry hundreds of thousands of starving Tenescowri across the Catlin until half the Domin’s peasantry surrounds Capustan.",
          refs: [4],
        },
        {
          place: "Tenescowri Southern Ring",
          label: "Tightening the colourless noose",
          locator: "Ch. 14, 16",
          note: "More than three hundred thousand Tenescowri draw a writhing ring around every wall before rising at dawn over broken gate barricades.",
          refs: [4, 5],
        },
        {
          place: "Nildar Camp",
          label: "Slaughter behind North Gate",
          locator: "Ch. 14",
          note: "Following Urdomen and Seerdomin shock troops through the northern breach, the mob helps obliterate Nildar Camp before pushing into Old Daru.",
          refs: [4],
        },
        {
          place: "Capan Pillar Cemetery",
          label: "Burying the Grey Swords square",
          locator: "Ch. 16",
          note: "Frenzied peasants climb chest-deep heaps of their own dead across the cemetery hill, submerging three Manes around Itkovian.",
          refs: [5],
        },
        {
          place: "Jelarkan’s Palace",
          label: "Cannibal feast on the throne",
          locator: "Ch. 16",
          note: "Anaster sits upon Prince Jelarkan’s throne dining on his slain host until Itkovian breaks into the hall and offers to bear his despair.",
          refs: [5],
        },
        {
          place: "Tenescowri Camp",
          label: "Two hundred thousand stranded west",
          locator: "Ch. 18–19",
          note: "Mauled and driven out of Capustan, two hundred thousand surviving Tenescowri mass north of the western road behind the Women of the Dead Seed.",
          refs: [7, 8],
        },
        {
          place: "Western Plain Battle",
          label: "Seized by a black dragon",
          locator: "Ch. 19",
          note: "As Anaster rides ahead of his peasant horde against Malazan lines, Anomander Rake swoops in dragon form and plucks the First Child skyward.",
          refs: [8],
        },
      ],
    }),

    makeRoute({
      slug: "barghast",
      name: "White Face Barghast Relief",
      time: "Ch. 17–18 · Humbrall Taur’s Clans",
      major: true,
      tint: "#2b6144",
      note: "Guided by Hetan and Cafal’s spirit-calls, Warchief Humbrall Taur divides the White Face clans from the northern hills to burn the river barges, shatter the siege, and claim the Founders.",
      steps: [
        {
          place: "White Face Barghast Camp",
          label: "Taur assigns the northern clans",
          locator: "Ch. 17",
          note: "From the wooded northern hills overlooking burning Capustan, Humbrall Taur assigns Barahn and Ahkrata to the landings and Senan and Gilk to the city.",
          refs: [6],
        },
        {
          place: "Kulpath’s Supply Camp",
          label: "Tearing through the siege camp",
          locator: "Ch. 17",
          note: "White Face clans storm between Capustan and the river like a whirlwind, wrecking Septarch Kulpath’s main supply base and cutting his retreat.",
          refs: [6],
        },
        {
          place: "Catlin River Landings",
          label: "Burning twenty Pannion barges",
          locator: "Ch. 17, 21",
          note: "Barahn, Ahkrata, and turtle-shell-armoured Gilk smash the Betrullid into coastal salt marshes and wreck two-thirds of the thirty river barges.",
          refs: [6, 10],
        },
        {
          place: "North Gate",
          label: "Senan hook-swords storm the city",
          locator: "Ch. 17",
          note: "Humbrall Taur drives his Senan warriors into Capustan, triggering a headlong Pannion rout through smoke-choked Daru streets.",
          refs: [6],
        },
        {
          place: "Jelarkan’s Concourse",
          label: "Ending the Seerdomin rearguard",
          locator: "Ch. 17",
          note: "Through the afternoon, Barghast warbands grind down the last rallied Seerdomin rearguard fighting in Jelarkan’s Concourse.",
          refs: [6],
        },
        {
          place: "Thrall Plaza",
          label: "Clans gather around the plaza",
          locator: "Ch. 17",
          note: "Thousands of white-painted warriors ring every alley mouth onto Thrall Plaza in silence as Humbrall Taur lifts his axe toward the gate.",
          refs: [6],
        },
        {
          place: "The Thrall",
          label: "Reclaiming the Founding Spirits",
          locator: "Ch. 17–18",
          note: "Humbrall Taur crosses the plaza with his shouldermen to reunite with Hetan and Cafal and raise the Barghast Founders’ ancient bones.",
          refs: [6, 7],
        },
      ],
    }),

    makeRoute({
      slug: "bridgeburners",
      name: "Paran & the Bridgeburners",
      time: "Ch. 17–21 · First Into Capustan",
      major: true,
      tint: "#1f5a7a",
      note: "Thirty-seven Bridgeburners under Warchief Trotts and Captain Paran blast through northern Pannion pickets with Moranth cussers, climb Gruntle’s corpse ramp, and anchor Thrall Plaza.",
      steps: [
        {
          place: "White Face Barghast Camp",
          label: "Trotts wins leave to strike first",
          locator: "Ch. 17",
          note: "Adopted as a Barghast clan, thirty-seven Bridgeburners leave fevered Quick Ben behind and descend a muddy seasonal stream toward Capustan.",
          refs: [6],
        },
        {
          place: "Pannion North Pickets",
          label: "Sharpers and cussers on the track",
          locator: "Ch. 17",
          note: "Spindle, Hedge, and sappers blast a thirty-pace lane through medium infantry hearths and a thousand sleeping Tenescowri with Moranth munitions.",
          refs: [6],
        },
        {
          place: "North Gate",
          label: "Sprinting beneath the dark arch",
          locator: "Ch. 17",
          note: "Dashing through unguarded North Gate onto ankle-deep bones, the Bridgeburners spot the glowing dome of The Thrall down the main avenue.",
          refs: [6],
        },
        {
          place: "Gruntle’s Tenement",
          label: "Climbing the corpse siege-ramp",
          locator: "Ch. 17",
          note: "Scaling ten thousand dead to Gruntle’s rooftop, Picker surrenders Treach’s tightening torcs while Paran slips into Nightchill’s dream of Dragnipur.",
          refs: [6],
        },
        {
          place: "Thrall Plaza",
          label: "Mallet’s healing and Paran’s laugh",
          locator: "Ch. 17",
          note: "Picker and Blend watch from an alley mouth as Mallet lends strength to Itkovian and Paran greets Humbrall Taur on the flagstones.",
          refs: [6],
        },
        {
          place: "Coalition Parley Hill",
          label: "Rejoining Onearm’s Host",
          locator: "Ch. 20",
          note: "Saddling horses past the western Tenescowri camp, Paran and Quick Ben ride to the hilltop parley with Dujek, Brood, and K’rul.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Keeping the Bridgeburners together",
          locator: "Ch. 21",
          note: "At the newly pitched Malazan south-bank camp, Paran charges Lieutenant Trotts to keep every surviving Bridgeburner together.",
          refs: [10],
        },
      ],
    }),

    makeRoute({
      slug: "coalition",
      name: "Quick Ben, Whiskeyjack & Coalition",
      time: "Ch. 18–21 · Relief & River Crossing",
      tint: "#3a5a8c",
      note: "Whiskeyjack, Dujek, Brood, and Rake crush Kulpath’s fleeing army on the western plain while Quick Ben humbles Capustan’s necromancers and weaves warren paths across the Catlin.",
      steps: [
        {
          place: "Western Plain Battle",
          label: "Crushing Kulpath two leagues west",
          locator: "Ch. 18–19",
          note: "Whiskeyjack’s heavy infantry, Dujek’s flanking horse, and Brood’s Tiste Andii shatter the retreating Betaklites, Beklites, and Urdomen on the plain.",
          refs: [7, 8],
        },
        {
          place: "White Face Barghast Camp",
          label: "Quick Ben wakes among tipis",
          locator: "Ch. 18",
          note: "Restored by Barghast spirits after burning his warrens, Quick Ben rises amidst wicker lodges and tipis to learn Capustan has been retaken.",
          refs: [7],
        },
        {
          place: "Bauchelain’s Estate",
          label: "Seven warrens on Kilsban Way",
          locator: "Ch. 18",
          note: "Slipping past undead sentinels, Quick Ben drinks Bauchelain’s wine before hurling Korbal Broach through plaster and levelling his host.",
          refs: [7],
        },
        {
          place: "The Thrall",
          label: "Summoning champions to Brood’s parley",
          locator: "Ch. 18",
          note: "Descending on cool air onto Thrall Plaza’s stones, Quick Ben finds Paran and Gruntle on the steps and relays Brood’s call for parley.",
          refs: [7],
        },
        {
          place: "Coalition Parley Hill",
          label: "Pact for the march to Coral",
          locator: "Ch. 20",
          note: "Under the summit sun-tarp, Brood, Dujek, Rake, Whiskeyjack, Kruppe, Silverfox, and K’rul settle the alliance before marching south.",
          refs: [9],
        },
        {
          place: "Catlin South Shore",
          label: "Warren paths across the Catlin",
          locator: "Ch. 21",
          note: "Mud-spattered to mid-thigh, Quick Ben opens pristine warren crossings alongside salvaged barges so the entire host gains the southern bank.",
          refs: [10],
        },
      ],
    }),
  ];

  // ── 6. ASSEMBLE SHEET FILES ───────────────────────────────────────────────
  const mapJson = {
    version: 1,
    id: "malazan-capustan",
    name: "Capustan · Siege of the Three Walls",
    title: "Malazan",
    author: "Steven Erikson & Ian C. Esslemont",
    category: "Fantasy",
    layout: "urban",
    preview: [20, 18, 1360, 924],
    geography: "geography.json",
    land: "land.json",
    places: "places.json",
    passages: "passages.json",
    books: ["memories-of-ice.json"],
  };

  const geographyJson = {
    chart: "land",
    survey: true,
    allEstimated: true,
    climate: "none",
    symbolScale: 0.5,
    compass: [1292, 132],
    cartouche: [1212, 822],
    scale: {
      label: "500 PACES · CAPUSTAN SURVEY",
      units: "paces",
      width: 118,
    },
    boundaries,
    structures,
    lines,
    note: "Schematic urban siege survey of Capustan during the Pannion investiture in Memories of Ice (1164 Burn’s Sleep). The city’s three defensive tiers are drawn from the text: the outer mortarless perimeter wall and seaside East Watch redoubt; the high-walled circular tribal Capan Camps and barricaded concourses; and the inner citadels of The Thrall, Prince Jelarkan’s Palace, and the ancient Grey Swords Barracks keep. The Catlin River flows past the south wall into the eastern bay, with salt marshes to the northeast and wooded hills to the north. Exact street alignments, secondary Camp rings, and exterior camp footprints are schematic estimates.",
    sources: SOURCES,
  };

  const landJson = {
    coast: [northMainland, southMainland],
    lakes: [],
    rivers,
    ridges: [],
    hills,
    forests,
    deserts: [],
    marshes,
    roads,
    blocks,
  };

  const placesJson = {
    settlements,
    estimates,
    within,
    details,
    titles,
    regions,
  };

  const bookJson = {
    title: "Memories of Ice",
    series: "Malazan Book of the Fallen",
    limits: "Urban siege, defence, and relief movements in and around Capustan across Chapters 3 to 21 of Memories of Ice (1164 Burn’s Sleep). Wider Genabackis marches from Pale, Saltoan, and onward to Black Coral appear on the Malazan world sheet.",
    sources: SOURCES,
    routes,
  };

  return { mapJson, geographyJson, landJson, placesJson, passages, bookJson };
}

function main() {
  const { mapJson, geographyJson, landJson, placesJson, passages, bookJson } = buildCapustan();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, "STAGE"), "live\n", "utf8");
  writeJSON(path.join(OUT_DIR, "map.json"), mapJson);
  writeJSON(path.join(OUT_DIR, "geography.json"), geographyJson);
  writeJSON(path.join(OUT_DIR, "land.json"), landJson);
  writeJSON(path.join(OUT_DIR, "places.json"), placesJson);
  writeJSON(path.join(OUT_DIR, "passages.json"), passages);
  writeJSON(path.join(OUT_DIR, "memories-of-ice.json"), bookJson);

  const totalStops = bookJson.routes.reduce((n, r) => n + r.stops.length, 0);
  console.log(
    `Generated malazan-capustan: ${landJson.blocks.length} blocks, ${landJson.roads.length} roads, ` +
    `${Object.keys(placesJson.settlements).length} settlements, ${Object.keys(placesJson.details).length} details, ` +
    `${passages.length} passages, ${bookJson.routes.length} routes, ${totalStops} stops.`
  );
}

if (require.main === module) main();
module.exports = { buildSheet: buildCapustan, buildCapustan, main };
