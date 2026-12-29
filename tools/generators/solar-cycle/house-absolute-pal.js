// Shared architectural palette, ground-line contour, and hand-engraved architectural
// primitives for House Absolute (solar-house-absolute, standard: 3 cutaway).
// Six cohesive chiaroscuro pigment families harmonized across Folio (parchment),
// Blueprint (relief), and Ink (strong luminance spread across twilight sky,
// emerald sward, dark carved bedrock, lamplit chambers, mirrors, and flood).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening } = K;
const { facet, soft, shadow, glow, pen, strokes, joined } = P;

const PAL = {
  // 1. Twilight Sky, Dying Crimson Sun & Green Quarter-Moon
  skyTop: "#0f1728",
  skyMid: "#1a2842",
  skyLow: "#304462",
  skyDusk: "#644e5e",
  skyGlow: "#b47452",
  skyHorizon: "#e2ab68",
  sunCrimson: "#be382a",
  sunCore: "#ea7a42",
  sunHalo: "#f5c27a",
  moonGreen: "#ccebc0",
  moonCrater: "#a7cca0",
  moonEdge: "#7ca882",
  starPale: "#f6f0dc",

  // 2. Bold Green Surface Parkland, Blossoms, Tents & Blue Chalcedony
  turfBright: "#82ac5c",
  turfMid: "#517c42",
  turfDark: "#2d4e2d",
  turfDeep: "#1b311e",
  hillFar: "#334742",
  hillMid: "#263f32",
  barkDark: "#302116",
  barkMid: "#503926",
  plumPink: "#f2ccd4",
  plumShade: "#c492a0",
  blossomWhite: "#f5efe0",
  heliotrope: "#7d5494",
  heliotropeDk: "#4c2d60",
  tentCream: "#e8dec2",
  tentStripe: "#a8423a",
  chalcedonyLit: "#94cae4",
  chalcedonyMid: "#4d82a8",
  chalcedonyDk: "#284c6e",

  // 3. Carved Dark Subterranean Bedrock & Dressed Cutaway Masonry
  rockAbyss: "#100f16",
  rockDeep: "#191722",
  rockMid: "#252232",
  rockFace: "#343044",
  stoneDk: "#474256",
  stoneMid: "#666074",
  stoneLt: "#8e8898",
  stonePale: "#cfc6b4",

  // 4. Lamplit Palace Chambers, Gold Trim, Amaranthine Velvet & Verdigris
  hallBack: "#281f1a",
  hallWarm: "#483629",
  hallStone: "#846d54",
  hallLit: "#c9b28f",
  hallCream: "#ecdec2",
  lampCore: "#fff6d6",
  lampGold: "#f2c362",
  lampAmber: "#c98532",
  amaranthDk: "#451425",
  amaranthMid: "#74223e",
  amaranthLit: "#a63e5c",
  verdigrisDk: "#21423a",
  verdigrisMid: "#407d6c",
  verdigrisLit: "#7ac6a8",
  fungusGlow: "#8ae8c8",

  // 5. Chamber of Mirrors Prismatic Light, Cool Marble & Crimson Glyph
  mirrorAbyss: "#0d1525",
  mirrorDeep: "#17243b",
  mirrorPanel: "#344e6e",
  mirrorGlass: "#a4d7ee",
  mirrorFlash: "#eef9ff",
  marbleLt: "#dce0e5",
  marbleMid: "#a6aebc",
  marbleDk: "#566072",
  marbleFrieze: "#3e485a",
  glyphRed: "#c82e32",

  // 6. Monumental Lapis Doors & Urth's Surging Emerald Ocean
  lapisDk: "#172d62",
  lapisMid: "#2a509c",
  lapisLit: "#527ccc",
  silverTrim: "#dfe7f0",
  seaAbyss: "#0b2c34",
  seaDk: "#164b54",
  seaMid: "#29787d",
  seaLt: "#5cb4b0",
  seaFoam: "#eaf7f4",
};

