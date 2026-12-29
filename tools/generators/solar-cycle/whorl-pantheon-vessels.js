// Middle Register painting for `solar-whorl-pantheon`
// (*Mainframe's Nine Gods & Sacred Windows* · standard: 3 · painted triptych).
//
// Paints:
//   - Warm illuminated Viron travertine parchment manteion colonnade (y = 432..706)
//     with varied architectural bays, fluted pilasters, stone capitals, dark shiprock
//     tunnel vault behind Auk, Lake Limna lakeside parapet behind Chenille & Oreb,
//     burning outdoor Sun Street altar & vipers beside Marble, and General Saba's
//     pale Trivigaunti airship floating clear beside her (never blocking the crimson ray!)
//   - All 10 mortal & chem vessels standing tall in full cast.js style
//   - All 11 planar zero-crossing projection rays + Outsider's outer-left golden ray
//     gliding strictly inside the frame (x = 34) and clear of all titles!
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const cast = require("./cast");
const { PALETTE, F, f, l, dot, singleHead } = require("./cast-head");
const { WINDOW_BOX, OUTSIDER_AT, dashedPen, beadedPath } = require("./whorl-pantheon-window");

const { group, smooth, times } = K;
const { pen, facet, soft, glow, strokes, circle, limb, blade } = P;
const { INK, GOLD, GOLD_LIGHT, GOLD_DARK, SUN_PALE, CRIMSON, STEEL, LEATHER, MAINFRAME } = PALETTE;

const FLOOR_Y = 648;

// Planar left-to-right alignment of Viron's 10 mortal & chem vessels (generous air, ZERO ray crossings!)
const VESSEL_AT = {
  silk:     [116, FLOOR_Y],
  pig:      [226, FLOOR_Y],
  jerboa:   [330, FLOOR_Y],
  auk:      [444, FLOOR_Y],
  hyacinth: [538, FLOOR_Y],
  mint:     [646, FLOOR_Y],
  chenille: [760, FLOOR_Y],
  oreb:     [884, 622],
  marble:   [1032, FLOOR_Y],
  saba:     [1218, FLOOR_Y],
};

// ── 1. Varied Vironese Manteion Colonnade (zero stamped repeats!) ───────────
function roundBay(cx, topY, floorY, hw, archH) {
  const pts = [[cx - hw, floorY], [cx - hw, topY + archH]];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (Math.PI * i) / 10;
    pts.push([cx + Math.cos(a) * hw, topY + archH + Math.sin(a) * archH]);
  }
  pts.push([cx + hw, floorY]);
  return pts;
}

function pointedBay(cx, topY, floorY, hw, archH) {
  return [
    [cx - hw, floorY], [cx - hw, topY + archH],
    [cx - hw * 0.62, topY + archH * 0.36], [cx, topY],
    [cx + hw * 0.62, topY + archH * 0.36],
    [cx + hw, topY + archH], [cx + hw, floorY],
  ];
}

