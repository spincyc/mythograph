// Architectural cross-section geometry for war-worlds-sheen ("The House on the Edge of the Pit").
// Unified standard-3 archival museum-print cutaway (solar-whorl pattern):
//   - horizon: 960, strictly reference-only at rest (sOf = 0, tOf = 0, zero cast.js figures)
//   - Style-native tint: null on ALL text-bearing earth, crater, subsoil, and room interior fills
//     so Folio stays warm parchment, Blueprint renders deep Prussian navy with 100% crisp white
//     labels, and monochrome Ink prints clean copperplate architectural drafting.
//   - Clear perspective foreground floor strip (y=694..720) in front of recessed back-wall fixtures
//     so interior journeys flow cleanly through open doorways and down the continuous 12-step
//     staircase without ever crossing stove, boiler, pump, or solid brick chimney masonry.
//   - Resting Pit holds strictly the geological excavation + Fifth Cylinder impact cross-section
//     (Martian handling-machine & clay smelter stay strictly inside the toggleable overlay).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const {
  shape,
  line,
  group,
  place,
  box,
  ring,
  arc,
  smooth,
  rough,
  ribbon,
  times,
  opening,
} = K;
const { pen, facet, joined, strokes, diamond } = P;

// Restrained museum pigment accents strictly for narrow non-text-bearing masonry walls,
// timber beams, cylinder metal, pantry wares, and organic foliage massings.
const PAL = {
  brickLit: "#c98566",
  brickMid: "#ad674a",
  brickDk: "#7f442e",
  timberLit: "#9e7c58",
  timberDk: "#634c36",
  ironLit: "#9aa8b2",
  ironMid: "#7d8d99",
  ironDk: "#566470",
  brass: "#c89e48",
  ochreWarm: "#d2aa5c",
  coalMid: "#66625d",
  dresserGrn: "#7a947a",
  leafLt: "#9db086",
  leafMd: "#7c9469",
  leafDk: "#59704c",
};

// Top-Right Archival Museum Title Cartouche Frame (style-native cutaway, crisp c.pen rules)
function drawTitlePlaque() {
  const x = 834, y = 30, w = 524, h = 102, c = 10;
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
  ].map(([px, py]) => diamond(px, py, 2.5, 2.5));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.45, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.85, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brass, false),
    pen([[x + 48, y + 46], [x + w - 48, y + 46]], 0.9, { press: [0.9, 0.9], curved: false }),
  );
}

// Layered organic multi-lobed shrubbery & suburban hedgerow massing
function shrubClump(x, y, rx, ry, tint, seed) {
  const pts = rough(ring(x, y, rx, ry, 10), { amp: 2.3, seed, levels: 1 });
  return group(
    facet(pts, tint, false),
    pen([...pts, pts[0]], 0.85, { press: [0.9, 0.9], curved: false }),
  );
}

// Solid engraved stepped staircase polygon (clean horizontal treads, vertical risers, diagonal soffit)
function steppedStair(xTop, yTop, xBot, yBot, steps, soffitH = 10) {
  const dx = (xBot - xTop) / steps;
  const dy = (yBot - yTop) / steps;
  const pts = [[xTop, yTop]];
  for (let i = 0; i < steps; i++) {
    const nx = xTop + dx * (i + 1);
    const cy = yTop + dy * i;
    const ny = yTop + dy * (i + 1);
    pts.push([nx, cy], [nx, ny]);
  }
  pts.push([xBot, yBot + soffitH], [xTop, yTop + soffitH]);
  return group(
    shape(pts, "masonry", null, null),
    pen([[xTop, yTop - 16], [xBot, yBot - 16]], 1.35, { press: [1, 1], curved: false }),
    strokes(
      times(Math.min(6, steps), (i) => {
        const t = (i + 0.5) / Math.min(6, steps);
        const bx = xTop + (xBot - xTop) * t;
        const by = yTop + (yBot - yTop) * t;
        return [[bx, by], [bx, by - 16]];
      }),
      0.9,
      null,
    ),
  );
}

