// The people of The War of the Worlds as solids, dressed for a hot June at the end of the 1890s. cast.js says who wears what.
//
// A grown person is 100 units high and stands with the feet on y 0, looking to +x. +z is the right hand, which is the
// side of the reader when somebody looks to the right. person(look, pose) gives a solid for print(), and a whole crowd
// can be put into one solid: people share a few stuffs by the name of the colour, and one stuff is one set of planes.
"use strict";

const { add, sub, unit, len, lerp, curve, joint, solid, turning, matte, mix, light } = require("./sculpt");
const { times, dice } = require("../../kit/shapes");

const between = (list) => (t) => { const f = Math.max(0, Math.min(1, t)) * (list.length - 1), k = Math.min(list.length - 2, Math.floor(f)); return list[k] + (list[k + 1] - list[k]) * (f - k); };

// The colours of the wardrobe. Dusty, dark and hot: linen, serge, straw, black. Nothing red (crimson is the weed's).
const CLOTH = {
  black: "#2c2a2e", serge: "#38414f", navy: "#2f3d57", jersey: "#3f5d80", grey: "#6d6c6a", tweed: "#7d6a52", brown: "#5b432f", dun: "#9a835f", olive: "#66674a", slate: "#59646b", plum: "#584556", sage: "#7f8a70",
  linen: "#e9e1cd", white: "#f3eee0", straw: "#d9b673", flannel: "#8d8f98", leather: "#4a3223", drill: "#ddd7c4", blueprint: "#8fa3b3", rose: "#c69c8f",
  skin: "#d9a67e", pale: "#e8c3a2", sooty: "#8a6450", burnt: "#cf8262", dark: "#17120f", eye: "#1b1411", hair: "#2a1d15", brownhair: "#59402b", fair: "#c8a868", flaxen: "#dcc58c", greyhair: "#a7a39b", clay: "#a69a80", slime: "#5f7044", scar: "#8c4636", socket: "#8a5a40", lips: "#a8604a", steel: "#aab4b6", brass: "#b08a4b", wood: "#7a5a3a",
};
const SKIN = new Set(["skin", "pale", "burnt", "sooty", "socket", "lips"]);
// The same cloth in the light of a scene: what it is in the shade, in the open, and where the light strikes it.
const AIR = { noon: ["#22303c", "#fff8e2", 0.58, 0.46], gold: ["#1f1612", "#ffd58a", 0.66, 0.6], fire: ["#1a0f0d", "#ff9b4a", 0.72, 0.62], moon: ["#0e1622", "#c6d5e6", 0.7, 0.5], dawn: ["#2a2430", "#ffe9c4", 0.55, 0.55], lamp: ["#17100c", "#f6c46e", 0.66, 0.55], haze: ["#5d5648", "#f1dcae", 0.6, 0.5] };
const wardrobe = (air = "noon", { tones = 3, wet = 0, fade, much = 0 } = {}) => { const [shade, glare, down, up] = AIR[air] || air; return Object.fromEntries(Object.entries(CLOTH).map(([name, tint]) => { const t = mix(wet ? mix(tint, "#1d2a2c", wet) : tint, fade || tint, much), warm = SKIN.has(name), dark = mix(t, warm ? mix(shade, "#6b3420", 0.55) : shade, warm ? down * 0.38 : down), lit = mix(t, glare, up), list = tones === 2 ? [mix(t, shade, down * 0.55), mix(t, glare, up * 0.6)] : tones === 3 ? [dark, mix(t, shade, 0.12), lit] : [mix(t, shade, Math.min(1, down * 1.25)), dark, mix(t, shade, 0.1), mix(t, glare, up * 0.5), lit]; return [name, matte(list.map((c) => (fade && much ? mix(c, fade, much * 0.6) : c)), { cuts: { 2: [0.55], 3: [0.42, 0.78], 5: [0.28, 0.46, 0.68, 0.88] }[tones] })]; })); };

