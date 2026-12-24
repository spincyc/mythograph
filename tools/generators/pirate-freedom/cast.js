// The people of Pirate Freedom, for every sheet of the set.
//
//   person("novia", { state: "boy", pose: "walk", x: 300, y: 560, scale: 0.8, flip: true })
//   roundel("burt", { x: 700, y: 120, r: 34, ground: "#8db3ae" })    head and shoulders in a disc
//   spots("chris", { ...the same options })    { hand, far, eye, crown, belt } as points of the sheet
//
// A grown person stands about 100 units high at scale 1, with the ground at y, and looks right;
// flip turns them round. pose is "stand" (each in their own way), "walk", "sit" (on something
// `seat` units high), "kneel" or "reach", or an object like those in POSES. to: [x, y] takes the
// near hand to a point of the sheet, and as near to it as the arm goes. hold: a part drawn about
// 0, 0 that lies in the near hand. tilt turns the head (degrees, down is positive). Below scale 1
// the outlines lose what nobody can see there; fine: true or false decides it by hand.
//
// STATES says who changes in the book. The first state of each is the one you get without asking.
// A page number stands beside each trait that the book gives. Colours of cloth without a page are
// ours, and so is every plain shirt. Chris wears the red of the set in every state, and nobody
// else wears it. Chris and Ignacio have one face, thirty years apart (p. 311), and that is all
// the cast says about it. The cut on Michet's cheek is on the right one, so it shows when he looks right.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times, dist, shade } = K;
const { facet, pen, limb, strokes, lerp } = P;

const RED = "#cf4a2c", LINE = "#17110f", STEEL = "#cfd8dc", BRASS = "#e0b04a", IRON = "#7f8488", LEATHER = "#5a3a25";
const FAIR = ["#dba67a", "#b07c54"], TAN = ["#cf9566", "#a06b45"], DARK = ["#75492f", "#53321f"], BLACK = ["#54352a", "#38221b"], COPPER = ["#a8683f", "#7d4a2c"];

