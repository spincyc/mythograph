// The Brother at the Gate: the timeline of Pirate Freedom, as one painted sheet.
//
// Two ages lie one above the other. One heavy line, the life of Chris, runs out of a garden,
// falls through a stone gate, winds three times through the age of pirates and climbs home out
// of a storm. From the plane a dashed line, his plan, turns back and breaks off.
//
// Every word comes from sources/pirate-freedom through tools/kit/source.js, and the people come
// from cast.js. This file holds shapes and positions only: the course of the line, where each
// event lies on it, and pictures. A page number stands beside what a picture takes from the book.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { weigh } = require("../../kit/write");
const { timelineSheet, writeTimeline } = require("../../kit/sheets/timeline");
const letters = require("../../../atlas/render/labels");
const { LOOKS, POSES, person, spots, roundel } = require("./cast");
const { GROUP, loadSourceGroup, loadPirateFreedomSheet, resolveSheetDir, writeStage } = require("./common");

const SHEET = "pirate-freedom-timeline";
const { group, belongs, place, shade, times, dice, dist, smooth, ribbon } = K;
const { facet, soft, shadow, pen, strokes, joined, glow } = P;

// ── Colours: plaster and sun above, deep water below, and one red for one life ──
const RED = "#cf4a2c", LIT = "#f39c76", INK = "#2b1d16", CREAM = "#f6e6c2", GOLD = "#eebf57";
const SKY = ["#efdcb0", "#f3e3bd", "#f7ebd0", "#f9f0da", "#f6e7c6"];
const PLASTER = "#f4ead4", STONE = "#bfa77e", EARTH = "#dcbc86", TILE = "#b9805a", LEAF = "#74854f";
const SEA = [["#14394a", "#35747e"], ["#113345", "#2d6875"], ["#0e2a39", "#265a69"]], ABYSS = "#0b2230", DEEP = "#17313f", FOAM = "#d5e6da";
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ── The one line, and the plan that leads back ──
const COURSE = [
  [806, 330], [700, 325], [600, 321], [520, 326], [440, 320], [360, 325], [280, 321], [200, 325], [152, 336], [132, 372], [124, 424], [134, 474], [180, 502],
  [270, 508], [400, 500], [530, 508], [660, 501], [790, 508], [910, 501], [1010, 506], [1092, 520], [1136, 560], [1138, 628], [1098, 672], [1010, 688],
  [890, 682], [760, 690], [630, 682], [500, 690], [370, 683], [240, 690], [140, 700], [84, 738], [78, 800], [116, 848], [200, 868],
  [330, 864], [460, 871], [590, 864], [720, 871], [850, 864], [980, 870], [1096, 862], [1168, 822], [1206, 752], [1194, 664], [1222, 580], [1208, 496], [1234, 424],
  [1226, 366], [1184, 338], [1110, 331], [1030, 337], [950, 329], [890, 306], [868, 264], [888, 218], [950, 199], [1050, 203], [1140, 197], [1230, 202], [1308, 190], [1346, 156], [1336, 116], [1300, 98], [1262, 94],
];
const LIFE = smooth(COURSE, 6);
const BACK = [[1202, 72], [1090, 52], [960, 43], [780, 41], [640, 51], [560, 74], [494, 108], [458, 156], [444, 204]];
const AHEAD = [[1214, 76], [1246, 50], [1300, 46], [1346, 72], [1364, 130], [1370, 260], [1366, 420], [1370, 600], [1370, 790], [1363, 836], [1322, 868], [1250, 882], [1186, 880], [1148, 867]];
const OWED = [[360, 436], [390, 418], [470, 413], [640, 417], [820, 412], [1000, 417], [1118, 415], [1162, 438], [1172, 520], [1160, 620], [1168, 690], [1148, 746], [1112, 768], [1086, 786], [1077, 816]];
// The point of the life nearest to a wish.
const onLife = (wish) => LIFE.reduce((best, p, i) => (dist(p, wish) < best.d ? { d: dist(p, wish), i } : best), { d: Infinity });

// ── Where each event lies: near this point of the line, and its name about this middle ──
// The name hangs under its mark, or with up it stands above. wrap is the letters to a line.
const EVENTS = {
  "pf-nj-cuba": { on: [806, 330], x: 800, wrap: 28, y: 363, size: 16.6 },
  "pf-summers-recall": { on: [650, 323], x: 655, wrap: 13 },
  "pf-lessons": { on: [528, 325], x: 552, wrap: 19 },
  "pf-monastery": { on: [398, 322], x: 426, wrap: 20 },
  "pf-abbot-gate": { on: [216, 324], x: 279, wrap: 22, y: 336, size: 18.6 },
  "pf-gate-slip": { on: [150, 490], x: 150, wrap: 17, y: 519 },
  "pf-stolen-chicken": { on: [308, 505], x: 300, wrap: 17 },
  "pf-water-for-slaves": { on: [416, 502], x: 416, wrap: 13 },
  "pf-veracruz-burt": { on: [526, 507], x: 524, wrap: 14 },
  "pf-spain-estrellita": { on: [634, 502], x: 636, wrap: 14 },
  "pf-burt-captures": { on: [744, 505], x: 742, wrap: 14 },
  "pf-new-ark": { on: [856, 504], x: 847, wrap: 14 },
  "pf-jib-sail": { on: [962, 503], x: 962, wrap: 17 },
  "pf-marooned": { on: [1074, 516], x: 1068, wrap: 17, y: 551 },
  "pf-tortuga-magdelena": { on: [1050, 684], x: 1056, wrap: 19 },
  "pf-novia-disguise": { on: [925, 684], x: 925, wrap: 15 },
  "pf-fat-virgin-azuka": { on: [800, 689], x: 800, wrap: 15 },
  "pf-michet-murder": { on: [675, 684], x: 675, wrap: 15 },
  "pf-burt-cape-horn": { on: [545, 688], x: 545, wrap: 16 },
  "pf-novia-reveal": { on: [400, 684], x: 400, wrap: 17 },
  "pf-cow-island-fire": { on: [215, 692], x: 226, wrap: 19, y: 715 },
  "pf-portobello": { on: [175, 864], x: 172, wrap: 22 },
  "pf-maracaibo": { on: [312, 865], x: 312, wrap: 12 },
  "pf-callao-fight": { on: [440, 870], x: 436, wrap: 19 },
  "pf-rio-hato": { on: [580, 865], x: 578, wrap: 22 },
  "pf-burt-dies": { on: [704, 870], x: 704, wrap: 14 },
  "pf-lady-at-the-inn": { on: [806, 867], x: 808, wrap: 14 },
  "pf-veracruz-wedding": { on: [920, 867], x: 922, wrap: 14 },
  "pf-ignacio-guards": { on: [1062, 866], x: 1060, wrap: 20, y: 879 },
  "pf-gulf-return": { on: [1219, 592], x: 1284, wrap: 18, y: 634 },
  "pf-seminary": { on: [1112, 331], x: 1108, wrap: 15 },
  "pf-preface": { on: [980, 332], x: 980, wrap: 22 },
  "pf-scully-study": { on: [868, 264], x: 934, wrap: 16, y: 250 },
  "pf-plan-ready": { on: [952, 200], x: 950, wrap: 18, up: true },
  "pf-news-from-cuba": { on: [1052, 203], x: 1056, wrap: 17 },
  "pf-no-trip-to-new-jersey": { on: [1112, 199], x: 1112, wrap: 20, up: true },
  "pf-capt-cos-web": { on: [1172, 199], x: 1178, wrap: 15 },
  "pf-priest-miami": { on: [1262, 202], x: 1296, wrap: 17 },
  "pf-ignacio-plan": { on: [1262, 94], x: 1110, wrap: 27, y: 84 },
};
// The few that carry the question of the sheet are set large: the beginning, the gate, and every
// place where the two of them meet or the two ages touch.
const GREAT = ["pf-nj-cuba", "pf-abbot-gate", "pf-gate-slip", "pf-stolen-chicken", "pf-new-ark", "pf-veracruz-wedding", "pf-ignacio-guards", "pf-gulf-return", "pf-ignacio-plan"];
const SMALL = 16, LARGE = 19.5;
for (const [id, spot] of Object.entries(EVENTS)) spot.size ??= GREAT.includes(id) ? LARGE : SMALL;
// The longest names of the crowded rows, shorter, so that all can be set larger. The note says the rest.
const NAMES = {
  "pf-burt-captures": "Burt’s pirates take the Santa Charita", "pf-marooned": "Burt leaves Chris on Hispaniola",
  "pf-lady-at-the-inn": "A lady is hiding at the inn", "pf-scully-study": "Bishop Scully asks about pride",
};
const ERAS = {
  "boyhood-cuba": { at: [800, 358], size: 17.2 }, "brig-to-marooned": { at: [587, 434], size: 17.2 }, "magdelena-galley": { at: [852, 600], size: 17.2 }, "main-to-veracruz": { at: [446, 772], size: 17.2 }, "parishes-miami": { at: [1004, 308], size: 17.2 },
};
// The three links that stand on the sheet at rest. The painting holds their lines. The other
// eight open when their event is chosen.
const LEADS = {
  "tl-lnk-14": { via: BACK, painted: true, at: [562, 60], angle: -19, size: 16.5 },
  "tl-lnk-15": { via: AHEAD, painted: true, at: [1268, 908], size: 16.5 },
  "tl-lnk-11": { via: OWED, painted: true, at: [830, 431], size: 16 },
};
// These three would run through a name on the shortest way.
const ROUND = {
  "tl-lnk-03": { via: [[770, 452], [882, 478], [900, 530], [902, 590]] },
  "tl-lnk-06": { via: [[900, 352], [806, 470], [800, 556], [800, 596], [752, 636]] },
  "tl-lnk-18": { via: [[1234, 222], [1238, 270], [1264, 330], [1266, 430], [1244, 530]] },
};
// The colour in which the reader follows each tour along the red line.
const TRAIL = { "pf-life": "#26315f", "pf-ignacio": "#7a2f7f", "pf-writing": "#1f6654", "pf-novia": "#9a5a12" };

