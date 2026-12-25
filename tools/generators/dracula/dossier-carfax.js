// Carfax over the wall, further off and so smaller than the doctors' house: the chapel cut open, "part
// of a keep, with only a few windows high up and heavily barred", and what has been added to it "in a
// very straggling way" (Ch. 2). The great door of the chapel is on the far side of the house (Ch. 8).
//
// The minute is the one of the whistle: the rats have come out of the floor, Arthur has opened the
// great door, and the three terriers stand at the threshold with their noses lifted (Ch. 19).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const S = require("./castle-stone");
const { f, flat, line, glow, box, many, room, wallOf, battlements, arch, voussoirs, kept } = S;
const { group, dice, times, place } = K;
const { lerp } = P;

const FLOOR = 486, SIZE = 0.75; // people over there, against the cast's own hundred units
const CHAPEL = { x: 60, y: 292, w: 362, h: FLOOR - 292 };
const STONE = { base: "#1b2431", hi: "#44546a", mid: "#374559", lo: "#2c394b" }, LIT = { base: "#56677d", hi: "#c3d0dd", mid: "#a9b9c9", lo: "#91a2b5" };

// So far off nobody sees a shirt button, or whether a small edge is round. What covers less than least
// square units is left out, and what covers less than round has straight sides.
const plain = (part, least, round = 70) => { const g = group(part), size = (s) => Math.abs(S.area(s.points)) / 2; return { ...g, structures: g.structures.filter((s) => size(s) >= least).map((s) => { if (size(s) >= round) return s; const { soft, ...hard } = s; return hard; }) }; };

// The ground of Carfax, with "a deep, dark-looking pond" among its trees (Ch. 2).
function grounds() {
  const bar = (x, y, w, h) => [[x, y], [x + w * 0.4, y - h], [x + w, y], [x + w * 0.5, y + h * 0.7]], rnd = dice(19);
  return group(flat([[0, 470], [880, 470], [880, 540], [0, 600]], "#141e27"), f([[0, 500], [120, 484], [420, 486], [420, 520], [0, 560]], "#1c2a31"),
    f([[-6, 520], [30, 508], [90, 504], [150, 507], [196, 514], [206, 524], [170, 540], [90, 556], [-6, 560]], "#0a121c"), f([[-6, 519], [30, 507], [90, 503], [150, 506], [197, 513], [150, 509], [90, 507], [34, 511], [-6, 523]], "#6d849c"), many(times(16, () => bar(rnd(0, 150), rnd(514, 542), rnd(12, 34), 0.9)), "#8ba3ba"));
}
// The parts that stand behind: roofs and stacks of every age, between the keep and the trees.
const behind = () => group(flat([[566, 486], [566, 330], [590, 292], [660, 292], [690, 330], [690, 486]], "#172231"), flat([[562, 332], [590, 288], [662, 288], [694, 332]], "#223144"), line([[590, 288], [662, 288]], 2.4, "#8ea4ba", [1, 1]), flat(box(604, 250, 16, 42), "#1a2634"), flat(box(616, 250, 4, 42), "#8ea4ba"), flat([[690, 486], [690, 372], [716, 338], [780, 338], [800, 372], [800, 486]], "#141e2b"), line([[716, 338], [780, 338]], 2, "#7d93aa", [1, 1]), flat(box(736, 306, 13, 34), "#17222f"));

