// Heads for the people of Wuthering Heights, in three quarters and large. cast.js says who has which.
// 0, 0 is the pit of the neck, the chin is at -30, the eyes at -80, the crown at -134. The face
// looks to the right. The whole set lives on EYES.earnshaw: one drawing, which four people share
// (Ch. 13, ¶26; Ch. 17, ¶63; Ch. 33, ¶44), and on the likeness of Edgar and Heathcliff's son (Ch. 19, ¶6).
"use strict";

const K = require("../../kit/shapes");
const P = require("../../kit/paths");
const { group, times } = K;

// f is a plane of colour with a soft edge, l a stroke of the pen that swells and tapers.
const f = (points, tint) => P.facet(points, tint);
const l = (points, w, tint, press = [0.3, 0.15]) => P.pen(points, w, { tint, press });
const dot = (x, y, r, tint, ry = r) => f(P.ellipse(x, y, r, ry, 10), tint);
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ---- the face ----
// The outline runs from the far temple down the far cheek, round the chin and up the jaw to the ear.
const FACES = {
  // far temple, brow, socket, cheekbone, cheek, by the mouth, chin far, chin, chin near, jaw, corner of the jaw, ear
  woman: [[34, -112], [38, -96], [36.4, -83], [38.4, -70], [35, -57], [29, -44], [21, -33], [13, -30], [5, -32.4], [-9, -42], [-19, -56], [-24, -74]],
  girl: [[34, -112], [38, -97], [36.6, -84], [38.6, -71], [35.8, -57], [29, -44], [20.4, -34], [13, -31.4], [6, -33.4], [-8, -42.6], [-18.6, -56], [-24, -74]],
  man: [[35, -112], [39.6, -95], [37, -83], [39.4, -69], [36.4, -54], [32.6, -40], [24, -29.6], [13.6, -27], [4, -29], [-12, -40], [-22, -54], [-25, -74]],
  strong: [[35.6, -112], [40.6, -94], [37.6, -82.6], [40.6, -69], [38, -53], [35.4, -38], [26.6, -27.4], [14, -24.6], [3, -26.6], [-14, -38], [-24, -53], [-26, -74]],
  gaunt: [[35, -112], [40, -95], [36, -82], [40, -70], [33.6, -56], [30.6, -40], [23, -29], [13, -26.6], [4.6, -28.8], [-10, -41], [-21, -55], [-25, -74]],
  old: [[34, -112], [38.6, -95], [35.4, -82], [38.6, -69], [36, -55], [33, -41], [23.4, -31], [13, -28.6], [4, -29.6], [-12, -38], [-22.6, -53], [-25, -74]],
};
const CROWN = [[-28, -92], [-26, -112], [-10, -128], [12, -130], [27, -124]];

