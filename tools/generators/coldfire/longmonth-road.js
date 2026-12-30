// Zone 2 & Zone 3A of coldfire-longmonth: Clean architectural & coastal cutaway of
// Jaggonath (lodging house, domed Temple of Pleasure + enclosed masonry stair shaft +
// vaulted masonry wine cellar, Senzei's warded brick house, boarding house), Seth harbor
// quay, wave-hatched Serpent Straits with submerged reefs & engraved two-masted vessel,
// rocky northern landing, monumental sloped Black Ridge alpine massif with V-saddle
// Black Ridge Pass, engraved Arago constellation chart, and rugged bedrock shelter cave
// accessed via a clean rock-cut descent shaft.
// All text-bearing rock/water/cutaway fills use style-native tint: null for AAA contrast
// across Folio (Parchment), Blueprint (Relief), and monochrome Ink.
// Strictly reference-only: ZERO dark night paint, ZERO cast.js figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./longmonth-scene");
const { group, place, smooth, rough, ring, arc, box, times, shape, line, opening } = K;
const { facet, pen, joined, star } = P;

// Drafted two-story quake-resistant townhouse in archival masonry/brick/timber.
function townhouse(x, y, w, h, roofH, wallTint, roofTint, { brick = false, gable = true } = {}) {
  const winW = Math.max(5, Math.min(8, w * 0.22));
  const winH = Math.max(7, Math.min(11, h * 0.28));
  const roofPts = gable
    ? [[x - 3, y - h], [x + w / 2, y - h - roofH], [x + w + 3, y - h]]
    : [[x - 2, y - h], [x + w * 0.16, y - h - roofH], [x + w * 0.84, y - h - roofH], [x + w + 2, y - h]];
  return group(
    shape(box(x, y - h, w, h), "masonry", wallTint, brick ? "brick" : null),
    shape(roofPts, "roof", roofTint, null),
    line([[x, y - h * 0.5], [x + w, y - h * 0.5]], 0.75, "wall"),
    shape(box(x + w * 0.2, y - h * 0.84, winW, winH), "glass", PAL.glassTint, null),
    shape(box(x + w * 0.58, y - h * 0.84, winW, winH), "glass", PAL.glassTint, null),
    shape(opening(x + w * 0.36, y - h * 0.36, w * 0.28, h * 0.36, "round"), "interior", null, null),
  );
}

