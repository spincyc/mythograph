const AtlasTerrain = ((base) => {
  const {
    boundaryCurve,
    buildEdgeIndex,
    buildPolyMask,
    catmullRomCubics,
    closestOnEdgeIndex,
    closestOnPoly,
    contains,
    cubicsToPath,
    group,
    maskTest,
    organicPoints,
    panelCells,
    path,
    pointsToPath,
    polyBox,
    random,
    rect,
    repeat,
    round,
    sampleCubics,
    smoothPolyPath,
    use,
    world,
  } = base;
  const overlaysMod = typeof module !== "undefined" ? require("./overlays") : null;
  const getOverlays = () => overlaysMod || (typeof AtlasOverlays !== "undefined" ? AtlasOverlays : null);

  function snapEndpoint(pt, prev, coastEdgeIdx, lakeEdgeIdx, edgeOut) {
    let bestDist = Infinity, bestX = 0, bestY = 0, bestPush = 0;
    if (coastEdgeIdx && closestOnEdgeIndex(coastEdgeIdx, pt[0], pt[1], 13, edgeOut)) {
      bestDist = Math.sqrt(edgeOut.d2);
      bestX = edgeOut.qx;
      bestY = edgeOut.qy;
      bestPush = 2.5;
    }
    if (lakeEdgeIdx && closestOnEdgeIndex(lakeEdgeIdx, pt[0], pt[1], 9, edgeOut)) {
      const d = Math.sqrt(edgeOut.d2);
      if (d < bestDist) {
        bestDist = d;
        bestX = edgeOut.qx;
        bestY = edgeOut.qy;
        bestPush = 1.5;
      }
    }
    if (bestDist === Infinity) return null;
    const dx = bestX - pt[0], dy = bestY - pt[1];
    const d = Math.hypot(dx, dy);
    if (d < 0.25) {
      const vx = pt[0] - prev[0], vy = pt[1] - prev[1];
      const vl = Math.hypot(vx, vy) || 1;
      return [pt[0] + (vx / vl) * bestPush, pt[1] + (vy / vl) * bestPush];
    }
    return [bestX + (dx / d) * bestPush, bestY + (dy / d) * bestPush];
  }

  function polyLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return len;
  }

  function splitTaper(pts) {
    const total = polyLength(pts);
    if (total < 35 || pts.length < 3) return [pts, null, null];
    const cut1 = total * 0.34, cut2 = total * 0.7;
    const parts = [[pts[0]], [], []];
    let acc = 0, tier = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const seg = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (tier === 0 && acc + seg >= cut1) {
        const t = seg > 1e-6 ? (cut1 - acc) / seg : 1;
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        parts[0].push(m);
        parts[1].push(m);
        tier = 1;
      }
      if (tier === 1 && acc + seg >= cut2) {
        const t = seg > 1e-6 ? (cut2 - acc) / seg : 1;
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        parts[1].push(m);
        parts[2].push(m);
        tier = 2;
      }
      parts[tier].push(b);
      acc += seg;
    }
    return parts.map((p) => (p.length >= 2 ? p : null));
  }

  function mergeSortedByY(arrays) {
    const nonEmpty = arrays.filter((a) => a && a.length);
    if (!nonEmpty.length) return [];
    if (nonEmpty.length === 1) return nonEmpty[0];
    let acc = nonEmpty[0];
    for (let k = 1; k < nonEmpty.length; k++) {
      const b = nonEmpty[k];
      const out = new Array(acc.length + b.length);
      let i = 0, j = 0, o = 0;
      while (i < acc.length && j < b.length) {
        out[o++] = acc[i][1] <= b[j][1] ? acc[i++] : b[j++];
      }
      while (i < acc.length) out[o++] = acc[i++];
      while (j < b.length) out[o++] = b[j++];
      acc = out;
    }
    return acc;
  }

  function hasBboxOverlap(boxes, idx) {
    const b = boxes[idx];
    for (let j = 0; j < boxes.length; j++) {
      if (j === idx) continue;
      const o = boxes[j];
      if (b[0] <= o[2] && b[2] >= o[0] && b[1] <= o[3] && b[3] >= o[1]) return true;
    }
    return false;
  }

  // Generate one deterministic LOD tier of mountain peaks with O(1) bitmask + local edge-index lake clearance.
  function generatePeaksLod(ridges, scale, lod, hasCoast, coastMask, lakeMask, lakeEdgeIdx, edgeOut) {
    const seed = lod === 0 ? 70 : lod === 1 ? 701 : 702;
    const peakRand = random(seed);
    const out = [];
    const lakePeakClear = 10.5 * scale;

    function pushPeak(px, py, sz, kind) {
      if (hasCoast && !maskTest(coastMask, px, py)) return;
      if (lakeMask) {
        if (maskTest(lakeMask, px, py)) return;
        if (maskTest(lakeMask, px, py - 14 * sz)) return;
        if (closestOnEdgeIndex(lakeEdgeIdx, px, py, lakePeakClear, edgeOut)) return;
      }
      out.push([px, py, sz, kind, lod]);
    }

    const sqrtScale = Math.sqrt(scale);
    for (let ri = 0; ri < ridges.length; ri++) {
      const ridge = ridges[ri];
      for (let i = 1; i < ridge.length; i++) {
        const a = ridge[i - 1][0], b = ridge[i - 1][1];
        const dx = ridge[i][0] - a, dy = ridge[i][1] - b;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const invLen = 1 / len;
        const nx = -dy * invLen, ny = dx * invLen;
        const tx = dx * invLen, ty = dy * invLen;
        const vert = Math.abs(dy) * invLen;
        const latBoost = 1 + 0.42 * vert;
        const spaceBoost = 1 + 0.36 * vert;

        if (lod === 0) {
          // LOD 0: Primary alpine spine + flanking foothills
          const spacing0 = Math.max(7.8, 10.8 * sqrtScale) * spaceBoost;
          const count0 = Math.max(1, Math.ceil(len / spacing0));
          for (let j = 0; j < count0; j++) {
            const t = (j + 0.28 + peakRand() * 0.44) / count0;
            const bx = a + dx * t, by = b + dy * t;
            const spineJitter = ((j % 2 === 0 ? 1 : -1) * 3.8 * vert + (peakRand() - 0.5) * 4.8 * latBoost) * scale;
            for (let rIdx = 0; rIdx < 3; rIdx++) {
              const row = rIdx - 1;
              const flank = row !== 0;
              const lat = (row * 10.8 * latBoost + (flank ? (peakRand() - 0.5) * 6.0 * latBoost : spineJitter)) * scale;
              const along = (peakRand() - 0.5) * 6.2 * scale;
              const sz = (0.72 + 0.48 * peakRand()) * (flank ? 0.55 : 1.0) * scale;
              const kind = flank ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
              pushPeak(bx + nx * lat + tx * along, by + ny * lat + ty * along, sz, kind);
            }
          }
        } else if (lod === 1) {
          // LOD 1: Regional interstitial peaks & outer spurs (revealed smoothly at zoom >= 1.6x)
          const spacing1 = Math.max(5.5, 7.5 * sqrtScale) * spaceBoost;
          const count1 = Math.max(1, Math.ceil(len / spacing1));
          const rows1 = [-1.45, -0.45, 0.45, 1.45];
          for (let j = 0; j < count1; j++) {
            const t = (j + 0.15 + peakRand() * 0.7) / count1;
            const bx = a + dx * t, by = b + dy * t;
            for (let rIdx = 0; rIdx < 4; rIdx++) {
              const row = rows1[rIdx];
              const outer = Math.abs(row) > 1;
              const lat = (row * 10.4 * latBoost + (peakRand() - 0.5) * 4.8 * latBoost) * scale;
              const along = (peakRand() - 0.5) * 4.4 * scale;
              const sz = (outer ? 0.48 : 0.72) * (0.8 + 0.38 * peakRand()) * scale;
              const kind = outer ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
              pushPeak(bx + nx * lat + tx * along, by + ny * lat + ty * along, sz, kind);
            }
          }
        } else {
          // LOD 2: Local close-up micro-crags & fine valley ridges (revealed at zoom >= 3.2x)
          const spacing2 = Math.max(4.2, 5.8 * sqrtScale) * spaceBoost;
          const count2 = Math.max(1, Math.ceil(len / spacing2));
          for (let j = 0; j < count2; j++) {
            const t = (j + peakRand()) / count2;
            const bx = a + dx * t, by = b + dy * t;
            const lat = (peakRand() - 0.5) * 28 * latBoost * scale;
            const sz = (0.42 + 0.35 * peakRand()) * scale;
            const kind = Math.abs(lat) > 9 * scale ? 6 + Math.floor(peakRand() * 2) : Math.floor(peakRand() * 6);
            pushPeak(bx + nx * lat, by + ny * lat, sz, kind);
          }
        }
      }
    }
    out.sort((a, b) => a[1] - b[1]);
    return out;
  }

  // Standard 3. A range that keeps to its own line whichever way it runs: crests swell to
  // the middle and step from side to side, shoulders stand between them, foothills lie
  // outside, and no peak may hide the one behind it. taken holds the coarser tiers.
  const PEAK_BANDS = [
    [{ gap: 16, off: 0, wide: 6, size: [0.8, 1.5] }, { gap: 13, off: 11, wide: 7, size: [0.44, 0.78] }, { gap: 14, off: 21, wide: 10, size: [0.32, 0.56], foot: true }],
    [{ gap: 7, off: 7, wide: 8, size: [0.4, 0.66] }, { gap: 9, off: 27, wide: 11, size: [0.3, 0.46], foot: true }],
    [{ gap: 4.5, off: 9, wide: 18, size: [0.26, 0.44] }],
  ];
  function rangePeaks(ridges, scale, lod, clear, taken) {
    const rnd = random(lod === 0 ? 70 : lod === 1 ? 701 : 702), out = [];
    const placed = taken.map((p) => [p[0], p[1], p[2] / scale, p[3]]);
    const lines = ridges.map((ridge) => {
      const run = [0];
      for (let i = 1; i < ridge.length; i++) run.push(run[i - 1] + Math.hypot(ridge[i][0] - ridge[i - 1][0], ridge[i][1] - ridge[i - 1][1]));
      return { ridge, run, long: run[run.length - 1] };
    });
    for (const band of PEAK_BANDS[lod]) {
      for (const { ridge, run, long } of lines) {
        if (long < 1) continue;
        let hand = rnd() < 0.5 ? 1 : -1, i = 1;
        for (let s = (rnd() * band.gap * scale) / 2; s <= long; s += band.gap * scale * (0.75 + rnd() * 0.5)) {
          while (i < ridge.length - 1 && run[i] < s) i++;
          const a = ridge[i - 1], b = ridge[i], l = run[i] - run[i - 1] || 1, t = (s - run[i - 1]) / l;
          const tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, steep = Math.abs(ty);
          const swell = 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, Math.max(0, s / long))) ** 0.6;
          for (const side of band.off ? [hand, -hand] : [hand]) {
            if (band.off && rnd() < 0.18) continue;
            const across = (side * (band.off + (band.off ? 0 : 5.5 * steep)) + (rnd() - 0.5) * band.wide) * scale;
            const x = a[0] + (b[0] - a[0]) * t - ty * across, y = a[1] + (b[1] - a[1]) * t + tx * across + (band.off ? 2 * scale : 0);
            const size = (band.size[0] + (band.size[1] - band.size[0]) * rnd()) * (band.foot ? 1 : swell);
            // Glyphs are far wider than they are high, so neighbours need less room up and down the page.
            const seen = new Set(), first = Math.floor(rnd() * 6);
            let crowded = false;
            for (const q of placed) {
              const dx = Math.abs(q[0] - x) / scale, dy = Math.abs(q[1] - y) / scale, r = (q[2] + size) / 2;
              if (dx > 60 || dy > 40) continue;
              if ((dx / (17 * r)) ** 2 + (dy / (12.5 * r)) ** 2 < 1) { crowded = true; break; }
              if (dx < 14 * r && dy < 30 * r) seen.add(q[3]);
            }
            // No peak repeats one that it stands over or under.
            const kind = (band.foot ? [6 + (first % 2), 7 - (first % 2)] : [0, 1, 2, 3, 4, 5].map((k) => (k + first) % 6)).find((k) => !seen.has(k));
            if (crowded || kind === undefined) continue;
            if (!clear(x, y, size * scale)) continue;
            placed.push([x, y, size, kind]);
            out.push([x, y, size * scale, kind, lod]);
          }
          hand = -hand;
        }
      }
    }
    return out.sort((a, b) => a[1] - b[1]);
  }

  // Standard 3. The points of a river with how far each lies along it, 0 to 1, and the
  // width of its mouth beside the longest rivers on the sheet.
  function taperOf(pts, len) {
    let run = 0;
    return { at: pts.map((p, i) => (i ? (run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) / len : 0)), mouth: Math.min(1, 0.5 + len / 700) };
  }
  function sideOf(pts, at, reach) {
    return pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = reach(at[i]);
      return [p[0] - ((b[1] - a[1]) / l) * w, p[1] + ((b[0] - a[0]) / l) * w];
    });
  }

  // Standard 3. Woods seen from above: the outline and the crowns that fill it, all wound
  // one way so that they fill as one shape.
  function canopy(polys, scale) {
    const rnd = random(4127), out = [];
    for (const poly of polys) {
      let area = 0;
      poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; });
      const turn = area < 0 ? -1 : 1, box = polyBox(poly), step = Math.max(8.5, 10.5 * Math.sqrt(scale));
      out.push(poly);
      for (let y = box[1], row = 0; y <= box[3]; y += step * 0.8, row++) {
        for (let x = box[0] + (row % 2) * step * 0.5; x <= box[2]; x += step) {
          const cx = x + (rnd() - 0.5) * step * 0.7, cy = y + (rnd() - 0.5) * step * 0.6, r = step * (0.36 + rnd() * 0.3);
          // Close along the edge, where crowns make the outline, and scattered within.
          if (!contains(poly, cx, cy) || (closestOnPoly(poly, cx, cy).dist > step * 0.8 && rnd() < 0.62)) continue;
          const crown = [];
          for (let k = 0; k < 7; k++) {
            const a = (turn * k * Math.PI * 2) / 7, q = r * (0.85 + rnd() * 0.35);
            crown.push([cx + q * Math.cos(a), cy + q * 0.86 * Math.sin(a)]);
          }
          out.push(crown);
        }
      }
    }
    return out;
  }

  // The same smooth curve as smoothPolyPath in about half the bytes, for a coast of a thousand points.
  function finePath(points, closed) {
    const n = points.length;
    if (n < 3) return pointsToPath(points, closed);
    const ten = (v) => Math.round(v * 10), say = (v) => { const t = String(v / 10); return t.replace(/^(-?)0\./, "$1."); };
    let x = ten(closed ? (points[n - 1][0] + points[0][0]) / 2 : points[0][0]), y = ten(closed ? (points[n - 1][1] + points[0][1]) / 2 : points[0][1]);
    let d = `M${say(x)} ${say(y)}q`, first = true;
    const pair = (px, py) => { const a = say(px - x), b = say(py - y); const t = (first || a[0] === "-" ? a : " " + a) + (b[0] === "-" ? b : " " + b); first = false; return t; };
    for (let i = closed ? 0 : 1; i < (closed ? n : n - 1); i++) {
      const p = points[i], q = points[(i + 1) % n], last = !closed && i === n - 2, ex = ten(last ? q[0] : (p[0] + q[0]) / 2), ey = ten(last ? q[1] : (p[1] + q[1]) / 2);
      d += pair(ten(p[0]), ten(p[1])) + pair(ex, ey);
      x = ex;
      y = ey;
    }
    return closed ? d + "Z" : d;
  }

  function clearMaskRows(mask, box, w = 1400, h = 960) {
    const y0 = Math.max(0, Math.floor(box[1]));
    const y1 = Math.min(h - 1, Math.ceil(box[3]));
    if (y0 > y1) return;
    const b0 = (y0 * w) >>> 3;
    const b1 = Math.min(mask.length, (((y1 + 1) * w + 7) >>> 3));
    mask.fill(0, b0, b1);
  }

  function polyArea(pts) {
    if (!pts || pts.length < 3) return 0;
    let sum = 0;
    for (let i = 0, n = pts.length; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const ax = a[0] < 0 ? 0 : a[0] > 1400 ? 1400 : a[0];
      const ay = a[1] < 0 ? 0 : a[1] > 960 ? 960 : a[1];
      const bx = b[0] < 0 ? 0 : b[0] > 1400 ? 1400 : b[0];
      const by = b[1] < 0 ? 0 : b[1] > 960 ? 960 : b[1];
      sum += ax * by - bx * ay;
    }
    return Math.abs(sum) * 0.5;
  }

  // Extend outer sheet boundaries for bleed while keeping internal panel divider edges exact.
  function cellBleedRect(cell) {
    const [x, y, w, h] = cell;
    const x0 = x <= 0.5 ? -100 : x;
    const y0 = y <= 0.5 ? -100 : y;
    const x1 = x + w >= 1399.5 ? 1500 : x + w;
    const y1 = y + h >= 959.5 ? 1060 : y + h;
    return [x0, y0, x1 - x0, y1 - y0];
  }

  function cellIndexForPts(pts, cells) {
    if (!cells || cells.length <= 1 || !pts || !pts.length) return 0;
    let sx = 0, sy = 0;
    for (let i = 0; i < pts.length; i++) {
      sx += pts[i][0];
      sy += pts[i][1];
    }
    const cx = Math.min(1399.5, Math.max(0.5, sx / pts.length));
    const cy = Math.min(959.5, Math.max(0.5, sy / pts.length));
    for (let i = 0; i < cells.length; i++) {
      const [x, y, w, h] = cells[i];
      if (cx >= x && cy >= y && cx <= x + w && cy <= y + h) return i;
    }
    return 0;
  }

  // Exact Sutherland-Hodgman polygon clip against a panel rect, dropping redundant collinear border runs.
  function clipPolyToRect(pts, rectBox) {
    if (!pts || pts.length < 3 || !rectBox) return pts;
    const [x0, y0, cw, ch] = rectBox;
    const x1 = x0 + cw, y1 = y0 + ch;
    const sides = [[0, x0, 1], [1, y0, 1], [0, x1, -1], [1, y1, -1]];
    let cur = pts;
    for (let s = 0; s < 4; s++) {
      if (!cur.length) return [];
      const [axis, limit, sign] = sides[s];
      const next = [];
      for (let i = 0; i < cur.length; i++) {
        const p = cur[i];
        const q = cur[(i + cur.length - 1) % cur.length];
        const pIn = sign * (p[axis] - limit) >= 0;
        const qIn = sign * (q[axis] - limit) >= 0;
        if (pIn !== qIn) {
          const denom = p[axis] - q[axis];
          const t = Math.abs(denom) > 1e-9 ? (limit - q[axis]) / denom : 0;
          const m = [q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t];
          m[axis] = limit;
          next.push(m);
        }
        if (pIn) next.push(p);
      }
      cur = next;
    }
    const dedup = [];
    for (let i = 0; i < cur.length; i++) {
      const p = cur[i], prev = dedup[dedup.length - 1];
      if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.4) dedup.push(p);
    }
    if (dedup.length > 2 && Math.hypot(dedup[0][0] - dedup[dedup.length - 1][0], dedup[0][1] - dedup[dedup.length - 1][1]) <= 0.4) dedup.pop();
    if (dedup.length < 3) return [];
    const cleaned = [];
    for (let i = 0; i < dedup.length; i++) {
      const a = dedup[(i + dedup.length - 1) % dedup.length];
      const b = dedup[i];
      const c = dedup[(i + 1) % dedup.length];
      const onBorder =
        ((Math.abs(b[0] - x0) < 0.05 || Math.abs(b[0] - x1) < 0.05) && Math.abs(a[0] - b[0]) < 0.05 && Math.abs(b[0] - c[0]) < 0.05) ||
        ((Math.abs(b[1] - y0) < 0.05 || Math.abs(b[1] - y1) < 0.05) && Math.abs(a[1] - b[1]) < 0.05 && Math.abs(b[1] - c[1]) < 0.05);
      if (!onBorder) cleaned.push(b);
    }
    return cleaned.length >= 3 ? cleaned : dedup;
  }

  // Exact Liang-Barsky polyline clip against a panel rect, returning the longest clipped run inside.
  function clipPolylineToRect(pts, rectBox) {
    if (!pts || pts.length < 2 || !rectBox) return pts;
    const [x0, y0, cw, ch] = rectBox;
    const x1 = x0 + cw, y1 = y0 + ch;
    const pieces = [];
    let run = [];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      let s = 0, e = 1;
      const checks = [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]];
      for (let k = 0; k < 4; k++) {
        const [p, q] = checks[k];
        if (p === 0) {
          if (q < 0) { e = -1; break; }
        } else if (p < 0) {
          s = Math.max(s, q / p);
        } else {
          e = Math.min(e, q / p);
        }
      }
      if (s >= e) {
        if (run.length > 1) pieces.push(run);
        run = [];
        continue;
      }
      const pStart = [a[0] + dx * s, a[1] + dy * s];
      const pEnd = [a[0] + dx * e, a[1] + dy * e];
      if (s > 0 || !run.length) {
        if (run.length > 1) pieces.push(run);
        run = [pStart];
      }
      run.push(pEnd);
    }
    if (run.length > 1) pieces.push(run);
    if (!pieces.length) return [];
    pieces.sort((a, b) => polyLength(b) - polyLength(a));
    return pieces[0];
  }

  // Generate one deterministic LOD tier of woodland trees using O(1) bitmask checks.
  // Automatically adapts grid spacing when total forest area / small symbolScale would exceed the sheet stamp cap.
  function generateTreesLod(forestPolys, forestBoxes, scale, lod, hasCoast, coastMask, lakeMask, lakeEdgeIdx, forestMask, edgeOut, forestDensity = 1) {
    if (!forestPolys.length) return [];
    const treeRand = random(lod === 0 ? 3803 : 3804);
    const density = Math.max(0.05, Math.min(2, Number.isFinite(forestDensity) ? forestDensity : 1));
    const treeMult = Math.sqrt(scale);
    let stepX = Math.max(5.5, 7.2 * treeMult) / Math.sqrt(density);
    let stepY = Math.max(4.8, 6.2 * treeMult) / Math.sqrt(density);
    const maxTrees = lod === 0 ? 1800 : 1200;
    const totalArea = forestPolys.reduce((s, p) => s + polyArea(p), 0);
    const estCount = (totalArea / (stepX * stepY)) * (lod === 0 ? 0.86 : 0.65);
    let sizeBoost = 1;
    if (estCount > maxTrees) {
      const widen = Math.sqrt(estCount / maxTrees);
      stepX *= widen;
      stepY *= widen;
      sizeBoost = Math.min(1.22, Math.pow(widen, 0.28));
    }
    const lakeTreeClear = 4.5 * scale;
    const out = [];
    let singleMask = null;
    const singleWrap = [null];

    for (let fi = 0; fi < forestPolys.length; fi++) {
      const poly = forestPolys[fi], box = forestBoxes[fi];
      const overlaps = forestBoxes.length > 1 && hasBboxOverlap(forestBoxes, fi);
      let activeMask = forestMask;
      if (overlaps) {
        if (!singleMask) singleMask = new Uint8Array(Math.ceil((1400 * 960) / 8));
        else clearMaskRows(singleMask, box);
        singleWrap[0] = poly;
        buildPolyMask(singleWrap, 1400, 960, singleMask);
        activeMask = singleMask;
      }
      const bx0 = Math.max(0, box[0]), bx1 = Math.min(1400, box[2]);
      const by0 = Math.max(0, box[1]), by1 = Math.min(960, box[3]);
      for (let y = by0; y < by1; y += stepY) {
        for (let x = bx0; x < bx1; x += stepX) {
          if (lod === 0) {
            const tx = x + treeRand() * stepX * 1.1;
            const ty = y + treeRand() * stepY * 0.92;
            if (treeRand() >= 0.14) {
              const sz = (0.48 + treeRand() * 0.5) * treeMult * sizeBoost;
              const kind = Math.floor(treeRand() * 8);
              if (tx < -12 || tx > 1412 || ty < -12 || ty > 972) continue;
              if (!maskTest(activeMask, tx, ty)) continue;
              if (hasCoast && !maskTest(coastMask, tx, ty)) continue;
              if (lakeMask && (maskTest(lakeMask, tx, ty) || closestOnEdgeIndex(lakeEdgeIdx, tx, ty, lakeTreeClear, edgeOut))) continue;
              out.push([tx, ty, sz, kind, 0]);
            }
          } else {
            if (treeRand() < 0.65) {
              const ux = x + (0.45 + treeRand() * 0.8) * stepX;
              const uy = y + (0.45 + treeRand() * 0.8) * stepY;
              const sz = (0.4 + treeRand() * 0.42) * treeMult * sizeBoost;
              const kind = Math.floor(treeRand() * 8);
              if (ux < -12 || ux > 1412 || uy < -12 || uy > 972) continue;
              if (!maskTest(activeMask, ux, uy)) continue;
              if (hasCoast && !maskTest(coastMask, ux, uy)) continue;
              if (lakeMask && (maskTest(lakeMask, ux, uy) || closestOnEdgeIndex(lakeEdgeIdx, ux, uy, lakeTreeClear, edgeOut))) continue;
              out.push([ux, uy, sz, kind, 1]);
            }
          }
        }
      }
      if (overlaps) clearMaskRows(singleMask, box);
    }
    out.sort((a, b) => a[1] - b[1]);
    // Hard safety cap preserving uniform deterministic vertical distribution
    if (out.length > Math.ceil(maxTrees * 1.15)) {
      const capped = new Array(maxTrees);
      const stride = out.length / maxTrees;
      for (let i = 0; i < maxTrees; i++) capped[i] = out[Math.floor(i * stride)];
      return capped;
    }
    return out;
  }

  function populateLod(geom, targetLod, lakeMask, lakeEdgeIdx, forestMask, edgeOut) {
    const input = geom._lodInput;
    if (!input) return geom;
    const { ridges, scale, survey, forestDensity, clearPeak } = input;
    const cur = geom._maxLod ?? 0, woods = geom._woods || geom.forestPolys;
    const peaksOf = (lod) => clearPeak
      ? rangePeaks(ridges, scale, lod, clearPeak, geom.peaksByLod.slice(0, lod).flat())
      : generatePeaksLod(ridges, scale, lod, geom.hasCoast, geom._landMask, lakeMask, lakeEdgeIdx, edgeOut);

    if (cur < 1 && targetLod >= 1) {
      geom.peaksByLod[1] = peaksOf(1);
      if (!survey && geom.forestPolys.length) {
        geom.treesByLod[1] = generateTreesLod(
          woods,
          woods.map(polyBox),
          scale,
          1,
          geom.hasCoast,
          geom._landMask,
          lakeMask,
          lakeEdgeIdx,
          forestMask,
          edgeOut,
          forestDensity,
        );
      }
    }
    if (cur < 2 && targetLod >= 2) {
      geom.peaksByLod[2] = peaksOf(2);
    }

    geom._maxLod = Math.max(cur, targetLod);
    geom.peaks = mergeSortedByY(geom.peaksByLod);
    geom.trees = mergeSortedByY(geom.treesByLod);
    if (geom._maxLod >= 2) delete geom._lodInput;
    return geom;
  }

  // Lazily materialize LOD 1/2 peaks & LOD 1 trees on first zoom-in (no-op when already populated).
  function ensureLod(geom, targetLod = 2) {
    if (!geom || !geom._lodInput) return geom;
    const clamped = Math.min(2, Math.max(0, targetLod | 0));
    if ((geom._maxLod ?? 2) >= clamped) return geom;
    const lakeMask = geom.lakePolys?.length ? buildPolyMask(geom.lakePolys) : null;
    const lakeEdgeIdx = geom.lakePolys?.length ? buildEdgeIndex(geom.lakePolys, 32) : null;
    const needTrees = (geom._maxLod ?? 0) < 1 && clamped >= 1 && !geom.survey && geom.forestPolys?.length;
    const forestMask = needTrees ? buildPolyMask(geom._woods || geom.forestPolys) : null;
    const edgeOut = { d2: 0, qx: 0, qy: 0, t: 0 };
    return populateLod(geom, clamped, lakeMask, lakeEdgeIdx, forestMask, edgeOut);
  }

  // Precompute all deterministic organic terrain geometry & multi-LOD detail tiers once per world.
  // Uses 1-bit scanline masks + local edge spatial index for ~50-100× faster preparation.
  // Supports { maxLod: 0 } to defer LOD 1/2 peaks & LOD 1 trees until zoom-in via ensureLod(geom, maxLod).
  function prepare(data, options = {}) {
    const { land, geography: geo } = data;
    const targetLod = Math.min(2, Math.max(0, options.maxLod ?? 2));
    const hasCoast = land.coast.length > 0;
    const coastRand = random(7346);
    const cells = panelCells(geo.panels);
    const hasPanels = Boolean(cells && cells.length > 1);
    const bleedRects = hasPanels ? cells.map(cellBleedRect) : null;
    const edgeOut = { d2: 0, qx: 0, qy: 0, t: 0 };

    function clipToPanel(pts, rawPoly) {
      if (!hasPanels || !rawPoly.length) return { pts, panel: 0 };
      const pi = cellIndexForPts(rawPoly, cells);
      const clipped = clipPolyToRect(pts, bleedRects[pi]);
      return { pts: clipped.length >= 3 ? clipped : pts, panel: pi };
    }

    const survey = !!geo.survey;
    // The kit has shaped the ground of a standard 3 sheet, and its routes, names and relief agree with it.
    const fine = geo.standard >= 3 && !survey, exact = survey || fine;
    const coastTagged = hasCoast
      ? land.coast.map((p) => {
          const raw = exact ? p : organicPoints(p, coastRand, 0.28, true, 2.7, "coast");
          return clipToPanel(raw, p);
        })
      : [];
    const coastPolys = coastTagged.map((c) => c.pts);
    const coastBoxes = coastPolys.map(polyBox);
    const polyPath = (p) => (survey ? pointsToPath(p, true) : fine ? finePath(p, true) : smoothPolyPath(p, true));
    const coastPath = hasCoast ? coastPolys.map(polyPath).join("") : "M-100,-100H1500V1060H-100Z";
    const panelCoastPaths = hasPanels
      ? cells.map((_, pi) => coastTagged.filter((c) => c.panel === pi).map((c) => polyPath(c.pts)).join(""))
      : null;
    const coastMask = hasCoast ? buildPolyMask(coastPolys) : null;
    const coastEdgeIdx = hasCoast ? buildEdgeIndex(coastPolys, 32) : null;

    const lakeRand = random(5113);
    const lakeTagged = land.lakes.map((p) => {
      const raw = exact ? p : organicPoints(p, lakeRand, 0.24, true, 3.0, "lake");
      return clipToPanel(raw, p);
    });
    const lakePolys = lakeTagged.map((l) => l.pts);
    const lakeBoxes = lakePolys.map(polyBox);
    const lakePath = lakePolys.map(polyPath).join("");
    const panelLakePaths = hasPanels
      ? cells.map((_, pi) => lakeTagged.filter((l) => l.panel === pi).map((l) => polyPath(l.pts)).join(""))
      : null;
    const lakeMask = lakePolys.length ? buildPolyMask(lakePolys) : null;
    const lakeEdgeIdx = lakePolys.length ? buildEdgeIndex(lakePolys, 32) : null;

    const riverRand = random(6197);
    const riverGeoms = land.rivers
      .map((raw) => {
        const pi = hasPanels ? cellIndexForPts(raw, cells) : 0;
        let pts = exact ? raw.slice() : organicPoints(raw, riverRand, 0.17, false, 3.2, "river");
        if (hasPanels) {
          const clipped = clipPolylineToRect(pts, bleedRects[pi]);
          if (clipped.length >= 2) pts = clipped;
        }
        if (!exact && pts.length >= 2 && hasCoast) {
          const end = pts[pts.length - 1], prev = pts[pts.length - 2];
          if (maskTest(coastMask, end[0], end[1])) {
            const snapped = snapEndpoint(end, prev, coastEdgeIdx, lakeEdgeIdx, edgeOut);
            if (snapped) {
              if (!hasPanels || (snapped[0] >= bleedRects[pi][0] && snapped[0] <= bleedRects[pi][0] + bleedRects[pi][2] && snapped[1] >= bleedRects[pi][1] && snapped[1] <= bleedRects[pi][1] + bleedRects[pi][3])) {
                pts.push(snapped);
              }
            }
          }
        }
        const len = polyLength(pts);
        if (fine && len > 1) {
          // Out, back and out again, further apart as the river grows: one pen that draws a taper.
          const taper = taperOf(pts, len), wide = (t) => 0.62 * taper.mouth * t;
          return { pts, len, taper, tiers: [[...sideOf(pts, taper.at, wide), ...sideOf(pts, taper.at, (t) => -wide(t)).reverse(), ...pts.slice(1)], null, null], _panel: pi };
        }
        const tiers = splitTaper(pts);
        return { pts, len, tiers, _panel: pi };
      })
      .filter((r) => r.pts.length >= 2);

    const forestRand = random(37);
    const forestTagged = land.forests.map((p) => {
      const raw = exact ? p : organicPoints(p, forestRand, 0.34, true, 3.4, "forest");
      return clipToPanel(raw, p);
    });
    const forestPolys = forestTagged.map((f) => f.pts);
    const forestBoxes = forestPolys.map(polyBox);
    const forestPath = forestPolys.length ? forestPolys.map(polyPath).join("") : "";
    const panelForestPaths = hasPanels
      ? cells.map((_, pi) => forestTagged.filter((f) => f.panel === pi).map((f) => polyPath(f.pts)).join(""))
      : null;
    const forestMask = forestPolys.length ? buildPolyMask(forestPolys) : null;

    const desertRand = random(8819);
    const desertTagged = (land.deserts || []).map((p) => {
      const raw = exact ? p : organicPoints(p, desertRand, 0.3, true, 4.0, "desert");
      return clipToPanel(raw, p);
    });
    const desertPolys = desertTagged.map((d) => d.pts);
    const desertBoxes = desertPolys.map(polyBox);
    const desertPath = desertPolys.map(polyPath).join("");
    const panelDesertPaths = hasPanels
      ? cells.map((_, pi) => desertTagged.filter((d) => d.panel === pi).map((d) => polyPath(d.pts)).join(""))
      : null;
    const desertMask = desertPolys.length ? buildPolyMask(desertPolys) : null;

    const marshRand = random(9127);
    const marshTagged = (land.marshes || []).map((p) => {
      const raw = exact ? p : organicPoints(p, marshRand, 0.3, true, 4.0, "marsh");
      return clipToPanel(raw, p);
    });
    const marshPolys = marshTagged.map((m) => m.pts);
    const marshBoxes = marshPolys.map(polyBox);
    const marshPath = marshPolys.map(polyPath).join("");
    const panelMarshPaths = hasPanels
      ? cells.map((_, pi) => marshTagged.filter((m) => m.panel === pi).map((m) => polyPath(m.pts)).join(""))
      : null;
    const marshMask = marshPolys.length ? buildPolyMask(marshPolys) : null;

    function computeInsetQuad(pts, margin) {
      if (!pts || pts.length !== 4) return null;
      let cx = 0, cy = 0;
      for (let i = 0; i < 4; i++) {
        cx += pts[i][0];
        cy += pts[i][1];
      }
      cx *= 0.25;
      cy *= 0.25;
      let sign = 0, minEdge = Infinity;
      for (let i = 0; i < 4; i++) {
        const a = pts[i], b = pts[(i + 1) % 4], d = pts[(i + 2) % 4];
        const eLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (eLen < minEdge) minEdge = eLen;
        const cross = (b[0] - a[0]) * (d[1] - b[1]) - (b[1] - a[1]) * (d[0] - b[0]);
        if (Math.abs(cross) < 1e-3) return null;
        const s = cross > 0 ? 1 : -1;
        if (sign && s !== sign) return null;
        sign = s;
      }
      if (minEdge < margin * 3.8) return null;
      const shrink = Math.min(0.32, (margin * 1.55) / minEdge);
      return pts.map(([px, py]) => [round(px + (cx - px) * shrink), round(py + (cy - py) * shrink)]);
    }

    const blockGeoms = (land.blocks || []).map((b) => {
      const pi = hasPanels ? cellIndexForPts(b.points, cells) : 0;
      const pts = hasPanels ? clipPolyToRect(b.points, bleedRects[pi]) : b.points;
      const usePts = pts.length >= 3 ? pts : b.points;
      const insetPts = computeInsetQuad(usePts, b.kind === "civic" ? 2.2 : 3.2);
      // Only omitted hatches use the survey defaults. Both painters consume this geometry.
      const automatic = !survey ? "none" : b.kind === "civic" || b.kind === "cemetery" ? "cross" : "diagonal";
      return {
        ...b,
        points: usePts,
        _panel: pi,
        hatch: b.hatch === false ? "none" : b.hatch ?? automatic,
        d: pointsToPath(usePts, true),
        box: polyBox(usePts),
        insetPts,
        insetD: insetPts ? pointsToPath(insetPts, true) : "",
      };
    });

    // Smooth curved Catmull-Rom boundaries (or crisp straight polylines on survey maps).
    const boundaryCurves = (geo.boundaries || []).map(boundaryCurve).filter((b) => b.cubics.length);

    // Cartographic roads: smooth cubic splines for fantasy trails, crisp straight surveyed polylines for urban streets/rails/canals.
    const urbanRoadSet = new Set(["avenue", "street", "lane", "rail", "tram", "canal"]);
    const roadGeoms = (land.roads || []).map((r) => {
      const kind = r.kind || "road";
      const pi = hasPanels ? cellIndexForPts(r.points, cells) : 0;
      const clipped = hasPanels ? clipPolylineToRect(r.points, bleedRects[pi]) : r.points;
      const pts = clipped.length >= 2 ? clipped : r.points;
      const straight = survey || urbanRoadSet.has(kind);
      const cubics = straight ? [] : catmullRomCubics(pts, false, 0.5);
      let midPt = null, angle = 0;
      if (straight) {
        const mi = Math.floor(pts.length / 2);
        const a = pts[Math.max(0, mi - 1)], b = pts[Math.min(pts.length - 1, mi)];
        midPt = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
        angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      } else {
        const samples = sampleCubics(cubics, 8);
        const mid = samples.length ? samples[Math.floor(samples.length / 2)] : null;
        midPt = mid ? [mid.x, mid.y] : null;
        angle = mid ? (Math.atan2(mid.ty, mid.tx) * 180) / Math.PI : 0;
      }
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return {
        name: r.name || "",
        kind,
        _panel: pi,
        minZoom: r.minZoom ?? 1.8,
        straight,
        points: pts,
        cubics,
        d: straight ? pointsToPath(pts, false) : cubicsToPath(cubics, false),
        midPt,
        angle,
      };
    });

    const scale = geo.symbolScale || 1;
    const forestDensity = geo.forestDensity ?? 1;
    const sqrtScale = Math.sqrt(scale);

    // LOD 0 peaks (primary spine + flanking foothills); LOD 1/2 populated immediately if targetLod > 0 or lazily via ensureLod().
    const clearPeak = fine
      ? (x, y, sz) =>
          x > 20 + 20 * sz && x < 1380 - 20 * sz && y > 20 + 22 * sz && y < 940 &&
          (!hasCoast || (maskTest(coastMask, x, y) && maskTest(coastMask, x - 9 * sz, y) && maskTest(coastMask, x + 9 * sz, y))) &&
          !(lakeMask && (maskTest(lakeMask, x, y) || maskTest(lakeMask, x, y - 14 * sz) || closestOnEdgeIndex(lakeEdgeIdx, x, y, 10.5 * scale, edgeOut)))
      : null;
    const peaksLod0 = fine ? rangePeaks(land.ridges, scale, 0, clearPeak, []) : generatePeaksLod(land.ridges, scale, 0, hasCoast, coastMask, lakeMask, lakeEdgeIdx, edgeOut);

    // Rolling hills, downs & escarpment hummocks (non-alpine terrain feature)
    const hillRand = random(4409);
    const hills = [];
    const hillLakeClear = 6 * scale;
    for (const hline of land.hills || []) {
      for (let i = 1; i < hline.length; i++) {
        const a = hline[i - 1][0], b = hline[i - 1][1];
        const dx = hline[i][0] - a, dy = hline[i][1] - b;
        const len = Math.hypot(dx, dy);
        if (len < 1e-4) continue;
        const invLen = 1 / len;
        const nx = -dy * invLen, ny = dx * invLen;
        const tx = dx * invLen, ty = dy * invLen;
        const spacing = Math.max(11, 15 * sqrtScale);
        const cnt = Math.max(1, Math.ceil(len / spacing));
        for (let j = 0; j < cnt; j++) {
          const t = (j + 0.25 + hillRand() * 0.5) / cnt;
          const bx = a + dx * t, by = b + dy * t;
          for (let rIdx = 0; rIdx < 3; rIdx++) {
            const row = rIdx === 0 ? -0.9 : rIdx === 1 ? 0 : 0.9;
            const lat = (row * 11 + (hillRand() - 0.5) * 8) * scale;
            const along = (hillRand() - 0.5) * 7 * scale;
            const hx = bx + nx * lat + tx * along;
            const hy = by + ny * lat + ty * along;
            const sz = (0.68 + 0.42 * hillRand()) * (row === 0 ? 1 : 0.78) * scale;
            const kind = Math.floor(hillRand() * 4);
            if (hasCoast && !maskTest(coastMask, hx, hy)) continue;
            if (lakeMask && (maskTest(lakeMask, hx, hy) || closestOnEdgeIndex(lakeEdgeIdx, hx, hy, hillLakeClear, edgeOut))) continue;
            if (forestMask && maskTest(forestMask, hx, hy)) continue;
            hills.push([hx, hy, sz, kind, row === 0 ? 0 : 1]);
          }
        }
      }
    }
    hills.sort((a, b) => a[1] - b[1]);

    // LOD 0 trees (skipped on surveyed urban maps so city parks render cleanly)
    const treesLod0 = !survey
      ? generateTreesLod(forestPolys, forestBoxes, scale, 0, hasCoast, coastMask, lakeMask, lakeEdgeIdx, forestMask, edgeOut, forestDensity)
      : [];

    // Culled ocean waves (strictly in open sea outside 18u coast buffer, 0 on inland maps)
    const waveRand = random(1091);
    const waves = [];
    if (hasCoast) {
      for (let i = 0; i < 650; i++) {
        const wx = waveRand() * 1370 + 15, wy = waveRand() * 930 + 15;
        const ws = 0.4 + waveRand() * 0.5;
        if (maskTest(coastMask, wx, wy)) continue;
        if (closestOnEdgeIndex(coastEdgeIdx, wx, wy, 18, edgeOut)) continue;
        waves.push([wx, wy, ws]);
      }
    }

    // Culled grass tufts (skipped on surveyed urban maps and inside deserts/marshes)
    const grassRand = random(2083);
    const grass = [];
    if (!survey) {
      for (let i = 0; i < 1400; i++) {
        const gx = grassRand() * 1370 + 15, gy = grassRand() * 930 + 15;
        const gs = 0.22 + grassRand() * 0.52;
        if (hasCoast && !maskTest(coastMask, gx, gy)) continue;
        if (lakeMask && maskTest(lakeMask, gx, gy)) continue;
        if (forestMask && maskTest(forestMask, gx, gy)) continue;
        if (desertMask && maskTest(desertMask, gx, gy)) continue;
        if (marshMask && maskTest(marshMask, gx, gy)) continue;
        grass.push([gx, gy, gs]);
      }
    }

    // Desert sand dunes & stippled erg dots (engraved desert cartography)
    const duneRand = random(6701);
    const dunes = [];
    const sandDots = [];
    let biomeSingleMask = null;
    const biomeWrap = [null];
    if (!survey && desertPolys.length) {
      const dStepX = Math.max(14, 18 * sqrtScale);
      const dStepY = Math.max(10, 12.5 * sqrtScale);
      for (let di = 0; di < desertPolys.length; di++) {
        const poly = desertPolys[di], box = desertBoxes[di];
        const overlaps = desertBoxes.length > 1 && hasBboxOverlap(desertBoxes, di);
        let activeMask = desertMask;
        if (overlaps) {
          if (!biomeSingleMask) biomeSingleMask = new Uint8Array(Math.ceil((1400 * 960) / 8));
          biomeWrap[0] = poly;
          buildPolyMask(biomeWrap, 1400, 960, biomeSingleMask);
          activeMask = biomeSingleMask;
        }
        for (let y = box[1]; y < box[3]; y += dStepY) {
          for (let x = box[0]; x < box[2]; x += dStepX) {
            const dx = x + duneRand() * dStepX * 0.9;
            const dy = y + duneRand() * dStepY * 0.85;
            if (!maskTest(activeMask, dx, dy)) continue;
            if (hasCoast && !maskTest(coastMask, dx, dy)) continue;
            if (lakeMask && maskTest(lakeMask, dx, dy)) continue;
            if (duneRand() < 0.44) {
              dunes.push([dx, dy, (0.65 + duneRand() * 0.55) * sqrtScale]);
            } else {
              sandDots.push([dx, dy]);
              if (duneRand() < 0.6) sandDots.push([dx + (duneRand() - 0.5) * 9, dy + (duneRand() - 0.5) * 6]);
            }
          }
        }
        if (overlaps) clearMaskRows(biomeSingleMask, box);
      }
    }

    // Marsh horizontal water-dashes & reed tufts
    const reedRand = random(7907);
    const reeds = [];
    if (!survey && marshPolys.length) {
      const mStepX = Math.max(12, 15 * sqrtScale);
      const mStepY = Math.max(8, 9.5 * sqrtScale);
      for (let mi = 0; mi < marshPolys.length; mi++) {
        const poly = marshPolys[mi], box = marshBoxes[mi];
        const overlaps = marshBoxes.length > 1 && hasBboxOverlap(marshBoxes, mi);
        let activeMask = marshMask;
        if (overlaps) {
          if (!biomeSingleMask) biomeSingleMask = new Uint8Array(Math.ceil((1400 * 960) / 8));
          biomeWrap[0] = poly;
          buildPolyMask(biomeWrap, 1400, 960, biomeSingleMask);
          activeMask = biomeSingleMask;
        }
        for (let y = box[1]; y < box[3]; y += mStepY) {
          for (let x = box[0]; x < box[2]; x += mStepX) {
            const mx = x + reedRand() * mStepX * 0.85;
            const my = y + reedRand() * mStepY * 0.7;
            if (!maskTest(activeMask, mx, my)) continue;
            if (hasCoast && !maskTest(coastMask, mx, my)) continue;
            if (lakeMask && maskTest(lakeMask, mx, my)) continue;
            if (reedRand() < 0.68) reeds.push([mx, my, (0.65 + reedRand() * 0.45) * sqrtScale]);
          }
        }
        if (overlaps) clearMaskRows(biomeSingleMask, box);
      }
    }

    if (fine) {
      // Names keep off these. They travel with the roads, which every painter hands to the label solver.
      const there = (pts) => [...pts, ...pts.slice(1, -1).reverse()];
      const inked = [...riverGeoms.map((r) => there(r.pts)), ...roadGeoms.filter((r) => r.minZoom <= 1.8).map((r) => there(r.cubics.length ? sampleCubics(r.cubics, 6).map((q) => [q.x, q.y]) : r.points))];
      Object.defineProperty(roadGeoms, "_ground", { value: { shore: buildEdgeIndex([...coastPolys, ...lakePolys], 32), inked: buildEdgeIndex(inked, 32), blocks: (geo.structures || []).filter((s) => s.kind === "facet").map((s) => [polyBox(s.points), polyArea(s.points)]).filter(([b, area]) => b[2] - b[0] > 30 && b[3] - b[1] > 30 && area > 0.35 * (b[2] - b[0]) * (b[3] - b[1])).map(([b]) => b) } });
    }
    const crowns = fine && forestPolys.length ? canopy(forestPolys, scale) : null;
    const geom = {
      survey,
      fine,
      hasCoast,
      panelCells: hasPanels ? cells : null,
      panelCoastPaths,
      panelLakePaths,
      panelForestPaths,
      panelDesertPaths,
      panelMarshPaths,
      coastPolys,
      coastBoxes,
      coastPath,
      lakePolys,
      lakeBoxes,
      lakePath,
      riverGeoms,
      forestPolys: crowns || forestPolys,
      forestBoxes: crowns ? crowns.map(polyBox) : forestBoxes,
      forestPath,
      _woods: forestPolys,
      desertPolys,
      desertBoxes,
      desertPath,
      dunes,
      sandDots,
      marshPolys,
      marshBoxes,
      marshPath,
      reeds,
      blockGeoms,
      boundaryCurves,
      roadGeoms,
      peaksByLod: [peaksLod0, [], []],
      treesByLod: [treesLod0, []],
      peaks: peaksLod0,
      hills,
      trees: treesLod0,
      waves,
      grass,
      _landMask: coastMask,
      _maxLod: 0,
      _lodInput: { ridges: land.ridges, scale, survey, forestDensity, clearPeak },
    };

    if (targetLod > 0) {
      populateLod(geom, targetLod, lakeMask, lakeEdgeIdx, forestMask, edgeOut);
    }

    return geom;
  }

  function waveBatchPath(waves) {
    let d = "";
    for (let i = 0; i < waves.length; i++) {
      const [x, y, s] = waves[i];
      const w = round(6 * s), h = round(2.6 * s), w2 = round(4.5 * s), h2 = round(1.8 * s);
      d +=
        `M${round(x - 9 * s)},${round(y)}q${round(3 * s)},${-h} ${w},0t${w},0t${w},0` +
        `M${round(x - 4.5 * s)},${round(y + 3 * s)}q${round(2.2 * s)},${-h2} ${w2},0t${w2},0`;
    }
    return d;
  }

  function grassBatchPath(grass) {
    let d = "";
    for (let i = 0; i < grass.length; i++) {
      const [x, y, s] = grass[i];
      const rx = round(x), ry = round(y);
      d +=
        `M${round(x - 3 * s)},${ry}l${round(-1.8 * s)},${round(-3.2 * s)}` +
        `M${rx},${ry}l${round(-0.8 * s)},${round(-5 * s)}` +
        `M${round(x + 2 * s)},${ry}l${round(1.2 * s)},${round(-3.2 * s)}` +
        `M${round(x - 5.5 * s)},${round(y + s)}h${round(11 * s)}`;
    }
    return d;
  }

  function duneBatchPath(dunes) {
    let d = "";
    for (let i = 0; i < dunes.length; i++) {
      const [x, y, s] = dunes[i];
      d +=
        `M${round(x - 8 * s)},${round(y)}Q${round(x - 2 * s)},${round(y - 3.6 * s)} ${round(x + 3 * s)},${round(y - 1.2 * s)}` +
        `Q${round(x + 7 * s)},${round(y + 0.6 * s)} ${round(x + 9 * s)},${round(y + 0.2 * s)}` +
        `M${round(x + 1 * s)},${round(y - 1.8 * s)}L${round(x + 4.2 * s)},${round(y + 0.4 * s)}`;
    }
    return d;
  }

  function sandDotBatchPath(dots) {
    let d = "";
    for (let i = 0; i < dots.length; i++) d += `M${round(dots[i][0])},${round(dots[i][1])}h.45`;
    return d;
  }

  function reedBatchPath(reeds) {
    let d = "";
    for (let i = 0; i < reeds.length; i++) {
      const [x, y, s] = reeds[i];
      d +=
        `M${round(x - 7 * s)},${round(y)}H${round(x + 7 * s)}` +
        `M${round(x - 4.5 * s)},${round(y + 2.2 * s)}H${round(x + 5 * s)}` +
        `M${round(x - 2 * s)},${round(y)}l${round(-0.8 * s)},${round(-3.2 * s)}` +
        `M${round(x)},${round(y)}v${round(-4.2 * s)}` +
        `M${round(x + 2 * s)},${round(y)}l${round(0.9 * s)},${round(-3.0 * s)}`;
    }
    return d;
  }

  function definitions(c, assets, symbols, geom, panels) {
    const fade = c.fade || "#6a4726";
    const cells = panelCells(panels);
    const hasPanels = Boolean(cells && cells.length > 1);
    const hasBlocks = !!(geom.blockGeoms && geom.blockGeoms.length);
    const survey = geom.survey;
    const hasForests = geom.forestPolys.length > 0;
    const panelClips = cells ? cells.map((box, i) => `<clipPath id="panel${i}">${rect(...box)}</clipPath>`).join("") : "";
    const panelLandDefs = hasPanels
      ? cells
          .map((_, i) => {
            const pCoast = geom.panelCoastPaths?.[i] || "";
            const landDef = pCoast ? `${path(pCoast, `id="land_p${i}"`)}<clipPath id="clipLand_p${i}"><use href="#land_p${i}"/></clipPath>` : "";
            const pForest = geom.panelForestPaths?.[i] || "";
            const fDef = pForest ? path(pForest, `id="forests_p${i}"`) : "";
            return landDef + fDef;
          })
          .join("")
      : geom.forestPath
        ? path(geom.fine && c.modern ? geom.forestPolys.map((p) => finePath(p, true)).join("") : geom.forestPath, 'id="forests"')
        : "";
    const blockDefs = hasBlocks
      ? `<pattern id="blkDiag" width="6.5" height="6.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 3.25H6.5" stroke="${c.pen}" stroke-width=".46" opacity="${c.ink ? 0.24 : 0.165}"/></pattern>` +
        `<pattern id="blkCross" width="7.5" height="7.5" patternUnits="userSpaceOnUse"><path d="M0 0L7.5 7.5M7.5 0L0 7.5" stroke="${c.pen}" stroke-width=".44" opacity="${c.ink ? 0.24 : 0.18}"/></pattern>` +
        `<pattern id="blkHoriz" width="7" height="5.5" patternUnits="userSpaceOnUse"><path d="M0 2.75H7" stroke="${c.pen}" stroke-width=".44" opacity="${c.ink ? 0.22 : 0.16}"/></pattern>`
      : "";
    const canopyPatterns =
      hasForests && c.modern && !survey
        ? `<pattern id="reliefForest" width="12" height="10" patternUnits="userSpaceOnUse">` +
          `<circle cx="2.5" cy="2.6" r="1.25" fill="${c.green}" opacity=".22"/>` +
          `<circle cx="8.5" cy="7.4" r="1.35" fill="${c.green}" opacity=".20"/>` +
          `<circle cx="9.2" cy="2.2" r=".85" fill="${c.green}" opacity=".16"/>` +
          `<circle cx="3.2" cy="7.8" r=".8" fill="${c.green}" opacity=".16"/></pattern>`
        : hasForests && survey && !c.ink
          ? `<pattern id="surveyPark" width="14" height="12" patternUnits="userSpaceOnUse">` +
            `<circle cx="3" cy="3.2" r="1.0" fill="${c.green}" opacity=".24"/>` +
            `<circle cx="10" cy="8.6" r="1.15" fill="${c.green}" opacity=".22"/>` +
            `<circle cx="10.8" cy="2.8" r=".7" fill="${c.green}" opacity=".18"/></pattern>`
          : "";
    const inkPatterns = c.ink
      ? `<pattern id="inkWater" width="14" height="3.6" patternUnits="userSpaceOnUse"><path d="M0 1.8H14" stroke="${c.water}" stroke-width=".44" opacity=".25"/></pattern>` +
        `<pattern id="inkForest" width="10" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2.2" r=".42" fill="${c.pen}" opacity=".14"/><circle cx="7" cy="6.6" r=".42" fill="${c.pen}" opacity=".14"/></pattern>`
      : "";
    const landDefRoot =
      hasPanels && geom.hasCoast
        ? `<g id="land">${cells.map((_, i) => (geom.panelCoastPaths?.[i] ? `<use href="#land_p${i}"/>` : "")).join("")}</g>`
        : `${path(geom.coastPath, 'id="land"')}<clipPath id="clipLand"><use href="#land"/></clipPath>`;
    return `<defs>
      ${symbols}
      ${panelClips}${panelLandDefs}${landDefRoot}${blockDefs}${canopyPatterns}${inkPatterns}
      <radialGradient id="landTint"><stop stop-color="${c.landCenter}"/><stop offset=".78" stop-color="${c.landMiddle}"/><stop offset="1" stop-color="${c.landEdge}"/></radialGradient>
      <radialGradient id="ocean" cx=".47" cy=".45" r=".76"><stop stop-color="${c.oceanCenter}"/><stop offset="1" stop-color="${c.oceanEdge}"/></radialGradient>
      <radialGradient id="fade"><stop offset=".68" stop-color="${fade}" stop-opacity="0"/><stop offset="1" stop-color="${fade}" stop-opacity=".26"/></radialGradient>
      ${c.layers.texture && assets.grain ? `<pattern id="paper" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${assets.grain}" width="256" height="256"/></pattern>` : ""}
    </defs>`;
  }

  function ocean(c, geo, geom, flags) {
    if (!geom.hasCoast) return "";
    let sea = rect(...world, 'fill="url(#ocean)"');
    if (c.modern && c.layers.frame && flags.showGrid) {
      let grid = "";
      for (let x = 140; x < 1400; x += 140) grid += `M${x} 12V948`;
      for (let y = 120; y < 960; y += 120) grid += `M12 ${y}H1388`;
      sea += path(grid, `fill="none" stroke="${c.water}" stroke-width=".45" opacity=".14"`);
    }
    if (c.layers.rays && geo.compass && flags.showTerrain) {
      const [cx, cy] = geo.compass;
      sea += group(
        `stroke="${c.water}" stroke-width=".55" opacity="${c.ink ? 0.1 : 0.22}"`,
        repeat(16, (i) => path(`M${cx} ${cy}v1700`, `transform="rotate(${i * 22.5} ${cx} ${cy})"`)),
      );
    }
    if (c.layers.waves && flags.showTerrain && flags.showWater && geom.waves.length) {
      sea += path(
        waveBatchPath(geom.waves),
        `fill="none" stroke="${c.water}" stroke-width="${c.ink ? ".46" : ".56"}" opacity="${c.ink ? ".32" : ".45"}"`,
      );
    }
    return sea;
  }

  function shoreline(c, geom, flags, landRef = "land") {
    if (!geom.hasCoast || !flags.showTerrain || !flags.showWater) return "";
    let out = "";
    if (c.layers.shore && !c.ink) {
      if (c.modern) {
        const shelves = [
          [56, "#88bfd5", 0.38, true],
          [38, "#9ecfe1", 0.45, false],
          [24, "#b6dfed", 0.54, true],
          [13, "#cfeef6", 0.64, false],
          [6.0, "#e5f6fb", 0.76, false],
        ];
        for (const [w, col, op, isobath] of shelves) {
          if (isobath) {
            out += use(landRef, 0, 0, 1, `stroke="${c.water}" stroke-width="${round(w + 1.2)}" opacity=".12"`);
          }
          out += use(landRef, 0, 0, 1, `stroke="${col}" stroke-width="${w}" opacity="${op}"`);
        }
      } else {
        const bands = [
          [44, 0.06],
          [34, 0.08],
          [25, 0.1],
          [17, 0.13],
          [10, 0.16],
          [5, 0.18],
        ];
        out += bands
          .map(([w, op]) => use(landRef, 0, 0, 1, `stroke="${c.shore}" stroke-width="${w}" opacity="${op}"`))
          .join("");
      }
    }
    if (c.layers.contours) {
      if (c.ink) {
        const rings = [
          [27, 0.16, 1.2],
          [19.5, 0.22, 1.2],
          [13.2, 0.29, 1.25],
          [8.0, 0.38, 1.2],
          [4.2, 0.48, 1.1],
          [1.8, 0.6, 0.95],
        ];
        out += rings
          .map(
            ([w, op, gap]) =>
              use(landRef, 0, 0, 1, `stroke="${c.water}" stroke-width="${w}" opacity="${op}"`) +
              use(landRef, 0, 0, 1, `stroke="${c.foam}" stroke-width="${round(Math.max(0.4, w - gap))}" opacity="1"`),
          )
          .join("");
      } else {
        out += [20, 12, 5.5]
          .map(
            (w) =>
              use(landRef, 0, 0, 1, `stroke="${c.water}" stroke-width="${w}" opacity=".17"`) +
              use(landRef, 0, 0, 1, `stroke="${c.foam}" stroke-width="${w - 1.4}" opacity=".42"`),
          )
          .join("");
      }
    }
    return group('fill="none" stroke-linejoin="round"', out);
  }

  function riversMarkup(c, riverGeoms) {
    const rw = c.weights.river;
    const tiers = ["", "", ""];
    let tapered = "";
    for (const r of riverGeoms) {
      if (r.taper) {
        const wide = (t) => (rw * (0.6 + (1.54 * r.taper.mouth - 0.6) * t)) / 2;
        tapered += finePath([...sideOf(r.pts, r.taper.at, wide), ...sideOf(r.pts, r.taper.at, (t) => -wide(t)).reverse()], true);
        continue;
      }
      const [p0, p1, p2] = r.tiers;
      if (p0) tiers[0] += smoothPolyPath(p0, false);
      if (p1) tiers[1] += smoothPolyPath(p1, false);
      if (p2) tiers[2] += smoothPolyPath(p2, false);
    }
    const widths = [rw * 0.62, rw * 1.0, rw * 1.54];
    const haloOp = c.modern ? ".20" : c.ink ? ".76" : ".58";
    let halo = "", ink = "";
    if (tapered) {
      halo += path(tapered, `stroke="${c.paper}" stroke-width="${c.modern ? 1 : 1.4}" opacity="${haloOp}"`);
      ink += path(tapered, `fill="${c.water}"`);
    }
    for (let i = 0; i < 3; i++) {
      if (!tiers[i]) continue;
      halo += path(tiers[i], `stroke="${c.paper}" stroke-width="${round(widths[i] + (c.modern ? 1.0 : 1.4))}" opacity="${haloOp}"`);
      ink += path(tiers[i], `stroke="${c.water}" stroke-width="${round(widths[i])}"`);
    }
    return halo || ink ? group('fill="none" stroke-linecap="round" stroke-linejoin="round"', halo + ink) : "";
  }

  function lakesMarkup(c, lakePath) {
    if (!lakePath) return "";
    if (c.ink) {
      return (
        path(lakePath, `fill="${c.paper}" stroke="none"`) +
        path(lakePath, `fill="url(#inkWater)" stroke="${c.water}" stroke-width="1.05" stroke-linejoin="round"`) +
        path(lakePath, `fill="none" stroke="${c.water}" stroke-width="3.2" opacity=".16" stroke-linejoin="round"`)
      );
    }
    let body = path(lakePath, `fill="${c.sea}" stroke="${c.water}" stroke-width=".95" stroke-linejoin="round"`);
    body += path(
      lakePath,
      `fill="none" stroke="${c.shore}" stroke-width="${c.modern ? "2.6" : "3.2"}" opacity="${c.modern ? ".36" : ".28"}" stroke-linejoin="round"`,
    );
    return body;
  }

  function blocksMarkup(c, blockGeoms, survey, zoomRatio = 1, box = null) {
    if (!blockGeoms?.length) return "";
    const maxMinZ = Math.max(1.5, zoomRatio);
    const civicMaxMinZ = survey ? Math.max(2.4, zoomRatio) : maxMinZ;
    const x0 = box ? box[0] - 20 : -Infinity;
    const y0 = box ? box[1] - 20 : -Infinity;
    const x1 = box ? box[0] + box[2] + 20 : Infinity;
    const y1 = box ? box[1] + box[3] + 20 : Infinity;
    let out = "";
    for (const b of blockGeoms) {
      const lim = b.kind === "civic" ? civicMaxMinZ : maxMinZ;
      if ((b.minZoom ?? 1) > lim) continue;
      if (box && (b.box[2] < x0 || b.box[0] > x1 || b.box[3] < y0 || b.box[1] > y1)) continue;
      const isCivic = b.kind === "civic";
      const isCem = b.kind === "cemetery";
      const fill = isCivic
        ? c.ink
          ? "#d4d4d4"
          : c.shadow || c.trim
        : isCem
          ? c.ink
            ? "#efefef"
            : c.forest
          : c.ink
            ? "#f3f3f3"
            : c.wash || c.landEdge;
      const fillOp = isCivic ? (c.ink ? 0.9 : 0.48) : isCem ? 0.24 : c.ink ? 0.85 : 0.26;
      const stroke = isCivic ? c.pen : c.trim;
      const sw = isCivic ? 0.92 : 0.54;
      out += path(b.d, `fill="${fill}" fill-opacity="${fillOp}" stroke="${stroke}" stroke-width="${sw}" stroke-opacity="${isCivic ? 0.82 : 0.44}"`);
      if (b.hatch !== "none") {
        const pat = b.hatch === "cross" ? "blkCross" : b.hatch === "horizontal" ? "blkHoriz" : "blkDiag";
        out += path(b.d, `fill="url(#${pat})" stroke="none"`);
      }
      // Ordnance Survey / Baedeker block-inset architectural courtyard or plinth framing
      if (survey && b.insetD) {
        if (isCivic) {
          out += path(b.insetD, `fill="none" stroke="${c.pen}" stroke-width=".45" stroke-opacity=".46"`);
        } else if (!isCem) {
          out += path(b.insetD, `fill="${c.paper}" fill-opacity="${c.ink ? 0.55 : 0.34}" stroke="${c.trim}" stroke-width=".42" stroke-opacity=".36"`);
        }
      }
    }
    return out;
  }

  function roadsMarkup(c, roadGeoms, survey, zoomRatio = 1) {
    if (!roadGeoms.length) return "";
    const ss = zoomRatio > 1.45 ? 1 / Math.pow(zoomRatio, 0.56) : 1;
    let out = "";

    const hw = roadGeoms.filter((r) => r.kind === "highway").map((r) => r.d).join("");
    if (hw) {
      const rw = 1.35 * ss;
      const alpha = zoomRatio > 1.45 ? Math.min(0.88, 0.48 + (zoomRatio - 1.45) * 0.32) : 0.48;
      out +=
        path(hw, `stroke="${c.paper}" stroke-width="${round(rw + 1.3 * ss)}" opacity="${round(alpha * 0.58)}"`) +
        path(
          hw,
          `stroke="${c.ink ? c.pen : c.trim}" stroke-width="${round(rw)}" stroke-dasharray="${round(6.5 * ss)} ${round(2.8 * ss)}" opacity="${round(alpha)}"`,
        );
    }

    // Standard fantasy/regional roads (matches Canvas2D atlas/canvas.js:1969-1989)
    const roads = roadGeoms.filter((r) => r.kind === "road").map((r) => r.d).join("");
    if (roads) {
      const rw = 1.02 * ss;
      const alpha = zoomRatio > 1.45 ? Math.min(0.88, 0.52 + (zoomRatio - 1.45) * 0.32) : 0.52;
      out +=
        path(roads, `stroke="${c.paper}" stroke-width="${round(rw + 1.3 * ss)}" opacity="${round(alpha * 0.58)}"`) +
        path(
          roads,
          `stroke="${c.ink ? c.pen : c.bark || c.trim}" stroke-width="${round(rw)}" stroke-dasharray="${round(4.2 * ss)} ${round(3.0 * ss)}" opacity="${round(alpha)}"`,
        );
    }

    // Backcountry tracks & trails (matches Canvas2D atlas/canvas.js:1969-1989)
    const tracks = roadGeoms.filter((r) => r.kind === "track").map((r) => r.d).join("");
    if (tracks) {
      const rw = 0.8 * ss;
      const alpha = zoomRatio > 1.45 ? Math.min(0.82, 0.44 + (zoomRatio - 1.45) * 0.3) : 0.44;
      out +=
        path(tracks, `stroke="${c.paper}" stroke-width="${round(rw + 1.3 * ss)}" opacity="${round(alpha * 0.58)}"`) +
        path(
          tracks,
          `stroke="${c.ink ? c.pen : c.bark || c.trim}" stroke-width="${round(rw)}" stroke-dasharray="${round(1.8 * ss)} ${round(3.0 * ss)}" opacity="${round(alpha)}"`,
        );
    }

    const canals = roadGeoms.filter((r) => r.kind === "canal").map((r) => r.d).join("");
    if (canals) {
      out +=
        path(canals, `stroke="${c.water}" stroke-width="${round(2.6 * ss)}" opacity=".88"`) +
        path(canals, `stroke="${c.ink ? "#ffffff" : c.sea}" stroke-width="${round(1.25 * ss)}"`);
    }
    const avenues = roadGeoms.filter((r) => r.kind === "avenue").map((r) => r.d).join("");
    if (avenues) {
      out +=
        path(avenues, `stroke="${c.pen}" stroke-width="${round(2.15 * ss)}" opacity="${c.ink ? 0.72 : 0.56}"`) +
        path(avenues, `stroke="${c.ink ? "#ffffff" : c.paper}" stroke-width="${round(1.15 * ss)}"`);
    }
    const streetMaxZ = Math.max(2.4, zoomRatio);
    const streets = roadGeoms.filter((r) => r.kind === "street" && r.minZoom <= streetMaxZ).map((r) => r.d).join("");
    if (streets) {
      out +=
        path(streets, `stroke="${c.pen}" stroke-width="${round(1.15 * ss)}" opacity="${c.ink ? 0.54 : 0.44}"`) +
        path(streets, `stroke="${c.ink ? "#ffffff" : c.paper}" stroke-width="${round(0.55 * ss)}" opacity=".84"`);
    }
    const lanes =
      survey || zoomRatio >= 2.2
        ? roadGeoms.filter((r) => r.kind === "lane" && (survey || r.minZoom <= zoomRatio)).map((r) => r.d).join("")
        : "";
    if (lanes) {
      out += path(lanes, `stroke="${c.pen}" stroke-width="${round(0.46 * ss)}" opacity="${c.ink ? 0.36 : 0.3}"`);
    }
    const tramMaxZ = Math.max(2.2, zoomRatio);
    const trams = roadGeoms.filter((r) => r.kind === "tram" && r.minZoom <= tramMaxZ).map((r) => r.d).join("");
    if (trams) {
      out += path(
        trams,
        `stroke="${c.ink ? c.pen : c.water}" stroke-width="${round(0.8 * ss)}" stroke-dasharray="${round(3 * ss)} ${round(2.4 * ss)}" opacity=".72"`,
      );
    }
    const rails = roadGeoms.filter((r) => r.kind === "rail").map((r) => r.d).join("");
    if (rails) {
      out +=
        path(rails, `stroke="${c.pen}" stroke-width="${round(1.05 * ss)}" opacity=".82"`) +
        path(rails, `stroke="${c.pen}" stroke-width="${round(2.8 * ss)}" stroke-dasharray="${round(1 * ss)} ${round(4.2 * ss)}" opacity=".62"`);
    }
    const walls = roadGeoms.filter((r) => r.kind === "wall").map((r) => r.d).join("");
    if (walls) {
      out +=
        path(walls, `stroke="${c.paper}" stroke-width="${round(3.4 * ss)}" stroke-linecap="butt" stroke-linejoin="miter" opacity=".64"`) +
        path(walls, `stroke="${c.pen}" stroke-width="${round(2.1 * ss)}" stroke-linecap="butt" stroke-linejoin="miter" opacity=".88"`) +
        path(walls, `stroke="${c.paper}" stroke-width="${round(0.75 * ss)}" stroke-linecap="butt" stroke-linejoin="miter" opacity=".82"`) +
        path(walls, `stroke="${c.pen}" stroke-width="${round(3.3 * ss)}" stroke-dasharray="${round(1.25 * ss)} ${round(3.75 * ss)}" stroke-linecap="butt" stroke-linejoin="miter" opacity=".86"`);
    }
    return out ? group('fill="none" stroke-linecap="round" stroke-linejoin="round"', out) : "";
  }

  function sealanesMarkup(c, roadGeoms) {
    const lanes = roadGeoms.filter((r) => r.kind === "sealane").map((r) => r.d).join("");
    if (!lanes) return "";
    return path(
      lanes,
      `fill="none" stroke="${c.water}" stroke-width=".75" stroke-dasharray="1.8 4.4" stroke-linecap="round" opacity="${c.ink ? ".46" : ".38"}"`,
    );
  }

  function inBox(pt, box) {
    return !box || (pt[0] >= box[0] && pt[0] <= box[0] + box[2] && pt[1] >= box[1] && pt[1] <= box[1] + box[3]);
  }

  function biomesMarkup(c, geom, panelIdx = -1, cellBox = null) {
    let out = "";
    const dPath = panelIdx >= 0 ? geom.panelDesertPaths?.[panelIdx] || "" : geom.desertPath;
    if (dPath) {
      if (!c.ink && !c.modern) {
        out +=
          path(dPath, `fill="#dfb87a" opacity=".24"`) +
          path(dPath, `fill="none" stroke="#dfb87a" stroke-width="10" opacity=".12" stroke-linejoin="round"`);
      }
      const dunes = cellBox ? geom.dunes.filter((p) => inBox(p, cellBox)) : geom.dunes;
      const dots = cellBox ? geom.sandDots.filter((p) => inBox(p, cellBox)) : geom.sandDots;
      if (dunes.length) {
        out += path(
          duneBatchPath(dunes),
          `fill="none" stroke="${c.ink ? c.pen : c.trim}" stroke-width="${c.ink ? ".5" : ".55"}" stroke-linecap="round" opacity="${c.modern ? ".22" : c.ink ? ".46" : ".38"}"`,
        );
      }
      if (dots.length) {
        out += path(
          sandDotBatchPath(dots),
          `fill="none" stroke="${c.ink ? c.pen : c.trim}" stroke-width="${c.ink ? ".7" : ".75"}" stroke-linecap="round" opacity="${c.modern ? ".18" : c.ink ? ".34" : ".28"}"`,
        );
      }
    }
    const mPath = panelIdx >= 0 ? geom.panelMarshPaths?.[panelIdx] || "" : geom.marshPath;
    if (mPath) {
      if (!c.ink && !c.modern) {
        out +=
          path(mPath, `fill="${c.forest}" opacity=".20"`) +
          path(mPath, `fill="none" stroke="${c.forest}" stroke-width="8" opacity=".10" stroke-linejoin="round"`);
      }
      const reeds = cellBox ? geom.reeds.filter((p) => inBox(p, cellBox)) : geom.reeds;
      if (reeds.length) {
        out += path(
          reedBatchPath(reeds),
          `fill="none" stroke="${c.ink ? c.pen : c.water}" stroke-width="${c.ink ? ".46" : ".52"}" stroke-linecap="round" opacity="${c.modern ? ".24" : c.ink ? ".48" : ".42"}"`,
        );
      }
    }
    return out;
  }

  function intersectBoxes(a, b) {
    if (!a) return b;
    if (!b) return a;
    const x0 = Math.max(a[0], b[0]), y0 = Math.max(a[1], b[1]);
    const x1 = Math.min(a[0] + a[2], b[0] + b[2]), y1 = Math.min(a[1] + a[3], b[1] + b[3]);
    return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : [x0, y0, 0, 0];
  }

  function renderGlyphUses(items, prefix, maxLod, glyphScale, box, pad) {
    let out = "";
    const bx0 = box ? box[0] - pad : -Infinity;
    const by0 = box ? box[1] - pad : -Infinity;
    const bx1 = box ? box[0] + box[2] + pad : Infinity;
    const by1 = box ? box[1] + box[3] + pad : Infinity;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it[4] > maxLod) continue;
      const x = it[0], y = it[1];
      if (box && (x < bx0 || x > bx1 || y < by0 || y > by1)) continue;
      out += use(prefix + it[3], x, y, it[2] * glyphScale);
    }
    return out;
  }

  function mainland(c, data, geom, flags, box, zoomRatio, panelIdx = -1, cellBox = null) {
    const { relief } = data;
    const { layers } = c;
    const landRef = panelIdx >= 0 ? `land_p${panelIdx}` : "land";
    const clipRef = panelIdx >= 0 ? `clipLand_p${panelIdx}` : "clipLand";
    const forestRef = panelIdx >= 0 ? `forests_p${panelIdx}` : "forests";
    const hasPanelForest = panelIdx >= 0 ? Boolean(geom.panelForestPaths?.[panelIdx]) : Boolean(geom.forestPath);
    const activeBox = cellBox ? intersectBoxes(box, cellBox) : box;
    const pBlocks = panelIdx >= 0 ? (geom.blockGeoms || []).filter((b) => b._panel === panelIdx) : geom.blockGeoms;
    const pRoads = panelIdx >= 0 ? geom.roadGeoms.filter((r) => r._panel === panelIdx) : geom.roadGeoms;
    const pRivers = panelIdx >= 0 ? geom.riverGeoms.filter((r) => r._panel === panelIdx) : geom.riverGeoms;
    const pLakePath = panelIdx >= 0 ? geom.panelLakePaths?.[panelIdx] || "" : geom.lakePath;

    let body =
      c.usesRelief && relief && flags.showTerrain
        ? `<image width="1400" height="960" href="${relief}"/>`
        : rect(...world, `fill="${c.base === "tint" || (c.usesRelief && !flags.showTerrain) ? "url(#landTint)" : c.paper}"`);
    if (flags.showTerrain) {
      if (layers.wash && geom.hasCoast) {
        body += use(landRef, 0, 0, 1, `stroke="${c.wash}" fill="none" stroke-width="13" opacity=".2"`);
      } else if (c.ink && geom.hasCoast) {
        body += use(landRef, 0, 0, 1, `stroke="${c.pen}" fill="none" stroke-width="3.2" opacity=".08"`);
      }
      if (layers.grass && geom.grass.length) {
        const gPts = cellBox ? geom.grass.filter((p) => inBox(p, cellBox)) : geom.grass;
        if (gPts.length) body += path(grassBatchPath(gPts), `fill="none" stroke="${c.green}" stroke-width=".55" opacity=".46"`);
      }
      if (pBlocks?.length) body += blocksMarkup(c, pBlocks, geom.survey, zoomRatio, activeBox);
      body += biomesMarkup(c, geom, panelIdx, cellBox);
      if (hasPanelForest) {
        if (layers.forest) {
          if (geom.survey) {
            body +=
              use(forestRef, 0, 0, 1, `fill="${c.ink ? "#eaeaea" : c.forest}" opacity="${c.ink ? 0.72 : 0.36}"`) +
              (!c.ink ? use(forestRef, 0, 0, 1, 'fill="url(#surveyPark)" stroke="none"') : "") +
              use(forestRef, 0, 0, 1, `fill="none" stroke="${c.ink ? c.pen : c.green}" stroke-width=".78" opacity=".68" stroke-linejoin="round"`);
          } else if (c.modern) {
            body +=
              use(forestRef, 0, 0, 1, `fill="${c.forest}" opacity=".32"`) +
              use(forestRef, 0, 0, 1, 'fill="url(#reliefForest)" stroke="none"') +
              use(forestRef, 0, 0, 1, `fill="none" stroke="${c.forest}" stroke-width="5.2" opacity=".14" stroke-linejoin="round"`) +
              use(forestRef, 0, 0, 1, `fill="none" stroke="${c.green}" stroke-width="${geom.fine ? 0.55 : ".7"}" opacity=".34" stroke-linejoin="round"`);
          } else {
            body +=
              use(forestRef, 0, 0, 1, `fill="${c.forest}" opacity=".36"`) +
              use(forestRef, 0, 0, 1, `fill="none" stroke="${c.forest}" stroke-width="5.5" opacity=".16" stroke-linejoin="round"`);
          }
        } else if (c.ink && !geom.survey) {
          body += use(forestRef, 0, 0, 1, 'fill="url(#inkForest)" stroke="none"');
        }
      }
    }
    // Physical z-order: highways/roads -> rivers -> lakes -> hills -> trees -> peaks
    if (flags.showNetworks && pRoads.length) body += roadsMarkup(c, pRoads, geom.survey, zoomRatio);
    if (flags.showWater && layers.rivers && pRivers.length) body += riversMarkup(c, pRivers);
    if (flags.showWater && layers.lakes && pLakePath) body += lakesMarkup(c, pLakePath);

    if (flags.showTerrain) {
      const targetLod = zoomRatio >= 3.0 ? 2 : zoomRatio >= 1.45 ? 1 : 0;
      if (targetLod > 0 && (geom._maxLod ?? 2) < targetLod) ensureLod(geom, targetLod);
      const glyphScale = zoomRatio > 1.45 ? 1 / Math.pow(zoomRatio, 0.65) : 1;
      const glyphPad = cellBox ? 2 : 26;

      if (layers.peaks && geom.hills?.length) {
        body += renderGlyphUses(geom.hills, "hill", Math.min(1, targetLod), glyphScale, activeBox, cellBox ? 2 : 35);
      }
      if (layers.trees && geom.trees.length) {
        const treeSrc = targetLod === 0 && geom.treesByLod ? geom.treesByLod[0] : geom.trees;
        body += renderGlyphUses(treeSrc, "tree", Math.min(1, targetLod), glyphScale, activeBox, glyphPad);
      }
      if (layers.peaks && geom.peaks.length) {
        const peakSrc = targetLod === 0 && geom.peaksByLod ? geom.peaksByLod[0] : geom.peaks;
        body += renderGlyphUses(peakSrc, "peak", targetLod, glyphScale, activeBox, cellBox ? 2 : 40);
      }
    }
    return group(`clip-path="url(#${clipRef})"`, body);
  }

  function resolveFlags(opts) {
    const disp = opts?.displayOpts || opts?.display || null;
    const showTerrain = disp ? disp.terrain !== false : true;
    const showNetworks = disp ? disp.networks !== false : true;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = disp ? disp.ornaments !== false && disp.ornament !== false : true;
    const showGrid = disp ? disp.grid !== false && showOrnaments : showOrnaments;
    const showWater = disp ? disp.water !== false : true;
    return { showTerrain, showNetworks, showBoundaries, showOrnaments, showGrid, showWater };
  }

  function terrain(c, data, symbols, precomputed, opts = {}) {
    const { geography: geo, assets } = data;
    if (geo.standard === 4 && geo.engraving) {
      const press = typeof module !== "undefined" ? require("./engraving") : AtlasEngraving;
      return press.svg(c, geo, opts, getOverlays(), data.relief);
    }
    const { layers, weights } = c;
    const geom = precomputed || prepare(data);
    const flags = resolveFlags(opts);
    const box = opts.box && opts.box !== world ? opts.box : null;
    const zoomRatio = opts.zoomRatio ?? (box ? Math.max(1, world[2] / Math.max(1, box[2])) : 1);
    const cells = geom.panelCells;

    let body = definitions(c, assets, symbols, geom, geo.panels);
    let surface = ocean(c, geo, geom, flags);
    if (cells && cells.length > 1) {
      for (let pi = 0; pi < cells.length; pi++) {
        const cellBox = cells[pi];
        const pRoads = geom.roadGeoms.filter((r) => r._panel === pi);
        const hasPanelCoast = Boolean(geom.panelCoastPaths?.[pi]);
        let pBody = "";
        if (hasPanelCoast) pBody += shoreline(c, geom, flags, `land_p${pi}`);
        if (flags.showNetworks) pBody += sealanesMarkup(c, pRoads);
        if (!geom.hasCoast || hasPanelCoast) {
          pBody += mainland(c, data, geom, flags, box, zoomRatio, geom.hasCoast ? pi : -1, cellBox);
        }
        if (layers.coast && hasPanelCoast) {
          pBody += use(`land_p${pi}`, 0, 0, 1, `fill="none" stroke="${c.pen}" stroke-width="${weights.coast}" stroke-linejoin="round"`);
        }
        if (pBody) surface += group(`clip-path="url(#panel${pi})"`, pBody);
      }
    } else {
      surface +=
        shoreline(c, geom, flags) +
        (flags.showNetworks ? sealanesMarkup(c, geom.roadGeoms) : "") +
        mainland(c, data, geom, flags, box, zoomRatio);
      if (layers.coast && geom.hasCoast) {
        surface += use("land", 0, 0, 1, `fill="none" stroke="${c.pen}" stroke-width="${weights.coast}" stroke-linejoin="round"`);
      }
    }
    if (layers.boundaries && flags.showBoundaries && geom.boundaryCurves.length) {
      let bPaths = "";
      for (const b of geom.boundaryCurves) {
        if (!c.ink) {
          bPaths += path(b.d, `stroke="${c.boundary}" fill="none" stroke-width="${round(weights.boundary + 3.2)}" opacity=".11" stroke-linecap="round" stroke-linejoin="round"`);
        }
        bPaths +=
          path(b.d, `stroke="${c.paper}" fill="none" stroke-width="${round(weights.boundary + 1.5)}" opacity="${c.modern ? ".36" : ".52"}" stroke-linecap="round" stroke-linejoin="round"`) +
          path(b.d, `stroke="${c.boundary}" stroke-dasharray="7 3 1.4 3" fill="none" stroke-width="${weights.boundary}" stroke-linecap="round" stroke-linejoin="round"`);
      }
      surface += bPaths;
    }
    if (layers.texture && assets.grain) {
      surface += rect(...world, 'fill="url(#paper)" opacity=".78"') + rect(...world, 'fill="url(#fade)"');
    } else if (layers.texture) {
      surface += rect(...world, 'fill="url(#fade)"');
    }
    if (layers.ships && flags.showTerrain) {
      const vesselId = geom.survey ? "steamer" : "ship";
      for (const args of geo.ships || []) surface += use(vesselId, ...args);
    }
    if (!opts._deferOverlays && geo.overlays?.length) {
      const ovMod = getOverlays();
      if (ovMod) surface += ovMod.renderSVG(c, geo.overlays, { ...opts, zoomRatio });
    }
    body += surface;
    return body;
  }

  terrain.prepare = prepare;
  terrain.ensureLod = ensureLod;
  return terrain;
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasTerrain;
