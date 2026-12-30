// Architectural & naval cross-section geometry for war-worlds-thunder-child.
// Unified standard-3 archival museum-print cutaway (solar-whorl pattern):
//   - horizon: 960, strictly reference-only at rest (sOf = 0, tOf = 0, zero cast.js figures)
//   - Style-native tint: null on ALL text-bearing terrain, hills, water & subsoil strata
//     so Folio stays warm parchment, Blueprint renders authentic deep Prussian navy with
//     100% crisp white labels, and monochrome Ink prints clean copperplate hatches.
//   - Commanding diptych proportions framed by a clean straight museum-engraved architectural
//     bay gutter (x=579..599, joining top bay header rules cleanly down to the bottom border;
//     zero sawtooth zigzags, zero floating mid-air terminations).
//   - Broad, gently sloping St. George's Hill crowned by a single continuous grounded woodland
//     ridge silhouette seated strictly inside the hill contour (zero lollipop trees, zero
//     overhanging flat-bottomed shrubs, zero protruding stick trunks).
//   - Readable 1880s Royal Navy longitudinal framing inside HMS Thunder Child's hull cutaway.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const {
  shape,
  line,
  group,
  box,
  ring,
  arc,
  smooth,
  rough,
  times,
  dice,
  opening,
} = K;
const { pen, facet, joined, strokes, diamond } = P;

// Restrained archival museum pigment accents strictly for small non-text-bearing architectural
// craft details (brick church, cottages, grounded woodland canopies, steel armor & brass ram).
const PAL = {
  brickLit: "#c98566",
  brickMid: "#ad674a",
  brickDk: "#7f442e",
  ironLit: "#9aa8b2",
  ironMid: "#7d8d99",
  ironDk: "#566470",
  brass: "#c89e48",
  ochreWarm: "#d2aa5c",
  leafLt: "#9db086",
  leafMd: "#7c9469",
  leafDk: "#59704c",
  barkDk: "#5b4836",
  barkMd: "#7f684e",
};

const WATER_Y = 612;
const GUTTER_L = 579;
const GUTTER_R = 599;
const HEADER_Y = 174;

// Distinct left-theater (shallow River Thames gravel bed) and right-theater (deep Essex North Sea basin)
const THAMES_BED = [
  [14, 710], [116, 728], [234, 734], [364, 728], [486, 730], [GUTTER_L + 3, 738],
];
const SEA_BED = [
  [GUTTER_R - 3, 764], [692, 804], [818, 834], [990, 842], [1190, 838], [1386, 828],
];

// Centered Archival Museum Title Cartouche Frame & Straight Diptych Architectural Bay Gutter
function drawTitlePlaqueAndBayFrame() {
  const x = 456, y = 26, w = 488, h = 96, c = 10;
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
  ].map(([px, py]) => diamond(px, py, 2.5, 2.5));

  // Straight museum-engraved diptych bay gutter running seamlessly from HEADER_Y (174) to bottom neatline (946)
  const gutterBox = box(GUTTER_L, HEADER_Y, GUTTER_R - GUTTER_L, 946 - HEADER_Y);

  return group(
    // Clean diptych architectural gutter masking inner water/strata terminations cleanly (zero sawtooth!)
    shape(gutterBox, "cutaway", null, null),
    // Outer & inner double-ruled vertical architectural bay framing joining cleanly into header underlines
    pen([[14, HEADER_Y], [GUTTER_L, HEADER_Y], [GUTTER_L, 946]], 1.35, { press: [1, 1], curved: false }),
    pen([[1386, HEADER_Y], [GUTTER_R, HEADER_Y], [GUTTER_R, 946]], 1.35, { press: [1, 1], curved: false }),
    pen([[GUTTER_L + 4, HEADER_Y + 4], [GUTTER_L + 4, 942]], 0.7, { press: [0.9, 0.9], curved: false }),
    pen([[GUTTER_R - 4, HEADER_Y + 4], [GUTTER_R - 4, 942]], 0.7, { press: [0.9, 0.9], curved: false }),
    facet(joined([diamond(GUTTER_L + 10, HEADER_Y + 10, 2.3, 2.3), diamond(GUTTER_L + 10, 936, 2.3, 2.3)]), PAL.brass, false),
    // Title Cartouche Frame
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.45, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.85, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brass, false),
    pen([[x + 48, y + 44], [x + w - 48, y + 44]], 0.9, { press: [0.9, 0.9], curved: false }),
  );
}