// Undulating parkland ground line across x = 0..1400 (upper quarter of the sheet).
function groundY(x) {
  if (x < 240) {
    const t = x / 240;
    return 244 + Math.sin(t * Math.PI) * 5 + t * 2;
  }
  if (x < 365) {
    const t = (x - 240) / 125;
    return 246 - Math.sin(t * Math.PI) * 6 + t * 4;
  }
  if (x < 560) {
    const t = (x - 365) / 195;
    return 250 + Math.sin(t * Math.PI) * 6;
  }
  if (x < 680) {
    const t = (x - 560) / 120;
    return 250 - Math.sin(t * Math.PI) * 7;
  }
  if (x < 824) {
    const t = (x - 680) / 144;
    return 250 + Math.sin(t * Math.PI) * 14;
  }
  if (x < 960) {
    const t = (x - 824) / 136;
    return 250 - Math.sin(t * Math.PI) * 8;
  }
  if (x < 1236) {
    const t = (x - 960) / 276;
    return 248 + Math.sin(t * Math.PI) * 17;
  }
  const t = Math.min(1, (x - 1236) / 164);
  return 248 - Math.sin(t * Math.PI * 0.65) * 12;
}

// Sculpted organic tree with knotted trunk and varied foliage lobes (every seed unique).
function sculptedTree(x, y, { h = 36, spread = 20, trunk = PAL.barkDark, leaf = PAL.turfMid, lit = PAL.turfBright, seed = 11 } = {}) {
  const rnd = dice(seed);
  const spine = smooth(
    [
      [x - 1.4, y + 1],
      [x + rnd(-2.6, 2.6), y - h * 0.38],
      [x + rnd(-2.2, 2.2), y - h * 0.72],
    ],
    9,
  );
  const lobe = (cx, cy, rx, ry, tint, s) =>
    facet(rough(ring(cx, cy, rx, ry, 8), { amp: Math.min(rx, ry) * 0.3, seed: s, levels: 1 }), tint, false);
  return group(
    lobe(x + spread * rnd(0.32, 0.42), y - h * rnd(0.68, 0.76), spread * 0.45, h * 0.23, shade(leaf, 0.72), seed + 1),
    lobe(x - spread * rnd(0.3, 0.4), y - h * rnd(0.71, 0.79), spread * 0.47, h * 0.24, shade(leaf, 0.85), seed + 2),
    facet(ribbon(spine, Math.max(2.7, h * 0.1), Math.max(1.2, h * 0.045)), trunk, false),
    lobe(x + spread * rnd(-0.06, 0.08), y - h * rnd(0.83, 0.9), spread * 0.5, h * 0.22, leaf, seed + 3),
    lobe(x - spread * rnd(0.12, 0.22), y - h * rnd(0.88, 0.94), spread * 0.3, h * 0.13, lit, seed + 4),
  );
}

// Slender silhouetted parkland poplar with seed-varied sway (zero identical stamps).
function poplar(x, y, { h = 26, w = 5.4, tint = PAL.hillMid, lit = PAL.turfMid, seed = 31 } = {}) {
  const rnd = dice(seed);
  const lean = rnd(-1.4, 1.4);
  const pts = [
    [x + lean, y - h],
    [x + lean * 0.7 + w * rnd(0.38, 0.48), y - h * 0.77],
    [x + lean * 0.4 + w * rnd(0.55, 0.7), y - h * 0.52],
    [x + w * rnd(0.42, 0.52), y - h * 0.28],
    [x + w * 0.2, y - h * 0.14],
    [x - w * 0.2, y - h * 0.14],
    [x - w * rnd(0.42, 0.52), y - h * 0.28],
    [x + lean * 0.4 - w * rnd(0.55, 0.7), y - h * 0.52],
    [x + lean * 0.7 - w * rnd(0.38, 0.48), y - h * 0.77],
  ];
  return group(
    facet([[x - 1, y + 1], [x - 0.8, y - h * 0.22], [x + 0.8, y - h * 0.22], [x + 1, y + 1]], PAL.barkDark, false),
    facet(pts, tint, false),
    facet([pts[0], pts[8], pts[7], pts[6], [x, y - h * 0.15]], lit, false),
  );
}

