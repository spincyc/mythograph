// The dark fae of "One Street". By day it sleeps in cracks and cellars. When no light is left in the sky it creeps out into
// the streets, violet so deep that it can hardly be seen (BSR Ch. 8), slender as snakes and fine as spider's silk (Ch. 34).
// It takes the shape of what somebody fears. The books say no more of these shapes than that, so no two are alike here and
// none is finished: a hand, half a face, a wing, and something low with too many legs.
"use strict";

const L = require("./phase-light");
const { K, P, group, times, dice, strokes, f, flat, l, many, quad, GROUND, DARK } = L;

// A strand grows thin and ends in a spiral, as smoke does in a still room. Its core is a little lighter, or it could not be
// seen at all.
const soft = (pts, w, t, end = 0.1) => { const n = pts.length - 1; return flat(P.limb(pts, pts.map((_, i) => Math.max(0.5, w * (1 - (1 - end) * (i / n) ** 1.2)))), t); };
const thread = (pts, w, end = 0.1, core = DARK.mid) => { const s = K.smooth(pts, 4); return group(soft(s, w, DARK.deep, end), soft(s, w * 0.4, core, end)); };
// One that rises out of the dark: thin at its root, strong in the middle and thinner again where it goes on.
const rising = (pts, w) => { const s = K.smooth(pts, 4), n = s.length - 1, wide = (u) => 0.08 + 0.92 * Math.min(1, u / 0.42) ** 0.8 - 0.5 * Math.max(0, u - 0.42) / 0.58, limb = (k, t) => flat(P.limb(s, s.map((_, i) => Math.max(0.4, k * wide(i / n)))), t); return group(limb(w, DARK.deep), limb(w * 0.4, DARK.mid)); };
const dim = (pts, w, end = 0.1) => soft(K.smooth(pts, 4), w, DARK.night, end);
// From x, y up to a height of h, swaying, with a spiral of radius r at the end. d: the side it turns to.
function strand(x, y, h, r, d = 1, sway = 0.1) {
  const up = [0, 0.3, 0.62, 0.9].map((u, i) => [x + d * h * sway * [0, -1, 0.7, -0.1][i], y - h * u]), [a, b] = up.at(-1), n = 8;
  return [...up, ...times(n, (i) => { const u = i / (n - 1), q = Math.PI + 0.2 + u * 6.2, k = r * (1 - 0.74 * u); return [a + d * (r + Math.cos(q) * k), b - r * 0.4 + Math.sin(q) * k]; })];
}

// Below the river. By day it lies down in hollows where no light falls. There is none of it near the vault of the Church,
// where one would expect it (BSR Ch. 13), and under the last houses there is more than the ground can hold.
const lying = (p, x, y) => p.map(([a, b]) => [x - (b - y) * 1, y + (a - x) * 0.7]);
const asleep = () => group(f([[0, 882], [30, 862], [84, 868], [120, 856], [168, 876], [196, 912], [178, 944], [120, 960], [0, 960]], "#06050b"), [[2, 900, 110, 15, -1, 7], [30, 930, 126, 17, 1, 8], [4, 948, 70, 11, -1, 6], [92, 890, 52, 10, 1, 5]].map(([x, y, h, r, d, w]) => { const p = lying(strand(x, y, h, r, d, 0.13), x, y); return group(dim(p, w), soft(K.smooth(p, 4), w * 0.36, DARK.deep)); }));
function roots() {
  const up = [[1246, 1226, 9], [1330, 1368, 9], [1196, 1156, 6]].map(([a, b, w], i) => [[[a + 4 - i * 6, 922], [a, 900], [a - 16 + (i % 2) * 34, 830], [b + 12 - (i % 2) * 26, 744], [b - 6 + (i % 2) * 12, 680], [b, 612]], w]);
  const side = [[1226, 948, 104, 20, -1], [1286, 958, 84, 17, -1], [1342, 954, 112, 21, 1], [1168, 956, 66, 14, -1], [1262, 838, 56, 13, 1], [1318, 834, 48, 12, -1], [1388, 960, 60, 13, -1]];
  return group([[172, "#0f0a1c"], [128, "#170e2c"], [84, "#211243"]].map(([k, t]) => f(K.ring(1282, 884, k, k * 0.62, 18).map(([x, y]) => [Math.min(1400, x), Math.min(960, y)]), t)), side.map(([x, y, h, r, d], i) => (y < 900 ? rising(strand(x, y, h, r, d, 0.14), 6.4) : thread(strand(x, y, h, r, d, 0.14), 7 - (i % 3), 0.1, DARK.deep))), up.map(([p, w]) => rising(p, w)),
    P.shadow(K.ring(1282, 884, 84, 84 * 0.62, 18))); // darkest in the middle, where its name stands
}
// Iron gratings over the drains.
const drains = () => group([1226, 1368].map((x) => group(flat(quad(x - 18, GROUND + 1, 36, 12), "#05040a"), strokes(times(6, (i) => [[x - 14 + i * 5.6, GROUND + 1], [x - 14 + i * 5.6, GROUND + 13]]), 2.2, "#2c2444"))));

