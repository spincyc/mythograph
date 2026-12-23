// Pure visual renderer for Sheet 5: wizard-knight-oaths (diagram:board v2).
// Loads all relics, oaths, blood covenants, helm visions, letter folios,
// clickable emblems, relational links, competing readings, lenses, presets,
// headings, board tours, and Track B citations strictly from sources/wizard-knight/.
// Holds ONLY heraldic SVG silhouette paths, canvas boxes, dot coordinates,
// link geometry, tints, typography sizing, and camera region boxes.
"use strict";

const path = require("path");
const {
  loadWKSheet,
  briefPath,
  writeJSON,
  writeStage,
  resolveSheetDir,
  sheetTours,
} = require("./common");
const { tagSheet } = require("../../kit/source");

const SHEET_ID = "wizard-knight-oaths";
const r1 = (n) => Math.round(n * 10) / 10;

// ── HERALDIC SVG SILHOUETTE PATH BUILDERS ────────────────────────────────────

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

function eterneBodyPath() {
  return [
    "M418 246", "L429 239", "C433 231 447 231 451 239", "L457 240", "L496 238", "L500 225",
    "Q504 211 518 206", "Q512 217 513 228", "L515 234", "L527 233", "L646 237",
    "Q664 239 678 246", "Q664 253 646 255", "L527 259", "L515 258", "L513 264",
    "Q512 275 518 286", "Q504 281 500 267", "L496 254", "L457 252", "L451 253",
    "C447 261 433 261 429 253", "Z",
  ].join(" ");
}

function eterneBevelPath() {
  return [
    "M517 246 L523 236 L645 239 L674 246 Z",
    "M434 246 L440 240 L446 246 L440 252 Z",
  ].join(" ");
}

function eterneEngravingPath() {
  return [
    "M517 246 H666", "M524 244 H622", "M524 248 H622", "M504 235 V257",
    "M461 240 L466 252", "M470 239 L475 253", "M479 239 L484 253", "M488 239 L493 253",
    "M566 227 L572 220", "M606 228 L612 221", "M642 230 L648 224",
    "M566 265 L572 272", "M606 264 L612 271", "M642 262 L648 268",
  ].join(" ");
}

function sixthFateBodyPath() {
  return [
    "M982 234", "L970 241", "L965 233", "L952 239", "L908 240", "L904 226",
    "Q908 213 922 206", "Q898 212 891 228", "L886 235", "Q812 229 748 238",
    "Q733 240 722 246", "Q738 255 756 256", "L768 251", "L782 257", "L796 252",
    "L812 258", "L830 253", "L886 257", "L891 264", "Q898 280 922 286",
    "Q908 279 904 266", "L908 252", "L952 253", "L965 259", "L970 251", "L982 258", "L974 246", "Z",
  ].join(" ");
}

function sixthFateFrostPath() {
  return [
    "M882 246 L878 237 Q808 233 726 246 Z",
    "M955 246 L962 240 L968 246 L962 252 Z",
  ].join(" ");
}

function sixthFateEngravingPath() {
  return [
    "M882 246 L848 243 L832 249 L804 243 L786 249 L734 246",
    "M918 241 V251", "M928 241 V251", "M938 241 V251",
    "M868 224 C874 218 885 218 890 224", "M854 227 C860 222 868 222 872 226",
    "M868 268 C874 274 885 274 890 268", "M854 265 C860 270 868 270 872 266",
  ].join(" ");
}

function swapMedallionPath() {
  return "M700 222 L719 236 L719 256 L700 270 L681 256 L681 236 Z";
}

function swapWaveDetailPath() {
  return [
    "M689 241 H710 L705 236",
    "M711 251 H690 L695 256",
    "M696 229 L700 226 L704 229",
    "M696 263 L700 266 L704 263",
  ].join(" ");
}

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
  return [
    `M${r1(cx - 3)} ${r1(cy - 4)}`,
    `C${r1(cx - 7)} ${r1(cy + 3)} ${r1(cx - 7)} ${r1(cy + 11)} ${r1(cx - 2)} ${r1(cy + 14)}`,
    `C${r1(cx - 4)} ${r1(cy + 9)} ${r1(cx - 4)} ${r1(cy + 2)} ${r1(cx - 3)} ${r1(cy - 4)}Z`,
  ].join(" ");
}

