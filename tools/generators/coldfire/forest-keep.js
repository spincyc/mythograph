// The keep of "Under the Roof of the Forest": black volcanic glass that has broken through the lid like a spear
// (Black Sun Rising, Ch. 25; Crown of Shadows, Ch. 3), cut open from the instrument on its roof to the slab in its cellar.
// The books do not say how most of the rooms lie to one another, and no line here says it either.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const W = require("./forest-wood");
const { hollow } = require("./bond-hill");
const { f, flat, l, many, whole, mix, group, times, dice, glow, strokes } = W;

const GLASS = { black: "#04060a", plane: "#1a2436", edge: "#5f82a8", moon: "#a9c8e4" };
const LAMP = { white: "#ffe9b8", gold: "#e59a3c", red: "#8e3a2a", dark: "#3b1d1c" };
const X = 706, ROOF = 112;

// Prima stands behind the highest tower like a crown of light.
function crescent() {
  const [x, y, r] = [X, 92, 74], ring = (k, d, n = 24) => times(n + 1, (i) => { const a = -0.62 + ((Math.PI + 1.24) * i) / n; return [x + Math.cos(a) * r * k, y + d + Math.sin(a) * r * k]; });
  return group(S.pool(x, y, 176, "#8fb4de", { rings: 4 }), f(P.circle(x, y, r - 2, 24), "#2a456f"), flat([...ring(1, 0), ...ring(0.93, -12).reverse()], "#f2f8fd"));
}

// Finials like tongues of black fire.
const tongue = (x, y, h, w = h * 0.3) => [[x - w * 0.5, y], [x - w * 0.62, y - h * 0.26], [x - w * 0.16, y - h * 0.6], [x + w * 0.1, y - h], [x + w * 0.24, y - h * 0.56], [x + w * 0.6, y - h * 0.24], [x + w * 0.5, y]];
const lancet = (x, y, w, h) => [[x - w / 2, y], [x - w / 2, y - h * 0.7], [x, y - h], [x + w / 2, y - h * 0.7], [x + w / 2, y]];
// A tower of glass from y0 down to y1, w wide, with a pointed roof h high. Where the title crosses it, its shaft stays black.
function tower(x, y0, y1, w, h, wing = 0, shaft = true) {
  const a = w / 2;
  return group(flat([[x - a, y1], [x - a, y0], [x - a * 1.25, y0 - 5], [x - a * 1.25, y0 - 12], [x - a * 0.86, y0 - 14], [x, y0 - h], [x + a * 0.86, y0 - 14], [x + a * 1.25, y0 - 12], [x + a * 1.25, y0 - 5], [x + a, y0], [x + a, y1]], GLASS.black),
    shaft && f([[x - a, y0], [x - a * 0.5, y0], [x - a * 0.7, Math.min(y1, 340)], [x - a, Math.min(y1, 352)]], GLASS.plane), flat([[x - a * 0.86, y0 - 14], [x, y0 - h], [x - a * 0.3, y0 - 14]], GLASS.edge), shaft && flat([[x - a, y0], [x - a * 0.8, y0], [x - a * 0.9, 330], [x - a, 350]], GLASS.moon),
    many([tongue(x - a * 1.18, y0 - 11, 20), tongue(x + a * 1.18, y0 - 11, 20)], GLASS.black), wing && many([[[x + a * wing, y0 + 64], [x + a * wing * 2.6, y0 + 96], [x + a * wing * 2.9, y0 + 150], [x + a * wing * 2.3, y0 + 116], [x + a * wing, y0 + 96]]], GLASS.black));
}
// The walls above the ground. Moonlight runs down their left edges like quicksilver.
function towers() {
  const spear = [[X - 31, 412], [X - 27, 230], [X - 24, 140], [X - 40, 126], [X - 42, 104], [X + 42, 104], [X + 40, 126], [X + 24, 140], [X + 27, 230], [X + 31, 412]];
  return group(tower(616, 268, 412, 34, 78, -1, false), tower(796, 254, 412, 36, 88, 1), tower(661, 214, 412, 27, 78), tower(753, 198, 412, 27, 82),
    flat(spear, GLASS.black), f([[X - 27, 230], [X - 24, 142], [X - 10, 142], [X - 12, 320], [X - 30, 320]], GLASS.plane), flat([[X - 24, 142], [X - 19, 142], [X - 23, 290], [X - 29, 300]], GLASS.moon), f([[X + 4, 142], [X + 12, 142], [X + 13, 260], [X + 5, 330]], GLASS.plane),
    many([...[-39, 39].map((d) => tongue(X + d, 106, 60, 13)), ...times(8, (i) => K.box(X - 34 + i * 9.4, 98, 5, 8))], GLASS.black),
    many([lancet(X, 196, 7, 30), lancet(X, 250, 7, 30), lancet(661, 262, 6, 26), lancet(753, 248, 6, 26)], "#2c4568"));
}
// The body of the keep, in which the rooms are. It is a part of its own, for a tour that lights it would lay it over rooms that are not lit.
function walls() {
  return group(flat([[552, 640], [556, 470], [566, 420], [580, 392], [832, 392], [846, 420], [856, 470], [860, 640]], GLASS.black),
    many([[-1, 552], [1, 860]].map(([s, x]) => [[x, 640], [x + s * 18, 640], [x + s * 13, 560], [x - s * 2, 486]]), GLASS.black), many([tongue(562, 474, 50, 12), tongue(850, 474, 50, 12)], GLASS.black),
    flat([[553, 634], [557, 472], [566, 422], [571, 424], [563, 474], [560, 634]], GLASS.edge));
}

