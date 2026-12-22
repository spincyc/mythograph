// Canonical loader and non-visual guard for Mythograph's sources/<group>/ layer.
// Pure visual renderers (tools/generators/<group>/*.js) read semantic facts only
// through this module; visual layout, coordinates, SVG paths, and styling stay
// strictly inside renderers.
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.resolve(__dirname, "../..");
const SOURCES_DIR = path.join(REPO_ROOT, "sources");

const DOMAIN_FILES = Object.freeze([
  "manifest.json",
  "citations.json",
  "entities.json",
  "geography.json",
  "itineraries.json",
  "chronology.json",
  "structures.json",
]);

const FORBIDDEN_VISUAL_KEY_CATEGORIES = Object.freeze({
  coordinates_and_geometry: Object.freeze([
    "at", "box", "x", "y", "x0", "x1", "y0", "y1",
    "xLeft", "xRight", "yTop", "yBottom",
    "w", "h", "width", "height", "left", "right", "top", "bottom",
    "r", "radius", "via", "points", "offset", "angle", "anchors",
  ]),
  svg_paths_and_curves: Object.freeze([
    "d", "path", "curve", "bend", "viewBox", "svg",
  ]),
  cartographic_and_elevation_layers: Object.freeze([
    "coast", "lakes", "forests", "deserts", "marshes",
    "rivers", "ridges", "hills", "roads", "blocks",
    "structures", "lines", "clouds", "vessels", "objects",
    "strata", "ships", "horizon", "scale",
  ]),
  plate_chrome_and_framing: Object.freeze([
    "vignettes", "panels", "bands", "cartouche", "compass",
    "preview", "layout", "styles", "axis", "axisId",
    "ticks", "secondaryTicks", "levels", "allLevels",
    "busY", "cell", "gap", "flip",
  ]),
  color_ink_and_typography: Object.freeze([
    "color", "tint", "fill", "stroke", "weight", "dash",
    "solid", "dotted", "hatch", "size", "font", "fontSize",
    "fontFamily", "opacity", "alpha", "fillOpacity",
    "strokeWidth", "strokeDasharray", "shape", "badge",
    "mark", "arrow", "align",
  ]),
  zoom_theme_and_projection: Object.freeze([
    "minZoom", "symbolScale", "preferDark", "night", "survey",
    "polar", "side", "bridge", "crossRow", "pinLabel", "labelAt",
    "channel", "shortLabel", "orderSegment", "segment", "breakGap",
    "topChannelHeight", "bottomChannelHeight", "logKnee",
    "breakAfter", "onFocus",
  ]),
});

const FORBIDDEN_VISUAL_KEYS = new Set(
  Object.values(FORBIDDEN_VISUAL_KEY_CATEGORIES).flat(),
);

const REAL_GEO_ALLOWED_KEYS = new Set([
  "lat", "lon", "basis", "precision", "note", "locator", "refs",
]);

