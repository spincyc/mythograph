// Horses, riders and wheels for "The Race for the Sunset", in the planes of cast.js. A horse is 100
// high at the shoulder, looks right and stands at 0; a man on its back has the size of a man. The riders
// have the hair and the clothes that cast.js gives them, in fewer planes, for they are small here.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { black, mix, TINT } = require("./cast-light");
const { f, flat, line, many } = require("./castle-stone");
const { group, place, times, shade } = K;

// Legs as joints from the body down: near fore, far fore, near hind, far hind.
const GAITS = {
  long: { legs: [[[44, -74], [76, -66], [98, -46], [108, -38]], [[48, -72], [72, -50], [92, -28], [100, -20]], [[-40, -78], [-36, -54], [-66, -43], [-90, -22], [-99, -16]], [[-34, -74], [-26, -52], [-52, -34], [-74, -9], [-83, -4]]], air: 1 },
  short: { legs: [[[44, -72], [64, -50], [48, -28], [40, -22]], [[48, -72], [76, -58], [66, -34], [60, -27]], [[-40, -76], [-20, -54], [-34, -32], [-12, -10], [-3, -7]], [[-34, -74], [-8, -54], [-18, -28], [8, -14], [16, -11]]], air: 1 },
  land: { legs: [[[44, -74], [62, -46], [70, -16], [77, -3]], [[48, -72], [80, -62], [92, -36], [98, -26]], [[-40, -78], [-40, -54], [-68, -40], [-86, -16], [-95, -10]], [[-34, -74], [-20, -52], [-44, -34], [-56, -6], [-64, -1]]], air: 1 },
  walk: { legs: [[[42, -72], [54, -42], [48, -14], [54, -2]], [[48, -72], [44, -40], [30, -14], [30, -4]], [[-40, -76], [-34, -54], [-48, -34], [-42, -10], [-37, -2]], [[-34, -74], [-34, -52], [-56, -36], [-62, -12], [-58, -5]]] },
  stand: { legs: [[[42, -72], [44, -40], [42, -12], [47, -2]], [[50, -72], [54, -40], [53, -12], [58, -2]], [[-40, -76], [-32, -54], [-47, -34], [-42, -12], [-37, -2]], [[-32, -74], [-24, -54], [-38, -34], [-33, -12], [-28, -2]]] },
};
const BODY = [[-59, -82], [-52, -96], [-36, -102], [-14, -95], [8, -95], [26, -102], [38, -104], [52, -96], [58, -82], [54, -69], [44, -61], [22, -55], [-6, -52], [-28, -59], [-47, -66]];
const RUN = { neck: [[20, -100], [40, -115], [62, -129], [77, -138], [81, -147], [87, -138], [98, -131], [114, -119], [121, -111], [118, -104], [109, -104], [98, -109], [89, -111], [79, -102], [66, -88], [56, -70], [42, -70], [28, -82]], mane: [[83, -143], [76, -133], [60, -122], [42, -107], [26, -94], [12, -101], [18, -114], [10, -118], [28, -124], [24, -132], [44, -136], [44, -143], [62, -143], [66, -149]], tail: [[-53, -95], [-74, -104], [-98, -100], [-124, -84], [-104, -87], [-112, -78], [-88, -82], [-72, -76], [-57, -82]], eye: [92, -128], cheek: [[77, -138], [87, -138], [98, -131], [114, -119], [98, -118], [86, -122]], light: [[24, -99], [44, -116], [64, -128], [72, -124], [56, -106], [46, -90], [32, -84]] };
const REST = { neck: [[18, -98], [34, -116], [46, -134], [56, -147], [59, -158], [65, -148], [76, -138], [87, -121], [93, -110], [90, -103], [83, -103], [75, -111], [68, -111], [63, -101], [60, -87], [57, -72], [42, -69], [26, -80]], mane: [[60, -157], [52, -150], [42, -134], [28, -115], [14, -99], [26, -94], [36, -102], [46, -112], [52, -128], [58, -140]], tail: [[-53, -95], [-66, -88], [-73, -64], [-70, -34], [-76, -20], [-62, -32], [-59, -60], [-54, -80]], eye: [74, -133], cheek: [[56, -147], [65, -148], [76, -138], [87, -121], [76, -121], [66, -128]], light: [[22, -97], [38, -114], [48, -132], [56, -130], [54, -104], [48, -84], [32, -80]] };
const WIDE = [[24, 11, 7.4, 6], [32, 17, 9, 6.8, 6]];

