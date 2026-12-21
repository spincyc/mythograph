// Shared Track B citations, canonical deep-link IDs, and deterministic IO helpers
// for the cold-room *The Wizard Knight* 5-sheet generator.
// Derived strictly from the 113-unit cold-room primary-text extraction
// (Gene Wolfe, The Wizard Knight: The Knight & The Wizard, Tor Essentials omnibus, 2020; ISBN 978-1-250-23744-6).
"use strict";

const fs = require("fs");
const path = require("path");
const { writeJSON: writeKitJSON } = require("../../kit/write");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/memory.md#wizard-knight";
const TITLE = "The Wizard Knight";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Fantasy";
const COMPANION = "wizard-knight";

const ED_K = (unit) => `Gene Wolfe, The Knight (Tor Essentials omnibus, 2020), ${unit}`;
const ED_W = (unit) => `Gene Wolfe, The Wizard (Tor Essentials omnibus, 2020), ${unit}`;

// Exact 113-unit primary-text Track B citations (71 The Knight + 42 The Wizard).
const CITE = {
  // Volume: the-knight (71 units)
  K_EPI: ED_K("Epigraph"),
  K_GLOSS: ED_K("Glossary (Significant Names)"),
  K01: ED_K("Chapter 1, “Dear Ben”"),
  K02: ED_K("Chapter 2, “The Ruined Town”"),
  K03: ED_K("Chapter 3, “Spiny Orange”"),
  K04: ED_K("Chapter 4, “Sir Ravd”"),
  K05: ED_K("Chapter 5, “Terrible Eyes”"),
  K06: ED_K("Chapter 6, “Seeing Something”"),
  K07: ED_K("Chapter 7, “Disiri”"),
  K08: ED_K("Chapter 8, “Ulfa and Toug”"),
  K09: ED_K("Chapter 9, “A Wizard Knight”"),
  K10: ED_K("Chapter 10, “Frost”"),
  K11: ED_K("Chapter 11, “Gylf”"),
  K12: ED_K("Chapter 12, “Old Man Toug”"),
  K13: ED_K("Chapter 13, “Caesura”"),
  K14: ED_K("Chapter 14, “The Broken Sword”"),
  K15: ED_K("Chapter 15, “Pouk”"),
  K16: ED_K("Chapter 16, “The Western Trader”"),
  K17: ED_K("Chapter 17, “At Anchor”"),
  K18: ED_K("Chapter 18, “Alone”"),
  K19: ED_K("Chapter 19, “The Cable Tier”"),
  K20: ED_K("Chapter 20, “Sword Breaker”"),
  K21: ED_K("Chapter 21, “Seeing Them”"),
  K22: ED_K("Chapter 22, “Garsecg”"),
  K23: ED_K("Chapter 23, “On the Stair”"),
  K24: ED_K("Chapter 24, “Sunshine”"),
  K25: ED_K("Chapter 25, “The First Item”"),
  K26: ED_K("Chapter 26, “The Second Item, and the Third”"),
  K27: ED_K("Chapter 27, “Kulili”"),
  K28: ED_K("Chapter 28, “Three Years”"),
  K29: ED_K("Chapter 29, “My Bet”"),
  K30: ED_K("Chapter 30, “The Mountain of Fire”"),
  K31: ED_K("Chapter 31, “Back to Sea”"),
  K32: ED_K("Chapter 32, “The Marshal’s Tower”"),
  K33: ED_K("Chapter 33, “Drink Drink”"),
  K34: ED_K("Chapter 34, “Being a Knight”"),
  K35: ED_K("Chapter 35, “There Was Ogres”"),
  K36: ED_K("Chapter 36, “The Dollop and Scallop”"),
  K37: ED_K("Chapter 37, “A Green Knight”"),
  K38: ED_K("Chapter 38, “The Wind in the Chimney”"),
  K39: ED_K("Chapter 39, “Magic in the Air”"),
  K40: ED_K("Chapter 40, “A Citizen of Cellars”"),
  K41: ED_K("Chapter 41, “Org”"),
  K42: ED_K("Chapter 42, “I Am a Hero”"),
  K43: ED_K("Chapter 43, “The War Way”"),
  K44: ED_K("Chapter 44, “Michael”"),
  K45: ED_K("Chapter 45, “The Cottage in the Forest”"),
  K46: ED_K("Chapter 46, “Mani”"),
  K47: ED_K("Chapter 47, “Good Master Crol”"),
  K48: ED_K("Chapter 48, “Too Much Honor”"),
  K49: ED_K("Chapter 49, “The Sons of the Angrborn”"),
  K50: ED_K("Chapter 50, “Who Told My Daughter?”"),
  K51: ED_K("Chapter 51, “Archery”"),
  K52: ED_K("Chapter 52, “To Pouk”"),
  K53: ED_K("Chapter 53, “Boons”"),
  K54: ED_K("Chapter 54, “Idnn”"),
  K55: ED_K("Chapter 55, “Sword and Shield”"),
  K56: ED_K("Chapter 56, “Ashes in the Pass”"),
  K57: ED_K("Chapter 57, “Garvaon’s Boon”"),
  K58: ED_K("Chapter 58, “Back to the Ashes”"),
  K59: ED_K("Chapter 59, “In Jotunland”"),
  K60: ED_K("Chapter 60, “What Did You See?”"),
  K61: ED_K("Chapter 61, “All of You Must Fight”"),
  K62: ED_K("Chapter 62, “After the Raiders”"),
  K63: ED_K("Chapter 63, “The Plain of Jotunland”"),
  K64: ED_K("Chapter 64, “A Blind Man with a White Beard”"),
  K65: ED_K("Chapter 65, “I’ll Free You”"),
  K66: ED_K("Chapter 66, “Which Am I?”"),
  K67: ED_K("Chapter 67, “You Lose Track”"),
  K68: ED_K("Chapter 68, “In the Grotto of the Griffin”"),
  K69: ED_K("Chapter 69, “Grengarm”"),
  // Volume: the-wizard (42 units)
  W_EPI: ED_W("Epigraph"),
  W_GLOSS: ED_W("Glossary (Significant Names)"),
  W01: ED_W("Chapter 1, “I’m a Knight”"),
  W02: ED_W("Chapter 2, “Is Dad Da Cad?”"),
  W03: ED_W("Chapter 3, “A Green Knight from Skai”"),
  W04: ED_W("Chapter 4, “Toug’s Miracle”"),
  W05: ED_W("Chapter 5, “Confidences”"),
  W06: ED_W("Chapter 6, “Utgard”"),
  W07: ED_W("Chapter 7, “Hela and Heimir”"),
  W08: ED_W("Chapter 8, “Mani’s Owners”"),
  W09: ED_W("Chapter 9, “The First Knight”"),
  W10: ED_W("Chapter 10, “Oaths and Ill Mews”"),
  W11: ED_W("Chapter 11, “The Second Knight”"),
  W12: ED_W("Chapter 12, “By Combat”"),
  W13: ED_W("Chapter 13, “The Third Knight”"),
  W14: ED_W("Chapter 14, “Utgard and the Plain”"),
  W15: ED_W("Chapter 15, “Giant’s Blood”"),
  W16: ED_W("Chapter 16, “Into Danger”"),
  W17: ED_W("Chapter 17, “Tools”"),
  W18: ED_W("Chapter 18, “Night”"),
  W19: ED_W("Chapter 19, “Toug’s Boon”"),
  W20: ED_W("Chapter 20, “That Was King Gilling”"),
  W21: ED_W("Chapter 21, “A Bargain with Thiazi”"),
  W22: ED_W("Chapter 22, “Lost Loves”"),
  W23: ED_W("Chapter 23, “The Battle of Utgard”"),
  W24: ED_W("Chapter 24, “A Ride After Supper”"),
  W25: ED_W("Chapter 25, “Lost”"),
  W26: ED_W("Chapter 26, “Sea Dragons”"),
  W27: ED_W("Chapter 27, “Redhall”"),
  W28: ED_W("Chapter 28, “Morcaine and More Magic”"),
  W29: ED_W("Chapter 29, “Lord Escan”"),
  W30: ED_W("Chapter 30, “Morcaine’s Summons”"),
  W31: ED_W("Chapter 31, “A Snack with Lord Escan”"),
  W32: ED_W("Chapter 32, “Trial by Arms”"),
  W33: ED_W("Chapter 33, “Under Thortower”"),
  W34: ED_W("Chapter 34, “My New Sword”"),
  W35: ED_W("Chapter 35, “Down”"),
  W36: ED_W("Chapter 36, “The Fight Before the Gate”"),
  W37: ED_W("Chapter 37, “Five Fates and Three Wishes”"),
  W38: ED_W("Chapter 38, “Dragon Soldiers”"),
  W39: ED_W("Chapter 39, “It Thirsts”"),
  W40: ED_W("Chapter 40, “The River Battle”"),
};

