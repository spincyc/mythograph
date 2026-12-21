// Cold-room generator for Sheet 2: wizard-knight-worlds (elevation cutaway).
// Draws a full seven-world vertical cross-section of Gene Wolfe's The Wizard Knight
// with procedural architecture, portals, figures, creatures, passages, and two volume books.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const B = require("../../kit/buildings");
const { tidy, faults } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.worlds;
const SHEET_NAME = "The Seven Worlds & Vertical Thresholds";

// Vertical world boundaries (1400 x 960 grid, horizon at Mythgarthr surface y = 448).
const Y = {
  elyTop: 40,
  kleTop: 108,
  skaTop: 184,
  mytTop: 312,
  horizon: 448,
  aelTop: 498,
  musTop: 672,
  nifTop: 798,
  bottom: 930,
};

// Reusable helper: stylized winged dragon silhouette (faces right unless flipped).
function dragon(x, y, { scale = 1, flip = false, tint = "#5d443c", wingTint, flame = false } = {}) {
  const wt = wingTint || K.shade(tint, 0.78);
  const parts = [
    K.shape(
      [[-4, -14], [-22, -38], [-6, -34], [6, -42], [14, -22], [4, -12]],
      "roof",
      K.shade(wt, 0.85),
    ),
    K.shape(
      [
        [-54, -4], [-40, -10], [-26, -6], [-14, -14], [4, -16], [16, -24],
        [24, -30], [31, -28], [38, -24], [34, -20], [26, -18], [20, -10],
        [10, -2], [-6, 0], [-20, -2], [-34, 2], [-48, 0],
      ],
      "metal",
      tint,
    ),
    K.shape(
      [[-8, -14], [-30, -34], [-18, -24], [-10, -36], [2, -26], [10, -34], [12, -14]],
      "roof",
      wt,
    ),
    K.shape([[8, -4], [13, 6], [17, 6], [12, -4]], "metal", K.shade(tint, 0.82)),
    K.shape([[-10, -3], [-14, 6], [-9, 6], [-6, -3]], "metal", K.shade(tint, 0.82)),
    K.shape([[24, -30], [18, -37], [28, -32]], "interior", "#d8c89c"),
  ];
  if (flame) {
    parts.push(
      K.shape([[37, -23], [52, -27], [46, -22], [56, -18], [44, -16], [36, -20]], "glass", "#e58935"),
      K.shape([[38, -22], [47, -23], [44, -19], [37, -20]], "glass", "#f5d470"),
    );
  }
  return K.place(K.group(parts), x, y, { scale, flip });
}

// Reusable helper: four-winged celestial knight (Sir Michael).
function wingedKnight(x, y, { scale = 1, tint = "#f3eee2", armor = "#c8cfd1" } = {}) {
  const wings = [
    K.shape([[-2, -12], [-18, -26], [-28, -20], [-20, -10], [-4, -8]], "interior", tint),
    K.shape([[2, -12], [18, -26], [28, -20], [20, -10], [4, -8]], "interior", tint),
    K.shape([[-2, -9], [-16, -6], [-14, 2], [-3, -2]], "interior", K.shade(tint, 0.94)),
    K.shape([[2, -9], [16, -6], [14, 2], [3, -2]], "interior", K.shade(tint, 0.94)),
    F.person(0, 0, { pose: "stand", dress: "robe", tint: armor, plain: true }),
  ];
  return K.place(K.group(wings), x, y, { scale });
}

// Reusable helper: sleek spectral longship with high prow, shields, and embroidered sail.
function longship(x, y, { scale = 1, flip = false, hullTint = "#6c5238", sailTint = "#eadbc0", stripe = "#9e4b3d" } = {}) {
  const parts = [
    K.line([[0, -5], [0, -28]], 1.1),
    K.line([[-13, -23], [13, -23]], 0.9),
    K.shape([[-12, -23], [12, -23], [14, -10], [-10, -10]], "interior", sailTint),
    K.shape([[-4, -23], [4, -23], [5, -10], [-3, -10]], "interior", stripe),
    K.shape(
      [[-28, -11], [-22, -5], [22, -5], [29, -12], [25, -2], [16, 2], [-16, 2], [-25, -3]],
      "roof",
      hullTint,
    ),
    [-12, -6, 0, 6, 12].map((sx) => K.shape(K.ring(sx, -5, 2.3, 2.3, 8), "metal", "#d4b263")),
    K.line(K.comb([-14, -2], [14, -2], 6, [-3, 6]), 0.5, "wall", 1.5),
  ];
  return K.place(K.group(parts), x, y, { scale, flip });
}

// Reusable helper: White Griffin carrying Able and Toug aloft.
function whiteGriffin(x, y, { scale = 1, flip = false } = {}) {
  const parts = [
    K.shape([[-4, -10], [-20, -28], [-6, -24], [6, -30], [10, -12]], "interior", "#f3efe6"),
    K.shape([[-18, -4], [-10, -10], [8, -12], [18, -16], [24, -12], [16, -7], [8, -2], [-10, 0], [-22, 4]], "interior", "#faf6ee"),
    K.shape([[21, -14], [27, -12], [22, -10]], "metal", "#d7a944"),
    K.shape([[-8, -10], [-24, -22], [-12, -18], [-2, -24], [8, -10]], "interior", "#e7e0d2"),
    F.person(4, -12, { pose: "ride", plain: true, scale: 0.72 }),
    F.person(-4, -11, { pose: "ride", plain: true, scale: 0.65 }),
  ];
  return K.place(K.group(parts), x, y, { scale, flip });
}

// ── WORLD 1 · ELYSION (y = 40..108) ─────────────────────────────────────────
function drawElysion() {
  const cx = 615;
  const cy = 62;
  const parts = [];
  // Luminous concentric sky vault domes (interior kind — cleanly left of cartouche at x = 1039)
  parts.push(
    K.shape(K.arc(cx, 108, 412, 66, 180, 360, 22).concat([[cx + 412, 108], [cx - 412, 108]]), "interior", "#f6ebd0"),
    K.shape(K.arc(cx, 108, 290, 58, 180, 360, 18).concat([[cx + 290, 108], [cx - 290, 108]]), "interior", "#faf2dc"),
    K.shape(K.arc(cx, 108, 168, 48, 180, 360, 16).concat([[cx + 168, 108], [cx - 168, 108]]), "interior", "#fff9e8"),
  );
  // Fanning sunburst cathedral rays radiating gently downward across World 1 (y = 62..106)
  for (let i = 0; i < 13; i++) {
    const deg = 12 + i * 13; // downward arc: 12° (right-down) to 168° (left-down)
    const r0 = 20;
    const r1 = i % 2 === 0 ? 185 : 132;
    const a1 = K.rad(deg - 2.1);
    const a2 = K.rad(deg + 2.1);
    const p1 = [cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0 * 0.34];
    const p2 = [cx + Math.cos(a1) * r1, Math.min(106, cy + Math.sin(a1) * r1 * 0.34)];
    const p3 = [cx + Math.cos(a2) * r1, Math.min(106, cy + Math.sin(a2) * r1 * 0.34)];
    const p4 = [cx + Math.cos(a2) * r0, cy + Math.sin(a2) * r0 * 0.34];
    parts.push(K.shape([p1, p2, p3, p4], "interior", i % 2 === 0 ? "#f4df9f" : "#f7e7b8"));
  }
  parts.push(
    K.sun(cx, cy, 13, "#efd07d"),
    K.cloud(156, 104, 132, 10, "#f8f2e2"),
    K.cloud(356, 106, 118, 9, "#f8f2e2"),
    K.cloud(768, 106, 120, 9, "#f8f2e2"),
    K.cloud(908, 103, 96, 8, "#f7f0de"),
    K.line([[156, 108], [1008, 108]], 0.55, "guide"),
  );
  return K.group(parts);
}

// ── WORLD 2 · KLEOS (y = 108..184) ──────────────────────────────────────────
function drawKleos() {
  const parts = [];
  // Parka's Fate-Loom Cloud Terrace (left-center, x = 248..452)
  parts.push(
    K.cloud(236, 180, 214, 15, "#f3ebd7"),
    K.shape(K.box(274, 168, 138, 10), "masonry", "#e8ddc4"),
    K.arcade(284, 136, 118, 32, 4, { tint: "#e6dbc1", open: "#f7f0dc", style: "round" }),
    K.roof(280, 136, 126, 13, { style: "hip", tint: "#b99c72", over: 4, courses: false }),
    K.column(282, 136, 5, 32, "#efe5cc"),
    K.column(404, 136, 5, 32, "#efe5cc"),
    // Parka spinning living fate-threads + candle-flame aura + white seabirds
    F.person(344, 168, { pose: "sit", dress: "robe", tint: "#8c6b50", plain: true, scale: 1.02 }),
    K.shape([[352, 156], [358, 146], [362, 157]], "interior", "#f3cf74"),
    F.bird(272, 128, { tint: "#f8f4e8", scale: 0.76 }),
    F.bird(414, 126, { tint: "#f8f4e8", scale: 0.72, flip: true }),
    F.flock(344, 124, { n: 5, w: 66, h: 12, seed: 31 }),
    // Vertical fate-threads trailing downward toward Parka's Cave
    K.line([[338, 168], [302, 236], [236, 344], [198, 444]], 0.75, "thread"),
    K.line([[348, 168], [318, 232], [250, 348], [206, 446]], 0.65, "thread", 1.5),
  );

  // Kleos Threshold — Michael's Terraced Marble Pavilion (center, x = 588..888 — clear of cartouche)
  parts.push(
    K.cloud(572, 180, 322, 16, "#f4ecda"),
    K.shape(K.box(600, 166, 256, 10), "masonry", "#ece2cb"),
    K.shape(K.box(618, 160, 220, 6), "masonry", "#e3d6b8"),
    K.arcade(628, 128, 200, 32, 6, { tint: "#e8dec6", open: "#f9f3e2", style: "round" }),
    K.roof(656, 128, 144, 21, { style: "dome", tint: "#d6b877", over: 6, courses: false }),
    K.column(624, 128, 5.5, 32, "#f3ebd4"),
    K.column(832, 128, 5.5, 32, "#f3ebd4"),
    K.line([[608, 166], [608, 130]], 0.9),
    K.shape([[608, 130], [624, 134], [608, 140]], "interior", "#d7a948"),
    K.line([[848, 166], [848, 130]], 0.9),
    K.shape([[848, 130], [864, 134], [848, 140]], "interior", "#d7a948"),
    wingedKnight(728, 160, { scale: 1.05 }),
    K.line([[728, 166], [748, 304], [748, 438]], 0.7, "guide"),
    K.cloud(148, 174, 82, 10, "#ebe3d0"),
    K.cloud(462, 172, 98, 10, "#f0e7d4"),
    K.cloud(908, 174, 86, 10, "#efe6d2"),
  );
  return K.group(parts);
}

