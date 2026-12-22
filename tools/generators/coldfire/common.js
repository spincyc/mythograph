// Shared Track B DAW Books citations, canonical deep-link IDs, and deterministic IO helpers
// for the clean-slate Cold-Room *The Coldfire Trilogy & Prequels* 4-sheet generator.
// Derived strictly from the 170-unit cold-room primary-text extraction across all five volumes.
"use strict";

const fs = require("fs");
const path = require("path");
const { writeJSON: writeKitJSON } = require("../../kit/write");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/annals.md#coldfire";
const TITLE = "The Coldfire Trilogy";
const AUTHOR = "C. S. Friedman";
const CATEGORY = "Fantasy";
const COMPANION = "coldfire";

const EXPECTED_BOOKS = [
  "Nightborn: Coldfire Rising",
  "Dominion",
  "Black Sun Rising",
  "When True Night Falls",
  "Crown of Shadows",
];

const ED_B1 = (u) => `C. S. Friedman, Black Sun Rising (DAW Books, 1991), ${u}`;
const ED_B2 = (u) => `C. S. Friedman, When True Night Falls (DAW Books, 1993), ${u}`;
const ED_B3 = (u) => `C. S. Friedman, Crown of Shadows (DAW Books, 1995), ${u}`;
const ED_NB = (u) => `C. S. Friedman, Nightborn: Coldfire Rising (DAW Books, 2023), ${u}`;
const ED_DOM = (u) => `C. S. Friedman, Dominion, in Nightborn: Coldfire Rising (DAW Books, 2023), ${u}`;

const pad2 = (n) => String(n).padStart(2, "0");

// Complete 170-unit primary-text Track B citations across all five volumes.
const CITE = {
  B1_PRO: ED_B1("Prologue"),
  B1_EPI: ED_B1("Epilogue"),
  B2_PRO: ED_B2("Prologue"),
  B2_EPI: ED_B2("Epilogue"),
  B3_PRO: ED_B3("Prologue"),
  NB_EPI: ED_NB("Epilogue (Year 2)"),
  DOM: ED_DOM("Year 613"),
};

for (let i = 1; i <= 46; i++) CITE[`B1_${pad2(i)}`] = ED_B1(`Ch. ${i}`);
for (let i = 1; i <= 49; i++) CITE[`B2_${pad2(i)}`] = ED_B2(`Ch. ${i}`);
for (let i = 1; i <= 45; i++) CITE[`B3_${pad2(i)}`] = ED_B3(`Ch. ${i}`);
for (let i = 1; i <= 23; i++) CITE[`NB_${pad2(i)}`] = ED_NB(`Ch. ${i}`);

// Canonical cross-sheet IDs shared across all 4 sheets (reconciled in Stage 5 with external contracts).
const IDS = {
  sheets: {
    land: "coldfire",
    genealogy: "coldfire-genealogy",
    phase: "coldfire-phase",
    timeline: "coldfire-timeline",
  },
  // Reconciled timeline event IDs preserving all Wave 14/21 & cross-test witnesses
  events: [
    "cf-halos",
    "cf-landing",
    "cf-true-night",
    "cf-fae-named",
    "cf-casca-sacrifice",
    "cf-angie-ward",
    "cf-leo-sacrifice",
    "cf-proto-rakh",
    "cf-pravida-41",
    "cf-rakh-131",
    "cf-schism",
    "cf-merentha-sacrifice",
    "cf-karril-contact",
    "cf-east-colony",
    "cf-third-exp",
    "cf-dominion-amoril",
    "cf-dominion-faith",
    "cf-forest-crusade",
    "cf-war-846",
    "cf-lema-built",
    "cf-breach-1047",
    "cf-mordreth-1183",
    "cf-merentha-massacre",
    "cf-bsr-jaggonath",
    "cf-bsr-shoppe",
    "cf-bsr-forest-keep",
    "cf-bsr-achron-camp",
    "cf-senzei",
    "cf-bsr-lema-fall",
    "cf-bsr-faraday-sail",
    "cf-wtnf-mercia",
    "cf-wtnf-terata",
    "cf-wtnf-esperanova",
    "cf-hesseth",
    "cf-wtnf-prince-bound",
    "cf-wtnf-toshida-compact",
    "cf-cos-faraday-return",
    "cf-cos-andrys-riots",
    "cf-cos-tarrant-hell",
    "cf-cos-flight-north",
    "cf-mount-shaitan",
    "cf-cos-keep-fall",
    "cf-cos-lethe-seal",
    "cf-cos-merentha-wedding",
    "cf-riven-born",
    "cf-cos-black-ridge-dawn",
  ],
  nodes: [
    "leon-case",
    "julian-case",
    "ian-casca",
    "angela-carmelo",
    "annalise-perez",
    "danika-lin",
    "pravida-rakhi",
    "sky-rachkovsky",
    "gerald-tarrant",
    "almea-tarrant",
    "tory-alix",
    "eric-tarrant",
    "samiel-tarrant",
    "andrys-tarrant",
    "narilka-lessing",
    "riven-forrest",
    "black-ridge-stranger",
    "amoril",
    "patriarch-jaxom",
    "damien-vryce",
    "ciani-faraday",
    "senzei-reese",
    "faith",
    "lio-rozca",
    "rasya-maradez",
    "hesseth",
    "katassah",
    "pierced-one",
    "andir-toshida",
    "matria-mercia",
    "leman-kierstaad",
    "miranda-kierstaad",
    "jenseny-kierstaad",
    "impostor-kierstaad",
    "master-lema",
    "iso-rashi",
    "the-unnamed",
    "mother-iezu",
    "calesta",
    "karril",
    "saris",
  ],
  phaseCards: [
    "fae-solar",
    "fae-earth",
    "fae-tidal",
    "fae-dark",
    "phase-1-responsive",
    "phase-2-sacrifice",
    "phase-3-self-sacrifice",
    "work-landing-blast",
    "work-gate-blood",
    "work-merentha-pact",
    "work-dominion-canopy",
    "work-shoppe-block",
    "work-soft-tide",
    "work-shaitan-binding",
    "work-lethe-seal",
    "work-identity-loophole",
    "seam-census",
    "seam-iezu-origin",
  ],
};

function resolveSheetDir(sheetId, outBase) {
  return outBase ? path.join(path.resolve(outBase), sheetId) : path.join(DATA, sheetId);
}

const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const writeCompactJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  writeKitJSON(p, data);
};

const writeStage = (dir, stage = "live") => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
};

const curly = (s) =>
  String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

function sourceTable() {
  const list = [];
  const index = new Map();
  const add = (src) => {
    if (!index.has(src)) {
      index.set(src, list.length);
      list.push(src);
    }
    return index.get(src);
  };
  const refs = (items) => {
    const out = [];
    const seen = new Set();
    for (const s of items || []) {
      const idx = add(s);
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(idx);
      }
    }
    return out;
  };
  return { list, add, refs };
}

module.exports = {
  ROOT,
  DATA,
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  COMPANION,
  EXPECTED_BOOKS,
  CITE,
  IDS,
  resolveSheetDir,
  writeJSON,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
};
