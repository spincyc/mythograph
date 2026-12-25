// What the others travel in, on "The Race for the Sunset": the coach and the calèche of May, and in
// November the carriage, the launch, the open boat with the box, and the night train. Each is made for the
// measure of race-horses.js, where a horse is 100 high at the shoulder, looks right and stands at 0.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { black, mix, TINT } = require("./cast-light");
const { f, flat, line, many, glow } = require("./castle-stone");
const { horse, top, wheel, chest, WHO } = require("./race-horses");
const { group, place, times } = K;

const LAMP = "#ffd27a";
const lamp = (x, y, r = 5) => group(glow(P.circle(x, y, r * 5.4, 12), "#ffb64f"), glow(P.circle(x, y, r * 3.4, 12), "#ffc76a"), f(P.circle(x, y, r, 8), LAMP), f(P.circle(x, y, r * 0.5, 6), "#fff6dc"));
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const seated = (who, x, y, o) => place(top(who, o), x, y);

// "he cracked his big whip over his four small horses, which ran abreast" (Ch. 1). The driver has wide
// white linen drawers, and the coach rocks on great leather springs.
function coach({ x, y, scale = 0.4, flip } = {}) {
  const wood = "#6e5230", lit = "#a8834c", dark = "#2c2019";
  const small = [["#8b7a68", "#c3b29b"], ["#4b3228", "#8a6048"], ["#2b262c", "#5d5663"], ["#6a4733", "#a87a58"]];
  return place(group(
    small.slice(0, 3).map(([tint, glint], i) => horse({ x: 196 + (3 - i) * 15, y: -8 + i * 2.6, scale: 0.84, gait: i % 2 ? "long" : "land", tint, glint, harness: true })),
    wheel(-62, -30, 30, { tint: dark, glint: dark }), wheel(64, -24, 24, { tint: dark, glint: dark }),
    f([[-92, -34], [-84, -48], [70, -48], [94, -38], [70, -34]], dark), f([[-88, -52], [-96, -112], [-88, -118], [42, -118], [48, -108], [42, -54], [20, -44], [-70, -44]], wood), f([[-96, -112], [-88, -118], [42, -118], [48, -108], [46, -98], [-94, -100]], lit),
    many([box(-80, -96, 32, 26), box(-36, -96, 32, 26), box(8, -96, 28, 26)], "#ffcf83"), many([[[-70, -70], [-72, -84], [-65, -90], [-58, -84], [-59, -70]], [[-26, -70], [-28, -82], [-20, -89], [-13, -82], [-14, -70]], [[14, -70], [13, -83], [21, -90], [28, -83], [28, -70]]], "#2a1a1c"),
    f([[-90, -118], [-84, -134], [-50, -136], [-46, -118]], "#6e5a45"), f([[-40, -118], [-38, -130], [-6, -131], [-4, -118]], "#8d7352"), f([[44, -66], [84, -66], [92, -58], [88, -48], [46, -48]], lit),
    group(f(P.limb([[58, -72], [80, -66], [86, -46]], [20, 24, 17]), "#efe8d8"), f([[78, -48], [92, -48], [100, -40], [80, -40]], "#17120f"), seated("coachman", 58, -74, { lean: 5, hands: [[34, -18], [28, -40]], over: line([[28, -40], [60, -84], [110, -92], [150, -62]], 2.2, "#1a1310", [1, 0.2]) })),
    wheel(-68, -31, 31, { tint: dark, glint: "#b18a5c" }), wheel(58, -25, 25, { tint: dark, glint: "#b18a5c" }), line([[88, -44], [150, -56], [250, -64]], 3, "#1a1310", [1, 0.8]), line([[92, -92], [160, -86], [262, -88]], 1.5, "#1a1310", [1, 1]),
    horse({ x: 190, y: 0, scale: 0.84, gait: "long", tint: small[3][0], glint: small[3][1], harness: true }),
  ), x, y, { scale, flip });
}
// The calèche: "four coal-black horses", and a tall driver "with a long brown beard and a great black hat,
// which seemed to hide his face" (Ch. 1). Nothing is told of his coat. Jonathan sits behind him with a rug.
function caleche({ x, y, scale = 0.4, flip, eyes = true } = {}) {
  const coal = { tint: "#0b0d13", glint: "#333e50", harness: true, rim: "#7f93ab" }, D = "#0d1017", body = "#1b2331";
  return place(group(
    horse({ ...coal, x: 300, y: -7, scale: 0.98, gait: "walk" }), horse({ ...coal, x: 178, y: -7, scale: 0.98, gait: "stand" }),
    wheel(-58, -28, 28, { tint: D, glint: "#3c4a5e" }), wheel(52, -22, 22, { tint: D, glint: "#3c4a5e" }),
    group(f([[-52, -52], [-20, -54], [4, -46], [2, -38], [-46, -36]], "#6a2f33"), seated("jonathanMay", -38, -56, { lean: 0, hands: [[20, -12], [16, -10]] }), f([[-46, -60], [-22, -68], [-2, -56], [2, -40], [-44, -40]], "#4e5a52")),
    f([[-86, -84], [-70, -96], [-62, -90], [-56, -58], [0, -54], [16, -44], [40, -46], [44, -74], [52, -76], [58, -40], [30, -32], [-54, -32], [-76, -46]], body), line([[-86, -84], [-70, -96], [-62, -90], [-56, -58], [0, -54]], 2, "#5d7189", [0.8, 0.6]),
    // The driver: taller than any other man here.
    f(P.limb([[34, -78], [60, -70], [64, -42]], [18, 17, 11]), D), f([[16, -72], [18, -100], [24, -124], [34, -132], [46, -128], [54, -112], [54, -74]], D), f([[33, -132], [46, -132], [50, -120], [49, -104], [42, -94], [38, -108]], "#6b4a30"), f([[42, -138], [48, -137], [51, -131], [48, -126], [42, -128]], "#cdc6bd"), f([[14, -138], [28, -142], [56, -142], [66, -137], [50, -134], [28, -134]], D), f([[26, -140], [28, -154], [48, -155], [52, -141]], D), line([[14, -139], [28, -143], [30, -154], [48, -155.6]], 1.6, "#7f93ab", [0.7, 0.7]), eyes && many([P.circle(48.6, -132.6, 1.7, 6)], "#ff2418"),
    f(P.limb([[40, -118], [60, -102], [84, -104]], [12, 10, 6]), D), line([[84, -104], [160, -100], [300, -106]], 1.5, "#2b3648", [1, 1]), wheel(-64, -29, 29, { tint: D, glint: "#6f8499" }), wheel(46, -23, 23, { tint: D, glint: "#6f8499" }),
    horse({ ...coal, x: 286, y: 0, gait: "walk" }), horse({ ...coal, x: 164, y: 0, gait: "walk" }),
  ), x, y, { scale, flip });
}
WHO.jonathanMay = { hair: "#5a3b28", sheen: "#8a6246", coat: "#6b5b48", lift: "#937d62", trim: null, sleeve: "#7d6b55", legs: "#3a3c45", skin: "#dfb096" };
WHO.mina = { hair: "#3a241b", sheen: "#6b4635", coat: "#6a5b4d", lift: "#93816e", trim: "#c9baa8", legs: "#2a2226", skin: "#e6bda6", cap: "#8d7c6c" };
WHO.professor = { hair: "#a04a22", sheen: "#d9743c", coat: "#54463c", lift: "#7b6757", trim: "#b8a490", legs: "#1d181b", skin: "#d5a184" };

