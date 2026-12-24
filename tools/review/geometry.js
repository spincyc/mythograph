// What is on a sheet, in grid units: every mark an SVG paints, and the few
// questions about shapes that the review asks. It knows nothing of any form.
const { typeWidth } = require("../type");

// ── What was drawn ─────────────────────────────────────────────────────────

const times = ([a, b, c, d, e, f], [g, h, i, j, k, l]) =>
  [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const put = ([a, b, c, d, e, f], x, y) => [a * x + c * y + e, b * x + d * y + f];
function extent(pts) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of pts) {
    if (p[0] < box[0]) box[0] = p[0];
    if (p[1] < box[1]) box[1] = p[1];
    if (p[0] > box[2]) box[2] = p[0];
    if (p[1] > box[3]) box[3] = p[1];
  }
  return box;
}
const decode = s => s.replace(/&(lt|gt|quot|amp);/g, (_, k) => ({ lt: "<", gt: ">", quot: '"', amp: "&" })[k]);

function transform(value) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, args] of (value || "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a, b = 0, c = 0] = args.split(/[\s,]+/).filter(Boolean).map(Number);
    if (name === "translate") m = times(m, [1, 0, 0, 1, a, b]);
    if (name === "scale") m = times(m, [a, 0, 0, b || a, 0, 0]);
    if (name === "rotate") {
      const r = (a * Math.PI) / 180, cos = Math.cos(r), sin = Math.sin(r);
      m = times(times(times(m, [1, 0, 0, 1, b, c]), [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -b, -c]);
    }
  }
  return m;
}

// Sample an SVG elliptical arc (W3C SVG 1.1 F.6.5/F.6.6) into polyline points.
function sampleArc(x1, y1, rxIn, ryIn, phiDeg, largeArc, sweep, x2, y2, go) {
  if (Math.hypot(x2 - x1, y2 - y1) < 1e-9) return;
  let rx = Math.abs(rxIn), ry = Math.abs(ryIn);
  if (rx < 1e-9 || ry < 1e-9) { go(x2, y2); return; }
  const phi = (phiDeg * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
  const dx2 = (x1 - x2) / 2, dy2 = (y1 - y2) / 2;
  const x1p = cos * dx2 + sin * dy2, y1p = -sin * dx2 + cos * dy2;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) { const s = Math.sqrt(lambda); rx *= s; ry *= s; }
  const rx2 = rx * rx, ry2 = ry * ry, x1p2 = x1p * x1p, y1p2 = y1p * y1p;
  const num = Math.max(0, rx2 * ry2 - rx2 * y1p2 - ry2 * x1p2);
  const den = rx2 * y1p2 + ry2 * x1p2;
  const coef = (Boolean(largeArc) === Boolean(sweep) ? -1 : 1) * Math.sqrt(den > 1e-12 ? num / den : 0);
  const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx;
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const ux = (x1p - cxp) / rx, uy = (y1p - cyp) / ry;
  const vx = (-x1p - cxp) / rx, vy = (-y1p - cyp) / ry;
  const theta1 = ang(1, 0, ux, uy);
  let dTheta = ang(ux, uy, vx, vy);
  if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
  if (sweep && dTheta < 0) dTheta += 2 * Math.PI;
  const steps = Math.max(4, Math.ceil((Math.abs(dTheta) / (Math.PI / 2)) * 8));
  for (let k = 1; k <= steps; k++) {
    if (k === steps) { go(x2, y2); break; }
    const a = theta1 + (dTheta * k) / steps;
    const ca = rx * Math.cos(a), sa = ry * Math.sin(a);
    go(cx + cos * ca - sin * sa, cy + sin * ca + cos * sa);
  }
}

// Parse numbers for an SVG path command, supporting compact 0/1 flags on A/a.
function pathNumbers(op, args) {
  if (op !== "A") return (args.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi) || []).map(Number);
  const out = [];
  let i = 0;
  const skip = () => { while (i < args.length && /[\s,]/.test(args[i])) i++; };
  const readNum = () => {
    skip();
    const m = /^-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/i.exec(args.slice(i));
    if (!m) return null;
    i += m[0].length;
    return Number(m[0]);
  };
  const readFlag = () => {
    skip();
    if (args[i] !== "0" && args[i] !== "1") return null;
    return Number(args[i++]);
  };
  while (i < args.length) {
    skip();
    if (i >= args.length) break;
    const rx = readNum(), ry = readNum(), rot = readNum(), la = readFlag(), sw = readFlag(), ex = readNum(), ey = readNum();
    if ([rx, ry, rot, la, sw, ex, ey].some(v => v === null)) break;
    out.push(rx, ry, rot, la, sw, ex, ey);
  }
  return out;
}

