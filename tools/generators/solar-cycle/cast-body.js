// Bodies, poses, garments, wings, prosthetics, and held props for the Solar Cycle cast.
//
// Scale 1 stands ~100 units high with ground at y = 0, facing right (flip: true turns left).
// Every figure is cleanly dressed per draw-brief.md, with readable silhouettes in parchment,
// relief, and ink styles.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PALETTE, F, f, l, dot, head } = require("./cast-head");
const { group, shade, times, dist } = K;
const { limb, strokes, lerp, glow } = P;

const { INK, FULIGIN, FULIGIN_HI, GOLD, GOLD_LIGHT, GOLD_DARK, SUN, SUN_PALE, CRIMSON, STEEL, STEEL_DARK, BRASS, LEATHER, PARCHMENT, PLASMA, MAINFRAME } = PALETTE;
const plus = ([x, y], dx, dy) => [x + dx, y + dy];
const about = ([x, y], deg, part) => (deg ? K.place(K.place(part, -x, -y), x, y, { turn: deg }) : part);

// ---- poses ----
// hip and chest are midpoints; legs and hands are [far, near].
const POSES = {
  stand: { hip: [0, -47], chest: [0, -75], legs: [[[5.4, -25], [6.4, -3]], [[-4.6, -25], [-6, -3]]], hands: [[14.4, -44], [-14.4, -43]] },
  walk: { hip: [0, -46.4], chest: [2.6, -74], legs: [[[10, -27], [14, -3.4], -6], [[-3.4, -24], [-14.6, -8.4], 34]], hands: [[18, -54], [-15, -51]] },
  sit: { hip: [0, -28], chest: [-1, -56], legs: [[[18, -28], [20, -3]], [[13, -26], [12, -3]]], hands: [[17, -33], [9, -32]] },
  kneel: { hip: [-2, -25], chest: [0.6, -53], legs: [[[13, -24], [13, -3]], [[-1, -4], [-19, -8], 82]], hands: [[17, -50], [14, -47]] },
  reach: { hip: [0, -47], chest: [1.6, -75], legs: [[[7, -26], [10, -3]], [[-5, -25], [-9, -3]]], hands: [[26, -88], [-12, -50]] },
  strike: { hip: [0, -46], chest: [2.4, -73], legs: [[[11, -27], [15, -3]], [[-6, -24], [-13, -3.6]]], hands: [[21, -58], [-15, -95]], tilt: -3 },
  point: { hip: [0, -46.6], chest: [1.6, -74.4], legs: [[[8, -26], [11, -3]], [[-6, -25], [-10, -3]]], hands: [[14, -56], [22, -66]] },
  fly: { hip: [-3, -48], chest: [6, -74], legs: [[[-9, -30], [-24, -18], 58], [[-14, -34], [-30, -26], 64]], hands: [[26, -84], [-14, -62]], tilt: -8 },
  float: { hip: [0, -56], chest: [0.8, -84], legs: [[[4, -34], [2, -14], 24], [[-3, -34], [-5, -13], 20]], hands: [[15, -56], [-13, -55]], tilt: 4 },
};

function joints(k, { pose = "stand", to, reach, tilt, x = 0, y = 0, scale = 1, flip } = {}) {
  const at = typeof pose === "string" ? POSES[pose] : { ...POSES.stand, ...pose };
  if (!at) throw Error(`Unknown pose "${pose}". Choose from ${Object.keys(POSES).join(", ")}`);
  const own = pose === "stand" && k.stands ? { ...at, ...k.stands } : at;
  const size = scale * k.s, sh = k.w[0], { hip, chest } = own, bent = k.bent || 0;
  const top = plus(chest, bent * 0.7, bent * 0.5);
  const home = (p) => [((p[0] - x) / size) * (flip ? -1 : 1), (p[1] - y) / size];
  const shoulders = [plus(top, sh * 0.4, 3), plus(top, -sh * 0.42, 3.6)];
  const hands = [reach ? home(reach) : own.hands[0], to ? home(to) : own.hands[1]];
  const up = 14.4, low = 15.6;
  const arms = hands.map((h, i) => {
    const a = shoulders[i], rawD = dist(a, h) || 1, d = Math.min(rawD, up + low - 0.3);
    const hand = lerp(a, h, d / rawD);
    const t = (d * d + up * up - low * low) / (2 * d);
    const bow = Math.sqrt(Math.max(0, up * up - t * t));
    const ux = (hand[0] - a[0]) / d, uy = (hand[1] - a[1]) / d;
    const side = (own.elbows?.[i] ?? 1) * (i ? 1 : -1) * (h[1] < a[1] - 10 ? -1 : 1);
    return [[a[0] + ux * t - uy * bow * side, a[1] + uy * t + ux * bow * side], hand];
  });
  return { hip, chest: top, legs: own.legs, shoulders, arms, tilt: tilt ?? own.tilt ?? 0, neck: plus(top, 1 + bent * 0.6, -4.6 + bent * 0.3) };
}

