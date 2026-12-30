// Archival museum-print architectural shell for sorcerers-house ("The Black House", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink styles:
// warm archival buff/cream masonry, white clapboard core, timber roof trusses, slate/terracotta
// roofs, helical winding stair breaching the original gable, subterranean cavern with laundry
// and kitchen stair access, and organic multi-lobed woodland groves descending to The River.
// Style-native ink (`kind: "pen"`, no tint) ensures blazing contrast in Blueprint AND Ink.
// Strictly reference-only: ZERO dark night-sky backdrops, ZERO folk.js figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ring, box, times, shade, shape, line, opening, ribbon } = K;
const { facet, pen, joined, diamond } = P;

// Exported for shared use by valley-house.js, valley-streets.js, and valley-town.js.
const bars = (pairs, w, tint) => facet(P.joined(pairs.map(([a, b]) => {
  const l = K.dist(a, b) || 1;
  const nx = (-(b[1] - a[1]) / l) * w / 2;
  const ny = ((b[0] - a[0]) / l) * w / 2;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
})), tint, false);

// Style-native architectural ink bars (kind: "pen", NO tint -> dark sepia in Folio,
// bright crisp white #eef6fc in Blueprint, jet-black #141414 in monochrome Ink!).
const inkBars = (pairs, w) => shape(P.joined(pairs.map(([a, b]) => {
  const l = K.dist(a, b) || 1;
  const nx = (-(b[1] - a[1]) / l) * w / 2;
  const ny = ((b[0] - a[0]) / l) * w / 2;
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
})), "pen");

// High-to-mid-luma museum-print archival pigment palette (harmonized with solar-whorl).
const PAL = {
  // Clapboard & masonry
  clapLit: "#f8f3e6",
  clapShd: "#e5decb",
  clapLine: "#c4baa4",
  stoneLit: "#efe4cc",
  stoneMid: "#dfd0b0",
  stoneShd: "#c6b38f",
  stoneDk: "#a79270",
  earthTop: "#d7c7a7",
  earthMid: "#ccb996",
  earthDeep: "#bfa984",

  // Roofs, timber & warm architectural accents
  slateLit: "#9aa5ae",
  slateMid: "#7d8a94",
  tileRoof: "#bf7456",
  tileDk: "#9e5c42",
  timberLit: "#d6ba8c",
  timberMid: "#b59364",
  timberDk: "#8c6d45",
  ochreWarm: "#e6c67e",
  brassGold: "#d4a84c",
  hearthBrick: "#c9856c",

  // Foliage, turf, water & portal realms
  turfLit: "#c9d6b4",
  leafLt: "#c2d2ad",
  leafMd: "#a5bc94",
  leafDk: "#88a17a",
  waterLit: "#a6cad2",
  waterMid: "#82aebc",
  skyTint: "#e3eef0",
  sunriseSky: "#f6e6d4",
  sunriseSun: "#d46a56",
  glassTint: "#d9ecef",
  ironLit: "#c4ced6",
  ironMid: "#9aa8b4",
  ironDk: "#768694",
};

const GROUND_Y = 636;

// Architectural layout geometry exported to house-rooms.js, house-beyond.js, and house.js
const PLAN = {
  groundY: GROUND_Y,
  garage: { x: 30, y: 536, w: 186, h: 100 },
  house: {
    x0: 288,
    x1: 716,
    eavesY: 428,
    apex: [502, 344],
    f2Top: 432,
    f2Floor: 526,
    f1Top: 532,
    f1Floor: GROUND_Y,
    porch: [240, 288],
    roomsDown: {
      reception: [288, 346],
      living: [350, 458],
      dining: [462, 560],
      pantry: [564, 598],
      kitchen: [602, 674],
      side: [678, 716],
    },
    roomsUp: {
      closedWin: [288, 384],
      tramps: [388, 488],
      closet: [492, 550],
      spare: [554, 650],
      sideHall: [654, 716],
    },
  },
  // Clean 14u sky clearance between Laboratory right edge (596) and Attic left eave (610)
  lab: { x: 416, y: 68, w: 180, h: 136 },
  attic: { x: 622, y: 42, w: 446, h: 236, eavesY: 138, apex: [845, 42] },
  ieuan: { x: 716, y: 306, w: 352, h: 124 },
  hall: { x: 716, y: 526, w: 74, h: 110 },
  master: { x: 790, y: 454, w: 278, h: 182 },
  laundry: { x: 68, y: 744, w: 138, h: 148 },
  cellar: { x: 244, y: 678, w: 550, h: 234 },
  candle: { x: 824, y: 696, w: 230, h: 166 },
  insets: {
    spire: { x: 1096, y: 38, w: 278, h: 176 },
    forest: { x: 1096, y: 232, w: 278, h: 182 },
    shrine: { x: 1096, y: 432, w: 278, h: 184 },
  },
};