function keep() {
  const x0 = 430, x1 = 566, y = 142, tops = battlements(x0, x1, y, { tooth: 17, gap: 11, high: 14, seed: 12, ruin: 0.4 }), body = [...tops, [x1, y], [x1, FLOOR], [x0, FLOOR]], hole = [[x0 + 6, FLOOR], [x0 + 6, 404], [x1 - 18, 404], [x1 - 18, FLOOR]];
  const wall = wallOf(body, { stone: STONE, course: () => 14, ratio: 1.9, seed: 8, holes: [hole] }), side = kept(wallOf([[x1 - 13, y - 2], [x1, y - 8], [x1, FLOOR], [x1 - 13, FLOOR]], { stone: LIT, course: () => 14, ratio: 1.2, seed: 9 }), box(x1 - 13, y - 14, 20, 400));
  const bar = (x, v) => group(flat(box(x - 3, v - 4, 26, 42), "#1b2431"), flat(P.facet(arch(x, v + 34, 20, 34), "#000").structures[0].points, "#05080d"), many([box(x + 4.4, v + 3, 2, 31), box(x + 9.4, v, 2, 34), box(x + 14.4, v + 3, 2, 31), box(x, v + 12, 20, 1.8), box(x, v + 23, 20, 1.8)], "#8d9db0"));
  return group(wall, side, bar(454, 178), bar(512, 178), bar(484, 252));
}
// Under the keep the passage from the hall to the low arched door, and the hall with the labelled keys.
function passage() {
  const x0 = 436, x1 = 548, y = 404;
  const rags = [[x0 + 2, y], [x0 + 22, y], [x0 + 15, y + 9], [x0 + 12, y + 20], [x0 + 8, y + 10], [x0 + 3, y + 26]], rags2 = [[x1, y], [x1 - 26, y], [x1 - 19, y + 8], [x1 - 15, y + 22], [x1 - 11, y + 9], [x1 - 5, y + 28]];
  return group(flat(box(x0, y, x1 - x0, FLOOR - y), "#0a0f16"), flat([[x0, y], [x1, y], [x1 - 10, y + 8], [x0 + 10, y + 8]], "#0e151e"), flat([[x0, FLOOR], [x1, FLOOR], [x1 - 10, FLOOR - 10], [x0 + 10, FLOOR - 10]], "#25303d"),
    many([rags, rags2], "#3d4a59"),
    // The table with "a great bunch of keys, with a time-yellowed label on each".
    flat([[x1 - 48, FLOOR - 33], [x1 - 6, FLOOR - 33], [x1 - 4, FLOOR - 29], [x1 - 50, FLOOR - 29]], "#8292a4"), many([box(x1 - 46, FLOOR - 29, 3.4, 27), box(x1 - 11, FLOOR - 29, 3.4, 27)], "#3a4654"), line(K.ring(x1 - 28, FLOOR - 37, 4, 3, 8), 1.2, "#b7c4d2", [1, 1]), many([[-6, 0], [-2, 1], [3, 1], [7, 0]].map(([a, b]) => box(x1 - 29 + a, FLOOR - 36 + b, 3, 4)), "#e2c67c"),
    // "the high lights of the Count's evil face, the ridge of the nose, the red eyes, the red lips".
    place(group(line([[0, -16], [-1.4, -9], [-3.8, -4.6]], 1.3, "#cfdae4", [0.6, 1]), line([[3, -21], [6, -25], [9, -22]], 0.9, "#8fa0b3"), f(P.ellipse(-1.6, -13.4, 1.4, 1, 6), "#e0222c"), f(P.ellipse(4.4, -13.2, 1.6, 1, 6), "#e0222c"), line([[-2.6, -0.8], [1.6, -0.4], [4.4, -1.2]], 1.3, "#c8202c", [0.8, 0.6]), line([[-1, 5], [2, 6.6], [6, 5]], 0.9, "#8fa0b3")), x0 + 36, 442, { scale: 1 }));
}

// One box of the fifty, seen from its end, as on the sheet of the castle.
function boxes(r) {
  const ends = [], tops = [], sides = [], ropes = [], lids = [], columns = [1, 2, 3, 3, 4, 4, 4, 4, 4], wide = 20.4, tall = 15.6, t0 = 0.34, t1 = 0.62;
  const [a, b] = r.at(0.475, 1, t0), [a2, b2] = r.at(0.475, 1, t1), s = 1, q = r.size(t1) / r.size(t0);
  columns.forEach((n, k) => { for (let v = 0; v < n; v++) { const x = a + k * wide * s, x2 = a2 + k * wide * q, y = b - v * tall * s, y2 = b2 - v * tall * q, w = wide - 1.3, w2 = wide * q - 1.2, h = tall - 0.9, h2 = tall * q - 0.8;
    if (v === n - 1) tops.push([[x, y - h], [x + w, y - h], [x2 + w2, y2 - h2], [x2, y2 - h2]]);
    if (v >= (columns[k - 1] || 0)) sides.push([[x, y - h], [x2, y2 - h2], [x2, y2], [x, y]]);
    ends.push(box(x, y - h, w, h)); lids.push(box(x, y - h + 3.2, w, 0.9)); ropes.push([[x + w * 0.28, y - h * 0.62], [x + w * 0.36, y - h * 0.3], [x + w * 0.64, y - h * 0.3], [x + w * 0.72, y - h * 0.62], [x + w * 0.62, y - h * 0.42], [x + w * 0.38, y - h * 0.42]]); } });
  if (ends.length !== 29) throw new Error("Twenty-nine boxes are left in the chapel (Ch. 19)");
  const art = group(many(sides, "#4a3e33"), many(tops, "#b3a88f"), many(ends, "#87755f"), many(lids, "#43372b"), many(ropes, "#cdbb96"));
  return { art, ends: ends.map((p) => [p[0][0], p[0][1], p[1][0] - p[0][0]]) };
}

