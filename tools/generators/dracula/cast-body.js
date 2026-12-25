// Bodies and clothes for the people of Dracula, looking right, about 100 units high with the ground at 0.
// A pose is a handful of points in one frame: the root of the neck, the middle of the hips, two feet
// and two hands. Knees and elbows follow, so two people drawn in one frame can take hold of each other.
// Whoever wears clothes that the book does not describe wears plain ones of the 1890s.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, dot, add, unit, across, mix, lit, dim, tube, joint, TINT } = require("./cast-light");
const { group, times, dist, shade } = K;
const { lerp, strokes } = P;

// lie is a person standing whom cast.js lays on their back, with the head to the left.
// feet and hands are [far, near]. knees and elbows say which way each bends, turn how far a foot is turned, in degrees.
const POSES = {
  stand: { straight: true, chest: [-0.6, -83], hip: [0, -50], feet: [[6.4, -3.6], [-3.6, -3.6]], hands: [[9.4, -44], [2.6, -43]] },
  still: { straight: true, chest: [-0.8, -83.4], hip: [0, -50], feet: [[4.4, -3.6], [-3.4, -3.6]], hands: [[10.4, -53], [9.4, -51.6]] },
  walk: { chest: [2.6, -80.6], hip: [0, -49.4], feet: [[14, -3.6], [-13.4, -7.4]], hands: [[-8, -48], [13, -50]], turn: [-8, 34] },
  sit: { chest: [-2.4, -57], hip: [0, -25], feet: [[25, -3.6], [20.4, -3.6]], hands: [[21, -33], [16.4, -31]] },
  kneel: { chest: [2, -57], hip: [-2, -26], feet: [[15, -3.6], [-24, -4.4]], hands: [[17, -44], [15, -41]], turn: [0, 150] },
  reach: { chest: [3, -80.6], hip: [0, -49.6], feet: [[10, -3.6], [-9, -3.6]], hands: [[33, -86], [6, -46]] },
  greet: { straight: true, chest: [-0.8, -83.2], hip: [0, -50], feet: [[6, -3.6], [-3.6, -3.6]], hands: [[27, -66], [19, -78]] },
  strike: { chest: [4, -79], hip: [0, -49], feet: [[15, -3.6], [-14, -4.4]], hands: [[7, -103], [-3, -107]], elbows: [1, 1], turn: [0, 20] },
  leap: { chest: [21, -72], hip: [-9, -56], feet: [[-34, -34], [4, -30]], hands: [[50, -80], [43, -60]], knees: [1, 1], turn: [70, 40] },
  lie: { straight: true, chest: [-0.8, -83.4], hip: [0, -50], feet: [[1.6, -3.6], [-2, -3.6]], hands: [[7, -47], [5.4, -46]], turn: [24, 24] },
  bow: { chest: [9, -75], hip: [0, -49], feet: [[5, -3.6], [-4, -3.6]], hands: [[17, -48], [12, -44]], head: 34 },
};

function skeleton(k, own = {}) {
  const at = { ...POSES[own.pose || "stand"], ...(own.pose ? null : k.stands), ...own }, { chest, hip } = at, a = unit(chest, hip), front = [a[1], -a[0]], d = dist(chest, hip), [sh, , hi] = k.w;
  const on = (t, u) => add(add(chest, a, d * t), front, u), shoulders = [on(0.1, sh * 0.24), on(0.11, -sh * 0.2)], hips = [on(1, hi * 0.13), on(1, -hi * 0.13)];
  const knees = at.knees || [1, 1], elbows = at.elbows || [-1, -1], long = k.reach ?? 1;
  return { ...at, a, front, d, on, shoulders, hips, neck: on(-0.05, 0.8), head: at.head ?? (Math.atan2(a[0], a[1]) * -57.3) * 0.4, turn: at.turn || [],
    legs: hips.map((h, i) => at.feet[i] && joint(h, at.feet[i], at.straight ? dist(h, at.feet[i]) * 0.507 : 24.4, at.straight ? dist(h, at.feet[i]) * 0.497 : 23.6, knees[i])), arms: shoulders.map((s, i) => at.hands[i] && joint(s, at.hands[i], 16.8 * long, 16.4 * long, elbows[i])) };
}

