// Pure source-layer loader and deterministic IO helpers for the Coldfire 4-sheet renderers.
// All literary prose, citations, cast, geography, itineraries, chronology, and analytical
// structures live strictly in sources/coldfire/ and are loaded via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { writeJSON: writeKitJSON } = require("../../kit/write");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  placeTier,
  eventActors,
} = require("../../kit/source");

const GROUP = "coldfire";
const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");

function loadColdfireGroup() {
  return loadSourceGroup(GROUP);
}

function loadColdfireSheet(sheetId) {
  return loadSheetSource(GROUP, sheetId);
}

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

function validateCrossLinks(group, links) {
  if (!Array.isArray(links) || !links.length) return undefined;
  return links.map((lk) => {
    const evM = /^#coldfire-timeline\?event=([a-z0-9-]+)$/.exec(lk.hash);
    const phM = /^#coldfire-phase\?item=([a-z0-9-]+)$/.exec(lk.hash);
    if (evM && !group.byId.events.has(evM[1])) {
      throw new Error(`Unknown timeline event deep link: ${lk.hash}`);
    }
    if (phM && !group.byId.items.has(phM[1])) {
      throw new Error(`Unknown phase card deep link: ${lk.hash}`);
    }
    return { label: curly(lk.label), hash: lk.hash };
  });
}

module.exports = {
  GROUP,
  ROOT,
  DATA,
  loadColdfireGroup,
  loadColdfireSheet,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  placeTier,
  eventActors,
  validateCrossLinks,
  resolveSheetDir,
  writeJSON,
  writeCompactJSON,
  writeStage,
  curly,
};
