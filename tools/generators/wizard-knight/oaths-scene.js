// Archival museum-print heraldic & custody-chain geometry for wizard-knight-oaths
// ("The Black Sword and the Gray", tier: "structure", chart: "elevation", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink:
//   - Style-native tint: null ("cutaway" for solid cards, borderless "facet" for 4-sided
//     open-dashed "Not told · Never says" cards) behind EVERY text-bearing card & bay
//     so Folio sepia-on-cream, Blueprint white-on-navy, and Ink black-on-white stay crisp.
//   - Four clean horizontal architectural strata:
//       Band I   — No Sword Before Eterne (Battlemaid, Disiri's Promise, Broken Blade, Sword Breaker)
//       Band II  — Eterne: The Black Sword & Her Dead (7 measured custody columns + drafted broad blade
//                  schematic + 4 summons-of-the-dead register tablets)
//       Nexus    — The King's Tent: Exchange of Swords (sole canonical intersection of the two blades!)
//       Band III — The Stolen Sword: The Gray Blade That Thirsts (6 custody/battle columns + drafted
//                  slender fluted blade schematic + Unknown Owner & Six Fates of the Caans tablets)
//   - Strict 1-to-1 keyed four-symbol legend matching EVERY connector & frame treatment on the plate
//     (zero unkeyed colored inner card borders; crisp 4-sided open-dashed c.pen borders on all 4 untold cards).
//   - Strictly reference-only: horizon: 960, sOf = 0, ZERO cast.js dioramas, ZERO dark sky/forest boxes.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, box, ring, shape, line, dist } = K;
const { facet, joined, diamond } = P;

// Mid-luma high-chroma archival accents tuned across Folio, Blueprint (Prussian navy), and Ink.
const PAL = {
  gold: "#d8a43e",     // Eterne custody station diamonds
  emerald: "#329e66",  // Vow & knightly oath cord
  cobalt: "#4c92c8",   // Stolen gray sword fluted custody accent & chevrons
  amber: "#d49834",    // Pommel brass & guard accents
};

const BOXES = {
  // Header strip (y: 24..112)
  title: { x: 28, y: 24, w: 562, h: 88 },
  key: { x: 606, y: 24, w: 766, h: 88 },

  // Band I — No Sword Before Eterne (y: 128..242)
  vowBand: { x: 28, y: 128, w: 1344, h: 114 },
  vowCards: [
    { key: "ravd", x: 42, y: 172, w: 306, h: 56 },
    { key: "vow", x: 374, y: 172, w: 306, h: 56 },
    { key: "broken", x: 706, y: 172, w: 306, h: 56 },
    { key: "mace", x: 1038, y: 172, w: 320, h: 56 },
  ],

  // Band II — Eterne: The Black Sword & Her Dead (y: 274..540)
  eterneBand: { x: 28, y: 274, w: 1344, h: 266 },
  eterneCols: [
    { key: "weland", x: 50, y: 324, w: 164, h: 54 },
    { key: "skoll", x: 234, y: 324, w: 170, h: 54 },
    { key: "grengarm", x: 424, y: 324, w: 168, h: 54 },
    { key: "able", x: 612, y: 324, w: 172, h: 54 },
    { key: "leort", x: 804, y: 324, w: 168, h: 54 },
    { key: "arnthor", x: 992, y: 324, w: 172, h: 54 },
    { key: "ford", x: 1184, y: 324, w: 170, h: 54 },
  ],
  eterneBladeY: 408,
  deadTablets: [
    { key: "grotto", x: 50, y: 448, w: 298, h: 76 },
    { key: "ships", x: 374, y: 448, w: 306, h: 76 },
    { key: "loth", x: 706, y: 448, w: 306, h: 76 },
    { key: "bridge", x: 1038, y: 448, w: 316, h: 76 },
  ],

  // Central Exchange Nexus Band (y: 562..630)
  exchangeCard: { x: 432, y: 562, w: 536, h: 68 },

  // Band III — The Stolen Sword: The Gray Blade That Thirsts (y: 654..928)
  stolenBand: { x: 28, y: 654, w: 1344, h: 274 },
  stolenCols: [
    { key: "chest", x: 42, y: 698, w: 202, h: 58 },
    { key: "uri", x: 262, y: 698, w: 202, h: 58 },
    { key: "escan", x: 482, y: 698, w: 202, h: 58 },
    { key: "redhall", x: 702, y: 698, w: 202, h: 58 },
    { key: "wall", x: 922, y: 698, w: 204, h: 58 },
    { key: "caan", x: 1144, y: 698, w: 214, h: 58 },
  ],
  stolenBladeY: 790,
  stolenTablets: [
    { key: "owner", x: 42, y: 830, w: 642, h: 82 },
    { key: "fates", x: 702, y: 830, w: 656, h: 82 },
  ],
};

