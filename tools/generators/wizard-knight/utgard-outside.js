// What lies outside the keep on the left of the sheet: the gate like a face, the bridge over
// the dry moat, the town, the forge of Logi, and the icy wall that Toug climbs down.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { GREEN } = require("./common");
const A = require("./utgard-castle");
const { Z, GATE, SNOW, FROST, NIGHT, f, F, dim, lamp, flame, drift, stones, palisade, crags, ice } = require("./utgard-castle");
const { group, times, dice, box, shade } = K;
const { strokes, pen } = P;

const who = (id, x, y, o = {}) => C.person(id, { x, y, scale: Z, ...o });

// Houses three times as big as barns, of overlapped planks, without windows.
const house = (x, y, w, h, tint, seed = 2) => { const roof = y - h, peak = roof - h * 0.62, mid = x + w * 0.52; return group(f([[x, y], [x + 2, roof], [mid, peak], [x + w - 2, roof], [x + w, y]], tint), f([[x + w * 0.52, peak], [x + w - 2, roof], [x + w, y], [x + w * 0.6, y], [x + w * 0.58, roof]], shade(tint, 0.8)), strokes(times(4, (i) => [[x + 3, y - (h * (i + 0.6)) / 4.4], [x + w - 4, y - (h * (i + 0.7)) / 4.4]]), 1.1, shade(tint, 0.62)), drift([[x - 5, roof + 3], [mid, peak], [x + w + 5, roof + 3]], 7, "#a9bdd8", seed)); };
const town = () => group(P.facet([[0, 800], [60, 776], [150, 786], [240, 770], [300, 790], [300, 910], [0, 910]], "#182448"), house(118, 772, 92, 46, "#1b2a55", 3), house(14, 764, 96, 54, "#1f2f5e", 4), P.facet([[0, 838], [70, 826], [170, 834], [300, 822], [300, 912], [0, 912]], "#4b6792"));

// The roof of the town that nobody stands before, for a tour that lights the town and not the smith.
const roofs = () => { const x = 118, w = 92, roof = 726, peak = roof - 46 * 0.62, mid = x + w * 0.52; return group(f([[x + 2, roof], [mid, peak], [x + w - 2, roof]], "#1b2a55"), f([[mid, peak], [x + w - 2, roof], [x + w * 0.58, roof]], shade("#1b2a55", 0.8)), drift([[x - 5, roof + 3], [mid, peak], [x + w + 5, roof + 3]], 7, "#a9bdd8", 3)); };

