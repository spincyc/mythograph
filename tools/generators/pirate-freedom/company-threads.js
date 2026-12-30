// Architectural Priestley x Minard 23-row berth matrix geometry, canonical ship-by-ship
// service records, high-contrast archival cohort pigments, and monochrome Ink pattern
// linework for The Ship's Company (pirate-freedom-genealogy, standard: 3).
// Every individual crew member runs along their own unmistakable horizontal row from
// printed name -> entry ship -> ships aboard / elsewhere at sea -> exact individual fate.
// Strictly reference-only: ZERO K.belongs() ownership, lean point geometry.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PAL } = require("./company-hulls");
const { group, times, dist, ribbon } = K;
const { pen, soft } = P;

// ── 1. Nine architectural column intervals across x = 236..1358 ──
const WATER = 186;
const COLUMNS = [
  { id: "new-ark", x0: 236, x1: 360, cx: 298, make: "newArk", shipX: 242, k: 0.56, titleY: 36 },
  { id: "windward", x0: 368, x1: 464, cx: 416, make: "windward", shipX: 379, k: 0.66, titleY: 62 },
  { id: "magdelena", x0: 472, x1: 596, cx: 534, make: "magdelena", shipX: 479, k: 0.58, titleY: 36 },
  { id: "rosa", x0: 604, x1: 712, cx: 658, make: "rosa", shipX: 611, k: 0.58, titleY: 56 },
  { id: "castillo-blanco", x0: 720, x1: 868, cx: 794, make: "castillo", shipX: 727, k: 0.54, titleY: 58 },
  { id: "santa-sabina", x0: 876, x1: 1036, cx: 956, make: "sabina", shipX: 892, k: 0.5, titleY: 32 },
  { id: "off-callao", x0: 1048, x1: 1152, cx: 1100, terminal: true, titleY: 68 },
  { id: "rio-hato", x0: 1160, x1: 1252, cx: 1206, terminal: true, titleY: 42 },
  { id: "veracruz", x0: 1260, x1: 1358, cx: 1309, terminal: true, titleY: 68 },
];
const COL = Object.fromEntries(COLUMNS.map((c) => [c.id, c]));
const FLEET_COLS = COLUMNS.filter((c) => !c.terminal);

// ── 2. 23 Individual Crew Rows (grouped by entry cohort, <= 8 names per 200x192 cell) ──
const COHORTS = [
  { ship: "new-ark", members: ["chris", "azuka", "mahu", "bigneed", "redjack", "ben", "lesage", "magnan"] },
  { ship: "magdelena", members: ["novia", "rombeau", "dubec", "jarden", "yancy", "melind"] },
  { ship: "rosa", members: ["antonio", "willy", "oleary", "michet"] },
  { ship: "castillo-blanco", members: ["bouton", "boucher", "pete"] },
  { ship: "santa-sabina", members: ["hoodahs"] },
  { ship: "veracruz", members: ["ignacio"] },
];

const ROW_TOP = 216;
const ROW_PITCH = 23.4;
const COHORT_GAP = 4.6;

const ROWS = [];
let cursorY = ROW_TOP;
COHORTS.forEach((cohort, ci) => {
  if (ci > 0) cursorY += COHORT_GAP;
  const bandTop = cursorY - ROW_PITCH / 2;
  cohort.members.forEach((id, mi) => {
    ROWS.push({
      id,
      index: ROWS.length,
      cohort: cohort.ship,
      cohortIndex: ci,
      inCohort: mi,
      y: K.round(cursorY),
    });
    cursorY += ROW_PITCH;
  });
  cohort.y0 = K.round(bandTop);
  cohort.y1 = K.round(cursorY - ROW_PITCH / 2);
});
const ROW = Object.fromEntries(ROWS.map((r) => [r.id, r]));

// ── 3. Canonical ship-by-ship participation & exact individual termination coordinates ──
// Every span is 100% grounded in sources/pirate-freedom/ (itineraries, events, tours).
// Modes: "chris" (thick double-railed crimson spine), "aboard" (solid cohort ribbon + ink rail),
//        "away" (cleanly dashed elsewhere-at-sea line), "turned" (Lesage's cross-ticked betrayal).
// Fates: "dead" (bold X diamond), "silent" (open circle + frayed tail), "veracruz" (arched sanctuary),
//        "wreck" (Chris continues into Veracruz church -> sloop -> Bay of Campeche wreck).
const FREED = new Set(["azuka", "mahu", "bigneed", "willy", "hoodahs"]);

