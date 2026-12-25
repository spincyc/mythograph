// The doctors' house in section, from the side of the lawn: Renfield's room on the ground floor, the
// Harkers' room over it (Ch. 19, 22), and the study between the two floors, for Mina goes "down" to
// it and Arthur "ran downstairs" from it (Ch. 17, 21). The mist takes the only way there is: in by the
// window, out by the door, up the stairs, and through the joinings of Mina's door.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const S = require("./castle-stone");
const { black, TINT } = require("./cast-light");
const { f, flat, line, glow, box, many, room, kept } = S;
const { group, dice, times, place } = K;
const { lerp, strokes } = P;

const SIZE = 1.46; // people in this house, against the cast's own hundred units
const GROUND = 838;
const L = {
  cell: { x: 866, y: 604, w: 218, h: 202 },
  bed: { x: 866, y: 368, w: 218, h: 202 },
  stairs: { x: 1098, y: 368, w: 104, h: 438 },
  study: { x: 1216, y: 508, w: 184, h: 196 },
};
const WARM = { ceiling: "#2e1c13", left: "#7d4d2b", right: "#5f3a22", back: "#96602f", floor: "#4d301d" };
const quad = (r, u0, v0, u1, v1, t = 1) => [r.at(u0, v0, t), r.at(u1, v0, t), r.at(u1, v1, t), r.at(u0, v1, t)];
// Rings of lamplight, cut off straight where the walls of the room are.
const halo = (k, x, y, r, tint, n = 3, sx = 1, sy = 1) => { const g = kept(times(n, (i) => { const q = r * (1 - i / (n + 0.6)); return glow(P.ellipse(x, y, q * sx, q * sy, 26), tint); }), box(L[k].x, L[k].y, L[k].w, L[k].h)); return { ...g, structures: g.structures.map(({ soft, ...one }) => one) }; };
const flame = (x, y, w, h, lean = 0) => group(f(P.flame(x, y, w, h, lean), "#ff9a38"), f(P.flame(x, y - h * 0.05, w * 0.56, h * 0.62, lean * 0.5), "#ffeebb"));
const MIST = ["#8ea4b8", "#c2d1dd", "#f2f6f9"];
// A gas jet on a bracket from the wall.
const gas = (x, y, h, s = 1) => group(line([[x, y + 13 * s], [x, y + 3 * s]], 1.8 * s, "#c9974a", [1, 1]), line([[x - 4 * s, y + 13 * s], [x + 4 * s, y + 13 * s]], 2.6 * s, "#c9974a", [1, 1]), flame(x, y + 3 * s, 5.4 * h * s, 13 * h * s));

