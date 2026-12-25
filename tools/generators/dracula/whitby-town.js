// What stands round the harbour of Whitby: church, graves and abbey on the cliff, the old town and
// its stairs, the bridge, the piers with their lights, the ship on the sand, and the near shore.
// The shapes follow the colour prints of the 1890s. What was built later is not here.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { mix } = require("./cast-light");
const { f, flat, line, glow, box, many, arch, kept, inside } = require("./castle-stone");
const { BAND, SHORE, QUAY, topAt, night, day, both } = require("./whitby-setting");
const { group, dice, times, place } = K;
const { lerp } = P;

const along = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return pts.at(-1)[1]; };
const teeth = (x0, x1, y, n, h) => { const w = (x1 - x0) / (2 * n - 1); return times(n, (i) => box(x0 + i * 2 * w, y - h, w, h + 0.6)); };
const LAMP = "#ffcf7a";
// A gas lamp, and what the water gives back of it.
const lamp = (x, y, h = 15, wet = 0) => group(line([[x, y], [x, y - h]], 1.1, "#0a111c", [1, 1]), glow(P.circle(x, y - h, 7.6, 14), LAMP), glow(P.circle(x, y - h, 4.4, 12), LAMP), f(P.diamond(x, y - h, 1.9, 2.5), "#ffe9b4"),
  wet ? many(times(6, (i) => { const v = wet + i * i * 1.5 + i * 3, w = 5.4 - i * 0.6; return [[x - w, v], [x, v - 0.8], [x + w, v], [x, v + 0.8]]; }), mix(LAMP, "#0f1c2e", 0.45)) : null);

