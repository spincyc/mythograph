// Archival museum-print architectural pedigree elevation art for
// wuthering-heights ("Two Families and a Stranger", tier: "relations", standard: 3).
// Shared Folio / Blueprint / Ink language: ALL cards, architectural wing bays,
// legend panels, and title plaques use style-native tint: null so Blueprint renders
// crisp white text on Prussian navy while Folio stays warm archival parchment and
// Ink stays sharp copperplate. Every single one of the 9 pedigree symbols uses a
// distinct shape/dash/ornament encoding so monochrome Ink is 100% unambiguous, and
// every drawn symbol matches the 3x3 archival legend 1-to-1.
// Strictly reference-only: ZERO cast.js cartoon portraits, ZERO K.belongs() owners.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, ring, arc, box, shape, line } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained archival accent pigments used ONLY on non-text decorative rules, rings, and lineage coding.
const PAL = {
  earnshaw: "#8c4a2e",
  linton: "#386b7a",
  heathcliff: "#5e6872",
  crimson: "#a62e2a",
  gold: "#d8a444",
};

// Exact framed card bounding boxes [x, y, w, h] for all 15 scoped entities.
const CARDS = {
  // Generation 0: Stone lintel ancestor crest over Earnshaw wing
  "hareton-of-1500": [120, 102, 326, 56],

  // Generation 1: The Old People
  "old-mrs-earnshaw": [44, 194, 184, 70],
  "old-mr-earnshaw": [266, 194, 180, 70],
  "first-heathcliff": [460, 194, 134, 70],
  "old-mr-linton": [856, 194, 196, 70],
  "old-mrs-linton": [1108, 194, 196, 70],

  // Generation 2: The Children of 1771
  "frances-earnshaw": [42, 362, 166, 80],
  "hindley-earnshaw": [240, 362, 166, 80],
  "catherine-earnshaw": [424, 362, 168, 80],
  heathcliff: [614, 328, 172, 128],
  "edgar-linton": [842, 362, 196, 80],
  "isabella-linton": [1142, 362, 196, 80],

  // Generation 3: The Cousins
  "hareton-earnshaw": [216, 576, 206, 82],
  "cathy-linton": [596, 576, 208, 82],
  "linton-heathcliff": [910, 576, 208, 82],
};

// House tint accent for each entity's slim top heraldic rule (non-text decorative accent).
const HOUSE_BAR = {
  "hareton-of-1500": PAL.earnshaw,
  "old-mrs-earnshaw": PAL.earnshaw,
  "old-mr-earnshaw": PAL.earnshaw,
  "first-heathcliff": PAL.earnshaw,
  "hindley-earnshaw": PAL.earnshaw,
  "frances-earnshaw": PAL.heathcliff,
  "catherine-earnshaw": PAL.earnshaw,
  "hareton-earnshaw": PAL.earnshaw,
  "old-mr-linton": PAL.linton,
  "old-mrs-linton": PAL.linton,
  "edgar-linton": PAL.linton,
  "isabella-linton": PAL.linton,
  "cathy-linton": PAL.linton,
  heathcliff: PAL.heathcliff,
  "linton-heathcliff": PAL.heathcliff,
};

