// The black tree of "One Is Always Left". Its trunk is Gerald Tarrant, and he holds the blade that has pruned it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const W = require("./genealogy-wood");
const { f, flat, l, BARK, stub, sawn, timber, run, side, lerp, COLD } = W;
const { group } = K;

// Behind him the old trunk goes up and leans to the right; below the belt his coat is bark, and his feet are roots.
// The side towards the fire, from the shoulder of the tree down to its root.
const EDGE = [[580, 362], [600, 404], [586, 452], [554, 512], [549, 588], [566, 656], [574, 728], [576, 790], [562, 836], [578, 872], [614, 903]], INNER = [[582, 878], [545, 838], [555, 790], [548, 730], [543, 664], [530, 592], [537, 514], [566, 450], [582, 408]];
const warmSide = () => group(f([...EDGE, ...INNER], BARK.ember), [[[588, 418], [568, 462], [546, 516]], [[540, 560], [541, 612], [556, 662]], [[560, 700], [566, 760], [558, 812]], [[554, 840], [566, 872], [590, 892]]].map((p) => l(p, 3.6, "#5c2a22", [0.1, 0.1])));
const old = () => group(f([[572, 670], [546, 590], [550, 510], [584, 452], [600, 404], [582, 366], [566, 338], [556, 314], [538, 312], [524, 300], [506, 305], [490, 298], [474, 311], [456, 314], [444, 334], [426, 380], [430, 460], [420, 560], [430, 670]], BARK.black),
  [[[466, 334], [492, 390], [492, 470], [482, 560]], [[486, 322], [512, 380], [508, 450], [500, 540]], [[510, 316], [540, 366], [528, 440], [512, 500], [508, 590]], [[536, 328], [562, 376], [552, 432], [530, 480]], [[452, 340], [466, 400], [470, 440]]].map((p) => l(p, 5, "#352b36", [0.1, 0.1])),
  l([[494, 408], [502, 396], [514, 402], [516, 418], [506, 430], [495, 422], [494, 408]], 3.4, "#352b36", [1, 1]));
function trunk() {
  const body = [[366, 560], [350, 620], [352, 700], [334, 776], [292, 838], [226, 876], [150, 896], [236, 908], [300, 898], [322, 932], [368, 900], [410, 944], [452, 904], [500, 934], [556, 906], [614, 903], [578, 872], [562, 836], [576, 790], [574, 728], [566, 656], [549, 588], [520, 570], [452, 540], [436, 600], [418, 556], [404, 606], [386, 548], [378, 590]];
  return group(f(body, BARK.black), warmSide(),
    f([[366, 566], [351, 622], [353, 700], [335, 776], [293, 838], [228, 875], [312, 856], [352, 790], [368, 700], [364, 628]], BARK.cold),
    [[[392, 566], [386, 660], [394, 760], [366, 884]], [[416, 580], [420, 680], [414, 780], [414, 910]], [[438, 590], [454, 690], [456, 790], [470, 894]], [[380, 640], [376, 720], [356, 806], [306, 880]], [[490, 580], [506, 690], [508, 790], [520, 890]], [[518, 590], [528, 720], [526, 812], [550, 880]]].map((p) => l(p, 5, "#352b36", [0.1, 0.1])));
}

