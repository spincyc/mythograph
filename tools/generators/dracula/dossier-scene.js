// Archival museum-print architectural cross-section of Carfax Abbey & Dr. Seward's Asylum
// (dracula-dossier, standard: 3). Renders cleanly across Folio, Blueprint (Relief), and Ink:
// - horizon: 960 (zero dark night-sky backdrop)
// - style-native tint: null on ALL text-bearing earth, water, walls, interiors, roofs & plaque
// - Carfax Hall staircase rises cleanly through an open framed stairwell aperture into The old part
// - Central Asylum stairwell capped cleanly at arched upper-hall landing (zero hollow shaft to roof!)
// - Opaque single-silhouette multi-lobed estate foliage canopies (zero internal wireframe polygons!)
// - Clean rectangular timber/iron furniture legs strictly beneath tops/seats (zero needle spikes!)
// - Zero unexplained stray lines across Renfield's room or Carfax chapel
// - Strictly reference-only at rest (sOf = 0, zero cartoon figures, rats, dogs, or mist vignettes)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, box, ring, shape, line, opening, stairs, battlement } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Subtle archival Folio pigments ONLY for small non-text interior furnishings, earth-boxes,
// estate foliage canopies, safe dial, hearth, and brass plaque pins — NEVER under text!
const ACC = {
  oak: "#a87e52",
  oakDk: "#7c5835",
  gold: "#d8aa4c",
  hearth: "#c86d46",
  yewDk: "#546c4e",
  yewMd: "#6e8866",
  yewLt: "#8ea682",
  bark: "#70563e",
  paper: "#f5ebd4",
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

// Opaque, museum-engraved single-silhouette multi-lobed estate yew/elm tree:
// - sturdy flared trunk disappearing cleanly UP into the canopy
// - ONE single closed scalloped multi-lobed foliage silhouette (ZERO overlapping wireframe polygon borders!)
// - subtle un-stroked inner shadow crescent & crown highlight for archival botanical depth.
function estateCanopy(x, y, h, w, seed) {
  const cx = x;
  const cy = y - h * 0.66;
  const rx = w * 0.52;
  const ry = h * 0.36;
  const lobes = 14;
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2;
    const wave = 1 + 0.14 * Math.sin(i * 2.7 + seed * 1.9) + 0.08 * Math.cos(i * 4.1 + seed);
    const flatBottom = Math.sin(a) > 0.35 ? 0.84 : 1.0;
    pts.push([cx + Math.cos(a) * rx * wave, cy + Math.sin(a) * ry * wave * flatBottom]);
  }
  const outline = smooth(pts, 4, true);

  // Subtle un-stroked shaded lower-right foliage crescent strictly inside silhouette
  const shadePts = [];
  for (let i = 1; i <= 7; i++) {
    const a = -0.15 + (i / 7) * 3.1;
    const wave = 0.86 + 0.08 * Math.sin(i * 2.3 + seed);
    shadePts.push([cx + Math.cos(a) * rx * wave, cy + Math.sin(a) * ry * wave * 0.84]);
  }
  shadePts.push([cx - rx * 0.44, cy + ry * 0.18], [cx + rx * 0.12, cy + ry * 0.24], [cx + rx * 0.52, cy - ry * 0.08]);

  // Subtle un-stroked sunlit upper-left foliage highlight inside crown
  const lightPts = smooth(
    [
      [cx - rx * 0.58, cy - ry * 0.18],
      [cx - rx * 0.36, cy - ry * 0.68],
      [cx + rx * 0.12, cy - ry * 0.72],
      [cx + rx * 0.22, cy - ry * 0.34],
      [cx - rx * 0.18, cy - ry * 0.16],
    ],
    6,
    true,
  );

  // Sturdy gnarled trunk with flared roots flush on soil line y, rising cleanly up into canopy base
  const tw = Math.max(4.5, w * 0.09);
  const lean = seed % 2 ? 2.5 : -2.5;
  const trunk = [
    [x - tw * 1.45, y],
    [x - tw * 0.8, y - h * 0.14],
    [x - tw * 0.55 + lean * 0.5, y - h * 0.34],
    [x - tw * 0.38 + lean, y - h * 0.54],
    [x + tw * 0.38 + lean, y - h * 0.54],
    [x + tw * 0.55 + lean * 0.5, y - h * 0.34],
    [x + tw * 0.8, y - h * 0.14],
    [x + tw * 1.45, y],
  ];

  // Split outer silhouette into two clean open half-arcs so SVG/Canvas2D never invert ribbon winding at the loop seam!
  const half = Math.floor(outline.length / 2);
  const arcA = outline.slice(0, half + 1);
  const arcB = [...outline.slice(half), outline[0]];

  return group(
    facet(trunk, ACC.bark, false),
    pen(trunk.slice(0, 4), 0.75, { press: [0.9, 0.9], curved: false }),
    pen(trunk.slice(4), 0.75, { press: [0.9, 0.9], curved: false }),
    facet(outline, ACC.yewMd, false),
    facet(smooth(shadePts, 4, true), ACC.yewDk, false),
    facet(lightPts, ACC.yewLt, false),
    // Single crisp outer engraved contour in two open halves — ZERO wireframe rings & ZERO SVG fill inversion!
    pen(arcA, 0.85, { press: [0.9, 0.9], curved: false }),
    pen(arcB, 0.85, { press: [0.9, 0.9], curved: false }),
  );
}

