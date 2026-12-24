// What happens on the map "From the Ice to the Fire": three knights who come up the War Way one
// after another, a boy who wakes on an island, a dragon behind a stone griffin, Pouk on the edge
// of the crater, and a white mare in the air under a cliff. The people come from cast.js.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { INK, LAPIS, GOLD, MADDER, OPAL, STEEL } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { mix, many, lighter } = require("./land-ground");
const { group, times, place } = K;
const { strokes, lerp } = P;

// ---- the three knights at the pass (II chs. 9, 11, 13) ----
// A horse with what it wears and a rider with a lance. dip lowers the point of the lance.
const SEAT = { hip: [0, -62], chest: [3, -90], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[25, -72], [6, -70]] };
function rider(who, { x, y, scale = 0.5, flip = false, state, horse, lance, tip = [150, -118], pose = "leap", cloth, extra, ...rest }) {
  const at = { state, x: -2, y: -44, pose: SEAT, hold: null, fine: false, ...rest }, hand = C.spots(who, at).hand, back = lerp(hand, tip, -0.42);
  const body = group(
    horse.cloud ? C.cloud({ state: horse.cloud, pose }) : C.horse({ pose, ...horse }),
    cloth && group(F([[-58, -92], [-20, -102], [-6, -64], [-22, -38], [-58, -40], [-70, -66]], cloth), cloth && f([[-60, -46], [-20, -44], [-22, -38], [-58, -40]], mix(cloth, "#1a1416", 0.35))), horse.spots && many(horse.spots.map(([a, b]) => P.ellipse(a, b, 4, 3, 5)), INK),
    C.person(who, at), lance && group(l([back, tip], 5, lance, [1, 0.6]), f([lerp(back, tip, 0.985), [tip[0] - 2, tip[1] - 5], [tip[0] + 12, tip[1] - 1], [tip[0] - 1, tip[1] + 5]], STEEL.light)), extra && extra(C.spots(who, at)));
  return lighter(place(body, x, y, { scale, flip }), { small: 2.8, off: 0.5 });
}
const SPOTS = [[-46, -84], [-34, -96], [-38, -74], [-24, -84], [-50, -72], [14, -92], [28, -84], [22, -98], [40, -100], [52, -116], [36, -114], [58, -132], [34, -72], [84, -132]];
// On the helm: a rampant leopard and plumes of yellow and black; a man's skull (II pp. 523, 580).
const leopard = ({ crown: [x, y] }) => group(F([[x - 11, y + 24], [x - 11.4, y + 7], [x - 7, y - 1], [x + 1, y - 4], [x + 8.6, y], [x + 11.4, y + 8], [x + 11, y + 25], [x + 2, y + 28]], "#e0b03e"), many([[-6, 6], [2, 2], [-7, 17], [5, 20], [-1, 21]].map(([a, b]) => P.ellipse(x + a, y + b, 2, 2, 5)), INK), l([[x - 6, y + 12.6], [x + 11, y + 12.6]], 2.8, INK, [1, 1]), F([[x - 4, y - 2], [x - 16, y - 12], [x - 28, y - 8], [x - 22, y - 2], [x - 10, y + 3]], "#f0c93c"), F([[x - 6, y + 2], [x - 20, y - 1], [x - 30, y + 7], [x - 18, y + 9]], INK), F([[x - 3, y - 3], [x - 3, y - 14], [x + 2, y - 22], [x + 9, y - 21], [x + 10, y - 17], [x + 6, y - 15], [x + 12, y - 11], [x + 5, y - 10], [x + 6, y - 2]], "#e8b545"));
const skull = ({ crown: [x, y] }) => group(F([[x - 7, y - 4], [x - 8, y - 13], [x, y - 19], [x + 8, y - 14], [x + 8, y - 7], [x + 5, y - 5], [x + 5, y - 1], [x - 3, y - 1]], "#f3ecd9"), dot(x + 0.4, y - 9.6, 2.2), dot(x + 6, y - 9.6, 1.8));
// Able and Cloud wait where the road comes over; the others ride up to them.
const able = (x, y, scale) => rider("able", { x, y, scale, state: "helmed", horse: { cloud: "gray" }, lance: "#b9854a", tip: [146, -112] });
const leort = (x, y, scale) => rider("leort", { x, y, scale, flip: true, horse: { coat: "#e9d6ae", mane: "#3a2a22", spots: SPOTS }, lance: "#e0b03e", tip: [146, -108], extra: leopard });
const woddet = (x, y, scale) => rider("woddet", { x, y, scale, flip: true, horse: { coat: "#d9b271", mane: "#f3e3bd", pose: "stand" }, pose: "stand", lance: GOLD.leaf, tip: [70, -196], cloth: LAPIS.blue });
const marder = (x, y, scale) => rider("marder", { x, y, scale, state: "helmed", flip: true, horse: { coat: "#33313a", mane: "#16151a", pose: "stand", bridle: "#8d8a90" }, pose: "stand", lance: "#4a4650", tip: [70, -196], extra: skull });

