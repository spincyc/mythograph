// What rises out of the settlers (Nightborn, Ch. 8, 10, 15, 16 and 21). It is all one stuff, smoke: gold at the foot, where
// the lamps light it from below, and gray and cold above. Each shape hangs by its threads on the people it comes from.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const N = require("./camp-night");
const { group, times, dice, place } = K;
const { f, flat, l } = N;
const { limb } = P;

const SMOKE = { night: "#1b1c33", deep: "#2c2d49", dark: "#40425f", mid: "#62647f", pale: "#8f90a8", light: "#c3c2cc", gold: "#b98247", ember: "#5f4548" };
const VIOLET = { deep: "#241046", dark: "#43207a", mid: "#7a3fce", light: "#c79bff" };
const ICE = { deep: "#2f5273", mid: "#6d9dbb", light: "#bfe0ec", white: "#f2fbff" };

// A line with the widths ws spread along it.
const band = (pts, ws, step = 15) => { const line = K.smooth(pts, step); return limb(line, line.map((_, i, all) => { const u = (i / (all.length - 1)) * (ws.length - 1), a = Math.min(ws.length - 2, Math.floor(u)); return ws[a] + (ws[a + 1] - ws[a]) * (u - a); })); };
const trail = (pts, ws, t) => f(band(pts, ws), t);
const many = (rings, t) => flat(P.joined(rings), t);
const strand = (pts, w, t, press = [0.5, 0.1]) => l(pts, w, t, press);

// The thin smoke round a thing, which one sees through, and long wisps that a wind draws off it.
const haze = (pts, ws, t = SMOKE.light) => P.glow(band(pts, [ws[0] * 0.3, ...ws, ws.at(-1) * 0.7, ws.at(-1) * 0.2], 26), t);
const wisps = (list, t) => group([1.9, 1].map((k) => list.map(([w, ...pts]) => P.glow(band(pts, [2, w * k * 1.2, w * k * 1.5, w * k, w * k * 0.4, 0.4], 24), t))));

// ---- violet serpents ----
// Bright and dark at once (Ch. 8). They come up out of the ground where Wayne died, and lean toward the lamps.
function serpents() {
  const all = [
    { p: [[504, 698], [486, 650], [450, 618], [408, 600], [370, 608], [348, 636]], w: 17 },
    { p: [[508, 698], [514, 648], [488, 590], [424, 548], [354, 506], [348, 440], [314, 386], [262, 372]], w: 25 },
    { p: [[512, 698], [534, 640], [536, 580], [494, 512], [426, 456], [414, 372], [454, 304], [436, 238], [378, 208]], w: 31 },
  ];
  return group(wisps([[11, [452, 470], [400, 440], [396, 380], [372, 330], [384, 280]], [10, [352, 430], [300, 440], [270, 410], [232, 420], [200, 396]], [11, [456, 330], [500, 290], [492, 240], [514, 200], [500, 160]]], VIOLET.mid), all.map(({ p, w }) => {
    const n = p.length, [a, b] = [p[n - 2], p[n - 1]], ws = [0.3, 0.72, 1, 1.04, 0.96, 0.8, 0.6, 0.5].map((v) => v * w), turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, k = w / 30;
    const line = K.smooth(p, 24), up = line.map(([x, y], i) => { const q = line[Math.min(line.length - 1, i + 1)], o = line[Math.max(0, i - 1)], d = K.dist(o, q) || 1; return [x + ((q[1] - o[1]) / d) * w * 0.3, y - ((q[0] - o[0]) / d) * w * 0.3]; });
    const skull = place(group(f([[-8, -8], [8, -13], [26, -9], [43, -1], [40, 5], [22, 9], [4, 11], [-8, 8]], VIOLET.dark), l([[-10, -7], [8, -11.6], [26, -7.6], [42, 0]], 3.4, VIOLET.light, [0.6, 0.3]), l([[14, 4], [38, 3.4]], 1.8, VIOLET.deep, [0.3, 0.8])), 0, 0, { scale: k * 1.12, turn });
    return group(haze(p, ws.map((v) => v * 2.9 + 6), VIOLET.mid), haze(p, ws.map((v) => v * 2.1 + 4), VIOLET.mid), trail(p, ws.map((v) => v * 1.36 + 2), VIOLET.deep), trail(p, ws, VIOLET.dark), l(up, w * 0.2, VIOLET.mid, [0.5, 0.6]), l(up, w * 0.085, VIOLET.light, [0.4, 0.7]), place(skull, ...b));
  }));
}

