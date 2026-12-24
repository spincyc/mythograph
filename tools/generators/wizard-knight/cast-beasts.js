// The animals and monsters of The Wizard Knight, in the hand of the cast.
//
//   gylf({ state: "dog" | "hound", pose: "stand" | "lie", x, y, scale, flip })      mani({ pose: "sit" | "walk" })
//   org({ tint })     horse({ coat, mane, legs, pose: "stand" | "leap", horn, rider: "alvit" })     cloud({ state: "gray" | "white" })
//   griffin()     dragon("setr" | "grengarm" | "kulili" | "jade", { pose: "fly" | "coil" })     kulili({ r }) her face in the thread
//
// Dog, cat, ogre and horses are true to size beside the people at one scale. The griffin is 230
// units long, a dragon 330 and Kulili's face has the radius r, and no page says how large they are beside
// a man, but that her mouth could swallow a ship (I p. 177) and that Setr's wings were wider than an airplane's (I p. 194).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { INK, GOLD, LAPIS, MADDER, OPAL, STEEL, VELLUM } = require("./common");
const { F, f, l, dot } = require("./cast-head");
const { group, shade, times } = K;
const { limb, strokes } = P;

const put = (part, { x = 0, y = 0, scale = 1, flip = false, turn = 0 } = {}) => require("./cast").crisp(K.place(part, x, y, { scale, flip, turn }), 8);

// The dog of the Bodachan: very dark brown, a white blaze on a big chest, soft hanging ears, a
// head as big as a bull's (I p. 86). What he is: black, as big as a horse, fangs half as long as an arm (I pp. 126, 255).
function gylf({ state = "dog", pose = "stand", ...at } = {}) {
  const hound = state === "hound", C = hound ? "#17141a" : "#4a2e20", D = hound ? "#0c0a0f" : "#2f1c14", G = hound ? "#4a4452" : "#7a5238";
  const lie = pose === "lie", hx = lie ? 4 : 0, hy = lie ? 24 : 0;
  const legs = (dx, tint) => [F([[-36 + dx, -42], [-20 + dx, -40], [-18 + dx, -25], [-25 + dx, -14], [-23 + dx, -4], [-17 + dx, 0], [-30 + dx, 0], [-32 + dx, -14], [-39 + dx, -25]], tint), F([[16 + dx, -40], [31 + dx, -38], [29 + dx, -18], [28 + dx, -4], [35 + dx, 0], [21 + dx, 0], [20 + dx, -17]], tint)];
  const body = lie ? group(F([[-42, 0], [-46, -13], [-34, -27], [-8, -28], [16, -34], [32, -32], [34, -14], [30, 0]], C), f([[-42, 0], [-46, -13], [-38, -22], [-30, -8], [20, -4], [30, 0]], D), F(limb([[20, -8], [36, -4], [52, -3]], [12, 9, 6], { cap: true }), C), F([[-34, 0], [-38, -10], [-26, -18], [-14, -10], [-8, 0]], C), F(limb([[-40, -8], [-56, -4], [-66, -8]], [7, 5, 2]), C))
    : group(F(limb([[-36, -46], [-50, -50], [-58, -62], [-56, -72]], [8, 7, 5, 1.6]), D), legs(9, D), F([[-39, -34], [-37, -47], [-16, -50], [10, -52], [26, -60], [38, -52], [37, -36], [27, -27], [6, -25], [-12, -28], [-28, -26]], C), f([[-39, -34], [-28, -26], [-12, -28], [6, -25], [27, -27], [33, -31], [8, -33], [-14, -36], [-30, -36]], D), legs(0, C), l([[-30, -42], [-24, -34], [-24, -26]], 1.1, G));
  const dog = group(F([[22, -56], [24, -70], [32, -79], [44, -78], [50, -70], [63, -67], [67, -60], [62, -54], [50, -51], [40, -47], [30, -47]], C), f([[30, -47], [40, -47], [50, -51], [62, -54], [66, -57], [52, -58], [40, -55]], D), F([[30, -77], [22, -68], [21, -54], [28, -50], [35, -60], [37, -74]], D), dot(45, -70, 2, "#f0dcae"), dot(45.4, -70, 1.1), F(P.ellipse(65, -63.4, 3, 2.4, 8), INK), l([[63, -57.6], [54, -56.4], [48, -59]], 1.1, G));
  const beast = group(F([[14, -50], [10, -66], [18, -66], [16, -78], [26, -76], [28, -88], [36, -82], [46, -84], [54, -76], [72, -72], [77, -66], [72, -61], [56, -61], [66, -54], [70, -48], [58, -46], [44, -47], [34, -40]], C), f([[50, -61], [72, -61], [60, -56], [66, -50], [50, -50], [44, -55]], "#5d1016"), f(P.joined([[[58, -62], [62, -62], [59, -52]], [[70, -62], [74, -63], [72, -53]], [[64, -62], [67, -62], [65.6, -57]], [[55, -49], [59, -48.6], [57.6, -57]], [[65, -48.4], [68, -48.4], [67, -55]]]), VELLUM.white), dot(50, -73, 3, OPAL.orange, 2.2), dot(50.6, -73, 1.4, OPAL.white), l([[44, -78], [50, -77.4], [55, -74.4]], 2, "#0c0a0f"), l([[62, -50], [63, -42], [62, -36]], 1, "#cfd8dc"));
  return put(K.place(group(body, !hound && (lie ? f([[31, -28], [36, -22], [35, -8], [29, -12]], VELLUM.white) : f([[30, -50], [38, -46], [37.6, -36], [31, -30], [27, -39]], VELLUM.white)), K.place(hound ? beast : dog, hx, hy)), 0, 0, { scale: hound ? 2.05 : 1.12 }), at);
}

