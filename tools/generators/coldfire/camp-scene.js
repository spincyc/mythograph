// Archival museum-print terrain, eastern mountain range, spring-fed mountain creek,
// organic multi-crown woodlands, stepped rocky landing module escarpment, Ian's clearing
// plan-section, geological plinth, and top-center museum title plaque for coldfire-camp
// (standard: 3 — "A Ring of Lamps").
// Uses style-native tint: null fills on all text-bearing planes (plain, mountains, stream,
// plinth, clearing, cutaway interiors) so Folio (Parchment), Blueprint (Relief), and
// monochrome Ink all maintain crisp AAA legibility and authentic print character.
// Strictly reference-only: ZERO dark backdrop boxes, ZERO cartoon figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening, heightAt } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained museum-print pigment accents strictly for small non-text details
// (woodlands, timber palisade, canvas roofs, pressure-hull iron, solar lamps, glass).
const PAL = {
  // Timber palisade, frames & bark
  timberLit: "#d6b88e",
  timberMid: "#ba9566",
  timberDk: "#926f45",
  barkDk: "#7a634c",

  // Canvas tents & awning roofs
  canvasLit: "#f5ecd8",
  canvasMid: "#e3d6b8",
  canvasShd: "#cab894",
  canvasOlive: "#b6c09e",

  // Pressure-hull iron & glass
  ironLit: "#c4ced6",
  ironMid: "#9eacb8",
  ironDk: "#7e8e9c",
  glassTint: "#d6eaee",

  // Solar lamps & gilded accents
  lampCore: "#fffdf0",
  lampGold: "#e6be5a",
  stoneShd: "#c4b08c",

  // Organic woodland canopies
  leafLt: "#c2d2ad",
  leafMd: "#a4bc94",
  leafDk: "#85a07a",
};

// Engraved chamfered museum title plaque centered in the upper sky (x = 532..868, y = 22..134).
// Uses style-native cutaway fill (tint: null) so Folio is warm cream, Blueprint is deep
// Prussian navy with crisp white type, and Ink is crisp black on white.
function drawTitlePlaque(x = 532, y = 22, w = 336, h = 112) {
  const c = 8;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.5;
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.4, 2.4));

  return group(
    shape(outer, "cutaway", null, null),
    line([...outer, outer[0]], 1.4, "wall"),
    line([...inner, inner[0]], 0.65, "wall"),
    facet(joined(pins), PAL.lampGold, false),
    line([[x + 42, y + 54], [x + w - 42, y + 54]], 0.7, "wall"),
  );
}

// Sculpted organic mountain ridge band using style-native tint: null stone/foundation fills
// so Folio, Blueprint, and Ink all render clean layered geological relief.
function mountainRidgeBand(skyPts, basePts, litKind, shdKind, litHatch, shdHatch) {
  const sky = smooth(skyPts, 14);
  const base = smooth(basePts, 18);
  const parts = [
    shape([...sky, ...base.slice().reverse()], litKind, null, litHatch),
    line(sky, 1.05, "wall"),
  ];
  for (let i = 1; i < skyPts.length - 1; i++) {
    const prev = skyPts[i - 1], cur = skyPts[i], next = skyPts[i + 1];
    if (cur[1] < prev[1] && cur[1] <= next[1]) {
      const bY = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], cur[0] + 10)));
      const bRight = heightAt(base, Math.max(base[0][0], Math.min(base.at(-1)[0], next[0])));
      const midX = cur[0] * 0.44 + next[0] * 0.56;
      const midY = cur[1] * 0.44 + next[1] * 0.56 + 6;
      parts.push(
        shape(
          [
            cur,
            [midX, midY],
            next,
            [next[0] - 3, bRight],
            [cur[0] + 5, bY],
            [cur[0] + 4, (cur[1] + bY) * 0.48],
          ],
          shdKind,
          null,
          shdHatch,
        ),
      );
    }
  }
  return group(parts);
}