// ---- held props ----
// Drawn about the fist at 0, 0 and oriented upright unless angled.
const THINGS = {
  // Terminus Est: straight broad executioner's blade with square flat tip and mercury fuller (Shadow ch. 14).
  terminus: (len = 52) => group(
    F([[-3.2, -4], [-3.3, -len], [3.3, -len], [3.2, -4]], "#3b414a"),
    f([[0, -4], [0, -len + 0.5], [3.0, -len + 0.5], [2.9, -4]], "#9da7b2"),
    l([[0, -7], [0, -len + 4]], 1.0, "#eef3f5", [0.8, 0.8]),
    l([[-8, -3.6], [8, -3.6]], 2.8, BRASS, [1, 1]),
    l([[0, -3], [0, 9]], 2.5, LEATHER, [1, 1]),
    dot(0, 10.4, 2.2, BRASS),
  ),
  // Claw of the Conciliator: dark curved thorn in golden light (Claw).
  claw: () => group(
    glow(P.circle(0, -6, 11, 10), SUN_PALE),
    F([[-2, 1], [-1.2, -7], [2.4, -12], [2.2, -5], [0.6, 1]], "#2a1b18"),
    dot(0.6, -7, 1.3, GOLD_LIGHT),
  ),
  // Silk's Azoth: dark rod emitting a bright blue-white plasma blade (Nightside ch. 11, Calde ch. 5).
  azoth: (len = 34) => group(
    glow(P.blade([0, -5], [0, -len - 4], 9, 0.2), PLASMA),
    F(P.blade([0, -5], [0, -len], 3.2, 0.14), "#eaf9ff"),
    l([[0, -5], [0, 7]], 2.8, "#2a2d34", [1, 1]),
    dot(0, -4.4, 1.8, GOLD),
  ),
  // Dark silver-banded walking staff (Marrow's stick, On Blue's Waters ch. 5; also Silk's staff).
  staff: (len = 96) => group(
    l([[0.4, len * 0.44], [-0.4, 0], [0.6, -len * 0.5]], 2.7, "#2f251f", [1, 0.9]),
    l([[-1.8, -len * 0.42], [2.6, -len * 0.42]], 2.4, STEEL, [1, 1]),
    dot(0.6, -len * 0.51, 2.4, "#3b2c22"),
  ),
  // General Mint's steel saber (Calde/Exodus).
  sword: (len = 42) => group(
    F(P.blade([0, -4], [0, -len], 3.6, 0.12), STEEL),
    l([[0, -6], [0, -len * 0.72]], 0.75, STEEL_DARK),
    l([[-6, -3.6], [6, -3.6]], 2.4, GOLD_DARK, [1, 1]),
    l([[0, -3], [0, 6]], 2.2, LEATHER, [1, 1]),
    dot(0, 7, 1.8, GOLD),
  ),
  // Baldanders's heavy flanged war-mace (Sword ch. 37).
  mace: (len = 44) => group(
    l([[0, 10], [0, -len + 8]], 3.2, STEEL_DARK, [1, 1]),
    F(P.star(0, -len + 3, 9, 4.4, 6), STEEL),
    dot(0, -len + 3, 3.8, STEEL_DARK),
  ),
  // Hethor's battered mirror-box with bright angled silver mirrors (Claw).
  mirrorbox: () => group(
    F(K.box(-8.5, -8, 17, 13), "#4a382b"),
    f([[-6.5, -6], [1.4, -6], [-1, 3.4], [-6.8, 3.4]], "#e4f4fa"),
    f([[2, -6], [6.6, -6], [6.2, 3.4], [0.6, 3.4]], "#9ec2d4"),
    l([[-8.5, -8], [8.5, -8]], 1.6, GOLD, [1, 1]),
  ),
  // Blood's heavy walking cane (Nightside).
  cane: (len = 52) => group(
    l([[0, len * 0.66], [0, -len * 0.24]], 2.6, "#1f1918", [1, 1]),
    dot(0, -len * 0.26, 2.8, GOLD),
  ),
  // Dr. Talos's ironwood walking stick with gilt-brass knob (Shadow ch. 15).
  stick: (len = 48) => group(
    l([[0, len * 0.62], [0, -len * 0.22]], 2.1, "#4a3022", [1, 1]),
    dot(0, -len * 0.24, 2.5, BRASS),
  ),
  // Auk's tunneler's brass lantern (Nightside/Calde).
  lamp: () => group(
    l([[0, 0], [0, 6]], 1.2, STEEL_DARK, [1, 1]),
    glow(P.circle(0, 13, 12, 10), SUN_PALE),
    F([[-4, 6.5], [4, 6.5], [4.8, 18.5], [-4.8, 18.5]], GOLD_DARK),
    f([[-2.6, 8.5], [2.6, 8.5], [3.2, 16.5], [-3.2, 16.5]], "#fff5cf"),
  ),
  // Sinew's hunter's bow (On Blue's Waters / In Green's Jungles).
  bow: () => group(
    l([[-3, -32], [5.4, -18], [3.6, 0], [5.4, 18], [-3, 32]], 2.4, LEATHER, [0.75, 0.75]),
    l([[-3, -32], [-3.4, 0], [-3, 32]], 0.7, PARCHMENT, [1, 1]),
  ),
  // Pig's heavy long-handled axe (Return to the Whorl).
  axe: (len = 64) => group(
    l([[0, len * 0.42], [0, -len * 0.48]], 3.2, LEATHER, [1, 1]),
    F([[1, -len * 0.44], [12, -len * 0.52], [14, -len * 0.34], [11, -len * 0.24], [1, -len * 0.32]], STEEL),
    l([[11.6, -len * 0.5], [13.6, -len * 0.34], [10.8, -len * 0.25]], 1.2, "#eef3f5"),
  ),
  // Agia's slim knife (Shadow ch. 18).
  knife: () => group(
    F(P.blade([0, -2], [0, -17], 2.8, 0.14), STEEL),
    l([[-3.6, -2], [3.6, -2]], 1.8, GOLD_DARK, [1, 1]),
    l([[0, -2], [0, 5]], 2.1, LEATHER, [1, 1]),
  ),
  // Horn's rolled paper scroll / notebook (Nightside, OBW).
  scroll: () => group(
    F([[-4.4, -10], [4.4, -10], [4.4, 6], [-4.4, 6]], PARCHMENT),
    l([[-4.4, -3], [4.4, -3]], 1.4, CRIMSON, [1, 1]),
  ),
  // Tzadkiel's fiery dirk (Urth ch. 38).
  dirk: () => group(
    glow(P.blade([0, -3], [0, -24], 9, 0.25), SUN_PALE),
    F(P.blade([0, -3], [0, -20], 3.2, 0.15), SUN),
    l([[-4.6, -3], [4.6, -3]], 2, GOLD, [1, 1]),
    l([[0, -3], [0, 5]], 2, GOLD_DARK, [1, 1]),
  ),
};

