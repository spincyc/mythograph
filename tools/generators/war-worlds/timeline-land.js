// Three Weeks under One Moon: the land. The hills with London and the sea behind them, the burning commons on the left, the pit and
// the fallen house in the middle, the grass of Primrose Hill on the right; and below the house the ground is cut open.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const A = require("./timeline-air");
const { times, dice, group } = K;
const { clamp, step, mix, field } = S;
const { nz, nq, bell, walk } = A;

const y = (line) => (x) => K.heightAt(line, x);
// A hillside: everything below its line, in tones of its own.
const side = (line, foot, value, cuts, tints, o = {}) => { const [x0, x1] = [line[0][0], line[line.length - 1][0]], top = Math.min(...line.map((p) => p[1])), at = y(line); return field([x0, top - 4, x1 - x0, foot - top + 4], (u, v) => Math.min((v - at(u)) / 3, value(u, v)), cuts, tints, { cell: 4, off: 0.7, soft: 1, least: 60, ...o }); };
// The heath ends in a broken edge where the ground is cut open.
const mass = (line, foot, tint) => P.facet([...line, [line[line.length - 1][0], foot], [line[0][0], foot]], tint, false);

// The edge of the world, west to east.
const EDGE = K.rough([[0, 548], [90, 538], [190, 552], [300, 546], [430, 552], [540, 548], [640, 541], [742, 543], [868, 543], [980, 530], [1090, 536], [1180, 548], [1290, 556], [1400, 552]], { amp: 3, seed: 3, closed: false });
// The front of the land: heath, field, the bank of the Thames, the heaps round the pit, the grass of the hill.
const FRONT = [[0, 700], [60, 676], [150, 668], [230, 688], [330, 706], [430, 700], [520, 690], [600, 680], [680, 676], [760, 664], [830, 650], [930, 648], [1040, 664], [1120, 676], [1190, 664], [1240, 634], [1290, 616], [1350, 622], [1400, 640]];
const front = y(FRONT);


// Fire: thick at the foot, torn into threads as it goes up. [x, y, width, height, lean]
const FLAME = ["#a83a18", "#e2701d", "#f9a52e", "#ffcf42", "#ffe968"];
const fire = (list, seed = 4, o = {}) => { const x0 = Math.min(...list.map(([x, , w, , l]) => x - w + Math.min(0, l * 1.4))), x1 = Math.max(...list.map(([x, , w, , l]) => x + w + Math.max(0, l * 1.4))), y0 = Math.min(...list.map(([, v, , h]) => v - h * 1.3)), y1 = Math.max(...list.map(([, v]) => v)); return S.torn([x0, y0, x1 - x0, y1 - y0 + 8], (u, v) => Math.max(...list.map(([x, f, w, h, l]) => { const t = (f - v) / h; if (t < -0.12 || t > 1.3) return -3; return Math.min(1.25 + t * 9, 1.25 - t * 1.15) - (Math.abs(u - x - l * Math.max(0, t) ** 1.3) / (w / 2)) * (0.8 + Math.max(0, t) * 0.9); })), { tones: FLAME, cuts: [0.05, 0.24, 0.46, 0.7, 0.98], grain: [6, 22, 80], tear: 0.62, seed, cell: 1.4, off: 0.5, least: 6, ...o }); };
const SMOKE = { tones: ["#1d161c", "#382629", "#6a3d31", "#a4603a"], cuts: [0.46, 0.68, 0.9], light: [-0.35, -0.7], loose: 0.6, cell: 2.6, off: 0.8, least: 90 };

