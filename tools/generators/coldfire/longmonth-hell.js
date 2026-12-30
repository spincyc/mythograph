// Zone 1 of coldfire-longmonth: Framed architectural & geological realm-section of
// Tarrant's Hell (x = 18..402) — separated cleanly from physical Erna as an archival inset
// section, featuring the astronomical sun disc, fractured basalt crust (fault cracks kept
// strictly on the left half, completely clear of "The plain of the women"), contoured
// terraced plain with central path, rugged overhanging abyssal cavern, eastern acoustic
// recess, and subterranean candle threshold chamber linked to Jaggonath's lodging house
// via an enclosed masonry-walled cutaway stair shaft.
// All text-bearing crust/rock/cavern fills use style-native tint: null for AAA contrast
// across Folio (Parchment), Blueprint (Relief), and monochrome Ink.
// Strictly reference-only: ZERO dark hellscape backdrops, ZERO cartoon figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./longmonth-scene");
const { group, smooth, rough, ring, arc, box, times, shape, line } = K;
const { facet, strokes } = P;

function drawHellSection() {
  const parts = [];

  // Framed museum inset border separating the metaphysical realm of Tarrant's Hell (x = 18..402)
  // from physical Erna (x >= 414) — grounded in limits: "lies in no country".
  const x0 = 18, x1 = 402;
  parts.push(
    line([[x1, 20], [x1, 844]], 1.4, "wall"),
    line([[x1 + 5, 20], [x1 + 5, 844]], 0.7, "guide"),
  );

  // 1. Engraved astronomical reference sun disc (upper left, [82, 92])
  const sx = 82, sy = 92;
  const rays = times(16, (i) => {
    const a = (i / 16) * Math.PI * 2;
    const r0 = 26, r1 = i % 2 === 0 ? 44 : 35;
    return [[sx + Math.cos(a) * r0, sy + Math.sin(a) * r0], [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1]];
  });
  parts.push(
    shape(ring(sx, sy, 32, 32, 24), "scaffold", null, null),
    strokes(rays, 0.85, PAL.rockDark),
    shape(ring(sx, sy, 21, 21, 22), "interior", PAL.magmaCore, null),
    facet(ring(sx, sy, 12.5, 12.5, 18), PAL.hallLit, false),
    line([[138, 92], [388, 92]], 0.65, "guide"),
  );

  // 2. Upper fractured black-glass crust (y = 182..246) & terraced Plain of the Women (y = 244..346)
  // Uses style-native tint: null masonry/foundation fills so "The plain of the women" reads
  // in crisp white on deep Prussian navy in Blueprint and dark sepia in Folio!
  const backCrust = smooth([[x0, 186], [84, 180], [176, 184], [274, 179], [356, 186], [x1, 192]], 18);
  const frontLip = smooth([[x0, 244], [94, 238], [186, 242], [268, 244], [344, 240], [x1, 250]], 18);
  parts.push(
    shape([...backCrust, [x1, 254], [x0, 248]], "masonry", null, "horizontal"),
    // Engraved geological fault cracks confined STRICTLY to the left half (x = 34..186),
    // leaving the entire right half (x = 200..396) clean & uncrossed behind "The plain of the women"!
    strokes(
      [
        [[34, 202], [74, 210]], [[74, 210], [108, 198]],
        [[112, 220], [154, 212]], [[154, 212], [184, 224]],
        [[46, 228], [92, 224]], [[92, 224], [122, 232]],
      ],
      0.85,
      PAL.magmaDeep,
    ),
    // Contoured terraced plain receding gently across y = 244..348
    shape([...frontLip, [x1, 350], [x0, 346]], "masonry", null, "diagonal"),
    // Curved topographic terrain contours framing the narrow path across the plain
    ...[264, 286, 308, 330].map((ty, idx) =>
      group(
        line(smooth([[24, ty + 4], [92, ty - 2 + (idx % 2) * 3], [190, ty + 2]], 14), 0.72, "guide"),
        line(smooth([[246, ty + 2], [326, ty - 3 + (idx % 2) * 3], [394, ty + 3]], 14), 0.72, "guide"),
      ),
    ),
    // Narrow central stone causeway converging toward the chasm lip
    shape([[204, 242], [228, 242], [240, 348], [192, 348]], "cutaway", null, null),
  );

  // 3. Stratified subterranean mineral bedrock mass of Tarrant's Hell (y = 346..944)
  const midRock = smooth([[x0, 560], [116, 548], [218, 558], [328, 544], [x1, 556]], 22);
  const lowRock = smooth([[x0, 748], [124, 738], [238, 746], [344, 736], [x1, 744]], 22);
  parts.push(
    shape([[x0, 346], [190, 348], [242, 348], [x1, 350], [x1, 944], [x0, 944]], "foundation", null, "cross"),
    shape([...midRock, [x1, 944], [x0, 944]], "foundation", null, "diagonal"),
    shape([...lowRock, [x1, 944], [x0, 944]], "foundation", null, "horizontal"),
  );

  // 4. Rugged, asymmetric geological Fault Chasm & Abyssal Cavern (style-native cutaway tint: null!)
  const chasmOuter = rough(
    [
      [182, 348], [248, 348], [254, 396], [244, 444], [262, 484], [308, 504],
      [352, 548], [376, 616], [386, 694], [378, 782], [382, 856], [364, 902],
      [56, 902], [40, 846], [46, 764], [36, 682], [48, 600], [74, 536],
      [124, 496], [166, 474], [180, 434], [174, 390],
    ],
    { amp: 4.2, seed: 29, levels: 1 },
  );
  const chasmInner = rough(
    [
      [194, 350], [236, 350], [242, 396], [232, 446], [250, 492], [296, 514],
      [338, 558], [362, 622], [370, 696], [364, 780], [366, 852], [350, 888],
      [70, 888], [56, 840], [60, 764], [52, 684], [64, 606], [88, 546],
      [136, 508], [178, 484], [192, 436], [186, 392],
    ],
    { amp: 3.6, seed: 31, levels: 1 },
  );

  // Rugged recessed rock gallery on the eastern cavern wall (The dark that speaks)
  const voiceAlcove = rough(
    [
      [304, 832], [302, 762], [312, 714], [336, 696], [358, 718], [366, 772], [362, 832],
    ],
    { amp: 2.6, seed: 47, levels: 1 },
  );

  parts.push(
    shape(chasmOuter, "masonry", null, "diagonal"),
    shape(chasmInner, "cutaway", null, null),
    // Stepped climbing ledges winding down the fault wall
    line([[202, 354], [198, 418], [208, 478], [188, 516]], 1.0, "stair"),
    // Subtle concentric depth/elevation arcs & plumb-line suspension datum in the abyss center
    line(arc(212, 692, 122, 118, 198, 342, 16), 0.72, "guide"),
    line(arc(212, 692, 84, 82, 202, 338, 14), 0.65, "guide"),
    line([[212, 526], [212, 810]], 0.85, "guide"),
    line([[128, 636], [212, 692], [296, 636]], 0.9, "cable"),
    shape(ring(212, 692, 22, 22, 16), "scaffold", null, null),
    // Fractured boulder-strewn bedrock floor at bottom of the chasm
    shape(
      [[70, 888], [94, 864], [142, 858], [186, 866], [238, 856], [294, 864], [336, 860], [350, 888]],
      "masonry",
      null,
      "horizontal",
    ),
    // Recessed irregular eastern acoustic cavern niche (style-native interior tint: null!)
    shape(voiceAlcove, "interior", null, "diagonal"),
  );

  // 5. Subterranean threshold passage, vaulted candle chamber ("The light of one candle",
  // x = 428..536, y = 834..904) and ENCLOSED architectural masonry stair shaft climbing
  // cleanly up to Damien's lodging house basement (x = 448, y = 688..846)!
  const candleOuter = [
    [428, 904], [426, 862], [444, 838], [484, 832], [520, 840], [536, 864], [534, 904],
  ];
  const candleInner = [
    [438, 896], [436, 864], [450, 846], [484, 840], [514, 848], [526, 866], [524, 896],
  ];
  parts.push(
    // Enclosed masonry stair shaft descending from the lodging house basement into the candle vault
    shape(box(441, 688, 14, 154), "masonry", null, "brick"),
    shape(box(444, 688, 8, 154), "cutaway", null, null),
    line([[448, 840], [448, 690]], 0.9, "stair"),
    // Threshold gallery connecting Tarrant's Hell chasm floor cleanly under the divider into the candle vault
    shape([[346, 854], [438, 854], [438, 884], [346, 884]], "cutaway", null, null),
    shape(candleOuter, "masonry", null, "brick"),
    shape(candleInner, "cutaway", null, null),
    line([[440, 892], [522, 892]], 1.2, "deck"),
    // Small stone plinth & architectural candle icon inside the threshold vault
    shape(box(476, 882, 16, 10), "masonry", null, "horizontal"),
    shape(box(482.5, 868, 3, 14), "cutaway", PAL.hallLit, null),
    shape(ring(484, 864, 3.0, 4.2, 8), "glass", PAL.magmaCore, null),
  );

  return group(parts);
}

module.exports = { drawHellSection };
