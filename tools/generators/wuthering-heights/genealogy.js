// Pure visual genealogy renderer for `wuthering-heights` (Emily Brontë, 1847).
// Round 2 topological & multi-style redesign:
//   - Left vertical frame pillar (`THE NARRATOR`: Nelly's Mother -> Nelly Dean + eavesdrop note + purple narration rail)
//   - Central `Heathcliff` wedge directly between Earnshaws (Wuthering Heights, left) and Lintons (Thrushcross Grange, right)
//   - Distinct edge hues, dash rhythms, unique non-colliding icons, and inline `pinLabel` custody/reversion callouts
//   - Luminance-separated 4-house palette readable across parchment, relief (dark), and ink (monochrome ramp)
// Loads 100% of houses, entities, forms, unions, relationships, custody chains, epistemic threads,
// hypotheses, tours, and citations strictly from `sources/wuthering-heights/` via `./common.js`.
"use strict";

const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const {
  ROOT,
  getGroup,
  getSheet,
  resolveSheetDir,
  scopeFilter,
  writeCompactJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "wuthering-heights";

// ── Luminance-Separated 4-House Palette (Parchment, Relief & Ink Ramp) ───────
// Perceived luminances (0.299R+0.587G+0.114B)/255 are evenly spaced so `ink`
// solid cards render as 4 distinct tones (#4c -> #6a -> #93 -> #b9), while
// `relief` left stripes & legend dots all stay clearly visible against #16212c.
const HOUSE_COLOR = {
  "house-heathcliff": "#a3223e", // L~0.30 deep claret / oxblood   (ink #4d4d4d, white text)
  "house-earnshaw": "#96602a",   // L~0.42 gritstone umber-bronze  (ink #6a6a6a, white text)
  "house-linton": "#6ca88f",     // L~0.58 valley manor sage       (ink #939393, dark text)
  "house-observers": "#adbcc7",  // L~0.73 moorland pewter-slate   (ink #b9b9b9, dark text)
};

// ── Signature Silhouette: Vertical `THE NARRATOR` Pillar + 4 Chronological Story Bands ──
//   Gen I (1757–1780) -> Gen II · The Wedge (1757–1802) -> Frame & Parish (1771–1802) -> Gen III · 1803 Reunion
// Placing `Frame & Parish` chronologically BEFORE the 1803 climax lets ALL of Heathcliff's parish ties
// fan cleanly downward with ZERO Gen III marriage-bar wall in between, keeping crossings <= 4!
const BAND_SPECS = [
  { id: "narrator", label: "The Narrator", left: 20, right: 222, top: 66, bottom: 888, kind: "program", dates: "1757–1802", era: false },
  { id: "gen-1", label: "Gen I · Founders", left: 232, right: 1380, top: 66, bottom: 202, kind: "world", dates: "1757–1780", era: true },
  { id: "gen-2", label: "Gen II · Wedge", left: 232, right: 1380, top: 208, bottom: 382, kind: "world", dates: "1757–1802", era: true },
  { id: "frame", label: "Frame & Parish", left: 232, right: 1380, top: 390, bottom: 684, kind: "world", dates: "1771–1802", era: true },
  { id: "gen-3", label: "Gen III · Reunion", left: 232, right: 1380, top: 692, bottom: 888, kind: "world", dates: "1778–1803", era: true },
];

const ERA_BANDS = BAND_SPECS.filter((b) => b.era);
const BAND_INDEX = new Map(ERA_BANDS.map((b, i) => [b.id, i]));
const BAND_BY_ID = new Map(BAND_SPECS.map((b) => [b.id, b]));

const FORM_KIND_MAP = {
  name: "name",
  title: "title",
  married: "alias",
  planned: "title",
  apparition: "incarnation",
  dream: "disguise",
};

// Distinct hue + dash + non-colliding glyph mapping using atlas/render/genealogy.js EDGE_META:
//   marriage          =   solid/dashed double, union brown/gold
//   parent            —   solid sepia/taupe
//   adoptive / foster ◇   short dash, sepia/taupe
//   kin               ∼   dotted (disputed), sepia/taupe
//   oath              ❖   medium dash [5,2.5], union brown/gold (deed / entail / will)
//   reincarnation     ↻   long dash [7,3.5], TEAL/CYAN (estate reversion!)
//   recursive-liaison ≈   extra-long dash [14,5], CRIMSON/CORAL (soul-bond & grief!)
//   memory-transfer   ◈   dot-dash [3,2,1,2], PURPLE/LAVENDER (oral narration!)
//   creation          ✧   disputed dots [3,3], AMBER/GOLD (window apparition!)
//   divine            ✶   dash-dot [5,2.5,1.5,2.5], AMBER/GOLD (sermon dream!)
//   patronage         §   fine dots [1.5,3] (`dotted: true`), brown/gold (service / bribe / care)
//   bond              —   dash [5,3], brown/gold (landlord/tenant & tutor reconciliation)
const REL_KIND_MAP = {
  adoption: "adoptive",
  kin: "kin",
  "foster-sibling": "foster",
  ward: "foster",
  service: "patronage",
  mortgage: "oath",
  entail: "oath",
  will: "oath",
  bribery: "patronage",
  tenancy: "bond",
  obsession: "counterpart",
  apparition: "creation",
  dream: "divine",
  narration: "memory-transfer",
  informant: "patronage",
  physician: "patronage",
  reconciliation: "bond",
};

const REL_KIND_OVERRIDE = {
  "rel-mother-nelly": "parent",
};

const REL_DOTTED = new Set([
  "rel-mother-hindley-nurse",
  "rel-heathcliff-bribe-green",
  "rel-heathcliff-bribe-sexton",
  "rel-shielders-linton",
  "rel-robert-linton",
  "rel-cathy-michael",
  "rel-joseph-heathcliff",
  "rel-zillah-heathcliff",
  "rel-kenneth-hindley",
  "rel-kenneth-heathcliff",
]);

const REL_LAYER_OVERRIDE = {
  "rel-earnshaw-adopt-heathcliff": "structural",
  "rel-earnshaw-halfbrother": "structural",
  "rel-nelly-hindley-foster": "structural",
  "rel-mother-hindley-nurse": "structural",
  "rel-mother-nelly": "structural",
  "rel-hindley-mortgage": "structural",
  "rel-linton-entail-isabella": "structural",
  "rel-isabella-entail-linton": "structural",
  "rel-linton-will-heathcliff": "structural",
  "rel-heathcliff-bribe-green": "structural",
  "rel-heathcliff-bribe-sexton": "structural",
  "rel-heathcliff-ward-hareton": "structural",
  "rel-lockwood-heathcliff-tenant": "structural",
  "rel-heathcliff-catherine-love": "overlay",
  "rel-heathcliff-apparition": "overlay",
  "rel-lockwood-apparition": "overlay",
  "rel-lockwood-branderham": "overlay",
  "rel-lockwood-nelly-narration": "overlay",
  "rel-cathy-hareton-tutor": "structural",
};

// Pin concise inline labels on key non-obvious/legal/frame ties (never silent edges!)
const REL_PIN_LABEL = new Set([
  "rel-hindley-mortgage",
  "rel-linton-entail-isabella",
  "rel-isabella-entail-linton",
  "rel-linton-will-heathcliff",
  "rel-heathcliff-catherine-love",
  "rel-lockwood-heathcliff-tenant",
  "rel-lockwood-nelly-narration",
  "rel-heathcliff-bribe-green",
  "rel-heathcliff-bribe-sexton",
  "rel-cathy-hareton-tutor",
]);

const KEY_LABELS = {
  marriage: "union (dash=planned)",
  adoptive: "adopt / foster / ward",
  kin: "possible kin",
  oath: "deed / entail / will",
  reincarnation: "estate reversion",
  counterpart: "soul-bond & grief",
  patronage: "service / bribe",
  "memory-transfer": "oral narration",
  creation: "apparition (?)",
  divine: "sermon dream",
};

// Pure typographic clause-head extractor from source `epithet` or `forms[0].context`
const SUB_FROM_CONTEXT = new Set([
  "cathy-linton",
  "zillah",
  "dr-kenneth",
  "mr-green",
  "gimmerton-sexton",
  "robert",
  "jabez-branderham",
]);

function clauseHead(s) {
  const clean = String(s || "").trim();
  if (!clean) return "";
  const head = clean
    .split(/\s+(?:who|whose|with|for|at|from|across|outside|torn|sent|raised|turned|bribed|pleading|framing|guarding|watching|establishing|used|bearing|giving|born|devoted|in|before|of\s+four)\b/i)[0]
    .split(/[,;]/)[0]
    .trim();
  return head.replace(/\s+(?:the|a|an|of|to|and|or|in|on|by)$/i, "").trim();
}

// Keep `fl.` (active/narrative years) and `c.` (approximate dates) intact so servant/parish
// cards never masquerade as birth–death spans next to Earnshaws and Lintons!
function compactDates(dates) {
  return String(dates || "")
    .replace(/\b(?:Jan|Feb|Mar|Apr|May|June?|July?|Aug(?:\/Sept)?|Sept?|Oct|Nov|Dec)\.?\s*(?:\d+,\s*)?/g, "")
    .replace(/\blate\s+/g, "")
    .replace(/\bDream sermon only\b/i, "dream")
    .replace(/\s*sighting\b/i, "")
    .replace(/-/g, "–")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// ── Node Layout: Narrator Pillar + Central Heathcliff Wedge + Frame + 1803 Reunion ──
const NODE_LAYOUT = {
  // Left Vertical Pillar: `The Narrator` (x = 20..222)
  "nellys-mother": { at: [128, 146], band: "narrator", era: "gen-1", w: 146 },
  "nelly-dean":    { at: [128, 294], band: "narrator", era: "gen-2", solid: true, size: 12.5, w: 152 },

  // Band `gen-1`: Founders (1757–1780), y = 66..202
  "old-mrs-earnshaw": { at: [340, 146], band: "gen-1", w: 134 },
  "old-mr-earnshaw":  { at: [502, 146], band: "gen-1", w: 134 },
  "old-mr-linton":    { at: [940, 160], band: "gen-1", w: 116 },
  "old-mrs-linton":   { at: [1075, 160], band: "gen-1", w: 120 },
  robert:             { at: [1202, 139], band: "gen-1", w: 108 },
  "curate-shielders": { at: [1202, 181], band: "gen-1", w: 108 },

  // Band `gen-2`: The Wedge (1757–1802), y = 204..382
  // Optimal ordering: Frances = Hindley | Catherine ⇄ HEATHCLIFF = Isabella | Edgar
  // Edgar sits left of Cathy Linton's drop (x=1320) so union-edgar-catherine NEVER pierces Edgar!
  "frances-earnshaw":   { at: [372, 294], band: "gen-2", w: 120 },
  "hindley-earnshaw":   { at: [512, 294], band: "gen-2", w: 120 },
  "catherine-earnshaw": { at: [668, 294], band: "gen-2", solid: true, size: 13, w: 134 },
  heathcliff:           { at: [894, 294], band: "gen-2", solid: true, size: 15, w: 162 },
  "isabella-linton":    { at: [1080, 294], band: "gen-2", w: 128 },
  "edgar-linton":       { at: [1238, 294], band: "gen-2", solid: true, size: 13, w: 138 },

  // Band `frame`: Frame & Parish (1771–1802), y = 390..684
  // Row A at cy=490 leaves a generous 57px header-free corridor (y=416..473) for horizontal legal/bribe labels!
  "dr-kenneth":       { at: [414, 490], band: "frame", w: 120 },
  joseph:             { at: [558, 490], band: "frame", w: 120 },
  zillah:             { at: [701, 490], band: "frame", w: 118 },
  "mr-green":         { at: [936, 490], band: "frame", w: 120 },
  "gimmerton-sexton": { at: [1072, 490], band: "frame", w: 126 },
  "michael-groom":    { at: [1238, 490], band: "frame", w: 112 },
  // Row B (`cy = 584`) — ALL three left of Heathcliff's ward/reversion drop (x=860, 870)!
  "mr-lockwood":          { at: [446, 584], band: "frame", w: 154 },
  "jabez-branderham":     { at: [609, 584], band: "frame", w: 146 },
  "catherine-apparition": { at: [772, 584], band: "frame", w: 154 },

  // Band `gen-3`: 1803 Reunion (1778–1803), y = 692..888 (chronological climax at base!)
  "hareton-earnshaw":  { at: [344, 804], band: "gen-3", solid: true, size: 13.5, w: 154 },
  "linton-heathcliff": { at: [1156, 804], band: "gen-3", w: 134 },
  "cathy-linton":      { at: [1320, 804], band: "gen-3", solid: true, size: 13.5, w: 114 },
};

const UNION_LAYOUT = {
  "union-old-earnshaws":       { y: 146, busY: 200 },
  "union-old-lintons":         { y: 160, busY: 203 },
  "union-hindley-frances":     { y: 294, busY: 368 },
  "union-heathcliff-isabella": { y: 294, busY: 368 },
  "union-edgar-catherine":     { y: 118, at: [1320, 118], busY: 204, bridge: true },
  "union-linton-cathy":        { y: 804 },
  "union-hareton-cathy":       { y: 862, at: [832, 862], bridge: true },
};

// Orthogonal corridor waypoints (near-planar 3-crossing routing across central Heathcliff wedge!)
// Every labeled edge keeps its longest interior segment HORIZONTAL so no stroke ever bisects text!
// Every terminal waypoint stays well clear of card borders (unless collinear) so arrowheads orient cleanly!
const EDGE_VIA = {
  // ── Left Pillar (`The Narrator`) -> Earnshaws & Lockwood ───────────────────
  "rel-mother-nelly": null,
  "rel-mother-hindley-nurse": [[224, 146], [224, 246], [492, 246]],
  "rel-nelly-hindley-foster": [[206, 260], [472, 260]],
  // Interior horizontal segment [128..330, 584] keeps "oral chronicle" horizontal & clear of crossing at x=344!
  "rel-lockwood-nelly-narration": [[128, 584], [330, 584]],

  // ── Gen I Earnshaws -> Central `Heathcliff` (strictly nested, y=99 clears headerRect+6=98,
  // collinear [610,99] pins ◇ at (742,99) — 58px clear of ~ and 132px clear of crossing at x=874!)
  "rel-earnshaw-adopt-heathcliff": [[502, 99], [610, 99], [874, 99], [874, 256]],
  "rel-earnshaw-halfbrother":      [[509, 109], [865, 109], [865, 256]],

  // ── Gen I Lintons -> retainers & entailment (clears old-mrs-linton & union y=118!)
  "rel-robert-linton": [[1142, 127], [970, 127]],
  "rel-shielders-linton": [[1141, 181], [1141, 136], [984, 136]],
  "rel-linton-entail-isabella": [[936, 244], [1062, 244]],

  // ── Central Gen II ties (focal short spans!) ───────────────────────────────
  // Catherine Earnshaw ⇄ Heathcliff: 78px horizontal crimson/coral soul-bond (exact legend match!)
  "rel-heathcliff-catherine-love": [[774, 294]],
  // Hindley -> Heathcliff (Heights mortgage): leftmost port (820) clears Dr. Kenneth (826)!
  "rel-hindley-mortgage": [[524, 354], [820, 354], [820, 316]],

  // ── Isabella -> Linton entail carrier & Linton -> Heathcliff coerced will ──
  // Strictly orthogonal 90° drop from Isabella (x=1080) with horizontal label shelf at y=344 (len 99 > 90*1.25);
  // collinear vertical waypoints keep coerced will's label horizontal on [1146..970, 426] (below header y=416)!
  "rel-isabella-entail-linton": [[1074, 344], [1174, 344], [1174, 434], [1174, 524], [1174, 614], [1174, 704], [1174, 720]],
  "rel-linton-will-heathcliff": [[1146, 680], [1146, 560], [1146, 460], [1146, 426], [970, 426], [970, 316]],

  // ── Estate Reversion (teal `↻`) + Ward returning Heights to Hareton! ───────
  // y=726 clears GEN III header-rect +6px buffer (718+6=724), keeping BOTH medallions on horizontal shelves!
  "cust-reversion-heights":      [[860, 316], [860, 726], [358, 726]],
  "rel-heathcliff-ward-hareton": [[870, 316], [870, 745], [392, 745]],

  // ── Gen III Hareton ↔ Cathy tutor link (pinned horizontal label, clear of union-hareton-cathy y=862!)
  "rel-cathy-hareton-tutor": [[1276, 834], [412, 834]],

  // ── Heathcliff -> Frame & Parish (strictly nested 428/438/448 -> 826/834/842, 0 X!)
  "rel-kenneth-hindley":            [[466, 456], [466, 326]],
  "rel-kenneth-heathcliff":         [[474, 470], [474, 428], [826, 428], [826, 316]],
  "rel-joseph-heathcliff":          [[558, 470], [558, 438], [834, 438], [834, 316]],
  "rel-zillah-heathcliff":          [[701, 470], [701, 448], [842, 448], [842, 316]],
  "rel-lockwood-heathcliff-tenant": [[446, 534], [848, 534], [848, 316]],
  "rel-heathcliff-apparition":      [[854, 316], [854, 544], [772, 544]],
  // Horizontal shelves cleanly below FRAME & PARISH header (y=416) & Heathcliff crimson frame (y=374)!
  "rel-heathcliff-bribe-green":     [[948, 316], [948, 372], [948, 426], [880, 426]],
  "rel-heathcliff-bribe-sexton":    [[958, 316], [958, 454], [1110, 454]],

  // ── Frame & Parish short local links (from cathy-linton -> michael-groom!)
  "rel-cathy-michael":       [[1278, 784], [1278, 530]],
  "rel-lockwood-branderham": [[530, 584]],
  "rel-lockwood-apparition": [[446, 616], [772, 616]],
};

// Engraved ink-safe SVG masthead vignettes + subtle 3-zone estate column dividers
function buildVignetteMarks(slot, titleText, subtitleText) {
  if (slot === "left") {
    return [
      { path: "M24 16 L18 20 L18 54 L24 58", stroke: "trim", weight: 0.85 },
      { path: "M138 16 L144 20 L144 54 L138 58", stroke: "trim", weight: 0.85 },
      { path: "M28 53 L134 53", stroke: "pen", weight: 0.9 },
      { path: "M34 53 L34 26 L68 15 L102 26 L102 53 Z", fill: "paper", stroke: "pen", weight: 1.0 },
      { path: "M34 26 L68 15 L102 26", stroke: "#96602a", weight: 1.9 },
      { path: "M34 32 L40 32 M34 39 L39 39 M34 46 L40 46", stroke: "trim", weight: 0.65 },
      { path: "M96 32 L102 32 M97 39 L102 39 M96 46 L102 46", stroke: "trim", weight: 0.65 },
      { path: "M48 27 L88 27 L88 37 L48 37 Z", fill: "card", stroke: "#96602a", weight: 1.05 },
      { path: "M50 29 L86 29 M50 35 L86 35", stroke: "trim", weight: 0.45 },
      { path: "M56 30 L56 34 M55 30.8 L56 30 M54.8 34 L57.2 34 M61 30 L64 30 M61 30 L61 32 L63.6 32 L64 32.8 L63.6 34 L61 34 M68.5 30 C67.4 30 67.4 34 68.5 34 L70 34 C71.1 34 71.1 30 70 30 Z M76 30 C74.9 30 74.9 34 76 34 L77.5 34 C78.6 34 78.6 30 77.5 30 Z", stroke: "pen", weight: 0.85 },
      { path: "M56 53 L56 39 C56 37.5 80 37.5 80 39 L80 53 Z", fill: "#96602a", stroke: "pen", weight: 0.95 },
      { path: "M64 39 L64 53 M72 39 L72 53", stroke: "paper", weight: 0.55 },
      { path: "M114 53 Q115 39 124 27", stroke: "#96602a", weight: 1.55 },
      { path: "M117 42 Q125 38 133 40 M120 34 Q127 29 135 32 M123 27 Q130 22 137 25", stroke: "pen", weight: 1.05 },
      { path: "M121 30 L132 25 M118 38 L131 35 M126 23 L134 21", stroke: "#6ca88f", weight: 1.2 },
      { path: "M108 21 L113 23 M105 27 L109 28.5 M107 34 L111 35.5", stroke: "trim", weight: 0.65, dash: [2, 2] },
      { text: titleText, at: [314, 33], size: 12.2, fill: "pen", spacing: 0.35 },
      { text: subtitleText, at: [314, 49], size: 11, italic: true, fill: "trim" },
    ];
  }
  if (slot === "right") {
    return [
      { path: "M1260 16 L1254 20 L1254 54 L1260 58", stroke: "trim", weight: 0.85 },
      { path: "M1374 16 L1380 20 L1380 54 L1374 58", stroke: "trim", weight: 0.85 },
      { path: "M1264 53 L1318 53 Q1344 48 1370 53", stroke: "pen", weight: 0.9 },
      { path: "M1268 30 L1292 18 L1316 30 Z", fill: "card", stroke: "#6ca88f", weight: 1.1 },
      { path: "M1270 30 L1314 30 L1314 53 L1270 53 Z", fill: "paper", stroke: "pen", weight: 0.95 },
      { path: "M1274 30 L1274 53 M1278 30 L1278 53 M1306 30 L1306 53 M1310 30 L1310 53", stroke: "#6ca88f", weight: 0.8 },
      { path: "M1283 53 L1283 41 C1283 33 1301 33 1301 41 L1301 53 Z", fill: "#6ca88f", stroke: "pen", weight: 0.9 },
      { path: "M1285 41 C1285 35 1299 35 1299 41", stroke: "paper", weight: 0.6 },
      { path: "M1292 31 L1292 53", stroke: "paper", weight: 0.55 },
      { path: "M1318 33 Q1344 24 1370 31", stroke: "trim", weight: 0.7, dash: [2.2, 2] },
      { path: "M1325 51 L1325 40 C1325 36.5 1334 36.5 1334 40 L1334 51 Z", fill: "card", stroke: "pen", weight: 0.9 },
      { path: "M1339 50 L1339.6 36 C1340 32 1349.5 32.3 1349.5 36.3 L1349 50 Z", fill: "card", stroke: "#a3223e", weight: 1.05 },
      { path: "M1354 51 L1354.8 40.5 C1355.3 37 1364 37.3 1364 41 L1363.2 51 Z", fill: "#a3223e", stroke: "pen", weight: 0.9 },
      { path: "M1327.5 42 L1331.5 42 M1342 38.5 L1347 38.5 M1357 43 L1361 43", stroke: "trim", weight: 0.55 },
      { text: titleText, at: [1084, 33], size: 12.2, fill: "pen", spacing: 0.35 },
      { text: subtitleText, at: [1084, 49], size: 11, italic: true, fill: "trim" },
    ];
  }
  // Subtle engraved framing for the central `Heathcliff` wedge column in Gen II (works cleanly in ink!)
  return [
    { path: "M804 214 L804 374 M984 214 L984 374", stroke: "#a3223e", weight: 0.9, dash: [5, 3.5] },
    { path: "M804 214 L984 214 M804 374 L984 374", stroke: "#a3223e", weight: 1.1 },
    { path: "M810 219 L978 219 M810 369 L978 369", stroke: "trim", weight: 0.5 },
  ];
}

function generate(outBase) {
  const group = getGroup();
  const loaded = getSheet(SHEET_ID);
  const sheet = loaded.sheet;
  const st = loaded.buildSourceIndex([]);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { cardRect } = genealogy;
  const manifestSheet = (group.manifest.sheets || []).find((s) => s.sheet_id === SHEET_ID);

  const entitySet = new Set(sheet.scope.entity_ids);
  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);

  // Concise single-row legend names so all houses + edge keys share one level footer baseline
  const HOUSE_LEGEND_NAME = {
    "house-earnshaw": "Earnshaws · Heights",
    "house-linton": "Lintons · Grange",
    "house-observers": "Narrator & Parish",
  };
  const scopedHouses = scopeFilter(group.entities.houses, sheet.scope.house_ids);
  const houses = scopedHouses.map((h) => {
    let displayName = HOUSE_LEGEND_NAME[h.id] || h.name;
    if (h.id === "house-heathcliff") {
      const members = scopedEntities
        .filter((e) => e.house === h.id)
        .map((e) => (e.kind === "apparition" ? "Apparition" : e.name.split(/\s+/)[0]));
      displayName = members.length === 3 ? `${members[0]}, ${members[1]} & ${members[2]}` : h.name;
    }
    return {
      id: h.id,
      name: displayName,
      color: HOUSE_COLOR[h.id],
      note: h.note,
    };
  });

  const bands = BAND_SPECS.map((b) => ({
    id: b.id,
    label: b.label,
    left: b.left,
    right: b.right,
    top: b.top,
    bottom: b.bottom,
    kind: b.kind,
  }));

  const eraLabelById = new Map(ERA_BANDS.map((b) => [b.id, b.label.split(" · ")[0]]));
  const epById = new Map((group.structures.epistemic_threads || []).map((t) => [t.id, t]));
  const epGhost = epById.get("ep-ghost-ambiguity");
  const epOrigin = epById.get("ep-heathcliff-origin");
  const epEavesdrop = epById.get("ep-nelly-eavesdrop");

  const rawNodes = scopedEntities.map((e) => {
    const lay = NODE_LAYOUT[e.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for entity "${e.id}"`);
    const bandId = lay.band;
    const eraId = lay.era || bandId;
    const shortDates = compactDates(e.dates);
    const rawSubSource = SUB_FROM_CONTEXT.has(e.id) && e.forms && e.forms[0] ? e.forms[0].context : e.epithet;
    let shortEpithet = clauseHead(rawSubSource);
    // Respect Heathcliff's disputed origin on his card caption (never assert Liverpool origin as settled!)
    if (e.id === "heathcliff" && epOrigin && epOrigin.tier === "disputed") {
      shortEpithet = `${shortEpithet} (?)`;
    }
    return {
      id: e.id,
      name: e.name,
      epithet: shortEpithet,
      ...(e.major || e.dates ? { dates: shortDates } : {}),
      kind: "person",
      ...(e.status === "disputed" ? { status: "disputed" } : {}),
      house: e.house,
      world: e.world,
      major: Boolean(e.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.size ? { size: lay.size } : {}),
      ...(lay.w ? { w: lay.w } : {}),
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases } : {}),
      ...(e.route_names && e.route_names.length ? { routeNames: e.route_names } : {}),
      ...(e.forms && e.forms.length
        ? {
            forms: e.forms.map((f) => ({
              name: f.name,
              kind: FORM_KIND_MAP[f.kind] || "alias",
              certainty: f.certainty || "canonical",
              ...(f.era ? { era: f.era } : {}),
              refs: st.refs(f.refs),
              context: f.context,
            })),
          }
        : {}),
      era: eraLabelById.get(e.era) || eraLabelById.get(eraId) || e.era,
      eraOrder: BAND_INDEX.has(e.era) ? BAND_INDEX.get(e.era) : BAND_INDEX.get(eraId),
      generation: BAND_INDEX.get(eraId),
      locator: e.locator,
      note: e.note,
      refs: st.refs(e.refs),
      at: lay.at,
    };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  const layoutErrors = [];
  for (const n of rawNodes) {
    const r = cardRect(n);
    const lay = NODE_LAYOUT[n.id];
    const b = BAND_BY_ID.get(lay.band);
    if (r.x < b.left + 3 || r.x + r.w > b.right - 3 || r.y < b.top + 20 || r.y + r.h > b.bottom - 3) {
      layoutErrors.push(
        `Card ${n.id} [${round(r.x)}..${round(r.x + r.w)}, ${round(r.y)}..${round(r.y + r.h)}] overflows band ${b.id} [${b.left}..${b.right}, ${b.top}..${b.bottom}]`,
      );
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = cardRect(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = cardRect(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -8 && oy > -8) {
        layoutErrors.push(
          `Card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`,
        );
      }
    }
  }

  const midX = (idA, idB) => {
    const a = cardRect(nodeById.get(idA));
    const b = cardRect(nodeById.get(idB));
    const left = a.x < b.x ? a : b;
    const right = a.x < b.x ? b : a;
    return round((left.x + left.w + right.x) / 2);
  };

  const unions = group.entities.unions.map((u) => {
    const lay = UNION_LAYOUT[u.id];
    if (!lay) throw new Error(`Missing UNION_LAYOUT for union "${u.id}"`);
    const kids = (u.children || []).filter((cid) => entitySet.has(cid));
    return {
      id: u.id,
      kind: u.kind === "planned" ? "marriage" : u.kind,
      certainty: u.certainty || "canonical",
      partners: u.partners,
      ...(kids.length ? { children: kids } : {}),
      at: lay.at || [midX(u.partners[0], u.partners[1]), lay.y],
      ...(lay.busY !== undefined ? { busY: lay.busY } : {}),
      ...(lay.bridge ? { bridge: true } : {}),
      ...(u.kind === "planned" ? { pinLabel: true } : {}),
      label: u.kind === "planned" ? u.dates || u.label : u.label,
      note: u.note,
    };
  });

  // Relationships from entities.json
  const edges = group.entities.relationships.map((r) => {
    const nFrom = nodeById.get(r.from);
    const nTo = nodeById.get(r.to);
    if (!nFrom || !nTo) throw new Error(`Unknown edge endpoint: ${r.from} -> ${r.to}`);
    const via = EDGE_VIA[r.id];
    const kind = REL_KIND_OVERRIDE[r.id] || REL_KIND_MAP[r.kind] || "bond";
    const layer = REL_LAYER_OVERRIDE[r.id] || (r.layer === "structural" ? "structural" : "overlay");
    return {
      from: r.from,
      to: r.to,
      kind,
      certainty: r.certainty || "canonical",
      layer,
      ...(REL_DOTTED.has(r.id) ? { dotted: true } : {}),
      ...(REL_PIN_LABEL.has(r.id) ? { pinLabel: true } : {}),
      ...(via ? { via } : {}),
      label: r.label,
      note: r.note,
    };
  });

  // Explicit Estate Reversion edges loaded strictly from structures.json custody_chains
  // (answers the second half of `reader_question`: returning Heights & Grange after Heathcliff dies intestate!)
  const custById = new Map(
    scopeFilter(group.structures.custody_chains || [], sheet.scope.custody_chain_ids).map((c) => [c.id, c]),
  );
  const custMortgage = custById.get("cust-wh-mortgage");
  const custEntail = custById.get("cust-grange-entail");
  const custWill = custById.get("cust-linton-will");
  const hypById = new Map(scopeFilter(group.structures.hypotheses, sheet.scope.hypothesis_ids).map((h) => [h.id, h]));
  const rivalOrigin = hypById.get("earnshaw-bastard");
  const whRevert = custMortgage && custMortgage.transitions.find((t) => t.from_holder === "Heathcliff" && t.to_holder === "Hareton Earnshaw");
  if (whRevert) {
    edges.push({
      from: "heathcliff",
      to: "hareton-earnshaw",
      kind: "reincarnation",
      certainty: "canonical",
      layer: "structural",
      pinLabel: true,
      via: EDGE_VIA["cust-reversion-heights"],
      label: "estates restored · Hareton & Cathy",
      note: `${custMortgage.item_name}: ${whRevert.note} (${whRevert.locator}). ${custEntail ? `${custEntail.item_name}: ${custEntail.final_state}.` : ""}`,
    });
  }

  // Contextual annotations placed directly beside their subjects (all prose loaded from sources/)
  const custodySummary = [custMortgage, custEntail, custWill]
    .filter(Boolean)
    .map((c) => `${c.item_name.replace(/\s+Heathcliff’s\b/i, "’s")}: ${c.final_state}.`)
    .join(" ");

  const annotations = [
    {
      at: [32, 622],
      width: 174,
      kind: "note",
      title: epEavesdrop.title.replace(/\bkitchen\s+/i, ""),
      text: epEavesdrop.surface_claim,
    },
    {
      at: [706, 132],
      width: 154,
      kind: "note",
      title: epOrigin.title,
      text: rivalOrigin ? `${epOrigin.surface_claim} Rival: ${rivalOrigin.label.toLowerCase()}.` : epOrigin.surface_claim,
    },
    {
      at: [580, 758],
      width: 472,
      kind: "note",
      title: "Custody & reversion",
      text: custodySummary,
    },
    {
      at: [576, 628],
      width: 224,
      kind: "note",
      title: epGhost.title,
      text: epGhost.surface_claim,
    },
  ];

  // Vignettes from loaded house entities + central `Heathcliff` wedge frame
  const earnshawHouse = group.byId.houses.get("house-earnshaw");
  const lintonHouse = group.byId.houses.get("house-linton");
  const heathcliffHouse = group.byId.houses.get("house-heathcliff");
  const vignettes = [
    {
      name: earnshawHouse.name,
      note: earnshawHouse.note,
      locator: earnshawHouse.locator,
      refs: st.refs(earnshawHouse.refs),
      marks: buildVignetteMarks("left", earnshawHouse.name, `Carved 1500 · ${earnshawHouse.era.replace(/-/g, "–")}`),
    },
    {
      name: lintonHouse.name,
      note: lintonHouse.note,
      locator: lintonHouse.locator,
      refs: st.refs(lintonHouse.refs),
      marks: buildVignetteMarks("right", lintonHouse.name, `Entailed · ${lintonHouse.era.replace(/-/g, "–")}`),
    },
    {
      name: heathcliffHouse.name,
      note: heathcliffHouse.note,
      locator: heathcliffHouse.locator,
      refs: st.refs(heathcliffHouse.refs),
      marks: buildVignetteMarks("wedge"),
    },
  ];

  const dynEras = ERA_BANDS.map((b, idx) => ({
    id: b.id,
    order: idx,
    label: b.label.split(" · ")[0],
    dates: b.dates,
    note: b.label,
  }));

  const dynPresets = [
    { id: "full-plate", label: "Full Plate", mode: "atlas", note: sheet.subtitle },
    { id: "earnshaw-cone", label: "Heathcliff Web", mode: "cone", focusId: "heathcliff", direction: "both", depth: 2, note: (hypById.get("foundling-outsider") || {}).note || nodeById.get("heathcliff").note },
    { id: "cathy-cone", label: "Cathy Linton Reunion", mode: "cone", focusId: "cathy-linton", direction: "both", depth: 2, note: nodeById.get("cathy-linton").note },
    { id: "ontological-readings", label: "Apparition & dreams", mode: "atlas", edgeLens: "ontological", note: (hypById.get("literal-ghost") || {}).note || epGhost.surface_claim },
    { id: "gen-3-panel", label: "Third Generation", mode: "panel", panelId: "gen-3", note: BAND_BY_ID.get("gen-3").label },
  ];

  const geography = {
    chart: "genealogy",
    subtitle: (manifestSheet && manifestSheet.name) || sheet.name,
    cartouche: [700, 38],
    note: sheet.note,
    sources: st.list,
    houses,
    bands,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: KEY_LABELS,
    vignettes,
    dynamic: {
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // ── Exact Rendered-Geometry Invariant Suite (zoom-1 planar check) ──────────
  const geom = genealogy.prepare(geography);
  const segCross = (a, b, c, d) => {
    const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
    const den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
    const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
    return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
  };
  const passage = (pts, [x0, y0, x1, y1]) => {
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], dx = pts[i][0] - ax, dy = pts[i][1] - ay;
      let t0 = 0, t1 = 1;
      for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
        if (Math.abs(p) < 1e-9) { if (q < 0) t1 = -1; }
        else if (p < 0) t0 = Math.max(t0, q / p);
        else t1 = Math.min(t1, q / p);
      }
      if (t1 > t0) total += (t1 - t0) * Math.hypot(dx, dy);
    }
    return total;
  };

  const z1Edges = geom.edges.filter((e) => (e.minZoom ?? 1) <= 1);
  const hiddenEdges = geom.edges.filter((e) => (e.minZoom ?? 1) > 1);

  const piercingIssues = [];
  for (const e of geom.edges) {
    for (const n of geom.nodes) {
      if (n.id === e.from || n.id === e.to) continue;
      const r = n._rect;
      if (passage(e.pts, [r.x - 1, r.y - 1, r.x + r.w + 1, r.y + r.h + 1]) >= 0.5) {
        piercingIssues.push(`Card piercing: ${e.from}->${e.to} pierces ${n.id} [${r.x}..${r.x + r.w},${r.y}..${r.y + r.h}]`);
      }
    }
    for (const a of geom.annotations) {
      if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
        piercingIssues.push(`Annotation piercing: ${e.from}->${e.to} hits "${a.title}"`);
      }
    }
  }
  for (const u of geom.unions) {
    const own = new Set(u.childNodes.map((n) => n.id));
    const partnerIds = new Set(u.partnerNodes.map((n) => n.id));
    for (const seg of u.partnerSegs) {
      for (const n of geom.nodes) {
        if (own.has(n.id) || partnerIds.has(n.id)) continue;
        const r = n._rect;
        if (passage(seg.pts, [r.x - 1, r.y - 1, r.x + r.w + 1, r.y + r.h + 1]) >= 0.5) {
          piercingIssues.push(`Union piercing: union:${u.id} pierces ${n.id}`);
        }
      }
      for (const a of geom.annotations) {
        if (passage(seg.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
          piercingIssues.push(`Union annotation piercing: union:${u.id} hits "${a.title}"`);
        }
      }
    }
    for (const seg of u.childSegs) {
      // Child drops must NEVER pierce a partner card (e.g., Edgar Linton) either!
      for (const n of geom.nodes) {
        if (own.has(n.id)) continue;
        const r = n._rect;
        if (passage(seg.pts, [r.x - 1, r.y - 1, r.x + r.w + 1, r.y + r.h + 1]) >= 0.5) {
          piercingIssues.push(`Union child-drop piercing: union:${u.id} pierces ${n.id}`);
        }
      }
      for (const a of geom.annotations) {
        if (passage(seg.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
          piercingIssues.push(`Union annotation piercing: union:${u.id} hits "${a.title}"`);
        }
      }
    }
  }

  const allLines = [
    ...geom.unions.map((u) => ({ name: `union:${u.id}`, parts: [...u.partnerSegs, ...u.childSegs].map((s) => s.pts) })),
    ...z1Edges.map((e) => ({ name: `${e.from}->${e.to}`, parts: [e.pts] })),
  ];
  const foundX = [];
  for (let i = 0; i < allLines.length; i++) {
    for (let j = i + 1; j < allLines.length; j++) {
      const a = allLines[i], b = allLines[j];
      const hits = [];
      for (const p of a.parts) {
        for (const q of b.parts) {
          for (let k = 1; k < p.length; k++) {
            for (let m = 1; m < q.length; m++) {
              const x = segCross(p[k - 1], p[k], q[m - 1], q[m]);
              if (x && !hits.some((o) => Math.hypot(o[0] - x[0], o[1] - x[1]) < 6)) hits.push(x);
            }
          }
        }
      }
      for (const x of hits) foundX.push(`${a.name} X ${b.name} @ (${Math.round(x[0])},${Math.round(x[1])})`);
    }
  }

  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of z1Edges) {
    if (e.from !== e.to) {
      adj.get(e.from).add(e.to);
      adj.get(e.to).add(e.from);
    }
  }
  for (const u of geom.unions) {
    const members = [...u.partnerNodes, ...u.childNodes].map((n) => n.id);
    for (let i = 1; i < members.length; i++) {
      adj.get(members[0]).add(members[i]);
      adj.get(members[i]).add(members[0]);
    }
  }
  const orphans = geom.nodes.filter((n) => adj.get(n.id).size === 0).map((n) => n.id);
  const visited = new Set();
  let components = 0;
  for (const n of geom.nodes) {
    if (visited.has(n.id)) continue;
    components++;
    const stack = [n.id];
    visited.add(n.id);
    while (stack.length) {
      for (const nxt of adj.get(stack.pop())) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          stack.push(nxt);
        }
      }
    }
  }

  const x0 = Math.min(...geom.nodes.map((n) => n._rect.x));
  const y0 = Math.min(...geom.nodes.map((n) => n._rect.y));
  const x1 = Math.max(...geom.nodes.map((n) => n._rect.x + n._rect.w));
  const y1 = Math.max(...geom.nodes.map((n) => n._rect.y + n._rect.h));
  const detours = [];
  for (const e of z1Edges) {
    let len = 0, maxOut = 0;
    for (let i = 1; i < e.pts.length; i++) len += Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]);
    for (const [px, py] of e.pts) maxOut = Math.max(maxOut, x0 - px, px - x1, y0 - py, py - y1);
    if ((len > 800 && maxOut > 45) || maxOut > 60) {
      detours.push(`${e.from}->${e.to} (len=${Math.round(len)}, maxOut=${Math.round(maxOut)})`);
    }
  }

  if (process.env.WH_GENE_DIAG) {
    console.log(`DIAG layoutErrors=${layoutErrors.length}, piercings=${piercingIssues.length}, crossings=${foundX.length}, orphans=${orphans.length}, comps=${components}, detours=${detours.length}`);
    for (const s of layoutErrors) console.log("  LAY:", s);
    for (const s of piercingIssues) console.log("  PRC:", s);
    for (const s of foundX) console.log("  X  :", s);
    for (const s of detours) console.log("  DET:", s);
    console.log("  NODE BBOX:", { x0, y0, x1, y1 });
    for (const n of geom.nodes) {
      const r = n._rect;
      console.log(`  N ${n.id}: [${r.x}..${r.x + r.w}, ${r.y}..${r.y + r.h}] cx=${r.cx} cy=${r.cy} w=${r.w} h=${r.h}`);
    }
    for (const a of geom.annotations) {
      console.log(`  A ${a.title}: [${a.at[0]}..${a.at[0] + a.width}, ${a.at[1]}..${a.at[1] + a.h}]`);
    }
  } else {
    if (layoutErrors.length) throw new Error(`Layout errors (${layoutErrors.length}):\n  ${layoutErrors.join("\n  ")}`);
    if (piercingIssues.length) throw new Error(`Piercing regressions (${piercingIssues.length}):\n  ${piercingIssues.join("\n  ")}`);
    if (foundX.length > 4) throw new Error(`Crossing regressions (${foundX.length} > 4):\n  ${foundX.join("\n  ")}`);
    if (orphans.length) throw new Error(`Orphan nodes: ${orphans.join(", ")}`);
    if (components !== 1) throw new Error(`Expected 1 connected web, found ${components} components`);
    if (detours.length) throw new Error(`Perimeter wire detours:\n  ${detours.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bands.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  const bookSt = loaded.buildSourceIndex([]);
  const TOUR_TINT = {
    "tour-earnshaw-inheritance": HOUSE_COLOR["house-earnshaw"],
    "tour-linton-entailment": HOUSE_COLOR["house-linton"],
    "tour-second-gen-reunion": HOUSE_COLOR["house-heathcliff"],
  };
  const routes = group.entities.tours.map((t, idx) => {
    const visits = t.stops.map((entityId) => {
      const entity = group.byId.entities.get(entityId);
      const node = nodeById.get(entityId);
      if (!entity || !node) throw new Error(`Unknown tour stop: ${entityId}`);
      return {
        id: `${t.id}/${entityId}`,
        place: node.name,
        label: entity.epithet,
        locator: entity.locator,
        note: entity.role_summary,
        refs: bookSt.refs(entity.refs),
      };
    });
    const allRefs = [...new Set(t.stops.flatMap((eid) => (group.byId.entities.get(eid) || {}).refs || []))];
    return {
      name: t.title,
      major: idx === 0 || idx === 2,
      tint: TOUR_TINT[t.id],
      note: t.note,
      stops: visits.map((v) => v.place),
      visits,
      refs: bookSt.refs(allRefs),
    };
  });

  const book01 = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.note,
    sources: bookSt.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    id: sheet.sheet_id,
    name: sheet.title,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: "wuthering-heights",
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "book-01.json"), book01);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  return {
    ...stats,
    dir,
    spec: path.join(dir, "map.json"),
    nodes: geom.nodes.length,
    unions: geom.unions.length,
    edges: geom.edges.length,
    zoom1Edges: z1Edges.length,
    hiddenEdges: hiddenEdges.length,
    crossings: foundX.length,
    piercings: piercingIssues.length,
    orphans: orphans.length,
    components,
    detours: detours.length,
    books: 1,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] || undefined;
  const res = generate(outBase);
  console.log(
    `${SHEET_ID} built: ${res.nodes} nodes, ${res.unions} unions, ${res.zoom1Edges}/${res.edges} zoom-1 edges (${res.hiddenEdges} overlay), ` +
      `${res.crossings} crossings, ${res.piercings} piercings, ${res.orphans} orphans, ${res.components} component(s), ` +
      `${res.detours} detours, ${(res.bytes / 1024).toFixed(1)} / ${(res.limit / 1024).toFixed(0)} KiB`,
  );
}

module.exports = { generate, buildGenealogy: generate };
