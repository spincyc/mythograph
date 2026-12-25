// What happens under the balloon on Monday morning: the machines on the hills, the stars that have fallen, the ways of the two brothers
// so far, ships in the river, trains and fires. A machine is a hundred feet high and a person a speck two units long, so the machines are
// drawn to the measure of the specks (MEASURE) and stand among them as they stood among people.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const S = require("./sculpt");
const C = require("./cast");
const E = require("./land-eye");
const { shape } = require("./land-country");

const SPECK = 2, MEASURE = SPECK / 5.6; // units to a foot, for somebody of five feet seven
const LEAN = { plain: true, off: 0.27, least: 1.3, fine: 3 };

// "To and fro, calmly and methodically" over the hills south of the river (Book I, chapter 17). [grid, gait, turn]
const GOING = [
  [[-28.2, -13.4], "stride", 32], [[-14.4, -20.2], "lunge", 152], [[-9.4, -26.4], "stride", 338], [[-5, -18.6], "heel", 64], [[-7.6, -7.6], "stoop", 24], [[2.4, -23.6], "stride", 204], [[-28.4, -26.2], "lunge", 20],
];
const glint = (x, y, r) => P.facet(P.star(x, y, r, r * 0.17, 4), "#fffdf0", false);
function machines() {
  const spots = GOING.map(([g, gait, turn]) => ({ at: E.to(g), gait, turn }));
  return { spots, part: K.group(spots.map(({ at, gait, turn }) => K.group(P.shadow(K.ring(at[0] - 7, at[1] - 0.5, 15, 3.4, 14)), C.fighter({ at, scale: MEASURE, turn, pose: C.GAITS[gait], air: "noon", ...LEAN })))), glints: K.group(spots.map(({ at }, i) => glint(at[0] + 1 + (i % 3), at[1] - 33, 6.5 + (i % 2) * 2))) };
}
// Where the smoke has served its purpose they lay it again with steam: a long pale jet that widens and thins, low over the ground.
function steam(spots) {
  const jet = ([x, y], [dx, dy], seed) => {
    const on = (t, up = 0) => [x + dx * t, y + dy * t + up], wave = (t) => 3.4 * Math.sin(t * 7 + seed), puffs = [[0, 1.3], [0.14, 2.8], [0.32, 5], [0.52, 7.6], [0.74, 9.6], [0.97, 8.4]].map(([t, r]) => [...on(t, wave(t) * t - 3 * t), r]);
    return S.plume(puffs, { tones: ["#cdd6d2", "#e9ece3", "#ffffff"], cuts: [0.36, 0.62], cell: 1.6, off: 0.6, least: 16, seed, loose: 0.7 });
  };
  const from = (i, side) => [spots[i].at[0] + side * 11, spots[i].at[1] - 24];
  return K.group(jet(from(0, -1), [-74, 10], 1), jet(from(4, -1), [-66, -8], 2), jet(from(1, -1), [-70, -4], 3));
}

// The green stars. Four have fallen; three rings wait for the nights to come.
const STARS = [["horsell-common", [111, 723]], ["byfleet-golf-links", [140, 709]], ["pyrford", [152, 743]], ["bushey-park", [300, 604]], ["east-sheen", [387, 506]], ["wimbledon", [466, 592]], ["primrose-hill", [518, 352]]];
const one = ([x, y], down) => {
  const lit = ([x, y]) => K.group(P.glow(K.ring(x, y, 19, 19, 12), "#8dff9a"), P.facet(P.star(x, y, 13, 3.6, 8), "#12351f", false), P.facet(P.star(x, y, 11.4, 2.9, 8), "#2fd35c", false), P.facet(P.star(x, y, 6.6, 2.3, 8, -67.5), "#f2ffe6", false));
  const ring = ([x, y]) => K.group(P.facet(annulus(x, y, 7.4, 3.9), "#12351f"), P.facet(annulus(x, y, 6.6, 4.7), "#4fe077"));
  return down ? lit([x, y]) : ring([x, y]);
};
const stars = () => K.group(STARS.map(([, at], i) => one(at, i < 4)));
stars.one = one;
const annulus = (x, y, r, q, n = 15) => { const o = K.times(n + 1, (i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]), p = K.times(n + 1, (i) => [x + q * Math.cos((-i / n) * 2 * Math.PI), y + q * Math.sin((-i / n) * 2 * Math.PI)]); return [...o, ...p]; };

