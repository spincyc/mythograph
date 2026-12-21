// Sheet 1: sorcerers-house (1300 Riverpath Road — Cutaway Elevation & Portal Realms)
// Illuminated-folio elevation cutaway (horizon: 958) derived strictly from
// Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), with 12 single-character routes.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const B = require("../../kit/buildings");
const { tidy, faults, weigh } = require("../../kit/write");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const { shape, line, group, place, stroke, box, ring, arc, smooth, rough, ribbon, comb, serpent, times, shade, dice } = K;

// ── Architectural arithmetic constants on the 1400 × 960 grid ────────────────
const HOUSE_L = 300;
const HOUSE_R = 948;
const HOUSE_MID = (HOUSE_L + HOUSE_R) / 2; // 624
const WALL_T = 8;

const ROOF_PEAK = 128;
const ATTIC_FLOOR = 325;
const F2_FLOOR = 468;
const F1_FLOOR = 640;
const CELLAR_MID = 768;
const CAVERN_FLOOR = 912;

const PORTAL_L = 984;
const PORTAL_R = 1368;
const PORTAL_W = PORTAL_R - PORTAL_L; // 384

// ── Six Cohesive Illuminated-Folio Pigment Families ──────────────────────────
const PAL = {
  // 1. Midwestern Twilight Sky & Horizon Mist
  skyZenith: "#2c394d",
  skyUpper: "#3d4e66",
  skyMid: "#57697e",
  skyRose: "#877f83",
  skyHaze: "#bba892",
  skyGlow: "#d8c5a3",
  cloudLit: "#e7deca",
  cloudShd: "#8c96a2",
  moonPale: "#faf0d4",

  // 2. Wooded Hillside, Lawn & River
  ridgeFar: "#6c7974",
  hillMid: "#7d8864",
  lawnLit: "#9aa273",
  lawnMid: "#828c5f",
  lawnShd: "#66724c",
  leafDk: "#2c402f",
  leafMd: "#476140",
  leafLt: "#6e8756",
  barkDk: "#38281d",
  barkMd: "#59402d",
  riverDeep: "#36505b",
  riverMid: "#4f6e7a",
  riverLit: "#72929c",

  // 3. The Black House (Ivory Clapboard, Slate Roof, Warm Hearth Interiors)
  houseWhite: "#eee6d4",
  houseShade: "#dbd0ba",
  slateLit: "#49515e",
  slateMid: "#3c4350",
  slateDk: "#2f3540",
  brickWarm: "#8f4e3c",
  brickDk: "#703c2e",
  timberDk: "#483526",
  timberMd: "#6a4f38",
  hearthGlow: "#f5d784",
  hearthCore: "#ebad54",
  candleGlow: "#fae49b",

  // 4. Deep Subterranean Earth & Foundation Chiaroscuro
  earthTop: "#493b30",
  earthMid: "#342a24",
  earthDeep: "#261f1b",
  earthAbyss: "#1f1915",
  stoneCellar: "#555957",
  stoneCellarDk: "#3f4342",
  cavernRim: "#3c3027",
  cavernWall: "#73604a",
  cavernFloor: "#9e8867",
  lanternPool: "#d9bd84",

  // 5. Spire Mist & Primeval Faerie Emerald
  spireSkyTop: "#415467",
  spireSkyMid: "#6f8691",
  spireSkyLow: "#b6c4ba",
  spireMist: "#cfd6c9",
  spireStoneLit: "#9a9596",
  spireStoneMid: "#757075",
  spireStoneDk: "#4c4850",
  faerieCanopy: "#23372c",
  faerieMist: "#63806f",
  faerieGlade: "#78925d",
  faerieSun: "#9bb073",
  springDeep: "#446e75",
  springLit: "#77a5a8",

  // 6. Moonless Japan Indigo, Vermilion Shrine & Crimson Sea
  jpNight: "#1d2438",
  jpIndigo: "#2c354c",
  jpDusk: "#4d475c",
  jpRoseMist: "#876368",
  jpDawnMist: "#cbc0b6",
  jpSunCore: "#b63f33",
  jpSunHalo: "#9a4a47",
  jpSeaDeep: "#423042",
  jpSeaMid: "#6b3a44",
  jpSeaGlow: "#964a49",
  jpTorii: "#a83328",
  jpToriiDk: "#7a231b",
  jpRoof: "#32303a",
  jpPaddy: "#334652",
  jpHillDk: "#3b3e37",
  jpHillMd: "#545848",

  // Folio vignette frame accents
  frameOuter: "#362a21",
  frameMid: "#574434",
  frameGold: "#bda272",
};

// ── Painterly Woodblock & Chiaroscuro Procedural Helpers ─────────────────────

// Multi-lobed billowing cloud scroll with soft shadowed belly (never a flat saucer).
function folioCloud(x, y, w, h, lit = PAL.cloudLit, shd = PAL.cloudShd, seed = 7) {
  const rnd = dice(seed);
  const n = Math.max(5, Math.round(w / 28));
  const top = [[x, y + h * 0.08]];
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const lobe = Math.sin(t * Math.PI) * (0.64 + 0.36 * Math.abs(Math.sin(t * Math.PI * 3.1 + seed)));
    top.push([x + w * t, y - h * lobe * rnd(0.84, 1.15)]);
  }
  top.push([x + w, y + h * 0.06]);
  const bot = [];
  for (let i = n - 1; i >= 1; i--) {
    const t = i / n;
    bot.push([x + w * t, y + Math.sin(t * Math.PI) * h * rnd(0.16, 0.32)]);
  }
  const underPts = smooth(
    [[x + w * 0.05, y + h * 0.06], ...top.slice(1, -1).map(([px, py]) => [px, py + h * 0.24]), [x + w * 0.95, y + h * 0.06], ...bot],
    16,
    true,
  );
  const topPts = smooth([...top, ...bot.map(([px, py]) => [px, py - h * 0.15])], 16, true);
  return group(shape(underPts, "interior", shd), shape(topPts, "interior", lit));
}

// Delicate 4-point twilight star sparkle.
function starGlint(x, y, r = 2.6, tint = PAL.moonPale) {
  return shape(
    [
      [x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22],
      [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22],
    ],
    "interior",
    tint,
  );
}

// Clamp every structure/line point inside a vignette interior box so zero foliage leaks past a frame.
function clampPart(part, x0, y0, x1, y1) {
  const flat = group(part);
  const clip = ([px, py]) => [Math.max(x0, Math.min(x1, px)), Math.max(y0, Math.min(y1, py))];
  return {
    structures: flat.structures.map((s) => ({ ...s, points: s.points.map(clip) })),
    lines: flat.lines.map((l) => ({ ...l, points: l.points.map(clip) })),
  };
}

// Sculpted woodland conifer with 5 irregular sweeping bough tiers (sunlit left / shadowed right).
function woodlandPine(x, y, { h = 44, w = 20, tint = PAL.leafMd, seed = 11 } = {}) {
  const rnd = dice(seed);
  const parts = [
    shape([[x - 2.2, y], [x - 1.2, y - h * 0.26], [x + 1.2, y - h * 0.26], [x + 2.2, y]], "interior", PAL.barkDk),
  ];
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const t0 = i / tiers;
    const yb = y - h * (0.14 + t0 * 0.66);
    const yt = y - h * (0.38 + t0 * 0.62);
    const ym = yt + (yb - yt) * 0.56;
    const hwL = w * 0.54 * (1 - t0 * 0.6) * rnd(0.88, 1.14);
    const hwR = w * 0.54 * (1 - t0 * 0.6) * rnd(0.88, 1.14);
    parts.push(
      shape(
        [[x, yt], [x + hwR * 0.48, ym], [x + hwR, yb + 1.2], [x + hwR * 0.42, yb], [x, yb + 2.2]],
        "interior",
        shade(tint, 0.72),
      ),
      shape(
        [[x, yt], [x - hwL * 0.48, ym], [x - hwL, yb + 1.2], [x - hwL * 0.42, yb], [x, yb + 2.2]],
        "interior",
        shade(tint, 1.08),
      ),
    );
  }
  return group(parts);
}

// Sculpted gnarled ancient broadleaf tree: flared root trunk, 3 forked limbs & asymmetric spreading oak crown.
function gnarledTree(x, y, { h = 58, spread = 34, trunk = PAL.barkDk, leaf = PAL.leafMd, seed = 21, kind = "interior" } = {}) {
  const rnd = dice(seed);
  const spine = smooth(
    [
      [x - 2.2, y],
      [x + rnd(-4.5, 3.5), y - h * 0.28],
      [x + rnd(-3.5, 4.5), y - h * 0.54],
      [x + rnd(-2.5, 3.5), y - h * 0.72],
    ],
    9,
  );
  const fork = spine[Math.floor(spine.length * 0.58)];
  const bL = smooth([fork, [x - spread * 0.42, y - h * 0.66], [x - spread * 0.78, y - h * 0.76]], 9);
  const bR = smooth([fork, [x + spread * 0.38, y - h * 0.64], [x + spread * 0.74, y - h * 0.74]], 9);
  const bM = smooth([spine.at(-1), [x + rnd(-6, 6), y - h * 0.86]], 8);

  const lobe = (cx, cy, rx, ry, t, s) =>
    shape(rough(ring(cx, cy, rx, ry, 10), { amp: Math.min(rx, ry) * 0.34, seed: s, levels: 1 }), "interior", t);

  return group(
    // Deep shadowed back-canopy clusters
    lobe(x + spread * 0.54, y - h * 0.75, spread * 0.42, h * 0.17, shade(leaf, 0.68), seed + 1),
    lobe(x - spread * 0.52, y - h * 0.77, spread * 0.44, h * 0.18, shade(leaf, 0.78), seed + 2),
    // Flared buttressed root base + twisted trunk & spreading limbs
    shape([[x - Math.max(5, h * 0.12), y], [x - 2.2, y - h * 0.18], [x + 2.8, y - h * 0.18], [x + Math.max(5.5, h * 0.13), y]], kind, trunk),
    shape(ribbon(spine, Math.max(5.2, h * 0.11), Math.max(2.4, h * 0.045)), kind, trunk),
    shape(ribbon(bL, Math.max(3.0, h * 0.06), 1.1), kind, trunk),
    shape(ribbon(bR, Math.max(2.8, h * 0.055), 1.1), kind, trunk),
    shape(ribbon(bM, Math.max(2.4, h * 0.045), 1.0), kind, trunk),
    // Layered asymmetric multi-lobe oak crown (wider than tall, sunlit left / shaded right)
    lobe(x + spread * 0.26, y - h * 0.82, spread * 0.44, h * 0.17, shade(leaf, 0.86), seed + 3),
    lobe(x - spread * 0.28, y - h * 0.84, spread * 0.46, h * 0.18, leaf, seed + 4),
    lobe(x - spread * 0.04, y - h * 0.93, spread * 0.42, h * 0.16, shade(leaf, 1.06), seed + 5),
    lobe(x - spread * 0.34, y - h * 0.88, spread * 0.28, h * 0.12, shade(leaf, 1.18), seed + 6),
  );
}

// Organic mixed-canopy forested mountain skyline (alternating irregular conifer spires & rounded deciduous crowns).
function treetopRidge(x0, x1, controlPts, bottomY, tint, { toothH = 8, step = 8.5, seed = 41 } = {}) {
  const rnd = dice(seed);
  const base = smooth(controlPts, 14);
  const skyline = [[x0, K.heightAt(base, x0)]];
  let px = x0 + 3;
  while (px < x1 - 4) {
    const w = step * rnd(0.68, 1.42);
    const cx = Math.min(x1 - 2, px + w * 0.5);
    const by = K.heightAt(base, cx);
    const ch = toothH * rnd(0.55, 1.32);
    if (rnd() < 0.48) {
      // Irregular conifer crown with subtle tiered shoulder
      skyline.push(
        [Math.max(x0, px + w * 0.15), by - ch * 0.42],
        [cx + rnd(-1.1, 1.1), by - ch],
        [Math.min(x1, px + w * 0.85), by - ch * 0.38],
        [Math.min(x1, px + w), by + rnd(-0.6, 1.4)],
      );
    } else {
      // Broad clustered deciduous treetop mound
      skyline.push(
        [Math.max(x0, px + w * 0.22), by - ch * 0.72],
        [cx, by - ch * 0.92],
        [Math.min(x1, px + w * 0.78), by - ch * 0.68],
        [Math.min(x1, px + w), by + rnd(-0.4, 1.2)],
      );
    }
    px += w;
  }
  skyline.push([x1, K.heightAt(base, x1)], [x1, bottomY], [x0, bottomY]);
  return shape(skyline, "interior", tint);
}

// Sculpted irregular woodland shrub cluster.
function woodlandBush(x, y, { w = 22, h = 12, tint = PAL.leafMd, seed = 33 } = {}) {
  return group(
    shape(rough(ring(x + w * 0.18, y - h * 0.42, w * 0.42, h * 0.46, 9), { amp: 2.2, seed, levels: 1 }), "interior", shade(tint, 0.78)),
    shape(rough(ring(x - w * 0.16, y - h * 0.46, w * 0.46, h * 0.5, 9), { amp: 2.2, seed: seed + 1, levels: 1 }), "interior", tint),
    shape(rough(ring(x - w * 0.22, y - h * 0.56, w * 0.26, h * 0.28, 8), { amp: 1.4, seed: seed + 2, levels: 1 }), "interior", shade(tint, 1.14)),
  );
}

// Wind-twisted Japanese black pine (ribbon trunk bent by sea wind + flat tiered cloud-needle boughs).
function twistedPine(x, y, { h = 48, lean = 14, tint = "#2b4234", seed = 71 } = {}) {
  const s = lean >= 0 ? 1 : -1;
  const spine = smooth(
    [
      [x, y],
      [x + s * Math.abs(lean) * 0.28, y - h * 0.34],
      [x + s * Math.abs(lean) * 0.72, y - h * 0.66],
      [x + lean, y - h * 0.92],
    ],
    8,
  );
  const b1 = smooth([spine[Math.floor(spine.length * 0.55)], [x - s * 14, y - h * 0.54], [x - s * 22, y - h * 0.52]], 7);
  const b2 = smooth([spine[Math.floor(spine.length * 0.75)], [x + lean + s * 14, y - h * 0.74], [x + lean + s * 20, y - h * 0.72]], 7);

  const pad = (cx, cy, rx, ry, t, sd) =>
    shape(rough(ring(cx, cy, rx, ry, 10), { amp: Math.min(rx, ry) * 0.28, seed: sd, levels: 1 }), "interior", t);

  return group(
    shape(ribbon(spine, 4.6, 1.8), "interior", "#3a2e26"),
    shape(ribbon(b1, 2.5, 1.0), "interior", "#3a2e26"),
    shape(ribbon(b2, 2.3, 1.0), "interior", "#3a2e26"),
    pad(x - s * 20, y - h * 0.54, 14, 5.2, shade(tint, 0.8), seed + 1),
    pad(x - s * 22, y - h * 0.56, 9, 3.4, shade(tint, 1.12), seed + 2),
    pad(x + lean + s * 16, y - h * 0.75, 15, 5.4, shade(tint, 0.82), seed + 3),
    pad(x + lean + s * 14, y - h * 0.77, 10, 3.6, shade(tint, 1.14), seed + 4),
    pad(x + lean * 0.95, y - h * 0.96, 17, 6.2, tint, seed + 5),
    pad(x + lean * 0.9 - s * 3, y - h * 1.0, 11, 3.8, shade(tint, 1.18), seed + 6),
  );
}

// Towering lush arching primeval fern (Letter 20: ferns taller than trees!).
function giantFern(x, y, { h = 84, span = 52, dir = 1, tint = "#41633d" } = {}) {
  const spine = smooth(
    [
      [x, y],
      [x + dir * span * 0.14, y - h * 0.46],
      [x + dir * span * 0.52, y - h * 0.88],
      [x + dir * span * 0.9, y - h * 0.95],
      [x + dir * span, y - h * 0.76],
    ],
    6.5,
  );
  const fronds = [];
  for (let i = 3; i < spine.length - 1; i++) {
    const p = spine[i];
    const prev = spine[i - 1];
    const ang = Math.atan2(p[1] - prev[1], p[0] - prev[0]);
    const t = i / (spine.length - 1);
    const len = Math.sin(t * Math.PI) * (span * 0.42) + 4;
    if (len < 5) continue;
    for (const side of [-1, 1]) {
      const a = ang + side * 1.06;
      const tip = [p[0] + Math.cos(a) * len, p[1] + Math.sin(a) * len + 3.0];
      const mid = [(p[0] + tip[0]) * 0.5 + Math.cos(ang) * 2.4, (p[1] + tip[1]) * 0.5 - 1.4];
      fronds.push(
        shape(
          [p, [mid[0] - Math.sin(a) * 2.6, mid[1] + Math.cos(a) * 2.6], tip, [mid[0] + Math.sin(a) * 2.6, mid[1] - Math.cos(a) * 2.6]],
          "interior",
          side < 0 ? shade(tint, 1.16) : shade(tint, 0.84),
        ),
      );
    }
  }
  return group(fronds, shape(ribbon(spine, 3.4, 0.9), "interior", shade(tint, 0.62)));
}

// Six-wheeled, three-axle antique limousine (AQ1313) with strapped rear trunk.
function antiqueLimousine(x, y) {
  const body = shape(
    [
      [x - 36, y - 8],
      [x - 36, y - 24],
      [x - 28, y - 26],
      [x - 24, y - 34],
      [x + 6, y - 34],
      [x + 12, y - 25],
      [x + 30, y - 23],
      [x + 34, y - 16],
      [x + 34, y - 8],
    ],
    "metal",
    "#2c353e",
  );
  const bodyHi = shape(
    [[x - 34, y - 23], [x - 24, y - 33], [x + 6, y - 33], [x + 11, y - 24], [x + 29, y - 22], [x + 28, y - 19], [x - 33, y - 19]],
    "metal",
    "#3d4955",
  );
  const leatherTop = shape(
    [
      [x - 26, y - 34],
      [x - 24, y - 39],
      [x + 7, y - 39],
      [x + 10, y - 34],
      [x + 6, y - 34],
      [x - 24, y - 34],
    ],
    "roof",
    "#463529",
  );
  const windows = [
    shape(K.opening(x - 22, y - 32, 8, 8, "round"), "glass", "#e5d5ad"),
    shape(K.opening(x - 12, y - 32, 8, 8, "round"), "glass", "#e5d5ad"),
    shape(K.opening(x - 2, y - 32, 8, 8, "round"), "glass", "#e5d5ad"),
  ];
  const headlamp = shape(ring(x + 34, y - 17, 3.2, 3.8, 10), "metal", "#ecc25a");
  const fender = shape(
    [
      [x - 35, y - 8],
      [x - 28, y - 14],
      [x - 10, y - 14],
      [x - 4, y - 8],
      [x + 18, y - 8],
      [x + 23, y - 14],
      [x + 33, y - 14],
      [x + 36, y - 8],
    ],
    "metal",
    "#1f2429",
  );
  // Massive four-man luggage trunk strapped onto the rear rack.
  const trunk = [
    shape(
      [
        [x - 48, y - 11],
        [x - 49, y - 25],
        [x - 46, y - 28],
        [x - 36, y - 28],
        [x - 35, y - 11],
      ],
      "roof",
      "#5a3d27",
    ),
    line([[x - 45, y - 28], [x - 45, y - 11]], 1.1),
    line([[x - 39, y - 28], [x - 39, y - 11]], 1.1),
    shape(ring(x - 42, y - 19, 1.8, 1.8, 8), "metal", "#d4a644"),
  ];
  const wheels = [F.wheel(x - 24, y - 6.8, 6.8, 8), F.wheel(x - 8, y - 6.8, 6.8, 8), F.wheel(x + 25, y - 6.8, 6.8, 8)];
  return group(body, bodyHi, leatherTop, windows, headlamp, fender, trunk, wheels);
}

