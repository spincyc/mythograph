// Architectural & topographic panoramic elevation geometry for war-worlds-dead-london.
// Unified standard-3 archival museum-print cutaway (solar-whorl pattern):
//   - horizon: 960, strictly reference-only at rest (sOf = 0, tOf = 0, zero cast.js figures)
//   - Style-native tint: null on ALL terrain, hills, urban plain, rivers, canals, parks,
//     terrace strips, earthwork ramparts, and foreground subsoil strata so Folio stays warm
//     parchment, Blueprint renders authentic deep Prussian navy with 100% crisp white labels,
//     and monochrome Ink prints sharp copperplate architectural linework.
//   - Drafted classical Victorian London terraces & connected urban streets (zero generic
//     sawtooth skyline strips, zero floating isolated rectangles, zero unlabelled compass inset).
//   - Resting Primrose Hill Redoubt holds strictly sculpted concentric earthwork ramparts +
//     crater floor (Martian machinery lives cleanly inside the toggleable overlay!).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const {
  shape,
  line,
  group,
  box,
  ring,
  arc,
  smooth,
  rough,
  ribbon,
  times,
  opening,
} = K;
const { pen, facet, joined, strokes, diamond } = P;

// Restrained museum pigment accents strictly for small non-text-bearing architectural
// details (St. Paul's dome, Albert Hall terracotta, canal bridge brick, woodland copses).
const PAL = {
  brickLit: "#c98566",
  brickMid: "#ad674a",
  brickDk: "#7f442e",
  ironLit: "#9aa8b2",
  ironMid: "#7d8d99",
  ironDk: "#566470",
  brass: "#c89e48",
  leafLt: "#9db086",
  leafMd: "#7c9469",
  leafDk: "#59704c",
};

// Top-Right Archival Museum Title Cartouche Frame (style-native cutaway fill, crisp c.pen rules)
function drawTitlePlaque() {
  const x = 868, y = 34, w = 490, h = 104, c = 10;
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
  ].map(([px, py]) => diamond(px, py, 2.5, 2.5));

  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.45, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.85, { press: [1, 1], curved: false }),
    facet(joined(pins), PAL.brass, false),
    pen([[x + 48, y + 47], [x + w - 48, y + 47]], 0.9, { press: [0.9, 0.9], curved: false }),
  );
}

// Organic multi-lobed park tree grove cluster
function treeCopse(x, y, rx, ry, tint, seed) {
  const a = rough(ring(x, y, rx, ry, 9), { amp: 2.2, seed, levels: 1 });
  const b = rough(ring(x + rx * 0.62, y + ry * 0.16, rx * 0.72, ry * 0.76, 8), { amp: 1.8, seed: seed + 1, levels: 1 });
  return group(
    facet(b, tint, false),
    pen([...b, b[0]], 0.8, { press: [0.9, 0.9], curved: false }),
    facet(a, tint, false),
    pen([...a, a[0]], 0.85, { press: [0.9, 0.9], curved: false }),
  );
}

// Drafted classical 1890s Victorian London terrace block (stucco masonry, cornice, mansard/pitched roof, windows)
function classicalTerrace(x, y, w, h, { bays = 5, pitched = false, roofTint = PAL.ironDk, pediment = false } = {}) {
  const parts = [
    shape(box(x, y, w, h), "masonry", null, "brick"),
    shape(box(x - 1.5, y - 3, w + 3, 3.5), "masonry", null, null),
  ];
  if (pitched) {
    parts.push(shape([[x - 2, y - 3], [x + w * 0.5, y - 11], [x + w + 2, y - 3]], "roof", roofTint, null));
  } else {
    parts.push(shape([[x, y - 3], [x + 4, y - 9], [x + w - 4, y - 9], [x + w, y - 3]], "roof", roofTint, null));
  }
  if (pediment) {
    const cx = x + w * 0.5;
    parts.push(shape([[cx - 12, y - 3], [cx, y - 11], [cx + 12, y - 3]], "masonry", null, null));
  }
  // Engraved window bay ticks in style-native c.pen ink
  const step = w / (bays + 1);
  const wins = times(bays, (i) => box(x + step * (i + 1) - 2, y + 4.5, 4, Math.min(6.5, h - 8)));
  if (h >= 14) parts.push(shape(joined(wins), "interior", null, null));
  return group(parts);
}