// A big heavy tomcat as black as ink, with green eyes that seem to glow (I pp. 286, 323; II p. 450). The torn ear is ours, for his fights.
function mani({ pose = "sit", ...at } = {}) {
  const B = "#17151c", G = "#4c4757", sit = pose === "sit", hx = sit ? 0 : 20, hy = sit ? 0 : 12;
  const headPart = group(F([[-6.6, -35], [-9, -47], [-2, -42], [4, -42], [10, -48], [9.6, -41.4], [8.4, -35], [6, -30], [-2.6, -29.6]], B), f([[-2.6, -29.6], [-6.6, -35], [-4, -34], [2, -31], [6, -30]], "#0c0b10"), F([[-3.8, -37], [-1.4, -38.8], [1, -36.4], [-1.2, -35.4]], "#7be06a"), F([[4, -36.6], [6.2, -38.8], [8.2, -37], [6.2, -35.4]], "#7be06a"), l([[-1.4, -38], [-1.4, -35.8]], 0.9, INK, [1, 1]), l([[6.2, -38], [6.2, -35.8]], 0.9, INK, [1, 1]), l([[1.4, -33], [3, -31.8], [4.8, -33]], 0.8, G), strokes([[[5.6, -33], [15, -35]], [[5.6, -32], [15, -31.4]], [[0, -32.6], [-10, -34]], [[0, -31.8], [-9.6, -30.4]]], 0.5, "#d9d5de"));
  return put(sit ? group(F(limb([[-9, -4], [-20, -2], [-26, -9], [-22, -16]], [6, 6, 5, 2]), B), F([[-13, 0], [-15.4, -12], [-10, -25], [-3, -34], [7, -34], [11, -22], [11, 0]], B), l([[-9, -4], [-10, -13], [-5, -20]], 1, G), l([[4.6, -20], [4, -8], [4.6, -1]], 1, G), headPart)
    : group(F(limb([[-18, -21], [-28, -28], [-28, -42], [-23, -48]], [5, 4.6, 4, 2]), B), [[-15, 3], [10, 3], [-19, 0], [14, 0]].map(([x, s], i) => F(limb([[x + s, -14], [x + s - 1, -6], [x + s + 1, -0.6]], [6.4, 4.6, 4.6]), i < 2 ? "#0c0b10" : B)), F([[-23, -12], [-21, -23], [-6, -23], [12, -25], [20, -20], [18, -10], [2, -9], [-14, -9]], B), K.place(headPart, hx, hy)), at);
}

