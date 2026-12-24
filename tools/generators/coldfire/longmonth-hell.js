// Tarrant's Hell (Crown of Shadows, Ch. 19, pp. 194 to 217): black glass over fire, the plain of the women he hunted,
// and under it the dark where he hangs. The women lie in heaps, their legs still running and their hands at the path. They are
// dressed, there is no wound on them, and the one in red whom Damien knows is on her feet. Keep it so. The candle comes only when the bonds have gone.
"use strict";

const G = require("./longmonth-ground");
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { SICK, f, flat, l, hollow, TINT } = G;
const { group, times, dice, place } = K;
const { glow, strokes, lerp } = P;
const { LAMP, FIRE } = TINT;
const both = (at) => (who, options) => C.layers(who, { shared: true, ...at, ...options });

// ---- above ----
// A swollen yellow star that is not Erna's, in a sky as black as night (p. 196).
function sun() {
  const [x, y] = [70, 74], stream = (a, len, w, bow) => { const u = [Math.cos(K.rad(a)), Math.sin(K.rad(a))], n = [-u[1], u[0]], at = (r, s) => [x + u[0] * r + n[0] * s, y + u[1] * r + n[1] * s]; return f(P.limb([at(40, 0), at(40 + len * 0.4, bow), at(40 + len * 0.75, bow * 0.4), at(40 + len, -bow * 0.6)], [w, w * 0.7, w * 0.4, 0.4]), SICK.ochre); };
  return group(glow(P.circle(x, y, 96, 18), SICK.dun), glow(P.circle(x, y, 70, 18), SICK.ochre), [[52, 84, 13, 9], [84, 62, 9, -7], [22, 70, 11, 8], [118, 58, 8, 6], [-6, 48, 8, -6]].map((a) => stream(...a)), f(P.circle(x, y, 46, 18), "#a98c2f"), f(P.circle(x - 3, y - 3, 37, 18), "#c9ab3c"));
}
// Black glass over rivers of fire, and two who run across it hand in hand (pp. 196 to 201).
function burning() {
  const rnd = dice(5), spout = (x, y, h) => group(f(P.flame(x, y, h * 0.4, h, h * 0.1), FIRE.deep), f(P.flame(x, y, h * 0.2, h * 0.66, h * 0.06), FIRE.hot));
  const run = (x, y, s, t) => place(flat([[-1, -22], [2, -23], [3, -20], [2, -18], [5, -13], [9, -13], [9, -11.6], [4, -11], [3, -8], [7, -4], [6, 0], [4.6, 0], [5, -3.4], [1, -6], [-3, -3], [-8, -2], [-8, -4], [-4, -5], [-1, -9], [-2, -13], [-6, -10], [-7, -11.4], [-2, -17]], t), x, y, { scale: s });
  return group(f([[0, 184], [60, 178], [150, 181], [250, 178], [340, 184], [420, 196], [420, 214], [0, 218]], "#0c0b0c"), spout(24, 186, 34), spout(262, 184, 22), spout(126, 183, 15), glow(P.ellipse(200, 190, 60, 15, 12), FIRE.deep),
    strokes(times(18, () => { const x = rnd(4, 360), y = rnd(185, 204), w = rnd(8, 30); return [[x, y], [x + w, y + rnd(-3, 3)]]; }), 2.2, FIRE.deep), strokes(times(8, () => { const x = rnd(10, 330), y = rnd(187, 203), w = rnd(6, 20); return [[x, y], [x + w, y + rnd(-2, 2)]]; }), 1.2, FIRE.hot),
    run(196, 196, 0.98, "#000000"), run(182, 197, 0.92, "#000000"), l([[188, 184], [192, 184.6]], 1.4, "#000000", [1, 1]));
}