function oathPillarPediment(x0, x1, topY, botY) {
  const xm = (x0 + x1) / 2;
  return [
    `M${r1(x0)} ${r1(topY + 11)} L${r1(xm)} ${r1(topY)} L${r1(x1)} ${r1(topY + 11)}`,
    `M${r1(x0 + 6)} ${r1(topY + 15)} H${r1(x1 - 6)}`,
    `M${r1(x0 + 6)} ${r1(botY)} H${r1(x1 - 6)}`,
    `M${r1(x0)} ${r1(botY + 5)} H${r1(x1)}`,
  ].join(" ");
}

function helmWingsPath() {
  return [
    "M274 756", "Q250 732 232 698", "Q244 720 236 734", "L254 738", "L241 753",
    "L259 756", "L247 770", "L264 771", "L256 783", "Q268 784 274 779", "Z",
    "M358 756", "Q382 732 400 698", "Q388 720 396 734", "L378 738", "L391 753",
    "L373 756", "L385 770", "L368 771", "L376 783", "Q364 784 358 779", "Z",
  ].join(" ");
}

function helmBodyPath() {
  return [
    "M316 706", "L324 714", "C348 716 364 732 366 758", "L363 870", "L372 890",
    "L352 904", "L316 922", "L280 904", "L260 890", "L269 870", "L266 758",
    "C268 732 284 716 308 714", "Z",
  ].join(" ");
}

function helmGlamourHalfPath() {
  return [
    "M316 710", "L309 717", "C287 719 271 734 269 758", "L272 869",
    "L264 888", "L282 901", "L316 918", "Z",
  ].join(" ");
}

function helmVisorSlitsPath() {
  return [
    "M276 781 L311 786 V796 L278 792 Z",
    "M356 781 L321 786 V796 L354 792 Z",
    "M313 798 H319 V866 L316 876 L313 866 Z",
  ].join(" ");
}

function helmDetailPath() {
  return [
    "M316 706 V922", "M268 762 Q316 752 364 762", "M268 770 Q316 761 364 770",
    "M280 764 V768 M296 761 V765 M336 761 V765 M352 764 V768",
    "M283 814 H301 M284 826 H301 M285 838 H300 M287 850 H300",
    "M331 814 H349 M331 826 H348 M332 838 H347 M332 850 H345",
    "M269 870 Q316 888 363 870", "M264 889 Q316 907 368 889",
    "M271 759 L243 721 M271 766 L250 747 M271 773 L256 765",
    "M361 759 L389 721 M361 766 L382 747 M361 773 L376 765",
  ].join(" ");
}

function helmSightRaysPath(rowCenters) {
  const leftRim = [234, 240, 260, 262, 262, 268];
  const rightRim = [398, 392, 372, 370, 370, 364];
  return rowCenters
    .map((yc, i) => `M216 ${r1(yc)} H${leftRim[i]} M${rightRim[i]} ${r1(yc)} H424`)
    .join(" ");
}

// ── PURE VISUAL LAYOUT & STYLE MAPS (keyed by canonical IDs) ─────────────────

const LENS_CARD_STYLE = [
  { id: "lens-surface-knight", tint: "gold" },
  { id: "lens-dead-drakoritter", tint: "blue" },
  { id: "lens-changeling-ben", tint: "violet" },
];

const RELIC_LAYOUT = [
  { id: "relic-eterne", box: [466, 288, 178, 52], shape: "box", weight: 1.5, tint: "gold", dotId: "custody-eterne", dotAt: [555, 364], dotSide: "below", dotShape: "diamond" },
  { id: "relic-sixth-fate", box: [756, 288, 178, 52], shape: "box", weight: 1.5, tint: "red", dotId: "custody-sixth-fate", dotAt: [845, 364], dotSide: "below", dotShape: "diamond" },
  { id: "relic-bow", box: [34, 202, 176, 50], shape: "round", weight: 1.25, tint: "green", dotId: "custody-bow", dotAt: [122, 280], dotSide: "below", dotShape: "square" },
  { id: "relic-swordbreaker", box: [236, 202, 176, 50], shape: "round", weight: 1.25, tint: "green", dotId: "custody-swordbreaker", dotAt: [324, 280], dotSide: "below", dotShape: "circle" },
  { id: "relic-bowstring", box: [164, 320, 184, 50], shape: "round", weight: 1.25, tint: "violet", dotId: "custody-bowstring", dotAt: [126, 345], dotSide: "left", dotShape: "diamond" },
  { id: "relic-battlemaid", box: [988, 202, 176, 50], shape: "round", weight: 1.25, tint: "ink", dotId: "custody-battlemaid", dotAt: [1076, 280], dotSide: "below", dotShape: "cross" },
  { id: "relic-cloud", box: [1190, 202, 176, 50], shape: "round", weight: 1.25, tint: "blue", dotId: "custody-cloud", dotAt: [1278, 280], dotSide: "below", dotShape: "ring" },
  { id: "relic-helm", box: [1052, 320, 184, 50], shape: "round", weight: 1.25, tint: "teal", dotId: "custody-helm", dotAt: [1274, 345], dotSide: "right", dotShape: "cross" },
];

