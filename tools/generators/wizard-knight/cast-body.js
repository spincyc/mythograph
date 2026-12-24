// Bodies, clothes, shields and weapons for the people of The Wizard Knight. cast.js says who
// has which. A grown person is 100 units high with the feet on 0, and looks a little to the
// right, so the near arm is the one on the left of the picture and the shield hangs on the far one.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { INK, GOLD, GREEN, STEEL, VELLUM } = require("./common");
const { head, F, f, l, dot } = require("./cast-head");
const { group, shade, times, dist } = K;
const { limb, strokes, lerp } = P;

const plus = ([x, y], dx, dy) => [x + dx, y + dy];
const about = ([x, y], deg, part) => (deg ? K.place(K.place(part, -x, -y), x, y, { turn: deg }) : part);

// ---- poses ----
// hip and chest are the middles of the hips and of the shoulders. legs and hands are [far, near]:
// a leg is [knee, ankle, how far the foot turns] and a hand is where it goes; the elbow follows.
const POSES = {
  stand: { hip: [0, -47], chest: [0, -75], legs: [[[5.4, -25], [6.4, -3]], [[-4.6, -25], [-6, -3]]], hands: [[14.6, -44], [-14.6, -43]] },
  walk: { hip: [0, -46.4], chest: [2.6, -74], legs: [[[10, -27], [14, -3.4], -6], [[-3.4, -24], [-14.6, -8.4], 34]], hands: [[18, -54], [-15, -51]] },
  sit: { hip: [0, -28], chest: [-1, -56], legs: [[[18, -28], [20, -3]], [[13, -26], [12, -3]]], hands: [[17, -33], [9, -32]] },
  kneel: { hip: [-2, -25], chest: [0.6, -53], legs: [[[13, -24], [13, -3]], [[-1, -4], [-19, -8], 82]], hands: [[17, -50], [14, -47]] },
  reach: { hip: [0, -47], chest: [1.6, -75], legs: [[[7, -26], [10, -3]], [[-5, -25], [-9, -3]]], hands: [[26, -88], [-12, -50]] },
  strike: { hip: [0, -46], chest: [2.4, -73], legs: [[[11, -27], [15, -3]], [[-6, -24], [-13, -3.6]]], hands: [[21, -58], [-15, -95]], tilt: -3 },
  point: { hip: [0, -46.6], chest: [1.6, -74.4], legs: [[[8, -26], [11, -3]], [[-6, -25], [-10, -3]]], hands: [[14, -56], [22, -66]] },
  fly: { hip: [-3, -46], chest: [6, -72], legs: [[[-9, -28], [-24, -16], 58], [[-14, -32], [-31, -24], 66]], hands: [[28, -84], [-14, -62]], tilt: -10 },
};
const joints = (k, { pose = "stand", to, reach, tilt, x = 0, y = 0, scale = 1, flip } = {}) => {
  const at = typeof pose === "string" ? POSES[pose] : { ...POSES.stand, ...pose };
  if (!at) throw Error(`No pose ${pose}. Choose from ${Object.keys(POSES).join(", ")}`);
  const own = pose === "stand" && k.stands ? { ...at, ...k.stands } : at, size = scale * k.s, sh = k.w[0], { hip, chest } = own, bent = k.bent || 0, top = plus(chest, bent * 0.7, bent * 0.5);
  const home = (p) => [((p[0] - x) / size) * (flip ? -1 : 1), (p[1] - y) / size], shoulders = [plus(top, sh * 0.4, 3), plus(top, -sh * 0.42, 3.6)];
  const hands = [reach ? home(reach) : own.hands[0], to ? home(to) : own.hands[1]], up = 14.4, low = 15.6;
  const arms = hands.map((h, i) => {
    const a = shoulders[i], d = Math.min(dist(a, h) || 1, up + low - 0.3), hand = lerp(a, h, d / (dist(a, h) || 1)), t = (d * d + up * up - low * low) / (2 * d), bow = Math.sqrt(Math.max(0, up * up - t * t));
    const ux = (hand[0] - a[0]) / d, uy = (hand[1] - a[1]) / d, side = (own.elbows?.[i] ?? 1) * (i ? 1 : -1) * (h[1] < a[1] - 10 ? -1 : 1) * (i && h[0] > a[0] + 6 ? 1 : 1);
    return [[a[0] + ux * t - uy * bow * side, a[1] + uy * t + ux * bow * side], hand];
  });
  return { hip, chest: top, legs: own.legs, shoulders, arms, tilt: tilt ?? own.tilt ?? 0, neck: plus(top, 1 + bent * 0.6, -4.6 + bent * 0.3) };
};

