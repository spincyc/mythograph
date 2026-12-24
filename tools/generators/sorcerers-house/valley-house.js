// The Black House from the road, by night, with the porch where the leg lies, and the smaller
// houses along Riverpath Road and in Martha's street.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { NIGHT, ICE, BEYOND, mix, opalFringe } = require("./common");
const { flat, box, band } = require("./valley-ground");
const { bars } = require("./house-walls");
const { group, times, lerp } = { ...K, ...P };
const { facet, strokes } = P;

const LAMP = "#ffd98a", GLASS = "#26242a", SIDE = "#b5aea3", BLOOD = "#c2243f";
// The four corners of a wall, and a point on it from 0, 0 at the top left to 1, 1.
const wall = ([a, b, c, d]) => (u, v) => lerp(lerp(a, b, u), lerp(d, c, u), v);
const pane = (at, u, v, w, h) => [at(u, v), at(u + w, v), at(u + w, v + h), at(u, v + h)];

/** A leg, white with a little carmine, from the hip end at 0, 0 to the toes at 31, 0. */
const leg = () => group(facet([[-1, -4.6], [6, -5.4], [13, -3.8], [18, -4.4], [25, -2.6], [27.6, -6.4], [30.4, -7.6], [31.6, -5.6], [30, 1.2], [27, 1.8], [18, 2], [13, 1.6], [6, 3.6], [-1, 3.4]], "#fdfaf4"), facet([[-1, 1.2], [6, 1.4], [13, 0.2], [18, 0.4], [28, 0], [27, 1.8], [18, 2], [13, 1.6], [6, 3.6], [-1, 3.4]], "#cfc6c4"),
  facet([[-2.6, -4.4], [-0.6, -5], [2.4, -3.6], [1.2, -1.6], [3, 0], [0.8, 1.4], [1.8, 3.4], [-1.6, 3.6], [-3.4, 0]], BLOOD));
const strayLeg = (x, y, scale, turn = 0, flip = false) => K.place(opalFringe(leg(), { d: 1.5, least: 5 }), x, y, { scale, turn, flip });

/** The water opens where it falls in. */
const splash = (x, y) => group(facet(K.ring(x + 14, y - 2, 40, 13, 14), "#f3fbf4"), facet(K.ring(x + 14, y - 2, 34, 10, 14), "#8b857d"), facet(K.ring(x + 14, y - 1, 24, 6.4, 12), "#6f6a64"), facet(P.joined([[-18, -14, 3], [-6, -24, 2.4], [40, -26, 2.6], [52, -12, 3], [22, -34, 2]].map(([dx, dy, r]) => P.drop(x + dx, y + dy, r))), "#f3fbf4", false));

