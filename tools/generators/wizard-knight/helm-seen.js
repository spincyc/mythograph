// What stands in the light when Able looks through the old helm (The Wizard, chs. 30-40), left to
// right in the order of the chapters. Everybody keeps the stance of the cast and one trait of it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { joints, figure, POSES, DEVICES, THINGS } = require("./cast-body");
const { F, f, l, dot } = require("./cast-head");
const { INK, GOLD, OPAL, STEEL, VELLUM } = require("./common");
const { FIRE } = require("./helm-iron");
const { swan } = require("./helm-scratch");
const { group, dice, shade, times, offset, place, smooth, dist } = K;
const { limb, strokes, lerp, joined, along } = P;

const facetted = (p, tint) => P.facet(p, tint, false);
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
const grow = (p, d) => { const q = offset(p, d); return area(q) > area(p) ? q : offset(p, -d); };
const plus = ([x, y], dx, dy) => [x + dx, y + dy];
const luma = (t) => { const n = parseInt(t.slice(1), 16); return (0.3 * (n >> 16) + 0.59 * ((n >> 8) & 255) + 0.11 * (n & 255)) / 255; };
const retint = (part, turn) => ({ lines: part.lines, structures: part.structures.map((s) => (s.tint ? { ...s, tint: turn(s.tint, s) } : s)) });
const only = (part, keep) => ({ lines: [], structures: part.structures.filter(keep) });

// One of the cast with some things changed, and the joints to hang more on.
function figureOf(who, state, changes, { x = 0, y = 0, scale = 1, flip = false, over, under, fine = true, ...pose }) {
  const { states, first, ...rest } = C.LOOKS[who], k = { shoe: VELLUM.dark, hose: VELLUM.brown, top: STEEL.mail, ...rest, ...(states && states[state || first]), pink: false, ...changes }, j = joints(k, pose);
  return C.crisp(place(group(under && under(j, k), figure(k, j, fine, { hold: pose.hold, bare: pose.bare }), over && over(j, k)), x, y, { scale: scale * k.s, flip }), 7);
}
// Everybody who does not shine stands with the fire behind them, a little darkened by it.
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const dusk = (part, t = 0.2) => retint(part, (c) => mix(c, "#4a1410", t));
// Gold, bronze or stone in place of the colours of life: ramp runs from dark to light.
const cast = (ramp) => (t) => ramp[Math.min(ramp.length - 1, Math.floor(luma(t) * ramp.length * 0.999))];
const GILT = ["#5b3108", "#8f560f", "#c58418", "#edb42e", "#fbd65f", "#fff0a8"];

