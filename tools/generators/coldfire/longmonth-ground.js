// The ground of "One Longmonth from Today": a black block of Hell on the left with a pit in it, a volcano on the right,
// and night between them. Whoever stands there is drawn in longmonth-hell, longmonth-road and longmonth-slope.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { LOOKS, STATES } = require("./cast");
const { f, flat, l, rough, hollow, ROCK, TINT, mix } = require("./bond-hill");
const { group, times, dice } = K;
const { glow, strokes } = P;
const { FIRE } = TINT;

// Five families of colour and no more: the sick light of Hell, the night, lamplight, fire, and the black that holds them.
const SICK = { white: "#e4edb0", light: "#b9cf7c", mid: "#7f9a4c", deep: "#4a5f30", dark: "#222b18", black: "#0d100a", sun: "#d8b63e", ochre: "#93792a", dun: "#574a20" };
const NIGHT = { black: "#0a0b10", deep: "#0c111d", blue: "#111a2d", pale: "#1b2842", star: "#cdd8ea" };
const ASH = { black: "#120d0f", dark: "#1e1415", mid: "#2e1a18", red: "#552319", rust: "#8a3a20", glow: "#c9582b" };
const BLACK = "#0a0a0e", CUT = "#1f222b", BED = "#14161d";

// ---- where the ground is ----
const LIP = [[0, 338], [60, 342], [120, 337], [190, 344]], LIP_E = [[262, 345], [320, 338], [372, 343], [404, 350]];
const CLIFF = [[404, 350], [418, 430], [408, 510], [430, 590], [424, 650], [446, 690]];
const TOWN = [[446, 690], [500, 694], [560, 690], [606, 694], [626, 700]];
const SHORE = [[690, 716], [704, 702], [720, 696]], RIDGE_W = [[720, 696], [706, 640], [692, 590], [696, 540], [678, 486], [686, 430], [688, 382], [712, 326], [736, 256]];
const NOTCH = [[736, 256], [746, 306], [734, 352], [746, 402], [742, 446], [806, 452], [872, 447], [872, 404], [862, 362], [876, 312], [878, 236]];
const RIDGE_E = [[878, 236], [896, 286], [912, 340], [904, 396], [912, 446], [888, 500], [888, 541], [876, 600], [882, 668], [862, 706], [850, 762]], CANYON = [[924, 762], [928, 810], [938, 866], [954, 914], [974, 856], [986, 800], [992, 752]];
const FLANK = [[992, 752], [1002, 700], [996, 640], [1008, 600], [1002, 558], [1064, 556], [1062, 500], [1074, 460], [1072, 432], [1120, 429], [1162, 431]];
// A shoulder of the mountain behind the others, for those who only watch.
const SHOULDER = [[924, 700], [940, 640], [936, 590], [950, 524], [982, 516], [988, 466], [1016, 456], [1022, 410], [1048, 402], [1054, 364], [1082, 358], [1100, 380], [1110, 560], [1020, 720]];
const FLANK_E = [[1298, 432], [1312, 443], [1356, 448], [1400, 444]];

const broken = { cliff: rough(CLIFF, 4, 7), ridge: [...rough(RIDGE_W, 6, 7), ...rough(NOTCH, 7, 4).slice(1), ...rough(RIDGE_E, 8, 7).slice(1)], flank: rough(FLANK, 10, 5), east: rough(FLANK_E, 11, 5) };
const top = () => [...rough(LIP, 3, 4), [204, 352], [252, 352], ...rough(LIP_E, 5, 4), ...broken.cliff.slice(1), ...rough(TOWN, 12, 2).slice(1), [634, 760], [664, 790], [690, 760], ...rough(SHORE, 13, 4), ...broken.ridge.slice(1), ...rough(CANYON, 9, 6), ...broken.flank.slice(1), [1230, 446], ...broken.east];

