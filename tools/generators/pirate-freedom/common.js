// Shared IO, source-layer loader, and typography helpers for Pirate Freedom pure visual renderers.
// All literary prose, citations, cast, geography, itineraries, chronology, and board clues live
// canonically under sources/pirate-freedom/ and are read exclusively via tools/kit/source.js.
"use strict";

const fs = require("fs");
const path = require("path");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  legNames,
  placeTier,
  eventActors,
} = require("../../kit/source");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "pirate-freedom";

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
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");

const resolveSheetDir = (sheetId, outBase) => path.join(outBase || DATA, sheetId);

function loadPirateFreedomSheet(sheetId) {
  return loadSheetSource(GROUP, sheetId);
}

module.exports = {
  ROOT,
  DATA,
  GROUP,
  loadSourceGroup,
  loadSheetSource,
  loadPirateFreedomSheet,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  legNames,
  placeTier,
  eventActors,
  resolveSheetDir,
  readJSON,
  writeJSON,
  writeStage,
  curly,
};