// skin and hair, how broad they are at the shoulder, waist and hip, how tall (s, 1 is middling),
// and what they wear. top and legs are [light, shadow].
const LOOKS = {
  // Tall (p. 39), dark with black hair (p. 75), a crooked nose (p. 36) and later a beat-up face (p. 226).
  chris: { s: 1.08, w: [19, 13, 12.6], skin: TAN, hair: "#17110f", nose: "crooked", style: "tail", first: "sailor", states: {
    // The T-shirt and jeans of his summers at home, much too small, and a little bag (p. 21). Sandals (p. 44).
    boy: { stands: "strap", s: 1.03, w: [16.4, 11.4, 11.4], style: "cropped", wear: "tee", top: [RED, "#97301c"], legs: ["#4f6f9a", "#354d70"], cut: "jeans", feet: "sandals", bag: true },
    // Barefoot, in shirt and pants from the slop chest (p. 78). The canvas pants are too big (p. 28).
    sailor: { stands: "hip", wear: "shirt", top: [RED, "#97301c"], legs: ["#dccba4", "#ab9871"], cut: "slops", feet: "bare", belt: "#8d7a55", rolled: true },
    // The long sword with the silver hilt and the boots, both from a Spanish captain (p. 115), and pistols in a sling (p. 121).
    captain: { stands: "hilt", wear: "shirt", top: [RED, "#97301c"], legs: ["#4a4048", "#2e272d"], cut: "breeches", feet: "boots", belt: LEATHER, sword: true, sling: true, worn: true },
    // A priest in a parish today (pp. 108-109), "that tall priest with the beat-up face" (p. 226). The stole is ours.
    priest: { stands: "strap", wear: "suit", style: "greying", top: ["#2b2830", "#17151b"], legs: ["#2b2830", "#17151b"], cut: "long", feet: "shoes", stole: RED, worn: true },
  } },
  // Small, slender (p. 176), with one thick black braid that does not quite reach her waist (p. 102).
  novia: { s: 0.9, w: [14.4, 10.2, 13], skin: FAIR, hair: "#17120f", nose: "fine", style: "braid", lips: "#a8402f", woman: true, first: "woman", states: {
    // White canvas pants, a loose blue shirt (p. 182) and a cap (p. 102): the boy who only whispers.
    boy: { stands: "hanging", wear: "shirt", w: [15.4, 12.4, 12], cap: "#8a6a48", top: ["#4f86b4", "#345f86"], legs: ["#ece2c8", "#b9ab88"], cut: "slops", feet: "bare", belt: "#8d7a55" },
    // A calico gown of her own making (pp. 113, 162), two little brass pistols (p. 116) and a big folding knife (p. 171).
    woman: { stands: "pistols", wear: "gown", top: ["#3f7dab", "#285878"], calico: "#cfe2ea", feet: "shoes", belt: LEATHER, brass: true },
    // Married at Veracruz, a couple of months before the birth (p. 310), in good clothes with big, full skirts (pp. 308-309).
    wedding: { stands: "belly", wear: "gown", w: [15, 13.6, 16], top: ["#34709d", "#214c6b"], lace: "#f3ead6", feet: "shoes", child: true },
  } },
  // Tall, thin, a beat-up face, and he cannot stop smiling (p. 310). Older than Chris and very like him (p. 311).
  ignacio: { stands: "strap", s: 1.08, w: [16.4, 11, 11], skin: ["#c98f63", "#9a6844"], hair: "#8c847b", nose: "crooked", style: "greying", worn: true, old: true, smile: true, first: "brother", states: {
    // A lay brother, who hoes, prunes and herds the pigs (p. 310). The cut of the habit is ours; the hood lies back.
    brother: { wear: "habit", top: ["#8f7355", "#64503a"], over: "#574433", feet: "sandals" },
    // He came to Veracruz as a sailor and left his ship there (p. 311). The short jacket is ours.
    sailor: { wear: "jacket", top: ["#4d5c63", "#333e44"], under: "#e4d8ba", legs: ["#b9a57c", "#8a7855"], cut: "slops", feet: "bare", belt: "#8d7a55" },
  } },
  // Round face, long blond mustache (p. 53). The blue coat with brass buttons, never buttoned (p. 78); the wide belt, two big guns, his thumbs in it (p. 56). A good deal shorter than Chris (p. 39).
  burt: { stands: "thumbs", s: 0.98, w: [19.4, 15.4, 14.4], skin: ["#e0ab84", "#b67f5b"], hair: "#d8b159", nose: "snub", round: true, style: "tail", mustache: "#e6c26a", wear: "coat", top: ["#2f62a6", "#1e4273"], under: "#f0e6cd", legs: ["#d3c096", "#a08e69"], cut: "hose", hose: "#efe7d2", feet: "shoes", belt: LEATHER, guns: true, green: true },
  // Not beefy, a hammer in his belt, and on his right cheek a cross of dried blood (pp. 129, 132).
  michet: { stands: "hip", s: 0.98, w: [16.4, 11.6, 11.6], skin: ["#dcae84", "#ad7f59"], hair: "#33241b", nose: "sharp", style: "shaggy", first: "cut", wear: "shirt", top: ["#a7a287", "#787459"], legs: ["#5d4a39", "#413327"], cut: "breeches", feet: "bare", belt: "#3b2a1e", hammer: true, rolled: true, states: { cut: { cross: true }, before: {} } },
  // The book gives him hard dealings and no looks. (The hunter of that name has a big nose and a mean face, p. 88; nobody finds out whether they are one man.)
  lesage: { stands: "fists", s: 1, w: [18.6, 13.6, 13], skin: TAN, hair: "#1f1815", nose: "plain", style: "tail", brow: "hard", wear: "waistcoat", top: ["#5d4a80", "#40335a"], under: "#d8ccb0", legs: ["#3d3942", "#29262d"], cut: "breeches", feet: "bare", belt: "#211a16", stubble: true },
  // When he grins he looks like a hungry shark (p. 226).
  rombeau: { stands: "open", s: 1.01, w: [18, 12.6, 12.6], skin: ["#d9a477", "#ab7750"], hair: "#54402c", nose: "sharp", style: "tail", teeth: true, wear: "waistcoat", top: ["#2f7d6d", "#1f574c"], under: "#efe5cb", legs: ["#8c7450", "#655236"], cut: "breeches", feet: "bare", belt: LEATHER },
  // Big, and nothing like handsome (p. 221). He pulls at his nose (p. 220) or rubs his jaw.
  bouton: { stands: "jaw", s: 1.03, w: [24, 20, 17.6], skin: ["#d39a72", "#a56c4a"], hair: "#3a2a20", nose: "lump", round: true, style: "cloth", cloth: "#4a6f9c", stubble: true, wear: "shirt", stripes: "#6d8cab", top: ["#ece2ca", "#b9ac8c"], legs: ["#4c4a55", "#34323b"], cut: "breeches", feet: "bare", belt: "#3b2a1e", rolled: true },
  // Slim and black (p. 114). She had clothes by then and some junk jewelry (p. 75).
  azuka: { stands: "hip", s: 0.94, w: [14.2, 10, 13], skin: BLACK, hair: "#0f0b0b", nose: "broad", style: "knot", lips: "#7c2f2b", woman: true, first: "aboard", states: {
    aboard: { wear: "gown", top: ["#dba63a", "#a87622"], short: true, beads: "#e8604a", feet: "bare", belt: "#8b3f2a" },
    // At Vanderhorst's: a bandana over her hair, a faded housedress and an apron (p. 114).
    kitchen: { wear: "gown", top: ["#a9a88f", "#7d7c66"], short: true, style: "bandana", cloth: "#e9dfc4", apron: "#ece4cd", feet: "bare" },
  } },
  // Average size, and life has been rough on him (p. 121).
  willy: { stands: "hanging", s: 0.98, w: [16.6, 11.6, 11.6], skin: DARK, hair: "#120d0c", nose: "broad", style: "close", wear: "shirt", torn: true, top: ["#e6dcc2", "#b1a482"], legs: ["#8f8468", "#665d48"], cut: "breeches", feet: "bare", belt: "#8d7a55", stubble: true },
  // He never stops talking (pp. 190, 273). The smaller of the pair with Big Ned.
  mahu: { stands: "talk", s: 0.93, w: [15.6, 11.4, 11.4], skin: DARK, hair: "#120d0c", nose: "broad", style: "close", talks: true, first: "sailor", states: {
    sailor: { wear: "vest", top: ["#c98a3c", "#955f25"], legs: ["#dccba4", "#ab9871"], cut: "breeches", feet: "bare", belt: "#7a4a2a" },
    // "Manuel", a paid servant with a short musket and a fancy machete (p. 309).
    manuel: { wear: "waistcoat", top: ["#b07a35", "#7f5522"], under: "#ece2ca", legs: ["#5a5148", "#3f3831"], cut: "breeches", feet: "shoes", belt: "#7a4a2a", musket: true, machete: true },
  } },
  // Big and strong, a face as if he meant to kill somebody (p. 68); a cutlass, pistols in his belt and a rag round his head (p. 245).
  bigned: { stands: "crossed", s: 1.13, w: [25, 18, 16.6], skin: BLACK, hair: "#0f0b0b", nose: "broad", style: "cloth", cloth: "#e3d9be", brow: "hard", wear: "vest", top: ["#7d8a5e", "#59643f"], legs: ["#a08a62", "#756343"], cut: "breeches", feet: "bare", belt: "#3b2a1e", pistols: true, cutlass: true },
  // He bows well even in chains (p. 153). Coat, lace and beard are ours.
  donjose: { stands: "open", s: 1, w: [17.4, 13, 13], skin: ["#dcb28c", "#ad8462"], hair: "#241d1b", nose: "long", style: "long", neat: true, first: "owner", wear: "coat", top: ["#7387a0", "#4c5c74"], trim: "#d9c07a", under: "#efeee6", legs: ["#4c5c74", "#36435a"], cut: "hose", hose: "#e4e6e2", feet: "shoes", states: { owner: {}, chained: { stands: "irons", chained: true } } },
  // Tall, handsome, very strong (p. 161), and rich (p. 221).
  jaime: { stands: "hanging", s: 1.09, w: [22, 14.6, 14], skin: ["#d39d70", "#a4724b"], hair: "#241a15", nose: "straight", style: "tail", wear: "coat", top: ["#4b5a45", "#323d2e"], trim: "#d9c07a", under: "#f0e8d2", legs: ["#33352f", "#22241f"], cut: "breeches", feet: "boots" },

  // ── The rest of the ships' company ──
  // Middling and husky, and he pulls his cap to the captain (p. 67).
  redjack: { stands: "cap", s: 0.98, w: [20.4, 16, 14.6], skin: ["#dfa580", "#b37652"], hair: "#a34f26", nose: "snub", style: "shaggy", cap: "#4c5a49", whiskers: true, wear: "shirt", top: ["#c9b27c", "#968150"], legs: ["#5a5463", "#403b47"], cut: "breeches", feet: "bare", belt: LEATHER, rolled: true },
  // The same size as his friend, in the shirt that he wears on the white ship.
  ben: { stands: "hip", s: 0.98, w: [20, 15, 14], skin: FAIR, hair: "#6a4a2a", nose: "plain", style: "shaggy", wear: "shirt", stripes: "#3f5868", top: ["#9fb2bd", "#6f8794"], legs: ["#77583a", "#543c26"], cut: "breeches", feet: "bare", belt: "#2b2018", rolled: true },
  // Chris slit one side of his nose (pp. 66, 68).
  magnan: { stands: "hanging", s: 0.99, w: [16.6, 12, 12], skin: TAN, hair: "#46342a", nose: "slit", style: "shaggy", stubble: true, wear: "vest", top: ["#7a6248", "#574430"], under: "#d6cbb0", legs: ["#8c8674", "#656051"], cut: "breeches", feet: "bare", belt: "#3b2a1e" },
  dubec: { stands: "strap", s: 1, w: [18, 13.4, 13], skin: FAIR, hair: "#6b5136", nose: "plain", style: "tail", wear: "shirt", top: ["#8a9c70", "#63734d"], legs: ["#dccba4", "#ab9871"], cut: "slops", feet: "bare", belt: LEATHER },
  // Good-looking (p. 118) and rash.
  jarden: { stands: "open", s: 1.02, w: [18, 11.6, 12], skin: FAIR, hair: "#4a2f1c", nose: "straight", style: "tail", wear: "waistcoat", top: ["#a4703a", "#754c23"], under: "#f1e8d0", legs: ["#4d5a56", "#35403d"], cut: "breeches", feet: "boots", belt: "#211a16", smile: true },
  // As tall as Chris and a hundred pounds heavier (p. 108).
  yancy: { stands: "fists", s: 1.08, w: [27, 25, 21], skin: ["#d79f7a", "#a96f4d"], hair: "#5b4630", nose: "lump", round: true, style: "bald", beard: "#5b4630", wear: "vest", top: ["#5c4d44", "#3e342e"], under: "#cfc3a6", legs: ["#6b6a5d", "#4b4a40"], cut: "breeches", feet: "boots", belt: "#211a16", brow: "hard" },
  // A Norman, big, strong and near to blond, with a smile that people want to earn (p. 104).
  melind: { stands: "open", s: 1.08, w: [23, 15.6, 14.6], skin: ["#e2b08a", "#b88260"], hair: "#c99c56", nose: "straight", style: "tail", smile: true, wear: "waistcoat", top: ["#8a6a46", "#624a2f"], under: "#f1e8d0", legs: ["#56616e", "#3b444f"], cut: "breeches", feet: "boots", belt: "#211a16" },
  // Short, stocky, with a bristly gray beard (p. 123).
  antonio: { stands: "beard", s: 0.9, w: [21, 18, 16], skin: ["#c78e62", "#986541"], hair: "#a7a29a", nose: "big", round: true, style: "bald", bristle: "#b3aea6", wear: "shirt", top: ["#7c6d98", "#574b6d"], legs: ["#6a5a45", "#4a3e2f"], cut: "breeches", feet: "shoes", belt: "#2b2018", rolled: true },
  oleary: { stands: "talk", s: 0.99, w: [16, 11.4, 11.4], skin: ["#e4b28f", "#bb8463"], hair: "#b8642c", nose: "snub", style: "shaggy", smile: true, wear: "waistcoat", top: ["#5c7a4a", "#405634"], under: "#efe5cb", legs: ["#7d6b52", "#5a4b38"], cut: "breeches", feet: "bare", belt: LEATHER },
  // Often on watch by night, awake and nearly sober (p. 265).
  boucher: { stands: "yawn", s: 0.99, w: [18, 14, 13.4], skin: ["#dda583", "#b27455"], hair: "#46382c", nose: "big", style: "shaggy", stubble: true, wear: "jacket", top: ["#4a6f96", "#33506e"], under: "#e4d8ba", legs: ["#cbb994", "#988869"], cut: "slops", feet: "bare", belt: "#8d7a55" },
  pete: { stands: "hanging", s: 1.01, w: [20, 12, 12], skin: ["#d5b08c", "#a38260"], hair: "#8d7c66", nose: "long", style: "bald", brow: "hard", wear: "shirt", top: ["#77747a", "#535157"], legs: ["#3d3942", "#29262d"], cut: "breeches", feet: "shoes", belt: "#211a16", rolled: true },
  // A Moskito, too tall for the bed at the inn; his mouth is set like stone (p. 274).
  hoodahs: { stands: "crossed", s: 1.15, w: [20.4, 13.4, 12.8], skin: COPPER, hair: "#110d0d", nose: "straight", style: "loose", brow: "hard", wear: "bare", top: COPPER, legs: ["#d9c9a2", "#a6956f"], cut: "breeches", feet: "bare", belt: "#8d3f2a" },
  // Round and pretty, with a fan (pp. 45-46).
  estrellita: { stands: "fan", s: 0.93, w: [16.4, 12.4, 17], skin: FAIR, hair: "#22130e", nose: "snub", round: true, style: "bun", lips: "#b8483a", woman: true, wear: "gown", top: ["#d98a5a", "#a65f36"], lace: "#f4e7c6", feet: "shoes", fan: true },
  // Chris's age and shorter. Nobody has cut his hair or beard, and he wears a strip of hide and a knife (p. 83).
  valentin: { stands: "hanging", s: 0.96, w: [16.4, 11, 11], skin: ["#c98d5f", "#99633f"], hair: "#3e2c1f", nose: "plain", style: "loose", beard: "#3e2c1f", wear: "bare", top: ["#c98d5f", "#99633f"], legs: ["#8d6a44", "#64482c"], cut: "hide", feet: "bare", knife: true },
};
const STATES = Object.fromEntries(Object.entries(LOOKS).map(([id, k]) => [id, k.states ? [k.first, ...Object.keys(k.states).filter((s) => s !== k.first)] : []]));

