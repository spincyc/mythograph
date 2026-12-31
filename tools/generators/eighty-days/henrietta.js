// Canonical standard-3 museum-print naval architectural cutaway for eighty-days-henrietta
// ("Iron Hull, Burning Decks", Tier 2 atlas elevation).
// Renders cleanly across Mythograph's shared Folio (Parchment), Blueprint (Relief), and Ink styles:
//   - horizon: 960 (unified light-ground archival museum-print plate, never dark-ground 958)
//   - strictly reference-only base naval architecture at rest (sOf = 0, tOf = 0, zero cartoon figures,
//     zero resting story captions) contrasting the permanent riveted iron hull & machinery against
//     the removable wooden upperworks (poop, Speedy's locked cabin, bunks, spare deck, masts, spars,
//     railings, and deck planking), paired with a vertically aligned Main Deck Plan and a compact
//     North Atlantic crossing progress strip below (bow east / right, stern west / left)
//   - 4 toggleable geography.overlays[] (defaultOn: false):
//       1) Permanent iron hull & machinery
//       2) 18 Dec · Poop, cabins, bunks & spare deck
//       3) 19 Dec · Masts, rafts & spars
//       4) 20 Dec · Railings & main deck
//   - 5 unbroken solo character routes (Phileas Fogg lead + Captain Speedy, Passepartout, Aouda, Fix),
//     2 curated reading tours, and 2 character_groups, reading 100% of facts & wording from
//     sources/eighty-days/ via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { tidy, lean, faults, weigh, writeJSON: writeKitJSON } = require("../../kit/write");
const { misdrawn } = require("../../kit/sheets/cutaway");
const {
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  sheetTours,
  sheetWords,
  tagSheet,
  tellNames,
  outBase,
} = require("../../kit/source");
const { compile } = require("../../data");
const { renderThumbSVG } = require("../../build");

const { shape, line, group, box, ring, arc, smooth, times } = K;
const { pen, facet, strokes, joined, diamond } = P;

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "eighty-days";
const SHEET_ID = "eighty-days-henrietta";

// ── Restrained Archival Museum Accents (strictly on non-text structural craft details;
//    ALL text-bearing backgrounds use style-native tint: null across Folio, Blueprint & Ink!) ──
const ACC = {
  ironDk: "#465562",
  ironMd: "#6a7b88",
  ironLt: "#8f9fa9",
  timberDk: "#8f653c",
  timberMd: "#b68858",
  timberLt: "#d4ae7e",
  brass: "#c49642",
  copper: "#b86b42",
  coal: "#3e3a38",
  ballast: "#8a857a",
  canvas: "#dfd4be",
  furnace: "#b55233",
};

// ── Master Naval Architecture Geometry Constants (1400 x 960 museum grid) ──
const STERN_X = 160;
const STERN_PLAN_X = 152; // Overhanging counter stern orthographic alignment with Elevation
const BOW_X = 1234;
const WATER_Y = 446;
const KEEL_Y = 514;
const FLOOR_Y = 502;
const BH1 = 356; // Aft shaft tunnel / Engine room bulkhead
const BH2 = 548; // Engine room / Boiler room bulkhead
const BH3 = 776; // Boiler room / Coal bunker bulkhead
const BH4 = 958; // Coal bunker / Ballast hold bulkhead
const BH5 = 1150; // Ballast hold / Fore peak collision bulkhead
const PLAN_CY = 656;
const TRACK_Y = 848;

// Gentle authentic 1870s iron screw trader sheer curve (bow east rises 18u, stern west rises 10u)
function sheerY(x) {
  const t = (x - 680) / 560;
  return 388 - (t < 0 ? 10 * t * t : 18 * t * t);
}

// Symmetrical top-down hull half-beam at coordinate x for the aligned Main Deck Plan:
// Rounded elliptical Victorian counter stern (aligned orthographically under Elevation overhang at x=152)
// fairing smoothly into parallel midbody (52u) and fine clipper bow entrance at BOW_X (1234).
function halfBeamAt(x) {
  if (x <= STERN_PLAN_X || x >= BOW_X) return 0;
  if (x < 320) {
    const s = (x - STERN_PLAN_X) / (320 - STERN_PLAN_X);
    return 52 * Math.sqrt(1 - Math.pow(1 - s, 2.6));
  }
  if (x <= 930) return 52;
  const s = (BOW_X - x) / (BOW_X - 930);
  return 52 * Math.pow(Math.sin(s * Math.PI * 0.5), 0.85);
}

// Non-uniform x sampling along the deck plan with high density around the rounded counter stern & fine bow
function planXs(x0 = STERN_PLAN_X, x1 = BOW_X) {
  const raw = [
    152, 153, 155, 158, 162, 168, 176, 186, 198, 214, 234, 260, 290, 320,
    360, 420, 480, 548, 620, 700, 776, 860, 930,
    965, 1005, 1045, 1085, 1120, 1155, 1185, 1208, 1224, 1234,
  ];
  const out = [x0];
  for (const x of raw) if (x > x0 + 0.5 && x < x1 - 0.5) out.push(x);
  out.push(x1);
  return out;
}

// ── Deterministic Text & IO Helpers ──
const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

function writeCompactJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  writeKitJSON(p, curlyTree(data));
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

// ── Engraving Helpers ──
function engravedPlaque(x, y, w, h, ruleY) {
  const c = 8, d = 4.5;
  const outer = [
    [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c],
    [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c],
  ];
  const inner = [
    [x + c + 2, y + d], [x + w - c - 2, y + d], [x + w - d, y + c + 2], [x + w - d, y + h - c - 2],
    [x + w - c - 2, y + h - d], [x + c + 2, y + h - d], [x + d, y + h - c - 2], [x + d, y + c + 2],
  ];
  const pins = [
    [x + c, y + c], [x + w - c, y + c], [x + w - c, y + h - c], [x + c, y + h - c],
  ].map(([px, py]) => diamond(px, py, 2.2, 2.2));
  return group(
    shape(outer, "cutaway", null, null),
    pen([...outer, outer[0]], 1.35, { press: [1, 1], curved: false }),
    pen([...inner, inner[0]], 0.72, { press: [1, 1], curved: false }),
    facet(joined(pins), ACC.brass, false),
    pen([[x + 34, ruleY], [x + w - 34, ruleY]], 0.75, { press: [0.85, 0.85], curved: false }),
  );
}

// Cambered 8-vertex compartment polygon (natural ship deckbeam camber; avoids boxy-slab checks)
function camberedRoom(x0, yTopL, yTopR, x1, yBot, camber = 2.5) {
  const xm = (x0 + x1) * 0.5;
  const ym = (yTopL + yTopR) * 0.5 - camber;
  const xq1 = x0 + (x1 - x0) * 0.25;
  const xq3 = x0 + (x1 - x0) * 0.75;
  const yq1 = yTopL + (yTopR - yTopL) * 0.25 - camber * 0.75;
  const yq3 = yTopL + (yTopR - yTopL) * 0.75 - camber * 0.75;
  return [
    [x0, yBot], [x0, yTopL], [xq1, yq1], [xm, ym], [xq3, yq3], [x1, yTopR], [x1, yBot], [xm, yBot],
  ];
}

// Dashed architectural leader with neat terminal ring (SVG + Canvas2D parity)
function leaderTick(x1, y1, x2, y2, w = 0.95) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 3) return null;
  const segs = [];
  const ux = dx / len, uy = dy / len;
  for (let s = 0; s < len - 1; s += 7.5) {
    const e = Math.min(len, s + 4.5);
    segs.push([[x1 + ux * s, y1 + uy * s], [x1 + ux * e, y1 + uy * e]]);
  }
  return group(
    strokes(segs, w, null),
    shape(ring(x2, y2, 2.0, 2.0, 8), "masonry", null, null),
  );
}

// Rivet row along an iron structural plate edge (adds crisp Victorian ironwork texture without micro-rects)
function rivetRow(x0, y0, x1, y1, n) {
  const pts = times(n, (i) => {
    const t = (i + 0.5) / n;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
  });
  return group(...pts.map(([rx, ry]) => shape(ring(rx, ry, 1.15, 1.15, 6), "metal", ACC.ironDk, null)));
}

// Curved hull deck-plan polygon bounded strictly inside inner gunwale from x0 to x1
function planSectionPoly(x0, x1, inset = 6.5) {
  const xs = planXs(x0, x1);
  const top = xs.map((x) => [x, PLAN_CY - Math.max(inset > 0 ? 1.5 : 0, halfBeamAt(x) - inset)]);
  const bot = xs.slice().reverse().map((x) => [x, PLAN_CY + Math.max(inset > 0 ? 1.5 : 0, halfBeamAt(x) - inset)]);
  return [...top, ...bot];
}

// ── LAYER 1: Archival Framing, Plaques, Section Dividers & Sea Waterline ──
function drawFramingAndWaterline() {
  const parts = [];

  // Symmetrical top-left Title Plaque and top-right Schematic Naval Specification Plaque
  parts.push(
    engravedPlaque(38, 32, 386, 98, 76),
    engravedPlaque(976, 32, 386, 98, 74),
  );

  // Continuous wavy winter Atlantic sea running cleanly edge-to-edge to the inner border rule (14..1386)
  // Eliminates any artificial mid-canvas upright water cut while framing the iron hull naturally!
  const seaTop = times(42, (i) => {
    const x = 14 + (i / 41) * (1386 - 14);
    const wave = Math.sin(i * 1.1) * 2.2 + Math.cos(i * 0.52) * 1.1;
    return [x, WATER_Y + wave];
  });
  const seaBot = times(22, (i) => {
    const x = 1386 - (i / 21) * (1386 - 14);
    const dip = Math.sin((i / 21) * Math.PI) * 6.5;
    return [x, 526 + dip];
  });
  parts.push(
    shape([...seaTop, ...seaBot], "water", null, "wave"),
    pen(seaTop, 1.35, { press: [1, 1] }),
    pen(seaBot.slice().reverse(), 0.72, { press: [0.6, 0.6] }),
  );

  // Subtle swell engraving lines in open sea flanks beside bow & stern
  parts.push(
    pen(smooth([[24, 466], [68, 462], [114, 467], [150, 464]], 10), 0.6, { press: [0.4, 0.4] }),
    pen(smooth([[1238, 464], [1282, 460], [1330, 466], [1374, 462]], 10), 0.6, { press: [0.4, 0.4] }),
    pen(smooth([[1228, 490], [1274, 487], [1322, 492], [1370, 488]], 10), 0.55, { press: [0.35, 0.35] }),
  );

  // Section-band double horizontal rules flush to inner museum neatline (14..1386)
  parts.push(
    line([[14, 572], [1386, 572]], 1.4, "wall"),
    pen([[14, 575.5], [1386, 575.5]], 0.55, { press: [0.7, 0.7], curved: false }),
    line([[14, 748], [1386, 748]], 1.4, "wall"),
    pen([[14, 751.5], [1386, 751.5]], 0.55, { press: [0.7, 0.7], curved: false }),

    // Left-margin architectural material key opposing Wooden upperworks vs Permanent Iron hull
    // Upper bracket (timber upperworks: y=298..376, swatch cleanly in open sky!)
    pen([[134, 298], [142, 298], [142, 376], [134, 376]], 1.05, { press: [0.95, 0.95], curved: false }),
    pen([[118, 337], [142, 337]], 0.95, { press: [0.9, 0.9], curved: false }),
    shape(box(50, 326, 62, 22), "masonry", ACC.timberLt, "diagonal"),
    pen([...box(50, 326, 62, 22), [50, 326]], 0.9, { press: [0.9, 0.9], curved: false }),

    // Lower bracket (permanent iron hull: y=384..514, swatch seated cleanly BELOW waterline wave at y=462..484!)
    pen([[134, 384], [142, 384], [142, 514], [134, 514]], 1.25, { press: [1, 1], curved: false }),
    pen([[118, 473], [142, 473]], 1.1, { press: [0.95, 0.95], curved: false }),
    shape(box(50, 462, 62, 22), "metal", ACC.ironMd, "horizontal"),
    pen([...box(50, 462, 62, 22), [50, 462]], 1.1, { press: [0.95, 0.95], curved: false }),
  );

  // Subtle vertical drafting projection guides aligning Elevation bulkheads & counter stern down to Main Deck Plan
  for (const gx of [STERN_PLAN_X, BH1, BH2, BH3, BH4, BH5, BOW_X]) {
    parts.push(line([[gx, 520], [gx, 604]], 0.8, "guide"));
  }

  // Miniature Victorian east-heading nautical scale/compass arrow in open sky right of bowsprit
  parts.push(
    pen([[1262, 250], [1344, 250]], 1.0, { press: [0.9, 0.9], curved: false }),
    shape([[1344, 250], [1334, 245.5], [1336.5, 250], [1334, 254.5]], "metal", ACC.brass, null),
    shape(ring(1262, 250, 2.8, 2.8, 8), "metal", ACC.brass, null),
  );

  return group(parts);
}

