// The people of cast.js in the rooms of the farmhouse. Heads are larger here than in life, so that a face
// can still be known from across a room, and every joint can be placed: somebody lies on the floor, falls,
// climbs down a tree or sits dead in a chair.
//
//   person("joseph", { state, pose, at: [x, y], scale, flip, head, fire })    116 units high at scale 1, feet on `at`
//
// A pose gives the joints of somebody who looks right, with the floor at y = 0: hip, neck, and the feet and
// hands with the farther one first. knees and elbows say which way they bend (1 or -1).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group, dist } = K;
const { mix } = C;
const f = (points, tint, curved = false) => P.facet(points, tint, curved);
const l = (points, w, tint, press = [1, 1]) => P.pen(points, w, { tint, press });
const lerp = ([a, b], [c, d], t) => [a + (c - a) * t, b + (d - b) * t];

const POSES = {
  stand: { hip: [0, -44], neck: [1, -78], feet: [[7, 0], [-5, 0]], hands: [[13, -44], [-10, -43]] },
  hold: { hip: [0, -44], neck: [2, -78], feet: [[7, 0], [-5, 0]], hands: [[24, -62], [21, -57]] },
  sit: { hip: [-6, -25], neck: [-5, -60], feet: [[22, 0], [16, 0]], hands: [[13, -32], [10, -29]], sit: true },
};
// Where an elbow or a knee is, between a shoulder and a hand or a hip and a foot.
function joint(a, b, one, two, way) {
  const far = dist(a, b) || 1, d = Math.min(far, one + two - 0.1), k = (one * one - two * two + d * d) / (2 * d), h = Math.sqrt(Math.max(0, one * one - k * k)), u = [(b[0] - a[0]) / far, (b[1] - a[1]) / far];
  return [[a[0] + u[0] * k - u[1] * h * way, a[1] + u[1] * k + u[0] * h * way], [a[0] + u[0] * d, a[1] + u[1] * d]];
}
// Everybody near the hearth is dark with a warm edge, and whoever stands in the snow light is cold.
const tinted = (part, to, much) => (much ? { lines: [], structures: part.structures.map((s) => (s.tint ? { ...s, tint: mix(s.tint, to, much) } : s)) } : part);

