// Shared canonical non-visual source loader and deterministic IO helpers
// for the clean-slate Cold-Room *The Solar Cycle* 6-sheet pure visual renderer suite.
// All literary prose, entities, places, itineraries, chronology, epistemic structures,
// and Track B Tor Books citations load strictly from `sources/solar-cycle/` via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { writeJSON: writeKitJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  eventActors,
  legNames,
} = require("../../kit/source");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "solar-cycle";

let _cachedGroup = null;
function getGroup() {
  if (!_cachedGroup) _cachedGroup = loadSourceGroup(GROUP);
  return _cachedGroup;
}

function getSheet(sheetId) {
  return loadSheetSource(GROUP, sheetId);
}

function resolveSheetDir(sheetId, outBase) {
  return outBase ? path.join(path.resolve(outBase), sheetId) : path.join(DATA, sheetId);
}

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle",
]);

function curlyTree(v) {
  if (Array.isArray(v)) return v.map(curlyTree);
  if (v && typeof v === "object") {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      out[k] = typeof val === "string" && TEXT_KEYS.has(k) ? curly(val) : curlyTree(val);
    }
    return out;
  }
  return v;
}

function shortLabel(s, maxWords = 7) {
  const words = String(s || "").trim().split(/\s+/);
  if (words.length <= maxWords) return s;
  return words.slice(0, maxWords).join(" ").replace(/[,;:\s]+$/, "");
}

function shortNote(s, maxWords = 44) {
  const text = String(s || "").trim();
  const words = text.split(/\s+/);
  if (words.length <= maxWords) return text;
  const sentences = text.split(/(?<=[.!?])\s+/);
  let out = "";
  for (const sent of sentences) {
    const cand = out ? `${out} ${sent}` : sent;
    if (cand.split(/\s+/).length <= maxWords) out = cand;
    else break;
  }
  if (out) return out;
  return words.slice(0, maxWords).join(" ").replace(/[,;:\s]+$/, "") + ".";
}

function writeJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(curlyTree(data), null, 2) + "\n", "utf8");
}

function writeCompactJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  writeKitJSON(p, curlyTree(data));
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

function sourceIndex(groupData, seedIds) {
  return buildSourceIndex(groupData, seedIds);
}

module.exports = {
  ROOT,
  DATA,
  GROUP,
  getGroup,
  getSheet,
  resolveSheetDir,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  eventActors,
  legNames,
  sourceIndex,
  writeJSON,
  writeCompactJSON,
  writeStage,
  curly,
  curlyTree,
  shortLabel,
  shortNote,
};