// ---- the beast ----
// The head of a rat, the body of a reptile, the legs of a spider and the tail of a snake (Ch. 15). Every one of those at the
// table has a thread in it.
const FED = [[584, 748], [614, 746], [652, 730], [690, 746], [720, 748]], STEM = [664, 706], MID = 712;
const mirror = (pts) => pts.map(([x, y]) => [2 * MID - x, y]);
function beast() {
  // hip, knee and foot of each leg on the left; those on the right are the same ones turned round
  const legs = [[[650, 300], [592, 164], [540, 216], [508, 356]], [[646, 344], [570, 238], [530, 300], [518, 440]], [[650, 392], [584, 312], [552, 366], [548, 480]], [[664, 436], [614, 388], [592, 426], [593, 482]]];
  const leg = (p, i) => { const line = K.smooth(p, 6), n = line.length - 1; return group(P.glow(limb(line, line.map((_, k) => 26 - (k / n) * 18)), SMOKE.mid), f(limb(line, line.map((_, k) => 17 * (1 - (k / n) ** 1.5 * 0.97))), i < 2 ? "#17182d" : "#0f1021"), l(line.map(([x, y]) => [x, y - 4]), 3, i < 2 ? SMOKE.mid : SMOKE.pale, [0.8, 0])); };
  const tail = [[748, 262], [806, 196], [822, 128], [784, 78], [724, 66], [682, 92]], line = K.smooth(tail, 12);
  const torso = [[680, 640], [682, 596], [668, 520], [644, 448], [630, 372], [638, 296], [670, 240], [712, 222], [754, 240], [786, 296], [794, 372], [780, 448], [756, 520], [724, 588]];
  const side = [[712, 222], [670, 240], [638, 296], [630, 372], [644, 448], [668, 520], [676, 540], [672, 440], [664, 372], [672, 300]];
  const ear = [[682, 300], [660, 302], [640, 290], [629, 270], [633, 250], [650, 240], [669, 246], [684, 264], [692, 284]], inner = [[674, 290], [657, 291], [645, 282], [639, 268], [644, 255], [656, 252], [668, 259], [677, 273]];
  const cheek = [[712, 276], [684, 280], [660, 306], [656, 338], [670, 372], [688, 412], [698, 446], [712, 452]], brow = [[712, 292], [690, 296], [664, 320], [660, 336], [690, 346], [702, 372], [712, 376]];
  return group(haze(tail, [40, 44, 40, 36, 28, 16]), trail(tail, [40, 33, 27, 22, 17, 10], SMOKE.dark), many(times(9, (i) => { const { at, dir } = P.along(line, 0.14 + i * 0.088), r = 10.6 - i * 0.6, o = [-dir[1] * 0.7, dir[0] * 0.7]; return [[at[0] - dir[0] * r, at[1] - dir[1] * r], [at[0] + o[0] * r, at[1] + o[1] * r], [at[0] + dir[0] * r, at[1] + dir[1] * r], [at[0] - o[0] * r, at[1] - o[1] * r]]; }), SMOKE.pale), f([[694, 82], [676, 86], [654, 126], [650, 150], [672, 122], [690, 102]], SMOKE.light),
    [0, 1].map((i) => [legs[i], mirror(legs[i])].map((p) => leg(p, i))), haze([[712, 600], [712, 500], [712, 400], [712, 300], [712, 214]], [50, 142, 196, 188, 96]), f(torso, SMOKE.dark), f(side, SMOKE.mid), f(mirror(side), SMOKE.deep),
    many(times(7, (i) => { const y = 494 + i * 15, w = 36 - i * 4, x = MID - i * 2.6; return [[x - w, y - 7], [x, y], [x + w, y - 7], [x, y + 5]]; }), SMOKE.mid), many(times(16, (i) => { const u = Math.floor(i / 2), k = i % 2 ? 1 : -1; return P.diamond(MID + k * (62 - (u > 4 ? (u - 4) * 6 : 0)), 344 + u * 19, 5, 8); }), SMOKE.pale),
    [2, 3].map((i) => [legs[i], mirror(legs[i])].map((p) => leg(p, i))),
    // The head of a rat, hung low over the table.
    f(ear, SMOKE.deep), f(mirror(ear), SMOKE.deep), f(inner, SMOKE.ember), f(mirror(inner), SMOKE.ember), f([...cheek, ...mirror(cheek).reverse()], "#7d7e98"), f(mirror(cheek), SMOKE.mid), f(brow, "#adacbd"), f(mirror(brow), "#7d7e98"),
    [1, 0].map((r) => { const e = [[660, 324], [674, 322], [694, 336], [704, 354], [693, 362], [676, 352]], g = [[672, 337], [683, 338], [697, 353], [686, 350]]; return group(f(r ? e : mirror(e), SMOKE.night), f(r ? g : mirror(g), "#f7e7b8")); }), f([[700, 440], [712, 434], [724, 440], [718, 450], [712, 454], [706, 450]], SMOKE.night), f([[692, 446], [712, 458], [732, 446], [724, 468], [712, 484], [700, 468]], SMOKE.night), f([[704, 453], [711.4, 455], [711, 478], [706, 475]], SMOKE.light), f([[712.6, 455], [720, 453], [718, 475], [713, 478]], SMOKE.pale),
    P.strokes([[[700, 430], [664, 424]], [[700, 434], [660, 440]], [[701, 438], [668, 456]], [[724, 430], [760, 424]], [[724, 434], [764, 440]], [[723, 438], [756, 456]]], 1.8, SMOKE.light), wisps([[20, [770, 246], [840, 226], [880, 166], [940, 156], [990, 100]], [15, [690, 226], [640, 190], [650, 140], [600, 104], [606, 50]], [15, [790, 400], [832, 426], [846, 470], [894, 470], [920, 430]]], SMOKE.pale));
}
// What everybody at the table gives to it goes up in threads, and over the roof the threads are one.
const threads = () => group(haze([STEM, [660, 650], [690, 600], [712, 540], [712, 480]], [16, 40, 60, 84, 110]), trail([STEM, [656, 654], [688, 604], [716, 560], [712, 500]], [13, 24, 34, 44, 70], SMOKE.deep), trail([STEM, [668, 656], [684, 606], [704, 560], [706, 520]], [7, 12, 16, 18, 22], SMOKE.dark), strand(K.smooth([STEM, [657, 654], [686, 604], [712, 556], [708, 500]], 12), 4.4, SMOKE.gold, [0.9, 0]), strand(K.smooth([STEM, [668, 652], [692, 606], [704, 566]], 12), 3, SMOKE.gold, [0.9, 0]));
const fed = () => many(FED.map(([x, y], i) => band([[x, y], [x + (i % 2 ? 7 : -7), y - 11], [(x + STEM[0]) / 2, y - 24], [STEM[0] + (i - 2) * 2, STEM[1] + 2]], [1.4, 5, 7, 5])), SMOKE.dark);