// ---- the others ----
// A boy asleep a moment ago, on grass among old walls (I p. 28).
const boy = (x, y, scale) => lighter(C.person("able", { state: "boy", x, y, scale, bare: true, hold: null, fine: false, pose: { hip: [0, -26], chest: [-3, -54], legs: [[[17, -34], [24, -5]], [[14, -30], [18, -3]]], hands: [[20, -30], [-16, -22]] } }));
// Grengarm, who comes over the rock that was carved into a griffin for his well (I ch. 69).
function grengarm(x, y, k) {
  const home = ([a, b]) => [-a / k, b / k]; // turned round, he looks to the left
  const spine = [[64, 86], [70, 40], [44, 6], [6, -2], [-22, -18], [-24, -46], [-46, -56]].map(home), [nx, ny] = home([-46, -52]);
  return lighter(C.dragon("grengarm", { x, y, scale: k, flip: true, head: 14, pose: { spine, widths: [6, 18, 26, 30, 27, 22, 18], neck: [nx, ny, 0], wings: [[-8, -10, 0.62, 30], [10, -10, 0.62, 4]] } }), { small: 3.4, off: 0.7 });
}
// The tall lord of the Round Tower throws Pouk in, chained to a rock (I ch. 30).
function pushed(x, y, k) {
  const at = { x: x + 17, y: y + 1, scale: k, flip: false, pose: { hip: [2, -40], chest: [16, -62], legs: [[[16, -30], [28, -12]], [[8, -26], [6, -6]]], hands: [[34, -86], [-8, -86]], tilt: 40 }, fine: false };
  return lighter(group(C.person("guard", { x: x - 17, y, scale: k * 1.14, pose: { hip: [2, -46], chest: [9, -72], legs: [[[14, -27], [18, -3]], [[-6, -25], [-16, -4], 20]], hands: [[36, -74], [32, -62]] }, bare: true, hold: null, fine: false }), C.person("pouk", { ...at, hold: null, bare: true }), l([[x + 22, y - 14], [x + 30, y - 6], [x + 34, y + 4]], 1.8, STEEL.dark, [1, 1]), F(P.ellipse(x + 36, y + 9, 6.4, 5.4, 7), "#8d8a90")), { small: 3, off: 0.55 });
}
// Giants under dusty cloaks who look like stones, until they move (II ch. 23).
const ambush = (x, y) => group([[-30, 2, 1], [28, -4, 1.12], [2, 16, 0.86]].map(([a, b, s], i) => place(group(F([[-17, 3], [-19, -14], [-11, -28], [1, -33], [12, -27], [18, -12], [17, 3]], i === 1 ? "#a39a86" : "#b1a68f"), f([[4, 3], [6, -14], [1, -33], [12, -27], [18, -12], [17, 3]], "#7f7667"), F([[-9, -13], [-7, -23], [1, -26], [8, -22], [9, -12], [0, -8]], "#5c4d40"), dot(-3, -17, 1.7, "#ffe28a"), dot(4, -17, 1.7, "#ffe28a"), l([[13, 4], [20, -36]], 2.8, "#5b4938", [1, 1]), f([[17, -34], [23, -36], [22, -47]], STEEL.light)), x + a, y + b, { scale: s, flip: i === 0 })));
// He falls backwards over the edge, and there is a white mane in his hand (II pp. 885-886).
function caught(x, y, k) {
  const hold = [x + 26 * k, y - 118 * k], me = { x: x - 4 * k, y: y - 40 * k, scale: k, state: "returned", fine: false, hold: null, shieldOff: true, pose: { hip: [0, -58], chest: [-12, -84], legs: [[[17, -66], [34, -46]], [[14, -52], [26, -26]]], hands: [[27, -78], [-34, -106]], tilt: -16 }, reach: hold };
  return lighter(group(place(C.cloud({ state: "white" }), x, y, { scale: k, turn: -8 }), C.person("able", me)), { small: 2.8, off: 0.5 });
}
// Two ships in the sea fight: a three-master, and the low boat of the Osterlings (I ch. 18).
const trader = (x, y, k) => place(group(F([[-38, -12], [-31, 5], [24, 5], [38, -14], [28, -9], [-24, -8]], "#7a5233"), [[-22, 42], [0, 56], [20, 44]].map(([a, h]) => group(l([[a, -8], [a, -h]], 2, "#4b3526", [1, 0.7]), F([[a - 9, -12], [a - 12, -h * 0.5], [a - 8, -h + 4], [a + 8, -h + 4], [a + 12, -h * 0.5], [a + 9, -12], [a, -16]], a ? "#eadcb9" : "#f6ecd2"))), l([[-38, -12], [0, -6], [38, -14]], 1.6, GOLD.leaf), f([[0, -56], [12, -59], [18, -55], [0, -52]], MADDER.red)), x, y, { scale: k });
const osterlings = (x, y, k) => place(group(F([[-34, -10], [-28, 3], [24, 3], [36, -13], [22, -5], [-22, -4]], "#3a2529"), l([[-2, -5], [-2, -40]], 2, "#1f1518", [1, 0.7]), F([[-16, -10], [-21, -24], [-13, -38], [12, -38], [16, -24], [13, -10], [0, -14]], "#a3322c"), f([[-18, -22], [16, -22], [15, -16], [-18, -16]], "#e2b13a"), strokes(times(6, (i) => [[-20 + i * 8, -1], [-26 + i * 8, 9]]), 1.6, "#3a2529")), x, y, { scale: k });

module.exports = { able, leort, woddet, marder, boy, grengarm, pushed, ambush, caught, trader, osterlings };
