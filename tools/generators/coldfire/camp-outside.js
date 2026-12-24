// What stands outside the ring: the ship on its plateau, Ian Casca's clearing, and the edge of the wood in the southwest.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const N = require("./camp-night");
const F = require("./camp-people");
const { group, times, dice } = K;
const { f, flat, l, NIGHT } = N;
const { FIRE } = C.TINT;

const SHIP = [198, 548];
// The landing ship, a pale capsule on short legs, with everything in it that they had from Earth (Ch. 16 and 17).
function ship() {
  const [x, y] = SHIP, hull = [[-24, 0], [-27, -14], [-20, -36], [-8, -50], [0, -53], [8, -50], [20, -36], [27, -14], [24, 0]].map(([a, b]) => [x + a, y - 8 + b]);
  return group([[128, 96, "#1c1a38"], [96, 78, "#331d33"], [66, 62, "#5e2529"], [44, 48, "#94381f"]].map(([a, b, t]) => f(K.arc(x, y + 8, a, b, 180, 360, 16), t)), [[-18, 30, 74, -8], [16, 34, 96, 8], [0, 26, 116, 2]].map(([d, w, h, k]) => f(P.flame(x + d, y - 6, w, h, k), FIRE.deep)), [[-15, 20, 50, -5], [14, 22, 68, 5], [0, 17, 84, 2]].map(([d, w, h, k]) => f(P.flame(x + d, y - 6, w, h, k), FIRE.hot)),
    f(hull, "#1c1018"), f([[x - 24, y - 8], [x - 27, y - 22], [x - 20, y - 44], [x - 8, y - 58], [x - 12, y - 36], [x - 16, y - 8]], "#d98a4a"), f([[x - 7, y - 8], [x - 10, y - 26], [x - 2, y - 40], [x + 5, y - 31], [x + 12, y - 36], [x + 10, y - 8]], FIRE.light), P.strokes([[[x - 20, y - 9], [x - 28, y + 4]], [[x - 7, y - 9], [x - 9, y + 3]], [[x + 8, y - 9], [x + 10, y + 3]], [[x + 20, y - 9], [x + 28, y + 4]]], 4, "#1c1018"),
    flat([[x - 112, y + 26], [x - 74, y + 6], [x - 30, y + 1], [x + 40, y + 2], [x + 80, y + 9], [x + 120, y + 26]], "#0d0a17"), l([[x - 62, y + 5], [x - 28, y + 1.6], [x + 36, y + 2.4], [x + 66, y + 7]], 2.4, "#a4532c", [0.1, 0.1]));
}
const spruce = (x, y, h, rnd) => { const w = h * 0.24, out = [[x - w * 0.12, y]]; for (let i = 0; i < 6; i++) { const t = i / 6, a = w * (1 - t) ** 0.8; out.push([x - a * rnd(0.85, 1.15), y - h * (0.08 + t * 0.86)], [x - a * 0.44, y - h * (0.15 + t * 0.86)]); } out.push([x + rnd(-2, 2), y - h * 1.06]); for (let i = 5; i >= 0; i--) { const t = i / 6, a = w * (1 - t) ** 0.8; out.push([x + a * 0.44, y - h * (0.15 + t * 0.86)], [x + a * rnd(0.85, 1.15), y - h * (0.08 + t * 0.86)]); } return [...out, [x + w * 0.12, y]]; };
const stand = (list, seed, tint) => { const rnd = dice(seed); return flat(P.joined(list.map(([x, y, h]) => spruce(x, y, h * rnd(0.88, 1.1), rnd))), tint); };
// The forest comes close to the camp in the north, and begins half a mile away in the southwest (Ch. 4).
const woods = () => stand([...times(15, (i) => [-6 + i * 22, 662 - i * 2.4, 82 - i * 2.6])], 4, "#0a1a44");
const grove = () => stand(times(11, (i) => [-10 + i * 32, 836 - Math.abs(i - 5) * 3, 190 - i * 6]), 7, "#09173c");
const CASCA = [150, 884];
function clearing() {
  const [x, y] = CASCA;
  return group(f(P.ellipse(x + 20, y, 130, 24, 20), "#16141f"), f(P.ellipse(x + 34, y, 84, 15, 18), "#33241f"), P.pen(times(22, (i) => { const a = (i / 21) * Math.PI * 2; return [x + 14 + Math.cos(a) * 92, y + Math.sin(a) * 16]; }), 2.6, { tint: "#cfc4b4", press: [0.8, 0.8] }),
    f([[x + 44, y + 2], [x + 40, y - 12], [x + 52, y - 18], [x + 88, y - 18], [x + 96, y - 10], [x + 92, y + 3]], "#4a3a34"), P.glow(P.circle(x + 68, y - 30, 26, 14), "#ffd98a"), P.glow(P.circle(x + 68, y - 30, 13, 12), "#ffd98a"), f(P.flame(x + 68, y - 21, 7, 16, 1), "#ffe3a0"), f([[x + 60, y - 24], [x + 63, y - 18], [x + 73, y - 18], [x + 76, y - 24]], "#a98660"),
    C.person("ian-casca", { state: "altar", x, y, scale: 0.86, light: "lamp", from: [1, -0.2], hands: [[36, -96], [-30, -94]], elbows: [-1, 1], open: [1, 1], head: -10, fine: true }));
}
function trees() {
  return group(stand([[-20, 980, 200], [22, 994, 150]], 9, NIGHT.tree), stand([[1300, 930, 150], [1336, 936, 260], [1376, 948, 340], [1412, 960, 330], [1352, 972, 180]], 11, NIGHT.tree));
}
// Tia has gone out of the light toward the trees (Ch. 3 and 4). The last of it lies on the grass where she stands.
const TIA = [1222, 906];
const spill = () => group([[96, 26, "#28304f"], [66, 17, "#3d4260"], [38, 9, "#565873"]].map(([a, b, t]) => f(P.ellipse(TIA[0] + 2, TIA[1] - 1, a, b, 20), t)));
// What cries has not been seen by anybody. The cry comes out of the dark between the trunks, thin as smoke.
const CRY = [1378, 838];
function cry() {
  const wave = (a, p, y1, x1) => times(9, (i) => { const u = i / 8; return [CRY[0] + (x1 - CRY[0]) * u, CRY[1] + (y1 - CRY[1]) * u + Math.sin(u * 8.6 + p) * a * (0.3 + u)]; });
  return group(l(wave(11, 0.6, 806, 1258), 5, "#5d5f83", [0.2, 0.2]), l(wave(9, 2.6, 852, 1254), 5, "#5d5f83", [0.2, 0.2]), l(wave(10, 0, 828, 1244), 5.4, "#a9abc6", [0.15, 0.4]), l(wave(10, 0, 827, 1246), 2.2, "#f0f0f8", [0.1, 0.5]));
}
const tia = () => { const [x, y] = TIA; return group(f([[x - 4, y], [x + 8, y - 3], [x + 60, y + 14], [x + 74, y + 22], [x + 44, y + 18]], "#0c0c18"), F.one("tia", { x, y, scale: 1.12, light: "lamp", from: [-1, -0.5], fine: true, chest: [2, -82], hands: [[4, -69], [10, -72]], head: 5 })); };

module.exports = { grove, spill, ship, woods, clearing, trees, cry, tia, SHIP, CASCA, TIA };
