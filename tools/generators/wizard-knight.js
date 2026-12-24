#!/usr/bin/env node
// Cold-room 5-sheet generator for Gene Wolfe, The Wizard Knight (Tor Essentials omnibus, 2020; orig. 2004).
// Built 100% ground-up from the 113-unit cold-room primary-text extraction with zero legacy reads.
// Sheets emitted:
//   1. wizard-knight-mythgarthr (From the Ice to the Fire, the coast as seen from the western sea)
//   2. wizard-knight-worlds     (The Seven Worlds vertical architectural cutaway)
//   3. wizard-knight-genealogy  (Children of Two Worlds, a painted meadow with three trees and their strange limbs)
//   4. wizard-knight-timeline   (The Boy in the Water, a painted river with Able at seven ages)
//   5. wizard-knight-oaths      (The Black Sword and the Gray, an elevation of two crossed swords)
//   6. wizard-knight-helm       (Through the Old Helm, an elevation of what Able sees)
//   7. wizard-knight-utgard     (Small People in the House of the Giants, Utgard cut open)
"use strict";

const { outBase } = require("../kit/source");
const { buildLand } = require("./wizard-knight/land");
const { buildWorlds } = require("./wizard-knight/worlds");
const { buildGenealogy } = require("./wizard-knight/genealogy");
const { buildTimeline } = require("./wizard-knight/timeline");
const { buildOaths } = require("./wizard-knight/oaths");
const { buildHelm } = require("./wizard-knight/helm");
const { buildUtgard } = require("./wizard-knight/utgard");

function buildAll(out) {
  return {
    mythgarthr: buildLand(out),
    worlds: buildWorlds(out),
    genealogy: buildGenealogy(out),
    timeline: buildTimeline(out),
    oaths: buildOaths(out),
    helm: buildHelm(out),
    utgard: buildUtgard(out),
  };
}

if (require.main === module) {
  const res = buildAll(outBase());
  for (const [k, v] of Object.entries(res)) {
    const kb =
      v && typeof v.bytes === "number"
        ? `${(v.bytes / 1024).toFixed(1)} KiB / ${(v.limit / 1024).toFixed(0)} KiB`
        : "ok";
    console.log(`  done ${k}: ${kb}`);
  }
}

module.exports = { buildAll };
