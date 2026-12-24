// The family of the tree: everybody who is kin to Bax, or was adopted, married or made into the
// family, cut from writing paper and hand in hand. Shapes and positions only. The looks of the
// main people are in folk.js.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, folk, fox } = require("./common");
const { flat, slight, paper, strip, tape, rings, heart, hint, ribbon, dashes } = require("./genealogy-paper");
const { group, place, times } = K;
const { facet, strokes, limb } = P;

const set = (part, x, y, k, flip = false) => place(group(part), x, y, { scale: k, flip });

// ---- where everybody stands ----
const BIG = 1.9, ELDERS = 380, SONS = 674, H = 48, BUTLER = 408, ADOPTED = 545;
const KIN = {
  thelma: [485, ELDERS], martha: [603, ELDERS], zwart: [728, ELDERS], nicholas: [1046, BUTLER], mama: [176, ADOPTED],
  winker: [312, SONS], bax: [429, SONS], george: [547, SONS], millie: [668, SONS], ieuan: [847, SONS], emlyn: [957, SONS], lupine: [1076, SONS],
};
const FOLD = { women: 544, men: 488, boys: 902 };
const RINGS = [668, 281];
// The strips under their feet, from left to right.
const STAND_AT = { mama: [72, 236], winker: [180, 357], men: [365, 611], millie: [619, 733], women: [420, 667], zwart: [683, 827], nicholas: [980, 1112], boys: [782, 1022], lupine: [1030, 1360] };

// Hand in hand: one arm to each side, as in a chain cut from folded paper.
const OPEN = { chest: [0.5, -80], arms: [[[-13, -64], [-27, -51]], [[15, -63], [29.5, -52]]] };
const STAND = { legs: [[[4, -26], [6, -2]], [[-3, -26], [-6, -2]]] };
// The hide that Lupine wears.
const hide = () => group(facet([[-9, -74], [-11, -56], [-15, -34], [-12, -26], [-9, -32], [-6, -22], [-2, -30], [2, -20], [6, -30], [10, -23], [13, -33], [10, -54], [9, -76], [2, -70]], "#75604f"), facet([[-9, -74], [-11, -56], [-15, -34], [-12, -26], [-9, -32], [-6, -24], [-5, -50], [-4, -70]], "#4f3d31"),
  strokes([[[-8, -62], [-10, -54]], [[-3, -58], [-5, -49]], [[4, -62], [3, -53]], [[7, -50], [8, -41]], [[-8, -44], [-10, -36]], [[1, -44], [0, -35]], [[-2, -68], [-3, -61]]], 1.5, "#a08b74"));
// The staff of a sorcerer, which was a cane, a rest for a pistol and a crutch before.
const staff = (x, y, h, gold) => group(limbs([[[x, y], [x + 0.6, y - h]]], 2.8, "#5b4028"), limbs([[[x + 0.6, y - h], [x - 5, y - h - 9]], [[x + 0.6, y - h], [x + 6, y - h - 9]]], 2.6, gold ? "#e8bf52" : "#5b4028"));
const limbs = (list, w, tint) => list.map((p) => facet(limb(p, w, { cap: true }), tint, false));

