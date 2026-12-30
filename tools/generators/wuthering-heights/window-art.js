// Archival museum-print structural elevation art for
// wuthering-heights-window ("Let Me In", tier: "structure", standard: 3).
// Three-light Pennine stone mullioned window elevation contrasting Thrushcross Grange
// thresholds (Left Light), the central Oak-Bed diamond-quarry lattice with fractured
// center pane & oak sill books/candlestick (Center Light), and Wuthering Heights
// thresholds (Right Light).
// Shared Folio / Blueprint / Ink language: ALL text-bearing stone surrounds, window
// bays, transoms, mullions, and title plaques use style-native tint: null so Blueprint
// renders crisp white ink on deep Prussian navy while Folio stays warm archival parchment
// and Ink stays razor-sharp copperplate.
// Strictly reference-only: ZERO cartoon hands/faces/children from cast*.js, ZERO K.belongs().
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, smooth, rough, ribbon, ring, box, times, shape, line } = K;
const { facet, pen, strokes, joined, diamond } = P;

// Restrained archival accents used ONLY on small non-text architectural glazing/botanical ornaments.
const PAL = {
  goldLit: "#e5ba5c",
  crimson: "#a83e36",
  hearthWarm: "#d67a44",
  nightBreach: "#1e2838",
  leafDk: "#7a9470",
  leafMd: "#94ad84",
  leafLt: "#b4c8a2",
  barkDk: "#6e5842",
  woodOak: "#b0865c",
  woodDk: "#825d3c",
};

const LIGHTS = {
  left: [58, 458],
  mid: [490, 910],
  right: [942, 1342],
};

const BAYS = [
  [92, 252],
  [272, 432],
  [452, 612],
  [632, 792],
];

const MULLION_L = 474;
const MULLION_R = 926;

// Chamfered 8-corner archival panel/plaque (style-native cutaway + optional scaffold inner rule).
function chamferBox(x, y, w, h, { c = 6, accent = false } = {}) {
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const d = 4.2;
  const inner = [
    [x + c + 1.5, y + d], [x + w - c - 1.5, y + d], [x + w - d, y + c + 1.5], [x + w - d, y + h - c - 1.5],
    [x + w - c - 1.5, y + h - d], [x + c + 1.5, y + h - d], [x + d, y + h - c - 1.5], [x + d, y + c + 1.5],
  ];
  return group(
    shape(outer, "cutaway", null, null),
    accent && shape(inner, "scaffold", null, null),
  );
}

// Clip an infinite line through (x0,y0) with slope (dx,dy) strictly to the rectangle [rx0, ry0, rx1, ry1].
function clipLineToBox(x0, y0, dx, dy, rx0, ry0, rx1, ry1) {
  let t0 = -Infinity, t1 = Infinity;
  const check = (p, q) => {
    if (Math.abs(p) < 1e-9) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };
  if (!check(-dx, x0 - rx0) || !check(dx, rx1 - x0) || !check(-dy, y0 - ry0) || !check(dy, ry1 - y0)) return null;
  if (t1 - t0 < 1e-4) return null;
  return [[x0 + t0 * dx, y0 + t0 * dy], [x0 + t1 * dx, y0 + t1 * dy]];
}

// Layer 1: Monumental Pennine Cut-Stone Three-Light Window Surround, Hood-Mould, Mullions & Sill.
function drawStoneWindowFrame() {
  const parts = [];

  parts.push(
    shape(box(24, 26, 1352, 808), "masonry", null, "brick"),
    shape(box(18, 22, 1364, 12), "cutaway", null, null),
    shape(box(18, 800, 1364, 34), "masonry", null, "horizontal"),
    pen([[22, 816], [1378, 816]], 0.85, { press: [1, 1], curved: false }),
    chamferBox(70, 38, 376, 42, { c: 5 }),
    chamferBox(502, 38, 396, 42, { c: 5 }),
    chamferBox(954, 38, 376, 42, { c: 5 }),
  );

  for (const mx of [458, 490, 910, 942]) {
    parts.push(pen([[mx, 88], [mx, 800]], 1.25, { press: [1, 1], curved: false }));
  }
  for (const mc of [MULLION_L, MULLION_R]) {
    parts.push(line([[mc, 94], [mc, 794]], 0.6, "guide"));
  }

  return group(parts);
}