const OATH_LAYOUT = [
  { id: "oath-disiri", x: 38, y: 464, tint: "teal" },
  { id: "oath-kulili", x: 38, y: 578, tint: "teal" },
  { id: "oath-alvit", x: 212, y: 464, tint: "blue" },
  { id: "oath-valfather", x: 212, y: 578, tint: "blue" },
  { id: "oath-marder", x: 404, y: 464, tint: "gold" },
  { id: "oath-garvaon", x: 404, y: 578, tint: "gold" },
  { id: "oath-baki-skai", x: 578, y: 464, tint: "orange" },
  { id: "oath-thiazi", x: 578, y: 578, tint: "orange" },
];

const BLOOD_LAYOUT = [
  { id: "blood-baki-able", box: [981, 416, 178, 46], tint: "red" },
  { id: "blood-toug-baki", box: [1186, 509, 178, 46], tint: "red" },
  { id: "blood-baki-svon", box: [981, 602, 178, 46], tint: "orange" },
  { id: "blood-art-disiri", box: [776, 509, 178, 46], tint: "rose" },
];

const HELM_ROW_Y = [708, 745, 782, 819, 856, 893];
const HELM_ROW_H = 31;
const HELM_ROW_CY = HELM_ROW_Y.map((y) => y + HELM_ROW_H / 2);

const HELM_LAYOUT = [
  { id: "helm-valfather", dotId: "sight-valfather", tint: "blue", dotShape: "ring" },
  { id: "helm-gylf", dotId: "sight-gylf", tint: "gold", dotShape: "circle" },
  { id: "helm-uri-baki", dotId: "sight-uri-baki", tint: "orange", dotShape: "diamond" },
  { id: "helm-org", dotId: "sight-org", tint: "ink", dotShape: "square" },
  { id: "helm-disiri", dotId: "sight-disiri", tint: "rose", dotShape: "diamond" },
  { id: "helm-berthold-ben", dotId: "sight-berthold-ben", tint: "violet", dotShape: "diamond" },
];

const FOLIO_ROWS = [708, 764, 820, 876];
const FOLIO_LAYOUT = [
  { id: "hyp-dead-drakoritter", row: 0, x: 778, tint: "blue" },
  { id: "claim-pov-slips", row: 0, x: 1098, tint: "rose" },
  { id: "hyp-gilling-murder", row: 1, x: 778, tint: "red" },
  { id: "claim-open-endings", row: 1, x: 1098, tint: "orange" },
  { id: "hyp-garsecg-setr", row: 2, x: 778, tint: "teal" },
  { id: "claim-escan-double", row: 2, x: 1098, tint: "orange" },
  { id: "hyp-changeling", row: 3, x: 778, tint: "violet" },
  { id: "claim-glossaries", row: 3, x: 1098, tint: "gold" },
];

