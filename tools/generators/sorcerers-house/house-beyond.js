// The three openings of the Black House and what lies behind each of them: Goldwurm's
// needle in a very small window, the old forest, and the road to the ridge under a crimson sun. Here all is colour.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { BEYOND, mix, cut, opalEdge, folk } = require("./common");
const { flat, bars } = require("./house-walls");
const { group, place, times, dice } = K;
const { facet, pen, strokes, limb, glow } = P;

// Keeps a line of points inside the box of an opening.
const within = (pts, [x0, y0, x1, y1]) => pts.map(([x, y]) => [Math.max(x0, Math.min(x1, x)), Math.max(y0, Math.min(y1, y))]);

// ---- the attic window: very small and rather dirty, with a crank, and miles in it (p. 73) ----
const SPIRE = [[1244, 219], [1280, 217], [1280, 260], [1244, 262]];
const DORMER = [[1228, 276], [1228, 214], [1262, 194], [1296, 212], [1296, 273]];
function spire() {
  const C = BEYOND.spire, rnd = dice(6), inside = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: cut(s.points, SPIRE) })).filter((s) => s.points.length > 2) });
  const crowns = (y, amp, step, tint) => { const n = Math.round(40 / step); return flat([...times(n * 2 + 1, (i) => [1242 + (40 * i) / (n * 2), y - (i % 2 ? amp * rnd(0.6, 1.2) : 0)]), [1282, 264], [1242, 264]], tint); };
  // Drawn a little large and set down small.
  return place(group(flat(DORMER, "#1b181f"), flat([[1228, 276], [1228, 214], [1262, 194], [1262, 198], [1232, 216], [1232, 276]], "#6d6570"), flat([[1262, 194], [1296, 212], [1296, 273], [1292, 273], [1292, 215], [1262, 198]], "#544d5b"),
    opalEdge(SPIRE, { w: 3, ray: 17, gap: 4.4, seed: 3, room: DORMER }),
    inside(group(flat(SPIRE, C.sky), facet([[1240, 236], [1252, 233], [1268, 235], [1284, 231], [1284, 264], [1240, 264]], C.low), facet([[1240, 243], [1250, 240], [1262, 242], [1284, 238], [1284, 264], [1240, 264]], C.far),
      // The hill, the needle thrust into it, and trees for miles.
      facet([[1246, 252], [1254, 245], [1261, 239.6], [1266, 239.6], [1273, 245], [1282, 252], [1282, 258], [1246, 258]], C.mid), flat([[1261.2, 241], [1262.6, 229], [1263.6, 221], [1264.6, 229], [1266, 241]], C.tower),
      crowns(252.6, 2, 3, C.mid), crowns(256, 2.6, 4, C.near), crowns(260.4, 2.8, 5, C.tower))),
    // Dirt in the corners, the bar between the panes, and the crank.
    flat([[1244, 219], [1251, 218.6], [1244, 227]], "#a9b8ad"), flat([[1280, 217], [1274, 217.4], [1280, 223]], "#a9b8ad"), flat([[1252.6, 218.5], [1254.4, 218.4], [1254.4, 261.4], [1252.6, 261.5]], "#e9dec6"), pen([[1276, 263.6], [1281, 268], [1288, 267]], 1.8, { tint: "#d3c5a6", press: [1, 0.8] }), facet(P.circle(1288.6, 266.4, 1.7), "#d3c5a6")), 1262 * 0.2, 246 * 0.2, { scale: 0.8 });
}