// Huge shoulders, a small head that is mostly mouth, eyes like black beads, scales, bowed legs, a
// belly like a barrel and arms down to the ground, on whose knuckles he walks (I pp. 254, 258). He
// takes the colour of what lies behind him: give it as tint.
function org({ tint = "#5c6f56", ...at } = {}) {
  const D = shade(tint, 0.66), H = shade(tint, 1.3), scales = (pts) => strokes(pts.map(([x, y]) => [[x, y], [x + 5, y + 2.4]]), 1.7, H);
  const legOf = (dx, t) => F([[-16 + dx, -40], [-2 + dx, -38], [0 + dx, -24], [-8 + dx, -12], [-2 + dx, -3], [4 + dx, 0], [-16 + dx, 0], [-19 + dx, -14], [-20 + dx, -28]], t);
  const armOf = (dx, t) => group(F([[-8 + dx, -84], [-3 + dx, -95], [8 + dx, -96], [16 + dx, -86], [20 + dx, -70], [20 + dx, -48], [32 + dx, -26], [35 + dx, -8], [31 + dx, 0], [19 + dx, 0], [17 + dx, -14], [6 + dx, -40], [-4 + dx, -66]], t), strokes([[[21 + dx, -2], [16 + dx, 2]], [[26 + dx, -1], [23 + dx, 3]], [[31 + dx, -2], [30 + dx, 3]]], 2, INK));
  return put(group(armOf(24, D), legOf(16, D), F([[-34, -60], [-30, -86], [-10, -103], [20, -104], [36, -92], [36, -66], [26, -44], [6, -32], [-16, -34], [-30, -44]], tint), f([[-34, -60], [-30, -44], [-16, -34], [6, -32], [20, -40], [0, -46], [-18, -62], [-22, -84], [-30, -86]], D), legOf(-4, tint),
    F([[14, -106], [18, -120], [32, -126], [46, -120], [52, -108], [50, -94], [38, -86], [24, -88], [15, -96]], tint), F([[20, -98], [30, -104], [51, -106], [50, -95], [38, -88], [26, -90]], "#3b0f14"), f(P.joined([[[25, -101], [29, -103.4], [28.6, -96]], [[33, -104.4], [37, -105], [36, -97]], [[41, -105.4], [46, -106], [44.6, -98]], [[28, -90.4], [32, -89.4], [31, -96]], [[37, -88.6], [41, -89.6], [40, -95.6]]]), VELLUM.page), dot(30, -113, 1.9), dot(42, -113.6, 1.8), dot(30.6, -113.6, 0.6, "#ffffff"), dot(42.6, -114.2, 0.6, "#ffffff"),
    armOf(-26, tint), scales([[-14, -92], [-4, -96], [8, -94], [18, -90], [-20, -80], [-6, -82], [6, -80], [18, -76], [-12, -68], [2, -68], [14, -64], [-2, -54], [10, -52], [-24, -76], [-16, -60], [-10, -46], [2, -30]])), at);
}

