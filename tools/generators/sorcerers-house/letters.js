// Sheet 5: sorcerers-house-letters (Pure Visual Epistolary Board Renderer — diagram:board)
// Loads all 44 letters, donors, missing-donor gap, back matter, 5 split-testimony cards,
// 6 twin-swap clues, 16 semantic links, 3 hypotheses, 5 lenses, 6 presets, 4 curated tours,
// headings, legend items, and all 46 citations strictly from sources/sorcerers-house/
// via tools/kit/source.js. Holds ONLY sculpted SVG motifs, layout boxes, link elbows, and tints.
"use strict";

const path = require("node:path");
const { weigh } = require("../../kit/write");
const { correspondenceComb } = require("../../kit/board");
const { loadSheetSource, buildSourceIndex, scopeFilter, sheetTours, tagSheet } = require("../../kit/source");
const { GROUP_ID, writeJSON, writeStage, resolveSheetDir } = require("./common");

const SHEET_ID = "sorcerers-house-letters";
const r1 = (n) => Math.round(n * 10) / 10;

// Sender visual encoding (Mythograph named palette tints only; avoids "ink" on strokes/text for Ink style).
const SENDER_TINT = {
  B: "gold",
  S: "blue",
  M: "teal",
  O: "violet",
  D: "green",
  G: "orange",
  Q: "rose",
};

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

function diamondPath(cx, cy, rx, ry = rx) {
  return `M${r1(cx)} ${r1(cy - ry)} L${r1(cx + rx)} ${r1(cy)} L${r1(cx)} ${r1(cy + ry)} L${r1(cx - rx)} ${r1(cy)} Z`;
}

// ── Sculpted Vector Motifs (pure uppercase M, L, H, V, Q, C, Z paths) ───────
function forwardEnvelopePath() {
  return "M1310 285 H1360 V323 H1310 Z";
}
function forwardEnvelopeFoldPath() {
  return [
    "M1310 285 L1335 306 L1360 285",
    "M1313 288 L1335 303 L1357 288",
    "M1310 323 L1326 309",
    "M1360 323 L1344 309",
    "M1335 327 V343",
    "M1329 337 L1335 344 L1341 337",
  ].join(" ");
}

function folioBackSheetPath() {
  return "M328 574 L372 569 L384 579 L388 616 L334 622 Z";
}
function folioMidSheetPath() {
  return "M326 571 L368 571 L380 583 L380 620 L326 620 Z";
}
function folioTwinePath() {
  return [
    "M368 571 V583 H380",
    "M334 582 H361",
    "M334 589 H370",
    "M334 603 H370",
    "M334 611 H364",
    "M324 596 H382",
    "M353 570 V622",
    "M353 596 Q342 587 339 594 Q344 600 353 596",
    "M353 596 Q364 587 367 594 Q362 600 353 596",
    "M353 596 L345 607 M353 596 L361 607",
  ].join(" ");
}

function donorClaspPath() {
  return "M348 505 H356 V547 H348 Z";
}
function donorClaspCapsPath() {
  return "M345 505 H359 M345 547 H359 M352 501 V505 M352 547 V551";
}

function severedCordSolidEndsPath() {
  return [
    "M325 448 C325 442 334 442 334 448 C334 454 325 454 325 448 Z",
    "M334 448 H344",
    "M344 448 L348 442 M344 448 L349 448 M344 448 L348 454",
    "M364 448 L360 442 M364 448 L359 448 M364 448 L360 454",
    "M364 448 H374",
    "M393 443 L400 448 L393 453",
    "M354 440 L358 448 L354 456 L350 448 Z",
  ].join(" ");
}
function severedCordDashedSpanPath() {
  return "M318 448 H325 M374 448 H399";
}

function prismOuterPath() {
  return "M824 444 L886 588 L824 612 L768 588 Z";
}
function prismLeftLightFacetPath() {
  return "M824 444 L824 568 L768 588 Z";
}
function prismRightGlassFacetPath() {
  return "M824 444 L886 588 L824 568 Z";
}
function prismBaseFacetPath() {
  return "M768 588 L824 568 L886 588 L824 612 Z";
}
function prismCrystalGlintPath() {
  return [
    "M824 434 V441 M817 439 L821 443 M831 439 L827 443",
    "M807 492 L816 472",
    "M785 554 L795 536",
    "M824 444 V568",
  ].join(" ");
}
function prismIncomingBeamPath() {
  return "M710 528 H793 M782 522 L793 528 L782 534";
}

