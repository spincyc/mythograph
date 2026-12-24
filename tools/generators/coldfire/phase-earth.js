// The earth-fae of "One Street": a river of silver-blue light under the paving, which draws back before the quake, breaks
// through the street like a wave and runs on (BSR Ch. 5). Under it is the rock that moved and set it free (BSR Ch. 21).
"use strict";

const L = require("./phase-light");
const { K, P, group, times, dice, strokes, f, flat, l, many, quad, GROUND, UNDER, EARTH, ROCK, DAY, NIGHT, mix } = L;

const MID = 655; // where the ground jumps
// The upper and lower side of the river.
const swell = (x) => Math.exp(-(((x - MID) / 60) ** 2)), ebb = (x) => Math.exp(-(((x - 520) / 74) ** 2));
const middle = (x) => 706 + 9 * Math.sin(x / 88) + 5 * Math.sin(x / 37 + 1), half = (x) => (x < MID ? 34 - 20 * ebb(x) : 32 - 11 * Math.min(1, (x - MID) / 700)) + 30 * swell(x);
const bed = (k, dy = 0, from = 0, to = 1400, n = 40) => { const xs = times(n + 1, (i) => from + ((to - from) * i) / n); return [...xs.map((x) => [x, middle(x) + dy - half(x) * k]), ...xs.slice().reverse().map((x) => [x, middle(x) + dy + half(x) * k])]; };

const rock = () => group(flat(quad(0, UNDER - 6, 1400, 326), ROCK.deep),
  [[[0, 760], [180, 748], [420, 770], [628, 752], [640, 960], [0, 960]], [[676, 770], [900, 756], [1140, 772], [1400, 752], [1400, 960], [664, 960]]].map((p, i) => flat(p, i ? ROCK.black : ROCK.dark)));
// Beds of stone. They do not meet any more on the two sides of the crack.
const beds = () => group([[790, 0], [850, 1], [912, 2]].map(([y, i]) => [l([[0, y + 6], [160, y - 6], [330, y + 4], [500, y - 4], [636 - i * 2, y]], 1.6, ROCK.mid, [1, 1]), l([[676 - i * 4, y - 24], [800, y - 20], [860, y - 26]], 1.6, ROCK.mid, [1, 1])]));
// The fault. It opens downwards out of the light, in the jumps that stone makes.
function crack() {
  const zig = (dx) => [[dx * 1.5, 770], [dx * 0.8 - 6, 806], [dx * 1.1 + 5, 834], [dx * 0.6 - 4, 868], [dx * 0.8 + 6, 896], [dx * 0.4 - 2, 930], [dx * 0.4 + 3, 960]].map(([x, y]) => [MID + x, y]), gap = (w, t) => flat([...zig(-w), ...zig(w).reverse()], t);
  return group(gap(44, EARTH.night), gap(27, EARTH.deep), gap(13, EARTH.blue), gap(5, EARTH.white));
}
function river() {
  const rnd = dice(9), lines = (n, w, t, seed) => times(n, (i) => { const k = -0.86 + (1.72 * i) / (n - 1), a = rnd(0, 340), b = a + rnd(240, 620); return [[a, b], [b + rnd(40, 120), b + rnd(360, 640)]].map(([u, v]) => (v > 1400 ? 1400 : v) - u > 60 && l(times(9, (j) => { const x = u + ((Math.min(1400, v) - u) * j) / 8; return [x, middle(x) + half(x) * k + 2.4 * Math.sin(x / 30 + i)]; }), w, x0(t, u), [0.3, 0.2])); });
  const x0 = (t) => t;
  return group(f(bed(1.7), EARTH.night), f(bed(1.28), EARTH.deep), f(bed(0.94), EARTH.mid), f(bed(0.5), EARTH.blue), lines(7, 3.4, EARTH.light), lines(4, 2.6, EARTH.white));
}

