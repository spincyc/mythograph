// The four fields that the crossed swords part, as a shield is parted: night over the gray sword,
// the mist of the dead between the hilts, a river at evening between the points, and the forest
// where the promise was made below.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { eterne, gray, meet } = require("./oaths-swords");
const { group, times, dice } = K;
const { facet, strokes } = P;

const flat = (points, tint) => facet(points, tint, false);
const W = 1400, H = 960;
// What of an outline lies in one of the fields.
function within(points, field) {
  let out = points;
  const turn = Math.sign(field.reduce((s, [x, y], i) => { const [u, v] = field[(i + 1) % field.length]; return s + x * v - u * y; }, 0));
  field.forEach((a, i) => {
    const b = field[(i + 1) % field.length], side = (p) => turn * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])), from = out;
    out = [];
    from.forEach((p, n) => { const q = from[(n + 1) % from.length], s = side(p), t = side(q); if (s >= 0) out.push(p); if (s >= 0 !== t >= 0) out.push(P.lerp(p, q, s / (s - t))); });
  });
  return out;
}
// In the ink style every tint is a gray of at least a third, and pale words would drown on it. So the
// dark fields are laid lighter and then shaded twice, which gives the same color in the other styles.
const SHADE = [34, 22, 28], lifted = (tint) => "#" + [1, 3, 5].map((i, n) => Math.max(0, Math.min(255, Math.round((parseInt(tint.slice(i, i + 2), 16) - 0.4224 * SHADE[n]) / 0.5776))).toString(16).padStart(2, "0")).join("");
const shaded = (points) => times(2, () => P.shadow(points, false));
const NIGHT = ["#131d3d", "#1a274b", "#263760", "#45526c", "#6b7685", "#939ca4"], DUSK = ["#8b9cb2", "#69798f", "#525f77", "#434d66", "#3a4159"];

const stars = () => { const rnd = dice(21); return flat(P.joined(times(46, () => { const x = rnd(330, 1380), y = rnd(22, 190), r = rnd(0.9, 2); return P.diamond(x, y, r, r * 1.3); }).filter(([[x, y]]) => (y < gray.at(x, -150) || x > 1060) && !(x > 540 && x < 700 && y > 50) && !(x > 1050 && x < 1400 && y > 20 && y < 180))), "#c6dbec"); };
const night = () => group(
  flat([[0, 0], [W, 0], [W, eterne.at(W)], meet(), [0, gray.at(0)]], lifted(NIGHT[0])),
  [[-250, 1], [-170, 2], [-112, 3], [-72, 4], [-46, 5]].map(([v, i]) => flat([[0, gray.at(0, v)], meet(v, 0), meet(0, 0), [0, gray.at(0)]].map(([x, y]) => [x, Math.max(0, y)]), i < 4 ? lifted(NIGHT[i]) : NIGHT[i])).flatMap((band, i) => (i === 2 ? [band, shaded([[0, 0], [W, 0], [W, eterne.at(W)], meet(), [0, gray.at(0)]])] : [band])), stars());
const mist = () => group(
  flat([[0, gray.at(0)], meet(), [0, eterne.at(0)]], lifted(DUSK[4])), flat([[0, gray.at(0)], meet(), meet(120, 0), [0, gray.at(0, 120)]], lifted(DUSK[3])), shaded([[0, gray.at(0)], meet(), [0, eterne.at(0)]]),
  [[72, 2], [55, 1], [42, 0]].map(([v, i]) => flat([[0, gray.at(0)], meet(), meet(v, 0), [0, gray.at(0, v)]], DUSK[i])));