// The gate, a mouth in a colossal face, with the portcullis for teeth. Here one stands close and
// sees what the blue castle is made of: gray stones as large as cottages, and logs that make them small.
function gate() {
  const teeth = times(7, (i) => 266 + i * 23.6), socket = (a, s) => [[a - 27 * s, 602], [a - 17 * s, 583], [a + 12 * s, 580], [a + 25 * s, 592], [a + 20 * s, 612], [a - 14 * s, 616]], brow = (a, s) => [[a - 36 * s, 594], [a - 24 * s, 568], [a + 10 * s, 562], [a + 32 * s, 582], [a + 30 * s, 592], [a + 10 * s, 578], [a - 18 * s, 581]];
  return group(palisade(224, 450, 512, 508, 64, { seed: 13, w: 22 }), F([[214, 910], [226, 510], [448, 507], [460, 910]], GATE.face), f([[215, 908], [227, 512], [246, 512], [238, 700], [240, 908]], GATE.lit), f([[459, 908], [447, 510], [430, 510], [434, 700], [430, 908]], GATE.dark),
    f([[228, 616], [276, 618], [276, 664], [226, 662]], "#6d6b76"), f([[396, 620], [452, 618], [454, 664], [398, 666]], "#8b898f"), f([[222, 712], [240, 712], [238, 758], [220, 758]], "#8f8d93"), f([[436, 760], [456, 758], [457, 806], [436, 808]], "#565562"), f([[217, 810], [238, 810], [238, 858], [216, 858]], "#6a6873"), f([[384, 512], [448, 511], [449, 558], [384, 558]], "#73717c"),
    F([[229, 519], [444, 516], [446, 552], [227, 554]], "#181721"), strokes([[[228, 616], [262, 618]], [[412, 618], [452, 616]], [[276, 622], [276, 662]], [[226, 663], [306, 665]], [[370, 667], [454, 663]], [[396, 622], [397, 664]], [[248, 666], [246, 708]], [[430, 666], [432, 706]], [[222, 711], [246, 711]], [[430, 711], [455, 710]], [[220, 758], [238, 759]], [[436, 758], [456, 757]], [[217, 809], [238, 810]], [[436, 808], [457, 806]], [[215, 858], [238, 858]], [[437, 858], [458, 857]]], 2, GATE.joint), drift([[224, 514], [300, 510], [380, 511], [452, 509]], 9),
    [[288, 1], [386, -1]].map(([a, s]) => group(f(socket(a, s), "#12121f"), lamp(a + 2 * s, 600, 9, { rings: 3 }), F(brow(a, s), GATE.lit), drift([brow(a, s)[0], brow(a, s)[1], brow(a, s)[2], brow(a, s)[3]].sort((p, q) => p[0] - q[0]), 7, SNOW, a))),
    F([[324, 584], [350, 584], [356, 632], [372, 656], [362, 670], [312, 670], [302, 656], [318, 632]], GATE.lit), f([[340, 586], [350, 586], [356, 632], [372, 656], [362, 669], [338, 669]], GATE.dark), f(P.joined([P.ellipse(322, 663, 6, 4, 8), P.ellipse(352, 663, 6, 4, 8)]), "#2a2833"),
    F([[238, 910], [240, 764], [252, 716], [286, 686], [337, 678], [388, 686], [422, 716], [434, 764], [436, 910]], GATE.lit), strokes([[[242, 800], [253, 802]], [[241, 850], [253, 851]], [[422, 800], [433, 798]], [[422, 852], [435, 851]], [[268, 702], [275, 712]], [[312, 683], [314, 694]], [[362, 682], [360, 694]], [[407, 702], [399, 712]]], 1.8, GATE.joint), drift([[252, 718], [286, 688], [337, 680], [388, 688], [422, 718]], 6),
    f([[253, 910], [254, 768], [264, 726], [292, 701], [337, 694], [382, 701], [410, 726], [420, 768], [421, 910]], "#0b0d1a"), f([[284, 910], [288, 806], [306, 780], [337, 772], [368, 780], [386, 806], [390, 910]], "#171b33"),
    teeth.map((x, i) => F([[x - 6.5, 706 + Math.abs(i - 3) * 5], [x + 6.5, 706 + Math.abs(i - 3) * 5], [x + 6.5, 764], [x, 786], [x - 6.5, 764]], "#b3ab9c")), f(box(255, 745, 165, 6), "#4a4038"), ice(262, 412, 750, 9, { long: 13 }));
}
// A chasm with boulders in it, and the bridge of black timber that runs out toward us.
const moat = () => group(f([[196, 962], [210, 908], [464, 908], [486, 962]], NIGHT), f([[196, 962], [210, 908], [224, 908], [226, 934], [216, 962]], GATE.dark), f([[486, 962], [464, 908], [452, 908], [454, 930], [468, 962]], "#33323f"),
  [[212, 962, 1], [470, 962, -1]].map(([x, y, s]) => group(F([[x, y], [x + 3 * s, y - 14], [x + 15 * s, y - 20], [x + 27 * s, y - 12], [x + 30 * s, y]], "#55545f"), f([[x + 3 * s, y - 13], [x + 15 * s, y - 20], [x + 27 * s, y - 12], [x + 15 * s, y - 15]], SNOW))),
  F([[256, 904], [418, 904], [440, 962], [234, 962]], "#2b2126"), strokes([[[254, 911], [420, 911]], [[251, 920], [424, 920]], [[247, 932], [428, 932]], [[242, 947], [434, 947]]], 1.8, "#110d14"), strokes([[[256, 904], [234, 962]], [[418, 904], [440, 962]]], 4.5, "#4b3b38"), strokes([[[253, 905], [231, 960]], [[421, 905], [443, 960]]], 2, FROST));
const walkers = () => group(A.shorn(dim(who("thrym", 322, 930), 0.12)), C.mani({ x: 371, y: 906, scale: 0.32 }), who("toug", 376, 933, { state: "boy", pose: "walk" }));

