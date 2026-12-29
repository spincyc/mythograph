// The Voice in the Empty City: who and what is there on the Friday morning, his way of the day before, and what only the tour shows.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("./sculpt");
const C = require("./cast");
const V = require("./dead-london-view");
const H = require("./dead-london-hill");
const { times, dice, group } = K;
const { clamp, step, mix, matte, metal, flat, solid, curve } = S;

const CRYING = [728, 499], SILENT = [574, 527], HIM = [1140, 890];
const small = (at, scale, turn, more) => C.fighter({ at, scale, turn, air: "dawn", light: H.SUNRISE, pose: { ...C.GAITS.empty, ropes: { swing: [0, 0], n: 5 } }, ...C.LEAN, fine: 2.2, off: 0.6, least: 7, ...more });
// "The other two", in the park: towers of shining metal with birds about them (u0026 ¶27).
const crying = () => group(small(CRYING, 1.06, 28), H.halo(CRYING[0] + 8, CRYING[1] - 94, 42, 27, 18, 4));
const silent = () => group(small(SILENT, 1.18, 38), H.halo(SILENT[0] + 9, SILENT[1] - 105, 46, 30, 18, 9));

// ---- between the park and the hill ----
const face = (pts, tint) => P.facet(pts, tint, false), many = (rings, tint) => K.shape(P.joined(rings), "facet", tint);
// A ribbon along a way: half its breadth at each point is given with it, [x, y, w].
const ribbon = (list, n = 24) => { const q = K.smooth(list.map(([x, y]) => [x, y]), n, false), m = q.length - 1, w = (i) => { const f = (i / m) * (list.length - 1), k = Math.min(list.length - 2, Math.floor(f)); return list[k][2] + (list[k + 1][2] - list[k][2]) * (f - k); }, side = (s) => q.map(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * w(i) * s, y + ((b[0] - a[0]) / l) * w(i) * s]; }); return [...side(1), ...side(-1).reverse()]; };
// St. Edmund's Terrace: a torrent comes down it from the waterworks towards the Albert Road, and the weed chokes it (u0026 ¶22).
const TORRENT = [[1420, 690, 15], [1372, 665, 13], [1318, 644, 11], [1262, 630, 9.5], [1206, 617, 8], [1150, 602, 6.5], [1104, 584, 5]];
function lower() {
  const r = dice(64), weed = [], open = [[1272, 632]];
  for (const [side, n] of [[-1, 30], [1, 34]]) for (let i = 0; i < n; i++) { const t = (i + r(-0.3, 0.3)) / n, f = clamp(t) * (TORRENT.length - 1), k = Math.min(TORRENT.length - 2, Math.floor(f)), [ax, ay, aw] = TORRENT[k], [bx, by, bw] = TORRENT[k + 1], x = ax + (bx - ax) * (f - k), y = ay + (by - ay) * (f - k), w = aw + (bw - aw) * (f - k), m = w * r(0.9, 1.5); if (open.some(([a, b]) => Math.hypot(x - a, (y - b) * 2) < 13)) continue; weed.push([x + r(-4, 4), y + side * (w + m * 0.45) + m * 0.55, m, m * r(0.5, 0.7)]); }
  const bank = K.smooth([[1080, 604], [1130, 588], [1190, 584], [1290, 586], [1420, 590], [1420, 800], [1300, 800], [1180, 700], [1090, 650]], 16, true);
  return group(face(K.smooth([[-20, 648], [120, 640], [360, 646], [620, 650], [900, 632], [1060, 600], [1100, 600], [1110, 760], [-20, 760]], 16, true), "#8d8a5c"), face(bank, "#a39a63"), face(K.smooth([[1190, 660], [1270, 646], [1350, 676], [1420, 700], [1420, 800], [1280, 800]], 12, true), "#857d52"),
    face(ribbon(TORRENT.map(([x, y, w]) => [x, y + 1.6, w + 3])), "#5a2a33"), face(ribbon(TORRENT), "#a9c6c6"), face(ribbon(TORRENT.map(([x, y, w]) => [x + 3, y - w * 0.3, w * 0.34])), "#eef3e4"),
    many(times(16, (i) => { const f = 0.3 + i * 0.35, k = Math.floor(f), [ax, ay, aw] = TORRENT[k], [bx, by] = TORRENT[k + 1], t = f - k, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + aw * r(0, 0.6), l = r(7, 15); return [[x - l, y - l * 0.28], [x, y - 1.4], [x + l, y + l * 0.34], [x, y + 0.9]]; }), "#ffffff"),
    V.heaps(weed, ["#6a1d2c", "#a93a42", "#dd8f80"], { cell: 1.6, seed: 9, cuts: [-0.5, 0.52, 0.82], least: 8, off: 0.55 }));
}

