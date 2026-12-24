// The strangers of the letters, as Bax first meets them: each caught in a round light, as in the
// beam of his flashlight on the stair. They wear what their papers wear, so that they can be
// known again. Shapes and positions only.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, cut, folk, terrier, opalFringe, LOOKS } = require("./common");
const { flat, slight, cutOut, dashes, thread, hint } = require("./genealogy-paper");
const { set, staff, limbs } = require("./genealogy-people");
const { group, place, times } = K;
const { facet, pen, strokes, limb, circle } = P;

const DARK = "#231f26", WOOD = "#4b3a2c", LIT = "#efe0b2", RIM = "#b19a63", FAR = "#cdb67d";
const box = (x, y, w, h, tint) => flat(K.box(x, y, w, h), tint);

// ---- where the lights fall ----
const TOP = 111;
const LIGHTS = {
  mower: [322, 262, 55], deed: [822, TOP, 50], skotos: [968, TOP, 50], tramp: [1122, TOP, 50], greek: [1294, TOP, 50], trunk: [1300, 356, 56],
  fists: [845, 814, 55], candle: [995, 814, 55],
};

// A light, with a wall and a floor in it. Everything in it stands on y 0; r is its size.
function light(name, inside, { floor = 34, far = FAR, ground = "#a08a58" } = {}) {
  const [x, y, r] = LIGHTS[name], round = circle(x, y, r - 5, 24), level = y + (r * floor) / 54, k = r / 54;
  const clip = (part) => ({ ...part, structures: part.structures.map((s) => (s.points.every(([a, b]) => Math.hypot(a - x, b - y) < r - 5) ? s : { ...s, points: cut(s.points, round) })).filter((s) => s.points.length > 2) });
  return { back: group(facet(circle(x, y, r + 1.5, 20), NIGHT.sky[0]), facet(circle(x, y, r, 20), RIM), facet(round, LIT), flat(cut([[x - r, level], [x + r, level], [x + r, y + r], [x - r, y + r]], circle(x, y, r - 4, 24)), ground), clip(place(slight(inside.back, 2, 0.3), x, level, { scale: k }))), front: clip(place(slight(inside.front, 2, 0.3), x, level, { scale: k })) };
}

// ---- things ----
const mower = (x) => place(group(limbs([[[-12, -9], [-34, -42]]], 2.4, DARK), limbs([[[-34, -42], [-40, -43]]], 3, DARK), flat([[-14, -10], [14, -10], [17, -3], [-16, -3]], "#8a3b2c"), box(-8, -17, 15, 8, "#4a464f"), box(-5, -20, 9, 3, DARK), [[-12, -3.4], [12, -3.4]].map(([a, b]) => group(facet(circle(a, b, 4.6, 10), DARK), facet(circle(a, b, 1.8, 8), "#cfc5ae")))), x, 0);
const weeds = (x0, x1, seed) => { const rnd = K.dice(seed); return strokes(times(Math.round((x1 - x0) / 3), (i) => { const x = x0 + i * 3 + rnd(-1, 1); return [[x, 2], [x + rnd(-3, 3), -rnd(3, 10)]]; }), 1.5, "#5c5637"); };
const deed = (x, y, turn) => place(group(flat([[-9, -12], [9, -12], [9, 12], [-9, 12]], "#fbf7ea"), strokes([[[-6, -8], [5, -8]], [[-6, -4], [6, -4]], [[-6, 0], [3, 0]]], 1.1, "#4a4650"), facet(circle(4, 7, 3, 8), "#c4203a")), x, y, { turn });
const cup = (x, y) => group(flat([[x - 4, y - 6], [x + 4, y - 6], [x + 3, y], [x - 3, y]], "#f8f5ec"), pen([[x + 3.4, y - 5], [x + 6.4, y - 3.4], [x + 3, y - 1.4]], 1.1, { tint: "#f8f5ec", press: [1, 1] }), box(x - 3.4, y - 6, 6.8, 1.4, "#3a2517"));
const pane = (x, y, w, h, broken) => group(box(x - 3, y - 3, w + 6, h + 6, "#f8f5ec"), box(x, y, w, h, "#2c3040"), broken && flat([[x + 5, y + 9], [x + 12, y + 14], [x + 17, y + 5], [x + 18, y + 17], [x + w - 1, y + 20], [x + 19, y + 24], [x + 21, y + h - 5], [x + 14, y + 27], [x + 6, y + h - 8], [x + 9, y + 21]], "#0e0f12"), box(x + w / 2 - 1, y, 2, h, "#f8f5ec"));
const flame = (x, y, k = 1) => group(facet(P.flame(x, y, 6 * k, 14 * k), "#ff9b3c"), facet(P.flame(x, y - 1, 3 * k, 8 * k), "#fff3c4"));

