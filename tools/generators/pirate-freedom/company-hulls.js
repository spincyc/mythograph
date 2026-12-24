// The seven ships of The Ship's Company, each with the rig that the book gives her.
//
// A ship stands on her waterline, her stern at x = 0 and her bow to the right. hold is the opening
// in her side through which the threads of the people aboard can be seen; top is her masthead.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { FAMILY, yarn } = require("./company-threads");
const S = require("../../kit/scene");
const { group, shade, times } = K;
const { facet, soft, shadow, pen, strokes, joined } = P;

const SPAR = "#3a291f", ROPE = "#4a3a2e", HOLD = "#1a1210", GOLD = "#eebf57", LAMP = "#ffd98a", INK = "#2b1d16";
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ── Spars and canvas ──
const spar = (a, b, w = 3, end = 0.6) => pen([a, b], w, { tint: SPAR, press: [1, end], curved: false });
const ropes = (list, w = 0.9) => strokes(list, w, ROPE);
// A square sail that the wind fills from behind; its yard lies across the mast.
const square = (x, y0, y1, w0, w1, tint) => {
  const m = (y0 + y1) / 2, belly = Math.max(w0, w1) * 1.1, foot = y1 - (y1 - y0) * 0.13;
  return [
    soft([[x - w0, y0], [x, y0 + 0.8], [x + w0, y0], [x + belly * 1.02, m], [x + w1, y1], [x, foot], [x - w1, y1], [x - belly * 0.84, m]], tint),
    shadow([[x - w0, y0], [x - w0 * 0.3, y0 + 0.5], [x - belly * 0.24, m], [x - w1 * 0.42, foot + 1.6], [x - w1, y1], [x - belly * 0.84, m]]),
    strokes([0.34, 0.68].map((t) => [[x - w0 + 2 * w0 * t, y0 + 2], [x - w1 + 2 * w1 * t + 2, y1 - (y1 - y0) * 0.11]]), 0.7, shade(tint, 0.74)),
    spar([x - w0 - 3, y0 - 1], [x + w0 + 3, y0 - 1], 2.4, 1),
  ];
};
// The small square sail under a bowsprit: its yard is slung from the spar at x, and ropes hold its foot back.
const spritsail = (x, y, w, h, tint, back) => [
  ropes([[[x - w * 1.1, y + h], back], [[x + w * 1.1, y + h], back]], 1),
  soft([[x - w, y], [x + w, y], [x + w * 1.22, y + h * 0.55], [x + w * 1.1, y + h], [x + w * 0.5, y + h * 0.84], [x - w * 0.5, y + h * 0.84], [x - w * 1.1, y + h], [x - w * 1.08, y + h * 0.5]], tint),
  shadow([[x - w, y], [x - w * 0.5, y], [x - w * 0.6, y + h * 0.5], [x - w * 0.5, y + h * 0.84], [x - w * 1.1, y + h], [x - w * 1.08, y + h * 0.5]]),
  spar([x - w - 3, y - 0.6], [x + w + 3, y - 0.6], 2.2, 1),
];
// A fore-and-aft sail between mast, gaff and boom: throat, peak, clew, tack.
const gaffsail = (throat, peak, clew, tack, tint, boom = 5) => {
  const leech = lerp(peak, clew, 0.5), away = Math.sign(clew[0] - tack[0]) || -1;
  return [
    soft([throat, peak, [leech[0] + away * 3, leech[1]], clew, lerp(tack, clew, 0.5).map((v, i) => v + (i ? 3 : 0)), tack], tint),
    shadow([lerp(throat, peak, 0.55), peak, [leech[0] + away * 3, leech[1]], clew, lerp(clew, tack, 0.42)]),
    strokes([0.33, 0.66].map((t) => [lerp(throat, peak, t), lerp(tack, clew, t)]), 0.7, shade(tint, 0.74)),
    spar(throat, lerp(throat, peak, 1.06), 2.6), spar(tack, lerp(tack, clew, 1 + boom / 100), 3),
  ];
};
// A three-cornered sail on a stay: head, foot of the stay, sheet.
const jib = (head, tack, sheet, tint) => {
  const m = lerp(head, sheet, 0.55);
  return [soft([head, lerp(head, tack, 0.5), tack, lerp(tack, sheet, 0.5).map((v, i) => v + (i ? -2 : 0)), sheet, [m[0] + 2, m[1]]], tint), shadow([head, m, sheet, lerp(tack, sheet, 0.66), lerp(head, tack, 0.4)])];
};
// She flies the colour of the ropes that begin in her, with the same yarn in it.
const STITCH = { magdelena: [7, 4], rosa: [2.4, 3.6], "santa-sabina": [3.6, 3] };
const pennant = (x, y, tint, l = 22, ship) => [soft([[x, y], [x - l * 0.6, y + 1.4], [x - l, y], [x - l * 0.76, y + 4.4], [x - l, y + 8.8], [x - l * 0.5, y + 8.4], [x, y + 9]], tint), yarn([[x - 1, y + 4.6], [x - l * 0.76, y + 4.5]], 4.4, tint, ship, STITCH[ship])];
const ratlines = (x, top, y, w) => ropes([[[x, top], [x - w, y]], [[x, top], [x - w * 0.4, y]], [[x, top], [x + w * 0.4, y]], [[x, top], [x + w, y]], ...times(Math.floor((y - top) / 15), (i) => { const t = (i + 1.4) / Math.floor((y - top) / 15 + 1); return [[x - w * t, top + (y - top) * t], [x + w * t, top + (y - top) * t]]; })], 0.8);