// ---- his way ----
const wide = ([, y]) => 0.9 + clamp((y - 330) / 270) * 1.15;
const track = (points, tint) => face((() => { const l = points.map(([x, y]) => [x, y, wide([x, y])]), m = l.length - 1, side = (s) => l.map(([x, y, w], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(m, i + 1)], u = [x - a[0], y - a[1]], v = [b[0] - x, b[1] - y], n = (q) => { const k = Math.hypot(...q) || 1; return [q[0] / k, q[1] / k]; }, p = n(i ? u : v), q = n(i < m ? v : u), t = n([p[0] + q[0], p[1] + q[1]]), c = Math.max(0.5, t[0] * p[0] + t[1] * p[1]); return [x - (t[1] * w * s) / c, y + (t[0] * w * s) / c]; }); return [...side(1), ...side(-1).reverse()]; })(), tint);
const PALE = "#fffbe6";
const walk = () => group(face([[986.6, 372], [990.4, 373], [999, 363.6], [995.4, 362.8]], PALE), track(V.WAY.south, PALE), track(V.WAY.park, PALE), track(V.WAY.north, PALE), track([V.WAY.north[V.WAY.north.length - 1], ...V.WAY.back.slice(V.WAY.back.findIndex(([x, y]) => x < 1240 && y > 440))], PALE));
// Through the torrent in St. Edmund's Terrace, and up over the heaps. On the open grass there is no street: only his steps.
const CLIMB = [[1262, 600], [1272, 632], [1286, 672], [1316, 726], [1330, 790], [1290, 846], [1240, 880], [1190, 892], [1144, 892]];
const climb = () => { const way = K.smooth(CLIMB, 60, false), out = []; let run = 0, left = 1; for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); run += l; if (run < 11) continue; run = 0; left = -left; const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], c = [b[0] - u[1] * 2.6 * left, b[1] + u[0] * 2.6 * left]; if (Math.hypot(c[0] - 1272, c[1] - 632) < 16) continue; out.push([[c[0] - u[0] * 4, c[1] - u[1] * 4], [c[0] - u[1] * 1.7, c[1] + u[0] * 1.7], [c[0] + u[0] * 4, c[1] + u[1] * 4], [c[0] + u[1] * 1.7, c[1] - u[0] * 1.7]]); } return many(out, PALE); };

