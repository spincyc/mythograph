// Able's way over the map "From the Ice to the Fire", one thread for each volume. In The Knight
// it is the twisted cord of the set. In The Wizard, when he has come back in mail with gold rings
// in it, it is a darker band with links of gold. Where Cloud carries him it rises off the ground
// and leaves a shadow there; where he is out of this world, it is a row of stitches.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const { GOLD, GREEN, VELLUM } = require("./common");
const { flat, soft, many, lighter } = require("./land-ground");
const { group, times, dist } = K;

// Legs that follow one another are one curve, and only then is it cut into its legs again, so
// that no corner shows where one ends and the next begins.
const bend = (runs) => Object.assign({}, ...runs.map((legs) => {
  const ids = Object.keys(legs), all = ids.flatMap((id, i) => legs[id].slice(i ? 1 : 0)), fine = K.smooth(all, 9); let from = 0, seen = 0;
  return Object.fromEntries(ids.map((id, i) => {
    seen += legs[id].length - (i ? 1 : 0);
    const end = all[seen - 1], to = i === ids.length - 1 ? fine.length - 1 : fine.findIndex((p, k) => k > from && dist(p, end) < 0.01), leg = M.simplify(fine.slice(from, to + 1), 0.9);
    from = to;
    return [id, leg];
  }));
}));
const ONE = bend([
  { boat: [[620, 744], [642, 724], [653, 698], [655, 672], [655, 648]], river: [[655, 648], [658, 630], [664, 608], [668, 580], [664, 550]], glennidam: [[664, 550], [655, 512], [638, 476], [614, 444]] },
  { griffinsford: [[664, 550], [634, 562], [608, 552], [592, 538]] },
  { cave: [[614, 444], [646, 434], [668, 442], [682, 460]] },
  { outlaws: [[614, 444], [604, 426], [598, 402]] },
  { fight: [[655, 648], [652, 672], [640, 684], [612, 684], [574, 690], [544, 722], [530, 776], [522, 836]] },
  { below: [[518, 884], [560, 914], [660, 920], [780, 908], [868, 894], [950, 886], [1016, 862], [1044, 832]], sail: [[1044, 832], [1064, 790], [1066, 730], [1052, 672]], climb: [[1052, 672], [1064, 634], [1080, 590], [1082, 540], [1080, 490], [1088, 430], [1098, 380], [1110, 334]] },
  { north: [[1052, 672], [1036, 716], [992, 752], [930, 768], [866, 752], [828, 706], [814, 650], [804, 604]], sheerwall: [[804, 604], [798, 572], [802, 542], [812, 514]], warway: [[812, 514], [812, 474], [800, 428], [766, 404], [724, 400]], woods: [[724, 400], [686, 404], [656, 396], [634, 370], [611, 346]], pass: [[611, 346], [572, 326], [530, 316], [470, 310], [410, 310]], jotunland: [[410, 310], [388, 326], [384, 366], [374, 416], [354, 458], [320, 482], [286, 472], [262, 466]], aelfrice: [[262, 466], [252, 500], [280, 556], [350, 588], [436, 580], [506, 508]] },
]);
const TWO = bend([
  { down: [[292, 146], [280, 200], [298, 260], [288, 320], [296, 380], [286, 428]], south: [[286, 428], [302, 444], [328, 420], [350, 376], [364, 340], [370, 310]], over: [[370, 310], [360, 264], [350, 216], [368, 168], [430, 142], [540, 134], [680, 140], [790, 168], [858, 218], [886, 278], [890, 336]], redhall: [[890, 336], [900, 366], [926, 388]], city: [[926, 388], [952, 414], [962, 470], [972, 530], [990, 580], [1002, 614]] },
  { utgard: [[370, 312], [340, 334], [306, 352], [252, 368], [196, 370], [152, 348], [130, 316]] },
  { march: [[926, 388], [900, 390], [860, 412], [800, 448], [750, 494], [722, 550], [704, 606], [684, 642]], coast: [[684, 642], [692, 662], [722, 664], [750, 640], [776, 612], [812, 604]], forcetti: [[812, 604], [856, 610], [886, 616], [914, 627], [952, 631], [1002, 614]], desert: [[1002, 614], [1022, 604], [1038, 606]], greenflood: [[1038, 606], [1054, 640], [1100, 684], [1156, 700], [1206, 672], [1232, 636], [1264, 622], [1296, 634], [1314, 664]], fall: [[1314, 664], [1314, 706], [1326, 744]], up: [[1326, 744], [1352, 746], [1366, 712], [1364, 660]], fords: [[1364, 660], [1368, 600], [1372, 540], [1362, 480], [1350, 420], [1354, 350], [1346, 290], [1318, 264], [1288, 270], [1268, 304], [1264, 344], [1278, 372]] },
]);

