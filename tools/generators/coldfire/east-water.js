// Archival museum-print coastal waterline, style-native bathymetric wave band, seabed-clipped
// architectural reflections, style-native Prussian-ready geological bedrock strata, title
// plaque, and North-left compass datum for coldfire-east ("What the Water Shows", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink with
// guaranteed high-contrast white lettering on Blueprint sea & bedrock and crisp dark lettering
// on Folio & Ink.
// Strictly reference-only: ZERO dark-ground backdrop boxes, ZERO cartoon portraits, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, times, dice, shape, heightAt } = K;
const { facet, pen, strokes, joined, diamond, shadow } = P;

// High-to-mid-luma archival museum-print pigment palette (matching solar-whorl & coldfire-forest).
const PAL = {
  // 1. Coastal Granite, Terraced Limestone & Warm Accents
  stoneLit: "#f2e7ce",
  stoneMid: "#dfd0b0",
  stoneShd: "#c4b08c",
  stoneDk: "#a28d6b",
  graniteLt: "#cfd5d8",
  graniteMd: "#aeb7bd",
  graniteDk: "#8c979f",

  // 2. Mercia Terracotta, Brick Church, Timber & Gilded Accents
  clayLit: "#d6926c",
  clayMid: "#bf6f4e",
  clayDk: "#9a5238",
  ochreWarm: "#e6c47a",
  goldTrim: "#d2a246",
  crimson: "#b24c3e",
  barkMd: "#947a5e",
  barkDk: "#765f48",

  // 3. Coastal Meadow Turf & Pine Groves
  leafLt: "#c2d2ad",
  leafMd: "#a4bc94",
  leafDk: "#849e76",

  // 4. Volcanic Lava, Obsidian & Crystal Palace Prismatic Quartz/Slate
  lavaLit: "#9aa2ac",
  lavaMid: "#7d8794",
  lavaDk: "#636e7c",
  crystalRim: "#dce8ec",
  crystalLit: "#b8ccd6",
  crystalMid: "#92aab8",
  crystalDk: "#728a9a",

  // 5. Coastal Sea Depth, Glass & Pale White Trees
  waterLit: "#b2d2d8",
  waterDeep: "#749fae",
  glassTint: "#d4e8ec",
  boneWhite: "#f6efe0",
};

// Shared sea-level coastline datum across the entire Eastern & Southern Coast cutaway.
const SHORE = 548;

// Sculpted bathymetric seabed contour below the coastal water band (y=646..684):
// generously deep at the Inland Sea (x=80..220) and Sea of Dreams (x=1020..1120)
// so sea labels sit comfortably ON the open water with crisp contrast across all 3 styles.
const SEABED_CTRL = [
  [14, 656], [69, 668], [156, 672], [240, 654], [348, 658], [478, 650], [556, 646],
  [648, 658], [744, 648], [858, 662], [954, 650], [1006, 656], [1068, 682], [1116, 654],
  [1176, 648], [1222, 658], [1268, 654], [1338, 660], [1386, 652],
];
const SEABED = smooth(SEABED_CTRL, 18);
const seabedAt = (x) => heightAt(SEABED, Math.max(14, Math.min(1386, x)));

// Engraved 8-corner archival museum title plaque in the clean upper-left sky.
function drawTitlePlaque() {
  const x = 36, y = 28, w = 382, h = 118, c = 8;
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
  ].map(([px, py]) => diamond(px, py, 2.3, 2.3));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.4, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.65, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.goldTrim, false),
    pen([[x + 36, y + 46], [x + w - 36, y + 46]], 0.65, { press: [0.8, 0.8], curved: false }),
  );
}