// Helper for a clean framed architectural window bay inside Left or Right Light (tint: null!).
function bayShell(x0, x1, y0, y1) {
  const w = x1 - x0, h = y1 - y0;
  return group(
    shape(box(x0, y0, w, h), "cutaway", null, null),
    pen([[x0 + 10, y0 + 38], [x1 - 10, y0 + 38]], 0.7, { press: [0.85, 0.85], curved: false }),
  );
}

// Layer 2: Left Light — Thrushcross Grange 4 Architectural Window Bays (x=58..458).
function drawGrangeLight() {
  const parts = [];
  const [x0, x1] = LIGHTS.left;
  const cx = (x0 + x1) / 2;

  // Bay L1 (y=92..252): THE DRAWING-ROOM — tall Georgian sash, crimson draperies & chandelier arch
  {
    const [y0, y1] = BAYS[0];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(x0 + 68, y0 + 48, 264, 102), "interior", null, null),
      shape([[x0 + 68, y0 + 48], [x0 + 114, y0 + 48], [x0 + 96, y0 + 98], [x0 + 108, y0 + 150], [x0 + 68, y0 + 150]], "roof", PAL.crimson, null),
      shape([[x1 - 68, y0 + 48], [x1 - 114, y0 + 48], [x1 - 96, y0 + 98], [x1 - 108, y0 + 150], [x1 - 68, y0 + 150]], "roof", PAL.crimson, null),
      pen([[cx - 40, y0 + 48], [cx - 40, y0 + 150]], 0.8, { curved: false }),
      pen([[cx + 40, y0 + 48], [cx + 40, y0 + 150]], 0.8, { curved: false }),
      pen([[x0 + 68, y0 + 98], [x1 - 68, y0 + 98]], 0.9, { curved: false }),
      pen([[cx, y0 + 48], [cx, y0 + 70]], 1.0, { curved: false }),
      pen([[cx - 26, y0 + 74], [cx, y0 + 66], [cx + 26, y0 + 74]], 0.85, { curved: false }),
      facet(joined([cx - 24, cx - 10, cx, cx + 10, cx + 24].map((gx) => diamond(gx, y0 + 79, 2.2, 3.4))), PAL.goldLit, false),
    );
  }

  // Bay L2 (y=272..432): THE LIBRARY — arched moonlit library sash flanked by stacked bookshelves
  {
    const [y0, y1] = BAYS[1];
    // Helper for a finely detailed Georgian bookcase packed with varied vertical book-spine ranks
    const bookcase = (bx, side) => {
      const bw = 68, bh = 104, by = y0 + 48;
      const items = [
        shape(box(bx, by, bw, bh), "cutaway", null, null),
        shape(box(bx + 3, by + 3, bw - 6, bh - 6), "interior", null, null),
      ];
      const bookPal = [PAL.woodDk, PAL.crimson, PAL.woodOak, null, PAL.barkDk, null];
      const shelfYs = [by + 26, by + 50, by + 74, by + 98];
      shelfYs.forEach((sy, r) => {
        // Horizontal shelf plank
        items.push(shape(box(bx + 3, sy, bw - 6, 3.5), "masonry", null, null));
        // Packed vertical book spines resting squarely on shelf plank
        let curX = bx + 5;
        const widths = [7, 6, 8, 5, 7, 6, 8, 6];
        const heights = [17, 19, 15, 18, 20, 16, 18, 17];
        for (let k = 0; k < widths.length && curX + widths[k] <= bx + bw - 5; k++) {
          const idx = (k + r * 3 + side * 2) % widths.length;
          const w = widths[idx];
          const h = heights[(k + r * 2 + side) % heights.length];
          const col = bookPal[(k + r + side) % bookPal.length];
          items.push(shape(box(curX, sy - h, w, h), col ? "roof" : "masonry", col, null));
          curX += w + 0.6;
        }
      });
      return group(items);
    };
    parts.push(
      bayShell(x0, x1, y0, y1),
      bookcase(x0 + 28, 0),
      bookcase(x1 - 96, 1),
      // Clean arched moonlit window sash (zero unexplained masonry block inside glass!)
      shape(K.opening(cx - 72, y0 + 48, 144, 104, "vault"), "glass", null, null),
      shape(box(cx - 76, y0 + 150, 152, 5), "masonry", null, null),
      shape(ring(cx + 32, y0 + 78, 10.5, 10.5, 16), "cutaway", PAL.goldLit, null),
      pen([[cx, y0 + 50], [cx, y0 + 150]], 0.9, { curved: false }),
      pen([[cx - 72, y0 + 104], [cx + 72, y0 + 104]], 0.9, { curved: false }),
      pen([[cx - 36, y0 + 62], [cx - 36, y0 + 150]], 0.6, { curved: false }),
      pen([[cx + 36, y0 + 62], [cx + 36, y0 + 150]], 0.6, { curved: false }),
    );
  }

  // Bay L3 (y=452..612): CATHERINE'S ROOM AT THE GRANGE — open casement looking up glen toward Gimmerton Kirk
  {
    const [y0, y1] = BAYS[2];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(x0 + 58, y0 + 50, 284, 100), "interior", null, null),
      // Clean translucent swung-back casement leaves
      shape([[x0 + 58, y0 + 50], [x0 + 96, y0 + 60], [x0 + 96, y0 + 140], [x0 + 58, y0 + 150]], "glass", null, null),
      pen([[x0 + 58, y0 + 100], [x0 + 96, y0 + 100]], 0.65, { curved: false }),
      shape([[x1 - 58, y0 + 50], [x1 - 96, y0 + 60], [x1 - 96, y0 + 140], [x1 - 58, y0 + 150]], "glass", null, null),
      pen([[x1 - 58, y0 + 100], [x1 - 96, y0 + 100]], 0.65, { curved: false }),
      // Distant moor ridge & Gimmerton Kirk silhouette cleanly framed in open air (zero stray dashed line!)
      shape([[x0 + 96, y0 + 140], [cx - 34, y0 + 108], [cx + 28, y0 + 114], [x1 - 96, y0 + 94], [x1 - 96, y0 + 140]], "masonry", null, "diagonal"),
      shape(box(cx + 12, y0 + 94, 18, 18), "masonry", null, null),
      shape([[cx + 10, y0 + 94], [cx + 21, y0 + 84], [cx + 32, y0 + 94]], "roof", null, null),
      shape(box(cx + 13, y0 + 82, 5, 10), "masonry", null, null),
    );
  }

  // Bay L4 (y=632..792): THE NURSERY WINDOW — wide bay framing Penistone Crags glowing above shadowed valley
  {
    const [y0, y1] = BAYS[3];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(x0 + 46, y0 + 48, 308, 102), "interior", null, null),
      shape(
        [[x0 + 46, y0 + 150], [x0 + 104, y0 + 124], [cx - 12, y0 + 112], [cx + 58, y0 + 80], [cx + 108, y0 + 86], [x1 - 46, y0 + 108], [x1 - 46, y0 + 150]],
        "masonry",
        null,
        "diagonal",
      ),
      facet([[cx + 28, y0 + 96], [cx + 58, y0 + 80], [cx + 96, y0 + 84], [cx + 62, y0 + 90]], PAL.goldLit, false),
      pen([[cx - 52, y0 + 48], [cx - 52, y0 + 150]], 0.85, { curved: false }),
      pen([[cx + 52, y0 + 48], [cx + 52, y0 + 150]], 0.85, { curved: false }),
      pen([[x0 + 46, y0 + 100], [x1 - 46, y0 + 100]], 0.8, { curved: false }),
    );
  }

  return group(parts);
}