function look(who, state) {
  if (typeof who === "object") return who; // a look of your own, made like those above
  const k = LOOKS[who];
  if (!k) throw Error(`Nobody in the cast is called ${who}. Choose from ${Object.keys(LOOKS).join(", ")}`);
  if (state && !STATES[who].includes(state)) throw Error(`${who} has no state ${state}. Choose from ${STATES[who].join(", ") || "(none)"}`);
  return { who, ...k, ...(k.states && k.states[state || k.first]) };
}

// ---- strokes and planes ----
const f = (pts, tint) => facet(pts, tint);
const l = (pts, w = 1, tint = LINE, press = [0.35, 0.35]) => pen(pts, w, { tint, press });
const about = ([x, y], deg, part) => (deg ? K.place(K.place(part, -x, -y), x, y, { turn: deg }) : part);
const plus = ([x, y], dx, dy) => [x + dx, y + dy];

// ---- the head ----
// In profile. 0, 0 is the chin line below the ear, the crown is at -20 and the face looks right.
const NOSES = {
  plain: [[8.8, -9.6], [10.6, -7.7], [10, -6.7], [8.2, -6.4]],
  fine: [[8.6, -9.4], [10, -7.7], [9.4, -6.9], [7.9, -6.5]],
  straight: [[9.1, -9.4], [10.7, -7.2], [10, -6.4], [8.2, -6.3]],
  sharp: [[9.6, -9.6], [12, -6.9], [10.6, -6.3], [8.2, -6.3]],
  long: [[9.4, -9.2], [11.8, -6], [10.6, -5.6], [8.2, -6]],
  crooked: [[9.9, -10.6], [9.4, -9], [11.3, -7.2], [10.5, -6.2], [8.2, -6.2]],
  big: [[10.6, -9.8], [13, -7.2], [12, -5.8], [8.4, -5.9]],
  snub: [[8.2, -9.8], [10.9, -8.7], [10.4, -7], [8.2, -6.5]],
  broad: [[8, -9.8], [10.2, -7.6], [9.9, -6.3], [8, -6.1]],
  lump: [[9.8, -10.4], [12.6, -9.2], [13.2, -7], [11.2, -5.7], [8.4, -6.1]],
  slit: [[9.2, -9.6], [11, -8.2], [9.9, -7.6], [10.5, -6.4], [8.2, -6.3]],
};
const HAIR = {
  cropped: [[6.7, -15.4], [5.6, -18.6], [0.6, -20.8], [-5.4, -19], [-8, -14], [-7.6, -8.6], [-5, -6.4], [-3, -8.4], [-1.6, -11.6], [0, -14.6], [3.6, -16]],
  tail: [[7.2, -14.6], [6.2, -18.8], [0.8, -21.4], [-5.8, -19.6], [-8.8, -14], [-8.6, -7.6], [-6.4, -4.6], [-3.4, -6.2], [-1.4, -9.6], [-1, -13.2], [2.6, -15.8]],
  shaggy: [[7.6, -13.6], [7, -18.8], [1.4, -21.8], [-6, -20.2], [-9.6, -14.2], [-10, -6.6], [-8.2, -1.2], [-5.6, 0.6], [-3.2, -2.6], [-1.6, -7], [-0.8, -12], [2, -14.6], [4.6, -14.6]],
  loose: [[7, -14], [6.4, -18.8], [0.8, -21.4], [-6, -19.8], [-9.6, -13.8], [-10.8, -4], [-11.6, 6.4], [-7, 9.4], [-3.4, 6], [-2.4, -2], [-1, -9.6], [0.4, -13.8], [3.6, -15.4]],
  long: [[7.2, -14.6], [6.2, -18.8], [0.8, -21.6], [-6, -20], [-9.8, -14], [-10.2, -5], [-9, 2.6], [-5, 4.4], [-2, 0.4], [-1.8, -6.6], [-0.6, -12], [2.6, -15.6]],
  close: [[6.9, -14.6], [6.4, -18.4], [1.4, -21.2], [-4.8, -20], [-8.4, -15.4], [-8.6, -9.6], [-6.4, -6], [-3.8, -6.8], [-2, -10.4], [-0.6, -13.8], [3.6, -15.8]],
};
function head(k, fine) {
  const [skin, cast] = k.skin, { hair, style } = k, grey = style === "greying";
  const nose = NOSES[k.nose] || NOSES.plain, tip = nose[Math.min(2, nose.length - 2)];
  const face = [[-3, -3], [-4.6, -9], [-2.4, -18], [2, -19.6], [6, -18], [7.6, -14.6], [7.8, -12.9], [7, -11.5], ...nose, [8.7, -5.2], [7.8, -4.2], [8.4, -3.2], [7.2, -2.1], ...(k.round ? [[7.6, 0.2], [4.4, 1.7], [-1, 0.4], [-3.4, -2]] : k.woman ? [[6.9, -0.4], [4.9, 0.6], [0.4, -1.6]] : k.old || k.worn ? [[7.6, 0], [5.4, 1.1], [0, -1.2]] : [[7.8, 0], [5, 1], [-0.4, -0.8]])];
  const crown = style === "bald" ? null : HAIR[{ braid: "tail", bun: "tail", knot: "close", greying: "cropped", cloth: "cropped", bandana: "cropped" }[style] || style];
  const sheen = shade(hair, hair < "#5" ? 2.1 : 1.25), top = k.cap || k.cloth;
  const beardOf = (tint) => f([[-2.4, -8.6], [-3.6, -3], [-1.6, 1.8], [4, 5.4], [8.4, 3.6], [9.2, -0.4], [8, -2.4], [8.6, -4.8], [7.4, -5.6], [5, -5], [2.2, -6.6]], tint);
  return group(
    style === "braid" && group(f(limb([[-6.4, -12], [-10.6, -4], [-11.4, 8], [-9.4, 21]], [5.6, 5.4, 4.8, 2.2]), hair), strokes(times(fine ? 7 : 4, (i, n) => [[-8.4 - (i ? 0.8 : 0), -7 + (i * 24) / n], [-12.6 + (i * 1.2) / n, -3.6 + (i * 24) / n]]), fine ? 0.8 : 1.1, sheen), l([[-11, 20], [-7.8, 20.6]], 1.8, "#c9d9e0")),
    style === "tail" && group(f(limb([[-7, -9], [-11.4, -4], [-12, 4], [-10.6, 9]], [4.4, 4.2, 3.4, 0.8]), hair), l([[-9.6, -9.6], [-8.2, -4.8]], 1.6, k.who === "chris" ? RED : "#2a2320")),
    style === "loose" && f([[-8, -12], [-12.6, 2], [-11.4, 13], [-7, 11], [-3, 2]], shade(hair, 0.8)),
    f([[-4, -7], [3.4, -4], [4, 6], [-5.4, 6]], cast), f(face, skin),
    // The cheek turns away from the light below the bone, and the jaw above the neck.
    f([[-3, -3], [-4.6, -9], [-1.4, -8.4], [1, -4.6], [4.8, -2], [7.2, -1.4], [k.round ? 7 : 7.4, 0], [k.round ? 4.4 : 5, k.round ? 1.7 : 1], [-0.6, k.round ? 0.5 : -0.8]], cast),
    k.stubble && f([[1, -4.8], [5, -5.8], [8.6, -5.4], [7.8, -4.2], [8.4, -3.2], [7.2, -2.1], [7.6, 0], [4.8, 1], [0.2, -1]], shade(cast, 0.86)),
    // The eye, the brow and the mouth.
    fine ? group(f([[3.8, -11.1], [5, -11.9], [6.5, -11.6], [6.7, -10.9], [5.2, -10.6]], "#f1e8d6"), f(P.circle(5.8, -11.2, 0.75, 8), k.green ? "#3f7a4c" : LINE), l([[3.5, -11.2], [5, -12], [6.9, -11.5]], 0.75)) : f(P.ellipse(5.5, -11.1, 1.3, 1, 7), LINE),
    l(k.brow === "hard" ? [[2.6, -14.4], [5, -13.9], [7.4, -12.5]] : [[2.4, -13], [4.8, -14], [7.4, -13.4]], k.woman ? 0.9 : 1.6, grey ? "#5f5852" : k.mustache || (style === "bald" ? "#4b3d30" : hair)),
    k.teeth ? group(f([[3, -5.3], [6, -4.6], [8.7, -5.1], [8, -2.9], [5, -2.6]], "#fbf6e6"), l([[3, -5.3], [6, -4.6], [8.7, -5.1]], 0.7), l([[3.1, -5], [5, -2.7], [8, -2.8]], 0.6), fine && strokes([[[5, -4.8], [5.1, -2.8]], [[6.6, -4.7], [6.6, -2.8]]], 0.4, "#8b7d6a"))
      : k.talks ? f([[5, -4.8], [8.6, -5.2], [7.8, -4], [8.2, -2.2], [6, -2.4]], "#3a1512")
      : l(k.smile ? [[4.2, -5.6], [5.6, -4.2], [8.2, -4.4]] : k.brow === "hard" ? [[5, -3.7], [8.1, -4.3]] : [[5.4, -4.3], [8.1, -4.3]], k.woman ? 1.3 : 0.9, k.lips || shade(cast, 0.55)),
    fine && f(P.circle(tip[0] - 2, tip[1] + 0.7, 0.45, 6), shade(cast, 0.6)),
    k.nose === "crooked" && l([[7.9, -11], [8.8, -9.7], [8.2, -8.6]], 0.7, shade(cast, 0.8)), k.nose === "slit" && l([[7.4, -8.8], [9.8, -6.8]], 1, "#6e1d18"),
    // What fists have left on the two of them.
    k.worn && group(l([[2.2, -9.4], [4.4, -8.4]], 0.9, shade(cast, 0.72)), l([[4.6, -15.4], [6, -12.8]], 0.7, shade(cast, 0.8))), k.old && group(l([[2.6, -7.4], [3.2, -5.4], [2.4, -3.2]], 0.6, shade(cast, 0.82)), fine && strokes([[[2.4, -11.4], [0.8, -12.2]], [[2.4, -10.8], [0.8, -10.6]]], 0.5, shade(cast, 0.75))),
    crown && f(crown, hair), crown && !top && l([[-5, -17.4], [-0.6, -19.4], [4, -18]], 0.9, grey ? "#cfc8bd" : sheen), grey && l([[-6.4, -14], [-5.4, -9], [-3.6, -8]], 1.4, "#d9d3c8"),
    style === "bald" && f([[-1.6, -9.6], [-3, -14.6], [-6, -14], [-7.6, -9.6], [-6.4, -4.4], [-3.2, -4.8]], hair), style === "knot" && f(P.ellipse(-4.6, -22.4, 5, 4.2, 9), hair), style === "bun" && f(P.ellipse(-9.6, -14, 4.4, 4.6, 9), hair),
    style !== "long" && style !== "loose" && f([[-2.8, -11.6], [-0.4, -11.4], [0, -8.6], [-1.6, -7]], skin), fine && style !== "long" && style !== "loose" && l([[-2, -10.8], [-0.8, -9.4], [-1.6, -7.8]], 0.5, cast),
    k.whiskers && f([[-1, -9.6], [-2.4, -4], [1.6, -0.6], [4.6, -2], [2.6, -5.6]], hair), k.beard && beardOf(k.beard),
    k.bristle && group(f([[-2.6, -8.4], [-5, -2.4], [-2.8, -1], [-2.8, 3.4], [0, 2.4], [1.4, 6.4], [3.8, 4], [6.4, 6.6], [7.4, 3.4], [10.4, 3.4], [9.2, -0.4], [8, -2.4], [8.8, -4.8], [7.4, -5.8], [5, -5.2], [2.2, -6.4]], k.bristle), l([[1, -1.4], [3.4, 2.6]], 0.7, "#7e7a73"), l([[4.6, -1], [6.4, 2.8]], 0.7, "#7e7a73")),
    k.neat && group(f([[5.2, -5.6], [8, -6.2], [9.4, -5.2], [8, -4.8]], hair), f([[5.4, -1.8], [7.6, -2.2], [8.6, 0.8], [6.6, 3.4], [4.6, 0.8]], hair)),
    k.mustache && f([[8.7, -6.4], [10, -4.9], [8.8, -1.4], [6.4, 2.6], [5.2, 3.2], [5.6, -1], [4.4, -4.4], [6, -6]], k.mustache), k.mustache && fine && l([[8, -5], [7.2, -1.6], [5.8, 2]], 0.6, "#a8822f"),
    // Two deep scratches, made in the dark.
    k.cross && group(l([[3.6, -8.6], [3, -1.6]], 1.6, "#7c1512", [0.7, 0.7]), l([[0.4, -5.8], [6, -4.9]], 1.6, "#7c1512", [0.7, 0.7])),
    k.cap && group(f([[8, -14.6], [6.8, -19.6], [2, -23.4], [-5, -23.6], [-9.4, -18.6], [-9.4, -13], [-2, -14.6]], k.cap), f([[8.6, -14.4], [8, -17], [-1, -17.4], [-9.8, -15.2], [-9.4, -12.4], [-1, -14.8]], shade(k.cap, 0.7))),
    (style === "cloth" || style === "bandana") && group(f([[-7.4, -12.4], [-12.4, -11.4], [-14, -5.4], [-10.8, -6.8], [-9.4, -2.6], [-7, -9]], shade(k.cloth, 0.72)), f(style === "cloth" && k.who === "bigned" ? [[7.9, -13.8], [7.2, -17.4], [0, -18.6], [-8.6, -16], [-9, -11.6], [-0.6, -14]] : [[7.9, -14], [6.6, -19.2], [0.8, -22.4], [-6, -20.8], [-9.4, -15.4], [-9, -9.6], [-3, -11.6], [2, -14.6]], k.cloth), l([[-7.6, -12.6], [-1, -15.4], [6.4, -15.6]], 0.9, shade(k.cloth, 0.72))));
}

