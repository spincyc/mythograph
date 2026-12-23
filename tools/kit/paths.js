// Curves, tapered pen strokes and hatching, for the figures, emblems and scenes of
// a plate drawn to standard 3, and the path strings that boards take.
//
// The first group gives points. d() turns points into a path string for a board, and
// soft(), facet(), pen() and the hatches turn them into parts for an elevation (see
// shapes.js). A soft outline is a curve through its points that keeps every corner
// sharper than 62 degrees, so twelve points can hold a whole arm.
const K = require("./shapes");
const { structurePath } = require("../../atlas/render/elevation");
const { rad, dist, times, dice, shape, group, round } = K;

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const polar = (x, y, r, deg) => [x + r * Math.cos(rad(deg)), y + r * Math.sin(rad(deg))];

// ---- outlines, as points ----
const ellipse = (x, y, rx, ry = rx, n = 12) => K.ring(x, y, rx, ry, n);
const circle = (x, y, r, n = 12) => ellipse(x, y, r, r, n);
const poly = (x, y, r, n, turn = -90) => times(n, (i) => polar(x, y, r, turn + (360 * i) / n));
const star = (x, y, outer, inner, n = 5, turn = -90) => times(2 * n, (i) => polar(x, y, i % 2 ? inner : outer, turn + (180 * i) / n));
const diamond = (x, y, rx, ry = rx) => [[x, y - ry], [x + rx, y], [x, y + ry], [x - rx, y]];
const drop = (x, y, r) => [[x, y - r * 1.7], [x + r * 0.55, y - r * 0.6], [x + r * 0.95, y + r * 0.25], [x + r * 0.62, y + r * 0.86], [x, y + r * 1.05], [x - r * 0.62, y + r * 0.86], [x - r * 0.95, y + r * 0.25], [x - r * 0.55, y - r * 0.6]];
const crescent = (x, y, r, phase = 0.34) => [...K.arc(x, y, r, r, -90, 90, 8), ...K.arc(x, y, r * (1 - 2 * phase), r, 90, -90, 8).slice(1, -1)];
// A leaf, petal or feather from a to b; bend pushes its middle sideways.
const leaf = (a, b, w, bend = 0) => {
  const l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, at = (t, s) => { const p = lerp(a, b, t), k = bend * 4 * t * (1 - t) + s * w; return [p[0] + nx * k, p[1] + ny * k]; };
  return [a, at(0.28, 0.42), at(0.55, 0.5), at(0.82, 0.26), b, at(0.82, -0.26), at(0.55, -0.5), at(0.28, -0.42)];
};
// A tongue of fire h high on the middle of its foot.
const flame = (x, y, w, h, lean = 0) => [[x, y], [x - w * 0.42, y - h * 0.1], [x - w * 0.5, y - h * 0.32], [x - w * 0.26 + lean * 0.3, y - h * 0.58], [x - w * 0.3 + lean * 0.6, y - h * 0.8], [x + lean, y - h], [x + w * 0.1 + lean * 0.6, y - h * 0.72], [x + w * 0.42, y - h * 0.46], [x + w * 0.46, y - h * 0.2], [x + w * 0.26, y - h * 0.04]];
// A straight blade from hilt a to point b.
const blade = (a, b, w, tip = 0.16) => { const l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, on = (t, s) => { const p = lerp(a, b, t); return [p[0] + nx * s * w, p[1] + ny * s * w]; }; return [on(0, 0.5), on(1 - tip, 0.38), b, on(1 - tip, -0.38), on(0, -0.5)]; };
// A limb or a snake: a line with its own width at each point, given as one outline.
// cap rounds the end it starts from.
function limb(points, widths, { cap = false } = {}) {
  const n = points.length - 1, w = (i) => (Array.isArray(widths) ? widths[Math.min(i, widths.length - 1)] : widths) / 2;
  const side = (s) => points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n, i + 1)], l = dist(a, b) || 1;
    return [p[0] - ((b[1] - a[1]) / l) * w(i) * s, p[1] + ((b[0] - a[0]) / l) * w(i) * s];
  });
  if (!cap) return [...side(1), ...side(-1).reverse()];
  const [p, q] = points, l = dist(p, q) || 1, r = w(0), x = (q[0] - p[0]) / l, y = (q[1] - p[1]) / l, on = (s) => [p[0] - x * r * 0.62 - y * r * s, p[1] - y * r * 0.62 + x * r * s];
  return [...side(1), ...side(-1).reverse(), on(-0.72), [p[0] - x * r * 0.9, p[1] - y * r * 0.9], on(0.72)];
}
// The part of a line between two fractions of its length.
function along(points, t) {
  const total = points.slice(1).reduce((s, p, i) => s + dist(points[i], p), 0);
  let left = total * Math.max(0, Math.min(1, t));
  for (let i = 1; i < points.length; i++) {
    const l = dist(points[i - 1], points[i]);
    if (left <= l || i === points.length - 1) {
      const p = lerp(points[i - 1], points[i], l ? Math.min(1, left / l) : 0), a = points[i - 1], b = points[i];
      return { at: p, dir: l ? [(b[0] - a[0]) / l, (b[1] - a[1]) / l] : [1, 0] };
    }
    left -= l;
  }
}

