// What is carved over the door: crumbling griffins, shameless little boys, the date 1500 and the name Hareton
// Earnshaw (Ch. 1, ¶12). A griffin has the beak, the ears and the claws of an eagle and the tail of a lion.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { cut } = require("./lettering");
const { f, l } = require("./cast-room");
const { group, box } = K;

const C = { back: "#8fa3b0", dark: "#1a2129", low: "#3d4f5c", mid: "#c1d0d8", light: "#eef4f6", deep: "#5f7585" };
// It sits and looks right, 46 wide and 40 high, with its feet on the line y = 0.
function griffin(c = C) {
  return group(l([[-17, -5], [-24, -8], [-25, -17], [-20, -22]], 2.6, c.mid, [1, 0.8]), f([[-23, -21], [-17, -26], [-15, -21], [-19, -19]], c.mid), // the tail and its tuft
    f([[-6, -20], [-17, -34], [-14, -39], [-7, -36], [-4, -39], [1, -34], [4, -36], [6, -27], [3, -16]], c.light), [[-13, -35, -3, -20], [-6, -35, 0, -20], [1, -33, 2, -20]].map(([a, b, x, y]) => l([[a, b], [x, y]], 1.4, c.low, [0.6, 1])), // the wing
    f([[-18, 0], [-20, -8], [-14, -17], [-4, -20], [5, -24], [11, -20], [10, -10], [7, 0], [2, 0], [2, -7], [-4, -8], [-3, 0]], c.mid), f([[-18, 0], [-19, -7], [-13, -12], [-7, -9], [-5, 0]], c.deep), l([[-3, -9], [3, -8], [8, -13]], 1.3, c.low),
    f([[3, -22], [4, -31], [9, -37], [7, -42], [12, -38], [18, -36], [24, -32], [25, -26], [21, -28.4], [17, -28], [14, -23], [11, -17], [5, -17]], c.light), f([[17, -34.6], [24, -32], [25, -26], [21, -28.6], [17, -29]], c.deep), f(P.circle(13.4, -33, 1.4, 6), c.dark), l([[6, -20], [9, -27]], 1.3, c.low), // the head and the hooked beak
    l([[8, -15], [16, -17], [20, -13]], 3.6, c.mid, [1, 0.8]), [[24, -14], [23, -10.6], [19.4, -9]].map((p) => l([[20, -13.4], p], 1.7, c.light, [1, 0.3])), [[-7, 1.4], [-3.4, 1.8], [7, 1.6], [10.4, 1.2], [3.6, 1.8]].map(([a, b]) => l([[a - 1.6, -1.6], [a, b]], 1.7, c.light, [1, 0.3])));
}
// Head and shoulders of a boy who puts out his tongue, wrapped in a cloth of stone.
function boy() {
  const c = C;
  return group(f([[-9, 0], [-9.4, -7], [-5, -11], [5, -11], [9.4, -7], [9, 0]], c.mid), f([[-9, 0], [-9.4, -7], [-3, -10], [4, 0]], c.deep), l([[-6, -10], [1, -5], [8, -3]], 1.4, c.light), f(P.ellipse(0, -18.6, 7, 7.8, 12), c.light), f([[-7, -19], [-5.6, -13], [-1, -11], [-2.4, -17], [-3, -24]], c.mid), [[-6, -24], [-2.4, -27], [2.4, -27], [6, -24], [-7.4, -20], [7.4, -20]].map(([x, y]) => f(P.circle(x, y, 2.9, 7), c.deep)), [[-2.6, -19.4], [2.8, -19.4]].map(([x, y]) => f(P.circle(x, y, 1.1, 6), c.dark)), l([[-3.4, -14.8], [0, -13.6], [3.6, -15]], 1.3, c.dark), f([[-1, -14.2], [2, -14.2], [1.8, -11], [0.4, -10.2], [-0.8, -11.2]], c.deep));
}
function carved(x, y, w, h) {
  const m = x + w / 2, row = y + 46;
  return group(f(box(x - 5, y + h - 1, w + 10, 7), "#17202a"), f(box(x, y, w, h), C.back), l([[x, y + 1.4], [x + w, y + 1.4]], 3, C.light), l([[x, y + h - 2], [x + w, y + h - 2]], 3, C.deep), l([[x + 3, row + 2], [x + w - 3, row + 2]], 1.6, C.deep),
    K.place(griffin(), x + 25, row, { flip: true }), K.place(griffin(), x + w - 25, row), K.place(boy(), m - 34, row), K.place(boy(), m + 34, row, { flip: true }), [[[-1, 60], [6, 63], [9, 69], [15, h], [-1, h]], [[w * 0.4, -1], [w * 0.47, -1], [w * 0.45, 4], [w * 0.42, 5]], [[w + 1, 52], [w - 5, 56], [w - 4, 62], [w + 1, 64]]].map((p) => f(p.map(([a, b]) => [x + a, y + b]), "#33434f")), // where it has crumbled away
    cut("1500", m, y + 34, 17, { w: 2.6, dark: C.dark, light: C.light, shake: 0.05 }), cut("HARETON EARNSHAW", m, y + h - 9, 14, { w: 2.5, dark: C.dark, light: C.light, shake: 0.06, seed: 3 }));
}
module.exports = { carved, griffin, boy };
