#!/usr/bin/env node
// Clean-slate Cold-Room pure visual renderer orchestrator for The Solar Cycle (12 sheets).
// Reads 100% of literary facts from sources/solar-cycle/ via tools/kit/source.js.
// Usage:
//   node tools/generators/solar-cycle.js                     # writes to data/<sheet>/
//   node tools/generators/solar-cycle.js --out .scratch/sc   # writes staged sheets
//   node tools/generators/solar-cycle.js --only urth,solar-whorl
"use strict";

const { outBase } = require("../kit/source");
const MODULES = [
  ["urth", "./solar-cycle/urth"],
  ["solar-blue-green", "./solar-cycle/blue-green"],
  ["solar-whorl", "./solar-cycle/whorl"],
  ["solar-nessus", "./solar-cycle/nessus"],
  ["solar-viron", "./solar-cycle/viron"],
  ["solar-cycle-timeline", "./solar-cycle/timeline"],
  ["solar-cycle-genealogy", "./solar-cycle/genealogy"],
  ["solar-house-absolute", "./solar-cycle/house-absolute"],
  ["solar-tzadkiel-ship", "./solar-cycle/tzadkiel-ship"],
  ["solar-cycle-epistemic", "./solar-cycle/epistemic"],
  ["solar-new-sun-loops", "./solar-cycle/new-sun-loops"],
  ["solar-whorl-pantheon", "./solar-cycle/whorl-pantheon"],
];

function main(out) {
  const at = process.argv.indexOf("--only");
  const only = at >= 0 ? new Set(process.argv[at + 1].split(",")) : null;
  for (const [id, modPath] of MODULES) {
    if (only && !only.has(id)) continue;
    const mod = require(modPath);
    const res = mod.generate(out);
    const label = typeof res === "string" ? res : (res && (res.dir || res.outDir)) || id;
    console.log(`Generated ${id} -> ${label}`);
  }
}

if (require.main === module) main(outBase());
module.exports = { MODULES };
