// The castle of Utgard from outside and its empty rooms, for the sheet "Small People in the
// House of the Giants". A man is 50 units high here and a giant 120 to 150, on the whole sheet.
// Nobody has drawn a plan of the place: which room lies beside which is a guess.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { VELLUM } = require("./common");
const { group, times, dice, shade, box } = K;
const { strokes, lerp } = P;

const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
const f = (pts, tint) => P.facet(pts, tint, false);
const F = (pts, tint) => K.shape(pts, "interior", tint);

const Z = 0.5; // the one scale of everybody on the sheet
// Utgard is blue from far away only. Close to, it is stone, tarred logs and poles.
const STONE = { face: "#323b5a", lit: "#4a5577", dark: "#232a46", joint: "#141930", cut: "#5d6885", far: "#1c3160", farther: "#13224a" };
const WALL = { face: "#181f3a", lit: "#2a3355", dark: "#131830", joint: "#0c1022" }; // the wall beyond the keep, where nothing burns
const GATE = { face: "#7d7b83", lit: "#a09da1", dark: "#5e5d69", joint: "#3d3c49" };
const LOGS = { face: "#574540", dark: "#2c2226" };
const CORE = "#11172e"; // the walls where they are cut through: dark, so that names stand clear on them
const ROOM = { wall: "#151d3f", side: "#101732", top: "#0b1027", floor: "#252f56" };
const SNOW = "#e4edf5", FROST = "#b5cbe2", NIGHT = "#070a1b";

// Night on a figure from the cast: the same drawing with its colours drawn toward the dark.
const dim = (part, k = 0.5, to = "#1a2b60") => ({ lines: part.lines, structures: part.structures.map((s) => (s.tint ? { ...s, tint: mix(s.tint, to, k) } : s)) });
// A lamp is small and warm, and its light ends soon. within is the box [x, y, width, height] whose walls stop it.
const lamp = (x, y, r, { squash = 1, rings = 4, from = "#ff8f2e", to = "#ffe19a", within } = {}) => times(rings, (i) => {
  const k = r * (1 - i / (rings + 0.6)), out = within && (x - k < within[0] || x + k > within[0] + within[2] || y - k * squash < within[1] || y + k * squash > within[1] + within[3]), tint = mix(from, to, i / (rings - 1));
  if (!out) return P.glow(P.ellipse(x, y, k, k * squash, 12), tint);
  const [a, b, w, h] = within;
  return K.shape(P.ellipse(x, y, k, k * squash, 30).map(([px, py]) => [Math.min(a + w, Math.max(a, px)), Math.min(b + h, Math.max(b, py))]), "glow", tint);
});
const flame = (x, y, h = 12, lean = 0) => group(f(P.flame(x, y, h * 0.62, h, lean), "#ff9a35"), f(P.flame(x, y - 0.6, h * 0.34, h * 0.6, lean * 0.6), "#ffe9a8"));
const torch = (x, y, { h = 16, lean = 0, s = 1 } = {}) => group(P.pen([[x - 9 * s, y + 24], [x - 6 * s, y + 10], [x, y + 8]], 2.6, { tint: "#0d1024", press: [1, 1], curved: false }), P.pen([[x - 1 * s, y + 22], [x, y]], 4.4, { tint: "#5a3a26", press: [0.6, 1] }), flame(x, y + 2, h, lean));

// Snow lying on a ledge from left to right.
const drift = (line, h = 5, tint = SNOW, seed = 3) => { const rnd = dice(seed); return f([...line, ...line.slice().reverse().flatMap(([x, y], i, all) => { const next = all[i + 1]; return next ? [[x, y - h * rnd(0.5, 1)], [(x + next[0]) / 2, (y + next[1]) / 2 - h * rnd(0.8, 1.4)]] : [[x, y - h * 0.4]]; })], tint); };

