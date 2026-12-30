// Archival museum-print three-bay pedigree & cross-world kinship geometry for
// wizard-knight-genealogy ("Children of Two Worlds", tier: "relations", chart: "elevation", standard: 3).
// Renders cleanly across Folio (Parchment), Blueprint (Relief), and monochrome Ink:
//   - Style-native tint: null ("cutaway" for solid cards, borderless "facet" for 4-sided open-dashed
//     uncertain cards) behind EVERY text-bearing card & bay so Folio sepia-on-cream, Blueprint
//     white-on-navy, and Ink black-on-white all stay high-contrast.
//   - Strict 1-to-1 keyed archival symbols (identical helpers in key & plate, ZERO unkeyed card trims):
//       1. Family · Marriage          — solid pen trunk + interlocked gold rings
//       2. Changed for each other     — straight emerald double-rail bar with opposed arrowheads
//       3. Two worlds · Foster child  — amber/pen line + crimson diamond node
//       4. Only told or wondered at   — 4-sided open-dashed c.pen card & open-dashed c.pen connector
//   - 100% PLANAR TOPOLOGY (ZERO connector crossings & ZERO shared-track ambiguity across all 3 bays!):
//       - Bay I (Griffinsford · America): Two completely separated left-margin lanes (16u apart!):
//           * Outer lane (x = 38, pure open-dashed): Mag - - - Able's mother ("Was it Mag?")
//           * Inner lane (x = 54, solid + red diamond): Mag —◆— Lady Lynnet (possession)
//         Straight vertical swap arrow The other Able <-> Able (x = 143) cleanly separated from
//         Queen Disiri -> The other Able; Bold Berthold - - - Ben on Bay I inner right (x = 430),
//         completely clear of Bold Berthold = Gerda centered in wide 48u Gutter I–II (x = 472);
//         AMERICA rendered as a clean full-width horizontal engraved sub-divider rule (not a person box!).
//       - Bay II (The Giants): Bergelmir drops cleanly 32u inside right frame directly into King Gilling's
//         top edge (zero marriage-bar ambiguity!); Bold Berthold's fosterage bracket loops beneath
//         Hela & Heimir along y = 774 (zero crossings with Gerda–Hymir stems!); The Angrborn + Slave women
//         meet cleanly at cross-world co-parent diamond (804, 774) and descend straight into The Mice below!
//       - Bay III (The Kings of Celidon): Pholsung -> Beel -> Idnn = Svon & Uthor + Dragon -> 3 children.
//   - Strictly reference-only: horizon: 960, sOf = 0, ZERO cast.js faces, ZERO dark backdrops.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, box, ring, shape, line, dist } = K;
const { facet, joined, diamond } = P;

// High-chroma, mid-luma archival mineral accents tuned across Folio, Blueprint, and Ink.
const PAL = {
  emerald: "#329e66",   // Changed for each other swap rail
  amber: "#d4942e",     // Two worlds / cross-world link highlight
  crimson: "#d85042",   // Cross-world union / foster diamond node
  gold: "#d8a43e",      // Marriage rings & title rule pip
};