// Continuous Geological Ground Profile, Crater Excavation & Subsoil Strata (flush x=14..1386)
// Lifted proportionally upward to balance the NW sky with the ruined Mortlake Road streetscape.
function drawGroundAndCraterPit() {
  const parts = [];

  // Far crater back wall curve rising behind the open excavation (style-native foundation, tint: null)
  const farCraterRim = smooth([
    [186, 368], [244, 338], [316, 330], [392, 342], [460, 372], [518, 420], [546, 480],
  ], 14);
  parts.push(
    shape([...farCraterRim, [546, 732], [186, 732]], "foundation", null, "horizontal"),
    pen(farCraterRim, 1.25, { press: [1, 1] }),
    // Layered suburban hedgerow & pit-rim trees framing the western ridge proportionally
    shrubClump(218, 346, 22, 14, PAL.leafDk, 31),
    shrubClump(256, 334, 28, 17, PAL.leafMd, 32),
    shrubClump(298, 328, 25, 16, PAL.leafLt, 33),
    shrubClump(340, 332, 23, 14, PAL.leafDk, 34),
    shrubClump(378, 342, 19, 12, PAL.leafMd, 35),
  );

  // Continuous subsoil & crater floor spanning flush edge-to-edge (x=14..1386)
  // Strata sit below y=840 so the y=796 architectural room title band is 100% unobstructed!
  const subBase = smooth([
    [14, 392], [86, 386], [156, 380], [202, 370], [240, 386], [266, 456],
    [284, 568], [308, 690], [372, 726], [468, 730], [620, 734], [860, 736],
    [1120, 734], [1318, 730], [1348, 490], [1386, 438],
  ], 16);
  const fullEarth = [
    ...subBase.filter(([x]) => x <= 1320),
    [1326, 440],
    [1386, 438],
    [1386, 946],
    [14, 946],
  ];
  const midStratum = smooth(
    [[14, 574], [126, 578], [216, 634], [286, 762], [356, 842], [660, 846], [1040, 846], [1386, 842]],
    20,
  );
  const deepStratum = smooth(
    [[14, 712], [128, 716], [212, 762], [288, 852], [358, 898], [660, 902], [1040, 902], [1386, 898]],
    20,
  );

  parts.push(
    shape(fullEarth, "foundation", null, "diagonal"),
    shape([...midStratum, [1386, 946], [14, 946]], "masonry", null, "horizontal"),
    shape([...deepStratum, [1386, 946], [14, 946]], "foundation", null, "cross"),
    pen(subBase.filter(([x]) => x <= 534), 1.45, { press: [1, 1] }),
    pen(midStratum, 1.0, { press: [0.9, 0.9] }),
    pen(deepStratum, 1.0, { press: [0.9, 0.9] }),
  );

  // Mortlake Road macadam verge, suburban garden wall & taller Shattered First Villa ruined brick facade
  // (Balances the NW visual weight naturally without any unlabelled inset or scale bar!)
  parts.push(
    // Distant ruined Sheen garden hedgerow & boundary wall behind Mortlake Road
    shrubClump(46, 368, 22, 16, PAL.leafMd, 26),
    shrubClump(76, 362, 24, 18, PAL.leafDk, 27),
    shape(box(20, 380, 82, 12), "masonry", null, null),
    pen([[20, 380], [102, 380]], 1.35, { press: [1, 1], curved: false }),
    // Shattered First Villa — substantial two-story semi-detached ruined Victorian brick gable & tall chimney
    shape(
      [[104, 384], [104, 294], [128, 274], [144, 296], [160, 288], [176, 316], [190, 336], [196, 380]],
      "masonry",
      PAL.brickLit,
      "brick",
    ),
    shape(box(112, 242, 14, 52), "masonry", PAL.brickDk, null),
    shape(box(110, 238, 18, 5), "masonry", null, null),
    ...[
      box(116, 308, 12, 16), box(142, 314, 12, 16),
      box(116, 344, 12, 18), box(142, 348, 12, 16),
    ].map((w) => shape(w, "interior", null, null)),
  );

  // FIFTH MARTIAN CYLINDER — Technical Engineering Cross-Section embedded in western pit slope
  parts.push(
    place(
      group(
        shape(
          smooth([
            [-68, -42], [44, -46], [62, -28], [66, 0], [62, 28], [44, 46], [-68, 42], [-80, 18], [-80, -18],
          ], 10, true),
          "metal",
          PAL.ironMid,
          "cross",
        ),
        shape(ring(40, 0, 26, 42, 18), "metal", PAL.ironLit, null),
        shape(ring(40, 0, 17, 30, 16), "interior", null, "diagonal"),
        strokes(
          [-26, -16, -6, 4, 14, 24].map((dy) => [[24, dy], [34, dy - 1.5]]),
          0.95,
          null,
        ),
        shape(ring(80, 32, 18, 10, 14), "metal", PAL.ironLit, null),
        shape(ring(80, 32, 11, 6, 12), "metal", PAL.brass, null),
      ),
      252,
      622,
      { scale: 1.0, turn: 24 },
    ),
  );

  return group(parts);
}

