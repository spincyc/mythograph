// Illuminated evidence-board generator for `solar-cycle-epistemic`
// (*Scribes, Masks & Minds* · diagram:board · standard: 3).
//
// Two-axis architecture:
//   LEFT  -> Three nested illuminated manuscript codices (gold · page cards)
//   MID   -> Five sculpted arched mind-transfer bridges across the center (teal · round spans)
//   RIGHT -> Physical relics, proofs & narrator slips (red · box plates)
//   TOP -> MIDDLE -> BOTTOM = New Sun -> Long Sun -> Short Sun
//
// Color carries ONE distinction only (manuscript chain vs. mind transfer vs. proof/slip);
// stroke solidity separates documented chains (solid) from open riddles & mask slips (dashed).
// 100% of prose, cards, links, hypotheses, lenses, presets, motifs, citations, and tours
// load strictly from `sources/solar-cycle/` via common.js and tools/kit/source.js.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const {
  getGroup,
  getSheet,
  resolveSheetDir,
  scopeFilter,
  sourceIndex,
  writeJSON,
  writeStage,
  sheetTours,
  shortNote,
} = require("./common");
const { sheetWords, tagSheet } = require("../../kit/source");
const A = require("./epistemic-art");

const SHEET_ID = "solar-cycle-epistemic";
const { say } = sheetWords(getGroup(), SHEET_ID);

// =============================================================================
// CARD LAYOUT — 27 CLICKABLE CARDS (fitted heights: 34u 1-line, 50u 2-line; ALL >= 15u!)
// =============================================================================
// Strict ONE-color distinction at rest:
//   LEFT   = `gold` (`page` folios)       — Manuscript chains
//   CENTER = `teal` (`round` spans)       — Five mind-transfer bridges
//   RIGHT  = `red`  (`box` plates)        — Physical relics, proofs & narrator slips
// Open/disputed riddles stay visibly `dashed` at rest (never overwritten by default hypothesis!).
// `round` cards stay `line: "solid"` (hero/open pill borders are drawn via A.pillHalo in Layer 1
// so no rectangular stroke ever clashes with a rounded pill!).