// ── Hulls ──
const ports = (list, tint = HOLD, w = 5, h = 4.6) => facet(joined(list.map(([x, y]) => K.box(x - w / 2, y - h / 2, w, h))), tint, false);
const row = (x0, x1, n, y) => times(n, (i) => { const x = x0 + ((x1 - x0) * i) / (n - 1); return [x, typeof y === "function" ? y(x) : y]; });
// The side cut open, so that the hold can be looked into.
const opened = ([x0, x1, top, low], rim) => {
  const h = (low - top) / 2, m = (low + top) / 2, slot = (g) => [[x0 - g * 1.6, m], [x0 + h * 0.36, top - g], [(x0 + x1) / 2, top - g], [x1 - h * 0.8, top - g], [x1 + g * 2, m], [x1 - h * 0.8, low + g], [(x0 + x1) / 2, low + g], [x0 + h * 0.36, low + g]];
  return [soft(slot(2.6), rim), soft(slot(0), HOLD)];
};
function hull(outline, tint, { hold, wales = [], rim = shade(tint, 1.4), dark = shade(tint, 0.6) }) {
  return [soft(outline, tint), shadow(outline.map(([x, y]) => [x, Math.max(y, hold[3] - 4)])), wales.map(([pts, w, t]) => pen(pts, w, { tint: t || dark, press: [0.8, 0.8] })), opened(hold, rim)];
}

// 1 ── The slave ship: broad and slow, everything set, a high cabin aft, three small guns a side.
function newArk() {
  const sail = "#dfc995", hold = [16, 172, -52, -6], tint = "#7b5135";
  const out = [[-4, -92], [30, -90], [33, -74], [66, -70], [120, -67], [168, -72], [196, -80], [190, -52], [182, -26], [166, -4], [140, 6], [60, 8], [22, 6], [6, -10], [0, -40]];
  return { hold, top: [96, -252], long: 196, name: "New Ark", rigging: group(
    ropes([[[96, -246], [152, -196]], [[152, -222], [226, -110]], [[152, -150], [222, -108]], [[42, -166], [96, -200]], [[96, -150], [150, -74]]]),
    spar([190, -78], [232, -112], 4.4), spritsail(217, -97, 12, 15, sail, [197, -62]),
    ratlines(42, -160, -86, 13), ratlines(96, -200, -70, 17), ratlines(152, -178, -72, 14),
    spar([42, -84], [42, -178], 4), spar([96, -68], [96, -252], 5.4), spar([152, -72], [152, -228], 4.8),
    // The mizzen carries a slanting sail aft and a square one above.
    soft([[60, -168], [52, -128], [46, -98], [8, -100], [20, -128]], sail), shadow([[60, -168], [40, -134], [30, -99], [8, -100], [20, -128]]), spar([4, -98], [63, -172], 2.6), square(42, -176, -154, 11, 14, sail),
    square(96, -246, -224, 13, 17, sail), square(96, -218, -170, 19, 26, sail), square(96, -164, -92, 28, 32, sail),
    square(152, -222, -203, 11, 14, sail), square(152, -197, -156, 16, 21, sail), square(152, -150, -92, 23, 26, sail),
    pennant(96, -262, FAMILY["new-ark"], 27, "new-ark"),
  ), body: group(
    hull(out, tint, { hold, wales: [[[[2, -60], [60, -60], [130, -58], [188, -64]], 2.6]] }),
    pen([[-4, -92], [30, -90], [33, -74], [66, -70], [120, -67], [168, -72], [196, -80]], 3, { tint: shade(tint, 1.5), press: [1, 1] }),
    ports([[78, -61.6], [106, -61], [134, -61.6]], HOLD, 7, 6), ports([[6, -80], [15, -80], [24, -79.6]], LAMP, 5, 6),
  ) };
}

