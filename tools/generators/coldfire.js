#!/usr/bin/env node
// Ground-up cold-room deterministic generator for C. S. Friedman's The Coldfire Trilogy & Prequels.
// Built strictly from the 170-unit chapter-by-chapter cold-room cross-index across all five volumes
// (Nightborn: Coldfire Rising, Dominion, Black Sun Rising, When True Night Falls, Crown of Shadows):
//   1. coldfire           (The Black Sun in the North — the west of Erna by moonlight, the fae running into the Forest: 47 places, 4 tours through 3 volumes)
//   2. coldfire-genealogy (One Is Always Left — a tree that was felled and a mountain of fire: the house of Tarrant and the children of the mountain)
//   3. coldfire-phase     (One Street, from Noon to True Night — the four powers of Erna in one street of Jaggonath)
//   4. coldfire-timeline  (What Was Given to the Fire — a night plain with a line of fires going away over it: 11 events, 5 tours through 5 volumes)
//   5. coldfire-bond      (One Carries the Other — a hill cut open from night to day: 29 places, 4 tours through 3 volumes)
//   6. coldfire-longmonth (One Longmonth from Today — a pit and a volcano with a road between them: 25 places, 3 tours through 1 volume)
//   7. coldfire-forest    (Under the Roof of the Forest — the Forbidden Forest in three ages with the Hunter's keep cut open in its middle: 20 places, 3 tours through 3 volumes)
//   8. coldfire-east     (What the Water Shows — the east of the second volume along one line of still water, face above and truth below: 35 places, 3 tours through 1 volume)
//   9. coldfire-camp     (A Ring of Lamps — the first camp on Erna at night, and what rises out of its people like smoke: 16 places, 2 tours through 1 volume)
//
// Byte-idempotent: running twice produces zero git diff.
"use strict";

const { outBase } = require("../kit/source");
const { buildLand } = require("./coldfire/land");
const { buildGenealogy } = require("./coldfire/genealogy");
const { buildPhase } = require("./coldfire/phase");
const { buildTimeline } = require("./coldfire/timeline");
const { buildBond } = require("./coldfire/bond");
const { buildLongmonth } = require("./coldfire/longmonth");
const { buildForest } = require("./coldfire/forest");
const { buildEast } = require("./coldfire/east");
const { buildCamp } = require("./coldfire/camp");

function main(out) {
  const weights = {
    coldfire: buildLand(out),
    "coldfire-genealogy": buildGenealogy(out),
    "coldfire-phase": buildPhase(out),
    "coldfire-timeline": buildTimeline(out),
    "coldfire-bond": buildBond(out),
    "coldfire-longmonth": buildLongmonth(out),
    "coldfire-forest": buildForest(out),
    "coldfire-east": buildEast(out),
    "coldfire-camp": buildCamp(out),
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
