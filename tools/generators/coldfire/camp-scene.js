// The picture of "A Ring of Lamps", from the back to the front, and which part of it belongs to which tour.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const N = require("./camp-night");
const R = require("./camp-ring");
const M = require("./camp-smoke");
const O = require("./camp-outside");

function parts() {
  const all = {}, put = (of, from, ...names) => names.forEach((n) => { all[n] = of ? K.belongs(of, from[n]()) : from[n](); });
  const deaths = ["One thing taken each time"], answer = ["What they try"], both = [...deaths, ...answer];
  put(null, N, "sky", "mountains", "plain"); put(null, O, "woods", "grove", "trees"); put(null, N, "deepen", "stars", "moon"); put(answer, O, "ship"); put(answer, N, "fae"); put(deaths, O, "spill");
  put(both, R, "ground"); put(answer, R, "farFence"); put(both, R, "farLamps"); put(answer, R, "longhouse"); put(deaths, R, "faren", "waste"); put(answer, R, "gate", "ward", "postLamps"); put(both, R, "clinic"); put(deaths, R, "sally", "first", "jeff"); put(deaths, R, "graves");
  put(deaths, M, "threads", "cold", "serpents", "thread", "beast", "boySmoke", "boy", "boyVeil"); put(deaths, R, "mess"); put(deaths, M, "fed"); put(answer, R, "crowd"); put(answer, M, "julian"); put(answer, R, "leo", "nearFence"); put(both, R, "nearLamps");
  put(answer, O, "clearing"); put(deaths, O, "cry", "tia");
  return all;
}
const scene = () => K.group(Object.values(parts()).map((p) => lean(p)));

module.exports = { parts, scene };