// A face of fitted stones larger than cottages: some joints, and here and there a stone of
// another tone. keep names boxes that stay plain because a room opens there.
function stones(x, y, w, h, { seed = 4, course = 34, keep = [], share = 0.5, tint = STONE } = {}) {
  const rnd = dice(seed), lines = [], blocks = [], free = (a, b, c, d) => keep.every(([kx, ky, kw, kh]) => c < kx - 3 || a > kx + kw + 3 || d < ky - 3 || b > ky + kh + 3);
  for (let r = 0; r * course < h - 8; r++) {
    const top = y + r * course, low = Math.min(top + course, y + h);
    for (let a = x + rnd(-40, 0); a < x + w;) {
      const b = a + rnd(44, 92), l = Math.max(a, x + 2), q = Math.min(b, x + w - 2);
      if (q - l > 12 && free(l, top, q, low)) {
        if (rnd(0, 1) < share * 0.45) blocks.push([l, top, q, low, rnd(0, 1) < 0.5]);
        if (rnd(0, 1) < share) lines.push([[l + 1, low], [q - rnd(2, 12), low]]);
        if (rnd(0, 1) < share && q < x + w - 6) lines.push([[q, top + 2], [q + rnd(-1, 1), low - 2]]);
      }
      a = b;
    }
  }
  return group(blocks.map(([l, t, q, b, up]) => f([[l + 1, t + 1], [q - 1, t + 1], [q - 1, b - 1], [l + 1, b - 1]], up ? mix(tint.face, tint.lit, 0.35) : mix(tint.face, tint.dark, 0.4))), strokes(lines, 1.5, tint.joint));
}

// The heads of a parapet, each as high as a man.
const merlons = (x0, x1, y, n, h = 22) => { const w = (x1 - x0) / n; return times(n, (i) => [[x0 + i * w, y], [x0 + i * w, y - h], [x0 + (i + 0.62) * w, y - h], [x0 + (i + 0.62) * w, y]]).flat(); };
const caps = (x0, x1, y, n, h = 22) => { const w = (x1 - x0) / n; return group(times(n, (i) => drift([[x0 + i * w - 1, y - h + 1], [x0 + (i + 0.62) * w + 1, y - h + 1]], 5, SNOW, i + n))); };
// Poles lashed together where the giants are still building.
const scaffold = (x, y, w, h, seed = 2, tint = "#8a9cc0") => { const rnd = dice(seed), n = Math.max(2, Math.round(w / 32)); return strokes([...times(n + 1, (i) => [[x + (w * i) / n, y], [x + (w * i) / n + rnd(-2, 2), y - h * rnd(0.72, 1.05)]]), ...times(3, (r) => [[x - 4, y - h * (0.24 + r * 0.26)], [x + w + 4, y - h * (0.27 + r * 0.26)]]), ...times(n, (i) => [[x + (w * i) / n, y - h * 0.05], [x + (w * (i + 1)) / n, y - h * 0.5]])], 1.5, tint); };

// Trunks so big that they make the stones look small.
function palisade(x0, x1, y0, y1, h, { seed = 6, w = 15 } = {}) {
  const rnd = dice(seed), n = Math.round((x1 - x0) / w), logs = times(n, (i) => { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n, t = y - h * rnd(0.86, 1.08), d = (x1 - x0) / n; return { x, y, t, d }; });
  return group(F([[x0, y0 + 3], ...logs.flatMap(({ x, t, d }) => [[x + 0.4, t + 13], [x + d / 2, t], [x + d - 0.4, t + 13]]), [x1, y1 + 3]], LOGS.face), strokes(logs.map(({ x, y, t }) => [[x, t + 13], [x, y + 2]]), 1.6, LOGS.dark), f(P.joined(logs.filter((_, i) => i % 3).map(({ x, t, d }) => [[x + d * 0.2, t + 8], [x + d / 2, t - 1], [x + d * 0.86, t + 9], [x + d * 0.5, t + 6]])), SNOW), strokes([[[x0, y0 - h * 0.34], [x1, y1 - h * 0.34]]], 2.4, LOGS.dark));
}