// A woman who lies in the heap with her head to the right, about 50 long: her dress, her bare arms and legs, her hair and
// the side of her face. The legs are still running, and the hands go out over the ground to the path (p. 203).
const LAID = [
  { dress: [[-9, -2], [-7, -8], [-1, -11], [6, -12], [12, -10], [13, -5], [9, 0], [0, 0]], skin: [[[11, -10], [18, -9], [24, -5], [28, -6], [32, -3], [29, -3], [31, 0], [26, 0], [22, -2], [16, -5], [10, -6]], [[-6, -8], [-13, -12], [-18, -6], [-24, -7], [-24, -4], [-17, -2], [-12, -7], [-6, -4]], [[-6, -4], [-15, -2], [-24, -1], [-24, 1], [-14, 0], [-7, 0]]], hair: [[10, -11], [12, -17], [17, -19], [21, -15], [20, -9], [23, -3], [19, 0], [15, -5]], face: [[17.5, -16.5], [20.5, -14.5], [21, -12.4], [22.4, -11], [20.8, -8.4], [17.6, -9.4], [16, -12.6]], eye: [19, -12.6] },
  { dress: [[-9, -3], [-8, -10], [-2, -13], [6, -13], [11, -10], [12, -3], [4, 0], [-5, 0]], skin: [[[9, -11], [16, -13], [22, -8], [27, -9], [30, -5], [26, -6], [27, -3], [21, -5], [15, -9], [10, -7]], [[9, -4], [16, -3], [22, -2], [26, 0], [16, 1], [8, 0]], [[-7, -10], [-15, -14], [-18, -7], [-24, -3], [-21, -1], [-15, -5], [-13, -10], [-7, -5]]], hair: [[8, -10], [11, -16], [16, -17], [20, -13], [18, -7], [14, -2], [8, 1], [11, -5]], face: [[15.6, -14.6], [18.8, -13], [19.4, -10.8], [20.6, -9.2], [18.6, -6.8], [15.4, -7.6], [14.2, -10.8]], eye: [17.2, -10.8] },
  { dress: [[-14, 0], [-10, -8], [-3, -14], [3, -18], [8, -16], [7, -10], [1, -4], [-4, 1]], skin: [[[6, -16], [14, -13], [20, -7], [26, -6], [28, -2], [24, -3], [24, 0], [18, -4], [12, -9], [6, -12]], [[4, -12], [7, -6], [8, 0], [12, 1], [10, -6], [8, -13]], [[-11, -6], [-19, -5], [-26, -1], [-26, 1], [-12, 0]]], hair: [[2, -18], [4, -24], [9, -26], [13, -22], [13, -15], [17, -8], [13, -6], [9, -12], [5, -14]], face: [[9.4, -23], [12.6, -21.8], [13.4, -19.6], [14.8, -18], [13, -15.4], [9.8, -16], [8.2, -19.2]], eye: [11.2, -19.2] },
  { dress: [[-10, 0], [-10, -7], [-2, -10], [7, -10], [12, -7], [12, 0]], skin: [[[9, -9], [16, -10], [23, -6], [28, -7], [31, -3], [27, -4], [28, -1], [21, -3], [15, -6], [10, -5]], [[-8, -7], [-13, -14], [-17, -12], [-21, 0], [-17, 0], [-13, -8], [-9, -2]], [[-8, -3], [-16, -1], [-25, -3], [-25, 0], [-8, 1]]], hair: [[10, -8], [13, -13], [18, -13], [21, -8], [20, -3], [25, 1], [13, 1], [10, -3]], face: [[13.8, -9], [15.2, -11.8], [17.4, -12], [19, -13], [20.6, -10.6], [20, -7.4], [16.6, -6.4]], eye: [17, -9.4] },
];
// Hell stops at a wall of black, and the night begins behind it.
function wall() {
  const west = G.rough([[366, -2], [392, 46], [380, 100], [402, 150], [390, 214], [410, 262], [396, 318], [406, 354]], 5, 6);
  return flat([...west, [440, 360], [438, 262], [446, 196], [434, 122], [440, 50], [428, -2]], "#060608");
}
const LIP_X = 232, path = (y) => LIP_X + Math.sin((345 - y) * 0.032) * 34 * Math.min(1, (345 - y) / 40);
// They lie as far as the dark will show, thrown on one another in mounds (p. 203). Far off they are one sallow
// swell behind another, and near us each heap is three layers deep. All heads and hands are turned to the path.
const FAR = [[203, 5, "#8a7734"], [209, 8, "#96823a"], [217, 11, "#7d6b2f"], [227, 14, "#6d5e2b"]];
// [foot of the heap, size, where the heaps stand, how many lie in each layer from the top down]
const HEAPS = [[242, 0.5, [14, 58, 100, 144, 186, 276, 316, 358, 400], [1, 1]], [262, 0.7, [-6, 52, 110, 168, 290, 344, 388], [1, 2]], [292, 0.95, [20, 100, 176, 292, 362], [1, 2, 2]], [329, 1.28, [16, 166, 300, 366], [1, 2, 2]]];
function plain() {
  const rnd = dice(41), CLOTH = ["#8f7c3a", "#6d6a3c", "#75502f", "#4f5a45"];
  const far = FAR.map(([y, h, tint], r) => { const line = []; for (let x = -4; x < 428; x += h * 0.5) line.push([x, y - h * (Math.abs(x - path(y)) < 6 ? 0.15 : 0.3 + 0.36 * Math.abs(Math.sin(x * (0.075 - r * 0.012) + r)) + rnd(0, 0.5))]); return flat([...line, [428, y + 6], [-4, y + 6]], tint); });
  const limbs = strokes(times(34, () => { const x = rnd(4, 384), y = rnd(203, 232), side = x < path(y) ? 1 : -1, w = (y - 190) * 0.2; return Math.abs(x - path(y)) < 12 ? null : [[x, y], [x + side * w, y - w * rnd(0, 0.7)]]; }).filter(Boolean), 1.1, "#c0a955");
  const heaps = HEAPS.map(([y, k, places, layers], r) => {
    const near = r / (HEAPS.length - 1), dim = (t, deep) => G.mix(G.mix(t, "#17150c", near * 0.22), "#0c0b07", deep * 0.16);
    const bed = flat(P.joined(places.map((x) => { const w = 46 * k, h = layers.length * 9 * k; return [[x - w, y + 3 * k], [x - w * 0.7, y - h * 0.6], [x - w * 0.2, y - h], [x + w * 0.3, y - h * 0.95], [x + w * 0.75, y - h * 0.5], [x + w, y + 3 * k]]; })), "#1d180b");
    return group(bed, layers.map((many, d) => {
      const up = (layers.length - 1 - d) * 10 * k, dress = CLOTH.map(() => []), skin = [], hair = [], face = [], eyes = [];
      for (const x0 of places) times(many, (i) => {
        const side = x0 < path(y) ? 1 : -1, x = x0 + (i - (many - 1) / 2) * 34 * k + rnd(-3, 3) * k - (d ? 0 : side * 4 * k), yy = y - up + rnd(-2, 2) * k, a = K.rad(rnd(-9, 9)), who = LAID[Math.floor(rnd(0, 3.99))];
        const put = ([px, py]) => [x + side * k * (px * Math.cos(a) - py * Math.sin(a)), yy + k * (px * Math.sin(a) + py * Math.cos(a))];
        dress[Math.floor(rnd(0, 3.99))].push(who.dress.map(put)); hair.push(who.hair.map(put)); skin.push(...(r < 2 ? who.skin.slice(0, r + 1) : who.skin).map((p) => p.map(put)));
        if (r > 1) { face.push(who.face.map(put)); eyes.push(P.diamond(...put(who.eye), 0.85 * k, 0.5 * k)); }
      });
      const deep = d / 2;
      return group(flat(P.joined(skin), dim("#a89358", deep)), dress.map((all, i) => all.length && flat(P.joined(all), dim(CLOTH[i], deep))), flat(P.joined(hair), G.mix("#3a3016", "#20150c", near)), face.length && flat(P.joined(face), dim("#c9ba84", deep)), eyes.length && flat(P.joined(eyes), "#17130a"));
    }));
  });
  // The ground they lie on, and the one path, wide enough for one (pp. 203 to 205).
  const steps = [204, 222, 240, 258, 276, 294, 312, 330, 350], way = (s) => steps.map((y) => [path(y) + s * ((y - 196) * 0.11 + 1), y]);
  const cut = [...G.top().filter(([x], i, all) => x < 405 && all[i][1] < 356)].reverse();
  return group(flat([[0, 200], [140, 197], [300, 198], [424, 204], [424, 352], ...cut, [0, 340]], "#3d341a"), f([[250, 196], [424, 200], [424, 346], [310, 346]], "#2a2413"), far, flat([...way(-1), ...way(1).reverse()], "#8d7b38"), limbs, heaps);
}
// Damien knows her: the girl from the ship (p. 204). She alone looks back.
function sisa() {
  const [x, y] = [118, 341], put = (p, t, soft = true) => place(soft ? f(p, t) : flat(p, t), x, y, { scale: 1.42 });
  return group(put([[-5, -29], [4, -29], [8, -25], [13, -29], [16, -35], [18, -34], [15, -25], [9, -20], [5, -19], [10, -8], [6, -6], [6, 0], [1, 0], [0, -6], [-5, -6], [-9, -2], [-12, -4], [-8, -10], [-4, -19], [-9, -18], [-14, -24], [-16, -23], [-15, -26], [-9, -24]], "#6d2f2a"), put([[13, -29], [16, -35], [18, -34], [15, -25], [9, -20], [8, -24]], "#7a5136", false), put([[-9, -24], [-9, -18], [-14, -24], [-16, -23], [-15, -26]], "#7a5136", false),
    put([[-6, -39], [-1, -43], [5, -40], [6, -33], [9, -26], [5, -24], [3, -20], [0, -26], [-4, -24], [-6, -31]], "#0d0a0c"), put([[-4.6, -37.4], [-1.6, -39.4], [1.6, -37.6], [1.8, -34], [-0.4, -30.4], [-2.6, -30.6], [-4.8, -34]], "#b07c52"), put([[-1.6, -39.4], [1.6, -37.6], [1.8, -34], [-0.4, -30.4], [-1, -34]], "#7a5136"),
    place(group(P.strokes([[[-4.2, -36], [-2.2, -35.7]], [[-0.8, -35.7], [1, -36]]], 1.5, "#f4eccb"), P.strokes([[[-4.4, -37.2], [-2.2, -37.7]], [[-0.8, -37.7], [1.2, -37.2]], [[-2.2, -32.3], [-0.6, -32.3]]], 0.9, "#22100e")), x, y, { scale: 1.42 }));
}
// He shakes his fist at the black sky, and she tells him not to (p. 209). Then the ground opens.
function dare() {
  const L = { light: "dead", from: [-1, -0.8], fine: false, scale: 0.6 };
  return group(C.person("karril", { ...L, state: "woman", x: 208, y: 340, hands: [[24, -66], [18, -60]], head: 8 }), C.person("damien-vryce", { ...L, state: "bearded", x: 236, y: 341, hip: [0, -52], chest: [-1, -82], feet: [[9, -4], [-9, -4]], hands: [[15, -113], [-9, -48]], elbows: [1, -1], open: [0, 0], head: -30 }));
}

