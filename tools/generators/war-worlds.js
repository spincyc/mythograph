#!/usr/bin/env node
// Pure visual renderer orchestrator for The War of the Worlds (sources/war-worlds/).
"use strict";

const land = require("./war-worlds/land");
const sheen = require("./war-worlds/sheen");
const timeline = require("./war-worlds/timeline");

function generateAll(outBase) {
  land.generate(outBase);
  sheen.generate(outBase);
  timeline.generate(outBase);
}

if (require.main === module) {
  generateAll(process.argv[2]);
}

module.exports = { generateAll };
