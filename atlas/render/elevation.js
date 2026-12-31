const AtlasElevation = ((base, elevObjs) => {
  const { circle, contains, esc, group, move, path, pointsToPath, polyBox, rect, repeat, round, text, world } = base;
  const overlaysMod = typeof module !== "undefined" ? require("./overlays") : null;
  const getOverlays = () => overlaysMod || (typeof AtlasOverlays !== "undefined" ? AtlasOverlays : null);

  function normVessel(v) {
    if (Array.isArray(v)) {
      return { kind: "dirigible", at: [v[0], v[1]], scale: v[2] ?? 1, flip: false };
    }
    return {
      kind: v.kind || "dirigible",
      at: v.at,
      scale: v.scale ?? 1,
      flip: Boolean(v.flip),
    };
  }

  // A closed curve through every point. A turn sharper than CORNER stays a corner,
  // so that one outline can hold both a cheek and the point of a blade.
  const CORNER = Math.cos((62 * Math.PI) / 180);
  // Each step is counted from the last rounded point, which keeps long outlines light.
  const step = (v, from) => String(round(v - from)).replace(/^(-?)0\./, "$1.");
  // Many rings may share one list of points, each closed on its own first point and then
  // walked back. The way back encloses nothing, so only the rings are drawn.
  function ringPath(pts) {
    const keys = pts.map((p) => round(p[0]) + "," + round(p[1])), rings = [], starts = new Set(), passed = new Set();
    // A ring too small to print closes nowhere but on the way back, around all the others.
    const holdsRings = (i, j) => { const seen = new Map(); for (let k = i + 1; k < j; k++) { if (k - seen.get(keys[k]) > 2) return true; if (!seen.has(keys[k])) seen.set(keys[k], k); } return false; };
    let lost = false;
    for (let i = 0; i < pts.length; i++) {
      const j = keys.indexOf(keys[i], i + 1);
      // The way back runs through the starts again, and two of them may be one point. Rings
      // may share a start too, as the legs of a spider do, but each has points of its own.
      const own = () => { for (let k = i + 1; k < j; k++) if (!passed.has(keys[k])) return true; return false; };
      if (j - i > 2 && (!starts.has(keys[i]) || own()) && !holdsRings(i, j)) { starts.add(keys[i]); rings.push(pts.slice(i, j)); for (let k = i; k < j; k++) passed.add(keys[k]); i = j; continue; }
      passed.add(keys[i]);
      if (j > 0) lost = true;
      else if (!rings.length && !lost) return trace(pts);
    }
    return rings.length ? rings.map(trace).join("") : trace(pts);
  }
  function trace(pts) {
    let x = round(pts[0][0]), y = round(pts[0][1]), d = `M${x},${y}l`;
    d += pts.slice(1).map((p) => { const X = round(p[0]), Y = round(p[1]), to = step(X, x) + "," + step(Y, y); x = X; y = Y; return to; }).join(" ");
    return d.replace(/ -/g, "-") + "z";
  }
  function softPath(pts) {
    const n = pts.length, at = (i) => pts[(i + n) % n];
    const lean = pts.map((p, i) => {
      const a = at(i - 1), b = at(i + 1), ax = p[0] - a[0], ay = p[1] - a[1], bx = b[0] - p[0], by = b[1] - p[1];
      const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (!la || !lb || (ax * bx + ay * by) / (la * lb) < CORNER) return null;
      return [(ax + bx) / (la + lb), (ay + by) / (la + lb)];
    });
    let d = `M${round(pts[0][0])},${round(pts[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = at(i + 1), k = Math.hypot(q[0] - p[0], q[1] - p[1]) / 3, s = lean[i], e = lean[(i + 1) % n], X = round(p[0]), Y = round(p[1]);
      if (!s && !e) { d += `l${step(round(q[0]), X)},${step(round(q[1]), Y)}`; continue; }
      const c1 = s ? [p[0] + s[0] * k, p[1] + s[1] * k] : [p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3];
      const c2 = e ? [q[0] - e[0] * k, q[1] - e[1] * k] : [q[0] - (q[0] - p[0]) / 3, q[1] - (q[1] - p[1]) / 3];
      d += `c${step(c1[0], X)},${step(c1[1], Y)} ${step(c2[0], X)},${step(c2[1], Y)} ${step(round(q[0]), X)},${step(round(q[1]), Y)}`;
    }
    return d + "Z";
  }

  // Build SVG path for an elevation structure, supporting optional `curve` (upward arc sagitta on horizontal spans).
  function structurePath(s) {
    const pts = s.points || [];
    if (!pts.length) return "";
    if (s.soft) return softPath(pts);
    const curve = Number.isFinite(s.curve) ? s.curve : 0;
    if (!curve) return pointsToPath(pts, true);
    let d = `M${round(pts[0][0])},${round(pts[0][1])}`;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        const cx = (a[0] + b[0]) * 0.5;
        const cy = (a[1] + b[1]) * 0.5 - 2 * curve;
        d += `Q${round(cx)},${round(cy)} ${round(b[0])},${round(b[1])}`;
      } else {
        d += `L${round(b[0])},${round(b[1])}`;
      }
    }
    return d + "Z";
  }

  function structureBox(s) {
    const box = polyBox(s.points);
    const curve = Number.isFinite(s.curve) ? s.curve : 0;
    if (!curve) return box;
    return [box[0], box[1] - Math.max(0, curve), box[2], box[3] + Math.max(0, -curve)];
  }

  function prepare(geo) {
    // A plate drawn to standard 3 keeps the light and dark of its tints in every style.
    const plate = geo.standard >= 3;
    const structures = (geo.structures || []).map((s) => ({
      ...s,
      ...(plate && !ENGRAVED.has(s.kind) ? { kind: (s.kind || "masonry") + "3" } : {}),
      // The canvas traces a path itself unless the shape is curved.
      ...(s.soft && !s.curve ? { curve: 1 } : {}),
      d: plate && !s.soft && !s.curve ? ringPath(s.points) : structurePath(s),
      box: s.soft ? polyBox(s.points) : structureBox(s),
    }));
    const lineGeoms = (geo.lines || []).map((l) => {
      const pts = l.points;
      const d = pointsToPath(pts, false);
      const midIdx = Math.floor(pts.length / 2);
      const a = pts[Math.max(0, midIdx - 1)], b = pts[Math.min(pts.length - 1, midIdx)];
      const midPt = [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5];
      let angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      if (angle > 90) angle -= 180;
      else if (angle < -90) angle += 180;
      return {
        name: l.name || "",
        kind: l.kind || "wall",
        weight: l.weight,
        minZoom: l.minZoom ?? 1,
        ...(l.of ? { of: l.of } : {}),
        points: pts,
        d,
        midPt,
        angle,
      };
    });
    const objects = (geo.objects || []).map((o) => ({
      ...o,
      scale: o.scale ?? 1,
      flip: Boolean(o.flip),
      minZoom: o.minZoom ?? 1,
    }));
    // Attach objects non-enumerably onto lineGeoms so AtlasLabels.layout() avoids stamping room labels over engravings.
    Object.defineProperty(lineGeoms, "_objects", { value: objects });
    // The label layout asks here for the colour of its words on a standard 3 cutaway or a painted
    // timeline. A city plan has structures too, but its words stand on land, in the map's own ink.
    if (plate && (geo.chart === "elevation" || geo.chart === "timeline")) Object.defineProperty(lineGeoms, "_letter", { value: (c, box) => letterTone(c, { structures, horizon: geo.horizon ?? 860 }, box) });
    return {
      horizon: geo.horizon ?? 860,
      cartouche: geo.cartouche || null,
      axis: geo.axis || null,
      strata: geo.strata || [],
      structures,
      lineGeoms,
      objects,
      levels: geo.levels || null,
      allLevels: Boolean(geo.allLevels),
      clouds: geo.clouds || [],
      vessels: (geo.vessels || []).map(normVessel),
    };
  }

  function hatchDefs(c, needWave) {
    const stroke = c.dark ? c.grid : c.pen;
    const op = c.dark ? 0.16 : c.ink ? 0.14 : 0.10;
    const crossOp = c.dark ? 0.14 : c.ink ? 0.12 : 0.085;
    const brickOp = c.dark ? 0.17 : c.ink ? 0.15 : 0.11;
    const waveDef = needWave
      ? `<pattern id="hatchWave" width="18" height="8" patternUnits="userSpaceOnUse">` +
        `<path d="M0 4Q4.5 1.5 9 4T18 4" fill="none" stroke="${c.water || stroke}" stroke-width=".55" opacity="${c.dark ? 0.34 : c.ink ? 0.28 : 0.30}"/></pattern>`
      : "";
    return (
      `<pattern id="hatchHorizontal" width="10" height="8" patternUnits="userSpaceOnUse">` +
      `<path d="M0 4H10" stroke="${stroke}" stroke-width=".45" opacity="${op}"/></pattern>` +
      `<pattern id="hatchDiagonal" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<path d="M0 5.5H11" stroke="${stroke}" stroke-width=".48" opacity="${op}"/></pattern>` +
      `<pattern id="hatchCross" width="12" height="12" patternUnits="userSpaceOnUse">` +
      `<path d="M0 0L12 12M12 0L0 12" stroke="${stroke}" stroke-width=".42" opacity="${crossOp}"/></pattern>` +
      `<pattern id="hatchBrick" width="16" height="9" patternUnits="userSpaceOnUse">` +
      `<path d="M0 4.5H16M0 9H16M8 0V4.5M0 4.5V9M16 4.5V9" fill="none" stroke="${stroke}" stroke-width=".45" opacity="${brickOp}"/></pattern>` +
      waveDef
    );
  }

  function hatchSpec(c, hatch, isBlock = false) {
    if (!hatch || hatch === "none") return null;
    const stroke =
      hatch === "wave" || hatch === "ripples" || hatch === "inkWater"
        ? c.water || (c.dark ? c.grid : c.pen)
        : isBlock || hatch === "inkForest"
          ? c.pen
          : c.dark
            ? c.grid
            : c.pen;
    const opacity =
      hatch === "inkWater"
        ? 0.25
        : hatch === "inkForest"
          ? 0.14
          : hatch === "ripples"
            ? 0.34
            : hatch === "wave"
              ? c.dark
                ? 0.34
                : c.ink
                  ? 0.28
                  : 0.3
              : isBlock
                ? c.ink
                  ? 0.24
                  : hatch === "cross"
                    ? 0.18
                    : 0.165
                : hatch === "cross"
                  ? c.dark
                    ? 0.14
                    : c.ink
                      ? 0.12
                      : 0.085
                  : hatch === "brick"
                    ? c.dark
                      ? 0.17
                      : c.ink
                        ? 0.15
                        : 0.11
                    : c.dark
                      ? 0.16
                      : c.ink
                        ? 0.14
                        : 0.1;
    const dims =
      hatch === "inkWater"
        ? [14, 3.6]
        : hatch === "inkForest"
          ? [10, 9]
          : hatch === "ripples"
            ? [24, 5]
            : hatch === "horizontal"
              ? isBlock
                ? [7, 5.5]
                : [10, 8]
              : hatch === "diagonal"
                ? isBlock
                  ? [9.2, 9.2]
                  : [15, 15]
                : hatch === "cross"
                  ? isBlock
                    ? [7.5, 7.5]
                    : [12, 12]
                  : hatch === "brick"
                    ? [16, 9]
                    : [18, 8];
    const lineWidth =
      hatch === "wave" ? 0.55 : hatch === "ripples" ? 0.5 : hatch === "inkWater" ? 0.44 : hatch === "cross" ? 0.42 : 0.45;
    return { hatch, isBlock, dims, stroke, opacity, lineWidth };
  }

  function cloudCommands(c) {
    return elevObjs.cloudCommands(c, 0, 0, 1);
  }

  function cloudBank(c, x, y, s = 1) {
    return elevObjs.cloudSVG(c, x, y, s);
  }

  function airshipCommands(c, kind = "dirigible") {
    return elevObjs.vesselCommands(c, kind, 0, 0, 1, false);
  }

  function vesselMarkup(c, v) {
    return elevObjs.vesselSVG(c, v.kind || "dirigible", v.at[0], v.at[1], v.scale ?? 1, Boolean(v.flip));
  }

  function computeLevelCallouts(geom, zoomRatio = 1) {
    const list = geom.levels?.levels;
    if (!list || !list.length) return [];
    const hasTight = list.some((l) => Math.max(1, l.yBottom - l.yTop) < 12);
    const callouts = [];
    // Track outer column staggering for compressed tiers (e.g., Mid-Tower Ringdoms R7–R62)
    const sideCount = [0, 0];
    for (let i = 0; i < list.length; i++) {
      const lv = list[i];
      const midY = (lv.yTop + lv.yBottom) * 0.5;
      const bandH = Math.max(1, lv.yBottom - lv.yTop);
      const isTight = bandH < 12;
      // On hybrid-scale charts with compressed mid-tiers, show large-tier outer callouts on zoom (>=2.4x);
      // on uniform-tier charts (no compressed bands), show all outer callouts immediately when All levels is active.
      const showOuterLabel = !hasTight || isTight || zoomRatio >= 2.4;
      const side = i % 2 === 0 ? -1 : 1; // -1 = left of structure, +1 = right of structure
      const colSlot = isTight ? sideCount[side < 0 ? 0 : 1]++ : 0;
      const edgeX = side < 0 ? lv.xLeft - 18 : lv.xRight + 18;
      // Stagger dense mid-tower labels into 2 clean outer columns with generous vertical breathing room
      const stagger = isTight ? (colSlot % 2) * 142 : 0;
      const labelX = side < 0 ? Math.max(138, edgeX - 20 - stagger) : Math.min(1372, edgeX + 20 + stagger);
      const fontSize = isTight ? Math.min(5.6, Math.max(4.1, bandH * 1.08)) : Math.min(7.2, Math.max(5.6, bandH * 0.22));
      const showSummary = Boolean(lv.summary) && zoomRatio >= 3.0;
      callouts.push({
        lv,
        midY,
        bandH,
        isTight,
        side,
        edgeX,
        labelX,
        anchor: side < 0 ? "end" : "start",
        fontSize,
        showLabel: showOuterLabel,
        showSummary,
      });
    }
    return callouts;
  }

  function levelsMarkup(c, geom, showAllLevels, zoomRatio = 1) {
    if (!showAllLevels || !geom.levels?.levels?.length) return "";
    const callouts = computeLevelCallouts(geom, zoomRatio);
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="${c.ink ? 2.4 : 2.0}" stroke-opacity="${c.ink ? 0.95 : 0.85}"`;
    let bands = "";
    let objs = "";
    let labels = "";
    for (let i = 0; i < callouts.length; i++) {
      const { lv, midY, bandH, isTight, side, labelX, anchor, fontSize, showLabel, showSummary } = callouts[i];
      const w = Math.max(4, lv.xRight - lv.xLeft);
      if (i % 2 === 1) {
        bands += rect(
          lv.xLeft,
          lv.yTop,
          w,
          bandH,
          `fill="${c.dark ? c.accent : c.stone}" opacity="${c.dark ? 0.065 : c.ink ? 0.045 : 0.09}"`,
        );
      }
      // Crisp Ringdom horizontal deck divider
      bands += path(
        `M${round(lv.xLeft)},${round(lv.yTop)}H${round(lv.xRight)}`,
        `fill="none" stroke="${c.dark ? c.grid : c.pen}" stroke-width="${isTight ? 0.34 : 0.58}" opacity="${isTight ? 0.42 : 0.58}"`,
      );
      // Bespoke architectural / interpretive objects inside this Ringdom
      for (const o of lv.objects || []) {
        if ((o.minZoom ?? 1) > Math.max(1.35, zoomRatio) && !isTight) continue;
        objs += elevObjs.objectSVG(c, o);
      }
      if (!showLabel) continue;
      // Architectural leader line + level code & name (upright = canon, italic + * = interpretive)
      const isCanon = lv.canonical !== false;
      const tickStart = side < 0 ? lv.xLeft - 14 : lv.xRight + 14;
      const leaderEnd = side < 0 ? labelX + 3 : labelX - 3;
      labels += path(
        `M${round(tickStart)},${round(midY)}H${round(leaderEnd)}`,
        `fill="none" stroke="${isCanon ? (c.dark ? c.accent : c.trim) : c.grid}" stroke-width="${isTight ? 0.35 : 0.5}" stroke-dasharray="${isCanon ? "" : "2 1.6"}" opacity="${isCanon ? 0.68 : 0.52}"`,
      );
      const code = lv.code || "L" + lv.level;
      const caption = isCanon ? `${code} · ${lv.name}` : `${code} · ${lv.name}*`;
      const fill = isCanon ? c.pen : c.dark ? c.grid : c.trim;
      const styleAttr = isCanon ? 'font-weight="600"' : 'font-style="italic"';
      labels += text(
        caption,
        labelX,
        midY + fontSize * 0.34,
        fontSize,
        `text-anchor="${anchor}" fill="${fill}" ${styleAttr} opacity="${isCanon ? 0.92 : 0.8}" ${halo}`,
      );
      if (showSummary) {
        labels += text(
          lv.summary,
          labelX,
          midY + fontSize * 1.48,
          Math.max(2.6, fontSize * 0.74),
          `text-anchor="${anchor}" fill="${c.trim}" font-style="italic" opacity=".76" ${halo}`,
        );
      }
    }
    // Discreet architectural footnote when interpretive (non-canonical) levels are present
    const hasInterpretive = geom.levels.levels.some((lv) => lv.canonical === false);
    if (hasInterpretive) {
      const noteX = geom.cartouche ? geom.cartouche[0] : 1215;
      const noteY = geom.cartouche ? geom.cartouche[1] + 109 : 227;
      const noun = /ringdom/i.test(geom.levels?.label || "") ? "Ringdom" : "level";
      labels += text(
        `* Interpretive reconstruction of ${noun} architecture`,
        noteX,
        noteY,
        7.2,
        `text-anchor="middle" fill="${c.trim}" font-style="italic" opacity=".84" ${halo}`,
      );
    }
    return group('class="elev-levels"', bands + objs + labels);
  }

  // ---- light and dark ----
  const rgb = (hex) => { const h = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, "$&$&") : hex; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const hex = (v) => "#" + v.map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hex(p.map((n, i) => n + (q[i] - n) * t)); };
  const luma = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  // Surfaces without an outline: a plane of light or shade, a pool of lamplight, a
  // shadow, and a stroke of the pen that swells and tapers.
  const ENGRAVED = new Set(["facet", "glow", "shade", "pen"]);
  // Ink prints a tint as a grey and the blueprint as a blue, equally light or dark. The blueprint
  // keeps a strong colour, since a red road or a gold thread is there to be followed.
  const tones = new Map();
  const strength = (tint) => { const v = [1, 3, 5].map((i) => parseInt(tint.slice(i, i + 2), 16)); return (Math.max(...v) - Math.min(...v)) / 255; };
  function toned(c, tint) {
    if (!c.ink && !c.dark) return tint;
    const key = (c.ink ? "i" : c.stone + c.cutaway) + tint;
    if (!tones.has(key)) {
      const l = luma(tint);
      tones.set(key, c.ink ? hex([0, 0, 0].map(() => 92 + 163 * Math.min(1, l * 1.12))) : mix(l < 0.5 ? mix(c.fade, c.stone, l * 2) : mix(c.stone, c.cloud, (l - 0.5) * 1.7), tint, 0.16 + 0.8 * strength(tint) ** 1.6));
    }
    return tones.get(key);
  }
  function engravedStyle(c, kind, tint) {
    const none = "rgba(0,0,0,0)", flat = (fill, fillOp = 1) => ({ fill, stroke: none, width: 0.01, fillOp });
    if (kind === "shade") return flat(c.ink ? "#141414" : c.dark ? c.fade : "#22161c", c.ink ? 0.2 : c.dark ? 0.4 : 0.24);
    if (kind === "glow") return flat(c.ink ? "#ffffff" : tint || (c.dark ? c.accent : "#ffe7a6"), c.ink ? 0.34 : c.dark ? 0.12 : 0.2);
    if (kind === "pen") return flat(tint ? (c.dark && luma(tint) < 0.4 ? c.fade : toned(c, tint)) : c.pen);
    if (kind === "facet") return flat(tint ? toned(c, tint) : c.interior);
    const base = kind.slice(0, -1), st = structureStyle(c, base), fill = tint && st.fill !== "none" ? toned(c, tint) : st.fill;
    // A light outline on a lit face would vanish, and one on a dark face would shout.
    const stroke = c.dark && fill !== "none" ? mix(fill, luma(fill) > 0.55 ? c.fade : c.pen, luma(fill) > 0.55 ? 0.75 : 0.62) : c.pen;
    return { fill, stroke, width: Math.min(1.1, st.width), fillOp: base === "glass" ? 0.8 : base === "scaffold" ? 0 : 1 };
  }

  // What lies under a box or some points: how light it is on the average, and how uneven.
  const spread = ([x0, y0, x1, y1]) => Array.from({ length: 21 }, (_, n) => [x0 + ((x1 - x0) * (Math.floor(n / 3) + 0.5)) / 7, y0 + ((y1 - y0) * ((n % 3) + 0.5)) / 3]);
  function groundUnder(c, geom, area) {
    const seen = [];
    for (const [x, y] of Array.isArray(area[0]) ? area : spread(area)) {
      let fill = c.layers.sky ? (y < geom.horizon ? mix(c.skyTop, c.skyBottom, y / geom.horizon) : c.ground) : c.paper;
      for (const s of geom.structures) {
        if (x < s.box[0] || x > s.box[2] || y < s.box[1] || y > s.box[3]) continue;
        const st = structureStyle(c, s.kind, s.tint);
        if (st.fill === "none" || !contains(s.points, x, y)) continue;
        fill = st.fillOp < 1 ? mix(fill, st.fill, st.fillOp) : st.fill;
      }
      seen.push(luma(fill));
    }
    const mean = seen.reduce((a, b) => a + b, 0) / seen.length;
    return { light: mean, uneven: Math.sqrt(seen.reduce((a, l) => a + (l - mean) ** 2, 0) / seen.length) };
  }
  // Dark words on light ground and light words on dark, with an edge just thick
  // enough to part them from the drawing and never so thick that it reads as a label.
  function letterTone(c, geom, box) {
    // Where dark and light words stand out alike. On plain grey the eye needs light words longer than on a colour.
    const g = groundUnder(c, geom, box), dark = g.light < (c.ink ? 0.62 : 0.46);
    const pale = c.ink ? "#ffffff" : c.dark ? c.pen : "#fbf0d6", deep = c.ink ? c.pen : c.dark ? c.fade : "#24170f";
    return { fill: dark ? pale : deep, halo: dark ? deep : pale, haloWidth: g.uneven > 0.09 ? 1.9 : 1.1, haloOpacity: g.uneven > 0.09 ? 0.85 : g.uneven > 0.03 ? 0.5 : 0.25, dark, ...g };
  }

  function structureStyle(c, kind, tint) {
    if (ENGRAVED.has(kind) || kind?.endsWith("3")) return engravedStyle(c, kind, tint);
    const useTint = tint && !c.ink && !c.dark;
    switch (kind) {
      case "foundation":
        return { fill: useTint ? tint : c.stoneShade, stroke: c.pen, width: 1.1, fillOp: 1 };
      case "cutaway":
        return { fill: useTint ? tint : c.cutaway, stroke: c.pen, width: 1.28, fillOp: 1, doubleEdge: true };
      case "interior":
        return { fill: useTint ? tint : c.interior, stroke: c.pen, width: 0.65, fillOp: 0.96 };
      case "water":
        return {
          fill: useTint ? tint : c.ink ? "#ececec" : c.sea,
          stroke: c.water,
          width: 0.85,
          fillOp: c.dark ? 0.65 : 0.84,
          ripples: true,
        };
      case "glass":
        return {
          fill: useTint ? tint : c.ink ? "#f8f8f8" : c.dark ? "#2b6d96" : "#d6ebed",
          stroke: c.dark ? c.water : c.pen,
          width: 0.8,
          fillOp: c.dark ? 0.42 : 0.68,
        };
      case "metal":
        return {
          fill: useTint ? tint : c.ink ? "#d8d8d8" : c.dark ? "#204c73" : c.stoneShade,
          stroke: c.dark ? c.accent : c.pen,
          width: 1.0,
          fillOp: 0.94,
        };
      case "roof":
        return {
          fill: useTint ? tint : c.ink ? "#d4d4d4" : c.dark ? "#163b5e" : c.trim,
          stroke: c.pen,
          width: 0.95,
          fillOp: c.dark ? 0.94 : 0.86,
        };
      case "scaffold":
        return { fill: "none", stroke: c.dark ? c.accent : c.pen, width: 0.78, fillOp: 0 };
      default: // masonry
        return { fill: useTint ? tint : c.stone, stroke: c.pen, width: 0.98, fillOp: 1 };
    }
  }

  function hatchPatternId(hatch) {
    if (hatch === "horizontal") return "hatchHorizontal";
    if (hatch === "diagonal") return "hatchDiagonal";
    if (hatch === "cross") return "hatchCross";
    if (hatch === "brick") return "hatchBrick";
    if (hatch === "wave") return "hatchWave";
    return null;
  }

  function drawShaftSVG(pts, c, w) {
    let out = "";
    const half = 2.1;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      const nx = (-dy / len) * half, ny = (dx / len) * half;
      out += path(
        `M${round(a[0] + nx)},${round(a[1] + ny)}L${round(b[0] + nx)},${round(b[1] + ny)}` +
          `M${round(a[0] - nx)},${round(a[1] - ny)}L${round(b[0] - nx)},${round(b[1] - ny)}`,
        `fill="none" stroke="${c.dark ? c.accent : c.pen}" stroke-width="${round(w * 0.72)}" opacity=".82"`,
      );
      const steps = Math.floor(len / 8);
      let rungs = "";
      for (let k = 1; k < steps; k++) {
        const t = k / steps;
        const rx = a[0] + dx * t, ry = a[1] + dy * t;
        rungs += `M${round(rx - nx)},${round(ry - ny)}L${round(rx + nx)},${round(ry + ny)}`;
      }
      if (rungs) {
        out += path(rungs, `fill="none" stroke="${c.dark ? c.accent : c.pen}" stroke-width="${round(w * 0.52)}" opacity=".62"`);
      }
    }
    return out;
  }

  function drawStairSVG(pts, c, w) {
    let out = "";
    const stroke = c.dark ? c.accent : c.pen;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 1) continue;
      if (Math.abs(dx) >= 4 && Math.abs(dy) >= 4) {
        // Diagonal cutaway flight: stepped horizontal treads & vertical risers + soffit stringer
        const steps = Math.max(2, Math.round(len / 7));
        const sx = dx / steps, sy = dy / steps;
        let stepD = `M${round(a[0])},${round(a[1])}`;
        for (let k = 0; k < steps; k++) {
          const x1 = a[0] + sx * (k + 1), y1 = a[1] + sy * (k + 1);
          stepD += `H${round(x1)}V${round(y1)}`;
        }
        const nx = (-dy / len) * 2.6, ny = (dx / len) * 2.6;
        const sign = ny > 0 ? 1 : -1;
        out +=
          path(stepD, `fill="none" stroke="${stroke}" stroke-width="${round(w * 0.85)}" stroke-linejoin="miter" opacity=".9"`) +
          path(
            `M${round(a[0] + nx * sign)},${round(a[1] + ny * sign)}L${round(b[0] + nx * sign)},${round(b[1] + ny * sign)}`,
            `fill="none" stroke="${stroke}" stroke-width="${round(w * 0.6)}" opacity=".65"`,
          );
      } else {
        // Horizontal or vertical flight: parallel rails with crisp stair treads
        const half = 2.4;
        const nx = (-dy / len) * half, ny = (dx / len) * half;
        out += path(
          `M${round(a[0] + nx)},${round(a[1] + ny)}L${round(b[0] + nx)},${round(b[1] + ny)}` +
            `M${round(a[0] - nx)},${round(a[1] - ny)}L${round(b[0] - nx)},${round(b[1] - ny)}`,
          `fill="none" stroke="${stroke}" stroke-width="${round(w * 0.72)}" opacity=".85"`,
        );
        const steps = Math.max(2, Math.floor(len / 4.5));
        let treads = "";
        for (let k = 1; k < steps; k++) {
          const t = k / steps;
          const rx = a[0] + dx * t, ry = a[1] + dy * t;
          treads += `M${round(rx - nx)},${round(ry - ny)}L${round(rx + nx)},${round(ry + ny)}`;
        }
        if (treads) out += path(treads, `fill="none" stroke="${stroke}" stroke-width="${round(w * 0.58)}" opacity=".72"`);
      }
    }
    return out;
  }

  function linesMarkup(c, lineGeoms, zoomRatio = 1) {
    const maxMinZ = Math.max(1.35, zoomRatio);
    let out = "";
    for (const l of lineGeoms) {
      if (l.minZoom > maxMinZ) continue;
      const w = l.weight ?? (l.kind === "deck" ? 2.2 : l.kind === "wall" ? 1.5 : l.kind === "canal" ? 2.0 : l.kind === "thread" ? 0.9 : 1.05);
      if (l.kind === "deck") {
        out +=
          path(l.d, `fill="none" stroke="${c.stoneShade}" stroke-width="${round(w + 2.4)}" stroke-linecap="butt"`) +
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 0.72)}" stroke-linecap="butt"`);
      } else if (l.kind === "shaft") {
        out += drawShaftSVG(l.points, c, w);
      } else if (l.kind === "stair") {
        out += drawStairSVG(l.points, c, w);
      } else if (l.kind === "thread") {
        out +=
          path(l.d, `fill="none" stroke="${c.paper}" stroke-width="${round(w + 1.4)}" stroke-linecap="round" opacity="${c.dark ? ".45" : ".65"}"`) +
          path(l.d, `fill="none" stroke="${c.ink ? c.pen : c.accent || c.trim}" stroke-width="${round(w)}" stroke-dasharray="2.4 2.2" stroke-linecap="round" opacity=".88"`);
      } else if (l.kind === "cable") {
        out += path(l.d, `fill="none" stroke="${c.dark ? c.accent : c.trim}" stroke-width="${round(w * 0.8)}" stroke-dasharray="3 2.5" opacity=".78"`);
      } else if (l.kind === "canal") {
        out +=
          path(l.d, `fill="none" stroke="${c.water}" stroke-width="${round(w + 1.4)}" stroke-linecap="round" opacity=".35"`) +
          path(l.d, `fill="none" stroke="${c.water}" stroke-width="${round(w)}" stroke-linecap="round"`);
      } else if (l.kind === "rail") {
        out +=
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 0.85)}" opacity=".8"`) +
          path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w * 2.2)}" stroke-dasharray="1.2 4.5" opacity=".55"`);
      } else if (l.kind === "guide") {
        out += path(l.d, `fill="none" stroke="${c.grid}" stroke-width="${round(w * 0.7)}" stroke-dasharray="5 4" opacity=".52"`);
      } else {
        out += path(l.d, `fill="none" stroke="${c.pen}" stroke-width="${round(w)}" stroke-linecap="round" stroke-linejoin="round"`);
      }
    }
    return out;
  }

  function axisMarkup(c, axis) {
    if (!axis) return "";
    const { x, top, bottom, label, ticks } = axis;
    const h = bottom - top;
    const barW = 5.5;
    let body = rect(x - barW / 2, top, barW, h, `fill="${c.paper}" stroke="${c.pen}" stroke-width=".85"`);
    const seg = 24;
    for (let y = top, idx = 0; y < bottom; y += seg, idx++) {
      if (idx % 2 === 0) {
        body += rect(x - barW / 2, y, barW, Math.min(seg, bottom - y), `fill="${c.pen}" opacity=".78"`);
      }
    }
    const rightSide = x < 700;
    const dir = rightSide ? 1 : -1;
    const anchor = rightSide ? "start" : "end";
    const halo = `paint-order="stroke" stroke="${c.paper}" stroke-width="2.8" stroke-opacity="${c.ink ? 0.96 : 0.82}"`;
    for (const t of ticks || []) {
      body +=
        path(`M${round(x - barW * 0.9)},${round(t.y)}H${round(x + dir * 13)}`, `stroke="${c.pen}" stroke-width=".95"`) +
        text(t.label, x + dir * 17, t.y + 3.4, 9.2, `text-anchor="${anchor}" fill="${c.trim}" letter-spacing=".9" ${halo}`);
    }
    if (label) {
      body += text(label.toUpperCase(), x, top - 10, 9.5, `text-anchor="middle" fill="${c.trim}" letter-spacing="1.6" ${halo}`);
    }
    return body;
  }

  // Land maps may carry an engraving across both banks of a river.
  // Derive its colours from the map so land-only styles work too.
  function landPalette(c) {
    return {
      ...c, ...(c.scenePen && { pen: c.scenePen, dark: false }),
      stone: c.landMiddle, stoneShade: c.landEdge, cutaway: c.landCenter,
      interior: c.paper, accent: c.trim, grid: c.pen,
      layers: { structures: true, hatch: true, lines: true },
    };
  }

  function landScene(style, geom, opts) {
    if (opts.displayOpts?.terrain === false) return "";
    const c = landPalette(style);
    const { definitions, structLayer } = structuresMarkup(c, geom, true);
    return "<defs>" + definitions + "</defs>" + structLayer + linesMarkup(c, geom.lineGeoms, opts.zoomRatio);
  }

  function structuresMarkup(c, geom, showTerrain) {
    const { layers } = c;
    const needWave = geom.structures.some((s) => s.hatch === "wave");
    let waterClips = "";
    const waterClipMap = new Map();
    if (layers.structures) {
      geom.structures.forEach((s, idx) => {
        // Clip ALL water structures (including 4-vertex trapezoids!) to prevent ripple leak.
        if (s.kind === "water") { // water3 has no ruled ripples to clip
          const cid = `elevWaterClip${idx}`;
          waterClipMap.set(idx, cid);
          waterClips += `<clipPath id="${cid}"><path d="${s.d}"/></clipPath>`;
        }
      });
    }

    // 5. Crisp architectural structures & cross-section hatching
    let structLayer = "";
    if (layers.structures && geom.structures.length) {
      // Unlined planes that follow one another in one colour share a path. Two that overlap and
      // run round in opposite directions would cut a hole into each other, so they do not.
      let run = "", paint = "", laid = [];
      const flush = () => { if (run) structLayer += path(run, paint); run = ""; laid = []; };
      const turnOf = (pts) => Math.sign(pts.reduce((sum, [x, y], i) => { const [X, Y] = pts[(i + 1) % pts.length]; return sum + x * Y - X * y; }, 0));
      const cuts = (box, turn) => laid.some(([b, t]) => t !== turn && b[0] < box[2] && box[0] < b[2] && b[1] < box[3] && box[1] < b[3]);
      geom.structures.forEach((s, idx) => {
        const st = structureStyle(c, s.kind, s.tint);
        if (ENGRAVED.has(s.kind) && !hatchPatternId(s.hatch)) {
          const next = `fill="${st.fill}"` + (st.fillOp < 1 ? ` fill-opacity="${st.fillOp}"` : "");
          const turn = turnOf(s.points);
          if (next !== paint || st.fillOp < 1 || cuts(s.box, turn)) { flush(); paint = next; }
          run += s.d;
          laid.push([s.box, turn]);
          return;
        }
        flush();
        structLayer += path(
          s.d,
          `fill="${st.fill}" fill-opacity="${st.fillOp}" stroke="${st.stroke}" stroke-width="${st.width}" stroke-linejoin="miter"`,
        );
        if (layers.hatch && showTerrain) {
          const patId = hatchPatternId(s.hatch);
          if (patId) {
            structLayer += path(s.d, `fill="url(#${patId})" stroke="none"`);
          }
        }
        if (st.doubleEdge) {
          structLayer += path(s.d, `fill="none" stroke="${c.trim}" stroke-width=".65" stroke-dasharray="6 3" opacity=".55"`);
        }
        if (st.ripples && showTerrain) {
          const [x0, y0, x1, y1] = s.box;
          let rip = "";
          for (let ry = y0 + 4; ry < y1 - 2; ry += 5) {
            rip += `M${round(x0 + 6)},${round(ry)}H${round(x1 - 6)}`;
          }
          const cid = waterClipMap.get(idx);
          const clipAttr = cid ? ` clip-path="url(#${cid})"` : "";
          if (rip) structLayer += path(rip, `fill="none" stroke="${c.water}" stroke-width=".5" opacity=".42"${clipAttr}`);
        }
      });
      flush();
    }

    return { definitions: hatchDefs(c, needWave) + waterClips, structLayer };
  }

  function elevation(c, geo, precomputed, data, opts = {}) {
    if (geo.standard === 4 && geo.engraving) {
      const press = typeof module !== "undefined" ? require("./engraving") : AtlasEngraving;
      return press.svg(c, geo, opts, getOverlays());
    }
    const geom = precomputed || prepare(geo);
    const { layers } = c;
    const hz = geom.horizon;
    const disp = opts.displayOpts || opts.display || null;
    const showTerrain = disp ? disp.terrain !== false : true;
    const showNetworks = disp ? disp.networks !== false : true;
    const showGrid = disp ? disp.grid !== false && showNetworks : showNetworks;
    const showBoundaries = disp ? disp.boundaries !== false : true;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    const showVesselOrn = disp ? disp.ornaments !== false && disp.ornament !== false : true;
    const zoomRatio = opts.zoomRatio ?? 1;

    const { definitions, structLayer } = structuresMarkup(c, geom, showTerrain);
    const defs =
      "<defs>" +
      `<linearGradient id="elevSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.skyTop}"/><stop offset="1" stop-color="${c.skyBottom}"/></linearGradient>` +
      `<linearGradient id="elevGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.ground}"/><stop offset="1" stop-color="${c.stoneShade}"/></linearGradient>` +
      `<radialGradient id="elevFade"><stop offset=".7" stop-color="${c.fade}" stop-opacity="0"/><stop offset="1" stop-color="${c.fade}" stop-opacity=".22"/></radialGradient>` +
      definitions +
      (layers.texture && data?.assets?.grain
        ? `<pattern id="elevPaper" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256"/></pattern>`
        : "") +
      "</defs>";

    // 1. Sky & ground plane
    let backdrop = rect(...world, `fill="${c.paper}"`);
    if (layers.sky) {
      backdrop =
        rect(0, 0, 1400, hz, 'fill="url(#elevSky)"') +
        rect(0, hz, 1400, 960 - hz, 'fill="url(#elevGround)"');
    }
    // Crisp architectural groundline + subterranean earth-hatch collar
    const groundBandH = Math.min(26, Math.max(0, 960 - hz));
    if (groundBandH > 2) {
      if (showTerrain) {
        backdrop += rect(0, hz, 1400, groundBandH, `fill="url(#hatchDiagonal)" opacity="${c.ink ? 0.55 : 0.42}"`);
      }
      backdrop +=
        path(`M0,${round(hz)}H1400`, `stroke="${c.pen}" stroke-width="1.6"`) +
        path(`M0,${round(hz + 3.2)}H1400`, `stroke="${c.pen}" stroke-width=".6" opacity=".65"`);
    }

    // 2. Architectural drafting grid
    let gridLayer = "";
    if (layers.grid && showGrid) {
      let minor = "", major = "";
      for (let gx = 40; gx < 1400; gx += 40) {
        if (gx % 160 === 0) major += `M${gx} 0V960`;
        else minor += `M${gx} 0V960`;
      }
      for (let gy = 40; gy < 960; gy += 40) {
        if (gy % 160 === 0) major += `M0 ${gy}H1400`;
        else minor += `M0 ${gy}H1400`;
      }
      gridLayer = group(
        `fill="none" stroke="${c.grid}"`,
        path(minor, `stroke-width=".4" opacity="${c.dark ? 0.12 : c.ink ? 0.10 : 0.08}"`) +
          path(major, `stroke-width=".65" opacity="${c.dark ? 0.22 : c.ink ? 0.17 : 0.14}"`),
      );
    }

    // 3. Horizontal strata / Ringdom guide bands
    let strataLayer = "";
    if (layers.strata && showBoundaries && geom.strata.length) {
      geom.strata.forEach((s, idx) => {
        const h = s.bottom - s.top;
        const sx = s.left ?? 14;
        const ex = s.right ?? 1386;
        const tint = s.tint || (s.kind === "cloud" ? c.cloud : s.kind === "ground" || s.kind === "subterranean" ? c.ground : idx % 2 ? c.stone : c.skyBottom);
        const op = s.kind === "cloud" ? (c.dark ? 0.08 : 0.22) : s.kind === "tier" ? (c.dark ? 0.09 : 0.12) : 0.1;
        strataLayer += rect(sx, s.top, ex - sx, h, `fill="${tint}" opacity="${op}"`);
        strataLayer += path(
          `M${round(sx)},${round(s.top)}H${round(ex)}`,
          `fill="none" stroke="${c.grid}" stroke-width=".65" stroke-dasharray="4 4" opacity="${c.dark ? 0.42 : 0.38}"`,
        );
      });
    }

    // 4. Stylized engraved cloud banks (background)
    let cloudLayer = "";
    let fgCloudLayer = "";
    if (layers.clouds && showTerrain && geom.clouds.length) {
      cloudLayer = geom.clouds.filter((cl) => !cl[3]).map(([cx, cy, sc]) => cloudBank(c, cx, cy, sc)).join("");
      fgCloudLayer = geom.clouds.filter((cl) => cl[3]).map(([cx, cy, sc]) => cloudBank(c, cx, cy, sc)).join("");
    }

    // 6. Crisp architectural linework (decks, shafts, cables, rails, canals)
    const lineLayer = layers.lines && showNetworks && geom.lineGeoms.length ? linesMarkup(c, geom.lineGeoms, zoomRatio) : "";

    // 6b. Engraved architectural & mechanical objects (houses, palaces, cathedrals, cranes, statues, locomotives...)
    const maxObjZoom = Math.max(1.35, zoomRatio);
    const objectLayer =
      layers.structures && showTerrain && geom.objects.length
        ? geom.objects
            .filter((o) => (o.minZoom ?? 1) <= maxObjZoom)
            .map((o) => elevObjs.objectSVG(c, o))
            .join("")
        : "";

    // 6c. Optional full-tower levels layer (e.g. all 64 Ringdoms of the Tower of Babel)
    const showAllLevels = disp && disp.allLevels !== undefined ? Boolean(disp.allLevels) : Boolean(geom.allLevels);
    const levelsLayer = layers.structures ? levelsMarkup(c, geom, showAllLevels, zoomRatio) : "";

    // 7. Engraved airships / vessels (parity with Canvas2D ornaments toggle)
    const vesselLayer =
      layers.vessels && showTerrain && showVesselOrn && geom.vessels.length
        ? geom.vessels.map((v) => vesselMarkup(c, v)).join("")
        : "";

    // 7b. Style-adaptive dynamic cutaway overlays (before axis ruler & frame)
    const ovMod = geo?.overlays?.length ? getOverlays() : null;
    const overlayLayer = ovMod ? ovMod.renderSVG(c, geo.overlays, { ...opts, zoomRatio }) : "";

    // 8. Vertical elevation axis ruler
    const axisLayer = layers.axis && showOrnaments && geom.axis ? axisMarkup(c, geom.axis) : "";

    // 9. Paper grain texture (Folio only)
    let texLayer = "";
    if (layers.texture && data?.assets?.grain) {
      texLayer = rect(...world, 'fill="url(#elevPaper)" opacity=".68"') + rect(...world, 'fill="url(#elevFade)"');
    } else if (layers.texture) {
      texLayer = rect(...world, 'fill="url(#elevFade)"');
    }

    return defs + backdrop + gridLayer + strataLayer + cloudLayer + structLayer + fgCloudLayer + lineLayer + objectLayer + levelsLayer + vesselLayer + overlayLayer + axisLayer + texLayer;
  }

  function scaleNotes(geo) {
    const label = geo.scale?.label;
    if (!geo.allEstimated) return [label || "ARCHITECTURAL CROSS-SECTION"];
    return [label || "ARCHITECTURAL SCHEMATIC", "POSITIONS ESTIMATED"];
  }

  function cartoucheMetrics(c, data) {
    const geo = data.geography || {};
    const name = (data.name || "").replace(/^The /, "");
    const hasThe = (data.name || "").startsWith("The ");
    const rawSize = Math.min(28, Math.round(310 / Math.max(8, name.length)));
    const boxW = Math.min(340, Math.max(248, Math.ceil(name.length * (rawSize * 0.72 + 1.8) + 40)));
    const maxFit = Math.floor((boxW - 32) / Math.max(1, name.length * 0.68 + 1.6));
    const titleSize = Math.max(10, Math.min(rawSize, maxFit));
    const halfW = round(boxW / 2);
    const titleY = 12;
    const theY = round(Math.max(-20, Math.min(-4, titleY - titleSize * 0.86 - 7)));
    const topY = hasThe ? Math.min(-24, Math.floor(theY - 17)) : Math.min(-24, Math.floor(titleY - titleSize - 13));
    const boxH = 94 - topY;
    const notes = scaleNotes(geo);
    return { name, hasThe, titleSize, titleY, theY, boxW, halfW, topY, boxH, notes, scaleNote: notes[0] };
  }

  function ornament(c, data, opts = {}) {
    const disp = opts.displayOpts || opts.display || null;
    const showOrnaments = (disp ? disp.ornaments !== false && disp.ornament !== false : true) && !opts.skipOrnaments;
    if (!showOrnaments) return "";
    const geo = data.geography;
    let out = "";

    // Architectural drafting title block
    if (c.layers.cartouche && geo.cartouche) {
      const [cx, cy] = geo.cartouche;
      const { name, hasThe, titleSize, titleY, theY, boxW, halfW, topY, boxH, notes } = cartoucheMetrics(c, data);
      out += group(
        move(cx, cy),
        rect(-halfW, topY, boxW, boxH, `rx="2" fill="${c.paper}" fill-opacity="${c.dark ? 0.88 : 0.92}" stroke="${c.pen}" stroke-width="1.35"`) +
          rect(-halfW + 4, topY + 4, boxW - 8, boxH - 8, `fill="none" stroke="${c.trim}" stroke-width=".65" opacity=".78"`) +
          (hasThe ? text("T H E", 0, theY, 10.5, `fill="${c.trim}" letter-spacing="2.4"`) : "") +
          text(name.toUpperCase(), 0, titleY, titleSize, `fill="${c.pen}" letter-spacing="1.8"`) +
          path(`M${-halfW + 22},24H${halfW - 22}`, `stroke="${c.trim}" stroke-width=".85" opacity=".8"`) +
          circle(0, 24, 2.4, `fill="${c.trim}"`) +
          text((data.title || "").toUpperCase(), 0, 44, 10.2, `fill="${c.pen}" letter-spacing="1.8"`) +
          (data.author ? text(data.author, 0, 62, 13.5, `font-style="italic" fill="${c.pen}"`) : "") +
          notes.map((note, i) =>
            text(note, 0, notes.length === 1 ? 81 : 74 + i * 11, 7.9, `fill="${c.trim}" letter-spacing="1.2" opacity=".86"`),
          ).join(""),
      );
    }

    // Crisp architectural drafting neatline with corner registration marks
    if (c.layers.frame) {
      const margin = path(
        "M0 0H1400V960H0ZM7 7V953H1393V7Z",
        `fill="${c.paper}" fill-rule="evenodd" stroke="none"`,
      );
      let ticks = "";
      for (let tx = 80; tx < 1360; tx += 80) {
        ticks += `M${tx} 7V13M${tx} 947V953`;
      }
      for (let ty = 80; ty < 920; ty += 80) {
        ticks += `M7 ${ty}H13M1387 ${ty}H1393`;
      }
      const corners = repeat(4, (i) => {
        const kx = i % 2 ? 1387 : 13, ky = i < 2 ? 13 : 947;
        const sx = i % 2 ? -1 : 1, sy = i < 2 ? 1 : -1;
        return (
          path(`M${kx} ${ky + sy * 18}V${ky}H${kx + sx * 18}`, `stroke="${c.trim}" stroke-width="1.6" fill="none"`) +
          circle(kx + sx * 8, ky + sy * 8, 1.8, `fill="${c.trim}"`)
        );
      });
      out +=
        margin +
        rect(7, 7, 1386, 946, `fill="none" stroke="${c.pen}" stroke-width="1.9"`) +
        rect(13, 13, 1374, 934, `fill="none" stroke="${c.pen}" stroke-width=".75" opacity=".75"`) +
        path(ticks, `fill="none" stroke="${c.pen}" stroke-width=".7" opacity=".45"`) +
        corners;
    }

    return out;
  }

  elevation.prepare = prepare;
  elevation.landPalette = landPalette;
  elevation.landScene = landScene;
  elevation.scaleNotes = scaleNotes;
  elevation.ornament = ornament;
  elevation.cartoucheMetrics = cartoucheMetrics;
  elevation.structurePath = structurePath;
  elevation.letterTone = letterTone;
  elevation.groundUnder = groundUnder;
  elevation.toned = toned;
  elevation.structureStyle = structureStyle;
  elevation.cloudCommands = cloudCommands;
  elevation.airshipCommands = airshipCommands;
  elevation.hatchSpec = hatchSpec;
  elevation.computeLevelCallouts = computeLevelCallouts;
  elevation.normVessel = normVessel;
  return elevation;
})(
  typeof module !== "undefined" ? require("./base") : AtlasBase,
  typeof module !== "undefined" ? require("./elevation-objects") : AtlasElevationObjects,
);
if (typeof module !== "undefined") module.exports = AtlasElevation;
