// What lies under the castle: the winding stair, the tunnel, the ruined chapel with fifty boxes of
// earth, the tombs and the vault (Ch. 4, 27). There is almost no light, and one side stays open.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const S = require("./castle-stone");
const { L } = require("./castle-setting");
const { f, flat, line, glow, box, many, cold, rim, room, flags, arch, voussoirs, kept, mix } = S;
const { blocks } = require("./castle-rooms");
const { group, dice, times, place } = K;
const { lerp } = P;
const hole = (points, tint) => flat(P.facet(points, "#000").structures[0].points, tint);

// "a circular stairway, which went steeply down... dark, being only lit by loopholes in the heavy masonry".
// Every step is a wedge round the newel; those behind it are drawn first.
function stair() {
  const { x, y, w, h } = L.stair, c = x + w / 2, foot = y + h, R = w / 2 - 5, tilt = 0.36, per = 9, rise = 7.4, sets = () => ({ tread: [], lit: [], side: [], rise: [] }), back = sets(), front = sets();
  const at = (a, q, v) => [c + Math.cos(a) * q, v + Math.sin(a) * q * tilt];
  for (let k = 0; foot - 6 - k * rise > y + 22; k++) {
    const a = ((k * 360) / per + 200) * (Math.PI / 180), b = a + ((360 / per) * Math.PI) / 180 + 0.06, v = foot - 6 - k * rise, m = (a + b) / 2, half = Math.sin(m) > 0 ? front : back, q = (a + b) / 2, tread = [at(a, 3, v), at(a, R, v), at(q, R * 1.02, v), at(b, R, v), at(b, 3, v)];
    half.tread.push(tread); half.side.push([at(a, R, v), at(q, R * 1.02, v), at(b, R, v), at(b, R, v + rise), at(q, R * 1.02, v + rise), at(a, R, v + rise)]); half.rise.push([at(a, 3, v), at(a, R, v), at(a, R, v + rise), at(a, 3, v + rise)]);
    if (Math.cos(m) < 0.2) half.lit.push(tread);
  }
  const slits = [452, 566, 672], beams = slits.map((v) => [[x + w, v], [x + w, v + 22], [x + 4, v + 62], [x + 8, v + 30]]);
  return group(flat(box(x, y, w, h), "#0a0f17"), flat([[x, y], [x + 7, y], [x + 6, foot], [x, foot]], "#1a2432"), flat([[x + w, y], [x + w - 7, y], [x + w - 6, foot], [x + w, foot]], "#121a26"),
    many(back.side, "#141d2a"), many(back.rise, "#1c2838"), many(back.tread, "#2e3d52"), flat(box(c - 3.6, y, 7.2, h), "#2f3d51"), flat(box(c - 3.6, y, 2.6, h), "#6b7d94"),
    many(slits.map((v) => [[x + w - 7, v - 1], [x + w + 4, v - 5], [x + w + 4, v + 27], [x + w - 7, v + 23]]), "#0a0f17"), many(slits.map((v) => [[x + w - 2.6, v + 1], [x + w + 0.6, v], [x + w + 0.6, v + 22], [x + w - 2.6, v + 21]]), "#e6f0f8"), beams.map((b) => glow(b, "#cfe0ef")),
    many(front.rise, "#2a384b"), many(front.side, "#3a4a5f"), many(front.tread, "#667a92"), many(front.lit, "#93a6bb"),
    C.person("jonathan", { state: "climber", pose: "walk", x: c + 1, y: 640, scale: 0.62, light: "moon", from: [1, -0.6], hands: [[21, -70], [-13, -66]], head: 14 }));
}
// The two upper loopholes once more, as slots cut clean through the stones of the wall.
const slits = () => { const e = L.stair.x + L.stair.w; return group(many([452, 566].map((v) => [[e - 9, v - 3], [e + 5, v - 7], [e + 5, v + 29], [e - 9, v + 25]]), "#0a0f17"), many([452, 566].map((v) => [[e - 5, v + 1], [e, v - 1], [e, v + 23], [e - 5, v + 21]]), "#e6f0f8")); };
// Under the stair "a tunnel-like passage", and at its end "a heavy door which stood ajar".
function tunnel() {
  const { x, w } = L.stair, foot = L.stair.y + L.stair.h, r = L.chapel.x + L.chapel.w;
  return group(hole([[r - 8, foot + 4], [r - 8, foot - 52], [r + 4, foot - 62], [x + 4, foot - 58], [x + 8, foot + 4]], "#0a0f17"), flat([[r - 8, foot + 4], [r - 8, foot - 3], [x + w - 4, foot - 3], [x + w - 4, foot + 4]], "#2a3749"),
    flat([[r - 7, foot + 3], [r - 7, foot - 54], [r - 25, foot - 60], [r - 25, foot + 10]], "#4a3b2d"), many([0.16, 0.5, 0.84].map((t) => { const v = foot - 56 + t * 60; return [[r - 7, v], [r - 25, v - 4 + t * 6], [r - 25, v + t * 6], [r - 7, v + 3.4]]; }), "#75879c"), line([[r - 25, foot - 60], [r - 25, foot + 10]], 1.6, "#8ea0b5", [1, 1]));
}