// Shared architectural card coordinates across 3 clean bays with generous 48u / 40u inter-bay gutters!
const CARDS = {
  // Header strip (y: 22..108, leaving a continuous 24u open boulevard y = 108..132 across the full width!)
  title: { x: 22, y: 22, w: 556, h: 86 },
  key: { x: 594, y: 22, w: 784, h: 86 },

  // Bay headers (y: 138..176)
  bay1Head: { x: 32, y: 138, w: 406, h: 38 },
  bay2Head: { x: 506, y: 138, w: 404, h: 38 },
  bay3Head: { x: 970, y: 138, w: 398, h: 38 },

  // Bay I — Griffinsford & America (bay frame x: 22..448, w = 426)
  // Outer-left dashed lane x = 38 (12u inside inner border 26)
  // Inner-left solid+diamond lane x = 54 (16u clear of x = 38, 16u clear of Left col x = 70!)
  // Left col x: 70..216 (w=146); Center alley x = 238 (44u wide); Right col x: 260..414 (w=154); Right inner lane x = 430
  mag: { x: 70, y: 196, w: 146, h: 54 },
  bertholdBlack: { x: 260, y: 196, w: 154, h: 54 },
  otherAble: { x: 70, y: 298, w: 146, h: 54 },
  boldBerthold: { x: 260, y: 298, w: 154, h: 54 },
  able: { x: 70, y: 410, w: 146, h: 56 },
  disiri: { x: 260, y: 410, w: 154, h: 56 },
  lynnet: { x: 70, y: 526, w: 146, h: 54 },
  kulili: { x: 260, y: 526, w: 154, h: 54 },
  // AMERICA full-width engraved horizontal section divider rule sits at y = 640 (x: 70..414, text cleanly at [143, 631])
  americaRuleY: 640,
  ablesMother: { x: 70, y: 678, w: 146, h: 54 },
  ablesFather: { x: 260, y: 678, w: 154, h: 54 },
  ben: { x: 140, y: 818, w: 196, h: 58 },

  // Bay II — The Giants (bay frame x: 496..920, w = 424; Gutter I–II = 48u at x = 448..496!)
  ymir: { x: 616, y: 196, w: 184, h: 54 },
  lothur: { x: 508, y: 298, w: 104, h: 54 },
  angr: { x: 644, y: 298, w: 96, h: 54 },
  bergelmir: { x: 774, y: 298, w: 124, h: 54 },
  angrborn: { x: 516, y: 410, w: 216, h: 56 },
  schildstarr: { x: 750, y: 410, w: 118, h: 56 },
  gerda: { x: 508, y: 530, w: 96, h: 54 },
  hymir: { x: 638, y: 530, w: 92, h: 54 },
  gilling: { x: 786, y: 530, w: 120, h: 54 },
  hela: { x: 508, y: 676, w: 68, h: 54 },
  heimir: { x: 586, y: 676, w: 74, h: 54 },
  hyndle: { x: 670, y: 676, w: 74, h: 54 },
  slaveWomen: { x: 786, y: 676, w: 122, h: 54 },
  mice: { x: 716, y: 818, w: 176, h: 58 },

  // Bay III — The Kings of Celidon (bay frame x: 960..1378, w = 418; Gutter II–III = 40u at x = 920..960!)
  pholsung: { x: 1068, y: 196, w: 200, h: 54 },
  beelsFather: { x: 972, y: 298, w: 158, h: 54 },
  uthor: { x: 1160, y: 298, w: 186, h: 54 },
  beel: { x: 972, y: 410, w: 158, h: 56 },
  dragon: { x: 1160, y: 410, w: 186, h: 56 },
  idnn: { x: 972, y: 530, w: 158, h: 54 },
  setr: { x: 1160, y: 530, w: 186, h: 54 },
  svon: { x: 972, y: 676, w: 158, h: 54 },
  morcaine: { x: 1160, y: 676, w: 186, h: 54 },
  gaynor: { x: 972, y: 818, w: 158, h: 58 },
  arnthor: { x: 1160, y: 818, w: 186, h: 58 },
};

const cx = (c) => c.x + c.w / 2;
const cy = (c) => c.y + c.h / 2;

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

// Crisp evenly-spaced open dashes along segment [a, b] (flush endpoints, >= 4.5u open gap!).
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

function dashedPolylineSegs(pts, dash = 7.5, gap = 5.5) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    out.push(...dashedSegs(pts[i - 1], pts[i], dash, gap));
  }
  return out;
}

function ringAnnulus(x, y, r, thick = 1.65) {
  const out = ring(x, y, r + thick / 2, r + thick / 2, 16);
  const inn = ring(x, y, r - thick / 2, r - thick / 2, 16);
  return [...out, out[0], ...[...inn, inn[0]].reverse()];
}

function arrowHead(tip, dirX, dirY, len = 7.5, halfW = 4.6) {
  const l = Math.hypot(dirX, dirY) || 1;
  const ux = dirX / l, uy = dirY / l;
  const nx = -uy, ny = ux;
  const base = [tip[0] - ux * len, tip[1] - uy * len];
  return [
    tip,
    [base[0] + nx * halfW, base[1] + ny * halfW],
    [base[0] - nx * halfW, base[1] - ny * halfW],
  ];
}

