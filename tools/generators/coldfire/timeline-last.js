// The fires of the last two volumes: the girl in the small room (When True Night Falls, Ch. 47), a fire that was never lit
// (Ch. 49), and on the horizon the mountain, the river and the ridge (Crown of Shadows, Ch. 36, 42 and 45).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const N = require("./timeline-night");
const { group, times, dice } = K;
const { flat, f, LEVEL } = N;
const { FIRE, STEEL } = C.TINT;
const like = (who, state, more) => ({ ...C.LOOKS[who], ...C.STATES[who]?.[state], ...more });
const moved = (x, y) => (pts) => pts.map(([a, b]) => [x + a, y + b]);

// ---- Jenseny ----
const GIRL = [946, 598];
const HUES = ["#d8566a", "#ee9a45", "#f0d060", "#5fb58a", "#5a8fd0", "#8d6cc0"];
const girlGround = () => N.lit(GIRL[0], GIRL[1] + 1, 74, 14, [[1, "#2c2c40"], [0.7, "#4a4757"]], 7);
const girlLight = () => N.halo(GIRL[0], GIRL[1], 92, 120, { grow: [1.46, 1.31, 1.16] });
function room() {
  const [x, y] = GIRL, at = moved(x, y);
  // One of the many rugs of the small room.
  return group(flat(at([[-52, -3], [52, -3], [64, 9], [-64, 9]]), "#6a3040"), flat(at([[-44, 0], [44, 0], [52, 6], [-52, 6]]), "#b0704c"), P.strokes(times(9, (i) => [[x - 38 + i * 9.4, y + 1], [x - 42 + i * 10.4, y + 5.4]]), 1.6, "#f0d9ab"));
}
function girlFlame() {
  const [x, y] = GIRL;
  return group(N.still(x, y - 1, 92, 128), HUES.map((t, i) => { const r = 45 + i * 3.6; return P.pen(times(13, (j) => { const a = K.rad(196 + (j / 12) * 148); return [x + Math.cos(a) * r, y - 46 + Math.sin(a) * r * 1.3]; }), 3, { tint: t }); }));
}
// She holds herself straight. The Prince stands over her in a body that is not his own, and is caught in the same light.
const girl = () => group(C.person("katassah", { x: GIRL[0] + 25, y: GIRL[1] + 1, scale: 0.88, flip: true, light: "dawn", from: [1, -0.6], hands: [[20, -56], [-6, -46]], head: 12, fine: false }), C.person("jenseny-kierstaad", { x: GIRL[0] - 20, y: GIRL[1] + 3, scale: 1.04, light: "dawn", from: [1, -0.6], hands: [[-4, -44], [15, -64]], head: -10 }));

// ---- the fire that was never lit ----
const LAID = [822, 568];
function laid() {
  const [x, y] = LAID, at = moved(x, y), log = (a, b, w, tint) => group(flat(P.limb([a, b].map(([p, q]) => [x + p, y + q]), [w, w * 0.9]), tint), f(P.ellipse(x + b[0], y + b[1], w * 0.34, w * 0.46, 8), "#8f8494"));
  return group(f(P.ellipse(x, y + 2, 58, 9, 16), "#24263a"), times(9, (i) => { const a = Math.PI * (0.02 + (i / 8) * 0.96); return f(P.ellipse(x + Math.cos(a) * 46, y + 2 + Math.sin(a) * 8, 6.4, 4.4, 8), i % 2 ? "#4a4c63" : "#3b3d54"); }),
    log([-34, 0], [28, -8], 9, "#4c4250"), log([32, 1], [-26, -10], 9, "#5b505e"), log([-26, -8], [20, -22], 8, "#4c4250"), log([24, -9], [-16, -26], 8, "#65596a"), log([-12, -20], [11, -32], 6.6, "#5b505e"));
}

// ---- the mountain ----
const PEAK = [662, 196];
function shaitan() {
  const [px, py] = PEAK, at = moved(px, py), west = at([[-176, 146], [-130, 134], [-94, 104], [-58, 60], [-32, 20], [-22, 0]]), east = at([[46, 2], [60, 26], [90, 70], [126, 108], [172, 134], [212, 146]]), rough = (q, s) => S.broken(q, { rough: 6, depth: 3, seed: s });
  const vein = K.smooth(at([[27, 4], [35, 38], [27, 74], [47, 108], [42, 138]]), 14);
  return group(flat([...rough(west, 3), ...at([[-10, 6], [6, 1], [22, 8], [36, 2]]), ...rough(east, 5)], "#1a1320"), [[[-18, 6], [-42, 48], [-84, 104], [-130, 143], [-60, 140], [-26, 78], [-8, 28]], [[44, 8], [66, 58], [106, 110], [156, 138], [96, 134], [58, 78]]].map((q) => f(at(q), "#35212b")),
    f(P.limb(vein, [4, 9, 6, 8, 3]), FIRE.deep), f(P.limb(vein, [2, 4, 3, 3, 1]), FIRE.light));
}
const crater = () => N.rings(PEAK[0] + 14, PEAK[1] - 16, 138, 142, [[1, "#191a33"], [0.84, "#2b1f36"], [0.66, "#4a2836"], [0.48, "#713632"], [0.32, "#a3502f"]], { seed: 18, frame: [440, -4, 900, LEVEL + 4] });
function clouds() {
  const puffs = [[572, 36, 28], [610, 20, 34], [658, 8, 38], [712, 12, 36], [756, 30, 30], [790, 52, 20]], ring = (dy, tint) => flat(P.joined(puffs.map(([x, y, r]) => P.circle(x, y + dy, r, 18))), tint);
  return group(ring(7, "#b04a2c"), ring(3, "#5d2a30"), ring(0, "#1c1728"));
}
const mountainFlame = () => { const x = PEAK[0] + 18, y = PEAK[1] + 6; return group(N.still(x, y, 66, 138), N.beams(x, y - 56, 54, 82, { n: 13, from: 200, to: 340, w: 1.6 })); };
const hunter = () => C.person(like("gerald-tarrant", "veiled", { sheath: null }), { x: PEAK[0] - 4, y: PEAK[1] + 4, scale: 0.88, light: "dawn", from: [1, -0.4], hands: [[30, -88], [-10, -46]], open: [1, 0], head: -8, fine: false });