// Cloud, taller than any other horse, head and back white as cloud, legs dark as storms, mane and tail gray (II p. 480).
const cloud = ({ state = "gray", ...o } = {}) => horse({ coat: state === "white" ? "#fbfaf6" : "#dfe3e8", mane: "#8d96a3", legs: "#4f5868", big: 1.12, horn: state === "white", ...o });
function horse({ coat = "#fbfaf6", mane = "#e4dcc8", legs = null, pose = "leap", horn, rider, riderState, big = 1, bridle = "#6d3b2a", riderPose, taper, ...at } = {}) {
  const D = shade(coat, 0.76), leg = (pts, near) => { const t = near ? legs || coat : shade(legs || coat, 0.74); return group(F(limb(pts, [17, 11, 6.6, 6, 7]), t), F([[pts[4][0] - 4, pts[4][1] - 1], [pts[4][0] + 4, pts[4][1] - 1], [pts[4][0] + 6, pts[4][1] + 6], [pts[4][0] - 4.6, pts[4][1] + 6]], "#c3cbd1")); };
  const LEGS = pose === "leap" ? [[[40, -72], [62, -66], [80, -56], [88, -44], [92, -34]], [[-40, -72], [-54, -54], [-72, -44], [-86, -34], [-96, -28]], [[32, -70], [52, -56], [68, -44], [70, -30], [66, -20]], [[-46, -72], [-64, -58], [-84, -54], [-100, -48], [-110, -44]]]
    : [[[38, -70], [41, -50], [39, -34], [39, -18], [40, -7]], [[-38, -70], [-34, -48], [-42, -34], [-39, -18], [-38, -7]], [[30, -70], [31, -50], [29, -34], [29, -18], [30, -7]], [[-48, -72], [-46, -50], [-54, -34], [-51, -18], [-50, -7]]];
  const leap = pose === "leap", art = group(F(limb([[-54, -96], [-74, -100], [-90, -86], [-98, -62]], leap ? [10, 16, 18, 2] : [10, 14, 15, 3]).map(([x, y]) => (leap ? [x - 4, y - 6] : [x, y + 6])), mane), leg(LEGS[0]), leg(LEGS[1]), leg(LEGS[2], true), leg(LEGS[3], true),
    F([[-58, -86], [-52, -103], [-30, -106], [0, -100], [26, -106], [44, -128], [58, -150], [70, -152], [76, -146], [96, -126], [98, -118], [90, -113], [76, -120], [70, -122], [62, -100], [50, -78], [30, -64], [-6, -63], [-34, -66], [-52, -72]], coat), f([[-58, -86], [-52, -72], [-34, -66], [-6, -63], [30, -64], [46, -74], [10, -74], [-30, -78]], D), l([[-36, -102], [-28, -86], [-34, -70]], 1.1, D), l([[24, -98], [36, -84], [30, -68]], 1.1, D),
    F([[70, -154], [58, -154], [44, -142], [32, -128], [16, -116], [22, -106], [34, -104], [48, -120], [60, -140]], mane), l([[60, -150], [44, -132], [30, -112]], 1.4, shade(mane, 0.7)), F([[62, -150], [62, -163], [70, -152]], coat), dot(76, -138, 1.9), dot(93.4, -120.6, 1.3), l([[96, -117], [90, -116.6], [86, -119]], 1, D), l([[90, -130], [82, -116]], 1.8, bridle, [1, 1]), l([[84, -122], [62, -110], [36, -112]], 1.4, bridle, [1, 1]), horn && F([[74, -150], [92, -186], [80, -147]], GOLD.light),
    // taper: the coat runs down into dark legs and does not end at the belly.
    taper && [LEGS[2], LEGS[3]].map(([p, q]) => f(limb([[p[0], p[1] - 3], [p[0], p[1] + 3], P.lerp(p, q, 0.6), q], [15, 16, 9, 0.6]), D)));
  const up = rider && require("./cast").person(rider, { state: riderState, x: -2, y: -44, scale: 1, pose: riderPose || { hip: [0, -62], chest: [2, -90], legs: [[[18, -57], [15, -30]], [[16, -56], [10, -28]]], hands: [[27, -70], [10, -70]] }, fine: true });
  return put(K.place(group(art, up), 0, 0, { scale: big }), at);
}

// White, but for the beak, the claws and eyes of gold (I ch. 69).
function griffin({ eyes = GOLD.leaf, ...at } = {}) {
  const W = "#fbf9f1", D = "#cfd0d3", wingOf = (near) => { const t = near ? W : D; return group(F([[4, -66], [-8, -108], [6, -150], [-22, -146], [-52, -160], [-60, -136], [-84, -138], [-82, -114], [-104, -108], [-94, -90], [-106, -76], [-70, -66], [-34, -56]], t), strokes([[[0, -110], [-52, -154]], [[-4, -100], [-80, -132]], [[-8, -88], [-98, -104]], [[-14, -76], [-96, -78]]], 1.7, near ? "#b9bcc4" : "#9a9ea8")); };
  return put(group(K.place(wingOf(false), 26, -4, { turn: 16 }), F(limb([[-62, -48], [-86, -52], [-104, -40], [-118, -46]], [9, 7, 5, 3]), W), F(P.leaf([-114, -45], [-134, -58], 10), D), F(limb([[-54, -44], [-46, -24], [-62, -12], [-56, -2]], [20, 13, 8, 7]), D), F(limb([[28, -42], [46, -28], [60, -24]], [16, 9, 6]), GOLD.dark),
    F([[-70, -50], [-62, -66], [-34, -68], [0, -72], [22, -84], [34, -102], [48, -108], [56, -90], [48, -62], [34, -44], [6, -36], [-28, -36], [-56, -34]], W), f([[-70, -50], [-56, -34], [-28, -36], [6, -36], [34, -44], [42, -54], [8, -48], [-34, -50]], D), F(limb([[-60, -46], [-60, -24], [-76, -12], [-70, -1]], [24, 14, 8, 8]), W), F(limb([[20, -46], [36, -28], [48, -16]], [18, 10, 7]), GOLD.leaf), strokes([[[48, -16], [58, -14]], [[48, -15], [55, -7]], [[47, -14], [48, -4]], [[60, -24], [70, -23]], [[60, -23], [67, -16]]], 3, GOLD.old), strokes([[[-68, -1], [-60, 1]], [[-68, -1], [-62, 4]]], 3, GOLD.old),
    F([[30, -96], [30, -116], [42, -128], [58, -126], [66, -116], [60, -104], [48, -98], [40, -88]], W), F([[60, -122], [74, -122], [82, -114], [82, -103], [76, -109], [62, -108]], GOLD.leaf), l([[62, -113], [70, -114], [78, -111]], 1.2, GOLD.old), F([[34, -122], [28, -138], [42, -128]], W), dot(57, -118, 2.8, eyes), dot(57.6, -118, 1.3), l([[50, -122], [57, -122.4], [63, -119.6]], 1.8), strokes([[[34, -96], [44, -92]], [[28, -88], [38, -84]], [[36, -106], [46, -102]], [[18, -76], [28, -73]]], 1.8, D), wingOf(true)), at);
}