const LEDGER = {
  // Cohort 1: New Ark
  chris: {
    segs: [
      { mode: "chris", x0: COL["new-ark"].x0 + 8, x1: COL.veracruz.cx - 8 },
    ],
    fate: { kind: "veracruz-sail", x: COL.veracruz.cx - 8 },
  },
  azuka: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL.magdelena.cx - 4 },
      { mode: "aboard", x0: COL.magdelena.cx - 4, x1: COL.rosa.x1 - 4 },
      { mode: "away", x0: COL.rosa.x1 - 4, x1: COL["castillo-blanco"].x1 - 4 },
      { mode: "aboard", x0: COL["castillo-blanco"].x1 - 4, x1: COL["off-callao"].cx - 8 },
    ],
    fate: { kind: "dead", x: COL["off-callao"].cx },
  },
  mahu: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL["castillo-blanco"].x0 + 6 },
      { mode: "aboard", x0: COL["castillo-blanco"].x0 + 6, x1: COL.veracruz.cx - 18 },
    ],
    fate: { kind: "veracruz", x: COL.veracruz.cx - 8 },
  },
  bigneed: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL["castillo-blanco"].x0 + 6 },
      { mode: "aboard", x0: COL["castillo-blanco"].x0 + 6, x1: COL["off-callao"].cx - 10 },
    ],
    fate: { kind: "silent", x: COL["off-callao"].cx },
  },
  redjack: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL["castillo-blanco"].x0 + 6 },
      { mode: "aboard", x0: COL["castillo-blanco"].x0 + 6, x1: COL["santa-sabina"].x1 - 30 },
    ],
    fate: { kind: "silent", x: COL["santa-sabina"].x1 - 20 },
  },
  ben: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL["castillo-blanco"].x0 + 6 },
      { mode: "aboard", x0: COL["castillo-blanco"].x0 + 6, x1: COL["castillo-blanco"].cx + 6 },
    ],
    fate: { kind: "dead", x: COL["castillo-blanco"].cx + 14 },
  },
  lesage: {
    segs: [
      { mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL.windward.x1 - 4 },
      { mode: "away", x0: COL.windward.x1 - 4, x1: COL["rio-hato"].x0 + 18 },
      { mode: "turned", x0: COL["rio-hato"].x0 + 18, x1: COL["rio-hato"].x1 - 24 },
    ],
    fate: { kind: "silent", x: COL["rio-hato"].x1 - 15, turnAt: COL["rio-hato"].x0 + 18 },
  },
  magnan: {
    segs: [{ mode: "aboard", x0: COL["new-ark"].x0 + 8, x1: COL["new-ark"].x1 - 28 }],
    fate: { kind: "silent", x: COL["new-ark"].x1 - 18 },
  },

  // Cohort 2: Magdelena
  novia: {
    segs: [
      { mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.magdelena.x1 - 4 },
      { mode: "away", x0: COL.magdelena.x1 - 4, x1: COL["castillo-blanco"].x0 + 6 },
      { mode: "aboard", x0: COL["castillo-blanco"].x0 + 6, x1: COL.veracruz.cx - 18 },
    ],
    fate: { kind: "veracruz", x: COL.veracruz.cx - 8 },
  },
  rombeau: {
    segs: [
      { mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.magdelena.x1 - 4 },
      { mode: "away", x0: COL.magdelena.x1 - 4, x1: COL["rio-hato"].cx - 10 },
    ],
    fate: { kind: "silent", x: COL["rio-hato"].cx },
  },
  dubec: {
    segs: [
      { mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.magdelena.x1 - 4 },
      { mode: "away", x0: COL.magdelena.x1 - 4, x1: COL["castillo-blanco"].cx - 18 },
    ],
    fate: { kind: "silent", x: COL["castillo-blanco"].cx - 8 },
  },
  jarden: {
    segs: [
      { mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.rosa.x1 - 4 },
      { mode: "away", x0: COL.rosa.x1 - 4, x1: COL["castillo-blanco"].x1 - 26 },
    ],
    fate: { kind: "silent", x: COL["castillo-blanco"].x1 - 16 },
  },
  yancy: {
    segs: [{ mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.magdelena.x1 - 24 }],
    fate: { kind: "dead", x: COL.magdelena.x1 - 16 },
  },
  melind: {
    segs: [{ mode: "aboard", x0: COL.magdelena.x0 + 8, x1: COL.magdelena.cx - 8 }],
    fate: { kind: "dead", x: COL.magdelena.cx },
  },

  // Cohort 3: Rosa
  antonio: {
    segs: [
      { mode: "aboard", x0: COL.rosa.x0 + 8, x1: COL.rosa.x1 - 4 },
      { mode: "away", x0: COL.rosa.x1 - 4, x1: COL["castillo-blanco"].x1 - 26 },
    ],
    fate: { kind: "silent", x: COL["castillo-blanco"].x1 - 16 },
  },
  willy: {
    segs: [
      { mode: "aboard", x0: COL.rosa.x0 + 8, x1: COL.rosa.x1 - 4 },
      { mode: "away", x0: COL.rosa.x1 - 4, x1: COL["castillo-blanco"].x1 - 4 },
      { mode: "aboard", x0: COL["castillo-blanco"].x1 - 4, x1: COL["santa-sabina"].cx - 26 },
    ],
    fate: { kind: "dead", x: COL["santa-sabina"].cx - 18 },
  },
  oleary: {
    segs: [{ mode: "aboard", x0: COL.rosa.x0 + 8, x1: COL["off-callao"].cx - 10 }],
    fate: { kind: "silent", x: COL["off-callao"].cx },
  },
  michet: {
    segs: [{ mode: "aboard", x0: COL.rosa.x0 + 8, x1: COL.rosa.x1 - 24 }],
    fate: { kind: "dead", x: COL.rosa.x1 - 16 },
  },

  // Cohort 4: Castillo Blanco
  bouton: {
    segs: [{ mode: "aboard", x0: COL["castillo-blanco"].x0 + 8, x1: COL["off-callao"].cx - 10 }],
    fate: { kind: "silent", x: COL["off-callao"].cx },
  },
  boucher: {
    segs: [{ mode: "aboard", x0: COL["castillo-blanco"].x0 + 8, x1: COL["off-callao"].cx - 10 }],
    fate: { kind: "silent", x: COL["off-callao"].cx },
  },
  pete: {
    segs: [{ mode: "aboard", x0: COL["castillo-blanco"].x0 + 8, x1: COL["castillo-blanco"].x1 - 28 }],
    fate: { kind: "dead", x: COL["castillo-blanco"].x1 - 20 },
  },

  // Cohort 5: Santa Sabina de Roma
  hoodahs: {
    segs: [{ mode: "aboard", x0: COL["santa-sabina"].x0 + 8, x1: COL["off-callao"].cx - 10 }],
    fate: { kind: "silent", x: COL["off-callao"].cx },
  },

  // Cohort 6: Veracruz
  ignacio: {
    segs: [],
    fate: { kind: "veracruz", x: COL.veracruz.cx - 8 },
  },
};

