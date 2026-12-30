// Style-adaptive dynamic map, cutaway, and star-chart overlay renderer (SVG + Canvas2D).
// Harmonizes world-specific overlays (currents, barriers, faults, fronts, zones, routes, annotations)
// across Parchment/Folio/Survey (light), Blueprint/Starlight/Obsidian/Moonlight (dark), and Ink (monochrome).
const AtlasOverlays = ((base) => {
  const {
    catmullRomCubics,
    circle,
    contains,
    cubicsToPath,
    esc,
    group,
    path,
    pointsToPath,
    polyBox,
    round,
    sampleCubics,
    smoothPolyPath,
    text,
  } = base;

  const KINDS = ["current", "barrier", "fault", "front", "zone", "route", "annotation"];

  const LIGHT_PALETTE = {
    current: "#2b6782",
    barrier: "#5b6f7c",
    fault: "#9c3224",
    front: "#8f3428",
    zone: "#5c6f46",
    route: "#7b4c24",
    annotation: "#4a3b2c",
  };

  const INK_DASH = {
    current: [9, 3.2],
    barrier: [1.4, 2.6],
    fault: [10, 2.4, 1.6, 2.4],
    front: [6, 2.2, 6, 2.2, 1.4, 2.2],
    zone: [3.5, 3.5],
    route: [12, 2.5, 3, 2.5],
    annotation: [1.2, 4.2],
  };

  const INK_HATCH = {
    current: "dots",
    barrier: "vert",
    fault: "cross",
    front: "diag",
    zone: "horiz",
    route: "dots",
    annotation: "horiz",
  };

  const KIND_DEFAULTS = {
    current: { width: 1.85, dash: null, lineOpacity: 0.74, fillOpacity: 0.13, strokeOpacity: 0.64 },
    barrier: { width: 2.05, dash: [5, 2.5], lineOpacity: 0.8, fillOpacity: 0.14, strokeOpacity: 0.72 },
    fault: { width: 1.9, dash: [8, 2.5, 1.5, 2.5], lineOpacity: 0.82, fillOpacity: 0.14, strokeOpacity: 0.74 },
    front: { width: 2.0, dash: [6, 2.5], lineOpacity: 0.82, fillOpacity: 0.14, strokeOpacity: 0.76 },
    zone: { width: 1.25, dash: [4, 3], lineOpacity: 0.68, fillOpacity: 0.15, strokeOpacity: 0.58 },
    route: { width: 1.75, dash: [5.5, 3], lineOpacity: 0.78, fillOpacity: 0.12, strokeOpacity: 0.66 },
    annotation: { width: 1.15, dash: [2.5, 2.5], lineOpacity: 0.74, fillOpacity: 0.1, strokeOpacity: 0.62 },
  };

  const CORE_HATCH_MAP = {
    diag: "diagonal",
    horiz: "horizontal",
    cross: "cross",
  };

  const opRound = (v) => Math.round(v * 100) / 100;

  function parseHex(col) {
    if (!col || typeof col !== "string") return null;
    const s = col.trim().toLowerCase();
    if (s === "black") return [0, 0, 0];
    if (s === "white") return [255, 255, 255];
    if (s[0] !== "#") return null;
    const raw = s.slice(1);
    if (raw.length === 3 && /^[0-9a-f]{3}$/.test(raw)) {
      return [parseInt(raw[0] + raw[0], 16), parseInt(raw[1] + raw[1], 16), parseInt(raw[2] + raw[2], 16)];
    }
    if (raw.length === 6 && /^[0-9a-f]{6}$/.test(raw)) {
      return [parseInt(raw.slice(0, 2), 16), parseInt(raw.slice(2, 4), 16), parseInt(raw.slice(4, 6), 16)];
    }
    return null;
  }

  function rgbToHex(r, g, b) {
    const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return "#" + [r, g, b].map((v) => clampByte(v).toString(16).padStart(2, "0")).join("");
  }

  function luma(rgb) {
    return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  }

  // Adapt any archival pigment cleanly to Light (Parchment/Relief/Folio/Survey),
  // Dark (Blueprint/Starlight/Obsidian/Moonlight), or Ink (monochrome print).
  function adaptColor(c, col, fallback) {
    if (c?.ink) return c.pen || "#141414";
    const rgb = parseHex(col) || parseHex(fallback) || parseHex(c?.pen) || [74, 59, 44];
    if (!c?.dark) return rgbToHex(rgb[0], rgb[1], rgb[2]);
    const lum = luma(rgb);
    if (lum >= 0.74) return rgbToHex(rgb[0], rgb[1], rgb[2]);
    // Lift dark colors smoothly toward the dark theme's light ink register (subtle archival luminescence, never neon).
    const target = parseHex(c.pen) || [238, 244, 248];
    const t = Math.max(0.24, Math.min(0.6, (0.76 - lum) * 0.9));
    return rgbToHex(
      rgb[0] + (target[0] - rgb[0]) * t,
      rgb[1] + (target[1] - rgb[1]) * t,
      rgb[2] + (target[2] - rgb[2]) * t,
    );
  }

  function adaptLabelColor(c, resolvedColor) {
    if (c?.ink) return c.pen || "#141414";
    const rgb = parseHex(resolvedColor);
    if (!rgb) return c?.pen || "#312212";
    if (!c?.dark && luma(rgb) > 0.56) {
      const pen = parseHex(c?.pen) || [49, 34, 18];
      return rgbToHex(
        rgb[0] + (pen[0] - rgb[0]) * 0.4,
        rgb[1] + (pen[1] - rgb[1]) * 0.4,
        rgb[2] + (pen[2] - rgb[2]) * 0.4,
      );
    }
    return resolvedColor;
  }

  function resolveStyle(c, ov) {
    const kind = ov && Object.hasOwn(KIND_DEFAULTS, ov.kind) ? ov.kind : "current";
    const kd = KIND_DEFAULTS[kind];
    const ink = Boolean(c?.ink);
    const dark = Boolean(c?.dark);
    const relief = Boolean(!ink && !dark && (c?.usesRelief || c?.base === "raster"));
    const reliefBoost = relief && (kind === "barrier" || kind === "route" || kind === "front" || kind === "zone");
    const baseColor = ov?.color || LIGHT_PALETTE[kind] || LIGHT_PALETTE.current;
    let color = adaptColor(c, baseColor, LIGHT_PALETTE[kind]);
    if (relief) {
      // Deepen muted mid-tones subtly so overlays cut cleanly across shaded hillshade without clashing.
      const rgb = parseHex(color);
      if (rgb && luma(rgb) > 0.34) {
        color = rgbToHex(rgb[0] * 0.82, rgb[1] * 0.82, rgb[2] * 0.82);
      }
    }
    const halo = relief ? "#fbf8ef" : c?.paper || (dark ? "#0f2942" : "#f7e9c4");
    let dash = null;
    if (Array.isArray(ov?.dash) && ov.dash.length) {
      dash = ov.dash.slice();
    } else if (ink) {
      dash = (INK_DASH[kind] || [4, 2]).slice();
    } else if (kd.dash) {
      dash = kd.dash.slice();
    }
    const fillOpacity = ink
      ? 0.07
      : dark
        ? opRound(Math.min(0.22, kd.fillOpacity * 1.18))
        : reliefBoost
          ? opRound(Math.min(0.26, kd.fillOpacity * 1.55))
          : relief
            ? opRound(Math.min(0.22, kd.fillOpacity * 1.3))
            : kd.fillOpacity;
    const lineOpacity = ink
      ? 0.86
      : dark
        ? opRound(Math.min(0.92, kd.lineOpacity + 0.08))
        : reliefBoost
          ? opRound(Math.min(0.96, Math.max(0.9, kd.lineOpacity + 0.14)))
          : relief
            ? opRound(Math.min(0.92, kd.lineOpacity + 0.1))
            : kd.lineOpacity;
    const strokeOpacity = ink
      ? 0.74
      : dark
        ? opRound(Math.min(0.88, kd.strokeOpacity + 0.1))
        : reliefBoost
          ? opRound(Math.min(0.94, Math.max(0.84, kd.strokeOpacity + 0.18)))
          : relief
            ? opRound(Math.min(0.88, kd.strokeOpacity + 0.12))
            : kd.strokeOpacity;
    const hatchOpacity = ink ? 0.11 : dark ? 0.2 : reliefBoost ? 0.28 : relief ? 0.22 : 0.16;
    const width = reliefBoost ? round(Math.max(2.35, kd.width * 1.24)) : relief ? round(kd.width * 1.12) : kd.width;
    return {
      kind,
      color,
      stroke: color,
      fill: color,
      halo,
      dash,
      width,
      lineOpacity,
      fillOpacity,
      strokeOpacity,
      hatch: ink ? INK_HATCH[kind] || "diag" : null,
      hatchOpacity,
      labelColor: adaptLabelColor(c, color),
      labelHalo: halo,
      ink,
      dark,
      relief,
      reliefBoost,
    };
  }

  function collectionHas(col, id) {
    if (!col) return false;
    if (col instanceof Set) return col.has(id);
    if (Array.isArray(col)) return col.includes(id);
    if (typeof col === "object") return Boolean(col[id]);
    return false;
  }

  function isVisible(ov, opts) {
    if (!ov || !ov.id) return false;
    const disp = opts?.displayOpts || opts?.display || null;
    if (disp && disp.overlays === false) return false;
    const active = opts?.activeOverlays !== undefined ? opts.activeOverlays : disp?.activeOverlays;
    const hidden = opts?.hiddenOverlays !== undefined ? opts.hiddenOverlays : disp?.hiddenOverlays;
    if (hidden != null && collectionHas(hidden, ov.id)) return false;
    if (active != null) {
      if (active instanceof Set) return active.has(ov.id);
      if (Array.isArray(active)) return active.includes(ov.id);
      if (typeof active === "object") {
        if (Object.hasOwn(active, ov.id)) return Boolean(active[ov.id]);
        return ov.defaultOn !== false;
      }
    }
    return ov.defaultOn !== false;
  }

  function filterOverlays(overlays, opts) {
    if (!Array.isArray(overlays) || !overlays.length) return [];
    const out = [];
    for (let i = 0; i < overlays.length; i++) {
      if (isVisible(overlays[i], opts)) out.push(overlays[i]);
    }
    return out;
  }

  // ── Shared Geometry & Cartographic Accent Helpers (SVG ↔ Canvas2D parity) ──

  function samplePolyline(pts, closed = false, step = 6) {
    const n = pts.length;
    if (n < 2) return [];
    const out = [];
    const segs = closed ? n : n - 1;
    let accLen = 0;
    for (let i = 0; i < segs; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      if (len < 1e-6) continue;
      const tx = dx / len, ty = dy / len, nx = -ty, ny = tx;
      const steps = Math.max(1, Math.ceil(len / step));
      for (let j = out.length === 0 ? 0 : 1; j <= steps; j++) {
        const t = j / steps;
        const x = a[0] + dx * t, y = a[1] + dy * t;
        if (out.length) {
          const prev = out[out.length - 1];
          accLen += Math.hypot(x - prev.x, y - prev.y);
        }
        out.push({ x, y, tx, ty, nx, ny, s: accLen });
      }
    }
    return out;
  }

  function lineSamples(pts, smooth, closed) {
    if (!pts || pts.length < 2) return { cubics: [], samples: [], totalLen: 0 };
    if (smooth) {
      const cubics = catmullRomCubics(pts, closed, 0.5);
      const samples = sampleCubics(cubics, 6);
      const totalLen = samples.length ? samples[samples.length - 1].s : 0;
      return { cubics, samples, totalLen };
    }
    const samples = samplePolyline(pts, closed, 6);
    const totalLen = samples.length ? samples[samples.length - 1].s : 0;
    return { cubics: [], samples, totalLen };
  }

  function sampleAtDist(samples, targetDist) {
    if (!samples.length) return null;
    if (samples.length === 1 || targetDist <= 0) return samples[0];
    const last = samples[samples.length - 1];
    if (targetDist >= last.s) return last;
    let lo = 0, hi = samples.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].s <= targetDist) lo = mid;
      else hi = mid;
    }
    const a = samples[lo], b = samples[hi];
    const span = b.s - a.s;
    const t = span > 1e-6 ? (targetDist - a.s) / span : 0;
    const tx = a.tx + (b.tx - a.tx) * t;
    const ty = a.ty + (b.ty - a.ty) * t;
    const tl = Math.hypot(tx, ty) || 1;
    const ntx = tx / tl, nty = ty / tl;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      tx: ntx,
      ty: nty,
      nx: -nty,
      ny: ntx,
      s: targetDist,
    };
  }

  function lineAccents(kind, samples, totalLen, scale) {
    if (!samples.length || totalLen < 28) return null;
    if (kind === "current" && totalLen >= 46) {
      const count = Math.max(1, Math.min(10, Math.floor(totalLen / 96)));
      const chevrons = [];
      const sz = 4.6 * scale;
      for (let i = 1; i <= count; i++) {
        const d = (totalLen * i) / (count + 1);
        const p = sampleAtDist(samples, d);
        if (!p) continue;
        const bx = p.x - p.tx * sz * 1.15;
        const by = p.y - p.ty * sz * 1.15;
        chevrons.push([
          [bx + p.nx * sz * 0.72, by + p.ny * sz * 0.72],
          [p.x + p.tx * sz * 0.35, p.y + p.ty * sz * 0.35],
          [bx - p.nx * sz * 0.72, by - p.ny * sz * 0.72],
        ]);
      }
      return chevrons.length ? { type: "chevrons", items: chevrons } : null;
    }
    if (kind === "front" && totalLen >= 34) {
      const spacing = Math.max(26, 36 * Math.max(0.7, scale));
      const count = Math.max(1, Math.min(36, Math.floor((totalLen - 16) / spacing)));
      const pips = [];
      const h = 3.8 * scale, hw = 2.4 * scale;
      for (let i = 1; i <= count; i++) {
        const d = (totalLen * i) / (count + 1);
        const p = sampleAtDist(samples, d);
        if (!p) continue;
        pips.push([
          [p.x - p.tx * hw, p.y - p.ty * hw],
          [p.x + p.nx * h, p.y + p.ny * h],
          [p.x + p.tx * hw, p.y + p.ty * hw],
        ]);
      }
      return pips.length ? { type: "pips", items: pips } : null;
    }
    if (kind === "barrier" && totalLen >= 28) {
      const spacing = Math.max(20, 28 * Math.max(0.7, scale));
      const count = Math.max(1, Math.min(44, Math.floor((totalLen - 12) / spacing)));
      const ticks = [];
      const half = 2.7 * scale;
      for (let i = 1; i <= count; i++) {
        const d = (totalLen * i) / (count + 1);
        const p = sampleAtDist(samples, d);
        if (!p) continue;
        ticks.push([
          [p.x - p.nx * half, p.y - p.ny * half],
          [p.x + p.nx * half, p.y + p.ny * half],
        ]);
      }
      return ticks.length ? { type: "ticks", items: ticks } : null;
    }
    return null;
  }

  function lineLabelPlacement(samples, totalLen, scale, labelLen = 0) {
    const mid = sampleAtDist(samples, totalLen * 0.5);
    if (!mid) return null;
    let angle = (Math.atan2(mid.ty, mid.tx) * 180) / Math.PI;
    if (angle > 90) angle -= 180;
    else if (angle < -90) angle += 180;
    // Keep steep or long route labels horizontal so they remain crisp and readable on-map.
    const maxAngle = labelLen > 18 ? 42 : 58;
    const flat = Math.abs(angle) > maxAngle;
    const nx = flat ? 0 : mid.ny > 0 ? -mid.nx : mid.nx;
    const ny = flat ? -1 : mid.ny > 0 ? -mid.ny : mid.ny;
    const off = 9.2 * scale;
    return {
      x: mid.x + nx * off,
      y: mid.y + ny * off,
      angle: flat ? 0 : angle,
    };
  }

  function polygonLabelPoint(pts) {
    const n = pts.length;
    if (!n) return [0, 0];
    let area2 = 0, cx = 0, cy = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const cross = a[0] * b[1] - b[0] * a[1];
      area2 += cross;
      cx += (a[0] + b[0]) * cross;
      cy += (a[1] + b[1]) * cross;
    }
    if (Math.abs(area2) > 1e-4) {
      cx /= 3 * area2;
      cy /= 3 * area2;
      if (Number.isFinite(cx) && Number.isFinite(cy) && contains(pts, cx, cy)) {
        return [cx, cy];
      }
    }
    const box = polyBox(pts);
    // For concave polygons whose centroid falls outside, pick midpoint of longest interior scanline chord.
    let bestSpan = -1, bestPt = null;
    for (const frac of [0.5, 0.35, 0.65, 0.22, 0.78]) {
      const sy = box[1] + (box[3] - box[1]) * frac;
      const xs = [];
      for (let i = 0; i < n; i++) {
        const a = pts[i], b = pts[(i + 1) % n];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + ((sy - a[1]) * (b[0] - a[0])) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const span = xs[k + 1] - xs[k];
        if (span > bestSpan) {
          bestSpan = span;
          bestPt = [(xs[k] + xs[k + 1]) * 0.5, sy];
        }
      }
    }
    if (bestPt) return bestPt;
    let sx = 0, sy = 0;
    for (let i = 0; i < n; i++) {
      sx += pts[i][0];
      sy += pts[i][1];
    }
    return [sx / n, sy / n];
  }

  function resolveMarkerShape(mkKind, ovKind) {
    const raw = (mkKind || "").toLowerCase();
    if (raw === "diamond" || raw === "rift" || raw === "fault" || raw === "front") return "diamond";
    if (raw === "ring" || raw === "vortex" || raw === "current" || raw === "beacon" || raw === "portal") return "ring";
    if (raw === "cross" || raw === "x" || raw === "barrier" || raw === "hazard") return "cross";
    if (raw === "square" || raw === "anchor" || raw === "fort" || raw === "post") return "square";
    if (raw === "triangle" || raw === "warning" || raw === "peak" || raw === "delta") return "triangle";
    if (raw === "star" || raw === "nexus" || raw === "node") return "star";
    if (raw) return "dot";
    if (ovKind === "fault") return "diamond";
    if (ovKind === "current") return "ring";
    if (ovKind === "barrier") return "cross";
    if (ovKind === "front") return "triangle";
    return "dot";
  }

  function formatDash(dash, scale) {
    if (!dash || !dash.length) return "";
    return dash.map((d) => round(d * scale)).join(" ");
  }

  function scaleDash(dash, scale) {
    if (!dash || !dash.length) return [];
    return scale === 1 ? dash : dash.map((d) => d * scale);
  }

  // ── SVG Hatch Pattern Builder ──

  function svgHatchPattern(id, hatch, strokeColor, opacity) {
    const op = opRound(opacity);
    if (hatch === "diag") {
      // Width 10.61 at +45deg matches Canvas2D 15x15 diagonal tile pitch (15 / sqrt(2) = 10.61) and direction (\).
      return (
        `<pattern id="${id}" width="10.61" height="10.61" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
        `<path d="M0 5.31H10.61" stroke="${strokeColor}" stroke-width=".48" opacity="${op}"/></pattern>`
      );
    }
    if (hatch === "cross") {
      return (
        `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse">` +
        `<path d="M0 0L12 12M12 0L0 12" stroke="${strokeColor}" stroke-width=".48" opacity="${op}"/></pattern>`
      );
    }
    if (hatch === "horiz") {
      return (
        `<pattern id="${id}" width="10" height="8" patternUnits="userSpaceOnUse">` +
        `<path d="M0 4H10" stroke="${strokeColor}" stroke-width=".52" opacity="${op}"/></pattern>`
      );
    }
    if (hatch === "vert") {
      return (
        `<pattern id="${id}" width="8" height="10" patternUnits="userSpaceOnUse">` +
        `<path d="M4 0V10" stroke="${strokeColor}" stroke-width=".52" opacity="${op}"/></pattern>`
      );
    }
    if (hatch === "dots") {
      return (
        `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse">` +
        `<circle cx="2.5" cy="2.5" r=".78" fill="${strokeColor}" opacity="${op}"/>` +
        `<circle cx="7.5" cy="7.5" r=".78" fill="${strokeColor}" opacity="${op}"/></pattern>`
      );
    }
    return "";
  }

  function markerSVG(shape, x, y, r, st, scale) {
    const sw = round(Math.max(0.7, 1.15 * scale));
    const haloW = round(sw + 1.5 * scale);
    const haloOp = st.dark ? 0.48 : st.ink ? 0.85 : 0.65;
    if (shape === "diamond") {
      const d = `M${round(x)},${round(y - r)}L${round(x + r)},${round(y)}L${round(x)},${round(y + r)}L${round(x - r)},${round(y)}Z`;
      return (
        path(d, `fill="${st.halo}" fill-opacity=".86" stroke="${st.stroke}" stroke-width="${sw}"`) +
        circle(x, y, Math.max(1.1, r * 0.34), `fill="${st.stroke}"`)
      );
    }
    if (shape === "ring") {
      return (
        circle(x, y, r, `fill="none" stroke="${st.halo}" stroke-width="${haloW}" opacity="${haloOp}"`) +
        circle(x, y, r, `fill="none" stroke="${st.stroke}" stroke-width="${sw}" opacity=".9"`) +
        circle(x, y, Math.max(1.2, r * 0.38), `fill="${st.stroke}" opacity=".92"`)
      );
    }
    if (shape === "cross") {
      const k = r * 0.78;
      const d = `M${round(x - k)},${round(y - k)}L${round(x + k)},${round(y + k)}M${round(x + k)},${round(y - k)}L${round(x - k)},${round(y + k)}`;
      return (
        path(d, `fill="none" stroke="${st.halo}" stroke-width="${round(sw + 1.6 * scale)}" stroke-linecap="round" opacity="${haloOp}"`) +
        path(d, `fill="none" stroke="${st.stroke}" stroke-width="${round(sw * 1.05)}" stroke-linecap="round" opacity=".92"`)
      );
    }
    if (shape === "square") {
      const h = r * 0.82;
      const d = `M${round(x - h)},${round(y - h)}H${round(x + h)}V${round(y + h)}H${round(x - h)}Z`;
      return (
        path(d, `fill="${st.halo}" fill-opacity=".88" stroke="${st.stroke}" stroke-width="${sw}"`) +
        circle(x, y, Math.max(1.0, r * 0.28), `fill="${st.stroke}"`)
      );
    }
    if (shape === "triangle") {
      const d = `M${round(x)},${round(y - r * 1.05)}L${round(x + r * 0.94)},${round(y + r * 0.78)}L${round(x - r * 0.94)},${round(y + r * 0.78)}Z`;
      return path(d, `fill="${st.halo}" fill-opacity=".86" stroke="${st.stroke}" stroke-width="${sw}" stroke-linejoin="round"`);
    }
    if (shape === "star") {
      let d = "";
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 1.08 : r * 0.44;
        d += (i === 0 ? "M" : "L") + round(x + Math.cos(ang) * rad) + "," + round(y + Math.sin(ang) * rad);
      }
      return path(d + "Z", `fill="${st.halo}" fill-opacity=".88" stroke="${st.stroke}" stroke-width="${round(sw * 0.92)}" stroke-linejoin="round"`);
    }
    return (
      circle(x, y, r, `fill="${st.halo}" fill-opacity=".88" stroke="${st.stroke}" stroke-width="${sw}"`) +
      circle(x, y, Math.max(1.1, r * 0.4), `fill="${st.stroke}"`)
    );
  }

  function svgLabel(label, x, y, size, st, scale, angle = 0, tracking = 0.35) {
    const haloW = round((st.ink ? 3.2 : st.relief ? 3.4 : 2.9) * scale);
    const haloOp = st.dark ? 0.9 : st.ink ? 0.98 : st.relief ? 0.95 : 0.9;
    const rot = Math.abs(angle) > 0.5 ? ` transform="rotate(${round(angle)} ${round(x)} ${round(y)})"` : "";
    const track = tracking > 0 ? ` letter-spacing="${round(tracking * scale)}"` : "";
    const estW = Math.max(size * 2.2, String(label).length * (size * 0.54 + tracking * scale) + 12 * scale);
    const pillH = size * 1.34;
    const rx = round(pillH * 0.34);
    const px = round(x - estW * 0.5);
    const py = round(y - size * 0.95);
    const pillOp = st.dark ? 0.92 : st.ink ? 0.96 : st.relief ? 0.95 : 0.94;
    const borderOp = st.ink ? 0.72 : st.relief ? 0.78 : 0.7;
    const pill =
      `<rect x="${px}" y="${py}" width="${round(estW)}" height="${round(pillH)}" rx="${rx}"` +
      ` fill="${st.labelHalo}" fill-opacity="${pillOp}" stroke="${st.stroke}" stroke-width="${round(0.65 * scale)}" stroke-opacity="${borderOp}"${rot}/>`;
    return (
      pill +
      text(
        label,
        x,
        y,
        size,
        `font-style="italic" font-weight="600" text-anchor="middle" fill="${st.labelColor}" paint-order="stroke" stroke="${st.labelHalo}" stroke-width="${haloW}" stroke-opacity="${haloOp}" stroke-linejoin="round" opacity=".96"${track}${rot}`,
      )
    );
  }

  // ── SVG Renderer ──

  function renderSVG(c, overlays, opts = {}) {
    const visible = filterOverlays(overlays, opts);
    if (!visible.length) return "";
    const zoomRatio = Math.max(1, opts.zoomRatio ?? 1);
    const ss = zoomRatio > 1 ? 1 / Math.pow(zoomRatio, 0.56) : 1;
    const hatchDefs = new Map();
    const ensureHatchId = (hatch, color, op) => {
      const safeCol = String(color).replace(/[^a-z0-9]/gi, "");
      const opKey = Math.round(op * 1000);
      const id = `ovHatch_${hatch}_${safeCol}_${opKey}`;
      if (!hatchDefs.has(id)) {
        const def = svgHatchPattern(id, hatch, color, op);
        if (def) hatchDefs.set(id, def);
      }
      return hatchDefs.has(id) ? id : null;
    };

    let groups = "";
    for (let oi = 0; oi < visible.length; oi++) {
      const ov = visible[oi];
      const st = resolveStyle(c, ov);
      let polyOut = "";
      let lineOut = "";
      let markerOut = "";
      let labelOut = "";
      let hasExplicitLabel = false;
      let bestLine = null;
      let bestPoly = null;

      // 1. Polygons (underneath lines & markers)
      if (Array.isArray(ov.polygons)) {
        for (let pi = 0; pi < ov.polygons.length; pi++) {
          const pg = ov.polygons[pi];
          if (!pg || !pg.points || pg.points.length < 3) continue;
          if ((pg.minZoom ?? 1) > zoomRatio) continue;
          if (!bestPoly) bestPoly = pg;
          const d = pg.smooth ? smoothPolyPath(pg.points, true) : pointsToPath(pg.points, true);
          const fillCol = pg.fill ? adaptColor(c, pg.fill, st.fill) : st.fill;
          const strokeCol = pg.stroke ? adaptColor(c, pg.stroke, st.stroke) : st.stroke;
          const rawFillOp = pg.opacity !== undefined ? pg.opacity : st.fillOpacity;
          const fillOp = st.ink
            ? opRound(Math.min(0.12, Math.min(rawFillOp * 0.5, 0.08)))
            : st.reliefBoost
              ? opRound(Math.min(0.3, Math.max(rawFillOp * 1.85, 0.17)))
              : st.relief
                ? opRound(Math.min(0.24, Math.max(rawFillOp * 1.35, 0.13)))
                : opRound(rawFillOp);
          if (fillOp > 0) {
            polyOut += path(d, `fill="${fillCol}" fill-opacity="${fillOp}" stroke="none"`);
          }
          const hatch = pg.hatch || (st.ink ? st.hatch : null);
          if (hatch) {
            const hCol = pg.stroke ? strokeCol : fillCol;
            const hOp = st.ink ? Math.min(0.12, st.hatchOpacity) : st.hatchOpacity;
            const patId = ensureHatchId(hatch, hCol, hOp);
            if (patId) polyOut += path(d, `fill="url(#${patId})" stroke="none"`);
          }
          const rawStrokeW = pg.width ?? st.width * 0.72;
          const strokeW = round((st.reliefBoost ? Math.max(rawStrokeW * 1.35, 1.8) : rawStrokeW) * ss);
          const dash = pg.dash ?? st.dash;
          const dashAttr = dash && dash.length ? ` stroke-dasharray="${formatDash(dash, ss)}"` : "";
          const baseStrokeOp = pg.stroke
            ? opRound(pg.opacity !== undefined ? Math.min(0.92, Math.max(st.strokeOpacity, pg.opacity * 2.2)) : st.strokeOpacity)
            : st.strokeOpacity;
          const strokeOp = st.reliefBoost ? opRound(Math.max(baseStrokeOp, 0.84)) : baseStrokeOp;
          if (st.relief) {
            polyOut += path(
              d,
              `fill="none" stroke="${st.halo}" stroke-width="${round(strokeW + 1.8 * ss)}" stroke-opacity="0.72" stroke-linejoin="round" stroke-linecap="round"`,
            );
          }
          polyOut += path(
            d,
            `fill="none" stroke="${strokeCol}" stroke-width="${strokeW}" stroke-opacity="${strokeOp}" stroke-linejoin="round" stroke-linecap="round"${dashAttr}`,
          );
          if (pg.label) {
            hasExplicitLabel = true;
            const [lx, ly] = polygonLabelPoint(pg.points);
            labelOut += svgLabel(pg.label, lx, ly + 4 * ss, 12.6 * ss, st, ss, 0, 0.45);
          }
        }
      }

      // 2. Lines (currents, barriers, faults, fronts, routes)
      if (Array.isArray(ov.lines)) {
        for (let li = 0; li < ov.lines.length; li++) {
          const ln = ov.lines[li];
          if (!ln || !ln.points || ln.points.length < 2) continue;
          if ((ln.minZoom ?? 1) > zoomRatio) continue;
          const closed = Boolean(ln.closed);
          const { cubics, samples, totalLen } = lineSamples(ln.points, Boolean(ln.smooth), closed);
          const d = ln.smooth ? cubicsToPath(cubics, closed) : pointsToPath(ln.points, closed);
          if (!d) continue;
          if (!bestLine || totalLen > bestLine.totalLen) bestLine = { samples, totalLen };
          const rawW = ln.width ?? st.width;
          const w = round((st.reliefBoost ? Math.max(rawW * 1.25, 2.3) : st.relief ? rawW * 1.12 : rawW) * ss);
          const haloW = round(w + (st.relief ? 2.6 : 1.55) * ss);
          const rawOp = ln.opacity !== undefined ? ln.opacity : st.lineOpacity;
          const op = opRound(st.reliefBoost ? Math.min(0.96, Math.max(rawOp, 0.9)) : st.relief ? Math.min(0.94, rawOp + 0.1) : rawOp);
          const haloOp = opRound((st.dark ? 0.38 : st.ink ? 0.76 : st.relief ? 0.84 : 0.52) * Math.min(1, op / 0.65));
          const dash = ln.dash ?? st.dash;
          const dashAttr = dash && dash.length ? ` stroke-dasharray="${formatDash(dash, ss)}"` : "";
          lineOut +=
            path(d, `fill="none" stroke="${st.halo}" stroke-width="${haloW}" stroke-linecap="round" stroke-linejoin="round" opacity="${haloOp}"`) +
            path(d, `fill="none" stroke="${st.stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"${dashAttr}`);

          const acc = lineAccents(st.kind, samples, totalLen, ss);
          if (acc) {
            const accOp = opRound(Math.min(0.96, op * 0.92));
            if (acc.type === "chevrons") {
              let cd = "";
              for (let k = 0; k < acc.items.length; k++) {
                const [p0, tip, p2] = acc.items[k];
                cd += `M${round(p0[0])},${round(p0[1])}L${round(tip[0])},${round(tip[1])}L${round(p2[0])},${round(p2[1])}`;
              }
              lineOut += path(
                cd,
                `fill="none" stroke="${st.stroke}" stroke-width="${round(Math.max(0.85, w * 0.78))}" stroke-linecap="round" stroke-linejoin="round" opacity="${accOp}"`,
              );
            } else if (acc.type === "pips") {
              let pd = "";
              for (let k = 0; k < acc.items.length; k++) {
                const [a, tip, b] = acc.items[k];
                pd += `M${round(a[0])},${round(a[1])}L${round(tip[0])},${round(tip[1])}L${round(b[0])},${round(b[1])}Z`;
              }
              lineOut += path(pd, `fill="${st.stroke}" stroke="none" opacity="${accOp}"`);
            } else if (acc.type === "ticks") {
              let td = "";
              for (let k = 0; k < acc.items.length; k++) {
                const [a, b] = acc.items[k];
                td += `M${round(a[0])},${round(a[1])}L${round(b[0])},${round(b[1])}`;
              }
              lineOut += path(
                td,
                `fill="none" stroke="${st.stroke}" stroke-width="${round(Math.max(0.75, w * 0.56))}" stroke-linecap="round" opacity="${accOp}"`,
              );
            }
          }

          if (ln.label) {
            hasExplicitLabel = true;
            const place = lineLabelPlacement(samples, totalLen, ss, ln.label.length);
            if (place) {
              labelOut += svgLabel(ln.label, place.x, place.y, 11.8 * ss, st, ss, place.angle, 0.32);
            }
          }
        }
      }

      // 3. Markers (above polygons & lines)
      if (Array.isArray(ov.markers)) {
        for (let mi = 0; mi < ov.markers.length; mi++) {
          const mk = ov.markers[mi];
          if (!mk || !mk.at) continue;
          if ((mk.minZoom ?? 1) > zoomRatio) continue;
          const [mx, my] = mk.at;
          const r = (mk.r ?? 4.2) * ss;
          const shape = resolveMarkerShape(mk.kind, st.kind);
          markerOut += markerSVG(shape, mx, my, r, st, ss);
          if (mk.label) {
            hasExplicitLabel = true;
            labelOut += svgLabel(mk.label, mx, my - r - 6.4 * ss, 11.4 * ss, st, ss, 0, 0.24);
          }
        }
      }

      // 4. Route fallback label: render ov.label on-map when a route overlay has no child label
      if (!hasExplicitLabel && st.kind === "route" && ov.label) {
        if (bestLine && bestLine.totalLen >= 36) {
          const place = lineLabelPlacement(bestLine.samples, bestLine.totalLen, ss, ov.label.length);
          if (place) labelOut += svgLabel(ov.label, place.x, place.y, 11.8 * ss, st, ss, place.angle, 0.32);
        } else if (bestPoly) {
          const [lx, ly] = polygonLabelPoint(bestPoly.points);
          labelOut += svgLabel(ov.label, lx, ly + 4 * ss, 12.2 * ss, st, ss, 0, 0.4);
        }
      }

      const content = polyOut + lineOut + markerOut + labelOut;
      if (!content) continue;
      groups += group(`data-overlay="${esc(ov.id)}" data-overlay-kind="${esc(st.kind)}"`, content);
    }

    if (!groups) return "";
    const defsMarkup = hatchDefs.size ? `<defs>${[...hatchDefs.values()].join("")}</defs>` : "";
    return group('class="atlas-overlays"', defsMarkup + groups);
  }

  // ── Canvas2D Hatch Tile Cache & Tracing Fallbacks ──

  const HATCH_TILE_MAX = 48;
  const overlayHatchTiles = new Map();
  const overlayHatchByCtx = new WeakMap();
  const registeredACs = new WeakSet();
  let cacheEpoch = 0;

  function clearCaches() {
    cacheEpoch++;
    for (const entry of overlayHatchTiles.values()) {
      if (entry && entry.tile) {
        entry.tile.width = 0;
        entry.tile.height = 0;
      }
    }
    overlayHatchTiles.clear();
  }

  function registerClearHook(ac) {
    if (!ac || typeof ac.onClearCaches !== "function" || registeredACs.has(ac)) return;
    registeredACs.add(ac);
    ac.onClearCaches(clearCaches);
  }

  function fallbackTracePoly(ctx, pts, closed = true) {
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (closed) ctx.closePath();
  }

  function fallbackTraceSmoothPoly(ctx, pts, closed = true) {
    const n = pts.length;
    if (n < 3) return fallbackTracePoly(ctx, pts, closed);
    if (closed) {
      ctx.moveTo((pts[n - 1][0] + pts[0][0]) * 0.5, (pts[n - 1][1] + pts[0][1]) * 0.5);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
      }
      ctx.closePath();
      return;
    }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) * 0.5, (p[1] + q[1]) * 0.5);
    }
    ctx.lineTo(pts[n - 1][0], pts[n - 1][1]);
  }

  function fallbackTraceCubics(ctx, cubics, closed = false) {
    if (!cubics.length) return;
    ctx.moveTo(cubics[0][0][0], cubics[0][0][1]);
    for (let i = 0; i < cubics.length; i++) {
      const [, c1, c2, p2] = cubics[i];
      ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], p2[0], p2[1]);
    }
    if (closed) ctx.closePath();
  }

  function boxIntersects(box, view, pad = 0) {
    if (!view) return true;
    return box[2] >= view[0] - pad && box[0] <= view[2] + pad && box[3] >= view[1] - pad && box[1] <= view[3] + pad;
  }

  function pointInView(x, y, pad, view) {
    if (!view) return true;
    return x >= view[0] - pad && x <= view[2] + pad && y >= view[1] - pad && y <= view[3] + pad;
  }

  function getOverlayHatchPattern(ctx, c, hatch, color, opacity, pxPerWorld, ac) {
    if (typeof document === "undefined" || typeof ctx.createPattern !== "function") return null;

    // Prefer shared AC.getHatchPattern for diagonal / horizontal / cross when available.
    const coreName = CORE_HATCH_MAP[hatch];
    if (coreName && ac && typeof ac.getHatchPattern === "function") {
      try {
        const hatchStyle = { ...c, pen: color, grid: color };
        const pat = ac.getHatchPattern(ctx, hatchStyle, coreName, pxPerWorld, false);
        if (pat) {
          // AC.getHatchPattern bakes elevationMod.hatchSpec opacity into the tile (0.14 for ink diag/horiz, 0.12 for cross).
          const bakedOp =
            coreName === "cross"
              ? c?.dark
                ? 0.14
                : c?.ink
                  ? 0.12
                  : 0.085
              : c?.dark
                ? 0.16
                : c?.ink
                  ? 0.14
                  : 0.1;
          const alphaScale = c?.ink ? Math.min(1, opacity / Math.max(0.01, bakedOp)) : Math.min(1.4, opacity / Math.max(0.01, bakedOp));
          return { pat, alpha: Math.min(1, alphaScale) };
        }
      } catch {}
    }

    // Local bounded HiDPI tile cache for "vert", "dots", or standalone Canvas2D usage.
    const patScale = pxPerWorld > 4.2 ? 8 : 4;
    const op = opRound(opacity);
    const key = `${hatch}|${color}|${op}|${patScale}`;
    let ctxEntry = overlayHatchByCtx.get(ctx);
    if (!ctxEntry || ctxEntry.epoch !== cacheEpoch) {
      ctxEntry = { epoch: cacheEpoch, map: new Map() };
      overlayHatchByCtx.set(ctx, ctxEntry);
    }
    const cached = ctxEntry.map.get(key);
    if (cached) return { pat: cached, alpha: 1 };

    let tileEntry = overlayHatchTiles.get(key);
    if (!tileEntry) {
      if (overlayHatchTiles.size >= HATCH_TILE_MAX) {
        const oldestKey = overlayHatchTiles.keys().next().value;
        const oldest = overlayHatchTiles.get(oldestKey);
        overlayHatchTiles.delete(oldestKey);
        if (oldest && oldest.tile) {
          oldest.tile.width = 0;
          oldest.tile.height = 0;
        }
        cacheEpoch++;
        ctxEntry = { epoch: cacheEpoch, map: new Map() };
        overlayHatchByCtx.set(ctx, ctxEntry);
      }
      const dims =
        hatch === "horiz"
          ? [10, 8]
          : hatch === "vert"
            ? [8, 10]
            : hatch === "dots"
              ? [10, 10]
              : hatch === "diag"
                ? [15, 15]
                : [12, 12];
      const tile = document.createElement("canvas");
      tile.width = Math.max(1, Math.round(dims[0] * patScale));
      tile.height = Math.max(1, Math.round(dims[1] * patScale));
      const tctx = tile.getContext("2d");
      if (!tctx) return null;
      tctx.scale(tile.width / dims[0], tile.height / dims[1]);
      tctx.strokeStyle = color;
      tctx.fillStyle = color;
      tctx.globalAlpha = op;
      tctx.beginPath();
      if (hatch === "diag") {
        // +45deg top-left -> bottom-right (\) matching SVG rotate(45) & Canvas core.js diagonal tile
        tctx.lineWidth = 0.48;
        tctx.moveTo(-dims[0], -dims[1]);
        tctx.lineTo(dims[0] * 2, dims[1] * 2);
        tctx.moveTo(0, -dims[1]);
        tctx.lineTo(dims[0] * 2, dims[1]);
        tctx.moveTo(-dims[0], 0);
        tctx.lineTo(dims[0], dims[1] * 2);
        tctx.stroke();
      } else if (hatch === "cross") {
        tctx.lineWidth = 0.48;
        tctx.moveTo(0, 0);
        tctx.lineTo(dims[0], dims[1]);
        tctx.moveTo(dims[0], 0);
        tctx.lineTo(0, dims[1]);
        tctx.stroke();
      } else if (hatch === "horiz") {
        tctx.lineWidth = 0.52;
        tctx.moveTo(0, dims[1] * 0.5);
        tctx.lineTo(dims[0], dims[1] * 0.5);
        tctx.stroke();
      } else if (hatch === "vert") {
        tctx.lineWidth = 0.52;
        tctx.moveTo(dims[0] * 0.5, 0);
        tctx.lineTo(dims[0] * 0.5, dims[1]);
        tctx.stroke();
      } else if (hatch === "dots") {
        tctx.arc(2.5, 2.5, 0.78, 0, Math.PI * 2);
        tctx.moveTo(8.28, 7.5);
        tctx.arc(7.5, 7.5, 0.78, 0, Math.PI * 2);
        tctx.fill();
      }
      tileEntry = { tile, dims };
      overlayHatchTiles.set(key, tileEntry);
    }

    const pat = ctx.createPattern(tileEntry.tile, "repeat");
    if (!pat) return null;
    if (typeof DOMMatrix !== "undefined" && typeof pat.setTransform === "function") {
      pat.setTransform(new DOMMatrix().scale(tileEntry.dims[0] / tileEntry.tile.width, tileEntry.dims[1] / tileEntry.tile.height));
    }
    ctxEntry.map.set(key, pat);
    return { pat, alpha: 1 };
  }

  // Headless / no-DOM fallback: draw clipped vector hatch lines or stipple dots directly on ctx.
  function drawVectorHatchFallback(ctx, hatch, color, opacity, box, tracePolyFn, strokeScale) {
    const [x0, y0, x1, y1] = box;
    ctx.save();
    ctx.beginPath();
    tracePolyFn();
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity;
    ctx.setLineDash([]);
    if (hatch === "dots") {
      const step = 10;
      const r = 0.78 * strokeScale;
      ctx.beginPath();
      for (let y = Math.floor(y0 / step) * step; y <= y1 + step; y += step) {
        for (let x = Math.floor(x0 / step) * step; x <= x1 + step; x += step) {
          ctx.moveTo(x + 2.5 + r, y + 2.5);
          ctx.arc(x + 2.5, y + 2.5, r, 0, Math.PI * 2);
          ctx.moveTo(x + 7.5 + r, y + 7.5);
          ctx.arc(x + 7.5, y + 7.5, r, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    } else {
      ctx.lineWidth = (hatch === "cross" ? 0.48 : hatch === "diag" ? 0.48 : 0.52) * strokeScale;
      ctx.beginPath();
      if (hatch === "horiz") {
        for (let y = Math.floor(y0 / 8) * 8; y <= y1 + 8; y += 8) {
          ctx.moveTo(x0, y);
          ctx.lineTo(x1, y);
        }
      } else if (hatch === "vert") {
        for (let x = Math.floor(x0 / 8) * 8; x <= x1 + 8; x += 8) {
          ctx.moveTo(x, y0);
          ctx.lineTo(x, y1);
        }
      } else {
        const span = Math.max(x1 - x0, y1 - y0) + 30;
        const step = hatch === "cross" ? 12 : 15;
        for (let d = -span; d <= span * 2; d += step) {
          // +45deg (\) matching SVG rotate(45)
          ctx.moveTo(x0 + d, y0);
          ctx.lineTo(x0 + d + span, y0 + span);
          if (hatch === "cross") {
            ctx.moveTo(x0 + d, y0);
            ctx.lineTo(x0 + d - span, y0 + span);
          }
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMarkerCanvas(ctx, shape, x, y, r, st, scale) {
    const sw = Math.max(0.7, 1.15 * scale);
    const haloW = sw + 1.5 * scale;
    const haloOp = st.dark ? 0.48 : st.ink ? 0.85 : 0.65;
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (shape === "diamond") {
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
      ctx.fillStyle = st.halo;
      ctx.globalAlpha = 0.86;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.1, r * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = st.stroke;
      ctx.fill();
    } else if (shape === "ring") {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = st.halo;
      ctx.lineWidth = haloW;
      ctx.globalAlpha = haloOp;
      ctx.stroke();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw;
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.2, r * 0.38), 0, Math.PI * 2);
      ctx.fillStyle = st.stroke;
      ctx.globalAlpha = 0.92;
      ctx.fill();
    } else if (shape === "cross") {
      const k = r * 0.78;
      ctx.beginPath();
      ctx.moveTo(x - k, y - k);
      ctx.lineTo(x + k, y + k);
      ctx.moveTo(x + k, y - k);
      ctx.lineTo(x - k, y + k);
      ctx.strokeStyle = st.halo;
      ctx.lineWidth = sw + 1.6 * scale;
      ctx.globalAlpha = haloOp;
      ctx.stroke();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw * 1.05;
      ctx.globalAlpha = 0.92;
      ctx.stroke();
    } else if (shape === "square") {
      const h = r * 0.82;
      ctx.beginPath();
      ctx.rect(x - h, y - h, h * 2, h * 2);
      ctx.fillStyle = st.halo;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.0, r * 0.28), 0, Math.PI * 2);
      ctx.fillStyle = st.stroke;
      ctx.fill();
    } else if (shape === "triangle") {
      ctx.beginPath();
      ctx.moveTo(x, y - r * 1.05);
      ctx.lineTo(x + r * 0.94, y + r * 0.78);
      ctx.lineTo(x - r * 0.94, y + r * 0.78);
      ctx.closePath();
      ctx.fillStyle = st.halo;
      ctx.globalAlpha = 0.86;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw;
      ctx.globalAlpha = 1;
      ctx.stroke();
    } else if (shape === "star") {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 1.08 : r * 0.44;
        const px = x + Math.cos(ang) * rad;
        const py = y + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = st.halo;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw * 0.92;
      ctx.globalAlpha = 1;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = st.halo;
      ctx.globalAlpha = 0.88;
      ctx.fill();
      ctx.strokeStyle = st.stroke;
      ctx.lineWidth = sw;
      ctx.globalAlpha = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.1, r * 0.4), 0, Math.PI * 2);
      ctx.fillStyle = st.stroke;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawLabelCanvas(ctx, c, label, x, y, size, st, scale, angle = 0, tracking = 0.35) {
    const face = c?.font?.face || "Cartographer, Georgia, serif";
    const hasLS = "letterSpacing" in ctx;
    const haloW = (st.ink ? 3.2 : st.relief ? 3.4 : 2.9) * scale;
    const haloOp = (st.dark ? 0.9 : st.ink ? 0.98 : st.relief ? 0.95 : 0.9) * 0.96;
    ctx.save();
    ctx.translate(x, y);
    if (Math.abs(angle) > 0.5) ctx.rotate((angle * Math.PI) / 180);
    ctx.font = `italic 700 ${size}px ${face}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (hasLS) ctx.letterSpacing = round(tracking * scale) + "px";
    const measuredW = typeof ctx.measureText === "function" ? ctx.measureText(label).width : 0;
    const estW = Math.max(
      size * 2.2,
      (measuredW > 0 ? measuredW : String(label).length * (size * 0.54 + tracking * scale)) + 12 * scale,
    );
    const pillH = size * 1.34;
    const pillR = pillH * 0.34;
    const px = -estW * 0.5;
    const py = -size * 0.95;
    const pillOp = st.dark ? 0.92 : st.ink ? 0.96 : st.relief ? 0.95 : 0.94;
    const borderOp = st.ink ? 0.72 : st.relief ? 0.78 : 0.7;
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(px, py, estW, pillH, pillR);
    else ctx.rect(px, py, estW, pillH);
    ctx.fillStyle = st.labelHalo;
    ctx.globalAlpha = pillOp;
    ctx.fill();
    ctx.strokeStyle = st.stroke;
    ctx.lineWidth = 0.65 * scale;
    ctx.globalAlpha = borderOp;
    ctx.stroke();

    ctx.strokeStyle = st.labelHalo;
    ctx.lineWidth = haloW;
    ctx.globalAlpha = haloOp;
    ctx.strokeText(label, 0, 0);
    ctx.fillStyle = st.labelColor;
    ctx.globalAlpha = 0.96;
    ctx.fillText(label, 0, 0);
    if (hasLS) ctx.letterSpacing = "0px";
    ctx.restore();
  }

  // ── Canvas2D Renderer ──

  function drawCanvas(ctx, c, overlays, opts = {}) {
    if (!ctx) return;
    const visible = filterOverlays(overlays, opts);
    if (!visible.length) return;
    const ac = opts.ac || null;
    if (ac) registerClearHook(ac);

    const zoomRatio = Math.max(1, opts.zoomRatio ?? 1);
    const strokeScale = opts.strokeScale ?? (zoomRatio > 1 ? 1 / Math.pow(zoomRatio, 0.56) : 1);
    const pxPerWorld = opts.pxPerWorld || 2;
    const view = opts.view || opts.viewBox || null;
    const tracePolyFn = opts.tracePoly || ac?.tracePoly || fallbackTracePoly;
    const traceSmoothFn = opts.traceSmoothPoly || ac?.traceSmoothPoly || fallbackTraceSmoothPoly;
    const traceCubicsFn = opts.traceCubics || ac?.traceCubics || fallbackTraceCubics;
    const boxVisFn = ac?.boxIntersectsView || boxIntersects;
    const ptVisFn = ac?.inView || pointInView;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (let oi = 0; oi < visible.length; oi++) {
      const ov = visible[oi];
      const st = resolveStyle(c, ov);
      const pendingLabels = [];
      let hasExplicitLabel = false;
      let bestLine = null;
      let bestPoly = null;

      // 1. Polygons
      if (Array.isArray(ov.polygons)) {
        for (let pi = 0; pi < ov.polygons.length; pi++) {
          const pg = ov.polygons[pi];
          if (!pg || !pg.points || pg.points.length < 3) continue;
          if ((pg.minZoom ?? 1) > zoomRatio) continue;
          const box = polyBox(pg.points);
          if (view && !boxVisFn(box, view, 24)) continue;
          if (!bestPoly) bestPoly = pg;

          const fillCol = pg.fill ? adaptColor(c, pg.fill, st.fill) : st.fill;
          const strokeCol = pg.stroke ? adaptColor(c, pg.stroke, st.stroke) : st.stroke;
          const rawFillOp = pg.opacity !== undefined ? pg.opacity : st.fillOpacity;
          const fillOp = st.ink
            ? opRound(Math.min(0.12, Math.min(rawFillOp * 0.5, 0.08)))
            : st.reliefBoost
              ? opRound(Math.min(0.3, Math.max(rawFillOp * 1.85, 0.17)))
              : st.relief
                ? opRound(Math.min(0.24, Math.max(rawFillOp * 1.35, 0.13)))
                : opRound(rawFillOp);

          const tracePg = () => {
            if (pg.smooth) traceSmoothFn(ctx, pg.points, true);
            else tracePolyFn(ctx, pg.points, true);
          };

          if (fillOp > 0) {
            ctx.beginPath();
            tracePg();
            ctx.fillStyle = fillCol;
            ctx.globalAlpha = fillOp;
            ctx.fill();
          }

          const hatch = pg.hatch || (st.ink ? st.hatch : null);
          if (hatch && opts.showHatch !== false) {
            const hCol = pg.stroke ? strokeCol : fillCol;
            const hOp = st.ink ? Math.min(0.12, st.hatchOpacity) : st.hatchOpacity;
            const resolvedPat = getOverlayHatchPattern(ctx, c, hatch, hCol, hOp, pxPerWorld, ac);
            if (resolvedPat && resolvedPat.pat) {
              ctx.beginPath();
              tracePg();
              ctx.fillStyle = resolvedPat.pat;
              ctx.globalAlpha = resolvedPat.alpha;
              ctx.fill();
            } else {
              drawVectorHatchFallback(ctx, hatch, hCol, hOp, box, tracePg, strokeScale);
            }
          }

          const rawStrokeW = pg.width ?? st.width * 0.72;
          const strokeW = (st.reliefBoost ? Math.max(rawStrokeW * 1.35, 1.8) : rawStrokeW) * strokeScale;
          const dash = pg.dash ?? st.dash;
          const baseStrokeOp = pg.stroke
            ? opRound(pg.opacity !== undefined ? Math.min(0.92, Math.max(st.strokeOpacity, pg.opacity * 2.2)) : st.strokeOpacity)
            : st.strokeOpacity;
          const strokeOp = st.reliefBoost ? opRound(Math.max(baseStrokeOp, 0.84)) : baseStrokeOp;
          if (st.relief) {
            ctx.beginPath();
            tracePg();
            if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
            ctx.strokeStyle = st.halo;
            ctx.lineWidth = strokeW + 1.8 * strokeScale;
            ctx.globalAlpha = 0.72;
            ctx.stroke();
          }
          ctx.beginPath();
          tracePg();
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = strokeW;
          ctx.globalAlpha = strokeOp;
          if (typeof ctx.setLineDash === "function") ctx.setLineDash(scaleDash(dash, strokeScale));
          ctx.stroke();
          if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);

          if (pg.label) {
            hasExplicitLabel = true;
            const [lx, ly] = polygonLabelPoint(pg.points);
            if (!view || ptVisFn(lx, ly, 80, view)) {
              pendingLabels.push({ label: pg.label, x: lx, y: ly + 4 * strokeScale, size: (pg.labelSize ?? 17.2) * strokeScale, angle: 0, tracking: 0.38 });
            }
          }
        }
      }

      // 2. Lines
      if (Array.isArray(ov.lines)) {
        for (let li = 0; li < ov.lines.length; li++) {
          const ln = ov.lines[li];
          if (!ln || !ln.points || ln.points.length < 2) continue;
          if ((ln.minZoom ?? 1) > zoomRatio) continue;
          const box = polyBox(ln.points);
          if (view && !boxVisFn(box, view, 24)) continue;

          const closed = Boolean(ln.closed);
          const { cubics, samples, totalLen } = lineSamples(ln.points, Boolean(ln.smooth), closed);
          if (!bestLine || totalLen > bestLine.totalLen) bestLine = { samples, totalLen };
          const traceLn = () => {
            ctx.beginPath();
            if (ln.smooth && cubics.length) traceCubicsFn(ctx, cubics, closed);
            else tracePolyFn(ctx, ln.points, closed);
          };

          const rawW = ln.width ?? st.width;
          const w = (st.reliefBoost ? Math.max(rawW * 1.25, 2.3) : st.relief ? rawW * 1.12 : rawW) * strokeScale;
          const rawOp = ln.opacity !== undefined ? ln.opacity : st.lineOpacity;
          const op = opRound(st.reliefBoost ? Math.min(0.96, Math.max(rawOp, 0.9)) : st.relief ? Math.min(0.94, rawOp + 0.1) : rawOp);
          const haloOp = opRound((st.dark ? 0.38 : st.ink ? 0.76 : st.relief ? 0.84 : 0.52) * Math.min(1, op / 0.65));
          const dash = ln.dash ?? st.dash;

          // Subtle paper halo (brighter & wider on Relief to cut through shaded terrain)
          traceLn();
          if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);
          ctx.strokeStyle = st.halo;
          ctx.lineWidth = w + (st.relief ? 2.6 : 1.55) * strokeScale;
          ctx.globalAlpha = haloOp;
          ctx.stroke();

          // Primary stroke
          traceLn();
          ctx.strokeStyle = st.stroke;
          ctx.lineWidth = w;
          ctx.globalAlpha = op;
          if (typeof ctx.setLineDash === "function") ctx.setLineDash(scaleDash(dash, strokeScale));
          ctx.stroke();
          if (typeof ctx.setLineDash === "function") ctx.setLineDash([]);

          // Kind-specific subtle cartographic accents
          const acc = lineAccents(st.kind, samples, totalLen, strokeScale);
          if (acc) {
            const accOp = opRound(Math.min(0.96, op * 0.92));
            if (acc.type === "chevrons") {
              ctx.beginPath();
              for (let k = 0; k < acc.items.length; k++) {
                const [p0, tip, p2] = acc.items[k];
                ctx.moveTo(p0[0], p0[1]);
                ctx.lineTo(tip[0], tip[1]);
                ctx.lineTo(p2[0], p2[1]);
              }
              ctx.strokeStyle = st.stroke;
              ctx.lineWidth = Math.max(0.85, w * 0.78);
              ctx.globalAlpha = accOp;
              ctx.stroke();
            } else if (acc.type === "pips") {
              ctx.beginPath();
              for (let k = 0; k < acc.items.length; k++) {
                const [a, tip, b] = acc.items[k];
                ctx.moveTo(a[0], a[1]);
                ctx.lineTo(tip[0], tip[1]);
                ctx.lineTo(b[0], b[1]);
                ctx.closePath();
              }
              ctx.fillStyle = st.stroke;
              ctx.globalAlpha = accOp;
              ctx.fill();
            } else if (acc.type === "ticks") {
              ctx.beginPath();
              for (let k = 0; k < acc.items.length; k++) {
                const [a, b] = acc.items[k];
                ctx.moveTo(a[0], a[1]);
                ctx.lineTo(b[0], b[1]);
              }
              ctx.strokeStyle = st.stroke;
              ctx.lineWidth = Math.max(0.75, w * 0.56);
              ctx.globalAlpha = accOp;
              ctx.stroke();
            }
          }

          if (ln.label) {
            hasExplicitLabel = true;
            const place = lineLabelPlacement(samples, totalLen, strokeScale, ln.label.length);
            if (place && (!view || ptVisFn(place.x, place.y, 80, view))) {
              pendingLabels.push({
                label: ln.label,
                x: place.x,
                y: place.y,
                size: (ln.labelSize ?? 16.4) * strokeScale,
                angle: place.angle,
                tracking: 0.32,
              });
            }
          }
        }
      }

      // 3. Markers
      if (Array.isArray(ov.markers)) {
        for (let mi = 0; mi < ov.markers.length; mi++) {
          const mk = ov.markers[mi];
          if (!mk || !mk.at) continue;
          if ((mk.minZoom ?? 1) > zoomRatio) continue;
          const [mx, my] = mk.at;
          const r = (mk.r ?? 4.2) * strokeScale;
          if (view && !ptVisFn(mx, my, r + 60, view)) continue;
          const shape = resolveMarkerShape(mk.kind, st.kind);
          drawMarkerCanvas(ctx, shape, mx, my, r, st, strokeScale);
          if (mk.label) {
            hasExplicitLabel = true;
            pendingLabels.push({
              label: mk.label,
              x: mx,
              y: my - r - 6.4 * strokeScale,
              size: (mk.labelSize ?? 15.8) * strokeScale,
              angle: 0,
              tracking: 0.24,
            });
          }
        }
      }

      // 4. Route fallback label when a route overlay has ov.label but no child label
      if (!hasExplicitLabel && st.kind === "route" && ov.label) {
        if (bestLine && bestLine.totalLen >= 36) {
          const place = lineLabelPlacement(bestLine.samples, bestLine.totalLen, strokeScale, ov.label.length);
          if (place && (!view || ptVisFn(place.x, place.y, 80, view))) {
            pendingLabels.push({
              label: ov.label,
              x: place.x,
              y: place.y,
              size: 15.2 * strokeScale,
              angle: place.angle,
              tracking: 0.32,
            });
          }
        } else if (bestPoly) {
          const [lx, ly] = polygonLabelPoint(bestPoly.points);
          if (!view || ptVisFn(lx, ly, 80, view)) {
            pendingLabels.push({
              label: ov.label,
              x: lx,
              y: ly + 4 * strokeScale,
              size: 15.6 * strokeScale,
              angle: 0,
              tracking: 0.4,
            });
          }
        }
      }

      // 5. Overlay labels (drawn above polygons, lines, and markers for maximum legibility)
      for (let i = 0; i < pendingLabels.length; i++) {
        const lb = pendingLabels[i];
        drawLabelCanvas(ctx, c, lb.label, lb.x, lb.y, lb.size, st, strokeScale, lb.angle, lb.tracking);
      }
    }

    ctx.restore();
  }

  return {
    KINDS,
    LIGHT_PALETTE,
    INK_DASH,
    INK_HATCH,
    adaptColor,
    resolveStyle,
    isVisible,
    filterOverlays,
    renderSVG,
    drawCanvas,
    clearCaches,
  };
})(typeof AtlasBase !== "undefined" ? AtlasBase : require("./base"));
if (typeof module !== "undefined") module.exports = AtlasOverlays;
