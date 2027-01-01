#!/usr/bin/env node
// Rebuild the chronicle, Caribbean chart, Castillo Blanco and ship’s company
// together from the same set of sources.
"use strict";

const { outBase } = require("../kit/source");
const { buildTimeline } = require("./pirate-freedom/timeline");
const { buildLandMap } = require("./pirate-freedom/land");
const { buildWhiteShip } = require("./pirate-freedom/white-ship");
const { buildGenealogy } = require("./pirate-freedom/genealogy");

function main(out) {
  const weights = {
    "pirate-freedom-timeline": buildTimeline(out),
    "pirate-freedom": buildLandMap(out),
    "pirate-freedom-castillo-blanco": buildWhiteShip(out),
    "pirate-freedom-genealogy": buildGenealogy(out),
  };
  for (const [id, w] of Object.entries(weights)) {
    const kb = (w.bytes == null ? w.kilobytes : w.bytes / 1024).toFixed(1);
    const lim = ((w.limit ?? 0) / 1024).toFixed(0);
    console.log(`${id}: ${kb} KB (limit ${lim} KB)`);
  }
}

if (require.main === module) main(outBase());

module.exports = { main };
