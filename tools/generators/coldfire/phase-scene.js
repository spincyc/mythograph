// Archival museum-print architectural street cross-section & phase diagram for coldfire-phase (standard: 3).
// Renders Jaggonath street from Noon to True Night across four measured architectural phase bays
// (Solar / Core & Quake / Moons & Tidal / True Night) over a unified subterranean bedrock & relic crypt
// cross-section, with a bottom museum title plaque & canonical system key plinth.
// Strictly reference-only: horizon 960, sOf = 0, ZERO dark-ground night skies, ZERO cartoon figures.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, ring, arc, box, times, shape, line, opening } = K;
const { facet, pen, strokes, joined, diamond } = P;

const STREET = 582;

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
  sunWhite: "#fffdf0",
  sunCore: "#f7e094",
  crimson: "#b44f42",
  sage: "#a6bd96",
  sageDk: "#89a27d",
  waterLit: "#9ec4cc",
  slateLit: "#c2ccd4",
  slateMid: "#99a7b4",
  slateDk: "#788898",
  violetTint: "#b2a0c0",
  glass: "#d6eaee",
};

const closedPen = (pts, w = 1, opts = {}) => pen([...pts, pts[0]], w, { curved: false, ...opts });

// Chamfered or rectangular archival museum plaque.
function plaque(x, y, w, h, { c = 6, kind = "cutaway", hatch = null, inner = true, pins = false } = {}) {
  const outer = c > 0
    ? [
        [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
        [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
      ]
    : box(x, y, w, h);
  const d = 4.0;
  const inPts = c > 0
    ? [
        [x + c + 1.6, y + d], [x + w - c - 1.6, y + d], [x + w - d, y + c + 1.6], [x + w - d, y + h - c - 1.6],
        [x + w - c - 1.6, y + h - d], [x + c + 1.6, y + h - d], [x + d, y + h - c - 1.6], [x + d, y + c + 1.6],
      ]
    : box(x + d, y + d, w - 2 * d, h - 2 * d);
  const parts = [
    shape(outer, kind, null, hatch),
    closedPen(outer, 1.3, { press: [1, 1] }),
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

// Battered vaulted crypt/chamber outline.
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

// Engraved geometric ward-sigil emblem over doors & lintels (closed outer ring!).
function wardSigil(cx, cy, r = 8) {
  return group(
    shape(ring(cx, cy, r, r, 12), "glass", PAL.glass, null),
    closedPen(ring(cx, cy, r, r, 12), 0.9, { tint: PAL.slateDk, press: [0.9, 0.9] }),
    facet(diamond(cx, cy, r * 0.52, r * 0.52), PAL.sunCore, false),
  );
}

// Tapered architectural cypress silhouette for civic plaza lawn.
function plazaCypress(x, y, h = 48, w = 13) {
  const pts = [
    [x, y - h],
    [x + w * 0.42, y - h * 0.72],
    [x + w * 0.56, y - h * 0.44],
    [x + w * 0.38, y - h * 0.16],
    [x - w * 0.38, y - h * 0.16],
    [x - w * 0.56, y - h * 0.44],
    [x - w * 0.42, y - h * 0.72],
  ];
  return group(
    shape(box(x - 1.4, y - h * 0.2, 2.8, h * 0.2), "masonry", PAL.stoneDk, null),
    shape(pts, "masonry", PAL.sage, "diagonal"),
    closedPen(pts, 0.7, { press: [0.85, 0.85] }),
  );
}

// Classical architectural column divider separating the 4 measured phase bays.
function bayPier(x, y0, y1) {
  return group(
    shape(box(x - 4, y0, 8, y1 - y0), "masonry", null, "horizontal"),
    shape(box(x - 6, y0, 12, 7), "masonry", PAL.stoneLit, null),
    shape(box(x - 6, y1 - 7, 12, 7), "masonry", PAL.stoneShd, null),
  );
}

// Layer 1: Four measured architectural phase bays & top celestial observatory register (y=28..178)
function drawCelestialRegister() {
  const parts = [];
  const bays = [
    [40, 358],
    [378, 692],
    [712, 1024],
    [1044, 1360],
  ];

  parts.push(
    shape(box(32, 26, 1336, 5), "masonry", PAL.stoneShd, null),
    bayPier(34, 30, STREET),
    bayPier(368, 30, STREET),
    bayPier(702, 30, STREET),
    bayPier(1034, 30, STREET),
    bayPier(1366, 30, STREET),
  );
  bays.forEach(([x0, x1]) => {
    parts.push(
      plaque(x0, 34, x1 - x0, 138, { c: 0, kind: "cutaway", inner: true }),
      plaque(x0, 180, x1 - x0, STREET - 180, { c: 0, kind: "interior", inner: false }),
    );
  });

  // Bay 1 Celestial Emblem: Noon Sun astrolabe dial (closed outer ring!)
  parts.push(
    shape(ring(106, 102, 26, 26, 20), "glass", PAL.sunCore, null),
    facet(ring(106, 102, 15, 15, 16), PAL.sunWhite, false),
    closedPen(ring(106, 102, 33, 33, 22), 0.75, { press: [0.9, 0.9] }),
    strokes(
      times(12, (i) => {
        const a = (i * Math.PI) / 6;
        return [
          [106 + Math.cos(a) * 28, 102 + Math.sin(a) * 28],
          [106 + Math.cos(a) * 40, 102 + Math.sin(a) * 40],
        ];
      }),
      1.05,
      PAL.gold,
    ),
    line([[48, 102], [164, 102]], 0.6, "guide"),
  );

  // Bay 2 Celestial Emblem: Galactic Core concentric arcs (closed outer ellipse!)
  parts.push(
    shape(ring(535, 86, 48, 22, 20), "glass", PAL.ochre, null),
    facet(ring(535, 86, 32, 14, 18), PAL.sunCore, false),
    facet(ring(535, 86, 16, 7, 14), PAL.sunWhite, false),
    closedPen(ring(535, 86, 62, 28, 22), 0.75, { press: [0.9, 0.9] }),
    strokes(
      [
        [[462, 86], [608, 86]],
        [[535, 50], [535, 122]],
      ],
      0.7,
      PAL.gold,
    ),
  );

  // Bay 3 Celestial Emblem: Three Moons orbital diagram (Domina, Prima, retrograde Loki/Casca)
  parts.push(
    pen(arc(868, 120, 134, 68, 198, 342, 18), 0.75, { press: [0.9, 0.9] }),
    pen(arc(868, 130, 110, 52, 202, 338, 16), 0.65, { press: [0.85, 0.85] }),
    shape(ring(790, 78, 16, 16, 16), "masonry", PAL.stoneLit, null),
    shape(ring(868, 66, 12, 12, 14), "glass", PAL.glass, null),
    shape(ring(946, 82, 8.5, 8.5, 12), "metal", PAL.slateLit, null),
    pen(smooth([[790, 96], [830, 108], [868, 96], [908, 108], [946, 98]], 10), 0.9, { tint: PAL.waterLit, press: [0.8, 0.8] }),
  );

  // Bay 4 Celestial Emblem: True Night triple-moon occultation schematic
  parts.push(
    pen(arc(1292, 112, 46, 46, 180, 360, 16), 0.8, { press: [0.9, 0.9] }),
    pen([[1238, 112], [1346, 112]], 1.1, { press: [1, 1] }),
    shape(ring(1264, 104, 9, 9, 12), "metal", PAL.slateMid, null),
    shape(ring(1292, 92, 12, 12, 14), "metal", PAL.violetTint, null),
    shape(ring(1320, 106, 7.5, 7.5, 12), "metal", PAL.slateLit, null),
    strokes(times(5, (i) => [[1252 + i * 20, 112], [1252 + i * 20, 119]]), 0.75, PAL.slateDk),
  );

  return group(parts);
}

// Layer 2: Jaggonath Street Architectural Elevation across all four bays (y=248..582)
function drawStreetElevation() {
  const parts = [];

  // Continuous stone street-paving deck & kerbstone elevation (y=582..600)
  parts.push(
    shape(box(32, STREET, 1336, 16), "masonry", PAL.stoneMid, "horizontal"),
    line([[32, STREET], [1368, STREET]], 1.6, "deck"),
    strokes(times(34, (i) => [[52 + i * 38, STREET + 2], [52 + i * 38, STREET + 14]]), 0.6, PAL.stoneDk),
  );

  // ---- BAY 1: Jaggonath Two-Storey Houses & The Fae Shoppe (x=40..358) ----
  parts.push(
    shape(box(48, 390, 68, STREET - 390), "masonry", PAL.stoneLit, "brick"),
    shape([[44, 390], [82, 356], [120, 390]], "roof", PAL.tileRoof, null),
    shape(box(62, 418, 16, 26), "glass", PAL.sunCore, null),
    shape(box(88, 418, 16, 26), "glass", PAL.sunCore, null),
    shape(opening(68, 520, 28, 62, "round"), "interior", PAL.stoneShd, null),
    wardSigil(82, 504, 7),

    shape(box(118, 404, 78, STREET - 404), "masonry", PAL.stoneMid, "brick"),
    shape([[114, 404], [157, 372], [200, 404]], "roof", PAL.tileDk, null),
    shape(box(134, 430, 18, 26), "glass", PAL.sunCore, null),
    shape(box(164, 430, 18, 26), "glass", PAL.sunCore, null),
    shape(opening(142, 522, 30, 60, "round"), "cutaway", null, null),
    wardSigil(157, 506, 7),

    // Cutaway Elevation: THE FAE SHOPPE (x=208..352)
    shape(box(208, 374, 144, STREET - 374), "masonry", PAL.stoneLit, "brick"),
    shape([[202, 374], [280, 332], [358, 374]], "roof", PAL.tileRoof, null),
    shape(box(220, 388, 120, 74), "cutaway", null, null),
    shape(box(236, 438, 88, 16), "masonry", PAL.ochre, null),
    // Chart & specimen shelves in Ciani's upper workroom
    strokes([[[234, 404], [326, 404]], [[234, 420], [326, 420]]], 0.75, PAL.stoneDk),
    ...times(4, (i) => shape(diamond(246 + i * 22, 412, 3.8, 5.5), "glass", PAL.glass, null)),
    // Lower shopfront bow window with mullions & warded door
    shape(box(220, 474, 120, 108), "cutaway", null, null),
    shape(opening(228, 508, 54, 74, "round"), "glass", PAL.glass, null),
    strokes([[[255, 510], [255, 582]], [[228, 546], [282, 546]]], 0.65, PAL.slateDk),
    shape(opening(294, 514, 36, 68, "round"), "interior", PAL.stoneMid, null),
    wardSigil(280, 488, 10),
  );

  // ---- BAY 2: The Central Plaza & Senzei's Warded House (x=378..692) ----
  parts.push(
    shape(
      smooth([[386, STREET], [398, 566], [472, 564], [546, 566], [558, STREET]], 12),
      "masonry",
      PAL.sage,
      "horizontal",
    ),
    // Flanking civic cypresses framing the plaza pagoda
    plazaCypress(398, 566, 58, 15),
    plazaCypress(508, 566, 50, 13),
    // Classical plaza pagoda pavilion
    shape([[408, 488], [456, 456], [504, 488]], "roof", PAL.tileRoof, null),
    shape(box(418, 488, 76, 78), "cutaway", null, null),
    ...times(4, (i) => shape(box(424 + i * 20, 490, 7, 74), "masonry", PAL.stoneLit, null)),
    // Quake-siren belfry tower beside the plaza
    shape(box(518, 392, 34, STREET - 392), "masonry", PAL.stoneMid, "brick"),
    shape([[514, 392], [535, 362], [556, 392]], "roof", PAL.slateDk, null),
    shape(opening(526, 404, 18, 28, "round"), "cutaway", null, null),
    shape(ring(535, 418, 5.5, 5.5, 10), "metal", PAL.gold, null),

    // Narrow Warded Two-Storey Brick House: SENZEI'S HOUSE
    shape(box(566, 368, 120, STREET - 368), "masonry", PAL.stoneShd, "brick"),
    shape([[560, 368], [626, 326], [692, 368]], "roof", PAL.tileDk, null),
    shape(box(580, 386, 92, 82), "cutaway", null, null),
    ...times(3, (i) => shape(diamond(600 + i * 26, 434, 6, 10), "glass", PAL.glass, null)),
    shape(box(580, 480, 92, 102), "cutaway", null, null),
    shape(opening(608, 514, 36, 68, "round"), "interior", PAL.stoneMid, null),
    wardSigil(626, 496, 10),
    wardSigil(592, 402, 6.5),
    wardSigil(660, 402, 6.5),
  );

  // ---- BAY 3: The Cathedral of Jaggonath & Patriarch's Rooms (x=712..1024) ----
  parts.push(
    shape(box(726, 376, 284, STREET - 376), "masonry", PAL.stoneLit, "brick"),
    // Central bell-tower & Gothic spire lowered slightly so centered "THE CATHEDRAL" crowns it with generous air!
    shape(box(822, 324, 92, 258), "masonry", PAL.stoneLit, "brick"),
    shape([[818, 324], [868, 260], [918, 324]], "roof", PAL.slateMid, null),
    pen([[868, 240], [868, 262]], 1.4, { press: [1, 1] }),
    pen([[860, 248], [876, 248]], 1.2, { press: [1, 1] }),
    // Cathedral rose window (closed inner ring!) & unwarded pointed portal
    shape(ring(868, 372, 24, 24, 20), "glass", PAL.sunCore, null),
    closedPen(ring(868, 372, 14, 14, 16), 0.75, { press: [0.9, 0.9] }),
    strokes(
      times(8, (i) => {
        const a = (i * Math.PI) / 4;
        return [[868, 372], [868 + Math.cos(a) * 24, 372 + Math.sin(a) * 24]];
      }),
      0.7,
      PAL.stoneDk,
    ),
    shape(opening(836, 474, 64, 108, "pointed"), "cutaway", null, null),
    shape(opening(850, 504, 36, 78, "pointed"), "interior", PAL.stoneShd, null),
    shape(opening(930, 412, 26, 74, "pointed"), "glass", PAL.glass, null),
    shape(opening(968, 412, 26, 74, "pointed"), "glass", PAL.glass, null),
    shape(opening(942, 510, 44, 72, "pointed"), "cutaway", null, null),
    // Cutaway West Wing: THE PATRIARCH'S ROOMS
    shape(box(736, 396, 80, 104), "cutaway", null, null),
    shape(opening(758, 412, 36, 50, "pointed"), "glass", PAL.sunCore, null),
    shape(box(752, 476, 48, 18), "masonry", PAL.ochre, null),
    line([[868, 560], [868, 636]], 1.25, "stair"),
  );

  // ---- BAY 4: Narilka's Home & The Annex (x=1044..1360) ----
  parts.push(
    shape(box(1054, 384, 132, STREET - 384), "masonry", PAL.stoneMid, "brick"),
    shape([[1048, 384], [1120, 344], [1192, 384]], "roof", PAL.tileRoof, null),
    shape(box(1068, 404, 104, 72), "cutaway", null, null),
    shape(box(1082, 418, 22, 32), "glass", PAL.glass, null),
    shape(box(1136, 418, 22, 32), "glass", PAL.glass, null),
    shape(box(1068, 488, 104, 94), "cutaway", null, null),
    shape(opening(1102, 518, 36, 64, "round"), "interior", PAL.stoneShd, null),
    wardSigil(1120, 502, 7.5),

    shape(box(1200, 346, 152, STREET - 346), "masonry", PAL.stoneLit, "brick"),
    shape([[1194, 346], [1276, 304], [1358, 346]], "roof", PAL.slateDk, null),
    shape(box(1214, 366, 124, 92), "cutaway", null, null),
    shape(opening(1248, 384, 56, 56, "pointed"), "glass", PAL.violetTint, null),
    pen([[1276, 384], [1276, 440]], 0.85, { press: [0.9, 0.9] }),
    pen([[1248, 412], [1304, 412]], 0.85, { press: [0.9, 0.9] }),
    shape(box(1214, 472, 124, 110), "cutaway", null, null),
    shape(opening(1254, 508, 44, 74, "round"), "interior", PAL.stoneShd, null),
    // Stone storm-drain / cellar grates embedded beneath Bay 4 curb
    ...times(3, (i) =>
      group(
        shape(box(1086 + i * 96, STREET + 4, 34, 12), "metal", PAL.slateDk, null),
        strokes(
          times(4, (k) => [[1093 + i * 96 + k * 7, STREET + 4], [1093 + i * 96 + k * 7, STREET + 16]]),
          0.7,
          PAL.stoneLit,
        ),
      ),
    ),
  );

  return group(parts);
}

// Layer 3: Contoured Geological Bedrock Cross-Section, Earth-Fae Stratum & Subterranean Relic Crypt (y=598..792)
// Framed cleanly on left & right by masonry retaining piers so there are ZERO bare vertical bedrock cuts!
function drawSubterraneanBedrock() {
  const parts = [];

  const crustTop = smooth(
    [[38, 598], [260, 601], [540, 597], [868, 600], [1160, 598], [1362, 600]],
    26,
  );
  const midSeam = smooth(
    [[38, 676], [220, 668], [430, 678], [544, 650], [660, 674], [868, 682], [1120, 668], [1362, 678]],
    24,
  );
  const bedBot = smooth(
    [[38, 790], [320, 786], [700, 792], [1080, 786], [1362, 790]],
    26,
  );
  const veinTop = smooth(
    [[44, 680], [240, 674], [440, 680], [536, 646], [566, 646], [648, 678], [1060, 674], [1356, 682]],
    22,
  );
  const veinBot = smooth(
    [[44, 706], [240, 700], [460, 706], [552, 686], [656, 704], [1060, 702], [1356, 708]],
    22,
  );

  parts.push(
    shape([...crustTop, ...bedBot.slice().reverse()], "foundation", PAL.rockTop, "diagonal"),
    shape([...midSeam, ...bedBot.slice().reverse()], "foundation", PAL.rockDeep, "cross"),
    // Framing masonry retaining piers covering both bedrock edges cleanly (eliminates upright-cut warning!)
    shape(box(28, 596, 14, 198), "masonry", PAL.stoneShd, "brick"),
    shape(box(1358, 596, 14, 198), "masonry", PAL.stoneShd, "brick"),
    // Horizontal Earth-Fae mineral vein rising toward Bay 2 quake fault
    shape([...veinTop, ...veinBot.slice().reverse()], "masonry", PAL.ochre, "horizontal"),
    // Sculpted stepped tectonic fault fissure bursting upward beneath Bay 2 plaza/siren
    shape(
      [[532, 662], [540, 636], [534, 624], [544, 600], [558, 600], [566, 626], [560, 640], [570, 662]],
      "masonry",
      PAL.tileRoof,
      "diagonal",
    ),
    pen([[546, 662], [550, 634], [546, 620], [551, 600]], 1.25, { tint: PAL.sunCore, press: [0.9, 0.9], curved: false }),
    // Left subterranean Earth-fae title plaque
    plaque(58, 654, 272, 66, { c: 7, kind: "cutaway", inner: true }),

    // Excavated Cathedral Vault: THE RELIC CHAMBER
    shape(vaultPoly(762, 616, 212, 170, { spring: 0.34, n: 14 }), "masonry", PAL.stoneShd, "brick"),
    shape(vaultPoly(776, 628, 184, 150, { spring: 0.34, n: 12 }), "cutaway", null, null),
    shape(box(830, 720, 76, 18), "masonry", PAL.stoneMid, null),
    shape(
      [[862, 684], [874, 684], [878, 696], [878, 718], [858, 718], [858, 696]],
      "glass",
      PAL.sunCore,
      null,
    ),
    facet(ring(868, 704, 5.5, 5.5, 10), PAL.sunWhite, false),
    pen([[864, 678], [872, 678]], 1.4, { press: [1, 1] }),
    // Cellar vault shafts beneath Bay 4 curb grates
    ...times(3, (i) =>
      shape(vaultPoly(1080 + i * 96, 604, 46, 52, { spring: 0.42, n: 8 }), "interior", PAL.slateLit, "cross"),
    ),
  );

  return group(parts);
}

// Layer 4: Bottom Museum Title Plaque & Canonical Structural Rules Plinth (y=802..934)
function drawFooterPlinth() {
  const parts = [];

  parts.push(
    plaque(38, 802, 536, 132, { c: 8, pins: true }),
    pen([[82, 850], [530, 850]], 0.7, { press: [0.9, 0.9] }),
    facet(diamond(306, 850, 3.2, 3.2), PAL.gold, false),
  );

  parts.push(
    plaque(594, 802, 768, 132, { c: 8, pins: true }),
    line([[850, 816], [850, 922]], 0.75, "guide"),
    line([[1106, 816], [1106, 922]], 0.75, "guide"),
    wardSigil(722, 846, 18),
    shape([[944, 856], [966, 856], [974, 834], [984, 862], [992, 844], [1012, 844], [1012, 850], [995, 850], [984, 870], [974, 844], [968, 862], [944, 862]], "roof", PAL.crimson, null),
    shape(ring(1212, 846, 9, 9, 12), "metal", PAL.slateMid, null),
    shape(ring(1234, 846, 13, 13, 14), "metal", PAL.violetTint, null),
    shape(ring(1256, 846, 8, 8, 12), "metal", PAL.slateLit, null),
    pen([[1194, 864], [1274, 864]], 0.9, { press: [0.9, 0.9] }),
  );

  return group(parts);
}

function scene() {
  return group(
    drawCelestialRegister(),
    drawStreetElevation(),
    drawSubterraneanBedrock(),
    drawFooterPlinth(),
  );
}

module.exports = { scene, STREET, PAL };
