// Compare current sheets with the fixed population at 0d0aa65. Never
// recalibrate against today's versions of the same IDs.
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile, defaultSpec } = require("../engine/spec");
const { weakDomain, weakLinks } = require("./citation-domains");

const original = "0d0aa65ca81de29a97ad4d29796865ac3e98d89f";
const referenceFile = path.resolve(__dirname, "../research/depth-reference.json");
const manifestFile = path.resolve(__dirname, "../research/depth-audit.json");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const length = a => a?.length || 0;
const distinct = a => [...new Set(a)];
const summaryKeys = ["routes", "stops", "events", "spec", "relief", "sources"];
// Lower decile of each graph dimension in the original 28 genealogies.
// This is the compact-graph alternative to the 28 KiB floor.
const graph = { nodes: 24, unions: 3, houses: 4, edges: 11 };
// The compiler checks types and references. Require the content layers of
// each analytical form as well, even when a schema permits an empty array.
const layers = {
  mandala: "dial.phases tracks nodes bridges chords callouts panels legend.encodings",
  cosmology: "astrolabe.rings astrolabe.nodes spine.steps matrix.rows matrix.columns legend",
  "faction-board": "edgeTypes hub.facets zones edges ledgers",
  epistemic: "containers entities transfers tiers key.boundaries",
  "cast-hierarchy": "groups tiers vectors splitPanel.columns matrixPanel.rows",
  flow: "stages strands counterThreads artifacts metricSeries.biomes ledger.phases",
  "phase-space": "xAxis.bands yAxis.bands quadrants contours frontiers entities vectors legend strip.milestones",
  ledger: "accounts entries anchors notes",
  testimony: "propositions carriers witnesses actions attributions",
  matrix: "groups columns rows cells.phase cells.swatch ribbons.tracks motifs.lanes substrip.items",
  concordance: "motifs excerpts anchors",
  forks: "stages states gates transitions anchors",
  itinerary: "stations travelers panels samples",
  score: "sections staves cues anchors",
};
const core = new Set("nodes astrolabe.nodes edges entities vectors stages entries actions columns rows motifs states stations cues".split(" "));

function family(archetype) {
  if (archetype === "diagram:board") return archetype;
  return archetype.startsWith("diagram:") ? "diagram:*" : archetype.split(":")[0];
}
function measure(w, dirBytes) {
  const g = w.geography, land = w.land || {};
  const routes = w.books.flatMap(b => b.routes);
  const urls = distinct([...(g.sources || []), ...w.books.flatMap(b => b.sources || [])]);
  const board = g.archetype === "board" ? g.spec : [];
  const coasts = (land.coast || []).map(polygon => distinct(polygon.map(p => JSON.stringify(p))).length);
  const terrain = ["rivers", "hills", "ridges"].flatMap(k => land[k] || []);
  const chart = g.chart || "land";
  const archetype = g.archetype ? chart + ":" + g.archetype : chart;
  const metrics = {
    routes: routes.length, stops: routes.reduce((n, r) => n + r.stops.length, 0),
    passages: length(w.passages), sources: length(g.sources), relief: terrain.length, survey: !!g.survey,
    events: length(g.events), tracks: length(g.tracks),
    links: length(g.links), structures: length(g.structures), spec: Object.keys(g.spec || {}).length, dirBytes,
  };
  if (chart === "land") metrics.coastVertices = coasts;
  if (g.archetype === "braid") metrics.strands = length(g.ribbons);
  if (g.brief) metrics.brief = true;
  if (g.chart === "genealogy") Object.assign(metrics, {
    nodes: length(g.nodes), unions: length(g.unions), houses: length(g.houses), edges: length(g.edges),
    edgeKinds: distinct((g.edges || []).map(e => e.kind)).length,
    annotations: length(g.annotations),
    capsules: distinct((g.nodes || []).map(n => n.capsule).filter(Boolean)).length,
    forms: (g.nodes || []).reduce((n, x) => n + length(x.forms), 0),
  });
  if (family(archetype) === "diagram:*") {
    if (!Object.hasOwn(layers, g.archetype)) throw Error("No depth rules for " + archetype);
    const names = layers[g.archetype].split(" ");
    if (g.archetype === "concordance") names.push(...(g.spec.rows ? ["rows"] : ["units", "cells"]));
    metrics.layers = Object.fromEntries(names.map(key => [key, length(key.split(".").reduce((p, k) => p?.[k], g.spec))]));
  }
  if (board.length) metrics.claims = board.filter(m => m.id && m.note && m.locator).length;
  return { sheet: w.id, chart, archetype, metrics, weak: distinct(urls.flatMap(weakLinks)).sort() };
}