// Matches inline SVG path command strings such as "M 10 20 L 30 40 Z" or "M0,0C10,20 30,40 50,60".
const SVG_PATH_STRING_RE = /^\s*[Mm]\s*-?\d+(?:\.\d+)?[\s,]+-?\d+(?:\.\d+)?(?:\s*[MLHVQCSATZmlhvqcsatz](?:\s*-?\d+(?:\.\d+)?(?:[\s,]+-?\d+(?:\.\d+)?)*)?)+$/;
const SVG_TAG_RE = /<(?:svg|path|polygon|polyline|circle|rect|ellipse|g)\b/i;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const CSS_FUNC_COLOR_RE = /^(?:rgba?|hsla?)\(\s*\d/i;

function readJSON(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    throw new Error(`Cannot read source JSON ${file}: ${err.message}`);
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${file}: ${err.message}`);
  }
}

function validateRealGeo(value, loc, fileLabel, out) {
  if (value === null || value === undefined) return;
  if (typeof value !== "object" || Array.isArray(value)) {
    out.push(`${fileLabel}: ${loc} must be an object { lat, lon } for real Earth coordinates`);
    return;
  }
  if (typeof value.lat !== "number" || !Number.isFinite(value.lat) || value.lat < -90 || value.lat > 90) {
    out.push(`${fileLabel}: ${loc}.lat must be a finite Earth latitude in [-90, 90]`);
  }
  if (typeof value.lon !== "number" || !Number.isFinite(value.lon) || value.lon < -180 || value.lon > 180) {
    out.push(`${fileLabel}: ${loc}.lon must be a finite Earth longitude in [-180, 180]`);
  }
  for (const key of Object.keys(value)) {
    if (FORBIDDEN_VISUAL_KEYS.has(key)) {
      out.push(`${fileLabel}: ${loc}.${key} uses forbidden visual key "${key}"`);
    } else if (!REAL_GEO_ALLOWED_KEYS.has(key)) {
      out.push(`${fileLabel}: ${loc}.${key} is not an allowed real_geo field (allowed: ${[...REAL_GEO_ALLOWED_KEYS].join(", ")})`);
    }
  }
}

/**
 * Recursively scans a parsed JSON tree and returns all non-visual violations.
 * Never throws; returns [] when clean.
 */
function findVisualViolations(value, fileLabel = "<source>") {
  const out = [];
  const visit = (node, loc, parentKey) => {
    if (node === null || node === undefined) return;
    if (typeof node === "string") {
      if (SVG_PATH_STRING_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains an inline SVG path string (${JSON.stringify(node.slice(0, 48))})`);
      }
      if (SVG_TAG_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains inline SVG markup`);
      }
      if (parentKey !== "hash" && parentKey !== "target_hash" && HEX_COLOR_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains a literal hex color value (${JSON.stringify(node)})`);
      }
      if (CSS_FUNC_COLOR_RE.test(node)) {
        out.push(`${fileLabel}: ${loc} contains a literal CSS color value (${JSON.stringify(node)})`);
      }
      return;
    }
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        visit(node[i], `${loc}[${i}]`, parentKey);
      }
      return;
    }
    if (typeof node === "object") {
      for (const [key, val] of Object.entries(node)) {
        const nextLoc = loc ? `${loc}.${key}` : key;
        if (FORBIDDEN_VISUAL_KEYS.has(key)) {
          out.push(`${fileLabel}: ${nextLoc} uses forbidden visual key "${key}"`);
        }
        if (key === "real_geo") {
          validateRealGeo(val, nextLoc, fileLabel, out);
          // Still inspect allowed metadata strings inside real_geo (e.g. note/basis) for SVG/color leaks.
          if (val && typeof val === "object" && !Array.isArray(val)) {
            for (const [rk, rv] of Object.entries(val)) {
              if (rk !== "lat" && rk !== "lon") visit(rv, `${nextLoc}.${rk}`, rk);
            }
          }
          continue;
        }
        visit(val, nextLoc, key);
      }
    }
  };
  visit(value, "$", null);
  return out;
}

/**
 * Fail-closed recursive guard rejecting every forbidden visual key, inline SVG
 * path string, inline SVG markup, CSS color literal, and non-Earth real_geo.
 */
function validateNonVisualTree(value, fileLabel = "<source>") {
  const violations = findVisualViolations(value, fileLabel);
  if (violations.length) {
    throw new Error(
      `Non-visual source violation in ${fileLabel} (${violations.length}):\n  - ${violations.join("\n  - ")}`,
    );
  }
  return value;
}

function getSourcesRoot(options = {}) {
  return options.sourcesDir ? path.resolve(options.sourcesDir) : SOURCES_DIR;
}

function loadRegistry(options = {}) {
  const root = getSourcesRoot(options);
  const file = options.registryPath ? path.resolve(options.registryPath) : path.join(root, "registry.json");
  const reg = readJSON(file);
  if (!reg || typeof reg !== "object" || Array.isArray(reg)) {
    throw new Error(`Registry ${file} must be a JSON object`);
  }
  if (reg.version !== 1) {
    throw new Error(`Registry ${file} must have version: 1`);
  }
  if (!reg.groups || typeof reg.groups !== "object" || Array.isArray(reg.groups)) {
    throw new Error(`Registry ${file} must define a "groups" object`);
  }
  return reg;
}

function indexById(list) {
  const map = new Map();
  if (!Array.isArray(list)) return map;
  for (const item of list) {
    if (item && typeof item === "object" && typeof item.id === "string" && item.id) {
      map.set(item.id, item);
    }
  }
  return map;
}

