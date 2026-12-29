// Upper quarter of House Absolute (y = 0..278): golden-twilight Urth sky with
// dying crimson sun and green crescent moon, rolling perspective-engineered
// emerald parkland, braided living oak Gate of Trees, Plum Grove & Living Statue
// ambush, Green Room performers' meadow, Forgotten Orchard, Garden River &
// Nenuphar Pavilion, Vatic Fountain, Thiasus Amphitheater, and Blue Chalcedony Obelisk.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { PAL, groundY, sculptedTree, poplar, livingStatue, praetorian, twilightCloud } = require("./house-absolute-pal");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening } = K;
const { facet, soft, shadow, glow, pen, strokes, joined } = P;

function drawTwilightSkyAndHorizon() {
  const rnd = dice(47);
  const bands = [
    [0, PAL.skyTop],
    [52, PAL.skyMid],
    [104, PAL.skyLow],
    [152, PAL.skyDusk],
    [194, PAL.skyGlow],
    [226, PAL.skyHorizon],
  ];
  const wave = (y, k) => smooth(times(9, (i) => [i * 175, y + Math.sin(i * 1.15 + k) * 6.5]), 40);
  const stars = times(58, () => [rnd(24, 1376), rnd(22, 132)]).filter(
    ([x, y]) => !(x > 1018 && y < 158) && Math.hypot(x - 954, y - 66) > 48,
  );
  // Sinking huge dying crimson sun tucked further left so Plum Grove text reads over dark twilight!
  const sx = 76, sy = 204, sr = 66;
  // Pale green crescent/quarter moon with delicate craters & layered soft glow!
  const mx = 954, my = 66, mr = 23;
  return group(
    facet(box(0, 0, 1400, 290), bands[0][1], false),
    ...bands.slice(1).map(([y, c], i) => facet([...wave(y, i), [1400, 290], [0, 290]], c, false)),
    facet(joined(stars.map(([x, y], i) => P.diamond(x, y, i % 6 ? 0.9 : 1.7))), PAL.starPale, false),
    // Dying crimson sun & warm atmospheric glow
    glow(ring(sx, sy, sr * 1.75, sr * 1.38, 24), PAL.sunHalo),
    glow(ring(sx, sy, sr * 1.28, sr * 1.08, 24), PAL.sunCore),
    facet(ring(sx, sy, sr, sr * 0.96, 28), PAL.sunCrimson, true),
    facet(ring(sx - 6, sy - 6, sr * 0.72, sr * 0.68, 20), PAL.sunCore, true),
    // Luminous green quarter-moon with subtle surface mares and soft dual aura
    glow(ring(mx, my, mr * 1.9, mr * 1.9, 20), PAL.moonEdge),
    glow(ring(mx, my, mr * 1.32, mr * 1.32, 18), PAL.moonGreen),
    facet(P.crescent(mx, my, mr, 0.34, 24), PAL.moonGreen, true),
    facet(ring(mx + 6, my - 5, 4.4, 3.6, 8), PAL.moonCrater, true),
    facet(ring(mx + 8, my + 7, 3.4, 2.8, 8), PAL.moonCrater, true),
    // Soft multi-lobed painterly twilight clouds (keeping upper-right title sky 100% open!)
    twilightCloud(246, 78, 178, 16, PAL.sunHalo, PAL.skyDusk, 11),
    twilightCloud(498, 56, 204, 15, PAL.skyHorizon, PAL.skyLow, 13),
    twilightCloud(734, 86, 154, 13, PAL.sunHalo, PAL.skyDusk, 17),
  );
}