// ---- the bedroom window: huge old trees where the lawn should be ----
// The sill is as high as a woman's waist. Beside the great light runs a row of small ones, and the lowest stands open.
const FOREST = [[1174, 382], [1356, 371], [1356, 626], [1174, 614]];
const sash = () => group(flat([[1174, 411], [1356, 407], [1356, 410], [1174, 414]], "#e9dec6"), flat([[1215, 411], [1218.4, 411], [1218.4, 617], [1215, 616.8]], "#e9dec6"), [456, 500, 543, 585].map((y) => flat([[1174, y], [1216, y + 0.4], [1216, y + 3], [1174, y + 2.6]], "#e9dec6")));
const forestEdge = (room) => opalEdge(FOREST, { w: 6, ray: 24, gap: 8, seed: 9, room });
function forest() {
  const [ink, dark, deep, green, light, glade] = BEYOND.forest, rnd = dice(17), inside = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: cut(s.points, FOREST) })).filter((s) => s.points.length > 2) });
  const trunk = (x, w, tint, lean = 0, root = 600) => group(facet([[x - w * 1.9, root + 8], [x - w * 0.9, root - 8], [x - w * 0.5, root - 44], [x - w * 0.4 + lean * 0.5, 480], [x - w * 0.52 + lean, 340], [x + w * 0.52 + lean, 340], [x + w * 0.38 + lean * 0.5, 480], [x + w * 0.52, root - 40], [x + w * 0.96, root - 9], [x + w * 2, root + 7], [x + w * 0.9, root + 3], [x + w * 0.3, root - 6], [x - w * 0.3, root + 4], [x - w * 0.8, root]], tint),
    strokes(times(Math.round(w / 3), (i) => { const y = rnd(430, 560), u = rnd(-0.3, 0.3); return [[x + w * u + lean * 0.5, y], [x + w * (u + rnd(-0.1, 0.1)) + lean * 0.4, y + rnd(16, 34)]]; }), 2, mix(tint, ink, 0.5)));
  // Ferns as high as a man.
  const fern = (x, y, h, side, tint, n = 9) => { const spine = K.smooth([[x, y], [x + side * h * 0.12, y - h * 0.6], [x + side * h * 0.46, y - h * 0.98], [x + side * h * 0.86, y - h * 0.8]], 5); return group(pen(spine, 1.8, { tint, press: [1, 0.2], curved: false }), facet(P.joined(times(n, (i) => { const t = 0.14 + (i * 0.8) / n, { at: [a, b], dir: [u, v] } = P.along(spine, t), l = h * 0.4 * (1 - t * 0.76); return [-1, 1].map((s) => [[a - u * 2, b - v * 2], [a - v * s * l * 0.62 + u * l * 0.1, b + u * s * l * 0.62 + v * l * 0.1], [a - v * s * l + u * l * 0.5, b + u * s * l + v * l * 0.5 + 2], [a + u * 2.4, b + v * 2.4]]); }).flat()), tint, false)); };
  const glow1 = (x, y, w, h, tint) => facet(times(12, (i) => { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 0.84 : 1.08; return [x + Math.cos(a) * w * r * rnd(0.9, 1.1), y + Math.sin(a) * h * r * rnd(0.9, 1.1)]; }), tint);
  // Leaves in clumps, each with a ragged edge; the nearer ones are darker and hang lower.
  const clump = (x, y, r, tint) => facet(times(18, (i) => { const a = (i / 18) * Math.PI * 2 + 0.2, q = r * (i % 2 ? 0.72 : 1) * rnd(0.86, 1.14); return [x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * 0.86]; }), tint, false);
  const branch = (pts, w, tint) => pen(pts, w, { tint, press: [1, 0.2] });
  const stag = K.place(group(flat([[-16, -20], [-13, -23.4], [0, -23], [5, -26], [10, -35], [13, -39], [17, -38.6], [24, -33.4], [22, -31.4], [16.4, -32], [13.4, -24], [10.6, -16], [11.4, 0], [9.2, 0], [7.4, -14], [4.6, -14.6], [4, 0], [2, 0], [1, -14.6], [-8, -14.4], [-8.6, 0], [-10.8, 0], [-12, -13], [-14.4, -8], [-14, 0], [-16.2, 0], [-17, -10]], "#fbfbf0"), flat([[-16, -20], [-17, -10], [-8, -14.4], [4.6, -14.6], [10, -17], [-4, -18]], "#cfe6c4"), pen([[13, -38], [7, -45], [8, -54]], 1.8, { tint: "#fbfbf0", press: [1, 0.4] }), pen([[15, -39], [17, -48], [24, -53]], 1.8, { tint: "#fbfbf0", press: [1, 0.4] }), strokes([[[8, -47], [2, -50]], [[18, -48], [16, -55]]], 1.6, "#fbfbf0")), 1300, 575, { scale: 1.1 });
  return inside(group(flat(FOREST, mix(deep, green, 0.3)), glow1(1284, 486, 86, 128, green), glow1(1284, 492, 62, 104, mix(green, light, 0.6)), glow1(1286, 500, 42, 84, light), glow1(1288, 512, 24, 62, glade),
    trunk(1240, 11, mix(green, deep, 0.4), 2, 578), trunk(1326, 13, mix(green, deep, 0.5), -3, 580), trunk(1262, 7, mix(green, deep, 0.1), -2, 570),
    // Light that finds a way down.
    [[1300, 26, -46], [1330, 14, -40], [1262, 12, -52]].map(([x, w, d]) => glow([[x, 340], [x + w, 340], [x + w * 1.9 + d, 590], [x + d, 590]], glade)),
    facet([[1168, 580], [1220, 570], [1284, 573], [1362, 566], [1362, 630], [1168, 624]], green), facet([[1236, 572], [1284, 566], [1332, 569], [1356, 578], [1300, 588], [1248, 585]], light), stag,
branch([[1262, 470], [1278, 440], [1306, 424]], 5, mix(green, deep, 0.1)), branch([[1326, 486], [1306, 456], [1300, 430]], 6, mix(green, deep, 0.5)),
    [[1232, 404, 26], [1262, 412, 20], [1296, 402, 27], [1326, 416, 24], [1244, 436, 14], [1311, 440, 13]].map(([x, y, r]) => clump(x, y, r, mix(green, deep, 0.55))), [[1216, 398, 30], [1250, 388, 26], [1284, 390, 22], [1318, 392, 28], [1222, 428, 19], [1332, 430, 20]].map(([x, y, r]) => clump(x, y, r, deep)),
    trunk(1193, 24, dark, 5, 604), trunk(1349, 20, dark, -6, 606), branch([[1196, 500], [1216, 470], [1240, 460], [1252, 446]], 8, dark), branch([[1344, 474], [1328, 452], [1318, 446]], 7, dark), flat([[1170, 340], [1360, 340], [1360, 409], [1300, 407], [1240, 408], [1170, 410]], "#04211b"), [[1190, 392, 34], [1228, 396, 24], [1270, 394, 22], [1312, 395, 23], [1350, 394, 32], [1252, 446, 12], [1316, 444, 11], [1206, 424, 17], [1346, 428, 17]].map(([x, y, r]) => clump(x, y, r, y > 420 ? dark : "#04211b")),
    facet([[1168, 604], [1230, 596], [1300, 606], [1362, 598], [1362, 640], [1168, 630]], deep), fern(1349, 628, 62, -1, dark, 8), fern(1330, 626, 30, -1, ink, 6),
    // Moss, and eyes.
    strokes(times(9, (i) => { const x = 1184 + (i % 5) * 4.4, y = 420 + i * 15; return [[x, y], [x + 1, y + 16]]; }), 2.2, green), flat(P.joined([P.diamond(1341, 470, 2.3, 1.5), P.diamond(1349, 469.4, 2.3, 1.5)]), glade)));
}