// ---- shields and arms ----
// What stands on a shield, about 20 units across.
const DEVICES = {
  dragon: (t) => group(f([[1, 1], [-1, -5], [-9.4, -9], [-8, -4.4], [-9.6, 0.4], [-6, 0], [-5.6, 3.4], [-2, 2.4]], t), l([[2.6, -7.4], [-0.6, -3.6], [3, 0.6], [4.4, 5], [-1, 8.4], [-5.4, 6.4], [-4.6, 10.4]], 4, t, [0.7, 0.1]), f([[1, -8.6], [3, -11], [5.4, -10.4], [9.4, -8], [5.4, -7.4], [8.4, -5.6], [3.4, -5.4]], t), strokes([[[4.4, 3], [8.6, 4.8]], [[1, 7.6], [2.6, 11.4]]], 1.5, t)),
  griffin: (t) => group(f([[-1, 9], [-2.6, 3], [-9, 5], [-9, -7], [-5, -4], [-2.4, -5], [-1, -10], [3, -9], [5, -7], [2.4, -5.4], [4.4, -3], [9, -7], [9, 5], [2.6, 3], [2, 9]], t)),
  swan: (t) => group(f([[-8, 3], [-5, -2], [0, -1.4], [3, 0], [3, -5], [1.4, -8], [3, -10.6], [6, -9], [8.4, -7.4], [5.6, -7], [6, -2], [6, 4], [2, 7.6], [-4, 7]], t)),
  tree: (t) => group(f([[-1.6, 10], [-1, 2], [-7, 3], [-8, -3], [-5, -5], [-4, -9], [1, -10], [5, -8], [7, -4], [8, 1], [4, 3], [1, 2], [1.6, 10]], t)),
  lion: (t, red) => group(f([[-1, -9.6], [2.6, -11.6], [6, -10], [6, -8.2], [8.6, -7], [6.6, -5], [4, -4.6], [3, -2], [0, 2], [-3, 3], [-5, 0.6], [-3.4, -5]], t), l([[1, -3.4], [5, -3.4], [9, -5.4]], 2, t, [1, 0.8]), l([[0, -0.4], [4, 1], [7.6, -1]], 2, t, [1, 0.8]), l([[-2, 1], [2.4, 4.4], [1.4, 8.4], [5, 9]], 2.6, t, [1, 0.7]), l([[-3.6, 1], [-4.4, 6], [-7.4, 9], [-4, 10]], 2.6, t, [1, 0.7]), l([[-4, 1.6], [-8.6, 1.4], [-7.4, -4], [-10, -7]], 1.4, t, [1, 0.8]), red && [[9.4, -5.6], [8, -1.2], [5.6, 9], [-3.4, 10]].map(([x, y]) => dot(x, y, 1.3, red))),
  leopard: (t, on) => group(DEVICES.lion(t), [[1, -9.6], [3.6, -7], [0.6, -5.6], [-1.6, -2.4], [1, -1.6], [-3, 0.8], [-5.6, 5], [2, 5]].map(([x, y]) => dot(x, y, 0.8, on || INK))),
  nykr: (t) => group(f([[-8, 7], [-3, 2], [-4, -3], [-1, -9], [4, -9.4], [8, -5], [4, -5], [3, -1], [6, 3], [3, 8], [0, 5], [-4, 9]], t)),
  sun: (t) => group(f(P.star(0, -1, 11, 5.6, 9), t), dot(0, -1, 5, shade(t, 1.12))),
};
const SHIELD = [[-11, -13], [0, -15], [11, -13], [11.4, -2], [8, 8], [0, 16], [-8, 8], [-11.4, -2]];
const shield = ({ tint, device, on = INK, claws, rim }, turn = 0) => K.place(group(F(SHIELD, tint), f([[-11, -13], [-6, -14.2], [-6.6, 0], [-3, 13], [-8, 8], [-11.4, -2]], shade(tint, 0.78)), rim && l([...SHIELD, SHIELD[0]].map(([x, y]) => [x * 0.86, y * 0.86]), 1.2, rim, [1, 1]), device && DEVICES[device](on, claws)), 0, 0, { turn });

