// Museum-print engraved architectural ship profiles, Callao damaged hulk, Río Hato bluff,
// Veracruz harbor arch & unfinished market church, Chris's solo sloop, and Campeche wreck
// timber for The Ship's Company (pirate-freedom-genealogy, standard: 3).
// Style-native ink linework (tint: null) + high-to-mid-luma archival pigments engineered so
// Folio (Parchment), Blueprint (Relief), and monochrome Ink all read with crisp contrast.
// Strictly reference-only: ZERO dark backdrop bands, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, shape, line, box: rectBox, ring, arc, smooth } = K;
const { facet, pen, strokes, joined } = P;

const PAL = {
  oakLit: "#e4cea6",
  oakMid: "#c9aa7c",
  oakDk: "#a8865c",
  hullWalnut: "#b6926c",
  hullSloop: "#d0ac7c",
  hullMag: "#a29282",
  hullRosa: "#c88c7a",
  hullWhite: "#f6efe0",
  hullSabina: "#b0886e",
  brass: "#e2b658",
  terracotta: "#c67250",
  canvas: "#f5eee0",
  canvasShd: "#dcd1ba",
  spar: "#b89668",
  ironLit: "#c4ced6",
  stoneLit: "#eee4cd",
  stoneMid: "#d8c8a8",
  waterLit: "#b4d2d6",
  crimson: "#d84c3c",
  // Cohort pigments (distinct archival hues; all luma >= 0.44 for crisp Blueprint & Folio)
  chris: "#d84c3c",
  newArk: "#d69a2c",
  magdelena: "#349a76",
  rosa: "#966cb2",
  castillo: "#4288be",
  sabina: "#d87646",
  turned: "#9ab02a",
  ignacio: "#aa8868",
};

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// Style-native tintless ink for rigging & fine architectural linework (adapts to Folio, Blueprint, Ink)
const inkStroke = (pts, w = 1.0) => pen(pts, w, { press: [1, 1], curved: false });
const spar = (a, b, w = 2.6) =>
  group(
    pen([a, b], w, { tint: PAL.spar, press: [1, 0.78], curved: false }),
    pen([a, b], Math.max(0.75, w * 0.34), { press: [1, 0.8], curved: false }),
  );
const ropes = (list, w = 0.85) => list.map((pts) => pen(pts, w, { press: [0.9, 0.9], curved: false }));

// Crisp engraved square sail with yard & fold shadow
const square = (x, y0, y1, w0, w1, tint = PAL.canvas) => {
  const m = (y0 + y1) / 2,
    belly = Math.max(w0, w1) * 1.06,
    foot = y1 - (y1 - y0) * 0.1;
  return group(
    shape(
      [
        [x - w0, y0],
        [x + w0, y0],
        [x + belly, m],
        [x + w1, y1],
        [x, foot],
        [x - w1, y1],
        [x - belly * 0.86, m],
      ],
      "masonry",
      tint,
      null,
    ),
    facet(
      [
        [x - w0, y0],
        [x - w0 * 0.28, y0],
        [x - belly * 0.25, m],
        [x - w1 * 0.4, foot],
        [x - w1, y1],
        [x - belly * 0.86, m],
      ],
      PAL.canvasShd,
      false,
    ),
    spar([x - w0 - 2.5, y0 - 0.8], [x + w0 + 2.5, y0 - 0.8], 2.0),
  );
};

// Small square spritsail under bowsprit
const spritsail = (x, y, w, h, tint = PAL.canvas) =>
  group(
    shape(
      [
        [x - w, y],
        [x + w, y],
        [x + w * 1.1, y + h],
        [x, y + h * 0.86],
        [x - w * 1.1, y + h],
      ],
      "masonry",
      tint,
      null,
    ),
    spar([x - w - 2, y - 0.6], [x + w + 2, y - 0.6], 1.8),
  );