// Style-native wave-hatched coastal water band (tint:null -> deep Prussian sea in Blueprint,
// archival turquoise in Folio, bright white in Ink), seabed-clipped architectural reflection
// shimmers, and style-native continuous geological bedrock strata (100% crisp white Blueprint
// lettering on every subterranean label!).
function drawWaterBandAndBedrock() {
  const parts = [];
  const baseY = 944;

  const waterTop = times(56, (i) => {
    const x = 14 + (i / 55) * (1386 - 14);
    return [x, SHORE + Math.sin(i * 1.35) * 1.0];
  });

  // 1. Style-native coastal sea & strait band (y = SHORE .. SEABED)
  parts.push(
    shape([...waterTop, ...SEABED.slice().reverse()], "water", null, "wave"),
    facet([
      ...SEABED.map(([x, y]) => [x, SHORE + (y - SHORE) * 0.62]),
      ...SEABED.slice().reverse(),
    ], PAL.waterDeep, false),
  );

  // 2. Continuous pure geological bedrock strata (style-native tint:null so Blueprint stays deep Prussian!)
  const midStratum = smooth(
    SEABED_CTRL.map(([x, y], i) => [x, Math.min(764, y + 86 + Math.sin(i * 1.1) * 7)]),
    20,
  );
  const deepStratum = smooth(
    SEABED_CTRL.map(([x, y], i) => [x, 868 + Math.cos(i * 0.85) * 6]),
    20,
  );
  const deepPoly = [...deepStratum, [1386, baseY], [14, baseY]];
  parts.push(
    shape([...SEABED, [1386, baseY], [14, baseY]], "masonry", null, "diagonal"),
    shape([...midStratum, [1386, baseY], [14, baseY]], "foundation", null, "cross"),
    shape(deepPoly, "foundation", null, "horizontal"),
    shadow(deepPoly),
    pen(SEABED, 1.2, { press: [0.95, 0.95] }),
    pen(waterTop, 1.25, { press: [1, 1] }),
  );

  // 3. Delicate engraved water reflection shimmer bars STRICTLY CLIPPED inside the water above SEABED!
  const reflectColumn = (cx, halfW, depth, rows, tint) => {
    const maxY = seabedAt(cx) - 10;
    const segs = [];
    for (let i = 0; i < rows; i++) {
      const t = (i + 0.5) / rows;
      const ry = SHORE + 8 + t * depth;
      if (ry >= maxY) continue;
      const w = halfW * (1 - 0.58 * t) * (i % 2 ? 0.85 : 1.05);
      segs.push([[cx - w, ry], [cx + w, ry]]);
    }
    return segs.length ? strokes(segs, 1.15, tint) : null;
  };
  parts.push(
    reflectColumn(250, 22, 68, 6, PAL.stoneLit),
    reflectColumn(348, 32, 84, 8, PAL.ochreWarm),
    reflectColumn(440, 24, 62, 5, PAL.clayLit),
    reflectColumn(648, 32, 78, 7, PAL.graniteLt),
    reflectColumn(864, 22, 68, 6, PAL.lavaLit),
    reflectColumn(1002, 18, 76, 7, PAL.clayMid),
    reflectColumn(1166, 26, 66, 5, PAL.boneWhite),
    reflectColumn(1338, 34, 88, 8, PAL.crystalRim),
  );

  // 4. Fine horizontal coastal water surface ripple strokes strictly inside open water above SEABED
  const rnd = dice(51);
  const ripples = [];
  for (let i = 0; i < 32; i++) {
    const rx = rnd(24, 1340);
    const ry = SHORE + 7 + rnd(0, 72);
    // Keep clear of sea title water windows (Inland Sea x=96..216, Sea of Dreams x=1014..1122)
    if ((rx > 86 && rx < 224 && ry > 588 && ry < 632) || (rx > 1004 && rx < 1130 && ry > 584 && ry < 640)) continue;
    const len = rnd(14, 34);
    const x2 = Math.min(1376, rx + len);
    if (ry >= Math.min(seabedAt(rx), seabedAt(x2)) - 10) continue;
    ripples.push([[rx, ry], [x2, ry]]);
  }
  parts.push(strokes(ripples, 0.65, PAL.waterDeep));

  // 5. Crisp engraved North-left / South-right architectural orientation datum bar in lower bedrock (y=908)
  const ox = 640, oy = 908;
  parts.push(
    facet([[ox, oy], [ox + 18, oy - 5.5], [ox + 14.5, oy], [ox + 18, oy + 5.5]], PAL.stoneLit, false),
    pen([[ox + 13, oy], [ox + 116, oy]], 1.4, { press: [1, 0.5] }),
    pen([[ox - 20, oy + 7], [ox - 20, oy - 7], [ox - 10, oy + 7], [ox - 10, oy - 7]], 1.5, { press: [1, 1], curved: false }),
    pen(smooth([[ox + 134, oy - 6], [ox + 127, oy - 6], [ox + 126, oy - 1], [ox + 134, oy + 1], [ox + 133, oy + 7], [ox + 126, oy + 7]], 4), 1.4, { press: [1, 1] }),
  );

  return group(parts);
}

