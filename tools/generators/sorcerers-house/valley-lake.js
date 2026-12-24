// The road to the lake by night, which loses its white line and then its asphalt, with all that
// Bax meets on it; and the lawn next to Martha's house on the night of the Hound.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, OPAL, folk, mix, opalFringe } = require("./common");
const { slight } = require("./genealogy-paper");
const { simplify } = require("../../kit/map");
const { flat, box, band, DULL, CLEAR } = require("./valley-ground");
const { strayLeg, LAMP, GLASS, SIDE } = require("./valley-house");
const { clump, trunk, eyes } = require("./valley-woods");
const { wolf } = require("./valley-far");
const { limousine } = require("./valley-town");
const { group, place, times, dice, smooth, ribbon } = K;
const { facet, strokes, limb } = P;

const { slate: SLATE, ash: ASH, dust: DUST } = NIGHT, DIM = NIGHT.sky[3];
const ghost = (part, x, y, o) => place(opalFringe(slight(part, 2.4, 0.4), { d: 1.8, least: 7 }), x, y, { scale: 0.56, ...o });

const WAY = smooth([[700, 884], [760, 878], [850, 886], [940, 880], [1030, 892], [1100, 888], [1150, 910]], 14);
function lakeRoad() {
  const cut = WAY.findIndex(([x]) => x > 960), hard = WAY.slice(0, cut + 1), rut = WAY.slice(cut);
  return group(flat(ribbon(simplify(hard, 0.5), 17, 7), ASH), flat(P.joined([-2.6, 2.6].map((d) => band(K.offset(rut, d), 1.8))), DUST), flat(P.joined([0.04, 0.2, 0.36].map((t) => ribbon([P.along(hard, t).at, P.along(hard, t + 0.08).at], 2.2 - t * 2))), ICE.white));
}
function woods() {
  const rnd = dice(41), at = [[718, 14], [776, 16], [846, 18], [872, 15], [938, 16], [1052, 16], [1084, 17]];
  return group(at.map(([x], i) => trunk(x, 870 + (i % 3) * 3, 40, 3.6, i % 2 ? 2 : -2, SLATE)), at.map(([x, r]) => clump(rnd, x, 839 + rnd(-3, 4), r, rnd() < 0.5 ? DIM : SLATE, 7)), eyes(864, 860, OPAL.gold, 0.8), eyes(1070, 862, OPAL.red, 0.8));
}
const horse = () => facet([[-24, 0], [-25, -14], [-28, -22], [-26, -31], [-32, -26], [-37, -12], [-35, -28], [-28, -36], [-8, -34], [6, -37], [12, -48], [16, -57], [18, -62], [21, -56], [29, -47], [35, -40], [32, -36], [22, -41], [18, -28], [13, -20], [13, -10], [15, 0], [10, 0], [8, -11], [5, -18], [-8, -18], [-15, -19], [-19, -11], [-18, 0]], "#fbfaf4");
// Whoever sits on the high front seat, behind the hood of the great car.
const seat = (part, x) => { const g = slight(part, 2.6, 0.4); return place({ ...g, structures: g.structures.filter((s) => s.points.some((p) => p[1] < -46)).map((s) => ({ ...s, points: s.points.map(([a, b]) => [a, Math.min(b, -44)]) })) }, x, 3, { scale: 0.52 }); };
const upright = (who, x, o = {}) => seat(folk(who, { arms: [[[12, -62], [24, -58]], [[-9, -62], [2, -50]]], ...o }), x);
// By night the black of the car is lifted, or nobody would see it.
const BY_NIGHT = { "#1c1a20": "#514c5a", "#0f0e10": "#2b2930" };
const car = () => { const g = limousine(); return { ...g, structures: g.structures.filter((s) => s.tint !== NIGHT.ash || s.points.length < 6).map((s) => ({ ...s, tint: BY_NIGHT[s.tint] || s.tint })) }; };
/** The great car on its way, with Bax at the wheel and the old woman beside him. */
const driving = () => group(upright("mama", 5), upright("bax", 15), car());
/** The same car at the side of the road, with yellow headlights, and the same people: Doris on the seat, and Bax. */
const parked = () => group(facet([[62, -27], [122, -42], [130, -2], [62, -18]], "#c9a53f"), upright("doris", 10), opalFringe(car(), { d: 1.6, least: 12 }), facet(P.circle(61, -22.4, 5.4, 9), "#ffe07a"));
const armed = () => group(folk("bax", {}), [[-1, 1], [1, -1]].map(([d, k]) => place(flat([[-3, 3], [-3, 9], [2, 9], [3, 3], [15, 2.4], [15, -1.4], [-3, -1.4]], "#e0b64a"), 5 * k, -49, { scale: 1.05, turn: 58 * d, flip: d > 0 })));
const church = () => group(flat([[-34, 0], [-34, -34], [-28, -30], [-24, -42], [-18, -40], [-10, -52], [-4, -46], [2, -30], [10, -26], [12, -34], [18, -30], [20, 0]], SIDE), flat([[20, 0], [20, -52], [24, -58], [27, -52], [31, -64], [36, -56], [36, 0]], DUST), facet([[-20, 0], [-20, -20], [-13, -29], [-6, -20], [-6, 0]], GLASS), facet([[25, -34], [25, -42], [28, -46], [31, -42], [31, -34]], GLASS), flat(P.joined([[50, -3, 6], [62, 4, -8], [74, -1, 5], [56, 10, 9]].map(([x, y, a]) => K.turned([[x - 3.6, y], [x - 3.6, y - 10], [x, y - 13], [x + 3.6, y - 10], [x + 3.6, y]], a, x, y))), ICE.clap));
const maryKing = () => facet([[-9, 0], [-5, -26], [-6, -38], [-3, -43], [-4.4, -50], [0, -55], [4.4, -50], [3, -43], [7, -38], [13, -28], [10.6, -26], [5.4, -31], [5, -24], [10, 0]], "#fbfaf4");

