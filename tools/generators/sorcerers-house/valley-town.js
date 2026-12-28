// The near bank in ink on letter paper: the roads with what stands beside them, Port Saint Jude
// and its bridge, and the long black car. The town itself is in valley-streets.js.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE } = require("./common");
const { bars } = require("./house-walls");
const { flat, box, band, INK, DULL } = require("./valley-ground");
const { GLASS, LAMP } = require("./valley-house");
const { house, small, dim, TREE, tree } = require("./valley-streets");
const { group, place, times, dice, smooth } = K;
const { facet, pen, strokes } = P;

const { slate: SLATE, ash: ASH, dust: DUST, stone: STONE } = NIGHT, { white: WHITE, clap: CLAP } = ICE;
const SAND = "#cdb996";

// ---- roads ----
const SPAN = [[1322, 562], [1294, 398]]; // the bridge, from the town bank to the far one
const ROADS = {
  riverpath: [[392, 724], [470, 740], [580, 744], [720, 741], [810, 728], [890, 698], [1000, 672], [1130, 664], [1220, 668], [1290, 648], [1320, 612], [1322, 562]],
  "state-37": [[1294, 398], [1300, 330], [1326, 220], [1322, 110], [1284, 50], [1190, 31], [900, 27], [330, 30], [24, 40]],
  greenwood: [[1176, 33], [1174, 180], [1166, 374]], willow: [[262, 31], [270, 150], [262, 308]], martha: [[1166, 666], [1174, 694], [1176, 726], [1160, 744], [1136, 752], [1104, 758]],
  lake: [[410, 886], [500, 872], [600, 872], [700, 884]],
};
const road = (name, w) => band(smooth(ROADS[name], 12), w);
function roads() {
  return group(flat(P.joined(["lake", "martha", "greenwood", "willow"].map((n) => road(n, 10))), STONE), flat(P.joined(["riverpath", "state-37"].map((n) => road(n, 14))), STONE));
}
// The way of the car: from the garage down to Port Saint Jude, over the bridge, and back up
// the other side to the wood. Two tracks of a heavy car.
const CAR = smooth([[443, 708], [448, 724], [466, 735], [510, 741], ...ROADS.riverpath.slice(2, -1), [1322, 562], [1308, 480], ...ROADS["state-37"].slice(0, -3), [744, 28]], 9);
const head = (line, t, tint, k = 1) => { const { at: [x, y], dir: [u, v] } = P.along(line, t), at = (d, s) => [x + (u * d - v * s) * k, y + (v * d + u * s) * k]; return flat([at(9, 0), at(-7, 7.6), at(-3.4, 0), at(-7, -7.6)], tint); };
const carWay = (line = CAR, go = [0.2, 0.44, 0.63, 0.8, 0.996]) => group(flat(band(line, 6.4), INK), flat(band(line, 1.6), CLAP), go.map((t) => head(line, t, INK)));

function bridge() { // a truss of iron, seen from the town bank
  const [a, b] = SPAN, n = 9, at = (t, s) => { const [x, y] = P.lerp(a, b, t), l = K.dist(a, b), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [x - u[1] * s, y + u[0] * s]; };
  return group(flat(P.joined([0.28, 0.72].map((t) => { const [x, y] = at(t, 0); return [[x - 15, y], [x + 15, y], [x + 12, y + 20], [x - 12, y + 20]]; })), STONE), flat([at(-0.02, -12), at(1.02, -12), at(1.02, 12), at(-0.02, 12)], DUST), flat([at(-0.02, -8), at(1.02, -8), at(1.02, 8), at(-0.02, 8)], CLAP));
}
const bridgeFront = () => { const [a, b] = SPAN, n = 9, u = [-0.1683, -0.9857], low = (t) => { const [x, y] = P.lerp(a, b, t); return [x - u[1] * 12, y + u[0] * 12]; }, up = (t) => { const [x, y] = low(t); return [x, y - 24 * Math.min(1, Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, t))) * 2.4)]; }; return bars([[low(0), low(1)], ...times(n, (i) => [up(i / n), up((i + 1) / n)]), ...times(n - 1, (i) => [low((i + 1) / n), up((i + 1) / n)])], 2.6, INK); };

