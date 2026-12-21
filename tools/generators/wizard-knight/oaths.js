// Stage 4 cold-room generator for Sheet 5: wizard-knight-oaths (diagram:board v2).
// Blades, Oaths & Setr's Helm: heraldic artifact plate pairing sculpted sword silhouettes,
// two paired oath pillars, a circular four-stage blood covenant ring, Setr's winged great-helm
// visor split, and folded manuscript folios for Art's two-volume letter.
"use strict";

const path = require("path");
const {
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
} = require("./common");

const SHEET_ID = IDS.sheets.oaths;
const BOOK_K = "The Knight";
const BOOK_W = "The Wizard";

const r1 = (n) => Math.round(n * 10) / 10;

// Smooth cubic-Bezier circle using uppercase M/C/Z commands for diagram:board shape marks.
function circlePath(cx, cy, r) {
  const k = r * 0.55228475;
  return [
    `M${r1(cx)} ${r1(cy - r)}`,
    `C${r1(cx + k)} ${r1(cy - r)} ${r1(cx + r)} ${r1(cy - k)} ${r1(cx + r)} ${r1(cy)}`,
    `C${r1(cx + r)} ${r1(cy + k)} ${r1(cx + k)} ${r1(cy + r)} ${r1(cx)} ${r1(cy + r)}`,
    `C${r1(cx - k)} ${r1(cy + r)} ${r1(cx - r)} ${r1(cy + k)} ${r1(cx - r)} ${r1(cy)}`,
    `C${r1(cx - r)} ${r1(cy - k)} ${r1(cx - k)} ${r1(cy - r)} ${r1(cx)} ${r1(cy - r)}Z`,
  ].join("");
}

// Sculpted luminous greatsword silhouette for Eterne pointing right toward Greenflood swap (cx=700, cy=246).
function eterneBodyPath() {
  return [
    // Faceted sunburst wheel pommel + tapered two-hand grip + sweeping arched quillons + broad blade to spear point
    "M418 246",
    "L429 239",
    "C433 231 447 231 451 239",
    "L457 240",
    "L496 238",
    "L500 225",
    "Q504 211 518 206",
    "Q512 217 513 228",
    "L515 234",
    "L527 233",
    "L646 237",
    "Q664 239 678 246",
    "Q664 253 646 255",
    "L527 259",
    "L515 258",
    "L513 264",
    "Q512 275 518 286",
    "Q504 281 500 267",
    "L496 254",
    "L457 252",
    "L451 253",
    "C447 261 433 261 429 253",
    "Z",
  ].join(" ");
}

function eterneBevelPath() {
  // Bright sunlit upper blade bevel + pommel lozenge jewel
  return [
    "M517 246 L523 236 L645 239 L674 246 Z",
    "M434 246 L440 240 L446 246 L440 252 Z",
  ].join(" ");
}

function eterneEngravingPath() {
  // Central fuller channel, crossguard collar, grip cord wraps, and sunlit glint rays
  return [
    "M517 246 H666",
    "M524 244 H622",
    "M524 248 H622",
    "M504 235 V257",
    "M461 240 L466 252",
    "M470 239 L475 253",
    "M479 239 L484 253",
    "M488 239 L493 253",
    "M566 227 L572 220",
    "M606 228 L612 221",
    "M642 230 L648 224",
    "M566 265 L572 272",
    "M606 264 L612 271",
    "M642 262 L648 268",
  ].join(" ");
}

// Sculpted frost-edged Ice-Aelf blade for Sixth Fate Blade pointing left toward Greenflood swap (722, 246).
function sixthFateBodyPath() {
  return [
    // Horned Ice-Aelf pommel + angular grip + swept-back thorn quillons + recurved frost-notched blade
    "M982 234",
    "L970 241",
    "L965 233",
    "L952 239",
    "L908 240",
    "L904 226",
    "Q908 213 922 206",
    "Q898 212 891 228",
    "L886 235",
    "Q812 229 748 238",
    "Q733 240 722 246",
    "Q738 255 756 256",
    "L768 251",
    "L782 257",
    "L796 252",
    "L812 258",
    "L830 253",
    "L886 257",
    "L891 264",
    "Q898 280 922 286",
    "Q908 279 904 266",
    "L908 252",
    "L952 253",
    "L965 259",
    "L970 251",
    "L982 258",
    "L974 246",
    "Z",
  ].join(" ");
}

function sixthFateFrostPath() {
  // Cold frost-etched upper bevel + sharp pommel core
  return [
    "M882 246 L878 237 Q808 233 726 246 Z",
    "M955 246 L962 240 L968 246 L962 252 Z",
  ].join(" ");
}

function sixthFateEngravingPath() {
  // Jagged blood-vein channel + severed chain-link motifs evoking the seven-chained chest
  return [
    "M882 246 L848 243 L832 249 L804 243 L786 249 L734 246",
    "M918 241 V251",
    "M928 241 V251",
    "M938 241 V251",
    "M868 224 C874 218 885 218 890 224",
    "M854 227 C860 222 868 222 872 226",
    "M868 268 C874 274 885 274 890 268",
    "M854 265 C860 270 868 270 872 266",
  ].join(" ");
}

// Central Greenflood Swap Heraldic Medallion between the two blade tips at (700, 246).
function swapMedallionPath() {
  return [
    "M700 222 L719 236 L719 256 L700 270 L681 256 L681 236 Z",
  ].join(" ");
}

function swapWaveDetailPath() {
  // Opposing river-swap chevrons inside the Greenflood lozenge
  return [
    "M689 241 H710 L705 236",
    "M711 251 H690 L695 256",
    "M696 229 L700 226 L704 229",
    "M696 263 L700 266 L704 263",
  ].join(" ");
}

// Sculpted crimson blood-drop chalice sigil inside the circular blood covenant ring at (1070, 506).
function bloodDropPath(cx, cy) {
  return [
    `M${r1(cx)} ${r1(cy - 18)}`,
    `C${r1(cx + 6)} ${r1(cy - 8)} ${r1(cx + 12)} ${r1(cy + 1)} ${r1(cx + 12)} ${r1(cy + 8)}`,
    `C${r1(cx + 12)} ${r1(cy + 15)} ${r1(cx + 7)} ${r1(cy + 20)} ${r1(cx)} ${r1(cy + 20)}`,
    `C${r1(cx - 7)} ${r1(cy + 20)} ${r1(cx - 12)} ${r1(cy + 15)} ${r1(cx - 12)} ${r1(cy + 8)}`,
    `C${r1(cx - 12)} ${r1(cy + 1)} ${r1(cx - 6)} ${r1(cy - 8)} ${r1(cx)} ${r1(cy - 18)}Z`,
  ].join(" ");
}

function bloodDropHighlightPath(cx, cy) {
  // Delicate inner specular crescent on the crimson blood drop
  return [
    `M${r1(cx - 3)} ${r1(cy - 4)}`,
    `C${r1(cx - 7)} ${r1(cy + 3)} ${r1(cx - 7)} ${r1(cy + 11)} ${r1(cx - 2)} ${r1(cy + 14)}`,
    `C${r1(cx - 4)} ${r1(cy + 9)} ${r1(cx - 4)} ${r1(cy + 2)} ${r1(cx - 3)} ${r1(cy - 4)}Z`,
  ].join(" ");
}

// Architectural heraldic pediment & plinth framing each paired oath pillar (no heavy box).
function oathPillarPediment(x0, x1, topY, botY) {
  const xm = (x0 + x1) / 2;
  return [
    `M${r1(x0)} ${r1(topY + 11)} L${r1(xm)} ${r1(topY)} L${r1(x1)} ${r1(topY + 11)}`,
    `M${r1(x0 + 6)} ${r1(topY + 15)} H${r1(x1 - 6)}`,
    `M${r1(x0 + 6)} ${r1(botY)} H${r1(x1 - 6)}`,
    `M${r1(x0)} ${r1(botY + 5)} H${r1(x1)}`,
  ].join(" ");
}

// Sculpted Winged Great-Helm Silhouette (Setr's Old Helm) centered at cx=316, y: 700..922.
function helmWingsPath() {
  // Sweeping Nordic/valkyrie iron wings springing from the helm brow (x: 230..402)
  return [
    // Left wing
    "M274 756",
    "Q250 732 232 698",
    "Q244 720 236 734",
    "L254 738",
    "L241 753",
    "L259 756",
    "L247 770",
    "L264 771",
    "L256 783",
    "Q268 784 274 779",
    "Z",
    // Right wing (mirror across x=316)
    "M358 756",
    "Q382 732 400 698",
    "Q388 720 396 734",
    "L378 738",
    "L391 753",
    "L373 756",
    "L385 770",
    "L368 771",
    "L376 783",
    "Q364 784 358 779",
    "Z",
  ].join(" ");
}

function helmBodyPath() {
  // Gothic/Nordic great-helm: ridged crown, flared brow, tapered armored cheek-plates, beveled gorget skirt
  return [
    "M316 706",
    "L324 714",
    "C348 716 364 732 366 758",
    "L363 870",
    "L372 890",
    "L352 904",
    "L316 922",
    "L280 904",
    "L260 890",
    "L269 870",
    "L266 758",
    "C268 732 284 716 308 714",
    "Z",
  ].join(" ");
}

function helmGlamourHalfPath() {
  // Luminous left half of the helm face contrasting Surface Glamour (left) with weathered iron True-Sight (right)
  return [
    "M316 710",
    "L309 717",
    "C287 719 271 734 269 758",
    "L272 869",
    "L264 888",
    "L282 901",
    "L316 918",
    "Z",
  ].join(" ");
}

function helmVisorSlitsPath() {
  // Sharp armored T-visor eye slits + central breath cleft
  return [
    "M276 781 L311 786 V796 L278 792 Z",
    "M356 781 L321 786 V796 L354 792 Z",
    "M313 798 H319 V866 L316 876 L313 866 Z",
  ].join(" ");
}

function helmDetailPath() {
  // Central nasal spine, riveted brow reinforcement, cheek breath-vents, gorget bevel, and wing quills
  return [
    "M316 706 V922",
    "M268 762 Q316 752 364 762",
    "M268 770 Q316 761 364 770",
    "M280 764 V768 M296 761 V765 M336 761 V765 M352 764 V768",
    "M283 814 H301 M284 826 H301 M285 838 H300 M287 850 H300",
    "M331 814 H349 M331 826 H348 M332 838 H347 M332 850 H345",
    "M269 870 Q316 888 363 870",
    "M264 889 Q316 907 368 889",
    "M271 759 L243 721 M271 766 L250 747 M271 773 L256 765",
    "M361 759 L389 721 M361 766 L382 747 M361 773 L376 765",
  ].join(" ");
}

