// "Four Miles of Moor" put together, from the sky to the trees in front.
"use strict";
const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const L = require("./moors-land");
const B = require("./moors-built");
const T = require("./moors-tours");
const { lean } = require("../../kit/write");
const { group } = K;
const { f } = L;
const wild = (part) => L.rough(lean(part, { off: 0.24, under: 420 }));

// ---- the park: two miles of wood between the gate and the door ----
function park() {
  const grass = "#3c5750", lit = "#4c6b5e", rnd = K.dice(77), blades = (x0, x1, y0, y1, n, t) => P.strokes(K.times(n, () => { const x = rnd(x0, x1), y = rnd(y0, y1); return [[x, y], [x + rnd(-1, 2), y - rnd(4, 7)]]; }), 1.7, t);
  return group(f([[-10, 646], [260, 660], [560, 680], [860, 712], [1160, 748], [1410, 766], [1410, 970], [-10, 970]], "#213a45"), f([[610, 700], [760, 712], [960, 736], [1080, 776], [1010, 830], [820, 860], [660, 876], [560, 860], [640, 800], [600, 742]], grass, true),
    f([[700, 736], [800, 744], [880, 752], [826, 764], [720, 760], [670, 748]], lit, true), f([[850, 766], [960, 776], [970, 792], [900, 806], [820, 796]], lit, true), f([[680, 806], [780, 812], [880, 818], [800, 834], [690, 846], [640, 836]], lit, true),
    f([[240, 908], [300, 876], [440, 868], [580, 874], [700, 872], [660, 912], [460, 928], [300, 924]], grass, true), f([[330, 912], [440, 894], [600, 896], [520, 918], [420, 922]], lit, true), blades(660, 980, 744, 836, 90, "#6d8f78"), blades(620, 960, 730, 846, 60, "#2f4a45"), blades(300, 660, 890, 922, 40, "#6d8f78"));
}
function woods() {
  const b = B.belt;
  return group(b([[-14, 672], [200, 680], [430, 692], [640, 706]], 18, 0, 3), b([[782, 722], [900, 734], [1080, 752], [1250, 770], [1414, 778]], 18, 0, 5), b([[-14, 698], [180, 706], [400, 716], [600, 730]], 27, 1, 7), b([[1030, 768], [1180, 776], [1414, 794]], 27, 1, 9), b([[-14, 736], [160, 742], [340, 750], [560, 758]], 38, 2, 11), b([[1060, 806], [1220, 812], [1414, 826]], 38, 2, 13),
    B.oak(646, 790, 44, 3, 2), B.oak(690, 758, 30, 6, 2), B.oak(950, 768, 34, 8, 2), B.oak(908, 756, 26, 12, 1), B.oak(720, 838, 40, 14, 2),
    b([[-14, 794], [110, 798], [286, 806]], 54, 3, 15), b([[1010, 868], [1160, 864], [1414, 876]], 54, 3, 18), B.oak(622, 846, 58, 11, 3));
}
// What frames the picture below: the nearest trees, almost black.
const front = () => group(B.belt([[540, 936], [760, 922], [960, 918], [1140, 926]], 42, 4, 41, { larches: 0.3 }), B.belt([[-14, 880], [80, 890], [212, 912]], 82, 4, 22), B.belt([[1120, 934], [1280, 926], [1414, 934]], 82, 4, 27), B.belt([[-14, 966], [90, 974], [190, 990]], 100, 5, 31, { larches: 0.2 }), B.belt([[640, 978], [840, 972], [1060, 974]], 44, 5, 33, { larches: 0.3 }), B.belt([[1040, 984], [1230, 984], [1414, 976]], 104, 5, 36, { larches: 0.2 }));

// The scenes of the tours come before all ground but the rock, so at rest the scree and the moor cover them.
const scene = () => group(L.sky(), K.belongs(T.NIGHT, L.moon(1262, 214, 30)), L.ranges(), L.slope(), K.belongs(T.ROCKS, wild(L.crags())), T.scenes(), L.scree(), L.roads(["beyond"]), wild(L.glen()), wild(L.moor()), wild(L.mist()), L.corner(), L.roads(["low", "steep", "brow", "wall", "high", "village"]), B.bridge(834, 611), L.stones(), B.post(786, 622),
  K.place(B.village(0, 0), 1306, 512, { scale: 1.3 }), B.smoke([[1284, 480], [1288, 470], [1282, 458], [1290, 446]], 2.6, "#8b9aa6"), B.smoke([[1330, 484], [1334, 474], [1328, 464], [1337, 452]], 2.6, "#8b9aa6"), B.kirkyard(1052, 594), B.sheep(1010, 619, 0.62), B.heights(448, 334),
  B.wall(), park(), B.wall(), L.roads(["drive"]), f(P.circle(706.4, 684.6, 3.6, 9), "#96938f"), B.gate(), B.lodge(748, 708), wild(woods()), L.roads(["drive"]), B.smoke([[545, 786], [548, 764], [540, 742], [550, 716], [544, 690]], 4, "#8fa9bb"), B.grange(436, 874), wild(front()), L.away(40, 492, -1), L.away(1356, 900, 1));
module.exports = { scene };