// ---- the river ----
const RIVER = [954, 392], BLOOD = "#b01c28";
const DAY = [[1, "#24325a"], [0.9, "#3a4f7c"], [0.79, "#587aa3"], [0.67, "#82a9c4"], [0.54, "#b4d0d6"], [0.38, "#e4ead6"]];
const day = () => group(N.rings(RIVER[0], LEVEL, 196, 262, DAY, { seed: 27, frame: [-4, -4, 1404, LEVEL + 4], drift: 0.02 }), N.beams(RIVER[0], 160, 34, 58, { n: 20, from: 0, to: 360, tint: "#fff3c8", w: 2.8 }), f(P.circle(RIVER[0], 160, 26, 18), "#fffbe8"));
function river() {
  const [x, y] = RIVER, at = moved(x, y), rnd = dice(3);
  return group(f(at([[-196, -44], [-150, -66], [-110, -60], [-80, -82], [-44, -66], [40, -64], [78, -86], [112, -64], [150, -70], [192, -44], [180, -28], [-180, -28]]), "#3a6643"), f(at([[-196, -42], [-120, -56], [-60, -50], [0, -55], [60, -50], [130, -56], [194, -40], [170, -20], [-170, -20]]), "#6d9650"),
    // It comes from behind the hills on the right, runs broad and shallow here, and goes on round the foot of the mountain.
    f(at([[-246, -1], [-176, -24], [-90, -38], [20, -36], [110, -39], [176, -48], [212, -58], [218, -50], [206, -30], [186, -8], [130, 9], [20, 15], [-100, 14], [-176, 6]]), "#4d93a8"), f(at([[-150, -16], [-90, -26], [-20, -28], [90, -31], [160, -34], [150, -16], [90, 0], [-40, 5], [-130, 0]]), "#8fc7cc"), f(at([[-70, -16], [10, -23], [80, -19], [34, -3], [-44, -2]]), "#e4f3e6"),
    f(at([[-246, 0], [-170, 4], [-90, 11], [20, 13], [130, 7], [190, -9], [214, -34], [216, -10], [180, 14], [60, 27], [-90, 28], [-200, 18]]), "#1f3430"),
    P.strokes(times(20, () => { const a = x + rnd(-150, 126), b = y + rnd(-28, 4); return [[a, b], [a + rnd(12, 30), b + rnd(-0.6, 0.6)]]; }), 1.7, "#f4fbf0"),
    [[-156, -14, 10], [-128, -1, 7], [146, -18, 11], [122, -4, 7]].map(([a, b, r]) => f(P.ellipse(x + a, y + b, r * 1.4, r * 0.8, 9), "#6e7468")));
}
function patriarch() {
  const [x, y] = RIVER, wet = moved(x, y);
  return group(C.person("patriarch-jaxom", { state: "silk", x: x + 4, y: y + 2, scale: 0.98, light: "day", from: [0, -1], hands: [[14, -60], [-17, -58]], open: [1, 1], head: -16, fine: false }),
    C.person(like("damien-vryce", "bearded", { harness: null, back: null }), { x: x - 25, y: y + 3, scale: 0.94, light: "day", from: [0, -1], pose: "wade", hands: [[25, -62], [22, -48]], head: -2, fine: false }),
    // The water covers their legs.
    f(wet([[-66, -14], [-20, -21], [30, -20], [66, -12], [50, 6], [-52, 7]]), "#8fc7cc"), P.pen(wet([[-54, -13], [-18, -20], [30, -19], [56, -12]]), 2.4, { tint: "#f4fbf0" }), P.strokes([[[-44, -5], [-14, -6]], [[4, -8], [36, -7]], [[-24, 2], [14, 1]]].map((q) => wet(q)), 1.8, "#f4fbf0"),
    // From his open palm a thin red thread falls into the river, and the current takes it away (pp. 466-468).
    [[[23.4, -57], [25.4, -48], [26.2, -34], [26.4, -15]], [[27.4, -15.4], [17, -12.4], [5, -13], [-9, -9.6], [-31, -11]], [[26.8, -15.8], [21, -8.6], [9, -7.4], [-3, -4], [-17, -4.6]]].map((q, i) => P.pen(wet(q), 2.1, { tint: BLOOD, press: i ? [1, 0.1] : [0.6, 0.9] })).map((k) => ({ ...k, structures: k.structures.map((v) => ({ ...v, kind: "facet" })) })));
}
const people = () => group([[-146, -36, 0.4, "narilka-lessing", 0], [-128, -34, 0.42, "andrys-tarrant", 0], [122, -38, 0.4, "senzei-reese", 1], [142, -36, 0.38, "ian-casca", 1]].map(([a, b, s, who, flip]) => { const art = C.person(who, { x: RIVER[0] + a, y: RIVER[1] + b, scale: s, flip: Boolean(flip), light: "none", fine: false, bare: true, sheath: null }); return { lines: [], structures: art.structures.filter((q) => q.kind !== "pen").map((q) => ({ ...q, tint: "#2f4a3c" })) }; }));

