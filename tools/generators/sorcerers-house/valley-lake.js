// The road to Brompton Lake, which loses its white line and then its asphalt, with its woods,
// ruined church, and Lakeshore Inn.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, OPAL, mix } = require("./common");
const { simplify } = require("../../kit/map");
const { flat, box, band, DULL, CLEAR } = require("./valley-ground");
const { LAMP, GLASS, SIDE } = require("./valley-house");
const { clump, trunk, eyes } = require("./valley-woods");
const { group, place, times, dice, smooth, ribbon } = K;
const { facet, strokes } = P;

const { slate: SLATE, ash: ASH, dust: DUST } = NIGHT, DIM = NIGHT.sky[3];

const WAY = smooth([[700, 884], [760, 878], [850, 886], [940, 880], [1030, 892], [1100, 888], [1150, 910]], 14);
function lakeRoad() {
  const cut = WAY.findIndex(([x]) => x > 960), hard = WAY.slice(0, cut + 1), rut = WAY.slice(cut);
  return group(flat(ribbon(simplify(hard, 0.5), 17, 7), ASH), flat(P.joined([-2.6, 2.6].map((d) => band(K.offset(rut, d), 1.8))), DUST), flat(P.joined([0.04, 0.2, 0.36].map((t) => ribbon([P.along(hard, t).at, P.along(hard, t + 0.08).at], 2.2 - t * 2))), ICE.white));
}
function woods() {
  const rnd = dice(41), at = [[718, 14], [776, 16], [846, 18], [872, 15], [938, 16], [1052, 16], [1084, 17]];
  return group(at.map(([x], i) => trunk(x, 870 + (i % 3) * 3, 40, 3.6, i % 2 ? 2 : -2, SLATE)), at.map(([x, r]) => clump(rnd, x, 839 + rnd(-3, 4), r, rnd() < 0.5 ? DIM : SLATE, 7)), eyes(864, 860, OPAL.gold, 0.8), eyes(1070, 862, OPAL.red, 0.8));
}
const church = () => group(flat([[-34, 0], [-34, -34], [-28, -30], [-24, -42], [-18, -40], [-10, -52], [-4, -46], [2, -30], [10, -26], [12, -34], [18, -30], [20, 0]], SIDE), flat([[20, 0], [20, -52], [24, -58], [27, -52], [31, -64], [36, -56], [36, 0]], DUST), facet([[-20, 0], [-20, -20], [-13, -29], [-6, -20], [-6, 0]], GLASS), facet([[25, -34], [25, -42], [28, -46], [31, -42], [31, -34]], GLASS), flat(P.joined([[50, -3, 6], [62, 4, -8], [74, -1, 5], [56, 10, 9]].map(([x, y, a]) => K.turned([[x - 3.6, y], [x - 3.6, y - 10], [x, y - 13], [x + 3.6, y - 10], [x + 3.6, y]], a, x, y))), ICE.clap));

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
/** Permanent roadside landscape, ruined church, and Lakeshore Inn along Brompton Lake. */
const lakeNight = () => group(lakeRoad(), woods(), place(church(), 1000, 876, { scale: 0.92 }), place(lakeshore(), 14, 0));

module.exports = { WAY, lakeNight };
