// The left of the ring: Whitby, the house where Lucy lies, the churchyard, and London with the boxes.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { f, flat, line, glow, box, many, arch, halo } = require("./castle-stone");
const { rock, mesh } = require("./timeline-east");
const { boxes, heap, W, H } = require("./timeline-boxes");
const N = require("./cast-night");
const { group, dice, times } = K;

// ---- the land ----
// England lies dark between the ring and the light, and ends in the hill of the churchyard.
function land() {
  return group(
    f([[0, 300], [120, 296], [260, 316], [300, 330], [440, 330], [470, 372], [520, 420], [590, 478], [584, 500], [540, 540], [500, 600], [470, 660], [420, 720], [404, 960], [0, 960]], "#131d2b", false),
    f([[440, 486], [470, 479], [530, 477], [590, 482], [580, 502], [540, 538], [506, 590], [476, 652], [430, 700], [440, 600]], "#223247"), P.pen([[446, 486], [490, 479], [540, 477], [589, 482], [580, 502], [541, 538], [507, 590]], 2.6, { tint: "#b7c8d8", press: [0.3, 0.3] }),
    many([[[590, 482], [580, 502], [556, 498]], [[580, 502], [540, 538], [548, 506]], [[540, 538], [506, 590], [520, 536]]], "#6d8299"),
  );
}

// ---- Whitby ----
// The East Cliff, with the church, the graves and the seat where Lucy sits in her sleep (Ch. 8).
const TOP = [[108, 716], [150, 704], [210, 698], [280, 696], [326, 702], [346, 716]];
function whitby() {
  const right = [[346, 716], [358, 742], [352, 776], [368, 812], [378, 840], [392, 864]], left = [[108, 716], [102, 744], [108, 780], [102, 820], [108, 862]];
  const rows = mesh(left, right, 5, 7, 21, 0.26);
  rows[0] = rows[0].map(([x]) => { for (let k = 1; k < TOP.length; k++) if (x <= TOP[k][0] + 0.1) { const [a, b] = [TOP[k - 1], TOP[k]]; return [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])]; } return [x, 716]; });
  const stones = [[166, 708], [180, 706], [194, 703], [212, 704], [306, 706], [320, 710]];
  return group(
    f([[94, 726], ...TOP, ...right.slice(1), [400, 874], [96, 872]], "#26344a"),
    rock(rows, { pale: ["#d3dce5", "#b7c3d0", "#9dacbd"], deep: ["#66778c", "#4c5c71", "#3b4a5e"], seed: 9 }),
    f([...TOP, [334, 716], [280, 709], [200, 711], [128, 720]], "#6f8a80"),
    // The church: a squat tower and a long low body. Behind it the ruin of the abbey.
    many([[[104, 712], [104, 672], [110, 660], [114, 672], [114, 712]]], "#2c3b50"),
    many([box(112, 682, 40, 34), box(148, 662, 19, 48), ...times(4, (i) => box(148 + i * 5.4, 658, 3, 5))], "#1b2635"), many([box(163, 662, 4, 46), box(112, 682, 38, 1.6)], "#a9bccf"), many([118, 127, 136].map((x) => box(x, 691, 5, 9)), "#6e86a0"),
    many(stones.map(([x, y]) => [[x - 2.6, y + 1], [x - 2.6, y - 6], [x, y - 8], [x + 2.6, y - 6], [x + 2.6, y + 1]]), "#c1cedb"),
    // The sand by Tate Hill Pier, where the ship runs up.
    f([[374, 862], [392, 852], [430, 850], [474, 858], [506, 868], [374, 870]], "#a99b7c"), f([[374, 862], [392, 852], [430, 850], [474, 858], [440, 857], [400, 859]], "#d8caa6"),
    // Surf.
    many([[[404, 868], [420, 856], [436, 862], [452, 850], [470, 858], [492, 848], [506, 860], [520, 868]], [[372, 866], [384, 858], [398, 864], [410, 870]]], "#c9d8e6"), many([[[412, 868], [422, 860], [436, 866], [452, 856], [468, 863], [490, 854], [500, 864], [510, 869]]], "#ffffff"),
  );
}
// "a bright full moon, with heavy black, driving clouds" (Ch. 8): a torn strip of light behind the
// church and the seat.
const gap = () => group(f([[142, 716], [140, 690], [158, 682], [166, 664], [196, 662], [206, 652], [250, 650], [262, 656], [300, 656], [310, 666], [328, 672], [336, 692], [336, 722]], "#46607c", false), f([[166, 714], [176, 686], [204, 678], [214, 662], [252, 658], [284, 668], [300, 680], [318, 690], [324, 714]], "#7f9bb6", false), line([[142, 700], [140, 690], [158, 682], [166, 664], [196, 662], [206, 652], [250, 650], [262, 656], [300, 656], [310, 666], [328, 672], [336, 692]], 1.6, "#dbe8f2", [0.3, 0.3]));
const seat = () => {
  const g = N.atTheSeat({ x: 276, y: 697, scale: 0.62, eyes: true });
  return { ...g, structures: g.structures.map((s) => (s.tint === "#8b6f55" ? { ...s, tint: "#d6a854" } : s)) };
};
// The searchlight on the East Cliff follows her in (Ch. 7).
const beam = () => group(times(2, (i) => glow([[346, 711], [540, 716 + i * 8], [520, 864 - i * 12], [376, 852 - i * 30], [346, 716]], "#eaf4ff")), f([[341, 716], [343, 708], [349, 707], [351, 716]], "#0f1825"));

