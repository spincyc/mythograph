// The whole picture of "The Race for the Sunset", from the sky to the rock in front.
"use strict";

const { group, belongs } = require("../../kit/shapes");
const { lean, merge } = require("../../kit/write");
const S = require("./race-sky");
const L = require("./race-land");
const { castle, crag } = require("./race-castle");
const T = require("./race-places");
const Q = require("./race-parties");
const { rock } = require("./race-rock");
const { tours, WEEK, RIDE, BOX, LAUNCH, RIDERS, CARRIAGE, FIRST } = require("./race-tours");

// Small things do without curves that nobody can see.
const slim = (part, o = {}, off = 0.28) => merge(lean(group(part), { off, under: 420 }), { crisp: 30, reach: 0.24, tiny: 0.8, back: 1500, ...o });
// A party keeps its colours in the tours and on the routes that tell of it; the rest goes grey there.
const own = (names, part, o) => belongs(names, slim(part, o));
function scene() {
  const { floor, beam } = L.snowfield();
  return group(
    slim(tours(), { reach: 0.4, tiny: 1.4, crisp: 60 }, 0.5),
    S.sky(), S.snow(), slim(L.west()), slim(L.orchards()), slim(T.spring()), slim(L.north()), slim(L.east()), L.clearing(), slim(T.winter()), slim(T.roads()), own([RIDE, FIRST], Q.may()),
    slim(floor), own(WEEK, beam), slim(Q.shades()), crag(), castle(), slim(T.tracks()), slim(T.ring(904, 446)), slim(L.arms()), own([RIDE, FIRST], Q.night()),
    own([WEEK, CARRIAGE], Q.byCarriage()), own([WEEK, BOX], Q.byBoat()), own([WEEK, LAUNCH], Q.byLaunch()), own([WEEK, RIDERS], Q.bank()), own([WEEK, RIDERS], Q.fromSouth()), own([WEEK, LAUNCH], Q.fromNorth()), own([WEEK, BOX], Q.race()), slim(Q.pack()), own([WEEK, CARRIAGE], rock(), { crisp: 6 }),
    slim(S.flakes(120, [960, 20, 440, 900], 5, [1, 2.4])), slim(S.flakes(36, [560, 440, 400, 340], 8, [1, 2.2])),
  );
}

module.exports = { scene };
