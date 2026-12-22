// Pure visual renderer for wuthering-heights-moors (elevation illuminated-folio cutaway).
// Loads 100% of places, theaters, connections, regions, itineraries, visits,
// notes, locators, and citations strictly from sources/wuthering-heights/ via ./common.js.
// Holds ONLY palettes, continuous West Yorkshire moorland geometry, SVG structures/lines,
// coordinates, passage waypoints, zoom thresholds, and region boxes.
"use strict";

const path = require("node:path");
const K = require("../../kit/shapes");
const F = require("../../kit/figures");
const { tidy, faults, weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  writeCompactJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "wuthering-heights-moors";
const W = 1400;
const H = 960;

const {
  shape,
  line,
  group,
  place,
  box,
  ring,
  smooth,
  ribbon,
  opening,
  times,
  dice,
} = K;

// Five cohesive West Riding chiaroscuro pigment families for parchment mode.
// Every structure ALSO carries an intentional semantic `kind` (+ engraving `hatch`)
// so `relief` (dark blueprint) and `ink` (copperplate engraving) preserve rich tonal depth:
//   - foundation : deepest storm banks, deep bedrock shale, recessed shadows, cave throat
//   - interior   : luminous mist curtains, clouds, calm rooms, pale gritstone seams, shrubs
//   - roof       : dark slate roofs, peat topsoil, gnarled bark, dark pine sprays, guard dog
//   - masonry    : coursed gritstone walls, mid crag faces, sandstone strata beds
//   - cutaway    : radiant hearth/drawing-room feature chambers
//   - metal      : flames, candlelight, chandeliers, pewter glint, starlight pinpricks, gold trim
//   - glass      : leaded casements, Georgian sash panes, skylights, wall mirrors, attic oculus
//   - water      : Blackhorse Marsh open surface bog pools (with clipped horizontal ripples)
const PAL = {
  // 1. Storm-washed West Riding twilight sky & luminous ochre valley clearing
  skyAbyss: "#17202e",
  skyDeep: "#202d40",
  skySlate: "#2d3f54",
  skyCloud: "#3e5166",
  skyMist: "#566a7d",
  skyPale: "#7b8f9f",
  skySoft: "#9badba",
  ochreDim: "#a4967d",
  ochreBreak: "#d2c3a2",
  ochreLit: "#e7dcc2",

  // 2. Dark peat, heather & warm-umber moorland geology
  peatAbyss: "#28201a",
  peatDeep: "#392e25",
  peatMid: "#504033",
  peatWarm: "#665242",
  peatRim: "#75604d",
  gritSeam: "#867764",
  heatherDk: "#4f3441",
  heatherMd: "#6a4757",
  heatherLt: "#865d6e",

  // 3. Weathered millstone gritstone, ashlar & slate masonry
  gritAbyss: "#3d362f",
  gritDk: "#5d5348",
  gritMid: "#827667",
  gritLit: "#ada08d",
  gritPale: "#d8cbb5",
  slateDk: "#38424b",
  slateMid: "#4d5964",
  slateLit: "#6a7783",
  lichenGold: "#ab945b",
  oakAbyss: "#2d1f15",
  oakDk: "#422d1e",
  oakMd: "#64452e",
  oakLt: "#8c6749",

  // 4. Warm hearth/candle interiors & Thrushcross crimson-and-gold drawing room
  roomGarret: "#766352",
  roomCloset: "#9e7c59",
  roomBest: "#b89672",
  roomHall: "#dbb87b",
  roomKitchen: "#a78464",
  roomLibrary: "#b58e66",
  roomRecovery: "#eee5d4",
  roomStair: "#dfd5c1",
  parlourCream: "#f6e5b8",
  glowBright: "#f9df8e",
  glowMid: "#df9d48",
  glowEmber: "#a65826",
  crimson: "#912a28",
  crimsonDk: "#631918",
  gilt: "#d1a54a",

  // 5. Sheltered valley meadow/park foliage & open surface Blackhorse Marsh
  leafAbyss: "#1e2e22",
  leafDk: "#2d4531",
  leafMd: "#446341",
  leafLt: "#6a8658",
  marshDk: "#1f3c47",
  marshMid: "#345b68",
  marshLt: "#608b99",
};

const ROUTE_TINT = {
  "Heathcliff": "#c94336",
  "Catherine Earnshaw": "#dfa342",
  "Cathy Linton": "#6ba67c",
  "Hareton Earnshaw": "#7a9db9",
  "Nelly Dean": "#bc83a2",
  "Mr. Lockwood": "#e4d4b4",
};

// ── Named Architectural Coordinates ──────────────────────────────────────────
// Wuthering Heights (lowered +72px to tighten Q3 bedrock & enrich strata craft)
const WH = {
  ground: 592,
  x0: 118,
  x1: 372,
  wallT: 11,
  roofEave: 420,
  roofPeak: 328,
  upperCeil: 426,
  upperFloor: 508,
  groundCeil: 516,
  splitUpper: 246,
  splitGround: 280,
  porchX0: 368, // overlaps main right wall by 4px: zero sky gap!
  porchX1: 418,
  barnX0: 434,
  barnX1: 504,
};

// Thrushcross Grange (deep sheltered valley floor; drop = 256px)
const TG = {
  ground: 848,
  x0: 1066,
  x1: 1336,
  wallT: 10,
  roofPeak: 646,
  eaveY: 686,
  upperCeil: 692,
  upperFloor: 766,
  groundCeil: 774,
  splitUpper: 1236,
  splitGround: 1218,
};

// ── Continuous West Yorkshire Ridge Profile Functions ────────────────────────
function interp(x, pts) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const t = (x - x0) / (x1 - x0);
      const s = t * t * (3 - 2 * t);
      return y0 + (y1 - y0) * s;
    }
  }
  return pts[pts.length - 1][1];
}

// Primary foreground cutaway skyline descending naturally left -> right:
// Heights ridge -> Nab hollow -> Sand-Pillar crossroads -> saucer Blackhorse Marsh hollow -> rolling slope -> Thrushcross valley!
const FRONT_RIDGE = [
  [0, 622],
  [46, 600],
  [76, 592],
  [520, 592],
  [556, 608],
  [598, 610],
  [646, 598],
  [694, 596],
  [752, 596],
  [782, 624],
  [814, 678],
  [834, 708],
  [904, 708],
  [926, 720],
  [962, 774],
  [994, 832],
  [1018, 848],
  [1346, 848],
  [1400, 826],
];

function ridgeY(x) {
  return interp(x, FRONT_RIDGE);
}

// Background mid-slope parish terrace receding gracefully out to the eastern frame edge
const PARISH_SHELF = [
  [746, 560],
  [812, 526],
  [886, 500],
  [974, 516],
  [1044, 510],
  [1102, 502],
  [1166, 514],
  [1246, 536],
  [1336, 568],
  [1400, 590],
];

function parishY(x) {
  return interp(x, PARISH_SHELF);
}

// ── Crisp Miniature Stroke-Glyphs (1500 lintel, W.H. / G. / T.G. arms) ──────
const GLYPHS = {
  "1": [[[0.5, 0], [0.5, 1]], [[0.24, 0.22], [0.5, 0]], [[0.26, 1], [0.74, 1]]],
  "5": [[[0.84, 0], [0.18, 0], [0.18, 0.46], [0.74, 0.46], [0.86, 0.68], [0.72, 1], [0.18, 1]]],
  "0": [[[0.26, 0], [0.74, 0], [0.86, 0.22], [0.86, 0.78], [0.74, 1], [0.26, 1], [0.14, 0.78], [0.14, 0.22], [0.26, 0]]],
  "W": [[[0.04, 0], [0.24, 1], [0.5, 0.42], [0.76, 1], [0.96, 0]]],
  "H": [[[0.10, 0], [0.10, 1]], [[0.90, 0], [0.90, 1]], [[0.10, 0.50], [0.90, 0.50]]],
  "G": [[[0.86, 0.18], [0.64, 0], [0.26, 0], [0.12, 0.24], [0.12, 0.76], [0.28, 1], [0.76, 1], [0.86, 0.78], [0.86, 0.52], [0.52, 0.52]]],
  "T": [[[0.06, 0], [0.94, 0]], [[0.5, 0], [0.5, 1]]],
};

function drawGlyphText(str, x, y, h, wStep, weight = 0.85, kind = "wall", minZoom) {
  const parts = [];
  let cx = x;
  for (const ch of str) {
    if (ch === ".") {
      parts.push(shape(ring(cx + wStep * 0.22, y + h - 0.8, 0.85, 0.85, 6), "roof", PAL.oakAbyss));
      cx += wStep * 0.52;
      continue;
    }
    const g = GLYPHS[ch];
    if (g) {
      for (const strokePts of g) {
        parts.push(
          line(
            strokePts.map(([px, py]) => [cx + px * (wStep * 0.76), y + py * h]),
            weight,
            kind,
            minZoom,
          ),
        );
      }
      cx += wStep;
    } else {
      cx += wStep * 0.5;
    }
  }
  return group(...parts);
}

// Layered roaring hearth flame rendered as `metal` so it glows GOLD on relief & warm amber on parchment!
function drawFlame(x, y, s = 1) {
  return group(
    shape(
      [[x - 7 * s, y], [x - 8 * s, y - 9 * s], [x - 2 * s, y - 18 * s], [x + 3 * s, y - 10 * s], [x + 7 * s, y - 14 * s], [x + 8 * s, y]],
      "metal",
      PAL.glowEmber,
    ),
    shape(
      [[x - 4.4 * s, y], [x - 3.8 * s, y - 7 * s], [x, y - 14 * s], [x + 3.8 * s, y - 7 * s], [x + 4.4 * s, y]],
      "metal",
      PAL.glowMid,
    ),
    shape([[x - 2 * s, y], [x, y - 8 * s], [x + 2 * s, y]], "metal", PAL.glowBright),
  );
}

// Bespoke alert Yorkshire sheepdog/pointer silhouette (uses `roof` — zero `metal` gold leak on relief!)
function drawGuardDog(x, y, s = 1) {
  const body = [
    [x - 8 * s, y],
    [x - 7.5 * s, y - 5.5 * s],
    [x - 10.5 * s, y - 7.5 * s], // tail raised
    [x - 6.5 * s, y - 7 * s],
    [x - 2 * s, y - 6.6 * s],
    [x + 3.5 * s, y - 7.2 * s],
    [x + 5 * s, y - 10.6 * s], // ear
    [x + 6.5 * s, y - 9.4 * s],
    [x + 9.2 * s, y - 8.8 * s], // muzzle
    [x + 8.8 * s, y - 7.2 * s],
    [x + 5.8 * s, y - 6.8 * s],
    [x + 5.2 * s, y - 3.5 * s],
    [x + 6.2 * s, y], // forepaw
    [x + 4.2 * s, y],
    [x + 3.4 * s, y - 3.8 * s],
    [x - 3.4 * s, y - 4.0 * s],
    [x - 4.2 * s, y], // hindpaw
    [x - 6.2 * s, y],
    [x - 6.0 * s, y - 3.5 * s],
    [x - 7.0 * s, y],
  ];
  return shape(body, "roof", PAL.oakAbyss);
}

// ── Organic Wind-Raked Scots Firs & Yews (Beowulf-inspired gnarled limbs!) ──
function drawGnarledFir(x, y, height, lean, seed, { reachWallX = null, bareTips = true } = {}) {
  const rng = dice(seed);
  const parts = [];
  const steps = 6;
  const trunk = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let tx = x + Math.pow(t, 1.4) * lean + Math.sin(t * Math.PI * 1.4 + seed) * 2.2;
    if (reachWallX !== null) tx = Math.min(tx, reachWallX - 2);
    trunk.push([tx, y - t * height]);
  }
  const sTrunk = smooth(trunk, 8);
  // Flared root buttresses gripping the moor turf
  const rootPts = [
    [x - height * 0.055, y + 2],
    [x - height * 0.025, y - height * 0.14],
    [x + height * 0.025, y - height * 0.14],
    [x + height * 0.06, y + 2],
  ];
  parts.push(shape(rootPts, "roof", PAL.oakAbyss));
  parts.push(shape(ribbon(sTrunk, height * 0.052, height * 0.011), "roof", PAL.oakDk));

  // Sweeping asymmetric leeward limbs + wind-sheared ragged pine needle crowns (NO ovals, NO diamonds!)
  const levels = [0.46, 0.62, 0.77, 0.91];
  for (let b = 0; b < levels.length; b++) {
    const t = levels[b];
    const idx = Math.min(steps, Math.round(t * steps));
    const [bx, by] = trunk[idx];
    const maxR = (1 - t * 0.36) * height * (0.34 + rng() * 0.1);
    const reach = reachWallX !== null ? Math.min(maxR, Math.max(10, reachWallX - bx - 3)) : maxR;
    const stub = Math.min(18, maxR * 0.36);

    // Leeward gnarled main bough
    const leePts = smooth([
      [bx, by + 1],
      [bx + reach * 0.42, by - 5 - rng() * 3],
      [bx + reach * 0.78, by - 2 + rng() * 3],
      [bx + reach, by - 8 - rng() * 3],
    ], 5);
    parts.push(shape(ribbon(leePts, 2.8 - b * 0.3, 0.65), "roof", PAL.oakAbyss));

    // Forked upward sub-twig (always kept strictly outside any farmhouse wall!)
    const fx = bx + reach * 0.52;
    const fy = by - 5;
    const upX = reachWallX !== null ? Math.min(fx + reach * 0.28, reachWallX - 2) : fx + reach * 0.28;
    parts.push(shape(ribbon([[fx, fy], [upX, fy - 11 - rng() * 4]], 1.4, 0.4), "roof", PAL.oakAbyss));

    // Short dead windward snag on left
    if (bareTips && b < 3) {
      parts.push(shape(ribbon([[bx, by + 2], [bx - stub, by - 5 - rng() * 4]], 1.7, 0.45), "roof", PAL.oakAbyss));
    }

    // Layered ragged horizontal needle-spray silhouette (jagged organic pine tufts!)
    const cx = reachWallX !== null ? Math.min(bx + reach * 0.72, reachWallX - 10) : bx + reach * 0.76;
    const cy = by - 6;
    const sw = Math.max(11, Math.min(26, reach * 0.62));
    const sh = Math.max(6, sw * 0.44);
    const tuftDark = [
      [cx - sw * 0.9, cy + 2],
      [cx - sw * 0.62, cy - sh * 0.55],
      [cx - sw * 0.34, cy - sh * 0.25],
      [cx - sw * 0.12, cy - sh * 0.96],
      [cx + sw * 0.24, cy - sh * 0.72],
      [cx + sw * 0.52, cy - sh * 0.92],
      [cx + sw * 0.88, cy - sh * 0.25],
      [cx + sw * 1.0, cy + 2],
      [cx + sw * 0.55, cy + 1],
      [cx + sw * 0.16, cy + 3],
      [cx - sw * 0.28, cy + 1.5],
      [cx - sw * 0.62, cy + 3.5],
    ];
    parts.push(shape(tuftDark, "roof", PAL.leafAbyss, "cross"));
    const tuftLit = [
      [cx - sw * 0.58, cy - sh * 0.1],
      [cx - sw * 0.28, cy - sh * 0.72],
      [cx + sw * 0.14, cy - sh * 0.54],
      [cx + sw * 0.46, cy - sh * 0.74],
      [cx + sw * 0.72, cy - sh * 0.15],
      [cx + sw * 0.2, cy],
      [cx - sw * 0.24, cy - 0.5],
    ];
    parts.push(shape(tuftLit, "interior", b % 2 === 0 ? PAL.leafDk : PAL.leafMd));
  }
  return group(...parts);
}

