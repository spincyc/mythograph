// The three trees of "Children of Two Worlds" and the limb of another kind that each of them bears.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const T = require("./genealogy-trees");
const { group } = K;
const { F, f, KINDS } = T;

// ---- an oak in autumn: Griffinsford ----
const oak = {
  back: () => group(T.clump("oak", 292, 290, 122, 86, { seed: 4 }), T.clump("oak", 344, 258, 80, 54, { seed: 9 }), T.clump("oak", 222, 250, 62, 48, { seed: 12 })),
  wood: () => T.timber([
    ...[[[306, 786], [272, 812], [234, 822]], [[356, 784], [382, 808], [412, 820]], [[336, 796], [346, 820], [372, 838]], [[318, 796], [306, 822], [286, 840]]].map((line) => ({ line, w: [36, 5] })),
    { line: [[336, 818], [318, 752], [292, 690], [276, 618]], w: [86, 58], power: 1.5, root: true },
    { line: [[280, 668], [306, 594], [346, 526], [374, 450], [382, 366]], w: [46, 18] },
    { line: [[277, 654], [262, 560], [280, 470], [268, 380], [288, 290]], w: [48, 3] }, { line: [[274, 480], [300, 430], [308, 350]], w: [17, 3] }, { line: [[268, 440], [232, 370], [228, 290]], w: [19, 2] },
    { line: [[274, 668], [240, 606], [206, 562]], w: [46, 34] },
  ], KINDS.oak),
  front: () => T.clump("oak", 286, 244, 54, 33, { seed: 33, tone: 1 }),
};
// White bark, shining leaves, thorns, and one fruit (I pp. 26, 31).
const fruit = (x, y, r) => group(F(P.circle(x, y, r, 12), "#f08a24"), f(P.ellipse(x - r * 0.3, y - r * 0.35, r * 0.4, r * 0.34, 8), "#fbc46a"), f([[x + r * 0.2, y + r * 0.96], [x + r * 0.96, y + r * 0.1], [x + r * 0.7, y - r * 0.6], [x + r * 0.55, y + r * 0.3]], "#c65f16"), f(T.LEAVES.orange([x, y - r + 1], [x + r * 1.3, y - r * 1.5]), "#3d9459"));
const ORANGE = { line: [[212, 574], [180, 522], [134, 470], [114, 402], [118, 330]], w: [28, 13] }, SPUR = { line: [[122, 436], [160, 420], [190, 388]], w: [11, 4] };
const orange = () => group(T.clump("orange", 112, 250, 66, 36, { seed: 6, size: 14 }), T.clump("orange", 192, 372, 28, 24, { seed: 7, size: 13 }), T.clump("orange", 40, 380, 24, 28, { seed: 5, size: 13 }), T.timber([ORANGE, SPUR], KINDS.orange, { grain: 0.4 }), T.thorns(ORANGE, { n: 15 }), T.thorns(SPUR, { n: 4, long: 6 }), T.l([[168, 414], [173, 422], [174, 432]], 2, "#8d8570", [1, 1]), fruit(174, 442, 13));
// The loose end goes to the hand at to.
const orangeCord = (to) => T.lashing([234, 604], [198, 548], 37, { turns: 6, tail: to && [[214, 552], [198, 534], [196, 518], to] });
// One boy went up into the tree and the other down into the grass: a shoot of Disiri's own green
// with a leaf at either end. The words stand in the gap between from and to.
function exchange(up, down) {
  const shoot = (line) => { const pts = K.smooth(line, 9), [a, b] = [pts.at(-3), pts.at(-1)], d = K.dist(a, b), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = (t, s) => [b[0] + u[0] * t - u[1] * s, b[1] + u[1] * t + u[0] * s]; return [F(P.limb(pts, pts.map((_, i) => 2.6 + (3 * i) / pts.length)), "#4f9a48"), F([on(-3, 0), on(-6, 7), on(1, 12), on(12, 6), on(24, 0), on(12, -6), on(1, -12), on(-6, -7)], "#67ad3f"), f([on(-3, 0), on(-6, 7), on(1, 12), on(12, 6), on(24, 0)], "#3f8a35")]; };
  return group(shoot(up), shoot(down));
}