/** The lake with its far lights, and the old hotel on this shore. */
function lakeshore() {
  const rnd = dice(17), glass = mix(DULL, CLEAR, 0.35), far = [[1128, 806], [1156, 800], [1192, 804], [1226, 797], [1262, 803], [1298, 799], [1330, 806]];
  const wing = (x, w, h, roof, tint) => group(box(x, 912 - h, w, h, tint), flat([[x - 4, 912 - h], [x + 5, 912 - h - roof], [x + w - 5, 912 - h - roof], [x + w + 4, 912 - h]], ASH));
  const lamps = P.joined([[1174, 890], [1186, 890], [1210, 876], [1224, 876], [1210, 894], [1238, 894], [1262, 884], [1276, 884], [1300, 890]].map(([x, y]) => K.box(x, y, 6, 8)));
  return group(facet([[1096, 816], [1150, 804], [1230, 800], [1310, 802], [1350, 812], [1362, 846], [1350, 880], [1250, 884], [1160, 876], [1106, 852]], glass), strokes(times(16, () => { const x = rnd(1118, 1310), y = rnd(822, 866), l = rnd(12, 30); return [[x, y], [x + l, y]]; }), 1.5, CLEAR),
    flat(P.joined(far.map(([x, y]) => K.box(x, y, 3.4, 3.4))), LAMP), strokes(far.map(([x, y]) => [[x + 1.7, y + 6], [x + 1.7, y + 6 + rnd(9, 17)]]), 2.6, LAMP),
    // Much bigger than anything that he looked for so far out: asphalt, and a house of many parts.
    flat([[1104, 912], [1346, 912], [1340, 926], [1094, 926]], ASH), strokes(times(9, (i) => [[1200 + i * 16, 914], [1197 + i * 16, 923]]), 1.6, ICE.clap),
    wing(1166, 36, 30, 10, SIDE), wing(1250, 74, 36, 12, ICE.clap), wing(1198, 58, 48, 17, ICE.white), box(1236, 836, 7, 16, DUST), flat(P.joined([K.box(1174, 890, 6, 8), K.box(1282, 899, 8, 13), K.box(1306, 884, 6, 8), K.box(1244, 876, 6, 8)]), GLASS), flat(lamps, LAMP), box(1220, 895, 11, 17, LAMP), flat([[1194, 897], [1200, 891], [1254, 891], [1260, 897]], SLATE));
}
/** own(keys, part) says whose a part is. */
const lakeNight = (own) => group(lakeRoad(), woods(),
  own(["river-lake"], group(place(horse(), 738, 868, { scale: 0.7 }), place(church(), 1000, 876, { scale: 0.92 }), ghost(maryKing(), 1080, 896, { scale: 0.86 }))), own(["river-lake", "bax_dunn", "doris_griffin"], group(place(driving(), 812, 890, { scale: 0.56 }), place(parked(), 910, 886, { scale: 0.56, flip: true }), ghost(armed(), 944, 900, { scale: 0.52 }))),
  own(["river-lake", "bax_dunn", "doris_griffin", "cathy_ruth"], place(lakeshore(), 14, 0)),
  own(["river-lake", "bax_dunn", "doris_griffin"], group([["gray", 1112, 908, false], ["black", 1152, 902, true]].map(([coat, x, y, flip]) => place(wolf(coat, { low: 3, jaws: flip }), x, y, { scale: 0.52, flip })))));

// ---- the house next to Martha's ----
function lawn() {
  const star = group(facet([[-22, 0], [-20, -5], [-8, -8], [4, -7], [12, -9], [20, -5], [22, 0]], "#cfc7d6"), facet(K.ring(25, -4, 4.6, 4.2, 8), "#e6cfae"), facet([[21, -8], [28, -9.6], [33, -4], [30, 1], [27, -5]], "#7a4a2c"), facet(limb([[-20, -3], [-32, -1.4], [-42, -1]], [5, 3.6, 2.6]), "#fdfaf4"), facet([[-22, 1], [-18, -4], [-14, 1], [-18, 3]], "#c2243f"));
  return group(facet([[950, 752], [1000, 742], [1080, 746], [1070, 764], [1020, 772], [962, 764]], NIGHT.sky[3]),
    flat([[1010, 712], [1022, 696], [1066, 696], [1078, 712]], ASH), box(1014, 712, 60, 34, SIDE), box(1021, 718, 30, 17, ICE.white), box(1023, 720, 26, 13, LAMP), box(1058, 722, 9, 24, GLASS), flat([[1023, 746], [1049, 746], [1040, 762], [996, 762]], mix(NIGHT.sky[3], LAMP, 0.3)),
    place(star, 1016, 762, { scale: 0.86 }), strayLeg(947, 727, 0.98, 16, true), place(opalFringe(wolf("black", { low: 3 }), { d: 1.6, least: 6 }), 984, 750, { scale: 0.78, flip: true }), flat([[953, 728], [946, 724.6], [945.6, 730.4], [952, 733]], "#c2243f"));
}

module.exports = { WAY, lakeNight, lawn };