// The Greenflood, with the sun going down behind the other bank.
const LEVEL = 458;
function evening() {
  const rnd = dice(17), sky = ["#f6d57e", "#f1b352", "#e08a3c", "#c25f39", "#8f4244"], SUN = [1290, LEVEL - 6];
  return group(
    flat([meet(), [W, eterne.at(W)], [W, gray.at(W)]], sky[4]), [[330, 3], [262, 2], [190, 1], [120, 0]].map(([r, i]) => flat(within(K.arc(SUN[0], SUN[1], r * 1.15, r, 180, 360, 14), [meet(), [W, eterne.at(W)], [W, gray.at(W)]]), sky[i])), flat(K.arc(SUN[0], SUN[1], 46, 46, 180, 360, 12), "#fff1bd"),
    flat([[900, LEVEL + 10], [980, LEVEL - 8], [1050, LEVEL - 16], [1110, LEVEL - 9], [1180, LEVEL - 20], [1240, LEVEL - 12], [1310, LEVEL - 24], [1360, LEVEL - 15], [W, LEVEL - 22], [W, LEVEL + 10]], "#5f3340"),
    flat([[900, LEVEL + 2], [W, LEVEL], [W, gray.at(W)], meet()], "#2f5f86"), flat([[900, LEVEL + 2], [W, LEVEL], [W, LEVEL + 34], [1160, LEVEL + 40], [960, LEVEL + 24]], "#5b7f95"),
    strokes(times(17, (i) => { const y = LEVEL + 5 + i * 9.4, w = rnd(16, 40) * (1 + i * 0.03), x = SUN[0] + rnd(-16, 16); return [[x - w, y], [x + w, y + 0.6]]; }), 5, "#f1b352"), strokes(times(13, () => { const y = rnd(LEVEL + 14, LEVEL + 170), x = rnd(1050, 1390); return [[x - 20, y], [x + 18, y + 0.8]]; }), 2.2, "#8fb6de"));
}
const WOOD = ["#153a30", "#265a45", "#2f6a4e", "#1c4a3a", "#3d7a52", "#0f2c25"].map(lifted);
function wood() {
  const trunk = (x, w, lean, top, i) => flat([[x - w * 1.5, 912], [x - w * 0.6, 870], [x - w * 0.5 + lean, top], [x + w * 0.5 + lean, top], [x + w * 0.7, 868], [x + w * 1.7, 912]], WOOD[i]);
  const bough = (x, y, long, up, i) => flat(P.limb([[x, y], [x + long * 0.5, y - up * 0.7], [x + long, y - up]], [7, 4, 0.6]), WOOD[i]), rnd = dice(31);
  const leaves = (x, y, r, n, i) => flat(P.joined(times(n, () => { const a = rnd(0, 6.28), d = r * Math.sqrt(rnd(0, 1)), px = x + Math.cos(a) * d * 1.7, py = y + Math.sin(a) * d * 0.7, q = rnd(4, 8), t = rnd(-0.6, 0.6); return [[px - q, py + t * q], [px, py - q * 0.42], [px + q, py - t * q], [px, py + q * 0.42]]; })), WOOD[i]);
  return group(
    flat([[0, eterne.at(0)], meet(), [W, gray.at(W)], [W, H], [0, H]], WOOD[1]),
    [[330, 10, 8, 700, 2], [470, 11, -6, 640, 2], [560, 9, 5, 620, 2], [718, 12, 6, 570, 2], [830, 9, -4, 540, 2], [930, 12, 4, 540, 2], [1040, 9, -6, 560, 2], [1120, 12, 5, 600, 2], [1196, 9, -5, 620, 2]].map((t) => trunk(...t)),
    [[454, 15, 6, 640, 3], [650, 20, -7, 580, 3], [1262, 17, 6, 620, 3], [1342, 25, -8, 658, 0]].map((t) => trunk(...t)),
    bough(650, 816, 70, 5, 3), bough(646, 760, 58, 22, 3), bough(646, 735, -52, 26, 3), bough(1262, 760, -50, 20, 3), bough(1338, 742, -64, 30, 0), bough(1262, 726, 44, 24, 3), leaves(700, 736, 20, 9, 3), leaves(592, 706, 18, 8, 3), leaves(1208, 738, 16, 8, 3), leaves(1274, 712, 26, 12, 0), leaves(1366, 716, 24, 10, 0),
    flat([[0, 866], [120, 884], [300, 875], [460, 885], [640, 878], [800, 888], [980, 880], [1140, 890], [1290, 878], [W, 886], [W, H], [0, H]], WOOD[0]),
    flat(P.joined(times(30, (i) => { const x = 850 + i * 18.4 + rnd(-6, 6), h = rnd(9, 24), s = rnd(-8, 8); return [[x - 4, 894], [x + s, 894 - h], [x + 4, 894]]; })), WOOD[0]), flat([[700, 947], [860, 934], [960, 926], [1130, 930], [1290, 916], [W, 922], [W, H], [700, H]], WOOD[5]), shaded([[0, eterne.at(0)], meet(), [W, gray.at(W)], [W, H], [0, H]]));
}
// What the book does not tell runs into mist: at the pommel of the gray sword, and at the point of the black one.
const drift = (from, tint, fingers) => group(fingers.map(([y, to, w, bow]) => facet(P.limb([[from, y + bow], [from + (to - from) * 0.36, y + bow * 0.4], [from + (to - from) * 0.72, y - bow * 0.3], [to, y - bow]], [w, w * 0.95, w * 0.55, 0.6]), tint)));
const unknown = () => group(
  drift(1420, "#8493aa", [[172, 1222, 34, 4], [206, 1160, 36, -5], [242, 1188, 38, 6], [274, 1250, 28, -4]]), drift(1420, "#aebbc8", [[162, 1286, 22, -3], [192, 1226, 32, 5], [228, 1206, 34, -4], [262, 1278, 28, 5]]), drift(1420, "#dbe4e9", [[180, 1312, 26, 4], [214, 1260, 34, -3], [246, 1306, 26, 5]]),
  drift(-20, "#9fb0c2", [[52, 92, 26, 4], [96, 66, 26, -4], [138, 104, 26, 5], [174, 62, 20, -3]]), drift(-20, "#c9d5dd", [[72, 58, 24, -3], [116, 78, 24, 4], [152, 50, 20, -4]]), drift(-20, "#eef3f4", [[94, 40, 20, 3], [132, 44, 18, -3]]));

module.exports = { shaded, lifted, night, mist, evening, wood, unknown, flat };
