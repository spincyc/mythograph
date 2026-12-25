// The ship, the sea and the weather of Loose Ends, and who sits on her deck.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { times, dice, group, place, box } = K;
const { facet, pen, strokes, joined, shadow, limb } = P;
const { INK, mix } = require("./ledger-ropes");
const { person, RED: STOLE } = require("./cast");

// Where Father Chris sits.
const HIM = [350, 922];
const HORIZON = 420, CAP = 612, FACE = 30, DECK = 886, SUN = 410;
// One pin for the preface and for every chapter.
const pinX = (n) => 58 + n * 37;
// The rail has the sheer of a ship: it rises toward bow and stern.
const sheer = (x) => -11 * ((x - 720) / 700) ** 2;
const rail = (y, x0 = 0, x1 = 1400, n = 14) => times(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, y + sheer(x)]; });
const band = (y0, y1, tint) => facet([...rail(y0), ...rail(y1).reverse()], tint);

const SKY = ["#dce6e0", "#e4e8dc", "#ece8d6", "#f3e9ce", "#f9e9c4", "#fce7b8"];
const SEA = ["#3d8088", "#17768c", "#11687f", "#0e5d74", "#0b5267"], FOAM = "#d5e6da";
const WOOD = "#725039", DARK = "#33221a", CREAM = "#f3e6c4";

// ── Air and water ──
// A cloud that the wind has torn: flat below, and drawn out to the right.
function cloud(x, y, l, h, tint, seed) {
  const rnd = dice(seed), n = 7, top = times(n, (i) => { const t = (i + 0.5) / n; return [x + l * t, y - h * Math.sin(Math.PI * t ** 0.7) * rnd(0.72, 1.1)]; });
  return facet([[x, y], ...top, [x + l * 1.12, y - h * 0.12], [x + l * 0.9, y + h * 0.1], [x + l * 0.62, y + h * 0.02], [x + l * 0.4, y + h * 0.16], [x + l * 0.16, y + h * 0.05]], tint);
}
// open: whether a stroke keeps clear of the words. One that crossed them would strike them out.
function weather(open) {
  const rnd = dice(41);
  return [
    S.atmosphere(SKY, { box: [0, 0, 1400, HORIZON + 8], seed: 19, drift: 12 }),
    S.pool(SUN, HORIZON - 14, 110, "#fff3c4", { rings: 3 }), times(4, (i) => P.glow(P.circle(SUN, HORIZON - 14, 25 - i * 0.4, 18), "#fffbe8")),
    cloud(560, 118, 330, 34, "#eef0e4", 3), cloud(1010, 92, 420, 40, "#cbd6d1", 5), cloud(1120, 170, 330, 34, "#e3e9e2", 8), cloud(470, 214, 250, 24, "#f8f2e0", 11), cloud(880, 262, 210, 20, "#f7f1de", 14), cloud(1090, 300, 330, 26, "#eceddf", 17), cloud(130, 66, 260, 26, "#eceee3", 21), cloud(640, 372, 210, 15, "#fff5d8", 23),
    [[668, 136, 9], [702, 118, 7], [742, 146, 6]].map(([x, y, w]) => [pen([[x - w, y - w * 0.3], [x - w * 0.45, y - w * 0.62], [x, y]], 1.7, { tint: "#5d5a4e", press: [0.1, 0.8] }), pen([[x, y], [x + w * 0.5, y - w * 0.7], [x + w * 1.1, y - w * 0.5]], 1.7, { tint: "#5d5a4e", press: [0.8, 0.1] })]),
    S.atmosphere(SEA, { box: [0, HORIZON, 1400, 210], seed: 8, drift: 4 }),
    // Nearly to the horizon the water lies in shade, dark enough for light words in every style.
    times(2, (i) => shadow([[0, 427 + i * 5], [180, 425 + i * 3], [420, 427 + i * 5], [700, 425 + i * 3], [980, 427 + i * 5], [1220, 425 + i * 3], [1400, 427 + i * 5], [1400, 630], [0, 630]])),
    // The low sun lies on the water below it.
    strokes(times(26, (i) => { const y = HORIZON + 5 + i * 6.4, l = 10 + i * 0.5 + rnd(-5, 7), x = SUN + rnd(-3, 3); return [[x - l, y], [x + l, y + rnd(-0.6, 0.6)]]; }), 2, "#f4dc9b"),
    strokes(times(86, () => { const t = rnd(0, 1), y = HORIZON + 8 + t * 168, x = rnd(16, 1360), l = 9 + t * 26; return [[x, y], [x + l, y + rnd(-0.8, 0.8)]]; }).filter(open), 1.5, "#7fb0b0"),
    strokes(times(22, () => { const t = rnd(0.3, 1), y = HORIZON + 8 + t * 160, x = rnd(330, 1350), l = 14 + t * 22; return [[x, y], [x + l, y + rnd(-1, 1)]]; }).filter(open), 2.3, FOAM),
  ];
}