// ---- the silk screen: its middle leaf stands open on another country ----
const ROAD = [[974, 482], [1088, 482], [1088, 662], [974, 652]];
function road() {
  const C = BEYOND.sunrise, area = [974, 482, 1088, 662], rnd = dice(23);
  const pine = (x, y, h, side) => { const t = [[x, y], [x + side * h * 0.1, y - h * 0.3], [x - side * h * 0.12, y - h * 0.58], [x + side * h * 0.2, y - h * 0.86]]; return group(facet(limb(K.smooth(t, 4), times(13, (i) => 3.4 - i * 0.2)), C.ridge), [[0.24, -0.9, 17], [-0.3, -0.64, 14], [0.4, -0.56, 11]].map(([a, b, w]) => facet([[x + side * a * h - w, y + b * h + 1], [x + side * a * h - w * 0.4, y + b * h - 4], [x + side * a * h + w * 0.5, y + b * h - 4.6], [x + side * a * h + w, y + b * h + 0.6], [x + side * a * h, y + b * h + 2.4]], C.ridge))); };
  const inside = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: cut(s.points, ROAD) })).filter((s) => s.points.length > 2) });
  return inside(group(flat(ROAD, C.sky), facet(within([[974, 520], [1030, 513], [1088, 521], [1088, 548], [974, 548]], area), C.mist),
    facet(P.circle(1023, 531, 21, 22), C.sun), strokes([[[1004, 519], [1034, 520]], [[1006, 540], [1046, 541]]], 2, C.mist),
    facet(within([[974, 544], [1036, 546], [1088, 543], [1088, 662], [974, 652]], area), C.sea), strokes(times(15, (i) => { const y = 548 + i * 3.4, x = 1040 + i * 1.6 + rnd(-8, 8), w = 26 - i * 0.8 + rnd(-5, 5); return [[x - w / 2, y], [x + w / 2, y]]; }), 1.6, C.mist), strokes(times(10, () => { const x = rnd(992, 1080), y = rnd(550, 584); return [[x, y], [Math.min(1086, x + rnd(8, 20)), y]]; }), 1, "#c9435a"),
    // The ridge, the pines bent by the wind and the one who waits up there.
    facet(within([[974, 566], [998, 556], [1016, 558], [1034, 572], [1052, 584], [1070, 594], [1088, 598], [1088, 662], [974, 652]], area), C.ridge), pine(1001, 560, 42, 1),
    K.place(folk("musashi", { arms: [[[10, -68], [15, -60]], [[-6, -62], [3, -54]]], hem: [-15, 16, 0], over: group(pen([[-13, -44], [24, -62]], 2.4, { tint: "#1c0c17", press: [1, 0.4] }), pen([[-16, -40], [17, -50]], 2.2, { tint: "#1c0c17", press: [1, 0.4] })) }), 1022, 565, { scale: 0.29 }),
    // Nothing is said of how the shrine looks. It is a broken outline on the farther shore.
    facet([[1046, 549], [1060, 543], [1072, 540], [1092, 538], [1092, 551], [1060, 552]], C.deep), bars([[[1069, 540], [1069, 534]], [[1069, 531], [1069, 525]], [[1083, 539], [1083, 533]], [[1083, 530], [1083, 525]], [[1064, 523], [1070, 519]], [[1073, 517], [1079, 517]], [[1082, 519], [1088, 523]], [[1072, 529], [1080, 529]]], 1.6, C.ridge),
    // Below it the drowned fields and the road between them, by night.
    facet(within([[974, 610], [1024, 602], [1062, 608], [1088, 604], [1088, 662], [974, 652]], area), C.field), strokes([[[988, 616], [1018, 612]], [[990, 625], [1014, 622]], [[989, 636], [1010, 634]], [[1052, 614], [1086, 612]], [[1058, 623], [1086, 622]], [[1062, 634], [1086, 634]]], 2.2, "#8d5a72"),
    facet(within([[1026, 662], [1024, 640], [1032, 624], [1026, 612], [1030, 600], [1034, 600], [1034, 612], [1042, 625], [1040, 642], [1052, 664]], area), "#6b4257"),
    [9, 5].map((r) => facet(P.circle(1035, 630, r, 10), r > 6 ? "#7a4a45" : "#ffd98a")), facet(limb([[1042, 638], [1043, 630], [1041, 624]], [7, 6, 4], { cap: true }), C.ridge)));
}
function screen() {
  const silk = "#cfc9ba", dim = "#a8a294", inkc = "#4b464c";
  const leaf = (x0, x1, y0, y1, y2, y3, tint) => group(flat([[x0 - 2, y0 - 3], [x1 + 2, y1 - 3], [x1 + 2, y2 + 4], [x0 - 2, y3 + 4]], "#1a171b"), flat([[x0, y0], [x1, y1], [x1, y2], [x0, y3]], tint));
  const hills = (x0, x1, y) => [[0, 30], [22, 14], [44, 0]].map(([d, h], i) => facet([[x0, y + d + 14], [x0 + (x1 - x0) * 0.3, y + d - h * 0.2], [x0 + (x1 - x0) * 0.62, y + d - h], [x1, y + d + 6], [x1, y + d + 24], [x0, y + d + 26]], mix(silk, inkc, 0.2 + i * 0.16)));
  return group(leaf(938, 972, 488, 478, 653, 647, dim), hills(939, 971, 528), leaf(1094, 1132, 476, 482, 668, 664, silk), hills(1095, 1131, 520),
    // One dragon runs over all the leaves.
    pen([[940, 604], [952, 584], [966, 606], [971, 622]], 6.4, { tint: inkc, press: [0.2, 1] }), pen([[1096, 622], [1108, 596], [1124, 604], [1114, 624], [1106, 612]], 6.4, { tint: inkc, press: [1, 0.3] }), strokes([[[954, 582], [950, 576]], [[962, 596], [968, 590]], [[1102, 606], [1096, 601]], [[1112, 596], [1112, 589]], [[1122, 602], [1129, 598]]], 1.6, inkc),
    opalEdge(ROAD, { w: 4, ray: 16, gap: 8, seed: 14, room: [[900, 474], [1200, 474], [1200, 672], [900, 643]] }), road(),
    // The leaf that swings.
    flat([[1088, 482], [1097, 474], [1097, 674], [1088, 662]], "#ded8c9"), flat([[1096, 474], [1098, 473], [1098, 675], [1096, 674]], "#1a171b"));
}

module.exports = { SPIRE, FOREST, ROAD, spire, forest, sash, forestEdge, screen };
