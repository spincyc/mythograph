// The hill of "One Carries the Other": the sky from night to day, the black rock, and the hollows
// in it. Whoever stands in them is drawn in bond-foot, bond-middle and bond-top.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { TINT, mix, inside } = require("./cast");
const { group, times, dice, place } = K;
const { facet, glow, pen, strokes, lerp } = P;

const ROCK = { black: "#101219", bed: "#171a23", cut: "#262a35", edge: "#3a4050" };
const f = (pts, t) => facet(pts, t);
const flat = (pts, t) => facet(pts, t, false);
const l = (pts, w, tint, press = [0.3, 0.3]) => pen(pts, w, { tint, press });
const rough = (pts, seed, by = 7, depth = 3) => S.broken(pts, { rough: by, depth, seed });

// The ground from the left edge of the sheet to the right one: the plain, the gorge, the long slope
// with the crater, the wall of the pass, the roof of the palace, the slit of the canyon, the ridge.
const PLAIN = [[0, 432], [56, 435], [106, 441]];
const WALL_W = [[106, 441], [116, 486], [104, 540], [118, 604], [106, 668], [116, 742]];
const WALL_E = [[266, 742], [276, 668], [262, 604], [277, 540], [268, 488], [280, 452]];
const SLOPE = [[280, 452], [340, 426], [400, 404], [456, 391], [500, 381], [522, 392], [556, 395], [580, 380], [606, 374], [624, 366]];
const PASS = [[624, 366], [632, 326], [628, 286], [638, 250], [643, 222]];
const PALACE = [[643, 222], [690, 218], [740, 221], [872, 225], [892, 242], [903, 276], [912, 318]];
const RIDGE = [[934, 312], [946, 286], [972, 258], [990, 222], [1048, 214], [1060, 152], [1084, 90], [1104, 97], [1130, 140], [1146, 196], [1158, 246], [1230, 252], [1300, 258], [1312, 326], [1324, 420], [1356, 496], [1400, 540]];

// ---- the sky ----
// The night holds until the cliff, so that the pale words before it stand on dark in every style, and the east is light under dark ones.
const HOURS = ["#0c1428", "#111d3a", "#101b36", "#131b39", "#171a3b", "#1e193b", "#523e5a", "#8a585f", "#c27d60", "#e9b784", "#f5d5a4", "#f6daab", "#f2c488", "#e59f63", "#d8814f"];
function sky() {
  const n = HOURS.length, rnd = dice(5), wave = (i) => { const p = rnd(0, 6), x = 40 + (1400 * i) / n; return times(9, (k) => [x + Math.sin(k * 0.9 + p) * 15 + (k - 4) * -9, k * 80]); };
  // The day begins in small steps beside the climber, and not with one edge.
  const step = (w, i) => (i === 5 ? [[-22, "#2a2144"], [0, "#372b4b"], [22, "#453453"], [44, HOURS[6]]].map(([dx, t], n) => f([...w.map(([x, y], k) => [x + dx + (dx ? Math.sin(k * 1.1 + n * 2) * 4 : 0), y]), [1400, 640], [1400, 0]], t)) : f([...w, [1400, 640], [1400, 0]], HOURS[i + 1]));
  // No star stands among the letters.
  const free = ([x, y]) => ![[24, 60, 470, 190], [150, 180, 346, 250], [252, 300, 384, 364], [444, 190, 600, 244]].some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
  return group(flat(K.box(0, 0, 1400, 640), HOURS[0]), times(n - 1, (i) => step(wave(i + 1), i)),
    flat(P.joined(times(74, () => [rnd(16, 640), rnd(18, 330), rnd(0.7, 1.5)]).filter(free).map(([x, y, r]) => P.diamond(x, y, r, r * 1.3))), "#dfe8f4"));
}
const MOON = [74, 344, 47];
const moon = () => group(S.pool(MOON[0], MOON[1], 118, "#8fb0dc", { rings: 3 }), f(P.circle(...MOON, 20), "#e9eef4"), f([[44, 330], [58, 312], [72, 320], [66, 338], [50, 346]], "#cbd5e2"), f([[88, 350], [104, 344], [108, 360], [94, 372]], "#cbd5e2"));