// ---- poses ----
// hip and neck are points; feet and hands are [right, left]. A hand may be null for one that hangs. head turns from the way the chest looks.
const POSES = {
  stand: { feet: [[2, 0, 6], [-3, 0, -6]], hands: [[4, 41, 14], [2, 41, -14]] },
  ease: { feet: [[5, 0, 7], [-5, 0, -6]], hands: [[9, 56, 8], [3, 42, -14]] },
  walk: { hip: [0, 49, 0], feet: [[-15, 2, 4], [16, 0, -4]], hands: [[15, 48, 12], [-12, 45, -13]], neck: [3, 81, 0], toes: [32, -8] },
  run: { hip: [0, 48, 0], feet: [[-27, 14, 4], [22, 3, -4]], hands: [[21, 63, 10], [-12, 57, -14]], neck: [11, 77, 0], toes: [62, -10] },
  flee: { hip: [0, 47, 0], feet: [[25, 2, 4], [-26, 12, -4]], hands: [[-6, 60, 17], [27, 78, -10]], neck: [12, 76, 0], toes: [-10, 60] },
  rail: { hip: [-2, 50, 0], feet: [[-4, 0, 7], [-10, 0, -6]], hands: [[17, 57, 11], [17, 57, -11]], neck: [6, 80, 0] },
  wave: { feet: [[2, 0, 6], [-3, 0, -6]], hands: [[10, 113, 12], [8, 55, -13]], neck: [2, 83, 0] },
  cheer: { feet: [[3, 0, 7], [-4, 0, -7]], hands: [[7, 112, 17], [6, 108, -17]], neck: [1, 83, 0] },
  point: { feet: [[4, 0, 6], [-5, 0, -6]], hands: [[36, 82, 9], [0, 42, -14]] },
  shield: { feet: [[-6, 0, 6], [7, 0, -6]], hands: [[14, 92, 5], [4, 48, -13]], neck: [-3, 81, 0] },
  carry: { hip: [0, 49, 0], feet: [[-10, 1, 5], [12, 0, -5]], hands: [[4, 94, 12], [5, 90, -9]], neck: [4, 79, 0] },
  crouch: { hip: [-8, 30, 0], feet: [[4, 0, 8], [-12, 0, -8]], hands: [[17, 32, 10], [15, 36, -10]], neck: [12, 53, 0] },
  kneel: { hip: [-2, 27, 0], feet: [[15, 0, 7], [-24, 3, -6]], hands: [[18, 36, 10], [14, 40, -9]], neck: [4, 58, 0], toes: [0, 80] },
  wade: { hip: [0, 47, 0], feet: [[-10, 0, 6], [13, 3, -6]], hands: [[14, 62, 18], [12, 66, -18]], neck: [5, 78, 0] },
  sink: { hip: [-10, 36, 0], feet: [[8, 0, 9], [-22, 0, -9]], hands: [[24, 60, 16], [8, 70, -20]], neck: [0, 66, 0] },
  sit: { hip: [0, 26, 0], feet: [[25, 0, 6], [22, 0, -6]], hands: [[20, 34, 9], [18, 33, -9]], neck: [-2, 57, 0] },
  lie: { hip: [0, 8, 0], feet: [[46, 3, 6], [44, 3, -7]], hands: [[-8, 5, 20], [-20, 5, -20]], neck: [-32, 9, 0], face: [0, 1, 0] },
  // At a rail (41 high) or a parapet: what they hold carries them.
  lean: { hip: [-10, 48, 0], arch: [-3, 3, 0], feet: [[-4, 0, 6], [-19, 1, -7]], hands: [[20, 44, 7], [18, 44, -10]], neck: [11, 75, 0], toes: [0, -14], grip: ["grip", "grip"] },
  strain: { hip: [-1, 53, 0], arch: [3, 0, 0], feet: [[-5, 4, 6], [-9, 3, -6]], hands: [[17, 45, 9], [15, 45, -12]], neck: [5, 85, 0], toes: [-26, -22], grip: ["grip", "grip"] },
  hat: { hip: [-1, 51, 0], arch: [3, 0, 0], feet: [[6, 0, 7], [-9, 0, -6]], hands: [[9, 118, 13], [15, 45, -13]], neck: [-1, 83, 0], grip: ["fist", "grip"] },
  gasp: { hip: [-2, 50, 0], arch: [-2, 0, 0], feet: [[3, 0, 5], [-6, 0, -6]], hands: [[10, 88, 3], [9, 86, -4]], neck: [2, 81, 0], grip: ["flat", "flat"] },
  recoil: { hip: [5, 48, 0], arch: [4, 0, 0], feet: [[15, 0, 8], [-10, 1, -8]], hands: [[17, 84, 12], [2, 46, -17]], neck: [-6, 79, 0], toes: [10, -12], grip: ["flat", "loose"] },
  shelter: { hip: [-1, 50, 0], arch: [-2, 0, 0], feet: [[4, 0, 7], [-6, 0, -6]], hands: [[17, 70, 16], [14, 60, -8]], neck: [3, 81, 0], grip: ["loose", "loose"] },
  embrace: { feet: [[3, 0, 6], [-4, 0, -6]], hands: [[14, 70, 4], [13, 66, -6]], neck: [4, 82, 0] },
};