// Varied organic multi-crown woodland cluster (zero repeated pine stamps!).
// Combines irregular sculpted canopy masses, gnarled trunks, and asymmetric emergent spires
// with per-cluster randomized vertex counts and organic silhouettes.
function woodlandCluster(cx, cy, { w = 78, h = 58, crowns = 3, seed = 17, tone = 0 } = {}) {
  const rnd = dice(seed);
  const tones = [PAL.leafDk, PAL.leafMd, PAL.leafLt];
  const parts = [];

  // Staggered trunks & exposed branch forks beneath the canopy
  const trunkCount = Math.max(2, crowns);
  const trunkStrokes = [];
  for (let i = 0; i < trunkCount; i++) {
    const t = trunkCount === 1 ? 0 : i / (trunkCount - 1) - 0.5;
    const tx = cx + t * w * 0.62 + rnd(-4, 4);
    const ty = cy + rnd(-4, 6);
    const th = h * rnd(0.32, 0.48);
    const lean = rnd(-3.5, 3.5);
    trunkStrokes.push([[tx - 1.2, ty], [tx + lean, ty - th]]);
    trunkStrokes.push([[tx + 1.2, ty], [tx + lean * 0.7, ty - th * 0.85]]);
    if (i % 2 === 0) {
      trunkStrokes.push([[tx + lean * 0.5, ty - th * 0.55], [tx + lean + rnd(-7, 7), ty - th * 0.85]]);
    }
  }
  parts.push(strokes(trunkStrokes, 1.35, PAL.barkDk));

  // Sculpted overlapping organic canopy billows (back-to-front, dark-to-light)
  for (let i = 0; i < crowns; i++) {
    const t = crowns === 1 ? 0 : i / (crowns - 1) - 0.5;
    const lx = cx + t * w * 0.56 + rnd(-6, 6);
    const ly = cy - h * (0.48 + (1 - Math.abs(t) * 1.1) * 0.24) + rnd(-5, 5);
    const rx = (w * (0.31 + rnd(-0.06, 0.11))) * (1 - Math.abs(t) * 0.22);
    const ry = h * (0.25 + rnd(-0.06, 0.11));
    const nPts = 8 + ((seed + i * 3) % 6);
    const baseRing = ring(lx, ly, rx, ry, nPts).map(([px, py], k) => {
      const ang = (k / nPts) * Math.PI * 2 + (seed % 7) * 0.37;
      const bump = 1 + 0.14 * Math.sin(ang * 2 + i * 1.7 + seed * 0.4) + 0.08 * Math.cos(ang * 3 - seed * 0.7);
      return [lx + (px - lx) * bump, ly + (py - ly) * bump];
    });
    const crownPoly = rough(baseRing, {
      amp: Math.min(rx, ry) * (0.24 + ((seed + i) % 4) * 0.03),
      seed: seed * 13 + i * 7,
      levels: 1,
    });
    const leafCol = tones[(tone + i) % 3];
    // Shaded lower-right crescent inside each canopy billow for engraved volume
    const shdPts = crownPoly.filter(([, py], idx) => idx === 0 || idx >= Math.floor(crownPoly.length * 0.45));
    parts.push(
      shape(crownPoly, "interior", leafCol, null),
      shdPts.length >= 3 ? facet([[lx, ly], ...shdPts], shade(leafCol, 0.86), false) : null,
    );
  }

  // One asymmetric emergent conifer spire rising out of the cluster with unique irregular profile
  if (crowns >= 2) {
    const sx = cx + rnd(-w * 0.24, w * 0.24);
    const sy = cy - h * 0.26;
    const sh = h * rnd(0.76, 1.02);
    const sw = w * rnd(0.17, 0.24);
    const boughs = 3 + (seed % 2);
    const left = [], right = [];
    for (let k = 0; k < boughs; k++) {
      const f = k / boughs;
      const bwL = sw * (1 - f * 0.62) * rnd(0.84, 1.18);
      const bwR = sw * (1 - f * 0.62) * rnd(0.84, 1.18);
      const by = sy - sh * (0.12 + f * 0.7);
      const notchY = sy - sh * (0.24 + f * 0.7);
      left.push([sx - bwL, by], [sx - bwL * 0.46, notchY]);
      right.unshift([sx + bwR * 0.46, notchY], [sx + bwR, by]);
    }
    const tip = [sx + rnd(-2.5, 2.5), sy - sh];
    const spire = [[sx - sw * 0.25, sy], ...left, tip, ...right, [sx + sw * 0.25, sy]];
    const spireCol = tones[(tone + 2) % 3];
    parts.push(
      shape(spire, "interior", spireCol, null),
      facet([tip, ...right, [sx + sw * 0.25, sy], [sx, sy - sh * 0.08]], shade(spireCol, 0.85), false),
    );
  }

  return group(parts);
}

