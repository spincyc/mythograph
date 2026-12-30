// Central Coast of coldfire-east ("What the Water Shows", standard: 3):
// Lifted broad coastal highlands linking The Protectorates (Iseldas's House ridge manor,
// Kierstaad's Keep atop its tall granite sea-cliff with crystal glass garden & uniform
// Prussian-ready cutaway windowless inner chamber, grounded granite overhang ledge & coastal
// pine grove, silent Dead Village), low navigable mountain saddle Pass into the dramatic
// twin-walled Valley of the Terata (delicate engraved mist wisps -> ZERO contour-erasing white
// ovals in Ink!, boulder Island & obsidian monolith plinth), and the tall terraced 200-foot
// escarpment, stepped waterfall, coastal road bench, manufactories & honest faded-brick church
// of Esperanova.
// Strictly reference-only: ZERO cartoon figures/beasts/dancers, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, SHORE, broadRidge, pineTree } = require("./east-water");
const { group, smooth, ring, box, times, shape, line, opening } = K;
const { facet, pen, strokes, joined } = P;

// 1. The Protectorates, Iseldas's House, Kierstaad's Keep, Glass Garden, Pine Shore & Dead Village (x=526..782).
function drawProtectoratesAndKierstaad() {
  const parts = [];

  // Broad lifted coastal highland behind the Protectorates & Kierstaad (x=526..776)
  parts.push(
    broadRidge([
      [526, SHORE], [548, 444], [576, 404], [608, 424], [648, 406], [704, 452], [750, 496], [780, SHORE],
    ], SHORE, 31),
    // Iseldas's House stone manor on the northern Protectorate ridge crest (x=576, y=404)
    shape(box(566, 388, 20, 18), "masonry", PAL.stoneLit, "brick"),
    shape([[563, 388], [576, 376], [589, 388]], "roof", PAL.clayMid, null),
    pineTree(546, SHORE - 48, 32, 14, PAL.leafDk),
    pineTree(562, SHORE - 72, 30, 13, PAL.leafMd),
    pineTree(596, SHORE - 76, 32, 14, PAL.leafDk),
  );

  // Towering battered granite sea-cliff carrying KIERSTAAD'S KEEP (x=602..704, crest y=342)
  const cliff = [
    [600, SHORE], [608, 446], [614, 384], [614, 350], [624, 340],
    [684, 338], [694, 356], [694, 434], [702, 488], [708, SHORE],
  ];
  parts.push(
    shape(cliff, "foundation", PAL.graniteLt, "diagonal"),
    facet([[684, 338], [694, 356], [694, 434], [702, 488], [708, SHORE], [678, SHORE], [676, 418]], PAL.graniteMd, false),
    shape(smooth([[582, SHORE], [600, SHORE - 12], [628, SHORE - 9], [634, SHORE]], 10, true), "interior", PAL.stoneLit, null),
  );

  // Crenellated stone towers of Kierstaad's Keep atop the cliff (x=646..686, y=268..340)
  parts.push(
    shape(box(646, 288, 40, 52), "masonry", PAL.stoneLit, "brick"),
    shape(box(648, 268, 18, 20), "masonry", PAL.stoneMid, "brick"),
    facet(joined([
      box(647, 263, 4.5, 5), box(654.5, 263, 4.5, 5), box(662, 263, 4.5, 5),
      box(668, 283, 4.5, 5), box(675, 283, 4.5, 5), box(682, 283, 4.5, 5),
    ]), PAL.stoneShd, false),
    facet(joined([box(654, 274, 4.5, 8), box(658, 302, 4.5, 9), box(672, 302, 4.5, 9)]), PAL.barkDk, false),
  );

  // Crystalline GLASS GARDEN along the western cliff parapet (x=612..644)
  const glassFronds = times(6, (i) => {
    const gx = 616 + i * 5.0;
    const gh = 14 + ((i * 5) % 4) * 4.5;
    return [[gx, 340], [gx - 2.3, 340 - gh * 0.58], [gx, 340 - gh], [gx + 2.3, 340 - gh * 0.58]];
  });
  parts.push(
    shape(joined(glassFronds), "glass", PAL.glassTint, null),
    pen([[612, 340], [646, 340]], 1.4, { press: [1, 1] }),
  );

  // Architectural CUTAWAY INNER VAULT inside the granite cliff face (windowless chamber, x=622..680)
  parts.push(
    shape(opening(618, 434, 66, 94, "vault"), "masonry", null, "brick"),
    shape(opening(624, 440, 54, 82, "vault"), "cutaway", null, null),
    pen(opening(629, 446, 44, 72, "vault"), 0.55, { tint: PAL.stoneDk, press: [0.4, 0.4], curved: false }),
    shape(opening(644, 486, 14, 36, "round"), "interior", null, null),
    line([[662, 342], [662, 438]], 1.1, "stair"),
  );

  // Grounded granite hiding overhang anchored into the eastern cliff slope (x=698..740), coastal pines & grave knoll
  parts.push(
    shape([[698, SHORE - 24], [696, SHORE - 80], [716, SHORE - 86], [736, SHORE - 74], [740, SHORE - 60], [724, SHORE - 60], [718, SHORE - 46], [728, SHORE - 24]], "masonry", PAL.graniteLt, "diagonal"),
    shape(opening(716, SHORE - 60, 14, 24, "vault"), "interior", null, null),
    shape(smooth([[696, SHORE], [708, SHORE - 26], [724, SHORE - 30], [738, SHORE - 20], [744, SHORE]], 10, true), "interior", PAL.leafMd, null),
    pineTree(702, SHORE - 22, 34, 15, PAL.leafDk),
    pineTree(718, SHORE - 28, 38, 16, PAL.leafMd),
    pineTree(732, SHORE - 20, 30, 13, PAL.leafDk),
    shape(smooth([[708, SHORE - 14], [714, SHORE - 20], [722, SHORE - 19], [726, SHORE - 13]], 6, true), "interior", PAL.leafLt, null),
    shape(box(715, SHORE - 24, 3.5, 5), "glass", PAL.glassTint, null),
  );

  // THE DEAD VILLAGE (x=742..782): silent weathered pitched-roof cottages with dark open doorways
  const cottages = [[744, 12, 16], [757, 14, 21], [772, 11, 14]];
  for (const [vx, vw, vh] of cottages) {
    parts.push(
      shape(box(vx, SHORE - 6 - vh, vw, vh), "masonry", PAL.stoneMid, null),
      shape([[vx - 2, SHORE - 6 - vh], [vx + vw * 0.5, SHORE - 14 - vh], [vx + vw + 2, SHORE - 6 - vh]], "roof", PAL.graniteDk, null),
      shape(box(vx + vw * 0.3, SHORE - 6 - vh * 0.45, vw * 0.38, vh * 0.45), "interior", PAL.barkDk, null),
    );
  }
  parts.push(shape(box(740, SHORE - 6, 46, 6), "masonry", PAL.stoneShd, null));

  return group(parts);
}

