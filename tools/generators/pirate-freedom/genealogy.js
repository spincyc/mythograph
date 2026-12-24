// The Ship's Company of Pirate Freedom, as one painted sheet.
//
// Seven ships lie on one line from the slave ship to a sloop for one man. Below them the people
// stand in the order in which they come aboard, and from each hand a thread goes up into a hull. It
// runs on from hold to hold while its owner sails with Chris, sinks out of sight under the keels
// while the two are apart, and stops where the book has its last word on that person.
//
// Every word comes from sources/pirate-freedom through tools/kit/source.js. This file holds shapes
// and positions only; the ships, the threads and the signs have files of their own beside it.
"use strict";

const path = require("path");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { tidy, weigh } = require("../../kit/write");
const { sheetWords, sheetBooks, sheetTours, buildSourceIndex, tagSheet } = require("../../kit/source");
const letters = require("../../../atlas/render/labels");
const H = require("./company-hulls");
const T = require("./company-threads");
const { person: draw, spots, POSES } = require("./cast");
const { sign, chain, frayed, church, threshold } = require("./company-signs");
const { GROUP, loadSourceGroup, loadPirateFreedomSheet, resolveSheetDir, writeJSON, writeStage } = require("./common");

const SHEET = "pirate-freedom-genealogy";
const { group, place, shade, times, dice } = K;
const { facet, soft, shadow, pen, strokes } = P;
const { WATER, FLEET, ABOARD, AWAY, BANDS, STRAND, FAINT, depth, bed, HUE, FAMILY, JOINS, joined, TURNED, wide, ease, bezier, line, faint, parted, yarn } = T;

const CREAM = "#f6e6c2", BONE = "#fff0c0", FOAM = "#d5e6da", RED = HUE.chris;
const SKY = ["#8db3ae", "#98bbb3", "#a5c5b8", "#b4cfbd", "#c8dbc4"];
const SEA = ["#1f5463", "#17444f", "#0c2833", "#0a222c", "#081c25", "#071720", "#06131a"];
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ── The ships in their places ──
const SHIPS = FLEET.map((f) => {
  const made = H[f.make](), k = f.k, [x0, x1, top, low] = made.hold, crew = ABOARD[f.id], away = (AWAY[f.id] || []).flat();
  const hold = { x0: f.x + x0 * k + 10, x1: f.x + x1 * k - 12, top: WATER + top * k + 3, low: WATER + low * k - 3 };
  // Chris's thread runs along the upper edge. Under it the others share the room, with the same water between any two of them.
  const below = crew.slice(1), room = hold.low - hold.top - 3, gap = (room - below.reduce((sum, id) => sum + wide(id), 0)) / below.length, lanes = { chris: hold.top - 1 };
  below.reduce((y, id) => { lanes[id] = y + gap + wide(id) / 2; return y + gap + wide(id); }, hold.top + 3 - gap / 2);
  return { ...f, made, hold, crew, away, bow: f.x + made.long * k, mast: [f.x + made.top[0] * k, WATER + made.top[1] * k], lane: (id) => lanes[id], deep: (id) => depth(id, f.id) };
});
// She sails away from Veracruz: her stern is at x, her bow to the left of it. The sea has the rest of her at WRECK.
const SLOOP = { x: 752, y: 846, k: 1.28, flip: true, turn: 9 }, WRECK = [470, 862], CHURCH = [1256, 896];
const aboard = ([px, py]) => place(facet([[px, py], [px + 1, py], [px, py + 1]], "#000000", false), SLOOP.x, SLOOP.y, { scale: SLOOP.k, flip: true, turn: SLOOP.turn }).structures[0].points[0];

// ── The people: where each stands, and how each of them takes hold of the thread. The cast says who they are ──
const ROW = 566, WIDE = [[[8, -27], [12, -3.4]], [[-4.4, -27], [-9, -3.4]]], STRIDE = POSES.walk;
const PEOPLE = {
  chris: { x: 42, state: "sailor", pose: { ...STRIDE, tilt: -8 }, to: [24, -84] },
  azuka: { x: 95, pose: { hands: [[13, -52], 0], tilt: -6 }, to: [17, -73] },
  mahu: { x: 137, pose: { hands: [[20, -62], 0], tilt: -4 }, to: [15, -80] },
  bigneed: { x: 180, cast: "bigned", pose: { legs: WIDE, hands: [[9, -56], 0] }, to: [22, -91] },
  redjack: { x: 231, pose: { hands: [[10, -99], 0], tilt: 8 }, to: [17, -50] },
  ben: { x: 277, flip: true, pose: { hands: [[14, -60], 0] }, to: [-16, -76] },
  lesage: { x: 312, flip: true, pose: { legs: WIDE, chest: [3, -78], hands: [[15, -53], 0], tilt: 5 }, to: [-15, -64] },
  magnan: { x: 355, flip: true, pose: { chest: [-1, -79], hands: [[8, -48], 0], tilt: 6 }, to: [-17, -62] },
  novia: { x: 417, state: "boy", pose: { hands: [[10, -50], 0], tilt: -7 }, to: [15, -76] },
  rombeau: { x: 468, pose: { legs: WIDE, hands: [[-6, -54], 0], tilt: -5 }, to: [21, -70] },
  dubec: { x: 516, pose: { hands: [[15, -56], 0] }, to: [8, -84] },
  jarden: { x: 556, pose: { ...STRIDE, hands: [[-10, -54], 0], tilt: -8 }, to: [18, -80] },
  yancy: { x: 599, pose: { legs: WIDE, hands: [[18, -60], 0], tilt: 3 }, to: [21, -78] },
  melind: { x: 641, pose: { legs: WIDE, hands: [[22, -66], 0], tilt: -5 }, to: [-9, -92] },
  antonio: { x: 716, pose: { hands: [[13, -80], 0], tilt: 3 }, to: [13, -54] },
  willy: { x: 765, pose: { hands: [[14, -54], 0], tilt: -8 }, to: [14, -83] },
  oleary: { x: 808, pose: { hands: [[19, -62], 0], tilt: 9 }, to: [12, -70] },
  michet: { x: 853, pose: { chest: [-1, -79], hands: [[14, -56], 0], tilt: -4 }, to: [18, -72] },
  boucher: { x: 907, pose: { chest: [-0.6, -79], hands: [[13, -87], 0], tilt: -13 }, to: [13, -56] },
  bouton: { x: 953, pose: { legs: WIDE, hands: [[13, -54], 0] }, to: [19, -80] },
  pete: { x: 994, pose: { chest: [2, -78], hands: [[-5, -50], 0], tilt: 9 }, to: [20, -60] },
  hoodahs: { x: 1092, pose: { legs: WIDE, hands: [[8, -52], 0], tilt: -2 }, to: [28, -68] },
  ignacio: { x: 1150, y: 888, state: "sailor", pose: { ...STRIDE, hands: [[-8, -52], 0], tilt: 3 }, to: [26, -60], k: 0.8 },
};
const SIZE = 0.79, optionsOf = (id) => { const { x, y = ROW, k = SIZE, state, flip, pose, to } = PEOPLE[id]; return { state, x, y, scale: k, flip, to: [x + to[0], y + to[1]], pose: { ...pose, hands: pose.hands.map((h) => h || [8, -50]) } }; };
const figure = (id) => draw(PEOPLE[id].cast || id, optionsOf(id)), marksOf = (id) => spots(PEOPLE[id].cast || id, optionsOf(id)), handOf = (id) => marksOf(id).hand;