function pct(values, p) {
  if (!values.length) return 0;
  const sorted = values.toSorted((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];
}
function medians(rows, keys = summaryKeys) {
  return Object.fromEntries(keys.map(k => [k, pct(rows.map(r => r.metrics[k]), 0.5)]));
}
function thresholds(rows) {
  return Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.chart)).map(([name, items]) => {
    const bytes = items.map(r => r.metrics.dirBytes);
    return [name, { count: items.length, p10: pct(bytes, 0.1), p25: pct(bytes, 0.25), p50: pct(bytes, 0.5) }];
  }));
}
function floors(chart, m) {
  switch (family(chart)) {
    case "land": return m.survey ? { routes: 8, stops: 60, passages: 30, sources: 5 }
      : { routes: 8, stops: 40, passages: 18, sources: 5, relief: 6, coastVertices: 5 };
    case "timeline": return { events: 28, [chart === "timeline:braid" ? "strands" : "tracks"]: 3, links: 4, routesOrStops: [5, 40], sources: 6 };
    case "genealogy": {
      if (m?.brief) return { nodes: 12, edges: 8, edgeKinds: 2, sources: 6 };
      const compact = m?.dirBytes < 28 * 1024 && Object.entries(graph).every(([k, n]) => m[k] >= n);
      return { nodes: 10, edges: 6, edgeKinds: 2, sources: 6, ...(compact ? graph : { dirBytes: 28 * 1024 }) };
    }
    case "elevation": return m?.brief
      ? { routes: 4, stops: 16, passages: 8, sources: 5 }
      : { structures: 350, routes: 6, stops: 30, passages: 15, sources: 5 };
    case "stars": return { routes: 10, stops: 45, passages: 15, sources: 6 };
    case "diagram:board": return { spec: 50, sources: 4 };
    case "diagram:*": return { dirBytes: 20 * 1024, sources: 4,
      layers: Object.fromEntries(Object.keys(m.layers).map(k => [k, core.has(k) ? 4 : 1])) };
    default: throw Error("No depth floor for " + chart);
  }
}

function evaluate(metrics, required) {
  const failed = [], ratios = [];
  let missing = 0;
  function minimum(k, actual, floor) {
    if (!Number.isFinite(actual)) throw Error("Missing metric " + k);
    ratios.push(Math.min(1, actual / floor));
    missing += Math.max(0, floor - actual);
    if (actual < floor) failed.push(k + ": " + actual + " < " + floor);
  }
  for (const [k, floor] of Object.entries(required)) {
    if (k === "routesOrStops") {
      const [routes, stops] = floor;
      ratios.push(Math.min(1, Math.max(metrics.routes / routes, metrics.stops / stops)));
      missing += Math.max(0, Math.min(routes - metrics.routes, stops - metrics.stops));
      if (metrics.routes < routes && metrics.stops < stops)
        failed.push("routes: " + metrics.routes + " < " + routes + " and stops: " + metrics.stops + " < " + stops);
    } else if (k === "coastVertices") {
      // An inland sheet has no coast to test. Extra polygons cannot offset a box.
      if (metrics.coastVertices.length) minimum(k, Math.min(...metrics.coastVertices), floor);
    } else if (k === "layers") {
      for (const [name, limit] of Object.entries(floor)) minimum("layers." + name, metrics.layers[name], limit);
    } else minimum(k, metrics[k], floor);
  }
  return { failed, missing, depthScore: ratios.reduce((a, b) => a + b, 0) / ratios.length };
}