// ---- below ----
const PIT = [[30, 650], [52, 566], [104, 508], [172, 478], [214, 470], [262, 472], [334, 500], [388, 566], [410, 660], [412, 770], [402, 880], [384, 946], [30, 946], [20, 860], [18, 750]];
const HANG = { x: 206, y: 812, scale: 2 };
function chasm() {
  return group(flat(K.rough([[196, 348], [264, 349], [256, 400], [268, 440], [278, 500], [168, 500], [192, 440], [206, 396]], { amp: 6, seed: 4 }), "#030303"),
    f([[168, 344], [200, 347], [222, 372], [214, 392], [226, 420], [208, 452], [204, 410], [190, 380]], "#4a3c1a"), flat([[178, 345], [200, 347], [221, 372], [212, 390], [206, 372]], SICK.sun), flat([[214, 392], [226, 420], [214, 436], [210, 408]], SICK.ochre), f([[290, 346], [262, 349], [250, 374], [256, 402], [252, 430], [264, 398], [270, 366]], "#4a3c1a"), flat([[284, 346], [262, 349], [250, 374], [262, 366]], SICK.ochre));
}
// A rope that lives: a dark body with a sick light along its back. A loose one comes out of the dark in a point.
const rope = (line, w, headed, loose = line.length === 5 && !headed) => { const s = K.smooth(line, 9), n = s.length - 1, wide = (k) => s.map((_, i) => k * w * (headed ? 1 - 0.35 * (i / n) : 1) * (loose ? Math.min(1, 0.06 + i / 9) : 1)); return group(flat(P.limb(s, wide(1.35)), "#0a0e07"), flat(P.limb(s, wide(1)), SICK.mid), flat(P.limb(s.map(([x, y]) => [x - w * 0.12, y - w * 0.12]), wide(0.42)), SICK.white), headed && snout(s.at(-1), Math.atan2(s[n][1] - s[n - 2][1], s[n][0] - s[n - 2][0]), w)); };
const snout = (p, a, w) => place(group(f([[-3, -5], [4, -7], [13, -4], [19, 0], [13, 4], [4, 7], [-3, 5]], "#0a0e07"), f([[-2, -3.4], [4, -5], [12, -2.8], [16, 0], [12, 2.8], [4, 5], [-2, 3.4]], SICK.mid), f(P.diamond(7, -2, 2.4, 1.5), SICK.white)), ...p, { scale: w / 9, turn: (a * 180) / Math.PI });
// Wound about a limb from a to b. The turns behind it and those before it are two parts.
function wound(a, b, turns, r, w) {
  const u = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...u), n = [-u[1] / len, u[0] / len], at = (th) => { const t = th / (turns * 2 * Math.PI), p = lerp(a, b, t); return [p[0] + n[0] * r * Math.sin(th) + (u[0] / len) * r * 0.25 * Math.cos(th), p[1] + n[1] * r * Math.sin(th) + (u[1] / len) * r * 0.25 * Math.cos(th)]; };
  const halves = times(turns * 2, (i) => times(5, (k) => at(-Math.PI / 2 + Math.PI * (i + k / 4))));
  return { back: halves.filter((_, i) => i % 2).map((h) => rope(h, w * 0.86, false, false)), front: halves.filter((_, i) => !(i % 2)).map((h) => rope(h, w, false, false)) };
}
function pit() {
  return hollow(PIT, { back: "#070906", lip: "#20271a", seed: 23, by: 9, wide: 7, pools: [[206, 690, 236, SICK.deep, 3], [206, 676, 170, SICK.mid, 4], [206, 668, 84, SICK.light, 2]] });
}
// He hangs as he once hung in the fire, but from nothing that can be seen, and the only light comes from what holds him (pp. 212 and 213).
function hung() {
  const own = { state: "bound", ...HANG, light: "dead", from: [0.4, -1], hip: [1, -51], chest: [0, -81], feet: [[13, -5], [-13, -4]], hands: [[45, -96], [-43, -98]], turn: [52, 58], head: 24, elbows: [-1, 1], open: [1, 1] };
  const T = C.layers("gerald-tarrant", own), at = C.spots("gerald-tarrant", own), arm = (t, s) => (s < 0 ? lerp([194, 646], at.hand, t) : lerp([222, 648], at.far, t));
  const west = wound(arm(0.98, -1), arm(0.62, -1), 2, 13, 7), east = wound(arm(0.98, 1), arm(0.62, 1), 2, 13, 7), waist = wound([206, 738], [207, 704], 2, 25, 8), foot = wound([176, 790], [184, 762], 2, 13, 7), shin = wound([238, 792], [230, 764], 2, 13, 7);
  const shred = (x, y, w, h, b) => f([[x - w, y], [x + w, y - 2], [x + w * 0.7 + b * 0.5, y + h * 0.5], [x + b, y + h], [x - w * 0.4 + b * 0.4, y + h * 0.55]], C.mix("#31456f", "#9db27a", 0.24));
  return group(rope([[40, 520], [72, 536], [84, 566], [104, 584], arm(0.98, -1)], 9), rope([[372, 512], [344, 540], [330, 570], [312, 590], arm(0.98, 1)], 9), rope([[20, 738], [52, 764], [88, 768], [128, 800], [176, 790]], 8), rope([[394, 742], [360, 772], [322, 774], [284, 802], [238, 792]], 8),
    west.back, east.back, waist.back, foot.back, shin.back, T.far, T.body, T.near, shred(160, 640, 6, 40, -8), shred(252, 640, 6, 46, 7), shred(182, 762, 5, 36, -9), shred(230, 758, 5, 40, 8),
    west.front, east.front, waist.front, foot.front, shin.front,
    // One of them lies about his neck. Another has raised its head to see who comes.
    rope([[172, 640], [184, 658], [210, 664], [238, 656], [262, 664], [276, 650]], 7, true), rope([[236, 722], [276, 706], [304, 728], [292, 758], [306, 780], [328, 768]], 8, true));
}
// Damien stands before him and answers for him, and what he answers is the dark itself, many voices that run together (pp. 211 to 216).
function voices() {
  const wisp = (p, w) => { const s = K.smooth(p, 11), n = s.length - 1, wide = s.map((_, i) => 0.3 + w * Math.sin(Math.PI * (i / n) ** 0.8)); return group(flat(P.limb(s, wide.map((v) => v + Math.min(v, 2.6))), "#3f5030"), flat(P.limb(s.map(([x, y]) => [x + 1.4, y + 0.8]), wide), "#050604")); };
  const face = (x, y, s, a) => place(flat(P.joined([[[-7, -4], [-1.6, -1.4], [-6, -0.6]], [[2, -1.6], [8, -4.6], [7, -0.8]], [[-4, 6], [1, 4.4], [5, 6.4], [1, 12]]]), "#8fa85c"), x, y, { scale: s, turn: a });
  return group(wisp([[404, 540], [368, 580], [378, 640], [350, 690], [372, 744]], 38), wisp([[412, 640], [388, 690], [398, 760], [366, 806], [386, 868]], 42), wisp([[344, 516], [322, 556], [334, 600], [318, 640]], 26), wisp([[414, 790], [396, 840], [404, 890], [384, 930]], 28), wisp([[58, 580], [36, 640], [50, 700], [34, 770]], 26),
    face(370, 604, 1.05, 14), face(388, 706, 1.2, 10), face(328, 554, 0.72, 18), face(398, 840, 0.8, 12), face(45, 642, 0.7, -14));
}
function before() {
  return group(f([[22, 948], [34, 924], [92, 902], [150, 889], [214, 893], [276, 886], [336, 906], [388, 926], [392, 948]], "#090b07"),
    C.person("karril", { state: "woman", x: 72, y: 934, scale: 1.18, flip: true, light: "dead", from: [1, -0.8], hands: [[8, -62], [12, -56]], feet: [[8, -4], [-7, -4]], head: 22, chest: [3, -82] }),
    C.person("damien-vryce", { state: "bearded", x: 306, y: 936, scale: 1.24, light: "dead", from: [-0.7, -1], hip: [-1, -50], chest: [0, -80], feet: [[14, -4], [-13, -4]], hands: [[31, -84], [-22, -58]], elbows: [-1, -1], open: [1, 1], head: -8 }));
}

