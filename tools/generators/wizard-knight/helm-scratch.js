// People scratched into the iron with a point: the cast of the set as pale lines and nothing else.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { MADDER } = require("./common");
const { group, dice, offset, dist } = K;
const { facet, pen } = P;

const GROUND = "#0d0808", LINE = "#cbbca3";
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;

// The outline of every form with the iron inside it, so that a near arm still hides the body
// behind it. A point cuts in short straight strokes and presses unevenly, so nothing is curved
// and the inner edge wanders. Shading is left out.
function scratch(part, { seed = 1, w = 1.15, tint = LINE, least = 14 } = {}) {
  const rnd = dice(seed), out = [];
  for (const s of part.structures) {
    const size = area(s.points);
    if (s.kind === "pen") { if (size > 1) out.push({ ...s, tint }); continue; }
    if (s.kind === "facet" && size > 2 && size < 11 && s.tint !== MADDER.pale) out.push({ ...s, tint });
    if (s.kind !== "interior" || size < least) continue;
    const pts = s.points, thin = size < 60 ? 0.62 : 1;
    let inner = offset(pts, w * thin);
    if (area(inner) > size) inner = offset(pts, -w * thin);
    out.push({ kind: "facet", points: pts, tint });
    out.push({ kind: "facet", points: inner.map(([x, y]) => [x + rnd(-0.42, 0.42) * w * thin, y + rnd(-0.42, 0.42) * w * thin]), tint: GROUND });
  }
  return { structures: out, lines: [] };
}
// A swan with its wings up, as it stands on Svon's shield, 28 units across. After the sally
// it has one wing left (II p. 864).
const swan = (tint, whole = true, make = facet) => group([-1, whole && 1].filter(Boolean).map((d) => make([[d * 3.4, 3], [d * 6, -5], [d * 11.4, -10], [d * 13.6, -14], [d * 14, -4], [d * 11.6, 3], [d * 7, 8], [d * 3, 8]], tint)), make([[0, 13], [-3.6, 9], [-3.4, 1], [-1, -4], [-2.6, -9], [-1.6, -14], [2.4, -15.4], [5.4, -13], [9, -11.2], [4.6, -10.8], [2, -12], [0.8, -9.6], [2.8, -4], [3.8, 2], [3.4, 9]], tint));
const F = (points, tint) => P.soft(points, tint || "#808080");
const HALF = [[-11, -13], [0, -15], [3.6, -14.4], [0.6, -8], [4.4, -3], [0, 2.6], [3, 8], [-0.6, 15.4], [-8, 8], [-11.4, -2]];
const halfShield = (x, y, scale, seed) => group(scratch(K.place(F(HALF), x, y, { scale }), { seed }), K.place(swan(LINE, false), x - 2.2 * scale, y + 0.6 * scale, { scale: 0.56 * scale }));
// The old helm: no crest, no ornament, and marks about the eyes (II p. 778).
const helm = (x, y, scale, turn = 0) => K.place(group(F([[-22, 24], [-24, -4], [-17, -24], [0, -32], [17, -24], [24, -4], [22, 24], [8, 30], [-8, 30]]), F([[-19, -4], [-8, -7], [-3, -6], [-2.4, 3], [0, 6], [2.4, 3], [3, -6], [8, -7], [19, -4], [18, 2], [8, 4], [0, 8], [-8, 4], [-18, 2]]), P.strokes([[[-17, -10], [-15, -14]], [[-12, -11], [-10.4, -15]], [[-7, -12], [-6, -16]], [[7, -12], [6, -16]], [[12, -11], [10.4, -15]], [[17, -10], [15, -14]], [[-14, 7], [-13, 11]], [[-9, 8], [-8.4, 12]], [[14, 7], [13, 11]], [[9, 8], [8.4, 12]], [[0, -31], [0, -13]]], 1.3), P.strokes([[[-8, 17], [-8, 22]], [[-3, 18], [-3, 23]], [[3, 18], [3, 23]], [[8, 17], [8, 22]]], 1.6)), x, y, { scale, turn });
const log = (x, y) => F([[x - 46, y - 22], [x - 44, y - 29], [x + 44, y - 29], [x + 47, y - 22], [x + 44, y - 13], [x - 43, y - 13]]);
const waves = (x, y, tint = LINE) => group([[0, 46], [9, 62], [19, 40]].map(([dy, w], i) => pen([[x - w, y + dy], [x - w * 0.62, y + dy - 3], [x - w * 0.24, y + dy + 1.4], [x + w * 0.16, y + dy - 3], [x + w * 0.58, y + dy + 1.2], [x + w, y + dy - 1.6]], 1.8 - i * 0.3, { tint, press: [0.3, 0.2] })));
const person = (who, seed, at, more) => scratch(C.person(who, { fine: false, ...at }), { seed, ...more });

module.exports = { scratch, person, swan, halfShield, helm, waves, log, GROUND, LINE };
