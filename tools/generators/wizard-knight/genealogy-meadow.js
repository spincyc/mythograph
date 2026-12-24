// The meadow of "Children of Two Worlds", and what stands in it below the trees: the giant whose
// body became the land, and a square of mown grass from America.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const T = require("./genealogy-trees");
const { group, times, dice, shade } = K;
const { F, f, l, KINDS } = T;

const W = 1400;
// clear: [x0, y0, x1, y1] of the words that stand in the sky.
function sky(clear = []) {
  const rnd = dice(31), stars = times(60, (i) => [rnd(20, 1380), 16 + 200 * rnd(0, 1) ** 1.2, i % 4 ? 1 : 1.7]).filter(([x, y]) => !clear.some(([a, b, c, d]) => x > a && x < c && y > b && y < d));
  return group(S.atmosphere(["#121a3e", "#17204b", "#2c4580", "#647ba9", "#c99c88", "#f0ba7a", "#f7d8a0"], { box: [0, 0, W, 800], drift: 12 }), f(P.joined(stars.map(([x, y, r]) => P.diamond(x, y, r, r * 1.35))), "#f3ead2", false));
}
const HILLS = [[[0, 730], [120, 712], [300, 728], [470, 704], [690, 722], [900, 700], [1130, 724], [1300, 706], [1400, 718]], [[0, 786], [200, 768], [420, 782], [700, 764], [960, 780], [1200, 766], [1400, 780]], [[0, 880], [340, 862], [700, 884], [1100, 860], [1400, 876]]];
// What stands at the end of the meadow: Utgard and Thortower. Of Griffinsford nothing is left.
function far() {
  const tint = "#b58a68", y = 712;
  return group(
    f([[838, y + 6], [838, 672], [846, 672], [846, 658], [856, 658], [856, 636], [870, 636], [870, 652], [890, 652], [890, 620], [908, 620], [908, 646], [928, 646], [928, 664], [944, 664], [944, y + 4]], tint, false),
    f([[1006, y - 2], [1006, 684], [1011, 673], [1016, 684], [1016, 692], [1025, 692], [1025, 665], [1031, 650], [1038, 665], [1038, 688], [1048, 688], [1048, 675], [1053, 662], [1059, 675], [1059, y]], tint, false));
}
// Words stand in the grass at clear, and nothing grows through them.
const tuft = (x, y, h) => [[x - 2.4, y], [x - 4, y - h * 0.8], [x - 0.6, y - h * 0.4], [x + 0.6, y - h * 1.25], [x + 1.4, y - h * 0.4], [x + 4.4, y - h * 0.9], [x + 2.6, y]];
function meadow(clear = []) {
  const rnd = dice(17), tints = ["#567852", "#3c6449", "#2c4f40"], free = ([x, y]) => !clear.some(([u, v, half]) => Math.abs(x - u) < half && Math.abs(y - v) < 18);
  return group(HILLS.map((top, i) => f([[-4, 964], ...top.map(([x, y], j) => (j ? (x === W ? [W + 4, y] : [x, y]) : [-4, y])), [W + 4, 964]], tints[i])),
    T.whole(f(P.joined(times(92, () => [rnd(8, 1392), 790 + 160 * rnd(0, 1)]).filter(free).map(([x, y]) => tuft(x, y, 5 + (y - 780) * 0.05))), "#5f8a55", false)),
    f(P.joined(times(44, () => [rnd(380, 1390), rnd(800, 948)]).filter(free).map(([x, y]) => P.diamond(x, y, 2.1, 2.1))), "#f3e6b8", false));
}
// Grass at the foot of the two trees that stand in earth.
const feet = () => { const rnd = dice(4); return T.whole(f(P.joined([[282, 398, 828], [1072, 1182, 826]].flatMap(([a, b, y]) => times(13, (i) => tuft(a + ((b - a) * (i + rnd(0.1, 0.9))) / 13, y + rnd(-5, 7), rnd(11, 17))))), "#4d7a4c", false)); };

// Leaves that have come down, each under its own tree.
const fallen = (kind, [x0, x1, y0, y1], n, { seed = 5, clear = [] } = {}) => {
  const rnd = dice(seed), { leaf } = KINDS[kind], sets = [[], []];
  times(n, (i) => { const x = rnd(x0, x1), y = y0 + (y1 - y0) * rnd(0, 1) ** 0.8, a = rnd(0, 6.3), s = 9 + (y - 780) * 0.045; if (!clear.some(([u, v, half]) => Math.abs(x - u) < half + 6 && Math.abs(y - v) < 20)) sets[i % 2].push(T.SMALL[kind]([x, y], [x + Math.cos(a) * s, y + Math.sin(a) * s * 0.5])); });
  return T.whole(group(sets.map((set, i) => f(P.joined(set), leaf[1 + i], false))));
};

