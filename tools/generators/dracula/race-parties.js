// Who is under way on "The Race for the Sunset", each party in its own thing and at its own place.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { beast } = require("./cast");
const { f, flat, line, many, glow } = require("./castle-stone");
const { firs } = require("./race-ground");
const { horse, rider, top, wagon, chest, GUN } = require("./race-horses");
const { coach, caleche, carriage, launch, boat, train } = require("./race-wheels");
const { blueFlame } = require("./race-places");
const { group, place, times } = K;

const SUNNY = "#ffd2a8";
// The long shadow of a rider on the snow, away from the sun.
const shade = (x, y, w, l, tint) => { const u = x - 432, v = y - 296, d = Math.hypot(u, v), a = (u / d) * l, b = (v / d) * l; return f([[x - w, y - 1], [x - w * 0.3, y - 3], [x + w, y - 1], [x + w * 0.8 + a, y + b], [x + a * 1.1, y + b * 1.16], [x - w * 0.6 + a, y + b * 0.94]], tint); };

// ---- the race ----
// "a group of mounted men hurrying along", and in the midst of them the leiter-wagon with "a great square
// chest" (Ch. 27). The book does not say how many they are.
// What the riders and the wagon throw on the snow: warm in the light, cold beside it.
const shades = () => {
  const W = "#cc7657", C = "#435b77", S = "#3c536d";
  return group(shade(676, 700, 26, 40, W), shade(640, 664, 22, 34, W), shade(790, 720, 46, 34, C), shade(690, 750, 26, 30, W), shade(884, 694, 24, 28, C), shade(888, 742, 26, 28, C), shade(764, 640, 22, 26, C), shade(840, 646, 22, 26, C), shade(276, 638, 20, 24, S), shade(326, 664, 22, 24, S));
};
function race() {
  const H = [["#241d22", "#5c4844"], ["#4d3429", "#93684c"], ["#1b1a21", "#4a4453"], ["#5f4b3e", "#a48872"], ["#38281f", "#785641"], ["#2b2a33", "#626070"]], R = (who, x, y, s, gait, i, o = {}) => rider(who, { x, y, scale: s, flip: true, gait, tint: H[i][0], glint: H[i][1], rim: x < 730 ? SUNNY : "#a9bed2", ...o });
  return group(
    R("szgany", 764, 636, 0.4, "short", 4), R("szgany2", 842, 642, 0.4, "land", 2), R("leader", 654, 656, 0.44, "long", 0), R("szgany", 902, 690, 0.43, "long", 3),
    [[690, 698, "long", 2], [682, 706, "short", 1]].map(([x, y, gait, i]) => horse({ x, y, scale: 0.48, flip: true, gait, tint: H[i][0], glint: H[i][1], harness: true, rim: SUNNY })),
    wagon({ x: 804, y: 718, scale: 0.56, flip: true, turn: 1, load: chest(-14, -42, 98, 68, { edge: "#ffd9bd" }), rim: "#d9a283" }),
    R("szgany2", 690, 748, 0.47, "long", 3), R("szgany", 904, 746, 0.47, "short", 0),
  );
}
// Seward and Morris come up from the south, Harker and Lord Godalming from the north.
const fromSouth = () => group(
  rider("seward", { x: 282, y: 636, scale: 0.4, gait: "long", tint: "#2a2a33", glint: "#5f5f70", rim: SUNNY }), rider("quincey", { x: 336, y: 662, scale: 0.43, gait: "short", tint: "#7a6350", glint: "#b89c82", hands: [[34, -26], [24, -34]], hold: GUN(24, -34, -58), rim: SUNNY }),
);
const fromNorth = () => group(
  rider("arthur", { x: 944, y: 574, scale: 0.38, flip: true, gait: "land", tint: "#4d2f22", glint: "#8a5a3e", rim: "#b9cbdc" }), rider("jonathan", { x: 888, y: 600, scale: 0.41, flip: true, gait: "long", tint: "#55565f", glint: "#8f929e", rim: "#b9cbdc" }),
);
// ---- the pack ----
const wolf = (x, y, scale, pose, flip, light = "dim") => beast("wolf", { x, y, scale, pose, flip, light });
const pack = () => group(
  f([[-10, 980], [-10, 796], [60, 784], [130, 802], [214, 826], [280, 884], [316, 980]], "#0b121c"), firs([[-6, 804], [40, 790], [86, 796]], 62, { seed: 21, gap: 0.3, tint: "#070c14" }), line([[90, 795], [130, 802], [214, 826], [280, 884], [310, 960]], 2, "#e79d7a", [0.3, 0.4]),
  wolf(152, 808, 1.2, "howl"), wolf(220, 846, 1.24, "stand"), wolf(76, 858, 1.46, "stand"),
);
// Dots, singly and in twos and threes: the wolves gather.
const dots = (list, tint = "#0c121b") => many(list.flatMap(([x, y, s, d = 1]) => [[[-7, 0], [-6, -4], [3, -4.6], [6, -7.4], [7.4, -5.6], [10, -4.6], [6.4, -3], [5.4, 0], [4, 0], [3.4, -2], [-3.6, -2], [-4.4, 0]].map(([a, b]) => [x + a * s * d, y + b * s])]), tint);

// ---- the others ----
const may = () => group(coach({ x: 176, y: 440, scale: 0.21, flip: false }));
const night = () => group(firs([[866, 344], [930, 326], [984, 310]], 26, { seed: 31, gap: 0.5, tint: "#0b1420" }), firs([[1040, 316], [1080, 336]], 24, { seed: 33, gap: 0.4, tint: "#0b1420" }), blueFlame(884, 356, 10), blueFlame(1040, 330, 9), blueFlame(930, 392, 10), caleche({ x: 1000, y: 364, scale: 0.25, flip: true }));
const byCarriage = () => carriage({ x: 1250, y: 436, scale: 0.24, flip: true }), byBoat = () => boat({ x: 1086, y: 724, scale: 0.36, flip: true }), byLaunch = () => launch({ x: 1230, y: 874, scale: 0.42, flip: true, flag: true, beam: false });
// Seward and Morris on the right bank, each with a spare horse on a rein.
const bank = () => group(
  horse({ x: 1122, y: 834, scale: 0.4, flip: true, gait: "walk", tint: "#5d4534", glint: "#9b7a5e", saddle: "#3a2320" }), rider("seward", { x: 1058, y: 838, scale: 0.4, flip: true, gait: "walk", tint: "#2a2a33", glint: "#5f5f70" }), line([[1044, 788], [1065, 794], [1086, 784]], 1, "#0e0c10", [1, 1]),
  horse({ x: 1140, y: 868, scale: 0.42, flip: true, gait: "walk", tint: "#3f2f2b", glint: "#7a5f52", saddle: "#3a2320" }), rider("quincey", { x: 1082, y: 874, scale: 0.43, flip: true, gait: "walk", tint: "#7a6350", glint: "#b89c82" }), line([[1068, 820], [1090, 828], [1110, 816]], 1, "#0e0c10", [1, 1]),
);

module.exports = { race, shades, fromSouth, fromNorth, pack, dots, may, night, byCarriage, byBoat, byLaunch, bank, wolf, shade };
