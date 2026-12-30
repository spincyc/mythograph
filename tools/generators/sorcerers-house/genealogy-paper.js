// Minimal geometry simplification helper retained strictly for shared use by valley-far.js.
"use strict";

const K = require("../../kit/shapes");
const { group, dist } = K;

function thinned(loop, slack) {
  const far = loop.reduce((b, p, i) => (dist(p, loop[0]) > dist(loop[b], loop[0]) ? i : b), 0);
  const run = (pts) => {
    if (pts.length < 3) return pts;
    const [a, b] = [pts[0], pts.at(-1)], l = dist(a, b) || 1;
    const off = pts.map((p) => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l);
    const m = off.reduce((k, v, i) => (v > off[k] ? i : k), 0);
    return off[m] <= slack ? [a, b] : [...run(pts.slice(0, m + 1)).slice(0, -1), ...run(pts.slice(m))];
  };
  return [...run(loop.slice(0, far + 1)).slice(0, -1), ...run([...loop.slice(far), loop[0]]).slice(0, -1)];
}

const parted = (list) => {
  list.forEach((s, i) => {
    const last = list[i - 1];
    if (last && last.tint === s.tint && /^#/.test(s.tint)) {
      list[i] = { ...s, tint: s.tint.slice(0, 6) + (parseInt(s.tint[6], 16) ^ 1).toString(16) };
    }
  });
  return list;
};

const slight = (part, speck = 1.7, slack = 0.22) => {
  const g = group(part);
  return {
    ...g,
    structures: parted(
      g.structures
        .filter((s) => {
          const xs = s.points.map((p) => p[0]), ys = s.points.map((p) => p[1]);
          return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) > speck;
        })
        .map((s) => (s.points.length > 6 && s.points.length < 50 ? { ...s, points: thinned(s.points, slack) } : s)),
    ),
  };
};

module.exports = { slight };