// Scots pines on the common: a bare stem and a few flat heads. Young ones by the lane are spires.
function pine(x, foot, h, seed) { const r = dice(seed), lean = r(-0.08, 0.08) * h, top = [x + lean, foot - h]; const head = (cx, cy, w, t) => K.rough(K.ring(cx, cy, w, t, 12), { amp: w * 0.2, levels: 1, seed: Math.round(cx + cy) }); return [[[x - h * 0.022, foot], [top[0] - h * 0.01, top[1] + h * 0.1], [top[0] + h * 0.012, top[1] + h * 0.1], [x + h * 0.024, foot]], head(top[0], top[1] + h * 0.1, h * 0.17, h * 0.1), head(top[0] + r(-0.12, -0.06) * h, top[1] + h * 0.24, h * 0.14, h * 0.07), head(top[0] + r(0.06, 0.14) * h, top[1] + h * 0.3, h * 0.13, h * 0.065)]; }
function spire(x, foot, h, seed) { const r = dice(seed), n = 6, w = h * r(0.17, 0.22), left = [], right = []; for (let i = 0; i < n; i++) { const t = (i + 1) / n, q = w * t ** 0.85; left.push([x - q * 0.45 + r(-1, 1), foot - h * (1 - t) - h * 0.03], [x - q * r(0.9, 1.1), foot - h * (1 - t) + h * 0.05]); right.push([x + q * 0.45 + r(-1, 1), foot - h * (1 - t) - h * 0.03], [x + q * r(0.9, 1.1), foot - h * (1 - t) + h * 0.05]); } return [[x, foot - h], ...right, [x + w * 0.1, foot - h * 0.02], [x + w * 0.08, foot + 2], [x - w * 0.08, foot + 2], [x - w * 0.1, foot - h * 0.02], ...left.reverse()].map(([a, b]) => [a, Math.min(b, foot + 2)]); }
const black = (rings, tint) => K.shape(P.joined(rings), "facet", tint);

// ---- far away ----
// London from the hills to the north and west: the dome, spires, chimneys. London again in the last dawn, from Primrose Hill.
const dome = (x, f, k) => [[x - 13 * k, f], [x - 13 * k, f - 10 * k], [x - 8 * k, f - 10 * k], [x - 7.4 * k, f - 17 * k], [x - 7.6 * k, f - 20 * k], [x - 6.6 * k, f - 25 * k], [x - 4 * k, f - 29.4 * k], [x - 1.5 * k, f - 31.4 * k], [x - 1.3 * k, f - 36 * k], [x, f - 41 * k], [x + 1.3 * k, f - 36 * k], [x + 1.5 * k, f - 31.4 * k], [x + 4 * k, f - 29.4 * k], [x + 6.6 * k, f - 25 * k], [x + 7.6 * k, f - 20 * k], [x + 7.4 * k, f - 17 * k], [x + 8 * k, f - 10 * k], [x + 24 * k, f - 10 * k], [x + 24 * k, f]];
const tower = (x, f, w, h, spike = 0) => [[x - w, f], [x - w, f - h], [x - w * 0.6, f - h], [x, f - h - spike], [x + w * 0.6, f - h], [x + w, f - h], [x + w, f]];
const roofs = (x0, x1, f, seed, h = 8, foot = f + 4) => { const r = dice(seed), out = [[x0, foot]]; let x = x0; while (x < x1) { const w = Math.min(r(4, 11), x1 - x), edge = Math.min(1, (x - x0 + 6) / 22, (x1 - x + 6) / 22), t = f - r(0.3, 1) * h * edge; out.push([x, t], [x + w, t + r(-0.8, 0.8)]); if (r() < 0.4 && x + w + 1.4 < x1) out.push([x + w, t - 3.6], [x + w + 1.4, t - 3.6]), x += 1.4; x += w; } out.push([x1, foot]); return out; };
const HAZE = K.rough([[1090, 640], [1140, 592], [1220, 578], [1310, 580], [1400, 572]], { amp: 2, seed: 15, closed: false });
function far() {
  const land = group(mass(EDGE.filter(([u]) => u <= 900), 640, "#5c3c4c"), field([0, 536, 900, 70], (u, v) => 0.62 - (v - 545) / 90 + (nz.many(u / 70, v / 5, 3) - 0.5) * 1.1 + 0.2 * bell(u, 520, 160) - step(640, 860, u) * 0.36, [0.34, 0.56], ["#7a4a4e", "#a1614e"], { cell: 3, off: 0.7, soft: 1, least: 60 }));
  // Under the moon the hills go cold; in the east they lie in the haze of the morning.
  const cold = group(mass(K.rough([[770, 640], [800, 596], [840, 562], [884, 546], [940, 538], [1010, 532], [1090, 540], [1170, 556], [1250, 580], [1330, 640]], { amp: 2, seed: 9, closed: false }), 640, "#1f3049"), mass(K.rough([[1010, 640], [1060, 590], [1110, 566], [1170, 558], [1240, 556], [1320, 560], [1400, 554]], { amp: 2, seed: 5, closed: false }), 640, "#5b566c"));
  const haze = mass(HAZE, 640, "#87727a");
  const city = black([roofs(668, 712, 546, 4), dome(692, 543, 0.72), tower(676, 542, 1.6, 14, 8), tower(705, 542, 1.4, 13, 8), tower(682, 543, 1.2, 10, 7)], "#33202e");
  return { land, cold, haze, city };
}
// The city again, from the hill: the dome dark against the sunrise with a gaping cavity on its western side, the ragged ruins of
// Westminster, and the two towers of the Crystal Palace with the arched glass roof between them (u0026 ¶29).
function ruins() {
  const foot = (x) => K.heightAt(HAZE, x) + 1.5;
  const line = roofs(1172, 1400, 566, 12, 9, 580).slice(1, -1);
  const base = times(12, (i) => { const x = 1400 - (i * 228) / 11; return [x, foot(x)]; });
  const palace = (x, f) => {
    const hall = [[x - 14, f], [x - 14, f - 4.5], [x - 9, f - 4.5], [x - 9, f - 6.8], [x - 5.5, f - 7], [x - 3.6, f - 10.2], [x - 1.5, f - 11.4], [x + 1.5, f - 11.4], [x + 3.6, f - 10.2], [x + 5.5, f - 7], [x + 9, f - 6.8], [x + 9, f - 4.5], [x + 14, f - 4.5], [x + 14, f]];
    const arch = [[x - 5.5, f - 7], [x - 3.6, f - 10.2], [x - 1.5, f - 11.4], [x + 1.5, f - 11.4], [x + 3.6, f - 10.2], [x + 5.5, f - 7], [x + 3.5, f - 8.4], [x, f - 9.4], [x - 3.5, f - 8.4]];
    return group(black([hall, tower(x - 14, f, 1.1, 19, 1.8), tower(x + 14, f, 1.1, 18.5, 1.8)], "#cfc8cc"), black([arch, tower(x - 13.4, f, 0.55, 19, 1.6), tower(x + 14.5, f, 0.55, 18.5, 1.6)], "#f4efe8"));
  };
  return group(
    black([[[1172, foot(1172)], ...line, ...base], dome(1289, 562, 1), tower(1224, 564, 1.8, 13, 7), tower(1236, 564, 2.8, 10), tower(1318, 564, 1.6, 15, 8), tower(1352, 565, 1.2, 11, 6)], "#544758"),
    P.facet([[1280.6, 533], [1285, 530], [1287, 538], [1283.4, 545], [1280, 543]], "#fbe3a9", false),
    palace(1128, 557),
  );
}
// Sea, with the last gold of Wednesday on it.
const sea = () => field([722, 541, 116, 24], (u, v) => 0.62 + (nq.many(u / 16, v / 1.6, 3) - 0.5) * 1.1 + 0.4 * bell(u, 768, 30) - (v - 541) / 60, [-9, 0.45, 0.68, 0.9], ["#8a5a44", "#c98a4e", "#f0bd6a", "#ffe9ae"], { cell: 1.6, off: 0.35, least: 5, soft: 1 });