// ── LAYER 2: Permanent Riveted Iron Hull, Stern Gear, Steam Engine, Boilers, Bunkers & Hold ──
function drawIronHullAndMachinery() {
  const parts = [];

  // 1. Continuous riveted iron outer hull shell (bow east / right, stern west / left)
  const topSheer = times(28, (i) => {
    const x = STERN_X + (i / 27) * (BOW_X - STERN_X);
    return [x, sheerY(x)];
  });
  const hullOuter = [
    ...topSheer,
    [BOW_X + 4, 376],
    [BOW_X - 4, 404],
    [BOW_X - 18, 444],
    [BOW_X - 38, 482],
    [BOW_X - 66, 506],
    [BOW_X - 96, KEEL_Y],
    [224, KEEL_Y],
    [218, 506],
    [214, 456],
    [190, 456],
    [188, 514],
    [172, 514],
    [170, 466],
    [166, 430],
    [148, 402],
    [152, 384],
  ];

  // Lower iron underbody plating band below load waterline for distinct iron-plate relief
  const lowerHullBand = [
    [168, WATER_Y], [BOW_X - 18, WATER_Y], [BOW_X - 38, 482], [BOW_X - 66, 506],
    [BOW_X - 96, KEEL_Y], [224, KEEL_Y], [218, 506], [214, 456], [190, 456],
    [188, 514], [172, 514], [170, 466],
  ];

  parts.push(
    shape(hullOuter, "metal", ACC.ironLt, "horizontal"),
    shape(lowerHullBand, "metal", ACC.ironMd, "horizontal"),
    // Heavy riveted wrought-iron bar keel & double-bottom keelson flange
    shape([[172, 510], [BOW_X - 92, 510], [BOW_X - 96, 517], [172, 517]], "metal", ACC.ironDk, null),
    shape([[228, 502], [BOW_X - 88, 502], [BOW_X - 92, 510], [228, 510]], "metal", ACC.ironMd, null),
    // Riveted iron hull outer profile stroke & bold iron-to-timber main deck sheer line!
    pen([...hullOuter, hullOuter[0]], 1.75, { press: [1, 1], curved: false }),
    line(topSheer, 2.6, "deck"),
    // Authentic iron plate strake seams & rivet lines along stern counter, bow stem, and keel
    strokes([
      [[154, 404], [224, 404]],
      [[164, 424], [224, 424]],
      [[1150, 396], [1228, 396]],
      [[1150, 420], [1222, 420]],
      [[1150, 444], [1214, 444]],
      [[1150, 468], [1200, 468]],
    ], 0.72, null),
    rivetRow(232, 506, 350, 506, 7),
    rivetRow(368, 506, 540, 506, 10),
    rivetRow(560, 506, 768, 506, 12),
    rivetRow(788, 506, 950, 506, 9),
    rivetRow(970, 506, 1142, 506, 10),
    rivetRow(158, 394, 222, 394, 5),
  );

  // 2. Hinged iron rudder, arched sternpost propeller aperture & four-bladed bronze screw propeller
  const rudderBlade = [[164, 444], [186, 444], [186, 512], [166, 510], [160, 478]];
  // Authentic 8-vertex arched sternpost aperture (not a boxy water rectangle!)
  const propAperture = [
    [190, 508], [190, 464], [195, 456], [211, 456], [216, 464], [216, 504], [210, 509], [195, 509],
  ];
  parts.push(
    shape(rudderBlade, "metal", ACC.ironDk, "diagonal"),
    pen([...rudderBlade, rudderBlade[0]], 1.2, { press: [1, 1], curved: false }),
    // Rudder pintle straps & rudder stock rising cleanly to poop tiller quadrant
    strokes([[[180, 456], [188, 456]], [[180, 478], [188, 478]], [[180, 498], [188, 498]]], 1.4, null),
    pen([[184, 444], [184, 382]], 2.1, { press: [1, 1], curved: false }),
    // Arched propeller aperture revealing open sea water around the 4-bladed bronze screw!
    shape(propAperture, "cutaway", null, "wave"),
    pen([...propAperture, propAperture[0]], 1.15, { press: [1, 1], curved: false }),
    // Four-bladed bronze screw propeller centered at [203, 482]
    shape(
      [[200, 482], [197.5, 464], [203, 458], [208.5, 464], [206, 482], [208.5, 500], [203, 506], [197.5, 500]],
      "metal",
      ACC.brass,
      null,
    ),
    shape([[192, 479], [214, 479], [214, 485], [192, 485]], "metal", ACC.brass, null),
    shape(ring(203, 482, 4.4, 4.4, 10), "metal", ACC.copper, null),
  );

  // 3. SIX WATERTIGHT CUTAWAY IRON COMPARTMENTS BELOW MAIN DECK (tint: null cutaway interiors!)
  const yFloor = FLOOR_Y;
  // Compartment 1: Aft Shaft Tunnel & Stern Store (x=224..352)
  const aftRoom = [
    [224, 496], [224, 452], [228, sheerY(228) + 8], [290, sheerY(290) + 6],
    [352, sheerY(352) + 8], [352, yFloor], [286, yFloor],
  ];
  parts.push(
    shape(aftRoom, "cutaway", null, null),
    // Curved iron deck-beam knees in aft compartment
    shape([[228, 390], [240, 390], [228, 404]], "metal", ACC.ironMd, null),
    shape([[352, 392], [340, 392], [352, 406]], "metal", ACC.ironMd, null),
    // Aft tween-deck flat above shaft tunnel
    line([[226, 444], [352, 444]], 1.5, "deck"),
    // Iron shaft tunnel arch & plummer-block pillow bearings
    shape(camberedRoom(226, 464, 464, 352, yFloor, 2), "interior", null, null),
    // Continuous forged iron propeller shaft running from engine crankshaft (468) straight to screw (203)!
    shape([[208, 479], [362, 479], [362, 485], [208, 485]], "metal", ACC.ironDk, null),
    // Stern-tube stuffing gland & three flanged shaft bearings
    shape(box(218, 473, 14, 18), "metal", ACC.brass, null),
    shape(box(260, 484, 14, 18), "metal", ACC.ironMd, null),
    shape(box(263, 478, 8, 8), "metal", ACC.brass, null),
    shape(box(314, 484, 14, 18), "metal", ACC.ironMd, null),
    shape(box(317, 478, 8, 8), "metal", ACC.brass, null),
    // Aft storeroom spare hawser coils & provisions casks
    shape(ring(256, 434, 12, 6, 10), "masonry", ACC.timberMd, null),
    shape(ring(292, 434, 12, 6, 10), "masonry", ACC.timberMd, null),
    shape(box(318, 418, 22, 24), "masonry", ACC.timberLt, "horizontal"),
    strokes([[[318, 424], [340, 424]], [[318, 436], [340, 436]]], 0.8, null),
  );

  // Compartment 2: Midship Engine Room (x=362..544) — Vertical Inverted Compound Marine Steam Engine
  const engRoom = camberedRoom(362, sheerY(362) + 8, sheerY(544) + 8, 544, yFloor, 2);
  parts.push(
    shape(engRoom, "cutaway", null, null),
    // Corner iron deck-beam knees
    shape([[362, 394], [374, 394], [362, 408]], "metal", ACC.ironMd, null),
    shape([[544, 394], [532, 394], [544, 408]], "metal", ACC.ironMd, null),
    // Engine room upper iron grating walkways & safety handrail
    line([[364, 432], [414, 432]], 1.15, "deck"),
    line([[504, 432], [542, 432]], 1.15, "deck"),
    pen([[384, 421], [414, 421]], 0.8, { press: [0.85, 0.85], curved: false }),
    pen([[504, 421], [540, 421]], 0.8, { press: [0.85, 0.85], curved: false }),
    // Heavy cast-iron engine bedplate bolted to double-bottom keelson
    shape(box(396, 488, 118, 14), "metal", ACC.ironDk, null),
    // Crankshaft extension & multi-collar thrust block coupling into aft shaft
    shape(box(362, 479, 44, 6), "metal", ACC.ironDk, null),
    shape(box(376, 472, 16, 20), "metal", ACC.brass, null),
    strokes([[[380, 472], [380, 492]], [[384, 472], [384, 492]], [[388, 472], [388, 492]]], 0.8, null),
    // Spoked cast-iron flywheel centered at [408, 480]
    shape(ring(408, 480, 15, 15, 14), "metal", ACC.ironMd, null),
    shape(ring(408, 480, 9, 9, 12), "cutaway", null, null),
    strokes([
      [[399, 480], [417, 480]], [[408, 471], [408, 489]],
      [[402, 474], [414, 486]], [[414, 474], [402, 486]],
    ], 0.85, null),
    shape(ring(408, 480, 3.0, 3.0, 8), "metal", ACC.brass, null),
    // Inverted A-frame iron standards supporting twin marine steam cylinders
    shape([[422, 488], [430, 444], [442, 444], [438, 488]], "metal", ACC.ironMd, null),
    shape([[466, 488], [462, 444], [474, 444], [482, 488]], "metal", ACC.ironMd, null),
    shape([[494, 488], [492, 444], [502, 444], [508, 488]], "metal", ACC.ironMd, null),
    // High-pressure & low-pressure vertical steam cylinders with brass lagging bands & valve chest
    shape(box(426, 404, 28, 40), "metal", ACC.ironDk, "horizontal"),
    shape(box(460, 400, 36, 44), "metal", ACC.ironDk, "horizontal"),
    shape(box(425, 400, 30, 5), "metal", ACC.brass, null),
    shape(box(459, 396, 38, 5), "metal", ACC.brass, null),
    shape(box(426, 422, 28, 4), "metal", ACC.brass, null),
    shape(box(460, 420, 36, 4), "metal", ACC.brass, null),
    // Slide-valve eccentric chest between cylinders & brass throttle handwheel
    shape(box(454, 408, 6, 34), "metal", ACC.ironLt, null),
    shape(ring(518, 446, 5.5, 5.5, 10), "metal", ACC.brass, null),
    // Piston rods, crossheads, eccentric linkages & connecting rods driving crankshaft
    strokes([
      [[440, 444], [440, 466]], [[440, 466], [444, 484]],
      [[457, 442], [457, 482]],
      [[478, 444], [478, 464]], [[478, 464], [472, 484]],
    ], 1.7, null),
    shape(box(435, 462, 10, 6), "metal", ACC.brass, null),
    shape(box(473, 460, 10, 6), "metal", ACC.brass, null),
    shape(ring(444, 484, 3.4, 3.4, 8), "metal", ACC.copper, null),
    shape(ring(472, 484, 3.4, 3.4, 8), "metal", ACC.copper, null),
    // Surface condenser tank, copper exhaust pipe & feedwater pump
    shape(box(510, 456, 26, 32), "metal", ACC.ironLt, "diagonal"),
    pen(smooth([[554, 406], [526, 404], [496, 404]], 8), 2.3, { press: [1, 1] }),
    pen(smooth([[496, 434], [522, 436], [522, 456]], 8), 1.6, { press: [0.95, 0.95] }),
    // Engine-room access iron ladder to upper casing
    line([[376, 392], [376, 498]], 1.3, "shaft"),
  );

  // Compartment 3: Midship Boiler Room & Twin Scotch Marine Furnaces (x=554..772)
  const boilRoom = camberedRoom(554, sheerY(554) + 8, sheerY(772) + 8, 772, yFloor, 2);
  parts.push(
    shape(boilRoom, "cutaway", null, null),
    shape([[554, 396], [566, 396], [554, 410]], "metal", ACC.ironMd, null),
    shape([[772, 396], [760, 396], [772, 410]], "metal", ACC.ironMd, null),
    // Twin riveted cylindrical Scotch marine boilers seated on wrought-iron saddles
    ...[612, 706].map((cx) =>
      group(
        // Boiler saddle cradles
        shape([[cx - 32, 502], [cx - 28, 484], [cx + 28, 484], [cx + 32, 502]], "metal", ACC.ironDk, null),
        // Circular riveted iron boiler endplate shell
        shape(ring(cx, 454, 38, 36, 20), "metal", ACC.ironLt, null),
        pen([...ring(cx, 454, 38, 36, 20), [cx + 38, 454]], 1.35, { press: [1, 1], curved: false }),
        // Upper fire-tube nest (clean engraved tube-plate grid)
        shape(box(cx - 22, 428, 44, 18), "interior", null, "cross"),
        pen([...box(cx - 22, 428, 44, 18), [cx - 22, 428]], 0.75, { press: [0.9, 0.9], curved: false }),
        // Twin corrugated iron furnace flues with cast-iron firegrate bars & ash-pit sills
        shape(ring(cx - 14, 468, 10.5, 10.5, 12), "roof", ACC.furnace, "horizontal"),
        shape(ring(cx + 14, 468, 10.5, 10.5, 12), "roof", ACC.furnace, "horizontal"),
        strokes([
          [[cx - 23, 470], [cx - 5, 470]], [[cx + 5, 470], [cx + 23, 470]],
          [[cx - 19, 475], [cx - 9, 475]], [[cx + 9, 475], [cx + 19, 475]],
        ], 1.0, null),
        // Brass steam dome, safety valve & brass pressure gauge dial atop boiler crown
        shape(box(cx - 10, 405, 20, 14), "metal", ACC.brass, null),
        shape(ring(cx, 405, 10, 5, 10), "metal", ACC.brass, null),
        shape(ring(cx, 452, 3.6, 3.6, 8), "cutaway", null, null),
        pen([[cx, 452], [cx + 2.2, 450]], 0.7, { press: [0.8, 0.8], curved: false }),
      ),
    ),
    // Main copper steam header linking both boiler steam domes toward engine room
    pen([[554, 406], [706, 406]], 1.9, { press: [1, 1], curved: false }),
    // Riveted iron smokebox breeching duct uniting both boilers up into the iron funnel!
    shape([[606, 418], [638, 394], [680, 394], [712, 418], [692, 418], [659, 402], [626, 418]], "metal", ACC.ironDk, null),
    // Stokehold iron floor plates & sliding iron bunker stoking door
    shape(box(556, 496, 214, 6), "metal", ACC.ironMd, null),
    shape(box(764, 468, 18, 32), "cutaway", null, null),
    pen([[764, 468], [782, 468], [782, 500], [764, 500], [764, 468]], 1.0, { press: [0.9, 0.9], curved: false }),
  );

  // Compartment 4: Exhausted Coal Bunkers (x=782..954) — Mostly empty, low coal remnant at floor!
  const coalRoom = camberedRoom(782, sheerY(782) + 8, sheerY(954) + 8, 954, yFloor, 2);
  const remnantCoal = smooth(
    [[784, yFloor], [786, 488], [808, 482], [834, 490], [866, 486], [898, 494], [932, 498], [952, yFloor]],
    10,
  );
  parts.push(
    shape(coalRoom, "cutaway", null, null),
    shape([[782, 396], [794, 396], [782, 410]], "metal", ACC.ironMd, null),
    shape([[954, 392], [942, 392], [954, 406]], "metal", ACC.ironMd, null),
    // Interior riveted iron bunker stiffener ribs (highlighting cavernous depleted volume!)
    strokes([
      [[812, 396], [812, 486]], [[846, 396], [846, 488]],
      [[880, 396], [880, 492]], [[916, 394], [916, 496]],
      [[784, 442], [952, 442]],
    ], 0.72, null),
    // Overhead coaling hatch trunks
    shape(box(820, 392, 22, 10), "metal", ACC.ironMd, null),
    shape(box(892, 390, 22, 10), "metal", ACC.ironMd, null),
    // Low depleted coal remnant at bottom of bunker
    shape([...remnantCoal, [952, yFloor], [784, yFloor]], "foundation", ACC.coal, "cross"),
    pen(remnantCoal, 1.05, { press: [0.9, 0.9] }),
  );

  // Compartment 5: Forward Cargo Hold — Going in Ballast (x=964..1146)
  const holdRoom = camberedRoom(964, sheerY(964) + 8, sheerY(1146) + 8, 1146, yFloor, 2);
  const ballastBed = smooth(
    [[968, yFloor], [974, 486], [1014, 480], [1062, 482], [1108, 480], [1138, 488], [1144, yFloor]],
    10,
  );
  parts.push(
    shape(holdRoom, "cutaway", null, null),
    shape([[964, 392], [976, 392], [964, 406]], "metal", ACC.ironMd, null),
    shape([[1146, 384], [1134, 384], [1146, 398]], "metal", ACC.ironMd, null),
    // Curved riveted iron hull frames & deck-beam stanchions inside empty ballast hold
    strokes([
      [[994, 390], [994, 482]], [[1028, 388], [1028, 480]],
      [[1062, 386], [1062, 480]], [[1096, 384], [1096, 480]],
      [[1128, 382], [1128, 484]],
    ], 0.72, null),
    // Horizontal hold stringers
    strokes([[[966, 434], [1144, 434]], [[966, 464], [1144, 464]]], 0.65, null),
    // Low stone & iron ballast blocks laid evenly across the bilge ceiling
    shape([...ballastBed, [1144, yFloor], [968, yFloor]], "foundation", ACC.ballast, "brick"),
    pen(ballastBed, 1.0, { press: [0.9, 0.9] }),
    // Iron hold ladder beneath forward cargo hatch
    line([[1042, 386], [1042, 482]], 1.2, "shaft"),
  );

  // Compartment 6: Fore Peak & Chain Locker (x=1156..1218)
  const forePeak = [
    [1156, 496], [1156, sheerY(1156) + 8], [1220, sheerY(1220) + 8], [1208, 444], [1188, 484],
  ];
  parts.push(
    shape(forePeak, "interior", null, null),
    line([[1156, 436], [1210, 436]], 1.2, "deck"),
    // Anchor chain descending from windlass into chain locker
    line([[1176, 380], [1176, 480]], 1.3, "cable"),
    // Heavy iron bow anchor stowed outside hawsepipe
    pen([[1214, 384], [1214, 412]], 1.8, { press: [1, 1], curved: false }),
    pen([[1206, 390], [1222, 390]], 1.4, { press: [1, 1], curved: false }),
    pen(smooth([[1203, 405], [1214, 414], [1225, 405]], 6), 1.6, { press: [1, 1] }),
  );

  // 4. Five heavy watertight iron transverse bulkheads (riveted vertical webs!)
  for (const bx of [BH1, BH2, BH3, BH4, BH5]) {
    const top = sheerY(bx);
    parts.push(
      shape(box(bx - 3, top, 6, KEEL_Y - top), "metal", ACC.ironDk, null),
      line([[bx, top], [bx, KEEL_Y]], 1.6, "wall"),
    );
  }

  // 5. Tall Raked Riveted Iron Funnel (permanent iron machinery rising from boilers y=394 to y=148!)
  const funnelPoly = [[640, 394], [646, 148], [678, 148], [672, 394]];
  const funnelBand1 = [[645, 178], [677, 178], [677, 189], [645, 189]];
  const funnelBand2 = [[644, 212], [676, 212], [676, 220], [644, 220]];
  const funnelCrown = [[644, 148], [680, 148], [680, 156], [644, 156]];
  parts.push(
    shape(funnelPoly, "metal", ACC.ironDk, "horizontal"),
    shape(funnelBand1, "metal", ACC.brass, null),
    shape(funnelBand2, "metal", ACC.copper, null),
    shape(funnelCrown, "metal", ACC.ironLt, null),
    pen([...funnelPoly, funnelPoly[0]], 1.45, { press: [1, 1], curved: false }),
    // Vertical brass steam waste-pipe & steam whistle bolted along aft side of funnel
    pen([[638, 326], [643, 162]], 1.5, { press: [0.95, 0.95], curved: false }),
    shape(ring(643, 162, 2.2, 2.2, 8), "metal", ACC.brass, null),
    // Wire funnel guy stays anchored to deck
    line([[646, 176], [568, 324]], 0.9, "cable"),
    line([[678, 176], [748, 324]], 0.9, "cable"),
  );

  return group(parts);
}