// 2 ── The Windward: one short mast, a long boom, and the new three-cornered sail.
function windward() {
  const sail = "#ecdcb2", hold = [10, 78, -38, -2], tint = "#8d6a42";
  const out = [[-2, -48], [30, -45], [62, -46], [96, -56], [90, -28], [78, -6], [58, 5], [20, 5], [6, -4], [0, -22]];
  return { hold, top: [58, -152], long: 96, name: "Windward", rigging: group(
    spar([84, -50], [122, -70], 3.4), ropes([[[58, -148], [120, -69]], [[58, -148], [-12, -58]]]), ratlines(58, -120, -48, 8), spar([58, -44], [58, -152], 4.6),
    gaffsail([56, -122], [10, -148], [-22, -60], [56, -58], sail), jib([61, -140], [118, -71], [68, -60], "#fbf3dc"), pennant(58, -160, "#f1e6cb", 16),
  ), body: group(hull(out, tint, { hold, wales: [[[[0, -42], [40, -40.6], [92, -48]], 1.8]] }), pen([[-2, -48], [30, -45], [62, -46], [96, -56]], 2.4, { tint: shade(tint, 1.4), press: [1, 1] })) };
}

// 3 ── The Magdelena: one flush deck without a step in it, three masts, ten guns a side.
function magdelena() {
  const sail = "#f3e7c6", hold = [14, 150, -44, -3], tint = "#4c3a33";
  const out = [[-4, -66], [40, -61], [90, -60], [140, -63], [176, -72], [170, -44], [160, -18], [146, 0], [120, 8], [36, 8], [12, 2], [2, -24]];
  return { hold, top: [86, -212], long: 176, name: "Magdelena", rigging: group(
    ropes([[[86, -206], [134, -170]], [[134, -186], [208, -98]], [[34, -140], [86, -170]], [[86, -120], [132, -66]]]), spar([166, -68], [212, -98], 4),
    ratlines(34, -128, -62, 9), ratlines(86, -160, -61, 13), ratlines(134, -146, -63, 11), spar([34, -62], [34, -156], 3.8), spar([86, -60], [86, -212], 5), spar([134, -62], [134, -192], 4.4),
    gaffsail([32, -112], [2, -128], [-18, -72], [32, -70], sail, 7), square(34, -152, -120, 9, 14, sail),
    square(86, -206, -182, 13, 17, sail), square(86, -176, -138, 19, 24, sail), square(86, -132, -82, 26, 28, sail),
    square(134, -186, -166, 11, 14, sail), square(134, -160, -126, 16, 20, sail), square(134, -120, -82, 21, 23, sail),
    jib([139, -150], [206, -95], [160, -80], "#fbf3dc"), pennant(86, -222, FAMILY.magdelena, 28, "magdelena"),
  ), body: group(
    hull(out, tint, { hold, rim: "#c79a4e" }),
    // An ochre band with her gun ports in it.
    facet([[0, -58], [40, -54.6], [90, -53.6], [140, -56.4], [174, -64], [172, -55], [140, -47.6], [90, -45.4], [40, -46.2], [1, -49]], "#c9974a"), ports(row(16, 158, 10, (x) => -50.4 - ((x - 86) / 86) ** 2 * 5), HOLD, 6, 5),
    pen([[-4, -66], [40, -61], [90, -60], [140, -63], [176, -72]], 2.6, { tint: "#d8b06a", press: [1, 1] }),
  ) };
}

