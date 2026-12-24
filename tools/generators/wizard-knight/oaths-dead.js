// The knights who bore Eterne before Able. They rise out of her upper edge. Those in front have
// faces, each his own and empty about the eyes; behind them faces fail, then there is a helm with
// nothing in it, and at the back only a rank of points in the mist. One has taken off his helm
// (The Knight, p. 425), and one holds his sword over his head, as the first of them did before the
// dragon (p. 423). Farther off, their long ships and those who ride down out of the snow.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { head, F, f, l, dot } = require("./cast-head");
const { eterne } = require("./oaths-swords");
const { lifted } = require("./oaths-fields");
const { group, times, dice } = K;

const rise = (x, up) => [x, eterne.at(x, -58) - up];
const HOLLOW = "#38425c";
// Four depths of pale: light, middle, shadow, line.
const PALE = [["#f3f7f7", "#dbe4e9", "#a9b8c5", "#7d8ea0"], ["#c9d4dc", "#b3c0cc", "#8b9baf", "#66768c"], ["#93a2b5", "#8494a9", "#6b7b93", "#4f5d77"], ["#66758d", "#5d6b84", "#525f79", "#48546e"]];

// Shoulders, breast and arms down to the waist, about the neck at 0, 0; the blade hides the rest.
function bust([light, mid, dark, ink], { mail, plates, belt, hem = 74 } = {}) {
  return group(
    F([[-5, 0], [-14, 4], [-20, 12], [-21, 32], [-17, hem], [17, hem], [19, 32], [18, 12], [12, 4], [6, 0]], mid),
    f([[-14, 4], [-20, 12], [-21, 32], [-17, hem], [-8, hem], [-11, 32], [-9, 12]], dark),
    mail && P.strokes(times(18, (i) => { const r = Math.floor(i / 3), x = -10 + (i % 3) * 9 + (r % 2 ? 4.4 : 0), y = 16 + r * 7.6; return [[x, y], [x + 2.8, y + 1]]; }), 1.5, ink),
    plates && [18, 29, 40, 51].map((y, i) => l([[-15 + i * 0.4, y], [0, y + 4], [15 - i * 0.4, y - 0.6]], 1.4, ink, [0.4, 0.4])),
    belt && l([[-17, 50], [0, 53.6], [17, 49]], 3.4, light, [1, 1]),
    F([[-5, 1.4], [-13, 2], [-22, 8], [-24.4, 18], [-16, 21], [-9, 14]], light), l([[-22, 14.6], [-15.6, 16.6], [-9.6, 11]], 1, ink), F([[6, 1.4], [12, 2], [20, 8], [22, 17], [15, 19.6], [8, 13]], mid));
}
const blade = (a, b, w, [light, mid, dark, ink]) => { const d = K.dist(a, b), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1], u[0]], on = (s, t) => [a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t];
  return group(F(P.blade(a, b, w, 0.13), light), l([on(4, 0), on(d * 0.8, 0)], w * 0.26, dark), l([on(0, -w * 1.9), on(0, w * 1.9)], w * 0.72, mid, [1, 1]), l([a, on(-w * 2.6, 0)], w * 0.6, ink, [1, 1]), dot(...on(-w * 3, 0), w * 0.46, light)); };
const armUp = (from, elbow, hand, [light, mid, dark]) => group(F(P.limb([from, elbow, hand], [11, 9, 6], { cap: true }), mid), F(P.circle(...hand, 4, 8), light));