// ── WORLD 3 · SKAI (y = 184..312) ───────────────────────────────────────────
function drawSkai() {
  const parts = [];

  // 1. Old Night Void (organic swirling dark storm clouds & jagged ice crags, x = 132..256)
  parts.push(
    K.cloud(130, 232, 118, 18, "#939fa9"),
    K.cloud(144, 260, 110, 15, "#a3aeb8"),
    K.shape(
      [[140, 294], [156, 250], [174, 272], [194, 224], [216, 264], [234, 240], [250, 294]],
      "foundation",
      "#7a8691",
      "diagonal",
    ),
    // Five-fingered Winter Giant's glove ridge tucked in the cold peaks
    K.shape(
      [[164, 294], [164, 268], [169, 258], [174, 268], [178, 254], [183, 268], [188, 260], [192, 294]],
      "foundation",
      "#59636e",
    ),
    K.cloud(134, 302, 124, 13, "#b7c1c9"),
    K.line([[140, 206], [234, 200]], 0.6, "guide"),
    K.line([[146, 222], [240, 216]], 0.5, "guide", 1.5),
  );

  // 2. Folkvangr — The Lady's Wildflower Hall (x = 278..460)
  parts.push(
    K.cloud(266, 298, 204, 18, "#eee6d4"),
    K.shape([[282, 282], [320, 274], [412, 274], [452, 282], [442, 292], [292, 292]], "interior", "#b7c58f"),
    B.tower(314, 278, { w: 20, h: 52, top: "cone", tint: "#e3d6b8", roofTint: "#6c7f6d", gate: false, windows: 1 }),
    B.tower(418, 278, { w: 20, h: 52, top: "cone", tint: "#e3d6b8", roofTint: "#6c7f6d", gate: false, windows: 1 }),
    K.arcade(326, 244, 80, 34, 4, { tint: "#e7dcc0", open: "#f6eed9", style: "round" }),
    K.roof(324, 244, 84, 26, { style: "dome", tint: "#7a937a", over: 4, courses: false }),
    [292, 300, 430, 438].map((bx) => K.shape(K.arc(bx, 280, 3.6, 5.2, 180, 360, 6).concat([[bx + 3.6, 280], [bx - 3.6, 280]]), "metal", "#d9a93c")),
    F.person(366, 278, { pose: "stand", dress: "gown", tint: "#6f8e6e", hat: "crown", plain: true, scale: 1.0 }),
    [384, 392, 400, 408].map((cx) => K.shape([[cx - 2.5, 279], [cx - 2, 275], [cx, 274], [cx + 2.5, 275], [cx + 3, 279]], "metal", "#3d342c")),
  );

  // 3. Valfather's Six-Sided Floating Castle (centerpiece of Skai, x = 496..732)
  const vx = 615;
  const vy = 258;
  parts.push(
    K.cloud(486, 302, 260, 18, "#ece3cf"),
    K.cloud(512, 290, 206, 13, "#f5eee0"),
    K.shape([[vx - 44, vy + 8], [vx - 26, vy + 8], [vx - 35, vy + 42]], "roof", "#6f625c"),
    K.shape([[vx + 26, vy + 8], [vx + 44, vy + 8], [vx + 35, vy + 42]], "roof", "#6f625c"),
    K.shape([[vx - 16, vy + 10], [vx + 16, vy + 10], [vx, vy + 48]], "masonry", "#c7baa0", "brick"),
    K.shape([[vx - 98, vy - 10], [vx - 62, vy - 26], [vx - 62, vy + 6]], "roof", "#7a675a"),
    K.shape([[vx + 98, vy - 10], [vx + 62, vy - 26], [vx + 62, vy + 6]], "roof", "#7a675a"),
    K.shape(K.box(vx - 68, vy + 2, 136, 9), "glass", "#dce8eb"),
    K.wall(vx - 64, vy - 32, 128, 34, { stuff: "stone", tint: "#d6cab0", seed: 19 }),
    K.battlement(vx - 66, vy - 32, 132, { h: 6, n: 12, tint: "#d6cab0" }),
    B.tower(vx - 54, vy + 2, { w: 22, h: 52, top: "cone", tint: "#cfc2a6", roofTint: "#5b514c", gate: false, windows: 1 }),
    B.tower(vx + 54, vy + 2, { w: 22, h: 52, top: "cone", tint: "#cfc2a6", roofTint: "#5b514c", gate: false, windows: 1 }),
    B.tower(vx, vy + 2, { w: 34, h: 68, top: "battlement", tint: "#dcd1b7", gate: false, windows: 2 }),
    K.roof(vx - 17, vy - 73, 34, 24, { style: "cone", tint: "#5b514c", over: 2, courses: false }),
    [-54, 0, 54].map((dx) => [
      K.line([[vx + dx, vy - (dx === 0 ? 97 : 76)], [vx + dx, vy - (dx === 0 ? 110 : 88)]], 0.8),
      K.shape([[vx + dx, vy - (dx === 0 ? 110 : 88)], [vx + dx + 14, vy - (dx === 0 ? 107 : 85)], [vx + dx, vy - (dx === 0 ? 103 : 81)]], "interior", "#8d352e"),
    ]),
    K.door(vx - 8, vy - 20, 16, 22, { style: "pointed", open: true }),
    F.crowd(vx - 30, vy - 33, { w: 32, n: 5, rows: 1, scale: 0.55, seed: 41 }),
    F.crowd(vx + 30, vy - 33, { w: 32, n: 5, rows: 1, scale: 0.55, seed: 42 }),
    F.person(vx + 16, vy + 2, { pose: "hold", hold: "spear", hat: "brim", plain: true, scale: 0.92 }),
  );

  // 4. Bridge of Swords (x = 762..942)
  parts.push(
    B.bridge(850, 294, { w: 176, h: 28, arches: 3, tint: "#d2c8b4", hump: 10 }),
    K.shape(
      K.times(18, (i) => {
        const bx = 766 + i * 9.8;
        const archY = 266 - 10 * Math.cos((Math.PI * (bx - 850)) / 176);
        return [[bx, archY], [bx + 4.8, archY - 7], [bx + 9.6, archY]];
      }).flat(),
      "metal",
      "#d5dee0",
    ),
    F.person(850, 256, { pose: "spread", dress: "robe", tint: "#e3dfd4", plain: true, scale: 0.95 }),
    F.person(808, 260, { pose: "walk", hold: "sword", hat: "helmet", plain: true, scale: 0.95 }),
    F.person(788, 262, { pose: "walk", hold: "staff", plain: true, scale: 0.9 }),
    K.cloud(744, 304, 198, 13, "#ece4d3"),
  );

  // 5. Spring Mimir & Eastern Skai Clouds with Cloud the horned mare (x = 972..1358)
  parts.push(
    K.cloud(964, 302, 222, 16, "#efe7d6"),
    K.shape([[976, 286], [1024, 276], [1132, 276], [1174, 288], [1166, 298], [984, 298]], "masonry", "#c7bea6"),
    K.shape(K.box(1038, 268, 54, 14), "masonry", "#b6ac94", "brick"),
    K.water(1042, 271, 46, 9, { tint: "#8ab1c2", waves: 2, seed: 53 }),
    F.tree(1126, 280, { kind: "oak", tint: "#7a8d64", h: 52, seed: 57 }),
    F.person(1028, 280, { pose: "kneel", plain: true, scale: 0.95 }),
    F.rider(714, 294, { gait: "gallop", horseTint: "#f2ece0", saddle: "#8d352e", hold: "spear", plain: true, scale: 0.95, flip: true }),
    K.cloud(1202, 296, 156, 14, "#eee6d4"),
    K.cloud(1224, 264, 128, 12, "#f5eee0"),
    F.horse(1268, 264, { gait: "gallop", tint: "#d6d9dc", saddle: "#517056", scale: 1.05, flip: true }),
    K.shape([[1254, 241], [1247, 234], [1256, 243]], "metal", "#f6f2e4"),
  );

  return K.group(parts);
}