// Multi-pane Victorian Georgian sash window (style-native glass + pen muntins).
function sashWindow(x, y, w, h, { barred = false } = {}) {
  const segs = [
    [[x + w * 0.5, y], [x + w * 0.5, y + h]],
    [[x, y + h * 0.5], [x + w, y + h * 0.5]],
    [[x, y + h * 0.25], [x + w, y + h * 0.25]],
    [[x, y + h * 0.75], [x + w, y + h * 0.75]],
  ];
  if (barred) {
    segs.push([[x + w * 0.25, y], [x + w * 0.25, y + h]], [[x + w * 0.75, y], [x + w * 0.75, y + h]]);
  }
  return group(
    shape(box(x, y, w, h), "glass", null, null),
    pen([...box(x, y, w, h), [x, y]], 0.9, { press: [0.9, 0.9], curved: false }),
    strokes(segs, barred ? 0.8 : 0.55),
  );
}

// Arched or flat doorway resting flush on the floor deck (never floating!).
function floorDoor(x, yFloor, w, h, style = "flat") {
  const out = opening(x, yFloor - h, w, h, style);
  return group(
    shape(out, "cutaway", null, null),
    pen(out, 1.0, { press: [0.9, 0.9], curved: false }),
  );
}

// Layer 1: Continuous Essex Estate Ground Section (lowered to y=806 for sleek plinth balance),
// Dark Pond Basin, Dividing Wall & Opaque Multi-Lobed Yew/Elm Trees.
function drawGroundsAndWall() {
  const parts = [];

  // Subtle Essex hillside horizon behind the twin Purfleet estates
  const hillLine = smooth([[14, 684], [180, 670], [420, 680], [680, 662], [980, 676], [1260, 664], [1386, 676]], 28);
  parts.push(
    shape([...hillLine, [1386, 816], [14, 816]], "masonry", null, "horizontal"),
    pen(hillLine, 0.75, { press: [0.8, 0.8] }),
  );

  // Continuous sculpted estate subsoil cross-section curving cleanly beneath the dark pond (y=806..946)
  const groundTop = smooth(
    [
      [14, 806], [46, 810], [74, 830], [110, 844], [148, 830], [174, 808],
      [380, 806], [610, 806], [716, 804], [820, 806], [1100, 806], [1386, 806],
    ],
    20,
  );
  const deepBed = smooth([[14, 886], [280, 880], [620, 890], [980, 882], [1386, 888]], 28);
  parts.push(
    shape([...groundTop, [1386, 946], [14, 946]], "foundation", null, "diagonal"),
    shape([...deepBed, [1386, 946], [14, 946]], "foundation", null, "cross"),
    pen(groundTop, 1.4, { press: [1, 1] }),
  );

  // The Dark Pond of Carfax (natural curved estate basin, NEVER a rectangle!)
  const pondPoly = smooth(
    [[44, 812], [78, 810], [114, 812], [150, 810], [172, 814], [148, 834], [110, 846], [72, 834]],
    10,
    true,
  );
  parts.push(
    shape(pondPoly, "water", null, "wave"),
    pen(smooth([[44, 812], [112, 811], [172, 814]], 12), 1.0, { press: [0.9, 0.9] }),
    strokes([[[46, 812], [43, 796]], [[52, 812], [54, 798]], [[166, 812], [170, 798]]], 0.8),
  );

  // High Estate Dividing Wall & Opaque Botanical Tree Belt (spaced cleanly left of Renfield's window label!)
  parts.push(
    estateCanopy(572, 806, 134, 62, 51),
    estateCanopy(644, 806, 144, 66, 52),
    shape(box(598, 594, 22, 214), "masonry", null, "brick"),
    shape([[594, 594], [609, 584], [624, 594]], "roof", null, null),
    floorDoor(601, 806, 16, 42, "round"),
    // Spreading ancient yew positioned at x=686 so x=718..818 right beside Renfield's barred window is open air!
    estateCanopy(688, 804, 108, 72, 53),
  );

  return group(parts);
}

