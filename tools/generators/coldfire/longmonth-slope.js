// Zone 3B & Zone 4 of coldfire-longmonth: Clean geological & volcanic cutaway of
// Shaitan's Valley (widened 110u air throat), the Canyon She Crosses, Mount Shaitan's
// broad stratified slope road (summit centered at x = 1232), natural gravity-following
// flank lava stream, deep magmatic conduit & chamber, summit crater & rim, thermal
// elevation plume diagram, and the cooled basalt lava dome tucked comfortably inside
// Mount Shaitan's eastern flank (>= 34u clear of the inner right border rule!).
// All text-bearing rock/cutaway fills use style-native tint: null for AAA contrast across
// Folio (Parchment), Blueprint (Relief), and monochrome Ink.
// Strictly reference-only: ZERO dark ash hellscape, ZERO cast.js figures, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./longmonth-scene");
const { group, smooth, rough, ribbon, ring, arc, shape, line } = K;
const { facet, pen } = P;

function drawShaitanSection() {
  const parts = [];

  // 1. Shaitan's Valley & The Canyon She Crosses (valley throat x = 894..1004, canyon x = 926..974)
  parts.push(
    // Subtle engraved valley mist contours kept cleanly below SHAITAN'S VALLEY (y = 646)
    line(smooth([[898, 700], [932, 696], [968, 702], [1000, 698]], 14), 0.7, "guide"),
    line(smooth([[902, 718], [936, 714], [972, 720], [998, 716]], 14), 0.7, "guide"),
    // Stratified canyon walls descending steeply to the ravine floor (tint: null foundation!)
    shape(
      [[924, 738], [934, 738], [942, 856], [950, 882], [958, 856], [966, 738], [976, 738], [966, 870], [950, 898], [934, 870]],
      "foundation",
      null,
      "horizontal",
    ),
    // Architectural survey span datum line across the chasm ("walks on air" / unseen bridge)
    line([[924, 738], [976, 738]], 1.0, "cable"),
    shape(ring(950, 738, 3.0, 3.0, 8), "metal", PAL.goldPin, null),
  );

  // 2. Central subterranean Volcanic Magma Chamber & Conduit rising smoothly to the Caldera
  // Centered on x = 1232 so Mount Shaitan's eastern flank & lava dome stay well inside x = 1386!
  const magmaChamberOuter = smooth([
    [1160, 944], [1152, 886], [1172, 834], [1202, 796], [1210, 678], [1212, 546], [1204, 424],
    [1262, 424], [1254, 546], [1256, 678], [1266, 796], [1298, 834], [1314, 886], [1306, 944],
  ], 16);
  const magmaChamberCore = smooth([
    [1186, 944], [1182, 888], [1198, 842], [1220, 798], [1224, 678], [1224, 546], [1218, 424],
    [1248, 424], [1242, 546], [1242, 678], [1248, 798], [1270, 842], [1282, 888], [1278, 944],
  ], 16);
  parts.push(
    shape(magmaChamberOuter, "masonry", PAL.magmaDeep, "cross"),
    shape(magmaChamberCore, "interior", PAL.magmaMid, null),
    facet(
      [[1226, 942], [1228, 680], [1226, 424], [1238, 424], [1236, 680], [1238, 942]],
      PAL.magmaCore,
      false,
    ),
  );

  // 3. Natural Lateral Volcanic Fissure Dike & Gravity-Following Lava Stream on the Western Flank
  const flankDike = smooth([[1218, 650], [1170, 626], [1120, 616], [1066, 614]], 14);
  const lavaCascade = smooth([[1066, 614], [1048, 646], [1032, 680], [1014, 718]], 12);
  parts.push(
    shape(ribbon(flankDike, 10, 8), "masonry", PAL.magmaDeep, null),
    facet(ribbon(flankDike, 4.2, 3.0), PAL.magmaCore, false),
    shape(ribbon(lavaCascade, 11, 5.5), "masonry", PAL.magmaDeep, null),
    facet(ribbon(lavaCascade, 4.8, 2.0), PAL.magmaCore, false),
    shape([[1058, 618], [1068, 608], [1080, 612], [1074, 622]], "foundation", null, null),
  );

  // 4. Stratified Volcanic Approach Road climbing Mount Shaitan's western terraces to the Crater Rim
  const slopeRoad = smooth([
    [1004, 734], [1028, 692], [1054, 642], [1078, 590], [1102, 528], [1126, 458], [1148, 384],
  ], 14);
  parts.push(
    pen(slopeRoad, 2.4, { tint: PAL.timberDk, press: [1, 1] }),
    pen(slopeRoad, 1.1, { tint: PAL.hallLit, press: [1, 1] }),
  );

  // 5. Summit Caldera Crater Bowl & Eastern Lip of the Crater (x = 1146..1318, y = 378..428)
  const calderaRimBack = smooth([[1146, 380], [1188, 368], [1232, 364], [1276, 368], [1318, 380]], 14);
  const calderaRimFront = smooth([[1318, 380], [1290, 398], [1260, 420], [1232, 426], [1206, 420], [1178, 398], [1146, 380]], 14);
  parts.push(
    shape([...calderaRimBack, ...calderaRimFront.slice(1)], "masonry", null, "diagonal"),
    shape(
      smooth([[1184, 398], [1210, 388], [1232, 386], [1254, 388], [1282, 398], [1258, 418], [1232, 423], [1206, 418]], 12, true),
      "interior",
      PAL.magmaMid,
      null,
    ),
    facet(ring(1232, 405, 22, 8.5, 14), PAL.magmaCore, false),
    line(calderaRimBack, 1.15, "wall"),
    line(calderaRimFront, 1.35, "wall"),
  );

  // 6. Architectural / Geological Thermal Plume & Elevation Arcs rising above the Crater
  const plumeGuides = [
    [[1212, 366], [1200, 286], [1176, 198], [1140, 108]],
    [[1232, 364], [1232, 268], [1232, 174], [1232, 76]],
    [[1252, 366], [1264, 286], [1288, 198], [1324, 108]],
  ];
  for (const pg of plumeGuides) {
    parts.push(line(smooth(pg, 18), 0.78, "guide"));
  }
  parts.push(
    line(arc(1232, 376, 112, 102, 206, 334, 22), 0.75, "guide"),
    line(arc(1232, 376, 174, 162, 214, 326, 24), 0.75, "guide"),
    line(arc(1232, 376, 236, 222, 222, 318, 26), 0.65, "guide"),
    shape(ring(1232, 254, 4.0, 4.0, 10), "metal", PAL.goldPin, null),
    shape(ring(1232, 118, 4.5, 4.5, 10), "metal", PAL.goldPin, null),
  );

  // 7. Cooled Basalt Lava Dome tucked cleanly inside Mount Shaitan's eastern flank
  // (x = 1266..1352, y = 634..694 — 34 units clear of the right inner border rule x = 1386!)
  const domeOuter = rough(
    smooth([
      [1266, 694], [1274, 662], [1294, 640], [1318, 636], [1340, 650], [1352, 678], [1352, 696], [1266, 696],
    ], 14),
    { amp: 1.6, seed: 67, levels: 1 },
  );
  const domeInner = smooth([
    [1276, 688], [1284, 666], [1298, 650], [1318, 648], [1334, 658], [1342, 682], [1342, 690],
  ], 14);
  parts.push(
    shape(domeOuter, "masonry", null, "horizontal"),
    shape(domeInner, "cutaway", null, null),
    // Stepped descent path from the eastern lip of the crater down to the cooled lava dome
    line(smooth([[1318, 384], [1334, 464], [1340, 556], [1328, 636]], 16), 0.95, "stair"),
  );

  return group(parts);
}

module.exports = { drawShaitanSection };