const lengthOf = (line) => line.slice(1).reduce((s, p, i) => s + dist(line[i], p), 0);
const turn = ([x, y], [u, v], pts) => pts.map(([a, b]) => [x + u * a - v * b, y + v * a + u * b]);
const marks = (line, gap, pts) => { const n = Math.max(1, Math.round(lengthOf(line) / gap)); return times(n, (i) => { const { at, dir } = P.along(line, (i + 0.5) / n); return turn(at, dir, pts); }); };
// First the vellum about the whole band, so that it shows on snow, on leaves and on ash, then the
// band, then what is on it. So nothing cuts it where two legs meet.
const strand = (lines, w, tint, gap, pts, mark) => group(lines.map((l) => soft(K.ribbon(l, w + 3.4), VELLUM.white)), tint && lines.map((l) => soft(K.ribbon(l, w), tint)), many(lines.flatMap((l) => marks(l, gap, pts)), mark));
const cord = (...lines) => strand(lines, 5, GREEN.able, 30, [[-5.6, 2.5], [1, -2.5], [5.6, -2.5], [-1, 2.5]], "#0c4a28");
const links = (...lines) => strand(lines, 5.4, "#0d5230", 29, [[-6, 0], [0, 2.7], [6, 0], [0, -2.7]], GOLD.leaf);
const stitches = (...lines) => strand(lines, 3.2, null, 15, [[-4, -2], [4, -2], [4, 2], [-4, 2]], GREEN.able);
// In the air: its shadow on the ground, and wings.
const shade = (line, high = 28) => P.shadow(K.ribbon(line.map(([x, y], i) => { const h = high * Math.sin(Math.PI * Math.min(1, Math.max(0.06, lengthOf(line.slice(0, i + 1)) / lengthOf(line)))); return [x + h * 0.4, y + h]; }), 7));
const feathers = (s) => [[[-2, 3 * s], [-20, 15 * s], [-7, 4 * s]], [[-6, 3 * s], [-23, 9 * s], [-10, 3 * s]], [[3, 3 * s], [-12, 20 * s], [-2, 4 * s]]];
const wings = (line, n = Math.max(1, Math.round(lengthOf(line) / 150))) => times(n, (i) => P.along(line, (i + 0.5) / n)).flatMap(({ at, dir }) => [1, -1].flatMap((s) => feathers(s).map((r) => turn(at, dir, s > 0 ? r : r.slice().reverse()))));
const lifted = (line, n, high) => group(shade(line, high), links(line), many(wings(line, n), VELLUM.white));
const head = (line, t, tint) => { const { at, dir } = P.along(line, t); return group(flat(turn(at, dir, [[13, 0], [-8, 10.4], [-4, 0], [-8, -10.4]]), VELLUM.white), flat(turn(at, dir, [[9.8, 0], [-5.6, 7.6], [-2.6, 0], [-5.6, -7.6]]), tint)); };

const AIR = ["down", "over", "fall", "up"];
const HEADS = { ONE: { river: 0.55, fight: 0.62, sail: 0.5, climb: 0.8, north: 0.42, warway: 0.42, pass: 0.45, jotunland: 0.45 }, TWO: { down: 0.62, south: 0.6, utgard: 0.55, over: 0.55, city: 0.5, march: 0.7, coast: 0.5, forcetti: 0.55, greenflood: 0.45, fords: 0.3 } };
const chain = (legs, ...ids) => ids.flatMap((id, i) => legs[id].slice(i ? 1 : 0)), heads = (legs, at, tint) => Object.entries(at).map(([id, t]) => head(legs[id], t, tint));
const knight = () => lighter(group(stitches(ONE.below, ONE.aelfrice), cord(ONE.griffinsford, ONE.cave, ONE.fight, chain(ONE, "sail", "climb"), chain(ONE, "north", "sheerwall", "warway", "woods", "pass", "jotunland"), chain(ONE, "boat", "river", "glennidam", "outlaws")), heads(ONE, HEADS.ONE, GREEN.able)), { small: 0, off: 0.6 });
const wizard = () => lighter(group(AIR.map((id) => shade(TWO[id])), links(TWO.utgard, chain(TWO, "down", "south", "over", "redhall", "city"), chain(TWO, "march", "coast", "forcetti", "desert", "greenflood", "fall", "up", "fords")), many(AIR.flatMap((id) => wings(TWO[id])), VELLUM.white), heads(TWO, HEADS.TWO, "#0d5230")), { small: 0, off: 0.6 });

module.exports = { ONE, TWO, cord, links, stitches, lifted, head, knight, wizard };
