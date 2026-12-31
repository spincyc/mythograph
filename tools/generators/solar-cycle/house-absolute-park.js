// Upper surface parkland of House Absolute (y = 0..278) in Mythograph's shared
// archival museum-print elevation standard (Folio, Blueprint, Ink):
// Open style-native sky, engraved celestial emblems, museum title plaque,
// perspective-engineered garden hills, undulating botanical groundline,
// organic multi-lobed parkland trees (ZERO lollipop discs!), Plum Grove & Marble Monument,
// Living Oak Gate of Trees, Green Room pavilions, Forgotten Orchard, Garden River &
// Nenuphar Pavilion, Vatic Fountain, Thiasus Amphitheater, and Blue Chalcedony Obelisk.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, groundY, drawTitlePlaque, sculptedTree, poplar, marbleMonument } = require("./house-absolute-pal");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shape, opening } = K;
const { facet, pen, strokes } = P;

// Open style-native sky with restrained engraved celestial emblems (dying crimson sun & green quarter-moon)
// plus the engraved chamfered museum title plaque (top-right).
function drawSkyAndCelestialEmblems() {
  const sx = 72, sy = 76, sr = 24;
  const mx = 948, my = 66, mr = 16;
  const sunRays = times(12, (i) => {
    const a = (i / 12) * Math.PI * 2;
    return [
      [sx + Math.cos(a) * (sr + 3), sy + Math.sin(a) * (sr + 3)],
      [sx + Math.cos(a) * (sr + (i % 2 === 0 ? 11 : 6.5)), sy + Math.sin(a) * (sr + (i % 2 === 0 ? 11 : 6.5))],
    ];
  });
  const sunRim = ring(sx, sy, sr, sr, 24);
  const moonCrescent = P.crescent(mx, my, mr, 0.36, 20);

  return group(
    shape(sunRim, "glass", PAL.sunDisc, null),
    facet(ring(sx - 3, sy - 3, sr * 0.64, sr * 0.64, 18), PAL.sunCore, false),
    pen([...sunRim, sunRim[0]], 1.0, { press: [0.9, 0.9], curved: false }),
    strokes(sunRays, 0.65, PAL.stoneDk),
    shape(moonCrescent, "interior", PAL.moonDisc, null),
    pen([...moonCrescent, moonCrescent[0]], 0.95, { press: [0.9, 0.9], curved: false }),
    drawTitlePlaque(),
  );
}

// Distant perspective-engineered rolling garden hills, cypress/poplar avenues & hillside doors.
function drawDistantParklandHills() {
  const farHill = smooth(
    [
      [0, 232], [110, 214], [230, 224], [350, 210], [490, 220], [630, 208],
      [780, 222], [920, 206], [1070, 224], [1220, 208], [1340, 216], [1400, 210],
    ],
    24,
  );
  const midHill = smooth(
    [
      [0, 240], [140, 228], [280, 235], [430, 226], [590, 236], [740, 229],
      [890, 222], [1030, 238], [1180, 228], [1300, 220], [1400, 225],
    ],
    24,
  );
  const poplarSpots = [
    [30, 228, 28], [50, 225, 22], [220, 226, 24], [364, 224, 26], [380, 226, 20],
    [548, 230, 24], [666, 226, 24], [836, 222, 27], [854, 220, 22], [936, 222, 25],
    [956, 226, 21], [1222, 224, 26], [1242, 220, 22], [1362, 220, 28], [1380, 222, 22],
  ];
  const hillDoor = (dx, dy, w = 10, h = 14, seg = 8) =>
    group(
      shape(
        arc(dx, dy - h * 0.52, w * 0.68, h * 0.56, 180, 360, seg + 1).concat([[dx + w * 0.68, dy], [dx - w * 0.68, dy]]),
        "masonry",
        PAL.stoneMid,
        null,
      ),
      shape(
        arc(dx, dy - h * 0.5, w * 0.46, h * 0.48, 180, 360, seg).concat([[dx + w * 0.46, dy], [dx - w * 0.46, dy]]),
        "cutaway",
        PAL.hallCream,
        null,
      ),
    );
  return group(
    shape([...farHill, [1400, 278], [0, 278]], "interior", PAL.hillFar, null),
    pen(farHill, 0.75, { press: [0.8, 0.8] }),
    shape([...midHill, [1400, 278], [0, 278]], "interior", PAL.hillMid, null),
    pen(midHill, 0.85, { press: [0.85, 0.85] }),
    ...poplarSpots.map(([px, py, ph], i) => poplar(px, py, { h: ph, w: 5.0, tint: PAL.leafDk, lit: PAL.leafMd, seed: 40 + i * 7 })),
    hillDoor(984, 248, 10, 14, 7),
    hillDoor(1018, 254, 14, 17, 9),
    hillDoor(1190, 252, 13, 16, 10),
    hillDoor(1224, 246, 9, 13, 8),
    marbleMonument(918, 232, 0.3),
    marbleMonument(1204, 234, 0.28),
  );
}