// The bonds have crept away, and the last has struck him across the face. Karril has a candle, or the look of one, and draws back her hand (p. 217).
const NOOK = [[436, 946], [430, 896], [442, 858], [486, 842], [534, 841], [574, 860], [588, 900], [584, 946]];
function candle() {
  const at = { x: 506, y: 938, scale: 0.86, light: "lamp", from: [0.4, -0.8] }, one = both(at);
  const T = one("gerald-tarrant", { state: "ragged", face: 1, hip: [16, -8], chest: [-15, -9], feet: [[60, -5], [62, -3]], hands: [[26, -10], [24, -5]], head: -84, light: "lamp", from: [0.1, -1] });
  const D = one("damien-vryce", { state: "bearded", face: -1, hip: [18, -30], chest: [4, -56], feet: [[36, -5], [12, -4]], hands: [[-13, -37], [-8, -22]], elbows: [1, 1], knees: [1, 1], head: 28, turn: [150, 0], bare: true, hold: { far: "candle" } });
  return group(hollow(NOOK, { back: "#14100c", lip: "#2e271f", seed: 6, by: 5, wide: 5, pools: [[500, 900, 62, LAMP.gold, 4]] }), f([[434, 947], [452, 938], [520, 935], [584, 940], [586, 948]], "#0c0a08"),
    C.person("karril", { state: "woman", fine: false, x: 456, y: 938, scale: 0.86, light: "lamp", from: [1, 0], hands: [[13, -66], [9, -60]], head: 26, chest: [5, -80] }), T.far, T.body, T.near, D.far, D.body, D.near);
}

module.exports = { sun, burning, plain, wall, sisa, dare, chasm, pit, hung, voices, before, candle };
