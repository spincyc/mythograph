// Towns, roads, tracks and small lights for "The Race for the Sunset".
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast-light");
const { f, flat, line, many, glow } = require("./castle-stone");
const { firs, FOOT } = require("./race-ground");
const { lamp, box } = require("./race-wheels");
const { group, times, dice } = K;
const { along } = P;

// ---- towns ----
// A few houses under a church tower. houses: [x, width, height] from the middle of the town; lit: how
// many of the windows have light. snow: white roofs.
function town(x, y, houses, { spire, wall = "#b9a58c", roof = "#5b3c34", side = "#7d6a5a", snow = false, k = 1, gold = "#ffcf78", kind = "point" } = {}) {
  const at = (p) => p.map(([a, b]) => [x + a * k, y + b * k]), H = houses.map(([a, w, h, d = 0]) => ({ a, w, h, d }));
  const S = spire && spire.map(([a, h, w = 9]) => ({ a, h, w })), tops = snow ? "#dfe8ef" : roof;
  return group(
    S && many(S.map(({ a, h, w }) => at(box(a - w / 2, -h, w, h))), wall), S && many(S.map(({ a, h, w }) => at(box(a, -h, w / 2, h))), side), S && many(S.map(({ a, h, w }) => at(kind === "onion" ? [[a - w * 0.6, -h], [a - w * 0.72, -h - w * 0.5], [a - w * 0.3, -h - w * 1.1], [a, -h - w * 2.3], [a + w * 0.3, -h - w * 1.1], [a + w * 0.72, -h - w * 0.5], [a + w * 0.6, -h]] : [[a - w * 0.66, -h], [a, -h - w * 2.5], [a + w * 0.66, -h]])), roof),
    many(H.map(({ a, w, h, d }) => at(box(a - w / 2, d - h, w, h))), wall), many(H.map(({ a, w, h, d }) => at(box(a + w * 0.1, d - h, w * 0.4, h))), side),
    many(H.map(({ a, w, h, d }) => at([[a - w * 0.6, d - h], [a - w * 0.34, d - h - w * 0.52], [a + w * 0.36, d - h - w * 0.52], [a + w * 0.6, d - h]])), tops),
    many([...H.flatMap(({ a, w, h, d }) => [at(box(a - w * 0.34, d - h * 0.72, w * 0.18, h * 0.4)), at(box(a + w * 0.2, d - h * 0.72, w * 0.18, h * 0.4))]), ...(S || []).map(({ a, h, w }) => at(box(a - w * 0.2, -h * 0.86, w * 0.4, h * 0.16)))], gold),
  );
}
const spring = () => group(
    // Klausenburgh, Bistritz and the hamlets of Borgo Prund, in May.
    town(58, 416, [[-28, 14, 9], [-13, 13, 11], [3, 15, 9, 1], [19, 13, 11], [33, 14, 8], [-20, 13, 7, 6], [12, 14, 8, 6], [27, 12, 7, 6]], { spire: [[-4, 34, 8], [24, 25, 6]], k: 1 }),
    town(140, 456, [[-22, 14, 10], [-7, 13, 9], [9, 15, 11], [24, 13, 8], [-14, 13, 8, 6], [3, 14, 8, 7], [19, 12, 7, 6]], { spire: [[1, 46, 9]], k: 1 }),
    town(226, 406, [[-15, 11, 7], [-2, 11, 8], [12, 11, 7], [5, 10, 6, 5]], { spire: [[4, 21, 6]], k: 1 }),
);
const winter = () => group(
    // Veresti, Fundu, Strasba and Galatz, in November.
    town(1330, 452, [[-24, 26, 11], [2, 13, 9], [16, 12, 8]], { spire: null, snow: true, k: 1, wall: "#8795a5", side: "#5f7186" }),
    town(1322, 778, [[-10, 13, 9], [4, 13, 8], [18, 12, 9], [-2, 12, 7, 6]], { spire: [[8, 22, 7]], kind: "onion", snow: true, wall: "#8795a5", side: "#5f7186", k: 1.05, roof: "#26364a" }),
    town(1120, 670, [[-12, 12, 8], [1, 12, 8], [-5, 11, 7, 6]], { snow: true, wall: "#7f8d9d", side: "#566880", k: 1 }),
    town(1346, 918, [[-40, 15, 12], [-24, 16, 15], [-7, 16, 12], [10, 17, 16], [28, 16, 13], [-32, 15, 10, 9], [-14, 16, 11, 9], [3, 15, 10, 9], [20, 16, 11, 9]], { spire: [[-14, 28, 9], [22, 22, 8]], kind: "onion", snow: true, wall: "#93a0ae", side: "#67788b", roof: "#26364a", k: 1.1 }),
);
// ---- roads and tracks ----
const road = (points, w, tint, edge) => group(edge && flat(P.limb(K.smooth(points, 5), Array.isArray(w) ? w.map((v) => v + 1.6) : w + 1.6), edge), flat(P.limb(K.smooth(points, 5), w), tint));
// The marks of a party in the snow: two ruts for a wagon, or hoofs. a is how deep and near they are.
const ruts = (points, gap, tint, w = 1.6) => { const s = K.smooth(points, 5); return group([-1, 1].map((q) => P.pen(P.limb(s, gap).slice(...(q < 0 ? [0, s.length] : [s.length])), w, { tint, press: [1, 1], curved: false }))); };
function hoofs(points, { gap = 8, r = 1.7, tint = "#34495f", wide = 5, seed = 4 } = {}) {
  const rnd = dice(seed), s = K.smooth(points, 5), n = Math.floor(s.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0) / gap);
  return many(times(n, (i) => { const { at: [x, y], dir: [u, v] } = along(s, (i + 0.5) / n), k = (i % 2 ? 1 : -1) * wide * rnd(0.3, 1), q = r * rnd(0.8, 1.2) * (0.7 + ((y - 440) / 400) * 0.7); return P.diamond(x - v * k, y + u * k * 0.6, q * 1.6, q); }), tint);
}

