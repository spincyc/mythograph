#!/usr/bin/env node
// Pure visual renderer orchestrator for Wuthering Heights (sources/wuthering-heights/).
"use strict";

const { outBase } = require("../kit/source");
const genealogy = require("./wuthering-heights/genealogy");
const moors = require("./wuthering-heights/moors");
const timeline = require("./wuthering-heights/timeline");

function generateAll(out) {
  genealogy.generate(out);
  moors.generate(out);
  timeline.generate(out);
}

if (require.main === module) {
  generateAll(outBase());
}

module.exports = { generateAll };