// ---- the sky ----
// Black over Hell, blue over the road, and red under the ash. Each band drifts like the night on the sister sheet.
const BANDS = [[0, "#0b0a07"], [250, "#0a0b0c"], [392, NIGHT.black], [470, NIGHT.deep], [560, NIGHT.blue], [668, "#131a2a"], [760, "#17161f"], [850, "#1d1518"], [960, "#281817"]];
function sky() {
  const rnd = dice(8), edge = (x, i) => times(10, (k) => [x + Math.sin(k * 0.8 + i * 1.7) * 14 - (k - 4) * 7, k * 107]);
  const stars = times(50, () => [rnd(424, 760), rnd(20, 560), rnd(0.7, 1.5)]).filter(([x, y]) => (x < 670 || y > 230) && !(x > 535 && x < 665 && y > 395 && y < 442));
  return group(flat(K.box(0, 0, 1400, 960), BANDS[0][1]), BANDS.slice(1).map(([x, t], i) => f([...edge(x, i), [1400, 960], [1400, 0]], t)),
    flat(P.joined(stars.map(([x, y, r]) => P.diamond(x, y, r, r * 1.3))), NIGHT.star));
}
// The ash that Shaitan breathes out lies over everything, and the fire lights it from below (Ch. 33 and 36).
// Each bank is one outline of lobes, drawn three times: the fire on its under side, the dull red over that, and black.
function bank(x0, x1, y, r, tint, mid, hot, seed) {
  const rnd = dice(seed), lobes = [];
  for (let x = x0; x < x1;) { const t = (x - x0) / (x1 - x0), q = r * rnd(0.55, 1.15) * (0.35 + 0.65 * Math.min(1, t * 3)); lobes.push([x + q, y + rnd(-0.26, 0.26) * r - Math.max(0, 0.2 - t) * 260, q]); x += q * 1.5; }
  const under = (k) => [[x0 + 60, -4], ...lobes.flatMap(([x, yy, q]) => times(7, (i) => { const a = Math.PI * (0.92 - 0.84 * (i / 6)); return [x + Math.cos(a) * q * (0.98 - k * 0.05), yy + Math.sin(a) * q * (0.8 - k * 0.17)]; })), [x1 + 30, -4]];
  return group(hot && flat(under(0), hot), flat(under(1), mid), flat(under(2), tint));
}
function ash() {
  return group(bank(880, 1410, 190, 62, ASH.dark, ASH.red, ASH.glow, 6), bank(760, 1410, 122, 66, "#191113", ASH.mid, ASH.rust, 3), bank(630, 1410, 52, 70, ASH.black, "#1c1416", ASH.red, 4));
}

// ---- the rock ----
function rock() {
  const rnd = dice(31), line = top();
  const beds = [[[20, 400], [110, 420], [190, 410]], [[270, 420], [340, 400], [402, 430]], [[440, 830], [540, 812], [640, 830], [760, 800]], [[590, 930], [700, 880], [830, 890]], [[760, 560], [800, 540], [840, 570]], [[748, 700], [800, 680], [860, 700]], [[1010, 720], [1120, 690], [1200, 700]], [[1100, 560], [1180, 540], [1240, 560]], [[1290, 640], [1340, 610], [1390, 640]]];
  return group(flat([...line, [1400, 960], [0, 960]], BLACK),
    [[[704, 440], [733, 300], [738, 440], [752, 560], [732, 640], [724, 540]], [[882, 262], [902, 344], [892, 450], [872, 560], [874, 470], [872, 370]], [[1074, 474], [1096, 440], [1120, 470], [1090, 560], [1050, 640], [1030, 720], [1010, 700], [1040, 600]], [[1340, 470], [1374, 546], [1396, 600], [1396, 760], [1350, 640], [1330, 520]], [[1190, 470], [1230, 500], [1220, 620], [1180, 760], [1150, 700], [1176, 580]]].map((p) => f(p, BED)),
    beds.map((b) => l(b, 2, CUT, [0.1, 0.1])), strokes(times(26, () => { const x = rnd(20, 1380), y0 = K.heightAt(line, x), y = y0 + 20 + rnd(0, 1) * (930 - y0); return [[x, y], [x + rnd(8, 24), y + rnd(-5, 5)]]; }), 1.1, CUT));
}

// Other mountains, far to the north, and the silver mist that lies in the valley like something alive (Ch. 33).
function range() {
  return group(flat([[620, 720], [632, 668], [654, 640], [672, 606], [690, 624], [712, 584], [730, 600], [764, 560], [800, 600], [800, 720]], "#1a2540"), f([[672, 606], [690, 624], [684, 660], [670, 700], [674, 650]], "#131c31"), f([[712, 584], [730, 600], [724, 660], [712, 700], [714, 640]], "#131c31"));
}
function valley() {
  const drift = (y, h, t, i) => f([[868, y], [886, y - h], [906, y - h * 0.4], [926 + i * 4, y - h * 1.1], [950, y - h * 0.5], [974, y - h], [1004, y - h * 0.3], [1004, y + 30], [868, y + 30]], t);
  return group(flat([[900, 700], [1006, 700], [1000, 860], [952, 934], [904, 860]], "#0b0d15"), drift(636, 14, "#4d5468", 0), drift(660, 16, "#363c4e", 1), drift(690, 18, "#222735", 2), drift(724, 16, "#151925", 0), f([[912, 742], [932, 734], [950, 744], [970, 735], [990, 742], [980, 790], [958, 830], [936, 800]], "#1d2230"));
}
function shoulder() {
  return group(flat(SHOULDER, "#0f0c10"), f([[1078, 362], [1100, 380], [1110, 560], [1060, 560], [1064, 440]], "#1d1316"), l(SHOULDER.slice(2, 11), 2, "#7a3420", [0.2, 1]));
}

