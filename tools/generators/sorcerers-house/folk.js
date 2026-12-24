// The people and animals of The Sorcerer's House, for every sheet of the set.
//
//   folk("bax", { hip, chest, legs, arms, tilt })   one person in a pose of your own
//   fox({ pose: "caged" | "sitting" }), terrier()   Winkle and Toby
//
// A grown person stands about 100 units high with the ground at y 0, and faces right. Set
// them down with K.place(part, x, y, { scale, flip }). LOOKS says what marks each of them
// in the book. People of this world wear ink and paper; the others have their own colours,
// and common.js gives them the opal's edge (opalFringe).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times } = K;
const { facet, pen, limb, strokes } = P;

const LINE = "#16130f";
const f = (pts, tint) => facet(pts, tint);
const flat = (pts, tint) => facet(pts, tint, false);
const l = (pts, w = 1, tint = LINE) => pen(pts, w, { tint, press: [0.3, 0.3] });
const about = ([x, y], deg, part) => K.place(K.place(part, -x, -y), x, y, { turn: deg });
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// skin, hair, top (shirt or gown), legs (trousers), and their shadows. w: how broad they are
// at the shoulder, waist and hip. s: how tall, where 1 is Bax.
const LOOKS = {
  bax: { skin: "#dfc9a6", cast: "#b89c76", hair: "#9b7f4e", style: "short", top: "#efe8d6", fold: "#bdb098", legs: "#4a4650", dark: "#312e36", shoe: "#1a181b", w: [17, 13, 13], s: 1 },
  george: { skin: "#dfc9a6", cast: "#b89c76", hair: "#9b7f4e", style: "short", top: "#3a3740", fold: "#232127", legs: "#3a3740", dark: "#232127", shoe: "#111012", w: [17.6, 14, 13], s: 1 },
  doris: { skin: "#e6cfae", cast: "#bf9f7a", hair: "#7a4a2c", style: "chestnut", top: "#cfc6b2", fold: "#978d7a", legs: "#6b6460", dark: "#4b4645", shoe: "#1a181b", heel: true, w: [15, 11.4, 15], s: 0.98 },
  kate: { skin: "#e6cfae", cast: "#bf9f7a", hair: "#3a3029", style: "tied", top: "#77717a", fold: "#524d56", legs: "#2f2c33", dark: "#1e1c21", shoe: "#111012", bruise: true, w: [14.6, 11, 13.4], s: 0.95 },
  orizia: { skin: "#dcc09c", cast: "#b08f69", hair: "#4b4247", style: "bun", top: "#6d6470", fold: "#4b444f", shawl: "#c9bda6", gown: true, shoe: "#1a181b", w: [22, 22, 27], s: 0.93 },
  nick: { skin: "#d2bd9c", cast: "#a08765", hair: "#cfc8b8", style: "old", top: "#5b5450", fold: "#3d3836", legs: "#6f675d", dark: "#4e4841", shoe: "#2a2523", w: [14.4, 12.6, 12], s: 0.92 },
  // Winker: a white silk robe with wide sleeves and a crimson sash, a golden pheasant on a pine limb that watches
  // a fox chase a rabbit (p. 95). Bax gives it to her on p. 143, and before that she does not have it. Powder and
  // two long ivory pins in her jet black hair (p. 146). edge and fold keep the white robe clear of white paper.
  winker: { skin: "#fbf6ec", cast: "#d9cbbd", hair: "#0d0b0e", style: "pins", top: "#fcfaf4", fold: "#cbc3d1", edge: "#7f748a", sash: "#c4203a", gown: true, shoe: "#0d0b0e", lips: "#c4263c", nails: "#0d0b0e", w: [13, 10.6, 13], s: 0.88 },
  boy: { skin: "#ead3b2", cast: "#c0a07a", hair: "#a98a55", style: "boy", top: "#f8f5ec", fold: "#c4bda9", legs: "#25222a", dark: "#17151a", breeches: true, shoe: "#0f0e10", buckle: "#e3b84c", w: [13.6, 10.6, 11], s: 0.84 },
  quorn: { skin: "#7f8a5c", cast: "#525c3b", hair: "#20190f", style: "dwarf", top: "#7f8a5c", fold: "#525c3b", legs: "#3a2a20", dark: "#241a14", shoe: "#525c3b", collar: "#c9d2d8", w: [27, 22, 19], s: 0.62 },
  nicholas: { skin: "#f4f0e2", cast: "#b9b39c", hair: "#1c1512", style: "skull", top: "#4b2a20", fold: "#2c1712", legs: "#3a211a", dark: "#22120e", shoe: "#0f0b0a", eyes: "#ff6a3c", w: [13, 9, 9], s: 1.24 },
  musashi: { skin: "#1c1016", cast: "#1c1016", hair: "#1c1016", style: "topknot", top: "#1c1016", fold: "#2e1822", gown: true, shoe: "#1c1016", w: [17, 13, 16], s: 0.96 },
  // Murrey is a purple close to black. She stands as high as Zwart, and he is a small man with a great nose.
  martha: { skin: "#e6cfae", cast: "#c0a07b", hair: "#5b3821", style: "waved", top: "#5a2244", fold: "#3b142d", gown: true, calf: true, legs: "#d9bf9d", dark: "#b2946f", shoe: "#241019", lips: "#a8323f", w: [15, 11, 14.6], s: 0.95 },
  thelma: { skin: "#d9bd9d", cast: "#a88a6c", hair: "#f7f4ec", style: "bun", top: "#8f8a94", fold: "#66616b", shawl: "#c4bcae", gown: true, calf: true, legs: "#b9ada0", dark: "#968a7e", shoe: "#3a363c", w: [15, 14, 17], s: 0.86 },
  zwart: { skin: "#d8b792", cast: "#9c7a56", hair: "#cdb473", style: "wavy", nose: true, top: "#1f1c24", fold: "#0f0e13", legs: "#1f1c24", dark: "#0f0e13", shoe: "#0a090c", w: [15.6, 12.8, 12.2], s: 0.945 },
  millie: { skin: "#eccfae", cast: "#c7a27d", hair: "#ecd07c", style: "curls", top: "#a39bab", fold: "#776f80", gown: true, calf: true, legs: "#e0c3a0", dark: "#b99b78", shoe: "#2b272f", lips: "#c0404a", w: [16, 10.6, 15.4], s: 0.95 },
  mama: { skin: "#e2cbab", cast: "#b99b78", hair: "#8d8078", style: "bun", top: "#5f5a66", fold: "#423e49", gown: true, calf: true, legs: "#c2b29f", dark: "#988975", shoe: "#26232a", w: [17, 14.6, 18], s: 0.95 },
  lupine: { skin: "#d6b48e", cast: "#a88460", hair: "#1c1514", style: "tangled", top: "#6b5545", fold: "#4a392e", gown: true, calf: true, legs: "#d6b48e", dark: "#a88460", shoe: "#d6b48e", w: [15, 11.4, 14.4], s: 0.98 },
  ted: { skin: "#dcc3a0", cast: "#b39470", hair: "#17120f", style: "short", top: "#f1ece0", fold: "#bdb5a5", legs: "#2c2a32", dark: "#1b1a20", shoe: "#0f0e11", w: [22, 19, 17], s: 1.06 },  // A large, tweedy man, quite bald (p. 102), and Jake, who is short and stocky and white-haired (p. 212).
  hardaway: { skin: "#dfbf9c", cast: "#b5906c", hair: "#8d8078", style: "bald", top: "#97794f", fold: "#654d30", legs: "#6a5f50", dark: "#4a4238", shoe: "#2a211a", w: [24, 23, 20], s: 1.06 },
  jake: { skin: "#e0c2a0", cast: "#b8947a", hair: "#f4f1ea", style: "short", top: "#6f7f86", fold: "#4b585e", legs: "#4a4650", dark: "#312e36", shoe: "#1a181b", w: [22, 22, 20], s: 0.84 },
  // Nobody describes Shell or Iron Mike, so they are plain. Shell wears what he wears on the family tree.
  shell: { skin: "#dfc9a6", cast: "#b89c76", hair: "#3a2d25", style: "short", top: "#c26a34", fold: "#8a4722", legs: "#c26a34", dark: "#8a4722", shoe: "#111012", w: [17.6, 14, 13], s: 1 },
  mike: { skin: "#d9bd97", cast: "#ad8d68", hair: "#2a2320", style: "short", top: "#565c66", fold: "#383d46", legs: "#3a3740", dark: "#232127", shoe: "#111012", w: [17, 14, 13], s: 0.97 },
  // The Murrays of the photograph, in black and white (p. 243), and Thelma at the time of her wedding, who is blond (p. 243).
  murray_father: { skin: "#d9d9d6", cast: "#a9a9a6", hair: "#3d3d40", style: "short", top: "#34343a", fold: "#222226", legs: "#222226", dark: "#222226", shoe: "#17171a", w: [19, 15.4, 14] , s: 1 },
  murray_mother: { skin: "#e0e0dd", cast: "#b0b0ad", hair: "#58585c", style: "bun", gown: true, top: "#77777c", fold: "#55555a", legs: "#55555a", dark: "#55555a", shoe: "#17171a", w: [16, 11.6, 16], s: 0.95 },
  murray_girl: { skin: "#e6e6e3", cast: "#b5b5b2", hair: "#66666a", style: "tied", gown: true, calf: true, top: "#fbfbf8", fold: "#cfcfcc", legs: "#cfcfcc", dark: "#b5b5b2", shoe: "#17171a", w: [14, 11, 15], s: 1 },
  thelma_young: { skin: "#ecd3b2", cast: "#c4a27d", hair: "#e3c577", sheen: "#c9a549", strand: "#b8923f", style: "waved", gown: true, calf: true, top: "#cfc7d6", fold: "#a39bab", legs: "#d9bf9d", dark: "#b2946f", shoe: "#3a363c", w: [15, 11, 14.6], s: 0.95 },
};

