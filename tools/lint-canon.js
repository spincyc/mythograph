// Read source records before the renderer can sort offsets or discard unknown IDs.
const fs = require("node:fs");
const path = require("node:path");
const { isDeepStrictEqual } = require("node:util");
const { visitTargetPattern, discoverMaps } = require("../engine/spec");
const { resolvePart } = require("../engine/validation");
const { chapterLengths } = require("./bible");
const diagram = require("../atlas/render/diagram");
const ledger = require("../atlas/render/diagram-10-ledger");
const timeline = require("../atlas/render/timeline-layout");
const genealogy = require("../atlas/render/genealogy");

const data = path.resolve(__dirname, "../data");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const ids = rows => new Set((rows ?? []).map(row => row.id));
// Published hashes must survive the reader unchanged. It also accepts
// convenience spellings and clamps input when a reader types a URL.
const linkFields = {
  timeline: ["preset", "proj", "event", "visit"],
  genealogy: ["preset", "mode", "focus", "depth", "lens", "node"],
  diagram: ["preset", "mode", "focus", "lens", "step", "item"],
  elevation: ["visit"],
};

function parameterError(chart, key, value, controls, spec) {
  if (!linkFields[chart]?.includes(key)) return "unknown " + chart + " parameter " + key;
  if (key === "depth" && !/^[1-4]$/.test(value)) return "invalid depth " + value;
  if (key === "step") {
    const scrubber = controls?.scrubber;
    const n = Number(value);
    if (!scrubber || !Number.isSafeInteger(n) || String(n) !== value) return "invalid step " + value;
    if (spec?.bookmarkStepIds) {
      const id = spec.bookmarkStepIds[n];
      if (!id || (spec.inset?.id !== id && !scrubber.stops.some(stop => stop.id === id))) return "invalid step " + value;
    } else if (n < scrubber.min || n > scrubber.max || (n - scrubber.min) % (scrubber.step ?? 1) !== 0) {
      return "invalid step " + value;
    }
  }
  return null;
}

function loadCorpus() {
  const file = path.join(data, "collection.json");
  const worlds = discoverMaps(file).map(ref => {
    const map = resolvePart(file, ref, ref);
    const { id, geography, books } = read(map);
    const part = value => typeof value === "string" ? read(resolvePart(map, value, ref)) : value;
    return { id, geography: part(geography), books: books.map(part) };
  });
  return {
    worlds, chapters: chapterLengths(), entities: read(path.join(data, "bible/index.json")).entities,
    comparisons: read(path.join(data, "comparisons.json")), tours: read(path.join(data, "tours.json")),
  };
}

function checkRefs(record, limit, at, errors) {
  if (!record || typeof record !== "object") return;
  if (Array.isArray(record)) {
    record.forEach((value, i) => checkRefs(value, limit, at + "[" + i + "]", errors));
    return;
  }
  for (const [key, value] of Object.entries(record)) {
    if (key === "refs") {
      if (!Array.isArray(value)) errors.push(at + ".refs must be an array");
      else value.forEach((index, i) => {
        if (!Number.isInteger(index) || index < 0 || index >= limit) {
          errors.push(`${at}.refs[${i}] dangling index ${index} (length ${limit})`);
        }
      });
    } else if (value && typeof value === "object") checkRefs(value, limit, at + "." + key, errors);
  }
}

function checkRelations(g, at, errors) {
  function check(rows, name, fields) {
    for (const [i, row] of (rows ?? []).entries()) {
      for (const [key, [type, allowed]] of Object.entries(fields)) {
        if (!Object.hasOwn(row, key)) continue;
        for (const id of [row[key]].flat()) {
          if (!allowed.has(id)) errors.push(`${at}.${name}[${i}].${key} unknown ${type} ${id}`);
        }
      }
    }
  }
  if (g.chart === "genealogy") {
    const node = ["node", ids(g.nodes)];
    check(g.unions, "unions", { partners: node, children: node });
    check(g.edges, "edges", { from: node, to: node });
    check(g.dynamic?.presets, "dynamic.presets", { focusId: node });
  }
  if (g.chart === "timeline") {
    const event = ["event", ids(g.events)];
    const track = ["track", ids(g.archetype === "braid" && g.regions?.length ? g.regions : g.tracks)];
    const actor = ["actor", ids(g.dynamic?.actors)];
    check(g.events, "events", { track, region: track, actor, actors: actor });
    check(g.spans, "spans", { track, actors: actor });
    check(g.links, "links", { from: event, to: event });
    check(g.sessions, "sessions", { eventId: event, region: track, members: actor });
    check(g.warp?.correspondences, "warp.correspondences", { from: event, to: event });
    check(g.synchronies, "synchronies", { tracks: track });
    check(g.cycle?.loops, "cycle.loops", { eventIds: event });
    if (g.cycle) check([g.cycle], "cycle", { causalRoots: event });
    check(g.dynamic?.actors, "dynamic.actors", { trackId: track });
    check(g.dynamic?.presets, "dynamic.presets", {
      actor, track, trackIds: track, event, eventId: event, eventIds: event, traceEventId: event,
    });
  }
}