// The Count's clothes are black and hold no light (Ch. 2). hole says so of a person.
const see = (k, l) => ({ on: (t, m) => (k.hole ? TINT.BLACK : lit(t, l, m)), off: (t, m) => (k.hole ? TINT.BLACK : dim(t, l, m)), side: l ? (l.from[0] > 0 ? 1 : -1) : 1 });

function foot(k, j, i, l) {
  const [knee, ankle] = j.legs[i], own = Math.atan2(-(ankle[0] - knee[0]), ankle[1] - knee[1]) * 57.3, turn = j.turn[i] ?? (Math.abs(own) < 40 ? 0 : own), bare = k.feet === "bare", tint = bare ? k.skin[i] : k.shoe || "#1a1719", c = see(k, l);
  const art = bare ? group(f([[-2.6, -5], [2, -5], [4.4, -0.8], [8.6, 1.6], [9, 3.4], [-3.2, 3.4]], c.off(tint, 0.5)), f([[-0.4, -4.6], [2, -5], [4.4, -0.8], [8.6, 1.6], [4, 1.4], [1.4, -0.4]], c.on(tint)), k.muddy && f([[9, 3.4], [8.6, 1.8], [3.4, 1.2], [-2.8, 0.6], [-3.2, 3.4]], "#3b2c22"))
    : group(f([[-2.8, -4.4], [2.6, -4.8], [4.8, -1.2], [9.4, 0.8], [9.8, 3.4], [2, 3.5], [1.4, 2.6], [-0.6, 2.6], [-1, 3.5], [-3.2, 3.5]], k.hole ? TINT.BLACK : c.off(tint, 0.5)), l && !k.hole && f([[3.4, -2.6], [5, -1], [9.2, 0.9], [6, 1], [3.4, 0]], c.on(tint, 0.7)));
  return K.place(art, ankle[0], ankle[1], { turn });
}
function leg(k, j, i, l) {
  if (!j.legs[i]) return null;
  const [knee, ankle] = j.legs[i], w = k.w[2] / 15, hose = k.hose === "bare" ? k.skin[i] : i ? k.hose : k.hole ? TINT.BLACK : shade(k.hose, 0.8), hip = j.hips[i];
  const boots = k.boots && tube([lerp(knee, ankle, 0.16), lerp(knee, ankle, 0.4), lerp(knee, ankle, 0.8), add(ankle, unit(knee, ankle), 1.4)], [8.8 * w, 8.6 * w, 6.6 * w, 6.6 * w], k.boots, l, { hole: k.hole });
  return group(foot(k.boots ? { ...k, shoe: k.boots } : k, j, i, l),
    k.baggy ? tube([hip, lerp(hip, knee, 0.6), knee, lerp(knee, ankle, 0.22), lerp(knee, ankle, 0.34)], [12 * w, 14 * w, 13 * w, 12.6 * w, 8 * w], hose, l) : tube([hip, lerp(hip, knee, 0.5), knee, lerp(knee, ankle, 0.5), lerp(knee, ankle, 0.97)], [11 * w, 9.8 * w, 8 * w, 7.4 * w, 7.2 * w], hose, l, { hole: k.hole }), boots);
}
// A hand: a palm, a thumb and four fingers, open or shut. The Count's are broad, with long nails cut to a point (Ch. 2).
function hand(k, j, i, l, fine) {
  const [elbow, end] = j.arms[i], u = unit(elbow, end), n = [-u[1], u[0]], q = k.paw ? 1.24 : 1, tint = k.gloves || k.skin[i ? 0 : 1], on = lit(tint, l), off = k.gloves ? dim(tint, l, 0.5) : mix(dim(k.skin[1], l, 0.5), k.skin[0], 0.3), at = (r, t) => add(add(end, u, r * q), n, t * q), shut = j.shut?.[i], s = (j.thumb?.[i] ?? -1);
  if (shut) return group(f([at(-2, -1.9), at(1, -2.6), at(3.6, -2.2), at(4.2, 0.4), at(3, 2.5), at(0, 2.4), at(-2, 1.8)], off), f([at(-1.6, -1.8), at(1, -2.6), at(3.6, -2.2), at(3.8, -0.2), at(0.6, 0)], on), fine && strokes([0.8, 2.1].map((r) => [at(r, -2), at(r + 0.3, 2)]), 0.5, off));
  return group(f([at(-2, -1.8), at(1.6, -2.5), at(4.4, -2.2), at(7.6, -1), at(8, 0.3), at(6, 1.6), at(2, 2.4), at(-2, 1.8)], off), f([at(-1.6, -1.7), at(1.6, -2.5), at(4.4, -2.2), at(7.6, -1), at(4, -0.4), at(0, 0)], on), f([at(0.4, 1.6 * s), at(2.8, 3.8 * s), at(5, 3.6 * s), at(3.4, 1.4 * s)], on),
    fine && strokes([-0.6, 0.6].map((t) => [at(3.4, t), at(7.2, t * 0.7)]), 0.5, off), k.nails && strokes([-1.2, -0.1, 1].map((t) => [at(6.4, t), at(10.4, t * 1.3)]), 0.9, "#f1ecd8"));
}
function arm(k, j, i, l, fine) {
  if (!j.arms[i]) return null;
  const [elbow, end] = j.arms[i], from = j.shoulders[i], big = Math.sqrt(k.w[0] / 20), base = k.sleeve || k.top, cloth = k.hole ? TINT.BLACK : i ? base : shade(base, 0.8), up = lerp(from, elbow, 0.5), c = see(k, l), low = lerp(elbow, end, 0.92), u = unit(elbow, end);
  if (k.sleeves === "puff") return group(hand(k, j, i, l, fine), tube([up, elbow, lerp(elbow, end, 0.5), low], [6.4, 6, 5, 4], cloth, l), f(P.limb([add(from, j.a, -1.4), up, lerp(from, elbow, 0.86)], [9, 12.6, 7], { cap: true }), c.off(cloth)), f(shoulderLight([add(from, j.a, -1.4), up, lerp(from, elbow, 0.86)], [9, 12.6, 7], c.side, j), c.on(cloth)), line([low, add(low, u, -0.1)], 1, cloth));
  if (k.sleeves === "full") return group(hand(k, j, i, l, fine), tube([from, up, elbow, lerp(elbow, end, 0.6), lerp(elbow, end, 0.84)], [8, 11.6, 12.4, 11, 5.4], cloth, l, { cap: true }), k.cuff && line([lerp(elbow, end, 0.86), lerp(elbow, end, 0.94)], 5, lit(k.cuff, l), [1, 1]));
  if (k.sleeves === "hang") { // Wide old sleeves that fall open from the forearm.
    const drop = 17, fall = [add(low, [1.4, 1]), add(low, [2, drop * 0.7]), add(low, [-3, drop * 1.25]), add(lerp(elbow, low, 0.4), [-1, drop]), add(elbow, [-2.4, 7])];
    return group(hand(k, j, i, l, fine), f([add(from, j.front, 4), lerp(up, elbow, 0.4), add(low, [1.4, -2]), ...fall, add(up, j.front, -4), add(from, j.front, -4)], c.off(cloth)), f([...(c.side > 0 ? [add(low, [1.4, -2]), add(low, [1.6, 2]), add(low, [2, drop * 0.7]), add(low, [-1.6, drop]), add(lerp(elbow, low, 0.7), [0, 3])] : [add(from, j.front, -4), add(up, j.front, -4), add(elbow, [-2.4, 7]), add(lerp(elbow, low, 0.4), [-1, drop]), add(elbow, [1.6, 3]), add(up, j.front, -0.6)])], c.on(cloth)), k.cuff && line([add(low, [1.6, -1]), add(low, [2, drop * 0.7]), add(low, [-3, drop * 1.25])], 1.4, lit(k.cuff, l), [1, 0.6]));
  }
  const cuffs = k.cuffs && line([lerp(elbow, end, 0.88), lerp(elbow, end, 1.0)], 4.6 * big, lit(k.cuffs, l), [1, 1]), skinny = k.rolled && tube([lerp(elbow, end, 0.1), lerp(elbow, end, 0.95)], [5.4 * big, 3.8 * big], k.skin[i ? 0 : 1], l);
  return group(hand(k, j, i, l, fine), cuffs, skinny, tube(k.rolled ? [from, up, elbow, lerp(elbow, end, 0.18)] : [from, up, elbow, lerp(elbow, end, 0.45), low], (k.rolled ? [9, 8.4, 7.4, 7.4] : [9.4, 8.4, 7, 6.6, 5.6]).map((v) => v * big * (k.bulk || 1)), cloth, l, { cap: true, hole: k.hole }), k.fur && line([lerp(elbow, end, 0.78), lerp(elbow, end, 0.96)], 8.4, lit(k.fur, l), [1, 1]));
}
const shoulderLight = (line3, widths, side, j) => { const w = widths.map((v) => v / 2); return [...line3.map((p, i) => add(p, j.front, side * w[i])), ...line3.map((p, i) => add(p, j.front, side * w[i] * 0.1)).reverse()]; };