// Both lids as lines, so that the iris can be cut to them. cx is the middle, w half the width, h how far it is open.
function lids(cx, cy, w, h, { tilt = 0, low = 0.52 } = {}) {
  const up = K.smooth([[cx - w, cy + tilt], [cx - w * 0.52, cy - h * 0.72], [cx + w * 0.08, cy - h], [cx + w * 0.62, cy - h * 0.62], [cx + w, cy + h * 0.12]], 1.6);
  const down = K.smooth([[cx - w, cy + tilt], [cx - w * 0.4, cy + h * low], [cx + w * 0.3, cy + h * low * 1.05], [cx + w, cy + h * 0.12]], 1.6);
  return { up, down };
}
function eye(cx, cy, w, h, e, k, far) {
  const { up, down } = lids(cx, cy, w, h, { tilt: e.tilt ?? -0.6, low: e.low ?? 0.5 }), shut = k.lid ?? 0;
  // A heavy lid comes down over the eye without changing its corners.
  const top = up.map(([x, y]) => [x, y + shut * h * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - cx + w) / (2 * w))))]);
  const clip = (pts) => pts.map(([x, y]) => [Math.max(cx - w, Math.min(cx + w, x)), Math.max(K.heightAt(top, x), Math.min(K.heightAt(down, x), y))]);
  const r = (e.iris ?? 6) * (far ? 0.96 : 1), gx = cx + (k.gaze?.[0] ?? 1.4) * (far ? 0.8 : 1), gy = cy - h * 0.26 + (k.gaze?.[1] ?? 0), rx = r * (far ? 0.84 : 0.97);
  const lash = e.lash, out = far ? 1 : -1;
  return group(
    f([...top, ...down.slice(1, -1).reverse()], e.white),
    f(clip(P.ellipse(gx, gy, rx, r, 18)), e.rim), f(clip(P.ellipse(gx, gy + 0.3, rx * 0.84, r * 0.86, 16)), e.tint), f(clip(P.ellipse(gx + 0.3, gy + r * 0.42, rx * 0.56, r * 0.4, 12)), e.glow),
    f(clip(P.ellipse(gx, gy, rx * 0.46, r * 0.48, 12)), e.pupil),
    // The lid throws a little shade on the white and on the iris.
    f(clip([...top.map(([x, y]) => [x, y - 0.4]), ...top.map(([x, y]) => [x, y + h * 0.2]).reverse()]), e.shade ?? mix(e.white, "#3a2618", 0.45)),
    f(clip(P.ellipse(gx, gy - r * 0.05, rx, r, 18)).filter(([, y]) => y < gy - r * 0.34), e.rim),
    dot(gx - r * 0.3, gy - r * 0.32, r * 0.25, e.spark ?? "#fff8ea"), dot(gx + r * 0.34, gy + r * 0.36, r * 0.12, mix(e.glow, "#fff2d8", 0.5)),
    // upper lid with its lashes, the fold above it, and the lower lid
    l(top, (e.line ?? 2.6) * (far ? 0.86 : 1), lash, [0.32, 0.42]), l(far ? [top.at(-3), [cx + w + 0.8, cy - 0.3], [cx + w + 2, cy - 1.8]] : [top[2], [cx - w - 1, cy - 0.5], [cx - w - 2.4, cy - 1.8]], (e.line ?? 2.6) * 0.62, lash, [0.9, 0]),
    l(top.map(([x, y]) => [x + out * 0.4, y - h * (e.fold ?? 0.36) - 0.8]), 0.9, k.deep), l(down.slice(1, -1).map(([x, y]) => [x, y + 0.4]), 0.8, mix(k.deep, lash, 0.3)));
}
// The eyes of the book. earnshaw belongs to Hindley, both Catherines and Hareton and to nobody else.
const EYES = {
  earnshaw: { near: [-1.6, -79.2, 11.4, 8.7], far: [27.4, -79.4, 8, 8.2], iris: 6.8, line: 3, low: 0.46, fold: 0.38, white: "#f3e6d2", rim: "#1c0e08", tint: "#4a230f", glow: "#a4581f", pupil: "#0d0604", lash: "#170c07" },
  linton: { near: [-1.4, -78.6, 11, 8.5], far: [27.2, -78.8, 7.7, 8], iris: 6.3, line: 2, low: 0.52, fold: 0.36, white: "#f2f1ec", rim: "#2f5378", tint: "#5e93c2", glow: "#a9d2ea", pupil: "#14202e", lash: "#6d5236" },
  heathcliff: { near: [-1.6, -78.4, 11, 7.2], far: [27.4, -78.6, 7.8, 6.8], iris: 5.9, line: 3.4, low: 0.44, fold: 0.2, white: "#d9cbb4", rim: "#050404", tint: "#120b09", glow: "#3d2418", pupil: "#000000", lash: "#0a0706", spark: "#ffe2b0" },
  plain: { near: [-1.4, -78.6, 9.8, 7.4], far: [27, -78.8, 7, 7], iris: 5.4, line: 2, low: 0.5, fold: 0.34, white: "#efe6d6", rim: "#3a332c", tint: "#6f6455", glow: "#a99c86", pupil: "#1a1512", lash: "#3a2a20" },
  bright: { near: [-1.4, -79, 10.6, 8.8], far: [27.2, -79.2, 7.6, 8.3], iris: 6.2, line: 2.1, low: 0.5, fold: 0.34, white: "#fbf6ea", rim: "#38412f", tint: "#73845a", glow: "#c3cf95", pupil: "#141812", lash: "#3b2618", spark: "#ffffff" },
};
// Brows, as the upper and lower edge of one stroke: near one first. sink is how far the inner ends come down.
const BROWS = {
  arched: { near: [[10.4, -90.4], [2, -95.6], [-7, -96.4], [-16.6, -90]], far: [[20.4, -91], [26, -95.8], [32, -95.8], [38, -90.4]], w: 3 },
  fine: { near: [[10, -91], [1.6, -95], [-7, -95.6], [-15.4, -90.6]], far: [[20.6, -91.4], [26, -95], [32, -95], [37.4, -90.8]], w: 2.1 },
  even: { near: [[10.4, -91.4], [1, -94.4], [-8, -94.4], [-16.4, -90]], far: [[20.4, -91.6], [26.4, -94.6], [32.4, -94.2], [38.4, -90]], w: 3.4 },
  lowering: { near: [[12.4, -85.4], [3, -90.4], [-8, -93.4], [-19, -88.6]], far: [[19.4, -85.6], [26, -90.6], [33, -92.6], [40.4, -87.6]], w: 6.2 },
  worn: { near: [[10.6, -92.6], [2, -93.6], [-7, -92.6], [-16.4, -87.6]], far: [[20.4, -92.8], [26, -93.8], [32, -92.6], [38, -87.6]], w: 3.2 },
};
function brows(k) {
  const b = BROWS[k.brow || "arched"], w = b.w * (k.browWide ?? 1), t = k.browTint;
  const under = (pts, d) => pts.map(([x, y]) => [x, y + d]);
  return group(l(under(b.near, w * 0.2), w * 1.2, mix(t, k.half, 0.55), [0.75, 0.05]), l(under(b.far, w * 0.2), w, mix(t, k.half, 0.55), [0.8, 0.05]), l(b.near, w, t, [0.75, 0.05]), l(b.far, w * 0.86, t, [0.8, 0.05]));
}
// The nose: its shaded side, the ridge, the tip, and the wing. arch lifts the wing, as with the Earnshaw women (Ch. 33, ¶44).
function nose(k) {
  const long = k.noseLong ?? 0, arch = k.nostril ?? 0, wide = k.noseWide ?? 0, y = -60 + long, hook = k.hook ?? 0, size = k.noseSize ?? 1;
  return K.place(group(
    f([[11.6, -90], [16.6, -84], [15.8 + hook, -76], [20, y - 6], [19.6, y + 1.8], [11 - wide, y + 1], [8.6 - wide, y - 4], [10.4, y - 9], [12, -78]], k.half),
    f([[18.4, -88], [20.6, -82], [21.6 + hook, -76], [28.6, y - 6.4], [28, y - 2], [23.4, y - 3], [19, y - 11], [17.4, -80]], k.light),
    l([[20.8, -90], [19.6, -82.6], [22 + hook, -75], [29.4, y - 5], [28.4, y - 0.8], [22.6, y + 2.2]], 1.15, k.deep, [0.05, 0.4]),
    f([[12.8, y + 0.4 - arch * 0.8], [15.4, y - 0.8 - arch * 0.8], [18.6, y + 0.5], [15.8, y + 1.4]], mix(k.deep, "#1a0a06", 0.22)),
    l([[10.4 - wide, y - 7 - arch], [7.6 - wide, y - 3.4 - arch], [9.4 - wide, y + 0.4 - arch * 0.5], [13, y + 1.2 - arch * 0.5]], 1.2, k.deep, [0.1, 0.3]), dot(26, y - 5, 1.3, mix(k.light, "#ffffff", 0.4), 1.6)), 18 * (1 - size), -88 * (1 - size), { scale: size });
}
const MOUTHS = {
  // corners, line and both lips
  proud: { line: [[4.6, -47.6], [11, -49.8], [17, -48.8], [22.6, -50], [28.6, -48.4]], up: [[4.6, -47.6], [11.4, -53.4], [16.4, -52.4], [20.6, -53.8], [28.6, -48.4]], low: 6.2 },
  soft: { line: [[5.4, -48.6], [11, -49.6], [17, -48.6], [22.6, -49.8], [28, -49]], up: [[5.4, -48.6], [11.4, -53], [16.2, -51.8], [20.4, -53.4], [28, -49]], low: 6 },
  smile: { line: [[3.8, -50.8], [10.6, -49], [17, -47.8], [23.4, -49], [29.6, -51.4]], up: [[3.8, -50.8], [11.2, -52.6], [16.6, -51.6], [21, -53], [29.6, -51.4]], low: 6 },
  firm: { line: [[3.6, -48], [10.6, -49.6], [17, -48.8], [23.4, -49.8], [30, -48.2]], up: [[3.6, -48], [11, -52.2], [16.6, -51.2], [21, -52.4], [30, -48.2]], low: 5 },
  hard: { line: [[2.6, -46], [10, -48.8], [17, -48.4], [24, -49], [30.6, -46.6]], up: [[2.6, -46], [10.8, -51.4], [16.6, -50.6], [21.4, -51.8], [30.6, -46.6]], low: 5 },
  sulky: { line: [[6, -46.8], [11.4, -49.2], [17, -48.4], [22.2, -49.4], [27.4, -47.4]], up: [[6, -46.8], [11.6, -52.8], [16.2, -51.6], [20.4, -53], [27.4, -47.4]], low: 6.6 },
  // Teeth between the lips: a hard one (Ch. 17, ¶35) and the last smile of all (Ch. 34, ¶65).
  bared: { line: [[3, -46.4], [10, -48.4], [17, -47.6], [24, -48.4], [30.6, -46.4]], up: [[3, -46.4], [10.8, -52.6], [16.6, -51.6], [21.4, -52.8], [30.6, -46.4]], low: 7, teeth: true },
  grin: { line: [[2, -51.4], [9.6, -49.4], [17, -48.4], [24.6, -49.6], [31.4, -52.4]], up: [[2, -51.4], [10.8, -53.2], [16.6, -52.2], [21.4, -53.6], [31.4, -52.4]], low: 7, teeth: true },
  thin: { line: [[4, -46.4], [10.6, -48], [17, -47.8], [23, -48.2], [29, -46.8]], up: [[4, -46.4], [11, -49.8], [16.6, -49.2], [21, -50.2], [29, -46.8]], low: 3 },
};
function mouth(k) {
  const m = MOUTHS[k.mouth || "soft"], a = m.line[0], b = m.line.at(-1), y = m.line[2][1];
  return group(f([...m.up, ...m.line.slice(1, -1).reverse()], mix(k.lip, k.deep, 0.32)), f([a, ...m.line.slice(1, -1), b, [23.4, y + m.low * 0.72], [17.4, y + m.low], [10.6, y + m.low * 0.76]], k.lip),
    f([[13, y + m.low * 0.36], [18, y + m.low * 0.26], [22.4, y + m.low * 0.34], [18, y + m.low * 0.62]], mix(k.lip, "#fff0e0", 0.35)),
    m.teeth && group(f([[a[0] + 3, a[1] - 0.4], ...m.line.slice(1, -1), [b[0] - 3, b[1] - 0.4], [23.4, y + 3.2], [17.4, y + 4], [10.6, y + 3.4]], "#f6f1e4"), P.strokes([10, 13.6, 17.2, 20.6, 24].map((x) => [[x, y - 0.6], [x, y + 3]]), 0.7, "#8f7c68")), l(m.line, 1.5, mix(k.deep, "#2a0d08", 0.55), [0.5, 0.35]), l([[10.6, y + m.low + 2.6], [17, y + m.low + 3.6], [22.6, y + m.low + 2.4]], 1.5, k.half));
}
const EAR = [[-22, -84], [-28, -87], [-32, -80], [-30, -69], [-25.6, -62], [-22, -65]];

