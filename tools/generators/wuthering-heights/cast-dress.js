// What the people of Wuthering Heights wear, as far down as the breast. 0, 0 is the pit of the neck, as
// in cast-head.js. Two fashions tell the two times apart: flat collars, neckcloths and kerchiefs from 1771
// to 1784, high collars and plain high-waisted gowns from 1797 to 1802.
"use strict";

const K = require("../../kit/shapes");
const { f, l, dot, mix } = require("./cast-head");
const { frill } = require("./cast-hair");
const { group, times } = K;

const cloth = (t, d = 0.6, u = 0.24) => ({ dark: mix(t, "#0c0808", 1 - d), mid: t, light: mix(t, "#ffe9cf", u) });
const LINEN = { dark: "#b3a78f", mid: "#e4dac4", light: "#f8f2e4" };
const low = 112; // where a bust ends

// The trunk in a coat or a gown. w is how broad, drop how the shoulders fall.
function trunk(c, w = 1, { drop = 0, fold = true, open = false } = {}) {
  const X = (x) => x * w, top = open ? [[X(-34), 2 + drop], [-20, 13], [0, 20], [17, 13], [X(31), 1 + drop]] : [[-14, -10], [14, -10]];
  return group(
    f([top[0], [X(-40), 6 + drop], [X(-64), 20 + drop], [X(-79), 48], [X(-86), 80], [X(-88), low], [X(80), low], [X(77), 78], [X(70), 46], [X(56), 18 + drop], [X(34), 5 + drop], ...top.slice(1).reverse()], c.mid),
    f([open ? [X(-34), 3 + drop] : [-14, -8], [X(-40), 6 + drop], [X(-64), 20 + drop], [X(-79), 48], [X(-86), 80], [X(-88), low], [X(-40), low], [X(-44), 76], [X(-36), 44], [X(-30), 20]], c.dark),
    f([[X(38), 10 + drop], [X(55), 20 + drop], [X(67), 46], [X(72), 74], [X(66), 78], [X(58), 50], [X(48), 30]], c.light),
    fold && group(l([[X(-52), 34], [X(-60), 60], [X(-60), 92], [X(-63), low]], 2.6, mix(c.dark, "#000000", 0.4)), l([[X(54), 34], [X(60), 62], [X(59), low]], 2.4, c.dark), l([[X(-72), 46], [X(-79), 74], [X(-81), low]], 2.6, c.mid)));
}
// Neckcloths: a stock, one with a fall of lace, a knotted one, a high one of 1800.
const NECKS = {
  stock: (c) => group(f([[-27, -26], [-12, -19], [6, -17], [17, -24], [20, -8], [16, 4], [-2, 9], [-24, 4], [-31, -8]], c.mid), f([[-27, -26], [-16, -20], [-14, 6], [-24, 4], [-31, -8]], c.dark), l([[-24, -14], [-6, -8], [18, -14]], 1.5, c.dark), l([[-26, -4], [-4, 1], [18, -5]], 1.5, c.dark), l([[-10, -15], [6, -13], [16, -18]], 2, c.light)),
  lace: (c) => group(f([[-7, 1], [10, 0], [18, 20], [25, 48], [16, 58], [6, 50], [-2, 57], [-9, 44], [-6, 20]], c.mid), f([[-7, 1], [0, 2], [2, 24], [-2, 57], [-9, 44], [-6, 20]], c.dark), l([[4, 6], [8, 26], [5, 48]], 1.4, c.dark), l([[10, 6], [16, 28], [17, 54]], 1.4, c.dark), l([[8, 5], [13, 26], [12, 48]], 2.2, c.light), NECKS.stock(c)),
  knot: (c) => group(NECKS.stock(c), f([[-4, 0], [10, -2], [18, 12], [26, 36], [14, 40], [4, 18]], c.mid), f([[6, 2], [-2, 14], [-12, 36], [-2, 40], [8, 20]], c.mid), l([[8, 6], [16, 20], [20, 36]], 1.4, c.dark), l([[2, 8], [-2, 22], [-6, 36]], 1.4, c.dark), f([[-5, -2], [4, -5], [12, -2], [11, 8], [3, 11], [-4, 7]], c.light), l([[-3, 5], [4, 8], [10, 5]], 1.3, c.dark)),
  high: (c) => group(f([[-29, -46], [-16, -30], [2, -24], [18, -30], [26, -44], [27, -24], [24, -4], [10, 8], [-16, 8], [-32, -4], [-34, -26]], c.mid), f([[-29, -46], [-18, -32], [-14, 8], [-32, -4], [-34, -26]], c.dark), f([[-30, -47], [-20, -36], [-15, -25], [-23, -23], [-32, -32]], c.light), f([[26, -45], [27, -32], [21, -25], [17, -30]], c.light), l([[-28, -20], [-4, -12], [25, -20]], 1.5, c.dark), l([[-28, -9], [-4, -1], [24, -10]], 1.5, c.dark), f([[-6, 0], [6, -4], [15, 0], [21, 18], [9, 14], [2, 12], [-9, 20]], c.mid), f([[-3, -3], [5, -6], [12, -3], [10, 7], [2, 9], [-3, 5]], c.light)),
  open: (c, k) => group(f([[-24, -10], [-34, 0], [-31, 18], [-12, 30], [6, 40], [22, 26], [30, 8], [22, -8], [16, 4], [6, 24], [-8, 14]], c.mid), f([[-24, -10], [-34, 0], [-31, 18], [-12, 30], [4, 40], [6, 26], [-8, 14]], c.dark), l([[22, -7], [27, 7], [18, 24]], 1.6, c.light), k?.loose && l([[4, 28], [2, 48], [6, 70]], 1.8, c.dark)),
  none: () => null,
};
// A coat over a waistcoat. collar is "flat", "high" or "cape"; neck names the neckcloth.
function coat({ tint, vest = "#6d5a40", collar = "flat", neck = "stock", w = 1, linen = LINEN, buttons = "#c9a45c", loose, velvet }) {
  const c = cloth(tint), v = cloth(vest), s = velvet ? cloth(velvet) : c, X = (x) => x * w;
  const lapel = collar === "high" ? [[[-26, -6], [X(-42), 14], [X(-46), 34], [X(-31), 41], [X(-34), 50], [-8, 84], [-6, 48], [-12, 16]], [[21, -4], [X(37), 12], [X(42), 30], [X(33), 37], [X(35), 46], [22, 80], [22, 44], [20, 14]]] : [[[-25, -4], [X(-37), 12], [X(-33), 46], [-13, 88], [-8, 50], [-12, 16]], [[20, -4], [X(34), 10], [X(37), 42], [24, 84], [23, 46], [20, 14]]];
  return group(trunk(c, w), f([[-12, 6], [6, 12], [21, 4], [25, 50], [25, low], [-10, low], [-11, 60]], v.mid), f([[-12, 6], [-2, 10], [0, 60], [2, low], [-10, low], [-11, 60]], v.dark), neck === "open" && f([[-9, 8], [6, 22], [18, 8], [15, 46], [4, 58], [-6, 46]], linen.mid),
    times(3, (i) => dot(10.5, 66 + i * 17, 2.6, buttons)), NECKS[neck](linen, { loose }), lapel.map((p, i) => group(f(p, i ? s.mid : s.dark), l(p.slice(1, 6), 1.8, i ? s.light : c.mid, [0.4, 0.2]))),
    collar === "flat" && group(f([[-27, -20], [-18, -8], [-13, 14], [-34, 16], [X(-42), 6], [-34, -8]], s.dark), f([[19, -16], [30, -4], [X(37), 8], [30, 15], [20, 12], [17, 0]], s.mid)),
    collar === "high" && group(f([[-33, -48], [-26, -40], [-21, -14], [-15, 10], [X(-40), 16], [-44, -8], [-42, -32]], s.dark), l([[-33, -47], [-27, -36], [-21, -12], [-15, 9]], 2.2, s.light), f([[27, -44], [35, -30], [37, -8], [X(37), 13], [21, 12], [24, -8], [27, -26]], s.mid), l([[27, -43], [27, -26], [23, -6]], 1.6, s.light)));
}
// The great-coat of a walk to Liverpool, with its cape (Ch. 4, ¶37).
function greatcoat({ tint, w = 1.06, neck = "stock", linen = LINEN }) {
  const c = cloth(tint), X = (x) => x * w;
  return group(trunk(c, w), NECKS[neck](linen), f([[-24, -4], [X(-50), 10], [X(-74), 34], [X(-82), 62], [X(-46), 66], [-6, 58], [2, 30], [-6, 10]], c.mid), f([[-24, -4], [X(-50), 10], [X(-74), 34], [X(-82), 62], [X(-54), 65], [X(-46), 36], [-26, 14]], c.dark), f([[20, -2], [X(44), 10], [X(66), 32], [X(72), 56], [X(40), 62], [8, 58], [4, 32], [12, 12]], c.mid), l([[X(-82), 62], [X(-46), 67], [-6, 58], [2, 30]], 2.4, c.light, [0.6, 0.3]), l([[X(72), 56], [X(40), 63], [8, 58]], 2.4, c.dark, [0.6, 0.4]),
    f([[-29, -30], [-20, -14], [-10, 12], [-30, 20], [X(-46), 8], [-42, -14]], c.dark), l([[-29, -29], [-20, -13], [-10, 11]], 2.2, c.light), f([[20, -24], [32, -12], [X(40), 6], [28, 18], [15, 13], [18, -2]], c.mid), dot(3, 74, 3.6, "#b98d4a"), dot(2, 96, 3.6, "#b98d4a"));
}
// A shirt and an open waistcoat, for work: Hareton without a coat (Ch. 2, ¶10).
const shirt = ({ vest = "#5b4631", linen = LINEN, w = 1, braces }) => { const v = cloth(vest), X = (x) => x * w; return group(trunk({ dark: linen.dark, mid: linen.mid, light: linen.light }, w), f([[X(-30), 6], [X(-44), 40], [X(-40), low], [-8, low], [-12, 60], [-16, 20]], v.dark), f([[X(30), 6], [X(42), 38], [X(42), low], [22, low], [24, 60], [22, 22]], v.mid), braces && null, NECKS.open(linen, { loose: true })); };