// ---- blood, warmth ----
// Nobody saw what came to Faren, so there is only a red thread over a tent that has been closed again (Ch. 21).
const thread = () => group(haze([[600, 640], [592, 616], [610, 590], [598, 566]], [8, 22, 24, 12], "#d2454a"), trail([[600, 640], [591, 616], [610, 590], [598, 568], [606, 550]], [3, 8, 9, 5, 0.5], "#8d1f2b"), strand(K.smooth([[600, 640], [592, 616], [609, 590], [598, 568]], 12), 2.6, "#e2585a", [0.9, 0.1]));
// A cold fire that gives no heat and flickers blue: she had dreamed of it for days (Ch. 7 and 16).
function cold(x = 872, y = 668) {
  const tongues = [[-30, 34, 98, -8], [0, 44, 164, 8], [30, 32, 112, 10], [-14, 24, 130, -14]];
  return group(haze([[x, y - 10], [x, y - 70], [x + 4, y - 130], [x + 8, y - 168]], [90, 112, 74, 30], ICE.mid), [[1, ICE.deep], [0.74, ICE.mid], [0.48, ICE.light], [0.24, ICE.white]].map(([k, t]) => tongues.map(([d, w, h, lean]) => f(P.flame(x + d * (0.5 + k * 0.5), y, w * k, h * k, lean * k), t))));
}

