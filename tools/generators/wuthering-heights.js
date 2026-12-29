#!/usr/bin/env node
// Pure visual renderer orchestrator for Wuthering Heights (sources/wuthering-heights/).
"use strict";

const { outBase } = require("../kit/source");
const genealogy = require("./wuthering-heights/genealogy");
const house = require("./wuthering-heights/house");
const map = require("./wuthering-heights/map");
const moors = require("./wuthering-heights/moors");
const timeline = require("./wuthering-heights/timeline");
const window = require("./wuthering-heights/window");

function generateAll(out) {
  genealogy.generate(out);
  house.generate(out);
  map.generate(out);
  moors.generate(out);
  timeline.generate(out);
  window.generate(out);
}

if (require.main === module) {
  generateAll(outBase());
}

module.exports = { generateAll };
