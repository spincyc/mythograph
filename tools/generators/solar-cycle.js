#!/usr/bin/env node
// node tools/generators/solar-cycle.js
// Deterministic generator for all six World-Native sheets of The Solar Cycle (12 volumes):
//   urth                   land           Commonwealth & Nessus continental map (#171-#175, canon fixes)
//   solar-whorl            elevation      O'Neill cylinder & Viron hillside cutaway via tools/kit/ (#176-#179)
//   solar-blue-green       land           Twin-world maritime map stripped of PRNG skerries & zoom blocks (#181-#182)
//   solar-cycle-genealogy  genealogy      47-node multi-mechanism identity tree (clone, memory-transfer, riding, blood-imprint)
//   solar-cycle-timeline   timeline:cycle 58-event 4-track chronology with corrected Whorl era order & retrograde links (#176, #180)
//   solar-cycle-epistemic  diagram:board  Refocused v2 Textual Apparatus & Narrator-Voice Board (zero genealogy duplication)
// Design fixed by docs/briefs/memory.md#solar-cycle. Deterministic: rerunning writes byte-identical files.
"use strict";

const path = require("path");
const { buildUrth } = require("./solar-cycle/urth");
const { buildWhorl } = require("./solar-cycle/whorl");
const { buildBlueGreen } = require("./solar-cycle/blue-green");
const { buildGenealogy } = require("./solar-cycle/genealogy");
const { buildTimeline } = require("./solar-cycle/timeline");
const { buildEpistemicBoard } = require("./solar-cycle/epistemic-board");
const { syncCitationsJson } = require("./solar-cycle/citations");

const REPO = path.resolve(__dirname, "../..");

function main() {
  buildUrth(REPO);
  buildWhorl(REPO);
  buildBlueGreen(REPO);
  buildGenealogy(REPO);
  buildTimeline(REPO);
  buildEpistemicBoard(REPO);
  syncCitationsJson(REPO);
  console.log("Generated all 6 Solar Cycle sheets deterministically.");
}

if (require.main === module) main();
module.exports = { main };
