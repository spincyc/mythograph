// Heathcliff from the front, between the two lights of the set: the hearth on the left of him and the
// moon on the right. 0, 0 is the pit of the neck and x runs both ways from the middle of his face. He is
// the man of cast.js: thick brows that sink in the middle, two lines between the eyes, black eyes set
// deep (Ch. 7, ¶29), sallow cheeks half covered with black whiskers (Ch. 10, ¶16), dark clothes and an
// upright carriage (Ch. 10, ¶14 and 40), and a gentleman's dress that he does not take trouble over (Ch. 1, ¶14).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, l, dot, mix } = require("./cast-head");
const { group, times } = K;

const WARM = { rim: "#ffb566", light: "#d98246", mid: "#a35f38", half: "#74432a" };
const COLD = { rim: "#dbe7ee", light: "#9fb2bf", mid: "#75777c", half: "#514745" };
const DEEP = "#2a1710", BLACK = "#0b090a";
// One side of him: s is -1 for the hearth side and 1 for the moon side.
const side = (s, points) => points.map(([x, y]) => [x * s, y]);

const HALF = [[0, -131], [22, -128], [34, -114], [39, -96], [37.6, -83], [39.6, -70], [37, -54], [33.4, -40], [25, -28], [13, -21.6], [0, -20]];
function faceHalf(s, c) {
  const on = (p) => side(s, p);
  return group(
    f(on(HALF), c.half), f(on([[0, -124], [18, -122], [29, -110], [30, -99], [16, -98], [4, -100], [0, -99]]), mix(c.half, c.mid, 0.75)), f(on([[24, -118], [33, -112], [38.4, -96], [35, -92], [30, -98], [30, -108]]), c.light),
    // the cheekbone in the light, the hollow below it, the jaw and the chin
    f(on([[12, -70], [25, -72], [38.6, -76], [39.2, -69], [36, -58], [26, -55], [15, -58]]), c.mid), f(on([[27, -72], [38.4, -76.6], [39.4, -69.6], [37.4, -58], [31, -62]]), c.light), f(on([[17, -56], [27, -55], [30, -46], [24, -36], [18, -42]]), mix(c.half, DEEP, 0.4)),
    f(on([[0, -36], [8, -36.6], [12, -31], [8, -25], [0, -23.6]]), c.mid),
    // the socket
    f(on([[4, -89], [15, -92], [29, -91], [34, -84], [31, -75], [20, -71.6], [9, -73.6], [4.6, -80]]), mix(c.half, DEEP, 0.62)));
}
function eye(s, c, spark) {
  const x = 17 * s, y = -80, w = 10.6, up = K.smooth([[x - w * s, y + 1.4], [x - w * 0.5 * s, y - 3.7], [x + w * 0.1 * s, y - 5], [x + w * 0.66 * s, y - 3.4], [x + w * s, y - 0.4]], 1.6), low = K.smooth([[x - w * s, y + 1.4], [x - w * 0.36 * s, y + 3.8], [x + w * 0.3 * s, y + 3.8], [x + w * s, y - 0.4]], 1.6);
  const a = s > 0 ? up : [...up].reverse(), b = s > 0 ? low : [...low].reverse(), clip = (p) => p.map(([px, py]) => [Math.max(x - w, Math.min(x + w, px)), Math.max(K.heightAt(a, px), Math.min(K.heightAt(b, px), py))]);
  return group(f([...up, ...low.slice(1, -1).reverse()], mix("#d8cab4", c.half, 0.18)), f(clip(P.ellipse(x - 0.6, y - 1.4, 6.2, 6.4, 18)), "#070504"), f(clip(P.ellipse(x - 0.4, y + 1.6, 3.6, 2.4, 12)), mix("#3d2016", c.mid, 0.24)), f(clip([...a.map(([p, q]) => [p, q - 0.6]), ...a.map(([p, q]) => [p, q + 1.9]).reverse()]), "#1a0e0a"),
    dot(x - 1.8, y - 2.6, 1.6, spark), l(up, 3.4, BLACK, [0.5, 0.4]), l(low.slice(1, -1).map(([p, q]) => [p, q + 0.6]), 1, DEEP), l([[x - 9 * s, y + 7], [x, y + 9], [x + 9 * s, y + 6]], 1, mix(c.half, DEEP, 0.7)), l(up.map(([p, q]) => [p, q - 2.8]), 0.9, DEEP));
}
const brow = (s) => group(l(side(s, [[5, -86.4], [13, -90.8], [24, -94.4], [38, -89]]), 6.2, BLACK, [0.68, 0.06]), l(side(s, [[8, -88.6], [20, -95], [34, -92.6]]), 1.2, s < 0 ? "#5b3524" : "#4d5258"));
const whisker = (s, c) => group(f(side(s, [[41, -92], [35.6, -90], [34, -76], [30, -62], [22, -50], [15, -40], [16, -33], [24, -27.4], [33.6, -39], [39, -54], [43.4, -72]]), BLACK), times(4, (i) => l(side(s, [[39.4 - i * 1.3, -84 + i * 5], [35 - i * 2.6, -64 + i * 4.6], [26 - i * 2, -45 + i * 3.6]]), 1.3, i % 2 ? mix(BLACK, c.light, 0.34) : mix(BLACK, c.light, 0.18))));