function envelopeOuterPath() {
  return "M522 690 H878 V880 H522 Z";
}
function envelopeLeftHalfWashPath() {
  return "M522 690 H700 V880 H522 Z";
}
function envelopeRightHalfWashPath() {
  return "M700 690 H878 V880 H700 Z";
}
function envelopeTopFlapPath() {
  return "M522 690 L700 750 L878 690 Z";
}
function envelopeInnerSeamsPath() {
  return [
    "M536 696 L700 743 L864 696",
    "M522 880 L546 854",
    "M878 880 L854 854",
    "M700 691 L698 701 L702 709 L700 714",
    "M700 764 L698 768 L700 771",
    "M700 854 L702 867 L700 880",
  ].join(" ");
}

function waxSealOuterPath(cx = 700, cy = 738, r = 24) {
  const lobes = 12;
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * Math.PI * 2 - Math.PI / 2;
    const am = ((i + 0.5) / lobes) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2 - Math.PI / 2;
    const rOuter = r + (i % 2 === 0 ? 2.6 : 0.9);
    const rDip = r - 2.0;
    const p0 = [r1(cx + Math.cos(a0) * rDip), r1(cy + Math.sin(a0) * rDip)];
    const pm = [r1(cx + Math.cos(am) * rOuter), r1(cy + Math.sin(am) * rOuter)];
    const p1 = [r1(cx + Math.cos(a1) * rDip), r1(cy + Math.sin(a1) * rDip)];
    if (i === 0) pts.push(`M${p0[0]} ${p0[1]}`);
    pts.push(`Q${pm[0]} ${pm[1]} ${p1[0]} ${p1[1]}`);
  }
  pts.push("Z");
  return pts.join(" ");
}

function waxSealFractureAndMonogramPath() {
  return [
    "M700 716 L698 727 L702 738 L698 749 L700 760",
    "M694 734 C692 731 686 732 686 738 C686 744 692 745 694 742 V738 H690",
    "M706 732 V744 M706 732 H711 C714 732 714 738 710 738 H706 M710 738 C715 738 715 744 711 744 H706",
  ].join(" ");
}

function foxSwordBodyPath() {
  return [
    "M556 904",
    "L563 899",
    "C568 896 575 898 576 902",
    "L580 900",
    "L624 899",
    "L627 890",
    "Q633 887 637 894",
    "L639 898",
    "L810 899",
    "Q828 900 844 904",
    "Q828 908 810 909",
    "L639 910",
    "L637 914",
    "Q633 921 627 918",
    "L624 909",
    "L580 908",
    "L576 906",
    "C575 910 568 912 563 909",
    "Z",
  ].join(" ");
}

function foxSwordBevelPath() {
  return [
    "M640 904 L644 899 L810 900 L840 904 Z",
    "M564 904 L568 901 L572 904 L568 907 Z",
  ].join(" ");
}

function foxSwordEngravingPath() {
  return [
    "M639 904 H838",
    "M648 902 H772 M648 906 H772",
    "M585 900 L591 908 M595 900 L601 908 M605 900 L611 908 M615 900 L621 908",
    "M591 900 L585 908 M601 900 L595 908 M611 900 L605 908 M621 900 L615 908",
    "M632 893 V915",
    "M768 894 Q779 888 788 893",
    "M798 893 Q811 887 823 894",
    "M768 914 Q779 920 788 915",
    "M798 915 Q811 921 823 914",
  ].join(" ");
}

// ── Visual Layout & Style Maps Keyed by Semantic ID ─────────────────────────
const BADGE_STYLE = {
  "surface-george":      { box: [920,  60, 142, 58], tint: "gold", when: { hypothesis: "surface-george", weight: 2.2 } },
  "bax-as-george":       { box: [1072, 60, 142, 58], tint: "rose", when: { hypothesis: "bax-as-george", tint: "red", weight: 2.2 } },
  "compiler-blindspots": { box: [1224, 60, 144, 58], tint: "blue", when: { hypothesis: "compiler-blindspots", tint: "red", weight: 2.2 } },
};