// ---- the ridge ----
const RIDGE = [1290, 392];
function embers() {
  const rnd = dice(19), y = LEVEL, puffs = [[1196, 58, 38], [1244, 34, 50], [1306, 22, 58], [1366, 36, 54], [1408, 70, 40], [1226, 92, 28], [1276, 86, 34]], ring = (dy, tint) => flat(P.joined(puffs.map(([a, b, r]) => P.circle(a, b + dy, r, 18))), tint);
  return group(N.rings(1300, y, 168, 262, [[1, "#2b1f38"], [0.86, "#452338"], [0.68, "#6d2a35"], [0.48, "#983a30"]], { seed: 30, frame: [-4, -4, 1404, y + 4] }),
    // one red shaft of light comes through the ash that hangs over the burning Forest
    flat([[1322, 60], [1396, 60], [1356, y + 4], [1196, y + 4]], "#8a3233"), flat([[1334, 60], [1388, 60], [1332, y + 4], [1222, y + 4]], "#ad4038"), flat([[1346, 60], [1378, 60], [1304, y + 4], [1248, y + 4]], "#cf5c49"), ring(6, "#a83c35"), ring(0, "#271b2c"),
    flat([[1158, y + 8], ...times(34, (i) => [1160 + i * 7.4, y - 10 - (i % 2 ? rnd(9, 22) : rnd(0, 6))]), [1404, y + 8]], "#180f1a"), flat(P.joined(times(12, (i) => P.flame(1172 + i * 20 + rnd(-5, 5), y + 3, 12, rnd(18, 38), rnd(-3, 3)))), "#f0692c"), flat(P.joined(times(12, (i) => P.flame(1174 + i * 20 + rnd(-5, 5), y + 4, 5.4, rnd(8, 17), 0))), FIRE.light));
}
function deck() {
  const [x, y] = RIDGE;
  return group(f([[1196, y + 26], [1214, y + 6], [1290, y + 2], [1404, y - 2], [1404, y + 44], [1300, y + 38], [1230, y + 34]], "#120c14"), flat([[1214, y - 1], [1404, y - 4], [1404, y + 4], [1210, y + 7]], "#6b4334"),
    C.person("damien-vryce", { state: "bearded", x: 1254, y: y + 1, scale: 0.86, light: "red", from: [1, -0.5], head: 2, fine: false }), C.youth({ x: 1326, y: y + 1, scale: 0.82, flip: true, fill: "#4a1d24" }),
    P.pen([[1214, y - 28], [1404, y - 32]], 2.6, { tint: "#8d5a44", press: [1, 1] }), P.strokes(times(10, (i) => [[1218 + i * 20, y - 28 - i * 0.4], [1218 + i * 20, y + 2]]), 2.4, "#8d5a44"));
}
// Whose this last fire is, nobody says: only an outline on a bare rise, and no hand beside it.
function asked() {
  const x = 1166, y = LEVEL + 34, line = K.smooth(N.upright(x, y, 44, 98), 7, true), mid = K.smooth(N.upright(x, y - 2, 30, 66), 7, true), inner = K.smooth(N.upright(x, y - 4, 17, 38), 7, true), ring = (q, w, t) => P.pen([...q, q[0]], w, { tint: t, press: [1, 1], curved: false });
  return group(f([[x - 46, y + 9], [x - 20, y - 2], [x + 22, y - 3], [x + 48, y + 9], [x, y + 15]], "#171522"), f(line, "#1d1b2c"), ring(line, 2.6, "#fbf4e2"), ring(mid, 1.7, "#cfc4b4"), ring(inner, 1.5, "#a99e97"));
}

module.exports = { girlGround, girlLight, room, girlFlame, girl, laid, crater, clouds, shaitan, mountainFlame, hunter, day, river, patriarch, people, embers, deck, asked, GIRL, LAID, PEAK, RIVER, RIDGE };
