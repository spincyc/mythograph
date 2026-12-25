// The people of cast.js as they look from far away, for figures of 18 to 60 units: a gait, a coat or a skirt that swings, a head
// of hair or a hat, and no features. Dress and colours are those of the busts. And the beasts of the moor.
//
//   small("isabella-linton", { state: "flight", pose: "run", x, y, high: 28, flip })   feet on x, y, looking right
//   pony(x, y, high, { rider, flip }), pointer(x, y, high), sheep(x, y, high), lamb(x, y, high)
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, times } = K;
const { mix } = C;
const f = (points, tint, soft = false) => P.facet(points.map(([a, b]) => [a, b]), tint, soft);

// Joints of a body 100 units high. n is the side near us, r the one behind. swing is how far cloth flies back.
const GAIT = {
  stand: { hip: [0, -47], chest: [0, -74], head: [2, -88], n: [[1, -25], [-2, -3]], r: [[4, -25], [6, -3]], an: [[-6, -60], [-2, -46]], ar: [[8, -60], [9, -47]], swing: 1 },
  bowed: { hip: [-1, -47], chest: [2, -73], head: [8, -84], tilt: 24, n: [[1, -25], [-3, -3]], r: [[4, -25], [5, -3]], an: [[0, -59], [8, -49]], ar: [[9, -60], [12, -50]], swing: 1 },
  walk: { hip: [0, -46], chest: [4, -74], head: [8, -88], tilt: 3, n: [[10, -27], [17, -4]], r: [[-1, -23], [-15, -5]], an: [[-7, -61], [-11, -47]], ar: [[12, -61], [19, -51]], swing: 5 },
  trudge: { hip: [-2, -44], chest: [7, -69], head: [14, -81], tilt: 14, n: [[10, -28], [11, -4]], r: [[-3, -23], [-14, -4]], an: [[3, -55], [13, -52]], ar: [[14, -56], [20, -50]], swing: 4 },
  run: { hip: [0, -46], chest: [11, -71], head: [18, -84], tilt: 12, n: [[17, -39], [24, -17]], r: [[-7, -26], [-27, -21]], an: [[1, -63], [-10, -54]], ar: [[20, -58], [32, -65]], swing: 13 },
  dig: { hip: [-4, -43], chest: [13, -64], head: [22, -75], tilt: 26, n: [[8, -26], [8, -3]], r: [[-8, -23], [-15, -3]], an: [[16, -47], [27, -41]], ar: [[20, -47], [31, -29]], swing: 3 },
  bear: { hip: [0, -46], chest: [2, -74], head: [6, -88], n: [[8, -26], [13, -4]], r: [[-1, -23], [-12, -5]], an: [[8, -66], [7, -82]], ar: [[12, -68], [12, -83]], swing: 4 },
  point: { hip: [0, -47], chest: [1, -74], head: [4, -88], n: [[1, -25], [-3, -3]], r: [[4, -25], [6, -3]], an: [[-6, -60], [-3, -46]], ar: [[14, -69], [27, -71]], swing: 2 },
  weep: { hip: [0, -46], chest: [4, -72], head: [11, -83], tilt: 22, n: [[2, -25], [-2, -3]], r: [[4, -25], [6, -3]], an: [[8, -64], [14, -78]], ar: [[12, -64], [16, -77]], swing: 1 },
  kneel: { hip: [-4, -24], chest: [6, -50], head: [14, -63], tilt: 16, n: [[10, -4], [-10, -3]], r: [[12, -4], [-6, -3]], an: [[10, -38], [22, -33]], ar: [[15, -38], [25, -32]], swing: 2, low: true },
  ride: { hip: [0, -30], chest: [2, -57], head: [5, -71], n: [[15, -26], [13, -5]], r: [[15, -26], [13, -5]], an: [[4, -44], [16, -40]], ar: [[8, -44], [18, -40]], swing: 4, low: true },
};
function small(who, { state, pose = "stand", x = 0, y = 0, high = 28, flip = false, hat, veil, change, bare = false, boots } = {}) {
  const p = GAIT[pose]; if (!p) throw Error(`cast-small: no pose ${pose}`);
  const k = { ...C.LOOKS[who], ...(state && C.STATES[who][state]), ...change }, w = k.wear, skin = C.SKIN[k.skin], hair = C.HAIR[k.hair] || C.HAIR.brown, age = k.age || 0;
  const gown = w.gown?.tint, wrap = w.shawl || w.cloak, shirt = !gown && !w.coat && !w.greatcoat && w.shirt, coat = (w.coat || w.greatcoat || w.gown || w.cloak || {}).tint || "#cfc4ae", lit = (t) => mix(t, "#ffeeda", 0.2), dim = (t) => mix(t, "#0b090c", 0.42);
  const add = ([a, b], c, d) => [a + c, b + d], limb = (pts, ws, t) => f(P.limb(pts, ws, { cap: true }), t), { hip, chest, head, swing } = p, neck = add(chest, 1, -5);
  const foot = ([a, b], t) => f([[a - 3.4, b - 2], [a + 2, b - 2.6], [a + 8, b + 1], [a + 8, b + 3], [a - 3.6, b + 3]], t), breeches = shirt ? "#4a3b2e" : w.breeches || (gown ? "#cfc5b4" : dim(mix(coat, "#8c7a5c", 0.4))), hose = boots || (gown ? skin.base : mix(coat, "#cfc3aa", 0.62)), shoe = bare ? skin.half : "#121013";
  const leg = ([kn, an], back) => { const t = (c) => (back ? dim(c) : c); return group(limb([add(hip, back ? 2 : -1, 0), kn], [10.6, 8], t(breeches)), limb([kn, an], [7.4, 5.2], t(hose)), foot(an, t(shoe))); };
  const arm = ([e, h], back) => { const t = back ? dim(coat) : lit(coat), s = add(chest, back ? 4 : -4, 2); return group(limb([s, e], [8.6, 7], t), limb([e, h], [6.8, 5.4], t), f(P.circle(h[0] + 0.8, h[1] + 0.6, 3.4, 7), back ? skin.half : skin.base)); };
  const back = add(chest, -8, 0), front = add(chest, 8, 1), body = [[neck[0] - 3, neck[1]], back, add(hip, -8.4, -8), add(hip, -8, 1), add(hip, 8, 1), add(hip, 8.4, -8), front, [neck[0] + 3, neck[1]]];
  const fx = Math.max(p.n[1][0], p.r[1][0]), bx = Math.min(p.n[1][0], p.r[1][0]), hem = -3;
  // A skirt follows the feet and flies out behind; a coat has two tails and a front that opens.
  const cloth = gown ? group(f([add(hip, -7, -12), add(hip, 7, -12), add(hip, 11, 6), [fx + 7, hem - 16], [fx + 7, hem - 1], [(fx + bx) / 2 + 2, hem + 1], [bx - 5 - swing * 0.6, hem - swing * 0.4], [bx - 8 - swing, hem - 9 - swing * 0.5], add(hip, -13 - swing * 0.4, 10)], gown), f([add(hip, -7, -12), add(hip, -1, -12), [bx + 7, hem + 1], [bx - 5 - swing * 0.6, hem - swing * 0.4], [bx - 8 - swing, hem - 9 - swing * 0.5], add(hip, -13 - swing * 0.4, 10)], dim(gown)), f([add(hip, 3, -10), add(hip, 6, -10), [fx + 5, hem - 1], [fx - 1, hem + 0.6]], lit(gown)))
    : !shirt && group(f([add(hip, -8.4, -10), add(hip, 0, -8), add(hip, -1 - swing * 0.5, 10), add(hip, -5 - swing, 26), add(hip, -14 - swing * 1.5, 23 - swing * 0.5), add(hip, -11 - swing * 0.6, 8)], dim(coat)), f([add(hip, -2, -8), add(hip, 8.4, -8), add(hip, 10, 6), add(hip, 9 + swing * 0.2, 17), add(hip, 2, 19), add(hip, 1, 4)], coat));
  const trunk = group(f(body, coat), f([[neck[0] - 3, neck[1]], back, add(hip, -8.4, -8), add(hip, -8, 1), add(hip, -1, 1), add(chest, -1, 6)], dim(coat)), !gown && f([[neck[0] + 1, neck[1] + 1], add(chest, 6, 3), add(hip, 6.6, -6), add(hip, 2.4, -4)], w.coat?.vest || "#8d7a5a"), shirt && f([[neck[0] - 3, neck[1]], add(chest, -6, 4), add(hip, -8.4, -4), add(hip, 8, -4), add(chest, 6, 4), [neck[0] + 2, neck[1] + 5]], shirt.vest), !gown && f([[neck[0] - 1, neck[1] - 2], [neck[0] + 5, neck[1] - 1], add(chest, 5.6, 4), [neck[0] + 1, neck[1] + 4]], "#efe7d6"));
  const cape = wrap && f(w.cloak ? [[neck[0] - 4, neck[1] - 1], add(chest, -10, 5), add(hip, -14 - swing * 0.6, 8), add(hip, -12 - swing, 28), add(hip, 9, 30), add(hip, 12, 4), add(chest, 9, 6), [neck[0] + 4, neck[1] - 1]] : [[neck[0] - 4, neck[1] - 1], add(chest, -10, 5), add(hip, -13 - swing * 0.5, -2), add(hip, 0, -10), add(hip, 9, -8), add(chest, 9, 6), [neck[0] + 4, neck[1] - 1]], wrap.tint);
  const long = ["black", "tresses", "shaggy", "ringlets"].includes(k.style) && !(k.hat && hat !== null && k.style !== "ringlets"), curls = k.style === "curls", up = Math.min(0.94, 0.86 + 0.3 * age), big = (1 + 0.36 * age) * 1.06;
  const top = { straw: "wide", beaver: "round" }[hat === undefined ? k.hat : hat] || (hat === undefined ? k.hat : hat), ht = k.hatTint?.mid || "#d9cdb4", hd = k.hatTint?.dark || "#8e8168";
  const skull = K.place(group(
    long && f([[-2, -11], [-9, -6], [-11, 3], [-13 - swing * 0.5, 12], [-15 - swing, 19 - swing * 0.4], [-7 - swing * 0.4, 18], [-2, 11], [3, 6]], hair.dark),
    f([[-6, 5], [-7.4, -3], [-3, -9], [4, -9.4], [7.4, -5], [7.8, -0.6], [10, 2], [7.8, 3.4], [7, 7], [3, 9.6], [-2, 9]], skin.base), f([[-6, 5], [-7, -2], [-1, -1], [1, 4], [3, 9.6], [-2, 9]], skin.half),
    f(curls ? [[8, -7], [6, -12], [0, -13.6], [-6, -12], [-10, -7], [-10.6, 0], [-8, 6], [-3, 5], [-2, -1], [3, -4]] : long ? [[8.4, -5], [6, -11], [0, -13], [-7, -10.6], [-10.6, -4], [-12, 5], [-10 - swing * 0.3, 14], [-5, 10], [-4, 1], [0, -4], [4, -6]] : [[8.4, -5], [6, -11], [0, -12.6], [-7, -10], [-10, -4], [-9.4, 4], [-6, 7], [-4, 1], [0, -4], [4, -6]], hair.mid), f([[4, -9.6], [-1, -11], [-6.4, -8], [-8, -2], [-4.6, -5], [0, -8]], hair.light),
    veil && f([[-4, -9], [-13, -2], [-19 - swing, 12], [-12 - swing * 0.4, 16], [-4, 8]], "#dfe6e2"),
    top === "round" && group(f([[-9, -7], [-8, -21], [7, -22], [8, -8]], ht), f([[-9, -7], [-8, -21], [-3, -21.4], [-3, -7]], hd), f([[-15, -6], [-8, -9], [9, -10], [15, -7], [9, -5.6], [-8, -4.6]], ht)), top === "wide" && group(f([[-8, -8], [-6, -15], [5, -16], [8, -9]], ht), f([[-19, -4], [-9, -9], [9, -10], [19, -6], [9, -5], [-8, -3.6]], ht), f([[-8.4, -8], [8.4, -9.4], [8, -11.6], [-7.6, -10.6]], hd)),
    (top === "cap" || top === "bonnet") && group(f([[7, -6], [7, -12], [1, -15], [-7, -13], [-11, -6], [-9, 3], [-4, 6], [-3, -1], [1, -6]], ht), f([[-11, -6], [-9, 3], [-4, 6], [-4.4, 0], [-7, -6]], hd)), top === "hood" && f([[8, -8], [4, -15], [-5, -15], [-12, -8], [-13, 4], [-8, 12], [-2, 11], [-4, 2], [0, -5]], ht)), 0, 0, { scale: big, turn: p.tilt || 0 });
  // Of somebody in a gown one sees the shoes.
  const shoes = ([, [a, b]], back) => { const [u, v] = [a, Math.max(b, hem - 6)]; return group(limb([[u - 3, v - 9], [u, v]], [6, 5], back ? skin.half : skin.base), foot([u, v], back ? dim(shoe) : shoe)); };
  const legs = gown ? (p.low ? null : [shoes(p.r, true), shoes(p.n, false)]) : [leg(p.r, true), leg(p.n, false)], size = high / 100;
  // A child is shorter in the body and larger in the head.
  const squat = (part) => (age ? { structures: part.structures.map((s) => ({ ...s, points: s.points.map(([a, b]) => [a * 1.02, b * up]) })), lines: part.lines } : part);
  return K.place(group(squat(group(arm(p.ar, true), legs, cloth, trunk, cape)), K.place(skull, head[0], head[1] * (age ? up : 1) - (age ? 1 : 0)), squat(arm(p.an, false))), x, y, { scale: size, flip });
}