const vault = (x0, x1, y0, y1) => { const m = (x0 + x1) / 2, h = y1 - y0; return [[x0, y1], [x0, y0 + h * 0.46], [x0 + (m - x0) * 0.3, y0 + h * 0.17], [m, y0], [x1 - (x1 - m) * 0.3, y0 + h * 0.17], [x1, y0 + h * 0.46], [x1, y1]]; };
// A pool of light that stays inside its room.
const lit = (ring, x, y, r, t, rings = 4) => times(rings, (i) => { const k = 1 - i / (rings + 0.7), cut = C.inside(ring, K.ring(x, y, r * k, r * k, 16)); return cut.length > 2 && glow(cut, t); });
const candle = (x, y, h) => group(l([[x, y], [x, y - h]], 1.8, "#8f6523", [1, 1]), l([[x - 5, y], [x + 5, y]], 2, "#8f6523", [1, 1]), l([[x, y - h], [x, y - h - 6]], 2.4, "#efe3c4", [1, 1]), f(P.flame(x, y - h - 6, 4.4, 10, 0.4), LAMP.white));
const torch = (x, y) => group(l([[x, y + 11], [x, y]], 2.4, "#8f6523", [1, 1]), f(P.flame(x, y, 7, 16, 0.6), LAMP.gold), f(P.flame(x, y, 3.6, 9, 0.4), LAMP.white));

