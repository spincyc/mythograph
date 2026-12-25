// The Past Comes Last, the lower line: the letters, folded one beside the other, and on each of
// them who tells Bax what. A string from the upper line ends in the thing or the hand that tells.
// A page number stands beside what a picture takes from the book. Shapes and positions only.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, OPAL, BEYOND, LOOKS, cut, folk, fox, terrier, opalFringe, opalEdge, script } = require("./common");
const { slight } = require("./genealogy-paper");
const { RED } = require("./timeline-strings");
const past = require("./timeline-past");
const { group, place, times } = K;
const { SIT, box, set, bar, flame, staff, mark } = past;
const { facet, pen, strokes, circle, joined } = P;

const GROUND = 806, NAMES = 850, LINE = [26, 1374], DEEP = 32;
const flat = (pts, tint) => facet(pts, tint, false);
const DARK = "#1a181d", WOOD = "#5b4028", GOLD = "#e8bf52", LAMP = "#ffd98a", CREAM = "#f8f5ec";
const k = 0.82;
const light = (x, y, rx, ry, tint = LAMP) => past.light(x, y, rx, ry, tint, 2);

// Each letter is one folded sheet. leaf: where it begins and ends, and what is told on it.
const LETTERS = [
  [[26, 112], { "riverman-arrival": 69 }], [[116, 206], { "squat-deed": 161 }], [[210, 308], { "attic-spire": 259 }],
  [[312, 508], { "hardaway-tells": 361, "halloween-tale": 460 }], [[512, 588], { "hires-nick": 550 }], [[592, 682], { "l24-writes": 637 }], [[686, 784], { "skotos-described": 735 }],
  [[788, 1172], { "naber-twins": 837, "how-he-knew": 932, "tells-faerie": 1024, "geas-motherhood": 1121 }], [[1176, 1270], { "third-mourner": 1222 }], [[1274, 1374], { "zwart-unmasked": 1324 }],
];
// The number of a letter stands on the first fold of it, under a mark.
const NUMBERED = { 3: "hardaway-tells", 7: "naber-twins" };
const AT = Object.assign({}, ...LETTERS.map((l) => l[1]));
const TWINS = ["naber-twins", "tells-faerie", "geas-motherhood"];
const WORDS = {
  "riverman-arrival": { wrap: 14 }, "squat-deed": { wrap: 13 }, "how-he-knew": { wrap: 13 }, "third-mourner": { wrap: 10 }, "hires-nick": { wrap: 9 }, "l24-writes": { wrap: 14 },
};
// Where a string ends, seen from the middle of its picture.
const ENDS = { "riverman-arrival": [16, -56], "attic-spire": [-4, -92], "hardaway-tells": [17, -91], "halloween-tale": [-13, -78], "l24-writes": [13, -58], "third-mourner": [-11, -77], "naber-twins": [10, -80], "tells-faerie": [4, -76], "geas-motherhood": [2, -92], "zwart-unmasked": [40, -92] };
const HOLD = Object.fromEntries(Object.entries(ENDS).map(([e, [x, y]]) => [e, [AT[e] + x, GROUND + y]]));

const cup = (x, y) => group(flat([[x - 3.4, y - 6], [x + 3.4, y - 6], [x + 2.6, y], [x - 2.6, y]], CREAM), box(x - 2.8, y - 6, 5.6, 1.4, "#3a2517"));
const table = (x0, x1, y, tint = "#8a5a36", leg = "#5b3821") => group(box(x0, y, x1 - x0, 3.4, tint), bar([[x0 + 4, y + 3], [x0 + 4, 0]], 2.8, leg), bar([[x1 - 4, y + 3], [x1 - 4, 0]], 2.8, leg));
const chair = (x, side, tint = "#5b4a3c") => group(box(x - 8, -28.4, 16, 3.4, tint), bar([[x - 6, -26], [x - 6, 0]], 2.4, tint), bar([[x + 6, -26], [x + 6, 0]], 2.4, tint), bar([[x - 7 * side, -28], [x - 9 * side, -54]], 3, tint));
const sheet = (x, y, w, h, turn = 0) => place(group(flat(K.box(-w / 2, -h / 2, w, h), CREAM), strokes(times(Math.floor(h / 4) - 1, (i) => [[-w / 2 + 2, -h / 2 + 4 + i * 4], [w / 2 - 2 - (i % 3) * 2, -h / 2 + 4 + i * 4]]), 1.1, "#5a5560")), x, y, { turn });
const sit = (more) => ({ ...SIT, ...more });