// Things for the hand, drawn about the fist at 0, 0.
const THINGS = {
  // Black mottled with silver, gold at the hilt (v1 pp. 422, 426).
  eterne: (len = 46) => group(F(P.blade([0, -4], [0, -len], 5, 0.12), "#aeb8bf"), f(P.blade([0, -4], [0, 2 - len], 3.2, 0.12), "#1c1a22"), strokes(times(7, (i) => [[i % 2 ? -1 : 1, -8 - (i * (len - 16)) / 7], [i % 2 ? 0.8 : -0.8, -11 - (i * (len - 16)) / 7]]), 1.2, "#dfe5e8"), l([[-6.4, -3.6], [0, -4.4], [6.4, -3.6]], 2.6, GOLD.leaf, [1, 1]), l([[0, -3], [0, 6]], 2.4, GOLD.dark, [1, 1]), dot(0, 7, 2, GOLD.leaf)),
  sword: (len = 42) => group(F(P.blade([0, -4], [0, -len], 3.8, 0.12), STEEL.light), l([[0, -6], [0, -len * 0.7]], 0.7, STEEL.dark), l([[-6, -3.6], [6, -3.6]], 2.4, GOLD.dark, [1, 1]), l([[0, -3], [0, 6]], 2.2, VELLUM.brown, [1, 1]), dot(0, 7, 1.9, GOLD.dark)),
  // Sword Breaker is a mace that looks like a sword (v1 p. 320).
  breaker: () => group(F([[-2, -4], [-2.2, -36], [0, -38], [2.2, -36], [2, -4]], STEEL.dark), l([[0, -6], [0, -35]], 0.9, STEEL.light), l([[-5, -3.6], [5, -3.6]], 2.4, VELLUM.brown, [1, 1]), l([[0, -3], [0, 6]], 2.2, VELLUM.dark, [1, 1])),
  spear: (len = 104) => group(l([[0, len * 0.45], [0, -len * 0.5]], 2.2, VELLUM.brown, [1, 1]), F([[0, -len * 0.5 - 13], [3.4, -len * 0.5 - 3], [0, -len * 0.5 + 2], [-3.4, -len * 0.5 - 3]], STEEL.light)),
  staff: (len = 100) => l([[0.6, len * 0.47], [-0.4, 0], [0.8, -len * 0.5]], 2.8, VELLUM.brown, [1, 0.9]),
  goldstaff: (len = 106) => group(l([[0, len * 0.44], [0, -len * 0.5]], 2.4, GOLD.leaf, [1, 1]), F(P.circle(0, -len * 0.5 - 2, 3.4, 8), GOLD.light)),
  distaff: () => group(l([[0, 26], [0, -20]], 1.8, VELLUM.brown, [1, 1]), F([[-3, -14], [-6.4, -24], [-3, -34], [1, -38], [4.6, -33], [6.6, -23], [3, -14]], VELLUM.white), l([[-4.6, -22], [0, -19.6], [5, -23]], 0.9, VELLUM.dun), l([[-4, -29], [0, -26.6], [4.6, -30]], 0.9, VELLUM.dun)),
  bow: () => group(l([[-3, -32], [5, -18], [3.4, 0], [5, 18], [-3, 32]], 2.4, VELLUM.brown, [0.7, 0.7]), l([[-3, -32], [-3.4, 0], [-3, 32]], 0.6, VELLUM.white, [1, 1])),
  branch: () => group(l([[1, 26], [0, 0], [-2, -28]], 2.6, "#c4682a", [0.9, 0.3]), strokes([[[0, 12], [4, 8]], [[0, 2], [-4, -3]], [[-0.6, -8], [3, -13]], [[-1, -17], [-4, -21]]], 1.3, "#c4682a")),
  hammer: () => group(l([[0, 14], [0, -18]], 2.6, VELLUM.brown, [1, 1]), F(K.box(-8, -26, 16, 9), STEEL.dark)),
};