// The forge, lofty and open on one side, lit by its charcoal and nothing else.
function forge() {
  const plankWall = "#4a2a2c";
  return group(F([[6, 906], [6, 744], [52, 700], [104, 748], [104, 906]], "#2a1a2a"), f([[8, 904], [8, 748], [52, 706], [98, 750], [98, 904]], plankWall), strokes(times(6, (i) => [[10, 760 + i * 24], [97, 762 + i * 24]]), 1.4, "#2c1620"),
    lamp(44, 862, 92, { rings: 5, from: "#c8321a", to: "#ffb04a", within: [8, 720, 90, 184] }), strokes([[[90, 902], [90, 828]], [[82, 902], [81, 822]]], 3, "#1d1220"), f(P.joined([[[80, 836], [90, 828], [100, 836], [90, 833]], [[70, 828], [81, 820], [92, 829], [81, 825]]]), "#3f4a5c"),
    F([[31, 906], [33, 878], [56, 878], [59, 906]], "#2b2030"), f([[33, 880], [37, 870], [42, 874], [46, 866], [51, 873], [56, 879]], "#ff6a24"), f([[38, 878], [42, 873], [46, 870], [51, 878]], "#ffd070"), flame(44, 872, 16), F([[12, 880], [28, 880], [28, 883], [25, 883], [27, 906], [24, 906], [22, 884], [17, 884], [14, 906], [11, 906], [14, 883], [12, 883]], "#5d4036"),
    who("lynnet", 20, 893, { pose: { ...C.POSES.sit, hands: [[15, -33], [9, -32]] } }), who("vil", 67, 904, { pose: { ...C.POSES.strike, hands: [[17, -52], [-12, -92]] } }), F([[78, 905], [81, 893], [76, 890], [76, 886], [95, 886], [93, 891], [88, 893], [91, 905]], "#3a4354"),
    F([[0, 752], [52, 692], [112, 752], [106, 758], [52, 706], [2, 758]], "#241a2e"), drift([[-2, 752], [52, 693], [113, 753]], 8, SNOW, 5));
}
// Logi in the snow before it: Org has him by the wrist, and Toug by the ankle.
const smith = () => {
  const l = { x: 166, y: 902, pose: { hip: [0, -44], chest: [0, -71], legs: [[[9, -25], [13, -3]], [[-9, -25], [-13, -3]]], hands: [[44, -50], [-40, -96]], tilt: 10 } }, h = C.spots("logi", { ...l, scale: Z }).hand;
  return group(lamp(150, 890, 70, { squash: 0.3, rings: 3, from: "#c8321a", to: "#ff9a4a" }), K.place(C.org({ tint: "#3b5080", scale: 0.6 }), 98, 886), A.shorn(dim(who("logi", l.x, l.y, { state: "clad", pose: l.pose }), 0.24, "#3a2348")), F(P.limb([[104, 838], [109, 822], [h[0] - 5, h[1] + 14], [h[0] - 1, h[1] + 7]], [11, 9, 7, 8]), "#3b5080"),
    who("toug", 205, 905, { flip: true, state: "boy", pose: { hip: [-7, -34], chest: [2, -60], legs: [[[9, -24], [18, -3]], [[-2, -20], [-10, -3]]], hands: [[27, -34], [22, -30]], tilt: 8 } }), who("etela", 224, 903, { flip: true, pose: { ...C.POSES.stand, hands: [[14, -90], [-15, -88]] } }));
};
const street = () => group(f([[0, 962], [0, 900], [60, 904], [112, 899], [180, 903], [226, 899], [212, 962]], "#6f8cb6"), f([[0, 962], [0, 926], [80, 936], [160, 924], [222, 934], [212, 962]], "#4f6b98"));

// The rock on which all this stands.
const foot = () => group(F([[440, 962], [446, 908], [640, 911], [860, 909], [1210, 903], [1256, 962]], "#1c2a50"), crags([[440, 940], [470, 924], [520, 936], [600, 918], [700, 934], [790, 922], [880, 938], [980, 920], [1080, 934], [1160, 916], [1214, 930], [1262, 961]], 962, { seed: 14, tint: "#182445" }));

// The same part seen in a mirror that stands at x.
const mirror = (part, x) => ({ lines: part.lines, structures: part.structures.map((s) => ({ ...s, points: s.points.map(([a, b]) => [2 * x - a, b]) })) });
// Toug on the ivy, barefoot in the wind, and the window where Mani went in.
const climb = () => {
  const ivy = [[[398, 346], [382, 372], [386, 410], [376, 446]], [[414, 346], [402, 384], [410, 420], [404, 446]], [[356, 346], [364, 380], [354, 410]]], rnd = dice(8);
  const leaves = ivy.flatMap((l) => l.slice(1).flatMap((p, i) => times(4, (k) => { const [x, y] = P.lerp(l[i], p, k / 4), a = rnd(-7, 7); return [[x + a, y - 3], [x + a + rnd(3, 5), y + rnd(0, 2)], [x + a, y + rnd(4, 6)], [x + a - rnd(3, 5), y + 1]]; })));
  return mirror(group(f([[322, 346], [448, 346], [452, 384], [436, 426], [424, 462], [352, 462], [340, 410]], "#3f5b8c"), f([[346, 346], [420, 346], [430, 396], [412, 462], [380, 462], [370, 410]], "#5c7bab"), ice(326, 446, 345, 9, { long: 20, seed: 9 }), ivy.map((l) => pen(l, 2, { tint: "#22302f", press: [0.8, 0.4] })), f(P.joined(leaves), "#3f6a58"),
    lamp(444, 398, 24, { rings: 3 }), F(box(432, 380, 26, 36), GATE.dark), f(box(436, 384, 18, 28), "#e39a4a"), f([[430, 416], [460, 416], [460, 422], [430, 422]], SNOW), C.mani({ pose: "walk", x: 441, y: 415, scale: 0.34 }),
    F([[394, 382], [378, 386], [360, 378], [344, 390], [350, 402], [368, 402], [384, 410], [396, 402]], GREEN.moss), who("toug", 398, 424, { state: "boy", pose: { hip: [0, -46], chest: [1, -73], legs: [[[9, -30], [7, -8], 10], [[-8, -24], [-7, -1], 10]], hands: [[10, -100], [-13, -94]], tilt: -12 } })), 384);
};

module.exports = { roofs, town, gate, moat, walkers, forge, smith, street, foot, climb };