// ── What is told ──
const scenes = {
  // A motel too cheap for writing paper, and notebook leaves instead (p. 9).
  "riverman-arrival": () => [light(0, -40, 42, 48, LAMP), chair(-18, 1), set(folk("bax", sit({ tilt: 14, chest: [4, -64], arms: [[[15, -52], [27, -46]], [[12, -50], [31, -47]]] })), -18, 0, k), table(-1, 38, -36), flat([[4, -36], [22, -36], [24, -38.4], [7, -38.4]], CREAM), bar([[10, -39], [15.6, -54]], 1.8, "#c9d2dc"), flat([[27, -36], [35, -36], [35, -41], [27, -41]], ICE.paper), strokes([[[27, -41], [31, -38]], [[35, -41], [31, -38]]], 1, "#8a7f6a")],
  // At breakfast she hands him a deed with his own name on it (p. 20).
  "squat-deed": () => [light(0, -40, 43, 48, LAMP), chair(25, -1), set(folk("bax", sit({ tilt: -4, arms: [[[14, -56], [25, -56]], [[9, -50], [20, -44]]] })), 25, 0, k, true), set(folk("martha", { hem: [-12, 13, -27], arms: [[[13, -66], [25, -66]], [[-9, -64], [-12, -50]]] }), -26, 0, k), box(-13, -35, 30, 3, "#a58f5b"), bar([[2, -32], [2, 0]], 3, "#7d6b43"), place(group(flat(K.box(-7, -9.6, 14, 19), CREAM), strokes([[[-5, -6], [4, -6]], [[-5, -2.6], [5, -2.6]], [[-5, 0.8], [2, 0.8]]], 1.1, "#4a4650"), facet(circle(3, 5.4, 2.5, 8), "#c4203a")), -2, -55, { turn: 8 }), cup(-6, -35), cup(9, -35)],
  // A small dirty dormer window with a crank, a boy and a fox, and a tower far away over the trees (p. 73).
  "attic-spire": () => {
    const pane = K.box(-13, -80, 26, 32);
    return [flat([[-49, 0], [-49, -44], [0, -94], [49, -44], [49, 0]], "#3a3029"), strokes([[[-49, -44], [0, -94]], [[0, -94], [49, -44]], [[-49, -20], [49, -20]], [[-32, -61], [-32, 0]], [[32, -61], [32, 0]]], 3, WOOD), light(0, -52, 34, 44, "#bfe6dc", 3),
      box(-17, -84, 34, 40, "#8a7a63"), flat(pane, BEYOND.spire.low), facet(cut([[-14, -58], [-6, -61], [4, -66], [14, -60], [14, -46], [-14, -46]], pane), BEYOND.spire.far), opalFringe(flat([[3, -63], [5, -78], [7, -63]], BEYOND.spire.near), { d: 0.9, least: 3 }), flat(cut([[-14, -55], [-9, -58], [-5, -54], [0, -57], [5, -53], [10, -56], [14, -53], [14, -46], [-14, -46]], pane), BEYOND.spire.near), pen([[17, -52], [23, -52], [23, -47]], 2, { tint: "#c9c2b4", press: [1, 1], curved: false }),
      opalFringe(set(folk("boy", { arms: [[[12, -68], [22, -78]], [[-8, -64], [-9, -49]]], tilt: -6 }), -28, 0, k), { d: 1 }), set(folk("bax", { tilt: -6, arms: [[[9, -66], [13, -51]], [[-6, -65], [-7, -50]]] }), 32, 0, k, true), opalFringe(set(fox(), 5, 0, 0.6, true), { d: 1 })];
  },
  // He is large and tweedy, and saves his cigar for later (pp. 102-104).
  "hardaway-tells": () => [light(0, -44, 48, 52, LAMP), box(-20, -92, 46, 30, "#6b5138"), box(-17, -89, 40, 24, ICE.paper), flat([[-17, -72], [-6, -75], [6, -71], [23, -74], [23, -69], [6, -66], [-6, -70], [-17, -67]], "#6f8f9a"), flat([[-14, -86], [-3, -87], [-3, -77], [-14, -74]], "#b7a66c"), flat([[-2, -87], [10, -87], [10, -75], [-2, -77]], "#8fa36a"), flat([[11, -87], [20, -86], [20, -76], [11, -75]], "#b7a66c"),
    chair(-30, 1), set(folk("bax", sit({ tilt: -2, arms: [[[12, -53], [20, -45]], [[8, -50], [16, -42]]] })), -30, 0, k), set(folk("hardaway", sit({ tilt: 2, arms: [[[16, -56], [25, -62]], [[13, -50], [27, -43]]] })), 32, -3, k, true), bar([[8.4, -53.6], [4, -56]], 2.8, "#6b4426"), flat([[-9, -34], [42, -34], [42, 0], [-9, 0]], "#6d4a33"), flat([[-12, -37], [45, -37], [45, -33], [-12, -33]], "#a4764c"), strokes([[[-4, -26], [15, -26]], [[-4, -26], [-4, -6]], [[15, -26], [15, -6]], [[-4, -6], [15, -6]]], 1.4, "#4b3222")],
  // Over dinner Doris tells him what stood in the paper (pp. 106-107).
  "halloween-tale": () => [light(0, -46, 47, 48, LAMP), chair(-28, 1), chair(28, -1), set(folk("doris", sit({ tilt: 2, arms: [[[13, -64], [18, -88]], [[10, -50], [18, -46]]] })), -28, 0, k), set(folk("bax", sit({ tilt: 4, arms: [[[13, -53], [22, -48]], [[9, -50], [19, -46]]] })), 28, 0, k, true), flat([[-19, -35], [19, -35], [22, -8], [12, -12], [0, -7], [-12, -12], [-22, -8]], CREAM), flat([[-19, -35], [-8, -35], [-9, -11], [-12, -12], [-22, -8]], ICE.clap), bar([[0, -10], [0, 0]], 4, WOOD), facet(P.ellipse(11, -36, 6, 1.7, 10), "#c9c2b4"), facet(P.ellipse(11, -37.4, 3.6, 1.7, 8), "#7a3b22"), facet(P.ellipse(-12, -36, 5, 1.5, 10), "#c9c2b4"), box(-1.4, -47, 2.8, 11, "#e9dec6"), flame(0, -47, 0.72)],
  // With a crutch he manages a bow, and beside him sits little Toby (p. 141).
  "hires-nick": () => [light(-2, -36, 36, 42, LAMP), set(folk("nick", { hip: [-7, -48], chest: [9, -70], tilt: 26, neck: [3, -4], arms: [[[15, -55], [28, -46]], [[17, -54], [31, -50]]], legs: [[[-1, -26], [2, -2]], [[-9, -26], [-9, -2]]] }), -17, 0, 0.88), staff(10, 0, 43, { rags: true }), set(terrier(), 27, 0, 0.52, true)],
  // In Building 19 Shell writes down what Iron Mike has told him (pp. 197-198).
  "l24-writes": () => [flat([[-43, 0], [-43, -84], [43, -84], [43, 0]], "#4c515b"), strokes(times(4, (i) => [[-42, -66 + i * 17], [42, -66 + i * 17]]), 1.2, "#3f444d"), light(4, -44, 38, 40, LAMP, 2), times(6, (i) => bar([[-36 + i * 14.4, -84], [-36 + i * 14.4, -70]], 2.2, "#24272e")), box(-43, -86, 86, 4, "#24272e"), chair(-13, 1, "#2f333b"), set(folk("mike", { hip: [-2, -49], chest: [5, -77], tilt: 12, arms: [[[17, -64], [28, -62]], [[-4, -62], [-6, -47]]] }), -36, 0, k), set(folk("shell", sit({ tilt: 12, chest: [4, -64], arms: [[[17, -53], [34, -47]], [[14, -50], [31, -47]]] })), -13, 0, k), box(10, -37, 28, 3.4, "#8f949e"), bar([[34, -34], [34, 0]], 3, "#2f333b"), flat([[14, -37], [28, -37], [30, -39.4], [17, -39.4]], CREAM), bar([[17, -40], [13.4, -56]], 1.8, "#e8bf52")],
  // It came shoulder high, says Jake, and had a V on top (p. 217). They eat at the Garden of Happiness.
  "skotos-described": () => { const lamp = (x) => group( facet([[x - 6, -86], [x + 6, -86], [x + 10, -79], [x + 6, -71], [x - 6, -71], [x - 10, -79]], "#c8372f"), strokes([[[x - 3, -85], [x - 3, -72]], [[x + 3, -85], [x + 3, -72]]], 1.2, "#8e221f"), box(x - 5, -87.4, 10, 2.4, GOLD), box(x - 5, -72, 10, 2.4, GOLD), strokes([[[x, -70], [x, -63]]], 1.8, GOLD)); return [light(0, -46, 47, 50, "#ffc98a"), lamp(-38), lamp(39), chair(-26, 1, "#4a1f1c"), chair(29, -1, "#4a1f1c"), set(folk("jake", sit({ hip: [0, -40], legs: [[[18, -40], [20, -2]], [[15, -38], [15, -2]]], tilt: 4, arms: [[[17, -72], [39, -80]], [[13, -53], [22, -48]]] })), -26, 0, 0.92), set(folk("bax", sit({ tilt: -2, arms: [[[13, -53], [21, -52]], [[9, -50], [19, -46]]] })), 29, 0, k, true), box(-18, -36, 38, 3.4, "#8e2a24"), bar([[1, -33], [1, 0]], 4, "#5a1a17"), facet([[-14, -36], [-3, -36], [-5, -41], [-12, -41]], CREAM, false), facet(P.ellipse(-8.5, -41.6, 4, 2, 8), "#d9a24e"), strokes([[[11, -44], [5, -37]], [[13, -43], [8, -37]]], 1.3, GOLD), facet(P.ellipse(6, -37, 5, 1.4, 10), CREAM)]; },
  // The picture of her family in its silver frame (p. 243).
  "naber-twins": () => [light(0, -40, 47, 50, LAMP), set(folk("thelma", { hip: [-3, -50], chest: [6, -78], tilt: 8, neck: [2, -4], hem: [-14, 14, -18], arms: [[[18, -68], [30, -66]], [[16, -62], [28, -58]]], legs: [[[2, -26], [4, -2]], [[-5, -26], [-6, -2]]] }), -31, 0, 0.94), set(folk("bax", { chest: [3, -78], tilt: 10, arms: [[[13, -66], [20, -68]], [[-6, -63], [-3, -47]]] }), 31, 0, k, true),
    place(group(flat(K.box(-13.5, -13.5, 27, 27), "#8d939a"), flat(K.box(-12.4, -12.4, 24.8, 24.8), "#dfe4e8"), flat(K.box(-9.4, -9.4, 18.8, 18.8), "#8f9094"), flat([[-3.4, 9.4], [-4, -3], [-1.6, -6.4], [0.4, -3], [0.6, 9.4]], "#34343a"), flat([[1, 9.4], [1.4, -2.4], [3.4, -5.4], [5, -2.4], [5.4, 9.4]], "#77777c"), flat([[-8.4, 9.4], [-7.4, 1.4], [-6, -1.4], [-4.6, 1.4], [-3.8, 9.4]], CREAM), flat([[5, 9.4], [5.8, 1.4], [7.2, -1.4], [8.4, 1.4], [9.2, 9.4]], CREAM), facet(joined([circle(-1.6, -6.4, 1.8, 8), circle(3.4, -5.8, 1.7, 8), circle(-6, -1.8, 1.6, 8), circle(7.2, -1.8, 1.6, 8)]), "#e6e6e3")), 6, -63, { turn: 4 })],
  // One little man with a great nose, under two names (pp. 246-247).
  "how-he-knew": () => [light(0, -36, 38, 46, "#d9c9a4"), staff(0, 0, 49), set(folk({ ...LOOKS.zwart, top: "#2b2831", fold: "#17151b", legs: "#2b2831" }, { arms: [[[11, -66], [22, -64]], [[-8, -64], [-9, -49]]] }), -21, 0, 0.78), set(folk({ ...LOOKS.zwart, top: "#8a7855", fold: "#5f5036", legs: "#4a4038", dark: "#332b25" }, { arms: [[[11, -66], [22, -58]], [[-8, -64], [-9, -49]]] }), 21, 0, 0.78, true)],
  // First she brings coffee on a tray, and then she tells him where the man took her (pp. 245-249).
  "tells-faerie": () => [light(0, -40, 46, 50, LAMP), set(folk("martha", { hem: [-12, 13, -27], tilt: 4, arms: [[[13, -60], [25, -56]], [[9, -58], [22, -54]]] }), -30, 0, k), facet([[14, -2], [13, -30], [20, -56], [42, -58], [46, -30], [45, -2]], "#6d4a52"), facet([[14, -2], [13, -30], [22, -32], [24, -2]], "#8a6069"), set(folk("bax", sit({ tilt: -6, arms: [[[12, -54], [20, -52]], [[9, -50], [18, -46]]] })), 28, 0, k, true),
    flat([[-14, -45], [7, -45], [5, -42], [-12, -42]], "#c9d2dc"), cup(-8, -45), facet([[-2, -45], [-2.6, -53], [-0.6, -56], [3.6, -56], [5, -53], [4.4, -45]], "#dfe4e8"), pen([[4.6, -53], [8, -51], [5, -47.6]], 1.4, { tint: "#dfe4e8", press: [1, 1] }), cup(12.6, -40)],
  // They embraced and wept (p. 250).
  "geas-motherhood": () => [light(0, -44, 45, 54, "#ffc9a0"), set(folk("bax", { hip: [0, -50], chest: [-3, -79], tilt: 22, neck: [-1, -5], arms: [[[8, -64], [21, -60]], null] }), 13, 0, 0.88, true), set(folk("martha", { hem: [-12, 13, -27], chest: [3, -78], tilt: 18, neck: [3, -5], arms: [[[12, -64], [24, -70]], [[14, -62], [27, -64]]] }), -13, 0, 0.88), set(folk("bax", { hip: [0, -50], chest: [-3, -79], arms: [null, [[8, -60], [25, -57]]], legs: [null, null] }), 13, 0, 0.88, true)],
  // Over coffee in the kitchen Bax tells the old man who the third mourner was (pp. 257-259).
  "third-mourner": () => [light(0, -38, 43, 48, LAMP), chair(-25, 1), chair(25, -1), set(folk("bax", sit({ tilt: 4, arms: [[[13, -64], [19, -87]], [[9, -50], [19, -46]]] })), -25, 0, k), set(folk("nick", sit({ tilt: 6, arms: [[[13, -54], [22, -56]], [[9, -50], [18, -46]]] })), 25, 0, 0.88, true), staff(46, 0, 60, { lean: -7, rags: true }), box(-18, -36, 36, 3.4, "#d9c9a4"), bar([[-13, -33], [-13, 0]], 2.8, "#8a7a63"), bar([[13, -33], [13, 0]], 2.8, "#8a7a63"), box(-5, -53, 10, 17, "#aeb6bd"), box(-3.4, -45, 7, 8, "#3a2517"), box(-6.4, -55, 13, 3.6, "#dfe4e8"), cup(-12.6, -36), cup(10, -36)],
  // By the river the old man of the kitchen walks upright with the same stick. Its fork is of gold, and
  // she keeps hold of her son's hand (pp. 284-286).
  "zwart-unmasked": () => [light(2, -48, 48, 58, "#dfe9d6"), facet([[-48, 1], [-48, -9], [-16, -13], [16, -10], [49, -14], [49, 1]], "#46606a"), strokes([[[-38, -6], [-24, -7]], [[-8, -8], [8, -7]], [[20, -8], [36, -10]]], 1.6, "#a9c6c9"), set(folk("bax", { arms: [[[8, -62], [12, -46]], [[-5, -64], [-7, -48]]] }), -36, 0, 0.88), set(folk("martha", { hem: [-12, 13, -27], arms: [[[10, -65], [15, -52]], [[-9, -62], [-15, -47]]] }), -11, 0, 0.88), staff(40, 0, 78, { gold: true }), opalFringe(set(folk({ ...LOOKS.nick, w: LOOKS.zwart.w, s: LOOKS.zwart.s }, { chest: [0, -81], tilt: -4, arms: [[[13, -64], [18, -52]], [[-13, -68], [-18, -74]]] }), 21, 0, 0.98, true), { d: 1.2 })],
};

