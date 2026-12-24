// The wood of "Under the Roof of the Forest": the sky by moonlight, the black lid of leaves that lies over the whole
// sheet, the trunks that carry it, the ground, and the cold blue fire that runs in the roots.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const { mix, inside } = require("./cast");
const { group, times, dice } = K;
const { glow, pen, strokes, lerp } = P;

const whole = (pts) => pts.map(([x, y]) => [Math.round(x), Math.round(y)]);
const f = (pts, t) => P.facet(pts, t);
const flat = (pts, t) => P.facet(pts, t, false);
const l = (pts, w, tint, press = [0.3, 0.3]) => pen(pts, w, { tint, press });
const rough = (pts, seed, by = 7, depth = 3) => S.broken(pts, { rough: by, depth, seed });
const many = (rings, t) => rings.length > 0 && flat(whole(P.joined(rings)), t);

const LEAF = { black: "#090c13", dark: "#151c29", mid: "#222f42", moon: "#7fa3c8", rot: "#3b3523", dry: "#6a5f3a" };
const MIST = ["#0b1328", "#13213f", "#1f3559", "#33527d", "#5578a3", "#86a5c6", "#b3c9de"];
const COLD = { deep: "#123a66", mid: "#1f6aa8", blue: "#3fa4e2", light: "#c4ecff" };
const ROT = { mold: "#8d8f5a", pale: "#c0bd8a", dark: "#2a291d" };
const DOMINA = [112, 84, 30];

// The upper and the lower side of the lid, and the ground, from the left edge to the right one.
const TOP = [[0, 258], [60, 246], [130, 264], [210, 244], [300, 250], [390, 236], [480, 246], [560, 230], [640, 240], [720, 234], [800, 246], [880, 236], [970, 250], [1060, 246], [1150, 268], [1240, 262], [1320, 286], [1400, 280]];
const UNDER = [[0, 380], [70, 372], [150, 366], [240, 398], [330, 388], [430, 380], [530, 392], [620, 396], [760, 396], [850, 390], [930, 372], [1010, 392], [1090, 374], [1180, 384], [1270, 360], [1340, 374], [1400, 352]];
const GROUND = [[0, 680], [36, 677], [90, 678], [136, 682], [160, 694], [200, 700], [250, 698], [290, 686], [340, 683], [430, 690], [510, 688], [540, 646], [566, 628], [846, 628], [880, 640], [985, 650], [1040, 672], [1140, 682], [1240, 674], [1330, 682], [1400, 676]];
const top = rough(TOP, 21, 9, 3), low = rough(UNDER, 22, 12, 3), ground = rough(GROUND, 12, 3, 3);
const groundAt = (x) => K.heightAt(ground, x), lidAt = (x) => K.heightAt(low, x), topAt = (x) => K.heightAt(top, x);