// The men: small electric lamps on their breasts, withered garlic round their necks.
const MEN = [
  ["arthur", 112, true, { state: "whistle" }, [[-1, -0.1], 66, 24], 0],
  ["jonathan", 162, false, { state: "guest", hands: [[17, -52], [-8, -48]] }, [[1, -0.03], 256, 20], 6],
  ["vanhelsing", 136, false, { state: "bag", pose: "walk", hands: [[25, -76], [0, -47]] }, [[1, -0.26], 164, 34], 0],
  ["seward", 190, false, { state: "doctor", chest: [-2.6, -82], hands: [[19, -64], [-6, -46]] }, [[1, 0.06], 136, 34], 3],
  ["quincey", 224, false, { state: "bowie", hold: [null, null], pose: "walk", chest: [-3, -80.6], hands: [[17, -58], [-9, -52]] }, [[1, 0.3], 100, 40], 0],
];
const breast = ([, x, flip, , , back]) => [x + (flip ? -5.4 : 5.4), FLOOR - 1 - back - 71 * SIZE];
function beams() {
  return MEN.map((n) => { const [a, b] = breast(n), [[u, v], l, w] = n[4], d = Math.hypot(u, v), e = [a + (u / d) * l, b + (v / d) * l], p = [-v / d, u / d], cone = (k) => [[a, b], [e[0] + p[0] * w * k, e[1] + p[1] * w * k], [e[0] + (u / d) * w * 0.3, e[1] + (v / d) * w * 0.3], [e[0] - p[0] * w * k, e[1] - p[1] * w * k]]; return kept(group(glow(cone(1), "#fff3cf"), glow(cone(0.62), "#fff3cf")), box(CHAPEL.x - 40, CHAPEL.y, CHAPEL.w + 40, CHAPEL.h)); });
}
const men = () => MEN.map((n) => { const [who, x, flip, own] = n, [a, b] = breast(n), garlic = times(5, (i) => P.diamond(a + (flip ? 1 : -1) * (6 - i * 1.7), b - 9.6 + Math.sin((i / 4) * Math.PI) * 3.4, 1.7, 1.5)); return group(plain(C.person(who, { fine: false, x, y: FLOOR - 1 - n[5], scale: SIZE * (1 - n[5] * 0.006), flip, light: { tint: "#e8edf0", much: 0.6, shade: "#0a0f18", deep: 0.5 }, from: [flip ? -1 : 1, -0.3], ...own }), 2.4), many(garlic, "#e9e4d0")); });

const lamps = () => MEN.map(breast).map(([a, b]) => group(glow(P.ellipse(a, b, 6.6, 6.6, 9), "#fff3cf"), f(P.ellipse(a, b, 2.1, 2.1, 7), "#ffffff")));