// ── WORLD 4 · MYTHGARTHR (y = 312..498, horizon = 448) ──────────────────────
function drawMythgarthr() {
  const parts = [];

  // 1. Far-left misty downs & America (Cabin) (x = 58..170)
  const downsTop = K.smooth([[58, 392], [88, 374], [124, 368], [156, 384], [170, 448]], 12);
  parts.push(
    K.cloud(62, 396, 108, 12, "#ede5d2"),
    K.ground(downsTop, 448, { tint: "#b7bc92", hatch: null, kind: "interior" }),
    B.house(104, 372, { w: 28, floors: 1, floor: 16, stuff: "timber", tint: "#d8c7a4", roofTint: "#6e4e36", scale: 0.88 }),
    F.tree(138, 374, { kind: "oak", tint: "#899c5e", h: 32, seed: 12 }),
    K.shape(K.box(136.8, 358, 2.4, 16), "interior", "#f4efe2"),
    F.person(150, 382, { pose: "walk", hold: "staff", plain: true, scale: 0.78 }),
  );

  // 2. Western Sea (x = 148..458, y = 448..498)
  parts.push(
    K.water(148, Y.horizon, 312, Y.aelTop - Y.horizon, { tint: "#9bb7be", swell: 1.6, waves: 5, seed: 23 }),
    F.ship(284, Y.horizon + 2, { scale: 0.68, sails: true, tint: "#7a5330", canvas: "#f3e8cc", flag: "#9e3f35" }),
    F.person(318, 466, { pose: "run", plain: true, scale: 0.65 }),
    F.fish(328, 480, { tint: "#435d68", scale: 0.7 }),
  );

  // 3. Bluestone Island, Ruined Tower & Parka's Sea Cave (x = 164..244)
  const bluestoneTop = K.smooth([[164, 452], [178, 424], [196, 408], [220, 408], [234, 428], [244, 452]], 10);
  parts.push(
    K.ground(bluestoneTop, 496, { tint: "#86949e", hatch: "diagonal", kind: "foundation" }),
    B.tower(208, 410, { w: 22, h: 42, top: "ruin", stuff: "stone", tint: "#93a3ae", gate: true, lit: false, windows: 1 }),
    F.person(190, 412, { pose: "stand", plain: true, scale: 0.72 }),
    F.rider(226, 416, { gait: "stand", horseTint: "#4a4644", saddle: "#3d6b47", hold: "spear", plain: true, scale: 0.72, flip: true }),
    F.cave(198, 468, { w: 48, h: 24, tint: "#d9ccb0", rim: "#637079", mouth: -8, seed: 14 }),
    K.shape([[206, 466], [224, 466], [226, 514], [208, 514]], "foundation", "#383534"),
    F.person(192, 468, { pose: "sit", dress: "robe", plain: true, scale: 0.72 }),
  );

  // 4. Isle of Glas Roof Garden (x = 340..426, y = 414..454)
  parts.push(
    K.shape([[342, 448], [352, 434], [412, 434], [424, 448], [418, 454], [348, 454]], "interior", "#8ea168"),
    F.tree(356, 436, { kind: "palm", tint: "#7a9459", h: 26, seed: 61 }),
    F.tree(394, 436, { kind: "oak", tint: "#6f8a52", h: 28, seed: 62 }),
    F.tree(412, 438, { kind: "palm", tint: "#7a9459", h: 22, seed: 63, flip: true }),
    K.water(372, 438, 18, 12, { tint: "#6b9db5", waves: 1, seed: 64 }),
    K.shape([[368, 438], [369, 428], [372, 428], [373, 438]], "interior", "#f8f4e8"),
  );

  // 5. Dream Meadow (fourth-level sister world floating beside foothills, x = 452..544)
  parts.push(
    K.cloud(452, 412, 98, 12, "#f0ead9"),
    K.shape([[460, 398], [486, 384], [520, 384], [542, 398], [534, 408], [468, 408]], "interior", "#b4c68b"),
    F.tree(470, 394, { kind: "poplar", tint: "#6e8859", h: 28, seed: 71 }),
    F.tree(530, 394, { kind: "poplar", tint: "#6e8859", h: 24, seed: 72 }),
    F.horse(488, 394, { gait: "stand", tint: "#dcdedd", scale: 0.72 }),
    F.person(506, 394, { pose: "stand", plain: true, scale: 0.72 }),
    F.person(516, 394, { pose: "stand", plain: true, scale: 0.65, flip: true }),
  );

  // 6. Continental Mythgarthr Ground + Northern Mountains & Carved Griffin Grotto (x = 458..1096)
  const mainLand = K.smooth(
    [
      [458, 448], [530, 446], [568, 406], [596, 368], [622, 350], [652, 372], [686, 418],
      [716, 446], [890, 448], [1046, 448], [1096, 448],
    ],
    14,
  );
  parts.push(
    K.ground(mainLand, Y.aelTop, { tint: "#c5b089", hatch: "diagonal", kind: "masonry" }),
    K.shape([[594, 370], [622, 350], [648, 368], [634, 376], [622, 368], [608, 378]], "interior", "#f3efe4"),
    // Colossal Sculpted Stone Griffin Cliff Head (hooked eagle beak, ear tufts, feather brow)
    K.shape([[586, 446], [588, 400], [608, 384], [636, 386], [652, 404], [654, 446]], "masonry", "#b3a58c", "brick"),
    K.shape([[588, 402], [570, 412], [576, 426], [588, 420]], "masonry", "#9e9078"), // hooked beak
    K.shape([[602, 386], [609, 372], [618, 385]], "masonry", "#9e9078"), // left ear tuft
    K.shape([[626, 386], [635, 373], [642, 388]], "masonry", "#9e9078"), // right ear tuft
    K.shape(K.opening(596, 406, 44, 40, "vault"), "cutaway", "#e6d8b9"),
    // Twin daylight shafts through carved griffin eye-apertures onto the turned Aelf altar
    K.shape([[604, 396], [612, 396], [621, 434], [611, 434]], "glass", "#f5e3a4"),
    K.shape([[624, 396], [632, 396], [629, 434], [621, 434]], "glass", "#f5e3a4"),
    F.altar(622, 444, { w: 18, scale: 0.85, tint: "#cbb588", cloth: "#7a3b32" }),
    // Foaming Griffin stream & subterranean well plunging straight into Aelfrice
    K.water(570, 438, 34, 12, { tint: "#84a9b8", waves: 1, seed: 81 }),
    K.water(608, 444, 20, 62, { tint: "#6f98ad", waves: 2, seed: 82 }),
    K.line([[608, 446], [608, 508]], 0.9, "wall"),
    K.line([[628, 446], [628, 508]], 0.9, "wall"),
    whiteGriffin(606, 336, { scale: 0.92 }),
    dragon(662, 328, { scale: 0.78, flip: true, tint: "#3c3638", wingTint: "#2c282b", flame: true }),
  );

  // 7. War Way Woodland, Michael's Pool, Disiri's Cave & Greenflood Fords (x = 696..892)
  parts.push(
    F.tree(702, 448, { kind: "pine", tint: "#5d7354", h: 40, seed: 91 }),
    F.tree(720, 448, { kind: "oak", tint: "#7a8d5a", h: 36, seed: 92 }),
    F.tree(778, 448, { kind: "oak", tint: "#6f8252", h: 38, seed: 93 }),
    K.water(736, 446, 32, 14, { tint: "#7ea8ba", waves: 1, seed: 94 }),
    K.shape([[744, 460], [758, 460], [758, 514], [744, 514]], "glass", "#8eb7c7"),
    F.person(732, 448, { pose: "kneel", plain: true, scale: 0.85 }),
    F.dog(722, 448, { tint: "#5b4838", gait: "stand", scale: 0.82 }),
    F.cave(806, 472, { w: 40, h: 22, tint: "#ccd4b0", rim: "#71805c", mouth: -4, seed: 95 }),
    K.water(834, 447, 56, 13, { tint: "#7ca59a", waves: 2, seed: 96 }),
    F.fire(862, 447, { scale: 1.15 }),
    F.person(848, 447, { pose: "stand", hold: "sword", plain: true, scale: 0.82 }),
    F.person(874, 447, { pose: "stand", dress: "gown", plain: true, scale: 0.8, flip: true }),
    F.person(883, 447, { pose: "sit", plain: true, scale: 0.78, flip: true }),
  );

  // 8. Thortower Citadel & Descending 12+ Dungeon Shaft (x = 898..1046)
  parts.push(
    B.castle(968, 448, { tint: "#cfc3ab", roofTint: "#63554e", flag: "#8d3b32", scale: 0.82 }),
    K.shape(K.box(932, 448, 72, 54), "foundation", "#8a857b", "brick"),
    K.shape(K.box(940, 452, 56, 18), "cutaway", "#dfd2b4"),
    K.shape(K.box(940, 474, 56, 22), "cutaway", "#d3c5a6"),
    K.line([[952, 454], [984, 472], [952, 492], [984, 514], [956, 540], [978, 568]], 1.4, "stair"),
    F.person(956, 494, { pose: "sit", plain: true, scale: 0.75 }),
    K.shape([[978, 494], [974, 480], [982, 476], [988, 482], [986, 494]], "metal", "#4b4540"),
  );

  // 9. Mountain of Fire (Burning Mountain), Round Tower & Crater Shaft (x = 1084..1376)
  const volcano = K.smooth(
    [
      [1086, 448], [1124, 434], [1166, 412], [1206, 368], [1226, 342],
      [1266, 342], [1292, 372], [1330, 414], [1374, 448],
    ],
    12,
  );
  parts.push(
    K.ground(volcano, Y.aelTop, { tint: "#8c7465", hatch: "cross", kind: "foundation" }),
    K.cloud(1204, 336, 94, 14, "#b8a99e"),
    K.cloud(1232, 322, 68, 10, "#cbbdb0"),
    B.tower(1144, 434, { w: 22, h: 46, top: "battlement", stuff: "stone", tint: "#bdb19b", gate: true, windows: 2 }),
    K.line([[1156, 424], [1188, 390], [1226, 348]], 1.2, "stair"),
    F.person(1184, 392, { pose: "walk", plain: true, scale: 0.72 }),
    K.shape([[1228, 342], [1264, 342], [1262, 504], [1230, 504]], "cutaway", "#c7683a"),
    K.shape([[1236, 346], [1256, 346], [1255, 504], [1237, 504]], "glass", "#e89c4a"),
    F.fire(1246, 348, { logs: false, scale: 1.4 }),
    F.person(1224, 344, { pose: "reach", plain: true, scale: 0.72 }),
  );

  return K.group(parts);
}

// ── WORLD 5 · AELFRICE (y = 498..672) ───────────────────────────────────────
function drawAelfrice() {
  const parts = [];

  // 1. Aelfrice Forest — Giant Moss-Robed Pole-Trees & Disiri's Pavilion (x = 136..270)
  parts.push(
    K.ground(K.smooth([[136, 616], [178, 608], [226, 612], [268, 622]], 14), Y.musTop, { tint: "#7a8568", hatch: "diagonal", kind: "foundation" }),
    F.tree(162, 612, { kind: "oak", tint: "#5c7a5c", h: 90, seed: 101 }),
    F.tree(206, 610, { kind: "oak", tint: "#648562", h: 102, seed: 102 }),
    F.tree(246, 616, { kind: "oak", tint: "#547254", h: 86, seed: 103 }),
    B.house(210, 578, { w: 26, floors: 1, floor: 16, roofs: "cone", pitch: 18, tint: "#d9d8be", roofTint: "#5a7a5c", chimney: false, scale: 0.85 }),
    F.person(186, 612, { pose: "stand", dress: "cloak", plain: true, scale: 0.85 }),
    F.person(200, 612, { pose: "stand", dress: "gown", plain: true, scale: 0.82, flip: true }),
    F.dog(222, 612, { tint: "#f0ece0", gait: "walk", scale: 0.72 }),
    [152, 174, 232, 256].map((fx) => F.tree(fx, 616, { kind: "bush", tint: "#698a5f", h: 16, seed: fx })),
  );

  // 2. Sapphire Sea of Aelfrice & Kulili's Abyss (x = 264..590)
  parts.push(
    K.water(264, 594, 326, Y.musTop - 594, { tint: "#6c92ac", swell: 1.5, waves: 5, seed: 110 }),
    K.shape(
      [[454, 636], [492, 630], [546, 632], [586, 642], [586, Y.musTop], [454, Y.musTop]],
      "foundation",
      "#2d3948",
    ),
    K.shape(
      K.ribbon(K.smooth([[466, 662], [492, 646], [520, 660], [548, 644], [572, 656]], 8), 8, 5),
      "interior",
      "#edf2f4",
    ),
    K.shape(K.ring(520, 648, 7.5, 6.5, 12), "interior", "#f8f4e8"),
    F.fish(484, 638, { tint: "#ebd278", scale: 0.65 }),
    F.fish(556, 636, { tint: "#93cde0", scale: 0.62, flip: true }),
    longship(462, 594, { scale: 0.82, sailTint: "#f2e6cb", stripe: "#8f3a32" }),
    longship(534, 596, { scale: 0.72, flip: true, sailTint: "#eee1c2", stripe: "#496d54" }),
    dragon(486, 536, { scale: 0.56, tint: "#436d8c", wingTint: "#2d516b" }),
    dragon(548, 544, { scale: 0.5, flip: true, tint: "#9e4b38", wingTint: "#7a3425" }),
  );

  // 3. Colossal Fire-Opal Tower of Glas (x = 348..418, rising unbroken y = 638 -> y = 448)
  parts.push(
    K.shape([[326, 642], [344, 608], [422, 608], [440, 642], [434, 668], [332, 668]], "foundation", "#b86b52", "diagonal"),
    K.shape([[350, 616], [358, 450], [408, 450], [416, 616]], "glass", "#e5a67c"),
    K.shape([[358, 616], [364, 450], [386, 450], [386, 616]], "glass", "#f0c88a"),
    K.shape([[386, 616], [386, 450], [402, 450], [408, 616]], "glass", "#d67d5e"),
    K.shape(K.box(360, 538, 46, 36), "cutaway", "#e6d2b0"),
    F.throne(383, 574, { scale: 0.82, tint: "#8c6134", cloth: "#7f2d28", steps: 1 }),
    F.person(368, 574, { pose: "stand", plain: true, scale: 0.72 }),
    K.line([[348, 612], [416, 586], [352, 558], [414, 530], [356, 502], [410, 474], [364, 452]], 1.4, "stair"),
    K.shape([[418, 452], [430, 452], [448, 628], [436, 628]], "glass", "#82b4c9"),
    K.line([[424, 452], [442, 628]], 0.8, "canal"),
  );

  // 4. Subterranean Armory, Grotto Well Discharge & Moss Cavern (x = 588..892)
  parts.push(
    K.ground(K.smooth([[588, 614], [662, 608], [768, 612], [888, 616]], 16), Y.musTop, { tint: "#8f8a7a", hatch: "cross", kind: "foundation" }),
    K.water(598, 608, 42, 16, { tint: "#6f98ad", waves: 1, seed: 118 }),
    K.shape(K.box(686, 552, 128, 58), "cutaway", "#d9cdb6"),
    K.arcade(692, 558, 116, 52, 4, { tint: "#b8ae99", open: "#e3d9c4", style: "vault" }),
    K.line(K.comb([700, 604], [744, 604], 10, [0, -18]), 0.8, "wall"),
    K.shape(K.ribbon(K.smooth([[754, 604], [770, 592], [786, 604], [800, 594]], 6), 5, 3), "metal", "#3d424a"),
    F.tree(848, 614, { kind: "oak", tint: "#647e5c", h: 56, seed: 121 }),
  );

  // 5. Aelfrice Shore & Sculpted Layered Marble Cliffs (x = 886..1136)
  parts.push(
    // Organic stepped marble cliffs framing the descending Thortower cove
    K.shape(
      [[886, 616], [892, 534], [906, 514], [922, 526], [932, 554], [940, 578], [946, 604], [936, 616]],
      "masonry",
      "#e2dac8",
      "horizontal",
    ),
    K.shape(
      [[1014, 668], [1016, 592], [1028, 548], [1046, 524], [1072, 518], [1098, 532], [1124, 520], [1136, 536], [1136, 668]],
      "masonry",
      "#dad1bc",
      "horizontal",
    ),
    K.water(888, 614, 130, Y.musTop - 614, { tint: "#7299b3", waves: 3, seed: 125 }),
    K.shape([[928, 598], [1024, 598], [1018, 616], [934, 616]], "interior", "#d8ccb2"),
    F.table(954, 606, { w: 18, laid: "meal", scale: 0.75 }),
    F.person(942, 606, { pose: "sit", dress: "cloak", plain: true, scale: 0.8 }),
    F.person(992, 604, { pose: "walk", hold: "sword", plain: true, scale: 0.85 }),
    // Jagged rocky Sulfurous Crevice mouth splitting the marble cliff down into Muspel
    K.shape([[1052, 608], [1062, 596], [1076, 602], [1084, 618], [1090, 678], [1048, 678]], "foundation", "#4a3933"),
    K.shape([[1058, 618], [1072, 614], [1078, 678], [1056, 678]], "glass", "#d97a3a"),
    K.line([[1066, 608], [1066, 676]], 1.1, "shaft"),
  );

  // 6. Basalt Volcanic Conduit Carrying Mountain of Fire Shaft Past Aelfrice (x = 1134..1374)
  parts.push(
    K.shape([[1136, 498], [1374, 498], [1374, Y.musTop], [1136, Y.musTop]], "foundation", "#6e5d54", "cross"),
    K.shape([[1226, 498], [1266, 498], [1264, Y.musTop + 4], [1228, Y.musTop + 4]], "cutaway", "#c7683a"),
    K.shape([[1236, 498], [1256, 498], [1255, Y.musTop + 4], [1237, Y.musTop + 4]], "glass", "#e89c4a"),
    K.line([[1246, 502], [1246, 672]], 1.2, "shaft"),
  );

  return K.group(parts);
}

