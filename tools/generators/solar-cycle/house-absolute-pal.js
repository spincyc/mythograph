// Shared archival museum-print palette, ground-line contour, and drafted architectural
// primitives for House Absolute (solar-house-absolute, standard: 3 cutaway).
// High-to-mid-luma mineral pigments matching solar-whorl so Folio (Parchment),
// Blueprint (Relief), and monochrome Ink print crisply at framed-print & laptop scales.
// Strictly reference-only: ZERO cast.js character figures, ZERO lollipop trees, ZERO sawtooth stairs.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, arc, box, times, dice, shade, shape, line, opening } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Cohesive archival museum-print pigment families (harmonized with whorl-shell.js PAL)
const PAL = {
  // 1. Cutaway Bedrock & Dressed Limestone Masonry (warm archival buff & umber-stone)
  rockOuter: "#cfc0a4",
  rockCrust: "#d9ccb4",
  rockDeep: "#c4b292",
  stoneLit: "#f2e7cf",
  stoneMid: "#dfd0b0",
  stoneShd: "#c5b28e",
  stoneDk: "#a48f6e",

  // 2. Botanical Parkland, Trees, Blossoms & Surface Pavilions
  leafLt: "#c2d2ad",
  leafMd: "#a6bd96",
  leafDk: "#8da682",
  hillFar: "#d6dfcc",
  hillMid: "#c3d1b8",
  barkDk: "#7a634c",
  barkMd: "#9a7f62",
  plumLit: "#eed4d8",
  plumMid: "#d9b4bc",
  plumDk: "#c29aa4",
  blossomLit: "#f7f0e2",
  blossomMid: "#e5d8c2",
  heliotropeLit: "#c2a8cf",
  heliotropeMid: "#9c80ad",
  tentCream: "#f4ead4",
  tileRoof: "#bf6f4e",
  tileDk: "#9c563a",

  // 3. Palace Interiors, Gilding, Amaranthine Velvet & Verdigris
  hallCream: "#f8f0dc",
  hallLit: "#efe2c4",
  hallWarm: "#e5d3b0",
  ochreLit: "#f2d892",
  ochreGold: "#dfb152",
  ochreDk: "#b38436",
  amaranthWash: "#e8d2d2",
  amaranthLit: "#c9858d",
  amaranthMid: "#ab616c",
  verdigrisLit: "#b4d6c4",
  verdigrisMid: "#7ea896",
  verdigrisDk: "#5c8576",

  // 4. Mirrors, Marble Galleries, Blue Chalcedony, Lapis & Water
  mirrorWash: "#e4edf2",
  mirrorGlass: "#c8e0ec",
  mirrorFlash: "#f4fbff",
  marbleLit: "#f2efe8",
  marbleMid: "#d8d5cc",
  marbleShd: "#b5b1a8",
  chalcedonyLit: "#b4d2e2",
  chalcedonyMid: "#82aac4",
  chalcedonyDk: "#5d86a4",
  lapisLit: "#86a8ce",
  lapisMid: "#5d82b0",
  waterLit: "#9ec4cc",
  waterMid: "#7ba7b4",

  // 5. Structural Iron, Crimson Glyph & Celestial Ornaments
  ironLit: "#c4ced6",
  ironMid: "#9eacb8",
  ironDk: "#748494",
  crimson: "#b8463e",
  sunDisc: "#e8a878",
  sunCore: "#f5cfa0",
  moonDisc: "#c8dec0",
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

// Engraved notched archival museum title plaque (8 chamfered corners matching solar-whorl).
function drawTitlePlaque() {
  const x = 1044, y = 24, w = 324, h = 88, c = 8;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.5;
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.4, 2.4));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.ochreGold, false),
    pen([[x + 36, y + 42], [x + w - 36, y + 42]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Genuine engraved landscape tree: gnarled branching trunk + 4 overlapping asymmetrical
// multi-lobed canopy boughs (NEVER circular lollipop discs on sticks!).
function sculptedTree(x, y, { h = 38, spread = 24, trunk = PAL.barkDk, leaf = PAL.leafMd, lit = PAL.leafLt, shd = null, seed = 11 } = {}) {
  const rnd = dice(seed);
  const darkLeaf = shd || shade(leaf, 0.86);
  const lean = rnd(-2.5, 2.5);
  const forkY = y - h * 0.44;

  // Tapered gnarled trunk splitting into three visible spreading limbs
  const mainTrunk = ribbon(
    smooth([[x - 1.5, y + 1.5], [x + lean * 0.4, y - h * 0.24], [x + lean, forkY]], 7),
    Math.max(3.6, h * 0.11),
    Math.max(1.9, h * 0.055),
  );
  const limbL = ribbon(
    smooth([[x + lean, forkY + 1], [x - spread * 0.24, y - h * 0.62], [x - spread * 0.46, y - h * 0.7]], 6),
    2.1,
    0.8,
  );
  const limbR = ribbon(
    smooth([[x + lean, forkY + 1], [x + spread * 0.26, y - h * 0.6], [x + spread * 0.48, y - h * 0.68]], 6),
    2.0,
    0.8,
  );
  const limbTop = ribbon(
    smooth([[x + lean, forkY], [x + lean * 0.6, y - h * 0.72]], 6),
    1.8,
    0.8,
  );

  // Build asymmetrical irregular ruffled foliage bough polygons
  const bough = (cx, cy, rx, ry, s, n = 9) => {
    const pts = times(n, (i) => {
      const a = (i / n) * Math.PI * 2;
      const flatBot = Math.sin(a) > 0.25 ? 0.72 : 1.0;
      const bump = 0.82 + (i % 2 === 0 ? 0.24 : -0.06) + rnd(-0.08, 0.08);
      return [cx + Math.cos(a) * rx * bump, cy + Math.sin(a) * ry * flatBot * bump];
    });
    return rough(pts, { amp: Math.min(rx, ry) * 0.24, seed: s, levels: 1, closed: true });
  };

  const lobeBackR = bough(x + spread * rnd(0.34, 0.46), y - h * rnd(0.62, 0.7), spread * 0.42, h * 0.22, seed + 2, 9);
  const lobeBackL = bough(x - spread * rnd(0.34, 0.46), y - h * rnd(0.66, 0.74), spread * 0.44, h * 0.22, seed + 4, 10);
  const lobeCenter = bough(x + lean * 0.5, y - h * rnd(0.8, 0.88), spread * 0.46, h * 0.24, seed + 6, 11);
  const lobeTopL = bough(x - spread * rnd(0.14, 0.24), y - h * rnd(0.86, 0.93), spread * 0.28, h * 0.14, seed + 8, 8);

  return group(
    // Rear shaded foliage boughs behind branches
    shape(lobeBackR, "interior", darkLeaf, null),
    shape(lobeBackL, "interior", leaf, null),
    // Branching gnarled trunk & limbs
    shape(mainTrunk, "roof", trunk, null),
    shape(limbL, "roof", trunk, null),
    shape(limbR, "roof", trunk, null),
    shape(limbTop, "roof", PAL.barkMd, null),
    // Foreground multi-lobed canopy crown + sunlit highlight bough
    shape(lobeCenter, "interior", leaf, null),
    facet(lobeTopL, lit, false),
    pen([...lobeCenter, lobeCenter[0]], 0.75, { press: [0.85, 0.85], curved: false }),
  );
}

// Irregular feathery multi-tuft parkland cypress / poplar (never smooth cones or eggs).
function poplar(x, y, { h = 26, w = 5.2, tint = PAL.leafDk, lit = PAL.leafMd, seed = 31 } = {}) {
  const rnd = dice(seed);
  const lean = rnd(-1.2, 1.2);
  const pts = [
    [x + lean, y - h],
    [x + lean * 0.8 + w * 0.34, y - h * 0.83],
    [x + lean * 0.6 + w * 0.22, y - h * 0.76],
    [x + lean * 0.5 + w * 0.56, y - h * 0.62],
    [x + lean * 0.3 + w * 0.36, y - h * 0.54],
    [x + w * 0.62, y - h * 0.38],
    [x + w * 0.36, y - h * 0.22],
    [x + w * 0.16, y - h * 0.13],
    [x - w * 0.16, y - h * 0.13],
    [x - w * 0.42, y - h * 0.24],
    [x - w * 0.58, y - h * 0.41],
    [x + lean * 0.3 - w * 0.34, y - h * 0.56],
    [x + lean * 0.5 - w * 0.52, y - h * 0.66],
    [x + lean * 0.7 - w * 0.28, y - h * 0.82],
  ];
  return group(
    pen([[x, y + 1], [x, y - h * 0.18]], 1.2, { tint: PAL.barkDk, curved: false }),
    shape(pts, "interior", tint, null),
    facet([pts[0], pts[13], pts[12], pts[11], pts[10], [x, y - h * 0.15]], lit, false),
  );
}

// Architectural cutaway stone surround (crisp double-walled section frame + dressed lintel & sill).
function chamberFrame(x, y, w, h, { thick = 6, cornice = true } = {}) {
  return group(
    shape(box(x - thick, y - thick, w + thick * 2, h + thick * 2), "masonry", null, "brick"),
    cornice && shape(box(x - thick - 1, y - thick, w + (thick + 1) * 2, 2.8), "masonry", PAL.stoneMid, null),
    shape(box(x - 1, y + h, w + 2, 3.0), "masonry", PAL.stoneShd, null),
  );
}

// Solid engraved architectural cutaway staircase (closed masonry stringer + real stepped stone treads
// + handrail + optional recessed under-stair closet — NEVER a floating sawtooth zigzag line!).
function archStairFlight(xFoot, yFoot, w, h, { steps = 9, flip = false, solid = true, rail = true, closet = false, tint = PAL.stoneMid } = {}) {
  const at = (dx) => (flip ? xFoot + w - dx : xFoot + dx);
  const topPts = [];
  for (let i = 0; i < steps; i++) {
    topPts.push([at((w * i) / steps), yFoot - (h * i) / steps]);
    topPts.push([at((w * i) / steps), yFoot - (h * (i + 1)) / steps]);
  }
  topPts.push([at(w), yFoot - h]);

  const body = solid
    ? [...topPts, [at(w), yFoot], [at(0), yFoot]]
    : [...topPts, [at(w), yFoot - h + 7], [at(6), yFoot], [at(0), yFoot]];

  const railPts = [[at(0), yFoot - 12], [at(w), yFoot - h - 12]];
  const posts = [0.05, 0.5, 0.95].map((t) => [
    [at(w * t), yFoot - h * t],
    [at(w * t), yFoot - h * t - 12],
  ]);

  const parts = [
    shape(body, "masonry", tint, solid ? "brick" : null),
    // Crisp engraved architectural stepped tread & riser profile (NO diagonal sawtooth slash!)
    pen(topPts, 1.0, { press: [1, 1], curved: false }),
  ];

  if (closet && solid) {
    const cx = flip ? xFoot + 5 : xFoot + w - 23;
    const cw = Math.min(20, w * 0.38);
    const ch = Math.min(34, h * 0.52);
    parts.push(
      shape(opening(cx, yFoot - ch, cw, ch, "round"), "roof", PAL.barkMd, null),
      shape(ring(cx + (flip ? cw - 4 : 4), yFoot - ch * 0.45, 1.5, 1.5, 6), "metal", PAL.ochreGold, null),
    );
  }

  if (rail) {
    parts.push(
      pen(railPts, 1.15, { press: [0.9, 0.9], curved: false }),
      strokes(posts, 0.7, PAL.stoneDk),
    );
  }

  return group(parts);
}

// Clean architectural cutaway vertical stairwell shaft (solid recessed shaft + parallel stone stringers
// + crisp stone step treads — renders identically in SVG plates AND Canvas2D interactive reader!).
function verticalStairShaft(cx, yTop, yBot, w = 14) {
  const hw = w * 0.5;
  const treads = [];
  for (let ty = yTop + 5; ty <= yBot - 4; ty += 5.5) {
    treads.push([[cx - hw + 1.5, ty], [cx + hw - 1.5, ty]]);
  }
  return group(
    shape(box(cx - hw, yTop, w, yBot - yTop), "cutaway", null, null),
    pen([[cx - hw + 1.5, yTop], [cx - hw + 1.5, yBot]], 0.85, { press: [0.9, 0.9], curved: false }),
    pen([[cx + hw - 1.5, yTop], [cx + hw - 1.5, yBot]], 0.85, { press: [0.9, 0.9], curved: false }),
    ...treads.map((pair) => line(pair, 0.45)),
  );
}

// Classical fluted architectural column with plinth, shaft flutes, and Doric/Ionic capital.
function flutedColumn(x, yTop, yBot, w = 8, { lit = PAL.marbleLit, mid = PAL.stoneLit, shd = PAL.stoneShd } = {}) {
  const hw = w * 0.5;
  return group(
    shape(box(x - hw * 1.45, yTop, w * 1.45, 4.0), "masonry", mid, null),
    shape(box(x - hw * 1.2, yTop + 4.0, w * 1.2, 2.5), "masonry", lit, null),
    shape(box(x - hw, yTop + 6.5, w, yBot - yTop - 12.5), "masonry", mid, null),
    facet(box(x - hw + 0.6, yTop + 7, w * 0.34, yBot - yTop - 13.5), lit, false),
    facet(box(x + hw * 0.2, yTop + 7, w * 0.3, yBot - yTop - 13.5), shd, false),
    pen([[x - hw * 0.12, yTop + 8], [x - hw * 0.12, yBot - 7]], 0.5, { press: [0.8, 0.8], curved: false }),
    shape(box(x - hw * 1.3, yBot - 6.0, w * 1.3, 2.8), "masonry", lit, null),
    shape(box(x - hw * 1.5, yBot - 3.2, w * 1.5, 3.2), "masonry", shd, null),
  );
}

// Suspended architectural chandelier / palace lamp fixture.
function palaceLamp(x, yCeiling, drop = 16) {
  const ly = yCeiling + drop;
  return group(
    pen([[x, yCeiling], [x, ly - 3]], 0.85, { press: [0.9, 0.9], curved: false }),
    shape([[x - 5.5, ly - 1.5], [x + 5.5, ly - 1.5], [x + 3.4, ly + 3.2], [x - 3.4, ly + 3.2]], "metal", PAL.ochreGold, null),
    shape(ring(x, ly - 2.2, 2.4, 2.0, 8), "glass", PAL.ochreLit, null),
  );
}

// Classical carved marble garden monument on stepped plinth.
function marbleMonument(x, y, scale = 1) {
  const s = scale;
  return group(
    shape(box(x - 10 * s, y - 5 * s, 20 * s, 5 * s), "masonry", PAL.stoneMid, null),
    shape(box(x - 7.5 * s, y - 12 * s, 15 * s, 7 * s), "masonry", PAL.marbleLit, null),
    shape(
      [
        [x - 5.5 * s, y - 12 * s], [x - 6.2 * s, y - 34 * s], [x - 5.0 * s, y - 48 * s],
        [x, y - 54 * s], [x + 5.0 * s, y - 48 * s], [x + 6.2 * s, y - 34 * s], [x + 5.5 * s, y - 12 * s],
      ],
      "masonry",
      PAL.marbleLit,
      null,
    ),
    facet([[x, y - 53 * s], [x + 4.5 * s, y - 47 * s], [x + 5.6 * s, y - 34 * s], [x + 5.0 * s, y - 12.5 * s], [x, y - 12.5 * s]], PAL.marbleMid, false),
    shape(ring(x, y - 58 * s, 3.8 * s, 4.4 * s, 10), "masonry", PAL.marbleLit, null),
    pen([[x - 2 * s, y - 44 * s], [x - 2.4 * s, y - 14 * s]], 0.55, { press: [0.8, 0.8], curved: false }),
    pen([[x + 2 * s, y - 44 * s], [x + 2.4 * s, y - 14 * s]], 0.55, { press: [0.8, 0.8], curved: false }),
  );
}

// Shared room bounds so every architectural module, passage, and overlay stays geometrically locked.
// Columns of the two entrances to the surveillance gallery. Both continue
// across the masonry between levels and carry optional route lines.
const SECRET = { fountain: 936, hillock: 1096, arras: 726 };

const ROOMS = {
  // Tier 1 (y = 298..410)
  greenChimes: { x: 46, y: 264, w: 138, h: 284 },
  pictureGallery: { x: 204, y: 298, w: 418, h: 110 },
  chamberPicture: { x: 642, y: 298, w: 192, h: 110 },
  wellOrchids: { x: 858, y: 292, w: 198, h: 124 },
  abscititious: { x: 1082, y: 298, w: 126, h: 112 },
  hypotherm: { x: 1226, y: 298, w: 126, h: 112 },
  // Tier 2 (y = 464..616) — Hypogeum Apotropaic cleanly partitioned from Antechamber!
  apotropaicLeft: { x: 204, y: 466, w: 138, h: 140 },
  antechamber: { x: 354, y: 470, w: 320, h: 136 },
  apotropaicRight: { x: 686, y: 466, w: 68, h: 140 },
  theclaMirror: { x: 776, y: 466, w: 120, h: 120 },
  secretHouse: { x: 918, y: 464, w: 190, h: 154 },
  archedLoggia: { x: 1126, y: 466, w: 230, h: 62 },
  pathOfAir: { x: 1126, y: 528, w: 230, h: 88 },
  // Tier 3 (y = 664..928) — Narrow Secretive Stair shifted right of oculus & grounded onto real landing + steps!
  escapeStair: { x: 536, y: 606, w: 44, h: 164 },
  mirrorStore: { x: 58, y: 716, w: 106, h: 206 },
  chamberMirrors: { x: 168, y: 668, w: 484, h: 254 },
  hypogeumAmaranthine: { x: 694, y: 664, w: 672, h: 264 },
};

module.exports = {
  PAL,
  ROOMS,
  SECRET,
  groundY,
  drawTitlePlaque,
  sculptedTree,
  poplar,
  chamberFrame,
  archStairFlight,
  verticalStairShaft,
  flutedColumn,
  palaceLamp,
  marbleMonument,
};
