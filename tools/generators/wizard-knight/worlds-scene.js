// All that is painted on the sheet of the seven worlds, from the back to the front.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { THINGS } = require("./cast-body");
const W = require("./worlds-well");
const H = require("./worlds-heights");
const D = require("./worlds-depths");
const R = require("./worlds-rock");
const { LEGS, GLAS, thread, turns } = require("./worlds-way");
const { VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { flat, bound } = W;

const DOWN = "Down to the fire and up to Skai", LOW = "To the most low god and back", GODS = "Gods to those below", SETR = "The dragon who made himself a god";
const CRATER = [1284, 264];

// Where the sun of Mythgarthr falls on the old man Garsecg, something vast and dark walks in his
// place, blue and gold, not quite a snake and not quite a bird (I ch. 26).
const shadow = (x, y, s) => K.place(K.group(flat([[-6, 0], [-22, -10], [-34, -26], [-30, -46], [-44, -66], [-72, -72], [-104, -62], [-92, -84], [-70, -98], [-44, -96], [-24, -82], [-14, -98], [-16, -118], [-28, -124], [-46, -120], [-34, -132], [-30, -142], [-20, -134], [-8, -136], [4, -124], [6, -104], [0, -84], [16, -92], [34, -112], [62, -122], [96, -112], [122, -92], [100, -92], [92, -78], [76, -82], [66, -66], [50, -70], [38, -52], [30, -30], [42, -16], [58, -12], [70, -20], [72, -34], [83, -20], [76, -2], [56, 7], [30, 6]], "#2c3f94"), [[[-30, -46], [-62, -84], [-90, -82]], [[-26, -76], [-60, -92]], [[30, -52], [62, -96], [112, -98]], [[34, -72], [62, -114]], [[-20, -14], [-12, -50], [-4, -84], [-4, -120]], [[20, -4], [50, -1], [72, -14]]].map((q) => l(q, 1.8, "#e2b13a")), l([[-24, -130], [-17, -128]], 2.6, "#f6d98a", [1, 1])), x, y, { scale: s });
// The stone table on which he burns an elk to the gods of Kleos (I p. 282).
const altar = (x, y) => K.group(flat([[x - 3, y - 11], [x - 7, y - 24], [x, y - 36], [x - 5, y - 52], [x + 4, y - 68], [x + 3, y - 50], [x + 8, y - 36], [x + 3, y - 24], [x + 5, y - 11]], "#f3efe4"), bound([[x - 9, y], [x - 9, y - 7], [x - 5, y - 7], [x - 5, y]], "#a39a8c"), bound([[x + 5, y], [x + 5, y - 7], [x + 9, y - 7], [x + 9, y]], "#a39a8c"), bound([[x - 12, y - 7], [x - 12, y - 10], [x + 12, y - 10], [x + 12, y - 7]], "#c3bbab"), F(P.flame(x, y - 10, 8, 11, 1), "#ee7a2c"));

// Parka sits and spins; the thread runs from the distaff to her hand and down to the spindle (I p. 28).
function spinner(x, y, s) {
  const at = { x, y, scale: s, pose: "sit" }, { hand, far } = C.spots("parka", at), top = [hand[0] + 17 * s, hand[1] - 21 * s];
  return K.group(F([[x - 22 * s, y + 2], [x - 19 * s, y - 20 * s], [x - 8 * s, y - 27 * s], [x + 9 * s, y - 25 * s], [x + 12 * s, y + 2]], "#8d7563"), C.person("parka", { ...at, hold: () => K.place(THINGS.distaff(), 0, 0, { turn: 62 }) }),
    l([top, [far[0] + 15 * s, far[1] - 4 * s], [far[0] + 22 * s, y - 9 * s]], 1.1, "#ffffff", [1, 1]), F([[far[0] + 22 * s, y - 14 * s], [far[0] + 26 * s, y - 8 * s], [far[0] + 22 * s, y - 1], [far[0] + 18 * s, y - 8 * s]], VELLUM.white));
}
// He drives the Earl Marshal before him with the point of his sword (II p. 850). By then his hair
// is thin, and he has his mail and nothing over it.
const driven = (x, y, s) => K.group(C.person("escan", { x: x - 47 * s / 0.52, y: y - 1, scale: s * 0.96, flip: true, pose: "walk" }), C.person("able", { state: "whitened", x, y, scale: s, flip: true, pose: "point", hold: () => K.place(THINGS.sword(46), 0, 0, { turn: 112 }) }));
// Alvit has caught him: he sits before her with her arm round him, and his head comes up to her chin (I p. 429).
function caught(x, y, s) {
  const seat = { hip: [0, -62], chest: [-2, -90], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[34, -78], [8, -72]] }, before = { hip: [18, -60], chest: [20, -87], legs: [[[37, -56], [36, -32]], [[34, -54], [30, -28]]], hands: [[40, -70], [36, -64]], tilt: -6 };
  return K.place(K.group(C.horse({ rider: "alvit", riderPose: seat }), C.person("able", { state: "falling", x: 0, y: -44, scale: 0.98, pose: before, hold: null, fine: true }),
    F(P.limb([[-9, -157], [-8, -137], [13, -127], [27, -127]], [12, 11, 9, 7]), "#cdd9e0"), F(P.ellipse(31, -127, 5, 4, 8), "#f3d2b0")), x, y, { scale: s, flip: true });
}