// ---- the shell ----
function shell() {
  const rnd = dice(71), brick = [], pale = [], [x0, x1] = [846, 1400];
  const put = (x, y, w, h) => { for (let v = y, r = 0; v < y + h - 4; v += 8, r++) for (let u = x - (r % 2) * 9; u < x + w; u += 18) { const a = Math.max(x, u), b = Math.min(x + w, u + 16.6), q = rnd(0, 1); if (b - a > 3 && q < 0.62) (q < 0.12 ? pale : brick).push(box(a, v, b - a, 6.6)); } };
  put(1204, 722, 196, 116); put(846, 808, 358, 30); put(1204, 490, 196, 16); put(866, 572, 218, 30); put(846, 356, 358, 12);
  return group(
    // Slates and chimneys, with the moon on one side of them.
    flat(box(1160, 232, 44, 80), "#332b33"), flat(box(1160, 232, 9, 80), "#8d9cb0"), flat(box(1154, 226, 56, 8), "#4a4350"), many([box(1163, 210, 11, 17), box(1177, 206, 11, 21), box(1191, 210, 11, 17)], "#5a4038"), many([box(1163, 210, 3, 17), box(1177, 206, 3, 21), box(1191, 210, 3, 17)], "#9fb0c4"),
    flat([[832, 358], [884, 286], [1174, 286], [1220, 358]], "#26354a"), many(times(6, (i) => [[838 + i * 8, 350 - i * 11], [1216 - i * 7, 350 - i * 11], [1216 - i * 7, 351 - i * 11], [838 + i * 8, 351 - i * 11]]), "#1a2738"), many(times(40, () => { const i = Math.floor(rnd(0, 5.99)), x = rnd(884, 1160), y = 350 - i * 11; return [[x, y - 11], [x + 1.2, y - 11], [x + 1.2, y], [x, y]]; }), "#1a2738"), flat([[832, 358], [884, 286], [890, 286], [842, 358]], "#c6d5e3"), line([[884, 286], [1174, 286]], 3.4, "#9fb3c8", [1, 1]),
    flat([[1204, 492], [1204, 420], [1400, 420], [1400, 492]], "#223045"), many(times(6, (i) => box(1204, 430 + i * 10.6, 196, 1)), "#182436"), flat(box(1204, 418, 196, 3.4), "#7f94ab"), 
    flat([[x0, 356], [1206, 356], [1206, 490], [x1, 490], [x1, GROUND], [x0, GROUND]], "#33272b"), many(brick, "#403034"), many(pale, "#4b3837"),
    // The moon runs down the edge of the outer wall.
    flat(box(x0, 356, 4.4, GROUND - 356), "#b9c8d7"), flat(box(x0 - 6, 352, 372, 6), "#6f839a"), flat(box(1204, 486, 196, 5), "#5f7188"),
    // Under the study there is only wall.
    flat(box(1222, 776, 44, 38), "#0f131a"), many(times(4, (i) => box(1229 + i * 9.6, 776, 2.2, 38)), "#56616e"), flat(box(1216, 814, 56, 5), "#76604f"),
  );
}
// A window of the outer wall, cut through: sill, head and sash, seen from the side.
const slot = (y0, y1, open) => group(flat(box(846, y0, 20, y1 - y0), "#1b2738"), glow(box(846, y0, 20, y1 - y0), "#dbe8f3"), flat(box(842, y1, 27, 6), "#d5e0ea"), flat(box(844, y0 - 5, 24, 5), "#8d9cb0"), line([[858, y0], [858, (y0 + y1) / 2 + 2]], 2.6, "#e9f0f5", [1, 1]), line([[853.6, (y0 + y1) / 2 - 3], [853.6, y1 - open]], 2.6, "#ffffff", [1, 1]));

// ---- Renfield's room ----
function cell() {
  const r = room({ ...L.cell, d: 0.2, vy: 0.4, tint: { ...WARM, back: "#8f5b2e" } }), { x, y, w, h } = L.cell, foot = y + h, win = [r.at(0, 0.22, 0.12), r.at(0, 0.22, 0.86), r.at(0, 0.68, 0.86), r.at(0, 0.68, 0.12)];
  const [gx, gy] = r.at(0.83, 0.26, 1), door = [r.at(1, 0.26, 0.2), r.at(1, 0.26, 0.82), r.at(1, 1, 0.82), r.at(1, 1, 0.2)];
  return group(r.shell, many(times(7, (i) => { const a = r.at((i + 1) / 8, 1), b = r.at((i + 1) / 8, 1, 1); return [[a[0] - 0.6, a[1]], [a[0] + 0.6, a[1]], [b[0] + 0.4, b[1]], [b[0] - 0.4, b[1]]]; }), "#382213"), flat([r.at(0, 0.62, 1), r.at(1, 0.62, 1), r.at(1, 0.635, 1), r.at(0, 0.635, 1)], "#6e4524"),
    halo("cell", gx, gy, 96, "#ffb45a", 4, 1.2, 1), gas(gx, gy - 6, 1),
    // The window with its bars, and the night in it.
    flat(win, "#25384f"), flat([win[0], win[1], lerp(win[1], win[2], 0.08), lerp(win[0], win[3], 0.08)], "#d9b98a"), many([0.3, 0.62].map((t) => { const a = lerp(win[0], win[1], t), b = lerp(win[3], win[2], t); return [[a[0] - 1, a[1]], [a[0] + 1, a[1]], [b[0] + 1, b[1]], [b[0] - 1, b[1]]]; }), "#c9d6e2"),
    // The door into the passage, with its observation-trap (Ch. 8).
    flat(door, "#3c2415"), flat([lerp(door[0], door[3], 0.22), lerp(door[1], door[2], 0.22), lerp(door[1], door[2], 0.32), lerp(door[0], door[3], 0.32)], "#ffcf7a"),
    // A bed, a stool, and the little boxes where the flies and spiders were (Ch. 18, 19).
    flat([[x + 126, foot - 44], [x + 212, foot - 44], [x + 218, foot - 34], [x + 118, foot - 34]], "#d8c7a4"), f([[x + 118, foot - 35], [x + 218, foot - 35], [x + 218, foot - 18], [x + 196, foot - 15], [x + 168, foot - 19], [x + 140, foot - 14], [x + 118, foot - 18]], "#9a8262"), f([[x + 178, foot - 44], [x + 186, foot - 53], [x + 210, foot - 52], [x + 214, foot - 42]], "#f3e8cf"), many([box(x + 120, foot - 52, 3.4, 52), box(x + 213, foot - 70, 3.4, 70)], "#2a1a12"), line([[x + 121, foot - 51], [x + 121, foot - 34]], 3, "#2a1a12", [1, 1]),
    flat([[x + 86, foot - 33], [x + 112, foot - 33], [x + 114, foot - 28], [x + 84, foot - 28]], "#b5834d"), many([[[x + 87, foot - 28], [x + 91, foot - 28], [x + 88, foot], [x + 84, foot]], [[x + 107, foot - 28], [x + 111, foot - 28], [x + 114, foot], [x + 110, foot]]], "#5a371d"), many([box(x + 91, foot - 40, 9, 7), box(x + 101, foot - 38, 7, 5)], "#e0c48f"));
}

