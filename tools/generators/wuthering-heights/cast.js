// The people of Wuthering Heights, for every sheet of the set.
//
//   bust("catherine-earnshaw", { state: "last", x, y, scale, flip, head })   head and breast, looking right
//   spots(who, same options)   where eyes, crown, chin and breast are, as points of the sheet
//   within(part, [x0, y0, x1, y1])   what of a part can be seen through a window
// From the front, between two lights, Heathcliff is in cast-front.js. Small figures from head to foot, the hand at the
// window and the face behind the glass are in cast-figure.js.
//
// LOOKS and STATES cite chapter and paragraph for each trait. What has no page is not in the book, and
// is drawn plainly after the fashion of the years. Three rules hold the family together: one drawing of
// the eyes for Hindley, Catherine, Hareton and Cathy; Heathcliff's son has Edgar's face; and Hareton
// has his aunt's.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const H = require("./cast-head");
const { STYLES, HATS } = require("./cast-hair");
const D = require("./cast-dress");
const { group, times } = K;
const { mix } = H;

// ---- colours for the whole set ----
const EMBER = { white: "#ffe3ae", light: "#f5a955", mid: "#c8502a", deep: "#7d2c1a", dark: "#3a1a12" };
const MOON = { white: "#e9f0f2", light: "#c6d5de", mid: "#a9bccb", deep: "#5f7688", dark: "#26323f" };
const PEAT = { black: "#0f0c0a", ground: "#1b1612", brown: "#32271f", pale: "#5a4838" };
const STONE = { light: "#f3ebda", mid: "#e6dcc8", dark: "#b3a68e" };
const CRAG = "#dcb45c"; // for the crags after sunset and for nobody's hair
const LOVE = "#d0202e"; // the one red line

const SKIN = {
  earnshaw: { base: "#e6b792", half: "#bf875f", deep: "#7f4b31", light: "#fbdfc0", blush: "#dc8565", lip: "#b8574a" },
  weathered: { base: "#d9a277", half: "#a96f49", deep: "#693a24", light: "#f0c79c", blush: "#c8714c", lip: "#a45643" },
  linton: { base: "#f5e1d0", half: "#d3b0a0", deep: "#a0705f", light: "#fff6ec", blush: "#ecab9c", lip: "#c8746c" },
  waxen: { base: "#f1e7dc", half: "#c9b5ab", deep: "#93756c", light: "#fdf8f1", blush: "#e4bdb2", lip: "#c58d86" },
  heathcliff: { base: "#9c6743", half: "#663e28", deep: "#331c10", light: "#c48c60", blush: "#8f5337", lip: "#7a4132" },
  ashen: { base: "#ab8a72", half: "#75594a", deep: "#3a271f", light: "#cbb09a", blush: "#a07a68", lip: "#845a52" },
  faded: { base: "#efd9c4", half: "#c9a68f", deep: "#8a5f4b", light: "#fff3e4", blush: "#dfa691", lip: "#c08074" },
  sallow: { base: "#a98058", half: "#6f4f36", deep: "#3a2618", light: "#cfa679", blush: "#96694a", lip: "#83533f" },
};
const HAIR = {
  brown: { dark: "#35170a", mid: "#6a3210", light: "#a85c22", shine: "#cf8a42" },
  shag: { dark: "#2c1509", mid: "#5a2f14", light: "#9b6030", shine: "#b87d44" },
  black: { dark: "#060505", mid: "#15110f", light: "#332a26", shine: "#5a4d47" },
  straw: { dark: "#a48c5e", mid: "#d5c08d", light: "#ecdfb8", shine: "#fbf5dc" },
  yellow: { dark: "#a98a4a", mid: "#dcc079", light: "#f2e0a8", shine: "#fff6d4" },
  golden: { dark: "#a2712b", mid: "#d9a548", light: "#f1cb77", shine: "#ffecb4" },
  chestnut: { dark: "#4a2a19", mid: "#7a4a2d", light: "#a4704a", shine: "#c99a70" },
  grey: { dark: "#5c544d", mid: "#8d857c", light: "#b5aea4", shine: "#d8d2c8" },
  white: { dark: "#9c9ca0", mid: "#cfd0d1", light: "#e8e9e8", shine: "#fbfbf8" },
};
const LINEN = D.LINEN, COOL = { dark: "#a4adb4", mid: "#dbe0e1", light: "#f7f8f6" };
const STRAW = { dark: "#a98f58", mid: "#d8c08a", light: "#efdfb4", ribbon: "#5c7488", veil: "#c9d4d8" };

