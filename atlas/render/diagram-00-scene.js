// Shared declarative vector scene engine & archetype registry for Mythograph v3 diagrams.
// Guarantees 100% pixel parity between SVG export and HiDPI Canvas2D with Folio / Obsidian / Ink themes.
const AtlasDiagramRegistry = (() => {
  const registry = Object.create(null);
  return {
    register(archetype, builder) {
      if (typeof archetype === "string" && typeof builder === "function") {
        registry[archetype] = builder;
      }
    },
    get(archetype) {
      return Object.hasOwn(registry, archetype) ? registry[archetype] : null;
    },
    list() {
      return Object.keys(registry).sort();
    },
  };
})();

const AtlasScene = ((base) => {
  const { world, esc, random } = base;
  const W = world[2];
  const H = world[3];

  const num = (v, fb = 0) => (Number.isFinite(v) ? v : fb);
  const r1 = (v) => Math.round(num(v) * 10) / 10;
  const r2 = (v) => Math.round(num(v) * 100) / 100;
  const deg2rad = (d) => (num(d) * Math.PI) / 180;

  function polar(cx, cy, r, deg) {
    const a = deg2rad(deg);
    return [r2(num(cx) + num(r) * Math.cos(a)), r2(num(cy) + num(r) * Math.sin(a))];
  }

  function wedgePath(cx, cy, rIn, rOut, a0, a1) {
    const span = Math.abs(a1 - a0);
    const large = span > 180 ? 1 : 0;
    const sweepOut = a1 >= a0 ? 1 : 0;
    const sweepIn = sweepOut ? 0 : 1;
    const [x0, y0] = polar(cx, cy, rOut, a0);
    const [x1, y1] = polar(cx, cy, rOut, a1);
    const [x2, y2] = polar(cx, cy, rIn, a1);
    const [x3, y3] = polar(cx, cy, rIn, a0);
    return `M${x0} ${y0} A${r2(rOut)} ${r2(rOut)} 0 ${large} ${sweepOut} ${x1} ${y1} L${x2} ${y2} A${r2(rIn)} ${r2(rIn)} 0 ${large} ${sweepIn} ${x3} ${y3} Z`;
  }

  function arcPath(cx, cy, r, a0, a1, reverse = false) {
    const start = polar(cx, cy, r, reverse ? a1 : a0);
    const end = polar(cx, cy, r, reverse ? a0 : a1);
    const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
    const sweep = reverse ? 0 : 1;
    return `M${start[0]} ${start[1]} A${r2(r)} ${r2(r)} 0 ${large} ${sweep} ${end[0]} ${end[1]}`;
  }

  function arrowPath(x, y, angleRad, len = 8, halfW = 3.6) {
    const cos = Math.cos(angleRad);
    const sin = Math.sin(angleRad);
    const bx = x - cos * len;
    const by = y - sin * len;
    const lx = bx - sin * halfW;
    const ly = by + cos * halfW;
    const rx = bx + sin * halfW;
    const ry = by - cos * halfW;
    return `M${r2(x)} ${r2(y)} L${r2(lx)} ${r2(ly)} L${r2(rx)} ${r2(ry)} Z`;
  }

  // Color utilities for clean Folio / Obsidian / Ink 3-theme adaptation
  function parseHex(hex) {
    if (typeof hex !== "string") return null;
    const h = hex.trim();
    if (h === "black") return [0, 0, 0];
    if (h === "white") return [255, 255, 255];
    const m3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(h);
    if (m3) return [parseInt(m3[1] + m3[1], 16), parseInt(m3[2] + m3[2], 16), parseInt(m3[3] + m3[3], 16)];
    const m6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h);
    if (m6) return [parseInt(m6[1], 16), parseInt(m6[2], 16), parseInt(m6[3], 16)];
    return null;
  }

  function toHex(rgb) {
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
    return "#" + ch(rgb[0]) + ch(rgb[1]) + ch(rgb[2]);
  }

  function colorMix(hexA, hexB, t = 0.5) {
    const a = parseHex(hexA);
    const b = parseHex(hexB);
    if (!a) return hexB || "#000000";
    if (!b) return hexA;
    const u = Math.max(0, Math.min(1, num(t, 0.5)));
    return toHex([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
  }

  function luminance(hex) {
    const rgb = parseHex(hex);
    if (!rgb) return 0.5;
    return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  }

  function adaptColor(hex, c, role = "accent") {
    if (!hex || hex === "none" || String(hex).startsWith("url(")) return hex;
    const rgb = parseHex(hex);
    if (!rgb) return hex;
    const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    if (c.ink) {
      if (role === "fill") return lum > 0.85 ? "#ffffff" : "#f3f3f3";
      if (role === "tint") return "#e5e5e5";
      if (role === "stroke") return "#1e1e1e";
      if (role === "muted") return "#4c4c4c";
      if (role === "text") return "#121212";
      // Distinguish monochrome accent ranks cleanly
      const g = Math.round(24 + Math.min(0.42, lum * 0.55) * 140);
      return toHex([g, g, g]);
    }
    if (c.dark) {
      if (role === "fill") return colorMix(c.panel || "#14202c", hex, 0.22);
      if (role === "tint") return colorMix(c.panelAlt || "#1a2938", hex, 0.36);
      if (role === "text") return lum < 0.48 ? colorMix(hex, "#f6eedc", 0.58) : hex;
      if (role === "stroke" || role === "accent") {
        if (lum < 0.36) return colorMix(hex, "#f2dfb4", 0.46);
        if (lum < 0.48) return colorMix(hex, "#f6e8c8", 0.28);
        return hex;
      }
      return hex;
    }
    // Folio (light parchment)
    if (role === "fill") return colorMix(c.panel || "#fbf6ea", hex, 0.14);
    if (role === "tint") return colorMix(c.panelAlt || "#efe5cf", hex, 0.26);
    if (role === "text" || role === "stroke" || role === "accent") {
      if (lum > 0.72) return colorMix(hex, "#2c1e10", 0.48);
      if (lum > 0.62) return colorMix(hex, "#302010", 0.28);
      return hex;
    }
    return hex;
  }

  function theme(c) {
    return {
      dark: !!c.dark,
      ink: !!c.ink,
      paper: c.paper || "#f6efe0",
      panel: c.panel || (c.dark ? "#14202c" : c.ink ? "#ffffff" : "#fbf6ea"),
      panelAlt: c.panelAlt || (c.dark ? "#1a2938" : c.ink ? "#f3f3f3" : "#efe5cf"),
      border: c.border || (c.dark ? "#365066" : c.ink ? "#2a2a2a" : "#bda986"),
      pen: c.pen || (c.dark ? "#f0e7d5" : "#261b11"),
      trim: c.trim || (c.dark ? "#e4bf74" : c.ink ? "#262626" : "#6b4319"),
      muted: c.muted || (c.dark ? "#9bb0c2" : c.ink ? "#4d4d4d" : "#5f4e3a"),
      accent: c.accent || (c.dark ? "#e56a62" : c.ink ? "#121212" : "#9c2f24"),
      accent2: c.accent2 || (c.dark ? "#5ac8dc" : c.ink ? "#333333" : "#1f5a7a"),
      accent3: c.accent3 || (c.dark ? "#7fd19e" : c.ink ? "#4a4a4a" : "#2b6144"),
      accent4: c.accent4 || (c.dark ? "#c09cff" : c.ink ? "#666666" : "#6a3a7a"),
      highlight: c.highlight || (c.dark ? "#f3c766" : c.ink ? "#121212" : "#c68924"),
      grid: c.grid || (c.dark ? "#2c4459" : c.ink ? "#888888" : "#cbb998"),
      fade: c.fade || (c.dark ? "#05090e" : "#6a4726"),
      mix: colorMix,
      adapt: (hex, role = "accent") => adaptColor(hex, c, role),
      fill: (hex) => adaptColor(hex, c, "fill"),
      tint: (hex) => adaptColor(hex, c, "tint"),
      stroke: (hex) => adaptColor(hex, c, "stroke"),
      text: (hex) => adaptColor(hex, c, "text"),
    };
  }

  // Cormorant Garamond (Cartographer) metrics for deterministic text fitting & wrapping
  function charUnits(ch) {
    if ("ilI1|.,:;'!jtfr()[] /·`–-’‘".includes(ch)) return 0.47;
    if ("MWmw@#%&QGODÆŒ".includes(ch)) return 1.18;
    if (ch >= "A" && ch <= "Z") return 0.96;
    if (ch >= "0" && ch <= "9") return 0.84;
    return 0.82;
  }

  function estWidth(str, size, opts = {}) {
    const s = String(str ?? "");
    if (!s) return 0;
    const sz = num(size, 12);
    const ls = num(opts.ls ?? opts.letterSpacing, 0);
    const italic = !!opts.italic;
    let u = 0;
    for (let i = 0; i < s.length; i++) u += charUnits(s[i]);
    return u * sz * (italic ? 0.50 : 0.54) + Math.max(0, s.length - 1) * ls;
  }

  function truncate(str, maxW, size, opts = {}) {
    const s = String(str ?? "");
    if (!s || estWidth(s, size, opts) <= maxW) return s;
    const ell = "…";
    const ellW = estWidth(ell, size, opts);
    let lo = 0;
    let hi = s.length;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (estWidth(s.slice(0, mid), size, opts) + ellW <= maxW) lo = mid;
      else hi = mid - 1;
    }
    return s.slice(0, Math.max(1, lo)).replace(/[\s,;:–-]+$/, "") + ell;
  }

  function wrapText(str, maxW, size, opts = {}) {
    const s = String(str ?? "").trim();
    if (!s) return [];
    const maxLines = opts.maxLines || 0;
    const words = s.split(/\s+/);
    const lines = [];
    let cur = "";
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const next = cur ? cur + " " + w : w;
      if (!cur || estWidth(next, size, opts) <= maxW) {
        cur = next;
      } else {
        lines.push(cur);
        cur = w;
        if (maxLines && lines.length >= maxLines) break;
      }
    }
    if (cur && (!maxLines || lines.length < maxLines)) lines.push(cur);
    if (maxLines && lines.length > maxLines) lines.length = maxLines;
    if (maxLines && lines.length === maxLines) {
      const last = lines[lines.length - 1];
      if (estWidth(last, size, opts) > maxW) {
        lines[lines.length - 1] = truncate(last, maxW, size, opts);
      }
    }
    return lines;
  }

  function fitText(str, maxW, size, minSize = 7.5, opts = {}) {
    const s = String(str ?? "");
    let sz = num(size, 12);
    const min = num(minSize, 7.5);
    while (sz > min && estWidth(s, sz, opts) > maxW) {
      sz = Math.max(min, sz - 0.4);
    }
    return { size: r1(sz), text: estWidth(s, sz, opts) > maxW ? truncate(s, maxW, sz, opts) : s };
  }

  function layerVisible(layer, displayOpts, c) {
    const d = displayOpts || null;
    const L = c?.layers || {};
    if (!layer || layer === "bg") return true;
    if (layer === "grid" || layer === "texture") {
      if (d && d.terrain === false) return false;
      if (layer === "grid" && L.grid === false) return false;
      return true;
    }
    if (layer === "bands") {
      if (d && d.boundaries === false) return false;
      return L.bands !== false;
    }
    if (layer === "links") {
      if (d && d.networks === false) return false;
      return L.links !== false;
    }
    if (layer === "nodes") {
      return L.nodes !== false;
    }
    if (layer === "labels") {
      if (d && d.settlements === false) return false;
      return L.names !== false;
    }
    if (layer === "titles" || layer === "annotations") {
      if (d && d.titles === false) return false;
      return layer === "annotations" ? L.annotations !== false : L.titles !== false;
    }
    if (layer === "ornaments" || layer === "legend") {
      if (d && d.ornaments === false) return false;
      return layer === "legend" ? L.legend !== false : L.frame !== false;
    }
    return true;
  }

  function create(c, opts = {}) {
    const defs = { grads: [], patterns: [], clips: [] };
    const cmds = [];
    const hits = [];
    let clipSeq = 0;

    const scene = {
      W,
      H,
      c,
      opts,
      defs,
      cmds,
      hits,

      grad(id, spec) {
        defs.grads.push({ id: String(id), ...spec });
        return `url(#${id})`;
      },

      pattern(id, spec) {
        defs.patterns.push({ id: String(id), ...spec });
        return `url(#${id})`;
      },

      clipPush(spec) {
        const id = "dclip_" + (++clipSeq);
        defs.clips.push({ id, ...spec });
        cmds.push({ op: "clipPush", id, spec, layer: spec.layer || null });
        return id;
      },

      clipPop() {
        cmds.push({ op: "clipPop" });
      },

      rect(x, y, w, h, st = {}) {
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({ ...st, op: "rect", x: r2(x), y: r2(y), w: r2(w), h: r2(h), ...(opacity !== undefined ? { opacity } : {}) });
      },

      circle(cx, cy, r, st = {}) {
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({ ...st, op: "circle", cx: r2(cx), cy: r2(cy), r: r2(Math.max(0.1, r)), ...(opacity !== undefined ? { opacity } : {}) });
      },

      ellipse(cx, cy, rx, ry, st = {}) {
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({ ...st, op: "ellipse", cx: r2(cx), cy: r2(cy), rx: r2(Math.max(0.1, rx)), ry: r2(Math.max(0.1, ry)), ...(opacity !== undefined ? { opacity } : {}) });
      },

      line(x1, y1, x2, y2, st = {}) {
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({ ...st, op: "line", x1: r2(x1), y1: r2(y1), x2: r2(x2), y2: r2(y2), ...(opacity !== undefined ? { opacity } : {}) });
      },

      poly(pts, st = {}) {
        if (!Array.isArray(pts) || pts.length < 2) return;
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({
          ...st,
          op: "poly",
          pts: pts.map((p) => [r2(p[0]), r2(p[1])]),
          closed: st.closed !== false,
          ...(opacity !== undefined ? { opacity } : {}),
        });
      },

      path(d, st = {}) {
        if (!d) return;
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({ ...st, op: "path", d: String(d), ...(opacity !== undefined ? { opacity } : {}) });
      },

      text(str, x, y, st = {}) {
        const s = String(str ?? "");
        if (!s) return;
        const opacity = st.opacity ?? (typeof st.op === "number" ? st.op : undefined);
        cmds.push({
          op: "text",
          text: s,
          x: r2(x),
          y: r2(y),
          size: r1(num(st.size, 12)),
          weight: st.weight ?? c?.font?.weight ?? 700,
          italic: !!st.italic,
          fill: st.fill || c?.pen || "#261b11",
          anchor: st.anchor || "middle",
          baseline: st.baseline || "alphabetic",
          ls: num(st.ls ?? st.letterSpacing, 0),
          ...(opacity !== undefined ? { opacity } : {}),
          rotate: st.rotate,
          halo: st.halo,
          haloW: st.haloW,
          layer: st.layer || "labels",
        });
      },

      // Crisp curved circular-arc text rendered identically in SVG and Canvas2D (zero <textPath> drift)
      arcText(str, cx, cy, r, midDeg, st = {}) {
        const s = String(str ?? "");
        if (!s || r <= 1) return;
        const sz = num(st.size, 11);
        const ls = num(st.ls ?? st.letterSpacing, 0.5);
        const italic = !!st.italic;
        const normMid = (((midDeg % 360) + 360) % 360);
        const flip = st.flipBottom !== false && normMid > 12 && normMid < 168;
        const widths = [];
        let totalW = 0;
        for (let i = 0; i < s.length; i++) {
          const cw = charUnits(s[i]) * sz * (italic ? 0.50 : 0.54);
          widths.push(cw);
          totalW += cw + (i < s.length - 1 ? ls : 0);
        }
        const totalDeg = (totalW / r) * (180 / Math.PI);
        const dir = flip ? -1 : 1;
        let cursor = -totalW * 0.5;
        for (let i = 0; i < s.length; i++) {
          const ch = s[i];
          const cw = widths[i];
          const midOffset = cursor + cw * 0.5;
          cursor += cw + ls;
          if (ch === " ") continue;
          const aDeg = midDeg + dir * (midOffset / r) * (180 / Math.PI);
          const [gx, gy] = polar(cx, cy, r, aDeg);
          const rot = flip ? aDeg - 90 : aDeg + 90;
          scene.text(ch, gx, gy, {
            ...st,
            size: sz,
            ls: 0,
            anchor: "middle",
            baseline: "middle",
            rotate: r2(rot),
          });
        }
      },

      arrow(x, y, angleRad, st = {}) {
        const len = num(st.len, 8);
        const halfW = num(st.halfW, 3.6);
        scene.path(arrowPath(x, y, angleRad, len, halfW), {
          fill: st.fill || st.color || c?.pen || "#261b11",
          stroke: st.stroke || "none",
          opacity: st.opacity ?? st.op,
          layer: st.layer || "links",
        });
      },

      badge(label, x, y, st = {}) {
        const sz = num(st.size, 9.5);
        const padX = num(st.padX, 7);
        const h = num(st.h, sz + 6.5);
        const w = Math.max(num(st.minW, 18), estWidth(label, sz, st) + padX * 2);
        const rx = st.rx ?? h * 0.45;
        const align = st.anchor || "middle";
        const bx = align === "start" ? x : align === "end" ? x - w : x - w * 0.5;
        const by = y - h * 0.5;
        scene.rect(bx, by, w, h, {
          rx,
          fill: st.bg || c?.panelAlt || "#efe5cf",
          stroke: st.border || c?.border || "#bda986",
          sw: st.sw ?? 0.9,
          opacity: st.opacity ?? st.op,
          fillOp: st.fillOp,
          layer: st.layer || "labels",
        });
        scene.text(label, bx + w * 0.5, y + sz * 0.34, {
          size: sz,
          weight: st.weight ?? 700,
          italic: !!st.italic,
          ls: st.ls ?? 0.4,
          fill: st.color || st.fill || c?.pen || "#261b11",
          anchor: "middle",
          layer: st.layer || "labels",
        });
        return { x: bx, y: by, w, h };
      },

      hit(spec) {
        if (!spec || !spec.title) return;
        const idx = hits.length;
        const id = spec.id ? String(spec.id) : "h" + idx;
        if (spec.shape === "circle" || (spec.cx !== undefined && spec.cy !== undefined && spec.r !== undefined)) {
          const cx = r2(spec.cx), cy = r2(spec.cy), rad = r2(Math.max(4, spec.r));
          hits.push({
            id,
            _idx: idx,
            shape: "circle",
            cx,
            cy,
            r: rad,
            at: [cx, cy],
            title: String(spec.title),
            subtitle: spec.subtitle ? String(spec.subtitle) : "",
            badges: Array.isArray(spec.badges) ? spec.badges.map(String) : [],
            note: spec.note ? String(spec.note) : "",
            color: spec.color || null,
            relatedIds: Array.isArray(spec.relatedIds) ? spec.relatedIds.map(String) : [],
          });
        } else {
          const x = r2(spec.x), y = r2(spec.y), w = r2(Math.max(4, spec.w)), h = r2(Math.max(4, spec.h));
          hits.push({
            id,
            _idx: idx,
            shape: "rect",
            x,
            y,
            w,
            h,
            rx: r2(spec.rx || 4),
            at: [r2(x + w * 0.5), r2(y + h * 0.5)],
            title: String(spec.title),
            subtitle: spec.subtitle ? String(spec.subtitle) : "",
            badges: Array.isArray(spec.badges) ? spec.badges.map(String) : [],
            note: spec.note ? String(spec.note) : "",
            color: spec.color || null,
            relatedIds: Array.isArray(spec.relatedIds) ? spec.relatedIds.map(String) : [],
          });
        }
      },
    };
    return scene;
  }

  // Unified archival plate frame, title masthead & colophon footer shared across all 8 diagram archetypes
  function drawPlateChrome(scene, c, opts = {}) {
    const T = theme(c);
    // Paper background + soft archival radial vignette (except in Ink mode)
    scene.rect(0, 0, W, H, { fill: T.paper, layer: "bg" });
    if (!T.ink) {
      const bgGrad = scene.grad("diag_bg_vig", {
        kind: "radial",
        cx: W * 0.5,
        cy: H * 0.46,
        r: W * 0.64,
        stops: T.dark
          ? [
              { off: 0, color: colorMix(T.paper, "#1b3348", 0.42), op: 1 },
              { off: 0.72, color: T.paper, op: 1 },
              { off: 1, color: T.fade, op: 1 },
            ]
          : [
              { off: 0, color: colorMix(T.paper, "#fffdf6", 0.45), op: 1 },
              { off: 0.78, color: T.paper, op: 1 },
              { off: 1, color: colorMix(T.paper, T.fade, 0.14), op: 1 },
            ],
      });
      scene.rect(0, 0, W, H, { fill: bgGrad, layer: "bg" });
    }

    // Outer double neatline & engraved corner marks
    const m = 12;
    const m2 = 18;
    scene.rect(m, m, W - m * 2, H - m * 2, {
      fill: "none",
      stroke: T.pen,
      sw: 1.65,
      opacity: T.dark ? 0.55 : 0.82,
      layer: "ornaments",
    });
    scene.rect(m2, m2, W - m2 * 2, H - m2 * 2, {
      fill: "none",
      stroke: T.trim,
      sw: 0.75,
      opacity: T.dark ? 0.55 : 0.62,
      layer: "ornaments",
    });
    // Corner diamond finials
    const corners = [
      [m2, m2],
      [W - m2, m2],
      [m2, H - m2],
      [W - m2, H - m2],
    ];
    for (const [cx, cy] of corners) {
      scene.path(`M${cx} ${cy - 4.2} L${cx + 4.2} ${cy} L${cx} ${cy + 4.2} L${cx - 4.2} ${cy} Z`, {
        fill: T.trim,
        stroke: T.paper,
        sw: 0.8,
        opacity: 0.88,
        layer: "ornaments",
      });
    }

    // Title masthead (compact archival folio header)
    const compact = !!opts.compactHeader;
    const kicker = opts.kicker || "";
    const title = opts.title || "";
    const subtitle = opts.subtitle || "";
    const edition = opts.edition || "";
    const align = opts.headerAlign || "left";
    const headerH = compact ? 64 : 74;
    const ruleY = m2 + headerH;

    if (align === "center") {
      if (kicker) {
        scene.text(kicker.toUpperCase(), W * 0.5, m2 + 16, {
          size: 9.2,
          ls: 2.3,
          fill: T.trim,
          anchor: "middle",
          layer: "titles",
        });
      }
      if (title) {
        const fitted = fitText(title, W - 260, compact ? 23 : 26, 17, { ls: 0.7 });
        scene.text(fitted.text, W * 0.5, m2 + (kicker ? 42 : 34), {
          size: fitted.size,
          ls: 0.7,
          fill: T.pen,
          anchor: "middle",
          layer: "titles",
        });
      }
      if (subtitle) {
        const fittedSub = fitText(subtitle, W - 200, 11.4, 9.2, { italic: true });
        scene.text(fittedSub.text, W * 0.5, m2 + (kicker ? 60 : 54), {
          size: fittedSub.size,
          italic: true,
          fill: T.muted,
          anchor: "middle",
          layer: "titles",
        });
      }
    } else {
      const lx = 34;
      const rx = W - 34;
      if (kicker) {
        scene.text(kicker.toUpperCase(), lx, m2 + 16, {
          size: 9.2,
          ls: 2.1,
          fill: T.trim,
          anchor: "start",
          layer: "titles",
        });
      }
      if (title) {
        const maxTitleW = edition ? W - 330 : W - 90;
        const fitted = fitText(title, maxTitleW, compact ? 23 : 25.5, 16.5, { ls: 0.5 });
        scene.text(fitted.text, lx, m2 + (kicker ? 42 : 34), {
          size: fitted.size,
          ls: 0.5,
          fill: T.pen,
          anchor: "start",
          layer: "titles",
        });
      }
      if (subtitle) {
        const fittedSub = fitText(subtitle, W - 120, 11.2, 9.0, { italic: true });
        scene.text(fittedSub.text, lx, m2 + (kicker ? 60 : 54), {
          size: fittedSub.size,
          italic: true,
          fill: T.muted,
          anchor: "start",
          layer: "titles",
        });
      }
      if (edition) {
        scene.text(edition.toUpperCase(), rx, m2 + 24, {
          size: 9.2,
          ls: 1.5,
          fill: T.trim,
          anchor: "end",
          layer: "ornaments",
        });
      }
    }

    // Masthead divider rule
    scene.line(28, ruleY, W - 28, ruleY, {
      stroke: T.border,
      sw: 1.0,
      opacity: 0.8,
      layer: "ornaments",
    });

    // Discreet archival colophon footer inside neatline
    const footerY = H - m2 - 9;
    const footerLeft = opts.footerLeft || "";
    const footerRight = opts.footerRight || "";
    if (footerLeft || footerRight) {
      scene.line(28, footerY - 12, W - 28, footerY - 12, {
        stroke: T.border,
        sw: 0.65,
        opacity: 0.55,
        layer: "ornaments",
      });
      if (footerLeft) {
        const fL = fitText(footerLeft, W * 0.62, 8.6, 7.6, { italic: true });
        scene.text(fL.text, 34, footerY, {
          size: fL.size,
          italic: true,
          fill: T.muted,
          anchor: "start",
          layer: "ornaments",
        });
      }
      if (footerRight) {
        const fR = fitText(footerRight, W * 0.34, 8.6, 7.6, { ls: 0.6 });
        scene.text(fR.text, W - 34, footerY, {
          size: fR.size,
          ls: 0.6,
          fill: T.muted,
          anchor: "end",
          layer: "ornaments",
        });
      }
    }

    return {
      leftX: 28,
      rightX: W - 28,
      topY: ruleY + 8,
      bottomY: footerLeft || footerRight ? footerY - 18 : H - m2 - 10,
      width: W - 56,
      height: (footerLeft || footerRight ? footerY - 18 : H - m2 - 10) - (ruleY + 8),
    };
  }

  function styleAttrs(cmd) {
    let a = "";
    const fill = cmd.fill !== undefined ? cmd.fill : "none";
    a += ` fill="${esc(fill)}"`;
    if (cmd.fillRule) a += ` fill-rule="${esc(cmd.fillRule)}"`;
    if (cmd.fillOp !== undefined && cmd.fillOp !== 1) a += ` fill-opacity="${r2(cmd.fillOp)}"`;
    if (cmd.stroke && cmd.stroke !== "none") {
      a += ` stroke="${esc(cmd.stroke)}"`;
      a += ` stroke-width="${r2(num(cmd.sw ?? cmd.width, 1))}"`;
      if (cmd.strokeOp !== undefined && cmd.strokeOp !== 1) a += ` stroke-opacity="${r2(cmd.strokeOp)}"`;
      if (cmd.dash && cmd.dash.length) a += ` stroke-dasharray="${cmd.dash.map(r2).join(" ")}"`;
      if (cmd.cap) a += ` stroke-linecap="${esc(cmd.cap)}"`;
      if (cmd.join) a += ` stroke-linejoin="${esc(cmd.join)}"`;
    }
    const op = cmd.opacity;
    if (op !== undefined && op !== 1) a += ` opacity="${r2(op)}"`;
    return a;
  }

  function rotateAttr(rot, fx, fy) {
    if (rot === undefined || rot === null || rot === 0) return "";
    if (typeof rot === "number") return ` transform="rotate(${r2(rot)} ${r2(fx)} ${r2(fy)})"`;
    if (typeof rot === "object" && Number.isFinite(rot.deg)) {
      return ` transform="rotate(${r2(rot.deg)} ${r2(rot.cx ?? fx)} ${r2(rot.cy ?? fy)})"`;
    }
    return "";
  }

  function toSVG(scene, c, data, opts = {}) {
    const disp = opts.displayOpts || opts.display || null;
    let defs = "";
    for (const g of scene.defs.grads) {
      const stops = (g.stops || [])
        .map((s) => {
          const op = s.op !== undefined && s.op !== 1 ? ` stop-opacity="${r2(s.op)}"` : "";
          return `<stop offset="${r1(num(s.off, 0) * 100)}%" stop-color="${esc(s.color)}"${op}/>`;
        })
        .join("");
      if (g.kind === "radial") {
        const fx = g.fx !== undefined ? ` fx="${r2(g.fx)}"` : "";
        const fy = g.fy !== undefined ? ` fy="${r2(g.fy)}"` : "";
        defs += `<radialGradient id="${esc(g.id)}" gradientUnits="userSpaceOnUse" cx="${r2(g.cx)}" cy="${r2(g.cy)}" r="${r2(Math.max(1, g.r))}"${fx}${fy}>${stops}</radialGradient>`;
      } else {
        defs += `<linearGradient id="${esc(g.id)}" gradientUnits="userSpaceOnUse" x1="${r2(g.x1)}" y1="${r2(g.y1)}" x2="${r2(g.x2)}" y2="${r2(g.y2)}">${stops}</linearGradient>`;
      }
    }
    for (const p of scene.defs.patterns) {
      const sp = Math.max(3, num(p.spacing, 8));
      const ang = num(p.angle, 45);
      const col = esc(p.color || c.pen || "#261b11");
      const op = r2(num(p.op, 0.25));
      const sw = r2(num(p.width, 0.8));
      if (p.kind === "dots") {
        const dr = r2(num(p.r, 0.9));
        defs += `<pattern id="${esc(p.id)}" width="${r2(sp)}" height="${r2(sp)}" patternUnits="userSpaceOnUse"><circle cx="${r2(sp * 0.5)}" cy="${r2(sp * 0.5)}" r="${dr}" fill="${col}" opacity="${op}"/></pattern>`;
      } else if (p.kind === "cross") {
        defs += `<pattern id="${esc(p.id)}" width="${r2(sp)}" height="${r2(sp)}" patternUnits="userSpaceOnUse"><path d="M0 0L${r2(sp)} ${r2(sp)}M${r2(sp)} 0L0 ${r2(sp)}" stroke="${col}" stroke-width="${sw}" opacity="${op}"/></pattern>`;
      } else {
        defs += `<pattern id="${esc(p.id)}" width="${r2(sp)}" height="${r2(sp)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${r2(ang)})"><line x1="0" y1="0" x2="0" y2="${r2(sp)}" stroke="${col}" stroke-width="${sw}" opacity="${op}"/></pattern>`;
      }
    }
    for (const cl of scene.defs.clips) {
      if (cl.kind === "circle") {
        defs += `<clipPath id="${esc(cl.id)}"><circle cx="${r2(cl.cx)}" cy="${r2(cl.cy)}" r="${r2(cl.r)}"/></clipPath>`;
      } else if (cl.kind === "path") {
        defs += `<clipPath id="${esc(cl.id)}"><path d="${esc(cl.d)}"/></clipPath>`;
      } else {
        const rx = cl.rx ? ` rx="${r2(cl.rx)}"` : "";
        defs += `<clipPath id="${esc(cl.id)}"><rect x="${r2(cl.x)}" y="${r2(cl.y)}" width="${r2(cl.w)}" height="${r2(cl.h)}"${rx}/></clipPath>`;
      }
    }

    const wantGrain = !!(c.layers?.texture && !c.ink && !c.dark && data?.assets?.grain && (!disp || disp.terrain !== false));
    if (wantGrain) {
      defs += `<pattern id="diag_grain" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${data.assets.grain}" width="256" height="256"/></pattern>`;
    }

    let body = "";
    let clipDepth = 0;
    for (let i = 0; i < scene.cmds.length; i++) {
      const cmd = scene.cmds[i];
      if (cmd.op === "clipPush") {
        body += `<g clip-path="url(#${esc(cmd.id)})">`;
        clipDepth++;
        continue;
      }
      if (cmd.op === "clipPop") {
        if (clipDepth > 0) {
          body += "</g>";
          clipDepth--;
        }
        continue;
      }
      if (!layerVisible(cmd.layer, disp, c)) continue;

      if (cmd.op === "rect") {
        const rx = cmd.rx ? ` rx="${r2(cmd.rx)}"` : "";
        const tf = rotateAttr(cmd.rotate, cmd.x + cmd.w * 0.5, cmd.y + cmd.h * 0.5);
        body += `<rect x="${cmd.x}" y="${cmd.y}" width="${cmd.w}" height="${cmd.h}"${rx}${styleAttrs(cmd)}${tf}/>`;
      } else if (cmd.op === "circle") {
        body += `<circle cx="${cmd.cx}" cy="${cmd.cy}" r="${cmd.r}"${styleAttrs(cmd)}/>`;
      } else if (cmd.op === "ellipse") {
        const tf = rotateAttr(cmd.rotate, cmd.cx, cmd.cy);
        body += `<ellipse cx="${cmd.cx}" cy="${cmd.cy}" rx="${cmd.rx}" ry="${cmd.ry}"${styleAttrs(cmd)}${tf}/>`;
      } else if (cmd.op === "line") {
        const st = { ...cmd, fill: "none" };
        body += `<line x1="${cmd.x1}" y1="${cmd.y1}" x2="${cmd.x2}" y2="${cmd.y2}"${styleAttrs(st)}/>`;
      } else if (cmd.op === "poly") {
        const pts = cmd.pts;
        let d = `M${pts[0][0]} ${pts[0][1]}`;
        for (let j = 1; j < pts.length; j++) d += ` L${pts[j][0]} ${pts[j][1]}`;
        if (cmd.closed !== false) d += " Z";
        body += `<path d="${d}"${styleAttrs(cmd)}/>`;
      } else if (cmd.op === "path") {
        body += `<path d="${esc(cmd.d)}"${styleAttrs(cmd)}/>`;
      } else if (cmd.op === "text") {
        let a = `x="${cmd.x}" y="${cmd.y}" font-size="${cmd.size}" font-weight="${cmd.weight}"`;
        if (cmd.italic) a += ' font-style="italic"';
        if (cmd.anchor && cmd.anchor !== "middle") a += ` text-anchor="${esc(cmd.anchor)}"`;
        if (cmd.baseline === "middle") a += ' dominant-baseline="central"';
        else if (cmd.baseline === "hanging") a += ' dominant-baseline="hanging"';
        if (cmd.ls) a += ` letter-spacing="${r2(cmd.ls)}"`;
        a += ` fill="${esc(cmd.fill)}"`;
        if (cmd.halo) {
          a += ` paint-order="stroke" stroke="${esc(cmd.halo)}" stroke-width="${r2(num(cmd.haloW, 3))}" stroke-linejoin="round"`;
        }
        if (cmd.opacity !== undefined && cmd.opacity !== 1) a += ` opacity="${r2(cmd.opacity)}"`;
        a += rotateAttr(cmd.rotate, cmd.x, cmd.y);
        body += `<text ${a}>${esc(cmd.text)}</text>`;
      }
    }
    while (clipDepth > 0) {
      body += "</g>";
      clipDepth--;
    }
    if (wantGrain) {
      body += `<rect width="${W}" height="${H}" fill="url(#diag_grain)" opacity=".30" pointer-events="none"/>`;
    }
    return (defs ? `<defs>${defs}</defs>` : "") + body;
  }

  return {
    W,
    H,
    num,
    r1,
    r2,
    deg2rad,
    polar,
    wedgePath,
    arcPath,
    arrowPath,
    parseHex,
    colorMix,
    luminance,
    adaptColor,
    theme,
    estWidth,
    truncate,
    wrapText,
    fitText,
    layerVisible,
    create,
    drawPlateChrome,
    toSVG,
    random,
  };
})(typeof module !== "undefined" ? require("./base") : AtlasBase);

if (typeof module !== "undefined") {
  module.exports = { AtlasScene, AtlasDiagramRegistry };
}
