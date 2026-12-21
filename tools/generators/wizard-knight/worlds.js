// Illuminated-folio generator for Sheet 2: wizard-knight-worlds (elevation cutaway).
// Full-bleed vertical cosmology (horizon: 958, zero flat strata bars) modeled on the
// atmospheric chiaroscuro and sculpted woodblock craft of beowulf, yggdrasil, and xibalba.
// Paired with continuous single-character protagonist journeys and solo companion arcs.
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

// Six coordinated illuminated-folio pigment families (consistent left-to-right light).
const PAL = {
  // 1. Celestial Gold & Dawn Rose (Elysion & Kleos)
  elyLight: "#fbf3dc",
  elyGold: "#f0da9e",
  elyMist: "#e1c488",
  kleDawn: "#cfa482",
  kleDusk: "#9e7f86",
  // 2. Twilight Slate-Indigo (Skai & Alpine Distance)
  skaiDeep: "#25334a",
  skaiMid: "#364964",
  skaiLow: "#4c627c",
  peakFar: "#657a8c",
  peakMid: "#7d909b",
  peakNear: "#96a4a4",
  cloudLit: "#ebe3d0",
  cloudMid: "#c7c3b8",
  cloudShd: "#8f9aa6",
  // 3. Warm Earth, Norse Timber & Faceted Stone (Mythgarthr)
  timberDk: "#4a3628",
  timberMd: "#6e5037",
  stoneLit: "#dfd3b8",
  stoneMid: "#c3b497",
  stoneShd: "#8e806b",
  stoneDk: "#5d5347",
  hallGlow: "#f9ecc7",
  hillLit: "#9e8e66",
  hillShd: "#7a6c4c",
  // 4. Deep Subterranean Umber Earth (Aelfrice Matrix)
  earthDk: "#2f241d",
  earthMd: "#43342a",
  earthLt: "#574436",
  // 5. Aelfrice Emerald, Sapphire & Fire-Opal
  leafDk: "#355138",
  leafMd: "#4f724a",
  leafLt: "#77985f",
  seaDk: "#203f57",
  seaMd: "#2e5975",
  seaLt: "#4a7a96",
  opalLit: "#f4cd93",
  opalMid: "#df9c6e",
  opalRose: "#b9674c",
  opalGlass: "#8fc0cd",
  // 6. Muspel Obsidian/Ember & Niflheim Glacial Indigo
  basaltDk: "#211614",
  basaltMd: "#34221e",
  basaltLt: "#4c342d",
  lavaDk: "#692519",
  lavaMd: "#9e3d21",
  lavaHi: "#d9762e",
  lavaGlow: "#f5c55d",
  iceVault: "#1a2638",
  iceMid: "#293d56",
  iceFloor: "#9ab6c9",
  iceLit: "#d9eef8",
  iceShd: "#668fa9",
};

// ── PAINTERLY PROCEDURAL ILLUSTRATION HELPERS ────────────────────────────────

// Painterly multi-lobed billowing cloud scroll with undulating mist base (never a flat saucer).
function folioCloud(x, y, w, h, lit = PAL.cloudLit, shd = PAL.cloudShd, seed = 7) {
  const rnd = K.dice(seed);
  const n = Math.max(5, Math.round(w / 28));
  const top = [[x, y + h * 0.08]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const lobe = Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.abs(Math.sin(t * Math.PI * 3.1 + seed)));
    top.push([x + w * t, y - h * lobe * rnd(0.84, 1.16)]);
  }
  top.push([x + w, y + h * 0.06]);
  const bot = [];
  for (let i = n - 1; i >= 1; i--) {
    const t = i / n;
    const sag = Math.sin(t * Math.PI) * h * rnd(0.18, 0.36);
    bot.push([x + w * t, y + sag]);
  }
  const underPts = K.smooth([[x + w * 0.05, y + h * 0.06], ...top.slice(1, -1).map(([px, py]) => [px, py + h * 0.24]), [x + w * 0.95, y + h * 0.06], ...bot], 14, true);
  const topPts = K.smooth([...top, ...bot.map(([px, py]) => [px, py - h * 0.14])], 14, true);
  return K.group(
    K.shape(underPts, "interior", shd),
    K.shape(topPts, "interior", lit),
  );
}

// Sculpted Nordic conifer (layered irregular bough tiers, never lollipop balls).
function pineTree(x, y, { h = 36, w = 16, tint = PAL.leafMd, seed = 11 } = {}) {
  const rnd = K.dice(seed);
  const parts = [
    K.shape([[x - 1.8, y], [x - 1.1, y - h * 0.34], [x + 1.1, y - h * 0.34], [x + 1.8, y]], "foundation", PAL.timberDk),
  ];
  const tiers = 4;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const yb = y - h * (0.18 + t0 * 0.62);
    const yt = y - h * (0.46 + t0 * 0.54);
    const hw = w * 0.5 * (1 - t0 * 0.58) * rnd(0.92, 1.08);
    // Shaded right half & sunlit left half for crisp woodblock depth
    parts.push(
      K.shape(
        [[x, yt], [x + hw * 0.6, (yt + yb) * 0.52], [x + hw, yb], [x, yb + 2.2]],
        "interior",
        K.shade(tint, 0.78),
      ),
      K.shape(
        [[x, yt], [x - hw * 0.55, (yt + yb) * 0.5], [x - hw, yb], [x, yb + 2.2]],
        "interior",
        K.shade(tint, 1.08),
      ),
    );
  }
  return K.group(parts);
}

// Sculpted ancient broadleaf / moss tree (gnarled ribbon trunk + irregular scalloped canopy).
function gnarledTree(x, y, { h = 68, spread = 34, trunk = PAL.timberDk, leaf = PAL.leafMd, seed = 21 } = {}) {
  const rnd = K.dice(seed);
  const spine = K.smooth(
    [
      [x - 3, y],
      [x + rnd(-4, 4), y - h * 0.3],
      [x + rnd(-5, 3), y - h * 0.58],
      [x + rnd(-3, 5), y - h * 0.76],
    ],
    10,
  );
  const bL = K.smooth([spine[Math.floor(spine.length * 0.6)], [x - spread * 0.36, y - h * 0.72], [x - spread * 0.62, y - h * 0.82]], 10);
  const bR = K.smooth([spine[Math.floor(spine.length * 0.65)], [x + spread * 0.34, y - h * 0.7], [x + spread * 0.58, y - h * 0.8]], 10);

  const puff = (cx, cy, rx, ry, t, s) =>
    K.shape(K.rough(K.ring(cx, cy, rx, ry, 10), { amp: Math.min(rx, ry) * 0.24, seed: s, levels: 1 }), "interior", t);

  return K.group(
    // Back shadow foliage mass
    puff(x + spread * 0.36, y - h * 0.78, spread * 0.44, h * 0.22, K.shade(leaf, 0.74), seed + 1),
    puff(x - spread * 0.34, y - h * 0.8, spread * 0.46, h * 0.23, K.shade(leaf, 0.82), seed + 2),
    // Gnarled trunk & main boughs
    K.shape(K.ribbon(spine, Math.max(5.5, h * 0.11), Math.max(2.6, h * 0.045)), "foundation", trunk),
    K.shape(K.ribbon(bL, 3.6, 1.4), "foundation", trunk),
    K.shape(K.ribbon(bR, 3.4, 1.4), "foundation", trunk),
    // Layered mid & sunlit crown masses
    puff(x, y - h * 0.88, spread * 0.52, h * 0.24, leaf, seed + 3),
    puff(x - spread * 0.22, y - h * 0.9, spread * 0.34, h * 0.16, K.shade(leaf, 1.18), seed + 4),
    puff(x + spread * 0.18, y - h * 0.84, spread * 0.32, h * 0.15, K.shade(leaf, 0.94), seed + 5),
  );
}

// Sculpted tiny 4-point celestial star sparkle for Skai twilight sky.
function starGlint(x, y, r = 3.2, tint = PAL.elyGold) {
  return K.shape(
    [
      [x, y - r], [x + r * 0.24, y - r * 0.24], [x + r, y], [x + r * 0.24, y + r * 0.24],
      [x, y + r], [x - r * 0.24, y + r * 0.24], [x - r, y], [x - r * 0.24, y - r * 0.24],
    ],
    "interior",
    tint,
  );
}

// ── FULL-BLEED ATMOSPHERE & GEOLOGICAL BACKDROP (horizon = 958, zero strata!) ─
function drawBackdrop() {
  const parts = [];
  // 0. Base full-canvas deep obsidian-indigo backdrop inside neatline
  parts.push(K.shape(K.box(12, 12, 1376, 936), "foundation", PAL.skaiDeep));

  // 1. World 1 & 2 · Sweeping Elysion golden zenith & Kleos dawn-rose sky ribbons
  const elyCurve1 = K.smooth([[12, 92], [320, 78], [620, 96], [960, 82], [1388, 94]], 40);
  const elyCurve2 = K.smooth([[12, 140], [340, 126], [680, 144], [1020, 132], [1388, 146]], 40);
  const kleCurve = K.smooth([[12, 192], [360, 178], [720, 196], [1080, 182], [1388, 198]], 40);
  const skaiBand1 = K.smooth([[12, 248], [380, 232], [740, 252], [1120, 236], [1388, 250]], 40);
  const skaiBand2 = K.smooth([[12, 330], [360, 314], [740, 336], [1100, 318], [1388, 334]], 40);

  parts.push(
    // Full twilight lower Skai sky wash
    K.shape([[12, 176], ...skaiBand2, [1388, 456], [12, 456]], "interior", PAL.skaiLow),
    K.shape([[12, 176], ...skaiBand1, [1388, 176]], "interior", PAL.skaiMid),
    // Kleos dusk-rose into warm dawn-ochre transition
    K.shape([[12, 118], ...kleCurve, [1388, 118]], "interior", PAL.kleDusk),
    K.shape([[12, 74], ...elyCurve2, [1388, 74]], "interior", PAL.kleDawn),
    // Elysion golden celestial vault
    K.shape([[12, 12], [1388, 12], ...elyCurve1.slice().reverse()], "interior", PAL.elyMist),
    // Luminous arched celestial halos centered at x = 586 (cleanly left of cartouche)
    K.shape(K.arc(586, 102, 460, 88, 180, 360, 24).concat([[1046, 102], [126, 102]]), "interior", PAL.elyGold),
    K.shape(K.arc(586, 102, 316, 76, 180, 360, 20).concat([[902, 102], [270, 102]]), "interior", PAL.elyLight),
    K.shape(K.arc(586, 98, 176, 56, 180, 360, 18).concat([[762, 98], [410, 98]]), "glass", PAL.elyLight),
  );

  // Delicate engraved celestial light rays (fine gold filigree lines, never chunky wagon-wheel wedges!)
  const sx = 586, sy = 44;
  for (let i = 0; i < 17; i++) {
    const deg = 8 + i * 10.25;
    const r0 = 18;
    const r1 = i % 2 === 0 ? 198 : 132;
    const a = K.rad(deg);
    parts.push(
      K.stroke(
        [
          [sx + Math.cos(a) * r0, sy + Math.sin(a) * r0 * 0.32],
          [sx + Math.cos(a) * r1, Math.min(100, sy + Math.sin(a) * r1 * 0.32)],
        ],
        "scaffold",
        PAL.elyMist,
      ),
    );
  }
  parts.push(
    // Soft glowing sun disc with inner luminous corona
    K.shape(K.ring(sx, sy, 22, 16, 18), "glass", PAL.elyGold),
    K.shape(K.ring(sx, sy, 13, 13, 16), "interior", PAL.elyGold),
    K.shape(K.ring(sx, sy, 8.5, 8.5, 14), "interior", PAL.elyLight),
    // Soft upper celestial vapor wisps framing Elysion
    folioCloud(140, 96, 168, 14, PAL.elyLight, PAL.elyGold, 3),
    folioCloud(826, 98, 164, 14, PAL.elyLight, PAL.elyGold, 4),
    starGlint(432, 36, 3.0, PAL.elyLight),
    starGlint(482, 26, 2.4, PAL.elyLight),
    starGlint(694, 28, 2.5, PAL.elyLight),
    starGlint(746, 38, 3.0, PAL.elyLight),
  );

  // Scattered twilight stars across Skai's indigo heavens (beowulf-inspired sparkle)
  const stars = [
    [172, 198, 2.8], [246, 208, 2.2], [316, 196, 3.0], [452, 206, 2.5], [516, 198, 2.9],
    [712, 202, 2.4], [786, 212, 3.2], [878, 198, 2.5], [964, 210, 3.0], [1048, 204, 2.4],
    [1146, 214, 2.8], [1238, 204, 3.1], [1328, 222, 2.5], [1352, 258, 2.1], [478, 246, 2.1],
    [744, 242, 2.2], [946, 244, 2.0], [1192, 242, 2.4],
  ];
  for (const [tx, ty, tr] of stars) parts.push(starGlint(tx, ty, tr));

  // 2. Layered atmospheric mountain horizon silhouettes behind Mythgarthr (beowulf palette!)
  const farPeaks = [
    [12, 396], [110, 368], [210, 376], [308, 356], [412, 366], [496, 336],
    [572, 344], [646, 326], [732, 356], [834, 338], [932, 358], [1036, 336],
    [1132, 354], [1246, 328], [1338, 354], [1388, 372], [1388, 456], [12, 456],
  ];
  const midPeaks = [
    [12, 412], [148, 386], [264, 398], [390, 382], [496, 362], [584, 372],
    [682, 356], [788, 376], [892, 364], [998, 382], [1114, 370], [1222, 352],
    [1318, 378], [1388, 394], [1388, 464], [12, 464],
  ];
  parts.push(
    K.shape(farPeaks, "interior", PAL.peakFar),
    K.shape(midPeaks, "interior", PAL.peakMid),
  );

  // 3. Deep Subterranean Geological Matrix (World 5 Aelfrice -> World 6 Muspel -> World 7 Niflheim)
  const earthTop = K.smooth(
    [[12, 476], [160, 492], [380, 488], [620, 498], [880, 492], [1120, 496], [1388, 482]],
    40,
  );
  const musCrust = K.smooth(
    [[12, 666], [220, 676], [460, 668], [720, 678], [980, 668], [1220, 674], [1388, 664]],
    40,
  );
  const nifCrust = K.smooth(
    [[12, 804], [240, 814], [520, 806], [820, 816], [1100, 808], [1388, 814]],
    40,
  );
  parts.push(
    // Aelfrice rich umber subterranean bedrock (beowulf earth!)
    K.shape([...earthTop, [1388, 682], [12, 682]], "foundation", PAL.earthMd, "diagonal"),
    // Subtle angled geological strata cleavage facets in Aelfrice earth
    K.shape([[12, 520], [150, 512], [148, 668], [12, 674]], "foundation", PAL.earthDk),
    K.shape([[590, 502], [894, 504], [890, 668], [588, 668]], "foundation", PAL.earthLt, "diagonal"),
    K.shape([[1128, 496], [1388, 488], [1388, 676], [1128, 676]], "foundation", PAL.earthDk, "cross"),
    // Muspel dark obsidian-basalt crust
    K.shape([...musCrust, [1388, 818], [12, 818]], "foundation", PAL.basaltDk),
    K.shape([[12, 672], [154, 678], [150, 812], [12, 812]], "foundation", PAL.basaltMd, "diagonal"),
    // Niflheim deep glacial indigo cavern backdrop
    K.shape([...nifCrust, [1388, 948], [12, 948]], "foundation", PAL.iceVault),
    K.shape([[12, 812], [1388, 816], [1388, 886], [12, 882]], "interior", PAL.iceMid),
  );

  return K.group(parts);
}

// ── WORLD 2 · KLEOS (y = 104..186) ──────────────────────────────────────────
function drawKleos() {
  const parts = [];

  // Soft sunlit Kleos cloud terraces flanking Parka and Michael
  parts.push(
    folioCloud(146, 174, 108, 16, PAL.elyLight, PAL.kleDusk, 11),
    folioCloud(242, 180, 198, 18, PAL.elyLight, PAL.kleDawn, 12),
    folioCloud(456, 176, 112, 14, PAL.cloudLit, PAL.kleDusk, 13),
    folioCloud(576, 180, 304, 18, PAL.elyLight, PAL.kleDawn, 14),
    folioCloud(892, 176, 106, 15, PAL.cloudLit, PAL.kleDusk, 15),
  );

  // Parka's Classical Fate-Loom Peristyle (x = 272..412)
  parts.push(
    K.shape(K.box(274, 166, 136, 9), "masonry", PAL.stoneLit),
    K.shape(K.box(282, 160, 120, 6), "masonry", PAL.stoneMid),
    K.shape(K.box(286, 132, 112, 28), "cutaway", PAL.hallGlow),
    K.arcade(286, 132, 112, 28, 4, { tint: PAL.stoneLit, open: PAL.hallGlow, style: "round" }),
    // Sculpted pedimented marble roof with sunlit/shaded slope
    K.shape([[278, 132], [342, 117], [406, 132]], "masonry", PAL.stoneLit),
    K.shape([[342, 117], [406, 132], [342, 132]], "masonry", PAL.stoneMid),
    K.shape([[288, 130], [342, 121], [396, 130]], "interior", PAL.elyGold),
    // Parka spinning living fate-thread + white seabirds
    F.person(342, 160, { pose: "sit", dress: "robe", tint: PAL.timberMd, plain: true, scale: 1.0 }),
    K.shape([[352, 150], [357, 139], [362, 151]], "interior", PAL.lavaGlow),
    F.flock(342, 114, { n: 5, w: 72, h: 12, seed: 31 }),
    // Parka's living fate-thread descending smoothly into Parka's Cave on Bluestone Cliff
    K.line([[338, 162], [302, 232], [238, 344], [198, 448]], 0.85, "thread"),
    K.line([[346, 162], [316, 236], [250, 348], [206, 450]], 0.65, "thread", 1.5),
  );

  // Kleos Threshold — Michael's Domed Sanctuary (x = 598..856)
  parts.push(
    K.shape(K.box(600, 166, 256, 9), "masonry", PAL.stoneLit),
    K.shape(K.box(616, 160, 224, 6), "masonry", PAL.stoneMid),
    K.shape(K.box(626, 128, 204, 32), "cutaway", PAL.hallGlow),
    K.arcade(626, 128, 204, 32, 6, { tint: PAL.stoneLit, open: PAL.hallGlow, style: "round" }),
    // Faceted golden dome (left lit, right shaded)
    K.shape(K.arc(728, 128, 72, 24, 180, 360, 14).concat([[800, 128], [656, 128]]), "roof", PAL.elyGold),
    K.shape(K.arc(728, 128, 72, 24, 270, 360, 8).concat([[800, 128], [728, 128]]), "interior", PAL.elyMist),
    K.shape([[726, 104], [728, 96], [730, 104]], "metal", PAL.elyGold),
    // Twin golden standards
    K.line([[608, 166], [608, 124]], 0.9),
    K.shape([[608, 124], [625, 128], [608, 134]], "interior", PAL.lavaGlow),
    K.line([[848, 166], [848, 124]], 0.9),
    K.shape([[848, 124], [865, 128], [848, 134]], "interior", PAL.lavaGlow),
    // Four-winged celestial knight Sir Michael
    K.place(
      K.group(
        K.shape([[-2, -13], [-20, -28], [-30, -20], [-22, -10], [-4, -8]], "interior", PAL.elyLight),
        K.shape([[2, -13], [20, -28], [30, -20], [22, -10], [4, -8]], "interior", PAL.elyLight),
        K.shape([[-2, -8], [-17, -4], [-14, 3], [-3, -2]], "interior", PAL.elyGold),
        K.shape([[2, -8], [17, -4], [14, 3], [3, -2]], "interior", PAL.elyGold),
        F.person(0, 0, { pose: "stand", dress: "robe", tint: PAL.stoneLit, plain: true }),
      ),
      728,
      160,
      { scale: 1.05 },
    ),
    K.line([[728, 166], [748, 304], [748, 438]], 0.65, "guide"),
  );

  return K.group(parts);
}

