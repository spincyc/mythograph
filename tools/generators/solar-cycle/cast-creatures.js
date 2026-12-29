// Non-human companions and Mainframe Sacred Window portraits/motifs for the Solar Cycle cast.
//
//   oreb({ pose: "perched" | "fly", x, y, scale, flip, turn })
//   babbie({ pose: "stand" | "walk" | "sit", x, y, scale, flip, turn })
//   triskele({ pose: "stand" | "walk", x, y, scale, flip, turn })
//   sacredWindow("pas" | "echidna" | "scylla" | "kypris" | "tartaros" | "sphigx" | "outsider",
//                { x, y, w, h, scale, flip, frame: true })
//
// Companion scale matches person() at scale 1 (100 units = middling grown human):
// Oreb stands ~26 units high perched; Babbie ~42 units high; Triskele ~44 units high.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { PALETTE, F, f, l, dot, singleHead } = require("./cast-head");
const { voidCross } = require("./cast-body");
const { group, shade, times } = K;
const { limb, strokes, glow } = P;

const { INK, GOLD, GOLD_LIGHT, GOLD_DARK, SUN, SUN_PALE, CRIMSON, SCARLET, AZURE, SEA, SEA_LIGHT, STEEL, STEEL_DARK, LEATHER, PARCHMENT, MAINFRAME, MAINFRAME_DEEP } = PALETTE;

// Winding normalization and small-shape curve stripping (matching cast.js).
const turning = (pts) => pts.reduce((s, p, i) => {
  const q = pts[(i + 1) % pts.length];
  return s + p[0] * q[1] - q[0] * p[1];
}, 0);
function crisp(part, under = 8) {
  return {
    lines: part.lines,
    structures: part.structures.map((s) => {
      const points = turning(s.points) < 0 ? s.points.slice().reverse() : s.points;
      if (!s.soft) return { ...s, points };
      const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
      if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) >= under) return { ...s, points };
      const { soft: _drop, ...rest } = s;
      return { ...rest, points };
    }),
  };
}
const put = (part, { x = 0, y = 0, scale = 1, flip = false, turn = 0 } = {}) =>
  crisp(K.place(part, x, y, { scale, flip, turn }), 7);

// ---- Oreb: Silk's night chough ----
// Large glossy black bird, bright scarlet legs, scarlet throat tuft, long sharp crimson beak,
// bright black eye (Nightside ch. 2; Lake glossary; Calde ch. 1; Exodus ch. 2).
function oreb({ pose = "perched", ...at } = {}) {
  const BLACK = "#16151c", SHEEN = "#3c3b4c", BEAK = "#b22828", RED = SCARLET;
  if (pose === "fly") {
    return put(group(
      // Far wing swept upward
      F([[-2, -11], [-12, -28], [-2, -31], [8, -22], [10, -10]], "#0e0d12"),
      // Tail fanned aft
      F([[-10, -6], [-24, -10], [-25, -4], [-22, 0], [-9, -2]], BLACK),
      // Sleek body
      F([[-12, -8], [-4, -14], [9, -15], [16, -11], [12, -3], [0, -1], [-10, -3]], BLACK),
      // Scarlet throat tuft
      f([[8, -9], [14, -10], [12, -5], [7, -6]], RED),
      // Head, crimson beak, bright eye
      F([[9, -14], [13, -19], [20, -18], [21, -13], [15, -10]], BLACK),
      F([[19, -16.5], [29, -15], [27, -12.8], [19, -12.6]], BEAK),
      dot(16.6, -15.6, 1.35, "#f2eee2"),
      dot(16.8, -15.6, 0.85, INK),
      // Tucked scarlet legs
      strokes([[[-2, -2], [-8, 3]], [[1, -2], [-5, 4]]], 1.5, RED),
      // Near broad spread wing
      F([[-6, -9], [-18, -25], [-8, -32], [2, -29], [10, -18], [6, -7]], BLACK),
      strokes([[[-4, -14], [-14, -24]], [[0, -14], [-6, -28]], [[4, -13], [2, -25]]], 1.0, SHEEN),
    ), at);
  }
  // Perched: feet at y = 0, ready to stand on Silk's or SilkHorn's shoulder or a rail.
  return put(group(
    // Bright scarlet legs & claws gripping perch
    strokes([[[-2, -7], [-3, -0.5]], [[2.4, -7], [3, -0.5]], [[-6, 0], [0, 0]], [[0.4, 0], [6.4, 0]]], 1.6, RED),
    // Long swept black tail
    F([[-7, -10], [-20, -2], [-17, 2.4], [-12, 1.4], [-4, -6]], BLACK),
    // Plump glossy black body
    F([[-10, -11], [-8, -19], [0, -24], [8, -21], [9, -13], [4, -7], [-5, -7]], BLACK),
    f([[-7, -17], [-1, -21], [4, -18], [2, -11], [-5, -11]], SHEEN),
    // Folded wing edge
    l([[-7, -15], [-2, -17], [4, -12], [-9, -6]], 1.0, "#4f4d62"),
    // Scarlet tuft at throat
    f([[4.4, -18.6], [8.8, -18], [7.6, -13.4], [3.6, -14.6]], RED),
    // Head, long sharp crimson beak, bright eye
    F([[1, -21], [2, -27.4], [9, -27.8], [11.6, -23], [8.6, -18.4], [2.4, -18.6]], BLACK),
    F([[10.2, -25.4], [20.4, -23.6], [19, -21.4], [10.4, -21.4]], BEAK),
    l([[10.8, -23.4], [19, -22.6]], 0.7, "#631212"),
    dot(7.8, -24.6, 1.45, "#f2eee2"),
    dot(8, -24.6, 0.9, INK),
  ), at);
}

