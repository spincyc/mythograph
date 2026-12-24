// What lies round the family: the night, the street of Medicine Man with its other households on
// the left, the wood beyond the river on the right, and the photograph in its silver frame.
// Shapes and positions only.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { NIGHT, OPAL, ICE, mix, cut, folk, LOOKS } = require("./common");
const { flat, slight, paper, strip, rings, ribbon } = require("./genealogy-paper");
const { set } = require("./genealogy-people");
const { group, times, dice } = K;
const { facet, strokes, circle } = P;

const box = (x, y, w, h, tint) => flat(K.box(x, y, w, h), tint);
const NEAR = "#16151b", WALL = "#33313b", ROOF = "#25232c", LAMPLIT = "#d8b765", WOOD = "#141f1d";

// ---- the street ----
const FOOT = 888, SMALL = 1.22, H = 44, HANDS = FOOT - 53 * SMALL;
// From left to right: who stands where. Whoever is only known from a picture stands in its frame.
const TOWN = { ray_finn: 54, biddy_finn: 142, kate_finn: 254, doris_griffin: 424, ted_griffin: 512, vicki: 610, sheldon_hawes: 698 };
const STANDS = { biddy_finn: [93, 191], kate_finn: [199, 309], doris_griffin: [375, 473], vicki: [558, 652], sheldon_hawes: [660, 765] };
const RINGS_AT = [100, 467, 656].map((x) => [x, HANDS]);
const dress = (top, fold, more) => ({ ...LOOKS.millie, top, fold, ...more }), suit = (top, fold, more) => ({ ...LOOKS.george, top, fold, legs: fold, ...more });
const WHO = {
  ray_finn: suit("#40567e", "#2b3a58", { hair: "#5a4a3e", w: [20, 17, 16] }), biddy_finn: dress("#6f9a78", "#4c6f55", { hair: "#a9a39a", style: "bun", w: [18, 16.4, 18.6], s: 0.88 }), kate_finn: { ...LOOKS.kate, top: "#4a639a", fold: "#334672", legs: "#2c3450", dark: "#1f253a" },
  doris_griffin: LOOKS.doris, ted_griffin: LOOKS.ted, vicki: dress("#3f8794", "#2a5d68", { hair: "#7a3b22", style: "curls" }), sheldon_hawes: suit("#cc6c32", "#924a22", { hair: "#3a2d25", legs: "#cc6c32", dark: "#924a22" }),
};
const WIDE = { arms: [[[-13, -64], [-25, -51]], [[14, -63], [25, -52]]] }, FLAT = { arms: [[[11, -64], [15, -50]], [[-10, -64], [-14, -50]]] };
const POSE = { biddy_finn: { ...WIDE, hem: [-14, 15, -20] }, doris_griffin: WIDE, vicki: WIDE, sheldon_hawes: WIDE, kate_finn: { arms: [[[12, -65], [15, -52]], [[-11, -62], [-5, -51]]] } };
const FLIP = new Set(["biddy_finn", "ted_griffin", "sheldon_hawes"]);
const person = (id) => slight(set(folk(WHO[id], POSE[id] || FLAT), TOWN[id], FOOT, SMALL, FLIP.has(id)), 2, 0.3);
// They are cut from another paper than the family, gray and without a word on it.
const CARD = { paper: "#aab2bd", crease: "#c3c9d0", edge: "#7f8894" };
const townsman = (id) => paper(person(id), { margin: 5.5, stand: [...STANDS[id], FOOT, H], stock: CARD });
const DEAD = new Set(["ray_finn", "ted_griffin"]), FRAME = { w: 44, h: 66 };
const gray = (tint) => { const v = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16)), l = Math.round(v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11).toString(16).padStart(2, "0"); return `#${l}${l}${l}`; };
function picture(id) {
  const { w, h } = FRAME, x = TOWN[id], y = HANDS, edge = (d, tint) => flat(K.box(x - w / 2 - d, y - h / 2 - d, w + 2 * d, h + 2 * d), tint), bust = slight(set(folk(WHO[id], FLAT), x, y + 118, 1.45, FLIP.has(id)), 2, 0.3);
  return group(edge(8, NIGHT.sky[0]), edge(6, "#8d939a"), edge(4.6, "#d3d8dd"), edge(0, "#a9a9a6"),
    bust.structures.map((t) => ({ ...t, tint: gray(t.tint || "#141014"), points: cut(t.points, K.box(x - w / 2, y - h / 2, w, h)) })).filter((t) => t.points.length > 2).map((t) => ({ structures: [t], lines: [] })),
    ribbon(x + w / 2 + 6, y - h / 2 - 6, -1, 1, { s: 16, w: 7 }));
}