// ---- on the summit ----
// The shadows of the three legs, long and to the right, for the sun stands low.
const shadows = () => group([[131, 812, 300], [364, 818, 150], [512, 812, 60]].map(([x, y, l]) => K.shape(K.smooth([[x - 20, y + 2], [x + 10, y - 5], [x + l * 0.5, y - 10 - l * 0.03], [x + l, y - 12 - l * 0.06], [x + l * 0.5, y + 1 - l * 0.02], [x + 14, y + 7]], 8, true), "shade")));
// "The overturned seats on the summit" (¶26): benches of iron and wood, thrown down.
function seats() {
  const s = solid(), set = (x) => { s.tube(curve([[x, 0, 2.6], [x, 2.4, 1.8], [x, 4.3, 2.4]], 5), 0.5, "iron", { round: 6 }); s.tube([[x, 4.3, 2.6], [x, 4.3, -2.4]], 0.5, "iron", { round: 6 }); s.tube(curve([[x, 0, -3.6], [x, 2, -2.4], [x, 4.4, -2.2], [x, 7, -3], [x, 11, -3.9]], 5), 0.5, "iron", { round: 6 }); s.tube(curve([[x, 4.5, 2.4], [x, 7.2, 2.2], [x, 7.4, -2.8]], 5), 0.4, "iron", { round: 6 }); };
  for (let i = 0; i < 4; i++) s.block([0, 4.6, -1.6 + i * 1.25], [17, 0.5, 1], "wood"); for (let i = 0; i < 3; i++) s.block([0, 6.6 + i * 1.7, -2.7 - i * 0.3], [17, 1.2, 0.5], "wood"); set(-7.4); set(7.4);
  const thrown = (how, yaw, at, scale) => { const o = solid(); o.put(s, { turn: { roll: how } }); return S.print(o, { at, scale, turn: { yaw, roll: 19 }, light: S.light("dawn", H.SUNRISE), stuff: { wood: matte(["#4a3530", "#8a6146", "#cc9a64", "#f7d798"], { cuts: [0.3, 0.55, 0.8] }), iron: flat("#2a252b") }, fine: 2.4, off: 0.4, least: 4 }); };
  return group(K.shape(K.smooth([[206, 868], [250, 861], [312, 862], [318, 870], [262, 875], [214, 875]], 8, true), "shade"), thrown(180, 25, [252, 832], 4.4), K.shape(K.smooth([[424, 906], [470, 899], [528, 900], [530, 908], [470, 913]], 8, true), "shade"), thrown(180, -28, [468, 868], 4.6));
}
// What the birds have left: dry, ragged dark-brown and russet leathery tatters hanging unevenly from the hood rim (¶22, ¶26).
function shreds() {
  const tatter = (pts) => pts, dark = [
    tatter([[360, 245], [370, 244], [372, 255], [368, 264], [373, 275], [368, 286], [364, 276], [361, 282], [358, 267], [362, 257]]),
    tatter([[373, 245], [382, 242], [384, 253], [379, 262], [381, 270], [375, 265], [372, 256]]),
    tatter([[386, 236], [396, 231], [399, 243], [394, 254], [400, 265], [397, 278], [391, 271], [388, 282], [384, 268], [389, 256], [385, 246]]),
    tatter([[400, 221], [408, 214], [411, 224], [407, 234], [410, 243], [404, 239], [401, 230]]),
  ];
  const russet = [
    tatter([[363, 248], [369, 247], [370, 257], [366, 266], [368, 276], [363, 270], [362, 259]]),
    tatter([[389, 239], [395, 235], [396, 247], [392, 258], [395, 268], [390, 266], [388, 254]]),
    tatter([[402, 222], [407, 217], [408, 226], [405, 233], [402, 229]]),
  ];
  const highlight = [
    tatter([[362, 247], [366, 247], [365, 259], [361, 265], [361, 256]]),
    tatter([[388, 238], [392, 236], [391, 249], [387, 255], [387, 246]]),
  ];
  return group(many(dark, "#36231e"), many(russet, "#5d392b"), many(highlight, "#80553b"));
}
const dogs = () => group(H.dog({ at: [644, 800], scale: 1.75, turn: 16, up: 3 }), H.dog({ at: [679, 802], scale: 1.75, turn: 196, up: 2.4 }));
// He stands on the crest of a heap that is nearer to us than the pit, with his back to us, and lifts his hands to the sky (¶32).
const him = () => C.person("narrator", { state: "london", pose: { hip: [-1, 51, 0], arch: [4, 0, 0], feet: [[6, 0, 10], [-6, 0, -10]], hands: [[19, 112, 34], [12, 111, -38]], neck: [-3, 82, 0], grip: ["flat", "flat"], face: { yaw: -16, pitch: 34 } }, at: HIM, scale: 1.26, turn: -122, air: "dawn", light: { ...H.SUNRISE, fill: 0.22 }, glints: [{ from: [-0.94, 0.3, 0.05], tint: "#ffdf9e", cuts: [0.6], kind: "facet" }] });
function near() {
  const top = K.rough([[770, 966], [812, 940], [866, 921], [930, 912], [985, 900], [1040, 893], [1090, 889], [1160, 889], [1214, 899], [1262, 908], [1322, 934], [1390, 966]], { amp: 3.4, seed: 6, closed: false }), form = [...top, [1390, 970], [770, 970]], wild = S.noise(77), at = (x) => { for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const [a, b] = [top[i - 1], top[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); } return 966; };
  return group(face(form, "#cf9f63"), S.field([764, 880, 632, 88], (x, y) => { const d = y - at(x); if (d < -4) return -1; return 0.12 + (x - 790) / 560 + d / 70 - (wild.many(x / 58, y / 17, 3) - 0.5) * 1.05 - 0.5 * Math.exp(-Math.max(0, d) / 5) - (d < 1.2 ? 0.5 : 0); }, [0.2, 0.42, 0.66], ["#8c6847", "#5a4440", "#392c30"], { cell: 2, off: 0.9, least: 46 }));
}