// ---- the head ----
// A head is modelled and not marked: brow, socket, nose, lips and jaw are there, and the light finds them. How far the face
// comes forward at each height, how far the skull goes back, how broad it is: chin at -8, crown at 7.7.
const bump = (v, at, w) => Math.exp(-(((v - at) / w) ** 2));
const along = (list) => { const m = list.map(([y, v], i) => { const [a, b] = [list[Math.max(0, i - 1)], list[Math.min(list.length - 1, i + 1)]]; return (b[1] - a[1]) / (b[0] - a[0]); }); return (y) => { let i = 0; while (i < list.length - 2 && y > list[i + 1][0]) i++; const [a, b] = [list[i], list[i + 1]], h = b[0] - a[0], t = Math.max(0, Math.min(1, (y - a[0]) / h)), u = t * t, w = u * t; return (2 * w - 3 * u + 1) * a[1] + (w - 2 * u + t) * h * m[i] + (3 * u - 2 * w) * b[1] + (w - u) * h * m[i + 1]; }; };
const FRONT = along([[-8.5, 0.6], [-8, 3.6], [-7, 4.75], [-5.9, 4.5], [-4.6, 4.75], [-3, 4.95], [-1, 5.05], [1, 5.15], [2.2, 5.6], [4, 5.3], [5.8, 4.1], [7.1, 2.2], [7.75, 0.2]]);
const REAR = along([[-8.5, 0.4], [-7.4, 0.8], [-6, 1.8], [-4.4, 3.5], [-2.4, 5], [0.6, 6.3], [3, 6.3], [5.4, 5], [7, 2.8], [7.75, 0.2]]);
const WIDE = along([[-8.5, 0.4], [-8, 1.7], [-7, 2.7], [-5.4, 3.7], [-3.4, 4.25], [-1, 4.7], [1.6, 4.95], [3.6, 4.85], [5.6, 3.9], [7, 2.3], [7.75, 0.2]]);
const NOSE = along([[-3.3, 0], [-2.75, 1.1], [-2.1, 2.7], [-1.1, 2], [0.4, 1.05], [1.4, 0.35], [2, 0]]), NOSED = along([[-3.3, 1.2], [-2.3, 1.05], [-1, 0.72], [1.4, 0.6]]);
function skull(k) {
  const soft = k.woman ? 0.72 : 1, chin = k.chin ?? 1, jaw = k.woman ? 0.93 : 1;
  return (az, y, bare) => {
    const c = Math.cos(az), d = Math.sin(az), low = y < -3 ? 1 - (1 - jaw) * Math.min(1, (-3 - y) / 3) : 1, z = Math.sign(d) * Math.abs(d) ** 0.9 * WIDE(y) * low, f = c > 0 ? c ** 0.86 : 0;
    if (c <= 0) return [c * REAR(y), y, z];
    let x = f * FRONT(y); if (bare) return [x, y, z];
    const m = Math.abs(z);
    x += NOSE(y) * soft ** 0.6 * Math.exp(-((z / NOSED(y)) ** 2)); // the nose
    x += (0.42 * bump(y, 2.05, 0.6) * soft * bump(m, 1.8, 1.5)) - 0.95 * bump(m, 2.15, 1.15) * bump(y, 0.72, 0.8) + 0.42 * bump(m, 3.1, 1.1) * bump(y, -1.2, 1) - 0.35 * bump(m, 3, 1) * bump(y, -4, 1.2); // brow, socket, cheekbone, cheek
    x += bump(z, 0, 1.75) * (0.62 * bump(y, -4.15, 0.42) + 0.5 * bump(y, -5.2, 0.42) - 0.3 * bump(y, -4.68, 0.2)) + chin * 0.85 * bump(z, 0, 1.7) * bump(y, -7, 0.85) - 0.25 * bump(z, 0, 1.6) * bump(y, -6, 0.45); // lips, chin
    if (chin < 0) x += 1.5 * chin * bump(y, -7.2, 1.7);
    return [x, y, z];
  };
}
function head(s, at, turn, k) {
  const turned = turning(turn), go = (p) => add(at, turned(p)), skin = k.face || k.skin, big = k.head ?? 1, fine = k.fine, close = k.close, form = skull(k), put = (p) => go(p.map((v) => v * big));
  const R = close ? 60 : fine ? 40 : 22, M = close ? 72 : fine ? 52 : 26, level = (i) => { const t = i / R; return -8.5 + 16.25 * (t + 0.035 * Math.sin(t * Math.PI * 2)); }, around = (q) => { const t = (q / M) * 2 - 1; return Math.PI * (0.62 * t + 0.38 * t ** 3); }; // closer together where the face is
  s.loft(times(R + 1, (i) => times(M, (q) => put(form(around(q), level(i))))), skin, { caps: [false, false] });
  // Soot lies on the same skin, in smears: over the brow, down the cheeks, round the jaw.
  if (k.soot) s.loft(times(R + 1, (i) => times(M, (q) => { const az = around(q), y = level(i), smear = Math.sin(az * 3.1 + y * 0.7 + 0.6) + Math.sin(az * 6.3 - y * 0.55 + 2) * 0.7 + (y > 2.3 || y < -3.2 ? 0.35 : -0.2), g = smear > 0.42 ? 1.014 : 0.94; return put(form(az, y).map((v) => v * g)); })), "sooty", { caps: [false, false] });
  s.tube([put([-1.4, -3.6, 0]), lerp(put([-1.2, -6.4, 0]), k.root, 0.4), k.root], [3.1, 2.8, 3.4].map((v) => v * (k.woman ? 0.82 : 1.04)), k.skin, { round: 14 });
  for (const z of [-1, 1]) { s.ball(put([-0.6, -0.4, z * 4.75]), [1.05 * big, 1.75 * big, 0.6 * big], skin, { turn: { ...turn, yaw: turn.yaw + z * 14 }, n: 7, m: 11 }); if (close) s.ball(put([-0.35, -0.2, z * 5.2]), [0.55 * big, 1.05 * big, 0.24 * big], "socket", { turn, n: 6, m: 9 }); }
  for (const z of [-1, 1]) {
    const eye = (x, y, w) => put([x, y, z * w]), stare = k.wide > 1 ? 1.25 : 1, lift = close && k.wide > 1.35 ? 0.42 : 0;
    if (close) {
      // From near by an eye is a ball under a lid.
      s.ball(eye(4.02, 0.66, 2.12), [(0.98 + lift * 0.25) * big, (0.92 + lift * 0.6) * big, 1.04 * big], "white", { turn, n: 12, m: 18 }); const see = turning({ yaw: turn.yaw + (k.gaze?.yaw || 0), pitch: (turn.pitch || 0) + (k.gaze?.pitch || 0) }), mid = eye(4.02, 0.66, 2.12);
      s.ball(add(mid, see([(0.66 + lift * 0.4) * big, 0, 0])), [0.42 * big, 0.5 * big * stare, 0.5 * big], k.iris || "eye", { turn, n: 8, m: 12 });
      s.tube([[4.45, 0.92 + lift, 1.15], [5.18, 1.28 * (0.8 + 0.2 * stare) + lift * 1.3, 1.95], [4.62, 0.98 + lift * 0.6, 3.12]].map(([a, b, c]) => put([a, b, z * c])), [0.16, 0.34, 0.14], "socket", { round: 7 }); s.tube([[4.4, 0.36 - lift * 0.4, 1.2], [4.98, 0.06 - lift * 0.8, 2], [4.5, 0.34 - lift * 0.4, 3]].map(([a, b, c]) => put([a, b, z * c])), [0.1, 0.24, 0.1], skin, { round: 6 });
    } else if (fine) s.tube([[4.72, 0.52, 1.05], [5.02, 0.72, 1.9], [4.5, 0.55, 3]].map(([a, b, c]) => put([a, b, z * c])), [0.16, 0.46 * stare, 0.2], "socket", { round: 7 });
    if (fine) s.tube([[5.45, 1.72, 0.95], [5.55, 2.15, 1.9], [4.75, 1.8, 3.3]].map(([a, b, c]) => put([a, b + (k.fear ? (close ? 0.45 + 0.8 * (2 - c) : 0.35 * (2.4 - c)) : 0), z * c])), (close ? [0.26, 0.4, 0.12] : [0.2, 0.36, 0.1]).map((v) => v * big), k.hair || "hair", { round: 6 });
  }
  if (fine) s.tube([[4.75, -4.72, 1.65], [5.32, -4.6, 0.6], [5.32, -4.6, -0.6], [4.75, -4.72, -1.65]].map(put), [0.1, 0.24, 0.24, 0.1].map((v) => v * big * (k.gape ? 2.6 : 1)), k.gape ? "dark" : "lips", { round: 7 });
  // A beard grows on the jaw: the same form, a little further out, and more so at the chin.
  if (k.beard) { const thick = k.beard === "short" ? 0.35 : 1, edge = (az) => -1.4 - 3.1 * bump(az, 0, 0.42) + 0.6 * Math.max(0, Math.abs(az) - 1); s.loft(times(17, (i) => times(M, (q) => { const az = around(q), t = i / 16, y0 = -8.5, y1 = edge(az), y = y0 + (y1 - y0) * t, g = 1 + (0.1 + 0.14 * bump(az, 0, 0.7)) * thick * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.5 * (Math.abs(az) < 1.75 ? 1 : -0.6), [x, , z] = form(az, y, true), rough = 1 + 0.02 * Math.sin(az * 31 + y * 3); return put([x * g * rough + (0.5 * thick + 0.25) * bump(az, 0, 0.6) * Math.sin(Math.PI * t) ** 0.5, y - 1.5 * thick * bump(az, 0, 0.8) * (1 - t) ** 2, z * g * rough]); })), k.hair, { caps: [true, false] }); }
  if (k.moustache) s.tube([[4.2, -4.3, 2.9], [5.5, -3.5, 1.3], [5.9, -3.2, 0], [5.5, -3.5, -1.3], [4.2, -4.3, -2.9]].map(([a, b, c]) => go([a * big, b * big, c * big])), [0.3, 0.95, 0.9, 0.95, 0.3], k.hair, { round: 7 });
  // Hair: a cap that leaves the face free, and what is done with it.
  const cap = (grow, low) => s.loft(times((fine ? 34 : 18) + 1, (i) => { const n = fine ? 34 : 18, y = low + (8 - low) * (i / n); return times(M, (q) => {
    // Free: the face as far up as the brow, the ear, and the neck below the nape.
    const az = around(q), a = Math.abs(az), [x, , z] = form(az, Math.min(7.7, y), true), line = 4.3 - 0.7 * Math.max(0, a - 0.5) - 3.4 * Math.max(0, a - 1.05), ear = a < 2 && y < 0.6 + 3 * Math.max(0, 1.5 - a), off = (a < 1.3 && y < line) || ear, g = off ? 0.88 : grow * (y < line + 1.1 && a < 1.3 ? 0.985 : 1);
    const lock = k.curls ? 1 + 0.06 * Math.sin(a * 14 + y * 0.8) * Math.sin(y * 2.4) : k.wild ? 1 + 0.09 * Math.max(0, Math.sin(az * 8 + y * 0.9)) : 1 + (fine ? 0.016 * Math.sin(az * 19 + y * 1.1) : 0);
    return put([x * g * lock, Math.min(y, 7.8) * (off ? 0.99 : 0.96 + 0.1 * (grow - 0.96)) * (y > 6 ? lock : 1) + (off ? 0 : (grow - 1) * 5), z * g * lock]); }); }), k.hair, { caps: [true, true] });
  if (!k.bald) cap(k.woman ? 1.13 : 1.07, k.woman ? -4.6 : -3.6);
  if (k.forelock) for (const [a, b, c] of [[5.9, 2.6, 1.6], [6, 1.9, -0.8], [5.2, 2.6, 3.2]]) s.tube([[1.6, 7.2, c * 0.4], [5, 5.4, c * 0.8], [a, b, c]].map((p) => go(p.map((v) => v * big))), [1.1, 0.95, 0.2], k.hair, { round: 6 });
  if (k.style === "bun") s.ball(go([-5.2 * big, 5.2 * big, 0]), [3.6, 3.1, 3.4], k.hair, { turn, n: 9, m: 12 });
  if (k.style === "knot") s.ball(go([-6.6 * big, -1.6 * big, 0]), [3, 2.7, 3], k.hair, { turn, n: 9, m: 12 });
  if (k.style === "long") s.ball(go([-4 * big, -5 * big, 0]), [3.6, 8.6, 5], k.hair, { turn, n: 10, m: 14 });
  // Hats.
  const hat = k.hat, on = (a, b, prof, stuff) => s.lathe(go(a), go(b), prof, stuff, { round: 20 }), H = big;
  if (hat === "bowler") on([-0.6, 3.4 * H, 0], [-1.4, 14 * H, 0], [[0, 9.4], [0.7, 9.6], [1, 6.7], [4.6, 6.5], [7, 5.4], [8.4, 3], [8.9, 0.2]], k.hatTint || "black");
  if (hat === "boater") { on([-0.6, 3.8 * H, 0], [-1.2, 12 * H, 0], [[0, 10.4], [0.8, 10.4], [0.9, 6.7], [5, 6.5], [5.3, 6.2], [5.4, 0.2]], "straw"); on([-0.7, 4.7 * H, 0], [-1, 8 * H, 0], [[0, 6.95], [1.9, 6.85]], k.band || "navy"); }
  if (hat === "topper") on([-0.6, 3.8 * H, 0], [-1.8, 18 * H, 0], [[0, 9], [0.7, 9.1], [1, 6.4], [6, 6], [11.6, 6.6], [12, 6.3], [12.1, 0.2]], "black");
  if (hat === "cap") { s.ball(go([-0.2, 6 * H, 0]), [7.8, 3, 6.9], k.hatTint || "tweed", { turn: { ...turn, pitch: (turn.pitch || 0) - 8 }, n: 9, m: 16 }); s.ball(go([6.2, 4.6 * H, 0]), [3.4, 0.7, 4.3], k.hatTint || "tweed", { turn, n: 6, m: 12 }); }
  if (hat === "peaked") { on([-0.4, 4 * H, 0], [-0.8, 12 * H, 0], [[0, 6.6], [2.6, 6.8], [3.4, 8], [4.4, 7.8], [5, 0.3]], k.hatTint || "navy"); s.ball(go([6, 3.8 * H, 0]), [3, 0.6, 4.2], "black", { turn, n: 6, m: 12 }); }
  if (hat === "pillbox") on([0.6, 5.2 * H, 1.4], [0.2, 12 * H, 2.6], [[0, 5.2], [3.8, 5.2], [4, 4.8], [4.1, 0.2]], k.hatTint || "navy");
  if (hat === "wide") { on([-0.8, 5 * H, 0], [-2.2, 12 * H, 0], [[0, 12.4], [0.7, 12.2], [1.2, 6.6], [4.4, 6.2], [5.6, 4.6], [5.9, 0.2]], k.hatTint || "straw"); s.ball(go([2.4, 8.6 * H, 4]), [3.4, 2.4, 3], k.band || "white", { turn, n: 7, m: 10 }); s.ball(go([-1.2, 9.4 * H, -3]), [3.4, 2.2, 3], k.band || "white", { turn, n: 7, m: 10 }); }
  if (hat === "small") { on([0.6, 6 * H, 0], [-0.2, 12 * H, 0], [[0, 8], [0.6, 7.9], [1, 5.2], [3.4, 5], [3.7, 0.2]], k.hatTint || "straw"); on([0.5, 6.7 * H, 0], [0.1, 9 * H, 0], [[0, 5.4], [1.5, 5.3]], k.band || "black"); }
  if (hat === "slouch") on([-0.4, 4 * H, 0], [-1.6, 13 * H, 0.8], [[0, 10], [0.6, 10.3], [1.2, 6.8], [4.6, 6.2], [6.4, 5], [6.2, 2], [6, 0.2]], k.hatTint || "brown");
  if (hat === "bonnet") { s.ball(go([-1.6, 1.4 * H, 0]), [7.6, 8, 6.9], k.hatTint || "black", { turn, n: 14, m: 22, shape: ([x, y, z]) => (Math.abs(Math.atan2(z, x)) < 1.05 ? [x * 0.6, y, z * 0.8] : [x, y, z]) }); }
}