const bare = ([light, , dark, ink]) => ({ skin: [light, dark], hair: "#cfdae0", hairLight: "#ffffff", glow: HOLLOW, void: true, pink: false, lips: "#5c6c80", browTint: "#6f8093" });
// x along the blade, how far the neck stands over her edge, size, face, and what he does.
const FRONT = [
  { x: 306, up: 116, s: 2.2, k: { style: "long", beard: "#eaf0f2", beardLong: 2.5, beardDark: "#a5b4c1", old: true, brow: "hard", tilt: 7 }, dress: { plates: true, belt: true },
    more: (c) => group(K.place(helm(c, "tall"), 24, 62, { scale: 0.92, turn: 12 }), F(P.limb([[-19, 14], [-15, 42], [10, 52]], [11, 9, 6], { cap: true }), c[1]), F(P.circle(12, 53, 4, 8), c[0])) },
  { x: 398, up: 116, s: 2.05, k: { style: "short", hat: "cap", hatTint: "#dfe8ec", beard: "#cfdae0", brow: "hard", nose: "broken" }, dress: { mail: true, belt: true },
    behind: (c) => group(armUp([-17, 8], [-31, -8], [-22, -30], c), blade([-22, -31], [8, -76], 6, c)) },
  { x: 486, up: 102, s: 1.86, k: { style: "page", mouth: "calm", tilt: -4 }, dress: { plates: true },
    more: (c) => group(blade([21, 26], [24, -46], 5.4, c), F(P.limb([[-19, 14], [-12, 38], [18, 34]], [11, 9, 6], { cap: true }), c[1]), F(P.circle(20.6, 32, 4, 8), c[0])) },
  { x: 563, up: 82, s: 1.56, k: { style: "thinning", beard: "#dbe4e9", beardLong: 1.4, brow: "hard", old: true, scar: null }, dress: { mail: true, belt: true },
    behind: (c) => blade([-25, 30], [-31, -40], 5.4, c) },
  { x: 628, up: 62, s: 1.24, k: { hat: "coif", hatTint: "#cfdae0", mouth: "grim", nose: "hook" }, dress: { mail: true } },
];
const front = () => group(FRONT.slice().reverse().map(({ x, up, s, k, dress, more, behind }) => { const c = PALE[0], [a, b] = rise(x, up), { tilt = 0, ...face } = k; return K.place(group(behind?.(c), bust(c, dress), K.place(head({ ...bare(c), ...face }, true), 0, 0, { turn: tilt }), more?.(c)), a, b, { scale: s }); }));

// Helms with nothing in them, of old make.
const HELMS = {
  tall: [[-10, 4], [-10.4, -12], [-6.4, -22], [0.6, -30], [7.6, -22], [11, -12], [10.4, 4], [4, 7], [-4, 7]],
  round: [[-10, 4], [-10.6, -12], [-7, -21], [0.6, -24.6], [8, -21], [11, -12], [10.4, 4], [4, 6], [-4, 6]],
  flat: [[-10, 5], [-10, -21], [-8, -24], [9, -24], [11, -21], [10.6, 5], [4, 8], [-4, 8]],
  crest: [[-10, 4], [-10.6, -12], [-12, -25], [-3, -35], [9, -34], [6, -29], [8, -21], [11, -12], [10.4, 4], [4, 7], [-4, 7]],
};
const helm = ([light, mid, dark], kind = "round") => group(F(HELMS[kind], mid), f([[-10, 4], [-10.4, -12], [-6.4, -21], [-2.6, -20], [-5.4, -8], [-4, 6]], dark), f([[-5, -11], [-1.4, -13.6], [2.4, -11.4], [6, -13.6], [9.4, -11], [9, -6.4], [4.6, -6.6], [4.2, 1.6], [1.4, 1.6], [1, -6.6], [-4, -6.4]], HOLLOW), l([[-6, -17.6], [1, -19.4], [8, -17.6]], 1.2, light));
const second = () => group([[250, 214, 1.7, "tall"], [350, 206, 1.7, "crown"], [443, 190, 1.6, "face"], [527, 160, 1.42, "crest"], [597, 128, 1.2, "face"], [660, 88, 0.96, "round"]].reverse().map(([x, up, s, kind], i) => {
  const c = PALE[1], [a, b] = rise(x, up), face = kind === "face" || kind === "crown";
  return K.place(group(i % 2 ? blade([26, 34], [32, -44], 5, c) : blade([-25, 30], [-37, -40], 5, c), bust(c, { hem: Math.min(112, up / s + 4), ...(i % 2 ? { plates: true } : { mail: true }) }), face ? head({ ...bare(c), style: "page", hair: "#a3b2bf", hairLight: "#dbe4e9", ...(kind === "crown" ? { hat: "crown", hatTint: "#dbe4e9" } : {}) }, false) : helm(c, kind)), a, b, { scale: s });
}));
const third = () => group([[196, 262, 1.42, "round"], [272, 282, 1.42, "crest"], [345, 280, 1.36, "flat"], [420, 262, 1.28, "tall"], [494, 236, 1.14, "round"], [562, 198, 0.98, "tall"]].reverse().map(([x, up, s, kind], i) => {
  const c = PALE[2], [a, b] = rise(x, up);
  return K.place(group(blade([24, 30], [28 + (i % 3) * 5, -42], 4.6, c), bust(c, { hem: Math.min(120, up / s + 4) }), helm(c, kind)), a, b, { scale: s });
}));
// A rank of helms and points, one plane for them all.
const far = () => { const rnd = dice(4), c = PALE[3]; return group(times(12, (i) => { const x = 138 + i * 31 + rnd(-6, 6), s = 1.2 - i * 0.034, [a, b] = rise(x, 280 + 40 * Math.sin((Math.PI * i) / 11) + rnd(-10, 10)); return K.place(group(f(P.joined([[[17, 40], [18, -52 - rnd(0, 16)], [20.4, 40]]]), c[0]), f([[-20, 60], [-20, 12], [-8, 2], [-9.6, -12], [-6, -21], [1, i % 3 ? -30 : -24], [8, -21], [10.6, -12], [9, 2], [19, 11], [19, 60]], c[i % 2 ? 1 : 0]), f([[-4, -10], [1, -12], [6, -10], [5, -1], [-3, -1]], "#48546e")), a, b, { scale: s }); })); };
// What they rise in: breath off the black edge, and the mist that has already closed over some.
const breath = () => { const rnd = dice(9); return group(times(15, (i) => { const x = 268 + i * 27 + rnd(-6, 6), y = eterne.at(x, -54), h = rnd(26, 70) * (1 - i * 0.035), s = rnd(4, 9) * (i % 2 ? 1 : -1); return f(P.limb([[x, y + 10], [x + s * 0.4, y - h * 0.3], [x - s * 0.6, y - h * 0.62], [x + s, y - h]], [15, 11, 6, 0.3]), ["#b7c5d0", "#dbe4e9", "#93a2b5"][i % 3]); })); };
const closing = () => group([[24, 236, 588, 34, "#384259"], [96, 300, 612, 42, "#39435a"], [30, 268, 634, 40, "#3f4862"], [130, 276, 580, 24, "#3a445c"], [60, 262, 662, 40, "#3a4159"], [16, 200, 612, 26, "#3a4159"]].map(([x0, x1, y, w, tint]) => { const finger = P.limb([[x0, y + 4], [x0 + (x1 - x0) * 0.3, y], [x0 + (x1 - x0) * 0.66, y + 2], [x1, y - 3]], [0.6, w * 0.86, w, 0.6]); return group(f(finger, lifted(tint)), times(2, () => P.shadow(finger))); }));