// "a whole mass of phosphorescence, which twinkled like stars", and then "like a bank of earth set with fireflies".
function vermin() {
  const rnd = dice(57), bank = [[238, 488], [252, 479], [274, 480], [292, 474], [318, 477], [342, 472], [368, 475], [394, 470], [421, 471], [421, 488]], eyes = [];
  const inside = (x, y) => { for (let i = 1; i < bank.length - 1; i++) if (x < bank[i][0]) { const [a, b] = [bank[i - 1], bank[i]]; return y > a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]) + 2; } return false; };
  for (let i = 0; i < 300 && eyes.length < 110; i++) { const x = rnd(250, 416), y = rnd(470, 485); if (inside(x, y) && !eyes.some(([[a, b]]) => Math.abs(a - x) < 5 && Math.abs(b - y) < 3)) eyes.push(P.diamond(x, y, 1, 0.9), P.diamond(x + 2.6, y + 0.2, 1, 0.9)); }
  return group(f(bank, "#090d13"), many(eyes, "#f1e7a0"));
}
const dogs = () => [[70, -34, 4], [84, -30, 0], [98, -38, 2]].map(([x, turn, up], i) => C.beast("terrier", { x, y: FLOOR - 1 + (i === 1 ? 3 : 0), scale: SIZE * 1.16, turn: turn * 0.4, light: { tint: "#f2f5f7", much: 0.6, shade: "#0a0f18", deep: 0.5 }, from: [1, -0.4] }));

