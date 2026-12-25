// The picture of "One Longmonth from Today", from the back to the front, and which part of it belongs to which tour.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const G = require("./longmonth-ground");
const H = require("./longmonth-hell");
const R = require("./longmonth-road");
const U = require("./longmonth-slope");

const HELL = "Down to fetch him", ROAD = "The road north", SLOPE = "Up through the lies";
function parts() {
  const all = {}, put = (of, from, ...names) => names.forEach((n) => { all[n in all ? n + 2 : n] = of ? K.belongs(of, from[n]()) : from[n](); });
  put(null, G, "sky"); put([ROAD], R, "moon"); put(null, G, "range", "ash"); put([ROAD], R, "night", "arago"); put([ROAD, SLOPE], G, "valley"); put(null, G, "shoulder"); put([SLOPE], G, "mouth"); put([SLOPE], U, "mother", "pictures", "family");
  put([HELL], H, "sun", "burning"); put([ROAD], G, "sea"); put([HELL, ROAD], R, "lodging"); put([ROAD], R, "town"); put(null, G, "rock");
  put([HELL], H, "plain", "wall", "sisa", "dare", "chasm", "pit", "voices", "hung", "before"); put([SLOPE], G, "lava"); put(null, G, "rim"); put([ROAD, SLOPE], G, "road");
  put([HELL], H, "candle"); put([ROAD], R, "cellar", "attic", "riders", "boat", "landing", "pass", "cave"); put([SLOPE], R, "shelter", "almea", "follow");
  put([SLOPE], U, "stream", "watchers", "rim", "sword", "weeps", "sunlight");
  return all;
}
// So many people stand here that an outline must do with a few points less, and each may lie a fifth of a unit off.
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => lean(p, { off: 0.21 })));

module.exports = { parts, scene, HELL, ROAD, SLOPE };
