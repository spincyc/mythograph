// The towns and houses of the map "The Black Sun in the North". Lamplight belongs to people, and
// each place has as much of it as the pages give.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const G = require("./land-ground");
const { group, times, dice, place } = K;
const { ROCK, LAND, SEA, flat, soft, many, jet } = G;

const LAMP = { white: "#ffeec6", light: "#f6c468", gold: "#e0a23f", dark: "#4a3426" };
const MARBLE = { lit: "#f4ead2", mid: "#cdbfae", shade: "#86798a", dark: "#4b4157" };
const WALL = { front: "#3d374e", roof: "#8780a3", mud: "#3f3834", shed: "#6b6058" };
const dots = (list, tint, r = 1.1) => many(list.map(([x, y]) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]]), tint);

// Rows of gabled houses, from the back to the front: [x0, x1, y] each. lamps is the share of houses with a lit window.
function houses(rows, { seed = 3, w = 9, h = 9, lamps = 0.7, roof = WALL.roof, lamp = LAMP.light } = {}) {
  const rnd = dice(seed);
  return group(rows.map(([x0, x1, y]) => {
    const walls = [], roofs = [], lit = [];
    for (let x = x0; x < x1;) { const a = w * rnd(0.75, 1.3), b = h * rnd(0.75, 1.35), y1 = y + rnd(-1.5, 1.5), top = y1 - b; walls.push([[x, y1], [x, top], [x + a * 0.5, top - a * 0.62], [x + a, top], [x + a, y1]]); roofs.push([[x - 0.6, top + 0.6], [x + a * 0.5, top - a * 0.7], [x + a * 0.62, top - a * 0.42], [x + a * 0.2, top + 0.9]]); if (rnd() < lamps) lit.push([x + a * rnd(0.3, 0.7), y1 - b * rnd(0.3, 0.7)]); if (rnd() < lamps * 0.4) lit.push([x + a * rnd(0.2, 0.8), y1 - b * rnd(0.2, 0.8)]); x += a * rnd(0.92, 1.1); }
    return group(jet(P.joined(walls)), many(roofs, roof), dots(lit, lamp));
  }));
}

// Towers with spires, each [x, width, height of the wall, height of the spire].
const tower = ([x, w, h, s]) => [[x - w / 2, 0], [x - w / 2, -h], [x - w * 0.66, -h - 1.6], [x, -h - s], [x + w * 0.66, -h - 1.6], [x + w / 2, -h], [x + w / 2, 0]];
const plane = ([x, w, h, s]) => [[x - w / 2, 0], [x - w / 2, -h], [x - w * 0.66, -h - 1.6], [x, -h - s], [x - w * 0.1, -h], [x - w * 0.1, 0]];

// The great cathedral of Jaggonath: cream marble, arches and buttresses, bright by moon and lamp
// (Black Sun Rising, Ch. 1).
function cathedral(x, y, k = 1) {
  const back = [[0, 7, 34, 40]], front = [[-15, 9, 34, 25], [15, 9, 34, 25]], side = [[-25, 4, 16, 9], [25, 4, 16, 9], [-31, 3.4, 9, 7], [31, 3.4, 9, 7]];
  return place(group(
    many(back.map(tower), MARBLE.mid), many(back.map(plane), MARBLE.lit),
    flat([[-31, 0], [-31, -9], [-20, -24], [20, -24], [31, -9], [31, 0]], MARBLE.shade), many(side.map(tower), MARBLE.mid),
    flat([[-12, 0], [-12, -30], [0, -44], [12, -30], [12, 0]], MARBLE.mid), many(front.map(tower), MARBLE.mid), many([...front, ...side].map(plane), MARBLE.lit),
    many([[-15, 3], [15, 3], [0, 0]].map(([a]) => (a ? [[a - 1.6, -12], [a - 1.6, -24], [a, -28], [a + 1.6, -24], [a + 1.6, -12]] : [[-4.4, 0], [-4.4, -10], [0, -16], [4.4, -10], [4.4, 0]])), MARBLE.dark),
    flat(P.ellipse(0, -25.5, 5, 5, 10), LAMP.light), flat([[-3, 0], [-3, -9.4], [0, -13.6], [3, -9.4], [3, 0]], LAMP.white),
    flat([[-24, 0], [24, 0], [29, 5], [-29, 5]], MARBLE.shade),
  ), x, y, { scale: k });
}
// The castle that Gerald Tarrant built twice: Merentha in ivory, and its copy in black glass (Ch. 25).
const CASTLE = [[-22, 7, 15, 12], [22, 7, 15, 12], [-13, 8, 24, 17], [14, 8, 27, 18], [-5, 6, 32, 16], [2, 9, 40, 34]];
function castle(x, y, k, { body, lit, wall = body, pane }) {
  return place(group(body ? many(CASTLE.map(tower), body) : jet(P.joined(CASTLE.map(tower))), many(CASTLE.map(plane), lit), flat([[-29, 2], [-29, -9], [-25, -12], [25, -12], [29, -9], [29, 2]], wall || LAND.gloom), pane && many([[-13, -14], [14, -16], [2, -24], [2, -34]].map(([a, b]) => [[a - 1, b], [a - 1, b - 5], [a, b - 7], [a + 1, b - 5], [a + 1, b]]), pane)), x, y, { scale: k });
}