// Chamfered 8-corner archival box (avoids raw 4-corner slab checks and reads like a museum plate).
function notchedBox(x, y, w, h, c = 7) {
  return [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
}

// Chamfered museum title plaque + classic architectural plumb-compass ornament balancing upper-left sky.
function drawTitlePlaque() {
  const x = 36, y = 44, w = 356, h = 110, c = 9, d = 4.5;
  const outer = notchedBox(x, y, w, h, c);
  const inner = [
    [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
    [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.5, 2.5));

  // Delicate architectural elevation datum & 8-point drafting rose below the plaque (balances sky cleanly)
  const rx = 123, ry = 310;
  const starPts = P.star(rx, ry, 24, 6.5, 4, -90);
  const minorPts = P.star(rx, ry, 14, 4.5, 4, -45);

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.45, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brassGold, false),
    inkBars([[[x + 42, y + 54], [x + w - 42, y + 54]]], 0.8),
    // Subtle engraved architectural elevation rose & vertical datum ticks above Three-car garage
    line([[rx, 184], [rx, 274]], 0.9, "cable"),
    line([[rx, 346], [rx, 452]], 0.9, "cable"),
    shape(ring(rx, ry, 28, 28, 24), "scaffold"),
    shape(ring(rx, ry, 22, 22, 20), "scaffold"),
    shape(minorPts, "masonry", PAL.stoneMid, null),
    shape(starPts, "masonry", PAL.stoneLit, null),
    shape(diamond(rx, ry, 4.2, 4.2), "pen"),
  );
}

