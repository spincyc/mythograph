// Heads, faces, hair, headgear, and palette for Gene Wolfe's Solar Cycle cast.
//
// Three-quarter view: 0, 0 is the chin/neck root, crown sits near -20, face looks right.
// Built on tools/kit/shapes.js and tools/kit/paths.js for standard-3 plates so every head
// holds strong value contrast across parchment, relief, and ink styles.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, shade, times } = K;
const { pen, facet, soft, glow, limb, strokes } = P;

const PALETTE = {
  INK: "#171311",
  FULIGIN: "#121118",      // darker than black; edged with cool slate so silhouettes read on dark grounds
  FULIGIN_HI: "#2d2c38",
  GOLD: "#dfb144",
  GOLD_LIGHT: "#f8e296",
  GOLD_DARK: "#8f651f",
  SUN: "#f4c44e",
  SUN_PALE: "#fff2be",
  CRIMSON: "#a82d2e",
  SCARLET: "#c9382e",
  AZURE: "#3f6a99",
  SEA: "#4c8e7f",
  SEA_LIGHT: "#8ec6b6",
  STEEL: "#b8c2c8",
  STEEL_DARK: "#5d6770",
  BRASS: "#d4a546",
  LEATHER: "#5e3e27",
  PARCHMENT: "#f4ebd6",
  MAINFRAME: "#56b89a",
  MAINFRAME_DEEP: "#13262c",
  PLASMA: "#8fdcf2",
  SKIN_PALE: ["#f3e3d3", "#c8b2a2"],
  SKIN_FAIR: ["#ebc8a6", "#bf9572"],
  SKIN_TAN: ["#cfa074", "#9e704c"],
  SKIN_WEATHER: ["#b9855a", "#865a3a"],
  SKIN_GREEN: ["#c9d4b8", "#92a080"],
  SKIN_CHEM: ["#e6eaec", "#adb8be"],
  SKIN_GHOST: ["#e7eeef", "#b4c3c8"],
  SKIN_SEA: ["#eff5f2", "#bad0ca"],
  SKIN_RUDDY: ["#d89778", "#a4664d"],
};

const { INK, FULIGIN, FULIGIN_HI, GOLD, GOLD_LIGHT, GOLD_DARK, SUN_PALE, CRIMSON, STEEL, STEEL_DARK, PARCHMENT } = PALETTE;

// F: ink-outlined soft plane (interior3 in standard 3); f: unlined soft plane; l: tapered pen stroke.
const F = (pts, tint) => soft(pts, tint);
const f = (pts, tint) => facet(pts, tint);
const l = (pts, w = 1, tint = INK, press = [0.35, 0.25]) => pen(pts, w, { tint, press });
const dot = (x, y, r, tint = INK, ry = r) => f(P.ellipse(x, y, r, ry, 8), tint);

// Jaw & lower-face contours.
const FACES = {
  plain: [[7.6, -5], [5.4, -0.9], [2.6, 0.4], [-1.6, -1], [-5, -5]],
  gaunt: [[7.4, -5.2], [5.6, -1.2], [3.2, 1.4], [-0.4, 0.2], [-4.6, -5.2]], // Severian's hollow cheeks and high cheekbones
  soft: [[7.2, -4.8], [5, -1.2], [2.6, -0.2], [-1.2, -1.4], [-5, -5.4]],
  sharp: [[7.1, -5], [4.5, 0.5], [3, 2], [0.6, 0.5], [-4.4, -5.2]],        // Agia, Seawrack, Talos, Thecla
  long: [[7.2, -4.6], [5.4, 1.2], [2.8, 2.8], [-0.6, 1.4], [-4.6, -4.6]],  // Remora, Quetzal
  heavy: [[9, -5], [8.2, 0.8], [3.8, 2.6], [-2, 1.4], [-6, -4.4]],        // Blood, Auk, Baldanders, Pig
  oval: [[7.4, -5.2], [5.6, -0.8], [2.6, 0.8], [-1.6, -0.6], [-5.2, -5.2]], // Maytera Marble's smooth chem oval
};