function jaggonath(x, y) {
  return group(
    soft(P.ellipse(x, y - 4, 86, 33, 12), "#3a3038"),
    houses([[x - 58, x + 54, y - 22], [x - 72, x + 68, y - 12]], { seed: 5, lamps: 0.75 }),
    cathedral(x - 2, y - 4, 1),
    houses([[x - 80, x - 34, y - 1], [x + 32, x + 76, y - 1]], { seed: 7, lamps: 0.9 }),
    houses([[x - 74, x + 70, y + 11], [x - 56, x + 54, y + 21]], { seed: 9, lamps: 0.95 }),
  );
}
// Mud, ragged cliffs and long piers (Ch. 19).
function kale(x, y) {
  const piers = [[-34, -9], [-18, -18], [0, -15], [17, -21], [33, -10]];
  return group(many(piers.map(([a, b]) => [[x + a, y], [x + a + 5, y + b - 14], [x + a + 7.4, y + b - 14], [x + a + 3, y]]), WALL.shed), houses([[x - 40, x + 38, y + 4], [x - 48, x + 46, y + 13], [x - 40, x + 40, y + 22]], { seed: 11, w: 8, h: 8, lamps: 0.62 }), dots(piers.map(([a, b]) => [x + a + 6, y + b - 15]), LAMP.light, 1.4), mast(x + 30, y - 25, 0.8), mast(x - 6, y - 25, 0.7));
}
const mast = (x, y, k = 1) => place(group(flat([[-9, -2], [9, -2.6], [6, 2], [-6, 2]], "#5a4638"), flat([[-0.6, -2], [-0.6, -17], [0.6, -17], [0.6, -2]], WALL.shed), flat([[1, -16], [8, -5], [1, -4]], MARBLE.mid)), x, y, { scale: k });
// An old crater with a gap in its wall, and in it more lamps than one can count, like stars (Ch. 21).
function morgot([x, y]) {
  const rnd = dice(19), ring = (a, b, k, seed) => { const d = dice(seed); return times(22, (i) => { const t = ((i + 0.5) / 22) * Math.PI * 2; return [x + a * Math.cos(t) * d(0.95, 1.06), y + b * Math.sin(t) * d(0.94, 1.08) - k]; }); };
  const lights = times(46, () => { const t = rnd(0, 6.28), r = Math.sqrt(rnd(0.05, 0.92)); return [x + 25 * r * Math.cos(t), y - 6 + 11 * r * Math.sin(t)]; });
  return group(soft(P.ellipse(x, y + 3, 52, 30, 12), SEA.shoal), jet(ring(43, 23, -5, 4)), flat(ring(43, 23, 2, 4), ROCK.mid), jet(ring(34, 17, 5, 6)), flat(ring(29, 13, 4.5, 7), SEA.deep), flat([[x + 13, y + 6], [x + 25, y + 3], [x + 33, y + 24], [x + 17, y + 27]], SEA.deep), many([[[x - 43, y - 2], [x - 34, y - 14], [x - 26, y - 18], [x - 30, y - 8], [x - 34, y + 3]], [[x - 20, y - 19], [x + 2, y - 24], [x + 22, y - 19], [x + 2, y - 18]]], ROCK.lit), dots(lights, LAMP.light, 0.95), houses([[x - 14, x + 8, y - 19]], { seed: 2, w: 7, h: 6, lamps: 1 }));
}
// Grey, mean and muddy: bars, poor inns and few lamps (Ch. 21; Crown of Shadows, Ch. 32).
const mordreth = (x, y) => group(soft([[x - 44, y + 4], [x - 26, y - 11], [x + 14, y - 13], [x + 42, y - 2], [x + 34, y + 11], [x - 20, y + 13]], WALL.mud), many([[-20, 24], [2, 28], [22, 22]].map(([a, b]) => [[x + a, y + 6], [x + a - 3, y + b], [x + a, y + b], [x + a + 3, y + 6]]), WALL.shed), houses([[x - 32, x + 30, y - 3], [x - 26, x + 32, y + 7]], { seed: 23, w: 11, h: 5, lamps: 0.16, roof: WALL.shed }));
const town = (x, y, seed, { n = 4, lamps = 0.8, w = 8, rows = 2 } = {}) => houses(times(rows, (i) => [x - n * w * (0.5 - 0.1 * i), x + n * w * (0.5 - 0.1 * i) - 2, y - (rows - 1 - i) * 8]), { seed, w, h: 7, lamps });
// The dozen small settlements along the Lethe (Ch. 28).
const hamlets = (list) => group(list.map(([x, y], i) => houses([[x - 6, x + 5, y]], { seed: 40 + i, w: 6, h: 4.6, lamps: 0.8 })));
// A fortified inn: a round wall with a lamp over its gate (Ch. 14).
const dae = (x, y, k = 1) => place(group(flat([[-9, 0], [-9, -7], [-4, -10], [5, -10], [9, -7], [9, 0], [4, 3], [-5, 3]], WALL.front), flat([[-9, -7], [-4, -10], [5, -10], [9, -7], [4, -5], [-5, -5]], WALL.roof), flat([[-3.4, -7], [-3.4, -12], [0.4, -16], [4.4, -12], [4.4, -7]], LAND.gloom), dots([[0.5, -10], [0, -1.6]], LAMP.light, 1.5)), x, y, { scale: k });

