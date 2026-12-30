#!/usr/bin/env node
// Canonical standard-3 Tier 4 structural museum-print board renderer for malazan-cosmology
// ("Holds, Warrens & the Azath", chart: "diagram", archetype: "board", canon_only: true).
// Reads 100% of literary facts (all 36 scoped systems_and_motifs, all 29 scoped th-realms places,
// 77 primary citations, realm chronology events, and 11 volume guides) strictly from sources/malazan/
// via ./common.js and tools/kit/source.js.
// Byte-idempotent: running twice produces identical bytes.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const engine = require("../../../engine/board");
const boardRender = require("../../../atlas/render/diagram-15-board");
const { meaning, misprints } = require("../../kit/board");
const { emblemMarks } = require("../../kit/emblems");
const { weigh } = require("../../kit/write");
const { sheetWords, tagSheet } = require("../../kit/source");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  buildSourceIndex,
  outBase,
  writeCompactJSON,
  writeStage,
  curly,
} = require("./common");

const SHEET_ID = "malazan-cosmology";

const ROUTE_TINTS = [
  "#9a2d22", "#235480", "#1b5f5c", "#6a4e08", "#623878", "#36602f",
  "#874009", "#8e3156", "#235480", "#9a2d22", "#6a4e08",
];

function splitSentences(text) {
  return String(text || "").trim().split(/(?<=[.!?])\s+/).filter(Boolean);
}

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length;
}

// Merge primary system_id and paired place_id notes strictly using complete verbatim sentences
// from sources/malazan/ while keeping total prose <= 44 words.
function mergeNotes(primaryText, secondaryText, maxWords = 44) {
  const seen = new Set();
  const norm = (s) => s.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  const out = [];
  let words = 0;
  for (const src of [primaryText, secondaryText]) {
    for (const sent of splitSentences(src)) {
      const k = norm(sent);
      if (!k || seen.has(k)) continue;
      const w = wordCount(sent);
      if (out.length && words + w > maxWords) continue;
      seen.add(k);
      out.push(sent);
      words += w;
    }
  }
  return out.join(" ");
}

function mergeLocators(...locs) {
  const parts = [];
  const seen = new Set();
  for (const loc of locs) {
    for (const seg of String(loc || "").split(/\s*;\s*/).filter(Boolean)) {
      if (!seen.has(seg)) {
        seen.add(seg);
        parts.push(seg);
      }
    }
  }
  return parts.join("; ");
}