// ── Uri, a thing of flame, offal, dung, blazing straw and tripes, in the grip of Org (p. 795) ──
function org() {
  const rnd = dice(77), S = 2.02, X = 84, Y = 606, body = C.org({ x: X, y: Y, scale: S }), forms = body.structures.filter((s) => s.kind === "interior" && s.tint !== "#3b0f14"), mouth = body.structures.filter((s) => s.tint === "#3b0f14");
  const inside = ([x, y], p) => { let on = false; p.forEach(([ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) on = !on; }); return on; };
  // Beetles, maggots and worms, each lying its own way; round nothing, so that they never look sown.
  const beetles = [[], []], maggots = [], worms = [], legs = [];
  const crawl = (x, y) => {
    const a = rnd(0, 6.28), c = Math.cos(a), s = Math.sin(a), k = rnd(0, 1), r = rnd(3.2, 7.4), at = (u, v) => [x + (u * c - v * s) * r, y + (u * s + v * c) * r];
    if (k < 0.62) { beetles[k < 0.36 ? 0 : 1].push([at(-1, 0), at(-0.3, -0.56), at(0.7, -0.4), at(1.1, 0), at(0.7, 0.4), at(-0.3, 0.56)]); legs.push([at(0.1, -1), at(0.1, 1)], [at(-0.6, -0.9), at(-0.3, 0.9)]); }
    else if (k < 0.88) maggots.push([at(-0.8, 0), at(0, -0.26), at(0.8, 0.1), at(0, 0.24)]);
    else worms.push([at(-1.8, 0), at(-0.7, -0.9), at(0.5, 0.7), at(1.9, -0.2)]);
  };
  for (const s of forms) {
    const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], many = Math.round(area(s.points) / 260);
    for (let i = 0, tries = 0; i < many && tries < 900; tries++) { const p = [rnd(box[0], box[2]), rnd(box[1], box[3])]; if (p[1] < 598 && p[0] > 30 && inside(p, s.points)) { crawl(...p); i++; } }
    // Some are half off him, so his outline never keeps still.
    s.points.forEach((p, i) => { if (i % 2 && p[1] < 596 && p[0] > 30) crawl(p[0] + rnd(-3, 3), p[1] + rnd(-3, 3)); });
  }
  const at = ([x, y]) => [X + x * S, Y + y * S];
  return group(forms.map((s) => F(s.points, "#170e0a")), strokes(legs, 1, "#4a2f1c"), P.facet(joined(beetles[0]), "#4d321e", false), P.facet(joined(beetles[1]), "#8a5a2c", false), P.facet(joined(maggots), "#cdb78c", false), worms.map((w) => l(w, 2.6, "#8f4a3a", [0.7, 0.5])),
    mouth.map((s) => f(s.points, "#4a0d10")), strokes([[[25, -102], [27, -96]], [[33, -105], [34, -97]], [[42, -106], [42, -98]], [[30, -89], [32, -96]], [[40, -89], [39, -96]]].map((p) => p.map(at)), 4.4, "#cdb78c"),
    [[30, -113], [42.6, -113.6]].map((p) => group(dot(...at(p), 5, "#050303"), dot(at(p)[0] + 1.4, at(p)[1] - 1.6, 1.3, "#f8bf55"))));
}
function uri() {
  const rnd = dice(9), TRIPE = ["#c98574", "#a85c55"], DUNG = "#4b3017";
  const loop = (pts, w, i = 0) => group(F(limb(smooth(pts, 5), w, { cap: true }), TRIPE[i]), l(pts, w * 0.22, "#efbfa6", [0.5, 0.3]));
  const tongue = (x, y, w, h, lean, t) => f(P.flame(x, y, w, h, lean), t);
  const straw = times(26, (i) => { const a = -2.9 + i * 0.106 + rnd(-0.1, 0.1), r = rnd(16, 24), q = rnd(33, 50), c = [2, -58]; return [[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 1.3], [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 1.3]]; });
  return place(group(
    [[-9, -4, 16, 46, -16], [8, -4, 15, 40, 13], [0, 0, 13, 34, 2]].map(([x, y, w, h, n], i) => tongue(x, y - 24, w, h, n, i === 2 ? OPAL.gold : OPAL.crimson)), strokes(straw, 2.1, "#f4d06a"),
    // Limbs: a tongue of flame at each end.
    F(limb([[4, -38], [12, -24], [7, -10], [13, 1]], [10, 9, 6, 3]), DUNG), F(limb([[-4, -38], [-13, -26], [-9, -12], [-18, -3]], [10, 9, 6, 3]), DUNG), F(limb([[7, -68], [20, -72], [25, -86], [36, -92]], [8, 7, 5, 2]), OPAL.ember), tongue(31, -86, 11, 24, 7, OPAL.gold), F(limb([[-7, -66], [-18, -58], [-20, -44], [-30, -40]], [8, 7, 5, 2]), OPAL.ember), tongue(-27, -38, 9, 20, -7, OPAL.gold),
    F([[-9, -72], [-12, -54], [-8, -36], [3, -31], [10, -38], [11, -56], [9, -72], [0, -76]], DUNG),
    loop([[-9, -64], [2, -70], [10, -62], [1, -56], [-10, -58]], 6.4), loop([[9, -54], [-2, -49], [-12, -50], [-9, -42], [3, -43]], 6.8, 1), loop([[-7, -36], [4, -34], [11, -41], [13, -30], [6, -20], [11, -11]], 5.8),
    [[-8, -76, 0.9], [2, -47, 1], [8, -33, 0.8]].map(([x, y, s]) => F(P.ellipse(x, y, 3.8 * s, 2.7 * s, 7), DUNG)),
    // Her own long narrow face and hair that burns.
    [[-9, 16, 34, -9, OPAL.crimson], [9, 16, 36, 9, OPAL.crimson], [0, 18, 46, 3, OPAL.orange], [-5, 11, 30, -6, OPAL.gold], [6, 11, 32, 5, OPAL.gold]].map(([x, w, h, n, t]) => F(P.flame(x + 1, -84, w, h, n), t)),
    F([[-6.4, -90], [-5.4, -97], [1, -100], [7, -96], [8, -88], [5, -80], [2.6, -75], [-3, -81]], "#7a4a1f"), f([[-6.4, -90], [-5.4, -97], [-1, -98], [-2.4, -88], [0.4, -78], [-3, -81]], DUNG),
    f([[-3.6, -89], [0.2, -92], [2, -88.4], [-1, -87.4]], "#ffe25a"), f([[4, -88.6], [6, -91.6], [8, -89.4], [6, -87.4]], "#ffe25a"), dot(0, -89.4, 0.9), dot(6, -89.6, 0.9), f([[-0.4, -83], [3, -84.4], [6.4, -83], [3.4, -78.6]], "#1b0705")), 202, 556, { scale: 1.6, turn: 15 });
}
// His fist round her, drawn over both.
const grip = () => group(F(limb([[128, 474], [154, 502], [182, 498]], [24, 20, 22], { cap: true }), "#1c110c"), [[176, 486], [179, 494], [179, 503], [174, 511]].map(([x, y], i) => F(limb([[x, y], [x + 16, y - 2 + i], [x + 26, y + 4 + i]], [8, 7.6, 4], { cap: true }), i % 2 ? "#3d2a1c" : "#2a1b12")), P.facet(joined([[140, 482, 0.5], [152, 490, 2], [161, 499, 1], [170, 495, 2.8], [148, 498, 1.4], [158, 487, 0.2], [177, 501, 1.8]].map(([x, y, a]) => [[-5, 0], [-1.6, -2.8], [3.6, -2], [5.4, 0], [3.6, 2], [-1.6, 2.8]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]))), "#8a5a2c", false));