// Pas's voided cross worn by Vironese augurs (Exodus ch. 6).
const voidCross = ([x, y], tint = GOLD, s = 1) => K.place(group(
  l([[-4.6, 0], [-1.5, 0]], 1.6, tint, [1, 1]),
  l([[1.5, 0], [4.6, 0]], 1.6, tint, [1, 1]),
  l([[0, -4.6], [0, -1.5]], 1.6, tint, [1, 1]),
  l([[0, 1.5], [0, 4.6]], 1.6, tint, [1, 1]),
  l([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5], [-1.5, -1.5]], 0.9, tint, [1, 1]),
), x, y, { scale: s });

// ---- limbs ----
function foot([x, y], turn, k, near) {
  const bare = k.feet === "bare", tint = bare ? k.skin[near ? 0 : 1] : near ? k.shoe : shade(k.shoe, 0.72);
  return about([x, y], turn, F([[x - 3, y - 3.6], [x + 2.6, y - 3.6], [x + 6.4, y - 0.4], [x + 9.4, y + 1.2], [x + 9, y + 3], [x - 3.4, y + 3]], tint));
}

function leg(k, hip, [knee, ankle, turn = 0], near) {
  const w = k.w[2] / 17, metal = k.cyborg && !near;
  const tint = metal ? (near ? STEEL : STEEL_DARK) : k.hose === "bare" ? k.skin[near ? 0 : 1] : near ? k.hose : shade(k.hose, 0.76);
  const from = plus(hip, near ? -k.w[2] * 0.2 : k.w[2] * 0.2, 0);
  const boots = k.boots;
  return group(
    foot(ankle, turn, k, near),
    F(limb([from, lerp(from, knee, 0.5), knee, lerp(knee, ankle, 0.4), ankle], [10.4 * w, 9.2 * w, 7 * w, 6.8 * w, 4.4 * w]), tint),
    boots && !metal && F(limb([lerp(knee, ankle, 0.22), lerp(knee, ankle, 0.52), plus(ankle, 0, 1)], [8.6 * w, 7.6 * w, 6 * w]), near ? boots : shade(boots, 0.72)),
    metal && l([plus(knee, -3, 0), plus(knee, 3, 0)], 1.6, "#eef3f5", [1, 1]),
  );
}

