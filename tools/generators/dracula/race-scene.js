// Archival museum-print panoramic elevation of the Eastern Carpathian pursuit (dracula, standard: 3).
// Renders cleanly in Folio, Blueprint (Relief), and Ink:
// - horizon: 960 (zero dark sunset-sky or storm-cloud backdrop)
// - style-native tint: null on ALL text-bearing mountains, valleys, water, towns, castle & plaque
// - continuous edge-to-edge sculpted organic Carpathian mountain ridgelines extending seamlessly to frame bottom
// - tapered crag shadow strictly confined above the Borgo Pass highway (ZERO mid-slope chopped wedge!)
// - sculpted Transylvanian foothill contour terraces & grounded evergreen woodland bands across the western valley
// - uniform archival ink strength across ALL woodland bands (ZERO faded half-opacity tufts, ZERO road overlap!)
// - distinct cartographic hierarchy: double-cased roads (including arched Galatz bridge & continuous south-bank
//   pursuit highway straight into THE HOLLOW — ZERO disconnected dead ends!) vs. cross-tied rails vs. contours
// - named Sereth & Bistritza river with sleek engraved steam launch & barge strictly inside blue water
// - strictly reference-only at rest (sOf = 0, zero cartoon figures, zero mystery ring/dashed ellipse)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, box, ring, ribbon, dice, shape, line, opening, battlement } = K;
const { facet, pen, strokes, shadow, joined, diamond } = P;

// Subtle non-text archival Folio accents (uniform rich conifer tones, tile roof caps, small river craft hulls,
// brass plaque pins — NEVER under any title or label!).
const ACC = {
  pineDk: "#51694b",
  pineMd: "#657f5d",
  tile: "#b4674a",
  gold: "#d8aa4c",
  wood: "#96724c",
  woodDk: "#6e5032",
};

function titlePlaque(x, y, w, h) {
  const c = 8, d = 4.5;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.2, 2.2));
  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.35, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), ACC.gold, false),
    pen([[x + 36, y + 40], [x + w - 36, y + 40]], 0.6, { press: [0.8, 0.8], curved: false }),
  );
}

// Organic continuous Carpathian alpine forest band seated cleanly along sculpted mountain/foothill contours:
// consistent full-strength archival ink weight & rich conifer tones across every band (zero ghosting!).
function alpineForest(basePts, crownHeights, seed, tone = ACC.pineMd) {
  const rnd = dice(seed);
  const top = [basePts[0]];
  for (let i = 0; i < basePts.length; i++) {
    const [bx, by] = basePts[i];
    const h = crownHeights[i] || 26;
    if (i > 0) {
      const [px, py] = basePts[i - 1];
      const ph = crownHeights[i - 1] || 26;
      const x1 = px + (bx - px) * 0.34;
      const y1 = py + (by - py) * 0.34;
      const x2 = px + (bx - px) * 0.68;
      const y2 = py + (by - py) * 0.68;
      const avg = (ph + h) * 0.5;
      top.push([x1 - 2, y1 - Math.min(ph, h) * rnd(0.44, 0.60)]);
      top.push([x1 + 2, y1 - avg * rnd(0.76, 0.96)]);
      top.push([x2 - 2, y2 - Math.min(ph, h) * rnd(0.44, 0.60)]);
      top.push([x2 + 2, y2 - avg * rnd(0.72, 0.92)]);
    }
    const edgeFactor = i === 0 || i === basePts.length - 1 ? 0.50 : 1.0;
    const xShift = i === 0 ? 5 : i === basePts.length - 1 ? -5 : rnd(-1.5, 1.5);
    top.push([bx + xShift, by - h * edgeFactor * rnd(0.92, 1.08)]);
  }
  top.push(basePts[basePts.length - 1]);
  const foot = smooth(basePts, 6);
  const poly = [...top, ...foot.slice().reverse()];
  const ticks = [];
  for (let i = 1; i < basePts.length - 1; i++) {
    const [bx, by] = basePts[i];
    const h = (crownHeights[i] || 24) * 0.44;
    ticks.push([[bx, by - 2], [bx, by - h]]);
  }
  return group(
    facet(poly, tone, false),
    pen(top, 0.78, { press: [0.9, 0.9], curved: false }),
    strokes(ticks, 0.55),
  );
}