// ---- who they are ----
const LOOKS = {
  // Dark skin at every age (1 ¶14; 4 ¶37; 6 ¶12). Two lines between the eyes, thick brows that sink in the middle, black
  // eyes set deep (7 ¶29). Tall, upright, dark clothes, sallow cheeks half covered with black whiskers (10 ¶14–16, 40).
  heathcliff: { skin: "heathcliff", hair: "black", style: "black", long: true, face: "strong", eyes: "heathcliff", brow: "lowering", browWide: 1.06, mouth: "hard", frown: true, socket: 0.95, flush: 0.35, noseLong: 1, hook: 1, noseWide: 0.6, whiskers: true, wear: { coat: { tint: "#17151a", vest: "#26222a", collar: "high", neck: "high", w: 1.16, buttons: "#5d5661" } }, linen: { dark: "#8f8a80", mid: "#cfc9ba", light: "#ece6d8" }, headScale: 1 },
  // The bonniest eye in the parish (5 ¶5), brown ringlets (7 ¶2), thick long hair (15 ¶5), an arch of the nostril (33 ¶44).
  "catherine-earnshaw": { skin: "earnshaw", hair: "brown", style: "tresses", face: "woman", noseSize: 0.88, eyes: "earnshaw", brow: "arched", mouth: "proud", nostril: 1.5, flush: 0.62, wear: { gown: { tint: "#8b5a2b", w: 0.92, neck: "round", puff: true, sash: "#4b2d1b" } } },
  // Dark, with a square head (11 ¶3). Tall and gaunt at twenty-six, no neckerchief, shaggy hair on his shoulders, and his
  // sister's eyes with their beauty gone (13 ¶26; 17 ¶63).
  "hindley-earnshaw": { skin: "weathered", hair: "shag", style: "shaggy", face: "gaunt", eyes: "earnshaw", brow: "even", browWide: 1.15, mouth: "sulky", hollow: true, lines: "young", stubble: "#4a3426", lid: 0.24, socket: 1, wear: { coat: { tint: "#4b3626", vest: "#6a4c32", neck: "open", loose: true, w: 1.04 } } },
  // Thin, young, fresh of colour, with eyes as bright as diamonds (6 ¶3). The colour of her hair is not in the book.
  "frances-earnshaw": { skin: "linton", hair: "chestnut", style: "dressed", face: "girl", noseSize: 0.84, eyes: "bright", brow: "fine", mouth: "smile", flush: 1, hat: "cap", hatTint: { dark: "#b7ab94", mid: "#e9e0cd", light: "#fbf6ea", ribbon: "#a8644f" }, wear: { gown: { tint: "#9a6a4c", w: 0.74, neck: "kerchief", stripe: "#7c4f37" } } },
  // Brown locks and handsome features (32 ¶22), a look of Catherine that is stronger every year (31 ¶30; 33 ¶44–47).
  "hareton-earnshaw": { skin: "earnshaw", hair: "brown", style: "locks", face: "man", eyes: "earnshaw", brow: "arched", browWide: 1.35, mouth: "proud", nostril: 0.8, noseLong: 0.8, flush: 0.7, wear: { coat: { tint: "#5a3f28", vest: "#8a5a32", collar: "high", neck: "high", w: 1.04 } } },
  // Dark Earnshaw eyes, Linton skin and small features, yellow curls (18 ¶2); a broad forehead and the arch of the nostril (33 ¶44).
  "cathy-linton": { skin: "linton", hair: "golden", style: "ringlets", face: "girl", noseSize: 0.84, eyes: "earnshaw", brow: "fine", browWide: 1.15, browTint: "#7a5426", mouth: "smile", nostril: 1.1, flush: 0.85, wear: { gown: { tint: "#e3dccb", w: 0.88, neck: "high", puff: true, sash: "#52708a" } } },
  // Light hair, fair skin, great blue eyes, an even forehead (7 ¶28–30); soft features, long light hair a little curled at the temples (8 ¶17).
  "edgar-linton": { skin: "linton", hair: "straw", style: "tied", ribbon: "#2c3a48", face: "man", noseSize: 0.92, eyes: "linton", brow: "fine", browWide: 1.2, browTint: "#a98b58", mouth: "soft", flush: 0.5, linen: COOL, wear: { coat: { tint: "#5d7d95", vest: "#d8dcd6", neck: "lace", w: 0.94, buttons: "#e8ecec" } } },
  // Small and dainty, yellow hair, white skin (10 ¶53), blue dove's eyes in a waxen face (10 ¶97–98).
  "isabella-linton": { skin: "waxen", hair: "yellow", style: "dressed", face: "girl", noseSize: 0.84, eyes: "linton", brow: "fine", browTint: "#b1935a", mouth: "sulky", flush: 0.6, linen: COOL, wear: { gown: { tint: "#9fb4c4", w: 0.84, neck: "round", puff: true, sash: "#6f8aa0" } } },
  // His mother's large languid eyes (20 ¶22), thick flaxen curls (20 ¶33), as like Edgar as a younger brother (19 ¶6), a warm fur-lined cloak in July.
  "linton-heathcliff": { skin: "waxen", hair: "straw", style: "curls", face: "man", noseSize: 0.92, eyes: "linton", brow: "fine", browWide: 1.1, browTint: "#b39762", mouth: "sulky", flush: 0.32, lid: 0.34, slim: 0.95, linen: COOL, wear: { cloak: { tint: "#53687c", fur: "#c8b9a0", w: 0.84 } } },
  // A strong, active man (5 ¶2), with the great-coat in which the child came (4 ¶37).
  "old-mr-earnshaw": { skin: "weathered", hair: "grey", style: "thin", ribbon: "#2a1c14", face: "old", eyes: "plain", brow: "worn", browWide: 1.3, browTint: "#6b6058", mouth: "firm", lines: "old", socket: 0.9, wear: { greatcoat: { tint: "#6d4c31" } } },
  // The book tells of her temper and not of her face (4 ¶36–40).
  "old-mrs-earnshaw": { skin: "earnshaw", hair: "grey", style: "plain", face: "old", eyes: "plain", brow: "worn", browTint: "#6b5a4c", mouth: "thin", lines: "old", hat: "cap", hatTint: { dark: "#a89a80", mid: "#ddd2bb", light: "#f3ecdb", ribbon: "#5b3324" }, wear: { gown: { tint: "#4d3527", w: 0.84, neck: "kerchief" } } },
  // A magistrate in a crimson room (6 ¶7–9). The spectacles are his wife's.
  "old-mr-linton": { skin: "linton", hair: "white", style: "powdered", ribbon: "#1b2430", face: "old", eyes: "linton", brow: "worn", browTint: "#a8a29a", mouth: "thin", lines: "old", flush: 0.8, linen: COOL, wear: { coat: { tint: "#3f566b", vest: "#b7c2c6", neck: "lace", w: 1, buttons: "#dfe6e8" } } },
  // ---- the house and the village ----
  // As old as Hindley (17 ¶81), a ruddy face (4 ¶6), stout (27 ¶43): forty-four in 1801 and no old crone.
  "nelly-dean": { skin: "earnshaw", hair: "chestnut", style: "plain", face: "woman", eyes: "plain", brow: "even", browWide: 0.8, browTint: "#5a3a26", mouth: "smile", flush: 1.25, hat: "cap", hatTint: { dark: "#b0a48c", mid: "#e8dfcb", light: "#fbf6ea", ribbon: "#cfc2a6" }, wear: { gown: { tint: "#5d6652", w: 1, neck: "kerchief" } } },
  // A young man (25 ¶2) from the town. Nothing else is told of his looks.
  lockwood: { skin: "linton", hair: "chestnut", style: "locks", face: "man", eyes: "plain", brow: "fine", browWide: 1.2, browTint: "#5a3a26", mouth: "soft", flush: 0.7, hat: "round", hatTint: { dark: "#1f1e22", mid: "#34333a", light: "#6a6a75", ribbon: "#141317" }, wear: { coat: { tint: "#4d5a45", vest: "#cdbb8c", collar: "high", neck: "high", w: 0.98 } } },
  // Very old, hale and sinewy (1 ¶10), a vinegar face (2 ¶4), lantern jaws (13 ¶25).
  joseph: { skin: "weathered", hair: "grey", style: "thin", face: "gaunt", eyes: "plain", brow: "lowering", browWide: 0.8, browTint: "#a59c90", mouth: "thin", hollow: true, lines: "old", socket: 0.95, hook: 2, noseLong: 1.6, wear: { coat: { tint: "#4b4438", vest: "#5e5240", neck: "knot", w: 0.94, buttons: "#7c705a" } }, linen: { dark: "#6b5e4a", mid: "#a29274", light: "#c8b996" } },
  // A lusty dame with cheeks red from the fire (1 ¶20), out of doors in a scarlet shawl and a black silk bonnet (28 ¶2).
  zillah: { skin: "weathered", hair: "chestnut", style: "plain", face: "woman", eyes: "plain", brow: "even", mouth: "smile", flush: 1.5, hat: "bonnet", hatTint: { dark: "#0e0d10", mid: "#1d1b21", light: "#4d4a56", ribbon: "#2b2830" }, wear: { gown: { tint: "#6a5a4a", w: 1.04, neck: "high" }, shawl: { tint: "#a8322a", w: 0.98 } } },
  // A plain, rough man (12 ¶63).
  kenneth: { skin: "weathered", hair: "grey", style: "powdered", ribbon: "#2a2520", face: "strong", eyes: "plain", brow: "worn", browWide: 1.5, mouth: "firm", lines: "old", flush: 1, wear: { greatcoat: { tint: "#4a4a44" } } },
  // She puts her spectacles on to look at the boy (6 ¶9).
  "old-mrs-linton": { skin: "waxen", hair: "white", style: "plain", face: "old", eyes: "linton", brow: "fine", browTint: "#a59c90", mouth: "thin", lines: "old", glasses: true, linen: COOL, hat: "cap", hatTint: { dark: "#a7b0b6", mid: "#dde3e4", light: "#f8faf8", ribbon: "#6d879b" }, wear: { gown: { tint: "#7d93a5", w: 0.82, neck: "kerchief" } } },
};
// ---- how they change ----
// age is 1 for a small child, about 0.6 at thirteen, 0.3 at sixteen and 0 for whoever is grown.
const RAGS = { shirt: { vest: "#4a3a2c", w: 1 } }, FARM = { shirt: { vest: "#6b4a2e", w: 1.04 } };
const STATES = {
  heathcliff: {
    found: { age: 1, style: "mop", long: false, face: "man", noseSize: 0.76, brow: "even", browWide: 1.3, frown: false, hook: 0, mouth: "firm", whiskers: false, dirt: true, wear: RAGS }, // 1771, about seven (4 ¶37–38)
    boy: { age: 0.6, style: "mop", long: false, face: "man", noseSize: 0.86, whiskers: false, hook: 0, dirt: true, browWide: 0.84, mouth: "sulky", wear: { shirt: { vest: "#3d3129", w: 1.1 } } }, // 1777, about thirteen (7 ¶4, 26–36)
    lad: { age: 0.3, whiskers: false, dirt: true, mouth: "sulky", noseSize: 0.94, browWide: 0.94, wear: { coat: { tint: "#3a3029", vest: "#4d4035", neck: "open", loose: true, w: 1.1 } } }, // 1780, about sixteen (8 ¶22)
    returned: { age: 0.08, style: "locks", hair: "black", wear: { coat: { tint: "#1a181d", vest: "#2b2730", neck: "stock", w: 1.12, buttons: "#777080" } } }, // 1783, about nineteen (10 ¶14–16, 40)
    snow: { style: "locks", hair: "black", mouth: "bared", snow: true, wear: { coat: { tint: "#1a181d", vest: "#2b2730", neck: "stock", w: 1.12, buttons: "#777080" } } }, // March 1784 (17 ¶35)
    glitter: { skin: "ashen", mouth: "smile", hollow: true, lines: "young", glitter: true, frown: false }, // spring 1802 (34 ¶8, 21, 53)
    dead: { skin: "ashen", style: "back", mouth: "grin", hollow: true, lines: "young", frown: false, wet: true, gaze: [3, -1.6], wear: { shirt: { vest: "#cfc7b6", w: 1.08 } } }, // (34 ¶65–66)
  },
  "catherine-earnshaw": {
    child: { age: 0.9, noseSize: 0.74, mouth: "smile", curl: false, wear: { gown: { tint: "#7d5a37", w: 0.84, neck: "round", sash: "#4b2d1b" } } }, // (5 ¶5)
    grey: { age: 0.62, noseSize: 0.8, mouth: "proud", wear: { cloak: { tint: "#77777a", hood: true, w: 0.88, clasp: "#4c4c50" } } }, // November 1777, in the dairymaid's cloak (6 ¶14)
    christmas: { age: 0.55, noseSize: 0.8, style: "ringlets", hat: "beaver", hatTint: { dark: "#241a16", mid: "#3a2a22", light: "#6a4c3c", ribbon: "#8c2f2a", feather: "#efe4cd" }, mouth: "smile", wear: { gown: { tint: "#6d3a34", w: 0.86, neck: "high", plaid: ["#2f4a42", "#d3b070"] } } }, // (7 ¶2–3)
    silk: { age: 0.25, wear: { gown: { tint: "#a5672f", w: 0.9, neck: "round", puff: true, sash: "#5a321a" } } }, // 1780, fifteen (8 ¶16, 26)
    bed: { style: "tresses", flush: 1.1, mouth: "bared", hollow: true, wear: { gown: { tint: "#ddd6c8", w: 0.9, neck: "round" } }, feathers: true }, // January 1784 (12 ¶14)
    last: { skin: "faded", style: "cropped", mouth: "soft", hollow: true, flush: 0.4, gaze: [3.2, -2], lid: 0.08, wear: { gown: { tint: "#ece7da", w: 0.88, neck: "round" }, shawl: { tint: "#9b8f80", w: 0.84 } } }, // 19 March 1784 (15 ¶5)
  },
  "hindley-earnshaw": {
    child: { age: 0.7, style: "locks", hair: "shag", noseSize: 0.84, hollow: false, lines: null, stubble: null, lid: 0, mouth: "sulky", wear: { coat: { tint: "#6a4a30", vest: "#8a6a44", neck: "knot", w: 1 } } }, // (4 ¶36; 11 ¶3)
    master: { skin: "earnshaw", style: "tied", hair: "shag", ribbon: "#20160f", stubble: null, lid: 0.1, wear: { coat: { tint: "#2c2422", vest: "#7b6549", neck: "stock", w: 1.02 } } }, // 1777, twenty, thinner and pale (6 ¶4)
  },
  "frances-earnshaw": {},
  "nelly-dean": {
    young: { age: 0.12, hair: "brown", style: "ringlets", face: "girl", noseSize: 0.86, brow: "fine", browWide: 1.1, browTint: "#35170a" }, // of Hindley’s age: twenty in 1777, twenty-seven in 1784 (17 ¶81)
  },
  "edgar-linton": {
    young: { age: 0.36, noseSize: 0.9, mouth: "soft", wear: { coat: { tint: "#6d8da5", vest: "#e4e3d8", neck: "lace", w: 0.88, buttons: "#e8ecec" } } }, // 1777, fifteen (7 ¶26–30)
    portrait: { mouth: "soft", gaze: [0.8, 0], wear: { coat: { tint: "#48627a", vest: "#d8dcd6", neck: "lace", w: 0.92, buttons: "#e8ecec" } } }, // (8 ¶17)
    dying: { skin: "waxen", hollow: true, lid: 0.22, gaze: [2.6, -1.4], flush: 0.2, wear: { shirt: { vest: "#8fa1ae", w: 0.9 } } }, // 1801, thirty-nine (28 ¶26)
  },
  "isabella-linton": {
    child: { age: 0.7, style: "ringlets", noseSize: 0.76, mouth: "bared", wear: { gown: { tint: "#b7c7d1", w: 0.8, neck: "round", sash: "#6f8aa0" } } }, // 1777, eleven, at the crimson window (6 ¶7)
    flight: { style: "loose", mouth: "firm", wet: true, cut: true, flush: 0.9, wear: { gown: { tint: "#a9bac6", w: 0.84, neck: "round", puff: true } } }, // March 1784 (17 ¶6)
  },
  "hareton-earnshaw": {
    child: { age: 1, style: "mop", noseSize: 0.76, browWide: 1.1, dirt: true, mouth: "sulky", wear: RAGS }, // 1783, five (10 ¶91; 13 ¶16)
    farm: { age: 0.1, style: "mop", mouth: "firm", wear: FARM }, // eighteen to twenty-three, no coat (2 ¶10; 18 ¶22, 55)
  },
  "cathy-linton": {
    child: { age: 0.6, noseSize: 0.76, hat: "straw", hatTint: STRAW, wear: { gown: { tint: "#54708a", w: 0.86, neck: "high", sash: "#dfe5e4" } } }, // 1797, thirteen (18 ¶16)
    rose: { age: 0.24, flush: 1.15, wear: { gown: { tint: "#8fa58c", w: 0.88, neck: "high", puff: true, sash: "#e6dfcc" } } }, // 1800, sixteen (21 ¶10, 39)
    snowed: { mouth: "proud", brow: "even", browWide: 0.8, flush: 0.5, wear: { gown: { tint: "#4b5563", w: 0.88, neck: "high", puff: true, sash: "#2c343f" } } }, // November 1801 (2 ¶21)
    widow: { style: "plain", mouth: "thin", flush: 0.3, wear: { gown: { tint: "#211f24", w: 0.86, neck: "high", puff: true, sash: "#3a3740" } } }, // (30 ¶21)
  },
  "linton-heathcliff": {
    child: { age: 0.66, noseSize: 0.8 }, // 1797, twelve (19 ¶6)
    cousin: { age: 0.2, lid: 0.28, wear: { coat: { tint: "#6f8496", vest: "#cdd3cf", collar: "high", neck: "high", w: 0.88, buttons: "#e8ecec" } } }, // 1800, fifteen (21 ¶34–39)
    dying: { age: 0.1, lid: 0.42, hollow: true, flush: 0.1, socket: 0.95, wear: { shawl: { tint: "#7d8890", w: 0.84 }, shirt: { vest: "#8fa1ae", w: 0.8 } }, sweet: true }, // 1801, sixteen, with his sugar-candy (26 ¶5–7; 28 ¶8)
  },
};