function arm(k, shoulder, [elbow, hand], near) {
  // Seawrack's right arm is amputated below the shoulder (On Blue's Waters ch. 6).
  // In right-facing three-quarter view, the near arm (left side of picture) represents her right arm.
  if (k.oneArmed === "right" && near) {
    const stub = plus(shoulder, -2.4, 8.6);
    const cloth = k.sleeve ?? k.top;
    return group(
      F(limb([shoulder, stub], [8.2, 6.4], { cap: true }), cloth),
      l([plus(stub, -3.2, -0.4), plus(stub, 3.2, 0.4)], 1.1, shade(cloth, 0.68)),
    );
  }
  const big = Math.sqrt(k.w[0] / 24);
  const skin = k.skin[near ? 0 : 1];
  const sleeve = k.sleeve ?? k.top;
  const bare = sleeve === "bare";
  const cloth = bare ? skin : near ? sleeve : shade(sleeve, 0.76);
  const u = dist(elbow, hand) || 1, d = [(hand[0] - elbow[0]) / u, (hand[1] - elbow[1]) / u], n = [-d[1], d[0]];
  const palm = plus(hand, d[0] * 2.6, d[1] * 2.6);
  const metalFore = k.cyborg && near;
  const metalHand = metalFore || (k.chemHand && near);
  const glove = metalHand ? STEEL : k.glove ? (near ? k.glove : shade(k.glove, 0.76)) : skin;
  const end = lerp(elbow, hand, metalFore ? 0.18 : 0.84);
  return group(
    metalFore && F(limb([elbow, lerp(elbow, hand, 0.55), hand], [6.4 * big, 5.4 * big, 4.4 * big]), STEEL),
    F(limb([lerp(elbow, hand, 0.7), hand, palm], [3.9 * big, 5 * big, 3.5 * big]), glove),
    metalHand && l([plus(lerp(elbow, hand, 0.82), -n[0] * 2.8, -n[1] * 2.8), plus(lerp(elbow, hand, 0.82), n[0] * 2.8, n[1] * 2.8)], 1.6, "#ffffff", [1, 1]),
    k.wide
      ? F([plus(shoulder, -3.4, -1.4), plus(shoulder, 3.8, -1.6), lerp(elbow, hand, 0.82), plus(lerp(elbow, hand, 0.72), n[0] * 2 - 1, 8.6 * k.wide), plus(elbow, -2 - d[0] * 2, 7.6 * k.wide), plus(elbow, -3.8, 0)], cloth)
      : F(limb([shoulder, elbow, end], [8.8 * big, 7.2 * big, 5.4 * big], { cap: true }), cloth),
    !bare && near && l([plus(shoulder, -1.4, 5), plus(elbow, 0.4, 1.4), lerp(elbow, hand, 0.55)], 0.9, k.top === FULIGIN ? FULIGIN_HI : shade(cloth, 0.62)),
    k.cuff && l([plus(end, -n[0] * 3.4, -n[1] * 3.4), plus(end, n[0] * 3.4, n[1] * 3.4)], 1.9, k.cuff, [1, 1]),
    k.ring && near && dot(palm[0], palm[1], 1.6, GOLD_LIGHT),
  );
}