function drawVironGalleryBackdrop() {
  const topY = 432, botY = 706;

  // Individualized architectural bays matching each character's real Viron setting
  const bays = [
    // Sun Street ball court portico (tall shallow round arch)
    { poly: roundBay(116, 526, FLOOR_Y, 45, 22), tint: "#e5d5b2", rim: "#baa37a" },
    // Darkday Endroad masonry niche (wider flat-shouldered vault)
    { poly: [[178, FLOOR_Y], [178, 534], [192, 518], [260, 518], [274, 534], [274, FLOOR_Y]], tint: "#dad0b6", rim: "#a8987c" },
    // Brick Street manteion pointed chapel niche for old Patera Jerboa
    { poly: pointedBay(330, 514, FLOOR_Y, 42, 32), tint: "#e6d8b8", rim: "#b8a178" },
    // Deep subterranean shiprock tunnel vault beneath Alambrera for Auk & Tartaros!
    { poly: roundBay(444, 506, FLOOR_Y, 50, 34), tint: "#29313a", rim: "#161b22", dark: true },
    // Blood's villa slender gilded parlor arch for Hyacinth
    { poly: roundBay(538, 520, FLOOR_Y, 39, 26), tint: "#e9d7c2", rim: "#bfa48a" },
    // Sun Street pointed chapterhouse arch for General Mint
    { poly: pointedBay(646, 512, FLOOR_Y, 45, 34), tint: "#e4d3b0", rim: "#b59d74" },
    // Open Lake Limna stone waterfront colonnade spanning Chenille & Oreb!
    { poly: [[706, FLOOR_Y], [706, 530], [724, 514], [918, 514], [936, 530], [936, FLOOR_Y]], tint: "#cdd8d6", rim: "#8ca4a6" },
    // Broad open Sun Street courtyard bay for chem Marble & outdoor burning altar
    { poly: roundBay(1042, 508, FLOOR_Y, 72, 30), tint: "#dfd0b0", rim: "#b29c74" },
    // Wide Trivigaunte open sky-pavilion arch for General Saba & her pale dirigible
    { poly: [[1156, FLOOR_Y], [1156, 528], [1182, 506], [1316, 506], [1342, 528], [1342, FLOOR_Y]], tint: "#d6d1c2", rim: "#9d947e" },
  ];

  // Subtle carved stone pilasters standing between major zones
  const pilasterXs = [171, 282, 384, 497, 590, 699, 956, 1138];
  const pilasters = strokes(pilasterXs.map((px) => [[px, 516], [px, FLOOR_Y]]), 1.3, "#c4b08c");

  // Contextual Wolfean props inside the bays
  const props = group(
    // Subtle shiprock stone arch voussoirs & tunnel lamp-glow around Auk
    glow(circle(444, 594, 38, 15), "#7ab4d8"),
    strokes([[[398, 546], [490, 546]], [[398, 594], [490, 594]]], 0.7, "#3e4a56"),
    // Hyacinth's gilt dressing-room mirror oval behind Hyacinth
    F(P.ellipse(538, 588, 21, 34, 17), GOLD_DARK),
    f(P.ellipse(538, 588, 16, 29, 15), "#d6e6eb"),
    glow(P.ellipse(538, 584, 12, 20, 11), "#ffe0b2"),
    // Lake Limna open water band & stone quay pier beneath Chenille & Oreb
    facet([[708, 636], [934, 636], [934, 656], [708, 656]], "#346474", false),
    strokes([[[720, 643], [790, 643]], [[820, 649], [916, 649]]], 1.0, "#68a4b2"),
    soft([[864, 622], [904, 622], [908, 648], [860, 648]], "#7c8486"),
    facet([[862, 622], [906, 622], [906, 628], [862, 628]], "#a8b0b2", false),
    // Sun Street outdoor burning stone altar & two writhing pale vipers beside Marble (Calde Ch. 3)
    soft([[1064, 616], [1096, 616], [1098, 648], [1062, 648]], "#9a8a74"),
    facet([[1060, 611], [1100, 611], [1098, 617], [1062, 617]], "#b8a68c", false),
    glow(circle(1080, 600, 18, 11), SUN_PALE),
    F([[1068, 611], [1072, 593], [1080, 582], [1088, 595], [1092, 611]], "#d95b2b"),
    f([[1074, 611], [1080, 592], [1086, 611]], SUN_PALE),
    F(limb([[996, 647], [1006, 642], [1014, 647], [1022, 641]], [3.0, 2.8, 2.4, 1.4]), "#d6dec8"),
    F(limb([[1050, 647], [1060, 642], [1068, 647]], [2.8, 2.4, 1.4]), "#c8d2bc"),
    // Pale mummy-colored Trivigaunti dirigible floating cleanly to the RIGHT-UPPER side of massive General Saba
    F(P.ellipse(1296, 542, 40, 12.5, 19), "#dad1ba"),
    f(P.ellipse(1296, 539, 32, 5.2, 15), "#f2ebd8"),
    F([[1256, 536], [1248, 529], [1262, 536]], CRIMSON),
    F([[1256, 548], [1248, 555], [1262, 548]], CRIMSON),
    F([[1286, 554], [1306, 554], [1303, 561], [1289, 561]], "#5a4638"),
    strokes([[[1286, 549], [1289, 554]], [[1306, 549], [1303, 554]]], 0.9, "#5a4638"),
  );

  return group(
    facet([[0, topY], [1400, topY], [1400, botY], [0, botY]], "#efe2c4", false),
    facet([[0, topY], [1400, topY], [1400, topY + 32], [0, topY + 32]], "#e5d5b2", false),
    facet([[0, FLOOR_Y], [1400, FLOOR_Y], [1400, botY], [0, botY]], "#dfd0ab", false),
    bays.map((b) => group(
      facet(b.poly, b.tint, false),
      strokes(b.poly.slice(1, -1).map((p, i, arr) => (i < arr.length - 1 ? [p, arr[i + 1]] : null)).filter(Boolean), 1.15, b.rim),
    )),
    pilasters,
    props,
    pen([[0, topY + 1], [1400, topY + 1]], 2.2, { tint: "#8c724c", press: [1, 1], curved: false }),
    // Floor molding begins cleanly at Silk's portico plinth (x = 66) so the Outsider-to-Quadrifons margin ray at x = 50 never cuts across the floor line!
    pen([[66, FLOOR_Y + 1], [1386, FLOOR_Y + 1]], 1.8, { tint: "#8c724c", press: [1, 1], curved: false }),
    pen([[0, botY - 1], [1400, botY - 1]], 2.4, { tint: "#3b4c58", press: [1, 1], curved: false }),
  );
}

