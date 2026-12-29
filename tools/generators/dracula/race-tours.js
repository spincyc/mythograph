// What only the tours of "The Race for the Sunset" show. It lies under the finished picture, so that a
// reader who has chosen no tour sees one evening. The reader lifts the parts of a tour to the top.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, flat, line, many, glow } = require("./castle-stone");
const { firs } = require("./race-ground");
const { horse, rider, wagon, chest } = require("./race-horses");
const { carriage, launch, lamp, box, train } = require("./race-wheels");
const { ring, WAYS } = require("./race-places");
const { group, belongs, place, times } = K;

const WEEK = "From Galatz to the hollow", RIDE = "The night of 4 May";
// The routes of the book, by the names that the sources give them.
const BOX = "The last box", LAUNCH = "The launch", RIDERS = "The riders", CARRIAGE = "The carriage", FIRST = "The first ride";
// A tour that has pictures of its own has to bring its road as well: the reader draws no line for it.
function road(points, tint, { step = 9, r = 1.9 } = {}) {
  const dots = [];
  let left = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let d = left; d < l; d += step) { dots.push([a[0] + u[0] * d, a[1] + u[1] * d]); left = d + step - l; }
  }
  return group(line(points, r * 2 + 0.8, "#0a111c", [1, 1]), many(dots.map(([x, y]) => P.diamond(x, y, r * 1.2, r * 1.2)), tint));
}

