// The House on the Edge of the Pit: the earth and the ruin that lie upon the house, cut through with it, and the red weed.
// "Buried now under soil and ruins, closed in by tons of earth on every side save towards the cylinder" (u0020 ¶6).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const L = require("./sheen-light");
const { WALL, FLOOR, on, DAY } = require("./sheen-pit");
const { times, dice, group } = K;
const { clamp, step, mix, field, noise, solid, matte, curve } = S;
const { X, HIGH, HOLE } = L;

const nz = noise(23), nq = noise(57);
const px = (ft) => on([ft, 0, 0])[0], py = (ft) => on([0, ft, 0])[1];
// The rooms where they are cut, as [left, top, right].
const ROOMS = [[px(X.hole), py(HIGH.kitchen), px(X.kitchen)], [px(X.kitchen + 0.4), py(HIGH.scullery), px(X.scullery)], [px(X.scullery + 0.4), py(HIGH.cellar), px(X.end)]];
const DOORHEAD = py(6.5);

// What was the garden and the upper floor, thrown up on the house in one splash (u0020 ¶6).
const HEAP = [[404, 470], [410, 432], [424, 392], [448, 356], [470, 316], [500, 286], [524, 244], [560, 212], [590, 170], [634, 146], [690, 112], [752, 104], [820, 78], [900, 84], [980, 68], [1070, 82], [1150, 78], [1210, 104], [1262, 116], [1330, 122], [1410, 120]];
const top = (x) => K.heightAt(HEAP, x) + (nz.many(x / 17, 2, 3) - 0.5) * 15 * step(1230, 1120, x) + (nz.many(x / 9, 5, 2) - 0.5) * 3;
const inside = (x, y) => y < FLOOR && ROOMS.some(([a, t, b]) => x > a && x < b && y > t);