// ---- wings ----
// Tzadkiel's eye-spangled radiant angel wings (Urth ch. 21, 24).
function angelWings(k, j) {
  const [cx, cy] = plus(j.chest, 0, 2), span = k.wingSpan || 72;
  return group([-1, 1].map((s) => group(
    glow([[cx + s * 6, cy - 6], [cx + s * (span * 0.45), cy - span * 0.58], [cx + s * (span * 0.74), cy - span * 0.16], [cx + s * (span * 0.52), cy + span * 0.52], [cx + s * 10, cy + 16]], SUN_PALE),
    F([[cx + s * 3, cy - 2], [cx + s * (span * 0.22), cy - span * 0.46], [cx + s * (span * 0.46), cy - span * 0.54], [cx + s * (span * 0.68), cy - span * 0.3], [cx + s * (span * 0.72), cy + 6], [cx + s * (span * 0.62), cy + span * 0.36], [cx + s * (span * 0.46), cy + span * 0.58], [cx + s * (span * 0.36), cy + span * 0.34], [cx + s * (span * 0.24), cy + span * 0.44], [cx + s * (span * 0.16), cy + span * 0.22], [cx + s * 8, cy + 12]], "#fbf4df"),
    strokes([
      [[span * 0.2, -span * 0.24], [span * 0.44, span * 0.38]],
      [[span * 0.32, -span * 0.32], [span * 0.56, span * 0.28]],
      [[span * 0.44, -span * 0.32], [span * 0.64, span * 0.08]],
    ].map(([a, b]) => [[cx + s * a[0], cy + a[1]], [cx + s * b[0], cy + b[1]]]), 1.15, GOLD),
    // Jewel-like eyes spangling the wings (Urth ch. 24).
    [[0.28, -0.22], [0.46, -0.14], [0.54, 0.06], [0.36, 0.14]].map(([u, v]) => group(
      dot(cx + s * span * u, cy + span * v, 2.5, GOLD, 1.7),
      dot(cx + s * span * u, cy + span * v, 1.1, "#2f5f8f"),
    )),
  )));
}

// Krait / Jahlee dark leathery bat-like inhumi wings (OBW, IGJ, RTW).
function inhumiWings(k, j) {
  const [cx, cy] = plus(j.chest, 0, 4), span = k.wingSpan || 64;
  return group([-1, 1].map((s) => group(
    F([[cx + s * 4, cy - 2], [cx + s * (span * 0.28), cy - span * 0.44], [cx + s * (span * 0.68), cy - span * 0.38], [cx + s * (span * 0.8), cy - span * 0.04], [cx + s * (span * 0.58), cy + span * 0.08], [cx + s * (span * 0.66), cy + span * 0.32], [cx + s * (span * 0.4), cy + span * 0.22], [cx + s * (span * 0.42), cy + span * 0.44], [cx + s * (span * 0.18), cy + span * 0.2], [cx + s * 8, cy + 12]], "#1d1a22"),
    strokes([
      [[span * 0.28, -span * 0.42], [span * 0.68, -span * 0.36]],
      [[span * 0.28, -span * 0.4], [span * 0.78, -span * 0.04]],
      [[span * 0.26, -span * 0.36], [span * 0.64, span * 0.3]],
      [[span * 0.22, -span * 0.3], [span * 0.41, span * 0.42]],
    ].map(([a, b]) => [[cx + s * a[0], cy + a[1]], [cx + s * b[0], cy + b[1]]]), 1.3, "#494354"),
  )));
}

