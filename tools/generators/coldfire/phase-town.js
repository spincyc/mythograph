// The houses of "One Street", in brick and two floors high, for the ground shakes several times a month (BSR Ch. 1 and 5).
"use strict";

const L = require("./phase-light");
const W = require("./phase-ward");
const H = require("./phase-folk");
const { K, P, C, group, times, dice, strokes, f, flat, l, many, quad, GROUND, DAY, NIGHT, EARTH, mix } = L;

const boxOf = (x, y, w, h) => quad(x - w / 2, y - h, w, h);
const arched = (x, y, w, h) => [[x - w / 2, y], [x - w / 2, y - h * 0.72], [x - w * 0.34, y - h * 0.91], [x, y - h], [x + w * 0.34, y - h * 0.91], [x + w / 2, y - h * 0.72], [x + w / 2, y]];
// What of a part is seen through an opening.
const through = (part, ring) => ({ lines: [], structures: part.structures.map(({ soft, ...s }) => { const inside = s.points.every(([x, y]) => x > ring[0][0] && x < ring[2][0] && y > ring[0][1] && y < ring[2][1]); return inside ? { ...s, soft } : { ...s, points: C.inside(soft ? K.smooth(s.points, 5, true) : s.points, ring) }; }).filter((s) => s.points.length > 2) });
// Light in a room, brightest at x, y.
const glowIn = (ring, x, y, tints) => tints.map(([r, t]) => { const p = C.inside(K.ring(x, y, r, r * 0.86, 20), ring); return p.length > 2 && flat(p, t); });

/** x0 to x1 wide, eaves at y, the roof so high. t: wall, wall in shade, course, roof, roof lit, trim. lit: the side of the light */
function house(x0, x1, eaves, roof, t, lit = -1, seed = 3) {
  const w = x1 - x0, m = (x0 + x1) / 2, r = dice(seed), sh = lit < 0 ? x1 - w * 0.16 : x0, slope = [[x0 - 7, eaves], [m - w * 0.24, eaves - roof], [m + w * 0.24, eaves - roof], [x1 + 7, eaves]], rows = Math.round(roof / 11);
  const tiles = times(rows - 1, (i) => { const u = (i + 1) / rows, a = x0 - 7 + (m - w * 0.24 - x0 + 7) * u, b = x1 + 7 + (m + w * 0.24 - x1 - 7) * u, y = eaves - roof * u, n = Math.max(3, Math.round((b - a) / 26)); return times(n, (j) => { const p = a + ((b - a) * (j + (i % 2) * 0.5)) / n; return [[p, y], [Math.min(b, p + 17), y]]; }); }).flat();
  return group(flat(quad(x0, eaves, w, GROUND - eaves), t[0]), flat(quad(sh, eaves, w * 0.16, GROUND - eaves), t[1]),
    strokes(times(Math.round((w * (GROUND - eaves)) / 1100), () => { const x = r(x0 + 3, x1 - 16), y = eaves + 12 + Math.round(r(0, (GROUND - eaves - 24) / 8)) * 8; return [[x, y], [x + r(8, 14), y]]; }), 2, t[2]),
    flat(slope, t[3]), flat(lit < 0 ? [slope[0], slope[1], [m - w * 0.1, eaves - roof], [m - w * 0.2, eaves]] : [slope[3], slope[2], [m + w * 0.1, eaves - roof], [m + w * 0.2, eaves]], t[4]), strokes(tiles, 1.6, t[5]), flat(quad(x0 - 7, eaves - 1, w + 14, 6), t[5]));
}
const pane = (x, y, w, h, frame, glass, sill = true) => group(flat(boxOf(x, y + 3, w + 6, h + 6), frame), flat(boxOf(x, y, w, h), glass), strokes([[[x, y - h], [x, y]], [[x - w / 2, y - h * 0.52], [x + w / 2, y - h * 0.52]]], 2.2, frame), sill && flat(quad(x - w / 2 - 6, y + 3, w + 12, 4), frame));
const shutter = (x, y, w, h, t, d) => group(flat(boxOf(x, y, w, h), t), strokes([...times(5, (i) => [-0.5, 0.06].map((k) => [[x + w * k + 2, y - h + 6 + (i * (h - 8)) / 5], [x + w * (k + 0.44) - 1, y - h + 6 + (i * (h - 8)) / 5]])).flat(), [[x, y - h], [x, y]]], 2, d));
const door = (x, w, h, frame, leaf, line) => group(flat(arched(x, GROUND, w + 10, h + 6), frame), flat(arched(x, GROUND, w, h), leaf), strokes([-0.24, 0, 0.24].map((u) => [[x + u * w, GROUND - 2], [x + u * w, GROUND - h * 0.84]]), 1.8, line), f(P.circle(x + w * 0.32, GROUND - h * 0.42, 2.4, 8), frame));

