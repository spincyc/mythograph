// Archival museum-print architectural cross-section of Castle Dracula (dracula-castle, standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink:
// - horizon: 960 (zero dark night-sky backdrop)
// - style-native tint: null on ALL text-bearing bedrock, masonry, cutaway, interior, roof & plaque fills
// - open-sky Courtyard on the left with symmetric Gothic Great gateway + unmistakable arched oak Great door
// - Look-out turret perched directly above Count's own room on the sheer South Wall (zero wall/battlement cuts!)
// - solid stepped masonry staircases inside real enclosed stairwells (zero sawtooth zigzags)
// - sculpted organic Carpathian mountain ridges & irregular conifer woodland masses (zero sawtooth peaks / stamped cones)
// - strictly reference-only at rest (sOf = 0, zero cartoon figures, zero K.belongs)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, box, ring, times, dice, shape, line, opening, stairs, battlement } = K;
const { facet, pen, strokes, shadow, joined, diamond } = P;

// Restrained non-text Folio accent pigments (used ONLY on small interior furnishings,
// earth-boxes, gold coins, oak Great door, and conifer woodland — NEVER under any resting title!).
const ACC = {
  oak: "#a87e52",
  oakDk: "#7c5835",
  gold: "#d8aa4c",
  pineLt: "#8fa684",
  pineMd: "#6e8866",
  pineDk: "#536b4d",
  hearth: "#c86d46",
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

// Organic continuous Carpathian conifer woodland mass (irregular uneven spruce-tip crowns along hillside,
// zero copy-pasted identical triangular cones and zero circle-on-stick lollipops!).
function coniferMass(basePts, crownHeights, seed, tone = ACC.pineMd) {
  const rnd = dice(seed);
  const top = [basePts[0]];
  for (let i = 0; i < basePts.length; i++) {
    const [bx, by] = basePts[i];
    const h = crownHeights[i] || 32;
    const prev = i > 0 ? basePts[i - 1] : null;
    if (prev) {
      const mx = (prev[0] + bx) * 0.5;
      const my = (prev[1] + by) * 0.5;
      const ph = crownHeights[i - 1] || 32;
      top.push([mx - 3 + rnd(-1.5, 1.5), my - Math.min(ph, h) * rnd(0.46, 0.62)]);
      top.push([mx + 3 + rnd(-1.5, 1.5), my - ((ph + h) * 0.5) * rnd(0.76, 0.94)]);
    }
    const edgeFactor = i === 0 || i === basePts.length - 1 ? 0.56 : 1.0;
    const xShift = i === 0 ? 5 : i === basePts.length - 1 ? -5 : rnd(-1.8, 1.8);
    top.push([bx + xShift, by - h * edgeFactor * rnd(0.92, 1.08)]);
  }
  top.push(basePts[basePts.length - 1]);
  const poly = [...top, ...basePts.slice().reverse()];
  const ticks = [];
  for (let i = 1; i < basePts.length - 1; i++) {
    const [bx, by] = basePts[i];
    const h = (crownHeights[i] || 30) * 0.44;
    ticks.push([[bx, by - 2], [bx, by - h]]);
  }
  return group(
    facet(poly, tone, false),
    pen(top, 0.72, { press: [0.85, 0.85], curved: false }),
    strokes(ticks, 0.55),
  );
}

// Pointed Gothic mullioned lancet window.
function gothicWindow(x, y, w, h, { style = "pointed", transoms = 2 } = {}) {
  const out = opening(x, y, w, h, style);
  const segs = [[[x + w * 0.5, y + h * 0.16], [x + w * 0.5, y + h]]];
  if (transoms >= 1) segs.push([[x + 1, y + h * 0.54], [x + w - 1, y + h * 0.54]]);
  if (transoms >= 2) segs.push([[x + 1, y + h * 0.78], [x + w - 1, y + h * 0.78]]);
  return group(
    shape(out, "glass", null, null),
    pen([...out, out[0]], 0.9, { press: [0.9, 0.9], curved: false }),
    strokes(segs, 0.6),
  );
}

// Arched interior doorway sitting flush on a drawn floor deck (never floating!).
function floorDoorway(x, yFloor, w, h, { locked = false, style = "pointed" } = {}) {
  const y = yFloor - h;
  const out = opening(x, y, w, h, style);
  return group(
    shape(out, locked ? "roof" : "cutaway", null, null),
    pen(out, 1.0, { press: [0.9, 0.9], curved: false }),
    locked && strokes([
      [[x + w * 0.5, y + 4], [x + w * 0.5, yFloor]],
      [[x + 2, y + h * 0.48], [x + w - 2, y + h * 0.48]],
      [[x + 2, y + h * 0.74], [x + w - 2, y + h * 0.74]],
    ], 0.7),
  );
}

// Shallow Gothic vault ceiling rib framing the top of a cutaway chamber (clear of room titles!).
function vaultRibs(x, y, w, h) {
  const top = y + 2, spring = y + h;
  return group(
    pen(smooth([[x, spring], [x + w * 0.16, y + h * 0.22], [x + w * 0.5, top]], 10), 0.75, { press: [0.8, 0.8] }),
    pen(smooth([[x + w, spring], [x + w * 0.84, y + h * 0.22], [x + w * 0.5, top]], 10), 0.75, { press: [0.8, 0.8] }),
  );
}

// Layer 1: Sculpted Organic Carpathian Alpine Ridges, Limestone Crag, Sheer Eastern Precipice & Woodland Gorge.
function drawCragAndPrecipice() {
  const parts = [];

  // Distant sculpted Carpathian alpine ridgelines extending seamlessly all the way to ground/frame bottom
  // (organic rounded-crest alpine silhouettes, ZERO sawtooth triangles, ZERO floating shadow strips!)
  const farLeftRidge = smooth(
    [[14, 548], [46, 512], [86, 524], [128, 476], [166, 496], [198, 536]],
    14,
  );
  const farRightRidge = smooth(
    [[1136, 566], [1182, 522], [1234, 490], [1282, 512], [1334, 456], [1386, 482]],
    16,
  );
  // Continuous grounded leeward valley slopes (flow all the way down into the gorge floor — zero chopped strips!)
  const rightLeeSlope = [
    ...smooth([[1234, 490], [1268, 522], [1286, 594], [1298, 720], [1306, 946]], 12),
    [1224, 946], [1220, 680], [1214, 542],
  ];
  const farRightLee = [
    ...smooth([[1334, 456], [1362, 486], [1386, 506]], 8),
    [1386, 946], [1316, 946], [1322, 650], [1328, 520],
  ];
  const leftLeeSlope = [
    ...smooth([[128, 476], [156, 504], [168, 628]], 8),
    [116, 650], [118, 534],
  ];

  parts.push(
    shape([...farLeftRidge, [198, 710], [14, 710]], "masonry", null, "horizontal"),
    shadow(leftLeeSlope, false),
    pen(farLeftRidge, 0.9, { press: [0.9, 0.9] }),

    shape([...farRightRidge, [1386, 946], [1136, 946]], "masonry", null, "horizontal"),
    shadow(rightLeeSlope, false),
    shadow(farRightLee, false),
    pen(farRightRidge, 0.9, { press: [0.9, 0.9] }),
    // Delicate engraved alpine ridge spur lines following slope curvature
    strokes([
      [[1234, 494], [1212, 574]], [[1334, 460], [1308, 566]],
      [[1282, 514], [1264, 608]], [[128, 480], [108, 558]],
    ], 0.65),
  );

  // Valley floor & continuous alpine woodland deep below the thousand-foot precipice
  const valleyFloor = smooth([[1184, 916], [1254, 902], [1324, 890], [1386, 878]], 14);
  parts.push(
    shape([...valleyFloor, [1386, 946], [1184, 946]], "foundation", null, "horizontal"),
    coniferMass(
      [[1218, 922], [1246, 914], [1274, 908], [1304, 902], [1334, 896], [1362, 890], [1386, 884]],
      [26, 44, 34, 50, 38, 54, 36],
      21,
      ACC.pineDk,
    ),
    coniferMass(
      [[1232, 928], [1262, 920], [1292, 914], [1322, 908], [1354, 902], [1384, 896]],
      [22, 32, 40, 28, 42, 30],
      29,
      ACC.pineMd,
    ),
  );

  // Primary Carpathian crag & sheer precipice bedrock section (style-native foundation, tint: null)
  const cragTop = [
    [14, 692], [58, 668], [104, 642], [146, 622],
    [1144, 622],
    [1156, 664], [1164, 714], [1176, 768], [1186, 822], [1200, 874], [1216, 922], [1232, 946],
  ];
  const cragPoly = [...cragTop, [14, 946]];
  const deepStratum = [
    [14, 774], [120, 756], [240, 770], [420, 760], [640, 776], [880, 764], [1060, 772], [1176, 768],
    [1200, 874], [1232, 946], [14, 946],
  ];

  parts.push(
    shape(cragPoly, "foundation", null, "diagonal"),
    shape(deepStratum, "foundation", null, "cross"),
    pen(cragTop, 1.45, { press: [1, 1], curved: false }),
    strokes([
      [[1144, 642], [1152, 728]], [[1132, 662], [1140, 768]], [[1116, 690], [1124, 814]],
      [[1160, 730], [1170, 824]], [[1142, 790], [1154, 886]], [[1174, 840], [1186, 924]],
      [[66, 694], [44, 742]], [[118, 666], [92, 720]], [[166, 646], [142, 704]],
    ], 0.75),
    // Organic western slope conifer woodland bordering the approach to the Courtyard
    coniferMass(
      [[14, 696], [42, 682], [72, 666], [102, 650], [134, 634]],
      [34, 48, 38, 46, 30],
      11,
      ACC.pineMd,
    ),
    coniferMass(
      [[24, 702], [54, 688], [86, 672], [118, 656]],
      [24, 36, 28, 32],
      17,
      ACC.pineLt,
    ),
  );

  return group(parts);
}

// Layer 2: Open-Sky Courtyard on Left + Fortified Castle Dracula Citadel on Right (x=384..1144).
function drawCastleStructure() {
  const parts = [];

  // ── OPEN-SKY COURTYARD & REAR CURTAIN WALL ON THE LEFT (x=152..386, open sky all the way down to y=476!) ──
  parts.push(
    // Rear crenellated courtyard curtain wall & open outdoor paving
    shape(box(152, 476, 234, 146), "masonry", null, "brick"),
    battlement(150, 476, 236, { h: 12, n: 8, tint: null }),
    // Symmetric pointed Gothic Great gateway (x=218..314, y=534..616) with full edge-to-edge iron portcullis
    shape(opening(218, 534, 96, 82, "pointed"), "cutaway", null, null),
    pen(opening(218, 534, 96, 82, "pointed"), 1.35, { press: [1, 1], curved: false }),
    strokes([
      // Vertical iron portcullis bars spanning cleanly from arch soffit down to lowered spiked bar
      [[238, 554], [238, 588]],
      [[252, 544], [252, 588]],
      [[266, 536], [266, 588]],
      [[280, 544], [280, 588]],
      [[294, 554], [294, 588]],
      // Horizontal iron transoms locked cleanly edge-to-edge inside arch jambs
      [[224, 566], [308, 566]],
      [[220, 584], [312, 584]],
    ], 0.85),
    // Stacked arrival earth-boxes in the outdoor courtyard corner left of the Great door
    shape(box(324, 594, 42, 22), "masonry", ACC.oak, null),
    pen([[324, 605], [366, 605]], 0.65, { press: [0.8, 0.8], curved: false }),
    // Ground plinth deck under Courtyard and Citadel
    shape(box(144, 616, 1006, 14), "masonry", null, "horizontal"),
  );

  // ── MAIN FORTIFIED CITADEL SHELL ON THE RIGHT (x=384..1144, y=252..622) ──
  parts.push(
    shape(box(384, 252, 760, 370), "masonry", null, "brick"),
    // Steep West Gabled Slate Roof over Jonathan's & Eight-sided wing (x=380..688)
    shape([[380, 254], [412, 198], [656, 198], [688, 254]], "roof", null, "horizontal"),
    shape(box(446, 162, 18, 42), "masonry", null, "brick"),
    // Crenellated Battlement Parapet stopping cleanly at the Look-out stair penthouse (x=688..944)
    battlement(688, 252, 256, { h: 12, n: 9, tint: null }),
    shape(box(778, 182, 18, 70), "masonry", null, "brick"),
    // Slanted-roof stone stair penthouse enclosing the top of the Look-out turret stair (x=944..986, ZERO floating merlon!)
    shape(box(944, 214, 42, 40), "masonry", null, "brick"),
    shape([[940, 214], [986, 188], [986, 214]], "roof", null, "horizontal"),
    // LOOK-OUT TURRET TOWER directly above Count's own room on the sheer South Wall (x=984..1144, y=132..254)
    shape(box(984, 132, 160, 122), "masonry", null, "brick"),
    battlement(980, 132, 168, { h: 10, n: 6, tint: null }),
    shape([[976, 132], [1064, 64], [1152, 132]], "roof", null, "diagonal"),
    pen([[1064, 64], [1064, 44]], 1.3, { press: [1, 1], curved: false }),
    // Heavy South Wall corner buttress & dressed quoin courses (x=1124..1148, clear of Count's window!)
    shape([[1124, 252], [1146, 252], [1152, 622], [1124, 622]], "masonry", null, "cross"),
    line([[1124, 424], [1150, 424]], 1.4, "deck"),
    line([[1124, 524], [1151, 524]], 1.2, "wall"),
  );

  // Structural floor decks split cleanly at every vertical stairwell shaft (zero floor lines slicing stairs!)
  parts.push(
    line([[386, 424], [558, 424]], 2.2, "deck"),
    line([[614, 424], [944, 424]], 2.2, "deck"),
    line([[986, 424], [1044, 424]], 2.2, "deck"),
    line([[1120, 424], [1144, 424]], 2.2, "deck"),
    line([[152, 616], [1044, 616]], 2.4, "deck"),
    line([[1120, 616], [1146, 616]], 2.4, "deck"),
    line([[986, 252], [1142, 252]], 2.0, "deck"),
  );

  // ── LEVEL 4: LOOK-OUT TURRET CHAMBER directly above Count's room (x=994..1134, y=144..250) ──
  // Look-out stair shaft opens cleanly from the floor left side (x=946..986 -> archway into x=994);
  // Look-out Gothic window opens cleanly onto the sheer outer South Wall (x=1112..1144)!
  parts.push(
    shape(box(994, 144, 140, 106), "interior", null, null),
    vaultRibs(994, 144, 140, 28),
    gothicWindow(1110, 174, 34, 72, { style: "pointed", transoms: 2 }),
    floorDoorway(984, 250, 22, 46, { style: "pointed" }),
  );

  // ── LEVEL 3: UPPER GUEST SUITE, LIBRARY & COUNT'S OWN ROOM (y=264..422) ──
  // 1. Jonathan's bedroom (x=396..544)
  parts.push(
    shape(box(396, 264, 148, 158), "interior", null, null),
    vaultRibs(396, 264, 148, 28),
    // Carved four-poster bedstead on left
    shape(box(406, 384, 64, 22), "masonry", ACC.oak, null),
    shape(box(406, 346, 6, 76), "masonry", ACC.oakDk, null),
    shape(box(464, 346, 6, 76), "masonry", ACC.oakDk, null),
    shape(box(402, 342, 72, 7), "roof", ACC.oakDk, null),
    // Dressing table + oval shaving glass seated SQUARELY on a wooden pedestal stand flush on y=392!
    shape(box(486, 392, 36, 30), "masonry", ACC.oak, null),
    shape(box(497, 388, 14, 4), "masonry", ACC.oakDk, null),
    shape(box(502, 382, 4, 6), "masonry", ACC.oakDk, null),
    shape(ring(504, 372, 8, 10, 12), "glass", null, null),
    pen([...ring(504, 372, 8, 10, 12), [512, 372]], 0.85, { press: [0.9, 0.9], curved: false }),
    floorDoorway(538, 422, 20, 48, { style: "pointed" }),
  );

  // 2. Eight-sided room (x=554..686) — Grand Stair landing emerges cleanly into floor opening at x=558..614!
  parts.push(
    shape([[554, 288], [582, 264], [662, 264], [686, 288], [686, 422], [554, 422]], "interior", null, null),
    pen([[582, 264], [582, 422]], 0.7, { press: [0.8, 0.8], curved: false }),
    pen([[662, 264], [662, 422]], 0.7, { press: [0.8, 0.8], curved: false }),
    gothicWindow(612, 330, 26, 52, { style: "round", transoms: 1 }),
    floorDoorway(680, 422, 20, 48, { style: "round" }),
  );

  // 3. Dining-room (x=696..822) — raised medieval stone hearth above the floor corridor so route NEVER crosses fire!
  parts.push(
    shape(box(696, 264, 126, 158), "interior", null, null),
    vaultRibs(696, 264, 126, 28),
    shape(box(740, 334, 38, 70), "masonry", null, "brick"),
    shape(box(736, 330, 46, 6), "masonry", null, null),
    shape(opening(749, 360, 20, 34, "round"), "roof", ACC.hearth, null),
    shape(box(738, 394, 42, 10), "masonry", null, null),
    shape(box(704, 396, 28, 8), "masonry", ACC.oak, null),
    shape(box(707, 404, 4, 18), "masonry", ACC.oakDk, null),
    shape(box(725, 404, 4, 18), "masonry", ACC.oakDk, null),
    shape(box(786, 396, 28, 8), "masonry", ACC.oak, null),
    shape(box(789, 404, 4, 18), "masonry", ACC.oakDk, null),
    shape(box(807, 404, 4, 18), "masonry", ACC.oakDk, null),
    floorDoorway(816, 422, 20, 48, { style: "pointed" }),
  );

  // 4. Library (x=832..944) + Full-Height Enclosed Look-out Turret Staircase on RIGHT edge (x=944..986)
  // Capped cleanly at Look-out floor y=252 inside the turret wall (ZERO floating white box above battlements!).
  parts.push(
    shape(box(832, 264, 112, 158), "interior", null, null),
    vaultRibs(832, 264, 112, 26),
    // Floor-to-ceiling Gothic bookshelves & reading desk along left/center
    shape(box(846, 326, 40, 96), "masonry", ACC.oakDk, null),
    strokes([
      [[848, 346], [884, 346]], [[848, 366], [884, 366]],
      [[848, 386], [884, 386]], [[848, 406], [884, 406]],
    ], 0.8),
    shape(box(894, 394, 40, 8), "masonry", ACC.oak, null),
    shape(box(898, 402, 4, 20), "masonry", ACC.oakDk, null),
    shape(box(926, 402, 4, 20), "masonry", ACC.oakDk, null),
    // Enclosed Look-out Turret Stair Shaft rising cleanly from Library floor (y=422) into Look-out doorway (y=250)
    shape(box(944, 250, 42, 172), "cutaway", null, null),
    stairs(946, 422, 38, 86, 8, { tint: null, flip: false, solid: true }),
    shape(box(946, 334, 38, 6), "masonry", null, null),
    stairs(946, 334, 38, 84, 8, { tint: null, flip: true, solid: true }),
    pen([[944, 250], [944, 374]], 0.9, { press: [1, 1], curved: false }),
    pen([[986, 250], [986, 422]], 0.9, { press: [1, 1], curved: false }),
    floorDoorway(936, 422, 18, 48, { style: "flat" }),
    // Heavy locked stone barrier separating Library/turret shaft from Count's own room
    shape(box(986, 256, 16, 168), "masonry", null, "cross"),
    floorDoorway(986, 422, 18, 46, { locked: true, style: "pointed" }),
  );

  // 5. Count's own room (x=1002..1128) — South window directly below Look-out window!
  parts.push(
    shape(box(1002, 264, 126, 158), "interior", null, null),
    vaultRibs(1002, 264, 126, 28),
    gothicWindow(1108, 322, 34, 78, { style: "pointed", transoms: 2 }),
    // Dust-covered antique gold coin mound — OPEN smooth dome closed flat along y=422 (ZERO stray corner ticks!)
    (() => {
      const dome = smooth([[1012, 422], [1024, 408], [1042, 400], [1060, 407], [1072, 422]], 10, false);
      return group(
        facet([...dome, [1012, 422]], ACC.gold, false),
        pen(dome, 0.85, { press: [0.85, 0.85] }),
      );
    })(),
    // Door/trap entrance descending directly down into the 4-story Winding Stair tower shaft!
    floorDoorway(1074, 422, 24, 46, { style: "round" }),
  );

  // ── LEVEL 2: GREAT DOOR & ENTRANCE HALL, LADIES' WING & WINDING STAIR TOWER (y=432..616) ──
  // 1. Great door & Entrance Hall + Enclosed Grand Staircase (x=396..626)
  parts.push(
    shape(box(396, 434, 230, 182), "interior", null, null),
    vaultRibs(396, 434, 156, 32),
    // Unmistakable arched oak-and-iron GREAT DOOR opening from the outdoor Courtyard into the Entrance Hall!
    (() => {
      const gd = opening(376, 540, 36, 76, "pointed");
      return group(
        shape(gd, "masonry", ACC.oakDk, null),
        pen(gd, 1.35, { press: [1, 1], curved: false }),
        strokes([
          [[394, 544], [394, 616]],
          [[378, 566], [410, 566]],
          [[378, 594], [410, 594]],
        ], 0.9),
        shape(ring(388, 582, 2.6, 2.6, 8), "metal", ACC.gold, null),
      );
    })(),
    // Hanging wrought-iron hall lamp directly above the Great door threshold
    pen([[426, 434], [426, 502]], 0.75, { press: [0.9, 0.9], curved: false }),
    shape(box(420, 502, 12, 16), "glass", ACC.gold, null),
    pen([...box(420, 502, 12, 16), [420, 502]], 0.7, { press: [0.85, 0.85], curved: false }),
    // Enclosed solid stone Grand Staircase rising cleanly from Hall floor (y=616) directly into Eight-sided room (x=558..614)!
    shape(box(558, 422, 56, 194), "cutaway", null, null),
    stairs(560, 616, 50, 94, 9, { tint: null, flip: false, solid: true }),
    shape(box(606, 522, 8, 10), "masonry", null, null),
    stairs(562, 522, 48, 98, 9, { tint: null, flip: true, solid: true }),
    pen([[558, 422], [558, 616]], 0.9, { press: [1, 1], curved: false }),
    pen([[614, 422], [614, 548]], 0.9, { press: [1, 1], curved: false }),
    floorDoorway(616, 616, 24, 54, { style: "pointed" }),
  );

  // 2. Ladies' wing (x=634..1038) — broad vaulted Gothic wing filling right up to the Winding stair tower (ZERO dead brick block!)
  parts.push(
    shape(box(634, 434, 404, 182), "interior", null, null),
    vaultRibs(634, 434, 404, 34),
    gothicWindow(684, 508, 28, 70, { style: "pointed", transoms: 1 }),
    gothicWindow(822, 504, 30, 74, { style: "pointed", transoms: 2 }),
    gothicWindow(958, 508, 28, 70, { style: "pointed", transoms: 1 }),
    // Carved oak daybed / divan seated cleanly on floor deck
    shape(box(758, 594, 134, 14), "masonry", ACC.oak, null),
    shape(box(762, 608, 8, 8), "masonry", ACC.oakDk, null),
    shape(box(880, 608, 8, 8), "masonry", ACC.oakDk, null),
  );

  // ── 4-STORY CUTAWAY WINDING STAIR TOWER SHAFT (x=1044..1120, y=422..832) RIGHT INSIDE EAST WALL ──
  parts.push(
    shape(box(1042, 422, 80, 410), "masonry", null, "brick"),
    shape(box(1050, 426, 64, 402), "cutaway", null, null),
    shape(box(1079, 426, 6, 394), "masonry", null, null),
    stairs(1050, 502, 64, 64, 7, { tint: null, flip: true, solid: true }),
    stairs(1050, 580, 64, 64, 7, { tint: null, flip: false, solid: true }),
    stairs(1050, 658, 64, 64, 7, { tint: null, flip: true, solid: true }),
    stairs(1050, 736, 64, 64, 7, { tint: null, flip: false, solid: true }),
    stairs(1050, 818, 64, 64, 7, { tint: null, flip: true, solid: true }),
    strokes([[[1082, 466], [1082, 480]], [[1082, 544], [1082, 558]], [[1082, 622], [1082, 636]]], 1.2),
    // Crisp architectural leader line anchoring "Winding stair" label in clean open sky directly onto the stair shaft!
    pen([[1110, 468], [1166, 468]], 0.9, { press: [0.9, 0.9], curved: false }),
    shape(ring(1110, 468, 2.4, 2.4, 8), "masonry", null, null),
  );

  return group(parts);
}

// Layer 3: Subterranean Ruined Chapel, Earth-Boxes (strictly between brick piers!), Sepulchral Tombs & Vaults.
function drawSubterraneanChapelAndVaults() {
  const parts = [];

  // 1. Subterranean stone connecting tunnel from Winding Stair foot (x=1050) west into Tombs & Ruined Chapel
  parts.push(
    shape(box(666, 774, 386, 58), "masonry", null, "brick"),
    shape(box(668, 782, 384, 46), "interior", null, null),
    // Sepulchral chamber ("Tomb with one word")
    shape(opening(722, 744, 198, 84, "vault"), "masonry", null, "brick"),
    shape(opening(730, 752, 182, 76, "vault"), "interior", null, null),
    shape(opening(740, 792, 24, 36, "round"), "cutaway", null, null),
    shape(opening(874, 792, 24, 36, "round"), "cutaway", null, null),
    shape(box(786, 804, 70, 24), "masonry", null, "horizontal"),
    shape(box(780, 798, 82, 7), "masonry", null, null),
    pen([[790, 816], [852, 816]], 0.75, { press: [0.8, 0.8], curved: false }),
  );

  // 2. RUINED CHAPEL (x=248..672, y=674..832) — broken Gothic vaults & cleanly bays-seated earth-boxes!
  const chapelVault = [
    [248, 832], [248, 728], [284, 686], [356, 676], [426, 692], [462, 674],
    [518, 694], [588, 676], [646, 690], [672, 728], [672, 832],
  ];
  const chapelInner = [
    [258, 826], [258, 732], [292, 694], [356, 686], [426, 700], [462, 684],
    [518, 702], [588, 686], [638, 698], [664, 732], [664, 826],
  ];
  parts.push(
    shape(chapelVault, "masonry", null, "brick"),
    shape(chapelInner, "interior", null, null),
    // Two Gothic nave piers at x=356..370 and x=548..562
    shape(box(356, 744, 14, 82), "masonry", null, "brick"),
    shape(box(548, 744, 14, 82), "masonry", null, "brick"),
    pen(smooth([[362, 744], [336, 712], [304, 698]], 8), 0.85, { press: [0.8, 0.8] }),
    pen(smooth([[554, 744], [582, 712], [614, 698]], 8), 0.85, { press: [0.8, 0.8] }),
    floorDoorway(654, 826, 22, 46, { style: "round" }),
  );

  // Stacked timber earth-boxes cleanly seated INSIDE each architectural bay — ZERO overlap with the two brick piers!
  const boxes = [
    // Left bay (x=268..350): 2 lower + 1 upper (subtle carpentry variance)
    box(270, 812, 33, 12),
    box(309, 812, 37, 12),
    box(286, 798, 39, 12),
    // Central bay strictly between pillars (x=376..542): 4 lower + 3 upper
    box(378, 812, 35, 12),
    box(419, 812, 34, 12),
    box(459, 812, 36, 12),
    box(501, 812, 38, 12),
    box(392, 798, 37, 12),
    box(436, 798, 35, 12),
    box(480, 798, 40, 12),
    // Right bay (x=568..624): 1 lower
    box(572, 812, 41, 12),
  ];
  parts.push(
    facet(joined(boxes), ACC.oak, false),
    ...boxes.map((b) => pen([...b, b[0]], 0.65, { press: [0.9, 0.9], curved: false })),
  );

  // 3. SOLID STONE STAIR DESCENT FROM CHAPEL FLOOR CLEANLY DOWN LEFT SIDE INTO VAULT 1 (ZERO notch cut out of vault arches!)
  parts.push(
    shape(box(446, 826, 48, 102), "cutaway", null, null),
    stairs(450, 926, 40, 96, 8, { tint: null, flip: false, solid: true }),
    pen([[446, 826], [446, 928]], 0.9, { press: [1, 1], curved: false }),
    pen([[494, 826], [494, 892]], 0.9, { press: [1, 1], curved: false }),
  );

  // 4. THREE BARREL-VAULTED SUBTERRANEAN CRYPTS / VAULTS (x=496..850, y=854..928)
  const bays = [[502, 108], [618, 108], [734, 110]];
  for (const [bx, bw] of bays) {
    const outer = opening(bx - 5, 850, bw + 10, 78, "vault");
    const inner = opening(bx, 856, bw, 70, "vault");
    parts.push(
      shape(outer, "masonry", null, "brick"),
      shape(inner, "interior", null, null),
    );
  }
  parts.push(
    floorDoorway(488, 926, 18, 34, { style: "round" }),
    floorDoorway(604, 926, 18, 34, { style: "round" }),
    floorDoorway(720, 926, 18, 34, { style: "round" }),
    shape(box(760, 906, 62, 18), "masonry", ACC.oakDk, null),
    shape(box(756, 901, 70, 5), "roof", ACC.oak, null),
  );

  return group(parts);
}

function scene() {
  return group(
    drawCragAndPrecipice(),
    drawCastleStructure(),
    drawSubterraneanChapelAndVaults(),
    // Top-left archival museum title plaque balancing the rising Look-out tower on the right
    titlePlaque(34, 32, 352, 86),
  );
}

module.exports = { scene };