// 4 ── The Rosa: her mainmast is a stump, and a stubby spar carries what sail it can.
function rosa() {
  const sail = "#e9d3b4", hold = [14, 126, -44, -6], tint = "#8a4a3e";
  const out = [[-6, -84], [26, -80], [29, -64], [70, -58], [112, -61], [150, -72], [146, -46], [136, -18], [120, 0], [96, 7], [34, 7], [12, 2], [2, -26]];
  return { hold, top: [112, -196], long: 150, name: "Rosa", rigging: group(
    ropes([[[112, -186], [180, -98]], [[30, -150], [72, -118]], [[72, -118], [108, -90]]]), spar([142, -70], [184, -100], 4),
    ratlines(30, -132, -78, 9), ratlines(112, -148, -62, 11), spar([30, -78], [30, -164], 3.8), spar([112, -60], [112, -196], 4.6),
    // What the galleon's broadside left standing.
    facet([[66, -58], [66.6, -76], [69, -72], [71, -80], [73.4, -73], [75, -78], [75.6, -58]], SPAR, false), spar([75, -64], [78, -120], 3.4), gaffsail([76, -110], [50, -121], [38, -72], [74, -70], "#dcc39c"),
    square(30, -158, -122, 13, 17, sail), square(30, -116, -90, 18, 19, sail),
    square(112, -190, -166, 12, 15, sail), square(112, -160, -122, 17, 21, sail), square(112, -116, -80, 22, 24, sail), pennant(112, -206, FAMILY.rosa, 28, "rosa"),
  ), body: group(
    hull(out, tint, { hold, rim: "#dfae7c", wales: [[[[0, -52], [60, -49], [110, -50], [148, -60]], 2.2]] }), ports(row(48, 118, 5, -53), HOLD, 6, 5), ports([[5, -72], [14, -71.4]], LAMP, 5, 6),
    pen([[-6, -84], [26, -80], [29, -64], [70, -58], [112, -61], [150, -72]], 2.8, { tint: "#e7bd86", press: [1, 1] }),
  ) };
}

// 5 ── The Castillo Blanco: a long low white galley, two masts that lean apart, and oars.
function castillo() {
  const sail = "#fffaf0", hold = [14, 182, -42, 1.4], tint = "#efe9dc";
  const out = [[-8, -58], [18, -56], [24, -50], [90, -45], [160, -47], [216, -60], [204, -34], [188, -10], [166, 4], [130, 9], [40, 9], [14, 4], [0, -18]];
  const base = [70, -48], head = [54, -196], fore = [138, -47], top = [160, -190];
  return { hold, top: [56, -204], long: 216, name: "Castillo Blanco", rigging: group(
    spar([206, -56], [274, -84], 4), spritsail(260, -76, 8, 10.5, sail, [214, -44]), spritsail(236, -66, 9.5, 12, sail, [212, -38]), ropes([[top, [272, -83]], [[153, -150], [240, -70]], [head, [-6, -60]], [head, top]]),
    spar(base, head, 4.6), spar(fore, top, 4.4),
    gaffsail([57, -156], [18, -178], [-12, -62], [68, -58], sail, 4), gaffsail([152, -150], [108, -168], [84, -58], [140, -56], sail, 4),
    soft([[54, -192], [20, -182], [56, -160]], sail), soft([[159, -187], [112, -172], [153, -154]], sail), jib([157, -160], [250, -75], [168, -62], sail), pennant(54, -204, FAMILY["castillo-blanco"], 27, "castillo-blanco"),
  ), body: group(
    // The long oars, taken in along her side.
    strokes(times(9, (i) => [[34 + i * 16, -48], [22 + i * 16, 14]]), 2, "#c9b48c"),
    hull(out, tint, { hold, rim: GOLD, dark: "#b9ab92" }), pen([[-8, -58], [18, -56], [24, -50], [90, -45], [160, -47], [216, -60]], 2.8, { tint: GOLD, press: [1, 1] }), ports([[2, -49.4], [10, -49]], "#7a5a3a", 4, 4),
  ) };
}