// ── Gylf, a dog of gold with eyes of carnelian (p. 795) ──
function gylf() {
  const at = { x: 290, y: 604, scale: 1.4 }, S = 1.12 * 1.4, on = (x, y) => [290 + x * S, 604 + y * S], dog = retint(C.gylf(at), cast(["#7a4a0c", "#c8881a", "#f0b830", "#fbd65f", "#fff0a8", "#fff6cc"]));
  const gem = (x, y, r) => group(dot(...on(x, y), r * S * 1.45, "#5b3108"), f(P.poly(...on(x, y), r * S, 6), "#d11f16"), f([on(x - r * 0.5, y - r * 0.6), on(x + r * 0.2, y - r * 0.7), on(x - r * 0.1, y)], "#ffb39a"));
  const chased = (pts, w = 2, t = "#9a5f10") => l(pts.map((p) => on(...p)), w, t, [0.5, 0.2]);
  return group(dog, [[[-33, -44], [-22, -40], [-8, -39], [6, -40]], [[-30, -38], [-18, -34.6], [-6, -34], [6, -35]], [[10, -46], [18, -42], [24, -34]], [[16, -50], [24, -46], [29, -38]], [[-34, -30], [-28, -20], [-27, -10]], [[24, -36], [25, -22], [24.4, -8]], [[26, -72], [25, -62], [29, -54]]].map((p) => chased(p)), chased([[-37, -46.6], [-16, -48.6], [10, -50.6], [25, -58]], 4, "#fff6cc"), chased([[34, -77], [43, -76.4], [50, -68.6], [61, -65.6]], 3.4, "#fff6cc"), chased([[-31, -41], [-25, -34], [-28, -24]], 3, "#fff0a8"), chased([[20, -38], [22, -24], [22, -8]], 3, "#fff0a8"), gem(45.4, -69.8, 2.7));
}