// Oriental silk folding screen painted with mountains & sinuous crimson-gold dragon.
function dragonScreen(x, y, h = 64) {
  const leaf = (ox, w, tint) =>
    shape(
      [
        [x + ox, y],
        [x + ox, y - h + 3],
        [x + ox + w * 0.5, y - h],
        [x + ox + w, y - h + 3],
        [x + ox + w, y],
      ],
      "interior",
      tint,
    );
  const mist = shape(
    smooth(
      [
        [x - 16, y - 14],
        [x - 8, y - 26],
        [x, y - 20],
        [x + 9, y - 32],
        [x + 17, y - 18],
        [x + 17, y - 4],
        [x - 16, y - 4],
      ],
      6,
    ),
    "interior",
    "#c2a46c",
  );
  const dragon = shape(
    ribbon(
      smooth(
        [
          [x - 12, y - 18],
          [x - 6, y - 34],
          [x + 4, y - 28],
          [x + 9, y - 46],
          [x - 2, y - 52],
          [x + 12, y - 56],
        ],
        5,
      ),
      3.5,
      1.8,
    ),
    "metal",
    "#b03b28",
  );
  return group(
    leaf(-17, 11, "#dfcb98"),
    leaf(-6, 12, "#ead9ad"),
    leaf(6, 12, "#d4bc88"),
    mist,
    dragon,
    line([[x - 6, y], [x - 6, y - h + 2]], 0.9),
    line([[x + 6, y], [x + 6, y - h + 2]], 0.9),
  );
}

// Giant cavern spider (saucer-sized, hairy silhouette).
function giantSpider(x, y, s = 1) {
  const leg = (sx, sy, mx, my, ex, ey) =>
    line([[x, y], [x + sx * mx * s, y + sy * my * s], [x + sx * ex * s, y + sy * ey * s]], 0.9);
  return group(
    shape(ring(x, y, 5.5 * s, 4.2 * s, 10), "metal", "#302620"),
    shape(ring(x + 5 * s, y + 1 * s, 3.2 * s, 2.8 * s, 8), "metal", "#221b17"),
    leg(-1, -1, 6, 8, 12, 4),
    leg(-1, -1, 4, 10, 10, 11),
    leg(-1, 1, 6, 7, 12, 9),
    leg(1, -1, 6, 8, 13, 3),
    leg(1, 1, 6, 7, 12, 8),
  );
}

// Head-sized cellar rat.
function cellarRat(x, y, s = 1) {
  return group(
    shape(
      smooth(
        [
          [x - 9 * s, y],
          [x - 8 * s, y - 6 * s],
          [x - 1 * s, y - 9 * s],
          [x + 7 * s, y - 6 * s],
          [x + 11 * s, y - 2 * s],
          [x + 7 * s, y + 1 * s],
          [x - 6 * s, y + 1 * s],
        ],
        5,
        true,
      ),
      "metal",
      "#4f443c",
    ),
    line(
      smooth(
        [
          [x - 9 * s, y - 2 * s],
          [x - 16 * s, y - 5 * s],
          [x - 21 * s, y - 1 * s],
        ],
        5,
      ),
      1.1,
    ),
  );
}

// Sculpted sinuous white stag / hart (yggdrasil caliber: curved neck, shaded flanks, branched antlers).
function whiteStag(x, y, s = 1) {
  const P = (pts) => pts.map(([px, py]) => [x + px * s, y + py * s]);
  const farLeg1 = shape(ribbon(P([[-11, -14], [-14, -7], [-12, 0]]), 2.6 * s, 1.3 * s), "interior", "#cfc7b4");
  const farLeg2 = shape(ribbon(P([[8, -14], [11, -7], [15, -1]]), 2.4 * s, 1.2 * s), "interior", "#cfc7b4");
  const torso = shape(
    smooth(
      P([
        [-16, -15],
        [-18, -20],
        [-12, -25],
        [-2, -24],
        [7, -25],
        [11, -33],
        [14, -39],
        [19, -40],
        [23, -37],
        [22, -34],
        [16, -34],
        [13, -24],
        [12, -16],
        [5, -13],
        [-8, -14],
        [-15, -13],
      ]),
      5,
      true,
    ),
    "interior",
    "#f8f4e8",
  );
  // Subtle underside contour shadow for sculptural volume
  const bellyShade = shape(
    smooth(P([[-13, -15], [-4, -17], [8, -16], [11, -19], [9, -14], [-9, -13]]), 5, true),
    "interior",
    "#dfd8c6",
  );
  const tail = shape(P([[-16, -20], [-21, -22], [-18, -17]]), "interior", "#faf6ec");
  const nearLeg1 = shape(ribbon(P([[-13, -15], [-16, -7], [-16, 0]]), 3.0 * s, 1.4 * s), "interior", "#f3eee0");
  const nearLeg2 = shape(ribbon(P([[8, -15], [7, -7], [8, 0]]), 2.8 * s, 1.3 * s), "interior", "#f3eee0");
  const ear = shape(P([[13, -39], [10, -44], [14, -41]]), "interior", "#e8e1cf");
  const eye = shape(ring(x + 17.5 * s, y - 37.5 * s, 0.9 * s, 0.9 * s, 6), "metal", "#2c241e");
  const antlerMainL = line(P([[14, -40], [11, -48], [6, -54], [3, -55]]), 1.15 * s);
  const antlerTinesL = [
    line(P([[11, -47], [14, -52]]), 0.9 * s),
    line(P([[8, -51], [10, -56]]), 0.85 * s),
  ];
  const antlerMainR = line(P([[16, -40], [17, -48], [21, -54], [24, -56]]), 1.1 * s);
  const antlerTinesR = [
    line(P([[17, -47], [21, -49]]), 0.85 * s),
    line(P([[20, -52], [18, -57]]), 0.8 * s),
  ];
  return group(farLeg1, farLeg2, torso, bellyShade, tail, nearLeg1, nearLeg2, ear, eye, antlerMainL, antlerTinesL, antlerMainR, antlerTinesR);
}

// Sculpted primeval human-faced bear emerging from deep forest shadow.
function primevalBear(x, y, s = 1) {
  const P = (pts) => pts.map(([px, py]) => [x + px * s, y + py * s]);
  const farLegs = shape(
    P([[-16, -12], [-18, 0], [-11, 0], [-9, -11], [6, -11], [9, 0], [16, 0], [14, -12]]),
    "interior",
    "#281d16",
  );
  const body = shape(
    smooth(
      P([
        [-21, -12],
        [-22, -22],
        [-15, -31],
        [-4, -34],
        [9, -30],
        [19, -22],
        [21, -11],
        [18, 0],
        [10, 0],
        [9, -11],
        [-7, -11],
        [-10, 0],
        [-18, 0],
      ]),
      6,
      true,
    ),
    "interior",
    "#3d2c21",
  );
  const shoulderHi = shape(
    smooth(P([[-16, -26], [-6, -32], [7, -28], [13, -21], [2, -19], [-12, -20]]), 5, true),
    "interior",
    "#523d2e",
  );
  const ears = [
    shape(ring(x - 19 * s, y - 29 * s, 2.5 * s, 2.5 * s, 8), "interior", "#33241b"),
    shape(ring(x - 11 * s, y - 30 * s, 2.5 * s, 2.5 * s, 8), "interior", "#33241b"),
  ];
  // Haunting pale bearded human face emerging from shaggy dark mane
  const ruff = shape(rough(ring(x - 16 * s, y - 22.5 * s, 7.2 * s, 7.2 * s, 12), { amp: 1.4 * s, seed: 88, levels: 1 }), "interior", "#2c2018");
  const face = shape(ring(x - 16.5 * s, y - 22.5 * s, 4.7 * s, 5.2 * s, 12), "interior", "#e3c79e");
  const brow = line(P([[-19, -24], [-14, -24]]), 0.75 * s);
  const beard = shape(P([[-20.5, -21], [-16.5, -16], [-12.5, -21], [-16.5, -19.2]]), "interior", "#4b382a");
  return group(farLegs, body, shoulderHi, ears, ruff, face, beard, brow);
}

// Stone-faceted needle spire (Goldwurm's Spire) perched on a craggy forested summit.
function goldwurmSpire(x, y) {
  return group(
    // Craggy dark forested rock pedestal rising from the central sea of treetops
    shape(
      [[x - 30, y + 10], [x - 22, y - 6], [x - 12, y - 13], [x + 12, y - 13], [x + 24, y - 5], [x + 32, y + 10]],
      "foundation",
      "#3a433e",
      "diagonal",
    ),
    shape([[x - 20, y + 8], [x - 17, y - 6], [x - 4, y - 12], [x - 2, y + 8]], "masonry", "#545d55"),
    // Stepped flanking stone buttresses at base
    shape([[x - 17, y - 2], [x - 13.5, y - 38], [x - 9.5, y - 38], [x - 9.5, y - 2]], "masonry", PAL.spireStoneLit),
    shape([[x + 9.5, y - 2], [x + 9.5, y - 38], [x + 13.5, y - 38], [x + 17, y - 2]], "foundation", PAL.spireStoneDk),
    // Faceted 3-plane tapered stone needle shaft (sunlit west, mid center, shadowed east)
    shape([[x - 11.5, y - 2], [x - 9, y - 102], [x - 3.2, y - 102], [x - 3.8, y - 2]], "masonry", PAL.spireStoneLit),
    shape([[x - 3.8, y - 2], [x - 3.2, y - 102], [x + 3.2, y - 102], [x + 3.8, y - 2]], "masonry", PAL.spireStoneMid, "brick"),
    shape([[x + 3.8, y - 2], [x + 3.2, y - 102], [x + 9, y - 102], [x + 11.5, y - 2]], "foundation", PAL.spireStoneDk),
    // Corbeled belfry gallery & flanking corner pinnacle crockets
    shape(box(x - 12.5, y - 108, 25, 6), "masonry", PAL.spireStoneMid),
    shape(box(x + 2, y - 108, 10.5, 6), "foundation", PAL.spireStoneDk),
    shape([[x - 12.5, y - 108], [x - 10.5, y - 118], [x - 8.5, y - 108]], "masonry", PAL.spireStoneLit),
    shape([[x + 8.5, y - 108], [x + 10.5, y - 118], [x + 12.5, y - 108]], "foundation", PAL.spireStoneDk),
    // Towering faceted conical dark-slate pinnacle + needle finial (clears vignette title cleanly!)
    shape([[x - 13, y - 108], [x, y - 144], [x + 13, y - 108]], "roof", "#3b3a4a"),
    shape([[x, y - 144], [x + 13, y - 108], [x + 1, y - 108]], "roof", "#252432"),
    line([[x, y - 144], [x, y - 154]], 1.0),
    // Warm amber-lit high narrow slit windows
    shape(K.opening(x - 2.1, y - 96, 4.2, 12, "pointed"), "interior", "#f5d36c"),
    shape(K.opening(x - 1.9, y - 72, 3.8, 10, "pointed"), "interior", "#ecb952"),
    shape(K.opening(x - 1.7, y - 48, 3.4, 9, "pointed"), "interior", "#da9d40"),
    // Subtle masonry band courses
    line([[x - 10, y - 80], [x + 10, y - 80]], 0.55),
    line([[x - 10.6, y - 55], [x + 10.6, y - 55]], 0.55),
  );
}

// Curved-eave vermilion Japanese torii gate & shadowed timber Manjushri shrine pavilion.
function manjushriShrine(x, y) {
  // Authentic upturned kasagi lintel curve shifted cleanly left of Manjushri's forecourt
  const tx = x - 8;
  const kasagiTop = smooth([[tx - 54, y - 41], [tx - 43, y - 37.5], [tx - 28, y - 36.8], [tx - 13, y - 37.5], [tx - 2, y - 41]], 7);
  const kasagiBot = smooth([[tx - 4, y - 34.5], [tx - 28, y - 33.4], [tx - 52, y - 34.5]], 8);
  const torii = [
    shape([[tx - 43, y], [tx - 41, y - 35], [tx - 36.5, y - 35], [tx - 35, y]], "roof", PAL.jpTorii),
    shape([[tx - 38.5, y], [tx - 38.5, y - 35], [tx - 36.5, y - 35], [tx - 35, y]], "roof", PAL.jpToriiDk),
    shape([[tx - 21, y], [tx - 19.5, y - 35], [tx - 15, y - 35], [tx - 13, y]], "roof", PAL.jpTorii),
    shape([[tx - 17, y], [tx - 17, y - 35], [tx - 15, y - 35], [tx - 13, y]], "roof", PAL.jpToriiDk),
    shape(box(tx - 44, y - 4, 10, 4), "foundation", "#38363c"),
    shape(box(tx - 22, y - 4, 10, 4), "foundation", "#38363c"),
    shape(box(tx - 46, y - 28.5, 36, 3.2), "roof", PAL.jpTorii),
    shape(box(tx - 30.5, y - 35, 5, 7), "metal", "#2c2420"),
    shape([...kasagiTop, ...kasagiBot], "roof", PAL.jpTorii),
    shape([...kasagiTop, ...kasagiTop.slice().reverse().map(([px, py]) => [px, py + 2.2])], "foundation", "#292329"),
  ];

  // Sweeping curved-eave hip-gable timber shrine hall with glowing interior sanctuary
  const hx = x + 6;
  const eaveCurve = smooth([[hx - 10, y - 24], [hx + 4, y - 26.5], [hx + 24, y - 27.5], [hx + 44, y - 26.5], [hx + 58, y - 24]], 8);
  const ridgeCurve = smooth([[hx + 5, y - 43], [hx + 24, y - 41.2], [hx + 43, y - 43]], 8);
  const hall = [
    shape(box(hx - 2, y - 4, 52, 5), "foundation", "#444042"),
    shape(box(hx + 2, y - 26, 44, 22), "masonry", "#c7b796"),
    shape(box(hx + 30, y - 26, 16, 22), "masonry", "#a19276"),
    shape(box(hx + 2, y - 26, 44, 4), "foundation", "#3a2e26"),
    shape(box(hx + 2, y - 26, 3, 22), "roof", "#4c3627"),
    shape(box(hx + 43, y - 26, 3, 22), "roof", "#3a281d"),
    // Warm golden lit shrine interior & hanging vermilion lantern
    shape(box(hx + 15, y - 22, 18, 18), "interior", "#f4d274"),
    shape(box(hx + 18, y - 20, 12, 14), "interior", "#fae7a8"),
    shape(box(hx + 22, y - 21, 4, 6), "metal", "#c9532b"),
    line([[hx + 24, y - 22], [hx + 24, y - 21]], 0.7),
    // Sweeping upturned tiled shrine roof (lit west / shaded east + ridge finials)
    shape([...eaveCurve, ...ridgeCurve.slice().reverse()], "roof", PAL.jpRoof),
    shape([ridgeCurve[1], ridgeCurve[2], eaveCurve.at(-1), eaveCurve[Math.floor(eaveCurve.length / 2)]], "roof", "#23212a"),
    shape(ribbon(ridgeCurve, 2.8, 2.8), "metal", "#8c7450"),
    line([[hx - 2, y - 25], [hx + 50, y - 25]], 0.7),
  ];

  // Sculpted golden lion-headed Manjushri standing proudly in the open forecourt between torii & shrine
  const manjushri = [
    F.person(x - 6, y, { scale: 1.55, dress: "robe", tint: "#d49f3d", hold: "sword", pose: "spread", hat: "none" }),
    shape(rough(ring(x - 6, y - 22, 4.9, 4.9, 10), { amp: 1.3, seed: 91, levels: 1 }), "interior", "#c7822a"),
    shape(ring(x - 6, y - 22, 3.0, 3.0, 8), "interior", "#f0c86a"),
  ];

  return group(torii, hall, manjushri);
}

// Mushroom cap (curved arc cap + stalk) for the Back Lawn Fairy Ring.
function mushroom(x, y, s = 1) {
  return group(
    shape([[x - 1.5 * s, y], [x - 1.2 * s, y - 4 * s], [x + 1.2 * s, y - 4 * s], [x + 1.5 * s, y]], "interior", "#e8dec6"),
    shape([[x - 5 * s, y - 3.6 * s], ...arc(x, y - 3.6 * s, 5 * s, 4.2 * s, 180, 360, 7)], "interior", "#c68557"),
  );
}

// Continuous helical staircase shaft from Butler's Pantry (y=640) up into Attic (y=298).
function helicalStairShaft(left, right, topY, botY) {
  const midX = (left + right) / 2;
  const w = right - left;
  const steps = [];
  const n = 22;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const sy = botY - 8 - t * (botY - topY - 16);
    const phase = Math.sin(i * 0.72);
    const x0 = phase >= 0 ? midX : left + 4;
    const x1 = phase >= 0 ? right - 4 : midX;
    steps.push(
      shape(
        [[x0, sy], [(x0 + x1) / 2, sy - 2.6], [x1, sy], [x1, sy + 5.2], [x0, sy + 5.2]],
        "masonry",
        phase >= 0 ? "#c9b692" : "#9c8a6c",
      ),
    );
  }
  const rail = smooth(
    times(15, (i) => {
      const t = i / 14;
      const sy = botY - 10 - t * (botY - topY - 20);
      return [midX + Math.sin(t * Math.PI * 4.5) * (w * 0.36), sy];
    }),
    6,
  );
  return group(
    shape(box(left, topY, w, botY - topY), "cutaway", "#bda989"),
    // Subtle dark wall shadow inside the spiral well
    shape(box(left + 1, topY + 2, 7, botY - topY - 4), "interior", "#9e8a6b"),
    shape(box(right - 8, topY + 2, 7, botY - topY - 4), "interior", "#9e8a6b"),
    shape(box(midX - 2.6, topY + 2, 5.2, botY - topY - 4), "roof", "#4e3928"),
    steps,
    line(rail, 1.3, "shaft"),
  );
}