// A head in profile. 0, 0 is the root of the neck, and the face looks right.
function head(k, tilt = 0) {
  const { skin, cast, hair, style } = k;
  const neck = f([[-3, -4], [1.8, -5], [2.2, 3], [-3.4, 3]], cast);
  const face = f([[-3.6, -3.4], [-4.8, -9], [-2.4, -15.4], [3, -16.6], [6.3, -14], [6.7, -11.2], [8.9, -8.2], [7.2, -7.3], [7.5, -5], [5.8, -2.2], [1.4, -1.6]], skin);
  const jaw = f([[-3.6, -3.4], [-4.4, -8], [-1, -7], [1.6, -3.4], [5.8, -2.6], [5.6, -2], [1.4, -1.4]], cast);
  const eye = group(l([[3.9, -10.5], [5.7, -10.6]], 1.5), l([[3.2, -12.5], [6.2, -12.8]], 0.9, hair));
  const mouth = l([[5, -4.8], [7, -5]], 1, k.lips || "#7a4436");
  const cap = [[6.4, -13.8], [4.8, -17.4], [-1, -18.6], [-6, -15.6], [-7, -9.6], [-4.8, -5], [-2.8, -6.6], [-1.6, -10.6], [0.4, -13], [4, -14.4]];
  const kinds = {
    short: () => [f(cap, hair), l([[-4, -16], [1, -17], [5, -15]], 1, k.cast)],
    boy: () => [f([[6.8, -12.8], [5.4, -17.6], [-1, -19], [-6.6, -15.6], [-7.8, -9], [-6.4, -3.6], [-3, -4], [-1.8, -9.6], [0.4, -12], [4, -13]], hair), l([[-4, -16], [1, -17], [5, -14.6]], 1, "#d9bd82")],
    chestnut: () => [f([[6.8, -13.6], [5, -18.2], [-1.4, -19.6], [-7.6, -16], [-10, -8], [-10.4, 0], [-7, 4], [-2.4, 1.4], [-1.6, -5], [-1.4, -10.4], [0.8, -13], [4.4, -14.4]], hair), l([[-6, -13], [-8, -5], [-6.6, 2]], 1.2, "#b37a4c"), l([[-3.6, -12], [-4.6, -4], [-4, 0]], 0.9, "#4d2b18")],
    tied: () => [f(cap, hair), f([[-5, -14], [-9.6, -13], [-12.6, -7], [-11, 1], [-9.4, -2], [-8.4, -8], [-5.4, -10]], hair)],
    bun: () => [f(cap, hair), f(P.circle(-7.2, -14.6, 4.2), hair), l([[-4, -16], [1, -17], [5, -15]], 1, "#8a7f84")],
    old: () => [f([[-1, -11], [-3, -15], [-6.4, -13.4], [-7.6, -8], [-6, -3], [-3, -4.4], [-2, -8]], hair), l([[-2, -16.4], [2, -17]], 1, hair), f([[4.6, -4], [7.4, -4.4], [7, -0.4], [4, 1.4], [1.4, -1.4]], hair), l([[3, -12.8], [6.6, -13]], 1.6, hair)],
    pins: () => [strokes([[[-13, -25], [6, -15]], [[-1, -27], [-8, -9]]], 1.7, "#efe3c4"), f([[6.6, -13.4], [5.4, -18.4], [0, -20.4], [-6.8, -18], [-9, -11], [-7, -5], [-3.8, -4.4], [-2.6, -9.4], [0.6, -13.4], [4.2, -14.6]], hair), f(P.ellipse(-4.8, -20.4, 6.4, 4.6), hair), l([[-8, -21], [-5, -23], [-1, -22]], 0.9, "#4b4a58")],
    dwarf: () => [f([[6.8, -13], [6, -19], [0, -21.6], [-7, -18.6], [-9.6, -10], [-7.4, -3], [-4, -6], [-2.4, -11], [2, -14.4]], hair), f([[1, -6.4], [9.6, -8], [10.6, -3.4], [6.4, 0.4], [1.6, -1.4]], "#2a0f0c"), flat([[2, -6.2], [9.4, -7.6], [9.6, -5.4], [8, -6], [7, -4.6], [6, -5.8], [4.8, -4.2], [3.8, -5.4]], "#fbf3da"), flat([[2.6, -1.4], [4, -3], [5, -1.4], [6.6, -2.6], [7.4, -0.8], [9.6, -3.2], [9.8, -1.8], [6.4, 0.4]], "#fbf3da")],
    skull: () => [f([[-4, -12], [-2, -17.4], [3, -18.4], [-1, -20], [-6, -17], [-6.6, -10], [-5, -6]], hair), f([[1.4, -7], [4.4, -6.4], [4.8, -3.6], [2, -3]], cast), strokes([[[4.4, -5.8], [4.4, -3.6]], [[5.6, -5.8], [5.6, -3.6]], [[6.8, -5.8], [6.8, -3.8]]], 0.7), l([[3.6, -4.8], [7.6, -5]], 0.8), f(P.circle(4.6, -10.6, 2.5), "#1c1512"), f(P.circle(4.9, -10.6, 1.5), k.eyes)],
    topknot: () => [f(cap, hair), f([[-3, -17.6], [-7.6, -22], [-4.6, -23.4], [0, -18.4]], hair)],
  };
  Object.assign(kinds, {
    waved: () => [f([[6.8, -13.4], [5.2, -18.4], [-1.2, -19.8], [-7.6, -16.6], [-9.6, -9], [-9.4, -3.4], [-7, -0.6], [-2.6, -1.8], [-1.4, -6.4], [-1.6, -10.4], [0.8, -13.2], [4.4, -14.4]], hair), l([[-5.4, -14], [-7.4, -7], [-5.6, -2.4]], 1.2, k.sheen || "#8f5f3b"), l([[-3.4, -13], [-3.8, -6]], 0.9, k.strand || "#341d10")],
    wavy: () => [f([[6.6, -13.6], [6, -17], [2.6, -18.2], [1, -19.8], [-2.6, -18.8], [-5.6, -18.6], [-6.6, -15.4], [-8.8, -13], [-7.4, -9.8], [-8.2, -6.4], [-5, -4.4], [-2.8, -6.4], [-1.6, -10.6], [0.6, -12.8], [4, -14.2]], hair), l([[-5.4, -15.8], [-2, -17], [1.6, -16.4], [5, -16]], 1, "#b9b0a0"), l([[-6.4, -11.4], [-4.6, -9], [-5.8, -6]], 0.9, "#a68f5c")],
    curls: () => [f([[6.8, -13.2], [6, -18.4], [0.4, -20.6], [-6.6, -18.8], [-10.4, -13], [-11.6, -6], [-10.2, 0.6], [-11.4, 5], [-6.4, 6.4], [-3.4, 2.4], [-2, -4], [-1.4, -10], [0.8, -13], [4.4, -14]], hair), l([[-6, -14], [-8.4, -7], [-7, -1], [-8.4, 3.6]], 1.2, "#c9a549"), l([[-3.6, -13], [-5, -6], [-4.4, 1]], 0.9, "#c9a549")],
    tangled: () => [f([[6.8, -12.6], [7.4, -18], [2, -20.6], [-4.6, -20.4], [-9.4, -15.6], [-13.6, -10], [-10.6, -8], [-14.8, 0], [-11.4, 0.6], [-14, 9], [-9.6, 7.4], [-9.8, 15], [-6, 9.4], [-3.4, 12], [-2.6, 2], [-2, -5], [-1.2, -10.4], [1.4, -13], [4.4, -13.6]], hair), l([[-5, -15], [-9, -6], [-7.6, 4]], 1, "#4a3a38"), l([[-2.8, -13], [-5.4, -3], [-5, 6]], 0.8, "#4a3a38")],
    bald: () => [f([[-1.6, -11], [-3.4, -14.4], [-6.4, -12.6], [-7.2, -8], [-5.6, -4], [-3, -5.6]], hair)],
  });
  const plain = !["skull", "topknot"].includes(style);
  return about([0, 0], tilt, group(neck, face, style !== "topknot" && jaw, plain && eye, plain && style !== "dwarf" && mouth, k.edge && l([[6.5, -12.4], [6.9, -11], [9, -8.2], [7.4, -7.2], [7.6, -5], [5.9, -2.1], [1.4, -1.4]], 0.9, k.edge), k.nose && group(f([[6.2, -12], [9.4, -10.4], [13.6, -7.2], [12.4, -5.8], [7, -6.2]], skin), l([[12.8, -5.9], [7.4, -6.2]], 0.9, cast)), k.bruise && f(P.ellipse(4.2, -8, 1.9, 1.6), "#7d5a63"), (kinds[style] || kinds.short)()));
}