// ---- the body ----
const mailRings = (at, sh, wa, rows, fine, tint) => strokes(times(rows * 4, (i) => { const r = Math.floor(i / 4), t = 0.12 + (r * 0.86) / rows, w = sh * 0.42 - (r / rows) * (sh - wa) * 0.4, u = -w + ((i % 4) + (r % 2 ? 0.7 : 0.2)) * (w / 1.9); return [at(t, u), at(t + 0.03, u + 1.8)]; }), 1, tint);

function foot([x, y], turn, k, near) {
  const bare = k.feet === "bare", tint = bare ? k.skin[near ? 0 : 1] : near ? k.shoe : shade(k.shoe, 0.72);
  return about([x, y], turn, group(F([[x - 3, y - 3.6], [x + 2.6, y - 3.6], [x + 6.4, y - 0.4], [x + 9.6, y + 1.2], [x + 9.2, y + 3], [x - 3.4, y + 3]], tint), k.claws && strokes([[[x + 8, y + 1.4], [x + 12, y + 2.6]], [[x + 5, y + 1.6], [x + 8.6, y + 3.4]]], 1.3, INK)));
}
function leg(k, hip, [knee, ankle, turn = 0], near) {
  const w = k.w[2] / 17, tint = k.hose === "bare" ? k.skin[near ? 0 : 1] : near ? k.hose : shade(k.hose, 0.76), from = plus(hip, near ? -k.w[2] * 0.2 : k.w[2] * 0.2, 0), boots = k.boots;
  return group(foot(ankle, turn, k, near), F(limb([from, lerp(from, knee, 0.5), knee, lerp(knee, ankle, 0.4), ankle], [10.6 * w, 9.4 * w, 7 * w, 7 * w, 4.4 * w]), tint),
    boots && F(limb([lerp(knee, ankle, 0.22), lerp(knee, ankle, 0.5), plus(ankle, 0, 1)], [8.6 * w, 7.8 * w, 6 * w]), near ? boots : shade(boots, 0.72)), k.garter && near && l([plus(lerp(knee, ankle, 0.06), -3.6 * w, 0), plus(lerp(knee, ankle, 0.06), 3.6 * w, 0.4)], 1.3, k.garter, [1, 1]), k.furry && strokes(times(10, (i) => { const p = lerp(from, ankle, 0.34 + i * 0.06), s = i % 2 ? 1 : -1; return [plus(p, s * 2.2 * w, -1), plus(p, s * 4.3 * w, 2.4)]; }), 1.3, k.furry));
}
function arm(k, shoulder, [elbow, hand], near) {
  const big = Math.sqrt(k.w[0] / 24), skin = k.skin[near ? 0 : 1], sleeve = k.sleeve ?? k.top, bare = sleeve === "bare", cloth = bare ? skin : near ? sleeve : shade(sleeve, 0.76), u = dist(elbow, hand) || 1, d = [(hand[0] - elbow[0]) / u, (hand[1] - elbow[1]) / u], n = [-d[1], d[0]];
  const palm = plus(hand, d[0] * 2.6, d[1] * 2.6), glove = k.glove ? (near ? k.glove : shade(k.glove, 0.76)) : skin, end = lerp(elbow, hand, 0.84);
  return group(
    F(limb([lerp(elbow, hand, 0.7), hand, palm], [4 * big, 5.2 * big, 3.6 * big]), glove), k.claws && strokes([-1.4, 0, 1.4].map((s) => [plus(palm, n[0] * s, n[1] * s), plus(palm, d[0] * 5 + n[0] * s * 1.7, d[1] * 5 + n[1] * s * 1.7)]), 1.4, INK), k.fingers && strokes([-1.5, -0.4, 0.8, 1.8].map((s) => [plus(hand, n[0] * s, n[1] * s), plus(hand, d[0] * k.fingers + n[0] * s * 2.4, d[1] * k.fingers + n[1] * s * 2.4)]), 1.5, skin),
    k.wide ? F([plus(shoulder, -3.6, -1.6), plus(shoulder, 4, -1.8), lerp(elbow, hand, 0.8), plus(lerp(elbow, hand, 0.7), n[0] * 2 - 1, 9 * k.wide), plus(elbow, -2 - d[0] * 2, 8 * k.wide), plus(elbow, -4, 0)], cloth) : F(limb([shoulder, elbow, end], [9 * big, 7.4 * big, 5.6 * big], { cap: true }), cloth),
    !bare && near && l([plus(shoulder, -1.6, 5), plus(elbow, 0.4, 1.4), lerp(elbow, hand, 0.55)], 0.9, shade(cloth, 0.62)), k.furry && strokes(times(12, (i) => { const p = i < 5 ? lerp(shoulder, elbow, 0.36 + i * 0.13) : lerp(elbow, hand, (i - 5) * 0.12), s = i % 2 ? 1 : -1; return [plus(p, s * 1.8 * big, -1), plus(p, s * 4.4 * big, 2.2)]; }), 1.3, k.furry), k.cuff && l([plus(end, -n[0] * 3.4, -n[1] * 3.4), plus(end, n[0] * 3.4, n[1] * 3.4)], 1.8, k.cuff, [1, 1]), k.irons && l([plus(lerp(elbow, hand, 0.8), -n[0] * 3.6, -n[1] * 3.6), plus(lerp(elbow, hand, 0.8), n[0] * 3.6, n[1] * 3.6)], 2.8, STEEL.dark, [1, 1]));
}