// Delicate botanical pine/fir bough silhouette reaching cleanly outside the upper Oak Bed lattice (Ch. 3, ¶26).
function drawWindowFirBough(gx0) {
  const parts = [];
  const mainTwig = smooth([[gx0 + 2, 206], [gx0 + 64, 192], [gx0 + 132, 194], [gx0 + 198, 208], [gx0 + 236, 224]], 10);
  const subTwig1 = smooth([[gx0 + 54, 194], [gx0 + 98, 166], [gx0 + 144, 158]], 8);
  const subTwig2 = smooth([[gx0 + 116, 192], [gx0 + 160, 174], [gx0 + 206, 172]], 8);
  const subTwig3 = smooth([[gx0 + 82, 193], [gx0 + 126, 216], [gx0 + 168, 226]], 8);

  parts.push(
    shape(ribbon(mainTwig, 5.2, 1.4), "roof", PAL.barkDk, null),
    shape(ribbon(subTwig1, 2.8, 0.9), "roof", PAL.barkDk, null),
    shape(ribbon(subTwig2, 2.5, 0.8), "roof", PAL.barkDk, null),
    shape(ribbon(subTwig3, 2.4, 0.8), "roof", PAL.barkDk, null),
  );

  // Feathery radiating evergreen pine-needle sprays fanning along each woody twig
  const sprays = [
    [gx0 + 46, 188, 24, -18, PAL.leafDk],
    [gx0 + 96, 170, 28, -22, PAL.leafMd],
    [gx0 + 138, 160, 24, -14, PAL.leafLt],
    [gx0 + 158, 178, 26, -12, PAL.leafDk],
    [gx0 + 198, 176, 22, -8, PAL.leafMd],
    [gx0 + 124, 212, 24, 16, PAL.leafDk],
    [gx0 + 166, 222, 22, 14, PAL.leafMd],
    [gx0 + 224, 220, 20, 10, PAL.leafLt],
  ];
  const needles = [];
  for (const [sx, sy, len, dy, col] of sprays) {
    const frond = [
      [sx - 6, sy],
      [sx + len * 0.28, sy + dy * 0.72 - 6],
      [sx + len * 0.78, sy + dy * 0.95 - 3],
      [sx + len, sy + dy],
      [sx + len * 0.66, sy + dy * 0.55 + 6],
      [sx + len * 0.16, sy + 5],
    ];
    parts.push(facet(frond, col, false));
    for (let k = -2; k <= 2; k++) {
      needles.push([[sx, sy], [sx + len * (0.72 + Math.abs(k) * 0.08), sy + dy + k * 3.8]]);
    }
  }
  parts.push(strokes(needles, 0.55));
  return group(parts);
}