// ── WORLD 3 · SKAI (y = 186..328) ───────────────────────────────────────────
function drawSkai() {
  const parts = [];

  // 1. Old Night Void (storm clouds & jagged faceted ice crags hiding the Giant's Glove)
  parts.push(
    folioCloud(136, 230, 118, 18, PAL.peakFar, PAL.skaiDeep, 21),
    folioCloud(144, 298, 122, 16, PAL.cloudShd, PAL.skaiMid, 22),
    // Faceted glacier crag (lit left plane, shadowed right plane)
    K.shape([[146, 294], [168, 246], [194, 220], [194, 294]], "masonry", PAL.peakMid),
    K.shape([[194, 220], [220, 256], [244, 236], [254, 294], [194, 294]], "foundation", PAL.skaiMid, "diagonal"),
    // Five-fingered Winter Giant's glove ridge tucked in dark twilight shadow
    K.shape(
      [[166, 294], [166, 268], [171, 257], [176, 268], [181, 253], [186, 268], [191, 260], [196, 294]],
      "foundation",
      PAL.skaiDeep,
    ),
  );

  // 2. Folkvangr — Heorot-Grade Norse Timber Mead-Hall (x = 278..454)
  const fx = 366, fy = 282;
  parts.push(
    folioCloud(266, 302, 204, 18, PAL.cloudLit, PAL.cloudShd, 23),
    // Wildflower meadow ledge
    K.shape([[278, 286], [312, 278], [420, 278], [454, 286], [444, 296], [288, 296]], "interior", PAL.leafLt),
    K.shape([[288, 288], [444, 288], [440, 296], [292, 296]], "interior", PAL.leafMd),
    // Stone plinth & warm illuminated cutaway hall (Heorot style!)
    K.shape(K.box(294, fy - 4, 144, 6), "masonry", PAL.stoneShd),
    K.shape(K.box(298, fy - 38, 136, 34), "cutaway", PAL.hallGlow),
    // Timber posts dividing the glowing hall
    [304, 336, 366, 396, 428].map((px) => K.shape(K.box(px - 2.2, fy - 38, 4.4, 34), "foundation", PAL.timberMd)),
    // Sweeping dark Norse curved shingle roof with carved gable dragon-finials
    K.shape(
      [[286, fy - 38], [304, fy - 64], [428, fy - 64], [446, fy - 38]],
      "roof",
      PAL.timberDk,
    ),
    K.shape(K.box(296, fy - 66, 140, 4), "masonry", PAL.elyGold),
    // Antler / dragon-prow finials at both gables
    K.shape([[298, fy - 64], [286, fy - 76], [292, fy - 77], [302, fy - 64]], "metal", PAL.elyGold),
    K.shape([[434, fy - 64], [446, fy - 76], [440, fy - 77], [430, fy - 64]], "metal", PAL.elyGold),
    // Gilded diamond frieze across the dark roof (direct homage to beowulf's Heorot!)
    K.times(11, (i) => {
      const dx = 310 + i * 11.2;
      return K.shape([[dx, fy - 53], [dx + 4, fy - 49], [dx, fy - 45], [dx - 4, fy - 49]], "interior", PAL.elyGold);
    }),
    // Row of round painted Norse shields along the eaves
    K.times(10, (i) => K.shape(K.ring(306 + i * 13.2, fy - 38, 3.6, 3.6, 8), "metal", i % 2 ? PAL.lavaMd : PAL.elyGold)),
    // Crowned Lady of Folkvangr, golden beehives, and four hearth cats
    F.person(352, fy - 4, { pose: "stand", dress: "gown", tint: PAL.leafMd, hat: "crown", plain: true, scale: 0.96 }),
    [314, 322, 412, 420].map((bx) =>
      K.shape(K.arc(bx, fy - 4, 3.6, 5.4, 180, 360, 6).concat([[bx + 3.6, fy - 4], [bx - 3.6, fy - 4]]), "metal", PAL.elyGold),
    ),
    [374, 382, 390, 398].map((cx) =>
      K.shape([[cx - 2.6, fy - 4], [cx - 2, fy - 8], [cx, fy - 9], [cx + 2.4, fy - 8], [cx + 2.8, fy - 4]], "foundation", PAL.timberDk),
    ),
  );

  // 3. Valfather's True Six-Sided Floating Sky-Citadel (centerpiece of Skai, x = 508..728)
  const vx = 615, vy = 264;
  parts.push(
    folioCloud(488, 306, 256, 20, PAL.cloudLit, PAL.cloudShd, 24),
    // Sculpted faceted hexagonal sky-plinth hovering above clouds (NO cartoon bottom triangles!)
    K.shape([[vx - 88, vy + 2], [vx - 44, vy + 10], [vx + 44, vy + 10], [vx + 88, vy + 2], [vx + 64, vy + 20], [vx, vy + 26], [vx - 64, vy + 20]], "masonry", PAL.stoneShd),
    K.shape([[vx - 88, vy + 2], [vx - 44, vy + 10], [vx - 34, vy + 22], [vx - 64, vy + 20]], "masonry", PAL.stoneMid),
    K.shape([[vx + 44, vy + 10], [vx + 88, vy + 2], [vx + 64, vy + 20], [vx + 34, vy + 22]], "foundation", PAL.stoneDk),
    // Three-plane faceted hexagonal curtain walls (left sunlit, center mid, right shadow)
    K.shape([[vx - 82, vy + 2], [vx - 82, vy - 34], [vx - 42, vy - 28], [vx - 42, vy + 8]], "masonry", PAL.stoneLit),
    K.shape([[vx - 42, vy + 8], [vx - 42, vy - 32], [vx + 42, vy - 32], [vx + 42, vy + 8]], "masonry", PAL.stoneMid),
    K.shape([[vx + 42, vy + 8], [vx + 42, vy - 28], [vx + 82, vy - 34], [vx + 82, vy + 2]], "masonry", PAL.stoneShd),
    // Glowing amber lancet windows along all three curtain planes
    [-66, -54, -24, 24, 54, 66].map((dx) =>
      K.shape(K.opening(vx + dx - 3, vy - 22, 6, 14, "pointed"), "interior", PAL.lavaGlow),
    ),
    // Crenellated sky-battlements
    K.battlement(vx - 82, vy - 34, 40, { h: 5, n: 5, tint: PAL.stoneLit }),
    K.battlement(vx - 42, vy - 32, 84, { h: 5, n: 8, tint: PAL.stoneMid }),
    K.battlement(vx + 42, vy - 34, 40, { h: 5, n: 5, tint: PAL.stoneShd }),
    // Flanking hexagonal corner watchtowers with faceted conical roofs
    K.shape([[vx - 74, vy + 2], [vx - 74, vy - 56], [vx - 62, vy - 56], [vx - 62, vy + 4]], "masonry", PAL.stoneLit),
    K.shape([[vx - 62, vy + 4], [vx - 62, vy - 56], [vx - 52, vy - 56], [vx - 52, vy + 6]], "masonry", PAL.stoneShd),
    K.shape([[vx - 77, vy - 56], [vx - 63, vy - 78], [vx - 49, vy - 56]], "roof", PAL.skaiDeep),
    K.shape([[vx + 52, vy + 6], [vx + 52, vy - 56], [vx + 62, vy - 56], [vx + 62, vy + 4]], "masonry", PAL.stoneMid),
    K.shape([[vx + 62, vy + 4], [vx + 62, vy - 56], [vx + 74, vy - 56], [vx + 74, vy + 2]], "foundation", PAL.stoneDk),
    K.shape([[vx + 49, vy - 56], [vx + 63, vy - 78], [vx + 77, vy - 56]], "roof", PAL.skaiDeep),
    // Central monumental faceted hexagonal high keep & spire
    K.shape([[vx - 24, vy + 8], [vx - 24, vy - 66], [vx - 8, vy - 66], [vx - 8, vy + 8]], "masonry", PAL.stoneLit),
    K.shape([[vx - 8, vy + 8], [vx - 8, vy - 66], [vx + 8, vy - 66], [vx + 8, vy + 8]], "masonry", PAL.stoneMid),
    K.shape([[vx + 8, vy + 8], [vx + 8, vy - 66], [vx + 24, vy - 66], [vx + 24, vy + 8]], "masonry", PAL.stoneShd),
    K.shape([[vx - 28, vy - 66], [vx, vy - 98], [vx + 28, vy - 66]], "roof", PAL.skaiMid),
    K.shape([[vx, vy - 98], [vx + 28, vy - 66], [vx, vy - 66]], "roof", PAL.skaiDeep),
    // Illuminated throne gateway & crimson pennants
    K.shape(K.opening(vx - 9, vy - 18, 18, 26, "pointed"), "cutaway", PAL.hallGlow),
    [-63, 0, 63].map((dx) => {
      const topY = dx === 0 ? vy - 98 : vy - 78;
      return [
        K.line([[vx + dx, topY], [vx + dx, topY - 12]], 0.8),
        K.shape([[vx + dx, topY - 12], [vx + dx + 13, topY - 9], [vx + dx, topY - 5]], "interior", PAL.lavaMd),
      ];
    }),
    // Valfather standing in gate & Able riding horned Cloud on cloudbank
    F.person(vx + 2, vy + 8, { pose: "hold", hold: "spear", hat: "brim", plain: true, scale: 0.9 }),
    folioCloud(520, 304, 184, 12, PAL.elyLight, PAL.cloudMid, 25),
    F.rider(716, 294, { gait: "gallop", horseTint: PAL.elyLight, saddle: PAL.lavaMd, hold: "spear", plain: true, scale: 0.92, flip: true }),
  );

  // 4. Bridge of Swords — High-Arched Forged-Steel Gothic Span (x = 766..952)
  const brTop = K.smooth([[768, 286], [812, 264], [858, 256], [904, 264], [948, 286]], 12);
  parts.push(
    folioCloud(748, 304, 206, 15, PAL.cloudLit, PAL.cloudShd, 26),
    K.shape([...brTop, [948, 294], [912, 294], [898, 276], [876, 274], [864, 294], [852, 294], [840, 274], [818, 276], [804, 294], [768, 294]], "masonry", PAL.stoneMid),
    K.shape(K.ribbon(brTop, 4.5, 4.5), "metal", PAL.opalGlass),
    // Gleaming vertical sword-blade parapet along arch crest
    K.times(13, (i) => {
      const t = (i + 0.5) / 13;
      const bx = 774 + t * 168;
      const by = 285 - 29 * Math.sin(t * Math.PI);
      return K.shape([[bx - 1.5, by], [bx, by - 9], [bx + 1.5, by]], "metal", PAL.iceLit);
    }),
    F.person(858, 254, { pose: "spread", dress: "robe", tint: PAL.elyLight, plain: true, scale: 0.92 }),
    F.person(816, 261, { pose: "walk", hold: "sword", hat: "helmet", plain: true, scale: 0.9 }),
    F.person(798, 266, { pose: "walk", hold: "staff", plain: true, scale: 0.86 }),
  );

  // 5. Spring Mimir & Eastern Skai Crag with Gnarled Ash Tree + Horned Mare Cloud
  parts.push(
    folioCloud(968, 304, 224, 17, PAL.cloudLit, PAL.cloudShd, 27),
    // Sculpted dark twilight crag shelf
    K.shape([[984, 288], [1024, 274], [1132, 274], [1174, 288], [1162, 300], [992, 300]], "masonry", PAL.stoneShd),
    K.shape([[984, 288], [1024, 274], [1082, 274], [1072, 296], [992, 300]], "masonry", PAL.stoneMid),
    // Mirror reflection pool with subtle golden Mimir eye-glint (homage to yggdrasil!)
    K.shape(K.ring(1065, 280, 28, 7.5, 16), "water", PAL.seaLt),
    K.shape(K.ring(1065, 280, 7, 3.2, 10), "interior", PAL.elyGold),
    K.shape(K.ring(1065, 280, 2.2, 2.2, 8), "foundation", PAL.skaiDeep),
    // Gnarled Norse ash tree shading the spring
    gnarledTree(1134, 282, { h: 56, spread: 28, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 57 }),
    F.person(1026, 280, { pose: "kneel", plain: true, scale: 0.9 }),
    // Horned mare Cloud leaping over eastern twilight cloud banks
    folioCloud(1206, 296, 152, 14, PAL.cloudLit, PAL.cloudShd, 28),
    folioCloud(1224, 264, 126, 12, PAL.elyLight, PAL.cloudMid, 29),
    F.horse(1270, 264, { gait: "gallop", tint: PAL.elyLight, saddle: PAL.leafMd, scale: 1.02, flip: true }),
    K.shape([[1256, 241], [1248, 234], [1258, 243]], "metal", PAL.elyGold),
  );

  return K.group(parts);
}

