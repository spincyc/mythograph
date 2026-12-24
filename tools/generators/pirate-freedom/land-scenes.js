// Seven scenes of Chris's way, each struck on a silver coin, for the sheet pirate-freedom.
// Every scene is drawn about its own middle, inside a circle of radius R. The people come from
// cast.js. Beside each scene stand the pages that it follows.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const F = require("../../kit/figures");
const M = require("../../kit/map");
const C = require("./cast");

const { group, place, times, ring } = K;
const { facet, pen, soft, strokes, shadow, glow } = P;
const { steed } = F.engraved;
const { person, spots, LOOKS } = C;
const R = 47;
const INK = "#2f251c", SILVER = "#cfc9ba", GOLD = "#e0ab2b", SAND = "#e6cf9b";

// A convex cut, so that a scene ends at the rim of its coin.
function cutTo(points, rim) {
  return rim.reduce((pts, a, i) => {
    const b = rim[(i + 1) % rim.length], side = ([x, y]) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    return pts.flatMap((p, j) => {
      const q = pts[(j + pts.length - 1) % pts.length], sp = side(p), sq = side(q), t = sq / (sq - sp || 1), at = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t];
      return sp >= 0 ? (sq >= 0 ? [p] : [at, p]) : sq >= 0 ? [at] : [];
    });
  }, points);
}
const RIM = ring(0, 0, R - 0.8, R - 0.8, 40);
const inside = (part) => ({
  structures: part.structures.flatMap((s) => {
    // Points closer than a hair to their neighbours' line cost more than they show.
    const thin = s.points.length > 7 ? M.simplify([...s.points, s.points[0]], 0.28).slice(0, -1) : s.points, whole = thin.length > 2 ? thin : s.points;
    if (whole.every(([x, y]) => Math.hypot(x, y) < R - 0.8)) return [{ ...s, points: whole }];
    const points = cutTo(whole, RIM);
    return points.length > 2 ? [{ ...s, points }] : [];
  }),
  lines: part.lines,
});

/** The coin: a milled silver rim about a scene. */
function coin(ground, ...parts) {
  const disc = (r, tint, n = 14) => facet(ring(0, 0, r, r, n), tint);
  return group(
    shadow(ring(3, 5, R + 6, R + 6, 14)), disc(R + 6.7, INK), disc(R + 5.5, SILVER),
    strokes(times(24, (i) => { const a = (i * Math.PI) / 12; return [[(R + 5.4) * Math.cos(a), (R + 5.4) * Math.sin(a)], [(R + 1.6) * Math.cos(a), (R + 1.6) * Math.sin(a)]]; }), 1.2),
    disc(R + 0.7, INK), disc(R - 0.6, ground), inside(group(...parts)),
  );
}

const ground = (y, tint, wave = 2) => facet([[-60, y], [-34, y - wave], [-8, y + wave * 0.6], [20, y - wave * 0.5], [60, y + wave * 0.4], [60, 70], [-60, 70]], tint);
const swell = (y, n = 3, tint) => times(n, (i) => pen(times(9, (j) => [-44 + j * 11, y + i * 7 + (j % 2 ? -1 : 1)]), 0.8, { tint }));
const palm = (x, y, k = 1) => place(group(
  pen([[0, 0], [2, -14], [7, -30]], 3, { tint: "#6d5434", press: [1, 0.7] }),
  [[-15, -30], [-11, -40], [3, -45], [18, -41], [23, -31], [17, -23]].map((t) => soft(P.leaf([7, -31], t, 5.4, t[0] < 7 ? 2.4 : -2.4), "#6f8550")),
), x, y, { scale: k });

