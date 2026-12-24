// Points, outlines and surfaces for elevation sheets (cutaways and scenes).
//
// A "part" is { structures: [...], lines: [...] }, the two lists an elevation
// sheet takes. Parts are plain data: place() moves them, group() adds them up.
// The renderer draws every structure first, in order, and every line on top of
// them all, so a line can never pass behind a wall. Leave it out instead, or
// use stroke(), which draws a thin line as a structure.
//
// Surfaces are given as left, top, width, height. Everything in figures.js
// stands on its feet: the middle of the thing, and the ground below it.

const INK = "#2f251c";
const round = (v) => Math.round(v * 10) / 10 + 0;
const rad = (deg) => (deg * Math.PI) / 180;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i, n));
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
// A tint made darker (k < 1) or lighter (k > 1).
const shade = (tint, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(tint.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");

// A repeatable random number between lo and hi. The same seed draws the same sheet.
function dice(seed = 7) {
  let s = seed >>> 0;
  const next = () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 3; i++) next();
  return (lo = 0, hi = 1) => lo + (hi - lo) * next();
}

// ---- parts ----
// Stops at the line that made a bad number, not later in the compiler.
const sound = (points) => {
  if (!points.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))) throw Error("A point is not a pair of numbers. Check the order of the arguments: " + JSON.stringify(points.slice(0, 6)));
  return points;
};
const shape = (points, kind = "masonry", tint, hatch) =>
  ({ structures: [{ points: sound(points), kind, ...(hatch && { hatch }), ...(tint && { tint }) }], lines: [] });
const line = (points, weight = 0.8, kind = "wall", minZoom) =>
  ({ structures: [], lines: [{ points: sound(points), ...(kind !== "wall" && { kind }), weight, ...(minZoom && { minZoom }) }] });
const group = (...parts) => {
  const all = parts.flat(Infinity).filter(Boolean);
  return { structures: all.flatMap((p) => p.structures), lines: all.flatMap((p) => p.lines) };
};
// Whose a part is: the name of one journey, or a list of names. When a reader chooses that
// journey the plate steps back, and these marks keep their full colour.
const belongs = (of, ...parts) => { const all = group(...parts); const own = (s) => ({ ...s, of }); return { structures: all.structures.map(own), lines: all.lines.map(own) }; };
// A line in the structure layer, so that later shapes can cover it.
const stroke = (points, kind = "scaffold", tint) => {
  const back = points.slice(0, -1).reverse();
  return shape(points.length > 2 ? [...points, ...back.slice(0, -1)] : [points[0], [(points[0][0] + points[1][0]) / 2, (points[0][1] + points[1][1]) / 2 + 0.1], points[1]], kind, tint);
};
// Draw a part about its own origin, then scale, flip, turn and move it.
function place(part, x, y, { scale = 1, flip = false, turn = 0 } = {}) {
  const c = Math.cos(rad(turn)), s = Math.sin(rad(turn)), k = flip ? -scale : scale;
  const move = ([px, py]) => [x + px * k * c - py * scale * s, y + px * k * s + py * scale * c];
  return {
    structures: part.structures.map((t) => ({ ...t, points: t.points.map(move) })),
    lines: part.lines.map((t) => ({ ...t, points: t.points.map(move), weight: (t.weight ?? 1) * scale })),
  };
}

// ---- points ----
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ring = (x, y, rx, ry = rx, n = 14) => arc(x, y, rx, ry, 0, 360, n).slice(0, n);
const arc = (x, y, rx, ry, from, to, n = 8) =>
  times(n + 1, (i) => {
    const a = rad(from + ((to - from) * i) / n);
    return [x + rx * Math.cos(a), y + ry * Math.sin(a)];
  });
const turned = (points, deg, cx = 0, cy = 0) => place(shape(points.map(([x, y]) => [x - cx, y - cy])), cx, cy, { turn: deg }).structures[0].points;

