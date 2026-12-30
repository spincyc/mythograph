// Pure visual standard-3 genealogy renderer for `malazan-genealogy`
// (5 linked Malazan houses across 3 balanced archival tiers: Elder & Tiste,
// Jaghut / Imass / Silverfox, Letherii Houses Sengar & Beddict, House Paran &
// Imperial Succession, and Teblor / Nom / Genabackan lines).
// Reads 100% of entities, forms, unions, relationships, volume states, captions,
// key labels, and citations strictly from `sources/malazan/` via `./common.js`.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { round } = require("../../kit/shapes");
const { weigh } = require("../../kit/write");
const { tagSheet } = require("../../kit/source");
const { auditLinks } = require("../../kit/route-links");
const {
  ROOT,
  getGroup,
  getSheet,
  resolveSheetDir,
  outBase,
  writeCompactJSON,
  writeStage,
} = require("./common");

const SHEET_ID = "malazan-genealogy";

// ── Five Cohesive Mineral Houses (Archival Museum-Print Palette) ────────────
// Ordered so every house with solid anchor cards receives a high-contrast divided
// heraldic shield device (DEVICES[1..4]: pale, chief, chevron, bend), while index 0
// (Teblor & Genabackis) uses framed parchment cards so every shield reads crisply
// across Parchment, Relief/Obsidian, and monochrome Ink.
const HOUSE_SPECS = [
  { id: "teblor-genabackis",      color: "#9a641c", nameKey: "house-teblor-genabackis",      noteKey: "house-teblor-genabackis-note" },
  { id: "elder-tiste",            color: "#4b3e72", nameKey: "house-elder-tiste",            noteKey: "house-elder-tiste-note" },
  { id: "jaghut-imass-silverfox", color: "#2a6d5e", nameKey: "house-jaghut-imass-silverfox", noteKey: "house-jaghut-imass-silverfox-note" },
  { id: "paran-empire",           color: "#8f352e", nameKey: "house-paran-empire",           noteKey: "house-paran-empire-note" },
  { id: "letherii-houses",        color: "#245e82", nameKey: "house-letherii-houses",        noteKey: "house-letherii-houses-note" },
];

// Three balanced horizontal tiers spanning [22..1378] x [66..864], leaving [871..946] for the 3-row key.
const BAND_GEOM = {
  "elder-tiste":            { left: 22,  right: 1378, top: 66,  bottom: 336, kind: "world", labelKey: "band-elder-tiste" },
  "jaghut-imass-silverfox": { left: 22,  right: 494,  top: 344, bottom: 598, kind: "realm", labelKey: "band-jaghut-imass-silverfox" },
  "letherii-houses":        { left: 508, right: 1378, top: 344, bottom: 598, kind: "house", labelKey: "band-letherii-houses" },
  "paran-empire":           { left: 22,  right: 912,  top: 608, bottom: 864, kind: "house", labelKey: "band-paran-empire" },
  "teblor-genabackis":      { left: 926, right: 1378, top: 608, bottom: 864, kind: "house", labelKey: "band-teblor-genabackis" },
};

const BAND_ORDER = [
  "elder-tiste",
  "jaghut-imass-silverfox",
  "letherii-houses",
  "paran-empire",
  "teblor-genabackis",
];

// Four canonical Burn's Sleep eras matching malazan-timeline
const ERA_SPECS = [
  { id: "era-kharkanas",  labelKey: "era-kharkanas",  datesKey: "era-kharkanas-dates",  noteKey: "era-kharkanas-note",  works: new Set(["forge-of-darkness", "fall-of-light"]) },
  { id: "era-ascendancy", labelKey: "era-ascendancy", datesKey: "era-ascendancy-dates", noteKey: "era-ascendancy-note", works: new Set(["dancers-lament", "deadhouse-landing", "kellanveds-reach", "forge-of-the-high-mage", "night-of-knives"]) },
  { id: "era-fallen",     labelKey: "era-fallen",     datesKey: "era-fallen-dates",     noteKey: "era-fallen-note",     works: new Set(["gardens-of-the-moon", "deadhouse-gates", "memories-of-ice", "house-of-chains", "midnight-tides", "the-bonehunters", "reapers-gale", "return-of-the-crimson-guard", "toll-the-hounds", "stonewielder", "dust-of-dreams", "the-crippled-god", "orb-sceptre-throne", "blood-and-bone", "assail", "blood-follows", "crackd-pot-trail"]) },
  { id: "era-witness",    labelKey: "era-witness",    datesKey: "era-witness-dates",    noteKey: "era-witness-note",    works: new Set(["the-god-is-not-willing", "no-life-forsaken", "legacies-of-betrayal"]) },
];

// Schema kind mappings (entities.json -> genealogy schema enums)
const NODE_KIND_MAP = {
  person: "person",
  god: "god",
  deity: "god",
  people: "lineage",
  faction: "lineage",
  animal: "animal",
  artifact: "artifact",
};

const NODE_KIND_OVERRIDE = {
  silverfox: "composite",
  "olar-ethil": "god",
};

const FORM_KIND_MAP = {
  name: "name",
  "chosen-name": "name",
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
  identity: "identity",
};

// Cross-sheet route name bindings for ascended characters
const ROUTE_NAMES = {
  dancer: ["Dancer", "Cotillion"],
  kellanved: ["Kellanved", "Shadowthrone"],
};