// ---- what lies on his way, and still lies there on the Friday ----
// The red weed on Putney Bridge (¶3), clearly separated east of Walham Green.
const putney = () => group(face([[1149, 321.2], [1169, 325.6], [1168, 328], [1148, 323.8]], "#d9c8a8"), V.heaps([[1148, 322, 2.8, 1.6], [1153, 323.6, 3.2, 1.9], [1158, 324.2, 3, 1.6], [1162, 326, 3.4, 2.1], [1167, 327, 3.2, 1.8], [1172, 328, 3, 1.5], [1155, 326, 2.8, 1.4]], ["#8d2333", "#cf6a60"], { cell: 1, least: 2, off: 0.3, cuts: [-0.5, 0.62] }));
// By the gate at the top of the Exhibition Road: an omnibus on its side, and a horse picked clean (¶10).
const wheel = (x, y, r) => [times(10, (i) => [x + Math.cos((i * Math.PI) / 5) * r, y + Math.sin((i * Math.PI) / 5) * r]), times(8, (i) => [x + Math.cos((-i * Math.PI) / 4) * r * 0.62, y + Math.sin((-i * Math.PI) / 4) * r * 0.62])];
const omnibus = () => group(many([...wheel(1026, 351.6, 3.9), ...wheel(1038.4, 353, 2.6)], "#2f2529"), face([[1019, 362], [1020.4, 353.6], [1042, 354.4], [1042.6, 361.4]], "#8b3f33"), face([[1019, 362], [1020.4, 353.6], [1023, 353.8], [1022.2, 362]], "#f0bd86"), many([0, 1, 2, 3].map((i) => [[1025 + i * 4, 359.4], [1025.2 + i * 4, 356.6], [1027.8 + i * 4, 356.6], [1027.8 + i * 4, 359.4]]), "#f0dcb0"), face([[1046, 363.6], [1047, 361.4], [1053, 360.8], [1055.4, 358.4], [1057.8, 359.6], [1055, 362], [1053.4, 364.4], [1052, 362.6], [1048, 363]], "#fdf6e2"));
// The Marble Arch, with the black powder round it and the dead (¶13).
const arch = () => group(face(K.smooth([[772, 389], [790, 385], [816, 385.6], [848, 388], [842, 392.4], [812, 393.4], [784, 392.6]], 12, true), "#4b4248"), face([[795, 386], [795, 365], [823, 365], [823, 386], [817.4, 386], [817.4, 377], [815.4, 374.6], [813.4, 377], [813.4, 386], [812, 386], [812, 374.6], [809, 370.6], [806, 374.6], [806, 386], [804.6, 386], [804.6, 377], [802.6, 374.6], [800.6, 377], [800.6, 386]], "#fff6dc"), face([[821, 386], [821, 365], [824.6, 365.6], [824.6, 385]], "#b7a391"), face([[794, 365], [794, 362.4], [824, 362.4], [824, 365]], "#e4cda4"), many([[780, 389], [832, 390], [788, 391.4], [846, 389]].map(([x, y]) => [[x - 4, y], [x - 1, y - 1.7], [x + 3.4, y - 1.3], [x + 4.6, y + 0.3]]), "#17141a"));
// The handling-machine that ran into a house in Park Road (¶16).
function wreck() {
  const s = face([[950, 452], [951, 431], [958, 424], [966, 431], [967, 437], [972, 433], [975, 443], [983, 440], [986, 450], [996, 449], [1002, 456], [990, 459], [960, 458]], "#e5c593"), dark = face([[958, 452], [959, 440], [965, 436], [968, 441], [974, 439], [977, 447], [984, 446], [985, 455], [966, 456]], "#5b4a50");
  return group(s, dark, face([[951, 431], [958, 424], [966, 431], [962, 432], [958, 428.6], [954, 432]], "#7a6e76"), C.handler({ at: [977, 460], scale: 2.15, turn: { yaw: 150, roll: 10, pitch: -12 }, air: "dawn", light: H.SUNRISE, pose: { dig: false, long: [[14, 1, 8]] }, ...C.LEAN, fine: 2.6, off: 0.4, least: 3 }), many([[946, 461], [956, 463], [992, 463], [1003, 460]].map(([x, y]) => [[x - 4, y], [x - 1, y - 3], [x + 3, y - 2], [x + 5, y + 0.6]]), "#c9a57c"));
}
// The cabmen's shelter in the Harrow Road: a small wooden hut (¶20).
const hut = () => group(face([[1246, 397], [1246, 388], [1262, 388.6], [1262, 398]], "#4f6d57"), face([[1246, 397], [1246, 388], [1249.4, 388], [1249.4, 397.2]], "#c9cf94"), face([[1244, 388.4], [1248, 382.6], [1261, 383], [1264.6, 389]], "#6d5c5a"), many([0, 1, 2].map((i) => [[1251 + i * 3.6, 393], [1251 + i * 3.6, 390.4], [1253.2 + i * 3.6, 390.4], [1253.2 + i * 3.6, 393]]), "#f6e0a4"));
// The Post Office in St. Martin's-le-Grand, close by St. Paul's (u0027 ¶4).
const office = () => group(face([[14, 356], [14, 340], [44, 340], [44, 356]], "#a08a84"), face([[14, 356], [14, 340], [17, 340], [17, 356]], "#f6d59a"), face([[12.6, 340], [12.6, 337.4], [45, 337.4], [45, 340]], "#d8bb93"), many(times(5, (i) => [[19 + i * 5, 353], [19 + i * 5, 344], [21.4 + i * 5, 344], [21.4 + i * 5, 353]]), "#5b4d58"));