const DRESS = { coat: D.coat, greatcoat: D.greatcoat, shirt: D.shirt, gown: D.gown, shawl: D.shawl, cloak: D.cloak };
const lookOf = (who, state) => {
  if (!LOOKS[who]) throw Error(`cast: nobody is called ${who}`);
  if (state && !STATES[who]?.[state]) throw Error(`cast: ${who} has no state ${state}; there are ${Object.keys(STATES[who] || {}).join(", ") || "none"}`);
  return { ...LOOKS[who], ...(state && STATES[who][state]) };
};
const { f, l } = H;
// Black whiskers that cover half of his cheeks (10 ¶16).
const whiskers = (h) => group(f([[-26, -84], [-19, -84], [-17, -70], [-9, -56], [1, -45], [5, -36], [0, -31.6], [-13, -38], [-23, -51], [-27, -68]], h.mid), f([[37.4, -73], [40.6, -69], [38, -53], [35.6, -40], [31, -36], [32, -46], [36, -58]], h.mid), K.group([[[-22, -78], [-19, -62], [-9, -48]], [[-24, -70], [-18, -54], [-6, -41]]].map((p) => l(p, 1.6, h.light)), [[[-20, -82], [-15, -64], [-3, -48]]].map((p) => l(p, 1.4, h.dark))));
const glasses = () => group([[-1.4, -78.6, 13.6], [27.6, -78.8, 10]].map(([x, y, r]) => l([...K.arc(x, y, r, 11.4, 0, 360, 18)], 1.7, "#4d5964", [1, 1])), l([[12, -80], [15, -83], [18, -80]], 1.7, "#4d5964", [1, 1]), l([[-15, -80], [-30, -82]], 1.6, "#4d5964", [1, 1]), l([[-8, -85], [-4, -87]], 1.6, "#ffffff"), l([[22, -85], [25, -87]], 1.4, "#ffffff"));

