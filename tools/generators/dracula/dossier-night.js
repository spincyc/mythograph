// The night between the two houses: sky, moon, the wall and the belt of trees, the lawn, the mist
// and the rats (Ch. 19, 21).
//
// The eye stands high over the lawn, so that what is near is also low on the sheet. m(y) says how
// many units a metre has where the ground is at y: the men in the chapel stand further off than the
// Count at the window, and are drawn smaller by just so much.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { black, TINT } = require("./cast-light");
const { f, flat, line, glow, box, many, kept } = require("./castle-stone");
const { group, dice, times } = K;
const { lerp } = P;

const m = (y) => ((y - 126) * 148) / 710 / 1.75;
const MOON = [640, 116, 40];
// The foot of the wall, from the near end to the far one, and its top: "a high wall, of ancient structure".
const wallFoot = (x) => 735 - x * 0.25;
const HIGH = 2.6;
const wallTop = (x) => wallFoot(x) - HIGH * m(wallFoot(x));

function sky() {
  const rnd = dice(17), [mx, my, r] = MOON;
  return group(
    flat(box(0, 0, 1400, 640), "#1b293d"),
    f([[330, 0], [420, 90], [470, 190], [560, 300], [760, 330], [900, 260], [960, 130], [940, 0]], "#2a3c56"), f([[430, 0], [500, 80], [540, 190], [640, 260], [760, 250], [830, 140], [840, 0]], "#3a516d"),
    glow(P.ellipse(mx, my, r * 2.3, r * 2.3, 20), "#eef5fb"), glow(P.ellipse(mx, my, r * 1.55, r * 1.55, 20), "#eef5fb"),
    f(P.ellipse(mx, my, r, r, 20), "#fbfaf4"), many([[[mx - 20, my - 12], [mx - 9, my - 21], [mx + 2, my - 14], [mx - 3, my - 3], [mx - 15, my - 1]], [[mx + 7, my + 4], [mx + 20, my + 1], [mx + 23, my + 12], [mx + 11, my + 19]], [[mx - 12, my + 13], [mx - 3, my + 10], [mx, my + 20], [mx - 9, my + 24]]], "#dfe3e2"),
    // Clouds go over it: "a great black cloud sailed across the sky" two nights later.
    f([[0, 0], [470, 0], [440, 40], [350, 66], [300, 104], [180, 120], [90, 160], [0, 170]], "#0e1724"), f([[0, 196], [120, 178], [250, 150], [360, 118], [420, 122], [330, 160], [200, 200], [0, 236]], "#152234"),
    f([[1400, 0], [820, 0], [800, 30], [860, 60], [980, 70], [1100, 110], [1260, 128], [1400, 170]], "#0e1724"), f([[1400, 210], [1240, 176], [1080, 150], [960, 120], [900, 122], [1000, 160], [1180, 206], [1400, 260]], "#152234"),
    f([[556, 148], [604, 138], [650, 142], [700, 132], [742, 138], [700, 148], [640, 156], [590, 154]], "#22334a"),
    many(times(34, () => P.diamond(rnd(420, 1390), rnd(190, 330), 0.9)), "#c4d3e2"),
  );
}

// The old wall: heavy stones, one course over another, not mended for many years. The moon is behind
// it, so only its top has light.
function wall() {
  const rnd = dice(61), top = [], sets = [[], [], []], X1 = 868;
  for (let x = -4; x < X1; ) { const w = 0.62 * m(wallFoot(x)) * rnd(0.7, 1.3), gone = x > 60 && x < 330 ? rnd(-2, 9) : rnd(-3, 6); top.push([x, wallTop(x) + gone], [Math.min(X1, x + w - 1.5), wallTop(x + w) + gone + rnd(-1, 1)]); x += w; }
  const rows = 6;
  for (let r = 0; r < rows; r++) for (let x = -20 - (r % 2) * 20; x < X1; ) {
    const s = m(wallFoot(Math.max(0, x))), w = s * rnd(0.55, 1.15), at = (u, v) => [u, wallFoot(u) - (HIGH * m(wallFoot(u)) * v)], g = s * 0.02, v0 = r / rows, v1 = (r + 1) / rows;
    if (rnd(0, 1) > 0.04) sets[Math.floor(rnd(0, 2.99))].push([at(x + g, v1 - 0.012), at(x + w - g, v1 - 0.012 - rnd(0, 0.01)), at(x + w - g * rnd(0.6, 2), v0 + 0.012), at(x + g * rnd(0.6, 2), v0 + 0.014)]);
    x += w;
  }
  return group(flat([...top, [X1, wallFoot(X1)], [-4, wallFoot(0) + 1]], "#141c28"), many(sets[0], "#2c394a"), many(sets[1], "#26323f"), many(sets[2], "#344255"),
    many(top.filter((_, i) => i % 2 === 0).map((a, i) => { const b = top[i * 2 + 1]; return [[a[0], a[1] - 2.4], [b[0], b[1] - 2.4], [b[0], b[1] + 3.4], [a[0], a[1] + 3.4]]; }), "#9fb3c8"));
}