// A room broken open: the cut edge of the wall, then the walls, roof and floor behind it.
// deep is how far the back wall stands in, and the floor in front lies from y + h - low to y + h.
function room(x, y, w, h, { seed = 3, deep = 15, high = 12, low = 16, tints = ROOM, rim = 4, shape } = {}) {
  const rnd = dice(seed), n = Math.max(2, Math.round(h / 26)), side = () => times(n, () => rnd(-5, 4)), L = side(), R = side();
  const edge = (g) => shape ? shape(g) : [[x + L[0] - g, y - g], [x + w + R[0] + g, y - g], ...R.flatMap((d, i) => [[x + w + d + g, y + (h * i) / n], [x + w + d + g, y + (h * (i + 1)) / n]]), [x + w + R[n - 1] + g, y + h + g * 0.6], [x + L[n - 1] - g, y + h + g * 0.6], ...L.slice().reverse().flatMap((d, i) => [[x + d - g, y + (h * (n - i)) / n], [x + d - g, y + (h * (n - i - 1)) / n]])];
  const [a, b, c, d] = [[x + deep, y + high], [x + w - deep, y + high], [x + w - deep, y + h - low], [x + deep, y + h - low]];
  return group(F(edge(rim), STONE.cut), f(edge(0), tints.side), !shape && f([[x + 5, y], [x + w - 5, y], b, a], tints.top), !shape && f([[x - 1, y + h], d, c, [x + w + 1, y + h]], tints.floor), !shape && f([a, b, c, d], tints.wall));
}

// The sky, with cloud streaming over it, and the towers blue with distance.
const sky = () => group(S.atmosphere(["#070b20", "#0b1231", "#101a40", "#14214c", "#1d2f60"], { stars: 26, drift: 20 }),
  P.facet([[0, 214], [90, 196], [210, 206], [330, 186], [420, 196], [300, 216], [170, 224], [60, 232]], "#16234c"), P.facet([[1030, 60], [1130, 44], [1270, 54], [1400, 34], [1400, 58], [1290, 72], [1140, 66]], "#1d2f62"));
const tower = (x0, x1, y, n, tint, y1 = 900) => { const s = 12; return group(f([[x0 - s, y1], [x0, y], ...merlons(x0, x1, y, n, 16), [x1, y], [x1 + s, y1]], tint), f([[x0 - s, y1], [x0, y], [x0 + (x1 - x0) * 0.2, y], [x0 + (x1 - x0) * 0.16, y1]], shade(tint, 0.86)), times(n, (i) => { const w = (x1 - x0) / n; return drift([[x0 + i * w, y - 15], [x0 + (i + 0.62) * w, y - 15]], 4, "#9db5d4", i + 2); })); };
const faraway = () => group(
  tower(150, 330, 372, 7, STONE.farther, 780), scaffold(176, 356, 110, 44, 4), tower(646, 800, 116, 6, STONE.far, 240),
  tower(1016, 1290, 112, 9, STONE.far, 460), scaffold(1120, 96, 120, 44, 6), tower(1150, 1386, 470, 8, STONE.farther, 760));

// Ice along a ledge.
const ice = (x0, x1, y, n, { long = 14, seed = 4, tint = "#a9c6e0" } = {}) => { const rnd = dice(seed); return f(P.joined(times(n, (i) => { const x = x0 + ((x1 - x0) * (i + rnd(0.1, 0.9))) / n, w = rnd(1.4, 3), l = long * rnd(0.4, 1.2); return [[x - w, y], [x + w, y], [x + rnd(-0.6, 0.6), y + l]]; })), tint); };

// Where a wall runs from top to bottom: x0, x1 at the top, spreading by s toward the foot.
const mass = (x0, x1, y, y1, s, n, tint = STONE.face, h = 22) => group(F([[x0 - s, y1], [x0, y], ...merlons(x0, x1, y, n, h), [x1, y], [x1 + s, y1]], tint), f([[x0 - s + 1, y1], [x0 + 1, y], [x0 + 12, y], [x0 + 10 - s, y1]], mix(tint, STONE.lit, 0.55)), f([[x1 + s - 1, y1], [x1 - 1, y], [x1 - 16, y], [x1 + s - 20, y1]], mix(tint, STONE.dark, 0.6)), caps(x0, x1, y, n, h));

