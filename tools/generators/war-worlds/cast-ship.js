// HMS Thunder Child as a solid. One unit is one foot, y 0 is the water, and she looks to +x.
//
// So low that she looks half sunk (u0018 ¶14); a bulk "like the blade of a plough" (¶23); "big iron upperworks" and twin
// funnels (¶24); guns that sound one after the other (¶29); ventilators that spout fire (¶30). The shape under it is that of
// the only real ship of her kind, HMS Polyphemus of 1881: 240 feet long, a turtle back almost awash, a light flying deck on
// stanchions above it, a cast ram under the water, twin screws. She had one funnel and no such upperworks. Wells made her heavier,
// and so does this drawing.
// Open in the book, and chosen here: her colour (black), her guns (two in turrets, eight along the side), her masts (two).
"use strict";

const { add, curve, solid, lerp } = require("./sculpt");
const { times } = require("../../kit/shapes");
const { between } = require("./cast-machines");

// Half her breadth, the height of her side and the depth of her keel, from the stern (0) to the stem (1).
const beam = between([2, 8.5, 14, 17.5, 19, 19.6, 19.8, 19.6, 18.6, 16.4, 12.6, 7.4, 1.2]), side = between([9, 8, 7, 6.2, 5.8, 5.6, 5.6, 5.8, 6.4, 7.6, 9.6, 12.2, 14.5]), keel = between([5, 12, 17, 19.6, 20, 20, 20, 20, 20, 19.8, 19, 17.4, 13]);
function ram() {
  const s = solid(), X = (t) => -118 + 234 * t;
  // The hull: full under water, drawn in above it, and rounded over to the turtle back.
  s.loft(times(45, (i) => { const t = i / 44, b = beam(t), h = side(t), k = keel(t), x = X(t) + (t > 0.94 ? (t - 0.94) * 20 : 0); return times(28, (q) => { const a = (Math.PI * 2 * q) / 28 + Math.PI / 2, c = Math.cos(a), d = Math.sin(a), sharp = 0.75 + 0.25 * Math.min(1, Math.abs(t - 1) * 5); return [x + (d > 0 ? 0 : (t > 0.9 ? (t - 0.9) * -30 * d * d : 0)), d > 0 ? h * d ** 0.55 : -k * Math.abs(d) ** 0.8, c * b * (d > 0 ? Math.abs(c) ** (sharp - 1 + 0.0001) * (0.93 - 0.1 * d) : 1)]; }); }), "iron");
  // The ram: a blunt cast tooth twelve feet long, under water.
  s.loft([[104, 6.2, 5.6], [112, 5.4, 4.6], [119, 4, 3.4], [125, 2.7, 2.4], [129.5, 2, 1.9], [131.4, 0.9, 0.9]].map(([x, h, w]) => times(14, (q) => { const a = (Math.PI * 2 * q) / 14; return [x, -11.5 + Math.sin(a) * h, Math.cos(a) * w]; })), "iron");
  for (const z of [-9.4, 9.4]) { s.tube([[-84, -13, z * 0.8], [-112, -12.4, z]], [1.4, 1], "iron", { round: 8 }); for (const a of [0.3, 1.87, 3.44, 5.01]) { const c = Math.cos(a), d = Math.sin(a); s.sheet([[[-113, -12.4 + c * 1, z + d], [-111.6, -12.4 + c, z + d]], [[-114, -12.4 + c * 4 - d * 1.8, z + d * 4 + c * 1.8], [-110.8, -12.4 + c * 4 + d * 1.8, z + d * 4 - c * 1.8]], [[-113, -12.4 + c * 7, z + d * 7], [-112, -12.4 + c * 7, z + d * 7]]], "bronze"); } }
  s.sheet([[[-113, 1, 0], [-124, 1, 0]], [[-113, -8, 0], [-125, -8, 0]], [[-111, -16, 0], [-122, -15, 0]]], "iron");
  // Upperworks: an iron house with sloping sides, and a turret at either end of it.
  const house = (x0, x1, y0, y1, w0, w1, stuff) => s.loft([[x0, 0.72], [x0 + 5, 1], [(x0 + x1) / 2, 1], [x1 - 6, 1], [x1, 0.66]].map(([x, k]) => [[y0, 1, w0], [(y0 + y1) / 2, 1, (w0 + w1) / 2], [y1 - 0.8, 1, w1], [y1, 0.95, w1], [y1, 0, w1], [y1, -0.95, w1], [y1 - 0.8, -1, w1], [(y0 + y1) / 2, -1, (w0 + w1) / 2], [y0, -1, w0]].map(([y, z, w]) => [x, y, z * w * k])), stuff);
  house(-64, 58, 4, 16.5, 15.5, 12.5, "upper"); house(-34, 46, 16, 25, 9.6, 8.6, "upper");
  for (const [x, r] of [[72, 9.6], [-76, 9]]) { s.lathe([x, 5, 0], [x, 17, 0], [[0, r + 1], [1.4, r], [7, r * 0.94], [8.2, r * 0.8], [8.8, 0.3]], "upper", { round: 24 }); for (const z of [-2.2, 2.2]) s.tube([[x + Math.sign(x) * r * 0.7, 10, z], [x + Math.sign(x) * (r + 13), 10.8, z]], [1.05, 0.8, 0.62, 0.7], "gun", { round: 9 }); }
  // Guns along the side in their casemates.
  for (const z of [-1, 1]) for (const x of [-46, -20, 8, 34]) { s.ball([x, 10.6, z * 13.6], [3.8, 3.4, 2.4], "upper", { n: 8, m: 12 }); s.tube([[x, 10.8, z * 15], [x + 3.4, 11.3, z * 23]], [0.8, 0.55], "gun", { round: 8 }); }
  // Conning tower, bridge and chart house.
  s.lathe([42, 22, 0], [42, 37, 0], [[0, 6.6], [7.6, 6.2], [8.2, 7.4], [9.4, 7.4], [9.6, 5], [13.4, 4.8], [14.4, 0.3]], "upper", { round: 20 }); s.block([38, 30, 0], [9, 0.9, 34], "deck"); for (const z of [-1, 1]) s.block([38, 32, z * 16.8], [9, 3.4, 0.4], "upper");
  // The flying deck, on stanchions over the turtle back.
  s.block([-6, 26, 0], [96, 0.9, 25], "deck"); for (const z of [-11.6, 11.6]) for (let x = -52; x < 44; x += 9.4) s.tube([[x, 15, z], [x, 26, z]], 0.32, "upper", { round: 5 });
  // Two funnels, raked a little, with a band and a cap.
  for (const x of [17, -13]) s.lathe([x, 20, 0], [x - 2.6, 63, 0], [[0, 7.2], [6, 6.6], [7, 5.7], [29, 5.5], [29.4, 6.1], [31.4, 6.1], [31.8, 5.5], [40.6, 5.5], [41, 6.4], [42.6, 6.4], [42.7, 5.3], [40.5, 5]], "funnel", { round: 22 });
  // Ventilators, cowled like the thing that she attacks.
  for (const [x, z, h] of [[29, 7, 34], [29, -7, 34], [3, 8, 35], [3, -8, 35], [-28, 7, 33], [-28, -7, 33], [-42, 6, 31]]) { s.tube(curve([[x, 24, z], [x, h - 4, z], [x + 0.6, h - 1, z], [x + 4, h, z]], 6), between([1.4, 1.4, 1.8, 2.9]), "upper", { round: 10 }); s.ball([x + 3.9, h, z], [0.4, 2.3, 2.3], "dark", { n: 6, m: 10 }); }
  // Boats in their davits.
  for (const z of [-1, 1]) for (const x of [-30, -6]) s.loft(times(9, (i) => { const t = i / 8, w = Math.sin(Math.PI * (0.06 + 0.88 * t)) ** 0.7; return times(10, (q) => { const a = Math.PI + (Math.PI * q) / 9; return [x - 11 + 22 * t, 28.6 + (Math.sin(a) + 0.9) * 2.6 * w - 0.6 + Math.abs(t - 0.5) * 2, z * 14.6 + Math.cos(a) * 2.7 * w]; }); }), "boat");
  // Masts, each with a top for a small gun.
  const mast = (x, h, top) => { s.tube([[x, 20, 0], [x - 1.4, h, 0]], [1.3, 1, 0.4], "upper", { round: 8 }); s.lathe([x - 0.6, top, 0], [x - 0.7, top + 6, 0], [[0, 1.6], [2, 4.2], [2.2, 4.4], [5.2, 4.4], [5.3, 3.8]], "upper", { round: 14 }); s.tube([[x - 1, top + 17, -15], [x - 1, top + 17, 15]], [0.2, 0.5, 0.2], "upper", { round: 6 }); };
  mast(30, 112, 62); mast(-50, 88, 50);
  // What a rope or a flame can be tied to.
  s.marks = { stem: [116, 14, 0], ram: [131, -11.5, 0], stern: [-118, 8, 0], funnels: [[14.4, 63, 0], [-15.6, 63, 0]], masts: [[28.6, 112, 0], [-51.4, 88, 0]], tops: [[29.3, 66, 0], [-50.7, 54, 0]], waist: [2, 16, 14], vents: [[33, 34, 7], [7, 35, 8], [-24, 33, 7]], ensign: [-116, 9, 0] };
  return s;
}

module.exports = { ram };
