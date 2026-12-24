// The two swords of "The Black Sword and the Gray". Eterne is long, broad and heavy, black and
// mottled with silver, with a gold hilt gone a little green (The Knight, pp. 422, 424). The stolen
// one is narrow and bright, written over in letters too small to read, with a plain hilt of silver
// and white leather (The Wizard, pp. 838-839). A sword is drawn in its own frame: u runs from the
// pommel to the point, v across, so on(u, v) is a point of the sheet.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { GOLD, STEEL, VELLUM, INK } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { group, times, dice, shade } = K;
const { lerp } = P;

const LEAN = 0.43, LONG = Math.hypot(1, LEAN);
// from: the middle of the pommel; s: -1 for a sword that rises to the right, 1 for one that falls.
const frame = ([x, y], s) => {
  const c = 1 / LONG, d = (s * LEAN) / LONG;
  const on = (u, v) => [x + u * c - v * d, y + u * d + v * c];
  // The height of the line v = 0 over x, and the two edges of a band as wide as 2w.
  on.at = (px, v = 0) => y + (px - x) * s * LEAN + v * LONG;
  on.v = ([px, py]) => (py - on.at(px)) / LONG; // how far off the middle a point lies
  on.x = (py, v = 0) => x + (py - y - v * LONG) / (s * LEAN);
  on.u = (px) => (px - x) * LONG;
  return on;
};
const eterne = frame([40, 815], -1), gray = frame([40, 100], 1);
const HALF = 64, SLIM = 30;

const band = (on, u0, u1, v0, v1, n = 1) => [...times(n + 1, (i) => on(u0 + ((u1 - u0) * i) / n, v0)), ...times(n + 1, (i) => on(u1 - ((u1 - u0) * i) / n, v1))];
// The blade: a little waist, so that the edges are not ruled lines, and a point.
const HILT = 214, POINT = 1462;
const wide = (u, k = 1) => k * (HALF - 4 * Math.sin((Math.PI * (u - HILT)) / 700) ** 2 - Math.max(0, u - 900) * 0.036);
function bladeOf(on, from, tip, w, k, slope = 190) {
  const us = times(9, (i) => from + ((tip - slope - from) * i) / 8), bow = [[0.62, 0.86], [0.34, 0.58], [0.13, 0.27]], end = w(tip - slope, k);
  return [...us.map((u) => on(u, -w(u, k))), ...bow.map(([t, q]) => on(tip - slope * t, -end * q)), on(tip, 0), ...bow.slice().reverse().map(([t, q]) => on(tip - slope * t, end * q)), ...us.slice().reverse().map((u) => on(u, w(u, k)))];
}

// Silver in the black, like the currents in a creek. A streak keeps to its lane and bends about
// whatever stands in the way.
function mottle(rnd, stones) {
  const flow = (u, v) => stones.reduce((q, [su, sv, r]) => { const d = Math.hypot((u - su) * 0.55, v - sv); return q + (d < r * 1.4 ? Math.sign(v - sv || 1) * (r * 1.4 - d) * 0.5 : 0); }, v);
  return times(84, (i) => {
    const u0 = HILT + 14 + rnd(0, POINT - HILT - 160), n = rnd(60, 190), v0 = rnd(-50, 50), a = rnd(1, 5), q = rnd(0, 6), clamp = (u, v) => Math.max(-wide(u) + 11, Math.min(wide(u) - 11, v));
    const pts = times(6, (j) => { const u = u0 + (n * j) / 5; return eterne(u, clamp(u, flow(u, v0 + Math.sin(q + u / 34) * a))); });
    if (pts.some((p, j) => j && Math.abs(eterne.v(p) - eterne.v(pts[j - 1])) > 13)) return null; // no streak turns back on itself
    return f(P.limb(pts, [0.4, rnd(1.4, 3.4), rnd(2, 5), rnd(1.6, 4), rnd(1, 2.4), 0.3]), ["#4d5560", "#7f8b96", "#363b46", "#a9b5bd"][i % 4]);
  });
}