const HALL = vault(568, 712, 528, 626), AUDIENCE = vault(572, 756, 404, 512), GUEST = vault(768, 842, 418, 512), CHAPEL = vault(724, 796, 530, 626);
// Black drapes with red fringe, and floors of black stone streaked with crimson.
const drape = (x0, x1, y0, y1) => group(flat([[x0, y0], [x1, y0], [x1 - 2, y1], [x0 + 2, y1]], "#120d14"), l([[x0 + 2, y1], [x1 - 2, y1]], 2.4, "#a8322c", [1, 1]));
const streaks = (x0, x1, y, seed) => { const r = dice(seed); return strokes(times(Math.round((x1 - x0) / 12), () => { const x = r(x0, x1 - 14); return [[x, y + r(1.5, 5)], [x + r(8, 18), y + r(1.5, 5)]]; }), 1.6, "#b0302c"); };
function hall() {
  return group(flat(HALL, "#2c161b"), lit(HALL, 610, 562, 78, "#b35526"), lit(HALL, 684, 562, 58, "#b35526", 3), drape(630, 656, 540, 610), torch(606, 566), torch(684, 566), flat([[562, 624], [716, 624], [716, 634], [562, 634]], "#0b080c"), streaks(568, 712, 626, 3),
    // the gate stands open
    flat([[546, 634], [546, 560], [556, 546], [570, 560], [570, 634]], "#120d14"), l([[568, 632], [568, 562], [557, 548]], 2, "#a8322c", [1, 1]));
}
// The one room without black stone: silk on the altar, oil lamps on either side.
function chapel() {
  const [x, y] = [760, 626];
  return group(flat(CHAPEL, "#8a6a45"), lit(CHAPEL, x, 584, 48, "#ffdf9e", 4), l([[728, 574], [736, 544], [760, 530], [784, 544], [792, 574]], 2.4, "#d9b983", [1, 1]),
    f(P.circle(x, 566, 11, 14), "#e0b04a"), f(P.circle(x, 566, 6.6, 12), "#8a6a45"), flat([[738, y], [740, 604], [780, 604], [782, y]], "#f1e6cc"), flat([[736, 606], [738, 600], [782, 600], [784, 606]], "#ffffff"), flat([[752, y], [753, 606], [767, 606], [768, y]], "#c9a24c"),
    [744, 776].map((c) => candle(c, 600, 8)), flat([[720, 626], [800, 626], [800, 634], [720, 634]], "#d9c7a0"));
}
function audience() {
  return group(flat(AUDIENCE, "#271a26"), lit(AUDIENCE, 686, 466, 92, "#a86a35"), lit(AUDIENCE, 604, 476, 44, "#8a4f28", 3),
    [[[578, 500], [590, 452], [626, 420], [664, 405]], [[750, 500], [738, 452], [702, 420], [664, 405]], [[664, 405], [664, 418]]].map((p) => l(p, 3, "#54363c", [1, 0.6])), drape(716, 748, 436, 500), drape(578, 596, 436, 500),
    candle(706, 512, 40), candle(604, 512, 36), flat([[568, 510], [760, 510], [760, 520], [568, 520]], "#0b080c"), streaks(574, 754, 512, 7));
}
// The fire makes the rooms for visitors almost homely.
function guest() {
  return group(flat(GUEST, "#5b2e1c"), lit(GUEST, 828, 494, 66, "#ffab4a", 5), flat([[818, 512], [818, 478], [842, 472], [842, 512]], "#1c1014"), f(P.flame(831, 511, 15, 30, 1), "#ff8a2c"), f(P.flame(831, 511, 8, 18, 1), "#fff1c0"),
    // four posts and brocade
    flat([[770, 462], [776, 450], [806, 450], [811, 462]], "#8a2f38"), l([[770, 462], [811, 462]], 2.2, "#e0b04a", [1, 1]), many([K.box(771, 460, 3, 52), K.box(807, 460, 3, 52)], "#2a1410"), flat([[772, 508], [772, 494], [808, 494], [808, 508]], "#e9d8bd"), flat([[766, 510], [846, 510], [846, 520], [766, 520]], "#0b080c"));
}
// The instrument on the roof, heavy and black, in its warded ring.
function instrument() {
  return group(flat([[X - 9, 104], [X + 9, 104], [X + 4, 84], [X - 4, 84]], GLASS.black), flat([[X - 22, 88], [X - 13, 95], [X + 27, 37], [X + 12, 27]], "#05070c"), l([[X - 17, 91], [X + 10, 30]], 2.2, "#7f9cc0", [0.6, 1]), flat([[X + 8, 26], [X + 30, 41], [X + 34, 35], [X + 12, 20]], "#05070c"), l([[X - 24, 94], [X - 14, 88]], 4, "#8f6523", [1, 1]));
}