// ---- noon ----
function noon() {
  const wood = "#b98a58", r = dice(2), fruit = (x, t, n) => many(times(n, (i) => P.circle(x + (i % 4) * 8 + (i > 3 ? 4 : 0), 566 - (i > 3 ? 7 : 0), 4.6, 9)), t);
  const sash = (x) => group([-1, 1].map((s) => shutter(x + s * 25, 460, 14, 44, "#4f9aa0", "#2f6f76")), pane(x, 460, 30, 42, "#c9a878", "#c4e6ea"), many(times(7, (i) => P.circle(x - 19 + i * 6.4, 460 + r(-3, 1), 4.6, 8)), "#d8563c"), many(times(5, (i) => P.circle(x - 16 + i * 8, 465, 4, 8)), "#6f9a4e"), flat(quad(x - 22, 467, 44, 8), wood));
  return group(house(16, 194, 400, 50, ["#fffaf0", "#f0dfc0", "#ecd9b4", "#d98a5c", "#eeb083", "#b0623e"], -1, 4), sash(62), sash(146),
    door(160, 40, 94, "#d2b07e", "#9c6a40", "#6d4334"), W.ward("trefoil", 160, 497, 11),
    // An awning over fruit and bread
    flat(quad(24, 532, 100, 80), "#c99f6a"), flat(quad(28, 536, 92, 40), "#8c5f3c"), flat(quad(22, 570, 104, 42), wood), flat(quad(22, 570, 104, 6), "#e3bd86"), strokes(times(6, (i) => [[34 + i * 17, 580], [34 + i * 17, 610]]), 2, "#8c5f3c"), fruit(30, "#ef8a2e", 7), fruit(64, "#c8402e", 7), fruit(96, "#8fb24a", 6),
    times(8, (i) => flat([[28 + i * 12, 494], [40 + i * 12, 494], [44.5 + (i - 0.6) * 13.8, 530], [38 + (i - 0.6) * 13.8, 536], [31 + (i - 0.6) * 13.8, 530]], i % 2 ? "#fffdf6" : "#d8563c")));
}

