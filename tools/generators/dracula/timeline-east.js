// The right of the ring: the mountain with the castle on it, and the way down from its gate to the sea.
//
// "perched a thousand feet on the summit of a sheer precipice" (Ch. 27). The precipice looks to the
// moon in the middle, and the castle stands before the red sky of the last evening. On its other side
// it is still May. Jonathan’s window is the one with the lamp, and in the three tall windows stand the
// three women of the night of 15 May (Ch. 3).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { black } = require("./cast-light");
const { f, flat, line, glow, box, many, battlements, inside } = require("./castle-stone");
const Y = require("./timeline-way");
const { group, dice, times } = K;
const { lerp } = P;

// Triangles between rows of points, each in the tone of the light it gets. Rows go from top to foot.
function rock(rows, { pale, deep, seed = 3, turn = 0 } = {}) {
  const rnd = dice(seed), sets = {}, put = (t, p) => (sets[t] ||= []).push(p), pick = (l) => l[Math.floor(rnd(0, l.length - 0.01))];
  for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < rows[r].length - 1; c++) {
    const [a, b, d, e] = [rows[r][c], rows[r][c + 1], rows[r + 1][c + 1], rows[r + 1][c]], face = (c + r + turn) % 3 !== 1;
    if (rnd(0, 1) < 0.5) { put(pick(face ? pale : deep), [a, b, e]); put(pick(face ? [pale.at(-1), deep[0]] : deep), [b, d, e]); } else { put(pick(face ? pale : deep), [a, b, d]); put(pick(face ? [pale.at(-1), deep[0]] : deep), [a, d, e]); }
  }
  return group(Object.entries(sets).map(([t, p]) => many(p, t)));
}
// Rows of points between a left and a right edge, both given from top to foot.
function mesh(left, right, n, m, seed = 7, jolt = 0.3) {
  const rnd = dice(seed), at = (e, v) => { const t = v * (e.length - 1), i = Math.min(e.length - 2, Math.floor(t)); return lerp(e[i], e[i + 1], t - i); };
  return times(n + 1, (r) => { const v = r / n, a = at(left, v), b = at(right, v), w = (b[0] - a[0]) / m, h = (left.at(-1)[1] - left[0][1]) / n; return times(m + 1, (c) => { const p = lerp(a, b, c / m), e = c % m && r % n; return [p[0] + (c % m ? rnd(-jolt, jolt) * w : 0) + (e ? (r % 2) * w * 0.3 : 0), p[1] + (r % n ? rnd(-jolt, jolt) * h : 0)]; }); });
}