// ── LAYER 3: Removable Wooden Upperworks (Poop, Speedy's Cabin, Bunks, Bridge, Spare Deck,
//    Forecastle, Railings, Masts, Yards, Booms & Spars — burned 18–20 December!) ──
function drawWoodenUpperworks() {
  const parts = [];

  // 1. Continuous wooden main-deck planking & timber bulwark railings / top-sides (Day 3 · 20 Dec)
  const plankTop = times(26, (i) => {
    const x = STERN_X + (i / 25) * (BOW_X - STERN_X);
    return [x, sheerY(x) - 5.5];
  });
  const plankBot = times(26, (i) => {
    const x = BOW_X - (i / 25) * (BOW_X - STERN_X);
    return [x, sheerY(x)];
  });
  const railTop = times(26, (i) => {
    const x = STERN_X + 2 + (i / 25) * (BOW_X - STERN_X - 4);
    return [x, sheerY(x) - 21];
  });
  parts.push(
    shape([...plankTop, ...plankBot], "masonry", ACC.timberMd, "diagonal"),
    // Forward well-deck & midship wooden bulwark side-rails & stanchion posts
    pen(railTop, 1.35, { press: [1, 1] }),
    strokes(
      times(28, (i) => {
        const x = 166 + i * 39;
        return [[x, sheerY(x) - 21], [x, sheerY(x) - 5.5]];
      }),
      0.85,
      null,
    ),
  );

  // 2. AFT POOP-DECK & CAPTAIN SPEEDY'S LOCKED CABIN (x=154..356, Day 1 · 18 Dec)
  const poopY = 320;
  const poopOuter = [
    [154, sheerY(154) - 5], [156, poopY], [254, poopY - 2], [356, poopY], [356, sheerY(356) - 5],
  ];
  const cabinInner = camberedRoom(176, 326, 326, 328, sheerY(252) - 5, 2);
  parts.push(
    shape(poopOuter, "masonry", ACC.timberLt, "diagonal"),
    // Poop deck cornice plank & wooden taffrail balusters
    shape([[152, poopY - 5], [360, poopY - 5], [360, poopY + 1], [152, poopY + 1]], "masonry", ACC.timberDk, null),
    pen([[154, poopY - 17], [358, poopY - 17]], 1.2, { press: [0.95, 0.95], curved: false }),
    strokes(times(11, (i) => [[158 + i * 20, poopY - 17], [158 + i * 20, poopY - 5]]), 0.78, null),
    // Wooden poop skylight & companionway hatch hood
    shape(box(212, poopY - 15, 58, 10), "glass", null, null),
    pen([...box(212, poopY - 15, 58, 10), [212, poopY - 15]], 0.9, { press: [0.9, 0.9], curved: false }),
    // Captain Speedy's Cutaway Aft Cabin (clear style-native interior!)
    shape(cabinInner, "cutaway", null, null),
    // Captain's wooden berth / bunk (left), chart table, chair & bolted timber door (right)
    shape(box(184, 360, 52, 16), "masonry", ACC.timberMd, null),
    shape(box(184, 354, 14, 6), "interior", ACC.canvas, null),
    shape(box(252, 358, 36, 6), "masonry", ACC.timberDk, null),
    strokes([[[257, 364], [257, 377]], [[283, 364], [283, 377]]], 1.0, null),
    // Heavy bolted timber cabin door + brass lock bolt at x=314..328
    shape(box(314, 336, 14, 42), "masonry", ACC.timberDk, null),
    pen([[314, 355], [328, 355]], 1.5, { press: [1, 1], curved: false }),
    shape(ring(321, 355, 2.2, 2.2, 8), "metal", ACC.brass, null),
    // Stern brass cabin portholes with rings
    shape(ring(166, 348, 4.4, 4.4, 10), "metal", ACC.brass, null),
    shape(ring(166, 348, 2.8, 2.8, 8), "glass", null, null),
    shape(ring(298, 344, 4.4, 4.4, 10), "metal", ACC.brass, null),
    shape(ring(298, 344, 2.8, 2.8, 8), "glass", null, null),
    // Companionway stair climbing from aft cabin vestibule up onto poop deck
    line([[334, 376], [354, 322]], 1.25, "stair"),
    // Architectural leader dropping cleanly from "Captain Speedy's cabin" label (above backstay!) into cabin
    leaderTick(222, 226, 222, 330),
  );

  // 3. MIDSHIP TIMBER DECKHOUSE — CABINS, BUNKS & RAISED NAVIGATION BRIDGE (x=368..596)
  const deckHouseY = 326;
  const houseOuter = [
    [368, sheerY(368) - 5], [368, deckHouseY], [482, deckHouseY - 2], [596, deckHouseY], [596, sheerY(596) - 5],
  ];
  const cabinsInner = camberedRoom(376, 332, 332, 548, sheerY(462) - 5, 2);
  parts.push(
    shape(houseOuter, "masonry", ACC.timberLt, "diagonal"),
    shape(cabinsInner, "cutaway", null, null),
    // Interior cabin wooden partitions & double-tier wooden bunks (Day 1 · 18 Dec!)
    pen([[444, 332], [444, 381]], 1.0, { press: [0.9, 0.9], curved: false }),
    pen([[494, 332], [494, 381]], 1.0, { press: [0.9, 0.9], curved: false }),
    // Left cabin two-tier bunks
    shape(box(384, 348, 48, 6), "masonry", ACC.timberMd, null),
    shape(box(384, 368, 48, 6), "masonry", ACC.timberMd, null),
    // Center saloon table & wooden benches ("interior seats, bunks, and frames")
    shape(box(456, 364, 26, 5), "masonry", ACC.timberDk, null),
    shape(box(448, 370, 8, 10), "masonry", ACC.timberMd, null),
    shape(box(482, 370, 8, 10), "masonry", ACC.timberMd, null),
    // Right cabin two-tier bunks
    shape(box(502, 348, 38, 6), "masonry", ACC.timberMd, null),
    shape(box(502, 368, 38, 6), "masonry", ACC.timberMd, null),
    // Midship wooden casing enclosing funnel trunk
    shape(box(556, 332, 34, 50), "interior", null, "diagonal"),
    // Raised Navigation Bridge Deck & Timber Wheelhouse (where Fogg takes command!)
    shape(box(436, 318, 106, 8), "masonry", ACC.timberDk, null),
    shape(box(454, 280, 68, 38), "masonry", ACC.timberLt, "diagonal"),
    shape(box(450, 275, 76, 6), "roof", ACC.timberDk, null),
    // Mullioned wheelhouse windows & brass binnacle / helm wheel
    shape(box(462, 288, 14, 15), "glass", null, null),
    shape(box(481, 288, 14, 15), "glass", null, null),
    shape(box(500, 288, 14, 15), "glass", null, null),
    shape(ring(488, 309, 5.2, 5.2, 10), "metal", ACC.brass, null),
    // Bridge wing railings & companion ladders
    pen([[436, 304], [454, 304]], 1.1, { press: [0.95, 0.95], curved: false }),
    pen([[522, 304], [542, 304]], 1.1, { press: [0.95, 0.95], curved: false }),
    line([[420, 326], [438, 318]], 1.1, "stair"),
    line([[542, 318], [560, 326]], 1.1, "stair"),
  );

  // 4. SPARE DECK, BOATS / RAFTS & TIMBER STANCHIONS (x=596..898, Day 2 · 19 Dec)
  const spareY = 322;
  parts.push(
    // Continuous timber spare deck spanning over funnel casing & coal bunkers
    shape(box(596, spareY, 302, 7), "masonry", ACC.timberMd, "diagonal"),
    // Timber support stanchions down to main deck sheer line
    strokes([
      [[610, spareY + 7], [610, sheerY(610) - 5]],
      [[698, spareY + 7], [698, sheerY(698) - 5]],
      [[760, spareY + 7], [760, sheerY(760) - 5]],
      [[826, spareY + 7], [826, sheerY(826) - 5]],
      [[888, spareY + 7], [888, sheerY(888) - 5]],
    ], 1.45, null),
    // Wooden spare-deck railings
    pen([[596, spareY - 12], [898, spareY - 12]], 1.05, { press: [0.9, 0.9], curved: false }),
    strokes(times(13, (i) => [[604 + i * 24, spareY - 12], [604 + i * 24, spareY]]), 0.72, null),
    // Riveted iron funnel casing base collar on main deck
    shape(box(624, spareY + 7, 68, sheerY(658) - spareY - 12), "metal", ACC.ironLt, "horizontal"),
    // Timber ship's boat / life-raft cradled on wooden davits atop spare deck (x=722..824)
    shape(
      [[724, spareY - 14], [738, spareY - 3], [808, spareY - 3], [822, spareY - 14], [810, spareY - 22], [736, spareY - 22]],
      "masonry",
      ACC.timberLt,
      "diagonal",
    ),
    pen(smooth([[724, spareY - 14], [738, spareY - 3], [808, spareY - 3], [822, spareY - 14]], 8), 1.15, { press: [1, 1] }),
    // Curved iron boat davits
    pen(smooth([[720, spareY], [716, spareY - 24], [728, spareY - 30]], 6), 1.25, { press: [1, 1] }),
    pen(smooth([[826, spareY], [830, spareY - 24], [818, spareY - 30]], 6), 1.25, { press: [1, 1] }),
    // Spare timber spars lashed on wooden chocks beside the boat (x=834..892)
    shape(box(836, spareY - 8, 54, 6), "masonry", ACC.timberDk, null),
    // Timber companion ladder & wooden deck fittings below spare deck
    shape(box(782, 354, 42, 28), "masonry", ACC.timberLt, "diagonal"),
    line([[860, sheerY(860) - 5], [886, spareY + 7]], 1.15, "stair"),
  );

  // 5. FORWARD CARGO HATCH COAMING & TIMBER FORECASTLE (x=960..1230)
  const fcastleY = 326;
  const fcastleOuter = [
    [1018, sheerY(1018) - 5], [1018, fcastleY], [1124, fcastleY - 3], [1228, fcastleY - 8], [1230, sheerY(1230) - 5],
  ];
  const crewRoom = camberedRoom(1028, 332, 326, 1172, sheerY(1100) - 5, 2);
  parts.push(
    // Forward timber cargo hatchway coaming & wooden hatch covers (x=960..1010)
    shape(box(960, sheerY(985) - 18, 48, 13), "masonry", ACC.timberMd, "diagonal"),
    // Forecastle wooden superstructure
    shape(fcastleOuter, "masonry", ACC.timberLt, "diagonal"),
    shape(crewRoom, "cutaway", null, null),
    // Crew two-tier wooden bunks inside forecastle
    shape(box(1038, 348, 46, 6), "masonry", ACC.timberMd, null),
    shape(box(1038, 366, 46, 6), "masonry", ACC.timberMd, null),
    shape(box(1108, 346, 48, 6), "masonry", ACC.timberMd, null),
    shape(box(1108, 364, 48, 6), "masonry", ACC.timberMd, null),
    // Forecastle deck railings & bow windlass/capstan
    pen([[1018, fcastleY - 13], [1228, fcastleY - 20]], 1.1, { press: [0.95, 0.95], curved: false }),
    strokes(times(9, (i) => {
      const x = 1024 + i * 24;
      const t = (x - 1018) / 210;
      const y = fcastleY - t * 8;
      return [[x, y - 13], [x, y]];
    }), 0.72, null),
    // Wooden & iron anchor windlass barrel on forecastle deck
    shape(box(1162, 306, 26, 14), "metal", ACC.ironDk, null),
    shape(ring(1175, 313, 6, 6, 10), "metal", ACC.brass, null),
    // Crisp leader dropping from Forecastle label (cleanly in open sky above ALL stays!) to forecastle deck
    leaderTick(1162, 206, 1138, 318),
  );

  // 6. TWO-MASTED AUXILIARY SCREW-STEAMER RIG: FORE MAST, MAIN MAST, YARDS, GAFF, BOWSPRIT & RIGGING
  const mainMast = [[400, 384], [408, 384], [398, 148], [393, 148]];
  const foreMast = [[920, 382], [928, 382], [918, 142], [913, 142]];
  const bowsprit = [[1208, 358], [1336, 314], [1335, 310], [1206, 349]];

  parts.push(
    // Main mast, crosstrees, boom with gooseneck collar & topping lift, gaff spar + furled spanker
    shape(mainMast, "masonry", ACC.timberDk, null),
    shape(box(384, 224, 28, 5), "masonry", ACC.timberDk, null),
    shape(box(398, 290, 9, 8), "metal", ACC.ironDk, null), // Boom gooseneck iron collar
    pen([[401, 294], [312, 294]], 2.1, { press: [1, 0.85], curved: false }), // Main spanker boom
    line([[314, 294], [396, 224]], 0.75, "cable"), // Boom topping lift
    pen([[398, 232], [328, 206]], 1.8, { press: [1, 0.8], curved: false }),  // Main gaff spar
    // Neatly furled spanker canvas lashed along gaff (Verne Ch. XXXIII: sails furled against headwinds)
    shape(
      smooth([[396, 235], [372, 228], [344, 218], [330, 209], [348, 210], [378, 220], [398, 228]], 8),
      "interior",
      ACC.canvas,
      null,
    ),
    // Fore mast, crosstrees & twin square-rigged wooden yards with furled sails
    shape(foreMast, "masonry", ACC.timberDk, null),
    shape(box(904, 218, 28, 5), "masonry", ACC.timberDk, null),
    pen([[856, 266], [982, 266]], 2.2, { press: [0.85, 0.85], curved: false }),
    shape(
      smooth([[864, 268], [892, 275], [922, 276], [952, 275], [974, 268], [950, 265], [892, 265]], 8),
      "interior",
      ACC.canvas,
      null,
    ),
    pen([[868, 212], [968, 212]], 1.85, { press: [0.85, 0.85], curved: false }),
    shape(
      smooth([[876, 214], [900, 219], [938, 219], [960, 214], [938, 211], [900, 211]], 8),
      "interior",
      ACC.canvas,
      null,
    ),
    pen([[884, 170], [948, 170]], 1.4, { press: [0.85, 0.85], curved: false }),
    // Bowsprit & dolphin striker
    shape(bowsprit, "masonry", ACC.timberDk, null),
    pen([[1262, 338], [1258, 366]], 1.35, { press: [1, 0.85], curved: false }),
    // Crisp engraved standing rigging: forestays, jib stays, spring stay, backstays & shrouds
    line([[1332, 313], [916, 146]], 1.0, "cable"),
    line([[1284, 329], [918, 198]], 1.0, "cable"),
    line([[1224, 350], [920, 246]], 1.0, "cable"),
    line([[1332, 314], [1258, 366], [1222, 404]], 0.9, "cable"),
    line([[916, 146], [396, 152]], 1.0, "cable"),
    line([[918, 218], [400, 224]], 0.9, "cable"),
    line([[396, 152], [164, 318]], 1.0, "cable"),
    // Shroud fans on both masts
    line([[918, 222], [892, 322]], 0.95, "cable"),
    line([[918, 222], [906, 322]], 0.95, "cable"),
    line([[918, 222], [944, 380]], 0.95, "cable"),
    line([[398, 228], [374, 326]], 0.95, "cable"),
    line([[398, 228], [386, 326]], 0.95, "cable"),
    line([[398, 228], [422, 326]], 0.95, "cable"),
    // Red burgee / house pennant at main truck streaming east
    shape([[395, 148], [422, 153], [395, 158]], "roof", ACC.copper, null),
  );

  // Clean vertical index ticks below keel pointing from lower-hull labels up to each compartment
  parts.push(
    leaderTick(254, 536, 254, 514),
    leaderTick(452, 536, 452, 516),
    leaderTick(662, 536, 662, 516),
    leaderTick(868, 536, 868, 516),
    leaderTick(1062, 536, 1062, 516),
    leaderTick(598, 178, 646, 178),
  );

  return group(parts);
}