// One tree of the belt, in full leaf: a heavy black head, and a few boughs that the moon has found.
function tree(x, tall, { seed = 5, wide = 0.7, foot = wallFoot(x) + 12 } = {}) {
  const rnd = dice(seed), h = tall * m(foot), cy = foot - h * 0.63, rx = (h * wide) / 2, ry = h * 0.37, side = Math.sign(MOON[0] - x) || 1;
  // A head of leaves is many round boughs. leafy() gives one of them, with an uneven edge.
  const leafy = (cx, c, r, n = 8) => times(n, (i) => { const a = (i / n) * Math.PI * 2 + rnd(0, 0.3), q = r * rnd(0.86, 1.14); return [cx + Math.cos(a) * q, c + Math.sin(a) * q * 0.84]; });
  const boughs = times(9, (i) => { const a = (i / 9) * Math.PI * 2 + rnd(-0.15, 0.15); return leafy(x + Math.cos(a) * rx * 0.68, cy + Math.sin(a) * ry * 0.72, rx * rnd(0.4, 0.5)); });
  const inner = times(2, () => { const a = rnd(0, 6.28), q = rnd(0.1, 0.62); return leafy(x + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, rx * rnd(0.26, 0.36), 7); }), rim = times(4, (i) => { const a = -Math.PI / 2 + side * (0.05 + i * 0.36); return leafy(x + Math.cos(a) * rx * rnd(0.72, 0.86), cy + Math.sin(a) * ry * rnd(0.8, 0.94), rx * rnd(0.11, 0.18), 6); });
  return group(line([[x - h * 0.014, foot + 3], [x, foot - h * 0.18], [x + h * 0.012, foot - h * 0.42]], h * 0.056, "#060a10", [1.5, 0.8]), many([[[x - 2, foot - h * 0.2], [x - rx * 0.62, cy + ry * 0.5], [x - rx * 0.54, cy + ry * 0.44], [x + 3, foot - h * 0.27]], [[x + 2, foot - h * 0.22], [x + rx * 0.62, cy + ry * 0.46], [x + rx * 0.54, cy + ry * 0.4], [x - 3, foot - h * 0.3]]], "#060a10"),
    f(leafy(x, cy, rx * 0.86, 9), "#0a1119"), boughs.map((b) => f(b, "#0a1119")), inner.map((b, i) => f(b, i % 2 ? "#101a25" : "#0d1520")), rim.map((b, i) => f(b, i % 2 ? "#24364a" : "#1a2939")));
}
const trees = () => group(tree(826, 7.6, { seed: 3 }), tree(772, 6.2, { seed: 9 }), tree(716, 6.8, { seed: 14 }), tree(668, 5.6, { seed: 33 }), tree(620, 4.9, { seed: 21, wide: 0.66 }));
// "a great yew-tree" on the lawn (Ch. 21): low, broad, and older than the belt behind it.
function yew(x = 664, foot = 700) {
  const rnd = dice(83), leafy = (cx, c, r, k, n = 10) => times(n, (i) => { const a = (i / n) * Math.PI * 2 + rnd(0, 0.24), q = r * rnd(0.88, 1.13); return [cx + Math.cos(a) * q, c + Math.sin(a) * q * k]; });
  const boughs = [[-104, -40, 34], [-74, -72, 40], [-34, -98, 42], [14, -106, 44], [60, -88, 42], [96, -50, 36], [-50, -50, 44], [6, -58, 48], [54, -46, 40]];
  // Its lowest boughs hang down to the grass, and it is quite black under them.
  const skirt = [[x - 132, foot - 34], [x - 118, foot - 6], [x - 104, foot - 20], [x - 88, foot + 2], [x - 70, foot - 14], [x - 52, foot - 2], [x - 40, foot - 20], [x - 10, foot - 28], [x + 24, foot - 22], [x + 44, foot + 2], [x + 62, foot - 14], [x + 82, foot + 4], [x + 98, foot - 12], [x + 116, foot - 2], [x + 126, foot - 34], [x + 70, foot - 70], [x - 70, foot - 70]];
  return group(f([[x - 130, foot - 4], [x - 30, foot - 14], [x + 90, foot - 6], [x + 150, foot + 16], [x + 60, foot + 26], [x - 50, foot + 18]], "#0c1518"), f([[x - 60, foot - 50], [x + 70, foot - 50], [x + 56, foot + 4], [x - 50, foot + 2]], "#060b0e"), line([[x - 18, foot + 8], [x - 8, foot - 40]], 17, "#1a2422", [1.3, 1]), line([[x + 12, foot + 9], [x + 6, foot - 40]], 21, "#141d1c", [1.3, 1]), line([[x - 22, foot + 6], [x - 13, foot - 40]], 2.6, "#4a5f5e", [1, 1]),
    f(skirt, "#0b1618"), boughs.map(([a, b, r]) => f(leafy(x + a, foot + b, r, 0.7, 8), "#0b1618")), boughs.slice(0, 6).map(([a, b, r]) => f(leafy(x + a - 3, foot + b - r * 0.22, r * 0.62, 0.52, 7), "#122326")), boughs.slice(0, 6).map(([a, b, r]) => f(leafy(x + a - 4, foot + b - r * 0.46, r * 0.36, 0.42, 6), "#2b474b")));
}