// ---- on the cliff ----
// "Between it and the town there is another church, the parish one, round which is a big graveyard,
// all full of tombstones" (Ch. 6): a squat tower with battlements and a long low body.
const CHURCH = { x: 556, y: 220, w: 230, h: 80 };
function church() {
  const draw = (tone, lit) => {
    const wall = tone("#6f7784"), side = tone("#5b6473"), pale = tone("#969da6"), deep = tone("#2a3242", 1.1);
    return group(
      flat(box(552, 263, 34, 38), side), many(teeth(552, 586, 263, 4, 4), side), flat(P.facet(arch(562, 292, 13, 20), "#000").structures[0].points, deep),
      flat(box(641, 253, 140, 47), side), many(teeth(641, 781, 253, 13, 4.4), side), flat(box(641, 253, 140, 2), pale), many([660, 684, 708, 732, 756].map((x) => box(x, 263, 11, 14)), deep), many([660, 684, 708, 732, 756].map((x) => box(x + 5, 263, 1, 14)), side), many([672, 720, 762].map((x) => P.facet(arch(x, 300, 9, 14), "#000").structures[0].points), deep),
      flat([[690, 300], [716, 300], [716, 283], [703, 276], [690, 283]], wall), flat(box(698, 287, 9, 13), deep),
      flat(box(584, 224, 58, 76), wall), many(teeth(583, 643, 224, 6, 6.4), wall), many([box(582.6, 224, 60.8, 1.8), box(583, 249, 60, 1.6), box(583, 276, 60, 1.6)], pale),
      many([596, 616].map((x) => P.facet(arch(x, 246, 13, 18), "#000").structures[0].points), deep), many([596, 616].flatMap((x) => [231, 235, 239, 243].map((y) => box(x + 1, y, 11, 1.2))), side), flat(box(609, 256, 7, 10), deep), flat(P.facet(arch(607, 300, 12, 17), "#000").structures[0].points, deep),
      many([box(584, 224, 3, 76), box(639, 224, 3, 76)], pale));
  };
  return both(draw, 0.72, 0.56);
}
// "It is a most noble ruin, of immense size" (Ch. 6). It stood fuller then than it does now.
function abbey() {
  const stone = "#0e1724", air = "#2f435f", lit = "#a9bccf", dim = "#1a2738", y = 286, win = (x, b, w, h) => { const r = w / 2; return [[x, b], [x, b - h + r * 1.5], [x + r * 0.4, b - h + r * 0.6], [x + r, b - h], [x + w - r * 0.4, b - h + r * 0.6], [x + w, b - h + r * 1.5], [x + w, b]]; };
  return group(
    // What is left of the west front.
    flat([[906, y], [907, 214], [911, 206], [912, 180], [917, 168], [922, 182], [923, 210], [928, 222], [930, y]], stone), flat(win(913, 262, 9, 40), air),
    // The north wall of the nave, broken down to its arches.
    flat([[928, y], [928, 244], [938, 238], [946, 246], [957, 240], [966, 247], [979, 236], [986, 240], [988, y]], stone), many([934, 951, 968].map((x) => win(x, 280, 11, 28)), air),
    // Transept and choir, three rows of pointed windows and a turret at each corner.
    flat([[984, y], [984, 178], [987, 156], [992, 142], [997, 156], [1000, 176], [1014, 158], [1027, 144], [1040, 158], [1054, 176], [1057, 156], [1062, 142], [1067, 156], [1070, 178], [1070, y]], stone),
    many([[1004, 280, 11, 34], [1021, 280, 12, 38], [1039, 280, 11, 34], [1004, 238, 11, 34], [1021, 238, 12, 40], [1039, 238, 11, 34], [1015, 189, 7, 15], [1024, 189, 7, 22], [1033, 189, 7, 15]].map((a) => win(...a)), air),
    flat([[1070, y], [1070, 200], [1084, 198], [1086, 206], [1102, 204], [1104, 214], [1117, 212], [1119, 232], [1131, 236], [1133, y]], stone), many([1076, 1092, 1107].map((x) => win(x, 278, 9, 28)), air), many([1078, 1093, 1108].map((x) => win(x, 240, 6, 18)), air),
    many([box(984, 241, 86, 1.8), box(984, 197, 86, 1.6), box(1070, 243, 60, 1.4)], dim),
    // The moon is on its left.
    [[[907, y - 2], [907, 214], [911, 206], [912, 180], [917, 168]], [[928, 244], [938, 238], [946, 246], [957, 240], [966, 247], [979, 236]], [[984, y - 2], [984, 178], [987, 156], [992, 142]], [[1000, 176], [1014, 158], [1027, 144]], [[1054, 176], [1057, 156], [1062, 142]], [[1070, 200], [1084, 198]], [[1104, 214], [1117, 212]]].map((p) => P.pen(p, 1.7, { tint: lit, press: [0.8, 0.8], curved: false })),
    many([[1003, 280, 246], [1020, 280, 242], [1038, 280, 246], [1003, 238, 204], [1020, 238, 198], [1038, 238, 204]].map(([x, b, t]) => box(x + 11.4, t + 6, 1.1, b - t - 6)), mix(lit, stone, 0.35)),
  );
}
// The stones "lean" and lie (Ch. 6). In the band each of them throws a hard shadow away from the moon.
const SEAT = [482, 302];
function graves() {
  const rnd = dice(57), all = [...times(34, () => [rnd(350, 552), rnd(1, 24)]), ...times(26, () => [rnd(650, 900), rnd(3, 26)])].filter(([x, d], i, l) => (Math.abs(x - SEAT[0]) > 52 || d > 19) && l.slice(0, i).every(([a, b]) => Math.hypot(a - x, (b - d) * 1.6) > 11)).sort((a, b) => a[1] - b[1]);
  const stones = all.map(([x, d]) => { const s = 0.62 + d / 42, y = topAt(x) + d; return { x, y, w: rnd(6, 10) * s, h: rnd(11, 19) * s, turn: rnd(-9, 9), kind: Math.floor(rnd(0, 3)) }; });
  const shape = ({ w, h, kind }) => (kind === 0 ? [[-w / 2, 1], [-w / 2, -h * 0.8], [-w * 0.28, -h], [w * 0.28, -h], [w / 2, -h * 0.8], [w / 2, 1]] : kind === 1 ? [[-w / 2, 1], [-w / 2, -h * 0.76], [0, -h], [w / 2, -h * 0.76], [w / 2, 1]] : [[-w / 2, 1], [-w / 2, -h], [w / 2, -h], [w / 2, 1]]);
  const put = (s, pts) => { const a = (s.turn * Math.PI) / 180; return pts.map(([x, y]) => [s.x + x * Math.cos(a) - y * Math.sin(a), s.y + x * Math.sin(a) + y * Math.cos(a)]); };
  // In the band only the stones that lie wholly in it: a row that its edge cuts through would tear.
  const draw = (tone, lit) => { const own = lit ? stones.filter((s) => s.x > 372 && s.x < 604) : stones; return group(
    lit && many(own.map((s) => [[s.x - s.w / 2, s.y], [s.x + s.w / 2, s.y + 1], [s.x - s.w * 0.7 - s.h * 0.9, s.y + s.h * 0.62], [s.x - s.w * 1.5 - s.h * 0.9, s.y + s.h * 0.58]]), "#35465a"),
    many(own.map((s) => put(s, shape(s))), tone("#7d8590", lit ? 0.5 : 0.9)), many(own.map((s) => put(s, [[s.w * 0.12, 0.6], [s.w * 0.12, -s.h * 0.92], [s.w * 0.32, -s.h * 0.9], [s.w / 2, -s.h * 0.76], [s.w / 2, 0.6]])), tone("#a4abb2", lit ? 1.25 : 0.86)),
    // "In one place part of the stonework of the graves stretches out over the sandy pathway far below."
    many([[[316, 339], [352, 334], [353, 338], [318, 344]], [[330, 352], [358, 346], [359, 350], [331, 357]]], tone("#a4abb2", lit ? 1.1 : 0.8))); };
  return both(draw, 0.6, 0.6);
}