// ── 2. Custom Cast-Style Figures for Patera Jerboa & General Saba ───────────
function drawPateraJerboa(x, y, scale = 0.78) {
  const k = {
    s: 0.96, skin: PALETTE.SKIN_PALE, hair: "#e8e4da", hairLight: "#ffffff",
    style: "balding", beard: "#e8e4da", beardLong: 1.35, face: "gaunt", old: true, eye: "#566a78", mouth: "calm",
  };
  const part = group(
    F([[-9, -32], [-1, -32], [-2, -4], [-10, -4]], "#38353c"),
    F([[1, -32], [9, -32], [10, -4], [2, -4]], "#38353c"),
    F([[-11, -5], [-1, -5], [0, 0], [-12, 0]], "#1e1a18"),
    F([[1, -5], [12, -5], [13, 0], [1, 0]], "#1e1a18"),
    F([[-14, -74], [14, -74], [17, -26], [-17, -26]], "#2d6ea8"),
    f([[-14, -74], [-4, -74], [-6, -26], [-17, -26]], "#1e4d7a"),
    pen([[-16, -48], [16, -48]], 2.6, { tint: LEATHER, press: [1, 1], curved: false }),
    glow(circle(2, -60, 11, 10), SUN_PALE),
    strokes([[[2, -65], [2, -55]], [[-3, -60], [7, -60]]], 1.8, GOLD_LIGHT),
    F(limb([[-12, -70], [-18, -54], [-13, -44]], [5.5, 4.6, 3.8]), "#1e4d7a"),
    F(limb([[12, -70], [18, -56], [23, -49]], [5.5, 4.6, 3.8]), "#2d6ea8"),
    dot(23, -49, 3.2, PALETTE.SKIN_PALE[0]),
    K.place(F(blade([0, 4], [0, -14], 2.8, 0.14), STEEL), 25, -52, { turn: 28 }),
    K.place(singleHead(k, true), 1, -76, { scale: 1.0 }),
  );
  return cast.crisp(K.place(part, x, y, { scale: scale * k.s }), 8);
}

// Massive, broad-shouldered, heavy-set matriarchal Trivigaunti woman commander (Calde Ch. 10, Exodus Ch. 2)
function drawGeneralSaba(x, y, scale = 0.85) {
  const k = {
    s: 1.12, woman: true, skin: PALETTE.SKIN_TAN, hair: "#3a2920", hairLight: "#644b3c",
    style: "bun", face: "heavy", brow: "hard", mouth: "grim", lips: "#964644",
    hat: "diadem", hatTint: GOLD,
  };
  const part = group(
    // Heavy riding boots grounded in a wide commanding stance
    F([[-15, -18], [-3, -18], [-2, 0], [-16, 0]], "#2c221c"),
    F([[3, -18], [15, -18], [17, 0], [2, 0]], "#2c221c"),
    // Broad flared martial greatcoat skirt & wide hips over boots
    F([[-20, -44], [20, -44], [26, -14], [-26, -14]], "#86765a"),
    f([[-20, -44], [-4, -44], [-8, -14], [-26, -14]], "#675942"),
    pen([[0, -44], [0, -14]], 1.2, { tint: "#4a3e2e", press: [1, 1], curved: false }),
    // Deep, broad, full-bosomed Trivigaunti officer tunic with heavy gold epaulets & collar lapel
    F([[-23, -76], [23, -76], [24, -56], [20, -43], [-20, -43], [-24, -56]], "#a49374"),
    f([[-23, -76], [-5, -76], [-6, -43], [-20, -43], [-24, -56]], "#7e6f54"),
    F([[-7, -76], [7, -76], [0, -68]], "#524432"),
    // Subtle bust contour & broad crimson command baldric sash
    pen([[-16, -57], [-5, -54], [6, -54], [17, -57]], 1.1, { tint: "#62533c", press: [0.6, 0.6] }),
    F([[-18, -75], [-9, -75], [18, -44], [9, -44]], CRIMSON),
    F([[-25, -77], [-14, -77], [-15, -71], [-24, -71]], GOLD),
    F([[14, -77], [25, -77], [24, -71], [15, -71]], GOLD),
    // Cinched wide leather command belt & brass buckle
    pen([[-21, -45], [21, -45]], 3.8, { tint: LEATHER, press: [1, 1], curved: false }),
    F([[-3.5, -48], [3.5, -48], [3.5, -42], [-3.5, -42]], GOLD),
    // Strong thick arms: left hand planted on hip, right raising officer's steel pointer
    F(limb([[-21, -72], [-29, -56], [-21, -45]], [7.6, 6.2, 4.8]), "#7e6f54"),
    F(limb([[21, -72], [28, -56], [31, -48]], [7.6, 6.2, 4.8]), "#a49374"),
    dot(31, -48, 3.8, PALETTE.SKIN_TAN[0]),
    pen([[31, -47], [40, -76]], 2.2, { tint: STEEL, press: [1, 0.4], curved: false }),
    // Prominent coiled dark hair bun & gold-bound matronly commander head (unmistakably a woman!)
    F(P.ellipse(-12, -89, 6.4, 5.6, 10), "#3a2920"),
    K.place(singleHead(k, true), -1, -78, { scale: 1.04 }),
  );
  return cast.crisp(K.place(part, x, y, { scale: scale * k.s }), 8);
}