// tint is the coat, glint its lit planes, rim the edge towards the light.
function horse({ x = 0, y = 0, scale = 1, flip = false, turn = 0, gait = "long", tint = "#33262a", glint = "#6d5148", rim, saddle, harness, back } = {}) {
  const G = GAITS[gait], H = G.air ? RUN : REST, far = mix(tint, "#05070b", 0.4), limb = (i, c) => { const p = G.legs[i], w = WIDE[i > 1 ? 1 : 0]; return [f(P.limb(p, w), c), f(P.limb([p.at(-2), p.at(-1), [p.at(-1)[0] + (p.at(-1)[0] - p.at(-2)[0]) * 0.36, p.at(-1)[1] + (p.at(-1)[1] - p.at(-2)[1]) * 0.36]], [6.4, 7, 8.6]), "#0b0a0e")]; };
  return place(group(
    limb(3, far), limb(1, far), f(H.tail, far), back, limb(2, tint), f(BODY, tint), limb(0, tint), f(H.neck, tint),
    many([[[-54, -92], [-36, -101], [-14, -94], [8, -94], [22, -99], [14, -84], [-12, -80], [-34, -86]], H.light, H.cheek], glint), f([[-44, -84], [-32, -84], [-27, -62], [-38, -52], [-46, -64]], mix(tint, glint, 0.55)),
    f(H.mane, far), many([[[H.eye[0] - 2, H.eye[1]], [H.eye[0], H.eye[1] - 1.8], [H.eye[0] + 2.2, H.eye[1]], [H.eye[0], H.eye[1] + 1.6]]], "#0b0a0e"),
    saddle && f([[-20, -98], [16, -98], [18, -74], [-20, -72]], saddle),
    harness && [line([[34, -101], [54, -84], [52, -68]], 4.6, "#0e0c10", [1, 1]), line([[-110, -74], [48, -78]], 2.8, "#0e0c10", [1, 1])],
    rim && [line([[-52, -96.6], [-36, -102.6], [-14, -95.6], [8, -95.6], [24, -102]], 2.6, rim, [0.5, 0.5]), line(G.air ? [[86, -139], [98, -132], [114, -120], [121.6, -111]] : [[65, -149], [76, -139], [87, -122], [93.6, -110]], 2.6, rim, [0.8, 0.8])],
  ), x, y, { scale, flip, turn });
}