// ---- poses ----
// hip and chest are the middles of the hips and of the shoulders. legs and hands are [far, near]:
// a leg is [knee, ankle, how far the foot is turned], a hand is where it goes, and the elbow follows.
const POSES = {
  stand: { hip: [0, -51], chest: [1, -79], legs: [[[4.6, -27], [7, -3.4]], [[-2.6, -27], [-5, -3.4]]], hands: [[11, -50], [2.4, -46]] },
  walk: { hip: [0, -50], chest: [4, -77.6], legs: [[[11, -30], [15, -3.6], -6], [[-1.6, -26.6], [-14.4, -10], 36]], hands: [[-10, -53], [19, -56]] },
  sit: { hip: [0, -31], chest: [-0.6, -59.4], legs: [[[21, -30], [24, -3.4]], [[18.6, -29], [17, -3.4]]], hands: [[19, -37], [15, -35.6]] },
  kneel: { hip: [-3, -28], chest: [1, -56], legs: [[[15, -26.6], [14, -3.4]], [[1.4, -4.6], [-19.4, -10.4], 82]], hands: [[17, -58], [15.6, -57]] },
  reach: { hip: [0, -51], chest: [2.4, -79], legs: [[[7, -27.6], [11, -3.4]], [[-3.6, -27], [-8, -3.6]]], hands: [[-10, -54], [24, -99]], tilt: -9 },
};
// How each of them stands when nothing is asked of them. sides says to which side the elbows bend.
const WIDE = [[[8, -27], [12, -3.4]], [[-4.4, -27], [-9, -3.4]]];
const STANCES = {
  thumbs: { legs: WIDE, chest: [-0.6, -79], hands: [[9.6, -58.4], [4.6, -57.4]] }, // Burt, his thumbs hooked in his belt.
  hilt: { legs: WIDE, hands: [[15.4, -60], [0, -55]] },
  hip: { hands: [[13, -49], [0.6, -54]] },
  open: { legs: WIDE, hands: [[25, -74], [-1, -54]], tilt: -5 },
  talk: { hands: [[20, -64], [22, -72]], tilt: -4 },
  crossed: { legs: WIDE, hands: [[2, -67], [13, -65]] },
  fists: { legs: WIDE, chest: [4, -78], hands: [[17, -52], [7, -47]], tilt: 5 },
  jaw: { hip: [-1, -51], chest: [-1.4, -79], hands: [[13, -54], [10.4, -81.6]], tilt: 2 }, // Bouton
  beard: { hands: [[13, -60], [12.6, -80]], tilt: 4 }, // Antonio
  cap: { hands: [[8, -49], [9, -99]], tilt: 9 }, // Red Jack
  yawn: { chest: [-0.6, -79], hands: [[8, -49], [14, -87]], tilt: -13 }, // Boucher
  belly: { chest: [-2, -79], hands: [[18, -52], [14.6, -63]], tilt: 9 },
  pistols: { hands: [[11, -57], [2, -55]], tilt: -5 },
  strap: { hands: [[13, -47], [4, -48]], tilt: -3 },
  fan: { hands: [[2, -52], [17, -78]], tilt: -4 },
  irons: { chest: [3, -78.6], hands: [[13, -50], [10, -48]], tilt: 13 },
  hanging: { hands: [[8, -47.6], [3, -46.6]] },
};
const UPPER = 15.6, LOWER = 16.4;
// Where the elbow goes when a hand goes to b, and where the hand gets to.
function bend(a, b, side) {
  const d = Math.min(dist(a, b) || 1, UPPER + LOWER - 0.3), k = d / (dist(a, b) || 1), hand = lerp(a, b, k), t = (d * d + UPPER * UPPER - LOWER * LOWER) / (2 * d), h = Math.sqrt(Math.max(0, UPPER * UPPER - t * t));
  const ux = (hand[0] - a[0]) / d, uy = (hand[1] - a[1]) / d;
  return [[a[0] + ux * t - uy * h * side, a[1] + uy * t + ux * h * side], hand];
}
// Every joint of one person in one pose, in units of their own.
function joints(k, { pose = "stand", to, seat = 26, tilt, x = 0, y = 0, scale = 1, flip } = {}) {
  const at = pose === "stand" ? { ...POSES.stand, ...STANCES[k.stands] } : typeof pose === "string" ? POSES[pose] : { ...POSES.stand, ...pose };
  if (!at) throw Error(`No pose ${pose}. Choose from ${Object.keys(POSES).join(", ")}`);
  const size = scale * k.s, lift = pose === "sit" ? 26 - seat / size : 0, up = (p) => plus(p, 0, lift), hip = up(at.hip), chest = up(at.chest), big = k.w[0] / 17;
  const legs = at.legs.map(([knee, ankle, turn]) => [up(knee), ankle, turn || 0]);
  const shoulders = [plus(chest, 2.6 + big, 2.4), plus(chest, -2.2 - big, 3)];
  let hands = at.hands.map(up);
  if (to) hands = [hands[0], [((to[0] - x) / size) * (flip ? -1 : 1), (to[1] - y) / size]];
  const arms = hands.map((h, i) => bend(shoulders[i], h, h[1] < shoulders[i][1] - 14 ? -1 : 1));
  return { hip, chest, legs, shoulders, arms, tilt: tilt ?? at.tilt ?? 0, neck: plus(chest, 1.6, -3.7) };
}

