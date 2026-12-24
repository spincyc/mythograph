// The burning mountain of "One Is Always Left", and the second tree that stands in its smoke. She is a cloud of pictures
// over the crater (Crown of Shadows, Ch. 36, p. 389), her children are its fruit, and from every fruit a thread goes down
// to some human being who once climbed up there for power (Ch. 38, pp. 409 to 411).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const W = require("./genealogy-wood");
const { TINT, mix } = require("./cast");
const { f, flat, l } = W;
const { group, times, dice } = K;
const { FIRE } = TINT;

const CRATER = [1090, 452];

// ---- the sky, lit from the crater ----
const BANDS = [[1010, "#46375a"], [850, "#5a3a5c"], [700, "#743f55"], [560, "#8d444a"], [430, "#a34f3c"], [300, "#b95f35"], [226, "#e08c3a"], [158, "#f2b04e"]];
function sky() {
  const rnd = dice(12), ring = (r) => times(26, (i) => { const a = (i / 26) * 2 * Math.PI, k = r * (1 + 0.05 * Math.sin(i * 1.7 + r) + rnd(-0.025, 0.025)); return [CRATER[0] + Math.cos(a) * k * 1.12, CRATER[1] - 30 + Math.sin(a) * k]; }), cut = (pts) => pts.map(([x, y]) => [Math.max(-4, Math.min(1404, x)), Math.max(-4, Math.min(964, y))]);
  return group(flat(K.box(0, 0, 1400, 960), "#352d4d"), BANDS.map(([r, t]) => f(cut(ring(r)), t)));
}

// ---- the mountain ----
const WEST = [[-4, 856], [120, 842], [300, 822], [460, 790], [600, 752], [724, 700], [826, 632], [908, 566], [968, 508], [1012, 462], [1034, 446]], EAST = [[1146, 448], [1170, 470], [1214, 516], [1268, 574], [1330, 634], [1404, 694]];
const LIP = [[1034, 446], [1046, 456], [1062, 450], [1080, 462], [1100, 456], [1118, 464], [1132, 452], [1146, 448]];
const slope = [...WEST, ...LIP.slice(1, -1), ...EAST];
function mountain() {
  const rough = (pts, s) => S.broken(pts, { rough: 7, depth: 3, seed: s });
  return group(flat([...rough(WEST, 3), ...LIP.slice(1, -1), ...rough(EAST, 5), [1404, 964], [-4, 964]], "#2a1824"),
    [[[1034, 448], [1000, 490], [930, 560], [880, 640], [960, 600], [1010, 540], [1046, 480]], [[1062, 456], [1040, 540], [990, 640], [930, 740], [1040, 690], [1080, 580], [1084, 500]], [[1132, 456], [1160, 540], [1220, 640], [1300, 740], [1250, 600], [1190, 510]], [[840, 636], [700, 722], [570, 780], [716, 746], [870, 668]]].map((p) => f(p, "#4b2429")),
    [[[1100, 460], [1112, 560], [1140, 660], [1190, 760], [1170, 640], [1140, 540]]].map((p) => f(p, "#1e121c")),
    [[[1022, 470], [960, 560], [900, 668], [860, 760]], [[1060, 470], [1010, 600], [980, 700], [920, 800]], [[1090, 480], [1086, 620], [1060, 740], [1064, 820]], [[1150, 470], [1204, 560], [1250, 660], [1270, 770]], [[1180, 500], [1250, 590], [1320, 676], [1396, 740]], [[900, 590], [840, 650], [760, 700]], [[1120, 836], [1190, 806], [1250, 816]], [[930, 806], [1010, 792], [1090, 818]]].map((p) => l(p, 5, "#5f3234", [0.1, 0.1])));
}
const stream = (line, w) => { const pts = K.smooth(line, 16), wide = (k) => pts.map((_, i) => w * k * (0.55 + 0.45 * Math.sin(i * 0.9)) * (1 - (0.75 * i) / pts.length)); return group(f(P.limb(pts, wide(2)), FIRE.deep), f(P.limb(pts, wide(1.1)), FIRE.hot), f(P.limb(pts, wide(0.4)), FIRE.light)); };
const lava = () => group(stream([[1070, 456], [1056, 510], [1072, 566], [1034, 640], [1046, 710]], 14), stream([[1118, 460], [1138, 520], [1130, 580], [1164, 646], [1150, 716], [1164, 760]], 12));
const glow = () => [150, 104].map((r) => P.glow(P.ellipse(1090, 440, r, r * 0.9, 24).map(([x, y]) => [x, Math.min(y, K.heightAt(slope, x))]), "#ffe2a0"));
const crater = () => group(f([[1040, 448], [1060, 440], [1090, 446], [1120, 440], [1142, 448], [1118, 466], [1100, 458], [1080, 464], [1062, 452], [1046, 458]], FIRE.light));