// ── WORLD 4 · MYTHGARTHR (y = 324..506) ─────────────────────────────────────
function drawMythgarthr() {
  const parts = [];

  // 1. Far-left misty America downs & lakeside cabin bleeding smoothly to left neatline (x = 12..168)
  const downsTop = K.smooth([[12, 388], [52, 392], [84, 372], [122, 366], [156, 386], [168, 448]], 14);
  parts.push(
    folioCloud(18, 396, 142, 14, PAL.cloudLit, PAL.peakNear, 41),
    K.ground(downsTop, 452, { tint: PAL.hillLit, hatch: null, kind: "interior" }),
    K.shape([[12, 446], [164, 446], [164, 502], [12, 502]], "foundation", PAL.earthMd, "diagonal"),
    B.house(104, 372, { w: 28, floors: 1, floor: 16, stuff: "timber", tint: PAL.stoneLit, roofTint: PAL.timberDk, scale: 0.86 }),
    gnarledTree(138, 376, { h: 34, spread: 16, trunk: PAL.elyLight, leaf: PAL.leafLt, seed: 42 }),
    F.person(150, 384, { pose: "walk", hold: "staff", plain: true, scale: 0.76 }),
  );

  // 2. Deep Storm-Blue Western Sea & High-Prowed Western Trader (x = 148..466, y = 446..504)
  parts.push(
    K.shape([[148, 446], [464, 446], [464, 504], [148, 504]], "water", PAL.seaMd, "wave"),
    // Sculpted layered sea swell crests
    K.shape([[154, 446], [456, 446], [456, 458], [154, 458]], "water", PAL.seaLt),
    F.ship(284, 448, { scale: 0.68, sails: true, tint: PAL.timberMd, canvas: PAL.elyLight, flag: PAL.lavaMd }),
    F.person(316, 466, { pose: "run", plain: true, scale: 0.64 }),
    F.fish(328, 480, { tint: PAL.seaDk, scale: 0.7 }),
  );

  // 3. Bluestone Faceted Sea-Cliff, Ruined Tower & Illuminated Parka's Cave (x = 160..248)
  const blueTop = K.smooth([[160, 452], [176, 422], [198, 406], [222, 406], [238, 428], [248, 452]], 10);
  parts.push(
    K.ground(blueTop, 500, { tint: PAL.peakFar, hatch: "diagonal", kind: "foundation" }),
    // Sunlit left cliff plane vs shadowed sea face
    K.shape([[164, 448], [180, 422], [202, 408], [202, 496], [164, 496]], "masonry", PAL.peakMid),
    B.tower(208, 408, { w: 22, h: 42, top: "ruin", stuff: "stone", tint: PAL.stoneMid, gate: true, lit: false, windows: 1 }),
    F.person(189, 412, { pose: "stand", plain: true, scale: 0.72 }),
    F.rider(228, 416, { gait: "stand", horseTint: PAL.timberDk, saddle: PAL.leafDk, hold: "spear", plain: true, scale: 0.72, flip: true }),
    // Illuminated vaulted Parka's Cave carved straight into the dark blue sea-cliff
    K.shape(K.opening(174, 450, 48, 24, "vault"), "cutaway", PAL.hallGlow),
    K.shape([[206, 470], [224, 470], [226, 514], [208, 514]], "foundation", PAL.earthDk),
    F.person(192, 472, { pose: "sit", dress: "robe", tint: PAL.timberMd, plain: true, scale: 0.72 }),
  );

  // 4. Isle of Glas Roof Garden Skerry (x = 340..428, y = 418..456)
  parts.push(
    K.shape([[340, 448], [352, 434], [414, 434], [428, 448], [418, 456], [348, 456]], "interior", PAL.leafMd),
    K.shape([[348, 444], [356, 434], [412, 434], [420, 444]], "interior", PAL.leafLt),
    pineTree(356, 438, { h: 24, w: 12, tint: PAL.leafDk, seed: 61 }),
    gnarledTree(398, 438, { h: 28, spread: 16, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 62 }),
    pineTree(414, 440, { h: 20, w: 10, tint: PAL.leafMd, seed: 63 }),
    K.shape(K.ring(378, 442, 11, 4.5, 12), "water", PAL.seaLt),
    K.shape([[368, 440], [369, 430], [372, 430], [373, 440]], "interior", PAL.elyLight),
  );

  // 5. Dream Meadow (luminous mist-ringed pastoral hill, x = 454..544)
  parts.push(
    folioCloud(452, 412, 98, 12, PAL.elyLight, PAL.cloudMid, 70),
    K.shape([[460, 398], [486, 384], [520, 384], [542, 398], [534, 408], [468, 408]], "interior", PAL.leafLt),
    pineTree(470, 396, { h: 24, w: 9, tint: PAL.leafMd, seed: 71 }),
    pineTree(530, 396, { h: 22, w: 9, tint: PAL.leafMd, seed: 72 }),
    F.horse(488, 394, { gait: "stand", tint: PAL.elyLight, scale: 0.72 }),
    F.person(506, 394, { pose: "stand", plain: true, scale: 0.72 }),
    F.person(516, 394, { pose: "stand", plain: true, scale: 0.65, flip: true }),
  );

  // 6. Celidon Highlands, Sculpted Stone Griffin Grotto & Aerial Duel (x = 458..1098)
  const mainLand = K.smooth(
    [
      [458, 448], [532, 444], [568, 404], [596, 368], [622, 348], [652, 370], [686, 416],
      [718, 444], [890, 446], [1048, 446], [1096, 448],
    ],
    16,
  );
  parts.push(
    K.ground(mainLand, 502, { tint: PAL.hillLit, hatch: "diagonal", kind: "masonry" }),
    // Shaded eastern slope facet of Celidon ridge for sculptural volume
    K.shape([[622, 348], [652, 370], [686, 416], [718, 444], [718, 500], [622, 500]], "masonry", PAL.hillShd),
    K.shape([[594, 370], [622, 348], [648, 368], [634, 376], [622, 368], [608, 378]], "interior", PAL.elyLight),
    // Sculpted Stone Griffin-Head Cliff Sanctuary
    K.shape([[586, 446], [588, 400], [608, 384], [636, 386], [652, 404], [654, 446]], "masonry", PAL.stoneMid),
    K.shape([[622, 385], [636, 386], [652, 404], [654, 446], [622, 446]], "masonry", PAL.stoneShd),
    K.shape([[588, 402], [569, 412], [576, 426], [588, 420]], "masonry", PAL.stoneLit), // hooked eagle beak
    K.shape([[602, 386], [609, 372], [618, 385]], "masonry", PAL.stoneLit),
    K.shape([[626, 386], [635, 373], [642, 388]], "masonry", PAL.stoneShd),
    // Glowing recessed sanctuary chamber & twin daylight shafts onto the altar
    K.shape(K.opening(596, 406, 44, 40, "vault"), "cutaway", PAL.hallGlow),
    K.shape([[604, 396], [612, 396], [621, 434], [611, 434]], "glass", PAL.elyGold),
    K.shape([[624, 396], [632, 396], [629, 434], [621, 434]], "glass", PAL.elyGold),
    F.altar(622, 444, { w: 18, scale: 0.85, tint: PAL.stoneMid, cloth: PAL.lavaMd }),
    // Deep sapphire vertical well plunging cleanly into Aelfrice
    K.shape([[570, 438], [604, 438], [604, 450], [570, 450]], "water", PAL.seaLt),
    K.shape([[608, 444], [628, 444], [628, 506], [608, 506]], "water", PAL.seaMd),
    K.line([[608, 446], [608, 508]], 0.9, "wall"),
    K.line([[628, 446], [628, 508]], 0.9, "wall"),
  );

  // Expressive sculpted Aerial Duel above the Griffin peak: Feathered White Griffin vs. Winged Shadow-Dragon Grengarm
  const griffinBody = K.smooth([[-20, -2], [-10, -8], [4, -10], [18, -14], [24, -10], [16, -5], [6, -1], [-12, 1]], 6, true);
  parts.push(
    K.place(
      K.group(
        // Layered scalloped feathered back wing with discrete pinion notches
        K.shape(
          [[-4, -10], [-14, -26], [-24, -30], [-18, -22], [-28, -24], [-20, -17], [-26, -16], [-12, -10], [4, -12]],
          "interior",
          PAL.stoneLit,
        ),
        K.shape(griffinBody, "interior", PAL.elyLight),
        K.shape(K.ribbon(K.smooth([[-18, -1], [-28, 5], [-34, 1]], 6), 2.4, 1.0), "interior", PAL.elyLight),
        K.shape([[21, -13], [29, -11], [22, -8]], "metal", PAL.elyGold),
        // Front layered feathered wing sweeping back cleanly
        K.shape(
          [[-2, -9], [-10, -24], [-20, -26], [-14, -19], [-24, -20], [-16, -14], [-22, -12], [-8, -8], [8, -11]],
          "interior",
          PAL.elyLight,
        ),
        K.shape([[8, -4], [14, 3], [11, 4], [6, -2]], "metal", PAL.elyGold),
        F.person(4, -11, { pose: "ride", plain: true, scale: 0.68 }),
        F.person(-4, -10, { pose: "ride", plain: true, scale: 0.62 }),
      ),
      598,
      336,
      { scale: 0.96 },
    ),
    // Sinuous barbed shadow-dragon Grengarm with angular scalloped bat-wings & horned skull
    K.place(
      K.group(
        K.shape([[6, -10], [18, -32], [11, -22], [2, -31], [-4, -20], [-12, -26], [-10, -12]], "roof", PAL.skaiDeep),
        K.shape(K.ribbon(K.smooth([[42, 6], [28, -4], [12, -10], [-6, -14], [-20, -18]], 6), 2.2, 6.8), "foundation", PAL.basaltMd),
        K.shape([[42, 6], [50, 2], [47, 8], [52, 12], [40, 8]], "foundation", PAL.basaltDk),
        K.shape([[-18, -22], [-31, -18], [-22, -14], [-30, -12], [-16, -13]], "foundation", PAL.basaltDk),
        K.shape([[-16, -22], [-10, -28], [-14, -20]], "interior", PAL.stoneMid),
        K.shape(K.ring(-23, -18, 1.3, 1.3, 6), "interior", PAL.lavaGlow),
        K.shape([[-26, -16], [-40, -17], [-34, -14], [-42, -12], [-26, -13]], "glass", PAL.lavaHi),
        K.shape([[4, -9], [28, -26], [17, -18], [10, -24], [2, -16], [-8, -10]], "roof", PAL.basaltDk),
      ),
      674,
      330,
      { scale: 0.94 },
    ),
  );

  // 7. Rolling Verdant Celidon Hills, Sculpted Woodland, Michael's Pool & Greenflood Fords
  const valleyHills = K.smooth(
    [[694, 446], [736, 434], [786, 428], [842, 436], [902, 428], [970, 434], [1048, 436], [1096, 446]],
    16,
  );
  parts.push(
    K.shape([...valleyHills, [1096, 456], [694, 456]], "interior", PAL.hillShd),
    pineTree(702, 446, { h: 42, w: 18, tint: PAL.leafDk, seed: 91 }),
    gnarledTree(722, 446, { h: 38, spread: 20, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 92 }),
    pineTree(778, 446, { h: 38, w: 16, tint: PAL.leafMd, seed: 93 }),
    gnarledTree(792, 446, { h: 32, spread: 16, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 94 }),
    K.shape(K.box(736, 446, 32, 14), "water", PAL.seaLt),
    K.shape([[744, 460], [758, 460], [758, 514], [744, 514]], "glass", PAL.opalGlass),
    F.person(732, 446, { pose: "kneel", plain: true, scale: 0.84 }),
    F.dog(722, 446, { tint: PAL.timberDk, gait: "stand", scale: 0.8 }),
    K.shape(K.opening(790, 456, 34, 20, "vault"), "cutaway", PAL.leafLt),
    K.shape(K.box(834, 446, 56, 13), "water", PAL.seaMd),
    F.fire(862, 446, { scale: 1.12 }),
    F.person(848, 446, { pose: "stand", hold: "sword", plain: true, scale: 0.8 }),
    F.person(874, 446, { pose: "stand", dress: "gown", plain: true, scale: 0.78, flip: true }),
    F.person(883, 446, { pose: "sit", plain: true, scale: 0.76, flip: true }),
  );

  // 8. Faceted Thortower Stone Citadel & Deep Buried Level-12 Dungeon Shaft (x = 900..1046)
  parts.push(
    // Three-value faceted medieval keep (lit west, mid center, shadowed east)
    K.shape(K.box(916, 412, 104, 34), "masonry", PAL.stoneMid),
    K.shape(K.box(916, 412, 34, 34), "masonry", PAL.stoneLit),
    K.shape(K.box(986, 412, 34, 34), "masonry", PAL.stoneShd),
    K.battlement(916, 412, 104, { h: 5, n: 10, tint: PAL.stoneMid }),
    // Left & right drum towers
    K.shape(K.box(910, 396, 22, 50), "masonry", PAL.stoneLit),
    K.shape(K.box(922, 396, 10, 50), "masonry", PAL.stoneShd),
    K.shape([[908, 396], [921, 382], [934, 396]], "roof", PAL.timberDk),
    K.shape(K.box(1004, 396, 22, 50), "masonry", PAL.stoneMid),
    K.shape(K.box(1014, 396, 12, 50), "foundation", PAL.stoneDk),
    K.shape([[1002, 396], [1015, 382], [1028, 396]], "roof", PAL.timberDk),
    // Tall central keep with glowing hall arch & crimson flag
    K.shape(K.box(948, 380, 40, 66), "masonry", PAL.stoneLit),
    K.shape(K.box(970, 380, 18, 66), "masonry", PAL.stoneShd),
    K.battlement(948, 380, 40, { h: 5, n: 5, tint: PAL.stoneMid }),
    K.line([[968, 375], [968, 360]], 0.9),
    K.shape([[968, 360], [984, 364], [968, 369]], "interior", PAL.lavaMd),
    K.shape(K.opening(958, 424, 20, 22, "round"), "cutaway", PAL.hallGlow),
    [956, 976, 916, 1010].map((wx) => K.shape(K.box(wx, 398, 4, 8), "interior", PAL.lavaGlow)),
    // Buried subterranean dungeon foundation + glowing Level 12 vault + winding stone stair
    K.shape(K.box(932, 446, 72, 56), "foundation", PAL.stoneDk, "brick"),
    K.shape(K.box(940, 452, 56, 18), "cutaway", PAL.hallGlow),
    K.shape(K.box(940, 474, 56, 22), "cutaway", PAL.stoneLit),
    K.line([[952, 454], [984, 472], [952, 492], [984, 514], [956, 540], [978, 568]], 1.4, "stair"),
    F.person(956, 494, { pose: "sit", plain: true, scale: 0.74 }),
    K.shape([[978, 494], [974, 480], [982, 476], [988, 482], [986, 494]], "foundation", PAL.basaltMd),
  );

  // 9. Sculpted Basalt Mountain of Fire, Faceted Crag Ridges, Round Tower & Jagged Magma Chimney
  const volLeft = K.smooth([[1084, 452], [1124, 434], [1166, 410], [1204, 366], [1228, 340]], 14);
  const volRight = K.smooth([[1264, 340], [1292, 370], [1334, 412], [1386, 448]], 14);
  parts.push(
    folioCloud(1194, 332, 112, 15, PAL.cloudMid, PAL.stoneDk, 96),
    folioCloud(1224, 316, 78, 12, PAL.cloudLit, PAL.cloudShd, 97),
    // Layered faceted basalt volcanic cone with diagonal sunlit western spur & deep obsidian shadow
    K.shape([...volLeft, [1264, 340], ...volRight, [1388, 502], [1084, 502]], "foundation", PAL.basaltLt, "diagonal"),
    K.shape([[1146, 424], [1192, 384], [1226, 344], [1232, 412], [1188, 498], [1106, 498]], "masonry", PAL.earthLt),
    K.shape([[1246, 340], [1264, 340], ...volRight, [1388, 502], [1246, 502]], "foundation", PAL.basaltMd, "cross"),
    K.shape([[1278, 362], [1322, 410], [1358, 446], [1388, 466], [1388, 502], [1294, 502]], "foundation", PAL.basaltDk),
    // Subtle glowing lava veins cracking the volcanic cone face
    K.stroke([[1274, 384], [1306, 418], [1332, 436]], "scaffold", PAL.lavaHi),
    K.stroke([[1208, 398], [1182, 434]], "scaffold", PAL.lavaMd),
    // Lord Thunrolf's stone Round Tower perched on the west shoulder + two pines for scale
    pineTree(1110, 444, { h: 24, w: 10, tint: PAL.leafDk, seed: 98 }),
    pineTree(1124, 440, { h: 20, w: 9, tint: PAL.leafMd, seed: 99 }),
    B.tower(1144, 434, { w: 22, h: 46, top: "battlement", stuff: "stone", tint: PAL.stoneMid, gate: true, windows: 2 }),
    K.line([[1156, 424], [1188, 390], [1226, 348]], 1.2, "stair"),
    F.person(1184, 392, { pose: "walk", plain: true, scale: 0.72 }),
    // Jagged rock-walled volcanic magma flue
    K.shape(
      [[1230, 340], [1262, 340], [1258, 386], [1266, 434], [1258, 504], [1234, 504], [1228, 438], [1236, 388]],
      "foundation",
      PAL.lavaDk,
    ),
    K.shape(
      [[1238, 344], [1254, 344], [1250, 394], [1256, 446], [1251, 504], [1241, 504], [1236, 442], [1242, 392]],
      "interior",
      PAL.lavaMd,
    ),
    K.shape(
      K.ribbon(K.smooth([[1246, 346], [1243, 396], [1249, 448], [1245, 504]], 14), 5, 6),
      "glass",
      PAL.lavaGlow,
    ),
    F.fire(1246, 348, { logs: false, scale: 1.35 }),
    F.person(1222, 344, { pose: "reach", plain: true, scale: 0.72 }),
  );

  return K.group(parts);
}