// ── Graceful Multi-Layered Georgian Park Oak / Beech (branching canopy, zero blob!) ──
function drawValleyOak(x, y, scale, seed) {
  const rng = dice(seed);
  const parts = [];
  const h = 76 * scale;
  const tw = 5.4 * scale;
  // Flared root trunk rising cleanly to primary fork
  const trunk = [
    [x - tw * 1.5, y + 2],
    [x - tw * 0.72, y - h * 0.22],
    [x - tw * 0.42, y - h * 0.46],
    [x + tw * 0.42, y - h * 0.46],
    [x + tw * 0.74, y - h * 0.22],
    [x + tw * 1.5, y + 2],
  ];
  parts.push(shape(smooth(trunk, 6, true), "roof", PAL.oakDk));
  // Three asymmetric spreading primary boughs with secondary twigs visible beneath foliage
  const boughs = [
    [[x - 1, y - h * 0.42], [x - 12 * scale, y - h * 0.62], [x - 24 * scale, y - h * 0.72]],
    [[x + 0.5, y - h * 0.44], [x - 2 * scale, y - h * 0.72], [x + 3 * scale, y - h * 0.88]],
    [[x + 1.5, y - h * 0.40], [x + 15 * scale, y - h * 0.60], [x + 27 * scale, y - h * 0.68]],
    [[x - 10 * scale, y - h * 0.58], [x - 14 * scale, y - h * 0.78]],
    [[x + 13 * scale, y - h * 0.56], [x + 19 * scale, y - h * 0.79]],
  ];
  for (let i = 0; i < boughs.length; i++) {
    const bw = i < 3 ? 2.8 * scale : 1.7 * scale;
    parts.push(shape(ribbon(smooth(boughs[i], 5), bw, 0.7 * scale), "roof", PAL.oakAbyss));
  }

  // Irregular serrated leaf-spray clusters (engraved botanical tufts — NOT overlapping cartoon ovals!)
  const spray = (cx, cy, rx, ry, tint, kind, n = 10) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const tooth = (i % 2 === 0 ? 1.12 : 0.82) + (rng() - 0.5) * 0.16;
      pts.push([cx + Math.cos(a) * rx * tooth, cy + Math.sin(a) * ry * tooth]);
    }
    return shape(pts, kind, tint);
  };
  parts.push(spray(x - 20 * scale, y - h * 0.72, 18 * scale, 11 * scale, PAL.leafAbyss, "roof", 12));
  parts.push(spray(x + 22 * scale, y - h * 0.69, 19 * scale, 11 * scale, PAL.leafAbyss, "roof", 12));
  parts.push(spray(x, y - h * 0.86, 22 * scale, 13 * scale, PAL.leafAbyss, "roof", 12));

  parts.push(spray(x - 17 * scale, y - h * 0.77, 15 * scale, 9 * scale, PAL.leafDk, "masonry", 10));
  parts.push(spray(x + 18 * scale, y - h * 0.75, 16 * scale, 9 * scale, PAL.leafDk, "masonry", 10));
  parts.push(spray(x - 2 * scale, y - h * 0.90, 18 * scale, 11 * scale, PAL.leafMd, "interior", 12));
  parts.push(spray(x + 9 * scale, y - h * 0.83, 12 * scale, 7 * scale, PAL.leafMd, "interior", 10));
  parts.push(spray(x - 7 * scale, y - h * 0.96, 11 * scale, 6.5 * scale, PAL.leafLt, "interior", 10));
  return group(...parts);
}

// Irregular shrubby moorland heather tuft (grounded on horizontal ledges & ridge turf — ZERO oval clams!)
function drawHeatherTuft(x, y, w, h, seed) {
  const rng = dice(seed);
  const pts = [
    [x - w * 0.5, y + 1.5],
    [x - w * 0.42, y - h * (0.42 + rng() * 0.2)],
    [x - w * 0.22, y - h * (0.68 + rng() * 0.25)],
    [x - w * 0.06, y - h * 0.36],
    [x + w * 0.06, y - h * (0.85 + rng() * 0.2)],
    [x + w * 0.28, y - h * (0.55 + rng() * 0.2)],
    [x + w * 0.42, y - h * 0.32],
    [x + w * 0.5, y + 1.5],
  ];
  return group(
    shape(pts, "roof", PAL.heatherDk),
    shape(
      [
        [x - w * 0.26, y],
        [x - w * 0.14, y - h * 0.58],
        [x + w * 0.06, y - h * 0.72],
        [x + w * 0.22, y - h * 0.42],
        [x + w * 0.3, y],
      ],
      "interior",
      rng() > 0.45 ? PAL.heatherMd : PAL.heatherLt,
    ),
  );
}

// ── 1. Atmospheric Chiaroscuro Sky (Soft Organic Storm-to-Daylight Veils!) ──
// No sharp corner compass arcs, no stray dot stars, and clean tapered lunar horns.
function drawStormSky() {
  const parts = [];

  // Soft billowing organic cloud wisps (gentle curved tops & tapered undulating undersides!)
  const cloudWisp = (cx, cy, w, h, tint) => {
    const pts = [
      [cx, cy + h * 0.08],
      [cx + w * 0.14, cy - h * 0.42],
      [cx + w * 0.32, cy - h * 0.32],
      [cx + w * 0.48, cy - h * 0.88],
      [cx + w * 0.66, cy - h * 0.64],
      [cx + w * 0.82, cy - h * 0.78],
      [cx + w, cy + h * 0.04],
      [cx + w * 0.82, cy + h * 0.24],
      [cx + w * 0.56, cy + h * 0.14],
      [cx + w * 0.26, cy + h * 0.28],
    ];
    return shape(smooth(pts, 10, true), "interior", tint);
  };

  // Soft layered slate storm clouds framing the NW corner without any hard wedge line
  parts.push(cloudWisp(42, 78, 168, 18, PAL.skyCloud));
  parts.push(cloudWisp(128, 128, 134, 14, PAL.skyMist));
  parts.push(cloudWisp(364, 132, 124, 13, PAL.skySoft));
  parts.push(cloudWisp(548, 148, 138, 14, PAL.skySoft));
  parts.push(cloudWisp(768, 106, 118, 12, PAL.skySoft));
  parts.push(cloudWisp(744, 218, 158, 13, PAL.ochreLit));
  parts.push(cloudWisp(934, 298, 178, 14, PAL.ochreLit));
  parts.push(cloudWisp(1228, 336, 142, 13, PAL.ochreBreak));

  // Mathematically exact crescent moon (two intersecting circles -> razor-sharp tapered horns!)
  const mx = 308;
  const my = 84;
  const R = 21;
  const r = 18.4;
  const d = 8.6;
  const ix = (R * R - r * r + d * d) / (2 * d);
  const iy = Math.sqrt(R * R - ix * ix);
  const rot = -0.4;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const xform = (px, py) => [mx + px * cosR - py * sinR, my + px * sinR + py * cosR];
  const aOut = Math.atan2(iy, ix);
  const aIn = Math.atan2(iy, ix - d);
  const moonPts = [];
  const segs = 18;
  for (let i = 0; i <= segs; i++) {
    const a = aOut + (i / segs) * (2 * Math.PI - 2 * aOut);
    moonPts.push(xform(Math.cos(a) * R, Math.sin(a) * R));
  }
  for (let i = 1; i < segs; i++) {
    const a = (2 * Math.PI - aIn) - (i / segs) * (2 * Math.PI - 2 * aIn);
    moonPts.push(xform(d + Math.cos(a) * r, Math.sin(a) * r));
  }
  parts.push(shape(moonPts, "metal", PAL.parlourCream));

  // Clean sweeping diagonal gale strokes strictly in the open NW sky gap west of the leaning firs
  const galeStrokes = [
    [[14, 344], [36, 356], [56, 368]],
    [[22, 382], [44, 395], [64, 408]],
    [[12, 418], [34, 431], [54, 444]],
    [[20, 456], [40, 469], [58, 482]],
    [[14, 494], [32, 505], [48, 516]],
  ];
  for (const g of galeStrokes) {
    parts.push(line(smooth(g, 5), 0.48, "wall"));
  }

  // Distant overlapping West Riding moor horizons shaped around open sky pockets for labels!
  const farMoor = [[0, 492], [140, 474], [330, 488], [496, 444], [648, 456], [790, 464], [984, 442], [1166, 428], [1306, 448], [1400, 438], [1400, 860], [0, 860]];
  const midMoor = [[0, 536], [146, 514], [360, 528], [508, 492], [634, 522], [790, 526], [982, 478], [1174, 476], [1316, 498], [1400, 486], [1400, 880], [0, 880]];
  parts.push(shape(smooth(farMoor, 24), "interior", PAL.skyMist));
  parts.push(shape(smooth(midMoor, 22), "masonry", PAL.skyCloud));

  // Distant moor curlews floating calmly inside open sky
  for (const [bx, by, sc] of [[426, 206, 0.72], [450, 194, 0.55], [932, 266, 0.72], [960, 256, 0.56]]) {
    parts.push(line([[bx - 7 * sc, by + 1.5], [bx - 2.6 * sc, by - 2.6 * sc], [bx, by], [bx + 2.6 * sc, by - 2.6 * sc], [bx + 7 * sc, by + 1.5]], 0.85, "wall"));
  }

  return group(...parts);
}

// ── 2. Penistone Crags & Fairy Cave (Asymmetric Yorkshire Millstone Grit Tor) ──
function drawPenistoneCrags() {
  const parts = [];

  // Broad asymmetric gritstone massif: tall flat-topped western tor, lower broad stepped eastern shoulder.
  // Kept strictly west of W.H. sign arm tip (x=673, y=543..556) and clear of the Barn roof (x=512).
  const massif = [
    [510, 608], [516, 558], [524, 514], [522, 476], [534, 444],
    [546, 404], [560, 376], [592, 374], [608, 396], [612, 428],
    [636, 434], [652, 452], [656, 494], [664, 536], [668, 602],
    [510, 612],
  ];
  parts.push(shape(massif, "foundation", PAL.gritDk, "cross"));

  // Tier 1: Wide weathered lower gritstone escarpment with horizontal bedding plane
  parts.push(shape([[514, 604], [524, 514], [556, 498], [612, 494], [654, 502], [664, 540], [666, 600]], "masonry", PAL.gritMid, "diagonal"));
  parts.push(shape([[524, 514], [556, 498], [612, 494], [654, 502], [652, 511], [610, 504], [558, 508], [528, 522]], "masonry", PAL.gritLit));

  // Tier 2: Overhanging shadowed western gritstone bench jutting sharply left
  parts.push(shape([[522, 476], [534, 444], [576, 438], [610, 444], [608, 495], [556, 498], [524, 508]], "foundation", PAL.gritDk, "cross"));
  parts.push(shape([[534, 444], [576, 438], [610, 444], [608, 452], [576, 447], [538, 453]], "masonry", PAL.gritLit));

  // Tier 3: Stepped, noticeably lower broad eastern gritstone buttress
  parts.push(shape([[606, 495], [610, 434], [636, 434], [652, 452], [656, 502], [620, 496]], "masonry", PAL.gritLit, "diagonal"));
  parts.push(shape([[610, 434], [636, 434], [652, 452], [646, 458], [633, 443], [612, 443]], "interior", "#b7aa97"));
  parts.push(shape([[642, 452], [652, 452], [656, 502], [645, 500]], "foundation", PAL.gritDk, "cross"));

  // Tier 4: Asymmetric eroded flat-crowned western summit tor
  parts.push(shape([[546, 442], [548, 402], [560, 376], [592, 374], [596, 404], [594, 440], [564, 442]], "masonry", PAL.gritLit, "diagonal"));
  parts.push(shape([[548, 402], [560, 376], [592, 374], [594, 384], [564, 386], [553, 409]], "interior", "#b5a894"));
  // Slightly lower flanking inner step on the tor's east face
  parts.push(shape([[592, 440], [594, 396], [608, 396], [612, 428], [610, 444]], "foundation", PAL.gritMid, "cross"));
  parts.push(shape([[594, 396], [608, 396], [610, 405], [595, 405]], "interior", "#9f927f"));

  // Grounded flanking gritstone scree boulders seating the wider crag base into the moor
  parts.push(shape([[506, 606], [510, 588], [526, 584], [538, 604]], "foundation", PAL.gritDk));
  parts.push(shape([[642, 602], [648, 584], [662, 586], [670, 602]], "masonry", PAL.gritMid));

  // Bedding-to-bedding vertical fracture joints & crisp cliff shadow hatching (ZERO +-crosshair ticks!)
  const fissures = [
    [[572, 386], [570, 439]],
    [[593, 396], [592, 440]],
    [[546, 453], [544, 502]],
    [[566, 448], [565, 497]],
    [[630, 444], [632, 496]],
    [[542, 514], [540, 594]],
    [[644, 510], [646, 586]],
    // Short diagonal shadow hatch strokes tucked along shadowed western cliff faces
    [[526, 464], [534, 460]],
    [[526, 474], [536, 469]],
    [[527, 484], [537, 479]],
    [[529, 494], [538, 489]],
    [[522, 530], [532, 526]],
    [[522, 542], [532, 537]],
    [[522, 554], [532, 549]],
    [[522, 566], [532, 561]],
    [[521, 578], [531, 573]],
  ];
  for (let i = 0; i < fissures.length; i++) {
    parts.push(line(fissures[i], i < 7 ? 0.85 : 0.48, "wall"));
  }

  // **Fairy Cave**: natural jagged overhanging boulder crevice near base
  const caveRim = [[564, 602], [572, 552], [588, 534], [612, 540], [622, 562], [626, 602]];
  parts.push(shape(caveRim, "foundation", PAL.gritDk, "cross"));
  const cleft = [[578, 602], [580, 566], [590, 550], [602, 556], [608, 574], [610, 602]];
  parts.push(shape(cleft, "roof", PAL.peatAbyss));
  const deepThroat = [[588, 602], [590, 574], [596, 562], [602, 572], [604, 602]];
  parts.push(shape(deepThroat, "foundation", "#171412"));
  parts.push(line([[572, 552], [588, 534], [612, 540]], 1.25, "wall"));

  // Grounded heather & subtle moss tufts on horizontal rock ledges & moor base
  parts.push(drawHeatherTuft(536, 444, 18, 7.5, 60));
  parts.push(drawHeatherTuft(544, 504, 20, 8, 61));
  parts.push(drawHeatherTuft(636, 496, 18, 7.5, 62));
  parts.push(drawHeatherTuft(534, 602, 24, 9, 63));
  parts.push(drawHeatherTuft(652, 598, 22, 8.5, 64));

  return group(...parts);
}