// ---- what weather, dirt and tears add ----
const at = (list, r, tint) => group(list.map(([x, y, k = 1]) => f(P.ellipse(x, y, r * k, r * k * 0.8, 7), tint)));
const dirt = (skin) => group([[[-16, -62], [-6, -60], [2, -52], [-6, -46], [-14, -52]], [[24, -104], [33, -102], [34, -96], [26, -97]], [[27, -42], [32, -46], [30, -36], [24, -34]], [[-8, -110], [2, -112], [0, -105], [-9, -104]]].map((p) => f(p, mix(skin.half, "#1d120b", 0.45))));
const flakes = (list, seed) => { const rnd = K.dice(seed); return group(list.map(([x, y, k = 1]) => f(times(9, (i) => P.polar(x, y, 7.4 * k * rnd(0.62, 1.15) * (i % 9 < 5 ? 1.25 : 0.8), i * 40)).map(([u, v]) => [u, y + (v - y) * 0.62]), "#eef4f6")), list.filter((_, i) => i % 2).map(([x, y, k = 1]) => l([[x - 6 * k, y + 2.4], [x, y + 3.6], [x + 6 * k, y + 2]], 1.6, "#a9bccb"))); };
const SNOW = { top: [[-40, -132], [-28, -141, 1.3], [-12, -146, 1.5], [6, -148, 1.4], [24, -143, 1.2], [38, -133], [-50, -112], [-46, -98, 0.8], [48, -112, 0.8], [-22, -132], [-2, -137], [16, -134], [32, -122, 0.7], [-34, -116, 0.8]], low: [[-72, 26, 1.4], [-58, 16, 1.5], [-44, 9, 1.3], [-82, 44], [40, 10, 1.3], [54, 19, 1.4], [66, 34, 1.1], [-64, 40, 0.8], [-36, 26, 0.7], [44, 30, 0.8]] };
const drops = (list) => group(list.map(([x, y]) => l([[x, y - 5], [x + 0.6, y], [x, y + 4]], 2.2, "#dcebf2", [0.1, 0.9])));
// Sugar-candy on its thread, a lump of brown crystal, and the hand that holds it to his mouth.
const candy = (skin) => group(f([[26, -40], [33, -43], [37, -34], [42, -30], [40, -21], [44, -14], [37, -8], [31, -12], [32, -21], [27, -27], [29, -34]], "#8a4f1c"), f([[28, -38], [32, -40], [35, -33], [39, -29], [37, -22], [40, -15], [36, -11], [33, -14], [34, -22], [30, -28], [31, -34]], "#d58f3a"), f([[30, -37], [33, -36], [33, -31], [30, -32]], "#ffe0a0"), f([[35, -27], [38, -26], [37, -20], [35, -21]], "#ffe0a0"),
  f([[28, -13], [36, -16], [47, -14], [52, -6], [50, 6], [44, 16], [50, 40], [30, 44], [30, 18], [25, 4]], skin.half), f([[29, -12], [36, -14.6], [46, -12.6], [50, -5], [48, 4], [40, 8], [30, 6], [27, -2]], skin.base), [[[30, -8], [40, -7], [47, -9]], [[29, -2], [39, 0], [48, -3]], [[30, 4], [38, 6], [46, 3]]].map((p) => l(p, 1.3, skin.deep)));
