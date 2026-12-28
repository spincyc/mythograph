// The earth-fae: threads of cold blue that run north through both countries, pass under the Serpent
// and wind into the Forest. Black Sun Rising says so of the city (Ch. 1), of the road (Ch. 17), of
// Kale (Ch. 19 and 25) and of the sea bed (Ch. 21). From the valley in the east the power is drawn
// west (Crown of Shadows, Ch. 3), and from the farmhouse in the west it is drawn east (Dominion).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const M = require("../../kit/map");
const G = require("./land-ground");
const { group, times, dice, dist } = K;
const { flat, soft, jet, band } = G;

const FAE = { white: "#e6f8ff", light: "#8fd6f7", clear: "#80cbf1", blue: "#6fbfe9", deep: "#2f6f9b", sunk: "#4a8fb5", dim: "#24425e" };
const SUN = [338, 250], R = 108; // the Forest, a round blackness

const away = (p) => dist(p, SUN);
const about = (r, deg) => [SUN[0] + r * Math.cos((deg * Math.PI) / 180), SUN[1] + r * Math.sin((deg * Math.PI) / 180)];

// ---- the threads ----
// Each runs by hand from its spring to the edge of the whirl, which it enters at the angle given
// (0 is east, 90 south). The second number is its strength. The whirl then winds them all in, evenly, and none crosses another.
const EDGE = 196, SPRINGS = [
  [-26, 0.8, [[1270, 214], [1180, 212], [1090, 198], [970, 222], [850, 198], [740, 220], [640, 196], [570, 176]]],
  [6, 1.25, [[1262, 366], [1170, 322], [1040, 352], [900, 296], [790, 314], [690, 284], [610, 294], [562, 296]]],
  [32, 0.75, [[1146, 402], [1060, 380], [960, 362], [840, 396], [730, 362], [630, 392], [562, 392]]],
  [66, 1.35, [[612, 1000], [590, 900], [548, 812], [562, 720], [524, 640], [540, 572], [496, 500]]],
  [77, 0.8, [[506, 1000], [470, 920], [456, 846], [420, 770], [424, 690], [448, 610], [440, 534]]],
  [88, 1.2, [[356, 1000], [404, 920], [380, 850], [340, 776], [348, 690], [374, 612], [358, 530]]],
  [99, 0.75, [[262, 1000], [234, 920], [276, 836], [290, 750], [262, 684], [288, 606], [304, 530]]],
  [111, 1.05, [[150, 1000], [196, 920], [182, 840], [202, 764], [206, 700], [234, 620], [248, 530]]],
  [138, 0.7, [[214, 412], [202, 396]]],
  [196, 0.7, [[98, 252], [118, 228]]],
];
// Small ones that fall into the others, emerging delicately from the plain without blunt ends.
const BROOKS = [
  [[318, 1000], [330, 930], [300, 880], [268, 852]], [[560, 1000], [540, 940], [576, 868]], [[128, 980], [186, 960], [234, 930]], [[1126, 268], [1054, 268], [984, 282], [930, 306]], [[896, 246], [840, 254], [786, 272], [742, 300]], [[1286, 252], [1220, 244], [1162, 224], [1114, 204]], [[1024, 182], [964, 182], [912, 190], [872, 202]], [[704, 174], [662, 178], [622, 182], [590, 184]], [[838, 442], [806, 424], [774, 386], [736, 366]], [[640, 960], [620, 920], [584, 880]], [[400, 1000], [420, 960], [404, 916]], [[60, 916], [110, 900], [150, 860], [172, 834]], [[330, 700], [320, 660], [346, 640], [364, 634]], [[528, 760], [500, 720], [470, 640], [446, 600]],
];
// Rounds a line by taking each point among its neighbours.
const eased = (line, k = 7) => line.map((_, i) => { const m = Math.min(k, i, line.length - 1 - i), near = line.slice(i - m, i + m + 1); return [0, 1].map((j) => near.reduce((a, p) => a + p[j], 0) / near.length); });
const lines = SPRINGS.map(([deg, , given], n) => {
  const last = 100 + n * (360 / SPRINGS.length), turn = last - deg; // where it meets the rim, and how far round it has gone by then
  const whirl = times(74, (i) => { const u = (i + 1) / 60, r = EDGE * (R / EDGE) ** u; return about(r, deg + turn * (0.25 * u + 0.75 * u ** 1.5)); });
  const hand = K.smooth([...given, about(EDGE, deg)], 7);
  return eased([...hand, ...whirl]);
});
const zoneOf = (p) => (away(p) < R + 1 ? "in" : away(p) < EDGE - 22 ? "whirl" : !G.dry(...p) ? "sea" : away(p) < EDGE + 34 ? "near" : "land");
// Each thread, cut where it goes from land to water, into the whirl and under the trees.
const pieces = lines.flatMap((line, n) => {
  const force = SPRINGS[n][1], inlandStart = SPRINGS[n][2][0][1] < 900 && SPRINGS[n][2][0][0] > 140;
  const run = [0]; for (let i = 1; i < line.length; i++) run.push(run[i - 1] + dist(line[i - 1], line[i]));
  const rim = run[line.findIndex((p) => away(p) < R + 1)], gate = run[line.findIndex((p) => away(p) < EDGE)], out = []; let from = 0;
  // Inland NE springs taper smoothly from fine vanishing hairlines into the current; southern springs swell smoothly north.
  const wide = (d) => {
    const fade = inlandStart ? Math.min(1, d / 190) ** 1.5 : 1;
    if (d < gate) return Math.max(0.02, force * (1.5 + 3.3 * (d / gate) ** 1.3) * fade);
    const t = (d - gate) / (rim - gate), top = 4.8 * force + (5.3 - 4.8 * force) * Math.min(1, t * 2.4);
    return d < rim ? top - 1.6 * t * t : 3.7;
  };
  for (let i = 1; i <= line.length; i++) if (i === line.length || zoneOf(line[i]) !== zoneOf(line[from])) {
    const piece = line.slice(from, Math.min(line.length, i + 2)), a = run[from], b = run[Math.min(line.length - 1, i)], zone = zoneOf(line[from]);
    if (piece.length > 1) out.push({ zone, piece: M.simplify(piece, 0.42), w: (t) => (zone === "in" ? 3.7 * (1 - t) ** 0.8 + 0.2 : wide(a + (b - a) * t)) });
    from = i;
  }
  return out;
});
// The broad dim bed under a thread vanishes completely before any fine NE tip.
const laid = (zones, tint, k = 1, more = 0) => flat(P.joined(pieces.filter((p) => zones.includes(p.zone)).map(({ piece, w }) => band(more ? M.simplify(piece, 0.9) : piece, (t) => { const base = w(t); return base * k + more * Math.min(1, base / 2.2) ** 1.7; }))), tint);
function threads() {
  const brooks = BROOKS.map((given) => band(M.simplify(K.smooth(given, 10), 0.42), (t) => 0.02 + 2.1 * t ** 1.6));
  return {
    under: group(laid(["land", "near", "whirl"], FAE.dim, 1, 5)),
    over: group(flat(P.joined(brooks), FAE.deep), laid(["sea"], FAE.sunk), laid(["land"], FAE.blue), laid(["near"], FAE.clear), laid(["whirl"], FAE.light)),
    inner: laid(["in"], FAE.deep),
  };
}