// Architectural cutaway molding frame (solid dark-dressed limestone surround with subtle carved cornice,
// replacing pixelated checkerboard borders with crisp museum-grade stonework!).
function chamberFrame(x, y, w, h, { thick = 6, cornice = true, lintelTint = PAL.stoneMid, baseTint = PAL.stoneDk } = {}) {
  return group(
    // Subtle dark recessed mortar reveal
    facet(box(x - thick, y - thick, w + thick * 2, h + thick * 2), PAL.rockAbyss, false),
    // Continuous dressed stone surround
    facet(box(x - thick + 1, y - thick + 1, w + (thick - 1) * 2, thick - 1.5), baseTint, false),
    facet(box(x - thick + 1, y + h + 0.5, w + (thick - 1) * 2, thick - 1.5), PAL.rockFace, false),
    facet(box(x - thick + 1, y, thick - 1.5, h), baseTint, false),
    facet(box(x + w + 0.5, y, thick - 1.5, h), PAL.rockFace, false),
    // Lit stone cornice highlight along upper lintel & floor sill
    cornice && facet(box(x - thick - 1, y - thick, w + (thick + 1) * 2, 2.2), lintelTint, false),
    facet(box(x - 1, y + h + 0.5, w + 2, 1.8), PAL.stoneLt, false),
  );
}

// Fluted marble/stone column with carved plinth, shaft flutes, and classical capital.
function flutedColumn(x, yTop, yBot, w = 8, { lit = PAL.hallCream, mid = PAL.hallLit, shd = PAL.hallStone } = {}) {
  const hw = w * 0.5;
  return group(
    facet(box(x - hw * 1.48, yTop, w * 1.48, 4.2), mid, false),
    facet(box(x - hw * 1.24, yTop + 4.2, w * 1.24, 2.6), lit, false),
    facet(box(x - hw, yTop + 6.8, w, yBot - yTop - 12.8), mid, false),
    facet(box(x - hw, yTop + 6.8, w * 0.34, yBot - yTop - 12.8), lit, false),
    facet(box(x + hw * 0.22, yTop + 6.8, w * 0.34, yBot - yTop - 12.8), shd, false),
    pen([[x - hw * 0.15, yTop + 8], [x - hw * 0.15, yBot - 7]], 0.55, { tint: shd, curved: false }),
    facet(box(x - hw * 1.32, yBot - 6, w * 1.32, 2.8), lit, false),
    facet(box(x - hw * 1.54, yBot - 3.2, w * 1.54, 3.4), shd, false),
  );
}

// Warm chiaroscuro hanging palace lamp with soft downward light cone & organic glow core.
function palaceLamp(x, yCeiling, drop = 16, { coneW = 48, coneH = 74, tint = PAL.lampGold, core = PAL.lampCore, seed = 7 } = {}) {
  const ly = yCeiling + drop;
  const rx = 14 + (seed % 5) * 1.4;
  const ry = 10 + ((seed + 2) % 4) * 1.2;
  return group(
    pen([[x, yCeiling], [x, ly - 3]], 0.9, { tint: PAL.stoneMid, curved: false }),
    glow([[x - 5, ly], [x + 5, ly], [x + coneW * 0.52, ly + coneH], [x - coneW * 0.52, ly + coneH]], tint),
    glow(rough(ring(x, ly + 2, rx, ry, 10 + (seed % 5)), { amp: 0.7, seed: 300 + seed * 11, levels: 1 }), tint),
    facet([[x - 5.2, ly - 1], [x + 5.2, ly - 1], [x + 3.2, ly + 3], [x - 3.2, ly + 3]], PAL.lampAmber, false),
    facet(ring(x, ly - 1.5, 2.3, 1.8, 7 + (seed % 3)), core, true),
  );
}

