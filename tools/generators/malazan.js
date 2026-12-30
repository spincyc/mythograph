#!/usr/bin/env node
// Modular clean-slate museum-print visual renderer orchestrator for Malazan (12 canonical sheets, Tier 1 -> Tier 4).
// Reads 100% of literary facts from sources/malazan/ via tools/kit/source.js.
// Usage:
//   node tools/generators/malazan.js                       # writes to data/<sheet>/
//   node tools/generators/malazan.js --out .scratch/mz     # writes staged sheets
//   node tools/generators/malazan.js --only malazan,kharkanas
"use strict";

const { outBase } = require("../kit/source");

const MODULES = [
  ["malazan-timeline", "./malazan/timeline"],
  ["malazan", "./malazan/world"],
  ["kharkanas", "./malazan/kharkanas"],
  ["malazan-darujhistan", "./malazan/darujhistan"],
  ["malazan-malaz-city", "./malazan/malaz-city"],
  ["malazan-letheras", "./malazan/letheras"],
  ["malazan-li-heng", "./malazan/li-heng"],
  ["malazan-moons-spawn", "./malazan/moons-spawn"],
  ["malazan-genealogy", "./malazan/genealogy"],
  ["malazan-houses", "./malazan/houses"],
  ["malazan-cosmology", "./malazan/cosmology"],
  ["malazan-relics", "./malazan/relics"],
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
