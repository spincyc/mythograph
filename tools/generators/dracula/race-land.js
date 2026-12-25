// The land of "The Race for the Sunset", as from a height east of the castle: May in the west, at the
// left behind the mountains, November in the east, at the right, and the hollow between them.
// The land about the castle is drawn far larger than the rest, and the east is bent round to the right.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, many, kept } = require("./castle-stone");
const { FOOT, peak, firs } = require("./race-ground");
const { group, times, dice } = K;
const { lerp } = P;

// ---- the west: Transylvania in May ----
// Fruit trees: "everywhere a bewildering mass of fruit blossom, apple, plum, pear, cherry" (Ch. 1).
function blossom(points, r, seed) {
  const rnd = dice(seed), at = points.map(([x, y]) => [x + rnd(-1.5, 1.5), y + rnd(-1, 1), r * rnd(0.75, 1.25)]), puff = (x, y, q) => times(6, (i) => { const a = (i * Math.PI) / 3 + 0.4, k = i % 2 ? 1.12 : 0.9; return [x + Math.cos(a) * q * 1.15 * k, y + Math.sin(a) * q * k]; });
  return group(many(at.map(([x, y, q]) => [[x - 0.7, y + q * 1.8], [x + 0.7, y + q * 1.8], [x + 0.5, y], [x - 0.5, y]]), "#1d1b20"), many(at.map(([x, y, q]) => puff(x, y, q)), "#b98f9d"), many(at.map(([x, y, q]) => puff(x + q * 0.2, y - q * 0.2, q * 0.76)), "#ffeef0"));
}
const row = (a, b, n) => times(n, (i) => lerp(a, b, n > 1 ? i / (n - 1) : 0));
function west() {
  return group(
    // Far ranges under the red sky.
    flat([[-10, 340], [24, 316], [52, 324], [84, 302], [120, 322], [150, 308], [176, 316], [212, 290], [250, 314], [286, 298], [318, 310], [356, 296], [392, 312], [420, 304], [452, 314], [486, 298], [522, 312], [560, 300], [600, 316], [860, 330], [900, 340], [900, 470], [-10, 470]], "#5a1f2a"),
    flat([[-10, 356], [40, 334], [74, 344], [112, 326], [156, 342], [196, 330], [244, 346], [290, 326], [338, 342], [388, 328], [436, 344], [480, 330], [530, 344], [580, 332], [900, 350], [900, 480], [-10, 480]], "#3a2230"),
    // "a green sloping land full of forests and woods, with here and there steep hills" (Ch. 1).
    f([[-10, 374], [80, 358], [170, 366], [270, 352], [360, 358], [440, 352], [580, 362], [580, 560], [-10, 700]], "#33463e"), firs([[-6, 374], [60, 362]], 13, { seed: 51, tint: "#1c2b29", gap: 0.5 }), firs([[170, 368], [250, 356], [300, 354]], 13, { seed: 52, tint: "#1c2b29", gap: 0.5 }),
    f([[-10, 424], [70, 400], [160, 412], [240, 388], [330, 396], [440, 380], [560, 390], [560, 560], [-10, 700]], "#425b48"), flat([[300, 398], [360, 391], [372, 402], [306, 410]], "#577253"), flat([[196, 402], [232, 392], [226, 408], [192, 414]], "#577253"),
    f([[-10, 482], [60, 450], [150, 462], [230, 432], [320, 440], [400, 414], [400, 560], [-10, 700]], "#4f6c50"), flat([[-10, 486], [36, 462], [56, 474], [-10, 506]], "#658359"), flat([[160, 464], [206, 446], [226, 460], [176, 480]], "#658359"),
    f([[-10, 548], [70, 514], [150, 520], [240, 484], [330, 480], [330, 600], [-10, 720]], "#3e5945"), flat([[4, 546], [58, 522], [84, 536], [26, 566]], "#53704e"),
  );
}
const orchards = () => group(blossom([...row([250, 392], [286, 390], 3), ...row([312, 402], [352, 394], 4), ...row([392, 392], [470, 384], 5), [22, 428], [30, 420]], 3.6, 3), blossom([...row([10, 452], [84, 450], 7), ...row([20, 464], [72, 466], 5), ...row([190, 440], [206, 430], 2)], 4.4, 4), blossom([...row([12, 484], [62, 486], 4), ...row([170, 476], [196, 464], 3)], 5.2, 5), blossom([...row([10, 566], [70, 560], 5), ...row([16, 584], [48, 580], 3)], 6.4, 6));

