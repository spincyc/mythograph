#!/usr/bin/env node
// Modular museum-print visual renderer orchestrator for Treasure Island (5 canonical sheets, Tier 1 -> Tier 3).
// Reads 100% of literary facts from sources/treasure-island/ via tools/kit/source.js.
// Usage:
//   node tools/generators/treasure-island.js                         # writes to data/<sheet>/
//   node tools/generators/treasure-island.js --out .scratch/ti       # writes staged sheets
//   node tools/generators/treasure-island.js --only treasure-island
"use strict";

const { outBase } = require("../kit/source");

const MODULES = [
  ["treasure-island-timeline", "./treasure-island/timeline"],
  ["treasure-island", "./treasure-island/world"],
  ["treasure-island-hispaniola", "./treasure-island/hispaniola"],
  ["treasure-island-stockade", "./treasure-island/stockade"],
  ["treasure-island-company", "./treasure-island/company"],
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
