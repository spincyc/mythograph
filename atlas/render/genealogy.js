const AtlasGenealogy = ((base) => {
  const { circle, esc, group, path, rect, round, text, world } = base;

  const EDGE_META = {
    // Layer 1: Structural Pedigree (always shown when networks enabled)
    parent: { label: "Bloodline", glyph: "", dash: null, width: 1.55, arrow: true, group: "blood", layer: "structural" },
    ancestor: { label: "Ancestor", glyph: "⋮", dash: [4, 2], width: 1.5, arrow: true, group: "blood", layer: "structural" },
    kin: { label: "Kin", glyph: "∼", dash: [2, 3], width: 1.45, arrow: false, group: "blood", layer: "structural" },
    adoptive: { label: "Adoptive", glyph: "◇", dash: [3.2, 2.8], width: 1.35, arrow: true, group: "blood", layer: "structural" },
    foster: { label: "Foster / Ward", glyph: "◇", dash: [2.2, 3.2], width: 1.25, arrow: true, group: "blood", layer: "structural" },
    marriage: { label: "Marriage", glyph: "=", dash: null, width: 1.8, arrow: false, group: "union", layer: "structural" },
    liaison: { label: "Liaison", glyph: "≈", dash: [5, 3], width: 1.4, arrow: false, group: "union", layer: "structural" },
    "secret-parent": { label: "Secret parent", glyph: "?", dash: [6.5, 3, 1.8, 3], width: 1.65, arrow: true, group: "blood", layer: "structural" },
    eugenics: { label: "Eugenics / Breeding", glyph: "◈", dash: [7, 2.5], width: 1.75, arrow: true, group: "special", layer: "structural" },
    clone: { label: "Clone / Ghola", glyph: "◎", dash: [4.5, 2.5], width: 1.65, arrow: true, group: "special", layer: "structural" },
    divine: { label: "Divine descent", glyph: "✶", dash: [5, 2.5, 1.5, 2.5], width: 1.75, arrow: true, group: "divine", layer: "structural" },
    // Layer 2: Ontological & Temporal Overlays (toggleable via displayOpts.genealogyOverlays)
    composite: { label: "Mixture / Fusion", glyph: "⊕", dash: null, width: 2.0, arrow: true, group: "special", layer: "overlay" },
    possession: { label: "Possession / Riding", glyph: "✦", dash: [3.5, 2.5], width: 1.65, arrow: true, group: "special", layer: "overlay" },
    reincarnation: { label: "Reincarnation", glyph: "↻", dash: [7, 3.5], width: 1.75, arrow: true, group: "special", layer: "overlay" },
    identity: { label: "Same person", glyph: "≡", dash: null, width: 2.15, arrow: false, group: "special", layer: "overlay" },
    substitution: { label: "Replaces another", glyph: "⇄", dash: [6, 3], width: 1.7, arrow: true, group: "special", layer: "overlay" },
    "time-loop": { label: "Time loop", glyph: "∞", dash: [8, 3], width: 2.1, arrow: true, group: "loop", layer: "overlay" },
    bootstrap: { label: "Bootstrap paradox", glyph: "∞", dash: null, width: 2.25, arrow: true, group: "loop", layer: "overlay" },
    "world-split": { label: "World split / alt", glyph: "⑂", dash: [5.5, 3], width: 1.75, arrow: false, group: "loop", layer: "overlay" },
    creation: { label: "Created / Engineered", glyph: "✧", dash: [4, 2.5], width: 1.55, arrow: true, group: "divine", layer: "overlay" },
    "recursive-liaison": { label: "Recursive liaison", glyph: "≈", dash: [5, 3], width: 1.65, arrow: false, group: "loop", layer: "overlay" },
  };

  const UNION_GLYPH = {
    marriage: "=",
    liaison: "≈",
    breeding: "◈",
    secret: "?",
    incest: "×",
    crossworld: "⑂",
  };

  function isOverlayEdge(e) {
    if (!e) return false;
    if (e.layer === "structural") return false;
    if (e.layer === "overlay") return true;
    return EDGE_META[e.kind]?.layer === "overlay";
  }

  function edgeColor(c, kind) {
    if (c.ink) return c.pen;
    const g = EDGE_META[kind]?.group || "blood";
    if (kind === "secret-parent") return c.accent || c.loop;
    if (g === "loop") return c.loop || c.accent;
    if (g === "special") return kind === "clone" || kind === "reincarnation" ? c.water || c.special : c.special || c.accent;
    if (g === "divine") return c.divine || c.trim;
    if (g === "union") return c.union || c.trim;
    return c.blood || c.pen;
  }

  function unionColor(c, kind) {
    if (c.ink) return c.pen;
    if (kind === "incest" || kind === "secret") return c.accent || c.loop;
    if (kind === "breeding") return c.special || c.trim;
    if (kind === "crossworld") return c.loop || c.special;
    return c.union || c.trim;
  }

  function estWidth(str, size, weightScale = 1) {
    if (!str) return 0;
    let u = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if ("ilI1|.,:;'!jtfr()[] /·`–-".includes(ch)) u += 0.56;
      else if ("MWmw@#%&QGODÆŒ".includes(ch)) u += 1.28;
      else if (ch >= "A" && ch <= "Z") u += 1.1;
      else u += 0.95;
    }
    return u * size * 0.53 * weightScale;
  }

  function wrapText(str, maxW, fontSize) {
    const words = String(str || "").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = cur + " " + words[i];
      if (estWidth(next, fontSize) <= maxW) cur = next;
      else {
        lines.push(cur);
        cur = words[i];
      }
    }
    lines.push(cur);
    return lines;
  }

  // Search can lead to a disputed name or disguise. Only explicitly assigned
  // route names are safe to use when following a person between books.
  function otherNames(node) {
    const names = new Set([...(node.aliases || []), ...(node.routeNames || []), ...(node.forms || []).map((f) => f.name)]);
    names.delete(node.name);
    return [...names];
  }

  function cardRect(node) {
    const rawSub = [node.dates, node.epithet].filter(Boolean).join(" · ");
    const nameSize = node.major ? 10.4 : 9.5;
    const origNameW = estWidth(node.name, node.major ? 10.2 : 9.2, node.major ? 1.05 : 1.02);
    const origSubW = rawSub ? estWidth(rawSub, 7.4, 0.98) : 0;
    const hasBadge =
      node.kind === "god" ||
      node.kind === "composite" ||
      node.kind === "clone" ||
      node.kind === "paradox" ||
      node.kind === "ai" ||
      node.status === "inferred" ||
      node.status === "disputed" ||
      node.status === "erased";
    const origPadX = hasBadge ? 28 : 22;
    const origW = Math.max(78, Math.min(220, Math.max(origNameW, origSubW) + origPadX));
    // Keep outer card footprint tightly aligned with calibrated pedigree coordinates while comfortably fitting 8.6–8.8px subtitles
    const nameW = estWidth(node.name, nameSize, node.major ? 1.04 : 1.01);
    const subW86 = rawSub ? estWidth(rawSub, 8.6, 0.94) : 0;
    const neededW = Math.max(nameW + (hasBadge ? 22 : 15), subW86 + 11);
    const autoW = Math.max(origW, Math.min(226, neededW));
    const minH = rawSub ? (node.major ? 36 : 34) : node.major ? 26 : 24;
    const w = Math.max(node.w ?? 0, round(autoW));
    const h = Math.max(node.h ?? 0, minH);
    const x = round(node.at[0] - w / 2);
    const y = round(node.at[1] - h / 2);
    const subSize = rawSub && estWidth(rawSub, 8.8, 0.94) <= w - 11 ? 8.8 : 8.6;
    return {
      x,
      y,
      w,
      h,
      cx: node.at[0],
      cy: node.at[1],
      displayName: node.name,
      sub: rawSub,
      nameSize,
      subSize,
      hasBadge,
      origW: Math.max(node.w ?? 0, round(origW)),
    };
  }

  function segHitsBox(x1, y1, x2, y2, rx, ry, rw, rh, pad = 1.5) {
    const xmin = rx - pad, xmax = rx + rw + pad, ymin = ry - pad, ymax = ry + rh + pad;
    let t0 = 0, t1 = 1;
    const dx = x2 - x1, dy = y2 - y1;
    const p = [-dx, dx, -dy, dy];
    const q = [x1 - xmin, xmax - x1, y1 - ymin, ymax - y1];
    for (let i = 0; i < 4; i++) {
      if (Math.abs(p[i]) < 1e-9) {
        if (q[i] < 0) return false;
      } else {
        const t = q[i] / p[i];
        if (p[i] < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }

  function distPtToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 1e-6 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function polyHitsCards(pts, nodes, ignoreIds, pad = 1.5) {
    let hits = 0;
    for (let ni = 0; ni < nodes.length; ni++) {
      const n = nodes[ni];
      if (ignoreIds.has(n.id)) continue;
      const r = n._rect;
      for (let i = 1; i < pts.length; i++) {
        if (segHitsBox(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], r.x, r.y, r.w, r.h, pad)) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }

  function polyHitsHeaders(pts, headerRects) {
    let hits = 0;
    for (let hi = 0; hi < headerRects.length; hi++) {
      const hr = headerRects[hi];
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
        // Penalize horizontal corridors striking through panel header strips (vertical entries dropping through are allowed)
        if (Math.abs(y1 - y2) <= 2 && Math.abs(x2 - x1) > 8) {
          if (segHitsBox(x1, y1, x2, y2, hr.x, hr.y, hr.w, hr.h, 1)) {
            hits++;
            break;
          }
        }
      }
    }
    return hits;
  }

  function polyHitsUnions(pts, unions, minDist = 11.5) {
    let hits = 0;
    for (let ui = 0; ui < unions.length; ui++) {
      const [ux, uy] = unions[ui].at;
      for (let i = 1; i < pts.length; i++) {
        if (distPtToSeg(ux, uy, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) < minDist) {
          hits++;
          break;
        }
      }
    }
    return hits;
  }

  function polyHitsRect(pts, box, pad = 2) {
    if (!box) return false;
    for (let i = 1; i < pts.length; i++) {
      if (segHitsBox(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], box.x, box.y, box.w, box.h, pad)) return true;
    }
    return false;
  }

  function isOrthogonalWaypoints(via) {
    if (!via || via.length < 2) return false;
    for (let i = 1; i < via.length; i++) {
      const dx = Math.abs(via[i][0] - via[i - 1][0]);
      const dy = Math.abs(via[i][1] - via[i - 1][1]);
      if (dx > 1.5 && dy > 1.5) return false;
    }
    return true;
  }

  function buildFromVia(fromNode, toNode, via) {
    const firstVia = via[0];
    const lastVia = via[via.length - 1];
    const p0 = anchorOnRect(fromNode._rect, firstVia[0], firstVia[1]);
    const p1 = anchorOnRect(toNode._rect, lastVia[0], lastVia[1]);
    const pts = [p0, ...via, p1];
    return { ...buildRoundedPolyline(pts, 8), _viaPts: via.map((p) => [p[0], p[1]]) };
  }

  function anchorOnRect(r, tx, ty) {
    const dx = tx - r.cx;
    const dy = ty - r.cy;
    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return [r.cx, round(r.y + r.h + 1.5)];
    const hw = r.w / 2 + 1.5;
    const hh = r.h / 2 + 1.5;
    const sx = Math.abs(dx) > 1e-4 ? hw / Math.abs(dx) : Infinity;
    const sy = Math.abs(dy) > 1e-4 ? hh / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return [round(r.cx + dx * s), round(r.cy + dy * s)];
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

  function buildRoundedPolyline(rawPts, cornerR = 8) {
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
    const segMids = [];
    let segOrigin = pts[0];

    for (let i = 1; i < pts.length - 1; i++) {
      const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
      const dx1 = cur[0] - prev[0], dy1 = cur[1] - prev[1];
      const dx2 = next[0] - cur[0], dy2 = next[1] - cur[1];
      const l1 = Math.hypot(dx1, dy1) || 1;
      const l2 = Math.hypot(dx2, dy2) || 1;
      const r = Math.min(cornerR, l1 * 0.42, l2 * 0.42);
      const b0 = [round(cur[0] - (dx1 / l1) * r), round(cur[1] - (dy1 / l1) * r)];
      const b1 = [round(cur[0] + (dx2 / l2) * r), round(cur[1] + (dy2 / l2) * r)];
      const segLen = Math.hypot(b0[0] - segOrigin[0], b0[1] - segOrigin[1]);
      segMids.push({
        len: segLen,
        interior: i >= 2,
        mid: [round((segOrigin[0] + b0[0]) / 2), round((segOrigin[1] + b0[1]) / 2)],
      });
      d += `L${b0[0]} ${b0[1]}Q${round(cur[0])} ${round(cur[1])} ${b1[0]} ${b1[1]}`;
      sampled.push(b0);
      for (let s = 1; s <= 4; s++) {
        const t = s / 4, u = 1 - t;
        sampled.push([
          round(u * u * b0[0] + 2 * u * t * cur[0] + t * t * b1[0]),
          round(u * u * b0[1] + 2 * u * t * cur[1] + t * t * b1[1]),
        ]);
      }
      segOrigin = b1;
    }

    const last = pts[pts.length - 1];
    const tailLen = Math.hypot(last[0] - segOrigin[0], last[1] - segOrigin[1]);
    segMids.push({
      len: tailLen,
      interior: false,
      mid: [round((segOrigin[0] + last[0]) / 2), round((segOrigin[1] + last[1]) / 2)],
    });
    d += `L${round(last[0])} ${round(last[1])}`;
    sampled.push(last);

    let best = segMids[0];
    let bestScore = -1;
    for (const sm of segMids) {
      const score = sm.len * (sm.interior ? 1.25 : 0.85);
      if (score > bestScore) {
        bestScore = score;
        best = sm;
      }
    }
    const prevPt = pts[pts.length - 2];
    return {
      d,
      pts: sampled,
      mid: best.mid,
      end: last,
      angle: Math.atan2(last[1] - prevPt[1], last[0] - prevPt[0]),
    };
  }

  function computeEdgePath(fromNode, toNode, edge) {
    if (fromNode.id === toNode.id) {
      const r = fromNode._rect;
      const sx = r.cx + r.w * 0.25, sy = r.y;
      const ex = r.cx + r.w * 0.5, ey = r.cy - r.h * 0.15;
      const c1 = [sx + 18, sy - 34], c2 = [ex + 34, ey - 18];
      const d = `M${round(sx)} ${round(sy)}C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(ex)} ${round(ey)}`;
      return {
        d,
        pts: [[sx, sy], c1, c2, [ex, ey]],
        mid: [round(r.cx + r.w * 0.5 + 16), round(r.y - 16)],
        end: [ex, ey],
        angle: Math.atan2(ey - c2[1], ex - c2[0]),
      };
    }

    if (edge.via && edge.via.length) {
      const firstVia = edge.via[0];
      const lastVia = edge.via[edge.via.length - 1];
      const p0 = anchorOnRect(fromNode._rect, firstVia[0], firstVia[1]);
      const p1 = anchorOnRect(toNode._rect, lastVia[0], lastVia[1]);
      const pts = [p0, ...edge.via, p1];
      if (pts.length === 3) {
        const d = `M${round(pts[0][0])} ${round(pts[0][1])}Q${round(pts[1][0])} ${round(pts[1][1])} ${round(pts[2][0])} ${round(pts[2][1])}`;
        const mid = [
          round(0.25 * pts[0][0] + 0.5 * pts[1][0] + 0.25 * pts[2][0]),
          round(0.25 * pts[0][1] + 0.5 * pts[1][1] + 0.25 * pts[2][1]),
        ];
        return {
          d,
          pts: sampleQuad(pts[0], pts[1], pts[2]),
          mid,
          end: p1,
          angle: Math.atan2(p1[1] - pts[1][1], p1[0] - pts[1][0]),
        };
      }
      return {
        ...buildRoundedPolyline(pts, 8),
        _viaPts: isOrthogonalWaypoints(edge.via) ? edge.via.map((p) => [p[0], p[1]]) : null,
      };
    }

    const r0 = fromNode._rect, r1 = toNode._rect;
    const meta = EDGE_META[edge.kind] || EDGE_META.parent;
    const isParentish =
      (edge.kind === "parent" || edge.kind === "adoptive" || edge.kind === "foster" || edge.kind === "secret-parent" || edge.kind === "eugenics" || edge.kind === "divine") &&
      edge.curve === undefined;
    if (isParentish && r1.cy > r0.cy + 26 && Math.abs(r1.cx - r0.cx) < 260) {
      const sx = r0.cx, sy = round(r0.y + r0.h + 1);
      const ex = r1.cx, ey = round(r1.y - 1.5);
      const my = round((sy + ey) / 2);
      if (Math.abs(ex - sx) < 2) {
        return {
          d: `M${sx} ${sy}L${ex} ${ey}`,
          pts: [[sx, sy], [ex, ey]],
          mid: [sx, my],
          end: [ex, ey],
          angle: Math.PI / 2,
        };
      }
      return {
        ...buildRoundedPolyline([[sx, sy], [sx, my], [ex, my], [ex, ey]], 7),
        _viaPts: [[sx, my], [ex, my]],
      };
    }

    // Smooth curved or straight arc (adjacent horizontal identity edges stay cleanly horizontal)
    const dx = r1.cx - r0.cx, dy = r1.cy - r0.cy;
    const dist = Math.hypot(dx, dy) || 1;
    let curve = edge.curve;
    if (curve === undefined) {
      if (edge.kind === "identity" && Math.abs(dy) < 12 && dist < (r0.w + r1.w) / 2 + 80) {
        curve = 0;
      } else if (meta.group === "loop" || dy < -10) {
        curve = Math.min(90, Math.max(30, dist * 0.2));
      } else if (meta.group === "special" || meta.group === "divine") {
        curve = Math.min(54, Math.max(18, dist * 0.13));
      } else {
        curve = 0;
      }
    }
    const nx = -dy / dist, ny = dx / dist;
    const cp = [round((r0.cx + r1.cx) / 2 + nx * curve), round((r0.cy + r1.cy) / 2 + ny * curve)];
    const p0 = anchorOnRect(r0, cp[0], cp[1]);
    const p1 = anchorOnRect(r1, cp[0], cp[1]);
    if (Math.abs(curve) < 1) {
      const d = `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}`;
      return {
        d,
        pts: [p0, p1],
        mid: [round((p0[0] + p1[0]) / 2), round((p0[1] + p1[1]) / 2)],
        end: p1,
        angle: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]),
      };
    }
    const d = `M${p0[0]} ${p0[1]}Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
    const mid = [
      round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
      round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
    ];
    return {
      d,
      pts: sampleQuad(p0, cp, p1),
      mid,
      end: p1,
      angle: Math.atan2(p1[1] - cp[1], p1[0] - cp[0]),
    };
  }

  function prepare(geo) {
    const houses = geo.houses || [];
    const houseById = new Map(houses.map((h) => [h.id, h]));
    const bands = geo.bands || [];
    const nodes = (geo.nodes || []).map((n) => {
      const r = cardRect(n);
      const houseObj = n.house ? houseById.get(n.house) : null;
      return { ...n, _rect: r, _houseObj: houseObj };
    });

    // Adaptive Card Fit Pass: keep lifted typography (8.6–8.8px subtitles) cleanly inside panels with >= 8px gaps
    for (const n of nodes) {
      const r = n._rect;
      const host = bands.find((b) => r.cx >= b.left - 1 && r.cx <= b.right + 1 && r.cy >= b.top - 1 && r.cy <= b.bottom + 1);
      if (host) {
        const maxHalf = Math.min(r.cx - (host.left + 3), host.right - 3 - r.cx);
        if (maxHalf > 20 && r.w > maxHalf * 2) {
          r.w = round(maxHalf * 2);
          r.x = round(r.cx - r.w / 2);
        }
      }
    }
    const MIN_CARD_GAP = 8;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i]._rect;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j]._rect;
        if (!(a.y < b.y + b.h + 2 && a.y + a.h + 2 > b.y)) continue;
        const distX = Math.abs(b.cx - a.cx);
        const need = (a.w + b.w) / 2 + MIN_CARD_GAP;
        if (need > distX && distX > 40) {
          const excess = need - distX;
          const totalW = a.w + b.w;
          a.w = Math.max(64, round(a.w - excess * (a.w / totalW) - 0.5));
          b.w = Math.max(64, round(b.w - excess * (b.w / totalW) - 0.5));
          a.x = round(a.cx - a.w / 2);
          b.x = round(b.cx - b.w / 2);
        }
      }
    }
    // Check if any card's slight widening causes a union segment piercing; if so, revert that card to calibrated origW
    const rawUnions = geo.unions || [];
    const nodeByIdPre = new Map(nodes.map((n) => [n.id, n]));
    for (const u of rawUnions) {
      const rel = new Set([...u.partners, ...(u.children || [])]);
      const pNodes = u.partners.map((id) => nodeByIdPre.get(id)).filter(Boolean);
      const cNodes = (u.children || []).map((id) => nodeByIdPre.get(id)).filter(Boolean);
      const [ux, uy] = u.at;
      const segs = [];
      for (const pn of pNodes) segs.push([anchorOnRect(pn._rect, ux, uy), [ux, uy]]);
      if (cNodes.length) {
        const minChildTop = Math.min(...cNodes.map((cn) => cn._rect.y));
        const busY = u.busY !== undefined ? round(u.busY) : minChildTop > uy + 14 ? round(uy + (minChildTop - uy) * 0.52) : round(uy + 16);
        for (const cn of cNodes) {
          const ex = cn._rect.cx;
          const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
          segs.push([[ux, uy], [ux, busY]], [[ux, busY], [ex, busY]], [[ex, busY], [ex, ey]]);
        }
      }
      for (const n of nodes) {
        if (rel.has(n.id)) continue;
        const r = n._rect;
        if (r.w <= r.origW) continue;
        const hit = segs.some(([a, b]) => segHitsBox(a[0], a[1], b[0], b[1], r.x, r.y, r.w, r.h, 1.5));
        if (hit) {
          r.w = r.origW;
          r.x = round(r.cx - r.w / 2);
        }
      }
    }
    // Fit card font sizes cleanly inside final card widths (preserving >= 8.6px subtitle floor whenever width fits)
    for (const n of nodes) {
      const r = n._rect;
      const maxNameW = r.w - (r.hasBadge ? 20 : 12);
      const nameWt = n.major ? 1.04 : 1.01;
      while (r.nameSize > 8.6 && estWidth(r.displayName, r.nameSize, nameWt) > maxNameW) {
        r.nameSize = round(r.nameSize - 0.25);
      }
      if (r.sub) {
        const maxSubW = r.w - 9;
        while (r.subSize > 8.6 && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
          r.subSize = round(r.subSize - 0.1);
        }
        while (r.subSize > 8.0 && estWidth(r.sub, r.subSize, 0.94) > maxSubW) {
          r.subSize = round(r.subSize - 0.15);
        }
      }
    }

    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const diagramStops = new Set(nodes.map((n) => n.name));
    const adjById = new Map(
      nodes.map((n) => [
        n.id,
        { edges: [], unions: [], capsulePeers: [], partners: new Set(), parents: new Set(), children: new Set() },
      ]),
    );

    // Group horizontal identity capsules
    const capsuleMap = new Map();
    for (const n of nodes) {
      if (!n.capsule) continue;
      if (!capsuleMap.has(n.capsule)) capsuleMap.set(n.capsule, []);
      capsuleMap.get(n.capsule).push(n);
    }
    const capsules = [];
    for (const [id, members] of capsuleMap) {
      if (members.length < 2) continue;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const m of members) {
        minX = Math.min(minX, m._rect.x);
        minY = Math.min(minY, m._rect.y);
        maxX = Math.max(maxX, m._rect.x + m._rect.w);
        maxY = Math.max(maxY, m._rect.y + m._rect.h);
        const adj = adjById.get(m.id);
        if (adj) adj.capsulePeers = members.filter((o) => o.id !== m.id);
      }
      capsules.push({
        id,
        members,
        x: round(minX - 6),
        y: round(minY - 6),
        w: round(maxX - minX + 12),
        h: round(maxY - minY + 12),
      });
    }

    const unions = (geo.unions || []).map((u, idx) => {
      const partnerNodes = u.partners.map((pid) => nodeById.get(pid)).filter(Boolean);
      const childNodes = (u.children || []).map((cid) => nodeById.get(cid)).filter(Boolean);
      const [ux, uy] = u.at;
      const partnerSegs = partnerNodes.map((pn) => {
        const p0 = anchorOnRect(pn._rect, ux, uy);
        return { node: pn, pts: [p0, [ux, uy]], d: `M${p0[0]} ${p0[1]}L${round(ux)} ${round(uy)}` };
      });
      let childDropD = "";
      const childSegs = [];
      if (childNodes.length) {
        const minChildTop = Math.min(...childNodes.map((cn) => cn._rect.y));
        const busY =
          u.busY !== undefined
            ? round(u.busY)
            : minChildTop > uy + 14
              ? round(uy + (minChildTop - uy) * 0.52)
              : round(uy + 16);
        const xs = childNodes.map((cn) => cn._rect.cx);
        const minX = Math.min(ux, ...xs);
        const maxX = Math.max(ux, ...xs);
        childDropD += `M${round(ux)} ${round(uy)}V${busY}`;
        if (maxX - minX > 1) childDropD += `M${round(minX)} ${busY}H${round(maxX)}`;
        for (const cn of childNodes) {
          const ex = cn._rect.cx;
          const ey = cn._rect.y > busY ? round(cn._rect.y - 1.5) : round(cn._rect.y + cn._rect.h + 1.5);
          childDropD += `M${round(ex)} ${busY}V${ey}`;
          childSegs.push({
            node: cn,
            pts: [[ux, uy], [ux, busY], [ex, busY], [ex, ey]],
            end: [ex, ey],
            down: cn._rect.y > busY,
          });
        }
      }
      const item = { ...u, _idx: idx, partnerNodes, childNodes, partnerSegs, childDropD, childSegs };
      for (const pn of partnerNodes) {
        const a = adjById.get(pn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const other of partnerNodes) if (other.id !== pn.id) a.partners.add(other.id);
        for (const cn of childNodes) a.children.add(cn.id);
      }
      for (const cn of childNodes) {
        const a = adjById.get(cn.id);
        if (!a) continue;
        a.unions.push(item);
        for (const pn of partnerNodes) a.parents.add(pn.id);
      }
      return item;
    });

    const edges = (geo.edges || [])
      .map((e, idx) => {
        const fromNode = nodeById.get(e.from);
        const toNode = nodeById.get(e.to);
        if (!fromNode || !toNode) return null;
        const geom = computeEdgePath(fromNode, toNode, e);
        const overlay = isOverlayEdge(e);
        const item = { ...e, _idx: idx, _overlay: overlay, fromNode, toNode, ...geom };
        adjById.get(fromNode.id)?.edges.push(item);
        if (toNode.id !== fromNode.id) adjById.get(toNode.id)?.edges.push(item);
        return item;
      })
      .filter(Boolean);

    // ── Obstacle-Aware Corridor Routing, Panel-Header Clearance, Card Padding & 6px Parallel Lane Separation ──
    const headerRects = bands.map((b) => ({
      id: b.id,
      x: b.left + 2,
      y: b.top - 1,
      w: b.right - b.left - 4,
      h: 27,
      bandTop: b.top,
      bandBot: b.bottom,
    }));
    const cartoucheBox = geo.cartouche
      ? { x: geo.cartouche[0] - 250, y: geo.cartouche[1] - 24, w: 500, h: 48 }
      : null;

    const evalEdgePenalty = (pts, ignoreIds) => {
      const strictHits = polyHitsCards(pts, nodes, ignoreIds, 1.5);
      const grazeHits = polyHitsCards(pts, nodes, ignoreIds, 6.5);
      const hdrHits = polyHitsHeaders(pts, headerRects);
      const unionHits = polyHitsUnions(pts, unions, 11.5);
      const cartHit = polyHitsRect(pts, cartoucheBox, 2) ? 1 : 0;
      let oob = 0;
      for (const p of pts) {
        if (p[0] < 16 || p[0] > 1384 || p[1] < 18 || p[1] > 922) {
          oob++;
          break;
        }
      }
      return strictHits * 5000 + hdrHits * 140 + unionHits * 90 + grazeHits * 55 + cartHit * 110 + oob * 240;
    };

    // Pass A: Nudge orthogonal edge corridors out of card piercings, panel headers, union medallions & card grazes (2 sweeps)
    for (let sweep = 0; sweep < 2; sweep++) {
      for (const e of edges) {
        if (!e._viaPts || e._viaPts.length < 2) continue;
        const ignore = new Set([e.from, e.to]);
        let curPen = evalEdgePenalty(e.pts, ignore);
        if (curPen === 0) continue;

        const via = e._viaPts.map((p) => [p[0], p[1]]);
        for (let si = 0; si < via.length - 1; si++) {
          const a = via[si], b = via[si + 1];
          const isH = Math.abs(a[1] - b[1]) <= 1.5 && Math.abs(b[0] - a[0]) > 4;
          const isV = Math.abs(a[0] - b[0]) <= 1.5 && Math.abs(b[1] - a[1]) > 4;
          if (isH) {
            const origY = a[1];
            const hitHdr = headerRects.find((hr) =>
              segHitsBox(a[0], origY, b[0], origY, hr.x, hr.y, hr.w, hr.h, 1),
            );
            const candYs = [];
            if (hitHdr) {
              candYs.push(
                hitHdr.bandTop - 9,
                hitHdr.bandTop - 15,
                hitHdr.bandTop - 21,
                hitHdr.bandTop - 6,
                hitHdr.bandTop + 28,
              );
            }
            for (const dy of [-6, 6, -10, 10, -15, 15, -20, 20, -26, 26, -34, 34, 42, -42]) {
              candYs.push(round(origY + dy));
            }
            let bestY = origY, bestPen = curPen, bestGeom = null;
            for (const cy of candYs) {
              if (cy < 20 || cy > 918) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][1] = cy;
              trial[si + 1][1] = cy;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(cy - origY) * 0.08;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestY = cy;
                bestGeom = g;
                if (pen < 4) break;
              }
            }
            if (bestGeom) {
              via[si][1] = bestY;
              via[si + 1][1] = bestY;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          } else if (isV) {
            const origX = a[0];
            let bestX = origX, bestPen = curPen, bestGeom = null;
            for (const dx of [-6, 6, -10, 10, -15, 15, -20, 20, -26, 26, -34, 34]) {
              const cx = round(origX + dx);
              if (cx < 18 || cx > 1382) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][0] = cx;
              trial[si + 1][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(dx) * 0.08;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestX = cx;
                bestGeom = g;
                if (pen < 4) break;
              }
            }
            if (bestGeom) {
              via[si][0] = bestX;
              via[si + 1][0] = bestX;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          }
        }
        // Also check terminal vertical drops (fromNode -> via[0] or via[last] -> toNode) if they still pierce a card
        if (polyHitsCards(e.pts, nodes, ignore, 1.5) > 0) {
          for (const endIdx of [0, via.length - 1]) {
            const origX = via[endIdx][0];
            let bestX = origX, bestPen = curPen, bestGeom = null;
            for (const dx of [6, -6, 12, -12, 18, -18, 26, -26]) {
              const cx = round(origX + dx);
              if (cx < 18 || cx > 1382) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[endIdx][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              const pen = evalEdgePenalty(g.pts, ignore) + Math.abs(dx) * 0.1;
              if (pen < bestPen - 1) {
                bestPen = pen;
                bestX = cx;
                bestGeom = g;
                if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0) break;
              }
            }
            if (bestGeom) {
              via[endIdx][0] = bestX;
              Object.assign(e, bestGeom);
              curPen = evalEdgePenalty(e.pts, ignore);
            }
          }
        }
        e._viaPts = via;
      }
    }

    // Pass B: Separate parallel orthogonal corridor segments by 6px so multi-way bundles never stack!
    const LANE_SEP = 6;
    const hOccupied = [];
    const vOccupied = [];
    for (const u of unions) {
      if (u.childSegs.length) {
        const by = u.childSegs[0].pts[1][1];
        const xs = u.childSegs.map((cs) => cs.pts[2][0]);
        hOccupied.push({ y: by, x0: Math.min(u.at[0], ...xs), x1: Math.max(u.at[0], ...xs), owner: "u" + u._idx });
      }
    }
    for (const e of edges) {
      if (!e._viaPts || e._viaPts.length < 2) continue;
      const ignore = new Set([e.from, e.to]);
      const via = e._viaPts;
      let changed = false;
      for (let si = 0; si < via.length - 1; si++) {
        const a = via[si], b = via[si + 1];
        const isH = Math.abs(a[1] - b[1]) <= 1.5 && Math.abs(b[0] - a[0]) > 10;
        const isV = Math.abs(a[0] - b[0]) <= 1.5 && Math.abs(b[1] - a[1]) > 10;
        if (isH) {
          const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]);
          const origY = a[1];
          const conflicts = (ty) =>
            hOccupied.some(
              (o) => Math.abs(o.y - ty) < LANE_SEP - 0.5 && Math.min(x1, o.x1) > Math.max(x0, o.x0) + 4,
            );
          if (conflicts(origY)) {
            const basePen = evalEdgePenalty(e.pts, ignore);
            for (const dy of [-LANE_SEP, LANE_SEP, -LANE_SEP * 2, LANE_SEP * 2, -LANE_SEP * 3, LANE_SEP * 3]) {
              const cy = round(origY + dy);
              if (cy < 20 || cy > 918 || conflicts(cy)) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][1] = cy;
              trial[si + 1][1] = cy;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0 && evalEdgePenalty(g.pts, ignore) <= basePen + 5) {
                via[si][1] = cy;
                via[si + 1][1] = cy;
                Object.assign(e, g);
                changed = true;
                break;
              }
            }
          }
          hOccupied.push({ y: via[si][1], x0, x1, owner: "e" + e._idx });
        } else if (isV) {
          const y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]);
          const origX = a[0];
          const conflicts = (tx) =>
            vOccupied.some(
              (o) =>
                o.from !== e.from &&
                Math.abs(o.x - tx) < LANE_SEP - 0.5 &&
                Math.min(y1, o.y1) > Math.max(y0, o.y0) + 4,
            );
          if (conflicts(origX)) {
            const basePen = evalEdgePenalty(e.pts, ignore);
            for (const dx of [-LANE_SEP, LANE_SEP, -LANE_SEP * 2, LANE_SEP * 2, -LANE_SEP * 3, LANE_SEP * 3]) {
              const cx = round(origX + dx);
              if (cx < 18 || cx > 1382 || conflicts(cx)) continue;
              const trial = via.map((p) => [p[0], p[1]]);
              trial[si][0] = cx;
              trial[si + 1][0] = cx;
              const g = buildFromVia(e.fromNode, e.toNode, trial);
              if (polyHitsCards(g.pts, nodes, ignore, 1.5) === 0 && evalEdgePenalty(g.pts, ignore) <= basePen + 5) {
                via[si][0] = cx;
                via[si + 1][0] = cx;
                Object.assign(e, g);
                changed = true;
                break;
              }
            }
          }
          vOccupied.push({ x: via[si][0], y0, y1, from: e.from, owner: "e" + e._idx });
        }
      }
      if (changed) e._viaPts = via;
    }

    // Pass C: Heal any curved/straight edge that pierces a card or passes directly through a union medallion
    for (const e of edges) {
      if (e.from === e.to) continue;
      const ignore = new Set([e.from, e.to]);
      const strictHits = polyHitsCards(e.pts, nodes, ignore, 1.5);
      const unionHits = !e._viaPts && !(e.via && e.via.length) && e.kind !== "identity" ? polyHitsUnions(e.pts, unions, 11) : 0;
      if (strictHits === 0 && unionHits === 0) continue;

      const r0 = e.fromNode._rect, r1 = e.toNode._rect;
      const dx = r1.cx - r0.cx, dy = r1.cy - r0.cy;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist, ny = dx / dist;
      const curCurve = e.curve ?? 0;
      const basePen = evalEdgePenalty(e.pts, ignore);
      let bestPen = basePen;
      let bestSpec = null;
      const deltas = strictHits > 0
        ? [10, -10, 20, -20, 32, -32, 46, -46, 62, -62, 80, -80, 100, -100, 125, -125]
        : [26, -26, 40, -40, 56, -56];
      for (const delta of deltas) {
        const bend = curCurve + delta;
        const cp = [round((r0.cx + r1.cx) / 2 + nx * bend), round((r0.cy + r1.cy) / 2 + ny * bend)];
        const p0 = anchorOnRect(r0, cp[0], cp[1]);
        const p1 = anchorOnRect(r1, cp[0], cp[1]);
        const sampled = sampleQuad(p0, cp, p1);
        const pen = evalEdgePenalty(sampled, ignore) + Math.abs(delta) * 0.15;
        if (pen < bestPen - 1) {
          bestPen = pen;
          bestSpec = { p0, cp, p1, sampled };
          if (polyHitsCards(sampled, nodes, ignore, 1.5) === 0 && polyHitsUnions(sampled, unions, 11) === 0 && pen < 40) break;
        }
      }
      if (bestSpec) {
        const { p0, cp, p1, sampled } = bestSpec;
        e.d = `M${p0[0]} ${p0[1]}Q${cp[0]} ${cp[1]} ${p1[0]} ${p1[1]}`;
        e.pts = sampled;
        e.mid = [
          round(0.25 * p0[0] + 0.5 * cp[0] + 0.25 * p1[0]),
          round(0.25 * p0[1] + 0.5 * cp[1] + 0.25 * p1[1]),
        ];
        e.end = p1;
        e.angle = Math.atan2(p1[1] - cp[1], p1[0] - cp[0]);
      }
    }

    // Pass D: Slide edge glyph medallions cleanly along each edge away from cards, unions & sibling medallions
    const placedMedallions = unions.map((u) => [u.at[0], u.at[1]]);
    for (const e of edges) {
      const meta = EDGE_META[e.kind] || EDGE_META.parent;
      const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
      if (!glyph || !e.pts || e.pts.length < 2) continue;
      // Compute cumulative arc length along e.pts
      const cum = [0];
      for (let i = 1; i < e.pts.length; i++) {
        cum.push(cum[i - 1] + Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][1] - e.pts[i - 1][1]));
      }
      const totalLen = cum[cum.length - 1];
      if (totalLen < 24) {
        placedMedallions.push([e.mid[0], e.mid[1]]);
        continue;
      }
      const sampleAtFrac = (frac) => {
        const target = frac * totalLen;
        for (let i = 1; i < cum.length; i++) {
          if (cum[i] >= target) {
            const span = cum[i] - cum[i - 1] || 1;
            const u = (target - cum[i - 1]) / span;
            return [
              round(e.pts[i - 1][0] + (e.pts[i][0] - e.pts[i - 1][0]) * u),
              round(e.pts[i - 1][1] + (e.pts[i][1] - e.pts[i - 1][1]) * u),
            ];
          }
        }
        return e.mid;
      };
      const scoreMedallion = (pt, bias) => {
        const [mx, my] = pt;
        let cost = bias;
        for (const n of nodes) {
          const r = n._rect;
          if (mx >= r.x - 10 && mx <= r.x + r.w + 10 && my >= r.y - 10 && my <= r.y + r.h + 10) cost += 500;
        }
        for (const hr of headerRects) {
          if (mx >= hr.x - 6 && mx <= hr.x + hr.w + 6 && my >= hr.y - 6 && my <= hr.y + hr.h + 6) cost += 220;
        }
        for (const pm of placedMedallions) {
          const d = Math.hypot(mx - pm[0], my - pm[1]);
          if (d < 18) cost += 420 + (18 - d) * 15;
        }
        // Also avoid sitting directly atop any OTHER edge's stroke (prevents overlay strokes crossing through structural medallions!)
        for (const oe of edges) {
          if (oe === e || !oe.pts || oe.pts.length < 2) continue;
          for (let k = 1; k < oe.pts.length; k++) {
            if (distPtToSeg(mx, my, oe.pts[k - 1][0], oe.pts[k - 1][1], oe.pts[k][0], oe.pts[k][1]) < 9.5) {
              cost += 180;
              break;
            }
          }
        }
        return cost;
      };
      let bestPt = e.mid;
      let bestScore = scoreMedallion(e.mid, 0);
      if (bestScore > 0) {
        const fracs = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.2, 0.8];
        for (let fi = 0; fi < fracs.length; fi++) {
          const cand = sampleAtFrac(fracs[fi]);
          const sc = scoreMedallion(cand, Math.abs(fracs[fi] - 0.5) * 18);
          if (sc < bestScore) {
            bestScore = sc;
            bestPt = cand;
            if (sc < 12) break;
          }
        }
      }
      e.mid = bestPt;
      placedMedallions.push([bestPt[0], bestPt[1]]);
    }

    const hasOverlays = edges.some((e) => e._overlay) || capsules.length > 0;

    const annotations = (geo.annotations || []).map((a) => {
      const width = a.width ?? 190;
      const lines = wrapText(a.text, width - 16, 8.2);
      const h = (a.title ? 16 : 6) + lines.length * 10.5 + 8;
      return { ...a, width, h, lines };
    });

    return {
      cartouche: geo.cartouche || null,
      houses,
      houseById,
      bands,
      capsules,
      nodes,
      nodeById,
      unions,
      edges,
      hasOverlays,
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

  function arrowSVG(end, angle, color, size = 5.4) {
    const a1 = angle + Math.PI * 0.82;
    const a2 = angle - Math.PI * 0.82;
    const p1 = `${round(end[0] + Math.cos(a1) * size)},${round(end[1] + Math.sin(a1) * size)}`;
    const p2 = `${round(end[0] + Math.cos(a2) * size)},${round(end[1] + Math.sin(a2) * size)}`;
    return path(`M${round(end[0])},${round(end[1])}L${p1}L${p2}Z`, `fill="${color}" stroke="none"`);
  }

  function render(c, geo, geom, data, opts = {}) {
    const disp = opts.displayOpts || null;
    const zoomRatio = opts.zoomRatio ?? 1;
    const showBands = c.layers.bands && (!disp || disp.boundaries !== false);
    const showGrid = c.layers.grid && (!disp || disp.terrain !== false);
    const showEdges = c.layers.edges && (!disp || disp.networks !== false);
    const showUnions = c.layers.unions && (!disp || disp.networks !== false);
    const showOverlays = showEdges && (!disp || disp.genealogyOverlays !== false);
    const showEdgeLabels = !!(disp && disp.edgeLabels === true);
    const showNodes = c.layers.nodes && (!disp || disp.settlements !== false);
    const showAnns = c.layers.annotations && (!disp || disp.titles !== false);

    let defs = "";
    let out = rect(0, 0, world[2], world[3], `fill="${c.paper}"`);

    if (showGrid) {
      let lines = "";
      for (let x = 70; x < world[2]; x += 70) lines += `M${x} 14V${world[3] - 14}`;
      for (let y = 60; y < world[3]; y += 60) lines += `M14 ${y}H${world[2] - 14}`;
      out += path(lines, `fill="none" stroke="${c.grid}" stroke-width=".4" opacity="${c.dark ? ".15" : ".13"}"`);
    }

    if (showBands && geom.bands.length) {
      let bandSvg = "";
      for (let i = 0; i < geom.bands.length; i++) {
        const b = geom.bands[i];
        const w = b.right - b.left, h = b.bottom - b.top;
        const fill = b.tint || (i % 2 ? c.bandAlt : c.band);
        const op = b.tint ? (c.dark ? ".14" : ".12") : c.ink ? ".32" : c.dark ? ".52" : ".40";
        const accentCol = b.tint && !c.ink ? b.tint : c.trim;
        bandSvg += rect(b.left, b.top, w, h, `rx="6" fill="${fill}" opacity="${op}"`);
        bandSvg += rect(b.left, b.top, w, 2.6, `rx="1.3" fill="${accentCol}" opacity="${c.ink ? ".65" : ".8"}"`);
        bandSvg += rect(
          b.left,
          b.top,
          w,
          h,
          `rx="6" fill="none" stroke="${b.tint || c.grid}" stroke-width="${b.kind === "world" ? "1.05" : ".75"}" stroke-dasharray="${b.kind === "program" ? "5 3" : "none"}" opacity="${c.dark ? ".48" : ".42"}"`,
        );
        const lblUpper = b.label.toUpperCase();
        const hdrSize = estWidth(lblUpper, 9.0) + lblUpper.length * 1.1 > w - 20 ? 7.8 : 9.0;
        const track = hdrSize > 8.2 ? 1.2 : 0.7;
        bandSvg += text(
          lblUpper,
          b.left + 10,
          b.top + 16,
          hdrSize,
          `text-anchor="start" fill="${accentCol}" letter-spacing="${track}" opacity=".94"`,
        );
      }
      out += group("", bandSvg);
    }

    // Identity capsules behind edges & cards
    if (showOverlays && geom.capsules?.length) {
      let capSvg = "";
      const capCol = c.ink ? c.pen : c.special || c.accent;
      for (const cap of geom.capsules) {
        capSvg += rect(cap.x, cap.y, cap.w, cap.h, `rx="8" fill="${capCol}" fill-opacity="${c.ink ? ".06" : c.dark ? ".14" : ".09"}" stroke="${capCol}" stroke-width="1" stroke-dasharray="4 2.5" stroke-opacity=".55"`);
      }
      out += group("", capSvg);
    }

    if (showUnions && geom.unions.length) {
      let unionSvg = "";
      for (const u of geom.unions) {
        const col = unionColor(c, u.kind);
        const op = u.certainty === "false-belief" ? ".45" : u.certainty === "disputed" ? ".65" : u.certainty === "inferred" ? ".76" : ".92";
        const pDash = u.kind === "liaison" || u.kind === "secret" || u.certainty !== "canonical" ? ' stroke-dasharray="4.5 2.5"' : "";
        for (const seg of u.partnerSegs) {
          if (u.kind === "marriage" && u.certainty === "canonical") {
            unionSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="2.6" opacity="${op}"`);
            unionSvg += path(seg.d, `fill="none" stroke="${c.paper}" stroke-width=".9" opacity=".95"`);
          } else {
            unionSvg += path(seg.d, `fill="none" stroke="${col}" stroke-width="1.6" opacity="${op}"${pDash}`);
          }
        }
        if (u.childDropD) {
          const dropCol = c.ink ? c.pen : u.kind === "breeding" ? c.special : u.kind === "secret" ? c.accent : c.blood;
          const dropDash = u.certainty === "canonical" && u.kind !== "secret" ? "" : ' stroke-dasharray="5 3"';
          unionSvg += path(u.childDropD, `fill="none" stroke="${dropCol}" stroke-width="1.45" opacity="${op}"${dropDash}`);
          for (const cs of u.childSegs) {
            unionSvg += arrowSVG(cs.end, cs.down ? Math.PI / 2 : -Math.PI / 2, dropCol, 4.4);
          }
        }
        const [ux, uy] = u.at;
        const gCh = u.certainty === "false-belief" ? "×" : UNION_GLYPH[u.kind] || "=";
        unionSvg += circle(ux, uy, 8.9, `fill="${c.paper}" stroke="none" opacity=".86"`);
        unionSvg += circle(ux, uy, 7.6, `fill="${c.card}" stroke="${col}" stroke-width="1.35" opacity="${op}"`);
        unionSvg += text(gCh, ux, uy + 3.4, 9.8, `fill="${col}" font-weight="700" opacity="${op}"`);
        if (u.label && (showEdgeLabels || u.pinLabel)) {
          unionSvg += text(
            u.label,
            ux,
            uy - 10.5,
            7.8,
            `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".9"`,
          );
        }
      }
      out += group("", unionSvg);
    }

    if (showEdges && geom.edges.length) {
      let edgeSvg = "";
      // Draw structural edges first, then overlays on top with subtle crossing halos
      const ordered = [...geom.edges].sort((a, b) => (a._overlay ? 1 : 0) - (b._overlay ? 1 : 0));
      for (const e of ordered) {
        if ((e.minZoom ?? 1) > zoomRatio) continue;
        if (e._overlay && !showOverlays) continue;
        const meta = EDGE_META[e.kind] || EDGE_META.parent;
        const col = edgeColor(c, e.kind);
        const op = e.certainty === "false-belief" ? ".48" : e.certainty === "disputed" ? ".66" : e.certainty === "inferred" ? ".78" : ".92";
        const dashArr = e.certainty === "disputed" ? [3, 3] : meta.dash;
        const dashAttr = dashArr ? ` stroke-dasharray="${dashArr.join(" ")}"` : "";
        // Subtle paper bridge halo on overlays & routed corridors so crossings read cleanly
        if (e._overlay || (e.via && e.via.length >= 2)) {
          edgeSvg += path(e.d, `fill="none" stroke="${c.paper}" stroke-width="${round(meta.width + 2.6)}" opacity=".72"`);
        }
        if (e.kind === "bootstrap" || e.kind === "identity") {
          edgeSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${round(meta.width + 1.4)}" opacity="${op}"${dashAttr}`);
          edgeSvg += path(e.d, `fill="none" stroke="${c.paper}" stroke-width="1.0" opacity=".92"`);
        } else {
          edgeSvg += path(e.d, `fill="none" stroke="${col}" stroke-width="${meta.width}" opacity="${op}"${dashAttr}`);
        }
        if (meta.arrow) {
          edgeSvg += arrowSVG(e.end, e.angle, col, e.kind === "bootstrap" || e.kind === "time-loop" ? 5.8 : 4.8);
        }
        const glyph = e.certainty === "false-belief" ? "×" : meta.glyph;
        if (glyph) {
          edgeSvg += circle(e.mid[0], e.mid[1], 8.8, `fill="${c.paper}" stroke="none" opacity=".86"`);
          edgeSvg += circle(e.mid[0], e.mid[1], 7.5, `fill="${c.card}" stroke="${col}" stroke-width="1.3" opacity="${op}"`);
          edgeSvg += text(glyph, e.mid[0], e.mid[1] + 3.3, 9.6, `fill="${col}" font-weight="700" opacity="${op}"`);
        }
        if (showEdgeLabels || e.pinLabel) {
          const lbl = e.label || (e.certainty === "inferred" ? "inferred" : e.certainty === "disputed" ? "disputed" : "");
          if (lbl) {
            const ly = glyph ? e.mid[1] - 10.5 : e.mid[1] - 5;
            edgeSvg += text(
              lbl,
              e.mid[0],
              ly,
              7.8,
              `fill="${col}" font-style="italic" paint-order="stroke" stroke="${c.paper}" stroke-width="2.6" opacity=".92"`,
            );
          }
        }
      }
      out += group("", edgeSvg);
    }

    if (showNodes && geom.nodes.length) {
      let nodeSvg = "";
      for (const n of geom.nodes) {
        if ((n.minZoom ?? 1) > zoomRatio) continue;
        const r = n._rect;
        const accent = !c.ink && n._houseObj?.color ? n._houseObj.color : n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.kind === "composite" ? c.special : c.trim;
        const isErased = n.status === "erased";
        const isUncertain = n.status === "inferred" || n.status === "disputed";
        const cardOp = isErased ? ".68" : "1";
        const borderDash = isErased ? ' stroke-dasharray="4 2.5"' : isUncertain ? ' stroke-dasharray="2.5 2"' : "";
        const strokeCol = n.kind === "god" ? c.divine : n.kind === "paradox" ? c.loop : n.major ? c.pen : c.cardBorder;
        const sw = n.major ? 1.55 : 1.05;
        const rx = n.kind === "god" || n.kind === "ai" ? 2 : n.kind === "paradox" ? 9 : 4.5;

        let card = "";
        if (!c.ink) {
          card += rect(r.x + 1.4, r.y + 1.8, r.w, r.h, `rx="${rx}" fill="${c.fade}" opacity="${c.dark ? ".35" : ".12"}"`);
        }
        card += rect(r.x, r.y, r.w, r.h, `rx="${rx}" fill="${c.card}" stroke="${strokeCol}" stroke-width="${sw}"${borderDash}`);
        if (n.kind === "god" || n.kind === "paradox" || n.kind === "clone") {
          card += rect(
            r.x - 2.2,
            r.y - 2.2,
            r.w + 4.4,
            r.h + 4.4,
            `rx="${rx + 1.5}" fill="none" stroke="${accent}" stroke-width=".75" stroke-dasharray="${n.kind === "clone" ? "3 2" : "none"}" opacity=".75"`,
          );
        }
        card += rect(r.x + 1, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${accent}" opacity="${c.ink ? ".7" : ".9"}"`);
        if (n.kind === "composite") {
          card += rect(r.x + r.w - 4.8, r.y + 1, 3.8, r.h - 2, `rx="1.5" fill="${c.ink ? c.pen : c.water}" opacity=".85"`);
        }
        const badgeGlyph =
          n.kind === "god"
            ? "✶"
            : n.kind === "composite"
              ? "⊕"
              : n.kind === "clone"
                ? "◎"
                : n.kind === "paradox"
                  ? "∞"
                  : n.kind === "ai"
                    ? "◈"
                    : isUncertain
                      ? "?"
                      : isErased
                        ? "◌"
                        : "";
        if (badgeGlyph) {
          card += text(badgeGlyph, r.x + r.w - 9, r.y + 10.5, 9.2, `fill="${accent}" font-weight="700" opacity=".94"`);
        }

        const nameY = r.sub ? r.y + (n.major ? 14.8 : 13.8) : r.cy + 3.6;
        const nameSize = r.nameSize || (n.major ? 10.4 : 9.5);
        const subSize = r.subSize || 8.8;
        const subCol = !c.dark && !c.ink ? "#633f18" : c.trim;
        card += text(r.displayName || n.name, r.cx + 1.5, nameY, nameSize, `fill="${c.pen}" font-weight="${n.major ? 700 : 600}"`);
        if (r.sub) {
          card += text(r.sub, r.cx + 1.5, r.y + r.h - 5.6, subSize, `fill="${subCol}" font-style="italic" opacity=".96"`);
        }
        nodeSvg += group(`opacity="${cardOp}"`, card);
      }
      out += group("", nodeSvg);
    }

    if (showAnns && geom.annotations.length) {
      let annSvg = "";
      for (const a of geom.annotations) {
        if ((a.minZoom ?? 1) > zoomRatio) continue;
        const [ax, ay] = a.at;
        const col = a.kind === "paradox" ? c.loop : a.kind === "warning" ? c.accent : c.trim;
        annSvg += rect(ax, ay, a.width, a.h, `rx="4" fill="${c.card}" fill-opacity=".92" stroke="${col}" stroke-width=".95" stroke-dasharray="${a.kind === "paradox" ? "4 2" : "none"}"`);
        let ty = ay + 12;
        if (a.title) {
          annSvg += text(a.title.toUpperCase(), ax + 8, ty, 7.8, `text-anchor="start" fill="${col}" letter-spacing=".8"`);
          ty += 11;
        }
        for (const line of a.lines) {
          annSvg += text(line, ax + 8, ty, 7.8, `text-anchor="start" fill="${c.pen}" font-style="italic" opacity=".88"`);
          ty += 10.5;
        }
      }
      out += group("", annSvg);
    }

    if (c.layers.texture && (!disp || disp.terrain !== false) && data?.assets?.grain) {
      defs +=
        `<pattern id="gGrain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256" opacity=".32"/></pattern>` +
        `<radialGradient id="gFade"><stop offset="72%" stop-color="${c.fade}" stop-opacity="0"/><stop offset="100%" stop-color="${c.fade}" stop-opacity=".16"/></radialGradient>`;
      out += rect(0, 0, world[2], world[3], 'fill="url(#gGrain)"') + rect(0, 0, world[2], world[3], 'fill="url(#gFade)"');
    }

    return (defs ? `<defs>${defs}</defs>` : "") + out;
  }

  function activeLegendItems(c, geo, opts = {}) {
    if (!geo) return [];
    const disp = opts.displayOpts || null;
    const showOverlays = !disp || disp.genealogyOverlays !== false;
    const seen = new Set();
    const items = [];
    const push = (glyph, label, col) => {
      if (!glyph || seen.has(glyph)) return;
      seen.add(glyph);
      items.push({ glyph, label, color: col });
    };
    const uList = geo.unions || [];
    const eList = geo.edges || [];
    const nList = geo.nodes || [];
    const hasUnion = (k) => uList.some((u) => u.kind === k);
    const hasEdge = (k) => eList.some((e) => e.kind === k && (showOverlays || !isOverlayEdge(e)));

    if (hasUnion("marriage") || hasEdge("marriage")) push("=", "union", unionColor(c, "marriage"));
    if (hasUnion("liaison") || hasEdge("liaison") || hasEdge("recursive-liaison")) push("≈", "liaison", unionColor(c, "liaison"));
    if (hasEdge("secret-parent") || hasUnion("secret")) push("?", "secret", edgeColor(c, "secret-parent"));
    if (hasEdge("identity")) push("≡", "identity", edgeColor(c, "identity"));
    if (hasEdge("substitution")) push("⇄", "replaces", edgeColor(c, "substitution"));
    if (hasEdge("composite") || nList.some((n) => n.kind === "composite")) push("⊕", "fusion", edgeColor(c, "composite"));
    if (hasEdge("possession")) push("✦", "riding", edgeColor(c, "possession"));
    if (hasEdge("bootstrap") || hasEdge("time-loop") || nList.some((n) => n.kind === "paradox")) push("∞", "paradox", edgeColor(c, "bootstrap"));
    if (hasEdge("reincarnation")) push("↻", "reincarnation", edgeColor(c, "reincarnation"));
    if (hasEdge("world-split") || hasUnion("crossworld")) push("⑂", "split", edgeColor(c, "world-split"));
    if (hasEdge("eugenics") || hasUnion("breeding")) push("◈", "eugenics", edgeColor(c, "eugenics"));
    if (hasEdge("clone") || nList.some((n) => n.kind === "clone")) push("◎", "clone", edgeColor(c, "clone"));
    if (hasEdge("divine") || nList.some((n) => n.kind === "god")) push("✶", "divine", edgeColor(c, "divine"));
    if (hasEdge("adoptive") || hasEdge("foster")) push("◇", "adoptive", edgeColor(c, "adoptive"));
    if (hasEdge("ancestor")) push("⋮", "ancestor", edgeColor(c, "ancestor"));
    if (hasEdge("kin")) push("∼", "kin", edgeColor(c, "kin"));
    if (hasEdge("creation")) push("✧", "created", edgeColor(c, "creation"));
    if (hasUnion("incest") || eList.some((e) => e.certainty === "false-belief") || uList.some((u) => u.certainty === "false-belief")) {
      push("×", "incest/false", unionColor(c, "incest"));
    }
    return items;
  }

  function ornament(c, data, opts = {}) {
    const disp = opts.displayOpts || null;
    if (disp && (disp.ornament === false || disp.ornaments === false)) return "";
    let out = "";
    if (c.layers.frame) {
      out +=
        path("M0 0H1400V960H0ZM7 7V953H1393V7Z", `fill="${c.paper}" fill-rule="evenodd" stroke="none"`) +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="${c.modern ? "1.3" : "1.8"}"`) +
        rect(12, 12, 1376, 936, `fill="none" stroke="${c.trim}" stroke-width=".7" opacity=".75"`);
    }
    if (c.layers.cartouche && data.geography?.cartouche) {
      const [cx, cy] = data.geography.cartouche;
      const title = data.name;
      const rawSub = (data.title && data.title !== data.name ? data.title + " · " : "") + "Genealogy";
      const sub =
        rawSub.toLowerCase() === String(title || "").toLowerCase()
          ? data.author
            ? `${data.author} · Lineage & Pedigree`
            : "Lineage & Pedigree"
          : rawSub;
      const subW = estWidth(sub.toUpperCase(), 8.0) + sub.length * 1.4;
      const boxW = Math.min(540, Math.max(210, Math.max(estWidth(title, 15, 1.05), subW) + 38));
      const boxH = 44;
      const x = round(cx - boxW / 2), y = round(cy - boxH / 2);
      out += group(
        "",
        rect(x, y, boxW, boxH, `rx="4" fill="${c.card}" fill-opacity=".96" stroke="${c.pen}" stroke-width="1.3"`) +
          rect(x + 3.5, y + 3.5, boxW - 7, boxH - 7, `rx="2.5" fill="none" stroke="${c.trim}" stroke-width=".65"`) +
          text(title, cx, y + 20, 14.2, `fill="${c.pen}" font-weight="700"`) +
          text(sub.toUpperCase(), cx, y + 34.5, 8.0, `fill="${c.trim}" letter-spacing="1.35"`),
      );
    }
    // Compact House / Lineage bar (left) + Auto-Generated Active Edge-Glyph Legend (right) inside bottom neatline
    const houses = data.geography?.houses || [];
    if (c.layers.frame) {
      let houseEnd = 24;
      const y = 937;
      let pills = "";
      for (const h of houses) {
        const w = round(estWidth(h.name, 7.9) + 21);
        if (houseEnd + w > 1376) break;
        const col = !c.ink && h.color ? h.color : c.trim;
        pills +=
          rect(houseEnd, y - 11, w, 15, `rx="3" fill="${c.card}" fill-opacity=".94" stroke="${c.grid}" stroke-width=".65"`) +
          circle(houseEnd + 7.5, y - 3.5, 3.1, `fill="${col}"`) +
          text(h.name, houseEnd + 14.5, y - 0.8, 7.9, `text-anchor="start" fill="${c.pen}"`);
        houseEnd += w + 5.5;
      }
      const keyItems = activeLegendItems(c, data.geography, opts);
      if (keyItems.length) {
        const minKeyX = houses.length ? houseEnd + 10 : 24;
        const fitted = [];
        let totalW = 0;
        for (const it of keyItems) {
          const pw = round(estWidth(it.label, 7.7) + 23);
          const nextW = totalW + (fitted.length ? 4.5 : 0) + pw;
          if (1376 - nextW < minKeyX) break;
          fitted.push({ ...it, w: pw });
          totalW = nextW;
        }
        let kx = round(1376 - totalW);
        for (const it of fitted) {
          pills +=
            rect(kx, y - 11, it.w, 15, `rx="3" fill="${c.card}" fill-opacity=".94" stroke="${it.color}" stroke-opacity=".55" stroke-width=".7"`) +
            circle(kx + 8.5, y - 3.5, 5.1, `fill="${c.paper}" stroke="${it.color}" stroke-width=".95"`) +
            text(it.glyph, kx + 8.5, y - 1.1, 7.3, `fill="${it.color}" font-weight="700"`) +
            text(it.label, kx + 16.5, y - 0.8, 7.7, `text-anchor="start" fill="${c.pen}"`);
          kx += it.w + 4.5;
        }
      }
      if (pills) out += group("", pills);
    }
    return out;
  }

  return Object.assign(render, {
    prepare,
    ornament,
    activeLegendItems,
    EDGE_META,
    UNION_GLYPH,
    isOverlayEdge,
    edgeColor,
    unionColor,
    cardRect,
    otherNames,
    estWidth,
  });
})(typeof module !== "undefined" ? require("./base") : AtlasBase);
if (typeof module !== "undefined") module.exports = AtlasGenealogy;