const roomOf = () => room({ ...CHAPEL, d: 0.3, vx: 0.5, vy: 0.14, tint: { ceiling: "#0b1119", left: "#141c28", right: "#10171f", back: "#1a2430", floor: "#2b3643" } });
function chapel() {
  const r = roomOf(), { x, y, w, h } = CHAPEL, rnd = dice(105);
  const [bx, by] = r.at(0, 1, 1), [ex] = r.at(1, 1, 1), bay = (ex - bx) / 3, back = [r.at(0, 0, 1), r.at(1, 0, 1), r.at(1, 1, 1), r.at(0, 1, 1)];
  const point = (cx, half, foot, top) => [[cx - half, foot], [cx - half, top + 30], [cx - half * 0.72, top + 14], [cx, top], [cx + half * 0.72, top + 14], [cx + half, top + 30], [cx + half, foot]];
  return group(r.shell,
    many(times(26, () => { const u = rnd(0.01, 0.92), v = rnd(0.06, 0.9); return [r.at(u, v, 1), r.at(u + rnd(0.04, 0.08), v, 1), r.at(u + 0.06, v + 0.055, 1), r.at(u, v + 0.055, 1)]; }), "#222e3c"),
    // The vault: ribs from pillar to pillar.
    times(3, (i) => { const c = bx + bay * (i + 0.5); return group(f(point(c, bay * 0.5, by - 62, back[0][1] - 2), "#101822"), f(point(c, bay * 0.42, by - 62, back[0][1] + 7), "#1a2430")); }),
    many(times(4, (i) => box(bx + bay * i - 3, back[0][1] + 24, 6, by - back[0][1] - 24)), "#37455a"), many(times(4, (i) => box(bx + bay * i - 5, back[0][1] + 22, 10, 5)), "#5a6b80"),
    // Cobwebs like old rags in the corners.
    many([[[x, y], [x + 46, y], [x + 32, y + 12], [x + 26, y + 30], [x + 18, y + 16], [x + 10, y + 44], [x + 4, y + 26], [x, y + 50]], [[x + w, y], [x + w - 52, y], [x + w - 36, y + 10], [x + w - 28, y + 32], [x + w - 20, y + 16], [x + w - 9, y + 48], [x + w, y + 30]]], "#2d3948"),
    // Where twenty-one stood the dust is torn up, all the way to the great door.
    f([r.at(0.02, 1, 0.1), r.at(0.1, 1, 0.6), r.at(0.44, 1, 0.7), r.at(0.46, 1, 0.2), r.at(0.2, 1, 0.06)], "#465463"), many(times(9, (i) => { const u = 0.05 + rnd(0, 0.36), t = rnd(0.1, 0.6); return [r.at(u, 1, t), r.at(u + 0.09, 1, t + 0.03), r.at(u + 0.1, 1, t + 0.06), r.at(u, 1, t + 0.04)]; }), "#28323f"));
}
// The walls of the chapel in section, its broken roof, and the great oak door that stands open.
function shell() {
  const { x, y, w, h } = CHAPEL, ring = [[x - 22, FLOOR], [x - 22, y - 14], [x + w + 8, y - 14], [x + w + 8, FLOOR]], door = [[x - 23, FLOOR], [x - 23, 392], [x + 1, 392], [x + 1, FLOOR]], inner = [[x + w - 1, FLOOR], [x + w - 1, 418], [x + w + 9, 418], [x + w + 9, FLOOR]];
  const rnd = dice(5), wall = wallOf(ring, { stone: { base: "#19212d", hi: "#4d5d73", mid: "#3e4c60", lo: "#313e50" }, course: () => 11, ratio: 1.7, seed: 4, holes: [[[x, FLOOR], [x, y], [x + w, y], [x + w, FLOOR]]] });
  return { base: group(
    // Rafters where the roof has fallen, slates where it has not.
    flat([[x - 26, y - 12], [x + 44, y - 66], [x + w - 40, y - 66], [x + w + 12, y - 12]], "#1b2737"), many(times(4, (i) => [[x - 14 + i * 14, y - 22 - i * 11], [x + w + 2 - i * 11, y - 22 - i * 11], [x + w + 2 - i * 11, y - 21 - i * 11], [x - 14 + i * 14, y - 21 - i * 11]]), "#111a26"), many(times(34, () => { const i = Math.floor(rnd(0, 3.99)), a = rnd(x + 40, x + w - 44), b = y - 22 - i * 11; return [[a, b - 11], [a + 1.1, b - 11], [a + 1.1, b], [a, b]]; }), "#111a26"),
    f([[x + 56, y - 68], [x + 78, y - 50], [x + 74, y - 34], [x + 98, y - 26], [x + 122, y - 36], [x + 116, y - 54], [x + 134, y - 68]], "#2a3c56"), many([0, 1, 2, 3].map((i) => [[x + 68 + i * 18, y - 66], [x + 71 + i * 18, y - 66], [x + 66 + i * 18, y - 22], [x + 63 + i * 18, y - 22]]), "#0e151f"),
    line([[x + 134, y - 66], [x + w - 40, y - 66]], 2.8, "#93a8bd", [1, 1]), line([[x + 44, y - 66], [x + 57, y - 66]], 2.8, "#93a8bd", [1, 1]), line([[x + w - 40, y - 66], [x + w + 12, y - 12]], 3, "#a9bccd", [1, 1]),
    // A little bell-cote with no bell.
    flat([[x - 14, y - 22], [x - 14, y - 74], [x, y - 94], [x + 14, y - 74], [x + 14, y - 40]], "#2c394b"), flat([[x - 6, y - 50], [x - 6, y - 66], [x, y - 75], [x + 6, y - 66], [x + 6, y - 50]], "#3a516d"), flat([[x, y - 95], [x + 15, y - 74], [x + 15, y - 40], [x + 11.6, y - 42], [x + 11.6, y - 73], [x, y - 90]], "#a9bccd"),
    wall.base), stones: group(wall.stones,
    flat([door[0], door[1], door[2], door[3]].map(([a, b]) => [a, b]), "#0b1119"), flat([[x - 23, FLOOR], [x + 1, FLOOR], [x + 1, FLOOR + 3], [x - 23, FLOOR + 3]], "#5f7085"),
    // The great door, swung outwards: oak, ribbed with iron.
    flat([[x - 22, 392], [x - 42, 386], [x - 42, FLOOR + 6], [x - 22, FLOOR]], "#5a4432"), many([[400, 396], [434, 434], [468, 472]].map(([p, q]) => [[x - 22, p], [x - 42, q - 2], [x - 42, q + 3], [x - 22, p + 4]]), "#8fa0b2"), line([[x - 42, 386], [x - 42, FLOOR + 6]], 1.8, "#a9b8c7", [1, 1]),
    flat(inner, "#0a0f16"), line([[x + w - 1, 418], [x + w + 9, 418]], 3, "#6d7f94", [1, 1])) };
}

// Where the end of every box is, for whoever has to lay something on it.
const ends = () => boxes(roomOf()).ends;
const pile = () => boxes(roomOf()).art;
module.exports = { lamps, beams, vermin, pile, plain, ends, FLOOR, SIZE, CHAPEL, MEN, breast, grounds, behind, keep, passage, chapel, shell, men, dogs };