function checkLedger(spec, at, errors) {
  const seen = new Map();
  for (const [i, raw] of spec.entries.entries()) {
    const order = raw.order ?? i + 1;
    if (seen.has(raw.id)) errors.push(`${at} duplicate ledger entry ${raw.id}`);
    const prior = seen.get(raw.predecessor);
    if (Object.hasOwn(raw, "predecessor") && (prior === undefined || prior >= order)) {
      errors.push(`${at}.${raw.id} predecessor ${raw.predecessor} must identify an earlier entry in this ledger`);
    }
    seen.set(raw.id, order);
  }
  // Reconcile the actual audit with the explicit posting kinds, independently of its fallback.
  const { entries } = ledger.normalizeSpec(spec);
  const audit = ledger.computeAudit(entries);
  const posted = entries.filter(e => ["transfer", "seized", "forfeited"].includes(e.kind));
  const count = audit.numericTransfers.reduce((n, row) => n + row.count, audit.qualitativeTransfers.length);
  if (count !== posted.length || audit.verifiedTransferCount !== posted.length) {
    errors.push(`${at} expected ${posted.length} custody postings, found ${count}`);
  }
  for (const entry of entries) {
    const raw = spec.entries[entry._rawIdx];
    if (raw.kind !== entry.kind) errors.push(`${at}.${entry.id} unexpected ledger kind ${raw.kind}`);
    if (!["offer", "valuation", "claim"].includes(raw.kind)) continue;
    if (!audit.commitments.includes(entry) || raw.posted || raw.isTransfer || raw.custodyTransfer) {
      errors.push(`${at}.${entry.id} ${raw.kind} cannot post a custody transfer`);
    }
  }
}

function checkConcordance(spec, at, errors, measuredRows) {
  const units = new Map();
  function checkOffsets(cell, unit, where) {
    const unavailable = unit.unavailable || unit.status === "unavailable" || cell.unavailable;
    const count = unit.tokens ?? unit.tokenCount;
    for (const key of ["offsets", "exactOffsets", "inflectedOffsets", "thematicOffsets"]) {
      if (!Object.hasOwn(cell, key)) continue;
      const offsets = cell[key];
      if (unavailable) errors.push(`${where} unavailable unit has ${key}`);
      else if (!Array.isArray(offsets)) errors.push(`${where}.${key} must be an array`);
      else offsets.forEach((v, i) => {
        if (!Number.isInteger(v) || v < 0 || v >= count || (i && v <= offsets[i - 1])) {
          errors.push(`${where}.${key}[${i}] invalid offset ${v}, expected increasing integers in [0, ${count})`);
        }
      });
    }
  }
  for (const unit of spec.rows ?? spec.units) {
    units.set(unit.id, unit);
    const where = at + "." + unit.id;
    const count = unit.tokens ?? unit.tokenCount;
    if (!unit.unavailable && unit.status !== "unavailable" && (!Number.isInteger(count) || count < 1)) {
      errors.push(where + " needs a positive integer token count");
    }
    const start = errors.length;
    checkOffsets(unit, unit, where);
    for (const p of unit.positions ?? []) checkOffsets(p, unit, where + "." + p.term);
    if (measuredRows) {
      const measured = measuredRows.find(row => row.id === unit.id);
      if (!measured) {
        errors.push(where + " missing chapter in independent extraction");
        continue;
      }
      const motifs = ids(spec.motifs);
      const expected = measured.positions.filter(p => motifs.has(p.term));
      if (errors.length === start && !isDeepStrictEqual(unit.positions, expected)) {
        errors.push(where + ".positions offsets disagree with independent extraction");
      }
      for (const key of ["tokens", "sha256"]) {
        if (unit[key] !== measured[key]) errors.push(where + "." + key + " disagrees with independent extraction");
      }
    }
  }
  for (const cell of spec.cells ?? []) {
    const where = at + "." + cell.unitId + "." + cell.motifId;
    const unit = units.get(cell.unitId);
    if (!unit) errors.push(where + " unknown concordance unit");
    else checkOffsets(cell, unit, where);
  }
}