const LINK_STYLE = {
  "link-eterne-swordbreaker": { via: [[422, 286]], bend: "arc", arrow: "end", tint: "green", weight: 1.65 },
  "link-eterne-sixth-fate": { via: [[700, 298]], bend: "arc", arrow: "both", tint: "red", weight: 1.85, side: "below", size: 11.5 },
  "link-bow-bowstring": { via: [[212, 284]], bend: "arc", arrow: "both", tint: "violet", weight: 1.65 },
  "link-aelf-oaths": { via: [[102, 548]], bend: "arc", arrow: "end", tint: "teal", weight: 1.5, side: "right", size: 11 },
  "link-skai-oaths": { via: [[314, 548]], bend: "arc", arrow: "end", tint: "blue", weight: 1.5, side: "left", size: 11 },
  "link-celidon-oaths": { via: [[468, 548]], bend: "arc", arrow: "end", tint: "gold", weight: 1.5, side: "right", size: 11 },
  "link-utgard-oaths": { via: [[680, 548]], bend: "arc", arrow: "end", tint: "orange", weight: 1.5, side: "left", size: 11 },
  "link-blood-1-2": { via: [[1216, 454]], bend: "arc", arrow: "end", tint: "red", weight: 1.9, side: "above", size: 11.5 },
  "link-blood-2-3": { via: [[1216, 610]], bend: "arc", arrow: "end", tint: "orange", weight: 1.9, side: "below", size: 11.5 },
  "link-blood-3-4": { via: [[924, 610]], bend: "arc", arrow: "end", tint: "rose", weight: 1.9, side: "below", size: 11.5 },
  "link-blood-1-4": { via: [[924, 454]], bend: "arc", arrow: "both", line: "dashed", tint: "rose", weight: 1.45, side: "above", size: 11.5 },
  "link-seam-drakoritter": { bend: "straight", arrow: "end", line: "dashed", tint: "blue", weight: 1.5 },
  "link-seam-open": { bend: "straight", arrow: "end", line: "dashed", tint: "red", weight: 1.5 },
  "link-seam-split": { bend: "straight", arrow: "end", line: "dashed", tint: "teal", weight: 1.5 },
  "link-seam-changeling": { bend: "straight", arrow: "end", line: "dashed", tint: "violet", weight: 1.5 },
  "link-hyp-drak-skai": { via: [[416, 680]], bend: "arc", arrow: "end", line: "dashed", tint: "blue", weight: 2.0 },
  "link-hyp-drak-hero": { bend: "straight", arrow: "end", line: "dashed", tint: "blue", weight: 2.0 },
  "link-hyp-drak-gylf": { via: [[396, 668], [416, 742]], bend: "arc", arrow: "end", line: "dashed", tint: "gold", weight: 1.9 },
  "link-hyp-ben-oath-blood": { via: [[836, 424]], bend: "arc", arrow: "both", line: "dashed", tint: "red", weight: 2.0 },
  "link-hyp-ben-blood-helm": { via: [[760, 680], [758, 848]], bend: "arc", arrow: "end", line: "dashed", tint: "rose", weight: 2.0 },
  "link-hyp-ben-frame": { bend: "straight", arrow: "end", line: "dashed", tint: "violet", weight: 2.0 },
};

const HEADING_LAYOUT = [
  { at: [426, 44], style: "heading", anchor: "start", size: 11.5 },
  { at: [914, 44], style: "heading", anchor: "start", tint: "violet", size: 11.5 },
  { at: [1140, 152], style: "caption", anchor: "middle", tint: "violet", size: 11.5 },
  { at: [700, 188], style: "heading", anchor: "middle", tint: "gold", size: 12 },
  { at: [700, 209], style: "caption", anchor: "middle", tint: "red", size: 11 },
  { at: [34, 403], style: "heading", anchor: "start", tint: "teal", size: 12 },
  { at: [208, 442], style: "caption", anchor: "middle", tint: "teal", size: 11.5 },
  { at: [574, 442], style: "caption", anchor: "middle", tint: "gold", size: 11.5 },
  { at: [121, 457], style: "caption", anchor: "middle", tint: "teal", size: 11 },
  { at: [295, 457], style: "caption", anchor: "middle", tint: "blue", size: 11 },
  { at: [487, 457], style: "caption", anchor: "middle", tint: "gold", size: 11 },
  { at: [661, 457], style: "caption", anchor: "middle", tint: "orange", size: 11 },
  { at: [776, 403], style: "heading", anchor: "start", tint: "red", size: 12 },
  { at: [1070, 546], style: "label", anchor: "middle", tint: "red", size: 12 },
  { at: [1070, 562], style: "caption", anchor: "middle", tint: "rose", size: 11 },
  { at: [34, 669], style: "heading", anchor: "start", tint: "blue", size: 12 },
  { at: [126, 696], style: "caption", anchor: "middle", size: 12 },
  { at: [589, 696], style: "caption", anchor: "middle", tint: "blue", size: 12 },
  { at: [776, 669], style: "heading", anchor: "start", tint: "violet", size: 12 },
  { at: [912, 696], style: "caption", anchor: "middle", tint: "violet", size: 12 },
  { at: [1232, 696], style: "caption", anchor: "middle", tint: "gold", size: 12 },
];