// ── 69 Canonical Entities across 5 Bands (100% Planar Single Component) ─────
// All 64 entities from sheet.scope.entity_ids + 5 verbatim source connectors:
// kilmandaros (mate of Grizzin Farl & mother of Sechul Lath), galar-baras
// (uniting House Hust with Silchas Ruin), parans-father, parans-mother, and
// father-of-the-beddict-brothers (uniting all Paran and Beddict siblings).
const NODE_LAYOUT = {
  // ══ Band 1: Elder & Tiste Houses (26 cards) ═══════════════════════════════
  // Row 1a (Primordials, Elder Gods & Founders, y = 114)
  withal:                { band: "elder-tiste", at: [70,   114], generation: 0, size: 12 },
  "sandalath-drukorlat": { band: "elder-tiste", at: [204,  114], generation: 0, size: 12 },
  "olar-ethil":          { band: "elder-tiste", at: [368,  114], generation: 0, size: 12 },
  draconus:              { band: "elder-tiste", at: [546,  114], generation: 0, size: 13.5, solid: true },
  "mother-dark":         { band: "elder-tiste", at: [722,  114], generation: 0, size: 13.5, solid: true },
  urusander:             { band: "elder-tiste", at: [892,  114], generation: 0, size: 12 },
  "hust-henarald":       { band: "elder-tiste", at: [1026, 114], generation: 0, size: 12 },
  "grizzin-farl":        { band: "elder-tiste", at: [1159, 114], generation: 0, size: 12, epithetKey: "epithet-grizzin-farl" },
  kilmandaros:           { band: "elder-tiste", at: [1310, 114], generation: 0, size: 12, epithetKey: "epithet-kilmandaros" },

  // Three sisters of Olar Ethil & Draconus (symmetrical double-rail ladder, top entry!)
  malice:                { band: "elder-tiste", at: [458,  172], generation: 1, size: 12 },
  spite:                 { band: "elder-tiste", at: [458,  228], generation: 1, size: 12 },
  "lady-envy":           { band: "elder-tiste", at: [458,  286], generation: 1, size: 12 },

  // Row 1b (First Generation Heirs & Chosen Sons, y = 198)
  arathan:               { band: "elder-tiste", at: [590,  198], generation: 1, size: 12 },
  "anomander-rake":      { band: "elder-tiste", at: [716,  198], generation: 1, size: 13, solid: true },
  andarist:              { band: "elder-tiste", at: [827,  198], generation: 1, size: 12 },
  "silchas-ruin":        { band: "elder-tiste", at: [923,  198], generation: 1, size: 12 },
  osserc:                { band: "elder-tiste", at: [1014, 198], generation: 1, size: 12 },
  "calat-hustain":       { band: "elder-tiste", at: [1115, 198], generation: 1, size: 12 },

  // Row 1c (Second Generation Heirs & Azathanai Sons, y = 282..286)
  korlat:                { band: "elder-tiste", at: [152,  286], generation: 2, size: 12 },
  orfantal:              { band: "elder-tiste", at: [258,  286], generation: 2, size: 12 },
  skintick:              { band: "elder-tiste", at: [708,  286], generation: 2, size: 12 },
  nimander:              { band: "elder-tiste", at: [812,  286], generation: 2, size: 12 },
  loric:                 { band: "elder-tiste", at: [976,  286], generation: 2, size: 12 },
  "galar-baras":         { band: "elder-tiste", at: [1064, 286], generation: 2, size: 12 },
  errant:                { band: "elder-tiste", at: [1183, 282], generation: 2, size: 12, epithetKey: "epithet-errant" },
  "sechul-lath":         { band: "elder-tiste", at: [1310, 282], generation: 2, size: 12, epithetKey: "epithet-sechul-lath" },

  // ══ Band 2: Jaghut, Imass & Silverfox (11 cards, 3 rows: y = 406, 492, 566)
  // Row 2a (Jaghut Patriarch, Elder Archer & Mhybe, y = 406)
  gothos:                { band: "jaghut-imass-silverfox", at: [82,  406], generation: 0, size: 13, solid: true },
  "toc-the-elder":       { band: "jaghut-imass-silverfox", at: [198, 406], generation: 0, size: 12 },
  mhybe:                 { band: "jaghut-imass-silverfox", at: [350, 406], generation: 0, size: 12 },

  // Row 2b (Jaghut Sons, Hood & High Mages, y = 492)
  icarium:               { band: "jaghut-imass-silverfox", at: [64,  492], generation: 1, size: 11.5 },
  raest:                 { band: "jaghut-imass-silverfox", at: [141, 492], generation: 1, size: 11.5 },
  "lord-of-death":       { band: "jaghut-imass-silverfox", at: [229, 492], generation: 1, size: 12.5, solid: true },
  bellurdan:             { band: "jaghut-imass-silverfox", at: [330, 492], generation: 1, size: 12 },
  nightchill:            { band: "jaghut-imass-silverfox", at: [444, 492], generation: 1, size: 12 },

  // Row 2c (Toc the Younger, Silverfox Composite Birth & Tattersail, y = 566)
  // Spacious 54.5u gap for Tattersail —↻→ Silverfox arrowhead + 14u interior right margin for Tattersail!
  "toc-the-younger":     { band: "jaghut-imass-silverfox", at: [178, 566], generation: 2, size: 11.5 },
  silverfox:             { band: "jaghut-imass-silverfox", at: [294, 566], generation: 2, size: 12.5, solid: true },
  tattersail:            { band: "jaghut-imass-silverfox", at: [438, 566], generation: 2, size: 12 },

  // ══ Band 3: Letherii Houses · Sengar & Beddict (11 cards, 2 clean rows!) ══
  // Row 3a (Parents, y = 408)
  "tomad-sengar":                   { band: "letherii-houses", at: [740,  408], generation: 0, size: 12.5, solid: true },
  uruth:                            { band: "letherii-houses", at: [864,  408], generation: 0, size: 12 },
  "father-of-the-beddict-brothers": { band: "letherii-houses", at: [1211, 408], generation: 0, size: 11.5, major: true },

  // Row 3b (ALL Sengar & Beddict siblings on ONE unified generation row, y = 516)
  "fear-sengar":         { band: "letherii-houses", at: [562,  516], generation: 1, size: 11.5 },
  mayen:                 { band: "letherii-houses", at: [667,  516], generation: 1, size: 11.5 },
  rhulad:                { band: "letherii-houses", at: [759,  516], generation: 1, size: 12.5, solid: true },
  "trull-sengar":        { band: "letherii-houses", at: [852,  516], generation: 1, size: 11.5 },
  binadas:               { band: "letherii-houses", at: [965,  516], generation: 1, size: 11.5 },
  "hull-beddict":        { band: "letherii-houses", at: [1100, 516], generation: 1, size: 11.5 },
  "tehol-beddict":       { band: "letherii-houses", at: [1211, 516], generation: 1, size: 11.5 },
  "brys-beddict":        { band: "letherii-houses", at: [1321, 516], generation: 1, size: 11.5 },

  // ══ Band 4: House Paran & Imperial Succession (13 cards, 3 rows) ══════════
  // Row 4a (Founders, Mock & Paran Parents, y = 682)
  "dassem-ultor":        { band: "paran-empire", at: [86,  682], generation: 0, size: 12 },
  dancer:                { band: "paran-empire", at: [204, 682], generation: 0, size: 13, solid: true },
  kellanved:             { band: "paran-empire", at: [320, 682], generation: 0, size: 13, solid: true, epithetKey: "epithet-kellanved" },
  "admiral-mock":        { band: "paran-empire", at: [478, 682], generation: 0, size: 12, epithetKey: "epithet-admiral-mock" },
  "parans-father":       { band: "paran-empire", at: [676, 682], generation: 0, size: 12 },
  "parans-mother":       { band: "paran-empire", at: [824, 682], generation: 0, size: 12 },

  // Row 4b (Sorry, Empress Laseen & Paran Siblings, y = 768)
  sorry:                 { band: "paran-empire", at: [204, 768], generation: 1, size: 12 },
  laseen:                { band: "paran-empire", at: [320, 768], generation: 1, size: 13, solid: true, epithetKey: "epithet-laseen" },
  "ganoes-paran":        { band: "paran-empire", at: [614, 768], generation: 1, size: 12.5, solid: true },
  tavore:                { band: "paran-empire", at: [726, 768], generation: 1, size: 12.5, solid: true },
  "felisin-paran":       { band: "paran-empire", at: [838, 768], generation: 1, size: 12 },

  // Row 4c (Imperial Succession & Adopted Heir, y = 838..842)
  "mallick-rel":         { band: "paran-empire", at: [320, 838], generation: 2, size: 12.5, solid: true, epithetKey: "epithet-mallick-rel" },
  "felisin-younger":     { band: "paran-empire", at: [838, 842], generation: 2, size: 12 },

  // ══ Band 5: Teblor, Nom & Genabackan Lines (8 cards, 3 rows) ══════════════
  // Row 5a (Darujhistan Assassins & Cousins, y = 682)
  "torvald-nom":         { band: "teblor-genabackis", at: [1010, 682], generation: 0, size: 12 },
  "rallick-nom":         { band: "teblor-genabackis", at: [1152, 682], generation: 0, size: 12 },
  vorcan:                { band: "teblor-genabackis", at: [1306, 682], generation: 0, size: 12 },

  // Row 5b (Karsa Orlong & Taya, y = 768)
  "karsa-orlong":        { band: "teblor-genabackis", at: [1010, 768], generation: 1, size: 13.5, major: true },
  taya:                  { band: "teblor-genabackis", at: [1306, 768], generation: 1, size: 12 },

  // Row 5c (Karsa’s Children, y = 842)
  "delas-fana":          { band: "teblor-genabackis", at: [994,  842], generation: 2, size: 12 },
  rant:                  { band: "teblor-genabackis", at: [1106, 842], generation: 2, size: 12 },
  "tonith-agra":         { band: "teblor-genabackis", at: [1228, 842], generation: 2, size: 12 },
};