// ── 4. High-contrast archival cohort pigments (all luma >= 0.44 for Folio, Blueprint & Ink) ──
const FAMILY = {
  "new-ark": PAL.newArk,
  magdelena: PAL.magdelena,
  rosa: PAL.rosa,
  "castillo-blanco": PAL.castillo,
  "santa-sabina": PAL.sabina,
  veracruz: PAL.ignacio,
};
const HUE = Object.fromEntries(ROWS.map((r) => [r.id, r.id === "chris" ? PAL.chris : FAMILY[r.cohort]]));
const TURNED = PAL.turned;

// ── 5. Monochrome-safe & Blueprint-safe Line Primitives (NEVER rely on hue alone!) ──
const bezier = (a, b, c, d, n = 5) =>
  times(n + 1, (i) => {
    const t = i / n,
      u = 1 - t;
    return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]);
  });

// Crisp arrowhead glyph pointing along unit direction (dx, dy) in style-native ink + optional accent
function arrowhead(x, y, dx = 1, dy = 0, sz = 4.6) {
  const px = -dy,
    py = dx;
  return pen(
    [
      [x - dx * sz + px * sz * 0.72, y - dy * sz + py * sz * 0.72],
      [x, y],
      [x - dx * sz - px * sz * 0.72, y - dy * sz - py * sz * 0.72],
    ],
    1.6,
    { press: [1, 1], curved: false },
  );
}