const DRAGONS = {
  // Not quite a snake and not quite a bird, darkest blue and a gold that is almost brown (I p. 173); in his mouth, where the tongue should be, the face of Garsecg (I p. 195).
  setr: { hide: "#1b2a63", dark: "#111a42", belly: "#a8792b", wing: "#2c4186", vein: "#c1943d", eye: OPAL.gold, face: true },
  // Black scales and the blackest of eyes, fangs longer than swords, wings like black leather and a second small pair on the neck (I pp. 422-424).
  grengarm: { hide: "#26232b", dark: "#121016", belly: "#5b5561", wing: "#3b3640", vein: "#7c7482", eye: "#050406", second: true, rim: "#d9d3de" },
  // As Able sees her from the cliff: snow-white, larger than Grengarm (II p. 744).
  kulili: { hide: "#fbfbf7", dark: "#c3d0da", belly: "#e2e9ec", wing: "#eef2f3", vein: "#a5b6c4", eye: LAPIS.mid },
  // The dragons that fight for the Caan are of jade and jet (II p. 904).
  jade: { hide: "#3f8a6b", dark: "#1f4a3a", belly: "#a9cda4", wing: "#2b5f4c", vein: "#17141a", eye: OPAL.orange },
};
function dragonHead(c) { // The jaw hinges at 0, 0 and the snout points to the right.
  return group(F([[-20, 8], [-14, 14], [4, 15], [30, 22], [50, 26], [54, 21], [40, 13], [16, 4], [-4, -2]], c.dark), f([[-6, 2], [18, 5], [42, 14], [50, 22], [30, 17], [2, 10]], "#6d1420"),
    c.face && group(F(P.ellipse(17, 3, 6.4, 8, 10), "#a9d3ec"), dot(15.4, 1, 0.9), dot(20, 1, 0.9), l([[14.6, 6], [18, 7], [21, 5.6]], 0.9, LAPIS.deep), F([[11.6, 5], [13, 14], [18, 17], [22.4, 12], [23.4, 5], [18, 8.6]], "#4d86c6")),
    f(P.joined([[[30, 20], [34, 21], [33, 11]], [[44, 25], [49, 26], [47, 13]], [[38, 23], [41, 24], [40, 16]]]), VELLUM.white), F([[-22, 6], [-26, -8], [-16, -18], [-2, -21], [10, -15], [34, -12], [52, -15], [62, -9], [60, -1], [44, -1], [22, -2], [4, -1], [-6, 6]], c.hide), f([[-22, 6], [-6, 6], [4, -1], [22, -2], [44, -1], [58, -1], [40, -6], [8, -6], [-14, -2]], c.dark),
    f(P.joined([[[26, -2], [30, -2], [28, 8]], [[46, -1.6], [52, -1.6], [50, 13]], [[37, -1.6], [41, -1.6], [39, 6]], [[56, -1.6], [59.6, -2], [58, 6]]]), VELLUM.white), F([[-12, -18], [-34, -34], [-22, -14]], c.belly), F([[-2, -20], [-16, -40], [6, -17]], c.belly), F([[2, -14], [9, -14], [13, -9], [5, -8]], c.eye), dot(8.4, -11, 1.5, c.eye === "#050406" ? "#cfc7d6" : INK), l([[-2, -15.6], [6, -16.4], [14, -11.6]], 2, c.dark), dot(56, -10, 1.6), l([[12, -8], [32, -7]], 1.2, c.vein));
}
function dragonWing(c, near) {
  const t = near ? c.wing : shade(c.wing, 0.7);
  return group(F([[8, 6], [2, -34], [16, -92], [28, -134], [22, -142], [-22, -152], [-66, -138], [-46, -118], [-62, -104], [-110, -94], [-80, -76], [-84, -60], [-124, -38], [-80, -28], [-66, -10], [-34, 4]], t), l([[4, 4], [4, -40], [24, -138]], 7, near ? c.hide : c.dark, [1, 0.6]), [[[22, -134], [-20, -120], [-66, -138]], [[20, -130], [-40, -98], [-110, -94]], [[18, -120], [-44, -66], [-124, -38]]].map((p) => l(p, 2.4, c.vein, [1, 0.2])), F([[20, -134], [34, -156], [30, -132]], c.belly));
}
// pose is "fly", "coil", or { spine, widths, neck: [x, y, turn], wings: [[x, y, scale, turn, turned round], ...] } for a body of another bend.
function dragon(who = "setr", { pose = "fly", head = 0, ...at } = {}) {
  const c = DRAGONS[who];
  if (!c) throw Error(`No dragon ${who}. Choose from ${Object.keys(DRAGONS).join(", ")}`);
  const coil = pose !== "fly", spine = pose.spine || (coil ? [[-128, -4], [-96, -16], [-58, -8], [-20, -12], [18, -10], [46, -26], [34, -48], [2, -52], [-22, -66], [-18, -92], [10, -112], [44, -118]] : [[-176, 26], [-146, 4], [-112, 12], [-78, 4], [-46, -18], [-8, -30], [30, -22], [58, -34], [70, -62], [92, -84], [118, -88]]);
  const widths = pose.widths || (coil ? [1, 9, 17, 24, 29, 32, 34, 34, 30, 25, 21, 18] : [1, 7, 12, 19, 32, 42, 38, 28, 22, 19, 18]), line = K.smooth(spine, 12), w = (i) => { const u = (i / (line.length - 1)) * (widths.length - 1), a = Math.floor(u); return widths[a] + ((widths[a + 1] ?? widths[a]) - widths[a]) * (u - a); };
  const W = line.map((_, i) => w(i)), body = limb(line, W), n = line.length, right = body.slice(0, n), left = body.slice(n).reverse(), under = right.reduce((s, p) => s + p[1], 0) > left.reduce((s, p) => s + p[1], 0) ? right : left, over = under === right ? left : right;
  const bellyBand = [...under, ...under.map((p, i) => P.lerp(p, line[i], 0.55)).reverse()], spikes = times(Math.floor(n / 2) - 1, (k) => { const i = 2 + k * 2, a = over[i], b = over[Math.min(n - 1, i + 1)], m = P.lerp(a, b, 0.5), u = P.lerp(line[i], m, 1.5); return [a, [m[0] + (u[0] - line[i][0]) * 0.34 - 2, m[1] + (u[1] - line[i][1]) * 0.34 - 1], b]; });
  const seat = coil ? [-16, -66] : [-4, -42], neck = pose.neck || (coil ? [54, -120, -4] : [128, -88, 2]), leg = (x, y, t) => group(F(limb([[x, y], [x + 14, y + 22], [x + 4, y + 38]], [22, 13, 8]), t), strokes([[[x + 4, y + 36], [x + 18, y + 44]], [[x + 3, y + 37], [x + 9, y + 50]], [[x + 2, y + 37], [x - 4, y + 48]]], 3.4, c.belly));
  return put(group(pose.wings ? pose.wings.map(([wx, wy, k, turn, turned]) => K.place(dragonWing(c, !turned), wx, wy, { scale: k, turn, flip: turned })) : K.place(dragonWing(c, false), seat[0] + 34, seat[1] + 2, { scale: 0.94, turn: 26 }), !coil && [leg(20, -20, c.dark), leg(-52, -8, c.dark)], F(body, c.hide), f(bellyBand, c.belly), strokes(times(n - 3, (i) => [under[i + 2], P.lerp(under[i + 2], line[i + 2], 0.55)]), 0.9, c.dark), f(P.joined(spikes), c.rim || c.belly), strokes(times(Math.floor(n / 2), (i) => { const p = P.lerp(line[i * 2], over[i * 2], 0.4); return [p, [p[0] + 5, p[1] + 3]]; }), 1.6, c.vein), !coil && [leg(6, -16, c.hide), leg(-66, -2, c.hide)],
    c.second && [K.place(dragonWing(c, true), neck[0] - 34, neck[1] + 8, { scale: 0.3 })], K.place(dragonHead(c), neck[0], neck[1], { turn: neck[2] + head }), !pose.wings && K.place(dragonWing(c, true), ...seat)), at);
}

