// Pure visual renderer for Sheet 2: wizard-knight-worlds (elevation cutaway).
// Loads all literary places, descriptions, vertical thresholds, connections,
// itineraries, visits, and Track B citations from sources/wizard-knight/.
// Holds ONLY palettes, illuminated cutaway vector art, canvas coordinates,
// passage control points, and zoom thresholds.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const B = require("../../kit/buildings");
const { tidy, faults } = require("../../kit/write");
const {
  loadWKSheet,
  briefPath,
  writeCompactJSON,
  writeStage,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = "wizard-knight-worlds";

// Six coordinated illuminated-folio pigment families (consistent left-to-right light).
const PAL = {
  elyLight: "#fbf3dc",
  elyGold: "#f0da9e",
  elyMist: "#e1c488",
  kleDawn: "#cfa482",
  kleDusk: "#9e7f86",
  skaiDeep: "#25334a",
  skaiMid: "#364964",
  skaiLow: "#4c627c",
  peakFar: "#657a8c",
  peakMid: "#7d909b",
  peakNear: "#96a4a4",
  cloudLit: "#ebe3d0",
  cloudMid: "#c7c3b8",
  cloudShd: "#8f9aa6",
  timberDk: "#4a3628",
  timberMd: "#6e5037",
  stoneLit: "#dfd3b8",
  stoneMid: "#c3b497",
  stoneShd: "#8e806b",
  stoneDk: "#5d5347",
  hallGlow: "#f9ecc7",
  hillLit: "#9e8e66",
  hillShd: "#7a6c4c",
  earthDk: "#2f241d",
  earthMd: "#43342a",
  earthLt: "#574436",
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
  const underPts = K.smooth(
    [[x + w * 0.05, y + h * 0.06], ...top.slice(1, -1).map(([px, py]) => [px, py + h * 0.24]), [x + w * 0.95, y + h * 0.06], ...bot],
    14,
    true,
  );
  const topPts = K.smooth([...top, ...bot.map(([px, py]) => [px, py - h * 0.14])], 14, true);
  return K.group(
    K.shape(underPts, "interior", shd),
    K.shape(topPts, "interior", lit),
  );
}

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
    puff(x + spread * 0.36, y - h * 0.78, spread * 0.44, h * 0.22, K.shade(leaf, 0.74), seed + 1),
    puff(x - spread * 0.34, y - h * 0.8, spread * 0.46, h * 0.23, K.shade(leaf, 0.82), seed + 2),
    K.shape(K.ribbon(spine, Math.max(5.5, h * 0.11), Math.max(2.6, h * 0.045)), "foundation", trunk),
    K.shape(K.ribbon(bL, 3.6, 1.4), "foundation", trunk),
    K.shape(K.ribbon(bR, 3.4, 1.4), "foundation", trunk),
    puff(x, y - h * 0.88, spread * 0.52, h * 0.24, leaf, seed + 3),
    puff(x - spread * 0.22, y - h * 0.9, spread * 0.34, h * 0.16, K.shade(leaf, 1.18), seed + 4),
    puff(x + spread * 0.18, y - h * 0.84, spread * 0.32, h * 0.15, K.shade(leaf, 0.94), seed + 5),
  );
}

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

function drawBackdrop() {
  const parts = [];
  parts.push(K.shape(K.box(12, 12, 1376, 936), "foundation", PAL.skaiDeep));

  const elyCurve1 = K.smooth([[12, 92], [320, 78], [620, 96], [960, 82], [1388, 94]], 40);
  const elyCurve2 = K.smooth([[12, 140], [340, 126], [680, 144], [1020, 132], [1388, 146]], 40);
  const kleCurve = K.smooth([[12, 192], [360, 178], [720, 196], [1080, 182], [1388, 198]], 40);
  const skaiBand1 = K.smooth([[12, 248], [380, 232], [740, 252], [1120, 236], [1388, 250]], 40);
  const skaiBand2 = K.smooth([[12, 330], [360, 314], [740, 336], [1100, 318], [1388, 334]], 40);

  parts.push(
    K.shape([[12, 176], ...skaiBand2, [1388, 456], [12, 456]], "interior", PAL.skaiLow),
    K.shape([[12, 176], ...skaiBand1, [1388, 176]], "interior", PAL.skaiMid),
    K.shape([[12, 118], ...kleCurve, [1388, 118]], "interior", PAL.kleDusk),
    K.shape([[12, 74], ...elyCurve2, [1388, 74]], "interior", PAL.kleDawn),
    K.shape([[12, 12], [1388, 12], ...elyCurve1.slice().reverse()], "interior", PAL.elyMist),
    K.shape(K.arc(586, 102, 460, 88, 180, 360, 24).concat([[1046, 102], [126, 102]]), "interior", PAL.elyGold),
    K.shape(K.arc(586, 102, 316, 76, 180, 360, 20).concat([[902, 102], [270, 102]]), "interior", PAL.elyLight),
    K.shape(K.arc(586, 98, 176, 56, 180, 360, 18).concat([[762, 98], [410, 98]]), "glass", PAL.elyLight),
  );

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
    K.shape(K.ring(sx, sy, 22, 16, 18), "glass", PAL.elyGold),
    K.shape(K.ring(sx, sy, 13, 13, 16), "interior", PAL.elyGold),
    K.shape(K.ring(sx, sy, 8.5, 8.5, 14), "interior", PAL.elyLight),
    folioCloud(140, 96, 168, 14, PAL.elyLight, PAL.elyGold, 3),
    folioCloud(826, 98, 164, 14, PAL.elyLight, PAL.elyGold, 4),
    starGlint(432, 36, 3.0, PAL.elyLight),
    starGlint(482, 26, 2.4, PAL.elyLight),
    starGlint(694, 28, 2.5, PAL.elyLight),
    starGlint(746, 38, 3.0, PAL.elyLight),
  );

  const stars = [
    [172, 198, 2.8], [246, 208, 2.2], [316, 196, 3.0], [452, 206, 2.5], [516, 198, 2.9],
    [712, 202, 2.4], [786, 212, 3.2], [878, 198, 2.5], [964, 210, 3.0], [1048, 204, 2.4],
    [1146, 214, 2.8], [1238, 204, 3.1], [1328, 222, 2.5], [1352, 258, 2.1], [478, 246, 2.1],
    [744, 242, 2.2], [946, 244, 2.0], [1192, 242, 2.4],
  ];
  for (const [tx, ty, tr] of stars) parts.push(starGlint(tx, ty, tr));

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
    K.shape([...earthTop, [1388, 682], [12, 682]], "foundation", PAL.earthMd, "diagonal"),
    K.shape([[12, 520], [150, 512], [148, 668], [12, 674]], "foundation", PAL.earthDk),
    K.shape([[590, 502], [894, 504], [890, 668], [588, 668]], "foundation", PAL.earthLt, "diagonal"),
    K.shape([[1128, 496], [1388, 488], [1388, 676], [1128, 676]], "foundation", PAL.earthDk, "cross"),
    K.shape([...musCrust, [1388, 818], [12, 818]], "foundation", PAL.basaltDk),
    K.shape([[12, 672], [154, 678], [150, 812], [12, 812]], "foundation", PAL.basaltMd, "diagonal"),
    K.shape([...nifCrust, [1388, 948], [12, 948]], "foundation", PAL.iceVault),
    K.shape([[12, 812], [1388, 816], [1388, 886], [12, 882]], "interior", PAL.iceMid),
  );

  return K.group(parts);
}