// Ruined Victorian Suburban House at Sheen: Collapsed Gable & Open Eastern Breach, Solid Stepped Stairwell,
// Rear Garden Door, Kitchen, Scullery & Pantry, Coal Cellar & Walled Garden
function drawRuinedSheenHouseCutaway() {
  const parts = [];

  // 1. EARTH & RUBBLE MOUND OVER THE COLLAPSED EASTERN ROOF (style-native foundation, tint: null!)
  // Opens cleanly into a climbable collapsed-roof breach EAST of the brick chimney stack (x=760..1080)!
  const rubbleCrest = smooth([
    [548, 284], [626, 244], [728, 266], [824, 294], [932, 306], [1048, 344], [1148, 412], [1196, 444],
  ], 14);
  parts.push(
    shape([...rubbleCrest, [1196, 444], [548, 444]], "foundation", null, "diagonal"),
    pen(rubbleCrest, 1.3, { press: [1, 1] }),
  );

  // 2. UPPER STOREY RUINED PARLOR, COLLAPSED GABLE, CHIMNEY & OPEN EASTERN RUBBLE ESCAPE BREACH
  parts.push(
    // Broken west brick gable & central brick chimney stack (x=688..716)
    shape(
      [[542, 444], [542, 256], [574, 198], [612, 180], [648, 206], [684, 250], [684, 444]],
      "masonry",
      PAL.brickLit,
      "brick",
    ),
    shape(box(688, 162, 28, 282), "masonry", PAL.brickMid, "brick"),
    shape(box(684, 158, 36, 7), "masonry", null, null),
    shape(box(693, 146, 7, 12), "masonry", PAL.brickDk, null),
    shape(box(704, 146, 7, 12), "masonry", PAL.brickDk, null),
    // Cutaway upper parlor & rear landing hall opening directly out to the collapsed eastern rubble slope!
    shape(
      [[564, 444], [564, 294], [634, 244], [748, 306], [858, 318], [978, 342], [1132, 392], [1132, 444]],
      "cutaway",
      null,
      null,
    ),
    // Interior fallen rubble ramp leading cleanly up from the stairwell landing (x=832) to the collapsed breach (x=894)
    shape(
      smooth([[820, 444], [852, 392], [898, 356], [966, 368], [1032, 404], [1068, 444]], 10, true),
      "masonry",
      null,
      "diagonal",
    ),
    // Rear Garden Doorway opening onto the Walled Garden terrace (x=1124..1142, y=386..444)
    shape(box(1124, 378, 18, 66), "masonry", PAL.brickMid, "brick"),
    shape(opening(1124, 394, 18, 50, "flat"), "cutaway", null, null),
    // Fractured roof rafters & upper floor wall line
    shape(ribbon([[574, 198], [712, 278], [848, 316]], 7, 6), "roof", PAL.timberDk, null),
    shape(ribbon([[636, 240], [728, 340], [802, 436]], 6, 5), "roof", PAL.timberLit, null),
    line([[568, 342], [728, 342]], 1.25, "deck"),
    shape(box(592, 302, 26, 40), "glass", null, null),
    line([[605, 302], [605, 342]], 1.0, "wall"),
    line([[592, 322], [618, 322]], 1.0, "wall"),
    // Fallen masonry heap resting at the foot of the west attic wall
    shape(smooth([[564, 444], [576, 420], [602, 422], [626, 444]], 8, true), "masonry", PAL.brickLit, "brick"),
  );

  // 3. WALLED GARDEN & PARAPET TERRACE (x=1148..1364, y=342..444, seated flush on y=444 slab)
  parts.push(
    shape(box(1152, 370, 198, 74), "masonry", PAL.brickLit, "brick"),
    shape(box(1148, 364, 206, 8), "masonry", null, null),
    shape(box(1338, 348, 18, 96), "masonry", PAL.brickMid, "brick"),
    shape(box(1334, 342, 26, 7), "masonry", null, null),
    shape([[1172, 444], [1172, 404], [1234, 388], [1234, 444]], "glass", null, null),
    strokes([[[1192, 399], [1192, 444]], [[1212, 394], [1212, 444]]], 1.0, null),
    shrubClump(1196, 358, 22, 13, PAL.leafMd, 41),
    shrubClump(1248, 352, 26, 15, PAL.leafLt, 42),
    shrubClump(1298, 356, 22, 13, PAL.leafDk, 43),
  );

  // 4. GROUND-FLOOR ARCHITECTURAL CUTAWAY SUITE (x=526..1330, y=444..736)
  // Back-wall fixtures rest cleanly at y=690, leaving a clear perspective stone-flagged foreground
  // floor strip (y=690..726) so interior journeys NEVER overlap the stove, boiler, or pump stand!
  parts.push(
    // Load-bearing brick enclosure & dressed masonry foundation plinth
    shape(box(526, 444, 804, 292), "masonry", PAL.brickMid, "brick"),
    shape(box(518, 728, 820, 20), "masonry", null, "brick"),
    // Heavy timber floor beam split cleanly at x=776..832 for the open stairwell descent!
    shape(box(528, 444, 248, 16), "roof", PAL.timberDk, null),
    shape(box(832, 444, 494, 16), "roof", PAL.timberDk, null),

    // ROOM A: THE KITCHEN (x=548..832, y=460..726) — style-native cutaway (tint: null!)
    shape(box(548, 460, 284, 266), "cutaway", null, null),
    // Open foreground perspective flagged floor strip (y=690..726) in front of recessed fixtures
    shape(box(548, 690, 284, 36), "interior", null, "horizontal"),
    pen([[548, 690], [832, 690]], 0.9, { press: [1, 1], curved: false }),
    // Open stairwell head & continuous solid 12-step staircase landing onto the foreground Kitchen floor
    shape(box(776, 444, 56, 18), "cutaway", null, null),
    steppedStair(832, 446, 748, 698, 12, 10),
    shape(box(744, 672, 5, 36), "roof", PAL.timberDk, null),
    // THE HOLE IN THE WALL — fractured breach in western brick wall
    shape([[520, 524], [548, 512], [562, 542], [558, 600], [520, 610]], "cutaway", null, null),
    shape(ribbon([[524, 602], [558, 514]], 8, 7), "roof", PAL.timberLit, null),
    shape([...smooth([[548, 690], [556, 654], [574, 646], [600, 668], [620, 690]], 8, false)], "masonry", PAL.brickLit, "cross"),
    // Crisp engraved dashed callout leader from "The Hole in the Wall" title to breach (renders in SVG & Canvas!)
    strokes([
      [[456, 368], [463, 386]], [[468, 399], [475, 417]], [[480, 430], [487, 448]],
      [[492, 461], [499, 479]], [[504, 492], [514, 518]],
      [[508, 510], [515, 520]], [[519, 507], [515, 520]],
    ], 1.35, null),
    // Victorian green-painted Kitchen Dresser standing flush on rear wall baseboard (y=690)
    shape(box(600, 566, 64, 124), "masonry", PAL.dresserGrn, null),
    shape(box(596, 626, 72, 6), "roof", PAL.timberLit, null),
    shape(box(604, 638, 26, 46), "interior", null, null),
    shape(box(634, 638, 26, 46), "interior", null, null),
    strokes([[[602, 582], [662, 582]], [[602, 598], [662, 598]], [[602, 614], [662, 614]]], 1.0, null),
    ...times(4, (i) => shape(ring(612 + i * 13, 576, 4.3, 4.3, 8), "cutaway", null, null)),
    ...times(4, (i) => shape(ring(612 + i * 13, 592, 4.3, 4.3, 8), "cutaway", null, null)),
    // Cast-iron Kitchen Range, mantel & chimney breast standing flush on rear wall (y=690)
    shape(box(680, 460, 58, 230), "masonry", null, "brick"),
    shape(box(686, 622, 46, 68), "metal", PAL.ironDk, null),
    shape(box(692, 634, 16, 24), "interior", null, null),
    shape(box(712, 634, 15, 40), "metal", PAL.ironMid, null),
    shape(box(676, 580, 66, 8), "roof", PAL.timberDk, null),

    // Partition wall between Kitchen & Scullery with tall open doorway opening onto foreground floor (y=600..726)
    shape(box(832, 460, 16, 140), "masonry", PAL.brickMid, "brick"),
    shape(opening(832, 600, 16, 126, "flat"), "cutaway", null, null),

    // ROOM B: THE SCULLERY (x=848..1074, y=460..726) & RECESSED PANTRY ALCOVE — style-native tint: null!
    shape(box(848, 460, 226, 266), "cutaway", null, null),
    shape(box(848, 690, 226, 36), "interior", null, "horizontal"),
    pen([[848, 690], [1074, 690]], 0.9, { press: [1, 1], curved: false }),
    // Brick-set washing Copper Boiler standing flush against rear wall (y=690, completely ABOVE floor aisle!)
    shape(box(858, 626, 44, 64), "masonry", PAL.brickLit, "brick"),
    shape(arc(880, 626, 20, 10, 180, 360, 10).concat([[900, 626], [860, 626]]), "metal", PAL.brass, null),
    shape(box(870, 658, 18, 20), "metal", PAL.ironDk, null),
    // ROOM C: RECESSED REAR PANTRY CUPBOARD (y=508..618 so "The Pantry" sits clearly above at y=488!)
    shape(box(912, 508, 94, 110), "interior", null, null),
    pen([[912, 508], [1006, 508], [1006, 618], [912, 618], [912, 508]], 1.35, { press: [1, 1], curved: false }),
    strokes([
      [[916, 536], [1002, 536]],
      [[916, 564], [1002, 564]],
      [[916, 592], [1002, 592]],
    ], 1.15, null),
    ...times(5, (i) => shape(box(922 + i * 15, 522, 9, 13), "metal", i % 2 ? PAL.ironLit : PAL.ochreWarm, null)),
    ...times(4, (i) => shape(box(924 + i * 18, 546, 7, 17), "glass", PAL.leafDk, null)),
    ...times(4, (i) => shape(box(922 + i * 18, 576, 12, 15), "masonry", PAL.brickLit, null)),
    // Stone Scullery Sink & Cast-Iron Rain-Water Hand Pump standing flush against rear wall (y=690)
    shape(box(1018, 628, 48, 16), "masonry", null, null),
    shape(box(1024, 644, 10, 46), "masonry", PAL.brickLit, "brick"),
    shape(box(1050, 644, 10, 46), "masonry", PAL.brickLit, "brick"),
    shape(box(1038, 564, 10, 64), "metal", PAL.ironDk, null),
    shape(box(1035, 558, 16, 8), "metal", PAL.ironMid, null),
    pen([[1038, 590], [1024, 596], [1024, 606]], 2.1, { press: [1, 0.85], curved: false }),
    pen([[1048, 576], [1066, 596], [1062, 616]], 1.9, { press: [1, 0.85], curved: false }),

    // Partition wall between Scullery & Coal Cellar with tall open doorway (y=600..726) & brass latch
    shape(box(1074, 460, 16, 140), "masonry", PAL.brickMid, "brick"),
    shape(opening(1074, 600, 16, 126, "flat"), "cutaway", null, null),
    shape(box(1086, 602, 10, 118), "roof", PAL.timberDk, null),
    shape(ring(1096, 656, 3.2, 3.2, 8), "metal", PAL.brass, null),

    // ROOM D: COAL CELLAR (x=1090..1312, y=460..726) — style-native interior (tint: null!)
    shape(box(1090, 460, 222, 266), "interior", null, null),
    shape(
      [[1090, 460], [1312, 460], [1312, 504], ...arc(1201, 504, 111, 34, 0, 180, 14)],
      "masonry",
      PAL.brickLit,
      "brick",
    ),
    shape([[1284, 514], [1312, 494], [1312, 524], [1284, 546]], "metal", PAL.ironMid, null),
    shape(
      [...smooth([[1164, 726], [1192, 688], [1226, 654], [1266, 622], [1312, 600]], 10, false), [1312, 726]],
      "masonry",
      PAL.coalMid,
      "cross",
    ),
    ...times(5, (i) => shape(ring(1172 + i * 11, 716 - (i % 2) * 8, 5.2, 4.6, 8), "roof", PAL.timberLit, null)),
  );

  return group(parts);
}

function buildSheenScene() {
  return group(
    drawGroundAndCraterPit(),
    drawRuinedSheenHouseCutaway(),
    drawTitlePlaque(),
  );
}

module.exports = {
  PAL,
  drawTitlePlaque,
  buildSheenScene,
};