// Kulili as the book shows her first: a tangle of living white thread far down where the water is
// black, that becomes a woman's face with blue eyes, rosy cheeks and a mouth for ships (I pp. 176-178).
function kulili({ r = 40, seed = 4, threads = 26, tilt = 0, ...at } = {}) {
  const rnd = K.dice(seed), W = "#f6f8f6", S = "#a9bccb", on = (a, q, k = 1) => [Math.cos(a) * q * r, Math.sin(a) * q * r * k];
  const locks = times(threads, (i) => { const a = -Math.PI * 1.02 + ((i + 0.5) / threads) * Math.PI * 2.04 + rnd(-0.06, 0.06), long = rnd(1.75, 2.7), s = i % 2 ? 1 : -1, pts = [on(a, 0.8), on(a + s * 0.1, 1 + (long - 1) * 0.28), on(a - s * 0.05, 1 + (long - 1) * 0.6), on(a + s * 0.09 * rnd(0.6, 1.6), long)]; const w = r * rnd(0.07, 0.14); const line = K.smooth(pts, r * 0.2); return f(limb(line, line.map((_, j) => w * (1 - (j / (line.length - 1)) ** 1.6) + 0.1)), i % 3 ? W : S); });
  const face = [[-0.7, -0.2], [-0.62, -0.72], [0, -1], [0.62, -0.72], [0.7, -0.2], [0.58, 0.36], [0.3, 0.8], [0, 0.94], [-0.3, 0.8], [-0.58, 0.36]].map(([x, y]) => [x * r, y * r]), q = (pts) => pts.map(([x, y]) => [x * r, y * r]);
  const eye = (s) => group(f(q([[s * 0.5, -0.12], [s * 0.3, -0.24], [s * 0.12, -0.1], [s * 0.3, -0.02]]), "#ffffff"), dot(s * 0.3 * r, -0.12 * r, 0.085 * r, LAPIS.mid), dot(s * 0.3 * r, -0.12 * r, 0.04 * r, LAPIS.night), l(q([[s * 0.52, -0.1], [s * 0.3, -0.26], [s * 0.1, -0.09]]), 0.035 * r), l(q([[s * 0.56, -0.32], [s * 0.32, -0.44], [s * 0.1, -0.34]]), 0.05 * r, S));
  const over = [-1, 1].flatMap((s) => times(4, (i) => { const x = s * (0.16 + i * 0.16), line = K.smooth(q([[s * 0.04, -1.04], [x * 1.1 + s * 0.05, -0.86 + i * 0.03], [x * 1.3 + s * 0.12, -0.4], [s * 0.72 + x * 0.24, 0.2 + i * 0.12], [s * 0.78, 0.7 + rnd(0, 0.4)]]), r * 0.25); return f(limb(line, line.map((_, j) => 0.12 * r * (1 - (j / (line.length - 1)) ** 2) + 0.1)), i % 2 ? S : W); }));
  return put(K.place(group(locks, F(face, "#fdf6f2"), f(q([[-0.7, -0.2], [-0.58, 0.36], [-0.3, 0.8], [0, 0.94], [-0.12, 0.7], [-0.4, 0.3], [-0.5, -0.3], [-0.62, -0.72]]), "#d5dfe8"), dot(-0.42 * r, 0.16 * r, 0.1 * r, "#f3bcb2"), dot(0.42 * r, 0.16 * r, 0.1 * r, "#f3bcb2"), eye(-1), eye(1), l(q([[0.03, -0.1], [0.09, 0.2], [-0.03, 0.24]]), 0.035 * r, S), F(q([[-0.22, 0.46], [-0.08, 0.39], [0, 0.42], [0.08, 0.39], [0.22, 0.46], [0.1, 0.57], [-0.1, 0.57]]), MADDER.rose), l(q([[-0.21, 0.46], [0, 0.49], [0.21, 0.46]]), 0.03 * r, MADDER.dark), over), 0, 0, { turn: tilt }), at);
}

module.exports = { gylf, mani, org, horse, cloud, griffin, dragon, kulili, DRAGONS };