// ── Build Complete Illuminated-Folio Architectural Cutaway Scene ─────────────
function buildScene() {
  // 1. Full-Bleed Twilight Midwestern Sky & Atmospheric Horizon (inside neatline x=12..1388)
  const skyBand1 = smooth([[12, 134], [260, 120], [560, 138], [880, 122], [1160, 136], [1388, 126]], 44);
  const skyBand2 = smooth([[12, 224], [300, 206], [640, 228], [960, 210], [1388, 222]], 44);
  const skyBand3 = smooth([[12, 314], [280, 298], [620, 322], [970, 304], [1388, 316]], 44);
  const skyBand4 = smooth([[12, 396], [280, 382], [620, 404], [970, 388], [1388, 398]], 44);

  const skyBackdrop = [
    // Deep twilight zenith wash spanning upper sky (kind: "interior" stays clear of Cartouche-over-structure)
    shape(box(12, 12, 1376, 636), "interior", PAL.skyZenith),
    shape([[12, 134], ...skyBand1, [1388, 648], [12, 648]], "interior", PAL.skyUpper),
    shape([[12, 224], ...skyBand2, [1388, 648], [12, 648]], "interior", PAL.skyMid),
    shape([[12, 314], ...skyBand3, [1388, 648], [12, 648]], "interior", PAL.skyRose),
    shape([[12, 396], ...skyBand4, [1388, 648], [12, 648]], "interior", PAL.skyHaze),
    shape(
      [[12, 470], ...smooth([[12, 472], [320, 458], [680, 478], [1020, 462], [1388, 474]], 44), [1388, 648], [12, 648]],
      "interior",
      PAL.skyGlow,
    ),
    // Subtle twilight starfield across upper slate-indigo zenith (well clear of cartouche & title)
    ...[
      [386, 48, 2.5], [448, 36, 2.1], [504, 58, 2.8], [568, 34, 2.2], [688, 40, 2.6],
      [738, 32, 2.0], [826, 44, 2.7], [892, 36, 2.4], [942, 54, 2.2], [358, 92, 2.0],
      [856, 86, 2.1], [926, 108, 1.9],
    ].map(([sx, sy, sr]) => starGlint(sx, sy, sr)),
    // Crescent moon hugging its own exact-radius shadowed lunar disc (beowulf style!)
    shape(ring(764, 70, 17, 17, 22), "interior", "#3a4960"),
    K.moon(764, 70, 17, 0.34, PAL.moonPale),
    // Soft painted billowing twilight cloud scrolls (well clear of title & chimney)
    folioCloud(456, 76, 118, 12, "#aeb7bf", "#516176", 3),
    folioCloud(824, 116, 118, 12, "#c2bfb9", "#5c6a7c", 7),
    folioCloud(36, 214, 156, 13, "#b6b7b4", "#66707d", 11),
    folioCloud(192, 268, 114, 11, "#cabca8", "#888386", 13),
    // High dusk silhouettes of birds
    F.flock(510, 110, { n: 5, w: 80, h: 18, seed: 11 }),
    F.bird(896, 90, { scale: 0.95, flip: true }),
    F.bird(364, 156, { scale: 0.85 }),
  ];

  // 2. Full-Bleed Subterranean Earth Matrix (y = 638..948 across ENTIRE width so horizon: 958 is seamless!)
  const earthRim = smooth(
    [[12, 642], [180, 644], [320, 640], [640, 640], [954, 640], [1160, 636], [1388, 638]],
    40,
  );
  const strata1 = smooth([[12, 696], [240, 690], [520, 704], [840, 692], [1140, 702], [1388, 694]], 40);
  const strata2 = smooth([[12, 774], [260, 782], [580, 768], [910, 780], [1180, 770], [1388, 778]], 40);
  const strata3 = smooth([[12, 858], [280, 850], [620, 864], [940, 852], [1220, 862], [1388, 854]], 40);

  const deepEarthMatrix = [
    shape([...earthRim, [1388, 948], [12, 948]], "foundation", PAL.earthTop, "diagonal"),
    shape([...strata1, [1388, 948], [12, 948]], "foundation", PAL.earthMid, "diagonal"),
    shape([...strata2, [1388, 948], [12, 948]], "foundation", PAL.earthDeep, "cross"),
    shape([...strata3, [1388, 948], [12, 948]], "foundation", PAL.earthAbyss),
    // Angled geological bedrock cleavage planes & fracture lines (beowulf / xibalba chiaroscuro)
    shape([[298, 770], [452, 770], [428, 916], [298, 916]], "foundation", "#2b221d", "diagonal"),
    shape([[856, 770], [974, 770], [974, 948], [862, 948]], "foundation", "#29201b", "cross"),
    stroke([[314, 816], [362, 834], [412, 826]], "scaffold", "#504237"),
    stroke([[886, 824], [928, 842], [964, 834]], "scaffold", "#4c3e34"),
    stroke([[480, 928], [610, 934], [748, 926]], "scaffold", "#3c3128"),
  ];

  // 3. Far-Left Grounds: Distant Riverman Inn Ridge, Mrs. Naber's House, Back Lawn Fairy Ring,
  //    Three-Bay Garage, Sculpted Wooded Slope & Deep Wave-Hatched River.
  const farMistRidge = smooth([[12, 356], [88, 336], [174, 344], [254, 332], [312, 350]], 20);
  const farHill = smooth([[12, 392], [82, 370], [164, 378], [244, 368], [308, 386]], 18);
  const midLawn = smooth([[12, 474], [88, 464], [176, 442], [250, 434], [306, 456]], 18);
  const lowerYard = smooth([[12, 542], [110, 536], [220, 546], [304, 540]], 20);
  const slopeTop = smooth([[26, 848], [88, 804], [152, 744], [218, 690], [282, 644], [304, 642]], 16);

  const farGrounds = [
    // Distant misty valley bluff (Riverman Inn direction)
    shape([...farMistRidge, [312, 430], [12, 430]], "interior", PAL.ridgeFar),
    // Subtle Riverman Inn distant silhouette tucked into far-left twilight trees
    B.house(34, 346, { w: 28, floors: 2, floor: 11, scale: 0.72, tint: "#b9b09c", roofTint: "#4a484f", lit: true }),
    // Mrs. Naber's wooded hillside ridge
    K.ground(farHill, 490, { tint: PAL.hillMid, hatch: null, kind: "interior" }),
    B.house(104, 376, { w: 38, floors: 2, floor: 16, scale: 0.9, tint: "#dfd3ba", roofTint: "#5a4d45", lit: true }),
    // Sculpted trees along upper ridge (zero lollipop shapes!)
    gnarledTree(50, 382, { h: 42, spread: 22, leaf: "#5c7049", seed: 2 }),
    woodlandPine(160, 376, { h: 46, w: 18, tint: "#435940", seed: 5 }),
    gnarledTree(248, 374, { h: 46, spread: 24, leaf: "#556a46", seed: 8 }),
    // Organic rolling mid-lawn & dusk-shaded lower terrace
    K.ground(midLawn, 644, { tint: PAL.lawnLit, hatch: null, kind: "interior" }),
    shape([...lowerYard, [304, 644], [12, 644]], "interior", PAL.lawnMid),
    // Gravel driveway ribbon curving from Riverpath Road mailbox cleanly to the garage entrance (zero roof bleed!)
    shape(
      ribbon(smooth([[14, 494], [72, 488], [108, 506], [122, 528]], 10), 14, 22),
      "interior",
      "#d5c6a5",
    ),
    stroke(smooth([[18, 494], [72, 488], [106, 506], [120, 526]], 12), "scaffold", "#ab9b7b"),
    // Roadside rusty mailbox on wooden post
    shape([[84, 482], [84, 466], [88, 466], [88, 482]], "roof", "#5c432c"),
    shape(K.opening(80, 456, 13, 10, "round"), "metal", "#726e68"),
    shape([[92, 460], [92, 452], [97, 452], [97, 455], [94, 455], [94, 460]], "interior", "#b53f30"),
    // Back Lawn Fairy Ring: darkened turf ring with 9 curved mushrooms + sculpted twilight grove
    shape(ring(222, 444, 46, 14, 18), "interior", "#7b8c58"),
    shape(ring(222, 444, 31, 9, 16), "interior", "#9aa672"),
    times(8, (i) => {
      const a = (i / 8) * Math.PI * 2;
      return mushroom(222 + Math.cos(a) * 35, 444 + Math.sin(a) * 10, 0.85);
    }),
    gnarledTree(276, 450, { h: 36, spread: 18, leaf: "#4e6240", seed: 13 }),
    woodlandBush(176, 434, { w: 24, h: 12, tint: "#5a6e47", seed: 19 }),
  ];

  // Three-Bay Garage cutaway (x=42..246, floor y=640) with opaque slate hip roof & antique limousine AQ1313
  const garage = [
    shape([[34, 560], [80, 528], [208, 528], [254, 560]], "masonry", PAL.slateMid),
    K.roof(38, 560, 212, 32, { style: "hip", tint: PAL.slateMid, over: 4 }),
    shape([[144, 528], [212, 528], [254, 560], [144, 560]], "roof", PAL.slateDk),
    K.wall(42, 560, 204, 80, { stuff: "plain", tint: PAL.houseWhite }),
    // Bay 1: garden tools (x=48..102)
    shape(box(48, 568, 54, 72), "cutaway", "#cbb995"),
    shape(box(48, 568, 54, 14), "interior", "#ae9d7c"),
    F.wheel(64, 632, 7.5, 6),
    line([[64, 632], [82, 608]], 1.2),
    line([[84, 638], [86, 584], [96, 588]], 1.1),
    F.barrel(92, 638, { scale: 1.5 }),
    // Bay 2: antique furniture & framed pictures (x=106..158)
    shape(box(106, 568, 52, 72), "cutaway", "#c2b08b"),
    shape(box(106, 568, 52, 14), "interior", "#a69573"),
    F.chest(124, 638, { scale: 1.6, w: 16, tint: "#6b4a2b" }),
    F.chair(144, 638, { scale: 1.6, tint: "#523821" }),
    shape(K.opening(114, 578, 16, 22, "flat"), "interior", "#b39364"),
    shape(K.opening(134, 582, 16, 18, "flat"), "interior", "#977c54"),
    // Bay 3: Six-Wheeled Antique Limousine AQ1313 + Strapped Trunk (x=162..242)
    shape(box(162, 568, 80, 72), "cutaway", "#c7b699"),
    shape(box(162, 568, 80, 14), "interior", "#a6957a"),
    antiqueLimousine(206, 639),
    line([[42, 640], [248, 640]], 1.8),
  ];

  // Conjoined Edison Box on left wall of house + open sloping exterior cellar bulkhead doors
  const yardFixtures = [
    line([[294, 480], [294, 572]], 1.6),
    shape(K.opening(280, 536, 16, 24, "flat"), "metal", "#5d6870"),
    shape(ring(288, 546, 4.2, 4.2, 10), "glass", "#cbd7d4"),
    line([[286, 560], [288, 567], [291, 562]], 1.1),
    shape([[264, 640], [284, 622], [302, 622], [302, 642]], "roof", "#543e2c"),
    shape([[266, 638], [274, 608], [282, 610], [274, 638]], "roof", "#72573f"),
  ];

  // Sculpted Wooded Slope & Deep Wave-Hatched River (bottom-left x=12..304, y=640..948)
  const riverSlope = [
    // Lush dark-emerald wooded riverbank slope descending from the garage terrace
    K.ground(slopeTop, 858, { tint: PAL.lawnShd, hatch: null, kind: "interior" }),
    shape(
      [...smooth([[82, 816], [156, 758], [232, 700], [304, 668]], 16), [304, 858], [82, 858]],
      "interior",
      "#4f5e41",
    ),
    K.hachures(slopeTop, { length: 16, gap: 11, weight: 0.45, seed: 12 }),
    // Sculpted gnarled woodland trees & conifers down the 50-foot slope (ZERO lollipops!)
    gnarledTree(248, 686, { h: 52, spread: 26, leaf: "#465a3c", seed: 21 }),
    woodlandPine(208, 718, { h: 54, w: 20, tint: "#374d38", seed: 24 }),
    gnarledTree(164, 756, { h: 54, spread: 28, leaf: "#3f5337", seed: 27 }),
    woodlandPine(108, 796, { h: 52, w: 20, tint: "#324734", seed: 31 }),
    gnarledTree(64, 830, { h: 46, spread: 24, leaf: "#465a3c", seed: 35 }),
    woodlandBush(272, 744, { w: 26, h: 14, tint: "#3c4f35", seed: 41 }),
    // Whispering eyes glinting deep in the dark riverbank wood
    ...[
      [182, 742], [188, 742], [118, 784], [124, 784],
    ].map(([ex, ey]) => shape(ring(ex, ey, 1.4, 1.1, 6), "glass", "#f5cf64")),
    // Deep wave-hatched River at bottom-left
    shape([[12, 848], [302, 848], [302, 948], [12, 948]], "water", PAL.riverDeep, "wave"),
    K.water(12, 848, 290, 44, { tint: PAL.riverMid, swell: 1.8, waves: 5, seed: 14 }),
    stroke(smooth([[28, 862], [88, 858], [156, 864], [224, 859], [282, 863]], 16), "scaffold", PAL.riverLit),
    F.rock(44, 856, { w: 24, h: 14, tint: "#6e685c", seed: 3 }),
    F.rock(268, 862, { w: 28, h: 16, tint: "#625c52", seed: 7 }),
    F.fish(186, 898, { scale: 1.55, tint: "#435860" }),
  ];

  // 4. Center Cutaway House — 1300 Riverpath Road (white painted clapboard, shaded slate gable roof)
  const houseShell = [
    // Brick chimney stack cropped cleanly at the pitched slate roof slope (no brick bleeding through roof!)
    shape([[418, 114], [446, 114], [446, 232], [418, 248]], "masonry", PAL.brickWarm, "brick"),
    shape([[434, 114], [446, 114], [446, 232], [434, 239]], "masonry", PAL.brickDk, "brick"),
    shape(box(414, 108, 36, 7), "masonry", PAL.brickDk),
    // Steep pitched slate gable roof spanning cleanly down to attic eaves (MUST cover [666, 249] as "roof")
    K.roof(HOUSE_L - 8, ATTIC_FLOOR + 2, HOUSE_R - HOUSE_L + 16, ATTIC_FLOOR + 2 - ROOF_PEAK, {
      style: "gable",
      tint: PAL.slateLit,
      over: 10,
      courses: true,
    }),
    // Right-slope subtle shadow plane for woodblock architectural volume
    shape([[HOUSE_MID, ROOF_PEAK], [HOUSE_R + 18, ATTIC_FLOOR + 2], [HOUSE_MID, ATTIC_FLOOR + 2]], "roof", PAL.slateDk),
    // Left facade decorative gable dormer
    K.roof(348, 266, 44, 24, { style: "gable", tint: PAL.slateMid, over: 3, courses: false }),
    K.window(360, 264, 20, 24, { style: "round", tint: "#c7d6d4" }),
    // Right roof crank-operated dormer framing Goldwurm's Spire sightline
    K.roof(822, 252, 62, 26, { style: "gable", tint: PAL.slateDk, over: 3, courses: false }),
    shape(box(828, 252, 50, 56), "masonry", PAL.houseWhite),
    // Outer white-painted clapboard body (2nd & Ground Floors)
    K.wall(HOUSE_L, ATTIC_FLOOR, HOUSE_R - HOUSE_L, F1_FLOOR - ATTIC_FLOOR, { stuff: "plain", tint: PAL.houseWhite }),
    // Dark dressed-stone cellar foundation shell framing the glowing vaults
    shape(box(HOUSE_L, F1_FLOOR, HOUSE_R - HOUSE_L, CELLAR_MID - F1_FLOOR + 12), "foundation", "#4c5150", "brick"),
    shape(box(HOUSE_L, CELLAR_MID + 2, HOUSE_R - HOUSE_L, 10), "foundation", "#383c3b"),
  ];

  // 4A. Attic Interior (y=154..325, warm timber-vaulted gable cavity inside the pitched slate roof)
  const atticCavity = [
    shape([[334, ATTIC_FLOOR], [HOUSE_MID, ROOF_PEAK + 24], [914, ATTIC_FLOOR]], "cutaway", "#d6c29a"),
    // Shadowed upper roof-peak timber recess
    shape([[456, 256], [HOUSE_MID, ROOF_PEAK + 24], [792, 256]], "interior", "#bba57d"),
    // Exposed dark timber rafters & queen-post struts
    line([[424, 274], [824, 274]], 1.6),
    line([[484, 236], [764, 236]], 1.4),
    line([[550, 196], [698, 196]], 1.1),
    line([[536, 274], [536, 325]], 1.1),
    line([[704, 274], [704, 325]], 1.1),
    // Heavy antique black four-poster bed + lumpy cash mattress
    F.bed(428, ATTIC_FLOOR, { scale: 1.55, w: 32, tint: "#27211f", blanket: "#8c5c3d", canopy: true }),
    // Winkle's empty steel-wire cage (arched dome + open wire door)
    shape(K.opening(496, ATTIC_FLOOR - 22, 22, 22, "round"), "glass", "#d7ded6"),
    line(comb([498, ATTIC_FLOOR - 20], [516, ATTIC_FLOOR - 20], 5, [0, 20]), 0.65),
    line([[518, ATTIC_FLOOR - 14], [526, ATTIC_FLOOR - 10]], 0.9),
    // Narrow closet trapdoor hatch & oak-rod ladder drop to Side-Door Stairs
    shape(box(464, ATTIC_FLOOR - 3, 22, 6), "roof", "#523a26"),
    K.ladder([475, ATTIC_FLOOR + 2], [475, F2_FLOOR - 6]),
    // Massive black antique dresser
    F.shelf(556, ATTIC_FLOOR, { scale: 1.35, w: 24, h: 30, rows: 3, of: "books", tint: "#2b2420", seed: 3 }),
    // Antique escritoire + 3 gleaming Greek gold coins
    F.table(718, ATTIC_FLOOR, { scale: 1.55, w: 28, tint: "#3b2c20", laid: "papers" }),
    shape(ring(710, ATTIC_FLOOR - 17, 2.3, 2.3, 8), "metal", "#ecc046"),
    shape(ring(717, ATTIC_FLOOR - 17, 2.6, 2.6, 8), "metal", "#ecc046"),
    shape(ring(724, ATTIC_FLOOR - 17, 2.0, 2.0, 8), "metal", "#ecc046"),
    // Bax & Emlyn beside the crank-operated dormer
    F.person(774, ATTIC_FLOOR, { scale: 1.65, pose: "point", tint: "#556470", hat: "hair" }),
    F.person(812, ATTIC_FLOOR, { scale: 1.55, pose: "stand", tint: "#dcd6c4", hose: "#3e352d", hat: "hair", flip: true }),
    // Crank-operated dormer window glowing with misty green treetop light
    shape(K.opening(834, 256, 38, 46, "pointed"), "glass", "#7ea996"),
    K.window(834, 256, 38, 46, { style: "pointed", tint: "#8fb9a2", bars: true }),
    line([[872, 260], [890, 252], [890, 298], [872, 302]], 1.2),
  ];

  // 4B. Second Floor Interior (y=325..468, 6 architectural chambers with clean timber wainscoting)
  const F2_BAYS = [
    { name: "Closed-Window Room", l: 308, r: 430, hue: "#dad5c0" },
    { name: "Side-Door Stairs", l: 430, r: 514, hue: "#d1c2a6" },
    { name: "Nick’s Upstairs Room", l: 514, r: 622, hue: "#dfd0ad" },
    { name: "Hidden Helical Stair", l: 622, r: 686, hue: "#bda989" },
    { name: "Ieuan’s Bedroom", l: 686, r: 842, hue: "#cfb8a8" },
    { name: "Expanding Wing", l: 842, r: 940, hue: "#c8d5cc" },
  ];
  const f2Rooms = [
    ...F2_BAYS.map((b) => [
      shape(box(b.l, ATTIC_FLOOR + 5, b.r - b.l, F2_FLOOR - ATTIC_FLOOR - 5), "cutaway", b.hue),
      shape(box(b.l + 2, F2_FLOOR - 14, b.r - b.l - 4, 14), "interior", shade(b.hue, 0.9)),
    ]),
    // Partition walls with dark shadowed interior doorways
    ...[430, 514, 622, 686, 842].map((px) => [
      shape(box(px - 3, ATTIC_FLOOR + 5, 6, F2_FLOOR - ATTIC_FLOOR - 69), "masonry", "#a6977d"),
      shape(box(px - 3, F2_FLOOR - 64, 6, 64), "interior", "#524333"),
    ]),
    // Closed-Window Room: tall latched twilight sash + Emlyn in crisp white shirt
    K.window(312, 366, 22, 54, { style: "flat", tint: "#90aebc", bars: true }),
    F.curtains(324, 362, { w: 34, h: 64, tint: "#546554", swags: 2 }),
    F.person(366, F2_FLOOR, { scale: 1.65, pose: "reach", tint: "#ece7da", hose: "#3b3228", hat: "hair", flip: true }),
    F.chair(404, F2_FLOOR, { scale: 1.65, tint: "#704e30" }),
    // Side-Door Stairs: wooden stair flight + closet oak-rod ladder rising to attic trapdoor
    K.stairs(436, F2_FLOOR, 66, 72, 8, { tint: "#b08f62", flip: false }),
    K.ladder([474, ATTIC_FLOOR + 4], [474, F2_FLOOR - 10]),
    // Nick's Upstairs Room: hearth, Old Nick with crutch-staff & little terrier Toby
    F.hearth(596, F2_FLOOR, { scale: 1.7, w: 18, h: 28, tint: "#9e856d", lit: false }),
    F.person(554, F2_FLOOR, { scale: 1.65, pose: "hold", hold: "staff", tint: "#5d5348", hat: "hair" }),
    F.dog(532, F2_FLOOR, { scale: 1.55, tint: "#765c44", gait: "stand" }),
    F.sack(608, F2_FLOOR, { scale: 1.6 }),
    // Ieuan's Bedroom: four-poster ringed by crowded chests/tables, chained Quorn at iron staple
    F.bed(774, F2_FLOOR, { scale: 1.55, w: 30, tint: "#36271f", blanket: "#7c3b34", canopy: true }),
    F.chest(728, F2_FLOOR, { scale: 1.5, w: 16, tint: "#604328" }),
    F.table(818, F2_FLOOR, { scale: 1.5, w: 20, tint: "#553b23" }),
    shape(ring(691, F2_FLOOR - 34, 2.6, 2.6, 8), "metal", "#36393d"),
    line(smooth([[691, F2_FLOOR - 34], [700, F2_FLOOR - 22], [708, F2_FLOOR - 20]], 5), 1.1),
    F.person(712, F2_FLOOR, { scale: 1.35, pose: "crouch", tint: "#85654e", hat: "none", flip: true }),
    // Expanding Wing (Kate Finn's impossible rooms: laboratory jars & conservatory lancet glass)
    F.shelf(872, F2_FLOOR, { scale: 1.55, w: 22, h: 28, rows: 3, of: "jars", tint: "#63462b", seed: 7 }),
    K.window(904, 360, 28, 62, { style: "pointed", tint: "#99c0ab", bars: true }),
    F.table(912, F2_FLOOR, { scale: 1.5, w: 22, tint: "#684d33", laid: "papers" }),
  ];

  // 4C. Ground Floor Interior (y=468..640, 6 warm chambers with crisp firelight warmth & emerald window)
  const F1_BAYS = [
    { name: "Front Porch & Reception", l: 308, r: 392, hue: "#e0d0ad" },
    { name: "Living Room", l: 392, r: 526, hue: "#efdba8" },
    { name: "Dining Room", l: 526, r: 618, hue: "#decba3" },
    { name: "Butler’s Pantry", l: 618, r: 690, hue: "#cebc97" },
    { name: "Kitchen", l: 690, r: 786, hue: "#e2d4af" },
    { name: "Master Bedroom", l: 786, r: 940, hue: "#eac595" },
  ];
  const f1Rooms = [
    ...F1_BAYS.map((b) => [
      shape(box(b.l, F2_FLOOR + 6, b.r - b.l, F1_FLOOR - F2_FLOOR - 6), "cutaway", b.hue),
      shape(box(b.l + 2, F1_FLOOR - 16, b.r - b.l - 4, 16), "interior", shade(b.hue, 0.9)),
    ]),
    // Interior partition walls with shadowed doorways
    ...[392, 526, 618, 690, 786].map((px) => [
      shape(box(px - 3, F2_FLOOR + 6, 6, F1_FLOOR - F2_FLOOR - 76), "masonry", "#a6977d"),
      shape(box(px - 3, F1_FLOOR - 70, 6, 70), "interior", "#524333"),
    ]),
    // Front Porch & Reception: porch steps, front door, front stairs rising to 2nd floor
    K.stairs(282, F1_FLOOR, 24, 14, 3, { tint: "#beb198", flip: false }),
    K.door(314, F1_FLOOR - 52, 20, 52, { style: "round", tint: "#523722" }),
    K.stairs(346, F1_FLOOR, 42, 84, 9, { tint: "#ba9c70", flip: false }),
    F.chandelier(352, F2_FLOOR + 8, { scale: 1.25 }),
    // Living Room: lit grand hearth, salvaged curbside recliner, Oriental rug, coat closet w/ triannulus
    F.hearth(436, F1_FLOOR, { scale: 2.1, w: 22, h: 32, tint: "#9e7d62", lit: true }),
    F.chair(472, F1_FLOOR, { scale: 1.85, tint: "#7a3f30", back: 16 }),
    F.person(478, F1_FLOOR, { scale: 1.65, pose: "sit", tint: "#51616e", hat: "hair", flip: true }),
    shape(box(410, F1_FLOOR - 4, 78, 4), "interior", "#8f372e"),
    shape(box(500, F1_FLOOR - 76, 22, 76), "interior", "#aa9370"),
    line([[500, F1_FLOOR - 56], [522, F1_FLOOR - 56]], 1.4),
    shape(ring(511, F1_FLOOR - 60, 4.2, 2.4, 10), "metal", "#e3b23e"),
    K.window(402, 502, 22, 46, { style: "flat", tint: "#a2bdbd", bars: true }),
    // Dining Room: dining table, chairs, chandelier, two dead wall switches
    F.table(570, F1_FLOOR, { scale: 1.75, w: 30, tint: "#644226", cloth: "#d9ccb0", laid: "meal" }),
    F.chair(540, F1_FLOOR, { scale: 1.7, tint: "#5a3a21" }),
    F.chair(600, F1_FLOOR, { scale: 1.7, tint: "#5a3a21", flip: true }),
    F.chandelier(570, F2_FLOOR + 8, { scale: 1.3 }),
    shape(ring(534, 560, 2.2, 3.2, 8), "metal", "#8e887d"),
    shape(ring(542, 560, 2.2, 3.2, 8), "metal", "#8e887d"),
    // Butler's Pantry: bottle shelves & open doorway into cellar/helical stair
    F.shelf(636, F1_FLOOR, { scale: 1.65, w: 18, h: 30, rows: 3, of: "bottles", tint: "#68482c", seed: 11 }),
    K.door(662, F1_FLOOR - 48, 20, 48, { style: "round", tint: "#442e1c", open: true }),
    // Kitchen: high longlight cabinet, coffee mill & stainless coffeemaker, Nick brewing coffee
    F.shelf(718, F2_FLOOR + 52, { scale: 1.5, w: 22, h: 20, rows: 2, of: "jars", tint: "#725134", seed: 19 }),
    F.table(742, F1_FLOOR, { scale: 1.7, w: 28, tint: "#705034", laid: "papers" }),
    shape(K.opening(736, F1_FLOOR - 24, 9, 10, "round"), "metal", "#b6bfc2"),
    shape(K.opening(749, F1_FLOOR - 22, 6, 8, "flat"), "metal", "#5a4534"),
    F.person(766, F1_FLOOR, { scale: 1.65, pose: "stand", tint: "#5a5045", hat: "hair", flip: true }),
    // Master Bedroom: black four-poster, bathroom exit window, concealed hearth, lush emerald Faerie Window & Dragon Screen
    F.bed(834, F1_FLOOR, { scale: 1.75, w: 32, tint: "#241d1b", blanket: "#8a322d", canopy: true }),
    F.hearth(878, F1_FLOOR, { scale: 1.65, w: 16, h: 26, tint: "#9e856d", lit: true }),
    K.window(804, 492, 22, 34, { style: "flat", tint: "#b7cbc9", bars: true }),
    K.window(916, 490, 24, 62, { style: "pointed", tint: "#5f9872", bars: true }),
    F.curtains(924, 486, { w: 32, h: 68, tint: "#683e31", swags: 2 }),
    dragonScreen(918, F1_FLOOR, 64),
    F.person(890, F1_FLOOR, { scale: 1.65, dress: "gown", tint: "#b33f32", hair: "#211c1b", hat: "long", pose: "reach", flip: false }),
  ];

  // Continuous Hidden Helical Stair drawn cleanly over the shaft bay (x=624..684, y=296..638)
  const helicalShaft = helicalStairShaft(624, 684, 296, F1_FLOOR);

  // Heavy structural floor joists across all three stories
  const floorSlabs = [
    shape(box(HOUSE_L, ATTIC_FLOOR, HOUSE_R - HOUSE_L, 6), "roof", PAL.timberDk),
    shape(box(HOUSE_L, F2_FLOOR, HOUSE_R - HOUSE_L, 6), "roof", PAL.timberDk),
    shape(box(HOUSE_L, F1_FLOOR, HOUSE_R - HOUSE_L, 8), "roof", "#3e2d20"),
  ];

  // 4D. Glowing Subterranean Cellar Vaults & Chiaroscuro Cavern (y=648..914, zero bullseye circles!)
  const cellar = [
    // Stone arch collar + warm glowing Laundry Room vault (x=312..446, y=656..766)
    shape(K.opening(306, 650, 146, 118, "vault"), "foundation", "#383c3b"),
    shape(K.opening(312, 656, 134, 110, "vault"), "cutaway", "#ded0aa"),
    K.stairs(314, 766, 56, 84, 9, { tint: "#937a5b", flip: true }),
    shape(K.opening(374, 718, 24, 48, "round"), "metal", "#3d4146"),
    line([[386, 718], [386, 668], [406, 668]], 2.2),
    shape(box(406, 736, 16, 30), "interior", "#f5f0e2"),
    shape(ring(414, 750, 5, 5, 10), "glass", "#9cb2b5"),
    shape(box(424, 736, 16, 30), "interior", "#ede7d8"),
    shape(ring(432, 750, 5, 5, 10), "glass", "#9cb2b5"),

    // Vast Subterranean Cavern carved deep into shadowed earth with warm floor illumination
    F.cave(646, CAVERN_FLOOR, { w: 432, h: 134, tint: "#6f5d47", rim: "#362b23", seed: 19 }),
    // Lit earthen cavern floor terrace glowing gently around Bax's lantern & Doris
    shape(
      smooth([[446, CAVERN_FLOOR], [468, 876], [568, 868], [676, 868], [786, 876], [848, CAVERN_FLOOR]], 20),
      "interior",
      "#b59c76",
    ),
    F.table(502, CAVERN_FLOOR, { scale: 1.5, w: 26, tint: "#543e28" }),
    F.shelf(556, CAVERN_FLOOR, { scale: 1.45, w: 24, h: 28, rows: 3, of: "bottles", tint: "#523c26", seed: 23 }),
    F.crate(614, CAVERN_FLOOR, { scale: 1.8, w: 12, h: 10 }),
    F.barrel(638, CAVERN_FLOOR, { scale: 1.7 }),
    // Cobweb filaments, saucer-sized hairy spiders, giant rat, Bax with lantern & Doris
    line([[456, 804], [486, 824], [462, 838], [502, 816]], 0.45),
    line([[712, 796], [744, 820], [724, 838]], 0.45),
    giantSpider(476, 820, 1.1),
    giantSpider(730, 814, 1.0),
    cellarRat(680, CAVERN_FLOOR - 2, 1.3),
    F.person(584, CAVERN_FLOOR, { scale: 1.6, pose: "hold", hold: "lantern", tint: "#4b5c68", hat: "hair" }),
    F.person(662, CAVERN_FLOOR, { scale: 1.55, pose: "reach", tint: "#7a5846", hat: "hair", flip: true }),
    // Steep uneven second wooden stairs climbing right from cavern to Locked Candlelit Room
    K.stairs(798, CAVERN_FLOOR - 6, 74, 146, 11, { tint: "#8c6d48", flip: false, solid: false }),

    // Stone arch collar + radiant candlelit Locked Candlelit Room (x=646..856, y=656..766)
    shape(K.opening(640, 650, 222, 118, "vault"), "foundation", "#383c3b"),
    shape(K.opening(646, 656, 210, 110, "vault"), "cutaway", "#f2da9a"),
    // Vaulted vertical stair passage cutting cleanly up into Butler's Pantry
    shape(box(650, 646, 30, 68), "cutaway", "#e5cb8d"),
    K.stairs(652, 716, 26, 68, 7, { tint: "#a4865d", flip: true }),
    K.door(666, 718, 18, 48, { style: "round", tint: "#442e1c", open: true }),
    K.door(834, 718, 18, 48, { style: "flat", tint: "#543720", open: true }),
    // Three tall glowing candles illuminating the rescue & Fox Sword ceremony
    F.candle(696, 766, { scale: 2.1, h: 13 }),
    F.candle(756, 766, { scale: 2.1, h: 15 }),
    F.candle(812, 766, { scale: 2.1, h: 13 }),
    // Scarlet silk pillow bearing the ancient straight Fox Sword (ken)
    shape(smooth([[712, 766], [714, 756], [734, 756], [736, 766]], 4, true), "interior", "#a82d27"),
    shape([[706, 755], [740, 751], [744, 753], [740, 755], [706, 757]], "metal", "#e2eaec"),
    // Winker kneeling in bestowal, rescued Orizia, and Quorn fleeing
    F.person(700, 766, { scale: 1.55, pose: "kneel", dress: "gown", tint: "#b33f32", hair: "#211c1b", hat: "long" }),
    F.person(774, 766, { scale: 1.55, pose: "stand", dress: "gown", tint: "#7a5b84", hat: "bun", flip: true }),
    F.person(818, 766, { scale: 1.35, pose: "run", tint: "#84644e", hat: "none" }),
  ];

  // ── 5. Far-Right Portal Realms (3 Illuminated Folio Vignettes + Crisp Portal Beams) ──
  const folioFrameBack = (top, h, bgTint) => [
    shape(box(PORTAL_L - 6, top - 6, PORTAL_W + 12, h + 12), "foundation", PAL.frameOuter),
    shape(box(PORTAL_L - 3, top - 3, PORTAL_W + 6, h + 6), "masonry", PAL.frameGold),
    shape(box(PORTAL_L, top, PORTAL_W, h), "interior", bgTint),
  ];
  const folioFrameRim = (top, h) => [
    line(box(PORTAL_L, top, PORTAL_W, h).concat([[PORTAL_L, top]]), 1.35),
    line(box(PORTAL_L - 5, top - 5, PORTAL_W + 10, h + 10).concat([[PORTAL_L - 5, top - 5]]), 0.9),
  ];

  // 5A. Upper Right: Endless Treetops & Goldwurm's Spire (y=44..314, Letters 7, 9, 38)
  const spireInterior = clampPart(
    [
      // Layered atmospheric twilight-to-mist sky gradient
      shape(
        [[PORTAL_L, 104], ...smooth([[PORTAL_L, 108], [1110, 96], [1250, 106], [PORTAL_R, 100]], 30), [PORTAL_R, 314], [PORTAL_L, 314]],
        "interior",
        PAL.spireSkyMid,
      ),
      shape(
        [[PORTAL_L, 158], ...smooth([[PORTAL_L, 160], [1120, 148], [1260, 160], [PORTAL_R, 152]], 30), [PORTAL_R, 314], [PORTAL_L, 314]],
        "interior",
        PAL.spireSkyLow,
      ),
      folioCloud(1002, 104, 112, 11, "#dbe0d6", "#7a8f98", 31),
      folioCloud(1254, 112, 100, 11, "#d8ded4", "#7b8e97", 33),
      F.flock(1078, 134, { n: 5, w: 78, h: 18, seed: 29 }),
      // 4 continuous mixed-canopy forested ridges receding into blue-sage mist!
      treetopRidge(
        PORTAL_L, PORTAL_R,
        [[PORTAL_L, 200], [1048, 184], [1116, 196], [1182, 176], [1254, 192], [1318, 178], [PORTAL_R, 190]],
        314, "#8aa09a", { toothH: 5.5, step: 9.5, seed: 41 },
      ),
      // Pale valley mist ribbon drifting smoothly between ridges 1 and 2
      shape(
        [...smooth([[PORTAL_L, 214], [1106, 204], [1246, 212], [PORTAL_R, 204]], 26), [PORTAL_R, 314], [PORTAL_L, 314]],
        "interior",
        PAL.spireMist,
      ),
      treetopRidge(
        PORTAL_L, PORTAL_R,
        [[PORTAL_L, 228], [1062, 212], [1136, 224], [1204, 200], [1278, 220], [1338, 210], [PORTAL_R, 222]],
        314, "#617c6e", { toothH: 7.5, step: 9.0, seed: 42 },
      ),
      // Dramatic stone-faceted needle tower rising from the central summit (finial clears title by 28u!)
      goldwurmSpire(1204, 248),
      // Valley mist veil hugging the summit base
      shape(
        [...smooth([[PORTAL_L, 248], [1114, 242], [1254, 250], [PORTAL_R, 244]], 26), [PORTAL_R, 314], [PORTAL_L, 314]],
        "interior",
        "#b7c4b8",
      ),
      treetopRidge(
        PORTAL_L, PORTAL_R,
        [[PORTAL_L, 260], [1054, 246], [1132, 258], [1204, 240], [1276, 256], [1338, 244], [PORTAL_R, 258]],
        314, "#47624c", { toothH: 9.0, step: 8.5, seed: 43 },
      ),
      treetopRidge(
        PORTAL_L, PORTAL_R,
        [[PORTAL_L, 286], [1066, 274], [1148, 286], [1226, 276], [1306, 284], [PORTAL_R, 274]],
        314, "#314837", { toothH: 10.5, step: 8.5, seed: 44 },
      ),
      // Deep shadowed foreground woodland canopy strictly clamped inside PORTAL_L..PORTAL_R
      woodlandPine(1006, 313, { h: 48, w: 22, tint: "#293f2f", seed: 51 }),
      gnarledTree(1046, 313, { h: 44, spread: 28, leaf: "#364f37", seed: 52 }),
      woodlandPine(1090, 313, { h: 44, w: 20, tint: "#263c2d", seed: 53 }),
      gnarledTree(1136, 313, { h: 38, spread: 24, leaf: "#3a5439", seed: 54 }),
      woodlandPine(1178, 313, { h: 34, w: 16, tint: "#2b4131", seed: 55 }),
      woodlandPine(1236, 313, { h: 38, w: 18, tint: "#293e2f", seed: 56 }),
      gnarledTree(1280, 313, { h: 44, spread: 26, leaf: "#354d37", seed: 57 }),
      woodlandPine(1322, 313, { h: 46, w: 21, tint: "#263c2d", seed: 58 }),
      woodlandPine(1352, 313, { h: 42, w: 19, tint: "#223628", seed: 59 }),
    ],
    PORTAL_L + 0.5,
    44.5,
    PORTAL_R - 0.5,
    313.5,
  );
  const spireVignette = [
    folioFrameBack(44, 270, PAL.spireSkyTop),
    spireInterior,
    folioFrameRim(44, 270),
    // Dashed sightline beam from Attic Dormer across gutter into Goldwurm's vista
    line([[886, 276], [984, 246]], 1.4, "cable"),
  ];

  // 5B. Middle Right: Primeval Faerie Forest (y=336..602, Letter 20 p. 147)
  const gladeFloor = smooth([[PORTAL_L, 548], [1068, 536], [1174, 542], [1282, 534], [PORTAL_R, 550]], 18);
  const springPoly = smooth(
    [[1144, 578], [1166, 567], [1206, 566], [1244, 571], [1258, 581], [1234, 589], [1186, 590], [1150, 586]],
    8,
    true,
  );

  const forestInterior = clampPart(
    [
      // Deep twilight emerald canopy mist opening into luminous pale-jade glade haze
      shape(
        [[PORTAL_L, 384], ...smooth([[PORTAL_L, 392], [1120, 378], [1260, 392], [PORTAL_R, 384]], 26), [PORTAL_R, 602], [PORTAL_L, 602]],
        "interior",
        "#334f40",
      ),
      shape(
        [[PORTAL_L, 424], ...smooth([[PORTAL_L, 430], [1140, 412], [1268, 428], [PORTAL_R, 420]], 26), [PORTAL_R, 602], [PORTAL_L, 602]],
        "interior",
        "#5b7a69",
      ),
      shape(
        [[PORTAL_L, 462], ...smooth([[PORTAL_L, 466], [1168, 444], [1268, 464], [PORTAL_R, 458]], 26), [PORTAL_R, 602], [PORTAL_L, 602]],
        "interior",
        "#7d9a84",
      ),
      // Distant silhouetted forested ridge behind the glade
      treetopRidge(
        PORTAL_L, PORTAL_R,
        [[PORTAL_L, 486], [1066, 468], [1156, 478], [1248, 462], [1328, 474], [PORTAL_R, 482]],
        602, "#385138", { toothH: 7, step: 9.0, seed: 60 },
      ),
      // Rugged mossy rocky crag & dark vaulted cavern mouth tucked into right-center hillside (Letter 20!)
      shape(
        rough([[1232, 522], [1242, 476], [1268, 460], [1296, 472], [1308, 522]], { amp: 4.5, seed: 62, levels: 1 }),
        "foundation",
        "#333e34",
        "diagonal",
      ),
      shape(
        rough([[1238, 520], [1246, 482], [1268, 468], [1274, 520]], { amp: 3.5, seed: 63, levels: 1 }),
        "masonry",
        "#475347",
      ),
      shape(K.opening(1248, 482, 38, 36, "vault"), "foundation", "#161f19"),
      shape(K.opening(1254, 488, 26, 30, "vault"), "interior", "#212e25"),
      // Towering overarching primeval ferns (taller than trees!) & gnarled ancient moss-draped trees
      giantFern(1042, 554, { h: 128, span: 74, dir: 1, tint: "#3b5e38" }),
      giantFern(1320, 558, { h: 124, span: 72, dir: -1, tint: "#345433" }),
      giantFern(1236, 542, { h: 68, span: 44, dir: -1, tint: "#43663e" }),
      gnarledTree(1018, 560, { h: 118, spread: 36, trunk: "#33251c", leaf: "#2b452f", seed: 61 }),
      gnarledTree(1066, 544, { h: 102, spread: 34, trunk: "#3b2b20", leaf: "#3c5a3a", seed: 64 }),
      gnarledTree(1338, 564, { h: 116, spread: 36, trunk: "#31231a", leaf: "#28402b", seed: 71 }),
      // Organic undulating mossy glade & dappled sunlit turf meadow
      shape([...gladeFloor, [PORTAL_R, 602], [PORTAL_L, 602]], "interior", PAL.faerieGlade),
      shape(
        smooth([[1066, 568], [1132, 552], [1226, 554], [1278, 574], [1244, 596], [1114, 594]], 16, true),
        "interior",
        PAL.faerieSun,
      ),
      // Reflective organic forest spring pool with shoreline stones & wave shimmer
      shape(springPoly, "water", PAL.springDeep),
      stroke(smooth([[1162, 574], [1190, 572], [1218, 575], [1240, 573]], 7), "scaffold", "#b5d6d2"),
      stroke(smooth([[1174, 581], [1202, 579], [1228, 582]], 7), "scaffold", "#d6ebe6"),
      F.rock(1148, 584, { w: 14, h: 7, tint: "#6b7365", seed: 65 }),
      F.rock(1254, 586, { w: 16, h: 8, tint: "#5d6659", seed: 66 }),
      // Foreground primeval ferns & shadowed thicket framing both lower corners
      giantFern(1000, 598, { h: 56, span: 40, dir: 1, tint: "#486b41" }),
      woodlandBush(1038, 598, { w: 28, h: 14, tint: "#3c5738", seed: 75 }),
      woodlandBush(1276, 598, { w: 28, h: 14, tint: "#344c31", seed: 77 }),
      // Sculpted sinuous white stag, eerie human-faced bear emerging from right thicket, astral Orizia & Winker Inari
      whiteStag(1214, 564, 1.12),
      primevalBear(1322, 588, 1.08),
      woodlandBush(1348, 598, { w: 24, h: 16, tint: "#263b26", seed: 79 }),
      F.person(1078, 582, { scale: 1.62, dress: "gown", tint: "#846791", hat: "bun", pose: "reach" }),
      F.person(1124, 582, { scale: 1.58, dress: "gown", tint: "#b33f32", hair: "#211c1b", hat: "long", pose: "stand", flip: true }),
    ],
    PORTAL_L + 0.5,
    336.5,
    PORTAL_R - 0.5,
    601.5,
  );
  const forestVignette = [
    folioFrameBack(336, 266, "#203429"),
    forestInterior,
    folioFrameRim(336, 266),
    // Dashed portal beam from Master Bedroom Primeval Forest Window
    line([[942, 518], [984, 516]], 1.4, "cable"),
  ];

  // 5C. Lower Right: Moonless Japan -> Musashi's Ridge -> Manjushri's Shrine & Crimson Sea (y=624..918, Letter 38)
  const jpVolcanoFar = smooth(
    [[PORTAL_L, 796], [1034, 766], [1096, 774], [1152, 744], [1214, 768], [1262, 818], [1274, 832]],
    16,
  );
  const jpRidge = smooth([[PORTAL_L, 848], [1062, 842], [1106, 794], [1158, 774], [1226, 796], [1268, 840]], 14);

  const japanInterior = clampPart(
    [
      // Smooth full-width moonless night indigo grading eastward into twilight plum, rose-mist & pale dawn haze
      shape(
        [[PORTAL_L, 678], ...smooth([[PORTAL_L, 694], [1110, 676], [1252, 654], [PORTAL_R, 646]], 28), [PORTAL_R, 838], [PORTAL_L, 838]],
        "interior",
        PAL.jpIndigo,
      ),
      shape(
        [[PORTAL_L, 744], ...smooth([[PORTAL_L, 756], [1124, 734], [1254, 704], [PORTAL_R, 694]], 26), [PORTAL_R, 838], [PORTAL_L, 838]],
        "interior",
        PAL.jpDusk,
      ),
      shape(
        [[PORTAL_L, 792], ...smooth([[PORTAL_L, 798], [1156, 778], [1276, 748], [PORTAL_R, 738]], 24), [PORTAL_R, 838], [PORTAL_L, 838]],
        "interior",
        PAL.jpRoseMist,
      ),
      // Pale misty white-rose dawn band hugging the eastern sea horizon
      shape(
        [[PORTAL_L, 818], ...smooth([[PORTAL_L, 824], [1180, 814], [1282, 788], [PORTAL_R, 780]], 22), [PORTAL_R, 838], [PORTAL_L, 838]],
        "interior",
        PAL.jpDawnMist,
      ),
      // Faint moonless western stars above the night fields
      ...[
        [1008, 656, 2.0], [1048, 672, 2.3], [1092, 652, 1.9], [1026, 702, 1.8], [1138, 666, 2.0], [1192, 654, 1.7],
      ].map(([sx, sy, sr]) => starGlint(sx, sy, sr, "#dbd6c9")),
      // Distant dark volcanic headland silhouettes on the west/center bay (opening onto the eastern sea!)
      shape([...jpVolcanoFar, [PORTAL_L, 838]], "interior", "#2e3142"),
      // Soft mist-veiled dull crimson sunrise disk rising cleanly over the eastern horizon
      shape(ring(1326, 816, 15, 15, 22), "interior", "#bf4638"),
      // Delicate pale dawn mist veil drifting softly across the lower edge of the crimson sun
      folioCloud(1258, 825, 106, 8.5, "#dcd5cb", "#a38383", 82),
      folioCloud(1002, 712, 96, 10, "#474d62", "#2b3246", 83),
      // Layered wave-hatched crimson-indigo sea water with delicate horizontal crimson glint strokes
      shape([[1214, 832], [PORTAL_R, 832], [PORTAL_R, 918], [1214, 918]], "water", PAL.jpSeaDeep, "wave"),
      K.water(1228, 832, 140, 56, { tint: PAL.jpSeaMid, swell: 1.3, waves: 5, seed: 44 }),
      ...[
        [[1300, 840], [1346, 840]],
        [[1294, 847], [1352, 847]],
        [[1302, 855], [1344, 855]],
        [[1308, 864], [1338, 864]],
        [[1314, 874], [1332, 874]],
        [[1318, 884], [1328, 884]],
      ].map((pts) => stroke(pts, "scaffold", "#cf5848")),
      // Sculpted rugged volcanic headland (Musashi's Ridge -> Manjushri's Terrace) curving organically to shore
      shape([...jpRidge, [1260, 882], [1246, 918], [PORTAL_L, 918]], "foundation", PAL.jpHillDk, "diagonal"),
      shape(
        smooth([[1076, 842], [1106, 794], [1158, 774], [1226, 796], [1248, 836], [1226, 868], [1154, 866], [1082, 856]], 14, true),
        "interior",
        PAL.jpHillMd,
      ),
      // Winding earthen pilgrimage path climbing from the lantern-lit paddy bank up Musashi's Ridge to the torii
      shape(
        ribbon(smooth([[1002, 848], [1068, 844], [1114, 804], [1162, 788], [1192, 796]], 10), 6.5, 4.0),
        "interior",
        "#7d7864",
      ),
      // Rocky headland cliff outcrop facing the crimson waves
      F.rock(1248, 858, { w: 24, h: 16, tint: "#3b3a3f", seed: 85 }),
      F.rock(1234, 892, { w: 28, h: 18, tint: "#333338", seed: 86 }),
      // Irregular terraced flooded moonless grain paddies cleanly inside the frame with earthen dikes
      shape([[PORTAL_L, 848], [1166, 852], [1152, 918], [PORTAL_L, 918]], "interior", "#3a4136"),
      shape(
        smooth([[992, 856], [1052, 855], [1112, 858], [1106, 876], [1046, 878], [992, 876]], 12, true),
        "water",
        PAL.jpPaddy,
      ),
      shape(
        smooth([[992, 884], [1068, 883], [1142, 886], [1134, 909], [1056, 911], [992, 908]], 12, true),
        "water",
        "#293b47",
      ),
      line([[990, 880], [1138, 882]], 1.4),
      line([[1054, 856], [1048, 878]], 1.1),
      line([[1078, 884], [1072, 910]], 1.1),
      // Wind-twisted Japanese black pines leaning across Musashi's Ridge
      twistedPine(1086, 818, { h: 46, lean: -14, tint: "#283e32", seed: 81 }),
      twistedPine(1152, 776, { h: 48, lean: 15, tint: "#2d4537", seed: 84 }),
      // Old woman with warm paper lantern, shadowed swordsmen & two-sworded Musashi on ridge
      F.person(1016, 848, { scale: 1.45, dress: "robe", tint: "#5a5652", hold: "lantern", pose: "hold" }),
      F.person(1056, 846, { scale: 1.2, dress: "robe", tint: "#2c313c", hold: "sword", pose: "stand", flip: true }),
      F.person(1124, 784, { scale: 1.55, dress: "robe", tint: "#3b414d", hold: "sword", pose: "stand", flip: true }),
      // Curved-eave vermilion torii, glowing timber Manjushri shrine & lion-headed Manjushri
      manjushriShrine(1222, 796),
    ],
    PORTAL_L + 0.5,
    624.5,
    PORTAL_R - 0.5,
    917.5,
  );
  const japanVignette = [
    folioFrameBack(624, 294, PAL.jpNight),
    japanInterior,
    folioFrameRim(624, 294),
    // Dashed portal beam from Master Bedroom Oriental Dragon Screen
    line([[942, 608], [984, 672]], 1.4, "cable"),
  ];

  return group(
    skyBackdrop,
    deepEarthMatrix,
    farGrounds,
    garage,
    yardFixtures,
    riverSlope,
    houseShell,
    atticCavity,
    f2Rooms,
    f1Rooms,
    helicalShaft,
    floorSlabs,
    cellar,
    spireVignette,
    forestVignette,
    japanVignette,
  );
}

