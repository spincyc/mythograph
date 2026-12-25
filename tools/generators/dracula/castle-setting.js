// The night round the castle: sky, moon, mountains, the drop, the rock, and the walls that still stand.
// The castle is "on the very edge of a terrible precipice" (Ch. 2), a thousand feet up (Ch. 27).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./castle-stone");
const { f, flat, line, glow, box, many, wallOf, cold, kept, battlements, STONE, inside } = S;
const { group, dice, times } = K;
const { lerp } = P;

// The rooms and what stands where, in units of the sheet. Every castle file reads them from here.
const L = {
  moon: [118, 268, 52],
  tower: { x: 706, y: 74, w: 176, h: 192 }, lookout: { x: 752, y: 122, w: 84, h: 122 },
  bedroom: { x: 398, y: 288, w: 146, h: 118 }, octagon: { x: 556, y: 262, w: 72, h: 144 }, dining: { x: 640, y: 276, w: 138, h: 130 }, library: { x: 790, y: 296, w: 86, h: 110 },
  count: { x: 952, y: 290, w: 106, h: 116 }, countWindow: { x: 1096, y: 296, w: 40, h: 72 },
  ladies: { x: 194, y: 436, w: 284, h: 138 },
  hall: { x: 498, y: 430, w: 148, h: 172 }, yard: { x: 660, y: 430, w: 216, h: 172 },
  stair: { x: 890, y: 352, w: 52, h: 500 },
  chapel: { x: 352, y: 652, w: 524, h: 214 }, vault: { x: 486, y: 890, w: 236, h: 56 },
  wall: { x: 884, right: 1262, turn: 1222, top: 216, foot: 650 }, ledge: 270,
};

