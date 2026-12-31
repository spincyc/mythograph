#!/usr/bin/env node
// Modular museum-print visual renderer orchestrator for Around the World in Eighty Days (5 canonical sheets, Tier 1 -> Tier 4).
// Reads 100% of literary facts from sources/eighty-days/ via tools/kit/source.js.
// Usage:
//   node tools/generators/eighty-days.js                          # writes to data/<sheet>/
//   node tools/generators/eighty-days.js --out .scratch/ed        # writes staged sheets
//   node tools/generators/eighty-days.js --only eighty-days
"use strict";

const { outBase } = require("../kit/source");

const MODULES = [
  ["eighty-days-timeline", "./eighty-days/timeline"],
  ["eighty-days", "./eighty-days/world"],
  ["eighty-days-henrietta", "./eighty-days/henrietta"],
  ["eighty-days-relations", "./eighty-days/relations"],
  ["eighty-days-itinerary", "./eighty-days/itinerary"],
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