// A soft curve through the points (Catmull-Rom). step is the longest straight piece.
function smooth(points, step = 8, closed = false) {
  const m = points.length, out = [], at = (i) => (closed ? points[(i + m) % m] : points[Math.max(0, Math.min(m - 1, i))]);
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], n = Math.max(2, Math.ceil(dist(b, c) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
  }
  if (!closed) out.push(points[m - 1]);
  return out;
}
// A coast, crag or torn edge from a few points: each side is bent at random, twice.
// skip(a, b) keeps chosen sides straight, such as those beyond the frame.
function rough(points, { amp = 5, seed = 7, levels = 2, closed = true, skip = () => false } = {}) {
  const rnd = dice(seed);
  let pts = points.map((p) => p.slice());
  for (let l = 0; l < levels; l++) {
    const out = [], n = pts.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % n], len = dist(a, b);
      out.push(a);
      if (len < 2.5 * amp || skip(a, b)) continue;
      const k = (rnd(-1, 1) * Math.min(amp, len * 0.22)) / (l + 1), m = rnd(0.42, 0.58);
      out.push([a[0] + (b[0] - a[0]) * m - ((b[1] - a[1]) / len) * k, a[1] + (b[1] - a[1]) * m + ((b[0] - a[0]) / len) * k]);
    }
    if (!closed) out.push(pts[n - 1]);
    pts = out;
  }
  return pts;
}
// The same line moved sideways by d (to the right of its direction when d > 0).
const offset = (points, d) => points.map((p, i) => {
  const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)], l = dist(a, b) || 1;
  return [p[0] - ((b[1] - a[1]) / l) * d, p[1] + ((b[0] - a[0]) / l) * d];
});
// A road, limb or river of changing width along a line, as one outline.
function ribbon(points, from, to = from) {
  const n = points.length - 1, side = (sign) => points.map((p, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n, i + 1)], l = dist(a, b) || 1, w = (sign * (from + ((to - from) * i) / n)) / 2;
    return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
  });
  return [...side(-1), ...side(1).reverse()];
}
// A broad arrow along a curve, for a march, an army or a wind.
function arrow(points, { tail = 5, neck = 8, head = 20, length = 24 } = {}) {
  const s = smooth(points, 9), tip = s.at(-1);
  let i = s.length - 1, left = length;
  while (i > 1 && left > 0) left -= dist(s[i], s[--i]);
  const body = ribbon(s.slice(0, i + 1), tail, neck), e = s[i], a = Math.atan2(tip[1] - e[1], tip[0] - e[0]);
  const barb = (sign) => [e[0] - (Math.sin(a) * sign * head) / 2, e[1] + (Math.cos(a) * sign * head) / 2];
  return [...body.slice(0, i + 1), barb(-1), tip, barb(1), ...body.slice(i + 1)];
}
// Arms of a spiral, as a list of lines: a whirlpool, a galaxy, a spell.
const spiral = (x, y, r, { turns = 1.35, arms = 2, turn = 0, squash = 0.82, flip = false } = {}) =>
  times(arms, (a) => times(17, (i) => {
    const t = i / 16, th = rad(turn) + (a * 2 * Math.PI) / arms + (flip ? 1 : -1) * t * turns * 2 * Math.PI, q = r * (0.12 + 0.88 * t ** 0.8);
    return [x + Math.cos(th) * q, y + Math.sin(th) * q * squash];
  }));
// Parallel strokes drawn as one line, joined end to end. The joins should lie on an outline.
const serpent = (pairs) => pairs.flatMap(([a, b], i) => (i % 2 ? [b, a] : [a, b]));
// n strokes hanging from the edge a-b, drawn as one line: rails, fringes, teeth.
const comb = (a, b, n, [dx, dy]) => times(n, (i) => {
  const t = n > 1 ? i / (n - 1) : 0, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return [q, [q[0] + dx, q[1] + dy], q];
}).flat();
// Where a line of points stands at x, for setting things down on a slope.
function heightAt(points, x) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1][0] <= points[i][0] ? [points[i - 1], points[i]] : [points[i], points[i - 1]];
    if (x >= a[0] && x <= b[0]) return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1);
  }
  return points[x < points[0][0] ? 0 : points.length - 1][1];
}

