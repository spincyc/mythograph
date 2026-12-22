#!/usr/bin/env node
// Fail-closed validator for Mythograph's non-visual source layer (sources/<group>/).
//
//   node tools/check-sources.js                    # validate every "separated" group in sources/registry.json
//   node tools/check-sources.js --group <id>       # validate one specific group
//   node tools/check-sources.js --json             # machine-readable report
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const {
  SOURCES_DIR,
  DOMAIN_FILES,
  findVisualViolations,
  loadRegistry,
  sheetIdOf,
} = require("./kit/source");
const { sources: validateSources } = require("../engine/geography");

const REPO_ROOT = path.resolve(__dirname, "..");
const DEFAULT_DATA_DIR = path.join(REPO_ROOT, "data");
const DEFAULT_GENERATORS_DIR = path.join(REPO_ROOT, "tools", "generators");

const VALID_STATUSES = new Set(["pending", "separated"]);
const MIN_UNIT_COVERAGE = 0.95;

// Anti-leakage hygiene checks on public non-visual JSON strings.
const PRIVATE_HOME_RE = /(?:^|[\s"'`(])(?:\/(?:home|Users)\/[A-Za-z0-9._-]+\/|[A-Za-z]:\\(?:Users|Documents)\\)/;
const RAW_EBOOK_RE = /\b[\w.-]+\.(?:epub|mobi|azw3?|fb2)\b/i;
const LOCAL_PDF_RE = /\b[\w.-]+\.pdf\b/i;
const SHA256_RE = /\b[0-9a-f]{64}\b/i;
const HTTP_URL_RE = /https?:\/\/[^\s]+/i;

const PURE_RENDERER_IMPORT_RE = /(?:require\s*\(\s*['"][^'"]*kit\/source(?:\.js)?['"]\s*\)|from\s+['"][^'"]*kit\/source(?:\.js)?['"])/;

function isValidCitation(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    validateSources([value], "sources");
  } catch {
    return false;
  }
  return /^https?:\/\//.test(value) || (value.trim().length >= 12 && /\S.*[,·]\s*\S/u.test(value));
}

function readJsonSafe(file, label, errors) {
  if (!fs.existsSync(file)) {
    errors.push(`${label}: missing required file`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    errors.push(`${label}: invalid JSON (${err.message})`);
    return null;
  }
}

function collectJsonFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (cur) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith(".json")) out.push(full);
    }
  };
  walk(dir);
  return out.sort();
}

function checkLeakageInTree(value, label, errors) {
  const visit = (node, loc) => {
    if (typeof node === "string") {
      if (PRIVATE_HOME_RE.test(node)) {
        errors.push(`${label}: ${loc} leaks a local filesystem path`);
      }
      if (RAW_EBOOK_RE.test(node)) {
        errors.push(`${label}: ${loc} leaks a raw ebook filename`);
      } else if (LOCAL_PDF_RE.test(node) && !HTTP_URL_RE.test(node)) {
        errors.push(`${label}: ${loc} leaks a local PDF filename`);
      }
      if (SHA256_RE.test(node)) {
        errors.push(`${label}: ${loc} leaks an internal SHA-256 hash`);
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((v, i) => visit(v, `${loc}[${i}]`));
      return;
    }
    if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) visit(v, `${loc}.${k}`);
    }
  };
  visit(value, "$");
}

function checkSymbolicRefsInTree(value, label, citeSet, errors) {
  const visit = (node, loc) => {
    if (Array.isArray(node)) {
      node.forEach((v, i) => visit(v, `${loc}[${i}]`));
      return;
    }
    if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) {
        const nextLoc = `${loc}.${k}`;
        if (k === "refs" || k === "cite_ids") {
          if (!Array.isArray(v)) {
            errors.push(`${label}: ${nextLoc} must be an array of symbolic cite_id strings`);
          } else {
            for (let i = 0; i < v.length; i++) {
              const ref = v[i];
              if (typeof ref !== "string" || !ref.trim()) {
                errors.push(`${label}: ${nextLoc}[${i}] must be a symbolic cite_id string (got ${JSON.stringify(ref)})`);
              } else if (!citeSet.has(ref)) {
                errors.push(`${label}: ${nextLoc}[${i}] references unknown citation ID "${ref}"`);
              }
            }
          }
          continue;
        }
        visit(v, nextLoc);
      }
    }
  };
  visit(value, "$");
}

function stripJsComments(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:\\])\/\/.*$/gm, "$1");
}

function loadMapFragment(sheetDir, field) {
  if (!field) return {};
  if (typeof field === "string") {
    return JSON.parse(fs.readFileSync(path.join(sheetDir, field), "utf8"));
  }
  if (Array.isArray(field)) {
    const merged = { settlements: {}, estimates: {}, titles: {}, details: {}, within: {}, regions: {} };
    for (const part of field) {
      const obj = typeof part === "string"
        ? JSON.parse(fs.readFileSync(path.join(sheetDir, part), "utf8"))
        : part;
      if (obj && typeof obj === "object") {
        for (const key of Object.keys(merged)) {
          if (obj[key] && typeof obj[key] === "object") Object.assign(merged[key], obj[key]);
        }
      }
    }
    return merged;
  }
  return field;
}