// Figures are drawn for a page and stand here three times smaller: what nobody can see is left
// out, and the outline of a stroke keeps only the points that bend it.
const span = (s) => { const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); };
const off = (p, a, b) => { const l = K.dist(a, b), t = l < 1e-6 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / (l * l))); return K.dist(p, lerp(a, b, t)); };
const straighten = (pts, t) => { let far = 0, k = 0; for (let i = 1; i < pts.length - 1; i++) { const d = off(pts[i], pts[0], pts[pts.length - 1]); if (d > far) [far, k] = [d, i]; } return far <= t ? [pts[0], pts[pts.length - 1]] : [...straighten(pts.slice(0, k + 1), t).slice(0, -1), ...straighten(pts.slice(k), t)]; };
const ringOf = (pts, t) => { if (pts.length < 6) return pts; const h = pts.length >> 1, out = [...straighten(pts.slice(0, h + 1), t).slice(0, -1), ...straighten([...pts.slice(h), pts[0]], t).slice(0, -1)]; return out.length > 2 ? out : pts; };
// Many small rings in one outline, as P.joined makes them, taken apart again.
const apart = (pts) => { const rings = []; for (let i = 0; i < pts.length;) { const j = pts.findIndex((p, n) => n > i + 2 && p[0] === pts[i][0] && p[1] === pts[i][1]); if (j < 0) break; rings.push(pts.slice(i, j)); i = j + 1; } return rings; };
const slim = (part, t = 0.22) => ({ lines: part.lines, structures: part.structures.filter((s) => span(s) > (s.kind === "pen" ? 3.2 : 1)).map((s) => {
  if (s.soft && span(s) < 12.5) { const { soft, ...rest } = s; return rest; }
  if (s.soft || s.points.length < 6) return s;
  const rings = apart(s.points);
  return { ...s, points: rings.length > 1 ? P.joined(rings.map((r) => ringOf(r, t))) : ringOf(s.points, t) };
}) });
// A giant without the hair on arms and legs, for those who stand farther off.
const shorn = (part) => ({ lines: part.lines, structures: part.structures.filter((s) => !(s.kind === "pen" && s.points.length >= 40)) });

// The boxes of the rooms, [x, y, width, height]. One is great and all others are small.
const ROOMS = { turret: [308, 188, 152, 154], bed: [488, 128, 262, 178], thiazi: [808, 146, 190, 164], hall: [482, 348, 524, 260], iron: [978, 772, 226, 128] };
// A window with a small light in it, for a room that has a name and no picture.
const window = (x, y, tint) => group(F([[x - 7, y + 12], [x - 7, y - 8], [x, y - 13], [x + 7, y - 8], [x + 7, y + 12]], STONE.cut), f([[x - 4, y + 9], [x - 4, y - 6], [x, y - 9], [x + 4, y - 6], [x + 4, y + 9]], tint), f([[x - 9, y + 12], [x + 9, y + 12], [x + 9, y + 15], [x - 9, y + 15]], SNOW));
const keep = () => group(
  mass(466, 806, 112, 900, 0, 9), mass(800, 1034, 130, 900, 4, 6), strokes([[350, 420, 500, 560].map((y) => [[1019, y], [1033, y + 1]]), [390, 470, 530].map((y) => [[467, y], [474, y]]), [[[600, 104], [600, 118]], [[690, 105], [690, 118]], [[880, 124], [880, 136]], [[950, 123], [950, 136]]]].flat(), 1.6, STONE.joint),
  F([[479, 616], [479, 520], [475, 520], [475, 430], [480, 430], [480, 330], [476, 330], [476, 214], [481, 214], [481, 122], [560, 122], [560, 119], [700, 119], [700, 123], [758, 123], [758, 138], [806, 138], [806, 137], [1006, 137], [1006, 318], [1016, 318], [1016, 420], [1012, 420], [1012, 520], [1017, 520], [1017, 616]], CORE), strokes([[[1009, 340], [1009, 372]], [[790, 150], [803, 151]], [[760, 306], [780, 305]]], 1.4, "#232b4a"),
  f([[466, 612], [1030, 612], [1032, 620], [466, 620]], STONE.lit), window(778, 178, "#d98a3c"), window(778, 226, "#33406e"), window(778, 276, "#8d5a34"),
  mass(296, 470, 168, 900, 6, 5), stones(300, 176, 168, 330, { keep: [ROOMS.turret], seed: 6, course: 40, share: 0.7 }), scaffold(338, 150, 128, 52, 5, "#8d7460"));

