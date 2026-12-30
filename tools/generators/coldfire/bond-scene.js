// Archival museum-print three-volume, three-stratum architectural section for coldfire-bond (standard: 3).
// Features a dedicated left elevation datum column ("The heights" / "The surface" / "The depths"),
// split column mullions framing clean volume progression arrows, open architectural passage portals
// through Column I's stratum dividers for non-crossing tour transit, generous Column III spacing with
// dressed-stone river quay under Lasta, explicit pen-drawn ladder shafts (100% identical in SVG & Canvas2D),
// stratified volcanic cutaway for Shaitan, Piranesian chasm for Tarrant's Hell, and distinct footer overlay
// glyphs readable across Folio, Blueprint, and monochrome Ink.
// Strictly reference-only: horizon 960, sOf = 0, ZERO dark backdrops, ZERO cast.js figures.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, ring, arc, box, times, shape, line, opening, battlement, stairs } = K;
const { facet, pen, strokes, joined, diamond } = P;

const PAL = {
  stoneLit: "#f0e4ca",
  stoneMid: "#dfd0b0",
  stoneShd: "#c6b38e",
  stoneDk: "#a48f6e",
  rockTop: "#d7c8ab",
  rockDeep: "#c4b292",
  tileRoof: "#bf6f4e",
  tileDk: "#9b563a",
  ochre: "#e5c37a",
  gold: "#d9a94c",
  overlayRed: "#c93b2f",
  sage: "#a6bd96",
  slateLit: "#c2ccd4",
  slateMid: "#99a7b4",
  glass: "#d6eaee",
  sunCore: "#f7e094",
};

const closedPen = (pts, w = 1, opts = {}) => pen([...pts, pts[0]], w, { curved: false, ...opts });