// ---- the Fae Shoppe ----
// A small shop with a warded canopy, its name in gold letters above. Tinted lamps, warm wood, a glass counter, and things of
// every kind on the shelves (BSR Ch. 1). The map shows the currents of the city.
const FLOOR = GROUND - 2, ROOM = quad(222, 492, 210, FLOOR - 492 + 2);
function shop() {
  const r = dice(11), wood = { dark: "#4a261c", mid: "#7c4427", light: "#b06c38" }, people = H.shop(FLOOR);
  const shelf = (x0, x1, y, n) => group(flat(quad(x0, y, x1 - x0, 4), wood.dark), many(times(n, (i) => { const x = x0 + 3 + ((x1 - x0 - 8) * i) / n, h = r(10, 19); return quad(x, y - h, ((x1 - x0) / n) * 0.66, h); }).filter((_, i) => i % 3 === 0), "#8e3a2e"), many(times(n, (i) => { const x = x0 + 3 + ((x1 - x0 - 8) * i) / n, h = 9 + ((i * 7) % 9); return quad(x, y - h, ((x1 - x0) / n) * 0.6, h); }).filter((_, i) => i % 3 === 1), "#2f6f76"), many(times(n, (i) => { const x = x0 + 3 + ((x1 - x0 - 8) * i) / n; return P.circle(x + 3, y - 5.4, 4.8, 9); }).filter((_, i) => i % 3 === 2), "#e8c070"));
  const lamp = (x, y) => group(l([[x, 492], [x, y - 9]], 1.6, wood.dark, [1, 1]), P.glow(P.circle(x, y, 22, 14), "#ffe09a"), f([[x - 8, y - 6], [x + 8, y - 6], [x + 6, y + 8], [x - 6, y + 8]], "#f08a2e"), f(P.circle(x, y + 1, 4.4, 9), "#fff0c0"));
  return group(house(204, 450, 396, 54, ["#cf8f58", "#a9683e", "#b97848", "#8f5336", "#b87048", "#5e3526"], 1, 8), [252, 327, 402].map((x) => pane(x, 446, 30, 34, "#5e3526", "#ffdf90")),
    flat(quad(214, 484, 226, 128), wood.dark), flat(ROOM, "#8a4c2a"), glowIn(ROOM, 300, 522, [[104, "#a85f30"], [70, "#c97e3c"], [40, "#e8a852"]]), glowIn(ROOM, 404, 516, [[46, "#c97e3c"], [26, "#e8a852"]]),
    shelf(348, 430, 526, 12), shelf(348, 430, 552, 11), shelf(224, 250, 540, 4), strokes([[[232, 556], [232, 596]], [[242, 560], [242, 600]]], 3, "#dfe6ec"), strokes([[[227, 566], [237, 566]], [[237, 570], [247, 570]]], 2.4, wood.dark), W.ward("eye", 326, 514, 7), l([[326, 492], [326, 507]], 1.4, "#c8402e", [1, 1]),
    lamp(292, 516), lamp(404, 514), people.behind,
    flat(quad(296, 566, 96, 46), wood.mid), flat(quad(301, 574, 86, 34), "#a9cfd2"), flat(quad(301, 574, 86, 34).map(([x, y], i) => (i === 1 || i === 2 ? [x - 50, y] : [x, y])), "#c9e4e2"), flat(quad(292, 562, 104, 6), wood.light),
    // the map lies on the counter and hangs over its edge
    flat([[298, 561], [350, 561], [354, 594], [294, 594]], "#f6e8c4"), l([[299, 566], [312, 572], [322, 568], [340, 576], [351, 574]], 2, EARTH.mid, [0.8, 0.8]), l([[297, 582], [310, 578], [322, 584], [336, 580], [352, 588]], 2, EARTH.mid, [0.8, 0.8]), l([[322, 564], [321, 576], [330, 592]], 1.8, EARTH.mid, [0.8, 0.8]), f(P.circle(322, 576, 3, 8), "#8e3a2e"),
    people.before,
    flat([[200, 455], [454, 455], [460, 460], [458, 484], [452, 489], [202, 489], [195, 484], [194, 460]], "#2c1512"), flat([[203, 459], [451, 459], [456, 463], [454, 481], [449, 485], [205, 485], [199, 481], [198, 463]], "#4a1f1a"),
    flat([[204, 488], [450, 488], [458, 500], [196, 500]], "#7a2f24"), many(times(12, (i) => [[196 + i * 21.8, 499], [217.8 + i * 21.8, 499], [207 + i * 21.8, 509]]), "#7a2f24"), many(times(6, (i) => P.diamond(218 + i * 43.6, 497, 4, 5)), "#f0c880"));
}