const CARD_STYLE = {
  // Tier II-Left (donors, missing gap, back matter)
  "donor-millie":     { box: [34,  420, 260, 56], shape: "page",  align: "left",   tint: "teal",   size: 11 },
  "donor-orizia":     { box: [34,  496, 260, 56], shape: "page",  align: "left",   tint: "violet", size: 11 },
  "donor-tina":       { box: [34,  572, 260, 56], shape: "page",  align: "left",   tint: "blue",   size: 11 },
  "gap-incoming":     { box: [408, 420, 270, 56], shape: "page",  align: "left",   tint: "red",    line: "dashed", weight: 1.4,  size: 11, when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 } },
  "u45-compiler":     { box: [408, 496, 270, 56], shape: "page",  align: "left",   tint: "blue",   line: "solid",  weight: 1.35, size: 11, when: { hypothesis: ["bax-as-george", "compiler-blindspots"], tint: "red", line: "dashed", weight: 2.2 } },
  "u46-names":        { box: [408, 572, 270, 56], shape: "page",  align: "left",   tint: "blue",   line: "dashed", size: 11, when: { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 } },
  // Tier II-Right (5 refracted split-testimony cards)
  "split-laptop":     { box: [958, 414, 408, 41], shape: "round", align: "left",   tint: "gold",   weight: 1.25, size: 11.5 },
  "split-friendless": { box: [958, 461, 408, 41], shape: "round", align: "left",   tint: "teal",   weight: 1.25, size: 11.5 },
  "split-arrest":     { box: [958, 508, 408, 41], shape: "round", align: "left",   tint: "orange", weight: 1.25, size: 11.5 },
  "split-lakeshore":  { box: [958, 555, 408, 41], shape: "round", align: "left",   tint: "red",    weight: 1.45, size: 11.5 },
  "split-vampire":    { box: [958, 602, 408, 41], shape: "round", align: "left",   tint: "violet", weight: 1.25, size: 11.5 },
  // Tier III (focal Letter 44 + 6 flanking twin-swap clues)
  "l44":              { box: [548, 772, 304, 80], shape: "page",  align: "middle", tint: "rose",   line: "double", weight: 1.85, size: 13, when: { hypothesis: "bax-as-george", tint: "red", line: "dashed", weight: 2.3 } },
  "swap-winkle":      { box: [34,  702, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
  "swap-voice":       { box: [34,  778, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
  "swap-sword":       { box: [34,  854, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
  "swap-martha":      { box: [952, 702, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
  "swap-resign":      { box: [952, 778, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
  "swap-locker":      { box: [952, 854, 414, 62], shape: "box",   align: "left",   tint: "rose",   line: "dashed", weight: 1.15, size: 11.5, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.0 } },
};

const LINK_STYLE = {
  "blnk-millie-compiler":   { via: [[308, 448], [308, 512]], bend: "elbow",    arrow: "end", tint: "teal",   line: "solid",  weight: 1.3 },
  "blnk-orizia-compiler":   {                                bend: "straight", arrow: "end", tint: "violet", line: "solid",  weight: 1.3 },
  "blnk-tina-compiler":     { via: [[308, 600], [308, 540]], bend: "elbow",    arrow: "end", tint: "blue",   line: "solid",  weight: 1.3 },
  "blnk-compiler-gap":      {                                bend: "straight", arrow: "end", tint: "red",    line: "dashed", weight: 1.35, when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 } },
  "blnk-compiler-names":    {                                bend: "straight", arrow: "end", tint: "blue",   line: "dotted", weight: 1.35, when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 } },
  "blnk-prism-laptop":      { fromPt: [847, 496], via: [[932, 434.5]], bend: "straight", arrow: "end", tint: "gold",   line: "solid", weight: 1.45 },
  "blnk-prism-friendless":  { fromPt: [854, 512], via: [[932, 481.5]], bend: "straight", arrow: "end", tint: "teal",   line: "solid", weight: 1.45 },
  "blnk-prism-arrest":      { fromPt: [860, 528], via: [[932, 528.5]], bend: "straight", arrow: "end", tint: "orange", line: "solid", weight: 1.45 },
  "blnk-prism-lakeshore":   { fromPt: [866, 544], via: [[932, 575.5]], bend: "straight", arrow: "end", tint: "red",    line: "solid", weight: 1.7 },
  "blnk-prism-vampire":     { fromPt: [873, 560], via: [[932, 622.5]], bend: "straight", arrow: "end", tint: "violet", line: "solid", weight: 1.45 },
  "blnk-swap-winkle":       { via: [[484, 733], [484, 788]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
  "blnk-swap-voice":        { via: [[496, 811]],             bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
  "blnk-swap-sword":        { via: [[484, 885], [484, 836]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
  "blnk-swap-martha":       { via: [[916, 733], [916, 788]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
  "blnk-swap-resign":       { via: [[904, 811]],             bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
  "blnk-swap-locker":       { via: [[916, 885], [916, 836]], bend: "elbow", arrow: "end", tint: "rose", line: "dashed", weight: 1.4, when: { hypothesis: "bax-as-george", tint: "red", line: "solid", weight: 2.1 } },
};

const KEY_STYLE = {
  "key-1": { tint: "gold" },
  "key-2": { tint: "blue" },
  "key-3": { tint: "teal" },
  "key-4": { tint: "violet" },
  "key-5": { tint: "green" },
  "key-6": { tint: "orange" },
  "key-7": { line: "dashed", tint: "red" },
  "key-8": { line: "double", tint: "rose" },
};

const HEADING_LAYOUT = {
  "hdr-1":  { at: [456,  40],  style: "heading", anchor: "start",  size: 11.5 },
  "hdr-2":  { at: [922,  40],  style: "heading", anchor: "start",  tint: "rose",   size: 11.5 },
  "hdr-3":  { at: [1144, 138], style: "caption", anchor: "middle", tint: "rose",   size: 11.5 },
  "hdr-4":  { at: [700,  176], style: "heading", anchor: "middle", tint: "gold",   size: 12 },
  "hdr-5":  { at: [1335, 357], style: "caption", anchor: "middle", tint: "rose",   size: 11 },
  "hdr-6":  { at: [670,  375], style: "caption", anchor: "middle", size: 11.5 },
  "hdr-7":  { at: [34,   396], style: "heading", anchor: "start",  tint: "blue",   size: 12 },
  "hdr-8":  { at: [356,  638], style: "caption", anchor: "middle", tint: "blue",   size: 11 },
  "hdr-9":  { at: [354,  476], style: "caption", anchor: "middle", tint: "red",    size: 11 },
  "hdr-10": { at: [706,  396], style: "heading", anchor: "start",  tint: "violet", size: 12 },
  "hdr-11": { at: [744,  513], style: "caption", anchor: "middle", tint: "gold",   size: 11 },
  "hdr-12": { at: [744,  547], style: "caption", anchor: "middle", tint: "violet", size: 11 },
  "hdr-13": { at: [824,  630], style: "caption", anchor: "middle", tint: "violet", size: 11 },
  "hdr-14": { at: [700,  672], style: "heading", anchor: "middle", tint: "rose",   size: 12 },
  "hdr-15": { at: [596,  756], style: "caption", anchor: "middle", tint: "orange", size: 11 },
  "hdr-16": { at: [804,  756], style: "caption", anchor: "middle", tint: "gold",   size: 11 },
};

const REGION_BOX = {
  "let-reg-1": [28,  164, 1344, 218],
  "let-reg-2": [28,  390, 658,  256],
  "let-reg-3": [700, 390, 672,  256],
  "let-reg-4": [28,  658, 1344, 274],
};

const TOUR_TINT = {
  "board-tour-01": "#9e7226",
  "board-tour-02": "#2b6c6a",
  "board-tour-03": "#9a2d22",
  "board-tour-04": "#8e3156",
};

function buildLetterCombItem(item, st) {
  const out = {
    id: item.id,
    name: item.name,
    title: item.title,
    text: item.text,
    shape: "page",
    tint: SENDER_TINT[item.ext.sender_code],
    line: item.ext.contested ? "double" : (item.ext.incoming ? "dashed" : "solid"),
    weight: item.ext.contested ? 1.8 : (item.ext.incoming ? 1.35 : 1.05),
    size: 11,
    locator: item.locator,
    note: item.note,
    refs: st.refs(item.refs),
    lens: item.lens_ids,
  };
  if (item.ext.contested) {
    out.when = { hypothesis: "bax-as-george", tint: "red", line: "dashed", weight: 2.2 };
  } else if (item.ext.seam) {
    out.when = { hypothesis: "compiler-blindspots", tint: "red", line: "dashed", weight: 2.2 };
  }
  return out;
}

function buildCombStems(items, box, cardHeight, gap) {
  const [x0, y0, w] = box;
  const n = items.length;
  const step = (w - gap * (n - 1)) / n;
  const cardW = Math.max(14, step);
  const spineY = r1(y0 + cardHeight + 18);
  const yBot = r1(y0 + cardHeight);
  const marks = [
    { mark: "shape", path: diamondPath(x0 - 4, spineY, 4.2, 4.2),     fill: "gold", tint: "gold", line: "solid", weight: 1.0, lens: ["all", "correspondence"] },
    { mark: "shape", path: diamondPath(x0 + w + 4, spineY, 4.2, 4.2), fill: "gold", tint: "gold", line: "solid", weight: 1.0, lens: ["all", "correspondence"] },
  ];

  const goldStemSegs = [];
  const goldBeads = [];
  const redCordSegs = [];
  const redNotchSegs = [];

  items.forEach((item, idx) => {
    const cx = r1(x0 + idx * (step + gap) + cardW / 2);
    if (item.ext.incoming) {
      redCordSegs.push(`M${cx} ${r1(yBot + 2)} V${r1(spineY - 5)}`);
      redNotchSegs.push(
        `M${r1(cx - 3.5)} ${r1(spineY - 5)} H${r1(cx + 3.5)}`,
        `M${r1(cx - 4.8)} ${r1(spineY + 1.5)} L${cx} ${r1(spineY + 6.5)} L${r1(cx + 4.8)} ${r1(spineY + 1.5)}`,
      );
    } else {
      goldStemSegs.push(`M${cx} ${r1(yBot + 1)} V${spineY}`);
      goldBeads.push(circlePath(cx, spineY, 2.5));
    }
  });

  if (goldStemSegs.length) {
    marks.push({ mark: "shape", path: goldStemSegs.join(" "), tint: "gold", line: "solid", weight: 1.15, lens: ["all", "correspondence"] });
  }
  if (goldBeads.length) {
    marks.push({ mark: "shape", path: goldBeads.join(" "), fill: "gold", tint: "gold", line: "solid", weight: 0.85, lens: ["all", "correspondence"] });
  }
  if (redCordSegs.length) {
    marks.push({
      mark: "shape", path: redCordSegs.join(" "), tint: "red", line: "dashed", weight: 1.4,
      lens: ["all", "correspondence", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.9 },
    });
  }
  if (redNotchSegs.length) {
    marks.push({
      mark: "shape", path: redNotchSegs.join(" "), tint: "red", line: "solid", weight: 1.6,
      lens: ["all", "correspondence", "provenance"],
      when: { hypothesis: "compiler-blindspots", tint: "red", weight: 2.1 },
    });
  }
  return marks;
}

function buildStyledCard(item, st) {
  const s = CARD_STYLE[item.id];
  if (!s) throw new Error(`Missing CARD_STYLE for board item ${item.id}`);
  return {
    mark: "card",
    id: item.id,
    name: item.name,
    box: s.box,
    title: item.title,
    text: item.text,
    shape: s.shape,
    align: s.align,
    tint: s.tint,
    ...(s.line ? { line: s.line } : {}),
    ...(s.weight !== undefined ? { weight: s.weight } : {}),
    size: s.size,
    locator: item.locator,
    note: item.note,
    refs: st.refs(item.refs),
    lens: item.lens_ids,
    ...(s.when ? { when: s.when } : {}),
  };
}

function buildLettersBoard(outBase) {
  const { group, sheet } = loadSheetSource(GROUP_ID, SHEET_ID);
  const struct = group.structures;
  const dir = resolveSheetDir(SHEET_ID, outBase);
  const st = buildSourceIndex(group, sheet.sources);

  const scopedItems = scopeFilter(struct.items, sheet.scope.item_ids);
  const itemById = new Map(scopedItems.map((it) => [it.id, it]));
  const letters = scopedItems.filter((it) => it.category === "letter").sort((a, b) => a.ext.letter_number - b.ext.letter_number);
  const spine1Letters = letters.slice(0, 22);
  const spine2Letters = letters.slice(22, 43);

  const spine1Box = [38, 190, 1324, 78];
  const spine2Box = [38, 282, 1264, 78];
  const combCardH = 54;
  const combGap = 5;

  const patchCombSpine = (marks) =>
    marks.map((m) => (m.mark === "rule" ? { ...m, tint: "gold", weight: 1.3, lens: ["all", "correspondence"] } : m));

  const spine1Marks = patchCombSpine(
    correspondenceComb({
      box: spine1Box,
      letters: spine1Letters.map((item) => buildLetterCombItem(item, st)),
      cardHeight: combCardH,
      gap: combGap,
      defaultTint: "gold",
      gapTint: "red",
    }),
  );

  const spine2Marks = patchCombSpine(
    correspondenceComb({
      box: spine2Box,
      letters: spine2Letters.map((item) => buildLetterCombItem(item, st)),
      cardHeight: combCardH,
      gap: combGap,
      defaultTint: "gold",
      gapTint: "red",
    }),
  );

  const spec = [];

  // Layer 1: Background divider rules & sculpted motifs
  spec.push(
    { mark: "rule", points: [[456, 48], [902, 48]], tint: "gold", line: "dotted", weight: 1.1 },
    { mark: "rule", points: [[920, 48], [1368, 48]], tint: "rose", line: "solid", weight: 1.1 },
    { mark: "rule", points: [[34, 172], [464, 172]], tint: "gold", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[936, 172], [1366, 172]], tint: "gold", line: "solid", weight: 1.0 },
    ...buildCombStems(spine1Letters, spine1Box, combCardH, combGap),
    ...buildCombStems(spine2Letters, spine2Box, combCardH, combGap),
    { mark: "shape", path: forwardEnvelopePath(), fill: "paper", tint: "rose", line: "solid", weight: 1.3, lens: ["all", "correspondence", "dispute"] },
    { mark: "shape", path: forwardEnvelopeFoldPath(), tint: "rose", line: "solid", weight: 1.0, lens: ["all", "correspondence", "dispute"] },
    { mark: "shape", path: circlePath(1335, 306, 4.4), fill: "red", tint: "rose", line: "solid", weight: 0.9, lens: ["all", "correspondence", "dispute"] },
    { mark: "rule", points: [[34, 404], [678, 404]], tint: "blue", line: "solid", weight: 1.0 },
    { mark: "shape", path: donorClaspPath(), fill: "gold", tint: "gold", line: "solid", weight: 1.0, lens: ["all", "provenance"] },
    { mark: "shape", path: donorClaspCapsPath(), tint: "gold", line: "solid", weight: 1.0, lens: ["all", "provenance"] },
    { mark: "shape", path: folioBackSheetPath(), fill: "gold", tint: "blue", line: "solid", weight: 0.95, lens: ["all", "provenance"] },
    { mark: "shape", path: folioMidSheetPath(), fill: "paper", tint: "blue", line: "solid", weight: 1.2, lens: ["all", "provenance"] },
    { mark: "shape", path: folioTwinePath(), tint: "blue", line: "solid", weight: 0.9, lens: ["all", "provenance"] },
    { mark: "shape", path: severedCordDashedSpanPath(), tint: "red", line: "dashed", weight: 1.35, lens: ["all", "provenance"], when: { hypothesis: "compiler-blindspots", tint: "red", line: "solid", weight: 1.85 } },
    { mark: "shape", path: severedCordSolidEndsPath(), tint: "red", line: "solid", weight: 1.25, lens: ["all", "provenance"], when: { hypothesis: "compiler-blindspots", tint: "red", weight: 1.85 } },
    { mark: "rule", points: [[706, 404], [1366, 404]], tint: "violet", line: "solid", weight: 1.0 },
    { mark: "shape", path: prismOuterPath(), fill: "violet", tint: "violet", line: "solid", weight: 1.5, lens: ["all", "splits"] },
    { mark: "shape", path: prismLeftLightFacetPath(), fill: "paper", tint: "violet", line: "solid", weight: 1.0, lens: ["all", "splits"] },
    { mark: "shape", path: prismRightGlassFacetPath(), fill: "violet", tint: "violet", line: "solid", weight: 0.9, lens: ["all", "splits"] },
    { mark: "shape", path: prismBaseFacetPath(), fill: "gold", tint: "violet", line: "solid", weight: 0.9, lens: ["all", "splits"] },
    { mark: "shape", path: prismCrystalGlintPath(), tint: "violet", line: "solid", weight: 0.85, lens: ["all", "splits"] },
    { mark: "shape", path: prismIncomingBeamPath(), tint: "gold", line: "solid", weight: 1.85, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L847 496", tint: "gold", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L854 512", tint: "teal", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L860 528", tint: "orange", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L866 544", tint: "red", line: "solid", weight: 1.5, lens: ["all", "splits"] },
    { mark: "shape", path: "M793 528 L873 560", tint: "violet", line: "solid", weight: 1.25, lens: ["all", "splits"] },
    { mark: "rule", points: [[34, 668], [442, 668]], tint: "rose", line: "solid", weight: 1.0 },
    { mark: "rule", points: [[958, 668], [1366, 668]], tint: "rose", line: "solid", weight: 1.0 },
    { mark: "shape", path: envelopeLeftHalfWashPath(), fill: "orange", tint: "rose", line: "none", lens: ["all", "dispute"] },
    { mark: "shape", path: envelopeRightHalfWashPath(), fill: "gold", tint: "rose", line: "none", lens: ["all", "dispute"] },
    { mark: "shape", path: envelopeOuterPath(), tint: "rose", line: "solid", weight: 1.55, lens: ["all", "dispute"], when: { hypothesis: "bax-as-george", tint: "red", weight: 2.1 } },
    { mark: "shape", path: envelopeTopFlapPath(), fill: "paper", tint: "rose", line: "solid", weight: 1.25, lens: ["all", "dispute"] },
    { mark: "shape", path: envelopeInnerSeamsPath(), tint: "rose", line: "dashed", weight: 0.95, lens: ["all", "dispute"] },
    { mark: "shape", path: waxSealOuterPath(700, 738, 24), fill: "red", tint: "rose", line: "solid", weight: 1.45, lens: ["all", "dispute"], when: { hypothesis: "bax-as-george", tint: "red", weight: 2.0 } },
    { mark: "shape", path: circlePath(700, 738, 18), fill: "paper", tint: "rose", line: "solid", weight: 1.05, lens: ["all", "dispute"] },
    { mark: "shape", path: circlePath(700, 738, 14.8), tint: "rose", line: "dotted", weight: 0.85, lens: ["all", "dispute"] },
    { mark: "shape", path: waxSealFractureAndMonogramPath(), tint: "red", line: "solid", weight: 1.35, lens: ["all", "dispute"] },
    { mark: "shape", path: foxSwordBodyPath(), fill: "gold", tint: "rose", line: "solid", weight: 1.35, lens: ["all", "dispute"] },
    { mark: "shape", path: foxSwordBevelPath(), fill: "paper", tint: "gold", line: "solid", weight: 0.8, lens: ["all", "dispute"] },
    { mark: "shape", path: foxSwordEngravingPath(), tint: "rose", line: "solid", weight: 0.85, lens: ["all", "dispute"] },
  );

  // Layer 2: Header reading-hypothesis display badges
  const scopedHyps = scopeFilter(struct.hypotheses, sheet.scope.hypothesis_ids);
  for (const h of scopedHyps) {
    const bs = BADGE_STYLE[h.id];
    spec.push({
      mark: "card",
      box: bs.box,
      title: sheet.wording.badge_titles[h.id],
      text: sheet.wording.badge_texts[h.id],
      shape: "box",
      tint: bs.tint,
      weight: 1.2,
      size: 12.5,
      when: bs.when,
    });
  }

  // Layer 3: Tier I — Correspondence comb cards (L01..L43)
  spec.push(...spine1Marks, ...spine2Marks);

  // Layers 4, 5, 6: Tier II-Left, Tier II-Right, Tier III cards
  const cardOrder = [
    "donor-millie", "donor-orizia", "donor-tina", "gap-incoming", "u45-compiler", "u46-names",
    "split-laptop", "split-friendless", "split-arrest", "split-lakeshore", "split-vampire",
    "l44", "swap-winkle", "swap-voice", "swap-sword", "swap-martha", "swap-resign", "swap-locker",
  ];
  for (const cid of cardOrder) {
    spec.push(buildStyledCard(itemById.get(cid), st));
  }

  // Layer 7: Directional links
  for (const lk of struct.links) {
    const ls = LINK_STYLE[lk.id];
    if (!ls) throw new Error(`Missing LINK_STYLE for ${lk.id}`);
    const mark = {
      mark: "link",
      from: ls.fromPt || lk.from_id,
      ...(ls.via && ls.fromPt ? { via: ls.via } : {}),
      to: lk.to_id,
      ...(ls.via && !ls.fromPt ? { via: ls.via } : {}),
      bend: ls.bend,
      arrow: ls.arrow,
      tint: ls.tint,
      line: ls.line,
      weight: ls.weight,
      lens: lk.lens_ids,
      ...(ls.when ? { when: ls.when } : {}),
    };
    spec.push(mark);
  }

  // Layer 8: Section headings, captions & open header key
  const hdrById = new Map(sheet.headings.map((h) => [h.id, h.text]));
  const pushHdr = (id) => {
    const hl = HEADING_LAYOUT[id];
    spec.push({
      mark: "text",
      at: hl.at,
      text: hdrById.get(id),
      style: hl.style,
      anchor: hl.anchor,
      ...(hl.tint ? { tint: hl.tint } : {}),
      size: hl.size,
    });
  };
  pushHdr("hdr-1");
  spec.push({
    mark: "key",
    at: [456, 58],
    columns: 2,
    width: 222,
    size: 11.5,
    items: sheet.key_entries.map((ki) => ({
      text: ki.text,
      ...(KEY_STYLE[ki.id].line ? { line: KEY_STYLE[ki.id].line } : {}),
      tint: KEY_STYLE[ki.id].tint,
    })),
  });
  for (let i = 2; i <= 16; i++) pushHdr(`hdr-${i}`);

  const geography = {
    chart: "diagram",
    archetype: "board",
    brief: sheet.brief,
    edition: sheet.edition_label,
    cartouche: [242, 96],
    subtitle: sheet.subtitle,
    note: sheet.note,
    sources: st.list,
    hypotheses: scopedHyps.map((h) => ({
      id: h.id,
      group: h.group,
      label: h.label,
      default: Boolean(h.default),
      locator: h.locator,
      refs: st.refs(h.refs),
      note: h.note,
    })),
    spec,
    dynamic: {
      defaultMode: sheet.default_mode,
      modes: scopedHyps.map((h) => ({
        id: h.id,
        label: h.label,
        note: sheet.wording.reading_notes[h.id],
      })),
      lenses: struct.lenses,
      presets: sheet.presets.map((p) => ({
        id: p.id,
        label: p.label,
        lens: p.lens_id,
        ...(p.mode ? { mode: p.mode } : {}),
        ...(p.hypothesis_id ? { hypothesis: p.hypothesis_id } : {}),
        focusId: p.focus_id,
        note: p.note,
      })),
      clickAction: sheet.click_action,
    },
  };

  const places = {
    settlements: {},
    titles: {},
    regions: Object.fromEntries(sheet.region_labels.map((reg) => [reg.label, REGION_BOX[reg.id]])),
  };

  const cardById = new Map(spec.filter((m) => m.id && m.name).map((m) => [m.id, m.name]));
  const bSrc = buildSourceIndex(group);
  const routes = sheetTours(group, SHEET_ID).map((tour) => {
    const visits = tour.stops.map((v) => {
      const place = cardById.get(v.item_id);
      if (!place) throw new Error(`Unknown letters board cardId in route ${tour.name}: ${v.item_id}`);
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
      name: tour.name,
      ...(tour.major ? { major: true } : {}),
      ...(TOUR_TINT[tour.id] ? { tint: TOUR_TINT[tour.id] } : {}),
      time: tour.time,
      note: tour.note,
      refs: bSrc.refs(tour.refs),
      stops: visits.map((v) => v.place),
      visits,
    };
  });

  const book = {
    title: sheet.title,
    series: sheet.title,
    limits: sheet.books[0].limits,
    sources: bSrc.list,
    routes,
  };

  const map = {
    version: 1,
    id: SHEET_ID,
    name: sheet.name,
    title: sheet.title,
    author: sheet.author,
    category: sheet.category,
    companion: sheet.companion,
    layout: "dense",
    preview: [22, 22, 1356, 916],
    geography: "geography.json",
    places: "places.json",
    books: ["book-01.json"],
  };

  const emittedIds = new Set(spec.filter((m) => m.id).map((m) => m.id));
  const expectedIds = sheet.scope.item_ids;
  const missing = expectedIds.filter((id) => !emittedIds.has(id));
  const extra = [...emittedIds].filter((id) => !expectedIds.includes(id));
  if (missing.length || extra.length) {
    throw new Error(`Canonical letterItems mismatch: missing=[${missing}] extra=[${extra}]`);
  }

  tagSheet(group, SHEET_ID, { geography, places });
  writeJSON(path.join(dir, "map.json"), map);
  writeJSON(path.join(dir, "geography.json"), geography);
  writeJSON(path.join(dir, "places.json"), places);
  writeJSON(path.join(dir, "book-01.json"), book);
  writeStage(dir, "live");

  return weigh(path.join(dir, "map.json"));
}

if (require.main === module) {
  const res = buildLettersBoard(process.argv[2]);
  console.log(`sorcerers-house-letters: ${Math.round(res.bytes / 1024)} KiB / ${res.limit / 1024} KiB`);
}

module.exports = { buildLettersBoard };