// Points down the legs: t is 0 at the hips and 1 at the ankles, u is how far to the front.
function below(j) {
  const mid = [0, 1].map((n) => { const v = j.legs.filter(Boolean).map((g) => g[n]); return v.reduce((s, p) => [s[0] + p[0] / v.length, s[1] + p[1] / v.length], [0, 0]); });
  return (t, u) => { const p = t < 0.5 ? lerp(j.hip, mid[0], t * 2) : lerp(mid[0], mid[1], t * 2 - 1), a = t < 0.5 ? unit(j.hip, mid[0]) : unit(lerp(j.hip, mid[0], 0.5), mid[1]); return add(p, [a[1], -a[0]], u); };
}
const edgeX = (j, i) => j.legs[i] ? j.legs[i][1][0] : 0;

// ---- men ----
// A coat, seen a little from the front: it hangs open over a waistcoat, or is buttoned to the neck.
function coat(k, j, l) {
  const { on } = j, [sh, wa, hi] = k.w, c = see(k, l), t = k.long ?? 0.2, low = below(j), tint = k.top, wide = k.flare ?? 1, far = Math.max(edgeX(j, 0), edgeX(j, 1)) - j.hip[0], near = Math.min(edgeX(j, 0), edgeX(j, 1)) - j.hip[0], ext = Math.max(0, t - 0.12);
  const back = [on(-0.06, -sh * 0.12), on(0.04, -sh * 0.36), on(0.18, -sh * 0.47), on(0.44, -sh * 0.44), on(0.7, -wa * 0.5), on(1, -hi * 0.56), low(t * 0.6, -hi * 0.58 * wide + near * ext * 0.5), low(t, -hi * 0.62 * wide + near * ext)];
  const fore = [low(t, hi * 0.6 * wide + far * ext), low(t * 0.6, hi * 0.57 * wide + far * ext * 0.5), on(1, hi * 0.54), on(0.7, wa * 0.52), on(0.4, sh * 0.43), on(0.18, sh * 0.42), on(0.04, sh * 0.28), on(-0.06, sh * 0.16)];
  if (k.hole) return f([...back, ...fore], TINT.BLACK);
  const open = k.vest !== undefined, slant = c.side > 0;
  const body = [f([...back, ...fore], c.off(tint))];
  if (open) {
    const v = k.vest || tint, gap = [on(-0.05, sh * 0.02), on(0.24, sh * 0.13), on(0.62, wa * 0.12), on(0.98, hi * 0.1), on(1.02, hi * 0.42), on(0.62, wa * 0.42), on(0.24, sh * 0.36), on(-0.02, sh * 0.2)];
    body.push(f(gap, slant ? c.on(v) : c.off(v, 0.7)), f([on(-0.06, sh * 0.02), on(0.2, sh * 0.13), on(0.34, sh * 0.24), on(0.2, sh * 0.3), on(-0.03, sh * 0.2)], slant ? c.on("#f0ece2") : c.off("#f0ece2", 0.35)), k.tie && f([on(-0.01, sh * 0.1), on(0.3, sh * 0.2), on(0.33, sh * 0.25), on(0.27, sh * 0.27), on(0, sh * 0.18)], k.tie),
      k.chain && line([on(0.6, wa * 0.12), on(0.68, wa * 0.26), on(0.6, wa * 0.4)], 0.9, "#d9b25a", [0.8, 0.8]));
    // The near half of the coat, and its lapel.
    const half = [...back, low(t, hi * 0.06), on(1, hi * 0.08), on(0.62, wa * 0.1), on(0.24, sh * 0.12), on(-0.06, sh * 0.02)];
    body.push(f(half, slant ? c.off(tint, 0.62) : c.off(tint)), slant ? f([on(0.02, sh * 0.02), on(0.12, -sh * 0.12), on(0.3, -sh * 0.02), on(0.62, wa * 0.1), on(0.24, sh * 0.12)], c.on(tint, 0.9)) : f([on(-0.05, -sh * 0.1), on(0.04, -sh * 0.36), on(0.18, -sh * 0.47), on(0.44, -sh * 0.44), on(0.7, -wa * 0.5), on(1, -hi * 0.56), low(t, -hi * 0.62 * wide + near * ext), low(t, -hi * 0.26 * wide + near * ext), on(1, -hi * 0.26), on(0.66, -wa * 0.24), on(0.34, -sh * 0.18), on(0.1, -sh * 0.14)], c.on(tint)),
      slant && f([on(1.02, hi * 0.42), on(0.62, wa * 0.42), on(0.24, sh * 0.36), on(0.06, sh * 0.27), on(0.18, sh * 0.42), on(0.4, sh * 0.43), on(0.7, wa * 0.52), on(1, hi * 0.54), low(t, hi * 0.6 * wide + far * ext), low(t, hi * 0.4)], c.on(tint)));
  } else {
    const plane = slant ? [on(-0.03, sh * 0.14), on(0.06, sh * 0.02), on(0.3, sh * 0.08), on(0.64, wa * 0.08), on(1, hi * 0.06), low(t, hi * 0.04 + far * ext * 0.6), ...fore.slice(0, -1)] : [...back.slice(1), low(t, -hi * 0.2 * wide + near * ext * 0.6), on(1, -hi * 0.18), on(0.64, -wa * 0.16), on(0.3, -sh * 0.12), on(0.04, -sh * 0.12)];
    body.push(f(plane, c.on(tint)), k.buttons && strokes(times(5, (i) => { const p = on(0.16 + i * 0.17, sh * 0.2); return [add(p, j.front, -0.8), add(p, j.front, 0.8)]; }), 1.5, k.buttons), k.collar && line([on(-0.08, -sh * 0.1), on(-0.01, sh * 0.06), on(0, sh * 0.2)], 3.2, lit(k.collar, l), [1, 1]));
  }
  if (k.belt) body.push(line([on(0.8, -wa * 0.55), on(0.84, 0), on(0.8, wa * 0.56)], k.beltWide || 2.6, c.off(k.belt, 0.5), [1, 1]), k.studs && [-0.36, -0.12, 0.12, 0.36].flatMap((u) => [0.77, 0.88].map((v) => dot(...on(v, wa * u), 0.8, "#e2b65c"))));
  if (k.fur) body.push(line([on(-0.06, -sh * 0.3), on(0.03, sh * 0.02), on(0.12, sh * 0.26)], 7, lit(k.fur, l), [1, 0.8]), line([low(t * 0.98, -hi * 0.6 * wide + near * ext), low(t, hi * 0.58 * wide + far * ext)], 4.6, lit(k.fur, l), [1, 1]), line([on(0.12, sh * 0.26), on(0.9, hi * 0.3), low(t, hi * 0.3 + far * ext * 0.6)], 3.6, lit(k.fur, l), [1, 1]));
  return body;
}
// Shirt or jersey, with braces if there are any.
function shirt(k, j, l) {
  const { on } = j, [sh, wa, hi] = k.w, c = see(k, l), slant = c.side > 0, t = k.top, out = [on(-0.06, -sh * 0.12), on(0.05, -sh * 0.38), on(0.2, -sh * 0.46), on(0.46, -sh * 0.42), on(0.8, -wa * 0.52), on(1.03, -hi * 0.5), on(1.03, hi * 0.5), on(0.8, wa * 0.54), on(0.42, sh * 0.42), on(0.18, sh * 0.4), on(0.04, sh * 0.27), on(-0.06, sh * 0.16)];
  return [f(out, c.off(t, 0.7)), f(slant ? [on(-0.03, sh * 0.14), on(0.3, sh * 0.04), on(0.8, wa * 0.1), on(1.02, hi * 0.08), ...out.slice(6, 11)] : [...out.slice(1, 6), on(1, -hi * 0.12), on(0.7, -wa * 0.12), on(0.3, -sh * 0.1), on(0.04, -sh * 0.14)], c.on(t)),
    k.vest && [f([on(0.02, -sh * 0.34), on(0.2, -sh * 0.46), on(0.46, -sh * 0.42), on(0.8, -wa * 0.53), on(1.05, -hi * 0.5), on(1.05, hi * 0.36), on(0.6, wa * 0.36), on(0.2, sh * 0.1)], c.off(k.vest)), f(slant ? [on(0.2, sh * 0.1), on(0.6, wa * 0.36), on(1.05, hi * 0.36), on(1.05, hi * 0.06), on(0.6, 0), on(0.26, -sh * 0.08)] : [on(0.2, -sh * 0.46), on(0.46, -sh * 0.42), on(0.8, -wa * 0.53), on(1.05, -hi * 0.5), on(1.05, -hi * 0.2), on(0.6, -wa * 0.2), on(0.24, -sh * 0.16)], c.on(k.vest))],
    k.belt && line([on(0.98, -hi * 0.52), on(1, hi * 0.52)], 2.4, k.belt, [1, 1]), k.beads && [line([on(-0.05, -sh * 0.16), on(0.07, sh * 0.02), on(0.2, sh * 0.2)], 1.1, "#3a2016", [1, 1]), line([on(0, sh * 0.34), on(0.09, sh * 0.29), on(0.2, sh * 0.2)], 1.1, "#3a2016", [1, 1]), line([on(0.2, sh * 0.2), on(0.42, sh * 0.2)], 2.2, "#a8690f", [1, 1]), line([on(0.27, sh * 0.09), on(0.27, sh * 0.31)], 2.2, "#a8690f", [1, 1])]];
}