// One box of the fifty: "great wooden boxes" with handles of rope, seen from its end.
const SIDE = "#55483b", TOP = "#8b8574", END = "#6e6050";
function crates(r) {
  const ends = [], tops = [], sides = [], ropes = [], dark = [];
  const put = (u, t, level, k) => { const s = r.size(t), wide = 19.4, tall = 15.5, [a, b] = r.at(u, 1, t), [a2, b2] = r.at(u, 1, t + 0.22), q = r.size(t + 0.22), x = a + k * wide * s, x2 = a2 + k * wide * q, y = b - level * tall * s, y2 = b2 - level * tall * q, w = wide * s - 1.1, w2 = wide * q - 1, h = tall * s - 0.8, h2 = tall * q - 0.8;
    tops.push([[x, y - h], [x + w, y - h], [x2 + w2, y2 - h2], [x2, y2 - h2]]); sides.push([[x + w, y - h], [x2 + w2, y2 - h2], [x2 + w2, y2], [x + w, y]]); ends.push(box(x, y - h, w, h)); dark.push(box(x, y - h * 0.55, w, 0.9)); ropes.push([[x + w * 0.28, y - h * 0.72], [x + w * 0.36, y - h * 0.4], [x + w * 0.64, y - h * 0.4], [x + w * 0.72, y - h * 0.72], [x + w * 0.62, y - h * 0.5], [x + w * 0.38, y - h * 0.5]]); };
  const tier = (u, t, levels, across, gone) => { const before = [ends, tops, sides, ropes, dark].map((l) => l.length); for (let v = 0; v < levels; v++) for (let k = 0; k < across; k++) if (v < levels - 1 || k !== gone) put(u, t, v, k); const own = [ends, tops, sides, ropes, dark].map((l, i) => l.slice(before[i])); return group(many(own[2], SIDE), many(own[1], TOP), many(own[0], END), many(own[4], "#3c3228"), many(own[3], "#b7a684")); };
  // Ten across and three high behind, ten across and two high in front, and one of them is gone from
  // the top: "one of the great boxes, of which there were fifty in all", stands down in the vault.
  return group(tier(0.115, 0.62, 3, 10, 6), tier(0.1, 0.2, 2, 10));
}
// Plain capitals out of straight cuts, for the one word on the tomb.
const CUTS = { D: [[[0, 0], [0, 1]], [[0, 0], [0.55, 0.12]], [[0.55, 0.12], [0.72, 0.5]], [[0.72, 0.5], [0.55, 0.88]], [[0.55, 0.88], [0, 1]]], R: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0.06]], [[0.6, 0.06], [0.62, 0.42]], [[0.62, 0.42], [0, 0.52]], [[0.2, 0.52], [0.7, 1]]], A: [[[0.36, 0], [0, 1]], [[0.36, 0], [0.74, 1]], [[0.16, 0.64], [0.58, 0.64]]], C: [[[0.68, 0.14], [0.36, 0]], [[0.36, 0], [0.03, 0.3]], [[0.03, 0.3], [0.03, 0.7]], [[0.03, 0.7], [0.36, 1]], [[0.36, 1], [0.7, 0.86]]], U: [[[0.02, 0], [0.04, 0.74]], [[0.04, 0.74], [0.34, 1]], [[0.34, 1], [0.66, 0.74]], [[0.66, 0.74], [0.68, 0]]], L: [[[0.04, 0], [0.04, 1]], [[0.04, 1], [0.64, 1]]] };
function carve(word, x, y, h, step, w, tint) {
  const bar = ([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * w / 2, u[0] * w / 2], p = [a[0] - u[0] * w * 0.3, a[1] - u[1] * w * 0.3], q = [b[0] + u[0] * w * 0.3, b[1] + u[1] * w * 0.3]; return [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]]; };
  return many([...word].flatMap((c, i) => CUTS[c].map(([a, b]) => bar([[x + i * step + a[0] * h * 0.86, y + a[1] * h], [x + i * step + b[0] * h * 0.86, y + b[1] * h]]))), tint);
}
// "one great tomb more lordly than all the rest; huge it was, and nobly proportioned" (Ch. 27).
function lordlyTomb() {
  const x = 700, y = 850, w = 134;
  const tier = (a, b, wide, tall, back) => group(flat([[a, b - tall], [a + wide, b - tall], [a + wide - 5, b - tall - back], [a + 5, b - tall - back]], "#dbe5ee"), flat(box(a, b - tall, wide * 0.62, tall), "#a9b8c9"), flat(box(a + wide * 0.62, b - tall, wide * 0.38, tall), "#7d8fa5"));
  return group(cold([[x - 10, y], [x + w + 24, y], [x + w + 40, y + 9], [x + 8, y + 9]]), tier(x - 12, y, w + 24, 9, 5), tier(x - 5, y - 11, w + 10, 8, 4), tier(x + 4, y - 21, w - 8, 44, 6),
    flat([[x - 4, y - 72], [x + w + 4, y - 72], [x + w + 1, y - 63], [x - 1, y - 63]], "#c3d0dd"), flat([[x + 6, y - 82], [x + w - 6, y - 82], [x + w + 4, y - 72], [x - 4, y - 72]], "#eef4f9"), flat([[x + w * 0.62, y - 72], [x + w + 4, y - 72], [x + w + 1, y - 63], [x + w * 0.62, y - 63]], "#8798ad"),
    many([[x + 8, y - 60], [x + w - 16, y - 60]].map(([a, b]) => box(a, b, 8, 36)), "#5e7087"), flat(box(x + 19, y - 56, w - 38, 25), "#66788e"), flat(box(x + 21, y - 54, w - 42, 22), "#c9d6e2"), carve("DRACULA", x + 25.5, y - 50, 13.6, 12.6, 2.3, "#141c28"));
}
// The tombs of the three women: old, and one of them high (Ch. 27).
const oldTomb = (x, y, w, h) => group(flat([[x, y - h], [x + w, y - h], [x + w - 4, y - h - 6], [x + 4, y - h - 6]], "#7e90a6"), flat(box(x, y - h, w, h), "#43536a"), flat(box(x + w * 0.66, y - h, w * 0.34, h), "#33425700".slice(0, 7)), flat(box(x - 2, y - 3, w + 4, 4), "#56677e"), many(times(2, (i) => box(x + w * (0.14 + i * 0.42), y - h + 4, w * 0.28, h - 10)), "#2c394b"));