// ---- garments ----
function clothes(k, j, fine) {
  const { hip, chest } = j, [sh, wa, hi] = k.w;
  const d = dist(chest, hip) || 1, ax = [(hip[0] - chest[0]) / d, (hip[1] - chest[1]) / d];
  const at = (t, u) => [chest[0] + ax[0] * d * t + ax[1] * u, chest[1] + ax[1] * d * t - ax[0] * u];
  const dark = k.shadow || (k.top === FULIGIN ? "#08070c" : shade(k.top, 0.7));
  const foldTint = k.top === FULIGIN ? FULIGIN_HI : dark;
  const bust = k.woman ? 1.4 : 0, bel = k.belly || 0;
  const torso = (tint) => F([
    at(-0.12, -3.4), at(0.02, -sh * 0.42), at(0.16, -sh * 0.5), at(0.5, -sh * 0.42 - bel * 0.4),
    at(0.76, -wa * 0.52 - bel), at(1.04, -hi * 0.5 - bel * 0.6), at(1.06, hi * 0.5 + bel * 0.8),
    at(0.78, wa * 0.52 + bel * 1.3), at(0.42, sh * 0.42 + bust + bel * 0.4), at(0.16, sh * 0.48),
    at(0, sh * 0.4), at(-0.12, 5),
  ], tint);
  const side = (tint) => f([
    at(0.02, -sh * 0.42), at(0.16, -sh * 0.5), at(0.5, -sh * 0.42 - bel * 0.4),
    at(0.76, -wa * 0.52 - bel), at(1.04, -hi * 0.5 - bel * 0.6), at(1.04, -hi * 0.16 - bel * 0.3),
    at(0.7, -wa * 0.2 - bel * 0.4), at(0.3, -sh * 0.2),
  ], tint);

  const [far, near] = j.legs;
  const sits = far[0][0] - hip[0] > 12 && far[0][1] - hip[1] < 6;
  const kneels = (near[2] || 0) > 60 && !k.flying;
  const skirt = (tint, low, flare, shadowed = foldTint, slit = false) => {
    const w0 = wa * 0.52 + bel * 1.2, short = low < -14, tall = low - hip[1];
    const xs = [near, far].map(([kn, an]) => (low < kn[1] ? hip[0] + ((kn[0] - hip[0]) * tall) / (kn[1] - hip[1] || 1) : kn[0] + ((an[0] - kn[0]) * (low - kn[1])) / (an[1] - kn[1] || 1)));
    const wideHem = low > -22 ? hi * 0.5 + bel + 3 : 0;
    const a = Math.min(Math.min(...xs) - flare, hip[0] - wideHem);
    const b = Math.max(Math.max(...xs) + flare, hip[0] + wideHem);
    const m = (a + b) / 2;
    if (sits) return group(F([at(0.78, -w0), at(1.1, -hi * 0.6), plus(near[0], -8, 7), [near[1][0] - flare * 0.7, short ? near[0][1] + 13 : low], [far[1][0] + flare * 0.6, short ? far[0][1] + 13 : low], plus(far[0], 5.6, 1), plus(far[0], 1, -5.6), at(1, hi * 0.5), at(0.78, w0)], tint), l([at(1, 1), plus(near[0], 1, -1), [near[1][0] + 1, (short ? near[0][1] + 12 : low) - 1]], 1, shadowed));
    if (kneels) return group(F([at(0.78, -w0), at(1.1, -hi * 0.62), [near[1][0] - (short ? -8 : 2), -5], [near[1][0] + (short ? 10 : 2), short ? -4 : 0], [far[0][0] - 2, short ? -8 : 0], plus(far[0], short ? 3 : 6, short ? 6 : 24), plus(far[0], 5, 0), plus(far[0], 0, -5.4), at(1, hi * 0.52), at(0.78, w0)], tint), l([at(1, 0), [hip[0] + 2, hip[1] + 14]], 1, shadowed));
    const fold = (u, v, w) => { const p = at(0.86, hi * 0.42 * u), q = [m + ((b - a) / 2) * v, low - 1.4]; return l([p, lerp(p, q, 0.5), q], w, shadowed); };
    const cut = slit ? [[m + 3, low + 1.2], [m + 0.8, low - 8], [m - 1.6, low + 1.2]] : [[m, low + 1.6]];
    return group(
      F([at(0.76, -w0), at(1.06, -hi * 0.52 - bel * 0.7), lerp(at(1.06, -hi * 0.54), [a, low], 0.55), [a, low], ...cut.slice().reverse(), [b, low], lerp(at(1.06, hi * 0.54), [b, low], 0.55), at(1.06, hi * 0.52 + bel), at(0.76, w0)], tint),
      f([at(0.78, -w0), at(1.06, -hi * 0.52 - bel * 0.7), [a, low], [a + (b - a) * 0.24, low + 0.8], at(1.1, -hi * 0.2)], dark),
      fold(0.1, -0.12, 1), fold(0.7, 0.5, 0.9),
      k.hemTint && l([[a + 0.8, low - 1.6], [m, low], [b - 0.8, low - 1.6]], 2.0, k.hemTint, [1, 1]),
    );
  };

  const belt = (tint, w = 2.4, t = 0.78) => l([at(t, -wa * 0.54 - bel), at(t + 0.03, 0), at(t, wa * 0.54 + bel * 1.3)], w, tint, [1, 1]);
  const legs = j.legs.map((v, i) => leg(k, hip, v, !!i));
  const bits = [];
  const fullSkirt = ["gown", "robe", "cassock", "habit"].includes(k.wear);

  if (k.translucent) {
    // Mucor astral apparition: soft translucent luminous silhouette hovering above ground.
    bits.push(glow([at(-0.08, -sh * 0.5), at(1.06, -hi * 0.65), [hip[0] - 16, -8], [hip[0] + 16, -8], at(1.06, hi * 0.65), at(-0.08, sh * 0.5)], "#dff0f2"));
  }

  if (fullSkirt) {
    const low = k.low ?? (k.translucent ? -11 : -2.4);
    if (!k.translucent) bits.push(foot(far[1], far[2] || 0, k, false), !kneels && foot(near[1], near[2] || 0, k, true));
    bits.push(torso(k.top), side(dark), skirt(k.top, low, k.flare ?? 6.2, foldTint));
    if (k.wear === "cassock" || k.wear === "robe") {
      bits.push(l([at(-0.06, 1.4), at(0.8, 1.4), [hip[0] + 2, low - 2]], 1.0, k.trim || foldTint));
    }
  } else if (k.wear === "armor") {
    bits.push(
      legs,
      skirt(k.coat || STEEL_DARK, -24, 4.6, shade(k.coat || STEEL_DARK, 0.7), true),
      torso(k.top || STEEL),
      side(shade(k.top || STEEL, 0.68)),
      // Breastplate highlight + segmented tasset lines.
      f([at(0.08, sh * 0.04), at(0.16, sh * 0.42), at(0.55, sh * 0.38), at(0.76, wa * 0.3), at(0.6, 0)], shade(k.top || STEEL, 1.18)),
      l([at(0.46, -sh * 0.4), at(0.52, 0), at(0.46, sh * 0.4)], 1.2, STEEL_DARK, [1, 1]),
      l([at(0.72, -wa * 0.48), at(0.76, 0), at(0.72, wa * 0.48)], 1.2, STEEL_DARK, [1, 1]),
    );
  } else if (k.wear === "coat") {
    bits.push(
      legs,
      skirt(k.top, k.low ?? -19, k.flare ?? 4.8, foldTint, true),
      torso(k.top), side(dark),
      k.under && f([at(-0.08, -2), at(0.02, 4.8), at(0.76, 4.6), at(0.76, -1.6)], k.under),
      k.patches && group(
        f([at(0.28, -sh * 0.32), at(0.28, -sh * 0.08), at(0.52, -sh * 0.1), at(0.52, -sh * 0.34)], "#6e5c48"),
        f([at(0.56, sh * 0.06), at(0.56, sh * 0.3), at(0.78, sh * 0.28), at(0.78, sh * 0.04)], "#4d4b52"),
      ),
      l([at(0, 1.8), at(0.76, 2)], 1.0, k.trim || foldTint),
    );
  } else {
    // Tunic / dressed under-cloak tunic (Severian journeyman/lictor, sailor, student, hunter).
    bits.push(
      legs,
      torso(k.top), side(dark),
      skirt(k.top, k.low ?? -26, k.flare ?? 4.6, foldTint),
      l([at(-0.08, 0.8), at(0.14, 2.2), at(0.32, 2)], 0.95, foldTint),
    );
  }

  // Details: aprons, collars, gold chains, voided cross, sabretache, writing pack, waist chains, scabbards.
  if (k.apron) bits.push(F([at(0.76, -wa * 0.22), at(0.76, wa * 0.48), [hip[0] + 10, -10], [hip[0] - 6, -9]], k.apron));
  if (k.collar) bits.push(l([at(-0.08, -sh * 0.32), at(0.08, 1.4), at(-0.06, sh * 0.36)], 2.8, k.collar, [0.9, 0.9]));
  if (k.sable) bits.push(l([at(-0.06, -sh * 0.44), at(0.1, 1.2), at(-0.06, sh * 0.44)], 4.2, "#46362c", [1, 1])); // Palaemon's sable trim (Shadow ch. 3)
  if (k.sash) bits.push(l([at(-0.04, -sh * 0.26), at(0.45, 2), at(0.84, wa * 0.42)], 3.4, k.sash, [1, 1]));
  if (k.belt) bits.push(belt(k.belt, k.beltW || 2.4));
  if (k.goldChain) bits.push(belt(GOLD, 1.6, 0.78), fine && strokes(times(5, (i) => { const p = at(0.78, -wa * 0.38 + i * wa * 0.18); return [plus(p, -0.7, -0.8), plus(p, 0.7, 0.8)]; }), 1.2, GOLD_LIGHT));
  if (k.voidCross) bits.push(voidCross(at(0.32, 2.2), k.voidCross, 0.95));
  if (k.sabretache) bits.push(F([at(0.88, wa * 0.2), at(0.88, wa * 0.56), [hip[0] + 14, -27], [hip[0] + 5, -28]], "#34261f"), l([at(0.86, wa * 0.22), at(0.86, wa * 0.54)], 1.2, GOLD_DARK));
  if (k.pack) bits.push(F([at(0.2, -sh * 0.54), at(0.14, -sh * 0.86), at(0.74, -wa * 0.94), at(0.8, -wa * 0.54)], LEATHER), l([at(0.06, -sh * 0.36), at(0.46, sh * 0.14), at(0.8, wa * 0.44)], 2.2, LEATHER, [1, 1]));
  if (k.scabbard) bits.push(l([at(0.8, -wa * 0.32), plus(at(1, -hi * 0.5), -9, 14), plus(at(1, -hi * 0.5), -14, 30)], 3.8, k.scabbard, [1, 0.85]));
  if (k.pasGlow) bits.push(glow(P.circle(...at(0.4, 0), 26, 12), MAINFRAME), voidCross(at(0.38, 1.4), GOLD_LIGHT, 1.25));
  return group(bits);
}

