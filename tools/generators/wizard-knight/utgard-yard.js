// The yard of Utgard at the moment when the torches go out: the fight, the king with Idnn on
// his shoulder, and somebody with a blade whom nobody saw.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { STEEL, INK } = require("./common");
const { Z, STONE, SNOW, FROST, NIGHT, mix, f, F, dim, lamp, flame, torch, drift, snowfall, shorn } = require("./utgard-castle");
// Where names and captions stand, and no flake falls on a letter.
const LETTERED = [[484, 634, 124, 38], [452, 710, 106, 40], [492, 752, 120, 50], [724, 624, 96, 26]];
const { group, times, dice, shade } = K;
const { strokes, pen } = P;

const GROUND = 890;
const who = (id, x, y, o = {}) => C.person(id, { x, y, scale: Z, ...o });
// The dark climbs the foot of the keep like smoke, in three steps.
const dark = () => {
  const puff = (pts, tint) => P.facet(pts, tint);
  return group(
    f([[452, 902], [452, 620], [975, 620], [975, 902]], "#161f40"),
    puff([[452, 900], [452, 684], [470, 672], [508, 640], [560, 632], [604, 626], [662, 630], [706, 628], [752, 640], [806, 644], [858, 662], [922, 650], [975, 682], [975, 900]], "#101834"),
    puff([[452, 900], [456, 760], [472, 712], [500, 672], [552, 654], [604, 644], [660, 640], [724, 650], [762, 690], [778, 760], [784, 900]], "#0b1029"),
    puff([[470, 896], [462, 820], [484, 752], [520, 706], [572, 680], [640, 670], [706, 682], [746, 730], [762, 800], [756, 896]], NIGHT));
};
// The stair that only giants climb without help, and the brazen doors at its head.
const stair = () => {
  const y0 = GROUND - 22, steps = times(5, (i) => [790 + i * 5, 968 - i * 2, y0 - i * 21]);
  return group(steps.map(([a, b, y], i) => group(f([[a, y], [b, y], [b, y - 21], [a + 3, y - 21]], ["#253a72", "#223568", "#1f3060", "#1c2b57", "#19274f"][i]), f([[a + 3, y - 21], [b, y - 21], [b, y - 17.6], [a + 2.4, y - 17.6]], mix(FROST, "#253a72", 0.35 + i * 0.1)))),
    F([[836, 763], [838, 664], [848, 650], [928, 650], [938, 664], [940, 763]], "#4b3a2c"), f([[840, 763], [842, 667], [850, 655], [886, 655], [886, 763]], "#8a5c2c"), f([[890, 763], [890, 655], [926, 655], [934, 667], [936, 763]], "#a06c31"),
    strokes([676, 698, 720, 742].flatMap((y) => [[[844, y], [884, y]], [[892, y], [932, y]]]), 1.8, "#5e3c1d"), [[880, 716], [896, 716]].map(([x, y]) => f(P.circle(x, y, 4, 8), "#e3a94f")));
};
// Giants who watch: the outline of one from the cast, filled with the dark, and two pale eyes.
const shapeOf = (id, x, y, o, tint, scale = Z) => ({ lines: [], structures: C.person(id, { x, y, scale, hold: null, ...o }).structures.filter((s) => s.kind === "interior").filter((s) => Math.max(...s.points.map((p) => p[1])) - Math.min(...s.points.map((p) => p[1])) > 24 * scale).map((s) => ({ ...s, kind: "facet", tint })) });
function watcher(id, x, y, { tint = "#24376c", eyes = "#cfe0ea", scale = Z, ...o } = {}) {
  const { eye } = C.spots(id, { x, y, scale, ...o }), k = scale / Z, d = (o.flip ? -1 : 1) * k, one = (a) => [[a - 2.6 * d, eye[1] + 0.4 * k], [a, eye[1] - 1.5 * k], [a + 2.4 * d, eye[1] - 0.4 * k], [a, eye[1] + 1.3 * k]];
  return group(shapeOf(id, x, y, o, tint, scale), f(P.joined([one(eye[0] - 3.6 * d), one(eye[0] + 3.4 * d)]), eyes));
}

const floor = () => group(f([[452, 902], [452, 856], [560, 854], [700, 848], [800, 852], [972, 846], [975, 902]], "#1b2a55"), f([[744, 902], [752, 862], [800, 856], [968, 850], [972, 902]], "#4a69a0"), f([[752, 902], [776, 870], [860, 864], [968, 862], [972, 902]], "#8aa7cd"),
  P.facet([[456, 904], [468, 872], [540, 858], [690, 858], [740, 872], [752, 904]], NIGHT), f([[452, 912], [452, 901], [470, 902], [520, 899], [600, 903], [690, 899], [760, 902], [850, 898], [972, 901], [972, 912]], FROST));