function clothes(k, j, fine) {
  const { hip, chest } = j, [sh, wa, hi] = k.w, d = dist(chest, hip), ax = [(hip[0] - chest[0]) / d, (hip[1] - chest[1]) / d], at = (t, u) => [chest[0] + ax[0] * d * t + ax[1] * u, chest[1] + ax[1] * d * t - ax[0] * u];
  const dark = k.shadow || shade(k.top, 0.7), bust = k.woman ? 1.4 : 0, bel = k.belly || 0;
  const torso = (tint) => F([at(-0.12, -3.4), at(0.02, -sh * 0.42), at(0.16, -sh * 0.5), at(0.5, -sh * 0.42 - bel * 0.4), at(0.76, -wa * 0.52 - bel), at(1.04, -hi * 0.5 - bel * 0.6), at(1.06, hi * 0.5 + bel * 0.8), at(0.78, wa * 0.52 + bel * 1.3), at(0.42, sh * 0.42 + bust + bel * 0.4), at(0.16, sh * 0.48), at(0, sh * 0.4), at(-0.12, 5)], tint);
  const side = (tint) => f([at(0.02, -sh * 0.42), at(0.16, -sh * 0.5), at(0.5, -sh * 0.42 - bel * 0.4), at(0.76, -wa * 0.52 - bel), at(1.04, -hi * 0.5 - bel * 0.6), at(1.04, -hi * 0.16 - bel * 0.3), at(0.7, -wa * 0.2 - bel * 0.4), at(0.3, -sh * 0.2)], tint);
  // A skirt from the waist to a hem at height low, over legs that may stand, walk, sit or kneel.
  const [far, near] = j.legs, sits = far[0][0] - hip[0] > 12 && far[0][1] - hip[1] < 6, kneels = (near[2] || 0) > 60 && !k.flying;
  const skirt = (tint, low, flare, shadowed = shade(tint, 0.7), slit) => {
    const w0 = wa * 0.52 + bel * 1.2, short = low < -14, tall = low - hip[1];
    const xs = [near, far].map(([kn, an]) => (low < kn[1] ? hip[0] + ((kn[0] - hip[0]) * tall) / (kn[1] - hip[1] || 1) : kn[0] + ((an[0] - kn[0]) * (low - kn[1])) / (an[1] - kn[1] || 1)));
    const wideHem = low > -22 ? hi * 0.5 + bel + 3 : 0, a = Math.min(Math.min(...xs) - flare, hip[0] - wideHem), b = Math.max(Math.max(...xs) + flare, hip[0] + wideHem), m = (a + b) / 2;
    if (sits) return group(F([at(0.78, -w0), at(1.1, -hi * 0.6), plus(near[0], -8, 7), [near[1][0] - flare * 0.7, short ? near[0][1] + 13 : low], [far[1][0] + flare * 0.6, short ? far[0][1] + 13 : low], plus(far[0], 5.6, 1), plus(far[0], 1, -5.6), at(1, hi * 0.5), at(0.78, w0)], tint), l([at(1, 1), plus(near[0], 1, -1), [near[1][0] + 1, (short ? near[0][1] + 12 : low) - 1]], 1, shadowed));
    if (kneels) return group(F([at(0.78, -w0), at(1.1, -hi * 0.62), [near[1][0] - (short ? -8 : 2), -5], [near[1][0] + (short ? 10 : 2), short ? -4 : 0], [far[0][0] - 2, short ? -8 : 0], plus(far[0], short ? 3 : 6, short ? 6 : 24), plus(far[0], 5, 0), plus(far[0], 0, -5.4), at(1, hi * 0.52), at(0.78, w0)], tint), l([at(1, 0), [hip[0] + 2, hip[1] + 14]], 1, shadowed));
    const fold = (u, v, w) => { const p = at(0.86, hi * 0.42 * u), q = [m + ((b - a) / 2) * v, low - 1.4]; return l([p, lerp(p, q, 0.5), q], w, shadowed); };
    const cut = slit ? [[m + 3, low + 1.2], [m + 0.8, low - 8], [m - 1.6, low + 1.2]] : [[m, low + 1.6]];
    return group(F([at(0.76, -w0), at(1.06, -hi * 0.52 - bel * 0.7), lerp(at(1.06, -hi * 0.54), [a, low], 0.55), [a, low], ...cut.slice().reverse(), [b, low], lerp(at(1.06, hi * 0.54), [b, low], 0.55), at(1.06, hi * 0.52 + bel), at(0.76, w0)], tint),
      f([at(0.78, -w0), at(1.06, -hi * 0.52 - bel * 0.7), [a, low], [a + (b - a) * 0.24, low + 0.8], at(1.1, -hi * 0.2)], shadowed), fold(0.1, -0.12, 1), fold(0.7, 0.5, 0.9), k.hemTint && l([[a + 0.8, low - 1.6], [m, low], [b - 0.8, low - 1.6]], 2, k.hemTint, [1, 1]));
  };
  const belt = (tint, w = 2.4, t = 0.78) => l([at(t, -wa * 0.54 - bel), at(t + 0.03, 0), at(t, wa * 0.54 + bel * 1.3)], w, tint, [1, 1]);
  const legs = j.legs.map((v, i) => leg(k, hip, v, !!i)), bits = [];
  if (k.wear === "gown") bits.push(!k.tail && foot(far[1], far[2] || 0, k, false), !kneels && !k.tail && foot(near[1], near[2] || 0, k, true), torso(k.top), side(dark), skirt(k.top, k.low ?? -2.4, k.flare ?? 6, dark));
  else if (k.wear === "mail") bits.push(legs, skirt(k.mail || STEEL.mail, -23, 5, shade(k.mail || STEEL.mail, 0.66), true), torso(k.mail || STEEL.mail), side(shade(k.mail || STEEL.mail, 0.66)), mailRings(at, sh, wa, fine ? 5 : 3, fine, k.rings || STEEL.light), k.coat && group(skirt(k.coat, -26, 4.4, shade(k.coat, 0.68), true), F([at(-0.06, -5), at(0.06, -sh * 0.32), at(0.5, -sh * 0.38), at(0.78, -wa * 0.52), at(0.98, -hi * 0.5), at(0.98, hi * 0.5), at(0.78, wa * 0.52), at(0.5, sh * 0.38), at(0.06, sh * 0.34), at(-0.06, 6), at(0.08, 1)], k.coat), f([at(0.06, -sh * 0.32), at(0.5, -sh * 0.38), at(0.78, -wa * 0.52), at(0.98, -hi * 0.5), at(0.98, -hi * 0.16), at(0.4, -sh * 0.14)], shade(k.coat, 0.68)), k.device && K.place(DEVICES[k.device](k.deviceTint || INK), ...at(0.4, 1.4), { scale: 0.62 })));
  else if (k.wear === "nothing") bits.push(legs, torso(k.top), side(dark), l([at(0.34, -3), at(0.38, 2), at(0.34, 6)], 0.8, dark));
  else if (k.wear === "cloth") bits.push(legs, torso(k.top), side(dark), l([at(0.36, -4), at(0.42, 1.6), at(0.36, 8)], 1, dark), l([at(0.62, 1), at(0.86, 1.6)], 0.9, dark), skirt(k.wrap, k.low ?? -30, 2.6)); // A giant: bare to the belt.
  else if (k.wear === "leaves") bits.push(legs, torso(k.top), side(dark), leafDress(at, k, hip, j));
  else if (k.wear === "flames") bits.push(legs, torso(k.top), side(dark), flameDress(at, k));
  else bits.push(legs, torso(k.top), side(dark), skirt(k.top, k.low ?? -25, k.flare ?? 5.4, dark), k.open !== false && l([at(-0.08, 0.6), at(0.1, 2), at(0.3, 1.8)], 0.9, dark));
  if (k.apron) bits.push(F([at(0.8, -wa * 0.2), at(0.8, wa * 0.44), [hip[0] + 9, -12], [hip[0] - 6, -11]], k.apron));
  if (k.collar) bits.push(l([at(-0.1, -4), at(0.06, 2), at(-0.08, 6.4)], 2.2, k.collar, [1, 1]));
  if (k.belt) bits.push(belt(k.belt, k.mesh ? 3.6 : 2.4), k.mesh && strokes(times(6, (i) => [at(0.75, -wa * 0.4 + i * wa * 0.16), at(0.81, -wa * 0.32 + i * wa * 0.16)]), 0.8, GOLD.old), k.pouch && F([at(0.82, wa * 0.16), at(0.8, wa * 0.42), at(1.06, wa * 0.52), at(1.08, wa * 0.14)], k.pouch), k.knife && l([at(0.7, -wa * 0.36), at(1.1, -wa * 0.5)], 2, k.knife, [1, 0.6]));
  if (k.scabbard) bits.push(l([at(0.8, -wa * 0.3), plus(at(1, -hi * 0.5), -8, 14), plus(at(1, -hi * 0.5), -13, 29)], 4, k.scabbard, [1, 0.8]), k.gems && [0.3, 0.55, 0.8].map((t, i) => dot(...lerp(at(0.9, -wa * 0.36), plus(at(1, -hi * 0.5), -12, 28), t), 1.1, k.gems[i])), !k.drawn && group(l([at(0.8, -wa * 0.26), at(0.5, -wa * 0.02)], 2.2, k.hilt || GOLD.dark, [1, 1]), l([at(0.74, -wa * 0.5), at(0.7, wa * 0.02)], 2.2, k.hilt || GOLD.dark, [1, 1]), dot(...at(0.48, 0), 1.8, k.hilt || GOLD.dark)));
  return group(bits);
}
// Leaves laid over one another, and a girdle of moss.
const leafDress = (at, k, hip, j) => {
  const [sh, wa, hi] = k.w, low = k.low ?? -20;
  return group(times(7, (i) => { const u = -0.62 + i * 0.21, a = at(0.72, wa * u), b = [hip[0] + hi * u * 1.5, low + (i % 2 ? 5 : 0)]; return F(P.leaf(a, b, 9), [k.wrap, shade(k.wrap, 0.82), shade(k.wrap, 1.18)][i % 3]); }),
    [[0.06, -0.3, 0.52, -0.1], [0.06, 0.32, 0.5, 0.16], [0.26, -0.44, 0.7, 0.1], [0.24, 0.46, 0.72, -0.06]].map(([t, u, s, v], i) => F(P.leaf(at(t, sh * u), at(s, sh * v), 9), i % 2 ? shade(k.wrap, 1.16) : k.wrap)));
};
// What the Fire Aelf have about them here is flame. The books dress them in nothing.
const flameDress = (at, k) => group([[-0.5, 26, 0.86], [-0.2, 33, 1], [0.14, 30, 0.9], [0.46, 24, 1]].map(([u, h, t], i) => { const [x, y] = at(1.42, k.w[2] * u * 1.3); return F(P.flame(x, y + 3, 10, h, i - 1.5), [k.wrap, k.light, k.wrap, k.light][i]); }), [[-0.24, 15], [0.16, 17]].map(([u, h], i) => { const [x, y] = at(0.62, k.w[0] * u); return F(P.flame(x, y, 9, h, i ? 2 : -2), i ? k.wrap : k.light); }));