// Far away over the shoulder of the palace: the sea at first light, and two ships on the way home.
function sea() {
  const ship = (x, y, k) => place(group(f([[-9, 0], [9, -1], [7, 3], [-7, 3]], "#3a2430"), l([[0, 0], [0, -17]], 1.2, "#3a2430", [1, 1]), f([[1, -16], [8, -9], [7, -3], [1, -4]], "#5a3840"), f([[-1, -15], [-6, -9], [-6, -3], [-1, -4]], "#4a2d38")), x, y, { scale: k });
  return group(flat([[880, 268], [990, 268], [990, 330], [880, 330]], "#a9776a"), f([[880, 266], [930, 265], [990, 266], [990, 274], [880, 274]], "#fbe6b8"), strokes(times(10, (i) => [[896 + ((i * 29) % 62), 278 + i * 3.4], [908 + ((i * 29) % 62), 278 + i * 3.4]]), 1, "#f7d6a4"), ship(922, 278, 0.82), ship(940, 272, 0.42));
}

// The valley under the ridge by day. The Forest burns, and its smoke stands over everything.
// It hangs lowest behind the place where the stranger stands.
const CLOUD = [[1276, 74, 30], [1306, 52, 40], [1350, 40, 48], [1394, 56, 46], [1398, 120, 52], [1352, 124, 50], [1300, 112, 42]], STEM = [[1276, 158, 36], [1318, 166, 46], [1370, 190, 44], [1284, 210, 38], [1330, 226, 46], [1378, 250, 40], [1290, 252, 32], [1352, 302, 34], [1364, 350, 36], [1360, 396, 40]];
function fires() {
  const rnd = dice(21), heap = (list, t) => flat(P.joined(list.map(([x, y, r]) => P.circle(x, y, r, 16))), t);
  // The day is on the left, so every billow has a bright edge there and its own shadow inside.
  const billow = ([x, y, r], a, b) => group(flat(P.circle(x, y, r, 16), a), flat(P.circle(x + r * 0.17, y + r * 0.12, r * 0.9, 16), b));
  return group(heap(STEM, "#7a3c36"), STEM.slice(5).reverse().map((c) => billow([c[0] - 4, c[1], c[2] * 0.78], "#b8674a", "#7a3c36")), heap(CLOUD, "#8a463b"),
    [[1284, 196, 34], [1330, 208, 36], [1276, 148, 32], [1372, 178, 36], [1322, 146, 36], [1384, 122, 36], [1288, 100, 34], [1346, 92, 36], [1392, 66, 34], [1306, 56, 34], [1352, 42, 38]].map((c, i) => billow(c, i % 3 ? "#cb7f58" : "#dd9a66", i % 2 ? "#8a463b" : "#94503f")),
    f([[1290, 412], [1330, 400], [1400, 392], [1400, 560], [1290, 560]], "#4f1f1c"), times(18, (i) => { const x = 1304 + rnd(0, 96), y = 414 + rnd(0, 100); return f(P.flame(x, y, rnd(6, 11), rnd(14, 30), rnd(-3, 3)), ["#ffb347", "#f2742c", "#ffd98a"][i % 3]); }),
    glow(P.ellipse(1360, 420, 62, 46, 14), "#ff8a3a"));
}

