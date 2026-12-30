// Southern Coast of coldfire-east ("What the Water Shows", standard: 3):
// The Sea of Dreams (tall granite sea-stacks & merchantman — ZERO pale seabed triangles!),
// Hellsport storm-proof cliff steps & pier, The Wasting folded lava plateau with tall crisp-outlined
// pale leafless white trees & cliff-face root filaments stopped cleanly by Granite Island & Haven
// mesas (ZERO grey blocks spilling into subterranean earth strata!), the deep obsidian Chasm
// bridged by a fallen white trunk and plunging cleanly through bedrock, Freeshore & River of the
// Black Lands, towering faceted Crystal Palace & roof terrace, and deep subterranean Chamber
// Underground linked by a crisp Ink-visible vertical architectural shaft.
// Strictly reference-only: ZERO cartoon sirens/skeletons/figures, ZERO K.belongs() story layers.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL, SHORE, seabedAt } = require("./east-water");
const { group, smooth, box, shape, line, opening } = K;
const { facet, pen, strokes } = P;

// 1. The Sea of Dreams: towering barren granite sea-stacks & merchant ship (x=1044..1102).
function drawSeaOfDreams() {
  const parts = [];

  // Three tall knife-edged barren granite sea-stacks piercing the strait (no seabed triangle clutter!)
  const stacks = [[1054, 18, 96], [1074, 20, 148], [1092, 16, 78]];
  for (const [sx, sw, sh] of stacks) {
    parts.push(
      shape([[sx - sw * 0.5, SHORE], [sx - sw * 0.18, SHORE - sh * 0.62], [sx, SHORE - sh], [sx + sw * 0.5, SHORE]], "masonry", PAL.graniteLt, "diagonal"),
      facet([[sx, SHORE], [sx + sw * 0.06, SHORE - sh * 0.55], [sx, SHORE - sh], [sx + sw * 0.5, SHORE]], PAL.graniteDk, false),
    );
  }

  // Finely engraved two-masted merchant ship sailing cleanly through the strait (x=1070, y=SHORE-1)
  const bx = 1070, by = SHORE - 1;
  parts.push(
    strokes([[[bx - 6, by - 5], [bx - 6, by - 32]], [[bx + 4, by - 5], [bx + 4, by - 38]]], 1.2, PAL.barkDk),
    shape([[bx - 6, by - 30], [bx + 2, by - 20], [bx, by - 9], [bx - 6, by - 8]], "cutaway", PAL.stoneLit, null),
    shape([[bx + 4, by - 36], [bx + 15, by - 22], [bx + 12, by - 9], [bx + 4, by - 8]], "cutaway", PAL.stoneLit, null),
    shape([[bx - 16, by - 6], [bx + 15, by - 6], [bx + 19, by - 8], [bx + 15, by], [bx - 12, by]], "masonry", PAL.barkDk, null),
  );

  return group(parts);
}