const WHO = {
  // Harker's hair is white since the night of 2 October (Ch. 22, 23). He and the others wear fur coats (Ch. 26).
  jonathan: { hair: "#f4f6f8", sheen: "#ffffff", coat: "#453d38", lift: "#6f645b", trim: "#b9afa6", legs: "#262830", skin: "#d5a68e", wild: true },
  arthur: { hair: "#c99a4a", sheen: "#f0cd80", coat: "#5a4632", lift: "#866a4b", trim: "#c0ab90", legs: "#2f2b2c", skin: "#dba98e", curls: true },
  quincey: { hair: "#7c5636", sheen: "#a97a4c", coat: "#6b4f35", lift: "#967250", trim: "#bda688", legs: "#2f3440", skin: "#cc9678", moustache: "#6a4629" },
  seward: { hair: "#17161c", sheen: "#474654", coat: "#25383f", lift: "#43606a", trim: "#8fa3a8", legs: "#262b36", skin: "#d5a68e" },
  szgany: { hair: "#100e14", sheen: "#3b3646", coat: "#8d7a5e", lift: "#b8a37f", sleeve: "#e2dac8", trim: "#5a2f3e", legs: "#2b2a33", skin: "#a56f50", moustache: "#100e14", curls: true },
  szgany2: { hair: "#100e14", sheen: "#3b3646", coat: "#4d3a34", lift: "#7c5e4d", sleeve: "#cbbfa8", trim: "#8f3f34", legs: "#23242c", skin: "#a56f50", moustache: "#100e14", hat: "#1a1a20" },
  leader: { hair: "#100e14", sheen: "#3b3646", coat: "#2f4a44", lift: "#527069", trim: "#c4b89c", legs: "#2b2a33", skin: "#a56f50", moustache: "#100e14", cap: "#8f8a86" },
  coachman: { hair: "#17161c", sheen: "#4b4957", coat: "#5a4636", lift: "#8a6d52", sleeve: "#efe8d8", trim: "#8f3f34", legs: "#efe8d8", skin: "#c48c6c", moustache: "#17161c", hat: "#23222a" },
  slovak: { hair: "#14121a", sheen: "#3e3848", coat: "#b3a487", lift: "#d6c9ae", sleeve: "#e9e2d2", trim: "#5b3a28", legs: "#cfc6b0", skin: "#a87355", moustache: "#14121a", hat: "#cfc4ac", long: true },
};
// Somebody from the seat up; the seat is at 0, 0. arms: where the two hands are, far and near.
function top(who, { hands = [[34, -26], [30, -22]], lean = 9, hold, rim, over } = {}) {
  const k = WHO[who], s = [lean, -38], h = [lean + 5, -51], dark = mix(k.coat, "#05070b", 0.42), arm = (to, c, w = 1) => { const m = [(s[0] + to[0]) / 2 - 2, (s[1] + to[1]) / 2 + 7]; return f(P.limb([[s[0] - 1, s[1] + 3], m, to], [11 * w, 9 * w, 6.4 * w]), c); }, skin = (p) => f(P.ellipse(p[0], p[1], 3.2, 2.9, 6), k.skin), H = (p) => p.map(([a, b]) => [a + h[0], b + h[1]]);
  return group(
    arm(hands[0], k.sleeve ? mix(k.sleeve, "#1b2230", 0.4) : dark), skin(hands[0]),
    f([[-12, 4], [-13, -8], [s[0] - 13, s[1] + 6], [s[0] - 7, s[1] - 3], [s[0] + 3, s[1] - 4], [s[0] + 8, s[1] + 3], [13, -12], [14, 4]], k.coat), f([[s[0] - 11, s[1] + 5], [s[0] - 5, s[1] - 2], [s[0] - 1, s[1] + 2], [-1, -14], [-6, 2], [-12, 3], [-12, -8]], k.lift),
    k.trim && line([[s[0] + 5, s[1]], [10, -14], [10.6, 3]], 3.4, k.trim, [1, 1]),
    f(H([[-3.4, 4], [3.6, 5], [4.6, 13], [-5, 14]]), mix(k.skin, "#2a1a1c", 0.35)), f(H([[-6, -7], [2, -9.6], [6.4, -6], [6.8, -2.4], [9, 0.6], [6.6, 1.8], [6.2, 5.4], [2.6, 8], [-2, 6], [-6, 2]]), k.skin),
    k.moustache && line(H([[3, 3], [7.4, 2.6], [6.6, 5]]), 2.2, k.moustache, [0.8, 0.6]), many([H([[3.8, -2.6], [5.6, -3.2], [5.4, -1.6]])], "#141116"),
    f(H(k.wild ? [[-3.6, 6], [-9, 4], [-12.6, -1], [-9.4, -3], [-13.6, -7.6], [-8.6, -8.6], [-9.6, -13.4], [-3, -11.6], [1, -14.4], [3.6, -10.8], [7.4, -9.6], [5, -6], [0.6, -5.2], [-0.8, 0.4], [-2.6, 2]] : k.long ? [[-3, 12], [-9.6, 12], [-9.4, -2], [-7, -9], [1, -11.6], [6.6, -8], [3.4, -6], [0, -4.4], [-1, 2]] : [[-2.4, 5], [-7, 4], [-8.8, -2], [-7, -9], [0, -12], [6, -9.6], [6.8, -6.4], [2, -5.6], [-0.4, -2.8], [-0.8, 1.6]]), k.hair),
    many([H(k.wild ? [[-8, -3], [-7, -8], [-1, -10.6], [3.4, -9.6], [-2, -7.4], [-4.6, -2]] : [[-6.6, -4], [-4.6, -9], [1, -10.8], [3.6, -9.6], [-1.6, -7.6], [-4.4, -3]])], k.sheen), k.curls && many([[-7.4, -6], [-4, -10.6], [1, -12], [5.6, -9.6], [-8.4, -1]].map(([a, b]) => H(P.ellipse(a, b, 2.4, 2.3, 6))).flat(0), k.hair),
    k.hat && [f(H([[-13, -6.4], [-6, -8.4], [6, -9.4], [13, -8], [8, -6], [-4, -5]]), k.hat), f(H([[-6.6, -7.6], [-5.6, -14.6], [4, -15.4], [6, -8.6]]), mix(k.hat, "#ffffff", 0.1))], k.cap && f(H([[-8.4, -4], [-9, -10], [-4, -15], [3.6, -14.8], [8, -10], [7.6, -5.4], [0, -6]]), k.cap),
    hold, arm(hands[1], k.sleeve || k.coat, 1.1), k.trim && !k.sleeve && line([[hands[1][0] - 4.4, hands[1][1] - 0.4], [hands[1][0] - 1, hands[1][1] - 0.2]], 7.4, k.trim, [1, 1]), skin(hands[1]), over,
    rim && line(H(k.hat ? [[8, -9], [6, -4], [9.6, 0.6], [6.6, 5.6]] : [[3, -12], [7.4, -8], [7.4, -3], [9.6, 0.6], [6.6, 5.8]]), 1.6, rim, [0.6, 0.6]),
  );
}
const leg = (k, at) => group(f(P.limb([[at[0], at[1] - 1], [at[0] + 21, at[1] + 13], [at[0] + 14, at[1] + 42]], [17, 14, 9]), k.legs), f(P.limb([[at[0] + 17, at[1] + 24], [at[0] + 13, at[1] + 43], [at[0] + 24, at[1] + 47]], [10.6, 8.4, 5]), "#15110f"));
// A rider: horse and man, with one leg over the near side.
function rider(who, { x, y, scale = 0.5, flip = false, turn = 0, gait, tint, glint, rim, hands, lean = 12, hold, over } = {}) {
  const k = WHO[who], seat = [-2, -99];
  return place(group(horse({ gait, tint, glint, rim, saddle: "#3a2320" }), place(top(who, { hands, lean, hold, rim, over }), ...seat), !k.sleeve && f([[seat[0] - 12, seat[1] - 2], [seat[0] + 12, seat[1] - 2], [seat[0] + 25, seat[1] + 12], [seat[0] + 16, seat[1] + 24], [seat[0] - 8, seat[1] + 20], [seat[0] - 22, seat[1] + 8]], mix(k.coat, "#05070b", 0.16)), leg(k, seat), line([[seat[0] + 30, seat[1] - 24], [88, -112]], 1.6, "#0e0c10", [1, 1])), x, y, { scale, flip, turn });
}
const GUN = (a, b, turn = 0) => place(group(f([[-20, 3], [-6, -1], [2, -1.6], [2, 2.6], [-6, 3.4], [-19, 9.6]], "#6d4226"), line([[0, 0], [42, -1]], 2.8, "#15181f", [1, 1]), line([[2, 1.6], [26, 1.2]], 2.2, "#6d4226", [1, 1])), a, b, { turn });