// Layer 2: Carfax Abbey — Ruined Gothic Chapel with 29 Earth-Boxes, Dusty Hall & Medieval Stone Keep
// with an OPEN FRAMED STAIRWELL connecting The hall seamlessly into The old part!
function drawCarfaxAbbey() {
  const parts = [];

  // 1. Carfax Ruined Chapel cutaway shell (x=156..394, y=496..810)
  parts.push(
    shape(box(156, 496, 238, 314), "masonry", null, "brick"),
    shape([[150, 496], [274, 428], [398, 496]], "roof", null, "diagonal"),
    shape(opening(170, 508, 212, 298, "vault"), "interior", null, null),
    shape(opening(258, 618, 36, 84, "pointed"), "glass", null, null),
    pen(opening(258, 618, 36, 84, "pointed"), 0.9, { press: [0.9, 0.9], curved: false }),
    strokes([[[276, 622], [276, 702]], [[260, 660], [292, 660]], [[260, 682], [292, 682]]], 0.65),
    floorDoor(156, 806, 22, 58, "pointed"),
    floorDoor(382, 806, 22, 52, "round"),
  );

  // Stacked timber earth-boxes on the dusty chapel floor (clean, ZERO floating dashed guide line!)
  const earthBoxes = [];
  for (let row = 0; row < 2; row++) {
    let bx = 194 + (row ? 6 : 0);
    for (let col = 0; col < 5; col++) {
      const bw = 28 + ((col * 3 + row) % 5);
      if (bx + bw > 368) break;
      earthBoxes.push(box(bx, 792 - row * 14, bw, 12));
      bx += bw + 6;
    }
  }
  parts.push(
    facet(joined(earthBoxes), ACC.oak, false),
    ...earthBoxes.map((b) => pen([...b, b[0]], 0.65, { press: [0.9, 0.9], curved: false })),
  );

  // 2. Carfax Hall & Medieval Stone Keep (x=394..548, y=274..810)
  parts.push(
    shape(box(394, 274, 154, 536), "masonry", null, "brick"),
    battlement(390, 274, 162, { h: 12, n: 6, tint: null }),
    shape(box(522, 242, 16, 34), "masonry", null, "brick"),
    // Upper Keep Chambers ("The old part")
    shape(box(408, 298, 126, 296), "interior", null, null),
    line([[396, 452], [546, 452]], 1.8, "deck"),
    // Lower Dusty Hall ("The hall")
    shape(box(404, 606, 134, 200), "interior", null, null),
    // Split ceiling deck cleanly around the OPEN FRAMED STAIRWELL APERTURE (x=482..534)!
    line([[396, 600], [482, 600]], 2.2, "deck"),
    shape(box(482, 594, 52, 212), "cutaway", null, null),
    // Full-height 2-flight solid stone stair rising cleanly from Hall floor (y=806) straight through aperture into Keep (y=594)!
    stairs(484, 806, 48, 104, 9, { tint: null, flip: false, solid: true }),
    shape(box(484, 698, 48, 6), "masonry", null, null),
    stairs(484, 698, 48, 102, 9, { tint: null, flip: true, solid: true }),
    pen([[482, 594], [482, 806]], 0.9, { press: [1, 1], curved: false }),
    pen([[534, 594], [534, 750]], 0.9, { press: [1, 1], curved: false }),
    // Arched upper landing doorway opening cleanly onto the Keep chamber floor (y=594)!
    floorDoor(472, 594, 20, 48, "round"),
    shape(opening(452, 336, 26, 62, "pointed"), "glass", null, null),
    shape(opening(432, 486, 26, 64, "round"), "glass", null, null),
    pen(opening(452, 336, 26, 62, "pointed"), 0.85, { press: [0.9, 0.9], curved: false }),
    pen(opening(432, 486, 26, 64, "round"), 0.85, { press: [0.9, 0.9], curved: false }),
    floorDoor(536, 806, 20, 54, "pointed"),
  );

  return group(parts);
}