// 2. Hellsport, The Wasting Lava Plateau, Crisp-Outlined White Trees, Granite Mesas & Deep Chasm (x=1100..1262).
function drawHellsportAndWasting() {
  const parts = [];

  // HELLSPORT storm bluff, cliffside stairs & slender timber pier (x=1098..1146)
  parts.push(
    shape([[1104, SHORE], [1110, SHORE - 54], [1124, SHORE - 64], [1142, SHORE - 58], [1148, SHORE]], "foundation", PAL.graniteMd, "diagonal"),
    shape(box(1096, SHORE - 7, 16, 3.5), "masonry", PAL.barkMd, null),
    strokes([[[1098, SHORE - 4], [1098, SHORE + 8]], [[1104, SHORE - 4], [1104, SHORE + 8]], [[1110, SHORE - 4], [1110, SHORE + 8]]], 1.4, PAL.barkDk),
    line([[1108, SHORE - 6], [1118, SHORE - 56]], 1.1, "stair"),
    shape(box(1118, SHORE - 76, 14, 14), "masonry", PAL.stoneMid, "brick"),
    shape([[1116, SHORE - 76], [1125, SHORE - 85], [1134, SHORE - 76]], "roof", PAL.graniteDk, null),
  );

  // THE WASTING folded volcanic lava plateau above waterline (split cleanly at the Chasm x=1216..1228)
  const westLava = smooth([[1136, SHORE], [1142, SHORE - 48], [1166, SHORE - 52], [1192, SHORE - 56], [1214, SHORE - 46], [1216, SHORE]], 12);
  const eastLava = smooth([[1228, SHORE], [1230, SHORE - 46], [1246, SHORE - 54], [1260, SHORE - 46], [1264, SHORE]], 12);
  parts.push(
    shape(westLava, "foundation", PAL.lavaMid, "horizontal"),
    shape(eastLava, "foundation", PAL.lavaMid, "horizontal"),
    // Pale white-tree root filaments woven cleanly inside the Wasting cliff face ABOVE SHORE (zero bedrock blocks!)
    strokes([
      [[1152, SHORE - 46], [1148, SHORE - 26]], [[1148, SHORE - 26], [1142, SHORE - 8]], [[1148, SHORE - 26], [1156, SHORE - 10]],
      [[1172, SHORE - 48], [1170, SHORE - 24]], [[1170, SHORE - 24], [1163, SHORE - 8]], [[1170, SHORE - 24], [1178, SHORE - 12]],
    ], 1.25, PAL.boneWhite),
  );

  // Tall, dramatic crisp ink-outlined leafless PALE WHITE TREES of The Wasting (lifting upper skyline cleanly!)
  const whiteTree = (tx, ty, s, flip = 1) => {
    const tr = (pts) => pts.map(([a, b]) => [tx + a * s * flip, ty + b * s]);
    const branch = (pts, w) => group(
      shape(P.limb(tr(pts), [w * s, w * s * 0.72, w * s * 0.44, Math.max(1.2, w * s * 0.22)]), "cutaway", PAL.boneWhite, null),
      pen(tr(pts), Math.max(0.75, 0.9 * s), { tint: PAL.lavaDk, press: [0.85, 0.35] }),
    );
    return group(
      branch([[0, 2], [-2, -26], [2, -56], [-1, -84]], 7.0),
      branch([[1, -46], [12, -68], [10, -94], [16, -114]], 4.0),
      branch([[-1, -64], [-11, -88], [-9, -112], [-15, -130]], 3.8),
      branch([[0, -72], [3, -102], [1, -124], [5, -142]], 3.6),
      branch([[0, -34], [-13, -52], [-17, -76]], 3.2),
    );
  };
  parts.push(
    whiteTree(1152, SHORE - 46, 0.94, -1),
    whiteTree(1172, SHORE - 48, 1.08, 1),
    whiteTree(1204, SHORE - 46, 0.92, -1),
  );

  // TWO NATURAL FLAT-TOPPED GRANITE MESAS rising cleanly out of the lava (stopping the white roots cold!)
  const graniteMesa = (gx, gy, w) => group(
    shape([
      [gx - w, SHORE], [gx - w * 0.88, gy + 12], [gx - w * 0.64, gy],
      [gx + w * 0.64, gy], [gx + w * 0.88, gy + 12], [gx + w, SHORE],
    ], "masonry", PAL.graniteLt, "diagonal"),
    facet([
      [gx + w * 0.18, gy], [gx + w * 0.64, gy], [gx + w * 0.88, gy + 12],
      [gx + w, SHORE], [gx + w * 0.24, SHORE],
    ], PAL.graniteMd, false),
  );
  parts.push(
    graniteMesa(1196, SHORE - 62, 16),
    graniteMesa(1245, SHORE - 60, 15),
  );

  // DEEP OBSIDIAN CHASM (chasm-where-hesseth-fell, x=1216..1228):
  // Incised cleanly through the Wasting cliff down to waterline (bridged by the fallen split white trunk)
  // and plunging deep as a crisp tectonic fissure through the bedrock below the seabed!
  const sbChasm = seabedAt(1222);
  parts.push(
    shape([[1214, SHORE - 46], [1229, SHORE - 46], [1228, SHORE], [1215, SHORE]], "masonry", PAL.lavaDk, "cross"),
    shape([[1218, SHORE - 44], [1226, SHORE - 44], [1225, SHORE], [1219, SHORE]], "cutaway", null, null),
    // Fallen split white tree trunk spanning the chasm lip
    pen([[1204, SHORE - 52], [1216, SHORE - 51], [1221, SHORE - 42]], 2.8, { tint: PAL.boneWhite, press: [1, 0.5] }),
    pen([[1238, SHORE - 54], [1227, SHORE - 51], [1223, SHORE - 42]], 2.8, { tint: PAL.boneWhite, press: [1, 0.5] }),
    // Deep subterranean tectonic chasm fissure plunging cleanly into the bedrock below seabed
    shape([[1215, sbChasm - 1], [1229, sbChasm - 1], [1225, 742], [1222, 792], [1219, 742]], "masonry", PAL.lavaDk, "cross"),
    shape([[1218, sbChasm + 3], [1226, sbChasm + 3], [1224, 738], [1222, 778], [1220, 738]], "cutaway", null, null),
    strokes([[[1222, 768], [1220, sbChasm + 26]], [[1222, 768], [1224, sbChasm + 26]]], 0.95, PAL.goldTrim),
  );

  return group(parts);
}