// ---- hands ----
// u runs along the hand, n is the way the palm looks. kind: loose, grip (round a rail or a stick), flat, fist, point.
const CURL = { loose: [16, 20, 24, 28], grip: [58, 60, 62, 64], flat: [3, 2, 3, 5], fist: [84, 86, 86, 84], point: [2, 82, 84, 84] };
function hand(s, wrist, u, n, side, kind, stuff, fine) {
  n = unit(sub(n, u.map((q) => q * (n[0] * u[0] + n[1] * u[1] + n[2] * u[2])))); const v = [u[1] * n[2] - u[2] * n[1], u[2] * n[0] - u[0] * n[2], u[0] * n[1] - u[1] * n[0]].map((q) => q * side), at = (a, b, c) => add(add(add(wrist, u, a), v, b), n, c);
  const slab = (list) => s.loft(list.map(([a, w, h, c]) => times(12, (i) => { const q = (Math.PI * 2 * i) / 12; return at(a, Math.cos(q) * w, c + Math.sin(q) * h); })), stuff);
  slab([[-0.6, 1.5, 1.25, 0], [1.2, 1.9, 1.15, 0], [3.4, 2.35, 1, 0], [4.6, 2.2, 0.8, 0.1]]);
  const curl = CURL[kind] || CURL.loose;
  const finger = (b, L, bend, w) => { let p = [4.2, 0], a = (bend * Math.PI) / 360; const pts = [at(p[0], b, 0)]; for (const f of [0.45, 0.32, 0.23]) { p = [p[0] + Math.cos(a) * L * f, p[1] + Math.sin(a) * L * f]; pts.push(at(p[0], b * (1 + 0.06 * (kind === "flat" ? 1 : 0)), p[1])); a += (bend * Math.PI) / 180; } s.tube(pts, [w, w * 0.94, w * 0.84, w * 0.62], stuff, { round: 7 }); };
  if (fine) [[1.62, 3.7, 0], [0.55, 4.1, 1], [-0.52, 3.8, 2], [-1.55, 3, 3]].forEach(([b, L, i]) => finger(b, L, curl[i], 0.66 - i * 0.035));
  else { const a = (curl[1] * Math.PI) / 300, q = (t, k) => at(4 + Math.cos(a) * 3.6 * t, 0, Math.sin(a) * 3.6 * t * k); s.tube([q(0, 1), q(0.5, 1), q(1, 1.3)], [1.9, 1.7, 0.9], stuff, { round: 9, flat: 0.55, side: v }); if (kind === "point") finger(1.5, 4.4, 2, 0.75); }
  const t = kind === "grip" || kind === "fist" ? [[0.9, 1.7, 0.3], [2.6, 2.4, 1.2], [4, 1.5, 2.1]] : [[0.9, 1.7, 0.2], [2.7, 2.9, 0.7], [4.4, 3.1, 1]]; s.tube(t.map(([a, b, c]) => at(a, b, c)), [0.85, 0.72, 0.45], stuff, { round: 7 });
}

