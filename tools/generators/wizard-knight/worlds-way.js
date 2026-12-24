// Able's way through the seven worlds: one thin green thread, from the door of the cabin in
// America down to the ice and up to Skai. Where he goes back the way he came it is drawn once.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { GREEN } = require("./common");
const { arc, back, rim, flat } = require("./worlds-well");
const { group, times } = K;

// A point on the ring of Mythgarthr: 0 is at its far edge and 1 at the rim of the hole. The
// thread keeps to one line on it, a little nearer the rim where the hut and the pool stand.
const lane = (x, t = x > 700 && x < 890 ? 0.94 : 0.7) => [x, back("myth", x) + (rim("myth", x) - back("myth", x)) * t];
const along = (from, to) => { const n = Math.max(1, Math.round(Math.abs(to - from) / 46)); return times(n + 1, (i) => lane(from + ((to - from) * i) / n)); };
const near = (x) => { const u = (x - 700) / 320; return [x, 650 - 320 * 0.235 * Math.sqrt(1 - u * u)]; };

// Every leg runs the way he goes.
const LEGS = {
  // The Knight
  slope: [[116, 700], [134, 688], [160, 672], [196, 640], [232, 606], [262, 582], [278, 554], [272, 526], [254, 506], [232, 499]],
  cliff: [[232, 499], [206, 505], [160, 510], [120, 508], [88, 486], [76, 448], [82, 412], [104, 384], [146, 370], [186, 366]],
  coast: [[186, 366], [226, 356], ...along(268, 874)],
  wood: [lane(874), [890, 346], [904, 400], [914, 460], [918, 510], [922, 532], [930, 539], [938, 531]],
  ship: [[938, 531], [936, 500], [928, 440], [916, 380], [904, 336], lane(892)],
  west: along(892, 366),
  sea: [lane(366), [350, 356], [340, 420], [336, 500], [338, 560], [344, 592]],
  shore: [[344, 592], [368, 606], [408, 606], [448, 594], [478, 578], [500, 566]],
  tower: null, // set below, for it goes round the tower
  deep: [[546, 316], [528, 334], [500, 388], [482, 440], [470, 500], [456, 552], [438, 602], [414, 646], [392, 684], [372, 712], [350, 734]],
  swim: [[272, 752], [240, 738], [222, 710], [220, 682], [234, 656], [262, 632], [290, 598], [300, 540], [300, 460], [296, 400], lane(292)],
  voyage: [...along(292, 1176), [1222, 350], [1242, 322], [1258, 288], [1270, 262]],
  pipe: [[1270, 262], [1279, 262], [1280, 330], [1281, 410], [1277, 500], [1267, 560], [1247, 620], [1186, 700], [1104, 760], [1006, 794], [960, 792], [926, 786], [906, 794], [918, 806], [950, 808]],
  climb: [[950, 808], [1006, 806], [1110, 772], [1196, 710], [1257, 626], [1277, 560], [1286, 500], [1290, 410], [1289, 330], [1288, 262], [1270, 262]],
  road: [[1258, 288], [1242, 322], [1222, 350], ...along(1176, 872)],
  grotto: along(872, 1030),
  griffin: [lane(1030), [1030, 290], [1034, 258], [1048, 224], [1040, 194], [1006, 180], [968, 182], [942, 168], [930, 142], [916, 116]],
  ride: [[880, 104], [820, 106], [740, 106], [660, 107], [600, 104], [540, 98], [490, 94], [440, 92]],
  // The Wizard
  cellar: [[1191, 389], [1189, 402], [1198, 419], [1222, 440], [1202, 462], [1172, 484]],
  stairs: [[1172, 484], [1200, 512], [1222, 533], [1198, 558], [1172, 583], [1200, 612], [1220, 634], [1206, 646], [1140, 645], [1090, 645], [1066, 646]],
  crevice: [[1052, 648], [1052, 668], [1056, 684], [1042, 704], [1044, 722], [1022, 740], [996, 754], [952, 768], [900, 776], [862, 784], [840, 796], [831, 826], [831, 870], [830, 904], [822, 928]],
  beach: [[1050, 650], [1030, 646], near(990), near(950), near(910), near(872)],
};
// How the tower stands: its middle, its top and its foot. The generator of the picture uses it too.
const GLAS = { x: 560, top: 306, foot: 576, w: (t) => 11.5 + 11 * t ** 1.3 };
const TURNS = 5;
const winding = (from, to, n) => times(n + 1, (i) => { const u = from + ((to - from) * i) / n, t = 0.8 - u * 0.74, a = u * TURNS * 2 * Math.PI - Math.PI / 2; return { at: [GLAS.x + GLAS.w(t) * 1.16 * Math.sin(a), GLAS.top + (GLAS.foot - GLAS.top) * t - 3 * Math.cos(a)], front: Math.cos(a) > -0.08 }; });
const WIND = winding(0, 1, 70), FOOT = [[500, 566], [514, 552], [526, 536], [540, 520]];
LEGS.tower = [...FOOT.slice(0, 3), ...WIND.filter((_, i) => i % 5 === 0).map((p) => p.at), [548, 312]];
LEGS.up = [...LEGS.stairs.slice().reverse(), ...LEGS.cellar.slice().reverse().slice(1)];
LEGS.back = LEGS.crevice.slice().reverse();

// The thread and its dark edge. All edges lie under all threads, so that it is whole where two
// legs of it meet, and an edge stops a little short of its end.
const short = (p, by = 1.7) => { const cut = ([a, b]) => { const d = K.dist(a, b); return d > 2 * by ? P.lerp(a, b, by / d) : a; }; return [cut(p), ...p.slice(1, -1), cut([p.at(-1), p.at(-2)])]; };
function thread(legs, { w = 2.2, smooth = true } = {}) {
  const lines = legs.map((p) => (smooth ? K.smooth(p, 11) : p));
  return group(lines.map((p) => flat(K.ribbon(short(p), w + 1.7), "#0a2a1a")), lines.map((p) => flat(K.ribbon(p, w), "#37c169")));
}

// The windings that one sees on the front of the tower.
function turns() {
  const out = [FOOT]; let run = [];
  for (const p of [...WIND, { front: false }]) { if (p.front) run.push(p.at); else { if (run.length > 2) out.push(run); run = []; } }
  return thread(out, { smooth: false });
}

module.exports = { LEGS, GLAS, thread, turns, lane, near, arc };
