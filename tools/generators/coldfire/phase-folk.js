// The people of "One Street". Those with a name come from the cast; the others are plain folk of Jaggonath, and what they
// carry is what they had in their hands when the siren went (BSR Ch. 5).
"use strict";

const L = require("./phase-light");
const { K, P, C, group, times, strokes, f, flat, l, many, quad, GROUND, EARTH, mix } = L;
const { GOLD, LAMP } = C.TINT;

const G = GROUND + 2;
const plain = (over) => ({ s: 0.94, w: [20, 15, 16], skin: ["#c99a72", "#8a6549"], hair: "#4a3324", sheen: "#7a583c", style: "straight", face: "soft", top: "#7a5a4a", hose: "#4a3a36", boot: "#2c211e", tail: 0.3, belt: "#3a2a24", stands: {}, ...over });
const WOMAN = { woman: true, s: 0.9, w: [18, 12.6, 15.6], arm: 0.86, style: "knot", gown: true, tail: 0.94, flare: 6 };
const CHILD = { s: 0.6, w: [17, 13, 14], arm: 0.8, thigh: 0.78, headScale: 1.3, tail: 0.3 };

// ---- noon ----
// Nothing is out in the light of the sun that should not be, so a child may play in the street.
function noon() {
  const hoop = [170, G - 26, 24];
  return group(
    C.person(plain({ ...WOMAN, hair: "#5b3a24", sheen: "#93683f", top: "#3f7f86", hose: "#3f7f86", belt: "#f4ead2", collar: "#f4ead2" }), { x: 46, y: G, scale: 1, light: "day", from: [0.4, -1], hands: [[17, -60], [15, -54]], head: 8, hold: { near: basket() } }),
    flat(P.limb([...P.circle(...hoop, 24), P.circle(...hoop, 24)[0], P.circle(...hoop, 24)[1]], times(26, () => 4)), "#7a4a2a"),
    C.person(plain({ ...CHILD, hair: "#b8742e", sheen: "#e8b060", style: "rumpled", top: "#c8503c", hose: "#5a6b80" }), { x: 124, y: G, scale: 1, light: "day", from: [0.4, -1], hip: [0, -51], chest: [7, -80], feet: [[22, -7], [-22, -14]], turn: [-14, 50], hands: [[34, -70], [-20, -66]], head: -4, hold: { far: stick() } }));
}
const basket = () => group(f([[-13, 2], [13, 2], [9, 16], [-9, 16]], "#a9763f"), l([[-12, 3], [0, -9], [12, 3]], 2, "#7a4a2a", [1, 1]), many([[-7, 0], [0, -2], [7, 0]].map(([x, y]) => P.circle(x, y, 4.4, 8)), "#d9622c"));
const stick = () => l([[0, 2], [6, 16]], 2.6, "#7a4a2a", [1, 1]);

// ---- in the shop ----
function shop(y) {
  return {
    behind: group(C.person("ciani-faraday", { x: 372, y, scale: 0.94, flip: true, light: "lamp", from: [-0.2, -1], hands: [[35, -58], [27, -54]], head: 6 }), C.person("senzei-reese", { x: 412, y, scale: 0.92, flip: true, light: "lamp", from: [-0.6, -0.8], head: 12 })),
    before: C.person("damien-vryce", { state: "wool", x: 262, y, scale: 0.94, light: "lamp", from: [1, -0.6], chest: [5, -81], hands: [[36, -57], [30, -52]], head: 14 }),
  };
}

// ---- the siren ----
// She takes him by the hand, and he has his parcels under the other arm.
const FLEE = { x: 508, y: G, scale: 0.98, shared: true, light: { tint: "#9fdcff", much: 0.42 }, from: [1, -0.5] }, GRIP = [23, -54];
function running() {
  const parcels = group(f([[-13, -4], [5, -8], [9, 6], [-9, 11]], "#b79a6c"), l([[-4, -6], [0, 9]], 1.6, "#6d4334", [1, 1]), f([[-9, 8], [8, 5], [10, 15], [-7, 18]], "#7b5f8c"));
  return group(
    C.person("damien-vryce", { ...FLEE, hip: [-9, -50], chest: [-3, -80], feet: [[12, -4], [-27, -9]], turn: [-6, 34], hands: [GRIP, [-17, -52]], head: -4, over: null, hold: { near: parcels } }),
    C.person("ciani-faraday", { ...FLEE, hip: [47, -47], chest: [54, -74], feet: [[68, -5], [30, -8]], turn: [-10, 36], hands: [[70, -62], GRIP], elbows: [-1, 1], head: -8 }));
}
const plate = () => group(f(P.ellipse(0, -2, 13, 4, 12), "#e8eef4"), f(P.ellipse(-1, -5, 7, 3.4, 9), "#a9763f"));
const cards = () => group([-26, -9, 8, 25].map((a) => K.place(flat(quad(-3.6, -16, 7.2, 13), "#f6f2e6"), 0, 0, { turn: a })), [-26, 8].map((a) => K.place(flat(P.diamond(0, -10, 1.8, 2.6), "#c8503c"), 0, 0, { turn: a })));
const sheets = () => group(flat([[-3, -13], [9, -15], [11, 3], [-1, 5]], "#cfe0ee"), flat([[-8, -11], [4, -13], [6, 5], [-6, 7]], "#f2f6fa"), strokes([[[-5, -7], [3, -8.4]], [[-4.6, -3], [3.4, -4.4]], [[-4, 1], [4, -0.4]]], 1, "#5d6f8a"));
function crowd() {
  const at = { y: G, flip: true, light: { tint: "#9fdcff", much: 0.42 }, from: [-1, -0.5] };
  return group(
    C.person(plain({ w: [25, 24, 20], belly: 3, s: 0.98, face: "strong", style: "cropped", hair: "#6b5a4a", beard: "#6b5a4a", top: "#6b4b45", hose: "#3a3444", vest: "#8a7f70", tail: 0.16 }), { ...at, x: 752, scale: 0.98, chest: [-6, -80], feet: [[14, -4], [-10, -4]], hands: [[24, -66], [21, -88]], open: [0, 1], head: -12, hold: { far: plate() } }),
    C.person(plain({ ...WOMAN, hair: "#2a1d22", sheen: "#5b4552", top: "#8a4358", hose: "#8a4358", belt: "#d8c8a8" }), { ...at, x: 794, scale: 0.98, hands: [[21, -66], [16, -60]], head: 8, hold: { near: cards() } }),
    C.person(plain({ ...CHILD, hair: "#c98a4a", sheen: "#f0c080", style: "straight", top: "#4f7d6a", hose: "#39485a" }), { ...at, x: 832, scale: 1, chest: [-1, -80], hands: [[12, -62], [8, -58]], head: -14, hold: { near: sheets() } }));
}