// 2. Low Mountain Saddle Pass & Dramatic Twin-Walled Valley of the Terata, Boulder Island & Monolith (x=770..948).
function drawTerataValley() {
  const parts = [];

  // Natural broad twin mountain walls enclosing the Valley of the Terata, with a clear low saddle pass at x=798
  parts.push(
    broadRidge([
      [768, SHORE], [778, 488], [794, 470], [804, 404], [816, 336], [834, 402], [848, SHORE],
    ], SHORE, 41),
    broadRidge([
      [878, SHORE], [892, 404], [912, 326], [930, 344], [944, 424], [956, SHORE],
    ], SHORE, 47),
    pineTree(812, 354, 18, 9, PAL.leafDk),
    pineTree(820, 350, 20, 9, PAL.leafMd),
    pineTree(906, 344, 18, 9, PAL.leafMd),
    pineTree(916, 338, 20, 10, PAL.leafDk),
    pineTree(926, 350, 17, 8, PAL.leafMd),
    // Delicate horizontal engraved mist wisps ONLY inside the open valley gap (ZERO solid white ovals erasing Ink contours!)
    strokes([
      [[836, 466], [854, 466]], [[874, 466], [890, 466]],
      [[838, 476], [852, 476]], [[876, 476], [888, 476]],
      [[840, 486], [850, 486]], [[878, 486], [888, 486]],
    ], 0.65, PAL.stoneDk),
  );

  // Wave-hatched valley lake basin & boulder ISLAND OF THE TERATA (x=826..902)
  parts.push(
    shape([
      [826, SHORE - 14], [844, SHORE - 16], [864, SHORE - 14], [884, SHORE - 16], [902, SHORE - 14],
      [902, SHORE], [826, SHORE],
    ], "water", null, "wave"),
    shape(smooth([[840, SHORE], [846, SHORE - 28], [864, SHORE - 36], [882, SHORE - 28], [888, SHORE]], 10, true), "masonry", PAL.graniteMd, "diagonal"),
    // Stepped stone plinth & tapered faceted obsidian obelisk/monolith
    shape(box(856, SHORE - 42, 16, 8), "masonry", PAL.lavaMid, null),
    shape([[860, SHORE - 42], [858, SHORE - 72], [864, SHORE - 84], [870, SHORE - 72], [868, SHORE - 42]], "masonry", PAL.lavaDk, null),
    facet([[860, SHORE - 42], [858, SHORE - 72], [864, SHORE - 84], [864, SHORE - 42]], PAL.lavaLit, false),
    strokes([
      [[846, SHORE - 26], [842, SHORE - 44]], [[843, SHORE - 38], [837, SHORE - 44]],
      [[882, SHORE - 26], [886, SHORE - 42]], [[885, SHORE - 36], [891, SHORE - 42]],
    ], 1.4, PAL.barkDk),
    pineTree(906, SHORE - 36, 22, 10, PAL.leafDk),
    pineTree(916, SHORE - 30, 18, 9, PAL.leafMd),
  );

  return group(parts);
}

