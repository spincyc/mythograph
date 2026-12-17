// Compare current sheets with the fixed population at 0d0aa65. Never
// recalibrate against today's versions of the same IDs.
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const { compile, defaultSpec } = require("../engine/spec");
const { weakDomain } = require("./citation-domains");

const original = "0d0aa65ca81de29a97ad4d29796865ac3e98d89f";
const referenceFile = path.resolve(__dirname, "../research/depth-reference.json");
const manifestFile = path.resolve(__dirname, "../research/depth-audit.json");
const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
const length = a => a?.length || 0;
const distinct = a => [...new Set(a)];
const summaryKeys = ["routes", "stops", "events", "spec", "relief", "sources"];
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
  if (g.chart === "genealogy") Object.assign(metrics, {
    nodes: length(g.nodes), unions: length(g.unions), houses: length(g.houses), edges: length(g.edges),
  });
  if (family(archetype) === "diagram:*") {
    if (!Object.hasOwn(layers, g.archetype)) throw Error("No depth rules for " + archetype);
    const names = layers[g.archetype].split(" ");
    if (g.archetype === "concordance") names.push(...(g.spec.rows ? ["rows"] : ["units", "cells"]));
    metrics.layers = Object.fromEntries(names.map(key => [key, length(key.split(".").reduce((p, k) => p?.[k], g.spec))]));
  }
  if (board.length) metrics.claims = board.filter(m => m.id && m.note && m.locator).length;
  return { sheet: w.id, chart, archetype, metrics, weak: urls.filter(weakDomain).sort() };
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
    case "genealogy": return { routes: 4, stops: 20, sources: 6, dirBytes: 28 * 1024 };
    case "elevation": return { structures: 350, routes: 6, stops: 30, passages: 15, sources: 5 };
    case "stars": return { routes: 10, stops: 45, passages: 15, sources: 6 };
    case "diagram:board": return { spec: 50, sources: 4 };
    case "diagram:*": return { dirBytes: 20 * 1024, sources: 4,
      layers: Object.fromEntries(Object.keys(m.layers).map(k => [k, core.has(k) ? 4 : 1])) };
    default: throw Error("No depth floor for " + chart);
  }
}

function evaluate(metrics, required) {
  const failed = [], ratios = [];
  function minimum(k, actual, floor) {
    if (!Number.isFinite(actual)) throw Error("Missing metric " + k);
    ratios.push(Math.min(1, actual / floor));
    if (actual < floor) failed.push(k + ": " + actual + " < " + floor);
  }
  for (const [k, floor] of Object.entries(required)) {
    if (k === "routesOrStops") {
      const [routes, stops] = floor;
      ratios.push(Math.min(1, Math.max(metrics.routes / routes, metrics.stops / stops)));
      if (metrics.routes < routes && metrics.stops < stops)
        failed.push("routes: " + metrics.routes + " < " + routes + " and stops: " + metrics.stops + " < " + stops);
    } else if (k === "coastVertices") {
      // An inland sheet has no coast to test. Extra polygons cannot offset a box.
      if (metrics.coastVertices.length) minimum(k, Math.min(...metrics.coastVertices), floor);
    } else if (k === "layers") {
      for (const [name, limit] of Object.entries(floor)) minimum("layers." + name, metrics.layers[name], limit);
    } else minimum(k, metrics[k], floor);
  }
  return { failed, depthScore: ratios.reduce((a, b) => a + b, 0) / ratios.length };
}

function measureAll(worlds, data) {
  const dirs = new Map(read(path.join(data, "collection.json")).maps.map(file => {
    const dir = path.dirname(path.join(data, file));
    return [read(path.join(data, file)).id, dir];
  }));
  return worlds.map(w => {
    const dir = dirs.get(w.id);
    const bytes = fs.readdirSync(dir).filter(f => f.endsWith(".json"))
      .reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
    return measure(w, bytes);
  });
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
      const weak = distinct((plate.sources || []).map(s => s[1]).filter(weakDomain)).sort();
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

function audit(model, data = path.dirname(defaultSpec), baseline = read(referenceFile)) {
  const { worlds, works } = model;
  const { groups, owner } = owners(works, data);
  const orig = new Set(baseline.sheets.map(r => r.sheet));
  if (orig.size !== 288 || baseline.revision !== original) throw Error("Invalid reference population");
  const thresholdsByFamily = thresholds(baseline.sheets);
  const sheets = measureAll(worlds, data).map((row, i) => {
    const { sheet, chart, archetype, metrics: m } = row;
    const w = worlds[i], group = owner(w);
    const origin = orig.has(sheet) ? "orig" : "new";
    const required = floors(archetype, m);
    const { failed, depthScore } = evaluate(m, required);
    const { p10, p25 } = thresholdsByFamily[chart];
    const band = m.dirBytes < p10 ? "belowP10" : m.dirBytes < p25 ? "belowP25" : "atOrAboveP25";
    // A volume-wide title may have a much narrower reading than the count implies.
    if (sheet === "war-and-peace-roads" && !w.books.some(b => b.routes.some(r =>
      r.visits?.some(v => /\bBook [1-8],/i.test(v.locator)))))
      failed.push("scope: no pre-1812 journey with a book and chapter");
    if (sheet === "sorcerers-house-timeline") {
      const letters = distinct(w.geography.events.map(e => /\bLetter (\d+)\b/i.exec(e.locator)?.[1])
        .filter(n => n >= 1 && n <= 44));
      if (letters.length < 44) failed.push("letter coverage: " + letters.length + " < 44");
      if (!m.passages) failed.push("passages: 0 < 1");
    }
    const stub = depthScore < 0.5 || band === "belowP10" || (chart === "genealogy" && !m.routes) ||
      (chart === "land" && m.routes <= 2) || (archetype === "diagram:board" && m.spec < 25);
    const priority = stub ? "P0" : band === "belowP25" || (failed.length && origin === "new") ? "P1" : "P2";
    if (band !== "atOrAboveP25")
      failed.push("dirBytes: " + m.dirBytes + " < historical p25 " + p25);
    failed.push(...citationFailures(row.weak));
    return { ...row, group, origin, status: stub ? "stub" : failed.length ? "thin" : "pass",
      priority, required, depthScore, band, deficits: failed };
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
module.exports = { audit, evaluate, floors, measure, medians, report, summary, format, thresholds, pct, family };