// Hair contours (front cap + optional back mass sweeping cleanly behind neck and shoulders).
const HAIR = {
  short: { front: [[-6.4, -6], [-8.4, -12.6], [-5.6, -19.8], [1, -22.4], [7.4, -20.2], [9.4, -14.4], [8.6, -10.8], [6.8, -14.4], [2.8, -16], [-1.6, -15], [-4.2, -11.4], [-4.8, -7]] },
  lank: {
    front: [[-5.6, -7.8], [-8.6, -13], [-5.8, -20], [1, -22.6], [7.6, -20.4], [9.8, -13.8], [8.8, -9.2], [7.2, -14], [2.6, -16.4], [-2.2, -14.2]],
    back: [[-10.2, 6], [-10.8, -6], [-9.4, -15.4], [-5.8, -20.8], [1, -22.8], [7.8, -20.4], [10.4, -13], [10, -4], [7.6, 5], [3, 1], [-4.4, 2], [-7.4, 11]],
  },
  long: {
    front: [[-5.6, -8], [-8.6, -13], [-5.8, -20], [1, -22.8], [7.6, -20.4], [10, -13.6], [9, -8.8], [7.4, -14], [2.4, -17.4], [-2.4, -14.4]],
    back: [[-12.4, 9], [-11.4, -4], [-9.6, -15.2], [-5.8, -20.8], [1, -23], [7.8, -20.6], [10.6, -13], [10.6, -4], [11.6, 9], [8.6, 17], [4.6, 8], [1.6, 2], [-4.6, 3], [-8.4, 18]],
  },
  curls: {
    front: [[-6, -7.4], [-9, -13], [-6.2, -20.2], [1, -23], [8, -20.4], [10.2, -13.6], [9.2, -9], [7.4, -14.4], [2.4, -17], [-2.4, -14.4]],
    back: [[-12.2, 6], [-10.6, 0], [-11.8, -7], [-10.2, -14.8], [-6.2, -21], [1, -23.2], [8.2, -20.6], [11, -13], [11.6, -4], [10.2, 3], [11.2, 11], [7.4, 15], [4.2, 6], [-4.6, 4], [-7.4, 14], [-11.4, 11]],
  },
  waves: {
    front: [[-5.6, -8], [-8.8, -13], [-6, -20.2], [1, -23], [7.8, -20.6], [10.2, -13.4], [9.2, -8.6], [7.2, -14.4], [2.2, -17.6], [-2.6, -14.2]],
    back: [[-13.4, 10], [-11.2, -3], [-10, -14.8], [-6, -21], [1, -23.2], [8, -20.8], [11, -13], [11, -2], [12.8, 12], [9.2, 21], [5.4, 10], [2, 2], [-4.8, 3], [-8.8, 21]],
  },
  bun: {
    front: [[-5.4, -8.6], [-8.4, -13], [-5.8, -19.8], [1, -22.6], [7.4, -20.4], [9.6, -14], [8.4, -11], [6.6, -15.6], [2, -17.8], [-2.6, -14.6]],
    back: [[-7, -9], [-13.6, -10.6], [-13.4, -17.2], [-7.2, -19]],
  },
  tufted: { // Silk's disheveled yellow hair (Nightside ch. 1)
    front: [[-6, -6.6], [-9.2, -12.6], [-6.4, -20.2], [-2.6, -22.6], [1.4, -24.2], [5.4, -22.4], [8.8, -20.2], [10.2, -14], [8.8, -9.8], [6.8, -14.4], [4.2, -13.6], [1.6, -15.6], [-1.6, -13.8], [-4.2, -11.4]],
    back: [[-9.6, -3], [-10.4, -10], [-9, -16.6], [0, -23], [8.6, -19], [10.2, -11], [9.6, -4], [4, -2], [-5, -2]],
  },
  brisk: { // Dr. Talos's lively fiery swept red hair (Shadow ch. 15)
    front: [[-6.2, -6.2], [-9.6, -13], [-8.4, -18.6], [-5.6, -22.4], [-1.6, -21.2], [1.2, -25.4], [5.4, -22.4], [9.4, -22.2], [10.4, -14.2], [8.8, -10], [6.8, -15], [3.6, -14.2], [1.4, -16.6], [-2, -14.6], [-4.6, -11]],
  },
  shaggy: {
    front: [[-6.4, -6], [-9.4, -12], [-7, -20], [-2, -22.6], [3, -22.4], [8.4, -20], [10.4, -13.4], [9, -9], [7, -13.6], [3.6, -13.2], [0.6, -15], [-3, -12.6], [-4.8, -9]],
    back: [[-10.4, -1], [-11, -9], [-9.6, -16], [0, -22.6], [9, -19], [11, -10], [10.6, 0], [6, 3], [-6, 3]],
  },
  balding: { // Blood, Palaemon
    front: [[-5.6, -6], [-8.4, -10.8], [-7.4, -16.2], [-4.6, -15.6], [-4.6, -10], [-4.4, -7]],
    back: [[-8.6, -3], [-9.4, -10], [-7.6, -16.4], [7.6, -16.4], [9.6, -10], [9, -3], [5, -2], [-5, -2]],
  },
  straggling: {
    front: [[-5.8, -7.2], [-8.6, -12.8], [-5.8, -19.8], [1, -22.4], [7.4, -20], [9.6, -13.6], [8.6, -9.4], [6.8, -14.2], [2.6, -15.6], [-1.8, -14]],
    back: [[-10.2, 6], [-10.2, -5], [-9.4, -14.6], [-5.8, -20.4], [1, -22.6], [7.6, -20.2], [10.2, -13], [10, -2], [8.2, 7], [4, 2], [-4.4, 2], [-7.6, 9]],
  },
  bald: {}, // Quetzal (Calde ch. 1), Baldanders
};