// ---- the eight lights ----
const small = 0.78, old = { ...LOOKS.nick, nose: true };
const scenes = {
  // An old widow, and the mower that he may borrow.
  mower: () => ({ back: [weeds(-60, 60, 6), box(-60, -26, 26, 27, "#a8925c"), flat([[-66, -26], [-47, -40], [-28, -26]], "#8c774a")], front: [set(folk("thelma", { hip: [-3, -50], chest: [6, -78], tilt: 6, neck: [2, -4], hem: [-14, 14, -18], arms: [[[14, -62], [22, -50]], [[14, -62], [24, -54]]], legs: [[[2, -26], [4, -2]], [[-5, -26], [-6, -2]]] }), -27, 0, 0.84), mower(28), weeds(4, 46, 9)] }),
  // Martha at her own door, with a paper for him.
  deed: () => ({ back: [box(-22, -66, 40, 66, "#a58f5b"), box(-18, -62, 32, 62, "#fff6d6"), box(26, -50, 26, 26, "#b9a26a")], front: [set(folk("martha", { arms: [[[13, -66], [27, -66]], [[-8, -64], [2, -56]]], hem: [-12, 13, -27] }), -5, 0, small), deed(21, -52, 8)] }),
  // Skotos lays a dueling pistol in the fork of his stick.
  skotos: () => ({ back: [facet(circle(37, -52, 11, 14), "#f8f5ec"), facet(circle(37, -52, 7.4, 12), "#8d3a30"), facet(circle(37, -52, 3.6, 10), "#f8f5ec")], front: [staff(10, 0, 51, false), set(folk({ ...LOOKS.zwart, top: "#7a6a4e", fold: "#54472f", legs: "#4a4038", dark: "#332b25" }, { arms: [[[12, -72], [22, -80]], [[4, -68], [21, -78]]], tilt: 3 }), -17, 0, small), group(limbs([[[1, -60], [9, -61.4], [27, -61.6]]], 2.6, "#2a2530"), limbs([[[2, -60], [-1, -54]]], 3.6, WOOD), pen([[5, -60], [7, -64.4]], 1.6, { tint: "#8a857c", press: [1, 1] }))] }),
  // The tramp from an upstairs room, his crutch and his dog.
  tramp: () => ({ back: [pane(16, -66, 26, 30)], front: [set(folk(old, { hip: [-3, -48], chest: [6, -76], tilt: 10, arms: [[[14, -62], [21, -48]], [[4, -60], [15, -58]]], legs: [[[6, -24], [9, -2]], [[-6, -24], [-10, -2]]] }), -13, 0, 0.84), staff(1, 0, 45, false), flat([[-5, -54], [1, -48], [7, -54], [5, -46], [-2, -45]], "#a08d74"), place(terrier(), 27, 0, { scale: 0.56, flip: true })] }),
  // Nobody describes the Greek. The thin man beside him leaves his coffee alone.
  greek: () => { const man = set(folk("bax", { hip: [0, -46], chest: [2, -76], arms: [[[14, -62], [22, -52]], [[-6, -62], [-2, -46]]] }), 24, 0, 0.8, true), thin = set(folk({ ...LOOKS.nicholas, skin: DARK, cast: DARK, hair: DARK, top: DARK, fold: DARK, legs: DARK, dark: DARK, eyes: LIT, style: "short" }, { arms: [[[16, -66], [28, -62]], [[8, -58], [24, -52]]] }), -25, 0, 0.6); return { back: [], front: [place(group(thin, strokes([[[-21, -64], [-18.2, -64.6]]], 1.4, LIT), pen([[-6, -51], [-9, -42], [-4, -36], [-8, -28], [-3, -31], [-5, -41], [-8, -48], [-6, -43], [-2, -27], [-10, -24]], 1.3, { tint: "#f8f5ec", press: [1, 1] }), cutOut([man], 1.5).slice(0, 1).map((r) => dashes(r, { tint: "#4a3f2c", w: 1.5 })), box(-15, -26, 38, 4, WOOD), box(1, -22, 5, 22, WOOD), cup(-9, -26), cup(12, -26)), 0, 0, { flip: true })] }; },
  // Something scratches inside the trunk of the old car.
  trunk: () => ({ back: [box(-60, -78, 120, 78, "#7d6b43"), strokes(times(6, (i) => [[-60, -70 + i * 13], [60, -70 + i * 13]]), 1, "#6a5a38")], front: [box(-37, -34, 74, 34, "#2b2730"), box(-37, -34, 74, 4, "#4a4550"), box(-28, -40, 56, 7, "#0a090b"), place(group(flat([[-37, -9], [37, -9], [35, 1], [-35, 1]], "#3b3641"), strokes([[[-30, -5], [30, -5]]], 1.2, "#5e5868"), box(-6, -7, 12, 6, "#8a857c")), 0, -37, { turn: -7 }), [[-27, 0], [-7, 0], [11, 0]].slice(0, 2).map(([x], i) => group(times(4, (j) => facet(limb([[x + j * 3.6, -38], [x + j * 3.6 - 1.4, -31], [x + j * 3.6 - 0.6, -24 + (j % 2) * 2]], [2.8, 2.4, 0.9]), "#f4f0e2")))), facet(circle(13, -36.4, 2.6, 9), "#ff6a3c"), facet(circle(21, -37.2, 2.6, 9), "#ff6a3c"), box(-22, -18, 4, 9, "#8a857c"), box(18, -18, 4, 9, "#8a857c")] }),
  // Emlyn upstairs before dawn, on his way to a closed window.
  candle: () => ({ back: [pane(18, -64, 28, 40)], front: [opalFringe(set(folk("boy", { hip: [-2, -48], chest: [4, -78], tilt: 4, arms: [[[17, -66], [25, -72]], [[-10, -62], [-19, -52]]], legs: [[[12, -30], [16, -6]], [[-6, -26], [-18, -7]]] }), -9, 0, 0.84), { d: 1 }), box(8.4, -62, 3.4, 9, "#f8f5ec"), box(5.6, -53.6, 9, 2, "#8a6a34"), flame(10, -61)] }),
  // Ieuan beside the fire, and the window that he broke.
  fists: () => ({ back: [pane(-46, -66, 28, 34, true)], front: [opalFringe(set(folk({ ...LOOKS.boy, top: "#cfc3a4", fold: "#8f8367", bruise: true, w: [13.6, 10.6, 11] }, { hip: [-4, -48], chest: [4, -78], tilt: 8, arms: [[[17, -72], [28, -78]], [[12, -62], [20, -70]]], legs: [[[14, -40], [28, -30]], [[-8, -26], [-12, -2]]] }), -3, 0, 0.84), { d: 1 }), strokes([[[-30, -12], [-24, -4]], [[-38, -6], [-31, -3]], [[-20, -8], [-22, -2]]], 1.6, "#f8f5ec")] }),
};