// ---- the body ----
function foot([x, y], turn, k, near) {
  const tint = near ? 0 : 1, far = near ? 1 : 0.74, kind = k.feet;
  const part = kind === "bare" ? f([[-2.8, -4.4], [2.4, -4.6], [7.4, 0.8], [10.6, 1.8], [10.6, 3.4], [-3, 3.4], [-3.6, 1]], k.skin[tint])
    : kind === "sandals" ? group(f([[-2.8, -4.4], [2.4, -4.6], [7.4, 0.8], [10.4, 1.6], [10.4, 2.8], [-3, 2.8]], k.skin[tint]), l([[-3.6, 3], [11, 3]], 1.3, "#3b271a", [1, 1]), l([[1, -2.2], [5.4, 2.6]], 1.4, "#4f3422", [1, 1]))
    : f([[-3.4, kind === "boots" ? -8 : -4], [3.2, kind === "boots" ? -8.4 : -4.4], [6.4, -0.6], [11, 1], [11, 3.4], [-3.6, 3.4]], shade(kind === "boots" ? "#2a1e18" : "#1f1a1a", far));
  return about([x, y], turn, K.place(part, x, y));
}
function leg(k, hip, [knee, ankle, turn], near) {
  const w = k.w[2] / 12.6, tint = k.legs[near ? 0 : 1], from = plus(hip, near ? -1.4 : 1.8, 0), skin = k.skin[near ? 0 : 1], calf = (tone) => f(limb([lerp(knee, ankle, 0.1), lerp(knee, ankle, 0.42), lerp(knee, ankle, 0.96)], [6 * w, 6.2 * w, 3.7]), tone);
  const cut = k.cut, seam = near && l([lerp(from, knee, 0.25), knee, lerp(knee, ankle, 0.5)], 1.1, k.legs[1]);
  if (cut === "hide") return group(calf(skin), f(limb([from, lerp(from, knee, 0.5), lerp(knee, ankle, 0.14)], [10.6 * w, 8.4 * w, 6.4 * w], { cap: true }), skin), foot(ankle, turn, k, near));
  if (cut === "breeches" || cut === "hose") return group(calf(cut === "hose" ? (near ? k.hose : shade(k.hose, 0.78)) : skin), foot(ankle, turn, k, near), k.feet === "boots" && f(limb([lerp(knee, ankle, 0.24), lerp(knee, ankle, 0.6), plus(ankle, 0, 1)], [9.4 * w, 7.8 * w, 6.8]), near ? "#2a1e18" : "#1c1411"), k.feet === "boots" && near && l([plus(lerp(knee, ankle, 0.26), -4.8 * w, 0), plus(lerp(knee, ankle, 0.26), 4.8 * w, 0.6)], 1.7, "#6b4b34"),
    f(limb([from, lerp(from, knee, 0.55), knee, lerp(knee, ankle, 0.26)], [12 * w, 11.4 * w, 9.8 * w, 9 * w], { cap: true }), tint), seam && l([lerp(from, knee, 0.25), knee], 1.1, k.legs[1]));
  // Jeans that he has outgrown end well above the ankle; canvas pants too big are rolled.
  const end = { jeans: 0.66, slops: 0.84, long: 1 }[cut] || 0.9, wide = { jeans: [10.4, 8.4, 6.8], slops: [12, 11, 10.4], long: [11, 9, 7.6] }[cut] || [11, 9, 8];
  return group(calf(skin), foot(ankle, turn, k, near), f(limb([from, knee, lerp(knee, ankle, end)], wide.map((v) => v * w), { cap: true }), tint), seam,
    near && cut !== "long" && l([plus(lerp(knee, ankle, end - 0.03), -wide[2] * 0.48 * w, 0), plus(lerp(knee, ankle, end - 0.03), wide[2] * 0.48 * w, 0.3)], 1.5, k.legs[1], [0.9, 0.9]));
}
function arm(k, shoulder, [elbow, hand], near) {
  const big = Math.sqrt(k.w[0] / 17), skin = k.skin[near ? 0 : 1], tone = near ? 0 : 1, along = (t) => lerp(elbow, hand, t), sleeved = ["waistcoat"].includes(k.wear) || (k.wear === "vest" && k.under);
  const cloth = sleeved ? (near ? k.under : shade(k.under, 0.74)) : k.top[tone], fold = sleeved ? shade(k.under, 0.74) : k.top[1];
  const bare = k.wear === "bare" || (k.wear === "vest" && !k.under), short = k.wear === "tee" || (k.wear === "gown" && k.short), coat = ["coat", "jacket", "suit"].includes(k.wear), end = bare ? 0 : short ? -0.42 : k.rolled || (k.wear === "gown" && !k.lace) ? 0.16 : 0.84;
  const u = dist(elbow, hand) || 1, dir = [(hand[0] - elbow[0]) / u, (hand[1] - elbow[1]) / u], tip = plus(hand, dir[0] * 3.4, dir[1] * 3.4), side = [-dir[1], dir[0]];
  const fore = f(limb([lerp(shoulder, elbow, bare ? 0 : 0.55), elbow, along(0.45), along(0.9)], bare ? [7.8 * big, 6 * big, 5.4 * big, 3.5 * big] : [5.6 * big, 5.4 * big, 5 * big, 3.4 * big], { cap: true }), skin);
  const fist = group(f(limb([along(0.88), plus(hand, dir[0] * 0.6, dir[1] * 0.6), tip], [3.4 * big, 5 * big, 3.4 * big]), skin), l([hand, plus(hand, dir[0] * 2.4 - side[0] * 3, dir[1] * 2.4 - side[1] * 3)], 1.7 * big, skin, [1, 0.8]));
  const wide = k.wear === "habit" ? [9, 9.6, 9.6] : coat ? [8.8, 7.6, 7] : short || k.wear === "tee" ? [8.4, 7.4, 7.4] : [8.6, 8, 6];
  const cuff = end < 0 ? lerp(shoulder, elbow, 1 + end) : along(end), path = end < 0 ? [shoulder, lerp(shoulder, elbow, 0.4), cuff] : [shoulder, elbow, cuff], across = (w, t = 0) => [plus(cuff, -dir[0] * t - side[0] * w, -dir[1] * t - side[1] * w), plus(cuff, -dir[0] * t + side[0] * w, -dir[1] * t + side[1] * w)];
  const under = near && f(limb([plus(shoulder, 1, 3), plus(elbow, 1, 1.6), plus(along(0.8), 0.6, 2.2)], [6 * big, 6.4 * big, 5 * big]), bare ? k.skin[1] : sleeved ? k.top[1] : fold);
  return group(under, (bare || end < 0.5) && fore, fist, !bare && f(limb(path, wide.map((v) => v * big), { cap: true }), cloth), !bare && near && end > 0 && l([plus(shoulder, -1.4, 5), plus(elbow, -0.6, 1), along(0.4 * end + 0.1)], 1.1, fold), bare && near && l([plus(shoulder, -2, 5), elbow], 0.9, k.skin[1]),
    !bare && k.rolled && l(across(4 * big), 2.4 * big, near ? shade(cloth, 1.1) : fold, [0.9, 0.9]), coat && end > 0.5 && k.wear !== "suit" && l(across(4 * big, 1), 3, k.trim || k.top[1], [1, 1]), (k.lace || k.wear === "coat") && end > 0.5 && l(across(3.4 * big, -1.6), 2.2, near ? k.lace || k.under : shade(k.lace || k.under, 0.76), [1, 1]),
    k.stripes && near && strokes([0.3, 0.62, 0.92].map((t) => { const p = lerp(shoulder, elbow, t); return [plus(p, -3.8 * big, 0.6), plus(p, 3.8 * big, -0.6)]; }), 1.2, k.stripes),
    k.chained && l([plus(along(0.86), -side[0] * 3, -side[1] * 3), plus(along(0.86), side[0] * 3, side[1] * 3)], 2.4, IRON, [1, 1]));
}
const pistol = (x, y, tint, turn = 0) => K.place(group(l([[0, 0], [1.4, 9.4]], 2, tint, [1, 1]), l([[-3.4, -5.4], [-0.6, -3.4], [0.2, 2.4]], 3.2, "#5b3722", [1, 0.9]), l([[-4, -6], [-2.4, -4.6]], 2.4, tint, [1, 1])), x, y, { turn });