// Keep the requested raw counts and normalized score reproducible. A second
// check catches cases where repeats alone would turn a shortfall into a pass.
function integrity(w, metrics, required) {
  const failures = [];
  function verify(key, count) {
    if (metrics[key] >= required[key] && count < required[key])
      failures.push("distinct " + key + ": " + count + " < " + required[key]);
  }
  const g = w.geography;
  verify("sources", distinct(g.sources.map(s => s.trim().replace(/\s+/g, " "))).length);
  if (required.routes || required.routesOrStops) {
    // The same places can carry two readings. Keep both only when the
    // evidence differs. A two-stop scene counts only with separate cited
    // visits, as in the returns to the lumber room in The Trial.
    const paths = [...new Map(w.books.flatMap(book => book.routes).filter(r =>
      (r.stops.length > 2 && new Set(r.stops).size > 1) ||
      (r.visits?.length === 2 && r.visits[0].locator !== r.visits[1].locator)).map(r => [
      JSON.stringify([r.stops, r.visits?.map(v => v.locator)]), r])).values()];
    const stops = paths.reduce((n, r) => n + r.stops.length, 0);
    const or = required.routesOrStops;
    if (or && (metrics.routes >= or[0] || metrics.stops >= or[1]) && paths.length < or[0] && stops < or[1])
      failures.push("distinct journeys: " + paths.length + " < " + or[0] + " and stops: " + stops + " < " + or[1]);
    if (!or) {
      verify("routes", paths.length);
      verify("stops", stops);
    }
  }
  const unique = rows => distinct((rows || []).map(row => JSON.stringify(row))).length;
  if (required.passages) verify("passages", unique(w.passages));
  if (required.relief) verify("relief", ["ridges", "rivers", "hills"].reduce((n, k) => n + unique(w.land?.[k]), 0));
  if (required.structures) verify("structures", unique(g.structures));
  if (required.events) verify("events", unique(g.events.map(e => [e.name, e.locator, e.track])));
  if (required.spec) {
    verify("spec", unique(g.spec));
    if (metrics.spec >= required.spec && (!metrics.claims || distinct(g.spec.map(m => m.mark)).length < 2))
      failures.push("board: missing sourced claims or visual layers");
  }
  return failures;
}

// Only individually documented readings can receive a reduced narrative
// floor. A short excerpt, an episode or a small directory is never evidence
// of the length of the complete work. No exemptions have been granted.
const shortStories = {};
function storyFloors(entry, w, works, sheetCount, required) {
  if (entry.form !== "short story" || !Number.isInteger(entry.words) || entry.words < 1 || entry.words >= 15000 ||
      !entry.edition?.trim() || !entry.evidence?.trim() || weakLinks(entry.evidence).length ||
      sheetCount !== 1 || works.length !== 1 || works[0].id !== entry.work || w.books.length > 1)
    throw Error("Invalid short-story evidence for " + w.id);
  const adjusted = { ...required };
  for (const [key, n] of Object.entries(entry.minimum)) {
    if (!["routes", "stops", "events", "links", "passages", "structures", "spec"].includes(key) ||
        !Number.isInteger(n) || n < 1 || !(n < required[key])) throw Error("Invalid short-story floor for " + w.id);
    adjusted[key] = n;
  }
  return adjusted;
}

function polygonStats(points) {
  if (!Array.isArray(points) || !points.length) return { area: 0, vertices: 0 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of points) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  const last = points[points.length - 1];
  const closed = points.length > 1 && points[0][0] === last[0] && points[0][1] === last[1];
  return { area: (x1 - x0) * (y1 - y0), vertices: closed ? points.length - 1 : points.length };
}

function genealogyOrphans(g) {
  const nodes = g.nodes || [];
  if (nodes.length <= 1) return [];
  const connected = new Set();
  for (const u of g.unions || []) {
    const members = [...(u.partners || []), ...(u.children || [])];
    if (members.length > 1) for (const id of members) connected.add(id);
  }
  for (const e of g.edges || []) {
    if (e.from && e.to && e.from !== e.to) {
      connected.add(e.from);
      connected.add(e.to);
    }
  }
  const byCapsule = new Map();
  for (const n of nodes) {
    if (!n.capsule) continue;
    const list = byCapsule.get(n.capsule) || [];
    list.push(n.id);
    byCapsule.set(n.capsule, list);
  }
  for (const members of byCapsule.values()) {
    if (members.length > 1) for (const id of members) connected.add(id);
  }
  return nodes.filter(n => !connected.has(n.id) && !/deliberately isolated/i.test(n.note || ""));
}