// ── Uns sturdy and straight, the Earl Marshal older and frightened (p. 857) ──
const uns = () => dusk(figureOf("uns", "straight", { w: [29, 19, 19], top: "#b08d55", hose: "#6d5539" }, { x: 398, y: 612, scale: 2.14, tilt: -6 }), 0.12);
function escan() {
  const w = "#f4f1ea";
  return dusk(figureOf("escan", null, { hair: w, browTint: w, skin: ["#ead6bf", "#a98c76"], bent: 8, belly: 3, w: [26, 24, 23], top: "#4a6a4c", shadow: "#2b4030", mouth: "calm" }, { x: 462, y: 618, scale: 1.92, pose: { ...POSES.stand, hands: [[15, -46], [15, -71]] }, tilt: 7,
    // Wide eyes with much white in them, and every line of the face pulled down.
    over: (j) => { const [x, y] = j.neck, e = (u, r) => group(f([[x + u - r * 1.5, y - 10], [x + u - r * 0.3, y - 10.4 - r], [x + u + r * 1.3, y - 10.4], [x + u, y - 9.6 + r]], "#fdf8ea"), dot(x + u - 0.2, y - 10.2, r * 0.46), l([[x + u - r * 1.6, y - 10], [x + u - r * 0.3, y - 10.7 - r], [x + u + r * 1.4, y - 10.4]], 0.9)); return group(f([[x - 3, y - 14], [x + 9, y - 14], [x + 9, y - 6], [x - 2, y - 6]], "#ead6bf"), e(1.6, 2.1), e(7.4, 1.7), l([[x - 2.8, y - 12.6], [x + 0.6, y - 14.6], [x + 3.6, y - 16.2]], 1.3, "#6a5a4c"), l([[x + 5.6, y - 16], [x + 7.6, y - 14.6], [x + 9.6, y - 12.2]], 1.2, "#6a5a4c"), l([[x - 1.4, y - 7.4], [x + 0.4, y - 5], [x + 0.2, y - 2.6]], 0.9, "#8a6a55"), l([[x + 8.4, y - 7.4], [x + 7.8, y - 5], [x + 8, y - 3]], 0.8, "#8a6a55"), l([[x + 4.6, y - 10], [x + 6, y - 6.6], [x + 4, y - 6]], 0.8), l([[x + 2, y - 2], [x + 4.4, y - 3.6], [x + 6.6, y - 2]], 1.2, "#5b2a22")); } }), 0.12);
}