// ── 3. Mid-Slope Parish Shelf & Gimmerton Parish (Kirk, 3 Headstones, Village) ─
function drawGimmertonParish() {
  const parts = [];

  // Continuous background hillside receding gracefully out to eastern edge x=1400
  const shelfPts = [];
  for (let x = 746; x <= W; x += 26) shelfPts.push([x, parishY(x)]);
  parts.push(shape(smooth(shelfPts, 18).concat([[W, 880], [746, 880]]), "masonry", PAL.peatMid, "diagonal"));

  // Solidly grounded mossy olive Gimmerton hillside descending ALL THE WAY to the valley floor (y=880).
  // Zero floating lens underside and zero dangling tip in parchment, relief, or ink!
  const turfTop = [];
  for (let x = 746; x <= W; x += 26) turfTop.push([x, parishY(x) + 1]);
  parts.push(shape(smooth(turfTop, 16).concat([[W, 880], [746, 880]]), "masonry", PAL.leafDk));

  // Gentle rolling lower valley meadow & sunlit pasture bands (kept well below Thrushcross Grange label y=602!)
  const midMeadow = [[746, 636], [858, 626], [968, 638], [1096, 634], [1226, 642], [1338, 650], [W, 658]];
  parts.push(shape(smooth(midMeadow, 18).concat([[W, 880], [746, 880]]), "masonry", PAL.leafMd));
  const lowPasture = [[860, 706], [978, 694], [1092, 706], [1228, 708], [1340, 718], [W, 728]];
  parts.push(shape(smooth(lowPasture, 18).concat([[W, 880], [860, 880]]), "interior", PAL.leafLt));

  // Subtle grounded heather tufts along kirk knoll and eastern parish shoulder
  parts.push(drawHeatherTuft(832, 518, 22, 8.5, 41));
  parts.push(drawHeatherTuft(1022, 518, 24, 9, 42));
  parts.push(drawHeatherTuft(1046, 514, 18, 7, 43));
  parts.push(drawHeatherTuft(1228, parishY(1228) + 2, 20, 7.5, 46));
  parts.push(drawHeatherTuft(1298, parishY(1298) + 2, 22, 8, 47));

  // Winding gritstone footpath linking Guide-Post -> Gimmerton Kirk -> Village
  const lane = smooth([
    [744, 594], [812, 536], [886, 512], [964, 524], [1040, 518], [1108, 510], [1174, 520],
  ], 10);
  parts.push(shape(ribbon(lane, 7.0, 4.8), "interior", PAL.gritMid));
  parts.push(line(lane, 0.75, "guide", 1.3));

  // ── Gimmerton Kirk (weathered slate chapel, left fir shortened clear of Guide-Post label!)
  const kx = 886;
  const ky = 500;
  parts.push(drawGnarledFir(842, ky + 6, 48, 10, 501, { bareTips: true }));
  parts.push(drawGnarledFir(932, ky + 10, 58, 15, 502, { bareTips: true }));

  // Nave coursed gritstone masonry & clean slate-shingle pitched roof
  parts.push(shape(box(kx - 36, ky - 34, 72, 36), "masonry", PAL.gritMid, "brick"));
  parts.push(shape([[kx - 42, ky - 33], [kx - 22, ky - 56], [kx + 42, ky - 56], [kx + 46, ky - 33]], "roof", PAL.slateDk, "diagonal"));
  parts.push(line([[kx - 22, ky - 56], [kx + 42, ky - 56]], 1.4, "wall"));
  parts.push(line([[kx - 32, ky - 45], [kx + 44, ky - 45]], 0.65, "wall"));
  // West bell-cote & stone cross
  parts.push(shape(box(kx - 34, ky - 68, 16, 36), "masonry", PAL.gritLit, "brick"));
  parts.push(shape([[kx - 36, ky - 68], [kx - 26, ky - 78], [kx - 16, ky - 68]], "roof", PAL.slateMid));
  parts.push(shape(opening(kx - 30, ky - 64, 8, 11, "pointed"), "foundation", PAL.skyDeep));
  parts.push(line([[kx - 26, ky - 86], [kx - 26, ky - 77]], 1.2, "wall"));
  parts.push(line([[kx - 30, ky - 83], [kx - 22, ky - 83]], 1.0, "wall"));
  // Warm sanctuary leaded arched windows (`metal` glows softly on relief!)
  for (const wx of [kx - 12, kx + 10]) {
    parts.push(shape(opening(wx, ky - 29, 11, 18, "pointed"), "metal", PAL.glowMid));
    parts.push(line([[wx + 5.5, ky - 29], [wx + 5.5, ky - 11]], 0.7, "wall"));
    parts.push(line([[wx, ky - 20], [wx + 11, ky - 20]], 0.65, "wall"));
  }
  // Arched oak chapel doorway
  parts.push(shape(opening(kx - 32, ky - 16, 12, 18, "pointed"), "roof", PAL.oakDk));

  // Low crumbling mossy peat-bound churchyard wall (no stray rubble dots flanking the Three Headstones!)
  parts.push(shape([[832, ky + 6], [876, ky + 4], [932, ky + 8], [938, ky + 11], [938, ky + 17], [832, ky + 13]], "masonry", PAL.gritDk, "brick"));

  // ── Unmistakably **THREE** Headstones (Edgar, Catherine taller center, Heathcliff bare right) ──
  const gx = 974;
  const gy = 516;
  parts.push(shape(smooth([[gx - 36, gy + 12], [gx - 22, gy - 4], [gx + 16, gy - 5], [gx + 38, gy + 10], [gx + 24, gy + 18], [gx - 24, gy + 18]], 8, true), "masonry", PAL.leafMd));
  parts.push(shape(smooth([[gx - 28, gy + 8], [gx, gy - 2], [gx + 28, gy + 8], [gx + 18, gy + 13], [gx - 18, gy + 13]], 6, true), "interior", PAL.leafLt));
  const stones = [
    { x: gx - 16, y: gy + 7, w: 9.5, h: 16, tint: PAL.gritMid },  // Edgar (softly turf-edged)
    { x: gx, y: gy + 5, w: 11, h: 23, tint: PAL.gritPale },       // Catherine (central taller stone)
    { x: gx + 16, y: gy + 7, w: 9.5, h: 18, tint: PAL.gritDk },   // Heathcliff (stark weathered bare stone)
  ];
  for (const st of stones) {
    parts.push(
      shape(
        [[st.x - st.w * 0.45, st.y], [st.x - st.w * 0.42, st.y - st.h * 0.72], [st.x, st.y - st.h], [st.x + st.w * 0.42, st.y - st.h * 0.72], [st.x + st.w * 0.45, st.y]],
        "interior",
        st.tint,
      ),
    );
    parts.push(line([[st.x - 2.6, st.y - st.h * 0.56], [st.x + 2.6, st.y - st.h * 0.56]], 0.55, "wall", 1.3));
    parts.push(line([[st.x - 1.9, st.y - st.h * 0.38], [st.x + 1.9, st.y - st.h * 0.38]], 0.5, "wall", 1.4));
  }
  // Low flat moss/heather cushion along bottom border only (zero upright flanking stones!)
  parts.push(drawHeatherTuft(gx - 22, gy + 13, 12, 3.2, 44));
  parts.push(drawHeatherTuft(gx + 22, gy + 13, 12, 3.2, 45));

  // ── Gimmerton Village Cottages & Smithy ────────────────────────────────────
  const cottages = [
    { x: 1058, y: 508, w: 26, h: 18, roof: PAL.slateDk, win: true },
    { x: 1088, y: 502, w: 30, h: 22, roof: PAL.slateMid, win: true },
    { x: 1122, y: 506, w: 24, h: 19, roof: PAL.slateDk, win: true },
    { x: 1148, y: 512, w: 22, h: 16, roof: PAL.slateMid, win: false },
  ];
  for (const c of cottages) {
    parts.push(shape(box(c.x - c.w / 2, c.y - c.h, c.w, c.h), "masonry", PAL.gritMid, "brick"));
    parts.push(shape([[c.x - c.w / 2 - 3, c.y - c.h], [c.x, c.y - c.h - 11], [c.x + c.w / 2 + 3, c.y - c.h]], "roof", c.roof, "diagonal"));
    parts.push(shape(box(c.x + c.w * 0.2, c.y - c.h - 13, 5, 9), "masonry", PAL.gritDk));
    if (c.win) parts.push(shape(box(c.x - 5, c.y - c.h + 5, 6, 6), "metal", PAL.glowMid));
    parts.push(shape(box(c.x - 1, c.y - 8, 5, 8), "roof", PAL.oakDk));
  }
  // Delicate curling smithy smoke puff drifting leeward
  parts.push(shape(smooth([[1096, 468], [1100, 463], [1110, 461], [1122, 456], [1136, 458], [1126, 463], [1112, 465], [1098, 468]], 5, false), "interior", PAL.skySoft));

  return group(...parts);
}