// ── LAYER 4: Aligned Main Deck Plan (Band 2: y = 588..732, vertically aligned with Elevation!) ──
function drawMainDeckPlan() {
  const parts = [];
  const cy = PLAN_CY;

  // Build symmetrical top-down hull gunwale polygon with rounded elliptical counter stern & fine clipper bow
  const xs = planXs(STERN_PLAN_X, BOW_X);
  const portEdge = xs.map((x) => [x, cy - halfBeamAt(x)]);
  const stbdEdge = xs.slice(1, -1).reverse().map((x) => [x, cy + halfBeamAt(x)]);
  const outerHullPlan = [...portEdge, ...stbdEdge];

  // Inner wooden bulwark / timber main-deck planking contour (inset 5.5u inside iron sheer plate)
  const innerXs = planXs(STERN_PLAN_X + 5.5, BOW_X - 9);
  const innerPort = innerXs.map((x) => [x, cy - Math.max(1.5, halfBeamAt(x) - 5.5)]);
  const innerStbd = innerXs.slice(1, -1).reverse().map((x) => [x, cy + Math.max(1.5, halfBeamAt(x) - 5.5)]);
  const deckPlanks = [...innerPort, ...innerStbd];

  parts.push(
    // Heavy outer riveted iron gunwale shell
    shape(outerHullPlan, "metal", ACC.ironMd, null),
    // Timber main-deck planking fill inside bulwarks
    shape(deckPlanks, "cutaway", null, null),
    pen([...outerHullPlan, outerHullPlan[0]], 1.65, { press: [1, 1], curved: false }),
    pen([...deckPlanks, deckPlanks[0]], 0.9, { press: [0.9, 0.9], curved: false }),
  );

  // Longitudinal timber deck planking seams along the open main deck
  const plankLines = [];
  for (const dy of [-34, -22, -10, 10, 22, 34]) {
    const seg = [];
    for (const x of xs) {
      if (halfBeamAt(x) - 8 > Math.abs(dy)) seg.push([x, cy + dy]);
    }
    if (seg.length >= 2) plankLines.push([seg[0], seg[seg.length - 1]]);
  }
  parts.push(strokes(plankLines, 0.45, null));

  // Transverse bulkhead alignments dashed softly across deck plan
  for (const bx of [BH1, BH2, BH3, BH4, BH5]) {
    const hb = halfBeamAt(bx) - 5;
    parts.push(line([[bx, cy - hb], [bx, cy + hb]], 0.85, "guide"));
  }

  // 1. Aft Poop-Deck & Captain Speedy's Cabin footprint — curved STRICTLY inside the rounded counter stern!
  const poopPlanPoly = planSectionPoly(158, 356, 6.5);
  parts.push(
    shape(poopPlanPoly, "masonry", ACC.timberLt, "diagonal"),
    pen([...poopPlanPoly, poopPlanPoly[0]], 0.95, { press: [0.9, 0.9], curved: false }),
    // Stern tiller capstan, poop skylight & companionway hatch
    shape(box(212, cy - 15, 56, 30), "glass", null, null),
    pen([...box(212, cy - 15, 56, 30), [212, cy - 15]], 0.85, { press: [0.9, 0.9], curved: false }),
    shape(box(296, cy - 26, 48, 52), "cutaway", null, null),
    pen([[324, cy - 26], [324, cy + 26]], 0.8, { press: [0.85, 0.85], curved: false }),
    shape(ring(184, cy, 6.5, 6.5, 10), "metal", ACC.brass, null),
  );

  // 2. Midship Cabins, Main Mast Ring & Bridge Wings nested cleanly inside the iron gunwales!
  parts.push(
    shape(box(374, cy - 34, 174, 68), "masonry", ACC.timberLt, "diagonal"),
    shape(box(382, cy - 26, 158, 52), "cutaway", null, null),
    strokes([
      [[382, cy - 7], [540, cy - 7]], [[382, cy + 7], [540, cy + 7]],
      [[434, cy - 26], [434, cy - 7]], [[488, cy - 26], [488, cy - 7]],
      [[434, cy + 7], [434, cy + 26]], [[488, cy + 7], [488, cy + 26]],
    ], 0.72, null),
    // Raised navigation bridge spanning neatly inside the inner bulwark rails (cy-45..cy+45)
    shape(box(456, cy - 45, 62, 90), "masonry", ACC.timberMd, "diagonal"),
    shape(box(466, cy - 20, 42, 40), "cutaway", null, null),
    shape(ring(487, cy, 5.5, 5.5, 10), "metal", ACC.brass, null),
    // Main mast partner ring (x=404)
    shape(ring(404, cy, 6.5, 6.5, 12), "masonry", ACC.timberDk, null),
  );

  // 3. Boiler Casing, Iron Funnel Ring, Ship's Boats / Rafts & Coal Scuttles (x=596..954)
  parts.push(
    shape(box(596, cy - 24, 140, 48), "metal", ACC.ironLt, "horizontal"),
    shape(ring(658, cy, 17, 17, 16), "metal", ACC.ironDk, null),
    shape(ring(658, cy, 11.5, 11.5, 14), "cutaway", null, null),
    // Port & Starboard wooden ship's boats / life-rafts slung along spare deck rails
    ...[cy - 36, cy + 36].map((by) =>
      group(
        shape(
          smooth([[724, by], [744, by - 8.5], [802, by - 8.5], [822, by], [802, by + 8.5], [744, by + 8.5]], 8, true),
          "masonry",
          ACC.timberLt,
          "diagonal",
        ),
        strokes([[[752, by - 6.5], [752, by + 6.5]], [[773, by - 7.5], [773, by + 7.5]], [[794, by - 6.5], [794, by + 6.5]]], 0.72, null),
      ),
    ),
    // Coal bunker deck coaling scuttles (4 circular iron grates)
    ...[822, 896].flatMap((cx) => [
      shape(ring(cx, cy - 16, 6, 6, 10), "metal", ACC.ironDk, null),
      shape(ring(cx, cy + 16, 6, 6, 10), "metal", ACC.ironDk, null),
    ]),
    // Fore mast partner ring (x=924)
    shape(ring(924, cy, 7, 7, 12), "masonry", ACC.timberDk, null),
  );

  // 4. Forward Cargo Hatch, Curved Timber Forecastle, Windlass & Bowsprit Plan (x=960..1336)
  const fcastlePlanPoly = planSectionPoly(1024, 1222, 6.5);
  parts.push(
    shape(box(964, cy - 22, 46, 44), "masonry", ACC.timberMd, "diagonal"),
    pen([[987, cy - 22], [987, cy + 22]], 0.8, { press: [0.85, 0.85], curved: false }),
    shape(fcastlePlanPoly, "masonry", ACC.timberLt, "diagonal"),
    pen([...fcastlePlanPoly, fcastlePlanPoly[0]], 0.9, { press: [0.88, 0.88], curved: false }),
    shape(box(1162, cy - 13, 18, 26), "metal", ACC.ironDk, null),
    shape([[1208, cy - 3.2], [1334, cy - 1.4], [1334, cy + 1.4], [1208, cy + 3.2]], "masonry", ACC.timberDk, null),
    // Crisp index ticks below deck plan pointing up to Poop-deck, Cabins & bunks, Bulwark railings
    leaderTick(264, 718, 264, 700),
    leaderTick(462, 718, 462, 704),
    leaderTick(1122, 718, 1122, 694),
  );

  return group(parts);
}