// ---- the Forest ----
// A roof of trees without a gap, that no light passes: a round blackness with a ragged rim. The
// ground about it is darker the nearer it lies. In the black runs a whirl of the pen, which only
// the print in ink shows plainly.
const gloom = () => soft(P.ellipse(...SUN, R + 62, R + 62, 16), G.LAND.deep);
function forest() {
  const rnd = dice(3), n = 150, arms = 9;
  const rim = times(n, (i) => about(R + (i % 2 ? rnd(1.4, 3.4) : -0.6), (i / n) * 360));
  const whirl = times(arms, (k) => band(times(26, (i) => about((R - 4) * 0.13 ** (i / 25), k * (360 / arms) + 260 * (i / 25))), (t) => 25 * (1 - t) ** 1.25 * Math.min(1, t / 0.2) ** 0.7 + 1));
  return group(jet(rim), flat(P.ellipse(...SUN, R - 9, R - 9, 40), "#04050a"), jet(P.joined(whirl)));
}

// ---- inside the Canopy ----
// No current of the north comes in here. The power is broken into dashed arcs and runs east along
// the faults to the place where three plates meet (Black Sun Rising, Ch. 12, 33 and 34).
const FAULTS = [[[700, 612], [770, 632], [850, 604], [940, 628], [1040, 600], [1110, 624], [1172, 622]], [[716, 700], [780, 716], [880, 676], [980, 690], [1070, 656], [1140, 662], [1180, 632]], [[730, 800], [830, 790], [930, 812], [1010, 760], [1090, 744], [1150, 700], [1186, 640]], [[990, 876], [1070, 856], [1120, 800], [1180, 770], [1206, 700], [1196, 644]]];
function faults(clear = []) {
  const cut = [];
  for (const given of FAULTS) {
    const line = K.smooth(given, 5);
    let i = 0;
    while (i < line.length - 3) {
      const far = i / line.length, n = 4, piece = line.slice(i, i + n);
      if (piece.length > 2 && !piece.some(([x, y]) => clear.some(([a, b, c, d]) => x > a && x < c && y > b && y < d))) {
        cut.push(band(piece, (t) => (1.8 + 1.1 * far) * (0.65 + 0.35 * Math.sin(Math.PI * t))));
      }
      i += n + 2;
    }
  }
  return flat(P.joined(cut), FAE.blue);
}