function sheetIdOf(entry) {
  if (typeof entry === "string") return entry;
  if (entry && typeof entry === "object" && typeof entry.sheet_id === "string") return entry.sheet_id;
  return null;
}

function loadSourceGroup(group, options = {}) {
  if (typeof group !== "string" || !/^[a-z][a-z0-9-]*$/.test(group)) {
    throw new Error(`Invalid source group ID: ${JSON.stringify(group)}`);
  }
  const root = getSourcesRoot(options);
  const dir = path.join(root, group);
  if (!fs.existsSync(dir)) {
    throw new Error(`Source group directory does not exist: ${dir}`);
  }

  const loaded = {};
  for (const filename of DOMAIN_FILES) {
    const file = path.join(dir, filename);
    const label = path.posix.join("sources", group, filename);
    const doc = readJSON(file);
    validateNonVisualTree(doc, label);
    loaded[filename.slice(0, -5)] = doc;
  }

  const sheets = Object.create(null);
  const manifestSheets = Array.isArray(loaded.manifest.sheets) ? loaded.manifest.sheets : [];
  for (const entry of manifestSheets) {
    const sheetId = sheetIdOf(entry);
    if (!sheetId) {
      throw new Error(`sources/${group}/manifest.json contains a sheet entry without sheet_id`);
    }
    const rel = typeof entry === "object" && typeof entry.file === "string"
      ? entry.file
      : path.posix.join("sheets", `${sheetId}.json`);
    const file = path.join(dir, rel);
    const label = path.posix.join("sources", group, rel);
    const doc = readJSON(file);
    validateNonVisualTree(doc, label);
    sheets[sheetId] = doc;
  }

  const placeByName = new Map();
  for (const place of loaded.geography.places || []) {
    if (!place || typeof place !== "object") continue;
    if (typeof place.name === "string" && place.name) placeByName.set(place.name, place);
    for (const alias of place.aliases || []) {
      if (typeof alias === "string" && alias && !placeByName.has(alias)) placeByName.set(alias, place);
    }
  }

  const entityByName = new Map();
  for (const entity of loaded.entities.entities || []) {
    if (!entity || typeof entity !== "object") continue;
    if (typeof entity.name === "string" && entity.name) entityByName.set(entity.name, entity);
    for (const alias of entity.aliases || []) {
      if (typeof alias === "string" && alias && !entityByName.has(alias)) entityByName.set(alias, entity);
    }
  }

  return {
    group,
    dir,
    ...loaded,
    sheets,
    placeByName,
    entityByName,
    byId: {
      houses: indexById(loaded.entities.houses),
      entities: indexById(loaded.entities.entities),
      unions: indexById(loaded.entities.unions),
      relationships: indexById(loaded.entities.relationships),
      theaters: indexById(loaded.geography.theaters),
      places: indexById(loaded.geography.places),
      connections: indexById(loaded.geography.connections),
      regions: indexById(loaded.geography.regions_of_interest),
      eras: indexById(loaded.chronology.eras),
      tracks: indexById(loaded.chronology.tracks),
      spans: indexById(loaded.chronology.spans),
      events: indexById(loaded.chronology.events),
      custody_chains: indexById(loaded.structures.custody_chains),
      epistemic_threads: indexById(loaded.structures.epistemic_threads),
      hypotheses: indexById(loaded.structures.hypotheses),
      systems_and_motifs: indexById(loaded.structures.systems_and_motifs),
      items: indexById(loaded.structures.items),
      presets: indexById(loaded.structures.presets),
    },
  };
}

function getCitationMap(groupData) {
  if (!groupData || typeof groupData !== "object") {
    throw new Error("Expected group data or citations map");
  }
  if (groupData.citations && typeof groupData.citations.sources === "object") {
    return groupData.citations.sources;
  }
  if (groupData.sources && typeof groupData.sources === "object" && !Array.isArray(groupData.sources)) {
    return groupData.sources;
  }
  throw new Error(`Missing citations.sources map in group "${groupData.group || "<unknown>"}"`);
}