function sky() {
  const rnd = dice(4), n = MIST.length, h = 296, wave = (i) => { const p = rnd(0, 6), y = 6 + (h * i) / n; return times(11, (k) => [k * 140, y + Math.sin(k * 0.95 + p) * 11]); };
  const stars = times(50, () => [rnd(12, 1388), rnd(10, 150), rnd(0.8, 1.7)]).filter(([x, y]) => Math.hypot(x - 700, y - 100) > 110 && Math.hypot(x - DOMINA[0], y - DOMINA[1]) > 50);
  return group(flat(K.box(0, 0, 1400, 400), MIST[0]), times(n - 1, (i) => f([...wave(i + 1), [1400, 400], [0, 400]], MIST[i + 1])), flat(P.joined(stars.map(([x, y, r]) => P.diamond(x, y, r, r * 1.4))), "#e4edf6"));
}
const domina = () => group(S.pool(DOMINA[0], DOMINA[1], 84, "#8fb4de", { rings: 3 }), f(P.circle(...DOMINA, 18), "#f1f5f8"), f([[92, 78], [102, 66], [114, 72], [108, 88], [96, 92]], "#cdd8e4"), f([[118, 94], [130, 88], [132, 100], [122, 106]], "#cdd8e4"));
// The mountains of the north stand out of the mist like islands.
function islands() {
  const peak = (pts, seed, t, light) => { const line = rough(pts, seed, 8, 2); return group(flat([...line, [pts.at(-1)[0], 300], [pts[0][0], 300]], t), light && f(light, "#8fadcb")); };
  return group(peak([[180, 236], [226, 206], [262, 178], [300, 206], [350, 236]], 3, "#46648d", [[262, 180], [248, 196], [236, 216], [252, 212], [262, 200]]), peak([[380, 240], [420, 200], [452, 158], [492, 198], [548, 240]], 5, "#36527a", [[452, 160], [436, 184], [418, 214], [440, 206], [452, 186]]),
    peak([[840, 240], [890, 196], [934, 152], [974, 186], [1034, 240]], 7, "#36527a", [[934, 154], [914, 178], [896, 208], [918, 200], [934, 180]]), peak([[1080, 250], [1124, 214], [1166, 176], [1214, 208], [1270, 250]], 9, "#46648d", [[1166, 178], [1148, 198], [1134, 222], [1154, 216], [1166, 200]]));
}

// ---- leaves ----
const leaf = (x, y, a, s, w = 0.24) => { const c = Math.cos(a) * s, d = Math.sin(a) * s; return [[x, y], [x + c * 0.45 - d * w, y + d * 0.45 + c * w], [x + c, y + d], [x + c * 0.45 + d * w, y + d * 0.45 - c * w]]; };
// The rim of the lid as one line: leaf beside leaf, all of them pointing out.
function fringe(line, dir, seed, [least, most], step) {
  const rnd = dice(seed), out = [], n = Math.round(1400 / step);
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step, a = (dir * Math.PI) / 2 + rnd(-0.75, 0.75), s = rnd(least, most) * (rnd(0, 1) > 0.86 ? 1.5 : 1), y = K.heightAt(line, x), [b, p, q, r] = leaf(x, y - dir * 5, a, s, 0.26);
    out.push(...(p[0] < r[0] ? [p, q, r] : [r, q, p]), [x + step * 0.5, y - dir * 6]);
  }
  return out;
}
// Sprays of leaves on a twig.
const sprays = (n, seed, where, size) => { const rnd = dice(seed); return times(n, () => { const p = where(rnd); if (!p) return []; const a = rnd(-0.5, 0.5) + (rnd(0, 1) > 0.5 ? Math.PI : 0), s = rnd(...size); return [-0.62, 0, 0.62].map((d, i) => leaf(p[0] + rnd(-3, 3), p[1] + rnd(-3, 3), a + d, s * (i === 1 ? 1.15 : 0.9))); }).flat(); };
const calm = ([x, y]) => x > 300 && x < 646 && y > 258 && y < 376;
const within = (rnd, x0 = 0, x1 = 1400) => { const x = rnd(x0, x1), t = rnd(0.08, 0.92), y = topAt(x) + (lidAt(x) - topAt(x)) * t; return calm([x, y]) ? null : [x, y]; };