// Layer 1: Distant Surrey Hills, Norwood Ridge, The Crystal Palace & River Thames Ribbon (flush x=14..1386)
// ALL terrain, plain, and river polygons use style-native tint: null so Blueprint stays Prussian navy!
function drawHorizonAndThames() {
  const parts = [];

  const downs = smooth([
    [14, 240], [160, 232], [320, 224], [460, 218], [560, 222],
    [720, 230], [890, 226], [1070, 220], [1230, 232], [1386, 238],
  ], 18);
  const norwood = smooth([
    [14, 260], [190, 256], [350, 248], [466, 232], [520, 224],
    [580, 232], [720, 252], [910, 256], [1120, 246], [1270, 242], [1386, 252],
  ], 18);
  parts.push(
    shape([...downs, [1386, 318], [14, 318]], "foundation", null, "horizontal"),
    shape([...norwood, [1386, 334], [14, 334]], "masonry", null, "horizontal"),
    pen(downs, 1.0, { press: [0.95, 0.95] }),
    pen(norwood, 1.15, { press: [0.95, 0.95] }),
  );

  // THE CRYSTAL PALACE — vaulted glass hall & twin silver water towers on Norwood ridge
  const cx = 516, cy = 226;
  parts.push(
    shape(box(cx - 24, cy - 8, 48, 10), "glass", null, null),
    shape(arc(cx, cy - 8, 12, 10, 180, 360, 10).concat([[cx + 12, cy - 8], [cx - 12, cy - 8]]), "glass", null, null),
    shape(box(cx - 32, cy - 44, 5.5, 46), "metal", PAL.ironLit, null),
    shape(box(cx + 26.5, cy - 44, 5.5, 46), "metal", PAL.ironLit, null),
    shape([[cx - 34, cy - 44], [cx - 29.2, cy - 50], [cx - 24.5, cy - 44]], "metal", PAL.ironDk, null),
    shape([[cx + 24.5, cy - 44], [cx + 29.2, cy - 50], [cx + 34, cy - 44]], "metal", PAL.ironDk, null),
  );

  // South & Central London urban plain extending cleanly behind Primrose Hill (y=666, style-native tint: null!)
  const plainTop = smooth([
    [14, 276], [260, 278], [560, 280], [880, 278], [1160, 272], [1386, 276],
  ], 20);
  parts.push(
    shape([...plainTop, [1386, 666], [14, 666]], "interior", null, null),
    pen(plainTop, 1.1, { press: [0.95, 0.95] }),
    // Sweeping wave-hatched River Thames ribbon flush edge-to-edge (style-native "water", tint: null!)
    shape(
      smooth([
        [14, 302], [210, 306], [420, 303], [640, 300], [920, 304], [1168, 304], [1386, 296],
        [1386, 318], [1180, 326], [910, 324], [630, 320], [420, 324], [200, 327], [14, 323],
      ], 16, true),
      "water",
      null,
      "wave",
    ),
    // PUTNEY BRIDGE — multi-arch masonry bridge spanning the western Thames curve (x=1192..1262)
    shape(box(1192, 307, 70, 13), "masonry", null, "brick"),
    ...times(4, (i) => shape(opening(1197 + i * 16, 312, 11.5, 8.5, "round"), "water", null, null)),
  );

  return group(parts);
}

