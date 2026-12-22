#!/usr/bin/env node
// Ground-up cold-room deterministic generator for C. S. Friedman's The Coldfire Trilogy & Prequels.
// Built strictly from the 170-unit chapter-by-chapter cold-room cross-index across all five volumes
// (Nightborn: Coldfire Rising, Dominion, Black Sun Rising, When True Night Falls, Crown of Shadows):
//   1. coldfire           (Three-Continent Erna Atlas — 44 settlements, 6 estimates, 86 passages, 5 books, 29 solo routes)
//   2. coldfire-genealogy (Twelve-Century Lineages, Pacts & Iezu Tree — 44 figures, 4 bands, 64 zoom-1 edges, 0 crossings/orphans)
//   3. coldfire-phase     (Fae Currents & Pattern Shifts — open-parchment board with 111 sculpted marks, 21 cards, 5 volume tours)
//   4. coldfire-timeline  (Twelve Centuries on Erna — 46 events across 170 units, 5 balanced segments, 4 tracks, 5 volume chronologies)
//
// Byte-idempotent: running twice produces zero git diff.
"use strict";

const path = require("path");
const { buildLand } = require("./coldfire/land");
const { buildGenealogy } = require("./coldfire/genealogy");
const { buildPhaseBoard } = require("./coldfire/phase");
const { buildTimeline } = require("./coldfire/timeline");

function main(outBase) {
  const weights = {
    coldfire: buildLand(outBase),
    "coldfire-genealogy": buildGenealogy(outBase),
    "coldfire-phase": buildPhaseBoard(outBase),
    "coldfire-timeline": buildTimeline(outBase),
  };
  for (const [id, w] of Object.entries(weights)) {
    const kb = ((w.bytes ?? 0) / 1024).toFixed(1);
    const lim = ((w.limit ?? 0) / 1024).toFixed(0);
    console.log(`${id}: ${kb} KiB (limit ${lim} KiB)`);
  }
}

if (require.main === module) {
  const outBase = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  main(outBase);
}

module.exports = { main };