// ---- wheels ----
function wheel(x, y, r, { tint = "#2a1f1b", glint = "#8d7059", spokes = 10, w = 0.17 } = {}) {
  const ring = P.circle(x, y, r * (1 - w / 2), 18);
  return group(P.pen([...ring, ring[0]], r * w, { tint, press: [1, 1] }), many(times(spokes / 2, (i) => { const a = (Math.PI * 2 * i) / spokes + 0.2, c = Math.cos(a) * r * 0.86, s = Math.sin(a) * r * 0.86, n = [-Math.sin(a) * r * 0.045, Math.cos(a) * r * 0.045]; return [[x - c + n[0], y - s + n[1]], [x + c + n[0], y + s + n[1]], [x + c - n[0], y + s - n[1]], [x - c - n[0], y - s - n[1]]]; }), tint), f(P.circle(x, y, r * 0.2, 8), tint), line(K.arc(x, y, r * 0.93, r * 0.93, 195, 320, 7), r * 0.09, glint, [0.6, 0.6]));
}
// The great square chest. It is the blackest thing on the sheet, and it has a pale edge, so that it
// stays a chest on dark ground.
const chest = (x, y, w, h, { edge = "#c9a58f", straps = true } = {}) => group(flat([[x - w / 2 - 1.8, y], [x - w / 2 - 1.8, y - h - 1.8], [x + w / 2 + 1.8, y - h - 1.8], [x + w / 2 + 1.8, y]], edge), black(flat([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], [x - w / 2, y]], TINT.BLACK), 1), straps && many([[[x - w * 0.5, y - h * 0.8], [x + w * 0.5, y - h * 0.8], [x + w * 0.5, y - h * 0.77], [x - w * 0.5, y - h * 0.77]]], "#4a5160"));
// A leiter-wagon, "with its long, snakelike vertebra" (Ch. 1): two ladders for sides on a long pole.
// 220 long; goes to the right. y is the ground.
function wagon({ x, y, scale = 0.5, flip = false, turn = 0, load, driver = true, tint = "#4a362b", glint = "#a07a5e", rim } = {}) {
  const rungs = times(15, (i) => { const a = -96 + i * 13.7, s = a / 96; return [[a - 1.4, -40], [a + 1.4, -40], [a + 1.4 + s * 8, -74], [a - 1.4 + s * 8, -74]]; }), dark = mix(tint, "#05070b", 0.5), cord = [[-104, -42], [-40, -38], [30, -39], [104, -44], [150, -50]];
  return place(group(
    wheel(-60, -26, 26, { tint: dark, glint: dark }), wheel(76, -22, 22, { tint: dark, glint: dark }), many(rungs.map((r) => r.map(([a, b]) => [a + 7, b - 5])), dark), line([[-104, -80], [0, -75], [108, -81]], 3, dark, [1, 1]),
    load, driver && place(group(f(P.limb([[4, 2], [22, 4], [26, 26]], [15, 13, 9]), "#23242c"), top(driver === true ? "szgany2" : driver, { hands: [[30, -20], [26, -44]], lean: 8, rim, over: line([[26, -44], [44, -78], [84, -84], [112, -62]], 2, "#1a1310", [1, 0.2]) })), 78, -66),
    f(P.limb(cord, [7, 7, 7, 7, 5]), tint), many(rungs, tint), line([[-108, -75], [0, -70], [112, -76]], 4, tint, [1, 1]), line([[-108, -76.6], [0, -71.6], [112, -77.6]], 1.8, glint, [0.8, 0.8]), wheel(-66, -27, 27, { tint, glint: rim || glint }), wheel(70, -23, 23, { tint, glint: rim || glint }),
  ), x, y, { scale, flip, turn });
}

module.exports = { horse, rider, top, leg, wheel, wagon, chest, GUN, WHO, GAITS };