// Headgear & masks.
const HATS = {
  // Fuligin velvet mask sculpted over brow & cheekbones with almond eye-slits (Shadow ch. 3).
  mask: (t = FULIGIN) => group(
    F([[-6.8, -11.4], [-5.4, -16.2], [1.4, -17.6], [8.2, -14.4], [8.6, -9.2], [6.4, -6.2], [3.6, -7.4], [0.4, -6.4], [-4.4, -7.4]], t),
    f([[-0.4, -10.6], [1.2, -11.6], [2.8, -10.6], [1.1, -9.6]], PARCHMENT),
    dot(1.2, -10.6, 0.65, INK),
    f([[4.6, -10.5], [6, -11.4], [7.3, -10.5], [5.9, -9.6]], PARCHMENT),
    dot(6.0, -10.5, 0.6, INK),
    l([[-6.2, -12.8], [1.4, -16.6], [7.8, -13.6]], 0.9, FULIGIN_HI),
  ),
  // Sibyl's coif and dark veil framing the face (Nightside ch. 1, Exodus ch. 1).
  coif: (t = "#1f1d24", k = {}) => group(
    F([[-9.8, 3], [-10.8, -9], [-8, -19.6], [1, -23.4], [8.8, -19.8], [11.2, -9.4], [10.8, 3], [7.6, 5], [8.4, -9.6], [6, -15.6], [1, -17.2], [-3.8, -14.6], [-5.6, -8], [-4.4, 3]], t),
    l([[-5.2, -14], [1, -17.6], [6.6, -15]], 1.4, k.coifRim || "#d8d1c2", [0.9, 0.9]),
  ),
  // Practical linen kerchief (Nettle).
  kerchief: (t = "#e4d8bd") => group(
    F([[-9.6, -1], [-10.4, -10], [-7.8, -19.4], [1, -23], [8.4, -19.6], [11, -10], [10.4, -1], [7.8, 1], [8.4, -10], [6, -15.4], [1, -17], [-3.8, -14.6], [-5.4, -8], [-4, 1]], t),
    l([[-8, -14.4], [1, -17.4], [8.4, -14.8]], 0.9, shade(t, 0.72)),
  ),
  // Pulled-down sailor cap (Hethor Shadow ch. 35, Auk leather cap).
  cap: (t = "#463a30") => group(
    F([[-9, -12.6], [-8, -19.6], [0.8, -23], [8.4, -19.4], [10, -13], [12.4, -11.4], [11.6, -9.8], [1, -12.4], [-8.4, -11.2]], t),
    l([[-8.4, -12.4], [1, -13.6], [9.6, -12.6]], 1.2, shade(t, 0.65)),
  ),
  // Imperial / Autarchic gold circlet or sun crown.
  crown: (t = GOLD) => group(
    F([[-8.2, -15], [-9.2, -23], [-5, -19.4], [-2.6, -25.4], [0.8, -20.2], [3.6, -25.8], [6, -19.8], [9.4, -23.6], [9.2, -15.4], [1, -17.2]], t),
    l([[-7.6, -16.6], [1, -18.6], [8.8, -16.8]], 1, GOLD_DARK),
  ),
  // Slender gold diadem (Valeria Autarch, Agia's wide hat).
  diadem: (t = GOLD) => group(
    F([[-8, -15.4], [-8, -18], [1, -21], [9, -18.2], [9, -15.6], [1, -17.6]], t),
    dot(1, -19.4, 1.2, SUN_PALE),
  ),
  // Sun-ray diadem (Apu-Punchau, Urth).
  suncrown: (t = GOLD) => group(
    glow(P.circle(1, -15, 19, 12), SUN_PALE),
    F([[-8.4, -15.2], [-11, -23], [-5.4, -19], [-4, -27], [-0.4, -20.4], [1.4, -29], [3.6, -20.4], [7.2, -27], [7.6, -19], [12.4, -22.6], [9.4, -15.4], [1, -17.6]], t),
  ),
  // Steel battle helm (General Mint, Baldanders armored).
  helm: (t = STEEL, k) => group(
    k.crest && F([[-2, -22], [-8, -32], [-16, -32], [-12, -24], [-4, -20]], k.crest),
    F([[-9.2, -1.6], [-9.6, -14], [-6.2, -21.8], [1, -24.8], [8, -21.6], [10.6, -14], [10.2, -10.8], [3, -12.4], [-4.4, -10.6], [-5.4, -1.4]], t),
    f([[-9.2, -1.6], [-9.6, -14], [-6.2, -21.8], [-3.4, -14], [-4.2, -1.4]], shade(t, 0.7)),
    l([[1, -24.4], [1.8, -13]], 1.4, k.trim || STEEL_DARK, [1, 1]),
  ),
  // Wide-brimmed plumed hat (Agia, Shadow ch. 18).
  brim: (t = "#38242e") => group(
    F([[-17, -12], [-8.8, -15], [-6.2, -21.4], [1, -23.6], [7.6, -21], [9.8, -15.4], [17.4, -13.6], [18, -11.8], [8, -12.4], [-2, -11.6], [-13, -9.6]], t),
    l([[-8, -15], [1, -14.2], [9, -15.6]], 1.3, GOLD),
  ),
  // Hierodule hooded cowl + opaque gold/dark face mask (Sword ch. 33-34).
  hierodule: (t = "#25314d", k = {}) => group(
    F([[-10.4, 4], [-11, -11], [-7.6, -21.4], [1, -24.6], [9.2, -21], [11.6, -10], [10.8, 4], [7.4, 6], [8.2, -10.4], [5.8, -16.8], [1, -18.2], [-4, -15.8], [-5.8, -9], [-4.6, 5]], t),
    F([[-4.6, -9.6], [-4, -15.4], [1, -17.6], [6, -15.6], [7.6, -10], [6.6, -3.4], [2.4, -0.4], [-2.2, -2.4]], k.maskTint || GOLD),
    l([[-1, -10.8], [1.8, -10.6]], 1.2, INK),
    l([[4.4, -10.6], [6.8, -10.8]], 1.2, INK),
  ),
  // Pig's dirty eye-rag bound around his blind sockets (Return to the Whorl ch. 4).
  eyerag: (t = "#b6aa92") => group(
    F([[-7.2, -12.4], [8.8, -12.8], [9, -8.4], [-7, -8]], t),
    l([[-6.8, -10.6], [8.6, -10.8]], 0.8, shade(t, 0.72)),
    F([[-7, -11], [-12, -9], [-13, -5], [-9.4, -6], [-6.8, -8.4]], shade(t, 0.82)),
  ),
};