// Organic grounded riverbank woodland massing (seated seamlessly into bank curve, zero flat overhanging corners!)
function riverbankGrove(x, y, w, h, seed) {
  const back = rough(
    smooth([
      [x - w * 0.48, y + 8], [x - w * 0.46, y - h * 0.44], [x - w * 0.22, y - h * 0.88],
      [x + w * 0.08, y - h * 0.96], [x + w * 0.36, y - h * 0.72], [x + w * 0.48, y - h * 0.32], [x + w * 0.48, y + 8],
    ], 10),
    { amp: 2.8, seed, levels: 1, closed: false },
  );
  const front = rough(
    smooth([
      [x - w * 0.34, y + 8], [x - w * 0.28, y - h * 0.46], [x + w * 0.04, y - h * 0.68],
      [x + w * 0.32, y - h * 0.42], [x + w * 0.36, y + 8],
    ], 10),
    { amp: 2.3, seed: seed + 5, levels: 1, closed: false },
  );
  const lit = rough(ring(x - w * 0.06, y - h * 0.52, w * 0.22, h * 0.2, 9), { amp: 2.0, seed: seed + 9, levels: 1 });
  return group(
    facet([...back, [x + w * 0.48, y + 8], [x - w * 0.48, y + 8]], PAL.leafDk, false),
    pen(back.slice(0, -1), 0.95, { press: [0.95, 0.95] }),
    facet([...front, [x + w * 0.36, y + 8], [x - w * 0.34, y + 8]], PAL.leafMd, false),
    pen(front.slice(0, -1), 0.85, { press: [0.9, 0.9] }),
    facet(lit, PAL.leafLt, false),
    pen([...lit, lit[0]], 0.75, { press: [0.85, 0.85], curved: false }),
  );
}

// Severed Water Columns & Compact Grounded Seabed Strata cleanly separated by the straight bay gutter (x=579..599)
// ALL water & geological strata use style-native tint: null so Blueprint stays deep Prussian navy
// with 100% crisp white labels!
function drawSeveredWatersAndStrata() {
  const parts = [];
  const wy = WATER_Y;

  // --- LEFT BAY (x=14..582): Shallow River Thames & Thames Gravel / London Clay ---
  const thamesSurf = times(22, (i) => {
    const x = 14 + (i / 21) * (GUTTER_L + 3 - 14);
    return [x, wy + Math.sin(i * 1.2) * 0.7];
  });
  const thamesBed = smooth(THAMES_BED, 18);
  const thamesClay = smooth(THAMES_BED.map(([x, y]) => [x, y + 84]), 18);

  parts.push(
    shape([...thamesSurf, ...thamesBed.slice().reverse()], "water", null, "wave"),
    pen(thamesSurf, 1.45, { press: [1, 1] }),
    shape([...thamesBed, [GUTTER_L + 3, 946], [14, 946]], "masonry", null, "diagonal"),
    shape([...thamesClay, [GUTTER_L + 3, 946], [14, 946]], "foundation", null, "cross"),
    pen(thamesBed, 1.45, { press: [1, 1] }),
    pen(thamesClay, 1.0, { press: [0.9, 0.9] }),
  );

  // Individual engraved Thames gravel pebbles (no joined() jump strokes!)
  const rnd = dice(42);
  parts.push(
    ...times(14, () => {
      const px = rnd(44, 540);
      const py = 744 + rnd(10, 48);
      return shape(ring(px, py, rnd(2.4, 5.2), rnd(1.3, 2.5), 6), "foundation", null, null);
    }),
  );

  // --- RIGHT BAY (x=596..1386): Deep Blackwater Estuary & Open North Sea ---
  const seaSurf = times(28, (i) => {
    const x = (GUTTER_R - 3) + (i / 27) * (1386 - (GUTTER_R - 3));
    return [x, wy + Math.sin(i * 1.45) * 1.7];
  });
  const seaBed = smooth(SEA_BED, 18);
  const seaChalk = smooth(SEA_BED.map(([x, y]) => [x, Math.min(912, y + 58)]), 18);
  const deepChannelTop = smooth([[GUTTER_R - 3, 728], [730, 724], [960, 720], [1220, 720], [1386, 718]], 18);

  parts.push(
    shape([...seaSurf, ...seaBed.slice().reverse()], "water", null, "wave"),
    shape([...deepChannelTop, ...seaBed.slice().reverse()], "water", null, null),
    pen(seaSurf, 1.45, { press: [1, 1] }),
    shape([...seaBed, [1386, 946], [GUTTER_R - 3, 946]], "masonry", null, "horizontal"),
    shape([...seaChalk, [1386, 946], [GUTTER_R - 3, 946]], "foundation", null, "cross"),
    pen(seaBed, 1.45, { press: [1, 1] }),
    pen(seaChalk, 1.0, { press: [0.9, 0.9] }),
  );

  return group(parts);
}

