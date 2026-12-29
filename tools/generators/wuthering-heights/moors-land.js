// The ground of "Four Miles of Moor", from the sky behind to the park in front. You look north-east from high
// above the Grange on an evening in September 1802. The sun has gone down behind you, so everything lies in
// blue shadow, and only Penistone Crags still have it (Ch. 18, ¶7). Gold is used for them and for nothing else.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast");
const { group, times, dice } = K;
const f = (points, tint, soft = false) => P.facet(points, tint, soft);
const l = (points, w, tint, press = [1, 1]) => P.pen(points, w, { tint, press });
const lerp = P.lerp;
// The height of a line that runs left to right, at x.
const at = (line, x) => { for (let i = 1; i < line.length; i++) if (x <= line[i][0]) { const [a, b] = [line[i - 1], line[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return line.at(-1)[1]; };

const GOLD = { cap: "#ffe08a", light: "#f0c15a", mid: "#d79a3a", side: "#a86a2b", deep: "#6b3f20", crack: "#48291a" };
const EARTH = { far: "#5d7485", distant: "#465b6b", high: "#3b4350", moor: "#352f36", heath: "#463a44", rim: "#6a5a66", grass: "#5b5a4e", peat: "#241f24", low: "#29282f", mist: "#c3d1d8" };

// ---- sky ----
const SKY = [[0, "#141d27"], [46, "#1a2530"], [92, "#212f3c"], [138, "#2a3b4a"], [180, "#364a5b"], [218, "#455c6e"], [250, "#577082"], [280, "#6c8696"], [306, "#839ba9"], [330, "#9bb0bb"]];
function sky() {
  const rnd = dice(31), wave = (y, a) => times(11, (i) => [-10 + i * 142, y + (i ? rnd(-a, a) : 0)]);
  const streak = (x, y, w, h, tint) => f([[x - w, y], [x - w * 0.4, y - h], [x + w * 0.25, y - h * 0.7], [x + w, y - h * 0.1], [x + w * 0.3, y + h * 0.6], [x - w * 0.5, y + h * 0.5]], tint, true);
  return group(SKY.map(([y, t], i) => f([...(i ? wave(y, 5) : [[-10, -10], [1410, -10]]), [1410, 470], [-10, 470]], t)),
    [[110, 205, 90, 5, "#4f6779"], [330, 176, 120, 5, "#445a6b"], [230, 268, 110, 4, "#91a7b4"], [590, 232, 60, 4, "#6c8696"], [1190, 286, 90, 4, "#93a9b6"], [1310, 262, 70, 4, "#7c94a3"], [1130, 150, 110, 5, "#364a5b"], [480, 98, 130, 5, "#2a3b4a"], [60, 300, 90, 4, "#b3c4cd"]].map((s) => streak(...s)));
}
// The September moon has just come up in the east, still pale (Ch. 32, ¶17).
const moon = (x, y, r) => group([2.5, 1.9, 1.42].map((k, i) => f(P.circle(x, y, r * k, 20), ["#4a6173", "#58707f", "#6b8494"][i], true)), f(P.circle(x, y, r, 20), "#e4ecee", true), [[-0.32, -0.26, 0.3], [0.26, -0.05, 0.24], [-0.08, 0.38, 0.27], [0.36, 0.42, 0.14]].map(([a, b, k]) => f(P.ellipse(x + a * r, y + b * r, r * k, r * k * 0.8, 9), "#c9d6db", true)));

// ---- the crags ----
// Bare masses of stone that fall away abruptly, with a stunted tree here and there in a cleft (Ch. 18, ¶7). The rock is
// millstone grit: thick beds lying on each other like cushions, split by upright joints.
const STACKS = [ // left, right, height of the top at the left, in the middle and at the right, and how far it stands forward
  [636, 684, 250, 232, 226, 1], [674, 730, 196, 172, 160, 0], [712, 776, 142, 118, 112, 1], [760, 812, 92, 78, 74, 0], [790, 884, 62, 48, 58, 2], [868, 926, 80, 84, 92, 0], [908, 986, 96, 92, 108, 2], [972, 1022, 126, 132, 140, 0], [1004, 1084, 152, 148, 166, 1], [1068, 1112, 184, 188, 196, 0], [1096, 1164, 206, 208, 226, 1], [1150, 1206, 236, 244, 262, 0],
];
const FOOT = 320;
// One buttress: a rough front that catches the sun, a side that does not, and the seams between its beds.
function stack([a, b, ta, tm, tb, front], i) {
  const rnd = dice(230 + i * 13), c = GOLD, w = b - a, m = a + w * rnd(0.4, 0.5), beds = [], left = [], right = [], edge = [];
  for (let y = Math.max(ta, tm, tb) + rnd(10, 20); y < FOOT - 6; y += rnd(12, 34)) beds.push(y);
  let l0 = 0, r0 = 0, e0 = a + w * rnd(0.62, 0.72);
  for (const y of beds) { left.push([a + l0, y - 2.4], [a + l0 + rnd(2, 4), y]); right.push([b + r0, y - 2.4], [b + r0 - rnd(2, 4), y]); edge.push([e0, y - 2], [e0 + rnd(-3, 3), y + 1]); l0 = rnd(-6, 5); r0 = rnd(-5, 6); e0 += rnd(-7, 6); }
  const brow = [[a + 1, ta + 11], [a + 5, ta + 2], [a + w * 0.2, (ta + tm) / 2], [m, tm], [a + w * 0.72, (tm + tb) / 2 + rnd(-2, 3)], [b - 6, tb + 1], [b - 1, tb + 10]], turn = [e0, brow[4][1] + 5];
  const body = front ? c.light : c.mid, side = front === 2 ? c.mid : front ? "#c0812f" : c.side, front2 = [...brow, ...right, [b, FOOT + 10], [a, FOOT + 10], ...[...left].reverse()];
  const shine = beds.slice(0, -1).flatMap((y, k) => (rnd() > 0.45 ? [f([[left[2 * k + 1][0] + 1, y + 2], [a + w * rnd(0.3, 0.5), y + rnd(1, 3)], [a + w * rnd(0.34, 0.56), y + rnd(6, 9)], [left[2 * k + 1][0] + 2, y + rnd(6, 11)]], front ? "#f7d584" : "#e6ad4c")] : []));
  return group(f(front2, body), f([[a + w * 0.72, brow[4][1] + 1], brow[5], brow[6], ...right, [b, FOOT + 10], [edge.at(-1)?.[0] ?? b - 9, FOOT + 10], ...[...edge].reverse(), turn], side), f([...brow.slice(0, 6), [a + w * 0.78, brow[4][1] + rnd(6, 10)], [m + 4, tm + rnd(8, 13)], [a + w * 0.16, ta + rnd(9, 13)]], front ? c.cap : c.light), shine,
    beds.map((y, k) => { const x0 = left[2 * k][0], x1 = right[2 * k][0], full = rnd() > 0.4, s = full ? x0 : x0 + w * rnd(0.1, 0.35), e = full ? x1 : x0 + w * rnd(0.55, 0.95); return f([[s, y - 0.6], [s + (e - s) * 0.3, y - rnd(1.4, 2.4)], [e, y - 1], [s + (e - s) * 0.6, y + rnd(1.2, 2.6)]], front ? c.side : c.deep); }),
    times(front ? 3 : 1, (k) => { const x = a + w * (0.16 + 0.24 * k + rnd(-0.05, 0.05)), y = brow[2][1] + rnd(16, 90); return f([[x, y], [x + rnd(1.6, 3), y + 2], [x + rnd(-2, 3), y + rnd(18, 44)]], c.deep); }),
    f([[a - 3, ta + 16], [a + 1.4, ta + 9], [a + 2.4, (ta + FOOT) / 2], [a + 1, FOOT + 10], [a - 4, FOOT + 10], [a - 1.6, (ta + FOOT) / 2]], c.crack));
}
// The shadow of the earth has climbed the lower part of the rock, and the light goes out from below.
const DUSK = [[626, 268], [664, 262], [706, 240], [752, 248], [800, 224], [850, 236], [902, 226], [950, 244], [1000, 236], [1052, 252], [1100, 246], [1150, 264], [1206, 274]];
// The rock ends where the scree begins, so that it stands on it in the tour too, when it is drawn alone.
const SCREE = [[540, 366], [604, 332], [660, 322], [742, 328], [826, 334], [920, 330], [1010, 326], [1100, 324], [1190, 330], [1290, 352], [1410, 372]];
const stands = (part, over = 2.5) => ({ ...part, structures: part.structures.map((s) => ({ ...s, points: s.points.map(([x, y]) => [x, Math.min(y, at(SCREE, x) + over)]) })) });
// The mountain that the rock stands out of.
const slope = () => f([[566, 344], [612, 324], [642, 286], [682, 214], [722, 160], [796, 84], [880, 92], [980, 142], [1080, 196], [1160, 246], [1214, 280], [1226, 300], [1262, 308], [1290, 326], [1330, 344]], "#443a48");
function crags() {
  const order = [...STACKS.keys()].sort((a, b) => STACKS[a][5] - STACKS[b][5]), low = (dy, tint) => f([...SCREE.slice(2, 9).reverse(), [624, 344], [628, 268 + dy], ...DUSK.slice(1, -1).map(([x, y], i) => [x + (dy ? (i % 2 ? 9 : -7) : 0), y + dy]), [1196, 270 + dy], [1212, 344]], tint);
  const shrub = (x, y, s) => group(l([[x, y], [x + 2 * s, y - 7 * s], [x + 8 * s, y - 13 * s]], 1.8 * s, "#2a1a12"), f([[x + 2 * s, y - 9 * s], [x + 6 * s, y - 16 * s], [x + 14 * s, y - 18 * s], [x + 20 * s, y - 13 * s], [x + 12 * s, y - 9 * s]], "#33261a"));
  // In the shadow the joints stand open, no two alike, and blocks have come down in front of them.
  const joints = [[644, 662, 274, 286, 6], [690, 726, 262, 272, -8], [752, 764, 268, 262, 4], [776, 800, 252, 268, 10], [866, 882, 262, 258, -12], [898, 944, 256, 270, 8], [972, 984, 272, 266, 6], [1012, 1032, 262, 274, -14], [1068, 1108, 270, 280, 10], [1136, 1146, 282, 278, 4], [1168, 1196, 288, 284, -6]].map(([l0, r0, t0, t1, d]) => f([[l0, t0], [(l0 + r0) / 2, Math.min(t0, t1) - 5], [r0, t1], [r0 - d * 0.3, 300], [r0 + d * 0.5, 344], [l0 + d, 344], [l0 + d * 0.2, 306]], "#393140"));
  const ledges = P.strokes([[[634, 296], [688, 300]], [[728, 288], [796, 292]], [[852, 284], [900, 280]], [[944, 298], [1012, 294]], [[1030, 306], [1072, 302]], [[1108, 300], [1166, 306]], [[880, 304], [898, 303]]], 1.8, "#342c39"), lit = P.strokes([[[664, 278], [688, 274]], [[728, 270], [750, 274]], [[802, 262], [860, 268]], [[946, 272], [970, 276]], [[986, 268], [1012, 272]], [[1032, 280], [1066, 276]], [[1110, 278], [1134, 284]]], 2, "#7d6068");
  const talus = [[676, 60, 296, 3], [752, 46, 306, 5], [1112, 60, 300, 9], [1184, 46, 304, 11]].map(([x, w, t, k]) => { const rnd = dice(k), up = [[x - w, 346], [x - w * 0.62, 334], [x - w * 0.34, 318], [x - w * 0.1, t + 4], [x + w * 0.06, t], [x + w * 0.22, t + 10], [x + w * 0.5, 324], [x + w * 0.8, 338], [x + w, 346]].map(([a, b]) => [a + rnd(-3, 3), b + rnd(-2, 2)]); return group(f(up, "#474452"), f([up[1], up[2], up[3], up[4], [x + 2, 322], [x - w * 0.2, 346], [x - w * 0.7, 346]], "#565361"), P.strokes(times(7, () => { const a = x + rnd(-w * 0.5, w * 0.5), b = rnd(322, 342); return [[a, b], [a + rnd(4, 8), b + 1]]; }), 2.4, "#6d6977")); });
  return stands(group(stands(group(order.map((i) => stack(STACKS[i], i))), -9),
    low(0, "#9a6a37"), low(12, "#775240"), low(28, "#574549"), joints, ledges, lit,
    // the Fairy Cave, a hole at the foot of the rock
    f([[806, 334], [801, 312], [810, 294], [826, 287], [842, 294], [850, 312], [848, 334]], "#15121a"), l([[801, 318], [808, 297], [822, 288]], 2.2, "#93807f"), talus,
    shrub(748, 178, 0.95), shrub(964, 196, 1.1), shrub(1050, 226, 0.8), shrub(702, 236, 0.7)));
}
// Heath and fallen blocks at the foot of the rock, and the last ranges behind everything.
const ranges = () => group(f([[-10, 356], [90, 338], [200, 346], [330, 330], [470, 344], [600, 322], [760, 330], [1000, 318], [1130, 306], [1230, 318], [1320, 300], [1410, 312], [1410, 480], [-10, 480]], EARTH.far, true), f([[540, 350], [600, 318], [660, 300], [760, 306], [900, 302], [1040, 300], [1120, 304], [1200, 326], [1290, 344], [1410, 338], [1410, 480], [540, 480]], EARTH.distant, true));
function scree() {
  const rnd = dice(77), block = (x, y, s) => group(f([[x - s, y + s * 0.4], [x - s * 0.8, y - s * 0.4], [x - s * 0.1, y - s * 0.7], [x + s * 0.8, y - s * 0.3], [x + s, y + s * 0.4]], "#5f5a62"), f([[x - s * 0.1, y - s * 0.7], [x + s * 0.8, y - s * 0.3], [x + s, y + s * 0.4], [x + s * 0.2, y + s * 0.4]], "#403d47"));
  return group(f([...SCREE, [1410, 560], [540, 560]], "#393c49", true), f([[560, 392], [660, 356], [760, 366], [900, 352], [1040, 362], [1180, 356], [1410, 404], [1410, 560], [560, 560]], "#32343f", true), times(30, (i) => { const x = 636 + i * 19 + rnd(-7, 7); return Math.abs(x - 826) < 22 || x < 806 ? null : block(x, 332 + rnd(-4, 20), rnd(3.5, 8.5)); }));
}

// ---- the hills ----
const HILL = [[-10, 402], [70, 388], [150, 370], [230, 350], [300, 338], [360, 332], [440, 331], [520, 333], [570, 342], [630, 362], [690, 392], [740, 430], [770, 470]]; // the hill top with the farm

// ---- the roads ----
// Every way on the sheet, each with how broad it is at its two ends. They get narrower as they go up and away.
const WAYS = {
  drive: [[[452, 884], [500, 893], [566, 886], [640, 864], [748, 856], [866, 842], [968, 818], [1022, 786], [992, 758], [904, 738], [806, 726], [742, 706], [706, 684]], 11, 6], // two miles, from the door to the gate
  wall: [[[706, 684], [716, 662], [742, 642], [764, 622]], 6, 5.4],
  high: [[[764, 622], [812, 612], [866, 612], [922, 622], [990, 632], [1060, 630], [1122, 616]], 5.4, 5],
  village: [[[1122, 616], [1178, 596], [1232, 566], [1278, 532], [1304, 508]], 5, 4],
  low: [[[764, 622], [716, 606], [650, 597], [582, 582], [530, 556], [540, 526], [600, 506], [662, 488], [676, 464]], 5.4, 4.2], // the road with the white stones
  steep: [[[676, 464], [650, 444], [598, 432], [560, 424]], 4.2, 3.6],
  brow: [[[560, 424], [510, 410], [476, 392], [470, 368], [462, 345]], 3.6, 3],
  beyond: [[[462, 345], [520, 346], [580, 356], [636, 366], [690, 379], [742, 384], [788, 374], [814, 356], [824, 338]], 3.4, 2.6],
};
const road = (k) => K.smooth(WAYS[k][0], 11);
const lane = (k, more = 0) => { const p = road(k), [, a, b] = WAYS[k]; return P.limb(p, p.map((_, i) => a + ((b - a) * i) / (p.length - 1) + more)); };
const roads = (keys, tint = "#bbb3a4", edge = "#1e1c24") => group(keys.map((k) => f(lane(k, 2.4), edge)), keys.map((k) => f(lane(k), tint)), keys.map((k) => l(road(k).map(([x, y]) => [x + 1, y - WAYS[k][2] * 0.2]), WAYS[k][2] * 0.34, "#dcd6ca", [0.8, 0.8])));

// Upright stones every six or seven yards along one side, the left as one goes up, daubed with lime so that they show in the dark (Ch. 3, ¶65).
function stones() {
  const line = ["low", "steep", "brow"].flatMap((k) => road(k)), rnd = dice(12), shade = [], white = [], grey = [], long = line.slice(1).reduce((s, p, i) => s + K.dist(line[i], p), 0);
  for (let d = 16; d < long - 30;) { const t = d / long, { at: [x, y], dir: [dx, dy] } = P.along(line, t), s = 1 - 0.62 * t, h = 11 * s, w = 5.4 * s, ox = x + dy * 7.6 * s, oy = y - dx * 6.4 * s + (dx < 0 ? 2 : 0); shade.push([[ox - w * 0.7, oy + 1], [ox + w * 1.5, oy + 1.6], [ox + w * 0.5, oy - 1]]); white.push([[ox - w / 2, oy], [ox - w * 0.42, oy - h * 0.86], [ox + rnd(-1, 1) * w * 0.16, oy - h], [ox + w * 0.42, oy - h * 0.8], [ox + w / 2, oy]]); grey.push([[ox + w * 0.12, oy - h * 0.94], [ox + w * 0.42, oy - h * 0.8], [ox + w / 2, oy], [ox + w * 0.16, oy]]); d += 15.5 * s + rnd(-0.8, 0.8); }
  return group(f(P.joined(shade), "#1d1b22"), f(P.joined(white), "#f3f7f6"), f(P.joined(grey), "#a9bac3"));
}

// ---- the moor ----
// A swell of heath: its edge catches the last of the light, and its near side is brown or green.
function swell(points, tint, { rim, w = 3.4, to = 720, dark } = {}) {
  const [a, b] = [points[0], points.at(-1)], foot = [[b[0], Math.max(b[1], to)], [a[0], Math.max(a[1], to)]];
  return group(f([...points, ...foot], tint, true), rim && l(points.slice(0), w, rim, [0.1, 0.1]), dark && f(dark, mix(tint, "#17161d", 0.4), true));
}
// Under the words the ground is bare: [left, top, right, bottom].
const QUIET = [[118, 536, 296, 560], [292, 630, 546, 658], [320, 404, 486, 458], [572, 530, 698, 566], [34, 476, 226, 504], [706, 574, 770, 596]];
const quiet = (x, y, pad = 0) => QUIET.some(([a, b, c, d]) => x > a - pad && x < c + pad && y > b - 2 - pad / 2 && y < d + 5 + pad / 2);
// Tufts of heath and bent grass, all leaning away from the north wind.
function tufts(n, inside, tint, { seed = 3, h = 6, w = 1.5 } = {}) {
  const rnd = dice(seed), out = [];
  for (let k = 0; out.length < n && k < n * 30; k++) { const x = rnd(0, 1400), y = rnd(330, 720); if (inside(x, y) && !quiet(x, y, 3)) { const s = 0.5 + (y - 330) / 420; out.push([[x, y], [x + rnd(1.5, 4) * s, y - h * s * rnd(0.7, 1.2)]]); } }
  return P.strokes(out, w, tint);
}
const patch = (x, y, w, h, tint, seed = 1) => { const rnd = dice(seed); return f(times(9, (i) => { const a = (i * 40 * Math.PI) / 180, k = rnd(0.72, 1.12); return [x + Math.cos(a) * w * k, y + Math.sin(a) * h * k]; }), tint, true); };
// Deep bog on both sides of the road, with the pale sky in it.
function pool(x, y, w, h, seed) {
  const rnd = dice(seed), ring = (k, dy = 0) => times(12, (i) => { const a = (i * 30 * Math.PI) / 180; return [x + Math.cos(a) * w * k * (0.84 + 0.2 * Math.sin(i * 2.3 + seed)), y + dy + Math.sin(a) * h * k * (0.86 + 0.18 * Math.cos(i * 1.7 + seed))]; });
  return group(f(ring(1.22, 1), "#1b1a20", true), f(ring(1), "#51697a", true), f(ring(0.7, -h * 0.16), "#8ba3b1", true), l([[x - w * 0.5, y + h * 0.1], [x + w * 0.1, y + h * 0.02], [x + w * 0.4, y + h * 0.12]], 1.6, "#d3dfe4"), P.strokes(times(9, () => { const a = rnd(0, 6.28), px = x + Math.cos(a) * w * 1.05, py = y + Math.sin(a) * h * 1.05; return [[px, py + 1], [px + rnd(1, 4), py - rnd(7, 12)]]; }), 1.5, "#6d6d58"));
}
// The refuse of the quarries, and the pits it came out of.
const heap = (x, y, s) => group(f([[x - 26 * s, y + 5 * s], [x - 15 * s, y - 7 * s], [x - 3 * s, y - 12 * s], [x + 9 * s, y - 9 * s], [x + 26 * s, y + 5 * s]], "#5b5760"), f([[x - 3 * s, y - 12 * s], [x + 9 * s, y - 9 * s], [x + 26 * s, y + 5 * s], [x + 4 * s, y + 5 * s]], "#3b3840"), f([[x - 40 * s, y + 9 * s], [x - 24 * s, y + 4 * s], [x + 2 * s, y + 6 * s], [x - 10 * s, y + 13 * s], [x - 32 * s, y + 14 * s]], "#17151b"), P.strokes([[[x - 12 * s, y - 3 * s], [x - 8 * s, y - 2 * s]], [[x - 6 * s, y - 8 * s], [x - 1 * s, y - 7 * s]], [[x - 18 * s, y + 2 * s], [x - 12 * s, y + 2 * s]]], 1.6 * s, "#8a8790"));
// Heath in flower: low humps, dark below and lit on top. It leans with the slope.
function drift(x, y, w, seed, { slope = 0, size = 1, tint = "#6f4d69", lit = "#a5759a" } = {}) {
  const rnd = dice(seed), low = [], high = [];
  for (let u = -w; u < w;) { const s = size * rnd(5, 9), edge = 1 - 0.5 * Math.abs(u / w), cy = y + u * slope + rnd(-2.4, 2.4), h = s * rnd(0.62, 0.9) * edge, next = s * rnd(0.9, 1.7); if (quiet(x + u, cy, 5)) { u += next; continue; } low.push([[x + u - s * 0.7, cy + 1.4], [x + u - s * 0.4, cy - h * 0.8], [x + u + s * 0.1, cy - h], [x + u + s * 0.6, cy - h * 0.7], [x + u + s, cy + 1.6]]); high.push([[x + u - s * 0.42, cy - h * 0.66], [x + u + s * 0.02, cy - h * 1.06], [x + u + s * 0.46, cy - h * 0.74], [x + u, cy - h * 0.56]]); u += next; }
  return low.length ? group(f(P.joined(low), tint), f(P.joined(high), lit)) : null;
}
// A bank where the peat has been cut or has slipped: black below, with a lip of grass.
const hag = (x, y, w, h, seed) => { const rnd = dice(seed), n = 7, lip = times(n + 1, (i) => [x - w + (2 * w * i) / n, y + rnd(-1.6, 1.6)]), foot = times(n + 1, (i) => [x + w - (2 * w * i) / n, y + h * Math.sin((Math.PI * (i + 0.3)) / (n + 0.6)) * rnd(0.7, 1.15)]); return group(f([...lip, ...foot], "#1c181e"), l(lip, 2, "#6d6a52", [0.4, 0.4])); };
// A dry-stone wall over a hill: dark weathered gritstone so walls read clearly darker than hill ridges and pale moorland paths.
const dyke = (pts, w, tint = "#2b2934", dark = "#14131a") => { const p = K.smooth(pts, 14); return group(l(p.map(([a, b]) => [a + 0.8, b + w * 0.65]), w * 1.15, dark, [0.85, 0.85]), l(p, w * 0.9, tint, [0.85, 0.85])); };
// The nab: a brow of heath that juts out of the hill below the farm, "the hill-side frowning". Its top still has light, its face is
// steep and bare, and under it the shadow is black (Ch. 21, ¶22; Ch. 26, ¶4; Ch. 34, ¶72).
function nab(only) {
  const lip = [[300, 450], [326, 440], [366, 434], [410, 431], [456, 431], [500, 436], [540, 446], [574, 458], [602, 474], [622, 492]], top = [[318, 432], [350, 414], [396, 401], [446, 396], [496, 400], [544, 414], [586, 434], [618, 462]], foot = [[626, 504], [600, 514], [556, 520], [500, 522], [440, 518], [384, 508], [336, 490], [304, 468]];
  const falls = [[352, 438, 356, 490], [392, 434, 388, 500], [430, 433, 440, 508], [474, 434, 468, 512], [512, 440, 524, 514], [548, 450, 546, 514], [582, 464, 590, 510]];
  const face = group(f([...foot.map(([x, y]) => [x + 8, y + 9]), [292, 462], ...lip.slice(1, -1)], "#18141b", true), f([...lip, ...foot], "#2b2129"), f([...lip.slice(1, 6), [452, 470], [420, 462], [380, 468], [344, 462], [322, 456]], "#3c2f3b", true), f([[540, 446], [574, 458], [602, 474], [622, 492], [612, 500], [580, 486], [552, 470]], "#3c2f3b", true),
    falls.map(([a, b, c, d], i) => f([[a - 3, b], [a + 3, b + 1], [c + 5 + (i % 3) * 2, (b + d) / 2 + 6], [c + 2, d], [c - 4, d - 4], [a - 1, (b + d) / 2]], i % 2 ? "#1d171e" : "#453742", true)), f([[330, 484], [384, 496], [440, 506], [500, 510], [556, 508], [604, 500], [600, 514], [556, 520], [500, 522], [440, 518], [384, 508], [340, 492]], "#120f15", true));
  if (only) return face;
  return group(face,
    f([...top, ...[...lip].reverse()], "#6b4d67", true), l(top, 4.2, "#a5809c", [0.1, 0.1]), l(lip, 3.4, "#b58cab", [0.2, 0.2]), drift(536, 428, 30, 38, { size: 0.7, slope: 0.4, lit: "#c08fb2" }), drift(342, 440, 22, 40, { size: 0.7, slope: -0.3, lit: "#c08fb2" }));
}
function moor() {
  const hill = (x, y) => y > at(HILL, x) + 12 && x < 740 && y < 640 && (x < 700 || y > 470);
  return group(swell(HILL, "#453d49", { rim: "#6e6377", w: 3.1 }),
    f([[150, 380], [250, 356], [340, 344], [330, 372], [250, 400], [130, 430], [60, 430]], "#544b57", true), f([[560, 350], [640, 380], [710, 424], [744, 470], [700, 452], [620, 406], [548, 372]], "#59525f", true),
    dyke([[318, 350], [262, 376], [206, 418], [172, 456]], 2.6), dyke([[232, 396], [150, 392], [72, 402], [-10, 414]], 2.4), dyke([[566, 356], [604, 388], [632, 420]], 2.2),
    drift(120, 424, 60, 31, { size: 0.8 }), drift(300, 372, 44, 32, { size: 0.62 }), drift(390, 384, 40, 33, { size: 0.66 }), drift(560, 384, 34, 34, { size: 0.66, slope: 0.4 }), drift(660, 404, 40, 35, { size: 0.74, slope: 0.5 }), drift(40, 446, 46, 36), drift(246, 440, 50, 37, { size: 0.9, slope: 0.1 }),
    nab(),
    swell([[-10, 470], [90, 448], [200, 446], [310, 462], [420, 490], [520, 494], [640, 500], [700, 508]], "#3e3741", { rim: "#6d6679", w: 2.7 }), f([[40, 470], [150, 456], [260, 466], [330, 484], [220, 490], [90, 494]], "#4c4450", true),
    f([[640, 502], [700, 508], [744, 520], [784, 550], [808, 580], [832, 606], [856, 630], [868, 654], [846, 684], [800, 706], [760, 724], [640, 724]], "#3e3741", true), l([[640, 501], [700, 508], [744, 520], [784, 550], [808, 580], [832, 606]], 2.7, "#6d6679", [0.1, 0.1]),
    hag(250, 478, 34, 7, 51), hag(356, 512, 40, 8, 52), hag(470, 516, 34, 7, 53), drift(180, 474, 44, 42, { slope: 0.02 }), drift(330, 490, 40, 43, { slope: 0.2 }), drift(456, 508, 34, 44), drift(60, 536, 48, 45), drift(620, 524, 40, 46, { size: 0.9 }), drift(752, 562, 24, 47, { slope: 0.8, size: 0.8 }), drift(742, 602, 20, 57, { size: 0.8 }),
    swell([[-10, 560], [80, 534], [190, 528], [300, 546], [400, 580], [500, 610], [620, 634], [720, 660]], "#36313b", { rim: "#6c6276", w: 2.7 }), f([[210, 556], [320, 566], [430, 604], [520, 634], [420, 636], [290, 612]], "#443e4a", true),
    patch(640, 552, 70, 15, "#50503f", 3), patch(690, 424, 28, 9, "#575746", 5), patch(256, 420, 60, 10, "#555545", 7), patch(90, 520, 60, 9, "#504f3f", 9), patch(560, 650, 90, 12, "#4a4b3e", 4), patch(420, 368, 60, 7, "#585747", 6), patch(60, 610, 50, 11, "#4a4b3e", 12),
    hag(228, 640, 52, 8, 54), hag(566, 612, 26, 6, 55), hag(70, 566, 40, 8, 56), drift(420, 616, 56, 49, { slope: 0.2 }), drift(40, 590, 40, 50), drift(520, 640, 50, 58, { slope: 0.1 }), drift(660, 640, 40, 59, { slope: 0.1 }), drift(226, 626, 50, 60),
    pool(132, 604, 62, 12, 3), pool(272, 516, 48, 9, 5), pool(330, 616, 56, 11, 8), pool(70, 524, 34, 6, 2), pool(424, 548, 40, 8, 6), pool(630, 642, 34, 7, 4),
    heap(716, 542, 0.9), heap(620, 474, 0.6), heap(700, 506, 0.7), heap(214, 480, 0.6), heap(566, 536, 0.6),
    tufts(90, hill, "#8b6d85", { seed: 4, h: 7, w: 1.7 }), tufts(80, hill, "#8c8a6c", { seed: 8, h: 8, w: 1.6 }));
}

// ---- the glen, and the hills with the kirk between them ----
const BECK = [[768, 404], [806, 414], [836, 430], [820, 456], [782, 476], [768, 502], [792, 534], [820, 562], [826, 594], [838, 628], [900, 660], [1020, 678], [1140, 690], [1260, 704], [1410, 716], [1500, 722]];
function glen() {
  return group(f([[640, 380], [780, 386], [900, 420], [1040, 436], [1200, 420], [1410, 404], [1410, 800], [640, 760]], "#2b2e39", true),
    f([[860, 420], [980, 398], [1110, 404], [1240, 396], [1410, 388], [1410, 560], [900, 560]], "#3e4452", true), l([[880, 416], [990, 398], [1110, 404], [1240, 396], [1400, 389]], 2.4, "#646e7e", [0.1, 0.1]), dyke([[1180, 398], [1196, 424], [1188, 462]], 2.2), dyke([[1000, 398], [1012, 430], [1004, 470]], 2.2), dyke([[900, 424], [1006, 440], [1100, 436], [1190, 442], [1290, 430], [1400, 436]], 2.2), drift(950, 414, 40, 61, { size: 0.6, tint: "#514a60", lit: "#75688a" }), drift(1120, 418, 40, 62, { size: 0.6, tint: "#514a60", lit: "#75688a" }), drift(1300, 412, 60, 63, { size: 0.6, tint: "#514a60", lit: "#75688a" }),
    // Gimmerton lies on the slope behind the right hand hill
    swell([[1060, 640], [1096, 566], [1124, 520], [1172, 478], [1226, 458], [1290, 462], [1350, 482], [1410, 486]], "#3c434f", { rim: "#687282", w: 3, to: 780 }), f([[1236, 474], [1300, 476], [1410, 510], [1410, 640], [1260, 600], [1200, 540]], "#2d323c", true),
    swell([[800, 660], [840, 586], [866, 520], [902, 484], [948, 472], [990, 484], [1024, 516], [1056, 560]], "#443c4c", { rim: "#6e6377", w: 3, to: 700 }), f([[948, 482], [986, 494], [1016, 526], [1040, 566], [980, 560], [956, 520]], "#2d323c", true),
    // the green hollow
    f([[880, 612], [908, 574], [956, 556], [1030, 552], [1110, 556], [1170, 574], [1206, 610], [1150, 640], [960, 646]], "#46574f", true), f([[900, 616], [960, 590], [1060, 584], [1150, 596], [1190, 618], [1130, 646], [960, 648]], "#3a4b46", true),
    swell([[740, 640], [800, 640], [880, 654], [1000, 664], [1130, 656], [1260, 640], [1410, 628]], "#313c43", { rim: "#606e77", w: 2.5, to: 790 }), dyke([[1130, 640], [1210, 612], [1290, 598], [1410, 604]], 2.4), dyke([[1240, 606], [1256, 570], [1300, 548], [1410, 552]], 2.2), dyke([[1330, 600], [1346, 640]], 2.2), drift(1350, 584, 40, 64, { size: 0.8, tint: "#4f4a5c", lit: "#7a6c8c" }), drift(880, 520, 22, 65, { size: 0.8, slope: -0.9 }), drift(970, 484, 30, 66, { size: 0.7, slope: 0.2 }), drift(1180, 484, 28, 67, { size: 0.7, slope: -0.5, tint: "#4f4a5c", lit: "#7a6c8c" }));
}
// The moor comes down behind the corner of the kirkyard, where the wall is so low that heath and bilberry have climbed over it
// (Ch. 16, ¶21). spill is what has come over; it grows to the foot of the middle stone.
const corner = () => group(f([[842, 640], [856, 604], [866, 566], [890, 536], [930, 522], [974, 529], [1012, 548], [976, 560], [940, 580], [946, 612], [916, 624], [880, 640]], "#46394a", true), drift(888, 552, 26, 91, { slope: -0.7, size: 0.9 }), drift(938, 530, 34, 92, { slope: 0.14, size: 0.8 }), drift(872, 586, 20, 93, { slope: -0.9, size: 0.9 }), drift(868, 632, 22, 94, { slope: -0.1, size: 0.9 }));
const spill = () => group(f([[886, 604], [890, 584], [902, 566], [924, 556], [956, 552], [976, 558], [962, 566], [944, 570], [934, 578], [936, 588], [946, 596], [936, 604], [916, 606]], "#5a4459", true), drift(918, 562, 30, 95, { slope: -0.34, size: 0.95, lit: "#c08fb2" }), drift(956, 558, 20, 97, { slope: 0.1, size: 0.8, lit: "#a5759a" }), drift(900, 582, 16, 96, { slope: -0.5, size: 1, lit: "#c08fb2" }), drift(912, 602, 24, 98, { slope: 0.04, size: 1, lit: "#c08fb2" }));
// A long line of mist winds up the glen nearly to its top, over the beck (Ch. 10, ¶22). It lies flat, so it is wider than high.
function mist() {
  const total = K.smooth(BECK, 9), long = total.slice(1).reduce((s, p, i) => s + K.dist(total[i], p), 0);
  const bank = (k, tint, seed, from = 0, to = 1, lift = 0) => {
    const rnd = dice(seed), up = [], down = [];
    for (let d = from * long; d < to * long;) { const t = d / long, { at: [x, y], dir: [dx, dy] } = P.along(total, t), end = Math.min(1, (d - from * long) / 46 + 0.06, (to * long - d) / 60 + (to < 1 ? 0.06 : 1)), by = 1 - 0.42 * Math.max(0, 1 - K.dist([x, y], [850, 590]) / 110), w = (13 + 40 * t ** 0.9) * k * end * by, h = (5 + 21 * t ** 1.1) * k * end * by; up.push([x + dy * w * rnd(0.75, 1.3), y - dx * h * rnd(0.7, 1.35) - lift]); down.push([x - dy * w * rnd(0.75, 1.3), y + dx * h * rnd(0.75, 1.15) - lift]); d += (13 + 34 * t) * rnd(0.8, 1.2); }
    return f([...up, ...down.reverse()], tint, true);
  };
  const wisp = (x, y, w, h, t) => f([[x - w, y], [x - w * 0.5, y - h], [x + w * 0.1, y - h * 0.8], [x + w, y - h * 0.2], [x + w * 0.4, y + h * 0.5], [x - w * 0.4, y + h * 0.7]], t, true);
  return group(bank(1.5, "#3d4c59", 3), wisp(1210, 664, 150, 8, "#4a5b68"), bank(1.05, "#647987", 5), wisp(836, 476, 52, 3.6, "#647987"), wisp(744, 516, 46, 3.6, "#647987"), wisp(1060, 654, 110, 6, "#647987"), [[772, 432, 44, 3.4], [868, 440, 30, 3], [740, 494, 40, 3], [836, 516, 34, 3], [800, 548, 40, 3.6], [812, 584, 38, 4], [850, 646, 50, 5], [1100, 712, 120, 6], [950, 682, 80, 5], [1180, 660, 90, 5]].map(([x, y, w, h], i) => wisp(x, y, w, h, i % 3 ? "#647987" : "#4a5b68")), bank(0.7, "#8fa3af", 8), wisp(1290, 688, 120, 7, "#8fa3af"),
    [[806, 440, 30, 2.6], [772, 470, 30, 2.6], [806, 522, 28, 2.6], [818, 556, 26, 3], [834, 612, 24, 3.2], [900, 664, 40, 3.6], [1040, 682, 70, 4]].map(([x, y, w, h]) => wisp(x, y, w, h, "#8fa3af")), bank(0.4, "#b9c8d0", 11, 0.03, 0.36, 1), bank(0.42, "#b9c8d0", 14, 0.4, 0.66, 2), bank(0.42, "#b9c8d0", 17, 0.7, 1, 3), wisp(1180, 684, 90, 4, "#dfe7ea"), wisp(1000, 672, 44, 3, "#dfe7ea"), wisp(822, 582, 14, 2.6, "#dfe7ea"), wisp(1350, 706, 60, 4, "#dfe7ea"), wisp(794, 486, 14, 2.4, "#dfe7ea"));
}

// Rock and wood have no plumb line: an edge that stands quite upright leans a little.
const rough = (part) => ({ ...part, structures: part.structures.map((s) => {
  if (s.kind !== "facet") return s;
  const moved = new Map(), n = s.points.length;
  s.points.forEach((a, i) => { const b = s.points[(i + 1) % n], h = Math.abs(b[1] - a[1]), dx = b[0] - a[0], low = a[1] > b[1] ? a : b, top = low === a ? b : a; if (h >= 20 && Math.abs(dx) <= 0.075 * h && !moved.has(String(low)) && !moved.has(String(top))) moved.set(String(low), [K.round(top[0] + (low[0] < top[0] || (low[0] === top[0] && i % 2) ? -1 : 1) * h * 0.09), low[1]]); });
  return moved.size ? { ...s, points: s.points.map((p) => moved.get(String(p)) || p) } : s;
}) });

// The ways that leave the sheet: a small arrow at the frame, to the left (-1) or to the right (1).
const away = (x, y, d) => group(l([[x, y], [x + 17 * d, y]], 2.4, "#c9d3d6"), f([[x + 24 * d, y], [x + 14 * d, y - 6], [x + 17 * d, y], [x + 14 * d, y + 6]], "#e6ecec"));

module.exports = { away, nab, quiet, rough, GOLD, EARTH, HILL, WAYS, BECK, sky, moon, crags, ranges, slope, scree, moor, glen, corner, spill, mist, roads, road, stones, swell, tufts, patch, f, l, at, mix, lerp };