function helmSightRaysPath(rowCenters) {
  // 6 paired dotted sight-rays stopping cleanly outside the winged helm contour on both flanks
  const leftRim = [234, 240, 260, 262, 262, 268];
  const rightRim = [398, 392, 372, 370, 370, 364];
  return rowCenters
    .map((yc, i) => `M216 ${r1(yc)} H${leftRim[i]} M${rightRim[i]} ${r1(yc)} H424`)
    .join(" ");
}

function buildSpec(src) {
  const spec = [];
  const c = (s) => curly(s);
  const refs = (list) => src.refs(list);

  // ============================================================================
  // LAYER 1: BACKGROUND HERALDIC SHAPES, EMBLEMS & ARCHITECTURAL FRAMING
  // (Listed first so cards, dots, and text sit cleanly above with zero overlaps.)
  // ============================================================================

  // ── 1a. Header thin framing rules (open parchment header; no spreadsheet cages) ──
  // Avoid tint: "ink" on rule/shape/page strokes because diagram-15-board.js maps T["ink"] in Ink style.
  spec.push(
    {
      mark: "rule",
      points: [[424, 52], [890, 52]],
      tint: "gold",
      line: "dotted",
      weight: 1.1,
    },
    {
      mark: "rule",
      points: [[912, 52], [1368, 52]],
      tint: "violet",
      line: "solid",
      weight: 1.1,
    }
  );

  // ── 1b. Tier I flanking section rules + Heroic Converging Sword Silhouettes ──
  spec.push(
    {
      mark: "rule",
      points: [[32, 184], [526, 184]],
      tint: "gold",
      line: "solid",
      weight: 1.0,
    },
    {
      mark: "rule",
      points: [[874, 184], [1368, 184]],
      tint: "red",
      line: "solid",
      weight: 1.0,
    },
    // Eterne — luminous greatsword (left, pointing right to Greenflood swap)
    {
      mark: "shape",
      path: eterneBodyPath(),
      fill: "gold",
      tint: "gold",
      line: "solid",
      weight: 1.4,
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    {
      mark: "shape",
      path: eterneBevelPath(),
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 0.85,
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    {
      mark: "shape",
      path: eterneEngravingPath(),
      tint: "gold",
      line: "solid",
      weight: 0.85,
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    // Sixth Fate Blade — frost-edged Ice-Aelf sword (right, pointing left to Greenflood swap)
    {
      mark: "shape",
      path: sixthFateBodyPath(),
      fill: "red",
      tint: "red",
      line: "solid",
      weight: 1.4,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    {
      mark: "shape",
      path: sixthFateFrostPath(),
      fill: "paper",
      tint: "red",
      line: "solid",
      weight: 0.85,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    {
      mark: "shape",
      path: sixthFateEngravingPath(),
      tint: "red",
      line: "solid",
      weight: 0.85,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    },
    // Central Greenflood Swap Emblem (clickable centerpiece lozenge)
    {
      mark: "shape",
      id: "emblem-greenflood-swap",
      name: c("Greenflood pavilion blade swap"),
      path: swapMedallionPath(),
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.4,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 39–40"),
      note: c("Inside the royal pavilion before Greenflood, King Arnthor returns Eterne and takes Uri’s thirsting Ice-Aelf blade, sealing both their fates on the riverbank."),
      refs: refs([CITE.W39, CITE.W40]),
    },
    {
      mark: "shape",
      path: swapWaveDetailPath(),
      tint: "red",
      line: "solid",
      weight: 1.15,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
    }
  );

  // ── 1c. Tier II-Left Architectural Oath Pillars (pediment + plinth + central divider) ──
  spec.push(
    {
      mark: "rule",
      points: [[32, 410], [750, 410]],
      tint: "teal",
      line: "solid",
      weight: 1.0,
    },
    {
      mark: "shape",
      path: oathPillarPediment(34, 382, 416, 642),
      tint: "teal",
      line: "solid",
      weight: 1.0,
      lens: ["blood-blades"],
    },
    {
      mark: "shape",
      path: oathPillarPediment(400, 748, 416, 642),
      tint: "gold",
      line: "solid",
      weight: 1.0,
      lens: ["blood-blades"],
    },
    {
      mark: "rule",
      points: [[391, 422], [391, 646]],
      tint: "teal",
      line: "dotted",
      weight: 1.0,
      lens: ["blood-blades"],
    }
  );

  // ── 1d. Tier II-Right Circular Double-Ring Blood Covenant Emblem (cx=1070, cy=532) ──
  const BLOOD_CX = 1070;
  const BLOOD_CY = 532;
  spec.push(
    {
      mark: "rule",
      points: [[774, 412], [1368, 412]],
      tint: "red",
      line: "solid",
      weight: 1.0,
    },
    // Outer crimson heraldic ring (R = 96)
    {
      mark: "shape",
      path: circlePath(BLOOD_CX, BLOOD_CY, 96),
      fill: "red",
      tint: "red",
      line: "solid",
      weight: 1.5,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
    },
    // Inner paper cutout ring (R = 82) creating a crisp 14px engraved crimson annulus
    {
      mark: "shape",
      path: circlePath(BLOOD_CX, BLOOD_CY, 82),
      fill: "paper",
      tint: "red",
      line: "solid",
      weight: 1.1,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
    },
    // Inner dashed orbit thread (R = 72)
    {
      mark: "shape",
      path: circlePath(BLOOD_CX, BLOOD_CY, 72),
      tint: "rose",
      line: "dashed",
      weight: 0.9,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
    },
    // Clickable central crimson blood-drop sigil + inner specular glint
    {
      mark: "shape",
      id: "emblem-blood-inversion",
      name: c("Circular blood covenant inversion"),
      path: bloodDropPath(BLOOD_CX, BLOOD_CY - 22),
      fill: "red",
      tint: "red",
      line: "solid",
      weight: 1.15,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 4, 12, 40"),
      note: c("Four exchanges of Fire Aelf and human blood trace a full inversion from Sheerwall to Greenflood, mirroring Able and Toug while giving Disiri lasting flesh."),
      refs: refs([CITE.K33, CITE.W04, CITE.W12, CITE.W40]),
    },
    {
      mark: "shape",
      path: bloodDropHighlightPath(BLOOD_CX, BLOOD_CY - 22),
      fill: "paper",
      tint: "red",
      line: "none",
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
    }
  );

  // ── 1e. Tier III-Left Setr's Old Helm Winged Great-Helm Visor Silhouette ──
  const HELM_ROW_Y = [708, 745, 782, 819, 856, 893];
  const HELM_ROW_H = 31;
  const HELM_ROW_CY = HELM_ROW_Y.map((y) => y + HELM_ROW_H / 2);

  spec.push(
    {
      mark: "rule",
      points: [[32, 676], [750, 676]],
      tint: "blue",
      line: "solid",
      weight: 1.0,
    },
    // Dotted sightlines radiating across both flanks of the great-helm
    {
      mark: "shape",
      path: helmSightRaysPath(HELM_ROW_CY),
      tint: "blue",
      line: "dotted",
      weight: 1.15,
      books: [BOOK_W],
      lens: ["true-sight"],
    },
    // Winged crest flanking the helm brow
    {
      mark: "shape",
      path: helmWingsPath(),
      fill: "blue",
      tint: "blue",
      line: "solid",
      weight: 1.3,
      books: [BOOK_W],
      lens: ["true-sight"],
    },
    // Great-helm battered iron silhouette (clickable centerpiece; tint: "blue" stays crisp #161616 in Ink style)
    {
      mark: "shape",
      id: "emblem-setr-visor",
      name: c("Setr’s iron great-helm visor"),
      path: helmBodyPath(),
      fill: "ink",
      tint: "blue",
      line: "solid",
      weight: 1.65,
      books: [BOOK_W],
      lens: ["true-sight"],
      locator: c("The Wizard ch. 27–30, 36–40"),
      note: c("Battered Jotunland iron worn through Redhall, Kingsdoom, and Greenflood splits outward glamour on the left from spiritual true-sight on the right."),
      refs: refs([CITE.W27, CITE.W30, CITE.W36, CITE.W37, CITE.W40]),
    },
    // Pale glamour half vs. shadowed true-sight half across the helm's face
    {
      mark: "shape",
      path: helmGlamourHalfPath(),
      fill: "paper",
      tint: "blue",
      line: "none",
      books: [BOOK_W],
      lens: ["true-sight"],
    },
    // Piercing T-visor eye slits & cleft
    {
      mark: "shape",
      path: helmVisorSlitsPath(),
      fill: "blue",
      tint: "blue",
      line: "solid",
      weight: 1.2,
      books: [BOOK_W],
      lens: ["true-sight"],
    },
    // Nasal dividing ridge, brow rivets, cheek breath-vents, gorget, and wing quills
    {
      mark: "shape",
      path: helmDetailPath(),
      tint: "blue",
      line: "solid",
      weight: 0.95,
      books: [BOOK_W],
      lens: ["true-sight"],
    }
  );

  // ── 1f. Tier III-Right Art's Letter Divider Rule ──
  spec.push({
    mark: "rule",
    points: [[774, 676], [1368, 676]],
    tint: "violet",
    line: "solid",
    weight: 1.0,
  });

  // ============================================================================
  // LAYER 2: INTERACTIVE READING CARDS (HEADER TOP-RIGHT)
  // ============================================================================
  const lensCards = [
    {
      id: "lens-surface-knight",
      title: c("Surface chronicle"),
      text: c("Able’s letter to Ben"),
      tint: "gold",
      hypothesis: ["surface-knight"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Reads the two volumes as Art’s direct report from Aelfrice: a living boy grown into a knight, keeping oaths until love and blood claim him."),
      refs: refs([CITE.K01, CITE.K34, CITE.W40]),
    },
    {
      id: "lens-dead-drakoritter",
      title: c("Dead Skai Hero"),
      text: c("Returned from Skai"),
      tint: "blue",
      hypothesis: ["surface-knight", "dead-drakoritter"],
      when: { hypothesis: "dead-drakoritter", weight: 2.3 },
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 40"),
      note: c("Tracks Alvit’s lift, Mani and Uri calling Able dead, Valfather letting him return, and the helm shrinking Valfather into a bright shadow."),
      refs: refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22, CITE.W40]),
    },
    {
      id: "lens-changeling-ben",
      title: c("Changeling and helm"),
      text: c("Swapped brothers"),
      tint: "violet",
      hypothesis: ["surface-knight", "changeling-ben"],
      when: { hypothesis: "changeling-ben", weight: 2.3 },
      locator: c("The Knight ch. 3; The Wizard Glossary, ch. 22, 40"),
      note: c("Follows Disiri’s cradle swap, Mag’s scroll on Glas, four blood covenants, and the campfire helm vision replacing Bold Berthold with Ben."),
      refs: refs([CITE.K03, CITE.W_GLOSS, CITE.W22, CITE.W38, CITE.W40]),
    },
  ];
  lensCards.forEach((lc, idx) => {
    const x = 914 + idx * 154;
    spec.push({
      mark: "card",
      id: lc.id,
      name: lc.title,
      box: [x, 66, 146, 66],
      title: lc.title,
      text: lc.text,
      shape: "box",
      tint: lc.tint,
      weight: 1.25,
      size: 13,
      hypothesis: lc.hypothesis,
      ...(lc.when ? { when: lc.when } : {}),
      locator: lc.locator,
      note: lc.note,
      refs: lc.refs,
    });
  });

  // ============================================================================
  // LAYER 3: TIER I — HEROIC BLADES & FLANKING RELIC MEDALLIONS (8 relics + 8 dots)
  // ============================================================================
  const relicSpecs = [
    // Centerpiece Hero Blade Cards (sitting directly under the two sculpted swords)
    {
      id: "relic-eterne",
      box: [466, 288, 178, 52],
      shape: "box",
      weight: 1.5,
      title: c("Eterne"),
      text: c("Well → Able → Arnthor"),
      tint: "gold",
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 68–69; The Wizard ch. 26, 33, 39"),
      note: c("Mother of Swords pulled from the Grotto well; summons spectral knights and phantom longships, resists King Arnthor’s hand, and returns for Greenflood."),
      refs: refs([CITE.K_GLOSS, CITE.K68, CITE.K69, CITE.W26, CITE.W33, CITE.W39, CITE.W40]),
      dot: {
        id: "custody-eterne",
        name: c("Eterne · River battle"),
        label: c("River battle"),
        at: [555, 364],
        side: "below",
        shape: "diamond",
        tint: "gold",
        books: [BOOK_W],
        locator: c("The Wizard ch. 39–40"),
        note: c("Swapped back to Able in the royal pavilion, Eterne deals bloodless twilight wounds at Greenflood and leads phantom knights against the Osterling dragon."),
        refs: refs([CITE.W39, CITE.W40]),
      },
    },
    {
      id: "relic-sixth-fate",
      box: [756, 288, 178, 52],
      shape: "box",
      weight: 1.5,
      title: c("Sixth Fate blade"),
      text: c("Chest → Uri → Arnthor"),
      tint: "red",
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 34, 36, 37, 39–40"),
      note: c("Blood-thirsting Ice-Aelf blade stolen by Uri from a seven-chained chest; blazes gray light in Arnthor’s grip to fulfill the old Caan’s sixth fate."),
      refs: refs([CITE.W34, CITE.W35, CITE.W36, CITE.W37, CITE.W39, CITE.W40]),
      dot: {
        id: "custody-sixth-fate",
        name: c("Sixth Fate Blade · Slays Black Caan"),
        label: c("Slays Black Caan"),
        at: [845, 364],
        side: "below",
        shape: "diamond",
        tint: "red",
        books: [BOOK_W],
        locator: c("The Wizard ch. 39–40"),
        note: c("Dreaming of a lake of blood, the swapped sword cuts down the Black Caan at Greenflood’s shore moments before King Arnthor dies."),
        refs: refs([CITE.W39, CITE.W40]),
      },
    },
    // Left Flanking Triad (rounded pill medallions)
    {
      id: "relic-bow",
      box: [34, 202, 176, 50],
      shape: "round",
      weight: 1.25,
      title: c("Spiny-Orange Bow"),
      text: c("America → Celidon"),
      tint: "green",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1–3, 31, 51"),
      note: c("Self-shaping bow cut from a Mossmen tree on the America–Aelfrice border, linking Able’s first debt to Berthold’s cut stump and both campaigns."),
      refs: refs([CITE.K01, CITE.K02, CITE.K03, CITE.K31, CITE.K51]),
      dot: {
        id: "custody-bow",
        name: c("Spiny-Orange Bow · Three Seeds"),
        label: c("Three seeds"),
        at: [122, 280],
        side: "below",
        shape: "square",
        tint: "green",
        books: [BOOK_K],
        locator: c("The Knight ch. 1–3"),
        note: c("Alongside the bow, Parka’s three black seeds root Mythgarthr in Aelfrice soil—starting with the hidden seed Able waters on Bluestone Island."),
        refs: refs([CITE.K01, CITE.K02, CITE.K03]),
      },
    },
    {
      id: "relic-swordbreaker",
      box: [236, 202, 176, 50],
      shape: "round",
      weight: 1.25,
      title: c("Sword Breaker"),
      text: c("Mori → Able → Toug"),
      tint: "green",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 15, 20, 69; The Wizard ch. 15"),
      note: c("Unfileable Lothuring steel-bar mace bought from Master Mori; shatters the Osterling captain’s blade, survives in Kerl’s cedar chest, and passes to Sir Toug."),
      refs: refs([CITE.K15, CITE.K18, CITE.K20, CITE.K28, CITE.K69, CITE.W15]),
      dot: {
        id: "custody-swordbreaker",
        name: c("Sword Breaker · Sir Toug’s Arm"),
        label: c("Sir Toug’s arm"),
        at: [324, 280],
        side: "below",
        shape: "circle",
        tint: "green",
        locator: c("The Knight ch. 69; The Wizard ch. 15, 36"),
        note: c("Reclaimed after Wistan confiscates it, the mace anchors Toug’s rise as Able’s knightly double through Utgard, Glas, and the Redhall gate."),
        refs: refs([CITE.K69, CITE.W15, CITE.W36]),
      },
    },
    {
      id: "relic-bowstring",
      box: [164, 320, 184, 50],
      shape: "round",
      weight: 1.25,
      title: c("Parka’s Bowstring"),
      text: c("Parka → Able → Vil"),
      tint: "violet",
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1, 51–52; The Wizard ch. 19, 26, 40"),
      note: c("Fate-thread bitten off living human lives by Parka of Kleos; murmurs modern American voices, collapses a mountain cliff, and returns to Able at Greenflood."),
      refs: refs([CITE.K01, CITE.K51, CITE.K52, CITE.W19, CITE.W26, CITE.W40]),
      dot: {
        id: "custody-bowstring",
        name: c("Parka’s Bowstring · Strangles Setr"),
        label: c("Strangles Setr"),
        at: [126, 345],
        side: "left",
        shape: "diamond",
        tint: "violet",
        books: [BOOK_W],
        locator: c("The Wizard ch. 26, 40"),
        note: c("Taken and later gifted to blind conjurer Vil, the fate-thread strangles Setr on Aelfrice’s shore before Vil hands it back once healed."),
        refs: refs([CITE.W26, CITE.W40]),
      },
    },
    // Right Flanking Triad (rounded pill medallions)
    {
      id: "relic-battlemaid",
      box: [988, 202, 176, 50],
      shape: "round",
      weight: 1.25,
      title: c("Battlemaid"),
      text: c("Lut → Ravd → Ulfa"),
      tint: "ink",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 4, 6, 14, 34"),
      note: c("Lion-pommeled blade forged by Lut for Sir Ravd; exposes boy-Able’s illiteracy, proves Ravd’s ambush death when Ulfa finds it broken, and vanishes."),
      refs: refs([CITE.K_GLOSS, CITE.K04, CITE.K06, CITE.K14, CITE.K34]),
      dot: {
        id: "custody-battlemaid",
        name: c("Battlemaid · Lost After Outlaws’ Cave"),
        label: c("Lost · Knight 15"),
        at: [1076, 280],
        side: "below",
        shape: "cross",
        tint: "ink",
        books: [BOOK_K],
        locator: c("The Knight ch. 14–15; The Wizard ch. 19"),
        note: c("Unmentioned after Glennidam, the broken blade echoes later when Sir Toug sights a golden-lion phantom after Svon invokes Ravd."),
        refs: refs([CITE.K14, CITE.K15, CITE.W19]),
      },
    },
    {
      id: "relic-cloud",
      box: [1190, 202, 176, 50],
      shape: "round",
      weight: 1.25,
      title: c("Cloud"),
      text: c("Valfather → Able → Skai"),
      tint: "blue",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 3, 5, 28, 38, 40"),
      note: c("Horned white flying steed gifted by Valfather—explicitly not a horse—who crosses air and Dream, returns via Lothur, and measures Able’s Skai favor."),
      refs: refs([CITE.W_GLOSS, CITE.W03, CITE.W05, CITE.W28, CITE.W38, CITE.W40]),
      dot: {
        id: "custody-cloud",
        name: c("Cloud · Recalled to Skai"),
        label: c("Recalled to Skai"),
        at: [1278, 280],
        side: "below",
        shape: "ring",
        tint: "blue",
        books: [BOOK_W],
        locator: c("The Wizard ch. 36, 40"),
        note: c("When Valfather’s voice booms overhead at Greenflood’s ford, Cloud leaps skyward forever, sealing the price of Able’s broken weather-oath."),
        refs: refs([CITE.W36, CITE.W40]),
      },
    },
    {
      id: "relic-helm",
      box: [1052, 320, 184, 50],
      shape: "round",
      weight: 1.25,
      title: c("Setr’s Old Helm"),
      text: c("Setr → Borda → Able"),
      tint: "teal",
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 27–30, 36–40"),
      note: c("Rusty Jotunland helm brought via giantess Borda and recognized by Arnthor as Setr’s; grants unsparing spiritual true-sight across every world."),
      refs: refs([CITE.W27, CITE.W28, CITE.W30, CITE.W36, CITE.W37, CITE.W40]),
      dot: {
        id: "custody-helm",
        name: c("Setr’s Old Helm · Cast in River"),
        label: c("Cast in river"),
        at: [1274, 345],
        side: "right",
        shape: "cross",
        tint: "teal",
        books: [BOOK_W],
        locator: c("The Wizard ch. 40"),
        note: c("Only when Disiri’s dawn reflection remains a flesh-and-blood woman beneath the iron visor does Art toss the helm into Greenflood."),
        refs: refs([CITE.W40]),
      },
    },
  ];

  relicSpecs.forEach((rel) => {
    spec.push({
      mark: "card",
      id: rel.id,
      name: rel.title,
      box: rel.box,
      title: rel.title,
      text: rel.text,
      shape: rel.shape,
      tint: rel.tint,
      weight: rel.weight,
      size: 13,
      ...(rel.books ? { books: rel.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
      locator: rel.locator,
      note: rel.note,
      refs: rel.refs,
    });
    spec.push({
      mark: "dot",
      id: rel.dot.id,
      name: rel.dot.name,
      at: rel.dot.at,
      r: 5.5,
      shape: rel.dot.shape,
      tint: rel.dot.tint,
      label: rel.dot.label,
      side: rel.dot.side,
      size: 11.5,
      ...(rel.dot.books ? { books: rel.dot.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
      locator: rel.dot.locator,
      note: rel.dot.note,
      refs: rel.dot.refs,
    });
  });

  // ============================================================================
  // LAYER 4: TIER II-LEFT — TWO BALANCED OATH PILLARS (Aelfrice & Skai | Celidon & Utgard)
  // ============================================================================
  const OATH_W = 166;
  const OATH_H = 54;
  const OATH_R1_Y = 464;
  const OATH_R2_Y = 578;

  const oaths = [
    // Pillar 1: Aelfrice & Skai (x: 38..378)
    {
      x: 38, y: OATH_R1_Y,
      id: "oath-disiri",
      title: c("Disiri’s Accolade"),
      text: c("Knight 7, 9 · Quest & fealty"),
      tint: "teal",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 7, 9"),
      note: c("After taking a drop of Able’s blood to release his manhood, Queen Disiri binds him to win Eterne and obey her in all things, then knights him."),
      refs: refs([CITE.K07, CITE.K08, CITE.K09]),
    },
    {
      x: 38, y: OATH_R2_Y,
      id: "oath-kulili",
      title: c("Sea Aelf Vow"),
      text: c("Knight 21, 30 · War on Kulili"),
      tint: "teal",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 21, 27, 30"),
      note: c("Wounded on the Western Sea, Able leaps to Aelfrice and nods to Garsecg, swearing to fight root-mother Kulili—only to withhold enmity when meeting her."),
      refs: refs([CITE.K21, CITE.K22, CITE.K27, CITE.K30]),
    },
    {
      x: 212, y: OATH_R1_Y,
      id: "oath-alvit",
      title: c("Alvit’s battle oath"),
      text: c("Knight 69 · Winter & Old Night"),
      tint: "blue",
      books: [BOOK_K],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69"),
      note: c("Falling from Grengarm’s sky, Able pledges to defend Skai against Winter and Old Night even if every leader falls, sealed by Alvit’s iron-and-fire kiss."),
      refs: refs([CITE.K69]),
    },
    {
      x: 212, y: OATH_R2_Y,
      id: "oath-valfather",
      title: c("Valfather’s Compact"),
      text: c("Wizard 5–37 · Broken at Redhall"),
      tint: "blue",
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 5, 24, 36–37, 40"),
      note: c("Forbids Able from using Skai power in Mythgarthr; he breaks it to chill Redhall for Idnn’s Skjaldmeyjar and again to heal eight companions at Greenflood."),
      refs: refs([CITE.W05, CITE.W24, CITE.W36, CITE.W37, CITE.W40]),
    },
    // Pillar 2: Celidon & Utgard (x: 404..744)
    {
      x: 404, y: OATH_R1_Y,
      id: "oath-marder",
      title: c("Marder’s pass oath"),
      text: c("Knight 34–Wizard 14 · Hold pass"),
      tint: "gold",
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 34, 48; The Wizard ch. 13–14"),
      note: c("Able swears fealty at Sheerwall and vows to hold the northern pass until ice seals Forcetti Bay; Marder releases him only after riding as Black Knight."),
      refs: refs([CITE.K34, CITE.K48, CITE.W13, CITE.W14]),
    },
    {
      x: 404, y: OATH_R2_Y,
      id: "oath-garvaon",
      title: c("Garvaon’s Boon"),
      text: c("Knight 53, 57 · Bars Idnn suit"),
      tint: "gold",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 53, 57–58"),
      note: c("Winning an archery wager on the mountain trail, Sir Garvaon spends his reserved boon to bar Able from courting Lady Idnn—exposing his own quiet devotion."),
      refs: refs([CITE.K53, CITE.K57, CITE.K58]),
    },
    {
      x: 578, y: OATH_R1_Y,
      id: "oath-baki-skai",
      title: c("Baki’s Skai Oath"),
      text: c("Wizard 10 · Hearts’ desires"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 10, 15"),
      note: c("Baki coaches Toug and Ulfa to claim her as worshipper while swearing by Skai and the Lady, freeing herself from Setr to enlist Able against Glas."),
      refs: refs([CITE.W10, CITE.W15]),
    },
    {
      x: 578, y: OATH_R2_Y,
      id: "oath-thiazi",
      title: c("Thiazi’s Slave Boon"),
      text: c("Wizard 19 · Alternating picks"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 19, 21"),
      note: c("Refusing wholesale emancipation under Utgard law, minister Thiazi awards Toug and Svon alternating picks of Logi’s slaves—freeing Etela, Lynnet, and Vil for Celidon."),
      refs: refs([CITE.W19, CITE.W21]),
    },
  ];

  oaths.forEach((o) => {
    spec.push({
      mark: "card",
      id: o.id,
      name: o.title,
      box: [o.x, o.y, OATH_W, OATH_H],
      title: o.title,
      text: o.text,
      shape: "box",
      tint: o.tint,
      weight: 1.2,
      size: 12.5,
      ...(o.books ? { books: o.books } : {}),
      lens: o.lens,
      hypothesis: o.hypothesis,
      locator: o.locator,
      note: o.note,
      refs: o.refs,
    });
  });

  // ============================================================================
  // LAYER 5: TIER II-RIGHT — FOUR BLOOD COVENANT NODES (N / E / S / W ON RING)
  // ============================================================================
  const bloods = [
    // North
    {
      box: [981, 416, 178, 46],
      id: "blood-baki-able",
      title: c("1 · Baki → Able"),
      text: c("Knight 33 · Lists healing"),
      tint: "red",
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33"),
      note: c("Battered in Forcetti’s lists, Able drinks Fire Aelf Baki’s hot blood at Sheerwall; he heals overnight as his diction shifts toward formal knightly gravity."),
      refs: refs([CITE.K33, CITE.K34]),
    },
    // East
    {
      box: [1186, 509, 178, 46],
      id: "blood-toug-baki",
      title: c("2 · Toug → Baki"),
      text: c("Wizard 4 · Fire-blood repaid"),
      tint: "red",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 4"),
      note: c("Able directs young Toug to feed Baki human blood at Bymir’s Farm, instantly mending her broken spine and softening her coppery skin toward human flesh."),
      refs: refs([CITE.W04]),
    },
    // South
    {
      box: [981, 602, 178, 46],
      id: "blood-baki-svon",
      title: c("3 · Baki → Svon"),
      text: c("Wizard 12 · Utgard wine cup"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 12, 36"),
      note: c("Baki pours her own fire-blood into wine meant for Toug during Utgard’s dark melee; Toug gives the cup to wounded Svon, fueling Svon’s golden stature."),
      refs: refs([CITE.W12, CITE.W36]),
    },
    // West
    {
      box: [776, 509, 178, 46],
      id: "blood-art-disiri",
      title: c("4 · Art → Disiri"),
      text: c("Wizard 40 · Embodies Queen"),
      tint: "rose",
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("After Setr’s helm shows Disiri as mud and leaves by Greenflood’s fire, Art opens his arm and feeds her deep gulps until she stands embodied."),
      refs: refs([CITE.W40]),
    },
  ];

  bloods.forEach((b) => {
    spec.push({
      mark: "card",
      id: b.id,
      name: b.title,
      box: b.box,
      title: b.title,
      text: b.text,
      shape: "round",
      tint: b.tint,
      weight: 1.35,
      size: 12.5,
      books: b.books,
      lens: b.lens,
      hypothesis: b.hypothesis,
      locator: b.locator,
      note: b.note,
      refs: b.refs,
    });
  });

  // ============================================================================
  // LAYER 6: TIER III-LEFT — SETR'S OLD HELM VISOR SPLIT (6 glamour dots | 6 true-sight pills)
  // Ordered to align Valfather (row 1) with hyp-dead-drakoritter and Berthold (row 6) with hyp-changeling.
  // ============================================================================
  const helms = [
    {
      id: "helm-valfather",
      title: c("Valfather · bright shadow"),
      glamour: c("One-eyed Skai king"),
      tint: "blue",
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 40"),
      note: c("At Greenflood’s campfire, the mighty one-eyed lord of Skai dwindles under Setr’s helm into a bright shadow and nothing more, then fades from sight."),
      refs: refs([CITE.W40]),
      dot: {
        id: "sight-valfather",
        name: c("Helm witness · diminished Skai light"),
        shape: "ring",
        tint: "blue",
        locator: c("The Knight ch. 44; The Wizard ch. 35, 40"),
        note: c("Echoes Valfather kneeling before Kleos exile Michael and Escan’s scale placing Skai at a ten-thousandth fraction of Elysion."),
        refs: refs([CITE.K44, CITE.W35, CITE.W40]),
      },
    },
    {
      id: "helm-gylf",
      title: c("Gylf · golden Skai hound"),
      glamour: c("Gaunt black storm-dog"),
      tint: "gold",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 30, 39"),
      note: c("Where mortals see a huge storm-found dog, the helm shows a golden Skai hound with carnelian eyes—and later reveals how sorely battle drained his jaws."),
      refs: refs([CITE.W30, CITE.W39]),
      dot: {
        id: "sight-gylf",
        name: c("Helm witness · Wild Hunt hound"),
        shape: "circle",
        tint: "gold",
        locator: c("The Knight ch. 11; The Wizard ch. 39–40"),
        note: c("Gylf’s golden true form explains why double chains barely hold him and why Valfather personally thanks Able for healing the hound."),
        refs: refs([CITE.K11, CITE.W39, CITE.W40]),
      },
    },
    {
      id: "helm-uri-baki",
      title: c("Uri & Baki · coals and flame"),
      glamour: c("Fire Aelf glamour"),
      tint: "orange",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 30, 36"),
      note: c("Beneath the iron visor, radiant Fire Aelf collapse into their base stuff: Uri burns as flame and rotting tripes, while Baki shows earth, coals, and beast-flesh."),
      refs: refs([CITE.W30, CITE.W36]),
      dot: {
        id: "sight-uri-baki",
        name: c("Helm witness · molded by Kulili"),
        shape: "diamond",
        tint: "orange",
        locator: c("The Knight ch. 27; The Wizard ch. 28, 36"),
        note: c("Baki vanishes the moment Able puts the helm on at Redhall, confirming Kulili’s confession that she sculpted Aelf from clay, trees, and beasts."),
        refs: refs([CITE.K27, CITE.W28, CITE.W36]),
      },
    },
    {
      id: "helm-org",
      title: c("Org · swarming cellar vermin"),
      glamour: c("Unseen cellar shadow"),
      tint: "ink",
      lens: ["true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 30"),
      note: c("The chameleon cellar ogre who guarded Svon and ate Able’s jailer stands exposed beneath Setr’s helm as a creeping mass of swarming vermin."),
      refs: refs([CITE.K41, CITE.W12, CITE.W30, CITE.W33]),
      dot: {
        id: "sight-org",
        name: c("Helm witness · cellar predator"),
        shape: "square",
        tint: "ink",
        locator: c("The Knight ch. 40–41; The Wizard ch. 30, 33"),
        note: c("Even when unseen in Utgard’s dark or Thortower’s lowest cell, Org’s swarming nature accounts for King Arnthor’s instant retreat up the dungeon stair."),
        refs: refs([CITE.K40, CITE.K41, CITE.W30, CITE.W33]),
      },
    },
    {
      id: "helm-disiri",
      title: c("Disiri · mud → living bride"),
      glamour: c("Moss-Aelf queen"),
      tint: "rose",
      lens: ["true-sight", "blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("First shown as a mud-and-leaves scarecrow, Disiri drinks Art’s arm-blood until dawn’s river reflection holds a living woman even while the helm stays on."),
      refs: refs([CITE.K07, CITE.W08, CITE.W40]),
      dot: {
        id: "sight-disiri",
        name: c("Helm witness · river holds human"),
        shape: "diamond",
        tint: "rose",
        locator: c("The Wizard ch. 40"),
        note: c("Because the river glass still reflects a young woman and grim warrior before and after he discards the helm, the blood-embodiment is real."),
        refs: refs([CITE.W40]),
      },
    },
    {
      id: "helm-berthold-ben",
      title: c("Berthold → Ben & Gerda"),
      glamour: c("Healed Bold Berthold"),
      tint: "violet",
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Looking past the flames through Setr’s helm, Art sees healed Bold Berthold vanish and his own Earth brother Ben sitting beside rejuvenated Gerda."),
      refs: refs([CITE.K01, CITE.K03, CITE.W40]),
      dot: {
        id: "sight-berthold-ben",
        name: c("Helm witness · opens The Knight"),
        shape: "diamond",
        tint: "violet",
        locator: c("The Knight ch. 1; The Wizard ch. 40"),
        note: c("Pays off the letter’s opening sentence—glimpsing Ben by a campfire after battle—and compels Art to compose both volumes from Aelfrice."),
        refs: refs([CITE.K01, CITE.W40]),
      },
    },
  ];

  helms.forEach((hm, idx) => {
    const y = HELM_ROW_Y[idx];
    const cy = HELM_ROW_CY[idx];
    // Left flank: Surface Glamour label pinned to witness dot
    spec.push({
      mark: "dot",
      id: hm.dot.id,
      name: hm.dot.name,
      at: [204, cy],
      r: 5.5,
      shape: hm.dot.shape,
      tint: hm.dot.tint,
      label: hm.glamour,
      side: "left",
      size: 12,
      books: [BOOK_W],
      lens: hm.lens,
      hypothesis: hm.hypothesis,
      locator: hm.dot.locator,
      note: hm.dot.note,
      refs: hm.dot.refs,
    });
    // Right flank: Sleek True-Sight pill badge
    spec.push({
      mark: "card",
      id: hm.id,
      name: hm.title,
      box: [432, y, 314, HELM_ROW_H],
      title: hm.title,
      shape: "round",
      tint: hm.tint,
      weight: 1.25,
      size: 12.5,
      books: [BOOK_W],
      lens: hm.lens,
      hypothesis: hm.hypothesis,
      locator: hm.locator,
      note: hm.note,
      refs: hm.refs,
    });
  });

  // ============================================================================
  // LAYER 7: TIER III-RIGHT — EIGHT FOLDED MANUSCRIPT FOLIOS (shape: "page")
  // Facing pairs: Open Mysteries (left, x: 778..1046) <- Structural Seams (right, x: 1098..1366)
  // ============================================================================
  const FOLIO_W = 268;
  const FOLIO_H = 48;
  const FOLIO_L_X = 778;
  const FOLIO_R_X = 1098;
  const FOLIO_ROWS = [708, 764, 820, 876];

  const folios = [
    // Row 0: Skai Death & Composite Narration
    {
      row: 0, side: "left",
      id: "hyp-dead-drakoritter",
      title: c("Dead Hero Returned"),
      text: c("Living knight or Skai revenant"),
      tint: "blue",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 22"),
      note: c("Able insists he lives because he bleeds and eats, yet valkyrie Alvit lifts the slain, Mani and Uri call him dead, and Valfather says he let him return."),
      refs: refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22]),
    },
    {
      row: 0, side: "right",
      id: "claim-pov-slips",
      title: c("Composite POV Slips"),
      text: c("“My old sword belt” in Toug"),
      tint: "rose",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 1–2, 5, 16, 20"),
      note: c("Third-person Utgard chapters focalize Toug, Svon, and Mani, yet slips like “my old sword belt” and “we were silhouetted” betray Art writing every page."),
      refs: refs([CITE.W01, CITE.W02, CITE.W05, CITE.W16, CITE.W20]),
    },
    // Row 1: Gilling's Murder & Unresolved Succession
    {
      row: 1, side: "left",
      id: "hyp-gilling-murder",
      title: c("Gilling’s Two Wounds"),
      text: c("Garvaon’s love or dark melee"),
      tint: "red",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 12, 20, 25–27"),
      note: c("King Gilling takes two stabs in Utgard’s dark; Able declines to name a culprit already lifted to Skai and nods to Mani’s whisper: “Wasn’t it for love?”"),
      refs: refs([CITE.W12, CITE.W20, CITE.W25, CITE.W26, CITE.W27]),
    },
    {
      row: 1, side: "right",
      id: "claim-open-endings",
      title: c("Unresolved succession"),
      text: c("Vacant throne & open fates"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 36, 40"),
      note: c("Arnthor’s hidden pyre leaves Celidon crownless while the fates of Gaynor, Morcaine, Woddet, Hela, Leort, Smiler, and Org stay deliberately unclosed."),
      refs: refs([CITE.W36, CITE.W38, CITE.W40]),
    },
    // Row 2: Dragons & Split Doubles
    {
      row: 2, side: "left",
      id: "hyp-garsecg-setr",
      title: c("Garsecg vs. Setr"),
      text: c("One dragon or two aspects"),
      tint: "teal",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 22, 26, 66; The Wizard ch. 11, 26"),
      note: c("Glossaries equate Garsecg with Setr’s Aelf alias, yet blue-glass wingless Garsecg holds flying Setr in his jaws in dream and splits royal witness accounts."),
      refs: refs([CITE.K22, CITE.K26, CITE.K66, CITE.W11, CITE.W26, CITE.W33]),
    },
    {
      row: 2, side: "right",
      id: "claim-escan-double",
      title: c("Escan’s Aelfrice Double"),
      text: c("Seated self & Payn’s heirship"),
      tint: "orange",
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 35–36"),
      note: c("After kneeling to Niflheim’s most low god, Earl Marshal Escan leaves a rapturous counterpart feasting in Aelfrice and quietly names bastard Payn heir to Sevengates."),
      refs: refs([CITE.W29, CITE.W35, CITE.W36]),
    },
    // Row 3: Changeling Identity & Aelfrice Glossaries
    {
      row: 3, side: "left",
      id: "hyp-changeling",
      title: c("Art / Able / Ben"),
      text: c("Changeling swap vs. helm sight"),
      tint: "violet",
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 1, 3, 44; The Wizard ch. 22, 38, 40"),
      note: c("Michael says Able’s mother never knew him, Mag’s Glas scroll claims both sons, Lynnet carries Mag’s voice, and Art signs the letter Arthur Ormsby."),
      refs: refs([CITE.K01, CITE.K03, CITE.K44, CITE.W22, CITE.W38, CITE.W40]),
    },
    {
      row: 3, side: "right",
      id: "claim-glossaries",
      title: c("Two Aelfrice Glossaries"),
      text: c("Post-plot frame & swap note"),
      tint: "gold",
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight Glossary; The Wizard Glossary"),
      note: c("Compiled after Greenflood, both glossaries spoil Arnthor’s dragon blood, define Nerthis before Able meets her, and admit Disiri swapped Berthold’s brother for Able."),
      refs: refs([CITE.K_GLOSS, CITE.W_GLOSS, CITE.W03]),
    },
  ];

  folios.forEach((f) => {
    const x = f.side === "left" ? FOLIO_L_X : FOLIO_R_X;
    const y = FOLIO_ROWS[f.row];
    spec.push({
      mark: "card",
      id: f.id,
      name: f.title,
      box: [x, y, FOLIO_W, FOLIO_H],
      title: f.title,
      text: f.text,
      shape: "page",
      align: "left",
      tint: f.tint,
      weight: 1.2,
      size: 12.5,
      ...(f.books ? { books: f.books } : {}),
      lens: f.lens,
      hypothesis: f.hypothesis,
      locator: f.locator,
      note: f.note,
      refs: f.refs,
    });
  });

  // ============================================================================
  // LAYER 8: LINKS (Curved arc custody arrows, oath arcs, circular blood loop,
  // horizontal folio seam arrows, and conditional competing-reading threads)
  // ============================================================================

  // 8a. Tier I custody stems (relic medallion -> fate dot)
  // Use tint: "gold" on Battlemaid's stem so Ink style renders a crisp #161616 stroke.
  relicSpecs.forEach((rel) => {
    spec.push({
      mark: "link",
      from: rel.id,
      to: rel.dot.id,
      bend: "straight",
      arrow: "end",
      tint: rel.tint === "ink" ? "gold" : rel.tint,
      weight: 1.3,
      ...(rel.books ? { books: rel.books } : {}),
      lens: rel.lens,
      hypothesis: rel.hypothesis,
    });
  });

  // 8b. Tier I curved cross-relic handoff & swap links
  spec.push(
    {
      mark: "link",
      id: "link-eterne-swordbreaker",
      name: c("Eterne → Sword Breaker · Toug Doubling"),
      from: "relic-eterne",
      to: "relic-swordbreaker",
      via: [[422, 286]],
      bend: "arc",
      arrow: "end",
      tint: "green",
      weight: 1.65,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 68–69"),
      note: c("Moments after drawing Eterne from the Griffin well, Able passes Sword Breaker to mute Toug, launching Toug’s parallel rise as a knight."),
      refs: refs([CITE.K68, CITE.K69]),
    },
    {
      mark: "link",
      id: "link-eterne-sixth-fate",
      name: c("Eterne ⇄ Sixth Fate · Royal Pavilion Swap"),
      from: "relic-eterne",
      to: "relic-sixth-fate",
      via: [[700, 298]],
      bend: "arc",
      arrow: "both",
      tint: "red",
      weight: 1.85,
      label: c("swap"),
      side: "below",
      size: 11.5,
      books: [BOOK_W],
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 39"),
      note: c("Inside the royal pavilion before Greenflood, King Arnthor returns Eterne and takes Uri’s thirsting Ice-Aelf sword, which blazes gray in his hand."),
      refs: refs([CITE.W39]),
    },
    {
      mark: "link",
      id: "link-bow-bowstring",
      name: c("Spiny-Orange Bow ⇄ Parka’s Bowstring"),
      from: "relic-bow",
      to: "relic-bowstring",
      via: [[212, 284]],
      bend: "arc",
      arrow: "both",
      tint: "violet",
      weight: 1.65,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 51–52"),
      note: c("Strung onto the self-forming spiny-orange bow during Beel’s archery match, Parka’s humming fate-thread splits solid rock and drops a cliff face."),
      refs: refs([CITE.K51, CITE.K52]),
    }
  );

  // 8c. Tier II-Left graceful curved oath pillar links (lyre-bowed arcs per pillar)
  spec.push(
    {
      mark: "link",
      id: "link-aelf-oaths",
      name: c("Aelfrice Covenants · Disiri to Kulili"),
      from: "oath-disiri",
      to: "oath-kulili",
      via: [[102, 548]],
      bend: "arc",
      arrow: "end",
      tint: "teal",
      weight: 1.5,
      label: c("sea vow"),
      side: "right",
      size: 11,
      books: [BOOK_K],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 9, 21, 27"),
      note: c("Both Aelfrice oaths bind Able downward: Disiri’s quest sends him across the Western Sea, where the Sea Aelf extract his vow against Kulili."),
      refs: refs([CITE.K09, CITE.K21, CITE.K27]),
    },
    {
      mark: "link",
      id: "link-skai-oaths",
      name: c("Skai Covenants · Alvit to Valfather"),
      from: "oath-alvit",
      to: "oath-valfather",
      via: [[314, 548]],
      bend: "arc",
      arrow: "end",
      tint: "blue",
      weight: 1.5,
      label: c("Skai return"),
      side: "left",
      size: 11,
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 69; The Wizard ch. 5, 24"),
      note: c("Alvit’s battle oath wins Able twenty years in Skai, whose strict non-power compact then strips him of divine aid upon returning to Mythgarthr."),
      refs: refs([CITE.K69, CITE.W05, CITE.W24]),
    },
    {
      mark: "link",
      id: "link-celidon-oaths",
      name: c("Celidon Compacts · Marder to Garvaon"),
      from: "oath-marder",
      to: "oath-garvaon",
      via: [[468, 548]],
      bend: "arc",
      arrow: "end",
      tint: "gold",
      weight: 1.5,
      label: c("north road"),
      side: "right",
      size: 11,
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Knight ch. 34, 48, 57"),
      note: c("Duke Marder’s feudal service puts Able on Lord Beel’s northern road, where Garvaon’s reserved boon walls off any courtship of Lady Idnn."),
      refs: refs([CITE.K34, CITE.K48, CITE.K57]),
    },
    {
      mark: "link",
      id: "link-utgard-oaths",
      name: c("Utgard Liberation · Baki to Thiazi"),
      from: "oath-baki-skai",
      to: "oath-thiazi",
      via: [[680, 548]],
      bend: "arc",
      arrow: "end",
      tint: "orange",
      weight: 1.5,
      label: c("slave picks"),
      side: "left",
      size: 11,
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 10, 19"),
      note: c("Toug’s Utgard pact with Baki and Ulfa prepares his duel with Logi and his legal bargain with Thiazi to free the smith’s human slaves."),
      refs: refs([CITE.W10, CITE.W16, CITE.W19]),
    }
  );

  // 8d. Tier II-Right Circular Four-Stage Blood Covenant Loop (4 curved crimson quadrant arcs)
  spec.push(
    {
      mark: "link",
      id: "link-blood-1-2",
      name: c("Blood Chain 1→2 · Fire Blood Repaid"),
      from: "blood-baki-able",
      to: "blood-toug-baki",
      via: [[1216, 454]],
      bend: "arc",
      arrow: "end",
      tint: "red",
      weight: 1.9,
      label: c("repaid"),
      side: "above",
      size: 11.5,
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 4"),
      note: c("Having drunk Baki’s Fire Aelf blood at Sheerwall, Able repays the debt through Toug’s human vein—turning the blood flow back toward Aelfrice."),
      refs: refs([CITE.K33, CITE.W04]),
    },
    {
      mark: "link",
      id: "link-blood-2-3",
      name: c("Blood Chain 2→3 · Cup Passed to Svon"),
      from: "blood-toug-baki",
      to: "blood-baki-svon",
      via: [[1216, 610]],
      bend: "arc",
      arrow: "end",
      tint: "orange",
      weight: 1.9,
      label: c("wine cup"),
      side: "below",
      size: 11.5,
      books: [BOOK_W],
      lens: ["blood-blades"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 4, 12"),
      note: c("Restored by Toug, Baki later bleeds into Utgard wine for Toug’s sake; Toug gives the cup to wounded Svon instead, altering the young prince."),
      refs: refs([CITE.W04, CITE.W12]),
    },
    {
      mark: "link",
      id: "link-blood-3-4",
      name: c("Blood Chain 3→4 · Embodiment at Greenflood"),
      from: "blood-baki-svon",
      to: "blood-art-disiri",
      via: [[924, 610]],
      bend: "arc",
      arrow: "end",
      tint: "rose",
      weight: 1.9,
      label: c("final"),
      side: "below",
      size: 11.5,
      books: [BOOK_W],
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard ch. 12, 40"),
      note: c("From secret healing cups in Utgard’s dark, the blood cycle culminates openly beside Greenflood as Art’s blood gives Queen Disiri lasting human body."),
      refs: refs([CITE.W12, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-blood-1-4",
      name: c("Blood Inversion · Aelf to Human Reversed"),
      from: "blood-art-disiri",
      to: "blood-baki-able",
      via: [[924, 454]],
      bend: "arc",
      arrow: "both",
      line: "dashed",
      tint: "rose",
      weight: 1.45,
      label: c("inverted"),
      side: "above",
      size: 11.5,
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 40"),
      note: c("Closes the symmetry across both volumes: Aelf blood that made Able more than mortal in Sheerwall reverses into human blood making Disiri human."),
      refs: refs([CITE.K33, CITE.W40]),
    }
  );

  // 8e. Tier III-Right facing folio links (Right Structural Seam -> Left Open Mystery)
  spec.push(
    {
      mark: "link",
      id: "link-seam-drakoritter",
      name: c("Post-Skai Voice · Revenant and POV Slips"),
      from: "claim-pov-slips",
      to: "hyp-dead-drakoritter",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 1.5,
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 3, 16, 20"),
      note: c("Able’s twenty unshown Skai years coincide with the novel’s sudden shift into third-person Toug and Svon chapters, punctured by first-person narrator slips."),
      refs: refs([CITE.W03, CITE.W16, CITE.W20]),
    },
    {
      mark: "link",
      id: "link-seam-open",
      name: c("Withheld Justice · Gilling and Vacant Crown"),
      from: "claim-open-endings",
      to: "hyp-gilling-murder",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "red",
      weight: 1.5,
      books: [BOOK_W],
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "dead-drakoritter"],
      locator: c("The Wizard ch. 27, 40"),
      note: c("Just as Able declines to convict Garvaon for Gilling’s death, his closing letter leaves Celidon’s succession and surviving rivals unjudged."),
      refs: refs([CITE.W27, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-seam-split",
      name: c("Split Beings · Garsecg and Escan’s Double"),
      from: "claim-escan-double",
      to: "hyp-garsecg-setr",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "teal",
      weight: 1.5,
      lens: ["open-mysteries"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Knight ch. 66; The Wizard ch. 35"),
      note: c("Escan leaving a seated rapturous self behind in Aelfrice illuminates how one royal dragon can walk both Aelfrice’s stairs as Garsecg and Muspel as Setr."),
      refs: refs([CITE.K66, CITE.W11, CITE.W35]),
    },
    {
      mark: "link",
      id: "link-seam-changeling",
      name: c("Frame Admission · Changeling and Glossaries"),
      from: "claim-glossaries",
      to: "hyp-changeling",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 1.5,
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["surface-knight", "changeling-ben"],
      locator: c("The Wizard Glossary, ch. 22, 40"),
      note: c("The second volume’s own glossary states flatly that Disiri swapped Bold Berthold’s brother for Able, anchoring the helm’s final campfire revelation."),
      refs: refs([CITE.W_GLOSS, CITE.W22, CITE.W40]),
    }
  );

  // 8f. Conditional cross-zone thesis links (appear ONLY when a competing reading is toggled)
  spec.push(
    {
      mark: "link",
      id: "link-hyp-drak-skai",
      name: c("Skai Arc · Compact to Bright Shadow"),
      from: "oath-valfather",
      to: "helm-valfather",
      via: [[416, 680]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 2.0,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 24, 36, 40"),
      note: c("Under the dead-hero reading, breaking Valfather’s non-power oath leads straight to Greenflood’s iron visor stripping the Skai king down to light."),
      refs: refs([CITE.W24, CITE.W36, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-drak-hero",
      name: c("Shadow God to Returned Hero"),
      from: "helm-valfather",
      to: "hyp-dead-drakoritter",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "blue",
      weight: 2.0,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 22, 40"),
      note: c("If Skai stands ten-thousandfold below Elysion, Valfather’s gift of return leaves Able walking between living knighthood and spectral afterlife."),
      refs: refs([CITE.W22, CITE.W35, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-drak-gylf",
      name: c("Broken Oath to Wild Hunt Hound"),
      from: "oath-valfather",
      to: "helm-gylf",
      via: [[396, 668], [416, 742]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "gold",
      weight: 1.9,
      when: { hypothesis: "dead-drakoritter", show: "only" },
      lens: ["open-mysteries", "true-sight"],
      hypothesis: ["dead-drakoritter"],
      locator: c("The Wizard ch. 39–40"),
      note: c("Defying Valfather’s compact to heal the drained golden Skai hound draws Valfather’s personal gratitude at Greenflood’s fire."),
      refs: refs([CITE.W39, CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-oath-blood",
      name: c("Baki’s Pact to First Blood Debt"),
      from: "oath-baki-skai",
      to: "blood-baki-able",
      via: [[836, 424]],
      bend: "arc",
      arrow: "both",
      line: "dashed",
      tint: "red",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["blood-blades", "open-mysteries"],
      hypothesis: ["changeling-ben"],
      locator: c("The Knight ch. 33; The Wizard ch. 4, 10"),
      note: c("Baki’s Utgard worship oath weaves Toug and Able into one mirrored blood circuit, linking Aelf liberation to human embodiment."),
      refs: refs([CITE.K33, CITE.W04, CITE.W10]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-blood-helm",
      name: c("Art’s Blood to Disiri’s True Sight"),
      from: "blood-art-disiri",
      to: "helm-disiri",
      via: [[760, 680], [758, 848]],
      bend: "arc",
      arrow: "end",
      line: "dashed",
      tint: "rose",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["blood-blades", "true-sight"],
      hypothesis: ["changeling-ben"],
      locator: c("The Wizard ch. 40"),
      note: c("Art’s arm-blood overturns what Setr’s helm first reveals, converting Kulili’s mud-and-leaves maiden into a bride whose reflection holds steady."),
      refs: refs([CITE.W40]),
    },
    {
      mark: "link",
      id: "link-hyp-ben-frame",
      name: c("Campfire Vision to Changeling Knot"),
      from: "helm-berthold-ben",
      to: "hyp-changeling",
      bend: "straight",
      arrow: "end",
      line: "dashed",
      tint: "violet",
      weight: 2.0,
      when: { hypothesis: "changeling-ben", show: "only" },
      lens: ["true-sight", "open-mysteries"],
      hypothesis: ["changeling-ben"],
      locator: c("The Knight ch. 1; The Wizard ch. 40"),
      note: c("Replacing Bold Berthold with Ben beside young Gerda under Setr’s helm binds the changeling cradle swap directly to the letter’s opening campfire."),
      refs: refs([CITE.K01, CITE.W_GLOSS, CITE.W40]),
    }
  );

  // ============================================================================
  // LAYER 9: SECTION HEADINGS, PILLAR CAPTIONS, EMBLEM LABELS & BOARD KEY
  // ============================================================================
  spec.push(
    // Header labels
    {
      mark: "text",
      at: [426, 44],
      text: c("Board key · tints and link signals"),
      style: "heading",
      anchor: "start",
      size: 11.5,
    },
    {
      mark: "text",
      at: [914, 44],
      text: c("Three competing readings"),
      style: "heading",
      anchor: "start",
      tint: "violet",
      size: 11.5,
    },
    {
      mark: "text",
      at: [1140, 152],
      text: c("Switch readings in View to trace hidden threads"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 11.5,
    },
    // Tier I centered heroic heading + Greenflood swap caption
    {
      mark: "text",
      at: [700, 188],
      text: c("I · Blades and relics of custody"),
      style: "heading",
      anchor: "middle",
      tint: "gold",
      size: 12,
    },
    {
      mark: "text",
      at: [700, 209],
      text: c("Greenflood swap"),
      style: "caption",
      anchor: "middle",
      tint: "red",
      size: 11,
    },
    // Tier II-Left Oaths heading + two pillar banners + four realm labels
    {
      mark: "text",
      at: [34, 403],
      text: c("II · Eight binding oaths and boons"),
      style: "heading",
      anchor: "start",
      tint: "teal",
      size: 12,
    },
    {
      mark: "text",
      at: [208, 442],
      text: c("Aelfrice & Skai · otherworld vows"),
      style: "caption",
      anchor: "middle",
      tint: "teal",
      size: 11.5,
    },
    {
      mark: "text",
      at: [574, 442],
      text: c("Celidon & Utgard · mortal compacts"),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 11.5,
    },
    {
      mark: "text",
      at: [121, 457],
      text: c("Aelfrice"),
      style: "caption",
      anchor: "middle",
      tint: "teal",
      size: 11,
    },
    {
      mark: "text",
      at: [295, 457],
      text: c("Skai"),
      style: "caption",
      anchor: "middle",
      tint: "blue",
      size: 11,
    },
    {
      mark: "text",
      at: [487, 457],
      text: c("Celidon"),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 11,
    },
    {
      mark: "text",
      at: [661, 457],
      text: c("Utgard"),
      style: "caption",
      anchor: "middle",
      tint: "orange",
      size: 11,
    },
    // Tier II-Right Circular Blood Loop heading + center medallion text
    {
      mark: "text",
      at: [776, 403],
      text: c("III · Circular blood covenant loop"),
      style: "heading",
      anchor: "start",
      tint: "red",
      size: 12,
    },
    {
      mark: "text",
      at: [BLOOD_CX, BLOOD_CY + 14],
      text: c("Aelf ↔ human"),
      style: "label",
      anchor: "middle",
      tint: "red",
      size: 12,
    },
    {
      mark: "text",
      at: [BLOOD_CX, BLOOD_CY + 30],
      text: c("blood inverted"),
      style: "caption",
      anchor: "middle",
      tint: "rose",
      size: 11,
    },
    // Tier III-Left Setr's Helm Visor Split heading + left/right column captions
    {
      mark: "text",
      at: [34, 669],
      text: c("IV · Setr’s old helm · visor split"),
      style: "heading",
      anchor: "start",
      tint: "blue",
      size: 12,
    },
    {
      mark: "text",
      at: [126, 696],
      text: c("Surface glamour"),
      style: "caption",
      anchor: "middle",
      size: 12,
    },
    {
      mark: "text",
      at: [589, 696],
      text: c("True-sight through iron visor"),
      style: "caption",
      anchor: "middle",
      tint: "blue",
      size: 12,
    },
    // Tier III-Right Art's Letter Folios heading + facing page captions
    {
      mark: "text",
      at: [776, 669],
      text: c("V · Art’s letter · readings and seams"),
      style: "heading",
      anchor: "start",
      tint: "violet",
      size: 12,
    },
    {
      mark: "text",
      at: [912, 696],
      text: c("Open mysteries"),
      style: "caption",
      anchor: "middle",
      tint: "violet",
      size: 12,
    },
    {
      mark: "text",
      at: [1232, 696],
      text: c("Seams in Art’s letter"),
      style: "caption",
      anchor: "middle",
      tint: "gold",
      size: 12,
    }
  );

  // Compact open Board Key in Header Center (x: 432..888, y: 64..156)
  spec.push({
    mark: "key",
    at: [432, 64],
    columns: 2,
    width: 234,
    size: 12,
    items: [
      { text: c("Blades and relics"), tint: "gold" },
      { text: c("Handoff or swap"), line: "solid", arrow: true, tint: "gold" },
      { text: c("Binding oaths"), tint: "teal" },
      { text: c("Blood covenant"), line: "solid", arrow: true, tint: "red" },
      { text: c("Helm true-sight"), tint: "blue" },
      { text: c("Hidden echo"), line: "dashed", arrow: true, tint: "violet" },
      { text: c("Final custody"), shape: "diamond", tint: "gold" },
      { text: c("Lost or discarded"), shape: "cross", tint: "ink" },
    ],
  });

  return spec;
}

function buildOathsBoard(outBase) {
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = sourceTable();
  const c = (s) => curly(s);

  const spec = buildSpec(src);

  const hypotheses = [
    {
      id: "surface-knight",
      label: c("Surface chronicle"),
      group: c("Reading"),
      default: true,
      locator: c("The Knight ch. 1–69; The Wizard ch. 1–40"),
      note: c("Reads the letter as Art’s straightforward account of his manhood, oaths, blades, and return to Disiri across Mythgarthr and Aelfrice."),
      refs: src.refs([CITE.K01, CITE.K34, CITE.W40]),
    },
    {
      id: "dead-drakoritter",
      label: c("Dead Skai Hero"),
      group: c("Reading"),
      default: false,
      locator: c("The Knight ch. 69; The Wizard ch. 3, 20, 35, 40"),
      note: c("Emphasizes Able’s fall to Alvit, twenty unshown Skai years, Mani and Uri calling him dead, Valfather’s bright shadow, and composite third-person slips."),
      refs: src.refs([CITE.K69, CITE.W03, CITE.W20, CITE.W22, CITE.W35, CITE.W40]),
    },
    {
      id: "changeling-ben",
      label: c("Changeling and helm"),
      group: c("Reading"),
      default: false,
      locator: c("The Knight ch. 1, 3; The Wizard Glossary, ch. 22, 40"),
      note: c("Centers Disiri’s swap of Mag’s son, four mirrored blood covenants, Escan’s Aelfrice double, and Setr’s helm revealing Ben beside young Gerda."),
      refs: src.refs([CITE.K01, CITE.K03, CITE.W_GLOSS, CITE.W22, CITE.W35, CITE.W40]),
    },
  ];

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: BRIEF,
    subtitle: c("Relic custody, covenants & true-sight"),
    cartouche: [218, 98],
    note: c("An illustrated armorial guide to the relics, vows, and visions of Gene Wolfe’s The Wizard Knight. Above, Eterne and the Sixth Fate blade converge upon the Greenflood swap flanked by six relic medallions. Mid-left pairs eight oaths across Aelfrice, Skai, Celidon, and Utgard beside a circular crimson ring tracing the four-stage blood inversion from Baki and Able to Art and Disiri. Below left, Setr’s winged great-helm visor divides outward glamour from true-sight across six witnesses. Below right, eight folded folios pair Art’s textual seams with open mysteries; switch readings in View to trace hidden threads."),
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses: [
        { id: "all", label: c("Full board") },
        { id: "blood-blades", label: c("Blades, oaths and blood") },
        { id: "true-sight", label: c("Setr’s Old Helm") },
        { id: "open-mysteries", label: c("Readings and seams") },
      ],
      presets: [
        { id: "all-ledger", label: c("Full board"), lens: "all", hypothesis: "surface-knight" },
        { id: "blood-and-blades", label: c("Blood and blades"), lens: "blood-blades", hypothesis: "surface-knight" },
        { id: "true-sight-helm", label: c("True-sight helm"), lens: "true-sight", hypothesis: "changeling-ben" },
        { id: "open-mysteries", label: c("Open mysteries"), lens: "open-mysteries", hypothesis: "dead-drakoritter" },
      ],
    },
    spec,
  };

  const places = {
    regions: {
      [c("Blades & Relics of Custody")]: [24, 172, 1352, 218],
      [c("Binding Oaths & Boons")]: [24, 392, 736, 262],
      [c("Circular Blood Covenant")]: [766, 392, 610, 262],
      [c("Setr’s Old Helm Visor")]: [24, 658, 736, 278],
      [c("Art’s Letter & Seams")]: [766, 658, 610, 278],
    },
  };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: c("Blades, Oaths & Setr’s Helm"),
    title: TITLE,
    author: AUTHOR,
    category: CATEGORY,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  // Build 4 curated step-through routes across book-01 and book-02 referencing exact spec card names.
  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const buildBoardBook = (title, rawRoutes) => {
    const bSrc = sourceTable();
    const routes = rawRoutes.map((r) => {
      const visits = r.visits.map((v) => {
        const place = cardById.get(v.cardId);
        if (!place) throw new Error(`Unknown oaths board cardId in route ${r.name}: ${v.cardId}`);
        return {
          id: v.id,
          place,
          label: c(v.label),
          locator: c(v.locator),
          note: c(v.note),
          refs: bSrc.refs(v.cites),
        };
      });
      return {
        name: c(r.name),
        ...(r.major ? { major: true } : {}),
        ...(r.tint ? { tint: r.tint } : {}),
        time: c(r.time),
        note: c(r.note),
        refs: bSrc.refs(r.cites),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title,
      unit: "book",
      sources: bSrc.list,
      routes,
    };
  };

  const book01 = buildBoardBook(BOOK_K, [
    {
      name: "Weapons and relics of The Knight",
      major: true,
      tint: "#9e7226",
      time: "The Knight · Ch. 1–69",
      note: "Follows Able’s cut bow, Parka’s fate-thread bowstring, Ravd’s broken sword, Mori’s steel mace, and the drawing of Eterne from the Griffin’s well.",
      cites: [CITE.K01, CITE.K04, CITE.K16, CITE.K51, CITE.K68, CITE.K69],
      visits: [
        {
          id: "ob1-rel/bow",
          cardId: "relic-bow",
          label: "Spiny-orange bow and three seeds",
          locator: "The Knight · Ch. 1–2",
          note: "Parka turns the boy’s cut stave into an unstrung bow and hands him three seeds that carry his fate across Mythgarthr.",
          cites: [CITE.K01, CITE.K02],
        },
        {
          id: "ob1-rel/bowstring",
          cardId: "relic-bowstring",
          label: "Parka’s whispering cord",
          locator: "The Knight · Ch. 1, 51",
          note: "Wound from Parka’s loom in Aelfrice, the cord splits a target boulder and brings down a mountain cliff before Beel’s embassy.",
          cites: [CITE.K01, CITE.K51],
        },
        {
          id: "ob1-rel/battlemaid",
          cardId: "relic-battlemaid",
          label: "Ravd’s stamped blade",
          locator: "The Knight · Ch. 4, 14",
          note: "Sir Ravd’s sword breaks in the outlaw raid; Able recovers the hilt from Jer’s cave before turning south toward the sea.",
          cites: [CITE.K04, CITE.K14],
        },
        {
          id: "ob1-rel/swordbreaker",
          cardId: "relic-swordbreaker",
          label: "Mori’s steel mace",
          locator: "The Knight · Ch. 16, 20, 69",
          note: "Bought in Irringsmouth and kept oiled in cedar aboard Western Trader, the mace shatters a mutinous captain’s blade and passes to Toug.",
          cites: [CITE.K16, CITE.K20, CITE.K69],
        },
        {
          id: "ob1-rel/eterne",
          cardId: "relic-eterne",
          label: "Eterne drawn from cold water",
          locator: "The Knight · Ch. 68–69",
          note: "Diving beneath the Grotto of the Griffin yields golden armor and the mother of swords just before Grengarm strikes aloft.",
          cites: [CITE.K68, CITE.K69],
        },
      ],
    },
    {
      name: "Oaths and first blood of The Knight",
      tint: "#2e6b6b",
      time: "The Knight · Ch. 7–69",
      note: "Traces the sworn promises binding Able to Disiri, Kulili, Fire Aelf Baki, Duke Marder, Sir Garvaon, and Valkyrie Alvit.",
      cites: [CITE.K09, CITE.K27, CITE.K33, CITE.K34, CITE.K57, CITE.K69],
      visits: [
        {
          id: "ob1-oath/disiri",
          cardId: "oath-disiri",
          label: "Moss-Aelf accolade",
          locator: "The Knight · Ch. 7–9",
          note: "Moss-Aelf Queen Disiri restores Able’s held-back years, dubs him knight in Aelfrice, and claims young Toug out of mortal seasons.",
          cites: [CITE.K07, CITE.K09],
        },
        {
          id: "ob1-oath/kulili",
          cardId: "oath-kulili",
          label: "Root truce in the abyss",
          locator: "The Knight · Ch. 27",
          note: "Floating under Glas’s freezing pool, Able bargains with coiled Kulili and learns how the Aelf were shaped after humans above.",
          cites: [CITE.K27],
        },
        {
          id: "ob1-oath/baki-blood",
          cardId: "blood-baki-able",
          label: "Midnight blood at Sheerwall",
          locator: "The Knight · Ch. 33",
          note: "Broken in Sheerwall’s Marshal’s Tower, Able drinks Fire Aelf Baki’s burning blood and heals overnight, opening the four-part blood chain.",
          cites: [CITE.K33],
        },
        {
          id: "ob1-oath/marder",
          cardId: "oath-marder",
          label: "Holding the pass until ice",
          locator: "The Knight · Ch. 34, 43",
          note: "Swearing fealty to Duke Marder commits the green knight to guard Celidon’s northern mountain pass until harbor ice forms.",
          cites: [CITE.K34, CITE.K43],
        },
        {
          id: "ob1-oath/garvaon",
          cardId: "oath-garvaon",
          label: "Boon barring courtship",
          locator: "The Knight · Ch. 57",
          note: "Spending an owed boon beside Pouk’s pass ashes, widower Garvaon forbids Able from courting bride-tribute Lady Idnn.",
          cites: [CITE.K57],
        },
        {
          id: "ob1-oath/alvit",
          cardId: "oath-alvit",
          label: "Alvit catches falling Able",
          locator: "The Knight · Ch. 69",
          note: "Tumbling inverted from dying Grengarm’s back, Able falls straight into Valkyrie Alvit’s saddle and rides upward into Skai.",
          cites: [CITE.K69],
        },
      ],
    },
  ]);

  const book02 = buildBoardBook(BOOK_W, [
    {
      name: "Blood chain and Greenflood swap",
      major: true,
      tint: "#9c3543",
      time: "The Wizard · Ch. 3–40",
      note: "Follows Cloud’s sky gift, the three Volume 2 blood covenants, Uri’s stolen Sixth Fate blade, and King Arnthor’s fatal swap at Greenflood.",
      cites: [CITE.W03, CITE.W04, CITE.W12, CITE.W34, CITE.W39, CITE.W40],
      visits: [
        {
          id: "ob2-bld/valfather",
          cardId: "oath-valfather",
          label: "Restraint compact from Skai",
          locator: "The Wizard · Ch. 3, 36",
          note: "Valfather lends winged Cloud on condition Able restrain his Skai powers, a promise Able breaks to raise snow at Redhall’s besieged gate.",
          cites: [CITE.W03, CITE.W36],
        },
        {
          id: "ob2-bld/toug-baki",
          cardId: "blood-toug-baki",
          label: "Toug revives wounded Baki",
          locator: "The Wizard · Ch. 4",
          note: "In Bymir’s dark barn, Toug cups his own human blood for dying Baki, reversing Sheerwall’s debt and binding her oath to him.",
          cites: [CITE.W04],
        },
        {
          id: "ob2-bld/baki-svon",
          cardId: "blood-baki-svon",
          label: "Blood slipped into Svon’s cup",
          locator: "The Wizard · Ch. 12",
          note: "During Utgard’s winter siege, Baki drops Fire Aelf blood into Sir Svon’s wine to mend him before the dark hall melee.",
          cites: [CITE.W12],
        },
        {
          id: "ob2-bld/sixth-fate",
          cardId: "relic-sixth-fate",
          label: "Ice-Aelf sword traded for Eterne",
          locator: "The Wizard · Ch. 34, 39–40",
          note: "Uri steals the thirsting blade from seven chains; Arnthor trades Eterne back for it at Greenflood and dies slaying the Black Caan.",
          cites: [CITE.W34, CITE.W39, CITE.W40],
        },
        {
          id: "ob2-bld/art-disiri",
          cardId: "blood-art-disiri",
          label: "Art feeds Disiri lasting flesh",
          locator: "The Wizard · Ch. 40",
          note: "After Greenflood’s victory, Art feeds Disiri his own blood until Setr’s helm reflects a living woman beside the stream.",
          cites: [CITE.W40],
        },
      ],
    },
    {
      name: "Setr’s Old Helm visions",
      tint: "#3e5c8a",
      time: "The Wizard · Ch. 27–40",
      note: "Steps through every glamour stripped away by Setr’s iron helm across Redhall, Kingsdoom’s lists, and the Greenflood ford.",
      cites: [CITE.W27, CITE.W30, CITE.W31, CITE.W40],
      visits: [
        {
          id: "ob2-hlm/helm",
          cardId: "relic-helm",
          label: "Borda brings Setr’s iron helm",
          locator: "The Wizard · Ch. 27, 40",
          note: "Received at Redhall and finally sunk into dawn-lit Greenflood, the battered iron helm strips illusions from spirits, beasts, and gods.",
          cites: [CITE.W27, CITE.W40],
        },
        {
          id: "ob2-hlm/uri-baki",
          cardId: "helm-uri-baki",
          label: "Fire Aelf exposed as coal",
          locator: "The Wizard · Ch. 28, 30",
          note: "Looking through the visor exposes glowing Uri and Baki as dark coals and offal shaped by Kulili’s craft.",
          cites: [CITE.W28, CITE.W30],
        },
        {
          id: "ob2-hlm/org",
          cardId: "helm-org",
          label: "Cellar ogre seen as vermin",
          locator: "The Wizard · Ch. 30–31",
          note: "Beneath the helm’s gaze, unseen cellar servant Org shifts into a swarming predator that sends King Arnthor fleeing upstairs.",
          cites: [CITE.W30, CITE.W31],
        },
        {
          id: "ob2-hlm/gylf",
          cardId: "helm-gylf",
          label: "Shaggy dog revealed in gold",
          locator: "The Wizard · Ch. 31",
          note: "Where mortals see a gaunt black hound, the iron helm shows Skai’s golden hunter walking at Able’s heel.",
          cites: [CITE.W31],
        },
        {
          id: "ob2-hlm/valfather",
          cardId: "helm-valfather",
          label: "Valfather’s bright shadow",
          locator: "The Wizard · Ch. 40",
          note: "Above Greenflood’s battlefield, the helm reduces even Skai’s high sovereign to a bright shadow cast down from higher realms.",
          cites: [CITE.W40],
        },
        {
          id: "ob2-hlm/disiri",
          cardId: "helm-disiri",
          label: "Mud spirit turned living bride",
          locator: "The Wizard · Ch. 40",
          note: "First revealed as mossy river clay, Disiri stands reflected as a true mortal bride once she drinks Art’s blood.",
          cites: [CITE.W40],
        },
        {
          id: "ob2-hlm/ben",
          cardId: "helm-berthold-ben",
          label: "Berthold glimpsed as Ben",
          locator: "The Wizard · Ch. 40",
          note: "Seeing rejuvenated Bold Berthold beside young Gerda as Ben by a campfire triggers the opening sentence of Volume 1.",
          cites: [CITE.W40],
        },
      ],
    },
  ]);

  writeJSON(path.join(dir, "map.json"), mapDoc);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book01);
  writeJSON(path.join(dir, "book-02.json"), book02);
  writeStage(dir, "live");

  const claimCount = spec.filter((m) => m.note).length;
  return {
    dir,
    sheetId: SHEET_ID,
    markCount: spec.length,
    claimCount,
    sourceCount: src.list.length,
  };
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const res = buildOathsBoard(outBase);
  console.log(
    `[oaths] wrote ${res.sheetId} -> ${res.dir} (${res.markCount} marks, ${res.claimCount} claims, ${res.sourceCount} sources)`
  );
}

module.exports = { buildOathsBoard };