// 3. Freeshore, River of the Black Lands, The Black Lands, Towering Faceted Crystal Palace,
// Roof Terrace, and Deep Subterranean Warded Chamber Underground (vat-chamber) (x=1254..1386).
function drawBlackLandsAndCrystalPalace() {
  const parts = [];

  // FREESHORE coastal pier & waterfront buildings beside the Black Lands river mouth (x=1254..1284)
  parts.push(
    shape(box(1258, SHORE - 12, 16, 12), "masonry", PAL.stoneLit, "brick"),
    shape([[1256, SHORE - 12], [1266, SHORE - 19], [1276, SHORE - 12]], "roof", PAL.clayMid, null),
    shape(box(1252, SHORE - 5, 24, 3.5), "masonry", PAL.barkMd, null),
    shape(smooth([[1274, SHORE - 40], [1282, SHORE - 20], [1284, SHORE], [1272, SHORE], [1270, SHORE - 20]], 8, true), "water", null, "wave"),
  );

  // THE BLACK LANDS faceted crystal-growing lava bench (x=1278..1386)
  parts.push(
    shape(smooth([[1278, SHORE], [1286, SHORE - 40], [1316, SHORE - 50], [1364, SHORE - 50], [1386, SHORE - 42], [1386, SHORE]], 14), "foundation", PAL.lavaMid, "diagonal"),
    shape([[1286, SHORE - 40], [1289, SHORE - 62], [1292, SHORE - 40]], "glass", PAL.crystalRim, null),
    shape([[1293, SHORE - 42], [1297, SHORE - 70], [1301, SHORE - 42]], "glass", PAL.crystalLit, null),
  );

  // THE CRYSTAL PALACE (citadel-undying-prince, x=1300..1378, central spire peaking at y=214 cleanly below y=178 header!)
  const spires = [
    [1306, 11, 198, -2],
    [1370, 11, 188, 3],
    [1320, 14, 260, -1],
    [1356, 14, 248, 2],
    [1338, 18, 334, 0],
  ];
  for (const [sx, sw, sh, tilt] of spires) {
    const topY = SHORE - sh;
    const at = (u, v) => [sx + sw * u + tilt * v, SHORE - (sh - sw * 2.2) * v];
    parts.push(
      shape([[sx - sw, SHORE], at(-0.84, 1), [sx + tilt, topY], at(0.84, 0.98), [sx + sw, SHORE]], "masonry", PAL.crystalMid, "diagonal"),
      facet([[sx - sw, SHORE], at(-0.84, 1), [sx + tilt, topY], at(-0.18, 0.96), [sx - sw * 0.28, SHORE]], PAL.crystalRim, false),
      facet([at(0.16, 0.94), [sx + tilt, topY], at(0.84, 0.98), [sx + sw, SHORE], [sx + sw * 0.26, SHORE]], PAL.crystalDk, false),
      facet([[sx - sw * 0.32 + tilt, topY + sw * 1.1], [sx + tilt, topY], [sx + sw * 0.28 + tilt, topY + sw * 1.25]], PAL.ochreWarm, false),
    );
  }

  // Accessible high crystal terrace parapet for THE ROOF OF THE PALACE & vaulted interior hall cutaway
  parts.push(
    shape(box(1342, 292, 24, 6), "masonry", PAL.crystalRim, null),
    line([[1340, 292], [1368, 292]], 1.4, "deck"),
    shape(opening(1306, SHORE - 88, 64, 86, "pointed"), "masonry", PAL.crystalDk, null),
    shape(opening(1312, SHORE - 82, 52, 74, "pointed"), "cutaway", null, null),
    shape(opening(1322, SHORE - 52, 12, 44, "pointed"), "glass", PAL.glassTint, null),
    shape(opening(1342, SHORE - 52, 12, 44, "pointed"), "glass", PAL.glassTint, null),
    // Crisp interior vertical spire stair shaft linking ground hall up to the Roof of the Palace
    line([[1338, 298], [1338, SHORE - 84]], 1.2, "stair"),
  );

  // DEEP SUBTERRANEAN CHAMBER UNDERGROUND (vat-chamber, x=1290..1378, y=696..796)
  // Connected down from the Crystal Palace by a CRISP architectural vertical shaft (reads cleanly in Ink, Folio & Blueprint!)
  const vx = 1334;
  parts.push(
    line([[vx, SHORE], [vx, 696]], 1.55, "shaft"),
    shape(opening(1290, 694, 88, 102, "vault"), "masonry", PAL.lavaDk, "brick"),
    shape(opening(1298, 702, 72, 88, "vault"), "cutaway", null, null),
    shape(box(vx - 18, 778, 36, 10), "masonry", PAL.graniteMd, null),
    shape(box(vx - 16, 718, 32, 60), "glass", PAL.glassTint, null),
    // Curved meniscus liquid top inside the cylindrical glass stasis tank (zero water-box warnings!)
    shape([
      [vx - 13, 724], [vx - 6, 722.4], [vx, 724.4], [vx + 6, 722.4], [vx + 13, 724],
      [vx + 13, 774], [vx - 13, 774],
    ], "water", null, "wave"),
    shape(box(vx - 18, 714, 36, 5), "metal", PAL.graniteDk, null),
    shape(box(vx - 18, 774, 36, 4), "metal", PAL.graniteDk, null),
    strokes([[[1306, 718], [1306, 788]], [[1362, 718], [1362, 788]]], 1.2, PAL.crystalDk),
  );

  return group(parts);
}

module.exports = {
  drawSeaOfDreams,
  drawHellsportAndWasting,
  drawBlackLandsAndCrystalPalace,
};