function collectTours(list, routeNames, visitIds) {
  if (!Array.isArray(list)) return;
  for (const tour of list) {
    if (!tour || typeof tour !== "object") continue;
    if (typeof tour.name === "string" && tour.name) routeNames.add(tour.name);
    if (typeof tour.title === "string" && tour.title) routeNames.add(tour.title);
    for (const alias of tour.aliases || []) {
      if (typeof alias === "string" && alias) routeNames.add(alias);
    }
    for (const visit of tour.visits || []) {
      if (visit && typeof visit.id === "string" && visit.id) visitIds.add(visit.id);
    }
    for (const step of tour.steps || []) {
      if (step && typeof step.id === "string" && step.id) {
        visitIds.add(step.id);
        if (typeof tour.id === "string" && tour.id) visitIds.add(`${tour.id}/${step.id}`);
      }
    }
    for (const key of ["stops", "item_ids", "event_ids", "entity_ids", "place_ids"]) {
      const entries = tour[key];
      if (!Array.isArray(entries)) continue;
      for (let i = 0; i < entries.length; i++) {
        const stop = entries[i];
        const sid =
          typeof stop === "string"
            ? stop
            : stop && typeof stop === "object"
              ? stop.id || stop.event_id || stop.item_id || stop.entity_id || stop.place_id
              : null;
        if (typeof sid === "string" && sid) {
          visitIds.add(sid);
          if (typeof tour.id === "string" && tour.id) {
            visitIds.add(`${tour.id}/${sid}`);
            visitIds.add(`${tour.id}/${sid}-${i + 1}`);
          }
        }
      }
    }
    if (Array.isArray(tour.routes)) {
      collectTours(tour.routes, routeNames, visitIds);
    }
  }
}

function checkUniqueIds(list, label, kind, errors) {
  const ids = new Set();
  if (!Array.isArray(list)) {
    errors.push(`${label}: "${kind}" must be an array`);
    return ids;
  }
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object") {
      errors.push(`${label}: ${kind}[${i}] must be an object`);
      continue;
    }
    if (typeof item.id !== "string" || !item.id.trim()) {
      errors.push(`${label}: ${kind}[${i}] is missing non-empty string "id"`);
      continue;
    }
    if (ids.has(item.id)) {
      errors.push(`${label}: duplicate ${kind} id "${item.id}"`);
    }
    ids.add(item.id);
  }
  return ids;
}

function checkScopeRefs(scope, label, catalogs, errors) {
  if (!scope || typeof scope !== "object" || Array.isArray(scope)) {
    errors.push(`${label}: "scope" must be an object`);
    return;
  }
  const checks = [
    ["theater_ids", catalogs.theaters, "geography.theaters"],
    ["place_ids", catalogs.places, "geography.places"],
    ["connection_ids", catalogs.connections, "geography.connections"],
    ["region_ids", catalogs.regions, "geography.regions_of_interest"],
    ["house_ids", catalogs.houses, "entities.houses"],
    ["entity_ids", catalogs.entities, "entities.entities"],
    ["union_ids", catalogs.unions, "entities.unions"],
    ["relationship_ids", catalogs.relationships, "entities.relationships"],
    ["era_ids", catalogs.eras, "chronology.eras"],
    ["track_ids", catalogs.tracks, "chronology.tracks"],
    ["span_ids", catalogs.spans, "chronology.spans"],
    ["event_ids", catalogs.events, "chronology.events"],
    ["custody_chain_ids", catalogs.custody_chains, "structures.custody_chains"],
    ["epistemic_thread_ids", catalogs.epistemic_threads, "structures.epistemic_threads"],
    ["hypothesis_ids", catalogs.hypotheses, "structures.hypotheses"],
    ["system_ids", catalogs.systems, "structures.systems_and_motifs"],
    ["item_ids", catalogs.items, "structures.items"],
    ["preset_ids", catalogs.presets, "structures.presets"],
  ];
  for (const [field, validSet, domainLabel] of checks) {
    if (scope[field] === undefined) continue;
    if (!Array.isArray(scope[field])) {
      errors.push(`${label}: scope.${field} must be an array`);
      continue;
    }
    for (const id of scope[field]) {
      if (!validSet.has(id)) {
        errors.push(`${label}: scope.${field} references unknown ID "${id}" (not in ${domainLabel})`);
      }
    }
  }
}