// What is sewn on Winker's robe, and its outline. The pheasant sits high on the skirt, and the
// fox and the rabbit run along the hem. All of it follows the gown when she kneels.
function robe(k, { chest, m, hip, hem }) {
  const [sh, wa, hi] = k.w, at = (u, v) => mid([hip[0] + hi * (u - 0.5), hip[1]], [hem[0] + (hem[1] - hem[0]) * u, hem[2]], v), size = Math.min(1, (hem[2] - hip[1]) / 44, (hem[1] - hem[0]) / 38), sewn = (part, u, v) => K.place(part, ...at(u, v), { scale: size });
  const pheasant = group(l([[10, 3.4], [0, 2.4], [-9, 5]], 1.5, "#2f6b4c"), strokes([[[7, 3], [10, -1]], [[-6, 4], [-9, 0.6]], [[-6, 4], [-10, 8]]], 1.2, "#2f6b4c"), f([[-3, 1.8], [-4, -1.6], [0, -3.4], [3, -6.4], [6.4, -6], [4.6, -2], [2, 1.6]], "#e0a21c"), f([[-2.6, 0.6], [-7, 5], [-11, 13], [-6.6, 8], [-0.6, 2]], "#e0a21c"), f(P.circle(5.2, -5.6, 1.5), "#c4203a"));
  const hunt = group(f([[-9.6, -3.6], [-4, -2.8], [1, -3], [4, -5.4], [7.4, -2.4], [3.6, -0.6], [6, 2.4], [2, 0.6], [-3, 0.6], [-6.6, 2.8], [-4.8, -0.6]], "#e2571c"), K.place(f([[-3.4, 1.4], [-3.8, -1.6], [-0.4, -3], [1.4, -2.6], [-1, -6], [2.8, -3.6], [4.6, -1.6], [2.4, 0], [3.4, 1.6]], "#77656a"), 14, 0));
  return group(pen([[chest[0] - sh * 0.48, chest[1] + 2], [m[0] - wa * 0.54, m[1]], [hip[0] - hi * 0.64, hip[1]], [hem[0], hem[2]], [hem[1], hem[2]], [hip[0] + hi * 0.58, hip[1]], [m[0] + wa * 0.52, m[1]], [chest[0] + sh * 0.46, chest[1] + 3]], 1.3, { tint: k.edge, press: [0.6, 0.6], curved: false }), sewn(pheasant, 0.62, 0.3), sewn(hunt, 0.4, 0.84));
}