/**
 * One person as a solid.
 *   k     the look: { build: [breadth, girth], tall, skin, hair, hat, top, legs, shirt, skirt, … }, see cast.js
 *   pose  a name from POSES, or an object with pose and points of your own; face: { yaw, pitch } turns the head
 *   hold  { right: "bag", left: "stick" }; grip: [right, left], how each hand is: loose, grip, flat, fist or point
 *   elbows [right, left], the way each elbow points; toes: how far each foot is tipped up
 *   arch  how the spine bends between hip and neck; k.close: seen from near by, with eyes, lids and every finger
 */
function person(k, pose = "stand") {
  const own = typeof pose === "string" ? { pose } : pose, p = { ...POSES[own.pose || "stand"], ...own }, s = solid(), [br, gi] = k.build || [1, 1], w = k.woman;
  const hip = p.hip || [0, 51, 0], neck = p.neck || [1.4, 82, 0], up = unit(sub(neck, hip)), tw = p.twist || 0, face3 = p.face3 || (() => { const f = p.pose === "lie" ? [0, 1, 0] : [1, 0, 0]; return unit(sub(f, up.map((v) => v * (f[0] * up[0] + f[1] * up[1] + f[2] * up[2])))); })();
  const turnBy = (v, d) => { const a = (d * Math.PI) / 180, c = Math.cos(a), n = Math.sin(a), side = [up[1] * v[2] - up[2] * v[1], up[2] * v[0] - up[0] * v[2], up[0] * v[1] - up[1] * v[0]]; return v.map((q, i) => q * c - side[i] * n); };
  const fwd = turnBy(face3, tw), right = [fwd[1] * up[2] - fwd[2] * up[1], fwd[2] * up[0] - fwd[0] * up[2], fwd[0] * up[1] - fwd[1] * up[0]], L = len(sub(neck, hip));
  const arch = p.arch || [0, 0, 0], on = (t, f = 0, r = 0) => add(add(add(add(hip, up, L * t), arch, 4 * Math.max(0, Math.min(1, t)) * (1 - Math.max(0, Math.min(1, t)))), fwd, f), right, r);
  const ring = (t, f, depth, wide, square = 0.8) => times(18, (i) => { const a = (Math.PI * 2 * i) / 18, c = Math.cos(a), d = Math.sin(a); return on(t, f + Math.sign(c) * Math.abs(c) ** square * depth, Math.sign(d) * Math.abs(d) ** square * wide); });
  const top = k.top || "serge", sleeve = k.sleeve || top, legs = k.legs || "grey", boots = k.boots || "black";
  // Legs, or a skirt over them.
  const feet = p.feet.map((f, i) => (f ? f : [0, 0, i ? -6 : 6])), knees = [];
  feet.forEach((f, i) => {
    const z = i ? -1 : 1, root = on(0.02, 0, z * 5 * br), ankle = add(f, [0, 5, 0]), knee = joint(root, ankle, 24, 23.5, p.pose === "lie" ? [0, 1, z * 0.3] : [1, 0.05, z * 0.12]); knees.push(knee);
    const toe = turning({ pitch: -(p.toes?.[i] || 0), yaw: z * 8 }), a = (v) => add(ankle, toe(v));
    if (!k.skirt || k.skirt === "short") s.tube(curve([root, lerp(root, knee, 0.5), knee, lerp(knee, ankle, 0.5), add(ankle, [0, -0.6, 0])], 4), between([6.6 * gi, 6 * gi, 4.9, 4.7, k.loose ? 5 : 3.7]), k.skirt ? "black" : legs, { round: 12 });
    if (!w || k.skirt === "short") s.loft([[-3.2, 0.6, 2.6, 2.4], [-1, 1.2, 3.8, 2.9], [3, -1.4, 2.7, 2.9], [7, -2.7, 1.9, 2.9], [9.6, -3.4, 1, 1.8]].map(([x, y, h, d]) => times(10, (q) => { const b = (Math.PI * 2 * q) / 10; return a([x, y + Math.sin(b) * h - (h > 3 ? 1.6 : 0), Math.cos(b) * d]); })), k.barefoot ? "drill" : boots);
    else s.ball(a([4, -3, 0]), [5, 2, 2.6], boots, { n: 6, m: 10 });
    // From near by a boot has a shaft, a sole and a heel.
    if (k.close && !w && !k.barefoot) { const up1 = unit(sub(knee, ankle)); s.tube([add(ankle, up1, -1), add(ankle, up1, 4), add(ankle, up1, 8.5)], [4, 4.5, 5.3], boots, { round: 14 }); const slab = (x0, x1, y0, y1, d) => s.loft([[x0, d * 0.7], [x0 + 0.8, d], [(x0 + x1) / 2, d], [x1 - 1, d * 0.86], [x1, d * 0.45]].map(([x, b]) => { const y = x > 3 ? Math.min(0, (3 - x) * -0.06) : 0; return [[x, y1 + y, -b], [x, y1 + y, b], [x, y0 + y, b], [x, y0 + y, -b]].map(a); }), "leather"); slab(-4.4, 10.6, -5.6, -4.5, 3.3); slab(-4.4, 0.6, -7.6, -5.5, 3.1); }
  });
  if (k.skirt && k.skirt !== "short") { const mid = lerp(feet[0], feet[1], 0.5), spread = Math.max(0, len(sub(feet[0], feet[1])) - 12) * 0.36, km = lerp(knees[0], knees[1], 0.5), hem = k.hem ?? 1.5, wind = k.wind || [0, 0]; s.loft([[0.27, 5.4 * gi, 7 * gi, 0, 0], [0.05, 8 * gi, 9.6 * gi, -1, 0], [null, 10.5, 11.6, -1.5, 0.42], [null, 13.5 + spread, 14.5, -2, 0.78], [null, 16 + spread, 16.5, -2.4, 1]].map(([t, d, z, f, down]) => { const c = t !== null ? on(t, f) : [lerp(lerp(on(0, 0), km, Math.min(1, down * 2)), mid, Math.max(0, down * 2 - 1))[0] + f + wind[0] * down * down, (hip[1] - 2) * (1 - down) + hem * down, wind[1] * down * down + mid[2] * down]; return times(26, (i) => { const a = (Math.PI * 2 * i) / 26, fold = 1 + (down > 0.3 ? 0.055 * down * Math.sin(a * 9) : 0); return t !== null ? add(add(c, fwd, Math.cos(a) * d), right, Math.sin(a) * z) : [c[0] + Math.cos(a) * d * fold, c[1], c[2] + Math.sin(a) * z * fold]; }); }), k.skirt === true ? top : k.skirt); }
  // The trunk. Jackets fall below the hip and stand open over the shirt.
  const chest = w ? 6.9 * gi : 7.4 * gi, broad = (w ? 9.4 : 12) * br, waist = (w ? 6.2 : 8.6) * gi;
  s.loft([ring(-0.02, 0, 7.4 * gi, 8.8 * br), ring(0.2, 0.2, waist * 0.86, waist * 1.06), ring(0.45, 0.6, chest * 0.94, broad * 0.86), ring(0.7, 0.8 + (w ? 1.2 : 0), chest + (w ? 0.9 : 0), broad * 0.96), ring(0.86, 0, chest * 0.84, broad * 0.93), ring(0.93, -0.4, chest * 0.66, broad * 0.68), ring(0.98, -0.6, 4.4, 5.6), ring(1.02, -0.4, 3.6, 3.8)], k.jacket ? k.shirt || "linen" : top);
  if (k.jacket) { const tail = k.coat ? -0.62 : -0.2, gap = k.open ?? 0.34, cut = (t, f, d, z, g, fl = 0) => times(21, (i) => { const a = g + ((Math.PI * 2 - g * 2) * i) / 20, c = Math.cos(a), e = Math.sin(a), q = on(t, f + Math.sign(c) * Math.abs(c) ** 0.8 * d, Math.sign(e) * Math.abs(e) ** 0.8 * z); return fl ? add(q, p.sway || [0, 0, 0], fl) : q; });
    const rows = [cut(tail, -0.4, 9.2 * gi, 10.6 * br, gap * 1.2, 1), cut(0.02, 0, 8.4 * gi, 9.9 * br, gap * 0.9), cut(0.2, 0.2, waist * 0.98, waist * 1.18, gap * 0.8), cut(0.45, 0.7, chest * 1.06, broad * 0.93, gap * 0.95), cut(0.7, 0.9, chest * 1.12, broad * 1.03, gap * 1.5), cut(0.86, 0, chest * 0.96, broad * 0.98, gap * 2), cut(0.935, -0.5, chest * 0.76, broad * 0.73, gap * 2.5), cut(0.99, -0.9, 5, 6.2, gap * 3)]; s.sheet(rows, top); }
  if (k.belt) s.loft([ring(0.2, 0.2, waist * 0.92, waist * 1.12), ring(0.26, 0.3, waist * 0.92, waist * 1.12)], k.belt);
  if (k.braces) for (const z of [-1, 1]) s.tube([on(0.93, 1.5, z * 5.4), on(0.84, chest * 0.86, z * 5), on(0.68, chest * 1.02 + 0.9, z * 4.7), on(0.45, chest * 0.94 + 0.7, z * 4.6), on(0.1, waist * 0.95, z * 5)], 0.95, k.braces, { round: 6, flat: 0.45 });
  if (k.collar) s.tube([on(0.99, -0.5), on(1.07, 0)], [4.3, 3.9], k.collar, { round: 14 });
  if (k.burst) for (const z of [-1, 1]) s.sheet([[on(1.0, 2.4, z * 2.6), on(1.05, 0, z * 4.2)], [on(1.1, 5.6, z * 5.4), on(1.14, 2.4, z * 6.8)]], k.collar || "linen");
  if (k.tie) s.tube([on(0.98, 3.6), on(0.8, 8.1 * gi), on(0.62, 8.4 * gi)], [0.9, 1.2, 1.7], k.tie, { round: 6, flat: 0.4 });
  if (k.shawl) s.loft([ring(1.0, -0.4, 4.6, 5), ring(0.86, 0, chest + 2, broad + 2.6), ring(0.6, -0.4, chest + 3.4, broad + 5), ring(0.42, -1, chest + 3, broad + 5.4)], k.shawl);
  if (k.apron) s.sheet([[on(0.2, waist + 0.6, 6), on(0.2, waist + 1.2, 0), on(0.2, waist + 0.6, -6)], [add(on(-0.4, 9, 8), [1, 0, 0]), add(on(-0.4, 11.4, 0), [1, 0, 0]), add(on(-0.4, 9, -8), [1, 0, 0])], [[13.5, 14, 9], [16, 13, 0], [13.5, 14, -9]]], k.apron);
  // Arms. A hand that is not given hangs.
  const hands = p.hands.map((h, i) => h || on(-0.32, 1, (i ? -1 : 1) * (broad + 2)));
  hands.forEach((h, i) => {
    const z = i ? -1 : 1, root = on(0.83, 0, z * (broad - 2.4)), bend = (w1) => joint(root, w1, 16.4, 15.4, p.elbows?.[i] || add(add([0, 0, 0], fwd, -0.75), add(right.map((v) => v * z * 0.75), up, -0.35))), near = add(h, unit(sub(h, root)), -4.4), wrist = p.elbows?.[i] ? [0, 1, 2, 3, 4, 5].reduce((q) => add(h, unit(sub(h, bend(q))), -4.4), near) : near, elbow = bend(wrist), puff = k.puff ? 2.7 : 0, bare = k.rolled;
    s.ball(add(root, up, -0.2), (4.5 * (w ? 0.84 : 1) + puff) * (w ? 1 : 0.96), k.jacket && !k.shirtsleeves ? top : sleeve, { n: 10, m: 14 });
    s.tube(curve([root, lerp(root, elbow, 0.5), elbow, ...(bare ? [lerp(elbow, wrist, 0.12)] : [lerp(elbow, wrist, 0.5), wrist])], 4), bare ? between([4.7, 4.3, 4.1, 3.9]) : between([4.5 * (w ? 0.84 : 1) + puff, 4.1 * (w ? 0.84 : 1) + puff, 3.5, 3.1, 2.8]), k.jacket && !k.shirtsleeves ? top : sleeve, { round: 11 });
    if (bare) s.tube([elbow, lerp(elbow, wrist, 0.5), wrist], [3.1, 2.8, 2], k.hands || k.skin, { round: 10 }); else if (k.cuff) s.tube([lerp(elbow, wrist, 0.86), add(wrist, unit(sub(wrist, elbow)), 1.2)], [3.1, 2.7], k.cuff, { round: 10 });
    const u = unit(sub(wrist, elbow)), thing = p.hold?.[i ? "left" : "right"], kind = p.grip?.[i] || (thing ? "fist" : { point: i ? "loose" : "point", rail: "grip", wave: i ? "loose" : "flat", cheer: "flat", shield: i ? "loose" : "flat" }[p.pose] || "loose");
    // The palm looks down on what it holds, forward when it is raised, and to the body when the arm hangs.
    const palm = p.palms?.[i] || (kind === "grip" ? [0, -1, 0] : kind === "flat" && u[1] > 0.3 ? fwd : Math.abs(u[1]) > 0.6 ? add(right.map((q) => -q * z), fwd, 0.25) : add([0, -1, 0], right.map((q) => -q * z), 0.4));
    hand(s, wrist, u, palm, z, kind, k.hands || k.skin, k.fine); if (thing) held(s, thing, h, u, i);
  });
  // The head.
  const f = p.face || {}, yaw = (Math.atan2(fwd[2], fwd[0]) * 180) / Math.PI + (Array.isArray(f) ? 0 : f.yaw || 0), pitch = p.pose === "lie" ? 86 : (Array.isArray(f) ? 0 : f.pitch || 0), root = on(1.0, -0.4), seat = p.pose === "lie" ? add(root, [-9.6, 1.2, 0]) : add(root, [1.7 + (up[0] * 7), 10.1 - Math.abs(up[0]) * 2.4, up[2] * 5]);
  head(s, seat, { yaw, pitch, roll: f.roll || 0 }, { skin: "skin", hair: "hair", ...k, root });
  s.marks = { head: seat, look: { yaw, pitch }, hands, hip, neck: root };
  return s;
}
function held(s, thing, h, u, i) {
  const down = add(h, [0, -1, 0]);
  if (thing === "bag") { s.block(add(h, [0, -11, 0]), [19, 12, 6], "leather"); s.tube([add(h, [-4, -5, 0]), h, add(h, [4, -5, 0])], 0.6, "leather", { round: 6 }); }
  if (thing === "portmanteau") s.block(add(h, [2, 9, i ? 6 : -4]), [28, 14, 10], "leather", { turn: { pitch: 12 } });
  if (thing === "bundle") s.ball(add(h, [2, 8, i ? 3 : -3]), [11, 9, 9], "drill", { n: 10, m: 14, shape: ([a, b, c]) => { const q = 1 + 0.08 * Math.sin(a * 9 + c * 5); return [a * q, b * q, c * q]; } });
  if (thing === "stick") s.tube([add(h, [0.6, 3, 0]), add(h, [6, -38, 0])], [0.7, 0.55], "wood", { round: 6 });
  if (thing === "cutlass") { s.tube(curve([add(h, u, 2), add(h, [15, 10, 2]), add(h, [33, 27, 4])], 6), [1.5, 1.7, 0.3], "steel", { round: 7, flat: 0.35 }); s.ball(add(h, u, 1), [2.4, 3.4, 2.4], "brass", { n: 7, m: 9 }); }
  if (thing === "revolver") { s.tube([add(h, u, 1), add(h, u, 9)], [1.1, 0.7], "steel", { round: 7 }); s.ball(add(h, u, 2.6), 1.6, "steel", { n: 6, m: 8 }); }
  if (thing === "whip") { s.tube(curve([down, add(h, [10, 22, 0]), add(h, [24, 40, 0]), add(h, [38, 38, 2])], 6), [0.8, 0.5, 0.3, 0.12], "wood", { round: 5 }); }
  if (thing === "hat") s.lathe(add(h, [0, 1, 0]), add(h, [-2, 9, 0]), [[0, 8.4], [0.6, 8.6], [0.9, 5.6], [5, 5.2], [6.4, 0.2]], i ? "straw" : "black", { round: 14 });
  if (thing === "cloth") s.sheet([[h, add(h, [2, 4, 0])], [add(h, [8, 7, 2]), add(h, [7, 13, 1])], [add(h, [16, 6, -1]), add(h, [17, 13, 0])]], "white");
  if (thing === "umbrella") s.tube([add(h, [0, 3, 0]), add(h, [2, -12, 0]), add(h, [5, -34, 0])], [0.7, 1.7, 0.4], "black", { round: 8 });
  if (thing === "child") s.put(person({ tall: 0.36, woman: true, skirt: "drill", top: "drill", hat: "bonnet", hatTint: "white", hair: "fair", skin: "pale" }, { pose: "sit" }), { at: add(h, [-6, -10, 0]), scale: 0.36 });
}

module.exports = { hand, person, wardrobe, CLOTH, AIR, POSES };
