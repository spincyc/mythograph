// Compare the cold audit on main, the point where group edits started,
// and the current branch. Only reproduction of the first two needs Git.
const fs = require("node:fs");
const { isDeepStrictEqual: same } = require("node:util");
const { weakLinks } = require("./citation-domains");

function report(cold, start, current) {
  const audits = [["Cold audit", cold], ["Starting inventory", start], ["Current inventory", current]];
  // Count addresses consistently when a legacy source string names two URLs.
  const changes = new Map(start.sheets.map(s => [s.sheet, { ...s, weak: [...new Set(s.weak.flatMap(weakLinks))].sort() }]));
  for (const [name, audit] of audits) {
    if (audit.reference !== cold.reference || audit.measuredAt !== cold.measuredAt ||
        !same(audit.thresholds, cold.thresholds)) throw Error("Different reference for " + name);
  }
  const lines = [];
  const row = cells => lines.push("| " + cells.join(" | ") + " |");
  const table = (headers, labels = 1) => {
    row(headers);
    row(headers.map((_, i) => i < labels ? "---" : "---:"));
  };
  lines.push("# Corpus depth review", "",
    "The cold audit covers the 759 sheets on `main` at `e7d32d1c`. The starting inventory on `feature/mythograph` includes earlier source and terrain repairs. The first two rows were sorted by older rules, which also failed a sheet for its bytes and its number of sources. The starting inventory is available at `f94fd117:research/depth-audit.json`.",
    "", "## Open work", "");
  table(["Revision", "Sheets", "Passing", "Failing", "P0", "P1", "P2", "Sheets with blocked sources", "Plate entries with blocked sources"]);
  for (const [name, audit] of audits) {
    const { sheets, pass, P0, P1, P2 } = audit.counts;
    row([name, sheets, pass, sheets - pass, P0, P1, P2, audit.sheets.filter(s => s.weak.length).length, audit.plates.length]);
  }
  const added = cold.sheets.filter(s => s.origin === "new");
  const below = added.filter(s => s.band === "belowP10").length;
  const low = added.filter(s => s.band !== "atOrAboveP25").length;
  lines.push("", `Of the ${added.length} newer sheets in the cold audit, ${below} were below the original family p10 and ${low} were below p25. ` +
    "The reference uses the map directories from `0d0aa65` and their top-level JSON sizes at `e7d32d1c`. Each percentile uses sorted index `floor(n × p)`.", "",
    "Open priorities count each failing sheet once. Plate findings are tracked by work. The following counts can overlap. Below a floor means the sheet scores less than 1 before citation, integrity and reading checks.", "");
  table(["Revision", "Below a floor", "Kin without routes", "Land with ≤2 routes", "Boards with <25 marks", "Historical size alone", "Reading gaps"]);
  for (const [name, audit] of audits) {
    const count = predicate => audit.sheets.filter(predicate).length;
    row([name, count(s => s.depthScore < 1), count(s => s.chart === "genealogy" && s.metrics.routes === 0),
      count(s => s.chart === "land" && s.metrics.routes <= 2), count(s => s.archetype === "diagram:board" && s.metrics.spec < 25),
      count(s => s.deficits.length === 1 && s.deficits[0].includes("historical p25")),
      count(s => s.deficits.some(d => d.startsWith("reading access:")))]);
  }
  lines.push("", "## Family medians", "",
    "A zero can mean that the family does not use that layer. For diagrams, spec counts board primitives or top-level keys of the analytical specification. Source counts refer to the geography bibliography.", "");
  const columns = ["Routes", "Stops", "Events", "Spec", "Relief", "Sources"];
  table(["Family", "Population", "Sheets", ...columns], 2);
  const populations = [["Original cohort", cold.medians.original], ...audits.map(([name, a]) => [name, a.medians.current])];
  for (const family of ["land", "timeline", "genealogy", "elevation", "stars", "diagram"]) {
    for (const [name, population] of populations) {
      const m = population[family];
      row([family, name, m.sheets, ...columns.map(k => m[k.toLowerCase()])]);
    }
  }
  const changed = current.sheets.filter(s => {
    const old = changes.get(s.sheet);
    return !same(s.metrics, old?.metrics) || !same(s.weak, old?.weak) || !same(s.deficits, old?.deficits);
  });
  if (changed.length) {
    const groups = new Set(changed.map(s => s.group));
    lines.push("", "## Changed sheets", "",
      `${changed.length} sheets in ${groups.size} groups have changed measurements or findings. Each pair gives the starting and current count. The final column shows what remains on the [audit](depth-audit.json).`, "");
    const metrics = [...columns, "Passages", "Structures"];
    table(["Sheet", ...metrics, "Blocked URLs", "Open priority"]);
    const pair = (a, b) => a === b ? a : a + " → " + b;
    for (const s of changed) {
      const old = changes.get(s.sheet);
      row(["`" + s.sheet + "`", ...metrics.map(k => pair(old?.metrics[k.toLowerCase()] ?? 0, s.metrics[k.toLowerCase()])),
        pair(old?.weak.length ?? 0, s.weak.length), s.status === "pass" ? "Pass" : s.priority]);
    }
  }
  lines.push("", "## Reproduction", "",
    "Run `node tools/depth.js --check` to verify the current inventory and `make depth-audit` for the strict gate. Regenerate this report in a checkout containing both historical revisions.", "",
    "```sh",
    "mkdir -p .scratch/depth-main",
    "git archive e7d32d1c data | tar -x -C .scratch/depth-main",
    "node tools/depth.js --spec .scratch/depth-main/data/collection.json --write .scratch/depth-main/audit.json",
    "git show f94fd117:research/depth-audit.json > .scratch/depth-main/start.json",
    "node tools/depth-report.js .scratch/depth-main/audit.json .scratch/depth-main/start.json > research/depth-report.md",
    "```", "");
  return lines.join("\n");
}

if (require.main === module) {
  const [cold, start] = process.argv.slice(2);
  if (!cold || !start) throw Error("Usage: node tools/depth-report.js <cold.json> <start.json>");
  const read = file => JSON.parse(fs.readFileSync(file, "utf8"));
  process.stdout.write(report(read(cold), read(start), require("../research/depth-audit.json")));
}
module.exports = { report };