function chapel() {
  const { x, y, w, h } = L.chapel, r = room({ ...L.chapel, d: 0.36, vx: 0.6, vy: 0.2, tint: { ceiling: "#080c13", left: "#070b11", right: "#17202d", back: "#141d2a", floor: "#212c3b" } }), rnd = dice(105), foot = y + h, [ax, ay] = r.at(0, 1, 1), end = r.at(1, 1, 1), bays = [];
  for (let k = 0; k < 6; k++) bays.push(ax + 6 + k * ((end[0] - ax - 8) / 6));
  const bay = (end[0] - ax - 8) / 6 - 12, shaft = [[742, y - 6], [782, y - 6], [848, foot - 8], [676, foot - 8]];
  return group(r.shell, blocks(r, 22, "#1c2736", 107),
    bays.slice(1).map((b) => group(hole(arch(b, ay, bay, 92), "#0a1018"), voussoirs(b, ay, bay, 92, 6, "#2f3d50", "#26334400".slice(0, 7), 9))),
    // Far to the west the floor runs on into the dark. By some such way the boxes left (Ch. 4).
    f([[x, y], [x + 78, y], [x + 66, y + 60], [x + 74, y + 130], [x + 58, foot - 40], [x + 40, foot], [x, foot]], "#05080c"),
    many(times(38, () => { const u = rnd(0.14, 0.96), t = rnd(0.02, 0.92), [a, b] = r.at(u, 1, t), s = r.size(t); return [[a, b - 3 * s], [a + 9 * s, b - 4 * s], [a + 14 * s, b], [a + 5 * s, b + 2 * s], [a - 4 * s, b + 1 * s]]; }), "#2e3b4c"),
    // The roof is broken.
    oldTomb(616, 826, 36, 20), oldTomb(660, 830, 42, 34), crates(r),
    glow(shaft, "#dbe8f3"), glow([[752, y - 6], [774, y - 6], [824, foot - 10], [704, foot - 10]], "#dbe8f3"), glow(P.ellipse(764, foot - 9, 92, 10, 18), "#dbe8f3"),
    lordlyTomb(),
    // Earth dug over, and the shovel that the workmen left.
    f([[594, foot - 2], [608, foot - 14], [626, foot - 19], [642, foot - 12], [658, foot - 7], [672, foot - 1]], "#3a3630"), f([[594, foot - 2], [608, foot - 14], [626, foot - 19], [630, foot - 10], [616, foot - 2]], "#5a5449"),
    place(C.THINGS.shovel(null), 630, foot - 46, { turn: 78 }));
}
const roofHole = () => { const { y } = L.chapel; return group(flat([[738, y - 22], [752, y - 20], [764, y - 24], [786, y - 20], [790, y + 4], [734, y + 4]], "#5d7590"), rim([[736, y - 20], [788, y - 20], [788, y + 6], [736, y + 6]], { stone: "cut", size: 8, seed: 111, reach: 0.4, sides: [1, 3] })); };
// The third vault: "There lay, either dead or asleep... the Count... the eyes were open and stony" (Ch. 4).
function vault() {
  const { x, y, w, h } = L.vault, foot = y + h, rnd = dice(131), bx = x + 58, by = foot - 6, o = [[x - 8, foot], [x - 4, y + 22], [x + 14, y + 4], [x + 60, y - 6], [x + 130, y - 8], [x + 196, y - 4], [x + 210, y - 6], [x + 210, foot]];
  return group(f(o, "#0a0f17"), f([[x + 4, foot], [x + 12, y + 26], [x + 34, y + 10], [x + 110, y + 2], [x + 190, y + 6], [x + w - 16, y + 22], [x + w - 6, foot]], "#1a2433"), blocks({ at: (u, v2) => [x + 26 + u * (w - 50), y + 6 + v2 * 34] }, 12, "#233044", 133),
    flat([[x - 6, foot - 5], [x + w + 2, foot - 5], [x + w + 2, foot], [x - 6, foot]], "#2c3a4c"),
    // "I went down even into the vaults": steps come down through the floor of the chapel.
    flat([[x + 208, L.chapel.y + L.chapel.h - 1], [x + 250, L.chapel.y + L.chapel.h - 1], [x + 250, foot - 5], [x + 178, foot - 5]], "#0d141f"), many(times(8, (i) => box(x + 188 + i * 7.6, foot - 5 - (i + 1) * 9.4, 62 - i * 7.6, 9.4)), "#35445900".slice(0, 7)), many(times(8, (i) => box(x + 188 + i * 7.6, foot - 5 - (i + 1) * 9.4, 9.4, 2)), "#93a7bd"),
    glow([[x + w + 8, y - 20], [x + w - 22, y - 20], [x + 50, foot - 4], [x + 190, foot - 4]], "#cfe0ef"),
    // The lid "pierced with holes here and there" stands against the wall beside him.
    flat([[bx - 30, by], [bx - 20, by - 44], [bx - 6, by - 44], [bx - 13, by]], "#5b4c3b"), many([[-20, -36], [-15, -26], [-22, -16]].map(([a, b]) => P.ellipse(bx + a, by + b, 1.7, 1.7, 7)), "#0a0f17"),
    f([[bx + 4, by - 15], [bx + 26, by - 20], [bx + 70, by - 18], [bx + 104, by - 15]], "#5a4b3b"),
    C.person("count", { state: "castle", pose: "lie", x: bx + 54, y: by - 12, scale: SIZE_LOW, light: "moon", from: [0.6, -1] }),
    flat([[bx - 6, by - 21], [bx + 108, by - 21], [bx + 106, by + 1], [bx - 4, by + 1]], "#7a6750"), flat([[bx - 6, by - 21], [bx + 108, by - 21], [bx + 107.6, by - 17.6], [bx - 5.6, by - 17.6]], "#b8a07c"), many([box(bx - 5, by - 11, 112, 1.2)], "#4c3f30"), many([20, 78].map((a) => [[bx + a, by - 14], [bx + a + 2, by - 7], [bx + a + 12, by - 7], [bx + a + 14, by - 14], [bx + a + 11, by - 9], [bx + a + 3, by - 9]]), "#d8c6a0"),
    rim(o.slice(1, 7), { stone: { hi: "#3f4f64", mid: "#334155", lo: "#283446" }, size: 12, seed: 135, reach: 0.4, sides: [0, 1, 2, 3], skip: 0.1 }));
}
const SIZE_LOW = 0.9;

module.exports = { stair, slits, tunnel, chapel, roofHole, vault };
