// The faces of "Children of Two Worlds": where each one hangs, the leaves round it, and the scroll
// with its name. The leaves are those of the wood that somebody was born from, whatever tree he
// hangs in now; whoever has parents of two worlds wears the leaves of both. A face hangs beside its
// limb, so that the eye can follow the limb past it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const T = require("./genealogy-trees");
const { lean: less } = require("./timeline-river");
const letters = require("../../../atlas/render/labels");
const { GOLD } = require("./common");
const { group, times, shade } = K;
const { F, f, l } = T;

// x, y, radius; the leaves, and those of the other parent behind them; and how the cast is asked for him.
const FACES = {
  able: [118, 330, 53, "orange", { state: "returned" }],
  "bold-berthold": [380, 340, 46, "oak", { who: "berthold", state: "young", flip: true }],
  mag: [204, 674, 32, "oak", { state: "wife" }], "berthold-black": [352, 692, 32, "oak", { who: "berthold_black", flip: true }],
  "lost-able": [80, 712, 39, "oak", { who: "lost_able" }], ben: [240, 786, 31, "orange", { flip: true }], father: [102, 864, 24, "orange", { who: "ables_father" }],
  gerda: [520, 540, 40, "oak", { state: "maiden" }], hymir: [634, 500, 32, "ice", { flip: true }], hela: [508, 276, 42, "oak", { state: "fierce", behind: "ice" }], heimir: [628, 232, 45, "oak", { flip: true, behind: "ice" }],
  angr: [616, 614, 33, "ice"], angrborn: [718, 372, 35, "ice"], bergelmir: [834, 614, 33, "ice", { flip: true }], gilling: [836, 384, 48, "ice", { state: "pale" }],
  idnn: [942, 384, 43, "beech", { state: "queen", flip: true }], beel: [982, 508, 34, "beech"], "beels-father": [1028, 612, 31, "beech", { who: "beels_father" }], pholsung: [1122, 724, 37, "beech"],
  uthor: [1204, 624, 36, "beech"], dragon: [1308, 602, 39, "fire", { who: "dragon_mother", flip: true }], setr: [1314, 430, 41, "fire", { who: "garsecg", flip: true, behind: "beech" }], arnthor: [1172, 330, 47, "fire", { behind: "beech" }], morcaine: [1296, 212, 43, "fire", { flip: true, behind: "beech" }],
};
const NAME = 16.2;
const portrait = (who, x, y, r, { state, flip, ground, rim = GOLD.leaf }) => less(C.roundel(who, { state, x, y, r, flip, ground, rim, fine: r > 27 }), { crisp: r > 40 ? 34 : 60, reach: r > 40 ? 0.4 : 0.32, tiny: r > 40 ? 1.2 : 1.8 });
function face(id) {
  const [x, y, r, kind, { who = id, state, flip, behind } = {}] = FACES[id];
  return group(T.wreath(kind, x, y, r, { seed: 3 + x, behind }), portrait(who, x, y, r, { state, flip, ground: T.KINDS[kind].ground }));
}
// A strip of vellum with both ends folded back, as wide as its word.
function scroll(text, x, y, { size = NAME, pad = 8 } = {}) {
  const w = letters.estimateTextWidth(text, size, 0.46) / 2 + pad, h = size * 0.68, d = 2.4;
  const end = (s) => [[x + s * (w - 7), y - h + 5], [x + s * (w + 8), y - h + 4], [x + s * (w + 3), y + 5], [x + s * (w + 9), y + h + 4], [x + s * (w - 7), y + h + 4]], fold = (s) => [[x + s * (w - 7), y + h + 4], [x + s * w, y + h - 1], [x + s * (w - 7), y + h - 1]];
  return group(K.shape([...end(-1), end(-1)[0], ...end(1), end(1)[0]], "interior", "#cdb585"), f(P.joined([fold(-1), fold(1)]), "#7a6238", false), K.shape([[x - w, y - h + 1], [x - w * 0.45, y - h - d + 1], [x + w * 0.45, y - h - d + 1], [x + w, y - h + 1], [x + w, y + h], [x + w * 0.45, y + h - d + 1], [x - w * 0.45, y + h - d + 1], [x - w, y + h]], "interior", "#f6ebcd"));
}

// ---- what the books leave open ----
// A mother nobody can name: head and shoulders with nothing in them, in a broken ring.
const dashes = (x, y, r, n, w, tint) => group(times(n, (i) => { const a = (360 / n) * i, arc = times(4, (j) => P.polar(x, y, r, a + ((360 / n) * 0.62 * j) / 3)); return P.pen(arc, w, { tint, press: [1, 1] }); }));
function nobody(x, y, r, { ground = "#cfdcc9", tint = "#2f3d2a" } = {}) {
  const k = r / 33, bust = [[-25, 24], [-22, 14], [-15, 10], [-17, -4], [-13, -19], [0, -25], [13, -19], [17, -4], [15, 10], [22, 14], [25, 24]].map(([a, b]) => [x + a * k, y + b * k]);
  return group(f(P.circle(x, y, r, 18), ground), f(bust, shade(ground, 0.86)), l(bust, 2, tint, [1, 1]), dashes(x, y, r, 14, 3, tint));
}
// A face that was there once, for as long as somebody wore the old helm: his own, but only its lines.
const pale = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
function glimpse(who, x, y, r, { flip, ground = "#efe2c4" } = {}) {
  const art = portrait(who, x, y, r, { flip, ground, rim: null }), faint = (s) => (s.kind === "pen" ? s : { ...s, tint: pale(s.tint, ground, 0.8) });
  return group({ lines: art.lines, structures: art.structures.map(faint) }, P.pen([...P.circle(x, y, r, 20), P.circle(x, y, r, 20)[0]], 1.8, { tint: "#5a4636", press: [1, 1] }));
}
// Drops along a line that is only told or wondered at.
const drops = (at, r = 2.7, tint = GOLD.pale) => group(f(P.joined(at.map(([x, y]) => P.circle(x, y, r + 1, 8))), "#3a2a22", false), f(P.joined(at.map(([x, y]) => P.circle(x, y, r, 8))), tint, false));
const maybe = (line, { gap = 11 } = {}) => {
  const pts = K.smooth(line, 6), total = pts.slice(1).reduce((s, p, i) => s + K.dist(p, pts[i]), 0), n = Math.max(2, Math.round(total / gap));
  return drops(times(n, (i) => P.along(pts, (i + 0.5) / n).at));
};
// Somebody who has a part in the family only by hearsay hangs in a ring of the same drops.
const hearsay = (who, x, y, r, { flip, ground }) => group(portrait(who, x, y, r, { flip, ground, rim: null }), drops(times(Math.round((r * 6.28) / 10.5), (i, n) => P.polar(x, y, r + 3, (360 * i) / n))));

module.exports = { FACES, NAME, face, scroll, nobody, glimpse, maybe, hearsay };