const KEY_ITEM_STYLES = [
  { tint: "gold" },
  { line: "solid", arrow: true, tint: "gold" },
  { tint: "teal" },
  { line: "solid", arrow: true, tint: "red" },
  { tint: "blue" },
  { line: "dashed", arrow: true, tint: "violet" },
  { shape: "diamond", tint: "gold" },
  { shape: "cross", tint: "ink" },
];

const REGION_BOX = [
  [24, 172, 1352, 218],
  [24, 392, 736, 262],
  [766, 392, 610, 262],
  [24, 658, 736, 278],
  [766, 658, 610, 278],
];

const TOUR_TINT = {
  "oaths-tour-the-knight-weapons-and-relics-of-the-knight": "#9e7226",
  "oaths-tour-the-knight-oaths-and-first-blood-of-the-knight": "#2e6b6b",
  "oaths-tour-the-wizard-blood-chain-and-greenflood-swap": "#9c3543",
  "oaths-tour-the-wizard-setrs-old-helm-visions": "#3e5c8a",
};

function buildSpec(group, sheet, src) {
  const spec = [];
  const itemById = group.byId.items;
  const motifById = group.byId.systems_and_motifs;
  const BOOK_W = group.manifest.volumes[1].title;

  const swapEmblem = motifById.get("emblem-greenflood-swap");
  const bloodEmblem = motifById.get("emblem-blood-inversion");
  const visorEmblem = motifById.get("emblem-setr-visor");

  // LAYER 1: BACKGROUND HERALDIC SHAPES, EMBLEMS & ARCHITECTURAL FRAMING
  spec.push(
    { mark: "rule", points: [[424, 52], [890, 52]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[912, 52], [1368, 52]], tint: "violet", line: "solid", weight: 1.1 },
    { mark: "rule", points: [[32, 184], [526, 184]], tint: "gold", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[874, 184], [1368, 184]], tint: "red", line: "solid", weight: 1.0 },
    { mark: "shape", path: eterneBodyPath(), fill: "gold", tint: "gold", line: "solid", weight: 1.4, lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "shape", path: eterneBevelPath(), fill: "paper", tint: "gold", line: "solid", weight: 0.85, lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "shape", path: eterneEngravingPath(), tint: "gold", line: "solid", weight: 0.85, lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "shape", path: sixthFateBodyPath(), fill: "red", tint: "red", line: "solid", weight: 1.4, books: [BOOK_W], lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "shape", path: sixthFateFrostPath(), fill: "paper", tint: "red", line: "solid", weight: 0.85, books: [BOOK_W], lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "shape", path: sixthFateEngravingPath(), tint: "red", line: "solid", weight: 0.85, books: [BOOK_W], lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    {
      mark: "shape",
      id: swapEmblem.id,
      name: swapEmblem.name,
      path: swapMedallionPath(),
      fill: "paper",
      tint: "gold",
      line: "solid",
      weight: 1.4,
      books: swapEmblem.books,
      lens: swapEmblem.lens_ids,
      hypothesis: swapEmblem.hypothesis_ids,
      locator: swapEmblem.locator,
      note: swapEmblem.note,
      refs: src.refs(swapEmblem.refs),
    },
    { mark: "shape", path: swapWaveDetailPath(), tint: "red", line: "solid", weight: 1.15, books: [BOOK_W], lens: ["blood-blades", "open-mysteries"], hypothesis: ["surface-knight", "dead-drakoritter"] },
    { mark: "rule", points: [[32, 410], [750, 410]], tint: "teal", line: "solid", weight: 1.0 },
    { mark: "shape", path: oathPillarPediment(34, 382, 416, 642), tint: "teal", line: "solid", weight: 1.0, lens: ["blood-blades"] },
    { mark: "shape", path: oathPillarPediment(400, 748, 416, 642), tint: "gold", line: "solid", weight: 1.0, lens: ["blood-blades"] },
    { mark: "rule", points: [[391, 422], [391, 646]], tint: "teal", line: "dotted", weight: 1.0, lens: ["blood-blades"] },
    { mark: "rule", points: [[774, 412], [1368, 412]], tint: "red", line: "solid", weight: 1.0 },
    { mark: "shape", path: circlePath(1070, 532, 96), fill: "red", tint: "red", line: "solid", weight: 1.5, lens: ["blood-blades", "true-sight"], hypothesis: ["surface-knight", "changeling-ben"] },
    { mark: "shape", path: circlePath(1070, 532, 82), fill: "paper", tint: "red", line: "solid", weight: 1.1, lens: ["blood-blades", "true-sight"], hypothesis: ["surface-knight", "changeling-ben"] },
    { mark: "shape", path: circlePath(1070, 532, 72), tint: "rose", line: "dashed", weight: 0.9, lens: ["blood-blades", "true-sight"], hypothesis: ["surface-knight", "changeling-ben"] },
    {
      mark: "shape",
      id: bloodEmblem.id,
      name: bloodEmblem.name,
      path: bloodDropPath(1070, 510),
      fill: "red",
      tint: "red",
      line: "solid",
      weight: 1.15,
      lens: bloodEmblem.lens_ids,
      hypothesis: bloodEmblem.hypothesis_ids,
      locator: bloodEmblem.locator,
      note: bloodEmblem.note,
      refs: src.refs(bloodEmblem.refs),
    },
    { mark: "shape", path: bloodDropHighlightPath(1070, 510), fill: "paper", tint: "red", line: "none", lens: ["blood-blades", "true-sight"], hypothesis: ["surface-knight", "changeling-ben"] },
    { mark: "rule", points: [[32, 676], [750, 676]], tint: "blue", line: "solid", weight: 1.0 },
    { mark: "shape", path: helmSightRaysPath(HELM_ROW_CY), tint: "blue", line: "dotted", weight: 1.15, books: [BOOK_W], lens: ["true-sight"] },
    { mark: "shape", path: helmWingsPath(), fill: "blue", tint: "blue", line: "solid", weight: 1.3, books: [BOOK_W], lens: ["true-sight"] },
    {
      mark: "shape",
      id: visorEmblem.id,
      name: visorEmblem.name,
      path: helmBodyPath(),
      fill: "ink",
      tint: "blue",
      line: "solid",
      weight: 1.65,
      books: visorEmblem.books,
      lens: visorEmblem.lens_ids,
      locator: visorEmblem.locator,
      note: visorEmblem.note,
      refs: src.refs(visorEmblem.refs),
    },
    { mark: "shape", path: helmGlamourHalfPath(), fill: "paper", tint: "blue", line: "none", books: [BOOK_W], lens: ["true-sight"] },
    { mark: "shape", path: helmVisorSlitsPath(), fill: "blue", tint: "blue", line: "solid", weight: 1.2, books: [BOOK_W], lens: ["true-sight"] },
    { mark: "shape", path: helmDetailPath(), tint: "blue", line: "solid", weight: 0.95, books: [BOOK_W], lens: ["true-sight"] },
    { mark: "rule", points: [[774, 676], [1368, 676]], tint: "violet", line: "solid", weight: 1.0 },
  );

  // LAYER 2: INTERACTIVE READING CARDS
  LENS_CARD_STYLE.forEach((st, idx) => {
    const it = itemById.get(st.id);
    spec.push({
      mark: "card",
      id: it.id,
      name: it.name,
      box: [914 + idx * 154, 66, 146, 66],
      title: it.title,
      text: it.text,
      shape: "box",
      tint: st.tint,
      weight: 1.25,
      size: 13,
      hypothesis: it.hypothesis_ids,
      ...(it.highlight_hypothesis_id ? { when: { hypothesis: it.highlight_hypothesis_id, weight: 2.3 } } : {}),
      locator: it.locator,
      note: it.note,
      refs: src.refs(it.refs),
    });
  });

  // LAYER 3: TIER I — HEROIC BLADES & FLANKING RELIC MEDALLIONS
  for (const lay of RELIC_LAYOUT) {
    const rel = itemById.get(lay.id);
    const dot = itemById.get(lay.dotId);
    spec.push({
      mark: "card",
      id: rel.id,
      name: rel.name,
      box: lay.box,
      title: rel.title,
      text: rel.text,
      shape: lay.shape,
      tint: lay.tint,
      weight: lay.weight,
      size: 13,
      ...(rel.books && rel.books.length ? { books: rel.books } : {}),
      lens: rel.lens_ids,
      hypothesis: rel.hypothesis_ids,
      locator: rel.locator,
      note: rel.note,
      refs: src.refs(rel.refs),
    });
    spec.push({
      mark: "dot",
      id: dot.id,
      name: dot.name,
      at: lay.dotAt,
      r: 5.5,
      shape: lay.dotShape,
      tint: lay.tint,
      label: dot.label,
      side: lay.dotSide,
      size: 11.5,
      ...(dot.books && dot.books.length ? { books: dot.books } : {}),
      lens: dot.lens_ids,
      hypothesis: dot.hypothesis_ids,
      locator: dot.locator,
      note: dot.note,
      refs: src.refs(dot.refs),
    });
  }

  // LAYER 4: TIER II-LEFT — EIGHT BINDING OATHS
  for (const lay of OATH_LAYOUT) {
    const it = itemById.get(lay.id);
    spec.push({
      mark: "card",
      id: it.id,
      name: it.name,
      box: [lay.x, lay.y, 166, 54],
      title: it.title,
      text: it.text,
      shape: "box",
      tint: lay.tint,
      weight: 1.2,
      size: 12.5,
      ...(it.books && it.books.length ? { books: it.books } : {}),
      lens: it.lens_ids,
      hypothesis: it.hypothesis_ids,
      locator: it.locator,
      note: it.note,
      refs: src.refs(it.refs),
    });
  }

  // LAYER 5: TIER II-RIGHT — FOUR BLOOD COVENANT NODES
  for (const lay of BLOOD_LAYOUT) {
    const it = itemById.get(lay.id);
    spec.push({
      mark: "card",
      id: it.id,
      name: it.name,
      box: lay.box,
      title: it.title,
      text: it.text,
      shape: "round",
      tint: lay.tint,
      weight: 1.35,
      size: 12.5,
      books: it.books,
      lens: it.lens_ids,
      hypothesis: it.hypothesis_ids,
      locator: it.locator,
      note: it.note,
      refs: src.refs(it.refs),
    });
  }

  // LAYER 6: TIER III-LEFT — SETR'S OLD HELM VISOR SPLIT
  HELM_LAYOUT.forEach((lay, idx) => {
    const dot = itemById.get(lay.dotId);
    const card = itemById.get(lay.id);
    spec.push({
      mark: "dot",
      id: dot.id,
      name: dot.name,
      at: [204, HELM_ROW_CY[idx]],
      r: 5.5,
      shape: lay.dotShape,
      tint: lay.tint,
      label: dot.label,
      side: "left",
      size: 12,
      books: dot.books,
      lens: dot.lens_ids,
      hypothesis: dot.hypothesis_ids,
      locator: dot.locator,
      note: dot.note,
      refs: src.refs(dot.refs),
    });
    spec.push({
      mark: "card",
      id: card.id,
      name: card.name,
      box: [432, HELM_ROW_Y[idx], 314, HELM_ROW_H],
      title: card.title,
      shape: "round",
      tint: lay.tint,
      weight: 1.25,
      size: 12.5,
      books: card.books,
      lens: card.lens_ids,
      hypothesis: card.hypothesis_ids,
      locator: card.locator,
      note: card.note,
      refs: src.refs(card.refs),
    });
  });

  // LAYER 7: TIER III-RIGHT — EIGHT FOLDED MANUSCRIPT FOLIOS
  for (const lay of FOLIO_LAYOUT) {
    const it = itemById.get(lay.id);
    spec.push({
      mark: "card",
      id: it.id,
      name: it.name,
      box: [lay.x, FOLIO_ROWS[lay.row], 268, 48],
      title: it.title,
      text: it.text,
      shape: "page",
      align: "left",
      tint: lay.tint,
      weight: 1.2,
      size: 12.5,
      ...(it.books && it.books.length ? { books: it.books } : {}),
      lens: it.lens_ids,
      hypothesis: it.hypothesis_ids,
      locator: it.locator,
      note: it.note,
      refs: src.refs(it.refs),
    });
  }

  // LAYER 8a: TIER I CUSTODY STEMS
  for (const lay of RELIC_LAYOUT) {
    const rel = itemById.get(lay.id);
    spec.push({
      mark: "link",
      from: lay.id,
      to: lay.dotId,
      bend: "straight",
      arrow: "end",
      tint: lay.tint === "ink" ? "gold" : lay.tint,
      weight: 1.3,
      ...(rel.books && rel.books.length ? { books: rel.books } : {}),
      lens: rel.lens_ids,
      hypothesis: rel.hypothesis_ids,
    });
  }

  // LAYER 8b-8f: ALL 21 CLICKABLE RELATIONAL LINKS
  for (const lk of group.structures.links) {
    const st = LINK_STYLE[lk.id];
    spec.push({
      mark: "link",
      id: lk.id,
      name: lk.name,
      from: lk.from_id,
      to: lk.to_id,
      ...(st.via ? { via: st.via } : {}),
      bend: st.bend,
      arrow: st.arrow,
      ...(st.line ? { line: st.line } : {}),
      tint: st.tint,
      weight: st.weight,
      ...(lk.label ? { label: lk.label } : {}),
      ...(st.side ? { side: st.side } : {}),
      ...(st.size ? { size: st.size } : {}),
      ...(lk.only_hypothesis_id ? { when: { hypothesis: lk.only_hypothesis_id, show: "only" } } : {}),
      ...(lk.books && lk.books.length ? { books: lk.books } : {}),
      lens: lk.lens_ids,
      hypothesis: lk.hypothesis_ids,
      locator: lk.locator,
      note: lk.note,
      refs: src.refs(lk.refs),
    });
  }

  // LAYER 9: SECTION HEADINGS & BOARD KEY
  sheet.headings.forEach(({ text }, idx) => {
    const lay = HEADING_LAYOUT[idx];
    spec.push({
      mark: "text",
      at: lay.at,
      text,
      style: lay.style,
      anchor: lay.anchor,
      ...(lay.tint ? { tint: lay.tint } : {}),
      size: lay.size,
    });
  });

  spec.push({
    mark: "key",
    at: [432, 64],
    columns: 2,
    width: 234,
    size: 12,
    items: sheet.key_entries.map(({ text }, idx) => ({
      text,
      ...KEY_ITEM_STYLES[idx],
    })),
  });

  return spec;
}

