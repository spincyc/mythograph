// Crown of Shadows, on the right and in the cellars: the servant has the Forest, and it sickens with him.
// Pages: Crown of Shadows, Ch. 12, 35, 37, 39 and 40.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const W = require("./forest-wood");
const B = require("./forest-beasts");
const { low } = require("./forest-keep");
const { f, flat, l, many, group, times, dice, glow, ROT } = W;

// He sells his master with a drop of blood on a cold table. The flames are black and light nothing.
function table() {
  return low(C.person("amoril", { x: 562, y: 762, scale: 0.74, light: "moon", from: [1, -0.6], chest: [9, -78], head: 18, hands: [[36, -44], [24, -56]], open: [1, 0], hold: { near: ["knife", 80] }, fine: true }), l([[588, 731], [590, 737], [604, 738], [611, 741], [612, 750]], 2.6, "#4d8fe8", [1, 0.4]));
}
// Long after: a man who has been the Hunter among what is left of his books.
function pages() {
  return low(C.person("damien-vryce", { state: "bearded", x: 796, y: 761, scale: 0.66, light: "lamp", from: [1, -0.1], hold: { far: "lantern" }, hands: [[18, -56], [-6, -46]], head: 8 }), C.person("gerald-tarrant", { state: "mortal", x: 838, y: 761, scale: 0.68, flip: true, pose: "kneel", light: "lamp", from: [1, -0.3], hands: [[20, -30], [14, -26]], head: 26 }), flat([[818, 742], [826, 738], [830, 744], [822, 748]], "#f1e6cc"));
}
const moonshaft = () => W.beam([[902, 330], [946, 330]], [[872, 556], [968, 556]]);
// On the wall of the court by moonlight, with the beasts to either side. She has his wrist, and the knife is no longer his.
function wall() {
  const y = 555, he = C.layers("amoril", { state: "fallen", x: 902, y, scale: 0.88, light: "moon", from: [0.2, -1], hands: [[24, -84], [40, -78]], feet: [[13, -4], [-11, -4]], hold: { near: ["knife", 64] }, head: 2, fine: true });
  return group(B.beast({ x: 872, y, s: 0.46, pose: "sit", fur: "foul", flip: true }), B.beast({ x: 972, y, s: 0.46, pose: "sit", fur: "foul" }),
    he.far, he.body, C.person("narilka-lessing", { x: 930, y, scale: 0.86, light: "moon", from: [0.4, -1], hip: [-3, -51], chest: [7, -78], hands: [[13, -86], [6, -84]], feet: [[12, -4], [-11, -4]], head: 24, fine: true }), he.near);
}
// Below it stands the man with the Hunter's face, and gives an order.
function order() {
  const y = 670, men = (x, scale, own) => C.person("soldier", { x, y: y + 3, scale, flip: true, light: "lamp", from: [1, -0.4], fine: false, ...own });
  return group(W.halo(1086, 622, 66, "#a86a35"), men(1116, 0.88, { hold: { near: ["spear", 4, 108] }, hands: [[12, -50], [14, -56]] }), men(1086, 0.9, { hold: { near: "lantern" }, hands: [[12, -52], [20, -58]] }),
    C.person("andrys-tarrant", { state: "armed", x: 1036, y, scale: 1.06, flip: true, light: "moon", from: [0.8, -0.8], hands: [[31, -96], [2, -50]], open: [1, 0], head: -14, hold: { near: ["short", 160, 46] }, fine: true }));
}
// She holds up the disk that stopped him once, and he laughs. The Hunter gives her this disk on the tour before, where
// nobody stands before her, so he is a part of his own.
const lamp = () => W.halo(1306, 622, 88, "#b87a34", 4);
// He is hardly a man any more: bent, in rags, with pits where his eyes were.
function laughs() {
  const y = 682, him = { x: 1246, y, scale: 1.06, light: "lamp", from: [1, -0.3], hands: [[33, -58], [4, -40]], open: [1, 1], chest: [9, -77], head: 6, fine: true }, wreck = { ...C.LOOKS.amoril, ...C.STATES.amoril.fallen, top: "#8f8a78", hose: "#77725f", tail: 0.62, boot: null }, [ex, ey] = C.spots(wreck, him).eye;
  return group(C.person(wreck, him), f(P.ellipse(ex + 0.4, ey, 2.5, 2, 9), "#1a0f10"));
}
function token() {
  const y = 682, [hx, hy] = [1291, 590];
  return group(C.person("narilka-lessing", { x: 1318, y, scale: 1.08, flip: true, light: "lamp", from: [0.9, -0.1], hold: { far: "lantern" }, hands: [[16, -48], [28, -90]], head: -4, feet: [[7, -4], [-9, -4]], fine: true }),
    l([[hx - 1, hy - 3], [hx - 4, hy + 8], [hx - 2, hy + 18]], 1.4, "#e0b04a", [1, 1]), l([[hx + 1, hy - 3], [hx + 1, hy + 9], [hx - 2, hy + 18]], 1.4, "#e0b04a", [1, 1]), glow(P.circle(hx - 2, hy + 23, 13, 10), "#ffdf8c"), f(P.circle(hx - 2, hy + 23, 6, 12), "#ffdf8c"), f(P.circle(hx - 2, hy + 23, 3.4, 8), "#8f6523"));
}
const pack = () => group(B.beast({ x: 1204, y: 690, s: 0.56, pose: "stalk", fur: "foul" }), B.beast({ x: 1356, y: 692, s: 0.52, pose: "stand", fur: "foul", flip: true }));
// Mold on the bark and rags of it from the boughs.
function mold() {
  const r = dice(61), shelf = (x, y, s, d) => [[x, y - s * 0.3], [x + d * s * 0.7, y - s * 0.22], [x + d * s, y + s * 0.06], [x + d * s * 0.6, y + s * 0.26], [x, y + s * 0.5]];
  const rags = times(22, () => { const x = r(1010, 1390), y = W.lidAt(x) - 6, h = r(26, 96), w = r(4, 10); return [[x - w, y], [x + w, y], [x + w * 0.6, y + h * 0.5], [x + w * 0.9, y + h * 0.72], [x, y + h], [x - w * 0.4, y + h * 0.6], [x - w, y + h * 0.4]]; });
  const on = (x, w, y0, y1, n) => times(n, (i) => { const d = i % 2 ? 1 : -1, y = y0 + ((y1 - y0) * (i + r(0, 0.8))) / n; return shelf(x + d * w * 0.36, y, r(9, 19), d); });
  // A foul mist lies on the ground.
  const fog = (x, w, h) => [1, 0.66].map((k) => { const n = 9, up = times(n, (i) => { const t = i / (n - 1), u = x + (t * 2 - 1) * w * k; return [u, W.groundAt(u) + 3 - h * k * Math.sin(Math.PI * t) ** 0.8 * (0.8 + 0.25 * Math.sin(i * 2.3))]; }); return glow(W.whole([...up, [x + w * k, W.groundAt(x + w * k) + 5], [x - w * k, W.groundAt(x - w * k) + 5]]), "#7f8148"); });
  return group(fog(1150, 130, 40), fog(1285, 106, 58), many(rags.filter((_, i) => i % 3), ROT.dark), many(rags.filter((_, i) => i % 3 === 0), "#5a5a38"), many([...on(1160, 32, 450, 650, 8), ...on(1390, 40, 440, 660, 6)], ROT.mold), many([...on(1160, 26, 486, 640, 4), ...on(1390, 36, 470, 640, 3)], ROT.pale), many(times(14, () => P.ellipse(r(1000, 1392), r(684, 692), r(5, 13), r(2, 4), 7)), ROT.mold));
}
// The roof breaks here. Bare boughs hold what is left of it, and the night looks in.
const TORN = [[1078, 306, 40, 44, 13, 20], [1172, 304, 50, 46, 19, 24], [1270, 312, 46, 42, 17, 23], [1352, 324, 44, 40, 17, 24]];
function bare() {
  const r = dice(29), up = (x, y, a, len, w) => W.root([x, 0], a, len, w, r, 2).map(([p, k]) => P.limb(p.map(([u, v]) => [u, y - v]), p.map((_, i) => Math.max(1.4, k * (1 - (0.8 * i) / (p.length - 1))))));
  return group(many(W.chinks(W.HOLES[2], 52), "#8fb0d0"), many(TORN.flatMap((h, i) => W.chinks(h, 80 + i)), "#7f9aae"),
    many([...up(1086, 372, 1.7, 150, 8), ...up(1168, 366, 1.2, 190, 11), ...up(1190, 360, 2.1, 160, 8), ...up(1270, 368, 1.5, 180, 9), ...up(1346, 372, 1.8, 176, 10), ...up(1380, 360, 1.3, 150, 7)], W.LEAF.black));
}