// ---- path strings for boards ----
const flat = (points, closed) => "M" + points.map((p) => p.map(round).join(" ")).join("L") + (closed ? "Z" : "");
// d(points) is a closed soft curve; { soft: false } keeps the sides straight and
// { closed: false } leaves a line open.
// Boards read capitals only, so the renderer's relative steps are added up again.
function absolute(path) {
  let x = 0, y = 0;
  return path.replace(/([Mlc])([^MlcZ]*)/g, (_, cmd, rest) => {
    const n = rest.match(/-?\d*\.?\d+/g).map(Number), p = [];
    for (let i = 0; i < n.length; i += 2) p.push(cmd === "M" ? [n[i], n[i + 1]] : [x + n[i], y + n[i + 1]]);
    [x, y] = p.at(-1);
    return (cmd === "M" ? "M" : cmd.toUpperCase()) + p.map((q) => q.map(round).join(" ")).join(" ");
  });
}
const d = (points, { soft = true, closed = true } = {}) => (closed && soft ? absolute(structurePath({ points, soft })) : flat(soft && !closed ? K.smooth(points, 6) : points, closed));
const circlePath = (x, y, r) => ellipsePath(x, y, r, r);
function ellipsePath(x, y, rx, ry) {
  const a = rx * 0.5523, b = ry * 0.5523, p = (...v) => v.map(round).join(" ");
  return `M${p(x, y - ry)}C${p(x + a, y - ry, x + rx, y - b, x + rx, y)}C${p(x + rx, y + b, x + a, y + ry, x, y + ry)}C${p(x - a, y + ry, x - rx, y + b, x - rx, y)}C${p(x - rx, y - b, x - a, y - ry, x, y - ry)}Z`;
}
const starPath = (x, y, outer, inner, n = 4, turn = -90) => flat(star(x, y, outer, inner, n, turn), true);
const diamondPath = (x, y, rx, ry = rx) => flat(diamond(x, y, rx, ry), true);
const polyPath = (points, closed = false) => flat(points, closed);

// ---- parts for elevations ----
const soften = (part) => ({ structures: part.structures.map((s) => ({ ...s, soft: true })), lines: part.lines });
const soft = (points, tint, kind = "interior", hatch) => soften(shape(points, kind, tint, hatch));
// Planes without an outline: a tinted one, a shadow, a pool of light.
const facet = (points, tint, curved = true) => (curved ? soften(shape(points, "facet", tint)) : shape(points, "facet", tint));
const shadow = (points, curved = true) => (curved ? soften(shape(points, "shade")) : shape(points, "shade"));
const glow = (points, tint) => soften(shape(points, "glow", tint));

