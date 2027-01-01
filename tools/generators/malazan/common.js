// Shared canonical non-visual source loader and deterministic IO helpers
// for the Malazan 12-sheet pure visual renderer suite (Tier 1 -> Tier 4, standard: 3).
// All literary facts load strictly from sources/malazan/ via tools/kit/source.js.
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
  outBase,
} = require("../../kit/source");

const ROOT = path.resolve(__dirname, "../../..");
const DATA = path.join(ROOT, "data");
const GROUP = "malazan";

let _cachedGroup = null;
function getGroup() {
  if (!_cachedGroup) _cachedGroup = loadSourceGroup(GROUP);
  return _cachedGroup;
}

function getSheet(sheetId) {
  return loadSheetSource(GROUP, sheetId);
}

function resolveSheetDir(sheetId, outDir) {
  return outDir ? path.join(path.resolve(outDir), sheetId) : path.join(DATA, sheetId);
}

const TEXT_KEYS = new Set([
  "note", "label", "name", "title", "basis", "uncertainty", "travel",
  "limits", "text", "break", "heading", "shortLabel", "sublabel", "date", "time", "subtitle",
]);

function curly(s) {
  return String(s || "")
    .replace(/(^|[\s(\[—–-])'/g, "$1‘")
    .replace(/'/g, "’")
    .replace(/(^|[\s(\[—–-])"/g, "$1“")
    .replace(/"/g, "”");
}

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

const ARC_SERIES = {
  kharkanas: "The Kharkanas Trilogy",
  ascendancy: "Path to Ascendancy",
  fallen: "Malazan Book of the Fallen",
  empire: "Novels of the Malazan Empire",
  necromancers: "Bauchelain and Korbal Broach",
  witness: "The Tales of Witness",
};

let _seriesByTitle = null;
function seriesForTitle(title) {
  if (!_seriesByTitle) {
    _seriesByTitle = new Map();
    for (const v of (getGroup().manifest.volumes || [])) {
      if (v.title && ARC_SERIES[v.arc_id]) {
        _seriesByTitle.set(curly(v.title), ARC_SERIES[v.arc_id]);
      }
    }
  }
  return _seriesByTitle.get(curly(title));
}

function normalizeBookMeta(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return data;
  if (!Array.isArray(data.routes) || typeof data.title !== "string") return data;
  const canonicalSeries = seriesForTitle(data.title);
  if (!canonicalSeries) return data;
  return { ...data, series: canonicalSeries, unit: data.unit || "book" };
}

function writeJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(curlyTree(normalizeBookMeta(data)), null, 2) + "\n", "utf8");
}

function writeCompactJSON(p, data) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  writeKitJSON(p, curlyTree(normalizeBookMeta(data)));
}

function writeStage(dir, stage = "live") {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "STAGE"), stage + "\n", "utf8");
}

// Build child -> parent map from geography.json within_id pointers for side-by-side reader map sync.
function buildPlaceParents(groupData) {
  const parents = {};
  for (const p of (groupData.geography && groupData.geography.places) || []) {
    if (p.id && p.within_id && p.within_id !== p.id) {
      parents[p.id] = p.within_id;
    }
  }
  return parents;
}

// Return all available volumes (excluding unavailable 0-unit volumes) in story_order or publication order.
function availableVolumes(groupData, by = "order") {
  return (groupData.manifest.volumes || [])
    .filter((v) => v.locator_mode !== "unavailable" && v.units && v.units.length)
    .slice()
    .sort((a, b) => (a[by] ?? a.order) - (b[by] ?? b.order));
}

// Collect all descendant place_ids (including rootId) under a root place_id via within_id.
function descendantPlaces(groupData, rootIds) {
  const roots = Array.isArray(rootIds) ? rootIds : [rootIds];
  const children = new Map();
  for (const p of (groupData.geography && groupData.geography.places) || []) {
    if (!p.within_id) continue;
    if (!children.has(p.within_id)) children.set(p.within_id, []);
    children.get(p.within_id).push(p.id);
  }
  const seen = new Set(roots);
  const queue = [...roots];
  while (queue.length) {
    const cur = queue.pop();
    for (const ch of children.get(cur) || []) {
      if (!seen.has(ch)) {
        seen.add(ch);
        queue.push(ch);
      }
    }
  }
  return seen;
}

// Climb within_id chain from pid until hitting one of targetSet (or null).
function climbTo(groupData, pid, targetSet) {
  const visited = new Set();
  let cur = pid;
  while (cur && !visited.has(cur)) {
    if (targetSet.has(cur)) return cur;
    visited.add(cur);
    const rec = groupData.byId.places.get(cur);
    cur = rec && rec.within_id;
  }
  return null;
}

// A traveller can stop at a place even when no bearing fixes its position.
// Keep the coordinates and zoom threshold. The map draws an estimate mark.
function showEstimates(sheet, places) {
  const unresolved = new Set(sheet.scope.estimate_place_ids);
  for (const [name, id] of Object.entries(places.ids)) {
    if (!unresolved.has(id)) continue;
    const mark = places.settlements[name] || places.details[name];
    if (!mark) continue;
    const [x, y, minZoom] = Array.isArray(mark) ? mark : [...mark.at, mark.minZoom ?? 1];
    (places.estimates ??= {})[name] = { at: [x, y], minZoom };
    delete places.settlements[name];
    delete places.details[name];
    unresolved.delete(id);
  }
  if (unresolved.size) throw Error("Missing estimated places: " + [...unresolved].join(", "));
}

module.exports = {
  showEstimates,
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
  outBase,
  writeJSON,
  writeCompactJSON,
  writeStage,
  curly,
  curlyTree,
  shortLabel,
  shortNote,
  buildPlaceParents,
  availableVolumes,
  descendantPlaces,
  climbTo,
};