function craftChecks(w) {
  const findings = [];
  const g = w.geography || {};
  const chart = g.chart || "land";

  // 1. Anti-micro-primitive check (elevation)
  if (chart === "elevation" && g.structures?.length) {
    const st = g.structures;
    let micro = 0, microRect4 = 0, rect4 = 0, curved = 0;
    for (const s of st) {
      const { area, vertices } = polygonStats(s.points);
      if (area <= 625) {
        micro++;
        if (vertices === 4) microRect4++;
      }
      if (vertices === 4) rect4++;
      if (vertices >= 10) curved++;
    }
    const microPct = micro / st.length;
    const microRect4Pct = microRect4 / st.length;
    const rect4Pct = rect4 / st.length;
    const curvedPct = curved / st.length;
    const hasKitComposition = curvedPct >= 0.25 || ((g.objects?.length || 0) >= 4 && rect4Pct <= 0.60);
    if (microRect4Pct > 0.30 || (!hasKitComposition && (microPct > 0.30 || rect4Pct > 0.60))) {
      findings.push(
        `craft: micro-primitive stuffing (${Math.round(microPct * 100)}% <= 625 sq, ${Math.round(rect4Pct * 100)}% 4-vertex rects)`,
      );
    }
  }

  // 2. Anti-duplicate-note & anti-fake-preset checks (timelines)
  if (chart === "timeline") {
    const evs = g.events || [];
    const routes = (w.books || []).flatMap(b => b.routes || []);
    if (routes.length >= 2 && evs.length) {
      const evNotes = new Set(evs.map(e => (e.note || "").trim()).filter(Boolean));
      const visits = routes.flatMap(r => r.visits || []);
      const matched = visits.filter(v => v.note && evNotes.has(v.note.trim())).length;
      if (visits.length >= 4 && matched / visits.length > 0.25) {
        findings.push(`craft: duplicate route/timeline notes (${matched}/${visits.length})`);
      }
    }
    const presets = g.dynamic?.presets || [];
    if (evs.length && presets.length) {
      const withWorldT = evs.filter(e => e.worldT !== undefined);
      const anyWorldDiff = withWorldT.some(e => e.worldT !== e.t) || evs.some(e => e.properT !== undefined && e.properT !== e.t);
      const byT = [...evs].sort((a, b) => (a.t ?? 0) - (b.t ?? 0)).map(e => e.id);
      const byRO = [...evs].sort((a, b) => (a.readingOrder ?? a.t ?? 0) - (b.readingOrder ?? b.t ?? 0)).map(e => e.id);
      const readingMatchesT = byT.every((id, i) => byRO[i] === id);
      for (const p of presets) {
        const claimsUnrolled = /\b(unroll\w*|story[- ]?order|diegetic)\b/i.test((p.id || "") + " " + (p.label || "")) ||
          p.projection === "unrolled";
        if (!claimsUnrolled) continue;
        if (!anyWorldDiff && (withWorldT.length > 0 || readingMatchesT)) {
          findings.push(`craft: fake unrolled preset ${p.id} (worldT === t on 100% of events)`);
        }
      }
    }
  }

  // 3. Anti-orphan check (genealogy & testimony diagrams)
  if (chart === "genealogy") {
    const orphans = genealogyOrphans(g);
    if (orphans.length) {
      findings.push(`craft: ${orphans.length} orphaned node${orphans.length === 1 ? "" : "s"} (${orphans.slice(0, 3).map(n => n.id).join(", ")})`);
    }
  }
  if (chart === "diagram" && g.archetype === "testimony" && g.spec) {
    const sp = g.spec;
    const carriers = sp.carriers || [];
    const actions = sp.actions || [];
    const attributions = sp.attributions || [];
    const carrierProps = new Set(carriers.flatMap(c => [c.contentKey, c.proposition, ...(c.propositions || []), c.propId].filter(Boolean)));
    const actionProps = new Set(actions.flatMap(a => [a.contentKey, a.proposition, ...(a.propositions || []), a.propId].filter(Boolean)));
    const orphanProps = (sp.propositions || []).filter(p =>
      !carrierProps.has(p.id) && !carrierProps.has(p.key) &&
      !actionProps.has(p.id) && !actionProps.has(p.key) &&
      !/deliberately isolated/i.test(p.note || p.summary || ""),
    );
    if (orphanProps.length) {
      findings.push(`craft: ${orphanProps.length} zero-carrier proposition${orphanProps.length === 1 ? "" : "s"} (${orphanProps.map(p => p.id).join(", ")})`);
    }
    const activeWitnesses = new Set([
      ...actions.flatMap(a => [a.actor, a.witness, a.from, a.to, a.agent, a.recipient, ...(a.actors || [])].filter(Boolean)),
      ...attributions.flatMap(a => [a.witness, a.actor, a.agent, a.witnessId].filter(Boolean)),
    ]);
    const orphanWitnesses = (sp.witnesses || []).filter(wt =>
      !activeWitnesses.has(wt.id) && !activeWitnesses.has(wt.name) && !/deliberately isolated/i.test(wt.note || ""),
    );
    if (orphanWitnesses.length) {
      findings.push(`craft: ${orphanWitnesses.length} disconnected witness${orphanWitnesses.length === 1 ? "" : "es"} (${orphanWitnesses.map(wt => wt.id).join(", ")})`);
    }
  }

  return findings;
}

