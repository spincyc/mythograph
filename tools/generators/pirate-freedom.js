#!/usr/bin/env node
// Ground-up cold-room deterministic generator for Gene Wolfe's Pirate Freedom.
// Built strictly from the 36-unit chapter-by-chapter cold-room cross-index (ZERO legacy data/ or companions-v3 reads):
//   1. pirate-freedom           (Caribbean, Spanish Main & Pacific Approaches — 20 ports, 15 estimates, 29 solo/joint routes)
//   2. pirate-freedom-genealogy (The Ship’s Company: seven ships, 23 people as threads, 6 tours, 9 lives)
//   3. pirate-freedom-timeline  (Two Centuries & an Open Return — 37 events across all 36 units, Preface & parish frame, 0% dup notes)
//   4. pirate-freedom-board     (Confession, Ships & Clues — open-parchment maritime & time-seam board with 4 tours & hypothesis toggle)
//   5. pirate-freedom-castillo-blanco (The White Ship: the Castillo Blanco cut open, 10 rooms, 6 people, 2 tours)
//
// Byte-idempotent: running twice produces zero git diff.
"use strict";

const { outBase } = require("../kit/source");
const { buildLandMap } = require("./pirate-freedom/land");
const { buildGenealogy } = require("./pirate-freedom/genealogy");
const { buildTimeline } = require("./pirate-freedom/timeline");
const { buildLedgerBoard } = require("./pirate-freedom/ledger");
const { buildWhiteShip } = require("./pirate-freedom/white-ship");

function main(out) {
  const weights = {
    "pirate-freedom": buildLandMap(out),
    "pirate-freedom-genealogy": buildGenealogy(out),
    "pirate-freedom-timeline": buildTimeline(out),
    "pirate-freedom-board": buildLedgerBoard(out),
    "pirate-freedom-castillo-blanco": buildWhiteShip(out),
  };
  for (const [id, w] of Object.entries(weights)) {
    const kb = ((w.bytes ?? w.kilobytes * 1024 ?? 0) / 1024).toFixed(1);
    const lim = ((w.limit ?? 0) / 1024).toFixed(0);
    console.log(`${id}: ${kb} KB (limit ${lim} KB)`);
  }
}

if (require.main === module) main(outBase());

module.exports = { main };
