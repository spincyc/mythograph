// The cathedral of Jaggonath and the vault under it. White marble, arches and buttresses, far taller than the town, built at
// the height of the Revival. No ward guards its doors and nothing flashes from its spires, and it stands (BSR Ch. 1 and 5).
"use strict";

const L = require("./phase-light");
const T = require("./phase-town");
const H = require("./phase-folk");
const { K, P, C, group, times, dice, strokes, f, flat, l, many, quad, GROUND, IVORY: W, ROCK } = L;
const { GOLD } = C.TINT;

const M = 960, BASE = 592, lancet = (x, y, w, h) => [[x - w / 2, y], [x - w / 2, y - h * 0.66], [x - w * 0.3, y - h * 0.88], [x, y - h], [x + w * 0.3, y - h * 0.88], [x + w / 2, y - h * 0.66], [x + w / 2, y]];
function spire(x, y, w, h) {
  const a = w / 2;
  return group(flat(quad(x - a, y, w, BASE - y), W.pale), flat(quad(x - a, y, w * 0.3, BASE - y), W.white), flat(quad(x + a * 0.36, y, a * 0.64, BASE - y), W.mid), flat(lancet(x, y + 62, w * 0.34, 46), W.dark), flat([[x - a * 1.24, y + 2], [x, y - h], [x + a * 1.24, y + 2]], W.white), flat([[x + a * 0.16, y + 2], [x, y - h], [x + a * 1.24, y + 2]], W.mid), flat(quad(x - a * 1.3, y, w * 1.3, 5), W.mid),
    [-1, 1].map((s) => flat([[x + s * a - 3, y], [x + s * a, y - 17], [x + s * a + 3, y]], s < 0 ? W.white : W.mid)));
}
function cathedral() {
  const front = [[918, BASE], [918, 384], [M, 300], [1002, 384], [1002, BASE]], view = quad(937, 378, 46, 84);
  return group(spire(874, 440, 24, 74), spire(1046, 440, 24, 74), flat([[884, 500], [920, 404], [920, 440], [890, 520]], W.mid), flat([[1036, 500], [1000, 404], [1000, 440], [1030, 520]], W.dark), flat([[884, BASE], [884, 494], [920, 470], [1000, 470], [1036, 494], [1036, BASE]], W.pale), flat([[M, BASE], [M, 470], [1000, 470], [1036, 494], [1036, BASE]], W.mid), [898, 1022].map((x) => flat(lancet(x, 574, 14, 58), x < M ? W.dark : W.deep)),
    spire(912, 372, 30, 118), spire(1008, 372, 30, 118), flat(front, W.white), flat([[984, BASE], [984, 348], [1002, 384], [1002, BASE]], W.pale), l([[914, 388], [M, 296], [1006, 388]], 5, W.mid, [1, 1]),
    flat(lancet(M, 466, 58, 128), W.dark), flat(lancet(M, 462, 48, 118), "#c98a44"), T.glowIn(view, 950, 392, [[44, "#e8b05c"], [26, "#f8d894"]]), T.through(H.patriarch(966, 502), view), strokes([[[M, 346], [M, 372]], [[937, 384], [983, 384]]], 2.2, W.dark), flat(quad(930, 462, 60, 5), W.mid),
    [[74, 104, W.mid], [60, 94, W.dark], [48, 84, "#8a5230"], [34, 72, "#d99a4c"], [20, 58, "#f8d894"]].map(([w, h, t]) => flat(lancet(M, BASE, w, h), t)), strokes([[[M - 33, BASE - 58], [M, BASE - 100]], [[M + 33, BASE - 58], [M, BASE - 100]]], 2, W.white),
    flat([[M - 4, 300], [M, 226], [M + 4, 300]], W.white), flat([[M, 300], [M, 226], [M + 4, 300]], W.mid),
    flat([[862, GROUND], [864, 605], [872, 605], [874, 598], [882, 598], [884, BASE], [1036, BASE], [1038, 598], [1046, 598], [1048, 605], [1056, 605], [1058, GROUND]], W.pale), strokes([[[866, 605.6], [1054, 605.6]], [[876, 598.6], [1044, 598.6]]], 2, W.mid));
}

// Deep in the foundation the earth-fae is thin, and there is no dark fae where there should be some. What is left of the
// Holy War fills the room with gold: a shield, a scrap of cloth, a bit of rusted metal, and one flask (BSR Ch. 13).
const ROOM = [[862, 934], [862, 846], [878, 812], [914, 788], [962, 780], [1010, 788], [1046, 812], [1062, 846], [1062, 934]];
function vault() {
  const [x, y] = [972, 846], r = dice(8), niche = (a, b) => group(flat(lancet(a, b, 24, 38), "#7a4a1c"), flat(lancet(a, b - 1, 18, 32), "#ffe08a"));
  return group(flat(ROOM.map(([a, b]) => [962 + (a - 962) * 1.05, 860 + (b - 860) * 1.07]), ROCK.pale), flat(ROOM, "#5a3413"), [[112, "#8a5519"], [84, "#b87a22"], [58, "#dca23a"], [34, "#f6cf6a"]].map(([k, t]) => flat(C.inside(K.ring(x, y, k, k * 0.86, 24), ROOM), t)),
    l([[866, 846], [890, 806], [962, 784]], 3, "#6d4216", [1, 0.6]), l([[1058, 846], [1034, 806], [962, 784]], 3, "#6d4216", [1, 0.6]), niche(886, 884), niche(1040, 884), f([[880, 870], [892, 868], [890, 882], [882, 880]], "#a8623c"), f(P.circle(1040, 873, 6, 10), "#8a5519"), l([[1040, 868], [1040, 878]], 1.6, "#fff6d2", [1, 1]),
    many(times(34, () => { const a = r(0, 6.28), k = r(22, 88); return P.diamond(x + Math.cos(a) * k, y + Math.sin(a) * k * 0.7 - 4, r(1, 2.2)); }).filter((p) => p[0][1] > 794 && p[0][1] < 915), "#fff6d2"),
    flat(quad(862, 926, 200, 8), "#3b210d"), H.fire(930, 1004, 928));
}

module.exports = { cathedral, vault };