// Renfield at the sash.
function renfield() {
  const { x, y, h } = L.cell, foot = y + h;
  return C.person("renfield", { x: x + 50, y: foot - 2, scale: SIZE, flip: true, light: "lamp", from: [-1, -0.5], pose: "stand", chest: [3.4, -81], hands: [[30.6, -57], [28, -54]], head: 4 });
}

// ---- the stairs ----
const FLIGHT = { low: [[1106, 806], [1184, 704]], high: [[1184, 704], [1112, 570]] };
function stairs() {
  const { x, y, w, h } = L.stairs, foot = y + h, r = room({ x, y, w, h, d: 0.16, vy: 0.5, tint: { ceiling: "#2a1a12", left: "#6e4326", right: "#563520", back: "#7f4f2a", floor: "#4a2e1c" } });
  const flight = ([a, b], n, tread, front, under) => { const dx = (b[0] - a[0]) / n, dy = (b[1] - a[1]) / n, up = times(n, (i) => [[a[0] + dx * i, a[1] + dy * i], [a[0] + dx * i, a[1] + dy * (i + 1)], [a[0] + dx * (i + 1), a[1] + dy * (i + 1)]]).flat(); return group(flat([...up, [b[0], b[1] + 13], [a[0] + dx * 1.2, a[1] + (dy > 0 ? 0 : 0) + 2]], under), many(times(n, (i) => { const p = [a[0] + dx * i, a[1] + dy * (i + 1)]; return [[p[0], p[1]], [p[0] + dx, p[1]], [p[0] + dx, p[1] + 3], [p[0], p[1] + 3]]; }), tread), many(times(n, (i) => box(a[0] + dx * i - 0.7, a[1] + dy * (i + 1), 1.4, -dy)), front)); };
  const rail = ([a, b], hgt, tint) => group(line([[a[0], a[1] - hgt], [b[0], b[1] - hgt]], 3, tint, [1, 1]), many(times(7, (i) => { const p = lerp(a, b, (i + 0.5) / 7); return box(p[0] - 0.7, p[1] - hgt, 1.4, hgt - 4); }), tint));
  return group(r.shell, halo("stairs", 1150, 446, 74, "#ffb45a", 3, 0.9, 1), halo("stairs", 1136, 660, 70, "#ffb45a", 3, 0.9, 1), gas(1150, 440, 0.9), gas(1128, 652, 0.9),
    flat(box(x, 570, 16, 8), "#c08a4c"), flight(FLIGHT.high, 9, "#b07b42", "#5a3820", "#48291a"), rail(FLIGHT.high, 44, "#39210f"),
    flat(box(1182, 704, 20, 9), "#c99350"), flight(FLIGHT.low, 8, "#d8a45c", "#7a4c29", "#553219"), rail(FLIGHT.low, 44, "#2f1b0e"));
}
// The doors of the house are cut through too: a dark upright in the wall.
const door = (x, foot, tall = 146) => group(flat(box(x, foot - tall, 14, tall), "#1d120c"), flat(box(x + 4, foot - tall + 3, 6, tall - 4), "#b07b42"), flat(box(x + 4, foot - tall + 3, 1.8, tall - 4), "#e2b26c"));
const doors = () => group(door(1084, 806), door(1084, 570), door(1202, 704));