// The Valfather. The lid is shut over the eye that he lacks, and one is to see it from afar (I p. 280).
function oneEyed(x, y, s) {
  const at = { state: "king", x, y, scale: s, fine: true }, [a, b] = C.spots("valfather", at).eye, c = [a + 2.9 * s, b + 0.4 * s];
  return K.group(C.person("valfather", at), f(P.ellipse(...c, 3.3 * s, 2.6 * s, 9), "#a8714f"), l([[c[0] - 3.2 * s, c[1] - 0.4 * s], [c[0], c[1] + 1.3 * s], [c[0] + 3 * s, c[1] - 0.4 * s]], 1.6 * s));
}

function parts() {
  const own = (names, ...p) => K.belongs(names, ...p);
  return {
    night: W.night(), cabin: own(DOWN, W.cabin(76, 706)), mouth: W.mouth(), skaiBehind: H.skaiBehind(), castle: own([DOWN, GODS, SETR], H.castle(398, 82, 0.86)),
    mythAir: H.mythAir(), dream: H.dreamHill(142, 292), mythGround: H.mythGround(), wood: H.poolWood(800, 296),
    ring: own(DOWN, thread([LEGS.coast, LEGS.voyage.slice(0, -4)])), grotto: own(DOWN, H.grotto(984, 318)), things: H.mythThings(), hut: own(GODS, H.hut(736, 297)), pavilion: own(GODS, H.pavilion(900, 300), C.mani({ x: 919, y: 304, scale: 0.42, pose: "sit" })), altar: own(GODS, altar(772, 300)),
    aelfAir: D.aelfAir(), fieldsAbove: D.fieldsAbove(), aelfGround: D.aelfGround(), garden: K.place(D.garden(0, 0), 1062, 583, { scale: 0.62 }), muspelAir: D.muspelAir(), forestAbove: D.forestAbove(), flier1: own([DOWN, SETR], D.flier(548, 692, 1.05)), flier2: own([DOWN, SETR], D.flier(800, 676, 0.8, true)), wyrm: own([DOWN, SETR], D.wyrm(908, 768)), muspelGround: D.muspelGround(), nifl: D.niflheim(),
    rockL: R.side(-1), rockR: R.side(1), grip: W.grip(), abyss: own([DOWN, GODS, SETR], D.abyss()), cave: R.cave(), stair: own(LOW, R.stair()), crevice: own(LOW, R.crevice()),
    mountain: own(DOWN, H.fireMountain(1284, 394), R.pipe(CRATER)), pipe: own(DOWN, thread([LEGS.voyage.slice(-5), LEGS.pipe, LEGS.climb])),
    way1: own(DOWN, thread([[...LEGS.slope, ...LEGS.cliff.slice(1)], [...LEGS.wood, ...LEGS.ship.slice(1)], [...LEGS.sea, ...LEGS.shore.slice(1)], [...LEGS.deep], LEGS.swim])),
    thortower: own(LOW, H.thortower(1194, 394)), way2: own(LOW, thread([[...LEGS.cellar, ...LEGS.stairs.slice(1), ...LEGS.crevice], LEGS.beach])), island: own(DOWN, H.bluestone(166, 394)), ship: own(DOWN, H.ship(344, 334, 0.8)),
    ghosts: own(SETR, H.ghost(668, 566, 0.7), H.ghost(742, 570, 0.86, true), H.ghost(802, 566, 0.6)), tower: own([DOWN, GODS, SETR], D.tower(GLAS.x, GLAS.top, GLAS.foot)), way3: own(DOWN, turns()),
    shadow: own([GODS, SETR, DOWN], shadow(646, 296, 0.78)), isle: own([DOWN, GODS], D.isle(GLAS.x, GLAS.top - 2)), garsecg: own([DOWN, GODS, SETR], C.person("garsecg", { x: 600, y: 303, scale: 0.42 })),
    michael: own([DOWN, GODS], C.person("michael", { x: 838, y: 303, scale: 0.44, pose: "stand" })), grengarm: own(DOWN, C.dragon("grengarm", { x: 1077, y: 342, scale: 0.3, pose: "coil", flip: true })),
    skaiFront: H.skaiFront(), spring: H.spring(232, 166), way4: own(DOWN, thread([LEGS.griffin, LEGS.ride])), valfather: own(GODS, oneEyed(556, 154, 0.88)), alvit: own([DOWN, SETR], caught(902, 134, 0.48)),
    kulili: own([DOWN, GODS, SETR], C.kulili({ x: 306, y: 760, r: 25, threads: 17 })), parka: spinner(158, 508, 0.66),
    // The Earl Marshal comes out of the stairs, and he sits by the sea for ever (II p. 855).
    driven: own(LOW, driven(1140, 643, 0.54)), stays: own(LOW, C.person("escan", { x: 866, y: 592, scale: 0.46, flip: true, pose: "sit", fine: false })),
    low: own(LOW, C.person("escan", { x: 786, y: 932, scale: 0.44, flip: true, pose: "kneel", fine: false }), C.person("able", { state: "whitened", x: 818, y: 930, scale: 0.46, flip: true, pose: "stand", fine: false })),
  };
}
const scene = () => K.group(Object.values(parts()));

module.exports = { scene, parts };
