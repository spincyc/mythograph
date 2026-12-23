#!/usr/bin/env node
// Pure visual renderer orchestrator for Dracula (sources/dracula/).
"use strict";

const { outBase } = require("../kit/source");
const land = require("./dracula/land");
const board = require("./dracula/board");
const timeline = require("./dracula/timeline");

function generateAll(out) {
  land.generate(out);
  board.generate(out);
  timeline.generate(out);
}

if (require.main === module) {
  generateAll(outBase());
}

module.exports = { generateAll };