function sky() {
  const rnd = dice(41), [mx, my, r] = L.moon, bands = ["#0f1826", "#142030", "#1a2a3d", "#22364d", "#2d455f", "#3c5672"];
  const edge = (y, k) => times(9, (i) => [i * 175, y + Math.sin(i * 1.3 + k) * 9]);
  const stars = times(80, () => [rnd(20, 1380), rnd(20, 330)]).filter(([x, y]) => !(x < 470 && y < 180) && Math.hypot(x - mx, y - my) > 100);
  const cloud = (x, y, w, h) => f([[x, y], [x + w * 0.22, y - h * 0.5], [x + w * 0.46, y - h * 0.2], [x + w * 0.7, y - h], [x + w, y], [x + w * 0.66, y + h * 0.3], [x + w * 0.3, y + h * 0.16]], "#5a728c");
  return group(flat(box(0, 0, 1400, 960), bands[0]), bands.slice(1).map((c, i) => f([...edge(96 + i * 72, i), [1400, 960], [0, 960]], c)),
    many(stars.map(([x, y], i) => P.diamond(x, y, i % 7 ? 0.9 : 1.8)), "#cfdcea"),
    glow(P.circle(mx, my, r * 1.75, 28), "#b9cde1"),
    f(P.circle(mx, my, r, 32), "#f3f7fa"), [[-17, -14, 14, 10], [5, -25, 8, 5.6], [16, 8, 12, 9], [-9, 23, 10, 6.4], [28, -10, 6, 8]].map(([x, y, a, b]) => f(P.ellipse(mx + x, my + y, a, b, 14), "#e3ebf2")),
    cloud(-10, 306, 190, 13), cloud(96, 330, 220, 10), cloud(1240, 268, 180, 12), cloud(1120, 160, 150, 8), cloud(420, 196, 170, 8));
}
// The Carpathians: jagged, one behind the other, each with a plane that has the moon.
function ridge(points, foot, tint, lit, seed) {
  const rnd = dice(seed), faces = points.slice(1, -1).flatMap((p, i) => { const a = points[i], b = points[i + 2]; return p[1] < a[1] && p[1] < b[1] ? [[p, lerp(p, a, rnd(0.3, 0.42)), [p[0] - (p[0] - a[0]) * 0.86, p[1] + (a[1] - p[1]) * 1.04], [p[0] - (p[0] - a[0]) * 0.5, p[1] + (a[1] - p[1]) * rnd(0.74, 0.86)], [p[0] - (p[0] - a[0]) * 0.3, p[1] + (a[1] - p[1]) * rnd(1.05, 1.3)], [p[0] - 1, p[1] + (a[1] - p[1]) * rnd(0.66, 0.8)], [p[0] + (b[0] - p[0]) * 0.14, p[1] + (b[1] - p[1]) * 0.4]]] : []; });
  return group(flat([...points, [points.at(-1)[0], foot], [points[0][0], foot]], tint), many(faces, lit));
}
function mountains() {
  return group(
    ridge([[0, 452], [40, 398], [58, 412], [104, 334], [132, 384], [156, 366], [204, 432], [236, 410], [290, 470], [340, 490]], 960, "#4a637e", "#7089a3", 3),
    ridge([[1170, 480], [1232, 402], [1258, 426], [1304, 318], [1334, 376], [1358, 352], [1400, 420]], 960, "#435b75", "#6780999".slice(0, 7), 5),
    ridge([[0, 536], [52, 468], [84, 506], [142, 436], [180, 506], [214, 486], [276, 566], [340, 580]], 960, "#33495f", "#526a83", 8),
    ridge([[1190, 590], [1262, 498], [1300, 540], [1352, 452], [1382, 500], [1400, 486]], 960, "#2e4358", "#4c647c", 9),
    f([[0, 618], [60, 592], [140, 620], [230, 602], [340, 650], [420, 960], [0, 960]], "#22344a"), f([[1160, 640], [1260, 600], [1330, 620], [1400, 590], [1400, 960], [1130, 960]], "#203147"));
}
// "a sea of green tree tops, with occasionally a deep rift where there is a chasm. Here and there
// are silver threads where the rivers wind in deep gorges" (Ch. 2). All of it is very small.
function firs(outline, n, size, tint, seed) {
  const rnd = dice(seed), xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]), out = [];
  for (let k = 0; k < n * 6 && out.length < n; k++) { const x = rnd(Math.min(...xs), Math.max(...xs)), y = rnd(Math.min(...ys), Math.max(...ys)), s = size(y) * rnd(0.75, 1.25); if (inside(outline, [x, y])) out.push([[x, y - s], [x + s * 0.3, y], [x - s * 0.3, y]]); }
  return many(out.sort((a, b) => a[1][1] - b[1][1]), tint);
}
function valley() {
  const left = [[0, 736], [70, 716], [150, 742], [260, 730], [380, 770], [470, 960], [0, 960]], right = [[1120, 780], [1250, 730], [1330, 748], [1400, 722], [1400, 960], [1100, 960]], size = (y) => 4.4 + (y - 730) * 0.012;
  const mist = (points) => f(points, "#4b647e");
  return group(f([[0, 716], [80, 700], [170, 728], [270, 716], [400, 770], [480, 960], [0, 960]], "#17273a"), f([[1100, 780], [1240, 716], [1330, 736], [1400, 708], [1400, 960], [1080, 960]], "#162537"),
    firs(left, 260, size, "#253c52", 11), firs(left, 130, size, "#38566f", 13), firs(right, 170, size, "#233a50", 17), firs(right, 80, size, "#35526b", 19),
    line([[0, 838], [24, 833], [52, 838], [78, 846], [104, 843], [128, 838], [152, 844], [172, 856], [198, 862], [226, 860], [250, 866], [270, 880], [298, 888], [330, 890], [356, 900], [384, 916]], 4.2, "#c4d8ea", [0.3, 0.9]), line([[1400, 812], [1378, 815], [1358, 824], [1342, 836], [1318, 838], [1298, 846], [1284, 860], [1262, 868], [1240, 872], [1222, 886], [1206, 900]], 3.8, "#bcd1e4", [0.3, 0.9]),
    mist([[0, 772], [50, 762], [120, 774], [210, 764], [330, 790], [220, 790], [130, 782], [60, 788], [0, 784]]), mist([[1186, 792], [1270, 772], [1340, 780], [1400, 768], [1400, 782], [1330, 792], [1260, 788]]), mist([[60, 906], [120, 898], [200, 910], [300, 914], [220, 920], [130, 914]]), mist([[1270, 912], [1330, 902], [1400, 908], [1400, 918], [1330, 918]]));
}