// The wall beyond the keep: rock like a range of mountains, fitted stones, and logs on top.
const crags = (line, foot, { seed = 5, tint = "#263d6e", rough = 9 } = {}) => {
  const rnd = dice(seed), top = S.broken(line, { rough, depth: 2, seed }), x0 = line[0][0], x1 = line[line.length - 1][0], sides = top.slice(1).map((b, i) => [top[i], b]).filter(([a, b]) => b[1] > a[1] + 2);
  return group(F([[x0, foot], ...top, [x1, foot]], tint), sides.map(([a, b], i) => { const d = Math.min(foot - 3 - b[1], (b[1] - a[1]) * 1.6 + rnd(10, 26)); return f([a, b, [b[0] + rnd(-3, 5), b[1] + d], [lerp(a, b, 0.4)[0] + rnd(-4, 2), a[1] + d * 0.7]], shade(tint, i % 2 ? 0.72 : 0.82)); }),
    top.slice(1, -1).filter(([, y], i) => y < top[i][1] && y <= top[i + 2][1]).map(([x, y], i) => { const n = top.findIndex((p) => p[0] === x && p[1] === y), a = lerp(top[n], top[n - 1], 0.9), b = lerp(top[n], top[n + 1], 0.9); return f([a, [x, y - 1], b, [b[0] - 3, b[1] + 3], [x + 1, y + rnd(5, 9)], [a[0] + 4, a[1] + 1]], i % 3 ? SNOW : FROST); }));
};
const curtain = () => group(palisade(1030, 1402, 716, 700, 62, { seed: 9, w: 17 }), F([[1030, 860], [1030, 716], [1402, 700], [1402, 860]], WALL.face), stones(1034, 720, 366, 130, { keep: [ROOMS.iron, [1036, 724, 320, 42]], seed: 21, course: 44, share: 0.8, tint: WALL }), drift([[1030, 717], [1120, 713], [1210, 709], [1310, 704], [1402, 700]], 6), crags([[1200, 906], [1232, 862], [1262, 874], [1300, 836], [1336, 858], [1372, 826], [1404, 844]], 962, { seed: 4, tint: "#343b56" }));

// Falling snow, thick in the yard and thin above. from and to are the box it falls in.
const snowfall = (x, y, w, h, n, { seed = 9, big = 1.7, tint = SNOW, but = () => false } = {}) => { const rnd = dice(seed); return f(P.joined(times(n, () => [x + rnd(0, w), y + rnd(0, h), rnd(0.8, big)]).filter(([a, b]) => !but(a, b)).map(([a, b, r]) => [[a, b - r], [a + r, b], [a - r * 0.2, b + r], [a - r, b]])), tint); };

module.exports = { slim, shorn, ice, Z, WALL, STONE, GATE, LOGS, CORE, ROOM, ROOMS, SNOW, FROST, NIGHT, VELLUM, mix, f, F, dim, lamp, flame, torch, drift, stones, merlons, scaffold, palisade, room, sky, faraway, keep, curtain, crags, mass, snowfall, lerp };