// The carriage of Mina and Van Helsing. He drives; at the pass it is "a rude four-in-hand" (Ch. 26, 27).
function carriage({ x, y, scale = 0.4, flip, horses = 4 } = {}) {
  const dark = "#1f1a1d", wood = "#4a3a34", lit = "#7f6656", H = [["#5d4534", "#9b7a5e"], ["#3a2c2a", "#6f584c"], ["#7a6a5c", "#b3a18e"], ["#2b2830", "#5a5666"]];
  return place(group(
    horses > 3 && horse({ x: 300, y: -7, scale: 0.94, gait: "walk", tint: H[3][0], glint: H[3][1], harness: true }), horse({ x: 178, y: -7, scale: 0.94, gait: "stand", tint: H[1][0], glint: H[1][1], harness: true }),
    wheel(-58, -28, 28, { tint: dark, glint: dark }), wheel(54, -22, 22, { tint: dark, glint: dark }),
    seated("mina", -36, -56, { lean: 3, hands: [[22, -10], [18, -8]] }), f([[-52, -58], [-24, -70], [0, -60], [6, -40], [-48, -40]], "#8b5a43"), f([[-52, -58], [-24, -70], [-12, -65], [-30, -52], [-50, -46]], "#b98058"),
    f([[-94, -70], [-92, -112], [-70, -124], [-58, -118], [-70, -104], [-72, -60]], "#2c2628"), f([[-82, -64], [-60, -58], [2, -56], [18, -46], [44, -48], [50, -72], [58, -74], [62, -42], [32, -32], [-56, -32], [-78, -44]], wood), line([[-82, -64], [-60, -58], [2, -56], [18, -46], [44, -48], [50, -72]], 2.4, lit, [0.8, 0.8]),
    group(f(P.limb([[28, -76], [52, -70], [58, -44]], [18, 17, 11]), "#2a2222"), seated("professor", 28, -76, { lean: 6, hands: [[34, -20], [31, -18]] })), line([[62, -96], [160, -96], [296, -102]], 1.6, "#14100f", [1, 1]), wheel(-64, -29, 29, { tint: dark, glint: "#a08a78" }), wheel(48, -23, 23, { tint: dark, glint: "#a08a78" }),
    horses > 2 && horse({ x: 286, y: 0, scale: 0.96, gait: "walk", tint: H[2][0], glint: H[2][1], harness: true }), horse({ x: 164, y: 0, scale: 0.96, gait: "walk", tint: H[0][0], glint: H[0][1], harness: true }),
  ), x, y, { scale, flip });
}
// The steam launch, with her electric lamp and the light of the furnace door (Ch. 26). Arthur works the
// engine; Jonathan looks out from the bow. flag: the Roumanian flag that they fly at Fundu.
function launch({ x, y, scale = 0.5, flip, flag = false, beam = true } = {}) {
  const hull = "#e6dccb", low = "#a5785a", dark = "#1c2029";
  return place(group(
    beam && [glow([[112, -40], [330, -86], [350, -6], [330, 12]], "#cfe4ff"), glow([[112, -40], [300, -66], [310, -14]], "#dcebff")],
    // Smoke and steam.
    [[-16, -130, 10], [-40, -142, 13], [-70, -148, 16]].map(([a, b, r], i) => f(P.ellipse(a, b, r * 1.4, r * 0.8, 9), ["#8fa0b2", "#7489a0", "#5f768f", "#526a85"][i])),
    line([[-96, -36], [-96, -66]], 2.4, dark, [1, 1]), flag ? group(flat(box(-129, -84, 11, 21), "#2f56a6"), flat(box(-118, -84, 11, 21), "#e9c23c"), flat(box(-107, -84, 11, 21), "#b8352f"), line([[-96, -36], [-96, -88]], 2.4, dark, [1, 1])) : null,
    // The awning over the engine.
    many([[[-66, -34], [-63, -34], [-63, -84], [-66, -84]], [[30, -34], [33, -34], [33, -84], [30, -84]]], dark), f([[-22, -34], [-20, -62], [10, -62], [12, -34]], "#39424f"), flat(box(-7, -56, 14, 17), "#ff8b2e"), flat(box(-4, -52, 8, 10), "#ffe08a"), glow(P.circle(0, -47, 30, 12), "#ff9a3c"), glow(P.circle(0, -47, 19, 12), "#ffb04f"),
    flat(box(-10, -122, 14, 62), "#2a313d"), flat(box(-10, -122, 5, 62), "#59687b"), flat(box(-12, -124, 18, 5), "#c79a4c"),
    place(top("arthur", { lean: 8, hands: [[26, -14], [24, -16]] }), -46, -40), place(group(f(P.limb([[0, 2], [2, 26]], [24, 26]), "#453d38"), top("jonathan", { lean: 5, hands: [[26, -28], [24, -24]] })), 74, -58),
    f([[-72, -84], [-68, -91], [34, -91], [40, -84]], "#c7bda9"), line([[-68, -91.6], [34, -91.6]], 1.8, "#efe6d2", [1, 1]),
    f([[-122, -40], [-60, -34], [40, -34], [104, -42], [134, -52], [118, -22], [96, 0], [-104, 0], [-120, -18]], hull), f([[-121, -20], [-60, -16], [40, -16], [116, -24], [96, 0], [-104, 0]], low), line([[-122, -40], [-60, -34], [40, -34], [104, -42], [134, -52]], 3.6, "#4a5a6c", [1, 1]), lamp(114, -52, 5.5),
    P.strokes([[[-150, 3], [-104, 3]], [[-60, 5], [30, 5]], [[96, 3], [160, 4]], [[-134, 9], [-60, 10]], [[60, 10], [130, 9]]], 2.6, "#dbe7f1"),
  ), x, y, { scale, flip });
}
// The open boat: the box in the middle, and a double crew that pushes with poles (Ch. 26).
function boat({ x, y, scale = 0.5, flip, load = true } = {}) {
  const wood = "#4b382c", lit = "#8a6a50", pole = (a, b, c, d) => line([[a, b], [c, d]], 3, "#a78462", [1, 1]), crew = (px, o) => group(f(P.limb([[px - 4, -30], [px - 2, -58]], [20, 20]), "#cfc6b0"), place(top("slovak", o), px - 2, -56));
  return place(group(
    pole(-104, -112, -136, 6), pole(62, -114, 30, 4), crew(-84, { lean: 10, hands: [[-6, -30], [-14, -10]] }), crew(-52, { lean: 12, hands: [[24, -22], [20, -20]] }), crew(80, { lean: 8, hands: [[-10, -32], [-16, -12]] }), crew(108, { lean: 12, hands: [[24, -20], [20, -18]] }),
    load && chest(16, -22, 72, 46, { edge: "#b7c9d9" }),
    f([[-146, -44], [-118, -32], [-60, -24], [70, -24], [122, -34], [152, -48], [132, -10], [108, 0], [-108, 0], [-130, -12]], wood), f([[-146, -44], [-118, -32], [-60, -24], [70, -24], [122, -34], [152, -48], [146, -38], [120, -26], [70, -16], [-60, -16], [-118, -24], [-142, -36]], lit),
    P.strokes([[[-168, 3], [-116, 3]], [[-60, 5], [40, 5]], [[110, 3], [176, 4]]], 2.4, "#c3d3e1"),
  ), x, y, { scale, flip });
}
// The night train from Galatz to Veresti: an engine and two carriages with light in them.
function train({ x, y, scale = 0.4, flip } = {}) {
  const D = "#10151e", car = (a) => group(flat(box(a, -44, 74, 34), "#2c3646"), flat(box(a - 2, -48, 78, 5), "#59697e"), many(times(5, (i) => box(a + 7 + i * 13, -36, 8, 11)), LAMP), many([P.circle(a + 14, -7, 7, 9), P.circle(a + 60, -7, 7, 9)], D));
  return place(group(
    [[92, -76, 9], [70, -88, 13], [40, -96, 17], [4, -100, 20]].map(([a, b, r]) => f(P.ellipse(a, b, r * 1.5, r * 0.72, 9), "#7489a0")), car(-150), car(-70), flat(box(8, -40, 18, 28), D), flat(box(28, -54, 26, 42), D), flat(box(33, -48, 12, 13), "#ff9a3c"), flat(box(26, -57, 30, 5), "#59697e"), flat(box(54, -40, 48, 24), "#1c2431"), flat(box(54, -40, 48, 6), "#4f6076"), flat(box(86, -60, 8, 20), D), flat(box(84, -63, 12, 5), "#59697e"), flat([[100, -14], [114, -4], [98, -4]], D), many([P.circle(38, -10, 10, 10), P.circle(64, -8, 8, 9), P.circle(86, -8, 8, 9), P.circle(16, -7, 7, 9)], "#0a0d13"), lamp(103, -32, 3.4),
  ), x, y, { scale, flip });
}

module.exports = { coach, caleche, carriage, launch, boat, train, lamp, box };