/**
 * pose: hip and chest are points; tilt turns the head. legs and arms are [far, near]:
 *   a leg is [knee, foot], an arm [elbow, hand], and null leaves one out.
 *   hem [x0, x1, y] for a gown. over: a part drawn before the near arm. toe: 1 or -1.
 */
function folk(who, { hip = [0, -50], chest = [1, -80], tilt = 0, legs = [[[4, -26], [5, -2]], [[-3, -26], [-5, -2]]], arms = [[[8, -66], [12, -52]], [[-3, -65], [-1, -50]]], hem = [-14, 15, 0], over, toe = 1, neck = [1, -6] } = {}) {
  const k = typeof who === "string" ? LOOKS[who] : who; // or a look of your own
  if (!k) throw Error(`No look for ${who}. Choose from ${Object.keys(LOOKS).join(", ")}`);
  const [sh, wa, hi] = k.w, big = sh / 17, up = (p) => [chest[0] + (p > 0 ? 2.4 : -1.6), chest[1] + 3.4];
  const leg = (v, near) => {
    if (!v) return null;
    const [knee, foot] = v, tint = near ? k.legs : k.dark, start = [hip[0] + (near ? -1.4 : 1.6), hip[1]];
    const d = toe;
    return group(
      f(limb([start, knee, k.breeches ? mid(knee, foot, 0.12) : mid(knee, foot, 0.94)], k.breeches ? [10 * big, 8 * big, 6.6 * big] : [10.4 * big, 7.6 * big, 5.6 * big], { cap: true }), tint),
      k.breeches && f(limb([mid(knee, foot, 0.12), mid(knee, foot, 0.95)], [4.8, 3.6]), near ? "#e9e2d0" : "#a9a293"),
      near && !k.breeches && l([mid(start, knee, 0.3), knee, mid(knee, foot, 0.7)], 1.4, k.dark),
      f([[foot[0] - 2.8 * d, foot[1] - 3.4], [foot[0] + 2.4 * d, foot[1] - 3.8], [foot[0] + 8.4 * d, foot[1] + 0.2], [foot[0] + 8.4 * d, foot[1] + 2], [foot[0] - 3 * d, foot[1] + 2]], k.shoe),
      k.buckle && flat(K.box(foot[0] + (d > 0 ? 2 : -4.4), foot[1] - 2.8, 2.4, 2.2), k.buckle), k.heel && strokes([[[foot[0] - 2 * d, foot[1] + 1], [foot[0] - 2.4 * d, foot[1] + 3]]], 1.4, k.shoe));
  };
  const arm = (v, near) => {
    if (!v) return null;
    const [elbow, hand] = v, a = up(near ? -1 : 1), tint = near ? k.top : k.fold, wide = who === "winker" || who === "musashi";
    const sleeve = who === "quorn" ? k.skin : tint;
    return group(
      f(limb([a, elbow, mid(elbow, hand, 0.86)], who === "nicholas" ? [6, 4.6, 3.6] : [7.4 * big, 6 * big, 4.6 * big], { cap: true }), sleeve),
      wide && f([mid(elbow, hand, -0.1), mid(elbow, hand, 0.88), [mid(elbow, hand, 0.8)[0] - 1, mid(elbow, hand, 0.8)[1] + 13], [elbow[0] - 1, elbow[1] + 11]], near ? k.top : k.fold), wide && k.edge && l([mid(elbow, hand, 0.9), [mid(elbow, hand, 0.8)[0] - 0.6, mid(elbow, hand, 0.8)[1] + 13], [elbow[0] - 1, elbow[1] + 11.4], [elbow[0] - 3, elbow[1] + 5]], 1.2, k.edge), wide && k.edge && l([[a[0], a[1] - 3.2], [elbow[0], elbow[1] - 2.6], mid(elbow, hand, 0.8), [hand[0], hand[1] - 1.6], mid(elbow, hand, 1.16)].map((q, i) => (i === 2 ? [q[0], q[1] - 2.2] : q)), 1, k.edge),
      near && who !== "quorn" && l([[a[0] - 1, a[1] + 4], [elbow[0], elbow[1] + 1.8], mid(elbow, hand, 0.7)], 1.2, k.fold),
      f(limb([mid(elbow, hand, 0.8), hand, mid(elbow, hand, 1.16)], [3.2 * big, 4 * big, 1.6 * big]), k.skin), k.nails && strokes([-1, 0.4].map((s) => [mid(elbow, hand, 1.12), [mid(elbow, hand, 1.3)[0] + s, mid(elbow, hand, 1.3)[1] + s]]), 0.9, k.nails));
  };
  const m = mid(chest, hip, 0.56), body = [chest, m, hip], back = (d) => [[chest[0] - sh * d, chest[1] + 2], [m[0] - wa * d, m[1]], [hip[0] - hi * d, hip[1]]];
  const torso = k.gown
    ? group(f([[chest[0] - sh * 0.46, chest[1] + 1], [m[0] - wa * 0.52, m[1]], [hip[0] - hi * 0.62, hip[1]], [hem[0], hem[2] - 1], [(hem[0] + hem[1]) / 2, hem[2] + 0.6], [hem[1], hem[2] - 1], [hip[0] + hi * 0.56, hip[1]], [m[0] + wa * 0.5, m[1]], [chest[0] + sh * 0.44, chest[1] + 2], [chest[0], chest[1] - 2.6]], k.top),
      f([[chest[0] - sh * 0.46, chest[1] + 1], [m[0] - wa * 0.52, m[1]], [hip[0] - hi * 0.62, hip[1]], [hem[0], hem[2] - 1], [mid([hem[0], 0], [hem[1], 0], 0.3)[0], hem[2]], [hip[0] - hi * 0.2, hip[1]], [m[0] - wa * 0.16, m[1]]], k.fold), l([[hip[0] + hi * 0.1, hip[1]], [mid([hem[0], 0], [hem[1], 0], 0.62)[0], hem[2] - 2]], 1.2, k.fold), who === "winker" && robe(k, { chest, m, hip, hem }))
    : group(f(limb(body, [sh, wa, hi], { cap: true }), k.top), f([...back(0.5), ...back(0.12).reverse()], k.fold), who === "quorn" || who === "nicholas" ? null : l([[hip[0] - hi * 0.5, hip[1] - 1], [hip[0] + hi * 0.5, hip[1] - 1]], 2.2, k.shoe));
  const root = [chest[0] + neck[0], chest[1] + neck[1] + 3];
  const size = { quorn: 1.75, boy: 1.12, winker: 1.06, nicholas: 0.86 }[who] || 1;
  return K.place(group(arm(arms[0], false), (!k.gown || k.calf) && leg(legs[0], false), (!k.gown || k.calf) && leg(legs[1], true), torso,
    k.shawl && f([[chest[0] - 13, chest[1] + 14], [chest[0] - 9, chest[1] - 1], [chest[0], chest[1] - 4], [chest[0] + 9, chest[1] + 1], [chest[0] + 12, chest[1] + 15], [chest[0] + 2, chest[1] + 21]], k.shawl),
    who === "winker" && group(f([[m[0] - wa * 0.6, m[1] - 5], [m[0] + wa * 0.56, m[1] - 5], [m[0] + wa * 0.58, m[1] + 4.8], [m[0] - wa * 0.64, m[1] + 4.8]], k.sash), f([[m[0] - wa * 0.5, m[1] - 4], [m[0] - wa * 1.06, m[1] - 6.6], [m[0] - wa * 1.12, m[1] + 4], [m[0] - wa * 0.5, m[1] + 3]], k.sash), l([[chest[0] - 2, chest[1] - 2], [chest[0] + 3, chest[1] + 8]], 1.6, k.edge)),
    who === "bax" && l([[chest[0] + 2, chest[1] - 2], [chest[0] + 5, chest[1] + 5], [chest[0] + 4, chest[1] + 20]], 1, k.fold),
    who === "nicholas" && group(l([[chest[0] + 3, chest[1]], [chest[0] + 4.6, chest[1] + 11]], 2.6, k.skin), l([[hip[0] - 5, hip[1] + 1], [hip[0] - 8, hip[1] + 20]], 4, k.top)),
    K.place(head(k, tilt), root[0], root[1], { scale: size }), k.collar && l([[root[0] - 5, root[1] + 0.4], [root[0] + 1, root[1] + 2.4], [root[0] + 6.4, root[1] + 0.2]], 3.4, k.collar),
    over, arm(arms[1], true)), 0, 0, { scale: k.s });
}