// Layer 2: Engraved 1890s London Landmarks & Drafted Classical Terrace Quarters (ZERO sawtooth strips!)
function drawLondonSkylineLandmarks() {
  const parts = [];

  // Connected Victorian London east-west boulevard bands (Strand / Oxford St / Marylebone Rd) in crisp cable ink
  parts.push(
    line([[140, 372], [1386, 372]], 1.2, "cable"),
    line([[140, 416], [1386, 416]], 1.2, "cable"),
  );

  // Drafted classical London terrace blocks along the northern & central urban quarters (replacing sawtooth strips!)
  parts.push(
    classicalTerrace(234, 354, 72, 18, { bays: 4, roofTint: PAL.ironDk }),
    classicalTerrace(318, 352, 68, 20, { bays: 4, pediment: true, roofTint: PAL.ironMid }),
    classicalTerrace(574, 354, 84, 18, { bays: 5, roofTint: PAL.ironDk }),
    classicalTerrace(672, 352, 64, 20, { bays: 4, pediment: true, roofTint: PAL.ironMid }),
    classicalTerrace(234, 396, 82, 20, { bays: 5, roofTint: PAL.ironMid }),
    classicalTerrace(332, 398, 78, 18, { bays: 4, roofTint: PAL.ironDk }),
    classicalTerrace(422, 396, 62, 20, { bays: 3, pediment: true, roofTint: PAL.ironMid }),
    classicalTerrace(574, 398, 76, 18, { bays: 4, roofTint: PAL.ironDk }),
    classicalTerrace(666, 396, 80, 18, { bays: 5, pediment: true, roofTint: PAL.ironMid }),
    classicalTerrace(982, 396, 72, 18, { bays: 4, roofTint: PAL.ironMid }),
    classicalTerrace(1070, 396, 86, 18, { bays: 5, roofTint: PAL.ironDk }),
    classicalTerrace(1174, 396, 84, 18, { bays: 4, pediment: true, roofTint: PAL.ironMid }),
    classicalTerrace(1274, 396, 96, 18, { bays: 5, roofTint: PAL.ironDk }),
    // Slender engraved London parish church spires anchoring the City & West End horizon
    ...[220, 396, 660, 1138].map((sx, idx) => {
      const sy = 354 + (idx % 2) * 4;
      return group(
        shape(box(sx - 3.5, sy - 18, 7, 18), "masonry", null, null),
        shape([[sx - 4.5, sy - 18], [sx, sy - 42], [sx + 4.5, sy - 18]], "roof", PAL.ironDk, null),
      );
    }),
  );

  // 1. ST. PAUL'S CATHEDRAL (x=172, y=330) — Wren's peristyle drum, dome with western breach, lantern & twin towers
  const px = 172, py = 330;
  parts.push(
    shape(box(px - 62, py - 32, 118, 32), "masonry", null, "brick"),
    shape([[px + 8, py - 32], [px + 28, py - 44], [px + 48, py - 32]], "masonry", null, null),
    shape(box(px + 2, py - 60, 13, 60), "masonry", null, null),
    shape(box(px + 41, py - 60, 13, 60), "masonry", null, null),
    shape([[px + 3, py - 60], [px + 8.5, py - 74], [px + 14, py - 60]], "roof", PAL.ironDk, null),
    shape([[px + 42, py - 60], [px + 47.5, py - 74], [px + 53, py - 60]], "roof", PAL.ironDk, null),
    shape(box(px - 44, py - 70, 42, 38), "masonry", null, null),
    strokes(times(7, (i) => [[px - 40 + i * 5.6, py - 68], [px - 40 + i * 5.6, py - 36]]), 0.95, null),
    shape(
      [...arc(px - 23, py - 70, 22, 32, 180, 360, 16), [px - 1, py - 70], [px - 45, py - 70]],
      "metal",
      PAL.ironMid,
      "horizontal",
    ),
    // Jagged western breach in St. Paul's dome revealing exposed structural ribs
    shape(
      [[px - 14, py - 92], [px - 6, py - 88], [px - 3, py - 74], [px - 11, py - 71], [px - 17, py - 82]],
      "cutaway",
      null,
      null,
    ),
    pen([[px - 11, py - 91], [px - 9, py - 72]], 1.0, { press: [1, 1] }),
    shape(box(px - 27, py - 114, 8, 14), "masonry", null, null),
    pen([[px - 23, py - 114], [px - 23, py - 126]], 1.2, { press: [1, 1] }),
    pen([[px - 27, py - 122], [px - 19, py - 122]], 1.1, { press: [1, 1] }),
  );

  // 2. ST. MARTIN'S-LE-GRAND (General Post Office neoclassical colonnade RIGHT BESIDE St. Paul's in the City!)
  parts.push(
    shape(box(38, 344, 62, 24), "masonry", null, "brick"),
    shape(box(36, 340, 66, 5), "masonry", null, null),
    shape([[48, 340], [69, 332], [90, 340]], "masonry", null, null),
    strokes(times(7, (i) => [[45 + i * 8, 345], [45 + i * 8, 367]]), 1.05, null),
  );

  // 3. WESTMINSTER IN RUINS (x=442, y=336) — Big Ben Clock Tower, Victoria Tower & Parliament frontage
  const wx = 442, wy = 336;
  parts.push(
    shape(
      [
        [wx - 48, wy], [wx - 48, wy - 18], [wx - 34, wy - 24], [wx - 22, wy - 14],
        [wx - 6, wy - 22], [wx + 12, wy - 14], [wx + 32, wy - 20], [wx + 48, wy - 12], [wx + 48, wy],
      ],
      "masonry",
      null,
      "brick",
    ),
    shape(box(wx - 39, wy - 50, 12, 50), "masonry", null, null),
    shape(ring(wx - 33, wy - 42, 3.6, 3.6, 10), "cutaway", null, null),
    shape([[wx - 39, wy - 50], [wx - 33, wy - 64], [wx - 27, wy - 50]], "roof", PAL.ironDk, null),
    shape(box(wx + 22, wy - 58, 16, 58), "masonry", null, null),
    shape(box(wx + 21, wy - 63, 4.5, 5), "masonry", null, null),
    shape(box(wx + 34.5, wy - 61, 4.5, 3), "masonry", null, null),
  );

  // 4. THE LANGHAM HOTEL (Portland Place Italianate pavilion & conical turret, x=522, y=422)
  const lx = 522, ly = 422;
  parts.push(
    shape(box(lx - 32, ly - 38, 64, 38), "masonry", null, "brick"),
    shape(box(lx - 34, ly - 41, 68, 4), "masonry", null, null),
    shape([[lx - 32, ly - 41], [lx - 26, ly - 50], [lx + 26, ly - 50], [lx + 32, ly - 41]], "roof", PAL.ironDk, null),
    shape(box(lx - 28, ly - 54, 15, 54), "masonry", null, null),
    shape([[lx - 28, ly - 54], [lx - 20.5, ly - 68], [lx - 13, ly - 54]], "roof", PAL.ironMid, null),
    shape(joined(times(6, (i) => box(lx - 10 + i * 7, ly - 32, 4, 7))), "interior", null, null),
    shape(joined(times(6, (i) => box(lx - 10 + i * 7, ly - 18, 4, 7))), "interior", null, null),
  );

  // 5. HYDE PARK, SERPENTINE & MARBLE ARCH (x=780..966, y=364..422) — style-native foundation + water (tint: null!)
  parts.push(
    shape(
      smooth([[820, 392], [858, 366], [936, 366], [968, 392], [934, 422], [852, 422]], 12, true),
      "foundation",
      null,
      "horizontal",
    ),
    shape(smooth([[850, 382], [896, 376], [944, 382], [938, 392], [894, 388], [854, 392]], 10, true), "water", null, "wave"),
    shape(box(780, 386, 34, 22), "masonry", null, null),
    shape(box(778, 382, 38, 4.5), "masonry", null, null),
    shape(opening(792, 392, 10, 16, "round"), "interior", null, null),
    shape(opening(783, 396, 6, 12, "round"), "interior", null, null),
    shape(opening(804, 396, 6, 12, "round"), "interior", null, null),
  );

  // 6. SOUTH KENSINGTON — IMPERIAL INSTITUTE TOWER, ROYAL ALBERT HALL & WALHAM GREEN
  const ix = 1024, iy = 354;
  const ax = 1086, ay = 358;
  parts.push(
    shape(box(ix - 24, iy - 16, 48, 16), "masonry", null, null),
    shape(box(ix - 6, iy - 48, 12, 48), "masonry", null, null),
    shape(arc(ix, iy - 48, 6, 10, 180, 360, 10).concat([[ix + 6, iy - 48], [ix - 6, iy - 48]]), "metal", PAL.leafMd, null),
    shape(box(ax - 24, ay - 18, 48, 18), "masonry", PAL.brickLit, "brick"),
    shape(box(ax - 26, ay - 21, 52, 4), "masonry", null, null),
    shape(arc(ax, ay - 21, 22, 14, 180, 360, 14).concat([[ax + 22, ay - 21], [ax - 22, ay - 21]]), "glass", null, null),
    classicalTerrace(1134, 350, 56, 18, { bays: 4, pitched: true, roofTint: PAL.brickMid }),
  );

  return group(parts);
}

