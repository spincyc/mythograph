"use strict";
// Strokes that start at one point, such as the legs of a spider, must all be drawn.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const P = require("../tools/kit/paths.js");

const src = fs.readFileSync(path.join(__dirname, "../atlas/render/elevation.js"), "utf8");
const part = src.slice(src.indexOf("  const CORNER"), src.indexOf("  function softPath"));
const ringPath = new Function("round", `"use strict";${part};return ringPath`)((v) => Math.round(v * 10) / 10);
const drawn = (pairs) => (ringPath(P.strokes(pairs, 1.2).structures[0].points).match(/M/g) || []).length;

test("strokes that share a starting point are all drawn", () => {
  assert.equal(drawn([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [[0, 0], [20 * Math.cos(i), 20 * Math.sin(i)]])), 8);
  assert.equal(drawn([[[0, 0], [9, 9]], [[5, 0], [9, 20]], [[0, 0], [-9, 9]], [[30, 0], [30, 9]], [[5, 0], [1, 9]]]), 5);
});

test("the way back between strokes is not drawn, and a stroke too small to print is left out", () => {
  assert.equal(drawn([0, 1, 2, 3].map((i) => [[i * 9, 0], [i * 9, 20]])), 4);
  assert.equal(drawn([[[0, 0], [9, 9]], [[3, 3], [3.01, 3.01]], [[0, 0], [-9, 9]]]), 2);
});

test("a journey that the painting shows itself gets no second line, and keeps its numbers", () => {
  const canvas = { getPath2D: (d) => d, tracePoly() {} };
  require("node:vm").runInNewContext(fs.readFileSync(path.join(__dirname, "../atlas/canvas/journeys.js"), "utf8"), { _AtlasCanvasInternals: canvas });
  const strokes = (painted) => {
    let n = 0;
    const ctx = new Proxy({}, { get: (_, k) => (k === "stroke" ? () => n++ : k === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
    const leg = { route: { name: "Novia" }, pts: [[0, 0], [50, 50]], width: 2, stroke: "#a33", chevrons: [] };
    canvas.drawJourneysLayer(ctx, { dark: false, paper: "#fff" }, { legs: [leg], badges: [] }, 1, { painted });
    return n;
  };
  assert.ok(strokes(undefined) > 0);
  assert.equal(strokes(new Set(["Novia"])), 0);
  assert.ok(strokes(new Set(["Azuka"])) > 0);
});