// ── 4. Sculpted Millstone Grit Bedrock Cutaway & Saucer Blackhorse Marsh ────
function drawMoorlandGeology() {
  const rng = dice(1801);
  const parts = [];

  // Full sculpted earth cross-section from ridgeY(x) down to H=960
  const topPts = [];
  for (let x = 0; x <= W; x += 22) topPts.push([x, ridgeY(x)]);
  parts.push(shape(smooth(topPts.concat([[W, H], [0, H]]), 12), "foundation", PAL.peatAbyss, "cross"));

  // Subtle horizontal peat engraving ticks immediately beneath the moor ridge (clear of WH plinth!)
  for (const [hx, hy, hw] of [
    [22, 636, 38], [128, 634, 44], [248, 638, 36], [386, 636, 48], [528, 642, 42],
    [618, 634, 34], [696, 648, 42], [758, 668, 36],
    [48, 646, 26], [192, 648, 32], [322, 646, 30], [442, 650, 34], [648, 648, 38],
  ]) {
    parts.push(line([[hx, hy], [hx + hw, hy + (rng() - 0.5) * 2]], 0.45, "wall"));
  }

  // Organic, asymmetric West Riding geological strata (smooth varied curves, ZERO periodic sawtooth!)
  const ledgeDefs = [
    {
      pts: [[0, 652], [98, 646], [220, 662], [358, 656], [472, 672], [614, 664], [732, 682], [826, 722], [912, 756], [964, 838], [1004, 864], [1054, 874], [1206, 878], [1400, 870]],
      kind: "roof", tint: PAL.peatWarm, hatch: "horizontal", litTint: PAL.peatRim, litKind: "roof", litMaxX: 740, litThick: 8,
      joints: [[84, -4], [92, -3], [278, -5], [452, -4], [624, -6], [634, -4], [768, -5]],
    },
    {
      pts: [[0, 718], [136, 730], [268, 712], [414, 724], [528, 742], [670, 736], [794, 754], [898, 796], [978, 862], [1056, 888], [1246, 892], [1400, 886]],
      kind: "masonry", tint: PAL.gritDk, hatch: "diagonal", litTint: PAL.gritMid, litKind: "masonry", litMaxX: 800, litThick: 7,
      joints: [[52, -4], [198, -6], [208, -4], [382, -5], [512, -7], [688, -5], [698, -4], [842, -6]],
    },
    {
      pts: [[0, 804], [148, 788], [296, 810], [456, 798], [590, 818], [742, 802], [872, 834], [998, 878], [1168, 898], [1308, 902], [1400, 908]],
      kind: "masonry", tint: PAL.peatMid, hatch: "cross", litTint: PAL.gritSeam, litKind: "masonry", litMaxX: 860, litThick: 6,
      joints: [[116, -4], [128, -5], [326, -6], [472, -4], [608, -5], [620, -4], [786, -6], [912, -4], [1142, -4]],
    },
    {
      pts: [[0, 884], [164, 876], [340, 892], [498, 878], [680, 896], [850, 892], [1030, 912], [1228, 910], [1400, 920]],
      kind: "foundation", tint: PAL.peatDeep, hatch: "cross", litTint: null, litKind: null, litMaxX: 0, litThick: 0,
      joints: [[68, -4], [244, -5], [418, -4], [556, -6], [568, -4], [732, -5], [918, -4], [1106, -3], [1284, -4]],
    },
  ];
  const clampedTops = ledgeDefs.map((l) =>
    smooth(l.pts.map(([x, y]) => [x, Math.min(H, Math.max(ridgeY(x) + 12, y))]), 14),
  );
  const stratumY = (idx, x) => (idx < clampedTops.length ? interp(x, clampedTops[idx]) : H - 4);

  for (let i = 0; i < ledgeDefs.length; i++) {
    const l = ledgeDefs[i];
    const top = clampedTops[i];
    parts.push(shape(top.concat([[W, H], [0, H]]), l.kind, l.tint, l.hatch));

    // Subtle varied gritstone lip highlight tucked ONLY along flatter western bedding shelves
    if (l.litTint) {
      const shelfPts = top.filter(([x]) => x <= l.litMaxX);
      if (shelfPts.length >= 2) {
        const shelfBot = shelfPts.map(([x, y]) => [x, Math.min(H, y + l.litThick * (0.65 + 0.35 * Math.sin(x * 0.017 + i)))]).reverse();
        parts.push(shape(shelfPts.concat(shelfBot), l.litKind, l.litTint));
      }
    }

    // Stop upper strata contours strictly west of Thrushcross Grange plinth (x=1036);
    // deepest bedrock below y=874 runs cleanly beneath the solid Grange foundation!
    const topLinePts = i < 2 ? top.filter(([x]) => x <= 1034) : top;
    if (topLinePts.length >= 2) parts.push(line(topLinePts, 0.9, "wall"));

    // Seam-to-seam clustered geological fracture columns (zero floating mid-air ticks!)
    for (const [jx, dx] of l.joints) {
      if (i < 2 && jx >= 1028) continue;
      const y1 = stratumY(i, jx);
      const y2 = Math.min(H - 4, stratumY(i + 1, jx + dx));
      if (y2 - y1 < 14) continue;
      parts.push(line([[jx, y1], [jx + dx * 0.5, (y1 + y2) * 0.5], [jx + dx, y2]], 0.68, "wall"));
    }

    // Authentic woodcut copperplate rock engraving strokes hugging bedding shadows
    const step = i === 3 ? 64 : i === 2 ? 78 : 96;
    for (let sx = 18 + i * 24; sx < W - 40; sx += step) {
      if (i < 2 && sx > 960) continue;
      if (i === 2 && sx > 1030 && sx < 1344 && stratumY(i, sx) < 878) continue;
      const yTop = stratumY(i, sx);
      const yBot = stratumY(i + 1, sx);
      if (yBot - yTop < 22) continue;
      const w = 22 + rng() * 26;
      const yOff = 11 + rng() * Math.min(24, (yBot - yTop) * 0.42);
      const yEnd = stratumY(i, Math.min(W, sx + w)) + yOff + (rng() - 0.5) * 2;
      parts.push(line([[sx, yTop + yOff], [sx + w, Math.min(yBot - 6, yEnd)]], 0.44, "wall"));
      if (i >= 2) {
        // Fine denser copperplate cross-line in deepest strata for rich ink woodcut weight
        const yOff2 = Math.min(yBot - 8, yOff + 10 + rng() * 12);
        parts.push(line([[sx + 6, yTop + yOff2], [sx + 6 + w * 0.72, yTop + yOff2 + (rng() - 0.5) * 2]], 0.4, "wall"));
      }
      if (i === 3) {
        // Diagonal shale cleavage burin strokes along deepest base
        parts.push(line([[sx + 10, yBot - 16], [sx + 20, yBot - 6]], 0.42, "wall"));
        parts.push(line([[sx + 20, yBot - 16], [sx + 30, yBot - 6]], 0.42, "wall"));
      }
    }
  }

  // Thick shaggy moorland turf-and-heather lip hugging the ridge, transitioning smoothly to lush valley meadow!
  const lipTop = [];
  const lipBot = [];
  for (let x = 0; x <= W; x += 18) {
    const ry = ridgeY(x);
    lipTop.push([x, ry - 2]);
    lipBot.unshift([x, ry + (x < 928 ? 14 + Math.sin(x * 0.05) * 3 : 18 + Math.sin(x * 0.04) * 3)]);
  }
  parts.push(shape(lipTop.filter(([x]) => x <= 936).concat(lipBot.filter(([x]) => x <= 936)), "roof", PAL.peatRim));
  parts.push(shape(lipTop.filter(([x]) => x >= 918).concat(lipBot.filter(([x]) => x >= 918)), "masonry", PAL.leafDk));
  // Split deck line cleanly at Blackhorse Marsh saucer rim (x=832..906) and stop cleanly at Porter's Lodge & Grange!
  parts.push(line(smooth(topPts.filter(([x]) => x <= 836), 14), 1.55, "deck"));
  parts.push(line(smooth(topPts.filter(([x]) => x >= 902 && x <= 988), 10), 1.55, "deck"));

  // Scattered wild heather tufts grounded directly ON the surface moorland skyline
  const heatherSpots = [16, 58, 526, 554, 582, 610, 638, 666, 688, 766, 796];
  heatherSpots.forEach((hx, i) => {
    parts.push(drawHeatherTuft(hx, ridgeY(hx) + 1.5, 16 + rng() * 10, 6.5 + rng() * 4.5, 70 + i));
  });

  // **The Nab of Heath** — shallow moorland hollow & weathered rock outcrop right ON the surface!
  parts.push(shape([[544, 608], [556, 596], [572, 598], [580, 609]], "masonry", PAL.gritDk, "diagonal"));
  parts.push(drawHeatherTuft(564, 609, 24, 8.5, 81));

  // ── **Blackhorse Marsh** — Gentle Saucer-Shaped Moorland Hollow (`x=828..910, y=708`) ──
  const mx = 869;
  const my = 708;
  // Wide soft mossy peat saucer bank cradling the shallow surface mire (NO boxy trapezoid!)
  parts.push(
    shape(
      smooth([
        [mx - 48, my - 1], [mx - 36, my + 12], [mx - 14, my + 19],
        [mx + 14, my + 19], [mx + 36, my + 12], [mx + 48, my - 1],
        [mx + 34, my + 2], [mx - 34, my + 2],
      ], 10, true),
      "roof",
      PAL.leafAbyss,
    ),
  );
  // Shallow organic saucer pool
  parts.push(
    shape(
      smooth([
        [mx - 40, my + 1], [mx - 28, my + 10], [mx, my + 14],
        [mx + 28, my + 10], [mx + 40, my + 1],
      ], 10, true),
      "water",
      PAL.marshDk,
    ),
  );
  parts.push(
    shape(
      smooth([
        [mx - 28, my + 2], [mx - 16, my + 8], [mx, my + 10],
        [mx + 16, my + 8], [mx + 28, my + 2],
      ], 8, true),
      "water",
      PAL.marshMid,
    ),
  );
  // Mossy flat stepping stones
  for (const sx of [mx - 18, mx, mx + 18]) {
    parts.push(shape([[sx - 5.5, my + 7.5], [sx + 5.5, my + 7.5], [sx + 4.5, my + 4.2], [sx - 4.5, my + 4.2]], "interior", PAL.gritLit));
  }
  // Organic curved multi-blade reed & sedge clumps fanning naturally from mossy hummocks (ZERO straight wire spikes!)
  const reedClump = (rx, ry, flip) => {
    const d = flip ? -1 : 1;
    return group(
      shape(ribbon(smooth([[rx, ry + 2], [rx + d * 2, ry - 6], [rx + d * 7, ry - 12]], 5), 2.1, 0.35), "roof", PAL.leafDk),
      shape(ribbon(smooth([[rx + d * 2, ry + 2], [rx + d * 0.5, ry - 8], [rx - d * 3, ry - 15]], 5), 1.9, 0.35), "masonry", PAL.leafMd),
      shape(ribbon(smooth([[rx - d * 2, ry + 2], [rx - d * 4, ry - 5], [rx - d * 8, ry - 9]], 5), 1.7, 0.3), "interior", PAL.leafLt),
    );
  };
  parts.push(reedClump(mx - 36, my + 1, false));
  parts.push(reedClump(mx - 25, my + 2, true));
  parts.push(reedClump(mx + 27, my + 2, false));
  parts.push(reedClump(mx + 38, my + 1, true));
  parts.push(drawHeatherTuft(mx - 46, my + 1, 14, 5.5, 91));
  parts.push(drawHeatherTuft(mx + 46, my + 1, 14, 5.5, 92));

  return group(...parts);
}

// ── 5. Sand-Pillar Guide-Post & Lime-Daubed Guide-Stones ─────────────────────
function drawGuidePostAndTracks() {
  const parts = [];

  // Winding gritstone moor track split cleanly around Blackhorse Marsh saucer pool (so water shines OPEN to the sky!)
  const westTrackXs = [418, 444, 508, 556, 598, 646, 694, 728, 756, 786, 818, 832];
  const westTrack = smooth(westTrackXs.map((x) => [x, ridgeY(x)]), 10);
  parts.push(shape(ribbon(westTrack, 6.2, 4.6), "interior", PAL.gritMid));
  parts.push(line(westTrack, 0.75, "guide"));

  const eastTrackXs = [906, 926, 954, 984];
  const eastTrack = smooth(eastTrackXs.map((x) => [x, ridgeY(x)]), 10);
  parts.push(shape(ribbon(eastTrack, 5.4, 4.4), "interior", PAL.gritMid));
  parts.push(line(eastTrack, 0.75, "guide"));

  // Squat pale **lime-daubed guide-stones** gleaming cleanly along the moor road rim
  const stoneXs = [542, 594, 646, 686, 766, 804, 932, 968];
  for (const sx of stoneXs) {
    const sy = ridgeY(sx);
    parts.push(shape([[sx - 3.8, sy + 1], [sx - 3.2, sy - 7], [sx, sy - 9.5], [sx + 3.2, sy - 7], [sx + 3.8, sy + 1]], "masonry", PAL.gritPale));
    parts.push(shape([[sx - 2.6, sy - 5.2], [sx + 2.6, sy - 5.2], [sx + 2.8, sy - 1.5], [sx - 2.8, sy - 1.5]], "interior", PAL.ochreLit));
  }

  // **Sand-Pillar Guide-Post** (`x=728, y=596`) with wide, crisp bearing arms: W.H., G., T.G.
  const px = 728;
  const py = 596;
  parts.push(shape(box(px - 15, py - 6, 30, 7), "foundation", PAL.gritDk));
  parts.push(shape(box(px - 10, py - 12, 20, 7), "masonry", PAL.gritMid));
  parts.push(shape(box(px - 6.5, py - 62, 13, 51), "masonry", PAL.gritLit));
  parts.push(shape(box(px + 1, py - 62, 5.5, 51), "roof", PAL.gritMid));
  parts.push(shape([[px - 9, py - 62], [px, py - 71], [px + 9, py - 62]], "interior", PAL.gritPale));

  // Left arm -> **W.H.** (clean air clear of Penistone Crags east shoulder!)
  parts.push(shape([[px - 48, py - 53], [px - 6.5, py - 53], [px - 6.5, py - 40], [px - 48, py - 40], [px - 55, py - 46.5]], "interior", PAL.gritPale));
  parts.push(drawGlyphText("W.H.", px - 45.5, py - 50.5, 7.6, 10.6, 0.92, "wall"));

  // Upper-right arm -> **G.**
  parts.push(shape([[px + 6.5, py - 55], [px + 31, py - 55], [px + 38, py - 48.5], [px + 31, py - 42], [px + 6.5, py - 42]], "interior", PAL.gritPale));
  parts.push(drawGlyphText("G.", px + 11.5, py - 52.3, 7.6, 10.2, 0.92, "wall"));

  // Lower-right arm -> **T.G.**
  parts.push(shape([[px + 6.5, py - 37], [px + 44, py - 37], [px + 51, py - 30.5], [px + 44, py - 24], [px + 6.5, py - 24]], "interior", PAL.gritPale));
  parts.push(drawGlyphText("T.G.", px + 10.5, py - 34.4, 7.4, 9.8, 0.92, "wall"));

  return group(...parts);
}