function checkLink(entry, at, worlds, chapters, errors) {
  const { worldId, deepLinkHash: hash, bibleRef } = entry;
  const fail = reason => errors.push(`${at} ${hash} ${reason}`);
  const kind = entry.chart ?? entry.kind;
  if (bibleRef || kind === "bible") {
    const { code, cv } = bibleRef ?? {};
    const match = /^([1-9]\d*):([1-9]\d*)$/.exec(cv);
    if (!match || !(Number(match[2]) <= chapters[code]?.[Number(match[1]) - 1])) fail("invalid bibleRef");
    if (kind !== "bible" || hash !== `#bible/${code}/${cv}` || (entry.chart ? worldId !== "engDRA" : worldId !== undefined)) {
      fail("Bible target mismatch");
    }
    return;
  }
  const world = worlds.get(worldId);
  if (!world) return fail("unknown worldId " + worldId);
  const [head, query, extra] = String(hash).split("?");
  if (head !== "#" + worldId || extra !== undefined) return fail("worldId and hash disagree");
  const g = world.geography;
  const chart = g.chart || "land";
  if (kind !== chart && !(kind === "map" && ["land", "stars", "elevation"].includes(chart))) fail("wrong chart " + kind);
  const params = new URLSearchParams(query);
  const preset = g.dynamic?.presets?.find(p => p.id === params.get("preset"));
  const needsControls = ["proj", "mode", "focus", "lens", "step"].some(key => params.has(key));
  const controls = needsControls ? { timeline, genealogy, diagram }[chart]?.describeControls(g) : null;
  const choices = {
    proj: controls?.projections, mode: controls?.modes, lens: controls?.lenses,
    focus: chart === "genealogy" ? g.nodes : controls?.entities,
  };
  for (const [key, value] of params) {
    const issue = parameterError(chart, key, value, controls, g.spec);
    if (issue) {
      fail(issue);
      continue;
    }
    if (Object.hasOwn(choices, key) && !choices[key]?.some(item => item.id === value)) fail("unknown " + key + " " + value);
    if (!value || params.getAll(key).length !== 1) fail("empty or repeated " + key);
    if (key === "event" && (chart !== "timeline" || !g.events?.some(e => e.id === value))) fail("unknown event " + value);
    if (key === "visit" && !world.books.some(b => b.routes.some(r => r.visits?.some(v => v.id === value)))) fail("unknown visit " + value);
    if (key === "node" && (chart !== "genealogy" || !g.nodes?.some(n => n.id === value))) fail("unknown node " + value);
    if (key === "preset" && !preset) fail("unknown preset " + value);
    if (key === "item") {
      if (chart !== "diagram") return fail("item requires a diagram");
      const view = { ...preset, ...Object.fromEntries(params) };
      if (params.has("focus")) view.focusId = params.get("focus");
      else if (g.archetype === "board" && Array.isArray(g.spec) &&
        g.spec.some(m => m.onFocus === value || (m.id === value && m.onFocus))) {
        view.focusId = value;
      }
      const scene = diagram.prepare(g, view);
      diagram.buildScene({}, g, scene, world, { dynamicView: view });
      if (!scene.hitById.has(value)) fail("unknown item " + value);
    }
  }
}

function checkVisitLinks(book, at, worlds, chapters, errors) {
  for (const route of book.routes ?? []) {
    for (const visit of route.visits ?? []) {
      for (const [i, { hash }] of (visit.links ?? []).entries()) {
        const where = `${at} ${visit.id}.links[${i}]`;
        const match = visitTargetPattern.exec(hash);
        if (!match) {
          errors.push(`${where} invalid visit target ${hash}`);
          continue;
        }
        const kind = { event: "timeline", item: "diagram" }[match[2]] ?? worlds.get(match[1])?.geography.chart ?? "land";
        checkLink({ worldId: match[1], kind, deepLinkHash: hash }, where, worlds, chapters, errors);
      }
    }
  }
}

function lintCanon({ worlds, chapters, entities = [], comparisons, tours }) {
  const errors = [];
  // Visits can link to sheets later in the catalogue.
  const index = new Map();
  for (const world of worlds) {
    if (index.has(world.id)) errors.push("duplicate worldId " + world.id);
    index.set(world.id, world);
  }
  for (const { id, geography: g, books = [] } of worlds) {
    const at = id + "/geography.json";
    checkRefs(g, g.sources?.length ?? 0, at, errors);
    books.forEach((b, i) => {
      const where = id + ".books[" + i + "]";
      checkRefs(b, b.sources?.length ?? 0, where, errors);
      checkVisitLinks(b, where, index, chapters, errors);
    });
    checkRelations(g, at, errors);
    if (g.archetype === "ledger") checkLedger(g.spec, at, errors);
    if (g.archetype === "concordance") {
      // Gutenberg 2701 was independently tokenized for the Melville dossier.
      const measured = id === "moby-dick-concordance"
        ? require("../research/scenes-v2/moby-dick.json").concordance.rows : null;
      checkConcordance(g.spec, at, errors, measured);
    }
  }
  const verseCount = Object.values(chapters).flat().reduce((a, b) => a + b, 0);
  checkRefs(entities, verseCount, "bible/index.json.entities", errors);
  for (const atlas of comparisons.atlases) {
    atlas.entries.forEach((entry, i) => checkLink(entry, `comparisons.json ${atlas.id}[${i}]`, index, chapters, errors));
  }
  for (const tour of tours.tours) {
    for (const stop of tour.stops) checkLink(stop, `tours.json ${tour.id}/${stop.id}`, index, chapters, errors);
  }
  return errors;
}

if (require.main === module) {
  try {
    const corpus = loadCorpus();
    const errors = lintCanon(corpus);
    for (const error of errors) console.error(error);
    console.log(`${corpus.worlds.length} sheets, ${errors.length} errors`);
    if (errors.length) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { loadCorpus, lintCanon, parameterError };