function checkPureRenderer(groupId, generatorsDir, errors) {
  const candidates = [];
  const topFile = path.join(generatorsDir, `${groupId}.js`);
  if (fs.existsSync(topFile)) candidates.push(topFile);
  const subDir = path.join(generatorsDir, groupId);
  if (fs.existsSync(subDir) && fs.statSync(subDir).isDirectory()) {
    for (const entry of fs.readdirSync(subDir, { withFileTypes: true })) {
      if (entry.isFile() && entry.name.endsWith(".js")) {
        candidates.push(path.join(subDir, entry.name));
      }
    }
  }
  if (!candidates.length) {
    errors.push(`generators/${groupId}: no pure renderer found (expected tools/generators/${groupId}.js or tools/generators/${groupId}/*.js)`);
    return;
  }
  const sourceRefRe = new RegExp(`['"\`]sources/${groupId}(?:/|['"\`])|['"\`]sources['"\`]\\s*,\\s*['"\`]${groupId}['"\`]`);
  let usesSourceLayer = false;
  for (const file of candidates) {
    const code = stripJsComments(fs.readFileSync(file, "utf8"));
    if (PURE_RENDERER_IMPORT_RE.test(code) || sourceRefRe.test(code)) {
      usesSourceLayer = true;
      break;
    }
  }
  if (!usesSourceLayer) {
    errors.push(
      `generators/${groupId}: renderer does not import tools/kit/source.js or load sources/${groupId}/ (${candidates.map((f) => path.basename(f)).join(", ")})`,
    );
  }
}

