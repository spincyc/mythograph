#!/usr/bin/env node
// Pure visual renderer orchestrator for Dracula (sources/dracula/).
"use strict";

const land = require("./dracula/land");
const board = require("./dracula/board");
const timeline = require("./dracula/timeline");

function generateAll(outBase) {
  land.generate(outBase);
  board.generate(outBase);
  timeline.generate(outBase);
}

if (require.main === module) {
  generateAll(process.argv[2]);
}

module.exports = { generateAll };
