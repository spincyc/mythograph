// Who stands on the ridge of "Three Harvest Moons" when nobody has chosen a tour, and the two who sit by the fire in the corner.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const G = require("./timeline-ground");
const { small, pony } = require("./cast-small");
const { group, times, dice, box } = K;
const { f, l, mix } = L;
const on = (x, dy = 2) => G.top(x) + dy;
const who = (name, x, high, more = {}) => small(name, { x, y: on(x), high, ...more });

// He walks sixty miles home with a child bundled up in his great-coat (Ch. 4, ¶36-37).
const home = () => group(who("old-mr-earnshaw", 70, 60, { pose: "walk" }), f([[76, on(70) - 40], [84, on(70) - 43], [90, on(70) - 37], [89, on(70) - 27], [81, on(70) - 23], [75, on(70) - 28]], "#7d5a3b", true), f(P.circle(87.6, on(70) - 41, 5, 9), "#8a5a3c", true), f([[82, on(70) - 42], [84, on(70) - 47], [90, on(70) - 47.6], [93, on(70) - 43], [88, on(70) - 43.6]], "#0c0a0c", true));
// "there lighted from a handsome black pony a very dignified person" in a feathered beaver and long riding-habit (Ch. 7, ¶2).
const BLACK_PONY = { "#46352a": "#1a1920", "#6a5240": "#3b3b46", "#241a15": "#0b0a0e", "#120d0b": "#0d0c11" };
const plume = () => group([[[-7, -96], [-9.6, -90], [-7.6, -85], [-9.4, -80]], [[-3.6, -95], [-5.4, -89], [-3.6, -84], [-5, -79]]].map((p) => l(p, 3.6, "#7a4f30", [1, 0.6])), f([[-3, -108], [-5, -118], [-12, -126], [-22, -128], [-31, -122], [-34, -112], [-28, -117], [-21, -119], [-14, -116], [-10, -108]], "#efe4cd", true), P.strokes([[[-5, -109], [-12, -119], [-22, -122], [-31, -116]]], 1.6, "#b9a583"), l([[-6, -104], [11, -106]], 3.2, "#a8322a", [1, 1]));
// Side-saddle pommel, dark leather seat, and a long cloth habit skirt falling over the near side of the black pony.
const sidesaddle = () => group(
  f([[-15, -67], [10, -68], [14, -63], [-14, -61]], "#2a1b14", true),
  f([[-11, -63], [11, -64], [20, -52], [18, -32], [10, -22], [-6, -20], [-22, -23], [-25, -38], [-17, -56]], "#6d3a34", true),
  f([[-11, -63], [-2, -62], [-8, -36], [-6, -20], [-22, -23], [-25, -38], [-17, -56]], "#44221e", true),
  f([[4, -61], [11, -62], [18, -48], [15, -28], [10, -23], [8, -44]], "#8e5148", true),
  f([[13, -24], [19, -22], [19, -19], [11, -20]], "#141114"),
  l([[16, -66], [30, -67], [48, -74]], 1.8, "#3e2c22", [1, 1])
);
const lady = () => {
  const horse = pony(184, on(184), 52, { tint: "brown" });
  const black = { lines: horse.lines, structures: horse.structures.map((s) => ({ ...s, tint: BLACK_PONY[s.tint] || s.tint })) };
  const rider = K.place(group(small("catherine-earnshaw", { state: "christmas", pose: "ride", high: 88, y: -32 }), sidesaddle(), plume()), 184, on(184), { scale: 0.52 });
  return group(black, rider);
};
// Subtle thumb and fingers for prominent hands at rest (pointing, reaching, or by the fire).
const hand = (x, y, s = 1, { flip = false, tint = "#e6b792" } = {}) => K.place(group(f([[0, -1.6], [3.6, -2.2], [5.4, -1.4], [5.4, -0.4], [3.4, -0.2], [5.2, 0.5], [4.8, 1.4], [2.8, 1.3], [4.2, 2.2], [3.6, 2.9], [0, 1.8]], tint), f([[0.6, -1.5], [2.4, -3.5], [3.4, -3], [2.2, -1]], tint)), x, y, { scale: s, flip });
// Nelly is raking hay when the girl comes running across the meadow (Ch. 8, ¶2). She is twenty-one, with brown hair under her cap.
const rake = (x, y, turn) => K.place(group(l([[0, 0], [0, -46]], 2.2, "#8d6a45", [1, 1]), l([[-8, 0], [8, 0]], 2.6, "#8d6a45", [1, 1]), P.strokes(times(5, (i) => [[-7 + i * 3.5, 0], [-7 + i * 3.5, 5]]), 1.5, "#8d6a45")), x, y, { turn });
const news = () => group(who("nelly-dean", 270, 50, { state: "young", pose: "stand" }), rake(286, on(286) - 3, -26), who("cathy-linton", 306, 42, { pose: "run", flip: true, hat: "cap", change: { hair: "chestnut", age: 0.4, hatTint: { mid: "#e8dfcb", dark: "#b0a48c" }, wear: { gown: { tint: "#9a6a4c" } } } }));
// She calls for him by the wall, without a shawl, and he is gone down the other side (Ch. 9, ¶108-109).
const calling = () => group(who("catherine-earnshaw", 338, 46, { state: "silk", pose: "point", flip: true }), hand(325, on(338) - 30.5, 0.65, { flip: true }));
const gone = () => who("heathcliff", 480, 48, { state: "lad", pose: "walk" });
// "Nelly, is that you?" She has come from the garden with a basket of apples (Ch. 10, ¶13). She is twenty-six here.
const back = () => group(who("heathcliff", 576, 66, { state: "returned" }), who("nelly-dean", 616, 52, { state: "young", pose: "point", flip: true }), hand(601.5, on(616) - 32.8, 0.72, { flip: true }), f([[634, on(642)], [631, on(642) - 10], [652, on(642) - 10], [649, on(642)]], "#8d6a45"), f(P.joined([[635, 11], [641, 13], [647, 11]].map(([x, d]) => P.circle(x, on(642) - d, 3.6, 7))), "#b4442f"));
// Sunday, the bells still ringing (Ch. 15, ¶5-7), and Friday, when he is alone there with a spade (Ch. 29, ¶18).
const embrace = () => group(who("catherine-earnshaw", 740, 52, { state: "last", pose: "stand" }), who("heathcliff", 758, 58, { state: "returned", pose: "stand", flip: true }));
const spade = (x, y, h, turn) => K.place(group(l([[0, 0], [0, -30]], 2.4, "#8d6a45", [1, 1]), l([[-3.6, -30], [3.6, -30]], 2.2, "#8d6a45", [1, 1]), f([[-4, -1], [4, -1], [3.6, 8], [0, 11], [-3.6, 8]], "#aab4ba")), x, y, { scale: h / 34, turn });
const digging = () => { const g = (x, d) => [x, on(x) + d]; return group(f([[836, on(840)], [842, on(840) - 4], [864, on(860) - 4], [870, on(868)], [862, on(862) + 5], [842, on(842) + 5]], "#0d0b0e", true), f([[796, on(800)], [802, on(800) - 10], [812, on(810) - 13], [820, on(816) - 8], [824, on(822)]], "#4b372a", true), who("heathcliff", 834, 54, { state: "snow", pose: "dig" }), spade(...g(852, -20), 30, -50)); };
// Edgar takes her with him a mile or so, on rare occasions (Ch. 18, ¶3).
const walk = () => group(who("edgar-linton", 896, 54, { pose: "walk" }), who("cathy-linton", 918, 38, { state: "child", pose: "walk", change: { age: 1 }, hat: null }));
// Three in the morning, under the harvest moon (Ch. 28, ¶31).
const homecoming = () => who("cathy-linton", 1128, 48, { state: "snowed", pose: "run", flip: true });
// "I sank up to the neck in snow" is the way home; this is the way there (Ch. 2, ¶2-5).
const guest = () => group(who("lockwood", 1178, 52, { pose: "trudge", flip: true }));
const last = () => who("lockwood", 1306, 50, { pose: "bowed" });