// ---- the rock ----
const top = () => [...rough(PLAIN, 3, 4), ...rough(WALL_W, 4, 5).slice(1), [190, 744], ...rough(WALL_E, 6, 5), ...rough(SLOPE, 7, 5).slice(1), ...rough(PASS, 8, 4).slice(1), ...rough(PALACE, 9, 3).slice(1), [924, 326], ...rough(RIDGE, 10, 6)];
// A tour lights its own parts above all others. What stands behind the rock must therefore end where the rock begins.
function above(part, by = 4) {
  const line = top(), low = ([x, y]) => y > K.heightAt(line, x) + by;
  const dense = (p) => p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); return times(n, (k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
  return { lines: part.lines, structures: part.structures.flatMap((s) => {
    if (!s.points.some(low)) return [s];
    const pts = dense(s.points);
    if (pts.every(low)) return [];
    return [{ ...s, points: pts.map(([x, y]) => [x, Math.min(y, K.heightAt(line, x) + by)]).filter((q, i, all) => !i || Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > 1) }];
  }) };
}
// What would hang through a floor at y ends on it.
const onto = (part, y) => ({ lines: part.lines, structures: part.structures.map((s) => ({ ...s, points: s.points.map((q) => [q[0], Math.min(q[1], y)]) })) });
function rock() {
  const rnd = dice(31), line = top();
  const beds = [[[0, 520], [60, 530], [100, 560]], [[290, 470], [420, 432], [560, 424], [700, 380], [860, 372]], [[690, 262], [780, 276], [862, 300]], [[930, 340], [1010, 300], [1090, 230], [1150, 300], [1290, 330]], [[960, 392], [1080, 360], [1200, 380], [1330, 480]], [[0, 700], [60, 720], [180, 780], [300, 760]], [[660, 420], [760, 440]], [[1200, 440], [1290, 520], [1390, 600]], [[980, 620], [1120, 612], [1260, 600], [1390, 640]], [[0, 840], [120, 830], [260, 870]]];
  return group(flat([...line, [1400, 960], [0, 960]], ROCK.black),
    // Broad planes in the black, so that it is stone and not a hole.
    [[[1056, 214], [1084, 104], [1092, 150], [1078, 230], [1050, 290], [1000, 372], [1030, 290]], [[1106, 112], [1140, 196], [1152, 262], [1160, 340], [1126, 280], [1106, 190]], [[646, 232], [668, 236], [664, 330], [650, 410], [640, 350]], [[1236, 262], [1302, 270], [1322, 430], [1270, 420]], [[290, 462], [400, 416], [420, 440], [330, 470]], [[6, 450], [90, 452], [92, 560], [40, 620], [0, 600]]].map((p) => f(p, ROCK.bed)),
    // The mountain in the west of the ridge is a volcano, and its mouth still glows.
    f([[1077, 102], [1085, 92], [1097, 96], [1106, 106], [1098, 118], [1091, 112], [1087, 130], [1082, 112]], "#8f2f22"), f([[1081, 98], [1087, 93], [1097, 97], [1101, 104], [1094, 106], [1089, 114], [1086, 103]], "#ff9a4a"),
    beds.map((b) => l(b, 2.2, ROCK.cut, [0.1, 0.1])), strokes(times(70, () => { const x = rnd(10, 1390), y = rnd(0, 1); return [x, y]; }).map(([x, t]) => { const y0 = K.heightAt(line, x), y = y0 + 16 + t * (930 - y0); return [[x, y], [x + rnd(8, 26), y + rnd(-5, 5)]]; }), 1.1, ROCK.cut));
}
// What lies on the ground and catches the light: snow by the moon, then bare rock, then ash in red daylight.
function rim() {
  const on = (pts, seed, by) => rough(pts, seed, by), snow = (pts, w, t) => flat([...pts, ...pts.slice().reverse().map(([x, y], i) => [x, y + w * (0.6 + 0.5 * Math.sin(i * 1.7))])], t);
  return group(snow(on(PLAIN, 3, 4), 8, "#c6d5e8"), snow(on(SLOPE, 7, 5).filter(([x]) => x < 506), 7, "#a9bdd8"), snow(on(SLOPE, 7, 5).filter(([x]) => x > 572), 5, "#8f9fbd"),
    l(on(PASS, 8, 4), 1.8, "#7f86a6"), l(on(RIDGE, 10, 6).filter(([x]) => x < 1080), 2.4, "#c98a63", [0.4, 1]), l(on(RIDGE, 10, 6).filter(([x]) => x > 1076 && x < 1160), 2.8, "#f0b27a", [1, 0.6]), l(on(RIDGE, 10, 6).filter(([x]) => x > 1296), 2.2, "#c25a3a", [0.8, 0.5]));
}

// A hollow in the rock. It has a lighter lip where the cut goes through stone, and its own air. pools are the
// lights in it, [x, y, r, tint, rings], and none of them shines through the rock.
function hollow(points, { back = "#1c1f29", lip = ROCK.cut, seed = 2, by = 6, pools = [], wide = 5 } = {}) {
  const ring = S.broken([...points, points[0]], { rough: by, depth: 4, seed }).slice(0, -1), c = points.reduce((a, p) => [a[0] + p[0] / points.length, a[1] + p[1] / points.length], [0, 0]);
  const out = ring.map(([x, y], i) => { const d = Math.hypot(x - c[0], y - c[1]) || 1, w = wide * (0.7 + 0.5 * Math.sin(i * 1.1)); return [x + ((x - c[0]) / d) * w, y + ((y - c[1]) / d) * w]; });
  return group(flat(out, lip), flat(ring, back), pools.map(([x, y, r, tint, rings = 4, squash = 1]) => times(rings, (i) => { const k = 1 - i / (rings + 0.7), cut = inside(ring, K.ring(x, y, r * k, r * squash * k, 18)); return cut.length > 2 && P.glow(cut, tint); })));
}

module.exports = { ROCK, f, flat, l, rough, sky, moon, sea, fires, rock, rim, above, onto, hollow, MOON, TINT, mix };