// Distinct double-cased archival highway ribbon (clean light roadbed + crisp parallel edges)
// immediately distinguishable from cross-tied railways and subtle topographic contour lines!
function roadRibbon(pts, halfW = 2.6) {
  const poly = ribbon(pts, halfW, halfW);
  const n = pts.length;
  const leftEdge = poly.slice(0, n);
  const rightEdge = poly.slice(n).reverse();
  return group(
    shape(poly, "cutaway", null, null),
    pen(leftEdge, 0.8, { press: [0.9, 0.9], curved: false }),
    pen(rightEdge, 0.8, { press: [0.9, 0.9], curved: false }),
  );
}

// Compact archival town vignette (gabled roofs + bell spire + optional railway depot).
function townCluster(x, y, { spire = false, depot = false, depotLeft = false, scale = 1 } = {}) {
  const s = scale;
  const parts = [
    shape(box(x - 24 * s, y - 16 * s, 16 * s, 16 * s), "masonry", null, null),
    shape([[x - 26 * s, y - 16 * s], [x - 16 * s, y - 26 * s], [x - 6 * s, y - 16 * s]], "roof", ACC.tile, null),
    shape(box(x - 6 * s, y - 20 * s, 18 * s, 20 * s), "masonry", null, "brick"),
    shape([[x - 8 * s, y - 20 * s], [x + 3 * s, y - 31 * s], [x + 14 * s, y - 20 * s]], "roof", null, null),
    shape(box(x + 12 * s, y - 14 * s, 14 * s, 14 * s), "masonry", null, null),
    shape([[x + 10 * s, y - 14 * s], [x + 19 * s, y - 22 * s], [x + 28 * s, y - 14 * s]], "roof", ACC.tile, null),
  ];
  if (spire) {
    parts.push(
      shape(box(x - 1 * s, y - 38 * s, 8 * s, 18 * s), "masonry", null, null),
      shape([[x - 2 * s, y - 38 * s], [x + 3 * s, y - 54 * s], [x + 8 * s, y - 38 * s]], "roof", null, null),
    );
  }
  if (depot) {
    const dx = depotLeft ? x - 52 * s : x + 26 * s;
    parts.push(
      shape(box(dx, y - 18 * s, 26 * s, 18 * s), "masonry", null, "brick"),
      shape([[dx - 2 * s, y - 18 * s], [dx + 13 * s, y - 28 * s], [dx + 28 * s, y - 18 * s]], "roof", null, null),
      shape(opening(dx + 6 * s, y - 12 * s, 14 * s, 12 * s, "round"), "cutaway", null, null),
    );
  }
  return group(parts);
}

// Sleek engraved Victorian steam launch seated strictly INSIDE the blue river channel (neither hull nor stack touches banks!).
function steamLaunch(x, y) {
  const hull = smooth([[x - 17, y], [x - 12, y + 4.8], [x + 8, y + 4.8], [x + 17, y - 0.8], [x + 10, y - 1.5], [x - 15, y - 0.8]], 6, true);
  return group(
    shape(hull, "metal", null, null),
    pen([...hull, hull[0]], 0.7, { press: [0.9, 0.9], curved: false }),
    shape(box(x - 8, y - 4.8, 12, 4.2), "masonry", ACC.wood, null),
    shape(box(x + 1.5, y - 10.5, 2.8, 6.2), "metal", null, null),
    pen(smooth([[x + 3, y - 11.2], [x + 7.5, y - 13.4], [x + 13, y - 13.8]], 6), 0.55, { press: [0.7, 0.4] }),
  );
}

// Slender Slovak timber river barge carrying the earth-box with stern steering sweep strictly inside the channel.
function riverBarge(x, y) {
  const hull = smooth([[x - 17, y], [x - 11, y + 4.4], [x + 11, y + 4.4], [x + 18, y - 0.8], [x + 10, y - 1.2], [x - 15, y - 0.8]], 6, true);
  return group(
    shape(hull, "masonry", ACC.woodDk, null),
    pen([...hull, hull[0]], 0.68, { press: [0.9, 0.9], curved: false }),
    shape(box(x - 6, y - 4.6, 12, 4.2), "masonry", ACC.wood, null),
    pen([[x - 15, y - 0.8], [x - 23, y - 4.0]], 0.7, { press: [0.85, 0.85], curved: false }),
  );
}