// ---- those who are at home ----
// Senzei had almost gone on Working through the siren. Now the crystal falls and he weeps (BSR Ch. 5).
const weeping = (x, y) => C.person("senzei-reese", { x, y, scale: 0.8, light: "lamp", from: [1, -0.6], hip: [-8, -27], chest: [3, -52], feet: [[19, -4], [13, -4]], knees: [1, 1], hands: [[19, -56], [16, -52]], elbows: [1, 1], head: 44 });
// The Patriarch with his cup at the window of a house that needs no ward (BSR Ch. 5).
const cup = () => group(f([[-4, -7], [5, -7], [3, 0], [-2, 0]], "#ffffff"), l([[-6, 1], [7, 1]], 1.8, "#ffffff", [1, 1]));
const patriarch = (x, y) => C.person("patriarch-jaxom", { state: "silk", x, y, scale: 0.84, flip: true, light: "lamp", from: [0.6, -0.8], hands: [[18, -66], [9, -58]], head: 0, hold: { far: cup() } });
// Bound sunlight in a crystal flask. He holds it up, and all the vault is gold with it (BSR Ch. 13).
const flask = () => group([26, 17].map((r) => P.glow(P.circle(0, -12, r, 14), "#ffe9a0")), flat([[-3, -24], [3, -24], [3, -18], [8, -11], [6, 0], [-6, 0], [-8, -11], [-3, -18]], "#fff6d2"), flat([[0, -18], [5, -11], [3, -2], [-3, -2], [-5, -11]], "#ffc83c"), flat(quad(-3.6, -28, 7.2, 4), GOLD.dark));
function fire(x0, x1, y) {
  return group(C.person("damien-vryce", { state: "wool", x: x0, y, scale: 0.92, light: "lamp", from: [1, -0.5], hands: [[31, -66], [22, -58]], open: [1, 0], head: -8 }), C.person("patriarch-jaxom", { state: "silk", x: x1, y, scale: 0.92, flip: true, light: "lamp", from: [-1, -0.5], hands: [[34, -88], [18, -62]], head: -4, hold: { far: flask() } }));
}
// He sits on the wide ledge of his window to watch the darkness pass (BSR Ch. 8).
const watcher = (x, y) => group(C.person("damien-vryce", { state: "night", x, y, scale: 0.9, flip: true, light: { tint: "#b08cf0", much: 0.4 }, from: [-1, 0.2], hip: [0, -9], chest: [-2, -40], feet: [[33, -4], [24, -4]], knees: [1, 1], hands: [[24, -28], [16, -24]], head: 14 }), f([[x - 16, y - 14], [x - 4, y - 20], [x + 8, y - 17], [x + 12, y - 2], [x + 8, y], [x - 18, y]], "#a99a80"), l([[x - 14, y - 4], [x + 2, y - 7], [x + 10, y - 3]], 1.4, "#6f624e"));

// ---- the stranger ----
// He bows, and shows her what the night is with an open hand. She is drawn to it, and he holds her back with a word (BSR Ch. 3).
function stranger(x0, x1) {
  return group(
    C.person("narilka-lessing", { state: "evening", x: x0, y: G, scale: 1.06, light: { tint: "#cdbcf2", much: 0.5 }, from: [1, 0.2], chest: [2, -82], hands: [[14, -60], [10, -56]], head: 12 }),
    C.person("gerald-tarrant", { state: "stranger", x: x1, y: G, scale: 1.06, flip: true, light: { tint: "#cdbcf2", much: 0.5 }, from: [1, -0.2], chest: [2, -82], hands: [[27, -42], [-5, -52]], open: [1, 0], head: 7 }));
}

module.exports = { G, noon, shop, running, crowd, weeping, patriarch, fire, watcher, stranger };