// What stands on the horizon, pale with distance, below the chapters that tell of it.
function horizon() {
  const y = HORIZON + 2, haze = "#b3b48f", far = "#c6c19a", tower = (x, w, h) => box(x, y - h, w, h);
  return [
    // The coast near Havana, and the monastery with its bell and its gate.
    facet([[70, y], [96, y - 9], [150, y - 17], [230, y - 12], [300, y - 15], [352, y - 7], [392, y]], far),
    facet(joined([tower(150, 13, 42), [[148, y - 42], [156.5, y - 53], [165, y - 42]], tower(163, 44, 22), [[161, y - 22], [167, y - 28], [203, y - 28], [209, y - 22]], tower(207, 26, 14)]), haze, false), pen([[156.5, y - 53], [156.5, y - 62]], 1.4, { tint: haze, press: [1, 1] }), pen([[153.4, y - 58.6], [159.6, y - 58.6]], 1.3, { tint: haze, press: [1, 1] }),
    facet(joined([K.arch(154, y - 37, 5, 8).structures[0].points, K.arch(215, y - 11, 8, 11).structures[0].points]), "#f9e8bb", false),
    // The hills of Hispaniola with the cave in them.
    facet([[452, y], [486, y - 12], [530, y - 20], [566, y - 17], [604, y - 27], [650, y - 19], [700, y - 13], [748, y]], far), facet([[508, y], [560, y - 9], [600, y - 15], [640, y - 8], [690, y]], haze), facet([[590, y], [591, y - 6], [596, y - 9], [602, y - 6], [603, y]], "#6e7a63"),
    facet([[1130, y], [1186, y - 11], [1230, y - 8], [1290, y - 19], [1344, y - 14], [1400, y - 22], [1400, y]], "#b7bfa9"),
    burning(845, y + 9),
  ];
}
// The white ship burns, a long way off.
function burning(x, y) {
  const mast = (dx, h) => pen([[x + dx, y - 6], [x + dx, y - h]], 1.5, { tint: DARK, press: [1, 0.7] }), smoke = (k, tint) => facet([[x + 2, y - 12], [x - 2, y - 25], [x + 1, y - 40], [x + 9, y - 52], [x + 22, y - 62], [x + 16, y - 50], [x + 12, y - 38], [x + 11.6, y - 25], [x + 8, y - 12]], tint);
  return [S.pool(x, y - 14, 27, "#ffcf73", { rings: 3 }), smoke(0, "#a5a08c"), mast(-9, 35), mast(5, 38), facet(P.flame(x - 9, y - 5, 13, 24, 4), "#e88a2d"), facet(P.flame(x + 5, y - 5, 15, 30, 6), "#e88a2d"), facet(P.flame(x - 8, y - 5, 7, 13, 2), "#ffdf8a"), facet(P.flame(x + 6, y - 5, 8, 17, 3), "#ffdf8a"),
    facet([[x - 22, y - 8], [x - 18, y + 1], [x + 14, y + 1.4], [x + 23, y - 7], [x + 14, y - 5], [x - 14, y - 5]], CREAM), strokes([[[x - 20, y - 3], [x + 18, y - 3]]], 1.2, "#8c7a5c"), strokes(times(5, (i) => [[x - 13 + i * 2, y + 4 + i * 3], [x + 14 - i * 2, y + 4 + i * 3]]), 1.6, "#f1b45c")];
}

