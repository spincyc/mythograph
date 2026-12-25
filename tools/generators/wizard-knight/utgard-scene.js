// The picture of "Small People in the House of the Giants", from the back to the front, and
// which part of it belongs to which tour.
"use strict";

const K = require("../../kit/shapes");
const A = require("./utgard-castle");
const Y = require("./utgard-yard");
const R = require("./utgard-rooms");
const O = require("./utgard-outside");
const D = require("./utgard-door");

const WOUNDS = "The two wounds of the king", TOUG = "Toug among the giants", DOOR = "The pale door", NAMES = "Names out of the Eddas";
function parts() {
  const of = (names, part) => K.belongs(names, part), yard = Object.fromEntries(Object.entries(Y.yard()).map(([k, p]) => [k, k === "snow" ? p : of([WOUNDS, NAMES], p)]));
  return {
    sky: A.sky(), far: A.faraway(), town: of([TOUG], O.town()), roofs: of([WOUNDS], O.roofs()), curtain: A.curtain(), keep: A.keep(),
    beyond: of([DOOR], D.beyond()), climb: of([TOUG], O.climb()), turret: of([TOUG], R.turret()), bed: of([WOUNDS, TOUG], R.bed()), thiazi: of([WOUNDS, TOUG, DOOR], R.thiazi()), door: of([DOOR], D.door()),
    hall: of([WOUNDS, NAMES], R.hall()), ...yard, iron: of([TOUG], R.iron()),
    foot: O.foot(), gate: of([WOUNDS, TOUG, NAMES], O.gate()), moat: of([WOUNDS, TOUG, NAMES], O.moat()), street: O.street(), walkers: of([WOUNDS, TOUG, NAMES], O.walkers()), forge: of([TOUG, NAMES], O.forge()), smith: of([TOUG, NAMES], O.smith()),
  };
}
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => A.slim(p)));

module.exports = { parts, scene, WOUNDS, TOUG, DOOR, NAMES };