// Distant perspective-engineered rolling garden hills & silhouetted poplar avenues.
function drawDistantParklandHills() {
  const farHill = smooth(
    [
      [0, 232], [110, 212], [230, 224], [350, 208], [490, 220], [630, 206],
      [780, 222], [920, 204], [1070, 224], [1220, 206], [1340, 214], [1400, 208],
    ],
    22,
  );
  const midHill = smooth(
    [
      [0, 240], [140, 226], [280, 234], [430, 224], [590, 236], [740, 228],
      [890, 220], [1030, 238], [1180, 228], [1300, 218], [1400, 224],
    ],
    22,
  );
  const poplarSpots = [
    [32, 228, 30], [52, 225, 24], [218, 226, 26], [364, 224, 28], [380, 226, 22],
    [548, 230, 25], [666, 226, 26], [836, 222, 29], [854, 220, 24], [936, 222, 27],
    [956, 226, 22], [1222, 224, 28], [1242, 220, 24], [1362, 220, 30], [1380, 222, 24],
  ];
  const hillDoor = (dx, dy, w = 10, h = 14, seg = 8) =>
    group(
      facet(arc(dx, dy - h * 0.52, w * 0.68, h * 0.56, 180, 360, seg + 1).concat([[dx + w * 0.68, dy], [dx - w * 0.68, dy]]), PAL.stoneMid, false),
      glow(rough(ring(dx, dy - h * 0.45, w * 1.35, h * 0.78, seg + 4), { amp: 0.75, seed: Math.round(dx) + seg * 7, levels: 1 }), PAL.lampGold),
      facet(arc(dx, dy - h * 0.5, w * 0.5, h * 0.5, 180, 360, seg).concat([[dx + w * 0.5, dy], [dx - w * 0.5, dy]]), PAL.lampCore, false),
    );
  return group(
    facet([...farHill, [1400, 280], [0, 280]], PAL.hillFar, false),
    facet([...midHill, [1400, 280], [0, 280]], PAL.hillMid, false),
    ...poplarSpots.map(([px, py, ph], i) => poplar(px, py, { h: ph, w: 5.2, tint: PAL.turfDeep, lit: PAL.turfDark, seed: 40 + i * 7 })),
    hillDoor(984, 248, 10, 14, 7),
    hillDoor(1018, 254, 15, 18, 9),
    hillDoor(1190, 252, 13, 16, 10),
    hillDoor(1224, 246, 9, 13, 8),
    livingStatue(918, 232, 0.34),
    livingStatue(1204, 234, 0.32, { flip: true }),
  );
}

// The bold, unmistakable green ground-line cresting over the buried palace!
function drawBoldGreenGroundLine() {
  const xs = times(71, (i) => i * 20);
  const top = xs.map((x) => [x, groundY(x)]);
  const litBand = xs.map((x, i) => [x, groundY(x) + 8 + Math.sin(i * 0.9) * 2.2]);
  const midBand = xs.map((x, i) => [x, groundY(x) + 17 + Math.cos(i * 0.7) * 2.8]);
  const rootEdge = rough(
    xs.map((x, i) => [x, groundY(x) + 25 + Math.sin(i * 1.4) * 3.5]),
    { amp: 2.8, seed: 61, levels: 1 },
  );
  const rnd = dice(73);
  const roots = times(34, (i) => {
    const rx = 28 + i * 40 + rnd(-10, 10);
    if ((rx > 68 && rx < 168) || (rx > 904 && rx < 1006)) return null;
    const ry = groundY(rx) + 21;
    const len = rnd(10, 22);
    return pen([[rx, ry], [rx + rnd(-4, 4), ry + len * 0.55], [rx + rnd(-6, 6), ry + len]], 1.1, {
      tint: PAL.barkMid,
    });
  }).filter(Boolean);

  return group(
    facet([...top, ...rootEdge.slice().reverse()], PAL.turfDeep, false),
    facet([...top, ...midBand.slice().reverse()], PAL.turfDark, false),
    facet([...top, ...litBand.slice().reverse()], PAL.turfMid, false),
    facet(ribbon(top, 4.4, 4.4), PAL.turfBright, false),
    facet(
      ribbon(
        smooth([[24, groundY(24) + 3], [130, groundY(130) + 3], [260, groundY(260) + 3], [360, groundY(360) + 3]], 14),
        4.6,
        3.8,
      ),
      PAL.stonePale,
      false,
    ),
    facet(
      ribbon(
        smooth([[836, groundY(836) + 3], [928, groundY(928) + 3], [1038, groundY(1038) + 4], [1166, groundY(1166) + 4]], 14),
        3.8,
        3.4,
      ),
      PAL.stonePale,
      false,
    ),
    ...roots,
  );
}