// 6 ── The Santa Sabina: two decks of guns, a gilded stern, and a cross on the mainsail.
function sabina() {
  const sail = "#f5e9cb", hold = [22, 188, -58, 4], tint = "#5d3a2c";
  const out = [[-12, -146], [22, -138], [26, -118], [54, -112], [58, -98], [120, -92], [176, -98], [184, -110], [224, -122], [218, -84], [206, -42], [188, -6], [160, 10], [46, 11], [18, 4], [4, -30], [-2, -90]];
  const windows = [...row(-1, 16, 3, -128), ...row(4, 20, 3, -106)];
  return { hold, top: [112, -314], long: 224, name: "Santa Sabina de Roma", rigging: group(
    ropes([[[112, -304], [172, -254]], [[172, -276], [262, -152]], [[172, -186], [258, -150]], [[48, -224], [112, -256]], [[112, -190], [170, -100]]]), spar([214, -114], [266, -154], 5), spritsail(248, -137, 13.5, 17, sail, [221, -96]),
    ratlines(48, -210, -112, 13), ratlines(112, -240, -94, 20), ratlines(172, -214, -98, 16), spar([48, -112], [48, -236], 4.6), spar([112, -94], [112, -314], 6), spar([172, -98], [172, -284], 5.4),
    soft([[70, -216], [60, -168], [54, -124], [4, -152], [24, -178]], sail), shadow([[70, -216], [46, -176], [34, -136], [4, -152], [24, -178]]), spar([-2, -150], [74, -222], 3), square(48, -232, -206, 13, 17, sail),
    square(112, -306, -278, 16, 21, sail), square(112, -271, -217, 23, 31, sail), square(112, -210, -118, 33, 37, sail),
    // The cross that she and Chris laid out in charcoal and painted in an afternoon.
    facet([[106, -204], [118, -204], [117.6, -176], [140, -176.6], [140.6, -165], [118, -165], [119, -128], [106, -128], [106.6, -165], [84, -164], [83.6, -175.6], [106.4, -176]], "#b73a2c", false),
    square(172, -276, -252, 13, 17, sail), square(172, -245, -199, 19, 25, sail), square(172, -192, -122, 27, 30, sail),
    pennant(112, -326, FAMILY["santa-sabina"], 30, "santa-sabina"),
  ), body: group(
    hull(out, tint, { hold, rim: "#c79a4e", wales: [[[[2, -64], [60, -62], [130, -61], [212, -70]], 2.6], [[[0, -82], [60, -80], [130, -78], [216, -90]], 2.4, "#c79a4e"]] }),
    // Gilded work on the stern.
    facet([[-12, -146], [22, -138], [26, -118], [30, -100], [2, -96], [-4, -112]], "#d9a441"), shadow([[-12, -146], [4, -142], [10, -98], [2, -96], [-4, -112]]), ports(windows, LAMP, 5, 8), strokes([[[-9, -137], [24, -131]], [[-4, -116], [27, -111]], [[-1, -99], [30, -100]]], 2, "#8a5a24"),
    ports(row(48, 204, 12, (x) => -71 - ((x - 110) / 100) ** 2 * 4), HOLD, 6, 5.4), ports(row(64, 200, 10, (x) => -87 - ((x - 110) / 100) ** 2 * 5), HOLD, 5.4, 5),
    pen([[-12, -146], [22, -138], [26, -118], [54, -112], [58, -98], [120, -92], [176, -98], [184, -110], [224, -122]], 3, { tint: "#e0b25a", press: [1, 1] }),
  ) };
}

// 7 ── The last sloop: small enough for one man.
function sloop() {
  const sail = "#f3e7c6", hold = [7, 44, -15.6, -4], tint = "#7a5236";
  const out = [[-2, -20], [24, -17], [54, -24], [48, -8], [38, 2], [14, 2], [3, -4]];
  return { hold, top: [30, -76], long: 54, name: "sloop", rigging: group(
    spar([46, -20], [68, -30], 2.2), ropes([[[30, -73], [66, -29]]], 0.7), spar([30, -18], [30, -76], 2.8), gaffsail([29, -60], [6, -72], [-8, -24], [29, -23], sail, 4), jib([32, -68], [65, -30], [36, -24], "#fbf3dc"),
  ), body: group(hull(out, tint, { hold }), pen([[-2, -20], [24, -17], [54, -24]], 1.8, { tint: shade(tint, 1.5), press: [1, 1] })) };
}

// Spray along a waterline.
const foam = (x0, x1, y, tint, seed = 3) => { const rnd = K.dice(seed), n = Math.round((x1 - x0) / 11); return facet(joined(times(n, (i) => { const u = x0 + ((x1 - x0) * (i + 0.5)) / n; return P.ellipse(u, y - rnd(0, 2.4), rnd(5, 9), rnd(1.4, 3), 7); })), tint, false); };

module.exports = { newArk, windward, magdelena, rosa, castillo, sabina, sloop, foam, spar, ropes, INK, GOLD, LAMP };