// ---- surfaces ----
// Earth, rock or sand under a skyline, down to a level base.
const ground = (top, base, { tint = "#bfa77e", hatch = "diagonal", kind = "masonry" } = {}) =>
  shape([...top, [top.at(-1)[0], base], [top[0][0], base]], kind, tint, hatch);
// Beds of rock below that skyline. depths are measured down from it.
function strata(top, base, depths, { tints = ["#b98f5c", "#c79f69", "#a98254"], seed = 3, wobble = 4 } = {}) {
  const rnd = dice(seed);
  return group(depths.map((d, i) => ground(top.map(([x, y]) => [x, y + d + rnd(-wobble, wobble)]), base, { tint: tints[i % tints.length], hatch: null, kind: "interior" })));
}
// Short strokes down a slope, longest where it is steepest.
function hachures(top, { length = 14, gap = 7, weight = 0.5, seed = 5 } = {}) {
  const rnd = dice(seed), pairs = [];
  for (const [x, y] of smooth(top, gap)) pairs.push([[x, y + 3], [x + rnd(-2, 2), y + 3 + length * rnd(0.4, 1)]]);
  return group(pairs.map((p, i) => line(p, weight, "wall", i % 2 ? 1.5 : undefined)));
}
// Water fills its box below a gentle swell. The renderer rules the ripples itself.
function water(x, y, w, h, { tint, swell = 1.4, waves = 3, seed = 9 } = {}) {
  const rnd = dice(seed), top = times(Math.max(2, Math.round(w / 12)) + 1, (i, n) => [x + (w * i) / (n - 1), y + swell * Math.sin(i * 1.7)]);
  const curl = () => { const a = x + rnd(0.04, 0.7) * w, b = y + rnd(0.2, 0.92) * h, l = Math.min(w * 0.24, 46); return stroke(smooth([[a, b], [a + l / 3, b - 2], [a + (l * 2) / 3, b + 1.4], [a + l, b - 1]], 9), "interior", tint || "#a9c1bd"); };
  return group(shape([...top, [x + w, y + h], [x, y + h]], "water", tint), times(waves, curl));
}
// A flat bank of cloud. y is its lower edge.
function cloud(x, y, w, h = 9, tint = "#f2ead8") {
  const n = Math.max(3, Math.round(w / 21)), s = w / n, pts = [[x, y]];
  for (let i = 0; i < n; i++) {
    const k = Math.sin((Math.PI * (i + 0.5)) / n) ** 0.6, r = h * (0.55 + 0.5 * k);
    for (let a = 1; a < 5; a++) pts.push([x + s * (i + 0.5 - 0.5 * Math.cos((Math.PI * a) / 5)), y - h * 0.35 * k - r * Math.sin((Math.PI * a) / 5)]);
  }
  return group(shape([...pts, [x + w, y]], "interior", tint), line([[x + w * 0.22, y - 3.2], [x + w * 0.7, y - 3.2]], 0.5, "wall", 1.5));
}
const sun = (x, y, r = 14, tint = "#f0c46a") => group(
  shape(times(32, (i) => { const a = rad(i * 11.25), q = i % 2 ? r * 1.45 : r * 1.16; return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), "interior", "#f6dfa4"),
  shape(ring(x, y, r, r, 26), "interior", tint));
// phase 1 is full, 0.3 a crescent, -0.3 a crescent facing the other way.
const moon = (x, y, r = 14, phase = 1, tint = "#fbf3dc") => shape(Math.abs(phase) >= 1 ? ring(x, y, r, r, 26)
  : [...arc(x, y, r, r, -90, 90, 14), ...arc(x, y, r * (1 - 2 * Math.abs(phase)), r, 90, -90, 14)].map(([a, b]) => [phase < 0 ? 2 * x - a : a, b]), "interior", tint);
// Roofs of a far town along one base line, as a single shape.
function skyline(x, y, w, { low = 10, high = 30, tint = "#c2b79e", seed = 11, depth = 20, step = [12, 20] } = {}) {
  const rnd = dice(seed), pts = [[x, y + depth]];
  for (let a = x; a < x + w;) {
    const b = Math.min(rnd(...step), x + w - a), h = rnd(low, high), g = Math.min(b / 2, rnd(3, 7));
    pts.push([a, y - h], ...(rnd() < 0.22 ? [] : [[a + b / 2, y - h - g]]), [a + b, y - h]);
    a += b;
  }
  return shape([...pts, [x + w, y + depth]], "interior", tint);
}

// ---- building ----
// stuff: "brick" (courses), "stone" (some blocks picked out), "timber" (a frame) or "plain".
function wall(x, y, w, h, { stuff = "brick", tint, seed = 5 } = {}) {
  const rnd = dice(seed), face = shape(box(x, y, w, h), "masonry", tint || (stuff === "timber" ? "#eadfc4" : "#cfc3ab"), stuff === "brick" ? "brick" : undefined);
  if (stuff === "stone") {
    // Courses ruled across the face, and here and there one block a shade darker or lighter.
    const course = Math.min(8, h / 3), rows = Math.floor(h / course), blocks = [];
    for (let j = 0; j < rows; j++) for (let a = x + rnd(0, 9); a < x + w - 6;) {
      const l = Math.min(rnd(9, 16), x + w - a);
      if (rnd() < 0.3) blocks.push(shape(box(a + 0.6, y + j * course + 0.6, l - 1.2, course - 1.2), "masonry", shade(tint || "#cfc3ab", rnd() < 0.5 ? 0.9 : 1.05)));
      a += l;
    }
    return group(face, line(serpent(times(rows - 1, (j) => [[x, y + (j + 1) * course], [x + w, y + (j + 1) * course]])), 0.35), blocks);
  }
  if (stuff !== "timber") return face;
  const n = Math.max(2, Math.round(w / 14)), s = w / n, m = Math.round(h / 20) || 1, beam = (a, b) => shape(ribbon([a, b], 1.7), "roof", "#6a4a2c");
  return group(face, times(m, (j) => { const u = y + (h * j) / m, v = h / m; return [[x, 1], [x + w, -1]].map(([a, d]) => beam([a, u + v * 0.55], [a + d * s * 0.7, u])); }),
    times(n + 1, (i) => beam([x + s * i, y], [x + s * i, y + h])), times(m + 1, (j) => beam([x, y + (h * j) / m], [x + w, y + (h * j) / m])));
}
// Merlons standing on the line y.
function battlement(x, y, w, { h = 6, n = Math.max(2, Math.round(w / 12)), tint = "#cfc3ab", kind = "masonry" } = {}) {
  const s = w / (2 * n - 1), pts = [[x, y + 3], [x, y - h]];
  for (let i = 0; i < n; i++) pts.push([x + 2 * i * s, y - h], [x + (2 * i + 1) * s, y - h], [x + (2 * i + 1) * s, y], ...(i < n - 1 ? [[x + (2 * i + 2) * s, y]] : []));
  return shape([...pts, [x + w, y + 3]], kind, tint);
}
// Outline of an opening. style: "round", "pointed", "vault" (a low arch) or "flat".
const opening = (x, y, w, h, style = "round") => {
  const m = x + w / 2, r = Math.min(w / 2, h);
  if (style === "flat") return box(x, y, w, h);
  if (style === "vault") return [[x, y + h], ...arc(m, y + h * 0.42, w / 2, h * 0.42, 180, 360, 12), [x + w, y + h]];
  if (style === "pointed") { const r2 = Math.min(w * 0.95, h * 0.8); return [[x, y + h], [x, y + r2], [x + w * 0.07, y + r2 * 0.55], [x + w * 0.24, y + r2 * 0.24], [m, y], [x + w * 0.76, y + r2 * 0.24], [x + w * 0.93, y + r2 * 0.55], [x + w, y + r2], [x + w, y + h]]; }
  return [[x, y + h], ...arc(m, y + r, w / 2, r, 180, 360, 8), [x + w, y + h]];
};
const arch = (x, y, w, h, { style = "round", kind = "interior", tint = "#efe3c8" } = {}) => shape(opening(x, y, w, h, style), kind, tint);
// A row of columns carrying arches.
function arcade(x, y, w, h, n = 5, { tint = "#e6d9ba", open = "#efe3c8", style = "round" } = {}) {
  const s = w / n;
  return group(shape(box(x, y, w, h), "masonry", tint), times(n, (i) => arch(x + s * i + s * 0.12, y + h * 0.1, s * 0.76, h * 0.9, { style, tint: open })));
}
const window = (x, y, w, h, { style = "pointed", tint = "#e9cf8e", bars = h > 22 } = {}) =>
  group(shape(opening(x, y, w, h, style), "glass", tint), bars && line([[x + w / 2, y + 1], [x + w / 2, y + h], [x + w / 2, y + h * 0.55], [x, y + h * 0.55], [x + w, y + h * 0.55]], 0.5));
// Two leaves, boards and a ring. open: a black doorway.
const door = (x, y, w, h, { style = "round", tint = "#6a4a2c", open = false } = {}) =>
  group(shape(opening(x, y, w, h, style), "roof", open ? "#2a211a" : tint), !open && line([[x + w / 2, y + h], [x + w / 2, y + h * 0.12]], 0.5), !open && line([[x + w * 0.62, y + h * 0.58], [x + w * 0.62 + 0.1, y + h * 0.58]], 1.6));
// n treads going up to the right. x, y is the foot of the flight.
function stairs(x, y, w, h, n = 8, { tint = "#d8cbab", flip = false, solid = true } = {}) {
  const at = (a) => (flip ? x + w - a : x + a), pts = [];
  for (let i = 0; i < n; i++) pts.push([at((w * i) / n), y - (h * i) / n], [at((w * i) / n), y - (h * (i + 1)) / n]);
  const top = [...pts, [at(w), y - h]];
  return shape([...top, ...(solid ? [[at(w), y]] : [[at(w), y - h + Math.min(h, 8)], [at(8), y]])], "masonry", tint);
}
// style: "gable", "hip", "lean", "cone", "dome". x, y, w is the top of the wall below.
function roof(x, y, w, h, { style = "gable", tint, over = 4, courses = h > 24 } = {}) {
  const a = x - over, b = x + w + over, m = x + w / 2;
  const pts = { gable: [[a, y], [m, y - h], [b, y]], cone: [[a, y], [m, y - h], [b, y]], hip: [[a, y], [x + w * 0.2, y - h], [x + w * 0.8, y - h], [b, y]], lean: [[a, y], [a, y - h * 0.15], [b, y - h], [b, y]], dome: [[a, y], ...arc(m, y, w / 2 + over / 2, h, 180, 360, 12), [b, y]] }[style];
  if (!pts) throw Error("roof style " + style);
  const rows = courses && (style === "gable" || style === "hip") ? [0.3, 0.55, 0.78].map((t) => { const e = (style === "hip" ? w * 0.2 + over : w / 2 + over) * t; return line([[a + e + 2, y - h * t], [b - e - 2, y - h * t]], 0.4); }) : [];
  return group(shape(pts, "roof", tint), rows, style === "dome" && shape(ring(m, y - h - 2.4, 2.4, 2.4, 8), "metal", "#d9a93c"));
}
const column = (x, y, w, h, tint = "#efe6cd") => shape([[x - w * 0.8, y], [x + w * 0.8, y], [x + w * 0.5, y + w * 0.7], [x + w * 0.5, y + h - w * 0.6], [x + w * 0.8, y + h], [x - w * 0.8, y + h], [x - w * 0.5, y + h - w * 0.6], [x - w * 0.5, y + w * 0.7]], "interior", tint);
const ladder = (from, to) => line([from, to], 0.9, "shaft");

module.exports = {
  INK, round, rad, times, dist, dice, shade, shape, line, group, belongs, stroke, place,
  box, ring, arc, turned, smooth, rough, offset, ribbon, arrow, spiral, serpent, comb, heightAt,
  ground, strata, hachures, water, cloud, sun, moon, skyline,
  wall, battlement, opening, arch, arcade, window, door, stairs, roof, column, ladder,
};
