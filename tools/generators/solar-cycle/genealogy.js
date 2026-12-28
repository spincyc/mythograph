// Pure visual genealogy renderer for `solar-cycle-genealogy` (4 world/epoch bands across all 12 books).
// Reads 100% of houses, eras, entities, forms, unions, relationships, presets, annotations,
// vignette captions/notes, tours, and citations strictly from `sources/solar-cycle/` via `common.js`.
// Holds ONLY visual house palettes, 4 full-width horizontal band boxes, node (x, y) coordinates,
// focal anchor styling, edge routing corridors, annotation boxes, and engraved SVG masthead marks.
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
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "solar-cycle-genealogy";

// ── Visual Palettes, 4 Full-Width Horizontal Epoch/World Bands & Focal Hierarchy ──

const HOUSE_COLOR = {
  "urth-typhon": "#8f352e",
  "severian-commonwealth": "#4b3e72",
  "whorl-mainframe": "#9c6816",
  "blue-green-silkhorn": "#246e68",
};

const BAND_GEOM = {
  "urth-typhon": { left: 20, right: 1380, top: 66, bottom: 146, kind: "world" },
  "severian-commonwealth": { left: 20, right: 1380, top: 152, bottom: 400, kind: "world" },
  "whorl-mainframe": { left: 20, right: 1380, top: 406, bottom: 696, kind: "world" },
  "blue-green-silkhorn": { left: 20, right: 1380, top: 702, bottom: 900, kind: "world" },
};

const BAND_ORDER = [
  "urth-typhon",
  "severian-commonwealth",
  "whorl-mainframe",
  "blue-green-silkhorn",
];

// Schema kind mappings (non-visual source kinds -> genealogy chart schema enums)
const NODE_KIND_MAP = {
  person: "person",
  deity: "god",
  angel: "god",
  alien: "person",
  construct: "ai",
  cyborg: "composite",
  animal: "animal",
};

const NODE_KIND_OVERRIDE = {
  silkhorn: "composite",
  "apu-punchau": "clone",
  "first-severian": "paradox",
  "dr-talos": "clone",
};

const FORM_KIND_MAP = {
  name: "name",
  alias: "alias",
  title: "title",
  office: "title",
  disguise: "disguise",
  mask: "disguise",
  transformation: "transformation",
  state: "transformation",
  "true-form": "transformation",
  incarnation: "incarnation",
  aspect: "incarnation",
  monument: "alias",
  identity: "identity",
};

const EDGE_KIND_MAP = {
  service: "patronage",
  enmity: "bond",
};