// Chamfered 8-corner museum card/plaque (style-native cutaway + optional scaffold inner rule).
function chamferCard(x, y, w, h, { barTint = null, c = 6, accent = false } = {}) {
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 3.6;
  const inner = [
    [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
    [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
  ];
  const parts = [
    shape(outer, "cutaway", null, null),
    accent && shape(inner, "scaffold", null, null),
  ];
  if (barTint) {
    parts.push(facet(box(x + c + 2, y + 2, w - (c + 2) * 2, 4.2), barTint, false));
  }
  return group(parts);
}

// ---- 9 Distinct Pedigree Lineage & Relation Primitives (1-to-1 with Legend, Ink-Safe!) ----

function sampleEvery(pts, step, offset = 0.55) {
  const out = [];
  let acc = step * offset;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    if (len < 1) continue;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    while (acc <= len) {
      out.push({ x: a[0] + ux * acc, y: a[1] + uy * acc, ux, uy, nx, ny });
      acc += step;
    }
    acc -= len;
  }
  return out;
}

// Walk a polyline emitting dashed segments [dashLen, gapLen] cleanly for Ink/Blueprint/Folio legibility.
function dashedSegments(pts, dashLen, gapLen) {
  const segs = [];
  let draw = true, rem = dashLen;
  for (let i = 1; i < pts.length; i++) {
    let [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = bx - ax, dy = by - ay;
    let left = Math.hypot(dx, dy);
    if (left < 0.5) continue;
    const ux = dx / left, uy = dy / left;
    while (left > 0.2) {
      const take = Math.min(left, rem);
      const nx = ax + ux * take, ny = ay + uy * take;
      if (draw && take >= 1.2) segs.push([[ax, ay], [nx, ny]]);
      ax = nx; ay = ny; left -= take; rem -= take;
      if (rem <= 0.1) {
        draw = !draw;
        rem = draw ? dashLen : gapLen;
      }
    }
  }
  return segs;
}

// 1. Earnshaw thorn line: bold stem + alternating angled thorn-barb ticks (Ink-distinct!).
function thornLine(pts, { step = 22 } = {}) {
  const marks = sampleEvery(pts, step);
  const barbs = marks.map((m, i) => {
    const s = i % 2 === 0 ? 1 : -1;
    return [
      [m.x, m.y],
      [m.x + (m.nx * s * 4.8) - m.ux * 2.4, m.y + (m.ny * s * 4.8) - m.uy * 2.4],
    ];
  });
  return group(
    pen(pts, 2.1, { tint: PAL.earnshaw, press: [1, 1], curved: false }),
    pen(pts, 0.75, { press: [1, 1], curved: false }),
    strokes(barbs, 1.05),
  );
}

// 2. Linton honeysuckle line: paired slender double stem + tiny open diamond blossom buds (Ink-distinct!).
function vineLine(pts, { step = 24 } = {}) {
  const marks = sampleEvery(pts, step);
  const buds = marks.map((m) => diamond(m.x, m.y, 3.0, 3.0));
  return group(
    pen(K.offset(pts, -1.2), 0.9, { tint: PAL.linton, press: [1, 1], curved: false }),
    pen(K.offset(pts, 1.2), 0.9, { tint: PAL.linton, press: [1, 1], curved: false }),
    ...buds.map((b) => shape(b, "cutaway", null, null)),
  );
}

// 3. Compound Earnshaw + Linton line ("both: their child, Cathy"): thorn stem + vine stem side by side!
function bothLine(pts, { step = 18 } = {}) {
  const left = K.offset(pts, -2.4);
  const right = K.offset(pts, 2.4);
  const marks = sampleEvery(pts, step);
  const barbs = marks.filter((_, i) => i % 2 === 0).map((m) => [
    [m.x - m.nx * 2.4, m.y - m.ny * 2.4],
    [m.x - m.nx * 6.8 - m.ux * 2, m.y - m.ny * 6.8 - m.uy * 2],
  ]);
  const buds = marks.filter((_, i) => i % 2 === 1).map((m) => diamond(m.x + m.nx * 2.4, m.y + m.ny * 2.4, 2.8, 2.8));
  return group(
    pen(left, 1.7, { tint: PAL.earnshaw, press: [1, 1], curved: false }),
    pen(right, 1.3, { tint: PAL.linton, press: [1, 1], curved: false }),
    strokes(barbs, 0.95),
    ...buds.map((b) => shape(b, "cutaway", null, null)),
  );
}

// 4. Bare stem ("family unknown"): plain unadorned single bar with small square end-caps.
function bareLine(pts) {
  const a = pts[0], b = pts[pts.length - 1];
  return group(
    pen(pts, 1.6, { press: [1, 1], curved: false }),
    shape(box(a[0] - 2.2, a[1] - 2.2, 4.4, 4.4), "masonry", null, null),
    shape(box(b[0] - 2.2, b[1] - 2.2, 4.4, 4.4), "masonry", null, null),
  );
}

// 5. Married ring: closed concentric double circle with gold accent rim.
function closedRing(cx, cy, r = 8.4) {
  const outer = ring(cx, cy, r, r, 18);
  const inner = ring(cx, cy, r * 0.50, r * 0.50, 14);
  return group(
    shape(outer, "cutaway", null, null),
    shape(outer, "scaffold", null, null),
    shape(inner, "cutaway", null, null),
    facet(ring(cx, cy, r * 0.24, r * 0.24, 10), PAL.gold, false),
  );
}

// 6. To be married ring: open unclosed C-ring with wide 90° upward gap & gold end-beads (100% Ink-distinct!).
function openRing(cx, cy, r = 8.6) {
  const cArc = arc(cx, cy, r, r, -42, 222, 16);
  const endA = cArc[0], endB = cArc[cArc.length - 1];
  return group(
    shape(ring(cx, cy, r * 0.9, r * 0.9, 14), "cutaway", null, null),
    pen(cArc, 2.3, { tint: PAL.gold, press: [1, 1], curved: false }),
    pen(cArc, 1.15, { press: [1, 1], curved: false }),
    facet(diamond(endA[0], endA[1], 2.5, 2.5), PAL.gold, false),
    facet(diamond(endB[0], endB[1], 2.5, 2.5), PAL.gold, false),
  );
}

// 7. Taken in, not born (adoption): crisp explicit long-dashed architectural line (bold in Folio, Blueprint, Ink!).
function brokenLine(pts) {
  return strokes(dashedSegments(pts, 9.5, 6.5), 1.55);
}

// 8. Given a dead boy's name: crisp beaded dotted line (distinct from long dashes in every style!).
function thinLine(pts) {
  const dots = sampleEvery(pts, 7.2, 0.3).map((m) => diamond(m.x, m.y, 1.6, 1.6));
  return dots.length ? shape(joined(dots), "pen", null, null) : null;
}

// 9. One soul ("Nelly, I am Heathcliff!"): bold crimson twin-bar tie with central diamond emblem!
function redBond(pts) {
  const midPt = pts[Math.floor(pts.length / 2)];
  const c = pts.length === 2
    ? [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2]
    : midPt;
  const dia = diamond(c[0], c[1], 5.2, 5.2);
  return group(
    pen(K.offset(pts, -2.2), 1.75, { tint: PAL.crimson, press: [1, 1], curved: false }),
    pen(K.offset(pts, 2.2), 1.75, { tint: PAL.crimson, press: [1, 1], curved: false }),
    shape(dia, "cutaway", null, null),
    facet(diamond(c[0], c[1], 3.3, 3.3), PAL.crimson, false),
  );
}

// Layer 1: Architectural Twin-House Elevation Frame (Wuthering Heights Left | Open Center | Thrushcross Grange Right).
function drawArchitecturalWings() {
  const parts = [];
  const chamferBay = (x, y, w, h, c = 6) => [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];

  // Left Wing: Wuthering Heights (Earnshaws) architectural bay x=28..604, y=26..704
  const lwRoof = [[24, 82], [316, 26], [608, 82]];
  parts.push(
    shape(chamferBay(28, 82, 576, 622, 6), "interior", null, null),
    shape(lwRoof, "masonry", null, "brick"),
    chamferCard(148, 38, 336, 42, { barTint: PAL.earnshaw, c: 5 }),
    shape(box(28, 82, 10, 622), "masonry", null, "brick"),
    shape(box(594, 82, 10, 622), "masonry", null, "brick"),
  );

  // Right Wing: Thrushcross Grange (Lintons) mirror classical bay x=796..1372, y=26..704
  const rwRoof = [[792, 82], [1084, 26], [1376, 82]];
  parts.push(
    shape(chamferBay(796, 82, 576, 622, 6), "interior", null, null),
    shape(rwRoof, "masonry", null, "horizontal"),
    chamferCard(916, 38, 336, 42, { barTint: PAL.linton, c: 5 }),
    shape(box(796, 82, 10, 622), "masonry", null, "horizontal"),
    shape(box(1362, 82, 10, 622), "masonry", null, "horizontal"),
  );

  // Subtle horizontal generation datum rules inside the wings
  for (const gy of [176, 314, 558]) {
    parts.push(
      line([[42, gy], [590, gy]], 0.55, "guide"),
      line([[810, gy], [1358, gy]], 0.55, "guide"),
    );
  }

  return group(parts);
}

// Layer 2: Every canonical descent, marriage, adoption, naming, and bond line (ZERO crossings with cards!).
function drawLineageConnectors() {
  const parts = [];

  // 0. Hareton of 1500 -> Old Mr. Earnshaw ancestral drop
  parts.push(thornLine([[318, 158], [318, 194]], { step: 14 }));

  // 1. Old Earnshaws marriage (union-old-earnshaws) & drop to First Heathcliff, Hindley, Catherine
  parts.push(
    thornLine([[228, 229], [266, 229]], { step: 16 }),
    thornLine([[247, 238], [247, 326]], { step: 22 }),
    thornLine([[247, 326], [323, 326], [323, 362]], { step: 22 }),
    thornLine([[323, 326], [508, 326], [508, 362]], { step: 22 }),
    thornLine([[247, 286], [502, 286], [502, 264]], { step: 24 }),
    closedRing(247, 229, 8.2),
  );

  // 2. Old Lintons marriage (union-old-lintons) & drop to Edgar & Isabella + clean date pill for "both died 1780"
  parts.push(
    vineLine([[1052, 229], [1108, 229]], { step: 18 }),
    vineLine([[1080, 238], [1080, 326]], { step: 22 }),
    vineLine([[1080, 326], [940, 326], [940, 362]], { step: 24 }),
    vineLine([[1080, 326], [1240, 326], [1240, 362]], { step: 24 }),
    closedRing(1080, 229, 8.2),
    // Chamfered date cartouche painted OVER the Linton drop line so "both died 1780" sits cleanly unobstructed!
    chamferCard(1012, 270, 136, 26, { c: 4 }),
  );

  // 3. Old Mr. Earnshaw -> Heathcliff ("taken in, not born" bold long-dashed adoption line)
  parts.push(brokenLine([[416, 264], [416, 304], [654, 304], [654, 328]]));

  // 4. First Heathcliff -> Heathcliff ("given a dead boy's name" crisp beaded dotted line)
  parts.push(thinLine([[552, 264], [552, 288], [700, 288], [700, 328]]));

  // 5. Catherine Earnshaw <-> Heathcliff ("one soul" crimson double-bar + diamond)
  parts.push(redBond([[592, 402], [614, 402]]));

  // 6. Frances Earnshaw & Hindley Earnshaw -> Hareton Earnshaw
  parts.push(
    bareLine([[208, 402], [224, 402]]),
    thornLine([[224, 402], [240, 402]], { step: 14 }),
    thornLine([[224, 411], [224, 514], [319, 514], [319, 576]], { step: 24 }),
    closedRing(224, 402, 8.2),
  );

  // 7. Catherine Earnshaw & Edgar Linton -> Cathy Linton ("both: their child, Cathy")
  parts.push(
    thornLine([[508, 442], [508, 492], [700, 492]], { step: 24 }),
    vineLine([[940, 442], [940, 492], [700, 492]], { step: 24 }),
    bothLine([[700, 501], [700, 576]], { step: 18 }),
    closedRing(700, 492, 8.6),
  );

  // 8. Heathcliff & Isabella Linton -> Linton Heathcliff (bare stem + honeysuckle vine)
  parts.push(
    bareLine([[748, 456], [748, 528], [1014, 528]]),
    vineLine([[1240, 442], [1240, 528], [1014, 528]], { step: 24 }),
    vineLine([[1014, 537], [1014, 576]], { step: 16 }),
    bareLine([[1009, 537], [1009, 576]]),
    closedRing(1014, 528, 8.4),
  );

  // 9. Generation 3 Unions: Hareton <-> Cathy (OPEN ring) and Cathy <-> Linton (CLOSED ring)
  parts.push(
    thornLine([[422, 617], [509, 617]], { step: 20 }),
    vineLine([[509, 617], [596, 617]], { step: 20 }),
    openRing(509, 617, 9.0),
    vineLine([[804, 617], [857, 617]], { step: 18 }),
    bareLine([[857, 617], [910, 617]]),
    closedRing(857, 617, 8.2),
  );

  return group(parts);
}

// Layer 3: All 15 Framed Archival Entity Cards (style-native cutaway, tint: null).
function drawEntityCards() {
  const parts = [];
  for (const [id, [x, y, w, h]] of Object.entries(CARDS)) {
    parts.push(
      chamferCard(x, y, w, h, {
        barTint: HOUSE_BAR[id],
        c: id === "heathcliff" ? 8 : 5.5,
        accent: id === "heathcliff" || id === "catherine-earnshaw" || id === "hareton-earnshaw" || id === "cathy-linton",
      }),
    );
  }
  // Fine separator rule inside Heathcliff's card between his dates and origin epithet
  parts.push(pen([[638, 392], [762, 392]], 0.6, { press: [0.8, 0.8], curved: false }));
  return group(parts);
}

// Layer 4: Full-Width 3x3 Archival Legend Band (1-to-1 accurate!) + Centered Title Plaque.
const LEGEND_COLS = [54, 496, 932];
const LEGEND_ROWS = [748, 778, 808];

function drawLegendAndTitlePlaque() {
  const parts = [];

  parts.push(chamferCard(28, 720, 1344, 110, { c: 7, accent: true }));
  parts.push(
    pen([[476, 732], [476, 818]], 0.65, { press: [0.8, 0.8], curved: false }),
    pen([[912, 732], [912, 818]], 0.65, { press: [0.8, 0.8], curved: false }),
  );

  const sw = (col, row) => {
    const x0 = LEGEND_COLS[col];
    const y = LEGEND_ROWS[row];
    return { pts: [[x0, y], [x0 + 48, y]], mid: [x0 + 24, y] };
  };

  parts.push(
    thornLine(sw(0, 0).pts, { step: 16 }),
    vineLine(sw(0, 1).pts, { step: 16 }),
    bothLine(sw(0, 2).pts, { step: 16 }),
    bareLine(sw(1, 0).pts),
    closedRing(...sw(1, 1).mid, 7.6),
    openRing(...sw(1, 2).mid, 8.0),
    brokenLine(sw(2, 0).pts),
    thinLine(sw(2, 1).pts),
    redBond(sw(2, 2).pts),
  );

  // Centered Archival Museum Title Plaque (x=366..1034, y=844..936, cx=700)
  parts.push(
    chamferCard(366, 844, 668, 92, { c: 8, accent: true }),
    pen([[416, 888], [984, 888]], 0.65, { press: [0.8, 0.8], curved: false }),
    facet(joined([[376, 854], [1024, 854], [1024, 926], [376, 926]].map(([px, py]) => diamond(px, py, 2.2, 2.2))), PAL.gold, false),
  );

  return group(parts);
}

function buildGenealogyScene() {
  return group(
    drawArchitecturalWings(),
    drawLineageConnectors(),
    drawEntityCards(),
    drawLegendAndTitlePlaque(),
  );
}

module.exports = {
  PAL,
  CARDS,
  LEGEND_COLS,
  LEGEND_ROWS,
  buildGenealogyScene,
};
