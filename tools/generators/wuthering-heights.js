#!/usr/bin/env node
// Pure visual renderer orchestrator for Wuthering Heights (sources/wuthering-heights/).
"use strict";

const genealogy = require("./wuthering-heights/genealogy");
const moors = require("./wuthering-heights/moors");
const timeline = require("./wuthering-heights/timeline");

function generateAll(outBase) {
  genealogy.generate(outBase);
  moors.generate(outBase);
  timeline.generate(outBase);
}

if (require.main === module) {
  generateAll(process.argv[2]);
}

module.exports = { generateAll };
