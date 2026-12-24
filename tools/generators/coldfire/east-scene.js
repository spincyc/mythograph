// The picture of "What the Water Shows", from the back to the front, and which part of it belongs to which tour. The sky,
// the shore and the water stand in east-water, the Matria in east-matria, and the coast from left to right in east-north,
// east-middle and east-south.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const W = require("./east-water");
const M = require("./east-matria");
const N = require("./east-north");
const D = require("./east-middle");
const S = require("./east-south");

const WAY = "South along the coast", MASKS = "Face and mask", BACK = "When the masks fall";
function parts() {
  const of = (names, ...part) => K.belongs(names, ...part);
  return {
    sky: W.sky(), halo: W.halo(), hills: of([WAY, BACK], N.hills()), gate: of([WAY], N.gate(), N.sails()), city: of([WAY, BACK], N.houses(104, 250, 3), N.houses(352, 644, 4), N.cathedral(494, 430, 1.35)), square: of([BACK], N.square(), N.pyre(606, 474, 0.8), N.rider(556, 476, 0.74), N.crowd(352, 640, 480, "#6d3d2f", 3)),
    strait: of([WAY], S.strait()), ridge: of([WAY, MASKS], D.ridge(), D.town(), D.church()), valley: of([WAY, MASKS], D.valley(), D.rocks(), D.idol(), D.dance()), grave: of([BACK], D.grave()), keep: of([MASKS, BACK], N.keep()), room: of([MASKS], N.room()),
    ship: of([WAY, BACK], S.ship(1068, 477, 0.62)), woods: of([WAY, MASKS], S.woods()), lava: of([WAY], S.lava()), palace: of([WAY, BACK], S.palace()), hall: of([BACK], S.hall()), chasm: of([WAY], S.chasm()),
    water: W.water(), bait: of([MASKS], N.bait()), beast: of([MASKS], N.shown()), village: of([WAY], D.village()), island: of([MASKS, WAY], D.island()), clean: of([MASKS], D.clean()), under: of([WAY], S.below()), bones: of([MASKS], S.bones()), tank: of([MASKS], S.tank()),
    mirrored: of([WAY], S.mirrored()), eclipse: W.eclipse(), ripples: W.ripples(), rakh: of([MASKS, BACK], M.shown()), sirens: of([WAY], S.sirens()), walkers: of([WAY], S.walkers()), matria: of([MASKS, BACK], M.seen()), north: W.north(640, 906),
  };
}
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => lean(p)));

module.exports = { parts, scene, WAY, MASKS, BACK };