// ── WORLD 6 · MUSPEL (y = 672..798) — CIRCLE OF FIRE ────────────────────────
function drawMuspel() {
  const parts = [];
  // Jagged volcanic basalt cavern ceiling & sculpted obsidian floor ridges
  const ceil = K.smooth(
    [[140, 672], [220, 694], [340, 682], [468, 698], [600, 684], [740, 696], [880, 684], [1015, 692], [1175, 686], [1374, 672]],
    18,
  );
  const floor = K.smooth(
    [[140, 774], [218, 762], [294, 776], [376, 756], [462, 742], [536, 764], [640, 776], [752, 758], [860, 738], [946, 760], [1032, 758], [1142, 768], [1248, 760], [1374, 748]],
    16,
  );
  parts.push(
    K.shape([[140, 672], ...ceil, [1374, 672]], "foundation", "#6a4c42", "diagonal"),
    // Jagged basalt volcanic spires & glowing magma cascades (replaces flat arches)
    K.shape([[430, 756], [452, 706], [468, 722], [486, 698], [506, 758]], "foundation", "#5b3e35", "diagonal"),
    K.shape([[456, 718], [466, 718], [472, 760], [452, 760]], "glass", "#e5883e"),
    K.shape([[832, 756], [854, 702], [872, 720], [892, 704], [912, 758]], "foundation", "#5b3e35", "diagonal"),
    K.shape([[860, 714], [870, 714], [876, 758], [856, 758]], "glass", "#e2803a"),
    // Main obsidian bedrock floor & recessed glowing magma basins
    K.ground(floor, Y.nifTop, { tint: "#5d433b", hatch: "cross", kind: "foundation" }),
    K.shape([[224, 768], [260, 762], [336, 764], [368, 770], [358, 786], [234, 786]], "glass", "#de7538"),
    K.shape([[586, 768], [642, 760], [716, 762], [758, 768], [748, 786], [596, 786]], "glass", "#d96a30"),
    K.shape([[1114, 768], [1160, 762], [1208, 766], [1222, 772], [1212, 786], [1124, 786]], "glass", "#e37e3c"),
    // Dancing flame vents along volcanic ledges
    [252, 338, 462, 626, 724, 864, 922, 1152, 1326].map((fx) => F.fire(fx, K.heightAt(floor, fx) + 1, { logs: false, scale: 1.3 })),
    // Winged Muspel dragons soaring beneath the red cavern vault
    dragon(334, 742, { scale: 0.92, tint: "#6b382c", wingTint: "#4d271e", flame: true }),
    dragon(724, 732, { scale: 0.95, flip: true, tint: "#7a3b2e", wingTint: "#59281f", flame: true }),
    // Sulfurous Crevice mouth (x = 1044..1100): Able stabbing rushing dragon, Escan fleeing downward
    K.shape([[1046, 672], [1088, 672], [1104, 758], [1034, 758]], "cutaway", "#c77344"),
    dragon(1018, 744, { scale: 0.72, tint: "#5a322a", wingTint: "#40211c" }),
    F.person(1062, 752, { pose: "strike", hold: "sword", plain: true, scale: 0.85, flip: true }),
    F.person(1090, 762, { pose: "run", plain: true, scale: 0.78 }),
    // Muspel Fire Floor beneath Mountain of Fire crater (x = 1210..1330)
    K.shape([[1224, 672], [1268, 672], [1282, 758], [1210, 758]], "cutaway", "#d47c42"),
    dragon(1294, 746, { scale: 0.88, flip: true, tint: "#613538", wingTint: "#442226", flame: true }),
    F.person(1224, 756, { pose: "stand", plain: true, scale: 0.82 }),
    F.person(1236, 756, { pose: "stand", plain: true, scale: 0.82 }),
    F.rock(1254, 758, { w: 12, h: 9, tint: "#6b5d56", seed: 149 }),
    F.person(1250, 756, { pose: "crouch", plain: true, scale: 0.72 }),
  );
  return K.group(parts);
}

// ── WORLD 7 · NIFLHEIM (y = 798..930) — LOWEST WORLD ────────────────────────
function drawNiflheim() {
  const parts = [];
  // Downward-bending frost-slick rock floor sloping inward toward Niflheim Ice Throne
  const iceFloor = K.smooth(
    [
      [140, 842], [280, 860], [450, 876], [640, 892], [840, 906],
      [968, 912], [1120, 898], [1260, 876], [1374, 854],
    ],
    16,
  );
  parts.push(
    K.ground(iceFloor, Y.bottom, { tint: "#c5cfd4", hatch: "diagonal", kind: "foundation" }),
    // Continuous irregular hanging curtains of pale ice stalactites across the cavern vault
    K.times(10, (cluster) => {
      const x0 = 148 + cluster * 122;
      const pts = [[x0, Y.nifTop]];
      const spikes = 5;
      for (let k = 0; k < spikes; k++) {
        const sx = x0 + (k + 0.5) * (118 / spikes);
        const sh = 18 + (((cluster * 13 + k * 23) % 7) * 5.2);
        const mx = x0 + (k + 1) * (118 / spikes);
        const mh = 7 + ((cluster + k) % 3) * 4;
        pts.push([sx, Y.nifTop + sh], [mx, Y.nifTop + mh]);
      }
      pts.push([x0 + 118, Y.nifTop]);
      return K.shape(pts, "glass", cluster % 2 ? "#e2eef2" : "#cfe0e6");
    }),
    // Cracked glacier columns & fallen ox-sized ice boulders
    [244, 548, 712, 1186, 1316].map((px, idx) =>
      K.shape(
        [[px - 10, Y.nifTop], [px + 10, Y.nifTop], [px + 6, 846 + (idx % 3) * 12], [px - 8, 852 + (idx % 3) * 12]],
        "glass",
        "#d7e5ea",
      ),
    ),
    [284, 466, 622, 774, 1118, 1246].map((rx, idx) =>
      F.rock(rx, K.heightAt(iceFloor, rx) + 2, { w: 18 + (idx % 3) * 5, h: 12 + (idx % 2) * 5, tint: "#b7c5cc", seed: 160 + idx }),
    ),
    // Downward-sloping frost stair from Sulfurous Crevice into Niflheim
    K.line([[1066, 798], [1052, 844], [1024, 888]], 1.1, "stair"),
    // Seismic crack & Muspel fire pouring down onto the fleeing Most Low God
    K.shape([[956, Y.nifTop], [976, Y.nifTop], [972, 836], [960, 836]], "glass", "#e59247"),
    F.fire(966, 846, { logs: false, scale: 1.25 }),
    // Monumental jagged Ice Throne + grotesque toad-and-dragon Most Low God
    K.shape([[924, 910], [934, 862], [952, 874], [968, 846], [984, 874], [1002, 862], [1012, 910]], "glass", "#dceaf0"),
    F.throne(968, 910, { scale: 1.05, tint: "#93a5b0", cloth: "#677985", steps: 2 }),
    K.shape(
      [[944, 900], [940, 882], [950, 870], [968, 866], [986, 870], [996, 884], [992, 900]],
      "foundation",
      "#697075",
    ),
    K.shape([[952, 876], [944, 864], [958, 872]], "foundation", "#555d63"),
    K.shape([[984, 876], [992, 864], [978, 872]], "foundation", "#555d63"),
    F.person(886, 906, { pose: "stand", hold: "sword", plain: true, scale: 0.95 }),
    F.person(912, 908, { pose: "kneel", dress: "cloak", plain: true, scale: 0.92 }),
  );
  return K.group(parts);
}

// ── PLACES (23 Visited Settlements + 4 Estimates + Titles + Details + Regions)
const SETTLEMENTS = {
  "Kleos Threshold": { at: [728, 148], offset: [18, -4], major: true, kind: "temple" },
  "Folkvangr": { at: [366, 266], offset: [-14, 18], kind: "temple" },
  "Valfather’s Castle": { at: [615, 250], offset: [16, -24], major: true, kind: "fortress" },
  "Bridge of Swords": { at: [850, 260], offset: [0, -22], kind: "pass" },
  "Spring Mimir": { at: [1065, 268], offset: [14, -8], kind: "landmark" },
  "Parka’s Cave": { at: [196, 464], offset: [-32, 22], kind: "landmark" },
  "Bluestone Ruin": { at: [208, 404], offset: [14, -12], kind: "ruin" },
  "Isle of Glas Roof": { at: [382, 424], offset: [14, -14], major: true, kind: "landmark" },
  "Grotto of the Griffin": { at: [618, 424], offset: [14, -34], major: true, kind: "temple" },
  "Michael’s Pool": { at: [750, 444], offset: [0, -24], kind: "landmark" },
  "Greenflood Fords": { at: [860, 444], offset: [0, 22], kind: "battlefield" },
  "Thortower Upper Hall": { at: [968, 396], offset: [0, -54], kind: "fortress" },
  "Thortower Level 12": { at: [968, 482], offset: [34, 6], kind: "fortress" },
  "Round Tower": { at: [1144, 420], offset: [-14, 4], kind: "fortress" },
  "Mountain of Fire Rim": { at: [1246, 344], offset: [-14, -14], major: true, kind: "pass" },
  "Aelfrice Forest": { at: [210, 574], offset: [18, -12], major: true, kind: "camp" },
  "Tower of Glas": { at: [382, 558], offset: [16, -6], major: true, kind: "fortress" },
  "Aelfrice Sea": { at: [496, 594], offset: [14, -14], kind: "port" },
  "Kulili’s Abyss": { at: [520, 650], offset: [14, 6], kind: "landmark" },
  "Aelfrice Shore": { at: [968, 596], offset: [-14, -12], kind: "port" },
  "Sulfurous Crevice": { at: [1066, 698], offset: [-18, 4], kind: "pass" },
  "Muspel Fire Floor": { at: [1246, 748], offset: [-22, 22], kind: "landmark" },
  "Niflheim Ice Throne": { at: [968, 888], offset: [18, 6], major: true, kind: "temple" },
};

const ESTIMATES = {
  "Elysion Zenith": [615, 62],
  "Old Night Void": [194, 236],
  "America (Cabin)": [116, 346],
  "Dream Meadow": [498, 376],
};

const TITLES = {
  "Elysion": [356, 72, 0, 14, "tier"],
  "Kleos": [508, 138, 0, 13.5, "tier"],
  "Skai": [1266, 222, 0, 14, "tier"],
  "Western Sea": [284, 476, 0, 12, "sea"],
  "Mythgarthr": [752, 342, 0, 14, "tier"],
  "Aelfrice": [752, 530, 0, 14, "tier"],
  "Sapphire Sea": [310, 646, 0, 12, "sea"],
  "Muspel · Circle of Fire": [424, 706, 0, 13.5, "tier"],
  "Niflheim": [424, 858, 0, 14, "tier"],
};