// Pure typographic heading formatter: keeps sentence case while preserving proper tokens
// automatically extracted from the loaded source group (zero hardcoded literary strings).
function collectProperTokens(group) {
  const tokens = new Set();
  const addWords = (s) => {
    for (const m of String(s || "").matchAll(/[A-ZÀ-Ý][A-Za-zÀ-ÿ’'-]*/g)) {
      const base = m[0].replace(/’s$/i, "").replace(/'s$/i, "");
      if (base.length > 1) tokens.add(base);
    }
  };
  for (const e of group.entities.entities || []) addWords(e.name);
  for (const t of (group.geography && group.geography.theaters) || []) addWords(t.name);
  // Also preserve multi-word proper house names' non-generic proper roots (world/faction terms)
  for (const h of group.entities.houses || []) {
    for (const m of String(h.name || "").matchAll(/[A-ZÀ-Ý][A-Za-zÀ-ÿ’'-]*/g)) {
      if (m[0].length >= 8) tokens.add(m[0]);
    }
  }
  for (const stop of ["The", "Of", "And", "In", "On", "To", "From", "A", "An"]) {
    tokens.delete(stop);
  }
  return tokens;
}

function sentenceCaseHeading(text, properTokens) {
  const parts = String(text || "").split(/(\s+)/);
  let seenWord = false;
  return parts
    .map((part) => {
      if (!part || /^\s+$/.test(part)) return part;
      const isFirst = !seenWord;
      seenWord = true;
      if (isFirst || part === "&") return part;
      const m = part.match(/^([A-ZÀ-Ý][A-Za-zÀ-ÿ’'-]*)(.*)$/);
      if (!m) return part;
      const core = m[1].replace(/’s$/i, "").replace(/'s$/i, "");
      if (properTokens.has(core) || properTokens.has(m[1])) return part;
      return m[1].charAt(0).toLowerCase() + m[1].slice(1) + m[2];
    })
    .join("");
}
// Pure typographic card-caption fitter: enforces the 7-word display budget on card sublines
// without adding or rewriting any prose (full source prose stays in node.note).
function cardEpithet(text) {
  const s = String(text || "").trim();
  if (!s || s.split(/\s+/).length <= 7) return s;
  const cut = s.lastIndexOf(" and ");
  if (cut > 0) {
    const head = s.slice(0, cut).replace(/,\s*$/, "").trim();
    if (head.split(/\s+/).length <= 7) return head;
  }
  return s;
}

// 58 core entities across 4 full-width horizontal world/epoch bands:
//   Band 0 (urth-typhon):           1 row  (cy=110)
//   Band 1 (severian-commonwealth): 3 rows (cy=198, 282, 368)
//   Band 2 (whorl-mainframe):       4 clean tiers (cy=450, 526, 598, 666)
//   Band 3 (blue-green-silkhorn):   2 rows (cy=750, 832)
const NODE_LAYOUT = {
  // ── Band 0: Urth, Typhon & the Hierodules (8 nodes) ───────────────────────
  baldanders: { at: [98, 109], generation: 0 },
  "dr-talos": { at: [268, 109], generation: 0 },
  "father-inire": { at: [426, 109], generation: 0 },
  tzadkiel: { at: [740, 109], generation: 0 },
  "the-cumaean": { at: [880, 109], generation: 0 },
  piaton: { at: [1032, 109], generation: 0 },
  typhon: { at: [1184, 109], generation: 0, solid: true, size: 14 },
  cilinia: { at: [1312, 109], generation: 0 },

  // ── Band 1: Severian & the Commonwealth (18 nodes) ────────────────────────
  // Sub-row 1a (cy=198)
  jolenta: { at: [146, 198], generation: 1 },
  jonas: { at: [304, 198], generation: 1 },
  "old-autarch": { at: [462, 198], generation: 1 },
  dorcas: { at: [630, 198], generation: 1 },
  ouen: { at: [802, 198], generation: 1 },
  catherine: { at: [980, 198], generation: 1 },
  "apu-punchau": { at: [1152, 198], generation: 1 },
  // Sub-row 1b (cy=282)
  miles: { at: [370, 282], generation: 1 },
  "first-severian": { at: [552, 282], generation: 1 },
  severian: { at: [734, 282], generation: 1, solid: true, size: 15 },
  valeria: { at: [918, 282], generation: 1 },
  "the-conciliator": { at: [1150, 282], generation: 1 },
  // Sub-row 1c (cy=366)
  thecla: { at: [232, 366], generation: 1 },
  thea: { at: [396, 366], generation: 1 },
  vodalus: { at: [544, 366], generation: 1 },
  "little-severian": { at: [738, 366], generation: 1 },
  gunnie: { at: [920, 366], generation: 1 },
  burgundofara: { at: [1106, 366], generation: 1 },

  // ── Band 2: The Whorl & Mainframe Gods (18 nodes) ─────────────────────────
  // Tier 2a (cy=456)
  "the-outsider": { at: [114, 456], generation: 2 },
  "maytera-mint": { at: [314, 456], generation: 2 },
  kypris: { at: [478, 456], generation: 2 },
  pas: { at: [684, 456], generation: 2, solid: true, size: 14 },
  echidna: { at: [884, 456], generation: 2 },
  // Tier 2b (cy=522)
  hyacinth: { at: [478, 522], generation: 2 },
  "patera-silk": { at: [646, 522], generation: 2, solid: true, size: 15 },
  tartaros: { at: [1048, 522], generation: 2 },
  scylla: { at: [1252, 522], generation: 2 },
  // Tier 2c-upper (cy=610 left, cy=594 right)
  blood: { at: [528, 610], generation: 2 },
  "maytera-rose": { at: [712, 610], generation: 2 },
  auk: { at: [1062, 594], generation: 2 },
  chenille: { at: [1234, 594], generation: 2 },
  // Tier 2c-lower (cy=670)
  "prolocutor-quetzal": { at: [348, 670], generation: 2 },
  mucor: { at: [544, 670], generation: 2 },
  "maytera-marble": { at: [738, 670], generation: 2 },
  "corporal-hammerstone": { at: [924, 670], generation: 2 },
  "calde-tussah": { at: [1142, 670], generation: 2 },

  // ── Band 3: Blue, Green & SilkHorn (14 nodes) ─────────────────────────────
  // Sub-row 3a (cy=774)
  silkhorn: { at: [142, 774], generation: 3, solid: true, size: 15 },
  pig: { at: [314, 774], generation: 3 },
  krait: { at: [456, 774], generation: 3 },
  babbie: { at: [596, 774], generation: 3 },
  horn: { at: [734, 774], generation: 3, solid: true, size: 14 },
  nettle: { at: [866, 774], generation: 3 },
  oreb: { at: [1274, 774], generation: 3 },
  // Sub-row 3b (cy=844)
  fava: { at: [112, 844], generation: 3 },
  jahlee: { at: [316, 844], generation: 3 },
  sinew: { at: [490, 844], generation: 3 },
  hide: { at: [656, 844], generation: 3 },
  hoof: { at: [824, 844], generation: 3 },
  seawrack: { at: [1016, 844], generation: 3 },
  "the-mother": { at: [1182, 844], generation: 3 },
};

// Kuratowski-minimal zoom-gated secondary overlay edges (3 of 80 = 3.75%; 100% of structural
// edges, 100% of unions, and 20/21 cross-band edges remain visible at resting 1x zoom).
const OVERLAY_MIN_ZOOM = {
  "rel-scylla-mother-counterpart": 1.5,
  "rel-echidna-marble-possess": 1.5,
  "rel-kypris-chenille-possess": 1.5,
};

const UNION_LAYOUT = {
  "union-ouen-catherine": { y: 198, busY: 232 },
  "union-severian-valeria": { y: 282 },
  "union-vodalus-thea": { y: 366 },
  "union-pas-echidna": { y: 456, busY: 492 },
  "union-pas-kypris": { y: 456 },
  "union-silk-hyacinth": { y: 522 },
  "union-auk-chenille": { y: 594 },
  "union-marble-hammerstone": { y: 670 },
  "union-horn-nettle": { y: 774, busY: 812 },
};

// Explicit planar routing corridors (0 crossings, 0 card/annotation piercings, 0 exterior detours)
const EDGE_VIA = {
  // ── Band 0 intra-band polish ───────────────────────────────────────────────
  "rel-typhon-piaton-composite": [[1116, 109]],

  // ── Band 0 -> Band 1 bridges (kept clear of "SEVERIAN & THE COMMONWEALTH" header)
  "rel-talos-jolenta-creation": [[268, 140], [220, 140], [220, 184], [198, 184]],
  "rel-inire-jonas-split": [[404, 140], [304, 140]],
  "rel-inire-old-autarch-patron": [[426, 140], [462, 140]],
  "rel-inire-severian-patron": [[444, 140], [542, 140], [542, 232], [704, 232], [704, 260]],
  "rel-tzadkiel-severian-divine": [[732, 149], [1068, 149], [1068, 243], [774, 243]],
  "rel-tzadkiel-apu-punchau-reclone": [[750, 142], [1138, 142]],
  "rel-cumaean-apu-punchau-loop": [[880, 134], [1158, 134]],
  "rel-typhon-conciliator-counterpart": [[1174, 140], [1246, 140], [1246, 282]],

  // ── Band 0 -> Band 2 long bridges (internal right corridor, x=1278 & x=1354) ─
  "rel-typhon-pas-reclone": [[1198, 140], [1278, 140], [1278, 403], [696, 403]],
  "rel-cilinia-scylla-reclone": [[1354, 109], [1354, 522]],

  // ── Band 1 intra-band edges ────────────────────────────────────────────────
  "rel-dorcas-severian-ancestor": [[616, 232], [712, 232], [712, 258]],
  "rel-dorcas-severian-liaison": [[636, 224], [722, 224], [722, 258]],
  "rel-severian-old-autarch-sub": [[694, 260], [694, 239], [468, 239], [468, 216]],
  "rel-old-autarch-severian-memory": [[452, 216], [452, 246], [682, 246], [682, 260]],
  "rel-jonas-miles-composite": [[306, 240], [370, 240]],
  "rel-severian-miles-reinc": [[674, 318], [370, 318]],
  "rel-thecla-severian-memory": [[232, 326], [684, 326]],
  "rel-severian-vodalus-oath": [[694, 333], [544, 333]],
  "rel-severian-little-severian": [[738, 332]],
  "rel-severian-gunnie-liaison": [[762, 332], [920, 332]],
  "rel-severian-burgundofara-liaison": [[776, 326], [1106, 326]],
  "rel-gunnie-burgundofara-loop": [[1016, 366]],
  "rel-valeria-severian-sub": [[918, 258], [798, 258]],
  "rel-severian-apu-punchau-loop": [[788, 251], [1076, 251], [1076, 224], [1152, 224]],
  "rel-severian-conciliator-loop": [[796, 316], [1150, 316]],

  // ── Band 3 -> Band 1 long time-loop bridge (x=27, clear of band header text) ─
  "rel-silkhorn-severian-loop": [[27, 774], [27, 342], [134, 342], [134, 389], [626, 389], [626, 341], [704, 341]],

  // ── Band 2 intra-band edges (strictly clear of "THE WHORL & MAINFRAME GODS" header) ─
  "rel-outsider-pas-divine": [[216, 448], [216, 395], [674, 395]],
  "rel-outsider-kypris-patron": [[224, 456], [224, 401], [478, 401]],
  "rel-mint-silk-sub": [[314, 550], [588, 550]],
  "rel-outsider-silk-divine": [[140, 558], [598, 558]],
  "rel-pas-silk-eugenics": [[668, 492], [668, 500]],
  "rel-quetzal-silk-patron": [[348, 580], [628, 580]],
  "rel-blood-silk-patron": [[528, 588], [638, 588]],
  "rel-marble-rose-sub": [[712, 642]],
  "rel-rose-marble-memory": [[728, 642]],
  "rel-marble-mucor-kin": [[738, 696], [630, 696]],
  "rel-blood-mucor-adoptive": [[536, 642]],
  "rel-silk-auk-oath": [[714, 550], [978, 550], [978, 594]],
  "rel-silk-chenille-kin": [[706, 557], [964, 557], [964, 620], [1214, 620]],
  "rel-tussah-silk-adoptive": [[1132, 627], [948, 627], [948, 564], [698, 564]],
  "rel-silk-tussah-sub": [[690, 571], [932, 571], [932, 634], [1114, 634]],
  "rel-tussah-chenille-bio": [[1158, 628], [1234, 628]],
  "rel-tartaros-auk-possess": [[1054, 558]],
  "rel-scylla-chenille-possess": [[1244, 558]],
  // Zoom-gated secondary overlay corridors (100% card-clearance across all zooms)
  "rel-kypris-chenille-possess": [[508, 488], [1152, 488], [1152, 594]],
  "rel-scylla-mother-counterpart": [[1318, 558], [1318, 724], [1182, 724]],

  // ── Band 2 -> Band 3 bridges (clear of "BLUE, GREEN & SILKHORN" header) ────
  "rel-outsider-silkhorn-divine": [[116, 692], [198, 692], [198, 738], [174, 738]],
  "rel-silk-silkhorn-composite": [[608, 565], [212, 565], [212, 744], [192, 744]],
  "rel-silk-pig-possess": [[618, 572], [250, 572], [250, 736], [314, 736]],
  "rel-quetzal-krait-counterpart": [[348, 736], [456, 736]],
  "rel-mucor-babbie-patron": [[588, 736], [596, 736]],
  "rel-mucor-horn-possess": [[608, 736], [712, 736]],
  "rel-silk-oreb-bond": [[682, 578], [828, 578], [828, 638], [1038, 638], [1038, 691], [1262, 691]],
  "rel-silk-horn-patron": [[674, 585], [818, 585], [818, 645], [1026, 645], [1026, 697], [730, 697]],
  "rel-scylla-oreb-possess": [[1346, 522], [1346, 774]],

  // ── Band 3 intra-band edges ────────────────────────────────────────────────
  "rel-horn-krait-adoptive": [[712, 801], [472, 801]],
  "rel-sinew-jahlee-imprint": [[432, 844], [386, 844]],
  "rel-jahlee-krait-parent": [[328, 812], [438, 812]],
  "rel-silkhorn-jahlee-adoptive": [[224, 796], [224, 812], [302, 812]],
  "rel-silkhorn-fava-oath": [[112, 810]],
  "rel-horn-seawrack-liaison": [[754, 732], [1016, 732]],
  "rel-horn-silkhorn-composite": [[766, 740], [924, 740], [924, 880], [206, 880], [206, 796]],
  "rel-silkhorn-hide-foster": [[218, 796], [218, 868], [656, 868]],
  "rel-silkhorn-hoof-foster": [[212, 796], [212, 874], [824, 874]],
  "rel-silkhorn-seawrack-bond": [[200, 796], [200, 886], [1016, 886]],
  "rel-silkhorn-oreb-bond": [[194, 796], [194, 893], [1274, 893]],
};

const ANNOTATION_LAYOUT = {
  "ann-non-collapse": { at: [48, 244], width: 226 },
  "ann-tussah-blood-lineage": { at: [974, 428], width: 274 },
};

const PRESET_MODE = {
  "all-solar-cycle": { mode: "atlas" },
  "blue-green-silkhorn-panel": { mode: "panel", panelId: "blue-green-silkhorn" },
  "severian-identity-web": { mode: "panel", panelId: "severian-commonwealth" },
  "typhon-pas-mainframe": { mode: "panel", panelId: "whorl-mainframe" },
};

// Engraved SVG masthead vignettes flanking the center cartouche [700, 38].
function buildVignetteMarks(slot, titleText, subtitleText) {
  if (slot === "left") {
    return [
      { path: "M30 18 L24 22 L24 52 L30 56", stroke: "trim", weight: 0.85 },
      { path: "M128 18 L134 22 L134 52 L128 56", stroke: "trim", weight: 0.85 },
      { path: "M58 17 L58 22 M58 52 L58 57 M38 37 L43 37 M73 37 L78 37", stroke: "#9c6816", weight: 1.15 },
      { path: "M44 23 L47.5 26.5 M68.5 47.5 L72 51 M72 23 L68.5 26.5 M47.5 47.5 L44 51", stroke: "#8f352e", weight: 0.95 },
      { path: "M46 37 C46 30.4 51.4 25 58 25 C64.6 25 70 30.4 70 37 C70 43.6 64.6 49 58 49 C51.4 49 46 43.6 46 37 Z", fill: "#9c6816", stroke: "pen", weight: 1.0 },
      { path: "M50.5 37 C50.5 32.9 53.9 29.5 58 29.5 C62.1 29.5 65.5 32.9 65.5 37 C65.5 41.1 62.1 44.5 58 44.5 C53.9 44.5 50.5 41.1 50.5 37 Z", fill: "paper", stroke: "pen", weight: 0.95 },
      { path: "M55.5 37 C55.5 35.6 56.6 34.5 58 34.5 C59.4 34.5 60.5 35.6 60.5 37 C60.5 38.4 59.4 39.5 58 39.5 C56.6 39.5 55.5 38.4 55.5 37 Z", fill: "pen", stroke: "pen", weight: 0.4 },
      { path: "M84 21 L84 53", stroke: "trim", weight: 0.7, dash: [2, 2] },
      { path: "M102 19 L110 19 L109 42 L103 42 Z", fill: "paper", stroke: "pen", weight: 1.05 },
      { path: "M106 21 L106 41", stroke: "#4b3e72", weight: 1.15 },
      { path: "M94 42 L118 42 L116 44.6 L96 44.6 Z", fill: "#4b3e72", stroke: "pen", weight: 0.85 },
      { path: "M104.2 44.6 L107.8 44.6 L107.4 52 L104.6 52 Z", fill: "#8f352e", stroke: "pen", weight: 0.75 },
      { path: "M103.5 53.5 C103.5 52.1 104.6 51 106 51 C107.4 51 108.5 52.1 108.5 53.5 C108.5 54.9 107.4 56 106 56 C104.6 56 103.5 54.9 103.5 53.5 Z", fill: "#9c6816", stroke: "pen", weight: 0.75 },
      { text: titleText, at: [298, 33], size: 13, fill: "pen", spacing: 0.45 },
      { text: subtitleText, at: [298, 50], size: 11, italic: true, fill: "trim" },
    ];
  }
  return [
    { path: "M1270 18 L1264 22 L1264 52 L1270 56", stroke: "trim", weight: 0.85 },
    { path: "M1368 18 L1374 22 L1374 52 L1368 56", stroke: "trim", weight: 0.85 },
    { path: "M1278 46 Q1319 14 1360 46", stroke: "trim", weight: 0.75, dash: [2.5, 2] },
    { path: "M1298 22 L1340 22 C1343 22 1345 25 1345 28 C1345 31 1343 34 1340 34 L1298 34 C1295 34 1293 31 1293 28 C1293 25 1295 22 1298 22 Z", fill: "paper", stroke: "pen", weight: 1.0 },
    { path: "M1298 22 C1301 22 1303 25 1303 28 C1303 31 1301 34 1298 34", stroke: "trim", weight: 0.8 },
    { path: "M1302 28 L1342 28", stroke: "#9c6816", weight: 1.55 },
    { path: "M1310 22.5 L1310 33.5 M1322 22.5 L1322 33.5 M1334 22.5 L1334 33.5", stroke: "trim", weight: 0.55 },
    { path: "M1284 46 C1284 41.3 1287.8 37.5 1292.5 37.5 C1297.2 37.5 1301 41.3 1301 46 C1301 50.7 1297.2 54.5 1292.5 54.5 C1287.8 54.5 1284 50.7 1284 46 Z", fill: "#246e68", stroke: "pen", weight: 0.95 },
    { path: "M1286 46 Q1292.5 43 1299 46", stroke: "paper", weight: 0.75 },
    { path: "M1337 46 C1337 41.3 1340.8 37.5 1345.5 37.5 C1350.2 37.5 1354 41.3 1354 46 C1354 50.7 1350.2 54.5 1345.5 54.5 C1340.8 54.5 1337 50.7 1337 46 Z", fill: "#2c7250", stroke: "pen", weight: 0.95 },
    { path: "M1339 45 Q1345.5 49 1352 45", stroke: "paper", weight: 0.75 },
    { path: "M1303 46 L1335 46", stroke: "pen", weight: 0.85, dash: [2, 2] },
    { text: titleText, at: [1102, 33], size: 13, fill: "pen", spacing: 0.45 },
    { text: subtitleText, at: [1102, 50], size: 11, italic: true, fill: "trim" },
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
  const properTokens = collectProperTokens(group);
  const manifestSheet = (group.manifest.sheets || []).find((s) => s.sheet_id === SHEET_ID);

  const scopedHouses = scopeFilter(group.entities.houses, sheet.scope.house_ids);
  const houses = scopedHouses.map((h) => ({
    id: h.id,
    name: sentenceCaseHeading(h.name, properTokens).replace(/\bMainframe Gods\b/g, "Mainframe gods"),
    color: HOUSE_COLOR[h.id],
    note: h.note,
  }));

  const bandSpecs = BAND_ORDER.map((hid) => {
    const h = group.byId.houses.get(hid);
    return {
      id: h.id,
      label: sentenceCaseHeading(h.name, properTokens).replace(/\bMainframe Gods\b/g, "Mainframe gods"),
      ...BAND_GEOM[hid],
    };
  });

  const scopedEras = scopeFilter(group.entities.eras, sheet.scope.era_ids);
  const eraOrderById = new Map(scopedEras.map((er, idx) => [er.id, idx]));
  const eraLabelById = new Map(scopedEras.map((er) => [er.id, er.label]));

  const entitySet = new Set(sheet.scope.entity_ids);
  const scopedEntities = scopeFilter(group.entities.entities, sheet.scope.entity_ids);
  const rawNodes = scopedEntities.map((e) => {
    const lay = NODE_LAYOUT[e.id];
    if (!lay) throw new Error(`Missing NODE_LAYOUT for entity "${e.id}"`);
    const nodeKind = NODE_KIND_OVERRIDE[e.id] || NODE_KIND_MAP[e.kind] || "person";
    return {
      id: e.id,
      name: e.name,
      epithet: cardEpithet(e.epithet),
      kind: nodeKind,
      ...(e.certainty !== "canonical" ? { status: e.certainty } : {}),
      house: e.house_id,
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
              ...(f.era_id || f.period ? { era: eraLabelById.get(f.era_id) || f.period } : {}),
              ...(eraOrderById.has(f.era_id) ? { eraOrder: eraOrderById.get(f.era_id) } : {}),
              refs: st.refs(f.refs),
              context: f.context,
            })),
          }
        : {}),
      era: eraLabelById.get(e.era_id) || e.period,
      eraOrder: eraOrderById.get(e.era_id),
      generation: lay.generation,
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
    const b = bandSpecs[n.generation];
    if (r.x < b.left + 4 || r.x + r.w > b.right - 4 || r.y < b.top + 20 || r.y + r.h > b.bottom - 4) {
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

  const unions = scopeFilter(group.entities.unions, sheet.scope.union_ids).map((u) => {
    const lay = UNION_LAYOUT[u.id];
    if (!lay) throw new Error(`Missing UNION_LAYOUT for union "${u.id}"`);
    const kids = (u.child_ids || []).filter((cid) => entitySet.has(cid));
    return {
      id: u.id,
      kind: u.kind,
      certainty: u.certainty || "canonical",
      partners: u.partner_ids,
      ...(kids.length ? { children: kids } : {}),
      at: [midX(u.partner_ids[0], u.partner_ids[1]), lay.y],
      ...(lay.busY !== undefined ? { busY: lay.busY } : {}),
      note: u.note,
    };
  });

  const scopedRels = scopeFilter(group.entities.relationships, sheet.scope.relationship_ids);
  const edges = scopedRels.map((r) => {
    const nFrom = nodeById.get(r.from_id);
    const nTo = nodeById.get(r.to_id);
    if (!nFrom || !nTo) throw new Error(`Unknown edge endpoint: ${r.from_id} -> ${r.to_id}`);
    const route = EDGE_VIA[r.id];
    const via = Array.isArray(route) ? route : route && route.via;
    const curve = route && !Array.isArray(route) ? route.curve : undefined;
    const minZoom = OVERLAY_MIN_ZOOM[r.id];
    return {
      from: r.from_id,
      to: r.to_id,
      kind: EDGE_KIND_MAP[r.kind] || r.kind,
      certainty: r.certainty || "canonical",
      layer: r.layer === "structural" ? "structural" : "overlay",
      ...(minZoom ? { minZoom } : {}),
      ...(via ? { via } : {}),
      ...(curve !== undefined ? { curve } : {}),
      label: r.label,
      note: r.note,
    };
  });

  const dynEras = scopedEras.map((er, idx) => ({
    id: er.id,
    order: idx,
    label: er.label,
    dates: er.dates,
    note: er.note,
  }));

  const dynPresets = sheet.presets.map((p) => {
    const pm = PRESET_MODE[p.id] || { mode: "atlas" };
    return {
      id: p.id,
      label: p.label,
      mode: pm.mode,
      ...(pm.panelId ? { panelId: pm.panelId } : {}),
      note: p.note,
    };
  });

  const annotations = sheet.annotations.map((a) => {
    const lay = ANNOTATION_LAYOUT[a.id];
    if (!lay) throw new Error(`Missing ANNOTATION_LAYOUT for "${a.id}"`);
    return {
      at: lay.at,
      width: lay.width,
      kind: "note",
      title: sentenceCaseHeading(a.title, properTokens),
      text: a.note,
    };
  });

  const leftEra = scopedEras[1];
  const rightEra = scopedEras[3];
  const vignettes = [
    {
      name: leftEra.label,
      note: leftEra.note,
      locator: leftEra.locator,
      refs: st.refs(leftEra.refs),
      marks: buildVignetteMarks("left", leftEra.label, leftEra.dates),
    },
    {
      name: rightEra.label,
      note: rightEra.note,
      locator: rightEra.locator,
      refs: st.refs(rightEra.refs),
      marks: buildVignetteMarks("right", rightEra.label, rightEra.dates),
    },
  ];

  const geography = {
    chart: "genealogy",
    subtitle: (manifestSheet && manifestSheet.name) || sheet.name,
    cartouche: [700, 38],
    note: sheet.note,
    sources: st.list,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    annotations,
    keyLabels: sheet.key_labels,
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
        piercingIssues.push(`Card piercing: ${e.from}->${e.to} pierces ${n.id}`);
      }
    }
    if ((e.minZoom ?? 1) <= 1) {
      for (const a of geom.annotations) {
        if (passage(e.pts, [a.at[0] - 2, a.at[1] - 2, a.at[0] + a.width + 2, a.at[1] + a.h + 2]) >= 1) {
          piercingIssues.push(`Annotation piercing: ${e.from}->${e.to} hits "${a.title}"`);
        }
      }
    }
  }
  for (const u of geom.unions) {
    const own = new Set([...u.partnerNodes, ...u.childNodes].map((n) => n.id));
    for (const seg of [...u.partnerSegs, ...u.childSegs]) {
      for (const n of geom.nodes) {
        if (own.has(n.id)) continue;
        const r = n._rect;
        if (passage(seg.pts, [r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3]) >= 1) {
          piercingIssues.push(`Union piercing: union:${u.id} pierces ${n.id}`);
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

  if (process.env.SOLAR_GENE_DIAG) {
    console.log(`DIAG layoutErrors=${layoutErrors.length}, piercings=${piercingIssues.length}, crossings=${foundX.length}, orphans=${orphans.length}, comps=${components}, detours=${detours.length}`);
    for (const s of layoutErrors) console.log("  LAY:", s);
    for (const s of piercingIssues) console.log("  PRC:", s);
    for (const s of foundX) console.log("  X  :", s);
    for (const s of detours) console.log("  DET:", s);
  } else {
    if (layoutErrors.length) throw new Error(`Layout errors (${layoutErrors.length}):\n  ${layoutErrors.join("\n  ")}`);
    if (piercingIssues.length) throw new Error(`Piercing regressions (${piercingIssues.length}):\n  ${piercingIssues.join("\n  ")}`);
    if (foundX.length) throw new Error(`Crossing regressions (${foundX.length}):\n  ${foundX.join("\n  ")}`);
    if (orphans.length) throw new Error(`Orphan nodes: ${orphans.join(", ")}`);
    if (components !== 1) throw new Error(`Expected 1 connected web, found ${components} components`);
    if (detours.length) throw new Error(`Perimeter wire detours:\n  ${detours.join("\n  ")}`);
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  // Curated companion lineage tours from sources/solar-cycle/entities.json
  const bookSt = loaded.buildSourceIndex([]);
  const TOUR_TINT = {
    "tour-arc1-severian": "#4b3e72",
    "tour-arc2-whorl": "#9c6816",
    "tour-arc3-short-sun": "#246e68",
    "tour-cross-cycle-bridge": "#8f352e",
  };
  const routes = sheetTours(group, SHEET_ID).map((t, idx) => {
    const visits = t.stops.map((step) => {
      const node = nodeById.get(step.entity_id);
      if (!node) throw new Error(`Unknown tour stop target_id: ${step.entity_id}`);
      return {
        id: `${t.id}/${step.id}`,
        place: node.name,
        label: step.label,
        locator: step.locator,
        note: step.note,
        refs: bookSt.refs(step.refs),
      };
    });
    const allRefs = [...new Set(t.stops.flatMap((step) => step.refs || []))];
    return {
      name: t.name,
      major: idx === 0 || idx === 3,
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
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["lineages.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book01] });
  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  writeCompactJSON(path.join(dir, "lineages.json"), book01);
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