// ── WORLD 5 · AELFRICE (y = 500..672) ───────────────────────────────────────
function drawAelfrice() {
  const parts = [];

  // 1. Illuminated Arched Aelfrice Emerald Forest Cavern (x = 136..278, y = 504..668)
  const fVault = K.arc(206, 616, 74, 108, 180, 360, 16);
  parts.push(
    K.shape([...fVault, [280, 668], [132, 668]], "cutaway", PAL.leafDk),
    K.shape([...K.arc(206, 616, 66, 96, 180, 360, 14), [272, 622], [140, 622]], "interior", PAL.leafMd),
    K.ground(K.smooth([[134, 616], [176, 608], [228, 612], [278, 622]], 14), 668, { tint: PAL.earthMd, hatch: "diagonal", kind: "foundation" }),
    K.shape(K.smooth([[138, 616], [178, 608], [228, 612], [274, 622], [270, 628], [142, 624]], 12), "interior", PAL.leafLt),
    // Sculpted ancient moss-draped Aelf trees (NEVER lollipop sticks!)
    gnarledTree(164, 614, { h: 82, spread: 28, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 101 }),
    gnarledTree(208, 612, { h: 94, spread: 34, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 102 }),
    gnarledTree(248, 618, { h: 76, spread: 26, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 103 }),
    // Queen Disiri's glowing cream woodland pavilion
    B.house(210, 578, { w: 26, floors: 1, floor: 16, roofs: "cone", pitch: 18, tint: PAL.hallGlow, roofTint: PAL.leafDk, chimney: false, scale: 0.84 }),
    F.person(186, 614, { pose: "stand", dress: "cloak", plain: true, scale: 0.84 }),
    F.person(200, 614, { pose: "stand", dress: "gown", plain: true, scale: 0.8, flip: true }),
    F.dog(222, 614, { tint: PAL.elyLight, gait: "walk", scale: 0.72 }),
  );

  // 2. Vaulted Cavern of Sapphire Sea, Fire-Opal Tower of Glas & Kulili's Abyss (x = 278..612)
  const seaVault = K.smooth([[278, 594], [292, 526], [360, 506], [460, 504], [556, 514], [608, 560], [608, 596]], 18);
  parts.push(
    // Deep twilight sapphire cavern sky arching over the subterranean sea
    K.shape([...seaVault, [278, 596]], "interior", PAL.seaDk),
    K.shape(K.smooth([[294, 594], [326, 542], [446, 524], [556, 540], [596, 594]], 18), "interior", PAL.seaMd),
    // Deep Sapphire Sea of Aelfrice
    K.shape([[274, 594], [604, 594], [604, 670], [274, 670]], "water", PAL.seaMd, "wave"),
    K.shape([[274, 594], [604, 594], [604, 608], [274, 608]], "water", PAL.seaLt),
    // Pitch-indigo Kulili's Abyss with glowing pearl-lamp & sculpted pale coiled sea-serpent
    K.shape([[454, 634], [496, 626], [554, 628], [598, 640], [598, 670], [454, 670]], "foundation", PAL.iceVault),
    K.shape(K.ring(522, 648, 22, 12, 14), "glass", PAL.opalGlass),
    K.shape(K.ring(522, 648, 8.5, 7, 12), "interior", PAL.elyLight),
    // Sinuous sculpted pale sea-serpent (smooth ribbon + dorsal crest!)
    K.shape(
      K.ribbon(K.smooth([[466, 662], [486, 642], [512, 658], [540, 640], [568, 654], [584, 646]], 8), 8.5, 3.2),
      "interior",
      PAL.iceLit,
    ),
    K.shape(
      K.ribbon(K.smooth([[470, 660], [486, 644], [512, 656], [540, 642], [566, 653]], 10), 3.4, 1.5),
      "glass",
      PAL.opalGlass,
    ),
    F.fish(484, 636, { tint: PAL.elyGold, scale: 0.65 }),
    F.fish(560, 634, { tint: PAL.opalGlass, scale: 0.62, flip: true }),
  );

  // Two spectral embroidered Aelf longships (high Norse prows & striped sails)
  const spectralShip = (sx, sy, sc, flp, stripe) =>
    K.place(
      K.group(
        K.line([[0, -5], [0, -28]], 1.0),
        K.line([[-13, -23], [13, -23]], 0.85),
        K.shape([[-12, -23], [12, -23], [14, -10], [-10, -10]], "interior", PAL.elyLight),
        K.shape([[-4, -23], [4, -23], [5, -10], [-3, -10]], "interior", stripe),
        K.shape([[-28, -12], [-22, -5], [22, -5], [29, -12], [24, -2], [15, 2], [-15, 2], [-24, -2]], "roof", PAL.timberMd),
        [-10, -4, 2, 8].map((rx) => K.shape(K.ring(rx, -5, 2.2, 2.2, 8), "metal", PAL.elyGold)),
      ),
      sx,
      sy,
      { scale: sc, flip: flp },
    );
  parts.push(
    spectralShip(466, 594, 0.8, false, PAL.lavaMd),
    spectralShip(542, 596, 0.72, true, PAL.leafMd),
  );

  // 3. Monumental Faceted Fire-Opal Tower of Glas (rising unbroken y = 668 -> 450)
  parts.push(
    // Faceted volcanic opal island plinth
    K.shape([[324, 644], [344, 608], [422, 608], [442, 644], [434, 670], [332, 670]], "foundation", PAL.opalRose, "diagonal"),
    // Three-plane luminous fire-opal crystal spire (lit gold, warm coral, rose shadow)
    K.shape([[348, 616], [358, 450], [374, 450], [372, 616]], "glass", PAL.opalLit),
    K.shape([[372, 616], [374, 450], [392, 450], [396, 616]], "glass", PAL.opalMid),
    K.shape([[396, 616], [392, 450], [408, 450], [418, 616]], "glass", PAL.opalRose),
    // Glowing recessed Setr judgment throne room cutaway
    K.shape(K.box(360, 538, 46, 36), "cutaway", PAL.hallGlow),
    F.throne(383, 574, { scale: 0.82, tint: PAL.timberMd, cloth: PAL.lavaMd, steps: 1 }),
    F.person(368, 574, { pose: "stand", plain: true, scale: 0.72 }),
    // Winding exterior fire-opal stair & translucent waterfall cascade
    K.line([[348, 612], [416, 586], [352, 558], [414, 530], [356, 502], [410, 474], [364, 452]], 1.4, "stair"),
    K.shape([[418, 452], [430, 452], [448, 628], [436, 628]], "glass", PAL.opalGlass),
    K.line([[424, 452], [442, 628]], 0.8, "canal"),
  );

  // 4. Vaulted Subterranean Setr's Armory & Continuous Griffin Well Shaft Discharge (x = 602..884)
  parts.push(
    // Continuous blue stone-lined well shaft plunging from Grotto of the Griffin straight into Aelfrice
    K.shape([[608, 502], [628, 502], [628, 608], [608, 608]], "water", PAL.seaMd),
    K.line([[608, 502], [608, 602]], 0.9, "wall"),
    K.line([[628, 502], [628, 602]], 0.9, "wall"),
    K.shape(K.opening(604, 594, 28, 26, "vault"), "cutaway", PAL.seaDk),
    K.shape([[606, 608], [630, 608], [630, 620], [606, 620]], "water", PAL.seaLt),
    // Illuminated arched subterranean rock chamber for Setr's Armory (not a floating beige box!)
    K.shape([...K.arc(750, 612, 74, 68, 180, 360, 14), [824, 616], [676, 616]], "masonry", PAL.stoneDk),
    K.shape([...K.arc(750, 612, 66, 60, 180, 360, 14), [816, 612], [684, 612]], "cutaway", PAL.hallGlow),
    K.arcade(692, 566, 116, 46, 3, { tint: PAL.stoneMid, open: PAL.hallGlow, style: "pointed" }),
    // Hanging brass sconces + rack of drawn gleaming blades & serpent crest
    [712, 750, 788].map((lx) => K.shape(K.ring(lx, 562, 3.2, 4.2, 8), "interior", PAL.lavaGlow)),
    [704, 713, 722, 731].map((bx) => [
      K.shape([[bx - 1.2, 608], [bx, 586], [bx + 1.2, 608]], "metal", PAL.opalGlass),
      K.shape([[bx - 3.2, 602], [bx + 3.2, 602], [bx + 3.2, 604], [bx - 3.2, 604]], "metal", PAL.elyGold),
    ]),
    K.shape(K.ribbon(K.smooth([[754, 604], [768, 590], [782, 604], [796, 592]], 6), 5, 2.5), "metal", PAL.skaiDeep),
    gnarledTree(850, 616, { h: 52, spread: 24, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 121 }),
  );

  // 5. Aelfrice Shore, Sculpted Layered Marble Sea-Cliffs & Jagged Sulfurous Crevice (x = 884..1136)
  parts.push(
    // Illuminated vaulted marble cove sky
    K.shape([[890, 616], [908, 520], [970, 506], [1034, 522], [1048, 616]], "interior", PAL.skaiMid),
    // Stepped faceted white-and-cream coastal marble cliffs with sculpted ridges & shadows
    K.shape([[884, 616], [892, 534], [908, 514], [924, 528], [936, 568], [944, 616]], "masonry", PAL.stoneLit, "horizontal"),
    K.shape([[910, 516], [924, 528], [936, 568], [944, 616], [918, 616]], "masonry", PAL.stoneMid),
    K.shape(
      [[1012, 668], [1016, 592], [1032, 542], [1052, 520], [1076, 516], [1096, 536], [1114, 526], [1134, 558], [1134, 668]],
      "masonry",
      PAL.stoneLit,
      "horizontal",
    ),
    K.shape(
      [[1056, 522], [1076, 516], [1096, 536], [1114, 526], [1134, 558], [1134, 668], [1078, 668], [1068, 588]],
      "masonry",
      PAL.stoneMid,
    ),
    K.shape([[1096, 536], [1114, 526], [1134, 558], [1134, 668], [1106, 668]], "masonry", PAL.stoneShd),
    // Quiet shingle sea-cove & Escan's seated double at the shore table
    K.shape([[888, 614], [1020, 614], [1020, 670], [888, 670]], "water", PAL.seaMd, "wave"),
    K.shape([[928, 598], [1022, 598], [1016, 616], [934, 616]], "interior", PAL.stoneLit),
    F.table(954, 606, { w: 18, laid: "meal", scale: 0.75 }),
    F.person(942, 606, { pose: "sit", dress: "cloak", plain: true, scale: 0.8 }),
    F.person(992, 604, { pose: "walk", hold: "sword", plain: true, scale: 0.85 }),
    // Jagged dark-rimmed Sulfurous Crevice mouth descending into Muspel
    K.shape([[1048, 610], [1060, 594], [1076, 600], [1084, 622], [1088, 678], [1046, 678]], "foundation", PAL.basaltDk),
    K.shape([[1056, 618], [1072, 614], [1076, 678], [1054, 678]], "interior", PAL.lavaDk),
    K.shape([[1061, 624], [1069, 622], [1072, 678], [1060, 678]], "glass", PAL.lavaHi),
    K.line([[1066, 608], [1066, 676]], 1.1, "shaft"),
  );

  // 6. Jagged Basalt Magma Conduit Carrying Mountain of Fire Shaft Past Aelfrice
  parts.push(
    K.shape([[1228, 498], [1262, 498], [1258, 560], [1264, 618], [1258, 674], [1232, 674], [1236, 614], [1228, 558]], "foundation", PAL.lavaDk),
    K.shape([[1238, 498], [1254, 498], [1250, 560], [1254, 620], [1250, 674], [1240, 674], [1243, 616], [1237, 556]], "interior", PAL.lavaMd),
    K.shape(K.ribbon(K.smooth([[1246, 500], [1244, 562], [1248, 622], [1245, 674]], 16), 5, 5.5), "glass", PAL.lavaGlow),
    K.line([[1246, 502], [1246, 672]], 1.1, "shaft"),
  );

  return K.group(parts);
}

// ── HEROIC COIL-SCULPTED MUSPEL FIRE-DRAGON (beowulf barrow caliber!) ───────
function drawCoiledMuspelDragon(ox, oy) {
  const parts = [];
  // Sweeping S-curved dragon torso spine (from coiled tail left -> high arch -> rearing neck right)
  const spine = K.smooth(
    [
      [ox - 166, oy + 26],
      [ox - 126, oy + 36],
      [ox - 78, oy + 18],
      [ox - 28, oy - 16],
      [ox + 24, oy - 4],
      [ox + 68, oy + 22],
      [ox + 114, oy + 6],
      [ox + 132, oy - 22],
      [ox + 154, oy - 30],
    ],
    10,
  );
  const belly = spine.slice(5, spine.length - 4);

  // Sharp angular bat-wings with crisp concave scalloped webbing between wing-finger tips (never rounded petals!)
  const farWing = [
    [ox + 34, oy - 6],
    [ox + 4, oy - 54],
    [ox + 24, oy - 42],
    [ox + 48, oy - 62],
    [ox + 62, oy - 44],
    [ox + 88, oy - 56],
    [ox + 84, oy - 32],
    [ox + 104, oy - 22],
    [ox + 78, oy - 10],
    [ox + 64, oy + 6],
  ];
  const nearWing = [
    [ox + 16, oy - 8],
    [ox - 46, oy - 54],
    [ox - 24, oy - 38],
    [ox - 10, oy - 60],
    [ox + 12, oy - 40],
    [ox + 34, oy - 58],
    [ox + 48, oy - 36],
    [ox + 68, oy - 46],
    [ox + 66, oy - 20],
    [ox + 44, oy + 4],
  ];

  parts.push(
    // Far wing with dark membrane & bone spars
    K.shape(farWing, "roof", PAL.basaltMd),
    K.stroke([[ox + 34, oy - 6], [ox + 4, oy - 54]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 34, oy - 6], [ox + 48, oy - 62]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 34, oy - 6], [ox + 88, oy - 56]], "scaffold", PAL.basaltDk),
    // Sinuous crimson-obsidian dorsal body ribbon + warm golden underbelly
    K.shape(K.ribbon(spine, 4, 18), "masonry", PAL.lavaDk),
    K.shape(K.ribbon(spine.slice(4, spine.length - 2), 8, 12), "interior", PAL.lavaMd),
    K.shape(K.ribbon(K.offset(belly, 5.5), 4.5, 8.5), "interior", PAL.lavaHi),
    K.shape(K.ribbon(K.offset(belly, 7.2), 2.5, 4.5), "interior", PAL.lavaGlow),
    // Barbed spade tail tip
    K.shape(
      [[ox - 166, oy + 26], [ox - 184, oy + 20], [ox - 178, oy + 28], [ox - 186, oy + 36], [ox - 168, oy + 30]],
      "metal",
      PAL.lavaMd,
    ),
    // Sculpted articulated haunch, knee, and three-clawed talon feet gripping the basalt ridge
    K.shape(
      [[ox - 24, oy - 4], [ox - 10, oy - 2], [ox - 6, oy + 12], [ox - 18, oy + 24], [ox - 10, oy + 29], [ox - 28, oy + 29], [ox - 32, oy + 23], [ox - 22, oy + 14]],
      "masonry",
      PAL.lavaDk,
    ),
    K.shape(
      [[ox + 98, oy + 8], [ox + 114, oy + 8], [ox + 120, oy + 22], [ox + 132, oy + 32], [ox + 112, oy + 32], [ox + 106, oy + 22]],
      "masonry",
      PAL.lavaDk,
    ),
    // Individually placed serrated dorsal crest spines along the arched back
    K.times(16, (i) => {
      const idx = Math.min(spine.length - 4, 4 + Math.floor((i * (spine.length - 9)) / 15));
      const p = spine[idx];
      const q = spine[idx + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len;
      const h = 7 + (i % 3) * 2.4;
      return K.shape(
        [[p[0] - (dx / len) * 3.5, p[1] - (dy / len) * 3.5], [p[0] + nx * h, p[1] + ny * h], [p[0] + (dx / len) * 3.5, p[1] + (dy / len) * 3.5]],
        "metal",
        PAL.lavaHi,
      );
    }),
    // Sculpted horned dragon skull with roaring jaws, fang, glowing eye, and swept golden horns
    K.shape(
      [
        [ox + 132, oy - 34], [ox + 150, oy - 38], [ox + 174, oy - 32], [ox + 172, oy - 24],
        [ox + 154, oy - 24], [ox + 170, oy - 16], [ox + 150, oy - 14], [ox + 130, oy - 20],
      ],
      "masonry",
      PAL.lavaDk,
    ),
    K.shape([[ox + 138, oy - 35], [ox + 122, oy - 48], [ox + 144, oy - 36]], "interior", PAL.elyGold),
    K.shape([[ox + 146, oy - 36], [ox + 134, oy - 47], [ox + 152, oy - 36]], "interior", PAL.elyMist),
    K.shape(K.ring(ox + 152, oy - 31, 2.5, 2.0, 8), "interior", PAL.lavaGlow),
    // Pointed flickering multi-tongued flame breath (never a squared-off necktie!)
    K.shape(
      [
        [ox + 168, oy - 25], [ox + 194, oy - 32], [ox + 216, oy - 26], [ox + 244, oy - 33],
        [ox + 228, oy - 24], [ox + 252, oy - 21], [ox + 224, oy - 18], [ox + 236, oy - 13],
        [ox + 206, oy - 17], [ox + 168, oy - 21],
      ],
      "glass",
      PAL.lavaHi,
    ),
    K.shape(
      [
        [ox + 170, oy - 24], [ox + 196, oy - 28], [ox + 224, oy - 23], [ox + 204, oy - 20],
        [ox + 216, oy - 17], [ox + 170, oy - 22],
      ],
      "glass",
      PAL.lavaGlow,
    ),
    // Foreground sculpted scalloped bat-wing with crisp radiating wing-bone ribs
    K.shape(nearWing, "roof", PAL.lavaDk),
    K.stroke([[ox + 16, oy - 8], [ox - 46, oy - 54]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox - 10, oy - 60]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox + 34, oy - 58]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox + 68, oy - 46]], "scaffold", PAL.basaltDk),
  );

  return K.group(parts);
}

// ── WORLD 6 · MUSPEL — CIRCLE OF FIRE (y = 668..812) ────────────────────────
function drawMuspel() {
  const parts = [];
  // Dramatic vaulted volcanic cathedral bleeding cleanly left-to-right across the canvas
  const vault = K.smooth(
    [
      [12, 764], [110, 706], [260, 682], [440, 692], [620, 678], [800, 692],
      [968, 682], [1052, 702], [1160, 686], [1348, 696], [1388, 762],
    ],
    24,
  );
  const innerGlow = K.smooth(
    [
      [186, 766], [260, 718], [460, 704], [640, 696], [830, 708], [980, 728], [1016, 768],
    ],
    22,
  );
  const floor = K.smooth(
    [
      [12, 766], [148, 772], [236, 758], [326, 772], [420, 754], [520, 764], [634, 774],
      [744, 756], [860, 742], [954, 762], [1048, 758], [1152, 770], [1258, 758], [1388, 748],
    ],
    20,
  );

  parts.push(
    K.shape([...vault, [1388, 796], [12, 796]], "interior", PAL.lavaDk),
    K.shape([...innerGlow, [1016, 782], [186, 782]], "interior", PAL.lavaMd),
    K.shape(K.arc(620, 772, 270, 68, 180, 360, 16).concat([[890, 772], [350, 772]]), "glass", PAL.lavaHi),
    // Natural sculpted basalt rock buttresses joining vault ceiling to cavern floor (never upside-down bowties!)
    K.shape([[352, 684], [372, 708], [386, 694], [402, 718], [418, 688]], "foundation", PAL.basaltDk),
    K.shape(
      [[844, 684], [898, 684], [892, 714], [906, 746], [918, 766], [834, 766], [848, 740], [856, 712]],
      "foundation",
      PAL.basaltDk,
    ),
    K.shape(
      [[862, 686], [880, 686], [886, 762], [856, 762]],
      "foundation",
      PAL.basaltMd,
      "diagonal",
    ),
    // Thin molten magma trickle meandering down the basalt buttress
    K.shape(K.ribbon(K.smooth([[870, 692], [868, 720], [875, 746], [871, 766]], 10), 2.5, 4.5), "glass", PAL.lavaGlow),
    // Obsidian bedrock floor & molten magma pools
    K.ground(floor, 812, { tint: PAL.basaltMd, hatch: "cross", kind: "foundation" }),
    K.shape(K.ribbon(K.smooth([[224, 774], [306, 772], [382, 778]], 14), 8, 6), "glass", PAL.lavaHi),
    K.shape(K.ribbon(K.smooth([[574, 776], [662, 774], [748, 778]], 14), 9, 7), "glass", PAL.lavaGlow),
    K.shape(K.ribbon(K.smooth([[1124, 774], [1192, 772], [1234, 778]], 14), 8, 6), "glass", PAL.lavaHi),
    [252, 344, 756, 926, 1154, 1326].map((fx) => F.fire(fx, K.heightAt(floor, fx) + 1, { logs: false, scale: 1.15 })),

    // ONE monumental, masterfully sculpted coiled fire-dragon (centerpiece of Muspel!)
    drawCoiledMuspelDragon(584, 742),

    // Jagged rocky Sulfurous Crevice chasm (organic dark basalt arch + soft ember radiance, never a bright traffic cone!)
    K.shape([[1042, 672], [1092, 672], [1084, 712], [1098, 760], [1034, 760], [1048, 710]], "foundation", PAL.basaltMd),
    K.shape([[1050, 672], [1082, 672], [1076, 716], [1086, 758], [1046, 758], [1054, 714]], "interior", PAL.lavaDk),
    K.shape(K.arc(1066, 758, 28, 66, 180, 360, 12).concat([[1094, 758], [1038, 758]]), "glass", PAL.lavaHi),
    // Sculpted rearing fire-drake lunging out of basalt shadow toward Able at the crevice
    K.shape(K.ribbon(K.smooth([[934, 756], [966, 754], [992, 742], [1012, 728], [1028, 732]], 6), 11, 6.2), "masonry", PAL.lavaDk),
    K.shape(K.ribbon(K.smooth([[952, 756], [984, 748], [1008, 736]], 6), 5, 3), "interior", PAL.lavaHi),
    [[978, 744], [990, 738], [1002, 730]].map(([sx, sy]) =>
      K.shape([[sx - 2, sy], [sx - 3, sy - 6], [sx + 2, sy - 2]], "metal", PAL.lavaHi),
    ),
    K.shape([[1016, 725], [1038, 728], [1046, 735], [1030, 736], [1042, 742], [1022, 742], [1014, 733]], "masonry", PAL.lavaMd),
    K.shape([[1018, 726], [1006, 716], [1024, 725]], "interior", PAL.elyGold),
    K.shape(K.ring(1030, 731, 1.8, 1.5, 6), "interior", PAL.lavaGlow),
    F.person(1062, 756, { pose: "strike", hold: "sword", plain: true, scale: 0.85, flip: true }),
    F.person(1090, 764, { pose: "run", plain: true, scale: 0.78 }),

    // Rocky magma chamber beneath Mountain of Fire crater (soft volcanic glow, never a bright trapezoid!)
    K.shape([[1222, 672], [1270, 672], [1264, 714], [1282, 760], [1208, 760], [1228, 712]], "foundation", PAL.basaltMd),
    K.shape([[1232, 672], [1260, 672], [1256, 718], [1270, 758], [1220, 758], [1234, 716]], "interior", PAL.lavaDk),
    K.shape(K.arc(1246, 758, 34, 70, 180, 360, 12).concat([[1280, 758], [1212, 758]]), "glass", PAL.lavaHi),
    F.person(1224, 758, { pose: "stand", plain: true, scale: 0.82 }),
    F.person(1236, 758, { pose: "stand", plain: true, scale: 0.82 }),
    F.rock(1254, 760, { w: 12, h: 9, tint: PAL.stoneDk, seed: 149 }),
    F.person(1250, 758, { pose: "crouch", plain: true, scale: 0.72 }),
  );
  return K.group(parts);
}

