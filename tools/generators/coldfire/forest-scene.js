// The picture of "Under the Roof of the Forest", from the back to the front, and which part of it belongs to which tour.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const W = require("./forest-wood");
const C = require("./forest-keep");
const Y = require("./forest-young");
const G = require("./forest-guests");
const R = require("./forest-rot");

const YOUNG = "The Forest finds a master", KEEP = "Guests of the Hunter", ROTS = "The servant’s Forest";
function parts() {
  const all = {}, put = (of, from, ...names) => names.forEach((n) => { all[n in all ? n + 2 : n] = of ? K.belongs(of, from[n]()) : from[n](); });
  put(null, W, "sky"); put([YOUNG], W, "domina"); put(null, W, "islands"); put([KEEP, ROTS], C, "crescent"); put([KEEP], G, "roof"); put([KEEP, ROTS], C, "instrument");
  put(null, W, "under"); put([YOUNG], Y, "streams"); put(null, W, "earth"); put([YOUNG], W, "roots"); put([ROTS], R, "worms"); put([ROTS], W, "oldRoots"); put(null, W, "trunks"); put([ROTS], R, "mold", "burning"); put([YOUNG], Y, "beams"); put([ROTS], R, "moonshaft");
  put([YOUNG, KEEP, ROTS], W, "lid"); put([YOUNG], W, "holes"); put([ROTS], R, "bare"); put([YOUNG], Y, "storm");
  put(null, C, "tunnel", "slab", "cavern"); put([ROTS], C, "second"); put([KEEP], C, "workroom"); put([ROTS], C, "library", "pit", "court"); put([KEEP, ROTS], C, "towers"); put([KEEP], C, "walls"); put([KEEP, ROTS], C, "winding"); put([KEEP], C, "audience", "guest", "hall", "chapel");
  put([YOUNG], Y, "clearing", "stream", "vines"); put([KEEP], G, "led", "bargain", "heals", "sleeper"); put([ROTS], R, "table", "pages", "wall", "order", "pack"); put([KEEP, ROTS], R, "lamp"); put([ROTS], R, "laughs"); put([KEEP, ROTS], R, "token");
  return all;
}
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => lean(p)));

module.exports = { parts, scene, YOUNG, KEEP, ROTS };
