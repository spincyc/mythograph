// Shared pure deterministic Timeline v2 layout engine (zero DOM dependencies).
// Consumed by engine/geography.js (build-time coordinate projection & validation),
// atlas/render/timeline.js (SVG export), and atlas/canvas/timeline.js (60fps Canvas2D)
// to guarantee 100% pixel-identical parity across all 5 archetypes:
//   chronicle | braid | clock | warp (dilation & narrative) | cycle
const AtlasTimelineLayout = ((base) => {
  const { round, world } = base;

  const NARROW = "ilI1|.,:;'!jtfr()[] /·`–-";
  const WIDE = "MWmw@#%&QGODÆŒ";

  // 128-entry ASCII width LUT (bit-identical to NARROW/WIDE/A-Z checks, zero .includes() scans)
  const CHAR_W = new Float32Array(128);
  CHAR_W.fill(0.96);
  for (let c = 65; c <= 90; c++) CHAR_W[c] = 1.12;
  for (let i = 0; i < WIDE.length; i++) {
    const code = WIDE.charCodeAt(i);
    if (code < 128) CHAR_W[code] = 1.32;
  }
  for (let i = 0; i < NARROW.length; i++) {
    const code = NARROW.charCodeAt(i);
    if (code < 128) CHAR_W[code] = 0.56;
  }

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function measureText(str, fontSize, { bold = false, italic = false, tracking = 0 } = {}) {
    if (!str) return 0;
    const s = String(str);
    const len = s.length;
    let u = 0;
    for (let i = 0; i < len; i++) {
      const code = s.charCodeAt(i);
      if (code < 128) {
        u += CHAR_W[code];
      } else if (code === 0x00b7 || code === 0x2013) {
        u += 0.56;
      } else if (code === 0x00c6 || code === 0x0152) {
        u += 1.32;
      } else {
        u += 0.96;
      }
    }
    const wt = bold ? 1.05 : 1.0;
    const it = italic ? 0.98 : 1.0;
    return u * fontSize * 0.54 * wt * it + (len > 1 ? (len - 1) * tracking : 0);
  }

  // Balanced 1–2 line word wrapper — NEVER truncates with "…"
  function wrapBalanced(str, maxW, fontSize, opts = {}) {
    const clean = String(str || "").trim();
    if (!clean) return [];
    const totalW = measureText(clean, fontSize, opts);
    if (totalW <= maxW) return [clean];
    const breakIdx = [];
    for (let i = 1; i < clean.length - 1; i++) {
      const ch = clean[i];
      if (ch === " " || ch === "—" || ch === "–" || ch === "/" || ch === ":") {
        breakIdx.push(i);
      }
    }
    if (!breakIdx.length) return [clean];
    let best = null;
    let bestScore = Infinity;
    for (const idx of breakIdx) {
      const ch = clean[idx];
      const left = (ch === " " ? clean.slice(0, idx) : clean.slice(0, idx + 1)).trim();
      const right = clean.slice(idx + 1).trim();
      if (!left || !right) continue;
      const wl = measureText(left, fontSize, opts);
      const wr = measureText(right, fontSize, opts);
      const overflow = Math.max(0, wl - maxW) + Math.max(0, wr - maxW);
      const imbalance = Math.abs(wl - wr);
      const score = overflow * 4 + imbalance;
      if (score < bestScore) {
        bestScore = score;
        best = [left, right];
      }
    }
    return best || [clean];
  }

  function wrapMultiLine(str, maxW, fontSize, opts = {}) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = cur + " " + words[i];
      if (measureText(next, fontSize, opts) <= maxW) cur = next;
      else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines;
  }

  // Fit an era/column header into maxW with smooth scaling + balanced 2-line wrap (zero "…")
  function fitColumnHeader(label, maxW, baseSize = 8.8, minSize = 6.6) {
    const text = String(label || "").trim();
    if (!text) return { lines: [], fontSize: baseSize, tracking: 0.6 };
    const avail = Math.max(24, maxW - 8);
    // Try single line first
    for (let sz = baseSize; sz >= minSize + 0.8; sz -= 0.4) {
      const tr = sz >= 8.2 ? 0.8 : 0.4;
      if (measureText(text.toUpperCase(), sz, { bold: true, tracking: tr }) <= avail) {
        return { lines: [text.toUpperCase()], fontSize: round(sz), tracking: tr };
      }
    }
    // Try balanced 2-line wrap
    for (let sz = Math.min(baseSize, 8.2); sz >= minSize; sz -= 0.4) {
      const tr = sz >= 7.8 ? 0.55 : 0.25;
      const lines = wrapBalanced(text.toUpperCase(), avail, sz, { bold: true, tracking: tr });
      const widest = Math.max(...lines.map((l) => measureText(l, sz, { bold: true, tracking: tr })));
      if (widest <= avail) {
        return { lines, fontSize: round(sz), tracking: tr };
      }
    }
    const lines = wrapBalanced(text.toUpperCase(), avail, minSize, { bold: true, tracking: 0.15 });
    return { lines, fontSize: minSize, tracking: 0.15 };
  }

  // Give the scale its own rail. Keep the caption clear of the first tick
  // label, which can extend left beyond the end of the ruler.
  function axisCaption(axis, crop) {
    const label = axis.label.toUpperCase();
    if (!axis.isBottom && !crop && axis.xLeft >= 140) {
      const x = 32, size = 8.6, tracking = 0.5;
      const width = axis.xLeft - x - 20;
      const opts = { bold: true, tracking };
      let lines = wrapBalanced(label, width, size, opts);
      if (lines.some(line => measureText(line, size, opts) > width)) {
        lines = wrapMultiLine(label, width, size, opts);
      }
      return { lines, x, y: axis.y - 4 - (lines.length - 1) * 11, size, tracking };
    }
    const x = crop ? Math.max(axis.xLeft, crop[0] + 4) : axis.xLeft;
    const y = axis.isBottom ? axis.y + 24 : axis.y - 20;
    const size = crop ? Math.min(8, (crop[2] - 8) / (label.length * 0.8)) : 8;
    return { lines: [label], x, y, size, tracking: crop ? 0.5 : 1.1 };
  }

  // Fit Left-Rail track label & sublabel cleanly inside rail box (zero right-edge clipping!)
  function fitRailText(label, sublabel, maxW = 108) {
    const up = String(label || "").toUpperCase().trim();
    let fontSize = 8.0;
    let tracking = 0.5;
    let lines = wrapMultiLine(up, maxW, fontSize, { bold: true, tracking });
    const widest = (ls, sz, tr) => Math.max(0, ...ls.map((l) => measureText(l, sz, { bold: true, tracking: tr })));
    while (widest(lines, fontSize, tracking) > maxW && fontSize > 6.6) {
      fontSize = round(fontSize - 0.4);
      tracking = fontSize >= 7.6 ? 0.4 : 0.2;
      lines = wrapMultiLine(up, maxW, fontSize, { bold: true, tracking });
    }
    const subLines = sublabel ? wrapMultiLine(String(sublabel).trim(), maxW, 7.0, { italic: true }) : [];
    return { lines, subLines, fontSize, tracking };
  }

  // ── 32u Flat-Array Uniform Spatial Hash Grid (48×34 cells, O(1) AABB overlap queries, zero Map GC churn) ──
  function createBoxGrid(cellSize = 32) {
    const COLS = 48;
    const ROWS = 34;
    const OX = 2;
    const OY = 2;
    const invCell = 1 / cellSize;
    const flat = new Array(COLS * ROWS);
    let overflow = null;
    const boxes = [];

    function getCell(cx, cy, create) {
      const gx = cx + OX, gy = cy + OY;
      if (gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS) {
        const idx = gy * COLS + gx;
        let arr = flat[idx];
        if (!arr && create) flat[idx] = arr = [];
        return arr;
      }
      if (!overflow) {
        if (!create) return undefined;
        overflow = new Map();
      }
      const k = cx * 512 + cy;
      let arr = overflow.get(k);
      if (!arr && create) {
        arr = [];
        overflow.set(k, arr);
      }
      return arr;
    }

    function add(b) {
      if (!b || b[2] <= b[0] || b[3] <= b[1]) return;
      boxes.push(b);
      const x0 = Math.floor(b[0] * invCell), x1 = Math.floor(b[2] * invCell);
      const y0 = Math.floor(b[1] * invCell), y1 = Math.floor(b[3] * invCell);
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) {
          getCell(cx, cy, true).push(b);
        }
      }
    }

    function hasOverlap(b, pad = 0) {
      const bx0 = b[0] - pad, by0 = b[1] - pad, bx1 = b[2] + pad, by1 = b[3] + pad;
      const x0 = Math.floor(bx0 * invCell), x1 = Math.floor(bx1 * invCell);
      const y0 = Math.floor(by0 * invCell), y1 = Math.floor(by1 * invCell);
      for (let cy = y0; cy <= y1; cy++) {
        const gy = cy + OY;
        const inY = gy >= 0 && gy < ROWS;
        const rowOff = gy * COLS;
        for (let cx = x0; cx <= x1; cx++) {
          const gx = cx + OX;
          const arr = inY && gx >= 0 && gx < COLS ? flat[rowOff + gx] : overflow ? overflow.get(cx * 512 + cy) : undefined;
          if (!arr) continue;
          for (let i = 0; i < arr.length; i++) {
            const o = arr[i];
            if (bx0 < o[2] && bx1 > o[0] && by0 < o[3] && by1 > o[1]) return true;
          }
        }
      }
      return false;
    }

    return { add, hasOverlap, boxes };
  }

  // Weighted soft-obstacle flat spatial grid (ribbons, curves, risers, sync beams, portal chords, scale breaks)
  function createSoftGrid(cellSize = 32) {
    const COLS = 48;
    const ROWS = 34;
    const OX = 2;
    const OY = 2;
    const invCell = 1 / cellSize;
    const flat = new Array(COLS * ROWS);
    let overflow = null;
    const boxes = [];
    const seen = [];
    let stamp = 0;

    function add(x0, y0, x1, y1, weight = 100) {
      if (x1 <= x0 || y1 <= y0) return;
      const idx = boxes.length;
      boxes.push([x0, y0, x1, y1, weight]);
      seen.push(0);
      const gx0 = Math.floor(x0 * invCell), gx1 = Math.floor(x1 * invCell);
      const gy0 = Math.floor(y0 * invCell), gy1 = Math.floor(y1 * invCell);
      for (let cy = gy0; cy <= gy1; cy++) {
        const iy = cy + OY;
        const inY = iy >= 0 && iy < ROWS;
        const rowOff = iy * COLS;
        for (let cx = gx0; cx <= gx1; cx++) {
          const ix = cx + OX;
          if (inY && ix >= 0 && ix < COLS) {
            const ci = rowOff + ix;
            let arr = flat[ci];
            if (!arr) flat[ci] = arr = [];
            arr.push(idx);
          } else {
            if (!overflow) overflow = new Map();
            const k = cx * 512 + cy;
            let arr = overflow.get(k);
            if (!arr) {
              arr = [];
              overflow.set(k, arr);
            }
            arr.push(idx);
          }
        }
      }
    }

    function addPolyline(pts, halfThick = 3, weight = 140, trimEnds = 11) {
      if (!pts || pts.length < 2) return;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      }
      const total = cum[cum.length - 1];
      if (total <= trimEnds * 2 + 2) return;
      for (let i = 1; i < pts.length; i++) {
        const s0 = cum[i - 1], s1 = cum[i];
        if (s1 <= trimEnds || s0 >= total - trimEnds) continue;
        const p0 = pts[i - 1], p1 = pts[i];
        const segLen = s1 - s0 || 1;
        const tStart = Math.max(0, (trimEnds - s0) / segLen);
        const tEnd = Math.min(1, (total - trimEnds - s0) / segLen);
        if (tEnd <= tStart) continue;
        const ax = p0[0] + (p1[0] - p0[0]) * tStart;
        const ay = p0[1] + (p1[1] - p0[1]) * tStart;
        const bx = p0[0] + (p1[0] - p0[0]) * tEnd;
        const by = p0[1] + (p1[1] - p0[1]) * tEnd;
        const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 14));
        for (let k = 0; k < steps; k++) {
          const u0 = k / steps, u1 = (k + 1) / steps;
          const x0 = ax + (bx - ax) * u0, y0 = ay + (by - ay) * u0;
          const x1 = ax + (bx - ax) * u1, y1 = ay + (by - ay) * u1;
          add(
            Math.min(x0, x1) - halfThick,
            Math.min(y0, y1) - halfThick,
            Math.max(x0, x1) + halfThick,
            Math.max(y0, y1) + halfThick,
            weight,
          );
        }
      }
    }

    function penalty(b) {
      if (!boxes.length) return 0;
      stamp++;
      const bx0 = b[0], by0 = b[1], bx1 = b[2], by1 = b[3];
      const gx0 = Math.floor(bx0 * invCell), gx1 = Math.floor(bx1 * invCell);
      const gy0 = Math.floor(by0 * invCell), gy1 = Math.floor(by1 * invCell);
      let total = 0;
      for (let cy = gy0; cy <= gy1; cy++) {
        const iy = cy + OY;
        const inY = iy >= 0 && iy < ROWS;
        const rowOff = iy * COLS;
        for (let cx = gx0; cx <= gx1; cx++) {
          const ix = cx + OX;
          const arr = inY && ix >= 0 && ix < COLS ? flat[rowOff + ix] : overflow ? overflow.get(cx * 512 + cy) : undefined;
          if (!arr) continue;
          for (let i = 0; i < arr.length; i++) {
            const idx = arr[i];
            if (seen[idx] === stamp) continue;
            seen[idx] = stamp;
            const o = boxes[idx];
            if (bx0 < o[2] && bx1 > o[0] && by0 < o[3] && by1 > o[1]) {
              total += o[4];
            }
          }
        }
      }
      return total;
    }

    return { add, addPolyline, penalty, boxes };
  }

  // ── 32u Flat Segment Hash Grid (O(1) amortized stem-vs-link and stem-vs-stem crossing counter) ──
  function createSegGrid(cellSize = 32) {
    const COLS = 48;
    const ROWS = 34;
    const OX = 2;
    const OY = 2;
    const invCell = 1 / cellSize;
    const flat = new Array(COLS * ROWS);
    let overflow = null;
    const segs = []; // each: [ax, ay, bx, by, minX, minY, maxX, maxY]
    const seen = [];
    let stamp = 0;

    function addPolyline(pts) {
      if (!pts || pts.length < 2) return;
      for (let i = 1; i < pts.length; i++) {
        const ax = pts[i - 1][0], ay = pts[i - 1][1];
        const bx = pts[i][0], by = pts[i][1];
        const minX = ax < bx ? ax : bx, maxX = ax > bx ? ax : bx;
        const minY = ay < by ? ay : by, maxY = ay > by ? ay : by;
        const idx = segs.length;
        segs.push([ax, ay, bx, by, minX, minY, maxX, maxY]);
        seen.push(0);
        const gx0 = Math.floor(minX * invCell), gx1 = Math.floor(maxX * invCell);
        const gy0 = Math.floor(minY * invCell), gy1 = Math.floor(maxY * invCell);
        for (let cy = gy0; cy <= gy1; cy++) {
          const iy = cy + OY;
          const inY = iy >= 0 && iy < ROWS;
          const rowOff = iy * COLS;
          for (let cx = gx0; cx <= gx1; cx++) {
            const ix = cx + OX;
            if (inY && ix >= 0 && ix < COLS) {
              const ci = rowOff + ix;
              let arr = flat[ci];
              if (!arr) flat[ci] = arr = [];
              arr.push(idx);
            } else {
              if (!overflow) overflow = new Map();
              const k = cx * 512 + cy;
              let arr = overflow.get(k);
              if (!arr) {
                arr = [];
                overflow.set(k, arr);
              }
              arr.push(idx);
            }
          }
        }
      }
    }

    function countCrossings(pts) {
      if (!pts || pts.length < 2 || !segs.length) return 0;
      let count = 0;
      for (let i = 1; i < pts.length; i++) {
        stamp++;
        const ax = pts[i - 1][0], ay = pts[i - 1][1];
        const bx = pts[i][0], by = pts[i][1];
        const qMinX = ax < bx ? ax : bx, qMaxX = ax > bx ? ax : bx;
        const qMinY = ay < by ? ay : by, qMaxY = ay > by ? ay : by;
        const dx1 = bx - ax, dy1 = by - ay;
        const gx0 = Math.floor(qMinX * invCell), gx1 = Math.floor(qMaxX * invCell);
        const gy0 = Math.floor(qMinY * invCell), gy1 = Math.floor(qMaxY * invCell);
        for (let cy = gy0; cy <= gy1; cy++) {
          const iy = cy + OY;
          const inY = iy >= 0 && iy < ROWS;
          const rowOff = iy * COLS;
          for (let cx = gx0; cx <= gx1; cx++) {
            const ix = cx + OX;
            const arr = inY && ix >= 0 && ix < COLS ? flat[rowOff + ix] : overflow ? overflow.get(cx * 512 + cy) : undefined;
            if (!arr) continue;
            for (let j = 0; j < arr.length; j++) {
              const idx = arr[j];
              if (seen[idx] === stamp) continue;
              seen[idx] = stamp;
              const s = segs[idx];
              if (qMaxX < s[4] || qMinX > s[6] || qMaxY < s[5] || qMinY > s[7]) continue;
              const cx2 = s[0], cy2 = s[1], dx2 = s[2], dy2 = s[3];
              const ab = dx1 * (dy2 - cy2) - dy1 * (dx2 - cx2);
              if (ab > -1e-6 && ab < 1e-6) continue;
              const c1 = (dy2 - ay) * (cx2 - ax) > (cy2 - ay) * (dx2 - ax);
              const c2 = (dy2 - by) * (cx2 - bx) > (cy2 - by) * (dx2 - bx);
              if (c1 === c2) continue;
              const c3 = (cy2 - ay) * dx1 > dy1 * (cx2 - ax);
              const c4 = (dy2 - ay) * dx1 > dy1 * (dx2 - ax);
              if (c3 !== c4) count++;
            }
          }
        }
      }
      return count;
    }

    return { addPolyline, countCrossings };
  }

  function segmentsIntersect(a, b, c, d) {
    const ccw = (p, q, r) => (r[1] - p[1]) * (q[0] - p[0]) > (q[1] - p[1]) * (r[0] - p[0]);
    const ab = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
    if (Math.abs(ab) < 1e-6) return false;
    return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  }

  function polylineCrossesList(pts, otherPolylines) {
    if (!pts || pts.length < 2 || !otherPolylines.length) return 0;
    let count = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      for (let k = 0; k < otherPolylines.length; k++) {
        const op = otherPolylines[k];
        for (let j = 1; j < op.length; j++) {
          if (segmentsIntersect(a, b, op[j - 1], op[j])) count++;
        }
      }
    }
    return count;
  }

  // ── Piecewise-Linear / Log Monotonic Scale Projector X(t) or Y(t) (Bidirectional) ──
  function createScale(spec, defaultStart = 160, defaultEnd = 1368, invert = false, opts = {}) {
    if (!spec || !Array.isArray(spec.segments) || !spec.segments.length) return null;
    const x0 = spec.xLeft ?? spec.yTop ?? defaultStart;
    const x1 = spec.xRight ?? spec.yBottom ?? defaultEnd;
    const breakGap = spec.breakGap ?? 18;
    const rawSegs = spec.segments;
    let breakCount = 0;
    for (let i = 0; i < rawSegs.length - 1; i++) {
      if (rawSegs[i].breakAfter) breakCount++;
    }
    const avail = Math.max(80, x1 - x0 - breakCount * breakGap);
    const totalW = rawSegs.reduce((s, g) => s + (g.weight > 0 ? g.weight : 1), 0) || 1;
    const minSegFloor = opts.minSegW ?? 64;
    const minSegW = Math.min(minSegFloor, avail / rawSegs.length);
    let widths = rawSegs.map((g) => Math.max(minSegW, (avail * (g.weight > 0 ? g.weight : 1)) / totalW));
    const wSum = widths.reduce((a, b) => a + b, 0) || 1;
    widths = widths.map((w) => (w / wSum) * avail);

    const segments = [];
    const breaks = [];
    const byId = new Map();
    let cursor = x0;
    let minT = Infinity;
    let maxT = -Infinity;
    for (let i = 0; i < rawSegs.length; i++) {
      const g = rawSegs[i];
      const segW = widths[i];
      const seg = {
        ...g,
        p0: round(cursor),
        p1: round(cursor + segW),
        mode: g.mode || "linear",
        logKnee: g.logKnee > 0 ? g.logKnee : Math.max(1, Math.abs(g.t1 - g.t0) * 0.08),
      };
      segments.push(seg);
      if (seg.id) byId.set(seg.id, seg);
      if (seg.t0 < minT) minT = seg.t0;
      if (seg.t1 < minT) minT = seg.t1;
      if (seg.t0 > maxT) maxT = seg.t0;
      if (seg.t1 > maxT) maxT = seg.t1;
      cursor += segW;
      if (g.breakAfter && i < rawSegs.length - 1) {
        breaks.push({
          x: round(cursor + breakGap / 2),
          x0: round(cursor),
          x1: round(cursor + breakGap),
          afterId: seg.id || String(i),
          reason: g._synthesizedBreak || null,
        });
        cursor += breakGap;
      }
    }

    function mapInSeg(seg, t) {
      const span = seg.t1 - seg.t0;
      if (Math.abs(span) < 1e-9) return round(invert ? x0 + x1 - seg.p0 : seg.p0);
      const clamped = clamp(t, Math.min(seg.t0, seg.t1), Math.max(seg.t0, seg.t1));
      let u;
      if (seg.mode === "log") {
        const knee = seg.logKnee;
        u = Math.log(1 + Math.abs(clamped - seg.t0) / knee) / Math.log(1 + Math.abs(span) / knee);
      } else {
        u = (clamped - seg.t0) / span;
      }
      u = clamp(u, 0, 1);
      const raw = seg.p0 + u * (seg.p1 - seg.p0);
      return round(invert ? x0 + x1 - raw : raw);
    }

    function project(t, segId) {
      const preferred = byId.get(segId);
      if (preferred && t >= Math.min(preferred.t0, preferred.t1) - 1e-6 && t <= Math.max(preferred.t0, preferred.t1) + 1e-6)
        return mapInSeg(preferred, t);
      for (const seg of segments) {
        const lo = Math.min(seg.t0, seg.t1), hi = Math.max(seg.t0, seg.t1);
        if (t >= lo - 1e-6 && t <= hi + 1e-6) return mapInSeg(seg, t);
      }
      let best = segments[0];
      let bestDist = Infinity;
      for (const seg of segments) {
        const lo = Math.min(seg.t0, seg.t1), hi = Math.max(seg.t0, seg.t1);
        const d = t < lo ? lo - t : t > hi ? t - hi : 0;
        if (d < bestDist) {
          bestDist = d;
          best = seg;
        }
      }
      return mapInSeg(best, t);
    }

    function invertPx(px) {
      const x = clamp(px, x0, x1);
      const norm = (x - x0) / Math.max(1e-6, x1 - x0);
      const raw = invert ? x0 + x1 - x : x;
      for (let i = 0; i < breaks.length; i++) {
        const br = breaks[i];
        if (raw >= br.x0 && raw <= br.x1) {
          const leftSeg = segments[i];
          const rightSeg = segments[Math.min(segments.length - 1, i + 1)];
          const closerLeft = raw - br.x0 <= br.x1 - raw;
          const seg = closerLeft ? leftSeg : rightSeg;
          const t = closerLeft ? seg.t1 : seg.t0;
          return { t, segment: seg, segmentId: seg.id || null, inBreak: true, norm };
        }
      }
      let seg = segments[0];
      let bestDist = Infinity;
      for (let i = 0; i < segments.length; i++) {
        const s = segments[i];
        if (raw >= s.p0 && raw <= s.p1) {
          seg = s;
          bestDist = 0;
          break;
        }
        const d = raw < s.p0 ? s.p0 - raw : raw - s.p1;
        if (d < bestDist) {
          bestDist = d;
          seg = s;
        }
      }
      const u = clamp((raw - seg.p0) / Math.max(1e-6, seg.p1 - seg.p0), 0, 1);
      const span = seg.t1 - seg.t0;
      let t;
      if (seg.mode === "log") {
        const dir = span >= 0 ? 1 : -1;
        t = seg.t0 + dir * seg.logKnee * (Math.pow(1 + Math.abs(span) / seg.logKnee, u) - 1);
      } else {
        t = seg.t0 + u * span;
      }
      return { t, segment: seg, segmentId: seg.id || null, inBreak: false, norm };
    }

    return {
      xLeft: x0,
      xRight: x1,
      minT,
      maxT,
      unit: spec.unit || "year",
      segments,
      breaks: invert
        ? breaks.map((b) => ({
            ...b,
            y: round(x0 + x1 - b.x),
            y0: round(x0 + x1 - b.x1),
            y1: round(x0 + x1 - b.x0),
          }))
        : breaks,
      byId,
      project,
      invert: invertPx,
    };
  }

  // ── Clock Uniform Linear Projector (with optional Prologue Margin + Bidirectional Invert) ──
  function createClockProjector(clockSpec, plotLeft = 160, plotRight = 1368) {
    if (!clockSpec) return null;
    const hasPrologue = !!clockSpec.prologue;
    const proW = hasPrologue ? clamp(clockSpec.prologue.width ?? 116, 80, 180) : 0;
    const breakGap = hasPrologue ? 26 : 0;
    const proX0 = plotLeft;
    const proX1 = plotLeft + proW;
    const mainX0 = hasPrologue ? proX1 + breakGap : plotLeft;
    const mainX1 = plotRight;
    const t0 = clockSpec.t0 ?? 0;
    const t1 = clockSpec.t1 ?? 1440;
    const span = Math.max(1e-6, t1 - t0);

    function project(t, isPrologue = false) {
      if (hasPrologue && (isPrologue || t < t0)) {
        const pt0 = clockSpec.prologue.t0 ?? t0 - 100;
        const pt1 = clockSpec.prologue.t1 ?? t0;
        const pSpan = Math.max(1, pt1 - pt0);
        const u = clamp((t - pt0) / pSpan, 0.08, 0.92);
        return round(proX0 + u * (proX1 - proX0));
      }
      const u = clamp((t - t0) / span, 0, 1);
      return round(mainX0 + u * (mainX1 - mainX0));
    }

    function invertPx(px) {
      if (hasPrologue && px <= proX1) {
        const pt0 = clockSpec.prologue.t0 ?? t0 - 100;
        const pt1 = clockSpec.prologue.t1 ?? t0;
        const u = clamp((px - proX0) / Math.max(1, proX1 - proX0), 0, 1);
        return { t: pt0 + u * (pt1 - pt0), inPrologue: true, norm: 0 };
      }
      const u = clamp((px - mainX0) / Math.max(1, mainX1 - mainX0), 0, 1);
      return { t: t0 + u * span, inPrologue: false, norm: u };
    }

    function formatTime(mins) {
      if (clockSpec.format === "letter") return `Letter ${Math.round(mins)}`;
      if (clockSpec.format === "day") return `Day ${Math.round(mins)}`;
      const total = ((Math.round(mins) % 1440) + 1440) % 1440;
      const hh = String(Math.floor(total / 60)).padStart(2, "0");
      const mm = String(total % 60).padStart(2, "0");
      return `${hh}:${mm}`;
    }

    return {
      hasPrologue,
      proX0,
      proX1,
      mainX0,
      mainX1,
      breakX: hasPrologue ? round(proX1 + 8) : null,
      t0,
      t1,
      project,
      invert: invertPx,
      formatTime,
    };
  }

  // ── Rounded-Elbow Orthogonal Bus Builder (for cycle highways & clean connectors) ──
  function buildRoundedPolyline(rawPts, cornerR = 10) {
    const pts = [rawPts[0]];
    for (let i = 1; i < rawPts.length; i++) {
      const prev = pts[pts.length - 1];
      if (Math.hypot(rawPts[i][0] - prev[0], rawPts[i][1] - prev[1]) > 0.8) pts.push(rawPts[i]);
    }
    if (pts.length < 2) {
      const p = pts[0] || [0, 0];
      return { d: "", pts: [p], mid: p, end: p, angle: 0 };
    }
    if (pts.length === 2) {
      const [p0, p1] = pts;
      return {
        d: `M${round(p0[0])} ${round(p0[1])}L${round(p1[0])} ${round(p1[1])}`,
        pts: [p0, p1],
        mid: [round((p0[0] + p1[0]) / 2), round((p0[1] + p1[1]) / 2)],
        end: p1,
        angle: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]),
      };
    }
    let d = `M${round(pts[0][0])} ${round(pts[0][1])}`;
    const sampled = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
      const dx1 = cur[0] - prev[0], dy1 = cur[1] - prev[1];
      const dx2 = next[0] - cur[0], dy2 = next[1] - cur[1];
      const l1 = Math.hypot(dx1, dy1) || 1;
      const l2 = Math.hypot(dx2, dy2) || 1;
      const r = Math.min(cornerR, l1 * 0.42, l2 * 0.42);
      const b0 = [round(cur[0] - (dx1 / l1) * r), round(cur[1] - (dy1 / l1) * r)];
      const b1 = [round(cur[0] + (dx2 / l2) * r), round(cur[1] + (dy2 / l2) * r)];
      d += `L${b0[0]} ${b0[1]}Q${round(cur[0])} ${round(cur[1])} ${b1[0]} ${b1[1]}`;
      sampled.push(b0);
      for (let s = 1; s <= 4; s++) {
        const t = s / 4, u = 1 - t;
        sampled.push([
          round(u * u * b0[0] + 2 * u * t * cur[0] + t * t * b1[0]),
          round(u * u * b0[1] + 2 * u * t * cur[1] + t * t * b1[1]),
        ]);
      }
    }
    const last = pts[pts.length - 1];
    d += `L${round(last[0])} ${round(last[1])}`;
    sampled.push(last);
    // Horizontal bus midpoint (middle segment for 4-pt highway wire)
    const midIdx = pts.length === 4 ? 1 : Math.floor(pts.length / 2) - 1;
    const mid = [
      round((pts[midIdx][0] + pts[midIdx + 1][0]) / 2),
      round((pts[midIdx][1] + pts[midIdx + 1][1]) / 2),
    ];
    const prevPt = pts[pts.length - 2];
    return {
      d,
      pts: sampled,
      mid,
      end: last,
      angle: Math.atan2(last[1] - prevPt[1], last[0] - prevPt[0]),
    };
  }

  function sampleQuad(p0, cp, p1, steps = 16) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      pts.push([
        round(u * u * p0[0] + 2 * u * t * cp[0] + t * t * p1[0]),
        round(u * u * p0[1] + 2 * u * t * cp[1] + t * t * p1[1]),
      ]);
    }
    return pts;
  }

  function sampleCubic(p0, c1, c2, p1, steps = 12) {
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t;
      const u2 = u * u, t2 = t * t;
      pts.push([
        round(u2 * u * p0[0] + 3 * u2 * t * c1[0] + 3 * u * t2 * c2[0] + t2 * t * p1[0]),
        round(u2 * u * p0[1] + 3 * u2 * t * c1[1] + 3 * u * t2 * c2[1] + t2 * t * p1[1]),
      ]);
    }
    return pts;
  }

  // ── Greedy Interval-Graph Span Sub-Lane Packer (Zero Scale-Break Overflow & Clean Wrapping) ──
  function packTrackSpans(spans, track, xMin = 160, xMax = 1368, scaleBreaks = []) {
    if (!spans.length) return 0;
    const LANE_H1 = 14;
    const LANE_H2 = 22;
    const LANE_GAP = 5;
    const BASE_SZ = 8.0;
    const MIN_SZ = 7.8;

    for (const s of spans) {
      const barW = Math.max(8, s.x1 - s.x0);
      // Keep span labels & fuzzy wings strictly clear of // scale breaks whenever the core pill doesn't straddle the break
      let segMinX = xMin;
      let segMaxX = xMax;
      for (const br of scaleBreaks || []) {
        if (br.x === undefined) continue;
        if (br.x < s.x0 - 2) segMinX = Math.max(segMinX, br.x + 10);
        else if (br.x > s.x1 + 2) segMaxX = Math.min(segMaxX, br.x - 10);
      }
      if (s.x0Early !== undefined && s.x0Early < segMinX) s.x0Early = round(segMinX);
      if (s.x1Late !== undefined && s.x1Late > segMaxX) s.x1Late = round(segMaxX);
      const rawOccX0 = s.x0Early ?? s.x0;
      const rawOccX1 = s.x1Late ?? s.x1;

      const lblW80 = measureText(s.label, BASE_SZ, { bold: true });
      const lblW78 = measureText(s.label, MIN_SZ, { bold: true });
      let mode = "inside";
      let fontSize = BASE_SZ;
      let lines = [s.label];
      let pillH = LANE_H1;
      let occX0 = rawOccX0;
      let occX1 = rawOccX1;

      if (lblW80 + 8 <= barW) {
        mode = "inside";
        fontSize = BASE_SZ;
        lines = [s.label];
      } else if (lblW78 + 7 <= barW) {
        mode = "inside";
        fontSize = MIN_SZ;
        lines = [s.label];
      } else {
        // Try balanced 2-line wrap cleanly inside the pill width first
        const wrappedIn = barW >= 46 ? wrapBalanced(s.label, barW - 7, MIN_SZ, { bold: true }) : null;
        const maxInW = wrappedIn ? Math.max(...wrappedIn.map((l) => measureText(l, MIN_SZ, { bold: true }))) : Infinity;
        if (wrappedIn && wrappedIn.length <= 2 && maxInW + 6 <= barW) {
          mode = "inside";
          fontSize = MIN_SZ;
          lines = wrappedIn;
          pillH = wrappedIn.length > 1 ? LANE_H2 : LANE_H1;
        } else if (rawOccX1 + 5 + lblW80 <= segMaxX) {
          mode = "outside-right";
          fontSize = BASE_SZ;
          lines = [s.label];
          occX1 = rawOccX1 + 5 + lblW80;
        } else if (rawOccX0 - 5 - lblW80 >= segMinX) {
          mode = "outside-left";
          fontSize = BASE_SZ;
          lines = [s.label];
          occX0 = rawOccX0 - 5 - lblW80;
        } else {
          // Try 2-line wrapped outside-right or outside-left strictly within [segMinX, segMaxX] (zero break overflow!)
          const availR = segMaxX - (rawOccX1 + 5);
          const availL = rawOccX0 - 5 - segMinX;
          const trySide = (avail, sideMode) => {
            if (avail < 44) return false;
            const wl = wrapBalanced(s.label, avail, MIN_SZ, { bold: true });
            const ww = Math.max(...wl.map((l) => measureText(l, MIN_SZ, { bold: true })));
            if (ww <= avail + 1) {
              mode = sideMode;
              fontSize = MIN_SZ;
              lines = wl;
              pillH = wl.length > 1 ? LANE_H2 : LANE_H1;
              if (sideMode === "outside-right") occX1 = rawOccX1 + 5 + ww;
              else occX0 = rawOccX0 - 5 - ww;
              return true;
            }
            return false;
          };
          if (!trySide(availR, "outside-right") && !trySide(availL, "outside-left")) {
            // Cleanly centered above/over pill clamped strictly inside [segMinX, segMaxX]
            const segAvail = Math.max(40, segMaxX - segMinX - 4);
            const wl = wrapBalanced(s.label, Math.min(segAvail, Math.max(barW + 40, 96)), MIN_SZ, { bold: true });
            const ww = Math.max(...wl.map((l) => measureText(l, MIN_SZ, { bold: true })));
            const cx = clamp((s.x0 + s.x1) / 2, segMinX + ww / 2 + 2, segMaxX - ww / 2 - 2);
            mode = "above";
            fontSize = MIN_SZ;
            lines = wl;
            s._labelX = round(cx);
            pillH = LANE_H1;
            occX0 = Math.min(rawOccX0, cx - ww / 2 - 2);
            occX1 = Math.max(rawOccX1, cx + ww / 2 + 2);
          }
        }
      }
      s._labelMode = mode;
      s._labelSize = fontSize;
      s._labelLines = lines;
      s._pillH = pillH;
      s._aboveH = mode === "above" ? lines.length * (fontSize + 1.5) + 3 : 0;
      s._occ = [round(occX0), round(occX1)];
    }

    const sorted = [...spans].sort((a, b) => a._occ[0] - b._occ[0] || (b._occ[1] - b._occ[0]) - (a._occ[1] - a._occ[0]));
    const laneEnds = [];
    const laneHeights = [];
    for (const s of sorted) {
      let lane = laneEnds.findIndex((endX) => endX + 8 <= s._occ[0]);
      const neededH = s._pillH + s._aboveH;
      if (lane < 0) {
        lane = laneEnds.length;
        laneEnds.push(s._occ[1]);
        laneHeights.push(neededH);
      } else {
        laneEnds[lane] = Math.max(laneEnds[lane], s._occ[1]);
        laneHeights[lane] = Math.max(laneHeights[lane], neededH);
      }
      s._lane = lane;
    }
    const laneBottomY = [];
    let cursorY = track.yBottom - 6;
    for (let li = 0; li < laneHeights.length; li++) {
      laneBottomY.push(cursorY);
      cursorY -= laneHeights[li] + LANE_GAP;
    }
    for (const s of sorted) {
      s.h = s._pillH;
      const botY = laneBottomY[s._lane];
      s.y = round(botY - s.h / 2);
      const boxTop = s.y - s.h / 2 - s._aboveH - 1;
      const boxBot = s.y + s.h / 2 + 1;
      s._box = [round(s._occ[0] - 1), round(boxTop), round(s._occ[1] + 1), round(boxBot)];
    }
    return round(track.yBottom - 6 - cursorY + 4);
  }

  // ── Bekos Orthogonal po-Leader Builder ──
  function buildLeaderStem(ex, ey, r, box, above) {
    const cx = clamp(ex, box[0] + 6, box[2] - 6);
    const distY = above === true ? ey - box[3] : above === false ? box[1] - ey : 0;
    const distX = Math.abs(cx - ex);
    if (above === null && distX < 18) return null;
    if (distX <= 6 && distY <= 10) return null;
    if (above === true) {
      const sy = round(ey - r - 1.5);
      const ty = round(box[3] + 1);
      if (sy <= ty + 2) return null;
      if (Math.abs(cx - ex) <= 6) return [[round(ex), sy], [round(ex), ty]];
      const bendY = round(ty + Math.min(6, (sy - ty) * 0.45));
      return [[round(ex), sy], [round(ex), bendY], [round(cx), bendY], [round(cx), ty]];
    }
    if (above === false) {
      const sy = round(ey + r + 1.5);
      const ty = round(box[1] - 1);
      if (ty <= sy + 2) return null;
      if (Math.abs(cx - ex) <= 6) return [[round(ex), sy], [round(ex), ty]];
      const bendY = round(ty - Math.min(6, (ty - sy) * 0.45));
      return [[round(ex), sy], [round(ex), bendY], [round(cx), bendY], [round(cx), ty]];
    }
    const sx = box[0] > ex ? round(ex + r + 1.5) : round(ex - r - 1.5);
    const tx = box[0] > ex ? round(box[0] - 1) : round(box[2] + 1);
    const ty = round((box[1] + box[3]) / 2);
    if (Math.abs(tx - sx) < 6) return null;
    return [[sx, round(ey)], [tx, ty]];
  }

  // Static pre-built candidate offset lists for placeEventLabels (zero per-event allocation churn)
  const DY_TIERS = [-12, 14, -26, 28, -42, 44, -58, 60, -76, 78, -94, 96];
  const DX_NUDGE = [0, 14, -14, 28, -28, 48, -48, 74, -74, 108, -108, 148, -148];
  const STATIC_CANDS = (() => {
    const out = [];
    for (const dx of [18, -18, 34, -34, 58, -58, 88, -88, 124, -124]) {
      const align = dx > 0 ? "start" : "end";
      out.push({ dx, dy: -12, align, above: true, tier: 0.65, useHalfH: false });
      out.push({ dx, dy: 14, align, above: false, tier: 0.65, useHalfH: false });
      out.push({ dx, dy: 0, align, above: null, tier: 0.75, useHalfH: true });
    }
    for (let ti = 2; ti < DY_TIERS.length; ti++) {
      const dy = DY_TIERS[ti];
      const above = dy < 0;
      const tier = Math.floor(ti / 2);
      for (const dx of DX_NUDGE) {
        const align = dx > 12 ? "start" : dx < -12 ? "end" : "middle";
        out.push({ dx, dy, align, above, tier, useHalfH: false });
      }
    }
    return out;
  })();

  // A ribbon can start in a crowded meeting. Wait for the event positions
  // and link symbols before choosing which side has room for its name.
  function placeRibbonTag(rb, grid, bounds) {
    const [sx, sy] = rb.startPt;
    const { w, align } = rb.startTag;
    for (let step = 0; step <= bounds[3] - bounds[1]; step += 12) {
      for (const y of [sy - 4 - step, sy + 9 + step]) {
        if (y - 9 < bounds[1] || y + 3 > bounds[3]) continue;
        for (const side of [align, align === "end" ? "start" : "end"]) {
          const x = side === "end" ? sx - 8 : sx + 8;
          const left = side === "end" ? x - w : x;
          const box = [left - 2, y - 9, left + w + 2, y + 3];
          if (box[0] < bounds[0] || box[2] > bounds[2] || grid.hasOverlap(box, 1)) continue;
          rb.startTag = { x: round(x), y: round(y), w, align: side };
          grid.add(box);
          return;
        }
      }
    }
  }

  // ── 4-Stage Deterministic 2D Anti-Collision Event Label & Stem Placer (Multi-Scale minZoom-Aware) ──
  function placeEventLabels(geom, obstacles, plotBounds, linkSegments, softGrid = null, risers = []) {
    const events = geom.events || [];
    const hardGrid = createBoxGrid(32);
    let labelGrid = createBoxGrid(32);
    const linkSegGrid = createSegGrid(32);
    let stemSegGrid = createSegGrid(32);
    const enforceMono = !geom.dialMeta && geom.warpMeta?.mode !== "narrative";
    const activeRisers = Array.isArray(risers) ? risers : [];

    const effMinZ = (item) => item?._effMinZoom ?? item?.minZoom ?? 1;
    const baseEvents = events.filter((ev) => effMinZ(ev) <= 1);
    const detailEvents = events.filter((ev) => effMinZ(ev) > 1);
    const hasTiers = detailEvents.length > 0;

    for (const ob of obstacles) hardGrid.add(ob);
    for (const ev of baseEvents) {
      const r = (ev.major ? 6.5 : 4.8) + 3;
      hardGrid.add([ev.at[0] - r, ev.at[1] - r, ev.at[0] + r, ev.at[1] + r]);
    }
    for (const ev of detailEvents) {
      // Quiet pip footprint at zoom 1 so Tier 1 labels never sit directly over clickable pips
      hardGrid.add([ev.at[0] - 3.6, ev.at[1] - 3.6, ev.at[0] + 3.6, ev.at[1] + 3.6]);
    }
    const allLinks = [...(geom.links || []), ...(geom.readingArcs || [])];
    for (const link of allLinks) {
      if (hasTiers && effMinZ(link) > 1) continue;
      if (!link.mid || !link.kind || link.kind === "causal" || link.kind === "foreshadow") continue;
      const [x, y] = link.mid;
      hardGrid.add([x - 6, y - 6, x + 6, y + 6]);
    }
    for (const rb of geom.ribbons || []) {
      for (const [x, y] of [rb.startPt, rb.endPt]) hardGrid.add([x - 4, y - 4, x + 4, y + 4]);
    }
    for (const rb of geom.ribbons || []) placeRibbonTag(rb, hardGrid, plotBounds);
    if (hasTiers) {
      for (const l of geom.links || []) {
        if (effMinZ(l) <= 1 && l.pts && l.pts.length >= 2) linkSegGrid.addPolyline(l.pts);
      }
    } else {
      for (let i = 0; i < linkSegments.length; i++) {
        linkSegGrid.addPolyline(linkSegments[i]);
      }
    }

    const PAD = 2.5;
    const measureCache = new Map();
    const trackKeyOf = (ev) => `${ev.track || "__default__"}|${effMinZ(ev) > 1 ? 1 : 0}`;
    const placedByTrack = new Map();

    // Precompute bounding boxes of zoom-1 visible links for fast O(1) unrelated link-slice checks
    const visibleLinks = (geom.links || [])
      .filter((l) => !l._hidden && effMinZ(l) <= 1 && Array.isArray(l.pts) && l.pts.length >= 2)
      .map((l) => {
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let i = 0; i < l.pts.length; i++) {
          const [px, py] = l.pts[i];
          if (px < x0) x0 = px;
          if (px > x1) x1 = px;
          if (py < y0) y0 = py;
          if (py > y1) y1 = py;
        }
        return { from: l.from, to: l.to, pts: l.pts, box: [x0, y0, x1, y1], highway: !!l._highway };
      });

    function segBoxOverlapLen(a, b, box) {
      const x0 = box[0] + 1, y0 = box[1] + 1, x1 = box[2] - 1, y1 = box[3] - 1;
      if (x1 <= x0 || y1 <= y0) return 0;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      let s = 0, e = 1;
      const checks = [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]];
      for (let k = 0; k < 4; k++) {
        const [p, q] = checks[k];
        if (p === 0) {
          if (q < 0) return 0;
        } else if (p < 0) {
          s = Math.max(s, q / p);
        } else {
          e = Math.min(e, q / p);
        }
      }
      return s < e ? Math.hypot(dx, dy) * (e - s) : 0;
    }

    function unrelatedLinkSlices(ev, box) {
      if (!visibleLinks.length) return 0;
      let hits = 0;
      for (let i = 0; i < visibleLinks.length; i++) {
        const lk = visibleLinks[i];
        if (lk.from === ev.id || lk.to === ev.id) continue;
        const lb = lk.box;
        if (lb[2] < box[0] + 1 || lb[0] > box[2] - 1 || lb[3] < box[1] + 1 || lb[1] > box[3] - 1) continue;
        let total = 0;
        for (let k = 1; k < lk.pts.length; k++) {
          total += segBoxOverlapLen(lk.pts[k - 1], lk.pts[k], box);
          if (total >= 5) { hits++; break; }
        }
      }
      return hits;
    }

    const primaryBreaks = geom.scaleBreaks || [];
    const secBreaks = (geom.secondaryAxes || []).flatMap((ax) => ax.breaks || []);
    function hitsScaleBreak(ev, box) {
      const brs = ev._trackObj?._axisTag === "B" && secBreaks.length ? secBreaks : primaryBreaks;
      for (let i = 0; i < brs.length; i++) {
        const br = brs[i];
        const bx0 = br.x0 ?? br.x - 8;
        const bx1 = br.x1 ?? br.x + 8;
        if (box[0] < bx1 - 0.5 && box[2] > bx0 + 0.5) return true;
      }
      return false;
    }

    function riserCrossCount(ev, box) {
      if (!activeRisers.length) return { unrelated: 0, own: 0 };
      let unrelated = 0, own = 0;
      for (let i = 0; i < activeRisers.length; i++) {
        const rs = activeRisers[i];
        if (rs.x > box[0] + 1 && rs.x < box[2] - 1 && rs.y1 > box[1] + 1 && rs.y0 < box[3] - 1) {
          if (ev && (rs.from === ev.id || rs.to === ev.id)) own++;
          else unrelated++;
        }
      }
      return { unrelated, own };
    }

    function monoViolation(ev, box) {
      if (!enforceMono) return false;
      const list = placedByTrack.get(trackKeyOf(ev));
      if (!list || !list.length) return false;
      const cx = (box[0] + box[2]) * 0.5;
      const cy = (box[1] + box[3]) * 0.5;
      const ex = ev.at[0], ey = ev.at[1];
      for (let i = 0; i < list.length; i++) {
        const other = list[i];
        if (other === ev || !other._labelBox) continue;
        if (Math.abs(other.at[1] - ey) > 24) continue;
        const ox = other.at[0];
        if (Math.abs(ox - ex) <= 2) continue;
        const ob = other._labelBox;
        const ocy = (ob[1] + ob[3]) * 0.5;
        const sameRow = Math.min(box[3], ob[3]) - Math.max(box[1], ob[1]) > -3 || Math.abs(cy - ocy) < 16;
        if (!sameRow) continue;
        const ocx = (ob[0] + ob[2]) * 0.5;
        if (ox < ex - 2 && cx < ocx - 0.5) return true;
        if (ox > ex + 2 && cx > ocx + 0.5) return true;
      }
      return false;
    }

    function commit(ev, choice) {
      ev._lines = choice.lines;
      ev._fontSize = choice.fontSize;
      ev._dateSize = choice.dateSize;
      ev._lineH = choice.lineH;
      ev._lx = round(choice.lx);
      ev._ly = round(choice.y0 + PAD + choice.fontSize * 0.85);
      ev._align = choice.align;
      ev._labelBox = choice.box.map(round);
      ev._stem = choice.stem;
      ev._hitBox = [
        round(Math.min(ev.at[0] - 9, choice.box[0])),
        round(Math.min(ev.at[1] - 9, choice.box[1])),
        round(Math.max(ev.at[0] + 9, choice.box[2])),
        round(Math.max(ev.at[1] + 9, choice.box[3])),
      ];
      labelGrid.add(choice.box);
      if (choice.stem) stemSegGrid.addPolyline(choice.stem);
      const tk = trackKeyOf(ev);
      if (!placedByTrack.has(tk)) placedByTrack.set(tk, []);
      const arr = placedByTrack.get(tk);
      if (!arr.includes(ev)) arr.push(ev);
    }

    function measureLabel(ev, scale = 1, singleLine = false, maxBoxW = 0) {
      const capW = !singleLine && maxBoxW > 0 ? Math.floor(maxBoxW) : 0;
      const ck = `${ev._idx}:${scale}:${singleLine ? 1 : 0}:${capW}`;
      const cached = measureCache.get(ck);
      if (cached) return cached;
      const mz = effMinZ(ev);
      // Detail-tier labels appear only when magnified (>= mz), so compact world-space type
      // fits cleanly between zoom-1 landmarks while rendering at crisp >=10px screen size.
      const zoomComp = mz > 1 ? clamp(1 / Math.sqrt(mz), 0.72, 0.90) : 1;
      const effScale = scale * zoomComp;
      const fontFloor = mz > 1 ? 6.4 : 8.2;
      const dateFloor = mz > 1 ? 6.0 : 8.0;
      const fontSize = Math.max(fontFloor, round((ev.major ? 10.2 : 8.5) * effScale));
      const lineH = round(fontSize + (mz > 1 ? 1.15 : 1.35));
      const dateSize = Math.max(dateFloor, round((ev.major ? 8.5 : 8.2) * effScale));
      const baseMaxW = mz > 1 ? (ev.major ? 132 : 108) : (ev.major ? 172 : 138);
      const rawMaxW = baseMaxW * Math.max(0.84, scale);
      const maxW = singleLine ? 420 : (capW > 0 ? Math.min(rawMaxW, Math.max(44, capW - PAD * 2)) : rawMaxW);
      const lines = singleLine ? [String(ev.name || "").trim()] : wrapBalanced(ev.name, maxW, fontSize, { bold: !!ev.major });
      let textW = ev.date ? measureText(ev.date, dateSize, { italic: true }) : 0;
      for (let i = 0; i < lines.length; i++) {
        const w = measureText(lines[i], fontSize, { bold: !!ev.major });
        if (w > textW) textW = w;
      }
      const boxW = textW + PAD * 2;
      const boxH = lines.length * lineH + (ev.date ? dateSize + (mz > 1 ? 1.8 : 2.2) : 0) + PAD * 2;
      const res = { fontSize, lineH, dateSize, lines, textW, boxW, boxH };
      measureCache.set(ck, res);
      return res;
    }

    function tryPlaceWithMeasure(ev, env, m, wrapPen = 0) {
      const [ex, ey] = ev.at;
      const r = ev.major ? 6.8 : 4.4;
      const env0 = env[0], env1 = env[1], env2 = env[2], env3 = env[3];
      const halfBoxH = m.boxH * 0.5;
      const halfBoxW = m.boxW * 0.5;
      const sideDx = r + 7;
      const topFlushDy = env1 + m.boxH - ey - PAD;
      const botFlushDy = env3 - m.boxH - ey + PAD;
      const headCands = [
        { dx: 0, dy: ev.major ? -14 : -12, align: "middle", above: true, tier: 0 },
        { dx: 0, dy: ev.major ? 15 : 14, align: "middle", above: false, tier: 0 },
        { dx: sideDx, dy: -halfBoxH, align: "start", above: null, tier: 0.25 },
        { dx: -sideDx, dy: -halfBoxH, align: "end", above: null, tier: 0.35 },
        { dx: sideDx, dy: -11, align: "start", above: true, tier: 0.35 },
        { dx: -sideDx, dy: -11, align: "end", above: true, tier: 0.4 },
        { dx: sideDx, dy: 13, align: "start", above: false, tier: 0.35 },
        { dx: -sideDx, dy: 13, align: "end", above: false, tier: 0.4 },
        ...(ev.major ? [
          { dx: 0, dy: Math.max(-46, topFlushDy), align: "middle", above: true, tier: 0.45 },
          { dx: 0, dy: Math.min(46, botFlushDy), align: "middle", above: false, tier: 0.48 },
        ] : []),
      ];

      // Add riser-clearing horizontal nudge candidates whenever a vertical riser or steep link passes nearby
      const riserCands = [];
      const pushRiserX = (rx) => {
        const dxRight = rx + 5 + PAD - ex;
        const dxLeft = rx - 5 - PAD - ex;
        const dTop1 = ev.major ? -14 : -12;
        const dBot1 = ev.major ? 15 : 14;
        riserCands.push(
          { dx: dxRight, dy: dTop1, align: "start", above: true, tier: 0.3 },
          { dx: dxRight, dy: dBot1, align: "start", above: false, tier: 0.3 },
          { dx: dxRight, dy: -halfBoxH, align: "start", above: null, tier: 0.35 },
          { dx: dxRight, dy: -32, align: "start", above: true, tier: 0.8 },
          { dx: dxRight, dy: 34, align: "start", above: false, tier: 0.8 },
          { dx: dxRight, dy: topFlushDy, align: "start", above: true, tier: 1.1 },
          { dx: dxRight, dy: botFlushDy, align: "start", above: false, tier: 1.1 },
          { dx: dxLeft, dy: dTop1, align: "end", above: true, tier: 0.3 },
          { dx: dxLeft, dy: dBot1, align: "end", above: false, tier: 0.3 },
          { dx: dxLeft, dy: -halfBoxH, align: "end", above: null, tier: 0.35 },
          { dx: dxLeft, dy: -32, align: "end", above: true, tier: 0.8 },
          { dx: dxLeft, dy: 34, align: "end", above: false, tier: 0.8 },
          { dx: dxLeft, dy: topFlushDy, align: "end", above: true, tier: 1.1 },
          { dx: dxLeft, dy: botFlushDy, align: "end", above: false, tier: 1.1 },
        );
      };
      if (activeRisers.length) {
        for (let ri = 0; ri < activeRisers.length; ri++) {
          const rs = activeRisers[ri];
          if (rs.from === ev.id || rs.to === ev.id) continue;
          if (Math.abs(rs.x - ex) > halfBoxW + 56) continue;
          if (rs.y1 < ey - 72 || rs.y0 > ey + 72) continue;
          pushRiserX(rs.x);
        }
      }
      if (visibleLinks.length) {
        for (let li = 0; li < visibleLinks.length; li++) {
          const lk = visibleLinks[li];
          if (lk.highway || lk.from === ev.id || lk.to === ev.id) continue;
          const lb = lk.box;
          if (lb[2] < ex - halfBoxW - 44 || lb[0] > ex + halfBoxW + 44 || lb[3] < ey - 56 || lb[1] > ey + 56) continue;
          // Sample link x near ey to clear near-vertical / diagonal links cleanly
          for (let k = 1; k < lk.pts.length; k++) {
            const p0 = lk.pts[k - 1], p1 = lk.pts[k];
            const minY = Math.min(p0[1], p1[1]), maxY = Math.max(p0[1], p1[1]);
            if (maxY < ey - 48 || minY > ey + 48) continue;
            const mx = (p0[0] + p1[0]) * 0.5;
            if (Math.abs(mx - ex) <= halfBoxW + 44) {
              pushRiserX(mx);
              break;
            }
          }
        }
      }

      let best = null;
      const tmpBox = [0, 0, 0, 0];
      const evalCand = (dx, dy, align, above, tier, allowMonoFallback = false) => {
        const minLx = align === "middle" ? env0 + halfBoxW : align === "end" ? env0 + m.boxW - PAD : env0 + PAD;
        const maxLx = align === "middle" ? env2 - halfBoxW : align === "start" ? env2 - m.boxW + PAD : env2 - PAD;
        if (minLx > maxLx) return false;
        const lx = clamp(ex + dx, minLx, maxLx);
        const x0 = align === "start" ? lx - PAD : align === "end" ? lx - m.textW - PAD : lx - m.textW * 0.5 - PAD;
        const x1 = x0 + m.boxW;
        const y0 = above === true ? ey + dy - m.boxH + PAD : above === false ? ey + dy - PAD : ey + dy;
        const y1 = y0 + m.boxH;
        if (x0 < env0 - 0.1 || x1 > env2 + 0.1 || y0 < env1 - 0.1 || y1 > env3 + 0.1) return false;

        // Monotonic lower-bound early pruning BEFORE grid/soft/crossing queries (all remaining penalties >= 0!)
        const absDx = Math.abs(lx - ex);
        const wanderPen = absDx > 95 ? (absDx - 95) * 2.5 : 0;
        const baseCost = wrapPen + Math.abs(dy) + absDx * 2.0 + wanderPen + tier * 6;
        if (best && baseCost >= best.cost) return false;

        tmpBox[0] = x0;
        tmpBox[1] = y0;
        tmpBox[2] = x1;
        tmpBox[3] = y1;
        if (labelGrid.hasOverlap(tmpBox, 1.5) || hardGrid.hasOverlap(tmpBox, 1)) return false;
        if (hitsScaleBreak(ev, tmpBox)) return false;

        const isMonoBad = monoViolation(ev, tmpBox);
        if (isMonoBad && !allowMonoFallback) return false;

        const riserHits = riserCrossCount(ev, tmpBox);
        const linkHits = unrelatedLinkSlices(ev, tmpBox);
        const unrelatedSlices = riserHits.unrelated + linkHits;
        const softPen =
          (softGrid ? softGrid.penalty(tmpBox) : 0) +
          riserHits.unrelated * 520 +
          riserHits.own * 25 +
          linkHits * 1150 +
          (isMonoBad ? 3200 : 0);
        const costAfterSoft = baseCost + softPen;
        if (best && costAfterSoft >= best.cost) return false;

        const stem = buildLeaderStem(ex, ey, r, tmpBox, above);
        const stemCross = stem ? stemSegGrid.countCrossings(stem) : 0;
        let stemHitsBox = 0;
        if (stem && stem.length >= 2) {
          for (let si = 1; si < stem.length; si++) {
            const p0 = stem[si - 1], p1 = stem[si];
            const sb = [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1])];
            if (labelGrid.hasOverlap(sb, -0.5)) { stemHitsBox = 1; break; }
          }
        }
        const costAfterStem = costAfterSoft + stemCross * 1900 + stemHitsBox * 500;
        if (best && costAfterStem >= best.cost) return false;

        const linkCross = stem ? linkSegGrid.countCrossings(stem) : 0;
        const cost = costAfterStem + linkCross * 12;
        if (!best || cost < best.cost) {
          best = { lx, y0, box: [x0, y0, x1, y1], align, ...m, stem, cost, softPen, unrelatedSlices };
          if (cost < 17 && stemCross === 0 && softPen === 0 && unrelatedSlices === 0) return true;
        }
        return false;
      };

      for (let i = 0; i < headCands.length; i++) {
        const c = headCands[i];
        if (evalCand(c.dx, c.dy, c.align, c.above, c.tier)) return best;
      }
      for (let i = 0; i < riserCands.length; i++) {
        const c = riserCands[i];
        if (evalCand(c.dx, c.dy, c.align, c.above, c.tier)) return best;
      }
      for (let i = 0; i < STATIC_CANDS.length; i++) {
        const c = STATIC_CANDS[i];
        if (evalCand(c.dx, c.useHalfH ? -halfBoxH : c.dy, c.align, c.above, c.tier)) return best;
      }
      // Also probe flush-top / flush-bottom envelope shelves across horizontal nudges when crowded
      if (!best || best.unrelatedSlices > 0) {
        for (const dx of [0, -24, 24, -56, 56, -92, 92, -130, 130]) {
          const align = dx > 12 ? "start" : dx < -12 ? "end" : "middle";
          if (topFlushDy < 0 && evalCand(dx, topFlushDy, align, true, 1.4)) return best;
          if (botFlushDy > 0 && evalCand(dx, botFlushDy, align, false, 1.4)) return best;
        }
      }
      return best;
    }

    function tryPlace(ev, env, scale = 1) {
      const envW = env ? env[2] - env[0] : 0;
      const mDefault = measureLabel(ev, scale, false, envW);
      let best = tryPlaceWithMeasure(ev, env, mDefault, 0);
      // If a riser/link slices the wide 1-line label, nothing fit, or the label had to wander far
      // from its anchor dot (> ~35px) to fit, try compact 2-line wraps that fit cleanly in narrow corridors.
      if ((!best || best.unrelatedSlices > 0 || best.cost > 85) && String(ev.name || "").includes(" ")) {
        const [ex, ey] = ev.at;
        const widths = [];
        // Compute exact corridor width between unrelated vertical risers bracketing ex
        let leftWall = env[0], rightWall = env[2];
        for (let ri = 0; ri < activeRisers.length; ri++) {
          const rs = activeRisers[ri];
          if (rs.from === ev.id || rs.to === ev.id) continue;
          if (rs.y1 < ey - 72 || rs.y0 > ey + 72) continue;
          if (rs.x < ex && rs.x > leftWall) leftWall = rs.x;
          if (rs.x > ex && rs.x < rightWall) rightWall = rs.x;
        }
        const corridorW = rightWall - leftWall - 8;
        if (corridorW >= 42 && corridorW < mDefault.boxW - 4) widths.push(corridorW);
        for (const w of [88, 68, 52, 44]) {
          if (w < mDefault.boxW - 4) widths.push(w);
        }
        const triedW = new Set([Math.round(mDefault.boxW)]);
        for (const wCap of widths) {
          const mAlt = measureLabel(ev, scale, false, wCap);
          const kw = Math.round(mAlt.boxW);
          if (triedW.has(kw) || mAlt.boxW >= mDefault.boxW - 3) continue;
          triedW.add(kw);
          const cand = tryPlaceWithMeasure(ev, env, mAlt, 18);
          if (cand && (!best || cand.cost < best.cost)) {
            best = cand;
            if (best.unrelatedSlices === 0 && best.cost < 65) break;
          }
        }
      }
      return best;
    }

    function placeBatch(batch) {
      const unresolved = [];
      const fallbackMap = new Map();
      // Stage 2: Scoped to track+segment envelope at 100% font size
      for (const ev of batch) {
        const env = ev._labelEnv || plotBounds;
        const best = tryPlace(ev, env, 1);
        if (best && best.unrelatedSlices === 0) commit(ev, best);
        else {
          if (best) fallbackMap.set(ev, best);
          unresolved.push(ev);
        }
      }

      // Stage 3: Relax scale inside segment envelope first so labels stay clear of // scale breaks;
      // defer crossing into full trackEnv until Stage 4 exhausts segment shelf pockets.
      const stillUnresolved = [];
      for (const ev of unresolved) {
        const segEnv = ev._labelEnv || plotBounds;
        const trackEnv = ev._trackEnv || plotBounds;
        const cached = fallbackMap.get(ev);
        let best = cached && !labelGrid.hasOverlap(cached.box, 1.5) ? cached : null;
        for (const [eBox, sc] of [[segEnv, 1], [segEnv, 0.90], [segEnv, 0.84]]) {
          if (sc === 1 && best) continue;
          const cand = tryPlace(ev, eBox, sc);
          if (cand && (!best || cand.cost < best.cost)) {
            best = cand;
            if (best.unrelatedSlices === 0) break;
          }
        }
        if (best && best.unrelatedSlices === 0) commit(ev, best);
        else {
          if (best) fallbackMap.set(ev, best);
          else fallbackMap.delete(ev);
          stillUnresolved.push(ev);
        }
      }

      // Stage 4: Guaranteed zero-overlap shelf scan with strict branch-and-bound pruning
      stillUnresolved.sort((a, b) => a.at[0] - b.at[0]);
      for (const ev of stillUnresolved) {
        const [ex, ey] = ev.at;
        const trackEnv = ev._trackEnv || plotBounds;
        let placed = null;

        const scanInEnv = (env, m) => {
          const minY = env[1];
          const maxY = env[3] - m.boxH;
          const minX0 = env[0];
          const maxX0 = env[2] - m.boxW;
          if (maxY < minY || maxX0 < minX0) return null;
          const halfH = m.boxH * 0.5;
          const halfW = m.boxW * 0.5;
          const yCandidates = [clamp(ey - m.boxH - 8, minY, maxY), clamp(ey + 8, minY, maxY)];
          for (let y = minY; y <= maxY; y += 3) yCandidates.push(y);
          yCandidates.sort((a, b) => Math.abs(a + halfH - ey) - Math.abs(b + halfH - ey));
          let bestCand = null;
          const r = ev.major ? 6.5 : 4.8;
          const evalScanBox = (x0, y0, yCost) => {
            const box = [x0, y0, x0 + m.boxW, y0 + m.boxH];
            if (labelGrid.hasOverlap(box, 1) || hardGrid.hasOverlap(box, 0.5)) return false;
            const distCost = yCost + Math.abs(x0 + halfW - ex) * 1.4;
            if (bestCand && distCost >= bestCand.sc) return false;
            const above = y0 + m.boxH < ey ? true : y0 > ey ? false : null;
            const stem = buildLeaderStem(ex, ey, r, box, above);
            const stemCross = stem ? stemSegGrid.countCrossings(stem) : 0;
            const riserHits = riserCrossCount(ev, box);
            const softPen =
              (softGrid ? softGrid.penalty(box) : 0) +
              riserHits.unrelated * 520 +
              riserHits.own * 25 +
              unrelatedLinkSlices(ev, box) * 1150 +
              (hitsScaleBreak(ev, box) ? 4500 : 0) +
              (monoViolation(ev, box) ? 5000 : 0) +
              stemCross * 2200;
            const sc = distCost + softPen;
            if (!bestCand || sc < bestCand.sc) {
              bestCand = { lx: x0 + halfW, y0, box, align: "middle", ...m, stem, sc };
              if (softPen === 0 && distCost < 80) return true;
            }
            return false;
          };
          for (let yi = 0; yi < yCandidates.length; yi++) {
            const y0 = yCandidates[yi];
            const yCost = Math.abs(y0 + halfH - ey);
            if (bestCand && yCost >= bestCand.sc) break;
            let posDone = false;
            let negDone = false;
            for (let dx = 0; dx <= 640; dx += 10) {
              if (bestCand && yCost + Math.max(0, dx - 10) * 1.4 >= bestCand.sc) break;
              if (dx === 0) {
                if (evalScanBox(clamp(ex - halfW, minX0, maxX0), y0, yCost)) return bestCand;
              } else {
                if (!posDone) {
                  const rawP = ex + dx - halfW;
                  const x0 = rawP >= maxX0 ? ((posDone = true), maxX0) : rawP < minX0 ? minX0 : rawP;
                  if (evalScanBox(x0, y0, yCost)) return bestCand;
                }
                if (!negDone) {
                  const rawN = ex - dx - halfW;
                  const x0 = rawN <= minX0 ? ((negDone = true), minX0) : rawN > maxX0 ? maxX0 : rawN;
                  if (evalScanBox(x0, y0, yCost)) return bestCand;
                }
                if (posDone && negDone) break;
              }
            }
          }
          return bestCand;
        };

        const segEnv = ev._labelEnv || plotBounds;
        const segW = segEnv[2] - segEnv[0];
        const mSegWrap = measureLabel(ev, 0.90, false, segW);
        const mSegTight = measureLabel(ev, 0.84, false, segW);
        const mSegNarrow = String(ev.name || "").includes(" ") ? measureLabel(ev, 0.84, false, 58) : null;
        const mWrap = measureLabel(ev, 0.86, false);
        const mSingle = measureLabel(ev, 0.86, true);
        const pickBetter = (a, b) => {
          if (!a) return b;
          if (!b) return a;
          const ca = a.sc ?? a.cost ?? Infinity;
          const cb = b.sc ?? b.cost ?? Infinity;
          return cb < ca ? b : a;
        };
        const cachedFb = fallbackMap.get(ev);
        placed = cachedFb && !labelGrid.hasOverlap(cachedFb.box, 1.5) ? cachedFb : null;
        if (!placed) placed = tryPlace(ev, segEnv, 1) || tryPlace(ev, segEnv, 0.90) || tryPlace(ev, segEnv, 0.84);
        if (segEnv !== trackEnv) {
          placed = pickBetter(placed, scanInEnv(segEnv, mSegWrap));
          if (mSegNarrow) placed = pickBetter(placed, scanInEnv(segEnv, mSegNarrow));
          placed = pickBetter(placed, scanInEnv(segEnv, mSegTight));
        }
        if (!placed) placed = tryPlace(ev, trackEnv, 0.94) || tryPlace(ev, trackEnv, 0.86);
        if (!placed) placed = scanInEnv(trackEnv, mWrap) || scanInEnv(trackEnv, mSingle);
        if (!placed && trackEnv !== plotBounds) placed = scanInEnv(plotBounds, mWrap) || scanInEnv(plotBounds, mSingle);
        if (placed) {
          commit(ev, placed);
        } else {
          const x0 = clamp(ex - mSingle.boxW / 2, trackEnv[0], Math.max(trackEnv[0], trackEnv[2] - mSingle.boxW));
          const y0 = clamp(ey - mSingle.boxH - 8, trackEnv[1], Math.max(trackEnv[1], trackEnv[3] - mSingle.boxH));
          commit(ev, { lx: x0 + mSingle.boxW / 2, y0, box: [x0, y0, x0 + mSingle.boxW, y0 + mSingle.boxH], align: "middle", ...mSingle, stem: null });
        }
      }
    }

    // Post-placement horizontal/vertical nudge pass: shift any label still pierced by a highway riser or unrelated link
    function nudgeClearOfRisers(batch) {
      if ((!activeRisers.length && !visibleLinks.length) || !batch.length) return false;
      let movedAny = false;
      const otherBoxesAndStems = (skipEv) => {
        const g = createBoxGrid(32);
        const sg = createSegGrid(32);
        for (const e of events) {
          if (e === skipEv) continue;
          if (e._labelBox) g.add(e._labelBox);
          if (e._stem) sg.addPolyline(e._stem);
        }
        return { g, sg };
      };
      for (const ev of batch) {
        if (!ev._labelBox) continue;
        const box = ev._labelBox;
        const curSlices = riserCrossCount(ev, box).unrelated + unrelatedLinkSlices(ev, box);
        if (curSlices === 0) continue;
        const bw = box[2] - box[0], bh = box[3] - box[1];
        const env = ev._labelEnv || plotBounds;
        const hit = activeRisers.find(
          (rs) => rs.from !== ev.id && rs.to !== ev.id && rs.x > box[0] + 1.5 && rs.x < box[2] - 1.5 && rs.y1 > box[1] + 1 && rs.y0 < box[3] - 1,
        );
        const cands = [];
        if (hit) {
          cands.push([hit.x + 5, box[1]], [hit.x - 5 - bw, box[1]]);
        }
        // Also collect exact horizontal clearances past any slicing unrelated link segment
        for (let li = 0; li < visibleLinks.length; li++) {
          const lk = visibleLinks[li];
          if (lk.from === ev.id || lk.to === ev.id) continue;
          const lb = lk.box;
          if (lb[2] < box[0] + 1 || lb[0] > box[2] - 1 || lb[3] < box[1] + 1 || lb[1] > box[3] - 1) continue;
          for (let k = 1; k < lk.pts.length; k++) {
            if (segBoxOverlapLen(lk.pts[k - 1], lk.pts[k], box) >= 2) {
              const sx = (lk.pts[k - 1][0] + lk.pts[k][0]) * 0.5;
              cands.push([sx + 4, box[1]], [sx - 4 - bw, box[1]]);
              break;
            }
          }
        }
        // Try nearby horizontal & vertical offsets (including flipping above/below spine)
        const flipY = box[3] < ev.at[1] ? ev.at[1] + 12 : ev.at[1] - bh - 10;
        for (const dy of [0, -10, 10, -22, 22, -36, 36, flipY - box[1]]) {
          const ny0 = box[1] + dy;
          if (ny0 < env[1] || ny0 + bh > env[3]) continue;
          for (const dx of [0, 8, -8, 16, -16, 28, -28, 46, -46, 72, -72]) {
            if (dx === 0 && dy === 0) continue;
            cands.push([box[0] + dx, ny0]);
          }
        }
        const { g: others, sg: otherStems } = otherBoxesAndStems(ev);
        let bestMove = null;
        for (let ci = 0; ci < cands.length; ci++) {
          const [nx0, ny0] = cands[ci];
          const nBox = [round(nx0), round(ny0), round(nx0 + bw), round(ny0 + bh)];
          if (nBox[0] < env[0] || nBox[2] > env[2] || nBox[1] < env[1] || nBox[3] > env[3]) continue;
          if (hitsScaleBreak(ev, nBox)) continue;
          const slices = riserCrossCount(ev, nBox).unrelated + unrelatedLinkSlices(ev, nBox);
          if (slices >= curSlices) continue;
          if (others.hasOverlap(nBox, 1) || hardGrid.hasOverlap(nBox, 0.5)) continue;
          if (monoViolation(ev, nBox)) continue;
          const above = nBox[3] < ev.at[1] ? true : nBox[1] > ev.at[1] ? false : null;
          const stem = buildLeaderStem(ev.at[0], ev.at[1], ev.major ? 6.8 : 4.4, nBox, above);
          if (stem && otherStems.countCrossings(stem) > 0) continue;
          const score = slices * 1000 + Math.abs(nBox[0] + bw / 2 - ev.at[0]) * 1.4 + Math.abs(nBox[1] + bh / 2 - ev.at[1]);
          if (!bestMove || score < bestMove.score) bestMove = { nBox, stem, score };
        }
        if (bestMove) {
          const { nBox, stem } = bestMove;
          const dxShift = nBox[0] - box[0];
          const dyShift = nBox[1] - box[1];
          ev._lx = round(ev._lx + dxShift);
          ev._ly = round(ev._ly + dyShift);
          ev._labelBox = nBox;
          ev._stem = stem;
          ev._hitBox = [
            round(Math.min(ev.at[0] - 9, nBox[0])),
            round(Math.min(ev.at[1] - 9, nBox[1])),
            round(Math.max(ev.at[0] + 9, nBox[2])),
            round(Math.max(ev.at[1] + 9, nBox[3])),
          ];
          movedAny = true;
        }
      }
      return movedAny;
    }

    // Pass A: Tier 1 (zoom-1 overview landmarks) claim clean geometry first
    const orderedBase = [...baseEvents].sort(
      (a, b) => (b.major ? 1 : 0) - (a.major ? 1 : 0) || (b._degree || 0) - (a._degree || 0) || a.at[0] - b.at[0],
    );
    placeBatch(orderedBase);
    if (nudgeClearOfRisers(orderedBase)) {
      labelGrid = createBoxGrid(32);
      stemSegGrid = createSegGrid(32);
      for (const ev of orderedBase) {
        if (ev._labelBox) labelGrid.add(ev._labelBox);
        if (ev._stem) stemSegGrid.addPolyline(ev._stem);
      }
    }

    // Pass B: Tier 2+ (detail beats revealed on zoom-in) fit into open pockets without displacing Tier 1
    if (detailEvents.length) {
      for (const ev of detailEvents) {
        const r = (ev.major ? 6.5 : 4.8) + 2.5;
        hardGrid.add([ev.at[0] - r, ev.at[1] - r, ev.at[0] + r, ev.at[1] + r]);
      }
      for (const link of allLinks) {
        if (effMinZ(link) <= 1) continue;
        if (link.mid && link.kind && link.kind !== "causal" && link.kind !== "foreshadow") {
          const [x, y] = link.mid;
          hardGrid.add([x - 6, y - 6, x + 6, y + 6]);
        }
      }
      for (const l of geom.links || []) {
        if (effMinZ(l) > 1 && l.pts && l.pts.length >= 2) linkSegGrid.addPolyline(l.pts);
      }
      const orderedDetail = [...detailEvents].sort(
        (a, b) => effMinZ(a) - effMinZ(b) || (b.major ? 1 : 0) - (a.major ? 1 : 0) || (b._degree || 0) - (a._degree || 0) || a.at[0] - b.at[0],
      );
      placeBatch(orderedDetail);
      nudgeClearOfRisers(orderedDetail);
    }

    return hardGrid.boxes;
  }

  // ── Declutter Axis Ticks (keep all tick marks; hide overlapping major/minor text & break collisions!) ──
  function declutterTicks(ticks, breaks = []) {
    if (!ticks || !ticks.length) return [];
    const result = ticks.map((t) => ({ ...t, _showLabel: true }));
    const occupied = [];
    for (const br of breaks || []) {
      if (br.x !== undefined) occupied.push([br.x - 10, br.x + 10]);
    }
    // Accept major ticks left-to-right first, preventing major-vs-major and major-vs-break overlaps
    const majors = result.filter((t) => t.major).sort((a, b) => a.x - b.x);
    for (const t of majors) {
      const w = measureText(t.label, 10.0, { bold: true });
      const x0 = t.x - w / 2 - 4, x1 = t.x + w / 2 + 4;
      if (occupied.some((b) => x0 < b[1] && x1 > b[0])) {
        t._showLabel = false;
      } else {
        occupied.push([x0, x1]);
      }
    }
    const minors = result.filter((t) => !t.major).sort((a, b) => a.x - b.x);
    for (const t of minors) {
      const w = measureText(t.label, 8.4, { bold: true });
      const x0 = t.x - w / 2 - 4, x1 = t.x + w / 2 + 4;
      if (occupied.some((b) => x0 < b[1] && x1 > b[0])) {
        t._showLabel = false;
      } else {
        occupied.push([x0, x1]);
      }
    }
    return result;
  }

  // ── StoryFlow 4-Stage Layout for `braid` Archetype (Strict X-Monotonicity + Dynamic Clipping Support) ──
  function layoutBraid(geo, scale, regions, events, plotLeft, plotRight, yTop, yBot, braidOpts = {}) {
    const rawRibbons = braidOpts.ribbons || geo.ribbons || [];
    const rawSessions = braidOpts.sessions || geo.sessions || [];
    const regById = new Map(regions.map((r) => [r.id, r]));
    const evById = new Map(events.map((e) => [e.id, e]));
    const readingMode = !!braidOpts.readingMode;
    const domMin = braidOpts.domMin ?? -Infinity;
    const domMax = braidOpts.domMax ?? Infinity;
    const isRefitted = !!braidOpts.isRefitted;

    // 1. Project sessions onto X (strictly monotonic cx inside segment; trim pill half-widths so consecutive transitions flow forward!)
    const sessions = rawSessions.map((s, idx) => {
      let rx0, rx1, seg;
      if (readingMode && s.eventId && evById.has(s.eventId)) {
        const ev = evById.get(s.eventId);
        rx0 = ev.at[0] - 8;
        rx1 = ev.at[0] + 8;
      } else {
        rx0 = s.t0 !== undefined && scale ? scale.project(s.t0, s.segment) : s.x0 ?? plotLeft + 80;
        rx1 = s.t1 !== undefined && scale ? scale.project(s.t1, s.segment) : s.x1 ?? rx0 + 22;
        seg = s.segment && scale?.byId?.get(s.segment);
      }
      const segMin = seg ? seg.p0 + 4 : plotLeft + 8;
      const segMax = seg ? seg.p1 - 4 : plotRight - 8;
      const cx = round((rx0 + rx1) / 2);
      const w = Math.max(12, Math.min(Math.abs(rx1 - rx0), Math.max(12, segMax - segMin)));
      const x0 = round(clamp(cx - w / 2, segMin, Math.max(segMin, segMax - w)));
      const x1 = round(clamp(x0 + w, x0 + 12, segMax));
      const reg = regById.get(s.region) || regions[0];
      return {
        ...s,
        _idx: idx,
        x0,
        x1,
        cx: round((x0 + x1) / 2),
        _segMin: segMin,
        _segMax: segMax,
        reg,
        members: [...(s.members || [])],
      };
    });

    // Prevent consecutive session pills from overlapping horizontally in dense narrative columns (keeps exact monotonic cx!)
    const globalSorted = [...sessions].sort((a, b) => a.cx - b.cx);
    for (let i = 0; i < globalSorted.length; i++) {
      const s = globalSorted[i];
      let minDx = Infinity;
      for (let j = i - 1; j >= 0; j--) {
        const d = s.cx - globalSorted[j].cx;
        if (d > 2) {
          minDx = Math.min(minDx, d);
          break;
        }
      }
      for (let j = i + 1; j < globalSorted.length; j++) {
        const d = globalSorted[j].cx - s.cx;
        if (d > 2) {
          minDx = Math.min(minDx, d);
          break;
        }
      }
      if (minDx < 36) {
        const curHalf = (s.x1 - s.x0) / 2;
        const maxHalf = Math.max(5.5, Math.min(curHalf, minDx * 0.28));
        s.x0 = round(clamp(s.cx - maxHalf, s._segMin, s.cx - 4));
        s.x1 = round(clamp(s.cx + maxHalf, s.cx + 4, s._segMax));
      }
    }

    // Assign vertical centers per region avoiding horizontal overlap among simultaneous sessions
    const sessionsByReg = new Map(regions.map((r) => [r.id, []]));
    for (const s of sessions) {
      if (s.reg) sessionsByReg.get(s.reg.id)?.push(s);
    }
    for (const reg of regions) {
      const list = (sessionsByReg.get(reg.id) || []).sort((a, b) => a.x0 - b.x0);
      const usableTop = reg.yTop + 14;
      const usableBot = Math.max(usableTop + 28, reg.yBottom - (reg._spanZoneH || 0) - 14);
      const regH = usableBot - usableTop;
      const lanes = [];
      for (const s of list) {
        let lane = lanes.findIndex((endX) => endX + 14 <= s.x0);
        if (lane < 0) {
          lane = lanes.length;
          lanes.push(s.x1);
        } else {
          lanes[lane] = Math.max(lanes[lane], s.x1);
        }
        s._regLane = lane;
      }
      const nLanes = Math.max(1, lanes.length);
      for (const s of list) {
        s._laneMinY = round(usableTop + (s._regLane / nLanes) * regH + 10);
        s._laneMaxY = round(usableTop + ((s._regLane + 1) / nLanes) * regH - 10);
        s.cy = round(usableTop + ((s._regLane + 0.5) / nLanes) * regH);
      }
    }

    // Gently pull sessions inside their own region lane toward connected neighbor sessions to dampen vertical plunges
    const timeSortedPre = [...sessions].sort((a, b) => a.cx - b.cx);
    const ribbonSeqMap = new Map(rawRibbons.map((r) => [r.id, []]));
    for (const s of timeSortedPre) {
      for (const rid of s.members) ribbonSeqMap.get(rid)?.push(s);
    }
    for (let iter = 0; iter < 2; iter++) {
      for (const s of timeSortedPre) {
        if (s._laneMaxY <= s._laneMinY + 6) continue;
        let sumY = 0, cnt = 0;
        for (const rid of s.members) {
          const seq = ribbonSeqMap.get(rid);
          if (!seq) continue;
          const idx = seq.indexOf(s);
          if (idx > 0) {
            sumY += seq[idx - 1].cy;
            cnt++;
          }
          if (idx >= 0 && idx < seq.length - 1) {
            sumY += seq[idx + 1].cy;
            cnt++;
          }
        }
        if (cnt > 0) {
          const avgNeighborY = sumY / cnt;
          s.cy = round(clamp(s.cy * 0.52 + avgNeighborY * 0.48, s._laneMinY, s._laneMaxY));
        }
      }
    }

    // 2. Barycenter ordering sweeps to minimize inter-ribbon crossings
    const ribbonIds = rawRibbons.map((r) => r.id);
    const ribbonRank = new Map(ribbonIds.map((id, i) => [id, i]));
    const timeSorted = [...sessions].sort((a, b) => a.cx - b.cx);

    for (let pass = 0; pass < 4; pass++) {
      const seq = pass % 2 === 0 ? timeSorted : [...timeSorted].reverse();
      const lastY = new Map();
      for (const s of seq) {
        s.members.sort((a, b) => {
          const ya = lastY.has(a) ? lastY.get(a) : (ribbonRank.get(a) ?? 0) * 10;
          const yb = lastY.has(b) ? lastY.get(b) : (ribbonRank.get(b) ?? 0) * 10;
          return ya - yb;
        });
        const pitch = 5.5;
        const topM = s.cy - ((s.members.length - 1) * pitch) / 2;
        s.members.forEach((m, i) => lastY.set(m, topM + i * pitch));
      }
    }

    // 3. Build session enclosure pills & exact per-ribbon waypoints
    const PITCH = 5.5;
    const waypointsByRibbon = new Map(rawRibbons.map((r) => [r.id, []]));
    for (const s of timeSorted) {
      const mCount = Math.max(1, s.members.length);
      const spanH = (mCount - 1) * PITCH;
      const topM = s.cy - spanH / 2;
      s.y0 = round(topM - 6);
      s.y1 = round(topM + spanH + 6);
      s.h = round(s.y1 - s.y0);
      s._box = [s.x0 - 4, s.y0 - 2, s.x1 + 4, s.y1 + 2];
      s.members.forEach((rid, idx) => {
        const y = round(topM + idx * PITCH);
        const wp = waypointsByRibbon.get(rid);
        if (wp) {
          // Padded session pills may overlap. Trim just this thread to the
          // inner thirds between centres so it never runs backwards in time.
          const previous = wp[wp.length - 1];
          const prevEnter = wp.length >= 2 ? wp[wp.length - 2].x : -Infinity;
          let enter = s.x0;
          if (previous && previous.x > enter) {
            const gap = Math.max(0, (s.cx - previous.session.cx) / 3);
            previous.x = Math.max(prevEnter, Math.min(previous.x, round(previous.session.cx + gap)));
            enter = Math.min(s.x1, Math.max(previous.x, Math.max(s.x0, round(s.cx - gap))));
          }
          const exitX = Math.max(enter, s.x1);
          wp.push({ x: enter, y, session: s });
          wp.push({ x: exitX, y, session: s });
        }
      });
    }

    // 4. Construct smooth, laterally-staggered horizontal-tangent cubic Bézier S-ribbons
    const clippedMeta = [];
    const fullWpsByRibbon = rawRibbons.map((r, idx) => {
      const wp = waypointsByRibbon.get(r.id) || [];
      const fallbackReg = regById.get(r.region) || regions[idx % Math.max(1, regions.length)];
      const fallbackY = fallbackReg
        ? round(fallbackReg.yTop + 26 + ((idx % 4) * (fallbackReg.yBottom - fallbackReg.yTop - 52)) / 3)
        : round(yTop + ((idx + 1) / (rawRibbons.length + 1)) * (yBot - yTop));

      let clippedLeft = false;
      let clippedRight = false;
      const fullWp = [];
      if (readingMode) {
        if (!wp.length) {
          fullWp.push({ x: plotLeft + 24, y: fallbackY });
          fullWp.push({ x: plotRight - 24, y: fallbackY });
        } else {
          for (const p of wp) fullWp.push({ x: p.x, y: p.y });
        }
      } else {
        const xStart = r.tStart !== undefined && scale ? scale.project(r.tStart, r.segment) : wp[0]?.x ?? plotLeft + 24;
        const xEnd = r.tEnd !== undefined && scale ? scale.project(r.tEnd, r.segment) : wp[wp.length - 1]?.x ?? plotRight - 24;
        if (!wp.length) {
          fullWp.push({ x: xStart, y: fallbackY });
          fullWp.push({ x: Math.max(xStart, xEnd), y: fallbackY });
        } else {
          if (isRefitted && r.tStart !== undefined && r.tStart < domMin - 0.5) {
            clippedLeft = true;
            if (plotLeft + 6 < wp[0].x - 4) fullWp.push({ x: plotLeft + 6, y: wp[0].y });
          } else if (xStart < wp[0].x - 10) {
            fullWp.push({ x: xStart, y: wp[0].y });
          }
          for (const p of wp) fullWp.push({ x: p.x, y: p.y });
          if (isRefitted && r.tEnd !== undefined && r.tEnd > domMax + 0.5) {
            clippedRight = true;
            if (plotRight - 6 > wp[wp.length - 1].x + 4) fullWp.push({ x: plotRight - 6, y: wp[wp.length - 1].y });
          } else if (xEnd > wp[wp.length - 1].x + 10) {
            fullWp.push({ x: xEnd, y: wp[wp.length - 1].y });
          }
        }
      }
      // Strict monotonicity guard: guarantees pts[i][0] >= pts[i-1][0] for 100% of ribbons!
      for (let i = 1; i < fullWp.length; i++) {
        if (fullWp[i].x < fullWp[i - 1].x) fullWp[i].x = fullWp[i - 1].x;
      }
      clippedMeta.push({ clippedLeft, clippedRight });
      return fullWp;
    });

    // Stagger parallel vertical ribbon transitions laterally (±4px) so bundled threads weave cleanly without stacking!
    const transitions = [];
    for (let rIdx = 0; rIdx < fullWpsByRibbon.length; rIdx++) {
      const fwp = fullWpsByRibbon[rIdx];
      for (let i = 1; i < fwp.length; i++) {
        const a = fwp[i - 1], b = fwp[i];
        if (Math.abs(a.y - b.y) >= 10) {
          transitions.push({
            rIdx,
            segIdx: i,
            xm: (a.x + b.x) / 2,
            y0: Math.min(a.y, b.y),
            y1: Math.max(a.y, b.y),
            stagger: 0,
          });
        }
      }
    }
    const assigned = new Set();
    for (let ti = 0; ti < transitions.length; ti++) {
      if (assigned.has(ti)) continue;
      const base = transitions[ti];
      const cluster = [base];
      assigned.add(ti);
      for (let tj = ti + 1; tj < transitions.length; tj++) {
        if (assigned.has(tj)) continue;
        const other = transitions[tj];
        if (Math.abs(other.xm - base.xm) <= 10 && Math.min(other.y1, base.y1) > Math.max(other.y0, base.y0) + 8) {
          cluster.push(other);
          assigned.add(tj);
        }
      }
      if (cluster.length > 1) {
        cluster.sort((a, b) => a.rIdx - b.rIdx);
        const step = Math.min(5.4, 24 / cluster.length);
        for (let k = 0; k < cluster.length; k++) {
          cluster[k].stagger = round((k - (cluster.length - 1) / 2) * step);
        }
      }
    }
    const staggerMap = new Map(transitions.map((t) => [`${t.rIdx}:${t.segIdx}`, t.stagger]));

    const ribbons = rawRibbons.map((r, idx) => {
      const fullWp = fullWpsByRibbon[idx];
      let d = `M${round(fullWp[0].x)} ${round(fullWp[0].y)}`;
      const pts = [[fullWp[0].x, fullWp[0].y]];
      for (let i = 1; i < fullWp.length; i++) {
        const a = fullWp[i - 1], b = fullWp[i];
        if (Math.abs(a.y - b.y) < 0.8) {
          d += `L${round(b.x)} ${round(b.y)}`;
          pts.push([round(b.x), round(b.y)]);
        } else {
          const dx = b.x - a.x;
          const stag = staggerMap.get(`${idx}:${i}`) || 0;
          const xMid = (a.x + b.x) / 2 + stag;
          // Widened horizontal ease-in/out handles soften steep vertical plunges into graceful diagonal S-braids
          const easeOffset = dx > 6 ? Math.min(10, dx * 0.22) : 0;
          const loX = Math.min(a.x, b.x), hiX = Math.max(a.x, b.x);
          const c1x = round(clamp(xMid - easeOffset, loX, hiX));
          const c2x = round(clamp(xMid + easeOffset, c1x, hiX));
          d += `C${c1x} ${round(a.y)} ${c2x} ${round(b.y)} ${round(b.x)} ${round(b.y)}`;
          const sampled = sampleCubic([a.x, a.y], [c1x, a.y], [c2x, b.y], [b.x, b.y], 12);
          for (let k = 1; k < sampled.length; k++) pts.push(sampled[k]);
        }
      }

      const startPt = [round(fullWp[0].x), round(fullWp[0].y)];
      const endPt = [round(fullWp[fullWp.length - 1].x), round(fullWp[fullWp.length - 1].y)];
      const lblW = measureText(r.label, 7.6, { bold: true });
      const startTagX = startPt[0] - lblW - 8 >= plotLeft ? startPt[0] - 6 : startPt[0] + 6;
      const startAlign = startTagX < startPt[0] ? "end" : "start";
      const endTagX = endPt[0] + lblW + 8 <= plotRight ? endPt[0] + 6 : endPt[0] - 6;
      const endAlign = endTagX > endPt[0] ? "start" : "end";
      return {
        ...r,
        _idx: idx,
        _clippedLeft: clippedMeta[idx]?.clippedLeft || false,
        _clippedRight: clippedMeta[idx]?.clippedRight || false,
        d,
        pts,
        startPt,
        endPt,
        startTag: { x: startTagX, y: startPt[1] - 4, align: startAlign, w: lblW },
        endTag: { x: endTagX, y: endPt[1] - 4, align: endAlign, w: lblW },
      };
    });

    // Snap session-linked events right onto their session enclosure center
    const sessionByEvent = new Map();
    for (const s of sessions) {
      if (s.eventId) sessionByEvent.set(s.eventId, s);
    }
    for (const ev of events) {
      const s = sessionByEvent.get(ev.id);
      if (s) {
        ev.at = [s.cx, s.cy];
        ev._session = s;
      }
    }

    return { ribbons, sessions };
  }

  // ── Highway Bus Router for `cycle` Archetype ──
  function cycleChannel(link, dx) {
    if (["top", "bottom", "inline"].includes(link.channel)) return link.channel;
    const jump = LINK_TEMPORAL.has(link.kind) && link.kind !== "world-hop";
    if (jump && dx < -12) return "top";
    if (LINK_TEMPORAL.has(link.kind) && Math.abs(dx) > 150) return "bottom";
    return "inline";
  }

  // A cycle can be entirely local. Reserve the outer channels only for
  // links that will run there on the current projection.
  function cycleChannels(geo, events, scale, filter) {
    const xs = new Map(events.map(e => [e.id,
      e.t !== undefined && scale ? scale.project(e.t, e.segment) : round(e.at?.[0] ?? 200)]));
    const used = new Set();
    for (const link of geo.links || []) {
      if (!xs.has(link.from) || !xs.has(link.to) || !linkPassesFilter(link, filter)) continue;
      used.add(cycleChannel(link, xs.get(link.to) - xs.get(link.from)));
    }
    return {
      top: used.has("top") ? [74, 74 + (geo.cycle?.topChannelHeight ?? 102)] : null,
      bottom: used.has("bottom") ? [922 - (geo.cycle?.bottomChannelHeight ?? 104), 922] : null,
      period: geo.cycle?.period ?? null,
      closedLoop: !!geo.cycle?.closedLoop,
    };
  }

  function routeCycleHighways(links, topBounds, botBounds) {
    const topLinks = [];
    const botLinks = [];
    const inlineLinks = [];

    for (const l of links) {
      const channel = cycleChannel(l, l.toEv.at[0] - l.fromEv.at[0]);
      if (channel === "top") topLinks.push(l);
      else if (channel === "bottom") botLinks.push(l);
      else inlineLinks.push(l);
    }

    // Track per-node riser offsets so shared endpoints don't overlap vertically
    const riserCountTop = new Map();
    const riserCountBot = new Map();
    const nextRiserDx = (map, id) => {
      const k = map.get(id) || 0;
      map.set(id, k + 1);
      if (k === 0) return 0;
      const step = Math.ceil(k / 2) * 6;
      return k % 2 === 1 ? step : -step;
    };

    function packChannel(list, yInner, yOuter, riserMap, isTop) {
      if (!list.length) return;
      // Sort shortest horizontal span first (innermost lanes closest to tracks!)
      const sorted = [...list].sort(
        (a, b) =>
          Math.abs(a.toEv.at[0] - a.fromEv.at[0]) - Math.abs(b.toEv.at[0] - b.fromEv.at[0]) ||
          Math.min(a.fromEv.at[0], a.toEv.at[0]) - Math.min(b.fromEv.at[0], b.toEv.at[0]),
      );
      const lanes = [];
      for (const l of sorted) {
        const a = Math.min(l.fromEv.at[0], l.toEv.at[0]) - 12;
        const b = Math.max(l.fromEv.at[0], l.toEv.at[0]) + 12;
        let lane = lanes.findIndex((ivList) => ivList.every(([u, v]) => b <= u || a >= v));
        if (lane < 0) {
          lane = lanes.length;
          lanes.push([[a, b]]);
        } else {
          lanes[lane].push([a, b]);
        }
        l._busLane = lane;
      }
      const nLanes = lanes.length;
      const availH = Math.abs(yOuter - yInner);
      const pitch = Math.min(20, availH / Math.max(1, nLanes));
      for (const l of sorted) {
        const yBus = round(isTop ? yInner - (l._busLane + 0.5) * pitch : yInner + (l._busLane + 0.5) * pitch);
        const sx = round(l.fromEv.at[0] + nextRiserDx(riserMap, l.fromEv.id));
        const tx = round(l.toEv.at[0] + nextRiserDx(riserMap, l.toEv.id));
        const sy = round(l.fromEv.at[1] + (isTop ? -7 : 7));
        const ty = round(l.toEv.at[1] + (isTop ? -7 : 7));
        const built = buildRoundedPolyline(
          [
            [sx, sy],
            [sx, yBus],
            [tx, yBus],
            [tx, ty],
          ],
          10,
        );
        Object.assign(l, built, { _highway: isTop ? "top" : "bottom", _yBus: yBus });
      }
    }

    if (topLinks.length) packChannel(topLinks, topBounds[1], topBounds[0], riserCountTop, true);
    if (botLinks.length) packChannel(botLinks, botBounds[0], botBounds[1], riserCountBot, false);
    return { topLinks, botLinks, inlineLinks };
  }

  // ── Standard Curved Link Builder (for inline causal/temporal arcs) ──
  function computeInlineLinkGeom(fromEv, toEv, link) {
    const p0 = fromEv.at, p1 = toEv.at;
    if (link.via && link.via.length) {
      const pts = [p0, ...link.via, p1];
      if (pts.length === 3) {
        const d = `M${round(pts[0][0])} ${round(pts[0][1])}Q${round(pts[1][0])} ${round(pts[1][1])} ${round(pts[2][0])} ${round(pts[2][1])}`;
        const mid = [
          round(0.25 * pts[0][0] + 0.5 * pts[1][0] + 0.25 * pts[2][0]),
          round(0.25 * pts[0][1] + 0.5 * pts[1][1] + 0.25 * pts[2][1]),
        ];
        return { d, pts: sampleQuad(pts[0], pts[1], pts[2]), mid, end: p1, angle: Math.atan2(p1[1] - pts[1][1], p1[0] - pts[1][0]) };
      }
      return buildRoundedPolyline(pts, 8);
    }
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const dist = Math.hypot(dx, dy) || 1;
    let curve = link.curve;
    if (curve === undefined) {
      if (link.kind === "time-jump" || link.kind === "time-loop" || link.kind === "bootstrap" || link.kind === "retrograde") {
        curve = dx < 0 ? Math.min(82, Math.max(32, dist * 0.2)) : -Math.min(68, Math.max(24, dist * 0.16));
      } else if (link.kind === "world-hop") {
        curve = Math.min(36, Math.max(14, dist * 0.12));
      } else {
        curve = Math.abs(dy) < 12 ? -Math.min(36, Math.max(16, dist * 0.12)) : Math.min(24, dist * 0.08);
      }
    }
    const nx = -dy / dist, ny = dx / dist;
    const cp = [round((p0[0] + p1[0]) / 2 + nx * curve), round((p0[1] + p1[1]) / 2 + ny * curve)];
    const d = `M${round(p0[0])} ${round(p0[1])}Q${cp[0]} ${cp[1]} ${round(p1[0])} ${round(p1[1])}`;
    const mid = [
      round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
      round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
    ];
    return { d, pts: sampleQuad(p0, cp, p1), mid, end: p1, angle: Math.atan2(p1[1] - cp[1], p1[0] - cp[0]) };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ── DYNAMIC VISUAL-FORMS ENGINE (All 5 Archetypes + Universal Reading + 60fps Playhead) ──
  // ═══════════════════════════════════════════════════════════════════════════

  const LINK_CAUSAL = new Set(["causal", "foreshadow", "divergence", "convergence"]);
  const LINK_TEMPORAL = new Set(["time-jump", "time-loop", "bootstrap", "world-hop", "retrograde", "hibernation"]);
  const OUTLIER_ROLES = new Set(["recap", "prologue", "flashback", "caesure-trip", "appendix", "epilogue"]);

  function foldStr(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function slugStr(s) {
    return foldStr(s)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function conciseDate(ev) {
    if (!ev) return "";
    if (ev.axisLabel) return String(ev.axisLabel).trim();
    if (ev.clockValue !== undefined && ev.clockValue !== null && ev.clockValue !== "") return String(ev.clockValue).trim();
    const raw = String(ev.date || "").trim();
    if (!raw) return String(ev.name || "").trim();
    const parts = raw.split(/\s*·\s*/);
    if (parts.length > 1 && raw.length > 18) return parts[0].trim();
    return raw;
  }

  function niceStep(rawStep) {
    if (!Number.isFinite(rawStep) || rawStep <= 0) return 1;
    const pow = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const frac = rawStep / pow;
    const nice = frac <= 1.2 ? 1 : frac <= 2.5 ? 2 : frac <= 5.5 ? 5 : 10;
    return nice * pow;
  }

  function archetypeKey(geo) {
    const arch = geo?.archetype || "chronicle";
    if (arch === "warp") return geo.warp?.mode === "narrative" ? "warp:narrative" : "warp:dilation";
    return arch;
  }

  function canonicalDefaultProjection(geo) {
    const ak = archetypeKey(geo);
    if (ak === "warp:narrative") return "curve-2d";
    if (ak === "warp:dilation") return "dual";
    if (ak === "clock") return "clock-strip";
    if (ak === "cycle") return "calendar-worlds";
    return "story";
  }

  function allowedProjectionsFor(geo) {
    const ak = archetypeKey(geo);
    // A painted course has one order only.
    if (isPlaced(geo)) return [canonicalDefaultProjection(geo)];
    let base;
    if (ak === "warp:narrative") base = ["curve-2d", "story", "reading"];
    else if (ak === "warp:dilation") base = ["dual", "clock-a", "clock-b", "reading"];
    else if (ak === "clock") base = ["clock-strip", "clock-dial", "unrolled", "reading"];
    else if (ak === "cycle") base = geo.standard >= 3 ? ["calendar-worlds", "causal-loop", "reading", "reading-2d", "theaters", "volumes", "characters"] : ["calendar-worlds", "causal-loop", "reading"];
    else base = geo.standard >= 3 ? ["story", "calendar-worlds", "reading", "reading-2d", "theaters", "volumes", "characters"] : ["story", "reading"];
    const extra = Array.isArray(geo.dynamic?.projections) ? geo.dynamic.projections : [];
    return [...new Set([...base, ...extra])];
  }

  function normalizeProjectionId(geo, rawProj) {
    const def = canonicalDefaultProjection(geo);
    if (!rawProj || rawProj === "default" || rawProj === "archetype") return def;
    const p = String(rawProj).trim().toLowerCase();
    const ak = archetypeKey(geo);
    if (p === "reading-order") return "reading";
    if (p === "story-order") return "story";
    if (p === "unrolled-chronology" || (p === "linear" && ak === "clock")) return "unrolled";
    if (p === "subjective" && ak === "warp:dilation") return "clock-a";
    if (p === "world" && ak === "warp:dilation") return "clock-b";
    if (p === "dial" && ak === "clock") return "clock-dial";
    if (p === "strip" && ak === "clock") return "clock-strip";
    if ((p === "causal" || p === "chronological") && ak === "cycle") return "causal-loop";
    if (p === "calendar" && ak === "cycle") return "calendar-worlds";
    if (p === "2d" && ak === "warp:narrative") return "curve-2d";
    const allowed = allowedProjectionsFor(geo);
    return allowed.includes(p) ? p : def;
  }

  function shortAxisTitle(label, fallback) {
    const s = String(label || "").trim();
    if (!s) return fallback;
    const first = s.split(/[·(—–]/)[0].trim();
    if (first.length <= 24) return first;
    const words = first.split(/\s+/);
    let out = words[0];
    for (let i = 1; i < words.length; i++) {
      if ((out + " " + words[i]).length > 24) break;
      out += " " + words[i];
    }
    return out;
  }

  function projectionDescriptor(geo, id) {
    const ak = archetypeKey(geo);
    const custom = geo.dynamic?.projectionLabels?.[id];
    if (custom) return { id, label: custom, shortLabel: custom };
    if (id === "curve-2d") return { id, label: "2D Curve", shortLabel: "2D Curve" };
    if (id === "story") return { id, label: ak === "warp:narrative" ? "Story Order" : "Story Time", shortLabel: "Story" };
    if (id === "reading") return { id, label: "Reading Order", shortLabel: "Reading" };
    if (id === "reading-2d") return { id, label: "Story × Reading", shortLabel: "Story × Reading" };
    if (id === "theaters") return { id, label: "By Theater", shortLabel: "Theater" };
    if (id === "volumes") return { id, label: "By Volume", shortLabel: "Volumes" };
    if (id === "characters") return { id, label: "By Character", shortLabel: "Characters" };
    if (id === "dual") return { id, label: "Dual Clocks", shortLabel: "Dual" };
    if (id === "clock-a") {
      const aLbl = geo.warp?.axisA?.shortLabel || shortAxisTitle(geo.warp?.axisA?.label, "Clock A");
      return { id, label: aLbl, shortLabel: aLbl };
    }
    if (id === "clock-b") {
      const bLbl = geo.warp?.axisB?.shortLabel || shortAxisTitle(geo.warp?.axisB?.label, "Clock B");
      return { id, label: bLbl, shortLabel: bLbl };
    }
    if (id === "clock-strip") return { id, label: "Clock Strip", shortLabel: "Strip" };
    if (id === "clock-dial") return { id, label: "Clock Dial", shortLabel: "Dial" };
    if (id === "unrolled") return { id, label: "Unrolled", shortLabel: "Unrolled" };
    if (id === "calendar-worlds") return { id, label: "Calendar / Worlds", shortLabel: "Calendar" };
    if (id === "causal-loop") return { id, label: "Causal Loop", shortLabel: "Causal" };
    return { id, label: id, shortLabel: id };
  }

  function collectGeoBooks(geo) {
    const counts = new Map();
    const order = [];
    for (const ev of geo?.events || []) {
      for (const b of ev.books || []) {
        if (!counts.has(b)) order.push(b);
        counts.set(b, (counts.get(b) || 0) + 1);
      }
    }
    return { counts, order };
  }

  function getOverviewBooks(geo, context = null) {
    const out = new Set();
    if (context?.books) {
      for (const b of context.books) {
        if (b && b.unit === "overview" && b.title) out.add(b.title);
      }
    }
    const evs = geo?.events || [];
    const { counts } = collectGeoBooks(geo);
    if (counts.size >= 2 && evs.length >= 4) {
      for (const [title, cnt] of counts) {
        if (cnt >= evs.length - 1 || /\bfull (?:day|poem|novel|book|timeline|work)\b/i.test(title)) {
          out.add(title);
        }
      }
    }
    return out;
  }

  function linkPassesFilter(link, linkFilter) {
    if (!linkFilter || linkFilter === "all") return true;
    if (linkFilter === "none") return false;
    if (linkFilter === "causal") return LINK_CAUSAL.has(link.kind) && !link._syntheticReadingJump;
    if (linkFilter === "temporal") return LINK_TEMPORAL.has(link.kind) || !!link._syntheticReadingJump;
    return true;
  }

  function toStringArray(v) {
    if (!v) return [];
    if (v instanceof Set) return [...v].filter((s) => typeof s === "string" && s.trim());
    if (Array.isArray(v)) return v.filter((s) => typeof s === "string" && s.trim());
    if (typeof v === "string" && v.trim()) return [v.trim()];
    return [];
  }

  function normalizeDynamicView(geo, rawView = null, context = null) {
    const defProj = canonicalDefaultProjection(geo);
    let merged = rawView && typeof rawView === "object" ? { ...rawView } : {};
    const presetId = merged.presetId || merged.activePreset || null;
    if (presetId && geo?.dynamic?.presets?.length) {
      const preset = geo.dynamic.presets.find((p) => p.id === presetId);
      if (preset) {
        const fromPreset = {
          projection: preset.projection,
          activeBooks: preset.books,
          domain: preset.domain,
          fitAxes: preset.fitAxes,
          trackIds: preset.trackIds || preset.tracks,
          activeEras: preset.eras,
          actor: preset.actor,
          phaseId: preset.phaseId ?? preset.phaseWindow,
          loopId: preset.loopId,
          linkFilter: preset.linkFilter,
          variantDate: preset.variantDate,
          readingLaneBy: preset.readingLaneBy,
          showHarmonicGrid: preset.showHarmonicGrid,
        };
        for (const [k, v] of Object.entries(fromPreset)) {
          if (v !== undefined && merged[k] === undefined) merged[k] = v;
        }
      }
    }

    const projection = normalizeProjectionId(geo, merged.projection);

    // Books (with overview bypass & full-set normalization)
    const overviewBooks = getOverviewBooks(geo, context);
    const { order: geoBookOrder } = collectGeoBooks(geo);
    const nonOverviewGeoBooks = geoBookOrder.filter((b) => !overviewBooks.has(b));
    let rawBooks = toStringArray(merged.activeBooks ?? merged.books);
    if (rawBooks.length) {
      const filteredBooks = rawBooks.filter((b) => !overviewBooks.has(b));
      if (!filteredBooks.length) {
        rawBooks = [];
      } else {
        rawBooks = [...new Set(filteredBooks)].sort();
        if (nonOverviewGeoBooks.length > 0 && rawBooks.length >= nonOverviewGeoBooks.length && nonOverviewGeoBooks.every((b) => rawBooks.includes(b))) {
          rawBooks = [];
        }
      }
    }

    // Domain
    let domain = null;
    if (Array.isArray(merged.domain) && merged.domain.length === 2 && Number.isFinite(merged.domain[0]) && Number.isFinite(merged.domain[1]) && merged.domain[1] - merged.domain[0] >= 1e-3) {
      domain = [merged.domain[0], merged.domain[1]];
    }

    // Actors
    const actorRawList = toStringArray(merged.actor ?? merged.activeActors);
    const actor = actorRawList.length === 1 ? actorRawList[0] : actorRawList.length > 1 ? actorRawList.join(",") : null;
    const actorList = [...new Set(actorRawList)].sort();
    const actorEventIds = [...new Set(toStringArray(merged.actorEventIds))].sort();
    const actorEventNames = [...new Set(toStringArray(merged.actorEventNames))].sort();
    const actorContext = merged.actorContext === "neighbors" ? "neighbors" : "direct";

    // Tracks / Regions / Threads
    const allTracks = [...(geo?.tracks || []), ...(geo?.regions || [])];
    const trackCandidates = [
      ...toStringArray(merged.trackIds),
      ...toStringArray(merged.activeTracks),
      ...toStringArray(merged.thread),
    ];
    let trackIds = null;
    if (trackCandidates.length) {
      const resolved = new Set();
      for (const tc of trackCandidates) {
        const f = foldStr(tc);
        let matched = false;
        for (const tr of allTracks) {
          if (tr.id === tc || foldStr(tr.id) === f || foldStr(tr.kind) === f || foldStr(tr.label) === f) {
            resolved.add(tr.id);
            matched = true;
          }
        }
        if (!matched) resolved.add(tc);
      }
      if (resolved.size > 0 && resolved.size < Math.max(1, allTracks.length)) {
        trackIds = [...resolved].sort();
      } else if (resolved.size > 0 && allTracks.length === 0) {
        trackIds = [...resolved].sort();
      }
    }

    // Eras / Segments
    const eraRaw = toStringArray(merged.activeEras ?? merged.eras);
    const activeEras = eraRaw.length ? [...new Set(eraRaw)].sort() : null;

    // Phase window (clock)
    let phaseId = null;
    let phaseWindowObj = null;
    const rawPhase = merged.phaseId !== undefined && merged.phaseId !== null ? merged.phaseId : merged.phaseWindow;
    if (rawPhase !== undefined && rawPhase !== null && rawPhase !== "" && rawPhase !== "all") {
      if (typeof rawPhase === "object" && Number.isFinite(rawPhase.t0) && Number.isFinite(rawPhase.t1) && rawPhase.t1 > rawPhase.t0) {
        phaseWindowObj = { t0: rawPhase.t0, t1: rawPhase.t1, label: rawPhase.label || "Window" };
        phaseId = `win:${round(rawPhase.t0)}..${round(rawPhase.t1)}`;
      } else {
        phaseId = String(rawPhase).trim();
      }
    }

    // Loop ID (cycle)
    const loopId = typeof merged.loopId === "string" && merged.loopId.trim() ? merged.loopId.trim() : null;

    // Link filter
    const lf = String(merged.linkFilter || "all").toLowerCase();
    const linkFilter = lf === "causal" || lf === "temporal" || lf === "none" ? lf : "all";

    // Variant date (tAlt toggle)
    const variantDate = Boolean(merged.variantDate);

    // Causal trace spotlight
    const traceEventId =
      typeof (merged.traceEventId ?? merged.causalRootId) === "string" && String(merged.traceEventId ?? merged.causalRootId).trim()
        ? String(merged.traceEventId ?? merged.causalRootId).trim()
        : null;

    // Cycle harmonic grid & warp:narrative reading lane grouping
    const showHarmonicGrid = Boolean(merged.showHarmonicGrid);
    const readingLaneBy = merged.readingLaneBy === "track" ? "track" : "story-era";

    // fitAxes defaulting
    const hasNarrowFilter = Boolean(
      rawBooks.length > 0 ||
        domain ||
        phaseId !== null ||
        loopId ||
        (trackIds && trackIds.length > 0) ||
        (activeEras && activeEras.length > 0) ||
        ((actorList.length > 0 || actorEventIds.length > 0 || actorEventNames.length > 0) && !traceEventId),
    );
    let fitAxes;
    if (merged.fitAxes !== undefined) fitAxes = Boolean(merged.fitAxes);
    else if (merged.bookFilterMode === "dim") fitAxes = false;
    else if (merged.bookFilterMode === "refit") fitAxes = true;
    else fitAxes = hasNarrowFilter;

    const includeContext = merged.includeContext !== undefined ? Boolean(merged.includeContext) : !fitAxes;
    const bookOrder = Array.isArray(merged.bookOrder) && merged.bookOrder.length ? [...merged.bookOrder] : null;

    return {
      projection,
      defaultProjection: defProj,
      activeBooks: rawBooks,
      fitAxes,
      includeContext,
      domain,
      actor,
      actorList,
      actorEventIds,
      actorEventNames,
      actorContext,
      trackIds,
      activeEras,
      phaseId,
      phaseWindowObj,
      loopId,
      linkFilter,
      variantDate,
      traceEventId,
      showHarmonicGrid,
      readingLaneBy,
      bookOrder,
      presetId: presetId || null,
    };
  }

  function dynamicViewKey(geoOrDv, maybeDv) {
    // Support both dynamicViewKey(geo, dv) and single-arg dynamicViewKey(dv)
    const isSingleArg = maybeDv === undefined && geoOrDv && typeof geoOrDv === "object" && !geoOrDv.events && !geoOrDv.archetype;
    const geo = isSingleArg ? null : geoOrDv;
    const dv = isSingleArg ? geoOrDv : maybeDv;
    if (!dv || typeof dv !== "object") return "";
    const n = normalizeDynamicView(geo, dv);
    const isDefault =
      n.projection === n.defaultProjection &&
      n.activeBooks.length === 0 &&
      !n.domain &&
      n.actorList.length === 0 &&
      n.actorEventIds.length === 0 &&
      n.actorEventNames.length === 0 &&
      !n.trackIds &&
      !n.activeEras &&
      n.phaseId === null &&
      !n.loopId &&
      n.linkFilter === "all" &&
      !n.variantDate &&
      !n.traceEventId &&
      !n.showHarmonicGrid;
    if (isDefault) return "";
    // Strictly EXCLUDE `playhead` so 60fps scrubbing never invalidates base-plate geometry!
    return [
      n.projection,
      n.fitAxes ? 1 : 0,
      n.includeContext ? 1 : 0,
      n.linkFilter,
      n.variantDate ? 1 : 0,
      n.activeBooks.join("\x1f"),
      n.domain ? `${round(n.domain[0])}..${round(n.domain[1])}` : "",
      n.actorList.join("\x1f"),
      n.actorEventIds.length ? `id:${n.actorEventIds.length}:${n.actorEventIds[0]}:${n.actorEventIds[n.actorEventIds.length - 1]}` : "",
      n.actorEventNames.length ? `nm:${n.actorEventNames.length}:${n.actorEventNames[0]}:${n.actorEventNames[n.actorEventNames.length - 1]}` : "",
      n.actorContext === "neighbors" ? "nb" : "",
      n.trackIds ? n.trackIds.join(",") : "",
      n.activeEras ? n.activeEras.join(",") : "",
      n.phaseId || "",
      n.loopId || "",
      n.traceEventId || "",
      n.showHarmonicGrid ? "hg" : "",
      n.readingLaneBy === "track" ? "tr" : "",
    ].join("|");
  }

  // ── Cycle Loop Detector (Curated cycle.loops + Tarjan SCC + Non-Linear Chains) ──
  function detectCausalLoops(geo) {
    const events = geo?.events || [];
    const links = geo?.links || [];
    const evById = new Map(events.map((e) => [e.id, e]));
    const loops = [];
    const byId = new Map();
    const seenSignatures = new Set();

    const sigOf = (ids) => [...new Set(ids)].sort().join(",");
    const addLoop = (entry) => {
      const validIds = [...new Set((entry.eventIds || []).filter((id) => evById.has(id)))];
      if (validIds.length < 2 && !entry.allowSelf) return;
      const sig = sigOf(validIds);
      if (seenSignatures.has(sig) && !entry.curated) return;
      // On a painted line the author names the loops, and part of one is not another.
      if (!entry.curated && isPlaced(geo) && (geo.cycle?.loops || []).some((l) => validIds.every((id) => l.eventIds?.includes(id)))) return;
      seenSignatures.add(sig);
      const item = {
        id: entry.id,
        label: entry.label,
        kind: entry.kind || "time-loop",
        closed: !!entry.closed,
        eventIds: validIds,
        linkIds: entry.linkIds || [],
        note: entry.note || "",
      };
      loops.push(item);
      byId.set(item.id, item);
    };

    // 1. Curated geo.cycle.loops
    for (const cl of geo?.cycle?.loops || []) {
      addLoop({ ...cl, curated: true, allowSelf: true });
    }

    // 2. Event loopGroups tags
    const byGroup = new Map();
    for (const ev of events) {
      for (const lg of ev.loopGroups || []) {
        if (!byGroup.has(lg)) byGroup.set(lg, []);
        byGroup.get(lg).push(ev.id);
      }
    }
    for (const [lg, ids] of byGroup) {
      if (!byId.has(lg)) {
        const pretty = lg.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
        addLoop({ id: lg, label: pretty, kind: "time-loop", closed: false, eventIds: ids });
      }
    }

    // 3. Tarjan SCC on directed links
    const adj = new Map(events.map((e) => [e.id, []]));
    for (const l of links) {
      if (adj.has(l.from) && evById.has(l.to)) adj.get(l.from).push(l.to);
    }
    let idxCounter = 0;
    const indexMap = new Map();
    const lowlink = new Map();
    const onStack = new Set();
    const stack = [];
    const sccs = [];

    function strongConnect(v) {
      indexMap.set(v, idxCounter);
      lowlink.set(v, idxCounter);
      idxCounter++;
      stack.push(v);
      onStack.add(v);
      for (const w of adj.get(v) || []) {
        if (!indexMap.has(w)) {
          strongConnect(w);
          lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
        } else if (onStack.has(w)) {
          lowlink.set(v, Math.min(lowlink.get(v), indexMap.get(w)));
        }
      }
      if (lowlink.get(v) === indexMap.get(v)) {
        const comp = [];
        while (true) {
          const w = stack.pop();
          onStack.delete(w);
          comp.push(w);
          if (w === v) break;
        }
        if (comp.length > 1) sccs.push(comp);
      }
    }
    for (const ev of events) {
      if (!indexMap.has(ev.id)) strongConnect(ev.id);
    }
    sccs.forEach((comp, i) => {
      const sorted = comp.map((id) => evById.get(id)).filter(Boolean).sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
      const head = sorted[0]?.name || `Loop ${i + 1}`;
      addLoop({
        id: `scc-${i + 1}`,
        label: `${head} Cycle`,
        kind: "bootstrap",
        closed: true,
        eventIds: sorted.map((e) => e.id),
      });
    });

    // 4. Auto-detected non-linear chains (bootstrap / time-loop / retrograde / backward time-jump)
    const nlEdges = links.filter((l) => {
      const a = evById.get(l.from), b = evById.get(l.to);
      if (!a || !b) return false;
      return (
        l.kind === "bootstrap" ||
        l.kind === "time-loop" ||
        l.kind === "retrograde" ||
        (l.kind === "time-jump" && (b.t ?? 0) < (a.t ?? 0) - 1)
      );
    });
    const undir = new Map();
    const addUndir = (u, v) => {
      if (!undir.has(u)) undir.set(u, new Set());
      if (!undir.has(v)) undir.set(v, new Set());
      undir.get(u).add(v);
      undir.get(v).add(u);
    };
    for (const l of nlEdges) addUndir(l.from, l.to);
    const visited = new Set();
    let autoIdx = 1;
    for (const startId of undir.keys()) {
      if (visited.has(startId)) continue;
      const comp = [];
      const q = [startId];
      visited.add(startId);
      while (q.length) {
        const cur = q.shift();
        comp.push(cur);
        for (const nxt of undir.get(cur) || []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            q.push(nxt);
          }
        }
      }
      // Pull direct 1-hop causal/world-hop neighbors that bridge inside this loop
      const compSet = new Set(comp);
      for (const l of links) {
        if ((l.kind === "causal" || l.kind === "world-hop") && compSet.has(l.from) && !compSet.has(l.to) && comp.length < 10) {
          comp.push(l.to);
          compSet.add(l.to);
        }
      }
      const evs = comp.map((id) => evById.get(id)).filter(Boolean).sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
      if (evs.length >= 2) {
        const mainEv = evs.find((e) => e.major) || evs[0];
        addLoop({
          id: `loop-${autoIdx++}`,
          label: `${mainEv.name} Loop`,
          kind: "time-loop",
          closed: false,
          eventIds: evs.map((e) => e.id),
        });
      }
    }

    return { loops, byId };
  }

  // ── Unified Control Descriptor (`describeControls(geo)`) ──
  function describeControls(geo, context = null) {
    const ak = archetypeKey(geo);
    const defaultProjection = geo?.dynamic?.defaultProjection
      ? normalizeProjectionId(geo, geo.dynamic.defaultProjection)
      : canonicalDefaultProjection(geo);
    const rawProjs = geo?.dynamic?.projections?.length ? geo.dynamic.projections : allowedProjectionsFor(geo);
    const seenP = new Set();
    const projections = [];
    for (const p of rawProjs) {
      const id = normalizeProjectionId(geo, typeof p === "string" ? p : p?.id);
      if (seenP.has(id)) continue;
      seenP.add(id);
      const desc = projectionDescriptor(geo, id);
      if (typeof p === "object" && p?.label) desc.label = p.label;
      projections.push(desc);
    }
    if (!seenP.has(defaultProjection)) projections.unshift(projectionDescriptor(geo, defaultProjection));
    if (!seenP.has("reading") && !seenP.has("reading-2d") && !isPlaced(geo)) projections.push(projectionDescriptor(geo, "reading"));

    // Actors (from geo.dynamic.actors + braid ribbons + event/span actors[])
    const actorMap = new Map();
    const pushActor = (id, label, extra = {}) => {
      const k = foldStr(id || label);
      if (!k || actorMap.has(k)) return;
      actorMap.set(k, { id: id || slugStr(label), label: label || id, ...extra });
    };
    for (const a of geo?.dynamic?.actors || []) {
      pushActor(a.id, a.label, { ...(a.color ? { color: a.color } : {}), ...(a.trackId ? { trackId: a.trackId } : {}) });
    }
    for (const rb of geo?.ribbons || []) {
      pushActor(rb.id, rb.label, rb.color ? { color: rb.color } : {});
    }
    for (const ev of geo?.events || []) {
      for (const a of ev.actors || []) pushActor(slugStr(a), a);
    }
    for (const sp of geo?.spans || []) {
      for (const a of sp.actors || []) pushActor(slugStr(a), a);
    }
    const actors = [...actorMap.values()];

    // Phases (clock archetype)
    const phases = [];
    if (ak === "clock" && geo?.clock) {
      const evs = geo.events || [];
      if (geo.clock.prologue) {
        const hasProEv = evs.some((e) => e.prologue || e.era === "prologue" || (e.t !== undefined && e.t < (geo.clock.t0 ?? 0)));
        if (hasProEv) {
          phases.push({
            id: "prologue",
            label: geo.clock.prologue.label || "Prologue",
            t0: geo.clock.prologue.t0 ?? -100,
            t1: geo.clock.prologue.t1 ?? 0,
            isPrologue: true,
          });
        }
      }
      (geo.clock.phases || []).forEach((ph, i) => {
        phases.push({
          id: ph.id || slugStr(ph.label) || `phase-${i}`,
          label: ph.label,
          t0: ph.t0,
          t1: ph.t1,
          tone: ph.tone || null,
          index: i,
        });
      });
    }

    // Loops (cycle archetype)
    const loops = ak === "cycle" ? detectCausalLoops(geo).loops : [];

    // Variant dates (disputed chronology tAlt)
    const hasVariantDates = (geo?.events || []).some((e) => e.tAlt !== undefined);

    // Presets (authored or clean zero-authoring fallbacks)
    let presets = Array.isArray(geo?.dynamic?.presets) ? geo.dynamic.presets.map((p) => ({ ...p })) : [];
    if (!presets.length) {
      if (ak === "clock" && phases.length) {
        presets = phases.slice(0, 4).map((ph) => ({
          id: `zoom-${ph.id}`,
          label: ph.label,
          projection: "clock-strip",
          phaseId: ph.id,
          fitAxes: true,
        }));
      } else if (ak === "cycle" && loops.length) {
        presets = loops.slice(0, 3).map((lp) => ({
          id: `loop-${lp.id}`,
          label: lp.label,
          projection: "calendar-worlds",
          loopId: lp.id,
          fitAxes: true,
        }));
      }
    }

    // Playhead stops (lightweight chronological/reading summary)
    const rawEvs = [...(geo?.events || [])];
    if (ak === "warp:narrative") rawEvs.sort((a, b) => (a.order ?? a.t ?? 0) - (b.order ?? b.t ?? 0));
    else rawEvs.sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
    const nEv = rawEvs.length;
    const playheadStops = rawEvs.map((ev, i) => ({
      norm: nEv > 1 ? round(i / (nEv - 1)) : 0,
      id: ev.id,
      label: ev.name,
      sub: conciseDate(ev),
      t: ev.t,
    }));

    const playheadLabel =
      geo?.dynamic?.playheadLabel ||
      (ak === "clock" ? "Clock" : ak === "cycle" ? "Cycle" : ak === "warp:narrative" ? "Reading" : "Time");

    const tracks = ((geo?.archetype === "braid" && geo?.regions?.length ? geo.regions : geo?.tracks) || []).map((t) => ({
      id: t.id,
      label: t.label,
      ...(t.tint ? { tint: t.tint } : {}),
    }));
    const eras = (geo?.eras || []).map((e, i) => ({
      id: e.id || e.segment || `era-${i}`,
      label: e.label,
      ...(e.dates ? { dates: e.dates } : {}),
    }));

    return {
      defaultProjection,
      projections,
      hasActors: actors.length > 0,
      actors,
      hasPhases: phases.length > 0,
      phases,
      hasLoops: loops.length > 0,
      loops,
      hasVariantDates,
      presets,
      playheadStops,
      playheadLabel,
      tracks,
      eras,
    };
  }

  // ── Dynamic Scale Tightener (Segment Pruning + Intra-Segment Outlier Gap Compression + // Break Synthesis) ──
  function tightenScale(rawScaleSpec, activeItems, opts = {}) {
    if (!rawScaleSpec || !Array.isArray(rawScaleSpec.segments) || !rawScaleSpec.segments.length) return null;
    const start = opts.start ?? 160;
    const end = opts.end ?? 1368;
    const invert = !!opts.invert;
    const domain = opts.domain || null;
    const allowOutlierSplit = opts.allowOutlierSplit !== false && !domain;
    const rawSegs = rawScaleSpec.segments;

    if (domain) {
      const [dMin, dMax] = domain;
      const kept = [];
      const keptOrigIdx = [];
      for (let i = 0; i < rawSegs.length; i++) {
        const g = rawSegs[i];
        const lo = Math.min(g.t0, g.t1), hi = Math.max(g.t0, g.t1);
        if (hi > dMin + 1e-6 && lo < dMax - 1e-6) {
          const c0 = Math.max(lo, dMin);
          const c1 = Math.min(hi, dMax);
          if (c1 - c0 < 1e-4) continue;
          const frac = (c1 - c0) / Math.max(1e-6, hi - lo);
          kept.push({
            ...g,
            _origIdx: i,
            _origId: g.id,
            t0: c0,
            t1: c1,
            weight: Math.max(0.4, (g.weight > 0 ? g.weight : 1) * Math.max(0.15, frac)),
            breakAfter: false,
          });
          keptOrigIdx.push(i);
        }
      }
      if (!kept.length) {
        kept.push({ id: "zoom-domain", t0: dMin, t1: dMax, weight: 1, mode: "linear", breakAfter: false, _origIdx: 0 });
        keptOrigIdx.push(0);
      }
      for (let m = 0; m < kept.length - 1; m++) {
        const elided = keptOrigIdx[m + 1] > keptOrigIdx[m] + 1;
        const origBr = Boolean(rawSegs[keptOrigIdx[m]]?.breakAfter);
        kept[m].breakAfter = elided || origBr;
        if (elided) kept[m]._synthesizedBreak = "elided-era";
      }
      kept[kept.length - 1].breakAfter = false;
      const minSegW = kept.length < rawSegs.length ? 110 : 64;
      const sc = createScale({ ...rawScaleSpec, segments: kept }, start, end, invert, { minSegW });
      return { scale: sc, keptSegs: kept, elidedEraCount: Math.max(0, rawSegs.length - keptOrigIdx.length), domMin: dMin, domMax: dMax };
    }

    // Group active items into raw segments
    const bySeg = rawSegs.map(() => []);
    const segIdxById = new Map(rawSegs.map((s, i) => [s.id, i]));
    for (const it of activeItems || []) {
      const t = it.t;
      if (t === undefined || !Number.isFinite(t)) continue;
      let idx = it.segId && segIdxById.has(it.segId) ? segIdxById.get(it.segId) : -1;
      if (idx >= 0) {
        const g = rawSegs[idx];
        const lo = Math.min(g.t0, g.t1), hi = Math.max(g.t0, g.t1);
        if (t < lo - 1e-3 || t > hi + 1e-3) idx = -1;
      }
      if (idx < 0) {
        for (let i = 0; i < rawSegs.length; i++) {
          const g = rawSegs[i];
          const lo = Math.min(g.t0, g.t1), hi = Math.max(g.t0, g.t1);
          if (t >= lo - 1e-6 && t <= hi + 1e-6) {
            idx = i;
            break;
          }
        }
      }
      if (idx < 0) {
        let bestD = Infinity;
        for (let i = 0; i < rawSegs.length; i++) {
          const g = rawSegs[i];
          const lo = Math.min(g.t0, g.t1), hi = Math.max(g.t0, g.t1);
          const d = t < lo ? lo - t : t > hi ? t - hi : 0;
          if (d < bestD) {
            bestD = d;
            idx = i;
          }
        }
      }
      if (idx >= 0) bySeg[idx].push(it);
    }

    const activeOrigIndices = [];
    for (let i = 0; i < rawSegs.length; i++) {
      if (bySeg[i].length > 0) activeOrigIndices.push(i);
    }
    if (!activeOrigIndices.length) return null;

    const keptSegs = [];
    for (const origIdx of activeOrigIndices) {
      const g = rawSegs[origIdx];
      const items = bySeg[origIdx];
      const lo = Math.min(g.t0, g.t1), hi = Math.max(g.t0, g.t1);
      const origSpan = Math.max(1e-6, hi - lo);
      let eMin = Infinity, eMax = -Infinity;
      for (const it of items) {
        const v0 = clamp(it.t0 !== undefined ? it.t0 : it.t, lo, hi);
        const v1 = clamp(it.t1 !== undefined ? it.t1 : it.t, lo, hi);
        if (v0 < eMin) eMin = v0;
        if (v1 > eMax) eMax = v1;
      }
      const activeSpan = Math.max(0, eMax - eMin);
      const cov = activeSpan / origSpan;

      // Intra-segment tightening if single retained segment or coverage < 0.55
      let c0 = lo, c1 = hi;
      if (activeOrigIndices.length === 1 || cov < 0.55) {
        const pad = activeSpan < 1 ? Math.min(14, origSpan * 0.25) : clamp(activeSpan * 0.14, 4, origSpan * 0.16);
        c0 = Math.max(lo, eMin - pad);
        c1 = Math.min(hi, eMax + pad);
        const minSpan = Math.min(origSpan, 4);
        if (c1 - c0 < minSpan) {
          const mid = (c0 + c1) / 2;
          c0 = Math.max(lo, mid - minSpan / 2);
          c1 = Math.min(hi, c0 + minSpan);
          if (c1 - c0 < minSpan) c0 = Math.max(lo, c1 - minSpan);
        }
      }
      const frac = (c1 - c0) / origSpan;
      const baseSegW = Math.max(0.6, 0.35 * (g.weight > 0 ? g.weight : 1) * frac + 0.65 * Math.sqrt(items.length) * 0.9);

      // Intra-segment outlier gap compression (> 35% gap isolating recap/prologue/flashback/caesure-trip or <= 2 outlier events!)
      let didSplit = false;
      if (allowOutlierSplit && items.length >= 3 && activeSpan > 4) {
        const sorted = [...items].sort((a, b) => a.t - b.t);
        let maxGap = 0, splitAt = -1;
        for (let k = 1; k < sorted.length; k++) {
          const gap = sorted[k].t - sorted[k - 1].t;
          if (gap > maxGap) {
            maxGap = gap;
            splitAt = k;
          }
        }
        const gapFrac = maxGap / Math.max(1e-6, activeSpan);
        if (splitAt > 0 && gapFrac > 0.35) {
          const left = sorted.slice(0, splitAt);
          const right = sorted.slice(splitAt);
          const leftOutlier = left.every((it) => OUTLIER_ROLES.has(it.narrativeRole)) || (left.length <= 2 && right.length >= 3);
          const rightOutlier = right.every((it) => OUTLIER_ROLES.has(it.narrativeRole)) || (right.length <= 2 && left.length >= 3);
          const wideGulf = gapFrac > 0.44 && maxGap >= 15;
          if (leftOutlier || rightOutlier || wideGulf) {
            const lMin = left[0].t, lMax = left[left.length - 1].t;
            const rMin = right[0].t, rMax = right[right.length - 1].t;
            const lPad = Math.min(maxGap * 0.16, Math.max(1.5, (lMax - lMin) * 0.18 + 2));
            const rPad = Math.min(maxGap * 0.16, Math.max(1.5, (rMax - rMin) * 0.18 + 2));
            const l0 = Math.max(c0, lMin - lPad);
            const l1 = Math.min(lMax + lPad, (lMax + rMin) * 0.5 - 0.5);
            const r0 = Math.max(rMin - rPad, (lMax + rMin) * 0.5 + 0.5);
            const r1 = Math.min(c1, rMax + rPad);
            if (l1 > l0 + 0.2 && r1 > r0 + 0.2 && r0 > l1 + 0.2) {
              let wL, wR;
              if (leftOutlier && !rightOutlier) {
                wL = baseSegW * 0.22;
                wR = baseSegW * 0.78;
              } else if (rightOutlier && !leftOutlier) {
                wL = baseSegW * 0.78;
                wR = baseSegW * 0.22;
              } else {
                const sL = Math.sqrt(left.length), sR = Math.sqrt(right.length);
                wL = baseSegW * (sL / (sL + sR));
                wR = baseSegW * (sR / (sL + sR));
              }
              keptSegs.push({
                ...g,
                id: `${g.id || "seg-" + origIdx}__a`,
                _origId: g.id,
                _origIdx: origIdx,
                t0: l0,
                t1: l1,
                weight: Math.max(0.25, wL),
                breakAfter: true,
                _synthesizedBreak: "outlier-gap",
              });
              keptSegs.push({
                ...g,
                id: `${g.id || "seg-" + origIdx}__b`,
                _origId: g.id,
                _origIdx: origIdx,
                t0: r0,
                t1: r1,
                weight: Math.max(0.25, wR),
                breakAfter: false,
              });
              didSplit = true;
            }
          }
        }
      }

      if (!didSplit) {
        keptSegs.push({
          ...g,
          _origId: g.id,
          _origIdx: origIdx,
          t0: c0,
          t1: c1,
          weight: baseSegW,
          breakAfter: false,
        });
      }
    }

    // Topological breakAfter synthesis across kept segments
    for (let m = 0; m < keptSegs.length - 1; m++) {
      const a = keptSegs[m], b = keptSegs[m + 1];
      if (a.breakAfter) continue; // already split by outlier gap
      const elidedEra = b._origIdx > a._origIdx + 1;
      const origA = rawSegs[a._origIdx], origB = rawSegs[b._origIdx];
      const elidedGap = a._origIdx !== b._origIdx && (a.t1 < Math.max(origA.t0, origA.t1) - 0.5 || b.t0 > Math.min(origB.t0, origB.t1) + 0.5);
      const origBreak = Boolean(origA?.breakAfter);
      a.breakAfter = elidedEra || elidedGap || origBreak;
      if (elidedEra) a._synthesizedBreak = "elided-era";
      else if (elidedGap) a._synthesizedBreak = "elided-gap";
    }
    keptSegs[keptSegs.length - 1].breakAfter = false;

    const minSegW = opts.minSegW ?? (keptSegs.length < rawSegs.length ? 110 : 64);
    const sc = createScale({ ...rawScaleSpec, segments: keptSegs }, start, end, invert, { minSegW });
    return {
      scale: sc,
      keptSegs,
      elidedEraCount: Math.max(0, rawSegs.length - activeOrigIndices.length),
      domMin: sc.minT,
      domMax: sc.maxT,
    };
  }

  // ── Adaptive Tick Builder (Era-Unit Safe — NEVER prints raw 0..100 numbers on unit: "era"!) ──
  function buildDynamicTicks(rawTicks, dynScale, activeEvents, opts = {}) {
    if (!dynScale || !dynScale.segments.length) return [];
    const isVert = !!opts.vertical;
    const coordKey = isVert ? "y" : "x";
    const breaks = dynScale.breaks || [];
    const segByOrigId = new Map();
    for (const s of dynScale.segments) {
      if (s._origId) {
        if (!segByOrigId.has(s._origId)) segByOrigId.set(s._origId, []);
        segByOrigId.get(s._origId).push(s);
      }
    }

    const ticks = [];
    // 1. Retain authored ticks inside kept segment bounds
    for (const tk of rawTicks || []) {
      if (tk.t === undefined || !Number.isFinite(tk.t)) continue;
      let matchedSeg = null;
      if (tk.segment) {
        const direct = dynScale.byId.get(tk.segment);
        if (direct && tk.t >= Math.min(direct.t0, direct.t1) - 0.5 && tk.t <= Math.max(direct.t0, direct.t1) + 0.5) {
          matchedSeg = direct;
        } else if (segByOrigId.has(tk.segment)) {
          matchedSeg = segByOrigId.get(tk.segment).find((s) => tk.t >= Math.min(s.t0, s.t1) - 0.5 && tk.t <= Math.max(s.t0, s.t1) + 0.5) || null;
        }
      }
      if (!matchedSeg) {
        matchedSeg = dynScale.segments.find((s) => tk.t >= Math.min(s.t0, s.t1) - 0.5 && tk.t <= Math.max(s.t0, s.t1) + 0.5) || null;
      }
      if (!matchedSeg) continue;
      const pos = dynScale.project(tk.t, matchedSeg.id);
      ticks.push({ ...tk, [coordKey]: pos, segment: matchedSeg.id });
    }

    // 2. Supplement sparse zoomed segments with readable adaptive ticks
    const isEraLike = dynScale.unit === "era" || dynScale.unit === "reading" || dynScale.unit === "causal";
    const minSpacing = isVert ? 48 : 82;
    const clearOfBreak = (pos) => {
      for (const br of breaks) {
        const bp = isVert ? br.y : br.x;
        if (bp !== undefined && Math.abs(pos - bp) < 14) return false;
      }
      return true;
    };

    for (const seg of dynScale.segments) {
      const segPx = Math.abs(seg.p1 - seg.p0);
      const target = clamp(Math.floor(segPx / (isVert ? 90 : 140)), 2, 8);
      const lo = Math.min(seg.t0, seg.t1), hi = Math.max(seg.t0, seg.t1);
      const existingInSeg = ticks.filter((tk) => tk.segment === seg.id || (tk.t >= lo - 0.5 && tk.t <= hi + 0.5));
      if (existingInSeg.length >= target) continue;

      if (isEraLike) {
        const evsInSeg = (activeEvents || [])
          .filter((ev) => {
            const v = opts.useOrder ? ev.order : opts.useReadT ? ev._readT : ev.t;
            return v !== undefined && v >= lo - 0.5 && v <= hi + 0.5;
          })
          .sort((a, b) => (b.major ? 1 : 0) - (a.major ? 1 : 0) || (a.at?.[isVert ? 1 : 0] ?? 0) - (b.at?.[isVert ? 1 : 0] ?? 0));
        const seenLbls = new Set(existingInSeg.map((t) => foldStr(t.label)));
        const minGap = Math.max(minSpacing, segPx / target);
        for (const ev of evsInSeg) {
          const v = opts.useOrder ? ev.order : opts.useReadT ? ev._readT : ev.t;
          const lbl = opts.labelFn ? opts.labelFn(ev) : conciseDate(ev);
          if (!lbl || seenLbls.has(foldStr(lbl))) continue;
          const pos = dynScale.project(v, seg.id);
          if (!clearOfBreak(pos)) continue;
          if (ticks.some((tk) => Math.abs(tk[coordKey] - pos) < minGap)) continue;
          seenLbls.add(foldStr(lbl));
          ticks.push({ t: v, [coordKey]: pos, segment: seg.id, label: lbl, major: Boolean(ev.major), _synthetic: true });
          if (ticks.filter((tk) => tk.segment === seg.id).length >= target) break;
        }
      } else {
        const span = hi - lo;
        const step = niceStep(span / Math.max(2, target));
        const startT = Math.ceil(lo / step) * step;
        for (let v = startT; v <= hi + 1e-6; v += step) {
          const pos = dynScale.project(v, seg.id);
          if (!clearOfBreak(pos)) continue;
          if (ticks.some((tk) => Math.abs(tk[coordKey] - pos) < minSpacing)) continue;
          const lbl = Number.isInteger(v) ? String(v) : String(round(v));
          ticks.push({ t: v, [coordKey]: pos, segment: seg.id, label: lbl, major: false, _synthetic: true });
        }
      }
    }

    if (isVert) {
      // Declutter vertically
      ticks.sort((a, b) => a.y - b.y);
      const out = [];
      let lastY = -Infinity;
      for (const tk of ticks) {
        if (tk.y - lastY >= 16) {
          out.push({ ...tk, _showLabel: true });
          lastY = tk.y;
        }
      }
      return out;
    }
    return declutterTicks(ticks, breaks);
  }

  // ── Adaptive Era Columns for Tightened Scales ──
  function buildDynamicEras(rawEras, dynScale, activeEvents, origSegments, opts = {}) {
    if (!dynScale || !dynScale.segments.length) return [];
    const eraTop = opts.eraTop ?? 72;
    const eraBot = opts.eraBot ?? 922;
    const isCycle = !!opts.isCycle;
    const origById = new Map((origSegments || []).map((s) => [s.id, s]));
    const out = [];

    for (let si = 0; si < dynScale.segments.length; si++) {
      const seg = dynScale.segments[si];
      const baseId = seg._origId || seg.id;
      const origSeg = origById.get(baseId);
      const srcEra = (rawEras || []).find(
        (e) =>
          e.segment === baseId ||
          e.id === baseId ||
          (e.t0 !== undefined && e.t1 !== undefined && Math.min(e.t1, seg.t1) > Math.max(e.t0, seg.t0) + 0.5),
      );
      if (!srcEra && !opts.synthesizeMissing) continue;
      const xL = round(seg.p0);
      const xR = round(seg.p1);
      const w = xR - xL;
      const evsInSeg = (activeEvents || [])
        .filter((ev) => {
          const v = opts.useOrder ? ev.order : ev.t;
          return v !== undefined && v >= Math.min(seg.t0, seg.t1) - 0.5 && v <= Math.max(seg.t0, seg.t1) + 0.5;
        })
        .sort((a, b) => (a.t ?? 0) - (b.t ?? 0));

      const tightened = origSeg && (seg.t0 > Math.min(origSeg.t0, origSeg.t1) + 1 || seg.t1 < Math.max(origSeg.t0, origSeg.t1) - 1);
      let dates = srcEra?.dates || "";
      if ((tightened || !dates) && evsInSeg.length) {
        const d0 = conciseDate(evsInSeg[0]);
        const d1 = conciseDate(evsInSeg[evsInSeg.length - 1]);
        dates = d0 && d1 && d0 !== d1 ? `${d0} – ${d1}` : d0;
      }
      const rawLabel = srcEra ? (srcEra.shortLabel && w < 96 ? srcEra.shortLabel : srcEra.label) : baseId.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
      const hdr = fitColumnHeader(rawLabel, w, isCycle ? 8.2 : 8.8, 6.4);
      out.push({
        ...(srcEra || { id: seg.id, label: rawLabel }),
        _idx: out.length,
        segment: seg.id,
        xLeft: xL,
        xRight: xR,
        yTop: eraTop,
        yBottom: eraBot,
        dates,
        _hdr: hdr,
      });
    }
    return out;
  }

  // ── Unified Piecewise Monotonic Clock Correspondence Engine (`buildDilationMap`) ──
  function buildDilationMap(geo, scaleA, scaleB, events = []) {
    const wSpec = geo?.warp || {};
    const evList = events.length ? events : geo?.events || [];
    const evById = new Map(evList.map((e) => [e.id, e]));
    const trackAxis = new Map();
    const rawTracks = geo?.tracks || [];
    const aAxisId = wSpec.axisA?.id || "world-a";
    const bAxisId = wSpec.axisB?.id || "world-b";
    for (const tr of rawTracks) {
      if (wSpec.timelessTrack && (tr.id === wSpec.timelessTrack.id || tr.axisId === "timeless")) trackAxis.set(tr.id, "timeless");
      else if (tr.axisId === "A" || tr.axisId === aAxisId || tr.id === aAxisId) trackAxis.set(tr.id, "A");
      else if (tr.axisId === "B" || tr.axisId === bAxisId || tr.id === bAxisId) trackAxis.set(tr.id, "B");
    }
    // Fallback for tracks without explicit axisId
    let hasA = [...trackAxis.values()].includes("A");
    for (const tr of rawTracks) {
      if (!trackAxis.has(tr.id)) {
        trackAxis.set(tr.id, hasA ? "B" : "A");
        hasA = true;
      }
    }

    const rawKnots = [];
    const pushKnot = (tA, segA, tB, segB, meta = {}) => {
      if (!Number.isFinite(tA) || !Number.isFinite(tB)) return;
      rawKnots.push({
        tA,
        segA: segA || null,
        tB,
        segB: segB || null,
        labelA: meta.labelA || "",
        labelB: meta.labelB || "",
        ratioLabel: meta.ratioLabel || "",
        note: meta.note || "",
        priority: meta.priority ?? 1,
      });
    };

    // Priority 1: explicit warp.syncAnchors
    for (const an of wSpec.syncAnchors || []) {
      pushKnot(an.tA, an.segA, an.tB, an.segB, {
        labelA: an.labelA,
        labelB: an.labelB,
        ratioLabel: an.ratioLabel,
        note: an.note,
        priority: 3,
      });
    }

    // Priority 2: dilation-band correspondences & cross-axis portals (skipping A->A and B->B!)
    for (const cw of wSpec.correspondences || []) {
      if (cw.spanA && cw.spanB) {
        pushKnot(cw.spanA[0], cw.segA, cw.spanB[0], cw.segB, { ratioLabel: cw.ratioLabel, note: cw.note, priority: 2 });
        pushKnot(cw.spanA[1], cw.segA, cw.spanB[1], cw.segB, { ratioLabel: cw.ratioLabel, note: cw.note, priority: 2 });
      } else if (cw.from && cw.to) {
        const e1 = evById.get(cw.from), e2 = evById.get(cw.to);
        if (!e1 || !e2) continue;
        const ax1 = e1._trackObj?._axisTag || trackAxis.get(e1.track);
        const ax2 = e2._trackObj?._axisTag || trackAxis.get(e2.track);
        if (ax1 === "A" && ax2 === "B") {
          pushKnot(e1.t, e1.segment, e2.t, e2.segment, { labelA: e1.properLabel || conciseDate(e1), labelB: e2.worldLabel || conciseDate(e2), ratioLabel: cw.ratioLabel, priority: 2 });
        } else if (ax1 === "B" && ax2 === "A") {
          pushKnot(e2.t, e2.segment, e1.t, e1.segment, { labelA: e2.properLabel || conciseDate(e2), labelB: e1.worldLabel || conciseDate(e1), ratioLabel: cw.ratioLabel, priority: 2 });
        }
      }
    }

    // Priority 3: shared segment IDs present in BOTH scaleA and scaleB
    const segsA = scaleA?.segments || [];
    const segsB = scaleB?.segments || [];
    let sharedCount = 0;
    for (const sA of segsA) {
      const baseId = sA._origId || sA.id;
      const sB = segsB.find((s) => (s._origId || s.id) === baseId);
      if (sB) {
        sharedCount++;
        pushKnot(sA.t0, sA.id, sB.t0, sB.id, { priority: 1 });
        pushKnot(sA.t1, sA.id, sB.t1, sB.id, { priority: 1 });
      }
    }

    const aMinT = scaleA ? scaleA.minT : 0;
    const aMaxT = scaleA ? scaleA.maxT : 100;
    const bMinT = scaleB ? scaleB.minT : 0;
    const bMaxT = scaleB ? scaleB.maxT : 100;

    // Priority 4: disjoint-domain boundary brackets (e.g. Ægypt 0..300 vs 300..600) or empty knot fallback
    if (sharedCount === 0 || rawKnots.length < 2) {
      pushKnot(aMinT, segsA[0]?.id, bMinT, segsB[0]?.id, { priority: 0 });
      pushKnot(aMaxT, segsA[segsA.length - 1]?.id, bMaxT, segsB[segsB.length - 1]?.id, { priority: 0 });
    }

    // Sort by tA asc (prefer higher priority on exact tA ties), then extract longest monotonic subsequence in tB
    rawKnots.sort((a, b) => a.tA - b.tA || b.priority - a.priority || a.tB - b.tB);
    const deduped = [];
    for (const k of rawKnots) {
      if (deduped.length && Math.abs(k.tA - deduped[deduped.length - 1].tA) < 0.5) {
        if (k.priority > deduped[deduped.length - 1].priority) deduped[deduped.length - 1] = k;
        continue;
      }
      deduped.push(k);
    }

    // DP longest non-decreasing subsequence in tB (weighted by priority so portals/anchors win!)
    const n = deduped.length;
    const dp = new Array(n).fill(0);
    const prev = new Array(n).fill(-1);
    let bestEnd = 0;
    for (let i = 0; i < n; i++) {
      dp[i] = 1 + deduped[i].priority * 0.25;
      for (let j = 0; j < i; j++) {
        if (deduped[j].tB <= deduped[i].tB + 1e-6 && dp[j] + 1 + deduped[i].priority * 0.25 > dp[i]) {
          dp[i] = dp[j] + 1 + deduped[i].priority * 0.25;
          prev[i] = j;
        }
      }
      if (dp[i] > dp[bestEnd]) bestEnd = i;
    }
    const knots = [];
    for (let cur = bestEnd; cur >= 0; cur = prev[cur]) knots.push(deduped[cur]);
    knots.reverse();

    if (knots.length === 1) {
      const k = knots[0];
      knots.push({ ...k, tA: k.tA + 1, tB: k.tB + 1 });
    }
    for (const k of knots) {
      k.xA = scaleA ? scaleA.project(k.tA, k.segA) : 160;
      k.xB = scaleB ? scaleB.project(k.tB, k.segB) : 160;
    }

    const maxAnchoredB = knots.length ? knots[knots.length - 1].tB : bMaxT;
    const hasPostClockA = bMaxT > maxAnchoredB + 8;

    function interp(val, srcKey, dstKey, segDstKey, dstScale) {
      if (!knots.length) return { t: val, seg: null, x: dstScale ? dstScale.project(val) : 160, ratioLabel: "", note: "", status: "ok" };
      if (val <= knots[0][srcKey]) {
        const k0 = knots[0];
        const t = k0[dstKey];
        return { t, seg: k0[segDstKey], x: dstScale ? dstScale.project(t, k0[segDstKey]) : k0[dstKey === "tA" ? "xA" : "xB"], ratioLabel: k0.ratioLabel, note: k0.note, status: "ok" };
      }
      const last = knots[knots.length - 1];
      if (val >= last[srcKey]) {
        const status = srcKey === "tB" && hasPostClockA && val > last.tB + 5 ? "clock-a-ended" : "ok";
        const t = last[dstKey];
        return { t, seg: last[segDstKey], x: dstScale ? dstScale.project(t, last[segDstKey]) : last[dstKey === "tA" ? "xA" : "xB"], ratioLabel: last.ratioLabel, note: last.note, status };
      }
      for (let i = 1; i < knots.length; i++) {
        const a = knots[i - 1], b = knots[i];
        if (val <= b[srcKey] + 1e-6) {
          const span = b[srcKey] - a[srcKey];
          const u = Math.abs(span) < 1e-6 ? 0 : clamp((val - a[srcKey]) / span, 0, 1);
          const t = a[dstKey] + u * (b[dstKey] - a[dstKey]);
          const seg = u < 0.5 ? a[segDstKey] : b[segDstKey];
          return {
            t,
            seg,
            x: dstScale ? dstScale.project(t, seg) : round(a[dstKey === "tA" ? "xA" : "xB"] + u * (b[dstKey === "tA" ? "xA" : "xB"] - a[dstKey === "tA" ? "xA" : "xB"])),
            ratioLabel: a.ratioLabel || b.ratioLabel || "",
            note: a.note || b.note || "",
            status: "ok",
          };
        }
      }
      const t = last[dstKey];
      return { t, seg: last[segDstKey], x: dstScale ? dstScale.project(t, last[segDstKey]) : 1368, ratioLabel: "", note: "", status: "ok" };
    }

    function mapAtoB(tA, segA) {
      const r = interp(tA, "tA", "tB", "segB", scaleB);
      return { tB: r.t, segB: r.seg, xB: r.x, ratioLabel: r.ratioLabel, note: r.note, status: r.status };
    }

    function mapBtoA(tB, segB) {
      const r = interp(tB, "tB", "tA", "segA", scaleA);
      return { tA: r.t, segA: r.seg, xA: r.x, ratioLabel: r.ratioLabel, note: r.note, status: r.status };
    }

    function sampleAtU(u) {
      const nu = clamp(Number.isFinite(u) ? u : 0, 0, 1);
      // Drive u smoothly along Clock B (which always spans the full outer extent, e.g. Three-Body 0..900!)
      const xLeftB = scaleB ? scaleB.xLeft : 160;
      const xRightB = scaleB ? scaleB.xRight : 1368;
      const xB = round(xLeftB + nu * (xRightB - xLeftB));
      const invB = scaleB ? scaleB.invert(xB) : { t: bMinT + nu * (bMaxT - bMinT), segmentId: null };
      const mapped = mapBtoA(invB.t, invB.segmentId);
      const xA = round(mapped.xA);
      return {
        u: nu,
        xA,
        tA: mapped.tA,
        segA: mapped.segA,
        xB,
        tB: invB.t,
        segB: invB.segmentId,
        ratioLabel: mapped.ratioLabel,
        note: mapped.note,
        status: mapped.status,
      };
    }

    return { knots, mapAtoB, mapBtoA, sampleAtU, aMinT, aMaxT, bMinT, bMaxT, maxAnchoredB, hasPostClockA };
  }

  // ── Cycle-Aware Layered DAG Ranker (`layoutCausalDAG`) ──
  function layoutCausalDAG(events, links, tracks, cycleSpec, plotLeft, plotRight) {
    const evById = new Map(events.map((e) => [e.id, e]));
    const adjOut = new Map(events.map((e) => [e.id, []]));
    const inDeg = new Map(events.map((e) => [e.id, 0]));
    for (const l of links) {
      if (l.fromEv && l.toEv && l.fromEv.id !== l.toEv.id) {
        adjOut.get(l.fromEv.id)?.push(l);
        inDeg.set(l.toEv.id, (inDeg.get(l.toEv.id) || 0) + 1);
      }
    }

    // 1. Seed DFS from cycleSpec.causalRoots, then in-degree 0 earliest-t sources, then remaining earliest-t events
    const roots = [];
    const rootSet = new Set();
    for (const rid of cycleSpec?.causalRoots || []) {
      if (evById.has(rid) && !rootSet.has(rid)) {
        roots.push(evById.get(rid));
        rootSet.add(rid);
      }
    }
    const sortedByT = [...events].sort((a, b) => (a.t ?? 0) - (b.t ?? 0) || a._idx - b._idx);
    for (const ev of sortedByT) {
      if ((inDeg.get(ev.id) || 0) === 0 && !rootSet.has(ev.id)) {
        roots.push(ev);
        rootSet.add(ev.id);
      }
    }
    for (const ev of sortedByT) {
      if (!rootSet.has(ev.id)) {
        roots.push(ev);
        rootSet.add(ev.id);
      }
    }

    // 2. DFS cycle-breaking: identify true feedback / bootstrap back-edges
    const color = new Map(); // 0=unvisited, 1=visiting, 2=done
    const feedbackLinks = new Set();
    function dfs(uId) {
      color.set(uId, 1);
      // Visit non-bootstrap/non-loop edges first so true paradox edges become the feedback back-edges!
      const outs = [...(adjOut.get(uId) || [])].sort((a, b) => {
        const pa = a.kind === "bootstrap" || a.kind === "time-loop" ? 1 : 0;
        const pb = b.kind === "bootstrap" || b.kind === "time-loop" ? 1 : 0;
        return pa - pb || (a.toEv.t ?? 0) - (b.toEv.t ?? 0);
      });
      for (const l of outs) {
        const vId = l.toEv.id;
        if (vId === uId) {
          feedbackLinks.add(l);
          continue;
        }
        const st = color.get(vId) || 0;
        if (st === 1) {
          feedbackLinks.add(l);
        } else if (st === 0) {
          dfs(vId);
        }
      }
      color.set(uId, 2);
    }
    for (const r of roots) {
      if (!color.get(r.id)) dfs(r.id);
    }
    for (const l of links) {
      l._feedback = feedbackLinks.has(l) || (l.fromEv.id === l.toEv.id);
    }

    // 3. Longest-path topological ranking on acyclic backbone (+ gentle chronological anchors for unlinked events)
    const dagOut = new Map(events.map((e) => [e.id, []]));
    const dagIn = new Map(events.map((e) => [e.id, 0]));
    const linkedIds = new Set();
    for (const l of links) {
      if (l._feedback || l.fromEv.id === l.toEv.id) continue;
      dagOut.get(l.fromEv.id).push(l.toEv.id);
      dagIn.set(l.toEv.id, (dagIn.get(l.toEv.id) || 0) + 1);
      linkedIds.add(l.fromEv.id);
      linkedIds.add(l.toEv.id);
    }

    const rank = new Map(events.map((e) => [e.id, 0]));
    const q = [];
    for (const ev of sortedByT) {
      if ((dagIn.get(ev.id) || 0) === 0) q.push(ev.id);
    }
    const remIn = new Map(dagIn);
    while (q.length) {
      const u = q.shift();
      const ru = rank.get(u) || 0;
      for (const v of dagOut.get(u) || []) {
        if (ru + 1 > (rank.get(v) || 0)) rank.set(v, ru + 1);
        const nxt = (remIn.get(v) || 1) - 1;
        remIn.set(v, nxt);
        if (nxt === 0) q.push(v);
      }
    }

    let maxRank = 0;
    for (const r of rank.values()) if (r > maxRank) maxRank = r;
    const targetMaxRank = Math.max(maxRank, Math.min(10, Math.max(4, Math.ceil(events.length / 5))));

    // Map unlinked events smoothly across [0..targetMaxRank] by chronological t so they never pile on rank 0
    const ts = events.map((e) => e.t).filter((v) => Number.isFinite(v));
    const minT = ts.length ? Math.min(...ts) : 0;
    const maxT = ts.length ? Math.max(...ts) : 100;
    const tSpan = Math.max(1e-6, maxT - minT);
    for (const ev of events) {
      if (!linkedIds.has(ev.id) && Number.isFinite(ev.t)) {
        rank.set(ev.id, ((ev.t - minT) / tSpan) * targetMaxRank);
      }
    }

    // Also tag explicit bootstrap/time-loop links whose target rank <= source rank as _feedback!
    for (const l of links) {
      const rA = rank.get(l.fromEv.id) ?? 0;
      const rB = rank.get(l.toEv.id) ?? 0;
      if ((l.kind === "bootstrap" || l.kind === "time-loop" || l.kind === "retrograde") && rB <= rA + 0.05) {
        l._feedback = true;
      }
    }

    const finalMaxRank = Math.max(1, targetMaxRank);
    const padX = 36;
    const spanX = Math.max(120, plotRight - plotLeft - padX * 2);
    for (const ev of events) {
      const r = rank.get(ev.id) ?? 0;
      ev._causalRank = r;
      ev.at[0] = round(plotLeft + padX + (r / finalMaxRank) * spanX);
    }

    // Spread events sharing the same track & nearly identical causal X gently
    const byTrack = new Map(tracks.map((t) => [t.id, []]));
    for (const ev of events) {
      const tr = ev._trackObj;
      if (tr) byTrack.get(tr.id)?.push(ev);
    }
    for (const tr of tracks) {
      const list = (byTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0] || (a.t ?? 0) - (b.t ?? 0));
      for (let i = 1; i < list.length; i++) {
        const prev = list[i - 1], cur = list[i];
        if (Math.abs(cur.at[0] - prev.at[0]) < 16) {
          const shiftX = Math.min(20, spanX / Math.max(6, list.length * 2));
          cur.at[0] = round(clamp(prev.at[0] + shiftX, plotLeft + 18, plotRight - 18));
        }
      }
    }

    // Compute SCC / feedback loop brackets along top ruler
    const sccBrackets = [];
    const fbLinks = links.filter((l) => l._feedback);
    for (let i = 0; i < fbLinks.length; i++) {
      const l = fbLinks[i];
      const x0 = Math.min(l.fromEv.at[0], l.toEv.at[0]);
      const x1 = Math.max(l.fromEv.at[0], l.toEv.at[0]);
      if (x1 - x0 < 12) continue;
      sccBrackets.push({
        x0: round(x0),
        x1: round(x1),
        label: l.shortLabel || l.label || (l.kind === "bootstrap" ? "Bootstrap Loop" : "Feedback Loop"),
        kind: l.kind,
      });
    }

    return { rank, maxRank: finalMaxRank, sccBrackets };
  }

  // ── Clock Helpers: Window Resolution, Polar Dial Geometry, & Unrolled Chronology ──
  function resolveClockWindow(geo, norm, activeEvents) {
    const ck = geo.clock;
    const baseT0 = ck.t0 ?? 0;
    const baseT1 = ck.t1 ?? 1440;
    const proEvs = (activeEvents || []).filter((e) => e.prologue || e.era === "prologue" || (ck.prologue && e.t !== undefined && e.t < baseT0));
    const mainEvs = (activeEvents || []).filter((e) => !proEvs.includes(e));

    // Explicit domain
    if (norm.domain) {
      return { winT0: norm.domain[0], winT1: norm.domain[1], label: "Focused Window", isPrologueOnly: false, showPrologue: false, isZoomed: true };
    }
    // Explicit phaseWindow object
    if (norm.phaseWindowObj) {
      return {
        winT0: norm.phaseWindowObj.t0,
        winT1: norm.phaseWindowObj.t1,
        label: norm.phaseWindowObj.label || "Phase Window",
        isPrologueOnly: false,
        showPrologue: false,
        isZoomed: true,
      };
    }
    // Explicit phaseId (string slug/label, "prologue", or numeric index)
    if (norm.phaseId !== null) {
      const pid = foldStr(norm.phaseId);
      if (pid === "prologue" && ck.prologue) {
        return {
          winT0: ck.prologue.t0 ?? baseT0 - 100,
          winT1: ck.prologue.t1 ?? baseT0,
          label: ck.prologue.label || "Prologue",
          isPrologueOnly: true,
          showPrologue: false,
          isZoomed: true,
        };
      }
      const phases = ck.phases || [];
      let matched = null;
      const asNum = Number(norm.phaseId);
      if (Number.isInteger(asNum) && asNum >= 0 && asNum < phases.length) {
        matched = phases[asNum];
      } else {
        matched = phases.find((ph, i) => foldStr(ph.id) === pid || slugStr(ph.label) === pid || foldStr(ph.label) === pid || `phase-${i}` === pid);
      }
      if (matched) {
        return { winT0: matched.t0, winT1: matched.t1, label: matched.label, isPrologueOnly: false, showPrologue: false, isZoomed: true };
      }
    }
    // Active books / actor / track narrowing with fitAxes
    if (norm.fitAxes && (norm.activeBooks.length > 0 || norm.trackIds?.length || norm.actorList.length > 0)) {
      const targetEvs = mainEvs.length ? mainEvs : proEvs;
      if (targetEvs.length) {
        let lo = Infinity, hi = -Infinity;
        for (const ev of targetEvs) {
          const t0 = ev.tRange ? Math.min(ev.t, ev.tRange[0]) : ev.t;
          const t1 = ev.tRange ? Math.max(ev.t, ev.tRange[1]) : ev.t;
          if (t0 < lo) lo = t0;
          if (t1 > hi) hi = t1;
        }
        const rawSpan = Math.max(0, hi - lo);
        const fullSpan = Math.max(1, baseT1 - baseT0);
        if (rawSpan < fullSpan * 0.78) {
          const pad = ck.format === "letter" ? Math.max(1, rawSpan * 0.1) : Math.max(rawSpan * 0.08, Math.min(20, fullSpan * 0.04));
          const isPro = mainEvs.length === 0 && proEvs.length > 0;
          const clampMin = isPro ? (ck.prologue?.t0 ?? lo - pad) : baseT0;
          const clampMax = isPro ? (ck.prologue?.t1 ?? hi + pad) : baseT1;
          const w0 = Math.max(clampMin, lo - pad);
          const w1 = Math.min(clampMax, Math.max(w0 + (ck.format === "letter" ? 2 : 10), hi + pad));
          return {
            winT0: w0,
            winT1: w1,
            label: norm.activeBooks.length === 1 ? norm.activeBooks[0] : "Focused Window",
            isPrologueOnly: isPro,
            showPrologue: !isPro && proEvs.length > 0,
            isZoomed: true,
          };
        }
      }
    }
    // Full clock window — auto-collapse empty prologue (e.g. inherent-vice-timeline!)
    return {
      winT0: baseT0,
      winT1: baseT1,
      label: geo.calendar || "Clock",
      isPrologueOnly: false,
      showPrologue: Boolean(ck.prologue) && proEvs.length > 0,
      isZoomed: false,
    };
  }

  function arcSectorPath(cx, cy, r0, r1, a0, a1) {
    const sweep = a1 - a0;
    const large = Math.abs(sweep) > Math.PI ? 1 : 0;
    const dir = sweep >= 0 ? 1 : 0;
    const x0o = round(cx + Math.cos(a0) * r1), y0o = round(cy + Math.sin(a0) * r1);
    const x1o = round(cx + Math.cos(a1) * r1), y1o = round(cy + Math.sin(a1) * r1);
    const x1i = round(cx + Math.cos(a1) * r0), y1i = round(cy + Math.sin(a1) * r0);
    const x0i = round(cx + Math.cos(a0) * r0), y0i = round(cy + Math.sin(a0) * r0);
    return `M${x0o} ${y0o}A${round(r1)} ${round(r1)} 0 ${large} ${dir} ${x1o} ${y1o}L${x1i} ${y1i}A${round(r0)} ${round(r0)} 0 ${large} ${dir ? 0 : 1} ${x0i} ${y0i}Z`;
  }

  function arcStrokePath(cx, cy, r, a0, a1) {
    const sweep = a1 - a0;
    const large = Math.abs(sweep) > Math.PI ? 1 : 0;
    const dir = sweep >= 0 ? 1 : 0;
    const x0 = round(cx + Math.cos(a0) * r), y0 = round(cy + Math.sin(a0) * r);
    const x1 = round(cx + Math.cos(a1) * r), y1 = round(cy + Math.sin(a1) * r);
    return `M${x0} ${y0}A${round(r)} ${round(r)} 0 ${large} ${dir} ${x1} ${y1}`;
  }

  function buildClockAdaptiveTicks(ck, clockProj, activeEvents, winT0, winT1, isZoomed) {
    const span = Math.max(1e-6, winT1 - winT0);
    const ticks = [];
    if (ck.format === "HH:MM") {
      const stepMaj = span <= 90 ? 15 : span <= 360 ? 60 : span <= 720 ? 120 : (ck.stepMajor || 120);
      const stepMin = span <= 90 ? 5 : span <= 360 ? 15 : span <= 720 ? 30 : (ck.stepMinor || 60);
      const first = Math.ceil(winT0 / stepMin) * stepMin;
      for (let tm = first; tm <= winT1 + 0.1; tm += stepMin) {
        const isMaj = Math.abs(tm % stepMaj) < 0.5 || Math.abs(tm - winT0) < 0.5;
        ticks.push({ x: clockProj.project(tm, false), t: tm, label: clockProj.formatTime(tm), major: isMaj });
      }
      return declutterTicks(ticks, clockProj.hasPrologue ? [{ x: clockProj.breakX }] : []);
    }
    if (ck.format === "letter") {
      const stepMaj = span <= 16 ? 2 : span <= 30 ? 5 : (ck.stepMajor || 11);
      const stepMin = 1;
      const first = Math.max(1, Math.ceil(winT0));
      for (let tm = first; tm <= winT1 + 0.1; tm += stepMin) {
        const isMaj = tm === first || Math.abs((tm - first) % stepMaj) < 0.5;
        ticks.push({ x: clockProj.project(tm, false), t: tm, label: `L.${Math.round(tm)}`, major: isMaj });
      }
      return declutterTicks(ticks, []);
    }
    // Day / synthetic clock (e.g. divine-comedy, piranesi, inherent-vice): prefer authored ticks inside window + concise event dates!
    for (const tk of ck._rawAxisTicks || []) {
      if (tk.t !== undefined && tk.t >= winT0 - 0.5 && tk.t <= winT1 + 0.5 && !tk.prologue) {
        ticks.push({ ...tk, x: clockProj.project(tk.t, false) });
      }
    }
    if (isZoomed || ticks.length < 4) {
      const seen = new Set(ticks.map((t) => foldStr(t.label)));
      const sorted = [...(activeEvents || [])].filter((e) => e.t >= winT0 - 0.5 && e.t <= winT1 + 0.5).sort((a, b) => a.t - b.t);
      for (const ev of sorted) {
        const lbl = conciseDate(ev);
        if (!lbl || seen.has(foldStr(lbl))) continue;
        const x = clockProj.project(ev.t, false);
        if (ticks.some((tk) => Math.abs(tk.x - x) < 72)) continue;
        seen.add(foldStr(lbl));
        ticks.push({ x, t: ev.t, label: lbl, major: Boolean(ev.major), _synthetic: true });
      }
    }
    return declutterTicks(ticks, clockProj.hasPrologue ? [{ x: clockProj.breakX }] : []);
  }

  // ── Reading-Order Utilities (Universal Across All 53 Timelines!) ──
  function parseLocatorOrder(loc) {
    if (!loc) return null;
    const s = String(loc);
    if (/\bprologue\b/i.test(s)) return 0;
    const m = s.match(/\b(?:ch(?:apter|\.)?|part|book|act|letter|canto|ep(?:isode|\.)?|section)\s*(\d+)/i);
    if (m) return parseInt(m[1], 10);
    if (/\b(?:epilogue|appendix|afterword)\b/i.test(s)) return 9999;
    return null;
  }

  function resolveBookOrder(geo, norm, context = null) {
    const overview = getOverviewBooks(geo, context);
    let seq = [];
    if (norm.bookOrder?.length) seq = norm.bookOrder.filter((b) => !overview.has(b));
    else if (context?.books?.length) seq = context.books.filter((b) => b.unit !== "overview" && b.title).map((b) => b.title);
    else if (geo?.dynamic?.bookOrder?.length) seq = geo.dynamic.bookOrder.filter((b) => !overview.has(b));
    else seq = collectGeoBooks(geo).order.filter((b) => !overview.has(b));

    // Append any non-overview books appearing in geo.events not yet listed
    const seen = new Set(seq);
    for (const b of collectGeoBooks(geo).order) {
      if (!overview.has(b) && !seen.has(b)) {
        seq.push(b);
        seen.add(b);
      }
    }
    if (norm.activeBooks.length && norm.fitAxes) {
      const act = new Set(norm.activeBooks);
      const filtered = seq.filter((b) => act.has(b));
      if (filtered.length) seq = filtered;
    }
    return seq;
  }

  // ── Shared Event Filter & Spotlight Helper ──
  function computeMatchedEvents(geo, rawEvents, norm, context = null) {
    const overview = getOverviewBooks(geo, context);
    const activeBookSet = norm.activeBooks.length ? new Set(norm.activeBooks) : null;
    const trackSet = norm.trackIds ? new Set(norm.trackIds) : null;
    const eraSet = norm.activeEras ? new Set(norm.activeEras) : null;

    // Actor matching table
    const hasActorFilter = norm.actorList.length > 0 || norm.actorEventIds.length > 0 || norm.actorEventNames.length > 0;
    let actorEvIds = null;
    let primaryRibbonIds = null;
    let copresentRibbonIds = null;
    const actorLabels = [];

    if (hasActorFilter) {
      const foldedActors = new Set(norm.actorList.map(foldStr));
      const directIdSet = new Set(norm.actorEventIds);
      const directNameSet = new Set(norm.actorEventNames.map(foldStr));
      actorEvIds = new Set();
      primaryRibbonIds = new Set();
      copresentRibbonIds = new Set();

      // Match geo.dynamic.actors metadata
      const actorTrackIds = new Set();
      for (const a of geo?.dynamic?.actors || []) {
        if (foldedActors.has(foldStr(a.id)) || foldedActors.has(foldStr(a.label))) {
          actorLabels.push(a.label);
          if (a.trackId) actorTrackIds.add(a.trackId);
        }
      }
      // Match braid ribbons
      for (const rb of geo?.ribbons || []) {
        if (foldedActors.has(foldStr(rb.id)) || foldedActors.has(foldStr(rb.label))) {
          primaryRibbonIds.add(rb.id);
          if (!actorLabels.includes(rb.label)) actorLabels.push(rb.label);
        }
      }
      // Match track labels/ids
      for (const tr of [...(geo?.tracks || []), ...(geo?.regions || [])]) {
        if (foldedActors.has(foldStr(tr.id)) || foldedActors.has(foldStr(tr.label))) {
          actorTrackIds.add(tr.id);
          if (!actorLabels.includes(tr.label)) actorLabels.push(tr.label);
        }
      }
      // Match sessions for primary ribbons
      for (const s of geo?.sessions || []) {
        if (s.members?.some((m) => primaryRibbonIds.has(m))) {
          if (s.eventId) actorEvIds.add(s.eventId);
          for (const m of s.members) {
            if (!primaryRibbonIds.has(m)) copresentRibbonIds.add(m);
          }
        }
      }
      // Match events directly
      for (const ev of rawEvents) {
        if (directIdSet.has(ev.id) || directNameSet.has(foldStr(ev.name))) {
          actorEvIds.add(ev.id);
        } else if (ev.actors?.some((a) => foldedActors.has(foldStr(a)) || foldedActors.has(slugStr(a)))) {
          actorEvIds.add(ev.id);
        } else if (actorTrackIds.has(ev.track || ev.region)) {
          actorEvIds.add(ev.id);
        }
      }
      // 1-hop neighbors if requested
      if (norm.actorContext === "neighbors") {
        const baseIds = new Set(actorEvIds);
        for (const l of geo?.links || []) {
          if (baseIds.has(l.from)) actorEvIds.add(l.to);
          if (baseIds.has(l.to)) actorEvIds.add(l.from);
        }
      }
      if (!actorLabels.length) actorLabels.push(...norm.actorList);
    }

    // Loop filter (cycle)
    let loopEvIds = null;
    if (norm.loopId) {
      const det = detectCausalLoops(geo);
      const lp = det.byId.get(norm.loopId);
      if (lp) loopEvIds = new Set(lp.eventIds);
    }

    const passes = (ev) => {
      if (activeBookSet) {
        const nonOv = (ev.books || []).filter((b) => !overview.has(b));
        if (nonOv.length) {
          if (!nonOv.some((b) => activeBookSet.has(b))) return false;
        } else if (!norm.includeContext) {
          return false;
        }
      }
      if (trackSet && !trackSet.has(ev.track || ev.region)) return false;
      if (eraSet && !eraSet.has(ev.segment) && !eraSet.has(ev.era)) return false;
      if (loopEvIds && !loopEvIds.has(ev.id)) return false;
      if (actorEvIds && !actorEvIds.has(ev.id)) return false;
      if (norm.domain && ev.t !== undefined && (ev.t < norm.domain[0] - 1e-6 || ev.t > norm.domain[1] + 1e-6)) return false;
      return true;
    };

    const matched = rawEvents.filter(passes);
    return {
      matched,
      matchedIds: new Set(matched.map((e) => e.id)),
      hasActorFilter,
      actorEvIds,
      primaryRibbonIds,
      copresentRibbonIds,
      actorLabels,
      loopEvIds,
    };
  }

  // ── Spotlight / Focus & Dim Flags (`traceEventId`, `actor`, `fitAxes: false` books) ──
  function applySpotlightFlags(geom, geo, norm, filterInfo) {
    const events = geom.events || [];
    const spans = geom.spans || [];
    const links = geom.links || [];
    const ribbons = geom.ribbons || [];

    let focusEventIds = null;
    let focusLinkIdx = null;
    let focusSpanIdx = null;
    let focusRibbonIds = null;

    // 1. Causal chain trace (`traceEventId`)
    if (norm.traceEventId && geom.eventById?.has(norm.traceEventId)) {
      const rootEv = geom.eventById.get(norm.traceEventId);
      focusEventIds = new Set([rootEv.id]);
      focusLinkIdx = new Set();
      const q = [{ id: rootEv.id, depth: 0 }];
      const seen = new Set([rootEv.id]);
      while (q.length) {
        const { id, depth } = q.shift();
        const adj = geom.adjById?.get(id);
        if (!adj) continue;
        for (const l of adj.links) {
          const isNonLinear = l.kind === "bootstrap" || l.kind === "time-loop" || l.kind === "retrograde" || l.kind === "time-jump" || l.kind === "world-hop";
          if (depth >= 2 && !isNonLinear) continue;
          focusLinkIdx.add(l._idx);
          const otherId = l.from === id ? l.to : l.from;
          focusEventIds.add(otherId);
          if (!seen.has(otherId) && (depth < 2 || (isNonLinear && depth < 5))) {
            seen.add(otherId);
            q.push({ id: otherId, depth: depth + 1 });
          }
        }
      }
      focusSpanIdx = new Set();
      for (const s of spans) {
        if (events.some((ev) => focusEventIds.has(ev.id) && (!s.track || ev.track === s.track) && ev.at[0] >= s.x0 - 4 && ev.at[0] <= s.x1 + 4)) {
          focusSpanIdx.add(s._idx);
        }
      }
      focusRibbonIds = new Set();
      for (const sess of geom.sessions || []) {
        if (sess.eventId && focusEventIds.has(sess.eventId)) {
          for (const m of sess.members || []) focusRibbonIds.add(m);
        }
      }
    }
    // 2. Non-refitted filter dimming (`fitAxes: false` with activeBooks / actor / trackIds / loopId)
    else if (!norm.fitAxes && (norm.activeBooks.length > 0 || filterInfo.hasActorFilter || norm.trackIds?.length || norm.activeEras?.length || norm.loopId)) {
      focusEventIds = filterInfo.matchedIds;
      focusLinkIdx = new Set(links.filter((l) => focusEventIds.has(l.from) || focusEventIds.has(l.to)).map((l) => l._idx));
      focusSpanIdx = new Set();
      const bookSet = norm.activeBooks.length ? new Set(norm.activeBooks) : null;
      for (const s of spans) {
        let keep = true;
        if (bookSet && s.books?.length && !s.books.some((b) => bookSet.has(b))) keep = false;
        if (norm.trackIds && s.track && !norm.trackIds.includes(s.track)) keep = false;
        if (filterInfo.hasActorFilter) {
          const foldedActors = new Set(norm.actorList.map(foldStr));
          const hitAct = s.actors?.some((a) => foldedActors.has(foldStr(a)) || foldedActors.has(slugStr(a)));
          const hitEv = events.some((ev) => focusEventIds.has(ev.id) && (!s.track || ev.track === s.track) && ev.at[0] >= s.x0 - 4 && ev.at[0] <= s.x1 + 4);
          if (!hitAct && !hitEv) keep = false;
        }
        if (keep) focusSpanIdx.add(s._idx);
      }
      focusRibbonIds = filterInfo.primaryRibbonIds?.size ? new Set(filterInfo.primaryRibbonIds) : new Set(ribbons.map((r) => r.id));
    }

    // Tag copresent braid ribbons cleanly even when refitted!
    if (filterInfo.hasActorFilter && filterInfo.primaryRibbonIds?.size) {
      for (const rb of ribbons) {
        if (filterInfo.primaryRibbonIds.has(rb.id)) {
          rb._focus = true;
          rb._actorRole = "primary";
        } else if (filterInfo.copresentRibbonIds?.has(rb.id)) {
          rb._actorRole = "copresent";
          rb._dim = true;
        }
      }
    }

    if (focusEventIds) {
      for (const ev of events) {
        ev._focus = focusEventIds.has(ev.id);
        ev._dim = !ev._focus;
      }
      for (const l of links) {
        l._focus = focusLinkIdx.has(l._idx);
        l._dim = !l._focus;
      }
      for (const s of spans) {
        s._focus = focusSpanIdx.has(s._idx);
        s._dim = !s._focus;
      }
      for (const rb of ribbons) {
        if (focusRibbonIds && focusRibbonIds.size) {
          rb._focus = focusRibbonIds.has(rb.id);
          rb._dim = !rb._focus;
        }
      }
      const focusTracks = new Set(events.filter((e) => e._focus && e._trackObj).map((e) => e._trackObj.id));
      geom.focus = {
        eventIds: focusEventIds,
        spanIndices: focusSpanIdx,
        linkIndices: focusLinkIdx,
        ribbonIds: focusRibbonIds || new Set(),
        copresentRibbonIds: filterInfo.copresentRibbonIds || new Set(),
        trackIds: focusTracks,
      };
    } else {
      geom.focus = null;
    }
  }

  // Repeat the ruler's interruption where a reader follows each track.
  // Two clocks have independent breaks, each confined to its own rows.
  function trackBreaks(geom) {
    const wm = geom.warpMeta;
    const dual = wm?.mode === "dilation";
    const bands = [];
    function append(breaks, y0, y1, tag) {
      const rows = geom.tracks.filter(tr => !tag || tr._axisTag === tag);
      for (const { x } of breaks || []) {
        if (x === undefined) continue;
        const ys = rows.map(tr => tr._spineY).filter(y => y > y0 && y < y1);
        bands.push({ x, y0, y1, ys });
      }
    }
    append(geom.scaleBreaks, geom.channels?.top ? geom.channels.top[1] + 4 : 74,
      geom.channels?.bottom ? geom.channels.bottom[0] - 8 : dual ? wm.aBot : 922, dual ? "A" : null);
    if (dual) append(geom.secondaryAxes[0]?.breaks, wm.bTop, wm.bBot, "B");
    return bands;
  }

  const annotationType = { pad: 8, heading: 7.6, size: 7.6, step: 10.2, afterHeading: 10.5 };
  const guideType = { pad: 14, heading: 9, size: 11.2, step: 14, afterHeading: 14 };

  // When a whole stretch of a lane is silent, let the reader see one
  // passage from the cited chronology. Fit it after the events and links
  // so the commentary never displaces evidence or bridges an epoch break.
  function placeChronologyNote(geom, guide, obstacles, softGrid) {
    if (!guide?.refs?.length || geom.annotations.length) return;
    const text = (guide.travel || guide.uncertainty || "").replace(/(\w)'(\w)/g, "$1’$2");
    if (!text) return;
    const title = guide.travel ? "Reading the sequence" : "Where the order is uncertain";
    const wm = geom.warpMeta;
    const bands = [];
    if (wm?.mode === "narrative") {
      // On a story curve the rows are intervals of story time, not tracks.
      const ys = [wm.yTop, ...wm.yBreaks.map(br => br.y), wm.yBottom].sort((a, b) => a - b);
      for (let i = 1; i < ys.length; i++) bands.push([ys[i - 1] + 8, ys[i] - 8]);
    } else {
      for (const tr of geom.tracks) bands.push([tr.yTop, tr.yBottom]);
    }
    const occupied = [...obstacles, ...softGrid.boxes];
    for (const ev of geom.events) {
      const [x0, y0, x1, y1] = ev._hitBox;
      const xs = [x0, x1, ...(ev._xRange || []), ev._xAlt ?? x0];
      occupied.push([Math.min(...xs), y0 - 4, Math.max(...xs), y1 + 4]);
    }
    occupied.push([geom.plotRight, 0, geom.plotRight, world[3]]);
    occupied.sort((a, b) => a[0] - b[0]);
    let best, bestArea = 0;
    for (const [top, bottom] of bands) {
      const cy = (top + bottom) / 2;
      const space = Math.min(bottom - top, 132);
      let left = geom.plotLeft;
      for (const [x0, y0, x1, y1] of occupied) {
        if (y1 <= cy - space / 2 || y0 >= cy + space / 2) continue;
        const gap = x0 - left;
        if (gap > (geom.plotRight - geom.plotLeft) / 3 && gap * space > bestArea) {
          const limit = Math.min(448, gap - 96);
          const lines = wrapMultiLine(text, limit, guideType.size);
          const h = 2 * guideType.pad + guideType.step * lines.length;
          // Cartographer italic runs narrower than the general estimator.
          const widest = Math.max(...lines.map(line => measureText(line, guideType.size, { italic: true })));
          const width = Math.ceil(0.9 * widest + 2 * guideType.pad);
          if (h <= space - 16 && width <= gap - 64) {
            const at = [round((left + x0 - width) / 2), round(cy - h / 2)];
            best = { at, lines, width, h, title, text, refs: guide.refs, _type: guideType, _chronology: true };
            bestArea = gap * space;
          }
        }
        left = Math.max(left, x1);
      }
    }
    if (best) geom.annotations.push(best);
  }

  function populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, guide, opts = null) {
    const softGrid = createSoftGrid(32);
    const evs = geom.events || [];
    const promoteDetail = !!opts?.isRefitted && evs.length > 0 && evs.length <= 44 && evs.some((e) => (e.minZoom ?? 1) > 1);
    for (const ev of evs) ev._effMinZoom = promoteDetail ? 1 : (ev.minZoom ?? 1);
    for (const l of geom.links || []) l._effMinZoom = promoteDetail && (l.minZoom ?? 1) <= 2.2 ? 1 : (l.minZoom ?? 1);

    geom.trackBreaks = trackBreaks(geom);
    for (const { x, y0, y1 } of geom.trackBreaks) {
      softGrid.add(x - 8, y0, x + 8, y1, 170);
    }
    if (geom.warpMeta?.mode === "narrative") {
      for (const yb of geom.warpMeta.yBreaks || []) {
        if (yb.y !== undefined) softGrid.add(geom.plotLeft, yb.y - 7, geom.plotRight, yb.y + 7, 150);
      }
      for (const seg of geom.storyCurve || []) {
        if (seg.pts) softGrid.addPolyline(seg.pts, 3.5, 210, 11);
      }
    } else if (geom.storyCurve?.length) {
      for (const seg of geom.storyCurve) {
        if (seg.pts) softGrid.addPolyline(seg.pts, 3.2, 160, 11);
      }
    }

    for (const s of geom.sessions || []) {
      if ((s.members?.length || 0) >= 2 && s._box) {
        softGrid.add(s._box[0], s._box[1], s._box[2], s._box[3], 65);
      }
    }
    const sessionCenters = (geom.sessions || []).map((s) => [s.cx, s.cy]);
    for (const rb of geom.ribbons || []) {
      const rpts = rb.pts;
      if (!rpts || rpts.length < 2) continue;
      for (let i = 1; i < rpts.length; i++) {
        const a = rpts[i - 1], b = rpts[i];
        const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
        let nearSession = false;
        for (let si = 0; si < sessionCenters.length; si++) {
          const sc = sessionCenters[si];
          const ddx = mx - sc[0], ddy = my - sc[1];
          if (ddx * ddx + ddy * ddy < 169) {
            nearSession = true;
            break;
          }
        }
        if (nearSession) continue;
        const dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]);
        const steep = dy > 6 && dy > dx * 0.45;
        const halfT = steep ? 3.8 : 2.2;
        const wt = steep ? 230 : 70;
        softGrid.add(
          Math.min(a[0], b[0]) - halfT,
          Math.min(a[1], b[1]) - halfT,
          Math.max(a[0], b[0]) + halfT,
          Math.max(a[1], b[1]) + halfT,
          wt,
        );
      }
    }

    for (const sy of geom.synchronies || []) {
      if (sy.x !== undefined && sy.y0 !== undefined && sy.y1 !== undefined) {
        softGrid.add(sy.x - 3.5, sy.y0 + 10, sy.x + 3.5, sy.y1 - 10, 190);
      }
    }
    for (const ch of geom.clockMeta?.chimes || []) {
      if (ch.major && ch.x !== undefined) softGrid.add(ch.x - 2.5, geom.clockMeta.phaseBot, ch.x + 2.5, 920, 85);
    }
    for (const cw of geom.correspondences || []) {
      if (cw.kind === "portal" && cw.pts) softGrid.addPolyline(cw.pts, 3.5, 190, 12);
    }
    for (const dm of geom.dilationMarkers || []) {
      if (dm._box) softGrid.add(dm._box[0], dm._box[1], dm._box[2], dm._box[3], 180);
    }
    const highwayRisers = [];
    for (const l of geom.links || []) {
      if ((l._effMinZoom ?? l.minZoom ?? 1) > 1) continue;
      if (l._highway && l.pts && l.pts.length >= 2) {
        const pStart = l.pts[0], pEnd = l.pts[l.pts.length - 1];
        const yBus = l._yBus;
        if (yBus !== undefined) {
          const syTop = Math.min(pStart[1], yBus), syBot = Math.max(pStart[1], yBus);
          const eyTop = Math.min(pEnd[1], yBus), eyBot = Math.max(pEnd[1], yBus);
          if (syBot - syTop > 10) {
            const trimStart = l._highway === "top" ? [syTop, syBot - 5] : [syTop + 5, syBot];
            highwayRisers.push({ x: pStart[0], y0: trimStart[0], y1: trimStart[1], from: l.from, to: l.to });
          }
          if (eyBot - eyTop > 10) {
            const trimEnd = l._highway === "top" ? [eyTop, eyBot - 5] : [eyTop + 5, eyBot];
            highwayRisers.push({ x: pEnd[0], y0: trimEnd[0], y1: trimEnd[1], from: l.from, to: l.to });
          }
        }
      }
    }
    for (const ra of geom.readingArcs || []) {
      if (ra.pts && ra.pts.length >= 2) softGrid.addPolyline(ra.pts, 2.8, 120, 12);
    }

    const linkSegments = (geom.links || []).map((l) => l.pts).filter((p) => p && p.length >= 2);
    const reserved = placeEventLabels(geom, obstacles, plotBounds, linkSegments, softGrid, highwayRisers);
    if (guide) {
      for (const rs of highwayRisers) softGrid.add(rs.x - 4, rs.y0, rs.x + 4, rs.y1, 360);
      for (const l of geom.links || []) {
        if ((l._effMinZoom ?? l.minZoom ?? 1) > 1 || l._highway || !l.pts || l.pts.length < 2) continue;
        softGrid.addPolyline(l.pts, 2.8, l.kind === "causal" || l.kind === "foreshadow" ? 55 : 115, 13);
      }
      placeChronologyNote(geom, guide, reserved, softGrid);
    }
  }

  // ── Build Cycle Loop Chain for Live Comet Playhead ──
  function buildCycleLoopChain(geom, loopIdOrEventId = null) {
    const links = geom.links || [];
    const events = geom.events || [];
    if (!events.length) return null;
    const evById = geom.eventById || new Map(events.map((e) => [e.id, e]));
    let targetLinks = [];
    let isClosedLoop = false;
    let label = "Causal Chain";

    // Priority 1: explicit loopId from detectedLoops
    const det = geom.detectedLoops || [];
    const matchedLoop = loopIdOrEventId ? det.find((l) => l.id === loopIdOrEventId) : det.find((l) => l.closed) || det[0];
    if (matchedLoop) {
      const idSet = new Set(matchedLoop.eventIds);
      targetLinks = links.filter((l) => idSet.has(l.from) && idSet.has(l.to));
      isClosedLoop = !!matchedLoop.closed;
      label = matchedLoop.label || label;
    }
    // Priority 2: explicit eventId trace
    if (!targetLinks.length && loopIdOrEventId && evById.has(loopIdOrEventId)) {
      const seenL = new Set();
      let cur = loopIdOrEventId;
      for (let step = 0; step < 12; step++) {
        const outs = (geom.adjById?.get(cur)?.out || []).filter((l) => !seenL.has(l));
        if (!outs.length) break;
        const pick = outs.find((l) => l.kind === "bootstrap" || l.kind === "time-loop" || l.kind === "time-jump" || l.kind === "retrograde") || outs[0];
        seenL.add(pick);
        targetLinks.push(pick);
        cur = pick.to;
        if (cur === loopIdOrEventId) {
          isClosedLoop = true;
          break;
        }
      }
      label = evById.get(loopIdOrEventId)?.name || label;
    }
    // Priority 3: all non-linear / feedback links in visible graph
    if (!targetLinks.length) {
      targetLinks = links.filter((l) => l._feedback || LINK_TEMPORAL.has(l.kind));
      if (!targetLinks.length) targetLinks = links.slice(0, 8);
    }
    if (!targetLinks.length) return null;

    // Order hops into a coherent chain
    const ordered = [];
    const used = new Set();
    let curLink = targetLinks.find((l) => l.kind === "bootstrap" || l.kind === "time-loop") || targetLinks[0];
    while (ordered.length < targetLinks.length) {
      if (!curLink || used.has(curLink)) {
        curLink = targetLinks.find((l) => !used.has(l));
        if (!curLink) break;
      }
      used.add(curLink);
      ordered.push(curLink);
      const next = targetLinks.find((l) => !used.has(l) && l.from === curLink.to);
      curLink = next || null;
    }

    const hops = ordered
      .filter((l) => l.pts && l.pts.length >= 2)
      .map((l) => {
        let len = 0;
        const cum = [0];
        for (let i = 1; i < l.pts.length; i++) {
          len += Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]);
          cum.push(len);
        }
        return { fromEv: l.fromEv, toEv: l.toEv, link: l, pts: l.pts, cum, len: Math.max(1, len), kind: l.kind };
      });
    if (!hops.length) return null;
    if (!isClosedLoop && hops.length >= 2 && hops[hops.length - 1].toEv.id === hops[0].fromEv.id) {
      isClosedLoop = true;
    }
    return { label, hops, isClosedLoop };
  }

  function interpPolyline(pts, cum, frac) {
    if (!pts || !pts.length) return [0, 0];
    if (pts.length === 1) return pts[0];
    const total = cum[cum.length - 1] || 1;
    const dist = clamp(frac, 0, 1) * total;
    for (let i = 1; i < pts.length; i++) {
      if (cum[i] >= dist) {
        const segLen = Math.max(1e-6, cum[i] - cum[i - 1]);
        const u = (dist - cum[i - 1]) / segLen;
        return [round(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u), round(pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u)];
      }
    }
    return pts[pts.length - 1];
  }

  function interpBraidRibbonY(rb, x) {
    const pts = rb?.pts;
    if (!pts || pts.length < 2) return null;
    if (x < pts[0][0] - 0.5 || x > pts[pts.length - 1][0] + 0.5) return null;
    let lo = 0, hi = pts.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (pts[mid][0] <= x) lo = mid;
      else hi = mid;
    }
    const a = pts[lo], b = pts[hi];
    const dx = b[0] - a[0];
    const u = Math.abs(dx) < 1e-6 ? 0 : clamp((x - a[0]) / dx, 0, 1);
    return round(a[1] + (b[1] - a[1]) * u);
  }

  // ── Attach Projectors, `eventByName`, `playheadStops`, & `_dynamic` to EVERY `geom` ──
  function attachProjectorsAndStops(geom, geo, norm, extras = {}) {
    const ak = archetypeKey(geo);
    const proj = norm ? norm.projection : canonicalDefaultProjection(geo);
    const events = geom.events || [];
    geom.eventByName = new Map(events.map((e) => [e.name, e]));
    geom.scale = extras.scale || geom.scale || null;
    geom.dialMeta = geom.dialMeta || null;
    geom.readingArcs = geom.readingArcs || [];
    geom.dilationMarkers = geom.dilationMarkers || [];
    geom.harmonicArcs = geom.harmonicArcs || [];
    geom.sccBrackets = geom.sccBrackets || [];
    geom.portalStubs = geom.portalStubs || [];
    geom.emptyState = geom.emptyState || null;

    if (ak === "cycle" && !geom.detectedLoops) {
      geom.detectedLoops = detectCausalLoops(geo).loops;
    }

    // Build archetype/projection projectors for O(N) 60fps samplePlayhead
    const projectors = { archetype: ak, projection: proj, scale: geom.scale };

    if (geom.course) {
      projectors.kind = "path";
    } else if (geom.dialMeta) {
      projectors.kind = "clock-dial";
      projectors.dialMeta = geom.dialMeta;
    } else if (geom.warpMeta?.mode === "narrative" && proj === "curve-2d") {
      const byOrder = [...events].sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
      projectors.kind = "narrative-2d";
      projectors.xScale = geom.warpMeta.xScale;
      projectors.yScale = geom.warpMeta.yScale;
      projectors.byOrder = byOrder;
      projectors.storyCurve = geom.storyCurve || [];
    } else if (geom.warpMeta?.mode === "dilation" && proj === "dual") {
      const dMap = extras.dilationMap || buildDilationMap(geo, geom.warpMeta.scaleA, geom.warpMeta.scaleB, events);
      projectors.kind = "dilation-dual";
      projectors.scaleA = geom.warpMeta.scaleA;
      projectors.scaleB = geom.warpMeta.scaleB;
      projectors.dilationMap = dMap;
    } else if (ak === "clock" && geom.clockMeta?.proj) {
      projectors.kind = "clock-strip";
      projectors.clockProj = geom.clockMeta.proj;
    } else {
      projectors.kind = "linear";
      if (ak === "warp:dilation" && extras.dilationMap) {
        projectors.dilationMap = extras.dilationMap;
        projectors.scaleA = extras.scaleA || null;
        projectors.scaleB = extras.scaleB || null;
      }
      if (ak === "cycle") {
        projectors.loopChain = buildCycleLoopChain(geom, norm?.loopId || null);
      }
    }
    geom.projectors = projectors;

    // Ordered playheadStops matching active projection axis
    let stopEvs = [...events];
    if (geom.course) {
      stopEvs.sort((a, b) => a._way - b._way);
    } else if (proj === "curve-2d" || (ak === "warp:narrative" && proj === "reading")) {
      stopEvs.sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
    } else if (proj === "clock-dial" && geom.dialMeta) {
      stopEvs.sort((a, b) => (a._dialAngle ?? -99) - (b._dialAngle ?? -99));
    } else {
      stopEvs.sort((a, b) => a.at[0] - b.at[0] || (a.t ?? 0) - (b.t ?? 0));
    }
    const nS = stopEvs.length;
    const xL = geom.axis?.xLeft ?? geom.plotLeft;
    const xR = geom.axis?.xRight ?? geom.plotRight;
    const xSpan = Math.max(1, xR - xL);
    geom.playheadStops = stopEvs.map((ev, i) => {
      let sNorm;
      // A long line has more than ten places to stop at, so its measure is not rounded.
      if (geom.course) return { norm: ev._way / geom.course.long, id: ev.id, label: ev.name, sub: conciseDate(ev), t: ev.t, x: ev.at[0], y: ev.at[1] };
      if (proj === "curve-2d") sNorm = nS > 1 ? i / (nS - 1) : 0;
      else if (geom.dialMeta && ev._dialAngle !== undefined) {
        sNorm = clamp((ev._dialAngle - geom.dialMeta.startRad) / Math.max(1e-6, geom.dialMeta.sweepRad), 0, 1);
      } else {
        sNorm = clamp((ev.at[0] - xL) / xSpan, 0, 1);
      }
      return {
        norm: geom.ruled ? sNorm : round(sNorm),
        id: ev.id,
        label: ev.name,
        sub: conciseDate(ev),
        t: ev.t,
        x: ev.at[0],
        y: ev.at[1],
      };
    });

    geom._dynamic = extras.isDynamic ? norm : null;
    geom.dynamicMeta = {
      key: extras.dynKey || "",
      archetype: ak,
      projection: proj,
      isRefitted: !!extras.isRefitted,
      fitAxes: norm ? norm.fitAxes : false,
      domain: extras.domain || (geom.scale ? [geom.scale.minT, geom.scale.maxT] : null),
      fullDomain: extras.fullDomain || null,
      activeBookCount: norm ? norm.activeBooks.length : 0,
      totalBookCount: collectGeoBooks(geo).order.length,
      prunedTrackCount: extras.prunedTrackCount || 0,
      elidedEraCount: extras.elidedEraCount || 0,
      linkFilter: norm ? norm.linkFilter : "all",
      variantDate: norm ? norm.variantDate : false,
      actorLabels: extras.actorLabels || [],
      presetId: norm ? norm.presetId : null,
      emptyState: geom.emptyState,
    };
    geom.dynamic = geom.dynamicMeta;
    return geom;
  }

  // ── Pure O(N) Live Playhead Sampler (`samplePlayhead(geom, playhead)`) ──
  function samplePlayhead(geom, rawPlayhead) {
    if (!geom || rawPlayhead === null || rawPlayhead === undefined) return null;
    const ph = typeof rawPlayhead === "number" ? { norm: rawPlayhead } : rawPlayhead;
    const proj = geom.projectors || { kind: "linear", archetype: geom.archetype || "chronicle", projection: "story" };
    const events = geom.events || [];
    const spans = geom.spans || [];
    const links = geom.links || [];
    const ribbons = geom.ribbons || [];
    const eras = geom.eras || [];

    // Resolve normalized position `norm` ∈ [0..1]
    let norm = Number.isFinite(ph.norm) ? clamp(ph.norm, 0, 1) : null;
    const xL = geom.axis?.xLeft ?? geom.plotLeft ?? 160;
    const xR = geom.axis?.xRight ?? geom.plotRight ?? 1368;
    const xSpan = Math.max(1, xR - xL);

    if (norm === null && ph.eventId && geom.eventById?.has(ph.eventId)) {
      const stop = (geom.playheadStops || []).find((s) => s.id === ph.eventId);
      if (stop) norm = stop.norm;
      else {
        const ev = geom.eventById.get(ph.eventId);
        norm = clamp((ev.at[0] - xL) / xSpan, 0, 1);
      }
    }
    if (norm === null && geom.course && Number.isFinite(ph.t)) {
      norm = [...(geom.playheadStops || [])].sort((a, b) => Math.abs((a.t ?? Infinity) - ph.t) - Math.abs((b.t ?? Infinity) - ph.t))[0]?.norm ?? null;
    }
    if (norm === null && Number.isFinite(ph.x)) {
      norm = clamp((ph.x - xL) / xSpan, 0, 1);
    }
    if (norm === null && Number.isFinite(ph.t)) {
      if (proj.clockProj) {
        const px = proj.clockProj.project(ph.t, false);
        norm = clamp((px - proj.clockProj.mainX0) / Math.max(1, proj.clockProj.mainX1 - proj.clockProj.mainX0), 0, 1);
      } else if (proj.scale) {
        const px = proj.scale.project(ph.t);
        norm = clamp((px - xL) / xSpan, 0, 1);
      } else if (proj.scaleB) {
        const px = proj.scaleB.project(ph.t);
        norm = clamp((px - xL) / xSpan, 0, 1);
      } else {
        norm = 0;
      }
    }
    if (norm === null || !Number.isFinite(norm)) norm = 0;

    // 0. A painted line: a bead that runs along it, from event to event.
    if (proj.kind === "path") {
      const way = norm * geom.course.long, [x, y] = geom.course.at(way), byWay = [...events].sort((a, b) => Math.abs(a._way - way) - Math.abs(b._way - way));
      const nearest = byWay[0] || null, activeEvents = byWay.filter((e) => Math.abs(e._way - way) <= 14), activeLinks = links.filter((l) => activeEvents.includes(l.fromEv) || activeEvents.includes(l.toEv));
      const era = eras.find((e) => e.id === nearest?.era) || null, primaryLabel = conciseDate(nearest) || era?.shortLabel || era?.label || "", secondaryLabel = nearest?.name || "";
      return {
        kind: "path", norm, x, y, xA: null, xB: null, angle: null, way, t: nearest?.t ?? null, primaryLabel, secondaryLabel, deltaLabel: "",
        readout: [primaryLabel, secondaryLabel].filter(Boolean).join(" · "), era, activeEvents, activeSpans: [], activeLinks, crossingLinks: activeLinks,
        activeTracks: activeEvents[0]?._trackObj ? [activeEvents[0]._trackObj] : [], activeRibbons: [], status: "ok",
      };
    }

    // 1. CLOCK DIAL (Polar Rotating Hand)
    if (proj.kind === "clock-dial" && proj.dialMeta) {
      const dm = proj.dialMeta;
      const angle = dm.startRad + norm * dm.sweepRad;
      const t = dm.winT0 + norm * (dm.winT1 - dm.winT0);
      const x = round(dm.cx + Math.cos(angle) * dm.bezelR1);
      const y = round(dm.cy + Math.sin(angle) * dm.bezelR1);
      const angTol = Math.max(0.08, Math.abs(dm.sweepRad) * 0.032);
      const activeEvents = events
        .filter((ev) => ev._dialAngle !== undefined && Math.abs(ev._dialAngle - angle) <= angTol)
        .sort((a, b) => Math.abs(a._dialAngle - angle) - Math.abs(b._dialAngle - angle));
      const activeSpans = spans.filter((s) => s.a0 !== undefined && s.a1 !== undefined && angle >= Math.min(s.a0, s.a1) - 0.02 && angle <= Math.max(s.a0, s.a1) + 0.02);
      const activePhase = (dm.phaseArcs || []).find((p) => angle >= p.a0 - 0.01 && angle <= p.a1 + 0.01) || null;
      const activeTrackSet = new Set();
      for (const ev of activeEvents) if (ev._trackObj) activeTrackSet.add(ev._trackObj);
      for (const s of activeSpans) if (geom.trackById?.has(s.track)) activeTrackSet.add(geom.trackById.get(s.track));
      const activeTracks = [...activeTrackSet];
      const activeLinks = links.filter((l) => activeEvents.includes(l.fromEv) || activeEvents.includes(l.toEv));
      const nearest = activeEvents[0] || events.filter((e) => e._dialAngle !== undefined).sort((a, b) => Math.abs(a._dialAngle - angle) - Math.abs(b._dialAngle - angle))[0] || null;
      const fmtT = dm.formatTime ? dm.formatTime(t) : conciseDate(nearest);
      const primaryLabel = dm.format === "day" && nearest ? conciseDate(nearest) : fmtT;
      const secondaryLabel = activePhase?.label || nearest?.room || nearest?.name || "";
      const deltaLabel = activeTracks.length ? `Simultaneous: ${activeTracks.map((tr) => tr.label).slice(0, 3).join(", ")}` : nearest?.altCalendarDate || "";
      return {
        kind: "clock-dial",
        norm,
        x,
        y,
        xA: null,
        xB: null,
        angle,
        t,
        primaryLabel,
        secondaryLabel,
        deltaLabel,
        readout: [primaryLabel, secondaryLabel].filter(Boolean).join(" · "),
        era: activePhase,
        activeEvents,
        activeSpans,
        activeLinks,
        crossingLinks: activeLinks,
        activeTracks,
        activeRibbons: [],
        status: "ok",
      };
    }

    // 2. WARP:NARRATIVE 2D CURVE (Spline Bead + Dual Crosshairs)
    if (proj.kind === "narrative-2d") {
      const byOrder = proj.byOrder || [];
      const curve = proj.storyCurve || [];
      if (!byOrder.length) {
        return {
          kind: "narrative-2d", norm, x: xL, y: 480, xA: null, xB: null, angle: null,
          primaryLabel: "", secondaryLabel: "", deltaLabel: "", readout: "",
          era: null, activeEvents: [], activeSpans: [], activeLinks: [], crossingLinks: [], activeTracks: [], activeRibbons: [], status: "empty",
        };
      }
      const idxFloat = norm * Math.max(0, byOrder.length - 1);
      const k = Math.min(Math.max(0, byOrder.length - 2), Math.floor(idxFloat));
      const frac = byOrder.length > 1 ? clamp(idxFloat - k, 0, 1) : 0;
      const a = byOrder[k], b = byOrder[Math.min(byOrder.length - 1, k + 1)];
      let px = a.at[0], py = a.at[1], slope = "linear";
      if (a && b && a !== b) {
        const xm = round((a.at[0] + b.at[0]) / 2);
        const u = 1 - frac, u2 = u * u, t2 = frac * frac;
        px = round(u2 * u * a.at[0] + 3 * u2 * frac * xm + 3 * u * t2 * xm + t2 * frac * b.at[0]);
        py = round(u2 * u * a.at[1] + 3 * u2 * frac * a.at[1] + 3 * u * t2 * b.at[1] + t2 * frac * b.at[1]);
        slope = curve[k]?.slope || (b.at[1] - a.at[1] > 22 ? "flashback" : b.at[1] - a.at[1] < -22 ? "forward" : "linear");
      }
      const nearest = frac < 0.5 ? a : b;
      const activeEvents = events.filter((e) => Math.hypot(e.at[0] - px, e.at[1] - py) <= 22);
      if (!activeEvents.length && nearest) activeEvents.push(nearest);
      const era = eras.find((e) => px >= e.xLeft && px <= e.xRight) || null;
      const activeLinks = links.filter((l) => activeEvents.includes(l.fromEv) || activeEvents.includes(l.toEv));
      const activeTracks = nearest?._trackObj ? [nearest._trackObj] : [];
      const primaryLabel = `${era?.shortLabel || era?.label || "Reading"} · #${Math.round(idxFloat) + 1}/${byOrder.length}`;
      const secondaryLabel = conciseDate(nearest) || nearest?.name || "";
      const deltaLabel = slope === "flashback" ? "↺ Flashback" : slope === "forward" ? "↻ Flashforward" : "→ Linear advance";
      return {
        kind: "narrative-2d",
        norm,
        x: px,
        y: py,
        xA: null,
        xB: null,
        angle: null,
        curveIndex: k,
        curveFrac: frac,
        slope,
        primaryLabel,
        secondaryLabel,
        deltaLabel,
        readout: [primaryLabel, secondaryLabel, deltaLabel].filter(Boolean).join(" · "),
        era,
        activeEvents,
        activeSpans: [],
        activeLinks,
        crossingLinks: activeLinks,
        activeTracks,
        activeRibbons: [],
        status: "ok",
      };
    }

    // 3. WARP:DILATION DUAL CLOCKS (3-Piece Warped Plumb-Line)
    if (proj.kind === "dilation-dual" && proj.dilationMap) {
      const sample = proj.dilationMap.sampleAtU(norm);
      const xA = sample.xA;
      const xB = sample.xB;
      const wm = geom.warpMeta;
      const ym = wm ? round((wm.aBot + wm.bTop) / 2) : 440;
      const aEvs = events.filter((e) => e._trackObj?._axisTag === "A");
      const bEvs = events.filter((e) => e._trackObj?._axisTag !== "A");
      const nearA = aEvs.filter((e) => Math.abs(e.at[0] - xA) <= 18).sort((a, b) => Math.abs(a.at[0] - xA) - Math.abs(b.at[0] - xA));
      const nearB = bEvs.filter((e) => Math.abs(e.at[0] - xB) <= 18).sort((a, b) => Math.abs(a.at[0] - xB) - Math.abs(b.at[0] - xB));
      const closestA = nearA[0] || aEvs.sort((a, b) => Math.abs(a.at[0] - xA) - Math.abs(b.at[0] - xA))[0] || null;
      const closestB = nearB[0] || bEvs.sort((a, b) => Math.abs(a.at[0] - xB) - Math.abs(b.at[0] - xB))[0] || null;
      const activeEvents = [...nearA, ...nearB];
      const activeSpans = spans.filter((s) => {
        const tr = geom.trackById?.get(s.track);
        const cx = tr?._axisTag === "A" ? xA : xB;
        return cx >= s.x0 && cx <= s.x1;
      });
      const activeBand =
        (geom.correspondences || []).find((cw) => cw.kind === "dilation-band" && cw.spanA && cw.spanB && sample.tB >= Math.min(cw.spanB[0], cw.spanB[1]) - 1 && sample.tB <= Math.max(cw.spanB[0], cw.spanB[1]) + 1) ||
        null;
      const activeLinks = links.filter((l) => activeEvents.includes(l.fromEv) || activeEvents.includes(l.toEv));
      const activeTracks = [...new Set(activeEvents.map((e) => e._trackObj).filter(Boolean))];
      const aLbl = shortAxisTitle(wm?.aLabel, "Clock A");
      const bLbl = shortAxisTitle(wm?.bLabel, "Clock B");
      const valA = sample.status === "clock-a-ended" ? "Ended" : closestA?.properLabel || conciseDate(closestA) || "";
      const valB = closestB?.worldLabel || conciseDate(closestB) || "";
      const primaryLabel = `${aLbl}: ${valA}`;
      const secondaryLabel = `${bLbl}: ${valB}`;
      const deltaLabel =
        sample.status === "clock-a-ended"
          ? `${aLbl} ended — ${bLbl} continues`
          : activeBand?.ratioLabel || sample.ratioLabel || "";
      return {
        kind: "dilation-dual",
        norm,
        x: round((xA + xB) / 2),
        y: ym,
        xA,
        xB,
        angle: null,
        activeBand,
        primaryLabel,
        secondaryLabel,
        deltaLabel,
        readout: [primaryLabel, secondaryLabel, deltaLabel].filter(Boolean).join(" ↔ "),
        era: null,
        activeEvents,
        activeSpans,
        activeLinks,
        crossingLinks: activeLinks,
        activeTracks,
        activeRibbons: [],
        status: sample.status,
      };
    }

    // 4. CYCLE LOOP COMET MODE (in causal-loop, active loopId, or explicit playhead.mode === "loop")
    const wantCycleLoop =
      proj.archetype === "cycle" &&
      (proj.projection === "causal-loop" || !!geom._dynamic?.loopId || ph.mode === "loop" || !!ph.loopChainId);
    if (wantCycleLoop) {
      const chain = ph.loopChainId ? buildCycleLoopChain(geom, ph.loopChainId) : proj.loopChain || buildCycleLoopChain(geom, geom._dynamic?.loopId);
      if (chain && chain.hops.length) {
        const nH = chain.hops.length;
        const pos = norm * nH;
        const hopIdx = Math.min(nH - 1, Math.floor(pos));
        const hopFrac = clamp(pos - hopIdx, 0, 1);
        const hop = chain.hops[hopIdx];
        const pt = interpPolyline(hop.pts, hop.cum, hopFrac);
        const activeEvents = [hop.fromEv, hop.toEv];
        const activeTracks = [...new Set(activeEvents.map((e) => e._trackObj).filter(Boolean))];
        const primaryLabel = `Step ${hopIdx + 1}/${nH} · ${hop.link.shortLabel || hop.link.label || hop.kind}`;
        const secondaryLabel = `${hop.fromEv.name} → ${hop.toEv.name}`;
        const deltaLabel = chain.isClosedLoop ? `∞ ${chain.label}` : chain.label;
        return {
          kind: "cycle-loop",
          norm,
          x: pt[0],
          y: pt[1],
          xA: null,
          xB: null,
          angle: null,
          loopChain: chain,
          loopHopIndex: hopIdx,
          loopHopFrac: hopFrac,
          primaryLabel,
          secondaryLabel,
          deltaLabel,
          readout: [primaryLabel, secondaryLabel].filter(Boolean).join(" · "),
          era: eras.find((e) => pt[0] >= e.xLeft && pt[0] <= e.xRight) || null,
          activeEvents,
          activeSpans: [],
          activeLinks: [hop.link],
          crossingLinks: [hop.link],
          activeTracks,
          activeRibbons: [],
          status: "ok",
        };
      }
    }

    // 5. LINEAR / BRAID / READING / CLOCK-STRIP / UNROLLED / CLOCK-A / CLOCK-B
    const x = round(xL + norm * xSpan);
    let t = null;
    let invSeg = null;
    if (proj.clockProj) {
      const inv = proj.clockProj.invert(x);
      t = inv.t;
    } else if (proj.scale) {
      const inv = proj.scale.invert(x);
      t = inv.t;
      invSeg = inv.segment;
    }
    const era =
      eras.find((e) => x >= e.xLeft && x <= e.xRight) ||
      (geom.clockMeta?.phases || []).find((p) => x >= p.x0 && x <= p.x1) ||
      null;

    // On a true ruler, closely spaced scenes still happen separately. A
    // shared instant lights both witnesses, with the chosen speaker first.
    const snapPx = geom.ruled ? 0.05 : 16;
    const activeEvents = events
      .filter((e) => Math.abs(e.at[0] - x) <= snapPx || (e._xRange && x >= Math.min(e._xRange[0], e._xRange[1]) && x <= Math.max(e._xRange[0], e._xRange[1])))
      .sort((a, b) => Math.abs(a.at[0] - x) - Math.abs(b.at[0] - x));
    if (geom.ruled && ph.eventId && activeEvents.length > 1) {
      const focus = activeEvents.findIndex((e) => e.id === ph.eventId);
      if (focus > 0) activeEvents.unshift(...activeEvents.splice(focus, 1));
    }
    const nearestEv =
      activeEvents[0] ||
      [...events].sort((a, b) => Math.abs(a.at[0] - x) - Math.abs(b.at[0] - x))[0] ||
      null;
    const activeSpans = spans.filter((s) => x >= s.x0 && x <= s.x1);
    const activeLinks = links.filter((l) => {
      const lx0 = Math.min(l.fromEv.at[0], l.toEv.at[0]);
      const lx1 = Math.max(l.fromEv.at[0], l.toEv.at[0]);
      return x >= lx0 && x <= lx1;
    });
    const activeRibbons = [];
    for (const rb of ribbons) {
      const ry = interpBraidRibbonY(rb, x);
      if (ry !== null) activeRibbons.push({ ribbon: rb, y: ry });
    }
    const activeTrackSet = new Set();
    for (const ev of activeEvents) if (ev._trackObj) activeTrackSet.add(ev._trackObj);
    for (const s of activeSpans) if (geom.trackById?.has(s.track)) activeTrackSet.add(geom.trackById.get(s.track));
    const activeTracks = [...activeTrackSet];

    let primaryLabel = "";
    let secondaryLabel = "";
    let deltaLabel = "";
    if (proj.clockProj && (geom.clockMeta?.format === "HH:MM" || geom.clockMeta?.format === "letter")) {
      primaryLabel = proj.clockProj.formatTime(t);
      secondaryLabel = era?.label || nearestEv?.name || "";
      deltaLabel = nearestEv?.altCalendarDate || (activeTracks.length > 1 ? `${activeTracks.length} simultaneous` : "");
    } else if (proj.projection === "reading") {
      primaryLabel = era?.shortLabel || era?.label || "Reading";
      secondaryLabel = nearestEv ? `${conciseDate(nearestEv)} · ${nearestEv.name}` : "";
    } else if (proj.dilationMap && (proj.projection === "clock-a" || proj.projection === "clock-b")) {
      primaryLabel = conciseDate(nearestEv) || era?.label || "";
      if (proj.projection === "clock-a" && t !== null) {
        const m = proj.dilationMap.mapAtoB(t, invSeg?.id);
        secondaryLabel = m.ratioLabel || nearestEv?.worldLabel || nearestEv?.name || "";
      } else if (proj.projection === "clock-b" && t !== null) {
        const m = proj.dilationMap.mapBtoA(t, invSeg?.id);
        secondaryLabel = m.ratioLabel || nearestEv?.properLabel || nearestEv?.name || "";
      }
    } else {
      primaryLabel = conciseDate(nearestEv) || era?.shortLabel || era?.label || "";
      secondaryLabel = era?.shortLabel || era?.label || nearestEv?.name || "";
      if (primaryLabel === secondaryLabel) secondaryLabel = nearestEv?.name || "";
      if (activeRibbons.length) deltaLabel = `${activeRibbons.length} active threads`;
    }

    const axisY = geom.axis?.y ?? 132;
    return {
      kind: "linear",
      norm,
      x,
      y: activeEvents[0]?.at?.[1] ?? axisY,
      xA: null,
      xB: null,
      angle: null,
      t,
      primaryLabel,
      secondaryLabel,
      deltaLabel,
      readout: [primaryLabel, secondaryLabel].filter(Boolean).join(" · "),
      era,
      activeEvents,
      activeSpans,
      activeLinks,
      crossingLinks: activeLinks,
      activeTracks,
      activeRibbons,
      status: "ok",
    };
  }

  // ── Shared Dynamic Track Vertical Allocator & Span Packer ──
  function layoutDynamicTracks(rawTracks, eventsList, spansList, sessionsList, tracksTop, tracksBot, PLOT_LEFT, PLOT_RIGHT, RAIL_LEFT, RAIL_RIGHT, opts = {}) {
    const prune = !!opts.pruneEmpty;
    const isBraid = !!opts.isBraid;
    const evCount = new Map();
    for (const ev of eventsList) {
      const k = ev.track || ev.region;
      evCount.set(k, (evCount.get(k) || 0) + 1);
    }
    const spCount = new Map();
    for (const sp of spansList) spCount.set(sp.track, (spCount.get(sp.track) || 0) + 1);
    const sessCount = new Map();
    if (isBraid) {
      for (const s of sessionsList || []) sessCount.set(s.region, (sessCount.get(s.region) || 0) + 1);
    }
    let kept = rawTracks;
    if (prune) {
      kept = rawTracks.filter((tr) => (evCount.get(tr.id) || 0) > 0 || (spCount.get(tr.id) || 0) > 0 || (sessCount.get(tr.id) || 0) > 0);
      if (!kept.length) kept = rawTracks.slice(0, 1);
    }
    const gap = kept.length >= 6 ? 5 : 7;
    const availH = Math.max(48, tracksBot - tracksTop - Math.max(0, kept.length - 1) * gap);
    const weights = kept.map((tr) => {
      const baseW = tr.weight > 0 ? tr.weight : 1.0;
      return baseW + (evCount.get(tr.id) || 0) * 0.11 + Math.min(3, spCount.get(tr.id) || 0) * 0.25;
    });
    const wSum = weights.reduce((a, b) => a + b, 0) || 1;
    let cy = tracksTop;
    const tracks = kept.map((tr, i) => {
      const h = (availH * weights[i]) / wSum;
      const yt = round(cy);
      const yb = i === kept.length - 1 ? tracksBot : round(cy + h);
      cy += h + gap;
      const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
      return {
        ...tr,
        _idx: i,
        xLeft: PLOT_LEFT,
        xRight: PLOT_RIGHT,
        yTop: yt,
        yBottom: yb,
        _railLabel: rail.lines,
        _railSub: rail.subLines,
        _railFontSize: rail.fontSize,
        _railTracking: rail.tracking,
      };
    });
    return { tracks, prunedTrackCount: Math.max(0, rawTracks.length - tracks.length) };
  }

  function buildEmptyStateGeom(geo, norm, dynKey, reason, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT) {
    const geom = {
      archetype: geo.archetype || "chronicle",
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis: { y: 132, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: geo.axis?.label || "", ticks: [], secondaryTicks: [] },
      secondaryAxes: [],
      scaleBreaks: [],
      eras: [],
      tracks: [],
      trackById: new Map(),
      spans: [],
      events: [],
      eventById: new Map(),
      links: [],
      ribbons: [],
      sessions: [],
      synchronies: [],
      correspondences: [],
      channels: null,
      clockMeta: null,
      warpMeta: null,
      storyCurve: [],
      annotations: [],
      diagramStops: new Set(),
      adjById: new Map(),
      emptyState: { reason },
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    return attachProjectorsAndStops(geom, geo, norm, { isDynamic: true, dynKey, isRefitted: true });
  }

  // ── Dynamic Sub-Engine 1: Universal Reading-Order Projection (Chronicle / Braid / Cycle / Clock / Warp:Dilation) ──
  function prepareUniversalReading(geo, rawEvents, norm, filterInfo, context, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey) {
    const archetype = geo.archetype || "chronicle";
    const isBraid = archetype === "braid" && (geo.ribbons?.length || geo.sessions?.length);
    const activeEvs = norm.fitAxes ? filterInfo.matched : rawEvents;
    if (!activeEvs.length) {
      return buildEmptyStateGeom(geo, norm, dynKey, "No events match the active filter in Reading Order.", RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT);
    }

    const bookSeq = resolveBookOrder(geo, norm, context);
    const bookIndexMap = new Map(bookSeq.map((b, i) => [b, i]));
    const overview = getOverviewBooks(geo, context);

    // Optional Arc-route stop sequence from context.books (gives exact narrative order on cycle/chronicle!)
    const routeStopRank = new Map();
    if (context?.books?.length) {
      let rSeq = 0;
      for (const bk of context.books) {
        if (!bk || bk.unit === "overview") continue;
        const stops = bk.routes?.[0]?.stops || [];
        for (const st of stops) {
          const nm = typeof st === "string" ? st : st?.name || st?.place;
          if (nm && !routeStopRank.has(nm)) routeStopRank.set(nm, rSeq++);
        }
      }
    }

    // Assign deterministic reading key to every active event
    const annotated = activeEvs.map((ev, i) => {
      const nonOvBooks = (ev.books || []).filter((b) => !overview.has(b));
      let bIdx = Infinity;
      for (const b of nonOvBooks) {
        if (bookIndexMap.has(b) && bookIndexMap.get(b) < bIdx) bIdx = bookIndexMap.get(b);
      }
      if (!Number.isFinite(bIdx)) bIdx = -1;
      const locOrd = parseLocatorOrder(ev.locator);
      const explicitOrd = ev.readingOrder !== undefined ? ev.readingOrder : ev.order !== undefined ? ev.order : null;
      const routeOrd = routeStopRank.has(ev.name) ? routeStopRank.get(ev.name) : null;
      return { ev, origIdx: ev._origIdx ?? i, bIdx, locOrd, explicitOrd, routeOrd };
    });

    // Check chapter-locator density per book
    const locFracByBook = new Map();
    for (const item of annotated) {
      const cur = locFracByBook.get(item.bIdx) || { n: 0, has: 0 };
      cur.n++;
      if (item.locOrd !== null) cur.has++;
      locFracByBook.set(item.bIdx, cur);
    }

    annotated.sort((a, b) => {
      if (a.explicitOrd !== null && b.explicitOrd !== null) {
        return a.explicitOrd - b.explicitOrd || (a.ev.t ?? 0) - (b.ev.t ?? 0) || a.origIdx - b.origIdx;
      }
      if (a.bIdx !== b.bIdx) return a.bIdx - b.bIdx;
      const lf = locFracByBook.get(a.bIdx);
      if (lf && lf.has / Math.max(1, lf.n) >= 0.5) {
        const la = a.locOrd ?? 5000, lb = b.locOrd ?? 5000;
        if (la !== lb) return la - lb;
      }
      if (a.routeOrd !== null && b.routeOrd !== null && a.routeOrd !== b.routeOrd) return a.routeOrd - b.routeOrd;
      return a.origIdx - b.origIdx || (a.ev.t ?? 0) - (b.ev.t ?? 0);
    });

    // Build Volume / Volume-Group / Chapter-Act bands
    const segDefs = [];
    const eraDefs = [];
    const readTicks = [];
    const hasExplicitSegs = annotated.every((a) => !!a.ev.readingSegment);
    const activeBookIndices = [...new Set(annotated.map((a) => a.bIdx))].sort((a, b) => a - b);
    const nonContextBookIndices = activeBookIndices.filter((bi) => bi >= 0);

    const assignBandCoords = (items, segId, tBase) => {
      const m = items.length;
      for (let j = 0; j < m; j++) {
        items[j]._readSegId = segId;
        items[j]._readT = tBase + (m === 1 ? 50 : 8 + (j / (m - 1)) * 84);
      }
    };

    if (hasExplicitSegs) {
      const groups = new Map();
      const orderKeys = [];
      for (const item of annotated) {
        const k = item.ev.readingSegment;
        if (!groups.has(k)) {
          groups.set(k, []);
          orderKeys.push(k);
        }
        groups.get(k).push(item);
      }
      orderKeys.forEach((k, gi) => {
        const items = groups.get(k);
        const segId = `read-seg-${gi}`;
        const t0 = gi * 100, t1 = (gi + 1) * 100;
        assignBandCoords(items, segId, t0);
        segDefs.push({ id: segId, t0, t1, weight: clamp(0.75 + Math.sqrt(items.length) * 0.65, 0.9, 3.2), mode: "linear", breakAfter: false });
        eraDefs.push({ id: segId, segment: segId, t0, t1, label: k, dates: `${items.length} scenes` });
      });
    } else if (nonContextBookIndices.length >= 2) {
      // Multi-book: group into 6..8 bands if > 10 volumes (Malazan / Elderlings), else 1 band per volume!
      const bands = [];
      if (activeBookIndices.includes(-1)) {
        bands.push({ label: "Prologue / Lore", items: annotated.filter((a) => a.bIdx === -1), books: [] });
      }
      if (nonContextBookIndices.length > 10) {
        const perGroup = Math.ceil(nonContextBookIndices.length / 7);
        for (let g = 0; g < nonContextBookIndices.length; g += perGroup) {
          const slice = nonContextBookIndices.slice(g, g + perGroup);
          const sliceSet = new Set(slice);
          const b0 = slice[0] + 1, b1 = slice[slice.length - 1] + 1;
          bands.push({
            label: b0 === b1 ? bookSeq[slice[0]] : `Vols. ${b0}–${b1}`,
            items: annotated.filter((a) => sliceSet.has(a.bIdx)),
            books: slice.map((bi) => bookSeq[bi]),
          });
        }
      } else {
        for (const bi of nonContextBookIndices) {
          bands.push({
            label: bookSeq[bi] || `Vol. ${bi + 1}`,
            items: annotated.filter((a) => a.bIdx === bi),
            books: [bookSeq[bi]],
          });
        }
      }
      bands.forEach((bd, gi) => {
        if (!bd.items.length) return;
        const segId = `read-bk-${gi}`;
        const t0 = gi * 100, t1 = (gi + 1) * 100;
        assignBandCoords(bd.items, segId, t0);
        segDefs.push({ id: segId, t0, t1, weight: clamp(0.75 + Math.sqrt(bd.items.length) * 0.65, 0.9, 3.2), mode: "linear", breakAfter: false });
        const d0 = conciseDate(bd.items[0].ev);
        const d1 = conciseDate(bd.items[bd.items.length - 1].ev);
        const dates = d0 && d1 && d0 !== d1 ? `${d0} → ${d1}` : `${bd.items.length} scenes`;
        eraDefs.push({ id: segId, segment: segId, t0, t1, label: bd.label, dates });
        readTicks.push({ t: t0 + 8, segment: segId, label: bd.books.length === 1 ? `Vol. ${gi + 1}` : bd.label, major: true });
      });
    } else {
      // Single-book: partition into 4–6 balanced chapter / act columns!
      const N = annotated.length;
      const K = clamp(Math.round(N / 7), 1, Math.min(6, N));
      const perBand = Math.ceil(N / K);
      for (let gi = 0; gi < K; gi++) {
        const items = annotated.slice(gi * perBand, (gi + 1) * perBand);
        if (!items.length) continue;
        const segId = `read-act-${gi}`;
        const t0 = gi * 100, t1 = (gi + 1) * 100;
        assignBandCoords(items, segId, t0);
        segDefs.push({ id: segId, t0, t1, weight: clamp(0.8 + Math.sqrt(items.length) * 0.5, 0.9, 2.4), mode: "linear", breakAfter: false });
        const locs = items.map((it) => it.locOrd).filter((v) => v !== null && v > 0 && v < 9000);
        const label =
          locs.length >= 2
            ? `Ch. ${Math.min(...locs)}–${Math.max(...locs)}`
            : locs.length === 1
              ? `Ch. ${locs[0]}`
              : `Part ${gi + 1}`;
        const d0 = conciseDate(items[0].ev), d1 = conciseDate(items[items.length - 1].ev);
        eraDefs.push({ id: segId, segment: segId, t0, t1, label, dates: d0 && d1 && d0 !== d1 ? `${d0} → ${d1}` : `${items.length} scenes` });
        readTicks.push({ t: t0 + 8, segment: segId, label, major: true });
      }
    }

    const readScaleSpec = { unit: "reading", segments: segDefs };
    const readScale = createScale(readScaleSpec, PLOT_LEFT, PLOT_RIGHT, false, { minSegW: 96 });
    const eraTop = 72, axisY = 132, tracksTop = 156, tracksBot = 922;
    const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
    const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

    const eras = eraDefs.map((e, i) => {
      const seg = readScale.byId.get(e.segment);
      const xL = seg ? seg.p0 : PLOT_LEFT;
      const xR = seg ? seg.p1 : PLOT_RIGHT;
      return { ...e, _idx: i, xLeft: xL, xRight: xR, yTop: eraTop, yBottom: tracksBot, _hdr: fitColumnHeader(e.label, xR - xL, 8.6, 6.4) };
    });

    const rawTracks = (isBraid && geo.regions?.length ? geo.regions : geo.tracks) || [];
    const filteredTracks = norm.trackIds ? rawTracks.filter((t) => norm.trackIds.includes(t.id)) : rawTracks;
    const { tracks, prunedTrackCount } = layoutDynamicTracks(
      filteredTracks.length ? filteredTracks : rawTracks,
      activeEvs,
      [],
      [],
      tracksTop,
      tracksBot,
      PLOT_LEFT,
      PLOT_RIGHT,
      RAIL_LEFT,
      RAIL_RIGHT,
      { pruneEmpty: norm.fitAxes, isBraid },
    );
    const trackById = new Map(tracks.map((t) => [t.id, t]));
    for (const tr of tracks) tr._spineY = round(tr.yTop + (tr.yBottom - tr.yTop) * 0.52);

    // Project events in reading order
    const evByTrack = new Map(tracks.map((t) => [t.id, []]));
    const events = annotated.map((item, idx) => {
      const ev = item.ev;
      const tr = trackById.get(ev.track || ev.region) || tracks[0] || null;
      const x = readScale.project(item._readT, item._readSegId);
      const y = tr ? tr._spineY : 480;
      const out = {
        ...ev,
        _idx: idx,
        _readT: item._readT,
        _readSegId: item._readSegId,
        at: [round(x), round(y)],
        _trackObj: tr,
        _labelEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
        _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
      };
      if (tr) evByTrack.get(tr.id).push(out);
      return out;
    });

    // De-clump near-simultaneous reading events on same track
    for (const tr of tracks) {
      const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
      for (let i = 1; i < list.length; i++) {
        const prev = list[i - 1], cur = list[i];
        if (Math.abs(cur.at[0] - prev.at[0]) < 14 && Math.abs(cur.at[1] - prev.at[1]) < 12) {
          const shift = prev.at[1] <= tr._spineY ? 14 : -14;
          cur.at[1] = round(clamp(tr._spineY + shift, tr.yTop + 14, tr.yBottom - 14));
        }
      }
    }

    // Spans in reading order (only spans with explicit readingRange OR >=1 matching event on track!)
    const spans = [];
    const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
    for (let i = 0; i < (geo.spans || []).length; i++) {
      const s = geo.spans[i];
      const tr = trackById.get(s.track);
      if (!tr) continue;
      let sx0 = null, sx1 = null;
      if (Array.isArray(s.readingRange) && s.readingRange.length === 2) {
        sx0 = readScale.project(s.readingRange[0]);
        sx1 = readScale.project(s.readingRange[1]);
      } else {
        const matchedEvs = events.filter((ev) => {
          if ((ev.track || ev.region) !== s.track) return false;
          if (s.books?.length && ev.books?.length && !ev.books.some((b) => s.books.includes(b))) return false;
          return ev.t !== undefined && s.t0 !== undefined && s.t1 !== undefined && ev.t >= s.t0 - 2 && ev.t <= s.t1 + 2;
        });
        if (matchedEvs.length) {
          sx0 = clamp(Math.min(...matchedEvs.map((e) => e.at[0])) - 8, PLOT_LEFT + 4, PLOT_RIGHT - 12);
          sx1 = clamp(Math.max(...matchedEvs.map((e) => e.at[0])) + 8, sx0 + 10, PLOT_RIGHT - 4);
        }
      }
      if (sx0 === null || sx1 === null) continue;
      const spItem = { ...s, _idx: i, x0: round(Math.min(sx0, sx1)), x1: round(Math.max(sx0, sx1, Math.min(sx0, sx1) + 8)) };
      spans.push(spItem);
      spansByTrack.get(tr.id).push(spItem);
    }
    for (const tr of tracks) {
      const spList = spansByTrack.get(tr.id) || [];
      const reservedSpanH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, []);
      tr._spanZoneH = reservedSpanH;
      if (reservedSpanH > 0) {
        const usableBot = Math.max(tr.yTop + 26, tr.yBottom - reservedSpanH);
        const newSpine = round(tr.yTop + (usableBot - tr.yTop) * 0.52);
        const dySpine = newSpine - tr._spineY;
        tr._spineY = newSpine;
        for (const ev of evByTrack.get(tr.id) || []) {
          ev.at[1] = round(clamp(ev.at[1] + dySpine, tr.yTop + 12, usableBot - 12));
          ev._labelEnv = [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, usableBot - 2)];
        }
      }
      for (const s of spList) obstacles.push(s._box);
    }

    // Braid ribbons re-woven strictly monotonically in reading order!
    let ribbons = [];
    let sessions = [];
    if (isBraid) {
      const evIds = new Set(events.map((e) => e.id));
      let activeSessions = (geo.sessions || []).filter((s) => (s.eventId ? evIds.has(s.eventId) : trackById.has(s.region)));
      let activeRibbons = geo.ribbons || [];
      if (filterInfo.hasActorFilter && filterInfo.primaryRibbonIds?.size) {
        const keepR = new Set([...filterInfo.primaryRibbonIds, ...(filterInfo.copresentRibbonIds || [])]);
        activeRibbons = activeRibbons.filter((r) => keepR.has(r.id));
      } else if (norm.fitAxes) {
        const usedR = new Set();
        for (const s of activeSessions) for (const m of s.members || []) usedR.add(m);
        activeRibbons = activeRibbons.filter((r) => usedR.has(r.id));
      }
      const keepRSet = new Set(activeRibbons.map((r) => r.id));
      activeSessions = activeSessions.map((s) => ({ ...s, members: (s.members || []).filter((m) => keepRSet.has(m)) })).filter((s) => s.members.length > 0);
      const res = layoutBraid(geo, readScale, tracks, events, PLOT_LEFT, PLOT_RIGHT, tracksTop, tracksBot, {
        ribbons: activeRibbons,
        sessions: activeSessions,
        readingMode: true,
        isRefitted: true,
      });
      ribbons = res.ribbons;
      sessions = res.sessions;
    }

    // Links + Synthesized Temporal-Jump Arcs (flashbacks & major leaps!)
    const eventById = new Map(events.map((e) => [e.id, e]));
    const authoredPairs = new Set();
    const rawLinks = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from);
        const toEv = eventById.get(l.to);
        if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
        authoredPairs.add(`${l.from}->${l.to}`);
        return { ...l, _idx: idx, fromEv, toEv };
      })
      .filter(Boolean);

    if (norm.linkFilter === "all" || norm.linkFilter === "temporal") {
      const origSegOrder = new Map((geo.scale?.segments || []).map((s, i) => [s.id, i]));
      const synJumps = [];
      for (let i = 1; i < events.length; i++) {
        const prev = events[i - 1], cur = events[i];
        if (authoredPairs.has(`${prev.id}->${cur.id}`)) continue;
        if (prev.t === undefined || cur.t === undefined) continue;
        const sPrev = origSegOrder.get(prev.segment);
        const sCur = origSegOrder.get(cur.segment);
        const dt = cur.t - prev.t;
        if (dt < -18 || (sPrev !== undefined && sCur !== undefined && sCur < sPrev)) {
          synJumps.push({
            from: prev.id,
            to: cur.id,
            fromEv: prev,
            toEv: cur,
            kind: "retrograde",
            label: `Flashback · ${conciseDate(cur)}`,
            _syntheticReadingJump: true,
            _mag: Math.abs(dt) + (sPrev !== undefined && sCur !== undefined ? (sPrev - sCur) * 100 : 0),
          });
        } else if (sPrev !== undefined && sCur !== undefined && sCur > sPrev + 1) {
          synJumps.push({
            from: prev.id,
            to: cur.id,
            fromEv: prev,
            toEv: cur,
            kind: "time-jump",
            label: `Leap → ${conciseDate(cur)}`,
            _syntheticReadingJump: true,
            _mag: Math.abs(dt) + (sCur - sPrev) * 100,
          });
        }
      }
      synJumps.sort((a, b) => b._mag - a._mag);
      synJumps.slice(0, 10).forEach((sj, si) => {
        rawLinks.push({ ...sj, _idx: 10000 + si });
      });
    }

    const links = rawLinks.map((l) => Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l)));
    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of links) {
      adjById.get(l.fromEv.id)?.links.push(l);
      adjById.get(l.fromEv.id)?.out.push(l);
      if (l.toEv.id !== l.fromEv.id) {
        adjById.get(l.toEv.id)?.links.push(l);
        adjById.get(l.toEv.id)?.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    const ticks = buildDynamicTicks(readTicks, readScale, events, { useReadT: true });
    const axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: "Reading Order →", ticks, secondaryTicks: [] };

    const geom = {
      archetype,
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes: [],
      scaleBreaks: readScale.breaks,
      eras,
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      ribbons,
      sessions,
      synchronies: [],
      correspondences: [],
      channels: null,
      clockMeta: null,
      warpMeta: null,
      storyCurve: [],
      annotations: [],
      diagramStops: new Set(events.map((e) => e.name)),
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };

    applySpotlightFlags(geom, geo, norm, filterInfo);
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: true });
    return attachProjectorsAndStops(geom, geo, norm, {
      scale: readScale,
      isDynamic: true,
      dynKey,
      isRefitted: true,
      prunedTrackCount,
      actorLabels: filterInfo.actorLabels,
    });
  }

  // ── Dynamic Sub-Engine 2: `warp:narrative` (`curve-2d`, `story`, `reading`) ──
  function prepareWarpNarrativeDynamic(geo, rawEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey) {
    const wSpec = geo.warp;
    const proj = norm.projection;
    const activeEvs = norm.fitAxes ? filterInfo.matched : rawEvents;
    if (!activeEvs.length) {
      return buildEmptyStateGeom(geo, norm, dynKey, "No narrative events match the active filter.", RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT);
    }

    const readSpec = wSpec.readingScale || geo.scale;
    const storySpec = wSpec.storyScale;
    const shouldTighten = norm.fitAxes && (activeEvs.length < rawEvents.length || !!norm.domain);

    // Helper: label a story segment using wSpec.storyTicks or active events
    const storySegLabel = (seg) => {
      const baseId = seg._origId || seg.id;
      const tk = (wSpec.storyTicks || []).find((t) => t.segment === baseId || (t.t >= Math.min(seg.t0, seg.t1) - 1 && t.t <= Math.max(seg.t0, seg.t1) + 1));
      if (tk?.label) return tk.label;
      const ev = activeEvs.find((e) => (e.segment || e.era) === baseId);
      if (ev) return conciseDate(ev);
      return String(baseId || "Era").replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    };

    // ─── PROJECTION A: `curve-2d` (Dual X + Y Tightening!) ───
    if (proj === "curve-2d") {
      const xTight = shouldTighten
        ? tightenScale(readSpec, activeEvs.map((e) => ({ t: e.order, segId: e.orderSegment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, invert: false, allowOutlierSplit: false })
        : null;
      const yTight = shouldTighten
        ? tightenScale(storySpec, activeEvs.map((e) => ({ t: e.t, segId: e.segment || e.era, narrativeRole: e.narrativeRole })), { start: 118, end: 862, invert: true, domain: norm.domain, allowOutlierSplit: false, minSegW: 84 })
        : null;
      const xScale = xTight?.scale || createScale(readSpec, PLOT_LEFT, PLOT_RIGHT, false);
      const yScale = yTight?.scale || createScale(storySpec, 118, 862, true);
      const xBreaks = xScale ? xScale.breaks : [];
      const yBreaks = yScale ? yScale.breaks : [];
      const plotBounds = [PLOT_LEFT + 4, 118, PLOT_RIGHT - 4, 864];
      const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, 114], [0, 868, 1400, 960]];

      const eras = buildDynamicEras(geo.eras || [], xScale, activeEvs, readSpec?.segments || [], { eraTop: 74, eraBot: 866, useOrder: true });
      const xTicks = buildDynamicTicks(geo.axis?.ticks || [], xScale, activeEvs, { useOrder: true });
      const yTicks = buildDynamicTicks(wSpec.storyTicks || [], yScale, activeEvs, { vertical: true });

      const axis = { y: 882, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: geo.axis?.label || "Reading / Narrative Order →", ticks: xTicks, isBottom: true };
      const tracks = (geo.tracks || []).map((t, i) => ({ ...t, _idx: i }));
      const trackById = new Map(tracks.map((t) => [t.id, t]));
      const events = activeEvs.map((ev, idx) => ({
        ...ev,
        _idx: idx,
        at: [round(ev.order !== undefined && xScale ? xScale.project(ev.order, ev.orderSegment) : PLOT_LEFT + 40), round(ev.t !== undefined && yScale ? yScale.project(ev.t, ev.segment) : 480)],
        _trackObj: ev.track ? trackById.get(ev.track) : null,
        _labelEnv: plotBounds,
        _trackEnv: plotBounds,
      }));
      const byOrder = [...events].sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
      const storyCurve = [];
      for (let i = 1; i < byOrder.length; i++) {
        const a = byOrder[i - 1], b = byOrder[i];
        const dy = b.at[1] - a.at[1];
        const slope = dy > 22 ? "flashback" : dy < -22 ? "forward" : "linear";
        const xm = round((a.at[0] + b.at[0]) / 2);
        storyCurve.push({ from: a, to: b, slope, track: b._trackObj, d: `M${a.at[0]} ${a.at[1]}C${xm} ${a.at[1]} ${xm} ${b.at[1]} ${b.at[0]} ${b.at[1]}`, pts: sampleCubic(a.at, [xm, a.at[1]], [xm, b.at[1]], b.at, 14) });
      }
      const eventById = new Map(events.map((e) => [e.id, e]));
      const links = (geo.links || [])
        .map((l, idx) => {
          const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
          if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
          return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
        })
        .filter(Boolean);
      const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
      for (const l of links) {
        adjById.get(l.fromEv.id)?.links.push(l);
        adjById.get(l.fromEv.id)?.out.push(l);
        if (l.toEv.id !== l.fromEv.id) {
          adjById.get(l.toEv.id)?.links.push(l);
          adjById.get(l.toEv.id)?.in.push(l);
        }
        l.fromEv._degree = (l.fromEv._degree || 0) + 1;
        l.toEv._degree = (l.toEv._degree || 0) + 1;
      }

      const geom = {
        archetype: "warp",
        isV2: true,
        railLeft: RAIL_LEFT,
        railRight: RAIL_RIGHT,
        plotLeft: PLOT_LEFT,
        plotRight: PLOT_RIGHT,
        cartouche: geo.cartouche || null,
        calendar: geo.calendar || "",
        axis,
        secondaryAxes: [],
        scaleBreaks: xBreaks,
        eras,
        tracks,
        trackById,
        spans: [],
        events,
        eventById,
        links,
        ribbons: [],
        sessions: [],
        synchronies: [],
        correspondences: [],
        channels: null,
        clockMeta: null,
        warpMeta: { mode: "narrative", xScale, yScale, yAxisX: PLOT_LEFT - 8, yTop: 118, yBottom: 862, yLabel: wSpec.storyLabel || "In-World Story Chronology ↑", yTicks, yBreaks },
        storyCurve,
        annotations: [],
        diagramStops: new Set(events.map((e) => e.name)),
        adjById,
        roadGeoms: [],
        laneGeoms: [],
        lineGeoms: [],
        peaks: [],
        trees: [],
      };
      applySpotlightFlags(geom, geo, norm, filterInfo);
      populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: !!shouldTighten });
      return attachProjectorsAndStops(geom, geo, norm, { scale: xScale, isDynamic: true, dynKey, isRefitted: !!shouldTighten, elidedEraCount: yTight?.elidedEraCount || 0, actorLabels: filterInfo.actorLabels });
    }

    // ─── PROJECTION B: `story` (Unfolded Chronological Swimlanes + Top Reading-Order Jump Arc Channel!) ───
    if (proj === "story") {
      const sTight = shouldTighten
        ? tightenScale(storySpec, activeEvs.map((e) => ({ t: e.t, segId: e.segment || e.era, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, invert: false, domain: norm.domain })
        : null;
      const storyX = sTight?.scale || createScale(storySpec, PLOT_LEFT, PLOT_RIGHT, false);
      const jumpTop = 74, jumpBot = 126, eraTop = 130, axisY = 166, tracksTop = 188, tracksBot = 922;
      const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
      const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

      const eras = storyX.segments.map((seg, i) => {
        const lbl = storySegLabel(seg);
        return {
          id: seg.id,
          segment: seg.id,
          label: lbl,
          _idx: i,
          xLeft: seg.p0,
          xRight: seg.p1,
          yTop: eraTop,
          yBottom: tracksBot,
          dates: "",
          _hdr: fitColumnHeader(lbl, seg.p1 - seg.p0, 8.4, 6.4),
        };
      });

      const ticks = buildDynamicTicks(wSpec.storyTicks || [], storyX, activeEvs);
      const axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: wSpec.storyLabel || "Story Chronology →", ticks, secondaryTicks: [] };
      const rawTracks = norm.trackIds ? (geo.tracks || []).filter((t) => norm.trackIds.includes(t.id)) : (geo.tracks || []);
      const { tracks, prunedTrackCount } = layoutDynamicTracks(rawTracks.length ? rawTracks : geo.tracks || [], activeEvs, [], [], tracksTop, tracksBot, PLOT_LEFT, PLOT_RIGHT, RAIL_LEFT, RAIL_RIGHT, { pruneEmpty: norm.fitAxes });
      const trackById = new Map(tracks.map((t) => [t.id, t]));
      for (const tr of tracks) tr._spineY = round(tr.yTop + (tr.yBottom - tr.yTop) * 0.52);

      const evByTrack = new Map(tracks.map((t) => [t.id, []]));
      const events = activeEvs.map((ev, idx) => {
        const tr = trackById.get(ev.track) || tracks[0] || null;
        const x = storyX.project(ev.t ?? 0, ev.segment || ev.era);
        const y = tr ? tr._spineY : 520;
        const item = {
          ...ev,
          _idx: idx,
          at: [round(x), round(y)],
          _trackObj: tr,
          _labelEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
          _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
        };
        if (tr) evByTrack.get(tr.id).push(item);
        return item;
      });
      for (const tr of tracks) {
        const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
        for (let i = 1; i < list.length; i++) {
          if (Math.abs(list[i].at[0] - list[i - 1].at[0]) < 14 && Math.abs(list[i].at[1] - list[i - 1].at[1]) < 12) {
            list[i].at[1] = round(clamp(tr._spineY + (list[i - 1].at[1] <= tr._spineY ? 14 : -14), tr.yTop + 14, tr.yBottom - 14));
          }
        }
      }

      // Build elevated Reading-Order Jump Arcs inside top jump channel (y=74..126)
      const byOrder = [...events].sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
      const rawJumps = [];
      for (let i = 1; i < byOrder.length; i++) {
        const a = byOrder[i - 1], b = byOrder[i];
        const dx = b.at[0] - a.at[0];
        if (dx < -16 || (dx > 140 && (a.segment || a.era) !== (b.segment || b.era))) {
          rawJumps.push({
            from: a.id,
            to: b.id,
            fromEv: a,
            toEv: b,
            kind: dx < -16 ? "retrograde" : "time-jump",
            channel: "top",
            label: dx < -16 ? `Flashback (#${i + 1})` : `Jump (#${i + 1})`,
          });
        }
      }
      // Route top reading jump arcs via routeCycleHighways (capped to 14 widest for crisp legibility)
      rawJumps.sort((a, b) => Math.abs(b.toEv.at[0] - b.fromEv.at[0]) - Math.abs(a.toEv.at[0] - a.fromEv.at[0]));
      const readingArcs = rawJumps.slice(0, 14);
      if (readingArcs.length) routeCycleHighways(readingArcs, [jumpTop + 4, jumpBot - 4], [922, 922]);

      const eventById = new Map(events.map((e) => [e.id, e]));
      const links = (geo.links || [])
        .map((l, idx) => {
          const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
          if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
          return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
        })
        .filter(Boolean);
      const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
      for (const l of links) {
        adjById.get(l.fromEv.id)?.links.push(l);
        adjById.get(l.fromEv.id)?.out.push(l);
        if (l.toEv.id !== l.fromEv.id) {
          adjById.get(l.toEv.id)?.links.push(l);
          adjById.get(l.toEv.id)?.in.push(l);
        }
        l.fromEv._degree = (l.fromEv._degree || 0) + 1;
        l.toEv._degree = (l.toEv._degree || 0) + 1;
      }

      const geom = {
        archetype: "chronicle",
        isV2: true,
        railLeft: RAIL_LEFT,
        railRight: RAIL_RIGHT,
        plotLeft: PLOT_LEFT,
        plotRight: PLOT_RIGHT,
        cartouche: geo.cartouche || null,
        calendar: geo.calendar || "",
        axis,
        secondaryAxes: [],
        scaleBreaks: storyX.breaks,
        eras,
        tracks,
        trackById,
        spans: [],
        events,
        eventById,
        links,
        readingArcs,
        readingChannel: [jumpTop, jumpBot],
        ribbons: [],
        sessions: [],
        synchronies: [],
        correspondences: [],
        channels: null,
        clockMeta: null,
        warpMeta: null,
        storyCurve: [],
        annotations: [],
        diagramStops: new Set(events.map((e) => e.name)),
        adjById,
        roadGeoms: [],
        laneGeoms: [],
        lineGeoms: [],
        peaks: [],
        trees: [],
      };
      applySpotlightFlags(geom, geo, norm, filterInfo);
      populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: true });
      return attachProjectorsAndStops(geom, geo, norm, { scale: storyX, isDynamic: true, dynKey, isRefitted: true, prunedTrackCount, elidedEraCount: sTight?.elidedEraCount || 0, actorLabels: filterInfo.actorLabels });
    }

    // ─── PROJECTION C: `reading` (Linear Reading Chapter Strip × Story-Epoch Swimlanes!) ───
    const xTight = shouldTighten
      ? tightenScale(readSpec, activeEvs.map((e) => ({ t: e.order, segId: e.orderSegment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, invert: false, allowOutlierSplit: false })
      : null;
    const readX = xTight?.scale || createScale(readSpec, PLOT_LEFT, PLOT_RIGHT, false);
    const eraTop = 72, axisY = 132, tracksTop = 156, tracksBot = 922;
    const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
    const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

    const eras = buildDynamicEras(geo.eras || [], readX, activeEvs, readSpec?.segments || [], { eraTop, eraBot: tracksBot, useOrder: true });
    const ticks = buildDynamicTicks(geo.axis?.ticks || [], readX, activeEvs, { useOrder: true });
    const axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: geo.axis?.label || "Reading Order →", ticks, secondaryTicks: [] };

    // Build Story-Epoch Swimlanes (or POV tracks if readingLaneBy === "track")
    let rawLanes;
    let getLaneId;
    if (norm.readingLaneBy === "track") {
      rawLanes = geo.tracks || [];
      getLaneId = (ev) => ev.track;
    } else {
      const sSegs = storySpec?.segments || [];
      rawLanes = sSegs.map((seg, i) => ({
        id: seg.id,
        label: storySegLabel(seg),
        sublabel: `Story Era ${i + 1}`,
        t0: seg.t0,
        t1: seg.t1,
      }));
      getLaneId = (ev) => ev.segment || ev.era || rawLanes[0]?.id;
    }
    const evsWithLane = activeEvs.map((ev) => ({ ...ev, _laneId: getLaneId(ev) }));
    const { tracks, prunedTrackCount } = layoutDynamicTracks(
      rawLanes,
      evsWithLane.map((e) => ({ ...e, track: e._laneId })),
      [],
      [],
      tracksTop,
      tracksBot,
      PLOT_LEFT,
      PLOT_RIGHT,
      RAIL_LEFT,
      RAIL_RIGHT,
      { pruneEmpty: true },
    );
    const trackById = new Map(tracks.map((t) => [t.id, t]));
    for (const tr of tracks) tr._spineY = round(tr.yTop + (tr.yBottom - tr.yTop) * 0.52);

    const events = evsWithLane.map((ev, idx) => {
      const tr = trackById.get(ev._laneId) || tracks[0] || null;
      const x = readX.project(ev.order ?? 0, ev.orderSegment);
      let y = tr ? tr._spineY : 480;
      if (tr && tr.t0 !== undefined && tr.t1 !== undefined && ev.t !== undefined && tr.yBottom - tr.yTop > 44) {
        const u = clamp((ev.t - tr.t0) / Math.max(1e-6, tr.t1 - tr.t0), 0, 1);
        const micro = (0.5 - u) * Math.min(28, (tr.yBottom - tr.yTop) * 0.34);
        y = round(clamp(tr._spineY + micro, tr.yTop + 14, tr.yBottom - 14));
      }
      return {
        ...ev,
        _idx: idx,
        at: [round(x), round(y)],
        _trackObj: tr,
        _labelEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
        _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
      };
    });

    // Continuous strictly left-to-right reading ribbon!
    const byOrder = [...events].sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
    const storyCurve = [];
    for (let i = 1; i < byOrder.length; i++) {
      const a = byOrder[i - 1], b = byOrder[i];
      const slope = (b.t ?? 0) < (a.t ?? 0) - 8 ? "flashback" : (b.t ?? 0) > (a.t ?? 0) + 45 ? "forward" : "linear";
      const xm = round((a.at[0] + b.at[0]) / 2);
      storyCurve.push({ from: a, to: b, slope, track: b._trackObj, d: `M${a.at[0]} ${a.at[1]}C${xm} ${a.at[1]} ${xm} ${b.at[1]} ${b.at[0]} ${b.at[1]}`, pts: sampleCubic(a.at, [xm, a.at[1]], [xm, b.at[1]], b.at, 12) });
    }
    const eventById = new Map(events.map((e) => [e.id, e]));
    const links = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
        if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
        return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
      })
      .filter(Boolean);
    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of links) {
      adjById.get(l.fromEv.id)?.links.push(l);
      adjById.get(l.fromEv.id)?.out.push(l);
      if (l.toEv.id !== l.fromEv.id) {
        adjById.get(l.toEv.id)?.links.push(l);
        adjById.get(l.toEv.id)?.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    const geom = {
      archetype: "chronicle",
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes: [],
      scaleBreaks: readX.breaks,
      eras,
      tracks,
      trackById,
      spans: [],
      events,
      eventById,
      links,
      ribbons: [],
      sessions: [],
      synchronies: [],
      correspondences: [],
      channels: null,
      clockMeta: null,
      warpMeta: null,
      storyCurve,
      annotations: [],
      diagramStops: new Set(events.map((e) => e.name)),
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    applySpotlightFlags(geom, geo, norm, filterInfo);
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: true });
    return attachProjectorsAndStops(geom, geo, norm, { scale: readX, isDynamic: true, dynKey, isRefitted: true, prunedTrackCount, actorLabels: filterInfo.actorLabels });
  }

  // ── Dynamic Sub-Engine 3: `warp:dilation` (`dual`, `clock-a`, `clock-b`) ──
  function prepareWarpDilationDynamic(geo, rawEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey) {
    const wSpec = geo.warp;
    const proj = norm.projection;
    const activeEvs = norm.fitAxes ? filterInfo.matched : rawEvents;
    if (!activeEvs.length) {
      return buildEmptyStateGeom(geo, norm, dynKey, "No events match the active filter.", RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT);
    }

    const rawTracks = geo.tracks || [];
    const hasTimeless = !!wSpec.timelessTrack;
    const aTracksAll = rawTracks.filter((t) => (t.axisId || t.id) === (wSpec.axisA?.id || "world-a") || t.axisId === "A");
    const bTracksAll = rawTracks.filter((t) => (t.axisId || t.id) === (wSpec.axisB?.id || "world-b") || t.axisId === "B");
    const tTracksAll = hasTimeless ? rawTracks.filter((t) => t.id === wSpec.timelessTrack.id || t.axisId === "timeless") : [];
    const usedIds = new Set([...aTracksAll, ...bTracksAll, ...tTracksAll].map((t) => t.id));
    for (const rt of rawTracks) {
      if (!usedIds.has(rt.id)) {
        if (!aTracksAll.length) aTracksAll.push(rt);
        else bTracksAll.push(rt);
      }
    }
    const aTrackSet = new Set(aTracksAll.map((t) => t.id));
    const tTrackSet = new Set(tTracksAll.map((t) => t.id));
    if (hasTimeless && wSpec.timelessTrack.id) tTrackSet.add(wSpec.timelessTrack.id);

    const baseScaleA = createScale(wSpec.axisA?.scale || geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
    const baseScaleB = createScale(wSpec.axisB?.scale || geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
    const baseDilationMap = buildDilationMap(geo, baseScaleA, baseScaleB, rawEvents);

    const aEvs = activeEvs.filter((e) => aTrackSet.has(e.track));
    const tEvs = activeEvs.filter((e) => tTrackSet.has(e.track));
    const bEvs = activeEvs.filter((e) => !aTrackSet.has(e.track) && !tTrackSet.has(e.track));
    const shouldTighten = norm.fitAxes && (activeEvs.length < rawEvents.length || !!norm.domain);

    // ─── PROJECTION A: `dual` (Rescaled Dual Clocks + Empty-Axis Resilience!) ───
    if (proj === "dual") {
      let scaleA = baseScaleA;
      let scaleB = baseScaleB;
      if (shouldTighten) {
        if (aEvs.length > 0 && bEvs.length > 0) {
          scaleA = tightenScale(wSpec.axisA?.scale || geo.scale, aEvs.map((e) => ({ t: e.t, segId: e.segment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain })?.scale || baseScaleA;
          scaleB = tightenScale(wSpec.axisB?.scale || geo.scale, bEvs.map((e) => ({ t: e.t, segId: e.segment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain })?.scale || baseScaleB;
        } else if (aEvs.length === 0 && bEvs.length > 0) {
          scaleB = tightenScale(wSpec.axisB?.scale || geo.scale, bEvs.map((e) => ({ t: e.t, segId: e.segment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain })?.scale || baseScaleB;
          const m0 = baseDilationMap.mapBtoA(scaleB.minT);
          const m1 = baseDilationMap.mapBtoA(scaleB.maxT);
          const loA = Math.min(m0.tA, m1.tA), hiA = Math.max(m0.tA, m1.tA);
          if (hiA - loA >= 1) {
            scaleA = tightenScale(wSpec.axisA?.scale || geo.scale, [], { start: PLOT_LEFT, end: PLOT_RIGHT, domain: [loA, hiA] })?.scale || baseScaleA;
          }
        } else if (bEvs.length === 0 && aEvs.length > 0) {
          scaleA = tightenScale(wSpec.axisA?.scale || geo.scale, aEvs.map((e) => ({ t: e.t, segId: e.segment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain })?.scale || baseScaleA;
          const m0 = baseDilationMap.mapAtoB(scaleA.minT);
          const m1 = baseDilationMap.mapAtoB(scaleA.maxT);
          const loB = Math.min(m0.tB, m1.tB), hiB = Math.max(m0.tB, m1.tB);
          if (hiB - loB >= 1) {
            scaleB = tightenScale(wSpec.axisB?.scale || geo.scale, [], { start: PLOT_LEFT, end: PLOT_RIGHT, domain: [loB, hiB] })?.scale || baseScaleB;
          }
        }
      }

      const emptyA = aEvs.length === 0 && shouldTighten;
      const emptyB = bEvs.length === 0 && shouldTighten;
      const showTimeless = hasTimeless && (!shouldTighten || tEvs.length > 0);
      const aTop = wSpec.axisA?.yTop ?? 80;
      const aBot = emptyA ? aTop + 98 : emptyB ? 560 : (wSpec.axisA?.yBottom ?? 312);
      const memH = emptyA || emptyB ? 90 : 196;
      const bTop = emptyA ? aBot + memH : emptyB ? aBot + memH : (wSpec.axisB?.yTop ?? (showTimeless ? 548 : 570));
      const bBot = showTimeless ? 830 : 922;
      const aRulerY = aTop + 34;
      const bRulerY = bTop + 34;

      const ticksA = buildDynamicTicks(wSpec.axisA?.ticks || [], scaleA, aEvs);
      const ticksB = buildDynamicTicks(wSpec.axisB?.ticks || [], scaleB, bEvs);
      const axis = { y: aRulerY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: wSpec.axisA?.label || "World A", ticks: ticksA };
      const secondaryAxes = [{ y: bRulerY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: wSpec.axisB?.label || "World B", ticks: ticksB, breaks: scaleB.breaks }];
      const obstacles = [
        [0, 0, PLOT_LEFT - 2, 960],
        [PLOT_LEFT, aBot + 2, PLOT_RIGHT, bTop - 2],
        [PLOT_LEFT, 0, PLOT_RIGHT, aRulerY + 14],
        [PLOT_LEFT, bTop, PLOT_RIGHT, bRulerY + 14],
      ];

      const tracks = [];
      const addBand = (list, y0, y1, axisTag) => {
        const activeList = norm.trackIds ? list.filter((t) => norm.trackIds.includes(t.id)) : list;
        const useList = activeList.length ? activeList : list.slice(0, 1);
        if (!useList.length) return;
        const h = (y1 - y0 - (useList.length - 1) * 6) / useList.length;
        useList.forEach((tr, i) => {
          const yt = round(y0 + i * (h + 6));
          const yb = round(yt + h);
          const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
          tracks.push({
            ...tr,
            _axisTag: axisTag,
            xLeft: PLOT_LEFT,
            xRight: PLOT_RIGHT,
            yTop: yt,
            yBottom: yb,
            _railLabel: rail.lines,
            _railSub: rail.subLines,
            _railFontSize: rail.fontSize,
            _railTracking: rail.tracking,
          });
        });
      };
      addBand(aTracksAll, aRulerY + 14, aBot, "A");
      addBand(bTracksAll, bRulerY + 14, bBot, "B");
      if (showTimeless) {
        const tlList = tTracksAll.length ? tTracksAll : [{ id: wSpec.timelessTrack.id, label: wSpec.timelessTrack.label, sublabel: wSpec.timelessTrack.sublabel, kind: "world" }];
        addBand(tlList, bBot + 10, 922, "timeless");
      }

      const trackById = new Map(tracks.map((t) => [t.id, t]));
      const spans = [];
      const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
      for (let i = 0; i < (geo.spans || []).length; i++) {
        const s = geo.spans[i];
        if (norm.activeBooks?.length && s.books?.length && !s.books.some((b) => norm.activeBooks.includes(b))) continue;
        const tr = trackById.get(s.track);
        if (!tr) continue;
        const sc = tr._axisTag === "A" ? scaleA : scaleB;
        if (s.t1 < sc.minT - 0.5 || s.t0 > sc.maxT + 0.5) continue;
        const clippedL = s.t0 < sc.minT - 0.5;
        const clippedR = s.t1 > sc.maxT + 0.5;
        const sx0 = clippedL ? PLOT_LEFT : sc.project(s.t0, s.segment);
        const sx1 = clippedR ? PLOT_RIGHT : sc.project(s.t1, s.segment);
        const item = {
          ...s,
          _idx: i,
          x0: Math.min(sx0, sx1),
          x1: Math.max(sx0, sx1, Math.min(sx0, sx1) + 8),
          _clippedLeft: clippedL,
          _clippedRight: clippedR,
        };
        spans.push(item);
        spansByTrack.get(tr.id).push(item);
      }
      for (const tr of tracks) {
        const spList = spansByTrack.get(tr.id) || [];
        const spH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, tr._axisTag === "A" ? scaleA.breaks : scaleB.breaks);
        tr._spineY = round(tr.yTop + (tr.yBottom - spH - tr.yTop) * 0.54);
        for (const s of spList) obstacles.push(s._box);
      }

      const segXBounds = (x, brs) => {
        let lo = PLOT_LEFT + 4, hi = PLOT_RIGHT - 4;
        for (const br of brs || []) {
          if (br.x === undefined) continue;
          const bx0 = br.x0 ?? br.x - 8, bx1 = br.x1 ?? br.x + 8;
          if (bx1 <= x + 1) lo = Math.max(lo, bx1 + 2);
          else if (bx0 >= x - 1) hi = Math.min(hi, bx0 - 2);
        }
        return hi - lo >= 44 ? [lo, hi] : [PLOT_LEFT + 4, PLOT_RIGHT - 4];
      };
      const events = activeEvs.map((ev, idx) => {
        const tr = trackById.get(ev.track) || tracks[0];
        const sc = tr?._axisTag === "A" ? scaleA : scaleB;
        const x = ev.t !== undefined && sc ? sc.project(ev.t, ev.segment) : PLOT_LEFT + 40;
        const y = tr ? tr._spineY : 200;
        const [xLo, xHi] = segXBounds(x, sc?.breaks);
        const tEnv = tr ? [xLo, tr.yTop + 2, xHi, tr.yBottom - 2] : [xLo, aRulerY + 12, xHi, 922];
        const fullEnv = tr ? [PLOT_LEFT + 4, tr.yTop + 2, PLOT_RIGHT - 4, tr.yBottom - 2] : [PLOT_LEFT + 4, aRulerY + 12, PLOT_RIGHT - 4, 922];
        return { ...ev, _idx: idx, at: [round(x), round(y)], _trackObj: tr, _labelEnv: tEnv, _trackEnv: fullEnv };
      });
      const eventById = new Map(events.map((e) => [e.id, e]));

      const correspondences = (wSpec.correspondences || [])
        .map((cw, idx) => {
          if (cw.spanA && cw.spanB) {
            if (cw.spanA[1] < scaleA.minT - 1 || cw.spanA[0] > scaleA.maxT + 1) return null;
            if (cw.spanB[1] < scaleB.minT - 1 || cw.spanB[0] > scaleB.maxT + 1) return null;
            const ax0 = scaleA.project(clamp(cw.spanA[0], scaleA.minT, scaleA.maxT), cw.segA);
            const ax1 = scaleA.project(clamp(cw.spanA[1], scaleA.minT, scaleA.maxT), cw.segA);
            const bx0 = scaleB.project(clamp(cw.spanB[0], scaleB.minT, scaleB.maxT), cw.segB);
            const bx1 = scaleB.project(clamp(cw.spanB[1], scaleB.minT, scaleB.maxT), cw.segB);
            const ym = round((aBot + bTop) / 2);
            return { ...cw, _idx: idx, kind: cw.kind || "dilation-band", d: `M${ax0} ${aBot}L${ax1} ${aBot}C${ax1} ${ym} ${bx1} ${ym} ${bx1} ${bTop}L${bx0} ${bTop}C${bx0} ${ym} ${ax0} ${ym} ${ax0} ${aBot}Z`, labelAt: [round((ax0 + ax1 + bx0 + bx1) / 4), ym] };
          }
          const fromEv = eventById.get(cw.from), toEv = eventById.get(cw.to);
          if (fromEv && toEv) {
            const p0 = fromEv.at, p1 = toEv.at, ym = round((aBot + bTop) / 2);
            return { ...cw, _idx: idx, kind: cw.kind || "portal", fromEv, toEv, d: `M${p0[0]} ${p0[1]}C${p0[0]} ${ym} ${p1[0]} ${ym} ${p1[0]} ${p1[1]}`, pts: sampleCubic(p0, [p0[0], ym], [p1[0], ym], p1, 16), labelAt: [round((p0[0] + p1[0]) / 2), ym] };
          }
          return null;
        })
        .filter(Boolean);

      const memGrid = createBoxGrid(32);
      const memMidY = round((aBot + bTop) / 2);
      for (const cw of correspondences) {
        if (!cw.ratioLabel || !cw.labelAt) continue;
        const rw = round(measureText(cw.ratioLabel, 7.6, { bold: true }) + 14);
        const lx = round(clamp(cw.labelAt[0], PLOT_LEFT + rw / 2 + 4, PLOT_RIGHT - rw / 2 - 4));
        let chosenY = memMidY;
        for (const dy of [0, -20, 20, -40, 40, -10, 10]) {
          const cy = round(clamp(memMidY + dy, aBot + 12, bTop - 12));
          const box = [lx - rw / 2 - 2, cy - 9, lx + rw / 2 + 2, cy + 9];
          if (!memGrid.hasOverlap(box, 2)) {
            chosenY = cy;
            memGrid.add(box);
            break;
          }
        }
        cw.labelAt = [lx, chosenY];
        cw._pillBox = [round(lx - rw / 2), round(chosenY - 8), round(lx + rw / 2), round(chosenY + 8)];
      }

      const links = (geo.links || [])
        .map((l, idx) => {
          const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
          if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
          return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
        })
        .filter(Boolean);
      const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
      for (const l of links) {
        adjById.get(l.fromEv.id)?.links.push(l);
        adjById.get(l.fromEv.id)?.out.push(l);
        if (l.toEv.id !== l.fromEv.id) {
          adjById.get(l.toEv.id)?.links.push(l);
          adjById.get(l.toEv.id)?.in.push(l);
        }
        l.fromEv._degree = (l.fromEv._degree || 0) + 1;
        l.toEv._degree = (l.toEv._degree || 0) + 1;
      }

      const dynDilMap = buildDilationMap(geo, scaleA, scaleB, events);
      const geom = {
        archetype: "warp",
        isV2: true,
        railLeft: RAIL_LEFT,
        railRight: RAIL_RIGHT,
        plotLeft: PLOT_LEFT,
        plotRight: PLOT_RIGHT,
        cartouche: geo.cartouche || null,
        calendar: geo.calendar || "",
        axis,
        secondaryAxes,
        scaleBreaks: scaleA.breaks,
        eras: [],
        tracks,
        trackById,
        spans,
        events,
        eventById,
        links,
        ribbons: [],
        sessions: [],
        synchronies: [],
        correspondences,
        channels: null,
        clockMeta: null,
        warpMeta: { mode: "dilation", aTop, aBot, bTop, bBot, membraneTop: aBot + 2, membraneBot: bTop - 2, aLabel: wSpec.axisA?.label || "World A", bLabel: wSpec.axisB?.label || "World B", scaleA, scaleB, emptyAxisNote: emptyA ? `Meanwhile on ${shortAxisTitle(wSpec.axisA?.label, "Clock A")}: quiet interval` : emptyB ? `Meanwhile on ${shortAxisTitle(wSpec.axisB?.label, "Clock B")}: quiet interval` : null },
        storyCurve: [],
        annotations: [],
        diagramStops: new Set(events.map((e) => e.name)),
        adjById,
        roadGeoms: [],
        laneGeoms: [],
        lineGeoms: [],
        peaks: [],
        trees: [],
      };
      applySpotlightFlags(geom, geo, norm, filterInfo);
      populateSoftObstaclesAndPlaceLabels(geom, obstacles, [PLOT_LEFT + 4, aRulerY + 12, PLOT_RIGHT - 4, 922], null, { isRefitted: !!shouldTighten });
      return attachProjectorsAndStops(geom, geo, norm, { scale: scaleB, dilationMap: dynDilMap, isDynamic: true, dynKey, isRefitted: !!shouldTighten, actorLabels: filterInfo.actorLabels });
    }

    // ─── PROJECTION B & C: `clock-a` (Straightened Clock A + World-Leap Markers) & `clock-b` (Straightened Clock B + Stasis Ribbons) ───
    const isClockA = proj === "clock-a";
    const primarySpec = isClockA ? (wSpec.axisA?.scale || geo.scale) : (wSpec.axisB?.scale || geo.scale);
    const primaryEvs = isClockA ? aEvs : bEvs;
    let masterScale = shouldTighten && primaryEvs.length
      ? tightenScale(primarySpec, primaryEvs.map((e) => ({ t: e.t, segId: e.segment, narrativeRole: e.narrativeRole })), { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain })?.scale || (isClockA ? baseScaleA : baseScaleB)
      : (isClockA ? baseScaleA : baseScaleB);

    // Three-Body post-Clock-A extension gutter when in `clock-a` mode!
    let hasPostExtension = false;
    let postStartX = PLOT_RIGHT;
    if (isClockA && baseDilationMap.hasPostClockA && bEvs.some((e) => e.t > baseDilationMap.maxAnchoredB + 5)) {
      hasPostExtension = true;
      const extSegs = masterScale.segments.map((s) => ({ ...s }));
      extSegs[extSegs.length - 1].breakAfter = true;
      extSegs[extSegs.length - 1]._synthesizedBreak = "post-clock-a";
      extSegs.push({
        id: "__post-clock-a",
        t0: baseDilationMap.maxAnchoredB,
        t1: baseDilationMap.bMaxT,
        weight: 0.72,
        mode: "linear",
        breakAfter: false,
      });
      masterScale = createScale({ ...primarySpec, segments: extSegs }, PLOT_LEFT, PLOT_RIGHT, false, { minSegW: 90 });
      postStartX = masterScale.byId.get("__post-clock-a")?.p0 ?? PLOT_RIGHT - 120;
    }

    const axisY = 122, tracksTop = 152, tracksBot = 922;
    const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
    const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

    // Layout Clock A tracks on top, divider gap (22u) for leap markers, Clock B tracks below, optional timeless at bottom
    const showTimeless = hasTimeless && (!shouldTighten || tEvs.length > 0);
    const aActiveTracks = aTracksAll.filter((t) => !norm.trackIds || norm.trackIds.includes(t.id));
    const bActiveTracks = bTracksAll.filter((t) => !norm.trackIds || norm.trackIds.includes(t.id));
    const nA = Math.max(1, aActiveTracks.length), nB = Math.max(1, bActiveTracks.length), nT = showTimeless ? 1 : 0;
    const dividerGap = isClockA ? 24 : 10;
    const usableH = tracksBot - tracksTop - dividerGap - (nT ? 10 : 0);
    const aZoneH = round(usableH * (nA / (nA + nB + nT * 0.75)));
    const bZoneH = round(usableH * (nB / (nA + nB + nT * 0.75)));
    const splitY = round(tracksTop + aZoneH + dividerGap / 2);

    const tracks = [];
    const pushZone = (list, y0, y1, tag) => {
      if (!list.length) return;
      const gap = 6;
      const h = (y1 - y0 - (list.length - 1) * gap) / list.length;
      list.forEach((tr, i) => {
        const yt = round(y0 + i * (h + gap));
        const yb = i === list.length - 1 ? round(y1) : round(yt + h);
        const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
        tracks.push({ ...tr, _axisTag: tag, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, yTop: yt, yBottom: yb, _railLabel: rail.lines, _railSub: rail.subLines, _railFontSize: rail.fontSize, _railTracking: rail.tracking });
      });
    };
    pushZone(aActiveTracks.length ? aActiveTracks : aTracksAll.slice(0, 1), tracksTop, tracksTop + aZoneH, "A");
    pushZone(bActiveTracks.length ? bActiveTracks : bTracksAll.slice(0, 1), tracksTop + aZoneH + dividerGap, showTimeless ? tracksTop + aZoneH + dividerGap + bZoneH : tracksBot, "B");
    if (showTimeless) {
      const tlList = tTracksAll.length ? tTracksAll : [{ id: wSpec.timelessTrack.id, label: wSpec.timelessTrack.label, sublabel: wSpec.timelessTrack.sublabel, kind: "world" }];
      pushZone(tlList, tracksTop + aZoneH + dividerGap + bZoneH + 10, tracksBot, "timeless");
    }
    const trackById = new Map(tracks.map((t) => [t.id, t]));
    if (isClockA) obstacles.push([PLOT_LEFT, splitY - 12, PLOT_RIGHT, splitY + 12]);

    const projectEvX = (ev) => {
      const tr = trackById.get(ev.track);
      const tag = tr?._axisTag || "B";
      if (isClockA) {
        if (tag === "A") return masterScale.project(ev.t ?? 0, ev.segment);
        if (ev.properT !== undefined) return masterScale.project(ev.properT);
        const m = baseDilationMap.mapBtoA(ev.t ?? 0, ev.segment);
        if (m.status === "clock-a-ended" && hasPostExtension) return masterScale.project(ev.t ?? 0, "__post-clock-a");
        return masterScale.project(m.tA, m.segA);
      } else {
        if (tag !== "A") return masterScale.project(ev.t ?? 0, ev.segment);
        if (ev.worldT !== undefined) return masterScale.project(ev.worldT);
        const m = baseDilationMap.mapAtoB(ev.t ?? 0, ev.segment);
        return masterScale.project(m.tB, m.segB);
      }
    };

    // Spans projected onto masterScale
    const spans = [];
    const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
    for (let i = 0; i < (geo.spans || []).length; i++) {
      const s = geo.spans[i];
      const tr = trackById.get(s.track);
      if (!tr) continue;
      const sameAxis = (isClockA && tr._axisTag === "A") || (!isClockA && tr._axisTag !== "A");
      let t0 = s.t0, t1 = s.t1;
      if (!sameAxis) {
        t0 = isClockA ? baseDilationMap.mapBtoA(s.t0, s.segment).tA : baseDilationMap.mapAtoB(s.t0, s.segment).tB;
        t1 = isClockA ? baseDilationMap.mapBtoA(s.t1, s.segment).tA : baseDilationMap.mapAtoB(s.t1, s.segment).tB;
      }
      const x0 = clamp(masterScale.project(t0, sameAxis ? s.segment : undefined), PLOT_LEFT, PLOT_RIGHT - 8);
      const x1 = clamp(Math.max(x0 + 8, masterScale.project(t1, sameAxis ? s.segment : undefined)), x0 + 8, PLOT_RIGHT);
      const item = { ...s, _idx: i, x0: round(x0), x1: round(x1) };
      spans.push(item);
      spansByTrack.get(tr.id).push(item);
    }
    for (const tr of tracks) {
      const spList = spansByTrack.get(tr.id) || [];
      const spH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, masterScale.breaks);
      tr._spineY = round(tr.yTop + (tr.yBottom - spH - tr.yTop) * 0.54);
      for (const s of spList) obstacles.push(s._box);
    }

    const evByTrack = new Map(tracks.map((t) => [t.id, []]));
    const strSegXBounds = (x, brs) => {
      let lo = PLOT_LEFT + 4, hi = PLOT_RIGHT - 4;
      for (const br of brs || []) {
        if (br.x === undefined) continue;
        const bx0 = br.x0 ?? br.x - 8, bx1 = br.x1 ?? br.x + 8;
        if (bx1 <= x + 1) lo = Math.max(lo, bx1 + 2);
        else if (bx0 >= x - 1) hi = Math.min(hi, bx0 - 2);
      }
      return hi - lo >= 44 ? [lo, hi] : [PLOT_LEFT + 4, PLOT_RIGHT - 4];
    };
    const events = activeEvs.map((ev, idx) => {
      const tr = trackById.get(ev.track) || tracks[0];
      const x = projectEvX(ev);
      const y = tr ? tr._spineY : 400;
      const [xLo, xHi] = strSegXBounds(x, masterScale?.breaks);
      const tEnv = tr ? [xLo, tr.yTop + 2, xHi, tr.yBottom - 2] : [xLo, plotBounds[1], xHi, plotBounds[3]];
      const fullEnv = tr ? [PLOT_LEFT + 4, tr.yTop + 2, PLOT_RIGHT - 4, tr.yBottom - 2] : plotBounds;
      const item = { ...ev, _idx: idx, at: [round(x), round(y)], _trackObj: tr, _labelEnv: tEnv, _trackEnv: fullEnv };
      if (tr) evByTrack.get(tr.id).push(item);
      return item;
    });
    for (const tr of tracks) {
      const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
      for (let i = 1; i < list.length; i++) {
        if (Math.abs(list[i].at[0] - list[i - 1].at[0]) < 13 && Math.abs(list[i].at[1] - list[i - 1].at[1]) < 12) {
          list[i].at[1] = round(clamp(tr._spineY + (list[i - 1].at[1] <= tr._spineY ? 13 : -13), tr.yTop + 13, tr.yBottom - 13));
        }
      }
    }

    // Dilation markers: World-Leap Callout Brackets (`clock-a`) vs Hatched Stasis Compression Ribbons (`clock-b`)!
    const dilationMarkers = [];
    const dmGrid = createBoxGrid(32);
    const aFirstTrack = tracks.find((t) => t._axisTag === "A") || tracks[0];
    for (const cw of wSpec.correspondences || []) {
      if (cw.spanA && cw.spanB) {
        if (isClockA) {
          const x0 = masterScale.project(cw.spanA[0], cw.segA);
          const x1 = masterScale.project(cw.spanA[1], cw.segA);
          const lbl = `⚡ ${cw.leapNote || cw.ratioLabel || "World leap"}`;
          const pw = round(measureText(lbl, 7.6, { bold: true }) + 14);
          const cx = round(clamp((x0 + x1) / 2, PLOT_LEFT + pw / 2 + 4, PLOT_RIGHT - pw / 2 - 4));
          const box = [cx - pw / 2, splitY - 9, cx + pw / 2, splitY + 9];
          if (!dmGrid.hasOverlap(box, 2)) {
            dmGrid.add(box);
            dilationMarkers.push({ kind: "leap", x0: round(Math.min(x0, x1)), x1: round(Math.max(x0, x1)), cx, y: splitY, label: lbl, _box: box });
          }
        } else {
          const x0 = masterScale.project(cw.spanB[0], cw.segB);
          const x1 = masterScale.project(cw.spanB[1], cw.segB);
          const rx0 = round(Math.min(x0, x1)), rx1 = round(Math.max(x0, x1, Math.min(x0, x1) + 22));
          const ry = aFirstTrack ? round(aFirstTrack.yTop + 14) : tracksTop + 14;
          const lbl = `❄ ${cw.stasisNote || cw.ratioLabel || "Stasis"}`;
          const box = [rx0, ry - 8, rx1, ry + 8];
          dilationMarkers.push({ kind: "stasis", x0: rx0, x1: rx1, y: ry, h: 16, label: lbl, _box: box });
          obstacles.push(box);
        }
      }
    }
    if (hasPostExtension) {
      const cx = round((postStartX + PLOT_RIGHT) / 2);
      const lbl = "After Solar Collapse →";
      const pw = round(measureText(lbl, 7.6, { bold: true }) + 14);
      dilationMarkers.push({ kind: "leap", x0: round(postStartX + 4), x1: PLOT_RIGHT - 4, cx, y: splitY, label: lbl, _box: [cx - pw / 2, splitY - 9, cx + pw / 2, splitY + 9] });
    }

    // Master axis ticks + secondary counterpart clock ticks underneath!
    const rawPrimaryTicks = isClockA ? (wSpec.axisA?.ticks || []) : (wSpec.axisB?.ticks || []);
    const rawSecondaryTicks = isClockA ? (wSpec.axisB?.ticks || []) : (wSpec.axisA?.ticks || []);
    const primaryTicks = buildDynamicTicks(rawPrimaryTicks, masterScale, primaryEvs);
    const secondaryTicks = declutterTicks(
      rawSecondaryTicks
        .filter((tk) => tk.t !== undefined)
        .map((tk) => {
          const mappedT = isClockA ? baseDilationMap.mapBtoA(tk.t, tk.segment) : baseDilationMap.mapAtoB(tk.t, tk.segment);
          const x =
            isClockA && mappedT.status === "clock-a-ended" && hasPostExtension
              ? masterScale.project(tk.t, "__post-clock-a")
              : masterScale.project(isClockA ? mappedT.tA : mappedT.tB, isClockA ? mappedT.segA : mappedT.segB);
          return { ...tk, x };
        }),
      masterScale.breaks,
    );

    const axis = {
      y: axisY,
      xLeft: PLOT_LEFT,
      xRight: PLOT_RIGHT,
      label: isClockA ? `${wSpec.axisA?.label || "Clock A"} (Primary) →` : `${wSpec.axisB?.label || "Clock B"} (Primary) →`,
      ticks: primaryTicks,
      secondaryTicks,
    };

    const eventById = new Map(events.map((e) => [e.id, e]));
    const links = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
        if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
        return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
      })
      .filter(Boolean);
    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of links) {
      adjById.get(l.fromEv.id)?.links.push(l);
      adjById.get(l.fromEv.id)?.out.push(l);
      if (l.toEv.id !== l.fromEv.id) {
        adjById.get(l.toEv.id)?.links.push(l);
        adjById.get(l.toEv.id)?.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    const geom = {
      archetype: "chronicle",
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes: [],
      scaleBreaks: masterScale.breaks,
      eras: [],
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      dilationMarkers,
      ribbons: [],
      sessions: [],
      synchronies: [],
      correspondences: [],
      channels: null,
      clockMeta: null,
      warpMeta: null,
      storyCurve: [],
      annotations: [],
      diagramStops: new Set(events.map((e) => e.name)),
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    applySpotlightFlags(geom, geo, norm, filterInfo);
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: true });
    return attachProjectorsAndStops(geom, geo, norm, {
      scale: masterScale,
      scaleA: baseScaleA,
      scaleB: baseScaleB,
      dilationMap: baseDilationMap,
      isDynamic: true,
      dynKey,
      isRefitted: true,
      actorLabels: filterInfo.actorLabels,
    });
  }

  // ── Dynamic Sub-Engine 4: `clock` (`clock-strip` Phase Window Zoom, `clock-dial` Polar Face, `unrolled`) ──
  function prepareClockDynamic(geo, rawEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey) {
    const ck = { ...geo.clock, _rawAxisTicks: geo.axis?.ticks || [] };
    const proj = norm.projection;
    const baseEvs = norm.fitAxes ? filterInfo.matched : rawEvents;
    const win = resolveClockWindow(geo, norm, baseEvs);

    // Filter events strictly to active window when zoomed
    let activeEvs = baseEvs;
    if (win.isZoomed) {
      activeEvs = baseEvs.filter((ev) => {
        const isPro = ev.prologue || ev.era === "prologue" || (ck.prologue && ev.t !== undefined && ev.t < (ck.t0 ?? 0));
        if (win.isPrologueOnly) return isPro;
        if (isPro) return win.showPrologue;
        const lo = ev.tRange ? Math.min(ev.t, ev.tRange[0]) : ev.t;
        const hi = ev.tRange ? Math.max(ev.t, ev.tRange[1]) : ev.t;
        return hi >= win.winT0 - 0.5 && lo <= win.winT1 + 0.5;
      });
    }
    if (!activeEvs.length) {
      return buildEmptyStateGeom(geo, norm, dynKey, "No clock events fall inside the selected phase or filter.", RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT);
    }

    // ─── PROJECTION A: `clock-dial` (Polar Concentric Annular Track Rings + Outer Phase Bezel + Radial Spokes) ───
    if (proj === "clock-dial") {
      const proEvs = activeEvs.filter((e) => !win.isPrologueOnly && (e.prologue || e.era === "prologue" || (ck.prologue && e.t !== undefined && e.t < (ck.t0 ?? 0))));
      const mainEvs = activeEvs.filter((e) => !proEvs.includes(e));
      const hasProSidebar = win.showPrologue && proEvs.length > 0;
      const cx = hasProSidebar ? 755 : 700;
      const cy = 502;
      const rInner = 110;
      const rOuter = 312;
      const bezelR0 = 318;
      const bezelR1 = 350;
      const startDeg = ck.dial?.startAngle ?? ck.dial?.startAngleDeg ?? (win.isZoomed ? -135 : 15);
      const sweepDeg = ck.dial?.sweep ?? ck.dial?.sweepDeg ?? (win.isZoomed ? 270 : 330);
      const startRad = ((startDeg - 90) * Math.PI) / 180;
      const sweepRad = (sweepDeg * Math.PI) / 180;
      const span = Math.max(1e-6, win.winT1 - win.winT0);
      const angleOf = (t) => startRad + clamp((t - win.winT0) / span, 0, 1) * sweepRad;

      const rawTracks = norm.trackIds ? (geo.tracks || []).filter((t) => norm.trackIds.includes(t.id)) : (geo.tracks || []);
      const usedTrackIds = new Set(mainEvs.map((e) => e.track));
      const keptTracks = norm.fitAxes ? rawTracks.filter((t) => usedTrackIds.has(t.id)) : rawTracks;
      const finalTracks = keptTracks.length ? keptTracks : rawTracks;
      const ringGap = 4;
      const ringW = (rOuter - rInner - Math.max(0, finalTracks.length - 1) * ringGap) / Math.max(1, finalTracks.length);

      const rings = finalTracks.map((tr, i) => {
        const r0 = round(rInner + i * (ringW + ringGap));
        const r1 = round(r0 + ringW);
        const rMid = round((r0 + r1) / 2);
        return {
          ...tr,
          _idx: i,
          r0,
          r1,
          rMid,
          d: arcSectorPath(cx, cy, r0, r1, startRad, startRad + sweepRad),
        };
      });
      const trackById = new Map(rings.map((r) => [r.id, r]));

      // Outer phase bezel wedges
      const phaseArcs = (ck.phases || [])
        .filter((ph) => ph.t1 > win.winT0 + 0.5 && ph.t0 < win.winT1 - 0.5)
        .map((ph, i) => {
          const a0 = angleOf(Math.max(ph.t0, win.winT0));
          const a1 = angleOf(Math.min(ph.t1, win.winT1));
          const midA = (a0 + a1) / 2;
          return {
            ...ph,
            _idx: i,
            a0,
            a1,
            midAngle: midA,
            labelAt: [round(cx + Math.cos(midA) * ((bezelR0 + bezelR1) / 2)), round(cy + Math.sin(midA) * ((bezelR0 + bezelR1) / 2))],
            d: arcSectorPath(cx, cy, bezelR0, bezelR1, a0, a1),
          };
        });

      // Radial ticks & chimes
      const tmpProj = createClockProjector({ ...ck, t0: win.winT0, t1: win.winT1, prologue: null }, 0, 1000);
      const rawTicks = buildClockAdaptiveTicks(ck, tmpProj, mainEvs, win.winT0, win.winT1, win.isZoomed);
      const dialTicks = rawTicks
        .filter((tk) => tk._showLabel !== false)
        .map((tk) => {
          const ang = angleOf(tk.t);
          return {
            ...tk,
            angle: ang,
            p0: [round(cx + Math.cos(ang) * bezelR1), round(cy + Math.sin(ang) * bezelR1)],
            p1: [round(cx + Math.cos(ang) * (bezelR1 + (tk.major ? 9 : 5))), round(cy + Math.sin(ang) * (bezelR1 + (tk.major ? 9 : 5)))],
            labelAt: [round(cx + Math.cos(ang) * (bezelR1 + 19)), round(cy + Math.sin(ang) * (bezelR1 + 19))],
          };
        });

      const chimes = (ck.chimes || [])
        .filter((ch) => ch.t >= win.winT0 - 0.5 && ch.t <= win.winT1 + 0.5)
        .map((ch) => {
          const ang = angleOf(ch.t);
          return {
            ...ch,
            angle: ang,
            p0: [round(cx + Math.cos(ang) * rInner), round(cy + Math.sin(ang) * rInner)],
            p1: [round(cx + Math.cos(ang) * bezelR1), round(cy + Math.sin(ang) * bezelR1)],
          };
        });

      const radialSpokes = (geo.synchronies || [])
        .filter((sy) => sy.t >= win.winT0 - 0.5 && sy.t <= win.winT1 + 0.5)
        .map((sy, idx) => {
          const ang = angleOf(sy.t);
          const trs = (sy.tracks || []).map((tid) => trackById.get(tid)).filter(Boolean);
          const r0 = trs.length ? Math.min(...trs.map((t) => t.rMid)) : rInner;
          const r1 = trs.length ? Math.max(...trs.map((t) => t.rMid)) : rOuter;
          return {
            ...sy,
            _idx: idx,
            angle: ang,
            p0: [round(cx + Math.cos(ang) * r0), round(cy + Math.sin(ang) * r0)],
            p1: [round(cx + Math.cos(ang) * r1), round(cy + Math.sin(ang) * r1)],
          };
        });

      // Duration spans as concentric arc ribbons
      const spans = [];
      for (let i = 0; i < (geo.spans || []).length; i++) {
        const s = geo.spans[i];
        const tr = trackById.get(s.track);
        if (!tr || s.t1 < win.winT0 - 0.5 || s.t0 > win.winT1 + 0.5) continue;
        const a0 = angleOf(Math.max(s.t0, win.winT0));
        const a1 = angleOf(Math.min(s.t1, win.winT1));
        if (Math.abs(a1 - a0) < 0.03) continue;
        const midA = (a0 + a1) / 2;
        const rSp = round(tr.rMid + ringW * 0.22);
        spans.push({
          ...s,
          _idx: i,
          a0,
          a1,
          rMid: rSp,
          x0: round(cx + Math.cos(a0) * rSp),
          x1: round(cx + Math.cos(a1) * rSp),
          y: round(cy + Math.sin(midA) * rSp),
          h: 8,
          _arcD: arcStrokePath(cx, cy, rSp, a0, a1),
          _box: [round(cx + Math.cos(midA) * rSp - 20), round(cy + Math.sin(midA) * rSp - 8), round(cx + Math.cos(midA) * rSp + 20), round(cy + Math.sin(midA) * rSp + 8)],
        });
      }

      const prologueBox = hasProSidebar ? { x: 24, y: 120, w: 186, h: 780, label: ck.prologue?.label || "Memory & Past", dates: ck.prologue?.dates || "" } : null;
      const obstacles = [[0, 0, 1400, 74], [cx - 64, cy - 64, cx + 64, cy + 64]];
      const plotBounds = [hasProSidebar ? 216 : 20, 78, 1380, 922];

      const events = [];
      // Place prologue sidebar events cleanly stacked vertically
      proEvs.sort((a, b) => (a.t ?? 0) - (b.t ?? 0));
      proEvs.forEach((ev, i) => {
        const py = round(176 + ((i + 0.5) / Math.max(1, proEvs.length)) * 690);
        const px = 52;
        events.push({
          ...ev,
          _idx: events.length,
          _isPrologueDial: true,
          at: [px, py],
          _trackObj: trackById.get(ev.track) || rings[0] || null,
          _labelEnv: [22, 146, 206, 902],
          _trackEnv: [22, 120, 208, 910],
        });
      });

      // Place main dial events along their concentric track ring radius
      const byRing = new Map(rings.map((r) => [r.id, []]));
      mainEvs.forEach((ev) => {
        const ring = trackById.get(ev.track) || rings[0];
        const ang = angleOf(ev.t ?? win.winT0);
        const item = {
          ...ev,
          _idx: events.length,
          _dialAngle: ang,
          _dialR: ring ? ring.rMid : (rInner + rOuter) / 2,
          at: [round(cx + Math.cos(ang) * (ring ? ring.rMid : 220)), round(cy + Math.sin(ang) * (ring ? ring.rMid : 220))],
          _trackObj: ring || null,
          _labelEnv: plotBounds,
          _trackEnv: plotBounds,
        };
        events.push(item);
        if (ring) byRing.get(ring.id).push(item);
      });

      // Gently nudge nearly identical-angle events on the same ring radially so markers never stack
      for (const ring of rings) {
        const list = (byRing.get(ring.id) || []).sort((a, b) => a._dialAngle - b._dialAngle);
        for (let i = 1; i < list.length; i++) {
          if (Math.abs(list[i]._dialAngle - list[i - 1]._dialAngle) < 0.04) {
            const dr = i % 2 === 1 ? Math.min(11, ringW * 0.28) : -Math.min(11, ringW * 0.28);
            const nr = clamp(ring.rMid + dr, ring.r0 + 5, ring.r1 - 5);
            list[i]._dialR = nr;
            list[i].at = [round(cx + Math.cos(list[i]._dialAngle) * nr), round(cy + Math.sin(list[i]._dialAngle) * nr)];
          }
        }
      }

      const eventById = new Map(events.map((e) => [e.id, e]));
      const links = (geo.links || [])
        .map((l, idx) => {
          const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
          if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
          return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
        })
        .filter(Boolean);
      const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
      for (const l of links) {
        adjById.get(l.fromEv.id)?.links.push(l);
        adjById.get(l.fromEv.id)?.out.push(l);
        if (l.toEv.id !== l.fromEv.id) {
          adjById.get(l.toEv.id)?.links.push(l);
          adjById.get(l.toEv.id)?.in.push(l);
        }
        l.fromEv._degree = (l.fromEv._degree || 0) + 1;
        l.toEv._degree = (l.toEv._degree || 0) + 1;
      }

      const dialMeta = {
        cx,
        cy,
        rInner,
        rOuter,
        bezelR0,
        bezelR1,
        startRad,
        sweepRad,
        winT0: win.winT0,
        winT1: win.winT1,
        format: ck.format || "HH:MM",
        formatTime: tmpProj.formatTime,
        title: win.label || geo.calendar || "Clock Dial",
        rings,
        phaseArcs,
        ticks: dialTicks,
        chimes,
        radialSpokes,
        prologueBox,
        angleOf,
      };

      const geom = {
        archetype: "clock",
        isV2: true,
        railLeft: RAIL_LEFT,
        railRight: RAIL_RIGHT,
        plotLeft: PLOT_LEFT,
        plotRight: PLOT_RIGHT,
        cartouche: geo.cartouche || null,
        calendar: geo.calendar || "",
        axis: null,
        secondaryAxes: [],
        scaleBreaks: [],
        eras: [],
        tracks: rings,
        trackById,
        spans,
        events,
        eventById,
        links,
        ribbons: [],
        sessions: [],
        synchronies: [],
        correspondences: [],
        channels: null,
        clockMeta: null,
        dialMeta,
        warpMeta: null,
        storyCurve: [],
        annotations: [],
        diagramStops: new Set(events.map((e) => e.name)),
        adjById,
        roadGeoms: [],
        laneGeoms: [],
        lineGeoms: [],
        peaks: [],
        trees: [],
      };
      applySpotlightFlags(geom, geo, norm, filterInfo);
      populateSoftObstaclesAndPlaceLabels(geom, obstacles, [20, 76, 1380, 924], null, { isRefitted: true });
      return attachProjectorsAndStops(geom, geo, norm, { isDynamic: true, dynKey, isRefitted: true, actorLabels: filterInfo.actorLabels });
    }

    // ─── PROJECTION B: `unrolled` (Continuous Chronology with Secondary Calendar Ticks!) ───
    if (proj === "unrolled") {
      const proEvs = activeEvs.filter((e) => !win.isPrologueOnly && (e.prologue || e.era === "prologue" || (ck.prologue && e.t !== undefined && e.t < (ck.t0 ?? 0))));
      const hasPro = proEvs.length > 0 && !!ck.prologue;
      const useWorldT = activeEvs.some((e) => e.worldT !== undefined);
      let unrolledScaleSpec = ck.unrolledScale || null;
      if (!unrolledScaleSpec) {
        const segs = [];
        if (hasPro && !useWorldT) {
          segs.push({ id: "prologue", t0: ck.prologue.t0 ?? -105, t1: ck.prologue.t1 ?? -5, weight: 1.0, mode: "linear", breakAfter: true, _synthesizedBreak: "prologue-gap" });
        }
        const vals = (useWorldT ? activeEvs : activeEvs.filter((e) => !proEvs.includes(e))).map((e) => (useWorldT ? (e.worldT ?? e.t) : e.t)).filter(Number.isFinite);
        const mn = vals.length ? Math.min(...vals) : win.winT0;
        const mx = vals.length ? Math.max(...vals) : win.winT1;
        segs.push({ id: "main-chron", t0: useWorldT ? mn : win.winT0, t1: useWorldT ? Math.max(mn + 1, mx) : win.winT1, weight: 3.6, mode: "linear", breakAfter: false });
        unrolledScaleSpec = { unit: ck.format === "day" ? "era" : ck.format || "era", segments: segs };
      }
      const uScale = createScale(unrolledScaleSpec, PLOT_LEFT, PLOT_RIGHT, false, { minSegW: 110 });
      const eraTop = 72, axisY = 132, tracksTop = 160, tracksBot = 922;
      const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
      const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

      const eras = uScale.segments.map((seg, i) => {
        const lbl = seg.id === "prologue" ? (ck.prologue?.label || "Backstory") : (win.label || geo.calendar || "Main Chronology");
        const dates = seg.id === "prologue" ? (ck.prologue?.dates || "") : "";
        return { id: seg.id, segment: seg.id, label: lbl, dates, _idx: i, xLeft: seg.p0, xRight: seg.p1, yTop: eraTop, yBottom: tracksBot, _hdr: fitColumnHeader(lbl, seg.p1 - seg.p0, 8.6, 6.4) };
      });

      const rawTracks = norm.trackIds ? (geo.tracks || []).filter((t) => norm.trackIds.includes(t.id)) : (geo.tracks || []);
      const { tracks, prunedTrackCount } = layoutDynamicTracks(rawTracks.length ? rawTracks : geo.tracks || [], activeEvs, [], [], tracksTop, tracksBot, PLOT_LEFT, PLOT_RIGHT, RAIL_LEFT, RAIL_RIGHT, { pruneEmpty: norm.fitAxes });
      const trackById = new Map(tracks.map((t) => [t.id, t]));
      for (const tr of tracks) tr._spineY = round(tr.yTop + (tr.yBottom - tr.yTop) * 0.52);

      const evByTrack = new Map(tracks.map((t) => [t.id, []]));
      const events = activeEvs.map((ev, idx) => {
        const tr = trackById.get(ev.track) || tracks[0] || null;
        const val = useWorldT && ev.worldT !== undefined ? ev.worldT : ev.t ?? 0;
        const isPro = proEvs.includes(ev);
        const x = uScale.project(val, isPro && !useWorldT ? "prologue" : undefined);
        const y = tr ? tr._spineY : 480;
        const item = {
          ...ev,
          _idx: idx,
          at: [round(x), round(y)],
          _trackObj: tr,
          _labelEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
          _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
        };
        if (tr) evByTrack.get(tr.id).push(item);
        return item;
      });
      for (const tr of tracks) {
        const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
        for (let i = 1; i < list.length; i++) {
          if (Math.abs(list[i].at[0] - list[i - 1].at[0]) < 13 && Math.abs(list[i].at[1] - list[i - 1].at[1]) < 12) {
            list[i].at[1] = round(clamp(tr._spineY + (list[i - 1].at[1] <= tr._spineY ? 14 : -14), tr.yTop + 14, tr.yBottom - 14));
          }
        }
      }

      // Spans
      const spans = [];
      const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
      for (let i = 0; i < (geo.spans || []).length; i++) {
        const s = geo.spans[i];
        const tr = trackById.get(s.track);
        if (!tr || s.t1 < uScale.minT - 0.5 || s.t0 > uScale.maxT + 0.5) continue;
        const sx0 = uScale.project(clamp(s.t0, uScale.minT, uScale.maxT), s.kind === "prologue" ? "prologue" : undefined);
        const sx1 = uScale.project(clamp(s.t1, uScale.minT, uScale.maxT), s.kind === "prologue" ? "prologue" : undefined);
        const item = { ...s, _idx: i, x0: Math.min(sx0, sx1), x1: Math.max(sx0, sx1, Math.min(sx0, sx1) + 8) };
        spans.push(item);
        spansByTrack.get(tr.id).push(item);
      }
      for (const tr of tracks) {
        const spList = spansByTrack.get(tr.id) || [];
        const spH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, uScale.breaks);
        tr._spanZoneH = spH;
        if (spH > 0) {
          const usableBot = Math.max(tr.yTop + 26, tr.yBottom - spH);
          const newSpine = round(tr.yTop + (usableBot - tr.yTop) * 0.52);
          const dy = newSpine - tr._spineY;
          tr._spineY = newSpine;
          for (const ev of evByTrack.get(tr.id) || []) {
            ev.at[1] = round(clamp(ev.at[1] + dy, tr.yTop + 12, usableBot - 12));
            ev._labelEnv = [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, usableBot - 2)];
          }
        }
        for (const s of spList) obstacles.push(s._box);
      }

      const rawTicks = ck.unrolledTicks || geo.axis?.ticks || [];
      const ticks = buildDynamicTicks(rawTicks, uScale, events);
      // Secondary calendar ticks from `ev.altCalendarDate` (e.g. Gregorian vs House calendar on Piranesi!)
      const rawSec = [];
      const seenSec = new Set();
      for (const ev of [...events].sort((a, b) => a.at[0] - b.at[0])) {
        const alt = ev.altCalendarDate || (useWorldT && ev.clockValue ? ev.clockValue : "");
        if (!alt || seenSec.has(foldStr(alt))) continue;
        seenSec.add(foldStr(alt));
        rawSec.push({ x: ev.at[0], label: alt, major: false });
      }
      const secondaryTicks = declutterTicks(rawSec, uScale.breaks);
      const axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: "Unrolled Chronology →", ticks, secondaryTicks };

      const eventById = new Map(events.map((e) => [e.id, e]));
      const links = (geo.links || [])
        .map((l, idx) => {
          const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
          if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
          return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
        })
        .filter(Boolean);
      const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
      for (const l of links) {
        adjById.get(l.fromEv.id)?.links.push(l);
        adjById.get(l.fromEv.id)?.out.push(l);
        if (l.toEv.id !== l.fromEv.id) {
          adjById.get(l.toEv.id)?.links.push(l);
          adjById.get(l.toEv.id)?.in.push(l);
        }
        l.fromEv._degree = (l.fromEv._degree || 0) + 1;
        l.toEv._degree = (l.toEv._degree || 0) + 1;
      }

      const geom = {
        archetype: "chronicle",
        isV2: true,
        railLeft: RAIL_LEFT,
        railRight: RAIL_RIGHT,
        plotLeft: PLOT_LEFT,
        plotRight: PLOT_RIGHT,
        cartouche: geo.cartouche || null,
        calendar: geo.calendar || "",
        axis,
        secondaryAxes: [],
        scaleBreaks: uScale.breaks,
        eras,
        tracks,
        trackById,
        spans,
        events,
        eventById,
        links,
        ribbons: [],
        sessions: [],
        synchronies: [],
        correspondences: [],
        channels: null,
        clockMeta: null,
        warpMeta: null,
        storyCurve: [],
        annotations: [],
        diagramStops: new Set(events.map((e) => e.name)),
        adjById,
        roadGeoms: [],
        laneGeoms: [],
        lineGeoms: [],
        peaks: [],
        trees: [],
      };
      applySpotlightFlags(geom, geo, norm, filterInfo);
      populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: true });
      return attachProjectorsAndStops(geom, geo, norm, { scale: uScale, isDynamic: true, dynKey, isRefitted: true, prunedTrackCount, actorLabels: filterInfo.actorLabels });
    }

    // ─── PROJECTION C: `clock-strip` Dynamic (Phase Window Zoom + Empty Prologue Auto-Collapse!) ───
    const dynClockSpec = {
      ...ck,
      t0: win.winT0,
      t1: win.winT1,
      prologue: win.showPrologue ? ck.prologue : null,
    };
    const clockProj = createClockProjector(dynClockSpec, PLOT_LEFT, PLOT_RIGHT);
    const phaseTop = 74, phaseBot = 98, axisY = 122, tracksTop = 148, tracksBot = 922;
    const scaleBreaks = clockProj.hasPrologue ? [{ x: clockProj.breakX, x0: clockProj.proX1, x1: clockProj.mainX0, afterId: "prologue" }] : [];
    const obstacles = [[0, 0, PLOT_LEFT - 2, 960], [0, 0, 1400, tracksTop - 2]];
    const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

    const visPhases = win.isPrologueOnly
      ? [{ label: ck.prologue?.label || "Prologue", t0: win.winT0, t1: win.winT1, x0: clockProj.mainX0, x1: clockProj.mainX1, tone: "dawn" }]
      : (ck.phases || [])
          .filter((ph) => ph.t1 > win.winT0 + 0.2 && ph.t0 < win.winT1 - 0.2)
          .map((ph) => ({
            ...ph,
            x0: clockProj.project(Math.max(ph.t0, win.winT0), false),
            x1: clockProj.project(Math.min(ph.t1, win.winT1), false),
          }));
    const visChimes = (ck.chimes || [])
      .filter((ch) => !win.isPrologueOnly && ch.t >= win.winT0 - 0.2 && ch.t <= win.winT1 + 0.2)
      .map((ch) => ({ ...ch, x: clockProj.project(ch.t, false) }));

    const clockMeta = {
      ...dynClockSpec,
      proj: clockProj,
      phaseTop,
      phaseBot,
      phases: visPhases,
      chimes: visChimes,
    };

    const ticks = buildClockAdaptiveTicks(ck, clockProj, activeEvs, win.winT0, win.winT1, win.isZoomed);
    const axis = {
      y: axisY,
      xLeft: clockProj.hasPrologue ? clockProj.mainX0 : PLOT_LEFT,
      xRight: PLOT_RIGHT,
      label: win.isZoomed ? `${win.label} →` : geo.axis?.label || "",
      ticks,
      secondaryTicks: [],
    };

    const rawTracks = norm.trackIds ? (geo.tracks || []).filter((t) => norm.trackIds.includes(t.id)) : (geo.tracks || []);
    const { tracks, prunedTrackCount } = layoutDynamicTracks(rawTracks.length ? rawTracks : geo.tracks || [], activeEvs, [], [], tracksTop, tracksBot, PLOT_LEFT, PLOT_RIGHT, RAIL_LEFT, RAIL_RIGHT, { pruneEmpty: norm.fitAxes });
    const trackById = new Map(tracks.map((t) => [t.id, t]));

    // Spans clamped to [mainX0, mainX1] with _clippedLeft/_clippedRight
    const spans = [];
    const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
    for (let i = 0; i < (geo.spans || []).length; i++) {
      const s = geo.spans[i];
      const tr = trackById.get(s.track);
      if (!tr) continue;
      if (s.t1 < win.winT0 - 0.5 || s.t0 > win.winT1 + 0.5) continue;
      const clippedL = s.t0 < win.winT0 - 0.5;
      const clippedR = s.t1 > win.winT1 + 0.5;
      const sx0 = clippedL ? clockProj.mainX0 : clockProj.project(s.t0, false);
      const sx1 = clippedR ? clockProj.mainX1 : clockProj.project(s.t1, false);
      const item = {
        ...s,
        _idx: i,
        x0: round(Math.min(sx0, sx1)),
        x1: round(Math.max(sx0, sx1, Math.min(sx0, sx1) + 8)),
        _clippedLeft: clippedL,
        _clippedRight: clippedR,
      };
      spans.push(item);
      spansByTrack.get(tr.id).push(item);
    }
    for (const tr of tracks) {
      const spList = spansByTrack.get(tr.id) || [];
      const spH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, scaleBreaks);
      tr._spanZoneH = spH;
      const usableBot = Math.max(tr.yTop + 26, tr.yBottom - spH);
      tr._spineY = round(tr.yTop + (usableBot - tr.yTop) * 0.52);
      for (const s of spList) obstacles.push(s._box);
    }

    const evByTrack = new Map(tracks.map((t) => [t.id, []]));
    const events = activeEvs.map((ev, idx) => {
      const tr = trackById.get(ev.track) || tracks[0] || null;
      const isPro = !win.isPrologueOnly && (ev.prologue || ev.era === "prologue" || (clockProj.hasPrologue && ev.t < win.winT0));
      const x = clockProj.project(ev.t ?? win.winT0, isPro);
      const y = tr ? tr._spineY : 480;
      const xRange = ev.tRange ? [clockProj.project(clamp(ev.tRange[0], win.winT0, win.winT1), isPro), clockProj.project(clamp(ev.tRange[1], win.winT0, win.winT1), isPro)] : null;
      const item = {
        ...ev,
        _idx: idx,
        at: [round(x), round(y)],
        _xRange: xRange,
        _trackObj: tr,
        _labelEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - (tr._spanZoneH || 0) - 2)] : plotBounds,
        _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
      };
      if (tr) evByTrack.get(tr.id).push(item);
      return item;
    });
    for (const tr of tracks) {
      const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
      for (let i = 1; i < list.length; i++) {
        if (Math.abs(list[i].at[0] - list[i - 1].at[0]) < 13 && Math.abs(list[i].at[1] - list[i - 1].at[1]) < 12) {
          list[i].at[1] = round(clamp(tr._spineY + (list[i - 1].at[1] <= tr._spineY ? 14 : -14), tr.yTop + 14, tr.yBottom - (tr._spanZoneH || 0) - 14));
        }
      }
    }

    const synchronies = (geo.synchronies || [])
      .filter((sy) => !win.isPrologueOnly && sy.t >= win.winT0 - 0.5 && sy.t <= win.winT1 + 0.5)
      .map((sy, idx) => {
        const x = clockProj.project(sy.t, false);
        const trs = (sy.tracks || []).map((tid) => trackById.get(tid)).filter(Boolean);
        return { ...sy, _idx: idx, x, y0: round(trs.length ? Math.min(...trs.map((t) => t._spineY)) : tracksTop + 10), y1: round(trs.length ? Math.max(...trs.map((t) => t._spineY)) : tracksBot - 10) };
      });

    const eventById = new Map(events.map((e) => [e.id, e]));
    const links = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
        if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
        return Object.assign({ ...l, _idx: idx, fromEv, toEv }, computeInlineLinkGeom(fromEv, toEv, l));
      })
      .filter(Boolean);
    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of links) {
      adjById.get(l.fromEv.id)?.links.push(l);
      adjById.get(l.fromEv.id)?.out.push(l);
      if (l.toEv.id !== l.fromEv.id) {
        adjById.get(l.toEv.id)?.links.push(l);
        adjById.get(l.toEv.id)?.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    const geom = {
      archetype: "clock",
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes: [],
      scaleBreaks,
      eras: [],
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      ribbons: [],
      sessions: [],
      synchronies,
      correspondences: [],
      channels: null,
      clockMeta,
      warpMeta: null,
      storyCurve: [],
      annotations: [],
      diagramStops: new Set(events.map((e) => e.name)),
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    applySpotlightFlags(geom, geo, norm, filterInfo);
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: win.isZoomed || norm.fitAxes });
    return attachProjectorsAndStops(geom, geo, norm, { isDynamic: true, dynKey, isRefitted: win.isZoomed || norm.fitAxes, prunedTrackCount, domain: [win.winT0, win.winT1], actorLabels: filterInfo.actorLabels });
  }

  // ── Dynamic Sub-Engine 5: `chronicle`, `braid`, & `cycle` (`fitAxes`, `causal-loop`, `calendar-worlds`) ──
  function prepareLinearOrCycleDynamic(geo, rawEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey) {
    const archetype = geo.archetype || "chronicle";
    const isCycle = archetype === "cycle";
    const isCausalLoop = isCycle && norm.projection === "causal-loop";
    const isBraid = archetype === "braid" && (geo.ribbons?.length || geo.sessions?.length);

    const activeEvs = norm.fitAxes ? filterInfo.matched : rawEvents;
    if (!activeEvs.length) {
      return buildEmptyStateGeom(geo, norm, dynKey, "No events match the active filter.", RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT);
    }

    const shouldTighten = !isCausalLoop && (norm.fitAxes || !!norm.domain) && (activeEvs.length < rawEvents.length || !!norm.domain || norm.variantDate);
    let activeScale = null;
    let elidedEraCount = 0;
    let domMin = -Infinity, domMax = Infinity;

    if (!isCausalLoop && geo.scale?.segments?.length) {
      if (shouldTighten) {
        const items = activeEvs.map((e) => ({
          t: e.t,
          t0: e.tRange ? Math.min(e.t, e.tRange[0]) : e.t,
          t1: e.tRange ? Math.max(e.t, e.tRange[1]) : e.t,
          segId: e.segment,
          narrativeRole: e.narrativeRole,
        }));
        const res = tightenScale(geo.scale, items, { start: PLOT_LEFT, end: PLOT_RIGHT, domain: norm.domain });
        if (res) {
          activeScale = res.scale;
          elidedEraCount = res.elidedEraCount;
          domMin = res.domMin;
          domMax = res.domMax;
        }
      }
      if (!activeScale) {
        activeScale = createScale(geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
        domMin = activeScale.minT;
        domMax = activeScale.maxT;
      }
    }

    // Vertical layout geometry
    let eraTop = 72, axisY = 132, tracksTop = 156, tracksBot = 922;
    let channels = null;
    const obstacles = [[0, 0, PLOT_LEFT - 2, 960]];
    if (isCausalLoop) {
      const topStart = 74, topEnd = 154;
      axisY = 180;
      tracksTop = 204;
      tracksBot = 922;
      channels = { top: [topStart, topEnd], bottom: null, topLabel: "BOOTSTRAP & FEEDBACK", period: geo.cycle?.period ?? null, closedLoop: !!geo.cycle?.closedLoop };
      obstacles.push([0, topStart, 1400, tracksTop - 2]);
    } else if (isCycle) {
      channels = cycleChannels(geo, activeEvs, activeScale, norm.linkFilter);
      eraTop = channels.top ? channels.top[1] + 4 : 74;
      axisY = eraTop + 42;
      tracksTop = axisY + 18;
      tracksBot = channels.bottom ? channels.bottom[0] - 8 : 922;
      obstacles.push([0, 74, 1400, tracksTop - 2]);
      if (channels.bottom) obstacles.push([0, tracksBot + 6, 1400, 960]);
    } else {
      obstacles.push([0, 0, 1400, tracksTop - 2]);
    }
    const plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];
    const scaleBreaks = activeScale ? activeScale.breaks : [];

    // Filter sessions/ribbons if braid (and shift session times when variantDate swaps an event's t!)
    const activeEvIdSet = new Set(activeEvs.map((e) => e.id));
    const activeEvByIdPre = new Map(activeEvs.map((e) => [e.id, e]));
    let filteredSessions = (geo.sessions || []).map((s) => {
      if (norm.variantDate && s.eventId) {
        const ev = activeEvByIdPre.get(s.eventId);
        if (ev && ev._variantActive && ev.t !== undefined && ev.tAlt !== undefined && s.t0 !== undefined && s.t1 !== undefined) {
          const half = Math.max(0.5, (s.t1 - s.t0) / 2);
          return { ...s, t0: ev.t - half, t1: ev.t + half, segment: undefined };
        }
      }
      return s;
    });
    let filteredRibbons = geo.ribbons || [];
    if (isBraid && norm.fitAxes) {
      filteredSessions = filteredSessions.filter((s) => (s.eventId ? activeEvIdSet.has(s.eventId) : (!norm.trackIds || norm.trackIds.includes(s.region))));
      if (filterInfo.hasActorFilter && filterInfo.primaryRibbonIds?.size) {
        const keepR = new Set([...filterInfo.primaryRibbonIds, ...(filterInfo.copresentRibbonIds || [])]);
        filteredRibbons = (geo.ribbons || []).filter((r) => keepR.has(r.id));
      } else {
        const usedR = new Set();
        for (const s of filteredSessions) for (const m of s.members || []) usedR.add(m);
        filteredRibbons = (geo.ribbons || []).filter((r) => usedR.has(r.id));
      }
      const keepRSet = new Set(filteredRibbons.map((r) => r.id));
      filteredSessions = filteredSessions.map((s) => ({ ...s, members: (s.members || []).filter((m) => keepRSet.has(m)) })).filter((s) => s.members.length > 0);
    }

    // Filter spans
    const rawSpans = isCausalLoop
      ? []
      : (geo.spans || []).filter((s) => {
          if (norm.trackIds && !norm.trackIds.includes(s.track)) return false;
          if (norm.fitAxes) {
            if (norm.activeBooks.length && s.books?.length && !s.books.some((b) => norm.activeBooks.includes(b))) return false;
            if (norm.activeBooks.length && !s.books?.length && !norm.includeContext) return false;
            if (s.t0 !== undefined && s.t1 !== undefined && (s.t1 < domMin - 0.5 || s.t0 > domMax + 0.5)) return false;
            if (filterInfo.hasActorFilter) {
              const fa = new Set(norm.actorList.map(foldStr));
              const hitAct = s.actors?.some((a) => fa.has(foldStr(a)) || fa.has(slugStr(a)));
              const hitEv = activeEvs.some((ev) => (ev.track || ev.region) === s.track && ev.t !== undefined && ev.t >= s.t0 - 2 && ev.t <= s.t1 + 2);
              if (!hitAct && !hitEv) return false;
            }
          }
          return true;
        });

    // Tracks (pruned & redistributed when fitAxes!)
    const rawTracksAll = (isBraid && geo.regions?.length ? geo.regions : geo.tracks) || [];
    const rawTracksScoped = norm.trackIds ? rawTracksAll.filter((t) => norm.trackIds.includes(t.id)) : rawTracksAll;
    const { tracks, prunedTrackCount } = layoutDynamicTracks(
      rawTracksScoped.length ? rawTracksScoped : rawTracksAll,
      activeEvs,
      rawSpans,
      filteredSessions,
      tracksTop,
      tracksBot,
      PLOT_LEFT,
      PLOT_RIGHT,
      RAIL_LEFT,
      RAIL_RIGHT,
      { pruneEmpty: norm.fitAxes, isBraid },
    );
    const trackById = new Map(tracks.map((t) => [t.id, t]));

    // Spans projection + boundary clipping
    const spans = [];
    const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
    for (let i = 0; i < rawSpans.length; i++) {
      const s = rawSpans[i];
      const tr = trackById.get(s.track);
      if (!tr) continue;
      const clippedL = shouldTighten && s.t0 !== undefined && s.t0 < domMin - 0.5;
      const clippedR = shouldTighten && s.t1 !== undefined && s.t1 > domMax + 0.5;
      const sx0 = clippedL ? PLOT_LEFT : s.t0 !== undefined && activeScale ? activeScale.project(s.t0, s.segment) : s.x0 ?? PLOT_LEFT + 10;
      const sx1 = clippedR ? PLOT_RIGHT : s.t1 !== undefined && activeScale ? activeScale.project(s.t1, s.segment) : s.x1 ?? sx0 + 60;
      const x0Early = !clippedL && s.t0Range && activeScale ? activeScale.project(s.t0Range[0], s.segment) : undefined;
      const x1Late = !clippedR && s.t1Range && activeScale ? activeScale.project(s.t1Range[1], s.segment) : undefined;
      const item = {
        ...s,
        _idx: i,
        x0: round(Math.min(sx0, sx1)),
        x1: round(Math.max(Math.min(sx0, sx1) + 8, Math.max(sx0, sx1))),
        x0Early: x0Early !== undefined ? round(Math.min(x0Early, sx0)) : undefined,
        x1Late: x1Late !== undefined ? round(Math.max(x1Late, sx1)) : undefined,
        _clippedLeft: clippedL,
        _clippedRight: clippedR,
      };
      spans.push(item);
      spansByTrack.get(tr.id).push(item);
    }
    for (const tr of tracks) {
      const spList = spansByTrack.get(tr.id) || [];
      const reservedSpanH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, scaleBreaks);
      tr._spanZoneH = reservedSpanH;
      const usableBot = Math.max(tr.yTop + 26, tr.yBottom - reservedSpanH);
      tr._spineY = round(tr.yTop + (usableBot - tr.yTop) * 0.52);
      for (const s of spList) obstacles.push(s._box);
    }

    // Events projection
    const evByTrack = new Map(tracks.map((t) => [t.id, []]));
    const events = activeEvs.map((ev, idx) => {
      const tr = trackById.get(ev.track || ev.region) || tracks[0] || null;
      const x = !isCausalLoop && ev.t !== undefined && activeScale ? activeScale.project(ev.t, ev.segment) : ev.at?.[0] ?? PLOT_LEFT + 40;
      const y = tr ? tr._spineY : 480;
      const xRange = !isCausalLoop && ev.tRange && activeScale ? [activeScale.project(ev.tRange[0], ev.segment), activeScale.project(ev.tRange[1], ev.segment)] : null;
      const xAlt = !isCausalLoop && ev.tAlt !== undefined && activeScale ? activeScale.project(ev.tAlt, ev.segment) : null;
      const segXEnv = (() => {
        if (!scaleBreaks.length) return [PLOT_LEFT + 4, PLOT_RIGHT - 4];
        let lo = PLOT_LEFT + 4, hi = PLOT_RIGHT - 4;
        for (const br of scaleBreaks) {
          if (br.x === undefined) continue;
          if (br.x < x - 2) lo = Math.max(lo, br.x + 8);
          else if (br.x > x + 2) hi = Math.min(hi, br.x - 8);
        }
        return hi - lo >= 70 ? [lo, hi] : [PLOT_LEFT + 4, PLOT_RIGHT - 4];
      })();
      const item = {
        ...ev,
        _idx: idx,
        at: [round(x), round(y)],
        _xRange: xRange,
        _xAlt: xAlt,
        _trackObj: tr,
        _labelEnv: tr ? [segXEnv[0], Math.max(tracksTop + 2, tr.yTop + 2), segXEnv[1], Math.min(tracksBot - 2, tr.yBottom - (tr._spanZoneH || 0) - 2)] : plotBounds,
        _trackEnv: tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds,
      };
      if (tr) evByTrack.get(tr.id).push(item);
      return item;
    });

    const eventById = new Map(events.map((e) => [e.id, e]));
    let rawLinks = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
        if (!fromEv || !toEv || !linkPassesFilter(l, norm.linkFilter)) return null;
        return { ...l, _idx: idx, fromEv, toEv };
      })
      .filter(Boolean);

    // Causal-Loop DAG ranking (overrides X coordinates + computes sccBrackets!)
    let sccBrackets = [];
    let eras = [];
    let axis = null;
    if (isCausalLoop) {
      const dag = layoutCausalDAG(events, rawLinks, tracks, geo.cycle, PLOT_LEFT, PLOT_RIGHT);
      sccBrackets = dag.sccBrackets;
      const stepCount = Math.min(8, Math.max(2, Math.round(dag.maxRank) + 1));
      const cTicks = [];
      for (let i = 0; i < stepCount; i++) {
        const u = stepCount > 1 ? i / (stepCount - 1) : 0;
        const tx = round(PLOT_LEFT + 36 + u * (PLOT_RIGHT - PLOT_LEFT - 72));
        cTicks.push({ x: tx, t: i, label: i === 0 ? "Origin" : `Step ${i + 1}`, major: i === 0 || i === stepCount - 1 });
      }
      axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: "Causal / Loop Depth →", ticks: declutterTicks(cTicks, []), secondaryTicks: [] };
      // Refresh label envelopes after causal X assignment
      for (const ev of events) {
        const tr = ev._trackObj;
        ev._labelEnv = tr ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)] : plotBounds;
      }
    } else {
      eras = activeScale ? buildDynamicEras(geo.eras || [], activeScale, events, geo.scale?.segments || [], { eraTop, eraBot: tracksBot, isCycle }) : [];
      const ticks = activeScale ? buildDynamicTicks(geo.axis?.ticks || [], activeScale, events) : [];
      const secTicks = declutterTicks(
        (geo.axis?.secondaryTicks || [])
          .filter((tk) => tk.t === undefined || (tk.t >= domMin - 0.5 && tk.t <= domMax + 0.5))
          .map((tk) => ({ ...tk, x: activeScale && tk.t !== undefined ? activeScale.project(tk.t, tk.segment) : tk.x })),
        scaleBreaks,
      );
      axis = { y: axisY, xLeft: PLOT_LEFT, xRight: PLOT_RIGHT, label: geo.axis?.label || "", ticks, secondaryTicks: secTicks };
    }

    // Separate simultaneous events on same track
    for (const tr of tracks) {
      const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
      for (let i = 1; i < list.length; i++) {
        if (Math.abs(list[i].at[0] - list[i - 1].at[0]) < 13 && Math.abs(list[i].at[1] - list[i - 1].at[1]) < 12) {
          list[i].at[1] = round(clamp(tr._spineY + (list[i - 1].at[1] <= tr._spineY ? 14 : -14), tr.yTop + 14, tr.yBottom - (tr._spanZoneH || 0) - 14));
        }
      }
    }

    // Braid ribbons & sessions
    let ribbons = [];
    let sessions = [];
    if (isBraid) {
      const res = layoutBraid(geo, activeScale, tracks, events, PLOT_LEFT, PLOT_RIGHT, tracksTop, tracksBot, {
        ribbons: filteredRibbons,
        sessions: filteredSessions,
        domMin,
        domMax,
        isRefitted: shouldTighten,
      });
      ribbons = res.ribbons;
      sessions = res.sessions;
    }

    // Links routing (in `causal-loop`, ONLY `_feedback === true` climbs into top highway!)
    let links;
    if (isCausalLoop && channels) {
      const fb = rawLinks.filter((l) => l._feedback).map((l) => Object.assign(l, { channel: "top" }));
      const fwd = rawLinks.filter((l) => !l._feedback);
      if (fb.length) routeCycleHighways(fb, channels.top, [922, 922]);
      for (const l of fwd) Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l));
      links = [...fb, ...fwd];
    } else if (isCycle && channels) {
      const { inlineLinks } = routeCycleHighways(rawLinks, channels.top, channels.bottom);
      for (const l of inlineLinks) Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l));
      links = rawLinks;
    } else {
      links = rawLinks.map((l) => Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l)));
    }

    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of links) {
      adjById.get(l.fromEv.id)?.links.push(l);
      adjById.get(l.fromEv.id)?.out.push(l);
      if (l.toEv.id !== l.fromEv.id) {
        adjById.get(l.toEv.id)?.links.push(l);
        adjById.get(l.toEv.id)?.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    // Cycle Cross-World Portal Stubs (when a world/track or era was isolated away!)
    const portalStubs = [];
    if (isCycle && norm.fitAxes && (norm.trackIds?.length || norm.activeEras?.length || norm.loopId)) {
      const origEvById = new Map(rawEvents.map((e) => [e.id, e]));
      const origTrById = new Map((geo.tracks || []).map((t) => [t.id, t]));
      const stubCountByEv = new Map();
      for (const l of geo.links || []) {
        if (!linkPassesFilter(l, norm.linkFilter)) continue;
        const hasFrom = eventById.has(l.from), hasTo = eventById.has(l.to);
        if (hasFrom === hasTo) continue;
        const visEv = hasFrom ? eventById.get(l.from) : eventById.get(l.to);
        const hiddenEv = origEvById.get(hasFrom ? l.to : l.from);
        if (!visEv || !hiddenEv) continue;
        const cnt = stubCountByEv.get(visEv.id) || 0;
        if (cnt >= 2) continue;
        stubCountByEv.set(visEv.id, cnt + 1);
        const hiddenTr = origTrById.get(hiddenEv.track);
        const destLbl = shortAxisTitle(hiddenTr?.label || hiddenEv.date || hiddenEv.name, "Other World");
        const dir = hasFrom ? "out" : "in";
        const label = dir === "out" ? `⑂ → ${destLbl}` : `⑂ ← ${destLbl}`;
        const pw = round(measureText(label, 7.2, { bold: true }) + 10);
        const sx = round(clamp(visEv.at[0] + (dir === "out" ? 18 : -18 - pw), PLOT_LEFT + 4, PLOT_RIGHT - pw - 4));
        const sy = round(clamp(visEv.at[1] + (cnt === 0 ? -18 : 16), tracksTop + 8, tracksBot - 16));
        portalStubs.push({ event: visEv, dir, otherEv: hiddenEv, kind: l.kind, label, x: sx, y: sy, w: pw, h: 14 });
        obstacles.push([sx - 2, sy - 2, sx + pw + 2, sy + 16]);
      }
    }

    // Cycle Periodic Harmonic Grid (e.g. Dark 33-year harmonic overlay!)
    const harmonicArcs = [];
    if (isCycle && !isCausalLoop && norm.showHarmonicGrid && geo.cycle?.period && activeScale) {
      const period = geo.cycle.period;
      // Place subtle vertical harmonic dividers at center of each kept era segment + period label
      for (let i = 0; i < eras.length; i++) {
        const e = eras[i];
        const mx = round((e.xLeft + e.xRight) / 2);
        harmonicArcs.push({ x: mx, y0: tracksTop, y1: tracksBot, period, label: `${period} yr` });
      }
    }

    const geom = {
      archetype,
      isV2: true,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes: [],
      scaleBreaks,
      eras,
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      ribbons,
      sessions,
      synchronies: [],
      correspondences: [],
      channels,
      clockMeta: null,
      warpMeta: null,
      storyCurve: [],
      annotations: [],
      portalStubs,
      harmonicArcs,
      sccBrackets,
      diagramStops: new Set(events.map((e) => e.name)),
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    applySpotlightFlags(geom, geo, norm, filterInfo);
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, null, { isRefitted: shouldTighten || isCausalLoop });
    return attachProjectorsAndStops(geom, geo, norm, {
      scale: activeScale,
      isDynamic: true,
      dynKey,
      isRefitted: shouldTighten || isCausalLoop,
      prunedTrackCount,
      elidedEraCount,
      domain: activeScale ? [activeScale.minT, activeScale.maxT] : null,
      actorLabels: filterInfo.actorLabels,
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ── STANDARD 3: THE ENGRAVED CHART ──
  // ═══════════════════════════════════════════════════════════════════════════
  // A sheet with geography.standard >= 3 is laid out here instead of above.
  // Each era is a column, each track a band that exists only where it has
  // something to say, and each event has its own line with its words beside its
  // mark. A word can therefore never drift into another era, and a link can
  // leave by the empty side of its mark. The layout writes a list of paths and
  // words in named inks; the SVG and the canvas painters both read that list.
  const REST_TYPE = 11;
  const MAJOR_TYPE = 13;
  const PAGE = { left: 26, right: 1374, rule: 80, foot: 940 };
  const LINK_PITCH = 4.6;

  function engraver() {
    const items = [];
    return {
      items,
      line: (layer, d, ink, width, more) => items.push({ layer, d, stroke: ink, width, ...more }),
      fill: (layer, d, ink, more) => items.push({ layer, d, fill: ink, ...more }),
      text: (layer, text, x, y, size, more) => items.push({ layer, text, x: round(x), y: round(y), size, ...more }),
    };
  }

  const discPath = (x, y, r) => `M${round(x - r)} ${round(y)}a${r} ${r} 0 1 0 ${round(r * 2)} 0a${r} ${r} 0 1 0 ${round(-r * 2)} 0Z`;
  const polyPath = (pts, close = true) => "M" + pts.map((p) => `${round(p[0])} ${round(p[1])}`).join("L") + (close ? "Z" : "");
  const starPath = (x, y, n, outer, inner) =>
    polyPath(Array.from({ length: n * 2 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? inner : outer;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    }));

  // One sign for each kind of event, so the key can name every one of them.
  // Returns [{ d, fill?, stroke?, width? }] with "ink" for the mark's own colour.
  function markSign(kind, x, y, r) {
    const line = (d, width = 1.3) => ({ d, stroke: "ink", width });
    const solid = (d) => ({ d, fill: "ink" });
    const open = (d, width = 1.3) => ({ d, fill: "paper", stroke: "ink", width });
    const p = (dx, dy) => [x + dx * r, y + dy * r];
    if (kind === "birth") return [open(discPath(x, y, r)), solid(discPath(x, y, round(r * 0.38)))];
    if (kind === "death") return [line(polyPath([p(0, -1.25), p(0, 1.35)], false) + polyPath([p(-0.8, -0.45), p(0.8, -0.45)], false), 1.7)];
    if (kind === "battle")
      return [line(polyPath([p(-1, -1), p(1, 1)], false) + polyPath([p(1, -1), p(-1, 1)], false), 1.5),
        line(polyPath([p(-1.05, 0.35), p(-0.35, 1.05)], false) + polyPath([p(1.05, 0.35), p(0.35, 1.05)], false), 1.1)];
    if (kind === "apocalypse") return [solid(starPath(x, y, 8, r * 1.4, r * 0.62))];
    if (kind === "discovery") return [solid(starPath(x, y, 4, r * 1.45, r * 0.5))];
    if (kind === "revelation") return [open(starPath(x, y, 4, r * 1.45, r * 0.6), 1.1)];
    if (kind === "jump") return [open(polyPath([p(0, -1.2), p(1.2, 0), p(0, 1.2), p(-1.2, 0)]))];
    if (kind === "paradox") return [open(polyPath([p(-0.95, -1.15), p(0.95, -1.15), p(-0.95, 1.15), p(0.95, 1.15)]))];
    if (kind === "divergence") return [line(polyPath([p(-1.2, 0), p(0, 0), p(1.1, -1.05)], false) + polyPath([p(0, 0), p(1.1, 1.05)], false), 1.5), solid(discPath(x, y, round(r * 0.45)))];
    if (kind === "convergence") return [line(polyPath([p(1.2, 0), p(0, 0), p(-1.1, -1.05)], false) + polyPath([p(0, 0), p(-1.1, 1.05)], false), 1.5), solid(discPath(x, y, round(r * 0.45)))];
    return [solid(discPath(x, y, round(r * 0.85)))];
  }
  const EVENT_NAMES = {
    milestone: "Event", apocalypse: "Cataclysm", birth: "Birth", death: "Death", jump: "Leap in time", convergence: "Paths meet",
    divergence: "Paths part", battle: "Battle", discovery: "Discovery", revelation: "Revelation", paradox: "Paradox",
  };
  const eventInk = (kind) =>
    kind === "apocalypse" || kind === "paradox" ? "loop" : kind === "jump" ? "jump" : kind === "divergence" || kind === "convergence" ? "worldHop"
      : kind === "battle" || kind === "death" ? "accent" : "pen";
  const LINK_LOOK = {
    causal: { name: "Leads to", ink: "trim", width: 1 },
    foreshadow: { name: "Foretells or echoes", ink: "trim", width: 1, dash: [1.5, 3.5] },
    "time-jump": { name: "Leap in time", ink: "jump", width: 1.3, dash: [7, 3] },
    hibernation: { name: "Sleep through time", ink: "jump", width: 1.3, dash: [2, 3] },
    "world-hop": { name: "Crossing between worlds", ink: "worldHop", width: 1.3, dash: [5, 3] },
    "time-loop": { name: "Loop in time", ink: "loop", width: 1.5, dash: [8, 2.5, 2, 2.5, 2, 2.5] },
    bootstrap: { name: "Loop with no beginning", ink: "loop", width: 1.5 },
    retrograde: { name: "Back in time", ink: "retrograde", width: 1.3, dash: [7, 2.5, 1.5, 2.5] },
    divergence: { name: "Paths part", ink: "worldHop", width: 1.2 },
    convergence: { name: "Paths meet", ink: "worldHop", width: 1.2, dash: [3, 2] },
  };

  // Set widths of the two Cartographer faces, in hundredths of an em, from the
  // space to the tilde. The engraved plate packs its words closely, so it
  // measures them truly; an accent takes the width of its letter.
  const FACE = [
    "23 26 30 53 42 57 72 15 31 31 45 40 22 32 21 35 48 33 40 39 46 41 46 43 49 46 21 23 41 47 41 34 73 72 60 68 70 55 52 73 76 34 34 66 54 86 74 77 55 77 70 52 64 70 66 91 65 62 60 27 35 27 39 40 21 42 52 42 51 42 30 45 51 26 26 49 27 78 53 49 51 50 38 34 34 50 44 68 44 43 40 29 17 28 44",
    "23 22 33 44 39 53 76 14 29 29 45 40 23 30 20 30 44 29 37 35 43 37 42 39 44 42 20 22 41 47 41 30 73 60 55 59 63 52 48 63 67 33 30 62 50 74 65 65 52 65 63 47 55 62 60 83 58 53 55 25 30 25 35 36 17 44 44 35 45 35 27 38 45 25 25 41 24 68 47 40 41 42 35 31 30 47 44 62 43 45 34 26 15 26 44",
  ].map((row) => row.split(" ").map(Number));
  const OTHER_WIDTHS = { "–": 52, "—": 83, "’": 19, "‘": 19, "“": 36, "”": 36, "·": 21, "…": 68, "æ": 59, "œ": 72, "Æ": 89, "Œ": 89, "½": 61, "°": 33, "×": 40, "†": 50, "ß": 50, "ø": 49, "Ø": 77, "ð": 49, "þ": 51, "ł": 28 };
  function typeW(str, size, { italic = false, tracking = 0 } = {}) {
    const face = FACE[italic ? 1 : 0], chars = [...String(str ?? "").normalize("NFC")];
    let w = 0;
    for (const ch of chars) w += face[ch.charCodeAt(0) - 32] ?? OTHER_WIDTHS[ch] ?? face[ch.normalize("NFD").charCodeAt(0) - 32] ?? 60;
    return (w * size) / 100 * 1.01 + chars.length * tracking;
  }
  const widest = (lines, size, o) => Math.max(0, ...lines.map((l) => typeW(l, size, o)));

  function setLines(str, maxW, size, o) {
    const lines = [];
    for (const word of String(str).trim().split(/\s+/)) {
      if (lines.length && typeW(lines.at(-1) + " " + word, size, o) <= maxW) lines[lines.length - 1] += " " + word;
      else lines.push(word);
    }
    return lines;
  }

  // Break words into as few lines as fit maxW, and as even as they can be.
  function fitWords(str, maxW, size, o = {}, most = 3) {
    if (typeW(str, size, o) <= maxW) return [str];
    const words = String(str).trim().split(/\s+/);
    for (let n = 2; n <= Math.min(most, words.length); n++) {
      const whole = typeW(str, size, o);
      for (let w = Math.max(whole / n, widest(words, size, o)); w <= maxW + 0.5; w += 4) {
        const lines = setLines(str, w, size, o);
        if (lines.length <= n && widest(lines, size, o) <= maxW) return lines;
      }
    }
    return null;
  }

  // ── Columns: one for each era, holding its own events ──
  function engravedColumns(geo) {
    const segs = geo.scale?.segments || [];
    const ts = (geo.events || []).map((e) => e.t).filter(Number.isFinite);
    const source = geo.eras?.length ? geo.eras
      : segs.length ? segs.map((s) => ({ id: s.id, segment: s.id, label: "", t0: s.t0, t1: s.t1 }))
        : [{ id: "all", label: "", t0: Math.min(...ts), t1: Math.max(...ts) }];
    return source.map((era, i) => {
      const seg = segs.find((s) => s.id && s.id === (era.segment || era.id));
      const next = source[i + 1];
      return {
        era, i, id: era.segment || era.id || String(i),
        t0: era.t0, t1: era.t1,
        mode: seg?.mode, logKnee: seg?.logKnee,
        gapAfter: Boolean(next && (seg?.breakAfter || next.t0 - era.t1 > Math.abs(era.t1 - era.t0) * 1e-6)),
        items: [],
      };
    });
  }

  // An event belongs to the era it names. One dated outside that era is a
  // mistake in the facts, and drawing it anywhere would be a false statement.
  function columnOf(columns, ev) {
    const named = columns.find((c) => (ev.segment && (c.id === ev.segment || c.era.id === ev.segment)) || (!ev.segment && ev.era && c.era.id === ev.era));
    const holds = (c) => ev.t >= Math.min(c.t0, c.t1) - 1e-6 && ev.t <= Math.max(c.t0, c.t1) + 1e-6;
    const col = named || columns.find(holds);
    if (!col || !holds(col))
      throw Error(`timeline: "${ev.name}" (${ev.id}) is dated t=${ev.t}, outside ${col ? `its era "${col.era.label}" (${col.t0} to ${col.t1})` : "every era"}`);
    return col;
  }

  function columnX(col, t) {
    const span = col.t1 - col.t0 || 1;
    let u = clamp((t - col.t0) / span, 0, 1);
    if (col.mode === "log") {
      const knee = col.logKnee > 0 ? col.logKnee : Math.max(1, Math.abs(span) * 0.08);
      u = Math.log(1 + Math.abs(t - col.t0) / knee) / Math.log(1 + Math.abs(span) / knee);
    }
    return round(col.x0 + 8 + u * (col.x1 - col.x0 - 16));
  }

  // Keep the compact alternate date of the engraved edition. An alternative
  // reading of a scene belongs in its note, never on the ruler as a date.
  const writtenDate = ev => [ev.date, ev.altDate && `or ${ev.altDate}`].filter(Boolean).join(" ");

  // The words of one event beside its mark: right if they fit there, else left.
  function eventLabel(ev, col) {
    const size = ev.major ? 13.5 : 12;
    const written = writtenDate(ev);
    // A very crowded era keeps its dates for a closer view, the lesser ones first.
    const later = written && (col.close >= 3 || (col.close === 2 && !ev.major && !ev.altDate));
    const date = later ? "" : written;
    const x = columnX(col, ev.t);
    const alt = ev.tAlt !== undefined && ev.tAlt >= Math.min(col.t0, col.t1) && ev.tAlt <= Math.max(col.t0, col.t1) ? columnX(col, ev.tAlt) : null;
    const lo = Math.min(x, alt ?? x), hi = Math.max(x, alt ?? x);
    const gap = ev.cluster ? 13 : ev.major ? 12 : 9;
    const room = { right: col.x1 - hi - gap, left: lo - gap - col.x0, under: Math.max(0, col.x1 - col.x0 - 10) };
    let best = null;
    for (const side of ["right", "left", "under"]) {
      const w = Math.min(room[side], 230);
      if (w < 40) continue;
      const lines = fitWords(ev.name, w, size, { bold: true });
      const dates = date ? fitWords(date, w, REST_TYPE, { italic: true }) : [];
      if (!lines || !dates) continue;
      // In a crowded era the date may follow the name on the same line.
      const beside = col.close && date && lines.length === 1 && typeW(ev.name, size, { bold: true }) + 7 + typeW(date, REST_TYPE, { italic: true }) <= room[side];
      const cost = lines.length + (beside ? 0 : dates.length) + { right: 0, left: 0.5, under: 1.6 }[side];
      if (!best || cost < best.cost) best = { side, lines, dates, cost, beside };
    }
    if (!best) return null;
    const lineH = size + 1.5, dateH = REST_TYPE + 1.5;
    const nameW = widest(best.lines, size, { bold: true }), dateW = widest(best.dates, REST_TYPE, { italic: true });
    const w = best.beside ? nameW + 7 + dateW : Math.max(nameW, dateW);
    const drop = best.side === "under" ? (ev.major ? 15 : 12) : 0;
    const h = best.lines.length * lineH + (best.beside ? 0 : best.dates.length * dateH) + drop;
    const x0 = best.side === "right" ? hi + gap : best.side === "left" ? lo - gap - w : clamp(x - 8, col.x0 + 5, Math.max(col.x0 + 5, col.x1 - 5 - w));
    return { ...best, later: later ? written : null, size, lineH, dateH, nameW, dateW, w, h, x, alt, lo, hi, drop, x0, x1: x0 + w };
  }

  // The narrowest column in which this event still has a side to be named on.
  function eventNeedsWidth(ev, col) {
    const size = ev.major ? 13.5 : 12;
    let w = Math.max(54, typeW(ev.name, size, { bold: true }) / 3);
    const date = writtenDate(ev);
    while (w < 260 && !(fitWords(ev.name, w, size, { bold: true }) && (!date || fitWords(date, w, REST_TYPE, { italic: true })))) w += 6;
    const u = clamp((ev.t - col.t0) / (col.t1 - col.t0 || 1), 0, 1);
    return (w + 12) / Math.max(u, 1 - u) + 16;
  }

  // A link may leave by the side the words do not use.
  const emptySide = (label, col) => (label.side === "right" ? "left" : label.side === "left" ? "right" : label.x < (col.x0 + col.x1) / 2 ? "left" : "right");

  // Fill a cell: every item takes the first line of the band where its whole
  // extent is clear. A linked event also keeps clear the way to the gutter.
  function packCell(cell, col) {
    const lanes = [];
    const place = (it) => {
      let lane = lanes.find((l) => l.kind === it.kind && l.items.every((o) => it.a > o.b + 9 || it.b < o.a - 9));
      if (!lane) lanes.push((lane = { kind: it.kind, items: [], h: 0 }));
      lane.items.push(it);
      lane.h = Math.max(lane.h, it.h);
      it.lane = lane;
    };
    if (cell.name) {
      const w = widest(cell.name, MAJOR_TYPE, { bold: true, tracking: 0.6 });
      lanes.push({ kind: "name", items: [{ kind: "name", a: col.x0, b: col.x0 + w }], h: cell.name.length * 15 + 2 });
    }
    for (const it of cell.spans) place(it);
    for (const it of cell.marks) place(it);
    // A short name lets the first line of events begin beside it.
    const [first, second] = lanes;
    if (cell.name && second && second.items.every((o) => o.a > first.items[0].b + 14) && first.h < 20) {
      second.items.push(first.items[0]);
      second.nameHere = true;
      lanes.shift();
    }
    cell.lanes = lanes;
    cell.need = lanes.reduce((s, l) => s + l.h + 5, 0) + 9;
  }

  // Gather a crowded run of lesser events under one numbered mark. The number
  // leads to a line at the foot of the plate that names every one of them. A
  // run never reaches across a major event, so its two dates stay honest.
  function collapseRun(col, clusters) {
    let best = null;
    for (const cell of col.cells) {
      const order = cell.events.filter((e) => !e._cluster).sort((a, b) => a.t - b.t);
      for (let i = 0; i < order.length; i++) {
        for (let n = 2; n <= 6 && i + n <= order.length && !order.slice(i, i + n).some((e) => e.major); n++) {
          const slice = order.slice(i, i + n), spread = Math.abs(slice.at(-1).t - slice[0].t) / Math.abs(col.t1 - col.t0 || 1);
          const score = n + slice.filter((e) => (e.minZoom ?? 1) > 1).length - slice.filter((e) => e._linked).length * 2 - spread * 5;
          if (!best || score > best.score) best = { score, slice, cell };
        }
      }
    }
    if (!best) return false;
    const cluster = { events: best.slice, track: best.cell.track.id, col };
    for (const e of best.slice) e._cluster = cluster;
    clusters.push(cluster);
    return true;
  }

  function clusterItem(cluster, col) {
    const [first, last] = [cluster.events[0], cluster.events.at(-1)];
    const words = `${["", "", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][cluster.events.length] || cluster.events.length} events`;
    const dates = [...new Set([first.date, last.date].filter(Boolean))].join(" to ");
    const x = columnX(col, (first.t + last.t) / 2);
    const fake = { cluster: true, name: words, date: dates, t: (first.t + last.t) / 2 };
    let label = eventLabel(fake, col);
    if (!label) label = eventLabel({ ...fake, date: "" }, col);
    if (!label) {
      const side = x < (col.x0 + col.x1) / 2 ? "right" : "left";
      label = { x, side, x0: round(x - 14), x1: round(x + 14), lo: x, hi: x, h: 20, lines: [words], size: REST_TYPE, lineH: REST_TYPE + 1.5, dateLines: [] };
    }
    const free = emptySide(label, col), linked = cluster.events.some((e) => e._linked);
    return { kind: "mark", cluster, label, free, x, h: Math.max(20, label.h), a: linked && free === "left" ? col.x0 - 1 : Math.min(label.x0, x - 9), b: linked && free === "right" ? col.x1 + 1 : Math.max(label.x1, x + 9) };
  }

  // ── Small geometry shared by the two engraved forms ──
  function lineHitsBox(pts, box) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay;
      if ((ax < box[0] && bx < box[0]) || (ax > box[2] && bx > box[2])) continue;
      let t0 = 0, t1 = 1, clear = false;
      for (const [p, q] of [[-dx, ax - box[0]], [dx, box[2] - ax], [-dy, ay - box[1]], [dy, box[3] - ay]]) {
        if (p === 0) clear ||= q < 0;
        else if (p < 0) t0 = Math.max(t0, q / p);
        else t1 = Math.min(t1, q / p);
      }
      if (!clear && t0 < t1) return true;
    }
    return false;
  }
  const boxesMeet = (a, b, pad = 0) => a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;

  // A pen that keeps the drawn curve and the points it passes through together.
  function penFrom(x, y) {
    let d = `M${round(x)} ${round(y)}`;
    const pts = [[round(x), round(y)]];
    const at = () => pts.at(-1);
    const pen = {
      to(px, py) {
        if (Math.hypot(px - at()[0], py - at()[1]) > 0.05) {
          d += `L${round(px)} ${round(py)}`;
          pts.push([round(px), round(py)]);
        }
        return pen;
      },
      curve(c1, c2, p) {
        d += `C${[c1, c2, p].map((q) => `${round(q[0])} ${round(q[1])}`).join(" ")}`;
        pts.push(...sampleCubic(at(), c1, c2, p, 10).slice(1).map((q) => [round(q[0]), round(q[1])]));
        return pen;
      },
      // A quarter turn that starts along one axis and ends along the other.
      turn(px, py, upright) {
        const [ax, ay] = at(), k = 0.55;
        return upright ? pen.curve([ax, ay + (py - ay) * k], [px - (px - ax) * k, py], [px, py]) : pen.curve([ax + (px - ax) * k, ay], [px, py - (py - ay) * k], [px, py]);
      },
      done: () => ({ d, pts }),
    };
    return pen;
  }

  function wordsBox(x0, y0, w, h) {
    return [round(x0), round(y0), round(x0 + w), round(y0 + h)];
  }

  // The key at the foot names every sign the plate uses, and no other.
  function keyRows(entries) {
    const size = REST_TYPE + 0.5;
    const width = (e) => e.wide + 7 + typeW(e.label, size), gap = 22, room = PAGE.right - PAGE.left;
    const set = (limit) => {
      const rows = [[]];
      let used = 0;
      for (const e of entries) {
        if (rows.at(-1).length && used + width(e) > limit) { rows.push([]); used = 0; }
        rows.at(-1).push(e);
        used += width(e) + gap;
      }
      return rows;
    };
    // As few rows as will do, and those of even length.
    let rows = set(room);
    for (let limit = room - 20; limit > 300; limit -= 20) {
      const next = set(limit);
      if (next.length > rows.length) break;
      rows = next;
    }
    return rows.map((row) => ({ row, width, gap, size, total: row.reduce((s, e) => s + width(e) + gap, -gap) }));
  }
  function layKey(ink, rows, y) {
    rows.forEach(({ row, width, gap, size, total }, r) => {
      let x = 700 - total / 2;
      const cy = y + r * 17;
      for (const e of row) {
        for (const s of e.draw(x, cy)) ink.items.push({ layer: "frame", ...s });
        ink.text("frame", e.label, x + e.wide + 7, cy + 4, size, { anchor: "start", ink: "pen" });
        e.box = wordsBox(x, cy - 8, width(e), 16);
        x += width(e) + gap;
      }
    });
  }
  const inked = (signs, ink) => signs.map((s) => ({ ...s, ...(s.fill === "ink" ? { fill: ink } : {}), ...(s.stroke === "ink" ? { stroke: ink } : {}) }));

  function keyEntries(geo, { events, links, spans, clusters }) {
    const names = geo.keyLabels || {}, out = [];
    // What a step along the ruler means, or that it means nothing. Without it a reader measures.
    if (geo.axis?.measures) out.push({ id: "ruler", kinds: ["ruler"], label: geo.axis.measures, wide: 24, draw: (x, y) => [{ d: `M${round(x)} ${y + 2}H${round(x + 24)}M${round(x)} ${y + 2}V${y - 4}M${round(x + 8)} ${y + 2}V${y - 1}M${round(x + 16)} ${y + 2}V${y - 1}M${round(x + 24)} ${y + 2}V${y - 4}`, stroke: "axis", width: 0.9 }] });
    const mark = (kind) => ({ id: "event:" + kind, kinds: ["event:" + kind], label: names[kind] || EVENT_NAMES[kind], wide: 13, draw: (x, y) => inked(markSign(kind, x + 6.5, y, 4.6), eventInk(kind)) });
    const line = (kind) => {
      const look = LINK_LOOK[kind];
      return { id: "link:" + kind, kinds: ["link:" + kind], label: names[kind] || look.name, wide: 28, draw: (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 23)}`, stroke: look.ink, width: look.width + 0.2, dash: look.dash }, { d: arrowHead([x + 28, y], 0), fill: look.ink }] };
    };
    for (const kind of Object.keys(EVENT_NAMES)) {
      if (events.some((e) => (e.kind || "milestone") === kind && !e._cluster)) {
        out.push(mark(kind));
        if (kind === "milestone" && events.some((e) => e.major && (e.kind || "milestone") === "milestone" && !e._cluster)) {
          out.push({ id: "event:major", kinds: ["event:major"], label: names.major || "Turning point", wide: 15, draw: (x, y) => [{ d: discPath(x + 7.5, y, 4.4), fill: "pen" }, { d: discPath(x + 7.5, y, 6.8), stroke: "pen", width: 0.85 }] });
        }
      }
    }
    if (events.some((e) => e.tAlt !== undefined)) out.push({ id: "event:contested", kinds: ["event:contested"], label: "Another date given", wide: 10, draw: (x, y) => [{ d: discPath(x + 5, y, 3.6), fill: "paper", stroke: "pen", width: 0.9, dash: [1.5, 1.5] }] });
    if (clusters.length) out.push({ id: "cluster", kinds: ["cluster"], label: "Several events, named above", wide: 16, draw: (x, y) => [{ d: discPath(x + 8, y, 8), fill: "paper", stroke: "pen", width: 1 }, { text: "1", x: round(x + 8), y: y + 3.8, size: REST_TYPE, ink: "accent" }] });
    if (spans.length) out.push({ id: "span", kinds: ["span"], label: names.span || "How long it lasts", wide: 24, draw: (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 24)}`, stroke: "trim", width: 2.6 }, { d: `M${round(x)} ${y - 4}V${y + 4}M${round(x + 24)} ${y - 4}V${y + 4}`, stroke: "trim", width: 0.8 }] });
    if (geo._hasLodDetails) out.push({ id: "lod:rug", kinds: ["lod:rug"], label: names.lod || "Chapter & scene cadence", wide: 20, draw: (x, y) => [{ d: `M${round(x)} ${y + 3}H${round(x + 20)}M${round(x + 3)} ${y + 3}V${y - 2}M${round(x + 8)} ${y + 3}V${y - 4}M${round(x + 12)} ${y + 3}V${y - 2}M${round(x + 17)} ${y + 3}V${y - 3}`, stroke: "axis", width: 0.8, op: 0.7 }] });
    for (const kind of Object.keys(LINK_LOOK)) {
      if (!links.some((l) => l.kind === kind)) continue;
      const entry = line(kind), same = out.find((e) => e.label === entry.label);
      if (!same) { out.push(entry); continue; }
      // The mark and the line mean one thing, so they share one entry.
      const { draw, wide } = same;
      Object.assign(same, { kinds: [...same.kinds, ...entry.kinds], wide: wide + 32, draw: (x, y) => [...draw(x, y), ...entry.draw(x + wide + 4, y)] });
    }
    if (links.some((l) => l.certainty === "disputed")) out.push({ id: "link:disputed", kinds: ["link:disputed"], label: "Faint: disputed", wide: 24, draw: (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 24)}`, stroke: "trim", width: 1.2, op: 0.45 }] });
    return out;
  }
  function arrowHead([x, y], angle, size = 6) {
    const at = (back, off) => [x - Math.cos(angle) * back - Math.sin(angle) * off, y - Math.sin(angle) * back + Math.cos(angle) * off];
    return polyPath([[x, y], at(size, size * 0.4), at(size * 0.72, 0), at(size, -size * 0.4)]);
  }

  // The names of the eras, each no wider than its own column.
  function setEraNames(columns, over = 12) {
    for (const c of columns) {
      const w = c.x1 - c.x0 + over;
      c.head = null;
      for (const [size, tracking] of [[MAJOR_TYPE + 0.5, 0.9], [MAJOR_TYPE + 0.5, 0.3], [12, 0.2], [REST_TYPE, 0]]) {
        c.head = c.era.label && fitWords(c.era.label.toUpperCase(), w, size, { bold: true, tracking }, 3);
        c.headSize = size;
        c.headTracking = tracking;
        if (c.head) break;
      }
      c.head ||= c.era.label ? setLines(c.era.label.toUpperCase(), w, REST_TYPE, { bold: true }) : [];
      c.dates = c.era.dates ? fitWords(c.era.dates, w, 12, { italic: true }) || setLines(c.era.dates, w, 12, { italic: true }) : [];
      c.numeral ||= "";
    }
    return Math.max(...columns.map((c) => (c.numeral ? 27 : 0) + c.head.length * 15 + c.dates.length * 14));
  }

  // Those names, then a ruler with a stroke for every event.
  function drawEras(ink, columns, head, ticksOf) {
    const y = head.axis, foremost = Math.max(...columns.map((c) => c.head.length));
    columns.forEach((c, i) => {
      const cx = round((c.x0 + c.x1) / 2), high = c.numeral ? 27 : 0;
      const top = c.numeral ? head.top : head.top + (head.h - c.head.length * 15 - c.dates.length * 14) / 2;
      const names = top + high + (high ? (foremost - c.head.length) * 7.5 : 0);
      if (c.numeral) ink.text("eras", c.numeral, cx, top + 20, 21, { ink: "accent", tracking: 1 });
      c.head.forEach((ln, k) => ink.text("eras", ln, cx, names + 13 + k * 15, c.headSize, { ink: "pen", tracking: c.headTracking }));
      const dated = high ? top + high + foremost * 15 : names + c.head.length * 15;
      c.dates.forEach((ln, k) => ink.text("eras", ln, cx, dated + 12 + k * 14, 12, { ink: "date", italic: true }));
      c.headBox = wordsBox(c.x0, top, c.x1 - c.x0, head.h);
      ink.line("axis", `M${c.x0} ${y}H${c.x1}`, "axis", 1.1);
      ink.line("axis", `M${c.x0} ${y + 2.4}H${c.x1}`, "axis", 0.4);
      const rug = (list, len) => list.map((e) => `M${columnX(c, e.t)} ${round(y)}V${round(y - len)}`).join("");
      const detail = (c.detailItems || []);
      if (detail.length) {
        const seenX = new Set();
        let dPath = "";
        for (const e of detail) {
          const rx = Math.round(columnX(c, e.t) * 0.67) / 0.67;
          if (seenX.has(rx)) continue;
          seenX.add(rx);
          dPath += `M${round(rx)} ${round(y)}V${round(y - 3)}`;
        }
        if (dPath) ink.line("axis", dPath, "axis", 0.45, { op: 0.35 });
      }
      const major = c.items.filter((e) => e.major), minor = c.items.filter((e) => !e.major);
      if (minor.length) ink.line("axis", rug(minor, 4), "axis", 0.6);
      if (major.length) ink.line("axis", rug(major, 8), "axis", 1);
      if (i < columns.length - 1) {
        const gx = (c.x1 + columns[i + 1].x0) / 2;
        if (c.gapAfter) ink.line("axis", `M${round(gx - 5)} ${y + 6}L${round(gx - 1)} ${y - 5}M${round(gx + 1)} ${y + 6}L${round(gx + 5)} ${y - 5}`, "axis", 0.9);
        else {
          ink.line("axis", `M${c.x1} ${y}H${columns[i + 1].x0}M${c.x1} ${y + 2.4}H${columns[i + 1].x0}`, "axis", 0.5);
          ink.line("grid", `M${round(gx)} ${head.top + 4}V${round(y - 10)}`, "grid", 0.5, { op: 0.7 });
        }
      }
      if (!ticksOf) return;
      let last = -Infinity;
      for (const t of ticksOf(c).sort((p, q) => p.t - q.t)) {
        const w = typeW(t.label, REST_TYPE, { bold: true }), x = clamp(columnX(c, t.t), c.x0 + w / 2, c.x1 - w / 2);
        ink.line("axis", `M${columnX(c, t.t)} ${y + 2.4}V${y + 6}`, "axis", 0.7);
        if (x - w / 2 < last + 8) continue;
        last = x + w / 2;
        ink.text("axis", t.label, x, y + 15.5, REST_TYPE, { ink: "pen", op: 0.85 });
      }
    });
  }

  // Lines at the foot that say what each numbered mark stands for. They run on,
  // one after another, as an index is set in a book.
  // list: [{ n, events, of }] gives rows of [{ words, x, n, entry }].
  function layIndex(list) {
    const rows = [[]], limit = PAGE.right - PAGE.left - 8;
    let x = 0;
    for (const entry of list) {
      const { n, events } = entry;
      events.forEach((e, k) => {
        const last = k === events.length - 1, lead = k ? 0 : 20;
        const words = e.name + (e.date && e.date.length < 14 ? `, ${e.date}` : "") + (last ? "" : " ·"), w = lead + typeW(words, REST_TYPE, { italic: true });
        if (x + w > limit) { rows.push([]); x = 0; }
        rows.at(-1).push({ words, x: x + lead, n: k ? null : n, entry });
        x += w + (last ? 14 : 5);
      });
    }
    return rows;
  }
  function drawFoot(ink, foot) {
    let y = PAGE.foot - foot.h + 4;
    ink.line("frame", `M${PAGE.left} ${round(y - 6)}H${PAGE.right}`, "axis", 0.5);
    for (const row of foot.index) {
      y += 14;
      for (const it of row) {
        if (it.n) ink.text("events", String(it.n), PAGE.left + it.x - 2, y - 3, REST_TYPE + 1.5, { ink: "accent", anchor: "end" });
        ink.text("events", it.words, PAGE.left + it.x + 3, y - 3, REST_TYPE, { anchor: "start", italic: true, ink: "pen", of: it.entry.of });
      }
    }
    if (foot.index.length) y += 4;
    layKey(ink, foot.rows, y + 11);
  }
  const footOf = (entries, index) => {
    const rows = keyRows(entries);
    return { entries, rows, index, h: rows.length * 17 + (index.length ? index.length * 14 + 6 : 0) + 6 };
  };

  // ── Chronicle and cycle: bands of time (with semantic-zoom LOD details) ──
  function prepareEngravedBands(geo, view) {
    const ink = engraver();
    const columns = engravedColumns(geo);
    const tracks = geo.tracks?.length ? geo.tracks.map((t, i) => ({ ...t, _idx: i })) : [{ id: "__all__", label: "", _idx: 0 }];
    const trackOf = (item) => tracks.find((t) => t.id === (item.track ?? item.region)) || tracks[0];
    // Separate resting 1x museum milestones (minZoom <= 1) from semantic-zoom LOD detail events (minZoom > 1).
    const allEvents = (geo.events || []).map((e, i) => ({
      ...e,
      _origIdx: e._origIdx ?? i,
      major: Boolean(e.major && !((e.minZoom ?? 1) > 1)),
      _rawMajor: Boolean(e.major),
    }));
    const events = [];
    const detailEvents = [];
    for (const ev of allEvents) {
      if (ev.t === undefined) throw Error(`timeline: "${ev.name}" (${ev.id}) needs a time t to be drawn to standard 3`);
      ev._col = columnOf(columns, ev);
      ev._trackObj = trackOf(ev);
      if ((ev.minZoom ?? 1) > 1) {
        ev._lodDetail = true;
        ev._effMinZoom = ev.minZoom;
        (ev._col.detailItems ||= []).push(ev);
        detailEvents.push(ev);
      } else {
        ev._col.items.push(ev);
        events.push(ev);
      }
    }
    // If every single event in a refitted/filtered view is a detail event, promote them cleanly to resting.
    if (!events.length && detailEvents.length) {
      for (const ev of detailEvents) {
        ev._lodDetail = false;
        ev._effMinZoom = 1;
        ev.major = ev._rawMajor;
        ev._col.items.push(ev);
        events.push(ev);
      }
      for (const col of columns) col.detailItems = [];
      detailEvents.length = 0;
    }
    const eventById = new Map(allEvents.map((e) => [e.id, e]));
    const restingIds = new Set(events.map((e) => e.id));
    const links = (geo.links || []).map((l, i) => ({ ...l, _idx: l._idx ?? i, fromEv: eventById.get(l.from), toEv: eventById.get(l.to) })).filter((l) => l.fromEv && l.toEv);
    const arcs = links.filter((l) => !((l.minZoom ?? 1) > 1) && restingIds.has(l.from) && restingIds.has(l.to));
    const arcSet = new Set(arcs);
    const lodLinks = links.filter((l) => !arcSet.has(l));
    for (const l of arcs) l.fromEv._linked = l.toEv._linked = true;
    const spans = (geo.spans || []).map((s, i) => ({ ...s, _idx: s._idx ?? i, _trackObj: trackOf(s) }));
    const geoForKey = detailEvents.length ? { ...geo, _hasLodDetails: true } : geo;

    // The head: names of the eras, then a ruler with a stroke for every event.
    const clusters = [];
    const gutters = Array(columns.length + 1).fill(24);
    const ticksOf = (col) => (geo.axis?.ticks || []).filter((t) => t.t !== undefined && t.label !== col.era.dates && (t.segment ? t.segment === col.id : t.t >= col.t0 && t.t <= col.t1));
    const anyTicks = columns.some((c) => ticksOf(c).length > 1);
    let head, zone, foot, H, need;

    const spanPieces = (col) => spans.filter((s) => !((s.minZoom ?? 1) > 1) && s.t0 < col.t1 && s.t1 > col.t0 || (s.t0 === s.t1 && s.t0 >= col.t0 && s.t0 <= col.t1));
    function setCells(col) {
      col.cells = tracks.map((track) => {
        const evs = col.items.filter((e) => e._trackObj === track);
        const sps = spanPieces(col).filter((s) => s._trackObj === track);
        return evs.length || sps.length ? { track, col, events: evs, pieces: sps } : null;
      }).filter(Boolean);
    }
    columns.forEach(setCells);

    // A band is named where it begins, and again when it has run on for two eras.
    const namedHere = (col, cell) => {
      let back = 0;
      for (let i = col.i - 1; i >= 0 && columns[i].cells.some((c) => c.track === cell.track); i--) back++;
      return back % 3 === 0 && (cell.events.length > 0 || !back);
    };

    function layColumn(col) {
      col.cells.forEach((cell) => {
        cell.tight = false;
        cell.name = cell.track.label && namedHere(col, cell)
          ? fitWords(cell.track.label.toUpperCase(), Math.min(250, col.x1 - col.x0 - 6), MAJOR_TYPE, { bold: true, tracking: 0.6 }) || setLines(cell.track.label.toUpperCase(), col.x1 - col.x0, MAJOR_TYPE, { bold: true, tracking: 0.6 })
          : null;
        cell.spans = cell.pieces.map((s) => {
          const a = s.t0 < col.t0 ? col.x0 : columnX(col, s.t0), b = s.t1 > col.t1 ? col.x1 : Math.max(columnX(col, s.t1), a + 8);
          const before = s.t0 < col.t0 - 1e-9, after = s.t1 > col.t1 + 1e-9;
          const homes = columns.filter((c) => spanPieces(c).includes(s));
          const home = homes.reduce((m, c) => (Math.min(c.t1, s.t1) - Math.max(c.t0, s.t0)) / (c.t1 - c.t0) * (c.x1 - c.x0) > (Math.min(m.t1, s.t1) - Math.max(m.t0, s.t0)) / (m.t1 - m.t0) * (m.x1 - m.x0) + 1 ? c : m);
          const lines = home === col ? fitWords(s.label, Math.min(col.x1 - col.x0 - 6, 240), REST_TYPE + 0.5, { italic: true }) || [s.label] : [];
          const w = widest(lines, REST_TYPE + 0.5, { italic: true });
          const lx = round(clamp(a, col.x0, Math.max(col.x0, col.x1 - w)));
          return { kind: "span", span: s, lines, w, lx, x0: a, x1: b, before, after, a: Math.min(a, lx), b: Math.max(b, lx + w), h: lines.length * 13 + 10 };
        });
        cell.marks = [];
        for (const ev of [...cell.events].sort((p, q) => p.t - q.t || p._origIdx - q._origIdx)) {
          if (ev._cluster) continue;
          const label = eventLabel(ev, col);
          if (!label) { cell.tight = true; continue; }
          const free = emptySide(label, col);
          cell.marks.push({
            kind: "mark", ev, label, free, x: label.x, h: label.h,
            a: ev._linked && free === "left" ? col.x0 - 1 : Math.min(label.x0, label.lo - 8),
            b: ev._linked && free === "right" ? col.x1 + 1 : Math.max(label.x1, label.hi + 8),
          });
        }
        for (const cl of clusters) if (cl.col === col && cl.track === cell.track.id) cell.marks.push(clusterItem(cl, col));
        cell.marks.sort((p, q) => p.x - q.x);
        packCell(cell, col);
      });
      col.need = col.cells.reduce((s, c) => s + c.need, 0) + Math.max(0, col.cells.length - 1) * 7;
    }
    const least = columns.map((c) => Math.max(120, ...c.items.map((e) => (e._cluster ? 90 : eventNeedsWidth(e, c)))));
    let widths = null;
    function setWidths() {
      const room = PAGE.right - PAGE.left - gutters.reduce((a, b) => a + b, 0);
      if (!widths) {
        const want = columns.map((c, i) => Math.max(least[i], 60 + c.items.length * 14 + (c.items.length ? 40 : 0)));
        const sum = want.reduce((a, b) => a + b, 0);
        widths = want.map((w) => (w * room) / sum);
      }
      const sum = widths.reduce((a, b) => a + b, 0);
      widths = widths.map((w) => (w * room) / sum);
      let x = PAGE.left + gutters[0];
      columns.forEach((c, i) => {
        c.x0 = round(x);
        c.x1 = round(x + widths[i]);
        x += widths[i] + gutters[i + 1];
      });
    }
    function balance() {
      setWidths();
      columns.forEach(layColumn);
      for (let k = 0; k < 60; k++) {
        const order = [...columns].sort((a, b) => b.need - a.need || a.i - b.i);
        const taker = order[0];
        const giver = order.filter((c) => widths[c.i] - 8 >= least[c.i]).at(-1);
        if (!giver || giver === taker || taker.need - giver.need < 24) break;
        const before = taker.need;
        const saved = [...widths];
        widths[giver.i] -= 8;
        widths[taker.i] += 8;
        setWidths();
        [giver, taker].forEach(layColumn);
        if (Math.max(giver.need, taker.need) > before) {
          widths = saved;
          setWidths();
          [giver, taker].forEach(layColumn);
          break;
        }
        columns.forEach(layColumn);
      }
      need = Math.max(...columns.map((c) => c.need));
    }

    const crowdOfMajors = (c) => c.items.length > 3 && c.items.filter((e) => e.major).length > c.items.length / 2;
    // When everything in an era is called major, nothing is. The ones no lead
    // link holds up step back, and may then be gathered with the rest.
    function lessen(col) {
      const plain = col.items.filter((e) => e.major && !arcs.some((l) => l.major && (l.fromEv === e || l.toEv === e)));
      for (const e of plain) e.major = false;
      return plain.length > 0;
    }

    // Which gutter each end of a link uses, and whether it must cross the plate.
    function sortLinks() {
      const itemOf = new Map(columns.flatMap((c) => c.cells.flatMap((cell) => cell.marks.flatMap((m) => (m.ev ? [m.ev] : m.cluster.events).map((e) => [e.id, m])))));
      const load = gutters.map(() => 0);
      for (const l of arcs) {
        l._ends = [l.fromEv, l.toEv].map((ev) => {
          const m = itemOf.get(ev.id);
          return { ev, item: m, gutter: ev._col.i + (m?.free === "right" ? 1 : 0) };
        });
        l._local = l._ends[0].gutter === l._ends[1].gutter;
        load[l._ends[0].gutter]++;
        if (!l._local) load[l._ends[1].gutter]++;
      }
      return load.map((n, i) => (n ? 14 + n * LINK_PITCH : i === 0 || i === gutters.length - 1 ? 4 : 20) + (n && i && i < gutters.length - 1 ? 6 : 0));
    }

    for (let round_ = 0; ; round_++) {
      for (let k = 0; k < 4; k++) {
        balance();
        const next = sortLinks();
        const same = next.every((g, i) => Math.abs(g - gutters[i]) < 1);
        next.forEach((g, i) => (gutters[i] = g));
        if (same) break;
      }
      const cross = arcs.filter((l) => !l._local);
      head = { top: PAGE.rule + 8, h: setEraNames(columns) };
      head.axis = head.top + head.h + 14;
      const levels = arcLevels(cross);
      zone = { top: head.axis + (anyTicks ? 18 : 7), h: levels ? levels * 19.5 + 14 : 5 };
      const entries = keyEntries(geoForKey, { events, links: arcs, spans, clusters });
      clusters.forEach((c, k) => (c.n = k + 1));
      const index = clusters.length ? layIndex(clusters.map((c) => ({ n: c.n, events: c.events, of: ["cluster", c] }))) : [];
      foot = footOf(entries, index);
      H = PAGE.foot - foot.h - zone.top - zone.h - 6;
      const over = columns.filter((c) => c.need > H || c.cells.some((cell) => cell.tight)).sort((a, b) => b.need - a.need);
      if (!over.length) break;
      const roomy = over.filter((c) => (c.close || 0) < 2);
      if (roomy.length) { roomy.forEach((c) => (c.close = (c.close || 0) + 1)); continue; }
      if (round_ < 80 && over.some((c) => (crowdOfMajors(c) && lessen(c)) || collapseRun(c, clusters) || (c.close === 2 && (c.close = 3)) || lessen(c))) { /* try again */ }
      else {
        throw Error(`timeline: "${over[0].era.label || "the plate"}" needs ${Math.round(over[0].need)} units of height and has ${Math.round(H)}. Choose fewer events, or give some of them to another sheet.`);
      }
      clusters.sort((a, b) => a.col.i - b.col.i || a.events[0].t - b.events[0].t);
    }
    // ── Heights: share out what is left, then set every line of every band ──
    const plotTop = zone.top + zone.h, plotBottom = plotTop + H;
    for (const col of columns) {
      const slack = H - col.need, total = col.cells.reduce((s, c) => s + c.need, 0) || 1;
      let y = plotTop;
      for (const cell of col.cells) {
        const h = cell.need + (slack * cell.need) / total;
        cell.y0 = round(y);
        cell.y1 = round(y + h);
        const spare = h - cell.need, step = Math.min(spare / (cell.lanes.length + 0.5), Math.max(18, Math.min(46, spare / (cell.lanes.length + 2))));
        let ly = y + 6 + (spare - step * (cell.lanes.length - 1)) * (cell.lanes[0]?.kind === "name" || cell.lanes[0]?.nameHere ? 0.3 : 0.5);
        for (const lane of cell.lanes) {
          lane.y = round(ly);
          ly += lane.h + 5 + step;
        }
        y += h + 7;
      }
    }

    drawEras(ink, columns, head, anyTicks ? ticksOf : null);
    drawBands();
    const spanGeoms = drawSpans();
    drawMarks();
    drawLinks();
    drawFoot(ink, foot);

    // ── Drawing ──
    function drawBands() {
      for (const track of tracks) {
        const tint = track.tint || "trim";
        const cells = columns.map((c) => c.cells.find((k) => k.track === track));
        for (let i = 0; i < cells.length; i++) {
          if (!cells[i]) continue;
          let j = i;
          while (cells[j + 1]) j++;
          const run = cells.slice(i, j + 1);
          // One edge of the band, from the first era of the run to the last.
          const edge = (key, list) => list.map((c, k) => {
            const back = list.length > 1 && list[0].col.i > list.at(-1).col.i;
            const [a, b] = back ? [c.col.x1, c.col.x0] : [c.col.x0, c.col.x1];
            const next = list[k + 1];
            if (!next) return `L${a} ${c[key]}L${b} ${c[key]}`;
            const n = back ? next.col.x1 : next.col.x0, mid = round((b + n) / 2);
            return `L${a} ${c[key]}L${b} ${c[key]}C${mid} ${c[key]} ${mid} ${next[key]} ${n} ${next[key]}`;
          }).join("");
          const top = "M" + edge("y0", run).slice(1), rev = [...run].reverse();
          const under = run.length > 1 ? edge("y1", rev) : `L${run[0].col.x1} ${run[0].y1}L${run[0].col.x0} ${run[0].y1}`;
          ink.fill("tracks", top + under + "Z", tint, { op: 0.1, of: ["track", track] });
          ink.line("tracks", top + "M" + under.slice(1), tint, 0.8, { op: 0.75, of: ["track", track] });
          i = j;
        }
        for (const cell of cells) {
          if (!cell?.name) continue;
          const lane = cell.lanes[0], y = lane.kind === "name" ? lane.y : cell.y0 + 5;
          cell.name.forEach((ln, k) => ink.text("tracks", ln, cell.col.x0 + 5, y + 11 + k * 15, MAJOR_TYPE, { anchor: "start", ink: tint, tracking: 0.6, of: ["track", track] }));
          cell.nameBox = wordsBox(cell.col.x0 + 5, y, widest(cell.name, MAJOR_TYPE, { bold: true, tracking: 0.6 }), cell.name.length * 15);
        }
      }
    }

    function drawSpans() {
      for (const s of spans) {
        const parts = columns.map((c) => c.cells.flatMap((cell) => cell.spans).find((p) => p.span === s)).filter(Boolean);
        if (!parts.length) continue;
        parts.forEach((p) => { p.y = round(p.lane.y + p.lane.h - 4.5); });
        const tint = s.tint || s._trackObj.tint || "trim";
        const of = ["span", s];
        let pen = null;
        parts.forEach((p, k) => {
          const y = p.y;
          if (!pen) pen = penFrom(p.x0, y);
          else {
            const from = parts[k - 1], mid = (from.x1 + p.x0) / 2;
            pen.curve([mid, from.y], [mid, y], [p.x0, y]);
          }
          pen.to(p.x1, y);
          p.lines.forEach((ln, i) => ink.text("spans", ln, p.lx, y - 6.5 - (p.lines.length - 1 - i) * 13, REST_TYPE + 0.5, { anchor: "start", italic: true, ink: "pen", of }));
          if (p.lines.length) s._labelBox = wordsBox(p.lx, y - 5 - p.lines.length * 13, p.w, p.lines.length * 13);
        });
        const { d, pts } = pen.done(), a = parts[0], b = parts.at(-1);
        ink.line("spans", d, tint, 2.8, { op: 0.72, dash: s.kind === "hibernation" ? [6, 2.5] : null, of });
        const open = (range, x) => Array.isArray(range) && range[1] > range[0] ? x : null;
        const cap = (x, y, fuzzy) => ink.line("spans", fuzzy ? `M${round(x - 9)} ${y - 3.5}V${y + 3.5}M${round(x + 9)} ${y - 3.5}V${y + 3.5}` : `M${x} ${y - 4.5}V${y + 4.5}`, tint, fuzzy ? 0.7 : 1.1, { of });
        cap(a.x0, a.y, open(s.t0Range, a.x0) !== null);
        cap(b.x1, b.y, open(s.t1Range, b.x1) !== null);
        const wide = parts.reduce((m, p) => (p.lines.length ? p : m), a);
        Object.assign(s, { x0: a.x0, x1: b.x1, y: wide.y, h: 7, pts, _labelLines: wide.lines, _labelSize: REST_TYPE + 0.5, _labelMode: "above", _labelX: round(wide.lx + wide.w / 2),
          _box: [Math.min(a.x0, wide.lx), Math.min(...parts.map((p) => p.y)) - 6 - wide.lines.length * 13, Math.max(b.x1, wide.lx + wide.w), Math.max(...parts.map((p) => p.y)) + 5] });
      }
      return spans.filter((s) => s.x0 !== undefined);
    }

    function drawMarks() {
      for (const item of columns.flatMap((c) => c.cells.flatMap((cell) => cell.marks))) {
        const { label, x } = item, ev = item.ev;
        const y = round(item.lane.y + label.size * 0.62);
        item.y = y;
        const right = label.side !== "left", lx = round(right ? label.x0 : label.x1), anchor = right ? "start" : "end";
        const base = y + label.size * 0.33 + label.drop;
        const box = wordsBox(label.x0, base - label.size * 0.95, label.w, label.h - label.drop);
        const write = (more) => {
          label.lines.forEach((ln, k) => ink.text("events", ln, lx, base + k * label.lineH, label.size, { anchor, ink: "pen", halo: true, ...more }));
          if (label.later) ink.text("events", label.later, lx, base + (label.lines.length - 1) * label.lineH + 7.2, 6.6, { anchor, italic: true, ink: "date", ...more, minZoom: 1.7 });
          if (label.beside) return ink.text("events", label.dates[0], right ? lx + label.nameW + 7 : lx - label.nameW - 7, base, REST_TYPE, { anchor, italic: true, ink: "date", halo: true, ...more });
          label.dates.forEach((ln, k) => ink.text("events", ln, lx, base + (label.lines.length - 1) * label.lineH + (k + 1) * label.dateH, REST_TYPE, { anchor, italic: true, ink: "date", halo: true, ...more }));
        };
        if (item.cluster) {
          drawCluster(item, y, box, write);
          continue;
        }
        const r = ev.major ? 6 : 4.4, tone = eventInk(ev.kind), of = ["event", ev];
        if (label.alt !== null) {
          const sameSideLink = ev._linked && ((label.alt < x && item.free === "left") || (label.alt > x && item.free === "right"));
          const ay = sameSideLink ? round(y + 11) : y;
          const dAlt = sameSideLink ? `M${x} ${y}Q${round((x + label.alt) / 2)} ${ay} ${label.alt} ${ay}` : `M${x} ${y}H${label.alt}`;
          ink.line("events", dAlt, tone, 1.05, { dash: [2.0, 2.2], of });
          ink.items.push({ layer: "events", d: discPath(label.alt, ay, 4.0), fill: "paper", stroke: tone, width: 1.35, dash: [2.2, 1.6], of });
          ev._ghostX = label.alt;
        }
        for (const s of inked(markSign(ev.kind, x, y, r), tone)) ink.items.push({ layer: "events", ...s, of });
        if (ev.major && ev.kind === "milestone") ink.items.push({ layer: "events", d: discPath(x, y, round(r + 2.2)), stroke: tone, width: 0.8, of });
        write({ of });
        Object.assign(ev, { at: [x, y], _lines: label.lines, _dateLines: label.dates, _dateH: label.dateH, _dateBeside: label.beside, _nameW: label.nameW, _lx: lx, _ly: round(base), _align: anchor, _fontSize: label.size, _lineH: label.lineH, _dateSize: REST_TYPE,
          _labelBox: box, _stem: null, _effMinZoom: 1, _free: item.free, _r: r });
      }
    }

    // At rest a cluster is one numbered ring. Closer in it opens into its names.
    function drawCluster(item, y, box, write) {
      const { cluster, x, label } = item, n = cluster.events.length;
      const right = label.side !== "left", mx = right ? label.x0 + 2 : label.x1 - 2;
      const wordsOf = (ev) => ev.name + (ev.date && ev.date.length < 14 ? `, ${ev.date}` : "");
      // The names must open inside their own era, however long they are.
      const room = right ? cluster.col.x1 - mx - 5 : mx - 5 - cluster.col.x0;
      const pitch = Math.max(4.2, Math.min(9, item.lane.h / n)), size = round(Math.min(pitch * 0.86, room / widest(cluster.events.map(wordsOf), 1, { bold: true })) - 0.05), near = round(Math.min(6, REST_TYPE / size) * 0.72);
      const of = ["cluster", cluster];
      Object.assign(cluster, { at: [x, y], labelBox: box, minZoom: near });
      ink.items.push({ layer: "events", d: discPath(x, y, 8), fill: "paper", stroke: "pen", width: 1.1, of });
      ink.text("events", String(cluster.n), x, y + 3.9, REST_TYPE + 1, { ink: "accent", of });
      write({ of, maxZoom: near });
      cluster.events.forEach((ev, k) => {
        const ey = round(item.lane.y + pitch * (k + 0.5)), lx = round(right ? mx + 4 : mx - 4);
        for (const s of inked(markSign(ev.kind, mx, ey, size * 0.36), eventInk(ev.kind))) ink.items.push({ layer: "events", ...s, ...(s.width ? { width: s.width * 0.3 } : {}), minZoom: near, of: ["event", ev] });
        const words = wordsOf(ev);
        ink.text("events", words, lx, ey + size * 0.33, size, { anchor: right ? "start" : "end", ink: "pen", minZoom: near, of: ["event", ev] });
        const w = typeW(words, size, { bold: true });
        Object.assign(ev, { at: [round(mx), ey], _lines: [ev.name], _lx: lx, _ly: round(ey + size * 0.33), _align: right ? "start" : "end", _fontSize: size, _lineH: size, _dateSize: size, date: ev.date,
          _labelBox: wordsBox(right ? lx : lx - w, ey - size / 2, w, size), _stem: null, _effMinZoom: near, _clusterNo: cluster.n });
      });
    }

    // Links leave a mark by its empty side, climb in the gutter between eras
    // and cross the plate above the bands, so they never run through a word.
    function drawLinks() {
      const base = plotTop - 1;
      const risers = gutters.map(() => []);
      const byEvent = new Map();
      for (const l of arcs) {
        if (l._ends.some((e) => !e.item) || l._ends[0].item === l._ends[1].item) { l._hidden = true; continue; }
        for (const e of l._ends) byEvent.set(e.item, [...(byEvent.get(e.item) || []), e]);
        const depth = (e) => e.item.y;
        if (l._local) {
          const [a, b] = l._ends, mixed = a.item.free !== b.item.free;
          risers[a.gutter].push({ l, ends: [a, b], side: mixed ? "both" : a.item.free, deep: Math.abs(depth(a) - depth(b)) - 1e4 });
        } else for (const e of l._ends) risers[e.gutter].push({ l, ends: [e], side: e.item.free, deep: depth(e) });
      }
      // Two links on one mark leave it side by side, the higher one going up first.
      for (const list of byEvent.values()) {
        const other = (e) => arcs.find((l) => l._ends.includes(e))._ends.find((o) => o !== e).item?.y ?? 0;
        list.sort((a, b) => other(a) - other(b));
        list.forEach((e, k) => (e.y = round(e.item.y + (k - (list.length - 1) / 2) * 3.6)));
      }
      const cross = arcs.filter((l) => !l._local && !l._hidden);
      // Pre-compute overhead arc levels so concentric nested bends descend outer-to-inner without crossing.
      arcLevels(cross);
      risers.forEach((list, g) => {
        const left = g ? columns[g - 1].x1 : PAGE.left, right = g < columns.length ? columns[g].x0 : PAGE.right;
        const rank = (r) => (r.side === "right" ? 0 : r.side === "both" ? 1 : 2);
        const busOrder = (r) => {
          if (r.l._local) return 0;
          const e = r.ends[0], other = r.l._ends.find((o) => o !== e);
          const goesRight = (other?.gutter ?? g) > g;
          return (goesRight ? -1 : 1) * ((r.l._level ?? 0) + 1);
        };
        list.sort((p, q) => rank(p) - rank(q) || busOrder(p) - busOrder(q) || (p.side === "right" ? p.deep - q.deep : q.deep - p.deep) || p.l._idx - q.l._idx);
        const pitch = Math.min(LINK_PITCH, (right - left - 8) / Math.max(1, list.length));
        list.forEach((r, k) => {
          const x = round((left + right) / 2 + (k - (list.length - 1) / 2) * pitch);
          for (const e of r.ends) e.x = x;
        });
      });
      placeArcs(cross, base);
      for (const l of arcs) {
        if (l._hidden) continue;
        const [a, b] = l._ends, look = LINK_LOOK[l.kind] || LINK_LOOK.causal, of = ["link", l];
        const reach = (e, more) => round(e.item.x + (e.item.free === "left" ? -1 : 1) * ((e.item.cluster ? 10 : e.ev.major ? 9.5 : 6.5) + more));
        const pen = penFrom(reach(a, 0), a.y);
        const corner = (e) => Math.min(8, Math.abs(reach(e, 0) - e.x) * 0.8);
        const outward = (e) => (e.item.free === "left" ? -1 : 1);
        if (l._local) {
          const dir = Math.sign(b.y - a.y) || 1, r = Math.min(corner(a), corner(b), Math.abs(b.y - a.y) / 2);
          pen.to(a.x - outward(a) * r, a.y).turn(a.x, a.y + dir * r, false).to(a.x, b.y - dir * r).turn(b.x - outward(b) * r, b.y, true).to(reach(b, 1), b.y);
          l.mid = [a.x, round((a.y + b.y) / 2)];
        } else {
          const ra = corner(a), rb = corner(b), way = Math.sign(b.x - a.x), y = l._arc.y, rx = l._arc.rx;
          pen.to(a.x - outward(a) * ra, a.y).turn(a.x, a.y - ra, false).to(a.x, base).turn(a.x + way * rx, y, true).to(b.x - way * rx, y).turn(b.x, base, false).to(b.x, b.y - rb).turn(b.x - outward(b) * rb, b.y, true).to(reach(b, 1), b.y);
          l.mid = [round((a.x + b.x) / 2), y];
        }
        const { d, pts } = pen.done(), tip = [reach(b, 0), b.y], angle = b.item.free === "left" ? 0 : Math.PI;
        const heavy = l.major ? 1.9 : 1, op = l.certainty === "disputed" ? 0.5 : l.major ? 0.95 : 0.8;
        if (l.major) ink.line("links", d, look.ink, look.width * heavy + 2.4, { op: 0.12, of });
        ink.line("links", d, look.ink, look.width * heavy, { dash: look.dash, op, of });
        ink.fill("links", arrowHead(tip, angle, l.major ? 8 : 6), look.ink, { op, of });
        Object.assign(l, { d, pts, end: tip, angle, _width: look.width * heavy });
      }
      labelArcs(cross);
    }

    // Nest the arcs: a short one lies under a long one, and two share a level
    // only when they do not meet.
    function arcLevels(list) {
      const levels = [];
      const centre = (g) => (g ? columns[g - 1].x1 : PAGE.left) / 2 + (g < columns.length ? columns[g].x0 : PAGE.right) / 2;
      const span = (l) => l._ends.map((e) => e.x ?? centre(e.gutter)).sort((p, q) => p - q);
      for (const l of [...list].sort((p, q) => span(p)[1] - span(p)[0] - (span(q)[1] - span(q)[0]) || p._idx - q._idx)) {
        const [a, b] = span(l), words = l.shortLabel || l.label || "", w = typeW(words, l.major ? MAJOR_TYPE : REST_TYPE, { italic: true }) + 30;
        const lo = Math.min(a, (a + b - w) / 2), hi = Math.max(b, (a + b + w) / 2);
        let k = l._raise || 0;
        while (levels[k]?.some((o) => lo < o[1] + 6 && hi > o[0] - 6)) k++;
        (levels[k] ||= []).push([lo, hi]);
        for (let q = 0; q < k; q++) levels[q] ||= [];
        l._level = k;
      }
      return levels.length;
    }
    function placeArcs(list, base) {
      const levels = arcLevels(list) || 1, pitch = (zone.h - 14) / levels;
      for (const l of list) {
        const len = Math.abs(l._ends[0].x - l._ends[1].x);
        l._arc = { y: round(base - 9 - l._level * pitch), rx: Math.min(46, len * 0.3) };
      }
    }
    function labelArcs(list) {
      const taken = [];
      for (const l of [...list].sort((p, q) => Number(q.major || 0) - Number(p.major || 0) || p._level - q._level)) {
        const words = l.shortLabel || l.label;
        if (!words) continue;
        const size = l.major ? MAJOR_TYPE : REST_TYPE, w = typeW(words, size, { italic: true });
        const [a, b] = l._ends.map((e) => e.x).sort((p, q) => p - q), lo = a + l._arc.rx * 0.8 + w / 2, hi = b - l._arc.rx * 0.8 - w / 2;
        const middle = (a + b) / 2, spots = [middle];
        for (let off = 8; off < 700; off += 8) spots.push(middle - off, middle + off);
        const at = spots.filter((x) => lo > hi ? x === middle : x >= lo && x <= hi).find((x) => {
          const box = [x - w / 2 - 8, l._arc.y - size - 4, x + w / 2 + 8, l._arc.y + 1];
          return x - w / 2 > PAGE.left && x + w / 2 < PAGE.right && !taken.some((t) => boxesMeet(box, t)) && !list.some((o) => o !== l && lineHitsBox(o.pts, box));
        });
        if (at === undefined) { l._unlabelled = true; continue; }
        const box = [round(at - w / 2), round(l._arc.y - size - 1), round(at + w / 2), round(l._arc.y - 3.5)];
        taken.push(box);
        l._labelBox = box;
        l.mid = [round(at), l._arc.y];
        ink.text("links", words, at, l._arc.y - 5.2, size, { italic: true, ink: (LINK_LOOK[l.kind] || LINK_LOOK.causal).ink, halo: true, of: ["link", l] });
      }
    }

    const breaks = columns.slice(0, -1).filter((c) => c.gapAfter).map((c) => ({ x: round((c.x1 + columns[c.i + 1].x0) / 2), x0: c.x1, x1: columns[c.i + 1].x0, afterId: c.id }));
    const detailTrackCols = new Map();
    for (const ev of detailEvents) {
      const tid = ev._trackObj?.id;
      if (!tid) continue;
      let cols = detailTrackCols.get(tid);
      if (!cols) detailTrackCols.set(tid, (cols = []));
      cols.push(ev._col);
    }
    const builtTracks = tracks.map((t) => {
      const cells = columns.flatMap((c) => c.cells.filter((k) => k.track === t));
      const detCols = cells.length ? null : detailTrackCols.get(t.id);
      return { ...t, yTop: cells.length ? Math.min(...cells.map((c) => c.y0)) : plotTop, yBottom: cells.length ? Math.max(...cells.map((c) => c.y1)) : plotBottom,
        xLeft: cells[0]?.col.x0 ?? (detCols?.length ? Math.min(...detCols.map((c) => c.x0)) : columns[0].x0),
        xRight: cells.at(-1)?.col.x1 ?? (detCols?.length ? Math.max(...detCols.map((c) => c.x1)) : columns.at(-1).x1),
        _cells: cells.map((c) => ({ era: c.col.i, box: [c.col.x0, c.y0, c.col.x1, c.y1] })) };
    }).filter((t) => t._cells.length || detailTrackCols.has(t.id));

    // Place semantic-zoom detail events (minZoom > 1) deterministically inside their era & track band,
    // emit a fine archival density rug along the bottom of each band cell, and curve-route zoom links.
    if (detailEvents.length) {
      const trackByIdLocal = new Map(builtTracks.map((t) => [t.id, t]));
      const byCellKey = new Map();
      for (const ev of detailEvents) {
        const col = ev._col, tr = trackByIdLocal.get(ev._trackObj?.id) || builtTracks[0];
        const cell = col.cells.find((k) => k.track.id === tr?.id);
        const y1 = cell ? cell.y1 - 8 : tr ? tr.yBottom - 8 : plotBottom - 8;
        const headerBottom = cell
          ? Math.max(cell.y0 + 18, cell.nameBox ? cell.nameBox[3] + 6 : 0, ...(cell.spans || []).map((p) => (p.y ?? cell.y0) + 10))
          : tr ? tr.yTop + 14 : plotTop + 14;
        const y0 = Math.min(headerBottom, Math.max((cell ? cell.y0 : plotTop) + 14, y1 - 12));
        const key = `${col.i}:${tr?.id || "all"}`;
        if (!byCellKey.has(key)) byCellKey.set(key, { col, cell, tr, y0, y1, list: [] });
        byCellKey.get(key).list.push(ev);
      }
      const PHI = 0.61803398875;
      for (const group of byCellKey.values()) {
        group.list.sort((a, b) => a.t - b.t || a._origIdx - b._origIdx);
        // Gather resting 1x obstacles in this cell (or column for LOD-only tracks) so zoomed detail dots never land on milestone headlines or span bars.
        const obstacles = [];
        const obsCells = group.cell ? [group.cell] : group.col.cells || [];
        for (const oc of obsCells) {
          if (oc.nameBox) obstacles.push(oc.nameBox);
          for (const sp of oc.spans || []) {
            if (sp.y !== undefined) obstacles.push([Math.min(sp.x0, sp.lx) - 4, sp.y - 6 - sp.lines.length * 13, Math.max(sp.x1, sp.lx + sp.w) + 4, sp.y + 6]);
          }
          for (const m of oc.marks || []) {
            const mev = m.ev;
            if (mev?._labelBox) obstacles.push([mev._labelBox[0] - 5, mev._labelBox[1] - 4, mev._labelBox[2] + 5, mev._labelBox[3] + 4]);
            if (mev?.at) obstacles.push([mev.at[0] - 10, mev.at[1] - 10, mev.at[0] + 10, mev.at[1] + 10]);
          }
        }
        const spanY = Math.max(12, group.y1 - group.y0);
        // Collect open horizontal alleys between consecutive resting lanes so dense columns still reveal scene beats on 4x zoom.
        const alleyYs = [];
        if (group.cell?.lanes?.length) {
          const sortedLanes = [...group.cell.lanes].sort((a, b) => a.y - b.y);
          for (let k = 1; k < sortedLanes.length; k++) {
            const prevEnd = sortedLanes[k - 1].y + sortedLanes[k - 1].h;
            const nextStart = sortedLanes[k].y;
            if (nextStart - prevEnd >= 5) alleyYs.push(round((prevEnd + nextStart) / 2));
          }
          const lastEnd = sortedLanes.at(-1).y + sortedLanes.at(-1).h;
          if (group.y1 - lastEnd >= 6) alleyYs.push(round((lastEnd + group.y1) / 2));
        }
        // Per-cell 2D spatial hash grid (CELL = 7 covers max separation radius sqrt(42.25) = 6.5 in 3x3 O(1) lookup).
        const CELL = 7;
        const gx0 = group.col.x0;
        const gy0 = group.y0;
        const gW = Math.max(1, Math.ceil((group.col.x1 - gx0) / CELL) + 2);
        const gH = Math.max(1, Math.ceil(spanY / CELL) + 2);
        const buckets = new Array(gW * gH);
        const colCounts = new Int32Array(gW);
        const BUCKET_CAP = 12;
        const addDetailPt = (px, py) => {
          const gx = clamp(Math.floor((px - gx0) / CELL), 0, gW - 1);
          const gy = clamp(Math.floor((py - gy0) / CELL), 0, gH - 1);
          colCounts[gx]++;
          const bi = gy * gW + gx;
          const b = buckets[bi];
          if (!b) buckets[bi] = [px, py];
          else if (b.length < BUCKET_CAP * 2) b.push(px, py);
        };
        const nearDetail = (px, py, sepSq = 42.25) => {
          const gx = clamp(Math.floor((px - gx0) / CELL), 0, gW - 1);
          const gy = clamp(Math.floor((py - gy0) / CELL), 0, gH - 1);
          const xLo = gx > 0 ? gx - 1 : 0, xHi = gx + 1 < gW ? gx + 1 : gW - 1;
          const yLo = gy > 0 ? gy - 1 : 0, yHi = gy + 1 < gH ? gy + 1 : gH - 1;
          for (let cy = yLo; cy <= yHi; cy++) {
            const rowOff = cy * gW;
            for (let cx = xLo; cx <= xHi; cx++) {
              const b = buckets[rowOff + cx];
              if (!b) continue;
              if (sepSq >= 4 && b.length >= BUCKET_CAP * 2 && cx === gx && cy === gy) return true;
              for (let i = 0; i < b.length; i += 2) {
                const dx = b[i] - px, dy = b[i + 1] - py;
                if (dx * dx + dy * dy < sepSq) return true;
              }
            }
          }
          return false;
        };
        const rugSeen = new Set();
        let rugD = "";
        const activeObs = [];
        const activeRawObs = [];
        const listLen = group.list.length;
        const cellBottomY = group.cell ? group.cell.y1 - 2.2 : group.y1;
        const findFreeIntervalY = (obsList, padY, frac, yLo, yHi) => {
          const blocked = [];
          for (let oi = 0; oi < obsList.length; oi++) {
            const b = obsList[oi];
            const a0 = Math.max(yLo, b[1] - padY), a1 = Math.min(yHi, b[3] + padY);
            if (a1 > a0) blocked.push([a0, a1]);
          }
          if (!blocked.length) return round(yLo + frac * Math.max(1, yHi - yLo));
          blocked.sort((p, q) => p[0] - q[0]);
          const free = [];
          let cur = yLo;
          for (let i = 0; i < blocked.length; i++) {
            if (blocked[i][0] > cur + 0.5) free.push([cur, blocked[i][0]]);
            if (blocked[i][1] > cur) cur = blocked[i][1];
          }
          if (yHi > cur + 0.5) free.push([cur, yHi]);
          if (!free.length) return null;
          let totalFree = 0;
          for (let i = 0; i < free.length; i++) totalFree += free[i][1] - free[i][0];
          let target = frac * totalFree;
          for (let i = 0; i < free.length; i++) {
            const len = free[i][1] - free[i][0];
            if (target <= len || i === free.length - 1) return round(free[i][0] + Math.min(len, target));
            target -= len;
          }
          return round(free[0][0]);
        };
        for (let idx = 0; idx < listLen; idx++) {
          const ev = group.list[idx];
          // Keep X strictly faithful to chronological time t (never jitter X past neighboring dates).
          const x = columnX(group.col, ev.t);
          activeObs.length = 0;
          activeRawObs.length = 0;
          for (let oi = 0; oi < obstacles.length; oi++) {
            const b = obstacles[oi];
            if (x + 8.5 >= b[0] && x - 8.5 <= b[2]) activeObs.push(b);
            if (x + 1.5 >= b[0] && x - 1.5 <= b[2]) activeRawObs.push(b);
          }
          const hitsObsX = (py, padY = 8.5, list = activeObs) => {
            for (let oi = 0; oi < list.length; oi++) {
              const b = list[oi];
              if (py + padY >= b[1] && py - padY <= b[3]) return true;
            }
            return false;
          };
          const gx = clamp(Math.floor((x - gx0) / CELL), 0, gW - 1);
          const localPts = (gx > 0 ? colCounts[gx - 1] : 0) + colCounts[gx] + (gx + 1 < gW ? colCounts[gx + 1] : 0);
          const u = ((idx + 0.5) * PHI) % 1;
          let y = round(group.y0 + u * spanY);
          const ultraDense = localPts * 6.5 >= spanY * 3.5;
          const bad = (py, sepSq = 42.25) => (activeObs.length > 0 && hitsObsX(py, 8.5, activeObs)) || nearDetail(x, py, sepSq);
          if (!ultraDense) {
            if (bad(y, 42.25)) {
              let found = null;
              if (alleyYs.length) {
                for (let k = 0; k < alleyYs.length; k++) {
                  const candY = alleyYs[(idx + k) % alleyYs.length];
                  if (candY >= group.y0 && candY <= group.y1 && !bad(candY, 42.25)) { found = candY; break; }
                }
              }
              const steps = Math.max(18, Math.min(48, Math.floor(spanY / 4)));
              if (found === null) {
                for (let k = 0; k <= steps; k++) {
                  const candY = round(group.y0 + (((idx * 7 + k) % (steps + 1)) / Math.max(1, steps)) * spanY);
                  if (!bad(candY, 42.25)) { found = candY; break; }
                }
              }
              if (found === null) {
                for (const [sepSq, probes] of [[16, 36], [4, 36], [0.8, 32], [0.04, 24]]) {
                  for (let k = 0; k < probes; k++) {
                    const candY = round(group.y0 + 2 + (((idx * 11 + k) * PHI) % 1) * Math.max(1, spanY - 4));
                    if (!bad(candY, sepSq)) { found = candY; break; }
                  }
                  if (found !== null) break;
                }
              }
              if (found !== null) y = found;
              else {
                // Sample strictly from exact obstacle-free intervals (wide -> tight -> bottom rug strip) so NO detail dot ever lands inside a resting label!
                const freeY =
                  findFreeIntervalY(activeObs, 8.5, u, group.y0, cellBottomY) ??
                  findFreeIntervalY(activeRawObs, 2.0, u, Math.max((group.cell ? group.cell.y0 : plotTop) + 4, group.y0 - 6), cellBottomY) ??
                  findFreeIntervalY(activeRawObs, 0.5, u, Math.max((group.cell ? group.cell.y0 : plotTop) + 3, group.y0 - 8), cellBottomY);
                y = freeY !== null ? freeY : round(cellBottomY);
              }
            }
          } else {
            // Ultra-dense column (e.g. Malazan 8k-event cell): O(1) bounded probing strictly clear of resting obstacles.
            let found = null;
            if (localPts < spanY * 1.4) {
              for (const [sepSq, probes] of [[4, 20], [0.64, 20]]) {
                for (let k = 0; k < probes; k++) {
                  const candY = round(group.y0 + 2 + (((idx * 13 + k) * PHI) % 1) * Math.max(1, spanY - 4));
                  if (!bad(candY, sepSq)) { found = candY; break; }
                }
                if (found !== null) break;
              }
            }
            if (found !== null) y = found;
            else if (activeObs.length && hitsObsX(y, 8.5, activeObs)) {
              const freeY =
                findFreeIntervalY(activeObs, 8.5, u, group.y0, cellBottomY) ??
                findFreeIntervalY(activeRawObs, 2.0, u, Math.max((group.cell ? group.cell.y0 : plotTop) + 4, group.y0 - 6), cellBottomY) ??
                findFreeIntervalY(activeRawObs, 0.5, u, Math.max((group.cell ? group.cell.y0 : plotTop) + 3, group.y0 - 8), cellBottomY);
              y = freeY !== null ? freeY : round(cellBottomY);
            }
          }
          const rx = round(x);
          addDetailPt(rx, y);
          Object.assign(ev, {
            at: [rx, y],
            _lines: [ev.name],
            _lx: round(x + 6),
            _ly: y,
            _align: "start",
            _fontSize: REST_TYPE,
            _lineH: REST_TYPE + 1.5,
            _dateSize: REST_TYPE,
            _labelBox: null,
            _stem: null,
            _effMinZoom: ev.minZoom,
            _r: ev._rawMajor ? 4.4 : 3.2,
          });
          const bx = Math.round(x / 1.6) * 1.6;
          if (!rugSeen.has(bx) && group.cell) {
            rugSeen.add(bx);
            const ry = round(group.cell.y1 - 1.2);
            rugD += `M${round(bx)} ${ry}V${round(ry - 4)}`;
          }
        }
        if (rugD) ink.line("grid", rugD, group.tr?.tint || "grid", 0.55, { op: 0.36 });
      }
    }
    const builtLodLinks = [];
    for (const l of lodLinks) {
      const a = l.fromEv?.at, b = l.toEv?.at;
      if (!a || !b) continue;
      const dx = b[0] - a[0], dy = b[1] - a[1], dist = Math.hypot(dx, dy) || 1;
      // Exit steeply above (or below near the top edge) so LOD spotlight curves arch clear of same-row resting titles.
      const dir = Math.min(a[1], b[1]) < 210 ? 1 : -1;
      const arch = Math.min(110, Math.max(34, Math.abs(dx) * 0.16 + 22));
      const c1 = [round(a[0] + dx * 0.12), round(a[1] + dir * arch)];
      const c2 = [round(b[0] - dx * 0.12), round(b[1] + dir * arch)];
      const pts = [];
      const steps = 16;
      for (let si = 0; si <= steps; si++) {
        const u = si / steps, v = 1 - u;
        const px = v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0];
        const py = v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1];
        pts.push([round(px), round(py)]);
      }
      const d = `M${round(a[0])} ${round(a[1])}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${round(b[0])} ${round(b[1])}`;
      const fromPt = pts[pts.length - 2] || a;
      builtLodLinks.push({
        ...l,
        d, pts, end: b, mid: pts[Math.floor(pts.length / 2)] || c1,
        angle: Math.atan2(b[1] - fromPt[1], b[0] - fromPt[0]),
        _lodDetail: true,
        _effMinZoom: Math.max(l.minZoom ?? 1, l.fromEv._effMinZoom ?? 1, l.toEv._effMinZoom ?? 1),
        _hidden: false,
      });
    }
    const finalLinks = links.map((l) => (l.d ? l : Object.assign(l, { _hidden: true, pts: [], d: "", mid: l.toEv.at, end: l.toEv.at, angle: 0 })));
    return engravedGeom(geo, view, {
      ink, columns, tracks: builtTracks,
      spans: spanGeoms, events: allEvents, eventById, links: finalLinks,
      lodEvents: detailEvents, lodLinks: builtLodLinks,
      restingEventCount: events.length,
      clusters: clusters.map((c) => ({ n: c.n, eventIds: c.events.map((e) => e.id), at: c.at, labelBox: c.labelBox, minZoom: c.minZoom, words: foot.index.flat().filter((l) => l.n === c.n || l.entry.of[1] === c).map((l) => l.words).join(" ") })),
      key: foot.entries.map(({ id, kinds, label, box }) => ({ id, kinds, label, box })), breaks,
      axis: { y: head.axis, xLeft: columns[0].x0, xRight: columns.at(-1).x1, label: geo.axis?.label || "", ticks: [] }, plotTop, plotBottom,
    });
  }

  // ── Standard 3 True 2D Reading × Story Matrix (X = Story Time, Y = Reading Order) ──
  function prepareEngravedReading2D(geo, view) {
    const ink = engraver();
    const columns = engravedColumns(geo);
    if (!columns.length) return null;
    const allEvents = (geo.events || [])
      .filter((e) => e.t !== undefined && Number.isFinite(e.t))
      .map((e, i) => ({
        ...e,
        _origIdx: e._origIdx ?? i,
        major: Boolean(e.major && !((e.minZoom ?? 1) > 1)),
        _rawMajor: Boolean(e.major),
      }));
    const events = [];
    const detailEvents = [];
    for (const ev of allEvents) {
      ev._col = columnOf(columns, ev);
      if ((ev.minZoom ?? 1) > 1) {
        ev._lodDetail = true;
        ev._effMinZoom = ev.minZoom;
        (ev._col.detailItems ||= []).push(ev);
        detailEvents.push(ev);
      } else {
        ev._col.items.push(ev);
        events.push(ev);
      }
    }
    if (!events.length && detailEvents.length) {
      for (const ev of detailEvents) { ev._lodDetail = false; ev._effMinZoom = 1; ev.major = ev._rawMajor; ev._col.items.push(ev); events.push(ev); }
      for (const col of columns) col.detailItems = [];
      detailEvents.length = 0;
    }
    const eventById = new Map(allEvents.map((e) => [e.id, e]));
    const bookOrder = geo.dynamic?.bookOrder?.length
      ? geo.dynamic.bookOrder
      : [...new Set(allEvents.map((e) => e.books?.[0]).filter(Boolean))];
    const bookList = bookOrder.length ? bookOrder : ["Reading Order"];
    const RAIL_W = 148;
    const plotLeft = PAGE.left + RAIL_W;
    const gap = 14;
    const totalW = PAGE.right - plotLeft - gap * Math.max(0, columns.length - 1);
    const colWeights = columns.map((c) => Math.max(1, c.weight || 1));
    const wSum = colWeights.reduce((a, b) => a + b, 0);
    let cx = plotLeft;
    columns.forEach((c, i) => {
      const cw = (totalW * colWeights[i]) / wSum;
      c.x0 = round(cx);
      c.x1 = round(cx + cw);
      cx += cw + gap;
    });
    const head = { top: PAGE.rule + 8, h: setEraNames(columns, 4) };
    head.axis = head.top + head.h + 14;
    const geoForKey = detailEvents.length ? { ...geo, _hasLodDetails: true } : geo;
    const entries = keyEntries(geoForKey, { events, links: [], spans: [], clusters: [] });
    entries.push({ id: "reading:curve", kinds: ["reading:curve"], label: "Reading sequence (Book 1 → N)", wide: 24, draw: (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 24)}`, stroke: "axis", width: 1.1, dash: [4, 2.5] }] });
    const foot = footOf(entries, []);
    const plotTop = head.axis + 16;
    const plotBottom = PAGE.foot - foot.h - 10;
    const plotH = Math.max(120, plotBottom - plotTop);

    // Compute calibrated reading-order rank for every event, grouped by earliest publication-order appearance.
    // For massive multi-cycle series (> 12 volumes, e.g. Malazan's 31-32 volumes), group consecutive volumes into 8 clean rows.
    const bookIndexMap = new Map(bookList.map((title, i) => [title, i]));
    const perBand = bookList.length > 12 ? Math.ceil(bookList.length / 8) : 1;
    const bandDefs = [];
    for (let i = 0; i < bookList.length; i += perBand) {
      const slice = bookList.slice(i, i + perBand);
      const b0 = i + 1, b1 = i + slice.length;
      bandDefs.push({
        id: `book-${bandDefs.length + 1}`,
        label: slice.length === 1 ? slice[0] : `Vols. ${b0}–${b1}`,
        idx: bandDefs.length,
        items: [],
      });
    }
    const bookIdxOf = (ev) => {
      let best = Infinity;
      const bks = ev.books;
      if (bks?.length) {
        for (let i = 0; i < bks.length; i++) {
          const idx = bookIndexMap.get(bks[i]);
          if (idx !== undefined && idx < best) best = idx;
        }
      }
      const rawIdx = best === Infinity ? 0 : best;
      return Math.min(bandDefs.length - 1, Math.floor(rawIdx / perBand));
    };
    const byBook = bandDefs;
    for (const ev of allEvents) byBook[bookIdxOf(ev)].items.push(ev);
    const rowWeights = byBook.map((b) => Math.max(0.75, Math.sqrt(Math.max(1, b.items.length))));
    const rowSum = rowWeights.reduce((a, b) => a + b, 0);
    let ry = plotTop;
    const tracks = byBook.map((b, i) => {
      const rh = (plotH * rowWeights[i]) / rowSum;
      const y0 = round(ry), y1 = round(ry + rh);
      ry += rh;
      b.items.sort((p, q) => (p.readingOrder ?? p._origIdx) - (q.readingOrder ?? q._origIdx));
      const minR = b.items.length ? (b.items[0].readingOrder ?? b.items[0]._origIdx) : 0;
      const maxR = b.items.length ? (b.items.at(-1).readingOrder ?? b.items.at(-1)._origIdx) : 1;
      const tint = i % 2 ? "bandAlt" : "band";
      ink.fill("tracks", `M${PAGE.left} ${y0}H${PAGE.right}V${y1}H${PAGE.left}Z`, tint, { op: i % 2 ? 0.34 : 0.14 });
      ink.line("grid", `M${PAGE.left} ${y1}H${PAGE.right}`, "grid", 0.55, { op: 0.45 });
      const shortTitle = fitWords(b.label, RAIL_W - 14, REST_TYPE, { bold: true }, 2) || [b.label.slice(0, 22)];
      const midY = (y0 + y1) / 2 - ((shortTitle.length - 1) * 12.5) / 2 + 4;
      shortTitle.forEach((ln, k) => ink.text("tracks", ln, PAGE.left + 6, round(midY + k * 12.5), REST_TYPE, { anchor: "start", ink: "pen" }));
      return { id: b.id, label: b.label, _idx: i, yTop: y0, yBottom: y1, xLeft: plotLeft, xRight: PAGE.right, _minR: minR, _maxR: maxR, _cells: columns.map((c) => ({ era: c.i, box: [c.x0, y0, c.x1, y1] })) };
    });
    ink.line("axis", `M${plotLeft} ${plotTop}V${plotBottom}`, "axis", 1.0);
    ink.text("axis", "READING ORDER ↓", PAGE.left + 6, plotTop - 5, REST_TYPE - 0.5, { anchor: "start", ink: "date", italic: true });

    const readingY = (ev) => {
      const tr = tracks[bookIdxOf(ev)];
      const r = ev.readingOrder ?? ev._origIdx;
      const u = tr._maxR > tr._minR ? clamp((r - tr._minR) / (tr._maxR - tr._minR), 0, 1) : 0.5;
      return round(tr.yTop + 10 + u * Math.max(8, tr.yBottom - tr.yTop - 20));
    };

    // Draw column vertical rules and era headers
    drawEras(ink, columns, head, null);
    for (let i = 1; i < columns.length; i++) {
      const gx = round((columns[i - 1].x1 + columns[i].x0) / 2);
      ink.line("grid", `M${gx} ${plotTop}V${plotBottom}`, "grid", 0.6, { dash: columns[i - 1].gapAfter ? [4, 3] : null, op: 0.45 });
    }

    // Project ALL events to true (Story Time X, Reading Order Y)
    for (const ev of allEvents) {
      const tr = tracks[bookIdxOf(ev)];
      ev._trackObj = tr;
      ev.at = [columnX(ev._col, ev.t), readingY(ev)];
    }

    // Faint micro-dot scatter for LOD detail events so the 2D reading curve shape is visible even at 1x.
    // Quantize & cap resting SVG dots when detailEvents > 3000 so Malazan-scale plates stay within SVG budgets
    // while Canvas2D drawTimelineLOD still renders every viewport-culled detail event cleanly on zoom.
    if (detailEvents.length) {
      let dotsD = "";
      const capSvg = detailEvents.length > 3000;
      const qStep = capSvg ? 2.5 : 1.0;
      const maxSvgDots = capSvg ? 1600 : Infinity;
      const stride = capSvg ? Math.max(1, Math.floor(detailEvents.length / (maxSvgDots * 2))) : 1;
      const seenDot = new Set();
      let emitted = 0;
      for (let di = 0; di < detailEvents.length; di++) {
        const ev = detailEvents[di];
        Object.assign(ev, { _lines: [ev.name], _lx: ev.at[0] + 6, _ly: ev.at[1], _align: "start", _fontSize: REST_TYPE, _lineH: REST_TYPE + 1.5, _dateSize: REST_TYPE, _labelBox: null, _stem: null, _r: ev._rawMajor ? 4.2 : 3.0 });
        if (emitted >= maxSvgDots || (stride > 1 && di % stride !== 0)) continue;
        const qx = Math.round(ev.at[0] / qStep);
        const qy = Math.round(ev.at[1] / qStep);
        const qk = (qx << 12) ^ qy;
        if (seenDot.has(qk)) continue;
        seenDot.add(qk);
        dotsD += discPath(ev.at[0], ev.at[1], 1.15);
        emitted++;
      }
      if (dotsD) ink.fill("grid", dotsD, "axis", { op: 0.28 });
    }

    // Reading trajectory line connecting Tier-0 events strictly top-to-bottom (Book 1 -> N); backward X jumps in retrograde ink!
    const inReading = [...events].sort((a, b) => bookIdxOf(a) - bookIdxOf(b) || (a.readingOrder ?? a._origIdx) - (b.readingOrder ?? b._origIdx) || a.at[1] - b.at[1]);
    const readingSegs = [];
    for (let i = 1; i < inReading.length; i++) {
      const a = inReading[i - 1], b = inReading[i];
      readingSegs.push([a.at, b.at]);
      const back = b.at[0] < a.at[0] - 28;
      const d = `M${a.at[0]} ${a.at[1]}L${b.at[0]} ${b.at[1]}`;
      ink.line("links", d, back ? "retrograde" : "axis", back ? 1.25 : 0.85, { dash: back ? [5, 2.5] : [3, 2.5], op: back ? 0.72 : 0.34 });
      if (back) {
        const ang = Math.atan2(b.at[1] - a.at[1], b.at[0] - a.at[0]);
        ink.fill("links", arrowHead(b.at, ang, 6.5), "retrograde", { op: 0.8 });
      }
    }

    // Greedy collision-free label placement for Tier-0 resting events:
    // Ironclad museum guards: (A) strictly inside own book row & era column, (B) zero overlap with
    // placed labels/markers, (C) zero reading-sequence line slicing, (D) strictly nearest to own dot
    // (no far-away edge teleports or mis-associations), (E) monotonic top-to-bottom order per row/col.
    const markerBoxes = events.map((ev) => {
      const r = (ev.major ? 5.2 : 4.0) + 2.5;
      return { ev, box: [ev.at[0] - r, ev.at[1] - r, ev.at[0] + r, ev.at[1] + r] };
    });
    const placedLabelBoxes = [];
    const placedLabels = [];
    const distPtToBox = (px, py, b) => {
      const cx = clamp(px, b[0], b[2]), cy = clamp(py, b[1], b[3]);
      return Math.hypot(px - cx, py - cy);
    };
    const sortedRest = [...events].sort((a, b) => Number(b.major || 0) - Number(a.major || 0) || a.at[1] - b.at[1] || a.at[0] - b.at[0]);
    for (const ev of sortedRest) {
      const [x, y] = ev.at;
      const r = ev.major ? 5.2 : 4.0, tone = eventInk(ev.kind), of = ["event", ev];
      for (const s of inked(markSign(ev.kind, x, y, r), tone)) ink.items.push({ layer: "events", ...s, of });
      if (ev.major && ev.kind === "milestone") ink.items.push({ layer: "events", d: discPath(x, y, round(r + 2.2)), stroke: tone, width: 0.8, of });
      const tr = ev._trackObj;
      const bMinX = ev._col.x0 + 2, bMaxX = ev._col.x1 - 2;
      const bMinY = Math.max(plotTop + 2, (tr?.yTop ?? plotTop) + 2);
      const bMaxY = Math.min(plotBottom - 2, (tr?.yBottom ?? plotBottom) - 2);
      const rowH = bMaxY - bMinY;
      const colW = bMaxX - bMinX;
      const size = rowH < 52 ? (ev.major ? 9.8 : 9.2) : (ev.major ? 11.4 : REST_TYPE);
      const lineH = size + 1.3;
      const maxWrapW = Math.max(84, Math.min(168, colW - 10));
      const maxLines = rowH >= 48 ? 2 : 1;
      const lines = fitWords(ev.name, maxWrapW, size, { bold: true }, maxLines)
        || (rowH >= 56 ? fitWords(ev.name, maxWrapW, size, { bold: true }, 3) : null)
        || fitWords(ev.name, Math.max(maxWrapW, colW - 4), size, { bold: true }, 2)
        || [ev.name];
      const w = Math.ceil(widest(lines, size, { bold: true }) * 1.04 + 4);
      const h = lines.length * lineH;
      const clampY = (ly) => clamp(ly, bMinY + size * 0.92, bMaxY - (lines.length - 1) * lineH - 2);
      const baseCy = clampY(y + size * 0.34 - (lines.length - 1) * (lineH * 0.5));
      const centeredX = clamp(x - w / 2, bMinX, Math.max(bMinX, bMaxX - w));
      const gapX = r + 5.5;
      const aboveY = y - r - 5 - (lines.length - 1) * lineH;
      const belowY = y + r + size + 3.5;
      const cands = [
        // Tight directly adjacent left/right at the dot's own height
        [x + gapX, baseCy, "start", x + gapX],
        [x - gapX, baseCy, "end", x - gapX - w],
        // Tight micro-nudged right/left (<= 5px vertical shift, zero leaping across neighbors)
        [x + gapX, clampY(baseCy - 5), "start", x + gapX],
        [x + gapX, clampY(baseCy + 5), "start", x + gapX],
        [x - gapX, clampY(baseCy - 5), "end", x - gapX - w],
        [x - gapX, clampY(baseCy + 5), "end", x - gapX - w],
        // Directly above or below the marker (centered or left/right margin-adjacent so diagonal reading lines stay clear)
        [centeredX, aboveY, "start", centeredX],
        [centeredX, belowY, "start", centeredX],
        [x + 3, aboveY, "start", x + 3],
        [x - 3, aboveY, "end", x - 3 - w],
        [x + 3, belowY, "start", x + 3],
        [x - 3, belowY, "end", x - 3 - w],
      ];
      let chosen = null;
      for (const [lx, ly, anchor, bx0] of cands) {
        const box = wordsBox(bx0, ly - size * 0.9, w, h + 2);
        // Guard A: strictly inside own book row & own era column
        if (box[0] < bMinX - 0.5 || box[2] > bMaxX + 0.5 || box[1] < bMinY - 0.5 || box[3] > bMaxY + 0.5) continue;
        const ownDist = distPtToBox(x, y, box);
        // No far-away teleports (must remain tightly attached to own marker)
        if (ownDist > r + 14) continue;
        // Guard B: zero overlap with already placed labels or OTHER resting markers
        if (placedLabelBoxes.some((b) => boxesMeet(box, b, 3))) continue;
        if (markerBoxes.some((m) => m.ev !== ev && boxesMeet(box, m.box, 2.5))) continue;
        // Guard C: hard zero reading-sequence line slicing across label text
        if (readingSegs.some((seg) => lineHitsBox(seg, box))) continue;
        // Guard D: strict nearest-owner invariant (no other resting dot may be closer to this label)
        if (events.some((o) => o !== ev && distPtToBox(o.at[0], o.at[1], box) <= ownDist + 3.5)) continue;
        // Guard E: monotonic vertical reading order inside the same book row & nearby column
        const midY = (box[1] + box[3]) / 2;
        if (placedLabels.some((p) => p.tr === tr && p.col === ev._col && Math.abs(p.ev.at[0] - x) < 160 && ((y > p.ev.at[1] + 1.5 && midY < p.midY) || (y < p.ev.at[1] - 1.5 && midY > p.midY)))) continue;
        chosen = { lx: round(lx), ly: round(ly), anchor, box, midY };
        break;
      }
      if (chosen) {
        placedLabelBoxes.push(chosen.box);
        placedLabels.push({ ev, tr, col: ev._col, midY: chosen.midY });
        lines.forEach((ln, k) => ink.text("events", ln, chosen.lx, round(chosen.ly + k * lineH), size, { anchor: chosen.anchor, ink: "pen", halo: true, of }));
        Object.assign(ev, { _lines: lines, _lx: chosen.lx, _ly: chosen.ly, _align: chosen.anchor, _fontSize: size, _lineH: lineH, _dateSize: REST_TYPE, _labelBox: chosen.box, _effMinZoom: 1, _r: r });
      } else {
        Object.assign(ev, { _lines: lines, _lx: round(x + r + 4), _ly: round(y), _align: "start", _fontSize: size, _lineH: lineH, _dateSize: REST_TYPE, _labelBox: null, _effMinZoom: 1, _r: r });
      }
    }

    drawFoot(ink, foot);
    const breaks = columns.slice(0, -1).filter((c) => c.gapAfter).map((c) => ({ x: round((c.x1 + columns[c.i + 1].x0) / 2), x0: c.x1, x1: columns[c.i + 1].x0, afterId: c.id }));
    return engravedGeom(geo, view, {
      ink, columns, tracks, spans: [], events: allEvents, eventById, links: [],
      lodEvents: detailEvents, lodLinks: [], restingEventCount: events.length,
      readingSegments: readingSegs,
      clusters: [], key: foot.entries.map(({ id, kinds, label, box }) => ({ id, kinds, label, box })), breaks,
      axis: { y: head.axis, xLeft: columns[0].x0, xRight: columns.at(-1).x1, label: "Story Time × Reading Order", ticks: [] }, plotTop, plotBottom,
    });
  }

  // Re-axes a standard-3 engraved timeline onto Geographic Theaters, Volumes, or Character Lanes.
  function reaxisEngraved(geo, proj, opts = {}) {
    const PAL = ["#8c3b2e", "#2c688a", "#2a7556", "#9c6a22", "#6b4c7a", "#5c6f46", "#8a4258", "#386e82"];
    if (proj === "theaters") {
      const defs = geo.dynamic?.theaters?.length
        ? geo.dynamic.theaters
        : [...new Set((geo.events || []).map((e) => e.theater).filter(Boolean))].map((id) => ({ id, label: id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) }));
      if (!defs.length) return null;
      const tracks = defs.map((d, i) => ({ id: d.id, label: d.label, kind: "world", tint: d.color || PAL[i % PAL.length] }));
      const valid = new Set(tracks.map((t) => t.id));
      const unknown = geo.standard === 4 && geo.events.some((e) => !valid.has(e.theater));
      if (unknown) tracks.push({ id: "unlocated", label: geo.keyLabels?.unlocated || "No location" });
      const events = (geo.events || []).map((e) => ({ ...e, track: valid.has(e.theater) ? e.theater : unknown ? "unlocated" : tracks[0].id }));
      return { ...geo, tracks, events, spans: [] };
    }
    if (proj === "volumes") {
      const titles = geo.dynamic?.bookOrder?.length
        ? geo.dynamic.bookOrder
        : [...new Set((geo.events || []).map((e) => e.books?.[0]).filter(Boolean))];
      if (!titles.length) return null;
      const maxTracks = opts.maxTracks || 12;
      let tracks, byTitle;
      if (titles.length > maxTracks) {
        const targetGroups = Math.min(maxTracks, opts.maxTracks ? opts.maxTracks : 8);
        const perGroup = Math.ceil(titles.length / Math.max(1, targetGroups));
        tracks = [];
        byTitle = new Map();
        for (let i = 0; i < titles.length; i += perGroup) {
          const slice = titles.slice(i, i + perGroup);
          const b0 = i + 1, b1 = i + slice.length;
          const id = `vol-grp-${tracks.length + 1}`;
          const label = slice.length === 1 ? slice[0] : `Vols. ${b0}–${b1}`;
          tracks.push({ id, label, kind: "book", tint: PAL[tracks.length % PAL.length] });
          for (const title of slice) byTitle.set(title, id);
        }
      } else {
        tracks = titles.map((title, i) => ({ id: `vol-${i + 1}`, label: title, kind: "book", tint: PAL[i % PAL.length] }));
        byTitle = new Map(titles.map((t, i) => [t, `vol-${i + 1}`]));
      }
      const events = (geo.events || []).map((e) => {
        let tid = null;
        if (e.books?.length) {
          for (let i = 0; i < e.books.length; i++) {
            tid = byTitle.get(e.books[i]);
            if (tid) break;
          }
        }
        return { ...e, track: tid || tracks[0].id };
      });
      return { ...geo, tracks, events, spans: [] };
    }
    if (proj === "characters") {
      const actors = (geo.dynamic?.actors || []).filter((a) => (geo.events || []).some((e) => e.actors?.includes(a.id))).slice(0, 8);
      if (actors.length < 2) return null;
      const tracks = actors.map((a, i) => ({ id: `act-${a.id}`, label: a.label, kind: "character", tint: a.color || PAL[i % PAL.length] }));
      const actorSet = new Set(actors.map((a) => a.id));
      if (geo.standard === 4 && geo.events.some((e) => !e.actors?.some((id) => actorSet.has(id))))
        tracks.push({ id: "others", label: "Other scenes" });
      const events = (geo.events || [])
        .map((e) => {
          const lead = (e.actors || []).find((id) => actorSet.has(id));
          return lead ? { ...e, track: `act-${lead}` } : geo.standard === 4 ? { ...e, track: "others" } : null;
        })
        .filter(Boolean);
      if (!events.length) return null;
      return { ...geo, tracks, events, spans: [] };
    }
    return null;
  }

  // Only a change of clock interrupts the scale. Within a run even the
  // empty space between eras belongs to the clock. Keep enough room for
  // the heading of a short last run, then share the rest by scene count.
  function chronicleRuler(geo) {
    const columns = engravedColumns(geo), clock = columns[0].era.clock;
    if (!geo.axis?.measures || columns.some((c) => !c.era.clock))
      throw Error("timeline: a ruled chronicle needs a clock and a printed measure");
    if (columns.some((c, i) => !(c.t1 > c.t0) || c.t0 < columns[i - 1]?.t1))
      throw Error("timeline: era intervals must run forward without overlap");
    const unsupported = geo.scale?.segments?.some(s => {
      const i = columns.findIndex(c => c.id === s.id);
      return s.mode === "log" || (s.breakAfter && (!columns[i + 1] || columns[i]?.era.clock === columns[i + 1].era.clock));
    });
    if (unsupported || geo.spans?.length)
      throw Error("timeline: use linear clocks without spans, breaking only where the clock changes");
    const runs = [];
    for (const c of columns) {
      const unit = c.era.clock;
      if (runs.at(-1)?.clock !== unit) {
        if (runs.length) runs.at(-1).breakAfter = true;
        runs.push({ id: c.id, t0: c.t0, clock: unit, weight: 0, label: geo.keyLabels?.[unit] });
      }
      const run = runs.at(-1);
      run.t1 = c.t1;
      run.weight += geo.events.filter(e => (e.segment || e.era) === c.id).length;
      c.run = run.id;
    }
    // Event observations need a register below the lanes even on one
    // continuous clock. A single run adds no break or change of scale.
    const mixed = runs.length > 1 || geo._mixed || geo.overlays?.some(o => o.event_ids?.length);
    const least = Math.max(...runs.map(r => r.weight)) / 6;
    if (mixed) for (const run of runs) {
      if (!run.label) throw Error(`timeline: no printed measure for ${run.clock}`);
      run.weight = Math.max(run.weight, least);
    }
    const scale = createScale({
      unit: runs.length === 1 ? clock : geo.axis.measures, xLeft: 157.5, xRight: 1365,
      segments: mixed ? runs : [{ t0: columns[0].t0, t1: columns.at(-1).t1 }],
    });
    for (const c of columns) {
      c.x0 = scale.project(c.t0, c.run);
      c.x1 = scale.project(c.t1, c.run);
    }
    const ticks = (geo.axis.ticks || []).map((t) => {
      if (!Number.isFinite(t.t) || !t.refs?.length) throw Error(`timeline: "${t.label}" needs a clock position and source`);
      if (t.segment && !columns.some((c) => c.id === t.segment)) throw Error(`timeline: unknown era "${t.segment}"`);
      const c = columnOf(columns, { ...t, name: t.label });
      return { ...t, x: scale.project(t.t, c.run) };
    }).sort((a, b) => a.x - b.x);
    const axis = { ...geo.axis, y: 155, xLeft: scale.xLeft, xRight: scale.xRight, ticks };
    if (mixed) {
      axis.runs = scale.segments;
      axis.y = 172;
      axis.days = ticks.filter(t => /^tick-day\d+$/.test(t.id));
    }
    return { columns, axis, scale };
  }

  const CLOCK_DEPTHS = [[1, 1.6], [1.6, 2.8], [2.8, 4.8], [4.8]];

  // The vertical divisions pass through the plate, stopping for the words
  // actually in print at this depth. No halos or white rectangles.
  const tickHalf = e => e.major ? 7 : 4;

  // In a rush keep the instants fixed and thin the ticks and their leaders
  // together. Two witnesses can share a vertical in reading order.
  function clockStroke(e, events) {
    const [x, y] = e.at;
    let half = tickHalf(e), width = e.major ? 1.4 : 0.7;
    for (const other of events) {
      const dy = Math.abs(other.at[1] - y);
      if (other === e || dy >= tickHalf(e) + tickHalf(other)) continue;
      if (other.at[0] === x) half = Math.min(half, round(dy / 2 - 0.5));
      else width = Math.min(width, round(Math.abs(other.at[0] - x) * 0.65));
    }
    return { half, width };
  }

  function chronicleGrid(ink, columns, axis, bottom, pairs, keyTop, ticks) {
    const type = ink.items.filter((it) => it.text && (it.layer === "events" || it.layer === "tracks")).map((it) => {
      const width = typeW(it.text, it.size, it);
      const offset = it.anchor === "start" ? 0 : it.anchor === "end" ? width : width / 2;
      const box = it.angle === -90
        ? wordsBox(it.x - 0.85 * it.size, it.y + offset - width, it.size * 1.15, width)
        : wordsBox(it.x - offset, it.y - 0.85 * it.size, width, it.size * 1.15);
      return { box, it };
    }).sort((a, b) => a.box[1] - b.box[1]);
    const grid = new Set(axis.ticks.filter((t) => t.major || axis.days?.includes(t)).map((t) => t.x));
    const borders = new Set([...columns.map((c) => c.x0), axis.xRight]);
    for (const run of axis.runs || []) borders.add(run.p1);
    for (const x of new Set([...grid, ...borders, ...pairs.map((p) => p.x)])) {
      const pair = pairs.find((p) => p.x === x);
      const edge = borders.has(x);
      const gaps = type.filter(({ box: b }) => x >= b[0] - 2 && x <= b[2] + 2);
      // A meeting or noon rule must not fill an estimated stroke's gaps.
      for (const box of ticks) if (box[0] === x) gaps.push({ box, it: {} });
      gaps.sort((a, b) => a.box[1] - b.box[1]);
      if (edge && axis.runs) ink.line("eras", `M${x} 80V126`, "pen", 0.65);
      for (const [minZoom, maxZoom] of axis.runs ? CLOCK_DEPTHS : [[1, 1.6], [1.6, 2.8], [2.8]]) {
        let y = pair ? pair.first.at[1] : edge && !axis.runs ? 80 : axis.y, d = "";
        // At the foot, the key compares witnesses rather than periods.
        // Only the writing frame to its right is still on the ruler.
        const end = pair ? pair.second.at[1] : x < columns.at(-1).x0 ? keyTop : bottom;
        for (const { box, it } of gaps) {
          if (minZoom < it.minZoom || minZoom >= it.maxZoom || box[3] < y - 2 || box[1] > end) continue;
          if (box[1] > y + 2) d += `M${x} ${y}V${round(box[1] - 2)}`;
          y = Math.max(y, round(box[3] + 2));
        }
        if (y < end) d += `M${x} ${y}V${end}`;
        if (d && pair) ink.line("grid", d, "#904927", 1.1, { minZoom, maxZoom, dash: [3, 1.8] });
        else if (d) ink.line("grid", d, edge ? "pen" : "grid", edge ? 0.65 : 0.4, { op: edge ? 0.72 : 1, minZoom, maxZoom });
      }
    }
    return type;
  }

  function columnHeadings(ink, columns, { y, runs }) {
    for (const col of columns) {
      const width = col.x1 - col.x0 - (runs ? 5 : 8), x = (col.x0 + col.x1) / 2;
      const title = col.era.shortLabel || col.era.label;
      const size = width < 80 ? 11 : runs && width < 200 ? 13 : 14;
      const tracking = width < 80 ? 0 : runs && width < 200 ? 0.5 : 0.9;
      const head = fitWords(title.toUpperCase(), width, size, { tracking }) || setLines(runs ? title.toUpperCase() : title, width, size);
      const dates = col.era.dates && (!runs || (col.era.clock === "order" && width > 85)) ? setLines(col.era.dates, width, 11.5, { italic: true }) : [];
      const top = (runs ? 102 : 117) - (head.length * (size + 1) + dates.length * 12) / 2;
      head.forEach((s, i) => ink.text("eras", s, x, top + size + i * (size + 1), size, { tracking }));
      dates.forEach((s, i) => ink.text("eras", s, x, top + head.length * (size + 1) + (i + 1) * 12, 11.5, { italic: true, ink: "date" }));
      col.head = head;
      col.headSize = size;
      col.headBox = wordsBox(col.x0, 80, col.x1 - col.x0, runs ? 46 : y - 80);
    }
  }

  // Matching rulers above and below the lanes. The intervals of darkness
  // start and stop at the estimates printed in the key. Neither the wash
  // nor the hourly ruling extends into the comparison of the two accounts.
  function drawClockRuns(ink, columns, axis, scale, bottom, keyTop) {
    const { y, days, ticks, runs } = axis;
    columnHeadings(ink, columns, axis);
    for (const [runIndex, run] of runs.entries()) {
      const { p0, p1, t0, t1 } = run;
      const dayTicks = days.filter(d => d.x >= p0 && d.x <= p1);
      const center = (p0 + p1) / 2;
      const legendX = dayTicks.some(d => Math.abs(d.x - center) < 50) ? p0 + 31 : center;
      ink.line("axis", `M${p0} 126H${p1}`, "pen", 0.5);
      ink.text("axis", run.label, legendX, 145, 13, { runIndex, italic: true });
      for (const line of [y, bottom]) {
        ink.line("axis", `M${runIndex ? p0 : PAGE.left} ${line}H${p1}`, "pen", 1.35);
        ink.line("axis", `M${p0} ${line === y ? line - 3 : line + 3}H${p1}`, "pen", 0.4);
      }
      for (const { t, x, label } of dayTicks) {
        ink.text("axis", label, x, 144, 14, { tracking: 1 });
        for (let h = 0; h < 24; h++) {
          const time = t - 12 + h;
          if (time < t0 || time > t1) continue;
          const at = scale.project(time, run.id);
          const length = !(h % 6) ? 7 : !(h % 3) ? 5 : 3;
          ink.line("axis", `M${at} ${y - length}V${y}M${at} ${bottom}v${length}`, "pen", h % 6 ? 0.5 : 1);
          if (!(h % 6)) {
            const hour = String(h).padStart(2, "0");
            for (const yy of [y - 10, bottom + 18]) ink.text("axis", hour, at, yy, 11.5);
          }
        }
      }
      const shade = (a, b) => {
        if (a >= b) return;
        const left = scale.project(a, run.id), right = scale.project(b, run.id);
        ink.fill("tracks", `M${left} ${y}H${right}V${keyTop}H${left}Z`, "#354863", { op: 0.1 });
      };
      if (dayTicks.length) {
        shade(t0, dayTicks[0].t - 6);
        for (const [i, { t }] of dayTicks.entries())
          shade(t + 6, i + 1 < dayTicks.length ? dayTicks[i + 1].t - 6 : t1);
      }
    }
    for (const [breakIndex, { x }] of scale.breaks.entries()) {
      let d = "";
      for (const line of [y, bottom]) for (const dx of [-3, 3])
        d += `M${round(x + dx - 2)} ${line + 6}l4 -12`;
      ink.line("axis", d, "pen", 1.45, { breakIndex });
    }
    // A crowded order-only run may need the second row. Leave each
    // caption on its own side of the break, even at the very last tick.
    for (const { p0, p1, clock } of runs) {
      const marks = ticks.filter(t => t.x >= p0 && t.x <= p1 && !days.includes(t)).map(t => {
        const size = t.major ? 12 : 11.5;
        return { ...t, position: t.x, size, width: typeW(t.label, size, { italic: !t.major }) + 8 };
      });
      const stacked = !balanceCaptions(marks, p0, p1);
      if (stacked) for (const row of [0, 1]) {
        if (!balanceCaptions(marks.filter((_, i) => i % 2 === row), p0, p1))
          throw Error("timeline: no room for the marks below the ruler");
      }
      for (const [i, { x, center, width, major, size, label }] of marks.entries()) {
        const end = clamp(x, center - width / 2 + 6, center + width / 2 - 6);
        // A 12-unit cap and the descenders above need more than 15.6 units.
        const base = bottom + (stacked ? 20 + 17 * (i % 2) : 34);
        const start = clock === "hours" ? bottom + 20 : bottom + 5;
        const stop = base - 11;
        // Do not run through the name on the nearer row.
        const leader = stacked && i % 2 ? "" : `M${x} ${start}L${round(end)} ${stop}`;
        ink.line("axis", `M${x} ${bottom}v5${leader}`, "pen", major ? 1.1 : 0.6);
        ink.text("axis", label, center, base, size, { italic: !major });
      }
    }
  }

  // A pair of matching rules. A crowded caption takes a second line below
  // the foot, never another position on the rule.
  function drawChronicleRuler(ink, columns, axis, bottom) {
    const { xLeft, xRight, y, ticks } = axis;
    for (const line of [y, bottom]) {
      ink.line("axis", `M${PAGE.left} ${line}H${xRight}`, "pen", 1.35);
      ink.line("axis", `M${xLeft} ${line === y ? line - 3 : line + 3}H${xRight}`, "pen", 0.4);
    }
    columnHeadings(ink, columns, axis);
    const ends = [];
    for (const tick of ticks) {
      const { x, major, label } = tick, size = major ? 12 : 11, w = typeW(label, size, { italic: !major });
      const cx = clamp(x, PAGE.left + w / 2, PAGE.right - w / 2);
      let row = 0;
      while (ends[row] + 8 > cx - w / 2) row++;
      ends[row] = cx + w / 2;
      const base = bottom + 24 + row * 18;
      if (base > 890) throw Error(`timeline: no room on the ruler for "${label}"`);
      ink.line("axis", `M${x} ${y - 10}V${y}M${x} ${bottom}V${bottom + 9}`, "pen", major ? 1.35 : 0.7);
      ink.text("axis", label, cx, base, size, { italic: !major });
    }
  }

  // A named turn has its own place in the band. Alternate sides of the rule
  // and keep neighbours in order, even when one must be led out sideways.
  function chronicleNames(ink, track, col, events) {
    const named = events.filter((e) => e._labelMinZoom === 1);
    for (const side of [-1, 1]) {
      const row = named.filter((e, i) => (i % 2 ? 1 : -1) === side);
      // When several turns come at the very end of an era, set their
      // names to the left in successive lines. The pointers stay vertical,
      // and the furthest name has the outside pointer.
      const pitch = 20;
      if (row.length > 1 && row.every((ev, i) => {
        const [x, y] = ev.at;
        const room = side < 0 ? y - track.yTop - 26 : track.yBottom - y;
        return x > (col.x0 + col.x1) / 2 && x - col.x0 > typeW(ev.shortName || ev.name, 16) + 8 &&
          32 + i * pitch <= room;
      })) {
        row.forEach((ev, i) => {
          const [x, y] = ev.at, cy = y + side * (23 + i * pitch);
          const text = ev.shortName || ev.name, size = ev.major ? 16 : 13;
          const w = typeW(text, size), of = ["event", ev];
          ev._labelBox = wordsBox(x - 4 - w, cy - size / 2, w, size);
          ev._stem = [[x, y + side * 7], [x, cy]];
          ink.line("events", polyPath(ev._stem, false), "pen", 0.45, { op: 0.85, maxZoom: 2.8, of });
          ink.text("events", text, x - 4, cy + size * 0.3, size, { anchor: "end", of, maxZoom: 2.8 });
        });
        continue;
      }
      const step = (col.x1 - col.x0) / row.length;
      row.forEach((ev, i) => {
        const [x, y] = ev.at, room = side < 0 ? y - track.yTop : track.yBottom - y;
        const width = Math.min(198, step - 9);
        const words = ev.shortName || ev.name;
        for (let size = ev.major ? 16 : 13; size >= 11; size--) {
          const lines = fitWords(words, width, size, {}, 5);
          if (!lines || lines.length * (size + 1) + 23 > room) continue;
          const w = widest(lines, size), h = lines.length * (size + 1);
          const cx = clamp(x, col.x0 + step * i + 4 + w / 2, col.x0 + step * (i + 1) - 4 - w / 2);
          const top = side < 0 ? y - 19 - h : y + 19;
          const end = [round(clamp(x, cx - w / 2 + 2, cx + w / 2 - 2)), y + side * 16];
          const of = ["event", ev];
          ev._labelBox = wordsBox(cx - w / 2, top, w, h);
          ev._stem = [[x, y + side * 7], end];
          ink.line("events", polyPath(ev._stem, false), "pen", 0.45, { op: 0.85, maxZoom: 2.8, of });
          lines.forEach((line, k) => ink.text("events", line, cx, top + size + k * (size + 1), size, { of, maxZoom: 2.8 }));
          return;
        }
        throw Error(`timeline: "${words}" needs a shorter name or more space in "${track.label}"`);
      });
    }
  }

  // Push overlapping names apart in their original order, using only the free
  // paper between the two ends. The tick they refer to never moves.
  function registerPositions(row, left, right, shift = Infinity) {
    let cursor = left;
    for (const item of row) {
      item.center = Math.max(item.position, cursor + item.width / 2);
      cursor = item.center + item.width / 2;
    }
    cursor = right;
    for (let i = row.length - 1; i >= 0; i--) {
      const item = row[i];
      item.center = Math.min(item.center, cursor - item.width / 2, item.position + shift);
      if (item.center < item.position - shift) return false;
      cursor = item.center - item.width / 2;
    }
    return cursor >= left;
  }

  // A cluster of adjacent pointers shares its sideways displacement. Pool
  // overlapping captions around their mean while preserving reading order.
  function balanceCaptions(words, left, right) {
    const blocks = [];
    let used = 0;
    for (const word of words) {
      word.offset = used + word.width / 2;
      used += word.width;
      let block = { words: [word], start: word.position - word.offset };
      while (blocks.length && blocks.at(-1).start > block.start) {
        const prior = blocks.pop(), words = [...prior.words, ...block.words];
        const start = (prior.start * prior.words.length + block.start * block.words.length) / words.length;
        block = { words, start };
      }
      blocks.push(block);
    }
    if (used > right - left) return false;
    for (const block of blocks) for (const word of block.words)
      word.center = clamp(block.start, left, right - used) + word.offset;
    return true;
  }

  // The same chapter can supply many precise page locators. Print its
  // heading once and keep the exact citation on the scene itself.
  const chapterRef = e => e?.chapter || e?.locator;

  // Give each new chapter a short subject. A meeting cited in two chapters
  // can remain in the current one here and keep both citations under glass.
  function chapterRegister(ink, track, col, events, names, mixed, pairs = []) {
    const headings = events.filter((e, i) => chapterRef(e) && chapterRef(e) !== chapterRef(events[i - 1]) &&
      (!names[chapterRef(e)] || names[chapterRef(e)] !== names[chapterRef(events[i - 1])]));
    if (!headings.length) return;
    const depth = { minZoom: 1.6, maxZoom: 2.8 };
    const y = track.yTop, tight = track.yBottom - y <= 110;
    const below = tight && events.length === 1 && events[0]._labelBox;
    // Keep the register inside its part. Wrap long subjects before letting
    // a leader run along the heavy rule, and aim at the nearest letter.
    for (const size of mixed ? [8.6, 8, 7.4, 7] : [8.6, 8, 7.4]) for (const limit of [Infinity, 3.5 * size, 0]) {
      // In a dense register keep the chapter numbers even when the
      // subjects will not fit. Never abbreviate the scene citations.
      const compact = limit === 0;
      if (compact && (!headings.every(e => e.chapter) || size !== 7)) continue;
      let drop = 8;
      const pitch = size + 1;
      const words = headings.map((e) => {
        const label = chapterRef(e);
        const subject = !compact && !tight && names[label];
        const refs = compact ? [label.replace(/^Ch\. /, "")] : setLines(label, Math.max(limit, typeW(label.split(" (")[0], size, { italic: true })), size, { italic: true });
        const lines = subject ? setLines(subject, limit, size) : [];
        const width = Math.max(widest(refs, size, { italic: true }), widest(lines, size));
        return { refs, lines, width: width + 3, position: e.at[0] };
      });
      const position = mixed ? balanceCaptions : registerPositions;
      if (!position(words, col.x0 + 0.5, col.x1 - 0.5)) continue;
      if (below) {
        ink.text("tracks", chapterRef(headings[0]), words[0].center, track.yBottom - 8, size, { ...depth, italic: true });
        return;
      }
      for (const item of words) {
        const half = Math.max(0, typeW(item.refs[0], size, { italic: true }) / 2 - 2);
        item.end = clamp(item.position, item.center - half, item.center + half);
        if (mixed) drop = Math.max(drop, Math.ceil(Math.abs(item.end - item.position) + 0.1));
      }
      if (words.some(item => {
        const { center, position, width, refs, lines } = item;
        const bottom = y + drop + (refs.length + lines.length) * pitch + 2;
        if (pairs.some(({ x, second }) => second._trackObj === track && (position - x) * (item.end - x) < 0)) return true;
        return Math.abs(item.end - position) > drop || events.some(({ _labelBox: b }) =>
          b && b[1] < bottom && b[0] < center + width / 2 && b[2] > center - width / 2);
      })) continue;
      for (const { position, center, end, refs, lines } of words) {
        ink.line("tracks", `M${position} ${y}L${round(end)} ${round(y + drop)}`, "pen", 0.45, depth);
        [...refs, ...lines].forEach((line, i) => ink.text("tracks", line, center, y + drop + (i + 1) * pitch, size,
          { ...depth, italic: i < refs.length }));
      }
      return;
    }
  }

  // In a place or a life the narrators can alternate with every stroke.
  // Open each chapter once in this part of the band. Set its name by the
  // stroke, turning the type where the intervals are too short to read across.
  function projectedNames(ink, track, col, events, names, sides) {
    if (!events.length) return;
    const middle = round((track.yTop + track.yBottom) / 2);
    const half = (track.yBottom - track.yTop) / 2;
    const inset = sides.size ? 23 : 15;
    const room = half - inset - 2;
    const seen = new Set();
    const chapters = events.filter(e => {
      const first = chapterRef(e) && !seen.has(chapterRef(e));
      seen.add(chapterRef(e));
      return first || e.shortName;
    });
    for (const chapter of [false, true]) {
      const list = chapter ? chapters : events.filter(e => e.shortName);
      const depth = chapter ? { minZoom: 1.6, maxZoom: 2.8 } : { maxZoom: 1.6 };
      const sizes = chapter ? [9, 8.5, 8, 7.5] : [13, 12, 11];
      for (const side of [-1, 1]) {
        const row = list.filter((e, i) => (sides.get(e._sourceTrack) || (i % 2 ? 1 : -1)) === side);
        if (!row.length) continue;
        // Try the full subjects before the chapter numbers alone. The
        // numerical references keep the edition's printed variants.
        const fit = (size, vertical, subjects, limit) => {
          const pitch = size * 1.15, width = vertical ? room : limit;
          const run = row.map(e => {
            const locator = chapter ? chapterRef(e) : null;
            const heading = names[locator];
            const subject = subjects || !locator
              ? e.shortName || (events.some(other => other.shortName === heading) ? null : heading) : null;
            const lines = vertical
              ? setLines([locator, subject].filter(Boolean).join(" · "), width, size).map(text => ({ text }))
              : [
                ...(locator ? setLines(locator, width, size, { italic: true }).map(text => ({ text, italic: true })) : []),
                ...(subject ? setLines(subject, width, size).map(text => ({ text })) : []),
              ];
            const w = Math.max(...lines.map(l => typeW(l.text, size, l))), h = pitch * lines.length;
            return { e, lines, w, h, position: e.at[0], width: vertical ? h + 2 : w + 5 };
          });
          if (run.some(item => item.w > width || (!vertical && item.h > room))) return;
          if (!registerPositions(run, col.x0 + 1, col.x1 - 1, vertical ? 8 : Infinity)) return;
          for (const item of run) {
            const { center, position, w } = item;
            item.end = vertical ? center : clamp(position, center - w / 2 + 2, center + w / 2 - 2);
            if (Math.abs(item.end - position) > 8) return;
          }
          return { run, pitch, size, vertical };
        };
        let plan;
        for (const subjects of chapter ? [true, false] : [true]) {
          for (const size of sizes) {
            if (room >= 60 && (chapter || sides.size)) plan = fit(size, true, subjects);
            if (plan) break;
            for (const limit of [180, 92, 62, 42]) {
              plan = fit(size, false, subjects, limit);
              if (plan) break;
            }
            if (plan) break;
          }
          if (plan) break;
        }
        if (!plan) continue;
        const { run, pitch, size, vertical } = plan;
        for (const { e, lines, w, h, position, center, end } of run) {
          const y = middle + side * inset, of = ["event", e];
          const top = side < 0 ? y - h : y;
          const stem = [[position, e.at[1] + side * 7], [end, y - side * 2]];
          ink.line("events", polyPath(stem, false), "pen", 0.45, { ...depth, of });
          lines.forEach(({ text, italic }, i) => {
            const offset = (i + 0.5) * pitch + size * 0.3;
            if (vertical) ink.text("events", text, center - h / 2 + offset, y, size,
              { ...depth, of, italic, angle: -90, anchor: side < 0 ? "start" : "end" });
            else ink.text("events", text, center, top + offset, size, { ...depth, of, italic });
          });
          const box = vertical ? wordsBox(center - h / 2, side < 0 ? y - w : y, h, w) : wordsBox(center - w / 2, top, w, h);
          if (chapter) e._chapterBox = box;
          else { e._labelBox = box; e._stem = stem; }
        }
      }
    }
  }

  // A shared vertical must read as the same instant through both bands.
  // Reserve its type first and fit each intervening run independently.
  function scenePositions(row, left, right, shared) {
    let start = 0;
    for (let i = 0; i < row.length; i++) {
      const item = row[i];
      if (!shared.has(item.e)) continue;
      item.center = item.position;
      if (!registerPositions(row.slice(start, i), left, item.center - item.width / 2)) return false;
      left = item.center + item.width / 2;
      start = i + 1;
    }
    return registerPositions(row.slice(start), left, right);
  }

  // Set each title above its own stroke and the chapter, places and company
  // below. A long company can take a second line independently of the title.
  function sceneRegister(ink, track, col, events, shared, ticks, facing = 0) {
    if (!events.length) return;
    const y = (track.yBottom + track.yTop) / 2;
    const insetY = facing ? 22 : 14, room = y - track.yTop - insetY - 2;
    const inset = events.some((e) => shared.has(e)) ? 0.6 : 2;
    const previous = ticks.findLast((t) => t.major && t.x < events[0].at[0]);
    for (const fields of [["locator", "sceneLabel"], ["sceneLabel"], ["locator"], []]) {
      for (const size of [6, 5.6, 5.2, 4.9, 4.6, 4.4, 4.2, 4, 3.9, 3.8, 3.6, 3.5, 3.4, 3.2, 3, 2.9]) {
        const pitch = size * 1.1;
        const row = events.map((e) => {
          const title = setLines(e.name, room, size);
          const note = fields.map((k) => e[k]).filter(Boolean).join(" · ");
          const detail = note ? setLines(note, room, size, { italic: true }) : [];
          const lines = facing ? title.length + detail.length : Math.max(title.length, detail.length);
          return { e, title, detail, position: e.at[0], width: lines * pitch + 0.35 };
        });
        if (row.some(({ title, detail }) => widest(title, size) > room || widest(detail, size, { italic: true }) > room)) continue;
        if (facing) {
          if (!registerPositions(row, col.x0 + 1, col.x1 - 1, 5.5)) continue;
        } else if (!scenePositions(row, col.x0 + inset, col.x1 - inset, shared)) continue;
        // Keep the first title clear of the preceding date line if possible.
        if (size > 3.5 && previous && row[0].center - row[0].width / 2 <= previous.x + 1) continue;
        // Prefer short leaders to a fan that crosses several other strokes.
        if (size > 3.5 && row.some((item) => Math.abs(item.center - item.position) > 15)) continue;
        for (const { e, center, title, detail, position, width } of row) {
          const of = ["event", e];
          for (const [lines, italic] of [[title, false], [detail, true]]) {
            const side = facing || (italic ? 1 : -1);
            if ((!facing || !italic) && lines.length && Math.abs(position - center) > 1)
              ink.line("events", polyPath([[position, e.at[1] + side * 7], [center, y + side * (insetY - 2)]], false), "pen", 0.35, { minZoom: 2.8, of });
            const shift = facing ? (italic ? title.length : -detail.length) / 2 : 0;
            lines.forEach((s, i) => ink.text("events", s, center + size * 0.3 + (shift + i - (lines.length - 1) / 2) * pitch, y + side * insetY,
              size, { angle: -90, anchor: side > 0 ? "end" : "start", of, minZoom: 2.8, italic }));
          }
          const h = widest(title, size), foot = widest(detail, size, { italic: true });
          const extent = Math.max(h, foot);
          e._sceneBox = facing
            ? wordsBox(center - width / 2, facing < 0 ? y - insetY - extent : y + insetY, width, extent)
            : wordsBox(center - width / 2, y - 14 - h, width, h + 28 + foot);
        }
        return;
      }
    }
  }

  // A close run reads as a staircase on either side of the hairline.
  // If the words run right, start at the rightmost stroke, then step up
  // only where earlier words would touch. The mirror order gives the
  // staircase with its words to the left. No stem passes through a name.
  function staircase(events, col, size, fields, reverse) {
    const rows = [[], []], load = [0, 0], gap = Math.max(1, size * 0.23), pitch = size * 1.15;
    const setting = (e, space) => {
      const words = fields(e).filter(([s]) => s).map(([text, italic]) => ({ text, italic, width: typeW(text, size, { italic }) }));
      const span = words.reduce((w, f) => w + f.width, 0) + size * (words.length - 1);
      if (span <= space) return { width: span, lines: [words] };
      const parts = words.flatMap(({ text, italic }) => setLines(text, space, size, { italic }).map(text => ({ text, italic, width: typeW(text, size, { italic }) })));
      return { lines: parts.map(item => [item]), width: Math.max(...parts.map(l => l.width)) };
    };
    if (events.length === 1) {
      const e = events[0], room = col.x1 - col.x0 - 3;
      const side = Math.sign(e._offset) || -1;
      const { lines, width } = setting(e, room);
      if (width > room) return;
      const start = clamp(e.at[0], col.x0 + 1.5 + width / 2, col.x1 - 1.5 - width / 2);
      const inner = 9 + Math.abs(e._offset), outer = inner + pitch * lines.length;
      return { extent: outer + 3, size, pitch, entries: [{ e, side, dir: 0, start, lines, left: start - width / 2, right: start + width / 2, inner, outer }] };
    }
    const choices = events.map(e => {
      const opts = [];
      for (const side of [-1, 1]) {
        if (e._offset && Math.sign(e._offset) !== side) continue;
        const dir = reverse ? side : -side, x = e.at[0], start = x + dir * gap;
        const space = (dir > 0 ? col.x1 - start : start - col.x0) - gap;
        const { lines, width } = setting(e, space);
        if (width > space) continue;
        const left = dir < 0 ? start - width : start;
        opts.push({ e, side, dir, start, lines, left, right: left + width, height: lines.length * pitch });
      }
      return opts;
    });
    if (choices.some(opts => !opts.length)) return;
    // Place the names which can go only one way first.
    const preference = opts => Math.abs(opts[0].height - opts.at(-1).height);
    choices.sort((a, b) => a.length - b.length || preference(b) - preference(a));
    for (const opts of choices) {
      const cost = l => load[+(l.side > 0)] + l.height * 5;
      const item = opts.length === 1 || cost(opts[0]) <= cost(opts[1]) ? opts[0] : opts[1];
      const row = +(item.side > 0);
      rows[row].push(item);
      load[row] += item.height + gap;
    }
    let extent = 0;
    for (const row of rows) {
      row.sort((a, b) => a.dir * (b.e.at[0] - a.e.at[0]));
      const set = [];
      for (const item of row) {
        let inner = 9 + Math.abs(item.e._offset);
        for (const other of set) {
          if (item.left < other.right + gap && item.right > other.left - gap)
            inner = Math.max(inner, other.outer + size * 0.12);
        }
        item.inner = inner;
        item.outer = inner + item.height;
        extent = Math.max(extent, item.outer + 3);
        set.push(item);
      }
    }
    return { extent, size, pitch, entries: rows.flat() };
  }

  // Use the actual type in each part to measure a lane. One crowded
  // half-day can need as many steps as a month with the same company.
  function clockNames(row, col, names, remap, depth, size) {
    const seen = new Set(), first = new Set();
    for (const e of row) if (chapterRef(e) && !seen.has(chapterRef(e))) {
      seen.add(chapterRef(e));
      first.add(e);
    }
    const events = row.filter(e => depth > 1 || e.shortName || (depth && first.has(e)));
    if (!events.length) return { extent: 0, entries: [] };
    const fields = e => {
      if (depth === 0) return [[e.shortName, false]];
      if (depth === 1) return [[chapterRef(e), true], [e.shortName || names[chapterRef(e)], false]];
      return [[e.name, false], [depth === 3 && [e.locator, e.sceneLabel].filter(Boolean).join(" · "), true]];
    };
    const plans = [false, true].map(reverse => staircase(events, col, size, fields, reverse)).filter(Boolean);
    // The chapter openings drop from the top edge of a story lane.
    const cost = p => !remap && !depth ? Math.max(p.extent, ...p.entries.filter(l => l.side < 0).map(l => l.outer + 42)) : p.extent;
    return plans.sort((a, b) => cost(a) - cost(b))[0];
  }

  function clockLane(row, columns, names, remap) {
    const cells = columns.map(col => ({ col, row: row.filter(e => col.items.includes(e)) })).filter(c => c.row.length);
    const depths = remap ? [0, 1, 2, 3] : [0, 2, 3];
    const plans = [];
    for (const { col, row } of cells) for (const depth of depths) {
      const sizes = [[15, 14, 13, 12, 11], [9, 8, 7], [5.6, 5, 4.5, 4], [3.4, 3, 2.7, 2.4, 2.3]][depth];
      const options = sizes.map(size => clockNames(row, col, names, remap, depth, size)).filter(Boolean);
      if (!options.length) throw Error(`timeline: no room for level type at ${CLOCK_DEPTHS[depth][0]} in ${col.era.label}, ${row[0].track}`);
      plans.push({ col, depth, options });
    }
    const extent = Math.max(19, ...plans.map(p => Math.min(...p.options.map(o => o.extent))));
    return { extent, plans };
  }

  function printClockNames(ink, track, plans, remap) {
    const y = round((track.yTop + track.yBottom) / 2), half = (track.yBottom - track.yTop) / 2;
    for (const { depth, options } of plans) {
      const inset = !remap && depth >= 2 && track._idx < 2 ? 7 : 0;
      const fits = p => p.extent + inset <= half + 0.1;
      const room = p => remap || depth || p.entries.length === 1 || p.entries.every(l => l.side > 0 || l.outer + 42 <= half);
      const { entries, size, pitch } = options.find(p => fits(p) && room(p)) || options.find(fits) || options.at(-1);
      const [minZoom, maxZoom] = CLOCK_DEPTHS[depth];
      for (const { e, side, dir, start, left, right, inner, outer, lines } of entries) {
        const shift = side === (track._idx === 0 ? 1 : -1) ? inset : 0;
        const top = y + (side > 0 ? inner + shift : -outer - shift);
        const box = wordsBox(left, top, right - left, outer - inner);
        const stem = [[e.at[0], e.at[1] + side * (shift ? 15 : 6)], [e.at[0], y + side * (inner + shift + (dir ? pitch / 2 : -2))]];
        const style = { minZoom, maxZoom: !depth && !remap ? 2.8 : maxZoom, of: ["event", e] };
        const pen = Math.min(e._tick.width, depth < 2 ? 0.45 : 0.3);
        ink.line("events", polyPath(stem, false), "pen", pen, { ...style, op: 0.8 });
        lines.forEach((line, i) => {
          const width = line.reduce((s, w) => s + w.width, 0) + size * (line.length - 1);
          let x = dir > 0 ? start : dir < 0 ? start - width : start - width / 2;
          for (const word of line) {
            ink.text("events", word.text, x, top + pitch * (i + 0.5) + size * 0.3, size, { ...style, anchor: "start", italic: word.italic });
            x += word.width + size;
          }
        });
        e[["_labelBox", "_chapterBox", "_sceneBox", "_detailBox"][depth]] = box;
        if (!depth) e._stem = stem;
      }
    }
  }

  // In the reading view the rows already follow each other by one line of
  // type. Give each line the clearer side of the course, stepping past
  // neighbouring strokes before printing the first word.
  function readingRegister(ink, events, axis, names) {
    for (const [level, [minZoom, maxZoom]] of CLOCK_DEPTHS.entries()) {
      const size = [12, 7.2, 4, 3.3][level], boxes = [];
      for (const [i, e] of events.entries()) {
        const title = level >= 2 ? e.name : e.shortName ||
          (level && chapterRef(e) !== chapterRef(events[i - 1]) ? names[chapterRef(e)] : null);
        if (!title) continue;
        const detail = level === 3 && [e.locator, e.sceneLabel].filter(Boolean).join(" · ");
        const w = typeW(title, size), width = w + (detail ? size + typeW(detail, size, { italic: true }) : 0);
        const [x, y] = e.at;
        const options = [-1, 1].map(dir => {
          let gap = level < 2 ? 16 : 10;
          for (const other of events) {
            if (Math.abs(other.at[1] - y) > size * 0.55 + (other.major ? 8 : 5)) continue;
            const dx = (other.at[0] - x) * dir;
            if (dx >= gap - 2 && dx < gap + width + 2) gap = dx + 4;
          }
          const near = boxes.filter(b => round(y - size * 0.55) < b[3]);
          for (const b of near) {
            const lo = dir > 0 ? b[0] - x : x - b[2], hi = dir > 0 ? b[2] - x : x - b[0];
            if (lo < gap + width + 3 && hi > gap - 3) gap = hi + 4;
          }
          const left = dir > 0 ? x + gap : x - gap - width;
          if (left < axis.xLeft + 2 || left + width > axis.xRight - 2) return;
          const box = wordsBox(left, y - size * 0.55, width, size * 1.1);
          return { gap, left, box, dir };
        }).filter(Boolean).sort((a, b) => a.gap - b.gap);
        if (!options.length) continue;
        const { dir, left, box, gap } = options[0], style = { minZoom, maxZoom, of: ["event", e] };
        const leader = accountPath([[x + dir * 3, y], [x + dir * (gap - 2), y]], boxes);
        boxes.push(box);
        if (leader) ink.line("events", leader, "pen", 0.4, style);
        ink.text("events", title, left, y + size * 0.3, size, { ...style, anchor: "start" });
        if (detail) ink.text("events", detail, left + w + size, y + size * 0.3, size, { ...style, anchor: "start", italic: true });
        e[["_labelBox", "_chapterBox", "_sceneBox", "_detailBox"][level]] = box;
      }
    }
  }

  // A separate rule for each sequence of observations. Mark only the
  // reported instants. A continuous tide curve would invent a forecast.
  function observationRules(ink, overlays, events, axis) {
    for (const [i, overlay] of overlays.filter(o => o.event_ids).entries()) {
      const entries = events.filter(e => overlay.event_ids.includes(e.id)).sort((a, b) => a.t - b.t);
      if (!entries.length) continue;
      const size = 11.5, base = 861 + i * 22, pen = i % 2 ? "#843925" : "#235b6b";
      const words = entries.map(e => {
        const text = overlay.labels[e.id];
        return { text, position: e.at[0], width: typeW(text, size, { italic: true }) + 7 };
      });
      if (!balanceCaptions(words, axis.xLeft, axis.xRight)) throw Error("timeline: no space for " + overlay.label);
      ink.text("frame", overlay.label, axis.xLeft - 12, base, 13, { overlay, ink: pen, anchor: "end" });
      for (const e of entries) {
        const [x, y] = e.at;
        // Cap the tick without overwriting its estimate or interpolation.
        const cap = y + (i % 2 ? 1 : -1) * tickHalf(e);
        ink.line("events", `M${x} ${round(cap)}m-2 0h4`, pen, 1.25, { overlay });
      }
      for (const { text, position, center, width } of words) {
        const end = clamp(position, center - width / 2 + 6, center + width / 2 - 6);
        const d = `M${position} ${base - 17}v4L${round(end)} ${base - 10}`;
        ink.line("frame", d, pen, 1, { overlay });
        ink.text("frame", text, center, base, size, { overlay, italic: true, ink: pen });
      }
    }
  }

  // A pair of witnesses may describe a single instant. Their strokes touch
  // the same vertical. If the last band holds only a later writing frame,
  // the spare paper before it can carry the two accounts in parallel.
  function parallelAccounts(rows, names) {
    if (!names.meeting) return [];
    return rows[0].filter((e) => names[e.id]).map((first) => {
      const second = rows[1]?.find((other) => other.t === first.t);
      return second && { first, second, title: names[first.id], get x() { return first.at[0]; } };
    }).filter(Boolean);
  }

  function compareAccounts(ink, rows, tracks, columns, names, pairs, register, mixed) {
    for (const { x, first, second, title } of pairs) {
      const letter = title.split(" · ")[0];
      ink.text("tracks", letter, x - 4, tracks[0].yBottom - 7, 14,
        { anchor: "end", italic: true, ink: "#904927", maxZoom: 2.8 });
      for (const y of mixed ? [first.at[1] + 13, second.at[1] - 10] : [first.at[1] + 12, second.at[1] - 8.5])
        ink.text("tracks", letter, x, y, 5.2, { italic: true, ink: "#904927", minZoom: 2.8 });
    }
    const frame = tracks.at(-1);
    if (!register) return;
    const middle = (frame.yTop + frame.yBottom) / 2;
    const last = columns.at(-2), left = mixed ? Math.min(last.x0, last.x1 - 215) : last.x0;
    const center = (left + last.x1) / 2;
    const step = (left - PAGE.left) / (pairs.length + 1);
    const panel = (index, label, upper, lower) => {
      const x = PAGE.left + step * index, cx = x + step / 2;
      ink.text("tracks", label.toUpperCase(), cx, middle - 15, 14, { tracking: 1, ink: index ? "#904927" : "pen" });
      ink.line("tracks", `M${round(x + 15)} ${middle - 9}H${round(x + step - 15)}`, "pen", 0.45);
      for (const [i, s] of [upper, lower].entries()) {
        const size = typeW(s, 14) > step - 12 ? 12 : 14;
        ink.text("tracks", s, cx, middle + 7 + 17 * i, size, { italic: index === 0 });
      }
    };
    const label = (e) => [e.locator, e.shortName || e.name].filter(Boolean).join(" · ");
    panel(0, names.meeting, names.upper, names.lower);
    pairs.forEach(({ first, second, title }, i) => panel(i + 1, title, label(first), label(second)));
    ink.text("tracks", frame.label.toUpperCase(), center, middle - 3, 13, { tracking: 0.5 });
    ink.text("tracks", rows.at(-1)[0].date, center, middle + 15, 13, { italic: true });
    ink.line("tracks", `M${last.x1} ${middle}H${frame.xRight}`, "pen", 0.45);
  }

  // A diagonal across a new set of lanes needs the same breaks for words
  // as the vertical rules. Cut the stroke, leaving the paper untouched.
  function accountPath(points, boxes, ticks = []) {
    const oblique = boxes.concat(ticks);
    let path = "", drawing = false;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const at = t => a.map((v, k) => v + t * (b[k] - v));
      const cuts = [];
      for (const box of a[1] === b[1] ? boxes : oblique) {
        let lo = 0, hi = 1;
        for (const k of [0, 1]) {
          const d = b[k] - a[k], min = box[k] - 2 - a[k], max = box[k + 2] + 2 - a[k];
          if (d === 0) {
            if (min > 0 || max < 0) hi = 0;
          } else {
            lo = Math.max(lo, (d > 0 ? min : max) / d);
            hi = Math.min(hi, (d > 0 ? max : min) / d);
          }
          if (lo >= hi) break;
        }
        if (lo < hi) cuts.push([lo, hi]);
      }
      let start = 0;
      const drawTo = t => {
        if (!drawing) path += "M" + at(start).map(round).join(" ");
        path += "L" + at(t).map(round).join(" ");
        drawing = t === 1;
      };
      for (const [lo, hi] of cuts.sort((c, d) => c[0] - d[0])) {
        if (start < lo) drawTo(lo);
        drawing = false;
        start = Math.max(start, hi);
      }
      if (start < 1) drawTo(1);
    }
    return path;
  }

  // A layer follows the original track even after the reader changes the
  // ordinate. Its sample in the key and its stroke use the same dash.
  function accountTraces(ink, overlays, events, type, mixed, ticks) {
    let left = 600;
    for (const [i, overlay] of overlays.entries()) {
      const selected = events.filter((e) => overlay.track_ids?.includes(e._sourceTrack)).sort((a, b) => a.t - b.t);
      if (!selected.length) continue;
      const pen = i % 2 ? "#954029" : "#24586e", dash = overlay.dash || (i % 2 ? [5, 2.5] : undefined);
      const stroke = (layer, d, depth) => ink.line(layer, d, pen, type || mixed ? 1.45 : 2.2, { dash, overlay, ...depth });
      const points = selected.map(e => e.at);
      if (points.length > 1 && type) {
        for (const [minZoom, maxZoom] of mixed ? CLOCK_DEPTHS : [[1, 1.6], [1.6, 2.8], [2.8]]) {
          const boxes = type.filter(({ it }) => !(minZoom < it.minZoom || minZoom >= it.maxZoom)).map(t => t.box);
          const d = accountPath(points, boxes, ticks);
          if (d) stroke("tracks", d, { minZoom, maxZoom });
        }
      } else if (points.length > 1) stroke("tracks", polyPath(points, false));
      // On a mixed clock the tick itself carries the quality of the time.
      if (!mixed) for (const { at: [x, y] } of selected) ink.line("events", `M${x} ${y - 6}v12`, pen, 1.8, { overlay });
      stroke("frame", `M${left} 916h32`);
      ink.text("frame", overlay.label, left + 40, 920, 13, { overlay, anchor: "start", ink: pen });
      left += typeW(overlay.label, 13) + 74;
    }
  }

  function prepareChronicle(geo, view) {
    const ink = engraver(), { axis, columns, scale } = chronicleRuler(geo);
    const { xLeft, xRight } = axis, top = axis.y, bottom = axis.runs ? 806 : 818;
    const projection = view?.norm.projection || "story";
    const reading = projection === "reading-2d" || projection === "reading";
    const remap = ["theaters", "characters", "volumes"].includes(projection);
    const source = geo.events.map((e, i) => ({ ...e, _sourceTrack: e.track, _origIdx: e._origIdx ?? i }));
    const mapped = remap ? reaxisEngraved({ ...geo, events: source }, projection) : null;
    const events = mapped?.events || source;
    const tracks = (mapped?.tracks || geo.tracks || []).map((t) => ({ ...t }));
    if (!tracks.length) tracks.push({ id: "__all__", label: "" });
    const eventById = new Map(events.map((e) => [e.id, e]));
    const rowOf = (ev) => tracks.find((t) => t.id === ev.track) || tracks[0];
    const trackOrder = (e) => geo.tracks?.findIndex(t => t.id === e._sourceTrack) ?? 0;
    const rows = tracks.map((track) => events.filter((e) => rowOf(e) === track)
      .sort((a, b) => a.t - b.t || trackOrder(a) - trackOrder(b)));
    const names = geo.keyLabels || {};
    for (const e of events) {
      const col = columnOf(columns, e);
      if (!Number.isFinite(e.t)) throw Error(`timeline: "${e.name}" needs a clock position`);
      e.at = [scale.project(e.t, col.run), 0];
      col.items.push(e);
    }
    if (axis.runs && !reading) for (const row of rows) {
      for (let i = 0; i < row.length; i++) {
        const x = row[i].at[0];
        row[i]._offset = x === row[i - 1]?.at[0] ? 8 : x === row[i + 1]?.at[0] ? -8 : 0;
      }
    }
    const lanes = axis.runs && !reading ? rows.map(row => clockLane(row, columns, names, remap)) : null;
    const weights = rows.map((r, i) => lanes ? Math.max(1, Math.sqrt(r.length)) : tracks[i].weight || Math.max(3, Math.sqrt(r.length)));
    const sum = weights.reduce((s, n) => s + n, 0);
    const heights = lanes?.map(({ extent }, i) => Math.max(2 * extent, tracks[i].kind === "thread" ? 84 : 0));
    const extra = bottom - top - (heights?.reduce((s, n) => s + n, 0) || 0);
    if (extra < 0) throw Error(`timeline: ${-extra} more units needed for ${projection} (${heights.join(" / ")})`);
    const pairs = reading || remap ? [] : parallelAccounts(rows, names);
    const shared = new Set(pairs.flatMap(({ first, second }) => [first, second]));
    const register = pairs.length && tracks.at(-1).kind === "thread" && rows.at(-1).length === 1 &&
      rows.at(-1)[0].era === columns.at(-1).id && columns.length > 1;
    const order = events.map((e) => e.readingOrder ?? e._origIdx);
    const first = Math.min(...order), last = Math.max(...order);
    let cursor = top;
    tracks.forEach((tr, i) => {
      const yTop = cursor;
      cursor = round(cursor + (heights?.[i] || 0) + extra * weights[i] / sum);
      Object.assign(tr, { _idx: i, xLeft, xRight, yTop, yBottom: cursor });
      if (reading) return;
      const line = round((tr.yTop + tr.yBottom) / 2);
      if (!axis.runs && i % 2) ink.fill("tracks", `M${xLeft} ${yTop}H${xRight}V${cursor}H${xLeft}Z`, "trim", { op: 0.06 });
      if (i) ink.line("tracks", `M${PAGE.left} ${yTop}H${xRight}`, "pen", 0.65);
      if (register && tr === tracks.at(-1)) return;
      ink.line("tracks", `M${xLeft} ${line}H${xRight}`, "pen", 0.45);
      const words = setLines(tr.label.toUpperCase(), xLeft - PAGE.left - 14, 14, { tracking: 0.8 });
      words.forEach((s, k) => ink.text("tracks", s, xLeft - 12, line + 5 + (k - (words.length - 1) / 2) * 16, 14, { anchor: "end", tracking: 0.8 }));
      if (tr.sublabel) {
        const below = line + words.length * 8 + 12;
        const small = setLines(tr.sublabel, xLeft - PAGE.left - 14, 12, { italic: true });
        if (below + small.length * 13 < tr.yBottom)
          small.forEach((s, k) => ink.text("tracks", s, xLeft - 12, below + k * 13, 12, { anchor: "end", italic: true }));
      }
    });
    for (const e of events) {
      const tr = rowOf(e);
      const y = reading ? top + 12 + (bottom - top - 24) * ((e.readingOrder ?? e._origIdx) - first) / (last - first || 1)
        : (tr.yTop + tr.yBottom) / 2;
      e.at[1] = round(y);
      e._trackObj = tr;
      // The ruler strikes every scene at rest. Only its lettering waits
      // for enlargement. Both reader and export must see the same stroke.
      e._labelMinZoom = e.minZoom ?? 1;
      e._lodDetail = e._labelMinZoom > 1;
      e.minZoom = e._effMinZoom = 1;
      e._r = 4;
    }
    if (axis.runs) drawClockRuns(ink, columns, axis, scale, bottom, register ? tracks.at(-1).yTop : bottom);
    else drawChronicleRuler(ink, columns, axis, bottom);
    if (reading) {
      const byReading = [...events].sort((a, b) => a.at[1] - b.at[1]);
      const words = byReading.filter((e, i) => chapterRef(e) && chapterRef(e) !== chapterRef(byReading[i - 1]))
        .map((e) => ({ text: chapterRef(e), position: e.at[1], width: 12 }));
      if (registerPositions(words, top + 2, bottom - 2)) {
        for (const { text, position, center } of words) {
          ink.text("tracks", text, xLeft - 11, center + 3, 11, { anchor: "end", italic: true });
          ink.line("tracks", `M${xLeft} ${position}L${xLeft - 7} ${round(center)}`, "pen", 0.5);
        }
      }
      const course = byReading.map((e) => e.at);
      if (axis.runs) readingRegister(ink, byReading, axis, names);
      else ink.line("tracks", polyPath(course, false), "trim", 0.9);
      // Keep the two sides of each turn clear of the line, including the
      // journey back to the opening after the writing frame.
      if (!axis.runs) for (const [minZoom, maxZoom, size] of [[1, 1.6, 12], [1.6, 2.8, 8.6], [2.8, undefined, 5.1]]) {
        const used = [top, top];
        for (const e of byReading) {
          const text = minZoom === 2.8 ? e.name : e.shortName;
          if (!text) continue;
          const [x, y] = e.at, w = typeW(text, size), right = x < (xLeft + xRight) / 2;
          for (const side of right ? [1, 0] : [0, 1]) {
            const left = side ? x + 21 : x - 21 - w;
            if (y < used[side] + size * 1.2 || left < xLeft + 2 || left + w > xRight - 2) continue;
            const box = wordsBox(left - 2, y - size * 0.6, w + 4, size * 1.2);
            if (lineHitsBox(course, box)) continue;
            if (byReading.some((other) => Math.abs(other.at[1] - y) <= size * 0.6 + (other.major ? 7 : 4) && other.at[0] >= left - 3 && other.at[0] <= left + w + 3)) continue;
            if (minZoom === 2.8) e._sceneBox = box;
            else if (minZoom === 1.6) e._chapterBox = box;
            else e._labelBox = box;
            const of = ["event", e], dx = side ? 1 : -1;
            ink.line("events", `M${x + dx * 4} ${y}h${dx * 14}`, "pen", 0.45, { minZoom, maxZoom, of });
            ink.text("events", text, left, y + size * 0.3, size, { minZoom, maxZoom, anchor: "start", of });
            used[side] = y;
            break;
          }
        }
      }
    } else {
      rows.forEach((row, i) => {
        const tr = tracks[i];
        // A change of ordinate may bring two accounts of the same instant
        // onto one track. Leave a separate target for each, on one vertical.
        for (let j = 0; j < row.length;) {
          let end = j + 1;
          while (end < row.length && row[end].at[0] === row[j].at[0]) end++;
          for (let k = j; k < end; k++) row[k].at[1] += (k - (end - 1 + j) / 2) * 16;
          j = end;
        }
        if (lanes) {
          for (const e of row) e._tick = clockStroke(e, row);
          printClockNames(ink, tr, lanes[i].plans, remap);
          if (!remap) for (const col of columns) chapterRegister(ink, tr, col, row.filter(e => col.items.includes(e)), names, true, pairs);
          return;
        }
        for (const col of columns) {
          const inCell = row.filter((e) => col.items.includes(e));
          const middle = round((tr.yBottom + tr.yTop) / 2);
          const sides = new Map(inCell.filter(e => e.at[1] !== middle)
            .map(e => [e._sourceTrack, Math.sign(e.at[1] - middle)]));
          if (remap) projectedNames(ink, tr, col, inCell, names, sides);
          else {
            chronicleNames(ink, tr, col, inCell);
            chapterRegister(ink, tr, col, inCell, names);
          }
          // On a common lane give each witness one side of the line. The
          // names, places and hit targets stay on that side at close range.
          if (sides.size === 2 && inCell.every(e => sides.has(e._sourceTrack))) {
            for (const side of [-1, 1])
              sceneRegister(ink, tr, col, inCell.filter(e => sides.get(e._sourceTrack) === side), shared, axis.ticks, side);
          } else sceneRegister(ink, tr, col, inCell, shared, axis.ticks);
        }
      });
    }
    if (pairs.length) compareAccounts(ink, rows, tracks, columns, names, pairs, register, axis.runs);
    const ticks = axis.runs ? events.map(e => {
      const [x, y] = e.at;
      return [x, y - tickHalf(e), x, y + tickHalf(e)];
    }) : [];
    const type = chronicleGrid(ink, columns, axis, bottom, pairs, register ? tracks.at(-1).yTop : bottom, ticks);
    if (reading && axis.runs) {
      const points = [...events].sort((a, b) => a.at[1] - b.at[1]).map(e => e.at);
      for (const [minZoom, maxZoom] of CLOCK_DEPTHS) {
        const boxes = type.filter(({it}) => !(minZoom < it.minZoom || minZoom >= it.maxZoom)).map(t => t.box);
        ink.line("tracks", accountPath(points, boxes, ticks), "trim", 0.9, { minZoom, maxZoom });
      }
    }
    for (const e of events) {
      const [x, y] = e.at;
      const { half, width } = e._tick || clockStroke(e, axis.runs ? events : []);
      // Three dashes with a solid centre where the account crosses the tick.
      const timing = e.timeBasis === "estimated" ? { dash: [e.major ? 3.5 : 1.5, 1.75] }
        : e.timeBasis === "interpolated" ? { op: 0.52 } : {};
      ink.line("events", `M${x} ${axis.runs ? round(y - half) : y - half}v${2 * half}`, "pen", width, { of: ["event", e], ...timing });
    }
    const kinds = [...new Set(events.map((e) => "event:" + (e.kind || "milestone")))];
    const key = [{ id: "ruler", kinds: ["ruler"], label: axis.measures }, { id: "event", kinds, label: names.event || "Event" }];
    ink.text("axis", axis.measures, 36, 921, 16, { anchor: "start" });
    ink.line("frame", "M360 912v8", "pen", 0.7);
    ink.text("frame", key[1].label, 370, 920, 13, { anchor: "start" });
    ink.line("frame", "M455 909v14", "pen", 1.4);
    ink.text("frame", names.major || "Turning point", 465, 920, 13, { anchor: "start" });
    const rule = reading ? names.readingRule : projection === "characters" ? names.characterRule : remap ? names.theaterRule : pairs.length ? names.ruler : undefined;
    if (rule) ink.text("frame", rule, 1365, 920, 14, { anchor: "end", italic: true });
    if (reading) ink.text("axis", names.reading || "Reading order", xLeft - 10, 124, 14, { anchor: "end", italic: true });
    if (axis.runs) {
      observationRules(ink, geo.overlays || [], events, axis);
      if (names.daylight) ink.text("frame", names.daylight, 1365, 934, 12, { anchor: "end", italic: true });
      if (names.interpolated) ink.text("frame", names.interpolated, 360, 934, 12, { anchor: "start", italic: true });
    }
    accountTraces(ink, geo.overlays || [], events, reading || remap ? type : null, axis.runs, ticks);
    // A causal connection is read by selecting its scene. Drawing every
    // connection through the bands would obscure the alignment of accounts.
    const links = (geo.links || []).map((l, i) => {
      const fromEv = eventById.get(l.from), toEv = eventById.get(l.to);
      return { ...l, _idx: l._idx ?? i, fromEv, toEv, _hidden: true, ...computeInlineLinkGeom(fromEv, toEv, l) };
    });
    return engravedGeom(geo, view, {
      ink, columns, tracks, events, eventById, links, scale, axis, plotBottom: bottom,
      key, clusters: [], breaks: scale.breaks, spans: [], crossings: 0,
    });
  }

  // The fields the reader, the hit test and the review expect of any timeline.
  function engravedGeom(geo, view, p) {
    const adjById = new Map(p.events.map((e) => [e.id, { links: [], out: [], in: [] }]));
    for (const l of p.links) {
      adjById.get(l.from).links.push(l);
      adjById.get(l.from).out.push(l);
      if (l.to !== l.from) adjById.get(l.to).links.push(l);
      adjById.get(l.to).in.push(l);
    }
    const eras = p.eras || p.columns.map((c) => ({ ...c.era, _idx: c.i, xLeft: c.x0, xRight: c.x1, yTop: head0(c), yBottom: p.plotBottom, _hdr: { lines: c.head || [], fontSize: c.headSize || MAJOR_TYPE, tracking: c.headTracking || 0 } }));
    function head0(c) { return c.headBox?.[1] ?? PAGE.rule; }
    const scale = p.course ? null : p.scale || createScale({ unit: geo.scale?.unit, xLeft: p.columns[0].x0, xRight: p.columns.at(-1).x1, breakGap: 1,
      segments: p.columns.map((c) => ({ id: c.id, t0: c.t0, t1: c.t1, weight: c.x1 - c.x0, mode: c.mode, logKnee: c.logKnee })) });
    if (scale && !p.scale) p.columns.forEach((c, i) => Object.assign(scale.segments[i], { p0: c.x0 + 8, p1: c.x1 - 8 }));
    const trackById = new Map(p.tracks.map((t) => [t.id, t]));
    for (const e of p.events) if (e._trackObj) e._trackObj = trackById.get(e._trackObj.id) || e._trackObj;
    const engravedSignByEvent = new Map();
    for (const it of p.ink.items) {
      if (it.layer === "events" && it.text === undefined && it.of?.[0] === "event" && it.of[1]) {
        let list = engravedSignByEvent.get(it.of[1]);
        if (!list) engravedSignByEvent.set(it.of[1], (list = []));
        list.push(it);
      }
    }
    const geom = {
      archetype: geo.archetype || "chronicle", isV2: true, railLeft: PAGE.left, railRight: PAGE.left, plotLeft: p.axis.xLeft, plotRight: p.axis.xRight,
      cartouche: null, calendar: geo.calendar || "", axis: p.axis, secondaryAxes: [], scaleBreaks: p.breaks, eras, tracks: p.tracks, trackById,
      spans: p.spans, events: p.events, eventById: p.eventById, links: p.links, ribbons: p.ribbons || [], sessions: p.sessions || [], synchronies: [], correspondences: [],
      channels: null, clockMeta: null, warpMeta: null, storyCurve: [], annotations: [], diagramStops: new Set(p.events.map((e) => e.name)), adjById,
      roadGeoms: [], laneGeoms: [], lineGeoms: [], peaks: [], trees: [],
      ...(p.scale ? { ruled: true } : {}),
      clusters: p.clusters, crossings: p.crossings, key: p.key, engraving: p.ink.items, scale, trackBreaks: [],
      lodEvents: p.lodEvents || [], lodLinks: p.lodLinks || [], restingEventCount: p.restingEventCount ?? p.events.length,
      readingSegments: p.readingSegments || [],
      _engravedSignByEvent: engravedSignByEvent,
    };
    // On a painted course nothing is measured from left to right, and no rail stands at the side.
    if (p.course) Object.assign(geom, { course: p.course, isV2: false, railLeft: 0, railRight: 0, plotLeft: 0, plotRight: 1400 });
    return attachProjectorsAndStops(geom, geo, view?.norm || null, { scale, isDynamic: Boolean(view), dynKey: view?.dynKey || "", isRefitted: Boolean(view?.refit), actorLabels: view?.filter?.actorLabels });
  }

  // ── A painted course: the author sets every mark, every name and the way between them ──
  // The painting holds the line and the marks. Here are its words, its links and the order
  // in which the events lie along the line.
  const isPlaced = (geo) => (geo?.events || []).some((e) => e.label);
  // Names are set in the slanted face, a little smaller than their nominal size, as on a cutaway.
  const nameType = (size) => ({ size: size * 0.94, italic: true, tracking: size * 0.94 * 0.04 });
  const NAME = { small: 13.5, large: 16.4, lead: 1.12 };

  function courseOf(pts) {
    const run = [0];
    for (let i = 1; i < pts.length; i++) run.push(run[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const long = run.at(-1) || 1, at = (s) => interpPolyline(pts, run, s / long);
    // The piece of the line between two ways, as a path.
    return { pts, run, long, at, piece: (s0, s1) => polyPath([at(s0), ...pts.filter((_, i) => run[i] > s0 && run[i] < s1), at(s1)], false) };
  }
  // How far along the course the nearest point to p lies.
  function alongCourse({ pts, run }, p) {
    let best = { d: Infinity, s: 0 };
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], dx = b[0] - a[0], dy = b[1] - a[1], u = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      const d = Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dy * u);
      if (d < best.d) best = { d, s: run[i - 1] + (run[i] - run[i - 1]) * u };
    }
    return best.s;
  }

  // The way of a link: through the points its author gives, or a bow that keeps inside the frame
  // and goes round the names as well as it can.
  function wayOfLink(link, names) {
    const a = link.fromEv.at, b = link.toEv.at;
    let way;
    if (link.via) {
      const p = [a, ...link.via, b], near = (i) => p[clamp(i, 0, p.length - 1)];
      way = p.slice(1).flatMap((q, i) => sampleCubic(p[i], [p[i][0] + (q[0] - near(i - 1)[0]) / 6, p[i][1] + (q[1] - near(i - 1)[1]) / 6], [q[0] - (near(i + 2)[0] - p[i][0]) / 6, q[1] - (near(i + 2)[1] - p[i][1]) / 6], q, 8).slice(i ? 1 : 0));
    } else {
      // It bows upwards, or, when it runs up and down, towards the middle of the plate.
      const dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy) || 1, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const side = Math.abs(dx) > Math.abs(dy) ? -Math.sign(dx) : Math.sign((mid[0] - 700) * dy) || 1, lie = clamp(long * 0.4, 36, 220);
      const bowed = (bow) => sampleQuad(a, [clamp(mid[0] - (dy / long) * bow, 24, 1376), clamp(mid[1] + (dx / long) * bow, 24, 936)], b, 40);
      const struck = (pts) => pts.filter(([x, y]) => names.some((n) => x > n[0] - 3 && x < n[2] + 3 && y > n[1] - 3 && y < n[3] + 3)).length;
      way = link.curve !== undefined ? bowed(link.curve)
        : [1, 0.6, 1.5, 0.25, -0.25, -0.6, -1, 2, -1.5, -2].map((k) => bowed(side * lie * k)).map((pts) => ({ pts, n: struck(pts) })).reduce((best, w) => (w.n < best.n ? w : best)).pts;
    }
    // It starts and ends at the rims of the two marks.
    const { run, long } = courseOf(way), rim = Math.min(12, long / 4), at = (s) => interpPolyline(way, run, s / long);
    const pts = [at(rim), ...way.filter((_, i) => run[i] > rim + 1 && run[i] < long - rim - 1), at(long - rim)], tip = pts.at(-1), from = pts.at(-2);
    return { d: polyPath(pts, false), pts, end: tip, angle: Math.atan2(tip[1] - from[1], tip[0] - from[0]), mid: at(long / 2), _tip: 0 };
  }

  function preparePlaced(geo, view) {
    const ink = engraver(), columns = engravedColumns(geo);
    const events = (geo.events || []).map((e, i) => ({ ...e, _origIdx: e._origIdx ?? i })), eventById = new Map(events.map((e) => [e.id, e]));
    const course = courseOf(geo.path || [...events].sort((a, b) => (a.t ?? 0) - (b.t ?? 0)).map((e) => e.at));
    const tracks = (geo.tracks || []).map((t, i) => ({ ...t, _idx: i, _cells: [] })), trackById = new Map(tracks.map((t) => [t.id, t]));
    for (const ev of events) {
      if (ev.t !== undefined) ev._col = columnOf(columns, ev);
      const { at: [x, y], lines } = ev.label, size = ev.label.size ?? (ev.major ? NAME.large : NAME.small), type = nameType(size), lead = size * NAME.lead;
      lines.forEach((line, i) => ink.text("events", line, x, y + i * lead, size, { kind: "plain", of: ["event", ev] }));
      const w = widest(lines, type.size, type);
      ev._lineBoxes = lines.map((line, i) => { const wide = typeW(line, type.size, type); return wordsBox(x - wide / 2, y + i * lead - type.size * 0.76, wide, type.size); });
      Object.assign(ev, { _lines: lines, _lx: x, _ly: y, _align: "center", _fontSize: type.size, _lineH: lead, _dateSize: REST_TYPE, _stem: null, _effMinZoom: 1, _r: ev.major ? 9 : 6, _way: alongCourse(course, ev.at),
        _trackObj: trackById.get(ev.track), _labelBox: wordsBox(x - w / 2, y - type.size * 0.76, w, (lines.length - 1) * lead + type.size) });
    }
    const eras = columns.map((c) => {
      const { era } = c, own = events.filter((e) => e._col === c), boxes = own.flatMap((e) => [e._labelBox, [...e.at, ...e.at]]);
      if (era.at) ink.text("eras", era.label, ...era.at, era.size ?? NAME.small, { kind: "tier", angle: era.angle, of: ["era", era] });
      const [xLeft, yTop, xRight, yBottom] = boxes.length ? [0, 1, 2, 3].map((k) => Math[k < 2 ? "min" : "max"](...boxes.map((b) => b[k]))) : [0, 0, 0, 0];
      return { ...era, _idx: c.i, xLeft, xRight, yTop, yBottom };
    });
    const links = (geo.links || []).map((l, i) => ({ ...l, _idx: l._idx ?? i, fromEv: eventById.get(l.from), toEv: eventById.get(l.to) })).filter((l) => l.fromEv && l.toEv && l.from !== l.to);
    for (const l of links) {
      const look = LINK_LOOK[l.kind] || LINK_LOOK.causal, of = ["link", l], { angle = 0 } = l;
      Object.assign(l, wayOfLink(l, events.flatMap((e) => e._lineBoxes)), { _width: look.width * 1.9 });
      if (!l.major) { l._hidden = true; continue; }
      if (!l.painted) {
        ink.line("links", l.d, "paper", l._width + 2.2, { op: 0.7, of });
        ink.line("links", l.d, look.ink, l._width, { dash: look.dash, of });
        ink.fill("links", arrowHead(l.end, l.angle, 8), look.ink, { of });
      }
      const words = l.shortLabel || l.label;
      if (!words) continue;
      const size = l.size ?? 13, type = nameType(size), at = l.at || [l.mid[0], l.mid[1] - 5], turn = (Math.abs(angle) * Math.PI) / 180;
      const w = typeW(words, type.size, type), wide = w * Math.cos(turn) + type.size * Math.sin(turn), high = w * Math.sin(turn) + type.size * Math.cos(turn);
      ink.text("links", words, ...at, size, { kind: "plain", angle, of });
      l.mid = at.map(round);
      l._labelBox = wordsBox(at[0] - wide / 2, at[1] - high / 2 - type.size * 0.26, wide, high);
    }
    return engravedGeom(geo, view, {
      ink, columns, eras, course, tracks, spans: [], events, eventById, links, clusters: [], key: [], breaks: [], crossings: 0,
      axis: { y: 948, xLeft: 0, xRight: 1400, label: "", ticks: [] }, plotTop: 0, plotBottom: 960,
    });
  }

  // ── Convergence: many threads that meet, volume after volume ──
  // Each era is one volume. A thread is a line that runs across the plate; at a
  // session its members draw together into one knot, then part again round the
  // name of what happened there. A thread that is elsewhere passes outside.
  const KNOT_PITCH = 3.4; // clear paper between two threads tied in one knot
  const SWING = 24; // the run in which a thread moves from one height to another

  function prepareConvergence(geo, view) {
    const ink = engraver();
    const columns = engravedColumns(geo);
    if (geo.spans?.length) throw Error("timeline: the braid form does not draw spans to standard 3; give each session a start and an end instead");
    const regions = (geo.regions?.length ? geo.regions : geo.tracks || []).map((r, i) => ({ ...r, _idx: i }));
    const regionOf = (id) => regions.find((r) => r.id === id);
    // A plate in one ink has no colours, so there each region has its own dash.
    const grain = (region) => [null, [11, 2.5], [4.5, 2], [1.6, 1.8], [11, 2, 2, 2], [6, 2, 2, 2]][(region?._idx ?? 0) % 6];
    const place = (t) => {
      const c = columns.find((k) => t <= k.t1 + 1e-9) || columns.at(-1);
      return c.i + clamp((t - c.t0) / (c.t1 - c.t0 || 1), 0, 1);
    };
    const threads = (geo.ribbons || []).map((r, i) => ({
      ...r, _idx: i, _region: regionOf(r.region), tone: r.color || regionOf(r.region)?.tint || "trim", w: round(1.9 * Math.sqrt(r.weight ?? 1)), pad: 0,
      from: r.tStart === undefined ? -1 : place(r.tStart), to: r.tEnd === undefined ? columns.length + 1 : place(r.tEnd),
      names: fitWords(r.label, 96, REST_TYPE + 1, { bold: true }, 2) || setLines(r.label, 110, REST_TYPE + 1, { bold: true }),
    }));
    const threadById = new Map(threads.map((r) => [r.id, r]));
    const events = (geo.events || []).map((e, i) => ({ ...e, _origIdx: e._origIdx ?? i }));
    for (const e of events) {
      if (e.t === undefined) throw Error(`timeline: "${e.name}" (${e.id}) needs a time t to be drawn to standard 3`);
      e._col = columnOf(columns, e);
      e._col.items.push(e);
    }
    const eventById = new Map(events.map((e) => [e.id, e]));

    // A session of two or more threads is a knot. Any other event is a numbered
    // mark on its own thread, or on the ruler when it belongs to none.
    const knots = [], notes = [], tied = new Set();
    for (const s of geo.sessions || []) {
      const ev = eventById.get(s.eventId), members = [...new Set(s.members)].map((id) => threadById.get(id));
      if (members.some((m) => !m)) throw Error(`timeline: session "${s.id}" names a thread that is not in ribbons`);
      if (members.length < 2) { if (ev && members[0]) ev._thread = members[0]; continue; }
      const t = ev?.t ?? ((s.t0 ?? s.t1) + (s.t1 ?? s.t0)) / 2;
      const knot = { ...s, id: s.id, name: s.name || ev?.name || s.id, t, ev, segment: ev?.segment || s.segment, members, date: ev?.date, major: !ev || ev.major !== false };
      knot.col = columnOf(columns, knot);
      knot.at = knot.col.i + (t - knot.col.t0) / (knot.col.t1 - knot.col.t0 || 1);
      knot.long = clamp((Math.min(s.t1 ?? t, knot.col.t1) - Math.max(s.t0 ?? t, knot.col.t0)) / (knot.col.t1 - knot.col.t0 || 1), 0, 0.5);
      for (const m of members) if (knot.at < m.from - knot.long - 0.002 || knot.at > m.to + knot.long + 0.002)
        throw Error(`timeline: "${m.label}" is tied into "${knot.name}" at t=${t}, but its thread runs only from ${m.tStart ?? "the start"} to ${m.tEnd ?? "the end"}`);
      if (ev) tied.add(ev.id);
      knots.push(knot);
    }
    knots.sort((a, b) => a.at - b.at);
    for (const e of events) {
      if (tied.has(e.id)) continue;
      const thread = e._thread || threadById.get((e.actors || []).find((a) => threadById.has(a))) || threadById.get(e.track);
      const at = e._col.i + (e.t - e._col.t0) / (e._col.t1 - e._col.t0 || 1);
      notes.push({ ev: e, thread: thread && at >= thread.from - 0.002 && at <= thread.to + 0.002 ? thread : undefined });
    }

    // ── Across: a column as wide as its knots and their words ask for ──
    const nameW = (r) => widest(r.names, REST_TYPE + 1, { bold: true });
    const leftNames = threads.filter((r) => r.from <= 0.001), rightNames = threads.filter((r) => r.to >= columns.length - 0.001);
    const leftW = Math.max(0, ...leftNames.map(nameW)) + 14, rightW = Math.max(0, ...rightNames.map(nameW)) + 14;
    const gutters = columns.map((c) => (c.gapAfter ? 16 : 0));
    const room = PAGE.right - PAGE.left - leftW - rightW - gutters.reduce((a, b) => a + b, 0);
    for (const k of knots) {
      let w = widest(k.name.split(/\s+/), MAJOR_TYPE + 0.5, { bold: true }), lines;
      while (!(lines = fitWords(k.name, w, MAJOR_TYPE + 0.5, { bold: true })) && w < 150) w += 3;
      const dates = k.date ? fitWords(k.date, Math.max(w, 60), REST_TYPE, { italic: true }) || setLines(k.date, Math.max(w, 60), REST_TYPE, { italic: true }) : [];
      k.lines = lines || [k.name];
      k.dates = dates;
      k.w = Math.max(widest(k.lines, MAJOR_TYPE + 0.5, { bold: true }), widest(dates, REST_TYPE, { italic: true }));
      k.h = k.lines.length * 15 + dates.length * 12.5;
    }
    const halfOf = (k, W) => Math.max(4.5, (k.long * W) / 2);
    const inCol = (c) => knots.filter((k) => k.col === c);
    const leastOf = (c) => {
      let W = 84;
      for (let n = 0; n < 6; n++) W = Math.max(84, inCol(c).reduce((s, k) => s + halfOf(k, W) * 2 + SWING + (k.n ? 0 : k.w + SWING), 0));
      return W;
    };
    let sum;
    for (;;) {
      columns.forEach((c) => (c.least = leastOf(c)));
      sum = columns.reduce((s, c) => s + c.least, 0);
      if (sum <= room) break;
      // Too many names for the plate: a lesser knot keeps its place and gives
      // its name to the index.
      const lesser = knots.filter((k) => !k.n && inCol(k.col).length > 1).sort((a, b) => Number(a.major) - Number(b.major) || b.col.least - a.col.least || b.w - a.w)[0];
      if (!lesser) throw Error(`timeline: ${knots.length} knots need ${Math.round(sum)} units across and have ${Math.round(room)}. Shorten their names, or choose fewer.`);
      lesser.n = 1;
    }
    let x = PAGE.left + leftW;
    for (const c of columns) {
      const W = c.least + ((room - sum) * (c.least + 40)) / (sum + 40 * columns.length);
      c.x0 = round(x);
      c.x1 = round(x + W);
      x += W + gutters[c.i];
      layKnots(c);
    }

    // Choose on which side of each knot its words stand, so that every knot is
    // as near its own date as the words allow. Words never leave their column.
    function layKnots(c) {
      const list = inCol(c), W = c.x1 - c.x0;
      let best = null;
      for (let mask = 0; mask < 2 ** Math.min(list.length, 6); mask++) {
        const parts = list.map((k, i) => {
          const right = k.n ? null : !(mask >> i & 1), half = halfOf(k, W), words = k.n ? 0 : k.w + SWING;
          return { k, right, half, before: half + (right === false ? words : 0), after: half + (right ? words : 0) };
        });
        const need = parts.map((p, i) => (i ? parts[i - 1].after + SWING : SWING / 2) + p.before);
        const at = parts.map((p) => columnX(c, p.k.t));
        const lo = [], hi = [];
        parts.forEach((p, i) => (lo[i] = (i ? lo[i - 1] : c.x0) + need[i]));
        for (let i = parts.length - 1; i >= 0; i--) hi[i] = i === parts.length - 1 ? c.x1 - parts[i].after - SWING / 2 : hi[i + 1] - need[i + 1];
        if (parts.some((p, i) => lo[i] > hi[i] + 1)) continue;
        const xs = [];
        parts.forEach((p, i) => (xs[i] = clamp(at[i], Math.max(lo[i], i ? xs[i - 1] + need[i] : lo[i]), Math.max(lo[i], hi[i]))));
        const cost = xs.reduce((s, v, i) => s + (v - at[i]) ** 2, 0);
        if (!best || cost < best.cost) best = { cost, parts, xs };
      }
      best?.parts.forEach((p, i) => {
        p.k.x = round(best.xs[i]);
        p.k.half = p.half;
        p.k.right = p.right;
        p.k.words = p.k.n ? null : p.right ? [p.k.x + p.half + SWING, p.k.x + p.half + SWING + p.k.w] : [p.k.x - p.half - SWING - p.k.w, p.k.x - p.half - SWING];
      });
    }

    const plateX = (at) => {
      const c = columns[clamp(Math.floor(at), 0, columns.length - 1)];
      return at < 0 ? columns[0].x0 : at > columns.length ? columns.at(-1).x1 : columnX(c, c.t0 + (at - c.i) * (c.t1 - c.t0));
    };
    for (const r of threads) {
      const mine = knots.filter((k) => k.members.includes(r));
      r.x0 = r.from <= 0.001 ? columns[0].x0 : Math.min(plateX(r.from), ...mine.map((k) => k.x - k.half - SWING));
      r.x1 = r.to >= columns.length - 0.001 ? columns.at(-1).x1 : Math.max(plateX(r.to), ...mine.map((k) => k.x + k.half + (r.endKind ? 5 : SWING)));
    }

    // ── The stations: places where the order and the spacing are settled ──
    const stations = [];
    const first = { kind: "end", x0: columns[0].x0, x1: columns[0].x0 }, last = { kind: "end", x0: columns.at(-1).x1, x1: columns.at(-1).x1 };
    stations.push(first);
    for (const k of knots) {
      const knot = { kind: "knot", knot: k, x0: k.x - k.half, x1: k.x + k.half }, words = k.words && { kind: "words", knot: k, x0: k.words[0], x1: k.words[1] };
      const parts = !words ? [knot] : k.right ? [knot, words] : [words, knot];
      const back = stations.at(-1);
      if (parts[0].x0 - back.x1 > SWING * 2.2) stations.push({ kind: "free", x0: round((back.x1 + parts[0].x0) / 2) - 4, x1: round((back.x1 + parts[0].x0) / 2) + 4 });
      stations.push(...parts);
    }
    stations.push(last);
    // A thread is given its place one station before it is first seen, and
    // keeps it one station after, so that it comes and goes without a jolt.
    stations.forEach((s, i) => {
      const lo = stations[i + 1]?.x0 ?? s.x1, hi = stations[i - 1]?.x1 ?? s.x0;
      s.i = i;
      s.live = threads.filter((r) => r.x0 < lo + 0.5 && r.x1 > hi - 0.5);
    });

    // ── The order of the threads: as few crossings as can be found ──
    const groups = stations.filter((s) => s.kind === "knot").map((s) => ({ knot: s.knot, live: threads.filter((r) => stations.some((o) => o.knot === s.knot && o.live.includes(r))) }));
    if (!groups.length) groups.push({ knot: null, live: [...threads] });
    const regionRank = (r) => (r._region?._idx ?? 99) * 100 + r._idx;
    for (const g of groups) g.order = blocksOf(g, new Map(threads.map((r) => [r, regionRank(r)])));

    // Threads sorted by a wished-for rank, with the knot's members kept together.
    function blocksOf(g, rank) {
      const inside = g.live.filter((r) => g.knot?.members.includes(r)), outside = g.live.filter((r) => !inside.includes(r));
      const by = (a, b) => rank.get(a) - rank.get(b) || a._idx - b._idx;
      inside.sort(by);
      const mean = inside.reduce((s, r) => s + rank.get(r), 0) / (inside.length || 1);
      const above = outside.filter((r) => rank.get(r) < mean).sort(by);
      return [...above, ...inside, ...outside.filter((r) => !above.includes(r)).sort(by)];
    }
    const crossings = (a, b) => {
      let n = 0;
      const seat = [];
      b.forEach((r, i) => (seat[r._idx] = i));
      const both = a.map((r) => seat[r._idx]).filter((i) => i !== undefined);
      for (let i = 0; i < both.length; i++) for (let j = i + 1; j < both.length; j++) if (both[i] > both[j]) n++;
      return n;
    };
    const costAt = (i, order) => (i ? crossings(groups[i - 1].order, order) : 0) + (i < groups.length - 1 ? crossings(order, groups[i + 1].order) : 0);
    const total = () => groups.slice(1).reduce((s, g, i) => s + crossings(groups[i].order, g.order), 0);
    let bestOrder = groups.map((g) => g.order), bestCost = total();
    for (let sweep = 0; sweep < 8; sweep++) {
      const down = sweep % 2 === 0, seq = down ? groups : [...groups].reverse();
      seq.forEach((g) => {
        const i = groups.indexOf(g), near = [groups[i + (down ? -1 : 1)], sweep > 3 ? groups[i + (down ? 1 : -1)] : null].filter(Boolean);
        const rank = new Map(g.live.map((r) => {
          const seen = near.map((o) => o.order.indexOf(r) / Math.max(1, o.order.length - 1)).filter((v) => v >= 0);
          return [r, seen.length ? seen.reduce((a, b) => a + b, 0) / seen.length : g.order.indexOf(r) / Math.max(1, g.order.length - 1)];
        }));
        g.order = blocksOf(g, rank);
      });
      polish();
      const cost = total();
      if (cost < bestCost) [bestCost, bestOrder] = [cost, groups.map((g) => g.order)];
    }
    groups.forEach((g, i) => (g.order = bestOrder[i]));

    // Try each neighbouring exchange, and each move of a passing thread to the
    // other side of the knot; keep whatever crosses less.
    function polish() {
      for (let again = true, n = 0; again && n < 30; n++) {
        again = false;
        groups.forEach((g, i) => {
          const tied = (r) => g.knot?.members.includes(r);
          for (let k = 0; k < g.order.length; k++) {
            const tries = [];
            if (k + 1 < g.order.length && tied(g.order[k]) === tied(g.order[k + 1])) tries.push([k, k + 1]);
            if (!tied(g.order[k])) for (let to = 0; to < g.order.length; to++) tries.push([k, to]);
            for (const [a, b] of tries) {
              const next = [...g.order];
              next.splice(b, 0, ...next.splice(a, 1));
              const seats = next.map((r, q) => (tied(r) ? q : -1)).filter((q) => q >= 0);
              if (seats.length && seats.at(-1) - seats[0] !== seats.length - 1) continue;
              if (costAt(i, next) < costAt(i, g.order)) { g.order = next; again = true; break; }
            }
          }
        });
      }
    }
    stations.forEach((s, i) => {
      const near = s.knot || stations.slice(i).find((o) => o.knot)?.knot || stations.slice(0, i).reverse().find((o) => o.knot)?.knot;
      const g = groups.find((o) => o.knot === near) || groups[0];
      s.order = g.order.filter((r) => s.live.includes(r));
      // A thread alive here and gone by the next knot takes its last known place.
      for (const r of s.live) if (!s.order.includes(r)) {
        const other = [...groups].reverse().find((o) => o.order.includes(r)) || g, before = other.order.slice(0, other.order.indexOf(r));
        s.order.splice(Math.max(0, ...s.order.map((o, q) => (before.includes(o) ? q + 1 : 0))), 0, r);
      }
      s.members = s.knot ? s.order.filter((r) => s.knot.members.includes(r)) : [];
      s.split = s.kind === "words" ? s.order.indexOf(s.members[Math.floor(s.members.length / 2)]) : -1;
    });

    // ── The foot and the head, which settle the height of the plot ──
    for (const c of columns) c.numeral = c.era.shortLabel && c.era.shortLabel.length <= 5 ? c.era.shortLabel : "";
    const head = { top: PAGE.rule + 8, h: setEraNames(columns, -6) };
    head.axis = head.top + head.h + 9;
    const numbered = [...notes.map((n) => ({ note: n, at: n.ev._col.i + (n.ev.t - n.ev._col.t0) / (n.ev._col.t1 - n.ev._col.t0 || 1) })), ...knots.filter((k) => k.n).map((k) => ({ knot: k, at: k.at }))].sort((a, b) => a.at - b.at);
    numbered.forEach((it, i) => ((it.note || it.knot).n = i + 1));
    const index = numbered.length ? layIndex(numbered.map(({ note, knot }) => (note ? { n: note.n, events: [note.ev], of: ["event", note.ev] } : { n: knot.n, events: [{ name: knot.name, date: knot.date }], of: ["session", knot] }))) : [];
    const foot = footOf(keyOf(), index);
    const top = head.axis + 16, bottom = PAGE.foot - foot.h - 14;

    function keyOf() {
      const names = geo.keyLabels || {}, out = [];
      const stroke = (tone, w, inkDash) => (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 26)}`, stroke: tone, width: w, inkDash }];
      for (const r of regions) if (threads.some((t) => t._region === r)) out.push({ id: "region:" + r.id, kinds: ["region:" + r.id], label: r.label, wide: 26, draw: stroke(r.tint || "trim", 2.4, grain(r)) });
      if (threads.some((r) => (r.weight ?? 1) > 2)) out.push({ id: "weight", kinds: ["weight"], label: names.weight || "An army or a people", wide: 26, draw: stroke("trim", 4.6) });
      const dots = (x, y) => [-4, 0, 4].map((d) => ({ d: discPath(x, y + d, 1.5), fill: "pen" }));
      if (knots.length) out.push({ id: "knot", kinds: ["knot"], label: names.knot || "Threads meet", wide: 10, draw: (x, y) => [{ d: capsule(x + 5, y, 4.5, 8), fill: "paper", stroke: "pen", width: 1.1 }, ...dots(x + 5, y)] });
      if (knots.some((k) => k.half > 6)) out.push({ id: "duration", kinds: ["duration"], label: names.span || "As long as it lasts", wide: 26, draw: (x, y) => [{ d: capsule(x + 13, y, 13, 6), fill: "paper", stroke: "pen", width: 1.1 }] });
      if (numbered.length) out.push({ id: "cluster", kinds: ["cluster"], label: "Named above", wide: 14, draw: (x, y) => [{ d: discPath(x + 7, y, 7), fill: "paper", stroke: "pen", width: 0.9 }, { text: "1", x: round(x + 7), y: y + 3.7, size: REST_TYPE, ink: "accent" }] });
      if (notes.some((n) => n.ev.tAlt !== undefined)) out.push({ id: "event:contested", kinds: ["event:contested"], label: "Another date given", wide: 14, draw: (x, y) => [{ d: discPath(x + 7, y, 7), fill: "paper", stroke: "pen", width: 0.9, dash: [2, 1.6] }, { text: "1", x: round(x + 7), y: y + 3.7, size: REST_TYPE, ink: "accent" }] });
      if (threads.some((r) => r.to < columns.length - 0.001 && r.endKind)) out.push({ id: "end", kinds: ["end"], label: names.end || "A thread is cut", wide: 24, draw: (x, y) => [{ d: `M${round(x)} ${y}H${round(x + 20)}`, stroke: "trim", width: 2 }, { d: endBar(x + 20, y), stroke: "pen", width: 1.6 }] });
      if (columns.some((c) => c.era.shortLabel && c.era.shortLabel.length <= 5)) out.push({ id: "order", kinds: ["order"], label: names.order || "Order of reading", wide: 16, draw: (x, y) => [{ text: columns.find((c) => c.era.shortLabel).era.shortLabel.slice(0, 2), x: round(x + 8), y: y + 5, size: 14, ink: "accent" }] });
      return out;
    }

    // ── Down: spaces that are at least enough, and lines as level as can be ──
    let curves, inline;
    for (let turn = 0; ; turn++) {
      settle();
      placeWords();
      curves = new Map(threads.map((r) => [r, traceThread(r)]));
      steady();
      const unnamed = placeNames();
      if (!unnamed.length) break;
      if (turn > 9) throw Error(`timeline: there is no clear place for the name "${unnamed[0].label}". Give its thread a shorter name, or draw fewer threads.`);
      unnamed.forEach((r) => (r.pad += 9));
    }

    function gapAt(s, k) {
      const a = s.order[k - 1], b = s.order[k], widths = (a.w + b.w) / 2, both = s.members.includes(a) && s.members.includes(b);
      if (s.kind === "end") return Math.max(widths + 9, ((a.names.length + b.names.length) / 2) * 12.5 + 3);
      if (s.kind === "knot" && both) return widths + KNOT_PITCH;
      if (k === s.split) return s.knot.h + 13 + widths;
      return (both ? 8 : s.members.includes(a) || s.members.includes(b) ? 19 : 11) + widths + (a.pad + b.pad) / 2;
    }
    function settle() {
      const H = bottom - top;
      for (const s of stations) {
        s.gaps = s.order.map((r, k) => (k ? gapAt(s, k) : 0));
        s.cum = [];
        s.gaps.reduce((c, g, k) => (s.cum[k] = c + g), 0);
        s.full = s.cum.at(-1) || 0;
        if (s.full > H) throw Error(`timeline: ${s.order.length} threads need ${Math.round(s.full)} units of height near "${s.knot?.name || "the edge"}" and have ${Math.round(H)}. Draw fewer threads.`);
        s.home = s.order.map((r, k) => top + s.cum[k] + ((H - s.full) * (k + 0.5)) / s.order.length);
        s.y = [];
        s.order.forEach((r, k) => (s.y[r._idx] = s.home[k]));
      }
      for (let n = 0; n < 160; n++) {
        for (const s of n % 2 ? [...stations].reverse() : stations) {
          const wish = s.order.map((r, k) => {
            let sum = 0, w = 0;
            for (const o of [stations[s.i - 1], stations[s.i + 1]]) {
              if (o?.y[r._idx] === undefined) continue;
              const pull = 1 / Math.max(12, o.i < s.i ? s.x0 - o.x1 : o.x0 - s.x1);
              sum += o.y[r._idx] * pull;
              w += pull;
            }
            const homely = s.kind === "end" ? 0.03 : s.members.includes(r) ? 0.001 : 0.007;
            return (sum + s.home[k] * homely) / (w + homely);
          });
          const ys = spaced(wish, s.cum, top, bottom, (k) => k > 0 && s.members.includes(s.order[k]) && s.members.includes(s.order[k - 1]));
          s.order.forEach((r, k) => (s.y[r._idx] = ys[k]));
        }
      }
    }
    // The nearest heights to those wished for that keep every space (pooled
    // means: neighbours that would be too close move as one). Threads that are
    // tied together always move as one, and that is what draws a knot tight.
    function spaced(wish, cum, lo, hi, tied) {
      const pools = [];
      wish.forEach((v, k) => {
        if (tied(k)) {
          pools.at(-1).sum += v - cum[k];
          pools.at(-1).n++;
        } else pools.push({ sum: v - cum[k], n: 1 });
        while (pools.length > 1 && pools.at(-2).sum / pools.at(-2).n > pools.at(-1).sum / pools.at(-1).n) {
          const b = pools.pop();
          pools.at(-1).sum += b.sum;
          pools.at(-1).n += b.n;
        }
      });
      const flat = pools.flatMap((p) => Array(p.n).fill(p.sum / p.n)), most = hi - (cum.at(-1) || 0);
      return flat.map((v, k) => clamp(v, lo, most) + cum[k]);
    }

    // One thread as a smooth line, cut to its own life. It runs level where it
    // is tied or where it must, and flows through its other stations.
    function traceThread(r) {
      const posts = [];
      for (const s of stations) {
        if (s.y[r._idx] === undefined) continue;
        const y = round(s.y[r._idx]);
        if ((s.kind === "knot" && s.members.includes(r)) || s.level?.has(r) || s.kind === "end") posts.push([s.x0, y, 0], ...(s.x1 > s.x0 ? [[s.x1, y, 0]] : []));
        else posts.push([round((s.x0 + s.x1) / 2), y]);
      }
      const rise = posts.slice(1).map((p, i) => (p[1] - posts[i][1]) / (p[0] - posts[i][0] || 1));
      const steps = posts.slice(1).map((p, i) => {
        const q = posts[i], third = (p[0] - q[0]) * (q[2] === 0 && p[2] === 0 ? 0.5 : 0.4);
        const lean = (k) => posts[k][2] ?? (k && k < rise.length && rise[k - 1] * rise[k] > 0 ? (2 * rise[k - 1] * rise[k]) / (rise[k - 1] + rise[k]) : 0);
        return [[q[0], q[1]], [q[0] + third, q[1] + lean(i) * third], [p[0] - third, p[1] - lean(i + 1) * third], [p[0], p[1]]];
      });
      let pen = null;
      const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      const halves = (p, u) => {
        const a = lerp(p[0], p[1], u), b = lerp(p[1], p[2], u), c = lerp(p[2], p[3], u), ab = lerp(a, b, u), bc = lerp(b, c, u), m = lerp(ab, bc, u);
        return [[p[0], a, ab, m], [m, bc, c, p[3]]];
      };
      const cutAt = (p, x) => {
        let lo = 0, hi = 1;
        for (let k = 0; k < 24; k++) { const u = (lo + hi) / 2; if (halves(p, u)[0][3][0] < x) lo = u; else hi = u; }
        return halves(p, (lo + hi) / 2);
      };
      for (let p of steps) {
        const end = p.at(-1)[0];
        if (end <= r.x0 || p[0][0] >= r.x1) continue;
        if (p[0][1] === p[3][1] && p[1][1] === p[0][1] && p[2][1] === p[0][1]) {
          const a = Math.max(p[0][0], r.x0), b = Math.min(end, r.x1);
          pen = (pen || penFrom(a, p[0][1])).to(b, p[3][1]);
        } else {
          if (p[0][0] < r.x0) p = cutAt(p, r.x0)[1];
          if (p[3][0] > r.x1) p = cutAt(p, r.x1)[0];
          pen = (pen || penFrom(...p[0])).curve(p[1], p[2], p[3]);
        }
      }
      return pen ? pen.done() : { d: "", pts: [] };
    }

    // Where a flowing line would touch words, a knot or a neighbour it should
    // only pass, it is made to run level through that station.
    function steady() {
      const loose = (s, r) => !s.level?.has(r) && !(s.kind === "knot" && s.members.includes(r));
      for (let n = 0; n < 6; n++) {
        const moved = new Set();
        for (const s of stations) {
          if (!s.knot) continue;
          const box = s.kind === "knot" ? s.knot.box : s.knot.labelBox;
          for (const r of s.order) if (loose(s, r) && lineHitsBox(curves.get(r).pts, [box[0] - 3, box[1] - r.w / 2 - 3, box[2] + 3, box[3] + r.w / 2 + 3])) {
            (s.level ||= new Set()).add(r);
            moved.add(r);
          }
        }
        for (const s of stations) for (let k = 1; k < s.order.length; k++) {
          const [a, b] = [s.order[k - 1], s.order[k]], [pa, pb] = [curves.get(a).pts, curves.get(b).pts];
          if (!pa.length || !pb.length) continue;
          for (let x = Math.max(s.x0, pa[0][0], pb[0][0]); x <= Math.min(s.x1, pa.at(-1)[0], pb.at(-1)[0]); x += 6) {
            if (yAt(pb, x) - yAt(pa, x) > (a.w + b.w) / 2 + 2.5) continue;
            for (const r of [a, b]) if (loose(s, r)) { (s.level ||= new Set()).add(r); moved.add(r); }
          }
        }
        if (!moved.size) return;
        for (const r of moved) curves.set(r, traceThread(r));
      }
    }

    function placeWords() {
      for (const k of knots) {
        const s = stations.find((o) => o.kind === "knot" && o.knot === k), ys = s.members.map((r) => s.y[r._idx]);
        const ws = s.members.map((r) => r.w / 2);
        k.y0 = Math.min(...ys.map((y, i) => y - ws[i]));
        k.y1 = Math.max(...ys.map((y, i) => y + ws[i]));
        k.y = round((k.y0 + k.y1) / 2);
        k.beads = s.members.map((r) => [k.x, round(s.y[r._idx])]);
        k.box = [round(k.x - k.half - 1), round(k.y0 - 5), round(k.x + k.half + 1), round(k.y1 + 5)];
        const words = stations.find((o) => o.kind === "words" && o.knot === k);
        k.labelBox = null;
        if (!words) continue;
        const above = words.y[words.order[words.split - 1]._idx], under = words.y[words.order[words.split]._idx];
        const cy = (above + under) / 2, cut = s.order.indexOf(words.order[words.split]);
        k.labelY = cy;
        k.labelBox = wordsBox(words.x0, cy - k.h / 2, k.w, k.h);
        // The leader runs between the same two threads that open round the words.
        const ky = (s.y[s.order[cut - 1]._idx] + s.y[s.order[cut]._idx]) / 2;
        const [a, b] = k.right ? [k.x + k.half, words.x0 - 3] : [k.x - k.half, words.x1 + 3], far = k.right ? words.x0 : words.x1, mid = (a + far) / 2;
        const u = (b - a) / (far - a);
        k.leader = { from: [a, ky], to: [b, ky + (cy - ky) * (3 * u * u - 2 * u ** 3)], mid };
      }
    }

    // Names stand at both edges. A thread that comes late or ends early is
    // named beside its first or its last point, or along the line itself.
    function placeNames() {
      inline = [];
      const missing = [], taken = [...knots.flatMap((k) => [k.box, k.labelBox]).filter(Boolean)];
      const size = REST_TYPE + 1;
      for (const r of threads) {
        const pts = curves.get(r).pts, w = nameW(r), h = r.names.length * 12.5;
        if (!pts.length) { missing.push(r); continue; }
        if (leftNames.includes(r)) inline.push({ r, x: pts[0][0] - 7, y: pts[0][1], anchor: "end", box: wordsBox(pts[0][0] - 7 - w, pts[0][1] - h / 2, w, h) });
        if (rightNames.includes(r)) inline.push({ r, x: pts.at(-1)[0] + 7, y: pts.at(-1)[1], anchor: "start", box: wordsBox(pts.at(-1)[0] + 7, pts.at(-1)[1] - h / 2, w, h) });
        if (leftNames.includes(r)) continue;
        const tries = [];
        const [a, b] = [pts[0], pts.at(-1)];
        tries.push({ x: a[0] - 6, y: a[1], anchor: "end", box: [a[0] - 6 - w, a[1] - h / 2, a[0] - 6, a[1] + h / 2] });
        if (!rightNames.includes(r)) tries.push({ x: b[0] + 8, y: b[1], anchor: "start", box: [b[0] + 8, b[1] - h / 2, b[0] + 8 + w, b[1] + h / 2] });
        for (let x = a[0] + 2; x + w < b[0]; x += 6) {
          const own = pts.filter((p) => p[0] >= x - 4 && p[0] <= x + w + 4).map((p) => p[1]);
          const near = [yAt(pts, x), yAt(pts, x + w), ...own];
          if (Math.max(...near) - Math.min(...near) > 24) continue; // Too steep: the name would hang far from its line.
          const hi = Math.min(...near) - r.w / 2 - 3, lo = Math.max(...near) + r.w / 2 + 3;
          tries.push({ x, y: hi - h / 2, anchor: "start", box: [x, hi - h, x + w, hi], far: x - a[0] });
          tries.push({ x, y: lo + h / 2, anchor: "start", box: [x, lo, x + w, lo + h], far: x - a[0] });
        }
        const ok = tries.find((t) => t.box[0] > PAGE.left && t.box[2] < PAGE.right && t.box[1] > top - 8 && t.box[3] < bottom + 8 && !taken.some((o) => boxesMeet(t.box, o, 3))
          && threads.every((o) => !lineHitsBox(curves.get(o).pts, [t.box[0] - 2, t.box[1] - o.w / 2 + 1, t.box[2] + 2, t.box[3] + o.w / 2 - 1])));
        if (ok) {
          ok.box = ok.box.map(round);
          taken.push(ok.box);
          inline.push({ r, ...ok });
        } else if (!rightNames.includes(r)) missing.push(r);
      }
      return missing;
    }
    function yAt(pts, x) {
      for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) {
        const [a, b] = [pts[i - 1], pts[i]];
        return b[0] === a[0] ? b[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
      }
      return pts.at(-1)[1];
    }

    // Numbered marks sit on their own thread, as near their date as is clear.
    const marks = [];
    function clearSpot(c, t, thread) {
      const want = columnX(c, t), R = 7.4;
      let best = null;
      for (let off = 0; off < c.x1 - c.x0; off += 2) for (const x of off ? [want - off, want + off] : [want]) {
        if (x < c.x0 + R || x > c.x1 - R || (thread && (x < thread.x0 || x > thread.x1))) continue;
        const y = thread ? yAt(curves.get(thread).pts, x) : head.axis + 1, box = [x - R, y - R, x + R, y + R];
        if (thread && knots.some((k) => boxesMeet(box, k.box, 1) || (k.labelBox && boxesMeet(box, k.labelBox, 1)))) continue;
        if (marks.some((m) => boxesMeet(box, m, 1)) || (thread && inline.some((n) => boxesMeet(box, n.box, 1)))) continue;
        const struck = thread ? threads.filter((o) => o !== thread && lineHitsBox(curves.get(o).pts, [box[0] - 0.5, box[1] - 0.5, box[2] + 0.5, box[3] + 0.5])).length : 0;
        const cost = off + struck * 60;
        if (!best || cost < best.cost) best = { cost, x: round(x), y: round(y), box, struck };
      }
      return best;
    }
    for (const n of notes) {
      n.spot = clearSpot(n.ev._col, n.ev.t, n.thread);
      if (!n.spot) throw Error(`timeline: there is no clear place on "${n.thread?.label || "the ruler"}" for "${n.ev.name}". Choose fewer events in "${n.ev._col.era.label}".`);
      marks.push(n.spot.box);
      const { tAlt } = n.ev, other = tAlt === undefined ? null : columns.find((c) => tAlt >= c.t0 && tAlt <= c.t1);
      n.twin = other ? clearSpot(other, tAlt, n.thread) : null;
      if (n.twin) marks.push(n.twin.box);
    }

    // ── Drawing ──
    drawEras(ink, columns, head, null);
    columns.slice(1).forEach((c, i) => ink.line("grid", `M${round((columns[i].x1 + c.x0) / 2)} ${round(head.axis + 8)}V${round(bottom + 8)}`, "grid", 0.6, { op: 0.45, dash: [1, 3] }));
    for (const r of threads) {
      const { d, pts } = curves.get(r), of = ["ribbon", r];
      Object.assign(r, { d, pts, _width: r.w });
      if (!d) continue;
      // Paper beside each line lets the eye follow it through a crossing.
      ink.line("spans", d, "paper", r.w + 2.6, { of });
      ink.line("spans", d, r.tone, r.w, { op: 0.86, of, inkDash: grain(r._region) });
      if (r.to < columns.length - 0.001) {
        const [x, y] = pts.at(-1);
        if (r.endKind) ink.line("spans", endBar(x, y), "pen", 1.6, { of });
      }
    }
    for (const n of inline) n.r.names.forEach((ln, i) => ink.text("spans", ln, n.x, n.y + 4 + (i - (n.r.names.length - 1) / 2) * 12.5, REST_TYPE + 1, { anchor: n.anchor, ink: n.r.tone, of: ["ribbon", n.r] }));
    for (const k of knots) {
      const of = ["session", k];
      ink.items.push({ layer: "events", d: capsule(k.x, (k.box[1] + k.box[3]) / 2, k.half, (k.box[3] - k.box[1]) / 2), fill: "paper", op: 0.42, of });
      ink.items.push({ layer: "events", d: capsule(k.x, (k.box[1] + k.box[3]) / 2, k.half, (k.box[3] - k.box[1]) / 2), stroke: "pen", width: 1.2, of });
      ink.fill("events", k.beads.map(([x, y]) => discPath(x, y, 1.6)).join(""), "pen", { of });
      if (k.n) {
        const y = k.box[1] - 9;
        ink.items.push({ layer: "events", d: discPath(k.x, y, 7), fill: "paper", stroke: "pen", width: 0.9, of });
        ink.text("events", String(k.n), k.x, y + 3.8, REST_TYPE, { ink: "accent", of });
        continue;
      }
      const { from, to, mid } = k.leader;
      ink.line("events", `M${round(from[0])} ${round(from[1])}Q${round(mid)} ${round(from[1])} ${round(to[0])} ${round(to[1])}`, "pen", 0.7, { of });
      const anchor = k.right ? "start" : "end", lx = k.right ? k.labelBox[0] : k.labelBox[2];
      k.lines.forEach((ln, i) => ink.text("events", ln, lx, k.labelBox[1] + 11.5 + i * 15, MAJOR_TYPE + 0.5, { anchor, ink: "pen", of }));
      k.dates.forEach((ln, i) => ink.text("events", ln, lx, k.labelBox[1] + k.lines.length * 15 + 9.5 + i * 12.5, REST_TYPE, { anchor, italic: true, ink: "date", of }));
    }
    for (const n of notes) {
      const of = ["event", n.ev];
      for (const [spot, dash] of [[n.twin, [2, 1.6]], [n.spot, null]]) {
        if (!spot) continue;
        ink.items.push({ layer: "events", d: discPath(spot.x, spot.y, 7), fill: "paper", stroke: n.thread?.tone || "pen", width: 1.1, dash, of });
        ink.text("events", String(n.n), spot.x, spot.y + 3.8, REST_TYPE, { ink: "accent", of });
      }
      Object.assign(n.ev, { at: [n.spot.x, n.spot.y], _labelBox: n.spot.box.map(round), _lines: [String(n.n)], _lx: n.spot.x, _ly: n.spot.y + 3.8, _align: "center", _clusterNo: n.n, _ribbon: n.thread?.id, ...(n.twin ? { _ghostX: n.twin.x, _ghostAt: [n.twin.x, n.twin.y] } : {}) });
    }
    for (const k of knots) if (k.ev) Object.assign(k.ev, { at: [k.x, k.y], _labelBox: k.labelBox, _lines: k.lines, _lx: k.right ? k.labelBox?.[0] : k.labelBox?.[2], _ly: (k.labelBox?.[1] ?? 0) + 11.5, _align: k.right ? "start" : "end", ...(k.n ? { _clusterNo: k.n } : {}) });
    for (const e of events) Object.assign(e, { _stem: null, _effMinZoom: 1, _fontSize: MAJOR_TYPE + 0.5, _lineH: 15, _dateSize: REST_TYPE, _r: 7 });
    drawFoot(ink, foot);

    const links = (geo.links || []).map((l, i) => ({ ...l, _idx: l._idx ?? i, fromEv: eventById.get(l.from), toEv: eventById.get(l.to) })).filter((l) => l.fromEv && l.toEv)
      .map((l) => Object.assign(l, { _hidden: true, pts: [], d: "", mid: l.toEv.at, end: l.toEv.at, angle: 0 }));
    const sessions = (geo.sessions || []).map((s) => {
      const k = knots.find((o) => o.id === s.id);
      return { ...s, ...(k ? { x0: k.x - k.half, x1: k.x + k.half, at: [k.x, k.y], n: k.n, _box: k.box, _labelBox: k.labelBox, _beads: k.beads } : {}) };
    });
    return engravedGeom(geo, view, {
      ink, columns, tracks: regions.map((r) => ({ ...r, yTop: top, yBottom: bottom, xLeft: columns[0].x0, xRight: columns.at(-1).x1, _cells: [] })),
      spans: [], events, eventById, links, sessions, ribbons: threads.map(({ from, to, tone, pad, ...r }) => ({ ...r, names: inline.filter((n) => n.r._idx === r._idx).map((n) => n.box) })),
      clusters: numbered.map(({ note, knot }) => ({ n: (note || knot).n, eventIds: note ? [note.ev.id] : knot.ev ? [knot.ev.id] : [], at: note ? note.ev.at : [knot.x, knot.y], words: note ? note.ev.name : knot.name })),
      key: foot.entries.map(({ id, kinds, label, box }) => ({ id, kinds, label, box })), breaks: [], crossings: bestCost,
      axis: { y: head.axis, xLeft: columns[0].x0, xRight: columns.at(-1).x1, label: geo.axis?.label || "", ticks: [] }, plotTop: top, plotBottom: bottom,
    });
  }
  const capsule = (x, y, rx, ry) => {
    const r = Math.min(rx, ry, 9);
    return `M${round(x - rx)} ${round(y - ry + r)}a${r} ${r} 0 0 1 ${r} ${-r}H${round(x + rx - r)}a${r} ${r} 0 0 1 ${r} ${r}V${round(y + ry - r)}a${r} ${r} 0 0 1 ${-r} ${r}H${round(x - rx + r)}a${r} ${r} 0 0 1 ${-r} ${-r}Z`;
  };
  const endBar = (x, y) => `M${round(x)} ${round(y - 5.5)}V${round(y + 5.5)}M${round(x + 3.2)} ${round(y - 3.5)}V${round(y + 3.5)}`;

  // Dynamic views keep the engraved form while they keep its order of time.
  // A view that lays the plate out by reading order uses the older layouts.
  function prepareEngraved(geo, dynamicView, context) {
    const form = geo.archetype || "chronicle";
    const placed = isPlaced(geo), ruled = geo.standard === 4 && form === "chronicle" && !placed;
    const lay = ruled ? prepareChronicle : placed ? preparePlaced : form === "braid" ? prepareConvergence : form === "chronicle" || form === "cycle" ? prepareEngravedBands : null;
    const dynKey = dynamicView ? dynamicViewKey(geo, dynamicView) : "";
    if (dynKey === "") {
      if (!lay) throw Error(`timeline: the ${form} form is not drawn to standard 3; use chronicle, cycle or braid`);
      return lay(geo, null);
    }
    const norm = normalizeDynamicView(geo, dynamicView, context);
    const isDefaultEngraved =
      norm.projection === norm.defaultProjection ||
      ((form === "chronicle" || form === "cycle") && (norm.projection === "calendar-worlds" || norm.projection === "story"));
    const multiAxisProj = !placed && (norm.projection === "reading-2d" || norm.projection === "theaters" || norm.projection === "volumes" || norm.projection === "characters");
    if (!lay || (!ruled && !isDefaultEngraved && !multiAxisProj)) return null;
    const raw = (geo.events || []).map((ev, i) => (norm.variantDate && ev.tAlt !== undefined ? { ...ev, _origIdx: i, t: ev.tAlt, tAlt: ev.t, segment: undefined, era: undefined, _variantActive: true } : { ...ev, _origIdx: i }));
    const filter = computeMatchedEvents(geo, raw, norm, context);
    if (!filter.matched.length && !placed) return null;
    // A painting is not laid out again for a few of its events: the others grow faint.
    if (placed || (geo.structures && geo.structures.length > 0)) norm.fitAxes = false;
    const keep = norm.fitAxes && form !== "braid" ? filter.matchedIds : null;
    const books = norm.activeBooks.length ? new Set(norm.activeBooks) : null;
    let kept = {
      ...geo,
      events: keep ? raw.filter((e) => keep.has(e.id)) : raw,
      links: (geo.links || []).map((l, i) => ({ ...l, _idx: i })).filter((l) => linkPassesFilter(l, norm.linkFilter) && (!keep || (keep.has(l.from) && keep.has(l.to)))),
      spans: (geo.spans || []).map((s, i) => ({ ...s, _idx: i })).filter((s) => !keep || ((!books || !s.books?.length || s.books.some((b) => books.has(b))) && (!norm.trackIds || norm.trackIds.includes(s.track)))),
    };
    if (keep && geo.eras?.length) kept.eras = geo.eras.filter((era) => kept.events.some((e) => (e.segment ? e.segment === (era.segment || era.id) || e.segment === era.id : e.era === era.id || (e.t >= era.t0 && e.t <= era.t1))));
    if (ruled) {
      if (keep && kept.axis) {
        const ids = new Set(kept.eras.map((e) => e.segment || e.id));
        kept.axis = { ...kept.axis, ticks: kept.axis.ticks.filter((t) => ids.has(t.segment)) };
      }
      // A refit to one clock retains its day divisions and lettering.
      if (keep && geo.eras?.some(e => e.clock !== geo.eras[0].clock)) kept._mixed = true;
      const geom = prepareChronicle(kept, { norm, dynKey, refit: Boolean(keep), filter });
      applySpotlightFlags(geom, geo, norm, filter);
      return geom;
    }
    let activeLay = lay;
    const baseKept = kept;
    if (norm.projection === "reading-2d") {
      activeLay = prepareEngravedReading2D;
    } else if (norm.projection === "theaters" || norm.projection === "volumes" || norm.projection === "characters") {
      const remapped = reaxisEngraved(kept, norm.projection);
      if (!remapped) return null;
      kept = remapped;
      activeLay = prepareEngravedBands;
    }
    let geom = null;
    try {
      geom = activeLay(kept, { norm, dynKey, refit: Boolean(keep), filter });
    } catch {
      if (norm.projection === "volumes") {
        for (const cap of [6, 4]) {
          const compact = reaxisEngraved(baseKept, "volumes", { maxTracks: cap });
          if (!compact) break;
          try {
            geom = prepareEngravedBands(compact, { norm, dynKey, refit: Boolean(keep), filter });
            break;
          } catch {
            // Try tighter volume-arc grouping before falling back.
          }
        }
      }
      if (!geom) return null; // A close selection that does not fit still has the older layout.
    }
    applySpotlightFlags(geom, geo, norm, filter);
    return geom;
  }

  // ── Master `prepare(geo, dynamicView, context)` Entry Point (All 5 Archetypes + 100% Default Parity) ──
  function prepare(geo, dynamicView = null, context = null) {
    const engraved = geo.standard >= 3 ? prepareEngraved(geo, dynamicView, context) : null;
    if (engraved) return engraved;
    const archetype = geo.archetype || "chronicle";
    const isV2 = Boolean(geo.scale || geo.clock || geo.warp || geo.archetype);
    const RAIL_LEFT = 24;
    const RAIL_RIGHT = 152;
    const PLOT_LEFT = isV2 ? 160 : 24;
    const PLOT_RIGHT = isV2 ? 1368 : 1376;

    // Fast dynamic dispatch ONLY when dynamicView diverges from canonical resting default!
    const dynKey = dynamicView ? dynamicViewKey(geo, dynamicView) : "";
    if (dynKey !== "") {
      const norm = normalizeDynamicView(geo, dynamicView, context);
      // Optional variantDate (`tAlt`) swap for disputed chronology!
      const sourceEvents = (geo.events || []).map((ev, i) => {
        if (norm.variantDate && ev.tAlt !== undefined) {
          return { ...ev, _origIdx: i, t: ev.tAlt, tAlt: ev.t, segment: undefined, _variantActive: true };
        }
        return { ...ev, _origIdx: i };
      });
      const filterInfo = computeMatchedEvents(geo, sourceEvents, norm, context);
      const ak = archetypeKey(geo);
      if (ak === "warp:narrative") {
        return prepareWarpNarrativeDynamic(geo, sourceEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey);
      }
      if (norm.projection === "reading") {
        return prepareUniversalReading(geo, sourceEvents, norm, filterInfo, context, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey);
      }
      if (ak === "warp:dilation") {
        return prepareWarpDilationDynamic(geo, sourceEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey);
      }
      if (ak === "clock" && geo.clock) {
        return prepareClockDynamic(geo, sourceEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey);
      }
      return prepareLinearOrCycleDynamic(geo, sourceEvents, norm, filterInfo, RAIL_LEFT, RAIL_RIGHT, PLOT_LEFT, PLOT_RIGHT, dynKey);
    }

    const obstacles = [];
    // Left rail is strictly off-limits to event labels in v2
    if (isV2) obstacles.push([0, 0, PLOT_LEFT - 2, 960]);

    let axis = null;
    let secondaryAxes = [];
    let eras = [];
    let tracks = [];
    let spans = [];
    let events = [];
    let links = [];
    let ribbons = [];
    let sessions = [];
    let synchronies = [];
    let correspondences = [];
    let scaleBreaks = [];
    let channels = null;
    let clockMeta = null;
    let warpMeta = null;
    let storyCurve = [];
    let plotBounds = [PLOT_LEFT + 4, 152, PLOT_RIGHT - 4, 922];

    const scale = geo.scale ? createScale(geo.scale, PLOT_LEFT, PLOT_RIGHT, false) : null;
    if (scale) scaleBreaks = scale.breaks;

    // ─── ARCHETYPE 4B: WARP NARRATIVE (2D Story Curves: Reading Order X × Story Chronology Y) ───
    if (archetype === "warp" && geo.warp?.mode === "narrative") {
      const wSpec = geo.warp;
      const xScale = createScale(wSpec.readingScale || geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
      const yScale = createScale(wSpec.storyScale, 118, 862, true); // earliest at bottom, latest at top
      const xBreaks = xScale ? xScale.breaks : [];
      const yBreaks = yScale ? yScale.breaks : [];
      scaleBreaks = xBreaks;
      plotBounds = [PLOT_LEFT + 4, 118, PLOT_RIGHT - 4, 864];
      obstacles.push([0, 0, 1400, 114]);
      obstacles.push([0, 868, 1400, 960]);

      // Shaded vertical Reading-Order book/part columns
      eras = (geo.eras || []).map((e, i) => {
        const xL = e.t0 !== undefined && xScale ? xScale.project(e.t0, e.segment) : e.xLeft ?? PLOT_LEFT;
        const xR = e.t1 !== undefined && xScale ? xScale.project(e.t1, e.segment) : e.xRight ?? PLOT_RIGHT;
        const hdr = fitColumnHeader(e.shortLabel && xR - xL < 96 ? e.shortLabel : e.label, xR - xL);
        return { ...e, _idx: i, xLeft: xL, xRight: xR, yTop: 74, yBottom: 866, _hdr: hdr };
      });

      // Reading-order bottom axis
      const rawTicks = (geo.axis?.ticks || []).map((t) => ({
        ...t,
        x: t.t !== undefined && xScale ? xScale.project(t.t, t.segment) : t.x,
      }));
      axis = {
        y: 882,
        xLeft: PLOT_LEFT,
        xRight: PLOT_RIGHT,
        label: geo.axis?.label || "Reading / Narrative Order →",
        ticks: declutterTicks(rawTicks),
        isBottom: true,
      };

      // Story-chronology left vertical axis
      const yTicks = (wSpec.storyTicks || []).map((t) => ({
        ...t,
        y: t.t !== undefined && yScale ? yScale.project(t.t, t.segment) : t.y,
      }));

      tracks = (geo.tracks || []).map((t, i) => ({ ...t, _idx: i }));
      const trackById = new Map(tracks.map((t) => [t.id, t]));

      events = (geo.events || []).map((ev, idx) => {
        const x = ev.order !== undefined && xScale ? xScale.project(ev.order, ev.orderSegment) : ev.at?.[0] ?? PLOT_LEFT + 40;
        const y = ev.t !== undefined && yScale ? yScale.project(ev.t, ev.segment) : ev.at?.[1] ?? 480;
        return {
          ...ev,
          _idx: idx,
          at: [round(x), round(y)],
          _trackObj: ev.track ? trackById.get(ev.track) : null,
          _labelEnv: plotBounds,
        };
      });

      // Build continuous Story Curve ordered strictly by reading order (storing sampled pts for label avoidance!)
      const byOrder = [...events].sort((a, b) => (a.order ?? a.at[0]) - (b.order ?? b.at[0]));
      for (let i = 1; i < byOrder.length; i++) {
        const a = byOrder[i - 1], b = byOrder[i];
        const dy = b.at[1] - a.at[1];
        const slope = dy > 22 ? "flashback" : dy < -22 ? "forward" : "linear";
        const xm = round((a.at[0] + b.at[0]) / 2);
        const d = `M${a.at[0]} ${a.at[1]}C${xm} ${a.at[1]} ${xm} ${b.at[1]} ${b.at[0]} ${b.at[1]}`;
        const pts = sampleCubic(a.at, [xm, a.at[1]], [xm, b.at[1]], b.at, 14);
        storyCurve.push({ from: a, to: b, slope, track: b._trackObj, d, pts });
      }

      warpMeta = {
        mode: "narrative",
        xScale,
        yScale,
        yAxisX: PLOT_LEFT - 8,
        yTop: 118,
        yBottom: 862,
        yLabel: wSpec.storyLabel || "In-World Story Chronology ↑",
        yTicks,
        yBreaks,
      };
    }
    // ─── ARCHETYPE 4A: WARP DILATION (Dual Parallel Warped Axes + Central Correspondence Membrane) ───
    else if (archetype === "warp" && geo.warp?.mode === "dilation") {
      const wSpec = geo.warp;
      const hasTimeless = !!wSpec.timelessTrack;
      const aTop = wSpec.axisA?.yTop ?? 80;
      const aBot = wSpec.axisA?.yBottom ?? 312;
      const bTop = wSpec.axisB?.yTop ?? (hasTimeless ? 548 : 570);
      const bBot = wSpec.axisB?.yBottom ?? (hasTimeless ? 830 : 922);
      const scaleA = createScale(wSpec.axisA?.scale || geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
      const scaleB = createScale(wSpec.axisB?.scale || geo.scale, PLOT_LEFT, PLOT_RIGHT, false);
      const aRulerY = aTop + 34;
      const bRulerY = bTop + 34;

      const ticksA = declutterTicks(
        (wSpec.axisA?.ticks || []).map((t) => ({
          ...t,
          x: t.t !== undefined && scaleA ? scaleA.project(t.t, t.segment) : t.x,
        })),
        scaleA ? scaleA.breaks : [],
      );
      const ticksB = declutterTicks(
        (wSpec.axisB?.ticks || []).map((t) => ({
          ...t,
          x: t.t !== undefined && scaleB ? scaleB.project(t.t, t.segment) : t.x,
        })),
        scaleB ? scaleB.breaks : [],
      );

      axis = {
        y: aRulerY,
        xLeft: PLOT_LEFT,
        xRight: PLOT_RIGHT,
        label: wSpec.axisA?.label || "World A",
        ticks: ticksA,
      };
      secondaryAxes.push({
        y: bRulerY,
        xLeft: PLOT_LEFT,
        xRight: PLOT_RIGHT,
        label: wSpec.axisB?.label || "World B",
        ticks: ticksB,
        breaks: scaleB ? scaleB.breaks : [],
      });
      scaleBreaks = scaleA ? scaleA.breaks : [];

      // Membrane is strictly reserved for dilation bands & portal chords
      obstacles.push([PLOT_LEFT, aBot + 2, PLOT_RIGHT, bTop - 2]);
      obstacles.push([PLOT_LEFT, 0, PLOT_RIGHT, aRulerY + 14]);
      obstacles.push([PLOT_LEFT, bTop, PLOT_RIGHT, bRulerY + 14]);

      const rawTracks = geo.tracks || [];
      const aTracks = rawTracks.filter((t) => (t.axisId || t.id) === (wSpec.axisA?.id || "world-a") || t.axisId === "A");
      const bTracks = rawTracks.filter((t) => (t.axisId || t.id) === (wSpec.axisB?.id || "world-b") || t.axisId === "B");
      const tTracks = hasTimeless
        ? rawTracks.filter((t) => t.id === wSpec.timelessTrack.id || t.axisId === "timeless")
        : [];
      // Fallback split if tracks didn't tag axisId explicitly
      const usedIds = new Set([...aTracks, ...bTracks, ...tTracks].map((t) => t.id));
      const rem = rawTracks.filter((t) => !usedIds.has(t.id));
      for (const rt of rem) {
        if (!aTracks.length) aTracks.push(rt);
        else bTracks.push(rt);
      }

      const rawEventsWarp = geo.events || [];
      const rawSpansWarp = geo.spans || [];
      const evCountWarp = new Map();
      for (const ev of rawEventsWarp) {
        const k = ev.track || ev.region;
        if (k) evCountWarp.set(k, (evCountWarp.get(k) || 0) + 1);
      }
      const spCountWarp = new Map();
      for (const sp of rawSpansWarp) {
        if (sp.track) spCountWarp.set(sp.track, (spCountWarp.get(sp.track) || 0) + 1);
      }
      const pruneUnusedWarp = (list) => {
        if (geo.autoLayout === false || list.length <= 1) return list;
        const active = list.filter((tr) => (evCountWarp.get(tr.id) || 0) > 0 || (spCountWarp.get(tr.id) || 0) > 0);
        return active.length ? active : list;
      };
      const layoutTrackBand = (rawList, y0, y1, axisTag) => {
        const list = pruneUnusedWarp(rawList);
        if (!list.length) return;
        const gap = 6;
        const availH = Math.max(40, y1 - y0 - (list.length - 1) * gap);
        const weights = list.map((tr) => {
          const baseW = tr.weight > 0 ? tr.weight : 1.0;
          const evW = (evCountWarp.get(tr.id) || 0) * 0.14;
          const spW = Math.min(3, spCountWarp.get(tr.id) || 0) * 0.25;
          return baseW + evW + spW;
        });
        const wSum = weights.reduce((a, b) => a + b, 0) || 1;
        let cy = y0;
        list.forEach((tr, i) => {
          const h = (availH * weights[i]) / wSum;
          const yt = round(cy);
          const yb = i === list.length - 1 ? round(y1) : round(cy + h);
          cy += h + gap;
          const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
          tracks.push({
            ...tr,
            _axisTag: axisTag,
            xLeft: PLOT_LEFT,
            xRight: PLOT_RIGHT,
            yTop: yt,
            yBottom: yb,
            _railLabel: rail.lines,
            _railSub: rail.subLines,
            _railFontSize: rail.fontSize,
            _railTracking: rail.tracking,
          });
        });
      };
      layoutTrackBand(aTracks, aRulerY + 14, aBot, "A");
      layoutTrackBand(bTracks, bRulerY + 14, bBot, "B");
      if (hasTimeless) {
        const tlList = tTracks.length ? tTracks : [{ id: wSpec.timelessTrack.id, label: wSpec.timelessTrack.label, sublabel: wSpec.timelessTrack.sublabel, kind: "world" }];
        layoutTrackBand(tlList, bBot + 10, 922, "timeless");
      }

      const trackById = new Map(tracks.map((t) => [t.id, t]));
      // Project spans per track using the track's scale
      const rawSpans = geo.spans || [];
      const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
      for (let i = 0; i < rawSpans.length; i++) {
        const s = rawSpans[i];
        const tr = trackById.get(s.track);
        const sc = tr?._axisTag === "A" ? scaleA : scaleB;
        const sx0 = s.t0 !== undefined && sc ? sc.project(s.t0, s.segment) : s.x0 ?? PLOT_LEFT + 20;
        const sx1 = s.t1 !== undefined && sc ? sc.project(s.t1, s.segment) : s.x1 ?? sx0 + 60;
        const item = {
          ...s,
          _idx: i,
          x0: Math.min(sx0, sx1),
          x1: Math.max(sx0, sx1, Math.min(sx0, sx1) + 8),
          x0Early: s.t0Range && sc ? sc.project(s.t0Range[0], s.segment) : undefined,
          x1Late: s.t1Range && sc ? sc.project(s.t1Range[1], s.segment) : undefined,
        };
        spans.push(item);
        if (tr) spansByTrack.get(tr.id)?.push(item);
      }
      for (const tr of tracks) {
        const spList = spansByTrack.get(tr.id) || [];
        const brs = tr._axisTag === "A" ? (scaleA?.breaks || []) : (scaleB?.breaks || []);
        const spH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, brs);
        tr._spineY = round(tr.yTop + (tr.yBottom - spH - tr.yTop) * 0.54);
        for (const s of spList) obstacles.push(s._box);
      }

      const staticSegXBounds = (x, brs) => {
        let lo = PLOT_LEFT + 4, hi = PLOT_RIGHT - 4;
        for (const br of brs || []) {
          if (br.x === undefined) continue;
          const bx0 = br.x0 ?? br.x - 8, bx1 = br.x1 ?? br.x + 8;
          if (bx1 <= x + 1) lo = Math.max(lo, bx1 + 2);
          else if (bx0 >= x - 1) hi = Math.min(hi, bx0 - 2);
        }
        return hi - lo >= 44 ? [lo, hi] : [PLOT_LEFT + 4, PLOT_RIGHT - 4];
      };
      events = (geo.events || []).map((ev, idx) => {
        const tr = trackById.get(ev.track) || tracks[0];
        const sc = tr?._axisTag === "A" ? scaleA : scaleB;
        const x = ev.t !== undefined && sc ? sc.project(ev.t, ev.segment) : ev.at?.[0] ?? PLOT_LEFT + 40;
        const y = tr ? tr._spineY : ev.at?.[1] ?? 200;
        const xRange = ev.tRange && sc ? [sc.project(ev.tRange[0], ev.segment), sc.project(ev.tRange[1], ev.segment)] : null;
        const xAlt = ev.tAlt !== undefined && sc ? sc.project(ev.tAlt, ev.segment) : null;
        const [xLo, xHi] = staticSegXBounds(x, sc?.breaks);
        const tEnv = tr ? [xLo, tr.yTop + 2, xHi, tr.yBottom - 2] : [xLo, plotBounds[1], xHi, plotBounds[3]];
        const fullEnv = tr ? [PLOT_LEFT + 4, tr.yTop + 2, PLOT_RIGHT - 4, tr.yBottom - 2] : plotBounds;
        return {
          ...ev,
          _idx: idx,
          at: [round(x), round(y)],
          _xRange: xRange,
          _xAlt: xAlt,
          _trackObj: tr,
          _labelEnv: tEnv,
          _trackEnv: fullEnv,
        };
      });

      const evByIdTmp = new Map(events.map((e) => [e.id, e]));
      correspondences = (wSpec.correspondences || []).map((cw, idx) => {
        if (cw.spanA && cw.spanB && scaleA && scaleB) {
          const ax0 = scaleA.project(cw.spanA[0], cw.segA);
          const ax1 = scaleA.project(cw.spanA[1], cw.segA);
          const bx0 = scaleB.project(cw.spanB[0], cw.segB);
          const bx1 = scaleB.project(cw.spanB[1], cw.segB);
          const yA = aBot;
          const yB = bTop;
          const ym = round((yA + yB) / 2);
          const d = `M${ax0} ${yA}L${ax1} ${yA}C${ax1} ${ym} ${bx1} ${ym} ${bx1} ${yB}L${bx0} ${yB}C${bx0} ${ym} ${ax0} ${ym} ${ax0} ${yA}Z`;
          return {
            ...cw,
            _idx: idx,
            kind: cw.kind || "dilation-band",
            d,
            labelAt: [round((ax0 + ax1 + bx0 + bx1) / 4), ym],
          };
        }
        const fromEv = evByIdTmp.get(cw.from);
        const toEv = evByIdTmp.get(cw.to);
        if (fromEv && toEv) {
          const p0 = fromEv.at, p1 = toEv.at;
          const ym = round((aBot + bTop) / 2);
          const d = `M${p0[0]} ${p0[1]}C${p0[0]} ${ym} ${p1[0]} ${ym} ${p1[0]} ${p1[1]}`;
          const pts = sampleCubic(p0, [p0[0], ym], [p1[0], ym], p1, 16);
          return {
            ...cw,
            _idx: idx,
            kind: cw.kind || "portal",
            fromEv,
            toEv,
            d,
            pts,
            labelAt: [round((p0[0] + p1[0]) / 2), ym],
          };
        }
        return null;
      }).filter(Boolean);

      // Stagger correspondence ratio pills vertically inside the central membrane so ZERO pills ever collide!
      const memGrid = createBoxGrid(32);
      const memMinY = aBot + 14;
      const memMaxY = bTop - 14;
      const memMidY = round((aBot + bTop) / 2);
      for (const cw of correspondences) {
        if (!cw.ratioLabel || !cw.labelAt) continue;
        const rw = round(measureText(cw.ratioLabel, 7.6, { bold: true }) + 14);
        const lx = round(clamp(cw.labelAt[0], PLOT_LEFT + rw / 2 + 4, PLOT_RIGHT - rw / 2 - 4));
        let chosenY = memMidY;
        for (const dy of [0, -22, 22, -44, 44, -66, 66, -12, 12, -34, 34]) {
          const cy = round(clamp(memMidY + dy, memMinY, memMaxY));
          const box = [lx - rw / 2 - 2, cy - 9, lx + rw / 2 + 2, cy + 9];
          if (!memGrid.hasOverlap(box, 2)) {
            chosenY = cy;
            memGrid.add(box);
            break;
          }
        }
        cw.labelAt = [lx, chosenY];
        cw._pillBox = [round(lx - rw / 2), round(chosenY - 8), round(lx + rw / 2), round(chosenY + 8)];
      }

      warpMeta = {
        mode: "dilation",
        aTop,
        aBot,
        bTop,
        bBot,
        membraneTop: aBot + 2,
        membraneBot: bTop - 2,
        aLabel: wSpec.axisA?.label || "World A",
        bLabel: wSpec.axisB?.label || "World B",
        scaleA,
        scaleB,
      };
      plotBounds = [PLOT_LEFT + 4, aRulerY + 12, PLOT_RIGHT - 4, 922];
    }
    // ─── ARCHETYPES 1 (chronicle), 2 (braid), 3 (clock), 5 (cycle), & Legacy v1 ───
    else {
      const isClock = archetype === "clock" && !!geo.clock;
      const isCycle = archetype === "cycle";
      const isBraid = archetype === "braid" && (geo.ribbons?.length || geo.sessions?.length);
      const clockProj = isClock ? createClockProjector(geo.clock, PLOT_LEFT, PLOT_RIGHT) : null;

      const projectX = (t, seg, isPro = false) => {
        if (clockProj) return clockProj.project(t, isPro);
        if (scale) return scale.project(t, seg);
        return null;
      };

      // Vertical zones per archetype
      let eraTop = 72, eraBot = 110, axisY = 132, tracksTop = 156, tracksBot = 922;
      if (isClock) {
        eraTop = 74;
        eraBot = 98; // Ambient sky/day-phase strip
        axisY = 122;
        tracksTop = 148;
        tracksBot = 922;
        clockMeta = {
          ...geo.clock,
          proj: clockProj,
          phaseTop: 74,
          phaseBot: 98,
          phases: (geo.clock.phases || []).map((ph) => ({
            ...ph,
            x0: clockProj.project(ph.t0, false),
            x1: clockProj.project(ph.t1, false),
          })),
          chimes: (geo.clock.chimes || []).map((ch) => ({
            ...ch,
            x: clockProj.project(ch.t, false),
          })),
        };
        if (clockProj.hasPrologue) {
          scaleBreaks = [{ x: clockProj.breakX, x0: clockProj.proX1, x1: clockProj.mainX0, afterId: "prologue" }];
        }
      } else if (isCycle) {
        channels = cycleChannels(geo, geo.events || [], scale);
        eraTop = channels.top ? channels.top[1] + 4 : 74;
        eraBot = eraTop + 26;
        axisY = eraBot + 16;
        tracksTop = axisY + 18;
        tracksBot = channels.bottom ? channels.bottom[0] - 8 : 922;
        obstacles.push([0, 74, 1400, tracksTop - 2]);
        if (channels.bottom) obstacles.push([0, tracksBot + 6, 1400, 960]);
      } else if (!isV2) {
        axisY = geo.axis?.y ?? 132;
        eraTop = 64;
        tracksTop = axisY + 18;
      }

      if (!isCycle) {
        obstacles.push([0, 0, 1400, tracksTop - 2]);
      }
      plotBounds = [PLOT_LEFT + 4, tracksTop + 2, PLOT_RIGHT - 4, tracksBot - 2];

      // Eras
      eras = (geo.eras || []).map((e, i) => {
        let xL = e.xLeft, xR = e.xRight;
        if (e.t0 !== undefined && e.t1 !== undefined) {
          const p0 = projectX(e.t0, e.segment, e.kind === "prologue");
          const p1 = projectX(e.t1, e.segment, e.kind === "prologue");
          if (p0 !== null && p1 !== null) {
            xL = Math.min(p0, p1);
            xR = Math.max(p0, p1);
          }
        }
        xL = xL ?? PLOT_LEFT;
        xR = xR ?? PLOT_RIGHT;
        const displayLabel = e.shortLabel && xR - xL < 96 ? e.shortLabel : e.label;
        const hdr = fitColumnHeader(displayLabel, xR - xL, isCycle ? 8.2 : 8.8, 6.4);
        return {
          ...e,
          _idx: i,
          xLeft: round(xL),
          xRight: round(xR),
          yTop: isV2 ? eraTop : e.yTop ?? eraTop,
          yBottom: isV2 ? tracksBot : e.yBottom ?? tracksBot,
          _hdr: hdr,
        };
      });

      // Axis & Ticks
      if (geo.axis || isClock) {
        const rawAxis = geo.axis || {};
        let ticks = (rawAxis.ticks || []).map((t) => {
          const px = t.t !== undefined ? projectX(t.t, t.segment, !!t.prologue) : t.x;
          return { ...t, x: round(px ?? PLOT_LEFT) };
        });
        // Auto-generate uniform clock ticks if clock archetype didn't specify explicit ticks
        if (isClock && !ticks.length && clockProj) {
          const stepMaj = geo.clock.stepMajor || 120;
          const stepMin = geo.clock.stepMinor || 60;
          for (let tm = clockProj.t0; tm <= clockProj.t1 + 0.1; tm += stepMin) {
            const isMaj = Math.abs((tm - clockProj.t0) % stepMaj) < 0.5;
            ticks.push({
              x: clockProj.project(tm, false),
              t: tm,
              label: clockProj.formatTime(tm),
              major: isMaj,
            });
          }
        }
        const secondaryTicks = (rawAxis.secondaryTicks || []).map((t) => ({
          ...t,
          x: round((t.t !== undefined ? projectX(t.t, t.segment) : t.x) ?? PLOT_LEFT),
        }));
        axis = {
          y: isV2 ? axisY : rawAxis.y ?? axisY,
          xLeft: isClock && clockProj.hasPrologue ? clockProj.mainX0 : isV2 ? PLOT_LEFT : rawAxis.xLeft ?? PLOT_LEFT,
          xRight: isV2 ? PLOT_RIGHT : rawAxis.xRight ?? PLOT_RIGHT,
          label: rawAxis.label || "",
          ticks: declutterTicks(ticks, scaleBreaks),
          secondaryTicks: declutterTicks(secondaryTicks, scaleBreaks),
        };
      }

      // Tracks (or Regions for braid) — Density-Weighted Heights!
      const rawTracks = (isBraid && geo.regions?.length ? geo.regions : geo.tracks) || [];
      const rawEvents = geo.events || [];
      const rawSpans = geo.spans || [];
      const needsAutoY = isV2 && rawTracks.length > 0 && rawTracks.some((t) => t.yTop === undefined || t.yBottom === undefined || geo.autoLayout !== false);

      if (needsAutoY) {
        const evCountByTrack = new Map();
        for (const ev of rawEvents) {
          const k = ev.track || ev.region;
          evCountByTrack.set(k, (evCountByTrack.get(k) || 0) + 1);
        }
        const spCountByTrack = new Map();
        for (const sp of rawSpans) {
          spCountByTrack.set(sp.track, (spCountByTrack.get(sp.track) || 0) + 1);
        }
        let activeTracks = rawTracks;
        if (!isBraid && rawTracks.length > 1) {
          const nonEmpty = rawTracks.filter((tr) => (evCountByTrack.get(tr.id) || 0) > 0 || (spCountByTrack.get(tr.id) || 0) > 0);
          if (nonEmpty.length) activeTracks = nonEmpty;
        }
        const gap = activeTracks.length >= 6 ? 5 : 7;
        const availH = tracksBot - tracksTop - (activeTracks.length - 1) * gap;
        const weights = activeTracks.map((tr) => {
          const baseW = tr.weight > 0 ? tr.weight : 1.0;
          const evW = (evCountByTrack.get(tr.id) || 0) * 0.11;
          const spW = Math.min(3, spCountByTrack.get(tr.id) || 0) * 0.25;
          return baseW + evW + spW;
        });
        const wSum = weights.reduce((a, b) => a + b, 0) || 1;
        let cy = tracksTop;
        tracks = activeTracks.map((tr, i) => {
          const h = (availH * weights[i]) / wSum;
          const yt = round(cy);
          const yb = i === activeTracks.length - 1 ? tracksBot : round(cy + h);
          cy += h + gap;
          const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
          return {
            ...tr,
            _idx: i,
            xLeft: PLOT_LEFT,
            xRight: PLOT_RIGHT,
            yTop: yt,
            yBottom: yb,
            _railLabel: rail.lines,
            _railSub: rail.subLines,
            _railFontSize: rail.fontSize,
            _railTracking: rail.tracking,
          };
        });
      } else {
        tracks = rawTracks.map((tr, i) => {
          const rail = fitRailText(tr.label, tr.sublabel, RAIL_RIGHT - RAIL_LEFT - 18);
          return {
            ...tr,
            _idx: i,
            xLeft: isV2 ? PLOT_LEFT : tr.xLeft ?? PLOT_LEFT,
            xRight: isV2 ? PLOT_RIGHT : tr.xRight ?? PLOT_RIGHT,
            _railLabel: rail.lines,
            _railSub: rail.subLines,
            _railFontSize: rail.fontSize,
            _railTracking: rail.tracking,
          };
        });
      }

      const trackById = new Map(tracks.map((t) => [t.id, t]));

      // Spans — exact date projection + interval-packed non-overlapping sub-lanes!
      const spansByTrack = new Map(tracks.map((t) => [t.id, []]));
      for (let i = 0; i < rawSpans.length; i++) {
        const s = rawSpans[i];
        let sx0 = s.x0, sx1 = s.x1;
        let x0Early, x1Late;
        if (s.t0 !== undefined && s.t1 !== undefined) {
          const p0 = projectX(s.t0, s.segment, s.kind === "prologue");
          const p1 = projectX(s.t1, s.segment, s.kind === "prologue");
          if (p0 !== null && p1 !== null) {
            sx0 = Math.min(p0, p1);
            sx1 = Math.max(p0, p1, Math.min(p0, p1) + 8);
          }
          if (s.t0Range) x0Early = projectX(s.t0Range[0], s.segment);
          if (s.t1Range) x1Late = projectX(s.t1Range[1], s.segment);
        }
        const item = {
          ...s,
          _idx: i,
          x0: round(sx0 ?? PLOT_LEFT + 10),
          x1: round(Math.max((sx0 ?? PLOT_LEFT + 10) + 8, sx1 ?? PLOT_LEFT + 80)),
          x0Early: x0Early !== undefined && x0Early !== null ? round(Math.min(x0Early, sx0)) : undefined,
          x1Late: x1Late !== undefined && x1Late !== null ? round(Math.max(x1Late, sx1)) : undefined,
        };
        spans.push(item);
        const tr = trackById.get(s.track);
        if (tr) spansByTrack.get(tr.id).push(item);
      }

      for (const tr of tracks) {
        const spList = spansByTrack.get(tr.id) || [];
        const reservedSpanH = packTrackSpans(spList, tr, PLOT_LEFT, PLOT_RIGHT, scaleBreaks);
        tr._spanZoneH = reservedSpanH;
        const usableBot = Math.max(tr.yTop + 26, tr.yBottom - reservedSpanH);
        tr._spineY = round(tr.yTop + (usableBot - tr.yTop) * 0.52);
        for (const s of spList) obstacles.push(s._box);
      }

      // Events — exact monotonic projection + subtle vertical de-clumping for simultaneous events
      const evByTrack = new Map(tracks.map((t) => [t.id, []]));
      events = rawEvents.map((ev, idx) => {
        const tr = trackById.get(ev.track || ev.region) || null;
        let x = ev.at?.[0];
        let y = ev.at?.[1];
        if (ev.t !== undefined) {
          const px = projectX(ev.t, ev.segment, ev.era === "prologue" || ev.prologue);
          if (px !== null) x = px;
        }
        if (isV2 && tr) y = tr._spineY;
        else if (y === undefined && tr) y = tr._spineY;
        const xRange =
          ev.tRange && (scale || clockProj)
            ? [projectX(ev.tRange[0], ev.segment), projectX(ev.tRange[1], ev.segment)]
            : null;
        const xAlt = ev.tAlt !== undefined && (scale || clockProj) ? projectX(ev.tAlt, ev.segment) : null;
        const segXEnv = (() => {
          if (!scaleBreaks.length || x === undefined || x === null) return [PLOT_LEFT + 4, PLOT_RIGHT - 4];
          let lo = PLOT_LEFT + 4, hi = PLOT_RIGHT - 4;
          for (const br of scaleBreaks) {
            if (br.x === undefined) continue;
            if (br.x < x - 2) lo = Math.max(lo, br.x + 8);
            else if (br.x > x + 2) hi = Math.min(hi, br.x - 8);
          }
          return hi - lo >= 70 ? [lo, hi] : [PLOT_LEFT + 4, PLOT_RIGHT - 4];
        })();
        const item = {
          ...ev,
          _idx: idx,
          at: [round(x ?? PLOT_LEFT + 40), round(y ?? 480)],
          _xRange: xRange,
          _xAlt: xAlt,
          _trackObj: tr,
          _labelEnv: tr
            ? [segXEnv[0], Math.max(tracksTop + 2, tr.yTop + 2), segXEnv[1], Math.min(tracksBot - 2, tr.yBottom - (tr._spanZoneH || 0) - 2)]
            : plotBounds,
          _trackEnv: tr
            ? [PLOT_LEFT + 4, Math.max(tracksTop + 2, tr.yTop + 2), PLOT_RIGHT - 4, Math.min(tracksBot - 2, tr.yBottom - 2)]
            : plotBounds,
        };
        if (tr) evByTrack.get(tr.id).push(item);
        return item;
      });

      // Gently separate simultaneous/near-simultaneous events on the exact same track vertically
      for (const tr of tracks) {
        const list = (evByTrack.get(tr.id) || []).sort((a, b) => a.at[0] - b.at[0]);
        for (let i = 1; i < list.length; i++) {
          const prev = list[i - 1], cur = list[i];
          if (Math.abs(cur.at[0] - prev.at[0]) < 13 && Math.abs(cur.at[1] - prev.at[1]) < 12) {
            const availTop = tr.yTop + 14;
            const availBot = tr.yBottom - (tr._spanZoneH || 0) - 14;
            const shift = prev.at[1] <= tr._spineY ? 14 : -14;
            cur.at[1] = round(clamp(tr._spineY + shift, availTop, availBot));
          }
        }
      }

      // Archetype 2: Braid StoryFlow ribbons & sessions
      if (isBraid) {
        const res = layoutBraid(geo, scale, tracks, events, PLOT_LEFT, PLOT_RIGHT, tracksTop, tracksBot);
        ribbons = res.ribbons;
        sessions = res.sessions;
      }

      // Archetype 3: Clock vertical synchrony pillars
      if (isClock && geo.synchronies?.length && clockProj) {
        synchronies = geo.synchronies.map((sy, idx) => {
          const x = clockProj.project(sy.t, false);
          const trs = (sy.tracks || []).map((tid) => trackById.get(tid)).filter(Boolean);
          const y0 = trs.length ? Math.min(...trs.map((t) => t._spineY)) : tracksTop + 10;
          const y1 = trs.length ? Math.max(...trs.map((t) => t._spineY)) : tracksBot - 10;
          return { ...sy, _idx: idx, x, y0: round(y0), y1: round(y1) };
        });
      }
    }

    // ── Links, Highway Routing & Adjacency Graph ──
    const trackById = new Map(tracks.map((t) => [t.id, t]));
    const eventById = new Map(events.map((e) => [e.id, e]));
    const diagramStops = new Set(events.map((e) => e.name));
    const adjById = new Map(events.map((e) => [e.id, { links: [], out: [], in: [] }]));

    const rawLinks = (geo.links || [])
      .map((l, idx) => {
        const fromEv = eventById.get(l.from);
        const toEv = eventById.get(l.to);
        if (!fromEv || !toEv) return null;
        return { ...l, _idx: idx, fromEv, toEv };
      })
      .filter(Boolean);

    if (archetype === "cycle" && channels) {
      const { inlineLinks } = routeCycleHighways(rawLinks, channels.top, channels.bottom);
      for (const l of inlineLinks) {
        Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l));
      }
      links = rawLinks;
    } else {
      links = rawLinks.map((l) => Object.assign(l, computeInlineLinkGeom(l.fromEv, l.toEv, l)));
    }

    for (const l of links) {
      const a = adjById.get(l.fromEv.id);
      const b = adjById.get(l.toEv.id);
      if (a) {
        a.links.push(l);
        a.out.push(l);
      }
      if (b && l.toEv.id !== l.fromEv.id) {
        b.links.push(l);
        b.in.push(l);
      }
      l.fromEv._degree = (l.fromEv._degree || 0) + 1;
      l.toEv._degree = (l.toEv._degree || 0) + 1;
    }

    // Annotations
    const annotations = (geo.annotations || []).map((a) => {
      const width = a.width ?? 195;
      const lines = wrapMultiLine(a.text, width - 16, 8.0);
      const h = (a.title ? 16 : 6) + lines.length * 10.2 + 8;
      obstacles.push([a.at[0] - 2, a.at[1] - 2, a.at[0] + width + 2, a.at[1] + h + 2]);
      return { ...a, width, h, lines };
    });

    const geom = {
      archetype,
      isV2,
      railLeft: RAIL_LEFT,
      railRight: RAIL_RIGHT,
      plotLeft: PLOT_LEFT,
      plotRight: PLOT_RIGHT,
      cartouche: geo.cartouche || null,
      calendar: geo.calendar || "",
      axis,
      secondaryAxes,
      scaleBreaks,
      eras,
      tracks,
      trackById,
      spans,
      events,
      eventById,
      links,
      ribbons,
      sessions,
      synchronies,
      correspondences,
      channels,
      clockMeta,
      warpMeta,
      storyCurve,
      annotations,
      diagramStops,
      adjById,
      roadGeoms: [],
      laneGeoms: [],
      lineGeoms: [],
      peaks: [],
      trees: [],
    };
    populateSoftObstaclesAndPlaceLabels(geom, obstacles, plotBounds, geo.chronology);
    return attachProjectorsAndStops(geom, geo, null, {
      scale: scale || warpMeta?.xScale || warpMeta?.scaleB || null,
      isDynamic: false,
      dynKey: "",
      isRefitted: false,
    });
  }

  return {
    prepare,
    markSign,
    REST_TYPE,
    MAJOR_TYPE,
    normalizeDynamicView,
    dynamicViewKey,
    describeControls,
    samplePlayhead,
    buildDilationMap,
    detectCausalLoops,
    tightenScale,
    measureText,
    wrapBalanced,
    wrapMultiLine,
    fitColumnHeader,
    axisCaption,
    annotationType,
    createScale,
    createBoxGrid,
  };
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTimelineLayout;
