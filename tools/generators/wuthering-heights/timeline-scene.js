// "Three Harvest Moons" put together, from the night at the top to the land at the bottom.
"use strict";
const K = require("../../kit/shapes");
const S = require("./timeline-sky");
const G = require("./timeline-ground");
const W = require("./timeline-people");
const T = require("./timeline-tours");
const { group, belongs } = K;
const { MOONS, HEARD, WEATHER } = T;
// What stands on the ridge at rest lights up at the stops that speak of it. The stars go with all three moons, the clouds with
// all the weathers.
const moon = (i, ...of) => belongs(of, S.halo(S.MOONS[i]), S.disc(S.MOONS[i]));
const M = "tour-three-moons", H = "tour-frame-vs-history", Y = "tour-weather";
const scene = () => group(T.hidden(), T.deeds(), S.night(), belongs(MOONS, S.stars()), S.weathers(), moon(0, `${M}/ev-15`), moon(1, `${M}/ev-31`, `${M}/ev-51`), moon(2, `${M}/ev-38`, `${H}/ev-38`), S.dusk(), belongs(`${H}/ev-04`, S.harvest()), belongs(WEATHER, S.gale().clouds, S.june()), S.gale().fall, belongs(`${Y}/ev-47`, S.thunder()), S.larks([[736, 470, 1], [760, 492, 0.8], [750, 446, 0.7]]), belongs(WEATHER, S.drifts().clouds), S.drifts().fall, S.quiet(), belongs(WEATHER, S.blizzard().clouds), S.blizzard().fall, belongs(`${Y}/ev-37`, S.downpour()),
  G.crags().back, belongs(`${Y}/ev-41`, G.crags().rocks), G.crags().front, belongs([`${Y}/ev-47`, `${H}/ev-12`], G.heights()), belongs(`${Y}/ev-47`, G.bough()), G.ridge(), belongs(`${H}/ev-04`, G.harvest(), W.home()), W.lady(), belongs(`${Y}/ev-10`, G.hay(), W.news()), belongs(`${Y}/ev-47`, W.calling()), belongs(`${H}/ev-12`, W.gone()), belongs(`${M}/ev-15`, W.back()),
  G.flowers(), belongs(`${H}/ev-20`, W.embrace()), W.digging(), G.tree(946, 12, "#3f5a4c"), belongs(`${Y}/ev-41`, W.walk()), G.wall(), G.tree(970, 11, "#355048"), belongs([`${M}/ev-31`, `${M}/ev-51`], G.grange()), belongs(`${M}/ev-31`, W.homecoming()), W.guest(), belongs(`${Y}/ev-37`, G.chamber()), belongs([`${M}/ev-38`, `${H}/ev-38`], G.stones(), W.last()), G.land(), W.pair(), belongs(HEARD, W.hearth()));
// For looking at a stop without the reader: its own parts again, on top. of is a tour, and a stop of it if you like.
const lit = (...of) => { const all = scene(); return { structures: [...all.structures, ...all.structures.filter((s) => [s.of].flat().some((o) => of.includes(o)))], lines: all.lines }; };
module.exports = { scene, lit };