// 3. Tall Terraced 200-Foot Escarpment, Stepped Waterfall, Esperanova & Honest Faded-Brick Church (x=924..1046).
function drawEsperanova() {
  const parts = [];

  // Tall broad coastal escarpment descending smoothly toward Esperanova harbor (crest y=288)
  parts.push(
    broadRidge([
      [924, SHORE], [936, 368], [956, 294], [984, 288], [1012, 314], [1032, 396], [1046, SHORE],
    ], SHORE, 59),
    // Stepped white waterfall cascading cleanly down the terraced cliff face (x=954..978)
    shape([
      [958, 294], [967, 294], [965, 344], [973, 350], [971, 412],
      [978, 420], [976, SHORE - 34], [958, SHORE - 34], [961, 422], [953, 416], [956, 350], [951, 344],
    ], "water", null, "wave"),
    pen([[962, 298], [963, SHORE - 38]], 0.75, { tint: PAL.waterDeep, press: [0.6, 0.6] }),
  );

  // Upper-terrace walled house of Esperanova's Matria (x=974..1000)
  parts.push(
    shape(box(976, SHORE - 82, 24, 18), "masonry", PAL.stoneLit, "brick"),
    shape([[973, SHORE - 82], [988, SHORE - 92], [1003, SHORE - 82]], "roof", PAL.clayMid, null),
  );

  // Long featureless gabled factory buildings along Esperanova's crescent waterfront
  const factories = [[940, 22, 18], [965, 20, 16], [1020, 20, 18]];
  for (const [fx, fw, fh] of factories) {
    parts.push(
      shape(box(fx, SHORE - fh, fw, fh), "masonry", PAL.stoneShd, "brick"),
      shape([[fx - 1, SHORE - fh], [fx + fw * 0.5, SHORE - fh - 6], [fx + fw + 1, SHORE - fh]], "roof", PAL.graniteDk, null),
      facet(joined([box(fx + 4, SHORE - fh + 5, 3, 4), box(fx + fw - 7, SHORE - fh + 5, 3, 4)]), PAL.ochreWarm, false),
    );
  }

  // THE HONEST FADED-BRICK CHURCH OF ESPERANOVA (x=1002, y=SHORE)
  const cx = 1002, cy = SHORE;
  parts.push(
    shape([[cx - 16, cy], [cx - 16, cy - 34], [cx, cy - 50], [cx + 16, cy - 34], [cx + 16, cy]], "masonry", PAL.clayLit, "brick"),
    facet([[cx + 4, cy], [cx + 4, cy - 46], [cx + 16, cy - 34], [cx + 16, cy]], PAL.clayMid, false),
    pen([[cx - 18, cy - 32], [cx, cy - 51], [cx + 18, cy - 32]], 2.0, { tint: PAL.clayDk, press: [1, 1] }),
    shape([[cx - 5, cy - 46], [cx - 5, cy - 64], [cx, cy - 78], [cx + 5, cy - 64], [cx + 5, cy - 46]], "masonry", PAL.clayLit, null),
    shape(opening(cx - 2.2, cy - 60, 4.4, 9, "pointed"), "interior", PAL.clayDk, null),
    shape(opening(cx - 4.5, cy - 17, 9, 17, "pointed"), "interior", PAL.ochreWarm, null),
    shape(opening(cx - 11.5, cy - 26, 4.2, 12, "pointed"), "glass", PAL.waterDeep, null),
    shape(opening(cx + 7.3, cy - 26, 4.2, 12, "pointed"), "glass", PAL.crimson, null),
    shape(ring(cx, cy - 30, 4.2, 4.2, 10), "glass", PAL.ochreWarm, null),
    strokes([
      ...times(4, (i) => [[cx - 27 + i * 3.2, cy], [cx - 27 + i * 3.2, cy - 10]]),
      ...times(4, (i) => [[cx + 18 + i * 3.2, cy], [cx + 18 + i * 3.2, cy - 10]]),
      [[cx - 29, cy - 7], [cx - 16, cy - 7]],
      [[cx + 16, cy - 7], [cx + 29, cy - 7]],
    ], 1.0, PAL.barkDk),
  );

  return group(parts);
}

module.exports = {
  drawProtectoratesAndKierstaad,
  drawTerataValley,
  drawEsperanova,
};
