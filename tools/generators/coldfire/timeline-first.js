// The first two fires (Nightborn, Ch. 17 and 22; When True Night Falls, Prologue). The landing ship goes up miles away
// behind the trees while Casca kneels in his circle, and Leo Case stands before the gate of the camp.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const N = require("./timeline-night");
const { group, times, dice } = K;
const { flat, f, LEVEL } = N;
const { FIRE, STEEL } = C.TINT;

// ---- the ship ----
const SHIP = [322, 806];
const GLARE = [[0.88, "#28203a"], [0.74, "#431f2e"], [0.6, "#632628"], [0.45, "#8a3522"], [0.31, "#b34d22"]];
const glare = () => N.rings(SHIP[0], 330, 336, 470, GLARE, { seed: 6, frame: [-4, -4, 1404, LEVEL + 4], drift: 0.03 });
// The same light on the plain round its foot.
const redGround = () => N.rings(SHIP[0], SHIP[1] - 20, 470, 300, [[1, "#1e1a29"], [0.86, "#2c1c28"], [0.7, "#401f27"], [0.54, "#5a2623"], [0.38, "#7c311f"], [0.24, "#a5441f"]], { seed: 13, frame: [-4, LEVEL + 2, 1404, 964], drift: 0.03 });
// The fire stands higher than the sheet. Its smoke rolls off to the right, lit from below.
function smoke() {
  const puffs = [[404, 2, 38], [446, 20, 40], [492, 8, 32], [420, 56, 26], [464, 58, 22]], ring = (dy, k) => flat(P.joined(puffs.map(([x, y, r]) => P.circle(x, y + dy, r * k, 18))), dy > 6 ? "#a8432a" : dy ? "#6a2a2a" : "#241827");
  return group(ring(8, 1), ring(4, 1), ring(0, 0.98));
}
const column = () => N.blaze(SHIP[0], SHIP[1] + 6, 250, 880, { n: 9, seed: 9, lean: 14, licks: 6, tones: ["#7e2018", FIRE.deep, "#ee6426", FIRE.light, "#ffdc6a", "#ffea94"], steps: [1, 0.86, 0.7, 0.52, 0.34, 0.18] });
// A capsule of pale ceramic on four short legs, broken open.
function hull() {
  const [x, y] = SHIP, at = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  return group(flat(at([[-52, 4], [-46, -10], [-40, 4]]), "#22121a"), flat(at([[40, 4], [46, -10], [52, 4]]), "#22121a"),
    flat(at([[-50, -6], [-48, -28], [-38, -48], [-22, -60], [-10, -58], [-14, -44], [0, -52], [6, -38], [18, -56], [32, -46], [44, -28], [50, -6]]), "#2c1620"),
    flat(at([[-50, -6], [-48, -28], [-38, -48], [-30, -54], [-34, -30], [-34, -6]]), "#5b2a26"), f(at([[-8, -8], [-10, -26], [0, -38], [10, -26], [8, -8]]), FIRE.light), flat(at([[-52, -8], [52, -8], [50, -3], [-50, -3]]), "#6d3527"));
}
// What had been the ship comes down as burning dust.
function ash() {
  const rnd = dice(41), spots = times(96, () => { const a = rnd(-1, 1), y = rnd(40, 900); return [SHIP[0] + a * (150 + rnd(0, 210)), y, rnd(1, 2.6)]; }).filter(([x, y]) => x > 8 && !(x < 262 && y < 262) && !(x < 300 && y > 850));
  return group([0, 1].map((k) => flat(P.joined(spots.filter((_, i) => i % 2 === k).map(([x, y, r]) => P.diamond(x, y, r, r * 1.7))), k ? "#ffb347" : "#ff7f33")));
}
function trees() {
  const rnd = dice(5), one = (x, y, h) => { const w = h * 0.26, out = [[x - w * 0.1, y]]; for (let i = 0; i < 6; i++) { const t = i / 6, a = w * (1 - t) ** 0.8; out.push([x - a * rnd(0.85, 1.15), y - h * (0.1 + t * 0.86)], [x - a * 0.44, y - h * (0.16 + t * 0.86)]); } out.push([x + rnd(-2, 2), y - h * 1.08]); for (let i = 5; i >= 0; i--) { const t = i / 6, a = w * (1 - t) ** 0.8; out.push([x + a * 0.44, y - h * (0.16 + t * 0.86)], [x + a * rnd(0.85, 1.15), y - h * (0.1 + t * 0.86)]); } return [...out, [x + w * 0.1, y]]; };
  const row = (xs, y, lo, hi, tint) => flat(P.joined(xs.map((x) => one(x, y + rnd(-4, 6), rnd(lo, hi)))), tint);
  const back = times(20, (i) => 4 + i * 30 + rnd(-7, 7)).filter((x) => x < 262 || x > 398 && x < 548), front = times(18, (i) => -6 + i * 33 + rnd(-8, 8)).filter((x) => x < 214 || x > 566 && x < 600);
  return group(row(back, 830, 60, 108, "#4a1c20"), row(front, 858, 84, 142, "#1f1119"));
}