// ── The letters themselves, each with a crease wherever the sheet was folded ──
function letters(show) {
  return LETTERS.map(([[x0, x1], told], n) => {
    const names = Object.keys(told), xs = names.map((e) => told[e]), folds = [x0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), x1];
    return names.map((e, i) => {
      const [a, b] = [folds[i], folds[i + 1]], s = i % 2 ? 3 : -3;
      return show(e, flat([[a + 1, GROUND + 3], [b + 4, GROUND + 3], [b + 4, GROUND + DEEP + 4], [a + 1, GROUND + DEEP + 4]], NIGHT.sky[0]), flat([[a, GROUND], [b, GROUND], [b, GROUND + DEEP - (i === names.length - 1 ? 0 : s)], [a, GROUND + DEEP + (i ? s : 0)]], i % 2 ? ICE.crease : ICE.paper), i > 0 && strokes([[[a, GROUND + 1], [a, GROUND + DEEP]]], 1.4, ICE.edge), wrote(n, i, a, b));
    });
  });
}
// Lines that nobody can read, wherever the number of the letter does not stand.
function wrote(n, i, a, b) {
  const m = number(n), half = 36, y = GROUND + 23, runs = [[a + 8, Math.min(b - 8, m - half)], [Math.max(a + 8, m + half), b - 8]].filter(([p, q]) => q - p > 26);
  return runs.map(([p, q], j) => { const s = script([p, y], [q, y], { h: 3.6, seed: 40 + n * 7 + i * 3 + j, weight: 0.8, slant: n % 2 ? -1 : 1 }); return s.lines.length ? group(s.lines.map((l) => pen(l.points, l.weight, { tint: ICE.edge, press: [1, 1], curved: false }))) : null; });
}
const number = (n) => { const [[x0, x1]] = LETTERS[n]; return NUMBERED[n] ? AT[NUMBERED[n]] : (x0 + x1) / 2; };
// What is told on one sheet of paper stands in one letter.
const leaves = (letterOf) => Object.fromEntries(LETTERS.map(([, told], n) => [[...new Set(Object.keys(told).map(letterOf))].reduce((a, b) => { throw new Error(`One leaf holds ${a} and ${b}`); }), { at: [number(n), GROUND + 23.4], size: 16.1, kind: "plain" }]));

const paint = (show) => group(letters(show), Object.entries(AT).map(([e, x]) => show(e, place(group(scenes[e]()), x, GROUND), mark([x, GROUND], TWINS.includes(e), TWINS.includes(e) ? RED.bright : DARK))));

module.exports = { GROUND, NAMES, LINE, AT, HOLD, WORDS, scenes: paint, leaves };
