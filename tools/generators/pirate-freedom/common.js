// Shared Track B citations, helpers, and IO for the cold-room Pirate Freedom generator.
// Derived strictly from the 36-unit cold-room full-text crawl (Tor Books, 2007 first edition, ISBN 978-0-7653-1878-7).
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");

const BRIEF = "docs/briefs/memory.md#pirate-freedom";
const TITLE = "Pirate Freedom";
const AUTHOR = "Gene Wolfe";
const CATEGORY = "Literary & historical";

const ED = (unit) => `Gene Wolfe, Pirate Freedom (Tor Books, 2007), ${unit}`;

const CITE = {
  PREFACE: ED("Preface"),
  CH01: ED("Ch. 1, “The Monastery”"),
  CH02: ED("Ch. 2, “The Santa Charita”"),
  CH03: ED("Ch. 3, “Veracruz”"),
  CH04: ED("Ch. 4, “Spain”"),
  CH05: ED("Ch. 5, “Pirates!”"),
  CH06: ED("Ch. 6, “Captain Chris”"),
  CH07: ED("Ch. 7, “The Windward”"),
  CH08: ED("Ch. 8, “How I Became a Buccaneer”"),
  CH09: ED("Ch. 9, “How I Became a Pirate”"),
  CH10: ED("Ch. 10, “He Was a Woman”"),
  CH11: ED("Ch. 11, “The Island and the Auction”"),
  CH12: ED("Ch. 12, “Our First Capture”"),
  CH13: ED("Ch. 13, “Escape, Murder, and Reunion”"),
  CH14: ED("Ch. 14, “Thousands of Miles”"),
  CH15: ED("Ch. 15, “A Woman Hiding”"),
  CH16: ED("Ch. 16, “The Accursed Galley”"),
  CH17: ED("Ch. 17, “God Has Punished Me”"),
  CH18: ED("Ch. 18, “This Horrible Ship”"),
  CH19: ED("Ch. 19, “Novia, Estrellita, and Some Others”"),
  CH20: ED("Ch. 20, “The Voice of God and the Santa Lucía”"),
  CH21: ED("Ch. 21, “Good-bye, Old Buddy”"),
  CH22: ED("Ch. 22, “The Vincente”"),
  CH23: ED("Ch. 23, “Jaime”"),
  CH24: ED("Ch. 24, “Our Pirate Fleet”"),
  CH25: ED("Ch. 25, “The March to Portobello”"),
  CH26: ED("Ch. 26, “Portobello and Santa Maria”"),
  CH27: ED("Ch. 27, “Novia in Council”"),
  CH28: ED("Ch. 28, “Maracaibo”"),
  CH29: ED("Ch. 29, “Hoodahs”"),
  CH30: ED("Ch. 30, “Our Attack”"),
  CH31: ED("Ch. 31, “To the Pacific”"),
  CH32: ED("Ch. 32, “The Sea Fight”"),
  CH33: ED("Ch. 33, “Gold!”"),
  CH34: ED("Ch. 34, “Afterward”"),
  GLOSSARY: ED("Glossary"),
  // Secondary scholarship strictly restricted to explicit contested critical hypotheses
  URTH_5248: "https://urth.darkrealm.vip/thread/urth/5248",
  GOODBYE_OLD_BUDDY: "https://www.wolfewiki.com/pmwiki/pmwiki.php?n=PirateFreedom.GoodbyeOldBuddy",
  CONTASTORIE: "https://ilcontastorie.net/2021/02/10/pirate-freedom-un-mix-di-salgari-e-joyce/",
  CROOKALL: "https://mbc1955.wordpress.com/2019/01/16/a-lycanthrope-in-wolfes-clothing-gene-wolfes-pirate-freedom/",
  // Natural Earth public-domain coastlines & populated places
  NE_LAND: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/",
  NE_PLACES: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/",
};

const readJSON = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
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
    .replace(/Magdalena/g, "Magdelena")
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
  CITE,
  readJSON,
  writeJSON,
  writeStage,
  curly,
  sourceTable,
};