// The same house as on the sheet that cuts it open, seen from the road: white boards, a low broad
// gable at the side with a boarded window in it, one capped chimney on the front slope, a porch
// along the front, a low wing behind, and the garage apart from it.
const FOOT = 668, FRONT = [478, 650], TALL = 112, DEEP = [92, -40]; // foot and ends of the front wall
const DOOR = 569, DECK = [DOOR - 9, FOOT + 9]; // the middle of the door, and the boards two steps before it
const ROOF = "#8f8a80", EDGE = "#b9b4a7", PLANK = "#d2c8b2", SHADY = "#d9d4c8";
/** A window on a wall: a frame, dark panes, and a bar. boards nails it up. */
function sash(at, u, v, w, h, { boards, light } = {}) {
  const inner = pane(at, u, v, w, h), mid = (a, b) => lerp(a, b, 0.5);
  return group(flat(pane(at, u - w * 0.13, v - h * 0.1, w * 1.26, h * 1.2), EDGE), flat(inner, light ? LAMP : GLASS),
    boards ? bars([0.2, 0.5, 0.82].map((k, i) => [at(u - w * 0.2, v + h * (k + (i - 1) * 0.06)), at(u + w * 1.2, v + h * (k - (i - 1) * 0.06))]), 4.4, PLANK) : bars([[mid(inner[0], inner[1]), mid(inner[3], inner[2])], [mid(inner[0], inner[3]), mid(inner[1], inner[2])]], 1.3, SHADY));
}
function blackHouse() {
  const [x0, x1] = FRONT, [dx, dy] = DEEP, eave = FOOT - TALL, apex = [x1 + dx / 2, eave + dy / 2 - 42], ridge = [x0 + dx / 2, apex[1]];
  const f = wall([[x0, eave], [x1, eave], [x1, FOOT], [x0, FOOT]]), s = wall([[x1, eave], [x1 + dx, eave + dy], [x1 + dx, FOOT + dy], [x1, FOOT]]), chimney = [548, 492];
  return group(
    // The lawn, the drive and the walk to the steps.
    facet([[398, 632], [470, 604], [640, 592], [786, 596], [838, 634], [824, 690], [780, 716], [600, 723], [470, 721], [398, 700]], NIGHT.sky[3]), flat([[396, 689], [450, 689], [458, 717], [394, 717]], NIGHT.slate),
    // The garage for three cars. One of its doors stands open and the largest car is out.
    flat([[386, 650], [396, 630], [448, 630], [458, 650]], "#cbc4ba"), box(390, 650, 64, 40, ICE.white), flat(P.joined([0, 1].map((i) => K.box(394 + i * 20, 658, 16, 32))), SIDE), box(434, 658, 16, 32, "#17161a"), strokes([0, 1].flatMap((i) => [666, 674, 682].map((y) => [[395 + i * 20, y], [409 + i * 20, y]])), 1, NIGHT.dust),
    // The wing behind, with the small side door.
    flat([[x1 + dx, FOOT + dy], [x1 + dx + 27, FOOT + dy - 12], [x1 + dx + 27, FOOT + dy - 64], [x1 + dx, FOOT + dy - 62]], SHADY), flat([[x1 + dx - 2, FOOT + dy - 60], [x1 + dx - 2, FOOT + dy - 67], [x1 + dx + 32, FOOT + dy - 69], [x1 + dx + 32, FOOT + dy - 62]], ROOF), flat([[752, 624], [762, 619.6], [762, 588], [752, 591]], GLASS),
    // The white walls and the gable.
    flat([s(0, 0), apex, s(1, 0), s(1, 1), s(0, 1)], SHADY), strokes(times(12, (i) => [s(0.01, (i + 0.6) / 12), s(0.99, (i + 0.6) / 12)]), 0.9, EDGE), flat([f(0, 0), f(1, 0), f(1, 1), f(0, 1)], ICE.white), strokes(times(6, (i) => [f(0.01, (i + 0.7) / 13), f(0.99, (i + 0.7) / 13)]), 0.9, ICE.clap),
    flat([[x0 - 9, eave + 5], [x1 + 5, eave + 5], [apex[0] + 2, apex[1] - 3], [ridge[0] - 4, ridge[1] - 3]], ROOF), strokes(times(4, (i) => { const t = (i + 1) / 5; return [lerp([x0 - 7, eave + 4], ridge, t), lerp([x1 + 3, eave + 4], apex, t)]; }), 1.1, "#77726a"), flat([[x1 + 5, eave + 5], [apex[0] + 2, apex[1] - 5], [x1 + dx + 8, eave + dy + 5], [x1 + dx + 8, eave + dy - 1], [apex[0] + 1, apex[1] - 11], [x1 + 3, eave - 1]], "#77726a"),
    // The chimney.
    box(chimney[0], chimney[1], 19, 42, SHADY), box(chimney[0], chimney[1], 6, 42, "#aaa598"), box(chimney[0] - 3, chimney[1] - 5, 25, 6, ICE.white), strokes([9, 18, 27].map((y) => [[chimney[0], chimney[1] + y], [chimney[0] + 19, chimney[1] + y]]), 0.8, "#8b867b"),
    // The windows. A few are nailed up, one has a lamp behind it, and one looks out on another country.
    sash(f, 0.06, 0.11, 0.11, 0.23, { boards: true }), sash(f, 0.32, 0.11, 0.11, 0.23), sash(f, 0.84, 0.11, 0.11, 0.23), K.place(opalFringe(flat(pane(f, 0.58, 0.09, 0.12, 0.27), "#dff5ea"), { d: 2.6, least: 4 }), 0, 0), bars([[f(0.64, 0.09), f(0.64, 0.36)], [f(0.58, 0.22), f(0.7, 0.22)]], 1.3, BEYOND.forest[2]),
    sash(s, 0.14, 0.12, 0.17, 0.22), sash(s, 0.46, 0.12, 0.17, 0.22, { boards: true }), sash(s, 0.76, 0.12, 0.17, 0.22), sash(s, 0.2, 0.58, 0.18, 0.24, { light: true }), sash(s, 0.62, 0.58, 0.18, 0.24),
    sash(wall([[684, 516], [710, 505], [710, 526], [684, 537]]), 0.08, 0.02, 0.84, 0.94, { boards: true }),
    porch(f));
}
// The path round the house and through the wood to the bank.
const trail = (line) => facet(band(line, 22), NIGHT.sky[4]);
function porch(f) {
  const [x0, x1] = FRONT, a = x0 - 16, b = x1 - 16, deck = FOOT + 15, top = deck - 50, [m] = DECK, post = (x, y = deck) => K.box(x - 1.9, y - 50, 3.8, 50), rail = (p, q, n) => [[[p[0], p[1] - 20], [q[0], q[1] - 20]], ...times(n, (i) => { const [x, y] = lerp(p, q, (i + 0.5) / n); return [[x, y - 20], [x, y]]; })];
  return group(
    // The boards, the open door and its light, and a window at either hand.
    flat([[x0, FOOT], [x1, FOOT], [b, deck], [a, deck]], "#8d877f"), flat([[x0, FOOT - 48], [x1, FOOT - 48], [x1, FOOT], [x0, FOOT]], mix(ICE.white, NIGHT.slate, 0.34)), box(DOOR - 16, FOOT - 47, 32, 47, ICE.white), box(DOOR - 13, FOOT - 44, 26, 44, LAMP), flat([[DOOR - 13, FOOT], [DOOR + 13, FOOT], [DOOR + 14, deck], [DOOR - 42, deck]], "#b99b63"),
    sash(f, 0.1, 0.64, 0.17, 0.22), sash(f, 0.78, 0.64, 0.15, 0.22),
    flat([[a, deck], [b, deck], [b, deck + 9], [a, deck + 9]], SHADY), flat([[b, deck], [x1, FOOT], [x1, FOOT + 9], [b, deck + 9]], "#aaa598"),
    // Four steps down, with the light on them.
    [0, 1, 2].map((i) => group(box(m - 27 - i * 3, deck + 6 + i * 5, 54 + i * 6, 5, i % 2 ? SHADY : ICE.white))),
    bars([...rail([a + 2, deck], [m - 36, deck], 8), ...rail([m + 36, deck], [b - 2, deck], 5), ...rail([b, deck], [x1 - 2, FOOT + 1], 2)], 1.3, ICE.white), flat(P.joined([post(a + 2), post(m - 36), post(m + 36), post(b - 1), post(x1 - 1, FOOT + 1)]), ICE.white),
    flat([[a - 7, top], [x0 - 2, FOOT - 64], [x1 + 4, FOOT - 64], [b + 7, top]], ROOF), box(a - 7, top - 1, b - a + 14, 4.4, ICE.white), flat([[b + 7, top - 1], [x1 + 4, FOOT - 65], [x1 + 4, FOOT - 61], [b + 7, top + 3.4]], SHADY));
}

module.exports = { blackHouse, trail, splash, strayLeg, LAMP, GLASS, SIDE, BLOOD, DECK };