// ---- the old town ----
// "The houses of the old town are all red-roofed, and seem piled up one over the other anyhow" (Ch. 6).
// By night a red roof is brown. No window is lit: "The town seemed as dead."
const HILL = [[640, 566], [700, 530], [780, 508], [880, 486], [980, 446], [1080, 412], [1200, 392], [1400, 384]];
const STEPS = [[896, 500], [890, 470], [876, 442], [858, 416], [840, 390], [826, 362], [818, 334], [812, 303]];
function town() {
  const rnd = dice(73), rows = 5, row = (k) => {
    const v = (k + 1) / rows, s = 0.86 + v * 0.44, walls = [[], [], []], roofs = [[], [], []], light = [], chim = [], panes = [], edge = [];
    for (let x = 632 + rnd(0, 20) - k * 4 + (rows - 1 - k) * 12; x < 1404; ) {
      const w = rnd(24, 44) * s, h = rnd(17, 31) * s, r = rnd(11, 18) * s, y = lerp([0, along(HILL, Math.max(640, x + w / 2))], [0, along(SHORE, x + w / 2) - 2], v ** 1.1)[1] + rnd(-4, 4) * (k < rows - 1 ? 1 : 0.3), gable = rnd(0, 1) < 0.36, n = Math.floor(rnd(0, 2.99));
      walls[n].push(box(x, y - h, w, h + 16));
      if (gable) { walls[n].push([[x, y - h + 0.5], [x + w / 2, y - h - r], [x + w, y - h + 0.5]]); roofs[n].push([[x - 2, y - h + 1.6], [x + w / 2, y - h - r - 2], [x + w / 2, y - h - r + 2.4], [x + 1, y - h + 3]]); light.push([[x + w / 2, y - h - r - 2], [x + w + 2, y - h + 1.6], [x + w - 1, y - h + 3], [x + w / 2, y - h - r + 2.4]]); }
      else { roofs[n].push([[x - 1.4, y - h + 1.4], [x + 2.4, y - h - r], [x + w - 2.4, y - h - r], [x + w + 1.4, y - h + 1.4]]); edge.push(box(x + 2, y - h - r - 0.6, w - 4, 1.3)); }
      const c = x + w * rnd(0.12, 0.8); chim.push(box(c, y - h - r - 7 * s, 5 * s, 10 * s)); edge.push(box(c + 3.6 * s, y - h - r - 7 * s, 1.4 * s, 8 * s));
      for (let q = x + 5 * s; q < x + w - 6 * s; q += 11 * s) for (let u = y - h + 6 * s; u < y - (k < rows - 1 ? 9 : 3); u += 12 * s) if (rnd(0, 1) > 0.36) panes.push(box(q, u, 3.8 * s, 5.6 * s));
      x += w * rnd(0.86, 1.02) + (rnd(0, 1) < 0.1 ? 8 : 0);
    }
    const far = 0.1 * (1 - v), t = (c, d) => mix(night(c, d), "#22324a", far);
    return group(walls.map((q, i) => many(q, t(["#5e6572", "#6c6a69", "#4c5666"][i], 0.66))), roofs.map((q, i) => many(q, t(["#7a4f3f", "#6a4338", "#855a47"][i], 0.6))), many(light, t("#a58b80", 0.42)), many(chim, t("#4b3f3f", 0.6)), many(panes, t("#0d1420", 0.4)), many(edge, t("#b3b9c2", 0.42)));
  };
  return times(rows, row);
}
// The church stairs: "there are hundreds of them, I do not know how many" (Ch. 6).
function steps() {
  const pts = STEPS, w = (i) => 15 - i * 0.9, side = (i, q) => [pts[i][0] + q * w(i) / 2, pts[i][1]], body = [...pts.map((_, i) => side(i, -1)), ...pts.map((_, i) => side(i, 1)).reverse()], n = 44, treads = times(n, (k) => { const t = (k / n) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), p = lerp(pts[i], pts[i + 1], t - i), h = w(t) / 2; return box(p[0] - h, p[1], h * 2, 1.5); });
  return group(f([...pts.map((_, i) => [side(i, -1)[0] - 4, side(i, -1)[1]]), ...pts.map((_, i) => [side(i, 1)[0] + 4, side(i, 1)[1]]).reverse()], "#1a2736"), f(body, "#5f7288"), many(treads, "#a9bacb"), line(pts.map((_, i) => [side(i, 1)[0] + 2.4, side(i, 1)[1] - 6]), 1.2, "#0d1622", [1, 1]), many(pts.map((_, i) => box(side(i, 1)[0] + 1.8, side(i, 1)[1] - 6, 1.2, 7)), "#0d1622"));
}
// "to the bridge, which was the only way to reach the East Cliff" (Ch. 8): low, with a span that opens.
const BRIDGE = [[1236, 612], [1346, 753]]; // it lands on the road along the quay
function bridge() {
  const [a, b] = BRIDGE, at = (t, up = 0, out = 0) => { const p = lerp(a, b, t), s = 0.7 + t * 0.6; return [p[0] + out * s, p[1] - up * s]; }, strip = (u0, u1, t0 = 0, t1 = 1) => [at(t0, u1), at(t1, u1), at(t1, u0), at(t0, u0)];
  return group(
    many([0.2, 0.42, 0.62, 0.84].map((t) => [at(t, 6, -5), at(t, 6, 6), at(t, -17, 7), at(t, -17, -6)]), "#0b131e"), many([0.2, 0.42, 0.62, 0.84].map((t) => [at(t, 6, 3), at(t, 6, 6), at(t, -17, 7), at(t, -17, 4)]), "#3b4a5f"),
    flat([at(0, 6, 0), at(0, 6, 15), at(1, 6, 26), at(1, 6, 0)], "#4a5a70"), flat(strip(0, 6), "#16212f"), flat(strip(5, 6.6), "#8b9db1"), flat(strip(14, 15.6), "#8b9db1"),
    many(times(27, (i) => { const p = at(i / 26, 15), q = at(i / 26, 5); return [[p[0] - 0.6, p[1]], [p[0] + 0.6, p[1]], [q[0] + 0.6, q[1]], [q[0] - 0.6, q[1]]]; }), "#71839a"),
    [[0.4, -1], [0.64, 1]].map(([t]) => flat([at(t, 20, -1.6), at(t, 20, 1.6), at(t, 2, 1.6), at(t, 2, -1.6)], "#8b9db1")), lamp(...at(0.02, 4, 15), 17), lamp(...at(0.98, 4, 24), 22));
}