// ── WORLD 7 · NIFLHEIM — LOWEST WORLD (y = 808..948) ────────────────────────
function drawNiflheim() {
  const parts = [];
  // Sweeping frost-slick glacial floor bleeding cleanly left-to-right (x = 12..1388)
  const iceFloor = K.smooth(
    [
      [12, 858], [148, 868], [300, 882], [480, 896], [680, 910], [860, 922],
      [968, 926], [1124, 910], [1266, 890], [1388, 874],
    ],
    20,
  );
  // Undulating vaulted frozen basalt ceiling cornice so icicles hang organically from rock arches!
  const vaultCeil = K.smooth(
    [
      [12, 816], [130, 826], [260, 814], [420, 824], [580, 812], [740, 824],
      [880, 812], [1040, 822], [1200, 814], [1388, 824],
    ],
    24,
  );
  parts.push(
    K.shape([[12, 804], [1388, 804], ...vaultCeil.slice().reverse()], "foundation", PAL.basaltDk),
    // Soft translucent misty glacial background curtains (layered depth!)
    K.shape([[12, 816], [240, 816], [218, 874], [160, 864], [12, 864]], "interior", PAL.iceMid),
    // Two floor-to-ceiling faceted glacial cavern pillars framing the icy hall left & far-right
    K.shape([[186, 816], [212, 816], [204, 874], [178, 872]], "glass", PAL.iceShd),
    K.shape([[186, 816], [198, 816], [192, 873], [178, 872]], "glass", PAL.iceLit),
    K.shape([[1266, 816], [1296, 816], [1304, 888], [1258, 892]], "glass", PAL.iceShd),
    K.shape([[1266, 816], [1281, 816], [1282, 890], [1258, 892]], "glass", PAL.iceLit),
    // Layered frost-blue glacial floor & deeper frozen strata below
    K.ground(iceFloor, 948, { tint: PAL.iceShd, hatch: "diagonal", kind: "foundation" }),
    K.shape([...iceFloor, [1388, 894], [1124, 924], [968, 938], [680, 924], [300, 898], [12, 874]], "interior", PAL.iceFloor),
    K.shape(K.ribbon(iceFloor, 4.5, 4.5), "interior", PAL.iceLit),
  );

  // Clustered Cathedral-Organ Crystalline Ice Draperies (asymmetric overlapping clusters, NEVER uniform comb teeth!)
  const clusters = [
    [132, [[0, 14, 34], [11, 18, 56], [24, 14, 38]]],
    [252, [[0, 16, 46], [14, 22, 68], [30, 14, 40], [42, 12, 28]]],
    [396, [[0, 14, 36], [12, 20, 62], [26, 16, 44]]],
    [548, [[0, 16, 50], [14, 24, 74], [32, 18, 46], [46, 12, 30]]],
    [714, [[0, 18, 48], [16, 22, 66], [32, 14, 38]]],
    [846, [[0, 14, 42], [12, 20, 58], [26, 14, 36]]],
    [1086, [[0, 16, 48], [14, 22, 64], [30, 14, 40]]],
    [1184, [[0, 16, 42], [14, 20, 68], [28, 16, 44]]],
    [1324, [[0, 16, 46], [14, 20, 58], [28, 14, 36]]],
  ];
  for (const [cx, pipes] of clusters) {
    for (const [dx, w, h] of pipes) {
      const px = cx + dx;
      const y0 = K.heightAt(vaultCeil, Math.max(14, Math.min(1386, px))) - 3;
      const hw = w * 0.5;
      const midY = y0 + h * 0.62;
      parts.push(
        K.shape([[px - hw, y0], [px, y0], [px, midY], [px, y0 + h], [px - hw * 0.68, midY]], "glass", PAL.iceLit),
        K.shape([[px, y0], [px + hw, y0], [px + hw * 0.68, midY], [px, y0 + h], [px, midY]], "glass", PAL.iceShd),
      );
    }
  }

  // Rising frosted stalagmites & fallen ox-sized faceted glacial boulders along the icy slope
  for (const [rx, rw, rh] of [[292, 22, 16], [472, 26, 20], [634, 20, 14], [782, 24, 18], [1124, 26, 20], [1234, 22, 15]]) {
    const ry = K.heightAt(iceFloor, rx) + 2;
    parts.push(
      K.shape([[rx - rw * 0.5, ry], [rx - rw * 0.16, ry - rh], [rx + rw * 0.08, ry - rh * 0.85], [rx, ry]], "interior", PAL.iceLit),
      K.shape([[rx, ry], [rx + rw * 0.08, ry - rh * 0.85], [rx + rw * 0.48, ry - rh * 0.45], [rx + rw * 0.52, ry]], "masonry", PAL.iceShd),
    );
  }

  // Descending frost stair from Sulfurous Crevice + dramatic Muspel fire fissure cracking the vault
  parts.push(
    K.line([[1066, 804], [1052, 850], [1024, 898]], 1.15, "stair"),
    K.shape([[956, 808], [978, 808], [972, 846], [962, 846]], "glass", PAL.lavaHi),
    K.shape([[962, 808], [972, 808], [969, 842], [965, 842]], "glass", PAL.lavaGlow),
    F.fire(967, 854, { logs: false, scale: 1.2 }),

    // Monumental faceted crystalline Ice Throne spire & hunched horned Most Low God
    K.shape([[922, 924], [932, 872], [950, 886], [968, 854], [968, 924]], "glass", PAL.iceLit),
    K.shape([[968, 854], [986, 886], [1004, 872], [1014, 924], [968, 924]], "glass", PAL.iceShd),
    F.throne(968, 924, { scale: 1.05, tint: PAL.iceShd, cloth: PAL.iceVault, steps: 2 }),
    K.shape([[944, 914], [940, 894], [950, 880], [968, 876], [986, 880], [996, 896], [992, 914]], "foundation", PAL.iceVault),
    K.shape([[952, 886], [942, 872], [958, 882]], "foundation", PAL.basaltDk),
    K.shape([[984, 886], [994, 872], [978, 882]], "foundation", PAL.basaltDk),
    F.person(886, 920, { pose: "stand", hold: "sword", plain: true, scale: 0.95 }),
    F.person(912, 922, { pose: "kneel", dress: "cloak", plain: true, scale: 0.92 }),
  );
  return K.group(parts);
}

// ── PLACES (23 Visited Settlements + 4 Estimates + Titles + Details + Regions)
const SETTLEMENTS = {
  "Kleos Threshold": { at: [728, 148], offset: [18, -4], major: true, kind: "temple" },
  "Folkvangr": { at: [366, 268], offset: [-14, 24], kind: "temple" },
  "Valfather’s Castle": { at: [615, 250], offset: [18, -32], major: true, kind: "fortress" },
  "Bridge of Swords": { at: [858, 256], offset: [0, -22], kind: "pass" },
  "Spring Mimir": { at: [1065, 272], offset: [14, -8], kind: "landmark" },
  "Parka’s Cave": { at: [196, 464], offset: [-32, 22], kind: "landmark" },
  "Bluestone Ruin": { at: [208, 404], offset: [14, -12], kind: "ruin" },
  "Isle of Glas Roof": { at: [382, 426], offset: [14, -14], major: true, kind: "landmark" },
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
  "Kulili’s Abyss": { at: [522, 650], offset: [14, 6], kind: "landmark" },
  "Aelfrice Shore": { at: [968, 596], offset: [-14, -12], kind: "port" },
  "Sulfurous Crevice": { at: [1066, 698], offset: [-18, 4], kind: "pass" },
  "Muspel Fire Floor": { at: [1246, 748], offset: [-22, 22], kind: "landmark" },
  "Niflheim Ice Throne": { at: [968, 902], offset: [18, 6], major: true, kind: "temple" },
};

const ESTIMATES = {
  "Elysion Zenith": [586, 48],
  "Old Night Void": [194, 236],
  "America (Cabin)": [116, 346],
  "Dream Meadow": [498, 376],
};

const TITLES = {
  "Elysion": [356, 64, 0, 14, "tier"],
  "Kleos": [506, 138, 0, 13.5, "tier"],
  "Skai": [1266, 222, 0, 14, "tier"],
  "Western Sea": [284, 476, 0, 12, "sea"],
  "Mythgarthr": [752, 342, 0, 14, "tier"],
  "Aelfrice": [752, 530, 0, 14, "tier"],
  "Sapphire Sea": [310, 646, 0, 12, "sea"],
  "Muspel · Circle of Fire": [348, 706, 0, 13.5, "tier"],
  "Niflheim": [424, 868, 0, 14, "tier"],
};

const DETAILS = {
  "Cabin & Spiny Orange": { at: [112, 356], minZoom: 1.7, kind: "landmark", offset: [10, -14] },
  "Winter Giant’s Glove": { at: [180, 266], minZoom: 1.7, kind: "landmark", offset: [10, -12] },
  "Sunlit Dream Hills": { at: [498, 384], minZoom: 1.7, kind: "landmark", offset: [10, -14] },
  "Parka’s Loom": { at: [342, 148], minZoom: 1.8, kind: "landmark", offset: [-10, -14] },
  "Setr’s Armory": { at: [750, 582], minZoom: 1.8, kind: "ruin", offset: [12, 6] },
  "Escan’s Seated Double": { at: [942, 606], minZoom: 1.8, kind: "landmark", offset: [-10, 14] },
  "Western Trader": { at: [284, 436], minZoom: 1.8, kind: "port", offset: [10, -14] },
  "Grengarm Duel": { at: [634, 330], minZoom: 1.8, kind: "battlefield", offset: [12, -10] },
  "Fire-Opal Stair": { at: [364, 514], minZoom: 2.0, kind: "pass", offset: [-12, 0] },
  "Valley Water-Gate": { at: [426, 488], minZoom: 2.0, kind: "landmark", offset: [10, 4] },
};

const REGIONS = {
  "Elysion, Kleos & Skai": [108, 22, 1266, 304],
  "Tower & Isle of Glas": [150, 355, 455, 330],
  "Grotto, Pool & Aelfrice": [515, 305, 420, 380],
  "Mountain of Fire & Muspel": [1005, 305, 375, 495],
  "Thortower to Niflheim": [835, 325, 465, 616],
  "Seven-World Stack": [18, 18, 1364, 924],
};

