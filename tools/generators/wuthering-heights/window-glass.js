// The window itself, seen from the bed that encloses it (Ch. 3, ¶3–5): a deep frame of stone that the fire
// behind us makes red, diamonds of night in lead, and the ledge with a candle and a name scratched all over it.
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const C = require("./cast");
const { cut, wide } = require("./lettering");
const { f, l } = require("./cast-room");
const { group, times, dice, box } = K;
const { mix } = C;

const TOP = 70, FOOT = 786;
const LIGHTS = { left: [40, 420], middle: [466, 934], right: [980, 1360] };
const HOLE = [706, 398], PANE = [124, 166]; // the diamond that is gone, and the size of one
const STONE = { deep: "#240b07", dark: "#4a180d", mid: "#702614", light: "#97391a", hot: "#c9602a", edge: "#ffb866" };
const LEAD = { dark: "#0c1015", light: "#5f7688" };
const NIGHT = ["#142029", "#192835", "#1f3242", "#263d50", "#2e4a60"];

// What is left of a shape inside a convex one.
function inside(points, window) {
  const area = window.reduce((s, [x, y], i) => { const [a, b] = window[(i + 1) % window.length]; return s + x * b - a * y; }, 0), sign = Math.sign(area);
  return window.reduce((poly, p, i) => {
    const q = window[(i + 1) % window.length], side = ([x, y]) => sign * ((q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]));
    return poly.flatMap((b, j) => { const a = poly[(j + poly.length - 1) % poly.length], u = side(a), v = side(b), cross = () => { const t = u / (u - v); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; return v >= 0 ? (u >= 0 ? [b] : [cross(), b]) : u >= 0 ? [cross()] : []; });
  }, points);
}
const size = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;

