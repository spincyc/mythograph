"use strict";
// The numbers of a tour are read on every colour that a tour can have, and a painted timeline keeps its tours when a volume is chosen.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const J = require("../atlas/journeys");

test("a pale tour writes its number in a deeper shade of itself", () => {
  assert.equal(J.deepened("#a01c1c"), "#a01c1c", "a dark colour stays as it is");
  const deep = J.deepened("#d9c27a");
  assert.notEqual(deep, "#d9c27a");
  assert.equal(J.deepened(deep), deep, "and is then dark enough");
  assert.equal(J.deepened("rgb(1,2,3)"), "rgb(1,2,3)", "what it cannot read it leaves alone");
});

test("a number on a pale disc is dark", () => {
  assert.equal(J.onDisc("#a01c1c"), "#ffffff");
  assert.equal(J.onDisc("#d9c27a"), "#1c1712");
});

test("a chosen volume leaves the view of a painted timeline as it is", () => {
  const src = fs.readFileSync(path.join(__dirname, "../atlas/reader/journeys-ui.js"), "utf8");
  assert.match(src, /chart === "timeline" && !MR\.hasPaintedLine\(\)/);
});
