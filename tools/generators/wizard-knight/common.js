// Pure source-loader bridge and deterministic IO helpers for the 5-sheet
// *The Wizard Knight* pure visual renderers.
// All literary facts, names, notes, locators, entities, places, routes, events,
// custody chains, hypotheses, and Track B citations live in sources/wizard-knight/.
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
  eventActors,
} = require("../../kit/source");
const { writeJSON: writeKitJSON } = require("../../kit/write");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "wizard-knight";

let cachedGroup = null;

function loadWKGroup() {
  if (!cachedGroup) cachedGroup = loadSourceGroup(GROUP);
  return cachedGroup;
}

function loadWKSheet(sheetId) {
  return loadSheetSource(loadWKGroup(), sheetId);
}

function briefPath(manifest, sheet) {
  return `docs/briefs/${manifest.subject}.md#${sheet.brief}`;
}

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

function resolveSheetDir(sheetId, outBase) {
  return path.join(outBase || DATA, sheetId);
}

module.exports = {
  ROOT,
  DATA,
  GROUP,
  loadWKGroup,
  loadWKSheet,
  briefPath,
  buildSourceIndex,
  scopeFilter,
  sheetBooks,
  sheetTours,
  eventActors,
  writeJSON,
  writeCompactJSON,
  writeStage,
  resolveSheetDir,
};