// Gaff fore-and-aft sail
const gaffsail = (throat, peak, clew, tack, tint = PAL.canvas) =>
  group(
    shape([throat, peak, clew, tack], "masonry", tint, null),
    facet([lerp(throat, peak, 0.55), peak, clew, lerp(clew, tack, 0.45)], PAL.canvasShd, false),
    spar(throat, lerp(throat, peak, 1.05), 2.1),
    spar(tack, lerp(tack, clew, 1.04), 2.4),
  );

// Triangular staysail / jib
const jib = (head, tack, sheet, tint = PAL.canvas) => shape([head, tack, sheet], "masonry", tint, null);

// Cohort masthead pennant
const pennant = (x, y, tint, l = 22) =>
  shape(
    [
      [x, y],
      [x - l, y + 1],
      [x - l * 0.72, y + 4.5],
      [x - l, y + 8],
      [x, y + 8],
    ],
    "masonry",
    tint,
    null,
  );

// Clean hull elevation silhouette with horizontal wale linework
function hull(outline, tint, wales = []) {
  return group(
    shape(outline, "masonry", tint, null),
    wales.map((pts) => inkStroke(pts, 1.25)),
  );
}

const ports = (list, w = 4.6, h = 4.2) =>
  list.map(([x, y]) => shape(rectBox(x - w / 2, y - h / 2, w, h), "interior", null, null));

const rowPts = (x0, x1, n, y) =>
  times(n, (i) => {
    const x = x0 + ((x1 - x0) * i) / Math.max(1, n - 1);
    return [x, typeof y === "function" ? y(x) : y];
  });

// 1 ── New Ark (formerly Duquesa de Corruna): broad 3-masted slave ship, high aft cabin
function newArk() {
  const out = [
    [-4, -86],
    [30, -84],
    [34, -70],
    [70, -66],
    [122, -64],
    [168, -68],
    [194, -76],
    [186, -42],
    [172, -10],
    [152, 4],
    [30, 4],
    [8, -12],
    [0, -44],
  ];
  return {
    long: 194,
    rigging: group(
      ropes([
        [[96, -218], [150, -172]],
        [[150, -198], [220, -104]],
        [[42, -152], [96, -184]],
        [[42, -152], [24, -84]],
        [[96, -184], [78, -66]],
        [[96, -184], [114, -66]],
        [[150, -166], [134, -66]],
        [[150, -166], [164, -68]],
      ]),
      spar([186, -74], [224, -106], 3.4),
      spritsail(210, -92, 10, 13),
      spar([42, -80], [42, -164], 3.2),
      spar([96, -64], [96, -224], 4.2),
      spar([150, -66], [150, -204], 3.8),
      shape([[58, -152], [46, -94], [10, -96], [22, -124]], "masonry", PAL.canvas, null),
      spar([6, -94], [60, -156], 2.2),
      square(42, -160, -138, 10, 13),
      square(96, -218, -196, 12, 15),
      square(96, -190, -148, 17, 23),
      square(96, -142, -86, 24, 28),
      square(150, -198, -178, 10, 13),
      square(150, -172, -136, 15, 19),
      square(150, -130, -86, 20, 23),
      pennant(96, -234, PAL.newArk, 24),
    ),
    body: group(
      hull(out, PAL.hullWalnut, [
        [[2, -52], [188, -54]],
        [[4, -28], [178, -30]],
      ]),
      ports([[54, -40], [84, -40], [114, -40], [144, -40]], 6.0, 5.2),
      ports([[7, -74], [16, -74], [25, -74]], 4.4, 5.2),
    ),
  };
}

// 2 ── Windward: swift single-masted sloop with gaff sail & jib
function windward() {
  const out = [
    [-2, -48],
    [32, -45],
    [66, -46],
    [98, -56],
    [92, -28],
    [80, -4],
    [60, 4],
    [18, 4],
    [4, -8],
    [0, -24],
  ];
  return {
    long: 98,
    rigging: group(
      spar([86, -50], [122, -68], 2.8),
      ropes([
        [[58, -144], [120, -67]],
        [[58, -144], [-10, -56]],
        [[58, -124], [48, -46]],
        [[58, -124], [68, -46]],
      ]),
      spar([58, -44], [58, -148], 3.8),
      gaffsail([56, -118], [12, -140], [-18, -58], [56, -56]),
      jib([60, -134], [118, -68], [66, -58]),
      pennant(58, -156, PAL.oakLit, 16),
    ),
    body: hull(out, PAL.hullSloop, [
      [[2, -38], [92, -44]],
      [[4, -22], [86, -24]],
    ]),
  };
}