// Grass under the moon, with the black shadows of the trees thrown down over it towards us.
function lawn() {
  const rnd = dice(41), edge = times(12, (i) => { const x = (i * 1400) / 11; return [x, x < 868 ? wallFoot(x) : 520]; });
  const fall = (x, w, l) => { const y = wallFoot(x) + 12, k = (x - MOON[0]) * 0.75; return f([[x - w * 0.2, y], [x + w * 0.2, y], [x + k * 0.6 + w * 0.7, y + l * 0.6], [x + k + w * 0.5, y + l], [x + k - w * 0.4, y + l * 0.98], [x + k * 0.6 - w * 0.6, y + l * 0.62]], "#101b20"); };
  return group(flat([...edge, [1400, 960], [0, 960]], "#1d2f33"), f([[0, 742], [240, 684], [520, 616], [800, 548], [860, 560], [700, 640], [420, 700], [180, 748], [0, 790]], "#294044"),
    fall(588, 90, 150), fall(646, 100, 170), fall(706, 110, 170), fall(770, 90, 160), fall(838, 80, 130),
    many(times(150, () => { const y = rnd(600, 956), x = rnd(0, 1390), s = m(y) / 60; return y < wallFoot(x) + 8 ? null : [[x, y], [x + 1.4 * s, y - rnd(4, 9) * s], [x + 2.4 * s, y]]; }).filter(Boolean), "#385254"));
}