// ---- the boy ----
// He is as he was on the day he died, before it happened, whole and in his own clothes, and he wants to be held (Ch. 10).
const SMOKY = { skin: "#6a6b88", skinLit: "#9596ad", shirt: SMOKE.light, shade: "#9b9bb1", trousers: SMOKE.mid, dark: SMOKE.dark, hair: SMOKE.deep, line: SMOKE.night, lean: -5, nod: -7 };
function boy(x = 1050, y = 556, s = 2.8, tone = SMOKY) {
  const both = (pts) => [pts, pts.map(([a, b]) => [-a, b])], { skin, skinLit, shirt, shade, trousers, dark, hair, line, lean, hang } = tone;
  const arm = (d) => group(f(limb([[11 * d, -67], [22 * d, -55], [37 * d, -47]], [8, 6, 4]), skin), place(f([[-2, -2.2], [3, -5.8], [4.6, -5], [3.6, -2.2], [9.4, -3.4], [9.8, -1.8], [5, -0.6], [9.2, 0.6], [8.6, 2], [4.2, 1.4], [6.4, 3.8], [5.2, 4.8], [0.6, 2.4], [-2, 2]].map(([a, b]) => [a * d, b]), skin), 38.6 * d, -46.6, { turn: 24 * d }), f(limb([[8 * d, -68.6], [15 * d, -62.6], [19 * d, -58]], [9.6, 10.4, 10.4]), d > 0 ? shirt : shade), l([[21.6 * d, -57.4], [28 * d, -53.6], [36 * d, -49]], 1.5, skinLit, [0.5, 0.4]));
  const legOf = (d) => group(f(limb([[5 * d, -30], [5.6 * d, -17], [6 * d, -4]], [7, 6, 4.4]), skin), f([[2.6 * d, -5], [8.6 * d, -5], [11.6 * d, -1.4], [11.4 * d, 0.6], [2.4 * d, 0.6]], dark));
  const body = group(legOf(-1), legOf(1), f([[-9.6, -44], [9.6, -44], [11, -34], [11.2, -23], [2, -23], [0, -33], [-2, -23], [-11.2, -23], [-11, -34]], trousers), f([[-11.2, -23], [-2, -23], [0, -33], [-3, -40], [-9.6, -42], [-11, -34]], dark), hang ? place(place(arm(-1), 10, 67), -10, -67, { turn: hang }) : arm(-1), arm(1),
    f([[-4, -73], [4, -73], [11.6, -70], [12, -62], [9.8, -53], [10.6, -40.4], [0, -39.4], [-10.6, -40.4], [-9.8, -53], [-12, -62], [-11.6, -70]], shirt), f([[-4, -73], [-11.6, -70], [-12, -62], [-9.8, -53], [-10.6, -40.4], [-3, -39.8], [-5.4, -54], [-4.6, -66]], shade), l([[-4.4, -72.4], [0, -69.6], [4.4, -72.4]], 1.6, dark, [1, 1]),
    place(group(f([[-2.8, 9], [-3, 13.4], [0, 15.6], [3, 13.4], [2.8, 9]], skin), f([[-9.6, -1], [-9, -7], [-5, -11.4], [0, -12.6], [5, -11.4], [9, -7], [9.6, -1], [8, 5], [4, 9.8], [0, 11.4], [-4, 9.8], [-8, 5]], skin), f([[0, -12], [5, -11.4], [9, -7], [9.6, -1], [8, 5], [4, 9.8], [0.6, 11], [3.6, 5], [4.6, -2]], skinLit), both([[9, -2.6], [11.4, -3], [11, 1.4], [8.8, 2.4]]).map((p) => f(p, skin)),
      f([[-9.8, -2], [-10.8, -8.6], [-7, -13.8], [0, -15.8], [7, -13.8], [10.8, -8.6], [9.8, -2], [7.8, -6.4], [3, -8.4], [-3, -8.4], [-7.8, -6.4]], hair), both([[2.4, 0], [3.4, -1.3], [4.8, -1.2], [5.8, 0.2], [4.6, 1.2], [3.2, 1.1]]).map((p) => f(p, line)), l(tone.smile || [[-2.4, 6], [0, 6.5], [2.4, 6]], 1, line, [0.4, 0.4]), both([[1.6, -4.2], [4.2, -4], [6.6, -2.6], [4, -3]]).map((p) => f(p, line)), l([[-0.8, 3], [0.8, 3]], 0.8, dark, [0.8, 0.8])), 0, -85, { turn: tone.nod }));
  return place(body, x, y, { scale: s, turn: lean });
}
// Before the gate the father alone sees him, in the first row, holding out a hand (Ch. 22). He is light and nothing more.
const PALE = { skin: "#c3d2ea", skinLit: "#e6eefa", shirt: "#f7faff", shade: "#d5e1f3", trousers: "#a9bbda", dark: "#8fa3c8", hair: "#8fa3c8", line: "#3f5078", lean: 0, nod: 4, hang: -34, smile: [[-3, 4.6], [-1.4, 6.4], [1.4, 6.4], [3, 4.6]] };
const julian = (x = 1010, y = 816) => group([[34, 44], [24, 35]].map(([a, b]) => P.glow(P.ellipse(x, y - 30, a, b, 20), "#dfe9fb")), boy(x, y, 0.6, PALE));