function drawKleos() {
  const parts = [];
  parts.push(
    folioCloud(146, 174, 108, 16, PAL.elyLight, PAL.kleDusk, 11),
    folioCloud(242, 180, 198, 18, PAL.elyLight, PAL.kleDawn, 12),
    folioCloud(456, 176, 112, 14, PAL.cloudLit, PAL.kleDusk, 13),
    folioCloud(576, 180, 304, 18, PAL.elyLight, PAL.kleDawn, 14),
    folioCloud(892, 176, 106, 15, PAL.cloudLit, PAL.kleDusk, 15),
  );

  parts.push(
    K.shape(K.box(274, 166, 136, 9), "masonry", PAL.stoneLit),
    K.shape(K.box(282, 160, 120, 6), "masonry", PAL.stoneMid),
    K.shape(K.box(286, 132, 112, 28), "cutaway", PAL.hallGlow),
    K.arcade(286, 132, 112, 28, 4, { tint: PAL.stoneLit, open: PAL.hallGlow, style: "round" }),
    K.shape([[278, 132], [342, 117], [406, 132]], "masonry", PAL.stoneLit),
    K.shape([[342, 117], [406, 132], [342, 132]], "masonry", PAL.stoneMid),
    K.shape([[288, 130], [342, 121], [396, 130]], "interior", PAL.elyGold),
    F.person(342, 160, { pose: "sit", dress: "robe", tint: PAL.timberMd, plain: true, scale: 1.0 }),
    K.shape([[352, 150], [357, 139], [362, 151]], "interior", PAL.lavaGlow),
    F.flock(342, 114, { n: 5, w: 72, h: 12, seed: 31 }),
    K.line([[338, 162], [302, 232], [238, 344], [198, 448]], 0.85, "thread"),
    K.line([[346, 162], [316, 236], [250, 348], [206, 450]], 0.65, "thread", 1.5),
  );

  parts.push(
    K.shape(K.box(600, 166, 256, 9), "masonry", PAL.stoneLit),
    K.shape(K.box(616, 160, 224, 6), "masonry", PAL.stoneMid),
    K.shape(K.box(626, 128, 204, 32), "cutaway", PAL.hallGlow),
    K.arcade(626, 128, 204, 32, 6, { tint: PAL.stoneLit, open: PAL.hallGlow, style: "round" }),
    K.shape(K.arc(728, 128, 72, 24, 180, 360, 14).concat([[800, 128], [656, 128]]), "roof", PAL.elyGold),
    K.shape(K.arc(728, 128, 72, 24, 270, 360, 8).concat([[800, 128], [728, 128]]), "interior", PAL.elyMist),
    K.shape([[726, 104], [728, 96], [730, 104]], "metal", PAL.elyGold),
    K.line([[608, 166], [608, 124]], 0.9),
    K.shape([[608, 124], [625, 128], [608, 134]], "interior", PAL.lavaGlow),
    K.line([[848, 166], [848, 124]], 0.9),
    K.shape([[848, 124], [865, 128], [848, 134]], "interior", PAL.lavaGlow),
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

function drawSkai() {
  const parts = [];
  parts.push(
    folioCloud(136, 230, 118, 18, PAL.peakFar, PAL.skaiDeep, 21),
    folioCloud(144, 298, 122, 16, PAL.cloudShd, PAL.skaiMid, 22),
    K.shape([[146, 294], [168, 246], [194, 220], [194, 294]], "masonry", PAL.peakMid),
    K.shape([[194, 220], [220, 256], [244, 236], [254, 294], [194, 294]], "foundation", PAL.skaiMid, "diagonal"),
    K.shape(
      [[166, 294], [166, 268], [171, 257], [176, 268], [181, 253], [186, 268], [191, 260], [196, 294]],
      "foundation",
      PAL.skaiDeep,
    ),
  );

  const fx = 366, fy = 282;
  parts.push(
    folioCloud(266, 302, 204, 18, PAL.cloudLit, PAL.cloudShd, 23),
    K.shape([[278, 286], [312, 278], [420, 278], [454, 286], [444, 296], [288, 296]], "interior", PAL.leafLt),
    K.shape([[288, 288], [444, 288], [440, 296], [292, 296]], "interior", PAL.leafMd),
    K.shape(K.box(294, fy - 4, 144, 6), "masonry", PAL.stoneShd),
    K.shape(K.box(298, fy - 38, 136, 34), "cutaway", PAL.hallGlow),
    [304, 336, 366, 396, 428].map((px) => K.shape(K.box(px - 2.2, fy - 38, 4.4, 34), "foundation", PAL.timberMd)),
    K.shape([[286, fy - 38], [304, fy - 64], [428, fy - 64], [446, fy - 38]], "roof", PAL.timberDk),
    K.shape(K.box(296, fy - 66, 140, 4), "masonry", PAL.elyGold),
    K.shape([[298, fy - 64], [286, fy - 76], [292, fy - 77], [302, fy - 64]], "metal", PAL.elyGold),
    K.shape([[434, fy - 64], [446, fy - 76], [440, fy - 77], [430, fy - 64]], "metal", PAL.elyGold),
    K.times(11, (i) => {
      const dx = 310 + i * 11.2;
      return K.shape([[dx, fy - 53], [dx + 4, fy - 49], [dx, fy - 45], [dx - 4, fy - 49]], "interior", PAL.elyGold);
    }),
    K.times(10, (i) => K.shape(K.ring(306 + i * 13.2, fy - 38, 3.6, 3.6, 8), "metal", i % 2 ? PAL.lavaMd : PAL.elyGold)),
    F.person(352, fy - 4, { pose: "stand", dress: "gown", tint: PAL.leafMd, hat: "crown", plain: true, scale: 0.96 }),
    [314, 322, 412, 420].map((bx) =>
      K.shape(K.arc(bx, fy - 4, 3.6, 5.4, 180, 360, 6).concat([[bx + 3.6, fy - 4], [bx - 3.6, fy - 4]]), "metal", PAL.elyGold),
    ),
    [374, 382, 390, 398].map((cx) =>
      K.shape([[cx - 2.6, fy - 4], [cx - 2, fy - 8], [cx, fy - 9], [cx + 2.4, fy - 8], [cx + 2.8, fy - 4]], "foundation", PAL.timberDk),
    ),
  );

  const vx = 615, vy = 264;
  parts.push(
    folioCloud(488, 306, 256, 20, PAL.cloudLit, PAL.cloudShd, 24),
    K.shape([[vx - 88, vy + 2], [vx - 44, vy + 10], [vx + 44, vy + 10], [vx + 88, vy + 2], [vx + 64, vy + 20], [vx, vy + 26], [vx - 64, vy + 20]], "masonry", PAL.stoneShd),
    K.shape([[vx - 88, vy + 2], [vx - 44, vy + 10], [vx - 34, vy + 22], [vx - 64, vy + 20]], "masonry", PAL.stoneMid),
    K.shape([[vx + 44, vy + 10], [vx + 88, vy + 2], [vx + 64, vy + 20], [vx + 34, vy + 22]], "foundation", PAL.stoneDk),
    K.shape([[vx - 82, vy + 2], [vx - 82, vy - 34], [vx - 42, vy - 28], [vx - 42, vy + 8]], "masonry", PAL.stoneLit),
    K.shape([[vx - 42, vy + 8], [vx - 42, vy - 32], [vx + 42, vy - 32], [vx + 42, vy + 8]], "masonry", PAL.stoneMid),
    K.shape([[vx + 42, vy + 8], [vx + 42, vy - 28], [vx + 82, vy - 34], [vx + 82, vy + 2]], "masonry", PAL.stoneShd),
    [-66, -54, -24, 24, 54, 66].map((dx) =>
      K.shape(K.opening(vx + dx - 3, vy - 22, 6, 14, "pointed"), "interior", PAL.lavaGlow),
    ),
    K.battlement(vx - 82, vy - 34, 40, { h: 5, n: 5, tint: PAL.stoneLit }),
    K.battlement(vx - 42, vy - 32, 84, { h: 5, n: 8, tint: PAL.stoneMid }),
    K.battlement(vx + 42, vy - 34, 40, { h: 5, n: 5, tint: PAL.stoneShd }),
    K.shape([[vx - 74, vy + 2], [vx - 74, vy - 56], [vx - 62, vy - 56], [vx - 62, vy + 4]], "masonry", PAL.stoneLit),
    K.shape([[vx - 62, vy + 4], [vx - 62, vy - 56], [vx - 52, vy - 56], [vx - 52, vy + 6]], "masonry", PAL.stoneShd),
    K.shape([[vx - 77, vy - 56], [vx - 63, vy - 78], [vx - 49, vy - 56]], "roof", PAL.skaiDeep),
    K.shape([[vx + 52, vy + 6], [vx + 52, vy - 56], [vx + 62, vy - 56], [vx + 62, vy + 4]], "masonry", PAL.stoneMid),
    K.shape([[vx + 62, vy + 4], [vx + 62, vy - 56], [vx + 74, vy - 56], [vx + 74, vy + 2]], "foundation", PAL.stoneDk),
    K.shape([[vx + 49, vy - 56], [vx + 63, vy - 78], [vx + 77, vy - 56]], "roof", PAL.skaiDeep),
    K.shape([[vx - 24, vy + 8], [vx - 24, vy - 66], [vx - 8, vy - 66], [vx - 8, vy + 8]], "masonry", PAL.stoneLit),
    K.shape([[vx - 8, vy + 8], [vx - 8, vy - 66], [vx + 8, vy - 66], [vx + 8, vy + 8]], "masonry", PAL.stoneMid),
    K.shape([[vx + 8, vy + 8], [vx + 8, vy - 66], [vx + 24, vy - 66], [vx + 24, vy + 8]], "masonry", PAL.stoneShd),
    K.shape([[vx - 28, vy - 66], [vx, vy - 98], [vx + 28, vy - 66]], "roof", PAL.skaiMid),
    K.shape([[vx, vy - 98], [vx + 28, vy - 66], [vx, vy - 66]], "roof", PAL.skaiDeep),
    K.shape(K.opening(vx - 9, vy - 18, 18, 26, "pointed"), "cutaway", PAL.hallGlow),
    [-63, 0, 63].map((dx) => {
      const topY = dx === 0 ? vy - 98 : vy - 78;
      return [
        K.line([[vx + dx, topY], [vx + dx, topY - 12]], 0.8),
        K.shape([[vx + dx, topY - 12], [vx + dx + 13, topY - 9], [vx + dx, topY - 5]], "interior", PAL.lavaMd),
      ];
    }),
    F.person(vx + 2, vy + 8, { pose: "hold", hold: "spear", hat: "brim", plain: true, scale: 0.9 }),
    folioCloud(520, 304, 184, 12, PAL.elyLight, PAL.cloudMid, 25),
    F.rider(716, 294, { gait: "gallop", horseTint: PAL.elyLight, saddle: PAL.lavaMd, hold: "spear", plain: true, scale: 0.92, flip: true }),
  );

  const brTop = K.smooth([[768, 286], [812, 264], [858, 256], [904, 264], [948, 286]], 12);
  parts.push(
    folioCloud(748, 304, 206, 15, PAL.cloudLit, PAL.cloudShd, 26),
    K.shape([...brTop, [948, 294], [912, 294], [898, 276], [876, 274], [864, 294], [852, 294], [840, 274], [818, 276], [804, 294], [768, 294]], "masonry", PAL.stoneMid),
    K.shape(K.ribbon(brTop, 4.5, 4.5), "metal", PAL.opalGlass),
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

  parts.push(
    folioCloud(968, 304, 224, 17, PAL.cloudLit, PAL.cloudShd, 27),
    K.shape([[984, 288], [1024, 274], [1132, 274], [1174, 288], [1162, 300], [992, 300]], "masonry", PAL.stoneShd),
    K.shape([[984, 288], [1024, 274], [1082, 274], [1072, 296], [992, 300]], "masonry", PAL.stoneMid),
    K.shape(K.ring(1065, 280, 28, 7.5, 16), "water", PAL.seaLt),
    K.shape(K.ring(1065, 280, 7, 3.2, 10), "interior", PAL.elyGold),
    K.shape(K.ring(1065, 280, 2.2, 2.2, 8), "foundation", PAL.skaiDeep),
    gnarledTree(1134, 282, { h: 56, spread: 28, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 57 }),
    F.person(1026, 280, { pose: "kneel", plain: true, scale: 0.9 }),
    folioCloud(1206, 296, 152, 14, PAL.cloudLit, PAL.cloudShd, 28),
    folioCloud(1224, 264, 126, 12, PAL.elyLight, PAL.cloudMid, 29),
    F.horse(1270, 264, { gait: "gallop", tint: PAL.elyLight, saddle: PAL.leafMd, scale: 1.02, flip: true }),
    K.shape([[1256, 241], [1248, 234], [1258, 243]], "metal", PAL.elyGold),
  );

  return K.group(parts);
}

function drawMythgarthr() {
  const parts = [];
  const downsTop = K.smooth([[12, 388], [52, 392], [84, 372], [122, 366], [156, 386], [168, 448]], 14);
  parts.push(
    folioCloud(18, 396, 142, 14, PAL.cloudLit, PAL.peakNear, 41),
    K.ground(downsTop, 452, { tint: PAL.hillLit, hatch: null, kind: "interior" }),
    K.shape([[12, 446], [164, 446], [164, 502], [12, 502]], "foundation", PAL.earthMd, "diagonal"),
    B.house(104, 372, { w: 28, floors: 1, floor: 16, stuff: "timber", tint: PAL.stoneLit, roofTint: PAL.timberDk, scale: 0.86 }),
    gnarledTree(138, 376, { h: 34, spread: 16, trunk: PAL.elyLight, leaf: PAL.leafLt, seed: 42 }),
    F.person(150, 384, { pose: "walk", hold: "staff", plain: true, scale: 0.76 }),
  );

  parts.push(
    K.shape([[148, 446], [464, 446], [464, 504], [148, 504]], "water", PAL.seaMd, "wave"),
    K.shape([[154, 446], [456, 446], [456, 458], [154, 458]], "water", PAL.seaLt),
    F.ship(284, 448, { scale: 0.68, sails: true, tint: PAL.timberMd, canvas: PAL.elyLight, flag: PAL.lavaMd }),
    F.person(316, 466, { pose: "run", plain: true, scale: 0.64 }),
    F.fish(328, 480, { tint: PAL.seaDk, scale: 0.7 }),
  );

  const blueTop = K.smooth([[160, 452], [176, 422], [198, 406], [222, 406], [238, 428], [248, 452]], 10);
  parts.push(
    K.ground(blueTop, 500, { tint: PAL.peakFar, hatch: "diagonal", kind: "foundation" }),
    K.shape([[164, 448], [180, 422], [202, 408], [202, 496], [164, 496]], "masonry", PAL.peakMid),
    B.tower(208, 408, { w: 22, h: 42, top: "ruin", stuff: "stone", tint: PAL.stoneMid, gate: true, lit: false, windows: 1 }),
    F.person(189, 412, { pose: "stand", plain: true, scale: 0.72 }),
    F.rider(228, 416, { gait: "stand", horseTint: PAL.timberDk, saddle: PAL.leafDk, hold: "spear", plain: true, scale: 0.72, flip: true }),
    K.shape(K.opening(174, 450, 48, 24, "vault"), "cutaway", PAL.hallGlow),
    K.shape([[206, 470], [224, 470], [226, 514], [208, 514]], "foundation", PAL.earthDk),
    F.person(192, 472, { pose: "sit", dress: "robe", tint: PAL.timberMd, plain: true, scale: 0.72 }),
  );

  parts.push(
    K.shape([[340, 448], [352, 434], [414, 434], [428, 448], [418, 456], [348, 456]], "interior", PAL.leafMd),
    K.shape([[348, 444], [356, 434], [412, 434], [420, 444]], "interior", PAL.leafLt),
    pineTree(356, 438, { h: 24, w: 12, tint: PAL.leafDk, seed: 61 }),
    gnarledTree(398, 438, { h: 28, spread: 16, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 62 }),
    pineTree(414, 440, { h: 20, w: 10, tint: PAL.leafMd, seed: 63 }),
    K.shape(K.ring(378, 442, 11, 4.5, 12), "water", PAL.seaLt),
    K.shape([[368, 440], [369, 430], [372, 430], [373, 440]], "interior", PAL.elyLight),
  );

  parts.push(
    folioCloud(452, 412, 98, 12, PAL.elyLight, PAL.cloudMid, 70),
    K.shape([[460, 398], [486, 384], [520, 384], [542, 398], [534, 408], [468, 408]], "interior", PAL.leafLt),
    pineTree(470, 396, { h: 24, w: 9, tint: PAL.leafMd, seed: 71 }),
    pineTree(530, 396, { h: 22, w: 9, tint: PAL.leafMd, seed: 72 }),
    F.horse(488, 394, { gait: "stand", tint: PAL.elyLight, scale: 0.72 }),
    F.person(506, 394, { pose: "stand", plain: true, scale: 0.72 }),
    F.person(516, 394, { pose: "stand", plain: true, scale: 0.65, flip: true }),
  );

  const mainLand = K.smooth(
    [
      [458, 448], [532, 444], [568, 404], [596, 368], [622, 348], [652, 370], [686, 416],
      [718, 444], [890, 446], [1048, 446], [1096, 448],
    ],
    16,
  );
  parts.push(
    K.ground(mainLand, 502, { tint: PAL.hillLit, hatch: "diagonal", kind: "masonry" }),
    K.shape([[622, 348], [652, 370], [686, 416], [718, 444], [718, 500], [622, 500]], "masonry", PAL.hillShd),
    K.shape([[594, 370], [622, 348], [648, 368], [634, 376], [622, 368], [608, 378]], "interior", PAL.elyLight),
    K.shape([[586, 446], [588, 400], [608, 384], [636, 386], [652, 404], [654, 446]], "masonry", PAL.stoneMid),
    K.shape([[622, 385], [636, 386], [652, 404], [654, 446], [622, 446]], "masonry", PAL.stoneShd),
    K.shape([[588, 402], [569, 412], [576, 426], [588, 420]], "masonry", PAL.stoneLit),
    K.shape([[602, 386], [609, 372], [618, 385]], "masonry", PAL.stoneLit),
    K.shape([[626, 386], [635, 373], [642, 388]], "masonry", PAL.stoneShd),
    K.shape(K.opening(596, 406, 44, 40, "vault"), "cutaway", PAL.hallGlow),
    K.shape([[604, 396], [612, 396], [621, 434], [611, 434]], "glass", PAL.elyGold),
    K.shape([[624, 396], [632, 396], [629, 434], [621, 434]], "glass", PAL.elyGold),
    F.altar(622, 444, { w: 18, scale: 0.85, tint: PAL.stoneMid, cloth: PAL.lavaMd }),
    K.shape([[570, 438], [604, 438], [604, 450], [570, 450]], "water", PAL.seaLt),
    K.shape([[608, 444], [628, 444], [628, 506], [608, 506]], "water", PAL.seaMd),
    K.line([[608, 446], [608, 508]], 0.9, "wall"),
    K.line([[628, 446], [628, 508]], 0.9, "wall"),
  );

  const griffinBody = K.smooth([[-20, -2], [-10, -8], [4, -10], [18, -14], [24, -10], [16, -5], [6, -1], [-12, 1]], 6, true);
  parts.push(
    K.place(
      K.group(
        K.shape(
          [[-4, -10], [-14, -26], [-24, -30], [-18, -22], [-28, -24], [-20, -17], [-26, -16], [-12, -10], [4, -12]],
          "interior",
          PAL.stoneLit,
        ),
        K.shape(griffinBody, "interior", PAL.elyLight),
        K.shape(K.ribbon(K.smooth([[-18, -1], [-28, 5], [-34, 1]], 6), 2.4, 1.0), "interior", PAL.elyLight),
        K.shape([[21, -13], [29, -11], [22, -8]], "metal", PAL.elyGold),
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

  parts.push(
    K.shape(K.box(916, 412, 104, 34), "masonry", PAL.stoneMid),
    K.shape(K.box(916, 412, 34, 34), "masonry", PAL.stoneLit),
    K.shape(K.box(986, 412, 34, 34), "masonry", PAL.stoneShd),
    K.battlement(916, 412, 104, { h: 5, n: 10, tint: PAL.stoneMid }),
    K.shape(K.box(910, 396, 22, 50), "masonry", PAL.stoneLit),
    K.shape(K.box(922, 396, 10, 50), "masonry", PAL.stoneShd),
    K.shape([[908, 396], [921, 382], [934, 396]], "roof", PAL.timberDk),
    K.shape(K.box(1004, 396, 22, 50), "masonry", PAL.stoneMid),
    K.shape(K.box(1014, 396, 12, 50), "foundation", PAL.stoneDk),
    K.shape([[1002, 396], [1015, 382], [1028, 396]], "roof", PAL.timberDk),
    K.shape(K.box(948, 380, 40, 66), "masonry", PAL.stoneLit),
    K.shape(K.box(970, 380, 18, 66), "masonry", PAL.stoneShd),
    K.battlement(948, 380, 40, { h: 5, n: 5, tint: PAL.stoneMid }),
    K.line([[968, 375], [968, 360]], 0.9),
    K.shape([[968, 360], [984, 364], [968, 369]], "interior", PAL.lavaMd),
    K.shape(K.opening(958, 424, 20, 22, "round"), "cutaway", PAL.hallGlow),
    [956, 976, 916, 1010].map((wx) => K.shape(K.box(wx, 398, 4, 8), "interior", PAL.lavaGlow)),
    K.shape(K.box(932, 446, 72, 56), "foundation", PAL.stoneDk, "brick"),
    K.shape(K.box(940, 452, 56, 18), "cutaway", PAL.hallGlow),
    K.shape(K.box(940, 474, 56, 22), "cutaway", PAL.stoneLit),
    K.line([[952, 454], [984, 472], [952, 492], [984, 514], [956, 540], [978, 568]], 1.4, "stair"),
    F.person(956, 494, { pose: "sit", plain: true, scale: 0.74 }),
    K.shape([[978, 494], [974, 480], [982, 476], [988, 482], [986, 494]], "foundation", PAL.basaltMd),
  );

  const volLeft = K.smooth([[1084, 452], [1124, 434], [1166, 410], [1204, 366], [1228, 340]], 14);
  const volRight = K.smooth([[1264, 340], [1292, 370], [1334, 412], [1386, 448]], 14);
  parts.push(
    folioCloud(1194, 332, 112, 15, PAL.cloudMid, PAL.stoneDk, 96),
    folioCloud(1224, 316, 78, 12, PAL.cloudLit, PAL.cloudShd, 97),
    K.shape([...volLeft, [1264, 340], ...volRight, [1388, 502], [1084, 502]], "foundation", PAL.basaltLt, "diagonal"),
    K.shape([[1146, 424], [1192, 384], [1226, 344], [1232, 412], [1188, 498], [1106, 498]], "masonry", PAL.earthLt),
    K.shape([[1246, 340], [1264, 340], ...volRight, [1388, 502], [1246, 502]], "foundation", PAL.basaltMd, "cross"),
    K.shape([[1278, 362], [1322, 410], [1358, 446], [1388, 466], [1388, 502], [1294, 502]], "foundation", PAL.basaltDk),
    K.stroke([[1274, 384], [1306, 418], [1332, 436]], "scaffold", PAL.lavaHi),
    K.stroke([[1208, 398], [1182, 434]], "scaffold", PAL.lavaMd),
    pineTree(1110, 444, { h: 24, w: 10, tint: PAL.leafDk, seed: 98 }),
    pineTree(1124, 440, { h: 20, w: 9, tint: PAL.leafMd, seed: 99 }),
    B.tower(1144, 434, { w: 22, h: 46, top: "battlement", stuff: "stone", tint: PAL.stoneMid, gate: true, windows: 2 }),
    K.line([[1156, 424], [1188, 390], [1226, 348]], 1.2, "stair"),
    F.person(1184, 392, { pose: "walk", plain: true, scale: 0.72 }),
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

function drawAelfrice() {
  const parts = [];
  const fVault = K.arc(206, 616, 74, 108, 180, 360, 16);
  parts.push(
    K.shape([...fVault, [280, 668], [132, 668]], "cutaway", PAL.leafDk),
    K.shape([...K.arc(206, 616, 66, 96, 180, 360, 14), [272, 622], [140, 622]], "interior", PAL.leafMd),
    K.ground(K.smooth([[134, 616], [176, 608], [228, 612], [278, 622]], 14), 668, { tint: PAL.earthMd, hatch: "diagonal", kind: "foundation" }),
    K.shape(K.smooth([[138, 616], [178, 608], [228, 612], [274, 622], [270, 628], [142, 624]], 12), "interior", PAL.leafLt),
    gnarledTree(164, 614, { h: 82, spread: 28, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 101 }),
    gnarledTree(208, 612, { h: 94, spread: 34, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 102 }),
    gnarledTree(248, 618, { h: 76, spread: 26, trunk: PAL.timberDk, leaf: PAL.leafLt, seed: 103 }),
    B.house(210, 578, { w: 26, floors: 1, floor: 16, roofs: "cone", pitch: 18, tint: PAL.hallGlow, roofTint: PAL.leafDk, chimney: false, scale: 0.84 }),
    F.person(186, 614, { pose: "stand", dress: "cloak", plain: true, scale: 0.84 }),
    F.person(200, 614, { pose: "stand", dress: "gown", plain: true, scale: 0.8, flip: true }),
    F.dog(222, 614, { tint: PAL.elyLight, gait: "walk", scale: 0.72 }),
  );

  const seaVault = K.smooth([[278, 594], [292, 526], [360, 506], [460, 504], [556, 514], [608, 560], [608, 596]], 18);
  parts.push(
    K.shape([...seaVault, [278, 596]], "interior", PAL.seaDk),
    K.shape(K.smooth([[294, 594], [326, 542], [446, 524], [556, 540], [596, 594]], 18), "interior", PAL.seaMd),
    K.shape([[274, 594], [604, 594], [604, 670], [274, 670]], "water", PAL.seaMd, "wave"),
    K.shape([[274, 594], [604, 594], [604, 608], [274, 608]], "water", PAL.seaLt),
    K.shape([[454, 634], [496, 626], [554, 628], [598, 640], [598, 670], [454, 670]], "foundation", PAL.iceVault),
    K.shape(K.ring(522, 648, 22, 12, 14), "glass", PAL.opalGlass),
    K.shape(K.ring(522, 648, 8.5, 7, 12), "interior", PAL.elyLight),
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

  parts.push(
    K.shape([[324, 644], [344, 608], [422, 608], [442, 644], [434, 670], [332, 670]], "foundation", PAL.opalRose, "diagonal"),
    K.shape([[348, 616], [358, 450], [374, 450], [372, 616]], "glass", PAL.opalLit),
    K.shape([[372, 616], [374, 450], [392, 450], [396, 616]], "glass", PAL.opalMid),
    K.shape([[396, 616], [392, 450], [408, 450], [418, 616]], "glass", PAL.opalRose),
    K.shape(K.box(360, 538, 46, 36), "cutaway", PAL.hallGlow),
    F.throne(383, 574, { scale: 0.82, tint: PAL.timberMd, cloth: PAL.lavaMd, steps: 1 }),
    F.person(368, 574, { pose: "stand", plain: true, scale: 0.72 }),
    K.line([[348, 612], [416, 586], [352, 558], [414, 530], [356, 502], [410, 474], [364, 452]], 1.4, "stair"),
    K.shape([[418, 452], [430, 452], [448, 628], [436, 628]], "glass", PAL.opalGlass),
    K.line([[424, 452], [442, 628]], 0.8, "canal"),
  );

  parts.push(
    K.shape([[608, 502], [628, 502], [628, 608], [608, 608]], "water", PAL.seaMd),
    K.line([[608, 502], [608, 602]], 0.9, "wall"),
    K.line([[628, 502], [628, 602]], 0.9, "wall"),
    K.shape(K.opening(604, 594, 28, 26, "vault"), "cutaway", PAL.seaDk),
    K.shape([[606, 608], [630, 608], [630, 620], [606, 620]], "water", PAL.seaLt),
    K.shape([...K.arc(750, 612, 74, 68, 180, 360, 14), [824, 616], [676, 616]], "masonry", PAL.stoneDk),
    K.shape([...K.arc(750, 612, 66, 60, 180, 360, 14), [816, 612], [684, 612]], "cutaway", PAL.hallGlow),
    K.arcade(692, 566, 116, 46, 3, { tint: PAL.stoneMid, open: PAL.hallGlow, style: "pointed" }),
    [712, 750, 788].map((lx) => K.shape(K.ring(lx, 562, 3.2, 4.2, 8), "interior", PAL.lavaGlow)),
    [704, 713, 722, 731].map((bx) => [
      K.shape([[bx - 1.2, 608], [bx, 586], [bx + 1.2, 608]], "metal", PAL.opalGlass),
      K.shape([[bx - 3.2, 602], [bx + 3.2, 602], [bx + 3.2, 604], [bx - 3.2, 604]], "metal", PAL.elyGold),
    ]),
    K.shape(K.ribbon(K.smooth([[754, 604], [768, 590], [782, 604], [796, 592]], 6), 5, 2.5), "metal", PAL.skaiDeep),
    gnarledTree(850, 616, { h: 52, spread: 24, trunk: PAL.timberDk, leaf: PAL.leafMd, seed: 121 }),
  );

  parts.push(
    K.shape([[890, 616], [908, 520], [970, 506], [1034, 522], [1048, 616]], "interior", PAL.skaiMid),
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
    K.shape([[888, 614], [1020, 614], [1020, 670], [888, 670]], "water", PAL.seaMd, "wave"),
    K.shape([[928, 598], [1022, 598], [1016, 616], [934, 616]], "interior", PAL.stoneLit),
    F.table(954, 606, { w: 18, laid: "meal", scale: 0.75 }),
    F.person(942, 606, { pose: "sit", dress: "cloak", plain: true, scale: 0.8 }),
    F.person(992, 604, { pose: "walk", hold: "sword", plain: true, scale: 0.85 }),
    K.shape([[1048, 610], [1060, 594], [1076, 600], [1084, 622], [1088, 678], [1046, 678]], "foundation", PAL.basaltDk),
    K.shape([[1056, 618], [1072, 614], [1076, 678], [1054, 678]], "interior", PAL.lavaDk),
    K.shape([[1061, 624], [1069, 622], [1072, 678], [1060, 678]], "glass", PAL.lavaHi),
    K.line([[1066, 608], [1066, 676]], 1.1, "shaft"),
  );

  parts.push(
    K.shape([[1228, 498], [1262, 498], [1258, 560], [1264, 618], [1258, 674], [1232, 674], [1236, 614], [1228, 558]], "foundation", PAL.lavaDk),
    K.shape([[1238, 498], [1254, 498], [1250, 560], [1254, 620], [1250, 674], [1240, 674], [1243, 616], [1237, 556]], "interior", PAL.lavaMd),
    K.shape(K.ribbon(K.smooth([[1246, 500], [1244, 562], [1248, 622], [1245, 674]], 16), 5, 5.5), "glass", PAL.lavaGlow),
    K.line([[1246, 502], [1246, 672]], 1.1, "shaft"),
  );

  return K.group(parts);
}

function drawCoiledMuspelDragon(ox, oy) {
  const parts = [];
  const spine = K.smooth(
    [
      [ox - 166, oy + 26], [ox - 126, oy + 36], [ox - 78, oy + 18], [ox - 28, oy - 16],
      [ox + 24, oy - 4], [ox + 68, oy + 22], [ox + 114, oy + 6], [ox + 132, oy - 22], [ox + 154, oy - 30],
    ],
    10,
  );
  const belly = spine.slice(5, spine.length - 4);
  const farWing = [
    [ox + 34, oy - 6], [ox + 4, oy - 54], [ox + 24, oy - 42], [ox + 48, oy - 62],
    [ox + 62, oy - 44], [ox + 88, oy - 56], [ox + 84, oy - 32], [ox + 104, oy - 22],
    [ox + 78, oy - 10], [ox + 64, oy + 6],
  ];
  const nearWing = [
    [ox + 16, oy - 8], [ox - 46, oy - 54], [ox - 24, oy - 38], [ox - 10, oy - 60],
    [ox + 12, oy - 40], [ox + 34, oy - 58], [ox + 48, oy - 36], [ox + 68, oy - 46],
    [ox + 66, oy - 20], [ox + 44, oy + 4],
  ];

  parts.push(
    K.shape(farWing, "roof", PAL.basaltMd),
    K.stroke([[ox + 34, oy - 6], [ox + 4, oy - 54]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 34, oy - 6], [ox + 48, oy - 62]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 34, oy - 6], [ox + 88, oy - 56]], "scaffold", PAL.basaltDk),
    K.shape(K.ribbon(spine, 4, 18), "masonry", PAL.lavaDk),
    K.shape(K.ribbon(spine.slice(4, spine.length - 2), 8, 12), "interior", PAL.lavaMd),
    K.shape(K.ribbon(K.offset(belly, 5.5), 4.5, 8.5), "interior", PAL.lavaHi),
    K.shape(K.ribbon(K.offset(belly, 7.2), 2.5, 4.5), "interior", PAL.lavaGlow),
    K.shape([[ox - 166, oy + 26], [ox - 184, oy + 20], [ox - 178, oy + 28], [ox - 186, oy + 36], [ox - 168, oy + 30]], "metal", PAL.lavaMd),
    K.shape([[ox - 24, oy - 4], [ox - 10, oy - 2], [ox - 6, oy + 12], [ox - 18, oy + 24], [ox - 10, oy + 29], [ox - 28, oy + 29], [ox - 32, oy + 23], [ox - 22, oy + 14]], "masonry", PAL.lavaDk),
    K.shape([[ox + 98, oy + 8], [ox + 114, oy + 8], [ox + 120, oy + 22], [ox + 132, oy + 32], [ox + 112, oy + 32], [ox + 106, oy + 22]], "masonry", PAL.lavaDk),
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
    K.shape([[ox + 132, oy - 34], [ox + 150, oy - 38], [ox + 174, oy - 32], [ox + 172, oy - 24], [ox + 154, oy - 24], [ox + 170, oy - 16], [ox + 150, oy - 14], [ox + 130, oy - 20]], "masonry", PAL.lavaDk),
    K.shape([[ox + 138, oy - 35], [ox + 122, oy - 48], [ox + 144, oy - 36]], "interior", PAL.elyGold),
    K.shape([[ox + 146, oy - 36], [ox + 134, oy - 47], [ox + 152, oy - 36]], "interior", PAL.elyMist),
    K.shape(K.ring(ox + 152, oy - 31, 2.5, 2.0, 8), "interior", PAL.lavaGlow),
    K.shape([[ox + 168, oy - 25], [ox + 194, oy - 32], [ox + 216, oy - 26], [ox + 244, oy - 33], [ox + 228, oy - 24], [ox + 252, oy - 21], [ox + 224, oy - 18], [ox + 236, oy - 13], [ox + 206, oy - 17], [ox + 168, oy - 21]], "glass", PAL.lavaHi),
    K.shape([[ox + 170, oy - 24], [ox + 196, oy - 28], [ox + 224, oy - 23], [ox + 204, oy - 20], [ox + 216, oy - 17], [ox + 170, oy - 22]], "glass", PAL.lavaGlow),
    K.shape(nearWing, "roof", PAL.lavaDk),
    K.stroke([[ox + 16, oy - 8], [ox - 46, oy - 54]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox - 10, oy - 60]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox + 34, oy - 58]], "scaffold", PAL.basaltDk),
    K.stroke([[ox + 16, oy - 8], [ox + 68, oy - 46]], "scaffold", PAL.basaltDk),
  );
  return K.group(parts);
}

function drawMuspel() {
  const parts = [];
  const vault = K.smooth(
    [
      [12, 764], [110, 706], [260, 682], [440, 692], [620, 678], [800, 692],
      [968, 682], [1052, 702], [1160, 686], [1348, 696], [1388, 762],
    ],
    24,
  );
  const innerGlow = K.smooth(
    [[186, 766], [260, 718], [460, 704], [640, 696], [830, 708], [980, 728], [1016, 768]],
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
    K.shape([[352, 684], [372, 708], [386, 694], [402, 718], [418, 688]], "foundation", PAL.basaltDk),
    K.shape([[844, 684], [898, 684], [892, 714], [906, 746], [918, 766], [834, 766], [848, 740], [856, 712]], "foundation", PAL.basaltDk),
    K.shape([[862, 686], [880, 686], [886, 762], [856, 762]], "foundation", PAL.basaltMd, "diagonal"),
    K.shape(K.ribbon(K.smooth([[870, 692], [868, 720], [875, 746], [871, 766]], 10), 2.5, 4.5), "glass", PAL.lavaGlow),
    K.ground(floor, 812, { tint: PAL.basaltMd, hatch: "cross", kind: "foundation" }),
    K.shape(K.ribbon(K.smooth([[224, 774], [306, 772], [382, 778]], 14), 8, 6), "glass", PAL.lavaHi),
    K.shape(K.ribbon(K.smooth([[574, 776], [662, 774], [748, 778]], 14), 9, 7), "glass", PAL.lavaGlow),
    K.shape(K.ribbon(K.smooth([[1124, 774], [1192, 772], [1234, 778]], 14), 8, 6), "glass", PAL.lavaHi),
    [252, 344, 756, 926, 1154, 1326].map((fx) => F.fire(fx, K.heightAt(floor, fx) + 1, { logs: false, scale: 1.15 })),
    drawCoiledMuspelDragon(584, 742),
    K.shape([[1042, 672], [1092, 672], [1084, 712], [1098, 760], [1034, 760], [1048, 710]], "foundation", PAL.basaltMd),
    K.shape([[1050, 672], [1082, 672], [1076, 716], [1086, 758], [1046, 758], [1054, 714]], "interior", PAL.lavaDk),
    K.shape(K.arc(1066, 758, 28, 66, 180, 360, 12).concat([[1094, 758], [1038, 758]]), "glass", PAL.lavaHi),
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

function drawNiflheim() {
  const parts = [];
  const iceFloor = K.smooth(
    [
      [12, 858], [148, 868], [300, 882], [480, 896], [680, 910], [860, 922],
      [968, 926], [1124, 910], [1266, 890], [1388, 874],
    ],
    20,
  );
  const vaultCeil = K.smooth(
    [
      [12, 816], [130, 826], [260, 814], [420, 824], [580, 812], [740, 824],
      [880, 812], [1040, 822], [1200, 814], [1388, 824],
    ],
    24,
  );
  parts.push(
    K.shape([[12, 804], [1388, 804], ...vaultCeil.slice().reverse()], "foundation", PAL.basaltDk),
    K.shape([[12, 816], [240, 816], [218, 874], [160, 864], [12, 864]], "interior", PAL.iceMid),
    K.shape([[186, 816], [212, 816], [204, 874], [178, 872]], "glass", PAL.iceShd),
    K.shape([[186, 816], [198, 816], [192, 873], [178, 872]], "glass", PAL.iceLit),
    K.shape([[1266, 816], [1296, 816], [1304, 888], [1258, 892]], "glass", PAL.iceShd),
    K.shape([[1266, 816], [1281, 816], [1282, 890], [1258, 892]], "glass", PAL.iceLit),
    K.ground(iceFloor, 948, { tint: PAL.iceShd, hatch: "diagonal", kind: "foundation" }),
    K.shape([...iceFloor, [1388, 894], [1124, 924], [968, 938], [680, 924], [300, 898], [12, 874]], "interior", PAL.iceFloor),
    K.shape(K.ribbon(iceFloor, 4.5, 4.5), "interior", PAL.iceLit),
  );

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

  for (const [rx, rw, rh] of [[292, 22, 16], [472, 26, 20], [634, 20, 14], [782, 24, 18], [1124, 26, 20], [1234, 22, 15]]) {
    const ry = K.heightAt(iceFloor, rx) + 2;
    parts.push(
      K.shape([[rx - rw * 0.5, ry], [rx - rw * 0.16, ry - rh], [rx + rw * 0.08, ry - rh * 0.85], [rx, ry]], "interior", PAL.iceLit),
      K.shape([[rx, ry], [rx + rw * 0.08, ry - rh * 0.85], [rx + rw * 0.48, ry - rh * 0.45], [rx + rw * 0.52, ry]], "masonry", PAL.iceShd),
    );
  }

  parts.push(
    K.line([[1066, 804], [1052, 850], [1024, 898]], 1.15, "stair"),
    K.shape([[956, 808], [978, 808], [972, 846], [962, 846]], "glass", PAL.lavaHi),
    K.shape([[962, 808], [972, 808], [969, 842], [965, 842]], "glass", PAL.lavaGlow),
    F.fire(967, 854, { logs: false, scale: 1.2 }),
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

// ── PURE VISUAL LAYOUT MAPS (keyed by canonical IDs from sources/wizard-knight/) ──

const AXIS_Y = {
  "world-1-elysion": 66,
  "world-2-kleos": 144,
  "world-3-skai": 248,
  "world-4-mythgarthr": 406,
  "world-5-aelfrice": 584,
  "world-6-muspel": 738,
  "world-7-niflheim": 874,
};

const SETTLEMENT_LAYOUT = {
  "kleos-threshold": { at: [728, 148], offset: [18, -4] },
  "folkvangr": { at: [366, 268], offset: [-14, 24] },
  "valfathers-castle": { at: [615, 250], offset: [18, -32] },
  "bridge-of-swords": { at: [858, 256], offset: [0, -22] },
  "spring-mimir": { at: [1065, 272], offset: [14, -8] },
  "parkas-cave": { at: [196, 464], offset: [-32, 22] },
  "bluestone-ruin": { at: [208, 404], offset: [14, -12] },
  "isle-of-glas-roof": { at: [382, 426], offset: [14, -14] },
  "grotto-of-the-griffin": { at: [618, 424], offset: [14, -34], kind: "temple" },
  "michaels-pool": { at: [750, 444], offset: [0, -24] },
  "greenflood-fords": { at: [860, 444], offset: [0, 22] },
  "thortower-upper-hall": { at: [968, 396], offset: [0, -54] },
  "thortower-level-12": { at: [968, 482], offset: [34, 6] },
  "round-tower": { at: [1144, 420], offset: [-14, 4], kind: "fortress" },
  "mountain-of-fire-rim": { at: [1246, 344], offset: [-14, -14] },
  "aelfrice-forest": { at: [210, 574], offset: [18, -12] },
  "tower-of-glas": { at: [382, 558], offset: [16, -6] },
  "aelfrice-sea": { at: [496, 594], offset: [14, -14] },
  "kulilis-abyss": { at: [522, 650], offset: [14, 6] },
  "aelfrice-shore": { at: [968, 596], offset: [-14, -12] },
  "sulfurous-crevice": { at: [1066, 698], offset: [-18, 4] },
  "muspel-fire-floor": { at: [1246, 748], offset: [-22, 22] },
  "niflheim-ice-throne": { at: [968, 902], offset: [18, 6] },
};

const ESTIMATE_AT = {
  "elysion-zenith": [586, 48],
  "old-night-void": [194, 236],
  "america-cabin": [116, 346],
  "dream-meadow": [498, 376],
};

const DETAIL_LAYOUT = {
  "detail-cabin-spiny-orange": { at: [112, 356], minZoom: 1.7, offset: [10, -14] },
  "detail-winter-giants-glove": { at: [180, 266], minZoom: 1.7, offset: [10, -12] },
  "detail-sunlit-dream-hills": { at: [498, 384], minZoom: 1.7, offset: [10, -14] },
  "detail-parkas-loom": { at: [342, 148], minZoom: 1.8, offset: [-10, -14] },
  "detail-setrs-armory": { at: [750, 582], minZoom: 1.8, offset: [12, 6] },
  "detail-escans-seated-double": { at: [942, 606], minZoom: 1.8, offset: [-10, 14] },
  "detail-western-trader": { at: [284, 436], minZoom: 1.8, offset: [10, -14] },
  "detail-grengarm-duel": { at: [634, 330], minZoom: 1.8, offset: [12, -10] },
  "detail-fire-opal-stair": { at: [364, 514], minZoom: 2.0, offset: [-12, 0] },
  "detail-valley-water-gate": { at: [426, 488], minZoom: 2.0, offset: [10, 4] },
};

const TITLE_LAYOUT = [
  [356, 64, 0, 14, "tier"],
  [506, 138, 0, 13.5, "tier"],
  [1266, 222, 0, 14, "tier"],
  [284, 476, 0, 12, "sea"],
  [752, 342, 0, 14, "tier"],
  [752, 530, 0, 14, "tier"],
  [310, 646, 0, 12, "sea"],
  [348, 706, 0, 13.5, "tier"],
  [424, 868, 0, 14, "tier"],
];

const REGION_BOX = {
  "reg-worlds-upper": [108, 22, 1266, 304],
  "reg-worlds-glas": [150, 355, 455, 330],
  "reg-worlds-grotto-pool": [515, 305, 420, 380],
  "reg-worlds-fire-muspel": [1005, 305, 375, 495],
  "reg-worlds-thortower-niflheim": [835, 325, 465, 616],
  "reg-worlds-full-stack": [18, 18, 1364, 924],
};

const PASSAGE_VIA = {
  "worlds-conn-01": [[148, 412], [164, 498], [182, 548]],
  "worlds-conn-02": [[214, 516], [214, 484]],
  "worlds-conn-03": [[182, 444], [188, 418]],
  "worlds-conn-04": [[228, 442], [234, 518]],
  "worlds-conn-05": [[274, 526], [568, 514], [596, 462]],
  "worlds-conn-06": [[488, 434], [322, 424]],
  "worlds-conn-07": [[284, 448], [322, 488], [332, 566], [442, 594]],
  "worlds-conn-08": [[284, 456], [524, 464], [912, 456], [1086, 444]],
  "worlds-conn-09": [[442, 594], [412, 578]],
  "worlds-conn-10": [[364, 524], [404, 492], [382, 456]],
  "worlds-conn-11": [[422, 454], [438, 548], [462, 628]],
  "worlds-conn-12": [[478, 442], [860, 442], [1086, 436]],
  "worlds-conn-13": [[508, 624]],
  "worlds-conn-14": [[762, 688], [1038, 738]],
  "worlds-conn-15": [[462, 526], [546, 456], [892, 452], [1082, 446]],
  "worlds-conn-16": [[1184, 388], [1222, 356]],
  "worlds-conn-17": [[1246, 448], [1246, 616]],
  "worlds-conn-18": [[1158, 742], [1102, 720]],
  "worlds-conn-19": [[1142, 636], [1206, 498], [1234, 388]],
  "worlds-conn-20": [[1040, 438], [892, 438]],
  "worlds-conn-21": [[686, 436]],
  "worlds-conn-22": [[750, 504], [460, 524], [266, 560]],
  "worlds-conn-23": [[618, 498], [618, 594], [552, 594]],
  "worlds-conn-24": [[624, 344], [678, 304], [648, 276]],
  "worlds-conn-25": [[496, 152], [338, 168], [264, 308]],
  "worlds-conn-26": [[528, 166], [308, 326], [234, 494]],
  "worlds-conn-27": [[488, 214], [320, 212]],
  "worlds-conn-28": [[274, 256]],
  "worlds-conn-29": [[528, 292], [734, 286]],
  "worlds-conn-30": [[956, 264]],
  "worlds-conn-31": [[846, 308], [462, 326], [264, 366]],
  "worlds-conn-32": [[322, 328], [488, 286]],
  "worlds-conn-33": [[558, 396]],
  "worlds-conn-34": [[342, 388], [248, 434]],
  "worlds-conn-35": [[462, 438], [412, 512]],
  "worlds-conn-36": [[284, 444], [344, 436]],
  "worlds-conn-37": [[316, 488], [254, 540]],
  "worlds-conn-38": [[462, 572], [738, 578]],
  "worlds-conn-39": [[528, 526], [834, 512]],
  "worlds-conn-40": [[732, 608], [574, 602]],
  "worlds-conn-41": [[462, 622], [416, 594]],
  "worlds-conn-42": [[644, 588], [848, 596]],
  "worlds-conn-43": [[912, 516], [928, 432]],
  "worlds-conn-44": [[904, 524], [876, 476]],
  "worlds-conn-45": [[968, 440]],
  "worlds-conn-46": [[968, 514], [968, 558]],
  "worlds-conn-47": [[1056, 468]],
  "worlds-conn-48": [[1022, 620], [1066, 654]],
  "worlds-conn-49": [[1066, 756], [1062, 816], [1032, 888]],
  "worlds-conn-50": [[1094, 848], [1188, 784]],
  "worlds-conn-51": [[1132, 704], [1048, 636]],
  "worlds-conn-52": [[1056, 408]],
  "worlds-conn-53": [[1046, 434], [918, 442]],
  "worlds-conn-54": [[818, 492], [546, 536], [272, 566]],
  "worlds-conn-55": [[886, 540], [750, 524], [750, 468]],
  "worlds-conn-56": [[746, 360], [734, 232]],
};

const ROUTE_TINT = {
  "worlds-v1-sir-able-of-the-high-heart": "#8c4a26",
  "worlds-v1-queen-disiri": "#447350",
  "worlds-v1-sir-toug": "#617c4c",
  "worlds-v1-pouk-badeye": "#b56132",
  "worlds-v1-setr-garsecg": "#2e6b82",
  "worlds-v1-gylf": "#8e733b",
  "worlds-v1-parka-of-kleos": "#946476",
  "worlds-v1-baki-uri": "#b84434",
  "worlds-v2-sir-able-of-the-high-heart": "#6d4e8c",
  "worlds-v2-lord-escan": "#963c36",
  "worlds-v2-queen-disiri": "#447350",
  "worlds-v2-sir-toug": "#617c4c",
  "worlds-v2-setr-garsecg": "#2e6b82",
  "worlds-v2-king-arnthor": "#a87932",
  "worlds-v2-sir-michael": "#9c8044",
  "worlds-v2-uri-baki": "#b84434",
};

function renderBook(group, buildSourceIndex, bookSpec) {
  const src = buildSourceIndex();
  const routes = bookSpec.routes.map((r) => {
    const rRefs = src.refs(r.refs);
    const visits = r.visits.map((v) => ({
      id: v.id,
      place: v.place,
      label: v.label,
      locator: v.locator,
      note: v.note,
      refs: src.refs(v.refs),
      ...(v.cross_links && v.cross_links.length ? { links: v.cross_links } : {}),
    }));
    return {
      name: r.name,
      major: Boolean(r.major),
      tint: ROUTE_TINT[r.id],
      time: r.time,
      note: r.note,
      refs: rRefs,
      visits,
      stops: visits.map((x) => x.place),
    };
  });
  return {
    title: bookSpec.title,
    unit: bookSpec.unit,
    series: bookSpec.series,
    limits: bookSpec.limits,
    sources: src.list,
    routes,
  };
}

function buildWorlds(outBase) {
  const { group, sheet, buildSourceIndex } = loadWKSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const geoSrc = buildSourceIndex(sheet.sources);
  const theater = group.byId.theaters.get(sheet.scope.theater_ids[0]);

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
    brief: briefPath(group.manifest, sheet),
    horizon: 958,
    cartouche: [1202, 92],
    allEstimated: true,
    scale: { label: sheet.elevation_scale_caption },
    axis: {
      x: 46,
      top: 44,
      bottom: 926,
      label: sheet.elevation_axis_heading,
      ticks: theater.elevation_layers.map((layer) => ({
        y: AXIS_Y[layer.id],
        label: layer.axis_label,
      })),
    },
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: geoSrc.list,
  };

  const settlements = {};
  for (const pid of sheet.scope.settlement_place_ids) {
    const place = group.byId.places.get(pid);
    const lay = SETTLEMENT_LAYOUT[pid];
    settlements[place.name] = {
      at: lay.at,
      offset: lay.offset,
      ...(place.major ? { major: true } : {}),
      kind: lay.kind || place.kind,
    };
  }

  const estimates = {};
  for (const pid of sheet.scope.estimate_place_ids) {
    const place = group.byId.places.get(pid);
    estimates[place.name] = ESTIMATE_AT[pid];
  }

  const titles = {};
  sheet.feature_labels.forEach((label, idx) => {
    titles[label] = TITLE_LAYOUT[idx];
  });

  const details = {};
  for (const pid of sheet.scope.detail_place_ids) {
    const place = group.byId.places.get(pid);
    const lay = DETAIL_LAYOUT[pid];
    details[place.name] = {
      at: lay.at,
      minZoom: lay.minZoom,
      kind: place.kind,
      offset: lay.offset,
    };
  }

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = group.byId.regions.get(rid);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, estimates, titles, details, regions };

  const passages = sheet.scope.connection_ids.map((cid) => {
    const conn = group.byId.connections.get(cid);
    return {
      from: conn.from,
      to: conn.to,
      via: PASSAGE_VIA[cid],
      mode: conn.mode,
    };
  });

  const bookSpecs = sheet.scope.book_ids.map((bid) =>
    group.itineraries.books.find((b) => b.id === bid),
  );
  const [book01, book02] = bookSpecs.map((b) => renderBook(group, buildSourceIndex, b));

  const checkErrs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book01, book02],
  });
  if (checkErrs.length) {
    throw new Error("faults() failed for wizard-knight-worlds:\n  - " + checkErrs.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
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
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "books/wk-01.json"), book01);
  writeCompactJSON(path.join(dir, "books/wk-02.json"), book02);
  writeStage(dir, "live");

  return {
    dir,
    spec: path.join(dir, "map.json"),
    structures: geography.structures.length,
    lines: geography.lines.length,
    passages: passages.length,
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
