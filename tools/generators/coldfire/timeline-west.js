// The fires between the camp and the end of the first volume: the slab under Merentha (Black Sun Rising, Prologue), a wolf
// in the moonlight (Dominion), the Fae Shoppe (Ch. 8 and 10) and the flask of Fire (Ch. 34).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const B = require("./forest-beasts");
const N = require("./timeline-night");
const { group, times, dice } = K;
const { flat, f } = N;
const { COLD, FIRE, LAMP, GOLD } = C.TINT;
const like = (who, more) => ({ ...C.LOOKS[who], stands: C.LOOKS[who].stands, ...more });
const moved = (x, y) => (pts) => pts.map(([a, b]) => [x + a, y + b]);

// ---- Merentha ----
// There is no fire in that cellar. The red one rises behind them all as a sign of the price, as the white one does behind
// Leo. The children lie dead and pale by the stone, their mother sees them, and he has the lamp and a long knife.
const SLAB = [1010, 882];
const slabGround = () => N.lit(SLAB[0], SLAB[1] - 6, 236, 62, [[1, "#231a26"], [0.84, "#351c25"], [0.66, "#4e2325"], [0.46, "#6d2e24"]], 4);
const slabLight = () => N.rings(SLAB[0] - 14, SLAB[1] - 90, 148, 104, [[1, "#331b27"], [0.76, "#531f25"]], { seed: 22 });
const slabFire = () => N.blaze(SLAB[0] - 20, SLAB[1] - 40, 214, 164, { n: 8, seed: 15, lean: 8, licks: 3, tones: ["#6b1a1a", "#8f241b", "#b5331d", "#d24a20"], steps: [1, 0.84, 0.62, 0.38] });
function slab() {
  const at = moved(SLAB[0] + 34, SLAB[1] - 19);
  return group(flat(at([[-62, 0], [-68, -28], [-58, -46], [84, -48], [94, -30], [86, 0]]), "#2c1a22"), flat(at([[-68, -28], [-58, -46], [84, -48], [94, -30], [76, -27], [-50, -25]]), "#7c4638"),
    P.strokes([[[-38, -20], [-32, -4]], [[12, -21], [6, -5]], [[62, -21], [66, -4]]].map((q) => at(q)), 1.6, "#1c0d14"));
}
const PALE = { skin: ["#e4e8ea", "#a9b4bd"], lips: "#a9b4bd", eyes: null, matted: false, ragged: false, torn: false, boot: null, hose: "#aab4c2" };
function children() {
  const [x, y] = SLAB, lying = (more, at) => C.person(like("jenseny-kierstaad", { ...PALE, ...more }), { pose: "lie", light: "moon", from: [-0.3, -1], hands: [[7, -11], [6, -5]], ...at });
  return group(P.shadow(P.ellipse(x + 50, y + 7, 92, 10, 18), false),
    lying({ hair: "#c8672a", sheen: "#e39a5a", style: "curls", top: "#c3ccd6", tail: 0.8, gown: true }, { x: x + 99, y: y - 1, scale: 1.16 }),
    lying({ hair: "#6f5138", sheen: "#a37d56", style: "rumpled", top: "#8fa0b8" }, { x: x + 25, y: y + 12, scale: 1.3 }));
}
const longKnife = () => group(P.facet(P.blade([0, -3], [0, -24], 3, 0.16), "#eef3f6"), P.pen([[-3.4, -2.6], [3.4, -2.6]], 1.8, { tint: GOLD.leaf, press: [1, 1] }), P.pen([[0, -2], [0, 5]], 2.6, { tint: "#2a1a18", press: [1, 1] }));
// The red light behind them throws the shadow of the man far over the plain.
function pair() {
  const [x, y] = SLAB, him = (more) => C.person(like("gerald-tarrant", { sheath: null }), { x: x - 126, y: y + 2, scale: 1.46, light: "red", from: [1, -0.6], hands: [[-19, -72], [17, -46]], head: 4, hold: { near: longKnife(), far: ["lantern", 0] }, ...more });
  return group(N.shadowOf(him({ light: "none", fine: false, hold: {} }), x - 128, y + 2, [-0.98, 0.2]), him(),
    C.person("almea-tarrant", { x: x - 60, y: y + 6, scale: 1.4, light: "red", from: [-1, -0.5], hip: [-2, -51], chest: [-5, -80.6], feet: [[7, -4], [-7, -4]], hands: [[17, -41], [11, -81]], head: 26 }));
}

// ---- the wolf ----
const WOLF = [1318, 802];
function moonlight() {
  const [x, y] = WOLF;
  return group([[1, "#1e2740"], [0.74, "#2b3a5c"], [0.5, "#40547c"]].map(([k, t], i) => f([[x - 12 * k + 26, y - 132 + i * 4], [x + 12 * k + 26, y - 132 + i * 4], [x + 58 * k, y - 6], [x + 44 * k, y + 10 * k], [x - 44 * k, y + 10 * k], [x - 64 * k, y - 4]], t)));
}
function wolf() {
  const [x, y] = WOLF, dark = "#0f1630", man = like("amoril", { style: "matted", vest: null, belt: null, boot: null, top: dark, hose: dark, sleeve: dark, gown: true, tail: 0.9, flare: 6, cloak: "#141d3c", cloakOver: true, line: false });
  // What stands in the moonlight is a wolf, and behind it stands the man, as white as its coat: skin like milk and hair like
  // moonlight (p. 271). The cloak that Tarrant gives him is wrapped about him like a shadow (pp. 277-278).
  return group(C.person(man, { x: x + 27, y: y - 2, scale: 0.86, flip: true, light: "moon", from: [-0.2, -1], fine: false, hands: [[17, -58], [7, -60]], open: [1, 1], head: 10 }),
    B.beast({ x: x + 16, y: y + 6, s: 0.5, pose: "stand", fur: "white", flip: true }),
    C.person(like("gerald-tarrant", { sheath: null }), { x: x - 46, y: y + 5, scale: 0.72, light: "cold", from: [1, -0.5], hands: [[17, -50], [-6, -46]], fine: false }));
}