// Several outlines as one shape. The bridges between them are walked both ways, so
// they enclose nothing.
const joined = (rings) => (rings.length ? [...rings.flatMap((r) => [...r, r[0]]), ...rings.slice(0, -1).map((r) => r[0]).reverse()] : []);
// One stroke of the pen along a line. It swells to w and tapers to nothing at the
// ends; press [from, to] keeps some width at either end.
function pen(points, w = 1, { tint, press = [0, 0], curved = points.length > 2 } = {}) {
  const line = curved ? K.smooth(points, Math.max(3, points.slice(1).reduce((s, p, i) => s + dist(points[i], p), 0) / 9)) : points.length > 2 ? points : [points[0], lerp(points[0], points[1], 0.45), points[1]];
  const n = line.length - 1, at = (t) => Math.max(Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7, press[0] * (1 - t), press[1] * t);
  return shape(limb(line, line.map((_, i) => Math.max(0.05, w * at(i / n)))), "pen", tint);
}
const spindle = (a, b, w) => { const m = lerp(a, b, 0.4), l = dist(a, b) || 1, nx = (-(b[1] - a[1]) / l) * w / 2, ny = ((b[0] - a[0]) / l) * w / 2; return [a, [m[0] + nx, m[1] + ny], b, [m[0] - nx, m[1] - ny]]; };
// Many short strokes as one shape. strokes: [[a, b], ...].
const strokes = (pairs, w = 0.7, tint) => (pairs.length ? shape(joined(pairs.map(([a, b]) => spindle(a, b, w))), "pen", tint) : null);
// Parallel strokes inside an outline, thick where they start and fading out. reach is
// how much of each chord they cover, so 0.5 shades one side of a form.
function hatch(outline, { angle = 45, gap = 3, w = 0.7, reach = 1, from = 0, tint, seed = 5, cross = false } = {}) {
  const rnd = dice(seed), c = Math.cos(rad(-angle)), s = Math.sin(rad(-angle)), turn = ([x, y]) => [x * c - y * s, x * s + y * c], back = ([x, y]) => [x * c + y * s, -x * s + y * c];
  const pts = outline.map(turn), ys = pts.map((p) => p[1]), out = [];
  for (let y = Math.min(...ys) + gap * 0.6; y < Math.max(...ys); y += gap * rnd(0.86, 1.14)) {
    const xs = [];
    pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if (ay > y !== by > y) xs.push(ax + ((bx - ax) * (y - ay)) / (by - ay)); });
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const l = xs[i + 1] - xs[i];
      if (l < gap * 0.5) continue;
      const a = xs[i] + l * from + Math.min(0.4, l * 0.05), b = a + (l * reach - Math.min(0.8, l * 0.1)) * rnd(0.8, 1);
      out.push([back([a, y]), back([Math.min(b, xs[i + 1] - 0.3), y])]);
    }
  }
  return group(strokes(out, w, tint), cross && hatch(outline, { angle: angle + 62, gap: gap * 1.25, w: w * 0.8, reach, from, tint, seed: seed + 1 }));
}
// Strokes that lean across a form from one of its edges: rounds a limb, a neck, a hill.
// edge and far are lines of equal sense; reach is how far across they go.
function contour(edge, far, { n = 8, w = 0.7, reach = 0.4, bow = 0, span = [0.04, 0.96], tint, seed = 3 } = {}) {
  const rnd = dice(seed);
  return strokes(times(n, (i) => {
    const t = span[0] + ((span[1] - span[0]) * (i + 0.5)) / n, a = along(edge, t).at, b = along(far, Math.min(1, t + bow)).at;
    return [a, lerp(a, b, reach * rnd(0.7, 1.1))];
  }), w, tint);
}

module.exports = {
  lerp, polar, along, ellipse, circle, poly, star, diamond, drop, crescent, leaf, flame, blade, limb,
  d, circlePath, ellipsePath, starPath, diamondPath, polyPath,
  soften, soft, facet, shadow, glow, pen, strokes, hatch, contour, joined,
};