// ---- what only a tour tells: the day before is over on this plate ----
// The two notes come in a tide down every street towards the south and west (¶9–14), and end at the bridge over the canal (¶18).
const RINGS = [54, 104, 164, 236, 322, 420];
const cry = () => group(RINGS.map((a, i) => { const c = [CRYING[0] + 6, CRYING[1] - 88], pts = times(20, (k) => { const q = (-172 + (k * 352) / 19) * (Math.PI / 180); return [c[0] + Math.cos(q) * a, c[1] + Math.sin(q) * a * 0.27 + a * 0.05]; }).filter(([x, y]) => x > 470 && y > 290 && y < 496 - Math.max(0, x - 1000) * 0.22 && x < 1112); return pts.length > 3 && P.pen(pts, 2.6 - i * 0.2, { tint: "#fff3b0", press: [0.5, 1, 0.5] }); }).filter(Boolean));
// On the Thursday a white terrace burns at Walham Green, cleanly clear of Putney Bridge's red weed and the Albert Hall.
function fire() {
  const at = [1114, 338], q = (x, y) => [at[0] + x, at[1] - y], smoke = S.plume([[at[0] - 4, at[1] - 16, 7], [at[0] - 8, at[1] - 42, 10], [at[0] - 6, at[1] - 74, 13], [at[0] + 6, at[1] - 104, 16], [at[0] + 28, at[1] - 128, 17], [at[0] + 58, at[1] - 144, 13]], { tones: ["#5b4a4c", "#85685a", "#c08a5f"], cuts: [0.42, 0.74], light: [-0.4, -0.7], cell: 2.4, off: 0.9, least: 50, seed: 5 });
  const flame = (x, y, h, w) => [q(x - w, y), q(x - w * 0.8, y + h * 0.4), q(x - w * 0.2, y + h * 0.62), q(x - w * 0.1, y + h), q(x + w * 0.5, y + h * 0.58), q(x + w * 0.9, y + h * 0.7), q(x + w, y)];
  return group(smoke, face([q(-18, 0), q(-18, 12), q(-9, 13), q(-2, 10), q(5, 13), q(12, 11), q(18, 12), q(18, 0)], "#fff0d2"), many([[-13, 9, 13, 3.6], [-5, 9, 20, 4.4], [3, 8, 24, 4.8], [11, 9, 16, 4]].map((a) => flame(...a)), "#e0642a"), many([[-13, 8, 8, 2.2], [-5, 8, 12, 2.6], [3, 7, 15, 2.8], [11, 8, 9.5, 2.4]].map((a) => flame(...a)), "#ffd46a"), many(times(5, (i) => [q(-15.5 + i * 6.8, 2.4), q(-15.5 + i * 6.8, 7.2), q(-12.8 + i * 6.8, 7.2), q(-12.8 + i * 6.8, 2.4)]), "#c84a24"));
}
// "Thence the joyful news had flashed all over the world": along the wire from the Post Office, out of the picture towards Paris.
const wire = () => { const pts = [[44, 338], [150, 331], [262, 322], [380, 309], [500, 298], [560, 292]], top = pts.map(([x, y], i) => [x, y - 15 + i * 1.6]); return group(many(pts.slice(1).map(([x, y], i) => [[x - 0.9, y], [x - 0.7, y - 16 + i * 1.7], [x + 0.7, y - 16 + i * 1.7], [x + 0.9, y]]), "#3a2f35"), P.pen(top, 1.9, { tint: "#ffef9e", press: [1, 0.7] }), many(times(5, (i) => [[19 + i * 5, 353], [19 + i * 5, 344], [21.4 + i * 5, 344], [21.4 + i * 5, 353]]), "#ffe88a")); };