// 3 ── Magdelena: flush-deck 3-masted warship, brass gun-stripe & ports
function magdelena() {
  const out = [
    [-4, -66],
    [42, -61],
    [92, -60],
    [142, -63],
    [176, -72],
    [168, -36],
    [152, -4],
    [126, 5],
    [32, 5],
    [10, -4],
    [0, -30],
  ];
  return {
    long: 176,
    rigging: group(
      ropes([
        [[86, -196], [134, -162]],
        [[134, -178], [204, -96]],
        [[34, -134], [86, -164]],
        [[34, -134], [24, -62]],
        [[86, -164], [72, -60]],
        [[86, -164], [100, -60]],
        [[134, -152], [122, -62]],
        [[134, -152], [146, -63]],
      ]),
      spar([166, -68], [208, -96], 3.2),
      spar([34, -62], [34, -150], 3.2),
      spar([86, -60], [86, -202], 4.2),
      spar([134, -62], [134, -184], 3.6),
      gaffsail([32, -108], [4, -124], [-14, -70], [32, -68]),
      square(34, -146, -118, 9, 13),
      square(86, -196, -174, 12, 16),
      square(86, -168, -132, 18, 22),
      square(86, -126, -80, 24, 26),
      square(134, -178, -158, 10, 13),
      square(134, -152, -122, 15, 18),
      square(134, -116, -80, 19, 21),
      jib([138, -146], [202, -94], [158, -78]),
      pennant(86, -212, PAL.magdelena, 24),
    ),
    body: group(
      hull(out, PAL.hullMag, [[[4, -24], [160, -26]]]),
      facet([[0, -56], [90, -52], [174, -61], [172, -46], [90, -39], [1, -43]], PAL.brass, false),
      ports(rowPts(18, 154, 8, -48), 5.2, 4.6),
    ),
  };
}

// 4 ── Rosa: damaged mainmast stump with rigged jury spar
function rosa() {
  const out = [
    [-6, -80],
    [26, -76],
    [30, -62],
    [72, -58],
    [114, -60],
    [150, -70],
    [144, -38],
    [128, -6],
    [104, 5],
    [30, 5],
    [10, -4],
    [0, -32],
  ];
  return {
    long: 150,
    rigging: group(
      ropes([
        [[112, -178], [176, -96]],
        [[30, -142], [74, -114]],
        [[74, -114], [108, -88]],
        [[30, -132], [20, -76]],
        [[112, -146], [100, -60]],
        [[112, -146], [124, -62]],
      ]),
      spar([142, -68], [180, -98], 3.2),
      spar([30, -76], [30, -156], 3.2),
      spar([112, -60], [112, -186], 3.8),
      // Splintered mainmast stump + rigged jury spar
      shape([[67, -58], [68, -76], [71, -72], [74, -78], [75, -58]], "masonry", PAL.spar, null),
      spar([75, -64], [78, -116], 2.8),
      gaffsail([76, -106], [52, -116], [40, -70], [74, -68]),
      square(30, -150, -118, 12, 15),
      square(30, -112, -88, 16, 17),
      square(112, -180, -158, 11, 14),
      square(112, -152, -118, 16, 19),
      square(112, -112, -78, 20, 22),
      pennant(112, -196, PAL.rosa, 24),
    ),
    body: group(
      hull(out, PAL.hullRosa, [
        [[0, -48], [148, -54]],
        [[4, -24], [136, -26]],
      ]),
      ports(rowPts(38, 122, 5, -38), 5.2, 4.6),
      ports([[6, -68], [15, -67]], 4.2, 4.8),
    ),
  };
}