// The end of the story comes from the right: fire along the roof, and a smoke that leans over the wood.
function burning() {
  const edge = (pts) => pts.map(([x, y]) => [Math.min(x, 1400), y]), tongues = (n, h, seed) => { const q = dice(seed); return times(n, (i) => { const x = 1262 + (138 * (i + q(0, 1))) / n; return edge(P.flame(x, W.topAt(x) + 12, q(10, 17), h * q(0.6, 1) * (0.35 + (x - 1250) / 170), q(-7, 2))); }); };
  return group([[1, "#33405f"], [0.6, "#29324e"]].map(([k, t]) => f(edge(P.limb(K.smooth([[1372, 250], [1352, 200], [1368, 150], [1336, 104], [1352, 54], [1322, -60]], 26), times(9, (i) => (24 + i * 8.5) * k))), t)),
    [150, 104, 62].map((k) => glow(edge(P.circle(1382, 262, k, 18)).map(([x, y]) => [x, Math.min(y, 344)]), "#d9602a")), many(tongues(12, 92, 5), "#d9602a"), many(tongues(9, 54, 6), "#ffc45e"));
}

// Hungry things under the soil, drawn to warmth: scavenger worms, pale, with a ring of teeth (Black Sun Rising, Ch. 24; Crown of Shadows, Ch. 35 and 37).
const WORMS = [[[884, 966], [902, 908], [950, 884], [1002, 898], [1046, 880], [1062, 842]], [[1100, 966], [1150, 926], [1190, 938], [1232, 908], [1230, 868]], [[1410, 944], [1352, 904], [1306, 918], [1274, 892]]];
function worms() {
  const lines = WORMS.map((w) => K.smooth(w, 16)), run = (pts, w, end) => pts.map((_, i) => Math.max(1, w * Math.min(1, 0.4 + i / 5) * (i === pts.length - 1 ? end : 1)));
  // the burrow goes a little way ahead of the worm
  const ahead = (p, d) => { const [x, y] = p[p.length - 1], [a, b] = p[p.length - 2], n = Math.hypot(x - a, y - b) || 1; return [x + ((x - a) / n) * d, y + ((y - b) / n) * d]; };
  return group(many(lines.map((p) => { const q = [...p, ahead(p, 8), ahead(p, 14)]; return P.limb(q, q.map((_, i) => (i === q.length - 1 ? 9 : 21))); }), "#1b2230"), many(lines.map((p) => P.limb(p, run(p, 8.6, 1.2))), "#8b897a"), many(lines.map((p) => P.limb(p.map(([x, y]) => [x + 1.2, y + 1.8]), run(p, 2.8, 0.6))), "#56554c"),
    W.strokes(lines.flatMap((p) => p.slice(2, -1).map(([x, y], i) => { const [a, b] = p[i + 3], d = Math.hypot(a - x, b - y) || 1, u = (-(b - y) / d) * 3.6, v = ((a - x) / d) * 3.6; return [[x - u, y - v], [x + u, y + v]]; })), 1, "#56554c"),
    // the mouth seen from the side: a dark ring and the teeth that stand out of it
    lines.map((p) => { const o = p[p.length - 1], q = ahead(p, 1), [c, d] = [q[0] - o[0], q[1] - o[1]], at = (r, t) => [o[0] + c * r - d * t, o[1] + d * r + c * t]; return group(f(times(10, (i) => at(Math.cos(i * 0.628) * 2.4, Math.sin(i * 0.628) * 5.8)), "#2a1214"), many([-4.8, -2.4, 0, 2.4, 4.8].map((t) => [at(0.4, t - 1), at(0.4, t + 1), at(4.6, t * 0.86)]), "#d8d3c0")); }));
}

module.exports = { burning, worms, table, pages, moonshaft, wall, order, pack, lamp, laughs, token, mold, bare };
