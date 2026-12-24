// The rock between the worlds, cut open on both sides of the well, and the ways that go through
// it: Parka's cave, the stair under Thortower, the pipe of the Mountain of Fire and the crevice.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { INK, LAPIS, GOLD, OPAL, ICE, VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { CX, mix, flat, bound, heightOn } = require("./worlds-well");
const { group, times, shade, dice } = K;
const { strokes, lerp } = P;

// How far the rock reaches out into the night, and where it meets the well, as x at a height y.
const OUTER = { "-1": [[0, 200], [0, 340], [26, 430], [66, 520], [120, 612], [150, 690], [196, 762], [282, 826], [392, 868], [470, 916], [560, 952]], 1: [[1400, 200], [1400, 360], [1358, 440], [1326, 520], [1291, 604], [1246, 688], [1190, 766], [1106, 828], [1000, 872], [920, 914], [840, 952]] };
const STEPS = [[652, 226], [616, 392], [452, 392], [468, 648], [300, 648], [308, 816], [142, 816], [146, 936], [140, 952]];

function side(s) {
  const outer = S.broken(OUTER[s], { rough: 9, seed: s > 0 ? 4 : 7, depth: 3 }), inner = S.broken(STEPS.map(([r, y]) => [CX + s * r, y]), { rough: 8, seed: s > 0 ? 12 : 5, depth: 4 }), rnd = dice(s > 0 ? 3 : 14);
  const xo = (y) => { for (let i = 1; i < outer.length; i++) if (y <= outer[i][1]) return lerp(outer[i - 1], outer[i], (y - outer[i - 1][1]) / (outer[i][1] - outer[i - 1][1] || 1))[0]; return outer.at(-1)[0]; };
  const xi = (y) => CX + s * (y < 394 ? 652 - ((y - 226) / 168) * 36 : y < 650 ? 452 + ((y - 394) / 256) * 16 : y < 818 ? 300 + ((y - 650) / 168) * 8 : 142);
  const bed = (y0, tint, dip) => { const n = 9, a = xo(y0), b = xi(y0 + dip), top = times(n, (i) => { const t = i / (n - 1); return [a + (b - a) * t, y0 + dip * t + Math.sin(i * 1.3 + y0) * 5]; }); const lowOuter = outer.filter((p) => p[1] > y0), lowInner = inner.filter((p) => p[1] > y0 + dip); return flat([...top, ...lowInner, ...lowOuter.slice().reverse()], tint); };
  // Under each ring there is rock, however rough its edge.
  const under = [[460, 618, 390, "#c0a07b"], [308, 470, 646, "#7d6467"], [150, 310, 814, "#46303f"]].map(([a, b, y, tint]) => flat([[CX + s * a, y], [CX + s * b, y], [CX + s * b, y + 11], [CX + s * a, y + 11]], tint));
  return group(under, bound([...outer, ...inner.slice().reverse()], "#c0a07b"), bed(452, "#ae8d70", 14), bed(550, "#957769", 12), bed(620, "#7d6467", 16), bed(690, "#624c59", 16), bed(764, "#46303f", 10), bed(846, "#2b2338", 8), bed(900, "#25344c", 6),
    strokes(times(64, () => { const y = rnd(406, 940), a = xo(y), b = xi(y), x = a + (b - a) * rnd(0.05, 0.94), d = rnd(6, 18); return [[x, y], [x + s * d * 0.9, y - rnd(1, 5)]]; }), 1.1, "#5d4338"), flat(P.joined(times(14, () => { const y = rnd(410, 900), a = xo(y), b = xi(y), x = a + (b - a) * rnd(0.08, 0.9), r = rnd(2, 4.6); return P.poly(x, y, r, 6, rnd(0, 60)).map(([u, v]) => [u, y + (v - y) * 0.7]); })), "#a48b78"));
}