// The diamonds of a light. behind is what stands out there: every pane shows it a little displaced.
function diamonds([x0, x1], [y0, y1], behind, { seed = 5, skip = () => false, plain = () => false } = {}) {
  const rnd = dice(seed), [w, h] = PANE, out = [], frame = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  for (let j = -8; j < 9; j++) for (let i = -5; i < 6; i++) {
    const x = HOLE[0] + (i + (j & 1) / 2) * w, y = HOLE[1] + (j * h) / 2, pane = [[x, y - h / 2], [x + w / 2, y], [x, y + h / 2], [x - w / 2, y]], seen = inside(pane, frame);
    if (seen.length < 3 || size(seen) < 30 || skip(x, y)) continue;
    const dx = rnd(-5, 5), dy = rnd(-4, 4), tint = NIGHT[Math.floor(rnd(0, 4.99))];
    out.push(f(seen, tint), behind.structures.map((s) => { const cutout = inside(s.points.map(([a, b]) => [a + dx, b + dy]), seen); return cutout.length > 2 && size(cutout) > 5 && f(cutout, s.tint); }));
    if (rnd(0, 1) < 0.45 && !plain(x, y)) out.push(f(inside([[x - w * 0.36, y + 4], [x - w * 0.1, y - h * 0.3], [x - w * 0.02, y - h * 0.24], [x - w * 0.28, y + 12]], seen), mix(tint, "#a9bccb", 0.2)));
  }
  return group(out);
}
// The lead between them, except where the glass is out.
function leading([x0, x1], [y0, y1], gap = () => false) {
  const [w, h] = PANE, out = [], rnd = dice(61); // no two bars of lead are quite straight
  for (let j = -8; j < 9; j++) for (let i = -5; i < 6; i++) {
    const x = HOLE[0] + (i + (j & 1) / 2) * w, y = HOLE[1] + (j * h) / 2;
    for (const [a, b] of [[[x, y - h / 2], [x + w / 2, y]], [[x, y - h / 2], [x - w / 2, y]]]) {
      if (gap((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
      const clip = (p, q) => { let [s, t] = [0, 1]; for (const [k, lo, hi] of [[0, x0, x1], [1, y0, y1]]) { const d = q[k] - p[k]; const [u, v] = [(lo - p[k]) / d, (hi - p[k]) / d].sort((m, n) => m - n); s = Math.max(s, u); t = Math.min(t, v); } return s < t && [[p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s], [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]]; };
      const seg = clip(a, b); if (!seg) continue;
      const k = rnd(0.35, 0.65), way = [seg[0], [seg[0][0] + (seg[1][0] - seg[0][0]) * k + rnd(-1.6, 1.6), seg[0][1] + (seg[1][1] - seg[0][1]) * k + rnd(-1.2, 1.2)], seg[1]];
      out.push(l(way, 6.4, LEAD.dark), l(way.map(([u, v]) => [u - 1.4, v - 1]), 1.6, LEAD.light, [0.6, 0.6]));
    }
  }
  return group(out);
}
// A broad lead that bends round a scene.
const came = (points, w = 10) => { const line = K.smooth(points, 14); return group(l(line, w, LEAD.dark), l(line.map(([x, y]) => [x - 1, y - w * 0.22]), 2.2, LEAD.light, [0.6, 0.6])); };

// ---- the stone ----
// A name cut into the lintel. lettering.js has no capital I and no U: an I is one stroke, and a U is an O without its top.
const MORE = { I: [[[0.12, -1], [0.12, 0]], 0.36], U: [[[0.1, -1], [0.1, -0.3], [0.3, 0], [0.5, -0.1], [0.58, -0.3], [0.58, -1]], 0.78] };
function carve(text, x, y, size) {
  const long = (c) => (MORE[c] ? MORE[c].at(-1) : wide(c)) * size, w = 3, all = [...text].reduce((s, c) => s + long(c), 0);
  let at = x - all / 2;
  return group([...text].map((c) => { const u = at, n = long(c); at += n; if (!MORE[c]) return cut(c, u + n / 2, y, size, { w, dark: STONE.deep, light: STONE.edge }); return MORE[c].slice(0, -1).map((s) => [[w * 0.5, w * 0.6, w * 0.7, STONE.edge], [0, 0, w, STONE.deep]].map(([a, b, k, t]) => l(s.map(([p, q]) => [u + p * size + a, y + q * size + b]), k, t, [1, 0.6]))); }));
}
// A paler stone let into the lintel, so that a name can be read by night too.
const plaque = (x, w) => { const at = (d, y) => [x + d * (w / 2), y]; return group(f([at(-1, 18), at(1, 18), [x + w / 2 + 5, 23], [x + w / 2 + 5, 42], at(1, 47), at(-1, 47), [x - w / 2 - 5, 42], [x - w / 2 - 5, 23]], "#e39350"), l([at(-1, 18), at(1, 18)], 2.2, STONE.edge), l([at(-1, 47), at(1, 47)], 2.4, STONE.deep)); };
function stone() {
  const rnd = dice(14), s = STONE, [L, M, R] = [LIGHTS.left, LIGHTS.middle, LIGHTS.right], y1 = FOOT + 6;
  const mullion = (a, b, lit) => { const m = (b - a) / 3.2; return group(f([[a, TOP - 6], [a + m, TOP - 16], [a + m, y1 + 6], [a, y1]], lit > 0 ? s.dark : s.hot), f([[a + m, TOP - 16], [b - m, TOP - 16], [b - m, y1 + 6], [a + m, y1 + 6]], s.mid), f([[b - m, TOP - 16], [b, TOP - 6], [b, y1], [b - m, y1 + 6]], lit > 0 ? s.hot : s.dark), l([[a + m, TOP - 14], [a + m, y1 + 4]], 2.4, lit > 0 ? s.light : s.edge), l([[b - m, TOP - 14], [b - m, y1 + 4]], 2.4, lit > 0 ? s.edge : s.light),
    times(4, (i) => { const y = 190 + i * 158 + rnd(-30, 30); return group(l([[a, y], [a + m, y + 3], [b - m, y + 3], [b, y]], 2.6, s.deep), l([[a + m, y + 5.6], [b - m, y + 5.6]], 1.6, s.light)); }), times(7, () => { const x = rnd(a + m + 3, b - m - 6), y = rnd(110, 760); return f([[x, y], [x + 5, y - 2], [x + 7, y + 4], [x + 2, y + 6]], rnd(0, 1) < 0.5 ? s.dark : s.light); })); };
  const jamb = (a, b, way) => group(f(box(Math.min(a, b), 0, Math.abs(b - a), y1 + 6), s.mid), f([[b, TOP - 6], [b - way * 26, TOP - 20], [b - way * 26, y1 + 8], [b, y1]], way > 0 ? s.light : s.light), l([[b - way * 26, TOP - 18], [b - way * 26, y1 + 6]], 2.4, s.edge), times(5, (i) => { const y = 120 + i * 140 + rnd(-24, 24); return l([[a, y], [b - way * 26, y + 2], [b, y - 1]], 2.6, s.deep); }));
  return group(jamb(0, L[0], 1), jamb(1400, R[1], -1), f(box(0, 0, 1400, TOP - 14), s.mid), f([[14, TOP - 20], [1386, TOP - 20], [R[1], TOP + 1], [L[0], TOP + 1]], s.light), f([[14, TOP - 21], [1386, TOP - 21], [1386, TOP - 18], [14, TOP - 18]], s.edge), [[442, 0], [956, 1]].map(([x]) => l([[x, 0], [x + 2, TOP - 20]], 2.6, s.deep)),
    // whose windows these are: the Grange on the left, the Heights on the right, the oak bed between them
    plaque(230, 330), carve("THRUSHCROSS GRANGE", 230, 40.5, 20), plaque(1170, 314), carve("WUTHERING HEIGHTS", 1170, 40.5, 20), mullion(L[1], M[0], 1), mullion(M[1], R[0], -1));
}
// ---- the ledge: a candle, mildewed books in one corner, and one name in three forms (Ch. 3, ¶5) ----
const PAINT = { far: "#b5753a", mid: "#dda055", near: "#f0bd72", hot: "#ffd893", cut: "#4a1d10", line: "#8a4a22" };
function ledge() {
  const c = PAINT, y0 = FOOT, rnd = dice(23);
  const say = (t, x, y, sz, seed, w, slope = 0) => cut(t, x, y, sz, { w, dark: c.cut, light: "#ffe6b4", shake: 0.15, seed, slope });
  return group(f(box(0, y0 - 2, 1400, 962 - y0), c.mid), f([[0, y0 - 2], [1400, y0 - 2], [1400, y0 + 22], [0, y0 + 26]], c.far), f([[180, 962], [260, y0 + 40], [470, y0 + 8], [900, y0 + 20], [1120, y0 + 70], [1180, 962]], c.near), f([[270, 962], [330, y0 + 60], [450, y0 + 24], [640, y0 + 40], [700, 962]], c.hot), l([[0, y0 - 1], [1400, y0 - 1]], 4, "#5a2412"), P.strokes(times(20, () => { const x = rnd(0, 1300), y = rnd(y0 + 14, 940), w = rnd(60, 200); return [[x, y], [x + w, y + rnd(-1, 2)]]; }), 1.6, mix(c.mid, c.line, 0.4)),
    say("Catherine Earnshaw", 196, 866, 28, 7, 3.1, 0.02), say("Catherine Heathcliff", 1010, 866, 28, 12, 3.1, -0.01), say("Catherine Linton", 296, 902, 22, 5, 2.6, -0.015), say("Catherine", 812, 834, 16, 31, 1.9, 0.02), say("Catherine", 96, 828, 14, 41, 1.7), say("Catherine", 106, 900, 16, 51, 1.9, -0.03), say("Catherine", 1280, 906, 15, 61, 1.8, 0.02));
}
const candle = (x, y) => group(f(P.ellipse(x, y - 72, 34, 44, 14), "#e2682a"), f(P.ellipse(x, y - 74, 24, 34, 12), "#f58a2c"), f(P.ellipse(x, y - 75, 15, 25, 12), "#ffb233"), f([[x - 26, y + 4], [x + 26, y + 4], [x + 18, y + 12], [x - 18, y + 12]], "#7a2c12"), f(P.ellipse(x, y + 3, 27, 6, 12), "#b8642c"), f([[x - 9, y + 2], [x - 9, y - 48], [x - 5, y - 52], [x + 6, y - 50], [x + 9, y - 44], [x + 9, y + 2]], "#fff0c4"), f([[x + 3, y + 2], [x + 3, y - 50], [x + 9, y - 44], [x + 9, y + 2]], "#e9b878"), f([[x - 9, y - 40], [x - 13, y - 30], [x - 12, y - 16], [x - 8, y - 20]], "#fff0c4"), f(K.smooth([[x, y - 52], [x - 7, y - 66], [x - 4, y - 80], [x + 2, y - 98], [x + 6, y - 78], [x + 7, y - 64]], 5), "#fff6d8"), l([[x, y - 50], [x + 1, y - 62]], 2, "#4a1d10"));
function books(x, y) {
  const b = (dx, dy, w, h, t, e) => group(f(box(x + dx, y + dy - h, w, h), t), f(box(x + dx + 5, y + dy - h + 3, w - 5, h - 6), "#e9c088"), l([[x + dx + 6, y + dy - h * 0.5], [x + dx + w, y + dy - h * 0.5]], 1.4, "#a8682f"), f(box(x + dx, y + dy - h, w, 3), e), f(box(x + dx, y + dy - 3, w, 3), t));
  return group(b(0, 0, 150, 22, "#5a1d14", "#b8522c"), b(12, -22, 128, 18, "#2f3b33", "#6b7a5c"), b(4, -40, 118, 24, "#4a2a18", "#a8622f"), group(f([[x + 26, y - 64], [x + 104, y - 70], [x + 112, y - 84], [x + 30, y - 80]], "#6d2a1c"), f([[x + 30, y - 80], [x + 112, y - 84], [x + 106, y - 88], [x + 34, y - 85]], "#d0602a")));
}
// ---- lead that bends: every scene is cut to the panes between four curves ----
const { structurePath } = require("../../../atlas/render/elevation");
function traced(points) {
  const out = [];
  for (const [, c, rest] of structurePath({ points, soft: true }).matchAll(/([Mlc])([^MlcZ]*)/g)) {
    const n = rest.match(/-?\d*\.?\d+/g).map(Number), [x, y] = out.at(-1) || [0, 0];
    if (c !== "c") { out.push([x + n[0], y + n[1]]); continue; }
    for (let i = 1; i <= 4; i++) { const t = i / 4, u = 1 - t, on = (j) => 3 * u * u * t * n[j] + 3 * u * t * t * n[j + 2] + t ** 3 * n[j + 4]; out.push([x + on(0), y + on(1)]); }
  }
  return out;
}
const turned = (pts) => pts.map(([x, y]) => [y, x]);
// What of a polygon lies beyond a curve that runs across it. way 1 keeps what is below, -1 what is above.
function beyond(points, curve, way) {
  const at = (x) => { const i = Math.max(1, Math.min(curve.length - 1, curve.findIndex((p) => p[0] >= x) < 0 ? curve.length - 1 : curve.findIndex((p) => p[0] >= x))), [a, b] = [curve[i - 1], curve[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
  const split = (pts) => pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length], hit = curve.slice(1, -1).map((c) => c[0]).filter((x) => (x - p[0]) * (x - q[0]) < 0).sort((a, b) => (a - b) * Math.sign(q[0] - p[0])); return [p, ...hit.map((x) => [x, p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0])])]; });
  const up = points.map(([x, y]) => way * (y - at(x)));
  if (up.every((v) => v >= 0)) { if (curve.length < 3) return points; }
  const flat = split(points).map(([x, y]) => [x, way * (y - at(x))]);
  if (flat.every((p) => p[1] >= -0.05)) return points;
  if (flat.every((p) => p[1] <= 0.05)) return [];
  const out = []; flat.forEach((p, i) => { const q = flat[(i + 1) % flat.length]; if (p[1] >= 0) out.push(p); if (p[1] >= 0 !== q[1] >= 0) out.push([p[0] + ((q[0] - p[0]) * p[1]) / (p[1] - q[1]), 0]); });
  return split(out).map(([x, v]) => [x, at(x) + way * v]);
}
// top and foot are curves from left to right, left and right are curves from the top to the foot.
function cell(part, { top, foot, left, right }) {
  const cuts = [top && [top, 1, false], foot && [foot, -1, false], left && [left, 1, true], right && [right, -1, true]].filter(Boolean);
  return { lines: [], structures: part.structures.flatMap((s) => {
    const { soft, ...rest } = s, whole = soft ? traced(s.points) : s.points; let p = whole;
    for (const [curve, way, tall] of cuts) { if (p.length < 3) return []; p = tall ? turned(beyond(turned(p), turned(curve), way)) : beyond(p, curve, way); }
    return p === whole ? [s] : p.length > 2 && size(p) > 1.5 ? [{ ...rest, points: p }] : [];
  }) };
}
const bent = (points, n = 9) => K.smooth(points, n);
// A band of lead broad enough for a line of words.
const band = (curve, w = 27) => group(f([...curve.map(([x, y]) => [x, y - w / 2]), ...curve.map(([x, y]) => [x, y + w / 2]).reverse()], LEAD.dark), l(curve.map(([x, y]) => [x, y - w / 2 + 1]), 2.2, LEAD.light, [0.8, 0.8]), l(curve.map(([x, y]) => [x, y + w / 2 - 1]), 1.6, "#33424f", [0.8, 0.8]));

module.exports = { cell, bent, band, TOP, FOOT, LIGHTS, HOLE, PANE, STONE, LEAD, NIGHT, PAINT, inside, diamonds, leading, came, stone, ledge, candle, books };