function buildOathsBoard(outBase) {
  const { group, sheet, buildSourceIndex } = loadWKSheet(SHEET_ID);
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const src = buildSourceIndex(sheet.sources);

  const spec = buildSpec(group, sheet, src);

  const hypotheses = sheet.scope.hypothesis_ids.map((hid) => {
    const h = group.byId.hypotheses.get(hid);
    return {
      id: h.id,
      label: h.label,
      group: h.group,
      default: h.default,
      locator: h.locator,
      note: h.note,
      refs: src.refs(h.refs),
    };
  });

  const presets = sheet.presets.map((p) => {
    return {
      id: p.id,
      label: p.label,
      lens: p.lens_id,
      hypothesis: p.hypothesis_id,
    };
  });

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: briefPath(group.manifest, sheet),
    subtitle: sheet.subtitle,
    cartouche: [218, 98],
    note: sheet.note,
    sources: src.list,
    hypotheses,
    dynamic: {
      lenses: group.structures.lenses,
      presets,
    },
    spec,
  };

  const regions = {};
  sheet.region_labels.forEach(({ label }, idx) => {
    regions[label] = REGION_BOX[idx];
  });
  const places = { regions };

  const mapDoc = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    layout: "dense",
    preview: [14, 14, 1372, 932],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json", "book-02.json"],
  };

  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const renderBoardBook = (volume) => {
    const bSrc = buildSourceIndex();
    const volTours = sheetTours(group, SHEET_ID, volume.work_id);
    const routes = volTours.map((tr) => {
      const visits = tr.stops.map((v) => {
        const place = cardById.get(v.item_id);
        if (!place) throw new Error(`Unknown oaths board item_id in route ${tr.name}: ${v.item_id}`);
        return {
          id: v.id,
          place,
          label: v.label,
          locator: v.locator,
          note: v.note,
          refs: bSrc.refs(v.refs),
        };
      });
      return {
        name: tr.name,
        ...(tr.major ? { major: true } : {}),
        ...(TOUR_TINT[tr.id] ? { tint: TOUR_TINT[tr.id] } : {}),
        time: tr.time,
        note: tr.note,
        refs: bSrc.refs(tr.refs),
        stops: visits.map((v) => v.place),
        visits,
      };
    });
    return {
      title: volume.title,
      unit: "book",
      sources: bSrc.list,
      routes,
    };
  };

  const [book01, book02] = group.manifest.volumes.map(renderBoardBook);

  tagSheet(group, SHEET_ID, { geography, places });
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
    `[oaths] wrote ${res.sheetId} -> ${res.dir} (${res.markCount} marks, ${res.claimCount} claims, ${res.sourceCount} sources)`,
  );
}

module.exports = { buildOathsBoard };