// ── LAYER 5: Compact North Atlantic Progress Strip (Band 3: y = 748..934) ──
function drawNorthAtlanticProgressStrip() {
  const parts = [];
  const yMid = TRACK_Y;

  // Continuous engraved wavy North Atlantic ocean corridor flush to inner museum neatline (14..1386)
  const stripTop = times(38, (i) => {
    const x = 14 + (i / 37) * (1386 - 14);
    return [x, yMid - 18 + Math.sin(i * 1.35) * 1.8];
  });
  const stripBot = times(22, (i) => {
    const x = 1386 - (i / 21) * (1386 - 14);
    return [x, yMid + 18 + Math.sin((i / 21) * Math.PI) * 3.5];
  });
  parts.push(
    shape([...stripTop, ...stripBot], "water", null, "wave"),
    pen(stripTop, 1.15, { press: [0.95, 0.95] }),
    pen(stripBot.slice().reverse(), 0.95, { press: [0.85, 0.85] }),
  );

  // Subtle dashed rhumb-line sea track across the winter Atlantic (Sandy Hook -> Queenstown)
  parts.push(line([[112, yMid], [1296, yMid]], 1.25, "guide"));

  // Western terminus: Sandy Hook point, Hudson lighthouse & Long Island / Fire Island barrier spits
  const nyShoreTop = smooth([[14, yMid - 20], [52, yMid - 28], [86, yMid - 24], [106, yMid - 14], [102, yMid - 4]], 8);
  const nyShore = [...nyShoreTop, [14, yMid - 4]];
  const liSpit = smooth([[196, yMid - 12], [238, yMid - 20], [282, yMid - 14], [254, yMid - 8], [202, yMid - 8]], 8);
  const fiSpit = smooth([[342, yMid - 12], [374, yMid - 18], [404, yMid - 12], [374, yMid - 8]], 8);
  parts.push(
    shape(nyShore, "masonry", null, "diagonal"),
    pen(nyShore, 1.0, { press: [0.95, 0.95], curved: false }),
    shape(box(90, yMid - 38, 6, 16), "masonry", null, null),
    shape(diamond(93, yMid - 41, 3.2, 3.2), "metal", ACC.brass, null),
    shape(liSpit, "masonry", null, "horizontal"),
    shape(fiSpit, "masonry", null, "horizontal"),
  );

  // Banks of Newfoundland organic multi-lobe bathymetric shoal contour (x=514..620)
  const banksOuter = smooth(
    [
      [514, yMid + 3], [534, yMid - 8], [564, yMid - 12], [596, yMid - 9],
      [620, yMid + 1], [602, yMid + 12], [568, yMid + 14], [532, yMid + 11],
    ],
    8,
    true,
  );
  const banksInner = smooth(
    [[536, yMid + 2], [558, yMid - 5], [588, yMid - 4], [600, yMid + 3], [580, yMid + 8], [550, yMid + 7]],
    6,
    true,
  );
  parts.push(
    shape(banksOuter, "cutaway", null, "horizontal"),
    pen([...banksOuter, banksOuter[0]], 0.78, { press: [0.7, 0.7], curved: false }),
    pen([...banksInner, banksInner[0]], 0.55, { press: [0.55, 0.55], curved: false }),
  );

  // Eastern terminus: Fastnet Rock Lighthouse, rugged Irish coast headland flush to frame (1386) & Queenstown piers
  const fastnetRock = [[992, yMid - 8], [1004, yMid - 20], [1016, yMid - 8]];
  const irishTop = smooth(
    [
      [1114, yMid - 12], [1148, yMid - 26], [1192, yMid - 28], [1238, yMid - 22],
      [1284, yMid - 24], [1334, yMid - 26], [1386, yMid - 20],
    ],
    10,
  );
  const irishHead = [...irishTop, [1386, yMid - 6], [1120, yMid - 6]];
  parts.push(
    shape(fastnetRock, "foundation", null, "diagonal"),
    shape(box(1001, yMid - 38, 6, 19), "masonry", null, null),
    shape(diamond(1004, yMid - 41, 3.6, 3.6), "metal", ACC.brass, null),
    shape(irishHead, "masonry", null, "diagonal"),
    pen(irishHead, 1.05, { press: [0.95, 0.95], curved: false }),
    // Queenstown Harbour protective granite moles framing the harbour dot at x=1296
    shape(box(1278, yMid - 10, 7, 13), "masonry", null, null),
    shape(box(1307, yMid - 10, 7, 13), "masonry", null, null),
  );

  // Crisp alternating station index ticks & nautical markers along the 8 Atlantic stations
  const stations = [
    [112, "up"],
    [236, "down"],
    [372, "up"],
    [566, "down"],
    [788, "up"],
    [1004, "down"],
    [1150, "up"],
    [1296, "down"],
  ];
  for (const [sx, dir] of stations) {
    parts.push(
      shape(ring(sx, yMid, 3.6, 3.6, 10), "metal", ACC.brass, null),
      dir === "up"
        ? pen([[sx, yMid - 5], [sx, yMid - 34]], 0.85, { press: [0.85, 0.85], curved: false })
        : pen([[sx, yMid + 5], [sx, yMid + 42]], 0.85, { press: [0.85, 0.85], curved: false }),
    );
  }

  return group(parts);
}