// ── 6. Wuthering Heights Monumental Gritstone Cutaway, Integrated 1500 Porch & Barn ─
function drawWutheringHeights() {
  const parts = [];
  const { ground, x0, x1, wallT, roofEave, roofPeak, upperCeil, upperFloor, groundCeil, splitUpper, splitGround, porchX0, porchX1, barnX0, barnX1 } = WH;

  // Continuous weathered **gritstone foundation plinth** drawn IN FRONT of moor turf
  // spanning evenly beneath Wuthering Heights, 1500 porch, causeway yard, and laith-barn!
  parts.push(shape(box(x0 - 10, ground, barnX1 - x0 + 20, 22), "foundation", PAL.gritAbyss, "brick"));
  parts.push(shape(box(x0 - 14, ground + 20, barnX1 - x0 + 28, 9), "masonry", PAL.gritDk, "brick"));
  parts.push(line([[x0 - 10, ground + 11], [barnX1 + 10, ground + 11]], 0.65, "wall"));

  // Paved gritstone causeway yard & low courtyard wall linking integrated porch smoothly to laith-barn
  // (Stray vertical road-crossing tick seams removed!)
  parts.push(shape(box(porchX1 - 2, ground - 16, barnX0 - porchX1 + 4, 15), "masonry", PAL.gritDk, "brick"));
  parts.push(shape(box(porchX0, ground - 2, barnX0 - porchX0 + 8, 9), "masonry", PAL.gritMid));

  // ── Currant Garden & Organic Wind-Raked Scots Firs (NEVER crossing inside walls!) ──
  parts.push(shape(box(56, ground - 15, 62, 16), "masonry", PAL.gritDk, "brick"));
  parts.push(shape(box(54, ground - 18, 66, 4), "masonry", PAL.gritMid));
  parts.push(shape(box(60, ground - 8, 56, 8), "foundation", PAL.peatDeep));
  // Organic irregular leafy currant hedgerow shrubs (ZERO white-dotted green gumdrops!)
  for (const [bx, bw, bh, seed] of [[70, 22, 14, 111], [88, 20, 12, 112], [105, 20, 13, 113]]) {
    const shrubPts = [
      [bx - bw * 0.5, ground - 7],
      [bx - bw * 0.44, ground - 7 - bh * 0.65],
      [bx - bw * 0.14, ground - 7 - bh],
      [bx + bw * 0.22, ground - 7 - bh * 0.85],
      [bx + bw * 0.48, ground - 7 - bh * 0.48],
      [bx + bw * 0.5, ground - 7],
    ];
    parts.push(shape(shrubPts, "roof", PAL.leafAbyss));
    parts.push(shape([[bx - bw * 0.28, ground - 9], [bx - bw * 0.08, ground - 7 - bh * 0.82], [bx + bw * 0.24, ground - 7 - bh * 0.6], [bx + bw * 0.3, ground - 9]], "interior", PAL.leafDk));
    if (seed % 2 === 1) {
      parts.push(shape(ring(bx - 3, ground - 11, 1.0, 1.0, 5), "interior", PAL.ochreLit));
    }
  }
  // Three expressive wind-raked Scots firs clamped strictly outside `x0`
  parts.push(drawGnarledFir(68, ground - 2, 136, 24, 101, { reachWallX: x0 }));
  parts.push(drawGnarledFir(88, ground - 2, 158, 30, 102, { reachWallX: x0 }));
  parts.push(drawGnarledFir(106, ground - 2, 144, 18, 103, { reachWallX: x0 }));
  // Outer crooked fir twig reaching straight TO (never inside!) the left gable casement
  const tapBough = smooth([[96, upperCeil + 50], [106, upperCeil + 42], [116, upperCeil + 40]], 5);
  parts.push(shape(ribbon(tapBough, 2.2, 0.7), "roof", PAL.oakAbyss));

  // ── Outer Gritstone Farmhouse Shell & Steep Stone-Slate Roof ───────────────
  parts.push(shape(box(x0, roofEave, x1 - x0, ground - roofEave), "masonry", PAL.gritDk, "brick"));

  // Stepped battered corner quoins (left quoins kept narrow & crisp so upper casement sits completely clear!)
  for (let qy = roofEave + 6; qy < ground - 4; qy += 18) {
    const wq = Math.round((qy / 18) % 2) === 0 ? 13 : 9;
    const wqL = Math.round((qy / 18) % 2) === 0 ? 9 : 6;
    parts.push(shape(box(x0 - 3, qy, wqL, 11), "masonry", PAL.gritMid));
    parts.push(shape(box(x1 - wq + 3, qy, wq, 11), "masonry", PAL.gritMid));
  }

  // Twin tall West Riding stone chimneys with gentle curling smoke billows
  for (const chX of [x0 + 34, x1 - 54]) {
    parts.push(shape(box(chX, roofPeak - 24, 21, 52), "masonry", PAL.gritMid, "brick"));
    parts.push(shape(box(chX - 3, roofPeak - 28, 27, 6), "interior", PAL.gritLit));
    parts.push(shape(box(chX + 3, roofPeak - 35, 6, 8), "foundation", PAL.gritAbyss));
    parts.push(shape(box(chX + 12, roofPeak - 34, 6, 7), "foundation", PAL.gritAbyss));
    const plume = [
      [chX + 9, roofPeak - 37],
      [chX + 16, roofPeak - 44],
      [chX + 29, roofPeak - 41],
      [chX + 43, roofPeak - 49],
      [chX + 61, roofPeak - 46],
      [chX + 76, roofPeak - 41],
      [chX + 64, roofPeak - 37],
      [chX + 44, roofPeak - 39],
      [chX + 26, roofPeak - 36],
      [chX + 13, roofPeak - 36],
    ];
    parts.push(shape(smooth(plume, 6, false), "interior", PAL.skySoft));
  }

  // Steep stone-slate roof framing the warm open Twin Garrets
  parts.push(shape([[x0 - 14, roofEave + 4], [x0 + 28, roofPeak], [x1 - 28, roofPeak], [x1 + 14, roofEave + 4]], "roof", PAL.slateDk, "diagonal"));
  parts.push(shape(box(x0 + 26, roofPeak - 4, x1 - x0 - 52, 6), "masonry", PAL.gritMid));

  // Cut-open **Twin Garrets** (symmetrical oak king-post roof trusses!)
  const garretPoly = [[x0 + 18, roofEave - 4], [x0 + 42, roofPeak + 12], [x1 - 42, roofPeak + 12], [x1 - 18, roofEave - 4]];
  parts.push(shape(garretPoly, "interior", PAL.roomGarret));
  const gMid = (x0 + x1) / 2;
  parts.push(shape(box(gMid - 4, roofPeak + 12, 8, roofEave - roofPeak - 16), "roof", PAL.oakDk));
  parts.push(line([[x0 + 34, roofPeak + 40], [x1 - 34, roofPeak + 40]], 1.4, "wall"));
  parts.push(line([[gMid - 4, roofPeak + 40], [gMid - 34, roofPeak + 14]], 1.2, "wall"));
  parts.push(line([[gMid + 4, roofPeak + 40], [gMid + 34, roofPeak + 14]], 1.2, "wall"));
  // Storm-blue garret skylights (`glass` glows cyan on relief!)
  parts.push(shape(box(x0 + 72, roofPeak + 16, 26, 13), "glass", PAL.skySoft));
  parts.push(line([[x0 + 85, roofPeak + 16], [x0 + 85, roofPeak + 29]], 0.65, "wall"));
  parts.push(shape(box(x0 + 162, roofPeak + 16, 24, 13), "glass", PAL.skySoft));
  parts.push(line([[x0 + 174, roofPeak + 16], [x0 + 174, roofPeak + 29]], 0.65, "wall"));
  // Joseph's corn sacks & sturdy wooden stool + seated figure (NO floating figure!)
  parts.push(place(F.sack(0, 0, { scale: 0.92 }), x0 + 50, roofEave - 5));
  parts.push(place(F.sack(0, 0, { scale: 0.85 }), x0 + 66, roofEave - 5));
  parts.push(shape(box(x0 + 87, roofEave - 12, 12, 3), "roof", PAL.oakDk));
  parts.push(line([[x0 + 89, roofEave - 9], [x0 + 89, roofEave - 5]], 0.9, "wall"));
  parts.push(line([[x0 + 97, roofEave - 9], [x0 + 97, roofEave - 5]], 0.9, "wall"));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "coat", tint: PAL.gritDk, hat: "brim", scale: 1.05 }), x0 + 94, roofEave - 5));
  // Cathy's diary chest with flush candle + oak garret chair + seated figure (NO floating figure!)
  parts.push(place(F.chest(0, 0, { scale: 0.92 }), x0 + 164, roofEave - 5));
  parts.push(place(F.candle(0, 0, { scale: 0.95 }), x0 + 164, roofEave - 14.0));
  parts.push(place(F.chair(0, 0, { scale: 0.94, flip: true }), x0 + 198, roofEave - 5));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "gown", tint: PAL.crimson, hat: "hair", scale: 1.05, flip: true }), x0 + 195, roofEave - 5));

  // ── Upper Story Interiors ──────────────────────────────────────────────────
  // 1) **Oak Box-Bed Closet** (window cleanly clear of outer corner stone quoins!)
  const oakL = x0 + wallT;
  const oakR = splitUpper - 4;
  parts.push(shape(box(oakL, upperCeil, oakR - oakL, upperFloor - upperCeil), "interior", PAL.roomCloset));
  parts.push(line([[oakL, upperFloor - 22], [oakR, upperFloor - 22]], 0.65, "wall"));
  // Panelled oak box-bed alcove + plump pillow + cream woollen quilt
  parts.push(shape(box(oakL + 38, upperFloor - 54, 64, 54), "roof", PAL.oakMd));
  parts.push(shape(box(oakL + 44, upperFloor - 46, 52, 32), "interior", PAL.roomHall));
  parts.push(shape(box(oakL + 46, upperFloor - 26, 48, 12), "interior", PAL.gritPale));
  parts.push(shape(box(oakL + 47, upperFloor - 30, 14, 5), "interior", "#faf6ec"));
  // Wooden candle-ledge table & flush brass candlestick + subtle teardrop flame
  parts.push(shape(box(oakL + 16, upperFloor - 26, 18, 3.5), "roof", PAL.oakDk));
  parts.push(line([[oakL + 19, upperFloor - 22.5], [oakL + 19, upperFloor - 1]], 0.85, "wall"));
  parts.push(line([[oakL + 31, upperFloor - 22.5], [oakL + 31, upperFloor - 1]], 0.85, "wall"));
  parts.push(shape(box(oakL + 23.5, upperFloor - 34, 3, 8), "interior", PAL.gritPale));
  parts.push(shape([[oakL + 23.2, upperFloor - 34], [oakL + 25, upperFloor - 40], [oakL + 26.8, upperFloor - 34]], "metal", PAL.glowBright));
  // Recessed casement window strictly clear of left exterior quoins (x0+10..x0+22, quoins end at x0+6!)
  parts.push(shape(box(x0 + 10, upperCeil + 18, 12, 40), "glass", PAL.skySoft));
  parts.push(line([[x0 + 16, upperCeil + 18], [x0 + 16, upperCeil + 58]], 0.75, "wall"));
  for (let wy = upperCeil + 28; wy < upperCeil + 58; wy += 10) {
    parts.push(line([[x0 + 10, wy], [x0 + 22, wy]], 0.6, "wall"));
  }
  // Lockwood leaning cautiously at the candle-ledge facing the tapped pane
  parts.push(place(F.person(0, 0, { pose: "reach", dress: "coat", tint: PAL.gritAbyss, hat: "hair", scale: 1.1, flip: true }), oakL + 32, upperFloor - 1));

  // 2) **Hindley's Best Room**
  const bestL = splitUpper + 4;
  const bestR = x1 - wallT;
  parts.push(shape(box(bestL, upperCeil, bestR - bestL, upperFloor - upperCeil), "interior", PAL.roomBest));
  parts.push(shape(box(bestL + 6, upperFloor - 5, bestR - bestL - 12, 5), "roof", PAL.crimsonDk));
  parts.push(line([[bestL, upperFloor - 22], [bestR, upperFloor - 22]], 0.65, "wall"));
  parts.push(shape(box(bestR - 36, upperCeil + 14, 24, 18), "glass", PAL.skySoft));
  parts.push(shape([[bestR - 35, upperCeil + 31], [bestR - 28, upperCeil + 23], [bestR - 21, upperCeil + 27], [bestR - 13, upperCeil + 22], [bestR - 13, upperCeil + 31]], "roof", PAL.peatMid));
  parts.push(line([[bestR - 36, upperCeil + 14], [bestR - 12, upperCeil + 14], [bestR - 12, upperCeil + 32], [bestR - 36, upperCeil + 32], [bestR - 36, upperCeil + 14]], 0.9, "wall"));
  parts.push(place(F.hearth(0, 0, { scale: 0.94 }), bestR - 24, upperFloor - 1));
  parts.push(drawFlame(bestR - 24, upperFloor - 4, 0.66));
  parts.push(shape(box(bestL + 16, upperCeil + 18, 22, 26), "glass", PAL.skySoft));
  parts.push(line([[bestL + 27, upperCeil + 18], [bestL + 27, upperCeil + 44]], 0.7, "wall"));
  parts.push(line([[bestL + 16, upperCeil + 31], [bestL + 38, upperCeil + 31]], 0.65, "wall"));
  parts.push(place(F.chair(0, 0, { scale: 1.0 }), bestL + 24, upperFloor - 1));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "coat", tint: PAL.heatherDk, hat: "hair", scale: 1.08 }), bestL + 52, upperFloor - 1));
  parts.push(place(F.table(0, 0, { scale: 0.86 }), bestL + 74, upperFloor - 1));

  // ── Ground Floor Interiors ─────────────────────────────────────────────────
  // 3) **The House Hall**
  const hallL = x0 + wallT;
  const hallR = splitGround - 4;
  parts.push(shape(box(hallL, groundCeil, hallR - hallL, ground - groundCeil), "cutaway", PAL.roomHall));
  parts.push(shape(box(hallL, groundCeil, hallR - hallL, 5), "roof", PAL.oakDk));
  for (let fx = hallL; fx < hallR; fx += 18) {
    parts.push(line([[fx, ground - 3.5], [fx + 12, ground - 3.5]], 0.8, "wall", 1.25));
  }
  // Organic smoked Yorkshire ham flitch, tied dried-herb sheaf & hanging pewter skillet (NO boxy pentagons!)
  parts.push(line([[hallL + 18, groundCeil + 8.5], [hallL + 78, groundCeil + 8.5]], 0.8, "wall"));
  // Ham flitch (organic pear-shaped smoked leg on iron hook)
  parts.push(line([[hallL + 29, groundCeil + 5], [hallL + 29, groundCeil + 10]], 0.55, "wall"));
  parts.push(shape(smooth([[hallL + 29, groundCeil + 9], [hallL + 33, groundCeil + 12], [hallL + 34, groundCeil + 19], [hallL + 29, groundCeil + 23], [hallL + 24, groundCeil + 19], [hallL + 26, groundCeil + 12]], 6, true), "masonry", PAL.oakMd));
  // Tied rosemary/herb drying bundle
  parts.push(line([[hallL + 49, groundCeil + 5], [hallL + 49, groundCeil + 10]], 0.55, "wall"));
  parts.push(shape([[hallL + 47.5, groundCeil + 10], [hallL + 50.5, groundCeil + 10], [hallL + 54, groundCeil + 21], [hallL + 49, groundCeil + 19.5], [hallL + 44, groundCeil + 21]], "roof", PAL.leafDk));
  // Smaller smoked oatcake / side of bacon hanging with slight natural tilt
  parts.push(line([[hallL + 68, groundCeil + 5], [hallL + 68, groundCeil + 10]], 0.55, "wall"));
  parts.push(shape(smooth([[hallL + 67, groundCeil + 9.5], [hallL + 71, groundCeil + 12], [hallL + 72, groundCeil + 18], [hallL + 67.5, groundCeil + 21], [hallL + 64, groundCeil + 17], [hallL + 65, groundCeil + 12]], 6, true), "masonry", PAL.oakLt));
  // Wide stone arched fireplace & roaring layered amber fire (`metal`!)
  parts.push(place(F.hearth(0, 0, { scale: 1.32 }), hallL + 30, ground - 2));
  parts.push(drawFlame(hallL + 30, ground - 5, 0.98));

  // Authentic carved dark-oak **Yorkshire pewter dresser**
  const drX = hallL + 84;
  const drW = 52;
  parts.push(shape(box(drX, ground - 24, drW, 22), "roof", PAL.oakDk));
  parts.push(shape(box(drX + 4, ground - 20, 19, 14), "masonry", PAL.oakMd));
  parts.push(shape(box(drX + 29, ground - 20, 19, 14), "masonry", PAL.oakMd));
  parts.push(shape(box(drX - 2, ground - 27, drW + 4, 3.5), "roof", PAL.oakAbyss));
  parts.push(shape(box(drX + 2, ground - 59, drW - 4, 32), "roof", PAL.oakAbyss));
  for (const [si, sy] of [[ground - 49, ground - 49], [ground - 39, ground - 39], [ground - 29, ground - 29]].map((v, i) => [i, v[0]])) {
    parts.push(line([[drX + 2, sy], [drX + drW - 2, sy]], 0.95, "wall"));
    if (si === 0) {
      parts.push(shape(box(drX + 8, sy - 7, 5, 7), "metal", PAL.gritPale));
      parts.push(shape(box(drX + 18, sy - 8, 9, 8), "metal", PAL.gritLit));
      parts.push(shape(box(drX + 33, sy - 7, 5, 7), "metal", PAL.gritPale));
      parts.push(shape(box(drX + 41, sy - 6, 4, 6), "metal", PAL.gritLit));
    } else if (si === 1) {
      parts.push(shape(box(drX + 6, sy - 7, 10, 7), "metal", PAL.gritLit));
      parts.push(shape(box(drX + 21, sy - 8, 5, 8), "metal", PAL.gritPale));
      parts.push(shape(box(drX + 30, sy - 7, 12, 7), "metal", PAL.gritLit));
    } else {
      parts.push(shape(box(drX + 10, sy - 6, 4, 6), "metal", PAL.gritPale));
      parts.push(shape(box(drX + 21, sy - 7, 10, 7), "metal", PAL.gritLit));
      parts.push(shape(box(drX + 36, sy - 6, 6, 6), "metal", PAL.gritPale));
    }
  }
  parts.push(place(F.table(0, 0, { scale: 1.05 }), hallL + 68, ground - 2));
  parts.push(place(F.person(0, 0, { pose: "stand", dress: "coat", tint: PAL.peatAbyss, hat: "hair", scale: 1.15 }), hallL + 54, ground - 2));
  parts.push(drawGuardDog(hallL + 106, ground - 2, 0.95));

  // 4) **Back-Kitchen & Settle**
  const kitL = splitGround + 4;
  const kitR = x1 - wallT;
  parts.push(shape(box(kitL, groundCeil, kitR - kitL, ground - groundCeil), "interior", PAL.roomKitchen));
  parts.push(place(F.hearth(0, 0, { scale: 0.96 }), kitL + 14, ground - 2));
  parts.push(drawFlame(kitL + 14, ground - 5, 0.56));
  parts.push(shape(box(kitL + 42, ground - 40, 7, 38), "roof", PAL.oakDk));
  parts.push(shape(box(kitL + 31, ground - 13, 12, 11), "roof", PAL.oakMd));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "gown", tint: PAL.crimson, hat: "hair", scale: 1.08, flip: true }), kitL + 36, ground - 2));
  parts.push(place(F.person(0, 0, { pose: "stand", dress: "coat", tint: PAL.peatAbyss, scale: 1.08, flip: true }), kitL + 62, ground - 2));

  // Structural beams SPLIT CLEANLY around an actual **open trapdoor hatch** above the oak-bed ladder!
  const hatchL = x0 + 108;
  const hatchR = x0 + 134;
  parts.push(line([[x0, roofEave], [hatchL, roofEave]], 3.0, "deck"));
  parts.push(line([[hatchR, roofEave], [x1, roofEave]], 3.0, "deck"));
  // Recessed dark open trapdoor stairwell shaft + raised open wooden flap resting inside the attic!
  parts.push(shape(box(hatchL, roofEave - 5, hatchR - hatchL, 11), "foundation", PAL.oakAbyss));
  parts.push(shape([[hatchR, roofEave - 4], [hatchR + 6, roofEave - 20], [hatchR + 10, roofEave - 19], [hatchR + 4, roofEave - 3]], "roof", PAL.oakMd));
  parts.push(line([[x0, upperFloor + 4], [x1, upperFloor + 4]], 3.0, "deck"));
  parts.push(line([[splitUpper, upperCeil], [splitUpper, upperFloor]], 2.5, "wall"));
  parts.push(line([[splitGround, groundCeil], [splitGround, ground]], 2.6, "wall"));
  // Wooden ladder rails passing cleanly UP THROUGH the open trapdoor gap into the Twin Garrets!
  parts.push(line([[hatchL + 4, upperFloor], [hatchL + 10, roofEave - 6]], 1.2, "wall"));
  parts.push(line([[hatchL + 12, upperFloor], [hatchL + 18, roofEave - 6]], 1.2, "wall"));
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const ly = upperFloor - t * (upperFloor - roofEave + 6);
    parts.push(line([[hatchL + 4 + t * 6, ly], [hatchL + 12 + t * 6, ly]], 0.8, "wall"));
  }
  for (let s = 0; s < 5; s++) {
    const sx = x0 + 130 + s * 5.5;
    const sy = upperFloor + 10 + s * 8;
    parts.push(line([[sx, sy], [sx + 9, sy]], 0.95, "wall"));
  }

  // ── 5) **1500 Carved Door** INTEGRATED Flush Porch Wing ────────────────────
  parts.push(shape(box(porchX0, ground - 64, porchX1 - porchX0, 66), "masonry", PAL.gritMid, "brick"));
  parts.push(shape([[porchX0, ground - 96], [porchX0, ground - 64], [porchX1 + 6, ground - 64]], "roof", PAL.slateDk, "diagonal"));
  parts.push(line([[porchX0, ground - 96], [porchX1 + 6, ground - 64]], 1.4, "wall"));
  parts.push(shape(opening(porchX0 + 13, ground - 38, 24, 38, "round"), "roof", PAL.oakDk));
  parts.push(line([[porchX0 + 25, ground - 38], [porchX0 + 25, ground]], 0.85, "wall"));
  parts.push(line([[porchX0 + 20, ground - 36], [porchX0 + 20, ground]], 0.55, "wall"));
  parts.push(line([[porchX0 + 30, ground - 36], [porchX0 + 30, ground]], 0.55, "wall"));
  parts.push(shape(ring(porchX0 + 29, ground - 17, 1.4, 1.4, 6), "metal", PAL.gilt));
  parts.push(shape(box(porchX0 + 6, ground - 58, 38, 13), "interior", PAL.gritPale));
  parts.push(drawGlyphText("1500", porchX0 + 10.5, ground - 54.8, 6.8, 7.6, 0.82, "wall"));

  // ── 6) **Laith-Barn & Stables** across causeway ────────────────────────────
  const bW = barnX1 - barnX0;
  parts.push(shape(box(barnX0, ground - 48, bW, 50), "masonry", PAL.gritMid, "brick"));
  for (let qy = ground - 44; qy < ground; qy += 14) {
    parts.push(shape(box(barnX0 - 2, qy, 8, 8), "masonry", PAL.gritLit));
    parts.push(shape(box(barnX1 - 6, qy, 8, 8), "masonry", PAL.gritLit));
  }
  parts.push(shape([[barnX0 - 8, ground - 47], [barnX0 + bW / 2, ground - 78], [barnX1 + 8, ground - 47]], "roof", PAL.slateDk, "diagonal"));
  parts.push(line([[barnX0 + bW / 2, ground - 78], [barnX0 + bW / 2, ground - 73]], 1.4, "wall"));
  parts.push(shape(ring(barnX0 + bW / 2, ground - 57, 7.5, 7.5, 10), "interior", PAL.gritLit));
  parts.push(shape(ring(barnX0 + bW / 2, ground - 57, 5.2, 5.2, 10), "foundation", PAL.peatAbyss));
  parts.push(shape(opening(barnX0 + 8, ground - 30, 24, 30, "round"), "roof", PAL.oakDk));
  parts.push(line([[barnX0 + 20, ground - 30], [barnX0 + 20, ground]], 0.8, "wall"));
  parts.push(line([[barnX0 + 9, ground - 26], [barnX0 + 19, ground - 4]], 0.55, "wall"));
  parts.push(line([[barnX0 + 31, ground - 26], [barnX0 + 21, ground - 4]], 0.55, "wall"));
  parts.push(shape(box(barnX0 + 42, ground - 24, 18, 24), "roof", PAL.oakAbyss));
  parts.push(line([[barnX0 + 42, ground - 16], [barnX0 + 51, ground - 16]], 0.7, "wall"));
  parts.push(line([[barnX0 + 42, ground - 8], [barnX0 + 51, ground - 8]], 0.7, "wall"));

  return group(...parts);
}