// ---- Mina's room ----
// "The gaslight which I had left lit for Jonathan, but turned down, came only like a tiny red spark
// through the fog" (Ch. 19). Jonathan's place beside her is empty.
function bedroom() {
  const r = room({ ...L.bed, d: 0.2, vy: 0.36, tint: { ceiling: "#1b2130", left: "#46536a", right: "#2b3446", back: "#37435a", floor: "#232b3a" } }), { x, y, w, h } = L.bed, foot = y + h, win = [r.at(0, 0.16, 0.1), r.at(0, 0.16, 0.84), r.at(0, 0.64, 0.84), r.at(0, 0.64, 0.1)], rnd = dice(33);
  const sleeper = C.person("mina", { state: "typist", pose: "lie", x: 0, y: 0, scale: SIZE, light: "moon", from: [-0.8, -1], over: { wear: "loose", top: "#e4e6ea", collar: "#ffffff", cuff: "#ffffff", sleeves: "full", hose: "bare", feet: "bare", shut: true, style: "knot" }, hands: [[2, -56], [1, -53]] });
  return group(r.shell, many(times(11, () => { const u = rnd(0.02, 0.9), v = rnd(0.05, 0.6); return P.diamond(...r.at(u, v, 1), 2.6, 3.6); }), "#445270"), flat([r.at(0, 0.7, 1), r.at(1, 0.7, 1), r.at(1, 0.715, 1), r.at(0, 0.715, 1)], "#202838"),
    // The window over the lawn, and its thick yellow blind drawn half down (Ch. 21).
    flat(win, "#dfeaf3"), flat([win[0], win[1], lerp(win[1], win[2], 0.36), lerp(win[0], win[3], 0.36)], "#c9a24a"),
    glow([win[1], win[2], r.at(0.5, 1, 0.5), r.at(0.2, 1, 0.1)], "#dbe8f3"),
    // The bed beside the window. The far pillow is smooth.
    flat(box(x + 10, foot - 96, 5, 96), "#241812"), flat([[x + 12, foot - 98], [x + 30, foot - 104], [x + 30, foot - 40], [x + 12, foot - 30]], "#4a3226"), flat([[x + 14, foot - 46], [x + 32, foot - 62], [x + 158, foot - 62], [x + 170, foot - 46]], "#c7d3df"), f([[x + 26, foot - 60], [x + 30, foot - 74], [x + 58, foot - 75], [x + 63, foot - 62]], "#ffffff"), f([[x + 40, foot - 61], [x + 44, foot - 72], [x + 58, foot - 75], [x + 63, foot - 62]], "#c2cedb"),
    f([[x + 14, foot - 45], [x + 18, foot - 59], [x + 48, foot - 60], [x + 54, foot - 46]], "#f6f9fb"), f([[x + 32, foot - 45], [x + 38, foot - 57], [x + 48, foot - 60], [x + 54, foot - 46]], "#b9c7d6"),
    place(sleeper, x + 92, foot - 45),
    f([[x + 58, foot - 48], [x + 66, foot - 72], [x + 90, foot - 76], [x + 120, foot - 72], [x + 146, foot - 70], [x + 160, foot - 78], [x + 170, foot - 62], [x + 172, foot - 14], [x + 140, foot - 10], [x + 104, foot - 15], [x + 70, foot - 9], [x + 52, foot - 14], [x + 54, foot - 36]], "#4b6076"), f([[x + 58, foot - 48], [x + 66, foot - 72], [x + 90, foot - 76], [x + 120, foot - 72], [x + 146, foot - 70], [x + 160, foot - 78], [x + 150, foot - 60], [x + 112, foot - 60], [x + 82, foot - 58]], "#a9bccd"), many([[[x + 86, foot - 56], [x + 90, foot - 56], [x + 88, foot - 14], [x + 83, foot - 13]], [[x + 124, foot - 58], [x + 128, foot - 58], [x + 130, foot - 13], [x + 125, foot - 13]]], "#35475a"),
    // The mattress in its ticking, and the side of the bed under it.
    flat(box(x + 14, foot - 44, 40, 18), "#dfe7ee"), many(times(6, (i) => box(x + 18 + i * 6.4, foot - 44, 1.2, 18)), "#8fa3b8"), flat(box(x + 14, foot - 26, 40, 10), "#4a3226"), many([box(x + 14, foot - 14, 5, 14), box(x + 166, foot - 16, 5, 16)], "#241812"),
    flat(box(x + 169, foot - 82, 5, 74), "#33231b"));
}
// "till it seemed as if it became concentrated into a sort of pillar of cloud in the room" (Ch. 19).
const pillar = () => kept(pillarOf(), box(L.bed.x, L.bed.y, L.bed.w, L.bed.h));
function pillarOf() {
  const x = 1052, y = 570, top = y - 201;
  // It whirls: bands wind round it from the floor up, and its head is lost along the ceiling.
  const wind = (v, w, high, thick) => [[x - w, v], [x - w * 0.5, v + 3], [x + w * 0.1, v - high * 0.24], [x + w * 0.7, v - high * 0.62], [x + w, v - high], [x + w * 0.86, v - high * 0.5 + thick * 0.4], [x + w * 0.2, v - high * 0.08 + thick * 0.8], [x - w * 0.5, v + 3 + thick * 0.7]];
  return group(
    f([[x - 46, y], [x - 30, y - 9], [x - 21, y - 30], [x - 19, y - 62], [x - 20, y - 96], [x - 22, y - 130], [x - 26, y - 156], [x - 40, y - 176], [x - 70, y - 188], [x - 106, y - 191], [x - 114, y - 201], [x + 32, y - 201], [x + 32, y - 162], [x + 25, y - 132], [x + 22, y - 98], [x + 19, y - 64], [x + 21, y - 32], [x + 24, y - 12], [x + 32, y]], MIST[0]),
    f([[x - 34, y], [x - 20, y - 14], [x - 13, y - 38], [x - 11, y - 70], [x - 12, y - 104], [x - 15, y - 138], [x - 20, y - 164], [x - 34, y - 183], [x - 60, y - 193], [x - 74, y - 198], [x - 40, y - 201], [x + 24, y - 201], [x + 26, y - 170], [x + 17, y - 138], [x + 14, y - 104], [x + 11, y - 70], [x + 13, y - 36], [x + 16, y - 14], [x + 24, y]], MIST[1]),
    [[8, 26, 44, 13], [54, 19, 46, 12], [98, 20, 44, 12]].map(([v, w, hi, th]) => f(wind(y - v, w, hi, th), MIST[2])), [[34, 19, 42, 5], [78, 18, 42, 5], [122, 20, 36, 5]].map(([v, w, hi, th]) => f(wind(y - v, w, hi, th), "#9db1c4")),
    // "the light of the gas shining like a red eye", and then "like two red eyes".
    glow(P.ellipse(x, y - 158, 27, 14, 14), "#ff4a3a"), [[-9, 8], [8.4, -8]].map(([a, t]) => K.place(group(f([[-5.4, 0], [-1, -2.6], [4.6, -0.6], [1, 1.9]], "#e0222c"), f(P.ellipse(0, -0.5, 1.2, 0.9, 6), "#ffe0c4")), x + a, y - 158, { turn: t, flip: a > 0 })));
}
// The way of the mist through the house, one stream from the sash to her door.
function stream() {
  const lay = (low, mid, high) => group(times(3, (i) => glow(low.map(([x, y]) => [x + i * 0.7, y - i * 0.9]), "#dfe9f1")), times(2, (i) => glow(mid.map(([x, y]) => [x + i * 0.6, y - i * 0.6]), "#eef4f8")), f(high, "#e3ebf1"));
  return group(
    // In at the sash, "though it was only open an inch wide", down the wall and along the boards.
    lay([[838, 748], [838, 736], [866, 737], [882, 741], [893, 754], [890, 768], [904, 776], [914, 786], [940, 782], [958, 788], [990, 780], [1012, 787], [1040, 781], [1062, 788], [1086, 784], [1090, 807], [866, 807], [872, 780], [866, 756]], [[838, 746], [838, 739], [868, 740], [880, 746], [886, 758], [882, 772], [896, 783], [912, 793], [936, 788], [956, 795], [988, 787], [1010, 794], [1038, 788], [1064, 796], [1088, 793], [1090, 806], [878, 806], [878, 782], [868, 752]], [[838, 745], [838, 741], [868, 742], [877, 750], [879, 766], [886, 780], [900, 792], [920, 799], [950, 796], [980, 801], [1010, 796], [1050, 802], [1088, 798], [1090, 805], [890, 805], [880, 790], [872, 756]]),
    // Up the stairs, clinging to them, with a wisp at every turn.
    lay([[1096, 807], [1096, 782], [1108, 786], [1118, 766], [1112, 752], [1130, 756], [1142, 736], [1138, 722], [1154, 726], [1166, 708], [1163, 694], [1178, 694], [1186, 680], [1178, 662], [1184, 650], [1168, 650], [1158, 630], [1163, 618], [1147, 618], [1138, 598], [1143, 586], [1126, 584], [1116, 564], [1118, 548], [1104, 556], [1096, 546], [1096, 572], [1110, 574], [1128, 602], [1146, 634], [1166, 668], [1176, 690], [1190, 706], [1168, 734], [1142, 766], [1112, 807]], [[1096, 806], [1096, 790], [1110, 792], [1126, 770], [1148, 742], [1170, 716], [1188, 696], [1186, 676], [1168, 654], [1150, 624], [1132, 594], [1114, 568], [1096, 556], [1096, 572], [1110, 574], [1128, 602], [1146, 634], [1166, 668], [1178, 690], [1172, 710], [1150, 738], [1126, 770], [1106, 804]], [[1096, 805], [1096, 797], [1106, 798], [1122, 778], [1144, 750], [1166, 723], [1184, 700], [1180, 684], [1160, 654], [1142, 624], [1124, 594], [1108, 571], [1096, 563], [1096, 571], [1106, 575], [1122, 600], [1140, 632], [1158, 660], [1175, 688], [1176, 698], [1160, 720], [1138, 748], [1118, 774], [1104, 800]]),
    lay([[1100, 572], [1100, 552], [1080, 556], [1060, 548], [1040, 556], [1020, 550], [1002, 560], [990, 571]], [[1100, 571], [1100, 558], [1080, 561], [1058, 555], [1036, 562], [1016, 571]], [[1100, 570], [1100, 562], [1078, 565], [1056, 561], [1036, 570]]),
    // "pouring in, not through the window, but through the joinings of the door".
    many([box(1081.6, 425, 2.4, 144), box(1097.6, 425, 2.4, 144), box(1081.6, 421, 18.4, 3)], "#e9f0f6"), many([[440, 16], [476, 22], [512, 18], [540, 24]].map(([v, w]) => [[1082, v], [1082 - w * 0.5, v - 3], [1082 - w, v + 2], [1082 - w * 0.5, v + 3], [1082, v + 5]]), MIST[1]));
}

