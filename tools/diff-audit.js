#!/usr/bin/env node
// Compare atlas sheet content inventories against a base git ref to surface silent losses.
// Usage: node tools/diff-audit.js [--base <ref>] [--strict] [--allow-loss id:metric,...] [sheet ...]
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");

function parseArgs(argv) {
  let base = "HEAD";
  let strict = false;
  const allowLoss = new Set();
  const sheets = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--base" && argv[i + 1]) base = argv[++i];
    else if (a === "--strict") strict = true;
    else if (a === "--allow-loss" && argv[i + 1]) {
      for (const item of argv[++i].split(",")) if (item.trim()) allowLoss.add(item.trim());
    } else if (!a.startsWith("-")) sheets.push(a);
  }
  return { base, strict, allowLoss, sheets };
}

function gitShowJSON(ref, relPath) {
  try {
    const raw = execFileSync("git", ["show", `${ref}:${relPath}`], {
      cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
    });
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function readDiskJSON(relPath) {
  const abs = path.join(ROOT, relPath);
  if (!fs.existsSync(abs)) return null;
  return JSON.parse(fs.readFileSync(abs, "utf8"));
}

function labelOf(item) {
  if (!item) return "";
  if (typeof item === "string") return item;
  return item.text || item.name || item.label || item.id || "";
}

function listLabels(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.map(labelOf).filter(Boolean);
  if (typeof val === "object") return Object.keys(val);
  return [];
}

function collectInventory(sheetId, readJSON) {
  const dir = `data/${sheetId}`;
  const map = readJSON(`${dir}/map.json`);
  if (!map) return null;
  const geo = readJSON(`${dir}/${map.geography || "geography.json"}`) || {};
  const places = map.places ? (readJSON(`${dir}/${map.places}`) || {}) : {};
  const books = (map.books || []).map(f => readJSON(`${dir}/${f}`)).filter(Boolean);

  let routes = 0, stops = 0, passages = 0;
  for (const b of books) {
    for (const r of b.routes || []) {
      routes++;
      stops += (r.stops || []).length;
    }
    passages += (b.passages || []).length;
  }

  return {
    chart: geo.chart || "land",
    events: (geo.events || []).map(e => e.id).filter(Boolean),
    tracks: (geo.tracks || []).length,
    links: (geo.links || []).length,
    structures: (geo.structures || []).length,
    objects: (geo.objects || []).length,
    lines: (geo.lines || []).length,
    clouds: (geo.clouds || []).length,
    coasts: (geo.coasts || []).length,
    nodes: (geo.nodes || []).map(n => n.id).filter(Boolean),
    edges: (geo.edges || []).length,
    spec: Array.isArray(geo.spec) ? geo.spec.length : 0,
    settlements: Object.keys(places.settlements || {}),
    estimates: Object.keys(places.estimates || {}),
    titles: listLabels(places.titles),
    details: listLabels(places.details),
    routes,
    stops,
    passages,
  };
}

function diffSets(beforeArr, afterArr) {
  const b = new Set(beforeArr), a = new Set(afterArr);
  return {
    removed: [...b].filter(x => !a.has(x)),
    added: [...a].filter(x => !b.has(x)),
  };
}

function changedSheets(base) {
  const out = execFileSync("git", ["status", "--porcelain", "--", "data/"], { cwd: ROOT, encoding: "utf8" });
  const ids = new Set();
  for (const line of out.split("\n")) {
    const m = line.match(/data\/([^/\s]+)\//);
    if (m && fs.existsSync(path.join(DATA, m[1], "map.json"))) ids.add(m[1]);
  }
  if (base !== "HEAD") {
    const diffOut = execFileSync("git", ["diff", "--name-only", base, "--", "data/"], { cwd: ROOT, encoding: "utf8" });
    for (const line of diffOut.split("\n")) {
      const m = line.match(/^data\/([^/]+)\//);
      if (m) ids.add(m[1]);
    }
  }
  return [...ids].sort();
}

function auditSheet(sheetId, base, allowLoss) {
  const before = collectInventory(sheetId, p => gitShowJSON(base, p));
  const after = collectInventory(sheetId, readDiskJSON);
  if (!before && !after) return null;
  if (!before) return { sheetId, status: "added", after, regressions: [], changes: [] };
  if (!after) return { sheetId, status: "deleted", before, regressions: [`${sheetId}:sheet deleted`], changes: [] };

  const countMetrics = [
    ["events", before.events.length, after.events.length, "loss"],
    ["tracks", before.tracks, after.tracks, "info"],
    ["links", before.links, after.links, "info"],
    ["structures", before.structures, after.structures, "drop30"],
    ["objects", before.objects, after.objects, "drop30"],
    ["lines", before.lines, after.lines, "info"],
    ["clouds", before.clouds, after.clouds, "info"],
    ["coasts", before.coasts, after.coasts, "info"],
    ["nodes", before.nodes.length, after.nodes.length, "loss"],
    ["edges", before.edges, after.edges, "info"],
    ["spec", before.spec, after.spec, "info"],
    ["settlements", before.settlements.length, after.settlements.length, "loss"],
    ["titles", before.titles.length, after.titles.length, "loss"],
    ["details", before.details.length, after.details.length, "loss"],
    ["estimates", before.estimates.length, after.estimates.length, "info"],
    ["routes", before.routes, after.routes, "loss"],
    ["stops", before.stops, after.stops, "info"],
  ];

  const changes = [];
  const regressions = [];
  for (const [key, b, a, rule] of countMetrics) {
    if (b === a) continue;
    changes.push({ key, before: b, after: a, delta: a - b });
    const allowKey = `${sheetId}:${key}`;
    if (allowLoss.has(allowKey) || allowLoss.has(`*:${key}`)) continue;
    if (rule === "loss" && a < b) {
      regressions.push(`${sheetId}:${key} dropped ${b} -> ${a} (${a - b})`);
    } else if (rule === "drop30" && b >= 6 && a < b * 0.7) {
      regressions.push(`${sheetId}:${key} dropped ${b} -> ${a} (>30% loss)`);
    }
  }

  const sets = {};
  for (const k of ["events", "nodes", "settlements", "titles", "details"]) {
    const d = diffSets(before[k], after[k]);
    if (d.removed.length || d.added.length) sets[k] = d;
  }

  return { sheetId, chart: after.chart, status: changes.length ? "changed" : "unchanged", changes, sets, regressions };
}

function main() {
  const { base, strict, allowLoss, sheets } = parseArgs(process.argv.slice(2));
  const ids = sheets.length ? sheets : changedSheets(base);
  if (!ids.length) {
    console.log(`diff-audit (${base} -> working tree): no changed sheets under data/.`);
    return;
  }
  const results = ids.map(id => auditSheet(id, base, allowLoss)).filter(Boolean);
  let totalRegressions = 0;

  console.log(`# Sheet Diff Audit (${base} -> working tree)\n`);
  console.log("| Sheet | Status | Metric Deltas | Regressions |");
  console.log("|---|---|---|---|");
  for (const r of results) {
    const deltaStr = r.status === "added"
      ? `NEW (${r.after.chart}: ${r.after.events.length} events, ${r.after.settlements.length} settlements, ${r.after.titles.length} titles)`
      : r.status === "deleted"
        ? "DELETED"
        : (r.changes.map(c => `${c.key} ${c.before}->${c.after} (${c.delta > 0 ? "+" : ""}${c.delta})`).join(", ") || "none");
    const regStr = r.regressions.length ? `**${r.regressions.length}**` : "0";
    totalRegressions += r.regressions.length;
    console.log(`| ${r.sheetId} | ${r.status} | ${deltaStr} | ${regStr} |`);
  }

  for (const r of results) {
    if (!r.sets || !Object.keys(r.sets).length) continue;
    console.log(`\n## ${r.sheetId}`);
    for (const [k, d] of Object.entries(r.sets)) {
      if (d.removed.length) console.log(`- removed ${k} (${d.removed.length}): ${d.removed.slice(0, 15).join(", ")}${d.removed.length > 15 ? " ..." : ""}`);
      if (d.added.length) console.log(`- added ${k} (${d.added.length}): ${d.added.slice(0, 15).join(", ")}${d.added.length > 15 ? " ..." : ""}`);
    }
  }

  if (totalRegressions) {
    console.log(`\nRegressions flagged (${totalRegressions}):`);
    for (const r of results) for (const msg of r.regressions) console.log(`  - ${msg}`);
    if (strict) process.exit(1);
  }
}

if (require.main === module) main();
module.exports = { auditSheet, collectInventory };