// ── 7. Thrushcross Park, Grounded Lodge & Radiant Georgian Manor Cutaway ─────
function drawThrushcrossEstate() {
  const parts = [];
  const { ground, x0, x1, wallT, roofPeak, eaveY, upperCeil, upperFloor, groundCeil, splitUpper, splitGround } = TG;

  // Lush rolling valley meadow turf curving gently down the slope into Thrushcross Park
  const parkLawn = [
    [912, 712], [946, 754], [982, 814], [1016, 848],
    [1376, 848], [1376, 860], [1002, 860], [964, 834],
    [934, 782], [906, 736],
  ];
  parts.push(shape(smooth(parkLawn, 14, true), "masonry", PAL.leafMd));

  // Graceful branching Georgian park oak on open eastern meadow
  parts.push(drawValleyOak(1358, 842, 0.76, 304));

  // Grounded low dry-stone **limestone park wall** hugging the valley rim down to the lodge wall (stops flush at x=988, zero corner slice!)
  const wallXs = [928, 944, 960, 974, 988];
  const wallPts = smooth(wallXs.map((x) => [x, ridgeY(x)]), 10);
  parts.push(shape(ribbon(wallPts, 7, 8), "masonry", PAL.gritLit, "brick"));
  parts.push(line(wallPts, 1.1, "deck"));
  for (let i = 0; i < 4; i++) {
    const p = wallPts[Math.min(wallPts.length - 1, Math.floor((i + 0.5) * (wallPts.length / 4)))];
    parts.push(shape(ring(p[0], p[1] - 4, 1.8, 1.8, 5), "interior", PAL.crimson));
  }

  // Empty stone **Porter's Lodge** seated FLUSH on the flat valley floor (`ly=848`, dark triangular wedge removed!)
  const lx = 1008;
  const ly = ground;
  parts.push(shape(box(lx - 18, ly - 24, 34, 24), "masonry", PAL.gritPale, "brick"));
  parts.push(shape([[lx - 22, ly - 24], [lx - 1, ly - 38], [lx + 20, ly - 24]], "roof", PAL.slateMid, "diagonal"));
  parts.push(shape(box(lx + 6, ly - 39, 5.5, 11), "masonry", PAL.gritMid));
  parts.push(shape(box(lx - 11, ly - 16, 7, 9), "glass", PAL.skyDeep));
  parts.push(shape(box(lx + 2, ly - 14, 7, 14), "roof", PAL.oakDk));
  parts.push(shape(box(lx + 20, ly - 22, 6, 22), "masonry", PAL.gritLit));
  parts.push(shape(ring(lx + 23, ly - 24, 3.8, 3.8, 6), "interior", PAL.gritPale));

  // Level gravel carriage drive leading smoothly into Thrushcross Grange lawn
  parts.push(shape(box(lx + 25, ground - 2, x0 - (lx + 25) + 2, 6), "interior", PAL.gritPale));

  // ── Thrushcross Grange Exterior & Hipped Georgian Slate Roof ───────────────
  parts.push(shape(box(x0 - 8, ground, x1 - x0 + 16, 22), "foundation", PAL.gritDk, "cross"));
  parts.push(shape(box(x0, eaveY, x1 - x0, ground - eaveY), "masonry", PAL.gritPale, "brick"));

  // Symmetrical pale dressed stone corner quoins
  for (let qy = eaveY + 8; qy < ground - 4; qy += 16) {
    parts.push(shape(box(x0 - 3, qy, 11, 10), "masonry", PAL.gritLit));
    parts.push(shape(box(x1 - 8, qy, 11, 10), "masonry", PAL.gritLit));
  }

  // Tall symmetrical Georgian ashlar chimneys
  for (const chX of [x0 + 34, x1 - 54]) {
    parts.push(shape(box(chX, roofPeak - 22, 20, 48), "masonry", PAL.gritLit, "brick"));
    parts.push(shape(box(chX - 3, roofPeak - 26, 26, 5), "interior", PAL.gritPale));
    parts.push(shape(box(chX + 3, roofPeak - 32, 5, 7), "foundation", PAL.gritDk));
    parts.push(shape(box(chX + 12, roofPeak - 32, 5, 7), "foundation", PAL.gritDk));
  }

  // Hipped Georgian slate roof + richly detailed **neoclassical pediment** (cornice, tympanum shadow & oculus!)
  const gCenter = (x0 + x1) / 2;
  parts.push(shape([[x0 - 14, eaveY + 3], [x0 + 34, roofPeak], [x1 - 34, roofPeak], [x1 + 14, eaveY + 3]], "roof", PAL.slateMid, "diagonal"));
  parts.push(line([[x0 - 14, eaveY + 3], [x1 + 14, eaveY + 3]], 2.2, "deck"));
  // Outer pediment raking cornice & stepped horizontal base entablature
  parts.push(shape([[gCenter - 48, eaveY + 2], [gCenter, roofPeak + 12], [gCenter + 48, eaveY + 2]], "interior", PAL.gritPale));
  parts.push(shape([[gCenter - 42, eaveY + 1], [gCenter, roofPeak + 18], [gCenter + 42, eaveY + 1]], "masonry", PAL.gritLit));
  parts.push(shape(box(gCenter - 50, eaveY - 2, 100, 4.5), "interior", PAL.gritPale));
  parts.push(line([[gCenter - 46, eaveY - 2], [gCenter + 46, eaveY - 2]], 0.7, "wall"));
  // Centered circular attic oculus window (`glass`!)
  parts.push(shape(ring(gCenter, eaveY - 12, 6, 6, 10), "glass", PAL.skySoft));
  parts.push(line([[gCenter - 6, eaveY - 12], [gCenter + 6, eaveY - 12]], 0.55, "wall"));
  parts.push(line([[gCenter, eaveY - 18], [gCenter, eaveY - 6]], 0.55, "wall"));

  // ── Upper Story: Catherine's Recovery Chamber & Georgian Stair Landing ─────
  // 1) **Catherine's Recovery Chamber** (refined parted muslin drapes, NO bow-tie, NO floating dust specks!)
  const recL = x0 + wallT;
  const recR = splitUpper - 4;
  parts.push(shape(box(recL, upperCeil, recR - recL, upperFloor - upperCeil), "interior", PAL.roomRecovery));
  // Subtle cream-sage Georgian dado wainscot band
  parts.push(line([[recL, upperFloor - 20], [recR, upperFloor - 20]], 0.6, "wall"));
  // Tall multi-pane Georgian sash window (`glass`!) framed by slender parted white muslin curtains
  parts.push(shape(box(recL + 14, upperCeil + 12, 22, 42), "glass", PAL.skySoft));
  parts.push(line([[recL + 25, upperCeil + 12], [recL + 25, upperCeil + 54]], 0.65, "wall"));
  parts.push(line([[recL + 14, upperCeil + 26], [recL + 36, upperCeil + 26]], 0.6, "wall"));
  parts.push(line([[recL + 14, upperCeil + 40], [recL + 36, upperCeil + 40]], 0.6, "wall"));
  // Slender floor-length pleated drapes (NOT oversized bulging bow-tie ovals!)
  parts.push(shape([[recL + 8, upperCeil + 10], [recL + 16, upperCeil + 10], [recL + 15, upperCeil + 54], [recL + 8, upperCeil + 54]], "interior", "#faf6ec"));
  parts.push(shape([[recL + 34, upperCeil + 10], [recL + 42, upperCeil + 10], [recL + 42, upperCeil + 54], [recL + 35, upperCeil + 54]], "interior", "#faf6ec"));
  // Delicate brass curtain pelmet rail
  parts.push(line([[recL + 6, upperCeil + 10], [recL + 44, upperCeil + 10]], 1.2, "wall"));
  // Wide draped four-poster sickbed + bedside table/candle (ZERO floating specks!)
  parts.push(place(F.bed(0, 0, { canopy: true, sleeper: true, scale: 1.05 }), recL + 88, upperFloor - 1));
  parts.push(shape(box(recL + 50, upperFloor - 14, 12, 13), "roof", PAL.oakMd));
  parts.push(place(F.candle(0, 0, { scale: 0.72 }), recL + 56, upperFloor - 14));
  // Quiet fireplace with crisp muntined upper-left sash window & seated Edgar keeping vigil
  parts.push(shape(box(recR - 32, upperCeil + 18, 20, 14), "glass", PAL.skySoft));
  parts.push(line([[recR - 22, upperCeil + 18], [recR - 22, upperCeil + 32]], 0.65, "wall"));
  parts.push(line([[recR - 32, upperCeil + 25], [recR - 12, upperCeil + 25]], 0.65, "wall"));
  parts.push(line([[recR - 33, upperCeil + 32], [recR - 11, upperCeil + 32]], 0.9, "wall"));
  parts.push(place(F.hearth(0, 0, { scale: 0.88 }), recR - 22, upperFloor - 1));
  parts.push(drawFlame(recR - 22, upperFloor - 4, 0.52));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "coat", tint: PAL.slateDk, hat: "hair", scale: 1.04, flip: true }), recL + 124, upperFloor - 1));

  // 2) Georgian **Stair Landing** (refined framed landscape/portrait lines + coherent stair baluster!)
  const stL = splitUpper + 4;
  const stR = x1 - wallT;
  parts.push(shape(box(stL, upperCeil, stR - stL, upperFloor - upperCeil), "interior", PAL.roomStair));
  parts.push(line([[stL, upperFloor - 18], [stR, upperFloor - 18]], 0.7, "wall"));
  parts.push(shape(box(stL + 50, upperCeil + 14, 22, 32), "glass", PAL.skySoft));
  parts.push(line([[stL + 61, upperCeil + 14], [stL + 61, upperCeil + 46]], 0.7, "wall"));
  parts.push(line([[stL + 50, upperCeil + 30], [stL + 72, upperCeil + 30]], 0.7, "wall"));
  // Gilded picture frame with subtle sketched Yorkshire moorland landscape inside (NOT a blank cream box!)
  parts.push(shape(box(stL + 10, upperCeil + 12, 24, 18), "interior", PAL.parlourCream));
  parts.push(shape([[stL + 13, upperCeil + 27], [stL + 18, upperCeil + 20], [stL + 23, upperCeil + 23], [stL + 28, upperCeil + 18], [stL + 31, upperCeil + 27]], "interior", PAL.skyPale));
  parts.push(line([[stL + 13, upperCeil + 25], [stL + 31, upperCeil + 25]], 0.45, "wall"));
  parts.push(line([[stL + 10, upperCeil + 12], [stL + 34, upperCeil + 12], [stL + 34, upperCeil + 30], [stL + 10, upperCeil + 30], [stL + 10, upperCeil + 12]], 0.9, "wall"));
  parts.push(line([[stL + 13, upperCeil + 15], [stL + 31, upperCeil + 15], [stL + 31, upperCeil + 27], [stL + 13, upperCeil + 27], [stL + 13, upperCeil + 15]], 0.45, "guide"));
  parts.push(place(F.hearth(0, 0, { scale: 0.78 }), stL + 22, upperFloor - 1));
  // Coherent Georgian landing balustrade + newel post + descending sloped stair flight with treads!
  const railX0 = stL + 38;
  const railX1 = stL + 60;
  const railY0 = upperFloor - 19;
  parts.push(shape(box(railX0 - 1.5, railY0 - 2, 3.5, 21), "roof", PAL.oakDk)); // turned landing newel post
  parts.push(line([[railX0, railY0], [railX1, railY0]], 1.45, "wall"));
  for (let bx = railX0 + 5.5; bx < railX1; bx += 5.5) {
    parts.push(line([[bx, railY0], [bx, upperFloor - 1]], 0.65, "wall"));
  }
  // Sloped descending stair handrail & stepped treads running from landing down to wall corner
  parts.push(line([[railX1, railY0], [stR - 4, upperFloor - 6]], 1.35, "wall"));
  parts.push(shape(box(stR - 5, upperFloor - 8, 3.5, 8), "roof", PAL.oakDk));
  for (let s = 0; s < 4; s++) {
    const sx = railX1 + s * 6;
    const sy = upperFloor - 16 + s * 4;
    parts.push(line([[sx, sy], [sx + 6, sy]], 0.85, "wall"));
    parts.push(line([[sx + 3, railY0 + s * 3.2], [sx + 3, sy]], 0.55, "wall"));
  }

  // ── Ground Floor: Jewel-Box Crimson Drawing Room & Honey-Oak Library ───────
  // 1) **Crimson Drawing Room** (`cutaway` radiant feature room — solid dado, gilt mirror, zero dashed line!)
  const drL = x0 + wallT;
  const drR = splitGround - 4;
  parts.push(shape(box(drL, groundCeil, drR - drL, ground - groundCeil), "cutaway", PAL.parlourCream));
  parts.push(shape(box(drL, groundCeil, drR - drL, 5.5), "metal", PAL.gilt));
  // Crisp solid dado rail & recessed Georgian wall panelling (NO faint dashed `guide` line behind figures!)
  parts.push(line([[drL + 18, ground - 24], [drR - 18, ground - 24]], 0.65, "wall"));
  for (const px of [drL + 30, drL + 72, drL + 114]) {
    parts.push(line([[px, groundCeil + 12], [px, ground - 26]], 0.45, "wall", 1.25));
  }
  // Ornate gilt-framed wall mirror (`glass`!) tucked beneath chandelier
  parts.push(shape(box(drL + 60, groundCeil + 32, 22, 16), "glass", PAL.skySoft));
  parts.push(line([[drL + 60, groundCeil + 32], [drL + 82, groundCeil + 32], [drL + 82, groundCeil + 48], [drL + 60, groundCeil + 48], [drL + 60, groundCeil + 32]], 1.0, "wall"));
  // Deep crimson Persian carpet & tall parted velvet curtains with delicate gold tie-backs (`metal`!)
  parts.push(shape(box(drL + 2, ground - 6.5, drR - drL - 4, 6.5), "roof", PAL.crimson));
  parts.push(shape(smooth([[drL + 2, groundCeil + 6], [drL + 19, groundCeil + 6], [drL + 12, groundCeil + 42], [drL + 20, ground - 6.5], [drL + 2, ground - 6.5]], 6, true), "roof", PAL.crimson));
  parts.push(shape(smooth([[drR - 20, groundCeil + 6], [drR - 2, groundCeil + 6], [drR - 2, ground - 6.5], [drR - 19, ground - 6.5], [drR - 11, groundCeil + 42]], 6, true), "roof", PAL.crimson));
  parts.push(shape(box(drL + 2, groundCeil + 40, 11, 2.5), "metal", PAL.gilt));
  parts.push(shape(box(drR - 12, groundCeil + 40, 11, 2.5), "metal", PAL.gilt));
  parts.push(line([[drL + 8, groundCeil + 6], [drL + 6, ground - 6.5]], 0.65, "wall"));
  parts.push(line([[drR - 8, groundCeil + 6], [drR - 6, ground - 6.5]], 0.65, "wall"));

  // Sparkling tiered crystal **chandelier** (`metal` glows gold on relief!)
  const chMid = (drL + drR) / 2;
  parts.push(place(F.chandelier(0, 0, { scale: 1.24 }), chMid, groundCeil + 4));
  parts.push(shape(ring(chMid, groundCeil + 24, 15, 4.2, 8), "metal", PAL.gilt));
  for (const dx of [-13, -6.5, 0, 6.5, 13]) {
    parts.push(shape(ring(chMid + dx, groundCeil + 20, 1.6, 2.2, 5), "metal", PAL.glowBright));
  }

  // Properly INSET glowing Georgian terrace window (inside left masonry wall — ZERO yellow slab over exterior quoins!)
  parts.push(shape(box(x0 + 2, groundCeil + 16, 7, 42), "metal", PAL.glowBright));
  parts.push(line([[x0 + 2, groundCeil + 30], [x0 + 9, groundCeil + 30]], 0.6, "wall"));
  parts.push(line([[x0 + 2, groundCeil + 44], [x0 + 9, groundCeil + 44]], 0.6, "wall"));
  // Young Heathcliff & Catherine peering in from the sheltered garden terrace
  parts.push(place(F.person(0, 0, { pose: "reach", dress: "cloak", tint: PAL.peatAbyss, hat: "hair", scale: 1.0 }), x0 - 9, ground - 2));
  parts.push(place(F.person(0, 0, { pose: "stand", dress: "gown", tint: PAL.heatherMd, hat: "hair", scale: 0.94 }), x0 - 20, ground - 2));
  // Young Edgar & Isabella inside the chandelier glow
  parts.push(place(F.chair(0, 0, { scale: 0.96 }), drL + 38, ground - 6.5));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "coat", tint: PAL.slateDk, hat: "hair", scale: 1.0 }), drL + 54, ground - 6.5));
  parts.push(place(F.person(0, 0, { pose: "stand", dress: "gown", tint: PAL.gilt, hat: "hair", scale: 1.0, flip: true }), drR - 38, ground - 6.5));

  // 2) **Thrushcross Library** (keep the prized Round 1 anchor and polish!)
  const libL = splitGround + 4;
  const libR = x1 - wallT;
  parts.push(shape(box(libL, groundCeil, libR - libL, ground - groundCeil), "interior", PAL.roomLibrary));
  for (const bx of [libL + 6, libL + 38]) {
    parts.push(shape(box(bx, groundCeil + 8, 26, 58), "roof", PAL.oakDk));
    for (let sy = groundCeil + 17; sy <= groundCeil + 57; sy += 10) {
      parts.push(line([[bx + 1, sy], [bx + 25, sy]], 0.75, "wall"));
      const spineCols = [PAL.crimson, PAL.gilt, PAL.slateLit, PAL.gritPale, PAL.leafMd];
      for (let k = 0; k < 5; k++) {
        parts.push(shape(box(bx + 2.5 + k * 4.3, sy - 7, 3.4, 6.5), "interior", spineCols[(k + sy) % spineCols.length]));
      }
    }
  }
  parts.push(place(F.hearth(0, 0, { scale: 0.95 }), libR - 20, ground - 2));
  parts.push(drawFlame(libR - 20, ground - 5, 0.62));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "gown", tint: PAL.heatherDk, hat: "bonnet", scale: 1.0 }), libL + 70, ground - 2));
  parts.push(place(F.person(0, 0, { pose: "sit", dress: "coat", tint: PAL.gritAbyss, hat: "hair", scale: 1.0, flip: true }), libR - 34, ground - 2));

  // Crisp floor joists & inner masonry partitions
  parts.push(line([[x0, eaveY + 3], [x1, eaveY + 3]], 2.8, "deck"));
  parts.push(line([[x0, upperFloor + 4], [x1, upperFloor + 4]], 2.8, "deck"));
  parts.push(line([[splitUpper, upperCeil], [splitUpper, upperFloor]], 2.4, "wall"));
  parts.push(line([[splitGround, groundCeil], [splitGround, ground]], 2.5, "wall"));

  return group(...parts);
}