function beardOf(k) {
  if (!k.beard) return null;
  const L = k.beardLong ?? 1.1, t = k.beard;
  return group(
    F([[-5.6, -8], [-5.2, -1.2], [-3.4, 4.4 * L], [2.6, 7.2 * L], [6, 4.8 * L], [8.4, -0.6], [8.6, -6.2], [6.6, -5.2], [3.4, -6], [0.4, -5], [-2.6, -4.6], [-4, -7.8]], t),
    l([[1.2, -3.4], [3.4, -2.8], [5.8, -3.6]], 1, shade(t, 0.62)),
    l([[0.2, 0.4], [0.8, 3.8 * L]], 0.85, shade(t, 0.68)),
    l([[4.4, 0], [3.8, 3.4 * L]], 0.85, shade(t, 0.68)),
  );
}

function eyes(k, fine) {
  if (k.hat === "eyerag" || k.hat === "hierodule") return null;
  const iris = k.eye || "#2b2019", y = -10.4;
  if (!fine) return group(dot(0.9, y, 1.1, k.glowEye || INK, 1.3), dot(5.9, y, 1.0, k.glowEye || INK, 1.25));
  const one = (x, w, blind, cyborg) => group(
    f([[x - w, y + 0.2], [x - w * 0.2, y - 1.5], [x + w, y - 0.2], [x + w * 0.1, y + 1.1]], k.glowEye || (cyborg ? "#a9d9eb" : blind ? "#e6e2d6" : "#fcf7ea")),
    !blind && dot(x + 0.2, y - 0.1, 1.1, cyborg ? "#235c7a" : k.glowEye ? shade(k.glowEye, 0.5) : iris),
    l([[x - w - 0.3, y + 0.2], [x - 0.1, y - 1.6], [x + w + 0.3, y - 0.1]], 0.9),
  );
  return group(one(0.8, 2.0, k.blind, false), one(5.8, 1.7, k.blind, k.cyborg));
}