function lid() {
  const rnd = dice(17), up = fringe(top, -1, 31, [12, 22], 11), down = fringe(low, 1, 32, [12, 24], 12);
  return group(flat(whole([[0, 300], ...up, [1400, 300], ...down.reverse()]), LEAF.black),
    many(sprays(50, 5, (r) => within(r, 0, 1120), [14, 24]), LEAF.dark), many(sprays(26, 6, (r) => within(r, 0, 1060), [12, 20]), LEAF.mid),
    // Branches twisted into one another hold the dead leaves.
    many(times(15, (i) => { const x = 20 + i * 96 + rnd(-20, 20), y = topAt(x) + rnd(30, 96), s = rnd(0, 1) > 0.5 ? 1 : -1; return x > 230 && x < 640 ? null : P.limb(K.smooth([[x - 74, y + s * 26], [x - 24, y - s * 4], [x + 30, y + s * 6], [x + 84, y - s * 24]], 30), [2, 5, 7, 8, 6, 4, 2]); }).filter(Boolean), LEAF.dark),
    many(sprays(20, 7, (r) => within(r, 1080, 1400), [12, 22]), LEAF.rot), many(sprays(12, 8, (r) => within(r, 1130, 1400), [10, 17]), LEAF.dry),
    // Moonlight lies only on the uppermost leaves.
    many(times(96, (i) => { const x = i * 14.6 + rnd(-6, 6); return leaf(x, topAt(x) + rnd(-3, 8), -Math.PI / 2 + rnd(-1.2, 1.2), rnd(8, 18), 0.2); }), LEAF.moon));
}
// Rings that lie over one another must run the same way round, or they cut holes in each other.
const turned = (ring) => (ring.reduce((a, p, i) => { const q = ring[(i + 1) % ring.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? ring.slice().reverse() : ring);
// Where the lid is thin the sky stands in it, in chinks between the leaves: [x, y, half width, half height, how many, largest].
const HOLES = [[72, 312, 42, 56, 20, 19], [204, 314, 38, 54, 18, 18], [924, 306, 42, 56, 20, 18]];
const chinks = ([x, y, w, h, n, big], seed) => { const r = dice(seed); return times(n, (i) => { const a = i * 2.4, d = Math.sqrt((i + 0.4) / n), s = big * (1.05 - d * 0.75) * r(0.75, 1.15), t = r(0, 3.1), cx = x + Math.cos(a) * d * w, cy = y + Math.sin(a) * d * h, m = i % 3 ? 5 : 6; return turned(times(m, (k) => { const b = (k / m) * 6.283 + r(-0.35, 0.35), u = Math.cos(b) * s * r(0.7, 1.1), v = Math.sin(b) * s * r(0.32, 0.6); return [cx + u * Math.cos(t) - v * Math.sin(t), cy + u * Math.sin(t) + v * Math.cos(t)]; })); }); };
const holes = () => many(HOLES.slice(0, 2).flatMap((h, i) => chinks(h, 50 + i)), "#8fb0d0");
const beam = ([a, b], [c, d], t = "#a9cbe8") => [0, 0.2, 0.4].map((k) => glow([lerp(a, b, k / 2), lerp(b, a, k / 2), lerp(d, c, k / 2), lerp(c, d, k / 2)], t));

// Light about a lamp, a torch or a pale thing. It ends on the ground under it.
const halo = (x, y, r, tint, rings = 3, floor = groundAt(x) + 3) => times(rings, (i) => { const k = 1 - i / (rings + 0.7); return glow(whole(P.ellipse(x, y, r * k, r * k, 14).map(([a, b]) => [a, Math.min(b, floor)])), tint); });

// ---- the dark under it ----
function under() {
  const far = (n, seed, t, w0, w1) => { const r = dice(seed); return flat(whole(P.joined(times(n, (i) => { const x = (1400 * (i + r(0, 1))) / n, w = r(w0, w1), s = r(-18, 18); return [[x - w * 0.6 + s, 340], [x + w * 0.6 + s, 340], [x + w * 0.42, 540], [x + w * 1.1, 710], [x - w * 1.1, 710], [x - w * 0.42, 540]]; }))), t); };
  return group(flat(K.box(0, 320, 1400, 390), "#0f1726"), f([[0, 470], [200, 440], [480, 460], [700, 430], [980, 452], [1400, 480], [1400, 710], [0, 710]], "#14223a"), f([[0, 580], [260, 556], [560, 560], [860, 550], [1040, 590], [1160, 640], [1180, 710], [0, 710]], "#1c3454"), f([[1010, 470], [1120, 440], [1400, 420], [1400, 710], [960, 710], [980, 580]], "#22261f"), f([[1100, 600], [1230, 560], [1400, 540], [1400, 710], [1080, 710]], "#34351f"), far(30, 3, "#111a2c", 8, 18), far(15, 9, "#0c1320", 16, 32));
}

// ---- ground and roots ----
function earth() {
  const r = dice(77), beds = [[[0, 800], [120, 812], [300, 792], [360, 800]], [[860, 800], [1000, 826], [1180, 812], [1400, 834]], [[0, 880], [140, 868], [300, 880]], [[840, 890], [1010, 868], [1220, 890], [1400, 876]], [[860, 940], [1100, 924], [1400, 938]]];
  return group(flat([...ground, [1400, 960], [0, 960]], "#0a0d14"), many(beds.map((b) => P.limb(K.smooth(b, 50), [1, 4, 6, 7, 6, 5, 3, 1])), "#121826"), many(times(44, () => { const x = r(10, 1390), y = r(716, 944), s = r(3, 9); return turned(times(5, (k) => { const a = k * 1.257 + r(-0.3, 0.3); return [x + Math.cos(a) * s, y + Math.sin(a) * s * 0.6]; })); }), "#171e2d"));
}

// A root winds down and out and sends off smaller ones. Each is [points, width].
function root(from, a, len, w, rnd, more = 2) {
  const n = 4, pts = [from], bend = rnd(-0.32, 0.32); let [x, y] = from;
  for (let i = 0; i < n; i++) { const b = more > 1 && !i ? a : a + bend * i + rnd(-0.36, 0.36); x += (Math.cos(b) * len) / n; y += (Math.max(-0.1, Math.sin(b)) * len) / n; pts.push([x, y]); }
  return [[pts, w], ...(more > 0 ? [1, 2, 3].filter(() => rnd(0, 1) > 0.25).flatMap((i) => { const s = i % 2 ? 1 : -1; return root(pts[i], Math.max(0.15, Math.min(2.95, a + s * rnd(0.5, 1))), len * rnd(0.4, 0.62), w * 0.5, rnd, more - 2); }) : [])];
}
const veins = (all, { deep = COLD.deep, mid = COLD.mid, blue = COLD.blue, light = COLD.light } = {}) => {
  // It begins thin under the foot of the tree, swells, and runs out to nothing.
  const lay = (k, add, set = all) => whole(P.joined(set.map(([p, w]) => { const pts = w > 3 ? K.smooth(p, 34) : p, n = pts.length - 1; return P.limb(pts, pts.map((_, i) => Math.max(1.2, (w * k + add) * (w > 4 && i === 0 ? 0.35 : 1 - (0.82 * i) / n)))); })));
  const big = all.filter(([, w]) => w > 4);
  return group(deep && glow(lay(3.4, 12, big), deep), mid && glow(lay(1.9, 3, big), mid), flat(lay(1, 0), blue), light && flat(lay(0.4, 0, big), light));
};
// Foot, thickness of the trunk, and the angles at which its roots go down.
const STANDS = [[-8, 44, 11, [1.2, 1.5]], [146, 24, 5, [1, 1.25, 1.48]], [292, 22, 8, [1.8, 2.15]], [386, 24, 7, [1.28, 1.48]], [1160, 34, 9, [0.9, 1.3, 1.75, 2.2]], [1396, 46, 15, [1.7, 1.98]]];
// Where words stand among the roots, and what lies under the slab, [x, y, width, height]. A root that would run through them is drawn again.
const WORDS = [[44, 704, 94, 52], [300, 704, 80, 52], [420, 708, 100, 60], [1236, 704, 108, 52], [130, 892, 370, 60]];
const clear = (all) => all.every(([p, w]) => { const m = w > 4 ? 8 : 2; return p.slice(1).every((b, i) => times(9, (k) => P.lerp(p[i], b, k / 8)).every(([x, y]) => x < 1402 && WORDS.every(([u, v, a, h]) => x < u - m || x > u + a + m || y < v || y > v + h + m))); });
const spread = (from, to, look, seed) => { const rnd = dice(seed), grow = (x, w, a) => { for (let i = 0; i < 400; i++) { const all = root([x + Math.cos(a) * w * 1.1, groundAt(x + Math.cos(a) * w) + 6], a, rnd(150, 215), w * 0.27, rnd); if (clear(all)) return all; } throw new Error(`The root of the tree at ${x} finds no way round the words`); }; return group(STANDS.filter(([x]) => x >= from && x < to).map(([x, w, , angles]) => veins(angles.flatMap((a) => grow(x, w, a)), look(x)))); };
const roots = () => spread(-99, 1000, () => ({}), 44);
// In the last age the fire is still there, and it is dull.
const oldRoots = () => spread(1000, 1500, (x) => ({ deep: "#1a2f44", mid: null, blue: x < 1200 ? "#4688ad" : "#5a7a6c", light: null }), 45);

// ---- trunks ----
// A trunk with its foot at x. It flares into roots below and into boughs under the lid.
function trunk(x, w, { lean = 0, tint = LEAF.black, lit, from = -1, seed = 3, foot = groundAt(x) } = {}) {
  const rnd = dice(seed), y0 = foot + 6, y1 = 360, twist = rnd(0.24, 0.5), mid = (t) => [x + lean * t + Math.sin(t * 5.4 + seed) * w * twist, y0 + (y1 - y0) * t];
  const line = times(10, (i) => mid(i / 9)), wide = [2.3, 1.5, 1.08, 0.96, 0.9, 0.84, 0.9, 1.02, 1.25, 1.7].map((k) => k * w * rnd(0.92, 1.08));
  const bough = (i, a, len, k) => { const [p, q] = line[i], pts = K.smooth([[p, q], [p + Math.cos(a) * len * 0.45, q + Math.sin(a) * len * 0.3 + 6], [p + Math.cos(a) * len * 0.8, q + Math.sin(a) * len * 0.8], [p + Math.cos(a) * len * 0.92, 352]], 12); return P.limb(pts, pts.map((_, j) => Math.max(2, k * w * (1 - (0.8 * j) / pts.length)))); };
  const toes = [-1, -1, 1, 1].map((s, i) => { const d = w * (i % 2 ? rnd(1.2, 1.8) : rnd(2, 2.7)); return P.limb([[x + s * w * 0.4, y0 - w * (i % 2 ? 0.5 : 0.9)], [x + s * d * 0.6, y0 - 7], [x + s * d, y0 + rnd(0, 8)]], [w * 0.6, w * 0.34, 2]); });
  const face = line.slice(0, 9);
  return group(flat(whole(P.joined([P.limb(line, wide), bough(6, -2.55, w * 4, 0.55), bough(7, -0.6, w * 3.6, 0.55), bough(5, -0.85, w * 4.4, 0.36), ...toes])), tint),
    lit && f(whole([...face.map(([a, b], i) => [a + from * wide[i] * 0.47, b]), ...face.map(([a, b], i) => [a + from * wide[i] * (0.26 - 0.12 * Math.sin(i * 2.3)), b]).reverse()]), lit),
    w > 16 && times(Math.round(w / 7), () => { const a = rnd(0.06, 0.6), u = rnd(-0.28, 0.28) * w; return l([0, 0.09, 0.2].map((d) => { const [p, q] = mid(a + d); return [p + u, q]; }), 1.8, mix(tint, "#4a5a78", 0.3), [0.1, 0.1]); }));
}
const trunks = () => group(STANDS.map(([x, w, seed], i) => trunk(x, w, { seed, lean: seed % 2 ? 8 : -10, lit: i < 4 ? "#22385a" : "#33342a", from: i === 3 ? -1 : 1 })));

module.exports = { halo, f, flat, l, rough, mix, inside, leaf, many, whole, group, times, dice, glow, strokes, lerp, LEAF, MIST, COLD, ROT, HOLES, chinks, turned, ground, groundAt, lidAt, topAt, sky, domina, islands, lid, holes, beam, under, earth, roots, oldRoots, root, veins, trunk, trunks };
