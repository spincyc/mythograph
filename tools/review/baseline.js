// Older sheets were drawn before the list of standard 3 existed. Each one keeps the
// number of faults it had when the list was written, and may only lose some.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

const FILE = path.join(__dirname, "baseline.json");
const TOOL = path.join(__dirname, "..", "review.js");
// Rules that are younger than the counts. An older sheet is told of these faults and not
// failed for them, because a count that was never taken cannot be compared.
const LATER = new Set(["Nothing happens in the scene", "Baked story on base map", "Tree in pieces", "Links hidden at rest", "Caption far from its stop", "Place in the sea", "Place of another world",
  "Date against the axis", "Not as in the sources", "One note for several things", "Key in words of its own", "Ground drawn as a box", "Marker on a drawing", "Board misprint"]);
const read = () => (fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {});

// How many faults of each kind, for one level.
function tally(findings, level = "must") {
  const n = {};
  for (const f of findings) if (f.level === level) n[f.kind] = (n[f.kind] || 0) + (f.n || 1);
  return n;
}

// The kinds that have more faults now than they had.
const worse = (now, before) => Object.entries(now).filter(([kind, n]) => !LATER.has(kind) && n > (before[kind] || 0)).map(([kind, n]) => ({ kind, n, before: before[kind] || 0 }));

// What to keep. A sheet that is on the list may only fall. A sheet that is gone or has
// moved to standard 3 leaves it, and no sheet ever joins: a new one has no old faults.
function settle(before, now) {
  const out = {};
  for (const id of Object.keys(now).filter(id => before[id]).sort()) {
    out[id] = Object.fromEntries(Object.entries(now[id]).sort().map(([kind, n]) => [kind, Math.min(n, before[id][kind] || 0)]).filter(([, n]) => n));
  }
  return out;
}

const write = rows => fs.writeFileSync(FILE, "{\n" + Object.entries(rows).map(([id, kinds]) => `  ${JSON.stringify(id)}: ${JSON.stringify(kinds)}`).join(",\n") + "\n}\n");

// Every sheet, a share to each process. Drawing the library takes minutes in one.
async function survey(ids, jobs = Math.max(1, Math.min(8, os.availableParallelism() - 2))) {
  const shares = Array.from({ length: Math.min(jobs, ids.length) }, (_, i) => ids.filter((_, k) => k % jobs === i));
  const parts = await Promise.all(shares.map(share => new Promise((done, fail) => {
    const run = spawn(process.execPath, [TOOL, "--tally", ...share], { stdio: ["ignore", "pipe", "inherit"] });
    let out = "";
    run.stdout.setEncoding("utf8").on("data", d => { out += d; });
    run.on("error", fail).on("close", code => (code ? fail(new Error("A review process stopped with exit code " + code + ".")) : done(JSON.parse(out))));
  })));
  return parts.flat();
}

module.exports = { FILE, LATER, read, write, tally, worse, settle, survey };
