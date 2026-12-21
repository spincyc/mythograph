// Shared Track B citations, canonical deep-link IDs, and IO helpers for the cold-room
// *The Sorcerer's House* 5-sheet generator.
// Derived strictly from the 46-unit cold-room primary-text extraction
// (Gene Wolfe, The Sorcerer's House, Tor Books, 2010, ISBN 978-0-7653-2458-0, pp. 9–302).
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/memory.md#sorcerers-house";
const TITLE = "The Sorcerer’s House";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Fantasy";

const ED = (unit) => `Gene Wolfe, The Sorcerer’s House (Tor Books, 2010), ${unit}`;

// Exact 46-unit primary-text Track B citations (curly quotes, zero exclamation marks in prose).
const CITE = {
  L01: ED("Letter 1, “Your Old Cellmate”"),
  L02: ED("Letter 2, “Your Brother”"),
  L03: ED("Letter 3, “From One Big House to Another”"),
  L04: ED("Letter 4, “Fisherman’s Luck”"),
  L05: ED("Letter 5, “So Many Shades of Black”"),
  L06: ED("Letter 6, “Fresh Air”"),
  L07: ED("Letter 7, “Bax Takes a Beating”"),
  L08: ED("Letter 8, “The Good Boy”"),
  L09: ED("Letter 9, “Sorcery”"),
  L10: ED("Letter 10, “Tough Question”"),
  L11: ED("Letter 11, “Of Various Women”"),
  L12: ED("Letter 12, “A Big Deal in Prospect”"),
  L13: ED("Letter 13, “Mouthpiece”"),
  L14: ED("Letter 14, “Is It a Ghost?”"),
  L15: ED("Letter 15, “Women”"),
  L16: ED("Letter 16, “Be Careful”"),
  L17: ED("Letter 17, “A Tramp”"),
  L18: ED("Letter 18, “Lupine”"),
  L19: ED("Letter 19, “The Professional”"),
  L20: ED("Letter 20, “A Very Strange House”"),
  L21: ED("Letter 21, “Who Was He?”"),
  L22: ED("Letter 22, “Silver Bullets”"),
  L23: ED("Letter 23, “Silver Bullets” (second)"),
  L24: ED("Letter 24, “Never Trust”"),
  L25: ED("Letter 25, “The Hitchhiker”"),
  L26: ED("Letter 26, “Bax Investigates”"),
  L27: ED("Letter 27, “Remember the Pistols?”"),
  L28: ED("Letter 28, “Cherchez la Femme”"),
  L29: ED("Letter 29, “Help Is on the Way”"),
  L30: ED("Letter 30, “Freedom”"),
  L31: ED("Letter 31, “Get Out—and Got Out”"),
  L32: ED("Letter 32, “A Request”"),
  L33: ED("Letter 33, “On the Home Front”"),
  L34: ED("Letter 34, “Fox and Wolf”"),
  L35: ED("Letter 35, “The Duelist”"),
  L36: ED("Letter 36, “Wherever You Are”"),
  L37: ED("Letter 37, “The Challenge”"),
  L38: ED("Letter 38, “Manjushri”"),
  L39: ED("Letter 39, “Be Cool”"),
  L40: ED("Letter 40, “Dear John”"),
  L41: ED("Letter 41, “The Riverman”"),
  L42: ED("Letter 42, “A Terrible Mistake”"),
  L43: ED("Letter 43, “Final Report”"),
  L44: ED("Letter 44, “Home”"),
  COMPILER: ED("Compiler’s Note"),
  NAMES: ED("Significant Names"),
};

// Shared canonical deep-link ID registry across all 5 sheets (verified by lint-canon.js).
const IDS = {
  sheets: {
    house: "sorcerers-house",
    valley: "sorcerers-house-medicine-man",
    genealogy: "sorcerers-house-genealogy",
    timeline: "sorcerers-house-timeline",
    letters: "sorcerers-house-letters",
  },
  events: [
    "sh-murray-twins",
    "sh-martha-elopes",
    "sh-ambrosius-murder",
    "sh-nicholas-house-vacated",
    "sh-orphanage-twins",
    "sh-skotos-strip-assembled",
    "sh-skotos-funeral",
    "sh-bax-prison",
    "sh-iron-mike-greek",
    "sh-riverman-arrival",
    "sh-squat-deed",
    "sh-triannulus-fish",
    "sh-lakeshore-winkle",
    "sh-shell-sept",
    "sh-ieuan-beating",
    "sh-emlyn-parley",
    "sh-helical-coins",
    "sh-star-paxton",
    "sh-cathy-hardaway",
    "sh-garage-limousine",
    "sh-millie-tapes",
    "sh-evict-nick",
    "sh-strip-lupine",
    "sh-forest-portal",
    "sh-will-arrest",
    "sh-warped-lakeshore",
    "sh-return-splits",
    "sh-garden-zwart",
    "sh-cellar-nicholas",
    "sh-millie-photo",
    "sh-geas-motherhood",
    "sh-duel-prep",
    "sh-george-challenge",
    "sh-manjushri-spire",
    "sh-riverman-battle",
    "sh-nicholas-capture",
    "sh-letter44-home",
    "sh-bax-dead",
    "sh-george-vanished",
    "sh-compiler-note",
  ],
  nodes: [
    "murray_parents",
    "thelma_naber",
    "martha_murrey",
    "zwart_black",
    "ambrosius",
    "goldwurm",
    "mama",
    "bax_dunn",
    "george_dunn",
    "millie_dunn",
    "emlyn_black",
    "ieuan_black",
    "lupine",
    "winkle_winker",
    "toby",
    "nicholas_butler",
    "quorn",
    "rivermen",
    "doris_griffin",
    "ted_griffin",
    "jim_hardaway",
    "jake_jacobs",
    "urban_trelawny",
    "orizia_pogach",
    "cathy_ruth",
    "ray_finn",
    "biddy_finn",
    "kate_finn",
    "dominick_perrotta",
    "sheldon_hawes",
    "tina_kojac",
    "ben_ramsey",
    "les_nilsen",
    "joe_mechanic",
    "dick_quist",
    "mutazz",
    "kiki",
    "mary_king",
    "star_paxton",
    "manjushri",
    "musashi",
    "compiler",
  ],
  letterItems: [
    ...Array.from({ length: 44 }, (_, i) => `l${String(i + 1).padStart(2, "0")}`),
    "u45-compiler",
    "u46-names",
    "donor-millie",
    "donor-orizia",
    "donor-tina",
    "gap-incoming",
    "split-laptop",
    "split-friendless",
    "split-lakeshore",
    "split-arrest",
    "split-vampire",
    "swap-winkle",
    "swap-sword",
    "swap-voice",
    "swap-resign",
    "swap-martha",
    "swap-locker",
  ],
};

const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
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
  CITE,
  IDS,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
  resolveSheetDir,
};