// ---- piers and ship ----
// "one long granite wall stretching out into the sea, with a curve outwards at the end of it", and the
// other "makes an elbow crooked inversely, and its end too has a lighthouse" (Ch. 6).
function piers() {
  const tower = (x, y, h, w) => group([w * 2.3, w * 1.4].map((r) => glow(P.circle(x, y - h - 3 - w * 0.3, r, 16), LAMP)),
    flat([[x - w * 0.8, y + 3], [x - w * 0.74, y - 5], [x + w * 0.74, y - 5], [x + w * 0.8, y + 3]], "#26354a"), flat([[x - w / 2, y - 4], [x - w * 0.36, y - h], [x + w * 0.36, y - h], [x + w / 2, y - 4]], "#33445b"), flat([[x + w * 0.08, y - 4], [x + w * 0.06, y - h], [x + w * 0.36, y - h], [x + w / 2, y - 4]], "#8fa2b7"),
    many([-0.3, -0.1, 0.24].map((q) => [[x + w * q, y - 5], [x + w * q * 0.74, y - h], [x + w * q * 0.74 + 0.8, y - h], [x + w * q + 0.9, y - 5]]), "#22314a"),
    flat(box(x - w * 0.62, y - h - 3.4, w * 1.24, 3.6), "#7388a0"), flat(box(x - w * 0.3, y - h - 3.4 - w * 0.62, w * 0.6, w * 0.64), "#ffe2a0"), many([box(x - 0.5, y - h - 3.4 - w * 0.62, 1, w * 0.62)], "#5a4a2c"), f([[x - w * 0.46, y - h - 3 - w * 0.6], [x - w * 0.2, y - h - 3 - w * 0.94], [x, y - h - 3 - w * 1.2], [x + w * 0.2, y - h - 3 - w * 0.94], [x + w * 0.46, y - h - 3 - w * 0.6]], "#0b131e"));
  const rnd = dice(83), surf = times(26, (i) => { const t = i / 25, x = 256 - t * 96 + rnd(-3, 3), y = 494 - t * 30 + rnd(-1.6, 1.6), w = rnd(4, 11) * (1.1 - t * 0.6); return [[x - w, y], [x, y - 1.7], [x + w, y], [x, y + 1.1]]; });
  return group(
    // The reef behind the southern light, with the surf on it, and the buoy whose bell swings.
    many(surf.map((r) => r.map(([a, b]) => [a + 2, b + 1.8])), "#0b131f"), many(surf, "#a9bccf"), flat([[173, 470], [183, 470], [180.6, 460], [178, 454], [175.4, 460]], "#0b131f"), line([[178, 455], [178, 449]], 1.4, "#a9bccf", [1, 1]),
    // The East Pier.
    flat([[272, 560], [214, 506], [204, 507], [200, 512], [262, 574]], "#6f8398"), flat([[200, 512], [262, 574], [262, 584], [199, 520]], "#26354a"), tower(209, 508, 62, 13),
    // The West Pier, nearer by.
    flat([[0, 700], [64, 604], [120, 536], [138, 514], [152, 506], [162, 510], [156, 522], [96, 604], [0, 744]], "#63778d"), flat([[162, 510], [156, 522], [96, 604], [0, 744], [0, 784], [98, 624], [158, 536], [163, 520]], "#1d2b3e"), many(times(13, (i) => { const t = i / 13, p = lerp([158, 522], [0, 744], t), q = lerp([159, 535], [0, 784], t); return [[p[0], p[1]], [p[0] + 1.2, p[1] - 1.6], [q[0] + 1.2, q[1] - 1.6], [q[0], q[1]]]; }), "#33455c"), line([[0, 744], [96, 604], [156, 522], [162, 511]], 1.6, "#a9bccf", [1, 0.6]), tower(146, 512, 104, 20));
}
// Tate Hill Pier and its sand, with the schooner that ran up on it in the storm three nights ago.
const SHIP = { x: 512, y: 598, turn: 7 };
function sand() {
  return group(both((tone, lit) => group(f([[352, 594], [420, 580], [500, 574], [590, 580], [660, 592], [660, 614], [400, 618]], tone("#a59c88")), f([[400, 600], [470, 588], [560, 588], [640, 598], [560, 602], [450, 606]], tone("#b9b09a", 0.94))), 0.62, 0.56));
}
function harbourWall() {
  const rnd = dice(91), y = (x, v) => 628 - (x - 380) * 0.026 + v * 25, stones = [0, 1, 2].flatMap((r) => { const out = []; for (let x = 384 + r * 5; x < 654; ) { const w = rnd(11, 25), q = Math.min(656, x + w); out.push([[x + 0.6, y(x, r / 3 + 0.03)], [q - 0.6, y(q, r / 3 + 0.03)], [q - 0.8, y(q, (r + 1) / 3 - 0.04)], [x + 0.9, y(x, (r + 1) / 3 - 0.04)]]); x = q; } return out; });
  return both((tone, lit) => group(f([[656, 610], [420, 616], [388, 619], [376, 625], [382, 629], [656, 622]], tone("#a2a7ad", 0.96)), flat([[377, 626], [382, 628.4], [656, 621], [656, 646], [386, 654], [379, 648]], tone(lit ? "#4f5e70" : "#3f4c5d")), many(stones.filter((_, i) => i % 3), tone("#7b8591")), many(stones.filter((_, i) => i % 3 === 0), tone("#90979f"))), 0.62, 0.42);
}
function demeter({ sails = false } = {}) {
  const hull = "#0c121b", spar = "#141c28", rail = "#9fb1c4", rope = (a, b, w = 0.8) => line([a, b], w, spar, [1, 1]);
  // Local units: the keel lies on the ground and the bow points right.
  const rag = (pts, t = "#8f9aa8") => f(pts, t);
  return group(
    [[[-34, -26], [-29, -104]], [[22, -26], [27, -96]]].map(([a, b]) => flat([[a[0] - 1.9, a[1]], [a[0] + 1.9, a[1]], [b[0] + 1, b[1]], [b[0] - 1, b[1]]], spar)),
    rope([-29, -102], [-66, -24]), rope([-29, -102], [22, -30]), rope([27, -95], [94, -34]), rope([27, -94], [66, -28]), rope([27, -94], [-24, -30]), rope([-29, -84], [-46, -24]), rope([27, -78], [12, -26]), rope([27, -78], [40, -26]), rope([-29, -84], [-20, -26]),
    // Some of the top-hammer has come down.
    !sails && [line([[-31, -92], [-48, -70], [-60, -62]], 1.8, spar, [1, 1]), line([[26, -86], [44, -66], [50, -52]], 1.7, spar, [1, 1])], line([[-33, -34], [-76, -38]], 2.2, spar, [1, 1]), line([[23, -34], [-16, -38]], 2, spar, [1, 1]),
    sails ? [f([[-34, -38], [-30, -84], [-42, -80], [-58, -72], [-70, -40]], "#cfd9e2"), f([[21, -38], [25, -82], [14, -78], [-4, -70], [-18, -41]], "#dbe4eb"), f([[-29, -88], [-28, -106], [-46, -84]], "#b6c3cf"), f([[27, -88], [28, -100], [12, -82]], "#c4d0da"), f([[30, -88], [58, -52], [90, -38], [60, -38], [36, -42]], "#e6edf2"), many([[[-31, -80], [-46, -40], [-44.6, -40], [-30.4, -78]], [[24, -78], [4, -41], [5.4, -41], [24.6, -76]]], "#9fb0c0")] : [rag([[-34, -40], [-32, -78], [-42, -66], [-48, -52], [-56, -56], [-62, -42], [-72, -39]]), rag([[22, -40], [26, -74], [14, -60], [8, -48], [-2, -50], [-12, -39]], "#7d8998")],
    f([[-66, -29], [-60, -8], [-46, 0], [40, 0], [60, -10], [74, -34], [58, -27], [20, -23], [-30, -23]], hull), line([[-66, -29], [-30, -23.6], [20, -23.6], [58, -27.6], [74, -34]], 2, rail, [0.8, 0.8]), line([[-62, -17], [-20, -13], [30, -13], [64, -21]], 1.1, "#5c6c80", [0.6, 0.6]), line([[68, -31], [98, -43]], 2.6, spar, [1, 0.5]),
    // The wheel, aft.
    K.group(P.pen(P.circle(-54, -33, 5.4, 12).concat([P.circle(-54, -33, 5.4, 12)[0]]), 1.3, { tint: spar, press: [1, 1] })), line([[-54, -26], [-54, -39]], 1, spar, [1, 1]), line([[-60, -33], [-48, -33]], 1, spar, [1, 1]));
}
const ship = () => place(demeter(), SHIP.x + 22, SHIP.y + 6, { turn: SHIP.turn, scale: 0.98 });

