// Who Comes Home?, the great shapes: one page of writing, and two men with one face who look
// at each other across it. Both are the same outline, so that nothing in the drawing can say
// which of them wrote. Everything about the left one is mirrored for the right one.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, mix } = require("./common");
const { group, times } = K;

const MID = 700, DESK = 850;
const flip = (part) => K.place(part, 2 * MID, 0, { flip: true });
const over = ([x, y]) => [2 * MID - x, y];

// ---- The face, looking right: 0, 0 is above the brow at the height of the crown, and the chin is at 100 ----
const S = 4.2, X = 487, Y = 52;
const on = ([x, y]) => [X + x * S, Y + y * S], all = (pts) => pts.map(on);
const FRONT = [[-15, 6.4], [-9.5, 12], [-7.6, 18], [-5, 25], [-2, 32], [1.4, 37.6], [1.5, 41], [-2.8, 45.4], [0.2, 51], [4.6, 57], [9.2, 62], [11.2, 65], [9.8, 67.8], [5.4, 69], [3, 70.6], [3.4, 74], [5.8, 76.8], [5.4, 78.9], [2.2, 80.2], [4.8, 82.2], [4.6, 84.8], [1, 87.8], [1.6, 91], [3, 94.6], [1.6, 99], [-3.6, 101.8], [-12, 101.4], [-21, 100.4], [-26.6, 103.6], [-27.6, 109], [-24.6, 114], [-27, 120], [-28.6, 126]];
const CHEST = [[-24, 130.6], [-13, 141], [-2, 155], [6, 172], [10, 188], [11, 196]];
const NAPE = [[-152, 196], [-152, 164], [-130, 146], [-104, 133], [-84, 124], [-74.4, 113], [-73, 98], [-76, 84], [-81.5, 73], [-88, 60], [-92, 46], [-91.4, 30], [-84.6, 16], [-72, 6], [-55, 0.6], [-38, -0.8], [-24, 1.4]];
const MAN = all([...NAPE, ...FRONT, ...CHEST]);
// Where the man ends towards the letter, at a height on the sheet.
const EDGE = K.smooth(all([[-24, 1.4], ...FRONT, ...CHEST]), 4);
const shore = (y) => { let x = 0; EDGE.slice(1).forEach((q, i) => { const p = EDGE[i]; if ((p[1] - y) * (q[1] - y) <= 0 && p[1] !== q[1]) x = Math.max(x, p[0] + ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1])); }); return x; };

// They are cut out of black paper, as likenesses were in the time of Dickens, and as in the
// better ones of that time a fine brush has gone over the hair, the ear and the collar.
const CUT = "#17181d", BRONZE = mix(CUT, "#b08d52", 0.72), DIM = mix(CUT, "#b08d52", 0.36);
// Ink prints no tint darker than a middle gray, so shadows are laid over the black. They are warm,
// and what lies under them is cold: together they give the black of the paper in every style.
const DEEP = 5, UNDER = "#001e20";
const brush = (pts, w = 1.6, tint = BRONZE) => P.pen(all(pts), w, { tint, press: [0.1, 0.1] });
function man() {
  const lock = (i) => { const t = i / 8; return [[-20 - t * 6, 5 + t * 13], [-36 - t * 7, 3.4 + t * 14], [-58 - t * 2, 6 + t * 18], [-76 + t * 4, 18 + t * 17], [-86 + t * 7, 34 + t * 14]]; };
  return group(
    P.facet(MAN.map(([x, y]) => [x + 5, y + 6]), "#d9cdb4"), P.facet(MAN, UNDER), times(DEEP, () => P.shadow(MAN)),
    times(9, (i) => brush(K.smooth(lock(i), 5), i % 4 ? 1.4 : 2.2, i % 4 ? DIM : BRONZE)),
    [[[-37, 27], [-41, 36], [-44, 44]], [[-41, 24], [-46, 34], [-49, 41]], [[-59, 66], [-66, 75], [-73, 79]], [[-60, 72], [-68, 81], [-75, 83.6]], [[-60, 60], [-70, 68], [-79, 71]], [[-61, 54], [-74, 61], [-85, 61]]].map((l) => brush(l, 1.5, DIM)),
    // The ear.
    brush([[-45.6, 51], [-44, 45.4], [-49, 41.6], [-55.4, 44], [-57, 51], [-54, 60], [-49.6, 65.4], [-46.2, 62.6], [-46.4, 57]], 2.3), brush([[-47.4, 48], [-51.4, 47], [-53, 52], [-50.6, 58]], 1.6, DIM),
    // The jaw, the collar and the coat.
    brush([[-46, 72], [-41, 86], [-30, 96.6], [-20, 99]], 1.5, DIM),
    brush([[-73.2, 106], [-62, 111], [-48, 114.6], [-38, 116], [-28, 115.6]], 1.8),
    brush([[-46, 131.6], [-31, 141], [-21, 158], [-15, 178], [-13, 196]], 2.6), brush([[-26.6, 128], [-33, 134], [-31, 141]], 1.8), brush([[-84, 124], [-76, 124], [-69, 125.4]], 1.8),
    brush([[-52, 137], [-42, 141.6], [-46, 149], [-34, 164], [-27, 182], [-25, 196]], 1.6, DIM), brush([[-112, 140], [-118, 158], [-118, 196]], 1.6, DIM),
  );
}
const men = () => { const one = man(); return group(one, flip(one)); };

// The same face at school, with a cap, about 80 units high and cut off at the collar.
const boy = () => { const at = (pts) => pts.map(([x, y]) => [x * 0.5 + 8, y * 0.5 - 14]), head = [...NAPE.slice(5), ...FRONT]; return group(P.facet(at([[-84, 124], ...head, [-24, 130], [-50, 142]]), CUT), P.facet(at([[-94, 32], [-90, 12], [-72, -2], [-44, -8], [-20, -3], [-6, 14], [16, 20], [14, 25], [-10, 23], [-40, 22], [-70, 30], [-92, 40]]), NIGHT.ash), P.facet(at([[-75, 106], [-50, 115], [-27, 118], [-26, 125], [-50, 123], [-76, 114]]), "#f8f3e4")); };

// ---- The page: a sheet as wide as the space behind both heads, folded twice ----
const FOLDS = [318, 594];
function page() {
  const band = (y0, y1, a, b) => P.facet([[262, y0], [1138, y0 - 2], [1140, y1 - 2], [260, y1]], a, false);
  return group(
    P.facet([[270, 34], [1150, 34], [1152, 880], [270, 880]], "#6f7a7d", false),
    band(24, FOLDS[0], "#f8f2e2"), band(FOLDS[0], FOLDS[1], "#f3ecd9"), band(FOLDS[1], 870, "#f7f1e1"),
    FOLDS.map((y) => group(P.facet([[262, y - 9], [1138, y - 11], [1138, y - 2], [262, y]], "#e9dfc8", false), P.facet([[262, y], [1138, y - 2], [1138, y + 3], [262, y + 5]], "#fffdf6", false))),
  );
}

module.exports = { MID, DESK, DEEP, over, shore, men, boy, page };
