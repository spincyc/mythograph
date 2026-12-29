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

const SUNSET = ["dr-map-last-week/ev-borgo-sunset", "the-box/hollow", "the-launch/hollow", "the-riders/hollow", "the-carriage/hollow"];
const CASTLE_STOPS = [...SUNSET, "dr-map-last-week/ev-chapel-tombs", "dr-map-first-ride/ev-castle-door", "first-ride/castle"];
// Small things do without curves that nobody can see.
const slim = (part, o = {}, off = 0.28) => merge(lean(group(part), { off, under: 420 }), { crisp: 30, reach: 0.24, tiny: 0.8, back: 1500, ...o });
// A party keeps its colours at the stop that tells of it; the rest goes grey there.
const own = (names, part, o) => belongs(names, slim(part, o));
function scene() {
  const { floor, beam } = L.snowfield();
  return group(
    slim(tours(), { reach: 0.45, tiny: 1.5, crisp: 60 }, 0.55),
    S.skyBase(), belongs(SUNSET, S.sunset()), S.snow(), slim(L.west()), slim(L.orchards()), slim(T.spring()), slim(L.north()), slim(L.east()), L.clearing(), slim(T.winter()), slim(T.roads()),
    own(["dr-map-first-ride/ev-crucifix-bistritz", "first-ride/bistritz", "first-ride/prund"], Q.may()),
    slim(floor), own(SUNSET, beam), slim(Q.shades()), belongs(SUNSET, crag()), belongs(CASTLE_STOPS, castle()), slim(T.tracks()), slim(T.ring(904, 446)), slim(L.arms()),
    own(["dr-map-first-ride/ev-borgo-caleche", "dr-map-first-ride/ev-blue-flames", "first-ride/pass", "first-ride/by-road"], Q.night()),
    own(["dr-map-last-week/ev-veresti-carriage", "the-carriage/veresti"], Q.byCarriage()),
    own(["dr-map-last-week/ev-three-prongs", "dr-map-last-week/ev-fundu-flag", "dr-map-last-week/ev-szgany-dawn", "the-box/galatz", "the-box/fundu", "the-box/landing"], Q.byBoat()),
    own(["dr-map-last-week/ev-three-prongs", "dr-map-last-week/ev-fundu-flag", "the-launch/galatz", "the-launch/fundu"], Q.byLaunch()),
    own(["dr-map-last-week/ev-three-prongs", "the-riders/galatz", "the-riders/fundu"], Q.bank()),
    own(["dr-map-last-week/ev-borgo-sunset", "the-riders/hollow"], Q.fromSouth()),
    own(["dr-map-last-week/ev-borgo-sunset", "the-launch/hollow"], Q.fromNorth()),
    own(SUNSET, Q.race()), slim(Q.pack()),
    own(SUNSET, rock(), { crisp: 6 }),
    slim(S.flakes(120, [960, 20, 440, 900], 5, [1, 2.4])), slim(S.flakes(36, [560, 440, 400, 340], 8, [1, 2.2])),
  );
}

module.exports = { scene };
