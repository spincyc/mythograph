#!/usr/bin/env node
// Cold-room 5-sheet generator for Gene Wolfe, The Sorcerer's House (Tor Books, 2010).
// Built 100% ground-up from the 46-unit cold-room primary-text extraction with zero legacy reads.
// Sheets emitted:
//   1. sorcerers-house              (elevation cutaway + 3 eastern portal realms)
//   2. sorcerers-house-medicine-man (inland Midwestern river valley land map)
//   3. sorcerers-house-genealogy    (42-person bloodlines, masks, homunculi & mortal circle)
//   4. sorcerers-house-timeline     (triple chronology: reading order, story time & faerie dilation)
//   5. sorcerers-house-letters      (44-letter provenance, split-testimony & Letter 44 tribunal board)
"use strict";

const { buildHouse } = require("./sorcerers-house/house");
const { buildValley } = require("./sorcerers-house/valley");
const { buildGenealogy } = require("./sorcerers-house/genealogy");
const { buildTimeline } = require("./sorcerers-house/timeline");
const { buildLettersBoard } = require("./sorcerers-house/letters");

function buildAll(outBase) {
  return {
    house: buildHouse(outBase),
    valley: buildValley(outBase),
    genealogy: buildGenealogy(outBase),
    timeline: buildTimeline(outBase),
    letters: buildLettersBoard(outBase),
  };
}

if (require.main === module) {
  const outBase = process.argv[2];
  const res = buildAll(outBase);
  for (const [k, v] of Object.entries(res)) {
    const kb = v && typeof v.bytes === "number" ? `${(v.bytes / 1024).toFixed(1)} KiB / ${(v.limit / 1024).toFixed(0)} KiB` : "ok";
    console.log(`  done ${k}: ${kb}`);
  }
}

module.exports = { buildAll };