// ── The course of every thread ──
// Where a thread leaves the hulls for good: the way down (x), then its end.
const ENDS = {
  magnan: { by: 378, at: [378, 440], open: true },
  melind: { by: 678, at: [634, 634], sign: "eye" }, yancy: { by: 684, at: [695, 634], sign: "blade" }, michet: { by: 880, at: [766, 634], sign: "spike" },
  ben: { by: 1016, at: [837, 634], sign: "throat" }, pete: { by: 1022, at: [897, 634], sign: "throat" },
  willy: { by: 1158, at: [1158, 432], sign: "wave" }, redjack: { by: 1216, at: [1216, 430], open: true },
  // Six reach the Sabina off Callao. Of one of them the book says what becomes of her there.
  hoodahs: { by: 1250, at: [1150, 592], open: true }, bigneed: { by: 1261, at: [1181, 608], open: true }, oleary: { by: 1272, at: [1212, 592], open: true },
  bouton: { by: 1283, at: [1243, 608], open: true }, boucher: { by: 1294, at: [1274, 592], open: true }, azuka: { by: 1312, at: [1316, 604], sign: "gun" },
};
const LOST_AT_SEA = ["hoodahs", "bigneed", "oleary", "bouton", "boucher", "azuka"];
// Those whose last word comes while they are elsewhere.
const LOST = { dubec: { by: 1072, at: [1072, 424], r: 14 }, jarden: { by: 1030, at: [957, 640] }, antonio: { by: 1037, at: [1017, 640] } };
const HOME = { mahu: 1339, novia: 1350, chris: 1364 };

// Up from the hand and over into the hold.
function climb(id, s) {
  const a = handOf(id), y = s.lane(id), mates = JOINS[s.id], i = mates.indexOf(id), n = mates.length;
  const lead = s.id === "castillo-blanco" ? 52 : 16, x = s.hold.x0 + lead + ((s.hold.x1 - s.hold.x0 - lead - (s.id === "santa-sabina" ? 4 : 20)) * i) / Math.max(1, n - 1), from = Math.min(x - 14, Math.max(x - 40, a[0]));
  return bezier(a, [a[0] + (from - a[0]) * 0.3, a[1] - (a[1] - y) * 0.55], [from, y], [x + 8, y]);
}
// Out of the hold and down.
const settle = (a, end, id) => LOST_AT_SEA.includes(id) ? (end[0] === a[0] ? [end] : [[a[0], 496], ...bezier([a[0], 496], [a[0], 550], [end[0], 534], [end[0], 580], 8).slice(1), end]) : (end[0] === a[0] ? [end] : [[a[0], 602], ...bezier([a[0], 602], [a[0], 624], [end[0], 610], end, 8).slice(1)]);
const dive = ([x, y], by, r = Math.max(34, (by - x) * 0.8)) => bezier([x, y], [x + (by - x) * 0.7, y], [by, y + r * 0.3], [by, y + r]);
// Where the threads go under and come up again the water breaks. In a band they part at a lashing.
const SURFACE = WATER + 9, TIES = { magdelena: [533, 612], rosa: [722, 772], "castillo-blanco": [900, 996] };
const crewOf = (id) => BANDS.find(([, c]) => c.includes(id))[1], knot = (id, s) => TIES[s.id][1] + 1.4 - (2.8 * crewOf(id).indexOf(id)) / (crewOf(id).length - 1);
function courses() {
  const bright = [], dim = [], breaks = [];
  let n = 0;
  for (const id of Object.keys(PEOPLE)) {
    if (id === "ignacio") continue;
    const first = Math.max(0, SHIPS.findIndex((s) => JOINS[s.id]?.includes(id)));
    let run = climb(id, SHIPS[first]), on = true;
    const add = (...p) => run.push(...p), turn = (now) => { (on ? bright : dim).push({ id, n: n++, points: run }); run = [run.at(-1)]; on = now; };
    for (let i = first; i < SHIPS.length; i++) {
      const s = SHIPS[i], next = SHIPS[i + 1], { x0, x1 } = s.hold, late = id === "azuka" && s.id === "magdelena";
      if (late) { // Bought free in the Virgin Islands, she comes aboard in the middle of the voyage.
        const [under, over] = parted(ease([x0 + 34, s.deep(id)], [x0 + 92, s.lane(id)]), SURFACE);
        add(...under); breaks.push(under.at(-1)[0]); turn(true); add(...over.slice(1), ...ease([x1, s.lane(id)], [next.hold.x0, next.lane(id)]));
        continue;
      }
      if (!next) { // The Sabina is going down, and her people spill out of her.
        if (!s.crew.includes(id)) break;
        const by = ENDS[id]?.by || HOME[id]; add(...dive([Math.min(x0 + 24, by - 24), s.lane(id)], by, 40 + (by - 1160) * 0.24));
        break;
      }
      if (s.crew.includes(id)) {
        const goes = next.crew.includes(id) || next.away.includes(id), aboard = next.crew.includes(id) && !(id === "azuka" && next.id === "magdelena");
        if (!goes) { add(...dive([Math.max(run.at(-1)[0] + 4, x1 - 26), s.lane(id)], ENDS[id].by)); break; }
        if (aboard) add(...ease([x1, s.lane(id)], [next.hold.x0, next.lane(id)]));
        else { const [over, under] = parted(ease([x1 - 6, s.lane(id)], [Math.max(x1 + 44, next.hold.x0 + 8), next.deep(id)]), SURFACE); add(...over); breaks.push(under[0][0]); turn(false); add(...under.slice(1)); }
      } else if (s.away.includes(id)) {
        if (next.crew.includes(id)) { add([knot(id, s), s.deep(id)]); turn(true); add(...ease(run[0], [next.hold.x0 + 6, next.lane(id)]).slice(1)); }
        else if (next.away.includes(id)) add(...ease([x1, s.deep(id)], [next.hold.x0, next.deep(id)]));
        else break;
      }
    }
    // The end of it.
    const end = ENDS[id];
    if (end) add(...settle(run.at(-1), end.at, id));
    if (HOME[id]) { const x = HOME[id], i = Object.keys(HOME).indexOf(id), door = [CHURCH[0] + 20, CHURCH[1] - 28 + i * 11]; add([x, 700], ...bezier([x, 760], [x, 850], [door[0] + 40, door[1]], door)); if (id === "chris") add(...K.smooth([...ALONE, ...CREST.slice(1)], 26).slice(1)); }
    turn(on);
  }
  // Rombeau and Lesage come round to Río Hato on their own keels.
  const tail = (id) => dim.filter((r) => r.id === id).at(-1).points;
  for (const [id, { by, at, r = 30 }] of Object.entries(LOST)) { const d = tail(id), a = [by - 34, d.at(-1)[1]]; while (d.at(-1)[0] > a[0]) d.pop(); d.push(...dive(a, by, r), ...settle([by, a[1] + r], at)); }
  for (const [id, x] of [["rombeau", 1059], ["lesage", 1049]]) { const d = tail(id), a = [x - 34, d.at(-1)[1]]; d.push(...dive(a, x, 30)); }
  tail("rombeau").push(...bezier([1059, 590], [1059, 622], [ROMBEAU[0], 612], ROMBEAU));
  tail("lesage").push([1049, 612]);
  bright.push({ id: "lesage", n: n++, tint: TURNED, points: [[1049, 612], ...bezier([1049, 682], [1049, 708], [1060, 714], [1096, 714]), ...bezier([1096, 714], [1160, 714], [1220, 712], [1284, 712], 3).slice(1)] });
  return { bright, dim, breaks };
}
const ROMBEAU = [1087, 638];
// Chris alone, out of the church and away over an empty sea.
const ALONE = [[CHURCH[0] + 20, CHURCH[1] - 6], [1200, 905], [1120, 894], [1040, 872], [950, 876], [860, 856], [800, 858], aboard([4, -11]), aboard([48, -13])];
// From her bow the thread goes over the crest and down to the timber that he holds.
const CREST = [aboard([48, -13]), [648, 812], [604, 790], [562, 786], [530, 808], [WRECK[0] + 32, WRECK[1] - 18], [WRECK[0] + 14, WRECK[1] - 13]];