const CARD_STYLE = {
  // ── LEFT: THREE NESTED ILLUMINATED MANUSCRIPT CODICES (`gold` · `page`) ──
  // Codex I — The New Sun (open two-page spread: Brown Book -> Memoir -> Lead Coffer -> G.W.)
  "ms-gw-translator":     { box: [64, 272, 192, 50], shape: "page", align: "left", tint: "gold", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "ms-lead-coffer":       { box: [274, 279, 190, 36], shape: "page", align: "left", tint: "gold", line: "solid",  weight: 1.45, size: 15, when: { hypothesis: "first-severian-loop", weight: 2.3 } },
  "ms-brown-book":        { box: [64, 365, 194, 36], shape: "page", align: "left", tint: "gold", line: "solid",  weight: 1.35, size: 15 },
  "ms-house-absolute":    { box: [274, 358, 190, 50], shape: "page", align: "left", tint: "gold", line: "double", weight: 1.55, size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },

  // Codex II — The Long Sun (nested +12u inward; Nettle roundel at left clasp)
  "ms-book-of-silk":      { box: [184, 528, 226, 36], shape: "page", align: "left", tint: "gold", line: "double", weight: 1.55, size: 15 },
  "ms-my-defense":        { box: [224, 593, 238, 36], shape: "page", align: "left", tint: "gold", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },

  // Codex III — The Short Sun (nested +24u inward; strictly aligned x=224, w=238 for plumb vertical links)
  "ms-gaonese-notebooks": { box: [224, 739, 238, 50], shape: "page", align: "left", tint: "gold", line: "double", weight: 1.55, size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },
  "ms-lizard-coeditors":  { box: [224, 808, 238, 36], shape: "page", align: "left", tint: "gold", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "ms-remora-afterword":  { box: [224, 864, 238, 36], shape: "page", align: "left", tint: "gold", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },

  // ── CENTER: FIVE SCULPTED ARCHED MIND-TRANSFER BRIDGES (`teal` · `round`) ──
  // Bridge 1 — Alzabo & anima
  "cm-alzabo-thecla":     { box: [506, 240, 238, 48], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.45, size: 15 },
  "cm-autarch-phial":     { box: [584, 304, 250, 48], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.45, size: 15 },
  "cm-three-severians":   { box: [648, 370, 238, 48], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.85, size: 15, when: { hypothesis: "first-severian-loop", weight: 2.5 } },

  // Bridge 2 — Mirror & cyborg
  "cm-jonas-in-miles":    { box: [656, 441, 228, 38], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.4,  size: 15 },

  // Bridge 3 — Mainframe scan (central Urth-to-Whorl keystone)
  "cm-typhon-to-pas":     { box: [648, 513, 240, 50], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.85, size: 15, when: { hypothesis: "first-severian-loop", weight: 2.5 } },

  // Bridge 4 — Chem graft & proxy
  "cm-rose-in-marble":    { box: [508, 588, 238, 46], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.45, size: 15 },
  "cm-chem-proxies":      { box: [618, 654, 260, 48], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.45, size: 15 },

  // Bridge 5 — Blood-imprint (solid span) & Neighbor SilkHorn transfer (dashed span)
  "cm-inhumi-imprint":    { box: [514, 740, 266, 48], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.45, size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.2 } },
  "cm-silkhorn-bargain":  { box: [624, 850, 264, 52], shape: "round", align: "middle", tint: "teal", line: "solid", weight: 1.75, size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.5 } },

  // ── RIGHT: PHYSICAL RELICS, PROOFS & NARRATOR SLIPS (`red` · `box`) ──
  // New Sun Relics & Slips
  "rp-inire-mirrors":       { box: [936, 238, 198, 36], shape: "box", align: "left", tint: "red", line: "solid",  weight: 1.4,  size: 15, when: { hypothesis: "first-severian-loop", weight: 2.2 } },
  "rp-memory-slips":        { box: [1152, 236, 200, 50], shape: "box", align: "left", tint: "red", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "rp-dorcas-ouen":         { box: [1152, 304, 200, 36], shape: "box", align: "left", tint: "red", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "rp-claw-bootstrap":      { box: [936, 368, 210, 52], shape: "box", align: "left", tint: "red", line: "double", weight: 1.65, size: 15, when: { hypothesis: "first-severian-loop", weight: 2.4 } },
  "rp-terminus-est":        { box: [1166, 370, 186, 48], shape: "box", align: "left", tint: "red", line: "solid",  weight: 1.4,  size: 15, when: { hypothesis: "first-severian-loop", weight: 2.2 } },

  // Long Sun Proofs & Unmaskings
  "rp-exodus-hardware":     { box: [936, 513, 238, 50], shape: "box", align: "left", tint: "red", line: "solid",  weight: 1.45, size: 15, when: { hypothesis: "first-severian-loop", weight: 2.2 } },
  "rp-quetzal-mask":        { box: [936, 660, 224, 36], shape: "box", align: "left", tint: "red", line: "dashed", weight: 1.5,  size: 15, when: { hypothesis: "narrator-veil", weight: 2.0 } },

  // Short Sun Identity Proofs
  "rp-azoth-voided-cross":  { box: [936, 770, 216, 36], shape: "box", align: "left", tint: "red", line: "solid",  weight: 1.45, size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.2 } },
  "rp-oreb-hyacinth-proof": { box: [936, 858, 216, 36], shape: "box", align: "left", tint: "red", line: "dashed", weight: 1.55, size: 15, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },
};

// =============================================================================
// ALL 22 SEMANTIC LINKS — 100% PLANAR, ZERO CROSSINGS, HONEST PROVEN VS OPEN
// =============================================================================
// Proven / documented chains use `solid` arrows (matching endpoint hue);
// Disputed / open riddles & narrator slips stay visibly `dashed` in `red` at rest!

const LINK_STYLE = {
  // Codex I — New Sun manuscript chain
  "lnk-brown-memoir":        { bend: "straight", arrow: "end", tint: "gold", line: "solid",  weight: 1.5 },
  "lnk-memoir-coffer":       { bend: "straight", arrow: "end", tint: "gold", line: "solid",  weight: 1.5 },
  "lnk-coffer-gw":           { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "narrator-veil", weight: 2.0 } },

  // Concentric upper New Sun corridors (y = 198 outer dashed, y = 211 inner solid — 17u clear of y = 228 frames!)
  "lnk-gw-slips":            { via: [[228, 198], [1252, 198]], bend: "elbow", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "lnk-mirrors-coffer":      { via: [[1035, 211], [369, 211]], bend: "elbow", arrow: "end", tint: "gold", line: "solid",  weight: 1.45, when: { hypothesis: "first-severian-loop", weight: 2.2 } },

  // Bridge 1 — Alzabo & anima diagonal chain -> Claw
  "lnk-thecla-autarch":      { via: [[762, 264], [762, 304]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.5 },
  "lnk-autarch-severians":   { via: [[852, 328], [852, 370]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.5 },
  "lnk-severians-claw":      { bend: "straight", arrow: "end", tint: "teal", line: "solid",  weight: 1.55, when: { hypothesis: "first-severian-loop", tint: "red", weight: 2.3 } },

  // New Sun Relics local links + Bridge 2 & Bridge 3 feeds
  "lnk-slips-dorcas":        { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "lnk-terminus-claw":       { bend: "straight", arrow: "end", tint: "red",  line: "solid",  weight: 1.5,  when: { hypothesis: "first-severian-loop", weight: 2.2 } },
  "lnk-claw-miles":          { via: [[976, 460]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.45 },
  "lnk-claw-typhon":         { via: [[1041, 492], [772, 492]], bend: "elbow", arrow: "end", tint: "red", line: "dashed", weight: 1.55, when: { hypothesis: "first-severian-loop", weight: 2.3 } },

  // Long Sun — Codex II, Bridge 3, Bridge 4
  "lnk-book-silk-defense":   { via: [[196, 611]], bend: "elbow", arrow: "end", tint: "gold", line: "solid", weight: 1.5 },
  "lnk-rose-defense":        { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "narrator-veil", weight: 2.0 } },
  "lnk-typhon-hardware":     { bend: "straight", arrow: "end", tint: "teal", line: "solid",  weight: 1.5 },
  "lnk-proxies-quetzal":     { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "narrator-veil", weight: 2.0 } },

  // Long Sun -> Short Sun seam & Codex III / Bridge 5 (routed cleanly above & below Patera Silk!)
  "lnk-quetzal-inhumi":      { via: [[982, 722], [736, 722]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.5 },
  "lnk-inhumi-notebooks":    { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },
  "lnk-notebooks-coeditors": { bend: "straight", arrow: "end", tint: "gold", line: "solid",  weight: 1.5 },
  "lnk-coeditors-remora":    { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.55, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },
  "lnk-azoth-silkhorn":      { via: [[964, 826], [790, 826]], bend: "elbow", arrow: "end", tint: "teal", line: "solid", weight: 1.5, when: { hypothesis: "silkhorn-convergence", weight: 2.3 } },
  "lnk-silkhorn-proof":      { bend: "straight", arrow: "end", tint: "red",  line: "dashed", weight: 1.6,  when: { hypothesis: "silkhorn-convergence", weight: 2.4 } },
};

const SILKHORN_LENS = "lens-silkhorn-riddle";

// Clean 5-item visual legend (ONE color distinction + Proven vs Open links)
const KEY_ITEMS = [
  { text: say("key-manuscript"), tint: "gold" },
  { text: say("key-transfer"),   tint: "teal" },
  { text: say("key-proof"),      tint: "red" },
  { text: say("key-proven"),     line: "solid",  arrow: true, tint: "ink" },
  { text: say("key-open"),       line: "dashed", arrow: true, tint: "red" },
];

const TOUR_TINT = {
  "tour-traps-of-memory":     "#9a2d22",
  "tour-five-mind-transfers": "#1b5f5c",
  "tour-nested-manuscripts":  "#6a4e08",
  "tour-loops-and-hardware":  "#235480",
};

const REGIONS = {
  "Nested manuscripts":              [26, 174, 462, 754],
  "Five mind-transfer bridges":      [492, 174, 420, 754],
  "Relics, proofs & slips":          [920, 174, 454, 754],
  "New Sun chronicle & relics":      [26, 198, 1348, 290],
  "Long Sun Whorl & Mainframe":      [26, 492, 1348, 224],
  "Short Sun notebooks & SilkHorn":  [26, 718, 1348, 210],
};

// =============================================================================
// LOCATOR DERIVATION (100% from sources/solar-cycle/citations.json)
// =============================================================================

function deriveLinkLocator(refIds, group) {
  const cites = (group.citations && group.citations.sources) || {};
  const parts = [];
  for (const rid of refIds || []) {
    const raw = cites[rid];
    if (!raw) continue;
    const m = raw.match(/^[^,]+,\s*([^(]+)\([^)]+\),\s*(.+)$/);
    if (m) {
      const title = m[1].trim();
      const rest = m[2].trim().split(",")[0].split(":")[0].trim();
      parts.push(`${title}, ${rest}`);
    } else {
      parts.push(raw);
    }
  }
  return parts.length ? parts.join("; ") : "Solar Cycle";
}

function sentenceCase(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// =============================================================================
// SPEC BUILDER
// =============================================================================

function buildSpec(group, sheet, src) {
  const struct = group.structures;
  const scopedItems = scopeFilter(struct.items, sheet.scope.item_ids);
  const itemById = new Map(scopedItems.map((it) => [it.id, it]));
  const motifById = new Map(struct.systems_and_motifs.map((m) => [m.id, m]));
  const silkPreset = (sheet.presets || []).find((p) => p.id === "silkhorn-identity-test");
  const silkItemIds = new Set(silkPreset?.item_ids || []);

  const spec = [];

  // ── LAYER 1: Architectural folio frames, nested codices, arched bridges & specimen trays ──
  spec.push(
    // Masthead key tray (left of cartouche, chamfered manuscript card)
    { mark: "shape", path: A.rectPath(192, 30, 286, 122), fill: "paper", tint: "gold", line: "solid", weight: 1.05 },

    // Masthead divider hairlines under top banner (y = 166)
    { mark: "rule", points: [[38, 166], [478, 166]], tint: "gold", line: "solid", weight: 1.15 },
    { mark: "rule", points: [[504, 166], [896, 166]], tint: "teal", line: "solid", weight: 1.15 },
    { mark: "rule", points: [[922, 166], [1358, 166]], tint: "red",  line: "solid", weight: 1.15 },
    A.finial(38, 166, "gold"),
    A.finial(478, 166, "gold"),
    A.finial(504, 166, "teal"),
    A.finial(896, 166, "teal"),
    A.finial(922, 166, "red"),
    A.finial(1358, 166, "red"),

    // Outer archival nesting spine rail + Three Tightened Nested Illuminated Codices (LEFT)
    ...A.nestingSpineRail(),
    ...A.codexFrame([48, 228, 428, 202], { tint: "gold", lens: ["lens-scribe-chains", "lens-memory-traps"] }),
    ...A.codexFrame([60, 490, 416, 162], { tint: "gold", lens: ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS] }),
    ...A.codexFrame([72, 690, 404, 226], { tint: "gold", open: true, lens: ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS] }),

    // Sculpted Arched Mind-Transfer Bridges anchored flush between Codices (x=486) and Trays (x=918)
    // Every bridge plank carries ONLY the exact lenses of the cards resting on it (zero dim bleed!)
    ...A.archedBridge([486, 264], [918, 394], { half: 31, bow: 15, tint: "teal", lens: ["lens-mind-transfers"] }),
    ...A.archedBridge([486, 460], [918, 458], { half: 20, bow: 9,  tint: "teal", lens: ["lens-mind-transfers"] }),
    ...A.archedBridge([486, 538], [918, 538], { half: 25, bow: 11, tint: "teal", lens: ["lens-mind-transfers", "lens-relic-mechanics"] }),
    ...A.archedBridge([486, 611], [918, 682], { half: 26, bow: 12, tint: "teal", lens: ["lens-mind-transfers"] }),
    // Bridge 5 split cleanly: solid upper arch (documented blood-imprint) + dashed lower arch (disputed SilkHorn)
    ...A.archedBridge([486, 764], [918, 764], { half: 23, bow: 9,  tint: "teal", lens: ["lens-mind-transfers", SILKHORN_LENS] }),
    ...A.archedBridge([486, 876], [918, 876], { half: 24, bow: 10, tint: "teal", dashed: true, lens: ["lens-mind-transfers", "lens-memory-traps", SILKHORN_LENS] }),

    // Custom sculpted outer pill halos for hero & open-riddle rounded mind-transfer cards
    A.pillHalo(CARD_STYLE["cm-three-severians"].box, { tint: "teal", line: "solid",  pad: 3.4, weight: 1.05, lens: ["lens-mind-transfers", "lens-relic-mechanics"] }),
    A.pillHalo(CARD_STYLE["cm-typhon-to-pas"].box,   { tint: "teal", line: "solid",  pad: 3.4, weight: 1.05, lens: ["lens-mind-transfers", "lens-relic-mechanics"] }),
    A.pillHalo(CARD_STYLE["cm-silkhorn-bargain"].box, { tint: "red", line: "dashed", pad: 4.0, weight: 1.45, lens: ["lens-mind-transfers", "lens-memory-traps", SILKHORN_LENS] }),

    // Three Specimen Evidence Trays (RIGHT — pulled clear of SE corner filigree!)
    ...A.specimenTray([924, 228, 436, 214], { tint: "red", lens: ["lens-memory-traps", "lens-relic-mechanics"] }),
    ...A.specimenTray([924, 500, 436, 210], { tint: "red", lens: ["lens-relic-mechanics", "lens-memory-traps"] }),
    ...A.specimenTray([924, 748, 436, 168], { tint: "red", dashed: true, lens: ["lens-memory-traps", "lens-relic-mechanics", SILKHORN_LENS] }),

    // ── LAYER 2: Masked Scribes Masthead Gallery + Contextual cast.js Portrait Roundels ──
    ...A.scribeFrieze([912, 30, 298, 122]),
    ...A.portraitRoundel("thecla",             { state: "court",   x: 544,  y: 362, r: 24,   bgTint: "teal", bgWeight: 0.4, rimTint: "teal", lens: ["lens-mind-transfers"] }),
    ...A.portraitRoundel("nettle",             {                   x: 116,  y: 568, r: 24,   bgTint: "gold", bgWeight: 1,   rimTint: "gold", lens: ["lens-scribe-chains", SILKHORN_LENS] }),
    ...A.hoofHideRoundels(148, 856, 19, ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS]),
    ...A.portraitRoundel("patera-silk",        { state: "augur",   x: 854,  y: 764, r: 19.5, bgTint: "teal", bgWeight: 1,   rimTint: "teal", lens: ["lens-mind-transfers", "lens-memory-traps", SILKHORN_LENS] }),
    ...A.portraitRoundel("prolocutor-quetzal", {                   x: 1268, y: 646, r: 24,   bgTint: "red",  bgWeight: 0.4, rimTint: "red",  lens: ["lens-memory-traps"] }),
    ...A.portraitRoundel("oreb",               { state: "perched", x: 1296, y: 826, r: 27,   bgTint: "gold", bgWeight: 0.4, rimTint: "red",  lens: ["lens-memory-traps", SILKHORN_LENS] }),

    // ── LAYER 3: 11 Sculpted Wolfean Copperplate Emblems + Azoth & Wild-Hyacinth Vignette ──
    ...A.leadCofferThornEmblem(106, 92, motifById.get("motif-lead-coffer"), src),
    ...A.choughTwinOrbsEmblem(1292, 92, motifById.get("motif-chough-thorn"), src),
    ...A.alzaboVialEmblem(834, 264, motifById.get("motif-alzabo-phial"), src),
    ...A.terminusEstHiltEmblem(1042, 320, motifById.get("motif-terminus-est-hilt"), src),
    ...A.astralMirrorPrismEmblem(572, 459, motifById.get("motif-astral-mirror-prism"), src),
    ...A.typhonMainframeEmblem(568, 538, motifById.get("motif-two-headed-typhon-pas"), src),
    ...A.chemFaceplateEmblem(556, 682, motifById.get("motif-chem-faceplate-eye"), src),
    ...A.sacredWindowCrossEmblem(1268, 548, motifById.get("motif-sacred-window"), src),
    ...A.inhumiMaskEmblem(1048, 610, motifById.get("motif-inhumi-fang-mask"), src),
    ...A.nestedCodicesQuillEmblem(148, 764, motifById.get("motif-nested-codices"), src),
    ...A.neighborRingBrookEmblem(552, 874, motifById.get("motif-neighbor-ring-corridors"), src),
    ...A.azothHyacinthVignette(1204, 832, ["lens-memory-traps", "lens-relic-mechanics", SILKHORN_LENS]),
  );

  // ── LAYER 4: All 27 Clickable Board Cards (verbatim source titles at 15u!) ──
  for (const item of scopedItems) {
    const st = CARD_STYLE[item.id];
    if (!st) throw new Error(`Missing CARD_STYLE for solar-cycle-epistemic item "${item.id}"`);
    const itemLenses = silkItemIds.has(item.id)
      ? [...new Set([...(item.lens_ids || []), SILKHORN_LENS])]
      : item.lens_ids;
    spec.push({
      mark: "card",
      id: item.id,
      name: item.name,
      box: st.box,
      title: item.title,
      shape: st.shape,
      align: st.align,
      tint: st.tint,
      line: st.line,
      weight: st.weight,
      size: st.size,
      lens: itemLenses,
      ...(st.when ? { when: st.when } : {}),
      locator: item.locator,
      note: shortNote(item.note),
      refs: src.refs(item.refs),
    });
  }

  // ── LAYER 5: All 22 Clickable Planar Links (zero crossings, zero card hits) ──
  for (const lk of struct.links) {
    const st = LINK_STYLE[lk.id];
    if (!st) throw new Error(`Missing LINK_STYLE for solar-cycle-epistemic link "${lk.id}"`);
    const fromItem = itemById.get(lk.from_id);
    const toItem = itemById.get(lk.to_id);
    if (!fromItem || !toItem) {
      throw new Error(`Link "${lk.id}" references missing item (${lk.from_id} -> ${lk.to_id})`);
    }
    const lensUnion = [...new Set([...(fromItem.lens_ids || []), ...(toItem.lens_ids || [])])];
    if (silkItemIds.has(lk.from_id) && silkItemIds.has(lk.to_id)) {
      lensUnion.push(SILKHORN_LENS);
    }
    spec.push({
      mark: "link",
      id: lk.id,
      name: sentenceCase(lk.label),
      from: lk.from_id,
      to: lk.to_id,
      ...(st.via ? { via: st.via } : {}),
      bend: st.bend,
      arrow: st.arrow,
      tint: st.tint,
      line: st.line,
      weight: st.weight,
      lens: lensUnion,
      ...(st.when ? { when: st.when } : {}),
      locator: deriveLinkLocator(lk.refs, group),
      note: lk.note,
      refs: src.refs(lk.refs),
    });
  }

  // ── LAYER 6: Crisp Headings, Key, Era Titles, Bridge Labels & Portrait Captions (ALL >= 14.5u!) ──
  spec.push(
    // Left Masthead 5-item Key (14.5u — clean 1-column reading)
    {
      mark: "key",
      at: [204, 38],
      columns: 1,
      width: 266,
      size: 14.5,
      items: KEY_ITEMS,
    },

    // Right Masthead Masked Scribes header & portrait names (14.5u)
    { mark: "text", at: [1061, 47],  text: say("frieze-scribes"), style: "heading", anchor: "middle", tint: "gold", size: 14.5 },
    { mark: "text", at: [962, 136],  text: "Severian", style: "label", anchor: "middle", tint: "ink", size: 14.5 },
    { mark: "text", at: [1061, 136], text: "Horn",     style: "label", anchor: "middle", tint: "ink", size: 14.5 },
    { mark: "text", at: [1160, 136], text: "SilkHorn", style: "label", anchor: "middle", tint: "ink", size: 14.5 },

    // Three Column Headers (y = 184, size = 15 — zero bare counts!)
    { mark: "text", at: [256, 184],  text: say("col-manuscripts"), style: "heading", anchor: "middle", tint: "gold", size: 15 },
    { mark: "text", at: [700, 184],  text: say("col-transfers"),   style: "heading", anchor: "middle", tint: "teal", size: 15 },
    { mark: "text", at: [1144, 184], text: say("col-proofs"),      style: "heading", anchor: "middle", tint: "red",  size: 15 },

    // Three Nested Codex Era Headers (inside each codex top bar, size = 14.5)
    { mark: "text", at: [72, 248], text: say("era-new-sun"),   style: "heading", anchor: "start", tint: "gold", size: 14.5, lens: ["lens-scribe-chains", "lens-memory-traps"] },
    { mark: "text", at: [84, 510], text: say("era-long-sun"),  style: "heading", anchor: "start", tint: "gold", size: 14.5, lens: ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS] },
    { mark: "text", at: [96, 710], text: say("era-short-sun"), style: "heading", anchor: "start", tint: "gold", size: 14.5, lens: ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS] },

    // Portrait names anchored cleanly beneath contextual cast.js roundels (14.5u, lens-synced!)
    { mark: "text", at: [544, 404],  text: "Thecla",               style: "label", anchor: "middle", tint: "teal", size: 14.5, lens: ["lens-mind-transfers"] },
    { mark: "text", at: [116, 610],  text: "Nettle",               style: "label", anchor: "middle", tint: "gold", size: 14.5, lens: ["lens-scribe-chains", SILKHORN_LENS] },
    { mark: "text", at: [148, 896],  text: say("twins-hoof-hide"), style: "label", anchor: "middle", tint: "gold", size: 14.5, lens: ["lens-scribe-chains", "lens-memory-traps", SILKHORN_LENS] },
    { mark: "text", at: [854, 804],  text: "Patera Silk",          style: "label", anchor: "middle", tint: "teal", size: 14.5, lens: ["lens-mind-transfers", "lens-memory-traps", SILKHORN_LENS] },
    { mark: "text", at: [1268, 690], text: "Prolocutor Quetzal",   style: "label", anchor: "middle", tint: "red",  size: 14.5, lens: ["lens-memory-traps"] },
    { mark: "text", at: [1296, 874], text: "Oreb",                 style: "label", anchor: "middle", tint: "red",  size: 14.5, lens: ["lens-memory-traps", SILKHORN_LENS] },
  );

  return spec;
}