// 5 ── Castillo Blanco: long low white galley-frigate, raked masts, sweeps & double spritsails
function castillo() {
  const out = [
    [-6, -56],
    [20, -54],
    [26, -48],
    [96, -45],
    [164, -47],
    [214, -58],
    [200, -28],
    [176, -4],
    [140, 5],
    [32, 5],
    [10, -4],
    [0, -22],
  ];
  const base = [70, -48],
    head = [56, -184],
    fore = [138, -47],
    top = [158, -178];
  return {
    long: 214,
    rigging: group(
      spar([204, -54], [254, -78], 3.2),
      spritsail(244, -70, 7.5, 10),
      spritsail(224, -62, 8.5, 11),
      ropes([
        [top, [252, -77]],
        [[151, -142], [228, -66]],
        [head, [-4, -58]],
        [head, top],
      ]),
      spar(base, head, 3.8),
      spar(fore, top, 3.6),
      gaffsail([59, -148], [22, -168], [-8, -60], [68, -56]),
      gaffsail([150, -142], [110, -158], [88, -56], [140, -54]),
      jib([155, -152], [238, -71], [166, -60]),
      pennant(56, -194, PAL.castillo, 24),
    ),
    body: group(
      times(8, (i) => inkStroke([[36 + i * 18, -36], [26 + i * 18, 9]], 1.4)),
      hull(out, PAL.hullWhite, [
        [[0, -42], [208, -48]],
        [[6, -22], [190, -24]],
      ]),
    ),
  };
}

// 6 ── Santa Sabina de Roma (formerly San Vincente): two-deck Spanish galleon with red cross on mainsail
function sabina() {
  const out = [
    [-10, -134],
    [22, -126],
    [28, -108],
    [56, -102],
    [60, -90],
    [122, -86],
    [176, -92],
    [186, -102],
    [220, -112],
    [212, -68],
    [194, -18],
    [168, 5],
    [40, 5],
    [14, -4],
    [2, -38],
    [-2, -88],
  ];
  return {
    long: 220,
    rigging: group(
      ropes([
        [[112, -236], [170, -198]],
        [[170, -214], [244, -132]],
        [[48, -180], [112, -206]],
        [[48, -180], [36, -102]],
        [[112, -206], [96, -86]],
        [[112, -206], [128, -86]],
        [[170, -184], [156, -90]],
        [[170, -184], [184, -96]],
      ]),
      spar([210, -106], [250, -136], 4.0),
      spritsail(234, -120, 11, 14),
      spar([48, -104], [48, -194], 3.8),
      spar([112, -86], [112, -244], 4.8),
      spar([170, -90], [170, -222], 4.2),
      shape([[68, -176], [56, -116], [8, -136], [26, -158]], "masonry", PAL.canvas, null),
      spar([4, -134], [70, -180], 2.4),
      square(48, -190, -166, 11, 14),
      square(112, -238, -216, 14, 18),
      square(112, -210, -168, 20, 26),
      square(112, -162, -104, 28, 32),
      // Red cross painted on her mainsail
      facet(
        [
          [107, -156],
          [117, -156],
          [117, -138],
          [134, -138],
          [134, -129],
          [117, -129],
          [117, -108],
          [107, -108],
          [107, -129],
          [90, -129],
          [90, -138],
          [107, -138],
        ],
        PAL.crimson,
        false,
      ),
      square(170, -214, -194, 11, 14),
      square(170, -188, -154, 17, 21),
      square(170, -148, -106, 22, 25),
      pennant(112, -254, PAL.sabina, 26),
    ),
    body: group(
      hull(out, PAL.hullSabina, [
        [[2, -52], [208, -56]],
        [[0, -74], [216, -80]],
      ]),
      // Gilded stern gallery
      shape([[-10, -134], [22, -126], [28, -94], [2, -90], [-4, -106]], "masonry", PAL.brass, null),
      ports([...rowPts(0, 18, 3, -118), ...rowPts(4, 20, 3, -102)], 3.8, 5.2),
      ports(rowPts(44, 196, 8, -42), 5.0, 4.4),
      ports(rowPts(56, 192, 7, -64), 4.6, 4.2),
    ),
  };
}

