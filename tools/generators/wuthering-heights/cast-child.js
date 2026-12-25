// Children of about six to thirteen, seen near: Catherine and Heathcliff at the Grange (Ch. 6, ¶7), and the child
// behind the glass (Ch. 3, ¶29). The people are those of cast.js. Here the skull is larger, the face below the
// eyes shorter, the cheeks and the chin rounder, the nose small and the neck thin.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { group } = K;
const { f, l } = require("./cast-room");

// much is 1 for a child of six and about 0.6 for one of twelve.
function rounder(part, much, skin = "#e9b998") {
  const EYE = -66, CHIN = -26, short = 1 - 0.24 * much, bump = (v, mid, wide) => Math.max(0, 1 - ((v - mid) / wide) ** 2);
  const pull = ([x, y], [cx, cy], r, kx, ky = kx) => { const w = bump(Math.hypot(x - cx, y - cy), 0, r); return [cx + (x - cx) * (1 + kx * w), cy + (y - cy) * (1 + ky * w)]; };
  const move = (p) => {
    let [x, y] = pull(pull(pull(p, [17, -41], 17, -0.42 * much, -0.2 * much), [-1.6, -66], 21, 0.2 * much), [27.4, -66], 15, 0.2 * much);
    const u = x - 6, wide = 1 + much * (0.13 * bump(y, -48, 24) + 0.12 * bump(y, CHIN, 11)) * bump(u, 0, 60);
    return [6 + u * wide, y <= EYE ? EYE + (y - EYE) * (1 + 0.05 * much) : y < CHIN ? EYE + (y - EYE) * short : y - (CHIN - EYE) * (1 - short)];
  };
  const lips = (s) => { const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]), [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; return a > -2 && b < 34 && c > -48 && d < -31 && s.tint; };
  return { lines: [], structures: part.structures.map((s) => ({ ...s, points: s.points.map(move), ...(lips(s) && { tint: C.mix(s.tint, skin, 0.42 * much) }) })) };
}
// The same words as bust() of cast.js, and much; only: "face" leaves out the hair behind it, neck and breast.
function child(who, { x = 0, y = 0, scale = 1, flip = false, turn = 0, head = 0, much = 1, only, ...o } = {}) {
  const skin = C.SKIN[C.LOOKS[who].skin].base, a = C.layers(who, { ...o, change: { age: 1, noseSize: 0.66, ...o.change } }), nod = (part) => K.place(part, 0, 9 * much, { turn: head });
  return K.place(group(only !== "face" && nod(rounder(a.back, much)), only !== "face" && rounder(a.body, much), nod(rounder(a.head, much, skin))), x, y, { scale, flip, turn });
}
// Hareton at two (June 1778 to the summer of 1780, Ch. 8, ¶1; Ch. 9, ¶8), in a frock, about half as long as a man of
// person() in cast-room.js. at is where the neck stands; the head is up and the feet are down before the turn.
function toddler({ at = [0, 0], scale = 1, turn = 0, flip = false, head = 0, arms = [[13, 8], [-13, 8]], legs = [[6, 36], [-5, 36]], hem = [12, 26, -12, 26], tint = "#a8503c", asleep = false } = {}) {
  const a = C.layers("hareton-earnshaw", { state: "child", change: { mouth: asleep ? "soft" : "bared", brow: asleep ? "even" : "worn", noseSize: 0.6, dirt: false, ...(asleep && { lid: 1 }) } }), skin = C.SKIN[C.LOOKS["hareton-earnshaw"].skin], s = 0.235;
  const skull = (part) => K.place(rounder(part, 1, skin.base), -9 * s, 32 * s, { scale: s, turn: head }), limb = (from, to, w, t) => f(P.limb([from, [(from[0] + to[0]) / 2 + 1, (from[1] + to[1]) / 2 + 1], to], [w, w * 0.92, w * 0.8], { cap: true }), t);
  const [ax, ay, bx, by] = hem, dark = C.mix(tint, "#1d0a05", 0.42), light = C.mix(tint, "#ffe3ae", 0.34);
  return K.place(group(skull(a.back), limb([5, 4], arms[0], 5, skin.half), limb([4, 24], legs[0], 5.4, skin.half), limb([-4, 24], legs[1], 5.4, skin.base), f([[-5, -1], [5, -1], [8, 6], [ax, ay], [(ax + bx) / 2, (ay + by) / 2 + 2], [bx, by], [-8, 6]], tint), f([[-5, -1], [-1, -1], [-3, 8], [(ax + 3 * bx) / 4, by + 1], [bx, by], [-8, 6]], dark), l([[-7, 9], [7, 9]], 2, light), l([[ax, ay - 1], [(ax + bx) / 2, (ay + by) / 2 + 1], [bx, by - 1]], 2, light),
    limb([-5, 4], arms[1], 5, skin.base), f(P.limb([[-5, 2], [-5 + (arms[1][0] + 5) * 0.42, 2 + (arms[1][1] - 2) * 0.42]], [7.4, 7], { cap: true }), light), skull(a.head)), at[0], at[1], { scale, turn, flip });
}
module.exports = { child, rounder, toddler };
