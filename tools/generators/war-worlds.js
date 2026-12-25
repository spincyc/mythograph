#!/usr/bin/env node
// Pure visual renderer orchestrator for The War of the Worlds (sources/war-worlds/).
"use strict";

const { outBase } = require("../kit/source");
const land = require("./war-worlds/land");
const sheen = require("./war-worlds/sheen");
const thunderChild = require("./war-worlds/thunder-child");
const timeline = require("./war-worlds/timeline");

function generateAll(out) {
  land.generate(out);
  sheen.generate(out);
  thunderChild.generate(out);
  timeline.generate(out);
}

if (require.main === module) {
  generateAll(outBase());
}

module.exports = { generateAll };
