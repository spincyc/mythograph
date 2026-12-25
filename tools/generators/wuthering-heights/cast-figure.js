// The people of cast.js from head to foot, for scenes in rooms and on the moor.
//
//   figure("hareton-earnshaw", { state: "farm", pose: "walk", x, y, scale, flip })   100 units high at scale 1, feet on x, y, looking right
//   hand(x, y, { scale, turn })    the little ice-cold hand at the window (Ch. 3, ¶27)
//   glimpse({ x, y, scale })       the child's face behind the glass, seen dimly (Ch. 3, ¶29)
//
// The head is the one of the bust, so that everybody stays who they are. For people under 40 units run the
// scene through merge() of kit/write.js, which leaves out what nobody would see.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { f, l } = require("./cast-head");
const { group, dist } = K;
const lerp = ([a, b], [c, d], t) => [a + (c - a) * t, b + (d - b) * t];
const { mix } = C;

// Feet and hands from the middle of the hips (0, 0): the one farther from us first. lean tilts the trunk, sit bends the knees.
const POSES = {
  stand: { feet: [[5, 47], [-4, 47]], hands: [[11, 4], [-10, 4]] },
  walk: { feet: [[14, 46], [-13, 45]], hands: [[-7, 2], [13, 0]], lean: 4 },
  run: { feet: [[20, 40], [-22, 34]], hands: [[-14, -6], [19, -14]], lean: 14 },
  reach: { feet: [[7, 47], [-6, 47]], hands: [[25, -27], [23, -20]], lean: 5 },
  hold: { feet: [[5, 47], [-4, 47]], hands: [[14, -12], [12, -9]] },
  arms: { feet: [[7, 47], [-7, 47]], hands: [[4, -17], [6, -14]] },
  sit: { feet: [[20, 24], [16, 25]], hands: [[14, -4], [11, -2]], sit: true },
  kneel: { feet: [[-14, 22], [-18, 23]], hands: [[17, -14], [15, -10]], sit: true, lean: 10 },
};
const LATE = ["high"]; // collars and gowns of 1797 to 1802
const bend = (a, b, one, two, way) => { const d = Math.min(dist(a, b), one + two - 0.05) || 1, k = (one * one - two * two + d * d) / (2 * d), h = Math.sqrt(Math.max(0, one * one - k * k)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [[a[0] + u[0] * k - u[1] * h * way, a[1] + u[1] * k + u[0] * h * way], [a[0] + u[0] * d, a[1] + u[1] * d]]; };

function figure(who, { state, pose = "stand", x = 0, y = 0, scale = 1, flip = false, head = 0, hands, change } = {}) {
  const k = { ...C.LOOKS[who], ...(state && C.STATES[who][state]), ...change }, p = { ...POSES[pose], ...(hands && { hands }) }, age = k.age || 0, w = k.wear, skin = C.SKIN[k.skin];
  if (!POSES[pose]) throw Error(`cast: no pose ${pose}; there are ${Object.keys(POSES).join(", ")}`);
  const top = w.shawl || w.cloak || w.greatcoat, dress = w.gown, tint = (dress || w.coat || w.greatcoat || w.shirt || w.cloak).tint || "#e4dac4", over = top?.tint || tint, late = LATE.includes(w.coat?.collar) || dress?.neck === "high", shirt = w.shirt && !dress;
  const tone = (t) => ({ dark: mix(t, "#0c0808", 0.4), mid: t, light: mix(t, "#ffe9cf", 0.24) }), c = tone(tint), o = tone(over), size = 1 - 0.36 * age, tilt = K.rad(p.lean || 0), broad = (w.coat?.w || w.shirt?.w || (dress ? 0.86 : 1)) * (1 - 0.08 * age);
  const from = ([a, b]) => [a * Math.cos(tilt) - b * Math.sin(tilt), a * Math.sin(tilt) + b * Math.cos(tilt)], neck = from([0, -34]), near = from([-7.4 * broad, -29]), far = from([7 * broad, -29.5]);
  const arm = ([sx, sy], to, t, cuff) => { const [e, h] = bend([sx, sy], to, 15.5, 14.5, 1); return group(f(P.limb([[sx, sy], e, lerp(e, h, 0.92)], [8, 6.6, 5], { cap: true }), t), l([lerp([sx, sy], e, 0.2), e, lerp(e, h, 0.8)], 1.2, mix(t, "#ffe9cf", 0.2)), cuff && f(P.limb([lerp(e, h, 0.86), lerp(e, h, 0.98)], [5.4, 5.6]), cuff), f(P.ellipse(h[0], h[1], 2.7, 2.5, 8), skin.base)); };
  const leg = (hip, to, near) => { const [n, a] = bend(hip, to, 24, 24.5, -1), hose = dress ? "#ddd4c2" : late ? "#6f6552" : mix(tint, "#d8c8a4", 0.45), shin = late || shirt ? "#1f1814" : "#cfc4ae", s = (t) => (near ? t : K.shade(t, 0.78)); return group(f(P.limb([hip, n], [10, 7.4], { cap: true }), s(hose)), f(P.limb([lerp(hip, n, 0.92), lerp(n, a, 0.4), a], [7.4, 6.6, 4.4]), s(shin)), f([[a[0] - 3, a[1] - 3], [a[0] + 2, a[1] - 3], [a[0] + 8, a[1] + 0.6], [a[0] + 8, a[1] + 2.4], [a[0] - 3.4, a[1] + 2.4]], s("#17110e"))); };
  const linen = "#ece4d2", sleeve = shirt ? "#d9cfba" : w.cloak || w.shawl ? o.mid : c.mid, feet = p.feet;
  const trunk = f([[neck[0] - 3, neck[1] - 1], near, [near[0] - 2.4, near[1] + 8], [-7.6 * broad, 2], [7.4 * broad, 2], [far[0] + 1.6, far[1] + 9], far, [neck[0] + 3, neck[1] - 1]], shirt ? linen : c.mid), shade = f([[neck[0] - 3, neck[1] - 1], near, [near[0] - 2.4, near[1] + 8], [-7.6 * broad, 2], [-1.6, 2], [near[0] + 6, near[1] + 12]], shirt ? "#b9ae97" : c.dark);
  const floor = Math.max(feet[0][1], feet[1][1]) + 2, waist = late ? -22 : -4, hem = (a) => (p.sit ? [[-9, 3], [12, -5], [25, 1], [27, floor], [6, floor + 0.6], [-10, floor - 2]] : [[-17 - a, floor], [-4, floor + 1.4], [14 + a, floor]]), flare = late ? -4 : 2;
  const skirt = dress && group(f([[-7 * broad, waist], [6.6 * broad, waist], ...(p.sit ? hem(0).slice(1) : [[13 + flare, 20], ...hem(flare).reverse(), [-15 - flare, 22]])], c.mid), f([[-7 * broad, waist], [-2, waist], [-5, 20], [-6, floor], ...(p.sit ? [[-10, floor - 2]] : [[-17 - flare, floor], [-15 - flare, 22]])], c.dark), [[1, 3], [4, 9]].map(([a, b]) => l([[a, waist + 4], [a + b * 0.5, 20], [b, floor - 2]], 1.1, b > 5 ? c.light : c.dark)));
  const tails = !dress && !shirt && !p.sit && group(f(late ? [[-8 * broad, -4], [-1, -2], [-4, 14], [-9, 32], [-14, 31], [-11, 12]] : [[-8 * broad, -6], [1, -4], [2, 12], [1, 27], [-13, 28], [-12, 10]], c.dark), f(late ? [[3, -4], [7.6 * broad, -5], [8, 2], [4, 3]] : [[3, -5], [7.6 * broad, -6], [12, 10], [13, 26], [5, 27], [4, 10]], c.mid), top && f([[-9, -8], [9, -8], [15, 32], [2, 35], [-15, 33]], o.mid), top && l([[1, -6], [2, 14], [1, 34]], 1.2, o.dark));
  const vest = !dress && f([[neck[0] + 0.5, neck[1] + 2], [neck[0] + 4, neck[1] + 1], [4.4, 0], [-0.4, 1]], w.coat?.vest || w.shirt?.vest || "#6d5a40"), wrap = (w.shawl || w.cloak) && f([[neck[0] - 4, neck[1]], [near[0] - 3, near[1] + 1], [near[0] - 6, near[1] + 22], [-13, w.cloak ? 34 : 6], [w.cloak ? 13 : 0, w.cloak ? 35 : -8], [far[0] + 4, far[1] + 20], [far[0] + 3, far[1]], [neck[0] + 4, neck[1]]], o.mid);
  const a = C.layers(who, { state, change }), s = 0.152 * (1 + 0.42 * age), face = (part) => K.place(part, neck[0] + 0.4, neck[1] + 1 + 1.5 * age, { scale: s, turn: head + (p.lean || 0) * 0.4 });
  const cloth = w.coat && group(f([[neck[0] - 3.4, neck[1] - 3.6], [neck[0] + 3.4, neck[1] - 3.2], [neck[0] + 4, neck[1] + 1], [neck[0] + 1.6, neck[1] + 5], [neck[0] - 3.2, neck[1] + 1.4]], linen));
  const body = group(face(a.back), arm(far, p.hands[0], K.shade(sleeve, 0.74)), !dress && [leg([3, 0], feet[0], false), leg([-3, 0], feet[1], true)], dress && feet.map(([u]) => f(P.ellipse(Math.max(-9, Math.min(p.sit ? 24 : 12, u)) + 3, floor - 0.6, 5, 1.8, 8), "#1f1712")), skirt, tails, trunk, shade, vest, dress?.sash && f(P.limb([[-7.4 * broad, waist - 1], [0, waist + 0.4], [7.2 * broad, waist - 1.4]], 3), dress.sash), wrap, cloth, K.place(group(f([[-18, -46], [16, -40], [20, 4], [-24, 8]], skin.half), f([[2, -40], [16, -40], [20, 4], [0, 6]], skin.base)), neck[0], neck[1], { scale: s }), cloth, face(a.head), arm(near, p.hands[1], sleeve, late || w.coat ? linen : null));
  return K.place(body, x, y - (Math.max(feet[0][1], feet[1][1]) + 2.4) * size * scale, { scale: scale * size, flip });
}

// A small white hand that has come through the broken pane: palm down, the fingers about to close.
function hand(x, y, { scale = 1, turn = 0, flip = false, tint = { mid: "#e4ebee", dark: "#9db0bd", light: "#ffffff", line: "#4d6170" } } = {}) {
  const finger = (pts, w) => group(l(pts, w + 1.8, tint.line, [1, 0.9]), l(pts, w, tint.mid, [1, 0.86]), l(pts.map(([a, b]) => [a, b - w * 0.22]), w * 0.3, tint.light));
  return K.place(group(finger([[14, 6], [23, 15], [32, 18]], 6.4), f([[-46, -7], [-12, -8], [6, -11], [20, -8], [25, 0], [20, 9], [6, 11], [-12, 7], [-46, 8]], tint.line), f([[-46, -6], [-12, -7], [6, -9.8], [19, -7], [23.6, 0], [19, 7.6], [6, 9.6], [-12, 5.8], [-46, 6.8]], tint.mid), f([[-46, 1], [-12, 0], [6, 2], [18, 3], [19, 7.6], [6, 9.6], [-12, 5.8], [-46, 6.8]], tint.dark),
    finger([[18, 4], [33, 7], [43, 14]], 5.6), finger([[20, 0], [38, 1], [50, 8]], 6), finger([[20, -4], [40, -6], [54, 1]], 6), finger([[17, -7], [36, -12], [49, -7]], 5.8), l([[-14, -7], [-13, 0], [-14, 6]], 1.2, tint.dark)), x, y, { scale, turn, flip });
}
// The child's face behind the glass. Whether she is there stays open, so it is a few pale planes and no more.
const glimpse = ({ x = 0, y = 0, scale = 1, flip = false, tint = "#8ea4b4", ground = "#34485a" } = {}) => { const t = (n) => mix(ground, tint, n); return K.place(group(f([[14, -120], [-14, -126], [-40, -106], [-50, -70], [-58, -20], [-30, 0], [40, -6], [56, -40], [46, -90], [34, -114]], t(0.14)), f([[34, -100], [37, -74], [30, -50], [17, -38], [2, -42], [-14, -58], [-18, -82], [-8, -106], [16, -112]], t(0.5)), f([[8, -104], [26, -104], [32, -92], [10, -92]], t(0.72)), f([[-8, -80], [4, -84], [10, -77], [0, -72]], ground), f([[21, -78], [28, -83], [34, -78], [28, -73]], ground), f([[10, -52], [18, -55], [26, -52], [18, -48]], t(0.2))), x, y, { scale, flip }); };

module.exports = { POSES, figure, hand, glimpse };