const LATE = ["high"]; // the collars of 1797 to 1802
function person(who, { state, pose = "stand", at = [0, 0], scale = 1, flip = false, turn = 0, head = 0, big = 0.27, change, shade, dim = 0, face = dim * 0.5, rim, bare = false, hold, ...more } = {}) {
  const k = { ...C.LOOKS[who], ...(state && C.STATES[who][state]), ...change }, w = k.wear, age = k.age || 0, skin = C.SKIN[k.skin], p = { ...POSES[pose], ...more };
  const gown = w.gown, over = w.cloak || w.shawl, shirt = w.shirt && !gown && !over, cloth = gown || w.coat || w.greatcoat || w.shirt || w.cloak, late = LATE.includes(w.coat?.collar) || gown?.neck === "high";
  const tone = (t) => ({ dark: mix(t, "#0c0808", 0.38), mid: t, light: mix(t, "#ffe9cf", 0.26) }), c = tone(shirt ? "#e2d8c3" : cloth.tint), o = over && tone(over.tint), sleeve = o && w.cloak ? o : c;
  const { hip, neck, feet, hands } = p, long = dist(hip, neck) || 1, u = [(neck[0] - hip[0]) / long, (neck[1] - hip[1]) / long], v = [-u[1], u[0]]; // up the back, and towards the front
  const on = (up, out) => [hip[0] + u[0] * up * long + v[0] * out, hip[1] + u[1] * up * long + v[1] * out];
  const broad = (w.coat?.w || (gown ? 0.86 : 1.02)) * (1 - 0.14 * age), leg = p.leg || 22.6 * (1 - 0.34 * age), arm = p.arm || 17 * (1 - 0.32 * age), wide = 1 - 0.2 * age;
  const drawArm = (from, to, t, way) => { const [e, h] = joint(from, to, arm, arm * 0.94, way); return group(f(P.limb([from, e, lerp(e, h, 0.94)], [10.4 * wide, 8.6 * wide, 6.6 * wide], { cap: true }), t.mid), l([lerp(from, e, 0.1), e, lerp(e, h, 0.8)], 1.7, t.light), !gown && !shirt && f(P.limb([lerp(e, h, 0.86), h], [7, 7]), "#e6dcc8"), f(P.ellipse(h[0] + (h[0] - e[0]) * 0.12, h[1] + (h[1] - e[1]) * 0.12, 4 * wide, 3.7 * wide, 8), skin.base)); };
  const drawLeg = (a, to, near, way) => { const [n, b] = joint(a, to, leg, leg * 1.02, way), hose = late ? "#6f6552" : shirt ? "#7d6a50" : mix(cloth.tint, "#d8c8a4", 0.45), shin = late || shirt ? "#231a14" : "#cfc4ae", s = (t) => (near ? t : K.shade(t, 0.74)), d = dist(n, b) || 1, q = [(b[0] - n[0]) / d, (b[1] - n[1]) / d], r = [q[1], -q[0]], flat = b[1] > -4 && q[1] > 0.5, s2 = (a1, b1) => flat ? [b[0] + b1, b[1] + a1] : [b[0] + q[0] * a1 + r[0] * b1, b[1] + q[1] * a1 + r[1] * b1]; return group(f(P.limb([a, n], [12 * wide, 9.4 * wide], { cap: true }), s(hose)), f(P.limb([lerp(a, n, 0.93), lerp(n, b, 0.4), b], [9.4 * wide, 8.6 * wide, 6 * wide]), s(shin)), f([s2(-4, -3.4), s2(-4, 3), s2(-0.6, 9), s2(2.4, 9.4), s2(2.4, -4)], s("#140f0c"))); };
  const [kf, kn] = p.knees || [-1, -1], [ef, en] = p.elbows || [1, 1];
  const shoulder = [on(0.86, -8.6 * broad), on(0.86, 8.4 * broad)];
  const legs = !gown && group(drawLeg(on(0, 3), feet[0], false, kf), drawLeg(on(0, -3), feet[1], true, kn));
  // A gown falls from the waist to the feet; p.hem gives its outline where somebody sits, lies or climbs.
  const wst = late ? 0.62 : 0.14, floor = Math.max(feet[0][1], feet[1][1]), hem = p.hem || (p.sit ? [on(0, 9), [feet[0][0] - 1, hip[1] - 6], [feet[0][0] + 6, hip[1]], [feet[0][0] + 8, floor + 1], [feet[1][0] - 14, floor + 1], on(-0.1, -12)] : [on(0, 11), [feet[0][0] + 12, floor + 1], [feet[1][0] - 14, floor + 1], on(0, -12)]);
  const skirt = gown && group(feet.map(([a, b]) => f(P.ellipse(a + 4, b + 0.4, 6, 2.4, 8), "#1b1310")), f([on(wst, -8 * broad), on(wst, 7.6 * broad), ...hem], c.mid), f([on(wst, -8 * broad), on(wst, -1), lerp(hem.at(-1), hem[0], 0.36), lerp(hem.at(-2), hem.at(-3), 0.3), hem.at(-2), hem.at(-1)], c.dark), l([on(wst - 0.06, 2), lerp(hem.at(-1), hem[0], 0.7), lerp(hem.at(-2), hem.at(-3), 0.74)], 1.6, c.light, [0.3, 1]), who === "nelly-dean" && !bare && f([on(wst, 0), on(wst, 7.6 * broad), hem[0], ...(p.sit ? [lerp(hem[0], hem[1], 0.9), lerp(hem[1], hem[3] || hem[2], 0.5)] : [lerp(hem[0], hem[1], 0.8)]), lerp(hem.at(-1), hem.at(-3), 0.5)], "#d9d0bb"));
  const tails = (w.coat || w.greatcoat) && !p.sit && !p.short && f([on(0.2, -8.4 * broad), on(0.2, 7 * broad), [hip[0] + 8 + (feet[0][0] - hip[0]) * 0.3, lerp(hip, feet[0], w.greatcoat ? 0.72 : 0.56)[1]], [hip[0] - 14 + (feet[1][0] - hip[0]) * 0.4, lerp(hip, feet[1], w.greatcoat ? 0.78 : 0.62)[1]]], c.dark);
  const trunk = group(f([on(1, -3), shoulder[0], on(0.5, -9.6 * broad), on(-0.02, -8.6 * broad), on(-0.02, 8 * broad), on(0.5, 9.4 * broad), shoulder[1], on(1, 3)], c.mid), f([on(1, -3), shoulder[0], on(0.5, -9.6 * broad), on(-0.02, -8.6 * broad), on(-0.02, -1), on(0.66, -1)], c.dark), !gown && f([on(1, 1), on(0.92, 6), on(0.06, 6), on(0.02, 1)], w.coat?.vest || w.shirt?.vest || "#6d5a40"), gown?.sash && f(P.limb([on(wst, -8.4 * broad), on(wst, 8 * broad)], 4.4), gown.sash), gown?.neck === "kerchief" && f([on(1.02, -4), on(1.02, 4), on(0.8, 9 * broad), on(0.46, 4), on(0.74, -7)], "#e8dfcb"));
  const wrap = o && f([on(1.02, -4), on(0.9, -11 * broad), on(0.3, -13 * broad), ...(w.cloak ? [on(-0.3, -12), on(-0.3, 10)] : [on(0.1, -4), on(0.3, 6)]), on(0.5, 11 * broad), on(0.9, 9.6 * broad), on(1.02, 4)], o.mid), fur = w.cloak?.fur && f(P.limb([on(1.02, -5), on(0.94, 0), on(1.0, 6)], [6, 7, 6]), w.cloak.fur);
  const s = big * (1 + 0.42 * age) * (1 - 0.36 * age), set = K.rad(p.tilt ?? 0), a = C.layers(who, { state, change }), skull = (part) => K.place(part, ...on(0.88, 0.8), { scale: s, turn: head + (set * 180) / Math.PI });
  const collar = (w.coat || w.greatcoat) && f([on(1.07, -4.6), on(1.07, 4.4), on(0.98, 5.6), on(0.84, 2.4), on(0.98, -5)], "#e6dcc8");
  const nape = K.place(group(f([[-18, -50], [16, -44], [22, 8], [-26, 10]], skin.half), f([[2, -44], [16, -44], [22, 8], [0, 10]], skin.base)), ...on(0.9, 0.4), { scale: s, turn: head * 0.4 + (set * 180) / Math.PI });
  const dark = (part, much = dim) => tinted(part, shade || "#160a06", much);
  const edge = rim && l(rim.side < 0 ? [on(0.9, -8.8 * broad), on(0.5, -9.4 * broad), on(0, -8.6 * broad)] : [on(0.9, 8.6 * broad), on(0.5, 9.4 * broad), on(0, 8.4 * broad)], 2.2, rim.tint, [0.4, 0.4]);
  const body = group(dark(skull(a.back), face), dark(drawArm(shoulder[1], hands[0], { ...sleeve, mid: K.shade(sleeve.mid, 0.78) }, ef)), dark(group(p.sit ? null : legs, p.sit ? legs : null, skirt, tails, trunk, wrap)), edge, dark(group(nape, collar, fur), face), hold, dark(skull(a.head), face), dark(drawArm(shoulder[0], hands[1], sleeve, en)));
  return K.place(body, at[0], at[1], { scale, flip, turn });
}

module.exports = { POSES, person, tinted, joint, f, l, lerp };