// ---- the boughs ----
// The one shoot that he spared. It leaves the stub of Almea's bough, bears Eric, and goes on alone for nine centuries.
const LIFE = { line: [[352, 560], [292, 498], [212, 470], [130, 452], [70, 408], [48, 340], [66, 274], [124, 238], [210, 226], [300, 228], [372, 226], [440, 206]], w: [25, 16], power: 1, seed: 5 };
const ERIC = [212, 470];
const twig = (a, b, c, w) => ({ line: [a, b, c], w: [w, 1.5], step: 14, fire: false });
const crown = () => timber([
  { line: [[540, 440], [590, 462], [650, 486], [744, 478]], w: [40, 13] }, // the Church
  { line: [[516, 590], [572, 608], [640, 636], [738, 630]], w: [34, 11] }, // the beasts
  { line: [[500, 330], [550, 322], [610, 348], [680, 352], [752, 384]], w: [42, 3] },
  twig([604, 346], [648, 338], [690, 342], 10), twig([680, 354], [724, 350], [772, 362], 7), twig([700, 362], [722, 392], [724, 420], 6), twig([610, 350], [640, 378], [676, 386], 9), twig([752, 384], [780, 392], [796, 412], 4),
], { grain: 0.7 });
// Sap still runs in it, a green band through black wood, brighter than all else on this side.
const sap = (b, w = 6.8) => { const pts = side(b.pts ? b : run(b), 0.06); return group(f(P.limb(pts, pts.map((_, i) => w + w * 0.3 * Math.sin(i))), "#a9dc62"), f(P.limb(side({ pts, w: pts.map(() => w) }, 0.12), pts.map(() => w * 0.34)), "#e0f7a4")); };
const FLOWERING = { line: [[446, 204], [444, 176], [424, 150], [392, 118]], w: [16, 12], power: 1, seed: 2, step: 12 };
// The piece as far as Eric, and the rest.
const parted = (() => { const { pts, w } = run(LIFE), k = pts.reduce((best, p, i) => (K.dist(p, ERIC) < K.dist(pts[best], ERIC) ? i : best), 0); return [{ pts: pts.slice(0, k + 1), w: w.slice(0, k + 1) }, { pts: pts.slice(k), w: w.slice(k) }]; })();
const life = (n) => group(W.grown([parted[n]]), sap(parted[n]));
const flowering = () => group(timber([FLOWERING], { grain: 0, cold: null }), sap(FLOWERING, 5.6));
const almea = () => stub([392, 506], [284, 584], 60);
const fallen = () => group(timber([{ line: [[246, 654], [206, 712], [140, 762], [76, 798], [28, 846]], w: [56, 8] }, { line: [[186, 738], [208, 800], [262, 850]], w: [28, 9] }, { line: [[128, 770], [130, 830], [100, 884]], w: [20, 4] }, twig([76, 798], [50, 796], [22, 778], 9), twig([160, 752], [120, 738], [84, 744], 10)]), sawn(248, 652, 28, -52));
// Seven times the family was cut back to one man. Outside him, on the same wood, is what became of the rest.
const SEVEN = [[122, 448], [60, 388], [52, 312], [92, 252], [164, 230], [238, 226], [310, 228]];
const STUBS = [[[92, 430], [62, 462]], [[52, 356], [16, 366]], [[60, 284], [22, 270]], [[126, 236], [112, 200]], [[200, 226], [208, 192]], [[272, 226], [284, 192]], [[346, 226], [360, 194]]];
const survivorsCuts = () => STUBS.map(([a, b]) => stub(a, b, 13, { flatness: 0.55 }));
// The eighth time: every bough of Reginal's house. Each runs in one sweep from behind his medallion to its bearer, and the
// blade has taken a piece out of it. The book says of Samiel alone whose son he is. It counts brothers, sisters and cousins
// among the others and does not say which is which, so between him and those five the line is broken.
const LOST = {
  samiel: [[446, 206], [502, 176], [556, 134], [604, 92], [648, 66]], betrise: [[446, 206], [508, 189], [572, 166], [664, 116], [752, 66]], dianna: [[446, 206], [512, 205], [580, 198], [644, 180], [700, 172]],
  imelia: [[446, 206], [512, 220], [582, 224], [700, 236], [756, 206], [800, 168]], mark: [[446, 206], [506, 234], [576, 252], [694, 252], [786, 266]], abechar: [[446, 206], [494, 246], [546, 280], [596, 292], [640, 290]],
};
const SURE = "samiel", TWIG = { betrise: [240, 26], imelia: [292, 17], mark: [280, 20] };
const long = (line) => line.slice(1).reduce((sum, p, i) => sum + K.dist(line[i], p), 0);
// The points of a line from one distance to another.
const part = (line, from, to, n = Math.max(3, Math.round((to - from) / 16))) => Array.from({ length: n }, (_, i) => P.along(line, (from + ((to - from) * i) / (n - 1)) / long(line)).at);
// What the stroke left in the air: a glint of cold light in every gap, and no edge that could be a second blade.
const glint = (p, q) => { const m = lerp(p, q, 0.5), d = K.dist(p, q), [x, y] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; const lens = (h, w) => [[m[0] - x * h, m[1] - y * h], [m[0] + y * w, m[1] - x * w], [m[0] + x * h, m[1] + y * h], [m[0] - y * w, m[1] + x * w]]; return group(P.glow(lens(15, 5), COLD.light), f(lens(12.5, 1.8), "#e6f6ff")); };
const turn = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
const broken = (way, end) => group([[32, 43], [50, 61], [68, 79]].map(([a, b]) => flat(P.limb(part(way, a, b, 3), [5, 5.4, 5]), BARK.black)), timber([{ line: part(way, 85, end, 3), w: [6, 12], power: 1, knots: 0 }], { grain: 0 }));
function house() {
  const ways = Object.entries(LOST).map(([id, line]) => [id, K.smooth(line, 4)]), stroke = (id) => (id === SURE ? [112, 144] : [104, 136]);
  return group(ways.map(([id, way]) => {
    const [from, to] = stroke(id), kept = part(way, 0, from), lost = part(way, to, long(way)), boughs = [{ line: lost, w: [13, 4] }];
    if (TWIG[id]) { const [at, size] = TWIG[id], [x, y] = P.along(way, at / long(way)).at; boughs.push(twig([x, y], [x + 11, y + size * 0.4], [x + 17, y + size], 5)); }
    return group(timber(boughs, { grain: 0 }), sawn(...lost[0], 7.5, turn(lost[1], lost[0])), id === SURE ? timber([{ line: kept, w: [14, 12], power: 1 }], { grain: 0 }) : broken(way, from), sawn(...kept.at(-1), 7.5, turn(kept.at(-2), kept.at(-1))));
  }), ways.map(([id, way]) => glint(...part(way, ...stroke(id), 2))));
}
const STUMPS = [[684, 872, 30], [760, 864, 28], [834, 870, 30], [904, 862, 27], [648, 924, 32], [730, 926, 33], [812, 924, 32], [892, 918, 32]];
// They stand on his own roots, for they were of one stock with him.
const roots = () => timber([{ line: [[548, 884], [612, 900], [700, 898], [800, 900], [936, 890]], w: [40, 5] }, { line: [[590, 892], [640, 878], [720, 872], [820, 878], [900, 866]], w: [26, 4] }, { line: [[560, 896], [640, 926], [740, 940], [860, 934]], w: [30, 4] }], { cold: null, grain: 0.6, tint: "#15111a" });
const brothers = () => group(roots(), STUMPS.map(([x, y, r], i) => { const k = i % 2 ? 1.12 : 0.94, at = (pts) => pts.map(([a, b]) => [x + a * r, y + (b > 0 ? b * k : b)]); return group(f(at([[-1, -26], [1, -26], [1.04, -8], [1.3, 6], [1.8, 16], [1, 13], [0.6, 24], [0.3, 13], [-0.3, 12], [-0.8, 22], [-0.9, 10], [-1.7, 14], [-1.2, 2], [-1.02, -10]]), BARK.black), f(at([[0.42, -14], [1, -26], [1.04, -8], [1.3, 6], [1.76, 15], [1, 8], [0.66, 4]]), BARK.ember), sawn(x, y - 27, r, 90, { flatness: 0.42 })); }));

module.exports = { old, trunk, crown, life, flowering, almea, fallen, survivorsCuts, house, brothers, LIFE, SEVEN, LOST, STUMPS };