// Organic multi-lobed architectural woodland clusters descending the wooded slope (NO lollipop trees!)
function drawWoodlandGroves() {
  const parts = [];

  // Helper for an asymmetric scalloped woodland canopy mass (flat/wavy under-canopy + irregular domed crown)
  const canopyMass = (pts, tint, seed) => {
    const cr = rough(smooth(pts, 10, true), { amp: 2.2, seed, levels: 1 });
    return shape(cr, "masonry", tint, null);
  };

  // Upper bluff woodland copse (x: 1168..1246, descending cleanly beside the lawn & below "Wood")
  const upperTrunks = [
    smooth([[1184, 672], [1182, 650], [1176, 636]], 8),
    smooth([[1184, 658], [1192, 644]], 6),
    smooth([[1212, 704], [1210, 680], [1216, 662]], 8),
    smooth([[1211, 688], [1202, 672]], 6),
    smooth([[1238, 732], [1234, 708], [1239, 692]], 8),
  ];
  parts.push(
    // Back layered foliage crown
    canopyMass([[1170, 642], [1186, 622], [1208, 628], [1226, 646], [1246, 674], [1242, 696], [1216, 684], [1188, 662]], PAL.leafDk, 41),
    // Branched timber trunks gripping the slope
    ...upperTrunks.map((tr) => facet(ribbon(tr, 4.2, 1.5), PAL.timberDk, false)),
    ...upperTrunks.map((tr) => pen(tr, 1.0, { press: [0.9, 0.7] })),
    // Fore overlapping sunlit woodland billows
    canopyMass([[1168, 646], [1182, 630], [1200, 638], [1194, 652], [1174, 654]], PAL.leafLt, 42),
    canopyMass([[1198, 666], [1216, 648], [1238, 664], [1248, 686], [1228, 698], [1204, 684]], PAL.leafMd, 43),
  );

  // Lower river-bank woodland thicket (x: 1206..1376, rolling organically down to The River bank)
  const lowerTrunks = [
    smooth([[1222, 796], [1220, 770], [1214, 752]], 8),
    smooth([[1221, 778], [1232, 760]], 6),
    smooth([[1268, 818], [1265, 790], [1272, 768]], 8),
    smooth([[1266, 798], [1254, 780]], 6),
    smooth([[1314, 832], [1310, 804], [1304, 784]], 8),
    smooth([[1312, 812], [1324, 794]], 6),
    smooth([[1356, 844], [1354, 822], [1360, 806]], 8),
  ];
  parts.push(
    // Deep back canopy belt
    canopyMass([
      [1202, 756], [1222, 734], [1252, 742], [1284, 756], [1316, 766], [1346, 784], [1374, 802],
      [1370, 822], [1334, 812], [1292, 794], [1248, 780], [1208, 772],
    ], PAL.leafDk, 51),
    // Branched lower trunks
    ...lowerTrunks.map((tr) => facet(ribbon(tr, 4.6, 1.5), PAL.timberDk, false)),
    ...lowerTrunks.map((tr) => pen(tr, 1.0, { press: [0.9, 0.7] })),
    // Fore multi-lobed sunlit foliage clusters
    canopyMass([[1204, 762], [1220, 742], [1244, 748], [1254, 766], [1234, 776], [1210, 774]], PAL.leafMd, 52),
    canopyMass([[1254, 776], [1274, 756], [1298, 764], [1308, 782], [1286, 792], [1262, 788]], PAL.leafLt, 53),
    canopyMass([[1304, 794], [1324, 774], [1350, 782], [1372, 804], [1358, 820], [1328, 814], [1306, 806]], PAL.leafMd, 54),
  );

  return group(parts);
}

// Layer 1: Sculpted geological earth strata, back lawn, mushroom ring, woodland groves & River.
function drawGroundAndRiver() {
  const parts = [];

  // Main upper earth profile sloping smoothly from west lawn across house foundation to back lawn & river bluff
  const surface = smooth([
    [16, GROUND_Y], [120, GROUND_Y], [340, GROUND_Y], [716, GROUND_Y],
    [1068, GROUND_Y], [1124, 646], [1166, 654], [1208, 694], [1252, 744],
    [1294, 796], [1340, 838], [1384, 854],
  ], 18);

  const earthBase = [
    ...surface,
    [1384, 944], [1080, 944], [700, 944], [340, 944], [16, 944],
  ];

  // Lower subsoil stratum curving organically underneath the cellar
  const subStratumTop = smooth([
    [16, 734], [180, 728], [380, 738], [620, 732], [860, 746], [1072, 730], [1164, 748], [1248, 804], [1310, 856],
  ], 22);
  const subStratum = [...subStratumTop, [1310, 944], [640, 944], [16, 944]];

  // Open curved turf ribbons cleanly bounded at GROUND_Y and lawn slopes
  const eastLawnTop = smooth([[1068, GROUND_Y], [1124, 646], [1170, 656]], 10);
  const eastLawnBot = smooth([[1166, 668], [1118, 658], [1068, GROUND_Y + 9]], 10);

  parts.push(
    shape(earthBase, "foundation", PAL.earthTop, "diagonal"),
    shape(subStratum, "foundation", PAL.earthMid, "horizontal"),
    facet(box(16, GROUND_Y, 224, 8), PAL.turfLit, false),
    facet([...eastLawnTop, ...eastLawnBot], PAL.turfLit, false),
    pen(surface, 1.35, { press: [1, 1] }),
  );

  // Sculpted River basin seated cleanly into bottom-right plate margin.
  // Untinted "water" uses c.sea (#1b4d70 deep Prussian blue in Blueprint -> crisp WHITE "The River" text!).
  const riverBank = smooth([
    [1156, 944], [1166, 898], [1186, 864], [1226, 852], [1278, 846], [1334, 846], [1384, 848],
  ], 12);
  const riverPoly = [...riverBank, [1384, 944], [1156, 944]];
  parts.push(
    shape(riverPoly, "water", null, "wave"),
    pen(riverBank, 1.25, { press: [0.9, 0.9] }),
    // Calm horizontal water shimmer strokes clear of "The River" title at [1286, 918]
    line([[1218, 864], [1254, 864]], 0.9, "canal"),
    line([[1280, 860], [1328, 860]], 0.9, "canal"),
    line([[1336, 872], [1368, 872]], 0.9, "canal"),
    line([[1196, 882], [1240, 882]], 0.9, "canal"),
    line([[1266, 886], [1316, 886]], 0.9, "canal"),
  );

  // Ring of mushrooms on the back lawn (x=1124, y=654) — title sits cleanly above in open air at y=630!
  const ringCaps = times(9, (i) => {
    const a = (i / 9) * Math.PI * 2 + 0.15;
    const mx = 1124 + Math.cos(a) * 24;
    const my = 654 + Math.sin(a) * 4.2;
    return [
      [mx - 3.0, my - 3.6], [mx - 1.6, my - 6.2], [mx + 1.6, my - 6.2], [mx + 3.0, my - 3.6],
    ];
  });
  const ringStems = times(9, (i) => {
    const a = (i / 9) * Math.PI * 2 + 0.15;
    const mx = 1124 + Math.cos(a) * 24;
    const my = 654 + Math.sin(a) * 4.2;
    return [[mx, my], [mx, my - 4.0]];
  });
  parts.push(
    facet(ring(1124, 655, 27, 5.2, 16), PAL.leafDk, false),
    inkBars(ringStems, 1.3),
    shape(joined(ringCaps), "masonry", PAL.clapLit, null),
  );

  parts.push(drawWoodlandGroves());

  return group(parts);
}