const extra = (k, skin) => group(k.dirt && dirt(skin), k.glitter && group(l([[-9, -76.4], [-5, -77.4]], 0.9, "#a4332a"), l([[32, -77], [34.6, -78]], 0.9, "#a4332a"), at([[-4, -82.6], [25.4, -82.4]], 2, "#ffffff"), at([[2.6, -78.4], [29.6, -78.6]], 1.1, "#ffe9c4")),
  k.cut && group(l([[-27, -60], [-22, -50], [-15, -43]], 3, "#8c1f22"), l([[-20, -46], [-19, -32], [-22, -18]], 1.8, "#8c1f22")), k.wet && drops([[-9, -60], [31, -58], [6, -112], [27, -106], [15, -30], [-14, -22], [-4, 0]]), k.sweet && candy(skin));

// Children: a rounder and shorter face with larger eyes, and a smaller body under it.
function younger(part, a, { eyes = true } = {}) {
  const grow = (p, [cx, cy], r, k) => { const d = Math.hypot(p[0] - cx, p[1] - cy); if (d >= r) return p; const w = 1 + k * (1 - (d / r) ** 2); return [cx + (p[0] - cx) * w, cy + (p[1] - cy) * w]; };
  const move = (p) => { let [x, y] = p; if (eyes) [x, y] = grow(grow([x, y], [-1.6, -78], 20, 0.24 * a), [27.4, -78], 13, 0.24 * a); if (y > -74) y = -74 + (y + 74) * (1 - 0.22 * a * Math.min(1, (y + 74) / 16)); const cheek = Math.max(0, 1 - Math.abs(y + 58) / 22); return [6 + (x - 6) * (1 + 0.07 * a * cheek), y + 15 * a]; };
  return { lines: [], structures: part.structures.map((s) => ({ ...s, points: s.points.map(move) })) };
}
// A long neck stands badly in a gown, so the head of a woman sits a little lower.
const sunk = (k) => (k.wear.gown ? 7 : 0) * (1 - (k.age || 0));
function layers(who, o = {}) {
  const k = { ...lookOf(who, o.state), ...o.change }, skin = SKIN[k.skin], h = HAIR[k.hair], face = { ...skin, browTint: h.dark, ...k }, a = k.age || 0;
  const style = STYLES[k.style](h, k), hat = k.hat && HATS[k.hat](k.hatTint || {});
  const wear = Object.entries(k.wear).map(([what, how]) => DRESS[what]({ ...(k.linen && { linen: k.linen }), ...how }));
  const flat = (part) => (a ? younger(part, a, { eyes: false }) : part), small = 1 - 0.3 * a, low = 112 * (1 / small - 1);
  // The coat of a child is drawn smaller, and longer below so that every bust ends on the same line.
  const longer = (part) => ({ lines: [], structures: part.structures.map((s) => ({ ...s, points: s.points.map(([x, y]) => [x * small, (y > 84 ? y + low * Math.min(1, (y - 84) / 28) : y) * small]) })) });
  const body = group(H.neck(skin, { wide: (k.slim ?? (["man", "strong", "gaunt", "old"].includes(k.face) ? 1.06 : 0.86)) * (1 - 0.1 * a), low: k.wear.gown ? 16 : 6 }), wear, k.snow && flakes(SNOW.low, 4), k.feathers && [[-60, 40, 20], [40, 60, -40], [-20, 88, 70], [58, 24, 10]].map(([x, y, t]) => K.place(group(f([[-12, 0], [-4, -5], [8, -3], [14, 0], [6, 4], [-4, 4]], "#ffffff"), l([[-13, 0], [13, 0]], 1, "#a9a294")), x, y, { turn: t })));
  const front = group(k.whiskers && whiskers(h), k.glasses && glasses(), extra(k, skin));
  return { back: flat(group(style.back, hat?.back)), body: a ? longer(body) : body, head: group(a ? younger(group(H.face(face), front), a) : group(H.face(face), front), flat(group(style.front, k.snow && flakes(SNOW.top, 9), hat?.front))) };
}
function bust(who, { x = 0, y = 0, scale = 1, flip = false, turn = 0, head = 0, ...o } = {}) {
  const a = layers(who, o), sink = sunk(lookOf(who, o.state)), nod = (part) => (head || sink ? K.place(part, 0, sink, { turn: head }) : part);
  return K.place(group(nod(a.back), a.body, nod(a.head)), x, y, { scale, flip, turn });
}
// Where the eyes, the crown, the chin and the breast of a bust stand on the sheet, for a line or a word that points there.
function spots(who, { x = 0, y = 0, scale = 1, flip = false, state } = {}) {
  const k = lookOf(who, state), a = k.age || 0, sink = sunk(k), put = ([u, v]) => [x + (flip ? -u : u) * scale, y + v * scale];
  return { eyes: put([13, -79 + 15 * a + sink]), crown: put([0, -142 + 15 * a + sink]), chin: put([13, -30 + 2 * a + sink]), breast: put([0, 40]), near: put([-46, -40]), far: put([46, -60]) };
}