// ── Baki of earth, burning coals and the flesh of beasts (p. 858) ──
function baki() {
  const EARTH = ["#5a3d27", "#3a2618"], k = { skin: EARTH, top: EARTH[0], hair: "#c43a16", hairLight: OPAL.gold, rise: 15, wear: "nothing", ears: "leaf", lips: "#ff8a2c", glow: "#ffd84a", feet: "bare", hose: "bare" };
  return figureOf("baki", "aelf", k, { x: 526, y: 616, scale: 1.98, over: (j) => {
    const { hip, chest, legs, arms } = j, c = lerp(chest, hip, 0.36), rnd = dice(21);
    const meat = (pts, lines) => group(F(pts, "#a02c2a"), strokes(lines, 1.5, "#efc4ad")), coal = (x, y, r) => { const p = P.poly(x, y, r * 1.5, 6, rnd(0, 60)).map(([a, b]) => [a + rnd(-1, 1) * r * 0.5, b + rnd(-1, 1) * r * 0.5]); return group(facetted(p, "#120807"), facetted(p.map((q) => lerp(q, [x, y], 0.3)), "#e2501a"), facetted(p.map((q) => lerp(q, [x - r * 0.1, y + r * 0.1], 0.66)), "#ffcf52")); };
    return group(meat([plus(chest, -8, 1), plus(chest, 1, 3), plus(chest, 3, 11), plus(c, -1, 8), plus(c, -8, 5)], [[plus(chest, -6, 4), plus(chest, 1, 9)], [plus(chest, -7, 9), plus(chest, 0, 14)]]), meat([plus(hip, 1, -5), plus(hip, 8, -3), plus(legs[0][0], 3.6, -4), plus(legs[0][0], -2.6, 0), plus(hip, 2, 6)], [[plus(hip, 3, 0), plus(legs[0][0], 1, -4)], [plus(hip, 6, 0), plus(legs[0][0], 3, -7)]]), meat([lerp(arms[1][0], arms[1][1], -0.1), plus(arms[1][0], -3, 3), lerp(arms[1][0], arms[1][1], 0.7), plus(lerp(arms[1][0], arms[1][1], 0.5), 2.4, 0)], [[plus(arms[1][0], -0.8, 2), lerp(arms[1][0], arms[1][1], 0.55)]]),
      coal(...plus(c, 4.6, 4), 3.4), coal(...plus(hip, -4, 0), 3.6), coal(...plus(chest, 6.4, 3), 2.4), coal(...plus(legs[1][0], 0, -8), 2.6), coal(...plus(legs[1][1], 0.4, -9), 2.2), coal(...plus(legs[0][1], 0, -11), 2.2), coal(...plus(c, -2, 12), 2), coal(...plus(arms[0][0], 0, 4), 2.1),
      strokes([[plus(hip, -8, -3), plus(hip, -7, 5)], [plus(hip, -6.4, 5), plus(hip, -7.4, 13)], [plus(legs[1][0], -3, 2), plus(legs[1][0], -2, 8)], [plus(legs[0][0], 2, 4), plus(legs[0][0], 2.4, 11)]], 1.2, "#1d120b"));
  } });
}

// ── A great golden knight, who is Svon (p. 863) ──
function svon() {
  const gold = cast(GILT), knight = figureOf("svon", "knight", { w: [28, 18, 18], hat: "helm", hatTint: "#e8d9a0", trim: "#fff0a8", shield: { tint: "#a86a12", size: 0.001 }, hold: null, headScale: 1.02 }, { x: 610, y: 706, scale: 3.06, pose: { ...POSES.strike, hands: [[4, -58], [-21, -84]], tilt: 0 }, hold: "sword" });
  const shield = place(group(F([[-15, -17], [0, -20], [15, -17], [15.4, -2], [11, 11], [0, 22], [-11, 11], [-15.4, -2]], "#c58418"), f([[-15, -17], [-9, -18.4], [-9.6, 0], [-4, 18], [-11, 11], [-15.4, -2]], "#8f560f"), l([[-12.6, -14.6], [0, -17.2], [12.6, -14.6], [13, -2], [9.2, 9.6], [0, 18.8], [-9.2, 9.6], [-13, -2], [-12.6, -14.6]], 1.2, "#fff0a8", [1, 1]), swan("#fffbe6")), 632, 538, { scale: 1.95 });
  return group(retint(knight, (t, s) => (s.kind === "pen" && luma(t) < 0.2 ? "#5b3108" : gold(t))), shield);
}

