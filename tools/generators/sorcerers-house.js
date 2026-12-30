#!/usr/bin/env node
// Cold-room 4-sheet generator for Gene Wolfe, The Sorcerer's House (Tor Books, 2010).
// Built 100% ground-up from the 46-unit cold-room primary-text extraction with zero legacy reads.
// Sheets emitted:
//   1. sorcerers-house-timeline     (what happened before the letters, and the letter that tells of it)
//   2. sorcerers-house              (elevation cutaway + 3 eastern portal realms)
//   3. sorcerers-house-medicine-man (inland Midwestern river valley land map)
//   4. sorcerers-house-genealogy    (42-person bloodlines, masks, homunculi & mortal circle)
"use strict";

const { outBase } = require("../kit/source");
const { buildTimeline } = require("./sorcerers-house/timeline");
const { buildHouse } = require("./sorcerers-house/house");
const { buildValley } = require("./sorcerers-house/valley");
const { buildGenealogy } = require("./sorcerers-house/genealogy");

function buildAll(out) {
  return {
    timeline: buildTimeline(out),
    house: buildHouse(out),
    valley: buildValley(out),
    genealogy: buildGenealogy(out),
  };
}

if (require.main === module) {
  const res = buildAll(outBase());
  for (const [k, v] of Object.entries(res)) {
    const kb = v && typeof v.bytes === "number" ? `${(v.bytes / 1024).toFixed(1)} KiB / ${(v.limit / 1024).toFixed(0)} KiB` : "ok";
    console.log(`  done ${k}: ${kb}`);
  }
}

module.exports = { buildAll };
