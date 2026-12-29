// Whitby by night, put together from the back to the front.
"use strict";

const K = require("../../kit/shapes");
const W = require("./whitby-setting");
const T = require("./whitby-town");
const N = require("./cast-night");
const { toursOnly, RUN } = require("./whitby-tours");

function scene() {
  return K.group(toursOnly(), W.sky(), W.sea(), T.abbey(), W.cliff(), T.church(), T.graves(), N.atTheSeat({ x: T.SEAT[0], y: T.SEAT[1] + 3 }), T.town(), T.steps(), W.water(), T.piers(), T.farQuay(), T.sand(), K.belongs(["dr-whitby-ship/thing-wheel-beads", "dr-whitby-ship/ev-boxes-rail-london"], T.ship()), T.harbourWall(), T.nearShore(), T.bridge(), T.lamps(), T.westCliff(), K.belongs([RUN, "dr-whitby-summer/ev-lucy-cliff"], N.minaBack({ x: 330, y: 940, scale: 3.45 })));
}

module.exports = { scene };