// "a thin streak of white mist, that crept with almost imperceptible slowness across the grass" (Ch. 19);
// "then He moved the mist to the right and left" (Ch. 21). Two banks, and the dark lane between them.
// Every tongue is a curve that ends in a point: root, point, how far it bends, and how broad it is.
const tongue = (root, tip, bend, wide) => { const l = K.dist(root, tip), n = [-(tip[1] - root[1]) / l, (tip[0] - root[0]) / l], at = (t, k) => { const [x, y] = lerp(root, tip, t), q = bend * 4 * t * (1 - t) + k; return [x + n[0] * q, y + n[1] * q]; }; return [at(-0.16, wide * 0.8), at(0.06, wide * 0.55), at(0.3, wide * 0.38), at(0.54, wide * 0.24), at(0.78, wide * 0.1), at(1, 0), at(0.78, -wide * 0.09), at(0.54, -wide * 0.2), at(0.3, -wide * 0.34), at(0.06, -wide * 0.55), at(-0.16, -wide * 0.8)]; };
const TONGUES = [
  [[676, 828], [762, 792], 9, 30], [[600, 820], [690, 778], 9, 34], [[540, 806], [650, 734], 14, 48], [[470, 790], [556, 742], 10, 38], [[400, 776], [540, 680], 18, 62], [[330, 756], [410, 706], 10, 44], [[240, 752], [400, 652], 20, 74], [[160, 740], [250, 688], 12, 52], [[40, 760], [214, 660], 16, 70],
  [[650, 862], [736, 880], -7, 24], [[560, 872], [668, 900], -10, 34], [[440, 888], [566, 930], -12, 44], [[330, 910], [440, 952], -12, 44],
];
const FLAME = {
  over: [[812, 850], [770, 838], [724, 828], [672, 818], [612, 812], [556, 800], [500, 794], [444, 778], [386, 768], [320, 750], [250, 744], [180, 736], [100, 734], [40, 740], [-12, 746]],
  under: [[-12, 1000], [90, 980], [180, 954], [260, 938], [330, 928], [400, 914], [470, 902], [540, 886], [610, 876], [670, 868], [730, 862], [776, 858]],
};
function mist() {
  const { over, under } = FLAME;
  return group(
    // The upper bank.
    f([[806, 850], [770, 800], [720, 752], [650, 742], [590, 712], [530, 716], [460, 678], [390, 694], [330, 668], [250, 688], [170, 672], [90, 700], [-10, 706], ...[...over].reverse()], "#7f97ae"),
    f([[790, 836], [740, 782], [660, 762], [600, 734], [540, 740], [470, 702], [400, 714], [340, 688], [260, 704], [170, 686], [80, 712], [-10, 722], ...[...over].reverse()], "#b9cad9"),
    f([[784, 838], [730, 800], [664, 784], [604, 752], [548, 760], [500, 738], [460, 716], [420, 730], [376, 718], [330, 696], [284, 714], [180, 692], [120, 714], ...[...over].slice(0, -2).reverse()], "#eaf1f6"),
    // The nearer one.
    f([...under, [800, 846], [842, 872], [800, 900], [730, 904], [660, 924], [600, 938], [520, 942], [440, 975], [300, 985]], "#7f97ae"),
    f([...under, [796, 846], [820, 866], [770, 884], [700, 890], [640, 912], [570, 924], [500, 922], [420, 960], [300, 980]], "#c6d5e1"),
    f([...under, [790, 848], [780, 866], [716, 878], [650, 896], [590, 912], [524, 908], [470, 936], [400, 948], [344, 936], [280, 966]], "#f2f6f9"),
    // Where they meet it lies "thick against the wall, as though it were stealing up to the windows".
    f([[774, 858], [748, 834], [742, 800], [730, 772], [734, 738], [754, 716], [756, 688], [774, 664], [800, 656], [812, 632], [830, 612], [847, 604], [847, 866], [812, 872]], "#7f97ae"), f([[778, 856], [762, 830], [760, 798], [748, 772], [754, 744], [774, 726], [778, 700], [796, 682], [818, 676], [830, 654], [847, 640], [847, 862], [812, 866]], "#b9cad9"), f([[784, 854], [778, 826], [780, 796], [770, 774], [780, 752], [798, 738], [804, 716], [822, 706], [834, 690], [847, 680], [847, 858], [814, 862]], "#eaf1f6"),
  );
}

