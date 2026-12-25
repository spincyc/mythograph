// The hand at the window: a child's hand, white as snow, that holds on to a man's (Ch. 3, ¶27–32). His arm
// comes up from below, because whoever looks at the sheet lies where he lies.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast");
const { f, l, lerp } = require("./cast-room");
const { group } = K;

const HIS = { deep: "#4d160a", dark: "#a8441c", mid: "#e67e40", light: "#ffb068", hot: "#ffd48a", nail: "#ffc794", linen: "#ffc476", fold: "#cf7434", low: "#7a2c12" };
const HERS = { deep: "#4f6b80", dark: "#8ba5b6", mid: "#d5e2e8", light: "#ffffff", nail: "#f3f8fa" };

// A finger from its tip to its knuckle. side says where the shadow lies.
function finger(points, widths, c, { side = 1, nail = true, joint = 0.5 } = {}) {
  const line = K.smooth(points, 7), n = line.length - 1, w = line.map((_, i) => { const t = (i / n) * (widths.length - 1), a = Math.floor(t), b = Math.min(widths.length - 1, a + 1); return widths[a] + (widths[b] - widths[a]) * (t - a); });
  const move = (k) => line.map(([x, y], i) => { const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(n, i + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / d) * k * w[i], y + ((b[0] - a[0]) / d) * k * w[i]]; });
  const at = Math.round(n * joint), [jx, jy] = line[at], jw = w[at], tip = line[0], next = line[2], a = Math.atan2(next[1] - tip[1], next[0] - tip[0]);
  const on = (u, v) => [tip[0] + Math.cos(a) * u - Math.sin(a) * v, tip[1] + Math.sin(a) * u + Math.cos(a) * v], r = widths[0] / 2;
  return group(f(P.limb(line, w.map((v) => v + 3.4), { cap: true }), c.deep), f(P.limb(line, w, { cap: true }), c.mid), f([...move(side * 0.5), ...move(side * 0.14).reverse()], c.dark), f([...move(-side * 0.42).slice(0, -1), ...move(-side * 0.16).slice(0, -1).reverse()], c.light),
    l([[jx - jw * 0.34, jy + jw * 0.3], [jx + jw * 0.3, jy + jw * 0.28]], 1.6, c.dark, [0.3, 0.3]),
    nail && f([on(-r * 0.5, -r * 0.5), on(r * 0.2, -r * 0.62), on(r * 1.1, -r * 0.5), on(r * 1.3, 0), on(r * 1.1, r * 0.5), on(r * 0.2, r * 0.62), on(-r * 0.5, r * 0.5)], c.nail));
}