// They are to be married on New Year's Day, and the land is theirs again (Ch. 34, ¶75).
const pair = () => group(small("hareton-earnshaw", { x: 1340, y: 892, high: 54, pose: "walk" }), small("cathy-linton", { x: 1360, y: 892, high: 50, pose: "walk" }));

// ---- by the fire ----
// Nelly brings a basket of work and sits down (Ch. 4, ¶33). Lockwood is ill and has all winter to listen (Ch. 10, ¶2-7).
function hearth() {
  const x = 104, y = 906, chair = (a, flip, t) => K.place(group(f(box(-13, -40, 6, 62 - 22), t), f([[-15, -78], [-9, -82], [-5, -78], [-7, -36], [-14, -36]], t, true), f([[-14, -36], [17, -34], [18, -27], [-13, -28]], mix(t, "#ffb070", 0.18), true), f(box(12, -30, 4, 30), t), l([[-8, -52], [12, -50]], 4, t, [1, 1])), a, y, { flip });
  return group([[118, "#2a1812"], [92, "#43211a"], [66, "#6b2f1f"], [42, "#9c4427"]].map(([r, t]) => f(P.ellipse(x, y - 44, r * 0.98, r * 0.86, 14), t, true)), f([[10, y - 2], [60, y - 6], [146, y - 6], [198, y - 1], [198, y + 7], [10, y + 7]], "#2a1812", true),
    f([[x - 27, y], [x - 27, y - 62], [x + 27, y - 62], [x + 27, y]], "#2b2220"), f([[x - 33, y - 60], [x - 33, y - 68], [x + 33, y - 68], [x + 33, y - 60]], "#4a3830"), f([[x - 18, y], [x - 18, y - 40], [x - 10, y - 49], [x + 10, y - 49], [x + 18, y - 40], [x + 18, y]], "#0d0908"),
    f(P.flame(x, y - 3, 32, 40, 3), "#c8502a", true), f(P.flame(x - 3, y - 3, 22, 29, -2), "#ee8a3c", true), f(P.flame(x + 2, y - 3, 12, 19, 1), "#fbd68a", true), l([[x - 15, y - 3], [x + 15, y - 5]], 4, "#1a0f0b", [1, 1]),
    chair(50, false, "#3a231a"), small("nelly-dean", { pose: "ride", x: 48, y: y - 2, high: 92 }), f([[56, y - 40], [70, y - 41], [76, y - 30], [66, y - 24], [56, y - 30]], "#e6dcc8", true), hand(62.5, y - 39, 1.05),
    chair(158, true, "#33201a"), small("lockwood", { pose: "ride", x: 160, y: y - 2, high: 92, flip: true, hat: null }), hand(145.5, y - 39, 1.05, { flip: true, tint: "#f5e1d0" }));
}
module.exports = { on, who, spade, rake, home, lady, news, calling, gone, back, embrace, digging, walk, homecoming, guest, last, pair, hearth };