// Parka spins in a cave under Bluestone Island. It has the sea before it, and at its back Aelfrice (I pp. 27-28).
function cave() {
  const out = S.broken([[96, 494], [104, 460], [128, 436], [160, 428], [196, 434], [222, 450], [250, 456], [250, 500], [214, 512], [150, 518], [110, 512]], { rough: 5, seed: 5, depth: 2 });
  const bird = (x, y, s, flip) => K.place(f([[-6, 1], [-1, -1], [-3, -6], [2, -2], [5, -2.6], [8, -1], [4, 1.4], [0, 2.6]], "#ffffff"), x, y, { scale: s, flip });
  return group(bound(out, "#33262e"), flat([[110, 512], [106, 484], [126, 456], [160, 446], [200, 452], [226, 466], [246, 470], [246, 496], [210, 504], [150, 508]], "#54424c"), flat([[108, 512], [150, 504], [210, 500], [248, 492], [250, 500], [214, 512], [150, 518]], "#8d7563"), bird(136, 454, 0.8), bird(152, 445, 0.7, true), bird(178, 446, 0.8), bird(202, 456, 0.7, true), bird(120, 470, 0.6));
}

// Twelve levels are guarded and more are known; then nobody counts. There is no rail (II pp. 847-850).
function stair() {
  const x0 = 1164, x1 = 1232, out = S.broken([[x0 + 4, 392], [x1 - 6, 392], [x1, 430], [x1 - 3, 520], [x1 + 5, 600], [x1 - 6, 650], [x0 - 18, 650], [x0 - 14, 616], [x0 + 3, 600], [x0 - 2, 500]], { rough: 4, seed: 8, depth: 2 }), flights = [[404, 446], [446, 492], [492, 540], [540, 590], [590, 642]];
  return group(bound(out, "#2b2130"), flat([[x0 + 10, 392], [x1 - 12, 392], [x1 - 12, 640], [x0 + 6, 640]], "#3b2e40"), flights.map(([a, b], i) => { const right = i % 2 === 0, from = right ? x0 + 7 : x1 - 9, to = right ? x1 - 11 : x0 + 7, n = 8, pts = times(n, (k) => { const u = from + ((to - from) * k) / n, v = a + ((b - a) * k) / n, w = from + ((to - from) * (k + 1)) / n; return [[u, v], [w, v]]; }).flat(), t = mix("#d8c7ad", "#6d5a6b", i / 5); return group(bound([...pts, [to, b], [to, b + 5], [from, a + 6]], t), i < 4 && bound([[to - (right ? 7 : 0), b], [to + (right ? 0 : 7), b], [to + (right ? 0 : 7), b + 5], [to - (right ? 7 : 0), b + 5]], t)); }),
    [[x1 - 14, 420], [x0 + 12, 470]].map(([x, y]) => group(l([[x, y], [x, y - 7]], 1.8, VELLUM.brown, [1, 1]), F(P.flame(x, y - 6, 5, 9, 1), OPAL.gold))));
}

// The pipe goes past Aelfrice straight into Muspel; lower down it widens and is a cliff (I pp. 183, 191-194).
function pipe(top) {
  const line = K.smooth([[top[0], top[1]], [top[0] + 2, 420], [top[0] - 4, 520], [top[0] - 26, 620], [1190, 706], [1106, 770], [1004, 806]], 18), n = line.length - 1, wide = (k) => line.map((_, i) => k * (9 + 25 * (i / n) ** 1.6 + (i < 2 ? 7 - i * 4 : 0))), edge = (k, seed) => (k > 1 ? S.broken(P.limb(line, wide(k)), { rough: 3 + 1.4 * k, seed, depth: 1 }) : P.limb(line, wide(k)));
  return group(bound(edge(1.5, 4), "#2a1216"), flat(edge(1.1, 6), OPAL.ember), flat(edge(0.76, 7), OPAL.crimson), flat(edge(0.46, 8), OPAL.orange), flat(edge(0.2, 9), OPAL.gold));
}
// A cleft at the foot of the cliff in Aelfrice, with fumes and a smell of sulphur (II p. 852).
const crevice = () => group(bound([[1040, 646], [1062, 645], [1056, 668], [1064, 684], [1048, 704], [1050, 726], [1030, 744], [1006, 752], [1003, 738], [1026, 726], [1030, 706], [1044, 688], [1036, 668]], "#2a1216"), flat([[1046, 648], [1056, 648], [1050, 668], [1057, 684], [1042, 704], [1044, 722], [1026, 738], [1006, 746], [1005, 742], [1030, 730], [1035, 706], [1049, 686], [1042, 668]], OPAL.orange),
  [[1050, 640, 13], [1058, 628, 9.5], [1053, 619, 6]].map(([x, y, r]) => f(P.ellipse(x, y, r, r * 0.62, 9), "#dcd48e")));

module.exports = { side, cave, stair, pipe, crevice, OUTER };