// His right hand, seen from behind: he has reached out, and now he pulls. The palm is 120 wide at scale 1.
function his() {
  const c = HIS;
  const sleeve = group(
    f([[-62, 404], [58, 400], [92, 470], [108, 620], [-124, 620], [-104, 490]], c.fold), f([[-62, 404], [10, 402], [26, 470], [6, 620], [-124, 620], [-104, 490]], c.linen), f([[-62, 404], [-30, 403], [-56, 500], [-78, 620], [-124, 620], [-104, 490]], c.hot),
    l([[-26, 420], [-14, 500], [-34, 610]], 4, c.fold, [0.2, 1]), l([[30, 416], [52, 500], [44, 610]], 5, c.low, [0.2, 1]), l([[-70, 440], [-40, 462], [6, 456]], 3.4, c.fold, [0.2, 0.2]), l([[60, 440], [30, 474], [6, 480]], 3.4, c.low, [0.2, 0.2]),
    f([[-54, 366], [52, 364], [64, 410], [-66, 414]], c.fold), f([[-54, 366], [18, 365], [24, 411], [-66, 414]], c.hot), l([[-66, 413], [64, 409]], 3, c.low), f(P.ellipse(38, 389, 5, 5, 8), c.hot));
  const back = K.smooth([[-64, 226], [-44, 196], [-14, 186], [20, 188], [50, 204], [64, 234], [60, 284], [46, 336], [46, 376], [-44, 376], [-45, 340], [-60, 300], [-64, 262]], 9);
  return group(finger([[-116, 214], [-102, 250], [-70, 292], [-26, 338]], [24, 30, 42, 50], c, { side: -1, joint: 0.36 }),
    finger([[-70, 112], [-62, 158], [-46, 218]], [21, 27, 33], c, { side: -1 }), finger([[-30, 84], [-24, 142], [-15, 208]], [21, 27, 33], c, { side: -1 }), finger([[24, 88], [22, 146], [18, 210]], [20, 26, 32], c, { side: -1 }), finger([[70, 128], [61, 170], [48, 224]], [17, 22, 28], c, { side: -1 }),
    f(back, c.mid), f([[20, 196], [50, 206], [63, 236], [59, 284], [46, 336], [46, 376], [8, 376], [16, 330], [30, 280]], c.dark), f([[-60, 236], [-48, 212], [-36, 214], [-38, 262], [-34, 316], [-50, 306], [-61, 280]], c.light),
    // the knuckles and the sinews of somebody who pulls with all his strength
    [[-45, 218], [-15, 206], [18, 208], [47, 224]].map(([x, y], i) => group(f([[x - 15, y + 2], [x - 6, y - 10], [x + 8, y - 10], [x + 14, y + 3], [x + 3, y + 13], [x - 9, y + 12]], i > 1 ? c.mid : c.light), l([[x - 11, y + 13], [x, y + 17], [x + 11, y + 12]], 2.4, i > 1 ? c.deep : c.dark, [0.2, 0.2]))),
    l([[-40, 236], [-28, 280], [-16, 344]], 5, c.light, [0.7, 0.1]), l([[-32, 238], [-21, 282], [-10, 344]], 3, c.dark, [0.7, 0.1]), l([[-12, 226], [-7, 280], [-2, 344]], 5, c.light, [0.7, 0.1]), l([[-4, 226], [1, 280], [5, 344]], 3, c.dark, [0.7, 0.1]), l([[17, 228], [15, 284], [11, 344]], 4, mix(c.mid, c.dark, 0.2), [0.7, 0.1]), l([[24, 228], [22, 284], [16, 344]], 3, c.deep, [0.7, 0.1]),
    sleeve);
}
// Her right hand on his. The fingers lie over the back of it and the thumb hooks round its edge, so that it is she
// who holds on (Ch. 3, ¶28). The thumb is drawn before his hand, and the wrist behind the lead, where it is dark.
const thumb = () => group(f([[24, 44], [32, 58], [50, 90], [66, 122], [58, 142], [30, 124]], HERS.deep), finger([[32, 206], [52, 178], [58, 140], [40, 98], [20, 66]], [15, 17, 20, 27, 30], HERS, { side: -1, nail: false, joint: 0.42 }), f([[22, 50], [31, 62], [45, 90], [40, 118], [24, 108]], HERS.dark));
const wrist = () => group(f([[-15, -14], [18, -18], [22, 14], [-20, 8]], "#101c26"), f([[-20, 8], [22, 14], [24, 34], [-22, 34]], "#2c4356"), f([[-21, 19], [23, 25], [24, 36], [-22, 36]], "#5b7a90"));
function hers() {
  const c = HERS, fingers = [[[-45, 200], [-42, 165], [-25, 128]], [[-20, 232], [-20, 182], [-9, 136]], [[12, 236], [9, 184], [9, 138]], [[41, 212], [37, 172], [27, 130]]], wide = [[14, 17, 19], [15, 18.4, 20], [15, 18.6, 20], [14, 17.6, 19.4]];
  const palm = K.smooth([[-22, 27], [24, 33], [29, 62], [40, 92], [41, 124], [26, 146], [-8, 148], [-31, 132], [-35, 98], [-25, 62]], 8), dark = "#7a2f14";
  return group(
    fingers.map((p, i) => f(P.limb(K.smooth(p.map(([x, y]) => [x + 5, y + 6]), 6), [wide[i][0] + 3, wide[i][1] + 3, wide[i][2]], { cap: true }), dark)),
    f(palm.map(([x, y]) => [x + (x > 5 ? 1.8 : -1.8), y + 1]), c.deep), f(palm, c.mid), f([[15, 33], [24, 34], [29, 62], [40, 92], [40, 124], [28, 142], [20, 116], [21, 78]], c.dark), f([[-20, 34], [-9, 34], [-13, 76], [-20, 124], [-30, 128], [-33, 98], [-24, 64]], c.light),
    fingers.map((p, i) => finger(p, wide[i], c, { side: -1 })),
    [[-27, 124], [-9, 133], [10, 134], [28, 127]].map(([x, y], i) => f(P.ellipse(x - 1, y, 7.6, 6.4, 8), i > 2 ? c.mid : mix(c.light, c.mid, 0.25))), [[-20, 112, -10, 66], [-7, 118, -1, 64], [9, 118, 8, 64], [24, 112, 17, 68]].map(([a, b, x, y]) => l([[a, b], [x, y]], 1.8, mix(c.dark, c.mid, 0.35), [1, 0.1])));
}
module.exports = { his, hers, thumb, wrist, finger, HIS, HERS };