// ── Sky and sea ──
function grounds(words = []) {
  const rnd = dice(17), level = (y, a, k) => times(29, (i) => [(1400 * i) / 28, y + Math.sin(i * 0.8 + k) * a + Math.sin(i * 1.9 + k * 2) * a * 0.4]);
  const bands = [[352, 2, 0], [392, 3, 0.4], [434, 5, 1], [524, 6, 2.2], [622, 7, 3.1], [736, 8, 4.4], [846, 7, 5.2]];
  return [
    S.atmosphere(SKY, { box: [0, 0, 1400, 370], seed: 4, drift: 9 }),
    bands.map(([y, a, k], i) => facet([...level(y, a, k), [1400, 960], [0, 960]], SEA[i], false)),
    strokes(times(84, () => { const x = rnd(16, 1330), y = 392 + rnd(0, 1) ** 0.8 * 540; return [[x, y], [x + rnd(14, 44), y + rnd(-1, 1)]]; }).filter(([a, b]) => !words.some(([x0, y0, x1, y1]) => a[0] < x1 && b[0] > x0 && a[1] > y0 && a[1] < y1)), 1.2, "#2f6674"),
  ];
}
function boat(x0, x1, tint, y = ROW + 9) {
  const w = x1 - x0, rail = [[x0 - 7, y - 20], [x0 + w * 0.1, y - 13], [x0 + w * 0.5, y - 9.6], [x1 - w * 0.1, y - 13], [x1 + 11, y - 23]];
  return [soft([...rail, [x1, y - 2], [x1 - w * 0.1, y + 6], [x0 + w * 0.12, y + 6], [x0 + 2, y - 3]], tint), shadow([[x0 + 2, y - 3], [x0 + w * 0.5, y - 2], [x1, y - 2], [x1 - w * 0.1, y + 6], [x0 + w * 0.12, y + 6]]), pen(rail, 2.4, { tint: shade(tint, 1.45), press: [1, 1] }), H.foam(x0 + 6, x1 - 4, y + 7, FOAM, Math.round(x0))];
}
// The planks on which the slaves lay chained.
const platform = (x0, x1, y = ROW) => [facet([[x0, y - 2], [x1, y - 2], [x1 + 4, y + 5], [x0 - 4, y + 5]], "#8a6a4a", false), facet([[x0 - 4, y + 5], [x1 + 4, y + 5], [x1 + 3, y + 11], [x0 - 3, y + 11]], "#5b4331", false), strokes(times(5, (i) => { const x = x0 + ((x1 - x0) * (i + 0.5)) / 5; return [[x, y - 2], [x + (i - 2) * 0.8, y + 5]]; }), 1, "#4a3526"), H.foam(x0, x1, y + 12, FOAM, 5)];
// The shore of Río Hato by night, with sleepers who will not wake.
const shore = () => [soft([[1110, 746], [1134, 728], [1190, 721], [1260, 718], [1330, 721], [1392, 716], [1392, 755], [1300, 758], [1190, 757]], "#17241f")];
const sleepers = () => [[1172, 727, "#6f6353", 1], [1229, 725, "#50646f", -1], [1284, 726, "#74504a", 1]].map(([x, y, tint, d]) => place(group(facet([[-20, 1], [-19, -4], [-8, -7], [4, -9.4], [13, -8], [16, -1], [15, 1]], tint, false), facet([[-20, 1], [-18, -2], [0, -3.4], [16, -1], [15, 1]], shade(tint, 0.62), false), facet(P.ellipse(20, -3.4, 4.6, 4, 9), "#c08a60", false), facet([[16.4, -5], [19, -8.6], [23.6, -7.6], [25, -3.6], [21, -5.6]], "#241a16", false)), x, y, { flip: d < 0 }));