// ---- the shop ----
const SHOP = [1192, 666];
const JET = ["#173a63", COLD.deep, COLD.blue, COLD.light, "#ffffff"];
const shopGround = () => N.lit(SHOP[0] + 22, SHOP[1] - 4, 88, 21, [[1, "#1f2740"], [0.8, "#223a5c"], [0.58, "#2b5279"]], 5);
const shopLight = () => N.rings(SHOP[0], SHOP[1] - 82, 72, 70, [[1, "#1d3152"], [0.72, "#20436b"]], { seed: 9 });
// Cold flame does not lick. It spurts up in spears.
function jets() {
  const [x, y] = SHOP, all = [[-34, 72, 14], [-20, 100, 17], [-4, 132, 22], [14, 112, 19], [30, 84, 15], [42, 58, 11], [-44, 48, 10]];
  return group(JET.map((t, i) => { const k = [1, 0.84, 0.64, 0.42, 0.22][i]; return f(P.joined(all.map(([a, h, w]) => P.leaf([x + a * 0.8, y - 16], [x + a * 1.04, y - 16 - h * (0.35 + 0.65 * k)], w * k * 1.7, 1))), t); }));
}
function shop() {
  const [x, y] = SHOP, at = moved(x, y);
  return group(flat(at([[-44, 1], [-44, -44], [-50, -46], [-30, -70], [-18, -58], [-6, -76], [8, -60], [18, -72], [30, -56], [40, -66], [50, -46], [44, -44], [44, 1]]), "#0f1a2e"),
    [[-30, -34, 15, 17], [16, -34, 15, 17]].map(([a, b, w, h]) => flat(at([[a, b], [a + w, b], [a + w, b + h], [a, b + h]]), COLD.light)), flat(at([[-7, 1], [-7, -30], [8, -30], [8, 1]]), "#ffffff"),
    // the warded roof over the walk, and a board with gold letters
    flat(at([[-54, -38], [54, -38], [58, -31], [-58, -31]]), "#27466b"), flat(at([[-32, -54], [34, -54], [34, -42], [-32, -42]]), "#1a2136"), P.strokes(times(7, (i) => [[x - 26 + i * 8.6, y - 51], [x - 24 + i * 8.6, y - 45]]), 3, GOLD.light), [-52, 50].map((a) => flat(at([[a, -32], [a + 3, -32], [a + 3, 1], [a, 1]]), "#27466b")));
}
const ROBE = { top: "#7d6a74", hose: "#7d6a74", boot: "#3a2f38", tail: 0.94, gown: true, flare: 5, wide: 0.6, style: "rumpled", belt: "#4d3f4a" };
const burner = () => { const x = SHOP[0] + 74, y = SHOP[1] + 3; return group(N.cast([x + 2, y - 1], [x + 66, y + 9], 12, "#0f1424"), C.person(like("senzei-reese", ROBE), { x, y, scale: 0.86, flip: true, light: "cold", from: [1, -0.4], head: -4, fine: false })); };

// ---- the flask ----
const FLASK = [1064, 626];
const flaskGround = () => N.lit(FLASK[0] + 12, FLASK[1] - 1, 78, 18, [[1, "#2f2933"], [0.76, "#4b3a33"], [0.5, "#725431"]], 9);
function flask() {
  const [x, y] = FLASK, rnd = dice(6), at = moved(x + 34, y + 2);
  // The leaves of autumn lie round his knees, and none of them under the words on the left.
  return group(times(2, (k) => flat(P.joined(times(11, () => { const a = x + rnd(-66, 66), b = y + rnd(-3, 9), r = rnd(-0.6, 0.6); return a > x - 48 && P.leaf([a - 4, b - r * 3], [a + 4, b + r * 3], 3.6, 1); }).filter(Boolean)), k ? "#a5662e" : "#7a4426")),
    C.person("senzei-reese", { pose: "beg", x: x - 14, y: y + 2, scale: 0.94, light: "lamp", from: [1, -0.2], hands: [[15, -70], [16, -49]], head: 6, fine: false }),
    // the silver flask lies open. What is left in it is one small flame, and smoke.
    flat(at([[-13, -1], [-12, -9], [2, -10], [5, -7], [12, -7], [12, -3], [5, -3], [2, 0]]), "#c9d2da"), flat(at([[-12, -9], [2, -10], [5, -7], [-11, -6]]), "#ffffff"),
    P.glow(P.circle(x + 51, y - 12, 27, 12), "#ffd98a"), f(P.flame(x + 51, y + 4, 17, 36, 4), GOLD.leaf), f(P.flame(x + 51, y + 4, 9, 20, 3), "#fff3c4"),
    P.pen([[x + 55, y - 32], [x + 49, y - 48], [x + 58, y - 64], [x + 51, y - 84]], 3.4, { tint: "#8d8390" }));
}

module.exports = { slabGround, shopGround, slabLight, slabFire, slab, children, pair, moonlight, wolf, shopLight, jets, shop, burner, flaskGround, flask, SLAB, WOLF, SHOP, FLASK };