// ---- the leap ----
// A tongue of the wave: thin where it leaves the river, full as it rises, and tapering into its own curl. t: its blues, from
// the edge inwards.
function tongue(spine, w, t) {
  const s = K.smooth(spine, 5), n = s.length - 1, wide = (k, end) => s.map((_, i) => w * k * Math.max(0.03, Math.min(1, 0.05 + (i / n) * 5) * (0.84 + 0.46 * Math.sin(Math.PI * Math.min(1, (i / n) * 1.3))) * (1 - (i / n) ** 1.7 * end)));
  return group(t.map((tint, i) => flat(P.limb(s.slice(0, n + 1 - i), wide([1, 0.6, 0.25][i], [0.93, 1, 1.04][i]).slice(0, n + 1 - i)), tint)));
}
// It comes along the river, turns up through the paving, and breaks into a curl of radius r about c. d: 1 breaks to the right.
function breaker(from, [cx, cy], r, d, w, t, turns = 1.35) {
  const n = Math.round(turns * 7), curl = times(n, (i) => { const u = i / (n - 1), q = Math.PI + u * turns * Math.PI * 2 * 0.72, k = r * (1 - 0.7 * u); return [cx + d * Math.cos(q) * k, cy + Math.sin(q) * k]; });
  return tongue([...from, ...curl], w, t);
}
const { white, light, blue, mid, deep } = EARTH;
function leap() {
  return group(
    breaker([[520, 716], [584, 712], [616, 660], [606, 590], [588, 470], [574, 370]], [525, 262], 38, -1, 50, [deep, mid, blue]), breaker([[800, 712], [726, 712], [694, 660], [704, 590], [724, 470], [738, 380]], [788, 288], 36, 1, 50, [deep, mid, blue]),
    breaker([[560, 712], [612, 716], [634, 660], [626, 590], [614, 430], [606, 290]], [552, 146], 44, -1, 56, [mid, blue, light]), breaker([[750, 710], [700, 716], [676, 660], [686, 590], [700, 430], [712, 310]], [761, 178], 41, 1, 54, [mid, blue, light]),
    breaker([[MID + 5, 780], [664, 690], [668, 560], [676, 380], [683, 240]], [720, 92], 32, 1, 44, [blue, light, white]), breaker([[MID - 3, 790], [MID - 2, 690], [MID - 8, 560], [MID - 2, 390], [MID - 12, 220]], [608, 68], 37, -1, 54, [blue, light, white]),
    breaker([[570, 706], [606, 690], [608, 640], [588, 604]], [556, 574], 17, -1, 22, [mid, light], 1.1), breaker([[740, 706], [704, 690], [702, 640], [724, 602]], [752, 570], 15, 1, 22, [mid, light], 1.1));
}
// Cobbles that were in its way.
const thrown = () => { const r = dice(4); return many(times(26, () => { const u = r(-1, 1), x = MID + u * 110, y = 600 - r(0, 150) * (1 - Math.abs(u) * 0.6), s = r(4, 8), t = r(0, 3); return times(5, (i) => [x + Math.cos(t + i * 1.257) * s, y + Math.sin(t + i * 1.257) * s * 0.8]); }), "#0e1c36"); };

// ---- the street ----
const tone = (x) => (x < 200 ? "#cdb99a" : x < 330 ? "#c9a468" : x < 450 ? "#a9763f" : x < 540 ? "#6b5148" : x < 860 ? "#4a5580" : x < 1080 ? "#333c66" : x < 1190 ? "#1f2546" : "#12101f");
function street() {
  const r = dice(7), out = [], gap = (x) => x > MID - 62 && x < MID + 56;
  for (let x = -4; x < 1404;) { const w = r(17, 27); if (!gap(x + w / 2)) out.push([x, w]); x += w + 2.4; }
  const stone = ([x, w]) => [[x, GROUND + 6], [x + 4, GROUND], [x + w - 4, GROUND], [x + w, GROUND + 6], [x + w - 1, UNDER - 9], [x + w - 5, UNDER - 3], [x + 5, UNDER - 3], [x + 1, UNDER - 9]], groups = new Map();
  for (const s of out) { const t = tone(s[0]); groups.set(t, [...(groups.get(t) || []), stone(s)]); }
  return group(flat([[0, GROUND + 3], [MID - 66, GROUND + 3], [MID - 54, UNDER], [0, UNDER]], EARTH.deep), flat([[MID + 60, GROUND + 3], [1400, GROUND + 3], [1400, UNDER], [MID + 48, UNDER]], EARTH.deep), [...groups].map(([t, g]) => many(g, t)));
}

module.exports = { MID, middle, half, rock, beds, crack, river, leap, thrown, street };