// The Santa Sabina off Callao, shot to pieces: smoke behind her, holes in her side, the sea already over her bow.
const DECK = [[1121, 612], [1128, 603], [1150, 606], [1159, 597], [1166, 606], [1190, 602], [1197, 610], [1206, 599], [1226, 605], [1231, 596], [1240, 607], [1258, 604], [1268, 611], [1290, 602], [1297, 609], [1322, 603], [1330, 611], [1352, 604], [1378, 612], [1392, 606]];
const hulk = () => [
  facet(P.joined([[1140, 600, 24, 13], [1172, 590, 27, 17], [1206, 598, 26, 13], [1240, 588, 30, 18], [1276, 597, 28, 14], [1312, 586, 30, 19], [1352, 594, 32, 16], [1386, 600, 16, 14]].map(([x, y, a, b], i) => P.ellipse(x, y, a, b, 9 + (i % 2)))), "#17363f", false),
  soft([...DECK, [1392, 694], [1140, 694], [1126, 676], [1117, 645]], "#2a1b14"),
  // A yard has come down across her with a rag of its sail. Broken ribs stand up out of the deck.
  pen([[1318, 612], [1392, 566]], 4, { tint: "#6d4a33", press: [1, 0.8], curved: false }), facet([[1336, 602], [1386, 571], [1384, 588], [1376, 584], [1371, 602], [1362, 595], [1354, 611], [1346, 603], [1340, 610]], "#a59a80", false), facet([[1371, 580], [1386, 571], [1384, 588], [1376, 584], [1371, 602]], "#7f765f", false),
  facet(P.joined([[1138, 9, -2], [1163, 15, 2], [1170, 8, 3], [1194, 12, -3], [1200, 17, 1], [1226, 13, 2], [1257, 16, -2], [1263, 9, 3], [1291, 14, -1], [1297, 8, 2]].map(([x, h, a]) => [[x - 1.8, 612], [x - 1.6 + a, 606 - h], [x + 0.2 + a, 603 - h], [x + 0.8 + a, 607 - h], [x + 1.9 + a, 605 - h], [x + 2, 612]])), "#6d4a33", false),
  pen(DECK, 1.8, { tint: "#9a7048", press: [1, 1], curved: false }),
  // What is left of the gilding on her stern, with its windows out.
  facet([[1121, 612], [1128, 603], [1130, 604], [1123, 620], [1121, 645], [1129, 676], [1126, 676], [1117, 645]], "#a87a2e", false),
  strokes([[[1136, 654], [1204, 655]], [[1250, 656], [1326, 654]], [[1138, 688], [1174, 689]], [[1266, 688], [1306, 685]]], 1, "#46301f"),
  // Where the heavy guns struck her.
  [[1329, 668, 5.6], [1357, 646, 8.4], [1381, 630, 6]].map(([x, y, q], i) => { const rnd = K.dice(41 + i), rim = (m, n) => times(n, (a) => { const t = (a / n) * Math.PI * 2, d = q * m * rnd(0.72, 1.24); return [x + Math.cos(t) * d * 1.15, y + Math.sin(t) * d]; }); return [facet(rim(1.35, 13), "#5a3c29", false), facet(rim(0.95, 10), "#0a0605", false)]; }),
];
const wash = () => { const swell = [[1150, 694], [1200, 696], [1268, 693], [1310, 688], [1344, 677], [1370, 669], [1392, 665]], rnd = K.dice(12); return [facet([[1100, 700], ...swell, [1392, 708], [1100, 708]], SEA[4], false), facet(P.joined(times(24, (i) => { const [x, y] = P.along(swell, (i + 0.5) / 24).at; return P.ellipse(x, y - rnd(0, 1.6), rnd(5, 9), rnd(1.4, 3), 7); })), FOAM, false)]; };

const quay = () => { const y = CHURCH[1]; return [soft([[1098, y + 10], [1124, y - 8], [1180, y - 5], [1250, y - 6], [1340, y - 5], [1392, y - 9], [1392, y + 36], [1250, y + 34], [1160, y + 31], [1108, y + 29]], "#8d7a55"), shadow([[1112, y + 6], [1200, y + 14], [1392, y + 12], [1392, y + 36], [1250, y + 34], [1160, y + 28]])]; };
// ── High sea, and what it leaves of the sloop ──
const breaker = () => [
  facet([[392, 912], [408, 884], [446, 850], [520, 838], [588, 812], [640, 822], [700, 846], [780, 872], [850, 892], [850, 912]], "#1b515f"),
  facet([[398, 912], [426, 895], [470, 886], [520, 874], [552, 847], [563, 818], [549, 802], [530, 804], [520, 818], [511, 803], [523, 784], [552, 772], [588, 774], [622, 794], [664, 826], [720, 853], [800, 877], [880, 895], [860, 912], [620, 926], [460, 922]], "#2c7783"),
  facet([[430, 912], [500, 894], [548, 867], [575, 830], [574, 806], [566, 789], [589, 789], [607, 812], [606, 846], [580, 880], [540, 912]], "#1d5966"),
  pen([[513, 806], [526, 787], [552, 775], [588, 777], [622, 797], [664, 829], [716, 855]], 4.4, { tint: "#d5e6da", press: [1, 0.2] }), facet(P.joined([[511, 812, 6], [521, 819, 5], [503, 823, 4], [531, 806, 5], [495, 834, 2.6], [512, 830, 3]].map(([x, y, q]) => P.circle(x, y, q, 9))), "#d5e6da", false),
  pen([[593, 800], [608, 830], [600, 864], [574, 892]], 2.2, { tint: "#8fbdb8" }), pen([[628, 816], [640, 842], [632, 874], [610, 896]], 1.9, { tint: "#6fa5a4" }), pen([[668, 842], [676, 862], [666, 886]], 1.6, { tint: "#6fa5a4" }),
];
// A nearer swell hides the foot of it.
const near = () => facet([[330, 903], [390, 905], [450, 898], [520, 902], [600, 893], [690, 897], [770, 886], [840, 886], [910, 893], [910, 936], [330, 936]], SEA[6]);
const timbers = () => { const [x, y] = WRECK; return place(group(
  // The mast, with a rag of the sail, and loose planks.
  facet([[-88, 14], [-86, 9.4], [-46, 21], [-47, 25]], "#8a6038", false), soft([[-82, 13], [-76, 25], [-66, 23], [-60, 30], [-52, 24], [-49, 23], [-62, 17]], "#efe2c2"), facet([[62, 22], [64, 18], [92, 9], [94, 13]], "#8a6038", false), facet([[36, 34], [38, 30], [66, 33], [66, 37]], "#74502f", false),
  // The biggest piece of her: planks on two ribs, and the ringbolt.
  facet([[-44, 9], [-38, 3], [-41, -1], [20, -11], [18, -7], [31, -9], [27, -2], [34, 0], [28, 7], [-30, 18], [-36, 13]], "#a06c42", false), facet([[-44, 9], [-38, 8], [32, -2], [34, 0], [28, 7], [-30, 18], [-36, 13]], "#6b4429", false), strokes([[[-38, 4], [30, -6]], [[-20, 0], [-16, 15]], [[12, -9], [16, 8]]], 1.6, "#4a2c18"),
  strokes(times(4, (i) => [[-46 + i * 23, 16 - i * 2 + (i % 2) * 5], [-26 + i * 23, 14 - i * 2 + (i % 2) * 5]]), 2.4, "#d5e6da"),
), x, y); };
const ring = () => place(pen([[3, -3], [-2, -9], [3, -15], [9, -12], [9, -6], [4, -2.6]], 2.6, { tint: "#d9e0de", press: [1, 1] }), WRECK[0] + 12, WRECK[1] - 4);
// He lies across it with his legs in the water.
const castaway = () => place(draw("chris", { state: "sailor", scale: 0.62, pose: { hip: [0, -50], chest: [2, -78], legs: [[[8, -28], [3, -5], 30], [[-3, -27], [-8, -5], 40]], hands: [[6, -108], [12, -103]], tilt: -38 } }), WRECK[0] - 56, WRECK[1] + 9, { turn: 74 });