// ---- Babbie: Horn / SilkHorn's domesticated hus ----
// Thick shaggy coat, stout low build, black snout, stubby forepaws, little red eyes (OBW ch. 3-5).
function babbie({ pose = "stand", ...at } = {}) {
  const FUR = "#6e4e35", DARK = "#452e1e", LIGHT = "#987252", SNOUT = "#1b1819";
  const walk = pose === "walk", sit = pose === "sit";
  if (sit) {
    return put(group(
      F(limb([[-12, -5], [-22, -4], [-26, -11], [-21, -16]], [6, 5.4, 4.4, 2]), DARK),
      F([[-16, 0], [-19, -15], [-12, -30], [2, -34], [14, -28], [16, -10], [13, 0]], FUR),
      f([[-16, 0], [-19, -15], [-12, -24], [-8, -10], [-2, 0]], DARK),
      F(limb([[8, -16], [11, -7], [13, -1]], [8, 6.6, 6]), FUR),
      F([[10, -3], [19, -2.4], [19, 0.6], [9, 0.6]], DARK),
      // Shaggy head with black snout & little red eye
      F([[0, -28], [2, -40], [11, -44], [20, -40], [27, -34], [26, -28], [18, -25], [8, -24]], FUR),
      F([[4, -40], [2, -48], [9, -43]], DARK),
      F([[12, -42], [15, -49], [18, -40]], DARK),
      F(P.ellipse(26.4, -31.8, 3.2, 2.5, 8), SNOUT),
      dot(17.6, -36.4, 1.4, "#c93028"),
      strokes([[[-10, -18], [-4, -15]], [[-8, -10], [-2, -8]], [[4, -22], [10, -20]]], 1.4, LIGHT),
    ), at);
  }
  const dx = walk ? 5 : 0;
  const legShape = (x, s, t) => F([[x - 5 + s, -16], [x + 4 + s, -16], [x + 4.4, -4], [x + 7.4, 0], [x - 4.6, 0], [x - 5.4, -5]], t);
  return put(group(
    // Curled tufted tail
    F(limb([[-26, -22], [-34, -28], [-32, -36], [-25, -37]], [6, 5.4, 4.4, 2.4]), DARK),
    // Far legs
    legShape(-16, walk ? -4 : 2, DARK),
    legShape(14, walk ? 5 : 2, DARK),
    // Thick shaggy barrel body
    F([[-28, -18], [-26, -31], [-12, -36], [8, -36], [22, -32], [25, -20], [20, -12], [4, -10], [-14, -11], [-24, -12]], FUR),
    f([[-28, -18], [-24, -12], [-14, -11], [4, -10], [20, -12], [22, -16], [4, -16], [-16, -17]], DARK),
    // Near stubby legs & forepaws
    legShape(-20, walk ? 4 : 0, FUR),
    legShape(10, walk ? -4 : 0, FUR),
    // Broad shaggy head, tufted ears, black snout, little red eye
    F([[14 + dx * 0.2, -26], [16, -38], [24, -42], [33, -38], [41, -33], [40, -27], [32, -23], [22, -21]], FUR),
    f([[22, -21], [32, -23], [39, -27], [31, -28], [22, -25]], DARK),
    F([[18, -38], [16, -46], [23, -41]], DARK),
    F([[25, -40], [28, -47], [31, -38]], DARK),
    F(P.ellipse(40.4, -30.6, 3.4, 2.6, 8), SNOUT),
    dot(31.2, -35.2, 1.45, "#c93028"),
    // Shaggy coat tufts
    strokes([[[-18, -30], [-12, -27]], [[-6, -32], [0, -29]], [[6, -31], [12, -28]], [[-14, -22], [-8, -20]], [[0, -22], [6, -20]], [[18, -28], [24, -26]]], 1.5, LIGHT),
  ), at);
}