// What he shows her: threads as fine as silk, drawn to her warmth like moths to a flame (BSR Ch. 3).
const shown = (x = 1128, y = GROUND) => group([[-6, 44, 8, -1], [4, 62, 10, -1], [14, 34, 7, 1], [-14, 24, 5, -1], [22, 20, 5, 1]].map(([d, h, r, s], i) => thread(strand(x + d, y, h, r, s, 0.14), 3.6 - (i > 2) * 0.8, 0.2, DARK.light)));

// ---- those that are not finished ----
// Six fingers out of a drain, and every one too long.
function hand(x, y) {
  const palm = [x + 2, y - 86], ends = [[-34, -112, -46, -138, -40, -158], [-20, -128, -26, -160, -14, -180], [-4, -134, -6, -170, 6, -192], [12, -130, 18, -164, 30, -178], [28, -116, 42, -142, 52, -146], [32, -92, 48, -98, 54, -88]];
  return group([-8, -1, 6].map((d) => thread([[x + d, y], [x + d + 9, y - 30], [x + d - 5, y - 58], [x + d * 0.7 + 2, y - 80]], 5.4, 0.8)), f([[x - 15, y - 88], [x - 9, y - 102], [x + 8, y - 102], [x + 19, y - 88], [x + 13, y - 74], [x - 6, y - 72]], DARK.night), f([[x - 11, y - 89], [x - 6, y - 99], [x + 6, y - 98], [x + 2, y - 82]], DARK.deep),
    ends.map((b) => thread([palm, ...times(3, (i) => [x + b[i * 2], y + b[i * 2 + 1]])], 8, 0.16)));
}
// Half a face over the roofs, larger than a man. The other half has not been thought of yet: it runs out in threads.
function face(x, y, s = 1) {
  const at = (p) => p.map(([a, b]) => [x + a * s, y + b * s]), g = (p, t) => f(at(p), t), h = (p, w, end = 0.06) => thread(at(p), w * s, end, DARK.deep), dark = "#05030b";
  return group([[[3, -90], [24, -104], [44, -90], [62, -98]], [[4, -66], [26, -62], [46, -76], [72, -68]], [[1, -40], [22, -38], [40, -47], [54, -38]], [[2, -14], [26, -20], [46, -8], [74, -16]], [[4, 12], [24, 12], [38, 4], [50, 12]], [[1, 40], [22, 44], [42, 34], [66, 44]], [[0, 66], [20, 72], [40, 60]], [[-34, 60], [-42, 84], [-26, 104], [-34, 122]], [[-14, 78], [-6, 98], [-16, 116], [-4, 134]], [[-54, 24], [-66, 52], [-54, 78]]].map((p, i) => h(p, 7 - (i % 3) * 1.3)),
    g([[6, -98], [-26, -96], [-50, -78], [-64, -46], [-64, -10], [-54, 26], [-37, 58], [-14, 80], [3, 84], [-2, 60], [4, 44], [-3, 24], [6, 10], [0, -22], [6, -44], [-1, -68]], DARK.black), g([[6, -98], [-26, -96], [-44, -80], [-32, -58], [-10, -54], [1, -62], [-1, -68]], "#2b1552"), g([[-50, 2], [-32, -2], [-15, 14], [-25, 32], [-40, 38], [-49, 20]], "#2b1552"), g([[-30, 62], [-14, 66], [1, 62], [3, 84], [-14, 80]], "#2b1552"),
    g([[-54, -30], [-34, -44], [-12, -34], [-9, -16], [-24, -4], [-46, -8]], dark), g([[-43, -19], [-31, -25], [-18, -20], [-30, -16]], "#b79ae6"), g([[-33, -25], [-28, -24], [-28, -16], [-32, -17]], dark), g([[-56, -36], [-34, -52], [-8, -39], [-11, -34], [-34, -45]], DARK.deep),
    g([[-7, -38], [0, -40], [6, 8], [-4, 15], [-14, 11], [-7, -8]], DARK.deep), g([[-13, 12], [-4, 16], [2, 11], [-1, 19], [-9, 20]], dark), g([[-40, 38], [-22, 34], [0, 38], [1, 46], [-12, 52], [-28, 48]], dark), h([[-40, 38], [-22, 34.5], [0, 38], [22, 37]], 3));
}
// A wing that is only its bones.
const wing = (x, y, s) => { const g = (p, w) => thread(p.map(([a, b]) => [x + a * s, y + b * s]), w); return group(g([[0, 0], [-8, -26], [4, -54], [34, -72], [72, -66]], 6), [[[4, -54], [18, -28], [14, 0]], [[24, -68], [38, -36], [32, -6]], [[46, -72], [58, -42], [52, -16]], [[72, -66], [84, -46], [78, -28]]].map((p) => g(p, 3.8))); };
// Low, with too many legs, and behind the shoulders there is nothing yet.
function crawler(x, y) {
  return group([-1, 0, 1, 2, 3].map((i) => thread([[x - 20 + i * 11, y - 34], [x - 34 + i * 15, y - 58 + Math.abs(i - 1) * 4], [x - 46 + i * 17, y - 26], [x - 44 + i * 18, y]], 5.4, 0.3)), f([[x - 52, y - 26], [x - 38, y - 44], [x - 16, y - 48], [x + 2, y - 40], [x + 8, y - 30], [x - 12, y - 24], [x - 36, y - 18]], DARK.night), f([[x - 47, y - 27], [x - 36, y - 40], [x - 20, y - 42], [x - 32, y - 30]], DARK.deep), many([[-45, -27, 2.4], [-38, -33, 3], [-37, -25, 1.8], [-30, -29, 2.2]].map(([a, b, k]) => P.circle(x + a, y + b, k, 8)), "#b79ae6"),
    [[[x + 2, y - 38], [x + 14, y - 46], [x + 24, y - 36], [x + 34, y - 42]], [[x + 4, y - 32], [x + 18, y - 28], [x + 30, y - 34]]].map((p) => thread(p, 4)));
}
// Loose ends, on the paving and up the walls. They keep away from the lit window.
const loose = () => group([[1196, 30, 7, -1], [1268, 58, 10, 1], [1284, 34, 7, 1], [1392, 70, 8, -1]].map(([x, h, r, d]) => thread(strand(x, GROUND, h, r, d, 0.14), 4, 0.2)), [[[1212, 470], [1204, 440], [1216, 412], [1208, 384], [1218, 372]], [[1268, 360], [1262, 384], [1272, 402], [1266, 418]], [[1372, 520], [1366, 498], [1376, 478]]].map((p) => thread(p, 4)));

module.exports = { asleep, roots, drains, shown, hand, face, wing, crawler, loose };