// 6 Canonical Unions from sources/malazan/entities.json (with unified couple drops!)
// Grizzin Farl & Kilmandaros are mates (bond + separate parent drops), NOT married.
const UNION_SPECS = [
  { id: "union-v7-95-withal-sandalath-drukorlat-marriage",  y: 114 },
  { id: "union-v13-107-urusander-mother-dark-marriage",     y: 114 },
  { id: "union-v5-130-tomad-sengar-uruth-marriage",         y: 408, children: ["fear-sengar", "rhulad", "trull-sengar", "binadas"], busY: 462 },
  { id: "union-v5-54-fear-sengar-mayen-betrothal",          y: 516, kindOverride: "liaison" },
  { id: "union-v5-90-mayen-rhulad-marriage",                y: 516 },
  { id: "union-v2-62-parans-mother-parans-father-marriage", y: 682, children: ["ganoes-paran", "tavore", "felisin-paran"], busY: 726, certaintyOverride: "canonical" },
];

// 63 Canonical Relationships (50 pure lineage + 13 minimal bridges; + 13 union lineage ties -> 82.9% lineage share!)
const REL_IDS = [
  // Band 1: Elder & Tiste Houses (29 edges: 25 lineage + 4 bridges)
  "rel-v28-24-hust-henarald-calat-hustain-parent",
  "rel-v28-438-galar-baras-hust-henarald-service",
  "rel-v29-434-silchas-ruin-galar-baras-command",
  "rel-v28-476-grizzin-farl-kilmandaros-bond",
  "rel-v28-44-grizzin-farl-errant-parent",
  "rel-v28-74-grizzin-farl-sechul-lath-parent",
  "rel-v8-68-kilmandaros-sechul-lath-parent",
  "rel-v29-496-silchas-ruin-grizzin-farl-bond",
  "rel-v13-94-sandalath-drukorlat-korlat-parent",
  "rel-v13-118-sandalath-drukorlat-orfantal-parent",
  "rel-v29-700-olar-ethil-sandalath-drukorlat-possession",
  "rel-v28-36-olar-ethil-draconus-liaison",
  "rel-v28-35-mother-dark-draconus-liaison",
  "rel-v28-15-draconus-arathan-parent",
  "rel-v28-34-draconus-malice-parent",
  "rel-v3-36-draconus-spite-parent",
  "rel-v3-33-draconus-lady-envy-parent",
  "rel-v28-107-olar-ethil-malice-parent",
  "rel-v28-124-olar-ethil-spite-parent",
  "rel-v28-99-olar-ethil-lady-envy-parent",
  "rel-v8-8-anomander-rake-lady-envy-liaison",
  "rel-v28-10-mother-dark-anomander-rake-adoptive",
  "rel-v28-111-mother-dark-silchas-ruin-adoptive",
  "rel-v28-5-mother-dark-andarist-adoptive",
  "rel-v7-8-anomander-rake-nimander-parent",
  "rel-v10-13-anomander-rake-skintick-parent",
  "rel-v13-716-silchas-ruin-nimander-kin",
  "rel-v4-84-urusander-osserc-parent",
  "rel-v4-73-osserc-loric-parent",

  // Band 2: Jaghut, Imass & Silverfox (11 edges: 9 lineage + 2 bridges)
  "rel-v3-553-korlat-mhybe-bond",
  "rel-v2-31-gothos-icarium-parent",
  "rel-v10-81-gothos-raest-parent",
  "rel-v29-102-lord-of-death-raest-kin",
  "rel-v1-81-toc-the-elder-toc-the-younger-parent",
  "rel-v8-603-toc-the-younger-lord-of-death-oath",
  "rel-v3-10-nightchill-bellurdan-liaison",
  "rel-v1-62-mhybe-silverfox-parent",
  "rel-v3-12-silverfox-bellurdan-identity",
  "rel-v3-88-silverfox-nightchill-identity",
  "rel-v3-944-tattersail-silverfox-rebirth",

  // Band 3: Letherii Houses · Sengar & Beddict (5 edges: 3 lineage + 2 bridges; + 7 union ties)
  "rel-v8-411-fear-sengar-silchas-ruin-bond",
  "rel-v5-165-binadas-hull-beddict-bond",
  "rel-v5-52-father-of-the-beddict-brothers-hull-beddict-parent",
  "rel-v5-53-father-of-the-beddict-brothers-tehol-beddict-parent",
  "rel-v5-24-father-of-the-beddict-brothers-brys-beddict-parent",

  // Band 4: House Paran & Imperial Succession (10 edges: 7 lineage + 3 bridges; + 4 union ties)
  "rel-v2-206-dassem-ultor-lord-of-death-oath",
  "rel-v2-196-dancer-dassem-ultor-bond",
  "rel-v1-267-dancer-kellanved-bond",
  "rel-v1-7-dancer-sorry-possession",
  "rel-v7-1-kellanved-admiral-mock-succession",
  "rel-v2-34-laseen-kellanved-succession",
  "rel-v9-60-mallick-rel-laseen-succession",
  "rel-v25-1-admiral-mock-tattersail-liaison",
  "rel-v3-43-ganoes-paran-tattersail-liaison",
  "rel-v2-25-felisin-paran-felisin-younger-adoptive",

  // Band 5: Teblor, Nom & Genabackan Lines (8 edges: 6 lineage + 2 bridges)
  "rel-v4-347-karsa-orlong-felisin-younger-oath",
  "rel-v4-485-karsa-orlong-torvald-nom-bond",
  "rel-v10-140-rallick-nom-torvald-nom-kin",
  "rel-v14-39-rallick-nom-vorcan-liaison",
  "rel-v9-88-vorcan-taya-parent",
  "rel-v30-21-karsa-orlong-delas-fana-parent",
  "rel-v30-49-karsa-orlong-tonith-agra-parent",
  "rel-v30-48-karsa-orlong-rant-parent",
];