// ---- Casca ----
const CASCA = [472, 928], ALTAR = [384, 930];
const clearing = () => N.lit(410, 916, 240, 46, [[1, "#2f1a22"], [0.8, "#4d221f"], [0.58, "#6c2d1f"]], 14);
// What a tour lights of the clearing: as far as the ring, so that the names on both sides stay free.
const ringLight = () => N.lit(CASCA[0] - 26, CASCA[1] - 4, 140, 27, [[1, "#4d221f"], [0.84, "#6c2d1f"]], 14);
const circle = () => P.pen(times(30, (i) => { const a = (i / 29) * Math.PI * 2; return [CASCA[0] - 16 + Math.cos(a) * 128 + Math.sin(i * 2.3) * 2, CASCA[1] + 1 + Math.sin(a) * 17]; }), 4.6, { tint: "#e9d6bd", press: [0.8, 0.8] });
function altar() {
  const [x, y] = ALTAR, at = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  return group(flat(at([[-34, 2], [-38, -12], [-28, -21], [26, -22], [36, -13], [33, 2]]), "#3b2226"), flat(at([[-38, -12], [-28, -21], [26, -22], [36, -13], [20, -11], [-22, -10]]), "#8d4a30"),
    f(at([[-10, -22], [-7, -16], [7, -16], [10, -22]]), "#c9a57c"), P.glow(P.circle(x, y - 30, 11, 10), "#ffd98a"), f(P.flame(x, y - 21, 7, 15, 1), FIRE.light));
}
// The stole is painted with signs, jumbled, that glitter.
const signs = (own) => { const at = C.spots("ian-casca", own), rnd = dice(3), size = own.scale; return P.strokes(times(7, (i) => { const p = P.lerp(at.neck, at.belt, 0.34 + i * 0.13), x = p[0] - 3.6 * size - i * 0.4; return [[x - rnd(0.6, 2) * size * 0.5, p[1] - rnd(-1, 1) * size], [x + rnd(0.6, 2) * size * 0.5, p[1] + rnd(-1, 1) * size]]; }), 2.4, "#ffd77a"); };
function casca() {
  const own = { state: "altar", pose: "beg", x: CASCA[0], y: CASCA[1], scale: 2.25, flip: true, light: "fire", from: [1, -0.5], hands: [[17, -58], [15, -59]], head: -9 };
  return group(N.shadowOf(C.person("ian-casca", { ...own, light: "none", fine: false }), CASCA[0] + 20, CASCA[1], [0.72, -0.03]), C.person("ian-casca", own), signs(own),
    // His knife lies where he dropped it.
    flat([[CASCA[0] - 66, CASCA[1] + 9], [CASCA[0] - 36, CASCA[1] + 6], [CASCA[0] - 36, CASCA[1] + 10]], STEEL.light), P.pen([[CASCA[0] - 36, CASCA[1] + 8], [CASCA[0] - 20, CASCA[1] + 7]], 4, { tint: "#3b2113", press: [1, 1] }));
}

// ---- Leo Case ----
const LEO = [672, 886];
const leoGround = () => N.lit(LEO[0], LEO[1] + 4, 190, 34, [[1, "#1f1f2e"], [0.76, "#34323f"], [0.5, "#565059"]], 21);
const leoLight = () => N.above(N.halo(LEO[0], LEO[1], 128, 346), 902);
function gate() {
  const rnd = dice(8), [x, y] = LEO, log = (a, top, w, tint, edge) => group(flat([[a - w / 2, y - 14], [a - w / 2, top + 5], [a, top - 5], [a + w / 2, top + 5], [a + w / 2, y - 14]], tint), edge && P.pen([[a + edge * w * 0.34, top + 6], [a + edge * w * 0.34, y - 18]], 2, { tint: "#8f7f73", press: [0.5, 0.8] }));
  const side = (from, to, edge) => times(Math.round((to - from) / 13), (i) => log(from + 6 + i * 13, y - 150 - rnd(0, 12), 13, i % 2 ? "#241c24" : "#2d232a", edge));
  return group(side(x - 118, x - 40, 1), side(x + 46, x + 124, -1));
}
// Angie's ward, burned into a board beside the gate.
function plaque() {
  const [x, y] = [LEO[0] + 72, LEO[1] - 108], at = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  return group(flat(at([[-17, -22], [17, -23], [18, 21], [-16, 22]]), "#a98a66"), flat(at([[-17, -22], [-13, -22], [-12, 22], [-16, 22]]), "#d9bf97"), P.strokes([[[-8, -14], [9, 13]], [[9, -14], [-8, 13]], [[-11, 0], [12, -1]], [[0, -17], [1, 17]], [[-8, -14], [9, -14]], [[-8, 13], [9, 13]]].map((q) => at(q)), 2.4, "#4b2f22"));
}
const leoFlame = () => N.still(LEO[0], LEO[1] - 6, 128, 346);
function leo() {
  const [x, y] = LEO;
  // The tarp is laid out before he comes. Nobody stands with him.
  return group(f([[x - 74, y + 4], [x - 44, y - 9], [x + 54, y - 10], [x + 82, y + 3], [x + 30, y + 13], [x - 30, y + 13]], "#8a8078"), f([[x - 52, y + 2], [x - 30, y - 6], [x + 40, y - 7], [x + 58, y + 2], [x + 20, y + 8], [x - 22, y + 8]], "#d9cfbd"),
    C.person("leon-case", { x, y, scale: 1.78, light: "dawn", from: [-0.2, -1], hands: [[3, -67], [8, -65]], head: -8 }));
}

module.exports = { glare, redGround, smoke, column, hull, ash, trees, clearing, ringLight, circle, altar, casca, leoGround, leoLight, gate, plaque, leoFlame, leo, SHIP, CASCA, ALTAR, LEO };
