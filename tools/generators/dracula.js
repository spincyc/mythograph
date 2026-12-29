#!/usr/bin/env node
// Pure visual renderer orchestrator for Dracula (sources/dracula/).
"use strict";

const { outBase } = require("../kit/source");
const race = require("./dracula/race");
const map = require("./dracula/map");
const timeline = require("./dracula/timeline");
const castle = require("./dracula/castle");
const whitby = require("./dracula/whitby");
const dossier = require("./dracula/dossier");

function generateAll(out) {
  race.generate(out);
  map.generate(out);
  timeline.generate(out);
  castle.generate(out);
  whitby.generate(out);
  dossier.generate(out);
}

if (require.main === module) {
  generateAll(outBase());
}

module.exports = { generateAll };