// Sculpted living white statue silhouette (Claw Ch. 14: colossal white stone figure).
function livingStatue(x, y, scale = 1, { flip = false } = {}) {
  const s = scale * (flip ? -1 : 1);
  const pt = (dx, dy) => [x + dx * s, y + dy * scale];
  return group(
    shadow(ring(x, y + 1, 9.5 * scale, 2.6 * scale, 8)),
    facet(
      smooth(
        [
          pt(-5.5, 0), pt(-6.8, -18), pt(-8.6, -36), pt(-6, -48),
          pt(0, -52), pt(6.5, -47), pt(9.2, -33), pt(6.5, -16), pt(5.5, 0),
        ],
        8,
        true,
      ),
      PAL.stonePale,
      false,
    ),
    facet(
      smooth([pt(-5, 0), pt(-6, -18), pt(-7.5, -36), pt(-4.5, -47), pt(0.5, -50), pt(1.5, -24), pt(0.5, 0)], 8, true),
      PAL.blossomWhite,
      false,
    ),
    facet(ring(x + 0.5 * s, y - 56 * scale, 4.8 * scale, 6.2 * scale, 10), PAL.blossomWhite, true),
    facet(ribbon([pt(4.5, -42), pt(12, -37), pt(16.5, -39.5)], 3.8 * scale, 1.8 * scale), PAL.blossomWhite, false),
    pen([pt(-2, -42), pt(-3.5, -22), pt(-2.5, -2)], 0.7, { tint: PAL.marbleMid }),
    pen([pt(2.5, -40), pt(4, -20), pt(3, -2)], 0.65, { tint: PAL.marbleMid }),
  );
}

// Mirror-armored Praetorian silhouette (Claw Ch. 14: tall crested helmet, reflective crystal-glint armor).
function praetorian(x, y, { scale = 0.52, flip = false, spear = false, flame = false } = {}) {
  const s = scale * (flip ? -1 : 1);
  const pt = (dx, dy) => [x + dx * s, y + dy * scale];
  return group(
    facet([pt(-4, 0), pt(-5, -22), pt(-1, -22), pt(-1, 0)], PAL.marbleDk, false),
    facet([pt(1, 0), pt(1, -22), pt(5, -22), pt(4, 0)], PAL.marbleMid, false),
    facet([pt(-9, -46), pt(-12.5, -16), pt(-5, -16), pt(-4, -44)], PAL.rockDeep, false),
    facet([pt(-7, -46), pt(7, -46), pt(5.5, -21), pt(-5.5, -21)], PAL.marbleMid, false),
    facet([pt(-5, -45), pt(2, -45), pt(1, -23), pt(-4, -23)], PAL.mirrorFlash, false),
    facet(ring(x, y - 54 * scale, 4.4 * scale, 5.2 * scale, 8), PAL.stonePale, true),
    facet([pt(-4.5, -56), pt(4.5, -56), pt(3.5, -66), pt(-3.5, -66)], PAL.marbleLt, false),
    facet([pt(-2, -66), pt(2.5, -75), pt(7, -69), pt(3, -64)], PAL.glyphRed, false),
    spear && pen([pt(8, 0), pt(8, -78)], 1.3 * scale, { tint: PAL.stonePale, curved: false }),
    spear && facet([pt(6.2, -76), pt(8, -87), pt(9.8, -76)], PAL.mirrorFlash, false),
    flame && glow(ring(x + 8 * s, y - 82 * scale, 11 * scale, 13 * scale, 10), PAL.lampGold),
    flame && facet(P.flame(x + 8 * s, y - 77 * scale, 9 * scale, 14 * scale), PAL.lampCore, true),
  );
}

// Painterly multi-lobed twilight cloud wisp (smooth organic curls, zero triangular ramps!).
function twilightCloud(x, y, w, h, litTint, shdTint, seed = 9) {
  const rnd = dice(seed);
  const top = smooth(
    [
      [x, y],
      [x + w * 0.14, y - h * rnd(0.28, 0.44)],
      [x + w * 0.3, y - h * rnd(0.75, 1.05)],
      [x + w * 0.46, y - h * rnd(0.55, 0.78)],
      [x + w * 0.64, y - h * rnd(0.82, 1.12)],
      [x + w * 0.82, y - h * rnd(0.38, 0.56)],
      [x + w, y],
    ],
    9,
  );
  const bot = smooth(
    [
      [x + w, y],
      [x + w * 0.74, y + h * 0.16],
      [x + w * 0.44, y + h * 0.22],
      [x + w * 0.18, y + h * 0.14],
      [x, y],
    ],
    10,
  );
  return group(
    soft([...top, ...bot], shdTint),
    facet(
      smooth(
        [
          [x + w * 0.08, y - h * 0.05],
          [x + w * 0.3, y - h * 0.78],
          [x + w * 0.48, y - h * 0.52],
          [x + w * 0.64, y - h * 0.82],
          [x + w * 0.88, y - h * 0.12],
          [x + w * 0.52, y - h * 0.1],
        ],
        10,
        true,
      ),
      litTint,
      false,
    ),
  );
}