// ── Morcaine: a woman to the hem, and below it a great snake (p. 876) ──
const COIL = smooth([[802, 530], [806, 552], [800, 574], [776, 586], [740, 580], [704, 566], [668, 570], [640, 584], [612, 590], [588, 580], [578, 562], [586, 546], [600, 548]], 7);
function morcaine() {
  const n = COIL.length - 1, wide = (i) => 44 * (1 - Math.max(0, i / n - 0.14) ** 1.25) + 2 - (i / n) * 6, SNAKE = "#27463d", body = limb(COIL, COIL.map((_, i) => wide(i)));
  const side = (i, s) => { const a = COIL[Math.max(0, i - 1)], b = COIL[Math.min(n, i + 1)], d = dist(a, b) || 1; return [COIL[i][0] - ((b[1] - a[1]) / d) * wide(i) * s, COIL[i][1] + ((b[0] - a[0]) / d) * wide(i) * s]; };
  const run = COIL.map((_, i) => i).filter((i) => i > n * 0.14), belly = [...run.map((i) => side(i, -0.5)), ...run.map((i) => side(i, -0.3)).reverse()];
  // The runes stand across the back, each of a stave and a twig or two.
  const RUNES = [[[0, 0.55, 0.25]], [[0.2, -0.3, 0.3], [-0.2, 0.1, -0.3]], [[0.35, 0, -0.3], [0.35, 0, 0.3]], [[0.1, 0.5, 0.3], [-0.3, 0.1, 0.3]], [[-0.35, 0.05, 0.3], [-0.35, 0.05, -0.3]]], cuts = [];
  for (let i = Math.round(n * 0.2), r = 0; i < n * 0.8; i += 5, r++) { const a = side(i, -0.16), b = side(i, 0.36), d = [COIL[i + 1][0] - COIL[i][0], COIL[i + 1][1] - COIL[i][1]], m = dist([0, 0], d) || 1, w = wide(i), at = (t, u) => { const p = lerp(a, b, 0.5 + t); return [p[0] + (d[0] / m) * w * u, p[1] + (d[1] / m) * w * u]; }, cutAt = (p, q) => cuts.push(P.pen([p, q], Math.max(1.3, w * 0.075), { tint: "#f1e79a", press: [1, 1] })); cutAt(a, b); RUNES[r % 5].forEach(([t, q, u]) => cutAt(at(t, 0), at(q, u))); }
  const lady = dusk(figureOf("morcaine", "princess", { feetHidden: true, tail: true, low: -13, flare: 7 }, { x: 800, y: 578, scale: 1.96, pose: { ...POSES.stand, hands: [[17, -48], [-16, -47]] } }), 0.1);
  return group(F(body, SNAKE), f(belly, "#5f8a68"), cuts, lady);
}

// ── Behind her curtain a fire with nobody in it (p. 877). Lothur's crown has the same three colours. ──
function inferno() {
  const X = 893, top = 312, foot = 616, tongue = (x, h, w, lean, t) => f(P.flame(X + x, foot, w, h, lean), t);
  const drape = (s) => { const at = (x, y) => [X + s * x, y]; return group(F([at(4, top), at(46, top), at(48, 420), at(43, 520), at(47, foot), at(27, foot), at(35, 520), at(37, 440), at(26, 372)], "#0b090d"), [[[14, top], [34, 386], [42, 470], [40, foot]], [[28, top], [40, 390], [42, 480], [42, foot]]].map((p) => l(p.map(([x, y]) => at(x, y)), 1.8, "#3b3442", [0.6, 0.3]))); };
  return group(f(K.box(X - 40, top, 80, foot - top), "#5c0d12"), [[-20, 190, 30, -8, "#c62a1c"], [20, 176, 30, 9, "#c62a1c"], [0, 236, 34, 5, "#c62a1c"], [-15, 128, 24, -4, "#f7a52b"], [16, 140, 24, 5, "#f7a52b"], [1, 172, 24, -3, "#ffd85c"], [-9, 84, 18, -3, "#3f7fd8"], [10, 92, 18, 4, "#3f7fd8"], [0, 54, 14, 1, "#a9d6ff"]].map((v) => tongue(...v)), drape(-1), drape(1));
}

// ── The queen, by moonlight no more than a child (p. 881) ──
const MOONLIGHT = [[[950, 312], [980, 312], [1006, 614], [930, 614]], [[960, 312], [972, 312], [990, 614], [946, 614]]];
const gaynor = () => group(MOONLIGHT.map((p, i) => facetted(p, i ? "#5d5476" : "#3a2c4c")), figureOf("gaynor", null, { s: 0.88, w: [15, 11, 13], headScale: 1.55, top: "#2c2a45", shadow: "#17162a", collar: null, belt: null, hat: null, hair: "#ffd95e", hairLight: "#fff6c4", skin: ["#fbf4ee", "#cfd0de"], eye: "#26306b", mouth: "calm", lips: "#a06a72", low: 0, flare: 9 }, { x: 968, y: 606, scale: 1.34, pose: { ...POSES.stand, hands: [[8, -48], [-2, -47]] } }));