const LEG = {
  down: [[872, 470], [834, 466], [760, 466], [686, 468], [608, 468], [528, 472], [458, 506], [426, 550], [410, 578]],
  north: [[1210, 756], [1126, 714], [1098, 684], [1092, 640], ...WAYS.north, [772, 566]],
  behind: [[984, 742], [940, 752], [860, 752], [740, 750], [620, 752], [480, 752], [350, 750], [290, 752], [222, 744], [192, 710], [218, 668], [308, 646]],
};
// ---- the first ride ----
// The landlady of the Golden Krone hangs her own crucifix round his neck (Ch. 1).
// The ring of wolves round the calèche, in the moonlight (Ch. 1).
const wolves = () => group([[874, 394, "stand", false], [908, 424, "howl", false], [964, 410, "stand", true], [1034, 380, "stand", true]].map(([x, y, pose, flip]) => C.beast("wolf", { x, y, scale: 0.44, pose, flip, light: "dim" })));
const crucifix = () => group(
  f(P.ellipse(68, 607, 54, 8, 14), "#2c4236"),
  C.person("jonathan", { fine: false, state: "guest", x: 84, y: 607, scale: 0.66, flip: true, light: "day" }), C.person("landlady", { fine: false, state: "krone", x: 51, y: 608, scale: 0.64, light: "day" }),
);
// "Within, stood a tall old man", with an antique silver lamp (Ch. 2). The door is in the castle's foot.
const door = () => group(
  flat([[788, 236], [788, 190], [794, 176], [806, 168], [818, 176], [824, 190], [824, 236]], "#5b6a7c"), flat([[791, 236], [791, 191], [797, 179], [806, 172], [815, 179], [821, 191], [821, 236]], "#e8a04e"), glow(P.circle(806, 210, 40, 14), "#ffc36a"), flat([[784, 236], [828, 236], [846, 248], [776, 248]], "#d69a5c"),
  C.person("count", { fine: false, state: "castle", x: 804, y: 236, scale: 0.56, pose: "greet", hold: [null, "lamp"], light: "lamp" }),
);
// ---- the last week ----
// In the rapids: the launch is hurt, and the boats of the Slovaks go up on a rope (Ch. 26).
const rapids = () => {
  const bed = K.smooth([[1044, 704], [1072, 714], [1104, 716], [1140, 712], [1180, 726], [1218, 752], [1246, 784]], 5);
  return group(
    flat(P.limb(bed, 50), "#c3d5e4"), flat(P.limb(bed, 44), "#0b131e"), many([[[1096, 712], [1104, 694], [1116, 714]], [[1204, 768], [1216, 746], [1230, 772]], [[1108, 740], [1118, 726], [1128, 742]]], "#4a6079"), many([[[1099, 706], [1104, 694], [1108, 706]], [[1209, 758], [1216, 746], [1220, 758]]], "#dfe9f1"),
    place(launch({ x: 0, y: 0, scale: 0.34, flip: true, flag: true, beam: false }), 1170, 746, { turn: 10 }),
    P.strokes([[[1078, 706], [1132, 702]], [[1084, 726], [1112, 724]], [[1186, 716], [1226, 744]], [[1186, 764], [1240, 784]], [[1140, 750], [1200, 768]], [[1160, 700], [1196, 718]], [[1206, 734], [1236, 762]]], 3.4, "#f2f7fb"),
  );
};
// The night of 4 November: Mina in the ring, the fire outside it, and three women in the snow (Ch. 27).
const white = (x, y, h, hair, reach) => place(group(
  glow(P.ellipse(0, -46, 26, 58, 14), "#dcebff"), f([[-6, -76], [6, -76], [10, -50], [13, -24], [20, 2], [6, -3], [-4, 3], [-18, 0], [-12, -26], [-8, -52]], "#ffffff"), f([[1, -76], [6, -76], [10, -50], [13, -24], [20, 2], [10, -1], [5, -30]], "#c5d5e4"), f(P.limb([[reach * 5, -70], [reach * 20, -64], [reach * 33, -70]], [6, 5, 3]), "#ffffff"), f(P.ellipse(0, -84, 6, 7.4, 9), "#f7ece6"), f([[-7, -78], [-8, -90], [0, -95], [7, -91], [8, -78], [11, -62], [5, -66], [5, -88], [-3, -89], [-5, -66], [-11, -60]], hair), many([box(-1.6 + reach, -81.4, 3.2, 1.3)], "#e0202c"),
), x, y, { scale: h / 100 });
const night = () => group(
  // The whole clearing under the pass, by night, and no wheel on the road but theirs.
  f([[842, 392], [838, 334], [900, 324], [960, 314], [1012, 296], [1060, 308], [1078, 330], [1062, 372], [1004, 392], [952, 428], [934, 506], [872, 500], [846, 448]], "#1b2b40"), f([[850, 420], [886, 396], [946, 396], [950, 440], [932, 496], [874, 492], [850, 456]], "#2b4059"),
  firs([[866, 344], [930, 326], [984, 310]], 26, { seed: 31, gap: 0.5, tint: "#0a121c" }), flat(P.limb(K.smooth(WAYS.byRoad.slice(0, 8), 5), [2.4, 3, 3.4, 3.6, 4, 4, 3.8, 3.6]), "#6f8aa5"), ring(904, 452, 1.16),
  horse({ x: 962, y: 408, scale: 0.29, gait: "stand", tint: "#4a3a32", glint: "#7f6a5a", flip: true }), horse({ x: 938, y: 416, scale: 0.3, gait: "stand", tint: "#2b2830", glint: "#5a5666", flip: true }),
  white(850, 446, 52, "#15121a", 1), white(868, 420, 49, "#d8a64e", 1), white(964, 452, 52, "#15121a", -1),
  C.person("mina", { fine: false, state: "furs", x: 892, y: 457, scale: 0.5, pose: "sit", light: "fire", from: [0.5, 0.4] }), C.person("vanhelsing", { fine: false, state: "furs", x: 925, y: 459, scale: 0.5, flip: true, pose: "greet", light: "fire", from: [-0.5, 0.4] }),
  glow(P.circle(910, 484, 36, 14), "#ff9a3c"), glow(P.circle(910, 484, 21, 12), "#ffb457"), f(P.flame(910, 494, 16, 25, 2), "#ff8f2e"), f(P.flame(910, 493, 8.6, 15, 1), "#fff0b8"), line([[895, 495], [925, 491]], 3.2, "#2b1a14", [1, 1]), line([[897, 490], [923, 496]], 3.2, "#2b1a14", [1, 1]),
);
// At dawn on 5 November the wagon dashes away from the river (Ch. 27).
const dawn = () => group(
  f([[948, 700], [958, 652], [986, 616], [1040, 606], [1086, 622], [1098, 664], [1092, 694], [1040, 704]], "#5d7894"), f([[966, 690], [984, 654], [1050, 648], [1090, 672], [1060, 694]], "#7891ab"),
  rider("szgany", { x: 1006, y: 632, scale: 0.27, flip: true, gait: "long", tint: "#241d22", glint: "#5c4844", rim: "#ffd2a8" }), horse({ x: 980, y: 656, scale: 0.29, flip: true, gait: "long", tint: "#2a2228", glint: "#64505a", harness: true }), horse({ x: 974, y: 661, scale: 0.3, flip: true, gait: "land", tint: "#4d3429", glint: "#93684c", harness: true }), wagon({ x: 1042, y: 666, scale: 0.34, flip: true, load: chest(-14, -42, 98, 66, { edge: "#ffd9bd" }) }), rider("szgany2", { x: 1006, y: 690, scale: 0.29, flip: true, gait: "short", tint: "#38281f", glint: "#785641" }),
);
// The chapel on 5 November, seen through the wall: three tombs, and one great one (Ch. 27).
const chapel = () => {
  const tomb = (x, y, w, h, lid = "#b9c8d6") => group(flat(box(x - w / 2, y - h, w, h), "#71869b"), flat(box(x - w / 2 - 1.6, y - h - 2.6, w + 3.2, 4), lid), flat(box(x + w * 0.16, y - h + 1.4, w * 0.34, h - 1.4), "#4c6076"));
  return group(
    flat([[676, 222], [676, 166], [690, 146], [718, 134], [752, 134], [780, 146], [794, 166], [794, 222]], "#7d8d9e"), flat([[680, 222], [680, 167], [693, 149], [719, 138], [751, 138], [777, 149], [790, 167], [790, 222]], "#1f2f43"), many([[[704, 200], [704, 168], [711, 158], [718, 168], [718, 200]], [[752, 200], [752, 168], [759, 158], [766, 168], [766, 200]]], "#2f455e"), flat(box(680, 206, 110, 16), "#3d536b"),
    tomb(700, 214, 18, 9), tomb(766, 210, 26, 13, "#dfe8ef"), tomb(706, 221, 20, 10), tomb(782, 221, 14, 9), glow(P.circle(736, 200, 30, 12), "#ffc36a"), C.person("vanhelsing", { fine: false, state: "furs", x: 736, y: 221, scale: 0.44, light: "lamp", pose: "greet", hold: [null, "candle"] }),
  );
};
// The night train to Veresti, along the plain.
const rail = () => group(train({ x: 1350, y: 694, scale: 0.24, flip: true }));