// ── What a few of them hold ──
const fiddle = () => { const [x, y] = marksOf("oleary").far; return place(group(soft([[-12, 0], [-9, -4.6], [-4, -3], [0, -4], [3, -1.4], [3, 1.4], [0, 4], [-4, 3], [-9, 4.6]], "#a9622c"), pen([[2, 0], [15, 0]], 1.8, { tint: "#4a2c18", press: [1, 1] }), pen([[-9, 0], [13, 0]], 0.6, { tint: CREAM, press: [1, 1] })), x - 3, y - 1, { turn: -28 }); };
const noose = () => { const [x, y] = marksOf("pete").far; return pen([[x, y - 2], [x - 1, y + 9], [x - 6, y + 16], [x - 1, y + 24], [x + 4, y + 16], [x - 1, y + 9]], 1.8, { tint: "#d8c79a", press: [1, 1] }); };
const HELD = { oleary: fiddle, pete: noose };

// ── The key ──
const KEY = { x: [46, 246], y: 786, step: [22.3, 24.4] };
const KEYS = [["aboard", "joined", "turned", "away", "silent", "freed", "veracruz"], ["strangled", "blade", "drowned", "battle", "asleep", "wrecked"]];
// The entry for the colours has two lines, and pushes down what stands under it.
const keyAt = (name) => { const c = KEYS.findIndex((k) => k.includes(name)), i = KEYS[c].indexOf(name); return [KEY.x[c], KEY.y + i * KEY.step[c] + (c === 0 && i > 1 ? 13 : 0)]; };
function keySigns() {
  const at = (name, f) => f(...keyAt(name)), small = (kind, dy = -10, k = 0.72, dx = 11) => (x, y) => sign(kind, x + dx, y + dy, k), gold = HUE.azuka;
  return [
    at("aboard", (x, y) => [line([[x - 4, y - 5], [x + 26, y - 5]], 5, RED), line([[x - 4, y + 1.4], [x + 26, y + 1.4]], 3.6, gold)]),
    // The ships by colour and yarn, from left to right and down.
    at("joined", (x, y) => Object.keys(FAMILY).map((s, i) => { const u = x - 6 + (i % 2) * 20, v = y - 5 + (i >> 1) * 8, p = [[u, v], [u + 15, v]]; return [line(p, 4.6, FAMILY[s]), yarn(p, 4.6, FAMILY[s], s, { magdelena: [5, 3], rosa: [2, 2.6], "santa-sabina": [3.2, 1.6] }[s])]; })),
    at("turned", (x, y) => [line([[x - 6, y - 3], [x + 7, y - 3]], 4, HUE.lesage), line([[x + 7, y - 3], [x + 20, y - 3]], 4, TURNED)]),
    at("away", (x, y) => { const top = y - 3 - STRAND, p = (i) => [[x - 4, top + i * STRAND], [x + 26, top + i * STRAND]]; return [bed(p(1), STRAND * 2 + FAINT, BED), ["novia", "dubec", "rombeau"].map((id, i) => faint(p(i), FAINT, under(id))), tie(x + 11, top, 3)]; }),
    at("silent", (x, y) => [line([[x - 4, y - 2.1], [x + 8, y - 2.1]], 3.6, gold), frayed(x + 8, y - 2.1, gold, 3.6, -90)]), at("freed", (x, y) => place(group(chain(0, 0)), x + 9, y - 3, { scale: 0.8 })), at("veracruz", small("door", -13, 0.72)),
    at("strangled", small("throat", -16, 0.54, 9)), at("blade", (x, y) => [sign("blade", x + 2, y - 12, 0.52), sign("spike", x + 11, y - 11, 0.46)]), at("drowned", small("wave", -12, 0.68)), at("battle", small("gun", -11, 0.72, 14)), at("asleep", small("eye", -9, 0.7)), at("wrecked", small("wreck", -11, 0.68, 9)),
  ];
}
const under = (id) => mix(HUE[id], "#10333f", 0.2), BED = "#07171e";
// A lashing round a band of n strands.
const tie = (x, y, n) => pen([[x + 1.4, y - 3.4], [x - 1.4, y + (n - 1) * STRAND + 3.4]], 2.8, { tint: "#e9dcb8", press: [1, 1], curved: false });
// Each band is tied twice under each ship.
const ties = () => SHIPS.flatMap(({ id, hold }) => (AWAY[id] || []).filter((c) => c.length > 1).flatMap((c) => TIES[id].map((x) => tie(x, Math.min(...c.map((p) => depth(p, id))), c.length))));