// ---- the threads: from a light to the paper that shows who it was ----
const under = (name, dx = 0) => { const [x, y, r] = LIGHTS[name]; return [x + dx, y + Math.sqrt(r * r - dx * dx) - 2]; };
const THREADS = {
  mower: () => [[376, 262], [390, 262], [402, 276], [420, 281]],
  deed: () => [under("deed", -24), [752, 172], [672, 142], [632, 196]],
  skotos: () => [under("skotos", -24), [900, 192], [830, 176], [789, 206]],
  tramp: () => [under("tramp", -24), [1040, 208], [920, 210], [805, 226]],
  trunk: () => [[1245, 356], [1190, 356], [1140, 326], [1079, 312]],
  candle: () => [[995, 760], [995, 742], [966, 750], [966, 731]],
  fists: () => [[845, 760], [845, 750], [842, 742], [842, 731]],
};
// What is only hinted runs as far as the paper, but nothing pins it there.
const HINTS = {
  greek: () => [under("greek", -28), [1200, 214], [980, 218], [802, 256]],
  skinny: () => [under("greek", 8), [1298, 214], [1180, 246], [1080, 257]],
};

const IN = { greek: ["names"], tramp: ["strangers", "names"], skotos: ["strangers", "names"], trunk: ["names"] }, whose = (name) => IN[name] || ["strangers"];

function strangers(own) {
  const lights = Object.keys(LIGHTS).map((name) => [name, light(name, scenes[name]())]);
  return { threads: group(Object.entries(THREADS).map(([name, f]) => own(whose(name), thread(f()))), Object.values(HINTS).map((f) => own(["names"], hint(f())))), lights: group(lights.map(([name, s]) => own(whose(name), s.back, s.front))) };
}

const disc = (x, y, r) => group(facet(circle(x, y, r, 14), RIM), facet(circle(x, y, r * 0.8, 14), LIT));

module.exports = { LIGHTS, strangers, disc };