// Layer 1: Eastern mountain range, open rolling plain (tint: null!), spring-fed mountain
// creek issuing cleanly from an interior mountain gorge, and sectioned geological base plinth.
function drawLandscapeAndPlinth() {
  const parts = [];

  // Subtle engraved astronomical crescent (Loki) resting cleanly in the eastern sky saddle
  const mx = 1094, my = 114;
  const crescent = [
    ...arc(mx, my, 12.5, 12.5, 24, 204, 10),
    ...arc(mx + 4.0, my - 3.0, 10.2, 10.2, 200, 28, 10),
  ];
  parts.push(
    shape(ring(mx, my, 19, 19, 20), "scaffold", null, null),
    shape(crescent, "cutaway", PAL.lampCore, null),
  );

  // Sculpted two-tier Eastern Mountain Range spanning the upper horizon (dips cleanly behind
  // the centered title plaque at x = 532..868 and rises boldly into NW & NE upper cells).
  const farSky = [
    [14, 204], [76, 152], [148, 188], [214, 134], [296, 180], [386, 140],
    [468, 186], [548, 168], [634, 194], [712, 174], [802, 192], [894, 156],
    [972, 188], [1048, 142], [1124, 196], [1166, 224], [1232, 148], [1316, 188], [1386, 162],
  ];
  const farBase = [
    [14, 264], [260, 256], [540, 262], [840, 256], [1120, 264], [1166, 284], [1386, 262],
  ];
  const nearSky = [
    [14, 236], [108, 204], [212, 234], [326, 200], [438, 232], [564, 206],
    [688, 232], [806, 202], [918, 232], [1032, 208], [1114, 240], [1166, 272],
    [1224, 234], [1306, 212], [1386, 236],
  ];
  const nearBase = [
    [14, 282], [340, 278], [700, 282], [1080, 276], [1166, 288], [1236, 278], [1386, 280],
  ];

  parts.push(
    mountainRidgeBand(farSky, farBase, "masonry", "foundation", "horizontal", "diagonal"),
    mountainRidgeBand(nearSky, nearBase, "masonry", "foundation", null, "diagonal"),
  );

  // Rolling eastern plain (style-native tint: null "interior" fill => warm parchment in Folio,
  // deep Prussian navy in Blueprint for AAA white text contrast, crisp engraving in Ink!)
  const plainTop = smooth([
    [14, 278], [320, 274], [700, 278], [1080, 274], [1166, 286], [1244, 276], [1386, 278],
  ], 36);
  const plinthTop = smooth([
    [14, 912], [240, 909], [520, 914], [712, 910], [960, 914], [1220, 909], [1386, 912],
  ], 32);

  parts.push(
    shape([...plainTop, [1386, 914], [14, 914]], "interior", null, null),
    // Subtle engraved topographic survey contours across the open eastern plain
    line(smooth([[374, 336], [648, 328], [936, 336], [1132, 330]], 28), 0.72, "guide"),
    line(smooth([[386, 378], [676, 370], [978, 378], [1152, 372]], 28), 0.72, "guide"),
    line(smooth([[272, 864], [528, 868], [898, 868], [1154, 862]], 28), 0.72, "guide"),
    // Delicate engraved meadow grass tuft marks along the plain
    strokes(
      [
        [[462, 344], [460, 337]], [[465, 344], [467, 338]],
        [[922, 348], [920, 341]], [[925, 348], [927, 342]],
        [[1042, 412], [1040, 405]], [[1045, 412], [1047, 406]],
        [[308, 434], [306, 427]], [[311, 434], [313, 428]],
        [[1196, 514], [1194, 507]], [[1199, 514], [1201, 508]],
        [[338, 878], [336, 871]], [[341, 878], [343, 872]],
        [[1082, 874], [1080, 867]], [[1085, 874], [1087, 868]],
      ],
      0.75,
      PAL.leafDk,
    ),
  );

  // Spring-fed mountain creek emerging seamlessly from a pointed cleft INSIDE the shadowed
  // mountain valley at [1166, 274] (framed by natural near-ridge foothill shoulders, zero boxy spurs!).
  const streamCenter = smooth([
    [1166, 274], [1170, 304], [1198, 342], [1174, 384], [1208, 422], [1282, 452], [1386, 484],
  ], 14);
  const streamPoly = ribbon(streamCenter, 1.4, 21);

  parts.push(
    shape(streamPoly, "water", null, "wave"),
    line(streamCenter, 0.72, "canal"),
    // Delicate riverbank reed tufts along the lower bend
    strokes(
      [
        [[1184, 412], [1186, 402]], [[1189, 414], [1192, 404]],
        [[1260, 438], [1262, 428]], [[1266, 440], [1269, 430]],
        [[1328, 474], [1330, 464]], [[1334, 476], [1337, 466]],
      ],
      0.8,
      PAL.leafDk,
    ),
  );

  // Refined geological base plinth across the foot of the sheet (y = 910..946, pure strata, zero text crammed inside)
  const midEarth = smooth([[14, 932], [320, 930], [712, 934], [1100, 930], [1386, 933]], 32);
  parts.push(
    shape([...plinthTop, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shape([...midEarth, [1386, 946], [14, 946]], "foundation", null, "cross"),
    line(plinthTop, 1.35, "wall"),
  );

  return group(parts);
}

// Layer 2: Natural stepped rocky escarpment terrace and architectural cutaway of
// The Landing Module (x = 220, baseY = 358).
function drawLandingModule() {
  const parts = [];
  const cx = 220, baseY = 358;

  // Natural sloped & stepped bedrock escarpment rising organically from the plain
  // (replaces the flat pancake mound with stratified hillside ledges and talus outcrops!)
  const upperBench = rough(
    smooth([[140, 358], [176, 352], [220, 350], [268, 352], [298, 358], [322, 376], [116, 376]], 14),
    { amp: 1.5, seed: 13, levels: 1 },
  );
  const midSlope = rough(
    smooth([[116, 374], [220, 372], [322, 374], [356, 398], [296, 408], [218, 412], [132, 406], [80, 396]], 14),
    { amp: 2.0, seed: 19, levels: 1 },
  );
  const lowerTalus = rough(
    smooth([[86, 394], [156, 404], [234, 408], [312, 404], [352, 396], [336, 416], [232, 422], [118, 416]], 16),
    { amp: 2.2, seed: 23, levels: 1 },
  );
  // Natural scattered scree boulders grounding the rocky flanks into the plain
  const boulderA = rough(ring(96, 404, 11, 5.5, 7), { amp: 1.4, seed: 31, levels: 1 });
  const boulderB = rough(ring(342, 406, 12, 6.0, 7), { amp: 1.5, seed: 37, levels: 1 });
  const boulderC = rough(ring(126, 414, 9, 4.5, 6), { amp: 1.2, seed: 41, levels: 1 });

  parts.push(
    shape(lowerTalus, "foundation", null, "cross"),
    shape(midSlope, "foundation", null, "diagonal"),
    shape(upperBench, "masonry", null, "horizontal"),
    shape(boulderA, "foundation", null, null),
    shape(boulderB, "foundation", null, null),
    shape(boulderC, "masonry", null, null),
    // Natural rocky ramp shoulder descending southeast from the gantry stair to the plain
    shape([[286, 358], [310, 366], [344, 398], [328, 404], [294, 376]], "masonry", null, null),
  );

  // Splayed hydraulic landing struts anchored solidly onto the flat upper rock bench
  const struts = [
    [[cx - 32, baseY - 22], [cx - 50, baseY - 2], [cx - 42, baseY - 2], [cx - 26, baseY - 20]],
    [[cx + 32, baseY - 22], [cx + 50, baseY - 2], [cx + 42, baseY - 2], [cx + 26, baseY - 20]],
    [[cx - 14, baseY - 20], [cx - 18, baseY - 1], [cx - 12, baseY - 1], [cx - 9, baseY - 20]],
    [[cx + 14, baseY - 20], [cx + 18, baseY - 1], [cx + 12, baseY - 1], [cx + 9, baseY - 20]],
  ];
  for (const st of struts) parts.push(shape(st, "metal", PAL.ironMid, null));
  parts.push(
    shape(box(cx - 55, baseY - 4, 16, 4), "metal", PAL.ironDk, null),
    shape(box(cx + 39, baseY - 4, 16, 4), "metal", PAL.ironDk, null),
    shape(box(cx - 21, baseY - 3, 12, 3.5), "metal", PAL.ironDk, null),
    shape(box(cx + 9, baseY - 3, 12, 3.5), "metal", PAL.ironDk, null),
  );

  // Pressurized landing module hull in vertical architectural cutaway (y = 252..340)
  const hullOuter = [
    [cx - 35, baseY - 18], [cx - 39, baseY - 42], [cx - 33, baseY - 74],
    [cx - 17, baseY - 100], [cx, baseY - 106], [cx + 17, baseY - 100],
    [cx + 33, baseY - 74], [cx + 39, baseY - 42], [cx + 35, baseY - 18],
  ];
  const hullCut = [
    [cx - 27, baseY - 23], [cx - 30, baseY - 44], [cx - 25, baseY - 70],
    [cx - 12, baseY - 92], [cx, baseY - 98], [cx + 12, baseY - 92],
    [cx + 25, baseY - 70], [cx + 30, baseY - 44], [cx + 27, baseY - 23],
  ];
  parts.push(
    shape(hullOuter, "metal", PAL.ironLit, "cross"),
    shape(hullCut, "cutaway", null, null),
    // Three internal structural decks: bridge/comms, laboratories/DNA bank, printer/cargo bay
    line([[cx - 26, baseY - 46], [cx + 26, baseY - 46]], 1.4, "deck"),
    line([[cx - 21, baseY - 70], [cx + 21, baseY - 70]], 1.4, "deck"),
    line([[cx, baseY - 92], [cx, baseY - 24]], 0.9, "shaft"),
    // Laboratory & database cabinets drafted in section
    shape(box(cx - 22, baseY - 64, 15, 16), "metal", PAL.ironMid, null),
    shape(box(cx + 7, baseY - 64, 15, 16), "glass", PAL.glassTint, null),
    shape(box(cx - 23, baseY - 40, 17, 15), "masonry", null, "horizontal"),
    shape(box(cx + 6, baseY - 40, 17, 15), "metal", PAL.ironLit, null),
    shape(opening(cx - 9, baseY - 88, 18, 14, "round"), "glass", PAL.glassTint, null),
    // External access gantry stair descending right side to the rocky bench
    line([[cx + 35, baseY - 36], [cx + 68, baseY - 2]], 1.0, "stair"),
  );

  // Subtle survey track descending from the rocky ramp toward the camp
  parts.push(
    line(smooth([[cx + 114, baseY + 46], [358, 444], [386, 502]], 18), 0.9, "guide"),
  );

  return group(parts);
}

// Layer 3: Varied organic multi-crown Northern Woods, Ian's clearing glade, and
// Southwestern tree line (ZERO copy-pasted pine stamps!).
function drawWoodlandsAndClearing() {
  const parts = [];

  // Northern woods belt on the left flank (x = 24..250, parting cleanly around [124, 448] for title!)
  const northClusters = [
    [48, 516, 66, 50, 3, 41, 0],
    [224, 496, 56, 46, 2, 53, 1],
    [68, 566, 86, 60, 4, 67, 1],
    [156, 558, 82, 58, 3, 79, 2],
    [228, 568, 58, 48, 2, 89, 0],
    [54, 638, 78, 64, 3, 101, 2],
    [136, 634, 88, 62, 4, 113, 0],
    [66, 714, 86, 66, 4, 127, 1],
    [150, 708, 76, 58, 3, 139, 2],
  ];
  for (const [x, y, w, h, crowns, seed, tone] of northClusters) {
    parts.push(woodlandCluster(x, y, { w, h, crowns, seed, tone }));
  }

  // Ian's clearing — sheltered woodland glade in oblique plan-section (x = 166, y = 800)
  // Uses style-native cutaway fill (tint: null) so glade & text read crisply in all 3 stocks!
  const cx = 166, cy = 800;
  const gladeOuter = rough(ring(cx, cy, 98, 38, 20), { amp: 3.4, seed: 73, levels: 1 });
  const gladeInner = ring(cx, cy, 64, 23, 20);
  const stoneRing = times(14, (i) => {
    const a = (i / 14) * Math.PI * 2;
    const sx = cx + Math.cos(a) * 53;
    const sy = cy + Math.sin(a) * 18;
    return ring(sx, sy, 4.2, 2.9, 6);
  });
  parts.push(
    shape(gladeOuter, "cutaway", null, null),
    line([...gladeInner, gladeInner[0]], 0.85, "guide"),
    facet(joined(stoneRing), PAL.stoneShd, false),
    ...stoneRing.map((r) => line([...r, r[0]], 0.55, "wall")),
    // Flat central altar stone & stone-lined ash pit (strictly architectural, zero figures)
    shape(
      [[cx - 18, cy + 5], [cx - 21, cy - 5], [cx - 12, cy - 11], [cx + 14, cy - 11], [cx + 22, cy - 4], [cx + 18, cy + 6]],
      "masonry",
      null,
      "horizontal",
    ),
    shape(ring(cx, cy - 5, 6.2, 3.2, 10), "metal", PAL.ironMid, null),
    // Varied organic woodland clumps hugging the western rim of Ian's clearing
    woodlandCluster(52, 796, { w: 66, h: 60, crowns: 3, seed: 191, tone: 0 }),
    woodlandCluster(56, 858, { w: 62, h: 54, crowns: 2, seed: 203, tone: 1 }),
  );

  // Southwestern tree line framing the lower-right perimeter (x = 1218..1376, y = 640..816,
  // leaving clean open plain below for "The southwestern tree line" at [1268, 862]!)
  const swClusters = [
    [1284, 706, 76, 58, 3, 211, 1],
    [1348, 694, 72, 62, 3, 223, 0],
    [1246, 760, 76, 60, 3, 233, 2],
    [1326, 758, 88, 68, 4, 241, 1],
    [1248, 816, 74, 56, 3, 251, 0],
    [1330, 820, 86, 64, 4, 263, 2],
  ];
  for (const [x, y, w, h, crowns, seed, tone] of swClusters) {
    parts.push(woodlandCluster(x, y, { w, h, crowns, seed, tone }));
  }

  return group(parts);
}

module.exports = {
  PAL,
  drawTitlePlaque,
  drawLandscapeAndPlinth,
  drawLandingModule,
  drawWoodlandsAndClearing,
};