// The smoke that he is made of comes up out of the pod, and about the feet he is still smoke.
const EDGE = [[0, -109], [12, -106], [19, -96], [18, -82], [24, -72], [36, -59], [49, -52], [54, -45], [48, -39], [37, -41], [24, -49], [19, -36], [21, -14], [17, 4]], HALO = K.smooth([...EDGE, ...EDGE.slice(1).reverse().map(([x, y]) => [-x, y])], 3);
function boySmoke() {
  const up = [[994, 666], [980, 634], [1012, 606], [1050, 576], [1052, 530]];
  return group([0.99, 1.09].map((k) => P.glow(HALO.map(([a, b]) => [1046 + a * 2.8 * k, 412 + (b + 52) * 2.8 * (1 + (k - 1) * 0.7)]), SMOKE.pale)), haze(up, [14, 48, 84, 120, 100]), wisps([[22, [1086, 560], [1130, 520], [1118, 460], [1160, 420], [1150, 370]], [16, [1016, 560], [968, 536], [962, 490], [934, 470], [940, 430]], [16, [1086, 330], [1120, 300], [1112, 250], [1146, 220], [1140, 176]]], SMOKE.pale), trail(up, [8, 26, 44, 70, 50], SMOKE.deep), trail([[994, 666], [1000, 632], [1036, 604], [1076, 570], [1088, 524]], [3, 12, 22, 26, 1], SMOKE.dark), strand(K.smooth([[994, 666], [982, 634], [1012, 606], [1042, 580]], 12), 4.4, SMOKE.gold, [0.9, 0]), strand(K.smooth([[994, 666], [997, 634], [1030, 604]], 12), 3, SMOKE.gold, [0.9, 0]));
}
const boyVeil = () => group(f(band([[996, 552], [1020, 566], [1050, 556], [1084, 566], [1110, 540]], [1, 22, 30, 20, 1]), SMOKE.dark), f(band([[1010, 566], [1036, 574], [1064, 566], [1090, 568]], [1, 13, 13, 1]), SMOKE.mid));

module.exports = { serpents, beast, threads, fed, thread, cold, boy, boySmoke, boyVeil, julian, SMOKE, VIOLET, ICE };