// ── 3. Projection Rays from Mainframe & Outsider -> Mortal Vessels ──────────
function projectionRay(a, b, { tint, coreTint, dashed = false, width = 3.0 } = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len, ux = dx / len, uy = dy / len;
  const cone = [
    [a[0] - nx * 4, a[1] - ny * 4],
    [a[0] + nx * 4, a[1] + ny * 4],
    [b[0] + nx * 13, b[1] + ny * 13],
    [b[0] - nx * 13, b[1] - ny * 13],
  ];
  const tip = [
    [b[0] - ux * 11 + nx * 5.2, b[1] - uy * 11 + ny * 5.2],
    [b[0], b[1]],
    [b[0] - ux * 11 - nx * 5.2, b[1] - uy * 11 - ny * 5.2],
  ];
  if (dashed) {
    return group(
      glow(cone, tint),
      dashedPen([a, [b[0] - ux * 7, b[1] - uy * 7]], width, tint, 9, 7),
      facet(tip, tint, false),
    );
  }
  return group(
    glow(cone, tint),
    pen([a, [b[0] - ux * 7, b[1] - uy * 7]], width + 1.0, { tint, press: [0.9, 1], curved: false }),
    coreTint && pen([a, [b[0] - ux * 8, b[1] - uy * 8]], 1.2, { tint: coreTint, press: [0.9, 1], curved: false }),
    facet(tip, tint, false),
  );
}