function validateSeparatedGroup(groupId, regEntry, opts) {
  const errors = [];
  const groupDir = path.join(opts.sourcesDir, groupId);
  if (!fs.existsSync(groupDir)) {
    errors.push(`sources/${groupId}: missing source group directory`);
    return { group: groupId, status: "separated", sheetsChecked: 0, errors };
  }

  // 1. Load all required domain files.
  const docs = {};
  for (const filename of DOMAIN_FILES) {
    const label = `sources/${groupId}/${filename}`;
    docs[filename.slice(0, -5)] = readJsonSafe(path.join(groupDir, filename), label, errors);
  }

  // 2. Scan EVERY .json file under sources/<group>/ for visual leaks and private leaks.
  const allJsonFiles = collectJsonFiles(groupDir);
  for (const fullPath of allJsonFiles) {
    const rel = path.posix.join("sources", groupId, path.relative(groupDir, fullPath).split(path.sep).join("/"));
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
    } catch (err) {
      // Avoid duplicating parse errors already captured for required files.
      if (!DOMAIN_FILES.includes(path.relative(groupDir, fullPath))) {
        errors.push(`${rel}: invalid JSON (${err.message})`);
      }
      continue;
    }
    errors.push(...findVisualViolations(parsed, rel));
    checkLeakageInTree(parsed, rel, errors);
  }

  const { manifest, citations, entities, geography, itineraries, chronology, structures } = docs;
  if (!manifest || !citations || !entities || !geography || !itineraries || !chronology || !structures) {
    return { group: groupId, status: "separated", sheetsChecked: 0, errors };
  }

  // 3. Validate manifest.json structure & alignment with registry.
  const mLabel = `sources/${groupId}/manifest.json`;
  if (manifest.version !== 1) errors.push(`${mLabel}: version must be 1`);
  if (manifest.group !== groupId) errors.push(`${mLabel}: group must be "${groupId}"`);
  if (manifest.provenance !== "cold-room-primary") {
    errors.push(`${mLabel}: provenance must be "cold-room-primary"`);
  }
  for (const reqStr of ["subject", "title", "author", "category"]) {
    if (typeof manifest[reqStr] !== "string" || !manifest[reqStr].trim()) {
      errors.push(`${mLabel}: missing non-empty "${reqStr}"`);
    }
  }
  if (!Array.isArray(manifest.volumes) || !manifest.volumes.length) {
    errors.push(`${mLabel}: "volumes" must be a non-empty array`);
  }
  if (!Array.isArray(manifest.sheets) || !manifest.sheets.length) {
    errors.push(`${mLabel}: "sheets" must be a non-empty array`);
  }
  if (!Array.isArray(manifest.revisions)) {
    errors.push(`${mLabel}: "revisions" must be an array`);
  }

  const manifestSheetIds = (manifest.sheets || []).map(sheetIdOf).filter(Boolean);
  const regSheetIds = Array.isArray(regEntry.sheets) ? regEntry.sheets : [];
  for (const id of regSheetIds) {
    if (!manifestSheetIds.includes(id)) {
      errors.push(`${mLabel}: missing sheet "${id}" declared in sources/registry.json`);
    }
  }
  for (const id of manifestSheetIds) {
    if (regSheetIds.length && !regSheetIds.includes(id)) {
      errors.push(`${mLabel}: declares sheet "${id}" missing from sources/registry.json`);
    }
  }

  // 4. Validate citations.json & unit coverage floor.
  const cLabel = `sources/${groupId}/citations.json`;
  const citeMap = citations.sources;
  const citeSet = new Set();
  if (!citeMap || typeof citeMap !== "object" || Array.isArray(citeMap) || !Object.keys(citeMap).length) {
    errors.push(`${cLabel}: "sources" must be a non-empty object mapping cite_id -> Track B citation`);
  } else {
    for (const [cid, text] of Object.entries(citeMap)) {
      if (!isValidCitation(text)) {
        errors.push(`${cLabel}: sources["${cid}"] is not a valid Track B printed citation or HTTP/HTTPS URL`);
      }
      citeSet.add(cid);
    }
  }

  const coverage = citations.unit_coverage;
  if (!coverage || typeof coverage !== "object" || Array.isArray(coverage) || !Object.keys(coverage).length) {
    errors.push(`${cLabel}: "unit_coverage" must be a non-empty object proving >= 95% primary unit coverage`);
  } else {
    let totalPrimary = 0;
    let coveredPrimary = 0;
    for (const [uid, entry] of Object.entries(coverage)) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        errors.push(`${cLabel}: unit_coverage["${uid}"] must be an object`);
        continue;
      }
      if (entry.missing_primary_text === true) continue;
      totalPrimary++;
      const hasLinkedIds = ["place_ids", "visit_ids", "entity_ids", "event_ids", "structure_ids", "cite_ids"]
        .some((k) => Array.isArray(entry[k]) && entry[k].length > 0);
      if (entry.covered !== false && (entry.covered === true || hasLinkedIds)) {
        coveredPrimary++;
      }
    }
    const ratio = totalPrimary > 0 ? coveredPrimary / totalPrimary : 0;
    if (totalPrimary === 0 || ratio < MIN_UNIT_COVERAGE) {
      errors.push(
        `${cLabel}: unit_coverage is ${coveredPrimary}/${totalPrimary} (${(ratio * 100).toFixed(1)}%), below the 95.0% floor`,
      );
    }
  }

  // 5. Validate domain schemas & collect canonical IDs.
  const eLabel = `sources/${groupId}/entities.json`;
  const catalogs = {
    houses: checkUniqueIds(entities.houses, eLabel, "houses", errors),
    entities: checkUniqueIds(entities.entities, eLabel, "entities", errors),
    unions: new Set((entities.unions || []).map((u) => u?.id).filter(Boolean)),
    relationships: new Set((entities.relationships || []).map((r) => r?.id).filter(Boolean)),
  };
  if (!Array.isArray(entities.unions)) errors.push(`${eLabel}: "unions" must be an array`);
  if (!Array.isArray(entities.relationships)) errors.push(`${eLabel}: "relationships" must be an array`);
  for (const ent of entities.entities || []) {
    if (!ent || typeof ent !== "object") continue;
    for (const reqStr of ["name", "kind", "note", "locator"]) {
      if (typeof ent[reqStr] !== "string" || !ent[reqStr].trim()) {
        errors.push(`${eLabel}: entity "${ent.id || "?"}" missing non-empty "${reqStr}"`);
      }
    }
    if (!Array.isArray(ent.refs) || !ent.refs.length) {
      errors.push(`${eLabel}: entity "${ent.id || "?"}" requires non-empty "refs"`);
    }
  }

  const gLabel = `sources/${groupId}/geography.json`;
  catalogs.theaters = checkUniqueIds(geography.theaters, gLabel, "theaters", errors);
  catalogs.places = checkUniqueIds(geography.places, gLabel, "places", errors);
  catalogs.connections = new Set((geography.connections || []).map((c) => c?.id).filter(Boolean));
  catalogs.regions = checkUniqueIds(geography.regions_of_interest, gLabel, "regions_of_interest", errors);
  if (!Array.isArray(geography.connections)) errors.push(`${gLabel}: "connections" must be an array`);

  const allowedPlaceNames = new Set();
  for (const place of geography.places || []) {
    if (!place || typeof place !== "object") continue;
    for (const reqStr of ["name", "theater", "kind", "note", "locator"]) {
      if (typeof place[reqStr] !== "string" || !place[reqStr].trim()) {
        errors.push(`${gLabel}: place "${place.id || "?"}" missing non-empty "${reqStr}"`);
      }
    }
    if (typeof place.estimated !== "boolean") {
      errors.push(`${gLabel}: place "${place.id || "?"}" requires boolean "estimated"`);
    }
    if (typeof place.visited_in_text !== "boolean") {
      errors.push(`${gLabel}: place "${place.id || "?"}" requires boolean "visited_in_text"`);
    }
    if (!Array.isArray(place.refs) || !place.refs.length) {
      errors.push(`${gLabel}: place "${place.id || "?"}" requires non-empty "refs"`);
    }
    if (typeof place.name === "string" && place.name) allowedPlaceNames.add(place.name);
    for (const alias of place.aliases || []) {
      if (typeof alias === "string" && alias) allowedPlaceNames.add(alias);
    }
  }

  const iLabel = `sources/${groupId}/itineraries.json`;
  const allowedRouteNames = new Set();
  const allowedVisitIds = new Set();
  if (!Array.isArray(itineraries.books)) {
    errors.push(`${iLabel}: "books" must be an array`);
  } else {
    for (const [bi, book] of itineraries.books.entries()) {
      if (!book || typeof book !== "object" || typeof book.title !== "string" || !book.title.trim()) {
        errors.push(`${iLabel}: books[${bi}] requires non-empty "title"`);
        continue;
      }
      if (!Array.isArray(book.routes)) {
        errors.push(`${iLabel}: books[${bi}] requires "routes" array`);
        continue;
      }
      collectTours(book.routes, allowedRouteNames, allowedVisitIds);
      for (const [ri, route] of book.routes.entries()) {
        if (!route || typeof route !== "object" || typeof route.name !== "string" || !route.name.trim()) {
          errors.push(`${iLabel}: books[${bi}].routes[${ri}] requires non-empty "name"`);
          continue;
        }
        const hasVisits = Array.isArray(route.visits) && route.visits.length > 0;
        const hasStops = Array.isArray(route.stops) && route.stops.length > 0;
        if (!hasVisits && !hasStops) {
          errors.push(`${iLabel}: route "${route.name}" requires non-empty "visits" or "stops"`);
          continue;
        }
        if (route.visits !== undefined && !Array.isArray(route.visits)) {
          errors.push(`${iLabel}: route "${route.name}" "visits" must be an array`);
          continue;
        }
        for (const [vi, visit] of (route.visits || []).entries()) {
          if (!visit || typeof visit !== "object") {
            errors.push(`${iLabel}: route "${route.name}" visits[${vi}] must be an object`);
            continue;
          }
          for (const reqStr of ["id", "place", "label", "locator", "note"]) {
            if (typeof visit[reqStr] !== "string" || !visit[reqStr].trim()) {
              errors.push(`${iLabel}: route "${route.name}" visits[${vi}] missing non-empty "${reqStr}"`);
            }
          }
          if (!Array.isArray(visit.refs) || !visit.refs.length) {
            errors.push(`${iLabel}: route "${route.name}" visit "${visit.id || vi}" requires non-empty "refs"`);
          }
        }
      }
    }
  }

  const chLabel = `sources/${groupId}/chronology.json`;
  if (typeof chronology.calendar_basis !== "string" || !chronology.calendar_basis.trim()) {
    errors.push(`${chLabel}: missing non-empty "calendar_basis"`);
  }
  if (typeof chronology.uncertainty_note !== "string" || !chronology.uncertainty_note.trim()) {
    errors.push(`${chLabel}: missing non-empty "uncertainty_note"`);
  }
  for (const arrKey of ["calendar_seams", "eras", "tracks", "spans", "events", "frame_interruptions", "links", "tours"]) {
    if (!Array.isArray(chronology[arrKey])) errors.push(`${chLabel}: "${arrKey}" must be an array`);
  }
  catalogs.eras = new Set([
    ...checkUniqueIds(chronology.eras, chLabel, "eras", errors),
    ...(Array.isArray(entities.eras) ? entities.eras.map((x) => x?.id).filter(Boolean) : []),
  ]);
  catalogs.tracks = checkUniqueIds(chronology.tracks, chLabel, "tracks", errors);
  catalogs.spans = new Set((chronology.spans || []).map((s) => s?.id).filter(Boolean));
  catalogs.events = checkUniqueIds(chronology.events, chLabel, "events", errors);
  for (const evt of chronology.events || []) {
    if (!evt || typeof evt !== "object") continue;
    for (const reqStr of ["name", "note", "locator"]) {
      if (typeof evt[reqStr] !== "string" || !evt[reqStr].trim()) {
        errors.push(`${chLabel}: event "${evt.id || "?"}" missing non-empty "${reqStr}"`);
      }
    }
    if (!Number.isFinite(evt.reading_order)) {
      errors.push(`${chLabel}: event "${evt.id || "?"}" missing numeric "reading_order"`);
    }
    if (!Number.isFinite(evt.story_order)) {
      errors.push(`${chLabel}: event "${evt.id || "?"}" missing numeric "story_order"`);
    }
    if (!Array.isArray(evt.refs) || !evt.refs.length) {
      errors.push(`${chLabel}: event "${evt.id || "?"}" requires non-empty "refs"`);
    }
  }
  collectTours(chronology.tours, allowedRouteNames, allowedVisitIds);
  collectTours(entities.tours, allowedRouteNames, allowedVisitIds);

  const sLabel = `sources/${groupId}/structures.json`;
  for (const arrKey of ["custody_chains", "epistemic_threads", "hypotheses", "systems_and_motifs", "items", "links", "presets", "tours"]) {
    if (!Array.isArray(structures[arrKey])) errors.push(`${sLabel}: "${arrKey}" must be an array`);
  }
  catalogs.custody_chains = checkUniqueIds(structures.custody_chains, sLabel, "custody_chains", errors);
  catalogs.epistemic_threads = checkUniqueIds(structures.epistemic_threads, sLabel, "epistemic_threads", errors);
  catalogs.hypotheses = checkUniqueIds(structures.hypotheses, sLabel, "hypotheses", errors);
  catalogs.systems = checkUniqueIds(structures.systems_and_motifs, sLabel, "systems_and_motifs", errors);
  catalogs.items = checkUniqueIds(structures.items, sLabel, "items", errors);
  catalogs.presets = new Set([
    ...checkUniqueIds(structures.presets, sLabel, "presets", errors),
    ...(Array.isArray(entities.presets) ? entities.presets.map((x) => x?.id).filter(Boolean) : []),
    ...(Array.isArray(chronology.presets) ? chronology.presets.map((x) => x?.id).filter(Boolean) : []),
  ]);
  const structureLinkIds = new Set((structures.links || []).map((l) => l?.id).filter(Boolean));
  for (const item of structures.items || []) {
    if (!item || typeof item !== "object") continue;
    if (!((typeof item.name === "string" && item.name.trim()) || (typeof item.title === "string" && item.title.trim()))) {
      errors.push(`${sLabel}: item "${item.id || "?"}" requires non-empty "name" or "title"`);
    }
    for (const reqStr of ["note", "locator"]) {
      if (typeof item[reqStr] !== "string" || !item[reqStr].trim()) {
        errors.push(`${sLabel}: item "${item.id || "?"}" missing non-empty "${reqStr}"`);
      }
    }
    if (!Array.isArray(item.refs) || !item.refs.length) {
      errors.push(`${sLabel}: item "${item.id || "?"}" requires non-empty "refs"`);
    }
  }
  collectTours(structures.tours, allowedRouteNames, allowedVisitIds);

  // 6. Verify all symbolic citation refs across all domain files.
  for (const [name, doc] of Object.entries(docs)) {
    if (name === "citations") continue;
    checkSymbolicRefsInTree(doc, `sources/${groupId}/${name}.json`, citeSet, errors);
  }

  // 7. Load & validate every per-sheet non-visual view spec + traceability against rendered data/<sheet-id>/.
  const allowedDiagramIds = new Set([
    ...catalogs.items,
    ...structureLinkIds,
    ...catalogs.hypotheses,
    ...catalogs.custody_chains,
    ...catalogs.epistemic_threads,
    ...catalogs.systems,
    ...catalogs.entities,
    ...catalogs.events,
    ...catalogs.places,
  ]);

  let sheetsChecked = 0;
  for (const entry of manifest.sheets || []) {
    const sheetId = sheetIdOf(entry);
    if (!sheetId) {
      errors.push(`${mLabel}: sheet entry missing "sheet_id"`);
      continue;
    }
    const rel = typeof entry === "object" && typeof entry.file === "string"
      ? entry.file
      : path.posix.join("sheets", `${sheetId}.json`);
    const sheetLabel = `sources/${groupId}/${rel}`;
    const sheetDoc = readJsonSafe(path.join(groupDir, rel), sheetLabel, errors);
    if (!sheetDoc) continue;
    sheetsChecked++;

    if (sheetDoc.version !== 1) errors.push(`${sheetLabel}: version must be 1`);
    if (sheetDoc.sheet_id !== sheetId) errors.push(`${sheetLabel}: sheet_id must be "${sheetId}"`);
    if (sheetDoc.group !== groupId) errors.push(`${sheetLabel}: group must be "${groupId}"`);
    for (const reqStr of ["title", "name", "author", "category", "reader_question", "recommended_form", "note"]) {
      if (typeof sheetDoc[reqStr] !== "string" || !sheetDoc[reqStr].trim()) {
        errors.push(`${sheetLabel}: missing non-empty "${reqStr}"`);
      }
    }
    if (!Array.isArray(sheetDoc.sources) || !sheetDoc.sources.length) {
      errors.push(`${sheetLabel}: "sources" must be a non-empty array of symbolic cite_id strings`);
    } else {
      for (const cid of sheetDoc.sources) {
        if (typeof cid !== "string" || !citeSet.has(cid)) {
          errors.push(`${sheetLabel}: sources references unknown citation ID ${JSON.stringify(cid)}`);
        }
      }
    }
    checkSymbolicRefsInTree(sheetDoc, sheetLabel, citeSet, errors);
    checkScopeRefs(sheetDoc.scope, sheetLabel, catalogs, errors);

    // Traceability check against rendered data/<sheet-id>/ when present.
    const renderedDir = path.join(opts.dataDir, sheetId);
    const mapPath = path.join(renderedDir, "map.json");
    if (!fs.existsSync(mapPath)) continue;

    let renderedMap;
    try {
      renderedMap = JSON.parse(fs.readFileSync(mapPath, "utf8"));
    } catch (err) {
      errors.push(`data/${sheetId}/map.json: invalid JSON (${err.message})`);
      continue;
    }

    const scopeRouteNames = new Set([
      ...allowedRouteNames,
      ...(Array.isArray(sheetDoc.scope?.route_names) ? sheetDoc.scope.route_names : []),
      ...(Array.isArray(sheetDoc.scope?.tour_names) ? sheetDoc.scope.tour_names : []),
    ]);
    const scopeVisitIds = new Set([
      ...allowedVisitIds,
      ...(Array.isArray(sheetDoc.scope?.visit_ids) ? sheetDoc.scope.visit_ids : []),
    ]);
    const scopePlaceNames = new Set([
      ...allowedPlaceNames,
      ...(Array.isArray(sheetDoc.scope?.place_names) ? sheetDoc.scope.place_names : []),
    ]);

    // 7a. Places (settlements & estimates).
    if (renderedMap.places) {
      try {
        const renderedPlaces = loadMapFragment(renderedDir, renderedMap.places);
        for (const dictName of ["settlements", "estimates"]) {
          const dict = renderedPlaces?.[dictName];
          if (!dict || typeof dict !== "object") continue;
          for (const placeName of Object.keys(dict)) {
            if (!scopePlaceNames.has(placeName)) {
              errors.push(`data/${sheetId}/places.json: ${dictName}["${placeName}"] is not defined in sources/${groupId}/geography.json`);
            }
          }
        }
      } catch (err) {
        errors.push(`data/${sheetId}: cannot load rendered places (${err.message})`);
      }
    }

    // 7b. Books, routes, and visits.
    for (const bookRef of renderedMap.books || []) {
      let bookObj;
      let bookLabel;
      try {
        if (typeof bookRef === "string") {
          bookLabel = `data/${sheetId}/${bookRef}`;
          bookObj = JSON.parse(fs.readFileSync(path.join(renderedDir, bookRef), "utf8"));
        } else {
          bookLabel = `data/${sheetId}/map.json#books`;
          bookObj = bookRef;
        }
      } catch (err) {
        errors.push(`data/${sheetId}/${bookRef}: cannot load book JSON (${err.message})`);
        continue;
      }
      for (const route of bookObj?.routes || []) {
        if (!route || typeof route !== "object") continue;
        if (!scopeRouteNames.has(route.name)) {
          errors.push(`${bookLabel}: route "${route.name}" is not defined in sources/${groupId}/ (itineraries, chronology, structures, or sheet scope)`);
        }
        for (const visit of route.visits || []) {
          if (visit && visit.id && !scopeVisitIds.has(visit.id)) {
            errors.push(`${bookLabel}: visit "${visit.id}" on route "${route.name}" is not defined in sources/${groupId}/`);
          }
        }
      }
    }

    // 7c. Chart-specific traceability (genealogy nodes, timeline events, diagram/board clickable items).
    if (renderedMap.geography) {
      let renderedGeo;
      try {
        renderedGeo = typeof renderedMap.geography === "string"
          ? JSON.parse(fs.readFileSync(path.join(renderedDir, renderedMap.geography), "utf8"))
          : renderedMap.geography;
      } catch (err) {
        errors.push(`data/${sheetId}: cannot load rendered geography (${err.message})`);
        continue;
      }

      if (renderedGeo?.chart === "genealogy") {
        for (const node of renderedGeo.nodes || []) {
          if (node && node.id && !catalogs.entities.has(node.id)) {
            errors.push(`data/${sheetId}/geography.json: genealogy node "${node.id}" is not defined in sources/${groupId}/entities.json`);
          }
        }
      }

      if (renderedGeo?.chart === "timeline") {
        for (const evt of renderedGeo.events || []) {
          if (evt && evt.id && !catalogs.events.has(evt.id)) {
            errors.push(`data/${sheetId}/geography.json: timeline event "${evt.id}" is not defined in sources/${groupId}/chronology.json`);
          }
        }
      }

      if (renderedGeo?.chart === "diagram") {
        if (Array.isArray(renderedGeo.spec)) {
          for (const mark of renderedGeo.spec) {
            if (mark && typeof mark.id === "string" && mark.id.trim() && typeof mark.note === "string" && mark.note.trim()) {
              if (!allowedDiagramIds.has(mark.id)) {
                errors.push(`data/${sheetId}/geography.json: clickable ${mark.mark || "mark"} "${mark.id}" is not defined in sources/${groupId}/structures.json (or cross-referenced domain files)`);
              }
            }
          }
        } else if (renderedGeo.spec && typeof renderedGeo.spec === "object") {
          for (const [k, v] of Object.entries(renderedGeo.spec)) {
            if (!Array.isArray(v)) continue;
            for (const entry of v) {
              if (entry && typeof entry === "object" && typeof entry.id === "string" && entry.id.trim() && typeof entry.note === "string" && entry.note.trim()) {
                if (!allowedDiagramIds.has(entry.id)) {
                  errors.push(`data/${sheetId}/geography.json: diagram spec.${k} item "${entry.id}" is not defined in sources/${groupId}/structures.json (or cross-referenced domain files)`);
                }
              }
            }
          }
        }
      }
    }
  }

  // 8. Pure-renderer verification.
  checkPureRenderer(groupId, opts.generatorsDir, errors);

  return { group: groupId, status: "separated", sheetsChecked, errors };
}