const cx = (b) => b.x + b.w / 2;
const cy = (b) => b.y + b.h / 2;

function barPoly([a, b], w) {
  const l = dist(a, b) || 1;
  const nx = (-(b[1] - a[1]) / l) * (w / 2);
  const ny = ((b[0] - a[0]) / l) * (w / 2);
  return [
    [a[0] + nx, a[1] + ny],
    [b[0] + nx, b[1] + ny],
    [b[0] - nx, b[1] - ny],
    [a[0] - nx, a[1] - ny],
  ];
}

function rectSegs(x, y, w, h) {
  return [
    [[x, y], [x + w, y]],
    [[x + w, y], [x + w, y + h]],
    [[x + w, y + h], [x, y + h]],
    [[x, y + h], [x, y]],
  ];
}

// Evenly spaced crisp open dashes along segment [a, b] (flush at endpoints, open gap >= 4.5u!).
function dashedSegs(a, b, dash = 8.0, gap = 5.5) {
  const len = dist(a, b);
  if (len <= dash) return [[a, b]];
  const n = Math.max(2, Math.round((len + gap) / (dash + gap)));
  const ux = (b[0] - a[0]) / len;
  const uy = (b[1] - a[1]) / len;
  const step = (len - dash) / (n - 1);
  const actualDash = Math.min(dash, Math.max(4.0, step - 4.5));
  const out = [];
  for (let i = 0; i < n; i++) {
    const t0 = i * step;
    const t1 = Math.min(len, t0 + actualDash);
    out.push([
      [a[0] + ux * t0, a[1] + uy * t0],
      [a[0] + ux * t1, a[1] + uy * t1],
    ]);
  }
  return out;
}

function dashedRectSegs(x, y, w, h, dash = 8.0, gap = 5.5) {
  return [
    ...dashedSegs([x, y], [x + w, y], dash, gap),
    ...dashedSegs([x + w, y], [x + w, y + h], dash, gap),
    ...dashedSegs([x + w, y + h], [x, y + h], dash, gap),
    ...dashedSegs([x, y + h], [x, y], dash, gap),
  ];
}

function ringAnnulus(x, y, r, thick = 1.6) {
  const out = ring(x, y, r + thick / 2, r + thick / 2, 16);
  const inn = ring(x, y, r - thick / 2, r - thick / 2, 16);
  return [...out, out[0], ...[...inn, inn[0]].reverse()];
}

function chevronRight(x, y, w = 8, h = 11) {
  return [
    [x + w * 0.55, y],
    [x - w * 0.45, y - h * 0.5],
    [x - w * 0.15, y],
    [x - w * 0.45, y + h * 0.5],
  ];
}

function arrowTri(tip, dx, dy, len = 8.5, halfW = 5.0) {
  const l = Math.hypot(dx, dy) || 1;
  const ux = dx / l, uy = dy / l;
  const nx = -uy, ny = ux;
  const base = [tip[0] - ux * len, tip[1] - uy * len];
  return [
    tip,
    [base[0] + nx * halfW, base[1] + ny * halfW],
    [base[0] - nx * halfW, base[1] - ny * halfW],
  ];
}