// ---- Triskele: Severian's three-legged yellow mastiff ----
// Yellow-coated large hound missing one foreleg, stump tail (Shadow ch. 4; Citadel ch. 30-31).
function triskele({ pose = "stand", ...at } = {}) {
  const COAT = "#cfa152", DARK = "#966d2e", walk = pose === "walk";
  const legOf = (pts, t) => F(limb(pts, [8.5, 6, 4.6], { cap: true }), t);
  return put(group(
    // Stump tail (Citadel ch. 30)
    F(limb([[-26, -32], [-34, -37]], [5.4, 3.2]), DARK),
    // Far hind leg (only one foreleg — missing the other foreleg!)
    legOf([[-20, -26], [-23 + (walk ? -5 : 0), -13], [-21 + (walk ? -8 : 0), -1]], DARK),
    // Lean mastiff torso
    F([[-28, -26], [-25, -36], [-8, -37], [10, -39], [22, -36], [24, -25], [14, -20], [-2, -22], [-18, -20]], COAT),
    f([[-28, -26], [-18, -20], [-2, -22], [14, -20], [20, -23], [0, -27], [-18, -26]], DARK),
    // Near hind leg + single strong foreleg
    legOf([[-24, -25], [-26 + (walk ? 4 : 0), -13], [-24 + (walk ? 6 : 0), -1]], COAT),
    legOf([[14, -24], [15 + (walk ? 6 : 0), -12], [17 + (walk ? 8 : 0), -1]], COAT),
    // Mastiff head
    F([[16, -36], [20, -47], [29, -49], [36, -44], [43, -40], [42, -34], [34, -32], [24, -31]], COAT),
    F([[21, -46], [17, -38], [22, -35], [26, -43]], DARK),
    F(P.ellipse(42.2, -38.6, 2.2, 1.8, 8), INK),
    dot(31.4, -43.4, 1.35, INK),
  ), at);
}

// ---- Mainframe Sacred Windows & Divine Motifs ----
// Icons and portraits for the Mainframe Nine (plus the Outsider strictly outside any window).
const DEITIES = ["pas", "echidna", "scylla", "kypris", "tartaros", "sphigx", "outsider"];