// The houses of the town by night, behind the people.
function cottage(x, w, h) {
  const top = FOOT + 20 - h, eave = 7, ridge = top - w * 0.3;
  return group(box(x + w * 0.7, ridge + 2, 9, 22, ROOF), box(x, top, w, h, WALL), flat([[x - eave, top + 3], [x + w * 0.5, ridge], [x + w + eave, top + 3]], ROOF));
}
const POST = 112;
const lampPost = (x) => group(times(2, (i) => facet(circle(x, FOOT - POST, 26 - i * 10, 16), mix(NIGHT.sky[2], LAMPLIT, 0.14 + i * 0.14))), box(x - 1.2, FOOT - POST + 6, 2.4, POST - 6, "#0d0c10"), flat([[x - 5, FOOT - POST - 6], [x + 5, FOOT - POST - 6], [x + 3.4, FOOT - POST + 6], [x - 3.4, FOOT - POST + 6]], "#ffe39a"), flat([[x - 7, FOOT - POST - 6], [x, FOOT - POST - 12], [x + 7, FOOT - POST - 6]], "#0d0c10"));

function street() {
  return group(
    facet([[0, 676], [80, 668], [180, 690], [330, 742], [470, 754], [640, 750], [800, 764], [930, 800], [1040, 846], [1084, 890], [1076, 960], [0, 960]], NEAR, true),
    cottage(196, 124, 104), cottage(520, 128, 106), lampPost(342), lampPost(558),
  );
}
const households = (own) => own(["town"],
  // From the picture of the father and from the mother to the daughter.
  strip([[RINGS_AT[0][0], HANDS], [RINGS_AT[0][0], 749], [TOWN.kate_finn, 749], [TOWN.kate_finn, 772]], { w: 9, write: false, tones: [CARD.paper, CARD.crease] }),
  Object.keys(TOWN).map((id) => (DEAD.has(id) ? picture(id) : townsman(id))), RINGS_AT.map(([x, y]) => rings(x, y, 0.95)),
);

// ---- the wood on the other side ----
function wood() {
  const rnd = dice(12), far = mix(NIGHT.sky[2], OPAL.green, 0.1), mid = mix(WOOD, OPAL.green, 0.07);
  const tree = (x, y, h, w, tint, lean = 0) => group(facet([[x - w, y], [x - w * 0.36, y - h * 0.12], [x - w * 0.3 + lean, y - h * 0.62], [x + w * 0.3 + lean, y - h * 0.62], [x + w * 0.36, y - h * 0.12], [x + w, y]], tint), [[0, -0.86, 0.3], [-0.2, -0.68, 0.24], [0.21, -0.7, 0.25], [0.05, -0.58, 0.22]].map(([a, b, r]) => facet(times(11, (i) => { const t = (i / 11) * Math.PI * 2, k = h * r * rnd(0.84, 1.12); return [x + lean + a * h + Math.cos(t) * k, y + b * h + Math.sin(t) * k * 0.8]; }), tint)));
  const eyes = (x, y, k = 1) => [-4, 4].map((d) => facet(P.ellipse(x + d * k, y, 2 * k, 1.5 * k, 8), OPAL.green));
  return group(
    tree(1206, 800, 230, 9, far, 4), tree(1366, 810, 230, 11, far, -4), tree(1278, 806, 260, 10, far, 3),
    facet([[1030, 960], [1052, 850], [1130, 806], [1230, 792], [1330, 798], [1400, 786], [1400, 960]], mid, true),
    tree(1236, 852, 250, 14, WOOD, -5), tree(1384, 860, 262, 17, WOOD, -6), tree(1316, 850, 200, 11, WOOD, 6),
    facet([[1010, 960], [1040, 892], [1150, 852], [1260, 846], [1400, 838], [1400, 960]], "#0f1716", true),
    eyes(1186, 784), eyes(1332, 742, 0.9), eyes(1284, 812, 1.1),
    // The river, where the family comes together.
    facet([[1400, 884], [1318, 892], [1236, 908], [1180, 932], [1150, 960], [1262, 960], [1290, 936], [1344, 920], [1400, 914]], "#46525c", true), strokes([[[1370, 896], [1342, 899]], [[1304, 908], [1270, 915]], [[1384, 905], [1356, 908]], [[1238, 930], [1214, 939]], [[1270, 926], [1252, 931]], [[1206, 950], [1186, 954]]], 1.6, "#8b9aa3"),
  );
}