function body(k, j, fine) {
  const { hip, chest } = j, [sh, wa, hi] = k.w, d = dist(chest, hip), ax = [(hip[0] - chest[0]) / d, (hip[1] - chest[1]) / d];
  // t runs from the shoulders (0) to the hips (1), u from the back (-) to the front.
  const at = (t, u) => [chest[0] + ax[0] * d * t + ax[1] * u, chest[1] + ax[1] * d * t - ax[0] * u];
  const bust = k.woman ? 1.6 : 0, [light, dark] = k.top;
  const trunk = (tint, end = 1, slack = 0) => f([at(-0.1, -sh * 0.16), at(0.07, -sh * 0.48), at(0.42, -sh * 0.5), at(0.74, -wa * 0.52 - slack), at(end, -hi * 0.5), at(end, hi * 0.5), at(0.74, wa * 0.52 + slack), at(0.36, sh * 0.48 + bust), at(0.08, sh * 0.42), at(-0.09, sh * 0.2)], tint);
  const back = (tint, end = 1, slack = 0) => f([at(-0.1, -sh * 0.16), at(0.07, -sh * 0.48), at(0.42, -sh * 0.5), at(0.74, -wa * 0.52 - slack), at(end, -hi * 0.5), at(end, -hi * 0.24), at(0.6, -wa * 0.1), at(0.3, -sh * 0.2)], tint);
  const collar = (tint, deep = 0.26) => f([at(-0.09, -sh * 0.02), at(-0.09, sh * 0.2), at(deep, sh * 0.3), at(0.04, sh * 0.06)], tint);
  const belt = (tint = k.belt, w = 2.6, t = 0.8) => l([at(t, -wa * 0.56 - 0.6), at(t + 0.02, wa * 0.56 + 0.6)], w, tint, [1, 1]);
  const hem = (tint, end = 1.04) => f([at(0.78, -wa * 0.52), at(end, -hi * 0.54), at(end + 0.02, hi * 0.52), at(0.78, wa * 0.52)], tint);
  const parts = [], add = (...p) => parts.push(...p);
  const legs = () => j.legs.map((v, i) => leg(k, hip, v, !!i));

  if (k.wear === "gown" || k.wear === "habit") {
    const habit = k.wear === "habit", [far, near] = j.legs, feetX = [far[1][0], near[1][0]], kneel = near[2] > 60, sits = Math.abs(far[0][0] - hip[0]) > 16 && !kneel;
    const low = habit ? -4.4 : k.woman && k.feet === "bare" ? -8 : -2, full = habit ? 6.4 : k.child ? 13 : 9.6, x0 = Math.min(...feetX) - (sits ? 1 : full) - (kneel ? 5 : 0), x1 = Math.max(...feetX) + full * 0.8, knee = far[0];
    const waistB = at(0.72, -wa * 0.5), waistF = at(0.72, wa * 0.5), belly = k.child ? at(0.9, wa * 0.5 + 11) : at(0.95, hi * 0.52);
    add(j.legs.map((v, i) => (kneel && i ? null : foot(v[1], 0, k, !!i))));
    const skirt = sits ? [waistB, at(1, -hi * 0.62), at(1.2, -hi * 0.5), [near[0][0] - 9, near[0][1] + 9], [x0, low], [x1, low], plus(knee, 5.4, 2), plus(knee, 1, -5.6), belly, waistF] : kneel ? [waistB, at(1, -hi * 0.6), [x0, -4], [x0 + 3, 0], [x1, 0], plus(knee, 6, 4), plus(knee, 1, -6), at(1, hi * 0.5), waistF] : [waistB, at(1.02, -hi * 0.62), [x0, low], [(x0 + x1) / 2, low + 1.6], [x1, low], ...(k.child ? [plus(at(1.3, 0), hi * 0.5 + 7.6, 0)] : [at(1.2, hi * 0.6)]), belly, waistF];
    const foldX = (t) => x0 + (x1 - x0) * t, drop = (t, u) => (sits ? [plus(lerp(waistF, knee, 0.5 + u * 0.2), 0, 1), plus(knee, -2 - t * 6, 1), [foldX(t), low - 1]] : [at(0.95, hi * u), [lerp(at(1, hi * u), [foldX(t), low], 0.5)[0], lerp(at(1, hi * u), [foldX(t), low], 0.5)[1]], [foldX(t), low - 0.6]]);
    add(f(skirt, light), !sits && !kneel && f([waistB, at(1.02, -hi * 0.62), [x0, low], [foldX(0.26), low + 1], at(1.1, -hi * 0.24), at(0.74, -wa * 0.2)], dark), l(drop(0.5, 0.06), 1.3, dark), l(drop(0.74, 0.3), 1.1, dark),
      k.lace && l([[x0 + 0.8, low - 2.6], [(x0 + x1) / 2, low - 0.8], [x1 - 0.8, low - 2.6]], 1.8, k.lace, [1, 1]),
      k.calico && strokes(times(fine ? 15 : 9, (i, n) => { const t = 0.18 + (i % 3) * 0.27 + (Math.floor(i / 3) % 2) * 0.12, v = 0.12 + (Math.floor(i / 3) * 0.84) / (n / 3), a = lerp(at(1, -hi * 0.5), at(1, hi * 0.5), t), b = [foldX(t), low], p = lerp(a, b, v); return [plus(p, -1.1, -0.9), plus(p, 1.1, 0.9)]; }), 1.7, k.calico),
      k.apron && f([at(0.76, -wa * 0.04), at(1, hi * 0.02), [foldX(0.4), low - 7], [foldX(0.94), low - 7], at(1.02, hi * 0.5), at(0.76, wa * 0.52)], k.apron));
    if (habit) add(trunk(light, 1), back(dark, 1), sits || kneel ? null : f([at(0.04, sh * 0.02), at(1, -hi * 0.02), [foldX(0.36), low - 5], [foldX(0.8), low - 5], at(1, hi * 0.44), at(0.1, sh * 0.4)], k.over), belt("#d9c9a0", 1.8, 0.78), !sits && l([at(0.8, 1.6), at(1.2, 2.6), at(1.6, 1.8)], 1.5, "#d9c9a0", [1, 1]),
      f([at(-0.2, -sh * 0.14), at(-0.1, -sh * 0.46), at(0.16, -sh * 0.56), at(0.26, -sh * 0.2), at(0.12, sh * 0.32), at(-0.1, sh * 0.36), at(-0.05, sh * 0.06)], k.over)); // The hood, laid back.
    else add(trunk(light, 0.78), back(dark, 0.78), k.child && f([at(0.6, -1), at(0.62, wa * 0.52), at(0.74, wa * 0.5 + 8.6), at(0.94, wa * 0.5 + 11), at(1.14, hi * 0.5 + 8), at(1.1, 0)], light), k.child && l([at(0.66, wa * 0.5 + 3), at(0.9, wa * 0.5 + 6), at(1.16, wa * 0.5 + 2)], 1, dark), k.child && l([at(0.55, -wa * 0.44), at(0.57, wa * 0.5)], 1.8, k.lace, [1, 1]),
      f([at(-0.1, -sh * 0.08), at(-0.1, sh * 0.2), at(0.08, sh * 0.4), at(0.24, sh * 0.42), at(0.18, sh * 0.02), at(0.02, -sh * 0.14)], k.skin[0]), (k.lace || k.calico) && l([at(0, -sh * 0.16), at(0.2, sh * 0.04), at(0.25, sh * 0.44)], 1.4, k.lace || k.calico, [0.9, 0.9]), k.beads && strokes(times(5, (i) => { const p = at(0.02 + i * 0.026, sh * (0 + i * 0.09)); return [plus(p, -0.9, 0), plus(p, 0.9, 0.2)]; }), 2, k.beads), k.belt && belt(k.belt, 2.2, 0.76), k.apron && l([at(0.76, -wa * 0.5), at(0.76, wa * 0.52)], 1.8, k.apron, [1, 1]));
    if (k.brass) add(pistol(...at(0.82, wa * 0.36), BRASS, -14), pistol(...at(0.82, -wa * 0.12), BRASS, 16));
    return parts;
  }

  if (k.sword) add(l([at(0.86, wa * 0.3), plus(at(1, 0), -15, 20), plus(at(1, 0), -24, 35)], 2.6, "#2a2320", [1, 0.8]), l([plus(at(1, 0), -22, 31.4), plus(at(1, 0), -24.4, 35.6)], 2.4, STEEL, [1, 0.6]), // It hangs on his left, and the silver hilt stands out before him.
    l([at(0.9, wa * 0.3), at(0.7, wa * 0.5 + 7.6)], 2, STEEL, [1, 1]), l([at(0.74, wa * 0.5 + 0.4), at(0.92, wa * 0.5 + 4.4)], 2, STEEL, [1, 1]), f(P.circle(...at(0.68, wa * 0.5 + 8), 1.7, 8), STEEL));
  if (k.cutlass) add(l([at(0.84, -wa * 0.3), plus(at(1, 0), -14, 14), plus(at(1, 0), -17, 29)], 3.2, STEEL, [1, 0.3]), l([at(0.8, -wa * 0.16), at(0.7, -wa * 0.1)], 2.4, BRASS, [1, 1]));
  if (k.wear === "coat") { // The skirts of the coat hang behind the legs, and in front it stands open.
    const [farLeg, nearLeg] = j.legs, k1 = Math.min(nearLeg[0][0], hip[0]), seat = Math.abs(farLeg[0][0] - hip[0]) > 16;
    if (!seat) add(f([at(0.6, -wa * 0.5), at(1, -hi * 0.66), [k1 - 11, Math.min(hip[1] + 25, -3)], [k1 + 6, Math.min(hip[1] + 27, -2)], [hip[0] + 6, hip[1] + 4], at(0.6, wa * 0.3)], dark), f([at(0.6, wa * 0.1), at(1, hi * 0.6), [farLeg[0][0] + 7.4, Math.min(hip[1] + 24, -3)], [farLeg[0][0] - 1, Math.min(hip[1] + 25, -2)], at(1, 0)], dark));
  }
  add(legs());
  if (k.cut === "hide") add(f([at(0.84, hi * 0.05), at(0.84, hi * 0.54), plus(at(1, 0), 8, 17), plus(at(1, 0), 1.4, 18)], k.legs[0]), belt(k.legs[1], 1.8, 0.86));
  if (k.wear === "bare") add(trunk(light, 0.98), back(dark, 0.98), l([at(0.32, sh * 0.02), at(0.36, sh * 0.42)], 0.9, dark), k.cut !== "hide" && hem(k.legs[0], 1.02), k.cut === "hide" && f([at(0.84, hi * 0.05), at(0.84, hi * 0.54), plus(at(1, 0), 8, 17), plus(at(1, 0), 1.4, 18)], k.legs[0]));
  else if (k.wear === "vest" && !k.under) add(trunk(k.skin[0], 0.98), back(dark, 1), f([at(-0.06, -sh * 0.14), at(0.07, -sh * 0.48), at(0.42, -sh * 0.5), at(0.92, -wa * 0.56), at(0.94, wa * 0.12), at(0.4, sh * 0.06), at(0.02, sh * 0.1)], light), back(dark, 0.92), hem(k.legs[0], 1.02));
  else if (k.wear === "vest" || k.wear === "waistcoat") add(hem(k.legs[0], 1.02), trunk(k.under, 0.86), f([at(-0.08, -sh * 0.14), at(0.05, -sh * 0.44), at(0.42, -sh * 0.5), at(1.02, -hi * 0.54), at(1.06, hi * 0.3), at(0.5, sh * 0.32), at(0.02, sh * 0.14)], light), back(dark, 1.02), fine && strokes(times(4, (i) => { const p = at(0.5 + i * 0.12, sh * (0.27 - i * 0.012)); return [plus(p, -0.8, 0), plus(p, 0.8, 0)]; }), 1.5, BRASS), k.neckcloth);
  else if (["coat", "jacket", "suit"].includes(k.wear)) {
    const suit = k.wear === "suit", short = k.wear === "jacket", end = short ? 0.86 : 1.04;
    add(hem(k.legs[0], 1.02), trunk(k.under || light, 0.9), k.belt && !suit && belt(k.belt, k.guns ? 4 : 2.6, 0.83), k.guns && group(l([at(0.8, wa * 0.3), at(0.86, wa * 0.3)], 4.4, BRASS, [1, 1])),
      f([at(-0.09, -sh * 0.16), at(0.06, -sh * 0.49), at(0.42, -sh * 0.51), at(0.74, -wa * 0.56), at(end, -hi * 0.58), at(end + 0.02, suit ? hi * 0.46 : hi * 0.08), at(0.5, suit ? sh * 0.46 : sh * 0.12), at(0.02, suit ? sh * 0.38 : sh * 0.1)], light), back(dark, end),
      !suit && f([at(0.03, sh * 0.34), at(0.1, sh * 0.44), at(0.4, sh * 0.52), at(0.76, wa * 0.6), at(end, hi * 0.62), at(end, hi * 0.46), at(0.6, sh * 0.38)], light));
    if (k.wear === "coat") { // The near flap falls over the hip.
      const seat = Math.abs(j.legs[0][0][0] - hip[0]) > 16, [kx] = j.legs[1][0];
      if (!seat) add(f([at(0.86, -wa * 0.56), at(1.04, -hi * 0.62), [kx - 9, Math.min(hip[1] + 22, -3)], [kx + 2.6, Math.min(hip[1] + 24, -2)], at(1.04, hi * 0.08), at(0.86, wa * 0.02)], light), l([at(1, -hi * 0.26), [kx - 4, Math.min(hip[1] + 21, -4)]], 1.2, dark));
      add(strokes(times(fine ? 6 : 4, (i, n) => { const p = at(0.12 + (i * 0.86) / (n - 1), sh * (0.09 - i * 0.004) - 0.6); return [plus(p, -1.2, 0), plus(p, 1.2, 0.1)]; }), 2.2, k.trim || BRASS), k.trim && l([at(0.02, sh * 0.12), at(0.5, sh * 0.13), at(1.04, hi * 0.1)], 1.1, k.trim, [1, 1]), k.trim && collar("#f4f1e6", 0.3));
    }
    if (suit) add(k.stole && f([at(-0.06, -sh * 0.1), at(-0.06, sh * 0.16), at(0.3, sh * 0.34), at(1.12, hi * 0.42), at(1.14, hi * 0.06), at(0.3, sh * 0.02)], k.stole), k.stole && l([at(0.9, hi * 0.14), at(0.9, hi * 0.4)], 1.4, "#f3c98a", [1, 1]));
  } else { // A shirt, blown out a little over the belt.
    add(k.wear === "tee" ? null : hem(k.legs[0], 1.02), trunk(light, k.wear === "tee" ? 0.9 : 0.82, k.wear === "tee" ? 0 : 1.6), back(dark, k.wear === "tee" ? 0.9 : 0.82, k.wear === "tee" ? 0 : 1.6), k.wear !== "tee" && collar(k.skin[0]), k.wear !== "tee" && l([at(-0.08, -sh * 0.06), at(0.02, sh * 0.06), at(0.27, sh * 0.3)], 1.1, dark), l([at(0.5, sh * 0.1), at(0.78, wa * 0.24)], 0.9, dark), k.wear === "tee" && l([at(-0.05, -sh * 0.1), at(0, sh * 0.22)], 1.2, dark), k.wear === "tee" && group(f([at(0.88, -wa * 0.5), at(1.02, -hi * 0.52), at(1.04, hi * 0.52), at(0.9, wa * 0.5)], k.legs[0]), l([at(0.92, -wa * 0.5), at(0.92, wa * 0.52)], 1.2, k.legs[1], [1, 1])),
      k.stripes && strokes(times(fine ? 6 : 5, (i, n) => { const t = 0.12 + (i * 0.62) / (n - 1), w = sh * 0.46 - (i > 2 ? (i - 2) * 0.8 : 0); return [at(t, -w), at(t + 0.02, w - (i < 2 ? sh * 0.22 : 0))]; }), 1.3, k.stripes), k.torn && f([at(0.66, wa * 0.2), at(0.8, wa * 0.1), at(0.84, wa * 0.5), at(0.7, wa * 0.54), at(0.74, wa * 0.36)], k.skin[0]));
  }
  if (k.belt && !["coat", "jacket"].includes(k.wear)) add(belt(k.belt, k.sword ? 3 : 2.4, 0.83));
  if (k.sling) add(l([at(-0.02, -sh * 0.2), at(0.4, sh * 0.06), at(0.82, wa * 0.44)], 2.8, "#7a4a2a", [1, 1]), pistol(...at(0.5, sh * 0.24), STEEL, -24));
  if (k.guns) add(pistol(...at(0.86, wa * 0.46), STEEL, -24), pistol(...at(0.86, wa * 0.1), STEEL, 8));
  if (k.pistols) add(pistol(...at(0.83, wa * 0.42), STEEL, -20), pistol(...at(0.83, wa * 0.1), STEEL, 10));
  if (k.hammer) add(l([at(0.66, wa * 0.3), at(1.2, wa * 0.12)], 1.7, "#a07a4a", [1, 1]), l([at(0.65, wa * 0.02), at(0.68, wa * 0.6)], 3.6, "#5d6468", [1, 1]));
  if (k.machete) add(l([at(0.84, -wa * 0.24), plus(at(1, 0), -10, 18)], 3.2, "#6b4426", [1, 0.7]), l([at(0.7, 0), at(0.84, -wa * 0.24)], 2, BRASS, [1, 1]));
  if (k.knife) add(l([at(0.84, wa * 0.24), at(1.16, wa * 0.16)], 2.8, "#4b321f", [1, 0.6]), l([at(0.7, wa * 0.28), at(0.84, wa * 0.24)], 1.7, "#cdb98e", [1, 1]));
  return parts;
}