// The wind on the hill comes from one side (Ch. 1, ¶11), and it has his hair. Each lock runs from root to tip:
// points, widths, how much light it takes, and from which side.
const LOCKS = {
  behind: [
    [[[26, -146], [50, -141], [66, -127], [80, -119]], [4, 17, 10, 0.6], 0.8, 1], [[[46, -118], [60, -92], [72, -74], [87, -64]], [16, 20, 13, 0.6], 0.5, 1], [[[48, -84], [58, -58], [78, -42], [103, -37]], [18, 21, 14, 0.6], 0.72, 1], [[[42, -66], [54, -36], [70, -21], [93, -20]], [18, 19, 12, 0.6], 0.42, 1], [[[36, -50], [46, -26], [57, -9], [76, -5]], [16, 16, 10, 0.6], 0.3, 1],
    [[[-42, -122], [-55, -98], [-56, -72], [-50, -48], [-55, -28]], [18, 20, 19, 13, 0.6], 0.66, -1], [[[-36, -84], [-49, -58], [-45, -34], [-51, -14]], [18, 19, 13, 0.6], 0.4, -1],
  ],
  before: [
    [[[-10, -151], [-35, -144], [-51, -124], [-55, -98], [-49, -72]], [2, 20, 20, 14, 0.6], 0.62, -1], [[[-4, -150], [-26, -141], [-41, -122], [-45, -100], [-41, -84]], [2, 16, 16, 11, 0.6], 0.34, -1], [[[4, -151], [-16, -141], [-26, -124], [-18, -110], [-2, -105]], [2, 16, 15, 10, 0.6], 0.42, -1],
    [[[12, -151], [2, -140], [2, -124], [13, -114], [28, -113]], [2, 15, 14, 9, 0.6], 0.3, 1], [[[6, -151], [30, -145], [46, -126], [52, -102], [50, -80]], [2, 19, 19, 14, 0.6], 0.62, 1], [[[12, -148], [32, -136], [41, -118], [44, -98]], [2, 14, 13, 0.6], 0.34, 1],
  ],
};
const lock = ([points, w, glow, side], i) => {
  const c = side < 0 ? WARM : COLD, line = K.smooth(points, 9), n = line.length, at = (j) => { const t = (j / (n - 1)) * (w.length - 1), k = Math.min(w.length - 2, Math.floor(t)); return w[k] + (w[k + 1] - w[k]) * (t - k); };
  const along = (k, a, b) => line.map(([x, y], j) => { const p = line[Math.max(0, j - 1)], q = line[Math.min(n - 1, j + 1)], d = K.dist(p, q) || 1; return [x - ((q[1] - p[1]) / d) * at(j) * k, y + ((q[0] - p[0]) / d) * at(j) * k]; }).slice(Math.floor(n * a), Math.ceil(n * b));
  return group(f(P.limb(line, line.map((_, j) => at(j))), i % 2 ? "#120f0f" : BLACK), l(along(-0.24 * side, 0.08, 0.96), 2.6, mix(BLACK, c.light, glow)), l(along(0.16 * side, 0.1, 0.8), 1.5, mix(BLACK, c.light, glow * 0.45)));
};
function head() {
  const back = group(f([[-14, -156], [10, -158], [36, -151], [54, -132], [61, -106], [58, -78], [56, -50], [48, -26], [30, -30], [-30, -30], [-46, -30], [-54, -56], [-60, -80], [-57.4, -106], [-51, -130], [-37, -148]], BLACK), LOCKS.behind.map(lock));
  return { back, front: group(
    f([[-37, -86], [-43, -86], [-44, -74], [-38, -63]], WARM.light), f([[37, -86], [43, -86], [44, -74], [38, -63]], COLD.light), faceHalf(-1, WARM), faceHalf(1, COLD), f([[-7, -128], [6, -128], [7, -112], [4, -99], [-6, -99], [-9, -112]], "#75513f"), f([[-6, -36.4], [5, -36.4], [6, -30], [3, -24], [-4, -24], [-7, -30]], "#8a6450"),
    // nose: ridge, both flanks, wings
    f([[-5, -92], [0, -94], [5, -92], [4, -76], [6.4, -64], [0, -60], [-6.4, -64], [-4, -76]], "#845038"), f([[-5, -90], [-1, -88], [-2.4, -72], [-3, -62], [-10.4, -58], [-11.6, -62], [-7, -70]], WARM.mid), f([[-4, -86], [-1.6, -84], [-2.8, -70], [-6, -66]], WARM.light), f([[5, -90], [2, -86], [3.4, -70], [4, -61], [11, -58], [11.8, -62.6], [7.4, -70]], mix(COLD.half, DEEP, 0.25)), f([[1.6, -80], [3.2, -78], [4.8, -66], [1.4, -63.6]], COLD.mid),
    l([[-11.8, -64], [-12.6, -59.4], [-9, -57.4], [-4, -58.4], [0, -56.2], [4, -58.4], [9, -57.4], [12.6, -59.4], [11.8, -64]], 1.5, DEEP, [0.4, 0.4]), f([[-7.6, -59.4], [-4, -60], [-3, -58.4], [-6, -57.8]], "#120806"), f([[7.6, -59.4], [4, -60], [3, -58.4], [6, -57.8]], "#120806"),
    // the mouth, shut hard
    l([[-3, -55], [-2.4, -51]], 1, DEEP), f([[-15, -46], [-6, -50.4], [0, -49.2], [6, -50.4], [15, -46], [5, -46.6], [0, -46], [-5, -46.6]], "#5a2d22"), f([[-14, -45.6], [-5, -46.4], [0, -45.6], [5, -46.4], [14, -45.6], [7, -41], [0, -40], [-7, -41]], "#7d4231"), f([[-9, -44], [-3, -44.4], [-3, -42.4], [-7, -42.6]], WARM.mid), l([[-16.4, -44.6], [-6, -46.8], [0, -46], [6, -46.8], [16.4, -44.6]], 1.8, "#150a08", [0.5, 0.5]), l([[-6, -36.8], [0, -36], [6, -36.8]], 1.6, mix(DEEP, WARM.half, 0.4)),
    l([[-13.4, -57], [-18, -51], [-18.6, -45]], 1.2, mix(DEEP, WARM.half, 0.25)), l([[13.4, -57], [18, -51], [18.6, -45]], 1.2, mix(DEEP, COLD.half, 0.25)),
    eye(-1, WARM, "#ffc477"), eye(1, COLD, "#eaf4fa"), l([[-3.4, -101], [-2.4, -94], [-3.8, -88]], 1.7, DEEP), l([[3.4, -101], [2.4, -94], [3.8, -88]], 1.7, DEEP), brow(-1), brow(1), whisker(-1, WARM), whisker(1, COLD),
    f([[-58, -98], [-54, -127], [-38, -148], [-14, -157], [10, -158], [34, -152], [52, -134], [60, -108], [56, -88], [48, -68], [43.6, -84], [40, -102], [30, -116], [16, -124], [0, -127], [-16, -124], [-30, -114], [-40, -99], [-44, -82], [-49, -66]], BLACK), LOCKS.before.map(lock)) };
}
// Coat, waistcoat and neckcloth. low is where the coat ends below the neck, wide how far it spreads there.
function coat({ low = 120, wide = [108, 108] } = {}) {
  const linen = { warm: "#cdb497", mid: "#a9a29a", cold: "#c3ced5", dark: "#5f5a58" };
  const edge = (s, d = 0) => [[44, 2 + d], [70, 12 + d], [92, 26 + d], [101, 50 + d], [104, 84 + d], [wide[s < 0 ? 0 : 1], low]].map(([x, y]) => [x * s, y]);
  return group(f([[-16, -14], ...edge(-1), ...edge(1).reverse(), [16, -14]], "#121014"),
    // the light along both shoulders and sleeves
    l(edge(-1), 5, WARM.light, [0.3, 0.1]), l(edge(-1, 1.6).map(([x, y]) => [x + 1.6, y]), 2, WARM.rim, [0.4, 0]), l(edge(1), 5, COLD.light, [0.3, 0.1]), l(edge(1, 1.6).map(([x, y]) => [x - 1.6, y]), 2, COLD.rim, [0.4, 0]),
    f([[-90, 30], [-66, 19], [-54, 40], [-57, 78], [-63, 130], [-72, low - 1], [-wide[0] + 3, low - 1], [-103, 130], [-101, 76]], "#241a18"), f([[90, 30], [66, 19], [54, 40], [57, 78], [63, 130], [66, low - 1], [wide[1] - 3, low - 1], [101, 130], [101, 76]], "#1b1f26"), l([[-58, 34], [-63, 70], [-62, 120], [-70, 170]], 3, "#050405"), l([[58, 34], [63, 70], [62, 120], [68, 170]], 3, "#050405"), l([[-84, 50], [-80, 76], [-86, 100]], 2, "#3a2822"), l([[84, 50], [80, 76], [86, 100]], 2, "#2b323c"),
    f([[-17, 6], [0, 14], [17, 6], [24, 60], [18, 122], [0, 134], [-18, 122], [-24, 60]], "#1f1b20"), l([[0, 18], [0.6, 62], [0, 128]], 1.6, "#0a090a"), times(3, (i) => dot(-5, 40 + i * 22, 2.4, i ? "#544c50" : "#7a6a62")),
    // neckcloth
    f([[-26, -40], [-12, -23], [12, -23], [26, -40], [28, -14], [20, 6], [0, 12], [-20, 6], [-28, -14]], linen.mid), f([[-26, -40], [-13, -24], [-9, -4], [-12, 9], [-20, 6], [-28, -14]], linen.warm), f([[26, -40], [13, -24], [10, -4], [13, 9], [20, 6], [28, -14]], linen.cold), f([[-12, -24], [12, -24], [10, -16], [-10, -16]], linen.dark), l([[-26, -16], [0, -7], [26, -16]], 1.8, linen.dark), l([[-24, -4], [0, 3], [24, -4]], 1.8, linen.dark),
    f([[-10, 2], [0, -1], [10, 2], [14, 26], [6, 32], [0, 24], [-7, 33], [-14, 25]], linen.mid), f([[-10, 2], [-3, 1], [-4, 22], [-7, 33], [-14, 25]], linen.warm), l([[3, 6], [6, 18], [6, 30]], 1.5, linen.dark),
    // high collar and lapels
    ...[-1, 1].map((s) => { const c = s < 0 ? WARM : COLD; return group(f(side(s, [[31, -46], [26, -30], [22, -10], [13, 14], [40, 14], [52, 2], [48, -22], [40, -38]]), s < 0 ? "#1f1715" : "#191c22"), l(side(s, [[31, -46], [26, -30], [22, -10], [13, 14]]), 2.4, mix("#121014", c.light, 0.62), [0.5, 0.1]), f(side(s, [[17, 8], [44, 13], [50, 40], [36, 46], [38, 56], [20, 92], [16, 50]]), s < 0 ? "#2a1d19" : "#20252d"), l(side(s, [[44, 13], [50, 40], [36, 46], [38, 56], [20, 92]]), 2, mix("#121014", c.light, 0.5), [0.3, 0])); }));
}
// His face is longer than it is broad. What lies below the brow is drawn out a little.
const longer = (part) => ({ lines: [], structures: part.structures.map((t) => ({ ...t, points: t.points.map(([a, b]) => [a * 0.97, b < -92 ? b - 6 : b < -20 ? b - 6 * ((-20 - b) / 72) : b]) })) });
// only: "back" (the hair behind), "body" or "face" gives one layer, for a tour that lights up the head alone.
function between({ x, y, scale = 1, low, wide, only } = {}) {
  const h = head(); h.back = longer(h.back); h.front = longer(h.front);
  return K.place(group((!only || only === "back") && h.back, (!only || only === "body") && coat({ low, wide }), (!only || only === "face") && h.front), x, y, { scale });
}
module.exports = { between, WARM, COLD };