// followed(id) gives the lives and tours in which somebody is met. Whoever chooses one of them sees that thread shine, with the person at one end and the sign at the other.
function scene(words, followed) {
  const C = courses(), own = (id, ...parts) => { const names = followed(id); return names.length ? K.belongs(names.length > 1 ? names : names[0], parts) : parts; }, ship = (id) => joined(id);
  const boats = { flip: SLOOP.flip, turn: SLOOP.turn, scale: SLOOP.k }, small = H.sloop();
  return group(
    grounds(words), shore(), hulk(), wash(), quay(), place(group(church(0, 0)), ...CHURCH, { scale: 0.92 }), sleepers(),
    C.dim.map(({ points }) => bed(points, FAINT, BED)), C.dim.map(({ id, points }) => own(id, faint(points, FAINT, under(id)))),
    SHIPS.map((s) => place(group(s.made.rigging), s.x, WATER, { scale: s.k })),
    [...SHIPS].reverse().map((s) => place(group(s.made.body), s.x, WATER, { scale: s.k })),
    own("ignacio", line(bezier(handOf("ignacio"), [1190, 846], [1222, 858], [CHURCH[0] + 20, CHURCH[1] - 28]), 3.4, HUE.ignacio)),
    breaker(), near(), timbers(), place(group(small.rigging), SLOOP.x, SLOOP.y, boats), place(group(small.body), SLOOP.x, SLOOP.y, boats),
    [...C.bright].reverse().map(({ id, points, tint = HUE[id] }) => [id === "chris" && threshold(...CHURCH), own(id, line(points, wide(id), tint), yarn(points, wide(id), tint, ship(id)))]),
    ties(), C.breaks.map((x, i) => H.foam(x - 12, x + 12, SURFACE + 1, FOAM, 60 + i)),
    SHIPS.map((s, i) => H.foam(s.x + 6, s.bow - 14, WATER + 8, FOAM, i + 3)), H.foam(SLOOP.x - 56, SLOOP.x + 4, SLOOP.y + 6, FOAM, 8),
    Object.entries(ENDS).map(([id, e]) => own(id, e.open ? frayed(...e.at, HUE[id], wide(id)) : sign(e.sign, ...e.at, e.sign === "throat" ? 0.86 : 1))),
    Object.entries(LOST).map(([id, e]) => own(id, frayed(...e.at, under(id), 3))), own("rombeau", frayed(...ROMBEAU, under("rombeau"), 3)), own("lesage", frayed(1284, 712, TURNED, 4, -90)),
    own("chris", castaway(), ring()),
    Object.keys(PEOPLE).map((id) => own(id, figure(id), HELD[id]?.())),
    keySigns(),
    boat(22, 64, "#7b5439"), platform(82, 202), boat(216, 368, "#6d4a33"), boat(398, 438, "#8a6a42"), boat(454, 662, "#5f4a34"), boat(697, 735, "#8a6a42"), boat(748, 871, "#7a4a3e"), boat(890, 1014, "#a99a80"), boat(1072, 1114, "#7b5439"),
    [["azuka", 96], ["mahu", 139], ["bigneed", 182]].map(([id, x]) => own(id, place(group(chain(0, 0)), x - 2, ROW + 3, { scale: 0.76 }))), own("willy", place(group(chain(0, 0)), 766, ROW + 4, { scale: 0.86 })), own("hoodahs", place(group(chain(0, 0)), 1090, ROW + 2, { scale: 0.86 })),
  );
}

// ── Words: where each stands. What it says is in the view, or is the name of a person or a ship ──
const TITLE = { size: 18, kind: "tier" }, SMALL = { size: 13 }, ENTRY = { side: 1, kind: "plain", size: 13 };
// key: [x, y, options], y for the first line; broken says how many words stand on each.
const WORDS = {
  "was-new-ark": [218, 96, SMALL], "when-new-ark": [218, 111, SMALL], "when-windward": [420, 213, SMALL], "when-magdelena": [570, 154, SMALL], "when-rosa": [784, 172, SMALL], "when-castillo": [952, 170, SMALL], "was-sabina": [1212, 50, SMALL], "when-sloop": [588, 755, SMALL],
  "end-magnan": [386, 472, { broken: [2, 2] }], "end-dubec": [1091, 456, { broken: [1, 2] }], "end-willy": [1158, 473, { broken: [3, 2] }], "end-red-jack": [1218, 473, { broken: [2, 1, 2] }],
  "end-melind": [634, 668, { broken: [2, 1] }], "end-yancy": [695, 682, { broken: [2, 2] }], "end-michet": [764, 682, { broken: [1, 2, 2] }], "end-ben": [835, 679, { broken: [3, 2] }], "end-pete": [898, 679, { broken: [2, 2] }], "end-jarden": [957, 674, { broken: [2, 2] }], "end-antonio": [1017, 674, { broken: [1, 2] }],
  "end-hoodahs": [1150, 630], "end-ned": [1181, 646], "end-oleary": [1212, 630], "end-bouton": [1243, 646], "end-boucher": [1274, 630], "end-azuka": [1316, 648],
  "off-callao": [1222, 684, { ...TITLE, size: 13 }], "callao-dead": [1222, 667],
  "end-rombeau": [1090, 677, { broken: [2, 2] }], "end-lesage": [1216, 739], "end-chris": [934, 848],
};
const PLACES = { "new-ark": [218, 80, TITLE], windward: [420, 197, TITLE], magdelena: [570, 138, TITLE], rosa: [784, 156, TITLE], "castillo-blanco": [952, 154, TITLE], "santa-sabina": [1212, 34, TITLE], "rio-hato": [1216, 755, { ...TITLE, size: 13 }], veracruz: [1270, 921, { ...TITLE, size: 15 }] };

// The names of the row stand as near as they can under their people and a clear step apart. No name reaches a thread that comes down through the row.
const NAME = { kind: "plain", size: 15 }, STEP = 6, DOWN = [18, 674, 689, 876, 884, 1012, 1060, 1130];
function abreast(names) {
  const at = names.map(([x]) => x), room = at.map((x) => { const i = DOWN.findIndex((wall) => wall > x); return [DOWN[i - 1], DOWN[i]]; });
  for (let k = 0; k < 600; k++) {
    for (let i = 1; i < at.length; i++) { const over = (names[i - 1][1] + names[i][1]) / 2 + STEP - (at[i] - at[i - 1]); if (over > 0) { at[i - 1] -= over / 2; at[i] += over / 2; } }
    names.forEach(([, wide], i) => { at[i] = Math.min(room[i][1] - wide / 2, Math.max(room[i][0] + wide / 2, at[i])); });
  }
  return at;
}