/** He turns back on the road to wave, and Brother Ignacio stands crying in the gate (p. 21). */
function gate() {
  const monk = { x: -20, y: 28, scale: 0.43 }, boy = { state: "boy", x: 21, y: 38, scale: 0.44, flip: true }, eye = spots("ignacio", monk).eye;
  return coin("#dfe3cf",
    facet([[-60, 4], [-30, -8], [6, -3], [30, -12], [60, -4], [60, 30], [-60, 30]], "#a9b98a"),
    facet([[-60, -16], [-1, -16], [-1, 26], [-60, 26]], "#d5c29b", false), facet([[-37, -27], [-3, -27], [-3, 26], [-37, 26]], "#e4d4ae", false),
    pen([[-60, -16], [-37, -16], [-37, -27], [-3, -27], [-3, -16], [-1, -16], [-1, 26]], 1.3, { press: [1, 1], curved: false }),
    // The garden of the monks shows behind him.
    facet([[-32, 26], [-32, -9], [-28, -17], [-20, -22], [-12, -17], [-8, -9], [-8, 26]], "#f3ecc9"), facet([[-32, 26], [-32, 4], [-22, 1], [-8, 5], [-8, 26]], "#9db07a"), pen([[-32, 26], [-32, -9], [-28, -17], [-20, -22], [-12, -17], [-8, -9], [-8, 26]], 1.4, { press: [1, 1] }),
    strokes([[[-37, -22.5], [-29, -22.5]], [[-12, -23], [-3, -23]], [[-7, 2], [-3, 2]], [[-7, -12], [-2, -12]], [[-50, 6], [-41, 6]]], 0.8),
    pen([[-20, -39.5], [-20, -27]], 1.8, { press: [1, 1] }), pen([[-24, -35.6], [-16, -35.6]], 1.8, { press: [1, 1] }),
    ground(25, "#d8bf87", 1.4), pen([[-9, 27], [10, 31], [30, 40], [38, 48]], 1, { press: [0.3, 1] }), pen([[-30, 28], [-14, 36], [2, 48]], 1, { press: [0.3, 1] }),
    person("ignacio", { ...monk, tilt: 12, to: [eye[0] + 0.6, eye[1] + 1.4] }), person("chris", { ...boy, pose: { hands: [[-9, -50], [20, -97]] }, tilt: -4 }),
  );
}

/** Mountains rise out of the sea, green all over. He stands barefoot on the beach with a musket, and the longboat takes Burt back (pp. 78-79). */
function marooned() {
  const boy = { state: "sailor", x: 17, y: 41, scale: 0.47, flip: true }, hand = [4, 15];
  return coin("#dce6de",
    facet([[-2, -4], [6, -18], [13, -24], [20, -38], [27, -31], [34, -41], [60, -30], [60, 30], [-2, 30]], "#6f9a62"), facet([[20, -38], [27, -31], [25, -12], [34, 4], [18, 0]], "#547d4e"), facet([[34, -41], [60, -30], [60, 10], [40, -8]], "#547d4e"), facet([[-2, -4], [6, -18], [13, -24], [10, -8], [14, 6], [-2, 6]], "#85ad72"),
    facet([[-60, -6], [4, -6], [10, 4], [16, 22], [-60, 40]], "#8fb3b0", false), swell(1, 2, "#dfe6dc"),
    // The Weald, far out.
    pen([[-33, -8], [-33, -25]], 1.1, { press: [1, 1] }), pen([[-27, -8], [-27, -27]], 1.1, { press: [1, 1] }), pen([[-21, -8], [-21, -23]], 1.1, { press: [1, 1] }),
    facet([[-37, -22], [-30, -22], [-30, -11], [-36.6, -11]], "#f4ead0", false), facet([[-30, -25], [-23.6, -25], [-24, -11], [-30, -11]], "#f4ead0", false), facet([[-23.4, -20], [-18, -20], [-18, -11], [-23.4, -11]], "#f4ead0", false), soft([[-40, -10], [-16, -9], [-19, -4], [-37, -4]], "#4c3524"),
    // Burt sits in the back of the longboat.
    person("burt", { x: -14, y: 28, scale: 0.29, flip: true }), facet([[-24, 13], [0, 13], [2, 34], [-24, 34]], "#8fb3b0", false), times(2, (i) => group(soft(P.circle(-33 + i * 8, 5.6, 2.5, 7), "#b98660"), soft([[-36 + i * 8, 13], [-35.4 + i * 8, 8.4], [-31 + i * 8, 8.4], [-30 + i * 8, 13]], i ? "#7d6a4c" : "#8f8468"))),
    soft([[-40, 11], [-6, 10.4], [-10, 18], [-34, 18]], "#7c5a38"), strokes([[[-30, 11], [-36, 21]], [[-22, 11], [-27, 21]]], 1.4),
    facet([[-60, 52], [-34, 36], [-8, 27], [8, 22], [30, 19], [60, 17], [60, 70], [-60, 70]], SAND), pen([[-46, 43], [-20, 31], [8, 22], [30, 19], [50, 17]], 0.9),
    palm(36, 24, 0.86),
    pen([[3, 42], [4.4, -4]], 1.9, { press: [1, 0.55], curved: false }), pen([[3, 42], [3.4, 28]], 3, { tint: "#6b4526", press: [1, 0.6], curved: false }), person("chris", { ...boy, to: hand }),
  );
}