function scopeCoverage(w, m, group) {
  const failed = [];
  const g = w.geography || {};
  // A volume-wide title may have a much narrower reading than the count implies.
  if (w.id === "war-and-peace-roads") {
    const visits = w.books.flatMap(b => b.routes.flatMap(r => r.visits || []));
    const books = new Set(visits.flatMap(v => [...v.locator.matchAll(/\bBook (\d+),/gi)].map(match => +match[1])));
    const absent = Array.from({ length: 15 }, (_, i) => i + 1).filter(n => !books.has(n));
    if (absent.length) failed.push("scope: no located visits for book " + absent.join(", "));
  }
  const isSorcerersCorrespondence = w.id === "sorcerers-house-timeline" ||
    (group === "sorcerers-house" && g.chart === "diagram" && g.archetype === "board");
  if (isSorcerersCorrespondence) {
    const texts = g.chart === "timeline"
      ? (g.events || []).map(e => e.locator || "")
      : (g.spec || []).flatMap(mk => [mk.locator, mk.label, mk.title, mk.name, mk.text, mk.note].filter(Boolean));
    const letters = distinct(texts.flatMap(s => [...String(s).matchAll(/\bLetter\s+(\d+)\b/gi)].map(match => +match[1]))
      .filter(n => n >= 1 && n <= 44));
    if (letters.length < 44) failed.push("letter coverage: " + letters.length + " < 44");
    if (g.chart === "timeline" && !m.passages) failed.push("passages: 0 < 1");
    if (g.chart === "diagram" && g.archetype === "board" &&
        !texts.some(s => /\bcompiler[’']?s?\s+note\b/i.test(String(s)))) {
      failed.push("letter coverage: missing Compiler’s Note");
    }
  }
  return failed;
}

function directoryBytes(dir) {
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += directoryBytes(full);
    else if (entry.isFile() && entry.name.endsWith(".json")) total += fs.statSync(full).size;
  }
  return total;
}
function measureAll(worlds, data) {
  return worlds.map(w => measure(w, directoryBytes(path.join(data, w.id))));
}
// The same family p25 and structural floors apply before registration.
// Keep p25 separate from depthScore so bytes cannot offset a missing layer.
let registrationLimits;
function checkNewMap(spec) {
  const [w] = compile({ spec, reliefTier: "none" }).worlds;
  const row = measure(w, directoryBytes(path.dirname(spec)));
  const required = floors(row.archetype, row.metrics);
  const result = evaluate(row.metrics, required);
  result.failed.push(...integrity(w, row.metrics, required));
  result.failed.push(...craftChecks(w));
  registrationLimits ??= thresholds(read(referenceFile).sheets);
  const { deficits } = classify(row, "new", registrationLimits[row.chart], result);
  if (deficits.length) throw Error("Depth check failed for " + w.id + " — " + deficits.join(", "));
}
// Freeze the original IDs and the file sizes observed in the cold audit.
// The two snapshots differ: some original directories were edited on main.
function reference(spec, cohort) {
  const root = path.dirname(cohort);
  const ids = new Set(fs.readdirSync(root).filter(id => fs.existsSync(path.join(root, id, "map.json"))));
  const { worlds } = compile({ reliefTier: "none", spec });
  const sheets = measureAll(worlds.filter(w => ids.has(w.id)), path.dirname(spec))
    .map(({ sheet, chart, metrics }) => ({ sheet, chart, metrics }));
  if (ids.size !== 288 || sheets.length !== ids.size) throw Error("Expected the 288 original sheets");
  return { revision: original, measuredAt: "e7d32d1c82a5c706284426cb67a9fdc733ef08c3", sheets };
}
function owners(works, data) {
  const groups = new Map(works.entries.map(w => [w.id, w.group]));
  const titles = new Map(read(path.join(data, "taxonomy.json")).collections.map(c => [c.title, c.id]));
  const known = new Set(groups.values());
  return { groups, owner: w => {
    const group = w.companion || titles.get(w.title);
    if (!known.has(group)) throw Error("No research group for " + w.id);
    return group;
  } };
}
function plateFindings(data, groups) {
  const plates = [];
  const dir = path.join(data, "plates");
  for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".json")).sort()) {
    for (const [work, plate] of Object.entries(read(path.join(dir, file)))) {
      const weak = distinct((plate.sources || []).flatMap(([label, url]) => [...weakLinks(label), ...weakLinks(url)])).sort();
      if (!weak.length) continue;
      if (!groups.has(work)) throw Error("Unowned plate " + work);
      plates.push({ group: groups.get(work), file: "data/plates/" + file, work, weak, priority: "P2",
        deficits: citationFailures(weak) });
    }
  }
  return plates;
}
function citationFailures(weak) {
  return distinct(weak.map(weakDomain)).sort().map(domain => "weak_citation: " + domain);
}
function summary(rows) {
  const count = priority => rows.filter(r => r.status !== "pass" && r.priority === priority).length;
  return { sheets: rows.length, pass: rows.filter(r => r.status === "pass").length,
    P0: count("P0"), P1: count("P1"), P2: count("P2") };
}
function report(rows) {
  return Object.fromEntries(Object.entries(Object.groupBy(rows, r => r.chart)).map(([name, items]) =>
    [name, { sheets: items.length, ...medians(items) }]));
}