function cloak(k, j) {
  const { chest, hip } = j, sh = k.w[0], low = Math.min(-1, k.cloakLow ?? -5), lift = k.flying ? -26 : 0, x = Math.min(hip[0], chest[0]);
  return F([plus(chest, -4, -5), plus(chest, -sh * 0.56, 2), [x - sh * 0.72 + lift * 0.4, (chest[1] + low) / 2], [x - sh * 0.86 + lift, low], [x - sh * 0.2 + lift, low + 2], [x + sh * 0.44, low], [x + sh * 0.76, low - 1], [x + sh * 0.68, (chest[1] + low) / 2], plus(chest, sh * 0.54, 2), plus(chest, 6, -5)], shade(k.cloak, 0.78));
}
// The cloak over the near shoulder, with its clasp.
const mantle = (k, j) => { const { chest, hip } = j, sh = k.w[0], low = Math.min(-1, k.cloakLow ?? -5); return group(F([plus(chest, -4.4, -4.6), plus(chest, -sh * 0.54, 1.6), [hip[0] - sh * 0.78, (chest[1] + low) / 2], [hip[0] - sh * 0.9, low], [hip[0] - sh * 0.5, low + 1.4], [hip[0] - sh * 0.36, (chest[1] + low) / 2], plus(chest, -sh * 0.2, 8), plus(chest, 5, 0), plus(chest, 5, -4)], k.cloak), l([plus(chest, -sh * 0.44, 8), [hip[0] - sh * 0.66, (chest[1] + low) / 2 + 8], [hip[0] - sh * 0.7, low - 2]], 1, shade(k.cloak, 0.6)), dot(...plus(chest, 4, -1.6), 1.9, k.clasp || GOLD.leaf)); };