// Layer 3: Center Light — Monumental Oak-Bed Mullioned Diamond-Quarry Lattice (x=490..910, y=92..792).
// Aligned directly at y=92 with Left & Right Light top bays (redundant "WINDOWS" sub-header removed!).
function drawOakBedCenterLight() {
  const parts = [];
  const [x0, x1] = LIGHTS.mid;
  const cx = (x0 + x1) / 2;
  const gx0 = x0 + 34, gx1 = x1 - 34; // glazing width = 352u (524..876)
  const gy0 = 104, gy1 = 684;         // glazing height = 580u (aligned cleanly with side bays!)

  parts.push(
    shape(box(x0, 92, x1 - x0, 700), "interior", null, null),
    shape(box(x0, 92, 34, 594), "masonry", null, "horizontal"),
    shape(box(x1 - 34, 92, 34, 594), "masonry", null, "horizontal"),
    shape(box(x0, 92, x1 - x0, 12), "masonry", null, "horizontal"),
    // Symmetric forged iron casement hinge lugs on both oak jambs
    shape(box(x0 + 7, 124, 20, 28), "cutaway", null, null),
    shape(box(x1 - 27, 124, 20, 28), "cutaway", null, null),
    shape(box(x0 + 7, 626, 20, 28), "cutaway", null, null),
    shape(box(x1 - 27, 626, 20, 28), "cutaway", null, null),
    // Main diamond-quarry glazed casement cavity (style-native cutaway, tint: null!)
    shape(box(gx0, gy0, gx1 - gx0, gy1 - gy0), "cutaway", null, null),
  );

  // Botanical windswept fir branch silhouette reaching outside upper-left lattice
  parts.push(drawWindowFirBough(gx0));

  // Mathematically exact diamond-quarry lead latticework clipped cleanly to [gx0, gy0, gx1, gy1]!
  const dx = (gx1 - gx0) / 6;
  const dy = (gy1 - gy0) / 7;
  const cameSegs = [];
  for (let i = -8; i <= 14; i++) {
    const s1 = clipLineToBox(gx0 + i * dx, gy0, dx, dy, gx0, gy0, gx1, gy1);
    if (s1) cameSegs.push(s1);
    const s2 = clipLineToBox(gx0 + i * dx, gy0, -dx, dy, gx0, gy0, gx1, gy1);
    if (s2) cameSegs.push(s2);
  }
  const bar1Y = gy0 + dy * 2.0;
  const bar2Y = gy0 + dy * 5.0;
  parts.push(
    strokes(cameSegs, 0.9),
    pen([[gx0, bar1Y], [gx1, bar1Y]], 1.8, { press: [1, 1], curved: false }),
    pen([[gx0, bar2Y], [gx1, bar2Y]], 1.8, { press: [1, 1], curved: false }),
    pen([[cx, gy0], [cx, gy1]], 1.3, { press: [1, 1], curved: false }),
  );

  // Focal SHATTERED CENTRAL DIAMOND PANE at (cx, 394) — unmistakable jagged breach into dark night air
  // surrounded by sharp translucent glass shards, bent lead came stubs & radial spiderweb cracks!
  const hx = cx, hy = gy0 + dy * 3.5;
  const jaggedBreach = [
    [hx - 2, hy - dy * 0.96],
    [hx + dx * 0.24, hy - dy * 0.72],
    [hx + dx * 0.62, hy - dy * 0.48],
    [hx + dx * 0.46, hy - dy * 0.20],
    [hx + dx * 0.98, hy - 3],
    [hx + dx * 0.66, hy + dy * 0.26],
    [hx + dx * 0.56, hy + dy * 0.54],
    [hx + dx * 0.18, hy + dy * 0.66],
    [hx + 2, hy + dy * 0.98],
    [hx - dx * 0.28, hy + dy * 0.64],
    [hx - dx * 0.66, hy + dy * 0.46],
    [hx - dx * 0.48, hy + dy * 0.16],
    [hx - dx * 0.98, hy + 2],
    [hx - dx * 0.58, hy - dy * 0.24],
    [hx - dx * 0.64, hy - dy * 0.52],
    [hx - dx * 0.22, hy - dy * 0.68],
  ];
  // Jagged gleaming translucent glass shards still gripping the broken lead frame around the dark night void
  const shards = [
    [[hx, hy - dy], [hx + dx * 0.46, hy - dy * 0.54], [hx + dx * 0.20, hy - dy * 0.48]],
    [[hx + dx, hy], [hx + dx * 0.56, hy - dy * 0.44], [hx + dx * 0.44, hy - dy * 0.14]],
    [[hx + dx, hy], [hx + dx * 0.64, hy + dy * 0.36], [hx + dx * 0.38, hy + dy * 0.18]],
    [[hx, hy + dy], [hx + dx * 0.42, hy + dy * 0.58], [hx + dx * 0.12, hy + dy * 0.46]],
    [[hx, hy + dy], [hx - dx * 0.48, hy + dy * 0.52], [hx - dx * 0.24, hy + dy * 0.44]],
    [[hx - dx, hy], [hx - dx * 0.62, hy + dy * 0.38], [hx - dx * 0.36, hy + dy * 0.10]],
    [[hx - dx, hy], [hx - dx * 0.54, hy - dy * 0.46], [hx - dx * 0.32, hy - dy * 0.22]],
  ];
  // Delicate spiderweb fracture cracks branching into adjacent intact diamond quarries
  const cracks = [
    [[hx - dx, hy], [hx - dx * 1.48, hy - 14], [hx - dx * 1.72, hy - 26]],
    [[hx - dx * 1.32, hy - 9], [hx - dx * 1.54, hy + 8]],
    [[hx - dx, hy], [hx - dx * 1.42, hy + 24]],
    [[hx + dx, hy], [hx + dx * 1.44, hy - 18], [hx + dx * 1.68, hy - 12]],
    [[hx + dx * 1.28, hy - 12], [hx + dx * 1.46, hy + 12]],
    [[hx + dx, hy], [hx + dx * 1.48, hy + 28]],
    [[hx, hy - dy], [hx + 16, hy - dy * 1.44], [hx + 28, hy - dy * 1.56]],
    [[hx, hy - dy], [hx - 14, hy - dy * 1.32]],
    [[hx, hy + dy], [hx - 18, hy + dy * 1.42], [hx - 30, hy + dy * 1.52]],
    [[hx, hy + dy], [hx + 15, hy + dy * 1.30]],
  ];
  parts.push(
    shape(jaggedBreach, "roof", PAL.nightBreach, "cross"),
    ...shards.map((sp) => shape(sp, "glass", null, null)),
    ...cracks.map((seg) => pen(seg, 0.9, { press: [1, 0.55], curved: false })),
    // Heavy bent lead came perimeter framing the shattered pane (4 open segments — NEVER closed pen()!)
    strokes([
      [[hx, hy - dy], [hx + dx, hy]],
      [[hx + dx, hy], [hx, hy + dy]],
      [[hx, hy + dy], [hx - dx, hy]],
      [[hx - dx, hy], [hx, hy - dy]],
    ], 1.45),
  );

  // Carved Oak Window Ledge (y=684..792) with stacked Testament volumes & brass candlestick (Ch. 3, ¶5–7)
  parts.push(
    shape(box(x0 + 8, 684, x1 - x0 - 16, 102), "masonry", null, "horizontal"),
    shape(box(762, 668, 92, 16), "roof", PAL.woodDk, null),
    shape(box(770, 654, 78, 14), "roof", PAL.crimson, null),
    shape(box(778, 642, 62, 12), "masonry", PAL.woodOak, null),
    shape([[552, 684], [588, 684], [578, 676], [562, 676]], "metal", PAL.goldLit, null),
    shape(box(567, 650, 6, 26), "cutaway", null, null),
    facet(P.flame(570, 650, 7, 13, 1.2), PAL.goldLit, false),
    chamferBox(x0 + 36, 738, x1 - x0 - 72, 40, { c: 5 }),
  );

  return group(parts);
}