// ---- the ground ----
// Where it burns: the common about the sand pits, the woods beyond, Weybridge under the hills.
const FIRES = [[26, 640, 120], [96, 640, 90], [196, 650, 70], [330, 600, 80], [440, 640, 60]];
const warm = (u, v) => FIRES.reduce((s, [x, f, w]) => s + 0.62 * Math.exp(-Math.hypot((u - x) / w, (v - f) / (w * 0.62))), 0);
const HILLS = [[0, 588], [80, 574], [170, 592], [270, 584], [360, 570], [450, 588], [540, 604], [620, 596], [690, 582], [760, 586], [840, 600], [930, 604], [1010, 592], [1100, 604], [1180, 610], [1260, 604], [1400, 600]];
function country() {
  const hills = group(mass(HILLS, 780, "#1d1725"), side(HILLS.filter(([u]) => u <= 760), 700, (u, v) => 0.1 + warm(u, v) * 0.8 + (nz.many(u / 40, v / 9, 3) - 0.5) * 0.5 - step(480, 700, u) * 0.3, [0.24, 0.42, 0.62, 0.86], ["#3a2229", "#5e2f2b", "#91462b", "#cb6f30"], { least: 90 }),
    side(HILLS.filter(([u]) => u >= 690), 760, (u, v) => 0.5 + 0.3 * Math.exp(-(v - K.heightAt(HILLS, u)) / 14) - 0.5 * step(980, 740, u) + (nz.many(u / 50, v / 8, 3) - 0.5) * 0.7 + step(1080, 1250, u) * 0.36, [0.36, 0.56, 0.8], ["#1f2a3f", "#30425a", "#55606f"], { least: 90 }));
  const heath = group(mass(FRONT.filter(([u]) => u <= 760), 960, "#17111b"), side(FRONT.filter(([u]) => u <= 760), 960, (u, v) => { const d = Math.max(0, v - front(u)), n = nz.many(u / (14 + d * 0.2), v / (4 + d * 0.05), 3) - 0.5; return 0.16 + warm(u, v) * 0.95 + 0.52 * Math.exp(-Math.hypot((u - 110) / 150, (v - 760) / 90)) + n * 0.62 + 0.2 * Math.exp(-d / 12) - 0.3 * bell(u, 350, 110); }, [0.2, 0.36, 0.54, 0.76, 1.0], ["#2a1923", "#482727", "#743a28", "#ab582d", "#dc8534"], { least: 60 }));
  return { hills, heath };
}
// The lane to Maybury in the lightning, wet and pale; the Thames with the red evening on it.
function lane() {
  const mid = [[474, 716], [440, 744], [404, 780], [392, 826], [352, 880], [286, 962]], wide = [3, 7, 13, 21, 32, 48], on = K.smooth(mid, 6), w = (i) => K.heightAt(wide.map((q, k) => [k, q]), (i / (on.length - 1)) * 5), edge = [...on.map(([x, v], i) => [x - w(i), v]), ...on.map(([x, v], i) => [x + w(i), v]).reverse()];
  const lit = field([200, 700, 330, 262], (u, v) => 1 - Math.hypot((u - 372) / 150, (v - 846) / 106) + (nz.many(u / 24, v / 8, 3) - 0.5) * 0.9, [0.16, 0.46], ["#2d2740", "#443c5c"], { cell: 3.4, off: 0.7, soft: 1, least: 60 });
  return group(lit, P.facet(K.rough(edge, { amp: 2, levels: 1, seed: 4 }), "#6a6088", false), field([232, 716, 250, 246], (u, v) => { const i = on.reduce((b, q, k) => (Math.abs(q[1] - v) < Math.abs(on[b][1] - v) ? k : b), 0); return 0.9 - Math.abs(u - on[i][0]) / w(i) + (nq.many(u / 16, v / 5, 2) - 0.5) * 0.9; }, [0.42], ["#968bb9"], { cell: 2.4, off: 0.5, soft: 1, least: 18 }));
}
const BANK = [[470, 786], [508, 760], [560, 752], [610, 754], [646, 762]];
function river() {
  const shore = K.rough([[456, 792], [486, 766], [534, 754], [586, 754], [626, 762], [626, 806], [590, 816], [526, 812], [476, 802]], { amp: 1.6, seed: 5 });
  return group(P.facet(shore, "#4a2430", false), field([452, 752, 176, 66], (u, v) => (v > K.heightAt([[466, 792], [540, 810], [610, 814], [652, 804]], u) || v < K.heightAt(BANK, u) + 2 ? -2 : 0.5 + (nq.many(u / 17, v / 2, 3) - 0.5) * 1.3 + 0.3 * bell(u, 566, 50)), [0.44, 0.62, 0.84], ["#a04a35", "#de8140", "#ffc774"], { cell: 1.6, off: 0.4, least: 8, soft: 1 }));
}
// Primrose Hill, the last grass, wet and lit from the east.
const DOWN = [[1122, 712], [1150, 694], [1178, 666], [1204, 634], [1226, 612], [1252, 602], [1300, 598], [1352, 600], [1400, 606]];
const down = () => group(mass(DOWN, 960, "#1d2a2c"), side(DOWN, 960, (u, v) => { const d = Math.max(0, v - K.heightAt(DOWN, u)), n = nq.many(u / (18 + d * 0.16), v / (4 + d * 0.05), 3) - 0.5; return 0.58 * Math.exp(-d / 130) + 0.3 * Math.exp(-d / 10) + 0.34 * step(1160, 1380, u) + n * 0.66 - 0.12; }, [0.16, 0.32, 0.48, 0.66, 0.86, 1.06], ["#263838", "#3a4c40", "#5b6646", "#8c8750", "#c3ac62", "#eed48b"], { least: 60 }));
module.exports = { y, side, mass, EDGE, FRONT, HILLS, front, fire, SMOKE, FLAME, pine, spire, black, dome, tower, roofs, far, ruins, sea, country, lane, river, DOWN, down };