const wing = (k, j, s) => { const [x, y] = plus(j.chest, 0, 4), h = k.wings; return group(F([[x + s * 3, y - 2], [x + s * 14, y - h * 0.42], [x + s * 27, y - h * 0.5], [x + s * 42, y - h * 0.32], [x + s * 47, y + 6], [x + s * 42, y + 34], [x + s * 32, y + 62], [x + s * 28, y + 38], [x + s * 21, y + 50], [x + s * 18, y + 28], [x + s * 11, y + 34], [x + s * 8, y + 14]], "#fbfaf4"), strokes([[[14, -h * 0.24], [30, 40]], [[22, -h * 0.3], [38, 34]], [[30, -h * 0.3], [43, 12]], [[9, -4], [16, 24]]].map(([a, b]) => [[x + s * a[0], y + a[1]], [x + s * b[0], y + b[1]]]), 1.3, "#c9cdd2")); };
const chain = (a, b, sag) => { const line = K.smooth([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag], b], 3.6); return strokes(line.slice(1).map((p, i) => [line[i], p]), 2, STEEL.dark); };

function figure(k, j, fine, { hold, shieldOff, bare } = {}) {
  const [far, near] = j.arms, thing = (t) => (typeof t === "string" ? THINGS[t]() : typeof t === "function" ? t() : t), held = bare ? null : hold === undefined ? k.hold : hold, high = near[1][1] < j.shoulders[1][1] - 4, tall = typeof held === "string" && ["spear", "staff", "goldstaff", "distaff", "branch", "bow"].includes(held), turnOf = k.holdTurn ?? (high ? 24 : tall ? 0 : -24);
  const nearArm = group(arm(k, j.shoulders[1], near, true)), inHand = held && about(near[1], turnOf, K.place(thing(held), ...near[1]));
  return group(k.wings && [1, -1].map((s) => group(K.place(wing(k, j, s), 0, j.chest[1] * 0.12, { scale: 0.86, turn: s * 24 }), wing(k, j, s))), k.cloak && cloak(k, j), k.wear !== "gown" && k.back, arm(k, j.shoulders[0], far, false), k.farHold && !bare && K.place(thing(k.farHold), ...far[1]), clothes(k, j, fine), k.irons && chain(far[1], near[1], 5),
    F(limb([plus(j.neck, -0.6, -5), plus(j.neck, -1, 3.4)], [7, 8.4]), k.skin[1]), k.collar && null, high && inHand, high && nearArm,
    about(j.neck, j.tilt, K.place(head(k, fine), ...j.neck, { scale: k.headScale ?? 1.02 })), k.cloak && !k.flying && mantle(k, j), !shieldOff && k.shield && !bare && K.place(shield(k.shield), far[1][0] - 1, far[1][1] - 1, { scale: k.shield.size ?? 1.12 }), !high && inHand, !high && nearArm);
}

module.exports = { POSES, DEVICES, THINGS, joints, figure, shield };