// The faults themselves, sharp crimson lines on the survey map that was made before the Landing. One runs up through
// the eastern mountains to where another, sharply angled, meets it, and three plates touch there. The citadel
// stands right on the point (Black Sun Rising, Ch. 30, 34 and 43). Each is given from its far end.
const RIFTS = [[[1186, 902], [1174, 864], [1194, 824], [1180, 784], [1206, 740], [1192, 696], [1204, 664], [1192, 634]], [[884, 646], [936, 662], [984, 648], [1046, 672], [1096, 664], [1150, 670], [1186, 634]], [[1262, 640], [1246, 626], [1230, 638], [1206, 624]]];
function rifts() {
  const rnd = dice(8), lines = RIFTS.map((given) => given.flatMap((p, i) => { if (!i) return [p]; const a = given[i - 1], l = dist(a, p), t = rnd(0.4, 0.6), k = rnd(2.2, 3.8) * (i % 2 ? 1 : -1); return [[a[0] + (p[0] - a[0]) * t - ((p[1] - a[1]) / l) * k, a[1] + (p[1] - a[1]) * t + ((p[0] - a[0]) / l) * k], p]; }));
  const wide = (base, grow = 2.4) => lines.map((l) => band(l, (t) => base + grow * Math.min(1, t * 1.8)));
  // Prominent geological fault cross-ticks in jet black so faults stay unmistakably distinct from rivers and fae in Ink.
  const ticks = [], bars = [];
  for (const l of lines) {
    const total = l.slice(1).reduce((s, p, i) => s + dist(l[i], p), 0), n = Math.max(3, Math.floor(total / 17));
    for (let i = 1; i < n; i++) {
      const { at: [x, y], dir: [u, v] } = P.along(l, i / n), s = i % 2 ? 1 : -1, nx = -v * s, ny = u * s;
      ticks.push([[x - u * 2.0, y - v * 2.0], [x + nx * 9.0, y + ny * 9.0], [x + u * 2.0, y + v * 2.0]]);
      bars.push([[x - u * 0.9 - nx * 4.5, y - v * 0.9 - ny * 4.5], [x + u * 0.9 - nx * 4.5, y + v * 0.9 - ny * 4.5], [x + u * 0.9 + nx * 6.5, y + v * 0.9 + ny * 6.5], [x - u * 0.9 + nx * 6.5, y - v * 0.9 + ny * 6.5]]);
    }
  }
  return group(jet(P.joined([...wide(4.6, 3.0), ...ticks, ...bars])), flat(P.joined(wide(1.9, 2.0)), "#c22822"));
}

module.exports = { FAE, SUN, R, away, about, lines, pieces, threads, faults, FAULTS, rifts, gloom, forest };
