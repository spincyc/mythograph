// Archival museum-print coastal & cliff architectural elevation of Whitby Harbour (dracula-whitby, standard: 3).
// Renders cleanly in Folio, Blueprint (Relief), and Ink:
// - horizon: 960 (zero dark night-sky or storm-cloud backdrop)
// - style-native tint: null on ALL text-bearing cliffs, water, buildings, roofs, and title plaque
// - East Town cottage quay terminates cleanly at the west abutment of Swing Bridge (ZERO truss overlap!)
// - West Quay sweeps flush into the east/right Swing Bridge abutment (smooth continuous harbour S-curve!)
// - solid engraved stepped masonry 199 Church Steps with handrail stopping flush at cliff rim
// - rebalanced vertical composition with generous Abbey sky headroom and sleek bottom plinth
// - strictly reference-only at rest (sOf = 0, zero cartoon figures, zero Demeter wreck/dog dioramas)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, box, ring, arc, times, shape, line, opening, stairs, battlement } = K;
const { facet, pen, strokes, shadow, joined, diamond } = P;

// Subtle archival Folio pigments ONLY for small non-text architectural accents (Whitby red pantile
// cottage roofs, beacon lenses, timber churchyard seat, cliff hawthorn scrub, brass plaque pins).
const ACC = {
  pantile: "#b86748",
  pantileDk: "#944e34",
  wood: "#8c6642",
  gold: "#d8aa4c",
  beacon: "#f2d680",
  shrubMd: "#718a69",
  shrubDk: "#587052",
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

// Low wind-sheared gnarled Yorkshire cliff hawthorn/hedgerow (hugs cliff ground, zero lollipop shape!).
function cliffScrub(x, y, w, h, seed) {
  const b1 = rough(
    smooth([[x - w * 0.52, y], [x - w * 0.46, y - h * 0.66], [x - w * 0.08, y - h * 0.88], [x + w * 0.36, y - h * 0.68], [x + w * 0.52, y]], 8, false),
    { amp: 2.0, seed, levels: 1 },
  );
  const b2 = rough(
    smooth([[x - w * 0.24, y], [x - w * 0.16, y - h * 0.78], [x + w * 0.18, y - h * 0.96], [x + w * 0.46, y - h * 0.52], [x + w * 0.36, y]], 8, false),
    { amp: 1.8, seed: seed + 1, levels: 1 },
  );
  return group(
    facet([...b1, [x - w * 0.52, y]], ACC.shrubDk, false),
    facet([...b2, [x - w * 0.24, y]], ACC.shrubMd, false),
    pen(b1, 0.65, { press: [0.8, 0.8], curved: false }),
    pen(b2, 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Layer 1: Distant Yorkshire Headland (Kettle Ness), North Sea, Reef, Twin Harbour Piers & Esk Basin.
function drawSeaAndHarbour() {
  const parts = [];

  // Distant Yorkshire coastal headland (Kettle Ness / Sandsend cliff) with soft sculpted slope contours
  // (ZERO abrupt vertical shadow cut!).
  const farHeadland = smooth(
    [[14, 372], [84, 378], [162, 396], [234, 434], [304, 484], [362, 538], [412, 566]],
    16,
  );
  const headlandShade = [
    ...smooth([[158, 396], [228, 432], [298, 482], [358, 536], [410, 566]], 12),
    [296, 566],
    ...smooth([[256, 524], [210, 472], [158, 396]], 8),
  ];
  parts.push(
    shape([...farHeadland, [14, 566]], "masonry", null, "horizontal"),
    shadow(headlandShade, false),
    pen(farHeadland, 0.9, { press: [0.9, 0.9] }),
    strokes([
      [[86, 398], [128, 458]], [[146, 412], [186, 474]], [[204, 444], [244, 502]],
    ], 0.55),
  );

  // Open North Sea & Esk Harbour basin (organic curved waterline extending smoothly under Swing Bridge)
  const seaTop = smooth(
    [
      [14, 564], [120, 562], [240, 568], [360, 578], [486, 594],
      [620, 610], [780, 620], [960, 626], [1140, 636], [1280, 646], [1386, 654],
    ],
    22,
  );
  const seaPoly = [...seaTop, [1386, 846], [14, 846]];
  parts.push(
    shape(seaPoly, "water", null, "wave"),
    pen(seaTop, 1.0, { press: [0.9, 0.9] }),
    strokes([
      [[34, 602], [148, 602]], [[74, 632], [198, 632]], [[216, 616], [344, 616]],
      [[404, 644], [520, 644]], [[604, 682], [758, 682]], [[704, 656], [890, 656]],
      [[836, 704], [1016, 704]], [[964, 672], [1096, 672]],
    ], 0.65),
  );

  // Submerged & awash coastal reef (whitby-reef, x=64..166, y=550..584) + iron channel bell-buoy
  const reefPts = smooth([[64, 576], [90, 560], [114, 554], [144, 562], [166, 576], [138, 586], [92, 586]], 10, true);
  parts.push(
    shape(reefPts, "foundation", null, "cross"),
    pen([...reefPts, reefPts[0]], 0.95, { press: [0.9, 0.9], curved: false }),
    shape([[108, 558], [114, 538], [120, 558]], "metal", null, null),
    shape(ring(114, 542, 3.2, 3.2, 8), "metal", ACC.gold, null),
  );

  // Twin Dressed-Stone Harbour Piers & Fluted Lighthouses (whitby-piers, x=194..406)
  parts.push(
    shape([[194, 586], [202, 554], [258, 554], [266, 586]], "masonry", null, "brick"),
    shape([[221, 554], [225, 484], [241, 484], [245, 554]], "masonry", null, "horizontal"),
    shape(box(219, 478, 28, 6), "masonry", null, null),
    shape(box(225, 462, 16, 16), "glass", ACC.beacon, null),
    shape(arc(233, 462, 10, 8, 180, 360, 8), "roof", null, null),
    shape([[336, 594], [344, 566], [398, 566], [406, 594]], "masonry", null, "brick"),
    shape([[359, 566], [363, 508], [377, 508], [381, 566]], "masonry", null, "horizontal"),
    shape(box(357, 502, 26, 6), "masonry", null, null),
    shape(box(362, 488, 16, 14), "glass", ACC.beacon, null),
    shape(arc(370, 488, 9, 7, 180, 360, 8), "roof", null, null),
  );

  return group(parts);
}

// Layer 2: Towering Yorkshire East Cliff, Tate Hill Pier & Sands, St. Mary's Churchyard,
// Whitby Abbey Ruin, Solid Stepped 199 Church Steps, Old Town Cottages & Clean-Spanning Swing Bridge.
function drawEastCliffAndTown() {
  const parts = [];

  // Massive stratified Yorkshire East Cliff headland (x=470..1386, y=346..668 — generous headroom in desktop zoom!)
  const cliffEdge = [
    [470, 628], [490, 568], [504, 504], [516, 440], [526, 382], [536, 346],
  ];
  const cliffTop = [...cliffEdge, [1386, 346]];
  const cliffBase = [
    [1386, 658], [1240, 646], [1072, 636], [900, 634], [710, 630], [570, 632], [470, 628],
  ];
  const cliffStratum = smooth(
    [[509, 492], [640, 482], [780, 494], [960, 478], [1160, 488], [1386, 482]],
    26,
  );
  parts.push(
    shape([...cliffTop, ...cliffBase], "foundation", null, "diagonal"),
    shape([...cliffStratum, ...cliffBase, [490, 568], [504, 504]], "foundation", null, "horizontal"),
    pen(cliffTop, 1.45, { press: [1, 1], curved: false }),
    strokes([
      [[542, 366], [532, 456]], [[574, 370], [562, 468]], [[608, 388], [596, 488]],
      [[524, 474], [514, 562]], [[558, 494], [546, 584]], [[644, 404], [632, 502]],
    ], 0.7),
  );

  // Tate Hill Pier & curved sandy foreshore at the foot of East Cliff (whitby-tate-hill)
  const sandBar = smooth([[454, 628], [504, 618], [566, 616], [622, 626], [640, 638], [560, 642], [470, 638]], 12, true);
  parts.push(
    shape(sandBar, "masonry", null, "horizontal"),
    shape(box(492, 612, 94, 12), "masonry", null, "brick"),
    pen([[492, 612], [586, 612]], 1.2, { press: [1, 1], curved: false }),
    strokes([[[508, 612], [508, 606]], [[540, 612], [540, 606]], [[572, 612], [572, 606]]], 1.8),
  );

  // ── EAST CLIFF CROWN (y=346): THE SEAT, ST. MARY'S CHURCH & CHURCHYARD, WHITBY ABBEY ──
  // 1. The Seat on George Canon's flat tombstone (whitby-seat)
  parts.push(
    shape(box(548, 340, 54, 6), "masonry", null, null),
    shape(box(556, 328, 38, 6), "masonry", ACC.wood, null),
    shape(box(558, 334, 4, 6), "masonry", ACC.wood, null),
    shape(box(588, 334, 4, 6), "masonry", ACC.wood, null),
    pen([[556, 326], [594, 326]], 1.2, { press: [1, 1], curved: false }),
  );

  // 2. St. Mary's Church & Churchyard Headstones (whitby-st-marys)
  parts.push(
    shape(box(642, 246, 50, 100), "masonry", null, "brick"),
    battlement(638, 246, 58, { h: 8, n: 4, tint: null }),
    shape(opening(659, 266, 16, 26, "round"), "glass", null, null),
    shape(opening(659, 304, 16, 24, "round"), "glass", null, null),
    shape(box(692, 286, 128, 60), "masonry", null, "brick"),
    shape([[688, 286], [710, 260], [808, 260], [826, 286]], "roof", null, "horizontal"),
    ...times(5, (i) => shape(opening(702 + i * 22, 300, 12, 24, "round"), "glass", null, null)),
    shape(box(740, 316, 26, 30), "masonry", null, null),
    shape(opening(747, 324, 12, 22, "round"), "cutaway", null, null),
    shape(box(536, 340, 354, 6), "masonry", null, "brick"),
  );

  const stones = [
    [606, 326, 7, 14], [618, 328, 6, 12], [630, 324, 7, 16],
    [834, 326, 7, 14], [846, 322, 6, 18], [858, 328, 7, 12], [870, 326, 6, 14],
  ].map(([gx, gy, gw, gh]) => opening(gx, gy, gw, gh, "round"));
  parts.push(
    facet(joined(stones), "#d6cbb2", false),
    ...stones.map((s) => pen(s, 0.7, { press: [0.8, 0.8], curved: false })),
  );

  // 3. Whitby Abbey Gothic Ruin (whitby-abbey-ruin, x=962..1274, y=174..346 — fits cleanly inside desktop journey zoom!)
  parts.push(
    shape(box(962, 278, 24, 68), "masonry", null, "brick"),
    shape(box(1000, 252, 22, 94), "masonry", null, "brick"),
    shape(
      [
        [1030, 346], [1030, 228], [1052, 202], [1074, 228], [1074, 240],
        [1110, 240], [1118, 214], [1194, 214], [1204, 192], [1230, 174],
        [1256, 192], [1264, 222], [1264, 346],
      ],
      "masonry",
      null,
      "brick",
    ),
    ...times(5, (i) => {
      const ax = 1044 + i * 36;
      return group(
        shape(opening(ax, 286, 24, 58, "pointed"), "cutaway", null, null),
        shape(opening(ax + 3, 252, 18, 26, "pointed"), "cutaway", null, null),
        pen(opening(ax, 286, 24, 58, "pointed"), 0.85, { press: [0.9, 0.9], curved: false }),
      );
    }),
    shape(opening(1216, 208, 10, 40, "pointed"), "cutaway", null, null),
    shape(opening(1229, 196, 11, 52, "pointed"), "cutaway", null, null),
    shape(opening(1243, 208, 10, 40, "pointed"), "cutaway", null, null),
    strokes([
      [[1040, 230], [1040, 346]], [[1112, 240], [1112, 346]],
      [[1194, 214], [1194, 346]], [[1258, 198], [1258, 346]],
    ], 0.85),
    cliffScrub(922, 346, 46, 22, 31),
    cliffScrub(1306, 346, 52, 24, 32),
  );

  // ── 199 CHURCH STEPS: SOLID STEPPED MASONRY STAIRWAY (cleanly clears cottages at foot & stops flush at y=346!) ──
  parts.push(
    shape([[792, 346], [810, 346], [946, 616], [946, 624], [916, 624], [792, 382]], "masonry", null, "brick"),
    stairs(800, 414, 34, 68, 6, { tint: null, flip: true, solid: true }),
    shape(box(832, 412, 12, 8), "masonry", null, null),
    stairs(842, 480, 34, 66, 6, { tint: null, flip: true, solid: true }),
    shape(box(874, 478, 12, 8), "masonry", null, null),
    stairs(884, 546, 34, 66, 6, { tint: null, flip: true, solid: true }),
    shape(box(916, 544, 12, 8), "masonry", null, null),
    stairs(924, 616, 26, 70, 6, { tint: null, flip: true, solid: true }),
    // Diagonal handrail starting strictly flush at East Cliff rim [808, 346] down to open Church Street landing [948, 614]!
    pen([[808, 346], [948, 614]], 1.15, { press: [1, 1], curved: false }),
  );

  // ── EAST SIDE OLD TOWN COTTAGES ALONG CHURCH STREET (cleanly between Church Steps foot x=954 & bridge x=1072!) ──
  const cottages = [
    [954, 570, 28, 54, 15, true],
    [982, 558, 30, 66, 18, false],
    [1012, 564, 28, 60, 16, true],
    [1040, 554, 30, 70, 19, false],
  ];
  for (const [cx, cy, cw, ch, rh, alt] of cottages) {
    parts.push(
      shape(box(cx, cy, cw, ch), "masonry", null, "brick"),
      shape([[cx - 2, cy], [cx + cw * 0.5, cy - rh], [cx + cw + 2, cy]], "roof", alt ? ACC.pantile : ACC.pantileDk, null),
      shape(box(cx + cw * 0.72, cy - rh - 4, 5, 11), "masonry", null, null),
      shape(box(cx + 5, cy + 12, 7, 11), "glass", null, null),
      shape(box(cx + cw - 12, cy + 12, 7, 11), "glass", null, null),
      shape(box(cx + cw * 0.5 - 4, cy + ch - 18, 8, 18), "cutaway", null, null),
    );
  }
  // Church Street stone quay ends strictly FLUSH at x=1072 (ZERO overlap onto Swing Bridge truss!)
  parts.push(
    shape(box(636, 624, 436, 16), "masonry", null, "horizontal"),
    line([[636, 624], [1072, 624]], 1.8, "deck"),
  );

  // ── VICTORIAN SWING BRIDGE OVER THE ESK (whitby-bridge, x=1072..1234, clean open span!) ──
  parts.push(
    // West abutment (flush with East Town quay at x=1072), central turntable pier, East abutment (flush with West Quay at x=1234)
    shape(box(1062, 624, 20, 68), "masonry", null, "brick"),
    shape(box(1140, 636, 26, 66), "masonry", null, "brick"),
    shape(box(1224, 624, 20, 68), "masonry", null, "brick"),
    // Iron bridge roadway deck & lattice truss strictly spanning x=1072..1234
    shape(box(1072, 624, 162, 12), "metal", null, "horizontal"),
    pen([[1072, 608], [1234, 608]], 1.2, { press: [1, 1], curved: false }),
    pen([[1072, 624], [1234, 624]], 1.35, { press: [1, 1], curved: false }),
    strokes(
      times(11, (i) => {
        const bx = 1076 + i * 14;
        return [
          [[bx, 608], [bx, 624]],
          [[bx, 624], [bx + 14, 608]],
          [[bx, 608], [bx + 14, 624]],
        ];
      }).flat(),
      0.65,
    ),
  );

  // ── WHITBY RAILWAY TERMINUS & EAST BANK ABUTMENT (x=1244..1386) ──
  parts.push(
    shape(box(1244, 636, 142, 66), "masonry", null, "brick"),
    shape(box(1258, 608, 114, 48), "masonry", null, "brick"),
    shape([[1254, 608], [1315, 582], [1376, 608]], "roof", null, "horizontal"),
    shape(opening(1272, 620, 38, 36, "round"), "cutaway", null, null),
    shape(opening(1320, 620, 38, 36, "round"), "cutaway", null, null),
    pen(opening(1272, 620, 38, 36, "round"), 0.9, { press: [0.9, 0.9], curved: false }),
    pen(opening(1320, 620, 38, 36, "round"), 0.9, { press: [0.9, 0.9], curved: false }),
  );

  return group(parts);
}

// Layer 3: West Cliff Foreground Bluff, Royal Crescent Terrace & Curved West Quay sweeping FLUSH into East Swing Bridge Abutment!
function drawWestCliffAndQuay() {
  const parts = [];

  // Rebalanced foreground geological bluff & curved West Quay ramp rising FLUSH into the right abutment [1234, 632]
  // (sleek bottom bedrock plinth — eliminates dead bottom 20% rock band!)
  const westProfile = [
    [14, 750], [414, 750], [434, 756], [504, 798],
    [700, 796], [920, 776], [1086, 738], [1186, 678], [1234, 632], [1262, 632], [1282, 678], [1386, 678],
  ];
  const westDeep = [
    [14, 868], [340, 860], [680, 870], [1040, 856], [1386, 862], [1386, 946], [14, 946],
  ];
  parts.push(
    shape([...westProfile, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shape(westDeep, "foundation", null, "cross"),
    pen(westProfile, 1.45, { press: [1, 1], curved: false }),
    // West Quay roadway deck sweeping seamlessly along the harbourside straight into the right bridgehead [1234, 626]!
    line(smooth([[504, 798], [700, 796], [920, 776], [1086, 738], [1186, 678], [1234, 628]], 18), 2.0, "deck"),
    stairs(422, 798, 82, 46, 7, { tint: null, flip: true, solid: true }),
    pen([[422, 750], [504, 796]], 1.0, { press: [1, 1], curved: false }),
  );

  // Royal Crescent Georgian Terrace on West Cliff (whitby-crescent, x=32..236, y=648..750)
  parts.push(
    shape(box(32, 650, 204, 100), "masonry", null, "brick"),
    shape([[28, 650], [44, 630], [224, 630], [240, 650]], "roof", null, "horizontal"),
    ...times(4, (i) => shape(box(52 + i * 50, 616, 12, 18), "masonry", null, null)),
    ...times(6, (col) => {
      const wx = 44 + col * 32;
      return group(
        shape(box(wx, 664, 14, 18), "glass", null, null),
        shape(box(wx, 690, 14, 20), "glass", null, null),
        col % 2 === 0
          ? shape(opening(wx, 722, 14, 28, "round"), "cutaway", null, null)
          : shape(box(wx, 722, 14, 18), "glass", null, null),
      );
    }),
    pen([[236, 740], [416, 740]], 1.0, { press: [1, 1], curved: false }),
    strokes(times(14, (i) => [[244 + i * 13, 740], [244 + i * 13, 750]]), 0.7),
    pen([[346, 750], [346, 714]], 1.3, { press: [1, 1], curved: false }),
    shape(box(342, 706, 8, 9), "glass", ACC.beacon, null),
    cliffScrub(276, 750, 44, 18, 41),
  );

  return group(parts);
}

function scene() {
  return group(
    drawSeaAndHarbour(),
    drawEastCliffAndTown(),
    drawWestCliffAndQuay(),
    titlePlaque(34, 32, 360, 86),
  );
}

module.exports = { scene };