function sampleBezier(p, go) {
  for (let t = 0.125; t <= 1; t += 0.125) {
    let q = p;
    while (q.length > 1) q = q.slice(1).map((b, k) => [q[k][0] + (b[0] - q[k][0]) * t, q[k][1] + (b[1] - q[k][1]) * t]);
    go(...q[0]);
  }
}

// The renderers write absolute commands, with a few relative ones in symbols.
function strokes(d) {
  const out = [];
  let pts = null, x = 0, y = 0, cp = null, prevOp = "";
  const go = (a, b) => pts.push([x = a, y = b]);
  for (const [, letter, args] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const op = letter.toUpperCase(), rel = letter !== op;
    const size = { M: 2, L: 2, T: 2, H: 1, V: 1, Q: 4, S: 4, C: 6, A: 7, Z: 0 }[op];
    if (size === undefined) continue;
    if (op === "Z") {
      if (pts?.length) go(...pts[0]);
      cp = null;
      prevOp = "Z";
      continue;
    }
    const n = pathNumbers(op, args);
    for (let i = 0; i + size <= n.length; i += size) {
      const v = n.slice(i, i + size), ox = rel ? x : 0, oy = rel ? y : 0;
      if (op === "M" && !i) {
        x = v[0] + ox;
        y = v[1] + oy;
        out.push(pts = [[x, y]]);
        cp = null;
        prevOp = "M";
      } else if (!pts) return out;
      else if (op === "H") { go(v[0] + ox, y); cp = null; prevOp = "H"; }
      else if (op === "V") { go(x, v[0] + oy); cp = null; prevOp = "V"; }
      else if (op === "Q") {
        const c = [v[0] + ox, v[1] + oy], end = [v[2] + ox, v[3] + oy];
        sampleBezier([[x, y], c, end], go);
        cp = c;
        prevOp = "Q";
      } else if (op === "T") {
        const c = prevOp === "Q" || prevOp === "T" ? [2 * x - cp[0], 2 * y - cp[1]] : [x, y];
        const end = [v[0] + ox, v[1] + oy];
        sampleBezier([[x, y], c, end], go);
        cp = c;
        prevOp = "T";
      } else if (op === "C") {
        const c1 = [v[0] + ox, v[1] + oy], c2 = [v[2] + ox, v[3] + oy], end = [v[4] + ox, v[5] + oy];
        sampleBezier([[x, y], c1, c2, end], go);
        cp = c2;
        prevOp = "C";
      } else if (op === "S") {
        const c1 = prevOp === "C" || prevOp === "S" ? [2 * x - cp[0], 2 * y - cp[1]] : [x, y];
        const c2 = [v[0] + ox, v[1] + oy], end = [v[2] + ox, v[3] + oy];
        sampleBezier([[x, y], c1, c2, end], go);
        cp = c2;
        prevOp = "S";
      } else if (op === "A") {
        sampleArc(x, y, v[0], v[1], v[2], v[3], v[4], v[5] + ox, v[6] + oy, go);
        cp = null;
        prevOp = "A";
      } else {
        go(v.at(-2) + ox, v.at(-1) + oy);
        cp = null;
        prevOp = "L";
      }
    }
  }
  return out;
}