/** In the cabin of the Weald: the map lies on the table under an inkstand, and Burt holds up a guinea (pp. 136-137). */
function burt() {
  const man = { x: -17, y: 63, scale: 0.98 }, coinAt = [12, -13];
  return coin("#a5713f",
    strokes([[[-60, -37], [60, -37]], [[-60, 10], [60, 10]]], 1.2, "#6e4726"),
    // Wide windows, with the sea in them.
    [[-30, -8], [-4, 18], [22, 44]].map(([a, b]) => group(facet([[a, -32], [b, -32], [b, 2], [a, 2]], "#dfe9e0", false), facet([[a, -10], [b, -10], [b, 2], [a, 2]], "#8fb3b0", false), strokes([[[(a + b) / 2, -32], [(a + b) / 2, 2]], [[a, -16], [b, -16]]], 1, "#6e4726"), pen([[a, -32], [b, -32], [b, 2], [a, 2], [a, -32]], 1.4, { press: [1, 1], curved: false }))),
    person("burt", { ...man, to: coinAt, tilt: 4 }), person("chris", { state: "sailor", x: 34, y: 70, scale: 0.98, flip: true, tilt: 8 }),
    // The table, the map with the road of the gold, the inkstand.
    facet([[-60, 24], [60, 24], [60, 60], [-60, 60]], "#6e4726", false), pen([[-60, 24], [60, 24]], 1.3, { press: [1, 1] }),
    facet([[-20, 26], [25, 26], [34, 43], [-28, 43]], "#f3e6c2", false), facet([[-20, 26], [-9, 26], [-6, 31], [2, 33], [8, 36], [9, 43], [-28, 43]], "#cfe0d6"), pen([[-9, 26], [-6, 31], [2, 33], [8, 36], [9, 43]], 1, { press: [1, 1] }), pen([[-20, 26], [25, 26], [34, 43], [-28, 43], [-20, 26]], 1, { press: [1, 1], curved: false }),
    times(6, (i) => soft(P.circle(11 + [2, 1.2, -1.6, -5, -9, -13][i], [41, 37.4, 34, 31.6, 29.6, 27.6][i], 1.15, 6), "#c8901a")),
    facet([[19, 28], [27, 28], [28.6, 24], [17.4, 24]], "#e0b04a", false), facet(P.ellipse(23, 24, 5.6, 1.8, 10), "#a8741c"), pen([[24, 24], [31, 8]], 1.3, { tint: "#f8efd8", press: [0.6, 1] }),
    facet(P.circle(...coinAt, 5.6, 12), INK, false), facet(P.circle(...coinAt, 4.6, 12), "#f0c040", false), facet(P.circle(coinAt[0] - 0.4, coinAt[1] - 0.4, 2.6, 10), "#f9e08a", false),
  );
}