// Damaged Santa Sabina hulk Off Callao (compact top-column vignette standing on waterline y0)
function callaoHulk(cx, y0) {
  const x0 = cx - 44;
  const deck = [
    [x0, y0 - 24],
    [x0 + 16, y0 - 29],
    [x0 + 36, y0 - 25],
    [x0 + 58, y0 - 30],
    [x0 + 76, y0 - 26],
    [x0 + 88, y0 - 21],
  ];
  const hullPoly = [...deck, [x0 + 84, y0 - 2], [x0 + 72, y0 + 2], [x0 + 12, y0 + 2], [x0 + 2, y0 - 6]];
  return group(
    shape(hullPoly, "masonry", PAL.hullSabina, "horizontal"),
    // Snapped mainmast leaning aft with torn sail
    spar([x0 + 48, y0 - 27], [x0 + 78, y0 - 50], 2.4),
    shape(
      [
        [x0 + 54, y0 - 31],
        [x0 + 76, y0 - 47],
        [x0 + 72, y0 - 31],
        [x0 + 58, y0 - 25],
      ],
      "masonry",
      PAL.canvasShd,
      null,
    ),
    // Broken foremast stump
    shape([[x0 + 20, y0 - 28], [x0 + 21, y0 - 42], [x0 + 25, y0 - 38], [x0 + 26, y0 - 27]], "masonry", PAL.spar, null),
    // Shot holes cleanly outlined in style-native ink
    [
      [x0 + 52, y0 - 14, 3.4],
      [x0 + 66, y0 - 17, 4.2],
      [x0 + 75, y0 - 12, 3.0],
    ].map(([hx, hy, r]) => shape(ring(hx, hy, r, r, 8), "interior", null, "cross")),
  );
}

// Compact engraved shore headland & night camp silhouette for the Río Hato header column
function rioHatoHeadland(cx, y0) {
  const x0 = cx - 40;
  return group(
    shape(
      [
        [x0, y0 + 2],
        [x0 + 10, y0 - 14],
        [x0 + 26, y0 - 22],
        [x0 + 46, y0 - 28],
        [x0 + 64, y0 - 24],
        [x0 + 78, y0 - 12],
        [x0 + 80, y0 + 2],
      ],
      "foundation",
      PAL.stoneMid,
      "horizontal",
    ),
    // Two small sleeping camp tents on the ridge
    shape([[x0 + 24, y0 - 22], [x0 + 34, y0 - 36], [x0 + 44, y0 - 26]], "masonry", PAL.canvas, null),
    shape([[x0 + 48, y0 - 27], [x0 + 57, y0 - 40], [x0 + 66, y0 - 24]], "masonry", PAL.canvasShd, null),
    // Road track ascending the bluff
    inkStroke([[x0 + 6, y0 - 4], [x0 + 22, y0 - 16], [x0 + 40, y0 - 22]], 1.0),
  );
}

// Compact engraved stone harbor bastion & bell-arch silhouette for the Veracruz header column
function veracruzHarbor(cx, y0) {
  const x0 = cx - 38;
  return group(
    shape(
      [
        [x0, y0 + 2],
        [x0, y0 - 18],
        [x0 + 14, y0 - 18],
        [x0 + 14, y0 - 38],
        [x0 + 32, y0 - 38],
        [x0 + 32, y0 - 24],
        [x0 + 56, y0 - 24],
        [x0 + 56, y0 - 46],
        [x0 + 76, y0 - 46],
        [x0 + 76, y0 + 2],
      ],
      "masonry",
      PAL.stoneLit,
      "brick",
    ),
    // Terracotta cap & harbor arch
    shape([[x0 + 52, y0 - 46], [x0 + 66, y0 - 58], [x0 + 80, y0 - 46]], "roof", PAL.terracotta, null),
    shape(
      [[x0 + 38, y0 + 2], [x0 + 38, y0 - 12], ...arc(x0 + 45, y0 - 12, 7, 7, 180, 360, 8), [x0 + 52, y0 + 2]],
      "cutaway",
      null,
      null,
    ),
    inkStroke([[x0 + 66, y0 - 58], [x0 + 66, y0 - 68]], 1.3),
    inkStroke([[x0 + 62, y0 - 64], [x0 + 70, y0 - 64]], 1.3),
  );
}