function drawRoadAndRidgeSection() {
  const parts = [];

  // 1. Jaggonath urban terrace (x = 430..612, y = 608..688)
  const ty = 688;
  parts.push(
    // Damien's lodging house with shuttered basement bay (x = 430..466, gable peak y = 632)
    townhouse(430, ty, 36, 42, 14, null, PAL.tileRoof),
    shape(box(434, ty - 10, 28, 10), "foundation", null, "horizontal"),

    // Domed Temple of Pleasure with stepped portico & colonnade (x = 472..526, finial y = 606)
    shape(box(472, ty - 48, 54, 48), "masonry", null, null),
    shape(arc(499, ty - 48, 25, 22, 180, 360, 14), "roof", PAL.tileRoof, null),
    line([[499, ty - 70], [499, ty - 80]], 1.2, "wall"),
    shape(ring(499, ty - 82, 2.5, 2.5, 8), "metal", PAL.goldPin, null),
    ...times(4, (i) => shape(opening(477 + i * 11.5, ty - 28, 8.5, 24, "round"), "cutaway", null, null)),
    shape(box(468, ty - 4, 62, 5), "masonry", null, null),

    // Senzei's narrow warded brick house with attic skylight (x = 532..566, gable peak y = 620)
    townhouse(532, ty, 34, 50, 18, PAL.brickWarm, PAL.timberDk, { brick: true }),
    shape(opening(544, ty - 60, 10, 9, "round"), "glass", PAL.glassTint, null),

    // Damien's second boarding house (x = 574..612, hip roof top y = 636)
    townhouse(574, ty, 38, 40, 12, null, PAL.timberMid, { gable: false }),

    // Paved Jaggonath embankment road leading east to Seth
    line([[420, ty + 1], [628, ty + 6]], 1.8, "deck"),
  );

  // 2. Barrel-vaulted Temple Cellar directly beneath the Temple of Pleasure (x = 472..574, y = 718..792)
  // Accessed via an ENCLOSED vertical architectural masonry stair shaft (never bare over cross-hatched earth!)
  const cx = 472, cy = 718, cw = 102, ch = 74;
  const cellarOuter = [[cx, cy + ch], [cx, cy + 26], ...arc(cx + cw / 2, cy + 26, cw / 2, 26, 180, 360, 12), [cx + cw, cy + ch]];
  const cellarInner = [[cx + 7, cy + ch - 5], [cx + 7, cy + 28], ...arc(cx + cw / 2, cy + 28, cw / 2 - 7, 21, 180, 360, 12), [cx + cw - 7, cy + ch - 5]];
  const rackDots = times(4, (r) =>
    times(6, (c) => ring(cx + 58 + c * 5.8, cy + 27 + r * 8.2, 1.9, 1.9, 6)),
  ).flat();
  parts.push(
    // Enclosed masonry stair shaft connecting Temple nave straight down into the vaulted cellar
    shape(box(492, ty, 14, 34), "masonry", null, "brick"),
    shape(box(495, ty, 8, 34), "cutaway", null, null),
    line([[499, ty + 2], [499, cy + 14]], 0.9, "stair"),
    // Vaulted masonry cellar walls & cutaway interior (tint: null!)
    shape(cellarOuter, "masonry", null, "brick"),
    shape(cellarInner, "cutaway", null, null),
    line([[cx + 8, cy + ch - 5], [cx + cw - 8, cy + ch - 5]], 1.25, "deck"),
    // Floor-to-ceiling wine racks, casks, and velvet couch outline in architectural section
    shape(box(cx + 54, cy + 21, 36, 44), "masonry", PAL.timberLit, null),
    facet(joined(rackDots), PAL.timberDk, false),
    shape(ring(cx + 24, cy + 54, 8.8, 9.6, 12), "masonry", PAL.timberMid, null),
    shape(box(cx + 12, cy + 35, 26, 6.5), "masonry", PAL.brickWarm, null),
  );

  // 3. Seth harbor quay (x = 616..640) & Wave-Hatched Serpent Straits (x = 622..718, y = 706..804)
  parts.push(
    shape([[616, 692], [638, 694], [638, 710], [616, 710]], "masonry", null, "brick"),
    shape(box(619, 676, 14, 16), "masonry", null, null),
    shape([[617, 676], [626, 667], [635, 676]], "roof", PAL.tileRoof, null),
    // Deep wave-hatched marine basin of the Serpent Straits (tint: null water => teal Folio, deep navy Blueprint!)
    shape(
      [[622, 706], [652, 704], [680, 706], [708, 704], [718, 707], [710, 746], [696, 788], [672, 804], [648, 788], [632, 748]],
      "water",
      null,
      "wave",
    ),
    // Submerged rocky shoals hugging the coastal seabed slopes
    shape([[632, 756], [644, 766], [652, 786], [638, 774]], "foundation", null, "diagonal"),
    shape([[708, 752], [696, 764], [690, 786], [704, 774]], "foundation", null, "diagonal"),
    line(smooth([[622, 706], [656, 704], [688, 706], [718, 707]], 12), 1.0, "canal"),

    // Drafted two-masted steam-sail vessel (compact mast height keeps open sky corridor above for landing label!)
    place(
      group(
        shape([[-20, 0], [20, 0], [16, 7], [-16, 7]], "masonry", PAL.timberMid, null),
        shape(box(-2, -9, 4.5, 9), "metal", PAL.ironDk, null),
        line([[-8, 0], [-8, -22]], 1.15, "wall"),
        line([[8, 0], [8, -19]], 1.05, "wall"),
        shape([[-7, -21], [3.5, -16], [5, -5], [-7, -5]], "cutaway", null, null),
        shape([[9, -18], [18, -13], [19, -5], [9, -5]], "cutaway", null, null),
      ),
      672,
      701,
      { scale: 0.94 },
    ),

    // Rocky landing shingle between Hade and Asmody (x = 710..734, y = 688..708)
    shape([[710, 706], [718, 692], [734, 684], [736, 704]], "foundation", null, "horizontal"),
  );

  // 4. Monumental Sloped Black Ridge Alpine Massif & V-Saddle Pass (x = 718..894, y = 286..728)
  // Pulled slightly west so Shaitan's Valley enjoys a broad 110u air throat to the east!
  parts.push(
    // Sculpted eastern geological shade facets on the twin alpine summits (tint: null foundation!)
    shape(
      [[758, 294], [774, 348], [786, 394], [798, 412], [772, 422], [758, 356]],
      "foundation",
      null,
      "diagonal",
    ),
    shape(
      [[862, 286], [874, 348], [882, 434], [886, 528], [866, 514], [862, 376]],
      "foundation",
      null,
      "diagonal",
    ),
    // Secondary alpine buttress ridge facet on the lower western slope
    shape(
      [[748, 344], [762, 420], [754, 520], [734, 536], [740, 420]],
      "masonry",
      null,
      "horizontal",
    ),
    // Crisp jagged snow caps crowning both alpine summits
    shape([[758, 294], [748, 340], [756, 330], [764, 342], [773, 344]], "cutaway", PAL.snowLit, null),
    shape([[862, 286], [850, 334], [860, 324], [868, 336], [873, 342]], "cutaway", PAL.snowLit, null),
    // High V-saddle terrace of Black Ridge Pass (x = 788..834, y = 410..434)
    shape([[788, 410], [810, 418], [834, 410], [828, 432], [810, 436], [794, 430]], "cutaway", null, null),
    // Switchback mountain approach road climbing from the landing up to Black Ridge Pass and down to Shaitan's valley
    pen(
      smooth([
        [720, 694], [728, 622], [738, 540], [752, 466], [774, 422], [810, 422],
        [846, 426], [868, 476], [878, 550], [884, 636], [892, 728],
      ], 14),
      2.2,
      { tint: PAL.timberDk, press: [1, 1] },
    ),
    pen(
      smooth([
        [720, 694], [728, 622], [738, 540], [752, 466], [774, 422], [810, 422],
        [846, 426], [868, 476], [878, 550], [884, 636], [892, 728],
      ], 14),
      1.0,
      { tint: PAL.hallLit, press: [1, 1] },
    ),
  );

  // 5. Crisp astronomical reference chart of the constellation Arago above Black Ridge Pass
  const ARAGO = [
    [772, 126, 3.2], [788, 100, 3.8], [810, 112, 3.0],
    [826, 84, 4.2], [850, 96, 3.2], [844, 126, 3.6],
  ];
  parts.push(
    line(ARAGO.map(([x, y]) => [x, y]), 0.85, "guide"),
    ...ARAGO.map(([x, y, r]) => shape(star(x, y, r * 1.5, r * 0.55, 4), "metal", PAL.goldPin, null)),
  );

  // 6. Natural rugged bedrock Shelter Cave below Black Ridge Pass (x = 750..862, y = 664..748)
  // Accessed via an enclosed angled rock-cut gallery shaft from the eastern flank!
  const caveOuter = rough(
    [
      [750, 748], [746, 704], [762, 672], [804, 660], [844, 668], [864, 702], [862, 748],
    ],
    { amp: 3.4, seed: 53, levels: 1 },
  );
  const caveInner = rough(
    [
      [760, 740], [756, 706], [770, 680], [804, 670], [836, 678], [854, 704], [852, 740],
    ],
    { amp: 2.8, seed: 59, levels: 1 },
  );
  parts.push(
    // Rugged cavern walls & enclosed rock-cut descent gallery joining flush into the cave chamber
    shape(caveOuter, "masonry", null, "cross"),
    shape([[872, 574], [881, 578], [855, 684], [844, 680]], "masonry", null, "cross"),
    shape([[874, 576], [879, 578], [852, 686], [846, 684]], "cutaway", null, null),
    shape(caveInner, "cutaway", null, null),
    line([[875, 578], [850, 682]], 0.85, "stair"),
    line([[762, 738], [850, 738]], 1.2, "deck"),
    shape(box(772, 728, 32, 10), "masonry", null, "horizontal"),
    shape(box(818, 730, 22, 8), "masonry", null, "horizontal"),
    shape(ring(806, 732, 3.0, 3.0, 8), "glass", PAL.magmaCore, null),
  );

  return group(parts);
}

module.exports = { drawRoadAndRidgeSection };