// Undulating botanical surface turf cresting over the buried imperial palace.
function drawSurfaceGroundLine() {
  const xs = times(71, (i) => i * 20);
  const top = xs.map((x) => [x, groundY(x)]);
  const midBand = xs.map((x, i) => [x, groundY(x) + 12 + Math.cos(i * 0.7) * 2.2]);
  const rootEdge = rough(
    xs.map((x, i) => [x, groundY(x) + 21 + Math.sin(i * 1.4) * 2.8]),
    { amp: 2.2, seed: 61, levels: 1, closed: false },
  );
  const rnd = dice(73);
  const roots = times(28, (i) => {
    const rx = 28 + i * 48 + rnd(-10, 10);
    if ((rx > 68 && rx < 168) || (rx > 896 && rx < 1012)) return null;
    const ry = groundY(rx) + 18;
    const len = rnd(9, 18);
    return pen([[rx, ry], [rx + rnd(-3, 3), ry + len * 0.55], [rx + rnd(-5, 5), ry + len]], 0.8, {
      tint: PAL.barkMd,
    });
  }).filter(Boolean);

  return group(
    shape([...top, ...rootEdge.slice().reverse()], "foundation", PAL.barkMd, "horizontal"),
    shape([...top, ...midBand.slice().reverse()], "interior", PAL.leafDk, null),
    facet(ribbon(top, 4.2, 4.2), PAL.leafLt, false),
    pen(top, 1.35, { press: [1, 1] }),
    // White-pebble processional garden walks along left and right meadow crests
    shape(
      ribbon(
        smooth([[24, groundY(24) + 3], [130, groundY(130) + 3], [260, groundY(260) + 3], [360, groundY(360) + 3]], 16),
        4.4,
        3.6,
      ),
      "masonry",
      PAL.stoneLit,
      null,
    ),
    shape(
      ribbon(
        smooth([[836, groundY(836) + 3], [928, groundY(928) + 3], [1038, groundY(1038) + 4], [1166, groundY(1166) + 4]], 16),
        3.8,
        3.4,
      ),
      "masonry",
      PAL.stoneLit,
      null,
    ),
    ...roots,
  );
}

