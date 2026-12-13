const AtlasBase = (() => {
  const world = [0, 0, 1400, 960];
  const esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const round = (v) => Math.round(v * 10) / 10;
  const coords = (p) => round(p[0]) + "," + round(p[1]);
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const path = (d, attrs = "") => `<path d="${d}" ${attrs}/>`;
  const group = (attrs, content) => `<g ${attrs}>${content}</g>`;
  const move = (x, y) => `transform="translate(${round(x)} ${round(y)})"`;
  const use = (id, x = 0, y = 0, s = 1, attrs = "") =>
    `<use href="#${id}" transform="translate(${round(x)} ${round(y)}) scale(${s.toFixed(2)})" ${attrs}/>`;
  const circle = (x, y, r, attrs = "") => `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" ${attrs}/>`;
  const text = (t, x, y, size, attrs = "") =>
    `<text x="${round(x)}" y="${round(y)}" font-size="${round(size)}" ${attrs}>${esc(t)}</text>`;
  const rect = (x, y, w, h, attrs = "") => `<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" ${attrs}/>`;

  function random(seed) {
    let s = seed >>> 0;
    return () => (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296;
  }

  function polyBox(points) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < points.length; i++) {
      const x = points[i][0], y = points[i][1];
      if (x < x0) x0 = x;
      if (y < y0) y0 = y;
      if (x > x1) x1 = x;
      if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }

  function contains(points, x, y, box) {
    if (box && (x < box[0] || x > box[2] || y < box[1] || y > box[3])) return false;
    let inside = false;
    let [a, b] = points[points.length - 1];
    for (let i = 0; i < points.length; i++) {
      const [c, d] = points[i];
      if (d > y !== b > y && x < ((a - c) * (y - d)) / (b - d) + c) inside = !inside;
      a = c;
      b = d;
    }
    return inside;
  }

  function distToSegSq(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq > 1e-9 ? ((px - ax) * dx + (py - ay) * dy) / lenSq : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const qx = ax + t * dx, qy = ay + t * dy;
    const ex = px - qx, ey = py - qy;
    return [ex * ex + ey * ey, qx, qy, t];
  }

  function closestOnPoly(points, x, y, closed = true) {
    let bestD2 = Infinity, bx = x, by = y;
    const n = points.length;
    const count = closed ? n : n - 1;
    for (let i = 0; i < count; i++) {
      const a = points[i], b = points[(i + 1) % n];
      const [d2, qx, qy] = distToSegSq(x, y, a[0], a[1], b[0], b[1]);
      if (d2 < bestD2) {
        bestD2 = d2;
        bx = qx;
        by = qy;
      }
    }
    return { dist: Math.sqrt(bestD2), x: bx, y: by };
  }

  // Deterministic organic midpoint subdivision with bounded displacement to
  // avoid spikes and self-intersections while preserving original survey vertices.
  function organicPoints(points, rand, jag, closed = true, minLen = 4.2) {
    if (points.length < 2) return points;
    const out = [];
    const n = points.length;
    const segCount = closed ? n : n - 1;
    const minSq = minLen * minLen;

    function subdivide(a, b, depth, limit) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < minSq || depth >= 5) {
        out.push(b);
        return;
      }
      const len = Math.sqrt(d2);
      // Taper jitter down on short segments and deep recursion to prevent razor loops.
      const damp = Math.min(1, len / 18) * (depth === 0 ? 0.72 : Math.pow(0.68, depth));
      const off = (rand() - 0.5) * jag * damp;
      const maxOff = limit / (len || 1);
      const clamped = Math.max(-maxOff, Math.min(maxOff, off));
      const mid = [(a[0] + b[0]) * 0.5 - dy * clamped, (a[1] + b[1]) * 0.5 + dx * clamped];
      subdivide(a, mid, depth + 1, Math.min(limit, len * 0.22));
      subdivide(mid, b, depth + 1, Math.min(limit, len * 0.22));
    }

    out.push(points[0]);
    for (let i = 0; i < segCount; i++) {
      const a = points[i], b = points[(i + 1) % n];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // Limit lateral displacement to a safe fraction of edge length (preventing self-crossing on tight bays).
      const prev = points[(i - 1 + n) % n];
      const next = points[(i + 2) % n];
      const adj = Math.min(
        len,
        i > 0 || closed ? Math.hypot(a[0] - prev[0], a[1] - prev[1]) : len,
        i + 2 < n || closed ? Math.hypot(next[0] - b[0], next[1] - b[1]) : len,
      );
      const safeCap = Math.min(14, Math.max(0.8, Math.min(len * 0.22, adj * 0.32)));
      subdivide(a, b, 0, safeCap);
    }
    if (closed && out.length > 1) out.pop();

    // Gentle Laplacian corner softening on subdivided points only (skipping original anchor vertices
    // approximately via gentle weight) for natural pen-drawn organic coastlines without jagged kinks.
    const m = out.length;
    if (m < 5) return out;
    const smooth = new Array(m);
    for (let i = 0; i < m; i++) {
      if (!closed && (i === 0 || i === m - 1)) {
        smooth[i] = out[i];
        continue;
      }
      const prev = out[(i - 1 + m) % m];
      const curr = out[i];
      const next = out[(i + 1) % m];
      smooth[i] = [
        curr[0] * 0.64 + (prev[0] + next[0]) * 0.18,
        curr[1] * 0.64 + (prev[1] + next[1]) * 0.18,
      ];
    }
    return smooth;
  }

  function pointsToPath(points, closed = true) {
    if (!points.length) return "";
    let d = "M" + coords(points[0]);
    for (let i = 1; i < points.length; i++) d += "L" + coords(points[i]);
    return closed ? d + "Z" : d;
  }

  // Exact symmetric centripetal Catmull-Rom spline converted to Cubic Beziers.
  // Reversing `points` produces the exact reversed curve and passes through every waypoint.
  function catmullRomCubics(points, closed = false, alpha = 0.5) {
    const n = points.length;
    if (n < 2) return [];
    if (n === 2 && !closed) {
      const [p0, p1] = points;
      return [[p0, [p0[0] + (p1[0] - p0[0]) / 3, p0[1] + (p1[1] - p0[1]) / 3], [p0[0] + (2 * (p1[0] - p0[0])) / 3, p0[1] + (2 * (p1[1] - p0[1])) / 3], p1]];
    }
    const cubics = [];
    const segs = closed ? n : n - 1;
    const distAlpha = (a, b) => Math.max(1e-4, Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), alpha));
    const get = (i) => {
      if (closed) return points[(i + n) % n];
      if (i < 0) return [2 * points[0][0] - points[1][0], 2 * points[0][1] - points[1][1]];
      if (i >= n) return [2 * points[n - 1][0] - points[n - 2][0], 2 * points[n - 1][1] - points[n - 2][1]];
      return points[i];
    };
    for (let i = 0; i < segs; i++) {
      const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
      const d1 = distAlpha(p0, p1), d2 = distAlpha(p1, p2), d3 = distAlpha(p2, p3);
      const d1Sq = d1 * d1, d2Sq = d2 * d2, d3Sq = d3 * d3;
      const denom1 = 3 * d1 * (d1 + d2);
      const denom2 = 3 * d3 * (d3 + d2);
      const b1 = [
        (d1Sq * p2[0] - d2Sq * p0[0] + (2 * d1Sq + 3 * d1 * d2 + d2Sq) * p1[0]) / denom1,
        (d1Sq * p2[1] - d2Sq * p0[1] + (2 * d1Sq + 3 * d1 * d2 + d2Sq) * p1[1]) / denom1,
      ];
      const b2 = [
        (d3Sq * p1[0] - d2Sq * p3[0] + (2 * d3Sq + 3 * d3 * d2 + d2Sq) * p2[0]) / denom2,
        (d3Sq * p1[1] - d2Sq * p3[1] + (2 * d3Sq + 3 * d3 * d2 + d2Sq) * p2[1]) / denom2,
      ];
      cubics.push([p1, b1, b2, p2]);
    }
    return cubics;
  }

  function cubicsToPath(cubics, closed = false) {
    if (!cubics.length) return "";
    let d = "M" + coords(cubics[0][0]);
    for (let i = 0; i < cubics.length; i++) {
      const [, c1, c2, p2] = cubics[i];
      d += "C" + coords(c1) + " " + coords(c2) + " " + coords(p2);
    }
    return closed ? d + "Z" : d;
  }

  function evalCubic(c, t) {
    const u = 1 - t, u2 = u * u, t2 = t * t;
    const p0 = c[0], p1 = c[1], p2 = c[2], p3 = c[3];
    const x = u2 * u * p0[0] + 3 * u2 * t * p1[0] + 3 * u * t2 * p2[0] + t2 * t * p3[0];
    const y = u2 * u * p0[1] + 3 * u2 * t * p1[1] + 3 * u * t2 * p2[1] + t2 * t * p3[1];
    const tx = 3 * u2 * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t2 * (p3[0] - p2[0]);
    const ty = 3 * u2 * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t2 * (p3[1] - p2[1]);
    const tl = Math.hypot(tx, ty) || 1;
    return { x, y, tx: tx / tl, ty: ty / tl, nx: -ty / tl, ny: tx / tl };
  }

  function sampleCubics(cubics, step = 4) {
    if (!cubics.length) return [];
    const pts = [];
    let accLen = 0;
    for (let i = 0; i < cubics.length; i++) {
      const c = cubics[i];
      const approxLen =
        Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) +
        Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) +
        Math.hypot(c[3][0] - c[2][0], c[3][1] - c[2][1]);
      const steps = Math.max(2, Math.ceil(approxLen / step));
      for (let j = i === 0 ? 0 : 1; j <= steps; j++) {
        const s = evalCubic(c, j / steps);
        if (pts.length) {
          const prev = pts[pts.length - 1];
          accLen += Math.hypot(s.x - prev.x, s.y - prev.y);
        }
        pts.push({ ...s, s: accLen });
      }
    }
    return pts;
  }

  function panelCells(panels) {
    if (!panels) return null;
    const xs = [0, ...(panels.x || []), world[2]];
    const ys = [0, ...(panels.y || []), world[3]];
    const cells = [];
    for (let r = 0; r < ys.length - 1; r++) {
      for (let c = 0; c < xs.length - 1; c++) {
        cells.push([xs[c], ys[r], xs[c + 1] - xs[c], ys[r + 1] - ys[r]]);
      }
    }
    return cells;
  }

  function svg(body, box, font, size = 8400, title = "") {
    const [, , w, h] = box,
      scale = size / Math.max(w, h);
    const style = font ? `<style>${esc(font)}</style>` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(w * scale))}" height="${Math.max(1, Math.round(h * scale))}" viewBox="${box.join(" ")}">
      <title>${esc(title)}</title>${style}${body}</svg>`;
  }

  return {
    world,
    esc,
    round,
    coords,
    repeat,
    path,
    group,
    move,
    use,
    circle,
    text,
    rect,
    random,
    polyBox,
    contains,
    distToSegSq,
    closestOnPoly,
    organicPoints,
    pointsToPath,
    catmullRomCubics,
    cubicsToPath,
    evalCubic,
    sampleCubics,
    panelCells,
    svg,
  };
})();
if (typeof module !== "undefined") module.exports = AtlasBase;