// ---- ice that grows out of Ymir: the giants ----
// It parts above his brow. The left limb is Angr's, with all her brood; the right one is
// Bergelmir's, from whom their kings come.
const ANGR = { line: [[700, 736], [672, 678], [666, 612], [682, 530], [710, 440], [722, 360], [712, 270], [726, 182]], w: [62, 8] }, BERGELMIR = { line: [[716, 736], [756, 670], [782, 606], [802, 534], [826, 460], [836, 390]], w: [58, 16] };
const WEST = { line: [[694, 500], [662, 446], [622, 424], [584, 414], [562, 396]], w: [26, 15] };
const ice = {
  back: () => group([[726, 190, 720, 88, 34], [774, 200, 806, 100, 30], [700, 176, 676, 84, 28], [774, 236, 850, 184, 26], [764, 268, 828, 236, 20], [834, 396, 868, 262, 28], [828, 396, 812, 246, 24]].map(([a, b, c, d, w], i) => T.rime([[a, b], [(a + c) / 2 + 4, (b + d) / 2], [c, d]], 6, { long: w, seed: i + 2 }))),
  wood: () => group(T.frozen([
    { line: [[710, 796], [706, 752], [710, 716]], w: [96, 88] }, WEST, BERGELMIR, ANGR,
    { line: [[722, 330], [764, 270], [774, 200]], w: [16, 4] }, { line: [[718, 296], [704, 240], [700, 176]], w: [12, 4] },
  ]), T.drips(WEST, { n: 6, seed: 4, long: [7, 17], w: 3.6 })),
};
// A young oak of Griffinsford that stands on its own root. It is bound to the ice above Gerda and
// the giant who took her, and from there on it bears their children.
const YOUNG = [{ line: [[454, 812], [456, 730], [468, 650], [500, 580], [538, 500], [560, 420], [572, 360], [594, 310], [626, 250]], w: [26, 12] }, { line: [[569, 378], [546, 338], [516, 300]], w: [15, 9] }];
const young = {
  back: () => group(T.clump("oak", 566, 190, 70, 40, { seed: 3, tone: 1, size: 15 }), T.clump("oak", 684, 292, 24, 22, { seed: 8, tone: 1, size: 14 })),
  wood: () => T.timber([...[[[452, 796], [442, 810], [430, 815]], [[456, 796], [474, 808], [492, 812]]].map((line) => ({ line, w: [13, 3] })), YOUNG[0], YOUNG[1], { line: [[592, 318], [644, 322], [680, 298]], w: [10, 3] }], KINDS.oak),
  cord: () => T.lashing([553, 436], [571, 380], 36, { turns: 5 }),
};