const blackBlade = (stones = []) => group(
  F(bladeOf(eterne, HILT, POINT, wide, 1), "#b9c5cc"),
  f([eterne(HILT, 0), eterne(POINT, 0), ...bladeOf(eterne, HILT, POINT, wide, 1).slice(13)], "#8794a0"),
  f(bladeOf(eterne, HILT, POINT - 12, wide, 0.88, 184), "#17151d"),
  f(bladeOf(eterne, HILT, POINT - 170, wide, 0.4, 300), "#22202b"),
  times(3, () => P.shadow(bladeOf(eterne, HILT, POINT - 12, wide, 0.88, 184))), // so that she is black in the ink style too
  mottle(dice(11), stones));

// Bronze or gold, a little green where hands have not worn it. The two rolled horns of the pommel
// and the crescent over the blade are ours; the book calls the work primitive and beautiful.
const GREENED = "#6f9a78", RED_GOLD = "#c98f2f";
function spiral(on, u, v, r, s, turns = 1.6, from = 0) {
  return times(17, (i) => { const t = i / 16, a = from + t * turns * 2 * Math.PI, q = r * (1 - t * 0.86); return on(u + Math.cos(a) * q, v + s * Math.sin(a) * q); });
}
function blackHilt() {
  const on = eterne, side = (s) => (pts) => pts.map(([u, v]) => on(u, v * s));
  const guard = [[196, 0], [193, 30], [190, 58], [196, 84], [208, 100], [224, 108], [240, 104], [246, 92], [240, 80], [231, 72], [226, 58], [230, 40], [246, 27], [250, 14], [251, 0]];
  const grip = [[196, 21], [178, 17], [140, 20], [104, 24], [70, 19], [52, 16], [52, 0]];
  const both = (half) => [...side(1)(half), ...side(-1)(half).reverse()];
  return group(
    [1, -1].map((s) => { const roll = spiral(on, 22, 25 * s, 21, s, 1.5, -0.6); return group(P.soft(P.limb(roll, roll.map((_, i) => 12 - i * 0.42), { cap: true }), GOLD.leaf), P.pen(roll.slice(0, 13), 3, { tint: GOLD.pale }), dot(...on(22, 25 * s), 4, GREENED)); }),
    F(both(grip), GOLD.dark),
    f(side(1)([[196, 6], [140, 6], [60, 5], [60, 16], [104, 23], [140, 19], [178, 16], [196, 20]]), GOLD.old),
    times(7, (i) => { const u = 66 + i * 18.5, w = [18, 22, 24, 22.5, 20.5, 18.5, 18][i]; return group(P.soft(band(on, u - 4, u + 4, -w - 2, w + 2), GOLD.leaf), l([on(u - 1.4, -w), on(u - 1.4, w * 0.4)], 2, GOLD.pale, [1, 0.6]), l([on(u + 5.6, -w + 3), on(u + 5.6, w - 2)], 2.2, GREENED, [1, 1])); }),
    F(both([[60, 0], [60, 20], [50, 27], [36, 25], [30, 12], [29, 0]]), GOLD.leaf), l([on(40, -20), on(46, 0), on(40, 20)], 3, GOLD.pale, [0.5, 0.5]), l([on(56, -20), on(56, 20)], 2.4, GREENED, [1, 1]),
    F(both(guard), GOLD.leaf), f(side(1)([...guard.slice(0, 8), [236, 88], [222, 80], [214, 62], [214, 34], [218, 0]]), RED_GOLD), l([on(199, -84), on(203, -40), on(204, 0), on(203, 40), on(199, 82)], 3, GOLD.pale, [0.6, 0.6]),
    l([on(212, -92), on(215, -56), on(222, -30), on(236, -16), on(239, 0), on(236, 16), on(222, 30), on(215, 56), on(212, 92)], 2.6, GREENED, [0.5, 0.5]),
    [-1, 1].map((s) => group([[222, 90, 8], [207, 58, 4.4], [212, 34, 4.4], [225, 14, 4.4]].map(([u, v, r]) => { const [x, y] = on(u, v * s); return group(F(P.circle(x, y, r, 8), GOLD.light), r > 5 && dot(x, y, r * 0.46, GREENED)); }))));
}