// Long ships with many oars like wings and embroidered sails (The Wizard, p. 748).
const ship = (x, y, s, sail, sign) => K.place(group(
  f([[-46, -8], [-50, -26], [-42, -18], [-34, -6], [0, -2], [32, -6], [42, -20], [50, -30], [47, -10], [36, 6], [0, 10], [-36, 6]], "#7e8da2"), P.strokes(times(11, (i) => [[-32 + i * 6.4, 1], [-44 + i * 8.6, 21]]), 1.7, "#93a2b5"),
  f([[-1.4, -4], [-1, -66], [1.4, -66], [1.6, -4]], "#66758d"), f([[-25, -62], [0, -64], [26, -62], [31, -40], [27, -20], [0, -15], [-25, -20], [-20, -42]], sail), f(sign, "#a9b8c5")), x, y, { scale: s });
const ships = () => group(ship(204, 344, 0.62, "#7d6470", P.star(3, -40, 9, 4, 4)), ship(82, 396, 0.92, "#5f7f78", P.crescent(4, -40, 9, 0.3)), ship(155, 322, 0.38, "#8f8468", P.diamond(3, -40, 6, 9)));
// Those who gallop down out of the snowy sky (p. 821).
const RIDER = [[-58, 6], [-44, -4], [-36, -16], [-20, -20], [-14, -22], [-17, -38], [-12, -48], [-13, -58], [-7, -66], [-1, -58], [-1, -49], [5, -42], [22, -52], [52, -78], [24, -44], [6, -32], [6, -20], [18, -22], [28, -36], [36, -42], [38, -48], [42, -41], [56, -28], [54, -22], [42, -26], [36, -14], [34, -4], [52, 0], [48, 14], [44, 4], [26, 2], [4, 0], [-12, 2], [-26, 14], [-46, 26], [-34, 10], [-34, 0], [-46, 6]];
const riders = () => { const rnd = dice(12); return group([[74, 470, 0.56, 20, "#76859b"], [128, 452, 0.42, 16, "#66758d"], [62, 536, 0.72, 24, "#8b9baf"]].map(([x, y, s, turn, tint]) => K.place(f(RIDER, tint), x, y, { scale: s, turn })), P.facet(P.joined(times(34, () => P.diamond(rnd(24, 230), rnd(322, 590), rnd(1.2, 2.2)))), "#a9b8c5", false)); };

module.exports = { front, second, third, far, breath, closing, ships, riders, rise, helm, PALE, HELMS, RIDER };