// Every way on the sheet, in the direction in which it was travelled.
const WAYS = {
  // May: over Bistritz and Borgo Prund, and behind the castle rock to the pass.
  coach: [[58, 420], [96, 440], [140, 460], [190, 440], [214, 416], [240, 408], [310, 398], [380, 388], [470, 376], [560, 372]],
  over: [[850, 340], [900, 322], [950, 310], [984, 294], [1012, 288]],
  byRoad: [[1012, 290], [1034, 304], [1044, 332], [1024, 358], [970, 366], [916, 370], [890, 392], [880, 424], [862, 404], [858, 370], [846, 340], [852, 306], [838, 280], [834, 246]],
  carriage: [[1318, 454], [1268, 438], [1210, 434], [1158, 424], [1122, 392], [1084, 344], [1046, 306], [1012, 289]],
  rail: [[1346, 900], [1376, 880], [1384, 830], [1384, 740], [1372, 704], [1340, 692], [1324, 674], [1336, 648], [1370, 616], [1382, 570], [1378, 510], [1362, 452]],
  sereth: [[1300, 906], [1262, 930], [1246, 900], [1228, 866], [1240, 824], [1238, 784]],
  bistritza: [[1238, 784], [1210, 756], [1172, 728], [1128, 716], [1084, 722], [1044, 706], [1030, 690]],
  bank: [[1300, 906], [1216, 916], [1196, 874], [1150, 866], [1080, 872], [1012, 868], [986, 834], [980, 780], [984, 742]],
  // November: from the river into the hollow, and up to the castle.
  wagon: [[1024, 690], [980, 702], [930, 716], [880, 724], [820, 720], [760, 706]],
  ahead: [[590, 690], [560, 660], [580, 622], [640, 590], [716, 566], [790, 540], [846, 500], [872, 462], [880, 424]],
  south: [[1024, 742], [940, 752], [860, 752], [740, 750], [620, 752], [480, 752], [350, 750], [290, 752], [222, 744], [192, 710], [218, 668], [308, 646]],
  north: [[1090, 600], [1050, 574], [1004, 560], [954, 558], [898, 556], [792, 562]],
};
function roads() {
  return group(
    road(WAYS.coach, [3.4, 3.8, 4.6, 4.4, 4, 3.8, 3.4, 3, 2.6, 2.2], "#c4a884", "#2f3b34"), road(WAYS.over, 2.6, "#8fa3b8"), road(WAYS.carriage, [4.4, 4, 3.6, 3.4, 3, 2.8, 2.6, 2.6], "#a9bccd", "#22334a"), road(WAYS.byRoad, [2.6, 3, 3.6, 4, 4.4, 4.4, 4.2, 4, 3.6, 3.2, 2.8, 2.6, 2.4, 2.2], "#9db1c5", "#1c2a3d"),
  );
}
function tracks() {
  const cold = "#34495f", warm = "#b06a58";
  return group(ruts(WAYS.wagon, 13, cold, 2), hoofs(WAYS.wagon, { gap: 6, wide: 14, seed: 6 }), ruts(WAYS.ahead.slice(3), 9, cold, 1.3), ruts(WAYS.ahead.slice(0, 4), 12, warm, 1.5), hoofs(WAYS.south.slice(0, 4), { seed: 8 }), hoofs(WAYS.south.slice(4, 7), { seed: 9, tint: warm }), hoofs(WAYS.south.slice(6), { seed: 10 }), hoofs(WAYS.north, { seed: 11 }));
}
// The faint blue flames beside the by-road (Ch. 1).
// The ring in the snow: crumbs of the Wafer, "broken fine", and the place where the fire was.
const ring = (x, y, k = 1) => group(f(P.ellipse(x, y, 42 * k, 15 * k, 20), "#98afc5"), many(times(34, (i) => { const a = (i / 34) * Math.PI * 2 + (i % 3) * 0.05; return P.diamond(x + Math.cos(a) * (39 + (i % 2) * 2) * k, y + Math.sin(a) * (13.6 + (i % 2)) * k, 1.5 * k, 1 * k); }), "#f4f8fb"));
const blueFlame = (x, y, h) => group(glow(P.circle(x, y - h * 0.5, h * 1.5, 12), "#5ea8ff"), glow(P.circle(x, y - h * 0.5, h * 0.95, 12), "#7cc0ff"), f(P.flame(x, y, h * 0.62, h * 1.3, 1.5), "#4c9dff"), f(P.flame(x, y, h * 0.32, h * 0.8, 1), "#d9f0ff"));

module.exports = { ring, spring, winter, roads, tracks, WAYS, blueFlame, road, ruts, hoofs, town };