// Sculpted broad geological mountain ridge using style-native tint:null "masonry" + subtle "shade"
// on the southern flank so mountains read warmly in Folio, crisp deep Prussian in Blueprint
// (guaranteeing high-contrast white mountain labels!), and crisp engraved grey in Ink.
function broadRidge(skyPts, baseY, seed) {
  const sky = rough(smooth(skyPts, 14), { amp: 1.8, seed, levels: 1, closed: false });
  const parts = [
    shape([...sky, [skyPts.at(-1)[0], baseY], [skyPts[0][0], baseY]], "masonry", null, "diagonal"),
    pen(sky, 1.0, { press: [0.9, 0.9] }),
  ];
  for (let i = 1; i < skyPts.length - 1; i++) {
    const prev = skyPts[i - 1], cur = skyPts[i], next = skyPts[i + 1];
    if (cur[1] < prev[1] && cur[1] <= next[1]) {
      const rightFlank = [cur];
      let j = i + 1;
      while (j < skyPts.length) {
        rightFlank.push(skyPts[j]);
        if (j < skyPts.length - 1 && skyPts[j + 1][1] < skyPts[j][1]) break;
        j++;
      }
      const last = rightFlank.at(-1);
      const spineMid = [cur[0] + (last[0] - cur[0]) * 0.14, (cur[1] + baseY) * 0.54];
      const footLeft = [cur[0] + (last[0] - cur[0]) * 0.22, baseY];
      parts.push(
        shadow([...rightFlank, [last[0], baseY], footLeft, spineMid]),
        pen([cur, spineMid, footLeft], 0.65, { tint: PAL.stoneDk, press: [0.7, 0.2] }),
      );
    }
  }
  return group(parts);
}

// Finely engraved tapered coastal pine tree (non-lollipop overlapping bough tiers).
function pineTree(x, y, h, w, tint = PAL.leafDk) {
  return group(
    facet([[x - 1.4, y], [x - 1.0, y - h * 0.3], [x + 1.0, y - h * 0.3], [x + 1.4, y]], PAL.barkDk, false),
    shape([
      [x, y - h],
      [x + w * 0.34, y - h * 0.62], [x + w * 0.18, y - h * 0.60],
      [x + w * 0.46, y - h * 0.32], [x + w * 0.24, y - h * 0.30],
      [x + w * 0.52, y - h * 0.12], [x - w * 0.52, y - h * 0.12],
      [x - w * 0.24, y - h * 0.30], [x - w * 0.46, y - h * 0.32],
      [x - w * 0.18, y - h * 0.60], [x - w * 0.34, y - h * 0.62],
    ], "interior", tint, null),
  );
}

module.exports = {
  PAL,
  SHORE,
  SEABED,
  seabedAt,
  drawTitlePlaque,
  drawWaterBandAndBedrock,
  broadRidge,
  pineTree,
};