// The two ways as far as Monday morning. He goes by the Belsize Road and skirts the Edgware Road (Book I, chapter 16). The plate shows them at rest, and a chosen
// journey runs over the same bends. [connection, bends on the ground]
const at = (lon, lat) => E.grid(lon, lat);
const WAY = {
  narrator: ["horsell-common", ["woking"], ["maybury-hill"], ["leatherhead", at(-0.505, 51.312), [-24.6, -22.6], [-20.4, -22.4], [-17, -22.6]], ["pyrford", [-16.4, -24], [-20.6, -23.6], [-24.4, -21.6]], ["maybury-hill"], ["byfleet"], ["weybridge"], ["shepperton-lock"], ["walton"], ["halliford"]],
  brother: ["regents-park", ["chalk-farm"], ["edgware", at(-0.171, 51.5455), at(-0.187, 51.5412), at(-0.203, 51.551), at(-0.226, 51.572), at(-0.252, 51.596)], ["high-barnet", [-9.2, 13.2], [-7.4, 14.6]]],
};
const legs = (who) => WAY[who].slice(1).map(([to, ...bends], i) => ({ from: i ? WAY[who][i][0] : WAY[who][0], to, via: bends.map(E.to) }));
const way = (line, tint) => K.group(P.facet(K.ribbon(line, 4.8, 4.8), "#1d1712", false), P.facet(K.ribbon(line, 2.6, 2.6), tint, false));
function ways(spot) {
  const line = (who) => { const l = legs(who); return M.simplify(K.smooth([spot(l[0].from), ...l.flatMap(({ to, via }) => [...via, spot(to)])], 3).filter((p, i, a) => !i || K.dist(p, a[i - 1]) > 1.2), 0.5); };
  return { narrator: way(line("narrator"), "#ffffff"), brother: way(line("brother"), "#ffb52e") };
}