// ── The ship ──
// first: the pins at which a riddle begins, apart from the others.
function pins(n, first) {
  const at = (keep) => times(n, (i) => i).filter(keep).map((i) => [pinX(i), CAP + sheer(pinX(i))]), begun = at((i) => first.includes(i)), other = at((i) => !first.includes(i));
  const handle = (x, y) => [[-3.4, 2], [-3.6, -8], [-5, -20], [-5.4, -30], [-3.4, -38], [0, -40], [3.4, -38], [5.4, -30], [5, -20], [3.6, -8], [3.4, 2]].map(([a, b]) => [x + a, y + b]), shaft = (x, y) => [[-3.4, 0], [-3, 26], [0, 30], [3, 26], [3.4, 0]].map(([a, b]) => [x + a, y + b]);
  const wider = (ring, x, k) => ring.map(([a, b]) => [a + (a - x) * k, b]);
  const handles = (all) => group(facet(joined(all.map(([x, y]) => wider(handle(x, y - 1), x, 0.32))), INK, false), facet(joined(all.map(([x, y]) => handle(x, y))), "#8a5432", false), facet(joined(all.map(([x, y]) => [[x - 3.6, y - 18], [x - 4, y - 30], [x - 1.8, y - 36], [x - 1.4, y - 18]])), "#d69c62", false));
  const shafts = (all) => group(facet(joined(all.map(([x, y]) => wider(shaft(x, y + FACE + 1), x, 0.4))), INK, false), facet(joined(all.map(([x, y]) => shaft(x, y + FACE))), "#8a5432", false));
  return { handles: handles(other), firstHandles: handles(begun), shafts: shafts(other), firstShafts: shafts(begun) };
}
// A seam between two planks, broken off where words stand on it.
function seams(y, open) {
  const free = times(351, (i) => i * 4).filter((x) => open([[x, y + sheer(x)], [x + 4, y + sheer(x) + 2.2]])), runs = [];
  for (const x of free) if (runs.length && x - runs.at(-1)[1] <= 4) runs.at(-1)[1] = x; else runs.push([x, x]);
  return runs.filter(([a, b]) => b > a).map(([a, b]) => { const r = rail(y, a, b, Math.ceil((b - a) / 100)); return [...r, ...r.map(([x, v]) => [x, v + 2.2]).reverse()]; });
}
// The inner side of the ship: planks, and the timbers that stand before them.
function bulwark(open) {
  const rnd = dice(77), rows = 7, top = CAP + FACE - 6, tall = (DECK + 6 - top) / rows, edge = (i) => top + i * tall, tones = [0.1, 0, 0.16, 0.05, 0.2, 0.08, 0.24];
  const timbers = times(10, (i) => pinX(i * 4 - 0.5));
  return [
    times(rows, (i) => band(edge(i), edge(i + 1) + 1, mix(WOOD, DARK, tones[i] + i * 0.03))),
    facet(joined(times(rows, (i) => seams(edge(i), open)).flat()), "#2a1a13", false),
    strokes(times(120, () => { const i = Math.floor(rnd(0, rows)), x = rnd(10, 1340), y = edge(i) + rnd(7, tall - 5) + sheer(x), l = rnd(16, 70); return [[x, y], [x + l, y + sheer(x + l) - sheer(x)]]; }).filter(open), 1.1, "#4a3022"),
    strokes(times(18, (i) => { const k = i % rows, x = 40 + ((i * 317) % 1320), y = edge(k) + sheer(x); return [[x, y + 2], [x, y + tall]]; }).filter(open), 2.2, "#2a1a13"),
    timbers.map((x, i) => { const w = 23 + ((i * 7) % 5), y0 = top + sheer(x), swell = 3 + ((i * 5) % 4), foot = [[x + w / 2 + swell, DECK - 26 - ((i * 11) % 14)], [x + w / 2 + swell + 2, DECK + 3], [x - w / 2 - swell, DECK + 3], [x - w / 2 - swell + 1, DECK - 22 - ((i * 17) % 12)]]; return [shadow([[x + w / 2, y0], [x + w / 2 + 11, y0], [x + w / 2 + 13, DECK], [x + w / 2, DECK]], false), facet([[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, DECK - 70], ...foot, [x - w / 2, DECK - 64]], "#7d583e", false), facet(box(x - w / 2, y0, 5, DECK - y0 + 3), "#a07650", false), facet(box(x + w / 2 - 6, y0, 6, DECK - y0 + 3), "#573a29", false), facet(joined(times(4, (k) => P.circle(x - 1 + (k % 2 ? 4 : -4), y0 + 34 + k * 60, 2.2, 7))), "#33221a", false)]; }),
    // The sun stands behind this side of the ship: all of it lies in shade, and most of all below the rail.
    shadow([...rail(top), ...rail(top + 26).reverse()]), times(2, () => shadow([...rail(top), [1400, DECK - 8], [0, DECK - 8]], false)), deck(),
    // The light of the lamp by which he writes.
    S.pool(HIM[0] - 4, HIM[1] - 62, 104, "#ffd98a", { rings: 4 }),
  ];
}
function deck() {
  const rnd = dice(9), far = [700, 420], foot = 960, plank = (x) => [x, far[0] + ((x - far[0]) * (foot - far[1])) / (DECK - far[1])], seams = times(34, (i) => -30 + i * 44);
  return [
    facet([[0, DECK - 8], [1400, DECK - 8], [1400, foot], [0, foot]], "#a07d58", false),
    facet(joined(seams.filter((_, i) => i % 3 === 0).map((x) => { const [a, b] = plank(x), [c, d] = plank(x + 44); return [[a, DECK], [c, DECK], [d, foot], [b, foot]]; })), "#ab8861", false), facet(joined(seams.filter((_, i) => i % 5 === 1).map((x) => { const [a, b] = plank(x), [c, d] = plank(x + 44); return [[a, DECK], [c, DECK], [d, foot], [b, foot]]; })), "#94714e", false),
    strokes(seams.map((x) => { const [a, b] = plank(x); return [[a, DECK - 2], [a + (b - a) * 1.6, DECK + (foot - DECK) * 1.6]]; }), 2.4, "#5a4029"),
    strokes(times(40, () => { const x = rnd(20, 1370), y = rnd(DECK + 12, 940), s = (x - far[0]) / (y - far[1]); return [[x, y], [x + s * 16, y + 16]]; }), 1, "#7a5b3e"),
    // The waterway where deck and side meet.
    facet([[0, DECK - 10], [1400, DECK - 10], [1400, DECK + 12], [0, DECK + 12]], "#6f4d35", false), pen([[0, DECK - 10], [1400, DECK - 10]], 2, { tint: "#b48a5d", press: [1, 1] }), pen([[0, DECK + 12], [1400, DECK + 12]], 2.4, { tint: "#3b271b", press: [1, 1] }), shadow([[0, DECK - 9], [1400, DECK - 9], [1400, DECK + 22], [0, DECK + 22]], false), shadow([[0, DECK - 9], [1400, DECK - 9], [1400, DECK + 11], [0, DECK + 11]], false),
  ];
}
// Cream paint on the rail, worn to the wood where ropes and hands have rubbed it.
function cap() {
  const rnd = dice(52), worn = (y, h, n) => joined(times(n, () => { const x = rnd(20, 1370), l = rnd(5, 24), v = y + sheer(x); return [[x, v], [x + l * 0.4, v - h * rnd(0.4, 1)], [x + l, v - h * 0.2], [x + l * 0.7, v + 0.6]]; }));
  return [
    band(CAP - 8, CAP + 2, "#fbf2da"), band(CAP, CAP + FACE, "#e6d6ae"), band(CAP + FACE - 5, CAP + FACE, "#c9b586"),
    facet(worn(CAP + 1, 6, 34), "#a98256", false), facet(worn(CAP + FACE - 1, 4, 46), "#8f6a45", false), strokes(times(44, () => { const x = rnd(10, 1350), y = CAP + rnd(6, FACE - 6) + sheer(x), l = rnd(12, 46); return [[x, y], [x + l, y + sheer(x + l) - sheer(x)]]; }), 0.9, "#cbb88a"),
    pen(rail(CAP + 1), 1.2, { tint: "#a8946a", press: [1, 1], curved: false }), pen(rail(CAP + FACE), 2.6, { tint: INK, press: [1, 1], curved: false }), pen(rail(CAP - 8), 1.8, { tint: INK, press: [1, 1], curved: false }),
  ];
}