// Gowns. neck: "kerchief" (crossed on the breast), "round" (a frill at the collar-bone) or "high".
function gown({ tint, w = 0.8, neck = "kerchief", linen = LINEN, sash, stripe, plaid, puff }) {
  const c = cloth(tint), X = (x) => x * w;
  const checks = plaid && group([-58, -36, -14, 8, 30, 52].map((x) => l([[X(x), 34], [X(x * 1.06 + 2), 70], [X(x * 1.02), low]], 3.4, plaid[0], [0.8, 0.8])), [44, 66, 90].map((y) => l([[X(-78), y], [0, y + 9], [X(70), y - 1]], 3.2, plaid[1], [0.8, 0.8])));
  return group(trunk(c, w, { drop: 3, open: neck !== "high" }), stripe && times(9, (i) => l([[X(-62 + i * 15), 28 + Math.abs(i - 4) * 2], [X(-60 + i * 14.6), low]], 1.8, stripe, [0.8, 0.8])), checks,
    neck === "kerchief" && group(f([[-25, -8], [X(-48), 8], [X(-60), 24], [X(-46), 44], [-14, 66], [6, 84], [22, 66], [X(48), 40], [X(54), 20], [X(42), 6], [18, -8], [15, 4], [3, 26], [-12, 10]], linen.mid), f([[-25, -8], [X(-48), 8], [X(-60), 24], [X(-46), 44], [-14, 66], [6, 84], [6, 58], [-10, 40], [-20, 14]], linen.dark), l([[-28, 6], [-24, 30], [2, 62]], 1.6, linen.mid), l([[X(-46), 18], [-30, 40], [0, 70]], 1.5, mix(linen.dark, "#6a5d48", 0.35)), l([[24, 4], [24, 28], [10, 56]], 1.6, linen.dark), l([[X(42), 14], [32, 38], [12, 68]], 1.8, linen.light), f([[-2, 58], [8, 54], [16, 60], [12, 72], [2, 74], [-4, 66]], sash || linen.light)),
    neck === "round" && group(frill([[X(-36), 3], [-22, 15], [0, 22], [18, 15], [X(33), 3]], 8.4, linen), l([[-9, 30], [0, 62], [1, 82]], 2, c.dark), l([[-34, 26], [-20, 56], [-8, 82]], 2, mix(c.dark, "#000000", 0.2)), l([[32, 24], [22, 54], [10, 82]], 2, c.light), sash && f([[X(-79), 78], [-10, 88], [X(76), 75], [X(77), 88], [-8, 102], [X(-83), 92]], sash)),
    neck === "high" && group(f([[-25, -22], [-10, -14], [4, -12], [15, -19], [20, -4], [10, 9], [-14, 9], [-31, 0]], linen.mid), l([[-23, -17], [-6, -8], [16, -14]], 1.4, linen.dark), frill([[-26, -23], [-10, -14], [4, -12], [15, -20]], 6, linen), l([[-20, 14], [-24, 40], [-20, 62]], 2, c.dark), l([[14, 14], [18, 40], [14, 62]], 2, c.light), l([[-4, 14], [-5, 40], [-4, 64]], 2, c.dark), sash && f([[X(-77), 58], [-6, 70], [X(74), 56], [X(75), 67], [-6, 82], [X(-80), 70]], sash)),
    puff && group([[-62, 38, 17, 21], [57, 34, 13, 19]].map(([x, y, a, b], i) => group(f([[X(x) - a, y - 6], [X(x), y - b], [X(x) + a, y - 8], [X(x) + a * 1.04, y + b * 0.7], [X(x), y + b], [X(x) - a * 1.1, y + b * 0.7]], i ? c.mid : c.dark), l([[X(x) - 3, y - b + 4], [X(x) - 6, y], [X(x) - 3, y + b - 3]], 1.8, i ? c.dark : c.mid), l([[X(x) + 5, y - b + 5], [X(x) + 7, y], [X(x) + 5, y + b - 4]], 1.8, i ? c.light : c.mid)))));
}
// Things laid over a gown: a light shawl, a dairymaid's cloak, a cloak lined with fur.
function shawl({ tint, w = 0.84 }) { const c = cloth(tint), X = (x) => x * w; return group(f([[-30, -6], [X(-52), 6], [X(-74), 28], [X(-92), 70], [X(-94), low], [-26, low], [-16, 84], [-30, 44], [-27, 16]], c.mid), f([[-30, -6], [X(-52), 6], [X(-74), 28], [X(-92), 70], [X(-94), low], [X(-66), low], [X(-58), 60], [-40, 22]], c.dark), f([[22, -4], [X(46), 6], [X(66), 26], [X(82), 66], [X(84), low], [26, low], [22, 84], [32, 46], [28, 16]], c.mid), [[-34, 14, -38, 60, -30, 108], [-46, 20, -56, 62, -52, 108]].map((p) => l([[p[0], p[1]], [p[2], p[3]], [p[4], p[5]]], 1.8, c.light)), [[34, 14, 42, 56, 36, 108], [46, 18, 58, 60, 56, 108]].map((p) => l([[p[0], p[1]], [p[2], p[3]], [p[4], p[5]]], 1.8, c.dark))); }
function cloak({ tint, fur, hood, w = 0.92, clasp = "#c9a45c" }) {
  const c = cloth(tint), X = (x) => x * w, F = fur && { dark: mix(fur, "#3b2a1c", 0.42), mid: fur, light: mix(fur, "#fff6e4", 0.45) };
  const roll = fur && group(f([[-34, -30], [-47, -18], [X(-54), 6], [-42, 24], [-22, 38], [2, 44], [24, 36], [38, 20], [42, 2], [34, -16], [25, -20], [23, -4], [10, 12], [-10, 12], [-24, -4], [-27, -24]], F.mid), f([[-34, -30], [-47, -18], [X(-54), 6], [-42, 24], [-22, 38], [-18, 22], [-32, 4], [-31, -20]], F.dark), K.group(times(26, (i) => { const t = i / 25, x = -46 + 88 * t, y = 26 * Math.sin(Math.PI * t) + (t < 0.5 ? -8 : -4); return l([[x, y - 4], [x + (t - 0.5) * 5, y + 5], [x + (t - 0.5) * 12, y + 12]], 1.6, i % 3 ? F.light : F.dark); })));
  return group(trunk(c, w * 1.08), [[-54, 30, -60, 70, -58, low], [-26, 40, -28, 76, -24, low], [26, 38, 30, 76, 30, low]].map((p) => l([[X(p[0]), p[1]], [X(p[2]), p[3]], [X(p[4]), p[5]]], 2.6, c.dark)), l([[X(10), 44], [X(12), 78], [X(8), low]], 2.6, mix(c.dark, "#000000", 0.35)), l([[X(46), 34], [X(54), 72], [X(52), low]], 2, c.light),
    hood && group(f([[-30, -30], [-50, -20], [-58, 4], [-40, 20], [-10, 22], [8, 26], [30, 16], [38, 0], [26, -14], [16, -2], [0, 10], [-18, 4]], c.mid), f([[-30, -30], [-50, -20], [-58, 4], [-40, 20], [-24, 12], [-32, -8]], c.dark)), roll, !fur && dot(4, 20, 4, clasp));
}

module.exports = { cloth, LINEN, trunk, coat, greatcoat, shirt, gown, shawl, cloak, NECKS };