// Sweeping back cloak and front shoulder mantle.
function cloak(k, j) {
  const { chest, hip } = j, sh = k.w[0], low = Math.min(-1, k.cloakLow ?? -4), lift = k.flying ? -22 : 0;
  const x = Math.min(hip[0], chest[0]);
  const fill = k.cloak === FULIGIN ? FULIGIN : shade(k.cloak, 0.8);
  return group(
    F([plus(chest, -4, -5), plus(chest, -sh * 0.58, 2), [x - sh * 0.78 + lift * 0.4, (chest[1] + low) / 2], [x - sh * 0.92 + lift, low], [x - sh * 0.2 + lift, low + 2], [x + sh * 0.46, low], [x + sh * 0.76, low - 1], [x + sh * 0.68, (chest[1] + low) / 2], plus(chest, sh * 0.54, 2), plus(chest, 6, -5)], fill),
    k.cloak === FULIGIN && l([[x - sh * 0.56, chest[1] + 2], [x - sh * 0.88 + lift, low]], 1.1, FULIGIN_HI),
  );
}

function mantle(k, j) {
  const { chest, hip } = j, sh = k.w[0], low = Math.min(-1, k.cloakLow ?? -4);
  return group(
    F([plus(chest, -4.4, -4.6), plus(chest, -sh * 0.54, 1.6), [hip[0] - sh * 0.78, (chest[1] + low) / 2], [hip[0] - sh * 0.9, low], [hip[0] - sh * 0.52, low + 1.4], [hip[0] - sh * 0.36, (chest[1] + low) / 2], plus(chest, -sh * 0.2, 8), plus(chest, 5, 0), plus(chest, 5, -4)], k.cloak),
    l([plus(chest, -sh * 0.44, 8), [hip[0] - sh * 0.66, (chest[1] + low) / 2 + 8], [hip[0] - sh * 0.7, low - 2]], 1, k.cloak === FULIGIN ? FULIGIN_HI : shade(k.cloak, 0.62)),
    k.clasp && dot(...plus(chest, 4, -1.6), 1.9, k.clasp),
  );
}