// Layer 3: Connected Victorian Street Grid, Nash Terraces, Regent's Park Basin, Regent's Canal & Cabmen's Shelter
function drawRegentsParkAndCanal() {
  const parts = [];

  // Connected perspective street avenues (Portland Place, Baker St, Park Rd, St. John's Wood Rd) in crisp cable ink
  parts.push(
    line([[516, 424], [462, 486], [362, 594]], 1.25, "cable"),
    line([[714, 462], [786, 408]], 1.25, "cable"),
    line([[968, 488], [1078, 532]], 1.25, "cable"),
    line([[1078, 532], [1186, 488], [1316, 464]], 1.25, "cable"),
    line([[36, 486], [446, 486]], 1.2, "cable"),
    line([[972, 486], [1186, 486]], 1.2, "cable"),
    line([[36, 544], [434, 544]], 1.2, "cable"),
    // Nash white stucco Regency terrace blocks aligned along connected street avenues
    classicalTerrace(182, 468, 96, 20, { bays: 5, pediment: true, roofTint: PAL.ironDk }),
    classicalTerrace(300, 468, 102, 20, { bays: 5, roofTint: PAL.ironMid }),
    classicalTerrace(218, 526, 114, 20, { bays: 6, pediment: true, roofTint: PAL.ironDk }),
    // St. John's Wood classical stucco terrace villas aligned to Park Road & St. John's Wood Road
    classicalTerrace(996, 444, 68, 18, { bays: 4, roofTint: PAL.ironMid }),
    classicalTerrace(1082, 460, 66, 18, { bays: 4, pediment: true, roofTint: PAL.ironDk }),
  );

  // Broad landscaped basin of REGENT'S PARK (style-native foundation, tint: null -> white label in Blueprint!)
  const parkBasin = smooth([
    [438, 526], [516, 474], [648, 456], [794, 460], [924, 486],
    [974, 536], [928, 586], [796, 608], [634, 610], [496, 588], [438, 558],
  ], 16, true);
  parts.push(
    shape(parkBasin, "foundation", null, "horizontal"),
    // Curved inner park carriage drive & promenade oval (crisp cable ink)
    line(smooth([[482, 534], [588, 484], [744, 478], [886, 504], [932, 542], [868, 584], [696, 594], [534, 578]], 16, true), 1.2, "cable"),
    // Regent's Park ornamental boating lake (style-native water, tint: null!)
    shape(
      smooth([[642, 502], [716, 492], [786, 500], [810, 514], [756, 522], [682, 520]], 12, true),
      "water",
      null,
      "wave",
    ),
    // Varied organic multi-lobed woodland copses around Regent's Park perimeter
    treeCopse(496, 522, 18, 12, PAL.leafDk, 51),
    treeCopse(556, 492, 20, 12, PAL.leafMd, 52),
    treeCopse(844, 494, 19, 12, PAL.leafMd, 53),
    treeCopse(906, 532, 18, 12, PAL.leafDk, 54),
    treeCopse(542, 570, 20, 12, PAL.leafDk, 55),
    treeCopse(842, 574, 18, 11, PAL.leafMd, 56),
    // Classical Nash stucco terrace fronting Baker Street & Regent's Park
    classicalTerrace(672, 456, 86, 15, { bays: 5, pediment: true, roofTint: PAL.ironMid }),
    // THE CABMEN'S SHELTER on Harrow Road (x=1306..1340, y=450..466)
    shape(box(1306, 450, 34, 16), "masonry", PAL.leafDk, null),
    shape([[1302, 450], [1323, 438], [1344, 450]], "roof", PAL.brickDk, null),
    shape(joined([box(1312, 454, 6, 6), box(1324, 454, 6, 6)]), "cutaway", null, null),
  );

  // REGENT'S CANAL curving smoothly edge-to-edge (style-native "water", tint: null!)
  const canalCurve = smooth([
    [14, 608], [210, 612], [440, 610], [690, 606], [932, 586], [1078, 536], [1218, 498], [1386, 482],
  ], 18);
  parts.push(
    shape(ribbon(canalCurve, 15, 13), "water", null, "wave"),
    // THE BRIDGE OVER THE REGENT'S CANAL — single brick arched bridge (x=1060..1096, y=520..542)
    shape(box(1060, 520, 36, 22), "masonry", PAL.brickLit, "brick"),
    shape(opening(1066, 529, 24, 13, "round"), "water", null, null),
    // ALBERT TERRACE (broken fire-gutted brick terrace at eastern Primrose Hill foot, x=36..136)
    shape(
      [[38, 602], [38, 540], [58, 550], [74, 532], [96, 552], [116, 540], [128, 560], [138, 602]],
      "masonry",
      null,
      "brick",
    ),
    shape([[52, 538], [58, 484], [64, 538]], "masonry", null, null),
    // ST. EDMUND'S TERRACE classical stucco villa at western Primrose Hill foot (x=1192..1254)
    classicalTerrace(1192, 566, 62, 22, { bays: 4, pitched: true, roofTint: PAL.brickDk }),
  );

  return group(parts);
}

