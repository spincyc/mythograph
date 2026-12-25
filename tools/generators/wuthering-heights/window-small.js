// What the small people in the panes do with their hands. person() of cast-room.js ends an arm in a ball, which is
// enough across a room; on a sheet about hands each one needs a wrist, a thumb and fingers that hold, point or reach.
//
//   figure(who, { ...what person() takes }, [far, near])    a hand is { does, aim, side, size }
//   long: 1.12 draws the head out, for a grown face
//
// does: "open" reaches, "point" draws or shows, "over" closes over a bar, "rest" hangs, "pinch" holds something thin.
// aim is the way of the hand in degrees (0 is forward, -90 is up); without it the hand follows the arm.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { person, POSES, joint, f, l, lerp } = require("./cast-room");
const { group, dist } = K;
const { mix } = C;

// The wrist is at 0, 0, the fingers go to the right and the thumb is above: palm, fingers, thumb.
const PALM = [[-1.4, -2.1], [2.4, -3.1], [6.2, -3.6], [7.4, -1.2], [7.2, 1.8], [5.8, 3.7], [2, 3], [-1.4, 2.1]];
const DOES = {
  open: [PALM, [[[5.4, 2.7], [8.8, 5], [11.4, 7]], [[6.4, 1.1], [11, 2.4], [14.8, 3.6]], [[6.4, -0.8], [11.6, -1.2], [15.8, -1]], [[5.6, -2.5], [10.2, -4.4], [14, -5.4]]], [[1.4, -2.2], [4.2, -5.8], [7, -9]]],
  point: [PALM, [[[4.6, 3], [7.4, 4.2], [5.2, 5]], [[5.6, 1.4], [9, 2.4], [6.4, 3.4]], [[6, -0.4], [9.8, 0.3], [7, 1.6]], [[5.4, -2.3], [10.8, -2.8], [16.4, -2.6]]], [[1.6, -2.2], [5, -4.4], [8.6, -4]]],
  rest: [PALM, [[[5, 2.4], [8, 3.6], [10, 5.2]], [[5.8, 0.9], [9.6, 1.9], [12, 3.8]], [[6, -0.8], [10.4, -0.4], [13, 1.4]], [[5.4, -2.4], [9.6, -2.6], [12.4, -1.2]]], [[1.4, -2.1], [4.6, -4.8], [8.2, -5]]],
  pinch: [PALM, [[[4.8, 2.8], [7.6, 3.4], [7.2, 5.4]], [[5.6, 1.2], [9.2, 1.2], [9.4, 3.6]], [[6, -0.6], [10, -1.2], [11, 1.2]], [[5.4, -2.4], [9.6, -4.2], [11.8, -2]]], [[1.4, -2.2], [4.4, -6], [8.8, -6.2]]],
  over: [[[-3, -2], [0, -4.6], [7, -4.8], [7.6, 0.6], [0, 1.6], [-3, 1.8]], [[[0.4, -3.4], [0, 0.6], [1, 4.4]], [[2.9, -4.2], [2.6, 0.8], [3.3, 5.2]], [[5.3, -4.2], [5.2, 0.8], [5.6, 5.1]], [[7.7, -3.6], [7.8, 0.6], [7.8, 4.2]]], [[-1, 1.6], [2.4, 3.6], [6, 2.8]]],
};
function hand(does, skin, { side = 1, size = 1 } = {}) {
  const [palm, fingers, thumb] = DOES[does], dark = mix(skin, "#3b130a", 0.46), light = mix(skin, "#fff4e2", 0.24), flip = ([x, y]) => [x * size, y * side * size];
  const limb = (p, w, t) => f(P.limb([...p].reverse().map(flip), [...w].reverse().map((v) => v * size), { cap: true }), t), over = does === "over";
  const one = (p, w, t = skin) => group(limb(p, w.map((v) => v + 1.3), dark), limb(p, w, t)), first = over && one(thumb, [3, 2.8, 2.2], mix(skin, dark, 0.4));
  return group(first, f(palm.map(flip), over ? mix(skin, dark, 0.25) : skin), !over && f([palm[1], palm[2], palm[3], lerp(palm[3], palm[7], 0.5)].map(flip), light), fingers.map((p, i) => one(p, i ? [2.9, 2.6, 1.9] : [2.5, 2.2, 1.6], i > 1 ? light : skin)), !over && one(thumb, [3.2, 2.8, 2.1], light));
}
// The same figure with a sleeve that narrows to a wrist, and with such a hand at the end of it.
function figure(who, o, hands) {
  const part = person(who, o), k = { ...C.LOOKS[who], ...(o.state && C.STATES[who][o.state]), ...o.change }, w = k.wear, age = k.age || 0, wide = 1 - 0.2 * age, arm = o.arm || 17 * (1 - 0.32 * age);
  const p = { ...POSES[o.pose || "stand"], ...o }, { hip, neck } = p, long = dist(hip, neck), u = [(neck[0] - hip[0]) / long, (neck[1] - hip[1]) / long], v = [-u[1], u[0]], broad = (w.coat?.w || (w.gown ? 0.86 : 1.02)) * (1 - 0.14 * age);
  const on = (up, out) => [hip[0] + u[0] * up * long + v[0] * out, hip[1] + u[1] * up * long + v[1] * out], bends = o.elbows || [1, 1], from = [on(0.86, 8.4 * broad), on(0.86, -8.6 * broad)];
  const n = w.gown || (w.shirt && !w.cloak && !w.shawl) ? 3 : 4, start = C.layers(who, { state: o.state, change: o.change }).back.structures.length, all = part.structures, old = [all.slice(start, start + n), all.slice(-n)];
  const fresh = old.map((was, i) => {
    if (was.at(-1).points.length !== 8) throw Error(`${who}: the arms are not where window-small.js looks for them`);
    const h = hands[i], [e, to] = joint(from[i], p.hands[i], arm, arm * 0.94, bends[i]), skin = was.at(-1).tint, sleeve = was[0].tint, end = lerp(e, to, 0.84), aim = h.aim ?? (Math.atan2(to[1] - e[1], to[0] - e[0]) * 180) / Math.PI;
    const drawn = group(f(P.limb([lerp(e, to, 0.7), to], [4.8 * wide, 3.9 * wide], { cap: true }), mix(skin, "#3b130a", 0.16)), h.first && K.place(h.first, to[0], to[1]), f(P.limb([from[i], e, end], [10.4 * wide, 8.4 * wide, 5.6 * wide], { cap: true }), sleeve), l([lerp(from[i], e, 0.1), e, lerp(e, to, 0.74)], 1.7, was[1].tint),
      l([[end[0] - (to[1] - e[1]) / arm * 3.4 * wide, end[1] + (to[0] - e[0]) / arm * 3.4 * wide], [end[0] + (to[1] - e[1]) / arm * 3.4 * wide, end[1] - (to[0] - e[0]) / arm * 3.4 * wide]], 2.2, n > 3 ? was[2].tint : mix(sleeve, was[1].tint, 0.7)), K.place(hand(h.does, skin, { side: h.side, size: (h.size || 1) * (0.94 - 0.1 * age) }), to[0], to[1], { turn: aim }));
    return K.place(drawn, o.at[0], o.at[1], { scale: o.scale, flip: o.flip, turn: o.turn }).structures;
  });
  // A grown man’s face is longer than a boy’s: the head is drawn out along its own axis, from the neck up.
  const heads = C.layers(who, { state: o.state, change: o.change }).head.structures.length, axis = K.rad((o.head || 0) + (p.tilt || 0)), way = [Math.sin(axis), -Math.cos(axis)], root = on(0.88, 0.8);
  const base = K.place(f([root, way.map((c, i) => root[i] + c), root], "#000000"), o.at[0], o.at[1], { scale: o.scale, flip: o.flip, turn: o.turn }).structures[0].points, one = dist(base[0], base[1]), up = [(base[1][0] - base[0][0]) / one, (base[1][1] - base[0][1]) / one];
  const drawn = (s) => (o.long ? { ...s, points: s.points.map(([x, y]) => { const d = ((x - base[0][0]) * up[0] + (y - base[0][1]) * up[1]) * (o.long - 1); return [x + up[0] * d, y + up[1] * d]; }) } : s), rest = all.slice(start + n, -n);
  return { lines: part.lines || [], structures: [...all.slice(0, start).map(drawn), ...fresh[0], ...rest.slice(0, -heads), ...rest.slice(-heads).map(drawn), ...fresh[1]] };
}
// A clay pipe: a thin white stem from the mouth to a bowl that glows.
const pipe = ([x, y], [u, v]) => group(l([[x, y], [lerp([x, y], [u, v], 0.5)[0], lerp([x, y], [u, v], 0.5)[1] + 0.8], [u, v + 5]], 2.3, "#fff6e6"), f([[u - 1.6, v - 4.6], [u + 7, v - 5.4], [u + 5.8, v + 4], [u + 2.6, v + 7.4], [u - 1.4, v + 6]], "#fff6e6"), f([[u + 3.6, v - 5], [u + 7, v - 5.4], [u + 5.8, v + 4], [u + 2.6, v + 7.4]], "#cfa98a"), f([[u - 1, v - 4.8], [u + 6.4, v - 5.4], [u + 5.4, v - 7.6], [u + 1, v - 7.4]], "#e2541f"), l([[u + 3, v - 9], [u - 1, v - 22], [u + 6, v - 36], [u, v - 54]], 3, "#e9c6a8", [1, 0.2]));
// A lady’s shoe that points to the left, with its heel and buckle, under the snow it has come through.
const shoe = (x, y) => group(f([[x + 4, y - 9], [x + 11, y - 9.6], [x + 12.4, y - 4], [x + 12, y], [x + 8.4, y], [x + 7.6, y - 3], [x, y - 0.6], [x - 9, y], [x - 11, y - 2.4], [x - 5, y - 5.6], [x + 1, y - 6]], "#1a1210"), l([[x - 9.6, y - 1.2], [x, y - 1.8], [x + 7, y - 4]], 1.2, "#7a4a3a"), f([[x - 11.4, y - 2.4], [x - 9, y - 6], [x - 4, y - 7.8], [x + 1.6, y - 8.4], [x + 3, y - 6], [x - 2, y - 5], [x - 6, y - 3.6]], "#ffffff"));
module.exports = { figure, hand, pipe, shoe };