// Layer 2: Expanded architectural wings ("forty rooms before long") — vaulted Attic,
// dashed unmapped Laboratory bay + stair branch, Ieuan's Bedroom, Master Bedroom & subterranean vaults.
function drawExpandedWingsShell() {
  const parts = [];
  const { lab, attic, ieuan, hall, master, laundry, cellar, candle } = PLAN;

  // 1. Dashed unmapped expansion wing (Laboratory — high-contrast "cable" rules + dashed stair branch!)
  const labOutline = notchedBox(lab.x, lab.y, lab.w, lab.h, 6);
  parts.push(
    shape(labOutline, "cutaway", null, null),
    line([...labOutline, labOutline[0]], 1.35, "cable"),
    line([[lab.x + 12, lab.y + 52], [lab.x + lab.w - 12, lab.y + 52]], 1.0, "cable"),
    line([[lab.x + 92, lab.y + 52], [lab.x + 92, lab.y + lab.h - 6]], 1.0, "cable"),
    // Clean dashed architectural stair-gallery dropping strictly BELOW Attic corner (y>278) to meet Winding Stair!
    shape(opening(lab.x + lab.w - 30, lab.y + lab.h - 42, 18, 42, "round"), "interior", PAL.stoneMid, null),
    line([[lab.x + lab.w - 20, lab.y + lab.h], [596, 286], [656, 304]], 1.25, "stair"),
    line([[lab.x + lab.w - 20, lab.y + lab.h + 10], [596, 294], [654, 312]], 1.05, "cable"),
  );

  // 2. Vaulted Great Attic superstructure (left eave trimmed to x=610 -> 14u clean gap from Laboratory x=596!)
  const attOuter = [
    [attic.x - 10, attic.y + attic.h],
    [attic.x - 10, attic.eavesY],
    [attic.x - 12, attic.eavesY],
    [attic.apex[0], attic.apex[1] - 10],
    [attic.x + attic.w + 12, attic.eavesY],
    [attic.x + attic.w + 10, attic.eavesY],
    [attic.x + attic.w + 10, attic.y + attic.h],
  ];
  const attInner = [
    [attic.x, attic.y + attic.h - 8],
    [attic.x, attic.eavesY + 4],
    [attic.apex[0], attic.apex[1] + 8],
    [attic.x + attic.w, attic.eavesY + 4],
    [attic.x + attic.w, attic.y + attic.h - 8],
  ];
  const attRoofBand = [
    [attic.x - 12, attic.eavesY],
    [attic.apex[0], attic.apex[1] - 10],
    [attic.x + attic.w + 12, attic.eavesY],
    [attic.x + attic.w + 6, attic.eavesY + 4],
    [attic.apex[0], attic.apex[1] + 4],
    [attic.x - 6, attic.eavesY + 4],
  ];
  parts.push(
    shape(attOuter, "masonry", PAL.stoneMid, "brick"),
    shape(attRoofBand, "roof", PAL.slateMid, "diagonal"),
    shape(attInner, "cutaway", null, null),
    // Attic exposed king-post structural roof trusses (left post at x=746 completely clear of Winkle's cage!)
    line([[attic.x, attic.eavesY + 4], [attic.x + attic.w, attic.eavesY + 4]], 1.4, "deck"),
    line([[attic.apex[0], attic.apex[1] + 8], [attic.apex[0], attic.eavesY + 4]], 1.2, "wall"),
    line([[attic.x + 124, attic.eavesY + 4], [attic.x + 124, attic.y + attic.h - 8]], 1.0, "wall"),
    line([[attic.x + 354, attic.eavesY + 4], [attic.x + 354, attic.y + attic.h - 8]], 1.0, "wall"),
    line([[attic.x + 124, attic.eavesY + 4], [attic.x + 170, attic.apex[1] + 54]], 0.9, "wall"),
    line([[attic.x + 354, attic.eavesY + 4], [attic.x + 296, attic.apex[1] + 62]], 0.9, "wall"),
    // Attic floor joist deck
    line([[attic.x - 10, attic.y + attic.h], [attic.x + attic.w + 10, attic.y + attic.h]], 2.2, "deck"),
  );

  // 3. Ieuan's Bedroom masonry bay (second-floor eastern expansion wing)
  const ieOuter = notchedBox(ieuan.x - 6, ieuan.y - 6, ieuan.w + 12, ieuan.h + 12, 4);
  const ieInner = box(ieuan.x + 2, ieuan.y + 4, ieuan.w - 4, ieuan.h - 8);
  parts.push(
    shape(ieOuter, "masonry", PAL.stoneMid, "brick"),
    shape(ieInner, "cutaway", null, null),
    line([[ieuan.x - 6, ieuan.y + ieuan.h + 4], [ieuan.x + ieuan.w + 6, ieuan.y + ieuan.h + 4]], 2.0, "deck"),
  );

  // 4. Master Bedroom & Long Hall masonry wing (ground-floor eastern expansion — clean doorway pass-through!)
  const mbOuter = [
    [hall.x - 4, hall.y - 6],
    [master.x - 6, hall.y - 6],
    [master.x - 6, master.y - 8],
    [master.x + master.w + 8, master.y - 8],
    [master.x + master.w + 8, GROUND_Y + 4],
    [hall.x - 4, GROUND_Y + 4],
  ];
  const hallInner = box(hall.x + 2, hall.y + 2, hall.w - 4, hall.h - 6);
  const mbInner = box(master.x + 4, master.y + 4, master.w - 8, master.h - 8);
  parts.push(
    shape(mbOuter, "masonry", PAL.stoneMid, "brick"),
    shape(hallInner, "cutaway", null, null),
    shape(mbInner, "cutaway", null, null),
    // Open arched doorway connecting Long Hall cleanly into Master Bedroom (west wall)
    shape(opening(master.x - 8, GROUND_Y - 56, 20, 52, "round"), "cutaway", null, null),
    line([[hall.x, GROUND_Y], [master.x + master.w + 6, GROUND_Y]], 2.2, "deck"),
  );

  // 5. Subterranean foundation walls, Laundry Room + arched Cellar passage, Vast Cellar Cavern & Candlelit Room
  const cX0 = cellar.x, cX1 = cellar.x + cellar.w, cY0 = cellar.y, cY1 = cellar.y + cellar.h;
  const cavOuterArch = smooth([
    [cX0 - 10, cY0 - 6], [460, cY0 - 10], [664, cY0 - 4], [cX1 - 6, cY0 + 26], [cX1 + 14, cY0 + 116], [cX1 + 8, cY1 + 10],
  ], 16);
  const cavOuter = [[cX0 - 10, cY1 + 10], ...cavOuterArch, [cX0 - 10, cY1 + 10]];

  const cavInnerArch = smooth([
    [cX0 + 6, cY0 + 6], [460, cY0 + 4], [656, cY0 + 10], [cX1 - 14, cY0 + 38], [cX1 - 2, cY0 + 124], [cX1 - 6, cY1 - 4],
  ], 16);
  const cavInner = [[cX0 + 6, cY1 - 4], ...cavInnerArch, [cX0 + 6, cY1 - 4]];

  // Connecting stone stair gallery from Cellar floor directly into Candlelit Room west doorway
  const stairOuter = [
    [712, cY1 + 10], [712, cY1 - 12], [candle.x - 8, candle.y + 82], [candle.x - 8, candle.y + candle.h + 8], [794, cY1 + 10],
  ];
  const stairInner = [
    [718, cY1 - 4], [candle.x + 2, candle.y + 94], [candle.x + 2, candle.y + candle.h], [796, cY1 - 4],
  ];

  // Clean arched subterranean passage linking Laundry (x=206) flush into the west wall of Cellar (x=250)
  const laundryPassOuter = box(laundry.x + laundry.w, 826, 44, 66);
  const laundryPassInner = opening(laundry.x + laundry.w, 836, 44, 52, "round");

  parts.push(
    shape(notchedBox(laundry.x - 8, laundry.y - 8, laundry.w + 16, laundry.h + 16, 4), "masonry", PAL.stoneShd, "brick"),
    shape(laundryPassOuter, "masonry", PAL.stoneShd, "brick"),
    shape(cavOuter, "masonry", PAL.stoneShd, "cross"),
    shape(stairOuter, "masonry", PAL.stoneShd, "brick"),
    shape(notchedBox(candle.x - 8, candle.y - 8, candle.w + 16, candle.h + 16, 4), "masonry", PAL.stoneMid, "brick"),
    // Unified cutaway chamber cavities (deep Prussian blue in Blueprint with crisp WHITE labels!)
    shape(box(laundry.x, laundry.y, laundry.w, laundry.h), "cutaway", null, null),
    shape(cavInner, "cutaway", null, null),
    shape(laundryPassInner, "cutaway", null, null),
    shape(stairInner, "cutaway", null, null),
    shape(box(candle.x, candle.y, candle.w, candle.h), "cutaway", null, null),
    // Subterranean masonry retaining wall lining the west end of the cavern (broken cleanly at Laundry doorway)
    shape(box(cX0 - 6, cY0, 12, 156), "masonry", PAL.stoneMid, "brick"),
    shape(box(cX0 - 6, 888, 12, cY1 - 888), "masonry", PAL.stoneMid, "brick"),
    line([[cX0 + 4, cY1 - 4], [796, cY1 - 4]], 1.8, "deck"),
    line([[candle.x - 4, candle.y + candle.h + 2], [candle.x + candle.w + 6, candle.y + candle.h + 2]], 1.8, "deck"),
  );

  return group(parts);
}