// ── Stops, Titles, Progressive Details & Zoomable Regions ────────────────────
function buildPlaces() {
  const settlements = {
    // Far Left Grounds (6)
    "Roadside Mailbox & Driveway": { at: [108, 482], offset: [0, 22] },
    "Back Lawn Fairy Ring": { at: [222, 434], offset: [0, -24] },
    "Three-Bay Garage": { at: [152, 622], offset: [0, 34], major: true },
    "Conjoined Edison Box": { at: [286, 548], offset: [-16, -28] },
    "Wooded Slope": { at: [148, 762], offset: [10, 4] },
    "The River": { at: [142, 892], offset: [10, 4] },

    // Attic (1)
    "Attic": { at: [624, 286], offset: [0, -24], major: true },

    // Second Floor (5)
    "Closed-Window Room": { at: [368, 438], offset: [0, -64] },
    "Side-Door Stairs": { at: [474, 438], offset: [0, 20] },
    "Nick’s Upstairs Room": { at: [568, 438], offset: [0, -64] },
    "Hidden Helical Stair": { at: [654, 424], offset: [0, -18] },
    "Ieuan’s Bedroom": { at: [764, 438], offset: [0, -64], major: true },

    // Ground Floor (6)
    "Front Porch & Reception": { at: [352, 612], offset: [0, -88] },
    "Living Room": { at: [458, 610], offset: [0, -34], major: true },
    "Dining Room": { at: [570, 610], offset: [0, 22] },
    "Butler’s Pantry": { at: [654, 610], offset: [0, -38], major: true },
    "Kitchen": { at: [740, 610], offset: [0, 22] },
    "Master Bedroom": { at: [864, 610], offset: [0, -36], major: true },

    // Cellar (2)
    "Laundry Room": { at: [378, 738], offset: [0, -42] },
    "Locked Candlelit Room": { at: [754, 742], offset: [0, -34], major: true },
  };

  // 4 non-Euclidean / otherworldly / subterranean estimated spaces
  const estimates = {
    "Vast Subterranean Cavern": [620, 874],
    "Goldwurm’s Spire": [1204, 224],
    "Primeval Faerie Forest": [1176, 514],
    "Manjushri’s Shrine": [1214, 788],
  };

  // Resting architectural titles for strata & threshold vignettes
  const titles = {
    "1300 RIVERPATH ROAD": { at: [624, 104], size: 11.5, kind: "chamber" },
    "VAST SUBTERRANEAN CAVERN": { at: [618, 836], size: 10.5, kind: "chamber" },
    "ENDLESS TREETOPS & GOLDWURM’S SPIRE": { at: [1176, 64], size: 10.5, kind: "region" },
    "PRIMEVAL FAERIE FOREST": { at: [1176, 358], size: 10.5, kind: "forest" },
    "MOONLESS JAPAN & CRIMSON SEA": { at: [1176, 646], size: 10.5, kind: "region" },
  };

  // Progressive zoom-gated details (minZoom 1.8–2.4)
  const details = {
    "Triannulus on hat shelf": { at: [511, 580], minZoom: 1.8, kind: "landmark", offset: [-10, -14] },
    "Catfish opal ring": { at: [186, 898], minZoom: 1.9, kind: "landmark", offset: [10, 12] },
    "Forged instructions": { at: [446, 578], minZoom: 2.1, kind: "landmark", offset: [10, -10] },
    "Fox Sword pillow": { at: [724, 756], minZoom: 1.8, kind: "landmark", offset: [-10, -16] },
    "Locked trunk (AQ1313)": { at: [164, 616], minZoom: 1.8, kind: "landmark", offset: [-8, -18] },
    "Oriental dragon screen": { at: [918, 598], minZoom: 1.8, kind: "landmark", offset: [-12, -14] },
    "Goldwurm’s needle spire": { at: [1204, 146], minZoom: 1.8, kind: "landmark", offset: [12, 0] },
    "Attic escritoire coins": { at: [718, 306], minZoom: 2.0, kind: "landmark", offset: [10, -10] },
    "Winkle’s wire cage": { at: [507, 308], minZoom: 2.0, kind: "landmark", offset: [-10, -14] },
    "Chained dwarf staple": { at: [691, 434], minZoom: 2.0, kind: "landmark", offset: [10, -10] },
    "Front stairs": { at: [370, 566], minZoom: 2.0, kind: "landmark", offset: [10, -8] },
    "Musashi’s ridge": { at: [1124, 782], minZoom: 1.8, kind: "landmark", offset: [-10, -16] },
    "Crimson sea sunrise": { at: [1322, 822], minZoom: 2.0, kind: "landmark", offset: [-12, -14] },
    "Impossible laboratory": { at: [894, 430], minZoom: 2.1, kind: "landmark", offset: [0, -18] },
  };

  // 4 zoomable elevation strata regions
  const regions = {
    "Attic & Goldwurm’s Spire": [280, 36, 1100, 304],
    "Second Floor & Helical Stair": [270, 304, 710, 200],
    "Ground Floor & Bedroom Portals": [270, 446, 1110, 224],
    "Cellar Cavern & Three-Bay Garage": [24, 510, 948, 434],
  };

  return { settlements, estimates, titles, details, regions, within: {} };
}

