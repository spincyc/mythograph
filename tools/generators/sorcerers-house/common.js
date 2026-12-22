// Shared source-layer loader and IO helpers for the pure visual renderers of
// *The Sorcerer's House* 5-sheet suite. All literary facts, citations, names,
// notes, locators, entities, places, itineraries, chronology, and board items
// live strictly in sources/sorcerers-house/ and are loaded via tools/kit/source.js.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const {
  loadSourceGroup,
  loadSheetSource,
  buildSourceIndex,
  resolveCitations,
  scopeFilter,
} = require("../../kit/source");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP_ID = "sorcerers-house";

let cachedGroup = null;
function getSourceGroup() {
  if (!cachedGroup) cachedGroup = loadSourceGroup(GROUP_ID);
  return cachedGroup;
}

function getSheetSource(sheetId) {
  return loadSheetSource(getSourceGroup(), sheetId);
}

const writeJSON = (p, data) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + "\n", "utf8");
};

const writeStage = (dir, stage = "live") => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
};

function resolveSheetDir(sheetId, outBase) {
  return path.join(outBase || DATA, sheetId);
}

module.exports = {
  ROOT,
  DATA,
  GROUP_ID,
  getSourceGroup,
  getSheetSource,
  buildSourceIndex,
  resolveCitations,
  scopeFilter,
  writeJSON,
  writeStage,
  resolveSheetDir,
};