function buildHenriettaScene() {
  return group(
    drawFramingAndWaterline(),
    drawIronHullAndMachinery(),
    drawWoodenUpperworks(),
    drawMainDeckPlan(),
    drawNorthAtlanticProgressStrip(),
  );
}

// ── Scoped Place Coordinates & Resting Titles (ALL >= 16.2u raw -> >= 14.58u in Blueprint!) ──
const PLACE_SPEC = {
  henrietta: {
    at: [488, 304],
    titleAt: [698, 96],
    size: 21.8,
    kind: "tier",
  },
  "captain-speedys-cabin": {
    at: [252, 356],
    titleAt: [222, 198],
    size: 16.6,
    wrap: 14,
  },
  "sandy-hook": {
    at: [112, TRACK_Y],
    titleAt: [112, 800],
    size: 16.4,
  },
  "long-island": {
    at: [236, TRACK_Y],
    titleAt: [236, 908],
    size: 16.4,
  },
  "fire-island": {
    at: [372, TRACK_Y],
    titleAt: [372, 800],
    size: 16.4,
  },
  "banks-of-newfoundland": {
    at: [566, TRACK_Y],
    titleAt: [566, 908],
    size: 16.4,
  },
  atlantic: {
    at: [788, TRACK_Y],
    titleAt: [788, 800],
    size: 17.2,
    kind: "sea",
  },
  "fastnet-light": {
    at: [1004, TRACK_Y],
    titleAt: [1004, 908],
    size: 16.4,
  },
  "irish-coast": {
    at: [1150, TRACK_Y],
    titleAt: [1150, 800],
    size: 16.4,
  },
  "queenstown-harbour": {
    at: [1296, TRACK_Y],
    titleAt: [1248, 908],
    size: 16.4,
  },
};

