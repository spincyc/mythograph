// The wards of Jaggonath: knots etched into bronze over a door. They sleep until the ground shakes, burn a cold blue, and
// then throw threads of silver fire over doors, windows and walls, and from roof to roof (BSR Ch. 5). No two are alike.
"use strict";

const L = require("./phase-light");
const { K, P, group, times, dice, strokes, f, flat, l, many, EARTH } = L;

const turn = (x, y, r, a) => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)];
const loop = (pts, w, t) => { const c = K.smooth(pts, 4, true); return l([...c, c[0], c[1]], w, t, [1, 1]); };
const chain = (pts, w, t) => strokes(pts.map((p, i) => [p, pts[(i + 1) % pts.length]]), w, t);
// Each knot is drawn in a circle of radius 1 about 0, 0.
const KNOTS = {
  trefoil: (at, w, t) => group(times(3, (i) => loop([at(0, 0.16), at(i * 120 - 90 - 38, 0.62), at(i * 120 - 90, 0.96), at(i * 120 - 90 + 38, 0.62)], w, t)), loop(times(10, (i) => at(i * 36, 0.52)), w * 0.8, t)),
  squares: (at, w, t) => group(chain(times(4, (i) => at(i * 90, 0.98)), w * 1.4, t), chain(times(4, (i) => at(i * 90 + 45, 0.98)), w * 1.4, t), loop(times(8, (i) => at(i * 45, 0.34)), w, t)),
  spiral: (at, w, t) => group(times(3, (k) => l(times(9, (i) => at(k * 120 + i * 40, 0.1 + i * 0.105)), w * 1.1, t, [1, 0.6])), loop(times(12, (i) => at(i * 30, 1)), w * 0.8, t)),
  star: (at, w, t) => group(chain(times(5, (i) => at(i * 144 - 90, 1)), w * 1.4, t), loop(times(10, (i) => at(i * 36, 0.62)), w * 0.8, t)),
  eye: (at, w, t) => group(loop([at(180, 1), at(232, 0.6), at(270, 0.56), at(308, 0.6), at(0, 1), at(52, 0.6), at(90, 0.56), at(128, 0.6)], w, t), loop(times(8, (i) => at(i * 45, 0.3)), w, t), strokes([[at(270, 0.6), at(270, 1)], [at(240, 0.64), at(236, 0.98)], [at(300, 0.64), at(304, 0.98)]], w * 1.2, t)),
  ladder: (at, w, t) => group(l([at(250, 1), at(200, 0.4), at(20, 0.4), at(70, 1)], w, t, [1, 1]), l([at(290, 1), at(340, 0.4), at(160, 0.4), at(110, 1)], w, t, [1, 1]), strokes([[at(180, 0.86), at(0, 0.86)]], w * 1.4, t)),
};
/** kind of knot, its middle and radius. state: sleeping (bronze), burning (blue with a pale rim), low (a glimmer) */
function ward(kind, x, y, r, state = "sleeping") {
  const [plate, rim, line] = { sleeping: ["#8a6230", "#5a3b1f", "#f0c880"], burning: ["#1d63a8", EARTH.light, "#ffffff"], low: ["#1d2745", "#33406a", "#7fa6d8"] }[state], at = (a, k) => turn(x, y, r * 0.74 * k, a);
  return group(state === "burning" && [2.5, 1.8].map((k) => P.glow(P.circle(x, y, r * k, 14), EARTH.light)), f(P.circle(x, y, r + 2, 14), rim), f(P.circle(x, y, r, 14), plate), KNOTS[kind](at, Math.max(1.5, r * 0.15), line));
}

// Fire that runs along a line in jumps. Each end is a point and the middle strays.
function bolt(points, w, t, seed, stray = 7, step = 17) {
  const r = dice(seed), out = [points[0]];
  points.slice(1).forEach((b, i) => { const a = points[i], n = Math.max(1, Math.round(K.dist(a, b) / step)); for (let j = 1; j <= n; j++) { const u = j / n, d = K.dist(a, b) || 1, s = j === n ? 0 : r(-stray, stray); out.push([a[0] + (b[0] - a[0]) * u - ((b[1] - a[1]) / d) * s, a[1] + (b[1] - a[1]) * u + ((b[0] - a[0]) / d) * s]); } });
  return flat(P.limb(out, out.map((_, i) => Math.max(0.4, w * (1 - 0.62 * (i / (out.length - 1)))))), t);
}
// The shivering web over one house: from the ward to the corners, round the windows and up to the ridge.
const web = (from, to, seed, t = "#e9f7ff") => group(to.map((p, i) => bolt([from, ...p], 3, t, seed + i, 5, 13)));

module.exports = { ward, bolt, web, KNOTS };