// Archival museum plaque (native cutaway/interior adaptation across Folio, Blueprint, Ink).
function plaque(x, y, w, h, { c = 7, kind = "cutaway", hatch = null, inner = true, pins = true } = {}) {
  const outer = c > 0
    ? [
        [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
        [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
      ]
    : box(x, y, w, h);
  const d = 4.2;
  const inPts = c > 0
    ? [
        [x + c + 1.8, y + d], [x + w - c - 1.8, y + d], [x + w - d, y + c + 1.8], [x + w - d, y + h - c - 1.8],
        [x + w - c - 1.8, y + h - d], [x + c + 1.8, y + h - d], [x + d, y + h - c - 1.8], [x + d, y + c + 1.8],
      ]
    : box(x + d, y + d, w - 2 * d, h - 2 * d);
  const parts = [
    shape(outer, kind, null, hatch),
    closedPen(outer, 1.35, { press: [1, 1] }),
  ];
  if (inner) parts.push(closedPen(inPts, 0.65, { press: [1, 1] }));
  if (pins) {
    const pts = [
      [x + c + 1, y + c + 1], [x + w - c - 1, y + c + 1],
      [x + w - c - 1, y + h - c - 1], [x + c + 1, y + h - c - 1],
    ].map(([px, py]) => diamond(px, py, 2.2, 2.2));
    parts.push(facet(joined(pts), PAL.gold, false));
  }
  return group(parts);
}

// Vaulted architectural chamber arch.
function vaultPoly(x, y, w, h, { spring = 0.36, n = 12 } = {}) {
  const m = x + w / 2;
  return [
    [x, y + h],
    [x, y + h * spring],
    ...arc(m, y + h * spring, w / 2, h * spring, 180, 360, n),
    [x + w, y + h * spring],
    [x + w, y + h],
  ];
}

// Edge-to-edge engraved coastal/river channel flush against adjoining masonry walls/banks (NO floating tubs!).
function waterChannel(x0, x1, topY, botY, { n = 8 } = {}) {
  const w = x1 - x0;
  const top = times(n + 1, (i) => [x0 + (w * i) / n, topY + Math.sin((i / n) * Math.PI * 2) * 0.8]);
  const poly = [...top, [x1, botY], [x0, botY]];
  return group(
    shape(poly, "water", null, "wave"),
    pen(top, 1.0, { press: [0.95, 0.95] }),
  );
}

// Explicit pen-and-stroke architectural ladder shaft (renders 100% identically in SVG AND Canvas2D readers!).
function ladderShaft(cx, y0, y1, { half = 3.4, step = 7 } = {}) {
  const rungs = [];
  for (let y = y0 + 4; y <= y1 - 3; y += step) {
    rungs.push([[cx - half, y], [cx + half, y]]);
  }
  return group(
    pen([[cx - half, y0], [cx - half, y1]], 1.25, { press: [1, 1] }),
    pen([[cx + half, y0], [cx + half, y1]], 1.25, { press: [1, 1] }),
    strokes(rungs, 1.15),
  );
}

// Classical fluted bay divider column.
function pilaster(x, y, w, h) {
  const parts = [shape(box(x, y, w, h), "masonry", null, "horizontal")];
  if (h >= 24) {
    parts.push(
      shape(box(x - 1.5, y, w + 3, 6), "masonry", PAL.stoneLit, null),
      shape(box(x - 1.5, y + h - 6, w + 3, 6), "masonry", PAL.stoneShd, null),
      pen([[x + w * 0.5, y + 8], [x + w * 0.5, y + h - 8]], 0.6, { press: [0.9, 0.9] }),
    );
  }
  return group(parts);
}

// Split inter-volume mullion with a clean open frieze gap framing the horizontal progression arrow!
function splitVolPier(x, w) {
  const cx = x + w * 0.5;
  return group(
    // Small top cornice cap above the arrow gap
    shape(box(x - 1.5, 134, w + 3, 11), "masonry", PAL.stoneLit, null),
    // Open architectural gap y = 145..171 carrying the crisp progression arrow (ZERO vertical line behind it!)
    pen([[cx - 6.5, 158], [cx + 6.5, 158]], 1.4, { press: [1, 1] }),
    pen([[cx + 2, 153.5], [cx + 7.5, 158], [cx + 2, 162.5]], 1.4, { press: [1, 1], curved: false }),
    // Main pier resuming cleanly below the volume header band
    pilaster(x, 173, w, 449),
  );
}

// Top header band: Damien Vryce emblem <-> linked tether bars <-> One Carries the Other <-> Gerald Tarrant emblem.
function drawHeader() {
  const parts = [];

  parts.push(
    pen([[232, 68], [268, 68]], 1.8, { press: [1, 1] }),
    pen([[232, 76], [268, 76]], 1.0, { press: [1, 1] }),
    pen([[1132, 68], [1168, 68]], 1.8, { press: [1, 1] }),
    pen([[1132, 76], [1168, 76]], 1.0, { press: [1, 1] }),
  );

  // Left emblem plaque: Damien Vryce
  parts.push(
    plaque(42, 28, 190, 88, { c: 7 }),
    shape(ring(137, 56, 16, 16, 18), "glass", PAL.sunCore, null),
    closedPen(ring(137, 56, 21, 21, 20), 0.95, { press: [1, 1] }),
    strokes(
      times(8, (i) => {
        const a = (i * Math.PI) / 4;
        return [
          [137 + Math.cos(a) * 16.5, 56 + Math.sin(a) * 16.5],
          [137 + Math.cos(a) * 24, 56 + Math.sin(a) * 24],
        ];
      }),
      1.05,
    ),
    pen([[137, 40], [137, 72]], 1.5, { press: [1, 1] }),
    pen([[124, 52], [150, 52]], 1.5, { press: [1, 1] }),
    pen([[70, 81], [204, 81]], 0.7, { press: [0.9, 0.9] }),
  );

  // Center museum title plaque
  parts.push(
    plaque(268, 26, 864, 92, { c: 9 }),
    pen([[336, 66], [1064, 66]], 0.85, { press: [0.95, 0.95] }),
    facet(diamond(700, 66, 3.6, 3.6), PAL.gold, false),
  );

  // Right emblem plaque: Gerald Tarrant
  parts.push(
    plaque(1168, 28, 190, 88, { c: 7 }),
    shape(ring(1263, 56, 16, 16, 18), "metal", PAL.slateLit, null),
    closedPen(ring(1263, 56, 21, 21, 20), 0.95, { press: [1, 1] }),
    shape(
      [[1251, 55], [1254, 45], [1259, 51], [1263, 43], [1267, 51], [1272, 45], [1275, 55]],
      "metal",
      PAL.ochre,
      null,
    ),
    shape(
      [[1263, 41], [1265.4, 56], [1263, 73], [1260.6, 56]],
      "glass",
      PAL.glass,
      null,
    ),
    pen([[1254, 60], [1272, 60]], 1.4, { press: [1, 1] }),
    pen([[1196, 81], [1330, 81]], 0.7, { press: [0.9, 0.9] }),
  );

  return group(parts);
}

// Left Elevation Datum Column (x=34..122) + 3 Volume Columns (Col I 138..490, Col II 510..850, Col III 870..1358)
function drawArchitecturalFrame() {
  const parts = [];
  const cols = [
    [138, 490],
    [510, 850],
    [870, 1358],
  ];

  parts.push(
    shape(box(30, 130, 1340, 5), "masonry", PAL.stoneShd, null),
    shape(box(30, 854, 1340, 6), "masonry", PAL.stoneShd, null),
    // Outer left pier, datum divider pier, split volume piers (with clear arrow gaps!), outer right pier
    pilaster(30, 134, 10, 488),
    pilaster(124, 134, 10, 488),
    splitVolPier(494, 12),
    splitVolPier(854, 12),
    pilaster(1358, 134, 10, 488),
  );

  // Left Architectural Elevation Datum Index Column (x = 42..122) identifying all 3 horizontal tiers!
  parts.push(
    // Small elevation corner plumb block aligned with volume headers (y=136..180)
    plaque(44, 136, 76, 44, { c: 3.5, kind: "cutaway", inner: false, pins: false }),
    pen([[82, 145], [82, 171]], 1.15, { press: [1, 1] }),
    pen([[78, 149], [82, 144], [86, 149]], 1.1, { press: [1, 1], curved: false }),
    pen([[78, 167], [82, 172], [86, 167]], 1.1, { press: [1, 1], curved: false }),
    // Stratum 1 Datum Plaque: "The heights" (y=188..392)
    plaque(44, 188, 76, 204, { c: 0, kind: "cutaway", inner: false, pins: false }),
    strokes(times(7, (i) => [[112, 208 + i * 28], [120, 208 + i * 28]]), 0.8),
    pen([[108, 290], [120, 290]], 1.25, { press: [1, 1] }),
    // Stratum 2 Datum Plaque: "The surface" (y=408..614)
    plaque(44, 408, 76, 206, { c: 0, kind: "interior", inner: false, pins: false }),
    strokes(times(7, (i) => [[112, 428 + i * 28], [120, 428 + i * 28]]), 0.8),
    pen([[108, 511], [120, 511]], 1.25, { press: [1, 1] }),
  );

  cols.forEach(([x0, x1]) => {
    const w = x1 - x0;
    parts.push(
      plaque(x0 + 4, 136, w - 8, 44, { c: 4.5, kind: "cutaway", inner: true, pins: false }),
      plaque(x0 + 4, 188, w - 8, 204, { c: 0, kind: "cutaway", inner: false, pins: false }),
      plaque(x0 + 4, 408, w - 8, 206, { c: 0, kind: "interior", inner: false, pins: false }),
    );
  });

  // Continuous stone street/ground datum band separating Surface (Middle) from Subterranean Bedrock (Lower)
  parts.push(
    shape(box(30, 616, 1340, 12), "masonry", PAL.stoneMid, "horizontal"),
    line([[30, 616], [1370, 616]], 1.4, "deck"),
    line([[30, 628], [1370, 628]], 1.0, "wall"),
  );

  return group(parts);
}

// STRATUM 1 (y = 188..392): High Peaks, Crater, Pass, Crystal Roof, Stratified Shaitan Cutaway & Black Ridge
function drawUpperStratum() {
  const parts = [];

  // ---- VOL I UPPER (x=142..486): Tarrant's crater & the eastern mountains ----
  const craterRidge = [
    [148, 384], [170, 326], [192, 294], [206, 294], [212, 344], [236, 344],
    [242, 294], [256, 294], [278, 328], [298, 384],
  ];
  // Twin alpine massifs flanking a clean open central mountain pass (x=372..392)
  const eastWestPeak = [[306, 384], [326, 330], [344, 290], [362, 326], [372, 362], [372, 384]];
  const eastMainPeak = [[392, 384], [392, 362], [404, 320], [418, 284], [434, 322], [448, 384]];
  parts.push(
    facet([[212, 246], [236, 246], [234, 344], [214, 344]], PAL.sunCore, false),
    strokes(
      [
        [[217, 248], [215, 340]],
        [[224, 248], [224, 342]],
        [[231, 248], [233, 340]],
      ],
      1.05,
    ),
    shape(craterRidge, "masonry", PAL.stoneMid, "diagonal"),
    shape([[212, 344], [236, 344], [232, 376], [216, 376]], "interior", PAL.ochre, "horizontal"),
    pen(craterRidge.slice(0, -1), 1.05, { press: [0.95, 0.95], curved: false }),
    // West massif + shaded east facet
    shape(eastWestPeak, "masonry", PAL.stoneLit, "diagonal"),
    shape([[344, 290], [362, 326], [372, 362], [372, 384], [346, 384]], "masonry", PAL.stoneShd, "horizontal"),
    pen(eastWestPeak.slice(0, -1), 1.05, { press: [0.95, 0.95], curved: false }),
    // Open central mountain pass floor (x=372..392)
    shape([[372, 362], [392, 362], [392, 384], [372, 384]], "interior", PAL.ochre, "horizontal"),
    // East massif + shaded east facet (leaving open eastern sky flank x=448..480!)
    shape(eastMainPeak, "masonry", PAL.stoneLit, "diagonal"),
    shape([[418, 284], [434, 322], [448, 384], [420, 384]], "masonry", PAL.stoneShd, "horizontal"),
    pen(eastMainPeak.slice(1), 1.05, { press: [0.95, 0.95], curved: false }),
    line([[302, 196], [302, 384]], 0.7, "guide"),
  );

  // ---- VOL II UPPER (x=514..846): The pass to the valley (+ right-cliff cave) & The roof of the palace ----
  const passCliff = [
    [520, 384], [520, 286], [546, 274], [562, 290], [570, 342],
    [596, 342], [604, 286], [632, 274], [666, 292], [666, 384],
  ];
  parts.push(
    shape(passCliff, "masonry", PAL.stoneMid, "diagonal"),
    // Cliff shelter hollow ("the cave above the pass") cleanly recessed into the RIGHT cliff (center x=630)!
    shape(vaultPoly(612, 310, 36, 40, { spring: 0.44, n: 10 }), "cutaway", null, null),
    closedPen(vaultPoly(612, 310, 36, 40, { spring: 0.44, n: 10 }), 1.05, { press: [0.95, 0.95] }),
    shape([[568, 342], [598, 342], [604, 384], [562, 384]], "interior", PAL.ochre, "horizontal"),
    line([[696, 196], [696, 384]], 0.7, "guide"),

    // Monumental Undying Prince's Palace crowned by faceted glass Crystal Roof + explicit pen ladder turret!
    shape(box(702, 316, 138, 68), "masonry", PAL.stoneLit, "brick"),
    shape(box(708, 330, 110, 50), "interior", null, null),
    ...times(4, (i) => shape(opening(713 + i * 25.5, 338, 19, 42, "pointed"), "cutaway", null, null)),
    shape([[708, 316], [733, 268], [771, 250], [809, 268], [832, 316]], "glass", PAL.glass, null),
    closedPen([[708, 316], [733, 268], [771, 250], [809, 268], [832, 316]], 1.25, { press: [1, 1] }),
    strokes(
      [
        [[771, 250], [736, 316]],
        [[771, 250], [771, 316]],
        [[771, 250], [806, 316]],
        [[733, 268], [809, 268]],
        [[720, 292], [821, 292]],
      ],
      1.05,
    ),
    // East stair turret aligned directly over the Prison's stair shaft (cx=832) using explicit pen ladder rungs!
    shape(box(824, 316, 16, 68), "masonry", PAL.stoneShd, null),
    ladderShaft(832, 322, 382, { half: 3.2, step: 7 }),
  );

  // ---- VOL III UPPER (x=874..1354): Stratified Volcanic Cutaway of Mount Shaitan & Black Ridge ----
  const shaitanOuter = [
    [884, 384], [908, 356], [924, 328], [944, 304], [960, 274], [974, 256],
    [994, 266], [1014, 256], [1028, 276], [1048, 306], [1072, 332], [1092, 358], [1110, 384],
  ];
  const blackRidge = [
    [1112, 384], [1134, 326], [1166, 286], [1196, 308], [1222, 328],
    [1250, 296], [1282, 306], [1346, 308], [1346, 384],
  ];
  parts.push(
    shape(shaitanOuter, "masonry", PAL.stoneLit, "diagonal"),
    shape(
      [[908, 356], [944, 326], [1046, 326], [1092, 358], [1110, 384], [884, 384]],
      "masonry",
      PAL.stoneMid,
      "horizontal",
    ),
    shape(
      [[1008, 262], [1014, 256], [1028, 276], [1048, 306], [1072, 332], [1092, 358], [1110, 384], [1032, 384]],
      "masonry",
      PAL.stoneShd,
      "horizontal",
    ),
    shape([[896, 370], [1098, 370], [1110, 384], [884, 384]], "foundation", PAL.rockDeep, "cross"),
    shape([[974, 256], [994, 282], [1014, 256], [1004, 292], [984, 292]], "roof", PAL.tileRoof, null),
    shape([[988, 292], [1000, 292], [1003, 384], [985, 384]], "roof", PAL.tileDk, null),
    strokes(
      [
        [[944, 304], [986, 304]],
        [[1002, 304], [1048, 306]],
        [[924, 332], [986, 330]],
        [[1002, 330], [1072, 332]],
        [[908, 356], [985, 354]],
        [[1003, 354], [1092, 358]],
      ],
      0.85,
    ),
    pen(shaitanOuter, 1.15, { press: [0.95, 0.95], curved: false }),
    line([[1112, 196], [1112, 384]], 0.7, "guide"),

    shape(blackRidge, "masonry", PAL.slateLit, "diagonal"),
    shape([[1166, 286], [1196, 308], [1202, 384], [1170, 384]], "masonry", PAL.slateMid, "horizontal"),
    shape([[1250, 296], [1346, 308], [1346, 384], [1254, 384]], "masonry", PAL.slateMid, "horizontal"),
    pen(blackRidge.slice(0, -1), 1.05, { press: [0.95, 0.95], curved: false }),
    shape(box(1282, 276, 56, 34), "masonry", PAL.stoneLit, "brick"),
    shape([[1278, 276], [1310, 258], [1342, 276]], "roof", PAL.tileRoof, null),
    shape(box(1292, 286, 14, 14), "glass", PAL.sunCore, null),
    shape(box(1314, 286, 14, 14), "glass", PAL.sunCore, null),
  );

  return group(parts);
}

// STRATUM 2 (y = 408..614): Continuous Ground & Edge-to-Edge Coastal/River Waterlines + Open Col I Passage Portals!
function drawMiddleStratum() {
  const parts = [];

  // ---- VOL I MIDDLE (x=142..486): Briand headland, Continuous Rakhland shore bay, Continuous Plains ----
  parts.push(
    waterChannel(218, 300, 562, 608, { n: 8 }),
    shape(box(144, 562, 76, 46), "masonry", PAL.stoneMid, "horizontal"),
    shape(box(152, 480, 54, 82), "masonry", PAL.stoneLit, "brick"),
    battlement(152, 480, 54, { h: 6, n: 6, tint: PAL.stoneMid }),
    shape(opening(168, 530, 22, 32, "round"), "cutaway", null, null),
    shape(box(162, 496, 10, 15), "glass", PAL.sunCore, null),
    shape(box(186, 496, 10, 15), "glass", PAL.sunCore, null),
    shape([[220, 562], [238, 548], [276, 546], [300, 554], [300, 562]], "masonry", PAL.stoneShd, "diagonal"),
    shape(box(298, 568, 186, 40), "masonry", PAL.stoneMid, "horizontal"),
    shape([[298, 568], [298, 554], [358, 548], [422, 552], [484, 546], [484, 568]], "masonry", PAL.sage, "horizontal"),
    strokes(
      [
        [[312, 560], [376, 560]],
        [[392, 558], [472, 558]],
        ...times(10, (i) => [[312 + i * 16, 550 - (i % 2) * 2.5], [312 + i * 16, 544 - (i % 2) * 2.5]]),
      ],
      0.85,
    ),
  );

  // ---- VOL II MIDDLE (x=514..846): River of the Black Lands & Continuous Freeshore Harbor ----
  parts.push(
    waterChannel(518, 676, 560, 608, { n: 10 }),
    shape([[518, 608], [518, 512], [556, 524], [574, 562], [562, 608]], "masonry", PAL.stoneMid, "diagonal"),
    shape([[676, 608], [676, 512], [638, 524], [620, 562], [632, 608]], "masonry", PAL.stoneShd, "diagonal"),
    line([[682, 416], [682, 608]], 0.7, "guide"),

    waterChannel(688, 842, 560, 608, { n: 10 }),
    shape(box(692, 510, 146, 52), "masonry", PAL.stoneMid, "brick"),
    shape(opening(702, 524, 24, 38, "round"), "cutaway", null, null),
    shape(opening(734, 524, 24, 38, "round"), "cutaway", null, null),
    shape(opening(766, 524, 24, 38, "round"), "cutaway", null, null),
    shape(box(804, 476, 28, 86), "masonry", PAL.stoneLit, "brick"),
    shape([[800, 476], [818, 456], [836, 476]], "roof", PAL.tileRoof, null),
    shape(box(813, 490, 10, 16), "glass", PAL.sunCore, null),
  );

  // ---- VOL III MIDDLE (x=874..1354): Spacious 6-landmark elevation + dressed-stone quay under Lasta! ----
  parts.push(
    // Left continuous sea seamlessly extending Freeshore's exact waterline (x=876..964, y=560..608)
    waterChannel(876, 964, 560, 608, { n: 6 }),
    shape([[888, 548], [950, 548], [942, 562], [896, 562]], "masonry", PAL.stoneDk, null),
    pen([[890, 554], [948, 554]], 0.85, { press: [1, 1] }),
    pen([[908, 548], [908, 496]], 1.25, { press: [1, 1] }),
    pen([[930, 548], [930, 484]], 1.35, { press: [1, 1] }),
    shape([[908, 502], [925, 526], [908, 536]], "cutaway", null, null),
    shape([[930, 490], [950, 524], [930, 538]], "cutaway", null, null),
    strokes([[[896, 548], [908, 496]], [[908, 496], [930, 484]], [[930, 484], [946, 548]]], 0.75),

    // Continuous dressed-stone Jaggonath street & quay foundation (x=964..1280, y=584..608)
    shape(box(964, 584, 316, 24), "masonry", PAL.stoneMid, "horizontal"),

    // Hunter's Keep (Workroom + Library) on clean dressed-stone foundation (x=972..1056)
    shape(box(972, 496, 84, 88), "masonry", PAL.stoneMid, "brick"),
    shape(box(978, 504, 34, 60), "cutaway", null, null),
    shape(opening(986, 528, 18, 36, "round"), "roof", PAL.tileDk, null),
    pen([[995, 530], [995, 564]], 0.9, { press: [1, 1] }),
    shape(box(1018, 504, 32, 60), "cutaway", null, null),
    strokes(times(5, (i) => [[1022, 514 + i * 10], [1046, 514 + i * 10]]), 0.9),
    shape(box(972, 568, 84, 16), "masonry", PAL.stoneShd, "horizontal"),

    // Classical pedimented Temple of Pleasure — lowered +10u so title sits comfortably >= 16u below top rule!
    shape([[1065, 524], [1099, 502], [1133, 524]], "roof", PAL.ochre, null),
    shape(box(1068, 524, 62, 60), "cutaway", null, null),
    ...times(4, (i) => shape(box(1073 + i * 15.5, 526, 6, 56), "masonry", PAL.stoneLit, null)),

    // Gothic Cathedral & spacious West Wing Patriarch's Rooms (x=1142..1268) — compact spire gives >= 20u air!
    shape(box(1142, 506, 126, 78), "masonry", PAL.stoneLit, "brick"),
    // West Wing cutaway: The Patriarch's rooms (x=1142..1186)
    shape(box(1148, 514, 34, 52), "cutaway", null, null),
    shape(opening(1155, 522, 20, 24, "pointed"), "glass", PAL.sunCore, null),
    shape(box(1153, 552, 24, 9), "masonry", PAL.ochre, null),
    // Central Cathedral nave spire (compacted down to y=478..506, cross y=468..478, wide clear of Patriarch's title!)
    shape([[1195, 506], [1227, 478], [1259, 506]], "roof", PAL.tileRoof, null),
    pen([[1227, 468], [1227, 478]], 1.25, { press: [1, 1] }),
    pen([[1222, 472], [1232, 472]], 1.05, { press: [1, 1] }),
    shape(ring(1227, 520, 8, 8, 14), "glass", PAL.sunCore, null),
    shape(opening(1208, 536, 38, 48, "pointed"), "cutaway", null, null),
    shape(box(1218, 572, 18, 10), "masonry", PAL.ochre, null),

    // Right continuous river channel (x=1280..1352) + SOLID DRESSED-STONE RIVER QUAY & PIER FOUNDATION under Lasta!
    waterChannel(1280, 1352, 576, 608, { n: 6 }),
    shape(box(1286, 562, 60, 18), "masonry", PAL.stoneShd, "brick"),
    shape(box(1292, 578, 10, 30), "masonry", PAL.stoneMid, null),
    shape(box(1330, 578, 10, 30), "masonry", PAL.stoneMid, null),
    // Lasta timbered ferry house resting solidly atop its dressed-stone river quay (NEVER bare on water!)
    shape(box(1294, 520, 44, 42), "masonry", PAL.stoneLit, null),
    shape([[1290, 520], [1316, 504], [1342, 520]], "roof", PAL.tileDk, null),
    shape(box(1309, 536, 14, 26), "cutaway", null, null),
  );

  return group(parts);
}

// STRATUM 3 (y = 628..854): Continuous Geological Bedrock Cutaway holding ALL Subterranean Sites
function drawLowerBedrockStratum() {
  const parts = [];

  const crustTop = smooth([[38, 628], [320, 631], [700, 627], [1080, 630], [1362, 628]], 26);
  const midSeam = smooth([[38, 722], [320, 716], [700, 726], [1080, 718], [1362, 724]], 26);
  const bedBot = smooth([[38, 852], [360, 848], [700, 852], [1040, 848], [1362, 852]], 26);

  parts.push(
    shape([...crustTop, ...bedBot.slice().reverse()], "foundation", PAL.rockTop, "diagonal"),
    shape([...midSeam, ...bedBot.slice().reverse()], "foundation", PAL.rockDeep, "cross"),
    shape(box(30, 628, 10, 226), "masonry", PAL.stoneShd, "brick"),
    shape(box(124, 628, 10, 226), "masonry", PAL.stoneShd, "brick"),
    shape(box(494, 628, 12, 226), "masonry", PAL.stoneShd, "brick"),
    shape(box(854, 628, 12, 226), "masonry", PAL.stoneShd, "brick"),
    shape(box(1358, 628, 10, 226), "masonry", PAL.stoneShd, "brick"),
    // Stratum 3 Datum Plaque inside Left Elevation Index Column: "The depths" (y=636..846)
    plaque(44, 636, 76, 210, { c: 0, kind: "cutaway", inner: false, pins: false }),
    strokes(times(7, (i) => [[112, 654 + i * 28], [120, 654 + i * 28]]), 0.8),
    pen([[108, 737], [120, 737]], 1.25, { press: [1, 1] }),
  );

  // ---- VOL I LOWER (x=142..486): Four Subterranean Vaults ----
  // Vault 1 (the Achron) stands individually; Vault 4 (the escape tunnel) opens cleanly at its upper-left
  // entry skylight (x=422..434) and right-side exit flue above the dark arched doorway (x=469..479);
  // Vault 2 (the caverns) and Vault 3 (the cave near the surface) are fused via an OPEN arched
  // subterranean rock passage (y=718..758) with Vault 3's widened vertical chimney open at the crown (x=347..363)!
  const vp1 = vaultPoly(146, 642, 79, 148, { spring: 0.34, n: 12 });
  parts.push(shape(vp1, "cutaway", null, null), closedPen(vp1, 1.05, { press: [0.95, 0.95] }));

  // Vault 4 with cleanly fused upper-left skylight entry shaft (x=422..436, matching Vault 3's chimney craft!)
  const v4TopL = arc(443.5, 692.3, 39.5, 50.3, 180, 236, 5);
  const v4TopR = arc(443.5, 692.3, 39.5, 50.3, 259, 360, 8);
  const fusedV4 = [
    [404, 790],
    [404, 692.3],
    ...v4TopL,
    [422, 636],
    [436, 636],
    ...v4TopR,
    [483, 692.3],
    [483, 790],
  ];
  parts.push(shape(fusedV4, "cutaway", null, null), closedPen(fusedV4, 1.05, { press: [0.95, 0.95] }));

  const v23Top2 = arc(270, 692.3, 38, 50.3, 180, 360, 12);
  const v23Top3L = arc(358.5, 692.3, 38.5, 50.3, 180, 252, 6);
  const v23Top3R = arc(358.5, 692.3, 38.5, 50.3, 277, 360, 6);
  // Generous OPEN arched subterranean doorway (x=308..320, y=718..758; dead-center y=738!)
  // + open vertical chimney mouth at Vault 3 crown (x=347..363, center x=355)!
  const v23TunnelArch = arc(314, 728, 6, 10, 180, 360, 8);
  const fusedV23 = [
    [232, 790],
    [232, 692.3],
    ...v23Top2,
    [308, 692.3],
    [308, 728],
    ...v23TunnelArch,
    [320, 728],
    [320, 692.3],
    ...v23Top3L,
    [347, 636],
    [363, 636],
    ...v23Top3R,
    [397, 692.3],
    [397, 790],
    [320, 790],
    [320, 758],
    [308, 758],
    [308, 790],
  ];
  parts.push(shape(fusedV23, "cutaway", null, null), closedPen(fusedV23, 1.05, { press: [0.95, 0.95] }));

  // Vault 1: Achron river gorge with edge-to-edge gorge river
  parts.push(
    waterChannel(148, 223, 740, 788, { n: 6 }),
    shape([[148, 788], [148, 688], [166, 708], [170, 742], [162, 788]], "masonry", PAL.stoneShd, "diagonal"),
    shape([[223, 788], [223, 690], [205, 708], [201, 742], [209, 788]], "masonry", PAL.stoneShd, "diagonal"),
  );
  // Vault 2: Dark Ones' cavern stone hearth & chained flame arch (flush to open tunnel sill y=758)
  parts.push(
    shape(box(238, 758, 64, 30), "masonry", PAL.stoneShd, "brick"),
    shape([[256, 758], [264, 720], [271, 704], [278, 720], [286, 758]], "roof", PAL.tileRoof, null),
    shape([[263, 758], [271, 724], [279, 758]], "glass", PAL.sunCore, null),
    line([[252, 654], [252, 740]], 0.9, "cable"),
    line([[290, 654], [290, 740]], 0.9, "cable"),
  );
  // Vault 3: Cave near the surface — open lower chamber (y=758) + widened vertical open chimney shaft (x=347..363)!
  parts.push(
    shape([[322, 788], [322, 758], [364, 758], [374, 732], [395, 744], [395, 788]], "masonry", PAL.stoneMid, "horizontal"),
    pen([[347, 636], [347, 728]], 0.95, { press: [1, 1] }),
    pen([[363, 636], [363, 728]], 0.95, { press: [1, 1] }),
  );
  // Vault 4: The escape tunnel — vaulted masonry gallery with fused skylight entry shaft, solid stairs & exit doorway!
  parts.push(
    shape(box(408, 760, 71, 28), "masonry", PAL.stoneShd, "brick"),
    stairs(415, 760, 54, 54, 7, { tint: PAL.stoneMid, solid: true }),
    shape(opening(465, 692, 16, 28, "round"), "interior", PAL.stoneDk, null),
  );
  parts.push(plaque(144, 796, 340, 48, { c: 3.5, kind: "cutaway", inner: false, pins: false }));

  // ---- VOL II LOWER (x=514..846): The Prison under the Palace + explicit pen ladder shaft ----
  const prisonVault = vaultPoly(522, 642, 294, 148, { spring: 0.34, n: 16 });
  parts.push(
    shape(prisonVault, "cutaway", null, null),
    closedPen(prisonVault, 1.15, { press: [1, 1] }),
    shape(vaultPoly(580, 670, 178, 120, { spring: 0.36, n: 12 }), "interior", null, null),
    closedPen(vaultPoly(580, 670, 178, 120, { spring: 0.36, n: 12 }), 1.1, { press: [1, 1] }),
    strokes(times(10, (i) => [[597 + i * 16, 694], [597 + i * 16, 788]]), 1.15),
    pen([[590, 740], [748, 740]], 1.15, { press: [1, 1] }),
    // Vertical stone stair shaft aligned directly under Palace turret (cx=832) using explicit pen ladder rungs!
    shape(box(824, 628, 16, 162), "masonry", PAL.stoneShd, null),
    ladderShaft(832, 634, 784, { half: 3.2, step: 7 }),
    plaque(522, 796, 318, 48, { c: 3.5, kind: "cutaway", inner: false, pins: false }),
  );

  // ---- VOL III LOWER (x=874..1354): Tarrant's Hell & The Chasm ----
  const hellVault = vaultPoly(882, 642, 464, 148, { spring: 0.32, n: 18 });
  parts.push(
    shape(hellVault, "cutaway", null, null),
    closedPen(hellVault, 1.15, { press: [1, 1] }),
    pen(arc(1114, 718, 204, 66, 186, 354, 18), 0.95, { press: [0.9, 0.9] }),
    pen(arc(1114, 726, 154, 50, 186, 354, 16), 0.85, { press: [0.9, 0.9] }),
    pen(arc(1114, 734, 104, 34, 186, 354, 14), 0.75, { press: [0.85, 0.85] }),
    shape([[886, 788], [886, 718], [964, 722], [982, 738], [1034, 742], [1062, 788]], "masonry", PAL.stoneMid, "horizontal"),
    shape([[886, 788], [886, 748], [998, 756], [1042, 788]], "masonry", PAL.stoneShd, "cross"),
    shape([[1342, 788], [1342, 718], [1264, 722], [1246, 738], [1194, 742], [1166, 788]], "masonry", PAL.stoneMid, "horizontal"),
    shape([[1342, 788], [1342, 748], [1230, 756], [1186, 788]], "masonry", PAL.stoneShd, "cross"),
    strokes(
      [
        [[1050, 756], [1178, 756]],
        [[1058, 770], [1170, 770]],
        [[1066, 782], [1162, 782]],
        [[942, 686], [942, 720]],
        [[990, 676], [990, 736]],
        [[1238, 676], [1238, 736]],
        [[1286, 686], [1286, 720]],
      ],
      0.8,
    ),
    line([[1028, 740], [1200, 740]], 1.35, "cable"),
    line([[1068, 668], [1068, 740]], 0.9, "cable"),
    line([[1160, 668], [1160, 740]], 0.9, "cable"),
    plaque(882, 796, 464, 48, { c: 3.5, kind: "cutaway", inner: false, pins: false }),
  );

  return group(parts);
}

// Bottom plinth aligned to the column piers — clean framed archival typographic theme plaques (zero mystery glyphs!).
function drawPlinth() {
  return group(
    plaque(34, 872, 456, 58, { c: 6, pins: true }),
    plaque(510, 872, 340, 58, { c: 6, pins: true }),
    plaque(870, 872, 488, 58, { c: 6, pins: true }),
    line([[490, 901], [510, 901]], 1.3, "deck"),
    line([[850, 901], [870, 901]], 1.3, "deck"),
  );
}

function scene() {
  return group(
    drawHeader(),
    drawArchitecturalFrame(),
    drawUpperStratum(),
    drawMiddleStratum(),
    drawLowerBedrockStratum(),
    drawPlinth(),
  );
}

module.exports = { scene, PAL, plaque, vaultPoly };