// ---- the quake ----
const DUSKY = ["#575a78", "#3f4364", "#4a4e6e", "#2c3050", "#474d74", "#20233e"];
// Somebody Works the fae while the ground moves. He is only heard: a window, and a scream (BSR Ch. 5).
function scream() {
  const x = 508, y = 428, shards = (n, k, w, t, seed) => { const q = dice(seed); return many(times(n, (i) => { const a = ((i + q(-0.3, 0.3)) * 2 * Math.PI) / n, s = k * q(0.7, 1.15), c = Math.cos(a), d = Math.sin(a); return [[x + c * 24 - d * w, y + d * 24 + c * w], [x + c * s, y + d * s * 0.94], [x + c * 24 + d * w, y + d * 24 - c * w]]; }), t); };
  return group(house(464, 554, 384, 58, DUSKY, 1, 12), shards(19, 70, 4.6, EARTH.mid, 3), shards(23, 54, 3.4, EARTH.white, 5), pane(x, y + 28, 46, 54, "#16203c", "#ffffff"), flat([[x - 4, y - 25], [x + 5, y - 9], [x - 3, y - 1], [x + 7, y + 15], [x + 1, y + 27], [x + 3, y + 14], [x - 7, y + 1], [x, y - 9]], EARTH.blue),
    door(508, 40, 94, "#20233e", "#2a2f50", "#14172e"));
}
const crystal = (x, y, s, t) => flat([[x - 3 * s, y], [x - 4 * s, y - 9 * s], [x, y - 15 * s], [x + 4 * s, y - 8 * s], [x + 3 * s, y]], t);
function senzei() {
  const box = quad(764, 398, 76, 78), r = dice(3);
  return group(house(756, 848, 384, 58, DUSKY, -1, 14), flat(quad(760, 394, 84, 86), "#16182c"), flat(box, "#5a3426"), glowIn(box, 822, 418, [[52, "#8a5030"], [32, "#c98044"], [16, "#f6c878"]]),
    flat(quad(764, 420, 30, 3.4), "#2f1a16"), crystal(772, 420, 0.9, "#cfeaf6"), flat([[782, 420], [790, 410], [795, 414], [788, 424]], "#cfeaf6"),
    many(times(9, () => { const x = r(768, 790), y = r(434, 472), s = r(2, 4.6); return [[x, y - s], [x + s, y], [x - s * 0.4, y + s]]; }), "#e6f6fd"), H.weeping(808, 476),
    door(802, 40, 94, "#20233e", "#2a2f50", "#14172e"));
}
// The wards burn, and their fire holds the brick together. It leaps from roof to roof and up into the sky.
function fire() {
  const t = "#e4f5ff";
  return group(W.web([508, 497], [[[482, 520], [484, 606]], [[536, 520], [538, 606]], [[474, 470], [470, 392]], [[546, 476], [548, 390]]], 20), W.web([802, 497], [[[776, 520], [776, 606]], [[830, 520], [832, 606]], [[762, 484], [760, 390]], [[842, 484], [844, 390]]], 40),
    W.ward("squares", 508, 497, 12, "burning"), W.ward("spiral", 802, 497, 12, "burning"));
}
function lightning() {
  const b = (p, w, s, k = 9) => group(W.bolt(p, w + 5, EARTH.mid, s, k, 20), W.bolt(p, w, "#f8fdff", s, k, 20));
  return group(b([[474, 200], [446, 150]], 3, 3), b([[492, 328], [482, 262], [474, 200], [496, 120], [482, 24]], 5, 2), b([[824, 328], [830, 262], [806, 216]], 5, 5), b([[806, 216], [764, 232], [700, 250], [600, 226], [536, 200], [474, 200]], 4, 4, 12), b([[806, 216], [800, 120], [776, 26]], 4, 6));
}

// ---- after moonrise ----
const lane = () => group(flat([[1070, GROUND], [1070, 470], [1086, 440], [1128, 418], [1176, 436], [1210, 430], [1210, GROUND]], "#0e1130"), flat([[1070, 474], [1062, 474], [1086, 436], [1128, 412], [1180, 434], [1176, 440], [1128, 420], [1090, 442]], "#1c2350"));
const pool = () => group([[74, "#1d2559"], [56, "#2a3470"], [38, "#3b4687"]].map(([r, t]) => { const p = C.inside(K.ring(1130, 566, r, r * 1.06, 22), quad(1056, 420, 154, GROUND - 420)); return f(p, t); }));

// ---- true night ----
// A house of the Church, all shut but for one window (BSR Ch. 8).
const VIEW = quad(1288, 388, 66, 92);
function annex() {
  const t = ["#110d20", "#0b0818", "#1b1530", "#0c0918", "#171130", "#1d1636"];
  return group(house(1208, 1412, 352, 52, t, -1, 21), shutter(1246, 470, 34, 66, "#1d1636", "#0a0716"), shutter(1246, 580, 34, 70, "#1d1636", "#0a0716"), shutter(1386, 470, 30, 66, "#1d1636", "#0a0716"), door(1326, 44, 96, "#241b42", "#140f26", "#0a0716"),
    [22, 12].map((k) => P.glow(quad(1288 - k, 388 - k, 66 + 2 * k, 92 + 2 * k), "#e8a04a")), flat(quad(1282, 382, 78, 104), "#2c1f34"), flat(VIEW, "#b9722f"), glowIn(VIEW, 1338, 420, [[52, "#e09a44"], [30, "#f8ce7c"]]), H.watcher(1334, 479), flat([[1288, 388], [1300, 388], [1294, 430], [1292, 480], [1288, 480]], "#6b2a34"), flat([[1354, 388], [1344, 388], [1349, 430], [1350, 480], [1354, 480]], "#6b2a34"), flat(quad(1278, 480, 86, 6), "#3a2a44"));
}

module.exports = { house, pane, shutter, door, arched, boxOf, through, glowIn, noon, shop, scream, senzei, fire, lightning, lane, pool, annex };