function deityPortrait(god, r = 28) {
  const s = r / 28;
  switch (god) {
    case "pas":
      // Two-headed Typhon/Piaton scan in Mainframe radiance with Pas's voided cross (Lake glossary; Exodus).
      return K.place(group(
        glow(P.circle(0, -2, 26, 14), SUN_PALE),
        F([[-20, 26], [-16, 8], [16, 8], [20, 26]], "#9e7424"),
        l([[-10, 14], [10, 14]], 2.2, GOLD_LIGHT, [1, 1]),
        K.place(singleHead({ skin: PALETTE.SKIN_PALE, hair: "#6b5442", style: "lank", face: "gaunt", mouth: "grim" }, true), -11, 10, { scale: 0.72, turn: -12 }),
        K.place(singleHead({ skin: PALETTE.SKIN_FAIR, hair: "#2b221e", style: "short", face: "heavy", brow: "hard", hat: "crown", hatTint: GOLD, mouth: "grim" }, true), 6, 8, { scale: 0.88 }),
        voidCross([0, 18], GOLD_LIGHT, 0.9),
      ), 0, 0, { scale: s });

    case "echidna":
      // Mother of the gods: stern visage with hard black opal eyes framed by writhing pallid serpents (Calde ch. 3).
      return K.place(group(
        glow(P.circle(0, -2, 25, 14), "#b7d8c6"),
        // Writhing S-curved pallid serpents with viper heads wreathing her face (Calde ch. 3)
        [-1, 1].map((d) => group(
          F(limb([[d * 8, 9], [d * 17, 6], [d * 14, -2], [d * 21, -9], [d * 15, -18], [d * 19, -23]], [4.2, 3.8, 3.4, 3.2, 2.6, 1.5]), "#d9e1cf"),
          F(limb([[d * 9, 1], [d * 20, -4], [d * 17, -14], [d * 11, -22]], [3.4, 3, 2.4, 1.4]), "#bfc9b4"),
          F([[d * 17, -21], [d * 21, -25], [d * 23, -22], [d * 19, -19]], "#d9e1cf"),
          dot(d * 20.6, -23.4, 0.9, CRIMSON),
        )),
        F([[-18, 26], [-14, 10], [14, 10], [18, 26]], "#243430"),
        K.place(singleHead({ skin: ["#edf0e6", "#b6bfb2"], hair: "#202825", style: "long", face: "sharp", woman: true, eye: "#0b0a0e", brow: "hard", mouth: "grim", lips: "#6b262a" }, true), -1, 11, { scale: 0.96 }),
      ), 0, 0, { scale: s });

    case "scylla":
      // Savage Scylla: fiery sculpted flame-locks, fierce expression, silver knife & dark waves (Calde ch. 1; Lake ch. 3).
      return K.place(group(
        glow(P.circle(0, -2, 25, 14), "#f0a96e"),
        // Sculpted flame-like fiery hair locks radiating behind her head
        F([[-14, 14], [-22, 4], [-18, -4], [-24, -14], [-14, -16], [-12, -26], [-2, -22], [6, -27], [13, -18], [23, -17], [18, -6], [23, 3], [14, 14]], "#c84622"),
        F([[-22, 26], [-16, 13], [-6, 17], [4, 12], [14, 17], [22, 13], [22, 26]], "#1f4b5e"),
        K.place(singleHead({ skin: PALETTE.SKIN_PALE, hair: "#d95024", hairLight: "#f6b458", style: "waves", face: "sharp", woman: true, eye: "#235c6e", brow: "hard", mouth: "grim", lips: CRIMSON }, true), -2, 10, { scale: 0.92 }),
        // Silver sacrificial knife motif
        K.place(F(P.blade([0, 6], [0, -14], 3.2, 0.16), STEEL), 16, 12, { turn: 24 }),
      ), 0, 0, { scale: s });

    case "kypris":
      // Comely Kypris: radiant golden warmth, soft curls, gentle gaze, white dove motif (Lake ch. 2).
      return K.place(group(
        glow(P.circle(0, -2, 26, 14), "#ffe0ba"),
        F([[-18, 26], [-14, 10], [14, 10], [18, 26]], "#c66e76"),
        K.place(singleHead({ skin: PALETTE.SKIN_FAIR, hair: "#d89c46", hairLight: "#fae298", style: "curls", face: "soft", woman: true, eye: AZURE, mouth: "smile", lips: "#c64c56", hat: "diadem", hatTint: GOLD }, true), -1, 10, { scale: 0.94 }),
        // Small white dove emblem at bottom right
        F([[8, 17], [13, 12], [18, 14], [15, 19], [20, 21], [12, 22], [7, 20]], "#fbf8f0"),
      ), 0, 0, { scale: s });

    case "tartaros":
      // Blind god of darkness, tunnels, and commerce: hooded cowled visage with glowing band (Lake/Calde).
      return K.place(group(
        glow(P.circle(0, -2, 24, 12), "#6b99c4"),
        F([[-19, 26], [-16, 8], [16, 8], [19, 26]], "#242838"),
        K.place(singleHead({ skin: PALETTE.SKIN_PALE, hair: "#3a3e4d", style: "short", face: "gaunt", hat: "coif", hatTint: "#242838", blind: true, mouth: "calm" }, true), -1, 10, { scale: 0.94 }),
        l([[-10, 0], [10, 0]], 1.8, "#92c4e8", [0.8, 0.8]),
      ), 0, 0, { scale: s });

    case "sphigx":
      // Martial patroness of Trivigaunte: crested steel helm & crimson cloak (Lake/Exodus).
      return K.place(group(
        glow(P.circle(0, -2, 24, 12), "#f2c982"),
        F([[-19, 26], [-15, 10], [15, 10], [19, 26]], CRIMSON),
        K.place(singleHead({ skin: PALETTE.SKIN_FAIR, hair: "#3b2a22", style: "short", face: "sharp", woman: true, hat: "helm", hatTint: STEEL, crest: CRIMSON, trim: GOLD, mouth: "grim" }, true), -1, 11, { scale: 0.94 }),
      ), 0, 0, { scale: s });

    case "outsider":
    default:
      // The Outsider stands strictly outside Mainframe and every Sacred Window: pure golden sunburst.
      return K.place(group(
        glow(P.circle(0, 0, 26, 16), SUN_PALE),
        F(P.star(0, 0, 20, 8, 8), GOLD),
        f(P.circle(0, 0, 8.5, 12), "#fff9e0"),
      ), 0, 0, { scale: s });
  }
}