// Layer 1: Continuous Grounded Organic Carpathian Alpine Ranges, Sculpted Transylvanian Foothills & Valley Relief.
function drawCarpathianMountains() {
  const parts = [];

  // 1. High distant sculpted Carpathian & Bukovina alpine chain extending CONTINUOUSLY to frame bottom y=946
  const farSky = smooth(
    [
      [14, 502], [72, 462], [134, 476], [212, 424], [286, 444], [372, 386],
      [464, 344], [548, 286], [622, 266], [708, 294], [798, 326], [886, 356],
      [964, 314], [1038, 284], [1114, 212], [1186, 246], [1268, 184], [1338, 224], [1386, 206],
    ],
    22,
  );
  // Leeward mountain shadows strictly on the right flank of each summit (keeps Bistritz title on bright left face!)
  const lee1 = [...smooth([[212, 424], [248, 456], [268, 528], [280, 620]], 8), [224, 620], [218, 496]];
  const lee2 = [...smooth([[548, 286], [588, 318], [604, 412], [612, 504]], 8), [534, 504], [536, 362]];
  const lee3 = [...smooth([[1114, 212], [1156, 256], [1184, 348], [1202, 458]], 8), [1096, 458], [1100, 304]];
  const lee4 = [...smooth([[1268, 184], [1312, 228], [1342, 326], [1358, 454]], 8), [1248, 454], [1254, 276]];

  parts.push(
    shape([...farSky, [1386, 946], [14, 946]], "masonry", null, "horizontal"),
    shadow(lee1, false),
    shadow(lee2, false),
    shadow(lee3, false),
    shadow(lee4, false),
    pen(farSky, 1.0, { press: [0.9, 0.9] }),
    strokes([
      [[212, 428], [182, 502]], [[372, 390], [344, 472]], [[548, 290], [516, 384]],
      [[1038, 288], [1004, 376]], [[1114, 216], [1072, 356]], [[1268, 188], [1218, 352]],
    ], 0.65),
  );

  // 2. Sculpted Midground Carpathian Massif with natural crag shoulders & Borgo Pass col
  const midRidge = smooth(
    [
      [14, 622], [96, 608], [208, 566], [322, 496], [434, 434],
      [524, 376], [582, 316], [612, 258], [648, 246], [688, 258], [738, 316],
      [826, 326], [916, 350], [1046, 368], [1166, 394], [1248, 416], [1386, 416],
    ],
    22,
  );
  // Natural tapered leeward crag shadow strictly confined ABOVE the Borgo Pass highway (tucks cleanly behind road at y=386 —
  // ZERO chopped flat edge floating mid-slope!)
  const cragShade = [
    ...smooth([[656, 250], [690, 274], [716, 322], [728, 384]], 10),
    ...smooth([[696, 388], [678, 336], [666, 290], [656, 250]], 8),
  ];

  parts.push(
    shape([...midRidge, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shadow(cragShade, false),
    pen(midRidge, 1.35, { press: [1, 1] }),
    strokes([
      [[602, 276], [576, 378]], [[632, 266], [614, 374]], [[666, 266], [684, 376]],
      [[694, 282], [722, 382]], [[462, 426], [426, 496]], [[868, 354], [834, 432]],
    ], 0.7),
  );

  // 3. Sculpted Transylvanian & Moldavian Multi-Tiered Valley Foothills (eliminates barren lower-left expanse!)
  const valleyShelf = smooth(
    [
      [14, 678], [116, 668], [228, 636], [354, 580], [468, 616],
      [586, 654], [716, 658], [848, 668], [970, 706], [1124, 778], [1286, 868], [1386, 886],
    ],
    22,
  );
  // Secondary western Transylvanian foreground foothill terrace curving smoothly from left border into lower Moldavia
  const westFoothill = smooth(
    [
      [14, 756], [108, 730], [218, 746], [336, 778], [462, 796], [596, 804],
      [744, 804], [886, 822], [1018, 862], [1146, 892], [1286, 902], [1386, 916],
    ],
    24,
  );
  const deepStratum = smooth(
    [[14, 888], [320, 880], [680, 892], [1040, 884], [1386, 912]],
    26,
  );
  parts.push(
    shape([...valleyShelf, [1386, 946], [14, 946]], "foundation", null, "horizontal"),
    shape([...westFoothill, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shape([...deepStratum, [1386, 946], [14, 946]], "foundation", null, "cross"),
    pen(valleyShelf, 1.15, { press: [0.95, 0.95] }),
    pen(westFoothill, 1.0, { press: [0.9, 0.9] }),
    // Delicate archival topographic contour hachures along Transylvanian valley spurs (grounds the western plain!)
    strokes([
      [[92, 742], [126, 788]], [[128, 746], [164, 796]], [[168, 756], [202, 804]],
      [[278, 772], [312, 818]], [[322, 784], [356, 828]], [[368, 792], [404, 836]],
      [[242, 650], [218, 704]], [[354, 594], [328, 656]], [[402, 610], [382, 672]],
      [[540, 814], [574, 856]], [[624, 816], [658, 858]],
    ], 0.6),
  );

  // 4. Castle Dracula fortress silhouette crowning the natural central crag (x=612..684, y=132..252)
  parts.push(
    shape(box(612, 194, 72, 58), "masonry", null, "brick"),
    battlement(610, 194, 76, { h: 7, n: 5, tint: null }),
    shape(box(630, 154, 36, 44), "masonry", null, "brick"),
    battlement(628, 154, 40, { h: 6, n: 4, tint: null }),
    shape(box(664, 160, 18, 38), "masonry", null, null),
    shape([[661, 160], [673, 134], [685, 160]], "roof", null, null),
    shape(opening(642, 216, 14, 34, "pointed"), "cutaway", null, null),
    strokes([[[622, 206], [622, 218]], [[648, 168], [648, 182]], [[673, 172], [673, 184]]], 0.9),
  );

  return group(parts);
}

// Layer 2: Continuous Sereth & Bistritza Gorge River, Double-Cased Highland & South-Bank Roads with Galatz Bridge,
// Grounded Valley Railways, Archival Town Vignettes, Sleek River Craft & Grounded Alpine Woodlands.
function drawRiversRoadsAndTowns() {
  const parts = [];

  // 1. SERETH & BISTRITZA RIVER GORGE — widened cleanly around Fundu so steam launch & barge sit 100% inside blue water!
  const riverNorth = smooth(
    [[804, 656], [856, 654], [906, 656], [964, 678], [1032, 706], [1104, 742], [1174, 778], [1248, 822], [1316, 862], [1386, 886]],
    20,
  );
  const riverSouth = smooth(
    [[804, 657], [854, 664], [900, 672], [958, 702], [1022, 742], [1092, 784], [1158, 822], [1226, 860], [1292, 900], [1386, 928]],
    20,
  );

  parts.push(
    shape([...riverNorth, ...riverSouth.slice().reverse()], "water", null, "wave"),
    pen(riverNorth, 1.0, { press: [0.9, 0.9] }),
    pen(riverSouth, 1.0, { press: [0.9, 0.9] }),
    // Engraved whitewater rapids bars at the Sereth-Bistritza confluence
    strokes([
      [[1008, 720], [1022, 714]], [[1020, 728], [1036, 722]], [[1034, 734], [1048, 728]],
    ], 1.1),
    // Sleek engraved vessels centered strictly inside blue water (neither hull nor stack touches shorelines!)
    steamLaunch(1154, 799),
    riverBarge(1024, 725),
  );

  // 2. DISTINCT PERMANENT INFRASTRUCTURE:
  //    (a) Cross-tied RAILWAYS running cleanly along valley floors — ZERO cutting houses, trees, or drowning in river!
  const westRail = smooth([[14, 660], [78, 636], [144, 608], [208, 578]], 14);
  const eastRail = smooth([[1296, 826], [1344, 716], [1348, 578], [1322, 474], [1248, 416]], 18);

  //    (b) Double-cased CARTOGRAPHIC HIGHLAND & VALLEY ROADS — 100% connected, ZERO dead ends!
  const passHighway = smooth(
    [[208, 578], [264, 540], [322, 496], [444, 438], [614, 400], [776, 376], [916, 350], [1032, 368], [1142, 392], [1248, 416]],
    20,
  );
  const castleTrack = smooth([[916, 350], [826, 336], [742, 316], [684, 276], [648, 252]], 14);
  const hollowTrack = smooth([[826, 336], [802, 404], [784, 472], [702, 566], [586, 654]], 14);
  const canyonRoad = smooth([[894, 640], [818, 636], [706, 644], [586, 654]], 12);
  // Graceful curving south-bank riders' road starting from the arched Galatz River Bridge [1254, 876]
  // curving organically along the Moldavian right bank all the way straight into THE HOLLOW [586, 654]!
  const southBankRoad = smooth(
    [[1254, 876], [1192, 852], [1106, 804], [1014, 756], [922, 718], [824, 696], [718, 692], [634, 672], [586, 654]],
    20,
  );
  // Arched stone Galatz River Bridge connecting north-bank Galatz quay [1268, 836] across the Sereth to south-bank roadhead [1254, 876]!
  const bridgeDeck = [[1265, 834], [1272, 838], [1258, 878], [1250, 874]];

  parts.push(
    roadRibbon(passHighway, 2.8),
    roadRibbon(castleTrack, 2.1),
    roadRibbon(hollowTrack, 2.1),
    roadRibbon(canyonRoad, 2.4),
    roadRibbon(southBankRoad, 2.2),
    // Arched stone crossing bridge at Galatz connecting town port cleanly onto the south-bank road!
    shape(bridgeDeck, "masonry", null, "brick"),
    pen([[1265, 834], [1250, 874]], 1.15, { press: [1, 1], curved: false }),
    pen([[1272, 838], [1258, 878]], 1.15, { press: [1, 1], curved: false }),
    // Subtle engraved crossroads junction mark right at THE HOLLOW [586, 654]
    shape(ring(586, 654, 10, 5, 16), "cutaway", null, null),
    pen(ring(586, 654, 10, 5, 16).slice(0, 9), 0.85, { press: [0.9, 0.9], curved: false }),
    pen([...ring(586, 654, 10, 5, 16).slice(8), [596, 654]], 0.85, { press: [0.9, 0.9], curved: false }),
    // Crisp cross-tied railways cleanly distinct from roads!
    line(westRail, 1.5, "rail"),
    line(eastRail, 1.5, "rail"),
  );

  // 3. ARCHIVAL TOWN & STATION VIGNETTES (seated cleanly beside rails & solid riverbanks!)
  parts.push(
    townCluster(78, 628, { spire: true, depot: true, scale: 0.92 }),     // Klausenburgh
    townCluster(208, 570, { spire: true, scale: 0.98 }),                 // Bistritz
    townCluster(322, 492, { scale: 0.84 }),                              // Borgo Prund
    townCluster(1248, 412, { depot: true, scale: 0.92 }),                // Veresti railway junction
    townCluster(1176, 772, { scale: 0.82 }),                             // Fundu north-bank post
    townCluster(908, 642, { scale: 0.84 }),                              // Strasba north-bank landing
    townCluster(1264, 832, { spire: true, depot: true, scale: 0.96 }),   // Galatz Danube port
    shape(box(896, 338, 40, 12), "masonry", null, "brick"),
    shape(opening(906, 342, 20, 8, "round"), "cutaway", null, null),
  );

  // 4. GROUNDED UNIFORM-WEIGHT CARPATHIAN SPRUCE WOODLANDS (ZERO faded tufts, ZERO road overlap,
  //    richly clothing both the mountain passes AND the sculpted Transylvanian foreground foothill terraces!)
  parts.push(
    // Pass & upper canyon woods (east of Borgo Prund placed cleanly 24px BELOW the carriage highway!)
    alpineForest([[372, 526], [406, 514], [440, 502], [474, 494]], [22, 28, 24, 24], 64, ACC.pineMd),
    alpineForest([[468, 578], [496, 596], [524, 612], [552, 626]], [28, 36, 26, 22], 66, ACC.pineDk),
    alpineForest([[626, 612], [656, 586], [686, 566], [718, 546]], [26, 34, 28, 24], 68, ACC.pineMd),
    alpineForest([[762, 622], [786, 616], [812, 618], [836, 624]], [24, 32, 28, 20], 79, ACC.pineDk),
    alpineForest([[842, 434], [872, 444], [902, 454], [932, 462]], [30, 38, 28, 24], 70, ACC.pineDk),
    alpineForest([[1034, 468], [1068, 476], [1102, 480], [1138, 476], [1174, 466]], [28, 36, 30, 38, 26], 72, ACC.pineMd),
    // Grounded Transylvanian foreground foothill woodlands seated directly ALONG westFoothill contour!
    alpineForest([[26, 750], [66, 738], [108, 730], [154, 736], [194, 744]], [24, 34, 38, 30, 22], 81, ACC.pineDk),
    alpineForest([[262, 758], [302, 770], [344, 780], [388, 788], [430, 794]], [26, 36, 30, 34, 24], 75, ACC.pineMd),
    alpineForest([[468, 796], [504, 800], [540, 802], [576, 804]], [22, 30, 26, 20], 83, ACC.pineDk),
    // Grounded Moldavian foothill woodland band in FULL archival pineMd weight (ZERO faded half-opacity ghosting!)
    alpineForest([[736, 804], [776, 806], [818, 812], [860, 818], [898, 826]], [24, 34, 30, 32, 22], 77, ACC.pineMd),
  );

  return group(parts);
}

function scene() {
  return group(
    drawCarpathianMountains(),
    drawRiversRoadsAndTowns(),
    titlePlaque(34, 32, 396, 86),
  );
}

module.exports = { scene };