// ---- the study ----
const HEARTH = [L.study.x + 66, L.study.y + L.study.h - 14.9];
// The window that Quincey's bullet broke this same evening (Ch. 18), and as it was an hour before.
function pane(broken) {
  const win = quad(room({ ...L.study, d: 0.2, vx: 0.4, vy: 0.38, tint: WARM }), 0.63, 0.1, 0.9, 0.5);
  return group(flat(win, "#1f3048"), line([lerp(win[0], win[1], 0.5), lerp(win[3], win[2], 0.5)], 2, "#c9974a", [1, 1]), line([lerp(win[0], win[3], 0.5), lerp(win[1], win[2], 0.5)], 2.4, "#c9974a", [1, 1]), flat([win[3], win[2], [win[2][0] + 3, win[2][1] + 5], [win[3][0] - 3, win[3][1] + 5]], "#d9a657"),
    broken && (([a, b]) => group(f([[a - 5, b - 6], [a + 1, b - 9], [a + 6, b - 4], [a + 5, b + 5], [a - 2, b + 7], [a - 7, b + 2]], "#070b12"), strokes([[[a - 5, b - 5], [a - 13, b - 12]], [[a + 5, b - 4], [a + 9, b - 14]], [[a + 4, b + 5], [a + 9, b + 12]], [[a - 6, b + 3], [a - 14, b + 8]]], 1, "#dbe8f3")))(lerp(lerp(win[0], win[1], 0.27), lerp(win[3], win[2], 0.27), 0.72)));
}
function study() {
  const r = room({ ...L.study, d: 0.2, vx: 0.4, vy: 0.38, tint: { ...WARM, back: "#a0672f" } }), { x, y, w, h } = L.study, foot = y + h, rnd = dice(27), hx = x + 66, hy = r.at(0, 1, 1)[1];
  const tints = ["#a8743c", "#7b5a3a", "#c9a05c", "#5d6a58", "#6f4a3a"], spines = Object.fromEntries(tints.map((t) => [t, []]));
  for (const v of [0.1, 0.24, 0.38]) for (let u = 0.01; u < 0.1; ) { const wide = rnd(0.024, 0.036), tall = rnd(0.095, 0.12); spines[tints[Math.floor(rnd(0, 4.99))]].push(quad(r, u, v + 0.13 - tall, u + wide * 0.86, v + 0.13)); u += wide; }
  return group(r.shell, Object.entries(spines).map(([t, p]) => many(p, t)), many([0.228, 0.368, 0.508].map((v) => quad(r, 0, v, 0.125, v + 0.016)), "#c08a4c"),
    halo("study", hx, hy - 26, 92, "#ff9f45", 4, 1.1, 1),
    pane(true),
    // The hearth, burning low.
    flat(box(hx - 33, hy - 70, 66, 70), "#c2874a"), flat(box(hx - 38, hy - 76, 76, 7), "#e8b878"), flat(box(hx - 22, hy - 48, 44, 48), "#2a0f0a"), glow(P.ellipse(hx, hy - 10, 20, 14, 14), "#ff7a2a"), flame(hx - 7, hy - 2, 11, 19, -2), flame(hx + 7, hy - 2, 11, 16, 2), flame(hx, hy - 2, 13, 26), line([[hx - 16, hy - 2], [hx + 16, hy - 3]], 4, "#5a2a12", [1, 1]), f([[hx - 9, hy - 77], [hx - 9, hy - 92], [hx, hy - 97], [hx + 9, hy - 92], [hx + 9, hy - 77]], "#7b4e2d"), f(P.ellipse(hx, hy - 87, 6, 6, 12), "#fff0cc"), strokes([[[hx, hy - 87], [hx, hy - 91.6]], [[hx, hy - 87], [hx + 3.6, hy - 85.4]]], 0.9, "#3a2010"),
    // The safe.
    safe(), desk());
}
const safe = () => { const { x, y, h } = L.study, foot = y + h; return group(flat(box(x + 4, foot - 52, 33, 48), "#2b333d"), flat([[x + 4, foot - 52], [x + 37, foot - 52], [x + 41, foot - 57], [x + 10, foot - 57]], "#7f8d9c"), flat(box(x + 7.4, foot - 48.6, 26, 41), "#414c59"), f(P.ellipse(x + 15, foot - 28, 4.4, 4.4, 10), "#d8a94f"), line([[x + 26, foot - 34], [x + 26, foot - 22]], 2.2, "#d8a94f", [1, 1]), many([box(x + 6, foot - 4.6, 5, 4.6), box(x + 30, foot - 4.6, 5, 4.6)], "#161a20")); };
// The table: phonograph, typewriter, and what Mina has typed in three copies.
function desk() {
  const x = L.study.x - 5, foot = L.study.y + L.study.h, l = { tint: "#ffd085", much: 0.66, shade: "#24120c", deep: 0.42, from: [1, -0.4] };
  const paper = (a, b, n) => group(flat([[a, b], [a + 12, b], [a + 12, b - n], [a, b - n]], "#cbb68e"), flat([[a, b - n], [a + 12, b - n], [a + 14.4, b - n - 4], [a + 2.4, b - n - 4]], "#fff6df"), strokes([1, 2].map((i) => [[a + 3, b - n - i * 1.2], [a + 12, b - n - i * 1.2]]), 0.5, "#5a4a3a"));
  return group(flat([[x + 99, foot - 56], [x + 170, foot - 56], [x + 175, foot - 48], [x + 94, foot - 48]], "#c48a4c"), flat(box(x + 95, foot - 48, 79, 7), "#80502c"), many([box(x + 99, foot - 41, 5, 41), box(x + 164, foot - 41, 5, 41)], "#4a2b14"),
    place(C.phonograph(l), x + 107, foot - 51, { scale: 1 }), place(C.typewriter(l), x + 126, foot - 50, { scale: 1 }), paper(x + 135, foot - 49, 9), paper(x + 147.4, foot - 49, 9), paper(x + 159.8, foot - 49, 9));
}

module.exports = { renfield, L, SIZE, GROUND, FLIGHT, MIST, WARM, quad, halo, flame, gas, shell, slot, cell, stairs, doors, bedroom, pillar, stream, study, pane, desk, safe, HEARTH, black, TINT };