// =============================================================================
// MAIN GENERATOR EXPORT
// =============================================================================

function primaryPresetHypothesis(preset) {
  const map = preset.readings || {};
  if (map["silkhorn-convergence"]) return "silkhorn-convergence";
  if (map["first-severian-loop"]) return "first-severian-loop";
  if (map["narrator-veil"]) return "narrator-veil";
  return undefined;
}

function generate(outBase) {
  const { group, sheet } = getSheet(SHEET_ID);
  const struct = group.structures;
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = sourceIndex(group, []);

  const spec = buildSpec(group, sheet, src);

  const scopedHypotheses = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);
  const hypotheses = scopedHypotheses.map((h) => ({
    id: h.id,
    label: h.label,
    default: Boolean(h.default),
    locator: h.locator,
    note: h.note,
    refs: src.refs(h.refs),
  }));

  const silkPreset = (sheet.presets || []).find((p) => p.id === "silkhorn-identity-test");
  const lenses = [
    ...struct.lenses.map((l) => ({
      id: l.id,
      label: l.label,
      note: l.note,
    })),
    ...(silkPreset
      ? [{
          id: SILKHORN_LENS,
          label: silkPreset.label,
          note: silkPreset.note,
        }]
      : []),
  ];

  const presets = sheet.presets.map((p) => {
    const hyp = primaryPresetHypothesis(p);
    return {
      id: p.id,
      label: p.label,
      lens: p.id === "silkhorn-identity-test" ? SILKHORN_LENS : p.lens_id,
      ...(hyp ? { hypothesis: hyp } : {}),
      note: p.note,
    };
  });

  const geography = {
    chart: "diagram",
    archetype: "board",
    kicker: sheet.kicker,
    subtitle: sheet.subtitle,
    cartouche: [700, 95],
    note: sheet.note,
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses,
      presets,
    },
    spec,
  };

  const places = {
    settlements: {},
    titles: {},
    regions: REGIONS,
  };

  // Curated step-through tours (book-01.json): 4 tours, 28 unique visits
  const itemById = new Map(struct.items.map((it) => [it.id, it]));
  const bookSrc = sourceIndex(group, []);
  const routes = sheetTours(group, SHEET_ID).map((tour) => {
    const visits = tour.stops.map((v) => {
      const it = itemById.get(v.item_id);
      if (!it) throw new Error(`Unknown item_id "${v.item_id}" in tour "${tour.id}"`);
      return {
        id: v.id,
        place: it.name,
        label: v.label,
        locator: v.locator,
        note: v.note,
        refs: bookSrc.refs(v.refs),
      };
    });
    const tourRefIds = [...new Set(tour.stops.flatMap((v) => v.refs || []))];
    return {
      name: tour.name,
      major: true,
      ...(TOUR_TINT[tour.id] ? { tint: TOUR_TINT[tour.id] } : {}),
      note: tour.note,
      refs: bookSrc.refs(tourRefIds),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const bookMeta = sheet.books?.[0] || { title: sheet.title, series: sheet.title, unit: "book" };
  const book01 = {
    title: bookMeta.title,
    series: bookMeta.series,
    unit: bookMeta.unit || "book",
    sources: bookSrc.list,
    routes,
  };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    ...(sheet.tier ? { tier: sheet.tier } : {}),
    standard: 3,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  tagSheet(group, SHEET_ID, { geography, places, books: [book01] });
  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book01);
  writeStage(dir, "live");

  const stats = weigh(path.join(dir, "map.json"));
  const cards = spec.filter((m) => m.mark === "card" && m.id).length;
  const shapes = spec.filter((m) => m.mark === "shape").length;
  const rules = spec.filter((m) => m.mark === "rule").length;
  const links = spec.filter((m) => m.mark === "link").length;
  const totalVisits = routes.reduce((acc, r) => acc + r.visits.length, 0);
  console.log(
    `[solar-cycle-epistemic] wrote ${dir} | cards=${cards} links=${links} shapes=${shapes} rules=${rules} tours=${routes.length} visits=${totalVisits} | plate=${stats.bytes}B / ${stats.limit}B`,
  );
  return stats;
}

if (require.main === module) {
  generate(process.argv[2]);
}

module.exports = { generate };