function earth() {
  const strata = (x, y) => { const d = y - top(x), below = y > FLOOR; return below ? 0.52 - 0.3 * ((y - FLOOR) / 160) + (nz.many(x / 120, y / 9, 3) - 0.5) * 0.8 : 0.42 - 0.2 * clamp(d / 300) + (nz.many(x / 46 + y / 90, y / 20 - x / 120, 3) - 0.5) * 0.95 + 0.4 * Math.exp(-d / 12); };
  const e = field([400, 40, 1004, 924], (x, y) => { if (inside(x, y) || y < top(x) || (x < WALL && y > 440)) return -50; return clamp(strata(x, y), 0.01, 2); }, [-0.9, 0.34, 0.52, 0.7], ["#1a1311", "#241a16", "#30231c", "#3f2f25"], { cell: 5, off: 1.6, least: 150 });
  // What the splash has mixed into it: bricks, tiles, laths, a joist, flints.
  const r = dice(33), clear = (x, y) => y > top(x) + 14 && !inside(x - 16, y) && !inside(x + 16, y) && !inside(x, y + 12) && !(x > 990 && x < 1372 && y > 165 && y < 350) && y < 940, bits = { brick: [], tile: [], stone: [], wood: [] };
  for (let i = 0; i < 260; i++) { const x = r(430, 1396), y = r(80, 940), q = r(0, 1); if (!clear(x, y)) continue; const low = y > FLOOR, kind = low ? "stone" : q < 0.46 ? "brick" : q < 0.62 ? "tile" : q < 0.82 ? "stone" : "wood", [w, h] = { brick: [17, 8], tile: [20, 3], stone: [r(3, 7), r(2, 5)], wood: [r(26, 60), 3.4] }[kind], a = r(-0.9, 0.9) * (low ? 0.2 : 1), c = Math.cos(a), s = Math.sin(a), f = kind === "stone" ? 1 : r(0.55, 1); bits[kind].push((kind === "stone" ? K.ring(0, 0, w, h, 7) : [[-w / 2, -h / 2], [w * f - w / 2, -h / 2], [w * f - w / 2 - h * 0.3, h / 2], [-w / 2, h / 2]]).map(([u, v]) => [x + u * c - v * s, y + u * s + v * c])); }
  return group(e, Object.entries({ brick: "#5c3830", tile: "#4b3a38", stone: "#57493c", wood: "#4d3926" }).map(([k, t]) => K.shape(P.joined(bits[k]), "facet", t)));
}
// The outside of the heap, in the sun: rubble on the slope, soil at the top, and what stands out of it.
function crust() {
  const line = times(130, (i) => 404 + i * 7.75), face = field([398, 40, 1006, 460], (x, y) => { const t = top(x), d = y - t, lean = clamp((K.heightAt(HEAP, x - 14) - K.heightAt(HEAP, x + 14)) / 30, 0.12, 1), thick = 5 + 17 * lean * nq.many(x / 14, y / 20, 2) * 1.5; if (d < 0 || d > thick || (x < WALL && y > 452)) return -5; return 0.3 + 0.42 * lean + (nq.many(x / 11, y / 7, 3) - 0.5) * 0.9 - 0.4 * (d / thick) ** 2; }, [-0.9, 0.3, 0.46, 0.64], ["#6d4f3c", "#9a7454", "#c79f72", "#efd3a0"], { cell: 2, off: 0.7, least: 12, soft: 1 });
  // Bricks, a broken gable with its window, rafters.
  const s = solid(), r = dice(14), q = (x) => [(x - 980) / 48, (800 - top(x)) / 48];
  for (let i = 0; i < 46; i++) { const x = r(408, 760), [a, b] = q(x); s.block([a, b + r(-0.05, 0.12), r(-0.4, 0.3)], [r(0.45, 0.78), 0.25, 0.36], "brick", { turn: { yaw: r(0, 180), pitch: r(-30, 30), roll: r(-40, 40) } }); }
  for (const [x, l, a, w] of [[508, 2.2, 132, 0.17], [560, 2.9, 116, 0.19], [586, 1.6, 121, 0.15], [772, 2.5, 116, 0.18], [790, 2.2, 63, 0.17], [1016, 1.5, 120, 0.15]]) { const [u, v] = q(x), g = (a * Math.PI) / 180; s.tube([[u - Math.cos(g) * 0.7, v - Math.sin(g) * 0.7, 0], [u + Math.cos(g) * l, v + Math.sin(g) * l, -0.2]], [w, w * 0.8], "beam", { round: 4 }); }
  // A piece of the gable with its window is still in one: it leans out over the pit.
  { const g = solid(), hole = (x, y) => x > -0.62 && x < 0.62 && y > 1.25 && y < 3.1; for (let j = 0; j < 17; j++) for (let i = 0; i < 7; i++) { const x = (i - 3 + (j % 2 ? 0.25 : -0.25)) * 0.6, y = 0.14 + j * 0.27, side = 2 - Math.max(0, y - 1.7) * 0.55 - 0.3 * nq.many(i * 3 + 0.5, j * 1.7, 1); if (Math.abs(x) > side || hole(x, y)) continue; g.block([x, y, 0], [0.57, 0.24, 0.3], "brick"); } for (const [p, w, h] of [[[0, 1.2, 0.08], 1.5, 0.14], [[0, 3.2, 0.06], 1.5, 0.2]]) g.block(p, [w, h, 0.42], "sill"); for (const x of [-0.6, 0.02]) g.block([x, 2.2, 0], [0.09, 1.9, 0.12], "sill"); g.block([-0.28, 2.3, 0], [0.6, 0.08, 0.1], "sill"); const [u, v] = q(668); s.put(g, { at: [u, v - 0.75, -0.3], turn: { roll: 0, pitch: 11 } }); }
  return group(face, S.print(s, { at: [980, 800], scale: 48, light: DAY, stuff: { brick: matte(["#4b2a24", "#7d463a", "#b06a55", "#dd9c7c"], { cuts: [0.42, 0.62, 0.86] }), beam: matte(["#2e211a", "#57402e", "#8b6a48", "#c9a271"], { cuts: [0.42, 0.62, 0.86] }), sill: matte(["#6d675c", "#a59e8d", "#e8e0cb"], { cuts: [0.42, 0.7] }) }, fine: 1.4, off: 0.65, least: 12 }));
}
// The walls, ceilings and floors where the section goes through them.
function cuts() {
  const [k, s, c] = ROOMS, r = dice(19), brick = "#6b4338", mortar = "#3a2621", plaster = "#8d8373", wood = "#7a5b3b", bricks = (x0, x1, y0, y1) => { const rows = []; for (let y = y1, i = 0; y > y0; y -= 11, i++) { const w = x1 - x0, m = i % 2 ? 0.34 : 0.66; for (const [a, b] of [[0, m], [m, 1]]) rows.push([[x0 + a * w + 0.8, Math.max(y0, y - 10)], [x0 + b * w - 0.8, Math.max(y0, y - 10)], [x0 + b * w - 0.8, y - 1], [x0 + a * w + 0.8, y - 1]]); } return group(P.facet([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mortar, false), K.shape(P.joined(rows), "facet", brick)); };
  const joists = (x0, x1, y) => { const list = []; for (let x = x0 + 16; x < x1 - 8; x += 42) list.push([[x - 6, y - 24], [x + 6, y - 24], [x + 6, y - 4], [x - 6, y - 4]]); return group(K.shape(P.joined(list), "facet", wood), P.facet([[x0, y - 4], [x1, y - 4], [x1, y], [x0, y]], plaster, false), P.facet([[x0, y - 28], [x1, y - 28], [x1, y - 24], [x0, y - 24]], "#5c452f", false)); };
  const slab = (x0, x1, tint, h) => P.facet([[x0, FLOOR], [x1, FLOOR], [x1, FLOOR + h], [x0, FLOOR + h]], tint, false);
  return group(joists(k[0], k[2], k[1]), joists(s[0], s[2], s[1]), joists(c[0], c[2], c[1]), bricks(WALL, k[0], k[1] - 28, FLOOR), bricks(k[2], s[0], k[1] - 28, DOORHEAD), bricks(s[2], c[0], s[1] - 28, DOORHEAD), bricks(c[2], c[2] + 17, c[1] - 28, FLOOR),
    ...[k[2] - 3, s[2] - 3].map((x) => P.facet([[x, DOORHEAD], [x + 25, DOORHEAD], [x + 25, DOORHEAD + 7], [x, DOORHEAD + 7]], wood, false)), slab(WALL, 862, "#8a5a45", 7), slab(948, s[2] + 10, "#8a5a45", 7), slab(s[2] + 10, c[2] + 17, "#4a3b31", 6), P.facet([[WALL, FLOOR + 7], [862, FLOOR + 7], [862, FLOOR + 14], [WALL, FLOOR + 14]], "#54443a", false), P.facet([[948, FLOOR + 7], [1105, FLOOR + 7], [1105, FLOOR + 14], [948, FLOOR + 14]], "#54443a", false));
}
// "A hole about a couple of feet deep" in the scullery, and what fell back into it (u0021 ¶14).
function dig() {
  const hole = [[858, FLOOR - 1], [866, 838], [880, 872], [896, 890], [918, 892], [934, 876], [944, 842], [952, FLOOR - 1]], r = dice(7), crumbs = times(26, () => { const x = r(866, 946), y = 891 - Math.abs(x - 906) * 0.9 - r(0, 16) * (1 - Math.abs(x - 906) / 60), q = r(2, 6); return K.ring(x, y, q, q * 0.75, 6); });
  return group(P.facet(K.rough(hole, { amp: 2, seed: 3 }), "#0b0809", false), P.facet([[872, 862], [890, 852], [908, 856], [926, 848], [940, 856], [932, 878], [916, 892], [896, 890], [880, 874]], "#2b1f19", false), K.shape(P.joined(crumbs.slice(0, 15)), "facet", "#3d2d24"), K.shape(P.joined(crumbs.slice(15)), "facet", "#5b4535"),
    P.pen([[859, FLOOR + 2], [867, 838], [879, 868]], 1.6, { tint: "#7c604a", curved: false }));
}
// ---- the garden ----
// "In the direction away from the pit I saw, beyond a red-covered wall, a patch of garden ground unburied" (u0024 ¶5): young onions,
// gladiolus bulbs and carrots. The wall is some six feet high, and goes on above the edge of the sheet.
const FENCE = [1192, 1222];
function garden() {
  const r = dice(27), leaf = [], onion = [], root = [], bulb = [], tuft = [];
  const grass = (x, y, n, h, w, tint) => times(n, (i) => { const a = ((i / (n - 1 || 1)) - 0.5) * 1.1 + r(-0.12, 0.12), hh = h * r(0.75, 1.05), tx = x + Math.sin(a) * hh, ty = y - Math.cos(a) * hh; tint.push([[x - w, y], [x + (tx - x) * 0.5 - w, y + (ty - y) * 0.56], [tx, ty], [x + (tx - x) * 0.5 + w, y + (ty - y) * 0.5], [x + w, y]]); });
  for (const [x, k] of [[1246, "o"], [1267, "o"], [1290, "g"], [1312, "c"], [1331, "c"], [1352, "o"], [1376, "g"]]) { const y = top(x) + 2; if (k === "o") { grass(x, y + 2, 4, 34, 1.5, leaf); onion.push([[x - 2, y], [x - 6.5, y + 9], [x - 5, y + 15], [x, y + 17], [x + 5, y + 15], [x + 6.5, y + 9], [x + 2, y]]); } else if (k === "g") { grass(x, y + 2, 4, 46, 2.6, tuft); bulb.push([[x - 1.6, y], [x - 7, y + 12], [x, y + 16], [x + 7, y + 12], [x + 1.6, y]]); } else { grass(x, y + 2, 6, 21, 1, tuft); root.push([[x - 4.4, y + 1], [x - 3.4, y + 11], [x - 1, y + 27], [x + 0.6, y + 34], [x + 1.6, y + 24], [x + 3.7, y + 11], [x + 4.4, y + 1]]); } }
  const [a, b] = FENCE, w = b - a, wall = []; for (let y = 150, i = 0; y > -6; y -= 11, i++) for (const [p, q] of i % 2 ? [[0, 0.5], [0.5, 1]] : [[0, 1]]) wall.push([[a + p * w + 0.7, y - 10], [a + q * w - 0.7, y - 10], [a + q * w - 0.7, y - 1], [a + p * w + 0.7, y - 1]]);
  return group(P.facet([[a, -4], [b, -4], [b, 152], [a, 152]], "#4a302a", false), K.shape(P.joined(wall), "facet", "#96604c"), K.shape(P.joined(wall.filter((_, i) => i % 3 === 1)), "facet", "#ad745b"), K.shape(P.joined(tuft), "facet", "#5f8052"), K.shape(P.joined(leaf), "facet", "#86a765"), K.shape(P.joined(onion), "facet", "#e4d3b4"), K.shape(P.joined(bulb), "facet", "#b98f62"), K.shape(P.joined(root), "facet", "#d07a35"));
}

// ---- the red weed ----
// "Cactus-like branches" (u0020 ¶25), knee-high on the ruin (u0023 ¶19), and a carmine fringe round the hole from the first days on.
const branch = (s, at, dir, size, r, deep = 3) => { const far = S.add(at, dir, size); s.ball(S.lerp(at, far, 0.5), [size * 0.6, size * 0.27, size * 0.2], "weed", { n: 7, m: 9, turn: { yaw: (-Math.atan2(dir[2], dir[0]) * 180) / Math.PI, pitch: (Math.asin(clamp(dir[1], -1, 1)) * 180) / Math.PI } }); if (deep > 0) for (const a of r() < 0.72 ? [r(0.35, 0.8), -r(0.35, 0.8)] : [r(-0.4, 0.4)]) branch(s, far, S.unit([dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a), dir[2] + r(-0.3, 0.3)]), size * r(0.66, 0.88), r, deep - 1); };
const WEED = { cuts: [0.36, 0.58, 0.84] }, CRIMSON = ["#4d0f1c", "#8d1f31", "#c4344a", "#f07f86"];
function weedOnHeap() {
  const s = solid(), r = dice(51); for (const [x, h] of [[446, 0.34], [498, 0.44], [608, 0.4], [724, 0.5], [842, 0.5], [958, 0.42], [1010, 0.52], [1120, 0.4]]) times(3, (i) => branch(s, [(x - 980) / 48 + (i - 1) * 0.16, (800 - top(x)) / 48 - 0.1, 0], S.unit([(i - 1) * 0.5 + r(-0.2, 0.2), 1, 0]), h * r(0.8, 1.05), r, 2));
  // On the garden wall it climbs towards the pit.
  for (const [y, side, h] of [[124, -1, 0.34], [84, -1, 0.4], [46, -1, 0.36], [22, 1, 0.26]]) branch(s, [((side < 0 ? FENCE[0] : FENCE[1]) - 980) / 48, (800 - y) / 48, 0.2], S.unit([side, 0.7, 0.2]), h, r, 2);
  return S.print(s, { at: [980, 800], scale: 48, light: DAY, stuff: { weed: matte(CRIMSON, WEED) }, fine: 1.4, off: 0.7, least: 12 });
}
// The hole as it stands on the sheet, and the fringe on its three sides: branches that lean in from the edge towards the light. None hangs before the glass.
const WINDOW = HOLE.map(([z, y]) => on([X.hole, y, z]).slice(0, 2));
function fringe() {
  const s = solid(), r = dice(71), mid = [576, 625]; WINDOW.forEach((p, k) => { const q = WINDOW[(k + 1) % 3], n = [6, 6, 5][k]; times(n, (i) => { const t = (i + 0.5 + r(-0.25, 0.25)) / n, at = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], v = [mid[0] - at[0], mid[1] - at[1]], l = Math.hypot(...v), h = r(9, 15) * (l < 60 ? 0.8 : 1), d = S.unit([v[0] / l + r(-0.7, 0.7), -v[1] / l + r(-0.3, 0.9), 0]); if (Math.hypot(at[0] + d[0] * 17 - 575, at[1] - d[1] * 17 - 580) > 40) branch(s, [at[0] - (v[0] / l) * 5, -at[1] + (v[1] / l) * 5, 0], d, h, r, 2); }); });
  return S.print(s, { at: [0, 0], scale: 1, light: { from: [-0.4, 0.5, -0.3], fill: 0.3, rim: 1 }, stuff: { weed: matte(["#4d0f1c", "#962338", "#d23f52"], { cuts: [0.4, 0.66] }) }, fine: 2, off: 0.4, least: 5 });
}
// What is behind the rooms: darkness, and the light in the hole.
const night = () => group(ROOMS.map(([a, t, b]) => P.facet([[a - 14, t - 2], [b + 14, t - 2], [b + 14, FLOOR], [a - 14, FLOOR]], "#0b0a0d", false)));
const blaze = () => P.facet(WINDOW.map(([x, y]) => [576 + (x - 576) * 1.12, 614 + (y - 614) * 1.12]), "#fffdec", false);

module.exports = { branch, earth, crust, cuts, dig, garden, weedOnHeap, fringe, night, blaze, WINDOW, top, ROOMS, DOORHEAD, px, py };