// Everything of a face but the hair. k holds skin colours: base, half (turned from the light), deep (folds), light, blush, lip.
function face(k) {
  const jaw = FACES[k.face || "woman"], e = EYES[k.eyes || "plain"], outline = [...jaw, ...CROWN];
  const n = k.near ?? 0; // how far the shaded side comes forward
  const side = [...jaw.slice(7), [-28, -92], [-26, -112], [-16, -122], [-13 + n, -108], [-17 + n, -92], [-13 + n, -76], [-11 + n, -62], [-3 + n, -46], [7, -36]];
  return group(
    k.ear !== false && group(f(EAR, k.half), l([[-23.6, -81], [-28, -82], [-28.8, -75], [-25, -68]], 1.1, k.deep)),
    f(outline, k.base), f(side, k.half),
    // sockets, the hollow under the cheekbone, the blush and the light on brow and cheek
    f([[-14, -86], [-6, -91.4], [6, -90.6], [12.6, -84], [10.6, -76], [2, -72.4], [-9, -73.4], [-14.6, -79]], mix(k.base, k.half, k.socket ?? 0.55)), f([[18.6, -88], [27, -91], [35.6, -86], [36, -78], [30, -73.4], [21, -74.6]], mix(k.base, k.half, k.socket ?? 0.5)),
    f([[-12, -67], [-2, -71], [8, -68], [9, -60], [2, -53], [-7, -54]], mix(k.base, k.blush, 0.36 * (k.flush ?? 0.5))), f([[-9, -65], [-1, -68], [5, -65], [4, -59], [-3, -57]], mix(k.base, k.blush, 0.72 * (k.flush ?? 0.5))), f([[28.6, -69], [37, -71], [37.4, -62], [33, -54], [28, -60]], mix(k.base, k.blush, 0.5 * (k.flush ?? 0.5))),
    k.hollow && group(f([[-20, -70], [-8, -64], [3, -53], [4, -46], [-5, -50], [-14, -58]], mix(k.half, k.deep, 0.2)), f([[36, -62], [31, -56], [31, -46], [34, -50]], mix(k.half, k.deep, 0.2))),
    f([[-4, -116], [10, -121], [26, -116], [32, -104], [24, -99], [8, -99.6], [-5, -103]], mix(k.base, k.light, 0.6)), f([[-6, -70.6], [3, -72.4], [8, -69.6], [1, -67.4]], mix(k.base, k.light, 0.7)), f([[29, -72.4], [35.6, -73.4], [35, -69], [30, -69]], mix(k.base, k.light, 0.7)),
    f([[10, -38], [16, -40], [21, -37], [16, -33.6]], mix(k.base, k.light, 0.5)),
    k.lines && lines(k), k.stubble && stubble(k, jaw),
    eye(...e.near, e, k, false), eye(...e.far, e, k, true), k.lines !== "young" && k.frown && frown(k), brows(k), nose(k), mouth(k), l(jaw.slice(5, 11), 0.9, k.deep, [0.1, 0.2]));
}
// The two lines between Heathcliff's eyes (Ch. 7, ¶29).
const frown = (k) => group(l([[13.4, -97], [14.4, -91], [13.2, -86.6]], 1.5, k.deep), l([[18, -97], [17.4, -91.6], [18.4, -87.4]], 1.3, k.deep));
const lines = (k) => group(l([[8.4, -58], [3.6, -53], [1.4, -46]], 1.1, mix(k.half, k.deep, 0.7)), l([[30, -58], [32, -52], [31.6, -46.6]], 0.9, mix(k.half, k.deep, 0.7)), l([[-9, -71], [-3, -69], [4, -70]], 1, mix(k.half, k.deep, 0.6)), l([[22, -71], [27, -69.6], [32, -71]], 0.9, mix(k.half, k.deep, 0.6)),
  k.lines === "old" && group(l([[-6, -108], [8, -110.4], [28, -107.6]], 0.9, mix(k.half, k.deep, 0.5)), l([[-4, -102.6], [8, -104.6], [26, -102.4]], 0.9, mix(k.half, k.deep, 0.5)), l([[-15, -83], [-19, -86]], 0.9, k.deep), l([[-15, -80], [-20, -79.6]], 0.9, k.deep), l([[-6, -44], [-9, -38]], 1, k.deep)));
const stubble = (k, jaw) => group(f([[2, -47], [8, -54.6], [17, -56], [26, -54.6], ...jaw.slice(5, 11), [-17, -62], [-10, -52]], mix(k.base, k.stubble, 0.24)), f([[6, -41], [14, -38], [22, -38.6], ...jaw.slice(6, 10), [-10, -48]], mix(k.half, k.stubble, 0.34)));

// Neck and the shade the chin throws on it.
function neck(k, { wide = 1, low = 6 } = {}) {
  const a = -14 - 14 * wide, b = -2 + 14 * wide;
  return group(f([[a + 2, -58], [b - 2, -46], [b, -26], [b + 2, -8], [b + 9, low], [0, low + 9], [a - 10, low], [a - 2, -12], [a, -34]], k.base), f([[a + 2, -60], [b - 1, -46], [b + 0.4, -27], [2, -20], [-8, -8], [-10, low + 3], [a - 10, low], [a - 2, -12], [a, -34]], k.half), l([[b - 4, -20], [b - 7, -6], [b - 3, low - 1]], 1.2, mix(k.half, k.deep, 0.4)));
}

module.exports = { f, l, dot, mix, face, neck, EYES, FACES, BROWS, MOUTHS };