// ---- the near shore ----
// The road along the quay by the fish-market, the way to the bridge, and the roofs under the cliff.
function nearShore() {
  const rnd = dice(97), low = QUAY.map(([x, y]) => [x, y + 15]), face = [[], [], []], end = [], tiles = [], ridge = [], wall = [], rows = [];
  // Roofs seen from above, as they lie at the foot of the cliff. Each row hides the eaves of the one behind.
  const TINTS = ["#4f362f", "#432e2a", "#5b3e34"], stack = (x, y, n = 3) => group(flat(box(x, y - 17, 8 * n, 24), "#1b2432"), flat(box(x + 8 * n - 4, y - 17, 4, 24), "#56677c"), flat(box(x - 1.4, y - 19, 8 * n + 2.8, 3.2), "#33435a"), many(times(n, (i) => [[x + 1.6 + i * 8, y - 19], [x + 2.6 + i * 8, y - 27], [x + 6 + i * 8, y - 27], [x + 7 + i * 8, y - 19]]), "#4a3733"));
  for (let r = 0; r < 5; r++) {
    const sets = { roof: [[], [], []], end: [], wall: [], tile: [], ridge: [] }, pots = [], s = 1 + r * 0.16;
    for (let x = 604 + r * 34; x < 1400; ) {
      const w = rnd(62, 104) * s, base = along(QUAY, Math.min(1398, x + w / 2)) + 34 + r * 47 + rnd(-5, 5), h = rnd(27, 36) * s, tilt = rnd(-3, 3), a = [x + 7 * s, base], b = [x + w - 13 * s, base + tilt], c = [x + w - 6 * s, base + h + tilt], d = [x, base + h];
      if (base < 966) {
        sets.wall.push([[d[0] + 3, d[1] - 2], [c[0], c[1] - 2], [c[0] + 13 * s, c[1] - 6], [c[0] + 13 * s, c[1] + 40], [d[0] + 3, d[1] + 40]]);
        sets.roof[Math.floor(rnd(0, 2.99))].push([a, b, c, d]); sets.end.push([b, [c[0] + 14 * s, c[1] - 5], [c[0], c[1]]]);
        for (const v of [0.34, 0.67]) { const l = lerp(a, d, v), q = lerp(b, c, v); sets.tile.push([l, q, [q[0], q[1] + 1], [l[0], l[1] + 1]]); }
        sets.ridge.push([[a[0], a[1] - 1], [b[0], b[1] - 1], [b[0], b[1] + 1], [a[0], a[1] + 1]]);
        if (rnd(0, 1) < 0.62) pots.push(stack(x + w * rnd(0.14, 0.6), base + 5, rnd(0, 1) < 0.5 ? 2 : 3));
      }
      x += w * rnd(1.02, 1.12);
    }
    rows.push(group(many(sets.wall, "#101926"), sets.roof.map((q, i) => many(q, night(TINTS[i], 0.52 - r * 0.02))), many(sets.end, "#4c5a6d"), many(sets.tile, "#1c1d28"), many(sets.ridge, "#8195aa"), pots));
  }
  return group(
    f([...QUAY, [1402, 962], [520, 962]], "#141f2e"), flat([...QUAY, ...low.reverse()], "#5b6d83"), line(QUAY, 2, "#a9bccf", [1, 1]),
    many(times(18, (i) => { const x = 610 + i * 44, y = along(QUAY, x); return box(x, y - 3, 2.6, 5); }), "#0b131e"),
    // Boats made fast at the quay.
    [[694, 901, 1], [752, 888, 0.94], [1212, 764, 0.76]].map(([x, y, s]) => place(group(f([[-24, -5], [-17, 3], [15, 3], [25, -6], [12, -3], [-13, -2.6]], "#0a111b"), line([[-23, -5], [0, -2.6], [24, -6]], 1.2, "#8195aa", [1, 1]), line([[-4, -3], [-3, -34]], 1.3, "#0a111b", [1, 1])), x, y - 7, { scale: s })),
    rows);
}
// The edge of the West Cliff, where the steep steps go down to the pier.
function westCliff() {
  const rnd = dice(101), top = [[0, 884], [70, 872], [160, 884], [250, 900], [340, 908], [430, 912], [500, 922], [548, 938], [590, 962], [0, 962]];
  const blades = times(90, () => { const x = rnd(4, 540), y = along(top.slice(0, 8), x) + rnd(0, 5), h = rnd(5, 13), l = rnd(1, 6); return [[x - 1.2, y + 3], [x + l, y - h], [x + 1.4, y + 3]]; });
  const rail = [[452, 922], [500, 930], [552, 950]];
  return group(both((tone, lit) => group(f(top, tone("#56685c")), many(blades, tone("#56685c", 0.96)), f([[196, 926], [300, 918], [420, 926], [480, 938], [470, 962], [150, 962]], tone("#8a8f93", 0.95)), many([[[240, 940], [262, 962], [265, 962], [243, 940]], [[330, 926], [340, 962], [343, 962], [333, 926]], [[410, 930], [430, 962], [433, 962], [413, 930]], [[190, 941], [470, 941], [470, 942.4], [190, 942.4]]], tone("#4f5963"))), 0.72, 0.5),
    line(rail.map(([x, y]) => [x, y - 24]), 2.6, "#0b131e", [1, 1]), many(rail.map(([x, y]) => box(x - 1.4, y - 25, 2.8, 30)), "#0b131e"), line(rail.map(([x, y]) => [x + 1, y - 25]), 1, "#c4d3e2", [1, 1]));
}
// The quay under the old town, between the pier and the bridge.
function farQuay() {
  const xs = [650, 760, 900, 1040, 1150, 1250], top = xs.map((x) => [x, along(SHORE, x) - 3]);
  return group(flat([...top, ...top.map(([x, y]) => [x, y + 13]).reverse()], "#22303f"), line(top, 2, "#6b7f95", [1, 1]), many(xs.slice(0, -1).flatMap((x, i) => times(3, (k) => { const q = x + 20 + ((xs[i + 1] - x) * k) / 3; return box(q, along(SHORE, q), 1.6, 9); })), "#121c29"));
}
const lamps = () => group([[664, 607], [916, 609, 640], [1012, 611, 642], [1104, 614, 648]].map(([x, y, w]) => lamp(x, y, 15, w)), lamp(896, 503, 14), [[652, 917], [874, 875], [1016, 838], [1150, 796]].map(([x, y]) => lamp(x, y + 5, 22)));

module.exports = { CHURCH, SEAT, STEPS, BRIDGE, SHIP, along, church, abbey, graves, town, steps, bridge, piers, sand, harbourWall, demeter, ship, nearShore, westCliff, farQuay, lamps, lamp };