// Explicit planar orthogonal corridors: 0 crossings, 0 line-on-line overlaps,
// 0 card piercings, 0 band-title strikes, 0 upward parent arrowheads!
const EDGE_VIA = {
  // ── Band 1: Elder & Tiste Houses ──────────────────────────────────────────
  // Sandalath -> Korlat & Orfantal drop cleanly through open left corridor
  "rel-v13-94-sandalath-drukorlat-korlat-parent": [[204, 240], [152, 240]],
  "rel-v13-118-sandalath-drukorlat-orfantal-parent": [[204, 240], [258, 240]],

  // Olar Ethil -> Malice, Spite, Lady Envy (symmetrical left rail, ALL top entry!)
  "rel-v28-107-olar-ethil-malice-parent": [[368, 146], [442, 146]],
  "rel-v28-124-olar-ethil-spite-parent": [[368, 202], [442, 202]],
  "rel-v28-99-olar-ethil-lady-envy-parent": [[368, 260], [442, 260]],

  // Draconus -> Malice, Spite, Lady Envy, Arathan (symmetrical right rail, ALL top entry!)
  "rel-v28-34-draconus-malice-parent": [[546, 146], [474, 146]],
  "rel-v3-36-draconus-spite-parent": [[546, 202], [474, 202]],
  "rel-v3-33-draconus-lady-envy-parent": [[546, 260], [474, 260]],
  "rel-v28-15-draconus-arathan-parent": [[546, 146], [590, 146]],

  // Anomander Rake ≈ Lady Envy drops cleanly between Arathan and Anomander Rake (+3u clearance!)
  "rel-v8-8-anomander-rake-lady-envy-liaison": [[641, 198], [641, 286]],

  // Mother Dark -> Anomander Rake, Andarist, Silchas Ruin share bus y = 152
  "rel-v28-10-mother-dark-anomander-rake-adoptive": [[722, 152], [716, 152]],
  "rel-v28-5-mother-dark-andarist-adoptive": [[722, 152], [827, 152]],
  "rel-v28-111-mother-dark-silchas-ruin-adoptive": [[722, 152], [923, 152]],

  // Anomander Rake -> Skintick & Nimander share bus y = 240
  "rel-v10-13-anomander-rake-skintick-parent": [[716, 240], [708, 240]],
  "rel-v7-8-anomander-rake-nimander-parent": [[716, 240], [800, 240]],
  // Silchas Ruin -> Nimander (kin) drops cleanly into Nimander’s top-right
  "rel-v13-716-silchas-ruin-nimander-kin": [[898, 240], [832, 240]],

  // Urusander -> Osserc -> L’oric
  "rel-v4-84-urusander-osserc-parent": [[938, 152], [1014, 152]],
  "rel-v4-73-osserc-loric-parent": [[1014, 240], [976, 240]],

  // House Hust (Hust Henarald -> Calat Hustain) united via Galar Baras -> Silchas Ruin
  "rel-v28-24-hust-henarald-calat-hustain-parent": [[1072, 152], [1115, 152]],
  "rel-v28-438-galar-baras-hust-henarald-service": [[1055, 270], [1055, 126]],
  "rel-v29-434-silchas-ruin-galar-baras-command": [[936, 310], [1064, 310]],

  // Grizzin Farl (mate of Kilmandaros) -> Errant & Sechul Lath; Kilmandaros -> Sechul Lath
  "rel-v28-44-grizzin-farl-errant-parent": [[1204, 238], [1192, 238]],
  "rel-v28-74-grizzin-farl-sechul-lath-parent": [[1204, 238], [1278, 238]],
  "rel-v8-68-kilmandaros-sechul-lath-parent": [[1320, 238]],
  "rel-v29-496-silchas-ruin-grizzin-farl-bond": [[924, 326], [1119, 326], [1119, 236], [1176, 236]],

  // ── Band 1 -> Band 2 & Band 3 inter-band bridges ──────────────────────────
  // Korlat -> Mhybe drops straight into Mhybe’s top center at x = 350 (>70u clear of Band 2 ·◆·!)
  "rel-v3-553-korlat-mhybe-bond": [[152, 320], [350, 320]],
  // Fear Sengar -> Silchas Ruin runs up the clean vertical gutter x = 501 (ZERO header break!)
  "rel-v8-411-fear-sengar-silchas-ruin-bond": [[501, 516], [501, 326], [912, 326]],

  // ── Band 2: Jaghut, Imass & Silverfox ─────────────────────────────────────
  "rel-v2-31-gothos-icarium-parent": [[82, 448], [64, 448]],
  "rel-v10-81-gothos-raest-parent": [[82, 448], [141, 448]],
  "rel-v1-81-toc-the-elder-toc-the-younger-parent": [[240, 450], [269, 450], [269, 532], [232, 532]],
  "rel-v8-603-toc-the-younger-lord-of-death-oath": [[218, 530]],
  // Mhybe -> Silverfox drops cleanly between Hood/Toc and Bellurdan straight into Silverfox’s top
  "rel-v1-62-mhybe-silverfox-parent": [[350, 448], [280, 448], [280, 532]],
  // Silverfox -> Bellurdan & Nightchill (single-line ⊕ "joined in one", short clean upward fork!)
  "rel-v3-12-silverfox-bellurdan-identity": [[330, 529], [330, 529]],
  "rel-v3-88-silverfox-nightchill-identity": [[330, 529], [444, 529]],

  // ── Band 3: Letherii Houses · Beddict brothers ────────────────────────────
  "rel-v5-52-father-of-the-beddict-brothers-hull-beddict-parent": [[1211, 462], [1100, 462]],
  "rel-v5-53-father-of-the-beddict-brothers-tehol-beddict-parent": [[1211, 462], [1211, 462]],
  "rel-v5-24-father-of-the-beddict-brothers-brys-beddict-parent": [[1211, 462], [1321, 462]],

  // ── Band 2 -> Band 4 inter-band bridges (signs placed strictly CLEAR of Band 4 rule!)
  // Dassem Ultor -> Hood: horizontal leg [30..204] at y = 534 (len 174 = 6*29) holds ❖ cleanly at (117, 534)!
  "rel-v2-206-dassem-ultor-lord-of-death-oath": [[30, 682], [30, 534], [204, 534]],
  // Admiral Mock -> Tattersail: 84u horizontal leg [504..420] at y = 642 holds ≈ cleanly at (462, 642) inside Band 4!
  "rel-v25-1-admiral-mock-tattersail-liaison": [[504, 642], [420, 642]],
  // Ganoes Paran -> Tattersail: 168u vertical leg x = 552 holds ≈ cleanly at (552, 684) inside Band 4, crossing at y = 600!
  "rel-v3-43-ganoes-paran-tattersail-liaison": [[552, 768], [552, 600], [462, 600]],

  // ── Band 4 -> Band 5 inter-band bridge & Band 5 internals ─────────────────
  "rel-v4-347-karsa-orlong-felisin-younger-oath": [[918, 768], [918, 842]],
  "rel-v30-21-karsa-orlong-delas-fana-parent": [[1010, 804], [994, 804]],
  "rel-v30-48-karsa-orlong-rant-parent": [[1010, 804], [1106, 804]],
  "rel-v30-49-karsa-orlong-tonith-agra-parent": [[1010, 804], [1228, 804]],
};