// Solid "aboard with Chris" ribbon: vibrant pigment core + crisp style-native ink upper/lower edge
// (solid continuous bar in Ink, high-contrast framed ribbon in Blueprint & Folio!)
function drawAboard(x0, x1, y, tint) {
  return group(
    soft(ribbon([[x0, y], [x1, y]], 3.6), tint, "pen"),
    pen([[x0, y], [x1, y]], 0.9, { press: [1, 1], curved: false }),
  );
}

// Extra-bold "Chris" spine: double-railed crimson band + periodic directional arrowheads ->
function drawChrisSpine(x0, x1, y) {
  const arrows = [362, 598, 870, 1154].filter((ax) => ax > x0 + 24 && ax < x1 - 20);
  return group(
    soft(ribbon([[x0, y], [x1, y]], 5.4), PAL.chris, "pen"),
    pen([[x0, y - 2.6], [x1, y - 2.6]], 0.95, { press: [1, 1], curved: false }),
    pen([[x0, y + 2.6], [x1, y + 2.6]], 0.95, { press: [1, 1], curved: false }),
    arrows.map((ax) => arrowhead(ax, y, 1, 0, 5.0)),
  );
}

// Cleanly dashed "elsewhere at sea" line: unmistakable broken dash pattern in Ink, Blueprint & Folio!
function drawAway(x0, x1, y, tint) {
  const span = x1 - x0;
  if (span < 6) return null;
  const dash = 6.5,
    gap = 5.5,
    step = dash + gap;
  const n = Math.max(1, Math.floor((span + gap) / step));
  const segs = times(n, (i) => {
    const a = x0 + i * step;
    const b = Math.min(x1, a + dash);
    return b - a >= 2 ? [[a, y], [b, y]] : null;
  }).filter(Boolean);
  return group(
    segs.map((pts) => pen(pts, 2.2, { tint, press: [1, 1], curved: false })),
    segs.map((pts) => pen(pts, 1.0, { press: [1, 1], curved: false })),
  );
}

// "Lesage, against Chris": bold olive-gold band with repeated style-native cross-ticks + clear chevron >
function drawTurned(x0, x1, y) {
  const span = x1 - x0;
  const n = Math.max(2, Math.floor((span - 6) / 10));
  const ticks = times(n, (i) => {
    const tx = x0 + 5 + i * 10;
    return tx < x1 - 9 ? pen([[tx - 2.3, y - 3.5], [tx + 2.3, y + 3.5]], 1.25, { press: [1, 1], curved: false }) : null;
  }).filter(Boolean);
  return group(
    soft(ribbon([[x0, y], [x1, y]], 3.8), TURNED, "pen"),
    ticks,
    arrowhead(x1 - 1.5, y, 1, 0, 5.0),
  );
}

// Draw a polyline with style-native ink rails (used for Chris's Veracruz conduit & Sloop -> Wreck track)
function drawChrisTrack(pts, arrowIndices = [], { curved = true } = {}) {
  const out = [
    soft(ribbon(pts, 4.6), PAL.chris, "pen"),
    pen(pts, 1.05, { press: [1, 1], curved }),
  ];
  for (const idx of arrowIndices) {
    const a = pts[idx - 1],
      b = pts[idx];
    if (!a || !b) continue;
    const d = dist(a, b) || 1;
    out.push(arrowhead(b[0], b[1], (b[0] - a[0]) / d, (b[1] - a[1]) / d, 5.2));
  }
  return group(out);
}

module.exports = {
  WATER,
  COLUMNS,
  COL,
  FLEET_COLS,
  COHORTS,
  ROWS,
  ROW,
  ROW_TOP,
  ROW_PITCH,
  FREED,
  LEDGER,
  FAMILY,
  HUE,
  TURNED,
  bezier,
  arrowhead,
  drawAboard,
  drawChrisSpine,
  drawAway,
  drawTurned,
  drawChrisTrack,
};