// Left Bay (x=14..579): Broad Gently Sloping St. George's Hill with Continuous Grounded Woodland Canopy,
// Weybridge Bank, Shepperton Village, Stately c. 1710 St. Nicholas Church Tower, and Shepperton Lock
function drawThamesAndSheppertonElevation() {
  const parts = [];
  const wy = WATER_Y;

  // 1. ST. GEORGE'S HILL — Broad, Gently Sloping Wooded Surrey Hillside (NOT a narrow bullet!)
  // Eastern slope stays cleanly left of x=284 at y=434 so "SHEPPERTON" floats in wide open sky!
  const ridgeTop = smooth(
    [
      [14, wy - 178], [46, wy - 224], [94, wy - 258], [146, wy - 270],
      [196, wy - 252], [238, wy - 210], [272, wy - 144], [298, wy - 68], [316, wy],
    ],
    14,
  );
  const ridgeTerrace = smooth(
    [[14, wy - 122], [78, wy - 150], [156, wy - 152], [224, wy - 122], [278, wy - 66], [308, wy]],
    14,
  );

  // ONE continuous grounded organic Surrey woodland ridge silhouette hugging & seating strictly INSIDE
  // St. George's Hill's crest curve (zero overhanging flat corners, zero protruding stick trunks!)
  const canopyOuterTop = rough(
    smooth([
      [28, wy - 196], [42, wy - 232], [68, wy - 256], [92, wy - 274], [116, wy - 294],
      [142, wy - 306], [168, wy - 302], [192, wy - 284], [214, wy - 266], [236, wy - 236], [248, wy - 202],
    ], 10),
    { amp: 3.4, seed: 61, levels: 1, closed: false },
  );
  const canopyBase = smooth([
    [248, wy - 202], [214, wy - 222], [168, wy - 246], [118, wy - 248], [68, wy - 226], [28, wy - 196],
  ], 12);
  const canopyMidTop = rough(
    smooth([
      [54, wy - 218], [82, wy - 252], [116, wy - 276], [150, wy - 284], [184, wy - 268], [218, wy - 234], [230, wy - 214],
    ], 10),
    { amp: 2.8, seed: 67, levels: 1, closed: false },
  );
  const canopyMidBase = smooth([[230, wy - 214], [182, wy - 236], [126, wy - 242], [74, wy - 224], [54, wy - 218]], 12);
  const canopyLit = rough(
    smooth([
      [96, wy - 250], [118, wy - 272], [148, wy - 276], [176, wy - 264], [194, wy - 248], [158, wy - 246], [120, wy - 248],
    ], 10, true),
    { amp: 2.2, seed: 73, levels: 1 },
  );

  parts.push(
    shape([...ridgeTop, [316, wy], [14, wy]], "foundation", null, "horizontal"),
    shape([...ridgeTerrace, [308, wy], [14, wy]], "masonry", null, "diagonal"),
    pen(ridgeTop, 1.35, { press: [1, 1] }),
    pen(ridgeTerrace, 0.95, { press: [0.9, 0.9] }),
    // Continuous grounded woodland ridge seated seamlessly along the crest of St. George's Hill
    facet([...canopyOuterTop, ...canopyBase.slice(1)], PAL.leafDk, false),
    pen(canopyOuterTop, 1.05, { press: [1, 1] }),
    facet([...canopyMidTop, ...canopyMidBase.slice(1)], PAL.leafMd, false),
    pen(canopyMidTop, 0.85, { press: [0.9, 0.9] }),
    facet(canopyLit, PAL.leafLt, false),
    pen([...canopyLit, canopyLit[0]], 0.75, { press: [0.85, 0.85], curved: false }),
  );

  // 2. WEYBRIDGE BANK & RIVERSIDE TERRACES
  const weyBank = smooth([[14, wy], [62, wy - 28], [144, wy - 36], [224, wy - 26], [264, wy]], 12);
  parts.push(
    // Grounded riverbank woodland grove tucked seamlessly behind bank edge
    riverbankGrove(196, wy - 24, 68, 46, 81),
    shape([...weyBank, [264, wy], [14, wy]], "masonry", null, "diagonal"),
    shape(box(38, wy - 70, 36, 40), "masonry", null, "brick"),
    shape([[34, wy - 70], [56, wy - 88], [78, wy - 70]], "roof", PAL.brickDk, null),
    shape(box(64, wy - 94, 7, 18), "masonry", PAL.brickDk, null),
    shape(box(78, wy - 80, 44, 48), "masonry", null, "brick"),
    shape([[74, wy - 80], [100, wy - 102], [126, wy - 80]], "roof", PAL.brickMid, null),
    shape(box(126, wy - 64, 34, 34), "masonry", null, null),
    shape([[123, wy - 64], [143, wy - 78], [163, wy - 64]], "roof", PAL.brickDk, null),
    ...[
      box(46, wy - 62, 7, 9), box(60, wy - 62, 7, 9),
      box(86, wy - 70, 8, 10), box(104, wy - 70, 8, 10),
      box(86, wy - 52, 8, 10), box(104, wy - 52, 8, 10),
      box(134, wy - 56, 6, 8), box(146, wy - 56, 6, 8),
    ].map((w) => shape(w, "glass", null, null)),
  );

  // 3. SHEPPERTON VILLAGE BANK & EMBANKMENT (x=218..579)
  const shepBank = smooth([[218, wy], [272, wy - 36], [364, wy - 44], [468, wy - 50], [540, wy - 40], [GUTTER_L + 3, wy]], 14);
  parts.push(
    riverbankGrove(548, wy - 28, 48, 42, 89),
    shape([...shepBank, [GUTTER_L + 3, wy], [218, wy]], "foundation", null, "horizontal"),
    shape(box(230, wy - 82, 38, 44), "masonry", null, "brick"),
    shape([[226, wy - 82], [249, wy - 100], [272, wy - 82]], "roof", PAL.brickMid, null),
    shape(box(272, wy - 94, 46, 54), "masonry", PAL.brickLit, "brick"),
    shape([[268, wy - 94], [295, wy - 116], [322, wy - 94]], "roof", PAL.brickDk, null),
    shape(box(282, wy - 122, 8, 22), "masonry", PAL.brickDk, null),
    shape(box(322, wy - 76, 34, 38), "masonry", null, null),
    shape([[319, wy - 76], [339, wy - 92], [359, wy - 76]], "roof", PAL.brickMid, null),
    ...[
      box(238, wy - 74, 7, 9), box(254, wy - 74, 7, 9),
      box(280, wy - 84, 8, 10), box(298, wy - 84, 8, 10),
      box(280, wy - 66, 8, 10), box(298, wy - 66, 8, 10),
      box(330, wy - 68, 6, 8), box(342, wy - 68, 6, 8),
    ].map((w) => shape(w, "glass", null, null)),
  );

  // 4. SHEPPERTON CHURCH (St. Nicholas, c. 1710 brick square tower & nave — commanding ~240u landmark!)
  const cx = 478, cy = wy - 48;
  parts.push(
    shape(box(cx + 26, cy - 58, 54, 58), "masonry", PAL.brickLit, "brick"),
    shape([[cx + 24, cy - 58], [cx + 53, cy - 82], [cx + 82, cy - 58]], "roof", PAL.ironDk, null),
    shape(opening(cx + 34, cy - 42, 10, 22, "round"), "glass", null, null),
    shape(opening(cx + 49, cy - 42, 10, 22, "round"), "glass", null, null),
    shape(opening(cx + 64, cy - 42, 10, 22, "round"), "glass", null, null),
    shape(box(cx - 28, cy - 166, 56, 166), "masonry", PAL.brickMid, "brick"),
    shape(box(cx - 31, cy - 172, 62, 7), "masonry", null, null),
    shape(box(cx - 29, cy - 114, 58, 5), "masonry", null, null),
    shape(box(cx - 29, cy - 60, 58, 5), "masonry", null, null),
    K.battlement(cx - 30, cy - 172, 60, { h: 8, n: 5, tint: null, kind: "masonry" }),
    shape(box(cx - 9, cy - 198, 18, 24), "masonry", null, null),
    shape([[cx - 12, cy - 198], [cx, cy - 220], [cx + 12, cy - 198]], "roof", PAL.ironMid, null),
    pen([[cx, cy - 220], [cx, cy - 238]], 1.35, { press: [1, 1] }),
    shape(opening(cx - 16, cy - 154, 12, 26, "round"), "interior", null, null),
    shape(opening(cx + 4, cy - 154, 12, 26, "round"), "interior", null, null),
    shape(opening(cx - 8, cy - 102, 16, 24, "round"), "glass", null, null),
    shape(opening(cx - 11, cy - 36, 22, 36, "round"), "roof", PAL.barkDk, null),
  );

  // 5. SHEPPERTON LOCK — Masonry Lock Wall, Timber Weir Gates & Gravel Spit
  parts.push(
    shape(smooth([[272, wy + 7], [312, wy - 6], [364, wy - 5], [404, wy + 5], [358, wy + 14], [298, wy + 15]], 10, true), "foundation", null, "horizontal"),
    shape(box(332, wy - 28, 76, 34), "masonry", null, "brick"),
    shape(box(340, wy - 36, 14, 42), "masonry", null, null),
    shape(box(386, wy - 36, 14, 42), "masonry", null, null),
    shape(box(354, wy - 24, 32, 26), "roof", PAL.barkMd, null),
    pen([[326, wy - 28], [414, wy - 28]], 1.5, { press: [1, 1], curved: false }),
    strokes([[[362, wy - 24], [362, wy + 2]], [[370, wy - 24], [370, wy + 2]], [[378, wy - 24], [378, wy + 2]]], 1.0, null),
    line([[332, wy - 38], [408, wy - 38]], 1.2, "rail"),
  );

  return group(parts);
}