// ---- beasts ----
const COAT = { bay: ["#5a3a26", "#7b5236", "#2f1d14", "#1b1210"], grey: ["#6e7074", "#9a9ca0", "#3f4146", "#d3d5d6"], brown: ["#46352a", "#6a5240", "#241a15", "#120d0b"] };
// A moor pony. What rides it is drawn between its back and its near side.
function pony(x, y, high, { tint = "bay", rider, flip = false, graze = false, step = 0 } = {}) {
  const [mid, lit, dark, mane] = COAT[tint], leg = (a, b, d, t) => f([[a - 4, -44], [a + 5, -44], [a + 3 + d * 0.5, -24], [b + 3, -3], [b + 4, 0], [b - 3, 0], [b - 2, -5], [a - 3 + d * 0.5, -24]], t);
  const neck = graze ? [[40, -66], [52, -58], [64, -34], [70, -14], [62, -8], [56, -12], [48, -32], [36, -44]] : [[34, -66], [46, -84], [54, -96], [57, -90], [68, -76], [67, -70], [60, -70], [54, -74], [50, -56], [42, -44]], crest = graze ? [[30, -68], [42, -70], [56, -52], [62, -38], [54, -46], [42, -58]] : [[26, -68], [38, -86], [50, -100], [55, -96], [46, -82], [38, -64]];
  return K.place(group(leg(-32, -38 - step, -3, dark), leg(30, 36 + step, 4, dark), f([[-42, -62], [-50, -54], [-54, -30], [-50, -16], [-46, -32], [-40, -48]], mane), f([[-44, -52], [-42, -66], [-28, -71], [0, -68], [26, -70], [42, -62], [44, -48], [32, -38], [4, -34], [-22, -36], [-38, -40]], mid, true), f([[-40, -62], [-26, -69], [0, -66], [28, -68], [36, -60], [0, -58], [-28, -60]], lit, true), f(neck, mid), f(crest, mane), !graze && f([[50, -94], [51, -103], [55, -96]], mid), leg(-28, -24 + step, 3, mid), leg(34, 30 - step, -4, mid), rider), x, y, { scale: high / 100, flip });
}
// Charlie and Phoenix are pointers (Ch. 18, ¶22, 35): white with liver patches, an ear that hangs and a thin tail.
const pointer = (x, y, high, { flip = false, spot = "#6b3d26", coat = "#e6ded0" } = {}) => K.place(group([[-32, -42, 0], [22, 32, 0]].map(([a, b]) => f([[a - 5, -40], [a + 6, -40], [b + 4, 0], [b - 4, 0]], mix(coat, "#1a1614", 0.42))), f([[-40, -62], [-66, -84], [-68, -80], [-42, -54]], coat), f([[-44, -50], [-40, -66], [-10, -66], [24, -72], [40, -84], [48, -96], [62, -96], [66, -88], [82, -82], [82, -75], [64, -74], [52, -70], [40, -46], [22, -38], [-12, -48], [-30, -42]], coat), f([[-34, -65], [-10, -65], [-6, -54], [-22, -50], [-36, -56]], spot), f([[46, -95], [58, -97], [62, -90], [56, -72], [48, -70], [46, -84]], spot), [[-26, -20], [30, 24]].map(([a, b]) => f([[a - 6, -46], [a + 7, -46], [b + 4, 0], [b - 4, 0]], coat))), x, y, { scale: high / 100, flip });
// A moor sheep, and a lamb that keeps close to it.
const sheep = (x, y, high, { flip = false, graze = true, wool = "#c9cfcd" } = {}) => K.place(group([-34, -20, 22, 36].map((a, i) => f(box(a - 4, -30, 8, 30), i % 2 ? "#17161a" : "#2a2a30")), f([[-54, -44], [-56, -66], [-42, -84], [-16, -90], [14, -88], [40, -84], [54, -66], [54, -44], [36, -26], [0, -22], [-36, -26]], wool, true), f([[-54, -44], [-46, -50], [-10, -40], [30, -46], [54, -48], [36, -26], [0, -22], [-36, -26]], "#8c989b", true), graze ? f([[44, -70], [62, -66], [80, -34], [76, -12], [62, -14], [50, -40]], "#1b1a1f", true) : f([[44, -66], [52, -100], [62, -108], [84, -98], [92, -86], [84, -80], [68, -80], [62, -56]], "#1b1a1f", true)), x, y, { scale: high / 100, flip });
const lamb = (x, y, high, { flip = false } = {}) => K.place(group([-24, -12, 16, 28].map((a, i) => f(box(a - 4, -44, 8, 44), i % 2 ? "#1c1b20" : "#34343a")), f([[-40, -56], [-36, -76], [-6, -82], [24, -80], [40, -66], [36, -46], [0, -40], [-32, -44]], "#e9ebe6", true), f([[28, -70], [36, -100], [50, -104], [66, -92], [62, -84], [48, -80], [44, -60]], "#24232a", true)), x, y, { scale: high / 100, flip });
const box = (x, y, w, h) => K.box(x, y, w, h);

module.exports = { GAIT, small, pony, pointer, sheep, lamb };