const DETAILS = {
  "Cabin & Spiny Orange": { at: [112, 356], minZoom: 1.7, kind: "landmark", offset: [10, -14] },
  "Winter Giant’s Glove": { at: [178, 266], minZoom: 1.7, kind: "landmark", offset: [10, -12] },
  "Sunlit Dream Hills": { at: [498, 384], minZoom: 1.7, kind: "landmark", offset: [10, -14] },
  "Parka’s Loom": { at: [344, 152], minZoom: 1.8, kind: "landmark", offset: [-10, -14] },
  "Setr’s Armory": { at: [750, 582], minZoom: 1.8, kind: "ruin", offset: [12, 6] },
  "Escan’s Seated Double": { at: [942, 606], minZoom: 1.8, kind: "landmark", offset: [-10, 14] },
  "Western Trader": { at: [284, 436], minZoom: 1.8, kind: "port", offset: [10, -14] },
  "Grengarm Duel": { at: [634, 330], minZoom: 1.8, kind: "battlefield", offset: [12, -10] },
  "Fire-Opal Stair": { at: [364, 514], minZoom: 2.0, kind: "pass", offset: [-12, 0] },
  "Valley Water-Gate": { at: [426, 488], minZoom: 2.0, kind: "landmark", offset: [10, 4] },
};

const REGIONS = {
  "Elysion, Kleos & Skai": [108, 30, 1266, 292],
  "Tower & Isle of Glas": [150, 355, 455, 330],
  "Grotto, Pool & Aelfrice": [515, 305, 420, 380],
  "Mountain of Fire & Muspel": [1005, 305, 375, 495],
  "Thortower to Niflheim": [835, 325, 465, 610],
  "Seven-World Stack": [18, 18, 1364, 924],
};