/** The largest car he has ever seen: three axles, six doors, and an open seat for the driver. It faces right. */
function limousine() {
  const tyre = (x) => group(facet(P.circle(x, -11, 11, 10), "#0f0e10"), facet(P.circle(x, -11, 6, 8), CLAP));
  return group(flat([[-62, -14], [-62, -46], [-58, -52], [-4, -52], [1, -48], [2, -30], [16, -30], [21, -44], [24, -44], [24, -31], [58, -28], [62, -24], [62, -12], [-62, -12]], "#1c1a20"), flat([[-62, -28], [58, -26], [62, -24], [62, -22], [-62, -24]], ASH), flat(P.joined([-55, -37, -19].map((x) => K.box(x, -47, 15, 15))), CLAP), pen([[-62, -14], [-44, -26], [-26, -14], [18, -12], [34, -25], [52, -18], [64, -13]], 4, { tint: "#0f0e10", press: [1, 1] }), facet(P.circle(61, -26, 5, 8), "#fff3c8"), [-46, -22, 42].map(tyre), box(-76, -40, 14, 26, "#6b4a33"), strokes([[[8, -30], [8, -14]], [[-19.4, -30], [-19.4, -14]], [[-37.4, -30], [-37.4, -14]]], 1.2, ASH));
}

// ---- along the road ----
const tuft = (x, y, h, n, rnd) => times(n, (i) => { const t = i / (n - 1) - 0.5, a = x + t * n * 2.6; return [[a - 1.3, y], [a + t * h * 0.7 + rnd(-2, 2), y - h * rnd(0.7, 1.1)], [a + 1.3, y]]; });
function roadside() {
  const rnd = dice(5), reeds = [[976, 512], [1048, 520], [1118, 534], [1196, 546], [30, 454], [128, 462], [218, 456], [300, 458], [352, 462]];
  return group([[960, 546, 38, 6], [1150, 566, 40, 6]].map(([x, y, w, h]) => facet(K.ring(x, y, w, h, 9), DULL)), flat(P.joined(reeds.flatMap(([x, y]) => tuft(x, y, 17, 5, rnd))), ASH), flat(P.joined([[944, 548], [976, 548], [1138, 568], [1166, 568]].flatMap(([x, y]) => tuft(x, y, 13, 5, rnd))), SLATE),
    // The nearest neighbour, and grass that has not been cut for years.
    place(small(48, 22, 17, { tint: STONE, roof: SLATE }), 930, 654), flat(P.joined([[896, 658], [912, 661], [950, 661]].flatMap(([x, y]) => tuft(x, y, 13, 6, rnd))), ASH));
}
/** Martha's own house on her street, with a lit picture window and yard trees. */
const marthas = () => {
  const rnd = dice(29);
  return group(
    place(small(46, 22, 16, { roof: SLATE }), 1176, 758),
    box(1157, 746, 13, 7, LAMP),
    tree(rnd, 1141, 756, 8.5, TREE[0]),
    tree(rnd, 1209, 757, 9.5, TREE[1]),
  );
};
/** Two poor families live in it. */
const downriver = () => place(dim(small(36, 16, 13, { tint: STONE, roof: ASH }), 0.35), 1040, 594);
/** Port Saint Jude at the foot of the bridge. The road goes right through it, and over the water. */
function port() {
  const at = (x, y, w, h, wall, o) => house(x, y, w, h, 15, { wall, ...o });
  return group(
    at(1236, 612, 24, 18, SAND, { roof: "gable", top: SLATE }), at(1262, 606, 22, 26, WHITE, { roof: "flat" }), at(1342, 604, 26, 22, CLAP, { rise: 9 }),
    at(1208, 654, 24, 20, "#b39a86", { roof: "flat", top: DUST }), at(1233, 650, 22, 28, CLAP, { roof: "gable" }), at(1257, 642, 25, 20, WHITE, { top: SLATE }), at(1338, 640, 28, 32, WHITE, { roof: "flat", top: DUST, shop: ASH }),
    // The dealer in old coins.
    at(1306, 690, 24, 20, SAND, { roof: "gable", top: SLATE, win: false, shop: ASH }), facet(P.circle(1318, 672, 6, 9), "#d9a531"), facet(P.circle(1318, 672, 3.4, 8), "#f7e3a0"), at(1332, 688, 26, 26, WHITE, { roof: "flat", top: DUST }), at(1278, 694, 24, 16, CLAP, { rise: 8 }));
}
function willow() { // the hamlet at the end of the Strip
  const rnd = dice(3);
  return group(place(small(28, 13, 10), 214, 214), box(178, 190, 5, 32, SLATE), flat(P.joined(times(15, (i) => { const a = Math.PI * (i / 14), x = 180 + Math.cos(a) * 22, y = 184 - Math.sin(a) * 14; return [[x - 2, y], [x + 2, y], [x + rnd(-2, 3), y + rnd(20, 34)]]; })), DUST), facet(K.ring(180, 182, 22, 13, 10), DUST));
}

module.exports = { roads, ROADS, SPAN, carWay, bridge, bridgeFront, limousine, roadside, downriver, port, willow, marthas };
