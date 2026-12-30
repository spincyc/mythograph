// Unified archival museum-print palette, geological bedrock cross-section, title plaque,
// and scene orchestrator for coldfire-longmonth (standard: 3 — "One Longmonth from Today").
// Uses style-native tint: null fills on all text-bearing bedrock, crust, mountain, cavern,
// water, and cutaway planes so Folio (Parchment), Blueprint (Relief), and monochrome Ink
// all render crisp AAA text contrast and authentic print craft.
// Strictly reference-only: ZERO dark hellscape backdrops, ZERO cast.js figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, shape, line } = K;
const { facet, joined, diamond } = P;

// Restrained museum-print pigment accents strictly for small non-text details
// (roofs, brick facades, timber, volcanic magma conduit, snow caps, glass, gilded pins).
const PAL = {
  // Architectural roofs, brick & timber details
  brickWarm: "#d6a488",
  tileRoof: "#bf6f4e",
  timberLit: "#d6b88e",
  timberMid: "#b59062",
  timberDk: "#8a6840",
  ironDk: "#7e8e9c",
  rockDark: "#a69576",
  hallLit: "#f8f0dc",

  // Snow highlights & glass windows
  snowLit: "#fbf7ea",
  glassTint: "#d6eaee",

  // Volcanic geological section accents (restrained archival terracotta/ochre/crimson)
  magmaCore: "#f0c97a",
  magmaMid: "#d97c4a",
  magmaDeep: "#b44a38",

  // Astronomical gold pins
  goldPin: "#e2b24e",
};

// Continuous physical Erna cross-section skyline (x = 414..1386):
// Jaggonath coastal terrace -> Serpent Straits seabed -> sculpted Black Ridge alpine massif
// (pulled cleanly west so Shaitan's Valley spans a generous 110u throat!) ->
// Shaitan's Valley & Canyon -> broad stratified Mount Shaitan volcano (centered at x = 1232
// so the cooled lava dome tucks well inside the right border!).
const TOWN_GROUND = [[414, 688], [486, 686], [562, 688], [622, 694]];
const STRAIT_BED = [[622, 694], [632, 748], [648, 788], [672, 804], [696, 788], [710, 746], [718, 696]];
const RIDGE_PROFILE = [
  [718, 696], [724, 608], [732, 514], [740, 420], [748, 344], [758, 294],
  [774, 348], [786, 394], [798, 412], [810, 416], [824, 412],
  [836, 392], [848, 342], [862, 286],
  [874, 348], [882, 434], [886, 528], [890, 626], [894, 728],
];
const VALLEY_CANYON = [
  [894, 728], [926, 738], [934, 802], [944, 862], [950, 888], [956, 860], [966, 802], [974, 738], [1004, 734],
];
const SHAITAN_PROFILE = [
  [1004, 734], [1024, 698], [1044, 654], [1066, 614], [1088, 562],
  [1108, 506], [1128, 444], [1146, 380], [1178, 396], [1206, 418], [1232, 422],
  [1260, 416], [1290, 394], [1318, 380], [1338, 434], [1354, 506],
  [1370, 588], [1386, 668],
];

function ernaSkyline() {
  return [
    ...TOWN_GROUND,
    ...STRAIT_BED.slice(1),
    ...RIDGE_PROFILE.slice(1),
    ...VALLEY_CANYON.slice(1),
    ...SHAITAN_PROFILE.slice(1),
  ];
}

// Engraved chamfered museum title plaque placed in the open upper-center sky (x = 424..736, y = 22..160)
// with generous top/bottom padding around the wrapped 2-line main title.
function drawTitlePlaque(x = 424, y = 22, w = 312, h = 138) {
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
  ].map(([px, py]) => diamond(px, py, 2.3, 2.3));

  return group(
    shape(outer, "cutaway", null, null),
    line([...outer, outer[0]], 1.4, "wall"),
    line([...inner, inner[0]], 0.65, "wall"),
    facet(joined(pins), PAL.goldPin, false),
    line([[x + 38, y + 76], [x + w - 38, y + 76]], 0.7, "wall"),
  );
}

// Continuous geological cutaway bedrock base for physical Erna (x = 414..1386) using style-native
// tint: null fills so Folio, Blueprint, and Ink all render with AAA label legibility!
function drawGeologicalBedrock() {
  const parts = [];
  const sky = ernaSkyline();

  // Subtle architectural elevation datum gridlines spanning the upper atmospheric section
  parts.push(
    line([[418, 224], [1386, 224]], 0.6, "guide"),
    line([[418, 378], [1142, 378]], 0.6, "guide"),
    line([[418, 520], [1082, 520]], 0.55, "guide"),
  );

  // Background alpine saddle & volcanic flank crags (style-native masonry tint: null!)
  const farPassRidge = [
    [764, 416], [786, 374], [810, 392], [834, 372], [856, 416], [848, 446], [774, 446],
  ];
  const farVolc = [
    [1004, 734], [1022, 668], [1038, 622], [1060, 582], [1078, 518], [1102, 482],
    [1122, 422], [1146, 380], [1174, 520], [1064, 738],
  ];
  parts.push(
    shape(farPassRidge, "masonry", null, "horizontal"),
    shape(farVolc, "masonry", null, "horizontal"),
  );

  // Continuous Erna geological bedrock polygon from the sculpted skyline to the plate foot (y = 944)
  parts.push(
    shape([...sky, [1386, 944], [414, 944]], "masonry", null, "diagonal"),
  );

  // Layered deeper geological strata bands beneath Jaggonath, Black Ridge, Valley & Shaitan
  // (drops cleanly below "The cooled lava dome" at y = 740 on Shaitan's eastern flank!)
  const midStratum = smooth([
    [414, 756], [520, 748], [632, 816], [728, 756], [810, 742], [892, 820],
    [950, 902], [1036, 774], [1142, 728], [1248, 782], [1386, 796],
  ], 24);
  const deepStratum = smooth([
    [414, 868], [560, 864], [708, 872], [858, 862], [1016, 858], [1180, 836], [1386, 846],
  ], 26);

  parts.push(
    shape([...midStratum, [1386, 944], [414, 944]], "foundation", null, "cross"),
    shape([...deepStratum, [1386, 944], [414, 944]], "foundation", null, "horizontal"),
    // Sweeping geological uplift bedding lines inside the Black Ridge & Mount Shaitan
    line(smooth([[732, 624], [782, 566], [838, 562], [880, 620]], 14), 0.72, "guide"),
    line(smooth([[740, 520], [796, 478], [850, 482], [876, 526]], 14), 0.72, "guide"),
    line(smooth([[1042, 690], [1118, 638], [1188, 622]], 14), 0.72, "guide"),
    line(smooth([[1076, 580], [1140, 536], [1196, 524]], 14), 0.72, "guide"),
    line(smooth([[1278, 524], [1324, 548], [1358, 592]], 14), 0.72, "guide"),
    // Crisp continuous ground skyline contour across physical Erna
    line(sky, 1.35, "wall"),
  );

  return group(parts);
}

function drawLongmonthScene() {
  const { drawHellSection } = require("./longmonth-hell");
  const { drawRoadAndRidgeSection } = require("./longmonth-road");
  const { drawShaitanSection } = require("./longmonth-slope");

  return group(
    drawGeologicalBedrock(),
    drawHellSection(),
    drawRoadAndRidgeSection(),
    drawShaitanSection(),
    drawTitlePlaque(),
  );
}

module.exports = {
  PAL,
  RIDGE_PROFILE,
  SHAITAN_PROFILE,
  drawTitlePlaque,
  drawLongmonthScene,
};