// 7 ── Chris's solo sloop (sailing westward out of Veracruz toward Bay of Campeche)
function soloSloop(cx, cy) {
  const hullPts = [
    [cx + 42, cy - 16],
    [cx + 12, cy - 12],
    [cx - 34, cy - 20],
    [cx - 24, cy],
    [cx - 10, cy + 7],
    [cx + 26, cy + 7],
    [cx + 38, cy - 3],
  ];
  return group(
    spar([cx - 22, cy - 16], [cx - 52, cy - 28], 2.4),
    ropes([
      [[cx + 2, cy - 72], [cx - 50, cy - 27]],
      [[cx + 2, cy - 72], [cx + 42, cy - 16]],
    ]),
    spar([cx + 2, cy - 12], [cx + 2, cy - 76], 3.2),
    gaffsail([cx + 4, cy - 60], [cx + 34, cy - 70], [cx + 48, cy - 22], [cx + 4, cy - 20]),
    jib([cx - 1, cy - 68], [cx - 48, cy - 28], [cx - 6, cy - 20]),
    hull(hullPts, PAL.hullSloop, [[[cx - 28, cy - 10], [cx + 36, cy - 8]]]),
  );
}

// Engraved elevation of the unfinished Veracruz church by the market (nave & open doorway on WEST
// facing Chris's solo sloop; unfinished bell tower & hoist on EAST so Chris's westward sea track
// exits directly into open water without ever passing behind masonry!).
function veracruzChurch(x, y) {
  const at = ([a, b]) => [x + a, y + b];
  return group(
    // Main nave facade & terracotta gable roof on WEST (x - 49..x + 19, doorway at x - 15)
    shape(
      [
        [x - 49, y],
        [x - 49, y - 56],
        [x - 15, y - 80],
        [x + 19, y - 56],
        [x + 19, y],
      ],
      "masonry",
      PAL.stoneLit,
      null,
    ),
    shape(
      [
        [x - 55, y - 53],
        [x - 15, y - 86],
        [x + 25, y - 53],
        [x + 20, y - 49],
        [x - 15, y - 77],
        [x - 50, y - 49],
      ],
      "roof",
      PAL.terracotta,
      null,
    ),
    // Roof cross & rose window
    inkStroke([[x - 15, y - 85], [x - 15, y - 102]], 2.0),
    inkStroke([[x - 21, y - 96], [x - 9, y - 96]], 2.0),
    shape(ring(x - 15, y - 58, 5.2, 5.2, 10), "glass", PAL.brass, null),
    // Arched open sanctuary doorway facing west toward the sea
    shape(
      [[x - 28, y], [x - 28, y - 28], ...arc(x - 15, y - 28, 13, 14, 180, 360, 10), [x - 2, y]],
      "masonry",
      PAL.stoneMid,
      null,
    ),
    shape(
      [[x - 23.5, y], [x - 23.5, y - 26], ...arc(x - 15, y - 26, 8.5, 9.5, 180, 360, 10), [x - 6.5, y]],
      "cutaway",
      null,
      null,
    ),
    // Unfinished bell tower with masonry courses & wooden arch centering on EAST (x + 19..x + 50)
    shape(
      [
        [19, 0],
        [19, -72],
        [28, -72],
        [28, -64],
        [40, -64],
        [40, -78],
        [50, -78],
        [50, 0],
      ].map(at),
      "masonry",
      PAL.stoneLit,
      "brick",
    ),
    shape(
      [
        [28, -64],
        [28, -68],
        ...arc(34, -68, 6, 7, 180, 360, 8),
        [40, -64],
      ].map(at),
      "masonry",
      PAL.oakMid,
      null,
    ),
    // Timber scaffolding & hoist lifting a cut stone block (tintless ink so Blueprint pops!)
    inkStroke([[14, 0], [14, -80]].map(at), 1.5),
    inkStroke([[55, 0], [55, -86]].map(at), 1.5),
    shape(rectBox(x + 10, y - 28, 48, 2.8), "masonry", PAL.oakMid, null),
    shape(rectBox(x + 10, y - 54, 48, 2.8), "masonry", PAL.oakMid, null),
    inkStroke([[14, -72], [33, -96]].map(at), 1.8),
    inkStroke([[33, -95], [34, -84]].map(at), 1.0),
    shape(rectBox(x + 30, y - 84, 9, 6.5), "masonry", PAL.stoneLit, null),
  );
}