function tours() {
  const pale = "#ffe2a8", up = [...WAYS.sereth, ...WAYS.bistritza.slice(1)], toBox = [...WAYS.wagon], round = [...WAYS.carriage, ...WAYS.byRoad.slice(1, 8)];
  return group(
    belongs([RIDE, FIRST], road(WAYS.coach, pale, { step: 11, r: 1.7 }), road([...WAYS.over, ...WAYS.byRoad.slice(1)], pale, { step: 11, r: 1.7 })),
    belongs(["dr-map-first-ride/ev-crucifix-bistritz", "first-ride/bistritz"], crucifix()),
    belongs(["dr-map-first-ride/ev-blue-flames", "first-ride/by-road"], wolves()),
    belongs(["dr-map-first-ride/ev-castle-door", "first-ride/castle"], door()),
    belongs([WEEK, CARRIAGE], road(WAYS.rail, pale, { step: 12 }), road(round, pale, { step: 11, r: 1.7 })), belongs(CARRIAGE, road(LEG.down, pale, { step: 11, r: 1.7 })),
    belongs([WEEK, BOX, LAUNCH], road(up, pale, { step: 11, r: 1.7 })), belongs([WEEK, BOX], road(toBox, pale, { step: 11, r: 1.7 })), belongs(LAUNCH, road(LEG.north, pale, { step: 11, r: 1.7 })), belongs([WEEK, RIDERS], road(WAYS.bank, pale, { step: 11, r: 1.7 })), belongs(RIDERS, road(LEG.behind, pale, { step: 12, r: 1.7 })),
    belongs(["dr-map-last-week/ev-rapids", "the-launch/rapids", "the-box/rapids"], rapids()),
    belongs(["dr-map-last-week/ev-ring-in-snow", "the-carriage/ring"], night()),
    belongs(["dr-map-last-week/ev-pass-sunrise", "the-carriage/pass"], carriage({ x: 1096, y: 334, scale: 0.22, flip: true })),
    belongs(["dr-map-last-week/ev-three-prongs", "dr-map-last-week/ev-veresti-carriage", "the-carriage/galatz", "the-carriage/veresti"], rail()),
    belongs(["dr-map-last-week/ev-szgany-dawn", "the-box/landing", "the-riders/dawn"], dawn()),
    belongs("dr-map-last-week/ev-chapel-tombs", chapel()),
  );
}

module.exports = { tours, road, WEEK, RIDE, BOX, LAUNCH, RIDERS, CARRIAGE, FIRST };