// Sculpted classical dressed minor figure (hooded/robed/gowned with real limbs and stance)
// so secondary figures match cast.js's portrait quality!
function sculptedFigure(x, y, { scale = 0.5, flip = false, robe = PAL.stoneMid, cloak = null, skin = PAL.hallLit, hair = PAL.rockAbyss, hold = null, stance = "stand" } = {}) {
  const s = scale * (flip ? -1 : 1);
  const pt = (dx, dy) => [x + dx * s, y + dy * scale];
  const lean = stance === "lunge" ? 8 : stance === "crouch" ? 4 : 0;
  const body = stance === "sit"
    ? [pt(-7, 0), pt(-8, -22), pt(-5, -34), pt(5, -34), pt(9, -18), pt(12, 0)]
    : [pt(-8, 0), pt(-6 + lean * 0.3, -24), pt(-6 + lean, -48), pt(6 + lean, -48), pt(7 + lean * 0.3, -22), pt(9, 0)];
  const headY = stance === "sit" ? -41 : -56;
  const headX = x + lean * s;
  return group(
    cloak && facet([pt(-10, -4), pt(-9 + lean, -48), pt(2 + lean, -48), pt(-2, -4)], cloak, false),
    facet(body, robe, false),
    facet([pt(-4 + lean, -46), pt(2 + lean, -46), pt(3, -4), pt(-4, -4)], shade(robe, 1.18), false),
    facet(ring(headX, y + headY * scale, 4.6 * scale, 5.4 * scale, 9), skin, true),
    facet(arc(headX, y + (headY - 1) * scale, 5.4 * scale, 5.6 * scale, 175, 365, 9), hair, false),
    hold === "blade" && pen([pt(6 + lean, -34), pt(28 + lean, -40)], 1.6 * scale, { tint: PAL.mirrorFlash, curved: false }),
    hold === "blade" && pen([pt(9 + lean, -38), pt(11 + lean, -31)], 1.3 * scale, { tint: PAL.lampGold, curved: false }),
    hold === "staff" && pen([pt(10, 0), pt(13, -64)], 1.8 * scale, { tint: PAL.barkMid, curved: false }),
  );
}

// Shared room bounds so every architectural module and passage stays geometrically locked together.
const ROOMS = {
  // Tier 1 (y = 300..406, leaving a generous 58u carved stone entablature below for Tier 2 titles!)
  greenChimes: { x: 46, y: 262, w: 138, h: 286 },
  pictureGallery: { x: 204, y: 300, w: 418, h: 106 },
  chamberPicture: { x: 642, y: 300, w: 192, h: 106 },
  wellOrchids: { x: 858, y: 292, w: 198, h: 124 },
  abscititious: { x: 1082, y: 312, w: 126, h: 98 },
  hypotherm: { x: 1226, y: 312, w: 126, h: 98 },
  // Tier 2 (y = 466..606)
  apotropaicLeft: { x: 204, y: 466, w: 150, h: 140 },
  antechamber: { x: 354, y: 470, w: 328, h: 136 },
  apotropaicRight: { x: 682, y: 466, w: 72, h: 140 },
  theclaMirror: { x: 776, y: 470, w: 120, h: 124 },
  secretHouse: { x: 918, y: 464, w: 190, h: 154 },
  archedLoggia: { x: 1134, y: 466, w: 218, h: 62 },
  pathOfAir: { x: 1126, y: 528, w: 230, h: 88 },
  // Tier 3 (y = 666..930)
  escapeStair: { x: 468, y: 606, w: 50, h: 92 },
  mirrorStore: { x: 58, y: 716, w: 106, h: 206 },
  chamberMirrors: { x: 168, y: 668, w: 484, h: 254 },
  hypogeumAmaranthine: { x: 694, y: 664, w: 672, h: 264 },
};

module.exports = {
  PAL,
  ROOMS,
  groundY,
  sculptedTree,
  poplar,
  chamberFrame,
  flutedColumn,
  palaceLamp,
  livingStatue,
  praetorian,
  twilightCloud,
  sculptedFigure,
};