// Ymir, asleep to the brow in the land that was his body; the tree is rooted in his hair.
function ymir() {
  const hard = (p, t) => K.shape(p, "interior", t), g = (p, t) => f(p, t, false), DEEP = "#1f4364";
  const hair = [[[682, 780], [630, 768], [592, 804], [570, 856]], [[670, 790], [616, 796], [600, 846], [584, 894]], [[698, 780], [750, 768], [790, 804], [812, 856]], [[710, 790], [766, 796], [782, 846], [798, 894]]].map((line) => ({ line, w: [30, 3] }));
  return K.place(group(
    T.frozen(hair),
    hard([[612, 842], [612, 802], [632, 772], [660, 756], [692, 752], [724, 756], [750, 772], [770, 802], [770, 842], [762, 880], [742, 904], [690, 916], [640, 904], [620, 880]], "#b4d6e6"),
    g([[692, 754], [724, 757], [749, 773], [768, 803], [768, 842], [760, 879], [741, 902], [700, 910], [716, 860], [726, 812]], "#86b2cd"), g([[614, 802], [633, 773], [661, 757], [690, 754], [664, 784], [630, 806]], "#e3f1f6"), g([[690, 754], [708, 786], [692, 800], [672, 786]], "#cfe5ee"),
    // sockets and lids
    g([[628, 822], [646, 812], [672, 818], [676, 838], [654, 846], [634, 840]], "#79a7c4"), g([[708, 818], [734, 812], [754, 822], [748, 840], [728, 846], [706, 838]], "#5d90b2"),
    l([[632, 832], [652, 842], [674, 834]], 3.2, DEEP, [0.5, 0.5]), l([[708, 834], [730, 842], [750, 832]], 3.2, DEEP, [0.5, 0.5]),
    hard([[622, 816], [644, 801], [676, 812], [678, 822], [648, 814], [630, 824]], "#f4fafb"), hard([[704, 812], [736, 801], [760, 816], [752, 824], [734, 814], [704, 822]], "#dcecf3"),
    // nose
    hard([[684, 816], [698, 816], [704, 850], [714, 866], [700, 874], [682, 874], [670, 866], [680, 850]], "#cfe5ee"), g([[698, 817], [703, 850], [712, 866], [700, 872], [692, 872], [694, 840]], "#79a7c4"),
    // beard, as icicles that go into the ground
    hard([[616, 862], [634, 884], [662, 882], [690, 890], [720, 882], [748, 884], [766, 862], [764, 896], [756, 926], [742, 904], [730, 938], [716, 910], [700, 946], [690, 914], [676, 946], [664, 910], [650, 938], [638, 904], [626, 926], [618, 896]], "#eef7fa"),
    g([[690, 892], [720, 884], [747, 886], [764, 866], [762, 895], [756, 922], [743, 902], [730, 933], [717, 908], [701, 940]], "#bcd9e6"),
    hard([[690, 878], [664, 872], [636, 884], [656, 892], [690, 888], [726, 892], [744, 884], [716, 872]], "#ffffff"), l([[672, 893], [690, 896], [710, 893]], 2.4, DEEP, [0.5, 0.5])), 20, 0);
}
// Blades of grass that have grown over the ends of the beard.
const overgrown = () => { const rnd = dice(8); return f(P.joined(times(30, (i) => { const x = 586 + i * 8.6 + rnd(-3, 3), y = 936 + Math.abs(i - 14.5) * -2.2 + rnd(-3, 3), h = rnd(10, 19); return [[x - 3, y + 6], [x - 5 + rnd(-2, 2), y - h * 0.7], [x - 0.5, y], [x + rnd(-2, 2), y - h], [x + 2, y], [x + 6, y - h * 0.6], [x + 4, y + 6]]; })), "#4d7a4c", false); };

// ---- a square of other grass ----
const SOD = [[60, 832], [322, 832], [296, 930], [16, 930]];
function lawn() {
  const [a, b, c, d] = SOD, on = (t, v) => P.lerp(P.lerp(a, b, t), P.lerp(d, c, t), v);
  return group(K.shape([d, c, b, [322, 844], [298, 945], [17, 945]], "interior", "#6a4a30"), f([[17, 936], [297, 936], [322, 838], [322, 844], [298, 945], [17, 945]], "#4e3421", false), K.shape(SOD, "interior", "#7fb83f"),
    times(7, (i) => f([on(i / 7, 0), on((i + 0.5) / 7, 0), on((i + 0.5) / 7, 1), on(i / 7, 1)], "#a4d658", false)),
    f(P.joined(times(26, (i) => { const p = on((i + 0.5) / 26, 1); return [[p[0] - 5, p[1] - 1], [p[0], p[1] + 5], [p[0] + 5, p[1] - 1]]; })), "#7fb83f", false));
}
// The little tree of Able's family, and on it the bough that was cut out of the oak.
const EASTWARD = { line: [[166, 842], [198, 822], [232, 796]], w: [17, 9] };
const small = () => group(T.clump("orange", 178, 782, 26, 20, { seed: 3, size: 12 }), T.timber([{ line: [[166, 914], [163, 872], [166, 822]], w: [27, 20], root: true }, { line: [[166, 850], [154, 832], [142, 818]], w: [20, 18] }, { line: [[166, 838], [180, 810], [178, 784]], w: [11, 2] }, EASTWARD, { line: [[160, 888], [142, 872], [122, 866]], w: [12, 6] }, { line: [[168, 888], [188, 874], [208, 870]], w: [12, 6] }], KINDS.orange, { grain: 0.3 }), T.thorns(EASTWARD, { n: 5, long: 6 }), T.whole(f(P.joined([148, 155, 163, 171, 179, 184].map((x, i) => tuft(x, 917 + (i % 2) * 3, 11))), "#5f9a35", false)));
const cutting = () => group(T.clump("oak", 36, 660, 27, 23, { seed: 41, tone: 1 }), T.clump("oak", 134, 676, 24, 20, { seed: 43, tone: 1 }), T.timber([{ line: [[148, 826], [124, 796], [96, 762], [82, 710]], w: [27, 13] }, { line: [[116, 786], [142, 744], [138, 690]], w: [12, 2] }, { line: [[106, 774], [66, 780], [34, 768]], w: [10, 2] }], KINDS.oak), T.clump("oak", 32, 784, 17, 13, { seed: 45, size: 13 }), T.clump("oak", 146, 740, 14, 12, { seed: 47, size: 12, tone: 1 }));
const smallCord = () => T.lashing([160, 838], [133, 806], 28, { turns: 5 });

module.exports = { sky, far, meadow, feet, fallen, ymir, overgrown, lawn, small, cutting, smallCord };