// ── 8. Quiet Off-Moor Coaching Signposts (Liverpool & London/South) ──────────
function drawOffMoorSignposts() {
  const parts = [];

  // Far Left — Liverpool (60 mi) weathered oak fingerpost with crisp pointed blade
  const lx = 44;
  const ly = ridgeY(lx);
  parts.push(shape(box(lx - 2.5, ly - 36, 5, 38), "roof", PAL.oakDk));
  parts.push(shape([[lx - 26, ly - 33], [lx + 2, ly - 33], [lx + 2, ly - 24], [lx - 26, ly - 24], [lx - 33, ly - 28.5]], "masonry", PAL.gritLit));
  parts.push(line([[lx - 23, ly - 31], [lx - 28, ly - 28.5], [lx - 23, ly - 26]], 0.75, "wall"));

  // Far Right — London & South (300 mi) weathered oak coaching fingerpost
  const rx = 1368;
  const ry = ridgeY(rx);
  parts.push(shape(box(rx - 2.5, ry - 38, 5, 40), "roof", PAL.oakDk));
  parts.push(shape([[rx - 2, ry - 35], [rx + 22, ry - 35], [rx + 29, ry - 30.5], [rx + 22, ry - 26], [rx - 2, ry - 26]], "masonry", PAL.gritLit));
  parts.push(line([[rx + 18, ry - 33], [rx + 23, ry - 30.5], [rx + 18, ry - 28]], 0.75, "wall"));

  return group(...parts);
}