// ---- the north and the pass ----
const DUSK = ["#4a2b36", "#7a3f42", "#a9584c", "#d57f62"];
function north() {
  const o = { sun: "left", rows: 4, much: 7, warm: DUSK, bright: "#f2a27e", w: 1.2, strip: 0.3 };
  return group(
    peak([1262, 176], [1150, 330], [1392, 330], [1270, 340], { ...o, seed: 64 }), peak([1356, 214], [1290, 336], [1450, 336], [1366, 340], { ...o, seed: 71 }),
    peak([1156, 146], [1056, 320], [1256, 326], [1174, 336], { ...o, rows: 5, seed: 67 }), peak([1214, 236], [1140, 338], [1310, 338], [1222, 344], { ...o, seed: 75 }),
    peak([918, 188], [852, 340], [1002, 336], [926, 344], { ...o, rows: 5, seed: 61 }),
    // The saddle of the pass.
    f([[948, 346], [968, 304], [996, 284], [1030, 282], [1062, 300], [1092, 346]], "#26374c"), f([[974, 299], [997, 284], [1030, 282.6], [1056, 296], [1032, 293], [1004, 294]], "#a9bccd"),
  );
}
// The land under the pass, "fine, powdery snow" over the by-road (Ch. 1), drawn large.
const clearing = () => group(f([[842, 470], [836, 330], [900, 322], [960, 312], [1030, 304], [1076, 330], [1060, 372], [1000, 392], [940, 420], [930, 500]], "#6f8aa5"), f([[846, 392], [900, 366], [980, 350], [1052, 346], [1040, 374], [1000, 392], [940, 420], [930, 500], [850, 480]], "#8ba4bc"), f([[850, 440], [890, 410], [934, 424], [930, 500], [852, 480]], "#9db4c9"));
// ---- the east: Bukovina and Moldavia in November ----
// Points of the two rivers, each with the width of the water there.
const BISTRITZA = [[1212, 368, 2], [1186, 386, 3], [1190, 404, 3], [1158, 422, 4], [1146, 446, 5], [1098, 456, 5], [1104, 486, 6], [1144, 500, 6], [1140, 532, 7], [1096, 548, 8], [1080, 576, 8], [1112, 598, 9], [1104, 630, 10], [1056, 648, 12], [1028, 674, 14], [1040, 704, 17], [1084, 722, 20], [1128, 716, 21], [1172, 728, 22], [1210, 756, 23], [1238, 780, 25]];
const SERETH = [[1420, 426, 3], [1384, 446, 4], [1398, 476, 4], [1364, 506, 5], [1336, 536, 6], [1346, 572, 7], [1312, 600, 9], [1322, 638, 11], [1290, 668, 13], [1296, 704, 16], [1264, 734, 20], [1238, 780, 30], [1240, 824, 44], [1234, 868, 62], [1256, 916, 74], [1318, 975, 88]];
const river = (points, dark = "#070b12", edge = "#9db3c7") => {
  const s = K.smooth(points.map(([x, y]) => [x, y]), 4), w = s.map((_, i) => { const t = (i / (s.length - 1)) * (points.length - 1), n = Math.min(points.length - 2, Math.floor(t)); return points[n][2] + (points[n + 1][2] - points[n][2]) * (t - n); });
  return group(flat(P.limb(s, w.map((v) => v + 3 + v * 0.12)), edge), flat(P.limb(s.map(([x, y]) => [x, y + 0.6]), w), dark), P.strokes(times(Math.floor(s.length / 5), (i) => { const p = s[i * 5 + 2], k = w[i * 5 + 2], q = ((i * 7) % 5) / 5 - 0.4; return [[p[0] - k * 0.36, p[1] + q * k * 0.4], [p[0] + k * 0.4, p[1] + q * k * 0.4 + 0.4]]; }), 1, "#5b7690"));
};
const hill = (points, tint, crest) => group(f([...points, [1412, 980], [points[0][0], 980]], tint), crest && line(points, 1.4, crest, [0.3, 0.3]));
function east() {
  return group(
    hill([[860, 334], [960, 318], [1080, 326], [1210, 316], [1412, 330]], "#1d2c40"), firs([[880, 336], [960, 324], [1080, 332], [1210, 324], [1400, 336]], 17, { seed: 3, gap: 0.5, tint: "#0f1826" }),
    hill([[930, 384], [1040, 350], [1160, 366], [1290, 344], [1412, 362]], "#2b3e57", "#6d86a0"), firs([[1180, 372], [1250, 356], [1320, 354], [1404, 366]], 15, { seed: 5, tint: "#132032" }),
    hill([[950, 456], [1060, 420], [1180, 446], [1300, 412], [1412, 430]], "#364d69", "#7d96b0"), firs([[1176, 452], [1214, 444]], 17, { seed: 6, tint: "#182840" }), firs([[1000, 446], [1060, 426], [1090, 432]], 17, { seed: 7, tint: "#182840" }),
    hill([[960, 552], [1070, 512], [1200, 540], [1310, 500], [1412, 518]], "#425b7a", "#8ba4bc"), firs([[1230, 536], [1270, 522], [1318, 504]], 20, { seed: 8, tint: "#1d3049" }), firs([[1378, 520], [1412, 524]], 20, { seed: 9, tint: "#1d3049" }),
    hill([[900, 664], [1030, 618], [1170, 642], [1290, 600], [1412, 620]], "#4e6a89", "#9bb2c8"), firs([[1190, 640], [1262, 616]], 22, { seed: 10, tint: "#233953" }), firs([[1346, 612], [1412, 626]], 22, { seed: 12, tint: "#233953" }),
    hill([[900, 800], [1000, 768], [1130, 782], [1260, 736], [1412, 752]], "#4f6b89", "#a5bbcf"), firs([[1010, 772], [1050, 768]], 22, { seed: 13, tint: "#2a425e" }),
    hill([[900, 906], [1040, 878], [1170, 884], [1290, 846], [1412, 846]], "#4a6481", "#a9bed1"),
    river(SERETH), river(BISTRITZA),
  );
}
// ---- the hollow ----
const FLOOR = [[324, 446], [400, 436], [520, 440], [700, 452], [900, 446], [972, 500], [1010, 600], [990, 700], [1010, 790], [960, 980], [180, 980], [150, 800], [180, 680], [200, 590], [250, 500]];
// The light comes through the gap between the mountain and the castle rock. Its right side is the edge
// of the shadow that the rock throws, and its left side the edge of the shadow of the mountains.
const EDGE = (y) => 548 + ((y - 452) * 116) / 156, BEAM = [[391, 424], [527, 424], [EDGE(990), 990], [308, 990]];
// Snow that the wind has cut: a thin crest, lit, with its shadow under it.
const ridges = (list, hi, lo) => [P.strokes([], 1), ...list.map(([x, y, w, k]) => { const p = [[x, y], [x + w * 0.3, y - k], [x + w * 0.62, y + k * 0.4], [x + w, y - k * 0.3]]; return group(P.pen(p.map(([a, b]) => [a + 3, b + 2.2]), 3, { tint: lo }), P.pen(p, 1.7, { tint: hi })); })];
function hollow() {
  const { floor, beam } = snowfield();
  return group(floor, beam);
}
function snowfield() {
  const ray = (x0, x1) => { const to = (x) => [x, 990], q = (x) => [FOOT[0] + (x - FOOT[0]) * 0.19, 428]; return [q(x0), q(x1), to(x1), to(x0)]; };
  const blue = group(f(FLOOR, "#5b7591"), flat([[404, 440], [330, 452], [270, 580], [210, 680], [150, 800], [180, 980], [310, 980]], "#4a637f"), flat([[330, 600], [240, 640], [190, 730], [240, 760], [336, 700]], "#567089"), flat([[900, 446], [972, 500], [1010, 600], [900, 560], [760, 470]], "#4b647f"), flat([[560, 470], [700, 452], [820, 470], [900, 560], [740, 540]], "#526b87"), flat([[700, 640], [860, 596], [1006, 640], [990, 700], [880, 690]], "#6a86a2"), flat([[790, 760], [900, 706], [990, 716], [1010, 790], [960, 980], [900, 900]], "#7690ab"),
    ridges([[610, 512, 90, 3], [760, 508, 120, -3], [840, 556, 110, 4], [700, 570, 90, 3], [900, 690, 80, -3], [850, 724, 100, 3]], "#93abc2", "#435b76"));
  const warm = kept(group(flat([[90, 420], [1010, 420], [1010, 990], [90, 990]], "#f7a87f"),
    flat(ray(120, 210), "#ee946f"), flat(ray(330, 450), "#fcb891"), flat(ray(560, 640), "#fcb891"), flat(ray(760, 830), "#f09b77"),
    flat([[330, 420], [560, 420], [600, 470], [470, 496], [300, 478]], "#ff9256"), flat([[280, 478], [470, 496], [620, 470], [650, 520], [430, 556], [250, 530]], "#fc9c66"),
    ridges([[372, 520, 100, 3], [400, 566, 100, -4], [560, 590, 90, 3], [360, 646, 60, 3], [560, 742, 130, -4], [590, 540, 60, 2]], "#ffe0c2", "#d97c61")), BEAM);
  // Firs on the lip of the snow, against the sun, with shadows that run down to us.
  const lip = [[392, 432], [404, 428], [415, 433], [458, 430], [470, 433], [506, 432]].map(([x, y], i) => [x, y, [32, 42, 27, 38, 26, 31][i]]);
  const long = many(lip.map(([x, y, h]) => { const k = 2.2 + h * 0.055, p = [FOOT[0] + (x - FOOT[0]) * k, FOOT[1] + (y - FOOT[1]) * k]; return [[x - h * 0.2, y], [x + h * 0.2, y], [p[0] + 1, p[1]], [p[0] - 1, p[1]]]; }), "#e5815e");
  return { floor: blue, beam: group(warm, kept(long, BEAM), line([[391, 424], [308, 990]], 1.2, "#ffd9ba", [1, 0.5]), f([[372, 446], [388, 430], [430, 436], [470, 430], [534, 440], [530, 426], [480, 418], [430, 424], [390, 416], [360, 432]], "#2c2029"), many(lip.map(([x, y, h]) => [[x, y - h], [x + h * 0.24, y + 1], [x - h * 0.24, y + 1]]), "#1a141d"), line([[527, 424], [EDGE(990), 990]], 1.4, "#ffe0c6", [1, 0.6])) };
}
// ---- the horseshoe ----
function arms() {
  const l = { sun: "right" }, r = { sun: "left", warm: DUSK, bright: "#f0a07c", w: 1.2 };
  return group(
    // Left, from the gap down to us. The sun is behind them.
    peak([318, 332], [212, 486], [404, 456], [330, 486], { ...l, seed: 81, rows: 5, much: 8 }),
    peak([238, 424], [120, 610], [334, 548], [254, 590], { ...l, seed: 84, rows: 5, much: 9 }), peak([172, 486], [60, 660], [248, 650], [188, 664], { ...l, seed: 85, rows: 5, much: 9 }),
    peak([108, 546], [-60, 780], [262, 706], [144, 756], { ...l, seed: 88, rows: 6, much: 12 }),
    peak([22, 622], [-160, 880], [200, 850], [62, 900], { ...l, seed: 92, rows: 6, much: 14 }),
    // Right, between the hollow and the river: in the shadow of the castle, but for the tops.
    peak([988, 384], [922, 506], [1066, 500], [992, 514], { ...r, seed: 101, rows: 4, much: 7 }), peak([1030, 446], [944, 600], [1092, 590], [1036, 612], { ...r, seed: 105, rows: 5, much: 9 }),
    peak([1006, 556], [938, 682], [1056, 664], [1006, 694], { ...r, seed: 109, rows: 4, much: 8 }),
    // Firs at their feet.
    firs([[908, 508], [960, 516]], 20, { seed: 114, gap: 0.5, tint: "#0f1928" }), firs([[1048, 500], [1080, 512]], 20, { seed: 115, gap: 0.5, tint: "#0f1928" }), firs([[958, 612], [1000, 616]], 22, { seed: 116, gap: 0.5, tint: "#0f1928" }), firs([[930, 684], [1000, 700]], 24, { seed: 117, gap: 0.5, tint: "#0f1928" }),
    firs([[216, 494], [262, 500]], 20, { seed: 118, gap: 0.5, tint: "#0f1928" }), firs([[352, 478], [392, 468]], 22, { seed: 119, gap: 0.5, tint: "#0f1928" }), firs([[262, 596], [306, 590]], 22, { seed: 120, gap: 0.5, tint: "#0f1928" }), firs([[120, 664], [196, 672]], 26, { seed: 121, gap: 0.5, tint: "#0f1928" }),
  );
}

module.exports = { clearing, west, orchards, north, east, hollow, snowfield, arms, EDGE, BISTRITZA, SERETH, FLOOR, BEAM, blossom, river };