// A chapter can contain dozens of scenes. Keep known gaps open even when
// those scenes are enough to satisfy the numeric checks.
function coverage(text, ids) {
  const table = text.split("## Open narrative coverage")[1]?.split(/\n## /)[0];
  if (!table) throw Error("Missing open narrative coverage section");
  const gaps = new Map();
  for (const row of table.split("\n").filter(line => line.startsWith("|")).slice(2)) {
    const cells = row.split("|").map(s => s.trim());
    if (cells.length !== 4 || !cells[2]) throw Error("Invalid coverage row " + row);
    for (const key of cells[1].split(/,\s*/)) {
      const id = /^`([a-z0-9-]+)`$/.exec(key)?.[1];
      if (!ids.has(id) || gaps.has(id)) throw Error("Unknown or repeated coverage entry " + key);
      gaps.set(id, cells[2]);
    }
  }
  return gaps;
}

function classify(row, origin, limits, result, exception = false) {
  const { chart, archetype, metrics: m, weak } = row;
  const { failed, missing, depthScore } = result;
  const { p10, p25 } = limits;
  const band = m.dirBytes < p10 ? "belowP10" : m.dirBytes < p25 ? "belowP25" : "atOrAboveP25";
  const stub = depthScore < 0.5 || (!m.brief && band === "belowP10") ||
    (!exception && ((chart === "land" && m.routes <= 2) || (archetype === "diagram:board" && m.spec < 25)));
  const historical = !m.brief && band !== "atOrAboveP25";
  // "Minor" means the original is one item shy on a single floor.
  // Evidence, scope and integrity findings do not benefit from that rule.
  const minor = origin === "orig" && missing === 1 && failed.length === 1;
  const priority = stub ? "P0" : historical || (failed.length && !minor) ? "P1" : "P2";
  const deficits = [...failed];
  if (historical) deficits.push("dirBytes: " + m.dirBytes + " < historical p25 " + p25);
  deficits.push(...citationFailures(weak));
  return { status: stub ? "stub" : deficits.length ? "thin" : "pass", priority, depthScore, band, deficits };
}

function audit(model, data = path.dirname(defaultSpec), baseline = read(referenceFile)) {
  const { worlds, works } = model;
  const { groups, owner } = owners(works, data);
  const byGroup = Object.groupBy(worlds, owner);
  const access = path.resolve(data, "../research/volume-review/reading-access.md");
  // A data-only historical export does not have the later reading notes.
  const gaps = data === path.dirname(defaultSpec) || fs.existsSync(access) ?
    coverage(fs.readFileSync(access, "utf8"), new Set(worlds.map(w => w.id))) : new Map();
  const orig = new Set(baseline.sheets.map(r => r.sheet));
  if (orig.size !== 288 || baseline.revision !== original) throw Error("Invalid reference population");
  const thresholdsByFamily = thresholds(baseline.sheets);
  const sheets = measureAll(worlds, data).map((row, i) => {
    const { sheet, chart, archetype, metrics: m } = row;
    const w = worlds[i], group = owner(w);
    const origin = orig.has(sheet) ? "orig" : "new";
    const exception = Object.hasOwn(shortStories, sheet) && shortStories[sheet];
    const standard = floors(archetype, m);
    const required = exception ? storyFloors(exception, w, works.entries.filter(x => x.group === group),
      byGroup[group].length, standard) : standard;
    const result = evaluate(m, required);
    const { failed } = result;
    failed.push(...integrity(w, m, required));
    failed.push(...craftChecks(w));
    if (gaps.has(sheet)) failed.push("reading access: " + gaps.get(sheet));
    failed.push(...scopeCoverage(w, m, group));
    const { status, priority, ...details } = classify(row, origin, thresholdsByFamily[chart], result, exception);
    return { ...row, group, origin, status, priority, required, ...details, ...(exception ? { exception } : {}) };
  });
  const plates = plateFindings(data, groups);
  return { reference: baseline.revision, measuredAt: baseline.measuredAt, thresholds: thresholdsByFamily, counts: summary(sheets),
    medians: { original: report(baseline.sheets), current: report(sheets) }, sheets, plates };
}

function format(result) {
  // Keep each sheet on one line so a group patch has a small, reviewable diff.
  const list = rows => rows.map(row => "    " + JSON.stringify(row)).join(",\n");
  const { sheets, plates, ...rest } = result;
  return JSON.stringify(rest, null, 2).slice(0, -2) + ',\n  "sheets": [\n' + list(sheets) +
    '\n  ]' + (plates ? ',\n  "plates": [\n' + list(plates) + '\n  ]' : "") + '\n}\n';
}

if (require.main === module) {
  const { values } = parseArgs({ options: { write: { type: "string" }, reference: { type: "string" },
    spec: { type: "string", default: defaultSpec }, check: { type: "boolean" } } });
  if (values.reference) {
    fs.writeFileSync(referenceFile, format(reference(path.resolve(values.spec), path.resolve(values.reference))));
  } else {
    const spec = path.resolve(values.spec);
    const result = audit(compile({ reliefTier: "none", spec }), path.dirname(spec));
    const { sheets, pass, P0, P1, P2 } = result.counts;
    console.log(sheets, "sheets,", pass, "pass,", sheets - pass, "failing,", { P0, P1, P2 }, result.plates.length, "flagged plates");
    if (values.write) fs.writeFileSync(values.write, format(result));
    if (values.check && format(result) !== fs.readFileSync(manifestFile, "utf8"))
      throw Error("Stale depth audit. Review the changes and run node tools/depth.js --write research/depth-audit.json");
    if (!values.write && !values.check && (pass !== sheets || result.plates.length)) process.exitCode = 1;
  }
}
module.exports = { audit, checkNewMap, classify, coverage, craftChecks, directoryBytes, evaluate, floors, integrity, scopeCoverage, storyFloors, measure, medians, report, summary, format, thresholds, pct, family };
