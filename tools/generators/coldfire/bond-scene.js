// The picture of "One Carries the Other", from the back to the front, and which part of it belongs to which tour.
// What lies in the rock and under the sky stands in the files beside this one: hill, foot, middle and top.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const H = require("./bond-hill");
const F = require("./bond-foot");
const M = require("./bond-middle");
const T = require("./bond-top");

const FOOT = "The oath and the river", MIDDLE = "The cave and the crystal roof", TOP = "Out of Hell and into the sun", PRICE = "What it costs the priest";
function parts() {
  const of = (names, part) => K.belongs(names, part), sun = F.sun();
  return {
    sky: H.sky(), moon: of([FOOT], H.moon()), daybreak: of([MIDDLE], H.above(M.daybreak())), sea: of([MIDDLE, TOP], H.above(H.sea())), fires: of([TOP], H.above(H.fires())), pit: F.pit(), gorge: of([FOOT], F.gorge()),
    rock: H.rock(), crystal: of([MIDDLE], M.crystal()), rim: H.rim(), inn: of([FOOT], F.inn()), ledge: of([FOOT], F.ledge()), river: of([FOOT], F.river()), shade: of([FOOT], F.shade()),
    fire: of([FOOT], F.fire()), blood: of([FOOT], F.blood()), tunnel: of([FOOT], F.tunnel()), light: of([FOOT], sun.light), earth: of([FOOT], F.earth()), folk: of([FOOT], sun.folk), climb: of([FOOT], F.climb()),
    cave: of([MIDDLE], M.cave()), stair: of([MIDDLE], M.stair()), canyon: of([MIDDLE], M.canyon()), roof: of([MIDDLE], M.roof()), cliff: of([MIDDLE], M.cliff()),
    hell: of([TOP], T.hell()), door: of([TOP], T.door()), heart: of([TOP, PRICE], T.heart()), ridge: of([TOP], T.ridge()), price: of([PRICE], T.price()),
  };
}
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => lean(p)));

module.exports = { parts, scene, FOOT, MIDDLE, TOP, PRICE };