// ── Journeys ──
// A life is followed along its own thread, from ship to ship and never back.
const ROOMS = { "magdelena-captains-cabin": "magdelena", "rosa-hold": "rosa", "castillo-blanco-grounds": "castillo-blanco", "castillo-back-cabin": "castillo-blanco", "ambush-road": "rio-hato", "veracruz-church": "veracruz", "bay-of-campeche-wreck": "sloop" };
const SPOTS = { ...Object.fromEntries(SHIPS.map(({ id, hold }) => [id, [(hold.x0 + hold.x1) / 2, (hold.top + hold.low) / 2]])), "off-callao": [1351, 640], "rio-hato": [1352, 737], veracruz: [CHURCH[0] + 20, CHURCH[1] - 14], sloop: [WRECK[0] + 20, WRECK[1] - 16] };
// A life begins with its owner, and ends at its owner's own sign.
const OWN = { "willy/rosa": "rosa/willy", "benbenson/port-royal-2": "castillo-blanco", "willy/cow-island": "santa-sabina", "willy/darien": "dead/willy", "azuka/pacific-death": "dead/azuka", "benbenson/big-cayemite": "dead/ben", "redjack/pacific": "silent/red-jack" };
const ORDER = Object.keys(SPOTS), chapter = (visit) => Number(visit.locator.match(/Ch\. (\d+)/)?.[1] || 0);
// Off Callao these two are on the Sabina, and live.
const OFF_CALLAO = ["chris", "novia"];
function ashore({ key, visits }) {
  let last = -1;
  const spot = ({ id, place_id }) => OWN[id] || (place_id === "pacific-approach-callao" && OFF_CALLAO.includes(key) ? "off-callao" : ROOMS[place_id] || place_id);
  const rank = (at) => (/^(dead|silent)\//.test(at) ? ORDER.length : at.includes("/") ? 0 : ORDER.indexOf(at));
  return visits.map((v) => ({ ...v, spot: spot(v) })).filter((v) => { const i = rank(v.spot); return i >= Math.max(0, last) && chapter(v) > 5 && ((last = i), true); });
}
// The bends of one thread between two of its ships.
function along(thread, a, b) {
  const near = (p, from) => thread.reduce((best, q, i) => (i >= from && K.dist(p, q) < K.dist(p, thread[best]) ? i : best), from), i = near(a, 0), way = [];
  for (const p of thread.slice(i + 1, near(b, i))) if (K.dist(p, way.at(-1) || a) > 20 && K.dist(p, b) > 16) way.push(p.map(K.round));
  return way.length ? way : [[K.round((a[0] + b[0]) / 2), K.round((a[1] + b[1]) / 2)]];
}
const hop = (a, b) => [[K.round((a[0] + b[0]) / 2), K.round(Math.min(a[1], b[1]) - 12 - Math.abs(a[0] - b[0]) * 0.13)]];
const headOf = (id) => { const [x, y] = marksOf(id).crown; return [K.round(x), K.round(y - 9)]; };
const KEEP = { "red-jack": "redjack", ned: "bigneed" };
const LAST = { "veracruz/novia": [HOME.novia, 700], "veracruz/mahu": [HOME.mahu, 790], "veracruz/chris": aboard([30, -11]).map(K.round), "silent/rombeau": [ROMBEAU[0], ROMBEAU[1] + 9], "silent/lesage": [1292, 712] };
// Where a stop lies: at the sign that ends a thread, or over the head of a figure.
function spotOf({ id, entity_id }) {
  const [tour, name] = id.split("/"), end = { ...ENDS, ...LOST }[KEEP[name] || name];
  return LAST[id] || (["dead", "silent"].includes(tour) ? [end.at[0], end.at[1] + (LOST_AT_SEA.includes(KEEP[name] || name) && end.open ? -8 : 9)] : headOf(entity_id)); // off Callao the names stand close under the ends
}
// Ways that must go round something. A text in place of bends says what lies between two scenes.
const WAYS = {
  "veracruz/novia>veracruz/mahu": () => [[HOME.novia - 4, 742]],
  "veracruz/mahu>veracruz/ignacio": (thread) => [...along(thread.mahu, LAST["veracruz/mahu"], SPOTS.veracruz), [CHURCH[0] + 20, CHURCH[1] - 28], [1222, 858], [1184, 838]],
  "veracruz/ignacio>veracruz/chris": () => [[1132, 862], ...along(K.smooth(ALONE, 30), [1120, 894], LAST["veracruz/chris"])],
  "dead/pete>dead/willy": "way-darien", "dead/willy>dead/azuka": () => [[1184, 416], [1290, 414], [1303, 440], [1303, 580]],
  "silent/magnan>silent/dubec": () => [[398, 456], [430, 472], [1030, 474], [1064, 466]], "silent/dubec>silent/jarden": "way-march", "silent/antonio>silent/red-jack": "way-pacific", "silent/red-jack>silent/hoodahs": "way-callao", "silent/boucher>silent/rombeau": "way-sinking", "silent/rombeau>silent/lesage": "way-ashore",
};
const TOURS = { "pf-co-new-ark": "#e3a52e", "pf-co-magdelena": "#4fb48c", "pf-co-white": "#5a9fd6", "pf-co-dead": "#d98a3a", "pf-co-silent": "#a888d6", "pf-co-veracruz": "#e58a7e" };
// A number in white must stand on it, so a life that is drawn in a pale thread is followed in a deeper tone.
const LIVES = { novia: "#4aa98a", azuka: "#e3b120", mahu: "#e8861f", redjack: "#c9a24a", ben: "#b98d50", willy: "#b98fdc", lesage: "#b3951a", rombeau: "#3fae88" };

function buildGenealogy(outBase) {
  const dir = resolveSheetDir(SHEET, outBase), source = loadSourceGroup(GROUP), { sheet } = loadPirateFreedomSheet(SHEET), { say } = sheetWords(source, SHEET);
  const src = buildSourceIndex(source), about = buildSourceIndex(source, sheet.sources), captions = sheet.wording.captions;
  const met = Object.fromEntries(sheetTours(source, SHEET).flatMap((t) => t.stops).map((s) => [s.id, s])), spotAt = (id) => (met[id] ? spotOf(met[id]) : SPOTS[id]);
  const placeName = (id) => met[id] ? met[id].place : id === "off-callao" ? captions[id] : source.byId.places.get(id === "sloop" ? "bay-of-campeche-wreck" : id).name, person = (id) => source.byId.entities.get(id);
  const settlements = {}, titles = {}, passages = [], words = [];
  // One title holds all the lines of a caption, so they keep together at every size.
  const lay = (says, x, y, { broken = [], size = 13.4, kind = "warning", side = 0 } = {}) => {
    // Words of one line are joined by spaces at which no line may break.
    const w = says.split(" "), text = broken.length ? broken.map((n, i) => w.splice(0, i < broken.length - 1 ? n : w.length).join("\u00a0")).join(" ") : says, wrap = broken.length && 6;
    if (titles[text]) throw new Error(`${SHEET}: two captions read "${says}"`);
    const lines = wrap ? letters.wrapped(text, wrap) : [text], wide = Math.max(...lines.map((t) => letters.typeWidth(t, size, true))) * (kind === "polity" ? 1.3 : 1.05), high = (lines.length - 1) * size * 1.14, mid = x + (side * wide) / 2.1;
    titles[text] = { at: [K.round(mid), K.round(y + high / 2)], size, kind, ...(wrap && { wrap }) }; words.push([mid - wide / 2 - 8, y - size, mid + wide / 2 + 8, y + high + size * 0.5]);
  };
  lay(sheet.name, 190, 654, { size: 42, kind: "polity", broken: [2, 1] });
  lay(sheet.title, 190, 729, { size: 21, kind: "plain" });
  lay(sheet.author, 190, 750, { size: 15.5, kind: "plain" });
  for (const [id, spot] of Object.entries(PLACES)) lay(placeName(id), ...spot);
  lay(source.byId.custody_chains.get("cust-bretagne-sloop").item_name, 588, 739, { ...TITLE, size: 16 });
  const called = (id) => captions[`name-${id}`] || person(id).name, row = Object.keys(PEOPLE).filter((id) => !PEOPLE[id].y), stand = abreast(row.map((id) => [PEOPLE[id].x, letters.typeWidth(called(id), NAME.size, true, NAME.size * 0.04)]));
  row.forEach((id, i) => lay(called(id), stand[i], ROW + 31, NAME));
  lay(called("ignacio"), PEOPLE.ignacio.x, PEOPLE.ignacio.y + 31, NAME);
  for (const [key, spot] of Object.entries(WORDS)) lay(say(key), ...spot);
  for (const name of KEYS.flat()) { const [x, y] = keyAt(name); lay(say(`key-${name}`), x + (KEYS[0].includes(name) ? 45 : 37) - (name === "joined" ? 3 : 0), y, name === "joined" ? { ...ENTRY, broken: [5, 5] } : ENTRY); }

  // Tours go from figure to figure. Lives go from hull to hull.
  const put = (name, at) => { settlements[name] = { at: at.map(K.round), minZoom: 16, kind: "illustrated" }; return name; };
  const threads = {}, C = courses();
  for (const run of [...C.bright, ...C.dim].sort((a, b) => a.n - b.n)) (threads[run.id] ||= []).push(...run.points);
  const visit = (v, place, r = v) => ({ id: v.id, place, label: v.label || r.epithet, locator: v.locator || r.locator, note: v.note || r.note, refs: src.refs(v.refs || r.refs) });
  const tours = sheetTours(source, SHEET).map((t) => {
    t.stops.forEach((s) => put(s.place, spotOf(s)));
    t.stops.slice(1).forEach((s, i) => {
      const last = t.stops[i], way = WAYS[`${last.id}>${s.id}`], ends = { from: last.place, to: s.place };
      passages.push(typeof way === "string" ? { ...ends, directed: true, break: say(way) } : { ...ends, via: way ? way(threads) : hop(spotOf(last), spotOf(s)), mode: "sea" });
    });
    const visits = t.stops.map((s) => visit(s, s.place, person(s.entity_id)));
    return { name: t.name, ...(t.major && { major: true }), tint: TOURS[t.id], note: t.note, refs: [...new Set(visits.flatMap((v) => v.refs))].sort((a, b) => a - b), stops: visits.map((v) => v.place), visits };
  });
  const [volume] = sheetBooks(source, SHEET), lives = volume.routes.map((r) => {
    const seen = ashore(r);
    seen.forEach((v) => put(placeName(v.spot), spotAt(v.spot)));
    seen.slice(1).forEach((v, i) => v.spot !== seen[i].spot && passages.push({ from: placeName(seen[i].spot), to: placeName(v.spot), via: along(threads[r.key], spotAt(seen[i].spot), spotAt(v.spot)), mode: "sea", names: [r.name] }));
    const visits = seen.map((v) => visit(v, placeName(v.spot)));
    return { name: r.name, tint: LIVES[r.key] || HUE[r.key], note: r.note, refs: src.refs(r.refs), stops: visits.map((v) => v.place), visits };
  });

  const followed = (id) => [...volume.routes.filter((r) => r.key === id).map((r) => r.name), ...sheetTours(source, SHEET).filter((t) => t.stops.some((s) => s.entity_id === id)).map((t) => t.name)];
  words.push([34, KEY.y - 24, 390, 944]); // no streak runs through the key
  const art = tidy(scene(words, followed)), geography = { chart: "elevation", horizon: 958, brief: sheet.brief, note: sheet.note, sources: about.list, structures: art.structures, lines: art.lines }, places = { settlements, titles };
  const book = { title: volume.title, limits: volume.limits, sources: src.list, routes: [...tours, ...lives] };
  tagSheet(source, SHEET, { geography, places, books: [book] });
  const write = (file, value) => writeJSON(path.join(dir, file), value), map = path.join(dir, "map.json");
  write("geography.json", geography); write("places.json", places); write("passages.json", passages); write("vol-01-pirate-freedom.json", book);
  write("map.json", { version: 1, id: SHEET, name: sheet.name, title: sheet.title, author: sheet.author, category: sheet.category, ...(sheet.kind && { kind: sheet.kind }), standard: 3, layout: "dense", preview: [14, 14, 1372, 932], companion: sheet.companion, geography: "geography.json", places: "places.json", passages: "passages.json", books: ["vol-01-pirate-freedom.json"] });
  writeStage(dir, "live");
  return weigh(map);
}

module.exports = { buildGenealogy };