// Layer 3: Original Nine-Room White House Core, Front Porch, Three-Car Garage & Helical Stair.
function drawOriginalHouseAndGarage() {
  const parts = [];
  const { garage, house } = PLAN;

  // 1. Three-Car Garage (west of the porch, x: 30..216, y: 504..636)
  const gRoof = [
    [garage.x - 10, garage.y],
    [garage.x + 22, garage.y - 32],
    [garage.x + garage.w - 22, garage.y - 32],
    [garage.x + garage.w + 10, garage.y],
  ];
  parts.push(
    shape(gRoof, "roof", PAL.tileRoof, "horizontal"),
    shape(box(garage.x, garage.y, garage.w, garage.h), "masonry", PAL.clapLit, null),
    shape(box(garage.x + 7, garage.y + 8, garage.w - 14, garage.h - 10), "cutaway", null, null),
    line([[garage.x + 62, garage.y + 8], [garage.x + 62, garage.y + 42]], 0.9, "wall"),
    line([[garage.x + 122, garage.y + 8], [garage.x + 122, garage.y + 42]], 0.9, "wall"),
    line([[garage.x, GROUND_Y], [garage.x + garage.w, GROUND_Y]], 2.0, "deck"),
  );

  // 2. Original White Clapboard House Core (nine rooms on the first day)
  const [ax, ay] = house.apex;
  const hx0 = house.x0, hx1 = house.x1, ey = house.eavesY;
  parts.push(
    shape(box(356, 354, 24, 54), "masonry", PAL.hearthBrick, "brick"),
    shape(box(352, 349, 32, 6), "masonry", PAL.stoneLit, null),
  );

  // Front Porch (x: 240..288, y: 546..636)
  parts.push(
    shape([[234, 558], [288, 536], [288, 545], [234, 566]], "roof", PAL.tileRoof, null),
    shape(box(240, 564, 5, 60), "masonry", PAL.clapLit, null),
    shape(box(262, 556, 4.5, 68), "masonry", PAL.clapShd, null),
    shape(box(238, 622, 50, 14), "masonry", PAL.stoneMid, "brick"),
    shape(box(226, 629, 14, 7), "masonry", PAL.stoneShd, null),
    inkBars([
      [[244, 598], [288, 598]],
      ...times(6, (i) => [[248 + i * 7, 598], [248 + i * 7, 622]]),
    ], 1.15),
  );

  // Main clapboard house exterior envelope & pitched gable roof
  const houseShell = [
    [hx0 - 6, GROUND_Y], [hx0 - 6, ey], [ax, ay], [hx1 + 6, ey], [hx1 + 6, GROUND_Y],
  ];
  const gableRoof = [
    [hx0 - 16, ey + 3], [hx0 - 16, ey - 4], [ax, ay - 9], [hx1 + 16, ey - 4], [hx1 + 16, ey + 3], [ax, ay + 1],
  ];
  const gableCourses = times(8, (i) => {
    const y = ay + 14 + i * 9;
    const frac = (y - ay) / (ey - ay);
    return [[ax - (ax - hx0) * frac + 6, y], [ax + (hx1 - ax) * frac - 6, y]];
  });
  parts.push(
    shape(houseShell, "masonry", PAL.clapLit, null),
    shape(gableRoof, "roof", PAL.tileRoof, "diagonal"),
    bars(gableCourses, 0.75, PAL.clapLine),
    // Boarded gable louver window
    shape(box(410, 378, 28, 32), "masonry", PAL.stoneMid, null),
    shape(box(414, 382, 20, 24), "interior", PAL.stoneDk, null),
    inkBars([[[410, 388], [438, 386]], [[410, 396], [438, 398]], [[410, 405], [438, 403]]], 1.8),
  );

  // Floor slab decks & interior room partitions (clean cutaway cavities)
  const roomRects = [
    ...Object.values(house.roomsDown).map(([x0, x1]) => [x0, house.f1Top, x1 - x0, house.f1Floor - house.f1Top]),
    ...Object.values(house.roomsUp).map(([x0, x1]) => [x0, house.f2Top, x1 - x0, house.f2Floor - house.f2Top]),
  ];
  for (const [rx, ry, rw, rh] of roomRects) {
    parts.push(shape(box(rx, ry, rw, rh), "cutaway", null, null));
  }
  const [px0, px1] = house.roomsDown.pantry;
  parts.push(shape(box(px0, house.f1Top, px1 - px0, house.f1Floor - house.f1Top), "cutaway", null, "cross"));

  // Open interior doorway passages through ground-floor and 2nd-floor partition walls so routes walk through real doors!
  const doorXsDown = [284, 344, 456, 558, 596, 672, 712];
  for (const dx of doorXsDown) {
    parts.push(shape(box(dx, GROUND_Y - 38, 10, 38), "cutaway", null, null));
  }
  const doorXsUp = [382, 486, 548, 648];
  for (const dx of doorXsUp) {
    parts.push(shape(box(dx, house.f2Floor - 34, 10, 34), "cutaway", null, null));
  }

  // Floor structural beams
  parts.push(
    line([[hx0 - 6, house.f2Top], [hx1 + 6, house.f2Top]], 2.0, "deck"),
    line([[hx0 - 6, house.f1Top - 2], [hx1 + 6, house.f1Top - 2]], 2.2, "deck"),
    line([[hx0 - 6, GROUND_Y], [hx1 + 6, GROUND_Y]], 2.4, "deck"),
  );

  // 3. Helical Winding Staircase rising cleanly out of Butler's Pantry into Attic
  // Style-native ink (`tint: null` on pen) + outlined masonry treads -> crisp across Folio, Blueprint, AND Ink!
  const axisPts = smooth([
    [581, 614], [581, 554], [581, 492], [586, 434], [612, 392], [652, 354], [672, 312], [676, 276],
  ], 8);
  parts.push(
    shape([[576, 378], [620, 396], [620, 428], [576, 428]], "cutaway", null, "diagonal"),
    ...times(28, (i) => {
      const t = i / 28;
      const { at: [cx, cy] } = P.along(axisPts, t);
      const ang = i * 0.62;
      const radX = 11 + 13 * Math.max(0, (t - 0.34) / 0.66);
      const x1 = cx + Math.cos(ang) * radX;
      const y1 = cy + Math.sin(ang) * 4.2;
      const x2 = cx + Math.cos(ang + 0.56) * radX;
      const y2 = cy + Math.sin(ang + 0.56) * 4.2;
      return shape([[cx, cy], [x1, y1], [x2, y2], [x2, y2 + 3.4], [x1, y1 + 3.4]], "masonry", i % 2 ? PAL.timberLit : PAL.stoneLit, null);
    }),
    // Style-native c.pen spine & outer spiral handrail (NO tint -> crisp white in Blueprint, black in Ink!)
    pen(axisPts, 3.2, { press: [1, 1], curved: false }),
    pen(
      times(28, (i) => {
        const t = i / 28;
        const { at: [cx, cy] } = P.along(axisPts, t);
        const radX = 11 + 13 * Math.max(0, (t - 0.34) / 0.66);
        return [cx + Math.cos(i * 0.62) * radX, cy - 5];
      }),
      1.35,
      { press: [0.9, 0.9] },
    ),
    // Attic floor stairwell landing aperture
    shape(box(654, 272, 46, 6), "masonry", PAL.timberMid, null),
  );

  // Exterior masonry foundation apron beneath original house & garage, with crisp Cellar access stair shaft under Side door!
  parts.push(
    shape(box(282, GROUND_Y, 392, 34), "masonry", PAL.stoneMid, "brick"),
    shape(box(704, GROUND_Y, 18, 34), "masonry", PAL.stoneMid, "brick"),
    // Open Cellar stair throat descending beneath Side door (x=674..704) directly into Cellar cavern ceiling!
    shape(box(674, GROUND_Y, 30, 56), "cutaway", null, null),
    line([[689, GROUND_Y + 4], [689, 704]], 1.4, "stair"),
    shape(box(28, GROUND_Y, 190, 26), "masonry", PAL.stoneShd, "brick"),
  );

  return group(parts);
}

module.exports = {
  PAL,
  PLAN,
  GROUND_Y,
  bars,
  inkBars,
  notchedBox,
  drawTitlePlaque,
  drawWoodlandGroves,
  drawGroundAndRiver,
  drawExpandedWingsShell,
  drawOriginalHouseAndGarage,
};