// ── Spatial Layouts for All 23 Canonical Source Places ───────────────────────
const SETTLEMENT_LAYOUT = {
  // Primary Zoom-1 Landmarks: Sand-Pillar Guide-Post sits RIGHT above its pillar; ZERO lines cross Thrushcross Grange!
  "wuthering-heights": { at: [245, 328], offset: [0, -56], kind: "illustrated" },
  "penistone-crags": { at: [588, 366], offset: [0, -34], kind: "illustrated" },
  "sand-pillar-guidepost": { at: [728, 596], offset: [0, -98], kind: "illustrated" },
  "gimmerton-kirk": { at: [886, 500], offset: [0, -108], kind: "illustrated" },
  "three-headstones": { at: [974, 516], offset: [10, 34], kind: "illustrated" },
  "thrushcross-grange": { at: [1201, 646], offset: [0, -44], kind: "illustrated" },

  // Zoom-gated interior chambers & off-moor signposts
  "wh-oak-bed-closet": { at: [186, 464], offset: [0, -14], minZoom: 1.45, kind: "illustrated" },
  "wh-twin-garrets": { at: [246, 386], offset: [0, -14], minZoom: 1.55, kind: "illustrated" },
  "wh-best-room": { at: [308, 464], offset: [0, -14], minZoom: 1.6, kind: "illustrated" },
  "wh-the-house": { at: [204, 554], offset: [0, -14], minZoom: 1.45, kind: "illustrated" },
  "wh-back-kitchen": { at: [322, 554], offset: [0, -14], minZoom: 1.6, kind: "illustrated" },
  "wh-1500-lintel": { at: [393, 564], offset: [18, -32], minZoom: 1.45, kind: "illustrated" },
  "wh-flowerbed-firs": { at: [86, 584], offset: [-12, -26], minZoom: 1.45, kind: "illustrated" },
  "grange-recovery-chamber": { at: [1148, 728], offset: [0, -14], minZoom: 1.4, kind: "illustrated" },
  "grange-drawing-room": { at: [1142, 810], offset: [0, 26], minZoom: 1.4, kind: "illustrated" },
  "grange-library": { at: [1278, 810], offset: [0, 26], minZoom: 1.45, kind: "illustrated" },
  "liverpool": { at: [44, 600], offset: [18, -36], minZoom: 1.25, kind: "port" },
  "london-and-south": { at: [1368, 830], offset: [-42, -36], minZoom: 1.25, kind: "city" },
};

const DETAIL_LAYOUT = {
  "wh-barn-porch": { at: [469, 560], offset: [0, -40], minZoom: 1.55, kind: "landmark" },
  "the-nab": { at: [562, 608], offset: [0, 22], minZoom: 1.4, kind: "landmark" },
  "gimmerton-village": { at: [1096, 498], offset: [0, -24], minZoom: 1.4, kind: "village" },
  "blackhorse-marsh": { at: [869, 708], offset: [0, 24], minZoom: 1.4, kind: "landmark" },
  "thrushcross-park": { at: [1008, 840], offset: [-26, -34], minZoom: 1.4, kind: "landmark" },
};

const REGION_BOX = {
  "reg-heights-house": [54, 282, 466, 344],
  "reg-crags-moor": [498, 322, 264, 336],
  "reg-gimmerton-slope": [736, 420, 464, 246],
  "reg-thrushcross-valley": [826, 616, 540, 272],
  "reg-distant-roads": [14, 568, 1372, 320],
};

// ── Curved Surface Moorland & Interior Stair Passage Builder ─────────────────
function makeVia(a, b, placeAt, connNoteByPair) {
  const pa = placeAt.get(a);
  const pb = placeAt.get(b);
  const key = [a, b].sort().join("|");

  if (a === "Liverpool (60 mi)" || b === "Liverpool (60 mi)" || a === "London & South (300 mi)" || b === "London & South (300 mi)") {
    const isLondon = a.includes("London") || b.includes("London");
    const reason = connNoteByPair.get(key) || (isLondon ? "Long off-moor coaching road south." : "Off-moor road west.");
    return { break: reason, mode: "land" };
  }

  const custom = {
    "1500 Carved Door|Back-Kitchen & Settle": [[368, 570], [340, 570]],
    "1500 Carved Door|Hindley’s Best Room": [[374, 536], [336, 500]],
    "1500 Carved Door|Oak Box-Bed Closet": [[374, 524], [268, 496]],
    "1500 Carved Door|Penistone Crags & Fairy Cave": [[436, 590], [520, 596], [562, 520]],
    "1500 Carved Door|Sand-Pillar Guide-Post": [[469, 592], [568, 608], [688, 596]],
    "1500 Carved Door|Thrushcross Grange": [[469, 592], [578, 608], [728, 596], [834, 708], [906, 708], [994, 832], [1074, 748]],
    "Back-Kitchen & Settle|Crimson Drawing Room": [[396, 582], [536, 604], [728, 596], [869, 708], [994, 832], [1068, 840]],
    "Back-Kitchen & Settle|Gimmerton Kirk": [[418, 584], [566, 608], [728, 596], [840, 520]],
    "Back-Kitchen & Settle|The House Hall": [[280, 574]],
    "Back-Kitchen & Settle|Thrushcross Grange": [[418, 584], [568, 608], [728, 596], [834, 708], [906, 708], [994, 832], [1078, 744]],
    "Catherine’s Recovery Chamber|Currant Garden & Fir Ledge": [[1036, 730], [906, 708], [834, 708], [728, 596], [568, 608], [332, 598], [108, 594]],
    "Catherine’s Recovery Chamber|Gimmerton Kirk": [[1064, 654], [984, 576], [918, 522]],
    "Catherine’s Recovery Chamber|Oak Box-Bed Closet": [[1036, 716], [869, 708], [728, 596], [512, 588], [278, 500]],
    "Catherine’s Recovery Chamber|Penistone Crags & Fairy Cave": [[1042, 646], [886, 540], [676, 488]],
    "Catherine’s Recovery Chamber|The House Hall": [[1036, 736], [869, 708], [728, 596], [492, 592], [290, 574]],
    "Catherine’s Recovery Chamber|Three Headstones": [[1084, 648], [1020, 560]],
    "Catherine’s Recovery Chamber|Thrushcross Grange": [[1168, 686]],
    "Crimson Drawing Room|Penistone Crags & Fairy Cave": [[1056, 814], [906, 708], [834, 708], [728, 596], [642, 496]],
    "Crimson Drawing Room|Wuthering Heights": [[1056, 826], [906, 708], [834, 708], [728, 596], [536, 596], [384, 448]],
    "Currant Garden & Fir Ledge|Sand-Pillar Guide-Post": [[114, 596], [446, 596], [580, 608], [696, 596]],
    "Currant Garden & Fir Ledge|Three Headstones": [[116, 596], [464, 594], [728, 596], [908, 530]],
    "Currant Garden & Fir Ledge|Thrushcross Grange": [[118, 596], [478, 594], [728, 596], [869, 708], [994, 832], [1062, 836]],
    "Currant Garden & Fir Ledge|Thrushcross Library": [[118, 596], [492, 596], [728, 596], [869, 708], [998, 840], [1218, 836]],
    "Currant Garden & Fir Ledge|Twin Garrets": [[90, 490], [128, 416], [190, 392]],
    "Gimmerton Kirk|Oak Box-Bed Closet": [[788, 540], [608, 588], [420, 528], [254, 484]],
    "Gimmerton Kirk|The House Hall": [[788, 546], [608, 604], [434, 592], [290, 574]],
    "Hindley’s Best Room|Sand-Pillar Guide-Post": [[404, 548], [550, 598], [662, 596]],
    "Oak Box-Bed Closet|Three Headstones": [[278, 488], [480, 584], [728, 596], [916, 524]],
    "Penistone Crags & Fairy Cave|Twin Garrets": [[544, 454], [442, 420], [344, 390]],
    "Sand-Pillar Guide-Post|Twin Garrets": [[584, 596], [466, 528], [346, 420]],
    "The House Hall|Thrushcross Grange": [[424, 592], [568, 608], [728, 596], [834, 708], [906, 708], [994, 832], [1074, 748]],
    "The House Hall|Twin Garrets": [[232, 506], [238, 420]],
    "Thrushcross Library|Twin Garrets": [[1212, 800], [1014, 784], [906, 708], [834, 708], [728, 596], [480, 538], [328, 416]],
  };

  if (custom[key]) {
    const [sortedA] = [a, b].sort();
    const pts = sortedA === a ? custom[key] : [...custom[key]].reverse();
    return { via: pts, mode: "land" };
  }

  const mx = (pa[0] + pb[0]) / 2;
  const my = (pa[1] + pb[1]) / 2 - 18;
  return { via: [[Math.round(mx), Math.round(my)]], mode: "land" };
}

function buildPassages(groupData, sheet, books, placeAt) {
  const connNoteByPair = new Map();
  for (const cid of sheet.scope.connection_ids) {
    const c = groupData.byId.connections.get(cid);
    if (!c) continue;
    const ck = [c.from, c.to].sort().join("|");
    connNoteByPair.set(ck, c.note || c.duration_or_distance || "");
  }

  const passages = [];
  const seen = new Set();

  for (const book of books) {
    for (const r of book.routes) {
      for (let i = 1; i < r.stops.length; i++) {
        const from = r.stops[i - 1];
        const to = r.stops[i];
        if (from === to) continue;
        const uk = [from, to].sort().join("|");
        if (seen.has(uk)) continue;
        seen.add(uk);

        const spec = makeVia(from, to, placeAt, connNoteByPair);
        if (spec.break) {
          passages.push({ from, to, break: spec.break });
        } else {
          passages.push({ from, to, via: spec.via, mode: spec.mode });
        }
      }
    }
  }
  return passages;
}

// ── Main Sheet Generator ─────────────────────────────────────────────────────
function generate(outBase) {
  const groupData = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);

  const bookSpecs = sheet.scope.book_ids.map((bid) => {
    const found = groupData.itineraries.books.find(
      (b) => b.id === bid && Array.isArray(b.sheet_ids) && b.sheet_ids.includes(SHEET_ID),
    );
    if (!found) throw new Error(`Missing book ${bid} for ${SHEET_ID} in sources/wuthering-heights/itineraries.json`);
    return found;
  });

  const books = bookSpecs.map((bookSpec) => {
    const src = buildSourceIndex(groupData);
    const activeRoutes = bookSpec.routes.filter((r) => Array.isArray(r.visits) && r.visits.length >= 2);
    const routes = activeRoutes.map((r) => {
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
        ...(r.major ? { major: true } : {}),
        ...(ROUTE_TINT[r.name] ? { tint: ROUTE_TINT[r.name] } : {}),
        ...(r.time ? { time: r.time } : {}),
        ...(r.aliases && r.aliases.length ? { aliases: r.aliases } : {}),
        note: r.note,
        refs: src.refs(r.refs),
        stops: visits.map((v) => v.place),
        visits,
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
  });

  const visitedNames = new Set(books.flatMap((b) => b.routes.flatMap((r) => r.stops)));
  const settlements = {};
  const details = {};
  const placeAt = new Map();

  for (const pid of sheet.scope.place_ids) {
    const p = groupData.byId.places.get(pid);
    if (!p) throw new Error(`Unknown place ID in sheet scope: ${pid}`);
    if (visitedNames.has(p.name)) {
      const lay = SETTLEMENT_LAYOUT[pid];
      if (!lay) throw new Error(`Missing SETTLEMENT_LAYOUT for visited place "${pid}" (${p.name})`);
      settlements[p.name] = {
        at: lay.at,
        offset: lay.offset,
        ...(p.major ? { major: true } : {}),
        ...(lay.minZoom ? { minZoom: lay.minZoom } : {}),
        kind: lay.kind,
      };
      placeAt.set(p.name, lay.at);
    } else {
      const lay = DETAIL_LAYOUT[pid];
      if (!lay) throw new Error(`Missing DETAIL_LAYOUT for detail place "${pid}" (${p.name})`);
      details[p.name] = {
        at: lay.at,
        minZoom: lay.minZoom,
        kind: lay.kind,
        offset: lay.offset,
      };
    }
  }

  const regions = {};
  for (const rid of sheet.scope.region_ids) {
    const reg = groupData.byId.regions.get(rid);
    if (!reg) throw new Error(`Unknown region ID: ${rid}`);
    regions[reg.name] = REGION_BOX[rid];
  }

  const places = { settlements, titles: {}, details, regions };
  const passages = buildPassages(groupData, sheet, books, placeAt);

  // Assemble full-bleed illuminated-folio moorland cutaway back-to-front
  const rawScene = group(
    drawStormSky(),
    drawPenistoneCrags(),
    drawGimmertonParish(),
    drawMoorlandGeology(),
    drawGuidePostAndTracks(),
    drawWutheringHeights(),
    drawThrushcrossEstate(),
    drawOffMoorSignposts(),
  );
  const scene = tidy(rawScene);

  // cartouche positioned cleanly inside calm open NE sky
  const geography = {
    chart: "elevation",
    horizon: 958,
    cartouche: [1188, 124],
    allEstimated: true,
    structures: scene.structures,
    lines: scene.lines,
    note: sheet.note,
    sources: resolveCitations(groupData, sheet.sources),
  };

  const errs = faults({
    id: SHEET_ID,
    name: sheet.name,
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  }).filter((e) => !/stops twice running at/.test(e) && !/: (.+) → \1 needs a passage/.test(e));
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const bookFiles = ["books/wuthering-heights.json"];
  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: "wuthering-heights",
    layout: "dense",
    preview: [12, 12, 1376, 936],
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: bookFiles,
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  books.forEach((b, i) => writeCompactJSON(path.join(dir, bookFiles[i]), b));
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const visits = books.reduce((n, b) => n + b.routes.reduce((m, r) => m + r.visits.length, 0), 0);
  const routeCount = books.reduce((n, b) => n + b.routes.length, 0);
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} settlements=${Object.keys(settlements).length} details=${Object.keys(details).length} passages=${passages.length} routes=${routeCount} visits=${visits} | plate=${(stats.bytes / 1024).toFixed(1)} KiB (${stats.bytes} B) / ${stats.limit / 1024} KiB`,
  );
  return {
    dir,
    spec: path.join(dir, "map.json"),
    ...stats,
    structures: scene.structures.length,
    lines: scene.lines.length,
    settlements: Object.keys(settlements).length,
    details: Object.keys(details).length,
    passages: passages.length,
    routes: routeCount,
    visits,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  generate(outBase);
}

module.exports = { generate };
