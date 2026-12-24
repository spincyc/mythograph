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

// ---- the face of the set, shared by its seven sheets ----
// The book is a romance of knights, so the set is painted as such books were: lapis, leaf of
// gold, malachite, madder and bare vellum, and every figure bound with one line of ink. Four
// things keep their colour on all seven sheets. GREEN.able is Able's, on his shield and helm and
// on every road he takes, and nobody else has it. OPAL is the Tower of Glas and all fire of
// Muspel, COPPER the Fire Aelf, ICE the giants and the lowest world. A light that is an oath or
// a gift from above is GOLD.
const INK = "#221a1c";
const LAPIS = { night: "#131b3f", deep: "#1e3272", blue: "#2f56a6", mid: "#5583c4", sky: "#8fb6de", pale: "#c6dbec" };
const GOLD = { old: "#93691c", dark: "#bd8a26", leaf: "#e2b13a", light: "#f3d678", pale: "#faebb9" };
const GREEN = { night: "#10302a", deep: "#1f5140", moss: "#3b7350", leaf: "#6f9f5b", spring: "#b3cd76", able: "#23a455", ableDark: "#136b3b" };
const MADDER = { dark: "#5f1722", red: "#b3282d", rose: "#dd7d68", pale: "#f0b9a0" };
const OPAL = { black: "#2a0d14", ember: "#7d1a1c", crimson: "#cf3426", orange: "#ee7a2c", gold: "#f8c350", white: "#fff0c2" };
const COPPER = { deep: "#7c2416", skin: "#c14a26", light: "#e9824a" };
const ICE = { black: "#0e1526", deep: "#2a4560", blue: "#6d93ae", pale: "#b8d3dd", white: "#eef5f3" };
const VELLUM = { white: "#fbf4e1", page: "#f1e4c4", worn: "#d9c598", dun: "#a98f66", brown: "#6d5136", dark: "#3a2a22" };
const STEEL = { light: "#dbe2e4", mail: "#a3b0b8", dark: "#66747f" };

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
  INK,
  LAPIS,
  GOLD,
  GREEN,
  MADDER,
  OPAL,
  COPPER,
  ICE,
  VELLUM,
  STEEL,
};