// Thin lines from a word to what it names.
const pointers = () => group([[[978, 268], [979, 341]], [[1196, 268], [1162, 319]], [[1080, 492], [1102, 473]]].map((p) => P.pen(p, 1.1, { tint: "#2d2118", curved: false, press: [1, 1] })));

const PLACES = { "putney-hill": [1160, 306], "putney-bridge": [1160, 322], fulham: [1142, 329], "walham-green": [1124, 344], "south-kensington": [949, 345], "exhibition-road": [986, 348], "hyde-park": [905, 373], "marble-arch": [852, 384], "baker-street-top": [769, 430], "regents-park": [850, 540], "park-road": [1018, 458], "canal-bridge": [1108, 467], "st-johns-wood-road": [1200, 450], "harrow-road-shelter": [1278, 397], "st-edmunds-terrace": [1239, 572], "primrose-hill": [1082, 862], "albert-terrace": [60, 600], "langham-hotel": [502, 370], "albert-hall": [1062, 345], "imperial-institute": [1020, 330], "brompton-road": [888, 345], westminster: [458, 330], "st-pauls": [122, 234], "st-martins-le-grand": [58, 352], "crystal-palace": [506, 240] };
// These marks wait until one looks closer; the hill and the park are named by the large words.
const later = { minZoom: 5 }, never = { minZoom: 16 };
const SIDE = { "putney-hill": later, fulham: later, "south-kensington": later, "hyde-park": later, "imperial-institute": later, "albert-hall": later, "brompton-road": later, "st-johns-wood-road": later, "st-edmunds-terrace": later, "albert-terrace": later, "langham-hotel": later, westminster: later, "crystal-palace": later, "regents-park": never, "primrose-hill": never };
const TOURS = { "dl-the-voice/fulham-walk": "walham-green", "dl-the-voice/dead-london": "exhibition-road", "dl-the-voice/marble-arch": "marble-arch", "dl-the-voice/howling-giant": "baker-street-top", "dl-the-voice/handling-wreck": "park-road", "dl-the-voice/cry-stops": "canal-bridge", "dl-the-voice/cab-shelter": "harrow-road-shelter", "dl-the-voice/primrose-hill": "primrose-hill", "dl-the-voice/city-sunrise": "st-pauls", "dl-sunrise/primrose-hill": "primrose-hill", "dl-sunrise/telegraph": "st-martins-le-grand", "dl-sunrise/city-sunrise": "st-pauls" };
// The whole way in one line, and the piece of it between two places.
const WHOLE = [...V.WAY.south, ...V.WAY.park.slice(1), ...V.WAY.north.slice(1), ...V.WAY.back.slice(1), ...CLIMB.slice(1)];
const between = (a, b) => { const at = (p, from = 0) => { let best = from; for (let i = from; i < WHOLE.length; i++) if (Math.hypot(WHOLE[i][0] - p[0], WHOLE[i][1] - p[1]) < Math.hypot(WHOLE[best][0] - p[0], WHOLE[best][1] - p[1]) - 0.5) best = i; return best; }, i = at(PLACES[a]), j = at(PLACES[b], i); return [a, b, WHOLE.slice(i, j + 1).map((p) => p.map(Math.round))]; };
// Points beside the way only say how much of the picture a stop shows: the hood with its birds, the pit, and the standing narrator.
const HOOD = [250, 40], EDGE = [1240, 930];
const beyond = ([a, b, list]) => [a, b, [...list, EDGE, HOOD]];
const WAYS = [between("walham-green", "exhibition-road"), between("exhibition-road", "marble-arch"), between("marble-arch", "baker-street-top"), between("baker-street-top", "park-road"), between("park-road", "canal-bridge"), between("canal-bridge", "harrow-road-shelter"), beyond(between("harrow-road-shelter", "primrose-hill")),
  // From the hill it is only his eyes that go on; keep the hood and its birds cleanly inside the top of the sunrise view.
  ["primrose-hill", "st-pauls", [[580, 320], [320, 40]]], ["st-martins-le-grand", "primrose-hill", [HOOD, EDGE]]];
module.exports = { CRYING, SILENT, HIM, crying, silent, lower, walk, climb, seats, shreds, dogs, him, near, shadows, putney, omnibus, arch, wreck, hut, office, cry, fire, wire, pointers, PLACES, SIDE, TOURS, WAYS };