// Winker sits beside herself as a fox. Lupine's wolf is one of the great gray and black ones, with
// a scarlet tongue and yellow eyes. It looks left and stands on y 0.
const GRAY = { coat: "#6f727c", deep: "#4d4f59", pale: "#b4b6bf", black: "#1b1a21", eye: "#f4cf3a", tongue: "#d8324a" };
const wolf = () => group(
  // the far legs and the hanging tail
  facet([[-34, -46], [-24, -40], [-37, -22], [-45, -6], [-55, -1], [-57, -5], [-48, -14], [-43, -28]], GRAY.deep, false), facet([[14, -52], [30, -46], [22, -30], [27, -15], [21, -4], [23, 0], [8, 0], [13, -6], [16, -16], [10, -30]], GRAY.deep, false),
  facet([[42, -74], [55, -68], [64, -52], [68, -32], [62, -12], [57, -6], [52, -20], [50, -38], [42, -54]], GRAY.coat), facet([[66, -36], [66, -22], [60, -8], [56, -4], [51, -20], [58, -26]], GRAY.black, false),
  // the body, the thigh and the near legs
  facet([[-46, -70], [-36, -88], [-14, -84], [14, -76], [36, -78], [50, -70], [54, -54], [44, -40], [18, -44], [-6, -36], [-26, -28], [-42, -40]], GRAY.coat, false),
  facet([[-42, -42], [-26, -28], [-6, -36], [18, -44], [26, -50], [2, -50], [-18, -50], [-30, -56]], GRAY.pale, false),
  facet([[22, -70], [44, -74], [55, -58], [48, -38], [42, -30], [49, -15], [44, -4], [47, 0], [30, 0], [35, -6], [37, -16], [28, -30], [18, -46]], GRAY.coat, false), strokes([[[24, -62], [22, -46], [31, -31]]], 1.6, GRAY.deep),
  facet([[-40, -52], [-20, -52], [-23, -26], [-25, -6], [-21, 0], [-38, 0], [-35, -6], [-36, -26]], GRAY.coat, false), facet([[-40, -52], [-32, -52], [-32, -26], [-32, -6], [-38, 0], [-35, -6], [-36, -26]], GRAY.pale, false),
  // black along the back, with a ragged edge
  facet([[-46, -92], [-34, -92], [-14, -86], [14, -78], [36, -80], [51, -71], [47, -64], [40, -70], [32, -60], [24, -68], [12, -56], [6, -66], [-6, -54], [-12, -66], [-22, -56], [-28, -70], [-38, -62], [-42, -74]], GRAY.black, false),
  // the ruff, the ears and the head, held low
  facet([[-50, -100], [-36, -94], [-30, -80], [-34, -66], [-28, -58], [-37, -54], [-36, -44], [-46, -48], [-52, -40], [-56, -52], [-64, -54], [-62, -68], [-66, -84]], GRAY.coat, false), facet([[-58, -76], [-46, -72], [-44, -60], [-46, -50], [-52, -42], [-56, -52], [-64, -54], [-63, -66]], GRAY.pale, false),
  facet([[-68, -100], [-68, -116], [-58, -104]], GRAY.black, false),
  facet([[-93, -70], [-76, -68], [-70, -62], [-76, -58], [-91, -63]], GRAY.deep, false), facet([[-91, -70], [-79, -68], [-80, -60], [-85, -50], [-90, -52], [-89, -62]], GRAY.tongue),
  facet([[-50, -102], [-62, -106], [-73, -102], [-80, -92], [-98, -87], [-103, -82], [-101, -74], [-84, -70], [-72, -64], [-60, -64], [-50, -74], [-44, -90]], GRAY.coat, false), facet([[-101, -74], [-84, -70], [-72, -64], [-60, -64], [-52, -72], [-62, -80], [-74, -80], [-86, -77]], GRAY.pale, false),
  facet([[-50, -102], [-62, -106], [-73, -102], [-79, -93], [-70, -94], [-60, -90], [-46, -84]], GRAY.black, false), facet([[-61, -101], [-55, -119], [-46, -96]], GRAY.black, false), facet([[-57, -102], [-54, -112], [-50, -99]], GRAY.deep, false),
  facet([[-105, -84], [-98, -87], [-96, -82], [-102, -79]], GRAY.black, false), facet([[-81, -90], [-73, -92], [-72, -87], [-77, -86]], GRAY.eye, false), strokes([[[-77, -91], [-76.4, -86.6]]], 1.5, GRAY.black),
  flat([[-98, -74], [-96, -68], [-94, -73.4], [-90, -72.6], [-88, -67], [-86, -71.6]], "#f8f5ec"),
);

// Her pale hairpins would be lost on paper.
const gilt = (g) => ({ ...g, structures: g.structures.map((s) => (s.tint === "#efe3c4" ? { ...s, tint: "#c98f2a" } : s)) });

const figures = {
  thelma: () => folk("thelma", { hip: [-3, -50], chest: [7, -78], tilt: 8, neck: [2, -4], hem: [-14, 14, -20], arms: [[[-6, -60], [-12, -44]], [[22, -62], [35, -56]]], legs: [[[2, -26], [4, -2]], [[-5, -26], [-6, -2]]] }),
  martha: () => folk("martha", { ...OPEN, hem: [-12, 13, -27] }),
  zwart: () => group(staff(-30, 0, 78, true), folk("zwart", { ...OPEN, arms: [[[-15, -66], [-29, -58]], [[15, -63], [29.5, -52]]] })),
  bax: () => folk("bax", { ...OPEN, ...STAND }), george: () => folk("george", { ...OPEN, ...STAND }),
  winker: () => gilt(folk("winker", { ...OPEN, hem: [-15, 15, 0] })), millie: () => folk("millie", { ...OPEN, hem: [-17, 17, -30] }),
  boy: () => folk("boy", { ...OPEN, ...STAND }), lupine: () => folk("lupine", { ...OPEN, hem: [-12, 12, -28], over: hide() }),
  mama: () => folk("mama", { chest: [1, -80], arms: [[[12, -64], [19, -53]], [[-9, -64], [2, -55]]], hem: [-15, 16, -22] }),
  man: () => folk("bax", { arms: [[[9, -66], [13, -50]], [[-6, -65], [-9, -50]]] }),
  nicholas: () => folk("nicholas", { arms: [[[14, -64], [23, -80]], [[-11, -64], [-15, -46]]] }),
};
const put = (who, id, flip, k = BIG) => set(slight(figures[who](), 0.9, 0.3), ...KIN[id], k, flip);