function checkSources(options = {}) {
  const opts = {
    sourcesDir: options.sourcesDir ? path.resolve(options.sourcesDir) : SOURCES_DIR,
    dataDir: options.dataDir ? path.resolve(options.dataDir) : DEFAULT_DATA_DIR,
    generatorsDir: options.generatorsDir ? path.resolve(options.generatorsDir) : DEFAULT_GENERATORS_DIR,
    group: options.group || null,
    strict: Boolean(options.strict),
  };

  const errors = [];
  let registry;
  try {
    registry = loadRegistry({ sourcesDir: opts.sourcesDir });
  } catch (err) {
    return {
      ok: false,
      separated: [],
      pending: [],
      planned: [],
      results: [],
      errors: [err.message],
    };
  }

  // Validate registry schema.
  for (const [gid, entry] of Object.entries(registry.groups)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(`sources/registry.json: groups["${gid}"] must be an object`);
      continue;
    }
    if (!VALID_STATUSES.has(entry.status)) {
      errors.push(`sources/registry.json: groups["${gid}"].status must be "pending" or "separated" (got ${JSON.stringify(entry.status)})`);
    }
    if (!Array.isArray(entry.sheets) || !entry.sheets.length) {
      errors.push(`sources/registry.json: groups["${gid}"].sheets must be a non-empty array`);
    }
  }

  const allGroupIds = Object.keys(registry.groups);
  if (opts.group && !(opts.group in registry.groups)) {
    errors.push(`Unknown group "${opts.group}" (registered groups: ${allGroupIds.join(", ")})`);
  }

  const targetIds = opts.group && opts.group in registry.groups ? [opts.group] : allGroupIds;
  const separated = [];
  const pending = [];
  const results = [];

  for (const gid of targetIds) {
    const entry = registry.groups[gid];
    if (!entry || typeof entry !== "object") continue;
    const validatePending =
      entry.status === "pending" &&
      Boolean(opts.group) &&
      (opts.strict || fs.existsSync(path.join(opts.sourcesDir, gid)));
    if (entry.status === "pending" && !validatePending) {
      pending.push(gid);
      results.push({ group: gid, status: "pending", sheetsChecked: 0, errors: [] });
      continue;
    }
    if (entry.status === "separated" || validatePending) {
      if (entry.status === "separated") separated.push(gid);
      else pending.push(gid);
      const res = validateSeparatedGroup(gid, entry, opts);
      res.status = entry.status;
      res.validated = true;
      results.push(res);
      errors.push(...res.errors);
    }
  }

  const planned = Array.isArray(registry.planned_groups) ? registry.planned_groups : [];

  return {
    ok: errors.length === 0,
    separated,
    pending,
    planned,
    results,
    errors,
  };
}

