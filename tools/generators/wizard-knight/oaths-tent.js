// The king's tent on the eve of the last battle, in the angle above the crossed swords. The king
// holds out Eterne in her jewelled scabbard, whom he never could draw; Able holds out the narrow
// sword, whose gray light fills the tent (The Wizard, pp. 899-900). Her dead kneel on either side.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GOLD, MADDER, VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { flat, lifted, shaded } = require("./oaths-fields");
const { small, mesh } = require("./oaths-borne");
const { helm, PALE, RIDER } = require("./oaths-dead");
const { group, times } = K;
const { lerp } = P;

const FLOOR = 340, MID = 858, TOP = 42, EAVES = 158, WIDE = 172;
const both = (half) => [...half.map(([x, y]) => [MID + x, y]), ...half.slice().reverse().map(([x, y]) => [MID - x, y])];
const CLOTH = MADDER.red, DARK = MADDER.dark, DEEP = "#8c1f28";
function tent() {
  const roof = (t, y) => { const q = (y - TOP) / (EAVES - TOP); return MID + t * WIDE * (0.05 + 0.95 * q ** 1.35); };
  const slope = (a, b, tint) => f([[roof(a, TOP), TOP], ...times(6, (i) => { const y = TOP + ((EAVES - TOP) * (i + 1)) / 6; return [roof(b, y), y]; }), ...times(6, (i) => { const y = EAVES - ((EAVES - TOP) * i) / 6; return [roof(a, y), y]; })], tint);
  const scallop = times(13, (i) => { const a = MID - WIDE - 5 + (i * (2 * WIDE + 10)) / 13, w = (2 * WIDE + 10) / 13; return [[a, EAVES - 3], [a + w, EAVES - 3], [a + w, EAVES + 10], [a + w / 2, EAVES + 19], [a, EAVES + 10]]; });
  return group(
    // the back wall in the gray light, and the light as it falls from the drawn sword
    flat(both([[0, 150], [150, 150], [150, 420], [0, 440]]), "#59616e"), flat(both([[0, 168], [104, 176], [120, 420], [0, 440]]), "#7c858f"), flat(both([[0, 196], [66, 214], [84, 420], [0, 440]]), "#a4acb3"), flat(both([[0, 226], [34, 238], [48, 420], [0, 440]]), "#ced4d7"),
    // the carpet in the angle of the blades
    flat(both([[0, 318], [150, 318], [150, 420], [0, 450]]), lifted(DEEP)), shaded(both([[0, 318], [150, 318], [150, 420], [0, 450]])), P.strokes(times(9, (i) => [[MID - 128 + i * 32, 324], [MID - 150 + i * 37.5, 420]]), 2.4, GOLD.dark), l([[MID - 148, 322], [MID, 321], [MID + 148, 322]], 3, GOLD.leaf, [1, 1]),
    // curtains drawn aside
    [1, -1].map((s) => group(F([[104, 160], [122, 210], [112, 250], [124, 262], [136, 330], [142, 410], [176, 410], [170, 160]].map(([x, y]) => [MID + s * x, y]), CLOTH), f([[150, 160], [156, 250], [158, 410], [176, 410], [170, 160]].map(([x, y]) => [MID + s * x, y]), DARK), l([[118, 170], [136, 210], [126, 250]].map(([x, y]) => [MID + s * x, y]), 2, DARK), l([[134, 168], [148, 214], [134, 252]].map(([x, y]) => [MID + s * x, y]), 2, DARK), l([[130, 266], [144, 320], [150, 400]].map(([x, y]) => [MID + s * x, y]), 2, DARK), l([[109, 251], [126, 257], [150, 248], [172, 236]].map(([x, y]) => [MID + s * x, y]), 5, GOLD.leaf, [1, 1]))),
    F([[roof(0, TOP), TOP - 4], ...times(6, (i) => { const y = TOP + ((EAVES - TOP) * (i + 1)) / 6; return [roof(1, y), y]; }), ...times(6, (i) => { const y = EAVES - ((EAVES - TOP) * i) / 6; return [roof(-1, y), y]; })], CLOTH),
    slope(-1, -0.62, DARK), slope(-0.24, 0.14, "#cf4a42"), slope(0.6, 1, DEEP), [-0.62, -0.24, 0.14, 0.6].map((t) => l(times(6, (i) => { const y = TOP + ((EAVES - TOP) * i) / 5; return [roof(t, y), y]; }), 2, GOLD.dark, [0.6, 1])),
    F(P.joined(scallop).slice(0, 0).concat([[MID - WIDE - 5, EAVES - 4], [MID + WIDE + 5, EAVES - 4], ...scallop.slice().reverse().flatMap(([, , c, d, e], i) => (i ? [d, e] : [c, d, e]))]), GOLD.leaf), l([[MID - WIDE - 3, EAVES + 2], [MID, EAVES + 2.5], [MID + WIDE + 3, EAVES + 2]], 3.4, MADDER.red, [1, 1]),
    F(P.circle(MID, TOP - 6, 7, 9), GOLD.leaf));
}
// One of the dead on his knees, his helm bowed.
function kneeler(x, s) {
  const c = PALE[1], at = (pts) => pts;
  return K.place(group(F(at([[-6, -48], [-17, -40], [-20, -22], [-26, -2], [22, -1], [24, -18], [12, -24], [13, -40], [6, -48]]), c[1]), f([[-17, -40], [-20, -22], [-26, -2], [-12, -2], [-10, -24], [-9, -40]], c[2]), l([[-8, -20], [6, -18], [20, -14]], 1.6, c[3]), F([[-5, -48], [-16, -44], [-21, -36], [-14, -30], [-7, -38]], c[0]), F(P.limb([[8, -40], [17, -29], [24, -31]], [9, 8, 5], { cap: true }), c[1]), K.place(helm(c, "round"), 3, -50, { scale: 1, turn: 24 })), x, FLOOR + 4, { scale: 0.86, flip: s < 0 });
}
const men = () => {
  const king = { x: MID - 64, y: FLOOR + 12, scale: 1.36, pose: { ...C.POSES.reach, hands: [[27, -62], [17, -57]], tilt: 0 } }, you = { state: "returned", x: MID + 66, y: FLOOR + 14, scale: 1.34, flip: true, pose: { ...C.POSES.reach, hands: [[27, -54], [16, -47]], tilt: 0 } };
  const a = C.spots("arnthor", king), b = C.spots("able", you), palm = ([x, y], tint) => F(P.ellipse(x, y + 2, 6, 4.6, 8), tint);
  const [gx, gy] = lerp(b.hand, b.far, 0.5), at = (u, v) => [gx + u * 0.985 + v * 0.17, gy - u * 0.17 + v * 0.985]; // the narrow sword, its hilt toward the king
  const gleams = P.strokes([-14, 4, 24, 44, 62].flatMap((u) => [1, -1].map((s) => [at(u, 8 * s), at(u + (u - 24) * 0.12, (s > 0 ? 15 : 19) * s)])), 2.2, "#f4f7f6");
  return group(kneeler(MID - 124, 1), kneeler(MID + 126, -1),
    C.person("arnthor", king), C.person("able", { ...you, bare: true }),
    mesh([[a.hand[0] - 4, a.hand[1] + 2], [a.hand[0] - 7, a.hand[1] + 34], [a.hand[0] + 10, a.hand[1] + 50], [a.far[0] - 2, a.far[1] + 30], [a.far[0], a.far[1] + 3]], 6),
    small([a.far[0] + 10, a.far[1] - 5], [a.hand[0] - 40, a.hand[1] - 3], { sheathed: true, long: 78, w: 13 }), palm(a.far, "#fae8d8"), palm(a.hand, "#fae8d8"),
    gleams, F(P.blade(at(-22, 0), at(74, 0), 7.4, 0.12), "#c9d0d4"), l([at(-16, 0), at(50, 0)], 1.5, "#66717b", [1, 1]), l([at(-22, -11), at(-22, 11)], 4, "#c9d4da", [1, 1]), l([at(-24, 0), at(-40, 0)], 4.6, VELLUM.white, [1, 1]), F(P.circle(...at(-43, 0), 3.6, 8), "#dfe7ea"), palm([b.far[0] - 1, b.far[1] + 1], "#f3d2b0"), palm(b.hand, "#f3d2b0"));
};
// Not one of the thousand will stoop for him, Arnthor fears (II p. 898). They ride by, high over
// the tent, in the color of the night.
const RAMP = ["#33456f", "#4c6189", "#6f86a8", "#93a9c4", "#b9cadb"];
const pale = (part) => ({ ...part, structures: part.structures.map((s) => { if (!s.tint) return s; const [r, g, b] = [1, 3, 5].map((i) => parseInt(s.tint.slice(i, i + 2), 16)); return { ...s, tint: RAMP[Math.min(4, Math.floor((0.3 * r + 0.59 * g + 0.11 * b) / 52))] }; }) });
function maidens() {
  const one = (x, y, scale, turn) => K.place(pale(C.horse({ rider: "alvit", pose: "leap", x: 0, y: 0, riderPose: { hip: [0, -62], chest: [2, -90], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[31, -72], [24, -80]] } })), x, y, { scale, turn });
  const far = [[1016, 66, 0.34, -10], [1262, 52, 0.3, -12], [1334, 86, 0.24, -14]].map(([x, y, s, turn]) => K.place(f(RIDER, "#4c6189"), x, y, { scale: s, turn }));
  return group(far, one(1124, 158, 0.56, -8));
}
module.exports = { tent, men, maidens, FLOOR, MID };