// ── PASSAGES (44 distinct undirected pairs routed cleanly through portals) ──
const PASSAGES = [
  // Route 1: America -> Aelfrice -> Parka -> Bluestone -> Aelfrice -> Grotto
  { from: "America (Cabin)", to: "Aelfrice Forest", via: [[148, 412], [164, 498], [182, 548]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Parka’s Cave", via: [[214, 516], [214, 484]], mode: "portal" },
  { from: "Parka’s Cave", to: "Bluestone Ruin", via: [[182, 444], [188, 418]], mode: "land" },
  { from: "Bluestone Ruin", to: "Aelfrice Forest", via: [[228, 442], [234, 518]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Grotto of the Griffin", via: [[274, 526], [568, 514], [596, 462]], mode: "portal" },

  // Route 2: Bluestone -> Aelfrice Sea -> Tower of Glas -> Isle of Glas Roof -> Kulili -> Aelfrice Sea -> Round Tower
  { from: "Bluestone Ruin", to: "Aelfrice Sea", via: [[284, 448], [322, 488], [332, 566], [442, 594]], mode: "sea" },
  { from: "Aelfrice Sea", to: "Tower of Glas", via: [[442, 594], [412, 578]], mode: "sea" },
  { from: "Tower of Glas", to: "Isle of Glas Roof", via: [[364, 524], [404, 492], [382, 456]], mode: "land" },
  { from: "Isle of Glas Roof", to: "Kulili’s Abyss", via: [[422, 454], [438, 548], [462, 628]], mode: "portal" },
  { from: "Kulili’s Abyss", to: "Aelfrice Sea", via: [[508, 624]], mode: "sea" },
  { from: "Aelfrice Sea", to: "Round Tower", via: [[462, 526], [546, 456], [892, 452], [1082, 446]], mode: "sea" },

  // Route 3: Round Tower -> Mountain of Fire Rim -> Muspel Fire Floor -> Sulfurous Crevice -> Mountain of Fire Rim
  { from: "Round Tower", to: "Mountain of Fire Rim", via: [[1184, 388], [1222, 356]], mode: "land" },
  { from: "Mountain of Fire Rim", to: "Muspel Fire Floor", via: [[1246, 448], [1246, 616]], mode: "portal" },
  { from: "Muspel Fire Floor", to: "Sulfurous Crevice", via: [[1158, 742], [1102, 720]], mode: "land" },
  { from: "Sulfurous Crevice", to: "Mountain of Fire Rim", via: [[1142, 636], [1206, 498], [1234, 388]], mode: "portal" },

  // Route 4: Round Tower -> Michael's Pool -> Aelfrice Forest -> Grotto -> Aelfrice Sea -> Grotto -> Valfather's Castle
  { from: "Round Tower", to: "Michael’s Pool", via: [[1040, 438], [892, 438]], mode: "land" },
  { from: "Michael’s Pool", to: "Aelfrice Forest", via: [[750, 504], [460, 524], [266, 560]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Aelfrice Sea", via: [[618, 498], [618, 594], [552, 594]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Valfather’s Castle", via: [[624, 344], [678, 304], [648, 276]], mode: "air" },

  // Route 5: Valfather -> Old Night -> Folkvangr -> Bridge of Swords -> Spring Mimir -> Bluestone -> Valfather -> Grotto -> Dream Meadow
  { from: "Valfather’s Castle", to: "Old Night Void", via: [[488, 214], [320, 212]], mode: "air" },
  { from: "Old Night Void", to: "Folkvangr", via: [[274, 256]], mode: "air" },
  { from: "Folkvangr", to: "Bridge of Swords", via: [[528, 292], [734, 286]], mode: "air" },
  { from: "Bridge of Swords", to: "Spring Mimir", via: [[956, 264]], mode: "land" },
  { from: "Spring Mimir", to: "Bluestone Ruin", via: [[846, 308], [462, 326], [264, 366]], mode: "portal" },
  { from: "Bluestone Ruin", to: "Valfather’s Castle", via: [[322, 328], [488, 286]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Dream Meadow", via: [[558, 396]], mode: "portal" },

  // Route 6: Dream Meadow -> Parka's Cave -> Isle of Glas Roof -> Aelfrice Forest -> Aelfrice Shore -> Aelfrice Sea -> Kulili -> Tower of Glas -> Aelfrice Shore
  { from: "Dream Meadow", to: "Parka’s Cave", via: [[342, 388], [248, 434]], mode: "portal" },
  { from: "Parka’s Cave", to: "Isle of Glas Roof", via: [[284, 444], [344, 436]], mode: "sea" },
  { from: "Isle of Glas Roof", to: "Aelfrice Forest", via: [[316, 488], [254, 540]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Aelfrice Shore", via: [[462, 572], [738, 578]], mode: "land" },
  { from: "Aelfrice Shore", to: "Aelfrice Sea", via: [[732, 608], [574, 602]], mode: "sea" },
  { from: "Kulili’s Abyss", to: "Tower of Glas", via: [[462, 622], [416, 594]], mode: "sea" },
  { from: "Tower of Glas", to: "Aelfrice Shore", via: [[644, 588], [848, 596]], mode: "sea" },

  // Route 7: Thortower Upper -> Level 12 -> Aelfrice Shore -> Sulfurous Crevice -> Niflheim -> Muspel Fire Floor -> Aelfrice Shore
  { from: "Thortower Upper Hall", to: "Thortower Level 12", via: [[968, 440]], mode: "land" },
  { from: "Thortower Level 12", to: "Aelfrice Shore", via: [[968, 514], [968, 558]], mode: "portal" },
  { from: "Aelfrice Shore", to: "Sulfurous Crevice", via: [[1022, 620], [1066, 654]], mode: "portal" },
  { from: "Sulfurous Crevice", to: "Niflheim Ice Throne", via: [[1066, 756], [1062, 816], [1032, 878]], mode: "portal" },
  { from: "Niflheim Ice Throne", to: "Muspel Fire Floor", via: [[1094, 838], [1188, 784]], mode: "portal" },
  { from: "Muspel Fire Floor", to: "Aelfrice Shore", via: [[1132, 704], [1048, 636]], mode: "portal" },

  // Route 8: Thortower Upper -> Round Tower -> Greenflood -> Aelfrice Forest -> Aelfrice Shore -> Michael's Pool -> Kleos Threshold
  { from: "Thortower Upper Hall", to: "Round Tower", via: [[1056, 408]], mode: "land" },
  { from: "Round Tower", to: "Greenflood Fords", via: [[1046, 434], [918, 442]], mode: "land" },
  { from: "Greenflood Fords", to: "Aelfrice Forest", via: [[818, 492], [546, 536], [272, 566]], mode: "portal" },
  { from: "Aelfrice Shore", to: "Michael’s Pool", via: [[886, 540], [750, 524], [750, 468]], mode: "portal" },
  { from: "Michael’s Pool", to: "Kleos Threshold", via: [[746, 360], [734, 232]], mode: "portal" },
];

// ── TWO VOLUME BOOKS (8 Vertical Crossing Routes, 60 Visits) ────────────────
function buildBook01() {
  const src = sourceTable();
  const v = (id, place, label, locator, citeKeys, note, links) => ({
    id,
    place,
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(citeKeys.map((k) => CITE[k])),
    ...(links?.length ? { links: links.map((l) => ({ label: curly(l.label), hash: l.hash })) } : {}),
  });

  const routes = [
    {
      name: curly("Able — Cabin to Aelfrice & Bluestone"),
      major: true,
      tint: "#8a5a30",
      time: curly("Ch. 1–10 · Autumn crossing into Year 1"),
      note: curly("Leaving his brother’s cabin in America, Able chases a floating six-sided castle down an endless night slope into Aelfrice, wakes in Parka’s sea cave, and returns below for Queen Disiri’s knighting."),
      refs: src.refs([CITE.K01, CITE.K02, CITE.K07, CITE.K09, CITE.K10]),
      visits: [
        v(
          "w1-cabin/downs",
          "America (Cabin)",
          "Spiny orange branch and flying castle",
          "The Knight, Ch. 1",
          ["K01"],
          "Left alone to fish, the boy hikes beyond autumn woods, cuts a white-barked spiny orange branch, climbs grassy downs, and chases a solid six-sided castle drifting overhead.",
          [{ label: "Crossing from America", hash: "#wizard-knight-timeline?event=wk-k-crossing" }],
        ),
        v(
          "w1-cabin/aelfrice-seizure",
          "Aelfrice Forest",
          "Seized down the night slope",
          "The Knight, Ch. 1",
          ["K01"],
          "Descending an endless dark slope after sunset, Able is seized by unseen Aelf hands; his long boyhood stay amid giant trees, ferns, and moss is later wiped clean.",
          [{ label: "Changeling childhood knot", hash: "#wizard-knight-oaths?item=hyp-changeling" }],
        ),
        v(
          "w1-cabin/parka-cave",
          "Parka’s Cave",
          "Renamed beside Parka’s spinning thread",
          "The Knight, Ch. 1",
          ["K01"],
          "Carried through the dark rear passage, Able wakes beside razor-toothed Parka, who names him Able of the High Heart, commands one seed planted, and bites off living fate-thread.",
          [
            { label: "Parka’s fate-thread bowstring", hash: "#wizard-knight-oaths?item=relic-bowstring" },
            { label: "Spiny-orange bow", hash: "#wizard-knight-oaths?item=relic-bow" },
          ],
        ),
        v(
          "w1-cabin/bluestone",
          "Bluestone Ruin",
          "First seed and Dragon Knight",
          "The Knight, Ch. 1–2",
          ["K01", "K02"],
          "Climbing the southern cliff at dusk, Able shelters among blue stones in buttonless gray woolens, then waters his first black seed before a mailed Dragon Knight apparition.",
          [{ label: "Bluestone self-summoning", hash: "#wizard-knight-timeline?event=wk-k-bluestone" }],
        ),
        v(
          "w1-cabin/disiri-accolade",
          "Aelfrice Forest",
          "Queen Disiri’s accolade in Aelfrice",
          "The Knight, Ch. 7–9",
          ["K07", "K09"],
          "After Disiri releases his manhood beside the Griffin, Able enters Aelfrice with young Toug; Queen Disiri dubs him Sir Able while keeping Toug in slow lower time.",
          [
            { label: "Knighting by Queen Disiri", hash: "#wizard-knight-timeline?event=wk-k-accolade" },
            { label: "Disiri’s blood oath", hash: "#wizard-knight-oaths?item=oath-disiri" },
          ],
        ),
        v(
          "w1-cabin/griffin-return",
          "Grotto of the Griffin",
          "Returning beside the Griffin river",
          "The Knight, Ch. 10–11",
          ["K10", "K11"],
          "Stepping back into Mythgarthr’s mountain watershed, Able discovers several mortal days elapsed during his brief kneeling, sights his first Frost Giant, and soon wins the hound Gylf.",
          [{ label: "Gylf traded by the Bodachan", hash: "#wizard-knight-timeline?event=wk-k-gylf-trade" }],
        ),
      ],
    },
    {
      name: curly("Able — Sea Leap, Tower of Glas & Kulili"),
      major: true,
      tint: "#2b6b7c",
      time: curly("Ch. 16–29 · Three lost Mythgarthr years"),
      note: curly("Wounded fighting Osterling pirates, Able leaps naked from the Western Trader with sea kelpies, climbs Setr’s fire-opal spire into Mythgarthr’s roof garden, dives to Kulili, and surfaces three years later."),
      refs: src.refs([CITE.K16, CITE.K20, CITE.K21, CITE.K22, CITE.K23, CITE.K24, CITE.K26, CITE.K27, CITE.K28, CITE.K29]),
      visits: [
        v(
          "w1-glas/western-trader",
          "Bluestone Ruin",
          "Sailing south aboard Western Trader",
          "The Knight, Ch. 16–20",
          ["K16", "K20"],
          "Leaving northern Celidon’s coast with Pouk and Sword Breaker, Able shatters a raiding Osterling captain’s blade in the cable tier before fever drives him onto deck.",
          [{ label: "Sword Breaker’s first duel", hash: "#wizard-knight-oaths?item=relic-swordbreaker" }],
        ),
        v(
          "w1-glas/sea-leap",
          "Aelfrice Sea",
          "Leaping overboard with sea kelpies",
          "The Knight, Ch. 21–22",
          ["K21", "K22"],
          "Sighting the aerial Moonrider, naked Able plunges with kelpies down a water-gate into Aelfrice, where Sea Aelf Garsecg heals his stab wound and teaches sea-blood strength.",
          [{ label: "Leap into Aelfrice’s sea", hash: "#wizard-knight-timeline?event=wk-k-leap-aelfrice" }],
        ),
        v(
          "w1-glas/fire-opal-stair",
          "Tower of Glas",
          "Blazing stair and Setr’s throne",
          "The Knight, Ch. 23",
          ["K23"],
          "Bounding up thousands of slick fire-opal steps, Able captures winged Khimairae Uri and Baki and defies dark-eyed Garsecg inside Setr’s huge judgment hall to keep climbing.",
          [{ label: "Ascent of the opal stair", hash: "#wizard-knight-timeline?event=wk-k-glas-stair" }],
        ),
        v(
          "w1-glas/roof-orchard",
          "Isle of Glas Roof",
          "Sunlight roof garden above Aelfrice",
          "The Knight, Ch. 24–26",
          ["K24", "K25", "K26"],
          "Two days of interior stairs open onto a starlit Mythgarthr orchard where morning sun restores copper-red Uri and Baki, uncovers Mag’s green glass tube, and unmasks Setr.",
          [
            { label: "Garsecg and Setr duality", hash: "#wizard-knight-oaths?item=hyp-garsecg-setr" },
            { label: "Dappled sunlight unmasking", hash: "#wizard-knight-timeline?event=wk-k-setr-sun" },
          ],
        ),
        v(
          "w1-glas/kulili-dive",
          "Kulili’s Abyss",
          "Valley water-gate down to Kulili",
          "The Knight, Ch. 27",
          ["K27"],
          "Diving through a shaded valley pool straight past the tower’s summit into freezing blackness, Able meets root-mother Kulili beneath glowing fish and honors an unarmed truce.",
          [
            { label: "Parley in Kulili’s abyss", hash: "#wizard-knight-timeline?event=wk-k-kulili-abyss" },
            { label: "Oath to face Kulili", hash: "#wizard-knight-oaths?item=oath-kulili" },
          ],
        ),
        v(
          "w1-glas/three-year-return",
          "Aelfrice Sea",
          "Surfacing after three lost years",
          "The Knight, Ch. 28",
          ["K28"],
          "Rising from Kulili’s timeless depths back to open water, Able rejoins Captain Kerl’s ship and learns three full Mythgarthr years elapsed during his brief stay below.",
          [{ label: "Three years lost in Aelfrice", hash: "#wizard-knight-timeline?event=wk-k-three-years" }],
        ),
        v(
          "w1-glas/volcano-port",
          "Round Tower",
          "Landing beneath the fiery peak",
          "The Knight, Ch. 28–29",
          ["K28", "K29"],
          "Reclaiming Sword Breaker from Kerl’s cedar chest, Able goes ashore with Pouk beneath the southern volcano and climbs into Lord Thunrolf’s stone Round Tower.",
        ),
      ],
    },
    {
      name: curly("Able & Thunrolf — Crater into Muspel"),
      major: false,
      tint: "#b54d2b",
      time: curly("Ch. 29–31 · One exact Mythgarthr year"),
      note: curly("Wrist-chained to Lord Thunrolf after Pouk is hurled into the volcano, Able descends straight past Aelfrice into Muspel’s fire, parleys with Garsecg’s dragon, and climbs out one year later."),
      refs: src.refs([CITE.K29, CITE.K30, CITE.K31, CITE.K34]),
      visits: [
        v(
          "w1-muspel/round-tower",
          "Round Tower",
          "Thunrolf’s denunciation at supper",
          "The Knight, Ch. 29–30",
          ["K29", "K30"],
          "Banging a silver glass in his hall, Lord Thunrolf tricks Pouk into owning Able’s service, whispers to his smith, and marches six knights up the icy summit stairs.",
        ),
        v(
          "w1-muspel/crater-rim",
          "Mountain of Fire Rim",
          "Pouk hurled from Osterling terrace",
          "The Knight, Ch. 30",
          ["K30"],
          "At sunset above lowland night, Thunrolf shoves boulder-chained Pouk off the fingernail terrace, shames his cowardly knights, and locks the second wrist-gyve onto himself.",
          [{ label: "Crater descent into Muspel", hash: "#wizard-knight-timeline?event=wk-k-muspel" }],
        ),
        v(
          "w1-muspel/fire-floor",
          "Muspel Fire Floor",
          "Dragon parley on scorching cliffs",
          "The Knight, Ch. 30",
          ["K30"],
          "Wrenching Thunrolf’s sword into a flaming fissure, Able hurls a hot stone at a winged Muspel dragon whose jaws hold Garsecg’s booming face, buying Pouk’s life.",
        ),
        v(
          "w1-muspel/warped-rock",
          "Sulfurous Crevice",
          "Bent rocky climb carrying Pouk",
          "The Knight, Ch. 30–31",
          ["K30", "K31"],
          "Ripping the iron staple barehanded from Pouk’s boulder, Able and silent Thunrolf haul broken-legged Pouk through an endlessly warped rocky zone beneath Aelfrice’s border.",
        ),
        v(
          "w1-muspel/starlit-rim",
          "Mountain of Fire Rim",
          "Emerging one exact year later",
          "The Knight, Ch. 31",
          ["K31"],
          "Nearly forgetting America and Bold Berthold on the bent ascent, the three emerge into cool starlight and learn one Mythgarthr year to the day passed outside.",
          [{ label: "Exact one-year Muspel shift", hash: "#wizard-knight-timeline?event=wk-k-one-year" }],
        ),
        v(
          "w1-muspel/coastal-sail",
          "Round Tower",
          "Sailing north past Kingsdoom",
          "The Knight, Ch. 31, 34",
          ["K31", "K34"],
          "Descending from the peak to coastal Seagirt, Able sails north with Kerl past Thortower to Forcetti and Duke Marder, four Mythgarthr years after leaving northern Celidon.",
          [{ label: "Baki’s blood-healing at Sheerwall", hash: "#wizard-knight-oaths?item=blood-baki-able" }],
        ),
      ],
    },
    {
      name: curly("Able — Grotto Well, Grengarm & Skai Ascent"),
      major: true,
      tint: "#3d6a49",
      time: curly("Ch. 44, 67–69 · Midsummer to Skai threshold"),
      note: curly("Taught world rank by Kleos exile Sir Michael, Able dives down the Griffin’s subterranean well for Eterne, slays Grengarm aloft before the moon, and rolls inverted into Valfather’s floating castle."),
      refs: src.refs([CITE.K44, CITE.K67, CITE.K68, CITE.K69]),
      visits: [
        v(
          "w1-skai/north-road",
          "Round Tower",
          "Marching north from southern Celidon",
          "The Knight, Ch. 34, 43",
          ["K34", "K43"],
          "After drinking Baki’s Fire Aelf blood at Sheerwall and adopting plain green arms, Able rides north up the War Way away from southern Celidon’s coastal towers.",
        ),
        v(
          "w1-skai/michaels-pool",
          "Michael’s Pool",
          "Four-winged Michael summons Valfather",
          "The Knight, Ch. 44",
          ["K44"],
          "Gylf leads Able to a sunlit glade where Setr’s armory gleams beneath clear water; Kleos knight Sir Michael forces one-eyed Valfather to kneel before sinking into Aelfrice.",
          [{ label: "Sir Michael at the forest pool", hash: "#wizard-knight-timeline?event=wk-k-michael-pool" }],
        ),
        v(
          "w1-skai/aelfrice-toug",
          "Aelfrice Forest",
          "Finding mute Toug in Aelfrice",
          "The Knight, Ch. 67",
          ["K67"],
          "After freeing blind Berthold from Bymir’s farm in Jotunland, Able steps back into Aelfrice woods, hears wind chant both his names, and finds unaged mute Toug.",
        ),
        v(
          "w1-skai/griffin-grotto",
          "Grotto of the Griffin",
          "Carved griffin head and prophecy",
          "The Knight, Ch. 68",
          ["K68"],
          "Emerging through a mountain gorge back to Mythgarthr, Able hears the White Griffin prophesy against Grengarm and learns Disiri silenced Toug until Able wins Eterne.",
          [{ label: "Eterne drawn in the grotto", hash: "#wizard-knight-timeline?event=wk-k-eterne-grotto" }],
        ),
        v(
          "w1-skai/well-dives",
          "Aelfrice Sea",
          "Six dives to Aelfrice well depths",
          "The Knight, Ch. 68",
          ["K68"],
          "Ballasted with stones, Able dives six times down the freezing well into non-suffocating Aelfrice waters and hauls up golden-ringed mail tangled around the dark blade Eterne.",
          [{ label: "Eterne’s custody chain", hash: "#wizard-knight-oaths?item=relic-eterne" }],
        ),
        v(
          "w1-skai/grotto-battle",
          "Grotto of the Griffin",
          "Phantom knights and flame-fingered princess",
          "The Knight, Ch. 68–69",
          ["K68", "K69"],
          "Drawing Eterne summons unworthy phantom knights against erupting Grengarm; Able frees tall flame-fingered Princess Morcaine from the turned altar and gifts Sword Breaker to Toug.",
        ),
        v(
          "w1-skai/alvit-ascent",
          "Valfather’s Castle",
          "Slaying Grengarm and rolling inverted",
          "The Knight, Ch. 69",
          ["K69"],
          "Riding the White Griffin above night clouds, Able kills Grengarm with Eterne, falls, is caught by valkyrie Alvit, swears battle against Winter Giants, and lands on crystal cobbles.",
          [
            { label: "Grengarm slain and Skai ascent", hash: "#wizard-knight-timeline?event=wk-k-grengarm-skai" },
            { label: "Battle oath sealed by Alvit", hash: "#wizard-knight-oaths?item=oath-alvit" },
          ],
        ),
      ],
    },
  ];

  for (const r of routes) r.stops = r.visits.map((x) => x.place);
  return {
    title: "The Knight",
    unit: "book",
    series: TITLE,
    limits: curly("Traces Volume 1’s vertical crossings from America through Aelfrice, Parka’s Cave, Tower of Glas, Kulili’s Abyss, Muspel, Michael’s Pool, and the Grotto well up to Valfather’s six-sided castle."),
    sources: src.list,
    routes,
  };
}

function buildBook02() {
  const src = sourceTable();
  const v = (id, place, label, locator, citeKeys, note, links) => ({
    id,
    place,
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: src.refs(citeKeys.map((k) => CITE[k])),
    ...(links?.length ? { links: links.map((l) => ({ label: curly(l.label), hash: l.hash })) } : {}),
  });

  const routes = [
    {
      name: curly("Able — Twenty Years in Skai & Return"),
      major: true,
      tint: "#6d4e8c",
      time: curly("Ch. 3–5, 24 · Twenty Skai years = under two months"),
      note: curly("Recounted retrospectively after dropping back into Jotunland, Able spends twenty Skai years raiding Old Night, serving at Folkvangr, crossing Modgud’s bridge, drinking at Mimir, and visiting his past self."),
      refs: src.refs([CITE.W03, CITE.W05, CITE.W24, CITE.W27]),
      visits: [
        v(
          "w2-skai/valfather-hall",
          "Valfather’s Castle",
          "Twenty Skai years as Drakoritter",
          "The Wizard, Ch. 3, 5",
          ["W03", "W05"],
          "Presented by Alvit in Valfather’s star-like stronghold, Able fights twenty Skai years while mead dulls earthly memory, earning green-and-gold arms and the flying steed Cloud.",
          [
            { label: "Twenty years aloft in Skai", hash: "#wizard-knight-timeline?event=wk-w-20yr-skai" },
            { label: "Cloud’s custody and recall", hash: "#wizard-knight-oaths?item=relic-cloud" },
          ],
        ),
        v(
          "w2-skai/old-night-raid",
          "Old Night Void",
          "Winter raid and giant’s glove",
          "The Wizard, Ch. 3, 24",
          ["W03", "W24"],
          "Raiding sunless, freezing Old Night beside hammer-wielding Thunor, Able’s band shelters inside a sleeping giant’s five-branched glove and learns to grow to giant height.",
        ),
        v(
          "w2-skai/folkvangr",
          "Folkvangr",
          "The Lady’s wildflower meadow hall",
          "The Wizard, Ch. 3",
          ["W03"],
          "Lent to the Valfather’s youngest daughter, Able lays his sword before the Lady of Folkvangr amid shifting courts, a thousand hives of golden bees, and four chariot cats.",
        ),
        v(
          "w2-skai/bridge-of-swords",
          "Bridge of Swords",
          "Modgud’s razor-edged sky crossing",
          "The Wizard, Ch. 24",
          ["W24"],
          "Riding with Thunor over the gleaming Bridge of Swords, Able faces barefoot, skull-faced giantess Modgud, a guardian he later warns Queen Idnn she too must meet.",
        ),
        v(
          "w2-skai/spring-mimir",
          "Spring Mimir",
          "Memory restored at spring Mimir",
          "The Wizard, Ch. 5",
          ["W05"],
          "Drinking from sacred spring Mimir washes away the Valfather’s numbing mead, restoring Able’s longing for Disiri and opening a backward glimpse down onto mortal shores.",
        ),
        v(
          "w2-skai/bluestone-visit",
          "Bluestone Ruin",
          "Dragon Knight visits boy Able",
          "The Wizard, Ch. 5",
          ["W05"],
          "Through Mimir’s waters Able projects himself across time onto Bluestone Island as the Dragon Knight, silently watching his own younger boy-self drink Mythgarthr water.",
          [{ label: "Dead Drakoritter reading", hash: "#wizard-knight-oaths?item=hyp-dead-drakoritter" }],
        ),
        v(
          "w2-skai/non-power-oath",
          "Valfather’s Castle",
          "Swearing the Valfather’s non-power oath",
          "The Wizard, Ch. 5, 24",
          ["W05", "W24"],
          "Winning leave to descend for Disiri and Ulfa, Able vows never to wield Skai authority in Mythgarthr lest mortals worship him as a rival to Valfather.",
          [{ label: "Valfather’s non-power oath", hash: "#wizard-knight-oaths?item=oath-valfather" }],
        ),
        v(
          "w2-skai/mythgarthr-drop",
          "Grotto of the Griffin",
          "Returning to winter’s northern mountains",
          "The Wizard, Ch. 3, 27",
          ["W03", "W27"],
          "Descending astride Cloud in dragon-crested helm, Able drops into Jotunland’s snowstorm to discover fewer than two mortal months elapsed during his twenty Skai years.",
          [{ label: "Able returns from Skai", hash: "#wizard-knight-timeline?event=wk-w-able-returns" }],
        ),
        v(
          "w2-skai/dream-hills",
          "Dream Meadow",
          "Sunlit Dream hills with Toug",
          "The Wizard, Ch. 5",
          ["W05"],
          "Drawing Toug into fourth-level Dream alongside Cloud and Laemphalt, Able equips him with the white-griffin shield and explains the Valfather oath until Uns walks over the ridge.",
          [{ label: "Party splits at Bymir’s farm", hash: "#wizard-knight-timeline?event=wk-w-utgard-split" }],
        ),
      ],
    },
    {
      name: curly("Able — Room of Lost Love & Glas Rescue"),
      major: false,
      tint: "#3e7789",
      time: curly("Ch. 21–26 · Winter transit & Aelfrice sea battle"),
      note: curly("Entering Thiazi’s Room of Lost Love leads Able past Goldenlawn and Parka’s shore to Mag’s poison scroll; later fog draws him into Aelfrice to rescue Toug’s group and witness Setr’s death."),
      refs: src.refs([CITE.W21, CITE.W22, CITE.W26]),
      visits: [
        v(
          "w2-glas/lost-love-door",
          "Dream Meadow",
          "Heartbeat darkness and restored Goldenlawn",
          "The Wizard, Ch. 21–22",
          ["W21", "W22"],
          "Bargaining with wizard Thiazi, Able leads mad Lady Lynnet through a pale door into heartbeat darkness opening onto Goldenlawn’s marigolds, manticores, and dead kinsfolk.",
          [{ label: "Room of Lost Love bargain", hash: "#wizard-knight-timeline?event=wk-w-lost-love" }],
        ),
        v(
          "w2-glas/parka-breakers",
          "Parka’s Cave",
          "Carrying trembling Mani to Parka",
          "The Wizard, Ch. 22",
          ["W22"],
          "Walking nearly a league down Lady Lis’s sand tunnel carrying frightened Mani, Able kneels before spinning Parka by the surf and strips off mail and Eterne to swim.",
          [{ label: "Thiazi’s alternating boon", hash: "#wizard-knight-oaths?item=oath-thiazi" }],
        ),
        v(
          "w2-glas/mag-scroll",
          "Isle of Glas Roof",
          "Reading Mag’s scroll and memory recovery",
          "The Wizard, Ch. 22",
          ["W22"],
          "Swimming to gem-fine sand beneath a fixed sun, Able meets his mother Mag, reads her poison testament in the heart’s country, recovers Aelfrice childhood memories, and exits the glass tube.",
        ),
        v(
          "w2-glas/fog-descent",
          "Aelfrice Forest",
          "Down pathless slopes in yellowing fog",
          "The Wizard, Ch. 26",
          ["W26"],
          "After Utgard’s battle, freezing mist draws Able, Uri, and Gylf down leagues of giant Aelfrice timber onto bare cliffs overlooking five tiny shapes atop Glas.",
          [{ label: "Sea dragons in Aelfrice", hash: "#wizard-knight-timeline?event=wk-w-sea-dragons" }],
        ),
        v(
          "w2-glas/garsecg-beach",
          "Aelfrice Shore",
          "Garsecg admits he is dragon Setr",
          "The Wizard, Ch. 26",
          ["W26"],
          "On shingle sand below the cliffs, venerable Garsecg embraces Able, openly confesses he is Muspel dragon Setr sired by a Mythgarthr king, and blames white Kulili.",
        ),
        v(
          "w2-glas/phantom-longships",
          "Aelfrice Sea",
          "Eterne summons Sir Hunbalt’s longships",
          "The Wizard, Ch. 26",
          ["W26"],
          "Unsheathing Eterne clears the fog into mirror light and raises bearded spectral rowers aboard embroidered longships; Able cleaves a shark and cries Disiri’s name to halt Kulili.",
        ),
        v(
          "w2-glas/abyss-vision",
          "Kulili’s Abyss",
          "Unspoken vision in dark seabed",
          "The Wizard, Ch. 26",
          ["W26"],
          "Melting underwater into luminous white mist, merciful Kulili guides Able down into the pitch-black seafloor abyss to behold a secret he refuses to write even to Ben.",
        ),
        v(
          "w2-glas/tower-evacuation",
          "Tower of Glas",
          "Rescuing four under seven dragons",
          "The Wizard, Ch. 26",
          ["W26"],
          "While seven multicolored dragons wheel overhead, Able and dead Sir Hunbalt load wounded Toug, Etela, Lynnet, and blind Vil aboard the phantom longship from the tower beach.",
        ),
        v(
          "w2-glas/setr-strangled",
          "Aelfrice Shore",
          "Vil strangles Setr and Garvaon ascends",
          "The Wizard, Ch. 26",
          ["W26"],
          "Back ashore where Svon and Garvaon arrive, Setr kills Garvaon before blind Vil and Etela strangle the dragon with Parka’s bowstring and Alvit lifts Garvaon toward Skai.",
        ),
      ],
    },
    {
      name: curly("Able & Lord Escan — Down to Niflheim"),
      major: true,
      tint: "#8e3c3c",
      time: curly("Ch. 32–36 · Early spring down to high summer"),
      note: curly("Freed from Thortower’s twelfth dungeon by King Arnthor’s sorcery, Able drives Earl Marshal Escan straight down through Aelfrice and Muspel to defy Niflheim’s Most Low God and leaps into summer."),
      refs: src.refs([CITE.W32, CITE.W33, CITE.W34, CITE.W35, CITE.W36]),
      visits: [
        v(
          "w2-nifl/thortower-upper",
          "Thortower Upper Hall",
          "Trial by arms and Red Room",
          "The Wizard, Ch. 32, 35",
          ["W32", "W35"],
          "After defeating undead Loth before Gaynor and Queen Idnn, Able slips out to scout Kingsdoom’s wall ditch on Cloud, is ambushed, and is sentenced below.",
          [{ label: "Trial by arms at Thortower", hash: "#wizard-knight-timeline?event=wk-w-trial-arms" }],
        ),
        v(
          "w2-nifl/level-12",
          "Thortower Level 12",
          "Welded gyves, Org, and stolen sword",
          "The Wizard, Ch. 33–35",
          ["W33", "W34", "W35"],
          "Chained beside silent Org on a buried floor wide as Forcetti after Uri brings a thirsting Ice-Aelf blade, Able is freed when defeated Arnthor snaps his irons by sorcery.",
          [
            { label: "Dungeon sword stolen by Uri", hash: "#wizard-knight-timeline?event=wk-w-dungeon-sword" },
            { label: "Sixth Fate blade custody", hash: "#wizard-knight-oaths?item=relic-sixth-fate" },
          ],
        ),
        v(
          "w2-nifl/aelfrice-stairs",
          "Aelfrice Shore",
          "Railingless stairs past level fifteen",
          "The Wizard, Ch. 35",
          ["W35"],
          "Pricking Lord Escan with the stolen sword, Able frees Lord Colle and marches down uncounted ancient stairs onto twilight shingle beneath starry spring-green Celidon overhead.",
          [{ label: "Descent to World 7", hash: "#wizard-knight-timeline?event=wk-w-down-niflheim" }],
        ),
        v(
          "w2-nifl/crevice-dragon",
          "Sulfurous Crevice",
          "Blinding a rushing Muspel dragon",
          "The Wizard, Ch. 35",
          ["W35"],
          "Entering a choking marble-cliff fissure into Muspel’s scorching dark, Able drives his blade through a roaring fire dragon’s eye as terrified Escan tumbles farther downward.",
        ),
        v(
          "w2-nifl/ice-throne",
          "Niflheim Ice Throne",
          "Defying the seventh world’s low god",
          "The Wizard, Ch. 35",
          ["W35"],
          "Beneath hanging curtains of color-draining ice, Escan kneels while upright Able defies the toad-and-dragon Most Low God; its claim to be Elysion shatters the vault in quakes.",
        ),
        v(
          "w2-nifl/muspel-fire-rain",
          "Muspel Fire Floor",
          "Muspel fire drives the beast away",
          "The Wizard, Ch. 35",
          ["W35"],
          "Ox-sized ice boulders and pouring Muspel fire expose the fleeing creature’s sore-covered back, clearing the scorched stone climb back toward Aelfrice’s shore.",
        ),
        v(
          "w2-nifl/escan-double",
          "Aelfrice Shore",
          "Aelf feast and Escan’s seated double",
          "The Wizard, Ch. 35",
          ["W35"],
          "Forest and sea Aelf bring apples and Disiri’s summons; rising to depart, Able sees a second Escan still seated rapturously by the waves while living Escan whispers he knows.",
          [{ label: "Escan’s rapturous Aelfrice double", hash: "#wizard-knight-oaths?item=claim-escan-double" }],
        ),
        v(
          "w2-nifl/climb-level-12",
          "Thortower Level 12",
          "Ascending buried ruins beneath Thortower",
          "The Wizard, Ch. 35–36",
          ["W35", "W36"],
          "Hauling shaken Escan up the uncounted subterranean steps from Aelfrice’s shore, Able regains the silent twelfth dungeon after half a subjective day below.",
        ),
        v(
          "w2-nifl/summer-kingsdoom",
          "Thortower Upper Hall",
          "Spring leaps straight into high summer",
          "The Wizard, Ch. 36",
          ["W36"],
          "Reaching daylight from early spring, Able and Escan step into high-summer ruined Kingsdoom and ride immediately to break the Osterling siege of Redhall.",
          [{ label: "Fight before Redhall’s gate", hash: "#wizard-knight-timeline?event=wk-w-redhall-gate" }],
        ),
      ],
    },
    {
      name: curly("Art & Disiri — River Battle into Aelfrice"),
      major: false,
      tint: "#4c7559",
      time: curly("Ch. 37–40 · High summer & slow Aelfrice epilogue"),
      note: curly("After King Arnthor swaps Eterne for the Sixth Fate blade and dies victorious on the Greenflood, Able feeds Disiri his blood, discards Setr’s helm, and awaits Michael’s summons in Aelfrice."),
      refs: src.refs([CITE.W37, CITE.W38, CITE.W39, CITE.W40]),
      visits: [
        v(
          "w2-final/south-march",
          "Thortower Upper Hall",
          "Riding south to join King Arnthor",
          "The Wizard, Ch. 37",
          ["W37"],
          "After relieving Redhall and breaking Valfather’s weather oath for Idnn’s women, Able marches south past Forcetti and Thortower with Marder and Beel.",
          [{ label: "Five Fates and three wishes", hash: "#wizard-knight-timeline?event=wk-w-five-fates" }],
        ),
        v(
          "w2-final/burning-camp",
          "Round Tower",
          "Six Fates and the sword swap",
          "The Wizard, Ch. 37–39",
          ["W37", "W38", "W39"],
          "Beneath Burning Mountain, Marder tells the Six Fates, Lothur grants three wishes, and Arnthor returns Eterne in exchange for Uri’s gray-blazing Ice-Aelf sword.",
          [{ label: "Eterne swapped for Sixth Fate", hash: "#wizard-knight-timeline?event=wk-w-sword-swap" }],
        ),
        v(
          "w2-final/greenflood",
          "Greenflood Fords",
          "River Battle, helm visions, blood covenant",
          "The Wizard, Ch. 40",
          ["W40"],
          "Cloud departs to Skai; Able summons two thousand Aelf; Arnthor slays Black Caan and dies; Setr’s helm unveils Ben and bright-shadow Valfather before Art embodies Disiri in blood.",
          [
            { label: "The River Battle at Greenflood", hash: "#wizard-knight-timeline?event=wk-w-river-battle" },
            { label: "Setr’s Old Helm visions", hash: "#wizard-knight-oaths?item=relic-helm" },
            { label: "Art’s blood covenant with Disiri", hash: "#wizard-knight-oaths?item=blood-art-disiri" },
          ],
        ),
        v(
          "w2-final/aelfrice-woods",
          "Aelfrice Forest",
          "Slow-time woods with Disiri and Farvan",
          "The Wizard, Ch. 40",
          ["W40"],
          "Casting Setr’s helm into dawn-lit Greenflood, Art enters Aelfrice with green-eyed Disiri and talking puppy Farvan, watching Wistan knighted and Berthold slay Schildstarr above.",
          [
            { label: "Art signs his letter in Aelfrice", hash: "#wizard-knight-timeline?event=wk-letter" },
            { label: "Disiri’s reflected human form", hash: "#wizard-knight-oaths?item=helm-disiri" },
          ],
        ),
        v(
          "w2-final/kelpie-shallows",
          "Aelfrice Shore",
          "Playing along the kelpie shallows",
          "The Wizard, Ch. 40",
          ["W40"],
          "Beside Aelfrice’s quiet sea where time lingers while mortal seasons race overhead, Art and Disiri play as children while Art finishes writing his two-volume letter to Ben.",
          [{ label: "Valfather as bright shadow", hash: "#wizard-knight-oaths?item=helm-valfather" }],
        ),
        v(
          "w2-final/michael-delivery",
          "Michael’s Pool",
          "Michael finds Art and carries letter",
          "The Wizard, Ch. 40",
          ["W40"],
          "Just as he once sank through the woodland pool seeking Sir Able of the High Heart, Sir Michael finds Art in Aelfrice and arranges delivery of the chronicle to Ben.",
          [{ label: "Berthold seen as Ben in helm", hash: "#wizard-knight-oaths?item=helm-berthold-ben" }],
        ),
        v(
          "w2-final/kleos-call",
          "Kleos Threshold",
          "Recruited for an unnamed great lord",
          "The Wizard, Ch. 40",
          ["W40"],
          "Signing Arthur Ormsby, Art agrees to depart soon with Michael to champion a great lord in need of a knight—permitted to bring Disiri beside him.",
          [{ label: "Unresolved fates at letter’s close", hash: "#wizard-knight-oaths?item=claim-open-endings" }],
        ),
      ],
    },
  ];

  for (const r of routes) r.stops = r.visits.map((x) => x.place);
  return {
    title: "The Wizard",
    unit: "book",
    series: TITLE,
    limits: curly("Follows Volume 2’s twenty-year Skai arc, Dream hills, Room of Lost Love, Aelfrice sea rescue, Thortower’s stairs down to Niflheim, and Art’s closing epilogue from Aelfrice."),
    sources: src.list,
    routes,
  };
}

function buildWorlds(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const geoSrc = sourceTable();
  geoSrc.refs([
    CITE.K_GLOSS, CITE.K01, CITE.K02, CITE.K09, CITE.K21, CITE.K22, CITE.K23, CITE.K24,
    CITE.K27, CITE.K28, CITE.K30, CITE.K31, CITE.K44, CITE.K67, CITE.K68, CITE.K69,
    CITE.W_GLOSS, CITE.W03, CITE.W05, CITE.W22, CITE.W24, CITE.W26, CITE.W33, CITE.W34,
    CITE.W35, CITE.W36, CITE.W40,
  ]);

  const rawScene = K.group(
    drawElysion(),
    drawKleos(),
    drawSkai(),
    drawMythgarthr(),
    drawAelfrice(),
    drawMuspel(),
    drawNiflheim(),
  );
  const scene = tidy(rawScene);

  const geography = {
    chart: "elevation",
    brief: BRIEF,
    horizon: Y.horizon,
    cartouche: [1200, 96],
    allEstimated: true,
    scale: { label: "SEVEN STACKED WORLDS · NOT TO SCALE" },
    axis: {
      x: 46,
      top: 46,
      bottom: 924,
      label: "WORLDS",
      ticks: [
        { y: 74, label: "1 · ELYSION" },
        { y: 146, label: "2 · KLEOS" },
        { y: 248, label: "3 · SKAI" },
        { y: 405, label: "4 · MYTHGARTHR" },
        { y: 585, label: "5 · AELFRICE" },
        { y: 735, label: "6 · MUSPEL" },
        { y: 864, label: "7 · NIFLHEIM" },
      ],
    },
    strata: [
      { top: Y.elyTop, bottom: Y.kleTop, kind: "sky", tint: "#f7eccb" },
      { top: Y.kleTop, bottom: Y.skaTop, kind: "cloud", tint: "#efe3ca" },
      { top: Y.skaTop, bottom: Y.mytTop, kind: "tier", tint: "#dce5ea" },
      { top: Y.mytTop, bottom: Y.aelTop, kind: "ground", tint: "#e5d9bc" },
      { top: Y.aelTop, bottom: Y.musTop, kind: "subterranean", tint: "#c5d3d4" },
      { top: Y.musTop, bottom: Y.nifTop, kind: "subterranean", tint: "#d6a488" },
      { top: Y.nifTop, bottom: Y.bottom, kind: "subterranean", tint: "#c7d4db" },
    ],
    structures: scene.structures,
    lines: scene.lines,
    note: curly(
      "A vertical cutaway of Gene Wolfe’s seven worlds, drawn from Able’s letter and glossaries. Elysion stands unreachable at the zenith above Kleos (one hundredth its infinite measure) and Skai (one ten-thousandth), while outer Old Night borders Skai’s cold flank and America and fourth-level Dream touch Mythgarthr. Time runs faster above and slower below: twenty Skai years equal under two Mythgarthr months, whereas Aelfrice, Muspel, and Niflheim swallow seasons or years. Physical portals—Parka’s Cave, the Tower and Isle of Glas, the Griffin’s well, Michael’s Pool, Thortower’s buried stairs, and the Mountain of Fire crater—join the stack directly; distances and horizontal spacing are schematic.",
    ),
    sources: geoSrc.list,
  };

  const places = {
    settlements: SETTLEMENTS,
    estimates: ESTIMATES,
    titles: TITLES,
    details: DETAILS,
    regions: REGIONS,
  };

  const book01 = buildBook01();
  const book02 = buildBook02();

  const checkErrs = faults({
    id: SHEET_ID,
    name: SHEET_NAME,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages: PASSAGES,
    books: [book01, book02],
  });
  if (checkErrs.length) {
    throw new Error("faults() failed for wizard-knight-worlds:\n  - " + checkErrs.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: SHEET_NAME,
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["books/wk-01.json", "books/wk-02.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), PASSAGES);
  writeCompactJSON(path.join(dir, "books/wk-01.json"), book01);
  writeCompactJSON(path.join(dir, "books/wk-02.json"), book02);
  writeStage(dir, "live");

  return {
    dir,
    spec: path.join(dir, "map.json"),
    structures: geography.structures.length,
    lines: geography.lines.length,
    passages: PASSAGES.length,
    visits: [...book01.routes, ...book02.routes].reduce((n, r) => n + r.visits.length, 0),
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const info = buildWorlds(outBase);
  console.log(
    `Built ${SHEET_ID} -> ${info.dir} (${info.structures} structures, ${info.lines} lines, ${info.passages} passages, ${info.visits} visits)`,
  );
}

module.exports = { buildWorlds };