// Layer 4: Right Light — Wuthering Heights 4 Architectural Window Bays (x=942..1342).
function drawHeightsLight() {
  const parts = [];
  const [x0, x1] = LIGHTS.right;
  const cx = (x0 + x1) / 2;

  // Bay R1 (y=92..252): THE HOUSE — deep-set Pennine mullioned casement with iron stanchion bars (Ch. 17, ¶35)
  {
    const [y0, y1] = BAYS[0];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(x0 + 48, y0 + 50, 304, 98), "interior", null, null),
      shape(box(cx - 56, y0 + 50, 12, 98), "masonry", null, "brick"),
      shape(box(cx + 44, y0 + 50, 12, 98), "masonry", null, "brick"),
      strokes([cx - 106, cx - 80, cx - 22, cx + 10, cx + 78, cx + 108].map((ix) => [[ix, y0 + 50], [ix, y0 + 148]]), 1.15),
      pen([[x0 + 48, y0 + 99], [x1 - 48, y0 + 99]], 1.0, { curved: false }),
    );
  }

  // Bay R2 (y=272..432): THE FIRS AND THE GARDEN — upper oak-bed window above gnarled fir descent (NO closed pen blob!)
  {
    const [y0, y1] = BAYS[1];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(cx + 12, y0 + 48, 160, 104), "masonry", null, "brick"),
      shape(box(cx + 38, y0 + 62, 54, 44), "glass", null, null),
      pen([[cx + 65, y0 + 62], [cx + 65, y0 + 106]], 0.8, { curved: false }),
      pen([[cx + 38, y0 + 84], [cx + 92, y0 + 84]], 0.8, { curved: false }),
      shape(ribbon(smooth([[cx - 28, y0 + 152], [cx - 20, y0 + 114], [cx - 4, y0 + 78]], 8), 7, 2.2), "roof", PAL.barkDk, null),
      ...[
        [cx - 18, y0 + 122, 34, 11, PAL.leafDk],
        [cx - 10, y0 + 98, 30, 10, PAL.leafMd],
        [cx - 2, y0 + 78, 22, 9, PAL.leafLt],
      ].map(([fx, fy, rx, ry, col], i) => {
        const b = rough(
          [[fx - rx, fy + 4], [fx - rx * 0.3, fy - ry], [fx + rx * 0.6, fy - ry * 0.8], [fx + rx, fy + 2], [fx, fy + ry * 0.6]],
          { amp: 1.4, seed: 103 + i * 7, levels: 1, closed: true },
        );
        return shape(b, "interior", col, null);
      }),
      shape(box(x0 + 28, y0 + 132, 152, 20), "masonry", null, "brick"),
    );
  }

  // Bay R3 (y=452..612): THE BACK-KITCHEN — recessed diamond-leaded kitchen casement beside stone hearth
  {
    const [y0, y1] = BAYS[2];
    parts.push(
      bayShell(x0, x1, y0, y1),
      shape(box(x0 + 36, y0 + 54, 176, 92), "glass", null, null),
      strokes([
        [[x0 + 36, y0 + 100], [x0 + 82, y0 + 54]],
        [[x0 + 36, y0 + 146], [x0 + 128, y0 + 54]],
        [[x0 + 82, y0 + 146], [x0 + 174, y0 + 54]],
        [[x0 + 128, y0 + 146], [x0 + 212, y0 + 62]],
        [[x0 + 82, y0 + 54], [x0 + 174, y0 + 146]],
        [[x0 + 128, y0 + 54], [x0 + 212, y0 + 138]],
        [[x0 + 36, y0 + 54], [x0 + 128, y0 + 146]],
      ], 0.7),
      shape(box(cx + 32, y0 + 50, 128, 102), "masonry", null, "brick"),
      shape(K.opening(cx + 58, y0 + 100, 74, 52, "vault"), "foundation", null, null),
      facet(K.opening(cx + 72, y0 + 120, 46, 32, "vault"), PAL.hearthWarm, false),
    );
  }

  // Bay R4 (y=632..792): THE YARD AND THE GATE — stone-walled Heights yard, flagged causeway,
  // iron-and-timber chained wicket gate between dressed gate-piers, and glowing kitchen window beyond!
  {
    const [y0, y1] = BAYS[3];
    const groundY = y0 + 150;
    const yardWallTop = y0 + 104;
    const gateL = cx - 44, gateR = cx + 44, gateTop = y0 + 96;
    parts.push(
      bayShell(x0, x1, y0, y1),
      // Framed exterior yard scene backdrop (open evening sky over farmhouse front)
      shape(box(x0 + 36, y0 + 48, 328, 102), "interior", null, null),
      // Distant Heights farmhouse stone facade seen across the court
      shape(box(cx - 118, y0 + 62, 236, 88), "masonry", null, "brick"),
      shape([[cx - 126, y0 + 62], [cx, y0 + 48], [cx + 126, y0 + 62]], "roof", null, null),
      // Warm firelit mullioned farmhouse window glowing beyond the yard (Ch. 32, ¶18)
      shape(box(cx - 88, y0 + 74, 58, 34), "roof", PAL.hearthWarm, null),
      pen([[cx - 69, y0 + 74], [cx - 69, y0 + 108]], 0.85, { curved: false }),
      pen([[cx - 49, y0 + 74], [cx - 49, y0 + 108]], 0.85, { curved: false }),
      pen([[cx - 88, y0 + 91], [cx - 30, y0 + 91]], 0.85, { curved: false }),
      // Carved arched front doorway across the flagged causeway
      shape(K.opening(cx + 38, y0 + 74, 34, 48, "vault"), "foundation", null, null),
      shape(box(cx + 32, y0 + 68, 46, 7), "cutaway", null, null),
      // Flagged stone causeway leading from the wicket gate straight into the court
      shape([[cx - 44, groundY], [cx - 24, y0 + 120], [cx + 24, y0 + 120], [cx + 44, groundY]], "cutaway", null, null),
      strokes([
        [[cx - 28, y0 + 128], [cx + 28, y0 + 128]],
        [[cx - 34, y0 + 137], [cx + 34, y0 + 137]],
        [[cx - 40, y0 + 145], [cx + 40, y0 + 145]],
      ], 0.65),
      // Foreground Pennine dry-stone yard walls flanking the gateway + dressed stone coping
      shape(box(x0 + 36, yardWallTop, 94, groundY - yardWallTop), "masonry", null, "brick"),
      shape(box(x1 - 130, yardWallTop, 94, groundY - yardWallTop), "masonry", null, "brick"),
      shape(box(x0 + 34, yardWallTop - 5, 98, 6), "cutaway", null, null),
      shape(box(x1 - 132, yardWallTop - 5, 98, 6), "cutaway", null, null),
      // Twin dressed-stone gate piers with bevelled capstones
      shape(box(gateL - 22, y0 + 88, 22, groundY - (y0 + 88)), "masonry", null, "brick"),
      shape(box(gateR, y0 + 88, 22, groundY - (y0 + 88)), "masonry", null, "brick"),
      shape([[gateL - 25, y0 + 88], [gateL - 18, y0 + 82], [gateL - 4, y0 + 82], [gateL + 3, y0 + 88]], "cutaway", null, null),
      shape([[gateR - 3, y0 + 88], [gateR + 4, y0 + 82], [gateR + 18, y0 + 82], [gateR + 25, y0 + 88]], "cutaway", null, null),
      // Solid connected timber-and-iron wicket gate spanning between the piers (Ch. 1, ¶8; Ch. 32, ¶17)
      shape(box(gateL, gateTop, 5, groundY - gateTop), "roof", PAL.barkDk, null),
      shape(box(gateR - 5, gateTop, 5, groundY - gateTop), "roof", PAL.barkDk, null),
      shape(box(gateL, gateTop + 4, gateR - gateL, 4.5), "roof", PAL.barkDk, null),
      shape(box(gateL, y0 + 122, gateR - gateL, 4.5), "roof", PAL.barkDk, null),
      shape(box(gateL, groundY - 8, gateR - gateL, 5), "roof", PAL.barkDk, null),
      // Vertical iron wicket pales & diagonal timber brace cleanly joined to top/bottom rails
      ...times(7, (i) => {
        const px = gateL + 11 + i * 11;
        return pen([[px, gateTop + 2], [px, groundY - 4]], 1.05, { press: [1, 1], curved: false });
      }),
      pen([[gateL + 4, groundY - 6], [gateR - 4, gateTop + 6]], 1.35, { press: [1, 1], curved: false }),
      // Hanging iron gate chain draped across the latch stile
      pen(smooth([[cx - 12, y0 + 114], [cx, y0 + 120], [cx + 12, y0 + 114]], 6), 1.3, { press: [1, 1] }),
      // Gooseberry / wallflower tufts growing along the yard wall foot
      shape(rough([[x0 + 48, groundY], [x0 + 52, groundY - 14], [x0 + 68, groundY - 17], [x0 + 82, groundY - 11], [x0 + 86, groundY]], { amp: 1.3, seed: 121, levels: 1, closed: true }), "interior", PAL.leafMd, null),
      shape(rough([[x1 - 86, groundY], [x1 - 80, groundY - 15], [x1 - 64, groundY - 16], [x1 - 50, groundY - 10], [x1 - 46, groundY]], { amp: 1.3, seed: 127, levels: 1, closed: true }), "interior", PAL.leafDk, null),
    );
  }

  return group(parts);
}

// Layer 5: Centered Archival Title Plaque beneath the Stone Window Sill (y=844..936).
function drawTitlePlaque() {
  return group(
    chamferBox(424, 844, 552, 92, { c: 8, accent: true }),
    pen([[474, 888], [926, 888]], 0.65, { press: [0.8, 0.8], curved: false }),
    facet(
      joined([[434, 854], [966, 854], [966, 926], [434, 926]].map(([px, py]) => diamond(px, py, 2.2, 2.2))),
      PAL.goldLit,
      false,
    ),
  );
}

function buildWindowScene() {
  return group(
    drawStoneWindowFrame(),
    drawGrangeLight(),
    drawOakBedCenterLight(),
    drawHeightsLight(),
    drawTitlePlaque(),
  );
}

module.exports = {
  PAL,
  LIGHTS,
  BAYS,
  MULLION_L,
  MULLION_R,
  buildWindowScene,
};