// ---- below the ground ----
// The three rooms side by side under the halls, and all that is in them.
const low = (...parts) => K.place(group(...parts), 0, 9);
const ROCKY = { lip: "#232a38" };
function winding() {
  return group(flat([[806, 548], [814, 536], [834, 536], [843, 548], [844, 674], [806, 674]], "#0f1420"), // the treads go round a newel: broad in front of it, narrow and dark behind
    ...[["#222b3c", -1], ["#5c6f90", 1]].map(([t, side]) => many(times(22, (i) => { const a = i * 0.72, c = Math.cos(a), y = 541 + i * 6; return Math.sin(a) * side < -0.05 ? null : [[824.6, y], [824.6 + c * 16.4, y + side * Math.abs(Math.sin(a)) * 2.4], [824.6 + c * 16.4, y + 3.6 + side * Math.abs(Math.sin(a)) * 2.4], [824.6, y + 3.6]]; }).filter((q) => q && Math.abs(q[1][0] - 824.6) > 4), t)), l([[824.6, 538], [824.6, 674]], 3, "#7f92b3", [1, 1]));
}
const books = (x0, x1, y, seed, h = 15) => { const r = dice(seed), out = [[], [], []]; for (let x = x0; x < x1 - 3;) { const w = r(2.6, 5), k = r(h * 0.66, h); if (r(0, 1) > 0.16) out[Math.floor(r(0, 2.99))].push([[x, y], [x, y - k], [x + w - 0.6, y - k], [x + w - 0.6, y]]); x += w; } return out.map((o, i) => many(o, ["#7a4a35", "#8a7a52", "#4f5a6b"][i])); };
function library() {
  return low(hollow([[746, 660], [812, 654], [890, 662], [898, 700], [894, 762], [744, 762], [740, 706]], { ...ROCKY, back: "#2a2622", seed: 5, by: 3, pools: [[818, 732, 74, "#d98f35", 4]] }),
    flat([[856, 760], [856, 666], [890, 666], [890, 760]], "#1a1413"), flat([[748, 760], [748, 668], [786, 668], [786, 760]], "#1a1413"), [684, 703, 722, 741, 759].map((y, i) => group(books(858, 889, y, 11 + i), i < 3 && books(750, 785, y, 31 + i), l([[856, y + 1], [890, y + 1]], 1.8, "#5b3d28", [1, 1]), l([[748, y + 1], [786, y + 1]], 1.8, "#5b3d28", [1, 1]))),
    // what Amoril has left of it: a table on its side, and pages
    flat([[770, 760], [778, 742], [783, 744], [776, 762]], "#6b4a30"), l([[779, 744], [800, 762]], 3, "#6b4a30", [1, 1]), many(times(16, (i) => { const x = 756 + ((i * 37) % 128), y = 762 - ((i * 7) % 6) - (i % 5 === 0 ? 10 : 0); return [[x, y], [x + 5, y - 3], [x + 9, y - 1], [x + 4, y + 2]]; }), "#e6d9b8"));
}
function workroom() {
  return low(hollow([[640, 662], [690, 654], [732, 662], [734, 762], [634, 762], [632, 704]], { ...ROCKY, back: "#1a1730", seed: 8, by: 3, pools: [[676, 720, 62, "#6a45b8", 4]] }),
    flat([[642, 742], [716, 742], [718, 734], [640, 734]], "#2a2636"), l([[641, 734], [717, 734]], 2, "#b0302c", [1, 1]), many([K.box(652, 742, 8, 20), K.box(698, 742, 8, 20)], "#1c1926"));
}
function second() {
  return low(hollow([[540, 668], [584, 660], [620, 668], [624, 762], [536, 762], [532, 710]], { ...ROCKY, back: "#1b1f2b", seed: 9, by: 3, pools: [[578, 716, 56, "#6f86a8", 3]] }),
    flat([[590, 742], [622, 742], [623, 735], [588, 735]], "#4a5262"), many([K.box(594, 742, 5, 20), K.box(614, 742, 5, 20)], "#2c323f"),
    // black flames that give no light
    many([[597, 735, 13, 40], [606, 735, 15, 54], [616, 735, 12, 36]].map(([x, y, w, h]) => P.flame(x, y, w, h, 3)), "#05060a"), l([[600, 736], [607, 738], [612, 741], [613, 748]], 2.4, "#4d7fd0", [1, 0.5]));
}
// Not told in the book but for the sound of water that drips somewhere in the dark: shape and pool are a guess.
const LAKE = [[524, 890], [560, 860], [640, 848], [720, 850], [788, 858], [806, 886], [792, 920], [730, 938], [640, 942], [556, 932], [518, 912]];
function cavern() {
  const r = dice(6);
  return group(hollow(LAKE, { ...ROCKY, back: "#111b2b", seed: 12, by: 8, pools: [[668, 896, 120, "#1f5b8c", 4, 0.42]] }), many(times(15, (i) => { const x = 550 + i * 17 + r(-5, 5), y = 852 + Math.abs(x - 668) * 0.1 + r(-2, 3), h = r(8, 24); return [[x - 4, y - 6], [x + 4, y - 6], [x + r(-1, 1), y + h]]; }), "#232a38"),
    flat([[536, 918], [600, 914], [700, 915], [792, 913], [786, 921], [730, 938], [640, 942], [556, 932]], "#123a5c"),
    [[604, 896, 922], [668, 884, 926], [736, 900, 921]].map(([x, a, b]) => group(f([[x, a - 7], [x + 2.6, a], [x, a + 3], [x - 2.6, a]], "#a9d8f2"), l([[x - 17, b], [x, b - 1.6], [x + 17, b]], 1.8, "#5aa7d6"), l([[x - 8, b + 3], [x, b + 4], [x + 8, b + 3]], 1.4, "#5aa7d6"))));
}
function slab() {
  return group(hollow([[350, 822], [396, 808], [474, 812], [488, 850], [482, 894], [352, 896], [342, 858]], { ...ROCKY, back: "#242a36", seed: 14, by: 5, pools: [[418, 846, 62, "#54627a", 3]] }),
    flat([[372, 872], [456, 870], [462, 878], [368, 880]], "#8b94a3"), flat([[374, 880], [456, 878], [450, 895], [380, 896]], "#5b6472"),
    [384, 402, 430, 446].map((x, i) => l([[x, 872], [x - 3 + (i % 2) * 5, 882], [x, 892]], 1.8, "#1a1e27", [1, 1])), [[376, 822, 846], [448, 820, 842]].map(([x, a, b]) => group(times(4, (i) => l([[x, a + (i * (b - a)) / 4], [x + (i % 2 ? 1.6 : -1.6), a + ((i + 0.9) * (b - a)) / 4]], 2.2, "#9aa5b4", [1, 1])), l([...K.ring(x, b + 4, 4, 4, 8), [x + 4, b + 4]], 1.8, "#9aa5b4", [1, 1]))),
    // the door to the cavern, barred with iron
    flat([[478, 892], [478, 846], [488, 838], [500, 846], [500, 892]], "#3b2a20"), many([K.box(477, 856, 24, 3), K.box(477, 874, 24, 3)], "#9aa5b4"));
}
// The tunnel that Tarrant cut for a day like this one.
function tunnel() {
  return group(f([[0, 912], [80, 906], [180, 912], [270, 904], [322, 880], [350, 868], [352, 896], [326, 908], [280, 930], [180, 940], [70, 934], [0, 940]], "#1c2330"), l([[0, 939], [80, 933], [190, 939], [282, 929]], 2, "#4a586f", [1, 0.6]), many(times(6, (i) => [[284 + i * 11, 930 - i * 6], [284 + i * 11, 923 - i * 6], [298 + i * 11, 923 - i * 6], [298 + i * 11, 930 - i * 6]]), "#4a586f"));
}
// A black hole with no door. The only opening is overhead.
function pit() {
  return group(hollow([[934, 652], [956, 652], [966, 690], [972, 748], [922, 750], [926, 694]], { ...ROCKY, back: "#0f141f", seed: 16, by: 3, pools: [[946, 676, 24, "#6f86a8", 2]] }), flat([[924, 738], [971, 736], [971, 748], [922, 750]], "#20364a"), strokes([[[930, 742], [946, 742]], [[950, 745], [964, 744]]], 1.4, "#6f93b5"), l([[941, 650], [938, 742]], 2, "#7a5a3a", [1, 1]), l([[951, 650], [950, 742]], 2, "#7a5a3a", [1, 1]), times(8, (i) => l([[940.6 - i * 0.3, 660 + i * 10], [950.8, 660 + i * 10]], 1.8, "#7a5a3a", [1, 1])));
}
// The courtyard wall, with the moon on it.
function court() {
  const top = 556;
  return group(flat([[856, 648], [858, top], [982, top], [988, 660], [920, 652]], GLASS.black), many(times(7, (i) => [[862 + i * 18, top + 1], [862 + i * 18, top - 9], [872 + i * 18, top - 9], [872 + i * 18, top + 1]]), GLASS.black), l([[858, top], [984, top]], 2.6, "#c9dcee", [1, 1]), flat([[976, top + 2], [983, top + 2], [988, 660], [981, 660]], GLASS.edge),
    many([lancet(886, 640, 16, 52), lancet(920, 640, 16, 52), lancet(954, 640, 16, 52)], "#1a2436"), f([[866, top + 4], [900, top + 4], [882, 610], [872, 640]], "#141c2a"));
}

module.exports = { low, GLASS, X, ROOF, crescent, towers, walls, hall, chapel, audience, guest, instrument, winding, library, workroom, second, cavern, slab, tunnel, pit, court, lit, candle, tongue };