// What is left behind: the rest of the ruin, black against the sky, with the moon along its western edges.
function behind() {
  const keep = (x, w, top, foot, seed, tint = "#1b2635", edge = "#7f93a9") => group(flat([...battlements(x, x + w, top, { seed, ruin: 0.6, tooth: w / 4.6, gap: w / 9, high: 14 }), [x + w - 3, top + 14], [x + w - 5, foot], [x + 5, foot], [x + 3, top + 14]], tint), line([[x + 1, top - 8], [x + 3.6, top + 16], [x + 5.6, foot]], 3.6, edge, [1, 0.5]));
  return group(
    keep(452, 74, 150, 300, 83, "#24334a"), flat(box(480, 178, 7, 20), "#0c1420"), flat(box(496, 212, 7, 20), "#0c1420"),
    keep(596, 66, 186, 300, 85, "#202e43"), keep(330, 84, 112, 330, 87, "#1f2d42"), flat(box(362, 140, 9, 26), "#0c1420"), flat(box(384, 182, 9, 24), "#0c1420"),
    flat([[262, 420], [266, 330], [272, 322], [278, 338], [284, 300], [292, 292], [298, 318], [306, 314], [314, 344], [324, 340], [328, 420]], "#24334a"), line([[266, 332], [265, 420]], 3, "#7f93a9", [1, 0.6]), flat(P.facet(S.arch(284, 384, 18, 40), "#000").structures[0].points, "#3c5672"));
}

// The rock: black, broken, and narrower as it goes down, so that the castle stands over the drop.
const ROCK = [[178, 580], [192, 614], [230, 640], [234, 676], [272, 700], [276, 746], [298, 776], [300, 824], [326, 860], [338, 908], [376, 960], [1190, 960], [1230, 700], [1240, 600], [700, 560]];
function rock() {
  // The west side has the moon: shards in three columns, bright at the edge and dark within.
  const rnd = dice(57), edge = [[178, 580], [192, 614], [230, 640], [234, 676], [272, 700], [276, 746], [298, 776], [300, 824], [326, 860], [338, 908], [376, 962]], deep = [46, 60, 54, 62, 48, 54, 44, 48, 42, 48, 52], at = edge.map(([x, y], i) => [[x, y], [x + deep[i] * rnd(0.4, 0.6), y + rnd(-14, 6)], [x + deep[i] * rnd(0.95, 1.2), y + rnd(-10, 12)], [x + deep[i] * 1.7, y + rnd(-10, 10)]]), sets = {}, tints = [["#b3c2d1", "#8ea0b5", "#73869c"], ["#5d6f86", "#47586e", "#384860"], ["#263448", "#1d2939", "#192332"]];
  for (let r = 0; r < at.length - 1; r++) for (let i = 0; i < 3; i++) { const [a, b, c, d] = [at[r][i], at[r][i + 1], at[r + 1][i + 1], at[r + 1][i]], k = Math.floor(rnd(0, 2)), one = tints[i][k], two = tints[i][k + 1]; if (rnd(0, 1) < 0.5) { (sets[one] ||= []).push([a, b, d]); (sets[two] ||= []).push([b, c, d]); } else { (sets[two] ||= []).push([a, b, c]); (sets[one] ||= []).push([a, c, d]); } }
  const facet = [[[722, 950], [740, 884], [800, 876], [820, 920], [790, 960]], [[820, 920], [880, 872], [936, 884], [930, 960], [790, 960]], [[936, 884], [944, 700], [986, 690], [1000, 800], [980, 900]], [[440, 960], [470, 910], [520, 960]]], ledge = [[[740, 884], [800, 876], [820, 920], [784, 904]], [[820, 920], [880, 872], [936, 884], [884, 900]], [[944, 700], [986, 690], [992, 740], [964, 760]]];
  return { base: group(flat(ROCK, "#121a26"), many(facet, "#19232f"), many(ledge, "#263347")), shards: group(Object.entries(sets).map(([tint, p]) => many(p, tint))) };
}