// Surface architectural & garden landmarks across the parkland crest.
function drawSurfaceParkLandmarks() {
  // 1. GROVE OF FLOWERING PLUMS & MONUMENTAL WHITE STATUE (multi-lobed asymmetrical plum trees!)
  const gyPlum = groundY(144);
  // One continuous garden. The end of the rule sits above the grove
  // where the procession enters, not at the small marker by the fountain.
  const gardenRule = group(
    K.line([[147, 111], [147, 102], [412, 102]], 0.85),
    K.line([[660, 102], [1000, 102], [1000, 111]], 0.85),
  );
  const plumGrove = group(
    sculptedTree(58, groundY(58) + 2, { h: 44, spread: 26, leaf: PAL.plumMid, lit: PAL.plumLit, shd: PAL.plumDk, seed: 101 }),
    sculptedTree(96, groundY(96) + 2, { h: 36, spread: 21, leaf: PAL.plumMid, lit: PAL.plumLit, shd: PAL.plumDk, seed: 107 }),
    sculptedTree(202, groundY(202) + 2, { h: 41, spread: 24, leaf: PAL.plumMid, lit: PAL.plumLit, shd: PAL.plumDk, seed: 113 }),
    sculptedTree(234, groundY(234) + 2, { h: 32, spread: 19, leaf: PAL.plumMid, lit: PAL.plumLit, shd: PAL.plumDk, seed: 119 }),
    marbleMonument(148, gyPlum + 2, 0.96),
  );

  // 2. LIVING OAK GATE OF TREES (x = 256..352) — cathedral-vaulted braided ancient oak boughs
  const gyGate = groundY(304);
  const gateOfTrees = group(
    shape([[256, gyGate + 4], [268, gyGate - 10], [278, gyGate + 4]], "roof", PAL.barkDk, null),
    shape([[352, gyGate + 4], [340, gyGate - 10], [330, gyGate + 4]], "roof", PAL.barkDk, null),
    shape(
      ribbon(smooth([[264, gyGate + 4], [267, gyGate - 26], [278, gyGate - 54], [304, gyGate - 72]], 8), 10, 5.0),
      "roof",
      PAL.barkDk,
      null,
    ),
    shape(
      ribbon(smooth([[344, gyGate + 4], [341, gyGate - 26], [330, gyGate - 54], [304, gyGate - 72]], 8), 10, 5.0),
      "roof",
      PAL.barkDk,
      null,
    ),
    shape(
      ribbon(smooth([[274, gyGate + 2], [276, gyGate - 34], [292, gyGate - 58], [312, gyGate - 62]], 8), 4.6, 2.2),
      "roof",
      PAL.barkMd,
      null,
    ),
    shape(
      ribbon(smooth([[334, gyGate + 2], [332, gyGate - 34], [316, gyGate - 58], [296, gyGate - 62]], 8), 4.6, 2.2),
      "roof",
      PAL.barkMd,
      null,
    ),
    shape(rough(ring(268, gyGate - 50, 21, 13, 10), { amp: 3.4, seed: 211, levels: 1 }), "interior", PAL.leafDk, null),
    shape(rough(ring(340, gyGate - 50, 21, 13, 10), { amp: 3.4, seed: 217, levels: 1 }), "interior", PAL.leafDk, null),
    shape(rough(ring(288, gyGate - 68, 27, 15, 11), { amp: 3.6, seed: 223, levels: 1 }), "interior", PAL.leafMd, null),
    shape(rough(ring(320, gyGate - 68, 27, 15, 11), { amp: 3.6, seed: 229, levels: 1 }), "interior", PAL.leafMd, null),
    shape(rough(ring(304, gyGate - 76, 33, 14, 12), { amp: 3.4, seed: 233, levels: 1 }), "interior", PAL.leafLt, null),
  );

  // 3. THE GREEN ROOM (Performers' Tent Meadow) — striped canvas pavilions & heliotrope dome tent
  const gyGreen = groundY(458);
  const stripedTent = (tx, ty, w, h, mainTint, stripeTint) =>
    group(
      shape([[tx - w * 0.5, ty], [tx - w * 0.42, ty - h * 0.42], [tx, ty - h], [tx + w * 0.42, ty - h * 0.42], [tx + w * 0.5, ty]], "masonry", mainTint, null),
      facet([[tx - w * 0.18, ty], [tx - w * 0.12, ty - h * 0.46], [tx, ty - h + 1], [tx + w * 0.12, ty - h * 0.46], [tx + w * 0.18, ty]], stripeTint, false),
      shape([[tx - w * 0.1, ty], [tx - w * 0.08, ty - h * 0.34], [tx + w * 0.08, ty - h * 0.34], [tx + w * 0.1, ty]], "interior", PAL.stoneDk, null),
      pen([[tx, ty - h], [tx, ty - h - 7]], 0.9, { press: [0.9, 0.9], curved: false }),
      shape([[tx, ty - h - 7], [tx + 8, ty - h - 5], [tx, ty - h - 3]], "roof", stripeTint, null),
    );
  const greenRoom = group(
    stripedTent(396, groundY(396) + 2, 34, 30, PAL.tentCream, PAL.tileRoof),
    stripedTent(526, groundY(526) + 2, 32, 28, PAL.tentCream, PAL.chalcedonyMid),
    shape(arc(462, gyGreen + 2, 34, 32, 180, 360, 14).concat([[496, gyGreen + 2], [428, gyGreen + 2]]), "roof", PAL.heliotropeMid, null),
    facet(arc(458, gyGreen + 2, 23, 27, 180, 360, 12).concat([[481, gyGreen + 2], [435, gyGreen + 2]]), PAL.heliotropeLit, false),
    shape(opening(454, gyGreen - 16, 16, 18, "round"), "interior", PAL.stoneDk, null),
    pen([[462, gyGreen - 30], [462, gyGreen - 39]], 1.0, { press: [0.9, 0.9], curved: false }),
    shape([[462, gyGreen - 39], [472, gyGreen - 36], [462, gyGreen - 33]], "roof", PAL.ochreGold, null),
    shape(box(494, gyGreen - 9, 16, 6), "roof", PAL.barkMd, null),
    shape(ring(499, gyGreen - 1, 3.6, 3.6, 10), "metal", PAL.ironMid, null),
    shape(ring(507, gyGreen - 1, 3.6, 3.6, 10), "metal", PAL.ironMid, null),
  );

  // 4. FORGOTTEN ORCHARD & HERB GARDEN (wide gnarled multi-lobed white-blossomed fruit trees!)
  const gyOrch = groundY(614);
  const orchard = group(
    sculptedTree(578, groundY(578) + 2, { h: 40, spread: 25, leaf: PAL.blossomLit, lit: PAL.hallCream, shd: PAL.blossomMid, seed: 301 }),
    sculptedTree(646, groundY(646) + 2, { h: 36, spread: 22, leaf: PAL.blossomLit, lit: PAL.hallCream, shd: PAL.blossomMid, seed: 311 }),
    shape(box(600, gyOrch - 6, 24, 4), "masonry", PAL.stoneLit, null),
    shape(box(604, gyOrch - 2, 4, 4), "masonry", PAL.stoneMid, null),
    shape(box(616, gyOrch - 2, 4, 4), "masonry", PAL.stoneMid, null),
    shape(box(628, gyOrch - 6, 10, 6), "masonry", PAL.stoneShd, null),
  );

  // 5. GARDEN RIVER & NENUPHAR PAVILION
  const gyRiv = groundY(746);
  const riverPoly = smooth(
    [
      [688, gyRiv - 4], [724, gyRiv - 2], [776, gyRiv - 3], [812, gyRiv - 5],
      [804, gyRiv + 8], [750, gyRiv + 12], [702, gyRiv + 9],
    ],
    10,
    true,
  );
  const gardenRiver = group(
    shape(riverPoly, "water", null, "wave"),
    pen(smooth([[706, gyRiv + 1], [748, gyRiv + 4], [794, gyRiv + 1]], 10), 0.75, { press: [0.8, 0.8] }),
    shape(box(780, gyRiv - 26, 28, 3.2), "masonry", PAL.stoneLit, null),
    shape([[776, gyRiv - 26], [794, gyRiv - 37], [812, gyRiv - 26]], "roof", PAL.tileRoof, null),
    shape(box(783, gyRiv - 23, 2.8, 22), "masonry", PAL.stoneMid, null),
    shape(box(802, gyRiv - 23, 2.8, 22), "masonry", PAL.stoneMid, null),
    shape([[726, gyRiv + 1], [734, gyRiv - 5], [746, gyRiv - 3.5], [758, gyRiv - 5], [764, gyRiv + 1], [754, gyRiv + 5], [736, gyRiv + 5]], "interior", PAL.plumLit, null),
  );

  // 6. LANDSCAPED GARDENS & VATIC FOUNTAIN
  const gyFnt = groundY(866);
  const landscapedGardens = group(
    shape(box(846, gyFnt - 3, 40, 5), "masonry", PAL.verdigrisMid, null),
    shape(box(854, gyFnt - 9, 24, 6), "masonry", PAL.stoneLit, null),
    strokes(
      [
        [[866, gyFnt - 9], [866, gyFnt - 32]],
        [[866, gyFnt - 9], [858, gyFnt - 24], [852, gyFnt - 12]],
        [[866, gyFnt - 9], [874, gyFnt - 24], [880, gyFnt - 12]],
        [[866, gyFnt - 18], [861, gyFnt - 28]],
        [[866, gyFnt - 18], [871, gyFnt - 28]],
      ],
      0.85,
      PAL.waterMid,
    ),
    sculptedTree(906, groundY(906) + 2, { h: 31, spread: 19, leaf: PAL.leafMd, lit: PAL.leafLt, shd: PAL.leafDk, seed: 407 }),
  );

  // 7. THIASUS NATURAL AMPHITHEATER — timber stage, proscenium columns & flanking chestnuts (stray slab removed!)
  const gyAmp = groundY(1096);
  const amphitheater = group(
    sculptedTree(970, groundY(970) + 2, { h: 45, spread: 27, leaf: PAL.leafMd, lit: PAL.leafLt, shd: PAL.leafDk, seed: 503 }),
    sculptedTree(1208, groundY(1208) + 2, { h: 42, spread: 25, leaf: PAL.leafMd, lit: PAL.leafLt, shd: PAL.leafDk, seed: 509 }),
    // Stepped timber stage & classical proscenium frame
    shape(box(1042, gyAmp - 7, 108, 9), "roof", PAL.barkMd, null),
    shape(box(1040, gyAmp - 10, 112, 3.2), "masonry", PAL.stoneLit, null),
    shape(box(1048, gyAmp - 46, 5, 36), "masonry", PAL.stoneMid, null),
    shape(box(1139, gyAmp - 46, 5, 36), "masonry", PAL.stoneMid, null),
    shape([[1044, gyAmp - 46], [1096, gyAmp - 55], [1148, gyAmp - 46], [1144, gyAmp - 42], [1048, gyAmp - 42]], "roof", PAL.amaranthMid, null),
    shape(box(1053, gyAmp - 42, 86, 32), "cutaway", PAL.hallCream, null),
    shape([[1053, gyAmp - 10], [1074, gyAmp - 28], [1096, gyAmp - 18], [1118, gyAmp - 32], [1139, gyAmp - 10]], "masonry", PAL.stoneMid, "diagonal"),
  );

  // Dotted profile of the later monument on the very site of the stage.
  const obelisk = group(
    K.line([[1076, 252], [1076, 246], [1084, 246], [1089, 186], [1096, 175],
      [1103, 186], [1108, 246], [1116, 246], [1116, 252], [1076, 252]], 1.8, "cable"),
    K.line([[1089, 186], [1103, 186]], 1.4, "cable"),
    K.line([[1034, 174], [1052, 208]], 0.85),
    K.line([[1107, 184], [1122, 159], [1136, 159]], 0.85),
    sculptedTree(1344, groundY(1344) + 2, { h: 39, spread: 23, leaf: PAL.leafMd, lit: PAL.leafLt, shd: PAL.leafDk, seed: 607 }),
    shape(opening(1324, groundY(1328) - 14, 12, 16, "round"), "interior", PAL.stoneDk, null),
  );

  return group(gardenRule, plumGrove, gateOfTrees, greenRoom, orchard, gardenRiver, landscapedGardens, amphitheater, obelisk);
}

module.exports = {
  drawSkyAndCelestialEmblems,
  drawDistantParklandHills,
  drawSurfaceGroundLine,
  drawSurfaceParkLandmarks,
};