// The Hunter's keep: black glass on a black mountain, above the roof of trees, with a thin moon behind (Ch. 25).
function keep(x, y) {
  return group(flat([[x - 62, y + 26], [x - 40, y + 8], [x - 26, y + 4], [x - 14, y - 6], [x + 14, y - 6], [x + 30, y + 6], [x + 46, y + 12], [x + 64, y + 28], [x + 20, y + 34], [x - 24, y + 34]], "#141622"), flat([[x - 62, y + 26], [x - 40, y + 8], [x - 26, y + 4], [x - 14, y - 6], [x - 18, y + 10], [x - 30, y + 20], [x - 34, y + 31]], "#262b3d"), flat([...K.arc(x - 2, y - 30, 33, 33, 200, 340, 12), ...K.arc(x - 2, y - 26, 32, 32, 340, 200, 12)], "#cfe2ee"), castle(x, y - 5, 1.12, { lit: "#5f7f9e", wall: "#0a0c13", pane: "#8fd6f7" }));
}
// The House of Storms: a windowless, six-sided obelisk of ice-slick black basalt that widens as
// it rises above the converging crustal faults, brooding under dark cloud (Ch. 40 ¶57, 62; Ch. 43 ¶78).
function storms(x, y) {
  const j = (pts, tint) => flat(pts.map(([a, b]) => [x + a, y + b]), tint);
  const k = (pts) => jet(pts.map(([a, b]) => [x + a, y + b]));
  return group(
    // Subtle dark storm-rack brooding behind the obelisk's crown (no cartoon lightning bolt).
    flat([[-54, -56], [-36, -69], [-10, -72], [12, -78], [36, -71], [54, -60], [34, -50], [-2, -52], [-34, -49]].map(([a, b]) => [x + a, y + b]), "#14121e"),
    j([[-44, -58], [-28, -66], [-6, -68], [12, -73], [30, -67], [8, -64], [-18, -59]], "#36334c"),
    // Stark black silhouette of the six-sided widening basalt obelisk + rock plinth at its foot.
    k([[-16, 6], [-11, 2], [-19, -42], [-11, -50], [11, -50], [19, -42], [11, 2], [16, 6], [0, 9]]),
    // Three visible outward-flaring faces of the hexagonal basalt shaft (left moon-lit, center dark, right obsidian).
    j([[-11, 2], [-19, -42], [-7, -38], [-4, 5]], "#2d384f"),
    j([[-4, 5], [-7, -38], [7, -38], [4, 5]], "#171b29"),
    j([[4, 5], [7, -38], [19, -42], [11, 2]], "#090b12"),
    // Steeply angled hexagonal crown at the widened top.
    j([[-19, -42], [-11, -50], [11, -50], [19, -42], [7, -38], [-7, -38]], "#22293c"),
    // Cold moon-rim specular glints along the polished western edge, front bevel, and upper hex rim.
    j([[-11, 2], [-19, -42], [-17, -41.4], [-9.4, 2.4]], "#9db7d4"),
    j([[-4.5, 4.8], [-7.5, -38], [-6.1, -38], [-3.2, 4.9]], "#6c84a3"),
    j([[-19, -42], [-11, -50], [11, -50], [8, -48.2], [-10.2, -48.2], [-16.6, -41.5]], "#cfe2ee"),
    j([[-7, -38], [7, -38], [6.2, -36.8], [-6.2, -36.8]], "#87a0bf"),
  );
}
// People on horseback, far off: a dark shape and one plane in the moon. The last of them may carry a lamp.
const HORSE = [[-10, -9], [-8, -12.4], [2, -12.4], [6, -15], [9, -20], [11, -19.4], [15, -14.4], [13.4, -13], [10.4, -14.4], [8.4, -9], [9.6, -4], [11, 0], [9, 0], [6.6, -4.4], [4.6, -7], [-4, -7], [-6, -4], [-4.6, 0], [-6.8, 0], [-9, -4], [-9.6, -7], [-13, -4.6], [-12.6, -10]], SEAT = [[-3.4, -12], [-3.6, -18], [-2.4, -22], [-2, -26], [0.4, -27.4], [2.4, -25.6], [2, -22], [4, -18.4], [7, -15.6], [6, -14.4], [3, -15.6], [3.4, -12], [5, -7], [3, -6.6], [0.6, -11]];
function riders(list, lamp) {
  const on = (pts) => list.map(([x, y, k = 1]) => pts.map(([a, b]) => [x + a * k, y + b * Math.abs(k)]));
  return group(jet(P.joined(on(HORSE.map(([a, b]) => [a * 1.08, b * 1.06 + 0.6])))), many(on(HORSE), "#5b5570"), jet(P.joined(on(SEAT))), many([...on([[-10, -9], [-8, -12.4], [2, -12.4], [6, -15], [9, -20], [9.4, -17], [6, -12], [1, -10.4], [-7, -10]]), ...on([[-3.4, -12], [-3.6, -18], [-2.4, -22], [-2, -26], [0.4, -27.4], [-0.4, -22], [-1, -17], [-0.8, -12]])], "#b9b2cf"), lamp && dots(lamp, LAMP.light, 1.7));
}
// The farmhouse west of the Forest: one lit window, and the hatch of the cellar beside it (Dominion).
const farm = (x, y) => group(jet([[x - 11, y], [x - 11, y - 8], [x - 5, y - 15], [x + 7, y - 15], [x + 12, y - 8], [x + 12, y]]), flat([[x - 13, y - 7], [x - 5, y - 16], [x + 7, y - 16], [x + 1, y - 7]], WALL.roof), dots([[x + 7, y - 4]], LAMP.light, 1.8), flat([[x - 21, y + 1], [x - 18, y - 4], [x - 13, y - 3], [x - 13, y + 1]], WALL.shed));
// Dead towns on the border, without a lamp.
const dead = (x, y) => houses([[x - 18, x + 16, y - 5], [x - 13, x + 20, y + 3]], { seed: 51, w: 8, h: 6, lamps: 0, roof: WALL.shed });
// A boat driven on the rocks between Hade and Asmody (Crown of Shadows, Ch. 31).
const wreck = (x, y) => group(jet([[x - 14, y + 3], [x - 8, y - 5], [x + 4, y - 2], [x + 14, y - 8], [x + 9, y + 5], [x - 6, y + 8]]), flat([[x - 14, y + 1], [x - 8, y - 6], [x + 4, y - 3], [x + 14, y - 9], [x + 11, y - 2], [x - 6, y + 4]], "#8a6a52"), flat([[x - 3, y - 2], [x - 12, y - 19], [x - 10.6, y - 19.6], [x - 0.6, y - 3]], WALL.shed), flat([[x - 10, y - 17], [x + 1, y - 11], [x - 4, y - 5]], MARBLE.mid));
// White tents in a row before the trees (Crown of Shadows, Ch. 32).
const pale = (x, y) => group(jet(P.joined([[-10, 0], [1, -3], [12, 1]].map(([a, b]) => [[x + a - 6.4, y + b + 0.8], [x + a, y + b - 11], [x + a + 6.4, y + b + 0.8]]))), many([[-10, 0], [1, -3], [12, 1]].map(([a, b]) => [[x + a - 5.4, y + b], [x + a, y + b - 9.6], [x + a + 1, y + b]]), MARBLE.lit));
// A clearing among firs, with a small fire (Ch. 34).
const clearing = (x, y) => group(jet(P.joined([[-13, -3, 15], [-6, -8, 17], [8, -8, 18], [15, -2, 14]].map(([a, b, h]) => [[x + a - 4.4, y + b], [x + a, y + b - h], [x + a + 4.4, y + b]]))), many([[-13, -3, 15], [-6, -8, 17], [8, -8, 18], [15, -2, 14]].map(([a, b, h]) => [[x + a - 4.4, y + b], [x + a, y + b - h], [x + a - 0.6, y + b]]), "#4e5a72"), flat(P.flame(x + 1, y, 6, 8), LAMP.light));
// Tents of hide, and no fence (Ch. 32).
const tents = (x, y, list = [[-16, -4], [0, -8], [15, -3], [-7, 5], [9, 6]]) => group(many(list.map(([a, b]) => [[x + a - 7, y + b], [x + a, y + b - 11], [x + a + 7, y + b]]), "#4d4038"), many(list.map(([a, b]) => [[x + a - 7, y + b], [x + a, y + b - 11], [x + a - 1, y + b]]), "#a58a6a"));
// The first port of the east, safe behind works that it made itself (Crown of Shadows, Ch. 1).
function faraday(x, y) {
  return group(many([[4, 12, 40], [-2, 24, 34]].map(([a, b, c]) => [[x + a, y + b - 3], [x + c, y + b - 1], [x + c, y + b + 1.6], [x + a, y + b]]), WALL.shed), houses([[x - 38, x + 2, y - 18], [x - 46, x + 9, y - 9], [x - 44, x + 12, y], [x - 34, x + 6, y + 9]], { seed: 29, lamps: 0.85 }), flat(G.band(K.smooth([[x + 4, y - 24], [x + 34, y - 26], [x + 54, y - 8], [x + 57, y + 12]], 6), () => 3.4), "#8780a3"), mast(x + 34, y + 6, 1.2), mast(x + 30, y - 10, 0.8), dots([[x + 40, y + 10], [x + 34, y + 22], [x + 57, y + 11]], LAMP.light, 1.6));
}

module.exports = { LAMP, MARBLE, WALL, dots, houses, cathedral, castle, jaggonath, kale, morgot, mordreth, town, hamlets, dae, keep, storms, tents, farm, dead, wreck, pale, clearing, faraday, mast, riders };