// ---- a copper beech: the kings of Celidon ----
const beech = {
  back: () => group(T.clump("beech", 1090, 236, 122, 92, { seed: 4, size: 15 }), T.clump("beech", 1034, 316, 72, 52, { seed: 8, size: 15 }), T.clump("beech", 1136, 168, 70, 54, { seed: 12, size: 15 })),
  wood: () => T.timber([
    ...[[[1100, 780], [1066, 806], [1030, 816]], [[1150, 780], [1178, 804], [1208, 814]], [[1126, 790], [1118, 816], [1100, 836]]].map((line) => ({ line, w: [34, 5] })),
    { line: [[1126, 814], [1132, 750], [1120, 690], [1122, 612]], w: [86, 60], power: 1.4, root: true },
    { line: [[1120, 664], [1072, 602], [1044, 530], [1024, 450], [994, 402], [956, 390]], w: [44, 10] }, { line: [[1124, 664], [1166, 594], [1210, 550], [1250, 526]], w: [44, 30] },
    { line: [[1122, 644], [1108, 540], [1118, 440], [1084, 340], [1096, 230]], w: [46, 3] }, { line: [[1108, 460], [1062, 400], [1052, 310]], w: [19, 2] },
  ], KINDS.beech, { grain: 0.6 }),
  front: () => group(T.clump("beech", 1062, 386, 34, 25, { seed: 15, tone: 1, size: 14 }), T.clump("beech", 1072, 286, 54, 34, { seed: 17, tone: 1, size: 14 })),
};
const FIRE = [{ line: [[1296, 588], [1266, 536], [1242, 480], [1240, 400], [1250, 330], [1280, 262]], w: [32, 14] }, { line: [[1242, 486], [1268, 462], [1300, 446]], w: [16, 10] }, { line: [[1242, 404], [1222, 372], [1198, 346]], w: [16, 10] }];
function fire() {
  const b = FIRE.map((x, i) => T.burning(x, { seed: 4 + i, high: i ? 26 : 46, wide: i ? 10 : 15, from: i ? 0 : 0.22 }));
  return group(b.map((x) => x.back), T.timber(FIRE, KINDS.fire, { grain: 0 }), b.map((x) => x.cracks));
}
const fireCord = () => T.lashing([1262, 536], [1244, 488], 40, { turns: 5 });
// What the woman's face hides: one wing, and a tail with a row of spines that lies in the grass.
function serpent() {
  const red = "#8f231d", bone = "#e0603a", dark = "#641512";
  const wing = [[1328, 620], [1336, 562], [1354, 520], [1385, 500], [1379, 530], [1388, 560], [1376, 576], [1385, 606], [1368, 614], [1364, 640], [1346, 636]];
  const tail = K.smooth([[1314, 632], [1346, 676], [1360, 744], [1346, 810], [1302, 846], [1262, 876], [1270, 914], [1314, 926], [1354, 908]], 9), w = tail.map((_, i) => 27 * (1 - i / tail.length) ** 0.85 + 3), n = tail.length;
  const spine = (i) => { const [a, b] = [tail[i - 1], tail[i + 1]], d = K.dist(a, b), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], on = (t, s) => [tail[i][0] + u[0] * t + u[1] * s, tail[i][1] + u[1] * t - u[0] * s], h = w[i] / 2; return [on(-6, h - 2), on(5, h + 5 + w[i] * 0.3), on(6, h - 2)]; };
  const belly = (s) => tail.map((p, i) => { const a = tail[Math.max(0, i - 1)], b = tail[Math.min(n - 1, i + 1)], d = K.dist(a, b) || 1; return [p[0] - ((b[1] - a[1]) / d) * w[i] * s, p[1] + ((b[0] - a[0]) / d) * w[i] * s]; });
  return group(F(wing, red), T.l([[1332, 612], [1342, 564], [1358, 522], [1383, 502]], 3.4, bone, [1, 0.3]), T.l([[1357, 524], [1364, 556], [1376, 575]], 1.8, bone, [0.8, 0.2]), T.l([[1357, 524], [1358, 576], [1366, 612]], 1.8, bone, [0.8, 0.2]),
    K.shape(P.joined(K.times(Math.floor((n - 6) / 3), (i) => spine(4 + i * 3))), "interior", bone), F(P.limb(tail, w), red), f([...belly(0.08), ...belly(0.42).reverse()], dark, false),
    K.shape([[1346, 918], [1338, 898], [1350, 902], [1376, 880], [1370, 914], [1378, 926], [1356, 922]], "interior", bone), f([[1346, 918], [1376, 880], [1370, 914], [1378, 926], [1356, 922]], "#b5432a", false));
}

module.exports = { oak, orange, orangeCord, exchange, ice, young, beech, fire, fireCord, serpent };