// ── Ironmouth, for all his armour a bold knight (p. 885) ──
const ironmouth = () => dusk(figureOf("ironmouth", null, { back: null, hat: "cap", hatTint: STEEL.light, mail: STEEL.mail, rings: STEEL.light, hose: STEEL.mail, shoe: STEEL.dark, coat: "#8e2f2a", w: [29, 20, 19] }, { x: 1050, y: 614, scale: 2.12, pose: { ...POSES.strike, hands: [[17, -50], [-19, -90]], tilt: -4 } }), 0.1);

// ── Disiri, a puppet of moss, mud, twigs, bark and leaves (pp. 905, 908) ──
function disiri() {
  const MUD = "#5b4430", BARK = "#7d5a38", MOSS = "#6f8c3a", LEAF = "#8fbf45", rnd = dice(63);
  const stick = (a, b, w) => group(F(limb([a, lerp(a, b, 0.5).map((v, i) => v + (i ? 0 : 0.8)), b], [w, w * 0.72, w * 0.9]), BARK), strokes([[lerp(a, b, 0.2), lerp(a, b, 0.75)]], w * 0.24, "#3f2a1a")), knot = (p, r) => F(P.ellipse(...p, r, r, 8), MUD);
  const leaves = (list, w, t) => list.map(([a, b], i) => group(F(P.leaf(a, b, w, i % 2 ? 1.4 : -1.4), i % 3 === 1 ? shade(t, 0.8) : t), l([a, b], 0.8, shade(t, 0.55))));
  const hair = times(11, (i) => { const a = -168 + i * 15.6, r = 26 + (i % 3) * 7; return [P.polar(1, -88, 7, a), P.polar(1, -88, r * (1.05 - Math.abs(i - 5) * 0.035), a + rnd(-5, 5))]; });
  const hands = [[20, -46], [-20, -45]], elbows = [[15, -60], [-15, -60]], knees = [[6, -25], [-6, -25]], feet = [[8, -3], [-9, -2]];
  return place(group(strokes(hair, 2.6, BARK), leaves(hair.map(([a, b]) => [lerp(a, b, 0.35), [b[0] * 1.06, b[1] - 2]]), 7, LEAF),
    [0, 1].map((i) => [stick([i ? -4 : 4, -44], knees[i], 4.4), stick(knees[i], feet[i], 3.6), knot(knees[i], 2.7), strokes([[feet[i], plus(feet[i], i ? -7 : 8, 2)], [feet[i], plus(feet[i], i ? -2 : 3, 4)], [feet[i], plus(feet[i], i ? 3 : -2, 3)]], 1.8, BARK)]),
    [0, 1].map((i) => [stick([i ? -8 : 8, -72], elbows[i], 3.6), stick(elbows[i], hands[i], 3), knot(elbows[i], 2.3), strokes([-9, -4, 1, 6].map((d) => [hands[i], plus(hands[i], (i ? -1 : 1) * 1.6 + d * 0.7, 11 - Math.abs(d) * 0.3)]), 1.5, BARK)]),
    F([[-8.6, -73], [-9.6, -62], [-6, -52], [-8, -42], [0, -38], [8, -42], [6, -52], [9.6, -62], [8.6, -73], [0, -76]], MUD), f([[-8.6, -73], [-9.6, -62], [-6, -52], [-8, -42], [-2, -40], [-1, -56], [-4, -74]], "#3f2d1f"), [[-4, -66, 5, 3.4], [5, -58, 4, 3], [-3, -49, 4.4, 2.8]].map(([x, y, a, b]) => f(K.rough(P.ellipse(x, y, a, b, 8), { amp: 0.8, seed: Math.round(y * 3 + 400), levels: 1 }), MOSS)),
    leaves([[[-8, -44], [-13, -25]], [[-4, -42], [-5, -20]], [[1, -41], [1, -23]], [[5, -42], [7, -19]], [[8, -44], [14, -26]]], 7, MOSS), leaves([[[-6, -72], [-11, -61]], [[7, -72], [11, -62]]], 6, LEAF), stick([0, -74], [0, -80], 5),
    // The bold three-cornered face, now a clod with bark for cheeks.
    F([[-8, -95], [0, -99], [9, -95], [7, -86], [2.6, -77.6], [-4.4, -85]], MUD), f([[-8, -95], [-3, -97.6], [-3.4, -88], [1.6, -78.6], [-4.4, -85]], "#3f2d1f"), dot(-1.6, -89.6, 2.1, "#120b07", 2.6), dot(5, -89.8, 1.9, "#120b07", 2.4), l([[-0.8, -82.4], [2.2, -83.2], [4.6, -82.6]], 1.4, "#120b07", [0.6, 0.6]), l([[1.8, -90], [3, -86]], 1, "#2a1c12"), f(K.rough(P.ellipse(-5, -94, 3.4, 2.6, 7), { amp: 0.6, seed: 5, levels: 1 }), MOSS)), 1136, 610, { scale: 2.12 });
}