function drawProjectionRays(own) {
  const wy = WINDOW_BOX.y1 + 2;

  // 1. THE OUTSIDER -> PATERA SILK: Sweeps completely OUTSIDE Typhon and Mainframe at generous x = 50 margin (36u inside left edge!)
  const outsiderArc = smooth([
    [OUTSIDER_AT[0] - 52, OUTSIDER_AT[1] + 2],
    [468, 114],
    [286, 126],
    [120, 130],
    [66, 148],
    [50, 196],
    [50, 360],
    [50, 514],
    [96, 558],
  ], 12);
  const outsiderToSilk = own("outsider-silk", group(
    pen(outsiderArc, 6.0, { tint: "#f0c858", press: [0.7, 1], curved: false }),
    pen(outsiderArc, 2.2, { tint: SUN_PALE, press: [0.7, 1], curved: false }),
    facet([[88, 550], [103, 560], [86, 563]], GOLD, false),
  ));

  // 2. SILK -> BLIND PIG (DASHED / DISPUTED: "Silk's voice?")
  const silkToPig = own("silk-pig", group(
    dashedPen(smooth([[146, 588], [173, 578], [198, 588]], 6), 2.8, "#c85b3a", 7, 5),
    facet([[191, 581], [202, 589], [190, 593]], "#c85b3a", false),
  ));

  // 3. GREAT PAS -> PATERA JERBOA (SOLID golden ray)
  const pasToJerboa = own("pas-jerboa", projectionRay([288, wy], [330, 552], { tint: GOLD, coreTint: SUN_PALE, width: 3.1 }));

  // 4. BLIND TARTAROS -> AUK (SOLID luminous ice-blue ray)
  const tartarosToAuk = own("tartaros-auk", projectionRay([444, wy], [444, 548], { tint: "#5a98c4", coreTint: "#d6eefc", width: 3.1 }));

  // 5. KYPRIS -> HYACINTH (DASHED rose-gold ray: DISPUTED!)
  const kyprisToHyacinth = own("kypris-hyacinth", projectionRay([590, wy], [540, 552], { tint: "#c85c6a", dashed: true, width: 2.8 }));

  // 6. KYPRIS -> MAYTERA MINT (SOLID warm golden-crimson ray: militant fragment)
  const kyprisToMint = own("kypris-mint", projectionRay([616, wy], [644, 554], { tint: "#d8923a", coreTint: SUN_PALE, width: 3.1 }));

  // 7. KYPRIS -> CHENILLE (SOLID warm golden-rose ray: rides gently)
  const kyprisToChenille = own("kypris-chenille", projectionRay([642, wy], [744, 552], { tint: "#d9825c", coreTint: SUN_PALE, width: 3.0 }));

  // 8. SCYLLA -> CHENILLE (SOLID fierce sea-teal ray: rides harshly)
  const scyllaToChenille = own("scylla-chenille", projectionRay([804, wy], [770, 552], { tint: "#2f8c96", coreTint: "#c8f2f0", width: 3.0 }));

  // 9. SCYLLA -> OREB (SOLID glowing sea-teal ray: fugitive inside Oreb)
  const scyllaToOreb = own("scylla-oreb", projectionRay([846, wy], [880, 578], { tint: "#2c868e", coreTint: "#c4f0ec", width: 3.1 }));

  // 10. ECHIDNA -> CHEM MAYTERA MARBLE (SOLID ophidian jade-emerald ray: rides chem Marble!)
  const echidnaToMarble = own("echidna-marble", projectionRay([1024, wy], [1032, 552], { tint: "#2d8a64", coreTint: "#cef2dc", width: 3.3 }));

  // 11. SPHIGX -> GENERAL SABA (NON-POSSESSION beaded civic patronage cord + open V-chevron, ZERO glow cone — matches Key Row 3!)
  const sphigxToSaba = own("sphigx-saba", beadedPath(
    [[1218, wy + 4], [1218, 536]],
    "#b03d3c", "#f6d4cc", { step: 8.5, r: 2.1, chevron: true },
  ));

  return group(
    outsiderToSilk, silkToPig, pasToJerboa,
    tartarosToAuk, kyprisToHyacinth, kyprisToMint, kyprisToChenille,
    scyllaToChenille, scyllaToOreb, echidnaToMarble, sphigxToSaba,
  );
}

// ── 4. All 10 Mortal & Chem Vessels ─────────────────────────────────────────
function drawVessels(own) {
  return group(
    own("silk",     cast.person("patera-silk",    { state: "augur",   x: VESSEL_AT.silk[0],     y: VESSEL_AT.silk[1],     scale: 0.78, pose: "stand" })),
    own("pig",      cast.person("pig",            { state: "blind",   x: VESSEL_AT.pig[0],      y: VESSEL_AT.pig[1],      scale: 0.66, flip: true })),
    own("jerboa",   drawPateraJerboa(VESSEL_AT.jerboa[0], VESSEL_AT.jerboa[1], 0.78)),
    own("auk",      cast.person("auk",            {                   x: VESSEL_AT.auk[0],      y: VESSEL_AT.auk[1],      scale: 0.74 })),
    own("hyacinth", cast.person("hyacinth",       {                   x: VESSEL_AT.hyacinth[0], y: VESSEL_AT.hyacinth[1], scale: 0.80 })),
    own("mint",     cast.person("maytera-mint",   { state: "general", x: VESSEL_AT.mint[0],     y: VESSEL_AT.mint[1],     scale: 0.84, flip: true })),
    own("chenille", cast.person("chenille",       {                   x: VESSEL_AT.chenille[0], y: VESSEL_AT.chenille[1], scale: 0.77 })),
    own("oreb",     cast.oreb(                    { pose: "perched",  x: VESSEL_AT.oreb[0],     y: VESSEL_AT.oreb[1],     scale: 1.44 })),
    own("marble",   cast.person("maytera-marble", {                   x: VESSEL_AT.marble[0],   y: VESSEL_AT.marble[1],   scale: 0.82 })),
    own("saba",     drawGeneralSaba(VESSEL_AT.saba[0], VESSEL_AT.saba[1], 0.85)),
  );
}

function drawMiddleRegister(own) {
  return group(
    drawVironGalleryBackdrop(),
    drawProjectionRays(own),
    drawVessels(own),
  );
}

module.exports = {
  FLOOR_Y,
  VESSEL_AT,
  drawMiddleRegister,
};