// The wall over the drop. It is whole, and it goes straight down into the cliff. The stones get
// smaller towards the foot, because the eye is up here with Jonathan.
const lean = (x, y) => { const c = 1120, t = Math.max(0, (y - 330) / 630); return [c + (x - c) * (1 - 0.36 * t ** 1.3), y]; };
// Where the front has broken off, west of the Count's room and along the stair.
const TORN = [[884, 262], [886, 330], [888, 344], [914, 350], [944, 346], [942, 396], [946, 450], [943, 492], [950, 536], [947, 580], [956, 622], [960, 656]];
const COUNT_HOLE = [[950, 312], [968, 294], [1006, 288], [1044, 291], [1058, 306], [1061, 350], [1057, 394], [1046, 409], [958, 409], [949, 390], [946, 350]];
// The shadow of the tower, with an edge "as sharp as a sword-cut" (the moon of Ch. 8). West of this line
// the wall and the cliff are dark, and the Count goes down on the bright side.
const CUT = [[1006, 180], [1078, 664], [1062, 960]], WEST = [[860, 180], CUT[0], CUT[1], [860, 664]], EAST = [CUT[0], [1300, 180], [1300, 664], CUT[1]];
const NIGHT = { base: "#263243", hi: "#53647a", mid: "#47566b", lo: "#3c4a5e" };
const courses = (y) => 24 - 16 * Math.min(1, Math.max(0, (y - L.wall.top) / 440)) ** 0.8;
function southWall() {
  const { x, right, turn, top, foot } = L.wall, ys = [250, 330, 400, 470, 540, 600, foot], run = (a) => ys.map((y) => lean(a, y));
  const crown = battlements(x, turn, top, { seed: 23, ruin: 0.3, tooth: 19, gap: 12, high: 19 }), face = [...crown, ...run(turn), ...[...TORN].reverse()], side = [...battlements(turn, right, top + 5, { seed: 29, ruin: 0.5, tooth: 11, gap: 7, high: 16 }), ...run(right), ...run(turn).reverse()];
  const wall = (stone) => wallOf(face, { stone, course: courses, seed: 43, ratio: 1.75, holes: [COUNT_HOLE], poke: 9 }), bright = wall("pale"), dark = wall(NIGHT);
  return { base: group(wallOf(side, { stone: "shaded", course: courses, seed: 37, ratio: 1.1 }), kept(bright.base, EAST), kept(dark.base, WEST)), stones: group(kept(bright.stones, EAST), kept(dark.stones, WEST)) };
}
// The same face goes on as living rock, in shards that get smaller and smaller, down to the mist.
function cliff() {
  const { right, turn, foot } = L.wall, rnd = dice(35), rows = [foot - 8, 700, 746, 786, 822, 853, 880, 903, 922, 940], cols = [936, 984, 1030, 1078, 1118, 1160, turn - 12, right - 4], at = rows.map((y, r) => cols.map((c, i) => { const [a] = lean(c, y), side = i === 0 || i === cols.length - 1; return [a + rnd(-1, 1) * (side ? 6 : 13) * (1 - r * 0.07), y + (r === 0 ? rnd(-13, 9) : r < rows.length - 1 ? rnd(-1, 1) * 15 * (1 - r * 0.08) : 0)]; }));
  const sets = {}, put = (tint, p) => (sets[tint] ||= []).push(p), lights = ["#b0bfcf", "#93a3b7", "#76889e", "#596b82"], dusk = ["#4a5a70", "#3c4b60", "#313f53", "#28354a"], darks = ["#2f3d52", "#243246", "#1a2637"];
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < cols.length - 1; i++) {
    const a = at[r][i], b = at[r][i + 1], c = at[r + 1][i + 1], d = at[r + 1][i], shade = i >= 5 ? darks : (a[0] + b[0]) / 2 < CUT[1][0] + ((CUT[2][0] - CUT[1][0]) * (a[1] - 664)) / 296 ? dusk : lights, k = Math.floor(rnd(0, 2.6)), one = shade[Math.min(shade.length - 1, k)], two = shade[Math.min(shade.length - 1, k + 1)];
    if (rnd(0, 1) < 0.5) { put(one, [a, b, d]); put(two, [b, c, d]); } else { put(two, [a, b, c]); put(one, [a, c, d]); }
  }
  const cracks = [[[1000, 640], [1008, 700], [998, 746], [1014, 800], [1010, 850], [1022, 910]], [[1112, 650], [1102, 712], [1114, 766], [1104, 820], [1110, 890]], [[1058, 690], [1066, 740], [1054, 796]]];
  return group(flat([...at.map((r) => r[0]), ...at.map((r) => r.at(-1)).reverse()], "#51637b"), Object.entries(sets).map(([tint, p]) => many(p, tint)), cracks.map((c) => line(c, 3, "#263447", [0.8, 0.1])));
}
// Mist and the first trees at the foot of the cliff, a thousand feet below.
function foot() {
  const wood = [[962, 940], [1010, 930], [1100, 936], [1190, 928], [1290, 940], [1290, 960], [962, 960]];
  return group(f([[958, 928], [1006, 914], [1090, 922], [1180, 910], [1290, 922], [1310, 936], [1200, 932], [1080, 938], [976, 938]], "#7f97af"), f([[950, 946], [1010, 932], [1110, 938], [1200, 930], [1320, 942], [1320, 960], [940, 960]], "#17273a"), firs(wood, 90, () => 5, "#38566f", 71),
    // How far it is, for the caption that runs down beside it.
    line([[1243.4, 706], [1245.6, 750]], 1.3, "#c4d4e3", [1, 1]), line([[1251, 866], [1253.4, 921]], 1.3, "#c4d4e3", [1, 1]), flat([[1249.6, 914], [1257, 913.6], [1253.8, 926]], "#c4d4e3"), firs(wood, 50, () => 4.6, "#54748f", 73));
}