// ---- women ----
// A dress of the 1890s: a close bodice, a high collar and a skirt that falls clear to the floor.
function dress(k, j, l, fine) {
  const { on } = j, [sh, wa, hi] = k.w, c = see(k, l), slant = c.side > 0, t = k.top, s = k.skirt || t, low = below(j), feet = [edgeX(j, 0), edgeX(j, 1)], x0 = Math.min(...feet), x1 = Math.max(...feet), sits = Math.abs(j.legs[0][0][0] - j.hip[0]) > 14, g = k.lift ?? -0.4, train = k.train ?? 5, full = k.full ?? 5;
  const knee = j.legs[0][0], back = sits ? [on(0.72, -wa * 0.48), on(1.02, -hi * 0.62), [j.hip[0] - 7, j.hip[1] + 9], [x0 - 7, g]] : [on(0.72, -wa * 0.48), on(0.98, -hi * 0.6), low(0.3, -hi * 0.66 - full * 0.3), low(0.7, -hi * 0.68 - full * 0.8), [x0 - 5 - full - train, g]];
  const fore = sits ? [[x1 + 7, g], add(knee, [7, 6]), add(knee, [4, -5]), on(1, hi * 0.6), on(0.72, wa * 0.5)] : [[x1 + 6 + full * 0.6, g], low(0.7, hi * 0.66 + full * 0.7), low(0.3, hi * 0.6 + full * 0.2), on(0.98, hi * 0.5), on(0.72, wa * 0.5)];
  const hemAt = (u) => [x0 - 5 - full - train + (x1 - x0 + 11 + 1.6 * full + train) * u, g], hem = (u) => (sits ? [x0 - 7 + (x1 - x0 + 14) * u, g] : hemAt(u));
  const bust = 1.6, body = [on(-0.06, -sh * 0.12), on(0.06, -sh * 0.36), on(0.24, -sh * 0.44), on(0.5, -wa * 0.54), on(0.74, -wa * 0.5), on(0.78, -wa * 0.5), on(0.78, wa * 0.52), on(0.72, wa * 0.5), on(0.44, sh * 0.44 + bust), on(0.24, sh * 0.44 + bust * 0.6), on(0.06, sh * 0.26), on(-0.06, sh * 0.16)];
  return group(
    f([...back, ...fore], c.off(s)), f(slant ? [...fore, on(0.8, wa * 0.1), sits ? add(knee, [-6, -4]) : low(0.4, hi * 0.16), hem(0.66)] : [...back, hem(0.3), sits ? [j.hip[0], j.hip[1] + 6] : low(0.4, -hi * 0.3), on(0.8, -wa * 0.12)], c.on(s)),
    fine && !sits && [line([on(0.84, wa * 0.02), low(0.4, 0.4), hem(0.52)], 1.1, dim(s, l, 1.3)), line([on(0.84, -wa * 0.2), low(0.4, -hi * 0.34), hem(0.24)], 1, dim(s, l, slant ? 1.3 : 0.7))],
    k.mud && !sits && f([hem(0), hem(1), [hem(0.9)[0], g - 5], [hem(0.7)[0], g - 3.4], [hem(0.45)[0], g - 6], [hem(0.2)[0], g - 3]], "#3b2c22"),
    k.hemBand && line([[hem(0.02)[0], g - 3], [hem(0.5)[0], g - 2.4], [hem(0.98)[0], g - 3]], 1.8, lit(k.hemBand, l), [1, 1]),
    f(body, c.off(t)), f(slant ? [on(-0.03, sh * 0.13), on(0.24, sh * 0.06), on(0.76, wa * 0.04), ...body.slice(6, 11)] : [...body.slice(1, 6), on(0.76, -wa * 0.14), on(0.24, -sh * 0.14), on(0, -sh * 0.1)], c.on(t)),
    k.laced && strokes(times(4, (i) => [on(0.24 + i * 0.13, sh * 0.14), on(0.24 + i * 0.13, sh * 0.42)]), 1, lit(k.laced, l)), k.sash && line([on(0.74, -wa * 0.55), on(0.78, wa * 0.56)], 3, lit(k.sash, l), [1, 1]),
    k.collar && line([on(-0.13, -sh * 0.1), on(-0.09, sh * 0.06), on(-0.1, sh * 0.2)], 3.6, lit(k.collar, l), [1, 1]), k.apron && f([on(0.76, -wa * 0.02), low(0.3, 0), [hem(0.42)[0], g - 6], [hem(0.96)[0], g - 6], low(0.3, hi * 0.6), on(0.76, wa * 0.52)], slant ? c.on(k.apron) : c.off(k.apron, 0.5)),
    k.apron && strokes(times(4, (i) => [[hem(0.46)[0], g - 9 - i * 3.4], [hem(0.93)[0], g - 9 - i * 3.4]]), 1, lit(k.stripe || "#d9c27a", l)));
}
// Something loose from the shoulders to the feet: a nightdress, a shroud.
function loose(k, j, l, fine) {
  const { on } = j, [sh, , hi] = k.w, c = see(k, l), slant = c.side > 0, t = k.top, low = below(j), x0 = Math.min(edgeX(j, 0), edgeX(j, 1)), x1 = Math.max(edgeX(j, 0), edgeX(j, 1)), g = k.lift ?? -6;
  const back = [on(-0.06, -sh * 0.12), on(0.06, -sh * 0.38), on(0.24, -sh * 0.46), on(0.6, -sh * 0.44), on(1, -hi * 0.66), low(0.5, -hi * 0.74), [x0 - 8, g]], fore = [[x1 + 8, g], low(0.5, hi * 0.72), on(1, hi * 0.62), on(0.6, sh * 0.48), on(0.24, sh * 0.44), on(0.06, sh * 0.26), on(-0.06, sh * 0.16)], m = (u) => [x0 - 8 + (x1 - x0 + 16) * u, g];
  return group(f([...back, ...fore], c.off(t, 0.8)), f(slant ? [on(-0.03, sh * 0.13), on(0.3, sh * 0.06), on(1, hi * 0.08), low(0.5, hi * 0.1), m(0.6), ...fore.slice(0, -1)] : [...back.slice(1), m(0.36), low(0.5, -hi * 0.22), on(1, -hi * 0.2), on(0.3, -sh * 0.14)], c.on(t)),
    fine && [line([on(0.3, sh * 0.02), on(1, -hi * 0.06), m(0.44)], 1.1, dim(t, l, 1.1)), line([on(0.4, sh * 0.26), on(1, hi * 0.3), m(0.78)], 0.9, dim(t, l, slant ? 0.6 : 1.1))], k.collar && line([on(-0.07, -sh * 0.12), on(-0.02, sh * 0.06), on(-0.03, sh * 0.2)], 2.6, lit(k.collar, l), [1, 1]));
}
// A shawl over the shoulders, its ends in front.
const shawl = (k, j, l) => { const { on } = j, sh = k.w[0], c = see(k, l), slant = c.side > 0, t = k.shawl; return group(f([on(-0.1, -sh * 0.2), on(0.06, -sh * 0.5), on(0.34, -sh * 0.66), on(0.76, -sh * 0.6), on(1, -sh * 0.36), on(0.7, 0), on(0.5, sh * 0.3), on(0.92, sh * 0.5), on(0.6, sh * 0.62), on(0.2, sh * 0.54), on(-0.04, sh * 0.26)], c.off(t)), f(slant ? [on(-0.02, sh * 0.2), on(0.22, sh * 0.2), on(0.5, sh * 0.3), on(0.92, sh * 0.5), on(0.6, sh * 0.62), on(0.2, sh * 0.54)] : [on(0.02, -sh * 0.44), on(0.34, -sh * 0.66), on(0.76, -sh * 0.6), on(1, -sh * 0.36), on(0.66, -sh * 0.3), on(0.3, -sh * 0.24)], c.on(t)), strokes(times(6, (i) => { const p = lerp(on(0.76, -sh * 0.6), on(1, -sh * 0.36), i / 5); return [p, add(p, j.a, 4)]; }), 0.8, c.on(t))); };
// A cloak or cape from the shoulders; far is drawn behind the body.
const cloak = (k, j, l) => { const { on } = j, sh = k.w[0], c = see(k, l), low = below(j), t = k.cloak; return group(f([on(-0.1, -sh * 0.16), on(0.06, -sh * 0.56), on(0.6, -sh * 0.8), low(0.4, -sh * 0.92), low(0.86, -sh * 0.98), low(0.88, sh * 0.5), low(0.3, sh * 0.6), on(0.5, sh * 0.66), on(0.1, sh * 0.5), on(-0.1, sh * 0.2)], c.off(t)), !k.hole && c.side < 0 && f([on(0.02, -sh * 0.46), on(0.6, -sh * 0.8), low(0.4, -sh * 0.92), low(0.86, -sh * 0.98), low(0.86, -sh * 0.64), low(0.3, -sh * 0.56), on(0.5, -sh * 0.46)], c.on(t))); };

module.exports = { POSES, skeleton, see, below, leg, arm, hand, foot, coat, shirt, dress, loose, shawl, cloak };
