#!/usr/bin/env node
// Cold-room 5-sheet generator for Gene Wolfe, The Wizard Knight (Tor Essentials omnibus, 2020; orig. 2004).
// Built 100% ground-up from the 113-unit cold-room primary-text extraction with zero legacy reads.
// Sheets emitted:
//   1. wizard-knight-mythgarthr (Mythgarthr & the Western Sea land atlas)
//   2. wizard-knight-worlds     (The Seven Worlds vertical architectural cutaway)
//   3. wizard-knight-genealogy  (56-person bloodlines, switches, forms & oaths tree)
//   4. wizard-knight-timeline   (Four-track multi-world chronicle across all 113 units)
//   5. wizard-knight-oaths      (Blades, Oaths & Setr's Helm v2 analytical board)
"use strict";

const { buildLand } = require("./wizard-knight/land");
const { buildWorlds } = require("./wizard-knight/worlds");
const { buildGenealogy } = require("./wizard-knight/genealogy");
const { buildTimeline } = require("./wizard-knight/timeline");
const { buildOathsBoard } = require("./wizard-knight/oaths");

function buildAll(outBase) {
  return {
    mythgarthr: buildLand(outBase),
    worlds: buildWorlds(outBase),
    genealogy: buildGenealogy(outBase),
    timeline: buildTimeline(outBase),
    oaths: buildOathsBoard(outBase),
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const res = buildAll(outBase);
  for (const [k, v] of Object.entries(res)) {
    const kb =
      v && typeof v.bytes === "number"
        ? `${(v.bytes / 1024).toFixed(1)} KiB / ${(v.limit / 1024).toFixed(0)} KiB`
        : "ok";
    console.log(`  done ${k}: ${kb}`);
  }
}

module.exports = { buildAll };