// ---- the tree of smoke ----
const HUE = ["#f2c14e", "#e2698c", "#38a86c", "#a266c4", "#f0784a", "#efe6dc", "#6fa8a0"].map((t) => mix(t, "#6b3a3e", 0.24)); // many colours, and none so bright as the living shoot
const BILLOW = [[1090, 230, 124], [968, 254, 88], [1214, 258, 90], [920, 170, 80], [1262, 170, 88], [1010, 118, 92], [1156, 106, 96], [1326, 244, 62], [886, 258, 50], [1080, 62, 62], [1238, 82, 66], [944, 90, 56], [1340, 150, 54]];
const puff = (list, tint, dx = 0, dy = 0, k = 1) => f(P.joined(list.map(([x, y, r]) => P.circle(x + dx, y + dy, r * k, 14))), tint);
const smoke = () => group(puff(BILLOW, "#43293a"), BILLOW.slice().reverse().map(([x, y, r], i) => group(f(P.circle(x + (CRATER[0] - x) * 0.04, y + 8, r * 0.86, 14), i % 2 ? "#5f3440" : "#6d3b42"), f(P.circle(x + (CRATER[0] - x) * 0.12, y + r * 0.3, r * 0.56, 12), i % 2 ? "#84473f" : "#95523f"))));
// Its boughs are bands of colour that leave the crater together, part, and curl like smoke.
const curl = (x, y, r, a0, dir, n = 10) => times(n, (i) => { const t = i / (n - 1), a = K.rad(a0 + dir * t * 400), k = r * (1 - 0.8 * t); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
const BOUGHS = [
  [[[1070, 470], [1046, 396], [1000, 344], [946, 310]], null], [[[1078, 470], [1060, 380], [1014, 286], [952, 226]], null], [[[1084, 470], [1074, 360], [1040, 236], [1010, 170]], [980, 112, 42, 70, 1]],
  [[[1090, 470], [1094, 340], [1082, 220], [1084, 150]], [1062, 82, 36, 20, -1]], [[[1098, 470], [1112, 360], [1140, 230], [1164, 160]], [1202, 96, 42, 120, -1]], [[[1104, 470], [1126, 380], [1190, 280], [1262, 206]], null], [[[1112, 470], [1138, 402], [1196, 346], [1286, 316]], null]];
const boughs = () => BOUGHS.map(([stem, c], i) => { const pts = K.smooth([...stem, ...(c ? curl(...c) : [])], 22), n = pts.length - 1; const w = pts.map((_, k) => 4 + 21 * Math.sin(Math.PI * Math.min(1, (k + 2) / (n + 2))) * (1 - 0.62 * k / n)); return group(f(P.limb(pts, w), HUE[i]), f(P.limb(W.side({ pts, w }, -0.2), w.map((v) => v * 0.2)), mix(HUE[i], "#fff6df", 0.32))); });
// Thin smoke between them, full of small lights.
const WISPS = [[892, 150, 30, 40, 1], [1140, 60, 24, 160, -1], [1324, 128, 30, 150, -1], [1046, 214, 20, 60, 1], [1234, 146, 24, 140, -1], [1006, 58, 20, 70, 1], [900, 300, 20, 60, 1], [1128, 214, 18, 120, -1]];
const wisps = () => { const rnd = dice(8); return group(WISPS.map((c, i) => { const [p, q] = curl(...c, 40), r = c[2], d = K.dist(p, q), t = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], pts = K.smooth([[p[0] - t[0] * r * 2 + (CRATER[0] - p[0]) * 0.16, p[1] - t[1] * r * 2 + r], [p[0] - t[0] * r, p[1] - t[1] * r + r * 0.1], ...curl(...c, 9)], 9), n = pts.length - 1; return f(P.limb(pts, pts.map((_, k) => 0.8 + 4.4 * Math.sin((Math.PI * k) / n))), mix(HUE[(i * 3) % 7], "#a8604a", 0.35)); }), flat(P.joined(times(46, () => { const a = rnd(0, 6.28), k = Math.sqrt(rnd(0, 1)); return P.circle(1108 + Math.cos(a) * k * 226, 168 + Math.sin(a) * k * 132, rnd(1.1, 2.6), 5); })), "#ffe0a0")); };

module.exports = { CRATER, slope, sky, mountain, lava, crater, glow, smoke, boughs, wisps, HUE, BOUGHS };