function main() {
  const { values } = parseArgs({
    options: {
      group: { type: "string" },
      "sources-dir": { type: "string" },
      "data-dir": { type: "string" },
      "generators-dir": { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
    },
  });

  const report = checkSources({
    group: values.group,
    sourcesDir: values["sources-dir"],
    dataDir: values["data-dir"],
    generatorsDir: values["generators-dir"],
    strict: values.strict,
  });

  if (values.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    const summary = `check-sources: ${report.separated.length} separated, ${report.pending.length} pending (${report.pending.join(", ") || "none"}), ${report.planned.length} planned (${report.planned.join(", ") || "none"})`;
    if (report.ok) {
      console.log(`PASS · ${summary}`);
      for (const r of report.results.filter((x) => x.validated)) {
        const tag = r.status === "pending" ? " (pending in registry, validated on disk)" : "";
        console.log(`  ok  ${r.group} (${r.sheetsChecked} sheet sources validated)${tag}`);
      }
    } else {
      console.error(`FAIL · ${summary} · ${report.errors.length} issue(s):`);
      for (const err of report.errors) {
        console.error(`  - ${err}`);
      }
    }
  }

  process.exit(report.ok ? 0 : 1);
}

if (require.main === module) main();

module.exports = { checkSources, validateSeparatedGroup, isValidCitation };
