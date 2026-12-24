// The wolves of the Forest. They go on hands: a broad palm and long fingers (Dominion, p. 263; Black Sun Rising, Ch. 24).
"use strict";

const W = require("./forest-wood");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, flat, f, whole, turned } = W;

const FUR = { white: { body: "#e8edf3", shade: "#9fb0c4", far: "#7f90a8", eye: "#e0202c" }, grey: { body: "#46536a", shade: "#28324a", far: "#1b2436", eye: "#ff3b30" }, foul: { body: "#dcd8c4", shade: "#9a936f", far: "#6b664c", eye: "#e0202c" } };
// Each pose is an outline of the body from the rump over the back to the head and along the belly, and four legs:
// two far, two near, [joint, joint, wrist], hind before fore. Feet on 0, about 60 high at the shoulder, looking right.
const POSE = {
  stand: { body: [[-44, -40], [-42, -52], [-30, -56], [-14, -54], [-2, -60], [4, -58], [12, -68], [18, -66], [26, -78], [32, -76], [40, -84], [41, -95], [48, -85], [52, -92], [56, -82], [66, -77], [79, -72], [80, -67], [68, -64], [77, -61], [70, -58], [58, -59], [52, -50], [46, -52], [42, -40], [36, -42], [30, -28], [12, -27], [-10, -32], [-26, -33], [-40, -28]], eye: [58, -76], legs: [[[-32, -40], [-24, -23], [-34, -6]], [[18, -42], [24, -22], [20, -5]], [[-38, -40], [-48, -23], [-45, -6]], [[24, -44], [35, -24], [34, -5]]], tail: [[-42, -46], [-56, -44], [-66, -32], [-70, -14]] },
  stalk: { body: [[-46, -36], [-42, -48], [-26, -51], [-10, -50], [2, -60], [8, -58], [16, -66], [22, -63], [34, -66], [38, -61], [46, -63], [45, -73], [53, -64], [56, -71], [60, -60], [70, -53], [83, -45], [83, -40], [72, -38], [79, -34], [70, -32], [58, -35], [50, -29], [44, -33], [38, -23], [28, -25], [10, -23], [-14, -28], [-28, -29], [-42, -25]], eye: [62, -53], legs: [[[-30, -36], [-18, -23], [-26, -6]], [[14, -40], [12, -22], [2, -5]], [[-38, -36], [-52, -21], [-52, -6]], [[24, -40], [42, -25], [50, -5]]], tail: [[-44, -40], [-58, -38], [-72, -32], [-84, -20]] },
  sit: { body: [[-24, -6], [-32, -24], [-26, -44], [-16, -56], [-12, -54], [-4, -70], [0, -68], [6, -84], [10, -82], [14, -93], [14, -105], [22, -96], [26, -103], [30, -93], [39, -88], [52, -82], [53, -77], [42, -74], [50, -70], [42, -68], [32, -70], [31, -58], [26, -60], [24, -44], [18, -44], [10, -20], [2, -6], [-12, -2]], eye: [32, -87], legs: [[[-12, -18], [4, -16], [-2, -5]], [[10, -50], [17, -28], [20, -5]], [[-16, -18], [6, -21], [-6, -5]], [[4, -50], [11, -28], [10, -5]]], tail: [[-24, -10], [-38, -5], [-52, -6], [-64, -14]] },
  leap: { body: [[-52, -26], [-48, -38], [-34, -46], [-18, -50], [-10, -48], [0, -62], [8, -60], [18, -72], [24, -70], [34, -82], [44, -86], [43, -97], [51, -88], [56, -95], [60, -84], [71, -80], [84, -78], [84, -73], [72, -71], [84, -64], [78, -61], [62, -62], [56, -54], [51, -58], [46, -44], [38, -46], [34, -36], [12, -32], [-14, -30], [-32, -22], [-46, -16]], eye: [64, -79], legs: [[[-40, -30], [-54, -20], [-72, -14]], [[30, -52], [50, -48], [68, -54]], [[-44, -30], [-62, -16], [-80, -4]], [[32, -50], [52, -40], [74, -38]]], tail: [[-48, -32], [-64, -42], [-80, -44], [-96, -56]] },
  howl: { body: [[-44, -38], [-42, -50], [-28, -54], [-12, -52], [-2, -60], [4, -58], [8, -72], [14, -71], [16, -86], [22, -86], [22, -98], [14, -105], [26, -106], [34, -114], [46, -130], [51, -128], [48, -114], [58, -122], [58, -116], [48, -102], [50, -88], [44, -88], [46, -70], [40, -70], [40, -50], [34, -48], [30, -28], [10, -27], [-14, -32], [-28, -32], [-42, -26]], eye: [36, -107], legs: [[[-30, -38], [-20, -23], [-30, -6]], [[18, -42], [21, -22], [12, -5]], [[-38, -38], [-50, -23], [-48, -6]], [[24, -42], [37, -24], [37, -5]]], tail: [[-42, -44], [-56, -50], [-70, -46], [-84, -32]] },
};
// A hand on the ground, or in the air when it has no ground: the palm and four fingers and a thumb.
function hand([x, y], [px, py], s = 1) {
  const a = Math.atan2(y - py, x - px), flatly = Math.sin(a) > 0.5, b = flatly ? 0.12 : a;
  const at = (u, v) => [x + Math.cos(b) * u * s - Math.sin(b) * v * s, y + Math.sin(b) * u * s + Math.cos(b) * v * s], finger = (a0, len, v) => { const c = Math.cos(a0), d = Math.sin(a0); return [at(3, v - 1.2), at(3 + c * len * 0.55 + d, v + d * len * 0.55 - 1.7), at(3 + c * len, v + d * len), at(3 + c * len * 0.5 - d, v + d * len * 0.5 + 1.2)]; };
  return [[at(-3, -9), at(3, -8), at(6, -3), at(7, 0.6), at(5, 3.6), at(-4, 3.4), at(-6, 0)], finger(-0.5, 12, -2), finger(-0.16, 14, -0.6), finger(0.1, 14, 1), finger(0.34, 11, 2.4), [at(-1, 1), at(-7, 4.6), at(-6, 1.4), at(-3, -1)]];
}
const brush = (line) => { const pts = K.smooth(line, 12), n = pts.length - 1; return P.limb(pts, pts.map((_, i) => Math.max(1, 6 + 10 * Math.sin((Math.PI * i) / n) - (5 * i) / n))); };
function beast({ x, y, s = 1, flip = false, pose = "stand", fur = "white", fine = s > 0.7 } = {}) {
  const p = POSE[pose], c = FUR[fur], leg = ([a, b, d], k) => P.limb([a, P.lerp(a, b, 0.5), b, d], [18 * k, 13 * k, 7.6 * k, 5.6 * k]);
  const far = p.legs.slice(0, 2), near = p.legs.slice(2), all = (set) => set.flatMap((g) => [leg(g, 1), ...hand(g[2], g[1])].map(turned));
  const n = p.body.length, back = p.body.slice(0, Math.round(n * 0.3)), belly = p.body.slice(Math.round(n * 0.7));
  const [ex, ey] = p.eye;
  return K.place(group(flat(whole(P.joined(all(far))), c.far), f(brush(p.tail), c.shade), flat(p.body, c.body), f([...belly, ...belly.slice().reverse().map(([a, b], i) => [a + 1, b - 9 - (i % 2) * 3])], c.shade),
    flat(P.joined(all(near)), c.body), fine && P.strokes([...back.slice(1).map(([a, b]) => [[a, b + 3], [a - 9, b + 9]]), ...near.map(([a]) => [[a[0] + 4, a[1] - 6], [a[0] - 5, a[1] + 8]])], 1.6, c.shade),
    flat([[ex - 3.4, ey - 1.4], [ex + 3.4, ey + 0.4], [ex, ey + 2]], c.eye)), x, y, { scale: s, flip });
}

// The same wolf as one dark shape on whatever the moon lights.
function shadow({ x, y, s = 1, flip = false, pose = "stand", tint = "#0f1a2e" } = {}) {
  const p = POSE[pose];
  return K.place(flat(P.joined([p.body, brush(p.tail), ...p.legs.flatMap((g) => [P.limb([g[0], P.lerp(g[0], g[1], 0.5), g[1], g[2]], [18, 13, 7.6, 5.6]), ...hand(g[2], g[1])])].map(turned)), tint), x, y, { scale: s, flip });
}

module.exports = { FUR, beast, shadow, hand };
