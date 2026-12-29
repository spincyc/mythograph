#!/usr/bin/env node
// Ground-up cold-room deterministic generator for C. S. Friedman's The Coldfire Trilogy & Prequels.
// Built strictly from the 170-unit chapter-by-chapter cold-room cross-index across all five volumes
// (Nightborn: Coldfire Rising, Dominion, Black Sun Rising, When True Night Falls, Crown of Shadows):
//   1. coldfire-timeline  (Chronology of Erna & the Coldfire — Tier 1 2D multi-axis zoom-LOD chronicle across 5 volumes)
//   2. coldfire           (The West of Erna — Tier 2 museum base map with toggleable Earth-Fae, Canopy, and Tectonic Rift overlays)
//   3. coldfire-east      (What the Water Shows — the east of the second volume)
//   4. coldfire-forest    (Under the Roof of the Forest — the Forbidden Forest and Hunter's Keep)
//   5. coldfire-camp      (A Ring of Lamps — the first colony camp on Erna)
//   6. coldfire-longmonth (One Longmonth from Today — the pit and volcano of Crown of Shadows)
//   7. coldfire-genealogy (One Is Always Left — the house of Tarrant and the children of the mountain)
//   8. coldfire-bond      (One Carries the Other — Damien Vryce and Gerald Tarrant's bond across 3 volumes)
//   9. coldfire-phase     (One Street, from Noon to True Night — the four powers of Erna in Jaggonath)
//
// Byte-idempotent: running twice produces zero git diff.
"use strict";

const { outBase } = require("../kit/source");
const { buildTimeline } = require("./coldfire/timeline");
const { buildLand } = require("./coldfire/land");
const { buildEast } = require("./coldfire/east");
const { buildForest } = require("./coldfire/forest");
const { buildCamp } = require("./coldfire/camp");
const { buildLongmonth } = require("./coldfire/longmonth");
const { buildGenealogy } = require("./coldfire/genealogy");
const { buildBond } = require("./coldfire/bond");
const { buildPhase } = require("./coldfire/phase");

function main(out) {
  const weights = {
    "coldfire-timeline": buildTimeline(out),
    coldfire: buildLand(out),
    "coldfire-east": buildEast(out),
    "coldfire-forest": buildForest(out),
    "coldfire-camp": buildCamp(out),
    "coldfire-longmonth": buildLongmonth(out),
    "coldfire-genealogy": buildGenealogy(out),
    "coldfire-bond": buildBond(out),
    "coldfire-phase": buildPhase(out),
  };
  for (const [id, w] of Object.entries(weights)) {
    const kb = ((w.bytes ?? 0) / 1024).toFixed(1);
    const lim = ((w.limit ?? 0) / 1024).toFixed(0);
    console.log(`${id}: ${kb} KiB (limit ${lim} KiB)`);
  }
}

if (require.main === module) {
  main(outBase());
}

module.exports = { main };