function figure(k, j, fine, { hold, bare } = {}) {
  const [far, near] = j.arms;
  const resolveHold = (t) => (typeof t === "string" ? THINGS[t]() : typeof t === "function" ? t() : t);
  const held = bare || k.oneArmed === "right" ? null : hold === undefined ? k.hold : hold;
  const farHeld = bare ? null : k.farHold;
  const high = near[1][1] < j.shoulders[1][1] - 4;
  const tall = typeof held === "string" && ["staff", "cane", "stick", "bow", "axe"].includes(held);
  const turnOf = k.holdTurn ?? (high ? 22 : tall ? 0 : -20);
  const nearArm = arm(k, j.shoulders[1], near, true);
  const inHand = held && about(near[1], turnOf, K.place(resolveHold(held), ...near[1]));
  return group(
    k.wings === "angel" && angelWings(k, j),
    k.wings === "inhumi" && inhumiWings(k, j),
    k.cloak && cloak(k, j),
    arm(k, j.shoulders[0], far, false),
    farHeld && K.place(resolveHold(farHeld), ...far[1]),
    clothes(k, j, fine),
    F(limb([plus(j.neck, -0.6, -5), plus(j.neck, -1, 3.4)], [6.8, 8.2]), k.skin[1]),
    high && inHand,
    high && nearArm,
    about(j.neck, j.tilt, K.place(head(k, fine), ...j.neck, { scale: k.headScale ?? 1.02 })),
    k.cloak && !k.flying && mantle(k, j),
    !high && inHand,
    !high && nearArm,
  );
}

module.exports = { POSES, THINGS, joints, figure, voidCross };