// ── Strokes ──
// A dashed line as one shape. The last strokes of a way that breaks off grow thin.
const strokesOf = (points, on = 17, off = 11) => {
  const out = [];
  let run = [], d = 0;
  smooth(points, 3).forEach((p, i, all) => {
    if (i) d += dist(all[i - 1], p);
    if (d % (on + off) < on) run.push(p);
    else if (run.length) { out.push(run); run = []; }
  });
  return [...out, run].filter((q) => q.length > 1).map((q) => [q[0], q[q.length >> 1], q.at(-1)]);
};
const dashes = (runs, w, tint, ends = false) => facet(joined(runs.map((q, i) => ribbon(q, w * (ends ? Math.min(1, 0.4 + (runs.length - 1 - i) * 0.2) : 1)))), tint, false);
const disc = (x, y, r, tint) => facet(P.circle(x, y, r, 14), tint);

// Someone who is there and is not known: one closed line round the whole of them, and nothing in it.
function outline(part, { w = 2.2, tint = RED } = {}) {
  const bodies = part.structures.filter((s) => !["shade", "glow"].includes(s.kind)).map((s) => (s.soft ? smooth([...s.points, s.points[0]], 3) : s.points));
  const all = bodies.flat(), g = 0.5, x0 = Math.min(...all.map((p) => p[0])) - 2, y0 = Math.min(...all.map((p) => p[1])) - 2;
  const nx = Math.ceil((Math.max(...all.map((p) => p[0])) - x0) / g) + 3, ny = Math.ceil((Math.max(...all.map((p) => p[1])) - y0) / g) + 3, on = new Uint8Array(nx * ny);
  for (const b of bodies) for (let j = 0; j < ny; j++) {
    const y = y0 + j * g, cuts = [];
    b.forEach((p, i) => { const q = b[(i + 1) % b.length]; if (p[1] > y !== q[1] > y) cuts.push(p[0] + ((y - p[1]) * (q[0] - p[0])) / (q[1] - p[1])); });
    cuts.sort((a, z) => a - z);
    for (let k = 0; k + 1 < cuts.length; k += 2) for (let i = Math.max(0, Math.ceil((cuts[k] - x0) / g)); i <= (cuts[k + 1] - x0) / g; i++) on[j * nx + i] = 1;
  }
  // Walk round every body of cells, and keep the longest way.
  const is = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && on[j * nx + i], next = new Map(), key = (i, j) => j * (nx + 1) + i, add = (a, b) => next.set(a, [...(next.get(a) || []), b]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (is(i, j)) {
    if (!is(i, j - 1)) add(key(i, j), key(i + 1, j));
    if (!is(i + 1, j)) add(key(i + 1, j), key(i + 1, j + 1));
    if (!is(i, j + 1)) add(key(i + 1, j + 1), key(i, j + 1));
    if (!is(i - 1, j)) add(key(i, j + 1), key(i, j));
  }
  let way = [];
  for (const start of [...next.keys()].sort((a, b) => a - b)) while (next.get(start)?.length) {
    const loop = [];
    for (let at = start; next.get(at)?.length; ) { loop.push([x0 + ((at % (nx + 1)) - 0.5) * g, y0 + (Math.floor(at / (nx + 1)) - 0.5) * g]); at = next.get(at).pop(); if (at === start) break; }
    if (loop.length > way.length) way = loop;
  }
  for (let k = 0; k < 4; k++) way = way.map((p, i) => { const a = way[(i + way.length - 1) % way.length], b = way[(i + 1) % way.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; });
  way = way.filter((_, i) => i % 4 === 0);
  // It is laid in two halves, so that it does not close on itself and fill.
  const m = way.length >> 1;
  return facet(joined([way.slice(0, m + 1), [...way.slice(m), way[0], way[1]]].map((q) => ribbon(q, w))), tint, false);
}

// ── Things ──
// A sailing ship of about 104 units, heading right.
function ship(x, y, { scale = 1, flip = false, hull = "#6e4a33", sails = "#efe2c2", rig = "ship", lamp = true, crosses = false } = {}) {
  const dark = shade(hull, 0.55), mast = (mx, top, w = 2) => pen([[mx, -8], [mx, top]], w, { tint: "#3a291f", press: [1, 0.6], curved: false });
  const sail = (mx, y0, y1, w) => [soft([[mx - w * 0.82, y0], [mx, y0 + 0.6], [mx + w * 0.86, y0], [mx + w * 1.12, (y0 + y1) / 2], [mx + w, y1], [mx, y1 - (y1 - y0) * 0.16], [mx - w, y1], [mx - w * 0.72, (y0 + y1) / 2]], sails),
    shadow([[mx - w * 0.82, y0], [mx - w * 0.2, y0 + 0.4], [mx - w * 0.06, (y0 + y1) / 2], [mx - w * 0.3, y1 - 2], [mx - w, y1], [mx - w * 0.72, (y0 + y1) / 2]]), pen([[mx - w, y0 - 0.6], [mx + w, y0 - 0.6]], 1.4, { tint: "#3a291f", press: [0.6, 0.6] })];
  const three = (pts, t = sails) => [soft(pts, t)];
  // The cross that a Spaniard carries on her sails.
  const cross = (mx, my, u) => strokes([[[mx, my - u], [mx, my + u]], [[mx - u * 0.8, my - u * 0.2], [mx + u * 0.8, my - u * 0.2]]], u * 0.34, "#a8402f");
  const deck = {
    brig: () => [mast(-20, -84), mast(24, -80), sail(-20, -78, -58, 13), sail(-20, -56, -24, 19), sail(24, -74, -56, 12), sail(24, -54, -23, 17), three([[72, -31], [28, -68], [36, -30], [52, -27]])],
    ship: () => [mast(-29, -62), mast(0, -90), mast(27, -76), three([[-29, -58], [-12, -24], [-48, -20], [-42, -34]]), sail(0, -84, -62, 12), sail(0, -60, -25, 18), sail(27, -70, -52, 10), sail(27, -50, -23, 15), three([[70, -31], [31, -66], [36, -30], [50, -27]]), facet([[0, -90], [-14, -87], [-9, -84.6], [-15, -82], [0, -83]], GOLD), crosses && [cross(0, -44, 9), cross(27, -38, 7)]],
    // One mast with a four-cornered sail on a long boom. The jib is set on the forestay: a corner at the
    // masthead, one at the end of the bowsprit and one at a cleat on the deck (pp. 76-77).
    sloop: () => [rod([4, -8], [4, -81], 2.5, "#a07a50"), three([[2.6, -60], [2.6, -20], [-50, -19], [-27, -77]], "#cfb27c"), strokes([[[4, -60], [-30, -79]], [[4, -18], [-54, -17]]], 2, "#a07a50"),
      three([[8.6, -76.4], [70, -34.6], [44, -25], [15, -21], [16, -46]], "#fff6df"), rod([4.6, -80], [75, -31.6], 1.2, "#a07a50"), rod([15, -21], [11, -13], 1.2, "#a07a50")],
  }[rig];
  return place(group(
    pen([[48, -17], [74, -32]], 2, { tint: "#3a291f", press: [1, 0.4] }), deck(),
    soft([[-48, -31], [-47, -18], [-41, -5], [-26, 5], [14, 6], [36, 1], [50, -12], [57, -21], [44, -17], [27, -13], [-12, -12.5], [-16, -20], [-32, -22], [-35, -31]], hull),
    shadow([[-41, -5], [-26, 5], [14, 6], [36, 1], [50, -12], [34, -6], [10, -2], [-22, -2], [-44, -14]]),
    strokes([[[-44, -15], [46, -13]], [[-40, -9], [40, -7]], [[-46, -24], [-34, -24]]], 1.2, dark),
    rig !== "sloop" && facet(joined(times(6, (i) => K.box(-24 + i * 10, -10.4 + Math.abs(i - 2.5) * 0.2, 4, 3.6))), dark, false),
    lamp && [facet(joined([K.box(-45, -28, 3, 4), K.box(-40, -28, 3, 4)]), GOLD, false), glow(P.circle(-46, -30, 11), "#ffd98a")],
  ), x, y, { scale, flip });
}
const foam = (x, y, w, seed = 3) => { const rnd = dice(seed); return facet(joined(times(Math.round(w / 10), (i, n) => { const u = x - w / 2 + (w * (i + 0.5)) / n; return P.ellipse(u, y - rnd(0, 2.6), rnd(4, 8), rnd(1.4, 3), 7); })), FOAM, false); };
// Low ground that rises out of the water to carry a scene.
const islet = (x0, x1, y, h = 9, tint = "#a98f62") => [soft([[x0, y + 3], [x0 + (x1 - x0) * 0.08, y - h * 0.5], [x0 + (x1 - x0) * 0.24, y - h * 0.94], [(x0 + x1) / 2, y - h], [x1 - (x1 - x0) * 0.2, y - h * 0.9], [x1 - (x1 - x0) * 0.06, y - h * 0.4], [x1, y + 3]], tint), shadow([[(x0 + x1) / 2, y - h * 0.6], [x1 - (x1 - x0) * 0.1, y - h * 0.6], [x1, y + 3], [(x0 + x1) / 2 - 14, y + 3]])];
function palm(x, y, h = 60, { lean = 8, tint = LEAF, trunk = "#8a6a46" } = {}) {
  const top = [x + lean, y - h], r = h * 0.44;
  return [facet(ribbon(smooth([[x, y], [x + lean * 0.2, y - h * 0.4], [x + lean * 0.7, y - h * 0.8], top], 7), h * 0.085, h * 0.045), trunk, false),
    [200, 168, 232, 268, 312, 345, 14].map((a, i) => { const tip = P.polar(...top, r * (i % 2 ? 0.94 : 1.08), a); return soft(P.leaf(top, [tip[0], tip[1] + r * 0.3], r * 0.24, (tip[0] < top[0] ? -1 : 1) * r * 0.22), i % 2 ? tint : shade(tint, 0.76)); })];
}
// A plain house with a lit side, a shaded side and a tiled or thatched roof.
const house = (x, y, w, h, { wall = PLASTER, roof = TILE, doors = 1, lit } = {}) => [K.shape(K.box(x, y - h, w, h), "facet", wall), K.shape(K.box(x + w * 0.66, y - h, w * 0.34, h), "shade"),
  facet([[x - 3, y - h], [x + w * 0.16, y - h * 1.5], [x + w * 0.86, y - h * 1.5], [x + w + 3, y - h]], roof, false), strokes(times(Math.round(w / 6), (i) => [[x + 4 + i * 6, y - h * 1.46], [x + 1 + i * 6, y - h * 1.03]]), 0.8, shade(roof, 0.6)),
  facet(joined([...times(doors, (i) => K.box(x + (w * (i + 0.5)) / doors - w * 0.08, y - h * 0.58, w * 0.16, h * 0.58)), K.box(x + w * 0.1, y - h * 0.68, w * 0.12, h * 0.26)]), lit || "#4a3426", false)];
function pig(x, y, { scale = 1, flip = false, tint = "#c9907a" } = {}) {
  return place(group(facet(joined([K.box(-9, -5, 3, 5.4), K.box(-4, -5, 3, 5), K.box(5, -5, 3, 5.4), K.box(9, -5, 2.6, 5)]), shade(tint, 0.6), false),
    soft([[-13, -9], [-9, -14.5], [2, -15.5], [11, -13.6], [15, -13], [20, -9.6], [22, -7.6], [21, -5.4], [15, -4.4], [8, -3.4], [-6, -3], [-12, -5]], tint), shadow([[-12, -5], [-6, -3], [8, -3.4], [15, -4.4], [6, -6.6], [-8, -7]]),
    soft([[12, -13], [15.6, -17], [16.4, -12]], shade(tint, 0.78)), pen([[-13, -10], [-16.6, -12], [-15, -14.4]], 1.2, { tint: shade(tint, 0.6) }), disc(17, -10.6, 0.8, INK)), x, y, { scale, flip });
}

// Someone far off, in one tone.
const tiny = (x, y, { turn = 0, tint = INK, scale = 1 } = {}) => place(facet(joined([P.circle(0, -27, 3.6, 8), ribbon([[0, -23], [0, -12]], 7.4, 5.4), ribbon([[-1, -22], [-8, -17], [-12, -24]], 2.6, 1.8), ribbon([[1, -22], [8, -18], [13, -23]], 2.6, 1.8), ribbon([[-1.6, -12], [-5, -6], [-9, 0]], 3.4, 2.4), ribbon([[1.6, -12], [5, -6], [4, 1]], 3.4, 2.4)]), tint, false), x, y, { turn, scale });

// ── The people ──
// Somebody of the cast in one state, with something changed for one picture.
const as = (who, state, more) => ({ who, ...LOOKS[who], ...LOOKS[who].states?.[state], ...more });
const captainChris = as("chris", "captain", { sling: false, sword: false });
const rod = (from, to, w, tint) => pen([from, to], w, { tint, press: [1, 1], curved: false });
// Brother Ignacio, tall and thin (p. 310). weeping: he holds a hand before his eyes.
function brother(x, y, { state = "brother", scale = 0.74, tint, w, weeping, more, ...o } = {}) {
  const how = { x, y, scale, fine: false, ...o };
  if (weeping) { const eye = spots("ignacio", { ...how, state }).eye; how.to = [eye[0] + (o.flip ? -2.6 : 2.6), eye[1] + 3]; }
  return outline(group(person("ignacio", { ...how, state }), more), { tint, w });
}
// How somebody holds a musket to the shoulder, runs, or falls to a blow.
const AIM = { legs: [[[8, -27], [12, -3.4]], [[-4.4, -27], [-9, -3.4]]], hands: [[25, -73], [11, -69]], tilt: 3 };
const RUN = { hip: [0, -51], chest: [8, -78], legs: [[[15, -37], [23, -14], -8], [[-3, -29], [-19, -20], 48]], hands: [[-12, -62], [27, -72]] };
const musket = group(rod([4, -1], [46, -6], 2.2, "#8b9297"), pen([[-13, 5], [2, 0], [16, -2]], 4.2, { tint: "#6b4426", press: [1, 0.7], curved: false }));

// ── The two ages ──
function grounds() {
  const lower = (from, to) => LIFE.slice(onLife(from).i, onLife(to).i + 1);
  const crests = [[[0, 520], [60, 512], ...lower([190, 503], [1092, 520]), [1180, 540], [1400, 520]], [[0, 700], [60, 704], ...lower([1098, 672], [140, 700]).reverse(), [1180, 690], [1400, 700]], [[0, 866], [60, 860], ...lower([200, 868], [1096, 862]), [1180, 866], [1400, 860]]];
  const roof = smooth([[0, 409], [90, 403], [200, 409], [360, 401], [520, 410], [700, 402], [880, 411], [1040, 403], [1160, 411], [1300, 405], [1400, 409]], 16), rnd = dice(17);
  const blend = (a, b, t) => times(46, (i) => { const x = (1400 * i) / 45, up = K.heightAt(a, x), low = K.heightAt(b, x); return [x, up + (low - up) * t + Math.sin(i * 0.9 + t * 9) * 3.2]; });
  const strip = (top, crest, [dark, light]) => [facet([...top, [1400, 960], [0, 960]], dark, false), times(4, (i) => facet([...blend(top, crest, 0.56 + i * 0.11), [1400, 960], [0, 960]], mix(dark, light, (i + 1) / 4), false)),
    // The water is deep and dark under the land and under the road.
    shadow([...top.filter((_, i) => i % 3 === 0), top.at(-1), ...blend(top, crest, 0.53).reverse().filter((_, i) => i % 2 === 0 || i === 45)], false),
    strokes(times(28, () => { const x = rnd(20, 1340), t = rnd(0.55, 0.96), up = K.heightAt(top, x), low = K.heightAt(crest, x), y = up + (low - up) * t; return [[x, y], [x + rnd(14, 44), y + rnd(-1, 1)]]; }), 1.3, mix(light, FOAM, 0.42))];
  return { roof, art: [
    S.atmosphere(SKY, { box: [0, 0, 1400, 420], seed: 4, drift: 9 }),
    facet([...smooth([[0, 330], [180, 326], [420, 330], [700, 324], [900, 332], [1150, 330], [1400, 326]], 24), [1400, 440], [0, 440]], EARTH, false),
    strip(roof, crests[0], SEA[0]), strip(crests[0], crests[1], SEA[1]), strip(crests[1], crests[2], SEA[2]), facet([...crests[2], [1400, 960], [0, 960]], ABYSS, false), shadow([...crests[2].filter((_, i) => i % 3 === 0), [1400, 860], [1400, 960], [0, 960]], false),
    // Havana in our own time, far off in the sun.
    facet(joined([...[[706, 26, 20], [728, 20, 32], [747, 26, 25], [772, 13, 52], [787, 24, 28], [812, 34, 20], [847, 16, 38], [862, 22, 17]].map(([x, w, h]) => K.box(x, 331 - h, w, h + 4)), [...K.arc(829, 312, 13, 14, 180, 360, 10), [842, 314], [816, 314]], [[772, 280], [778.5, 268], [785, 280]]]), mix(EARTH, SKY[3], 0.45), false),
    // The upper age ends in a broken edge, and what hangs under it is in shadow.
    facet([...roof, ...[...roof].reverse().map(([x, y], i) => [x, y - 5 - 3 * Math.sin(i * 1.7)])], shade(EARTH, 0.62), false),
    strokes(times(54, () => { const x = rnd(10, 1390), y = K.heightAt(roof, x); return [[x, y - 6], [x - rnd(2, 6), y - rnd(9, 14)]]; }), 1, shade(EARTH, 0.66)),
  ] };
}

function garden(show) {
  const y = 322, wall = [[182, 224], [250, 228], [330, 224], [420, 228], [500, 225], [552, 229]];
  const casino = { s: 1, w: [19, 15, 14], skin: LOOKS.chris.skin, hair: "#2a211d", nose: "straight", style: "close", wear: "suit", top: ["#6b7b8c", "#4a5867"], under: CREAM, legs: ["#6b7b8c", "#4a5867"], cut: "long", feet: "shoes" }, hands = [774, y - 27];
  // A wristwatch, further gone each time.
  const watch = (x, by, gone) => { const t = (c) => mix(c, PLASTER, gone); return place(group(facet([[-3.6, -19], [3.6, -19], [4.4, -7], [4.4, 7], [3.4, 20], [0, 23], [-3.4, 20], [-4.4, 7], [-4.4, -7]], t("#5a3a25"), false), disc(0, 0, 7.6, t("#c79a3e")), disc(0, 0, 5.8, t("#fffaf0")), strokes([[[0, 0], [0, -4.4]], [[0, 0], [3, 1.4]]], 1.2, t(INK))), x, by, { turn: -8 }); };
  return [
    // The monastery: a white wall, a church with a tower, and trees.
    S.pool(404, 82, 84, "#ffe9a0"), disc(404, 82, 20, "#fbe2a0"), palm(498, 232, 58, { lean: 7 }),
    K.shape(K.box(296, 168, 118, 74), "facet", shade(PLASTER, 0.95)), facet([[288, 170], [312, 140], [398, 140], [422, 170]], TILE, false), strokes(times(15, (i) => [[316 + i * 5.6, 142], [298 + i * 8, 168]]), 0.9, shade(TILE, 0.65)),
    K.shape(K.box(262, 118, 40, 124), "facet", PLASTER), K.shape(K.box(288, 118, 14, 124), "shade"), facet([[256, 120], [282, 90], [308, 120]], TILE, false), pen([[282, 90], [282, 74]], 1.8, { tint: INK, press: [1, 1] }), pen([[276, 80], [288, 80]], 1.8, { tint: INK, press: [1, 1] }),
    K.arch(273, 130, 18, 26, { kind: "facet", tint: "#6b5038" }), soft([[277, 150], [279, 140], [282, 137], [285, 140], [287, 150]], GOLD),
    facet(joined([K.opening(316, 184, 11, 26), K.opening(344, 184, 11, 26), K.opening(372, 184, 11, 26)]), "#7b5f44", false),
    facet([...smooth(wall, 14), [552, 322], [182, 322]], PLASTER, false), facet([...smooth(wall, 14).map(([x, v]) => [x, v - 5]), ...smooth(wall, 14).reverse().map(([x, v]) => [x, v + 3])], TILE, false),
    K.shape(K.box(544, 220, 15, 104), "facet", shade(PLASTER, 0.9)), facet([[540, 221], [551.5, 210], [563, 221]], TILE, false),
    shadow([[182, 300], [559, 304], [559, 324], [182, 324]], false),
    // He comes out of the city at his father's hand, and later he waits for him with his bag packed (pp. 17-18).
    show("pf-nj-cuba", person(casino, { x: 789, y, scale: 0.58, pose: "walk", flip: true, to: hands }), person(as("chris", "boy", { s: 0.68, bag: false }), { x: 764, y, scale: 0.56, pose: { ...RUN, hip: [0, -50], chest: [1, -78], legs: [[[9, -29], [11, -3.6], -4], [[-1, -27], [-10, -8], 28]], hands: [[9, -48], [(764 - hands[0]) / 0.381, (hands[1] - y) / 0.381]] }, flip: true, fine: false })),
    show("pf-summers-recall", person("chris", { state: "boy", x: 640, y, scale: 0.57 })),
    // The garden and the pigs, at which the two of them worked together (pp. 18, 310).
    show("pf-lessons", times(2, (i) => strokes(times(7, (k) => [[428 + k * 8 + i * 4, y - 4 - i * 6], [425 + k * 8 + i * 4 + (k % 2) * 5, y - 16 - i * 6]]), 2.8, i ? LEAF : shade(LEAF, 0.8))),
      pig(533, y - 3, { scale: 0.84, tint: "#b98472" }), pig(507, y - 2, { scale: 1.02, flip: true }),
      brother(410, y - 7, { scale: 0.76, to: [433, y - 48] }), rod([435, y - 70], [430, y - 7], 2.2, RED), pen([[429, y - 8], [440, y - 6]], 3.6, { tint: RED, press: [1, 0.5], curved: false }),
      person(as("chris", "boy", { bag: false }), { x: 461, y: y - 1, scale: 0.62, pose: { ...POSES.kneel, hands: [[22, -30], [25, -17]] }, flip: true, tilt: 14 })),
    show("pf-monastery", watch(378, y - 34, 0), watch(354, y - 36, 0.45), watch(332, y - 38, 0.74)),
  ];
}

function gate(show) {
  // It stands in both ages, and the lower one can be seen through it.
  const hole = [[96, 411], ...K.arc(130, 249, 34, 34, 180, 360, 16), [164, 411]];
  const course = (x, y, w, n, h) => times(n, (i) => K.box(x + (i % 2 ? 2 : 0), y + i * h, w - (i % 2 ? 4 : 0), h - 1.6));
  return [
    facet([[66, 411], [66, 212], [82, 192], [130, 178], [178, 192], [196, 212], [196, 411]], shade(STONE, 0.72), false),
    facet(joined([...course(69, 214, 25, 11, 17), ...course(167, 214, 26, 11, 17)]), STONE, false),
    facet(joined(times(11, (i) => { const a = 183 + i * 16, b = a + 13.4; return [P.polar(130, 250, 36, a), P.polar(130, 250, 60, a), P.polar(130, 250, 60, b), P.polar(130, 250, 36, b)]; })), mix(STONE, PLASTER, 0.35), false),
    facet([[60, 208], [80, 190], [130, 174], [180, 190], [202, 208], [198, 212], [130, 186], [64, 212]], TILE, false),
    pen([[130, 174], [130, 150]], 3, { tint: INK, press: [1, 1] }), pen([[121, 159], [139, 159]], 3, { tint: INK, press: [1, 1] }),
    facet(hole, DEEP, false), [[318, 0.5], [336, 0.32], [356, 0.16], [378, 0]].map(([v, t], i) => facet([...smooth([[96, v + (i % 2) * 3], [112, v - 1.5], [130, v + 2], [148, v - 1], [164, v + 3 - (i % 2) * 3]], 5), [164, 411], [96, 411]], mix(DEEP, SEA[0][1], t), false)),
    facet(joined(times(9, (i) => P.diamond(104 + ((i * 23) % 54), 238 + ((i * 31) % 70), 1.2, 1.8))), CREAM, false),
    shadow([[164, 411], ...K.arc(130, 249, 34, 34, 360, 304, 6), [152, 250], [152, 411]], false),
    // He turns back to wave, with his little bag, and the brother is crying (p. 21).
    show("pf-abbot-gate", brother(236, 316, { scale: 0.78, flip: true, weeping: true, tilt: 20 }), facet(joined([[219, 250], [221, 260], [217, 268]].map(([a, b]) => [[a, b - 3.4], [a + 1.9, b + 0.6], [a, b + 2.4], [a - 1.9, b + 0.6]])), "#3f7f92", false), person("chris", { state: "boy", x: 134, y: 340, scale: 0.72, pose: { hip: [0, -51], chest: [1.6, -79], legs: [[[7, -27.6], [11, -3.4]], [[-3.6, -27], [-8, -3.6]]], hands: [[-9, -50], [19, -101]] } })),
  ];
}

function hispaniola(show) { // From Havana to Hispaniola, on the first swell.
  const y = 506, seller = { s: 0.8, w: [25, 28, 29], skin: ["#b87c50", "#8e5b38"], hair: "#241a16", nose: "snub", round: true, style: "bandana", cloth: "#d9cba6", woman: true, wear: "gown", top: ["#a4603a", "#7a4327"], short: true, apron: "#e6dabb", feet: "bare" };
  const mason = { s: 0.95, w: [18, 12, 12], skin: ["#a8683f", "#7d4a2c"], hair: "#110d0d", nose: "straight", style: "close", wear: "bare", top: ["#a8683f", "#7d4a2c"], legs: ["#e0d3b0", "#b3a47e"], cut: "breeches", feet: "bare" };
  const rower = (tint) => ({ s: 0.96, w: [18, 13, 13], skin: ["#c48e66", "#94643f"], hair: "#3a2a20", nose: "plain", style: "cloth", cloth: "#7b6a50", wear: "shirt", top: [tint, shade(tint, 0.7)], legs: ["#5a5148", "#3f3831"], cut: "breeches", feet: "bare" });
  return [
    show("pf-gate-slip", islet(176, 392, y, 8), house(196, y - 6, 30, 22, { wall: "#a98a62", roof: "#7d6848", lit: "#2b1d16" }), house(230, y - 8, 24, 26, { wall: "#b99a70", roof: "#6d5a40", lit: "#2b1d16" }), palm(186, y - 4, 58, { lean: -7, tint: "#5f7d5a" })),
    // The market in Havana: a thin man is waiting for his chicken, the woman strikes with her stick, and the boy is off with it (pp. 22-23).
    show("pf-stolen-chicken", brother(273, y - 6, { state: "sailor", scale: 0.76, tint: LIT, pose: { ...RUN, hip: [0, -51], chest: [1, -79], legs: [[[4.6, -27], [7, -3.4]], [[-2.6, -27], [-5, -3.4]]], hands: [[10, -50], [25, -72]] } }),
      person(seller, { x: 312, y: y - 6, scale: 0.68, to: [327, y - 66], hold: rod([-3, 8], [18, -20], 2.6, "#8a5c34") }),
      person(as("chris", "boy", { bag: false }), { x: 350, y: y - 5, scale: 0.6, pose: RUN, hold: place(bird(0, 0, 1), 6, -5, { scale: 1.6 }) })),
    // Scaffolding round a church that slaves are building, and the sailor who has climbed it with a jug (p. 35).
    show("pf-water-for-slaves", facet([[402, y], [402, y - 42], [421, y - 62], [440, y - 42], [440, y]], "#b7a27c", false), shadow([[421, y], [421, y - 62], [440, y - 42], [440, y]], false), K.arch(414, y - 24, 13, 26, { kind: "facet", tint: "#3a2c22" }), rod([421, y - 62], [421, y - 75], 2, CREAM), rod([415.5, y - 70.5], [426.5, y - 70.5], 2, CREAM),
      strokes([...times(4, (i) => [[394 + i * 18, y], [394 + i * 18, y - 40]]), [[388, y - 28], [454, y - 28]], [[388, y - 27], [454, y - 27]], [[394, y - 2], [412, y - 26]], [[430, y - 26], [448, y - 2]]], 2, "#e0c795"),
      person("chris", { x: 402, y: y - 28, scale: 0.38, to: [414, y - 48], hold: soft([[-6, -9], [-3, -14], [4, -14], [7, -9], [9, 0], [5, 9], [-4, 9], [-8, 0]], "#c4703f") }), person(mason, { x: 432, y: y - 28, scale: 0.38, flip: true, to: [419, y - 46] })),
    // He swears in the dark, and Burt hails him from the stern of a boat with two men at the oars (pp. 38-39).
    show("pf-veracruz-burt", facet(joined([K.box(478, y - 15, 48, 4.4), K.box(484, y - 12, 4, 18), K.box(503, y - 12, 4, 18), K.box(519, y - 12, 4, 18)]), "#5d4532", false),
      person("chris", { x: 511, y: y - 15, scale: 0.46, to: [525, y - 55] }),
      person(rower("#7d7355"), { x: 566, y: y - 1, scale: 0.42, pose: "sit", seat: 9, flip: true }), person(rower("#6a5a4c"), { x: 581, y: y - 2, scale: 0.42, pose: "sit", seat: 9, flip: true }), person("burt", { x: 547, y: y - 3, scale: 0.46, flip: true, pose: { hands: [[12, -52], [22, -86]] } }),
      soft([[534, y - 15], [546, y - 8], [580, y - 8], [601, y - 16], [592, y + 3], [544, y + 3]], "#7b5439"), strokes([[[556, y - 14], [543, y + 5]], [[574, y - 14], [588, y + 5]]], 1.8, "#caa875")),
    // The maid winks at him over the cage (p. 45).
    show("pf-spain-estrellita", person("estrellita", { x: 619, y: y - 4, scale: 0.58 }), place(group(cage(0, 0)), 650, y - 3, { scale: 0.98 })),
    // A brig, with two square-rigged masts (p. 29).
    show("pf-burt-captures", ship(738, y + 1, { scale: 0.86, rig: "brig" }), foam(740, y + 2, 96, 5)),
    show("pf-new-ark", logbook(856, y - 7)),
    show("pf-jib-sail", ship(962, y + 1, { scale: 0.88, rig: "sloop" }), foam(958, y + 2, 70, 7)),
    // Barefoot in slops, with the musket stood on its butt (p. 78).
    show("pf-marooned", islet(1034, 1124, y + 15, 9, "#c9ab73"), palm(1106, y + 9, 66, { lean: -7, tint: "#5f7d5a" }), person("chris", { x: 1066, y: y + 7, scale: 0.68, to: [1080, y - 34], hold: group(rod([0, 24], [0.6, -34], 2.2, "#9aa2a7"), rod([-1, 58], [0, 6], 3.8, "#6b4426")) })),
  ];
}
const bird = (x, y, s = 1) => place(group(soft([[-11, -2], [-6, -8], [3, -8], [10, -4], [12, 0], [6, 5], [-4, 5], [-10, 2]], "#d08a3e"), shadow([[-10, 2], [-4, 5], [6, 5], [12, 0], [2, 1]]), soft([[8, -3], [15, -7], [18, -5], [11, 0]], "#d99a4c"), disc(18.4, -6.4, 2, CREAM)), x, y, { scale: s });
const cage = (x, y) => [strokes([...times(7, (i) => [[x - 18 + i * 6, y], [x - 18 + i * 6, y - 40 - 14 * Math.sin((Math.PI * i) / 6)]]), [[x - 20, y], [x + 20, y]], [[x - 19, y - 38], [x + 19, y - 38]]], 1.8, GOLD), pen([[x - 4, y - 58], [x, y - 64], [x + 4, y - 58]], 1.8, { tint: GOLD }),
  soft([[x - 5, y - 32], [x, y - 37], [x + 6, y - 34], [x + 8, y - 28], [x + 6, y - 18], [x - 1, y - 8], [x - 8, y - 3], [x - 5, y - 15]], "#7fae5c"), soft([[x + 5, y - 34], [x + 11, y - 32], [x + 8, y - 27]], GOLD), shadow([[x - 5, y - 32], [x - 1, y - 22], [x - 8, y - 3], [x - 5, y - 15]]), disc(x + 2, y - 32, 1.1, INK), pen([[x - 12, y - 9], [x + 12, y - 9]], 2, { tint: "#a9773f", press: [1, 1] })];
const logbook = (x, y) => [facet([[x - 52, y + 2], [x - 50, y - 48], [x, y - 40], [x + 50, y - 48], [x + 52, y + 2], [x, y + 9]], "#5a3526", false), soft([[x - 48, y - 2], [x - 46, y - 50], [x - 24, y - 53], [x, y - 43], [x, y + 4], [x - 24, y - 5]], CREAM), soft([[x + 48, y - 2], [x + 46, y - 50], [x + 24, y - 53], [x, y - 43], [x, y + 4], [x + 24, y - 5]], shade(CREAM, 0.93)),
  shadow([[x, y - 43], [x + 9, y - 47], [x + 9, y], [x, y + 4]]), strokes([...times(6, (i) => [[x - 41, y - 43 + i * 6.4], [x - 7, y - 37 + i * 6.4]]), ...times(4, (i) => [[x + 8, y - 37 + i * 6.4], [x + 41, y - 43 + i * 6.4]])], 1.3, "#6b5140"),
  pen([[x + 30, y - 14], [x + 52, y - 48], [x + 62, y - 70]], 5, { tint: "#e9dcc0" }), pen([[x + 28, y - 11], [x + 40, y - 30]], 1.4, { tint: INK, press: [1, 1] })];

function captain(show) { // Captain of his own ships, on the second swell, sailing the other way.
  const y = 688, clasp = [676, y - 46], striker = 697;
  return [
    show("pf-tortuga-magdelena", ship(1040, y, { scale: 1, flip: true, crosses: true }), foam(1040, y + 1, 100, 9)),
    // She pushes back the cap, and there is her braid (p. 102).
    show("pf-novia-disguise", person("novia", { state: "boy", x: 926, y: y - 4, scale: 0.8, flip: true, pose: { hands: [[8, -49], [12, -94]], tilt: -7 } }), foam(925, y, 40, 4)),
    show("pf-fat-virgin-azuka", person("azuka", { state: "kitchen", x: 780, y: y - 4, scale: 0.7, to: [799, y - 38] }), [soft([[798, y - 56], [836, y - 60], [840, y - 18], [802, y - 14]], CREAM), strokes(times(5, (i) => [[805, y - 49 + i * 5.8], [i > 3 ? 820 : 831, y - 51.4 + i * 5.8]]), 1.3, "#6b5140"), disc(830, y - 24, 4.8, "#9c3a2a"), disc(812, y - 21, 5, GOLD), foam(808, y, 60, 6)]),
    // He keeps hold of the hand that he shakes, and swings the iron-tipped bar with his left (p. 132).
    show("pf-michet-murder", foam(678, y, 80, 8), person("michet", { x: 661, y: y - 4, scale: 0.74, to: clasp }),
      person(captainChris, { x: striker, y: y - 4, scale: 0.74, flip: true, tilt: 5, pose: { legs: AIM.legs, chest: [3, -78.6], hands: [[(striker - clasp[0]) / 0.8, (clasp[1] - y + 4) / 0.8], [7, -103]] }, hold: group(rod([-20, 8], [26, -11], 4, "#a5743f"), rod([25, -10.6], [38, -16], 4.6, "#c6cdd1")) })),
    show("pf-burt-cape-horn", chart(556, y - 6), person("burt", { x: 496, y: y - 4, scale: 0.76, to: [517, y - 46] })),
    // Two bags out of the false cabinet, and the knife (pp. 173-175).
    show("pf-novia-reveal", islet(326, 474, y - 2, 6, "#6d5038"),
      facet([[418, y - 74], [464, y - 74], [464, y - 6], [418, y - 6]], "#7a4c2c", false), facet([[423, y - 69], [459, y - 69], [459, y - 10], [423, y - 10]], "#2b1a12", false), S.pool(441, y - 28, 30, "#ffd98a"), facet([[464, y - 74], [477, y - 68], [477, y - 1], [464, y - 6]], "#93603a", false), strokes([[[423, y - 42], [459, y - 42]]], 2.6, "#7a4c2c"),
      sack(432, y - 9, 0.92), sack(450, y - 8, 0.92), pen([[453, y - 16], [450, y - 18], [447.6, y - 14.6], [450, y - 11.6], [453, y - 13], [450.6, y - 14]], 1.3, { tint: "#5a3a1c", press: [1, 1], curved: false }), coins(440, y - 4),
      person(as("estrellita", "", { fan: 0 }), { x: 345, y: y - 6, scale: 0.72, pose: { chest: [-5, -78], hands: [[14, -88], [17, -78]], tilt: -10 } }), person("novia", { x: 391, y: y - 6, scale: 0.84, flip: true, pose: { chest: [4, -78], legs: AIM.legs, hands: [[20, -66], [21, -92]] }, hold: group(rod([-4, 3], [3, -2], 3.4, "#5a3a25"), pen([[3, -2], [22, -13]], 3.4, { tint: "#dfe6ea", press: [1, 0.2], curved: false })) })),
    show("pf-cow-island-fire", burning(208, y)),
  ];
}
const sack = (x, y, s) => place(group(soft([[-9, 0], [-12, -9], [-7, -18], [-3, -21], [-5, -26], [4, -26], [3, -21], [8, -17], [12, -8], [9, 0]], "#c9a86a"), shadow([[2, 0], [5, -12], [8, -17], [12, -8], [9, 0]]), pen([[-4, -21], [4, -21]], 1.8, { tint: INK, press: [1, 1] })), x, y, { scale: s });
const coins = (x, y) => facet(joined(times(9, (i) => P.ellipse(x - 26 + ((i * 17) % 52), y + ((i * 5) % 4), 3.6, 2.1, 9))), GOLD, false);
const chart = (x, y) => [soft([[x - 48, y - 58], [x - 20, y - 61], [x + 48, y - 57], [x + 46, y - 30], [x + 49, y - 3], [x + 10, y], [x - 47, y - 2], [x - 45, y - 30]], "#e7d3a0"), soft([[x - 30, y - 58], [x - 16, y - 46], [x - 20, y - 30], [x - 6, y - 16], [x + 4, y - 2], [x + 44, y - 4], [x + 44, y - 40], [x + 20, y - 57]], "#b99a62"),
  dashes(strokesOf([[x - 16, y - 10], [x - 26, y - 26], [x - 24, y - 44], [x - 10, y - 52]], 5, 3), 1.8, "#7a4a2a"), disc(x - 10, y - 52, 3, GOLD), disc(x - 16, y - 9, 3, GOLD), facet([[x - 50, y - 60], [x - 44, y - 62], [x - 43, y], [x - 49, y + 1]], shade("#e7d3a0", 0.72), false), facet([[x + 46, y - 60], [x + 52, y - 59], [x + 52, y - 1], [x + 46, y - 1]], shade("#e7d3a0", 0.72), false)];
const flame = (x, y, w, h, lean, tint) => soft(P.flame(x, y, w, h, lean), tint);
// The Castillo Blanco: white, low and long, two raked masts, the fore slanting
// forward and the main back (p. 166), with their sails fore and aft, a long bowsprit (p. 148). The fire comes up through the hatch, and Jaime stands on the quarterdeck (pp. 218-219).
function burning(x, y) {
  const white = "#f1ead8", spar = "#c9b48c", sail = (a, b, c, d) => soft([a, b, c, d], "#d9cdb0");
  return [S.pool(x - 4, y - 48, 62, "#ffb45a"), S.pool(x - 4, y - 30, 46, "#ffd98a"),
    rod([x + 22, y - 12], [x + 29, y - 92], 2.6, spar), rod([x - 21, y - 12], [x - 29, y - 86], 2.6, spar), rod([x - 56, y - 17], [x - 88, y - 31], 2.4, spar),
    sail([x + 30, y - 78], [x + 56, y - 67], [x + 58, y - 33], [x + 26, y - 34]), rod([x + 30, y - 79], [x + 58, y - 67], 1.8, spar), rod([x + 25, y - 33], [x + 62, y - 32], 1.8, spar),
    sail([x - 27, y - 74], [x - 4, y - 66], [x + 6, y - 34], [x - 22.5, y - 34]), rod([x - 28, y - 75], [x - 3, y - 65], 1.8, spar),
    person("jaime", { x: x + 47, y: y - 21, scale: 0.4, flip: true }),
    soft([[x - 58, y - 18], [x - 30, y - 12.5], [x + 30, y - 12], [x + 31, y - 21], [x + 64, y - 24], [x + 60, y - 8], [x + 50, y + 4], [x - 36, y + 5], [x - 50, y - 4]], white),
    shadow([[x - 52, y - 6], [x + 58, y - 5], [x + 50, y + 4], [x - 36, y + 5]], false), strokes([[[x - 52, y - 11], [x + 58, y - 12]], [[x - 46, y - 4], [x + 56, y - 5]]], 0.9, "#9b988e"), facet(joined(times(4, (i) => K.box(x - 30 + i * 15, y - 9.6, 4.6, 3.8))), INK, false),
    [[-10, -10, 24, 64, -7], [8, -11, 20, 46, 3], [-26, -12, 16, 36, -5]].map(([dx, dy, w, h, l]) => [flame(x + dx, y + dy, w, h, l, "#d9652c"), flame(x + dx, y + dy, w * 0.62, h * 0.66, l * 0.6, "#f0a43e"), flame(x + dx, y + dy, w * 0.3, h * 0.36, 0, "#fbe08d")]), foam(x, y + 3, 110, 11)];
}

function mainland(show) { // With Burt's fleet, and the road to Veracruz, on the third swell.
  const y = 868, ring = [921, y - 52];
  const priest = { s: 0.97, w: [28, 32, 30], skin: LOOKS.chris.skin, hair: "#8d857c", nose: "big", round: true, style: "bald", smile: true, wear: "habit", top: ["#efe6d0", "#c7bb9c"], over: "#c08d32", feet: "shoes" };
  return [
    show("pf-portobello", islet(112, 256, y, 8, "#8a7a5a"), fort(118, y - 5)),
    show("pf-maracaibo", islet(266, 362, y - 1, 7, "#6b5a46"), house(274, y - 7, 26, 20, { wall: "#8f7a5c", roof: "#5b4636", lit: "#f0a43e" }), house(322, y - 7, 28, 24, { wall: "#9a8260", roof: "#5b4636", lit: "#f0a43e" }), [flame(294, y - 32, 16, 34, 5, "#d9652c"), flame(294, y - 32, 8, 18, 3, "#f4bd5c"), flame(340, y - 40, 18, 36, 6, "#d9652c"), flame(340, y - 40, 9, 18, 3, "#f4bd5c")]),
    // The Sabina with a painted cross (p. 224), and the big galleon (p. 295).
    show("pf-callao-fight", ship(384, y + 2, { scale: 0.56, lamp: false, crosses: true }), ship(466, y + 1, { scale: 0.9, flip: true, crosses: true, hull: "#7a4b2c" }), [cloudlet(422, y - 9, 7), cloudlet(429, y - 14, 5)], foam(434, y + 3, 130, 12)),
    // Shots from both sides of the mules: Chris and his men, and Lesage from the east (p. 301).
    show("pf-rio-hato", islet(524, 658, y - 1, 9, "#8d8455"), palm(526, y - 5, 52, { lean: 5, tint: "#557352" }), palm(650, y - 6, 60, { lean: -4, tint: "#5f7d5a" }), mule(577, y - 8, 1.05), mule(606, y - 9, 0.98),
      person(captainChris, { x: 540, y: y - 8, scale: 0.62, pose: AIM, hold: musket }), person("lesage", { x: 642, y: y - 8, scale: 0.62, flip: true, pose: AIM, hold: musket }), [cloudlet(578, y - 57, 5), cloudlet(604, y - 57, 5), cloudlet(612, y - 60, 4)]),
    // He kneels beside Burt and draws the maps out of the blue coat (pp. 303-304).
    show("pf-burt-dies", islet(664, 758, y + 1, 7, "#8d8455"), person(as("chris", "sailor"), { x: 684, y: y - 5, scale: 0.62, pose: "kneel", tilt: 12, to: [712, y - 26] }), place(person("burt", { scale: 0.62, pose: { hands: [[9, -62], [7, -66]] } }), 755, y - 10, { turn: -90 }),
      [soft([[708, y - 33], [727, y - 36], [728, y - 22], [711, y - 20]], "#e7d3a0"), strokes([[[713, y - 29], [724, y - 31]], [[714, y - 25], [721, y - 26.4]]], 1.2, "#7a4a2a")]),
    // A lady is hiding at the inn (p. 306).
    show("pf-lady-at-the-inn", islet(764, 980, y - 1, 6, "#a08a62"), house(776, y - 6, 66, 50, { wall: "#c9b48c", roof: "#8c5c40", lit: "#f6cf74" }), facet(K.box(781, y - 49, 23, 26), "#5a3a25", false), S.pool(792, y - 36, 24, "#ffd98a"), roundel("novia", { x: 792.5, y: y - 36, r: 10.4, ground: "#f6cf74", flip: true })),
    // The wedding, under the arch of the church. She is two months from her time (p. 310), and the priest is fat (p. 35).
    show("pf-veracruz-wedding", [facet([...K.arc(920, y - 54, 55, 54, 180, 360, 18), [975, y - 5], [865, y - 5]], "#d9c69c", false), facet([...K.arc(920, y - 52, 46, 44, 180, 360, 16), [966, y - 5], [874, y - 5]], "#4b3a34", false), S.pool(920, y - 50, 43, "#ffd98a")],
      person(priest, { x: 917, y: y - 13, scale: 0.82, pose: { hands: [[21, -75], [17, -73]] }, hold: group(facet([[-5, 3], [-4, -8], [5, -5], [14, -9], [13, 2], [5, 6]], "#7a2e22", false), facet([[-3, 1], [-3, -8], [5, -5.4], [12, -8.6], [12, 0.4], [5, 4]], "#fffaf0", false)) }), person(captainChris, { x: 901, y: y - 4, scale: 0.76, to: ring }), person("novia", { state: "wedding", x: 943, y: y - 4, scale: 0.84, flip: true, to: ring })),
    // The supper in Veracruz: the four of them eat, and drink a little wine (p. 310).
    show("pf-ignacio-guards", islet(978, 1144, y, 6, "#a08a62"), S.pool(1058, y - 50, 48, "#ffd98a"), strokes([984, 1016].flatMap((x) => [[[x, y - 25], [x, y - 4]], [[x, y - 25], [x + 20, y - 25]], [[x + 18, y - 24], [x + 18, y - 4]], [[x, y - 58], [x, y - 24]]]), 3.4, "#7a5230"),
      person("novia", { state: "wedding", x: 1055, y: y - 6, scale: 0.84, pose: "sit", seat: 24, to: [1073, y - 38] }), person(captainChris, { x: 1022, y: y - 5, scale: 0.82, pose: "sit", seat: 21, fine: false }),
      person(as("mahu", "manuel", { musket: false, machete: false }), { x: 990, y: y - 5, scale: 0.84, pose: "sit", seat: 21, fine: false, to: [1008, y - 47], hold: soft([[-3, -5], [3, -5], [2.4, 3], [-2.4, 3]], "#d9c07a") }),
      [facet([[1008, y - 34], [1098, y - 34], [1098, y - 29], [1008, y - 29]], "#c08a4c", false), strokes([[[1014, y - 30], [1013, y - 4]], [[1091, y - 30], [1093, y - 4]]], 3.6, "#7a5230"), bird(1081, y - 40, 0.95), rod([1043, y - 34], [1043, y - 44], 3, CREAM), flame(1043, y - 44, 4.6, 10, 0, "#fbe08d")],
      rod([1106, y - 21], [1128, y - 21], 3.4, "#7a5230"), strokes([[[1109, y - 20], [1108, y - 4]], [[1125, y - 20], [1126, y - 4]]], 3, "#7a5230"),
      brother(1117, y - 5, { state: "sailor", pose: "sit", seat: 23, flip: true, scale: 0.88, tint: LIT, to: [1092, y - 42] })),
  ];
}
const cloudlet = (x, y, r) => facet(joined([P.circle(x, y, r, 10), P.circle(x - r * 0.8, y + r * 0.3, r * 0.7, 9), P.circle(x + r * 0.7, y - r * 0.4, r * 0.7, 9)]), "#dcd9cb", false);
const mule = (x, y, s) => place(group(facet(joined([K.box(-13, -12, 3, 12), K.box(-8, -12, 2.6, 12), K.box(7, -12, 3, 12), K.box(12, -12, 2.6, 12)]), "#3d2f26", false), soft([[-16, -14], [-14, -22], [0, -22], [11, -23], [18, -32], [20, -38], [23, -33], [30, -27], [29, -24], [22, -25], [16, -14], [2, -11], [-12, -11]], "#6d5644"), shadow([[-16, -14], [-12, -11], [2, -11], [16, -14], [2, -16]]), K.shape(K.box(-9, -28, 13, 11), "facet", "#a9773f"), pen([[-9, -22], [4, -22]], 1.4, { tint: GOLD, press: [1, 1] })), x, y, { scale: s });
// The fort cut open. There is no rail on the inner side of its walk, and whoever steps over falls
// into the court (p. 248). Three have fallen, Chris shouts from the wall, and Burt lifts the bar (p. 249).
function fort(x, y) {
  const sun = "#cdb988", dim = "#a3946f", cutFace = "#6e6146", walk = y - 57;
  return [
    facet(joined([[[x + 12, y], [x + 12, walk - 8], [x + 128, walk - 8], [x + 128, y]], ...times(7, (i) => K.box(x + 14 + i * 16.4, walk - 16, 10, 9))]), sun, false),
    strokes(times(16, (i) => [[x + 18 + ((i * 37) % 88), y - 6 - ((i * 11) % 40)], [x + 29 + ((i * 37) % 88), y - 6 - ((i * 11) % 40)]]), 1, "#a08f63"),
    facet([[x + 12, walk], [x + 106, walk], [x + 106, walk + 4.6], [x + 12, walk + 4.6]], dim, false), shadow([[x + 12, walk + 4.6], [x + 106, walk + 4.6], [x + 106, walk + 11], [x + 12, walk + 11]], false),
    // The outer wall and the gate tower where they are cut.
    facet([[x - 4, y], [x, walk - 18], [x + 12, walk - 18], [x + 12, y]], cutFace, false), facet([[x + 104, y], [x + 104, walk - 22], [x + 134, walk - 22], [x + 138, y]], dim, false), facet(joined(times(3, (i) => K.box(x + 104 + i * 11.4, walk - 29, 7.4, 8))), dim, false),
    K.arch(x + 109, y - 32, 21, 32, { kind: "facet", tint: "#3b2a1c" }), strokes([[[x + 119.5, y - 30], [x + 119.5, y]], [[x + 114, y - 28], [x + 114, y]], [[x + 125, y - 28], [x + 125, y]]], 1, "#7a5a3a"),
    facet([[x + 6, y], [x + 104, y], [x + 104, y - 3], [x + 6, y - 3]], "#8f805a", false),
    person("chris", { state: "captain", x: x + 34, y: walk, scale: 0.4, fine: false, pose: { legs: AIM.legs, hands: [[14, -92], [-15, -96]], tilt: -8 } }),
    tiny(x + 58, walk + 5, { turn: 62, scale: 0.92, tint: "#2c3946" }), tiny(x + 76, walk + 13, { turn: 156, scale: 0.92, tint: "#2c3946" }), tiny(x + 46, y - 12, { turn: 104, scale: 0.92, tint: "#7a2e22" }),
    person("burt", { x: x + 104, y, scale: 0.38, fine: false, to: [x + 113, y - 21] }), rod([x + 106, y - 18], [x + 128, y - 25], 3, "#c79a5c"),
  ];
}

function storm(show) {
  const rnd = dice(23), puff = (list, tint) => facet(joined(list.map(([x, y, r]) => P.ellipse(x, y, r, r * 0.84, 20))), tint, false);
  const column = [[1140, 975], [1164, 880], [1174, 780], [1156, 690], [1170, 580], [1152, 480], [1172, 410], [1230, 384], [1290, 400], [1332, 450], [1352, 530], [1350, 610], [1335, 690], [1333, 810], [1342, 890], [1356, 975]];
  // A swell that rises in the middle and thins out at both ends.
  const swell = (x0, x1, y, h, tint, k, deep = 22) => {
    const crest = times(37, (i) => { const t = i / 36, up = (1 + Math.sin(t * 13 + k)) / 2; return [x0 + (x1 - x0) * t, y - up ** 1.7 * h * Math.sin(Math.PI * t) ** 0.8]; });
    return [facet([...crest, ...times(9, (i) => { const t = 1 - i / 8; return [x0 + (x1 - x0) * t, y + deep * Math.sin(Math.PI * t)]; })], tint, false), pen(crest, 2.6, { tint: FOAM, press: [0, 0], curved: false })];
  };
  const y = 606, fisher = { s: 0.96, w: [19, 16, 15], skin: ["#b87c50", "#8e5b38"], hair: "#241a16", nose: "plain", style: "close", mustache: "#241a16", wear: "shirt", top: ["#e8d9a8", "#b7a675"], legs: ["#4f6f9a", "#354d70"], cut: "jeans", feet: "bare" };
  // A small radio with its aerial out.
  const radio = (x, v) => [facet(K.box(x - 8, v - 6, 16, 11.4), "#2b1d16", false), facet(K.box(x - 7, v - 5, 14, 9.4), GOLD, false), disc(x - 3, v - 0.3, 3.2, "#4a3426"), strokes([[[x + 2, v - 2.6], [x + 5.6, v - 2.6]], [[x + 2, v + 1.6], [x + 5.6, v + 1.6]]], 1.3, "#4a3426"),
    rod([x + 5, v - 6], [x + 2, v - 22], 1.4, CREAM), facet(joined([5, 9.4].flatMap((r) => [ribbon(K.arc(x + 2, v - 23, r, r, 145, 215, 6), 1.5), ribbon(K.arc(x + 2, v - 23, r, r, -35, 35, 6), 1.5)])), GOLD, false)];
  return [
    facet(smooth(column, 16), "#11252f", false),
    puff([[1168, 440, 30], [1200, 412, 34], [1246, 402, 38], [1292, 416, 34], [1318, 446, 24], [1184, 476, 28], [1294, 480, 32], [1240, 470, 40]], "#1c343f"), puff([[1174, 424, 20], [1210, 396, 26], [1254, 386, 27], [1296, 404, 24], [1172, 466, 15], [1318, 440, 14]], "#334d58"), puff([[1204, 384, 15], [1246, 374, 18], [1284, 386, 14], [1170, 414, 10]], "#5b717a"),
    strokes(times(84, () => { const x = rnd(1168, 1306), y = rnd(450, 830), l = rnd(16, 42); return [[x, y], [x - l * 0.34, y + l]]; }).filter(([a, b]) => b[1] < 540 || a[1] > 664 || a[0] < 1226), 1.2, "#7f9ba1"),
    S.pool(1290, 500, 66, "#ffe9a6"), facet([[1306, 437], [1277, 482], [1291, 481], [1264, 548], [1310, 470], [1294, 471], [1321, 429]], "#fdf0bd", false),
    // Low waves, into which the way back goes down.
    facet(joined([[1196, 846, 3], [1180, 926, 3], [1262, 932, 4]].map(([x, y, n]) => ribbon(times(n * 6 + 1, (i) => [x + i * 3, y + 4.4 * Math.sin((Math.PI * (i % 6)) / 6)]), 1.7))), mix(FOAM, SEA[1][1], 0.35), false),
    // The sloop breaks up behind him. Fishermen have him in their boat, and the little radio is theirs (pp. 311-312).
    show("pf-gulf-return",
      place(group(soft([[73, -31], [38, -19], [32, -33], [41, -32], [41, -43], [50, -36], [54, -42]], CREAM), rod([44, -15], [76, -33], 2.4, "#a07a50"),
        soft([[4, 6], [36, 1], [50, -12], [57, -21], [44, -17], [27, -13], [2, -12], [8, -6], [0, -2], [7, 2]], "#7a5238"), strokes([[[8, -7], [46, -13]], [[8, -1], [40, -7]]], 1.2, "#3a291f")), 1329, y - 4, { turn: -58, scale: 0.8 }),
      swell(1238, 1360, y - 10, 9, "#2a5a67", 2.2, 9),
      person(fisher, { x: 1307, y: y - 3, scale: 0.54, pose: "sit", seat: 12, flip: true, to: [1292, y - 31] }), person(captainChris, { x: 1257, y: y - 3, scale: 0.56, pose: "sit", seat: 12, to: [1274, y - 29] }),
      radio(1283, y - 30), soft([[1232, y - 18], [1248, y - 10], [1310, y - 10], [1333, y - 20], [1321, y + 6], [1246, y + 6]], "#efe6d0"), facet(ribbon([[1238, y - 9], [1249, y - 3.4], [1312, y - 3.4], [1328, y - 11]], 2.6), "#3f8f94", false),
      swell(1232, 1356, y + 5, 7, "#1d4856", 0.4, 10)),
  ];
}
function writing(show) { // Father Chris at his desk, and the plane.
  const y = 331;
  return [
    show("pf-news-from-cuba", place(group(S.pool(1078, y - 34, 38, "#fff0b8"), strokes([[[1026, y - 50], [1026, y - 2]], [[1026, y - 20], [1047, y - 20]], [[1045, y - 19], [1045, y - 2]]], 2.8, "#7a5230"), person("chris", { state: "priest", x: 1036, y: y - 2, scale: 0.68, pose: "sit", seat: 18, tilt: 8, to: [1067, y - 31] }),
      facet([[1054, y - 27], [1106, y - 27], [1106, y - 23], [1054, y - 23]], "#a9773f", false), strokes([[[1059, y - 24], [1059, y - 2]], [[1101, y - 24], [1101, y - 2]]], 3, "#7a5230"),
      facet([[1062, y - 27.5], [1078, y - 27.5], [1080, y - 30], [1064, y - 30]], "#fffaf0", false), pen([[1064.5, y - 29], [1054.5, y - 42]], 1.4, { tint: INK, press: [1, 0.5], curved: false }), facet([[1084, y - 27], [1096, y - 27], [1096, y - 35], [1084, y - 35]], "#fffaf0", false), strokes([[[1084, y - 31], [1096, y - 31]], [[1084, y - 29], [1096, y - 29]], [[1084, y - 33], [1096, y - 33]]], 0.8, INK),
      pen([[1102, y - 27], [1103, y - 46], [1092, y - 52]], 1.8, { tint: INK, press: [1, 1] }), facet([[1084, y - 47], [1090, y - 57], [1097, y - 54], [1096, y - 45]], TILE, false)), 84, 0)),
    show("pf-ignacio-plan", plane(1262, 94)),
  ];
}
const plane = (x, y) => place(group(soft([[-46, 1], [-40, -6], [-24, -8], [30, -8], [44, -10], [50, -22], [58, -22], [55, -6], [52, 1], [30, 6], [-28, 6], [-42, 5]], "#fbf6ea"), shadow([[-46, 1], [-28, 1.4], [30, 1], [52, 1], [30, 6], [-28, 6], [-42, 5]]), facet([[-6, 1], [20, 1], [40, 22], [31, 22]], "#cfc6b2", false), facet([[2, -7], [16, -7], [30, -19], [24, -19]], "#ded6c2", false), facet(joined(times(9, (i) => P.circle(-24 + i * 6.4, -3, 1.3, 8))), INK, false), pen([[-46, 1], [-40, -6], [-24, -8], [30, -8], [44, -10], [50, -22], [58, -22], [55, -6], [52, 1], [30, 6], [-28, 6], [-42, 5], [-46, 1]], 1.2, { tint: INK, press: [1, 1] })), x, y);

// The road of one life. It begins with a boy before the far city, at the largest of the rings, and
// runs one way.
function road(line, marks) {
  const clear = (p, more) => marks.every((m) => dist(m.at, p) > (m.major ? 11 : 7.4) + more), heads = [];
  let since = 40;
  const out = onLife([216, 324]).i;
  LIFE.forEach((p, i) => {
    since += i ? dist(LIFE[i - 1], p) : 0;
    if (since > (i < out ? 50 : 104) && i > 2 && i < LIFE.length - 3 && clear(p, 13)) { since = 0; const [a, b] = [LIFE[i - 2], LIFE[i + 2]]; heads.push(K.place(K.shape(HEAD, "facet"), ...p, { turn: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }).structures[0].points); }
  });
  const start = LIFE[0];
  return [disc(...start, 15.6, INK), disc(...start, 14.2, CREAM), disc(...start, 12.6, RED), S.lifeline(line, marks, { tint: RED, edge: CREAM, ink: INK }), facet(joined(heads), CREAM, false)];
}
const HEAD = [[5.6, 0], [-3.4, -4.3], [-0.9, 0], [-3.4, 4.3]];

function scene(tours) {
  // What stands at an event belongs to every tour that stops there.
  const show = (event, ...parts) => belongs(tours.filter((t) => t.stops.some((s) => s.event_id === event)).map((t) => t.name), ...parts);
  const called = (...ids) => tours.filter((t) => ids.includes(t.id)).map((t) => t.name), light = AHEAD_RUNS.filter((q) => q[0][1] < 396), dark = AHEAD_RUNS.filter((q) => q[0][1] >= 396);
  return (marks, line) => group(
    grounds().art, storm(show), garden(show), gate(show), hispaniola(show), captain(show), mainland(show), writing(show),
    // What is owed for one chicken, and the way that is only planned.
    belongs(called("pf-ignacio"), facet(ribbon(smooth(OWED, 17), 2.2), GOLD)),
    belongs(called("pf-ignacio", "pf-writing"), dashes(BACK_RUNS, 5.4, RED, true), dashes(light, 5.4, RED), dashes(dark, 5.4, LIT, true)),
    belongs(called("pf-life"), road(line, marks)),
    // The signs beside the words that say what they are.
    facet(ribbon([[TITLE.x - 128, TITLE.key], [TITLE.x - 89, TITLE.key]], 8.4), RED, false), disc(TITLE.x - 128, TITLE.key, 8.6, INK), disc(TITLE.x - 128, TITLE.key, 7.4, CREAM), disc(TITLE.x - 128, TITLE.key, 4.2, RED), facet(HEAD.map(([a, b]) => [TITLE.x - 104 + a, TITLE.key + b]), CREAM, false), dashes(strokesOf([[TITLE.x - 128, TITLE.key + 21], [TITLE.x - 88, TITLE.key + 21]], 11, 7), 4.6, RED),
    brother(TITLE.x + 86, TITLE.key + 28, { scale: 0.42, w: 1.6 }),
  );
}
const BACK_RUNS = strokesOf(BACK), AHEAD_RUNS = strokesOf(AHEAD).filter((q) => dist(q[0], q[2]) > 6);

// ── Words ──
const TITLE = { x: 700, key: 222 };
// The title and the small key under it.
function titles(sheet, brotherName) {
  const [solid, dashed] = sheet.subtitle.split(/, and /).map((part) => part[0].toUpperCase() + part.slice(1)), size = 15.6;
  const beside = (text, y) => ({ at: [TITLE.x - 80 + letters.typeWidth(text, size, true) / 2, y], size, kind: "plain" });
  return {
    ...Object.fromEntries(letters.wrapped(sheet.name, 14).map((line, i) => [line, { at: [TITLE.x, K.round(80 + 36 * (0.72 + i * 1.06))], size: 36, kind: "polity" }])),
    [sheet.title]: { at: [TITLE.x, 174], size: 22, kind: "plain" }, [sheet.author]: { at: [TITLE.x, 197], size: 15.5, kind: "plain" },
    [solid]: beside(solid, TITLE.key + 4), [dashed]: beside(dashed, TITLE.key + 25), ...Object.fromEntries(letters.wrapped(brotherName, 8).map((line, i) => [line, { at: [TITLE.x + 102 + letters.typeWidth(line, size, true) / 2, TITLE.key + 6 + i * 16.5], size, kind: "plain" }])),
  };
}

function buildTimeline(outBase) {
  const dir = resolveSheetDir(SHEET, outBase), source = loadSourceGroup(GROUP), { sheet } = loadPirateFreedomSheet(SHEET);
  const built = timelineSheet(source, sheet, {
    companion: sheet.companion, lead: Object.keys(LEADS), major: GREAT, tints: TRAIL, names: NAMES,
    picture: { scene: scene(sheet.tours), path: COURSE, events: EVENTS, eras: ERAS, links: { ...LEADS, ...ROUND }, titles: titles(sheet, source.byId.entities.get("ignacio").name) },
  });
  const spec = writeTimeline(dir, built);
  writeStage(dir, "live");
  return weigh(spec);
}

module.exports = { buildTimeline };