/** The white galley, low, with two masts that lean apart and a long bowsprit, burns in the calm, and Jaime stands on her quarterdeck (pp. 148, 166, 218-219). */
const whiteShip = () => coin("#e9b878",
  facet([[-60, -60], [60, -60], [60, -22], [20, -30], [-20, -26], [-60, -34]], "#8f5a4c"), facet([[-60, 14], [60, 14], [60, 60], [-60, 60]], "#7a6a6e", false),
  facet([[-24, 17], [28, 17], [20, 42], [-12, 42]], "#e08a3a"), strokes([[[-20, 22], [22, 22]], [[-14, 28], [24, 28]], [[-12, 35], [14, 35]]], 1.3, "#f7d98c"),
  soft([[8, 0], [2, -28], [10, -36], [4, -46], [22, -54], [40, -40], [30, -30], [29, -4]], "#a98d80"),
  // The mainsail still hangs, the foresail burns, the jib is set to the bowsprit.
  soft([[-11.6, -37], [-20, -30], [-22, 0], [-8, 2]], "#f8f0dc"), soft([[19.6, -32], [11, -26], [5, -6], [16, -8]], "#f8f0dc"), soft([[22, -33], [33, -18], [44, -8], [25, 1], [24, -14]], "#f8f0dc"),
  [[4, 6, 17, 30, -3], [13, 7, 17, 25, 4], [22, 6, 12, 18, 4]].map(([x, y, w, h, l], i) => soft(P.flame(x, y, w, h, l), ["#c8391c", "#d9551f", "#cf4a1e"][i])), [[5, 6, 9, 17, -1], [14, 7, 8, 14, 2]].map((a) => facet(P.flame(...a), "#f6c54a")),
  pen([[-7, 8], [-12, -41]], 2.2, { press: [1, 0.7] }), pen([[14, 8], [21, -38]], 2.2, { press: [1, 0.7] }), pen([[-11, -36], [-22, 1]], 1, { press: [1, 1] }),
  person("jaime", { x: -28, y: 3, scale: 0.24 }),
  soft([[-41, -1], [-24, 3.4], [-20, 6.4], [24, 5.6], [33, 2], [28, 12], [22, 16], [-28, 16], [-36, 9]], "#fbf6e6"), pen([[-37, 7], [0, 10.4], [30, 7]], 1), pen([[29, 5], [46, -9]], 1.9, { press: [1, 0.6] }),
);

// A mule under two packs of gold, about 44 long, walking to the right.
const mule = (tint, k = 1.75) => group(
  steed(0, 0, { gait: "walk", tint, scale: k }),
  soft([[-9, -27], [7, -27], [9, -14], [5, -11], [-7, -11], [-11, -15]].map(([x, y]) => [x * 0.9, y]), "#7a4a2c"),
  strokes([[[-5, -27], [-5, -11]], [[3, -27], [3, -11]]], 1.3, "#e8d6a8"),
  // The lid of the pack has slipped, and the bars show.
  [[-6, -30], [0, -31.5], [5, -29.6]].map(([x, y]) => soft([[x - 4, y + 2.4], [x - 3, y - 1.4], [x + 3, y - 1.4], [x + 4, y + 2.4]], GOLD)),
);

/** The officer is gone, and with him the gold on its mules, along the coast to Panama (p. 252). */
const mules = () => coin("#e6e9d6",
  facet([[-60, -9], [60, -9], [60, 14], [-60, 14]], "#8fb3b0", false), swell(-4, 2, "#f1ead2"),
  facet([[10, 6], [22, -14], [34, -10], [44, -26], [60, -20], [60, 30], [10, 30]], "#8aa672"), strokes([[[23, -13], [19, -2]], [[44, -25], [38, -8]]], 1),
  ground(9, "#a9b272", 3), ground(20, "#dcc48c", 3), pen([[60, 34], [30, 28], [-6, 29], [-30, 22], [-52, 24]], 0.9, { press: [1, 0.4] }),
  place(mule("#7d6a58", 1.2), 25, 17, { scale: 0.62, flip: true }), place(mule("#8f7356"), -12, 36, { flip: true }),
  palm(-42, 20, 0.7),
);