// ── The Valfather, a bright shadow and nothing more (p. 908) ──
const SHADE = [
  [[1192, 414], [1206, 408], [1216, 400], [1219, 384], [1228, 376], [1238, 377], [1246, 385], [1249, 399], [1262, 404], [1274, 411], [1262, 416], [1248, 418], [1248, 432], [1244, 440], [1254, 446], [1264, 456], [1270, 478], [1272, 520], [1278, 612], [1190, 612], [1198, 540], [1203, 500], [1200, 490], [1206, 462], [1214, 448], [1222, 441], [1217, 430], [1216, 418]],
  [[1183, 404], [1187, 404], [1189, 612], [1184, 612]], [[1212, 452], [1204, 468], [1194, 482], [1184, 486], [1183, 494], [1196, 494], [1210, 484], [1218, 470]]];
const HALO = [[1180, 396], [1206, 376], [1218, 363], [1238, 360], [1255, 373], [1272, 394], [1284, 412], [1270, 438], [1280, 476], [1286, 616], [1174, 616], [1174, 470]];
const valfather = () => group([[13, "#5f1713"], [5, "#a03a17"], [-1, "#e0812a"], [-10, "#f2b040"]].map(([d, t]) => f(d > 0 ? grow(HALO, d) : d ? HALO.map(([x, y]) => [1231 + (x - 1231) * (1 + d / 60), y - d]) : HALO, t)), SHADE.map((p) => f(p, "#fffbea")));

// ── Young Gerda at the last fire, and beside her a man whom nobody can explain (p. 908) ──
function gerda() {
  return group(F([[1262, 572], [1262, 555], [1300, 551], [1352, 541], [1356, 556], [1330, 574]], "#4a2d1c"), l([[1268, 562], [1300, 559], [1344, 550]], 1.8, "#7a4c2c"), figureOf("gerda", "young", {}, { x: 1288, y: 592, scale: 1.42, pose: "sit" }));
}
// He is a line round nothing, and the night is seen through him.
const ben = () => l([[1316, 529], [1311, 513], [1314, 499], [1325, 490], [1334, 485], [1333, 477], [1326, 468], [1325, 456], [1331, 447], [1341, 445], [1350, 451], [1352, 463], [1348, 473], [1344, 478], [1346, 485], [1357, 491], [1364, 503], [1366, 519], [1363, 532], [1359, 548]], 3.4, "#ffe9bd", [1, 1]);

module.exports = { org, uri, grip, gylf, uns, escan, baki, svon, morcaine, inferno, gaynor, ironmouth, disiri, valfather, gerda, ben };