// ── Cross-sheet link validator against canonical IDS ─────────────────────────
const VALID_EVENTS = new Set(IDS.events);
const VALID_ITEMS = new Set(IDS.letterItems);

function evLink(label, eventId) {
  if (!VALID_EVENTS.has(eventId)) throw new Error(`Unknown timeline event ID: ${eventId}`);
  return { label: curly(label), hash: `#${IDS.sheets.timeline}?event=${eventId}` };
}

function itemLink(label, itemId) {
  if (!VALID_ITEMS.has(itemId)) throw new Error(`Unknown letters item ID: ${itemId}`);
  return { label: curly(label), hash: `#${IDS.sheets.letters}?item=${itemId}` };
}

// ── Twelve Clean Single-Character Indoor & Threshold Routes ──────────────────
function buildRoutes(st) {
  const ref = (...cites) => st.refs(cites);

  const visit = (id, placeName, label, locator, note, cites, links = []) => ({
    id,
    place: placeName,
    label: curly(label),
    locator: curly(locator),
    note: curly(note),
    refs: ref(...cites),
    ...(links.length ? { links } : {}),
  });

  const makeRoute = ({ name, major, tint, time, note, cites, visits }) => ({
    name: curly(name),
    ...(major ? { major: true } : {}),
    tint,
    time: curly(time),
    note: curly(note),
    refs: ref(...cites),
    stops: visits.map((v) => v.place),
    visits,
  });

  return [
    // 1. [MAJOR] Baxter Dunn (25 stops, includes Living Room)
    makeRoute({
      name: "Baxter Dunn",
      major: true,
      tint: "#9d3b2d",
      time: "Letters 2 to 41 · Squatting to sorcerous mastery",
      note: "From squatting in five bare rooms to commanding an expanding house of forty chambers, Bax charts every stairwell, hidden shaft, cellar cavern, and outer threshold.",
      cites: [CITE.L02, CITE.L04, CITE.L05, CITE.L07, CITE.L09, CITE.L11, CITE.L14, CITE.L18, CITE.L20, CITE.L31, CITE.L35, CITE.L36, CITE.L38, CITE.L41],
      visits: [
        visit(
          "bax/squat",
          "Front Porch & Reception",
          "Squatting inside 1300 Riverpath",
          "Letters 2–3 · Deed and broken glass",
          "Bax sleeps in the vacant white house, repairs smashed panes, and receives the deed already bearing his name while declining Mr. Black’s papers.",
          [CITE.L02, CITE.L03],
          [evLink("Timeline · Squatting and deed", "sh-squat-deed"), itemLink("Letters · Letter 2", "l02")],
        ),
        visit(
          "bax/triannulus",
          "Living Room",
          "Aligning the brass triannulus",
          "Letters 4–5 · Three fish and recliner",
          "Recovering Emlyn’s dropped three-ring device, Bax lines up three fish, lights the longlight, and later hauls a salvaged curbside recliner beside the hearth.",
          [CITE.L04, CITE.L05],
          [evLink("Timeline · Triannulus and catfish", "sh-triannulus-fish"), itemLink("Letters · Letter 4", "l04")],
        ),
        visit(
          "bax/catfish-ring",
          "The River",
          "Catfish supper and opal ring",
          "Letter 4 · Fisherman’s luck",
          "After Bax fails to hook a bite along the dark south bank, a night neighbor brings a lamp and three fish hiding Ambrosius’s color-shifting ring.",
          [CITE.L04],
          [evLink("Timeline · Triannulus and catfish", "sh-triannulus-fish"), itemLink("Letters · Letter 4", "l04")],
        ),
        visit(
          "bax/trapdoor",
          "Side-Door Stairs",
          "Nailing side door and ladder climb",
          "Letters 3 & 5 · Growing upper rooms",
          "Having nailed the side door shut, Bax counts six or seven unfamiliar upstairs rooms and climbs a narrow oak-rod closet ladder through the trapdoor.",
          [CITE.L03, CITE.L05],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "bax/winkle-cage",
          "Attic",
          "Unsoiled cage and black antiques",
          "Letters 5 & 7 · Attic discovery",
          "Beneath the pitched roof, Bax frees a speaking fox from an unsoiled wire cage and marvels at massive black antique beds too wide for any trapdoor.",
          [CITE.L05, CITE.L07],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "bax/spire-sight",
          "Goldwurm’s Spire",
          "Endless treetops beyond the dormer",
          "Letters 7 & 9 · Warlock’s distant tower",
          "Cranking open the dusty attic dormer, Bax looks across miles of impossible green forest toward the needle tower where Goldwurm murdered Ambrosius.",
          [CITE.L07, CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/fairy-ring",
          "Back Lawn Fairy Ring",
          "Moonlit dancers and fresh mushrooms",
          "Letter 7 · Dream and morning ring",
          "Dreaming of crowned and grotesque figures dancing in moonlight behind the house, Bax wakes to three dead hearth birds and a fresh circle of lawn mushrooms.",
          [CITE.L07],
          [evLink("Timeline · Ieuan’s assault", "sh-ieuan-beating"), itemLink("Letters · Letter 7", "l07")],
        ),
        visit(
          "bax/beating",
          "Living Room",
          "Hat-shelf cache and ringed rescuer",
          "Letter 7 · Nighttime assault",
          "When Ieuan breaks in seeking the triannulus hidden high on the coat-closet shelf, a vanishing big man wearing Ted’s wedding band halts the beating.",
          [CITE.L07],
          [evLink("Timeline · Ieuan’s assault", "sh-ieuan-beating"), itemLink("Letters · Letter 7", "l07")],
        ),
        visit(
          "bax/helical-door",
          "Butler’s Pantry",
          "Overlooked back door to stairs",
          "Letter 9 · Hidden pantry passage",
          "Trailing Emlyn between dining room and kitchen, Bax discovers an overlooked pantry door—a room whose very existence later startles Martha Murrey.",
          [CITE.L09, CITE.L11],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/spiral-ascent",
          "Hidden Helical Stair",
          "Spiral ascent and mattress haul",
          "Letter 9 · Coins and lumpy mattress",
          "Bax climbs the steep corkscrew shaft past Ieuan’s door, pockets three Greek gold coins upstairs, and wrestles the cash-stuffed attic mattress down.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "bax/whispering-wood",
          "Wooded Slope",
          "Whispering wood by midnight water",
          "Letter 11 · Disposing of evidence",
          "Finding Star Paxton’s severed leg two steps off the dark porch after Kate Finn drives away, Bax carries it past whispering eyes down to the river.",
          [CITE.L11],
          [evLink("Timeline · Star Paxton slain", "sh-star-paxton"), itemLink("Letters · Letter 11", "l11")],
        ),
        visit(
          "bax/dead-switches",
          "Dining Room",
          "Lifeless switches and stitched cash",
          "Letter 12 · Phantom house lights",
          "After phantom lights vanish at dusk, Bax flips two dead dining-room switches, sews bills back into the torn mattress, and fences verbally with Cathy Ruth.",
          [CITE.L12],
          [evLink("Timeline · Cathy and Hardaway", "sh-cathy-hardaway"), itemLink("Letters · Letter 12", "l12")],
        ),
        visit(
          "bax/limousine",
          "Three-Bay Garage",
          "Torching locks off limousine AQ1313",
          "Letter 14 · Three padlocked bays",
          "Locksmith Les Nilsen burns through rusted padlocks, exposing gardening gear, antique furniture, and a massive six-wheeled touring car bearing a heavy locked trunk.",
          [CITE.L14],
          [evLink("Timeline · Garage limousine opened", "sh-garage-limousine"), itemLink("Letters · Letter 14", "l14")],
        ),
        visit(
          "bax/evict-nick",
          "Nick’s Upstairs Room",
          "Evicting limping tramp Nick",
          "Letter 17 · Second-floor sweep",
          "Sweeping upstairs past a dwarf chained at Ieuan’s door, Bax bluffs calling police to march an old man on a crutch and his little terrier outside.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "bax/severed-head",
          "Conjoined Edison Box",
          "Broken meter lock at dawn",
          "Letter 18 · Head beside the utility box",
          "Returning at dawn, Nick uncovers a severed woman’s head beside the shattered Conjoined Edison lock; Bax pays forty dollars to sink it in deep water.",
          [CITE.L18],
          [evLink("Timeline · Skotos Strip and Lupine", "sh-strip-lupine"), itemLink("Letters · Letter 18", "l18")],
        ),
        visit(
          "bax/forest-window",
          "Master Bedroom",
          "Silk robe and altered window",
          "Letter 20 · Concealed bedroom hearths",
          "Bax hires Nick, counts the mattress hoard behind bolted doors, gifts a silk gown to his midnight visitor, and climbs out a window facing ancient woods.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "bax/faerie-trek",
          "Primeval Faerie Forest",
          "White deer and astral trance",
          "Letter 20 · Miles past moss-draped trees",
          "Taking blind astral Orizia’s arm, Bax answers Hardaway’s faint phone call and treks miles with Winker Inari past white deer and a human-faced bear.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "bax/cellar-descent",
          "Laundry Room",
          "Armed descent past coal furnace",
          "Letter 31 · Open rear cellar doors",
          "Strapping loaded flintlocks into his belt, Bax leads Doris down wide-open bulkhead stairs past the cold coal furnace and Nick’s credit-bought laundry machines.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/cavern-rat",
          "Vast Subterranean Cavern",
          "Giant spiders and rat attack",
          "Letter 31 · Impossibly vast cellar",
          "Beyond the laundry vault stretches a dusty cobwebbed abyss crawling with saucer-sized spiders; Bax clubs a head-sized rat off Doris’s hair before climbing uneven steps.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/fox-sword",
          "Locked Candlelit Room",
          "Expelling Quorn and Fox Sword",
          "Letter 31 · House-master command",
          "Blasting the locked door, Bax shouts Quorn into submission after his second flintlock misfires, frees Cathy and Orizia, and receives the ancient Fox Sword.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "bax/river-practice",
          "The River",
          "Clearing touchholes at the bank",
          "Letter 35 · Riverbank bottle drills",
          "With George missing after bail, Bax clears clogged flintlock touchholes, practices shooting glass bottles along the riverbank slope, and writes Shell for gunfight tips.",
          [CITE.L35],
          [evLink("Timeline · Duel preparations", "sh-duel-prep"), itemLink("Letters · Letter 35", "l35")],
        ),
        visit(
          "bax/nick-coffee",
          "Kitchen",
          "Interrogating Nick over fresh coffee",
          "Letter 36 · Trough story and wolf confession",
          "Over beans ground in a stainless machine, Nick claims he was grown in Zwart’s trough while Bax admits shooting a wolf that reverted to a naked man.",
          [CITE.L36],
          [itemLink("Letters · Letter 36", "l36"), itemLink("Letters · Lakeshore night splits", "split-lakeshore")],
        ),
        visit(
          "bax/dragon-screen",
          "Master Bedroom",
          "Through the hinged dragon screen",
          "Letter 38 · Stepping into moonless dark",
          "Finding George’s lethal duel note, Bax girds on the Fox Sword and follows Winker through the hinged center leaf of the painted Oriental hearth screen.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "bax/manjushri",
          "Manjushri’s Shrine",
          "Musashi’s ridge and lion oracle",
          "Letter 38 · Dawn above the crimson sea",
          "When two-sworded Musashi yields the pine ridge, lion-headed Manjushri tells Bax to join forces with the woman George struck before they walk home at crimson sunrise.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "bax/trunk-call",
          "Roadside Mailbox & Driveway",
          "Scratching trunk and riverbank call",
          "Letters 28 & 41 · Driveway phone alerts",
          "Mail checks arrive at the rusty box, Toby phones as Les picks the odorous driveway trunk, and later trapped Nicholas calls Bax mid-battle from inside it.",
          [CITE.L28, CITE.L41],
          [evLink("Timeline · Riverman riverbank battle", "sh-riverman-battle"), itemLink("Letters · Letter 41", "l41")],
        ),
      ],
    }),

    // 2. [MAJOR] Winkle / Winker Inari (11 stops, includes Living Room)
    makeRoute({
      name: "Winkle / Winker Inari",
      major: true,
      tint: "#c66c2b",
      time: "Letters 5 to 38 · Facefox familiar and guide",
      note: "One shapeshifting Japanese facefox moves fluidly between attic cage, kitchen cabinet, master bedroom hearths, cellar sanctuary, and both eastern threshold realms.",
      cites: [CITE.L05, CITE.L08, CITE.L09, CITE.L11, CITE.L20, CITE.L31, CITE.L36, CITE.L38],
      visits: [
        visit(
          "winkle/cage-release",
          "Attic",
          "Freed from unsoiled wire cage",
          "Letters 5 & 9 · Attic fox and mattress",
          "Kept captive by Ieuan inside a spotless steel-wire cage, Winkle earns freedom from Bax and later tugs out the heavy antique mattress stuffed with cash.",
          [CITE.L05, CITE.L09],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "winkle/wood-return",
          "Wooded Slope",
          "Released in the rear trees",
          "Letter 5 · Peeking back at the window",
          "Bax carries Winkle down toward the little wood above the river to set her wild, yet minutes later she pads back to peer through his window.",
          [CITE.L05],
          [itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "winkle/living-room-voice",
          "Living Room",
          "Speaking downstairs beside the hearth",
          "Letter 8 · Sibilant voice in the living room",
          "Pacing the living room carpet while Bax nurses his bruises from Ieuan, Winkle drops all pretense of being a mute animal and speaks plainly before Emlyn’s parley.",
          [CITE.L08],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "winkle/longlight-cabinet",
          "Kitchen",
          "Hiding Emlyn’s stolen longlight",
          "Letter 8 · High cabinet cache",
          "Slipping Emlyn’s sorcerous taper out of Bax’s pocket during the upstairs standoff, Winkle stashes it atop a tall kitchen cabinet before returning it with a grin.",
          [CITE.L08],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "winkle/bite-ieuan",
          "Hidden Helical Stair",
          "Unmasking impostor Ieuan",
          "Letter 9 · Biting the retreating twin",
          "When Bax traps Ieuan’s impersonation with George’s name at the attic stairhead, Winkle lunges down the helical treads snapping fiercely at Ieuan’s calf.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "winkle/midnight-visit",
          "Master Bedroom",
          "Midnight visit and bathroom exit",
          "Letters 11 & 20 · Facefox beside the hearth",
          "Visiting Bax overnight in human shape, she spills cash from the mattress, slips footprintless through the bathroom window, and later names Toby and herself familiars.",
          [CITE.L11, CITE.L20],
          [evLink("Timeline · Star Paxton slain", "sh-star-paxton"), itemLink("Letters · Letter 11", "l11")],
        ),
        visit(
          "winkle/inari-guide",
          "Primeval Faerie Forest",
          "Guiding Bax as Winker Inari",
          "Letter 20 · Silk gown and platform shoes",
          "Wearing Bax’s gifted silk robe, ivory hairpins, and high platform shoes, Winker Inari bows in the ancient wood and leads Bax back by scent.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "winkle/bestow-sword",
          "Locked Candlelit Room",
          "Bestowing the ancient Fox Sword",
          "Letter 31 · Scarlet silk pillow ceremony",
          "Throwing wide the unbroken cellar exit after Quorn flees, Winker kneels holding a scarlet silk pillow and places the straight Japanese Fox Sword into Bax’s belt.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "winkle/cellar-exit",
          "Butler’s Pantry",
          "Leading survivors up from cellar",
          "Letter 31 · Direct pantry shortcut",
          "Bypassing the spider-filled subterranean abyss entirely, Winker escorts Bax, Doris, injured Cathy, and Orizia straight out of the candlelit chamber into the pantry.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "winkle/fan-proof",
          "Master Bedroom",
          "Painted fan in barricaded room",
          "Letters 36 & 38 · Hinged screen threshold",
          "Leaving a painted folding fan inside Bax’s bolted bedroom as proof of her nightly passage, Winker swings open the silk dragon screen for a dawn journey.",
          [CITE.L36, CITE.L38],
          [itemLink("Letters · Letter 36", "l36"), evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire")],
        ),
        visit(
          "winkle/japan-guide",
          "Manjushri’s Shrine",
          "Lantern coins and three swordsmen",
          "Letter 38 · Guiding Bax across dark fields",
          "Paying an old guide in strung coins and tricking three belligerent young swordsmen into quarreling, Winker conducts Bax over Musashi’s pine ridge to Manjushri.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
      ],
    }),

    // 3. [MAJOR] Old Nick (Zwart Black) (9 stops)
    makeRoute({
      name: "Old Nick (Zwart Black)",
      major: true,
      tint: "#3d5c5c",
      time: "Letters 17 to 42 · Master sorcerer in disguise",
      note: "Disguised as a limping tramp on a forked crutch-staff, the house’s true builder quietly reclaims his rooms, installs appliances, swaps windows, and traps Nicholas.",
      cites: [CITE.L17, CITE.L18, CITE.L20, CITE.L36, CITE.L41, CITE.L42],
      visits: [
        visit(
          "nick/upstairs-camp",
          "Nick’s Upstairs Room",
          "Sheltering upstairs with terrier Toby",
          "Letter 17 · Crutch and sharp-eyed dog",
          "Playing with his familiar terrier in a dusty second-floor room near Ieuan’s quarters, Old Nick hides his true identity behind false teeth and a rag-padded crutch.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "nick/eviction",
          "Front Porch & Reception",
          "Marched out the front door",
          "Letter 17 · Feigned humble departure",
          "Threatened with police, the lame manservant hobbles obediently down the front stairs and onto the porch, volunteering only the clipped name Nick.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "nick/head-box",
          "Conjoined Edison Box",
          "Finding head by utility box",
          "Letter 18 · Dawn disposal bargain",
          "Returning next morning as the electrician repairs the broken utility box, Nick shows Bax a severed woman’s head and accepts forty dollars to weight it underwater.",
          [CITE.L18],
          [evLink("Timeline · Skotos Strip and Lupine", "sh-strip-lupine"), itemLink("Letters · Letter 18", "l18")],
        ),
        visit(
          "nick/appliances",
          "Laundry Room",
          "Electric washer bought on credit",
          "Letter 20 · Basement laundry installation",
          "While noting the antique coal furnace lacks fuel, Nick pledges Bax’s credit with payments deferred until July to install an electric washer and dryer below.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/refurnish",
          "Dining Room",
          "Refurnishing downstairs chambers",
          "Letter 20 · Rug, table, and escritoire",
          "Helped by Ieuan, Nick lays an Oriental rug, sets up a dining table, shifts the antique escritoire downstairs, and secures formal houseman wages.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/concealed-hearths",
          "Master Bedroom",
          "Exposing two hidden bedroom hearths",
          "Letter 20 · Washstand and silk screen",
          "Nick rolls back a castered washstand to reveal a laid wood fire, folds open the dragon screen where Winkle and Toby lounge, and offers Arabic cuisine.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/agile-swap",
          "Primeval Faerie Forest",
          "Nimble exit through second window",
          "Letter 20 · Swapping places for Orizia",
          "Shedding his crippled limp when Joe honks outside, Nick climbs smoothly out a side window to escort heavy Orizia—who promptly vanishes behind him.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "nick/trough-cover",
          "Kitchen",
          "False trough-origin cover story",
          "Letter 36 · Coffee interrogation",
          "Brewing coffee in a stainless pot, Nick tells Bax he was grown in Zwart’s trough like Nicholas—a cover story exposed when he unmasks as Zwart Black.",
          [CITE.L36, CITE.L41],
          [itemLink("Letters · Letter 36", "l36"), evLink("Timeline · Riverman riverbank battle", "sh-riverman-battle")],
        ),
        visit(
          "nick/trap-nicholas",
          "Three-Bay Garage",
          "Cornering and locking Nicholas",
          "Letters 41–42 · Trunk lock turned",
          "Arming Doris with a pistol, the butler joins George and Orizia to drive vampire Nicholas back into the strapped limousine trunk and turn the key.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
      ],
    }),

    // 4. George J. Dunn (6 stops)
    makeRoute({
      name: "George J. Dunn",
      tint: "#4e6c45",
      time: "Letters 31 to 44 & Compiler’s Note · Confrontation and aftermath",
      note: "Arriving skeptical after bail, George unstraps Nicholas’s trunk, inspects the flintlock pistol case, issues a woods duel, and leaves a contested legacy.",
      cites: [CITE.L31, CITE.L36, CITE.L37, CITE.L41, CITE.L42, CITE.L44, CITE.COMPILER],
      visits: [
        visit(
          "george/driveway-clash",
          "Roadside Mailbox & Driveway",
          "Blocking Doris and unstrapping trunk",
          "Letter 31 · Defying Bax in headlights",
          "Out on bail from the Hilton, George blocks Doris’s car, spurns Bax’s embrace, and throws open the limousine’s rattling rear trunk despite loud warnings.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "george/chase-butler",
          "Front Porch & Reception",
          "Sprinting inside after Nicholas",
          "Letter 31 · Shoving Nick aside",
          "Dismissing the skeletal butler as Bax’s hired trick, George shoves the lame manservant aside and charges through the open front doorway into the dark house.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "george/pistol-case",
          "Living Room",
          "Viewing flintlocks and issuing duel",
          "Letters 36–37 · Mutual-will challenge",
          "After the butler shows him Skotos’s cased flintlock dueling pistols and loading kit, George leaves a letter demanding a lethal shootout with mutual wills.",
          [CITE.L36, CITE.L37],
          [evLink("Timeline · George’s duel challenge", "sh-george-challenge"), itemLink("Letters · Letter 37", "l37")],
        ),
        visit(
          "george/strap-trunk",
          "Three-Bay Garage",
          "Strapping Nicholas back into trunk",
          "Letters 41–42 · Joining Doris and Orizia",
          "During Bax’s riverbank battle, George helps Zwart, Doris, and Orizia corner Nicholas at the house and pulls the heavy leather trunk straps tight.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
        visit(
          "george/woods-challenge",
          "Wooded Slope",
          "Duel grounds and contested swap",
          "Letters 37 & 44 · Unnarrated non-duel",
          "George names the big woods for their shootout; Letter 44 later calls it an anticlimax leaving a disputed question of which twin emerged wearing George’s name.",
          [CITE.L37, CITE.L44],
          [evLink("Timeline · Letter 44 home", "sh-letter44-home"), itemLink("Letters · Letter 44", "l44")],
        ),
        visit(
          "george/estate-heirs",
          "Front Porch & Reception",
          "Private house a decade later",
          "Compiler’s Note · Both twins vanished",
          "A decade onward, property files confirm Bax held 1300 Riverpath before being declared dead, while George vanished two years ago and the house turned private.",
          [CITE.COMPILER],
          [evLink("Timeline · Decade-later archive", "sh-compiler-note"), itemLink("Letters · Compiler’s Note", "u45-compiler")],
        ),
      ],
    }),

    // 5. Emlyn Black (solo: 6 stops)
    makeRoute({
      name: "Emlyn Black",
      tint: "#5b487a",
      time: "Letters 2 to 22 · Gentle faerie-raised sorcerer",
      note: "Ambrosius’s boy apprentice flees through a closed upper pane, teaches Bax three-by-three numen by hearth coals, exposes the pantry door, and names warlock Goldwurm.",
      cites: [CITE.L02, CITE.L08, CITE.L09, CITE.L22],
      visits: [
        visit(
          "emlyn/closed-window",
          "Closed-Window Room",
          "Fifteen-foot closed-window leap",
          "Letter 2 · Archaic sleeves and triannulus",
          "Startled before dawn wearing wide white sleeves and breeches, young Emlyn drops the brass triannulus and passes straight through the latched upper window.",
          [CITE.L02],
          [evLink("Timeline · Squatting and deed", "sh-squat-deed"), itemLink("Letters · Letter 2", "l02")],
        ),
        visit(
          "emlyn/numen-parley",
          "Living Room",
          "Triannulus lesson and Lupine warning",
          "Letters 8, 9 & 22 · Hearth coals",
          "Lighting his taper from living-room coals, Emlyn teaches Bax three-by-three numen, identifies disguise-master Zwart Black, and confesses accidentally summoning Lupine.",
          [CITE.L08, CITE.L09, CITE.L22],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "emlyn/mail-flag",
          "Roadside Mailbox & Driveway",
          "Meeting the summer postman",
          "Letter 9 · Archaic breeches in daylight",
          "Stepping into bright sunshine beside Bax and Winkle, Emlyn watches the rural mail carrier drop the rusty roadside flag and leave an allowance check.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "emlyn/pantry-door",
          "Butler’s Pantry",
          "Opening the overlooked stair door",
          "Letter 9 · Secret pantry shortcut",
          "Tired of climbing narrow closet ladders while hunting Winkle, Emlyn unlatches a concealed rear pantry door giving straight access to the spiral shaft.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "emlyn/gold-alarm",
          "Attic",
          "Horror over three gold coins",
          "Letter 9 · Runaway money entanglement",
          "When Bax lifts three Greek gold coins from an escritoire drawer after prematurely snuffing the longlight, alarmed Emlyn bolts from the attic floor.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "emlyn/spire-lore",
          "Goldwurm’s Spire",
          "Naming Ambrosius’s killer",
          "Letter 9 · Distant hilltop needle",
          "Pointing past the crank-opened attic dormer over miles of treetops, Emlyn explains that warlock Goldwurm strangled his master Ambrosius and hunts his weapon.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
      ],
    }),

    // 6. Ieuan Black (solo: 4 stops)
    makeRoute({
      name: "Ieuan Black",
      tint: "#733955",
      time: "Letters 7 to 23 · Bitter faerie twin",
      note: "Emlyn’s colder twin beats Bax hunting the triannulus, shatters an upstairs pane, fails his helical-stair imposture, and chains malevolent Quorn inside his bedroom.",
      cites: [CITE.L07, CITE.L08, CITE.L09, CITE.L17, CITE.L23],
      visits: [
        visit(
          "ieuan/smashed-pane",
          "Closed-Window Room",
          "Shattering the upstairs window",
          "Letter 8 · Broken second-floor glass",
          "Unlike his gentle brother who slipped past the latched sash, angry Ieuan smashes a second-floor pane while prowling the upper chambers for Winkle.",
          [CITE.L08],
          [evLink("Timeline · Parley with Emlyn", "sh-emlyn-parley"), itemLink("Letters · Letter 8", "l08")],
        ),
        visit(
          "ieuan/beating-spit",
          "Living Room",
          "Night assault and carpet insult",
          "Letters 7 & 23 · Parlor confrontations",
          "Ieuan beats Bax hunting the hat-shelf triannulus until a vanishing ringed rescuer intervenes; weeks later he steps in during a draft and spits onto the rug.",
          [CITE.L07, CITE.L23],
          [evLink("Timeline · Ieuan’s assault", "sh-ieuan-beating"), itemLink("Letters · Letter 7", "l07")],
        ),
        visit(
          "ieuan/impostor-stair",
          "Hidden Helical Stair",
          "Imposture exposed on corkscrew",
          "Letter 9 · Failing the George test",
          "Posing as Emlyn near the spiral stairhead, Ieuan slips by calling Winkle male and accepting the name George Dunn before fleeing down past biting fox teeth.",
          [CITE.L09],
          [evLink("Timeline · Helical stair and coins", "sh-helical-coins"), itemLink("Letters · Letter 9", "l09")],
        ),
        visit(
          "ieuan/bedroom-den",
          "Ieuan’s Bedroom",
          "Dead animals and collared dwarf",
          "Letters 9 & 17 · Crowded upper chamber",
          "Inside a cluttered chamber ringed with black antiques, a dead fox and rabbit lie by his bed before Ieuan clears them out and chains Quorn to the jamb.",
          [CITE.L09, CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
      ],
    }),

    // 7. Quorn (solo: 2 stops, distinct locators)
    makeRoute({
      name: "Quorn",
      tint: "#6c4a3a",
      time: "Letters 17 & 31 · Collared ironskin dwarf",
      note: "Tethered by Ieuan to an upstairs door staple, malevolent dwarf Quorn breaks loose into the candlelit cellar before house-master Bax banishes him by command.",
      cites: [CITE.L17, CITE.L31],
      visits: [
        visit(
          "quorn/chained-jamb",
          "Ieuan’s Bedroom",
          "Collared at the door staple",
          "Letter 17 · Steel collar and curses",
          "Left tethered by Ieuan to a heavy iron staple driven into the bedroom door frame, ugly muscular Quorn lunges and snatches angrily at Bax’s belt.",
          [CITE.L17],
          [evLink("Timeline · Evicting Old Nick", "sh-evict-nick"), itemLink("Letters · Letter 17", "l17")],
        ),
        visit(
          "quorn/cellar-banished",
          "Locked Candlelit Room",
          "Ironskin broken by owner’s word",
          "Letter 31 · Expelled from the cellar",
          "Wearing a snapped chain over bound captives, Quorn laughs off a misfiring flintlock yet turns gray and bolts the instant owner Bax orders him out.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
      ],
    }),

    // 8. Nicholas the Butler (solo: 5 stops)
    makeRoute({
      name: "Nicholas the Butler",
      tint: "#4a3b47",
      time: "Letters 14 to 42 · Trough-grown vampire butler",
      note: "Kept separate from Zwart Black, the skeletal homunculus sealed inside AQ1313’s rear trunk breaks loose on George’s arrival before being cornered and locked back inside.",
      cites: [CITE.L14, CITE.L28, CITE.L31, CITE.L36, CITE.L41, CITE.L42],
      visits: [
        visit(
          "nicholas/trunk-sealed",
          "Three-Bay Garage",
          "Rattling inside strapped trunk",
          "Letters 14 & 28 · Bay 3 confinement",
          "Confined inside the antique limousine’s heavy four-man rear luggage trunk, Nicholas rattles during restoration and scratches violently when locksmith Les picks the lock.",
          [CITE.L14, CITE.L28],
          [evLink("Timeline · Garage limousine opened", "sh-garage-limousine"), itemLink("Letters · Letter 14", "l14")],
        ),
        visit(
          "nicholas/trunk-freed",
          "Roadside Mailbox & Driveway",
          "Freed from buckled leather straps",
          "Letter 31 · George opens the rack",
          "When skeptical George ignores Bax’s shouts and unbuckles the trunk on the dark driveway, a tall skeletal figure in rusty black rises with burning eyes.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "nicholas/porch-bow",
          "Front Porch & Reception",
          "Bowing as Nicholas the butler",
          "Letter 31 · Marching through the door",
          "Bowing stiffly in the headlights, the gaunt homunculus announces himself as Nicholas, the butler, and stalks straight through the open front door into shadow.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "nicholas/parlor-escape",
          "Living Room",
          "Vanishing into expanding rooms",
          "Letters 31 & 36 · Pursued indoors",
          "Chased across the dark parlor by furious George, the blood-drinking butler melts into the house’s shifting rooms before raiding households two miles downriver.",
          [CITE.L31, CITE.L36],
          [itemLink("Letters · Letter 36", "l36"), itemLink("Letters · Vampire capture splits", "split-vampire")],
        ),
        visit(
          "nicholas/trunk-relocked",
          "Three-Bay Garage",
          "Cornered and phoning from trunk",
          "Letters 41–42 · Locked back inside",
          "Driven back into the strapped trunk by Zwart, George, Doris, and Orizia, trapped Nicholas calls Bax on Doris’s phone moments before the key turns.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
      ],
    }),

    // 9. Doris Rose Griffin (solo: 6 stops, including L41-42 garage trunk trap)
    makeRoute({
      name: "Doris Rose Griffin",
      tint: "#3c6e7a",
      time: "Letters 5 to 42 · Country Hill realtor and ally",
      note: "Shrewd tattooed realtor Doris picks Bax up along the driveway, braves spiders and a giant rat in the cellar abyss, and returns armed to help lock Nicholas’s trunk.",
      cites: [CITE.L05, CITE.L12, CITE.L31, CITE.L41, CITE.L42],
      visits: [
        visit(
          "doris/driveway-pickups",
          "Roadside Mailbox & Driveway",
          "Sedan pickups and lawn escape",
          "Letters 5, 12 & 31 · Driveway departures",
          "Doris honks outside to drive Bax to Lakeshore and Country Hill, and later rams George’s car across the dark lawn rushing injured Cathy to emergency care.",
          [CITE.L05, CITE.L12, CITE.L31],
          [evLink("Timeline · Releasing Winkle", "sh-lakeshore-winkle"), itemLink("Letters · Letter 5", "l05")],
        ),
        visit(
          "doris/laundry-heels",
          "Laundry Room",
          "Descending stairs in high heels",
          "Letter 31 · Borrowed shirt and flashlight",
          "Wearing Bax’s old shirt and trousers while keeping her heels, worried Doris climbs down the open bulkhead steps past the cold furnace and new laundry machines.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "doris/cavern-rat",
          "Vast Subterranean Cavern",
          "Giant rat tangles her hair",
          "Letter 31 · Panic amid giant spiders",
          "When a monstrous rat latches onto her hair under cobwebbed rock, weeping Doris begs to turn back before climbing steep uneven stairs toward cellar screams.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "doris/candlelit-witness",
          "Locked Candlelit Room",
          "Witnessing Quorn’s expulsion",
          "Letter 31 · Tending injured survivors",
          "Holding her beam on the splintered doorway as Bax banishes Quorn, Doris steps inside to steady weeping Orizia and help unbound reporter Cathy Ruth walk.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "doris/pantry-climb",
          "Butler’s Pantry",
          "Direct escape up pantry steps",
          "Letter 31 · Skipping the dark cavern",
          "Grateful to bypass the spider-haunted abyss, Doris follows Winker straight out the unbroken cellar doorway into the pantry toward her parked sedan.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "doris/garage-trap",
          "Three-Bay Garage",
          "Armed return at the trunk",
          "Letters 41–42 · Locking vampire Nicholas",
          "Turned back by late Ted’s weeping apparition, Doris takes a pistol from Zwart and helps George and Orizia herd Nicholas inside the limousine trunk.",
          [CITE.L41, CITE.L42],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 42", "l42")],
        ),
      ],
    }),

    // 10. Madame Orizia Pogach (solo: 5 stops, including L41-42 garage trunk trap)
    makeRoute({
      name: "Madame Orizia Pogach",
      tint: "#7e5185",
      time: "Letters 20 to 43 · Astral psychic and claimant",
      note: "Combining genuine astral sight with shameless invoicing, Madame Orizia crosses the bedroom portal in trance, survives Quorn’s cellar, and joins the trunk capture before billing solo credit.",
      cites: [CITE.L20, CITE.L31, CITE.L41, CITE.L42, CITE.L43],
      visits: [
        visit(
          "orizia/bedroom-threshold",
          "Master Bedroom",
          "Astral crossing past the sill",
          "Letter 20 · Spirit arrival at 1300",
          "Fulfilling her promised psychic contact, Orizia projects into the master bedroom’s portal threshold, crossing out through the tall window into another wood.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "orizia/forest-trance",
          "Primeval Faerie Forest",
          "Blind trance among white deer",
          "Letter 20 · Naming Winker a fox",
          "Groping blindly until Bax grips her arm, astral Orizia mistakes him for George, names Winker Inari a fox spirit, and vanishes behind agile Old Nick.",
          [CITE.L20],
          [evLink("Timeline · Primeval forest portal", "sh-forest-portal"), itemLink("Letters · Letter 20", "l20")],
        ),
        visit(
          "orizia/cellar-captive",
          "Locked Candlelit Room",
          "Rescued half-naked from Quorn",
          "Letter 31 · Waiving her fee in shock",
          "Trapped in the candlelit vault after flying to Medicine Man, shaken half-naked Orizia begs Bax for clothes and swears she will waive her psychic fee.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "orizia/pantry-retreat",
          "Butler’s Pantry",
          "Escorted out to ground level",
          "Letter 31 · Shivering upstairs exit",
          "Wrapped hastily after the cellar ordeal, Orizia climbs behind Winker from the candlelit room into the butler’s pantry and retreats toward the front lawn.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "orizia/trunk-invoice",
          "Three-Bay Garage",
          "Trunk capture and inflated bill",
          "Letters 41–43 · False solo claim",
          "Assisting Zwart, George, and Doris as Nicholas is locked inside AQ1313’s trunk, Orizia promptly mails Bax an inflated invoice claiming sole credit for the trap.",
          [CITE.L41, CITE.L42, CITE.L43],
          [evLink("Timeline · Trapping Nicholas in trunk", "sh-nicholas-capture"), itemLink("Letters · Letter 43", "l43")],
        ),
      ],
    }),

    // 11. Cathy Ruth (solo: 4 stops)
    makeRoute({
      name: "Cathy Ruth",
      tint: "#9e6d36",
      time: "Letters 12 to 31 · Sentinel reporter",
      note: "Medicine Man Sentinel reporter Cathy Ruth fences with Bax in the parlor, rashly returns for a solo tour, endures Quorn’s cellar captivity, and escapes to emergency care.",
      cites: [CITE.L12, CITE.L26, CITE.L31],
      visits: [
        visit(
          "cathy/parlor-bargain",
          "Living Room",
          "Exclusive bargain and silver note",
          "Letters 12 & 26 · Returning Skotos’s slip",
          "Coerced by Bax into an exclusive bargain, Sentinel reporter Cathy meets Lupine in the parlor, returns Skotos’s unsigned note, and ventures inside alone before midnight.",
          [CITE.L12, CITE.L26],
          [evLink("Timeline · Cathy and Hardaway", "sh-cathy-hardaway"), itemLink("Letters · Letter 26", "l26")],
        ),
        visit(
          "cathy/cellar-bound",
          "Locked Candlelit Room",
          "Cut free from Quorn’s cords",
          "Letter 31 · Bound behind the dwarf",
          "Found bruised and tied behind Quorn inside the candlelit vault, injured Cathy Ruth is cut free once Bax expels the dwarf by house ownership.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "cathy/pantry-rescue",
          "Butler’s Pantry",
          "Supported up the pantry stair",
          "Letter 31 · Leaving the cellar vault",
          "Leaning on Bax and Doris after Winker opens the unbroken cellar door, battered Cathy climbs directly into the butler’s pantry toward safety outside.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
        visit(
          "cathy/driveway-hospital",
          "Roadside Mailbox & Driveway",
          "Rushed past George’s blocking car",
          "Letter 31 · Midnight emergency drive",
          "Helped into Doris’s sedan as George tries blocking the exit, shaken Cathy speeds across the front turf toward Medicine Man’s emergency ward.",
          [CITE.L31],
          [evLink("Timeline · Cellar cavern and Nicholas", "sh-cellar-nicholas"), itemLink("Letters · Letter 31", "l31")],
        ),
      ],
    }),

    // 12. Officer Kate Finn (solo: 4 stops)
    makeRoute({
      name: "Officer Kate Finn",
      tint: "#2e5e7a",
      time: "Letters 11 & 38 · Patrol officer and ally",
      note: "Driving Bax home on Star Paxton’s murder night, young Officer Kate Finn returns off-duty per Manjushri’s oracle to inspect the expanding house and Goldwurm’s Spire.",
      cites: [CITE.L11, CITE.L38],
      visits: [
        visit(
          "kate/patrol-dropoff",
          "Front Porch & Reception",
          "Driving Bax home on patrol",
          "Letter 11 · Star Paxton murder night",
          "Escorting Bax back from Martha Murrey’s yard after Star Paxton’s slaying, Officer Kate Finn drops him at the dark porch minutes before he finds the severed leg.",
          [CITE.L11],
          [evLink("Timeline · Star Paxton slain", "sh-star-paxton"), itemLink("Letters · Letter 11", "l11")],
        ),
        visit(
          "kate/impossible-tour",
          "Master Bedroom",
          "Touring impossible extra rooms",
          "Letter 38 · Off-duty inspection",
          "Hired off-duty following Manjushri’s counsel, Kate Finn walks through studios, conservatory, and laboratory suites far too vast to fit within the white outer walls.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "kate/attic-dormer",
          "Attic",
          "Prying open the painted sash",
          "Letter 38 · Testing for trick glass",
          "Suspecting optical illusions beneath the dark rafters, Kate pries open the painted attic dormer and feels live cool wind sweeping in off endless forest.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
        visit(
          "kate/spire-vow",
          "Goldwurm’s Spire",
          "Police silence over the spire",
          "Letter 38 · Sea-serpent log vow",
          "Warning that townsfolk would torch 1300 Riverpath if they saw Goldwurm’s hilltop tower, Kate likens the spire to unreported ship-log monsters and vows silence.",
          [CITE.L38],
          [evLink("Timeline · Manjushri and the Spire", "sh-manjushri-spire"), itemLink("Letters · Letter 38", "l38")],
        ),
      ],
    }),
  ];
}

// ── Explicit Architectural Passages (Doorways, Stairs, Shafts, Portals) ──────
function buildPassages(routes) {
  const specs = [
    // Ground-floor doorways & yard paths
    ["Front Porch & Reception", "Living Room", "land", [[372, 610], [412, 610]]],
    ["Front Porch & Reception", "Master Bedroom", "land", [[398, 612], [584, 614], [798, 612]]],
    ["Front Porch & Reception", "Roadside Mailbox & Driveway", "land", [[286, 614], [250, 560], [160, 504]]],
    ["Front Porch & Reception", "Conjoined Edison Box", "land", [[304, 608], [286, 582]]],
    ["Living Room", "Dining Room", "land", [[506, 610], [540, 610]]],
    ["Living Room", "Kitchen", "land", [[526, 614], [622, 614], [708, 610]]],
    ["Living Room", "Wooded Slope", "land", [[334, 634], [272, 668], [218, 706]]],
    ["Living Room", "The River", "land", [[334, 636], [268, 672], [206, 768], [168, 856]]],
    ["The River", "Side-Door Stairs", "land", [[186, 844], [254, 706], [316, 628], [462, 604], [474, 512]]],
    ["Living Room", "Side-Door Stairs", "land", [[474, 566], [474, 496]]],
    ["Living Room", "Back Lawn Fairy Ring", "land", [[330, 578], [272, 504], [248, 456]]],
    ["Living Room", "Butler’s Pantry", "land", [[526, 610], [598, 610]]],
    ["Living Room", "Hidden Helical Stair", "land", [[526, 610], [634, 608], [654, 534], [654, 464]]],
    ["Living Room", "Roadside Mailbox & Driveway", "land", [[336, 608], [266, 558], [174, 502]]],
    ["Living Room", "Laundry Room", "land", [[318, 628], [284, 638], [336, 698]]],
    ["Living Room", "Locked Candlelit Room", "land", [[528, 612], [652, 614], [666, 668], [676, 718]]],
    ["Living Room", "Three-Bay Garage", "land", [[334, 624], [252, 626]]],
    ["Dining Room", "Butler’s Pantry", "land", [[604, 610], [632, 610]]],
    ["Dining Room", "Three-Bay Garage", "land", [[448, 624], [308, 626], [228, 624]]],
    ["Dining Room", "Master Bedroom", "land", [[648, 616], [748, 616], [818, 612]]],
    ["Dining Room", "Laundry Room", "land", [[448, 628], [308, 638], [334, 698]]],
    ["Butler’s Pantry", "Kitchen", "land", [[678, 610], [708, 610]]],
    ["Butler’s Pantry", "Master Bedroom", "land", [[724, 614], [806, 612]]],
    ["Butler’s Pantry", "Attic", "land", [[654, 576], [654, 444], [654, 306]]],
    ["Butler’s Pantry", "Three-Bay Garage", "land", [[616, 618], [428, 624], [298, 624], [218, 624]]],
    ["Kitchen", "Master Bedroom", "land", [[776, 610], [814, 610]]],
    ["Kitchen", "The River", "land", [[540, 628], [304, 638], [234, 718], [174, 852]]],
    ["Kitchen", "Three-Bay Garage", "land", [[540, 626], [304, 626], [222, 624]]],
    ["Kitchen", "Wooded Slope", "land", [[516, 628], [294, 646], [218, 706]]],

    // Vertical stairs, closet trapdoor & continuous Hidden Helical Stair
    ["Side-Door Stairs", "Attic", "land", [[474, 378], [474, 318], [546, 294]]],
    ["Butler’s Pantry", "Hidden Helical Stair", "land", [[654, 548], [654, 468]]],
    ["Hidden Helical Stair", "Attic", "land", [[654, 344], [654, 296]]],
    ["Hidden Helical Stair", "Ieuan’s Bedroom", "land", [[688, 424], [728, 436]]],
    ["Hidden Helical Stair", "Kitchen", "land", [[654, 548], [682, 608]]],
    ["Hidden Helical Stair", "Master Bedroom", "land", [[654, 554], [708, 612], [808, 612]]],
    ["Master Bedroom", "Attic", "land", [[798, 608], [658, 598], [654, 434], [654, 304]]],
    ["Ieuan’s Bedroom", "Attic", "land", [[664, 422], [654, 356], [648, 298]]],
    ["Ieuan’s Bedroom", "Locked Candlelit Room", "land", [[662, 434], [654, 578], [662, 686]]],
    ["Closed-Window Room", "Living Room", "land", [[396, 468], [388, 558], [418, 608]]],
    ["Nick’s Upstairs Room", "Front Porch & Reception", "land", [[456, 444], [386, 492], [358, 566]]],
    ["Nick’s Upstairs Room", "Three-Bay Garage", "land", [[448, 444], [374, 514], [322, 616], [234, 622]]],
    ["Nick’s Upstairs Room", "Conjoined Edison Box", "land", [[448, 448], [372, 520], [312, 594], [290, 566]]],

    // Grounds, garage, utility box & wooded slope
    ["Three-Bay Garage", "Conjoined Edison Box", "land", [[224, 606], [268, 574]]],
    ["Three-Bay Garage", "Roadside Mailbox & Driveway", "land", [[144, 574], [122, 514]]],
    ["Three-Bay Garage", "Wooded Slope", "land", [[154, 668], [152, 714]]],
    ["Roadside Mailbox & Driveway", "Laundry Room", "land", [[136, 514], [254, 588], [286, 636], [334, 702]]],
    ["Roadside Mailbox & Driveway", "Butler’s Pantry", "land", [[168, 514], [282, 594], [462, 614], [612, 612]]],
    ["Conjoined Edison Box", "Master Bedroom", "land", [[304, 596], [486, 614], [728, 614], [818, 612]]],
    ["Conjoined Edison Box", "Laundry Room", "land", [[286, 598], [288, 636], [336, 704]]],
    ["Hidden Helical Stair", "Wooded Slope", "land", [[654, 572], [448, 626], [282, 646], [212, 710]]],
    ["Wooded Slope", "Dining Room", "land", [[226, 696], [296, 634], [438, 620]]],
    ["Wooded Slope", "Front Porch & Reception", "land", [[216, 702], [284, 640], [316, 622]]],
    ["Attic", "Wooded Slope", "land", [[474, 332], [468, 456], [308, 636], [218, 706]]],
    ["Back Lawn Fairy Ring", "Goldwurm’s Spire", "portal", [[276, 432], [474, 344], [624, 294], [866, 276], [1048, 238]]],

    // Cellar loop: exterior bulkhead -> Laundry -> Cavern -> steep 2nd stairs -> Locked Candlelit Room -> Butler's Pantry
    ["Laundry Room", "Vast Subterranean Cavern", "land", [[424, 766], [468, 834], [526, 864]]],
    ["Vast Subterranean Cavern", "Locked Candlelit Room", "land", [[788, 868], [848, 796], [834, 742]]],
    ["Locked Candlelit Room", "Butler’s Pantry", "land", [[668, 718], [662, 654]]],
    ["Locked Candlelit Room", "The River", "land", [[666, 714], [656, 626], [304, 636], [222, 728], [174, 854]]],
    ["Locked Candlelit Room", "Three-Bay Garage", "land", [[666, 714], [654, 626], [308, 626], [224, 624]]],

    // Three Otherworld Portal Thresholds (mode: "portal")
    ["Attic", "Goldwurm’s Spire", "portal", [[834, 282], [964, 250], [1082, 230]]],
    ["Master Bedroom", "Primeval Faerie Forest", "portal", [[938, 520], [980, 516], [1072, 514]]],
    ["Master Bedroom", "Manjushri’s Shrine", "portal", [[936, 608], [980, 670], [1084, 804], [1152, 774]]],
    ["Primeval Faerie Forest", "Laundry Room", "portal", [[980, 518], [928, 530], [728, 624], [302, 638], [338, 704]]],
    ["Primeval Faerie Forest", "Locked Candlelit Room", "portal", [[978, 524], [912, 558], [768, 624], [666, 658], [682, 718]]],
    ["Primeval Faerie Forest", "Kitchen", "portal", [[980, 518], [912, 542], [812, 610]]],
    ["Primeval Faerie Forest", "Attic", "portal", [[980, 514], [912, 530], [660, 588], [654, 386]]],
    ["Manjushri’s Shrine", "Roadside Mailbox & Driveway", "portal", [[1084, 804], [980, 670], [926, 608], [326, 616], [166, 514]]],
  ];

  // Filter strictly to legs actually traversed by the 12 routes, verifying 100% coverage!
  const usedPairs = new Set();
  for (const rt of routes) {
    for (let i = 1; i < rt.stops.length; i++) {
      const a = rt.stops[i - 1];
      const b = rt.stops[i];
      if (a === b) continue;
      usedPairs.add([a, b].sort().join("||"));
    }
  }

  const byPair = new Map();
  const active = [];
  for (const [from, to, mode, via] of specs) {
    const key = [from, to].sort().join("||");
    if (!usedPairs.has(key) || byPair.has(key)) continue;
    byPair.set(key, true);
    active.push({ from, to, via, mode });
  }

  const missing = [...usedPairs].filter((k) => !byPair.has(k));
  if (missing.length) {
    throw new Error("sorcerers-house missing passages:\n  " + missing.join("\n  "));
  }

  return active;
}

// ── Main Builder ─────────────────────────────────────────────────────────────
function buildHouse(outBase) {
  const dir = resolveSheetDir("sorcerers-house", outBase);
  const st = sourceTable();
  const routes = buildRoutes(st);
  const passages = buildPassages(routes);
  const places = buildPlaces();

  const drawn = tidy(buildScene());

  const geoSources = [
    CITE.L02,
    CITE.L03,
    CITE.L04,
    CITE.L05,
    CITE.L07,
    CITE.L08,
    CITE.L09,
    CITE.L11,
    CITE.L12,
    CITE.L14,
    CITE.L17,
    CITE.L18,
    CITE.L20,
    CITE.L22,
    CITE.L23,
    CITE.L26,
    CITE.L28,
    CITE.L31,
    CITE.L35,
    CITE.L36,
    CITE.L37,
    CITE.L38,
    CITE.L41,
    CITE.L42,
    CITE.L43,
    CITE.L44,
    CITE.COMPILER,
  ];

  const geography = {
    chart: "elevation",
    brief: BRIEF,
    horizon: 958,
    cartouche: [184, 80],
    scale: { label: "1300 Riverpath · 4 strata & 3 portals" },
    note: curly(
      "Cutaway elevation of 1300 Riverpath Road (the Black House), whose interior swells from five bare rooms to forty or more chambers when inhabited. Ground-floor room order, the butler’s pantry helical shaft, the cellar cavern loop, the three-bay garage with six-wheeled limousine AQ1313, and the three eastern portal thresholds follow the letters closely; exact room proportions and exterior grounds are drawn schematically to show vertical alignments.",
    ),
    sources: geoSources,
    structures: drawn.structures,
    lines: drawn.lines,
  };

  const book = {
    title: TITLE,
    series: TITLE,
    limits: curly(
      "Covers every indoor, yard, garage, cellar, and portal episode at 1300 Riverpath Road across Letters 2 through 44 and the decade-later Compiler’s Note. External Medicine Man valley journeys appear on the regional sheet.",
    ),
    sources: st.list,
    routes,
  };

  const sheetCheck = faults({
    id: "sorcerers-house",
    name: "The Black House",
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books: [book],
  });
  if (sheetCheck.length) {
    throw new Error("sorcerers-house faults:\n  " + sheetCheck.join("\n  "));
  }

  const map = {
    version: 1,
    id: "sorcerers-house",
    name: "The Black House",
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    companion: "sorcerers-house",
    lead: true,
    layout: "dense",
    preview: [0, 0, 1400, 960],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "passages.json"), passages);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const visits = routes.reduce((n, r) => n + r.visits.length, 0);
  console.log(
    `[sorcerers-house] wrote ${dir} | structures=${drawn.structures.length} lines=${drawn.lines.length} passages=${passages.length} routes=${routes.length} visits=${visits} | plate=${Math.round(stats.bytes / 1024)} KiB (${stats.bytes} B) / ${stats.limit / 1024} KiB`,
  );
  return { dir, ...stats, structures: drawn.structures.length, lines: drawn.lines.length, routes: routes.length, visits };
}

if (require.main === module) {
  buildHouse(process.argv[2]);
}

module.exports = { buildHouse };