// Right Bay (x=599..1376): Low Essex Mudflats & Foulness Spit,
// Commanding Naval Longitudinal Cutaway of HMS Thunder Child (240 ft), and Thames Paddle Steamer
function drawEssexCoastAndVessels() {
  const parts = [];
  const wy = WATER_Y;

  // 1. FOULNESS & ESSEX LOW MUDFLATS COASTLINE (style-native tint: null!)
  const coastPts = smooth(
    [[GUTTER_R - 3, wy], [634, wy - 26], [674, wy - 38], [722, wy - 32], [770, wy - 18], [812, wy - 4], [832, wy]],
    14,
  );
  const farSpit = smooth(
    [[GUTTER_R - 3, wy - 18], [656, wy - 54], [708, wy - 58], [758, wy - 40], [790, wy - 14]],
    14,
  );
  parts.push(
    shape([...farSpit, [790, wy], [GUTTER_R - 3, wy]], "foundation", null, "horizontal"),
    shape([...coastPts, [832, wy], [GUTTER_R - 3, wy]], "masonry", null, "diagonal"),
    pen(coastPts, 1.25, { press: [1, 1] }),
    shape(box(640, wy - 50, 26, 20), "masonry", null, null),
    shape([[637, wy - 50], [653, wy - 62], [669, wy - 50]], "roof", PAL.brickDk, null),
    pen([[730, wy - 26], [730, wy - 76]], 1.4, { press: [1, 1] }),
    pen([[723, wy - 26], [730, wy - 60], [737, wy - 26]], 1.0, { press: [1, 1] }),
    shape(diamond(730, wy - 80, 6.5, 6.5), "metal", PAL.brass, null),
  );

  // 2. HMS THUNDER CHILD — Enlarged Commanding Naval Architect's Profile & Readable Hull Cutaway (bx=708..1138)
  const bx = 708, sx = 1138;

  const hullOuter = smooth([
    [bx, wy + 34],
    [bx + 38, wy + 16],
    [bx + 62, wy - 12],
    [bx + 130, wy - 22],
    [bx + 320, wy - 22],
    [sx - 44, wy - 16],
    [sx - 8, wy - 4],
    [sx - 14, wy + 32],
    [sx - 38, wy + 68],
    [sx - 88, wy + 86],
    [bx + 118, wy + 86],
    [bx + 50, wy + 70],
    [bx + 22, wy + 52],
  ], 10, true);

  const upperHull = [
    [bx + 48, wy + 4], [bx + 64, wy - 12], [bx + 132, wy - 22],
    [bx + 322, wy - 22], [sx - 42, wy - 16], [sx - 8, wy - 4], [sx - 12, wy + 4],
  ];

  const cutHull = [
    [bx + 92, wy + 34], [bx + 342, wy + 34], [bx + 334, wy + 76], [bx + 104, wy + 76],
  ];

  parts.push(
    shape(hullOuter, "metal", PAL.ironMid, "horizontal"),
    shape(upperHull, "metal", PAL.ironLit, null),
    shape([[bx, wy + 34], [bx + 48, wy + 16], [bx + 54, wy + 52], [bx + 22, wy + 52]], "metal", PAL.brass, "diagonal"),
    shape([[sx - 38, wy + 30], [sx - 14, wy + 30], [sx - 12, wy + 68], [sx - 38, wy + 66]], "metal", PAL.ironDk, null),
    shape(ring(sx - 50, wy + 52, 10, 10, 10), "metal", PAL.brass, null),
    // Cutaway engineering interior (ram bracing, twin boilers with funnel uptakes, engine & prop shaft)
    shape(cutHull, "cutaway", null, null),
    line([[bx + 168, wy + 34], [bx + 168, wy + 76]], 1.4, "wall"),
    line([[bx + 278, wy + 34], [bx + 278, wy + 76]], 1.4, "wall"),
    line([[bx + 100, wy + 68], [bx + 336, wy + 68]], 1.15, "deck"),
    pen([[bx + 102, wy + 36], [bx + 164, wy + 66]], 1.1, { press: [1, 1], curved: false }),
    pen([[bx + 102, wy + 66], [bx + 164, wy + 36]], 1.1, { press: [1, 1], curved: false }),
    shape(box(bx + 114, wy + 46, 40, 11), "metal", PAL.brass, null),
    shape(ring(bx + 200, wy + 54, 13, 13, 14), "metal", PAL.ironLit, null),
    shape(ring(bx + 200, wy + 54, 5.5, 5.5, 10), "interior", null, null),
    shape(ring(bx + 244, wy + 54, 13, 13, 14), "metal", PAL.ironLit, null),
    shape(ring(bx + 244, wy + 54, 5.5, 5.5, 10), "interior", null, null),
    shape(box(bx + 195, wy + 34, 10, 8), "metal", PAL.ironDk, null),
    shape(box(bx + 239, wy + 34, 10, 8), "metal", PAL.ironDk, null),
    shape(box(bx + 288, wy + 42, 34, 24), "metal", PAL.ironMid, "horizontal"),
    shape(ring(bx + 305, wy + 54, 7.5, 7.5, 10), "metal", PAL.brass, null),
    pen([[bx + 322, wy + 52], [sx - 58, wy + 52]], 2.2, { press: [1, 1], curved: false }),
    // Armored casemate & upperworks
    shape(box(bx + 128, wy - 60, 210, 38), "metal", PAL.ironLit, null),
    shape(box(bx + 140, wy - 76, 178, 16), "masonry", null, null),
    shape(box(bx + 144, wy - 116, 32, 40), "metal", PAL.ironDk, null),
    shape(box(bx + 140, wy - 124, 40, 8), "metal", PAL.ironLit, null),
    shape(box(bx + 149, wy - 108, 22, 6), "glass", null, null),
    shape(box(bx + 284, wy - 102, 34, 26), "metal", PAL.ironMid, null),
    // Twin tall raked funnels rising cleanly above the twin boilers
    shape([[bx + 192, wy - 76], [bx + 200, wy - 196], [bx + 222, wy - 196], [bx + 214, wy - 76]], "metal", PAL.ironDk, null),
    shape([[bx + 238, wy - 76], [bx + 246, wy - 196], [bx + 268, wy - 196], [bx + 260, wy - 76]], "metal", PAL.ironDk, null),
    shape([[bx + 199, wy - 182], [bx + 221, wy - 182], [bx + 222, wy - 196], [bx + 200, wy - 196]], "metal", PAL.brass, null),
    shape([[bx + 245, wy - 182], [bx + 267, wy - 182], [bx + 268, wy - 196], [bx + 246, wy - 196]], "metal", PAL.brass, null),
    // Forward & aft armored barbette turrets with naval rifle barrels
    shape(box(bx + 100, wy - 48, 24, 22), "metal", PAL.ironDk, null),
    pen([[bx + 100, wy - 39], [bx + 66, wy - 44]], 2.8, { press: [1, 0.85], curved: false }),
    shape(box(bx + 342, wy - 46, 22, 20), "metal", PAL.ironDk, null),
    pen([[bx + 364, wy - 38], [bx + 394, wy - 42]], 2.6, { press: [1, 0.85], curved: false }),
    // Soaring twin fighting masts with fighting tops, signal yardarms & crisp Ink standing rigging
    pen([[bx + 168, wy - 116], [bx + 178, wy - 270]], 2.1, { press: [1, 0.75], curved: false }),
    pen([[bx + 308, wy - 102], [bx + 318, wy - 254]], 1.9, { press: [1, 0.75], curved: false }),
    shape(box(bx + 165, wy - 212, 20, 6), "metal", PAL.ironMid, null),
    shape(box(bx + 306, wy - 202, 18, 6), "metal", PAL.ironMid, null),
    pen([[bx + 154, wy - 230], [bx + 198, wy - 230]], 1.4, { press: [1, 1], curved: false }),
    pen([[bx + 296, wy - 218], [bx + 340, wy - 218]], 1.35, { press: [1, 1], curved: false }),
    shape([[bx + 178, wy - 270], [bx + 200, wy - 265], [bx + 178, wy - 260]], "roof", PAL.brickMid, null),
    line([[bx + 76, wy - 18], [bx + 178, wy - 264]], 1.2, "cable"),
    line([[bx + 178, wy - 264], [bx + 318, wy - 248]], 1.2, "cable"),
    line([[bx + 318, wy - 248], [sx - 20, wy - 12]], 1.2, "cable"),
    ...times(7, (i) => shape(ring(bx + 144 + i * 28, wy - 42, 2.8, 2.8, 8), "glass", null, null)),
  );

  // 3. THE PADDLE STEAMER — Scaled-Up Engraved Thames Coastal Steamer Profile at Anchorage (x=1162..1374)
  const px = 1162, pw = 212;
  const steamerHull = [
    [px, wy - 16],
    [px + 20, wy - 16],
    [px + pw - 18, wy - 14],
    [px + pw, wy - 12],
    [px + pw - 8, wy + 14],
    [px + pw - 24, wy + 22],
    [px + 26, wy + 22],
    [px + 10, wy + 12],
  ];
  const paddleCx = px + 108, paddleCy = wy - 4;
  parts.push(
    shape(steamerHull, "roof", PAL.barkDk, null),
    shape([[px + 10, wy + 2], [px + pw - 6, wy + 2], [px + pw - 10, wy + 16], [px + 22, wy + 16]], "roof", PAL.brickDk, null),
    shape(box(px + 34, wy - 44, 142, 28), "cutaway", null, null),
    ...times(8, (i) => shape(box(px + 41 + i * 16.5, wy - 37, 10, 10), "glass", null, null)),
    line([[px + 26, wy - 48], [px + 182, wy - 48]], 1.25, "rail"),
    shape(box(px + 88, wy - 66, 40, 18), "masonry", null, null),
    shape([[px + 101, wy - 66], [px + 106, wy - 164], [px + 122, wy - 164], [px + 117, wy - 66]], "masonry", PAL.ochreWarm, null),
    shape([[px + 105, wy - 144], [px + 121, wy - 144], [px + 122, wy - 164], [px + 106, wy - 164]], "metal", PAL.ironDk, null),
    shape(arc(paddleCx, paddleCy, 26, 26, 180, 360, 14).concat([[paddleCx + 26, paddleCy], [paddleCx - 26, paddleCy]]), "masonry", null, null),
    shape(ring(paddleCx, paddleCy, 19, 19, 14), "metal", PAL.ironMid, null),
    strokes(
      times(8, (i) => {
        const a = (i * Math.PI) / 4;
        return [[paddleCx, paddleCy], [paddleCx + Math.cos(a) * 19, paddleCy + Math.sin(a) * 19]];
      }),
      1.0,
      null,
    ),
    pen([[px, wy - 15], [px - 24, wy - 24]], 1.4, { press: [1, 0.75], curved: false }),
    pen([[px + 54, wy - 44], [px + 60, wy - 178]], 1.5, { press: [1, 0.75], curved: false }),
    pen([[px + 158, wy - 44], [px + 164, wy - 168]], 1.4, { press: [1, 0.75], curved: false }),
    line([[px - 22, wy - 23], [px + 60, wy - 172]], 1.2, "cable"),
    line([[px + 60, wy - 172], [px + 164, wy - 162]], 1.2, "cable"),
    line([[px + 164, wy - 162], [px + pw - 6, wy - 14]], 1.2, "cable"),
  );

  return group(parts);
}

function buildThunderChildScene() {
  return group(
    drawSeveredWatersAndStrata(),
    drawThamesAndSheppertonElevation(),
    drawEssexCoastAndVessels(),
    drawTitlePlaqueAndBayFrame(),
  );
}

module.exports = {
  PAL,
  WATER_Y,
  drawTitlePlaqueAndBayFrame,
  buildThunderChildScene,
};
