// The picture of "One Street, from Noon to True Night", from the back to the front, and which part belongs to which tour.
"use strict";

const K = require("../../kit/shapes");
const { lean } = require("../../kit/write");
const L = require("./phase-light");
const E = require("./phase-earth");
const T = require("./phase-town");
const B = require("./phase-church");
const H = require("./phase-folk");
const N = require("./phase-night");
const { GROUND } = L;

const DAYLONG = "Through one day", FOUR = "The four powers";
function parts() {
  const of = (names, ...part) => K.belongs(names, ...part), day = (...part) => of([DAYLONG], ...part), four = (...part) => of([FOUR], ...part), both = (...part) => of([DAYLONG, FOUR], ...part);
  return {
    sky: L.sky(), sun: both(L.sun()), core: day(L.core()), stars: L.stars(), moons: four(L.moons()), veil: four(L.veil()), rock: E.rock(), beds: E.beds(), river: four(E.river()), crack: four(E.crack()), roots: four(N.roots()), asleep: four(N.asleep()), vault: four(B.vault()),
    lane: T.lane(), pool: day(T.pool()), church: day(B.cathedral()), face: both(N.face(1314, 186, 1.1)), noon: day(T.noon()), shop: day(T.shop()), scream: day(T.scream()), senzei: day(T.senzei()), annex: day(T.annex()), lightning: both(T.lightning()), leap: both(E.leap()), wards: day(T.fire()), street: E.street(), thrown: E.thrown(), drains: N.drains(),
    child: day(H.noon()), run: day(H.running()), crowd: day(H.crowd()), shown: both(N.shown()), stranger: day(H.stranger(1094, 1170)), hand: both(N.hand(1226, GROUND + 2)), wing: both(N.wing(1198, 350, 0.7)), crawler: both(N.crawler(1346, GROUND + 2)), loose: both(N.loose()),
  };
}
const scene = (only) => K.group(Object.entries(parts()).filter(([k]) => !only || only.includes(k)).map(([, p]) => lean(p)));

module.exports = { parts, scene, DAYLONG, FOUR };