// ---- the mouth of Shaitan ----
const MOUTH = { back: [[1162, 431], [1178, 408], [1204, 416], [1232, 402], [1262, 412], [1284, 405], [1298, 432]], front: [[1298, 432], [1276, 456], [1248, 449], [1226, 462], [1200, 452], [1180, 458], [1162, 431]] };
function mouth() {
  return group(glow(P.ellipse(1226, 412, 186, 124, 20), "#4a1d17"), glow(P.ellipse(1226, 416, 134, 90, 18), "#7a2c1a"), glow(P.ellipse(1226, 420, 88, 62, 16), FIRE.deep),
    flat([...MOUTH.back, ...MOUTH.front.slice(1)], "#3a1410"), f([[1168, 434], [1192, 420], [1230, 414], [1270, 418], [1292, 434], [1270, 446], [1226, 450], [1188, 446]], FIRE.deep), f([[1180, 436], [1204, 426], [1230, 422], [1260, 426], [1282, 437], [1254, 444], [1226, 447], [1200, 443]], FIRE.hot), f([[1198, 437], [1230, 428], [1262, 438], [1228, 443]], FIRE.light));
}
// Fire runs down from it into the mist (Ch. 33).
function lava() {
  const run = (p, w) => { const line = K.smooth(p, 14), n = line.length, wide = (k) => line.map((_, i) => k * w * (0.5 + 0.5 * Math.min(1, i / 5)) * (1 - 0.94 * (i / n) ** 1.6)); return group(flat(P.limb(line, wide(1.7)), "#5a1c12"), flat(P.limb(line, wide(1)), FIRE.deep), flat(P.limb(line, wide(0.5)), FIRE.hot), flat(P.limb(line, wide(0.18)), FIRE.light)); };
  return group(run([[1230, 458], [1224, 500], [1244, 548], [1226, 604], [1246, 664], [1234, 710], [1246, 752]], 15), run([[1284, 448], [1296, 510], [1286, 566], [1262, 622], [1272, 690]], 9), run([[1178, 454], [1172, 500], [1152, 550], [1156, 600], [1134, 640]], 10));
}
// Edges that take the light.
function rim() {
  const west = broken.flank;
  return group(l(broken.ridge.filter(([, y]) => y < 540), 2, "#6f86ab", [0.3, 0.3]), l(west, 2.4, "#a8492a", [0.2, 1]), l(west.filter(([, y]) => y < 562), 3, "#ff9a4a", [0.3, 1]), l(broken.east, 2.6, "#d9632f", [1, 0.4]), l(MOUTH.front, 3, "#ffb45a", [1, 1]));
}

// ---- the road ----
// It is one thin line from the pit to the crater. It goes under the sea of its own accord: there it is a wake.
const ROAD = [[440, 868], [452, 800], [470, 730], [488, 694], [560, 688], [610, 692], [636, 706], [664, 709], [688, 712], [704, 700], [722, 688], [718, 640], [708, 592], [708, 540], [694, 490], [710, 446], [742, 450], [872, 450], [880, 496], [878, 541], [868, 600], [872, 668], [860, 712], [856, 759], [922, 760]], ROAD2 = [[992, 754], [1002, 700], [1002, 620], [1008, 560], [1062, 556], [1064, 490], [1076, 432], [1160, 430]];
function road() {
  return group([ROAD, ROAD2].map((r) => group(l(r, 4.6, "#3a3f4c", [1, 1]), l(r, 2.2, "#c9bfa4", [1, 1]))));
}
function sea() {
  const rnd = dice(12);
  return group(f([[606, 706], [660, 704], [716, 707], [722, 740], [694, 800], [640, 800], [612, 750]], "#13233f"), f([[612, 730], [664, 724], [716, 732], [694, 800], [640, 800]], "#0e1930"), strokes(times(14, () => { const x = rnd(626, 700), y = rnd(709, 724); return [[x, y], [x + rnd(5, 14), y]]; }), 1.3, "#6f8fb4"));
}

// ---- his scar ----
// It is all that is left of his wounds (Ch. 21, p. 226), from the jaw to the corner of the eye, and he has it to the end. The light
// carves it out in the attic (Ch. 25, p. 262). After the false night his face is burned and only the scar is still white (Ch. 36,
// p. 361). The silk that he winds about his face is thin as smoke (Ch. 36, p. 369), so it shows there too.
const SCAR = { core: "#fff3ec", edge: "#93555a", w: 1.3 };
function tarrant(state, more) {
  const own = STATES["gerald-tarrant"][state];
  return { ...LOOKS["gerald-tarrant"], ...own, scar: own.silk ? { core: "#b3abb0", w: 1.4 } : SCAR, ...more };
}

module.exports = { tarrant, range, valley, shoulder, SICK, NIGHT, ASH, BLACK, CUT, BED, f, flat, l, rough, hollow, mix, ROCK, TINT, sky, ash, rock, mouth, lava, rim, road, sea, ROAD, top, broken, MOUTH };