function drawOathsScene() {
  const B = BOXES;
  const masonryShapes = [];
  const cardShapes = [];
  const dashedCardPolys = [];
  const lineParts = [];
  const penPolys = [];
  const buckets = new Map();

  const addPoly = (tint, poly) => {
    if (!buckets.has(tint)) buckets.set(tint, []);
    buckets.get(tint).push(poly);
  };
  const addSegs = (tint, segs, w = 1.35) => {
    for (const seg of segs) addPoly(tint, barPoly(seg, w));
  };
  const addPenSegs = (segs, w = 1.3) => {
    for (const seg of segs) penPolys.push(barPoly(seg, w));
  };

  // Style-native masonry bay container (crisp c.pen double-rule border; zero unkeyed colored inner rails)
  const addBay = (b) => {
    masonryShapes.push(shape(box(b.x, b.y, b.w, b.h), "masonry", null, "horizontal"));
    addPenSegs(rectSegs(b.x, b.y, b.w, b.h), 1.45);
    addPenSegs(rectSegs(b.x + 4, b.y + 4, b.w - 8, b.h - 8), 0.7);
  };

  // Style-native card (ZERO unkeyed colored inner frames!):
  //   - Solid cards: "cutaway" tint: null + crisp c.pen rule (double c.pen frame on structural plaques).
  //   - Dashed "Not told · Never says" cards: borderless "facet" tint: null (c.interior fill, stroke: none!)
  //     framed on ALL FOUR SIDES with identical crisp open-dashed c.pen segments ([8, 5.5] spacing!).
  const addCard = (c, { plaque = false, dashed = false } = {}) => {
    const { x, y, w, h } = c;
    if (dashed) {
      dashedCardPolys.push(box(x, y, w, h));
      addPenSegs(dashedRectSegs(x, y, w, h, 8.0, 5.5), 1.55);
      return;
    }
    cardShapes.push(shape(box(x, y, w, h), "cutaway", null, null));
    addPenSegs(rectSegs(x, y, w, h), plaque ? 1.75 : 1.25);
    if (plaque) {
      const d = 4.2;
      addPenSegs(rectSegs(x + d, y + d, w - 2 * d, h - 2 * d), 0.85);
    }
  };

  // Symbol 1: Eterne custody station (thick double-edged bar + gold-centered diamond)
  const addEterneStation = (x, y) => {
    penPolys.push(diamond(x, y, 6.4, 6.4));
    addPoly(PAL.gold, diamond(x, y, 4.4, 4.4));
    cardShapes.push(shape(diamond(x, y, 1.8, 1.8), "facet", null, null));
  };

  // Symbol 2: Stolen sword custody chevron (cobalt directional barb)
  const addStolenStation = (x, y) => {
    penPolys.push(chevronRight(x, y, 12, 13));
    addPoly(PAL.cobalt, chevronRight(x - 0.5, y, 8.6, 9.6));
  };

  // Symbol 3: Vow & knightly oath cord (parallel emerald rail + ring)
  const addOathCord = (x0, x1, y) => {
    lineParts.push(line([[x0, y - 2.2], [x1, y - 2.2]], 1.15, "wall"), line([[x0, y + 2.2], [x1, y + 2.2]], 1.15, "wall"));
    addSegs(PAL.emerald, [[[x0, y], [x1, y]]], 1.75);
    const xm = (x0 + x1) / 2;
    penPolys.push(ringAnnulus(xm, y, 5.4, 1.8));
    addPoly(PAL.emerald, ringAnnulus(xm, y, 5.4, 0.95));
  };

  // ── 1. Top Header Strip: Title Plaque & 1-to-1 Archival Key ──
  addCard(B.title, { plaque: true });
  addPenSegs([[[B.title.x + 34, B.title.y + 42], [B.title.x + B.title.w - 34, B.title.y + 42]]], 0.8);
  addPoly(PAL.gold, diamond(cx(B.title), B.title.y + 42, 3.2, 3.2));

  addCard(B.key, { plaque: true });
  lineParts.push(line([[980, 36], [980, 100]], 0.75, "guide"));

  // Key Swatch 1 (top-left): Eterne · Given up
  lineParts.push(line([[626, 48], [684, 48]], 1.3, "wall"), line([[626, 54], [684, 54]], 1.3, "wall"));
  addEterneStation(655, 51);
  // Key Swatch 2 (bottom-left): The stolen sword · Thirsts
  lineParts.push(line([[626, 86], [684, 86]], 1.5, "wall"));
  addSegs(PAL.cobalt, [[[626, 86], [684, 86]]], 1.45);
  addStolenStation(655, 86);
  // Key Swatch 3 (top-right): Vow · Promised
  addOathCord(1000, 1058, 51);
  // Key Swatch 4 (bottom-right): Not told · Never says (exact 4-sided open-dashed c.pen frame!)
  addPenSegs(dashedRectSegs(1000, 78, 58, 16, 7.5, 5.0), 1.5);

  // ── 2. Band I — No Sword Before Eterne (Vow & Precursor Weapons) ──
  addBay(B.vowBand);
  B.vowCards.forEach((c, i) => {
    addCard(c);
    if (i < B.vowCards.length - 1) {
      const nxt = B.vowCards[i + 1];
      addOathCord(c.x + c.w, nxt.x, cy(c));
    }
  });

  // ── 3. Band II — Eterne: The Black Sword & Her Dead ──
  addBay(B.eterneBand);

  // Drafted Architectural Schematic of ETERNE (broad fuller black blade, crossguard left, point right!)
  const ey = B.eterneBladeY; // 408
  const eterneBlade = [
    [102, ey - 10],
    [1296, ey - 8],
    [1346, ey],
    [1296, ey + 8],
    [102, ey + 10],
  ];
  masonryShapes.push(
    shape(ring(56, ey, 9.5, 9.5, 14), "masonry", null, "cross"),
    shape(box(64, ey - 4.5, 30, 9), "masonry", null, "diagonal"),
    shape(box(94, ey - 22, 9, 44), "masonry", null, "cross"),
    shape(eterneBlade, "metal", null, "diagonal"),
  );
  lineParts.push(
    line([...eterneBlade, eterneBlade[0]], 1.5, "wall"),
    line([[108, ey], [1306, ey]], 1.25, "wall"),
    line([[94, ey - 22], [103, ey - 22], [103, ey + 22], [94, ey + 22], [94, ey - 22]], 1.35, "wall"),
  );
  addPoly(PAL.amber, diamond(56, ey, 4.2, 4.2));
  addPoly(PAL.amber, diamond(98.5, ey - 18, 2.5, 2.5));
  addPoly(PAL.amber, diamond(98.5, ey + 18, 2.5, 2.5));

  // Seven custody columns above Eterne's blade + drop stems to station diamonds on the fuller!
  B.eterneCols.forEach((c) => {
    const isOpen = c.key === "ford";
    addCard(c, { dashed: isOpen });
    lineParts.push(line([[cx(c), c.y + c.h], [cx(c), ey - 9]], 1.55, "wall"));
    addEterneStation(cx(c), ey);
  });

  // Four Summons-of-the-Dead tablets below Eterne's blade + crisp style-native c.pen stems
  B.deadTablets.forEach((t) => {
    addCard(t);
    lineParts.push(line([[cx(t), ey + 9], [cx(t), t.y]], 1.45, "wall"));
  });

  // ── 4. Central Exchange Nexus Band — The King's Tent (sole canonical meeting point!) ──
  const EX = B.exchangeCard;
  addCard(EX, { plaque: true });

  // Clean architectural left & right transfer brackets linking Eterne (above) <-> Exchange <-> Stolen Sword (below)
  const leftTransfer = [[EX.x, cy(EX)], [260, cy(EX)], [260, B.eterneBand.y + B.eterneBand.h]];
  lineParts.push(line(leftTransfer, 1.95, "wall"));
  penPolys.push(arrowTri([260, B.eterneBand.y + B.eterneBand.h + 1], 0, -1, 9.5, 5.8));
  addPoly(PAL.gold, arrowTri([260, B.eterneBand.y + B.eterneBand.h + 2.2], 0, -1, 7.2, 4.2));

  const rightTransfer = [[EX.x + EX.w, cy(EX)], [1140, cy(EX)], [1140, B.stolenBand.y]];
  lineParts.push(line(rightTransfer, 1.95, "wall"));
  penPolys.push(arrowTri([1140, B.stolenBand.y - 1], 0, 1, 9.5, 5.8));
  addPoly(PAL.cobalt, arrowTri([1140, B.stolenBand.y - 2.2], 0, 1, 7.2, 4.2));

  // ── 5. Band III — The Stolen Sword: The Gray Blade That Thirsts ──
  addBay(B.stolenBand);

  // Drafted Architectural Schematic of THE STOLEN GRAY SWORD (slender tapered blade with engraved rune-ticks!)
  const sy = B.stolenBladeY; // 790
  const grayBlade = [
    [100, sy - 5.5],
    [1308, sy - 4.2],
    [1348, sy],
    [1308, sy + 4.2],
    [100, sy + 5.5],
  ];
  masonryShapes.push(
    shape(diamond(56, sy, 8.5, 7), "masonry", null, "cross"),
    shape(box(64, sy - 3.2, 28, 6.4), "masonry", null, "diagonal"),
    shape(box(92, sy - 16, 8, 32), "masonry", null, "cross"),
    shape(grayBlade, "cutaway", null, "cross"),
  );
  lineParts.push(
    line([...grayBlade, grayBlade[0]], 1.4, "wall"),
    line([[104, sy], [1320, sy]], 0.9, "guide"),
    line([[92, sy - 16], [100, sy - 16], [100, sy + 16], [92, sy + 16], [92, sy - 16]], 1.25, "wall"),
  );
  addSegs(PAL.cobalt, [[[106, sy], [1316, sy]]], 1.4);

  // Engraved tiny letter/rune tick marks along the slender gray blade
  const runeTicks = [];
  for (let rx = 180; rx <= 1260; rx += 36) {
    runeTicks.push([[rx, sy - 3.6], [rx + 4, sy + 3.6]]);
  }
  addPenSegs(runeTicks, 0.85);

  // Six custody columns above the gray blade + cobalt chevrons along the spine
  B.stolenCols.forEach((c) => {
    const isOpen = c.key === "chest";
    addCard(c, { dashed: isOpen });
    lineParts.push(line([[cx(c), c.y + c.h], [cx(c), sy - 5.5]], 1.45, "wall"));
    addStolenStation(cx(c), sy);
  });

  // Two lower archival mystery tablets (true 4-sided open-dashed c.pen frames + open-dashed stems!)
  B.stolenTablets.forEach((t) => {
    addCard(t, { dashed: true });
    addPenSegs(dashedSegs([cx(t), sy + 6], [cx(t), t.y], 6.5, 5.0), 1.45);
  });

  const accentParts = [...buckets.entries()].map(([tint, polys]) => facet(joined(polys), tint, false));
  const dashedFillPart = dashedCardPolys.length ? shape(joined(dashedCardPolys), "facet", null, null) : null;
  const penPart = penPolys.length ? shape(joined(penPolys), "pen", null, null) : null;

  return group(
    ...masonryShapes,
    ...cardShapes,
    dashedFillPart,
    penPart,
    ...accentParts,
    ...lineParts,
  );
}

module.exports = { PAL, BOXES, cx, cy, drawOathsScene };