function drawGenealogyScene() {
  const C = CARDS;
  const bayShapes = [];
  const cardShapes = [];
  const dashedCardPolys = [];
  const lineParts = [];

  // Batched accent buckets (one joined facet per color -> 0 micro-primitive stuffing, 0 repeated stamps!)
  const buckets = new Map();
  const addPoly = (tint, poly) => {
    if (!buckets.has(tint)) buckets.set(tint, []);
    buckets.get(tint).push(poly);
  };
  const addSegs = (tint, segs, w = 1.35) => {
    for (const seg of segs) addPoly(tint, barPoly(seg, w));
  };

  // Style-native c.pen bucket (dark sepia in Folio, bright white in Blueprint, pure black in Ink!)
  const penPolys = [];
  const addPenSegs = (segs, w = 1.3) => {
    for (const seg of segs) penPolys.push(barPoly(seg, w));
  };

  // Architectural bay background (style-native masonry tint: null; clean c.pen double-rule border)
  const addBay = (x, y, w, h) => {
    bayShapes.push(shape(box(x, y, w, h), "masonry", null, "horizontal"));
    addPenSegs(rectSegs(x, y, w, h), 1.5);
    addPenSegs(rectSegs(x + 4, y + 4, w - 8, h - 8), 0.7);
  };

  // Style-native archival card (ZERO unkeyed colored inner borders or gold pips!):
  //   - open: batched borderless "facet" (tint: null -> c.interior, stroke: none) + 4-sided open-dashed c.pen!
  //   - solid: "cutaway" (tint: null) + crisp c.pen frame (double-rule only for Title & Key plaques).
  const addCard = (c, { plaque = false, open = false, header = false } = {}) => {
    const { x, y, w, h } = c;
    if (open) {
      dashedCardPolys.push(box(x, y, w, h));
      addPenSegs(dashedRectSegs(x, y, w, h, 8.0, 5.5), 1.55);
      return;
    }
    cardShapes.push(shape(box(x, y, w, h), "cutaway", null, null));
    addPenSegs(rectSegs(x, y, w, h), plaque ? 1.75 : header ? 1.35 : 1.25);
    if (plaque) {
      const d = 4.2;
      addPenSegs(rectSegs(x + d, y + d, w - 2 * d, h - 2 * d), 0.8);
    }
  };

  // Symbol 1: Family · Marriage — solid pen trunk + interlocked gold rings
  const addBlood = (pts, weight = 1.9) => {
    lineParts.push(line(pts, weight, "wall"));
  };
  const addUnionRings = (x, y, r = 6.2) => {
    penPolys.push(ringAnnulus(x - 4.2, y, r, 1.8));
    penPolys.push(ringAnnulus(x + 4.2, y, r, 1.8));
    addPoly(PAL.gold, ringAnnulus(x - 4.2, y, r, 0.95));
    addPoly(PAL.gold, ringAnnulus(x + 4.2, y, r, 0.95));
  };

  // Symbol 2: Changed for each other — crisp parallel double rail + opposed emerald arrowheads
  const addSwapRail = (pts) => {
    const off = 2.4;
    const left = [], right = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      const nx = (-dy / l) * off, ny = (dx / l) * off;
      left.push([p[0] + nx, p[1] + ny]);
      right.push([p[0] - nx, p[1] - ny]);
    }
    lineParts.push(line(left, 1.15, "wall"), line(right, 1.15, "wall"));
    for (let i = 1; i < pts.length; i++) {
      addSegs(PAL.emerald, [[pts[i - 1], pts[i]]], 2.1);
    }
    const p0 = pts[0], p1 = pts[1], q1 = pts[pts.length - 2], q0 = pts[pts.length - 1];
    penPolys.push(
      arrowHead(p0, p0[0] - p1[0], p0[1] - p1[1], 8.2, 5.2),
      arrowHead(q0, q0[0] - q1[0], q0[1] - q1[1], 8.2, 5.2),
    );
    addPoly(PAL.emerald, arrowHead(p0, p0[0] - p1[0], p0[1] - p1[1], 6.4, 3.8));
    addPoly(PAL.emerald, arrowHead(q0, q0[0] - q1[0], q0[1] - q1[1], 6.4, 3.8));
  };

  // Symbol 3: Two worlds · Foster child — solid line + crimson outlined diamond node
  const addCrossWorldLink = (pts, nodeAt) => {
    lineParts.push(line(pts, 1.75, "wall"));
    for (let i = 1; i < pts.length; i++) {
      addSegs(PAL.amber, [[pts[i - 1], pts[i]]], 1.45);
    }
    if (nodeAt) {
      const [nx, ny] = nodeAt;
      penPolys.push(diamond(nx, ny, 6.8, 6.8));
      addPoly(PAL.crimson, diamond(nx, ny, 5.2, 5.2));
      cardShapes.push(shape(diamond(nx, ny, 2.2, 2.2), "facet", null, null));
    }
  };

  // Symbol 4: Only told or wondered at — crisp open-dashed c.pen connector (1-to-1 with dashed cards & key!)
  const addOpenLink = (pts) => {
    addPenSegs(dashedPolylineSegs(pts, 7.5, 5.5), 1.45);
  };

  // ── 1. Header Strip: Title Plaque & 1-to-1 Four-Symbol Archival Key ──
  addCard(C.title, { plaque: true });
  addPenSegs([[[C.title.x + 36, C.title.y + 40], [C.title.x + C.title.w - 36, C.title.y + 40]]], 0.8);
  addPoly(PAL.gold, diamond(cx(C.title), C.title.y + 40, 3.2, 3.2));

  addCard(C.key, { plaque: true });
  lineParts.push(line([[966, 34], [966, 96]], 0.75, "guide"));

  // Key Swatch 1 (top-left): Family · Marriage
  addBlood([[614, 48], [672, 48]], 2.0);
  addUnionRings(643, 48, 5.8);

  // Key Swatch 2 (bottom-left): Changed for each other
  addSwapRail([[614, 83], [672, 83]]);

  // Key Swatch 3 (top-right): Two worlds · Foster child
  addCrossWorldLink([[986, 48], [1044, 48]], [1015, 48]);

  // Key Swatch 4 (bottom-right): Only told or wondered at (exact 4-sided open-dashed c.pen frame!)
  addPenSegs(dashedRectSegs(986, 75, 58, 16, 7.5, 5.0), 1.5);

  // ── 2. Three Monumental Archival Bays (48u Gutter I–II, 40u Gutter II–III) ──
  addBay(22, 132, 426, 796);
  addBay(496, 132, 424, 796);
  addBay(960, 132, 418, 796);

  // Generational drafting rules across each bay
  for (const gy of [272, 382, 502, 608, 788]) {
    lineParts.push(
      line([[58, gy], [428, gy]], 0.5, "guide"),
      line([[508, gy], [908, gy]], 0.5, "guide"),
      line([[972, gy], [1364, gy]], 0.5, "guide"),
    );
  }

  // ── 3. 100% PLANAR Pedigree & Cross-World Connectors (ZERO crossings & ZERO shared lanes!) ──

  // === BAY I: Griffinsford & America ===
  const b1MidX = (C.mag.x + C.mag.w + C.bertholdBlack.x) / 2; // 238
  // Mag = Berthold the Black marriage & solid bloodline to The other Able & Bold Berthold
  addBlood([[C.mag.x + C.mag.w, cy(C.mag)], [C.bertholdBlack.x, cy(C.bertholdBlack)]], 1.85);
  addUnionRings(b1MidX, cy(C.mag));
  addBlood([[b1MidX, cy(C.mag) + 8], [b1MidX, 272]]);
  addBlood([[cx(C.otherAble), C.otherAble.y], [cx(C.otherAble), 272], [cx(C.boldBerthold), 272], [cx(C.boldBerthold), C.boldBerthold.y]]);

  // Changeling exchange (Symbol 2): STRAIGHT vertical double-headed swap arrow The other Able <-> Able (x = 143)!
  addSwapRail([[cx(C.otherAble), C.otherAble.y + C.otherAble.h], [cx(C.able), C.able.y]]);

  // Queen Disiri directs the exchange (cleanly separated 49u RIGHT of the green swap arrow!)
  addCrossWorldLink(
    [[C.disiri.x + 26, C.disiri.y], [C.disiri.x + 26, 390], [C.otherAble.x + C.otherAble.w - 24, 390], [C.otherAble.x + C.otherAble.w - 24, C.otherAble.y + C.otherAble.h]],
    [b1MidX, 390],
  );
  // Able —◆— Queen Disiri cross-world love & blood-imprint bond
  addCrossWorldLink([[C.able.x + C.able.w, cy(C.able)], [C.disiri.x, cy(C.disiri)]], [b1MidX, cy(C.able)]);
  // Kulili -> Queen Disiri (straight vertical cross-world creation link at x = 337)
  addCrossWorldLink([[cx(C.kulili), C.kulili.y], [cx(C.disiri), C.disiri.y + C.disiri.h]], [cx(C.kulili), 496]);

  // TWO COMPLETELY SEPARATED LEFT-MARGIN LANES IN BAY I (16u apart, ZERO overlap, ZERO crossings!):
  //   * Outer lane (x = 38, pure open-dashed): Mag (upper-left y = 214) - - - Able's mother ("Was it Mag?")
  //   * Inner lane (x = 54, solid + red diamond at 54, 496): Mag (lower-left y = 236) —◆— Lady Lynnet (possession)
  addOpenLink([[C.mag.x, 214], [38, 214], [38, cy(C.ablesMother)], [C.ablesMother.x, cy(C.ablesMother)]]);
  addCrossWorldLink([[C.mag.x, 236], [54, 236], [54, cy(C.lynnet)], [C.lynnet.x, cy(C.lynnet)]], [54, 496]);

  // AMERICA full-width engraved double-rule horizontal sub-divider inside Bay I (NOT a half-width person box!)
  addPenSegs([
    [[70, C.americaRuleY], [414, C.americaRuleY]],
    [[70, C.americaRuleY + 3.4], [414, C.americaRuleY + 3.4]],
  ], 1.0);

  // America bloodline: Able's mother (dashed!) = Able's father -> Ben (down x = 238) & Able (up x = 238 -> left at y = 504 -> Able bottom!)
  addBlood([[C.ablesMother.x + C.ablesMother.w, cy(C.ablesMother)], [C.ablesFather.x, cy(C.ablesFather)]], 1.85);
  addUnionRings(b1MidX, cy(C.ablesFather));
  addBlood([[b1MidX, cy(C.ablesFather) + 8], [b1MidX, C.ben.y]]);
  addBlood([[b1MidX, cy(C.ablesFather) - 8], [b1MidX, 504], [cx(C.able), 504], [cx(C.able), C.able.y + C.able.h]]);

  // Dashed "Only told or wondered at" tie: Bold Berthold - - - Ben
  // Drops cleanly down Bay I's OWN inner right lane x = 430 (14u inside inner frame 444, 42u left of Gerda's marriage rings!)
  addOpenLink([[C.boldBerthold.x + C.boldBerthold.w - 14, C.boldBerthold.y + C.boldBerthold.h], [C.boldBerthold.x + C.boldBerthold.w - 14, 374], [430, 374], [430, cy(C.ben)], [C.ben.x + C.ben.w, cy(C.ben)]]);

  // Cross-bay marriage bridge (SOLE line in wide 48u Gutter I–II at x = 472): Bold Berthold = Gerda
  addBlood([[C.boldBerthold.x + C.boldBerthold.w, cy(C.boldBerthold)], [472, cy(C.boldBerthold)], [472, cy(C.gerda)], [C.gerda.x, cy(C.gerda)]], 1.85);
  addUnionRings(472, cy(C.gerda));

  // === BAY II: The Giants ===
  // Ymir -> Angr & Bergelmir
  addBlood([[cx(C.ymir), C.ymir.y + C.ymir.h], [cx(C.ymir), 272]]);
  addBlood([[cx(C.angr), C.angr.y], [cx(C.angr), 272], [cx(C.bergelmir), 272], [cx(C.bergelmir), C.bergelmir.y]]);

  // Lothur (4-sided open dashed!) + Angr -> The Angrborn
  const lothAngrX = (C.lothur.x + C.lothur.w + C.angr.x) / 2; // 628
  addCrossWorldLink([[C.lothur.x + C.lothur.w, cy(C.lothur)], [C.angr.x, cy(C.angr)]], [lothAngrX, cy(C.angr)]);
  addBlood([[lothAngrX, cy(C.angr) + 8], [lothAngrX, C.angrborn.y]]);

  // Angr -> Schildstarr & Schildstarr - - - King Gilling (open succession)
  addBlood([[C.angr.x + C.angr.w - 20, C.angr.y + C.angr.h], [C.angr.x + C.angr.w - 20, 380], [cx(C.schildstarr), 380], [cx(C.schildstarr), C.schildstarr.y]]);
  addOpenLink([[cx(C.schildstarr), C.schildstarr.y + C.schildstarr.h], [cx(C.schildstarr), C.gilling.y]]);

  // Bergelmir -> King Gilling: straight vertical descent at x = 888 (32u INSIDE Bay II right border x = 920!)
  // terminating cleanly into the TOP-RIGHT edge of King Gilling's card (ZERO marriage-bar T-junction!)
  addBlood([[888, C.bergelmir.y + C.bergelmir.h], [888, C.gilling.y]]);

  // The Angrborn -> Hymir (straight vertical drop at x = 684!)
  addBlood([[cx(C.hymir), C.angrborn.y + C.angrborn.h], [cx(C.hymir), C.hymir.y]]);

  // Gerda + Hymir -> Hela & Heimir (top-down descent into tops of Hela & Heimir)
  const gerdaHymirX = (C.gerda.x + C.gerda.w + C.hymir.x) / 2; // 621
  addCrossWorldLink([[C.gerda.x + C.gerda.w, cy(C.gerda)], [C.hymir.x, cy(C.hymir)]], [gerdaHymirX, cy(C.hymir)]);
  addBlood([[gerdaHymirX, cy(C.hymir) + 8], [gerdaHymirX, 632]]);
  addBlood([[cx(C.hela), C.hela.y], [cx(C.hela), 632], [cx(C.heimir), 632], [cx(C.heimir), C.heimir.y]]);

  // Hymir -> Hyndle (straight vertical drop at cx(Hyndle) = 707 — 84u RIGHT of Heimir stem, ZERO crossings!)
  addBlood([[cx(C.hyndle), C.hymir.y + C.hymir.h], [cx(C.hyndle), C.hyndle.y]]);

  // Bold Berthold's fosterage of Hela & Heimir:
  // Drops straight down Gutter I–II (x = 472) BELOW Gerda's marriage rings to y = 774 and enters
  // the BOTTOM edges of Hela & Heimir -> ZERO crossings with Gerda–Hymir's top stems!
  addCrossWorldLink([[472, cy(C.gerda) + 9], [472, 774], [cx(C.heimir), 774], [cx(C.heimir), C.heimir.y + C.heimir.h]], [582, 774]);
  addCrossWorldLink([[cx(C.hela), 774], [cx(C.hela), C.hela.y + C.hela.h]], null);

  // The Angrborn + Slave women -> The Mice (CANONICAL TOP-DOWN CO-PARENT TOPOLOGY!):
  const miceMidX = cx(C.mice); // 804
  addBlood([[C.angrborn.x + C.angrborn.w - 14, C.angrborn.y + C.angrborn.h], [C.angrborn.x + C.angrborn.w - 14, 494], [760, 494], [760, 774]]);
  addBlood([[cx(C.slaveWomen), C.slaveWomen.y + C.slaveWomen.h], [cx(C.slaveWomen), 774]]);
  addCrossWorldLink([[760, 774], [cx(C.slaveWomen), 774]], [miceMidX, 774]);
  addBlood([[miceMidX, 774 + 7], [miceMidX, C.mice.y]]);

  // Cross-bay marriage bridge (Bay II -> Bay III across 40u Gutter II–III at x = 940): King Gilling = Queen Idnn
  addBlood([[C.gilling.x + C.gilling.w, cy(C.gilling)], [C.idnn.x, cy(C.idnn)]], 1.85);
  addUnionRings(940, cy(C.gilling));

  // === BAY III: The Kings of Celidon ===
  addBlood([[cx(C.pholsung), C.pholsung.y + C.pholsung.h], [cx(C.pholsung), 272]]);
  addBlood([[cx(C.beelsFather), C.beelsFather.y], [cx(C.beelsFather), 272], [cx(C.uthor), 272], [cx(C.uthor), C.uthor.y]]);

  addBlood([[cx(C.beelsFather), C.beelsFather.y + C.beelsFather.h], [cx(C.beel), C.beel.y]]);
  addBlood([[cx(C.beel), C.beel.y + C.beel.h], [cx(C.idnn), C.idnn.y]]);
  addBlood([[cx(C.idnn), C.idnn.y + C.idnn.h], [cx(C.svon), C.svon.y]], 1.85);
  addUnionRings(cx(C.idnn), (C.idnn.y + C.idnn.h + C.svon.y) / 2);

  const uthDragY = (C.uthor.y + C.uthor.h + C.dragon.y) / 2; // 381
  addCrossWorldLink([[cx(C.uthor), C.uthor.y + C.uthor.h], [cx(C.dragon), C.dragon.y]], [cx(C.uthor), uthDragY]);
  addBlood([[cx(C.uthor) + 8, uthDragY], [1362, uthDragY], [1362, cy(C.arnthor)], [C.arnthor.x + C.arnthor.w, cy(C.arnthor)]]);
  addBlood([[1362, cy(C.setr)], [C.setr.x + C.setr.w, cy(C.setr)]]);
  addBlood([[1362, cy(C.morcaine)], [C.morcaine.x + C.morcaine.w, cy(C.morcaine)]]);

  addBlood([[C.gaynor.x + C.gaynor.w, cy(C.gaynor)], [C.arnthor.x, cy(C.arnthor)]], 1.85);
  addUnionRings((C.gaynor.x + C.gaynor.w + C.arnthor.x) / 2, cy(C.arnthor));

  // ── 4. Emit All Archival Cards (ZERO unkeyed colored borders or corner pips!) ──
  addCard(C.bay1Head, { header: true });
  addCard(C.bay2Head, { header: true });
  addCard(C.bay3Head, { header: true });

  // Bay I cards
  addCard(C.mag);
  addCard(C.bertholdBlack);
  addCard(C.otherAble);
  addCard(C.boldBerthold);
  addCard(C.able);
  addCard(C.disiri);
  addCard(C.lynnet);
  addCard(C.kulili);
  addCard(C.ablesMother, { open: true });
  addCard(C.ablesFather);
  addCard(C.ben);

  // Bay II cards
  addCard(C.ymir);
  addCard(C.lothur, { open: true });
  addCard(C.angr);
  addCard(C.bergelmir);
  addCard(C.angrborn);
  addCard(C.schildstarr);
  addCard(C.gerda);
  addCard(C.hymir);
  addCard(C.gilling);
  addCard(C.hela);
  addCard(C.heimir);
  addCard(C.hyndle);
  addCard(C.slaveWomen);
  addCard(C.mice);

  // Bay III cards
  addCard(C.pholsung);
  addCard(C.beelsFather);
  addCard(C.uthor);
  addCard(C.beel);
  addCard(C.dragon);
  addCard(C.idnn);
  addCard(C.setr);
  addCard(C.svon);
  addCard(C.morcaine);
  addCard(C.gaynor);
  addCard(C.arnthor);

  const accentParts = [...buckets.entries()].map(([tint, polys]) => facet(joined(polys), tint, false));
  const dashedFillPart = dashedCardPolys.length ? shape(joined(dashedCardPolys), "facet", null, null) : null;
  const penPart = penPolys.length ? shape(joined(penPolys), "pen", null, null) : null;

  return group(
    ...bayShapes,
    ...cardShapes,
    dashedFillPart,
    penPart,
    ...accentParts,
    ...lineParts,
  );
}

module.exports = { PAL, CARDS, cx, cy, drawGenealogyScene };
