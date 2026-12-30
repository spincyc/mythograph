// Archival museum-print architectural cross-section art for
// wuthering-heights-house ("The House on the Hill Top", standard: 3).
// Shared Folio / Blueprint / Ink language: ALL walls, room interiors, floor slabs,
// foundation plinths, and plaques use style-native tint: null so Blueprint renders
// crisp white ink on deep Prussian navy while Folio stays warm archival parchment
// and Ink stays sharp copperplate. Strictly reference-only: ZERO dark storm sky,
// ZERO cartoon cast.js figures, ZERO lollipop trees, ZERO sawtooth zigzag stairs,
// ZERO K.belongs() route-owned geometry.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, box, times, dice, shape, line } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained archival accent pigments used ONLY on small non-text interior/botanical accents.
const PAL = {
  goldLit: "#e4b85c",
  hearthWarm: "#d67a44",
  hearthGlow: "#f2c678",
  crimsonTrim: "#a8443c",
  woodDark: "#8c6844",
  leafDk: "#7a9470",
  leafMd: "#94ad84",
  leafLt: "#b2c69e",
  barkDk: "#6e5842",
  barkMd: "#8c7356",
  pewter: "#b8c4cc",
};

const HOUSE_Y = {
  ridge: 196,
  eaves: 412,
  atticFloor: 412,
  upperCeil: 428,
  upperFloor: 614,
  groundCeil: 630,
  groundFloor: 818,
  plinthBot: 912,
};

const HOUSE_X = {
  westWallOut: 260,
  westWallIn: 280,
  porchSplit: 374,
  oakSplit: 500,
  parlourSplit: 654,
  stairLeft: 826,
  stairRight: 968,
  eastWallIn: 1168,
  eastWallOut: 1188,
  garretLeft: 406,
  garretSplit: 724,
  garretRight: 1042,
};