// Layer 3: Dr. Seward's Asylum — Two-Storey Victorian Cutaway with Cleanly Capped Central Stairwell,
// The Harkers' Room, Dr. Seward's Library (canonically labeled!), Renfield's Room & Barred Window, and Dr. Seward's Study.
function drawSewardsAsylum() {
  const parts = [];

  // Main Victorian institutional building shell (x=820..1366, y=268..812)
  parts.push(
    shape(box(820, 268, 546, 544), "masonry", null, "brick"),
    shape([[812, 268], [858, 220], [1328, 220], [1374, 268]], "roof", null, "horizontal"),
    shape(box(876, 188, 22, 42), "masonry", null, "brick"),
    shape(box(1288, 188, 22, 42), "masonry", null, "brick"),
    // Split horizontal floor deck cleanly at the enclosed central staircase shaft (x=1086..1142)!
    line([[822, 526], [1086, 526]], 2.2, "deck"),
    line([[1142, 526], [1364, 526]], 2.2, "deck"),
    line([[820, 806], [1366, 806]], 2.4, "deck"),
  );

  // ── ENCLOSED CENTRAL STAIRWELL SHAFT — CAPPED CLEANLY AT THE ARCHED UPPER LANDING (y=444..806)! ──
  // Solid masonry wall bay sits above y=444 (ZERO hollow white chimney box shooting up to the roof!).
  parts.push(
    shape(opening(1086, 444, 56, 362, "round"), "cutaway", null, null),
    stairs(1088, 806, 52, 138, 11, { tint: null, flip: false, solid: true }),
    shape(box(1088, 662, 52, 8), "masonry", null, null),
    stairs(1088, 662, 52, 136, 11, { tint: null, flip: true, solid: true }),
    pen(opening(1086, 444, 56, 362, "round"), 1.0, { press: [1, 1], curved: false }),
    // Decorative Victorian arched fanlight transom window above the upper stairwell arch
    shape(opening(1100, 356, 28, 42, "round"), "glass", null, null),
    pen(opening(1100, 356, 28, 42, "round"), 0.85, { press: [0.9, 0.9], curved: false }),
    strokes([[[1114, 358], [1114, 398]], [[1102, 380], [1126, 380]]], 0.6),
  );

  // ── UPPER FLOOR (y=290..524) ──
  // 1. The Harkers' Room (x=834..1084)
  parts.push(
    shape(box(834, 290, 250, 234), "interior", null, null),
    sashWindow(820, 376, 20, 74, { barred: false }),
    sashWindow(940, 382, 36, 62, { barred: false }),
    // Carved Victorian bedstead (clean rectangular corner posts strictly flush, zero needle spikes!)
    shape(box(864, 490, 78, 22), "masonry", ACC.oak, null),
    shape(box(864, 464, 6, 60), "metal", null, null),
    shape(box(938, 474, 6, 50), "metal", null, null),
    // Dressing table with sturdy rectangular legs strictly UNDERNEATH tabletop
    shape(box(986, 490, 52, 8), "masonry", ACC.oak, null),
    shape(box(990, 498, 5, 26), "masonry", ACC.oakDk, null),
    shape(box(1029, 498, 5, 26), "masonry", ACC.oakDk, null),
    floorDoor(1076, 524, 20, 56),
  );

  // 2. Dr. Seward's Library (x=1144..1352) — canonically labeled from sources/dracula/!
  parts.push(
    shape(box(1144, 290, 208, 234), "interior", null, null),
    sashWindow(1176, 382, 34, 62, { barred: false }),
    sashWindow(1272, 382, 34, 62, { barred: false }),
    // Floor-to-ceiling bookcase & reading table with blunt rectangular legs strictly UNDER tabletop!
    shape(box(1222, 440, 40, 84), "masonry", ACC.oakDk, null),
    strokes([[[1224, 460], [1260, 460]], [[1224, 480], [1260, 480]], [[1224, 500], [1260, 500]]], 0.7),
    shape(box(1284, 494, 52, 8), "masonry", ACC.oak, null),
    shape(box(1288, 502, 5, 22), "masonry", ACC.oakDk, null),
    shape(box(1327, 502, 5, 22), "masonry", ACC.oakDk, null),
    floorDoor(1134, 524, 20, 56),
  );

  // ── GROUND FLOOR (y=532..806) ──
  // 1. Renfield's Room & Barred Sash Window (x=834..1084) — ZERO unexplained horizontal wall line!
  parts.push(
    shape(box(834, 532, 250, 274), "interior", null, null),
    sashWindow(820, 640, 24, 92, { barred: true }),
    // Crisp architectural leader tick anchoring "Renfield’s window" cleanly to the barred sash sill
    pen([[796, 688], [818, 688]], 0.9, { press: [0.9, 0.9], curved: false }),
    shape(ring(818, 688, 2.2, 2.2, 8), "masonry", null, null),
    // Iron institutional cot with blunt rectangular end-posts strictly flush (zero needle spikes!)
    shape(box(918, 778, 82, 16), "metal", null, null),
    shape(box(918, 764, 5, 42), "metal", null, null),
    shape(box(995, 770, 5, 36), "metal", null, null),
    // Wooden cell stool with clean rectangular legs strictly UNDERNEATH seat!
    shape(box(864, 784, 26, 7), "masonry", ACC.oak, null),
    shape(box(867, 791, 4, 15), "masonry", ACC.oakDk, null),
    shape(box(883, 791, 4, 15), "masonry", ACC.oakDk, null),
    floorDoor(1076, 806, 20, 58),
  );

  // 2. Dr. Seward's Study: Safe, Hearth & Typed Papers Table (x=1144..1352)
  parts.push(
    shape(box(1144, 532, 208, 274), "interior", null, null),
    floorDoor(1134, 806, 20, 58),
    sashWindow(1292, 616, 38, 62, { barred: false }),
    // Heavy Victorian iron Safe (asylum-safe)
    shape(box(1162, 740, 32, 66), "metal", null, "cross"),
    shape(box(1167, 746, 22, 54), "metal", null, null),
    shape(ring(1178, 772, 4.2, 4.2, 10), "metal", ACC.gold, null),
    // Carved Stone Fireplace & Hearth (asylum-hearth)
    shape(box(1224, 724, 46, 82), "masonry", null, "brick"),
    shape(box(1218, 718, 58, 8), "masonry", null, null),
    shape(opening(1234, 754, 26, 52, "round"), "roof", ACC.hearth, null),
    // Study Writing Desk holding Phonograph & Stacked Manifold Typescript (asylum-papers)
    shape(box(1286, 762, 60, 10), "masonry", ACC.oak, null),
    shape(box(1290, 772, 14, 34), "masonry", ACC.oakDk, null),
    shape(box(1328, 772, 14, 34), "masonry", ACC.oakDk, null),
    shape(box(1312, 752, 24, 10), "cutaway", ACC.paper, null),
    pen([[1314, 757], [1334, 757]], 0.6, { press: [0.8, 0.8], curved: false }),
    shape(box(1292, 750, 14, 12), "metal", ACC.gold, null),
  );

  return group(parts);
}

function scene() {
  return group(
    drawGroundsAndWall(),
    drawCarfaxAbbey(),
    drawSewardsAsylum(),
    titlePlaque(34, 32, 366, 86),
  );
}

module.exports = { scene };