// Layer 4: Foreground PRIMROSE HILL Earthwork Redoubt & Subsoil Strata (flush x=14..1386)
// Strictly reference-only clean earthworks at rest (ZERO baked Martian tripod/flying-machine/cylinder!).
// ALL terrain, ramparts, basin floor, and subsoil strata use style-native tint: null!
function drawPrimroseHillRedoubt() {
  const parts = [];

  // Primrose Hill turf dome sweeping edge-to-edge (x=14..1386, y=614..858)
  const hillCrest = smooth([
    [14, 652], [180, 626], [380, 614], [540, 626], [700, 636],
    [860, 626], [1020, 614], [1220, 626], [1386, 652],
  ], 20);
  const midStratum = smooth([[14, 858], [460, 864], [940, 864], [1386, 858]], 20);
  const deepStratum = smooth([[14, 914], [460, 918], [940, 918], [1386, 914]], 20);

  parts.push(
    shape([...hillCrest, [1386, 946], [14, 946]], "foundation", null, "horizontal"),
    // Unobstructed foreground subsoil band (y=858..914) framing "PRIMROSE HILL" cleanly!
    shape([...midStratum, [1386, 946], [14, 946]], "masonry", null, "diagonal"),
    shape([...deepStratum, [1386, 946], [14, 946]], "foundation", null, "cross"),
    pen(hillCrest, 1.4, { press: [1, 1] }),
    pen(midStratum, 1.1, { press: [0.95, 0.95] }),
    pen(deepStratum, 1.1, { press: [0.95, 0.95] }),
    // Primrose Hill park footpaths curving up the eastern & western flanks in crisp cable ink
    line(smooth([[120, 774], [240, 738], [344, 742]], 14), 1.2, "cable"),
    line(smooth([[1054, 742], [1166, 756], [1268, 784]], 14), 1.2, "cable"),
  );

  // GREAT MARTIAN REDOUBT — Sculpted Stepped Concentric Earthwork Ramparts & Crater Basin Floor
  const outerRim = smooth([
    [340, 732], [386, 646], [536, 632], [700, 640], [864, 632],
    [1014, 646], [1054, 732], [976, 818], [824, 846], [576, 846], [424, 818],
  ], 18, true);
  const innerRim = smooth([
    [402, 736], [446, 672], [568, 660], [700, 666], [832, 660],
    [954, 672], [992, 736], [924, 798], [798, 822], [602, 822], [476, 798],
  ], 16, true);
  const floorRing = smooth([
    [458, 744], [520, 718], [620, 712], [780, 712], [880, 718], [940, 744],
    [896, 788], [786, 804], [614, 804], [504, 788],
  ], 14, true);

  parts.push(
    shape(outerRim, "masonry", null, "diagonal"),
    shape(innerRim, "foundation", null, "cross"),
    shape(floorRing, "cutaway", null, null),
    pen([...outerRim, outerRim[0]], 1.25, { press: [1, 1] }),
    pen([...innerRim, innerRim[0]], 1.1, { press: [1, 1] }),
    pen([...floorRing, floorRing[0]], 1.0, { press: [1, 1] }),
  );

  return group(parts);
}

function buildDeadLondonScene() {
  return group(
    drawHorizonAndThames(),
    drawLondonSkylineLandmarks(),
    drawRegentsParkAndCanal(),
    drawPrimroseHillRedoubt(),
    drawTitlePlaque(),
  );
}

module.exports = {
  PAL,
  drawTitlePlaque,
  buildDeadLondonScene,
};