// Engraved notched museum title plaque (8 chamfered corners, style-native cutaway + scaffold inner rule).
function drawTitlePlaque(x, y, w, h) {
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
    shape(inner, "scaffold", null, null),
    facet(joined(pins), PAL.goldLit, false),
    pen([[x + 34, y + 47], [x + w - 34, y + 47]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Expressive gnarled wind-slanted Pennine Scots fir with spreading curved limbs and irregular
// multi-lobed wind-combed needle masses (NEVER lollipop discs or stacked shingles!).
function pennineFir(x, y, { h = 210, lean = 26, spread = 46, seed = 11, reachWindow = false } = {}) {
  const rnd = dice(seed);
  const trunkSpine = smooth([
    [x - 2, y + 2],
    [x + lean * 0.22, y - h * 0.30],
    [x + lean * 0.58, y - h * 0.62],
    [x + lean * 0.92, y - h * 0.88],
    [x + lean, y - h * 0.96],
  ], 10);
  const trunk = ribbon(trunkSpine, Math.max(8.5, h * 0.056), 2.2);
  const parts = [shape(trunk, "roof", PAL.barkDk, null)];

  // Spreading gnarled limbs angling eastward in the gale
  const limbs = [
    [[x + lean * 0.42, y - h * 0.48], [x + lean * 0.42 - spread * 0.48, y - h * 0.53]],
    [[x + lean * 0.52, y - h * 0.56], [x + lean * 0.52 + spread * 0.66, y - h * 0.63]],
    [[x + lean * 0.72, y - h * 0.74], [x + lean * 0.72 - spread * 0.34, y - h * 0.78]],
    [[x + lean * 0.76, y - h * 0.78], [x + lean * 0.76 + spread * 0.58, y - h * 0.84]],
  ];
  for (const seg of limbs) {
    parts.push(shape(ribbon(smooth(seg, 6), 3.4, 1.0), "roof", PAL.barkMd, null));
  }
  if (reachWindow) {
    const reach = ribbon(smooth([[x + lean * 0.76, y - h * 0.78], [224, 548], [260, 536]], 8), 4.0, 1.4);
    parts.push(shape(reach, "roof", PAL.barkMd, null));
  }

  // Natural ruffled multi-lobe evergreen crown masses (organic asymmetric contour, never regular polygons!)
  const boughMass = (cx, cy, rx, ry, s, tint) => {
    const pts = times(11, (i) => {
      const a = (i / 11) * Math.PI * 2;
      const windPull = Math.cos(a) > 0 ? 1.24 : 0.78;
      const flatBot = Math.sin(a) > 0.25 ? 0.66 : 1.0;
      const bump = 0.80 + (i % 2 === 0 ? 0.24 : -0.08) + rnd(-0.08, 0.08);
      return [cx + Math.cos(a) * rx * windPull * bump, cy + Math.sin(a) * ry * flatBot * bump];
    });
    return shape(rough(pts, { amp: 2.4, seed: s, levels: 1, closed: true }), "interior", tint, null);
  };

  parts.push(
    boughMass(x + lean * 0.48 - spread * 0.32, y - h * 0.56, spread * 0.44, h * 0.11, seed + 2, PAL.leafDk),
    boughMass(x + lean * 0.64 + spread * 0.44, y - h * 0.64, spread * 0.54, h * 0.12, seed + 5, PAL.leafMd),
    boughMass(x + lean * 0.72, y - h * 0.76, spread * 0.52, h * 0.12, seed + 9, PAL.leafDk),
    boughMass(x + lean * 0.88 + spread * 0.26, y - h * 0.86, spread * 0.44, h * 0.10, seed + 13, PAL.leafMd),
    boughMass(x + lean * 0.94, y - h * 0.95, spread * 0.36, h * 0.09, seed + 17, PAL.leafLt),
  );

  return group(parts);
}

// Solid architectural stepped timber/masonry staircase inside enclosed stairwell (NEVER raw sawtooth zigzags).
function solidStairFlight(xFoot, yFoot, w, h, { steps = 9, flip = false } = {}) {
  const at = (dx) => (flip ? xFoot + w - dx : xFoot + dx);
  const topPts = [];
  for (let i = 0; i < steps; i++) {
    topPts.push([at((w * i) / steps), yFoot - (h * i) / steps]);
    topPts.push([at((w * i) / steps), yFoot - (h * (i + 1)) / steps]);
  }
  topPts.push([at(w), yFoot - h]);

  const thick = 16;
  const body = [...topPts, [at(w), yFoot - h + thick], [at(0), yFoot + 2]];
  const railPts = [[at(0), yFoot - 24], [at(w), yFoot - h - 24]];
  const balSegs = [];
  for (let i = 0; i <= steps; i += 2) {
    const px = at((w * i) / steps);
    const py = yFoot - (h * i) / steps;
    balSegs.push([[px, py], [px, py - 24]]);
  }

  return group(
    shape(body, "masonry", null, "horizontal"),
    pen(railPts, 1.45, { press: [1, 1], curved: false }),
    // Crisp newel posts at stair foot and head
    pen([[at(0), yFoot], [at(0), yFoot - 28]], 1.8, { press: [1, 1], curved: false }),
    pen([[at(w), yFoot - h], [at(w), yFoot - h - 28]], 1.8, { press: [1, 1], curved: false }),
    strokes(balSegs, 0.75),
  );
}

// Flush interior doorway sitting cleanly on the floor with jambs & lintel (NEVER floating).
function flushDoorway(xWall, yFloor, { w = 14, h = 84 } = {}) {
  const x0 = xWall - w / 2;
  const y0 = yFloor - h;
  return group(
    shape(box(x0, y0, w, h), "cutaway", null, null),
    pen([[x0 - 3, y0 - 2], [x0 + w + 3, y0 - 2]], 1.35, { press: [1, 1], curved: false }),
  );
}

// Layer 1: Sculpted Pennine hilltop ground, foundation masonry plinth, outer shell & roof.
function drawShellAndGround() {
  const parts = [];
  const { ridge, eaves, upperFloor, groundFloor, plinthBot } = HOUSE_Y;
  const { westWallOut, westWallIn, eastWallIn, eastWallOut } = HOUSE_X;

  // Levelled Pennine hilltop ground terrace seated cleanly beneath the yard, farmhouse & entire Barn
  const hillTop = [
    [14, groundFloor + 2], [28, groundFloor], [1372, groundFloor], [1386, groundFloor + 2],
  ];
  const hillBot = smooth(
    [
      [1386, 932], [1140, 936], [700, 938], [260, 936], [14, 932],
    ],
    30,
  );
  parts.push(
    shape([...hillTop, ...hillBot], "foundation", null, "diagonal"),
    pen(hillTop, 1.45, { press: [1, 1], curved: false }),
  );

  // Dressed stone architectural nameplate plinth band beneath the farmhouse & yards (8 chamfered corners)
  const px = 28, py = groundFloor + 16, pw = 1344, ph = plinthBot - py, c = 6;
  const plinth = [
    [px + c, py], [px + pw - c, py], [px + pw, py + c], [px + pw, py + ph - c],
    [px + pw - c, py + ph], [px + c, py + ph], [px, py + ph - c], [px, py + c],
  ];
  parts.push(
    shape(plinth, "cutaway", null, null),
    ...[258, 374, 826, 968, 1188].map((dx) => pen([[dx, py + 8], [dx, py + ph - 8]], 0.7, { press: [0.8, 0.8], curved: false })),
  );

  // Outer two-storey stone wall box + pitched Pennine stone-slate roof + twin chimney stacks
  const houseW = eastWallOut - westWallOut;
  const roofOuter = [[westWallOut - 22, eaves + 4], [724, ridge], [eastWallOut + 22, eaves + 4]];

  parts.push(
    // West & East dressed stone chimneys rising behind roof ridge
    shape(box(572, 126, 46, 152), "masonry", null, "brick"),
    shape(box(567, 122, 56, 7), "masonry", null, null),
    shape(box(580, 108, 10, 15), "masonry", null, null),
    shape(box(600, 108, 10, 15), "masonry", null, null),

    shape(box(1088, 174, 42, 198), "masonry", null, "brick"),
    shape(box(1083, 170, 52, 7), "masonry", null, null),
    shape(box(1096, 156, 10, 15), "masonry", null, null),
    shape(box(1114, 156, 10, 15), "masonry", null, null),

    // Main cut-stone structural shell (tint: null, brick-hatched masonry)
    shape(box(westWallOut, eaves, houseW, groundFloor - eaves), "masonry", null, "brick"),

    // Heavy jutting Pennine corner quoins along west and east outer edges (Ch. 1, ¶11)
    ...times(9, (i) => {
      const qy = eaves + 16 + i * 42;
      const qw = i % 2 === 0 ? 18 : 13;
      return group(
        shape(box(westWallOut - 2, qy, qw, 18), "cutaway", null, null),
        shape(box(eastWallOut - qw + 2, qy, qw, 18), "cutaway", null, null),
      );
    }),

    // Pitched stone-slate roof framing the garrets
    shape(roofOuter, "roof", null, null),
    ...[0.28, 0.52, 0.74].map((t) => {
      const y = eaves - (eaves - ridge) * t;
      const half = ((houseW + 44) / 2) * (1 - t);
      return pen([[724 - half + 8, y], [724 + half - 8, y]], 0.5, { press: [0.7, 0.7], curved: false });
    }),
  );

  // Symmetric vaulted Attic / Two Garrets cutaway cavity extending to x=406..1042 so the
  // Back-Kitchen ladder at x=1002 arrives cleanly INSIDE the East Garret with full headroom!
  const atticPoly = [
    [HOUSE_X.garretLeft, HOUSE_Y.atticFloor],
    [HOUSE_X.garretLeft, 362],
    [724, 218],
    [HOUSE_X.garretRight, 362],
    [HOUSE_X.garretRight, HOUSE_Y.atticFloor],
  ];
  parts.push(
    shape(atticPoly, "cutaway", null, null),
    // Attic collar beam strictly inside the pitched rafters (y=294: x=556..892)
    pen([[556, 294], [892, 294]], 1.25, { press: [1, 1], curved: false }),
    // Central garret timber partition stopping cleanly AT the collar beam so "The Two Garrets" sits unobstructed above!
    shape(box(HOUSE_X.garretSplit - 5, 294, 10, HOUSE_Y.atticFloor - 294), "masonry", null, "brick"),
    flushDoorway(HOUSE_X.garretSplit, HOUSE_Y.atticFloor, { w: 12, h: 72 }),
    // Twin roof skylights recessed strictly flush inside the roof rafters AND cleanly above collar tie y=294!
    shape([[562, 269], [622, 242], [629, 257], [569, 284]], "glass", null, null),
    shape([[826, 242], [886, 269], [879, 284], [819, 257]], "glass", null, null),
    pen([[592, 255.5], [599, 270.5]], 0.75, { curved: false }),
    pen([[856, 255.5], [849, 270.5]], 0.75, { curved: false }),
  );

  // First-floor rooms & Ground-floor rooms (clean style-native cutaway bays separated by masonry partitions)
  const upperRooms = [
    [westWallIn, HOUSE_X.oakSplit - 5],
    [HOUSE_X.oakSplit + 5, HOUSE_X.parlourSplit - 5],
    [HOUSE_X.parlourSplit + 5, HOUSE_X.stairLeft - 6],
    [HOUSE_X.stairLeft + 6, HOUSE_X.stairRight - 6],
    [HOUSE_X.stairRight + 6, eastWallIn],
  ];
  for (const [x0, x1] of upperRooms) {
    parts.push(shape(box(x0, HOUSE_Y.upperCeil, x1 - x0, upperFloor - HOUSE_Y.upperCeil), "cutaway", null, null));
  }
  const groundRooms = [
    [westWallIn, HOUSE_X.porchSplit - 5],
    [HOUSE_X.porchSplit + 5, HOUSE_X.stairLeft - 6],
    [HOUSE_X.stairLeft + 6, HOUSE_X.stairRight - 6],
    [HOUSE_X.stairRight + 6, eastWallIn],
  ];
  for (const [x0, x1] of groundRooms) {
    parts.push(shape(box(x0, HOUSE_Y.groundCeil, x1 - x0, groundFloor - HOUSE_Y.groundCeil), "cutaway", null, null));
  }

  // Timber ceiling joists / floor slabs clearly demarcating storeys
  parts.push(
    shape(box(westWallIn, HOUSE_Y.atticFloor, eastWallIn - westWallIn, HOUSE_Y.upperCeil - HOUSE_Y.atticFloor), "masonry", null, "horizontal"),
    shape(box(westWallIn, upperFloor, eastWallIn - westWallIn, HOUSE_Y.groundCeil - upperFloor), "masonry", null, "horizontal"),
    // Open stairwell openings through the first-floor & attic floor slabs
    shape(box(HOUSE_X.stairLeft + 10, upperFloor - 1, HOUSE_X.stairRight - HOUSE_X.stairLeft - 20, HOUSE_Y.groundCeil - upperFloor + 2), "cutaway", null, null),
    shape(box(HOUSE_X.stairLeft + 10, HOUSE_Y.atticFloor - 1, HOUSE_X.stairRight - HOUSE_X.stairLeft - 20, HOUSE_Y.upperCeil - HOUSE_Y.atticFloor + 2), "cutaway", null, null),
    // Kitchen-to-Zillah-to-Garret vertical trapdoor hatches (x=990..1014)
    shape(box(990, upperFloor - 1, 24, HOUSE_Y.groundCeil - upperFloor + 2), "cutaway", null, null),
    shape(box(990, HOUSE_Y.atticFloor - 1, 24, HOUSE_Y.upperCeil - HOUSE_Y.atticFloor + 2), "cutaway", null, null),
  );

  // Flush architectural interior doorways between EVERY adjoining room (ZERO floating doors!)
  parts.push(
    flushDoorway(HOUSE_X.porchSplit, groundFloor, { w: 12, h: 86 }),
    flushDoorway(HOUSE_X.stairLeft, groundFloor, { w: 14, h: 86 }),
    flushDoorway(HOUSE_X.stairRight, groundFloor, { w: 14, h: 86 }),
    flushDoorway(HOUSE_X.oakSplit, upperFloor, { w: 12, h: 82 }),
    flushDoorway(HOUSE_X.parlourSplit, upperFloor, { w: 12, h: 82 }),
    flushDoorway(HOUSE_X.stairLeft, upperFloor, { w: 14, h: 82 }),
    flushDoorway(HOUSE_X.stairRight, upperFloor, { w: 14, h: 82 }),
  );

  return group(parts);
}

// Layer 2: Finely drafted architectural interior fittings of every room (strictly non-figurative!).
function drawRoomFittings() {
  const parts = [];
  const { atticFloor, upperFloor, groundFloor } = HOUSE_Y;

  // 1. THE CARVED FRONT DOOR (x=260..374, ground floor)
  const doorArch = K.opening(260, groundFloor - 92, 22, 92, "vault");
  parts.push(
    shape(doorArch, "interior", null, null),
    shape(box(252, groundFloor - 122, 34, 24), "masonry", null, null),
    facet(joined([259, 266, 273, 280].map((dx) => diamond(dx, groundFloor - 110, 2.2, 3.2))), PAL.goldLit, false),
    shape(box(242, groundFloor - 6, 20, 7), "masonry", null, null),
    shape(box(300, groundFloor - 26, 54, 6), "masonry", null, null),
    shape(box(304, groundFloor - 20, 5, 20), "masonry", null, null),
    shape(box(345, groundFloor - 20, 5, 20), "masonry", null, null),
  );

  // 2. THE HOUSE (Main Room / Housebody, x=374..826, ground floor)
  parts.push(
    shape(box(392, 668, 102, 150), "interior", null, null),
    ...[696, 722, 748, 774].map((sy) => pen([[394, sy], [492, sy]], 0.9, { curved: false })),
    // Varied pewter chargers & silver tankards on oak dresser shelves (Ch. 1, ¶13)
    ...[408, 430, 452, 476].map((px, i) => shape(ring(px, 686, 6.2 + (i % 2) * 0.9, 6.2 + (i % 2) * 0.9, 10), "metal", PAL.pewter, null)),
    ...[406, 424, 444, 464, 482].map((px, i) =>
      i % 2 === 0
        ? shape(box(px - 4, 706, 8, 14), "metal", PAL.pewter, null)
        : shape(ring(px, 713, 5.2, 5.2, 10), "metal", PAL.pewter, null),
    ),
    // Open ceiling rafters overhead
    ...times(5, (i) => shape(box(398 + i * 86, 630, 12, 11), "masonry", null, null)),

    // Great Pennine Hearth & Chimney Breast (x=534..650)
    shape(box(534, 630, 116, 188), "masonry", null, "brick"),
    shape(K.opening(554, 730, 76, 88, "vault"), "foundation", null, null),
    facet(K.opening(566, 762, 52, 54, "vault"), PAL.hearthWarm, false),
    facet(K.opening(576, 780, 32, 36, "vault"), PAL.hearthGlow, false),
    pen([[526, 718], [658, 718]], 1.8, { press: [1, 1], curved: false }),
    // Two crossed old fowling-pieces above the chimney mantle (Ch. 1, ¶13)
    pen([[558, 696], [628, 672]], 1.25, { press: [1, 1], curved: false }),
    pen([[558, 672], [628, 696]], 1.25, { press: [1, 1], curved: false }),

    // Deep-set mullioned window (x=684..772, y=674..738) + solid joined oak dining table & flanking chairs
    shape(box(684, 674, 88, 64), "glass", null, null),
    pen([[713, 674], [713, 738]], 1.0, { curved: false }),
    pen([[743, 674], [743, 738]], 1.0, { curved: false }),
    pen([[684, 706], [772, 706]], 0.8, { curved: false }),
    shape(box(682, 774, 92, 8), "masonry", null, null),
    shape(box(688, 782, 6, 36), "masonry", null, null),
    shape(box(762, 782, 6, 36), "masonry", null, null),
    shape(box(694, 804, 68, 4), "masonry", null, null),
    // Left high-backed oak chair (solid connected back, seat & front leg)
    shape(box(656, 748, 5, 70), "masonry", null, null),
    shape(box(661, 784, 17, 6), "masonry", null, null),
    shape(box(673, 790, 5, 28), "masonry", null, null),
    // Right high-backed oak chair (solid connected back, seat & front leg)
    shape(box(795, 748, 5, 70), "masonry", null, null),
    shape(box(778, 784, 17, 6), "masonry", null, null),
    shape(box(778, 790, 5, 28), "masonry", null, null),
  );

  // 3. THE STAIRS (Enclosed Architectural Stairwell, x=826..968, solid stepped timber flights!)
  parts.push(
    solidStairFlight(838, groundFloor, 114, 198, { steps: 10, flip: false }),
    solidStairFlight(842, upperFloor, 108, 198, { steps: 10, flip: true }),
    // Lobby banister rail across the first-floor stair drop (Ch. 9, ¶8)
    pen([[836, upperFloor - 28], [954, upperFloor - 28]], 1.35, { press: [1, 1], curved: false }),
    strokes(times(7, (i) => [[844 + i * 17, upperFloor], [844 + i * 17, upperFloor - 28]]), 0.7),
  );

  // 4. THE BACK-KITCHEN (x=968..1168, ground floor)
  parts.push(
    shape(box(1106, 630, 56, 188), "masonry", null, "brick"),
    shape(K.opening(1114, 744, 40, 74, "vault"), "foundation", null, null),
    facet(K.opening(1122, 774, 24, 42, "vault"), PAL.hearthWarm, false),
    pen([[1100, 736], [1166, 736]], 1.5, { curved: false }),
    // High-backed oak settle facing the kitchen fire (Ch. 9, ¶22) with solid connected front leg
    shape(box(1028, 738, 14, 80), "masonry", null, null),
    shape(box(1042, 784, 34, 12), "masonry", null, null),
    shape(box(1068, 796, 8, 22), "masonry", null, null),
    // Back yard door on east outer wall flush on floor
    shape(box(1168, groundFloor - 86, 20, 86), "interior", null, null),
    // Solid twin-rail timber ladder rising from Back-Kitchen through Zillah's Room directly INTO East Garret!
    shape(box(995, atticFloor - 18, 3, groundFloor - (atticFloor - 18)), "masonry", null, null),
    shape(box(1006, atticFloor - 18, 3, groundFloor - (atticFloor - 18)), "masonry", null, null),
    strokes(times(26, (i) => {
      const ry = groundFloor - 14 - i * 16;
      return [[998, ry], [1006, ry]];
    }), 1.05),
    // Open hinged wooden trapdoor flap resting inside East Garret beside the ladder head
    shape([[1012, atticFloor], [1016, atticFloor], [1032, atticFloor - 16], [1029, atticFloor - 19]], "masonry", null, null),
  );

  // 5. THE ROOM WITH THE OAK BED (x=280..500, first floor)
  parts.push(
    shape(box(260, 496, 22, 72), "glass", null, null),
    pen([[260, 520], [282, 520]], 0.75, { curved: false }),
    pen([[260, 544], [282, 544]], 0.75, { curved: false }),
    shape(box(282, 488, 122, 126), "interior", null, "horizontal"),
    strokes([308, 336, 364, 388].map((ox) => [[ox, 536], [ox, 612]]), 0.75),
    shape(box(294, 500, 38, 30), "cutaway", null, null),
    shape(box(352, 500, 38, 30), "cutaway", null, null),
    pen([[282, 566], [336, 566]], 1.4, { curved: false }),
    shape(box(290, 554, 18, 12), "masonry", PAL.woodDark, null),
    pen([[316, 566], [316, 550]], 1.0, { curved: false }),
    shape(box(426, 508, 48, 106), "interior", null, null),
    pen([[450, 508], [450, upperFloor]], 0.75, { curved: false }),
  );

  // 6. LINTON'S PARLOUR (x=500..654, first floor) — small hearth tucked cleanly on right wall so title is unobstructed!
  parts.push(
    shape(box(610, 514, 38, 100), "masonry", null, "brick"),
    shape(K.opening(618, 564, 22, 50, "vault"), "foundation", null, null),
    pen([[606, 558], [650, 558]], 1.2, { curved: false }),
    shape(box(518, 574, 62, 28), "interior", null, null),
    shape(box(522, 602, 5, 12), "masonry", null, null),
    shape(box(571, 602, 5, 12), "masonry", null, null),
  );

  // 7. THE MASTER'S BEDROOM (x=654..826, first floor)
  parts.push(
    shape(box(682, 506, 108, 108), "interior", null, null),
    shape(box(682, 506, 108, 14), "roof", PAL.crimsonTrim, null),
    shape(box(682, 520, 14, 72), "roof", PAL.crimsonTrim, null),
    shape(box(776, 520, 14, 72), "roof", PAL.crimsonTrim, null),
    shape(box(694, 576, 84, 24), "cutaway", null, null),
  );

  // 8. ZILLAH'S ROOM (x=968..1168, first floor)
  parts.push(
    shape(box(1168, 506, 20, 56), "glass", null, null),
    pen([[1168, 534], [1188, 534]], 0.75, { curved: false }),
    shape(box(1042, 562, 104, 38), "interior", null, null),
    shape(box(1046, 600, 6, 14), "masonry", null, null),
    shape(box(1136, 600, 6, 14), "masonry", null, null),
  );

  // 9. THE TWO GARRETS (x=406..1042, attic storey) — clean sacks & pallet bed clear of stairs & ladder!
  parts.push(
    // West Lumber/Corn Garret: varied sacks of corn & malt (Ch. 3, ¶10)
    ...[544, 576, 610].map((sx, i) => {
      const sack = rough(
        [[sx, atticFloor], [sx - 2, atticFloor - 28 - i * 5], [sx + 11, atticFloor - 35 - i * 2], [sx + 24, atticFloor - 26 + i * 2], [sx + 21, atticFloor]],
        { amp: 1.4, seed: 71 + i * 9, levels: 1, closed: true },
      );
      return shape(sack, "interior", null, "cross");
    }),
    // East Joseph's Garret: low uncurtained pallet bed positioned cleanly between stair landing (856) & ladder (995)
    shape(box(874, atticFloor - 28, 86, 20), "interior", null, null),
    shape(box(878, atticFloor - 8, 5, 8), "masonry", null, null),
    shape(box(951, atticFloor - 8, 5, 8), "masonry", null, null),
  );

  return group(parts);
}

// Layer 3: West Yard, Chained Gate, Wind-Bent Firs & Garden + East Yard & The Barn (round loft window).
function drawYardFirsAndBarn() {
  const parts = [];
  const { groundFloor } = HOUSE_Y;

  // 1. Left Yard: Stone wall, chained timber gate, garden bushes & two gnarled wind-bent Pennine firs
  parts.push(
    shape(box(28, groundFloor, 38, 6), "masonry", null, null),
    shape(box(32, groundFloor - 48, 30, 48), "masonry", null, "brick"),
    shape(box(126, groundFloor - 44, 134, 44), "masonry", null, "brick"),
    ...times(4, (i) => pen([[62, groundFloor - 38 + i * 10], [126, groundFloor - 38 + i * 10]], 1.15, { curved: false })),
    pen([[64, groundFloor - 40], [124, groundFloor - 6]], 1.1, { curved: false }),
    // Varied organic garden currant/flower bushes (NO closed pen() blob!)
    ...[144, 178, 214].map((bx, i) => {
      const bush = rough(
        [[bx - 13, groundFloor], [bx - 11, groundFloor - 16 - i * 3], [bx + 1, groundFloor - 23 + i], [bx + 15, groundFloor - 15 - i], [bx + 12, groundFloor]],
        { amp: 1.6, seed: 81 + i * 11, levels: 1, closed: true },
      );
      return shape(bush, "interior", i % 2 === 0 ? PAL.leafMd : PAL.leafDk, null);
    }),
    pennineFir(126, groundFloor - 2, { h: 204, lean: 24, spread: 40, seed: 13 }),
    pennineFir(194, groundFloor - 2, { h: 262, lean: 34, spread: 46, seed: 19, reachWindow: true }),
  );

  // 2. Right Yard: Stone Barn ("The Laith", x=1226..1366) grounded solidly on cut-stone footing course
  const bx = 1226, bw = 140, bh = 144, by = groundFloor - bh;
  parts.push(
    shape(box(bx - 6, groundFloor, bw + 12, 7), "masonry", null, null),
    shape(box(bx, by, bw, bh), "masonry", null, "brick"),
    shape([[bx - 10, by], [bx + bw / 2, by - 54], [bx + bw + 10, by]], "roof", null, null),
    // Wide arched timber barn door flush on groundline (NO closed pen() blob!)
    shape(K.opening(bx + 36, groundFloor - 82, 68, 82, "vault"), "interior", null, "horizontal"),
    pen([[bx + 70, groundFloor - 82], [bx + 70, groundFloor]], 0.9, { curved: false }),
    // Iconic round hayloft window (clean translucent glass — NO closed pen() blob!)
    shape(ring(bx + bw / 2, by + 28, 15, 15, 16), "glass", null, null),
    pen([[bx + bw / 2 - 15, by + 28], [bx + bw / 2 + 15, by + 28]], 0.75, { curved: false }),
    pen([[bx + bw / 2, by + 13], [bx + bw / 2, by + 43]], 0.75, { curved: false }),
  );

  // 3. Archival museum title plaque in upper-left open sky
  parts.push(drawTitlePlaque(34, 26, 452, 108));

  return group(parts);
}

function buildHouseScene() {
  return group(
    drawShellAndGround(),
    drawRoomFittings(),
    drawYardFirsAndBarn(),
  );
}

module.exports = {
  PAL,
  HOUSE_X,
  HOUSE_Y,
  buildHouseScene,
};