function singleHead(k, fine) {
  if (k.hat === "hierodule") return HATS.hierodule(k.hatTint, k);
  const [skin, cast] = k.skin;
  const hair = HAIR[k.style] || HAIR.short;
  const jaw = FACES[k.face || "plain"] || FACES.plain;
  const face = [[-6.4, -10.5], [-5.6, -16], [0.4, -20], [6, -18.4], [8.4, -13.6], [8.3, -9.6], ...jaw];
  const under = [[-6.4, -10.5], ...jaw.slice(2).reverse(), [0.2, -3.4], [-3, -8.6], [-3.8, -15], [-5.6, -16]];
  const lipTint = k.lips || shade(cast, 0.52);
  const browTint = k.browTint || (k.style === "bald" ? shade(cast, 0.65) : shade(k.hair || INK, 0.72));
  const browW = k.woman ? 0.8 : 1.25;
  const nose = k.nose === "long"
    ? l([[3.8, -11.4], [6.2, -6], [3.4, -5.3]], 0.9)
    : k.nose === "broad"
      ? l([[3.6, -10.8], [5.8, -6.6], [2.4, -6]], 0.95)
      : l([[3.8, -10.8], [5.2, -6.8], [3.2, -6.1]], 0.8);
  const mouth = k.beard ? null
    : k.goldTeeth ? group(f([[1.2, -4.4], [5.8, -4.4], [5.2, -2.5], [1.8, -2.5]], GOLD_LIGHT), l([[1.2, -4.2], [3.4, -3.1], [5.8, -4.3]], 0.9, INK))
    : k.gapTeeth ? group(f([[1.2, -4.4], [5.8, -4.4], [5.2, -2.4], [1.8, -2.4]], PARCHMENT), dot(3.5, -3.5, 0.8, "#3a1a18"), l([[1.2, -4.2], [5.8, -4.2]], 0.9, INK))
    : k.mouth === "smile" ? l([[0.9, -4], [3.4, -2.6], [6, -4.1]], 1.05, lipTint)
    : k.mouth === "grim" ? l([[1.1, -2.9], [3.4, -3.6], [5.8, -3]], 1.15, lipTint)
    : k.woman ? f([[1.5, -3.5], [2.6, -4.2], [3.4, -3.8], [4.2, -4.3], [5.4, -3.7], [3.5, -2.4]], lipTint)
    : l([[1.3, -3.4], [3.4, -3], [5.5, -3.6]], 0.95, lipTint);

  const coveredHair = ["coif", "kerchief", "helm"].includes(k.hat);
  return group(
    k.halo && glow(P.circle(1, -11, 20, 14), k.halo),
    k.aura && glow(P.circle(1, -10, 17, 12), k.aura),
    hair.back && !coveredHair && F(hair.back, shade(k.hair, 0.82)),
    // Sea-green tint locks in Seawrack's pale golden hair (On Blue's Waters ch. 6).
    k.seaHair && l([[-9.4, -6], [-11, 6], [-8.8, 16]], 1.8, PALETTE.SEA),
    (!hair.back || coveredHair) && k.hat !== "coif" && k.hat !== "kerchief" && F(P.ellipse(-6.4, -9.2, k.bigEars ? 2.8 : 1.9, k.bigEars ? 3.8 : 2.8, 8), skin),
    F(face, skin),
    f(under, cast),
    // Hollow cheek contour for gaunt Severian / Quetzal / Remora.
    k.face === "gaunt" && l([[-1.8, -7.8], [-0.4, -4.8], [1.4, -3.8]], 0.75, shade(cast, 0.72)),
    // Smooth silver metallic gleam for chem Maytera Marble (Nightside ch. 1, OBW ch. 3).
    k.chem && l([[-1.6, -15.6], [2.6, -16.8], [5.6, -14.2]], 1.3, "#ffffff"),
    // Metallic cheek plate & weld on cyborg Jonas (Claw ch. 1-2).
    k.cyborg && group(f([[3.2, -13.6], [7.8, -12.6], [7.6, -6.2], [4.2, -4.2], [2.8, -7.8]], STEEL), l([[3.2, -13.6], [2.8, -7.8], [4.2, -4.2]], 0.85, STEEL_DARK)),
    eyes(k, fine),
    k.hat !== "eyerag" && group(
      l(k.brow === "hard" ? [[-1.8, -13.4], [1, -13.4], [2.9, -12]] : [[-1.6, -12.8], [0.6, -14.1], [2.8, -13.3]], browW, browTint),
      l(k.brow === "hard" ? [[4.6, -12], [6.2, -13.3], [7.8, -13.3]] : [[4.6, -13.3], [6.4, -13.9], [7.8, -12.8]], browW * 0.9, browTint),
    ),
    nose,
    mouth,
    // Healed scar line (weathered skin tone, zero gore per draw-brief.md).
    k.scar && l([[-2.6, -12.6], [-0.2, -7.6], [-1.0, -4.2]], 0.9, shade(cast, 0.68)),
    k.old && group(l([[-2.2, -7.8], [-1.8, -5.2]], 0.65, shade(cast, 0.7)), l([[7.1, -7.8], [6.8, -5.6]], 0.6, shade(cast, 0.7))),
    beardOf(k),
    hair.front && !coveredHair && F(hair.front, k.hair),
    hair.front && !coveredHair && k.style !== "balding" && l([[-5.2, -17], [0.4, -20.2], [5.4, -18.6]], 0.95, k.hairLight || shade(k.hair, 1.32)),
    k.hat && HATS[k.hat] && HATS[k.hat](k.hatTint, k),
    k.flower && dot(-5.8, -13.6, 2.3, "#7885c7", 1.9), // Dorcas's water hyacinth (Shadow ch. 24)
  );
}

// Typhon bears his own commanding head beside Piaton's drooping head on his left shoulder (Sword ch. 25).
function head(k, fine) {
  if (!k.twoHeads) return singleHead(k, fine);
  const piaton = {
    skin: k.piatonSkin || PALETTE.SKIN_PALE,
    hair: "#5a4636",
    style: "lank",
    face: "gaunt",
    mouth: "grim",
    brow: "plain",
    eye: "#5a636b",
  };
  return group(
    K.place(singleHead(piaton, fine), -9.6, 3.8, { scale: 0.86, turn: -14 }),
    K.place(singleHead({ ...k, twoHeads: false }, fine), 3.6, -1.2, { scale: 1.02 }),
  );
}

module.exports = { PALETTE, F, f, l, dot, HATS, head, singleHead };