// ---- the photograph in the silver frame ----
const PHOTO = { x: 284, y: 76, w: 146, h: 100 };
function photograph() {
  const { x, y, w, h } = PHOTO, L = x - w / 2, T = y - h / 2, window = K.box(L, T, w, h), grey = (skin, cast, hair, top, fold, more) => ({ skin, cast, hair, top, fold, legs: fold, dark: fold, shoe: "#17171a", ...more });
  const clip = (part) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: s.points.every(([a, b]) => a > L && a < L + w && b > T && b < T + h) ? s.points : cut(s.points, window) })).filter((s) => s.points.length > 2) });
  const papa = grey("#d9d9d6", "#a9a9a6", "#3d3d40", "#34343a", "#222226", { style: "short", w: [19, 15.4, 14] }), mamma = grey("#e0e0dd", "#b0b0ad", "#58585c", "#77777c", "#55555a", { style: "bun", gown: true, w: [16, 11.6, 16] }), girl = grey("#e6e6e3", "#b5b5b2", "#66666a", "#fbfbf8", "#cfcfcc", { style: "tied", gown: true, calf: true, w: [14, 11, 15] });
  const stiff = { chest: [0, -80], neck: [0, -3], arms: [[[8, -64], [8, -48]], [[-8, -64], [-9, -48]]] }, shy = { chest: [1, -78], neck: [2, -4], tilt: 8, arms: [[[11, -66], [16, -56]], [[8, -60], [15, -54]]], hem: [-17, 17, -30] };
  const corner = (a, b) => facet(P.leaf([x + a * (w / 2 - 6), y + b * (h / 2 + 7)], [x + a * (w / 2 + 11), y + b * (h / 2 + 7)], 7), "#f4f6f8");
  return group(
    flat(K.box(L - 13, T - 13, w + 32, h + 34), NIGHT.sky[0]), flat(K.box(L - 15, T - 15, w + 30, h + 30), "#8d939a"), flat(K.box(L - 13, T - 13, w + 26, h + 26), "#d3d8dd"), flat(K.box(L - 5, T - 5, w + 10, h + 10), "#8d939a"), flat(window, "#9a9a98"),
    clip(slight(group(flat([[L, T + h * 0.7], [L + w, T + h * 0.7], [L + w, T + h], [L, T + h]], "#6d6d6c"), facet(circle(x, T + 34, 46, 18), "#b4b4b1"), set(folk(papa, stiff), x - 23, T + h + 26, 1.12), set(folk(mamma, stiff), x + 23, T + h + 26, 1.06, true), set(folk(girl, shy), x - 46, T + h + 6, 0.72), set(folk(girl, shy), x + 46, T + h + 6, 0.72, true)), 2.2, 0.3)),
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => corner(a, b)),
    // The names are written on a slip of paper under the glass.
    flat([[x - 84, y + 69], [x + 88, y + 69], [x + 87, y + 92], [x - 82, y + 91]], NIGHT.sky[0]), flat([[x - 87, y + 66], [x + 86, y + 65], [x + 85, y + 88], [x - 86, y + 87]], ICE.crease),
  );
}

// ---- the night ----
// No star stands in a word.
const stars = (n, r, seed, words) => { const rnd = dice(seed); return flat(P.joined(times(n, () => [rnd(22, 1378), rnd(22, 560)]).filter(([x, y]) => !words.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)).map(([x, y]) => P.diamond(x, y, r, r * 1.3))), "#f3ead2"); };
const night = (words = []) => group(
  S.atmosphere(NIGHT.sky, { seed: 8, drift: 20 }), stars(64, 0.8, 21, words), stars(26, 1.3, 5, words),
  // The light in which the family is seen, and the other light behind those of the other world.
  [[300, 0.035], [232, 0.052], [166, 0.07]].map(([r, k]) => facet(circle(610, 410, r, 30), mix(NIGHT.sky[1], LAMPLIT, k))),
  [[250, 0.035], [188, 0.052], [128, 0.07]].map(([r, k]) => facet(circle(960, 500, r, 28), mix(NIGHT.sky[1], OPAL.green, k))),
);

module.exports = { TOWN, STANDS, FOOT, HANDS, PHOTO, DEAD, night, street, households, wood, photograph };