function buildMarks(group, sheet, say, src) {
  const sysById = group.byId.systems_and_motifs;
  const plcById = group.byId.places;
  const placedSys = new Set();
  const placedPlc = new Set();

  // Build one opened card backed by a system_id, an optional paired place_id, or a standalone place_id.
  // Cards intentionally omit `tint`/`means` so every card renders with an opaque neutral paper fill
  // (pure solid #ffffff white in monochrome Ink, warm ivory in Parchment, crisp slate in Relief)
  // while stratum washes and heraldic Ink rulings stay strictly on the enclosing stratum bands.
  const card = ({ id, sysId, placeId, box, title, text, size = 14.8, weight = 1.2 }) => {
    const sys = sysId ? sysById.get(sysId) : null;
    const plc = placeId ? plcById.get(placeId) : null;
    if (sysId && !sys) throw new Error(`${SHEET_ID}: unknown system_id "${sysId}"`);
    if (placeId && !plc) throw new Error(`${SHEET_ID}: unknown place_id "${placeId}"`);
    if (sysId) placedSys.add(sysId);
    if (placeId) placedPlc.add(placeId);

    const cardId = id || sysId || placeId;
    const cardTitle = title || (sys ? sys.name : plc.name);
    const note = sys && plc
      ? mergeNotes(sys.textual_mechanics, plc.note, 44)
      : sys
        ? sys.textual_mechanics
        : plc.note;
    const locator = mergeLocators(sys?.locator, plc?.locator);
    const refs = src.refs([...new Set([...(sys?.refs || []), ...(plc?.refs || [])])]);

    return {
      mark: "card",
      id: cardId,
      name: cardTitle,
      title: cardTitle,
      text,
      box,
      shape: "box",
      size,
      weight,
      note,
      locator,
      refs,
    };
  };

  // Layout geometry on the 1400 x 960 archival grid (18u+ clear of 12u inner rule & corner ornaments).
  const marks = [];

  // ── 1. FRAMED ARCHITECTURAL BANDS (6 distinct strata, drawn first behind opaque cards & ties) ──
  // Top-Left: Archival Key Panel (x=64..496, y=32..160 — clear of top-left corner flourish)
  marks.push({
    mark: "band",
    box: [64, 32, 432, 128],
    tint: "ink",
    line: "solid",
    weight: 0.9,
  });

  // Top-Right: Band 0 — Primordial Law & Vitr (x=904..1336, y=32..160 — clear of top-right flourish)
  marks.push({
    mark: "band",
    id: "stratum-primordial",
    box: [904, 32, 432, 128],
    label: say("band-primordial"),
    side: "top",
    anchor: "start",
    means: "hold",
    line: "solid",
    weight: 1.05,
    size: 13.5,
  });

  // Middle-Left: Band I — Elder Holds & Tiles (x=28..294, y=186..494 — symmetrical 18u air under cartouche)
  marks.push({
    mark: "band",
    id: "stratum-holds",
    box: [28, 186, 266, 308],
    label: say("band-holds"),
    side: "top",
    anchor: "start",
    means: "hold",
    line: "solid",
    weight: 1.15,
    size: 14.0,
  });

  // Middle-Right: Band II — Elder Warrens & Shattered Realms (x=308..1372, y=186..494)
  marks.push({
    mark: "band",
    id: "stratum-elder",
    box: [308, 186, 1064, 308],
    label: say("band-elder"),
    side: "top",
    anchor: "start",
    means: "elder",
    line: "solid",
    weight: 1.15,
    size: 14.0,
  });

  // Lower-Left Upper: Band IV-A — Azath & Order (x=28..574, y=522..696 — independent blue stratum)
  marks.push({
    mark: "band",
    id: "stratum-order",
    box: [28, 522, 546, 174],
    label: say("band-counter"),
    side: "top",
    anchor: "start",
    means: "order",
    line: "solid",
    weight: 1.15,
    size: 14.0,
  });

  // Lower-Left Lower: Band IV-B — Chaos & Otataral Negation (x=28..574, y=712..900 — independent red stratum, 16u open gutter)
  marks.push({
    mark: "band",
    id: "stratum-negation",
    box: [28, 712, 546, 188],
    label: say("band-negation"),
    side: "top",
    anchor: "start",
    means: "negation",
    line: "solid",
    weight: 1.15,
    size: 14.0,
  });

  // Lower-Right: Band III — K’rul’s Human Paths (x=590..1372, y=522..900 — aligned top & bottom, clear of corner filigree)
  marks.push({
    mark: "band",
    id: "stratum-human",
    box: [590, 522, 782, 378],
    label: say("band-human"),
    side: "top",
    anchor: "start",
    means: "human",
    line: "solid",
    weight: 1.15,
    size: 14.0,
  });

  // Subtle architectural divider rules exclusively separating the 3 thematic rows inside K’rul’s human paths
  marks.push(
    { mark: "rule", points: [[604, 663], [1358, 663]], tint: "ink", line: "dotted", weight: 0.9 },
    { mark: "rule", points: [[604, 775], [1358, 775]], tint: "ink", line: "dotted", weight: 0.9 },
  );

  // Subtle engraved header emblems in neutral ink (19-22u, seated cleanly in upper-right header margins with clear daylight)
  marks.push(
    ...emblemMarks("scales", { at: [1316, 49], size: 20, tint: "ink" }),
    ...emblemMarks("stag", { at: [274, 201], size: 20, tint: "ink" }),
    ...emblemMarks("dragon", { at: [1352, 201], size: 22, tint: "ink" }),
    ...emblemMarks("tower", { at: [554, 536], size: 19, tint: "ink" }),
    ...emblemMarks("comet", { at: [554, 727], size: 20, tint: "ink" }),
    ...emblemMarks("flame", { at: [1352, 539], size: 22, tint: "ink" }),
  );

  // ── 2. ARCHIVAL KEY (Top-Left Band, balanced 2 x 4 grid = 8 entries, 100% honest mark encoding) ──
  marks.push({
    mark: "key",
    at: [76, 41],
    title: say("key-title"),
    columns: 2,
    width: 208,
    size: 12.6,
    items: [
      { text: say("key-hold"), means: "hold", tint: "gold" },
      { text: say("key-elder"), means: "elder", tint: "violet" },
      { text: say("key-human"), means: "human", tint: "teal" },
      { text: say("key-order"), means: "order", tint: "blue" },
      { text: say("key-negation"), means: "negation", tint: "red" },
      { text: say("key-divider"), tint: "ink", line: "dotted" },
      { text: say("key-branch"), means: "branch", tint: "teal", line: "solid", arrow: true },
      { text: say("key-ward"), means: "resistance", tint: "red", line: "dashed", arrow: true },
    ],
  });

  // ── 3. BAND 0 — PRIMORDIAL LAW & VITR (2 cards, x=916..1324, y=68..144) ──
  marks.push(
    card({
      sysId: "azathanai-2",
      box: [916, 68, 198, 76],
      text: say("card-azathanai"),
      size: 15.0,
    }),
    card({
      placeId: "sea-of-vitr",
      box: [1126, 68, 198, 76],
      text: say("card-vitr"),
      size: 15.0,
    }),
  );

  // ── 4. BAND I — ELDER HOLDS & TILES (4 cards, x=42..280, y=218..482) ──
  marks.push(
    card({
      sysId: "beast-hold-3",
      placeId: "beast-hold",
      box: [42, 218, 238, 62],
      title: say("title-beast-hold"),
      text: say("card-beast-hold"),
      size: 15.0,
    }),
    card({
      sysId: "empty-hold-3",
      placeId: "empty-hold-2",
      box: [42, 290, 238, 56],
      title: say("title-empty-hold"),
      text: say("card-empty-hold"),
      size: 15.0,
    }),
    card({
      sysId: "tiles-2",
      box: [42, 356, 238, 54],
      title: say("title-tiles"),
      text: say("card-tiles"),
      size: 15.0,
    }),
    card({
      sysId: "hold-of-the-azath-2",
      placeId: "hold-of-the-azath",
      box: [42, 420, 238, 62],
      title: say("title-hold-azath"),
      text: say("card-hold-azath"),
      size: 15.0,
    }),
  );

  // ── 5. BAND II — ELDER WARRENS & SHATTERED REALMS (15 cards in 5 cols x 3 rows) ──
  // 5 columns: x = 322, 534, 746, 958, 1170 (w = 188, gap = 24)
  // Row A (y=218..284, h=66): Ritual of Tellann, Omtose Phellack, Starvald Demelain, Kurald Galain, Kaschan
  // Row B (y=310..374, h=64): Tellann, Refugium, Sealed gate, Realm within Dragnipur, Kurald Liosan
  // Row C (y=402..476, h=74): Akhrast Korvalain, Nascent, Kurald Emurlahn, Warren of Shadow, Kurald Thyrllan
  const colX = [322, 534, 746, 958, 1170];
  const cw = 188;

  marks.push(
    // Row A (h=66, 5 cards)
    card({
      sysId: "ritual-of-tellann",
      box: [colX[0], 218, cw, 66],
      text: say("card-ritual-tellann"),
      size: 14.8,
    }),
    card({
      sysId: "omtose-phellack-2",
      placeId: "omtose-phellack",
      box: [colX[1], 218, cw, 66],
      text: say("card-omtose"),
      size: 15.0,
    }),
    card({
      sysId: "starvald-demelain-2",
      placeId: "starvald-demelain",
      box: [colX[2], 218, cw, 66],
      text: say("card-starvald"),
      size: 15.0,
    }),
    card({
      sysId: "kurald-galain-2",
      placeId: "kurald-galain",
      box: [colX[3], 218, cw, 66],
      text: say("card-galain"),
      size: 15.0,
    }),
    card({
      sysId: "kaschan-magic",
      placeId: "kaschan-warren",
      box: [colX[4], 218, cw, 66],
      title: say("title-kaschan"),
      text: say("card-kaschan"),
      size: 15.0,
    }),

    // Row B (h=64, 5 cards)
    card({
      sysId: "tellann-2",
      placeId: "tellann",
      box: [colX[0], 310, cw, 64],
      text: say("card-tellann"),
      size: 15.0,
    }),
    card({
      placeId: "refugium",
      box: [colX[1], 310, cw, 64],
      text: say("card-refugium"),
      size: 15.0,
    }),
    card({
      sysId: "sealed-gate",
      box: [colX[2], 310, cw, 64],
      title: say("title-sealed-gate"),
      text: say("card-sealed-gate"),
      size: 14.6,
    }),
    card({
      placeId: "dragnipur-realm",
      box: [colX[3], 310, cw, 64],
      text: say("card-dragnipur"),
      size: 14.6,
    }),
    card({
      sysId: "kurald-liosan-2",
      box: [colX[4], 310, cw, 64],
      text: say("card-liosan"),
      size: 15.0,
    }),

    // Row C (h=74, 5 cards — Kurald Emurlahn centered at Col 2 directly flanking Nascent & Warren of Shadow)
    card({
      sysId: "azath-and-akhrast-korvalain",
      placeId: "akhrast-korvalain",
      box: [colX[0], 402, cw, 74],
      title: say("title-akhrast"),
      text: say("card-akhrast"),
      size: 15.0,
    }),
    card({
      placeId: "nascent",
      box: [colX[1], 402, cw, 74],
      text: say("card-nascent"),
      size: 15.0,
    }),
    card({
      sysId: "kurald-emurlahn-2",
      placeId: "kurald-emurlahn",
      box: [colX[2], 402, cw, 74],
      text: say("card-emurlahn"),
      size: 15.0,
    }),
    card({
      placeId: "shadowthrones-realm",
      box: [colX[3], 402, cw, 74],
      text: say("card-shadow-realm"),
      size: 15.0,
    }),
    card({
      sysId: "kurald-thyrllan",
      placeId: "kurald-liosan",
      box: [colX[4], 402, cw, 74],
      title: say("title-thyrllan"),
      text: say("card-thyrllan"),
      size: 15.0,
    }),
  );

  // ── 6. BAND III — K’RUL’S HUMAN PATHS (12 cards in 4 cols x 3 stratified rows) ──
  // 4 columns: x = 604, 796, 988, 1180 (w = 178, gap = 14)
  const hColX = [604, 796, 988, 1180];
  const hw = 178;

  // Crisp left-aligned stratum sub-captions (all <= 785 so descending arrows at x=855, 1077, 1269 stay 100% clear)
  marks.push(
    { mark: "text", at: [604, 563], text: say("sub-human-1"), style: "caption", anchor: "start", size: 12.6 },
    { mark: "text", at: [604, 679], text: say("sub-human-2"), style: "caption", anchor: "start", size: 12.6 },
    { mark: "text", at: [604, 791], text: say("sub-human-3"), style: "caption", anchor: "start", size: 12.6 },
  );

  marks.push(
    // Row 1 (y=574..650, h=76, 4 cards)
    card({
      sysId: "telas-2",
      placeId: "telas",
      box: [hColX[0], 574, hw, 76],
      text: say("card-telas"),
      size: 15.0,
    }),
    card({
      sysId: "meanas-2",
      box: [hColX[1], 574, hw, 76],
      text: say("card-meanas"),
      size: 15.0,
    }),
    card({
      sysId: "rashan-2",
      placeId: "rashan",
      box: [hColX[2], 574, hw, 76],
      text: say("card-rashan"),
      size: 15.0,
    }),
    card({
      sysId: "thyr-2",
      placeId: "thyr",
      box: [hColX[3], 574, hw, 76],
      text: say("card-thyr"),
      size: 15.0,
    }),

    // Row 2 (y=690..762, h=72, 4 cards)
    card({
      sysId: "denul-healing",
      placeId: "denul",
      box: [hColX[0], 690, hw, 72],
      title: say("title-denul"),
      text: say("card-denul"),
      size: 15.0,
    }),
    card({
      sysId: "ruse-2",
      placeId: "ruse",
      box: [hColX[1], 690, hw, 72],
      text: say("card-ruse"),
      size: 15.0,
    }),
    card({
      sysId: "serc-2",
      placeId: "serc",
      box: [hColX[2], 690, hw, 72],
      text: say("card-serc"),
      size: 15.0,
    }),
    card({
      sysId: "mockra",
      placeId: "mockra-warren",
      box: [hColX[3], 690, hw, 72],
      text: say("card-mockra"),
      size: 15.0,
    }),

    // Row 3 (y=802..884, h=82, 4 cards)
    card({
      sysId: "driss-3",
      placeId: "driss-2",
      box: [hColX[0], 802, hw, 82],
      text: say("card-driss"),
      size: 15.0,
    }),
    card({
      sysId: "tennes-2",
      placeId: "tennes",
      box: [hColX[1], 802, hw, 82],
      text: say("card-tennes"),
      size: 15.0,
    }),
    card({
      sysId: "hoods-path",
      placeId: "hoods-path",
      box: [hColX[2], 802, hw, 82],
      text: say("card-hood"),
      size: 15.0,
    }),
    card({
      sysId: "imperial-warren-2",
      placeId: "imperial-warren",
      box: [hColX[3], 802, hw, 82],
      title: say("title-imperial"),
      text: say("card-imperial"),
      size: 15.0,
    }),
  );

  // ── 7. BAND IV-A — AZATH & ORDER (6 cards, 3 cols x 2 rows) ──
  // 3 columns x = 42, 223, 404 (w = 156, gap = 25 -> crisp horizontal links!)
  const cColX = [42, 223, 404];
  const cw3 = 156;

  marks.push(
    // Row 1 — Azath Containment (y=552..614, h=62, clear air below header tower emblem)
    card({
      placeId: "warren-of-the-azath",
      box: [cColX[0], 552, cw3, 62],
      title: say("title-azath-warren"),
      text: say("card-azath-warren"),
      size: 14.5,
    }),
    card({
      sysId: "self-risen-prison",
      box: [cColX[1], 552, cw3, 62],
      title: say("title-self-risen"),
      text: say("card-self-risen"),
      size: 14.8,
    }),
    card({
      sysId: "deadhouse-2",
      box: [cColX[2], 552, cw3, 62],
      title: say("title-deadhouse"),
      text: say("card-deadhouse"),
      size: 14.8,
    }),

    // Row 2 — Deck of Dragons & Soletaken (y=624..686, h=62)
    card({
      sysId: "deck-of-dragons-readings",
      box: [cColX[0], 624, cw3, 62],
      text: say("card-deck"),
      size: 14.5,
    }),
    card({
      sysId: "path-of-the-soletaken",
      box: [cColX[1], 624, cw3, 62],
      text: say("card-soletaken"),
      size: 14.5,
    }),
    card({
      sysId: "divers-and-soletaken-wounds",
      box: [cColX[2], 624, cw3, 62],
      title: say("title-divers-wounds"),
      text: say("card-divers-wounds"),
      size: 14.5,
    }),
  );

  // ── 8. BAND IV-B — CHAOS & OTATARAL NEGATION (4 cards in 2 horizontal pairs, independent red stratum) ──
  // Left x=42..286 (w=244), Right x=316..560 (w=244), 30u horizontal gap for crisp dashed red arrows
  marks.push(
    // Row 3 — Chaos pair (y=744..806, h=62)
    card({
      sysId: "looking-upon-chaos",
      box: [42, 744, 244, 62],
      text: say("card-looking-chaos"),
      size: 15.0,
    }),
    card({
      placeId: "chaos-14",
      box: [316, 744, 244, 62],
      text: say("card-chaos-spar"),
      size: 15.0,
    }),

    // Row 4 — Otataral pair (y=824..888, h=64)
    card({
      sysId: "otataral-ore-2",
      box: [42, 824, 244, 64],
      text: say("card-otataral"),
      size: 15.0,
    }),
    card({
      sysId: "korabas-2",
      box: [316, 824, 244, 64],
      title: say("title-korabas"),
      text: say("card-korabas"),
      size: 15.0,
    }),
  );

  // ── 9. ATTESTED STRUCTURAL LINKS (24 strictly planar, zero-crossing, single-headed canonical ties) ──
  marks.push(
    // Primordial Law & Vitr -> Elder Warrens stratum (Azathanai blood & Vitr as wellspring of creation/sorcery)
    { mark: "link", from: "azathanai-2", to: "stratum-elder", bend: "elbow", via: [[1015, 168]], arrow: "end", means: "branch", weight: 1.55 },
    { mark: "link", from: "sea-of-vitr", to: "stratum-elder", bend: "elbow", via: [[1225, 168]], arrow: "end", means: "branch", weight: 1.55 },
    // Beast Hold -> Ritual of Tellann (spirit world of the Imass before their Ritual)
    { mark: "link", from: "beast-hold-3", to: "ritual-of-tellann", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Tellann -> Ritual of Tellann (T’lan Imass dust travel ritual)
    { mark: "link", from: "tellann-2", to: "ritual-of-tellann", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Omtose Phellack -> Refugium (Omtose Phellack encloses the Refugium)
    { mark: "link", from: "omtose-phellack-2", to: "refugium", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Tellann -> Refugium (Onrack calls the Refugium Tellann)
    { mark: "link", from: "tellann-2", to: "refugium", bend: "straight", arrow: "end", means: "branch", weight: 1.45 },
    // Starvald Demelain -> Sealed gate (Silchas Ruin warns over the seal)
    { mark: "link", from: "starvald-demelain-2", to: "sealed-gate", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Kurald Galain -> Realm within Dragnipur (Gate of Darkness held inside Rake’s sword)
    { mark: "link", from: "kurald-galain-2", to: "dragnipur-realm", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Kurald Emurlahn -> Nascent (severed flooded fragment with Emurlahn’s twin suns)
    { mark: "link", from: "kurald-emurlahn-2", to: "nascent", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Kurald Emurlahn -> Warren of Shadow (fragment of shattered Emurlahn ruled by Shadowthrone)
    { mark: "link", from: "kurald-emurlahn-2", to: "shadowthrones-realm", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Kurald Liosan -> Kurald Thyrllan (Elder Light of the Tiste Liosan reaching toward Thyr)
    { mark: "link", from: "kurald-liosan-2", to: "kurald-thyrllan", bend: "straight", arrow: "end", means: "branch", weight: 1.5 },
    // Kurald Emurlahn -> Meanas (straight down through open corridor)
    { mark: "link", from: "kurald-emurlahn-2", to: "meanas-2", bend: "elbow", via: [[855, 508]], arrow: "end", means: "branch", weight: 1.6 },
    // Kurald Emurlahn -> Rashan (Meanas Rashan branches from Emurlahn for mortals; clean corridor elbow)
    { mark: "link", from: "kurald-emurlahn-2", to: "rashan-2", bend: "elbow", via: [[912, 508], [1077, 508]], arrow: "end", means: "branch", weight: 1.6 },
    // Kurald Thyrllan -> Thyr (its power reaches human mages through Thyr)
    { mark: "link", from: "kurald-thyrllan", to: "thyr-2", bend: "elbow", via: [[1269, 508]], arrow: "end", means: "branch", weight: 1.6 },
    // Hold of the Azath -> Self-risen prison (Errant’s Hold and self-risen Azath refuge)
    { mark: "link", from: "hold-of-the-azath-2", to: "self-risen-prison", bend: "elbow", via: [[258, 508]], arrow: "end", means: "branch", weight: 1.6 },
    // Self-risen prison -> Warren of the Azath (Azath doors and tiled maps)
    { mark: "link", from: "self-risen-prison", to: "warren-of-the-azath", bend: "straight", arrow: "end", means: "branch", weight: 1.45 },
    // Self-risen prison -> The Deadhouse (Azath House mastery and defence)
    { mark: "link", from: "self-risen-prison", to: "deadhouse-2", bend: "straight", arrow: "end", means: "branch", weight: 1.45 },
    // Akhrast Korvalain -> Self-risen prison (even the Azath fails to penetrate Akhrast Korvalain)
    { mark: "link", from: "azath-and-akhrast-korvalain", to: "self-risen-prison", bend: "elbow", via: [[352, 508]], arrow: "end", means: "resistance", weight: 1.6 },
    // Path of the Soletaken -> D’ivers & Soletaken (fever, visions and madness)
    { mark: "link", from: "path-of-the-soletaken", to: "divers-and-soletaken-wounds", bend: "straight", arrow: "end", means: "resistance", weight: 1.45 },
    // Looking upon Chaos -> Chaos beyond the Spar
    { mark: "link", from: "looking-upon-chaos", to: "chaos-14", bend: "straight", arrow: "end", means: "resistance", weight: 1.45 },
    // Chaos beyond the Spar -> Azath & Order (Houses of the Azath bind souls where Chaos cannot reach)
    { mark: "link", from: "chaos-14", to: "stratum-order", bend: "elbow", via: [[438, 704]], arrow: "end", means: "resistance", weight: 1.55 },
    // Chaos beyond the Spar -> K’rul’s Human Paths (Chaos presses Shadow’s scar and threatens Warrens)
    { mark: "link", from: "chaos-14", to: "stratum-human", bend: "elbow", via: [[582, 775]], arrow: "end", means: "resistance", weight: 1.55 },
    // Korabas · Otataral Dragon -> Otataral ore (negation of sorcery)
    { mark: "link", from: "korabas-2", to: "otataral-ore-2", bend: "straight", arrow: "end", means: "resistance", weight: 1.45 },
    // Korabas · Otataral Dragon -> K’rul’s Human Paths (consumes sorcery and destroys warren paths)
    { mark: "link", from: "korabas-2", to: "stratum-human", bend: "elbow", via: [[582, 856]], arrow: "end", means: "resistance", weight: 1.55 },
  );

  // Verify 100% coverage of all 36 scoped system_ids and all 29 scoped place_ids.
  const missedSys = (sheet.scope.system_ids || []).filter((id) => !placedSys.has(id));
  const missedPlc = (sheet.scope.place_ids || []).filter((id) => !placedPlc.has(id));
  if (missedSys.length) throw new Error(`${SHEET_ID}: unplaced system_ids: ${missedSys.join(", ")}`);
  if (missedPlc.length) throw new Error(`${SHEET_ID}: unplaced place_ids: ${missedPlc.join(", ")}`);

  return marks;
}

// Build canonical volume reading tours covering every volume in sheet.books (11 books).
// Uses real in-realm chronology events from sources/malazan/chronology.json where attested,
// paired with crisp volume-specific entries in wording.captions backed strictly by that book’s refs.
function buildBooks(group, sheet, say, cardById) {
  const evById = group.byId.events;
  const sysById = group.byId.systems_and_motifs;
  const plcById = group.byId.places;

  const bookDefs = [
    {
      workId: "gardens-of-the-moon",
      nameKey: "rt-gm-name",
      noteKey: "rt-gm-note",
      major: true,
      stops: [
        { id: "gm/imperial", cardId: "imperial-warren-2", eventId: "ev-v1-ch01-26-topper-leads-paran-through" },
        { id: "gm/thyr", cardId: "thyr-2", labelKey: "v-gm-thyr-lbl", noteKey: "v-gm-thyr-note", refs: ["gm-ch02", "gm-glossary"], locator: "Gardens of the Moon, Ch. 2; Gardens of the Moon, Glossary" },
        { id: "gm/galain", cardId: "kurald-galain-2", labelKey: "v-gm-galain-lbl", noteKey: "v-gm-galain-note", refs: ["gm-ch02", "gm-ch14"], locator: "Gardens of the Moon, Ch. 2; Gardens of the Moon, Ch. 14" },
        { id: "gm/meanas", cardId: "meanas-2", labelKey: "v-gm-meanas-lbl", noteKey: "v-gm-meanas-note", refs: ["gm-ch04", "gm-glossary"], locator: "Gardens of the Moon, Ch. 4; Gardens of the Moon, Glossary" },
        { id: "gm/driss", cardId: "driss-3", labelKey: "v-gm-driss-lbl", noteKey: "v-gm-driss-note", refs: ["gm-ch10", "gm-glossary"], locator: "Gardens of the Moon, Ch. 10; Gardens of the Moon, Glossary" },
        { id: "gm/shadow", cardId: "shadowthrones-realm", eventId: "ev-v1-ch12-9-quick-ben-names-his" },
        { id: "gm/omtose", cardId: "omtose-phellack-2", labelKey: "v-gm-omtose-lbl", noteKey: "v-gm-omtose-note", refs: ["gm-ch13", "gm-ch14"], locator: "Gardens of the Moon, Ch. 13; Gardens of the Moon, Ch. 14" },
        { id: "gm/dragnipur", cardId: "dragnipur-realm", eventId: "ev-v1-ch15-21-prisoner-identifies-the-warren" },
        { id: "gm/deck", cardId: "deck-of-dragons-readings", labelKey: "v-gm-deck-lbl", noteKey: "v-gm-deck-note", refs: ["gm-ch02", "gm-ch20"], locator: "Gardens of the Moon, Ch. 2; Gardens of the Moon, Ch. 20" },
      ],
    },
    {
      workId: "deadhouse-gates",
      nameKey: "rt-dg-name",
      noteKey: "rt-dg-note",
      major: true,
      stops: [
        { id: "dg/wounds", cardId: "divers-and-soletaken-wounds", labelKey: "v-dg-wounds-lbl", noteKey: "v-dg-wounds-note", refs: ["dg-ch03"], locator: "Deadhouse Gates, Ch. 3" },
        { id: "dg/emurlahn", cardId: "kurald-emurlahn-2", labelKey: "v-dg-emurlahn-lbl", noteKey: "v-dg-emurlahn-note", refs: ["dg-ch09", "dg-ch11"], locator: "Deadhouse Gates, Ch. 9; Deadhouse Gates, Ch. 11" },
        { id: "dg/imperial", cardId: "imperial-warren-2", eventId: "ev-v2-ch11-28-kalam-chooses-aren-in" },
        { id: "dg/soletaken", cardId: "path-of-the-soletaken", labelKey: "v-dg-soletaken-lbl", noteKey: "v-dg-soletaken-note", refs: ["dg-ch12"], locator: "Deadhouse Gates, Ch. 12" },
        { id: "dg/beast", cardId: "beast-hold-3", labelKey: "v-dg-beast-lbl", noteKey: "v-dg-beast-note", refs: ["dg-ch14"], locator: "Deadhouse Gates, Ch. 14" },
        { id: "dg/ritual", cardId: "ritual-of-tellann", labelKey: "v-dg-ritual-lbl", noteKey: "v-dg-ritual-note", refs: ["dg-ch19"], locator: "Deadhouse Gates, Ch. 19" },
        { id: "dg/azath", cardId: "warren-of-the-azath", eventId: "ev-v2-ch22-12-guardian-wonders-if-friendship", labelKey: "v-dg-azath-lbl" },
        { id: "dg/shadow", cardId: "shadowthrones-realm", eventId: "ev-v2-ch23-36-shadowthrone-shows-kalam-and" },
      ],
    },
    {
      workId: "memories-of-ice",
      nameKey: "rt-mi-name",
      noteKey: "rt-mi-note",
      major: true,
      stops: [
        { id: "mi/dragnipur", cardId: "dragnipur-realm", labelKey: "v-mi-dragnipur-lbl", noteKey: "v-mi-dragnipur-note", refs: ["mi-ch02", "mi-ch04"], locator: "Memories of Ice, Ch. 2; Memories of Ice, Ch. 4" },
        { id: "mi/omtose", cardId: "omtose-phellack-2", eventId: "ev-v3-ch08-2-gethol-senses-decay-inside" },
        { id: "mi/denul", cardId: "denul-healing", eventId: "ev-v3-ch11-27-mallet-crosses-poisoned-denul", labelKey: "v-mi-denul-lbl" },
        { id: "mi/galain", cardId: "kurald-galain-2", eventId: "ev-v3-ch18-8-korlat-sees-poison-in" },
        { id: "mi/hood", cardId: "hoods-path", eventId: "ev-v3-ch18-25-quick-ben-finds-memories", labelKey: "v-mi-hood-lbl" },
        { id: "mi/driss", cardId: "driss-3", eventId: "ev-v3-ch18-28-quick-ben-watches-bauchelain" },
        { id: "mi/ruse", cardId: "ruse-2", labelKey: "v-mi-ruse-lbl", noteKey: "v-mi-ruse-note", refs: ["mi-ch23", "mi-glossary"], locator: "Memories of Ice, Ch. 23; Memories of Ice, Glossary" },
        { id: "mi/tellann", cardId: "tellann-2", eventId: "ev-v3-ch25-12-silverfox-remembers-the-gift", labelKey: "v-mi-tellann-lbl" },
      ],
    },
    {
      workId: "house-of-chains",
      nameKey: "rt-hc-name",
      noteKey: "rt-hc-note",
      stops: [
        { id: "hc/nascent", cardId: "nascent", eventId: "ev-v4-prologue-2-river-from-another-realm", labelKey: "v-hc-nascent-lbl" },
        { id: "hc/deadhouse", cardId: "deadhouse-2", labelKey: "v-hc-deadhouse-lbl", noteKey: "v-hc-deadhouse-note", refs: ["hc-ch05"], locator: "House of Chains, Ch. 5" },
        { id: "hc/korabas", cardId: "korabas-2", labelKey: "v-hc-korabas-lbl", noteKey: "v-hc-korabas-note", refs: ["hc-ch12"], locator: "House of Chains, Ch. 12" },
        { id: "hc/thyrllan", cardId: "kurald-thyrllan", labelKey: "v-hc-thyrllan-lbl", noteKey: "v-hc-thyrllan-note", refs: ["hc-ch21", "hc-ch24"], locator: "House of Chains, Ch. 21; House of Chains, Ch. 24" },
      ],
    },
    {
      workId: "midnight-tides",
      nameKey: "rt-mt-name",
      noteKey: "rt-mt-note",
      major: true,
      stops: [
        { id: "mt/prison", cardId: "self-risen-prison", labelKey: "v-mt-prison-lbl", noteKey: "v-mt-prison-note", refs: ["mt-prologue"], locator: "Midnight Tides, Prologue" },
        { id: "mt/empty", cardId: "empty-hold-3", labelKey: "v-mt-empty-lbl", noteKey: "v-mt-empty-note", refs: ["mt-ch01", "mt-ch21"], locator: "Midnight Tides, Ch. 1; Midnight Tides, Ch. 21" },
        { id: "mt/azath", cardId: "hold-of-the-azath-2", labelKey: "v-mt-azath-lbl", noteKey: "v-mt-azath-note", refs: ["mt-ch01", "mt-ch02"], locator: "Midnight Tides, Ch. 1; Midnight Tides, Ch. 2" },
        { id: "mt/kaschan", cardId: "kaschan-magic", labelKey: "v-mt-kaschan-lbl", noteKey: "v-mt-kaschan-note", refs: ["mt-ch03"], locator: "Midnight Tides, Ch. 3" },
        { id: "mt/beast", cardId: "beast-hold-3", labelKey: "v-mt-beast-lbl", noteKey: "v-mt-beast-note", refs: ["mt-ch07"], locator: "Midnight Tides, Ch. 7" },
        { id: "mt/tiles", cardId: "tiles-2", labelKey: "v-mt-tiles-lbl", noteKey: "v-mt-tiles-note", refs: ["mt-ch11"], locator: "Midnight Tides, Ch. 11" },
      ],
    },
    {
      workId: "night-of-knives",
      nameKey: "rt-nk-name",
      noteKey: "rt-nk-note",
      stops: [
        { id: "nk/emurlahn", cardId: "kurald-emurlahn-2", eventId: "ev-v6-a-path-within-shadow-6-edgewalker-leaves-jhedel-calling" },
        { id: "nk/deadhouse", cardId: "deadhouse-2", labelKey: "v-nk-deadhouse-lbl", noteKey: "v-nk-deadhouse-note", refs: ["nk-ch05"], locator: "Night of Knives, Ch. 5" },
        { id: "nk/otataral", cardId: "otataral-ore-2", labelKey: "v-nk-otataral-lbl", noteKey: "v-nk-otataral-note", refs: ["nk-ch05"], locator: "Night of Knives, Ch. 5" },
        { id: "nk/thyr", cardId: "thyr-2", eventId: "ev-v6-ch05-38-kiska-follows-corinn-into" },
        { id: "nk/omtose", cardId: "omtose-phellack-2", eventId: "ev-v6-ch05-74-jhenna-threatens-to-keep", labelKey: "v-nk-omtose-lbl" },
        { id: "nk/denul", cardId: "denul-healing", labelKey: "v-nk-denul-lbl", noteKey: "v-nk-denul-note", refs: ["nk-ch06"], locator: "Night of Knives, Ch. 6" },
      ],
    },
    {
      workId: "reapers-gale",
      nameKey: "rt-rg-name",
      noteKey: "rt-rg-note",
      stops: [
        { id: "rg/emurlahn", cardId: "kurald-emurlahn-2", eventId: "ev-v8-prologue-17-two-ascendants-enter-kurald", labelKey: "v-rg-emurlahn-lbl" },
        { id: "rg/shadow", cardId: "shadowthrones-realm", eventId: "ev-v8-ch10-18-quick-bens-spirit-reaches", labelKey: "v-rg-shadow-lbl" },
        { id: "rg/tellann", cardId: "tellann-2", eventId: "ev-v8-ch22-90-barghast-vanguard-emerges-from" },
        { id: "rg/refugium", cardId: "refugium", eventId: "ev-v8-ch23-66-quick-ben-foresees-a", labelKey: "v-rg-refugium-lbl" },
      ],
    },
    {
      workId: "stonewielder",
      nameKey: "rt-sw-name",
      noteKey: "rt-sw-note",
      stops: [
        { id: "sw/emurlahn", cardId: "kurald-emurlahn-2", eventId: "ev-v11-ch03-18-kiska-recognizes-shadow-and", labelKey: "v-sw-shadow-lbl" },
        { id: "sw/imperial", cardId: "imperial-warren-2", eventId: "ev-v11-ch03-64-cadre-mages-open-a", labelKey: "v-sw-imperial-lbl" },
        { id: "sw/ruse", cardId: "ruse-2", labelKey: "v-sw-ruse-lbl", noteKey: "v-sw-ruse-note", refs: ["stonewielder-ch05", "stonewielder-ch11"], locator: "Stonewielder, Ch. 5; Stonewielder, Ch. 11" },
        { id: "sw/mockra", cardId: "mockra", eventId: "ev-v11-ch06-88-lady-breaks-off-her", labelKey: "v-sw-mockra-lbl" },
        { id: "sw/vitr", cardId: "sea-of-vitr", labelKey: "v-sw-vitr-lbl", noteKey: "v-sw-vitr-note", refs: ["stonewielder-epilogue"], locator: "Stonewielder, EPILOGUE" },
      ],
    },
    {
      workId: "dust-of-dreams",
      nameKey: "rt-dd-name",
      noteKey: "rt-dd-note",
      stops: [
        { id: "dd/refugium", cardId: "refugium", labelKey: "v-dd-refugium-lbl", noteKey: "v-dd-refugium-note", refs: ["dd-ch02"], locator: "Dust of Dreams, Ch. 2" },
        { id: "dd/akhrast", cardId: "azath-and-akhrast-korvalain", labelKey: "v-dd-akhrast-lbl", noteKey: "v-dd-akhrast-note", refs: ["dd-ch05", "dd-ch22"], locator: "Dust of Dreams, Ch. 5; Dust of Dreams, Ch. 22" },
        { id: "dd/rashan", cardId: "rashan-2", eventId: "ev-v12-ch13-8-sandalath-takes-withal-through" },
        { id: "dd/gate", cardId: "sealed-gate", labelKey: "v-dd-gate-lbl", noteKey: "v-dd-gate-note", refs: ["dd-ch13", "dd-ch20"], locator: "Dust of Dreams, Ch. 13; Dust of Dreams, Ch. 20" },
      ],
    },
    {
      workId: "the-crippled-god",
      nameKey: "rt-cg-name",
      noteKey: "rt-cg-note",
      major: true,
      stops: [
        { id: "cg/akhrast", cardId: "azath-and-akhrast-korvalain", labelKey: "v-cg-akhrast-lbl", noteKey: "v-cg-akhrast-note", refs: ["cg-ch01", "cg-ch23"], locator: "The Crippled God, Ch. 1; The Crippled God, Ch. 23" },
        { id: "cg/chaos", cardId: "chaos-14", eventId: "ev-v13-ch05-15-chaos-tears-sechul-lath" },
        { id: "cg/tellann", cardId: "tellann-2", eventId: "ev-v13-ch06-7-onos-toolan-recognizes-olar", labelKey: "v-cg-tellann-lbl" },
        { id: "cg/korabas", cardId: "korabas-2", labelKey: "v-cg-korabas-lbl", noteKey: "v-cg-korabas-note", refs: ["cg-ch16", "cg-ch22"], locator: "The Crippled God, Ch. 16; The Crippled God, Ch. 22" },
      ],
    },
    {
      workId: "forge-of-darkness",
      nameKey: "rt-fd-name",
      noteKey: "rt-fd-note",
      stops: [
        { id: "fd/vitr", cardId: "sea-of-vitr", labelKey: "v-fd-vitr-lbl", noteKey: "v-fd-vitr-note", refs: ["fd-ch04", "fd-ch07"], locator: "Forge of Darkness, Ch. 4; Forge of Darkness, Ch. 7" },
        { id: "fd/chaos", cardId: "looking-upon-chaos", labelKey: "v-fd-chaos-lbl", noteKey: "v-fd-chaos-note", refs: ["fd-ch08"], locator: "Forge of Darkness, Ch. 8" },
        { id: "fd/azathanai", cardId: "azathanai-2", labelKey: "v-fd-azathanai-lbl", noteKey: "v-fd-azathanai-note", refs: ["fd-ch17"], locator: "Forge of Darkness, Ch. 17" },
      ],
    },
  ];

  // Confirm 1-to-1 coverage with sheet.books order.
  const expectedWorks = (sheet.books || []).map((b) => b.work_id);
  const actualWorks = bookDefs.map((b) => b.workId);
  if (JSON.stringify(expectedWorks) !== JSON.stringify(actualWorks)) {
    throw new Error(`${SHEET_ID}: bookDefs works mismatch sheet.books`);
  }

  const files = {};
  bookDefs.forEach((def, idx) => {
    const vol = group.byId.volumes.get(def.workId);
    if (!vol) throw new Error(`${SHEET_ID}: unknown volume "${def.workId}"`);
    const bSrc = buildSourceIndex(group);
    const visits = def.stops.map((st) => {
      const target = cardById.get(st.cardId);
      if (!target) throw new Error(`${SHEET_ID}: tour stop "${st.id}" targets unknown card "${st.cardId}"`);
      if (st.eventId) {
        const ev = evById.get(st.eventId);
        if (!ev) throw new Error(`${SHEET_ID}: unknown event "${st.eventId}"`);
        return {
          id: st.id,
          place: target.name,
          label: st.labelKey ? say(st.labelKey) : ev.name,
          locator: ev.locator,
          note: ev.note,
          refs: bSrc.refs(ev.refs),
        };
      }
      // Verify cited system/place exists so refs stay grounded.
      if (!sysById.has(st.cardId) && !plcById.has(st.cardId)) {
        throw new Error(`${SHEET_ID}: stop "${st.id}" has no backing source record`);
      }
      return {
        id: st.id,
        place: target.name,
        label: say(st.labelKey),
        locator: st.locator,
        note: say(st.noteKey),
        refs: bSrc.refs(st.refs),
      };
    });

    const routeRefs = [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b);
    const route = {
      name: say(def.nameKey),
      ...(def.major ? { major: true } : {}),
      tint: ROUTE_TINTS[idx % ROUTE_TINTS.length],
      note: say(def.noteKey),
      refs: routeRefs,
      stops: visits.map((v) => v.place),
      visits,
    };

    const fileName = `book-${String(idx + 1).padStart(2, "0")}.json`;
    files[fileName] = {
      title: vol.title,
      unit: "book",
      sources: bSrc.list,
      routes: [route],
    };
  });

  return files;
}

function generate(out) {
  const group = getGroup();
  const { sheet } = getSheet(SHEET_ID);
  const { say } = sheetWords(group, SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, out);

  const src = buildSourceIndex(group);
  const raw = buildMarks(group, sheet, say, src);

  // Enforce strict standard-3 color-key semantics via tools/kit/board.js:meaning()
  // while preserving `means` on band/card/dot/link/shape & key.items so engine/board.js validates them too.
  const spec = meaning(raw);
  const CLAIMS = new Set(["band", "card", "dot", "link", "shape"]);
  const claimed = new Set(raw.filter((m) => CLAIMS.has(m.mark)).map((m) => m.means));
  const held = new Set(
    raw.flatMap((m) =>
      m.mark === "key"
        ? m.items.filter((it) => (it.tint || "ink") !== "ink" && claimed.has(it.means)).map((it) => it.means)
        : [],
    ),
  );
  const kept = (m, orig) => (orig && held.has(orig.means) ? { ...m, means: orig.means } : m);
  const plain = spec.map((m, i) =>
    m.mark === "key"
      ? { ...m, items: m.items.map((it, k) => kept(it, raw[i].items[k])) }
      : CLAIMS.has(m.mark)
        ? kept(m, raw[i])
        : m,
  );

  const cartouche = [700, 99];
  const subtitle = say("subtitle-short");
  const about = {
    at: cartouche,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    line: subtitle,
  };

  // Strict board engine validation & misprint checks before writing.
  const { marks: readMarks } = engine.read(plain, SHEET_ID, src.list.length);
  const laidTitle = boardRender.layout(readMarks, about).title?.box;
  const { faults: misprintFaults, looks: misprintLooks } = misprints(spec, { title: laidTitle });
  if (misprintFaults.length) {
    throw new Error(`${SHEET_ID} misprints:\n  - ${misprintFaults.join("\n  - ")}`);
  }
  const engineFaults = engine.faults(readMarks, about);
  if (engineFaults.length) {
    throw new Error(`${SHEET_ID} engine faults:\n  - ${engineFaults.join("\n  - ")}`);
  }
  if (misprintLooks.length) {
    console.warn(`${SHEET_ID} misprint looks: ${misprintLooks.join("; ")}`);
  }

  const geography = {
    chart: "diagram",
    archetype: "board",
    subtitle,
    cartouche,
    note: say("sheet-note"),
    sources: src.list,
    spec: plain,
  };

  const cardById = new Map(plain.filter((m) => m.id && m.note).map((m) => [m.id, m]));
  const bookFiles = buildBooks(group, sheet, say, cardById);
  const bookNames = Object.keys(bookFiles);

  const places = {
    regions: {
      [say("band-primordial")]: [900, 28, 440, 136],
      [say("band-holds")]: [24, 182, 274, 316],
      [say("band-elder")]: [304, 182, 1072, 316],
      [say("band-human")]: [586, 518, 790, 386],
      [say("band-counter")]: [24, 518, 554, 182],
      [say("band-negation")]: [24, 708, 554, 196],
    },
  };

  tagSheet(group, SHEET_ID, { geography, places, books: Object.values(bookFiles) });
  if (places.ids && !Object.keys(places.ids).length) delete places.ids;

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "structure",
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: bookNames,
  };

  // Clean out any stale book-*.json files before writing fresh deterministic output.
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir)) {
      if (/^book-\d+\.json$/.test(f) && !bookFiles[f]) fs.rmSync(path.join(dir, f));
    }
  }

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  for (const [file, doc] of Object.entries(bookFiles)) {
    writeCompactJSON(path.join(dir, file), doc);
  }
  writeStage(dir, "live");

  const mapPath = path.join(dir, "map.json");
  const size = weigh(mapPath);
  const cards = plain.filter((m) => m.mark === "card").length;
  const links = plain.filter((m) => m.mark === "link").length;
  const bands = plain.filter((m) => m.mark === "band").length;
  console.log(
    `${SHEET_ID}: ${bands} bands, ${cards} cards, ${links} links, ${plain.length} marks, ${bookNames.length} books | ${(size.bytes / 1024).toFixed(1)} KiB / ${(size.limit / 1024).toFixed(0)} KiB`,
  );
  return { dir, spec: mapPath, bands, cards, links, marks: plain.length, books: bookNames.length, ...size };
}

module.exports = { generate, SHEET_ID };

if (require.main === module) {
  generate(outBase());
}