// Shipping of all sorts in the Pool and on its way down to the sea; the trains on the Great Northern line; what burns.
function traffic() {
  const rnd = K.dice(12), river = [[2.9, -0.05], [3.6, -0.1], [4.3, 0.1], [5, 0], [5.6, 0.35], [6.6, 0.4], [6.9, -0.6], [7.3, -1.8], [8.2, -2.1], [8.9, -1.2], [9.2, 0], [10.4, -0.1], [11.8, -0.4], [13.4, -0.7], [15, -0.5], [17.2, 1.2], [19.4, 1], [21.4, -0.6], [23.6, -2.2], [26.6, -3.2], [30.4, -3.6], [33.4, -5.2], [36.8, -5.6], [41, -4.2], [44, -2.2], [47.5, 0.4], [53, 1.2], [59, 1.8]].map(E.to);
  const hulls = river.flatMap(([x, y], i) => { const b = river[Math.min(i + 1, river.length - 1)], a = i === river.length - 1 ? 0 : Math.atan2(b[1] - y, b[0] - x), l = 3.1; return K.times(i < 6 ? 3 : 1, () => { const X = x + rnd(-2.4, 2.4), Y = y + rnd(-1.2, 1.2), q = a + rnd(-0.3, 0.3); return [[l, 0], [l * 0.3, 0.8], [-l, 0.7], [-l, -0.7], [l * 0.3, -0.8]].map(([u, v]) => [X + u * Math.cos(q) - v * Math.sin(q), Y + u * Math.sin(q) + v * Math.cos(q)]); }); });
  // Great Northern trains went by slowly in endless procession (Book I, chapter 16).
  const track = (n) => E.run(E.pairs(E.D.rails[n])).map((l) => M.simplify(l, 1)).filter((l) => l.length > 1), rails = shape(["gnr", "ger", "lswr"].flatMap(track).map((l) => K.ribbon(l, 1.1, 1.1)), "#6f5a4c", { snap: 0.5 });
  const line = track("gnr").reduce((a, b) => (b.length > a.length ? b : a)), walk = []; { let left = 0; line.slice(1).forEach((b, i) => { const a = line[i], d = K.dist(a, b); for (let t = left; t < d; t += 2) walk.push([a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d]); left = 0; }); }
  if (walk[0][1] < walk.at(-1)[1]) walk.reverse();
  const train = (y) => { const i = walk.findIndex((p) => p[1] < y); if (i < 0 || i + 10 > walk.length) return null; const cars = K.times(4, (k) => K.ribbon([walk[i + k * 2 + (k > 0 ? 0 : 0)], [(walk[i + k * 2 + 1][0] + walk[i + k * 2 + 2][0]) / 2, (walk[i + k * 2 + 1][1] + walk[i + k * 2 + 2][1]) / 2]], 3, 3)), e = walk[i + 9]; return K.group(P.facet(cars.flat().length ? K.ribbon([walk[i - 1], e], 3.4, 3.4) : [], "#f3e6c9", false), K.shape(P.joined(cars), "facet", "#4a2a22"), P.facet(K.ribbon([walk[i + 8], e], 3.2, 2.4), "#171210", false), K.shape([[e[0], e[1]], [e[0] - 5, e[1] + 1], [e[0] - 13, e[1] + 6], [e[0] - 24, e[1] + 9], [e[0] - 21, e[1] + 4], [e[0] - 12, e[1] - 1], [e[0] - 4, e[1] - 3]], "facet", "#f7f5e8")); };
  return K.group(rails, K.shape(P.joined(hulls), "pen", "#1d1712"), train(262), train(222), train(178), train(140), train(96));
}
function fires() {
  // "Richmond Park and Kingston Hill" burning on Sunday night, the woods beyond Ham still on Monday; the villa at Barnet.
  const fire = (g, s, seed, drift = 1) => { const [x, y] = E.to(g), on = (a, b) => [x + a * s * drift, y - b * s], w = (i) => Math.sin(i * 2.1 + seed) * 1.6 * s;
    const trail = (wide, end, tint) => { const top = [], low = []; for (let i = 0; i <= 8; i++) { const t = i / 8, c = on(4 + end * t, 4 + 21 * t ** 0.7), h = wide * s * (0.3 + 0.9 * t ** 0.8 - 0.55 * t ** 4); top.push([c[0] - h * 0.4, c[1] - h - w(i)]); low.push([c[0] + h * 0.4, c[1] + h * 0.7 + w(i + 3)]); } return K.shape([...top, ...low.reverse()], tint ? "facet" : "shade", tint || "#2c2320"); };
    return K.group(trail(11, 64, null), trail(7.5, 46, "#75685d"), trail(4.6, 30, "#4a3d37"), P.glow(K.ring(x, y, 9 * s, 7 * s, 12), "#ff9a1f"), P.facet(P.star(x, y, 6 * s, 2.7 * s, 7), "#5a1408", false), P.facet(P.star(x, y, 5.2 * s, 2.3 * s, 7), "#e2470f", false), P.facet(P.star(x, y, 3.3 * s, 1.5 * s, 6), "#ffa31f", false), P.facet(K.ring(x, y, 1.2 * s, 1.2 * s, 7), "#fff0a8")); };
  return K.group(fire([-9.9, -7.4], 1, 3), fire([-12.6, -9.2], 0.8, 5), fire([-29.2, -20.6], 0.8, 7, -1), fire([-4.7, 15.1], 0.75, 11));
}
module.exports = { SPECK, MEASURE, GOING, machines, steam, stars, STARS, way, ways, legs, traffic, fires, glint, annulus };