const bag = ([x, y]) => group(f([[x - 9, y + 5], [x - 7.6, y + 2.6], [x + 8, y + 2.6], [x + 9.4, y + 5], [x + 9, y + 15], [x - 9, y + 15]], "#d8b56a"), f([[x - 9, y + 11], [x + 9.2, y + 11], [x + 9, y + 15], [x - 9, y + 15]], "#a37f3c"), l([[x - 5, y + 3], [x, y - 1], [x + 5, y + 3]], 1.4, "#6b4a22", [1, 1]));
const fan = ([x, y]) => group(f([[x, y], [x - 1.4, y - 14], [x + 5.4, y - 15.6], [x + 11.4, y - 12], [x + 14.4, y - 5.4]], "#f1dfae"), strokes([[0, -13], [5, -14.4], [10, -11.4], [13, -6]].map(([a, b]) => [[x, y], [x + a, y + b]]), 0.8, "#a8572e"));
const chain = (a, b, sag = 6) => { const m = lerp(a, b, 0.5), line = K.smooth([a, [m[0], m[1] + sag], b], 3.4); return strokes(line.slice(1).map((p, i) => [plus(line[i], 0, i % 2 ? 0.5 : -0.5), plus(p, 0, i % 2 ? 0.5 : -0.5)]), 2.4, "#a9afb3"); };