// ── PASSAGES (Undirected pairs routed cleanly through physical vertical portals)
const PASSAGES = [
  // America, Parka, Bluestone, Aelfrice Forest & Grotto
  { from: "America (Cabin)", to: "Aelfrice Forest", via: [[148, 412], [164, 498], [182, 548]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Parka’s Cave", via: [[214, 516], [214, 484]], mode: "portal" },
  { from: "Parka’s Cave", to: "Bluestone Ruin", via: [[182, 444], [188, 418]], mode: "land" },
  { from: "Bluestone Ruin", to: "Aelfrice Forest", via: [[228, 442], [234, 518]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Grotto of the Griffin", via: [[274, 526], [568, 514], [596, 462]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Bluestone Ruin", via: [[488, 434], [322, 424]], mode: "land" },

  // Western Sea, Tower of Glas, Isle of Glas Roof, Kulili & Round Tower
  { from: "Bluestone Ruin", to: "Aelfrice Sea", via: [[284, 448], [322, 488], [332, 566], [442, 594]], mode: "sea" },
  { from: "Bluestone Ruin", to: "Round Tower", via: [[284, 456], [524, 464], [912, 456], [1086, 444]], mode: "sea" },
  { from: "Aelfrice Sea", to: "Tower of Glas", via: [[442, 594], [412, 578]], mode: "sea" },
  { from: "Tower of Glas", to: "Isle of Glas Roof", via: [[364, 524], [404, 492], [382, 456]], mode: "land" },
  { from: "Isle of Glas Roof", to: "Kulili’s Abyss", via: [[422, 454], [438, 548], [462, 628]], mode: "portal" },
  { from: "Isle of Glas Roof", to: "Round Tower", via: [[478, 442], [860, 442], [1086, 436]], mode: "sea" },
  { from: "Kulili’s Abyss", to: "Aelfrice Sea", via: [[508, 624]], mode: "sea" },
  { from: "Kulili’s Abyss", to: "Muspel Fire Floor", via: [[762, 688], [1038, 738]], mode: "portal" },
  { from: "Aelfrice Sea", to: "Round Tower", via: [[462, 526], [546, 456], [892, 452], [1082, 446]], mode: "sea" },

  // Mountain of Fire & Muspel crater descent
  { from: "Round Tower", to: "Mountain of Fire Rim", via: [[1184, 388], [1222, 356]], mode: "land" },
  { from: "Mountain of Fire Rim", to: "Muspel Fire Floor", via: [[1246, 448], [1246, 616]], mode: "portal" },
  { from: "Muspel Fire Floor", to: "Sulfurous Crevice", via: [[1158, 742], [1102, 720]], mode: "land" },
  { from: "Sulfurous Crevice", to: "Mountain of Fire Rim", via: [[1142, 636], [1206, 498], [1234, 388]], mode: "portal" },

  // Michael's Pool, Grotto Well & Skai Ascent
  { from: "Round Tower", to: "Michael’s Pool", via: [[1040, 438], [892, 438]], mode: "land" },
  { from: "Grotto of the Griffin", to: "Michael’s Pool", via: [[686, 436]], mode: "land" },
  { from: "Michael’s Pool", to: "Aelfrice Forest", via: [[750, 504], [460, 524], [266, 560]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Aelfrice Sea", via: [[618, 498], [618, 594], [552, 594]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Valfather’s Castle", via: [[624, 344], [678, 304], [648, 276]], mode: "air" },

  // Kleos & Skai crossings
  { from: "Kleos Threshold", to: "Parka’s Cave", via: [[496, 152], [338, 168], [264, 308]], mode: "portal" },
  { from: "Kleos Threshold", to: "Aelfrice Forest", via: [[528, 166], [308, 326], [234, 494]], mode: "portal" },
  { from: "Valfather’s Castle", to: "Old Night Void", via: [[488, 214], [320, 212]], mode: "air" },
  { from: "Old Night Void", to: "Folkvangr", via: [[274, 256]], mode: "air" },
  { from: "Folkvangr", to: "Bridge of Swords", via: [[528, 292], [734, 286]], mode: "air" },
  { from: "Bridge of Swords", to: "Spring Mimir", via: [[956, 264]], mode: "land" },
  { from: "Spring Mimir", to: "Bluestone Ruin", via: [[846, 308], [462, 326], [264, 366]], mode: "portal" },
  { from: "Bluestone Ruin", to: "Valfather’s Castle", via: [[322, 328], [488, 286]], mode: "portal" },
  { from: "Grotto of the Griffin", to: "Dream Meadow", via: [[558, 396]], mode: "portal" },

  // Room of Lost Love, Glas Rescue & Aelfrice Shore
  { from: "Dream Meadow", to: "Parka’s Cave", via: [[342, 388], [248, 434]], mode: "portal" },
  { from: "Dream Meadow", to: "Tower of Glas", via: [[462, 438], [412, 512]], mode: "portal" },
  { from: "Parka’s Cave", to: "Isle of Glas Roof", via: [[284, 444], [344, 436]], mode: "sea" },
  { from: "Isle of Glas Roof", to: "Aelfrice Forest", via: [[316, 488], [254, 540]], mode: "portal" },
  { from: "Aelfrice Forest", to: "Aelfrice Shore", via: [[462, 572], [738, 578]], mode: "land" },
  { from: "Aelfrice Forest", to: "Thortower Level 12", via: [[528, 526], [834, 512]], mode: "portal" },
  { from: "Aelfrice Shore", to: "Aelfrice Sea", via: [[732, 608], [574, 602]], mode: "sea" },
  { from: "Kulili’s Abyss", to: "Tower of Glas", via: [[462, 622], [416, 594]], mode: "sea" },
  { from: "Tower of Glas", to: "Aelfrice Shore", via: [[644, 588], [848, 596]], mode: "sea" },
  { from: "Aelfrice Shore", to: "Thortower Upper Hall", via: [[912, 516], [928, 432]], mode: "portal" },
  { from: "Aelfrice Shore", to: "Greenflood Fords", via: [[904, 524], [876, 476]], mode: "portal" },

  // Thortower -> Niflheim -> Muspel -> Aelfrice -> Greenflood -> Kleos
  { from: "Thortower Upper Hall", to: "Thortower Level 12", via: [[968, 440]], mode: "land" },
  { from: "Thortower Level 12", to: "Aelfrice Shore", via: [[968, 514], [968, 558]], mode: "portal" },
  { from: "Thortower Level 12", to: "Round Tower", via: [[1056, 468]], mode: "land" },
  { from: "Aelfrice Shore", to: "Sulfurous Crevice", via: [[1022, 620], [1066, 654]], mode: "portal" },
  { from: "Sulfurous Crevice", to: "Niflheim Ice Throne", via: [[1066, 756], [1062, 816], [1032, 888]], mode: "portal" },
  { from: "Niflheim Ice Throne", to: "Muspel Fire Floor", via: [[1094, 848], [1188, 784]], mode: "portal" },
  { from: "Muspel Fire Floor", to: "Aelfrice Shore", via: [[1132, 704], [1048, 636]], mode: "portal" },
  { from: "Thortower Upper Hall", to: "Round Tower", via: [[1056, 408]], mode: "land" },
  { from: "Round Tower", to: "Greenflood Fords", via: [[1046, 434], [918, 442]], mode: "land" },
  { from: "Greenflood Fords", to: "Aelfrice Forest", via: [[818, 492], [546, 536], [272, 566]], mode: "portal" },
  { from: "Aelfrice Shore", to: "Michael’s Pool", via: [[886, 540], [750, 524], [750, 468]], mode: "portal" },
  { from: "Michael’s Pool", to: "Kleos Threshold", via: [[746, 360], [734, 232]], mode: "portal" },
];

// ── TWO VOLUME BOOKS (Continuous Single-Character Protagonist + Solo Companions)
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
    // 1. ONE continuous unbroken Volume 1 journey for Sir Able of the High Heart (24 stops!)
    {
      name: curly("Sir Able of the High Heart"),
      major: true,
      tint: "#8c4a26",
      time: curly("Ch. 1–69 · Complete vertical odyssey across The Knight"),
      note: curly("Follows Able unbroken from his brother’s cabin in America through Aelfrice, Parka’s Cave, Bluestone, the fire-opal Tower of Glas, Kulili’s Abyss, Muspel’s fire floor, Michael’s Pool, and the Grotto well up to Valfather’s sky-castle."),
      refs: src.refs([
        CITE.K01, CITE.K02, CITE.K07, CITE.K09, CITE.K10, CITE.K16, CITE.K20, CITE.K21, CITE.K22,
        CITE.K23, CITE.K24, CITE.K26, CITE.K27, CITE.K28, CITE.K29, CITE.K30, CITE.K31, CITE.K34,
        CITE.K44, CITE.K67, CITE.K68, CITE.K69,
      ]),
      visits: [
        v("w1-able/cabin", "America (Cabin)", "Spiny orange branch and flying castle", "The Knight, Ch. 1", ["K01"],
          "Left alone to fish, the boy hikes beyond autumn woods, cuts a white-barked spiny orange branch, climbs grassy downs, and chases a solid six-sided castle drifting overhead.",
          [{ label: "Crossing from America", hash: "#wizard-knight-timeline?event=wk-k-crossing" }]),
        v("w1-able/aelfrice-seizure", "Aelfrice Forest", "Seized down the night slope", "The Knight, Ch. 1", ["K01"],
          "Descending an endless dark slope after sunset, Able is seized by unseen Aelf hands; his long boyhood stay amid giant trees, ferns, and moss is later wiped clean.",
          [{ label: "Changeling childhood knot", hash: "#wizard-knight-oaths?item=hyp-changeling" }]),
        v("w1-able/parka-cave", "Parka’s Cave", "Renamed beside Parka’s spinning thread", "The Knight, Ch. 1", ["K01"],
          "Carried through the dark rear passage, Able wakes beside razor-toothed Parka, who names him Able of the High Heart, commands one seed planted, and bites off living fate-thread.",
          [{ label: "Parka’s fate-thread bowstring", hash: "#wizard-knight-oaths?item=relic-bowstring" }]),
        v("w1-able/bluestone", "Bluestone Ruin", "First seed and Dragon Knight", "The Knight, Ch. 1–2", ["K01", "K02"],
          "Climbing the southern cliff at dusk, Able shelters among blue stones in buttonless gray woolens, then waters his first black seed before a mailed Dragon Knight apparition.",
          [{ label: "Bluestone self-summoning", hash: "#wizard-knight-timeline?event=wk-k-bluestone" }]),
        v("w1-able/disiri-accolade", "Aelfrice Forest", "Queen Disiri’s accolade in Aelfrice", "The Knight, Ch. 7–9", ["K07", "K09"],
          "After Disiri releases his manhood beside the Griffin, Able enters Aelfrice with young Toug; Queen Disiri dubs him Sir Able while keeping Toug in slow lower time.",
          [{ label: "Knighting by Queen Disiri", hash: "#wizard-knight-timeline?event=wk-k-accolade" }, { label: "Disiri’s blood oath", hash: "#wizard-knight-oaths?item=oath-disiri" }]),
        v("w1-able/griffin-return", "Grotto of the Griffin", "Returning beside the Griffin river", "The Knight, Ch. 10–11", ["K10", "K11"],
          "Stepping back into Mythgarthr’s mountain watershed, Able discovers several mortal days elapsed during his brief kneeling, sights his first Frost Giant, and soon wins the hound Gylf.",
          [{ label: "Gylf traded by the Bodachan", hash: "#wizard-knight-timeline?event=wk-k-gylf-trade" }]),
        v("w1-able/western-trader", "Bluestone Ruin", "Sailing south aboard Western Trader", "The Knight, Ch. 16–20", ["K16", "K20"],
          "Leaving northern Celidon’s coast with Pouk and Sword Breaker, Able shatters a raiding Osterling captain’s blade in the cable tier before fever drives him onto deck.",
          [{ label: "Sword Breaker’s first duel", hash: "#wizard-knight-oaths?item=relic-swordbreaker" }]),
        v("w1-able/sea-leap", "Aelfrice Sea", "Leaping overboard with sea kelpies", "The Knight, Ch. 21–22", ["K21", "K22"],
          "Sighting the aerial Moonrider, naked Able plunges with kelpies down a water-gate into Aelfrice, where Sea Aelf Garsecg heals his stab wound and teaches sea-blood strength.",
          [{ label: "Leap into Aelfrice’s sea", hash: "#wizard-knight-timeline?event=wk-k-leap-aelfrice" }]),
        v("w1-able/fire-opal-stair", "Tower of Glas", "Blazing stair and Setr’s throne", "The Knight, Ch. 23", ["K23"],
          "Bounding up thousands of slick fire-opal steps, Able captures winged Khimairae Uri and Baki and defies dark-eyed Garsecg inside Setr’s huge judgment hall to keep climbing.",
          [{ label: "Ascent of the opal stair", hash: "#wizard-knight-timeline?event=wk-k-glas-stair" }]),
        v("w1-able/roof-orchard", "Isle of Glas Roof", "Sunlight roof garden above Aelfrice", "The Knight, Ch. 24–26", ["K24", "K25", "K26"],
          "Two days of interior stairs open onto a starlit Mythgarthr orchard where morning sun restores copper-red Uri and Baki, uncovers Mag’s green glass tube, and unmasks Setr.",
          [{ label: "Garsecg and Setr duality", hash: "#wizard-knight-oaths?item=hyp-garsecg-setr" }]),
        v("w1-able/kulili-dive", "Kulili’s Abyss", "Valley water-gate down to Kulili", "The Knight, Ch. 27", ["K27"],
          "Diving through a shaded valley pool straight past the tower’s summit into freezing blackness, Able meets root-mother Kulili beneath glowing fish and honors an unarmed truce.",
          [{ label: "Parley in Kulili’s abyss", hash: "#wizard-knight-timeline?event=wk-k-kulili-abyss" }, { label: "Oath to face Kulili", hash: "#wizard-knight-oaths?item=oath-kulili" }]),
        v("w1-able/three-year-return", "Aelfrice Sea", "Surfacing after three lost years", "The Knight, Ch. 28", ["K28"],
          "Rising from Kulili’s timeless depths back to open water, Able rejoins Captain Kerl’s ship and learns three full Mythgarthr years elapsed during his brief stay below.",
          [{ label: "Three years lost in Aelfrice", hash: "#wizard-knight-timeline?event=wk-k-three-years" }]),
        v("w1-able/round-tower", "Round Tower", "Thunrolf’s denunciation at supper", "The Knight, Ch. 28–30", ["K28", "K29", "K30"],
          "Reclaiming Sword Breaker from Kerl’s cedar chest, Able climbs into Lord Thunrolf’s Round Tower, where Thunrolf traps Pouk into naming his master and marches six knights upslope.",
        ),
        v("w1-able/crater-rim", "Mountain of Fire Rim", "Pouk hurled from Osterling terrace", "The Knight, Ch. 30", ["K30"],
          "At sunset above lowland night, Thunrolf shoves boulder-chained Pouk off the fingernail terrace, shames his knights, and locks the second wrist-gyve onto himself beside Able.",
          [{ label: "Crater descent into Muspel", hash: "#wizard-knight-timeline?event=wk-k-muspel" }]),
        v("w1-able/muspel-floor", "Muspel Fire Floor", "Dragon parley on scorching cliffs", "The Knight, Ch. 30", ["K30"],
          "Wrenching Thunrolf’s sword into a flaming fissure, Able hurls a hot stone at a winged Muspel dragon whose jaws hold Garsecg’s booming face, buying Pouk’s life.",
        ),
        v("w1-able/warped-rock", "Sulfurous Crevice", "Bent rocky climb carrying Pouk", "The Knight, Ch. 30–31", ["K30", "K31"],
          "Ripping the iron staple barehanded from Pouk’s boulder, Able and silent Thunrolf haul broken-legged Pouk through an endlessly warped rocky zone beneath Aelfrice’s border.",
        ),
        v("w1-able/starlit-rim", "Mountain of Fire Rim", "Emerging one exact year later", "The Knight, Ch. 31", ["K31"],
          "Nearly forgetting America and Bold Berthold on the bent ascent, the three emerge into cool starlight and learn one Mythgarthr year to the day passed outside.",
          [{ label: "Exact one-year Muspel shift", hash: "#wizard-knight-timeline?event=wk-k-one-year" }]),
        v("w1-able/coastal-north", "Round Tower", "Sailing north to Sheerwall and War Way", "The Knight, Ch. 31, 34, 43", ["K31", "K34", "K43"],
          "Descending to coastal Seagirt, Able sails north past Thortower, drinks Baki’s Fire Aelf blood at Sheerwall, adopts plain green arms, and marches north up the War Way.",
          [{ label: "Baki’s blood-healing at Sheerwall", hash: "#wizard-knight-oaths?item=blood-baki-able" }]),
        v("w1-able/michaels-pool", "Michael’s Pool", "Four-winged Michael summons Valfather", "The Knight, Ch. 44", ["K44"],
          "Gylf leads Able to a sunlit glade where Setr’s armory gleams beneath clear water; Kleos knight Sir Michael forces one-eyed Valfather to kneel before sinking into Aelfrice.",
          [{ label: "Sir Michael at the forest pool", hash: "#wizard-knight-timeline?event=wk-k-michael-pool" }]),
        v("w1-able/aelfrice-toug", "Aelfrice Forest", "Finding unaged mute Toug in Aelfrice", "The Knight, Ch. 67", ["K67"],
          "After freeing blind Berthold from Bymir’s farm in Jotunland, Able steps back into Aelfrice woods, hears wind chant both his names, and recovers unaged mute Toug.",
        ),
        v("w1-able/griffin-grotto", "Grotto of the Griffin", "Carved griffin head and prophecy", "The Knight, Ch. 68", ["K68"],
          "Emerging through a mountain gorge back to Mythgarthr, Able hears the White Griffin prophesy against Grengarm and learns Disiri silenced Toug until Able wins Eterne.",
          [{ label: "Eterne drawn in the grotto", hash: "#wizard-knight-timeline?event=wk-k-eterne-grotto" }]),
        v("w1-able/well-dives", "Aelfrice Sea", "Six dives down the Griffin well", "The Knight, Ch. 68", ["K68"],
          "Ballasted with stones, Able dives six times down the freezing well into non-suffocating Aelfrice waters and hauls up golden-ringed mail tangled around the dark blade Eterne.",
          [{ label: "Eterne’s custody chain", hash: "#wizard-knight-oaths?item=relic-eterne" }]),
        v("w1-able/grotto-battle", "Grotto of the Griffin", "Phantom knights and Morcaine freed", "The Knight, Ch. 68–69", ["K68", "K69"],
          "Drawing Eterne summons unworthy phantom knights against erupting Grengarm; Able frees tall flame-fingered Princess Morcaine from the turned altar and gifts Sword Breaker to Toug.",
        ),
        v("w1-able/skai-ascent", "Valfather’s Castle", "Slaying Grengarm and rolling inverted", "The Knight, Ch. 69", ["K69"],
          "Riding the White Griffin above night clouds, Able kills Grengarm with Eterne, falls, is caught by valkyrie Alvit, swears battle against Winter Giants, and lands on crystal cobbles.",
          [{ label: "Grengarm slain and Skai ascent", hash: "#wizard-knight-timeline?event=wk-k-grengarm-skai" }, { label: "Battle oath sealed by Alvit", hash: "#wizard-knight-oaths?item=oath-alvit" }]),
      ],
    },
    // 2. Solo companion route: Queen Disiri
    {
      name: curly("Queen Disiri"),
      major: false,
      tint: "#447350",
      time: curly("Ch. 7–9, 67–68 · Moss queen crossing the Celidon threshold"),
      note: curly("Rising from Aelfrice’s deep forest to claim Able beside the Griffin river, Queen Disiri releases his manhood, dubs him knight in slow lower time, and guards young Toug until Eterne is drawn."),
      refs: src.refs([CITE.K07, CITE.K09, CITE.K67, CITE.K68]),
      visits: [
        v("w1-disiri/aelfrice-out", "Aelfrice Forest", "Rising from Aelfrice’s mossy floor", "The Knight, Ch. 7", ["K07"],
          "Leaving Aelfrice’s giant timber, moss-robed Disiri crosses upward into Celidon’s night woodland to draw Able out of boyhood and claim his vow."),
        v("w1-disiri/griffin-river", "Grotto of the Griffin", "Manhood released beside the Griffin", "The Knight, Ch. 7–8", ["K07", "K08"],
          "Beside the northern mountain river Disiri binds Able in mutual love, promises him a knight’s sword, and watches him return with Ulfa’s son Toug."),
        v("w1-disiri/accolade", "Aelfrice Forest", "Dubbing Sir Able and silencing Toug", "The Knight, Ch. 9, 67–68", ["K09", "K67", "K68"],
          "Back in slow Aelfrice woods Disiri knights Sir Able, seals his promise to find a blade, and holds young Toug unaged and mute until Able pulls Eterne from the well."),
      ],
    },
    // 3. Solo companion route: Sir Toug
    {
      name: curly("Sir Toug"),
      major: false,
      tint: "#617c4c",
      time: curly("Ch. 8–9, 67–69 · Boy kept unaged in Aelfrice"),
      note: curly("Led into Aelfrice as Ulfa’s young son, Toug stays unaged and mute across years of Mythgarthr war until Able recovers him, wins Eterne, and yields Sword Breaker beside the Griffin."),
      refs: src.refs([CITE.K08, CITE.K09, CITE.K67, CITE.K68, CITE.K69]),
      visits: [
        v("w1-toug/celidon", "Bluestone Ruin", "Joining Able from northern Celidon", "The Knight, Ch. 8", ["K08"],
          "Leaving Ulfa’s cottage in northern Celidon, young Toug accompanies newly grown Able toward the hidden slope into Aelfrice."),
        v("w1-toug/aelfrice-wait", "Aelfrice Forest", "Held unaged in Aelfrice’s slow clock", "The Knight, Ch. 9, 67", ["K09", "K67"],
          "Remaining beneath Disiri’s protection while years pass in Mythgarthr, Toug stays a mute youth until Able steps back into Aelfrice after Jotunland."),
        v("w1-toug/grotto-sword", "Grotto of the Griffin", "Voice restored and Sword Breaker gifted", "The Knight, Ch. 68–69", ["K68", "K69"],
          "When Able hauls Eterne from the well, Disiri’s spell breaks; Toug recovers his speech, accepts Sword Breaker, and rides the White Griffin aloft behind Able."),
      ],
    },
    // 4. Solo companion route: Pouk Badeye
    {
      name: curly("Pouk Badeye"),
      major: false,
      tint: "#b56132",
      time: curly("Ch. 15–31 · Western Trader to Muspel’s fire floor"),
      note: curly("Sailing south with Able from northern Celidon, Pouk is hurled boulder-chained into the Mountain of Fire by Lord Thunrolf and hauled broken-legged out of Muspel one Mythgarthr year later."),
      refs: src.refs([CITE.K15, CITE.K16, CITE.K28, CITE.K29, CITE.K30, CITE.K31]),
      visits: [
        v("w1-pouk/sail", "Bluestone Ruin", "Boarding Western Trader as Able’s guide", "The Knight, Ch. 15–16", ["K15", "K16"],
          "Recruited in northern Celidon after Old Man Toug’s parting, one-eyed Pouk sails south with Able and waits out Able’s three lost Aelfrice years."),
        v("w1-pouk/round-tower", "Round Tower", "Tricked into naming Able his master", "The Knight, Ch. 29–30", ["K29", "K30"],
          "At supper in Thunrolf’s Round Tower, Pouk loudly acknowledges serving Able, prompting Thunrolf to forge iron shackles for the midnight ascent."),
        v("w1-pouk/crater", "Mountain of Fire Rim", "Hurled boulder-chained off the terrace", "The Knight, Ch. 30", ["K30"],
          "Shoved over the volcano’s fingernail ledge chained to a heavy rock, Pouk plunges straight past Aelfrice down to Muspel’s scorching cliffs."),
        v("w1-pouk/muspel", "Muspel Fire Floor", "Rescued beneath Garsecg’s dragon jaws", "The Knight, Ch. 30", ["K30"],
          "Lying broken-legged on blazing basalt, Pouk survives after Able faces down Garsecg’s fire dragon and wrenches the iron staple out of his boulder."),
        v("w1-pouk/crevice", "Sulfurous Crevice", "Carried up the warped lower passage", "The Knight, Ch. 30–31", ["K30", "K31"],
          "Hauled upward on Able and Thunrolf’s shoulders through crooked suffocating rock, Pouk clings to consciousness until cold night air meets them."),
        v("w1-pouk/rim-return", "Mountain of Fire Rim", "Emerging one Mythgarthr year later", "The Knight, Ch. 31", ["K31"],
          "Reaching cool starlight atop the volcano rim, Pouk learns one exact Mythgarthr year vanished during their single desperate climb."),
      ],
    },
    // 5. Solo antagonist/ally route: Setr / Garsecg
    {
      name: curly("Setr / Garsecg"),
      major: false,
      tint: "#2e6b82",
      time: curly("Ch. 22–30 · Sea Aelf king and Muspel dragon aspect"),
      note: curly("Healing wounded Able in Aelfrice’s Sapphire Sea as Sea Aelf Garsecg, Setr judges him inside the fire-opal Tower of Glas, is unmasked in rooftop sunlight, and speaks through a Muspel dragon’s jaws."),
      refs: src.refs([CITE.K22, CITE.K23, CITE.K26, CITE.K27, CITE.K30]),
      visits: [
        v("w1-setr/sea", "Aelfrice Sea", "Healing Able as Sea Aelf Garsecg", "The Knight, Ch. 22", ["K22"],
          "Drawing wounded Able from kelpie waters, silver-haired Garsecg knits his Osterling stab wound and reveals Aelfrice’s hidden sea kingdom."),
        v("w1-setr/glas", "Tower of Glas", "Judging Able in the fire-opal hall", "The Knight, Ch. 23", ["K23"],
          "Enthroned midway up the towering fire-opal spire, dark-eyed Garsecg challenges Able over captive Uri and Baki yet lets the knight climb higher."),
        v("w1-setr/roof", "Isle of Glas Roof", "Unmasked beneath dappled Mythgarthr sun", "The Knight, Ch. 26", ["K26"],
          "Stepping into Mythgarthr’s orchard sunlight atop the tower strips away his fair Sea Aelf guise, exposing Setr’s scaled dragon nature."),
        v("w1-setr/kulili", "Kulili’s Abyss", "Fearing root-mother Kulili’s depths", "The Knight, Ch. 27", ["K27"],
          "Watching Able dive down the valley water-gate toward Kulili’s abyss, Setr warns that even Sea Aelf lords dread the white root-mother below."),
        v("w1-setr/muspel", "Muspel Fire Floor", "Speaking through a winged Muspel dragon", "The Knight, Ch. 30", ["K30"],
          "When Able hurls a hot stone across Muspel’s fire floor, Garsecg’s booming face manifests inside a winged volcano dragon’s jaws to grant Pouk’s life."),
      ],
    },
    // 6. Solo companion route: Gylf
    {
      name: curly("Gylf"),
      major: false,
      tint: "#8e733b",
      time: curly("Ch. 11, 44, 67 · Wild Hunt hound across the threshold"),
      note: curly("Traded to Able by the Bodachan near the Griffin watershed, Gylf tracks across Mythgarthr, guides Able to Sir Michael’s sunlit pool, and steps unafraid beneath Aelfrice’s giant trees."),
      refs: src.refs([CITE.K11, CITE.K44, CITE.K67]),
      visits: [
        v("w1-gylf/griffin", "Grotto of the Griffin", "Traded to Able near northern peaks", "The Knight, Ch. 11", ["K11"],
          "Claimed from the Bodachan beside Celidon’s mountain roads, the great hound Gylf adopts Able as master and guards him across the northern border."),
        v("w1-gylf/pool", "Michael’s Pool", "Leading Able to Sir Michael’s glade", "The Knight, Ch. 44", ["K44"],
          "Picking up the scent of older powers off the War Way, Gylf guides Able to the clear forest pool where Setr’s armory glints below and Sir Michael appears."),
        v("w1-gylf/aelfrice", "Aelfrice Forest", "Entering Aelfrice’s slow woods with Able", "The Knight, Ch. 67", ["K67"],
          "Following Able down from Jotunland into Aelfrice’s deep moss timber, Gylf pads easily across worlds until Able recovers mute Toug."),
      ],
    },
    // 7. Solo upper-world route: Parka of Kleos
    {
      name: curly("Parka of Kleos"),
      major: false,
      tint: "#946476",
      time: curly("Ch. 1 · Fate spinner descending from Kleos"),
      note: curly("Spinning living fate-threads from World 2, Parka descends to her coastal cavern beneath Bluestone Cliff to name the boy Able of the High Heart and bite off his future bowstring."),
      refs: src.refs([CITE.K01]),
      visits: [
        v("w1-parka/kleos", "Kleos Threshold", "Spinning living cords above Skai", "The Knight, Ch. 1", ["K01"],
          "Belonging to higher Kleos alongside Sir Michael, Parka weaves living fate-threads linking mortal cliffs with upper realms."),
        v("w1-parka/cave", "Parka’s Cave", "Naming Able beneath Bluestone", "The Knight, Ch. 1", ["K01"],
          "Receiving the boy out of Aelfrice’s dark rear tunnel, razor-toothed Parka renames him Able of the High Heart and gives him three black seeds and her spun cord."),
      ],
    },
    // 8. Bonded Khimairae pair: Baki & Uri
    {
      name: curly("Baki & Uri"),
      major: false,
      tint: "#b84434",
      time: curly("Ch. 23–34 · Fire Aelf Khimairae from Glas to Celidon"),
      note: curly("Captured together on Glas’s fire-opal stair and restored by morning sunlight atop the tower roof, bonded Fire Aelf Uri and Baki follow Able onto Mythgarthr’s coast and heal him in blood at Sheerwall."),
      refs: src.refs([CITE.K23, CITE.K24, CITE.K25, CITE.K34]),
      visits: [
        v("w1-khim/glas", "Tower of Glas", "Captured on the blazing fire-opal stair", "The Knight, Ch. 23", ["K23"],
          "Shrunken and wing-bound inside Setr’s tower, Fire Aelf Khimairae Uri and Baki are taken into Able’s care during his upward dash past Garsecg."),
        v("w1-khim/roof", "Isle of Glas Roof", "Restored copper-red in morning sunlight", "The Knight, Ch. 24–25", ["K24", "K25"],
          "Bathing in Mythgarthr’s dawn light atop Glas’s orchard roof restores Uri and Baki’s fiery vigor and seals their loyalty to Able."),
        v("w1-khim/celidon", "Round Tower", "Crossing onto southern Celidon’s coast", "The Knight, Ch. 31, 34", ["K31", "K34"],
          "Accompanying Able back to mortal shores and northward past Kingsdoom, Baki feeds Able Fire Aelf blood at Sheerwall to save his life."),
      ],
    },
  ];

  for (const r of routes) r.stops = r.visits.map((x) => x.place);
  return {
    title: "The Knight",
    unit: "book",
    series: TITLE,
    limits: curly("Leads with Sir Able of the High Heart’s complete unbroken Volume 1 vertical odyssey from America to Skai, paired with solo companion arcs for Disiri, Toug, Pouk, Setr/Garsecg, Gylf, Parka, and Baki & Uri."),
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
    // 1. ONE continuous unbroken Volume 2 journey for Sir Able of the High Heart (32 stops!)
    {
      name: curly("Sir Able of the High Heart"),
      major: true,
      tint: "#6d4e8c",
      time: curly("Ch. 1–40 · Complete vertical odyssey across The Wizard"),
      note: curly("Follows Able unbroken through twenty years in Skai, his return to Mythgarthr, Dream Meadow, Mag’s beach, the Aelfrice sea rescue, Thortower’s buried stairs down to Niflheim’s Ice Throne, high-summer Greenflood, and Art’s slow-time epilogue awaiting Kleos."),
      refs: src.refs([
        CITE.W03, CITE.W05, CITE.W21, CITE.W22, CITE.W24, CITE.W26, CITE.W27,
        CITE.W32, CITE.W33, CITE.W34, CITE.W35, CITE.W36, CITE.W37, CITE.W38, CITE.W39, CITE.W40,
      ]),
      visits: [
        v("w2-able/valfather-hall", "Valfather’s Castle", "Twenty Skai years as Drakoritter", "The Wizard, Ch. 3, 5", ["W03", "W05"],
          "Presented by Alvit in Valfather’s star-like stronghold, Able fights twenty Skai years while mead dulls earthly memory, earning green-and-gold arms and the flying steed Cloud.",
          [{ label: "Twenty years aloft in Skai", hash: "#wizard-knight-timeline?event=wk-w-20yr-skai" }, { label: "Cloud’s custody and recall", hash: "#wizard-knight-oaths?item=relic-cloud" }]),
        v("w2-able/old-night", "Old Night Void", "Winter raid and giant’s glove", "The Wizard, Ch. 3, 24", ["W03", "W24"],
          "Raiding sunless, freezing Old Night beside hammer-wielding Thunor, Able’s band shelters inside a sleeping giant’s five-branched glove and learns to grow to giant height."),
        v("w2-able/folkvangr", "Folkvangr", "The Lady’s wildflower meadow hall", "The Wizard, Ch. 3", ["W03"],
          "Lent to the Valfather’s youngest daughter, Able lays his sword before the Lady of Folkvangr amid shifting courts, a thousand hives of golden bees, and four chariot cats."),
        v("w2-able/bridge", "Bridge of Swords", "Modgud’s razor-edged sky crossing", "The Wizard, Ch. 24", ["W24"],
          "Riding with Thunor over the gleaming Bridge of Swords, Able faces barefoot, skull-faced giantess Modgud, a guardian he later warns Queen Idnn she too must meet."),
        v("w2-able/mimir", "Spring Mimir", "Memory restored at spring Mimir", "The Wizard, Ch. 5", ["W05"],
          "Drinking from sacred spring Mimir washes away the Valfather’s numbing mead, restoring Able’s longing for Disiri and opening a backward glimpse down onto mortal shores."),
        v("w2-able/bluestone-visit", "Bluestone Ruin", "Dragon Knight visits boy Able", "The Wizard, Ch. 5", ["W05"],
          "Through Mimir’s waters Able projects himself across time onto Bluestone Island as the Dragon Knight, silently watching his own younger boy-self drink Mythgarthr water.",
          [{ label: "Dead Drakoritter reading", hash: "#wizard-knight-oaths?item=hyp-dead-drakoritter" }]),
        v("w2-able/non-power", "Valfather’s Castle", "Swearing the Valfather’s non-power oath", "The Wizard, Ch. 5, 24", ["W05", "W24"],
          "Winning leave to descend for Disiri and Ulfa, Able vows never to wield Skai authority in Mythgarthr lest mortals worship him as a rival to Valfather.",
          [{ label: "Valfather’s non-power oath", hash: "#wizard-knight-oaths?item=oath-valfather" }]),
        v("w2-able/mythgarthr-drop", "Grotto of the Griffin", "Returning to winter’s northern mountains", "The Wizard, Ch. 3, 27", ["W03", "W27"],
          "Descending astride Cloud in dragon-crested helm, Able drops into Jotunland’s snowstorm to discover fewer than two mortal months elapsed during his twenty Skai years.",
          [{ label: "Able returns from Skai", hash: "#wizard-knight-timeline?event=wk-w-able-returns" }]),
        v("w2-able/dream-hills", "Dream Meadow", "Sunlit Dream hills and lost-love door", "The Wizard, Ch. 5, 21–22", ["W05", "W21", "W22"],
          "Drawing Toug into fourth-level Dream hills—and later bargaining with Thiazi—Able passes through heartbeat darkness onto restored Goldenlawn’s marigolds and dead kinsfolk.",
          [{ label: "Thiazi’s lost-love bargain", hash: "#wizard-knight-timeline?event=wk-w-lost-love" }]),
        v("w2-able/parka-breakers", "Parka’s Cave", "Carrying trembling Mani to Parka", "The Wizard, Ch. 22", ["W22"],
          "Walking nearly a league down Lady Lis’s sand tunnel carrying frightened Mani, Able kneels before spinning Parka by the surf and strips off mail and Eterne to swim.",
          [{ label: "Thiazi’s alternating boon", hash: "#wizard-knight-oaths?item=oath-thiazi" }]),
        v("w2-able/mag-scroll", "Isle of Glas Roof", "Reading Mag’s scroll and memory recovery", "The Wizard, Ch. 22", ["W22"],
          "Swimming to gem-fine sand beneath a fixed sun, Able meets his mother Mag, reads her poison testament in the heart’s country, recovers Aelfrice childhood memories, and exits the glass tube."),
        v("w2-able/fog-descent", "Aelfrice Forest", "Down pathless slopes in yellowing fog", "The Wizard, Ch. 26", ["W26"],
          "After Utgard’s battle, freezing mist draws Able, Uri, and Gylf down leagues of giant Aelfrice timber onto bare cliffs overlooking five tiny shapes atop Glas.",
          [{ label: "Sea dragons in Aelfrice", hash: "#wizard-knight-timeline?event=wk-w-sea-dragons" }]),
        v("w2-able/garsecg-beach", "Aelfrice Shore", "Garsecg admits he is dragon Setr", "The Wizard, Ch. 26", ["W26"],
          "On shingle sand below the cliffs, venerable Garsecg embraces Able, openly confesses he is Muspel dragon Setr sired by a Mythgarthr king, and blames white Kulili."),
        v("w2-able/phantom-ships", "Aelfrice Sea", "Eterne summons Sir Hunbalt’s longships", "The Wizard, Ch. 26", ["W26"],
          "Unsheathing Eterne clears the fog into mirror light and raises bearded spectral rowers aboard embroidered longships; Able cleaves a shark and cries Disiri’s name to halt Kulili."),
        v("w2-able/abyss-vision", "Kulili’s Abyss", "Unspoken vision in dark seabed", "The Wizard, Ch. 26", ["W26"],
          "Melting underwater into luminous white mist, merciful Kulili guides Able down into the pitch-black seafloor abyss to behold a secret he refuses to write even to Ben."),
        v("w2-able/tower-rescue", "Tower of Glas", "Rescuing four under seven dragons", "The Wizard, Ch. 26", ["W26"],
          "While seven multicolored dragons wheel overhead, Able and dead Sir Hunbalt load wounded Toug, Etela, Lynnet, and blind Vil aboard the phantom longship from the tower beach."),
        v("w2-able/setr-strangled", "Aelfrice Shore", "Vil strangles Setr and Garvaon ascends", "The Wizard, Ch. 26", ["W26"],
          "Back ashore where Svon and Garvaon arrive, Setr kills Garvaon before blind Vil and Etela strangle the dragon with Parka’s bowstring and Alvit lifts Garvaon toward Skai."),
        v("w2-able/thortower-upper", "Thortower Upper Hall", "Trial by arms and Red Room", "The Wizard, Ch. 32, 35", ["W32", "W35"],
          "After defeating undead Loth before Gaynor and Queen Idnn, Able slips out to scout Kingsdoom’s wall ditch on Cloud, is ambushed, and is sentenced below.",
          [{ label: "Trial by arms at Thortower", hash: "#wizard-knight-timeline?event=wk-w-trial-arms" }]),
        v("w2-able/level-12", "Thortower Level 12", "Welded gyves, Org, and stolen sword", "The Wizard, Ch. 33–35", ["W33", "W34", "W35"],
          "Chained beside silent Org on a buried floor wide as Forcetti after Uri brings a thirsting Ice-Aelf blade, Able is freed when defeated Arnthor snaps his irons by sorcery.",
          [{ label: "Dungeon sword stolen by Uri", hash: "#wizard-knight-timeline?event=wk-w-dungeon-sword" }, { label: "Sixth Fate blade custody", hash: "#wizard-knight-oaths?item=relic-sixth-fate" }]),
        v("w2-able/aelfrice-stairs", "Aelfrice Shore", "Railingless stairs past level fifteen", "The Wizard, Ch. 35", ["W35"],
          "Pricking Lord Escan with the stolen sword, Able frees Lord Colle and marches down uncounted ancient stairs onto twilight shingle beneath starry spring-green Celidon overhead.",
          [{ label: "Descent to World 7", hash: "#wizard-knight-timeline?event=wk-w-down-niflheim" }]),
        v("w2-able/crevice-dragon", "Sulfurous Crevice", "Blinding a rushing Muspel dragon", "The Wizard, Ch. 35", ["W35"],
          "Entering a choking marble-cliff fissure into Muspel’s scorching dark, Able drives his blade through a roaring fire dragon’s eye as terrified Escan tumbles farther downward."),
        v("w2-able/ice-throne", "Niflheim Ice Throne", "Defying the seventh world’s low god", "The Wizard, Ch. 35", ["W35"],
          "Beneath hanging curtains of color-draining ice, Escan kneels while upright Able defies the toad-and-dragon Most Low God; its claim to be Elysion shatters the vault in quakes."),
        v("w2-able/muspel-rain", "Muspel Fire Floor", "Muspel fire drives the beast away", "The Wizard, Ch. 35", ["W35"],
          "Ox-sized ice boulders and pouring Muspel fire expose the fleeing creature’s sore-covered back, clearing the scorched stone climb back toward Aelfrice’s shore."),
        v("w2-able/escan-double", "Aelfrice Shore", "Aelf feast and Escan’s seated double", "The Wizard, Ch. 35", ["W35"],
          "Forest and sea Aelf bring apples and Disiri’s summons; rising to depart, Able sees a second Escan still seated rapturously by the waves while living Escan whispers he knows.",
          [{ label: "Escan’s rapturous Aelfrice double", hash: "#wizard-knight-oaths?item=claim-escan-double" }]),
        v("w2-able/climb-level-12", "Thortower Level 12", "Ascending buried ruins beneath Thortower", "The Wizard, Ch. 35–36", ["W35", "W36"],
          "Hauling shaken Escan up the uncounted subterranean steps from Aelfrice’s shore, Able regains the silent twelfth dungeon after half a subjective day below."),
        v("w2-able/summer-kingsdoom", "Thortower Upper Hall", "Spring leaps straight into high summer", "The Wizard, Ch. 36–37", ["W36", "W37"],
          "Reaching daylight from early spring, Able and Escan step into high-summer ruined Kingsdoom, relieve Redhall, break Valfather’s weather oath, and march south for Arnthor.",
          [{ label: "Fight before Redhall’s gate", hash: "#wizard-knight-timeline?event=wk-w-redhall-gate" }]),
        v("w2-able/burning-camp", "Round Tower", "Six Fates and the sword swap", "The Wizard, Ch. 37–39", ["W37", "W38", "W39"],
          "Beneath Burning Mountain, Marder tells the Six Fates, Lothur grants three wishes, and Arnthor returns Eterne in exchange for Uri’s gray-blazing Ice-Aelf sword.",
          [{ label: "Eterne swapped for Sixth Fate", hash: "#wizard-knight-timeline?event=wk-w-sword-swap" }]),
        v("w2-able/greenflood", "Greenflood Fords", "River Battle, helm visions, blood covenant", "The Wizard, Ch. 40", ["W40"],
          "Cloud departs to Skai; Able summons two thousand Aelf; Arnthor slays Black Caan and dies; Setr’s helm unveils Ben and bright-shadow Valfather before Art embodies Disiri in blood.",
          [{ label: "The River Battle at Greenflood", hash: "#wizard-knight-timeline?event=wk-w-river-battle" }, { label: "Setr’s Old Helm visions", hash: "#wizard-knight-oaths?item=relic-helm" }, { label: "Art’s blood covenant with Disiri", hash: "#wizard-knight-oaths?item=blood-art-disiri" }]),
        v("w2-able/aelfrice-woods", "Aelfrice Forest", "Slow-time woods with Disiri and Farvan", "The Wizard, Ch. 40", ["W40"],
          "Casting Setr’s helm into dawn-lit Greenflood, Art enters Aelfrice with green-eyed Disiri and talking puppy Farvan, watching Wistan knighted and Berthold slay Schildstarr above.",
          [{ label: "Art signs his letter in Aelfrice", hash: "#wizard-knight-timeline?event=wk-letter" }]),
        v("w2-able/kelpie-shallows", "Aelfrice Shore", "Playing along the kelpie shallows", "The Wizard, Ch. 40", ["W40"],
          "Beside Aelfrice’s quiet sea where time lingers while mortal seasons race overhead, Art and Disiri play as children while Art finishes writing his two-volume letter to Ben.",
          [{ label: "Valfather as bright shadow", hash: "#wizard-knight-oaths?item=helm-valfather" }]),
        v("w2-able/michael-delivery", "Michael’s Pool", "Michael finds Art and carries letter", "The Wizard, Ch. 40", ["W40"],
          "Just as he once sank through the woodland pool seeking Sir Able of the High Heart, Sir Michael finds Art in Aelfrice and arranges delivery of the chronicle to Ben.",
          [{ label: "Berthold seen as Ben in helm", hash: "#wizard-knight-oaths?item=helm-berthold-ben" }]),
        v("w2-able/kleos-call", "Kleos Threshold", "Recruited for an unnamed great lord", "The Wizard, Ch. 40", ["W40"],
          "Signing Arthur Ormsby, Art agrees to depart soon with Michael to champion a great lord in need of a knight—permitted to bring Disiri beside him.",
          [{ label: "Unresolved fates at letter’s close", hash: "#wizard-knight-oaths?item=claim-open-endings" }]),
      ],
    },
    // 2. Solo route: Lord Escan (ends at Thortower Upper Hall after Niflheim Ice Throne!)
    {
      name: curly("Lord Escan"),
      major: true,
      tint: "#963c36",
      time: curly("Ch. 35–36 · Earl Marshal’s descent to Niflheim & summer return"),
      note: curly("Driven at swordpoint down Thortower’s railingless stairs by freed Able, Earl Marshal Escan kneels before Niflheim’s Most Low God, leaves a rapturous double seated on Aelfrice’s shore, and re-emerges into high-summer Kingsdoom."),
      refs: src.refs([CITE.W32, CITE.W35, CITE.W36]),
      visits: [
        v("w2-escan/upper", "Thortower Upper Hall", "Sentencing Able beneath Kingsdoom", "The Wizard, Ch. 32, 35", ["W32", "W35"],
          "Serving as Earl Marshal under Lord Gaynor, Escan commands Able’s imprisonment in Thortower’s twelfth dungeon and visits him to gloat before his execution."),
        v("w2-escan/level-12", "Thortower Level 12", "Seized at swordpoint in the dark vault", "The Wizard, Ch. 35", ["W35"],
          "Finding Able’s welded irons shattered by Arnthor’s sorcery, Escan is pricked by Uri’s Ice-Aelf sword and forced downward past level fifteen."),
        v("w2-escan/shore-down", "Aelfrice Shore", "Stepping onto starry Aelfrice shingle", "The Wizard, Ch. 35", ["W35"],
          "Emerging from uncounted stone stairs onto twilight shingle beneath starry spring Celidon, shaken Escan follows Able toward the marble cliffs."),
        v("w2-escan/crevice", "Sulfurous Crevice", "Tumbling down the smoking Muspel rift", "The Wizard, Ch. 35", ["W35"],
          "As Able drives his blade through a roaring dragon’s eye in the sulfurous cliff fissure, panicked Escan slides straight downward into frozen Niflheim."),
        v("w2-escan/niflheim", "Niflheim Ice Throne", "Kneeling before the Most Low God", "The Wizard, Ch. 35", ["W35"],
          "Beneath hanging curtains of color-draining ice, terrified Escan drops to his knees while Able stands upright and defies the seventh world’s low god."),
        v("w2-escan/muspel", "Muspel Fire Floor", "Fleeing quakes and falling ice boulders", "The Wizard, Ch. 35", ["W35"],
          "Escaping through pouring Muspel fire as seismic cracks topple ox-sized ice boulders, Escan scrambles upward behind Able toward Aelfrice."),
        v("w2-escan/double", "Aelfrice Shore", "Leaving a rapturous double by the waves", "The Wizard, Ch. 35", ["W35"],
          "Feasted with Aelf apples beside the shore, departing Escan glances back at his own double still seated rapturously by the water and whispers he knows.",
          [{ label: "Escan’s seated Aelfrice double", hash: "#wizard-knight-oaths?item=claim-escan-double" }]),
        v("w2-escan/level-12-up", "Thortower Level 12", "Climbing uncounted buried stairs upward", "The Wizard, Ch. 35–36", ["W35", "W36"],
          "Hauled back up the forgotten steps into the silent twelfth floor, humbled Escan vows obedience to Able’s campaign."),
        v("w2-escan/upper-return", "Thortower Upper Hall", "Emerging into high-summer ruined Kingsdoom", "The Wizard, Ch. 36", ["W36"],
          "Stepping out of Thortower’s dark stairs into blazing high summer, Escan discovers months elapsed overhead and rides with Able to relieve Redhall."),
      ],
    },
    // 3. Solo route: Queen Disiri
    {
      name: curly("Queen Disiri"),
      major: false,
      tint: "#447350",
      time: curly("Ch. 35, 40 · Summons, Greenflood blood covenant & Aelfrice epilogue"),
      note: curly("Summoning Able from Aelfrice’s shore, Queen Disiri rises at the Greenflood River Battle to take human form through Art’s blood, plays beside the kelpie shallows, and prepares to accompany him to Kleos."),
      refs: src.refs([CITE.W35, CITE.W40]),
      visits: [
        v("w2-disiri/forest", "Aelfrice Forest", "Awaiting Able through slow Aelfrice seasons", "The Wizard, Ch. 35", ["W35"],
          "Holding court amid Aelfrice’s moss forest while Celidon’s war escalates above, Queen Disiri dispatches woodland Aelf to intercept Able at the sea cliffs."),
        v("w2-disiri/shore", "Aelfrice Shore", "Sending apples and urgent summons", "The Wizard, Ch. 35", ["W35"],
          "Disiri’s messengers bring apples and her summons to Able and Escan beside the marble cove after their escape from Niflheim."),
        v("w2-disiri/greenflood", "Greenflood Fords", "Embodied in Art’s blood after battle", "The Wizard, Ch. 40", ["W40"],
          "Unveiled by Setr’s helm as mud-formed until she drinks mortal knight’s blood, Disiri accepts Art’s cut arm and stands beside him in warm human flesh.",
          [{ label: "Disiri’s reflected human form", hash: "#wizard-knight-oaths?item=helm-disiri" }]),
        v("w2-disiri/aelfrice-home", "Aelfrice Forest", "Slow woods with Art and Farvan", "The Wizard, Ch. 40", ["W40"],
          "Returning below with Art and talking puppy Farvan, Disiri watches mortal years glide by overhead until Sir Michael arrives from Kleos."),
        v("w2-disiri/kleos-leave", "Kleos Threshold", "Permitted to follow Art upward", "The Wizard, Ch. 40", ["W40"],
          "When Michael recruits Arthur Ormsby for an unnamed great lord, he confirms Disiri may accompany Art when the summons comes."),
      ],
    },
    // 4. Solo route: Sir Toug
    {
      name: curly("Sir Toug"),
      major: false,
      tint: "#617c4c",
      time: curly("Ch. 5, 26, 40 · Dream Meadow, Glas evacuation & Greenflood"),
      note: curly("Armed with the white-griffin shield in sunlit Dream Meadow, Sir Toug is later stranded atop Glas beneath seven dragons until Able evacuates him ashore to fight through to Greenflood."),
      refs: src.refs([CITE.W05, CITE.W26, CITE.W40]),
      visits: [
        v("w2-toug/grotto", "Grotto of the Griffin", "Rejoining returned Drakoritter in winter", "The Wizard, Ch. 3–5", ["W03", "W05"],
          "Meeting Able upon his sudden snowstorm return from Skai, young knight Sir Toug learns of Able’s twenty sky years and rides south beside him."),
        v("w2-toug/dream", "Dream Meadow", "Receiving the white-griffin shield in Dream", "The Wizard, Ch. 5", ["W05"],
          "Led by Able into fourth-level Dream hills beside Cloud and Laemphalt, Toug accepts the white-griffin shield and swears to respect the Valfather oath."),
        v("w2-toug/glas", "Tower of Glas", "Wounded and rescued under seven dragons", "The Wizard, Ch. 26", ["W26"],
          "Stranded atop Glas with Etela, Lynnet, and blind Vil, wounded Toug is carried down to Sir Hunbalt’s phantom longship while seven dragons wheel overhead."),
        v("w2-toug/shore", "Aelfrice Shore", "Landing ashore as Setr falls", "The Wizard, Ch. 26", ["W26"],
          "Reaching Aelfrice’s shingle beach with Able, Toug witnesses Garvaon’s death, Vil strangling Setr, and Alvit bearing Garvaon upward."),
        v("w2-toug/greenflood", "Greenflood Fords", "Standing beside Able at the River Battle", "The Wizard, Ch. 40", ["W40"],
          "Returning to Mythgarthr’s war, Toug fights through the final summer campaign culminating beside Greenflood’s bloodied fords."),
      ],
    },
    // 5. Solo antagonist route: Setr / Garsecg
    {
      name: curly("Setr / Garsecg"),
      major: false,
      tint: "#2e6b82",
      time: curly("Ch. 26 · Final confession and death on Aelfrice’s shore"),
      note: curly("Confessing his double birth as Garsecg and Muspel dragon Setr on Aelfrice’s shingle beach, the dragon king wheels above the Tower of Glas evacuation before blind Vil strangles him with Parka’s bowstring."),
      refs: src.refs([CITE.W26]),
      visits: [
        v("w2-setr/beach", "Aelfrice Shore", "Confessing his dragon lineage to Able", "The Wizard, Ch. 26", ["W26"],
          "Embracing Able beneath yellowing Aelfrice cliffs, venerable Garsecg admits he is dragon Setr sired by a Mythgarthr king and warns against Kulili."),
        v("w2-setr/glas", "Tower of Glas", "Wheeling above the evacuating longship", "The Wizard, Ch. 26", ["W26"],
          "Joining seven multicolored dragons circling Glas’s fire-opal peak, Setr dives after Sir Hunbalt’s spectral oarsmen as they ferry Able’s wounded friends away."),
        v("w2-setr/death", "Aelfrice Shore", "Slaying Garvaon and strangled by Vil", "The Wizard, Ch. 26", ["W26"],
          "Killing Sir Garvaon on the beach, Setr is strangled in turn when blind Vil and Etela cinch Parka’s living fate-thread bowstring around his throat."),
      ],
    },
    // 6. Solo royal route: King Arnthor
    {
      name: curly("King Arnthor"),
      major: false,
      tint: "#a87932",
      time: curly("Ch. 35–40 · Sorcery beneath Thortower to death at Greenflood"),
      note: curly("Shattering Able’s welded dungeon irons beneath Thortower by sorcery, King Arnthor marches to Burning Mountain, trades Eterne for the thirsting Sixth Fate blade, and dies victorious slaying Black Caan."),
      refs: src.refs([CITE.W35, CITE.W37, CITE.W38, CITE.W39, CITE.W40]),
      visits: [
        v("w2-arnthor/upper", "Thortower Upper Hall", "Defeated king contesting Kingsdoom’s throne", "The Wizard, Ch. 35", ["W35"],
          "Driven out of Kingsdoom by Gaynor’s usurpation and Osterling pressure, King Arnthor turns to hidden dragon-blood sorcery to break his champion loose."),
        v("w2-arnthor/dungeon", "Thortower Level 12", "Snapping Able’s welded gyves by sorcery", "The Wizard, Ch. 35", ["W35"],
          "Speaking across stone from afar, Arnthor shatters the welded iron shackles binding Able on Thortower’s twelfth buried floor, launching Able’s Niflheim descent."),
        v("w2-arnthor/camp", "Round Tower", "Swapping Eterne for the Sixth Fate blade", "The Wizard, Ch. 37–39", ["W37", "W38", "W39"],
          "Encamped beneath Burning Mountain, Arnthor returns Eterne to Able in exchange for Uri’s gray-blazing Ice-Aelf sword that thirsts for Osterling blood."),
        v("w2-arnthor/greenflood", "Greenflood Fords", "Black Caan slain and Arnthor’s death", "The Wizard, Ch. 40", ["W40"],
          "Charging across Greenflood’s shallows with the thirsting blade, Arnthor cuts down Black Caan and wins Celidon’s survival at the cost of his life."),
      ],
    },
    // 7. Solo upper-world route: Sir Michael
    {
      name: curly("Sir Michael"),
      major: false,
      tint: "#9c8044",
      time: curly("Ch. 40 · Kleos knight delivering Art’s letter to Ben"),
      note: curly("Descending from World 2 through the forest pool into slow-time Aelfrice, four-winged Sir Michael finds Arthur Ormsby, carries his two-volume chronicle to Ben, and summons him to serve a great lord."),
      refs: src.refs([CITE.W40]),
      visits: [
        v("w2-michael/kleos", "Kleos Threshold", "Descending from the second world", "The Wizard, Ch. 40", ["W40"],
          "Remembering his earlier woodland summons to Sir Able, four-winged Sir Michael steps downward from Kleos to seek the retired knight below."),
        v("w2-michael/pool", "Michael’s Pool", "Sinking through the clear woodland shaft", "The Wizard, Ch. 40", ["W40"],
          "Passing downward through the luminous forest pool where he once humbled Valfather, Michael enters Aelfrice’s quiet slow-time realm."),
        v("w2-michael/aelfrice", "Aelfrice Forest", "Collecting Art’s finished letter to Ben", "The Wizard, Ch. 40", ["W40"],
          "Finding Art and Disiri beside Aelfrice’s woods, Michael takes custody of the completed chronicle for delivery to Ben in America."),
        v("w2-michael/summons", "Kleos Threshold", "Bearing Art’s pledge upward", "The Wizard, Ch. 40", ["W40"],
          "Rising back toward Kleos, Michael carries Arthur Ormsby’s promise to answer his unnamed great lord’s call with Disiri at his side."),
      ],
    },
    // 8. Bonded Khimairae pair: Uri & Baki
    {
      name: curly("Uri & Baki"),
      major: false,
      tint: "#b84434",
      time: curly("Ch. 26, 33–40 · Fog descent & theft of the Sixth Fate blade"),
      note: curly("Guiding Able through yellowing Aelfrice fog to rescue Toug, Fire Aelf Uri and Baki later steal the thirsting Ice-Aelf sword into Thortower’s twelfth dungeon and witness its deadly swap at Burning Mountain."),
      refs: src.refs([CITE.W26, CITE.W33, CITE.W34, CITE.W39, CITE.W40]),
      visits: [
        v("w2-khim/fog", "Aelfrice Forest", "Guiding Able through yellowing Aelfrice mist", "The Wizard, Ch. 26", ["W26"],
          "Scouting down leagues of misty Aelfrice timber beside Able and Gylf, Uri helps locate Toug’s stranded band atop Glas’s distant spire."),
        v("w2-khim/dungeon", "Thortower Level 12", "Smuggling the thirsting Sixth Fate blade", "The Wizard, Ch. 33–34", ["W33", "W34"],
          "Slipping down to Thortower’s buried twelfth floor, Uri brings Able a gray-blazing Ice-Aelf sword stolen from deep winter chests."),
        v("w2-khim/camp", "Round Tower", "Watching the sword swap below the volcano", "The Wizard, Ch. 39", ["W39"],
          "Seen through Setr’s Old Helm as living coals beneath their bright Aelf sheen, Uri and Baki watch Arnthor claim the thirsting blade."),
        v("w2-khim/greenflood", "Greenflood Fords", "Rallying two thousand Aelf to the river", "The Wizard, Ch. 40", ["W40"],
          "Standing with Able’s summoned Aelf host at Greenflood, the Fire Aelf pair see the sword spend its fury on Black Caan’s army."),
      ],
    },
  ];

  for (const r of routes) r.stops = r.visits.map((x) => x.place);
  return {
    title: "The Wizard",
    unit: "book",
    series: TITLE,
    limits: curly("Leads with Sir Able of the High Heart’s complete unbroken Volume 2 vertical odyssey from Skai down to Niflheim and into Aelfrice, paired with solo arcs for Lord Escan, Queen Disiri, Sir Toug, Setr/Garsecg, King Arnthor, Sir Michael, and Uri & Baki."),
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
    drawBackdrop(),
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
    // Push mechanical groundline off-canvas (beowulf / yggdrasil / xibalba illuminated-folio pattern)
    horizon: 958,
    cartouche: [1202, 92],
    allEstimated: true,
    scale: { label: "SEVEN STACKED WORLDS · NOT TO SCALE" },
    axis: {
      x: 46,
      top: 44,
      bottom: 926,
      label: "WORLDS",
      ticks: [
        { y: 66, label: "1 · ELYSION" },
        { y: 144, label: "2 · KLEOS" },
        { y: 248, label: "3 · SKAI" },
        { y: 406, label: "4 · MYTHGARTHR" },
        { y: 584, label: "5 · AELFRICE" },
        { y: 738, label: "6 · MUSPEL" },
        { y: 874, label: "7 · NIFLHEIM" },
      ],
    },
    structures: scene.structures,
    lines: scene.lines,
    note: curly(
      "An illuminated vertical cutaway of Gene Wolfe’s seven worlds, drawn from Able’s letter and glossaries. Elysion stands unreachable at the zenith above Kleos (one hundredth its infinite measure) and Skai (one ten-thousandth), while outer Old Night borders Skai’s cold flank and America and fourth-level Dream touch Mythgarthr. Time runs faster above and slower below: twenty Skai years equal under two Mythgarthr months, whereas Aelfrice, Muspel, and Niflheim swallow seasons or years. Physical portals—Parka’s Cave, the Tower and Isle of Glas, the Griffin’s well, Michael’s Pool, Thortower’s buried stairs, and the Mountain of Fire crater—join the stack directly; distances and horizontal spacing are schematic.",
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