// ---- London ----
// Twenty-nine boxes at Carfax, nine at Piccadilly, six at Mile End and six at Bermondsey (Ch. 20, 22).
// In each lies a piece of the Wafer. Where the ninth stood at Piccadilly there is a gap.
const CARFAX = [16, 462], STORES = 295;
function london() {
  const wall = "#0f1825", warm = "#2a3850", rim = "#5c7088", [cx, cy] = CARFAX;
  const town = [[0, 330], [0, 250], [22, 250], [22, 236], [40, 236], [46, 214], [52, 236], [70, 240], [70, 222], [84, 222], [92, 206], [104, 197], [106, 184], [109, 176], [112, 184], [114, 197], [126, 206], [134, 222], [150, 222], [150, 240], [176, 240], [180, 210], [184, 240], [210, 244], [210, 230], [226, 230], [226, 250], [246, 254], [250, 330]].map(([x, y]) => [x + 98, y - 35]);
  const house = (x, w, top, peak) => { const c = x + w / 2; return group(flat([[x - 5, STORES + 3], [x - 5, top], peak === "gable" ? [c, top - 11] : [x - 5, top - 6], peak === "gable" ? null : [x + w + 5, top - 6], [x + w + 5, top], [x + w + 5, STORES + 3]].filter(Boolean), wall), peak === "gable" ? line([[c, top - 11], [x + w + 5, top]], 1.8, rim, [0.6, 0.6]) : line([[x - 5, top - 6], [x + w + 5, top - 6]], 1.8, rim, [0.8, 0.8]), line([[x + w + 4.4, top], [x + w + 4.4, STORES + 2]], 1.6, rim, [0.6, 0.6]), flat(box(x, STORES - 33, w, 33), warm)); };
  const panes = (x, y, n, gap) => many(times(n, (i) => box(x + i * gap, y, 7, 6)), "#465972");
  const pic = heap(272, STORES, [3, 3, 2]), [gx, gy] = [272 + 2 * (W + 0.6) + 0.6, STORES - 3 * H + 0.6], [gw, gh] = [W - 1.2, H - 1.2];
  return group(
    flat(town, "#1c2a3e"), many([box(211, 149, 1.6, 14), box(223, 172, 1.4, 15), box(322, 195, 2, 20), box(180, 187, 2, 18)], "#5c7088"),
    // Bermondsey, Mile End, Piccadilly.
    house(270, 82, 254, "flat"), panes(278, 256, 5, 15), house(122, 54, 260, "gable"), house(198, 54, 260, "gable"), panes(146, 255, 1, 14), panes(222, 255, 1, 14),
    boxes(pic.map(([x, y]) => (y < STORES - H * 1.5 ? [x - (W + 0.6) / 2, y] : [x, y])), "pale"), many([box(gx, gy, gw, 1.4), box(gx, gy + gh - 1.4, gw, 1.4), box(gx, gy, 1.4, gh), box(gx + gw - 1.4, gy, 1.4, gh)], "#e0303a"),
    boxes(heap(122.6, STORES, [2, 2, 2]), "pale"), boxes(heap(198.6, STORES, [2, 2, 2]), "pale"),
    // The old chapel at Carfax: thick walls, a broken roof, narrow windows, cobwebs, and bare ground
    // where twenty-one boxes stood.
    flat([[cx + 12, cy + 4], [cx + 12, cy - 72], [cx + 22, cy - 88], [cx + 62, cy - 95], [cx + 96, cy - 88], [cx + 108, cy - 82], [cx + 122, cy - 94], [cx + 206, cy - 95], [cx + 232, cy - 88], [cx + 242, cy - 72], [cx + 242, cy + 4]], wall), line([[cx + 122, cy - 94], [cx + 206, cy - 95], [cx + 232, cy - 88], [cx + 241, cy - 72], [cx + 241, cy + 3]], 2, rim, [0.4, 0.5]),
    flat([[cx + 20, cy], [cx + 20, cy - 62], [cx + 34, cy - 78], [cx + 108, cy - 76], [cx + 118, cy - 86], [cx + 226, cy - 86], [cx + 236, cy - 74], [cx + 236, cy]], warm),
    many([46, 74].map((a) => arch(cx + a, cy - 28, 13, 34, 5)), "#5c7088"), many([46, 74].map((a) => [[cx + a + 6, cy - 28], [cx + a + 13, cy - 28], [cx + a + 13, cy - 54], [cx + a + 6, cy - 61]]), "#7f95ad"),
    many([[[cx + 21, cy - 60], [cx + 34, cy - 77], [cx + 44, cy - 77], [cx + 34, cy - 68], [cx + 28, cy - 58], [cx + 21, cy - 48]], [[cx + 92, cy - 76], [cx + 108, cy - 76], [cx + 113, cy - 80], [cx + 110, cy - 66], [cx + 104, cy - 71]]], "#46597200".slice(0, 7)),
    flat([[cx + 20, cy], [cx + 20, cy - 5], [cx + 126, cy - 5], [cx + 126, cy]], "#3b4b63"), many(times(4, (i) => box(cx + 24 + i * 24, cy - 4, 20, 2.6)), "#22304a"),
    boxes([...heap(cx + 129.4, cy, [4, 4, 4, 4, 4, 4, 4], { gap: 0.4 }), [cx + 129.4, cy - 7 * H]], "pale"),
  );
}

module.exports = { land, gap, whitby, seat, beam, london, TOP, CARFAX, STORES };
