// The ring of the year: its sky, its sea and the light in the middle.
//
// The moon stands in the middle, in a hole in the clouds, and whatever lies round it is lit from there:
// "as sharp as a sword-cut" (Ch. 8). Above the clouds lie the fog that goes with the last ship
// (Ch. 24, 26) and the snow under the castle, before a red sky (Ch. 27).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, glow, box, many } = require("./castle-stone");
const { group, dice, times } = K;

// The blueprint knows no colour but its own, and only a light keeps its colour there. What has to stay
// red or gold in every style has lights of its own shape on it.
const warm = (part, n = 4) => { const all = group(part); return group(all, times(n, () => ({ structures: all.structures.map(({ points, tint, soft }) => ({ points, kind: "glow", tint, ...(soft ? { soft } : {}) })), lines: [] }))); };

const MOON = [690, 492, 84];
const HORIZON = 652;
// The hole in the clouds: its upper edge from left to right, and its lower one, which meets the sea.
const HOLE = {
  top: [[386, 640], [404, 590], [430, 560], [448, 512], [486, 496], [500, 462], [546, 448], [566, 420], [612, 408], [640, 388], [694, 382], [742, 392], [776, 386], [822, 412], [868, 420], [886, 452], [930, 470], [944, 514], [976, 548], [984, 600], [1010, 640]],
};
const bar = (x, y, w, h) => [[x, y], [x + w * 0.4, y - h], [x + w, y], [x + w * 0.5, y + h * 0.7]];

function night() {
  const [mx, my, r] = MOON, wisp = (x, y, l, h, t = "#4a627d") => f([[x, y], [x + l * 0.3, y - h * 1.2], [x + l * 0.66, y - h * 0.7], [x + l, y - h * 0.2], [x + l * 0.7, y + h * 0.5], [x + l * 0.34, y + h * 0.4]], t);
  return group(
    flat(box(0, 0, 1400, 960), "#101a29"),
    // Two ranks of black cloud round the hole.
    f([[0, 330], [180, 350], [330, 372], [430, 356], [520, 340], [640, 348], [760, 336], [900, 352], [1010, 380], [1080, 460], [1100, 600], [1060, 700], [330, 700], [0, 700]], "#16212f"),
    f([[330, 660], [352, 590], [384, 540], [404, 488], [452, 456], [476, 418], [530, 398], [566, 374], [640, 356], [720, 352], [800, 360], [870, 386], [924, 420], [962, 462], [990, 520], [1024, 560], [1042, 660]], "#22324a"),
    flat([...HOLE.top, [1010, 660], [386, 660]], "#647e99"),
    f([[430, 660], [452, 600], [486, 560], [512, 510], [560, 480], [600, 440], [660, 416], [724, 416], [790, 430], [850, 462], [890, 510], [920, 560], [946, 610], [960, 660]], "#8aa3bb"),
    glow(P.circle(mx, my, r * 1.72, 26), "#eef5fb"), glow(P.circle(mx, my, r * 1.34, 26), "#eef5fb"),
    f(P.circle(mx, my, r, 30), "#ffffff"), f([[mx + 8, my - 52], [mx + 34, my - 46], [mx + 52, my - 20], [mx + 40, my - 4], [mx + 50, my + 18], [mx + 30, my + 30], [mx + 16, my + 8], [mx + 20, my - 14], [mx + 2, my - 28]], "#e6e9e6"), f([[mx - 50, my - 14], [mx - 28, my - 26], [mx - 18, my - 8], [mx - 34, my + 12], [mx - 48, my + 6]], "#eaedea"), f([[mx - 20, my + 34], [mx + 4, my + 40], [mx + 14, my + 56], [mx - 8, my + 62], [mx - 26, my + 50]], "#e6e9e6"),
    // Its own light lies over its face.
    times(8, () => glow(P.circle(mx, my, r, 30), "#ffffff")),
    wisp(420, 612, 190, 9), wisp(780, 588, 200, 9), wisp(470, 540, 110, 6, "#5b748f"), wisp(806, 500, 130, 7, "#5b748f"), wisp(560, 446, 120, 5, "#5b748f"),
    P.pen(HOLE.top, 2.8, { tint: "#eaf2f9", press: [0.2, 0.2] }),
  );
}