const CLIFF = { left: [[986, 232], [972, 300], [982, 376], [964, 452], [976, 540], [950, 620], [956, 700], [934, 770], [914, 846]], right: [[1100, 240], [1098, 310], [1108, 390], [1104, 470], [1118, 556], [1126, 640], [1122, 720], [1116, 780], [1102, 838]] };
// The far side, where he comes from: the mountains of the Borgo Pass by night, with snow on them.
function pass() {
  const at = ([x, y]) => [x - 16, y], far = [[1216, 262], [1232, 214], [1254, 196], [1266, 158], [1284, 172], [1300, 128], [1322, 150], [1340, 116], [1360, 170], [1416, 196], [1416, 262]].map(at);
  return group(f(far, "#1d2c42"), many([[[1266, 158], [1284, 172], [1274, 192], [1264, 184], [1256, 200], [1254, 196]], [[1300, 128], [1322, 150], [1314, 170], [1302, 156], [1292, 178], [1284, 172]], [[1340, 116], [1356, 160], [1346, 158], [1340, 144], [1330, 164], [1322, 150]]].map((p) => p.map(at)), "#8ba1b8"), many([[[1266, 158], [1256, 200], [1254, 196]], [[1300, 128], [1292, 178], [1284, 172]], [[1340, 116], [1330, 164], [1322, 150]]].map((p) => p.map(at)), "#dfe8f0"));
}
const BODY = [[980, 240], [1100, 236], [1236, 258], [1262, 256], [1296, 242], [1340, 226], [1400, 206], [1400, 960], [1090, 960], [1080, 880], [900, 850], [930, 760], [950, 640], [960, 460]];
function mountain(clear) {
  const rnd = dice(61), wood = [[1108, 270], [1240, 268], [1300, 250], [1400, 216], [1400, 880], [1210, 850], [1120, 830], [1130, 640], [1112, 470]], firs = [], way = Y.stretch(124, 186).map((p) => p.at);
  const free = (x, y, s) => !clear.some(([a, b, c, d]) => x > a - s * 0.3 && x < c + s * 0.3 && y > b && y - s < d) && way.every(([a, b]) => Math.abs(a - x) > 9 || b < y - s - 6 || b > y + 7);
  for (let i = 0; i < 2600 && firs.length < 250; i++) { const x = rnd(1104, 1400), y = rnd(250, 880), s = (13 + (y - 250) * 0.016) * rnd(0.75, 1.25); if (inside(wood, [x, y]) && free(x, y, s)) firs.push([[x, y - s], [x + s * 0.3, y], [x - s * 0.3, y]]); }
  const sorted = firs.sort((a, b) => a[1][1] - b[1][1]), pale = sorted.filter((_, i) => i % 4 === 0);
  return group(
    f(BODY, "#1a2838"), f([[1100, 236], [1236, 258], [1262, 256], [1296, 242], [1340, 226], [1400, 206], [1400, 420], [1330, 400], [1220, 390], [1110, 370]], "#22354a"), f([[1110, 370], [1220, 390], [1330, 400], [1400, 420], [1400, 560], [1290, 520], [1190, 520], [1110, 560]], "#1e3042"), f([[1126, 640], [1220, 610], [1300, 640], [1400, 640], [1400, 960], [1080, 960], [1110, 800]], "#152333"),
    rock(mesh(CLIFF.left, CLIFF.right, 9, 4, 12), { pale: ["#c1cedb", "#a2b3c5", "#8a9db2"], deep: ["#5f7188", "#465870", "#35465b"], seed: 5 }),
    many(sorted.filter((_, i) => i % 4), "#0e1925"), many(pale, "#274049"), many(pale.map(([a, , c]) => [a, [a[0] + 0.3, c[1]], c]), "#5d7f86"),
  );
}