// ── On deck ──
const f = (pts, tint) => facet(pts, tint), l = (pts, w = 0.8, tint = "#1c1512", press) => pen(pts, w, { tint, press });
// Father Chris in his own time, on a folding chair under a reading lamp. He writes with a
// ballpoint that advertises a funeral parlor (ch. 14), and is not patient with it.
const TUBE = "#b9c2c0", TUBE_DIM = "#6f7a7a", SEAT = "#5f7f76", SEAT_LIT = "#86a59a";
const tube = (pts, w = 3) => [f(limb(pts, w + 1.8), INK), f(limb(pts, w), TUBE), l(pts.map(([x, y]) => [x + w * 0.22, y + w * 0.2]), w * 0.4, TUBE_DIM)];
function chair(x, y, seat) {
  const at = (pts) => pts.map(([a, b]) => [x + a, y + b]), back = -30;
  return [
    tube(at([[24, 0], [back + 5, -seat - 8], [back - 5, -seat - 62]])), tube(at([[-34, 0], [20, -seat + 1]])),
    f(at([[-27, -seat - 6], [28, -seat - 4], [30, -seat + 1], [-26, -seat + 1]]), INK), f(at([[-25.6, -seat - 4.8], [27.4, -seat - 2.8], [28, -seat - 0.4], [-25, -seat - 0.4]]), SEAT_LIT),
    f(at([[back - 8.4, -seat - 60], [back - 1.4, -seat - 62], [back + 5.4, -seat - 36], [back - 1, -seat - 33]]), INK), f(at([[back - 6.6, -seat - 58.6], [back - 2.6, -seat - 59.8], [back + 3.6, -seat - 37.4], [back - 0.2, -seat - 35.4]]), SEAT),
  ];
}
function lamp(x, y) {
  const at = (pts) => pts.map(([a, b]) => [x + a, y + b]);
  return [
    f(at([[-17, 0], [-13, -5], [13, -5], [17, 0], [0, 2.6]]), INK), tube(at([[0, -4], [0, -112], [4, -130], [15, -137], [26, -131]]), 2.6),
    f(at([[21, -137], [32, -133], [45, -111], [9, -121]]), INK), f(at([[22.4, -134.6], [30.8, -131.4], [41.4, -113.2], [12.2, -121.6]]), SEAT), f(at([[12.6, -121.4], [41.4, -113.2], [35, -110.6], [20.6, -114.6]]), "#ffe9ae"),
  ];
}
// What he holds: the pad on his knee and the pen, drawn about his hand.
function writing() {
  return group(
    f([[-10.4, 5.4], [13.4, -3], [15.4, 1.4], [-8.4, 9.6]], INK), f([[-9.4, 5.4], [13, -2], [14.4, 0.8], [-8, 8.6]], "#fffaf0"), strokes([[[-6, 5.4], [1, 3]], [[-5.2, 7], [2.4, 4.4]]], 0.6, "#5d6b78"),
    // White, with a black clip.
    l([[4.2, 1.2], [-1.4, -7.1]], 1.9, INK, [0.6, 1]), l([[3.5, 0.2], [-1.1, -6.6]], 1, "#fdfaf2", [0.9, 1]), l([[-1.7, -6.2], [-0.2, -4]], 0.5, INK, [1, 1]),
  );
}
// He writes in his suit and collar. The stole of the cast is for hearing confessions, and red is
// kept here for what is loose.
const unvested = (part) => ({ ...part, structures: part.structures.filter((s) => s.tint !== STOLE && s.tint !== "#f3c98a") });
function priest(x, y) {
  const scale = 1.5, seat = 45;
  return [
    shadow(P.ellipse(x + 2, y + 2, 74, 8, 14)), lamp(x - 62, y - 6), chair(x, y, seat),
    // The pages that he has already filled.
    [0, 1, 2, 3].map((i) => { const dx = x + 74 + [0, 3, -2, 5][i], dy = y + 5 - i * 3, turn = [0, 1, -1, 3][i], page = (k) => [[dx - 2 - k, dy + k * 0.6], [dx + 31, dy + 1 + k - turn], [dx + 44 + k, dy - 7 - k * 0.6 - turn], [dx + 12, dy - 8 - k]]; return [facet(page(1.3), INK, false), facet(page(0), "#fffaf0", false)]; }),
    unvested(person("chris", { state: "priest", pose: "sit", x, y, scale, seat, tilt: 19, to: [x + 31, y - 73], hold: writing() })),
  ];
}
// The hen that nobody has paid for yet.
function hen() {
  const body = "#c98a4b", dark = "#7d4a26", light = "#ecc387";
  return group(
    strokes([[[-1, -9], [-2, 0]], [[4, -9], [5, 0]], [[-2, 0], [3, 0.4]], [[5, 0], [10, 0.4]]], 1.5, "#d9a441"),
    f([[-16, -22], [-22, -33], [-17, -34], [-13, -30], [-14, -36], [-8, -30], [-4, -24], [-6, -16]], dark),
    f([[-15, -20], [-8, -26], [2, -25], [9, -30], [11.6, -37], [16, -39.4], [20, -36.6], [20, -32], [17.4, -24], [14, -14], [5, -7.4], [-5, -8], [-13, -13]], body), f([[-10, -20], [-1, -22], [6, -18], [1, -12], [-7, -12.6]], dark), l([[-8, -17], [0, -18.4], [4, -16.6]], 0.9, light), l([[-6, -14.6], [0, -15.4]], 0.9, light), f([[12.6, -28], [17.6, -26], [13.6, -15], [8, -11], [11, -20]], light),
    f([[13, -38.4], [12.6, -42.6], [15, -40.6], [16.4, -43.6], [18, -40.6], [20.6, -41.6], [19.6, -37.4]], "#8e3b2a"), f([[20, -36.6], [24.6, -34.6], [20, -33.6]], "#e6b34d"), f([[18.6, -33], [20.6, -32.6], [19.6, -28.6], [17.6, -30.4]], "#8e3b2a"), f(P.circle(17.4, -36, 1.1, 7), "#1c1512"),
  );
}
// A rope coiled down flat on the planks.
function coil(x, y, r) {
  return [shadow(P.ellipse(x + 7, y + 5, r * 1.12, r * 0.36, 14)), times(4, (i) => { const k = r * (1 - i * 0.05), v = y - i * 6; return [facet(P.ellipse(x, v, k + 1.4, k * 0.3 + 1.4, 18), INK), facet(P.ellipse(x, v, k, k * 0.3, 18), i % 2 ? "#c39a62" : "#b48a54")]; }), facet(P.ellipse(x, y - 19, r * 0.5, r * 0.14, 14), "#4a3022"), strokes(times(13, (i) => { const a = 15 + i * 12.5, q = P.polar(0, 0, 1, a); return [[x + q[0] * r * 0.97, y - 12 + q[1] * r * 0.29], [x + q[0] * r * 0.93 + 3, y + 3 + q[1] * r * 0.29]]; }), 1.3, "#7a5431")];
}
function company() {
  const y = 922;
  return [
    priest(...HIM),
    shadow(P.ellipse(812, y + 11, 27, 4.4, 12)), place(hen(), 810, y + 10, { scale: 1.15 }), coil(1292, y + 5, 42),
  ];
}

module.exports = { HORIZON, CAP, FACE, pinX, sheer, weather, horizon, bulwark, cap, pins, company };