// The trough of which Nick tells. It is only thought of, so it has no more than an outline.
const TROUGH = [[-46, -23], [46, -23], [38, 0], [-38, 0]];
const trough = (x, y) => { const ring = TROUGH.map(([a, b]) => [x + a, y + b]); return { whole: flat(ring, ICE.paper), line: dashes(ring, { on: 6, off: 4, w: 2, tint: "#6b5138" }) }; };

// Where the brothers were parted the strip is torn, and the words stand on the torn piece.
const TORN = [640, 495, 453];
function ties(own) {
  const [x, y] = RINGS, [t0, t1, ty] = TORN;
  return group(
    // From the photograph to the two girls, and from the couple to their two pairs of sons.
    own(["truth"],
      strip([[368, 150], [FOLD.women, 150], [FOLD.women, 276]], { seed: 21 }),
      strip([[t1, ty + 6], [t1, SONS - 108]], { seed: 33 }), strip([[t0, ty], [t1 - 6.5, ty]], { w: 21, torn: { 0: "from" }, write: false, tones: [ICE.crease, ICE.crease] }),
      strip([[675, 452], [652, 453]], { torn: { 0: "to" }, write: false }), strip([[675, 452], [894, 462], [901, SONS - 108]], { seed: 35 }),
      strip([[x + 3, y + 4], [675, 458]], { seed: 37 })),
    strip([[208, 470], [472, 448], [480, SONS - 110]], { seed: 41, tones: [ICE.crease, ICE.paper] }),
    own(["names"], hint([[811, 338], [860, 316], [935, 336], [990, 382]])),
  );
}
function signs(own) {
  return group(tape(481, 500, 4), tape(234, 467, -5), own(["truth"], rings(...RINGS)), rings(609, SONS - 107), ribbon(73, ADOPTED + H + 1, 1, -1), heart(371, SONS - 107, 1.1), heart(1016, SONS - 104, 1.1));
}

function family(own) {
  const told = trough(1046, BUTLER + 1);
  const thelma = put("thelma", "thelma"), girl = put("martha", "thelma"), martha = put("martha", "martha", true), blank = set(figures.man(), 120, ADOPTED, 1.42);
  const men = group(put("bax", "bax"), put("george", "george", true)), boys = group(put("boy", "ieuan"), put("boy", "emlyn", true));
  const vixen = set(fox(), 236, SONS + 2, 1.04), pack = set(wolf(), 1266, SONS + 2, 1.14);
  return group(
    ties(own),
    own(["truth", "names"], paper(put("zwart", "zwart", true), { other: true, stand: [...STAND_AT.zwart, ELDERS, H] })), own(["truth"], paper(group(thelma, martha), { over: girl, fold: FOLD.women, stand: [...STAND_AT.women, ELDERS, H] })),
    paper(group(put("winker", "winker"), vixen), { other: true, stand: [...STAND_AT.winker, SONS, H] }), paper(put("millie", "millie", true), { stand: [...STAND_AT.millie, SONS, H] }), own(["truth"], paper(men, { fold: FOLD.men, stand: [...STAND_AT.men, SONS, H] })),
    paper(group(pack, put("lupine", "lupine", true)), { other: true, stand: [...STAND_AT.lupine, SONS, H] }), own(["truth"], paper(boys, { other: true, fold: FOLD.boys, stand: [...STAND_AT.boys, SONS, H] })),
    paper([], { margin: 7, over: blank }), paper(put("mama", "mama", false, 1.42), { margin: 7, stand: [...STAND_AT.mama, ADOPTED, H] }),
    own(["names"], paper(put("nicholas", "nicholas", true, 1.36), { margin: 7, other: true, over: told.whole, stand: [...STAND_AT.nicholas, BUTLER, H] }), told.line),
    signs(own),
  );
}

module.exports = { KIN, FOLD, STAND_AT, TORN, ELDERS, SONS, BUTLER, ADOPTED, H, family, set, staff, limbs };