// The castle against the red sky: "every stone of its broken battlements was articulated" (Ch. 27).
const HALL = [1066, 238];
function castle() {
  const D = "#07080c", M = "#1a2333", C = "#5d7189", wall = (x0, x1, top, foot, seed, t = D, o = {}) => flat([[x0, foot], ...battlements(x0, x1, top, { tooth: 8, gap: 5, high: 7, seed, ruin: 0.3, ...o }), [x1, foot]], t);
  const slit = (x, y, w = 4, h = 11) => [[x, y], [x, y - h * 0.7], [x + w / 2, y - h], [x + w, y - h * 0.7], [x + w, y]];
  return group(
    // Behind: a tower that has lost its top, and the gable of the chapel.
    flat([[1086, 240], [1088, 92], [1094, 84], [1100, 90], [1104, 76], [1112, 88], [1118, 82], [1120, 240]], M),
    flat([[1172, 240], [1172, 150], [1190, 120], [1208, 150], [1208, 240]], M), flat([[1184, 172], [1184, 154], [1190, 143], [1196, 154], [1196, 172]], "#87222b"),
    // From the left: the wall over the precipice, the high tower with the look-out, the hall, the gate.
    black([wall(984, 1032, 184, 246, 3), wall(1018, 1056, 66, 246, 8, D, { tooth: 7, gap: 4 }), flat([[1014, 78], [1060, 78], [1056, 88], [1018, 88]], D),
    wall(1056, 1140, 152, 248, 11), wall(1138, 1174, 112, 256, 15), flat([[1134, 122], [1178, 122], [1174, 130], [1138, 130]], D),
    wall(1170, 1246, 184, 264, 21), wall(1210, 1240, 150, 264, 25, D, { tooth: 6, gap: 4 })]),
    // The planes that have the moon of May: hard and narrow.
    many([[[1018, 240], [1018, 90], [1023, 90], [1024, 240]], [[1138, 250], [1138, 132], [1143, 132], [1144, 250]], [[1210, 258], [1210, 154], [1213, 154], [1214, 258]], [[984, 240], [984, 188], [988, 186], [989, 240]], [[1056, 244], [1056, 156], [1059, 155], [1060, 244]]], C),
    many([slit(1035, 150, 5, 14), slit(1154, 170, 5, 14), slit(1154, 206, 5, 12), slit(1002, 216, 4, 10)], "#31445c"),
    // The gate, open, with a light in it.
    flat([[1219, 262], [1219, 244], [1225, 236], [1231, 244], [1231, 262]], "#7a5a34"),
  );
}
// Three windows of the south wing, and a woman in each: two dark, one fair (Ch. 3). They cast no
// shadow on the floor, and they have the moon behind them.
function sisters() {
  const [x0, y] = HALL, gap = 23, w = 17, h = 58, hole = (i) => { const x = x0 + i * gap; return [[x, y], [x, y - h + 13], [x + w / 2, y - h], [x + w, y - h + 13], [x + w, y]]; };
  const woman = (i, hair, turn) => { const c = x0 + i * gap + w / 2, m = (p) => p.map(([a, b]) => [c + a * turn, y + b]); return group(
    f(m([[-2.6, -30], [2.4, -30], [4.6, -26], [3.4, -18], [5.4, -6], [6.4, 0], [-6.6, 0], [-5, -8], [-3.4, -18], [-4.6, -26]]), "#f2f6fa"), flat(m([[-4.6, -26], [-3.4, -18], [-5, -8], [-6.6, 0], [-1.6, 0], [-1, -14], [-1.6, -28]]), "#a9bccf"),
    flat(m([[-3.8, -37], [-0.6, -39.4], [2.6, -38], [3, -35.6], [-0.4, -35], [-1.4, -30], [-2.4, -22], [-5.4, -23], [-5, -31]]), hair), flat(m([[-0.6, -36.4], [2.8, -36], [3.6, -33.8], [2.6, -32.4], [1, -30.4], [-1, -31]]), "#fbf6f0"), flat(m([[1.4, -32.6], [2.9, -32.8], [2.2, -31.9]]), "#c8202c")); };
  return group([0, 1, 2].map((i) => flat(hole(i), "#7f9bb8")), [0, 1, 2].map((i) => flat([[x0 + i * gap, y], [x0 + i * gap, y - 20], [x0 + i * gap + w, y - 40], [x0 + i * gap + w, y]], "#b9cee1")), woman(0, "#141017", 1), woman(1, "#e2b95c", 1), woman(2, "#141017", -1), [0, 1, 2].map((i) => line([[x0 + i * gap - 1, y + 1], [x0 + i * gap + w + 1, y + 1]], 2, "#5d7189", [1, 1])));
}
// Jonathan at the window of his room: a dark head before the lamp.
const WINDOW = [1037, 120];
const lit = () => { const [x, y] = WINDOW; return group([17, 10].map((r) => glow(P.circle(x, y, r, 14), "#ffcf7a")), flat([[x - 6, y + 9], [x - 6, y - 4], [x, y - 11], [x + 6, y - 4], [x + 6, y + 9]], "#ffcf7a"), f([[x - 4, y + 9], [x - 2.8, y + 3], [x - 1.6, y + 1.8], [x - 2.1, y - 1.8], [x, y - 3.8], [x + 2.1, y - 1.8], [x + 1.6, y + 1.8], [x + 3, y + 3], [x + 4, y + 9]], "#2a1c17")); };

module.exports = { rock, mesh, pass, mountain, castle, sisters, lit, WINDOW, CLIFF };
