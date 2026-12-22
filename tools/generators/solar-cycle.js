#!/usr/bin/env node
// Clean-slate Cold-Room pure visual renderer orchestrator for The Solar Cycle (6 sheets).
// Reads 100% of literary facts from sources/solar-cycle/ via tools/kit/source.js.
// Usage:
//   node tools/generators/solar-cycle.js                     # writes to data/<sheet>/
//   node tools/generators/solar-cycle.js --out .scratch/sc   # writes staged sheets
//   node tools/generators/solar-cycle.js --only urth,solar-whorl
"use strict";

const MODULES = [
  ["urth", "./solar-cycle/urth"],
  ["solar-whorl", "./solar-cycle/whorl"],
  ["solar-blue-green", "./solar-cycle/blue-green"],
  ["solar-cycle-genealogy", "./solar-cycle/genealogy"],
  ["solar-cycle-timeline", "./solar-cycle/timeline"],
  ["solar-cycle-epistemic", "./solar-cycle/epistemic"],
];

function parseArgs(argv) {
  let outBase = null;
  let only = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out" && argv[i + 1]) {
      outBase = argv[++i];
    } else if (argv[i] === "--only" && argv[i + 1]) {
      only = new Set(argv[++i].split(",").map((s) => s.trim()).filter(Boolean));
    }
  }
  return { outBase, only };
}

function main() {
  const { outBase, only } = parseArgs(process.argv.slice(2));
  for (const [id, modPath] of MODULES) {
    if (only && !only.has(id)) continue;
    const mod = require(modPath);
    const res = mod.generate(outBase);
    const label = typeof res === "string" ? res : (res && (res.dir || res.outDir)) || id;
    console.log(`Generated ${id} -> ${label}`);
  }
}

if (require.main === module) main();
module.exports = { MODULES };