// The body of the castle where the front is gone. The rooms go between its mortar and its stones.
function body() {
  const low = battlements(178, 390, 414, { seed: 51, ruin: 0.55, tooth: 18, gap: 12, high: 17 }), guest = [[384, 330], [382, 300], [390, 290], [388, 268], [402, 262], [412, 270], [424, 258], ...battlements(440, 556, 254, { seed: 53, ruin: 0.3, tooth: 19, gap: 12, high: 18 }), [560, 244], [576, 238], [608, 238], [626, 246], ...battlements(634, 706, 254, { seed: 54, ruin: 0.3, tooth: 17, gap: 12, high: 17 })];
  const upper = [...low, [384, 408], ...guest, [706, 258], [884, 258], [886, 338], [950, 338], [958, 634], [880, 652], [340, 652], [318, 640], [262, 612], [178, 580]], hole = (n) => { const r = L[n]; return box(r.x, r.y, r.w, r.h); };
  // Below, the same wall goes on round the chapel, but no light gets there, and in the west it stops.
  const deep = [[430, 644], [890, 644], [890, 884], [446, 884], [450, 866], [876, 866], [876, 652], [426, 652]], wall = wallOf(upper, { stone: "cut", course: () => 13, ratio: 1.9, seed: 61, gone: 0.04, poke: 5, holes: ["bedroom", "octagon", "dining", "library", "ladies", "hall", "yard", "stair"].map(hole) }), under = wallOf(deep, { stone: { base: "#141d2a", hi: "#33425700".slice(0, 7), mid: "#2a384b", lo: "#223041" }, course: () => 13, ratio: 1.9, seed: 63, gone: 0.08, poke: 7 });
  return { base: group(wall.base, under.base), stones: group(wall.stones, under.stones, line([[180, 400], [181, 480], [180, 578]], 5.5, "#c3d0dd", [1, 0.7]), line([[385, 272], [384, 330], [386, 406]], 5, "#c3d0dd", [1, 0.6])) };
}
function tower() {
  const { x, y, w, h } = L.tower, o = L.lookout, top = battlements(x - 9, x + w + 9, y, { seed: 67, ruin: 0.34, tooth: 20, gap: 12, high: 21 }), at = [[x + w, y + 26], [x + w + 2, y + h], [x - 2, y + h], [x, y + 26]];
  return group(flat([...top, [x + w + 9, y + 15], [x + w, y + 27], [x, y + 27], [x - 9, y + 15]], STONE.pale.mid), many(times(11, (i) => box(x - 5 + i * 17.4, y + 15, 9, 10)), "#4b5a70"), line([[x - 9, y + 13.6], [x + w + 9, y + 13.6]], 3.4, "#e9f0f6", [1, 1]),
    wallOf([at[3], at[0], at[1], at[2]], { stone: "pale", course: () => 18.5, seed: 71, ratio: 1.8, gone: 0, holes: [box(o.x - 6, o.y - 6, o.w + 12, o.h + 6)] }),
    cold([[x + w - 24, y + 26], [x + w, y + 26], [x + w + 2, y + h], [x + w - 30, y + h]], 2), line([[x + 1, y + 28], [x, y + h - 4]], 3.4, "#f1f6fa", [1, 0.8]));
}

module.exports = { L, sky, mountains, valley, behind, rock, southWall, cliff, foot, body, tower, lean, COUNT_HOLE, TORN, CUT };