// Outlines a finger wide need no curves, and a small person is made of little else.
// Every outline runs the same way round, so that two of one colour never cut a hole where they meet.
const turning = (pts) => pts.reduce((sum, [x, y], i) => { const [u, v] = pts[(i + 1) % pts.length]; return sum + x * v - u * y; }, 0);
function crisp(part, under) {
  return { lines: part.lines, structures: part.structures.map((s) => (turning(s.points) < 0 ? { ...s, points: s.points.slice().reverse() } : s)).map((s) => {
    if (!s.soft) return s;
    const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]);
    if (Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) >= under) return s;
    const { soft, ...rest } = s;
    return rest;
  }) };
}

function figure(k, j, fine, hold) {
  const [far, near] = j.arms, up = near[1][1] < j.shoulders[1][1] - 6;
  return group(
    k.bag && bag(plus(far[1], 0, 1)), arm(k, j.shoulders[0], far, false), body(k, j, fine), up && arm(k, j.shoulders[1], near, true),
    about(j.neck, j.tilt, K.place(head(k, fine), j.neck[0], j.neck[1], { scale: 0.94 / Math.sqrt(k.s) })),
    k.wear === "suit" && l([plus(j.neck, -4.4, 3.4), plus(j.neck, 0, 4.6), plus(j.neck, 4, 3)], 2.8, "#f7f3e8", [1, 1]),
    k.musket && group(l([plus(near[1], -2, 6), plus(near[1], 3, -34)], 2, IRON, [1, 1]), l([plus(near[1], -4, 20), plus(near[1], -1, -6)], 3.4, "#6b4426", [1, 0.8])),
    k.fan && fan(near[1]), hold && K.place(hold, near[1][0], near[1][1]), !up && arm(k, j.shoulders[1], near, true),
    k.chained && group(chain(far[1], near[1], 4), chain(plus(j.legs[1][1], 0, -2), plus(j.legs[0][1], 0, -2), 4), strokes(j.legs.map(([, a]) => [plus(a, -3, -2), plus(a, 3, -2)]), 3.4, IRON), chain(lerp(far[1], near[1], 0.5), plus(lerp(j.legs[0][1], j.legs[1][1], 0.5), 0, 0), 0)));
}

function person(who, { state, x = 0, y = 0, scale = 1, flip = false, fine = scale >= 1, hold, ...rest } = {}) {
  const k = look(who, state), j = joints(k, { x, y, scale, flip, ...rest }), size = scale * k.s;
  const art = K.place(figure(k, j, fine, hold), x, y, { scale: size, flip });
  return crisp(art, fine && scale >= 1.6 ? 0 : 25);
}

// Where the hands, the eye, the crown and the belt of the same person are, as points of the sheet.
function spots(who, { state, x = 0, y = 0, scale = 1, flip = false, ...rest } = {}) {
  const k = look(who, state), j = joints(k, { x, y, scale, flip, ...rest }), size = scale * k.s, q = 0.94 / Math.sqrt(k.s), a = K.rad(j.tilt);
  const on = ([px, py]) => [x + px * size * (flip ? -1 : 1), y + py * size], face = (px, py) => on(plus(j.neck, (px * Math.cos(a) - py * Math.sin(a)) * q, (px * Math.sin(a) + py * Math.cos(a)) * q));
  return { hand: on(j.arms[1][1]), far: on(j.arms[0][1]), eye: face(5.6, -11), crown: face(-1, -21.6), belt: on(lerp(j.chest, j.hip, 0.83)) };
}

// ---- round pictures ----
// What of an outline lies inside a disc (Sutherland and Hodgman, against a ring of 28 sides).
function inside(points, ring) {
  let out = points;
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length], side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), from = out;
    out = [];
    from.forEach((p, n) => {
      const q = from[(n + 1) % from.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if (sp >= 0 !== sq >= 0) out.push(lerp(p, q, sp / (sp - sq)));
    });
  });
  return out;
}
/** Head and shoulders in a disc of radius r about x, y. ground: the disc's colour, or null for none. */
function roundel(who, { state, x = 0, y = 0, r = 30, flip = false, ground = "#d9c9a2", tilt = 0, fine = r >= 20 } = {}) {
  const k = look(who, state), quiet = { ...k, fan: 0, musket: 0, bag: 0, chained: 0 }, j = joints(quiet, { pose: { hands: [[16, -44], [-2, -44]] }, tilt });
  const size = (r * 1.16) / 20 / (0.94 / Math.sqrt(k.s)), middle = [j.neck[0] + 0.6, j.neck[1] - 7.4], ring = K.ring(x, y, r, r, 28), art = K.place(group(figure(quiet, j, fine)), x + (flip ? middle[0] : -middle[0]) * size, y - middle[1] * size, { scale: size, flip });
  const near = (p) => dist(p, [x, y]) < r - 0.2, structures = [];
  for (const s of crisp(art, 9).structures) {
    if (s.points.every(near)) { structures.push(s); continue; }
    const { soft, ...rest } = s, line = soft ? K.smooth(s.points, r / 5, true) : s.points, points = inside(line, ring);
    if (points.length > 2) structures.push({ ...rest, points });
  }
  return group(ground && f(P.circle(x, y, r, 16), ground), { structures, lines: [] });
}

module.exports = { RED, LOOKS, STATES, POSES, person, roundel, spots };