const LETTERS = "#4d5862", STEEL_LIGHT = "#bcc3c8", STEEL_DARK = "#949da5"; // gray, as her light is (II p. 900)
const thin = (u, k = 1) => k * (SLIM - (u - 180) * 0.006);
// Letters that nobody can read: a stem and a twig or two, cut as wedges, no two alike.
function writing(rnd, from, to, v, h, gap) {
  const out = [], on = (u, w) => gray(u, v + w);
  for (let u = from; u < to; u += gap * rnd(0.8, 1.3)) {
    if (rnd(0, 1) < 0.13) { u += gap * 0.7; continue; }
    const lean = rnd(-1.4, 1.4), top = -h * rnd(0.8, 1), low = h * rnd(0.7, 1), t = rnd(-0.5, 0.35) * h, side = rnd(0, 1) < 0.75 ? 1 : -1, twig = [u + side * rnd(3, gap * 0.52), t + h * rnd(-0.7, 0.7)];
    out.push([on(u + lean - 0.8, top), on(u + lean + 0.9, top), on(u + side * 0.6, t), on(...twig), on(u + side * 0.3, t + 2), on(u - lean, low)]);
  }
  return P.facet(P.joined(out), LETTERS, false);
}
const SHORT = 172, TIP = 1448;
const grayBlade = () => group(
  F(bladeOf(gray, SHORT, TIP, thin, 1, 150), STEEL_LIGHT),
  f([gray(SHORT, 0), gray(TIP, 0), ...bladeOf(gray, SHORT, TIP, thin, 1, 150).slice(13)], STEEL_DARK),
  l([gray(SHORT, -SLIM + 2.6), gray(700, -SLIM + 5.6), gray(TIP - 150, -SLIM + 9.4)], 2.6, "#eef1f2", [1, 0.2]), l([gray(SHORT, 0), gray(700, 0.4), gray(TIP - 10, 0)], 2.2, "#6d7882", [1, 0.2]),
  writing(dice(5), 214, 1330, -13, 6.6, 14), writing(dice(8), 214, 1330, 12.8, 5.8, 14));
// Simple and chaste: a straight guard, a grip bound in snowy leather, a flat round pommel.
function grayHilt() {
  const on = gray, both = (half) => [...half.map(([u, v]) => on(u, v)), ...half.slice().reverse().map(([u, v]) => on(u, -v))];
  return group(
    F(both([[44, 0], [44, 9], [60, 11], [100, 13], [140, 11], [158, 9.6], [158, 0]]), VELLUM.white), f([on(46, 2), on(46, 9), on(60, 11), on(100, 13), on(140, 11), on(156, 9.6), on(156, 2)], "#d9dcdc"),
    times(8, (i) => l([on(54 + i * 13, -11), on(62 + i * 13, 11.6)], 1.7, "#a7b1b8", [1, 1])),
    F(both([[156, 0], [156, 40], [152, 70], [150, 84], [158, 92], [170, 86], [172, 60], [174, 24], [186, 10], [188, 0]]), "#ccd3d7"), f([[164, -70], [165, -30], [168, 0], [165, 30], [164, 70], [158, 90], [170, 86], [172, 60], [174, 24], [186, 10], [188, 0], [186, -10], [174, -24], [172, -60], [170, -84]].map(([u, v]) => on(u, v)), "#8f9aa2"),
    F(P.ellipse(...on(28, 0), 20, 20, 12), "#ccd3d7"), l(P.ellipse(...on(28, 0), 13.6, 13.6, 14).concat([P.ellipse(...on(28, 0), 13.6, 13.6, 14)[0]]), 1.6, "#8fa0ae", [1, 1]), F(P.circle(...on(28, 0), 5.4, 8), VELLUM.white));
}

module.exports = { eterne, gray, HALF, SLIM, HILT, POINT, SHORT, TIP, LONG, band, blackBlade, blackHilt, grayBlade, grayHilt, wide };
// Where the line v of the gray sword meets the line w of the black one.
const meet = (v = 0, w = 0) => { const x = 40 + (715 + (w - v) * LONG) / (2 * LEAN); return [x, gray.at(x, v)]; };
Object.assign(module.exports, { meet });