// The letters of a line of type that is set along a curve, each in a box of its own.
function setAlong(text, line, size, italic, tracking, start, anchor) {
  const run = [0];
  for (let i = 1; i < line.length; i++) run.push(run[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const w = typeWidth(text, size, italic, tracking), out = [];
  let s = (start.endsWith("%") ? parseFloat(start) / 100 * run.at(-1) : parseFloat(start)) - (anchor === "end" ? w : anchor === "start" ? 0 : w / 2), i = 1;
  for (const ch of text) {
    const wide = typeWidth(ch, size, italic), at = s + wide / 2;
    while (i < line.length - 1 && run[i] < at) i++;
    const [a, b] = [line[i - 1], line[i]], l = run[i] - run[i - 1] || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, t = at - run[i - 1];
    const spot = (along, up) => [a[0] + ux * (t + along) + uy * up, a[1] + uy * (t + along) - ux * up];
    // A space and the gaps between the letters belong to the name, as they do on a straight line.
    const half = (wide + tracking) / 2;
    out.push([spot(-half, 0.64 * size), spot(half, 0.64 * size), spot(half, -0.02 * size), spot(-half, -0.02 * size)]);
    s += wide + tracking;
  }
  return out;
}

// Every mark on the sheet in the order it was painted, in grid units.
function marks(svg) {
  const out = [], paths = new Map();
  let holder = null;
  const stack = [{ m: [1, 0, 0, 1, 0, 0], opacity: 1, style: {} }];
  let skip = 0;
  for (const [, close, name, body, self, content] of svg.matchAll(/<(\/?)([\w:]+)((?:\s[^<>]*?)?)(\/?)>([^<]*)/g)) {
    const hides = /^(defs|symbol|pattern|clipPath|style|title)$/.test(name);
    if (skip || hides) {
      if (hides && !self) skip += close ? -1 : 1;
      continue;
    }
    if (close) {
      if (name === "g") stack.pop();
      continue;
    }
    const a = {};
    for (const [, key, value] of body.matchAll(/([\w:-]+)="([^"]*)"/g)) a[key] = value;
    const top = stack.at(-1);
    const m = a.transform ? times(top.m, transform(a.transform)) : top.m;
    const style = { ...top.style, ...a }, opacity = top.opacity * (a.opacity ?? 1);
    if (name === "g") {
      for (const k of ["transform", "opacity", "clip-path"]) delete style[k];
      stack.push({ m, opacity, style });
      continue;
    }
    const num = k => Number(a[k] ?? 0), at = out.length;
    if (name === "path" && a.id) paths.set(a.id, a.d || "");
    if (name === "text") holder = style;
    if (name === "textPath" && content.trim() && holder) {
      const line = strokes(paths.get((a.href || "").slice(1)) || "")[0], size = Number(holder["font-size"]);
      const text = decode(content).trim();
      const quads = line?.length > 1 ? setAlong(text, line, size, holder["font-style"] === "italic", Number(holder["letter-spacing"] || 0),
        a.startOffset || "0", holder["text-anchor"] || "start").map(q => q.map(([x, y]) => put(m, x, y))) : [];
      if (quads.length) out.push({ kind: "text", at, text, size: size * Math.hypot(m[0], m[1]), quads, quad: corners(extent(quads.flat())), box: extent(quads.flat()), opacity,
        upright: false, halo: holder["paint-order"] === "stroke" });
      continue;
    }
    const solid = style.fill && style.fill !== "none" && !style.fill.startsWith("url(") ? opacity * (style["fill-opacity"] ?? 1) : 0;
    const line = style.stroke && style.stroke !== "none" ? Number(style["stroke-width"] ?? 1) : 0;
    if (name === "text" && content.trim()) {
      const text = decode(content).trim(), size = Number(style["font-size"]), italic = style["font-style"] === "italic";
      const w = typeWidth(text, size, italic, Number(style["letter-spacing"] || 0)), anchor = style["text-anchor"] || "middle";
      const x = num("x") - (anchor === "end" ? w : anchor === "start" ? 0 : w / 2);
      const y = num("y") + (a["dominant-baseline"] === "central" ? 0.3 * size : 0);
      const y0 = y - 0.64 * size, y1 = y + (/[gjpqy,;()]/.test(text) ? 0.2 : 0.02) * size;
      const quad = [put(m, x, y0), put(m, x + w, y0), put(m, x + w, y1), put(m, x, y1)];
      out.push({ kind: "text", at, text, size: size * Math.hypot(m[0], m[1]), quad, box: extent(quad), opacity,
        upright: !m[1], halo: style["paint-order"] === "stroke" });
    } else if (name === "rect") {
      const p = [put(m, num("x"), num("y")), put(m, num("x") + num("width"), num("y") + num("height"))];
      out.push({ kind: "box", at, box: extent(p), solid, line, opacity });
    } else if (name === "circle" || name === "ellipse") {
      const [x, y] = put(m, num("cx"), num("cy")), s = Math.hypot(m[0], m[1]);
      const rx = num(name === "circle" ? "r" : "rx") * s, ry = num(name === "circle" ? "r" : "ry") * s;
      out.push({ kind: "disc", at, box: [x - rx, y - ry, x + rx, y + ry], solid, line, opacity });
    } else if (name === "use") {
      out.push({ kind: "symbol", at, id: (a.href || "").slice(1), point: put(m, 0, 0), line, opacity });
    } else if (name === "path" || name === "line") {
      const d = name === "path" ? a.d || "" : `M${a.x1} ${a.y1}L${a.x2} ${a.y2}`;
      const lines = strokes(d).map(pts => pts.map(([x, y]) => put(m, x, y)));
      if (lines.length) out.push({ kind: "path", at, lines, solid, line, opacity });
    }
  }
  return out;
}

// ── Geometry ───────────────────────────────────────────────────────────────

const corners = ([x0, y0, x1, y1]) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const rect = r => [r.x, r.y, r.x + r.w, r.y + r.h];
const grow = ([x0, y0, x1, y1], n) => [x0 - n, y0 - n, x1 + n, y1 + n];
const inside = (a, b, slack = 0) =>
  a[0] >= b[0] - slack && a[1] >= b[1] - slack && a[2] <= b[2] + slack && a[3] <= b[3] + slack;
const mid = b => [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
const shared = (a, b) => [Math.min(a[2], b[2]) - Math.max(a[0], b[0]), Math.min(a[3], b[3]) - Math.max(a[1], b[1])];

// How far two convex shapes run into each other, or 0 when they are apart.
function depth(a, b) {
  let least = Infinity;
  for (const shape of [a, b]) {
    for (let i = 0; i < shape.length; i++) {
      const [x0, y0] = shape[i], [x1, y1] = shape[(i + 1) % shape.length];
      const n = Math.hypot(x1 - x0, y1 - y0);
      if (n < 1e-6) continue;
      const along = pts => pts.map(([x, y]) => (x * (y1 - y0) - y * (x1 - x0)) / n);
      const p = along(a), q = along(b);
      least = Math.min(least, Math.min(Math.max(...p), Math.max(...q)) - Math.max(Math.min(...p), Math.min(...q)));
      if (least <= 0) return 0;
    }
  }
  return least;
}

// The boxes that hold the letters of a line of type: one, or one a letter on a curve.
const bodies = t => t.quads || [t.quad];
// How far a line of type runs into another line or a shape.
const bite = (t, other) => Math.max(...bodies(t).flatMap(a => (Array.isArray(other) ? [other] : bodies(other)).map(b => depth(a, b))));

// How much of a line lies inside a box, and the middle of that part.
function passage(pts, [x0, y0, x1, y1]) {
  let total = 0, at = null;
  for (let i = 1; i < pts.length; i++) {
    const ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1];
    if ((ax < x0 && bx < x0) || (ax > x1 && bx > x1) || (ay < y0 && by < y0) || (ay > y1 && by > y1)) continue;
    const dx = bx - ax, dy = by - ay;
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]]) {
      if (Math.abs(p) < 1e-9) {
        if (q < 0) t1 = -1;
      } else if (p < 0) t0 = Math.max(t0, q / p);
      else t1 = Math.min(t1, q / p);
    }
    const long = (t1 - t0) * Math.hypot(dx, dy);
    if (t1 <= t0) continue;
    if (!at || long > at.long) at = { long, x: ax + (dx * (t0 + t1)) / 2, y: ay + (dy * (t0 + t1)) / 2 };
    total += long;
  }
  return { total, at };
}

function crossing([a, b], [c, d]) {
  const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-6) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
  return t > 0.001 && t < 0.999 && u > 0.001 && u < 0.999 ? [a[0] + t * rx, a[1] + t * ry] : null;
}

module.exports = { marks, strokes, bite, bodies, corners, crossing, depth, extent, grow, inside, mid, passage, rect, shared };