function resolveCitations(groupData, refIds) {
  const catalog = getCitationMap(groupData);
  if (!Array.isArray(refIds)) {
    throw new Error("resolveCitations expects an array of citation IDs");
  }
  const seen = new Set();
  const out = [];
  for (const id of refIds) {
    if (typeof id !== "string" || !(id in catalog)) {
      throw new Error(`Unknown citation ID ${JSON.stringify(id)} in group "${groupData.group || "<unknown>"}"`);
    }
    if (!seen.has(id)) {
      seen.add(id);
      out.push(catalog[id]);
    }
  }
  return out;
}

/**
 * Builds a deterministic Track B citation index for one sheet or book file.
 * - Pass explicit `citeIds` to pre-seed `list` in exact order (strict by default).
 * - Omit `citeIds` (or pass `{ autoAdd: true }`) to grow `list` on demand as
 *   `refs(...)` is called, preventing uncited sources in generated outputs.
 */
function buildSourceIndex(groupData, citeIds = [], options = {}) {
  const catalog = getCitationMap(groupData);
  if (!Array.isArray(citeIds)) {
    throw new Error("buildSourceIndex expects citeIds to be an array of citation IDs");
  }
  const autoAdd = options.autoAdd ?? citeIds.length === 0;
  const list = [];
  const index = Object.create(null);

  const add = (citeId) => {
    if (typeof citeId !== "string" || !citeId.trim()) {
      throw new Error(`Invalid citation ID: ${JSON.stringify(citeId)}`);
    }
    if (!(citeId in catalog)) {
      throw new Error(`Unknown citation ID "${citeId}" in group "${groupData.group || "<unknown>"}"`);
    }
    if (!(citeId in index)) {
      index[citeId] = list.length;
      list.push(catalog[citeId]);
    }
    return index[citeId];
  };

  for (const id of citeIds) add(id);

  const refs = (...input) => {
    const ids = input.length === 1 && Array.isArray(input[0]) ? input[0] : input;
    const seen = new Set();
    const out = [];
    for (const id of ids) {
      let idx;
      if (id in index) {
        idx = index[id];
      } else if (autoAdd) {
        idx = add(id);
      } else {
        throw new Error(`Citation ID ${JSON.stringify(id)} is not registered in this source index`);
      }
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(idx);
      }
    }
    return out;
  };

  return { list, refs, index, add };
}

function loadSheetSource(groupOrData, sheetId, options = {}) {
  const groupData = typeof groupOrData === "string"
    ? loadSourceGroup(groupOrData, options)
    : groupOrData;
  if (!groupData || !groupData.sheets) {
    throw new Error("loadSheetSource requires a group ID or loaded source group");
  }
  const sheet = groupData.sheets[sheetId];
  if (!sheet) {
    throw new Error(`Sheet source "${sheetId}" not found in group "${groupData.group}"`);
  }
  if (sheet.sheet_id !== sheetId) {
    throw new Error(`Sheet source mismatch: expected sheet_id "${sheetId}", got "${sheet.sheet_id}"`);
  }
  if (sheet.group !== groupData.group) {
    throw new Error(`Sheet "${sheetId}" declares group "${sheet.group}", expected "${groupData.group}"`);
  }
  return {
    group: groupData,
    sheet,
    citations: groupData.citations.sources,
    resolveCitations: (refIds) => resolveCitations(groupData, refIds),
    buildSourceIndex: (citeIds, idxOpts) => buildSourceIndex(groupData, citeIds, idxOpts),
  };
}

function scopeFilter(items, idList, key = "id") {
  if (!Array.isArray(idList)) return Array.isArray(items) ? [...items] : [];
  const map = new Map();
  for (const item of items || []) {
    if (item && typeof item === "object" && item[key] !== undefined) {
      map.set(item[key], item);
    }
  }
  return idList.map((id) => {
    if (!map.has(id)) {
      throw new Error(`Scope filter could not find ${key}=${JSON.stringify(id)}`);
    }
    return map.get(id);
  });
}

module.exports = {
  SOURCES_DIR,
  DOMAIN_FILES,
  FORBIDDEN_VISUAL_KEYS,
  FORBIDDEN_VISUAL_KEY_CATEGORIES,
  findVisualViolations,
  validateNonVisualTree,
  loadRegistry,
  loadSourceGroup,
  loadSheetSource,
  resolveCitations,
  buildSourceIndex,
  scopeFilter,
  sheetIdOf,
};