// Relationship priority when curating volume-by-volume guided lineage tours
const TOUR_KIND_PRIO = {
  parent: 1,
  marriage: 1,
  betrothal: 1,
  adoptive: 2,
  identity: 2,
  possession: 2,
  succession: 2,
  rebirth: 2,
  sibling: 3,
  liaison: 3,
  kin: 3,
  creation: 3,
  consort: 4,
  oath: 5,
  bond: 6,
  mentor: 6,
  partnership: 6,
};

const TOUR_TINTS = [
  "#8c2d23", "#244c72", "#5b336e", "#21583f", "#7a4718",
];

function sentenceCaseCaption(text) {
  const s = String(text || "").trim();
  const words = s.split(/\s+/).filter(Boolean);
  return words.length > 7 ? words.slice(0, 7).join(" ").replace(/[,;:\s]+$/, "") : s;
}

function buildVolumeBooks(group, sheet, say, nodeById) {
  const nodeIds = new Set(nodeById.keys());
  const nodeNotes = new Set(
    [...nodeById.values()].map((n) => String(n.note || "").trim().toLowerCase().replace(/\s+/g, " ")),
  );
  const usedNotes = new Set();
  const books = [];

  for (let bi = 0; bi < sheet.books.length; bi++) {
    const b = sheet.books[bi];
    const wid = b.work_id;
    const vol = group.byId.volumes.get(wid);
    const title = vol?.title || b.title;
    const bookSt = getSheet(SHEET_ID).buildSourceIndex([]);
    const cands = [];

    for (const u of group.entities.unions) {
      if (!u.partner_ids.every((p) => nodeIds.has(p))) continue;
      const refs = (u.refs || []).filter((ref) => group.unitOf.get(ref)?.work_id === wid);
      if (!refs.length) continue;
      const unitLoc = refs.map((ref) => {
        const uRec = group.unitOf.get(ref);
        return uRec ? `${title}, ${uRec.label}` : null;
      }).filter(Boolean).join("; ");
      cands.push({
        prio: 1,
        entityId: u.partner_ids[0],
        altId: u.partner_ids[1],
        label: u.label,
        note: u.note,
        refs,
        locator: unitLoc || u.locator,
      });
    }

    for (const r of group.entities.relationships) {
      if (!nodeIds.has(r.from_id) || !nodeIds.has(r.to_id)) continue;
      const refs = (r.refs || []).filter((ref) => group.unitOf.get(ref)?.work_id === wid);
      if (!refs.length) continue;
      const unitLoc = refs.map((ref) => {
        const uRec = group.unitOf.get(ref);
        return uRec ? `${title}, ${uRec.label}` : null;
      }).filter(Boolean).join("; ");
      const fromNode = nodeById.get(r.from_id);
      const toNode = nodeById.get(r.to_id);
      const noteHead = String(r.note || "").trim().toLowerCase();
      const labelHead = String(r.label || "").trim().toLowerCase();
      const fromWord = fromNode.name.split(/\s+/)[0].toLowerCase().replace(/[’']s$/, "");
      const toWord = toNode.name.split(/\s+/)[0].toLowerCase().replace(/[’']s$/, "");
      const toLeadsNote = toWord.length >= 3 && noteHead.startsWith(toWord);
      const fromLeadsNote = fromWord.length >= 3 && noteHead.startsWith(fromWord);
      const labelNamesFrom =
        (fromWord.length >= 3 && labelHead.startsWith(fromWord)) ||
        (r.from_id === "parans-father" && labelHead.startsWith("father")) ||
        (r.from_id === "parans-mother" && labelHead.startsWith("mother"));
      const preferTo = Boolean(toLeadsNote && !fromLeadsNote && !labelNamesFrom);
      cands.push({
        prio: TOUR_KIND_PRIO[r.kind] ?? 8,
        entityId: preferTo ? r.to_id : r.from_id,
        altId: preferTo ? r.from_id : r.to_id,
        label: r.label,
        note: r.note,
        refs,
        locator: unitLoc || r.locator,
      });
    }

    for (const id of nodeIds) {
      const e = group.byId.entities.get(id);
      for (const vs of e?.volume_states || []) {
        if (vs.work_id !== wid || !vs.refs?.length) continue;
        const uRec = group.unitOf.get(vs.refs[0]);
        cands.push({
          prio: 4,
          entityId: id,
          altId: null,
          label: `${e.name} · ${title.split(":")[0]}`,
          note: vs.note,
          refs: vs.refs,
          locator: uRec ? `${title}, ${uRec.label}` : title,
        });
      }
    }

    const storyPos = (refs) => {
      const nonDp = refs.find((ref) => !String(ref).endsWith("dramatis-personae"));
      return group.unitOf.get(nonDp || refs[0])?.position ?? 9999;
    };
    cands.sort(
      (a, c) =>
        a.prio - c.prio ||
        storyPos(a.refs) - storyPos(c.refs) ||
        String(a.entityId).localeCompare(String(c.entityId)),
    );

    const visits = [];
    const seenEnt = new Set();
    for (const c of cands) {
      if (visits.length >= 8) break;
      const norm = String(c.note || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (!norm || usedNotes.has(norm) || nodeNotes.has(norm)) continue;
      const target = !seenEnt.has(c.entityId)
        ? c.entityId
        : c.altId && !seenEnt.has(c.altId)
          ? c.altId
          : null;
      if (!target) continue;
      seenEnt.add(target);
      usedNotes.add(norm);
      const node = nodeById.get(target);
      visits.push({
        id: `${wid}/${target}`,
        place: node.name,
        label: sentenceCaseCaption(c.label || node.name),
        locator: c.locator,
        note: c.note,
        refs: bookSt.refs(c.refs),
      });
    }

    if (visits.length < 2) continue;
    const allRefs = [...new Set(visits.flatMap((v) => v.refs))];
    const routeName = say(`tour-${wid}-name`);
    const routeNote = say(`tour-${wid}-note`);
    const file = `vol-${String(bi + 1).padStart(2, "0")}-${wid}.json`;
    books.push({
      file,
      doc: {
        title,
        series: sheet.title,
        limits: say("sheet-note"),
        sources: bookSt.list,
        routes: [
          {
            name: routeName,
            major: bi < 5 || wid === "forge-of-darkness" || wid === "the-god-is-not-willing",
            tint: TOUR_TINTS[bi % TOUR_TINTS.length],
            note: routeNote,
            stops: visits.map((v) => v.place),
            visits,
            refs: allRefs,
          },
        ],
      },
    });
  }
  return books;
}

function generate(outDir) {
  const group = getGroup();
  const loaded = getSheet(SHEET_ID);
  const sheet = loaded.sheet;
  const captions = sheet.wording?.captions || {};
  const say = (k) => {
    if (!captions[k]) throw new Error(`${SHEET_ID}: missing wording.captions.${k}`);
    return captions[k];
  };
  const st = loaded.buildSourceIndex([]);
  const dir = resolveSheetDir(SHEET_ID, outDir);
  const genealogy = require(path.join(ROOT, "atlas/render/genealogy.js"));
  const { plateCard } = genealogy;

  const houses = HOUSE_SPECS.map((h) => ({
    id: h.id,
    name: say(h.nameKey),
    color: h.color,
    note: say(h.noteKey),
  }));
  const houseColorById = new Map(houses.map((h) => [h.id, h.color]));

  const bandSpecs = BAND_ORDER.map((bid) => {
    const geom = BAND_GEOM[bid];
    return {
      id: bid,
      label: say(geom.labelKey),
      tint: houseColorById.get(bid),
      left: geom.left,
      right: geom.right,
      top: geom.top,
      bottom: geom.bottom,
      kind: geom.kind,
    };
  });
  const bandById = new Map(bandSpecs.map((b) => [b.id, b]));

  const dynEras = ERA_SPECS.map((er, idx) => ({
    id: er.id,
    order: idx,
    label: say(er.labelKey),
    dates: say(er.datesKey),
    note: say(er.noteKey),
  }));

  const entityEraOrders = (e) => {
    const works = new Set();
    for (const ref of e.refs || []) {
      const u = group.unitOf.get(ref);
      if (u?.work_id) works.add(u.work_id);
    }
    for (const vs of e.volume_states || []) if (vs.work_id) works.add(vs.work_id);
    const orders = [];
    ERA_SPECS.forEach((er, idx) => {
      if ([...works].some((w) => er.works.has(w))) orders.push(idx);
    });
    return orders.length ? orders : [2];
  };

  // Build all 69 nodes
  const entityIds = Object.keys(NODE_LAYOUT);
  const rawNodes = entityIds.map((id) => {
    const e = group.byId.entities.get(id);
    if (!e) throw new Error(`${SHEET_ID}: unknown entity "${id}"`);
    const lay = NODE_LAYOUT[id];
    const nodeKind = NODE_KIND_OVERRIDE[id] || NODE_KIND_MAP[e.kind] || "person";
    const eraOrders = entityEraOrders(e);
    const base = {
      id: e.id,
      name: e.name,
      kind: nodeKind,
      ...(e.certainty && e.certainty !== "canonical" ? { status: e.certainty } : {}),
      house: lay.band,
      world: e.world || "Malazan",
      major: lay.major !== undefined ? Boolean(lay.major) : Boolean(e.major),
      ...(lay.solid ? { solid: true } : {}),
      ...(lay.epithetKey ? { epithet: say(lay.epithetKey) } : {}),
      size: lay.size || 12,
      ...(e.aliases && e.aliases.length ? { aliases: e.aliases } : {}),
      ...(ROUTE_NAMES[id] ? { routeNames: ROUTE_NAMES[id] } : {}),
      ...(e.forms && e.forms.length
        ? {
            forms: e.forms.map((f) => ({
              name: f.name,
              kind: FORM_KIND_MAP[f.kind] || "alias",
              certainty: f.certainty || "canonical",
              refs: st.refs(f.refs || e.refs),
              context: f.context,
            })),
          }
        : {}),
      era: dynEras[eraOrders[0]].label,
      eraOrders,
      generation: lay.generation,
      locator: e.locator,
      note: e.role_summary,
      refs: st.refs(e.refs),
      at: lay.at,
    };
    const r = plateCard({ ...base, broad: true });
    return { ...base, w: r.w, h: r.h };
  });
  const nodeById = new Map(rawNodes.map((n) => [n.id, n]));

  // Strict card containment & spacing check
  const layoutErrors = [];
  for (const n of rawNodes) {
    const r = plateCard(n);
    const b = bandById.get(n.house);
    if (r.x < b.left + 3 || r.x + r.w > b.right - 3 || r.y < b.top + 18 || r.y + r.h > b.bottom - 2) {
      layoutErrors.push(
        `Card ${n.id} [${round(r.x)}..${round(r.x + r.w)}, ${round(r.y)}..${round(r.y + r.h)}] overflows band ${b.id} [${b.left}..${b.right}, ${b.top}..${b.bottom}]`,
      );
    }
  }
  for (let i = 0; i < rawNodes.length; i++) {
    const a = plateCard(rawNodes[i]);
    for (let j = i + 1; j < rawNodes.length; j++) {
      const b = plateCard(rawNodes[j]);
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (ox > -6 && oy > -6) {
        layoutErrors.push(
          `Card overlap/graze: ${rawNodes[i].id} & ${rawNodes[j].id} (ox=${ox.toFixed(1)}, oy=${oy.toFixed(1)})`,
        );
      }
    }
  }

  const midX = (idA, idB) => {
    const a = plateCard(nodeById.get(idA));
    const b = plateCard(nodeById.get(idB));
    const left = a.x < b.x ? a : b;
    const right = a.x < b.x ? b : a;
    return round((left.x + left.w + right.x) / 2);
  };

  const unions = UNION_SPECS.map((spec) => {
    const u = group.byId.unions.get(spec.id);
    if (!u) throw new Error(`${SHEET_ID}: unknown union "${spec.id}"`);
    return {
      id: u.id,
      kind: spec.kindOverride || u.kind,
      certainty: spec.certaintyOverride || u.certainty || "canonical",
      partners: u.partner_ids,
      ...(spec.children?.length ? { children: spec.children } : {}),
      at: [midX(u.partner_ids[0], u.partner_ids[1]), spec.y],
      ...(spec.busY !== undefined ? { busY: spec.busY } : {}),
      label: u.label,
      note: u.note,
      locator: u.locator,
      refs: st.refs(u.refs),
    };
  });

  const relById = new Map(group.entities.relationships.map((r) => [r.id, r]));
  const edges = REL_IDS.map((rid) => {
    const r = relById.get(rid);
    if (!r) throw new Error(`${SHEET_ID}: unknown relationship "${rid}"`);
    if (!nodeById.has(r.from_id) || !nodeById.has(r.to_id)) {
      throw new Error(`${SHEET_ID}: edge endpoint missing for ${rid}: ${r.from_id} -> ${r.to_id}`);
    }
    const via = EDGE_VIA[rid];
    const fromY = nodeById.get(r.from_id).at[1];
    const toY = nodeById.get(r.to_id).at[1];
    const crossRow = r.kind === "identity" && Math.abs(fromY - toY) > 24;
    return {
      from: r.from_id,
      to: r.to_id,
      kind: r.kind,
      certainty: r.certainty || "canonical",
      layer: ["possession", "identity", "creation"].includes(r.kind) ? "overlay" : "structural",
      ...(crossRow ? { crossRow: true } : {}),
      ...(via ? { via } : {}),
      label:
        r.label === "Adopted First Son"
          ? "Adopted first son"
          : r.label === "Lovers and High Mages"
            ? "Lovers and high mages"
            : r.label,
      note: r.note,
      locator: r.locator,
      refs: st.refs(r.refs),
    };
  });

  const dynPresets = [
    { id: "all-malazan", label: say("preset-all-label"), mode: "atlas", note: say("preset-all-note") },
    { id: "silverfox-composite-cone", label: say("preset-silverfox-label"), mode: "cone", focusId: "silverfox", direction: "both", depth: 2, note: say("preset-silverfox-note") },
    { id: "panel-elder-tiste", label: say("preset-elder-label"), mode: "panel", panelId: "elder-tiste", note: say("preset-elder-note") },
    { id: "panel-jaghut-silverfox", label: say("preset-jaghut-label"), mode: "panel", panelId: "jaghut-imass-silverfox", note: say("preset-jaghut-note") },
    { id: "panel-letherii", label: say("preset-letherii-label"), mode: "panel", panelId: "letherii-houses", note: say("preset-letherii-note") },
    { id: "panel-paran-empire", label: say("preset-paran-label"), mode: "panel", panelId: "paran-empire", note: say("preset-paran-note") },
    { id: "panel-teblor-nom", label: say("preset-teblor-label"), mode: "panel", panelId: "teblor-genabackis", note: say("preset-teblor-note") },
  ];

  const geography = {
    chart: "genealogy",
    subtitle: say("subtitle"),
    cartouche: [700, 34],
    note: say("sheet-note"),
    sources: st.list,
    ...(sheet.key_labels ? { keyLabels: sheet.key_labels } : {}),
    keyArrows: true,
    houses,
    bands: bandSpecs,
    nodes: rawNodes,
    unions,
    edges,
    dynamic: {
      eras: dynEras,
      presets: dynPresets,
    },
  };

  // ── Exact Standard-3 Rendered-Geometry Verification Suite ─────────────────
  const geom = genealogy.prepare({ ...geography, standard: 3 });
  const lines = [
    ...geom.unions.flatMap((u) =>
      [...u.partnerSegs, ...u.childSegs].map((s) => ({
        key: u._key,
        own: [...u.partners, ...(u.children || [])],
        name: `union:${u.id}`,
        pts: s.pts,
      })),
    ),
    ...geom.edges
      .filter((e) => (e.minZoom ?? 1) <= 1)
      .map((e) => ({
        key: genealogy.figureOf(e).trunk,
        edge: e,
        own: [e.from, e.to],
        name: `${e.from}->${e.to}`,
        pts: e.pts,
      })),
  ];
  const boxes = geom.nodes.map((n) => ({
    id: n.id,
    name: n.name,
    x: n._rect.x,
    y: n._rect.y,
    w: n._rect.w,
    h: n._rect.h,
  }));
  const audit = auditLinks(lines, boxes, (a, b) => !!(a.edge && b.edge && genealogy.oneFigure(a.edge, b.edge)));
  const titleHits = geom.bands.filter((b) => !b._title.clear).map((b) => `Band title struck: ${b.label}`);
  const unsig = genealogy.unsigned(geom).map((e) => `Unsigned edge: ${e.from}->${e.to} (${e.kind}, clear=${e._clear})`);

  const adj = new Map(geom.nodes.map((n) => [n.id, new Set()]));
  for (const e of geom.edges.filter((x) => (x.minZoom ?? 1) <= 1)) {
    adj.get(e.from).add(e.to);
    adj.get(e.to).add(e.from);
  }
  for (const u of geom.unions) {
    const members = [...u.partnerNodes, ...u.childNodes].map((n) => n.id);
    for (let i = 1; i < members.length; i++) {
      adj.get(members[0]).add(members[i]);
      adj.get(members[i]).add(members[0]);
    }
  }
  const seen = new Set();
  const islands = [];
  for (const n of geom.nodes) {
    if (seen.has(n.id)) continue;
    const comp = [];
    const stack = [n.id];
    seen.add(n.id);
    while (stack.length) {
      const cur = stack.pop();
      comp.push(cur);
      for (const nxt of adj.get(cur)) {
        if (!seen.has(nxt)) {
          seen.add(nxt);
          stack.push(nxt);
        }
      }
    }
    islands.push(comp);
  }
  islands.sort((a, b) => b.length - a.length);

  if (process.env.MALAZAN_GENE_DIAG) {
    console.log(
      `DIAG layout=${layoutErrors.length} overlaps=${audit.overlaps.length} pierced=${audit.pierced.length} crossings=${audit.crossings.length} titles=${titleHits.length} unsigned=${unsig.length} islands=${islands.map((c) => c.length).join("+")}`,
    );
    for (const s of layoutErrors) console.log("  LAY:", s);
    for (const s of audit.overlaps) console.log("  OVL:", s);
    for (const s of audit.pierced) console.log("  PRC:", s);
    for (const s of audit.crossings) console.log("  X  :", s);
    for (const s of titleHits) console.log("  TTL:", s);
    for (const s of unsig) console.log("  SGN:", s);
  } else {
    const allErrs = [
      ...layoutErrors,
      ...audit.overlaps,
      ...audit.pierced,
      ...audit.crossings,
      ...titleHits,
      ...unsig,
    ];
    if (allErrs.length) {
      throw new Error(`Geometry errors (${allErrs.length}):\n  ${allErrs.join("\n  ")}`);
    }
  }

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(
      bandSpecs.map((b) => [b.label, [b.left, b.top, b.right - b.left, b.bottom - b.top]]),
    ),
  };

  const volBooks = buildVolumeBooks(group, sheet, say, nodeById);

  const mapDoc = {
    version: 1,
    standard: 3,
    tier: sheet.tier || "relations",
    id: sheet.sheet_id,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: volBooks.map((b) => b.file),
  };

  tagSheet(group, SHEET_ID, { geography, places, books: volBooks.map((b) => b.doc) });

  fs.mkdirSync(dir, { recursive: true });
  const keepFiles = new Set(["map.json", "geography.json", "places.json", "STAGE", ...volBooks.map((b) => b.file)]);
  for (const entry of fs.readdirSync(dir)) {
    if (entry.endsWith(".json") && !keepFiles.has(entry)) {
      fs.unlinkSync(path.join(dir, entry));
    }
  }

  writeCompactJSON(path.join(dir, "map.json"), mapDoc);
  writeCompactJSON(path.join(dir, "geography.json"), geography);
  writeCompactJSON(path.join(dir, "places.json"), places);
  for (const b of volBooks) writeCompactJSON(path.join(dir, b.file), b.doc);
  writeStage(dir, "live");

  const { bytes, limit } = weigh(path.join(dir, "map.json"));
  const restEdges = edges.filter((e) => (e.minZoom ?? 1) <= 1).length;
  console.log(
    `Generated ${SHEET_ID} -> ${dir} (${rawNodes.length} nodes, ${unions.length} unions, ${restEdges}/${edges.length} resting edges, ${volBooks.length} volume tours, islands=${islands.map((c) => c.length).join("+")}, ${(bytes / 1024).toFixed(1)}/${(limit / 1024).toFixed(0)} KiB)`,
  );
  return { dir, nodes: rawNodes.length, unions: unions.length, edges: edges.length, bytes, limit };
}

if (require.main === module) {
  generate(outBase());
}

module.exports = { generate };