// Engraved broken hull timber & iron ringbolt (Where Chris's sloop is lost — crisp in all 3 styles!)
function wreckTimber(cx, cy, scale = 1) {
  const s = (dx, dy) => [cx + dx * scale, cy + dy * scale];
  return group(
    shape(
      [
        s(-30, 6),
        s(-24, 1),
        s(16, -7),
        s(26, -2),
        s(22, 5),
        s(-20, 12),
      ],
      "masonry",
      PAL.oakMid,
      "horizontal",
    ),
    // Splintered wood grain & style-native ink iron ringbolt (never vanishes on Blueprint!)
    inkStroke([s(-20, 4), s(16, -3)], 0.9 * scale),
    pen(
      [
        s(4, -2.5),
        s(-1, -8),
        s(4, -14),
        s(10, -11),
        s(10, -5),
        s(5, -2),
      ],
      Math.max(1.5, 2.2 * scale),
      { press: [1, 1] },
    ),
  );
}

// Smooth tapered architectural waterline wave-ribbon underneath the 6 ships & 3 terminal vignettes
function fleetWaterline(x0 = 232, x1 = 1362, y = 186) {
  const span = x1 - x0;
  const top = times(28, (i) => [x0 + (span * i) / 27, y + Math.sin(i * 1.15) * 1.4]);
  const bot = times(28, (i) => {
    const t = i / 27;
    const taper = Math.sin(t * Math.PI) ** 0.4;
    return [x1 - span * t, y + 14 * taper + Math.sin(i * 0.9 + 1.2) * 1.4 * taper];
  });
  return group(
    shape([[x0 - 4, y], ...top, [x1 + 4, y], ...bot], "water", null, "wave"),
    line([[x0 - 6, y], [x1 + 6, y]], 0.85, "guide"),
    pen([[x0 - 4, y], ...top, [x1 + 4, y]], 1.1, { press: [0.85, 0.85] }),
  );
}

// Smooth tapered Gulf of Mexico wave ribbon inside the lower Sloop & Wreck bay
function gulfWaterRibbon(x0, x1, y, depth = 30) {
  const span = x1 - x0;
  const top = times(20, (i) => [x0 + (span * i) / 19, y + Math.sin(i * 1.15) * 1.8]);
  const bot = smooth(
    [
      [x1, y + 2],
      [x1 - span * 0.12, y + depth * 0.88],
      [x0 + span * 0.5, y + depth],
      [x0 + span * 0.12, y + depth * 0.88],
      [x0, y + 2],
    ],
    14,
  );
  return group(
    shape([...top, ...bot], "water", null, "wave"),
    pen(top, 1.0, { press: [0.85, 0.85] }),
  );
}

module.exports = {
  PAL,
  newArk,
  windward,
  magdelena,
  rosa,
  castillo,
  sabina,
  callaoHulk,
  rioHatoHeadland,
  veracruzHarbor,
  soloSloop,
  veracruzChurch,
  wreckTimber,
  fleetWaterline,
  gulfWaterRibbon,
};