// ---- Winkle, red with black legs, a white tip to her tail and green eyes ----
const FOX = { red: "#e2571c", deep: "#a83512", pale: "#fbeed6", black: "#141014", eye: "#63e89f" };
function foxHead(x, y, turn = 0, s = 1) {
  return K.place(group(
    f([[-7, -5], [-10.4, -16], [-3, -9.6]], FOX.black), f([[4, -9], [6.4, -17.4], [9, -6]], FOX.black), f([[4.8, -9], [6.4, -14.4], [8, -7]], FOX.pale),
    f([[-9, -2], [-7, -9], [0, -11.4], [8, -8.4], [11, -3], [19.6, 2.6], [18.6, 5], [9, 5.6], [2, 7.6], [-6, 5]], FOX.red), f([[-6, 5], [2, 7.6], [9, 5.6], [18.6, 5], [19.4, 3.4], [10, 1.8], [3, 2.6], [-2, 0.6], [-7, 1.4]], FOX.pale),
    f(P.circle(18.9, 2.9, 1.7), FOX.black), f([[3.6, -3.4], [7, -4.6], [9.4, -2.4], [6.4, -1.8]], FOX.eye), l([[6.4, -4.2], [6.8, -2]], 1.1, FOX.black)), x, y, { turn, scale: s });
}
function fox({ pose = "sitting" } = {}) {
  if (pose === "caged") return group( // crouched low, her tail about her
    f([[-34, -3], [-30, -20], [-14, -30], [8, -29], [22, -20], [26, -6], [20, 0], [-28, 0]], FOX.red), f([[-34, -3], [-30, -20], [-20, -27], [-18, -12], [-4, -4], [18, 0], [-28, 0]], FOX.deep),
    f(limb([[16, -10], [22, -3], [32, -1.6]], [8, 6, 5], { cap: true }), FOX.black), f([[10, -26], [22, -18], [24, -8], [14, -10]], FOX.pale),
    f(limb([[-28, -6], [-10, 0], [8, -4], [17, -9]], [9, 15, 13, 4], { cap: true }), FOX.red), f([[4, -11], [14, -14], [24, -13], [17, -5], [6, 2]], FOX.pale), foxHead(22, -29, 6, 1.05));
  return group( // upright, with her tail round her feet
    f(limb([[-12, -6], [-26, -4], [-36, -13], [-35, -26]], [10, 14, 13, 3], { cap: true }), FOX.red), f([[-41, -17], [-35, -30], [-30, -17], [-35, -13]], FOX.pale),
    f([[-16, 0], [-20, -12], [-13, -28], [-4, -42], [8, -44], [13, -32], [11, -12], [12, 0]], FOX.red), f([[-16, 0], [-20, -12], [-13, -28], [-7, -37], [-7, -18], [-2, 0]], FOX.deep), f([[6, -42], [13, -32], [12, -18], [6, -24]], FOX.pale),
    f(limb([[8, -22], [9, -10], [11, -1]], [8, 6, 5]), FOX.black), f([[8, -4], [17, -3], [17, 0], [7, 0]], FOX.black), foxHead(5, -48, 0, 1));
}
// Toby: a scruffy little dog, all ears and whiskers.
function terrier() {
  const coat = "#a9987c", dark = "#6c5e4c";
  return group(f(limb([[-20, -17], [-27, -27]], [5, 2]), coat), times(2, (i) => f(limb([[-15 + i * 22, -14], [-16 + i * 23, -1]], [6, 4]), dark)), f([[-22, -10], [-20, -21], [-8, -23], [6, -23], [13, -16], [9, -8], [-6, -7], [-16, -6]], coat), f([[-22, -10], [-16, -13], [0, -11], [9, -8], [-6, -5], [-16, -4]], dark), times(2, (i) => f(limb([[-13 + i * 22, -12], [-12 + i * 23, -1]], [6, 4.4]), coat)),
    f([[6, -20], [7, -31], [14, -35], [21, -32], [28, -26], [27, -21], [20, -18], [12, -14]], coat), f([[9, -31], [4, -37], [13, -36]], dark), f([[18, -33], [21, -39], [23, -31]], dark), f(P.circle(28, -26, 1.9), LINE), f(P.circle(20.4, -28.6, 1.3), LINE), strokes([[[24, -20], [23, -14]], [[21, -19], [18, -12]], [[10, -15], [8, -9]], [[-10, -7], [-12, -2]], [[-2, -7], [-3, -2]]], 1.6, coat));
}

module.exports = { LOOKS, FOX, folk, head, fox, terrier };
