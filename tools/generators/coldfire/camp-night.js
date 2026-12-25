// The night of "A Ring of Lamps": we stand west of the camp and look east, so north is on the left. The sky, the
// mountains behind which the last moon goes down, the plain, the ship that burns, and the forest on either side.
// Nothing looks out of the trees. That is meant: what kills here does not come from there.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const S = require("../../kit/scene");
const C = require("./cast");
const { group, times, dice } = K;
const { FIRE } = C.TINT;

const W = 1400, H = 960, LEVEL = 556;
const f = (p, t) => P.facet(p, t), flat = (p, t) => P.facet(p, t, false), l = (p, w, tint, press = [0.3, 0.3]) => P.pen(p, w, { tint, press });
const NIGHT = { top: "#0c1738", sky: "#132656", low: "#1d3874", haze: "#2d539a", hill: "#0f1a3c", far: "#203a74", mid: "#182b5a", near: "#112a5c", foot: "#0d2350", tree: "#081433" };
const rough = (pts, seed, by = 6, depth = 3) => S.broken(pts, { rough: by, depth, seed });

function sky() {
  const wave = (y, p) => times(11, (k) => [k * 140, y + Math.sin(k * 0.9 + p) * 12]);
  return group(flat(K.box(-4, -4, W + 8, LEVEL + 30), NIGHT.top), f([...wave(190, 1), [W, LEVEL + 20], [0, LEVEL + 20]], NIGHT.sky), f([...wave(372, 3), [W, LEVEL + 20], [0, LEVEL + 20]], NIGHT.low), f([...wave(494, 5), [W, LEVEL + 20], [0, LEVEL + 20]], NIGHT.haze));
}
// Erna lies at the edge of the galaxy, so half of its sky is empty and black (When True Night Falls, Prologue). Near the
// Core's rising the stars stand in one bank along the horizon, with a few of them overhead (the same, Ch. 37). They
// keep out of the way of words.
const HIGH = [[46, 60], [150, 214], [214, 116], [318, 44], [366, 232], [610, 34], [690, 92], [858, 40], [964, 70], [1010, 196], [1034, 40], [1378, 226]];
function stars() {
  // The crest of the mountains, down to which the bank reaches, and the glow of the moon, which drowns it.
  const crest = [[1150, 506], [1196, 540], [1216, 552], [1240, 538], [1290, 498], [1350, 530], [1404, 518]], ridge = (x) => { const i = crest.findIndex(([a]) => a > x), [p, q] = [crest[i - 1], crest[i]]; return p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]) - 6; };
  const clear = ([x, y]) => K.dist([x, y], [1217, 532]) > 46 && y < ridge(x) && (y > 456 || x > 1216);
  const rnd = dice(23), low = (n, r0, r1) => times(n, () => { const x = 1392 - 214 * rnd() ** 1.4, lift = (rnd() + rnd()) * rnd() * 74; return [x, 520 - 10 * ((1392 - x) / 214) - lift, rnd(r0, r1)]; }).filter(clear), bank = low(330, 0.65, 1.15), bright = low(20, 1.5, 2);
  const set = (list) => P.joined(list.map(([x, y, r]) => P.diamond(x, y, r, r * 1.4)));
  return group(flat(set([...bank, ...HIGH.map(([x, y], i) => [x, y, i % 3 ? 1.1 : 1.7])]), "#dfe6f5"), flat(set(bright), "#ffffff"));
}
// Mountains stand in the east, and the last sliver of the moon Loki goes down between two of them (Ch. 8).
const MOON = [1217, 530];
function moon() {
  const [x, y] = MOON;
  return group([40, 26].map((r) => P.glow(K.arc(x, y + 4, r, r, 180, 360, 14), "#8ea6d0")), f([...K.arc(x, y - 6, 17, 17, 20, 200, 10), ...K.arc(x + 1, y - 12, 15, 15, 200, 20, 10)], "#eef1f6"));
}
function mountains() {
  const line = rough([[-4, 548], [60, 536], [130, 546], [230, 530], [320, 548], [430, 540], [540, 526], [640, 544], [760, 532], [880, 546], [980, 528], [1070, 540], [1150, 506], [1196, 540], [1216, 552], [1240, 538], [1290, 498], [1350, 530], [1404, 518]], 8, 6, 3);
  return flat([...line, [W + 4, LEVEL + 24], [-4, LEVEL + 24]], NIGHT.hill);
}
function plain() {
  const band = (y, amp, s, tint) => flat([...rough(times(9, (i) => [-4 + i * 176, y + Math.sin(i * 1.1 + s) * amp]), s, 3, 2), [W + 4, H + 4], [-4, H + 4]], tint);
  return group(band(LEVEL, 2, 2, NIGHT.far), band(612, 6, 5, NIGHT.mid), band(724, 9, 9, NIGHT.near), band(880, 10, 12, NIGHT.foot));
}
// The blue current that Ian saw: calm over the grass, and broken where the people are (Ch. 8 and 19).
function fae() {
  const wave = (y, x0, x1, p, a) => { const n = Math.max(4, Math.round((x1 - x0) / 60)); return times(n + 1, (i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, y + Math.sin(x / 74 + p) * a]; }); };
  return group([[606, 330, 700, 0, 3], [622, 1060, 1390, 2, 3], [660, 330, 420, 1, 3], [884, 250, 830, 1.4, 5], [906, 420, 1020, 3, 5], [930, 300, 760, 4.4, 6], [866, 850, 1170, 0.6, 4], [700, 1160, 1330, 2.2, 4], [740, 1170, 1290, 5, 4]].map(([y, a, b, p, k]) => l(wave(y, a, b, p, k), 3, "#5b93ea", [0, 0])));
}
// Shadow over the whole night, so that it stays dark where the reader has no color (the ink style).
const deepen = () => group(times(3, () => P.shadow(K.box(-4, -4, W + 8, H + 8))));
module.exports = { fae, deepen, W, H, LEVEL, NIGHT, f, flat, l, rough, sky, stars, moon, mountains, plain, MOON };