// Shared canonical deep-link ID registry across all 5 cold-room sheets.
const IDS = {
  sheets: {
    land: "wizard-knight-mythgarthr",
    worlds: "wizard-knight-worlds",
    genealogy: "wizard-knight-genealogy",
    timeline: "wizard-knight-timeline",
    oaths: "wizard-knight-oaths",
  },
  events: [
    "wk-k-glossary",
    "wk-k-crossing",
    "wk-k-bluestone",
    "wk-k-berthold",
    "wk-k-ravd-glennidam",
    "wk-k-disiri-manhood",
    "wk-k-accolade",
    "wk-k-disira-frost",
    "wk-k-gylf-trade",
    "wk-k-caesura-cave",
    "wk-k-pouk-trader",
    "wk-k-pirate-mace",
    "wk-k-leap-aelfrice",
    "wk-k-glas-stair",
    "wk-k-setr-sun",
    "wk-k-kulili-abyss",
    "wk-k-three-years",
    "wk-k-muspel",
    "wk-k-one-year",
    "wk-k-sheerwall-blood",
    "wk-k-marder-fealty",
    "wk-k-nytir-green",
    "wk-k-org-uns",
    "wk-k-war-way",
    "wk-k-michael-pool",
    "wk-k-mani",
    "wk-k-beel-mice",
    "wk-k-archery-cliff",
    "wk-k-idnn-boon",
    "wk-k-pass-raid",
    "wk-k-jotunland-chase",
    "wk-k-gerda-berthold",
    "wk-k-eterne-grotto",
    "wk-k-grengarm-skai",
    "wk-w-glossary",
    "wk-w-20yr-skai",
    "wk-w-toug-svon",
    "wk-w-able-returns",
    "wk-w-toug-miracle",
    "wk-w-utgard-split",
    "wk-w-leort-woddet",
    "wk-w-utgard-combat",
    "wk-w-marder-pass",
    "wk-w-jotunhome-logi",
    "wk-w-glennidam-flight",
    "wk-w-tougs-boon",
    "wk-w-gilling-dies",
    "wk-w-lost-love",
    "wk-w-battle-utgard",
    "wk-w-sea-dragons",
    "wk-w-redhall-helm",
    "wk-w-escan-morcaine",
    "wk-w-trial-arms",
    "wk-w-dungeon-sword",
    "wk-w-down-niflheim",
    "wk-w-redhall-gate",
    "wk-w-five-fates",
    "wk-w-dragon-soldiers",
    "wk-w-sword-swap",
    "wk-w-river-battle",
    "wk-letter",
  ],
  nodes: [
    "most_high_god",
    "michael",
    "parka",
    "valfather",
    "frigg",
    "thunor",
    "sif",
    "the_lady",
    "lothur",
    "alvit",
    "gylf",
    "cloud",
    "ymir",
    "bergelmir",
    "angr",
    "angrboda",
    "king_gilling",
    "lord_thiazi",
    "schildstarr",
    "thrym",
    "bymir",
    "hymir",
    "hyndle",
    "logi",
    "pholsung",
    "uthor",
    "muspel_dragon",
    "setr_garsecg",
    "morcaine",
    "arnthor",
    "gaynor",
    "lord_beel",
    "idnn",
    "baron_obr",
    "svon",
    "berthold_black",
    "mag",
    "bold_berthold",
    "lost_able",
    "able_art",
    "ben",
    "gerda",
    "heimir",
    "hela",
    "kulili",
    "disiri",
    "weland",
    "baki",
    "uri",
    "grengarm",
    "most_low_god",
    "old_man_toug",
    "ulfa",
    "toug",
    "pouk",
    "nukara",
    "duns",
    "uns",
    "galene",
    "org",
    "leifr",
    "lis",
    "lynnet",
    "vil",
    "etela",
    "escan",
    "wiliga",
    "payn",
    "marder",
    "garvaon",
    "volla",
    "woddet",
    "leort",
    "ravd",
    "wistan",
    "huld",
    "mani",
    "black_caan",
    "smiler",
  ],
  oathItems: [
    "relic-eterne",
    "relic-sixth-fate",
    "relic-swordbreaker",
    "relic-bowstring",
    "relic-helm",
    "relic-battlemaid",
    "relic-cloud",
    "relic-bow",
    "oath-disiri",
    "oath-kulili",
    "oath-marder",
    "oath-garvaon",
    "oath-alvit",
    "oath-valfather",
    "oath-baki-skai",
    "oath-thiazi",
    "blood-baki-able",
    "blood-toug-baki",
    "blood-baki-svon",
    "blood-art-disiri",
    "helm-disiri",
    "helm-gylf",
    "helm-org",
    "helm-uri-baki",
    "helm-valfather",
    "helm-berthold-ben",
    "hyp-changeling",
    "hyp-dead-drakoritter",
    "hyp-garsecg-setr",
    "hyp-gilling-murder",
    "claim-escan-double",
    "claim-glossaries",
    "claim-pov-slips",
    "claim-open-endings",
  ],
};

const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const writeCompactJSON = (p, data) => {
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
    if (!src) throw new Error("Empty citation passed to sourceTable()");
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

function resolveSheetDir(sheetId, outBase) {
  return path.join(outBase || DATA, sheetId);
}

module.exports = {
  ROOT,
  DATA,
  BRIEF,
  TITLE,
  AUTHOR,
  CATEGORY,
  COMPANION,
  CITE,
  IDS,
  writeJSON,
  writeCompactJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
};