// "A dark mass spread over the grass, coming on like the shape of a flame of fire", and in it
// "thousands of rats with their eyes blazing red--like His, only smaller" (Ch. 21).
const RAT = [[-13, 0], [-11, -4.4], [-4, -7.4], [3, -7], [7.6, -10.6], [9.4, -8], [15.4, -2.4], [8, -0.4], [6.6, 1.6], [4.2, 0], [-5, 0.4], [-7, 1.8]];
// The few that run by themselves are seen whole.
const ALONE = [[-13, 0.4], [-11, -4.4], [-5, -7.4], [2, -7], [6, -8.4], [7.6, -10.6], [9.4, -8], [14, -4.4], [15.4, -2.2], [13, -0.8], [8, -0.4], [7, 1.4], [4.6, 1.4], [4.4, 0], [-5, 0.4], [-6.4, 1.8], [-9.6, 1.6]], LASH = [[-12, -2], [-18, -2.8], [-25, 0.2], [-32, -1.6], [-25, 1.6], [-18, -1.2], [-12, 0.4]];
const TAIL = [[-12, -2], [-19, -2.4], [-30, -1.6], [-19, -0.8], [-12, 0.6]];
const ratAt = (x, y, s, turn = 0, whole = false) => { const a = (turn * Math.PI) / 180, c = Math.cos(a) * s, d = Math.sin(a) * s; return (whole ? [ALONE, LASH] : [RAT, TAIL]).map((q) => q.map(([p, v]) => [x + p * c - v * d, y + p * d + v * c])); };
// Whoever chooses to look closely finds them stopped at his feet: "He held up his hand, and they all stopped".
const AHEAD = [[722, 806, 0.9, -12], [742, 818, 0.95, -4], [758, 878, 1, 8], [716, 898, 1.05, 10], [604, 912, 1.1, 14], [580, 728, 0.75, -16], [462, 694, 0.72, -20], [586, 778, 0.85, -12], [500, 948, 1.15, 14], [330, 680, 0.7, -18], [770, 830, 0.9, 0]];
function rats() {
  const { over, under } = FLAME, rnd = dice(97), body = [...over, ...under], tongues = TONGUES.map((t) => tongue(...t)), out = [], backs = [], eyes = [], size = (y) => m(y) / 56;
  for (let i = 0; i < 17; i++) { const { at: [x, y], dir } = P.along(over, 0.03 + i * 0.055 + rnd(0, 0.01)); out.push(...ratAt(x, y - 1, size(y) * rnd(0.85, 1.05), Math.atan2(-dir[1], -dir[0]) * 57.3 - 6)); }
  for (let i = 0; i < 16; i++) { const { at: [x, y], dir } = P.along(under, 0.12 + i * 0.054 + rnd(0, 0.01)); out.push(...ratAt(x, y + 6, size(y) * rnd(0.85, 1.05), Math.atan2(dir[1], dir[0]) * 57.3 + 4)); }
  // Rats run along the back of every tongue as well.
  TONGUES.forEach(([root, tip, bend, wide], i) => { const n = Math.round(K.dist(root, tip) / 52), up = i < 9 ? -1 : 1; for (let k = 0; k < n; k++) { const t = 0.2 + (k / n) * 0.62, [x, y] = lerp(root, tip, t), l = K.dist(root, tip), nx = -(tip[1] - root[1]) / l, ny = (tip[0] - root[0]) / l, q = bend * 4 * t * (1 - t) + up * wide * 0.4 * (1 - t); out.push(...ratAt(x + nx * q, y + ny * q + 2, size(y) * rnd(0.7, 0.86), Math.atan2(tip[1] - root[1], tip[0] - root[0]) * 57.3)); } });
  out.push(...AHEAD.flatMap(([x, y, s, t]) => ratAt(x, y, s * 1.1, t, true)));
  const within = (l, [x, y]) => { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [c, d] = l[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; }, inside = (p) => within(body, p) || tongues.some((t) => within(t, p));
  // No eye lies where the words of the Count's offer run over the dark.
  const [wa, wb, wide] = WORDS, words = ([x, y]) => { const t = (x - wa[0]) / (wb[0] - wa[0]); return t > -0.03 && t < 1.03 && Math.abs(y - (wa[1] + (wb[1] - wa[1]) * t) + 6) < wide; };
  for (let i = 0; i < 1500; i++) { const x = 806 * rnd(0, 1) ** 0.86, y = rnd(664, 956), s = size(y) * 0.95; if (!inside([x - 3, y]) || !inside([x + 9 * s, y]) || words([x, y]) || words([x + 9, y])) continue; const r = 1.5 * s * rnd(0.85, 1.2); if (eyes.some(([[a, b]]) => Math.abs(a - x) < 16 * s && Math.abs(b - y) < 8 * s)) continue; eyes.push(P.diamond(x, y, r, r * 0.86), P.diamond(x + 5.2 * s, y + 0.4 * s, r, r * 0.86)); if (rnd(0, 1) < 0.28) backs.push([[x - 22 * s, y - 1 * s], [x - 14 * s, y - 6 * s], [x - 5 * s, y - 5.4 * s], [x - 14 * s, y - 4.4 * s]].map(([a, b]) => [a, b])); }
  return group(black(group(f(body, TINT.BLACK), many(tongues, TINT.BLACK))), many(out, "#150d11"), many(backs.filter((b) => b.every(inside) && !b.some(words)), "#2a3340"), many(eyes, "#ff2a2e"));
}
// Where the promise stands on the dark mass: its two ends, and half its height.
const WORDS = [[150, 838], [560, 850], 17];

module.exports = { WORDS, yew, m, MOON, wallFoot, wallTop, HIGH, sky, wall, trees, lawn, mist, rats, FLAME, ratAt, kept, lerp };
