// Shared pure deterministic Timeline v2 layout engine (zero DOM dependencies).
// Consumed by engine/geography.js (build-time coordinate projection & validation),
// atlas/render/timeline.js (SVG export), and atlas/canvas/timeline.js (60fps Canvas2D)
// to guarantee 100% pixel-identical parity across all 5 archetypes:
//   chronicle | braid | clock | warp (dilation & narrative) | cycle
const AtlasTimelineLayout = ((base) => {
  const { round, world } = base;

  const NARROW = "ilI1|.,:;'!jtfr()[] /·`–-";
  const WIDE = "MWmw@#%&QGODÆŒ";

  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }

  function measureText(str, fontSize, { bold = false, italic = false, tracking = 0 } = {}) {
    if (!str) return 0;
    const s = String(str);
    let u = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (NARROW.includes(ch)) u += 0.56;
      else if (WIDE.includes(ch)) u += 1.32;
      else if (ch >= "A" && ch <= "Z") u += 1.12;
      else u += 0.96;
    }
    const wt = bold ? 1.05 : 1.0;
    const it = italic ? 0.98 : 1.0;
    return u * fontSize * 0.54 * wt * it + Math.max(0, s.length - 1) * tracking;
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

  // ── 32u Uniform Spatial Hash Grid (O(1) AABB overlap queries) ──
  function createBoxGrid(cellSize = 32) {
    const cells = new Map();
    const boxes = [];
    const keyOf = (cx, cy) => cx * 256 + cy;

    function add(b) {
      if (!b || b[2] <= b[0] || b[3] <= b[1]) return;
      boxes.push(b);
      const x0 = Math.floor(b[0] / cellSize), x1 = Math.floor(b[2] / cellSize);
      const y0 = Math.floor(b[1] / cellSize), y1 = Math.floor(b[3] / cellSize);
      for (let cx = x0; cx <= x1; cx++) {
        for (let cy = y0; cy <= y1; cy++) {
          const k = keyOf(cx, cy);
          let arr = cells.get(k);
          if (!arr) {
            arr = [];
            cells.set(k, arr);
          }
          arr.push(b);
        }
      }
    }

    function hasOverlap(b, pad = 0) {
      const bx0 = b[0] - pad, by0 = b[1] - pad, bx1 = b[2] + pad, by1 = b[3] + pad;
      const x0 = Math.floor(bx0 / cellSize), x1 = Math.floor(bx1 / cellSize);
      const y0 = Math.floor(by0 / cellSize), y1 = Math.floor(by1 / cellSize);
      for (let cx = x0; cx <= x1; cx++) {
        for (let cy = y0; cy <= y1; cy++) {
          const arr = cells.get(keyOf(cx, cy));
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

  // Weighted soft-obstacle spatial grid (ribbons, curves, risers, sync beams, portal chords, scale breaks)
  function createSoftGrid(cellSize = 32) {
    const cells = new Map();
    const boxes = [];
    const seen = [];
    let stamp = 0;
    const keyOf = (cx, cy) => cx * 256 + cy;

    function add(x0, y0, x1, y1, weight = 100) {
      if (x1 <= x0 || y1 <= y0) return;
      const idx = boxes.length;
      boxes.push([x0, y0, x1, y1, weight]);
      seen.push(0);
      const gx0 = Math.floor(x0 / cellSize), gx1 = Math.floor(x1 / cellSize);
      const gy0 = Math.floor(y0 / cellSize), gy1 = Math.floor(y1 / cellSize);
      for (let cx = gx0; cx <= gx1; cx++) {
        for (let cy = gy0; cy <= gy1; cy++) {
          const k = keyOf(cx, cy);
          let arr = cells.get(k);
          if (!arr) {
            arr = [];
            cells.set(k, arr);
          }
          arr.push(idx);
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
      const gx0 = Math.floor(bx0 / cellSize), gx1 = Math.floor(bx1 / cellSize);
      const gy0 = Math.floor(by0 / cellSize), gy1 = Math.floor(by1 / cellSize);
      let total = 0;
      for (let cx = gx0; cx <= gx1; cx++) {
        for (let cy = gy0; cy <= gy1; cy++) {
          const arr = cells.get(keyOf(cx, cy));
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

    return { add, addPolyline, penalty };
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

  // ── Piecewise-Linear / Log Monotonic Scale Projector X(t) or Y(t) ──
  function createScale(spec, defaultStart = 160, defaultEnd = 1368, invert = false) {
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
    const minSegW = Math.min(64, avail / rawSegs.length);
    let widths = rawSegs.map((g) => Math.max(minSegW, (avail * (g.weight > 0 ? g.weight : 1)) / totalW));
    const wSum = widths.reduce((a, b) => a + b, 0) || 1;
    widths = widths.map((w) => (w / wSum) * avail);

    const segments = [];
    const breaks = [];
    const byId = new Map();
    let cursor = x0;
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
      cursor += segW;
      if (g.breakAfter && i < rawSegs.length - 1) {
        breaks.push({
          x: round(cursor + breakGap / 2),
          x0: round(cursor),
          x1: round(cursor + breakGap),
          afterId: seg.id || String(i),
        });
        cursor += breakGap;
      }
    }

    function mapInSeg(seg, t) {
      const span = seg.t1 - seg.t0;
      if (Math.abs(span) < 1e-9) return seg.p0;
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
      // Alternate dates and uncertainty intervals may cross an era boundary.
      // Prefer the named era for shared endpoints or overlapping calendars.
      const preferred = byId.get(segId);
      if (preferred && t >= Math.min(preferred.t0, preferred.t1) && t <= Math.max(preferred.t0, preferred.t1))
        return mapInSeg(preferred, t);
      for (const seg of segments) {
        const lo = Math.min(seg.t0, seg.t1), hi = Math.max(seg.t0, seg.t1);
        if (t >= lo - 1e-6 && t <= hi + 1e-6) return mapInSeg(seg, t);
      }
      // Nearest segment boundary fallback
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

    return {
      xLeft: x0,
      xRight: x1,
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
    };
  }

  // ── Clock Uniform Linear Projector (with optional Prologue Margin) ──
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
    const span = Math.max(1, t1 - t0);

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

  // ── 4-Stage Deterministic 2D Anti-Collision Event Label & Stem Placer (Curve/Ribbon/Riser-Aware + Strict Track Bounds) ──
  function placeEventLabels(events, obstacles, plotBounds, linkSegments, softGrid = null) {
    const hardGrid = createBoxGrid(32);
    const labelGrid = createBoxGrid(32);
    const stems = [];

    for (const ob of obstacles) hardGrid.add(ob);
    for (const ev of events) {
      const r = (ev.major ? 6.5 : 4.8) + 3;
      hardGrid.add([ev.at[0] - r, ev.at[1] - r, ev.at[0] + r, ev.at[1] + r]);
    }

    const ordered = [...events].sort(
      (a, b) => (b.major ? 1 : 0) - (a.major ? 1 : 0) || (b._degree || 0) - (a._degree || 0) || a.at[0] - b.at[0],
    );

    const DY_TIERS = [-12, 14, -26, 28, -42, 44, -58, 60, -76, 78, -94, 96];
    const DX_NUDGE = [0, 14, -14, 28, -28, 48, -48, 74, -74, 108, -108, 148, -148];
    const PAD = 2.5;
    const unresolved = [];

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
      if (choice.stem) stems.push(choice.stem);
    }

    function measureLabel(ev, scale = 1, singleLine = false) {
      const fontSize = Math.max(8.2, round((ev.major ? 9.4 : 8.6) * scale));
      const lineH = round(fontSize + 1.3);
      const dateSize = Math.max(8.0, round(8.3 * scale));
      const maxW = singleLine ? 420 : (ev.major ? 154 : 138) * Math.max(0.86, scale);
      const lines = singleLine ? [String(ev.name || "").trim()] : wrapBalanced(ev.name, maxW, fontSize, { bold: !!ev.major });
      const textW = Math.max(
        ...lines.map((l) => measureText(l, fontSize, { bold: !!ev.major })),
        ev.date ? measureText(ev.date, dateSize, { italic: true }) : 0,
      );
      const boxW = textW + PAD * 2;
      const boxH = lines.length * lineH + (ev.date ? dateSize + 2.2 : 0) + PAD * 2;
      return { fontSize, lineH, dateSize, lines, textW, boxW, boxH };
    }

    function tryPlace(ev, env, scale = 1) {
      const [ex, ey] = ev.at;
      const r = ev.major ? 6.5 : 4.8;
      const m = measureLabel(ev, scale);
      const cands = [
        { dx: 0, dy: -12, align: "middle", above: true, tier: 0 },
        { dx: 0, dy: 14, align: "middle", above: false, tier: 0 },
        { dx: r + 7, dy: -m.boxH / 2, align: "start", above: null, tier: 0.25 },
        { dx: -(r + 7), dy: -m.boxH / 2, align: "end", above: null, tier: 0.35 },
        // Immediate off-axis side-above / side-below slots (dodge vertical risers, sync pillars & steep ribbons!)
        { dx: r + 7, dy: -11, align: "start", above: true, tier: 0.35 },
        { dx: -(r + 7), dy: -11, align: "end", above: true, tier: 0.4 },
        { dx: r + 7, dy: 13, align: "start", above: false, tier: 0.35 },
        { dx: -(r + 7), dy: 13, align: "end", above: false, tier: 0.4 },
      ];
      for (const dx of [18, -18, 34, -34, 58, -58, 88, -88, 124, -124]) {
        const align = dx > 0 ? "start" : "end";
        cands.push({ dx, dy: -12, align, above: true, tier: 0.65 });
        cands.push({ dx, dy: 14, align, above: false, tier: 0.65 });
        cands.push({ dx, dy: -m.boxH / 2, align, above: null, tier: 0.75 });
      }
      for (let ti = 2; ti < DY_TIERS.length; ti++) {
        const dy = DY_TIERS[ti];
        const above = dy < 0;
        for (const dx of DX_NUDGE) {
          const align = dx > 12 ? "start" : dx < -12 ? "end" : "middle";
          cands.push({ dx, dy, align, above, tier: Math.floor(ti / 2) });
        }
      }

      let best = null;
      for (const c of cands) {
        const minLx = c.align === "middle" ? env[0] + m.boxW / 2 : c.align === "end" ? env[0] + m.boxW : env[0];
        const maxLx = c.align === "middle" ? env[2] - m.boxW / 2 : c.align === "start" ? env[2] - m.boxW : env[2];
        if (minLx > maxLx) continue;
        const lx = clamp(ex + c.dx, minLx, maxLx);
        const x0 = c.align === "start" ? lx - PAD : c.align === "end" ? lx - m.textW - PAD : lx - m.textW / 2 - PAD;
        const x1 = x0 + m.boxW;
        const y0 = c.above === true ? ey + c.dy - m.boxH + PAD : c.above === false ? ey + c.dy - PAD : ey + c.dy;
        const y1 = y0 + m.boxH;
        if (x0 < env[0] || x1 > env[2] || y0 < env[1] || y1 > env[3]) continue;
        const box = [x0, y0, x1, y1];
        if (labelGrid.hasOverlap(box, 1.5) || hardGrid.hasOverlap(box, 1)) continue;

        const softPen = softGrid ? softGrid.penalty(box) : 0;
        const stem = buildLeaderStem(ex, ey, r, box, c.above);
        const stemCross = stem ? polylineCrossesList(stem, stems) : 0;
        const linkCross = stem ? polylineCrossesList(stem, linkSegments) : 0;
        const actualDx = lx - ex;
        const wanderPen = Math.abs(actualDx) > 95 ? (Math.abs(actualDx) - 95) * 2.5 : 0;
        const cost = Math.abs(c.dy) + Math.abs(actualDx) * 2.0 + wanderPen + stemCross * 120 + linkCross * 12 + c.tier * 6 + softPen;
        if (!best || cost < best.cost) {
          best = { lx, y0, box, align: c.align, ...m, stem, cost, softPen };
          if (cost < 17 && stemCross === 0 && softPen === 0) break;
        }
      }
      return best;
    }

    // Stage 2: Scoped to track+segment envelope at 100% font size
    for (const ev of ordered) {
      const env = ev._labelEnv || plotBounds;
      const best = tryPlace(ev, env, 1);
      if (best) commit(ev, best);
      else unresolved.push(ev);
    }

    // Stage 3: Relax horizontally & within parent track ONLY (NEVER cross track yTop/yBottom borders!)
    const stillUnresolved = [];
    for (const ev of unresolved) {
      const segEnv = ev._labelEnv || plotBounds;
      const trackEnv = ev._trackEnv || plotBounds;
      let best = tryPlace(ev, segEnv, 0.90);
      if (!best) best = tryPlace(ev, trackEnv, 0.96);
      if (!best) best = tryPlace(ev, trackEnv, 0.88);
      if (best) commit(ev, best);
      else stillUnresolved.push(ev);
    }

    // Stage 4: Guaranteed zero-overlap shelf scan strictly inside parent track first (trying wrapped + single-line), never leaking across tracks!
    stillUnresolved.sort((a, b) => a.at[0] - b.at[0]);
    for (const ev of stillUnresolved) {
      const [ex, ey] = ev.at;
      const trackEnv = ev._trackEnv || plotBounds;
      let placed = null;

      const scanInEnv = (env, m) => {
        const minY = env[1];
        const maxY = env[3] - m.boxH;
        if (maxY < minY) return null;
        const yCandidates = [];
        const baseAbove = clamp(ey - m.boxH - 8, minY, maxY);
        const baseBelow = clamp(ey + 8, minY, maxY);
        yCandidates.push(baseAbove, baseBelow);
        for (let y = minY; y <= maxY; y += 3) yCandidates.push(y);
        yCandidates.sort((a, b) => Math.abs(a + m.boxH / 2 - ey) - Math.abs(b + m.boxH / 2 - ey));
        let bestCand = null;
        for (const y0 of yCandidates) {
          for (let dx = 0; dx <= 640; dx += 10) {
            for (const dir of dx === 0 ? [1] : [1, -1]) {
              const x0 = clamp(ex + dx * dir - m.boxW / 2, env[0], env[2] - m.boxW);
              const box = [x0, y0, x0 + m.boxW, y0 + m.boxH];
              if (!labelGrid.hasOverlap(box, 1) && !hardGrid.hasOverlap(box, 0.5)) {
                const softPen = softGrid ? softGrid.penalty(box) : 0;
                const distCost = Math.abs(y0 + m.boxH / 2 - ey) + Math.abs(x0 + m.boxW / 2 - ex) * 1.4;
                const sc = distCost + softPen;
                if (!bestCand || sc < bestCand.sc) {
                  const above = y0 + m.boxH < ey ? true : y0 > ey ? false : null;
                  const stem = buildLeaderStem(ex, ey, ev.major ? 6.5 : 4.8, box, above);
                  bestCand = { lx: x0 + m.boxW / 2, y0, box, align: "middle", ...m, stem, sc };
                  if (softPen === 0 && distCost < 80) return bestCand;
                }
              }
            }
          }
        }
        return bestCand;
      };

      const mWrap = measureLabel(ev, 0.86, false);
      const mSingle = measureLabel(ev, 0.86, true);
      placed = scanInEnv(trackEnv, mWrap) || scanInEnv(trackEnv, mSingle);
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

  // ── StoryFlow 4-Stage Layout for `braid` Archetype ──
  function layoutBraid(geo, scale, regions, events, plotLeft, plotRight, yTop, yBot) {
    const rawRibbons = geo.ribbons || [];
    const rawSessions = geo.sessions || [];
    const regById = new Map(regions.map((r) => [r.id, r]));

    // 1. Project sessions onto X (strictly monotonic cx inside segment; trim pill half-widths so consecutive transitions flow forward!)
    const sessions = rawSessions.map((s, idx) => {
      const rx0 = s.t0 !== undefined && scale ? scale.project(s.t0, s.segment) : s.x0 ?? plotLeft + 80;
      const rx1 = s.t1 !== undefined && scale ? scale.project(s.t1, s.segment) : s.x1 ?? rx0 + 22;
      const seg = s.segment && scale?.byId?.get(s.segment);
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
          let enter = s.x0;
          if (previous && previous.x > enter) {
            const gap = (s.cx - previous.session.cx) / 3;
            previous.x = Math.min(previous.x, round(previous.session.cx + gap));
            enter = Math.max(enter, round(s.cx - gap));
          }
          wp.push({ x: enter, y, session: s });
          wp.push({ x: s.x1, y, session: s });
        }
      });
    }

    // 4. Construct smooth, laterally-staggered horizontal-tangent cubic Bézier S-ribbons
    const fullWpsByRibbon = rawRibbons.map((r, idx) => {
      const wp = waypointsByRibbon.get(r.id) || [];
      const fallbackReg = regById.get(r.region) || regions[idx % Math.max(1, regions.length)];
      const fallbackY = fallbackReg
        ? round(fallbackReg.yTop + 26 + ((idx % 4) * (fallbackReg.yBottom - fallbackReg.yTop - 52)) / 3)
        : round(yTop + ((idx + 1) / (rawRibbons.length + 1)) * (yBot - yTop));
      const xStart = r.tStart !== undefined && scale ? scale.project(r.tStart, r.segment) : wp[0]?.x ?? plotLeft + 24;
      const xEnd = r.tEnd !== undefined && scale ? scale.project(r.tEnd, r.segment) : wp[wp.length - 1]?.x ?? plotRight - 24;

      const fullWp = [];
      if (!wp.length) {
        fullWp.push({ x: xStart, y: fallbackY });
        fullWp.push({ x: xEnd, y: fallbackY });
      } else {
        if (xStart < wp[0].x - 10) fullWp.push({ x: xStart, y: wp[0].y });
        for (const p of wp) fullWp.push(p);
        if (xEnd > wp[wp.length - 1].x + 10) fullWp.push({ x: xEnd, y: wp[wp.length - 1].y });
      }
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
        d,
        pts,
        startPt,
        endPt,
        startTag: { x: startTagX, y: startPt[1] - 4, align: startAlign, w: lblW },
        endTag: { x: endTagX, y: endPt[1] - 4, align: endAlign, w: lblW },
      };
    });

    // De-collide ribbon start tags so simultaneous character starts (e.g. Bilbo / Sam / Frodo) never overlap!
    const tagGrid = createBoxGrid(32);
    for (const rb of ribbons) {
      const baseX = rb.startTag.x;
      const baseY = rb.startTag.y;
      const w = rb.startTag.w;
      const al = rb.startTag.align;
      let placedY = baseY;
      for (const dy of [0, -11, 11, -22, 22, -33, 33]) {
        const cy = clamp(baseY + dy, yTop + 12, yBot - 6);
        const bx0 = al === "end" ? baseX - w - 2 : baseX - 2;
        const box = [bx0, cy - 9, bx0 + w + 4, cy + 3];
        if (!tagGrid.hasOverlap(box, 1.5)) {
          placedY = round(cy);
          tagGrid.add(box);
          break;
        }
      }
      rb.startTag.y = placedY;
    }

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
  function routeCycleHighways(links, topBounds, botBounds) {
    const topLinks = [];
    const botLinks = [];
    const inlineLinks = [];

    for (const l of links) {
      const dx = l.toEv.at[0] - l.fromEv.at[0];
      const isJump =
        l.kind === "time-jump" ||
        l.kind === "time-loop" ||
        l.kind === "bootstrap" ||
        l.kind === "retrograde" ||
        l.kind === "hibernation";
      if (l.channel === "top") {
        topLinks.push(l);
      } else if (l.channel === "bottom") {
        botLinks.push(l);
      } else if (l.channel === "inline") {
        inlineLinks.push(l);
      } else if (isJump && dx < -12) {
        topLinks.push(l);
      } else if ((isJump || l.kind === "world-hop") && Math.abs(dx) > 150) {
        botLinks.push(l);
      } else {
        inlineLinks.push(l);
      }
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

    packChannel(topLinks, topBounds[1], topBounds[0], riserCountTop, true);
    packChannel(botLinks, botBounds[0], botBounds[1], riserCountBot, false);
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

  // ── Master `prepare(geo)` Entry Point (All 5 Archetypes + Legacy Compatibility) ──
  function prepare(geo) {
    const archetype = geo.archetype || "chronicle";
    const isV2 = Boolean(geo.scale || geo.clock || geo.warp || geo.archetype);
    const RAIL_LEFT = 24;
    const RAIL_RIGHT = 152;
    const PLOT_LEFT = isV2 ? 160 : 24;
    const PLOT_RIGHT = isV2 ? 1368 : 1376;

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

      const layoutTrackBand = (list, y0, y1, axisTag) => {
        if (!list.length) return;
        const h = (y1 - y0 - (list.length - 1) * 6) / list.length;
        list.forEach((tr, i) => {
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

      events = (geo.events || []).map((ev, idx) => {
        const tr = trackById.get(ev.track) || tracks[0];
        const sc = tr?._axisTag === "A" ? scaleA : scaleB;
        const x = ev.t !== undefined && sc ? sc.project(ev.t, ev.segment) : ev.at?.[0] ?? PLOT_LEFT + 40;
        const y = tr ? tr._spineY : ev.at?.[1] ?? 200;
        const xRange = ev.tRange && sc ? [sc.project(ev.tRange[0], ev.segment), sc.project(ev.tRange[1], ev.segment)] : null;
        const xAlt = ev.tAlt !== undefined && sc ? sc.project(ev.tAlt, ev.segment) : null;
        const tEnv = tr ? [PLOT_LEFT + 4, tr.yTop + 2, PLOT_RIGHT - 4, tr.yBottom - 2] : plotBounds;
        return {
          ...ev,
          _idx: idx,
          at: [round(x), round(y)],
          _xRange: xRange,
          _xAlt: xAlt,
          _trackObj: tr,
          _labelEnv: tEnv,
          _trackEnv: tEnv,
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
        const topH = geo.cycle?.topChannelHeight ?? 102;
        const botH = geo.cycle?.bottomChannelHeight ?? 104;
        const topStart = 74;
        const topEnd = topStart + topH;
        eraTop = topEnd + 4;
        eraBot = eraTop + 26;
        axisY = eraBot + 16;
        tracksTop = axisY + 18;
        tracksBot = 922 - botH - 8;
        channels = {
          top: [topStart, topEnd],
          bottom: [tracksBot + 8, 922],
          period: geo.cycle?.period ?? null,
          closedLoop: !!geo.cycle?.closedLoop,
        };
        obstacles.push([0, topStart, 1400, tracksTop - 2]);
        obstacles.push([0, tracksBot + 6, 1400, 960]);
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
        const gap = rawTracks.length >= 6 ? 5 : 7;
        const availH = tracksBot - tracksTop - (rawTracks.length - 1) * gap;
        const weights = rawTracks.map((tr) => {
          const baseW = tr.weight > 0 ? tr.weight : 1.0;
          const evW = (evCountByTrack.get(tr.id) || 0) * 0.11;
          const spW = Math.min(3, spCountByTrack.get(tr.id) || 0) * 0.25;
          return baseW + evW + spW;
        });
        const wSum = weights.reduce((a, b) => a + b, 0) || 1;
        let cy = tracksTop;
        tracks = rawTracks.map((tr, i) => {
          const h = (availH * weights[i]) / wSum;
          const yt = round(cy);
          const yb = i === rawTracks.length - 1 ? tracksBot : round(cy + h);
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
        for (const rb of ribbons) {
          // Register start/end ribbon tags as soft obstacles so event labels don't sit on ribbon names
          const sx0 = rb.startTag.align === "end" ? rb.startTag.x - rb.startTag.w - 2 : rb.startTag.x - 2;
          obstacles.push([sx0, rb.startTag.y - 9, sx0 + rb.startTag.w + 4, rb.startTag.y + 3]);
          const ex0 = rb.endTag.align === "end" ? rb.endTag.x - rb.endTag.w - 2 : rb.endTag.x - 2;
          obstacles.push([ex0, rb.endTag.y - 9, ex0 + rb.endTag.w + 4, rb.endTag.y + 3]);
        }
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

    // ── Seed Curve-, Ribbon-, Riser-, Sync-, & Portal-Aware Soft Obstacles before 4-Stage Label Placement ──
    const softGrid = createSoftGrid(32);

    // 1. Scale-break vertical veils & narrative horizontal breaks
    for (const br of scaleBreaks || []) {
      if (br.x !== undefined) softGrid.add(br.x - 8, plotBounds[1], br.x + 8, plotBounds[3], 170);
    }
    for (const sax of secondaryAxes || []) {
      for (const br of sax.breaks || []) {
        if (br.x !== undefined) softGrid.add(br.x - 8, plotBounds[1], br.x + 8, plotBounds[3], 170);
      }
    }
    if (warpMeta?.mode === "narrative") {
      for (const yb of warpMeta.yBreaks || []) {
        if (yb.y !== undefined) softGrid.add(PLOT_LEFT, yb.y - 7, PLOT_RIGHT, yb.y + 7, 150);
      }
      for (const seg of storyCurve || []) {
        if (seg.pts) softGrid.addPolyline(seg.pts, 3.5, 210, 11);
      }
    }

    // 2. StoryFlow braid ribbons (emphasize steep vertical transition segments while keeping immediate session margins clean!)
    for (const s of sessions || []) {
      if ((s.members?.length || 0) >= 2 && s._box) {
        softGrid.add(s._box[0], s._box[1], s._box[2], s._box[3], 65);
      }
    }
    const sessionCenters = (sessions || []).map((s) => [s.cx, s.cy]);
    for (const rb of ribbons || []) {
      const rpts = rb.pts;
      if (!rpts || rpts.length < 2) continue;
      for (let i = 1; i < rpts.length; i++) {
        const a = rpts[i - 1], b = rpts[i];
        const mx = (a[0] + b[0]) * 0.5, my = (a[1] + b[1]) * 0.5;
        // Don't penalize the immediate 13px halo around session dots so labels can sit cleanly right above/below their own session!
        let nearSession = false;
        for (let si = 0; si < sessionCenters.length; si++) {
          const sc = sessionCenters[si];
          if (Math.hypot(mx - sc[0], my - sc[1]) < 13) {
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

    // 3. Clock synchrony pillars & major chimes
    for (const sy of synchronies || []) {
      softGrid.add(sy.x - 3.5, sy.y0 + 10, sy.x + 3.5, sy.y1 - 10, 190);
    }
    for (const ch of clockMeta?.chimes || []) {
      if (ch.major) softGrid.add(ch.x - 2.5, clockMeta.phaseBot, ch.x + 2.5, 920, 85);
    }

    // 4. Warp dilation portal chords
    for (const cw of correspondences || []) {
      if (cw.kind === "portal" && cw.pts) softGrid.addPolyline(cw.pts, 3.5, 190, 12);
    }

    // 5. Cycle highway vertical risers & inline temporal/causal links
    for (const l of links || []) {
      if (l._highway && l.pts && l.pts.length >= 2) {
        const pStart = l.pts[0], pEnd = l.pts[l.pts.length - 1];
        const yBus = l._yBus;
        if (yBus !== undefined) {
          const syTop = Math.min(pStart[1], yBus), syBot = Math.max(pStart[1], yBus);
          const eyTop = Math.min(pEnd[1], yBus), eyBot = Math.max(pEnd[1], yBus);
          if (syBot - syTop > 14) {
            const trimStart = l._highway === "top" ? [syTop, syBot - 10] : [syTop + 10, syBot];
            softGrid.add(pStart[0] - 3.5, trimStart[0], pStart[0] + 3.5, trimStart[1], 195);
          }
          if (eyBot - eyTop > 14) {
            const trimEnd = l._highway === "top" ? [eyTop, eyBot - 10] : [eyTop + 10, eyBot];
            softGrid.add(pEnd[0] - 3.5, trimEnd[0], pEnd[0] + 3.5, trimEnd[1], 195);
          }
        }
      } else if (l.pts && l.pts.length >= 2) {
        const wt = l.kind === "causal" || l.kind === "foreshadow" ? 55 : 115;
        softGrid.addPolyline(l.pts, 2.8, wt, 13);
      }
    }

    // ── Run 4-Stage 2D Anti-Collision Label Placer across ALL events! ──
    const linkSegments = links.map((l) => l.pts).filter((p) => p && p.length >= 2);
    placeEventLabels(events, obstacles, plotBounds, linkSegments, softGrid);

    return {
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
  }

  return {
    prepare,
    measureText,
    wrapBalanced,
    wrapMultiLine,
    fitColumnHeader,
    createScale,
    createBoxGrid,
  };
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTimelineLayout;