// The sea of the summer: black, with the way of the moon on it and the storm at its western end.
// Where names stand on the water it lies still.
const WORDS = [[484, 898, 692, 942], [620, 856, 672, 874]];
function sea() {
  const rnd = dice(31), at = (n, x0, x1, y0, y1, w) => times(n, () => { const t = rnd(0, 1) ** 1.2, y = y0 + (y1 - y0) * t, s = 0.4 + t * 1.3; return bar(rnd(x0, x1), y, w * s * rnd(0.7, 1.4), 1.1 * s); });
  const way = (y) => 74 + (y - HORIZON) * 0.62, glade = (n, k, y0 = HORIZON + 4, y1 = 948) => times(n, () => { const y = y0 + (y1 - y0) * rnd(0, 1) ** 1.15, s = 0.5 + (y - HORIZON) / 210, h = way(y) * k, w = 40 * s * rnd(0.5, 1.4); return bar(690 + rnd(-h, h) - w / 2, y, w, 1.25 * s); }).filter((p) => !WORDS.some(([x0, y0, x1, y1]) => p[2][0] > x0 && p[0][0] < x1 && p[0][1] > y0 && p[0][1] < y1));
  return group(
    flat(box(0, HORIZON, 1400, 960 - HORIZON), "#0f1c2e"), flat(box(0, HORIZON, 1400, 26), "#1a2b42"),
    many(at(48, 380, 1120, HORIZON + 14, 950, 56), "#1b2e47"), many(at(26, 380, 1120, HORIZON + 14, 950, 46), "#263c57"),
    flat([[690 - way(HORIZON), HORIZON], [690 + way(HORIZON), HORIZON], [690 + way(960), 960], [690 - way(960), 960]], "#22374f"),
    many(glade(34, 1.16), "#4d6884"), many(glade(46, 0.86), "#8fa9c1"), many(glade(34, 0.5), "#e6eff6"),
    flat([[340, HORIZON - 0.8], [1040, HORIZON - 0.8], [1040, HORIZON + 1.6], [340, HORIZON + 1.6]], "#a9bccf"),
  );
}

// What lies above the clouds: the evening of the year. Fog in the west, and over the castle a hole in
// the clouds like the one below, but red. It is the last evening, and it belongs to him.
const SUN = [956, 222, 32];
const RED = [[642, 300], [664, 262], [706, 246], [722, 206], [776, 190], [796, 150], [852, 132], [880, 92], [940, 82], [984, 52], [1056, 44], [1104, 66], [1160, 70], [1186, 104], [1222, 122], [1232, 170], [1254, 200], [1250, 262]];
function dusk(show) {
  const [sx, sy, r] = SUN, rnd = dice(19), strip = (x, y, l, h, t) => f([[x, y], [x + l * 0.24, y - h], [x + l * 0.6, y - h * 0.5], [x + l, y - h * 0.1], [x + l * 0.66, y + h * 0.6], [x + l * 0.3, y + h * 0.4]], t);
  return group(
    f([[0, 0], [1400, 0], [1400, 340], [0, 340]], "#141f30"), many(times(46, () => [rnd(20, 520), rnd(18, 190)]).filter(([x, y]) => !(x > 166 && y > 44 && y < 140) && !(x > 20 && x < 260 && y > 138)).map(([x, y]) => P.diamond(x, y, 0.9)), "#c4d3e2"),
    f([[300, 340], [380, 236], [470, 200], [560, 130], [700, 104], [820, 50], [980, 8], [1180, 6], [1290, 70], [1330, 160], [1340, 262], [1300, 340]], "#1f2636"),
    f([[600, 330], [620, 262], [680, 214], [740, 160], [820, 104], [880, 56], [980, 22], [1070, 18], [1150, 40], [1210, 72], [1256, 112], [1280, 180], [1290, 262]], "#33232f"),
    flat([...RED, [1250, 300], [642, 320]], "#5d2029"),
    f([[700, 320], [730, 262], [792, 226], [826, 180], [884, 150], [924, 110], [1000, 92], [1076, 94], [1130, 120], [1160, 160], [1200, 190], [1210, 262]], "#87222b"),
    f([[770, 320], [806, 272], [862, 240], [880, 200], [924, 164], [986, 150], [1050, 166], [1090, 206], [1130, 262]], "#b2242d"), glow([[700, 320], [730, 262], [792, 226], [826, 180], [884, 150], [924, 110], [1000, 92], [1076, 94], [1130, 120], [1160, 160], [1200, 190], [1210, 262]], "#e0262e"), glow([[770, 320], [806, 272], [862, 240], [880, 200], [924, 164], [986, 150], [1050, 166], [1090, 206], [1130, 262]], "#ff2f2f"), glow([[770, 320], [806, 272], [862, 240], [880, 200], [924, 164], [986, 150], [1050, 166], [1090, 206], [1130, 262]], "#ff2f2f"),
    show("ev-borgo-sunset", glow(P.circle(sx, sy, r * 1.75, 22), "#ff8a4a"), warm(f(P.circle(sx, sy, r, 26), "#d8322c"), 5), f(P.circle(sx, sy, r * 0.84, 22), "#f0592f"), warm(f(P.circle(sx, sy, r * 0.62, 20), "#ffb35c"), 5)),
    strip(660, 284, 190, 6, "#3b1f2a"), strip(778, 206, 130, 5, "#5d2029"), strip(900, 128, 130, 5, "#5d2029"), strip(1060, 96, 150, 5, "#3b1f2a"), strip(852, 246, 150, 4, "#87222b"),
    P.pen(RED, 1.6, { tint: "#f0735a", press: [0.1, 0.1] }),
  );
}

module.exports = { warm, MOON, HORIZON, HOLE, SUN, bar, night, sea, dusk };