// Geometric Mainframe Sacred Window housing a deity portrait (frame: false returns portrait only).
// The Outsider always renders without a Mainframe bezel, standing transcendent outside it.
function sacredWindow(god, { x = 0, y = 0, w = 72, h = 86, scale = 1, flip = false, frame = true } = {}) {
  if (!DEITIES.includes(god)) throw Error(`Unknown deity "${god}". Choose from ${DEITIES.join(", ")}`);
  const isOutsider = god === "outsider";
  const r = Math.min(w, h) * 0.36;
  const hw = w / 2, hh = h / 2;
  const bezel = frame && !isOutsider && group(
    // Outer metallic-slate Sacred Window frame with Mainframe emerald luminescence
    F([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], "#24353c"),
    F([[-hw + 5, -hh + 5], [hw - 5, -hh + 5], [hw - 5, hh - 5], [-hw + 5, hh - 5]], MAINFRAME_DEEP),
    glow(K.box(-hw + 7, -hh + 7, w - 14, h - 14), MAINFRAME),
    // Corner brackets
    strokes([
      [[-hw + 2, -hh + 10], [-hw + 2, -hh + 2]], [[-hw + 2, -hh + 2], [-hw + 10, -hh + 2]],
      [[hw - 2, -hh + 10], [hw - 2, -hh + 2]], [[hw - 2, -hh + 2], [hw - 10, -hh + 2]],
      [[-hw + 2, hh - 10], [-hw + 2, hh - 2]], [[-hw + 2, hh - 2], [-hw + 10, hh - 2]],
      [[hw - 2, hh - 10], [hw - 2, hh - 2]], [[hw - 2, hh - 2], [hw - 10, hh - 2]],
    ], 1.5, GOLD),
    // Subtle scanline bar across bottom of window
    l([[-hw + 8, hh - 8], [hw - 8, hh - 8]], 1.2, MAINFRAME, [1, 1]),
  );
  return put(group(bezel, deityPortrait(god, r)), { x, y, scale, flip });
}

module.exports = { oreb, babbie, triskele, sacredWindow, deityPortrait, DEITIES, crisp };
