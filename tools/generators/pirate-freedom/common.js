// The four Pirate Freedom views share one source group.
"use strict";

const fs = require("fs");
const path = require("path");
const {
  loadSourceGroup,
  loadSheetSource,
  scopeFilter,
  sheetBooks,
  sheetTours,
  legNames,
} = require("../../kit/source");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "pirate-freedom";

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
  GROUP,
  loadSourceGroup,
  loadPirateFreedomSheet,
  scopeFilter,
  sheetBooks,
  sheetTours,
  legNames,
  resolveSheetDir,
  writeStage,
  curly,
};