// Surface scenes left-to-right across the parkland crest (y ≈ 178..268).
function drawSurfaceParkScenes() {
  // 1. GROVE OF FLOWERING PLUMS + COLOSSAL LIVING WHITE STATUE & PRAETORIAN AMBUSH
  const gyPlum = groundY(144);
  const plumGrove = group(
    sculptedTree(58, groundY(58) + 2, { h: 42, spread: 24, leaf: PAL.plumShade, lit: PAL.plumPink, seed: 101 }),
    sculptedTree(92, groundY(92) + 2, { h: 36, spread: 20, leaf: PAL.plumShade, lit: PAL.plumPink, seed: 107 }),
    sculptedTree(206, groundY(206) + 2, { h: 40, spread: 22, leaf: PAL.plumShade, lit: PAL.plumPink, seed: 113 }),
    sculptedTree(232, groundY(232) + 2, { h: 32, spread: 18, leaf: PAL.plumShade, lit: PAL.plumPink, seed: 119 }),
    livingStatue(126, gyPlum + 2, 1.06),
    K.belongs(
      "ha-ns2/ambush",
      C.person("severian", { state: "journeyman", pose: "strike", x: 162, y: gyPlum + 2, scale: 0.37, flip: true, fine: false }),
      C.person("jonas", { pose: "walk", x: 188, y: gyPlum + 2, scale: 0.36, flip: true, fine: false }),
      praetorian(148, gyPlum + 2, { scale: 0.48, flip: false, spear: true }),
      praetorian(204, gyPlum + 2, { scale: 0.46, flip: true, spear: true }),
    ),
  );

  // 2. LIVING OAK GATE OF TREES (x = 252..356) — sculpted cathedral-vaulted braided ancient oak trunks!
  const gyGate = groundY(304);
  const gateOfTrees = group(
    // Spreading gnarled buttress roots anchoring the living gate into the green hillock
    facet([[256, gyGate + 5], [268, gyGate - 10], [278, gyGate + 4]], PAL.barkDark, false),
    facet([[352, gyGate + 5], [340, gyGate - 10], [330, gyGate + 4]], PAL.barkDark, false),
    // Outer & inner braided ancient oak pillars arching into a pointed Gothic living vault
    facet(
      ribbon(smooth([[264, gyGate + 4], [267, gyGate - 26], [278, gyGate - 54], [304, gyGate - 72]], 8), 11, 5.5),
      PAL.barkDark,
      false,
    ),
    facet(
      ribbon(smooth([[344, gyGate + 4], [341, gyGate - 26], [330, gyGate - 54], [304, gyGate - 72]], 8), 11, 5.5),
      PAL.barkDark,
      false,
    ),
    // Intertwined inner boughs forming a ribbed living oak arch!
    facet(
      ribbon(smooth([[274, gyGate + 2], [276, gyGate - 34], [292, gyGate - 58], [312, gyGate - 62]], 8), 5.2, 2.4),
      PAL.barkMid,
      false,
    ),
    facet(
      ribbon(smooth([[334, gyGate + 2], [332, gyGate - 34], [316, gyGate - 58], [296, gyGate - 62]], 8), 5.2, 2.4),
      PAL.barkMid,
      false,
    ),
    // Sculpted layered emerald oak canopy (five distinct organic rough clusters, never blobs!)
    facet(rough(ring(266, gyGate - 50, 22, 14, 10), { amp: 4.2, seed: 211, levels: 1 }), PAL.turfDeep, false),
    facet(rough(ring(342, gyGate - 50, 22, 14, 10), { amp: 4.2, seed: 217, levels: 1 }), PAL.turfDeep, false),
    facet(rough(ring(286, gyGate - 68, 28, 16, 11), { amp: 4.4, seed: 223, levels: 1 }), PAL.turfDark, false),
    facet(rough(ring(322, gyGate - 68, 28, 16, 11), { amp: 4.4, seed: 229, levels: 1 }), PAL.turfDark, false),
    facet(rough(ring(304, gyGate - 76, 34, 15, 12), { amp: 4.2, seed: 233, levels: 1 }), PAL.turfMid, false),
    facet(rough(ring(296, gyGate - 82, 22, 9, 10), { amp: 2.8, seed: 239, levels: 1 }), PAL.turfBright, false),
    strokes(
      [
        [[286, gyGate - 54], [286, gyGate - 43]],
        [[304, gyGate - 60], [304, gyGate - 48]],
        [[322, gyGate - 54], [322, gyGate - 44]],
      ],
      0.8,
      PAL.mirrorGlass,
    ),
  );

  // 3. THE GREEN ROOM (Performers' Tent Meadow) — striped canvas pavilions & Talos's heliotrope dome!
  const gyGreen = groundY(458);
  const stripedTent = (tx, ty, w, h, mainTint, stripeTint) =>
    group(
      facet([[tx - w * 0.5, ty], [tx - w * 0.42, ty - h * 0.42], [tx, ty - h], [tx + w * 0.42, ty - h * 0.42], [tx + w * 0.5, ty]], mainTint, false),
      facet([[tx - w * 0.18, ty], [tx - w * 0.12, ty - h * 0.46], [tx, ty - h], [tx + w * 0.12, ty - h * 0.46], [tx + w * 0.18, ty]], stripeTint, false),
      facet([[tx - w * 0.1, ty], [tx - w * 0.08, ty - h * 0.34], [tx + w * 0.08, ty - h * 0.34], [tx + w * 0.1, ty]], PAL.rockAbyss, false),
      pen([[tx, ty - h], [tx, ty - h - 7]], 0.9, { tint: PAL.lampGold, curved: false }),
      facet([[tx, ty - h - 7], [tx + 8, ty - h - 5], [tx, ty - h - 3]], stripeTint, false),
    );
  const greenRoom = group(
    stripedTent(396, groundY(396) + 2, 34, 30, PAL.tentCream, PAL.tentStripe),
    stripedTent(526, groundY(526) + 2, 32, 28, PAL.tentCream, PAL.chalcedonyMid),
    facet(arc(462, gyGreen + 2, 34, 32, 180, 360, 14).concat([[496, gyGreen + 2], [428, gyGreen + 2]]), PAL.heliotropeDk, false),
    facet(arc(458, gyGreen + 2, 24, 28, 180, 360, 12).concat([[482, gyGreen + 2], [434, gyGreen + 2]]), PAL.heliotrope, false),
    facet(opening(454, gyGreen - 16, 16, 18, "round"), PAL.rockAbyss, false),
    pen([[462, gyGreen - 30], [462, gyGreen - 39]], 1.0, { tint: PAL.lampGold, curved: false }),
    facet([[462, gyGreen - 39], [472, gyGreen - 36], [462, gyGreen - 33]], PAL.lampGold, false),
    facet(box(494, gyGreen - 8, 14, 6), PAL.barkMid, false),
    facet(ring(498, gyGreen - 1, 3.6, 3.6, 8), PAL.barkDark, true),
    K.belongs(
      "ha-ns2/play",
      C.person("dr-talos", { pose: "point", x: 422, y: gyGreen + 2, scale: 0.35, flip: false, fine: false }),
      C.person("jolenta", { state: "beauty", pose: "stand", x: 506, y: gyGreen + 2, scale: 0.35, flip: true, fine: false }),
    ),
  );

  // 4. FORGOTTEN ORCHARD & HERB GARDEN
  const gyOrch = groundY(614);
  const orchard = group(
    sculptedTree(580, groundY(580) + 2, { h: 38, spread: 21, leaf: PAL.stonePale, lit: PAL.blossomWhite, seed: 301 }),
    sculptedTree(644, groundY(644) + 2, { h: 34, spread: 19, leaf: PAL.stonePale, lit: PAL.blossomWhite, seed: 311 }),
    facet(box(602, gyOrch - 6, 22, 4), PAL.stonePale, false),
    facet(box(605, gyOrch - 2, 4, 4), PAL.stoneMid, false),
    facet(box(617, gyOrch - 2, 4, 4), PAL.stoneMid, false),
    facet(box(628, gyOrch - 5, 10, 5), PAL.stoneLt, false),
    C.person("dorcas", { pose: "stand", x: 610, y: gyOrch + 2, scale: 0.34, flip: false, fine: false }),
    C.person("severian", { state: "journeyman", pose: "stand", x: 626, y: gyOrch + 2, scale: 0.35, flip: true, fine: false }),
  );

  // 5. GARDEN RIVER & NENUPHAR PAVILION
  const gyRiv = groundY(746);
  const riverPoly = smooth(
    [
      [688, gyRiv - 4], [724, gyRiv - 2], [776, gyRiv - 3], [812, gyRiv - 5],
      [804, gyRiv + 8], [750, gyRiv + 12], [702, gyRiv + 9],
    ],
    10,
    true,
  );
  const gardenRiver = group(
    shape(riverPoly, "water", PAL.seaMid, "wave"),
    facet(ribbon(smooth([[706, gyRiv + 1], [748, gyRiv + 4], [794, gyRiv + 1]], 10), 2.2, 2.2), PAL.seaFoam, false),
    facet(box(780, gyRiv - 26, 28, 3), PAL.hallLit, false),
    facet([[776, gyRiv - 26], [794, gyRiv - 37], [812, gyRiv - 26]], PAL.amaranthLit, false),
    facet(box(783, gyRiv - 23, 2.6, 22), PAL.stonePale, false),
    facet(box(802, gyRiv - 23, 2.6, 22), PAL.stonePale, false),
    facet([[726, gyRiv + 1], [734, gyRiv - 6], [746, gyRiv - 4], [758, gyRiv - 6], [764, gyRiv + 1], [754, gyRiv + 5], [736, gyRiv + 5]], PAL.plumPink, false),
    facet([[734, gyRiv + 1], [746, gyRiv - 2], [756, gyRiv + 1], [746, gyRiv + 4]], PAL.blossomWhite, false),
  );

  // 6. LANDSCAPED GARDENS & VATIC FOUNTAIN
  const gyFnt = groundY(866);
  const landscapedGardens = group(
    facet(box(846, gyFnt - 3, 40, 5), PAL.verdigrisDk, false),
    facet(box(854, gyFnt - 9, 24, 6), PAL.stonePale, false),
    glow(ring(866, gyFnt - 22, 18, 16, 12), PAL.mirrorFlash),
    strokes(
      [
        [[866, gyFnt - 9], [866, gyFnt - 34]],
        [[866, gyFnt - 9], [858, gyFnt - 26], [852, gyFnt - 12]],
        [[866, gyFnt - 9], [874, gyFnt - 26], [880, gyFnt - 12]],
        [[866, gyFnt - 18], [861, gyFnt - 30]],
        [[866, gyFnt - 18], [871, gyFnt - 30]],
      ],
      1.1,
      PAL.mirrorFlash,
    ),
    K.belongs(
      "ha-ns2/flight",
      sculptedTree(906, groundY(906) + 2, { h: 27, spread: 16, leaf: PAL.turfDark, lit: PAL.turfMid, seed: 407 }),
      C.person("severian", { state: "journeyman", pose: "walk", x: 928, y: groundY(928) + 2, scale: 0.35, flip: false, fine: false }),
    ),
  );

  // 7. THIASUS NATURAL AMPHITHEATER — stage, black solar plates, Baldanders's riot!
  const gyAmp = groundY(1096);
  const amphitheater = group(
    sculptedTree(970, groundY(970) + 2, { h: 42, spread: 23, leaf: PAL.turfDark, lit: PAL.turfMid, seed: 503 }),
    sculptedTree(1208, groundY(1208) + 2, { h: 40, spread: 22, leaf: PAL.turfDark, lit: PAL.turfMid, seed: 509 }),
    facet(
      joined([
        box(962, groundY(970) - 34, 2.2, 5), box(972, groundY(970) - 38, 2.2, 5), box(980, groundY(970) - 32, 2.2, 5),
        box(1200, groundY(1208) - 32, 2.2, 5), box(1210, groundY(1208) - 36, 2.2, 5), box(1218, groundY(1208) - 30, 2.2, 5),
      ]),
      PAL.blossomWhite,
      false,
    ),
    facet(box(1042, gyAmp - 7, 108, 9), PAL.barkMid, false),
    facet(box(1040, gyAmp - 9, 112, 3), PAL.hallLit, false),
    facet(box(1048, gyAmp - 46, 5, 38), PAL.barkDark, false),
    facet(box(1139, gyAmp - 46, 5, 38), PAL.barkDark, false),
    facet([[1044, gyAmp - 46], [1096, gyAmp - 54], [1148, gyAmp - 46], [1144, gyAmp - 42], [1048, gyAmp - 42]], PAL.amaranthMid, false),
    facet(box(1053, gyAmp - 42, 86, 33), PAL.skyMid, false),
    facet([[1053, gyAmp - 9], [1074, gyAmp - 30], [1096, gyAmp - 18], [1118, gyAmp - 34], [1139, gyAmp - 9]], PAL.stoneMid, false),
    facet([[1022, gyAmp - 16], [1036, gyAmp - 20], [1038, gyAmp - 2], [1024, gyAmp + 1]], PAL.rockAbyss, false),
    pen([[1024, gyAmp - 16], [1035, gyAmp - 19]], 0.9, { tint: PAL.mirrorGlass, curved: false }),
    K.belongs(
      ["ha-ns2/play", "ha-ns2/riot"],
      glow(ring(1096, gyAmp - 24, 58, 28, 15), PAL.lampGold),
      C.person("severian", { state: "journeyman", pose: "strike", x: 1066, y: gyAmp - 9, scale: 0.33, flip: false, fine: false }),
      C.person("baldanders", { state: "robed", pose: "reach", x: 1094, y: gyAmp - 9, scale: 0.34, flip: false, fine: false }),
    ),
    K.belongs(
      "ha-ns2/riot",
      glow(ring(1110, gyAmp - 44, 15, 13, 11), PAL.sunCore),
      facet(P.flame(1110, gyAmp - 42, 7, 12), PAL.lampCore, true),
      C.person("barbatus", { pose: "stand", x: 1164, y: gyAmp + 1, scale: 0.36, flip: true, fine: false }),
      C.person("famulimus", { pose: "stand", x: 1184, y: gyAmp + 1, scale: 0.35, flip: true, fine: false }),
    ),
  );

  // 8. SEVERIAN'S BLUE CHALCEDONY OBELISK
  const gyOb = groundY(1296);
  const obelisk = group(
    facet(box(1272, gyOb - 4, 48, 6), PAL.stoneMid, false),
    facet(box(1278, gyOb - 9, 36, 5), PAL.stonePale, false),
    facet([[1285, gyOb - 9], [1289, gyOb - 68], [1296, gyOb - 78], [1303, gyOb - 68], [1307, gyOb - 9]], PAL.chalcedonyDk, false),
    facet([[1285, gyOb - 9], [1289, gyOb - 68], [1296, gyOb - 78], [1296, gyOb - 9]], PAL.chalcedonyMid, false),
    facet([[1289, gyOb - 68], [1296, gyOb - 78], [1294, gyOb - 9], [1288, gyOb - 9]], PAL.chalcedonyLit, false),
    facet(box(1292, gyOb - 24, 8, 15), PAL.rockAbyss, false),
    glow(ring(1296, gyOb - 18, 14, 14, 10), PAL.mirrorGlass),
    sculptedTree(1338, groundY(1338) + 2, { h: 38, spread: 20, leaf: PAL.turfDeep, lit: PAL.turfDark, seed: 607 }),
    facet(opening(1324, groundY(1328) - 14, 12, 16, "round"), PAL.rockAbyss, false),
    pen([[1324, groundY(1328) + 2], [1324, groundY(1328) - 10], [1330, groundY(1328) - 14], [1336, groundY(1328) - 10], [1336, groundY(1328) + 2]], 1.0, {
      tint: PAL.stoneLt,
    }),
  );

  return group(plumGrove, gateOfTrees, greenRoom, orchard, gardenRiver, landscapedGardens, amphitheater, obelisk);
}

module.exports = {
  drawTwilightSkyAndHorizon,
  drawDistantParklandHills,
  drawBoldGreenGroundLine,
  drawSurfaceParkScenes,
};