// ── Solo Route Specifications (all text sourced from wording.captions & itineraries!) ──
const SOLO_SPECS = [
  {
    itinerary_id: "around-the-world-in-eighty-days/phileas-fogg",
    major: true,
    tint: "#9c2f24",
    stops: [
      { pid: "henrietta", lbl: "v-fogg-1-lbl", noteKey: "v-fogg-1-note", loc: "CHAPTER XXXII.", refs: ["awed-u0032"] },
      { pid: "sandy-hook", lbl: "v-fogg-2-lbl", noteKey: "v-fogg-2-note", loc: "CHAPTER XXXII.; CHAPTER XXXIII.", refs: ["awed-u0032", "awed-u0033"] },
      { pid: "long-island", lbl: "v-fogg-3-lbl", noteKey: "v-fogg-3-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "fire-island", lbl: "v-fogg-4-lbl", noteKey: "v-fogg-4-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "banks-of-newfoundland", lbl: "v-fogg-5-lbl", noteKey: "v-fogg-5-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "atlantic", lbl: "v-fogg-6-lbl", noteKey: "v-fogg-6-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "fastnet-light", lbl: "v-fogg-7-lbl", noteKey: "v-fogg-7-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "irish-coast", lbl: "v-fogg-8-lbl", noteKey: "v-fogg-8-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "queenstown-harbour", lbl: "v-fogg-9-lbl", noteKey: "v-fogg-9-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
    ],
  },
  {
    itinerary_id: "around-the-world-in-eighty-days/captain-speedy",
    major: true,
    tint: "#1f5c6e",
    stops: [
      { pid: "henrietta", lbl: "v-speedy-1-lbl", noteKey: "v-speedy-1-note", loc: "CHAPTER XXXII.", refs: ["awed-u0032"] },
      { pid: "captain-speedys-cabin", lbl: "v-speedy-2-lbl", noteKey: "v-speedy-2-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "atlantic", lbl: "v-speedy-3-lbl", noteKey: "v-speedy-3-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "queenstown-harbour", lbl: "v-speedy-4-lbl", noteKey: "v-speedy-4-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
    ],
  },
  {
    itinerary_id: "around-the-world-in-eighty-days/passepartout",
    major: false,
    tint: "#2b6e44",
    noteKey: "rt-passepartout",
    stops: [
      { pid: "henrietta", lbl: "v-pass-1-lbl", noteKey: "v-pass-1-note", loc: "CHAPTER XXXII.", refs: ["awed-u0032"] },
      { pid: "captain-speedys-cabin", lbl: "v-pass-2-lbl", noteKey: "v-pass-2-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "banks-of-newfoundland", lbl: "v-pass-3-lbl", noteKey: "v-pass-3-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "atlantic", lbl: "v-pass-4-lbl", noteKey: "v-pass-4-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "queenstown-harbour", lbl: "v-pass-5-lbl", noteKey: "v-pass-5-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
    ],
  },
  {
    itinerary_id: "around-the-world-in-eighty-days/aouda",
    major: false,
    tint: "#7a3b74",
    noteKey: "rt-aouda",
    stops: [
      { pid: "henrietta", lbl: "v-aouda-1-lbl", noteKey: "v-aouda-1-note", loc: "CHAPTER XXXII.", refs: ["awed-u0032"] },
      { pid: "fire-island", lbl: "v-aouda-2-lbl", noteKey: "v-aouda-2-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "fastnet-light", lbl: "v-aouda-3-lbl", noteKey: "v-aouda-3-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "queenstown-harbour", lbl: "v-aouda-4-lbl", noteKey: "v-aouda-4-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
    ],
  },
  {
    itinerary_id: "around-the-world-in-eighty-days/fix",
    major: false,
    tint: "#8f561a",
    noteKey: "rt-fix",
    stops: [
      { pid: "henrietta", lbl: "v-fix-1-lbl", noteKey: "v-fix-1-note", loc: "CHAPTER XXXII.", refs: ["awed-u0032"] },
      { pid: "fire-island", lbl: "v-fix-2-lbl", noteKey: "v-fix-2-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "banks-of-newfoundland", lbl: "v-fix-3-lbl", noteKey: "v-fix-3-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "atlantic", lbl: "v-fix-4-lbl", noteKey: "v-fix-4-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "irish-coast", lbl: "v-fix-5-lbl", noteKey: "v-fix-5-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
      { pid: "queenstown-harbour", lbl: "v-fix-6-lbl", noteKey: "v-fix-6-note", loc: "CHAPTER XXXIII.", refs: ["awed-u0033"] },
    ],
  },
];

const TOUR_STOP_SPEC = {
  "hen-three-days/charter": { pid: "henrietta", lbl: "t-three-1" },
  "hen-three-days/boarding": { pid: "sandy-hook", lbl: "t-three-2" },
  "hen-three-days/command": { pid: "fire-island", lbl: "t-three-3" },
  "hen-three-days/coal-crisis": { pid: "banks-of-newfoundland", lbl: "t-three-4" },
  "hen-three-days/sale": { pid: "atlantic", lbl: "t-three-5" },
  "hen-three-days/demolition": { pid: "queenstown-harbour", lbl: "t-three-6" },
  "hen-speedy/locked-cabin": { pid: "captain-speedys-cabin", lbl: "t-speedy-1" },
  "hen-speedy/wood-purchase": { pid: "henrietta", lbl: "t-speedy-2" },
  "hen-speedy/iron-hulk": { pid: "queenstown-harbour", lbl: "t-speedy-3" },
};

const TOUR_TINT = {
  "hen-three-days": "#b53c1e",
  "hen-speedy": "#3a5c84",
};

const GROUP_TINT = {
  "hen-passengers": "#6e387a",
  "hen-command": "#2c5f72",
};

// ── Toggleable Engineering & Three-Day Burn Overlays (all defaultOn: false) ──
function buildOverlays(say) {
  const cy = PLAN_CY;
  const topSheer = times(20, (i) => {
    const x = STERN_X + (i / 19) * (BOW_X - STERN_X);
    return [x, sheerY(x)];
  });
  const ironHullPoly = [
    ...topSheer,
    [BOW_X - 4, 404], [BOW_X - 24, 456], [BOW_X - 66, 506], [BOW_X - 96, KEEL_Y],
    [172, KEEL_Y], [166, 434], [150, 396],
  ];
  const fullHullPlanPoly = planSectionPoly(STERN_PLAN_X, BOW_X, 0);
  const poopPlanPoly = planSectionPoly(158, 356, 6.5);
  const fcastlePlanPoly = planSectionPoly(1024, 1222, 6.5);

  return [
    {
      id: "ov-iron-hull",
      label: curly(say("ov-iron-hull-label")),
      note: curly(say("ov-iron-hull-note")),
      defaultOn: false,
      kind: "zone",
      color: "#245c7a",
      polygons: [
        { points: ironHullPoly, opacity: 0.16, hatch: "horiz" },
        { points: [[639, 394], [645, 148], [679, 148], [673, 394]], opacity: 0.2, hatch: "horiz" },
        { points: fullHullPlanPoly, opacity: 0.1, hatch: "horiz" },
      ],
      lines: [
        { points: topSheer, width: 2.6 },
        { points: [[660, 454], [468, 454], [468, 482], [203, 482]], width: 2.4 },
      ],
      markers: [
        { at: [203, 482], r: 5.0, kind: "ring" },
        { at: [460, 454], r: 4.8, kind: "square" },
        { at: [658, 454], r: 4.8, kind: "square" },
        { at: [1296, TRACK_Y], r: 5.2, kind: "ring" },
      ],
    },
    {
      // Ch. XXXIII ¶52: 18 December — "the poop, cabins, bunks, and the spare deck were sacrificed"
      // Spare deck polygons split cleanly around the permanent iron funnel (x=639..679) so iron stays unshaded!
      id: "ov-day1",
      label: curly(say("ov-day1-label")),
      note: curly(say("ov-day1-note")),
      defaultOn: false,
      kind: "front",
      color: "#b8521a",
      polygons: [
        // Aft poop-deck & Captain Speedy's cabin (Elevation)
        { points: [[152, 314], [358, 314], [358, 382], [152, 382]], opacity: 0.22, hatch: "diag" },
        // Midship cabins & bunks deckhouse (Elevation)
        { points: [[368, 322], [556, 322], [556, 384], [368, 384]], opacity: 0.22, hatch: "diag" },
        // Wooden spare deck split cleanly AFT and FORE of permanent iron funnel (x=640..678 stays 100% clear!)
        { points: [[595, 319], [637, 319], [637, 331], [595, 331]], opacity: 0.24, hatch: "diag" },
        { points: [[681, 319], [900, 319], [900, 331], [681, 331]], opacity: 0.24, hatch: "diag" },
        // Matching rounded poop-deck & midship cabins on Main Deck Plan (iron funnel casing stays 100% clear!)
        { points: poopPlanPoly, opacity: 0.2, hatch: "diag" },
        { points: [[374, cy - 34], [548, cy - 34], [548, cy + 34], [374, cy + 34]], opacity: 0.18, hatch: "diag" },
        // Port & starboard wooden spare-deck gangways flanking iron boiler casing (x=596..720)
        { points: [[596, cy - 45], [718, cy - 45], [718, cy - 27], [596, cy - 27]], opacity: 0.18, hatch: "diag" },
        { points: [[596, cy + 27], [718, cy + 27], [718, cy + 45], [596, cy + 45]], opacity: 0.18, hatch: "diag" },
      ],
      lines: [
        { points: [[260, 356], [456, 356], [588, 386], [658, 464]], width: 2.3, dash: [6, 3], smooth: true },
        { points: [[788, TRACK_Y - 12], [860, TRACK_Y - 12]], width: 2.6 },
      ],
      markers: [
        { at: [252, 356], r: 5.0, kind: "diamond" },
        { at: [462, 356], r: 4.8, kind: "diamond" },
        { at: [774, 325], r: 4.4, kind: "diamond" },
        { at: [788, TRACK_Y], r: 5.2, kind: "diamond" },
      ],
    },
    {
      // Ch. XXXIII ¶52: 19 December — "the masts, rafts, and spars were burned"
      // Tightly fitted silhouettes hugging ONLY timber masts, yards, gaff, boom, bowsprit & ship's rafts!
      id: "ov-day2",
      label: curly(say("ov-day2-label")),
      note: curly(say("ov-day2-note")),
      defaultOn: false,
      kind: "front",
      color: "#a82e24",
      polygons: [
        // Main mast tight sleeve + gaff/spanker spar + main boom
        { points: [[389, 146], [402, 146], [412, 383], [396, 383]], opacity: 0.24, hatch: "cross" },
        { points: [[325, 203], [401, 224], [398, 238], [322, 214]], opacity: 0.22, hatch: "diag" },
        { points: [[310, 289], [405, 289], [405, 299], [310, 299]], opacity: 0.22, hatch: "diag" },
        // Fore mast tight sleeve + three square-rigged wooden yards
        { points: [[909, 140], [922, 140], [932, 381], [916, 381]], opacity: 0.24, hatch: "cross" },
        { points: [[882, 165], [950, 165], [950, 175], [882, 175]], opacity: 0.22, hatch: "diag" },
        { points: [[865, 207], [971, 207], [971, 222], [865, 222]], opacity: 0.22, hatch: "diag" },
        { points: [[853, 261], [985, 261], [985, 279], [853, 279]], opacity: 0.22, hatch: "diag" },
        // Ship's boat / rafts & lashed spare spars (cleanly above spare deck & far east of iron funnel!)
        { points: [[721, 298], [824, 298], [824, 319], [721, 319]], opacity: 0.25, hatch: "cross" },
        { points: [[834, 311], [892, 311], [892, 319], [834, 319]], opacity: 0.25, hatch: "cross" },
        // Bowsprit & jibboom tight sleeve
        { points: [[1203, 346], [1338, 306], [1340, 317], [1206, 362]], opacity: 0.24, hatch: "diag" },
        // Port & starboard ship's rafts on Main Deck Plan
        { points: [[720, cy - 46], [826, cy - 46], [826, cy - 26], [720, cy - 26]], opacity: 0.22, hatch: "cross" },
        { points: [[720, cy + 26], [826, cy + 26], [826, cy + 46], [720, cy + 46]], opacity: 0.22, hatch: "cross" },
      ],
      lines: [
        { points: [[922, 266], [848, 336], [774, 384], [706, 464]], width: 2.3, dash: [6, 3], smooth: true },
        { points: [[1208, cy], [1334, cy]], width: 2.5 },
        { points: [[860, TRACK_Y - 12], [998, TRACK_Y - 12]], width: 2.6 },
      ],
      markers: [
        { at: [404, 322], r: 4.8, kind: "cross" },
        { at: [924, 322], r: 4.8, kind: "cross" },
        { at: [404, cy], r: 4.6, kind: "cross" },
        { at: [924, cy], r: 4.6, kind: "cross" },
        { at: [774, 308], r: 4.8, kind: "triangle" },
        { at: [932, TRACK_Y], r: 5.0, kind: "triangle" },
      ],
    },
    {
      id: "ov-day3",
      label: curly(say("ov-day3-label")),
      note: curly(say("ov-day3-note")),
      defaultOn: false,
      kind: "fault",
      color: "#7a1d26",
      polygons: [
        { points: [[434, 274], [544, 274], [544, 326], [434, 326]], opacity: 0.2, hatch: "cross" },
        { points: [[1016, 316], [1232, 310], [1232, 374], [1016, 384]], opacity: 0.2, hatch: "cross" },
        // Continuous main-deck planking & bulwark railing band split cleanly around iron funnel casing (x=624..692)
        {
          points: [[154, 358], [622, 366], [622, 387], [154, 382]],
          opacity: 0.2,
          hatch: "diag",
        },
        {
          points: [[694, 366], [1232, 350], [1232, 374], [694, 387]],
          opacity: 0.2,
          hatch: "diag",
        },
        { points: fcastlePlanPoly, opacity: 0.2, hatch: "cross" },
      ],
      lines: [
        { points: topSheer, width: 2.8, dash: [8, 3] },
        { points: [[1004, TRACK_Y - 12], [1150, TRACK_Y - 12], [1296, TRACK_Y - 12]], width: 2.7 },
      ],
      markers: [
        { at: [1004, TRACK_Y], r: 5.2, kind: "diamond" },
        { at: [1150, TRACK_Y], r: 4.8, kind: "ring" },
        { at: [1296, TRACK_Y], r: 5.4, kind: "star" },
      ],
    },
  ];
}

// ── Directed Architectural & Sea-Track Passages (zero arrows slicing through the hull/plan!) ──
function buildPassages(nameOf, say) {
  const trackVia = (x1, x2, dy = 0) => [[Math.round((x1 + x2) * 0.5), TRACK_Y + dy]];
  const brkVessel = curly(say("brk-vessel-to-track"));
  const brkCabin = curly(say("brk-cabin-to-track"));

  return [
    {
      from: nameOf("henrietta"),
      to: nameOf("captain-speedys-cabin"),
      via: [[422, 314], [358, 326], [334, 356]],
      mode: "land",
      directed: true,
    },
    {
      from: nameOf("captain-speedys-cabin"),
      to: nameOf("henrietta"),
      via: [[334, 348], [358, 318], [422, 306]],
      mode: "land",
      directed: true,
    },
    { from: nameOf("henrietta"), to: nameOf("sandy-hook"), directed: true, break: brkVessel },
    { from: nameOf("henrietta"), to: nameOf("fire-island"), directed: true, break: brkVessel },
    { from: nameOf("henrietta"), to: nameOf("queenstown-harbour"), directed: true, break: brkVessel },
    { from: nameOf("captain-speedys-cabin"), to: nameOf("atlantic"), directed: true, break: brkCabin },
    { from: nameOf("captain-speedys-cabin"), to: nameOf("banks-of-newfoundland"), directed: true, break: brkCabin },
    { from: nameOf("sandy-hook"), to: nameOf("long-island"), via: trackVia(112, 236, 0), mode: "sea", directed: true },
    { from: nameOf("sandy-hook"), to: nameOf("fire-island"), via: trackVia(112, 372, -5), mode: "sea", directed: true },
    { from: nameOf("long-island"), to: nameOf("fire-island"), via: trackVia(236, 372, 0), mode: "sea", directed: true },
    { from: nameOf("fire-island"), to: nameOf("banks-of-newfoundland"), via: trackVia(372, 566, 0), mode: "sea", directed: true },
    { from: nameOf("fire-island"), to: nameOf("fastnet-light"), via: [[688, TRACK_Y + 6]], mode: "sea", directed: true },
    { from: nameOf("banks-of-newfoundland"), to: nameOf("atlantic"), via: trackVia(566, 788, 0), mode: "sea", directed: true },
    { from: nameOf("atlantic"), to: nameOf("fastnet-light"), via: trackVia(788, 1004, 0), mode: "sea", directed: true },
    { from: nameOf("atlantic"), to: nameOf("irish-coast"), via: trackVia(788, 1150, -5), mode: "sea", directed: true },
    { from: nameOf("atlantic"), to: nameOf("queenstown-harbour"), via: trackVia(788, 1296, 6), mode: "sea", directed: true },
    { from: nameOf("fastnet-light"), to: nameOf("irish-coast"), via: trackVia(1004, 1150, 0), mode: "sea", directed: true },
    { from: nameOf("fastnet-light"), to: nameOf("queenstown-harbour"), via: trackVia(1004, 1296, -5), mode: "sea", directed: true },
    { from: nameOf("irish-coast"), to: nameOf("queenstown-harbour"), via: trackVia(1150, 1296, 0), mode: "sea", directed: true },
  ];
}

function generate(outBaseDir) {
  const groupData = loadSourceGroup(GROUP);
  const { sheet } = loadSheetSource(groupData, SHEET_ID);
  const { say } = sheetWords(groupData, SHEET_ID);
  const dir = outBaseDir ? path.join(path.resolve(outBaseDir), SHEET_ID) : path.join(DATA, SHEET_ID);

  const nameOf = (pid) => {
    const rec = groupData.byId.places.get(pid);
    if (!rec) throw new Error(`${SHEET_ID}: unknown place "${pid}"`);
    return curly(rec.name);
  };

  // 1. Build Book file: 5 solo character routes + 2 curated tours (character_groups appended post-tagSheet)
  const bSpec = sheet.books[0];
  const vol = groupData.byId.volumes.get(bSpec.work_id);
  const bSrc = buildSourceIndex(groupData, [], { autoAdd: true });
  const sheetRouteMeta = new Map((bSpec.routes || []).map((r) => [r.itinerary_id, r]));
  const routes = [];

  for (const spec of SOLO_SPECS) {
    const it = groupData.byId.itineraries.get(spec.itinerary_id);
    if (!it) throw new Error(`${SHEET_ID}: unknown itinerary "${spec.itinerary_id}"`);
    const meta = sheetRouteMeta.get(spec.itinerary_id) || {};
    const visits = spec.stops.map((st, idx) => ({
      id: `${it.id.split("/")[1]}/hen-${idx + 1}`,
      place: nameOf(st.pid),
      label: curly(say(st.lbl)),
      locator: st.loc,
      note: curly(say(st.noteKey)),
      refs: bSrc.refs(st.refs),
    }));
    routes.push({
      name: curly(it.name),
      ...(spec.major ? { major: true } : {}),
      tint: spec.tint,
      ...(meta.time ? { time: curly(meta.time) } : {}),
      note: curly(meta.note || say(spec.noteKey)),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  for (const tour of sheetTours(groupData, SHEET_ID)) {
    const visits = tour.stops.map((st) => {
      const sp = TOUR_STOP_SPEC[st.id];
      if (!sp) throw new Error(`${SHEET_ID}: unmapped tour stop "${st.id}"`);
      const ev = st.event_id ? groupData.byId.events.get(st.event_id) : null;
      return {
        id: st.id,
        place: nameOf(sp.pid),
        label: curly(say(sp.lbl)),
        locator: st.locator || ev?.locator,
        note: curly(st.note || ev?.note),
        refs: bSrc.refs(st.refs || ev?.refs || ["awed-u0033"]),
      };
    });
    routes.push({
      name: curly(tour.name),
      ...(tour.major ? { major: true } : {}),
      tint: TOUR_TINT[tour.id] || "#b53c1e",
      note: curly(tour.note),
      refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b),
      stops: visits.map((v) => v.place),
      visits,
    });
  }

  const books = [
    {
      title: vol.title,
      unit: bSpec.unit || "book",
      series: bSpec.series || sheet.title,
      limits: curly(bSpec.limits),
      sources: bSrc.list,
      routes,
    },
  ];

  // 2. Build places (all 10 scoped places + strictly reference-only architectural labels, ALL >= 16.2u!)
  const settlements = {};
  const details = {};
  const titles = {};
  const ids = {};

  for (const pid of sheet.scope.place_ids) {
    const cfg = PLACE_SPEC[pid];
    const rec = groupData.byId.places.get(pid);
    if (!cfg || !rec) throw new Error(`${SHEET_ID}: missing place spec for "${pid}"`);
    const pname = nameOf(pid);
    settlements[pname] = {
      at: cfg.at,
      offset: [0, -14],
      ...(rec.major || pid === "henrietta" || pid === "queenstown-harbour" ? { major: true } : {}),
      kind: "illustrated",
      minZoom: 16,
    };
    titles[pname] = {
      at: cfg.titleAt,
      size: cfg.size,
      kind: cfg.kind || "plain",
      ...(cfg.wrap ? { wrap: cfg.wrap } : {}),
    };
    ids[pname] = pid;
  }

  // Top-left Title Plaque typography (ALL >= 16.2u -> >= 14.58u even in Blueprint!)
  titles[curly(sheet.name)] = { at: [231, 58], size: 20.4, kind: "tier" };
  titles[curly(sheet.title)] = { at: [231, 95], size: 16.4, kind: "plain" };
  titles[curly(sheet.author)] = { at: [231, 116], size: 16.2, kind: "plain" };

  // Top-right Schematic Specification Plaque (explicitly marks 1870s hull proportions as estimated!)
  titles[curly(say("lbl-spec-title"))] = { at: [1169, 57], size: 18.2, kind: "tier" };
  titles[curly(say("lbl-spec-est"))] = { at: [1169, 94], size: 16.2, kind: "plain" };
  titles[curly(say("lbl-spec-heading"))] = { at: [1169, 115], size: 16.2, kind: "plain" };

  // Strictly reference-only naval architecture compartment labels (ZERO story captions!)
  // Material contrast brackets (left margin — zero wave line crossing either swatch!)
  titles[curly(say("lbl-mat-wood"))] = { at: [82, 294], size: 16.2, kind: "plain", wrap: 11 };
  titles[curly(say("lbl-mat-iron"))] = { at: [82, 504], size: 16.2, kind: "plain" };

  // Upper wooden superstructure labels (all in clean open sky, ZERO rigging crossing any letters!)
  titles[curly(say("lbl-funnel"))] = { at: [544, 178], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-masts"))] = { at: [792, 178], size: 16.6, kind: "plain" };
  titles[curly(say("lbl-bridge"))] = { at: [488, 250], size: 16.6, kind: "plain" };
  titles[curly(say("lbl-spare"))] = { at: [774, 268], size: 16.6, kind: "plain" };
  titles[curly(say("lbl-forecastle"))] = { at: [1162, 194], size: 16.6, kind: "plain" };

  // Lower permanent iron hull & machinery callouts (clean horizontal callout row below keel!)
  titles[curly(say("lbl-screw"))] = { at: [254, 552], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-engine"))] = { at: [452, 552], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-boilers"))] = { at: [662, 552], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-bunkers"))] = { at: [868, 552], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-hold"))] = { at: [1062, 552], size: 16.4, kind: "plain" };

  // Band 2: Main Deck Plan header (>= 18.0 tier -> >= 14.9u in Blueprint!) & callouts
  titles[curly(say("lbl-band-plan"))] = { at: [92, 650], size: 18.0, kind: "tier", wrap: 10 };
  titles[curly(say("lbl-poop"))] = { at: [264, 732], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-cabins"))] = { at: [462, 732], size: 16.4, kind: "plain" };
  titles[curly(say("lbl-railings"))] = { at: [1122, 732], size: 16.4, kind: "plain" };

  // Band 3: North Atlantic Crossing header (>= 18.0 tier -> >= 14.9u in Blueprint!)
  titles[curly(say("lbl-band-track"))] = { at: [698, 770], size: 18.0, kind: "tier" };

  // Zoomable architectural & crossing regions for reader framing
  const regions = {
    [nameOf("henrietta")]: [36, 134, 1328, 434],
    [nameOf("captain-speedys-cabin")]: [140, 180, 250, 224],
    [curly(say("lbl-boilers"))]: [350, 350, 620, 214],
    [curly(say("lbl-band-plan"))]: [40, 574, 1320, 172],
    [curly(say("lbl-band-track"))]: [36, 750, 1328, 184],
  };

  const places = { settlements, titles, details, regions, ids };

  // 3. Assemble strictly reference-only architectural cutaway scene (sOf = 0, tOf = 0)
  const rawScene = buildHenriettaScene();
  const scene = tidy(lean(rawScene, { off: 0.2, under: 42 }));
  if (scene.structures.some((s) => s.of) || scene.lines.some((l) => l.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep sOf = 0`);
  }
  if (Object.values(titles).some((t) => t.of)) {
    throw new Error(`${SHEET_ID}: reference cutaway must keep tOf = 0`);
  }

  // 4. Build 4 toggleable canonical engineering & three-day burn overlays (defaultOn: false)
  const overlays = buildOverlays(say);

  const geography = {
    chart: "elevation",
    horizon: 960,
    allEstimated: true,
    overlays,
    structures: scene.structures,
    lines: scene.lines,
    note: curly(sheet.note),
    sources: resolveCitations(groupData, sheet.sources),
  };

  // 5. Tag solo routes, tours, places.ids, places.about, and places.told BEFORE appending character_groups
  const tagGroup = {
    ...groupData,
    sheets: {
      ...groupData.sheets,
      [SHEET_ID]: { ...sheet, wording: { ...sheet.wording, tells: {} } },
    },
  };
  tagSheet(tagGroup, SHEET_ID, { geography, places, books });
  for (const [name, pid] of Object.entries(ids)) {
    (places.ids ||= {})[name] ??= pid;
  }

  // 6. Append the 2 canonical character_groups dynamically with sorted members & entity_ids
  const itinById = new Map((groupData.itineraries.itineraries || []).map((it) => [it.id, it]));
  const GROUP_STOPS = {
    "hen-passengers": [
      "henrietta", "sandy-hook", "fire-island", "banks-of-newfoundland",
      "atlantic", "fastnet-light", "queenstown-harbour",
    ],
    "hen-command": [
      "henrietta", "captain-speedys-cabin", "atlantic", "queenstown-harbour",
    ],
  };

  for (const cg of sheet.character_groups || []) {
    const memberNames = [];
    const entityIds = [];
    for (const iid of cg.itinerary_ids || []) {
      const it = itinById.get(iid);
      if (!it) continue;
      const nm = curly(it.name);
      if (!memberNames.includes(nm)) memberNames.push(nm);
      for (const tid of it.traveler_ids || []) {
        if (!entityIds.includes(tid)) entityIds.push(tid);
      }
    }
    entityIds.sort();
    const stops = (GROUP_STOPS[cg.id] || ["henrietta", "queenstown-harbour"]).map(nameOf);
    books[0].routes.push({
      name: curly(cg.label),
      ...(entityIds.length ? { entity_id: entityIds } : {}),
      tint: GROUP_TINT[cg.id] || "#3a5c84",
      note: curly(cg.note),
      refs: bSrc.refs(["awed-u0032", "awed-u0033"]),
      stops,
      members: memberNames,
    });
  }

  tellNames(tagGroup, SHEET_ID, places, books);

  // 7. Build directed architectural & sea-track passages
  const passages = buildPassages(nameOf, say);

  // 8. Validate before writing
  const errs = faults({
    id: SHEET_ID,
    name: curly(sheet.name),
    note: geography.note,
    sources: geography.sources,
    geography,
    places,
    passages,
    books,
  });
  if (errs.length) {
    throw new Error(`faults() failed for ${SHEET_ID}:\n  - ` + errs.join("\n  - "));
  }

  const buildings = [
    [34, 28, 396, 108],     // Title plaque
    [972, 28, 396, 108],    // Schematic specification plaque
    [140, 140, 1200, 384],  // Longitudinal vessel cutaway & rigging
    [154, 594, 1188, 124],  // Main deck plan
    [32, 760, 1336, 178],   // North Atlantic progress strip
  ];
  const bad = misdrawn({ geography, places, buildings }).filter((m) => /plain rectangle/.test(m));
  if (bad.length) {
    throw new Error(`misdrawn() failed for ${SHEET_ID}:\n  - ` + bad.join("\n  - "));
  }

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "atlas",
    id: SHEET_ID,
    name: curly(sheet.name),
    title: curly(sheet.title),
    author: curly(sheet.author),
    category: sheet.category,
    kind: sheet.kind,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    companion: sheet.companion,
    geography: "geography.json",
    places: "places.json",
    passages: "passages.json",
    books: ["book-01.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "passages.json"), passages);
  writeCompactJSON(path.join(dir, "book-01.json"), books[0]);
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const stats = weigh(mapPath);
  const [world] = compile({ ids: [], spec: mapPath, reliefTier: "none" }).worlds;
  const gzipBytes = zlib.gzipSync(Buffer.from(renderThumbSVG(world), "utf8")).length;
  console.log(
    `[${SHEET_ID}] wrote ${dir} | structures=${scene.structures.length} lines=${scene.lines.length} overlays=${overlays.length} passages=${passages.length} routes=${books[0].routes.length} | plate=${(stats.bytes / 1024).toFixed(1)} KiB raw / ${(gzipBytes / 1024).toFixed(1)} KiB gzip (limit ${stats.limit / 1024} KiB)`,
  );
  return { dir, spec: mapPath, ...stats, gzipBytes };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate, SHEET: SHEET_ID };