// Nobody: the line of a man, open here and there, and a blade.
function nobody(x, y, h) {
  const at = (pts) => pts.map(([a, b]) => [x + a * h, y + b * h]), line = (pts, w = 1.8) => pen(at(pts), w, { tint: "#dfe9f4", press: [0.9, 0.9], curved: true });
  return group(
    P.facet(at([[-0.13, 0], [-0.12, -0.3], [-0.16, -0.62], [-0.08, -0.8], [-0.09, -0.94], [0, -1], [0.08, -0.93], [0.07, -0.82], [0.2, -0.86], [0.42, -1.1], [0.46, -1.06], [0.24, -0.72], [0.13, -0.6], [0.14, -0.3], [0.19, 0]]), "#04060f"),
    line([[-0.09, -0.86], [-0.095, -0.94], [-0.05, -0.995], [0.02, -1], [0.07, -0.96]]), line([[0.075, -0.9], [0.05, -0.83], [0.1, -0.8]]), line([[-0.06, -0.81], [-0.15, -0.74], [-0.17, -0.62]]), line([[-0.17, -0.56], [-0.15, -0.44], [-0.12, -0.36]]),
    line([[-0.115, -0.3], [-0.12, -0.16], [-0.13, -0.05]]), line([[-0.12, 0], [-0.02, 0]]), line([[0.01, -0.06], [0.02, -0.2], [0.02, -0.32]]), line([[0.2, 0], [0.18, -0.12], [0.15, -0.22]]), line([[0.14, -0.29], [0.13, -0.44], [0.14, -0.56]]),
    line([[0.16, -0.6], [0.26, -0.7], [0.33, -0.82]]), line([[0.36, -0.87], [0.44, -1], [0.46, -1.06]]), line([[0.14, -0.8], [0.26, -0.89], [0.34, -1.0]]), line([[0.37, -1.04], [0.41, -1.09]]),
    f(P.blade(at([[0.44, -1.09]])[0], at([[1.0, -1.8]])[0], 4.2, 0.2), "#eef5fb"), strokes([[at([[0.35, -1.13]])[0], at([[0.52, -1.02]])[0]]], 2.4, "#dfe9f4"));
}

// Mani in the arms of Idnn, and both on the king's shoulder. His face is the palest thing in the dark.
const king = () => {
  const x = 672, y = GROUND + 2;
  return group(dim(who("gilling", x, y, { state: "vast" }), 0.12, "#10183a"), who("idnn", x + 36, y - 139, { pose: { hip: [0, -28], chest: [0, -56], legs: [[[16, -26], [17, -3]], [[12, -24], [10, -3]]], hands: [[13, -40], [10, -38]], tilt: -4 } }), C.mani({ x: x + 44, y: y - 153, scale: 0.36 }));
};
const org = () => {
  // He has the colour of what lies behind him; the torch under his fist still smokes, and so does the bracket.
  const smoke = (x, y, h) => pen([[x, y], [x - 4, y - h * 0.3], [x + 4, y - h * 0.62], [x - 1, y - h]], 2.4, { tint: "#4d5f92", press: [0.6, 0.2] });
  return group(C.org({ tint: "#1d2a58", x: 494, y: 884, scale: 0.66 }), pen([[506, 889], [530, 884]], 4.4, { tint: "#5a3a26", press: [0.6, 1] }), smoke(532, 880, 36));
};
const fight = () => group(
  shorn(dim(who("skoel", 800, GROUND - 2, { state: "clad", pose: { hip: [0, -46], chest: [3, -73], legs: [[[12, -27], [16, -3]], [[-6, -24], [-13, -3.6]]], hands: [[20, -52], [-20, -96]], tilt: 6 } }), 0.24)),
  shorn(dim(who("bitergarm", 934, GROUND - 1, { state: "clad", flip: true, pose: { hip: [0, -46], chest: [4, -72], legs: [[[11, -27], [15, -3]], [[-7, -24], [-13, -3.6]]], hands: [[17, -84], [13, -82]], tilt: 8 } }), 0.24)),
  who("garvaon", 852, GROUND + 4, { flip: true, pose: { hip: [0, -44], chest: [1.6, -71], legs: [[[11, -25], [15, -3]], [[-7, -24], [-13, -3]]], hands: [[19, -60], [-14, -94]], tilt: -8 } }),
  who("svon", 880, GROUND + 4, { state: "knight", pose: { hip: [0, -44], chest: [1.6, -71], legs: [[[11, -25], [15, -3]], [[-7, -24], [-13, -3]]], hands: [[19, -60], [-14, -94]], tilt: -8 } }));

// One bracket torn from the wall, with its torch, and one that lies in the snow and dies.
const falling = () => group(K.place(torch(0, 0, { h: 20, s: 1 }), 768, 806, { turn: 128 }), strokes([[[756, 772], [753, 756]], [[764, 766], [763, 746]], [[773, 774], [775, 760]], [[747, 790], [741, 780]]], 1.4, "#ffb765"), f(P.joined([[760, 786], [778, 782], [749, 802], [784, 798], [744, 774]].map(([x, y]) => P.diamond(x, y, 1.6))), "#ffd98a"),
  pen([[738, 907], [760, 903]], 4.2, { tint: "#5a3a26", press: [0.6, 1] }), flame(762, 904, 9, 3), strokes([[[764, 892], [760, 876]], [[760, 876], [765, 864]]], 1.6, "#5a6a94"));
const dead = (id, x, y, o) => K.place(who(id, 0, 0, o), x, y, { turn: -88 });

function yard() {
  const y = GROUND;
  return {
    dark: group(dark(), stair(), floor(), lamp(872, 846, 150, { squash: 0.62, rings: 5, from: "#e8791e" }), lamp(768, 812, 44, { rings: 3 })),
    ring: group(watcher("skoel", 590, y - 44, { tint: "#151e45", eyes: "#9fb6cf" }), watcher("bitergarm", 962, y - 40, { tint: "#1f2c5a", flip: true })),
    torches: group(lamp(822, 672, 40, { rings: 3 }), torch(822, 680, { h: 20 }), lamp(955, 676, 40, { rings: 3 }), torch(955, 684, { h: 20 })),
    king: king(), nobody: nobody(577, y + 6, 52), org: org(), fight: fight(), falling: falling(),
    fallen: dim(dead("crol", 656, y + 16, { flip: false }), 0.35),
    snow: snowfall(456, 622, 514, 274, 46, { seed: 12, but: (x, y) => LETTERED.some(([a, b, w, h]) => x > a && x < a + w && y > b && y < b + h) }),
  };
}

module.exports = { yard, who, watcher, shapeOf, GROUND, INK, STEEL, shade, dice, drift, STONE, SNOW };