// ---- cut to a window ----
// The points of a soft outline as straight steps, and what of a part lies inside a box.
const { structurePath } = require("../../../atlas/render/elevation");
function traced(points) {
  const out = [];
  for (const [, c, rest] of structurePath({ points, soft: true }).matchAll(/([Mlc])([^MlcZ]*)/g)) {
    const n = rest.match(/-?\d*\.?\d+/g).map(Number), [x, y] = out.at(-1) || [0, 0];
    if (c !== "c") { out.push([x + n[0], y + n[1]]); continue; }
    for (let i = 1; i <= 6; i++) { const t = i / 6, u = 1 - t, on = (j) => 3 * u * u * t * n[j] + 3 * u * t * t * n[j + 2] + t ** 3 * n[j + 4]; out.push([x + on(0), y + on(1)]); }
  }
  return out;
}
function within(part, [x0, y0, x1, y1]) {
  const cut = (pts, in_, at) => { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], a = in_(p), b = in_(q); if (a) out.push(p); if (a !== b) out.push(at(p, q)); }); return out; };
  const onX = (v) => (p, q) => [v, p[1] + ((q[1] - p[1]) * (v - p[0])) / (q[0] - p[0])], onY = (v) => (p, q) => [p[0] + ((q[0] - p[0]) * (v - p[1])) / (q[1] - p[1]), v];
  return { lines: [], structures: part.structures.flatMap((s) => {
    const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]), [a, b, c, d] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    if (a >= x0 && b >= y0 && c <= x1 && d <= y1) return [s];
    if (a >= x1 || b >= y1 || c <= x0 || d <= y0) return [];
    const { soft, ...rest } = s; let p = soft ? traced(s.points) : s.points;
    p = cut(p, (q) => q[0] >= x0, onX(x0)); p = cut(p, (q) => q[0] <= x1, onX(x1)); p = cut(p, (q) => q[1] >= y0, onY(y0)); p = cut(p, (q) => q[1] <= y1, onY(y1));
    return p.length > 2 ? [{ ...rest, points: p }] : [];
  }) };
}

module.exports = { within, spots, EMBER, MOON, PEAT, STONE, CRAG, LOVE, SKIN, HAIR, LOOKS, STATES, layers, bust, mix };