// "A big guy with a dead-white sling for his pistols" (p. 302). The book has no name for him, and the dark hides the rest.
const THIEF = { ...LOOKS.bouton, nose: "plain", round: false, style: "tail", hair: "#17120f", stripes: null, top: ["#4a4440", "#332e2c"], legs: ["#38332f", "#262220"], feet: "boots" };
/** The gold lies by what is left of the fire. Chris thrusts a burning stick at a man with a cutlass (p. 302). */
function camp() {
  const him = { x: 25, y: 37, scale: 0.45, flip: true }, he = { state: "captain", x: -23, y: 38, scale: 0.44 };
  const at = spots("chris", { ...he, pose: "reach", to: [-3, 1] }).hand, his = spots(THIEF, { ...him, pose: "reach", to: [11, -13] }).hand;
  return coin("#25323e",
    [[-39, 7], [-7, 5], [14, 4], [41, 8]].map(([x, w]) => facet([[x - w, 24], [x - w * 0.7, -60], [x + w * 0.6, -60], [x + w * 0.9, 24]], "#18222b")), facet(P.crescent(3, -34, 6.4, 0.3), "#f6ecc8"),
    ground(21, "#4e4030", 2), glow(P.ellipse(0, 30, 34, 15, 16), "#d9892f"),
    person("chris", { ...he, pose: "reach", to: [-3, 1] }), pen([at, [at[0] + 9, at[1] - 7]], 2.2, { tint: "#7a5230", press: [1, 1] }), soft(P.flame(at[0] + 10, at[1] - 4, 9, 18, 3), "#e0661f"), facet(P.flame(at[0] + 10, at[1] - 5, 4.6, 9, 2), "#f8d77a"),
    person(THIEF, { ...him, pose: "reach", to: [11, -13] }), pen([[31, -2], [27, 5], [20, 13]], 1.9, { tint: "#ffffff", press: [1, 1] }), pen([his, [his[0] - 3, his[1] - 9], [his[0] + 2, his[1] - 19]], 2.4, { tint: "#e4eaec", press: [1, 0.4] }),
    // Ingots of twenty-five pounds.
    [[-9, 41], [2, 42], [-3.6, 35.4]].map(([x, y]) => group(facet([[x - 6.6, y + 3], [x - 4.6, y - 3], [x + 4.6, y - 3], [x + 6.6, y + 3]], GOLD, false), facet([[x - 4.6, y - 3], [x + 4.6, y - 3], [x + 5.4, y - 0.8], [x - 5.4, y - 0.8]], "#f8da74", false), pen([[x - 6.6, y + 3], [x - 4.6, y - 3], [x + 4.6, y - 3], [x + 6.6, y + 3], [x - 6.6, y + 3]], 0.9, { press: [1, 1], curved: false }))),
  );
}

// The priest of Veracruz (p. 309). The book does not say how he looks.
const PADRE = { ...LOOKS.ignacio, ...LOOKS.ignacio.states.brother, nose: "plain", hair: "#d8d3c8", w: [18, 14, 13.6], s: 1, worn: false, top: ["#f4efe0", "#cbc2a8"], over: "#d9b04a" };
// In the good clothes of a rich man, without his arms (pp. 308-309).
const GROOM = { ...LOOKS.chris, ...LOOKS.chris.states.captain, sword: false, sling: false, stands: "strap" };
/** The priest marries them in the church at Veracruz, a couple of months before the birth (pp. 309-310). */
function altar() {
  const bride = { state: "wedding", x: 17, y: 42, scale: 0.52, flip: true }, joined = spots("novia", bride).hand;
  return coin("#e9dab6",
    facet([[-24, 30], [-24, -20], [-17, -34], [0, -45], [17, -34], [24, -20], [24, 30]], "#f6ecd0"), pen([[-24, 30], [-24, -20], [-17, -34], [0, -45], [17, -34], [24, -20], [24, 30]], 1.4, { press: [1, 1], curved: false }),
    facet([[-9, -14], [-9, -26], [0, -36], [9, -26], [9, -14]], "#8fb0b8"), pen([[0, -36], [0, -14]], 1, { press: [1, 1] }), pen([[-9, -24], [9, -24]], 1, { press: [1, 1] }),
    ground(28, "#c4a77a", 0.6), facet([[-18, 28], [-18, 7], [18, 7], [18, 28]], "#fbf6e6", false), facet([[-20, 7], [-20, 3.6], [20, 3.6], [20, 7]], "#c9962f", false), pen([[-18, 28], [-18, 7], [18, 7], [18, 28]], 1.1, { press: [1, 1], curved: false }),
    person(PADRE, { x: -3, y: 27, scale: 0.44, pose: { hands: [[14, -82], [17, -86]] } }),
    person(GROOM, { x: -17, y: 42, scale: 0.5, to: joined }), person("novia", bride),
  );
}

module.exports = { R, INK, SILVER, GOLD, gate, marooned, burt, whiteShip, mules, camp, altar, coin, inside };
